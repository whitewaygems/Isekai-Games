# Living World Engine 2.0 — Module Contracts (`ONE LIFE, TWO WORLDS`)

This document defines the strict state ownership, input/output contracts, emitted domain events, invariants, and dependency boundaries for every Engine 2.0 module under `src/engine2/` and its integration with `src/engine/GameEngine.ts`.

---

## 1. Kernel & Core Infrastructure (`src/engine2/core/`)

### 1.1 `SimulationKernel2` (`src/engine2/core/SimulationKernel.ts`)
- **Role**: Single authoritative orchestrator and transaction boundary.
- **State Ownership**: `state.engine2.stateRevision`, `processedCommandIds`, `recentTransactions`, `lastTickDurationMs`, `lastStageDurationsMs`, `migrationRecords`.
- **Public API Contract**:
  - `initializeWorld(worldType, seed)` — creates a fresh validated world and Engine 2.0 runtime state.
  - `loadSnapshot(snapshot)` — migrates and validates a save snapshot atomically.
  - `dispatchCommand<TPayload, TData>(command: EngineCommand<TPayload>): CommandResult<TData>` — executes `AdvanceMonth`, `ChangeFocus`, `ResolveChoice`, `ResumePendingDecision`, `SetAllocation`, `TradeResource`, `EstablishBusiness`, `CreateResearchProject`, `SelectSuccessor`, etc.
  - `advanceMonth()` — dispatches an idempotent `AdvanceMonth` command.
  - `resumePendingDecision()` — dispatches `ResumePendingDecision`.
  - `getReadModel(): EngineReadModel` — returns a read-only UI view projection.
  - `validateState(state): StateValidationResult` — verifies hard engine invariants.
  - `createSnapshot(): GameState` — returns a cloned serializable snapshot.
  - `getDiagnostics(): EngineDiagnosticsSnapshot` — returns performance timings, entity counts, bus stats, and transaction history.
  - `static migrateSaveWithVerification(sourceState)` — transactional pre-Phase-11 migration with automatic rollback if any invariant fails.
- **Invariants Enforced**:
  - `commandId` idempotency (duplicate commands replay without side effects).
  - Optimistic concurrency (`expectedStateRevision` mismatch rejects cleanly).
  - Atomic rollback on exception or post-command invariant failure.
  - Single World Clock: `state.tick === state.worldMonth === state.world.worldMonth`.

### 1.2 `MultiStreamRng` (`src/engine2/core/MultiStreamRng.ts`)
- **Role**: Deterministic isolated PRNG streams.
- **State Ownership**: `state.engine2.rngStreams` (8 named streams: `worldGenesis`, `npcDecisions`, `lifecycle`, `power`, `missions`, `economy`, `eventSelection`, `narrativeVariants`).
- **Contract**:
  - `getStream(name): SeededRNG`
  - `snapshot() / restore(snapshot)` — exact state capture for rollback and save/load.
- **Invariant**: Advancing `narrativeVariants` NEVER mutates `economy`, `npcDecisions`, or `lifecycle` states.

### 1.3 `DomainEventBus` (`src/engine2/core/DomainEventBus.ts`)
- **Role**: Typed durable inter-domain event bus (strictly separate from player UI popups).
- **State Ownership**: `state.engine2.eventBus` (`durableQueue`, `recentHistory`, `processedEventIds`, `totalPublished`, `totalProcessed`, `recursiveLoopsPrevented`, `stormsThrottled`).
- **Contract**:
  - `registerSubscriber(subscriber)` — deterministic priority-sorted subscriber registration.
  - `publish(bus, event)` — enqueues durable event with recursion depth & storm throttling guards.
  - `flush(bus, state)` — delivers queued events idempotently (`processedBySubscribers` & `processedEventIds`).
- **Invariants**:
  - `MAX_RECURSION_DEPTH = 3` (prevents infinite event ping-pong).
  - `MAX_EVENTS_PER_FLUSH = 120` (storm throttling).
  - Bounded memory: `MAX_RECENT_HISTORY = 60`, `MAX_PROCESSED_IDS = 300`.

### 1.4 `EntityRegistry2` (`src/engine2/core/EntityRegistry.ts`)
- **Role**: Normalized entity catalog with spatial & relationship indices.
- **State Ownership**: `state.engine2.entityRegistry` (`entriesById`, `idsByNamespace`, `retiredIds`, `charactersByLocation`, `relationshipAdjacency`, `nextSeqByNamespace`).
- **Contract**:
  - `allocateStableId(registry, namespace, worldMonth)` — monotonic namespaced ID allocation.
  - `upsertEntity(registry, entry)` — O(1) steady-state upsert & spatial index maintenance.
  - `retireEntity(registry, entityId, worldMonth)` — archives entity, removes from active location index, records tombstone in `retiredIds`.
  - `linkRelationship(registry, actorA, actorB)` — bidirectional adjacency edge.
  - `syncFromGameState(registry, state)` — reconciles player, living/deceased NPCs (with LOD stride for >500 NPCs), factions, regions, and skills.
- **Invariants**:
  - Retired IDs can never be reused for new entities.
  - An active character belongs to at most one location bucket in `charactersByLocation`.

### 1.5 `SimulationBudgetManager` (`src/engine2/core/SimulationBudgetManager.ts`)
- **Role**: Per-tick compute budget allocator across LOD tiers.
- **Contract**:
  - `getNpcCognitionBudget(totalNpcCount)` — returns bounded per-tick processing quotas (`maxDetailed`, `maxStandard`, `maxDormant`) so tick duration stays within frame budgets regardless of world population size.

---

## 2. Action & Cognition Domains (`src/engine2/actions/`, `src/engine2/cognition/`)

### 2.1 `UniversalActionSystem` (`src/engine2/actions/UniversalActionSystem.ts`)
- **Role**: Shared action catalog, 100-unit monthly capacity allocation, resource reservation, and execution handlers for both Player and NPCs.
- **State Ownership**: `state.engine2.activeActions`, `state.engine2.playerAllocation`.
- **Contract**:
  - `getCatalog()` — returns built-in actions (`act_work`, `act_study`, `act_train`, `act_research`, `act_trade`, `act_travel`, `act_manage_org`, `act_adventure`, `act_socialize`, `act_recover`).
  - `validateAllocation(allocation)` — enforces `sum(units) <= 100` (zero Fatigue Meter).
  - `executeNpcAction(state, e2, npc, actionId, rng, extraParams)` — checks `npc.alive`, resource availability, reserves cost atomically before committing effects, and records high-impact causal entries.
- **Invariants**:
  - Deceased NPCs (`!npc.alive`) always return `{ executed: false, reason: 'NPC_DECEASED' }`.
  - Contested resource/wealth expenditures cannot double-spend.

### 2.2 `NpcCognitionEngine2` (`src/engine2/cognition/NpcCognitionEngine2.ts`)
- **Role**: Autonomous goal-driven NPC decision making, epistemic knowledge/belief separation, structured memories, and LOD transitions.
- **State Ownership**: `state.engine2.npcCognitionById`, `knowledgeByOwnerId`, `beliefsByOwnerId`.
- **Contract**:
  - `ensureProfile(e2, npc, worldMonth)` — initializes personality values, multi-horizon goals (`IMMEDIATE`, `MEDIUM_TERM`, `LIFE_GOAL`), and LOD tier.
  - `recordKnowledge(...)` / `hasVerifiedKnowledge(...)` — verified character knowledge strictly separated from `WORLD_TRUTH`.
  - `recordBelief(...)` — unverified beliefs/rumors (`isRumor: true`) that never satisfy verified-knowledge checks.
  - `transitionLodTier(e2, npc, targetTier)` — transitions `DETAILED <-> STANDARD <-> DORMANT <-> ARCHIVED` while preserving NPC ID, goals, and structured memories.
  - `simulateMonthlyCognition(state, e2, rng, budget)` — runs `PERCEIVE -> EVALUATE -> PLAN -> RESERVE -> ACT -> OBSERVE -> LEARN -> REPLAN` within budget.

---

## 3. Multi-Scale World Domain (`src/engine2/world/`)

### 3.1 `MultiScaleWorldEngine2` (`src/engine2/world/MultiScaleWorldEngine2.ts`)
- **Role**: Macro-to-micro living world simulation (Levels 1–7).
- **State Ownership**: `state.engine2.multiScaleWorld` (`worldGraph`, `marketsBySettlementId`, `businessesById`, `technologiesById`, `organizationsById`, `recentResourceFlows`, `totalAggregatePopulation`, `multiScaleClocks`, `activeGlobalCrisis`, `costOfLivingIndex`).
- **Contract**:
  - `createInitialMultiScaleWorld(state)` — initializes World Graph, settlement markets, starter technologies, organizations, and aggregate population.
  - `processMultiScaleWorldTick(state, e2, rng)` — runs monthly market pricing & business trade, quarterly org governance & leadership succession, seasonal/yearly tech progression & diffusion, and decade/era shifts.
  - `getTotalWorldPopulation(state, e2)` — returns `aggregatePopulation + livingNamedNpcs` without double-counting.
  - `canInteractDirectly(e2, locA, locB)` / `getTravelMonths(e2, fromLoc, toLoc)` — enforces spatial graph constraints.
  - `validateSkillComponentComposition(components)` — validates data-driven Power 2.0 skill components (budget cap, stack limits, zero `eval` / forbidden scripts).
- **Domain Events Published**: `MarketPriceChanged`, `ResourceTransferred`, `TechnologyDiscovered`, `OrganizationLeadershipChanged`, `CrisisResolved`.

---

## 4. Narrative & Pack Domains (`src/engine2/narrative/`, `src/engine2/packs/`)

### 4.1 `CausalHistoryEngine` (`src/engine2/narrative/CausalHistoryEngine.ts`)
- **Role**: Directed causal consequence ledger with bounded archival slicing.
- **State Ownership**: `state.engine2.causalHistory`, `state.engine2.historicalArchives`.
- **Contract**:
  - `recordConsequence(e2, params)` — appends typed causal record (`DIRECT_CAUSE`, `CONTRIBUTING_CAUSE`, `INDIRECT_INFLUENCE`, `CONTEXT_ONLY`).
  - `archiveOldestSlice(e2, count)` — moves oldest non-protected records to compacted `HistoricalArchiveSlice` (max 40 records/slice, max 24 slices, never evicting active story origin IDs).
  - `findRecordById(e2, recordId)` / `traceCausalChain(e2, recordId, maxDepth)` — retrieves across active + archived slices.

### 4.2 `GameDirector2` (`src/engine2/narrative/GameDirector2.ts`)
- **Role**: Event arbitration, childhood protection, procedural storylet composition, semantic novelty enforcement, continuous/main story autonomy, and pure Thai narrative realization.
- **State Ownership**: `state.engine2.continuousStories`, `arbitrationTraces`, `storyletLastTriggeredMonth`.
- **Contract**:
  - `arbitrateEvents(state, e2, candidates)` — guarantees max 1 blocking popup per month and prioritizes mandatory milestones.
  - `advanceContinuousStoriesAndMainStoryAutonomy(state, e2)` — progresses active world stories & main story stages even without player participation.
  - `tryComposeContextualStorylet(state, e2, rng)` — composes procedural storylets strictly for `ageMonths >= 144` when `pendingEvent === null`.
  - `realizeThaiText(template, bindings)` — safe token substitution that strips unresolved tokens and foreign CJK artifacts while remaining read-only (zero state mutation).

### 4.3 `WorldAndContentPackRegistry` (`src/engine2/packs/WorldAndContentPacks.ts`)
- **Role**: Declarative World Packs (`ISEKAI_WORLD_PACK`, `HUNTER_WORLD_PACK`), versioned Content Pack registry, strict Content Compiler Validator, and Developer Authoring Eligibility Inspector.
- **Contract**:
  - `getWorldPackByType(worldType)` / `registerWorldPack(pack)` — allows adding World 3+ without Kernel edits.
  - `validateContentPack(pack)` / `registerContentPack(pack)` / `unregisterContentPack(packId)` — rejects missing Thai localization, forbidden scripts (`eval`/`Function`), or unsafe stack limits.
  - `inspectStoryletEligibility(state, storylet)` — explains exact eligibility pass/fail reasons for content authors.

---

## 5. Host Facade Integration (`src/engine/GameEngine.ts`)

`GameEngine` holds `private kernel: SimulationKernel2` and delegates:
- `advanceOneMonth()` -> `this.kernel.advanceMonth()`
- `dispatchCommand(cmd)` -> `this.kernel.dispatchCommand(cmd)`
- `getReadModel()` -> `this.kernel.getReadModel()`
- `getEngine2Diagnostics()` -> `this.kernel.getDiagnostics()`
- `bindActiveSlot(slotId)` — authoritative slot binding replacing direct `App.tsx` mutations.
