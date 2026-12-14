# Living World Engine 2.0 — System Architecture (`ONE LIFE, TWO WORLDS`)

## 1. Original Pre-Phase-11 Architecture Audit & Root Causes

Before designing and implementing **Living World Engine 2.0 (Phase 11)**, the existing codebase (`src/engine/*`, `src/data/*`, `src/App.tsx`, `src/types/game.ts`) was audited directly from source.

### 1.1 Key Strengths Preserved
- **Single-Tick Simulation Progression**: `LifeSimulationEngine.processOneMonthTick()` already served as the primary 1-tick = 1-month advancement loop without a Fatigue Meter.
- **Hotfix 10.5.1 Childhood Pacing**: `Phase1051ChildhoodEventDirector` enforced semantic anti-repetition, childhood optional budgets, and mandatory Age-12 milestone ordering.
- **Cultural Naming Consistency**: `CulturalNamingEngine` (Phase 10.1.1) provided deterministic cultural name generation and marriage surname consistency.
- **3-Slot Save System & Generational Transfer**: `Phase88SaveAndSettingsEngine` (generation-fenced commit tokens) and `Phase97GenerationalEngine` (same-world successor transfer) were already operational.

### 1.2 Structural Weaknesses & Bottlenecks Identified
1. **UI-to-Engine Direct State Mutation**: `src/App.tsx` directly mutated `current.activeSlotId` / `st.activeSlotId` instead of routing mutations through an authoritative Kernel command API.
2. **Coupled Single-Stream RNG**: A single global `SeededRNG` stream meant cosmetic or narrative rolls could perturb economic/NPC/lifecycle determinism.
3. **Lack of Command Idempotency & Transactional Rollback**: Multi-domain player actions lacked `commandId` idempotency tracking, optimistic `stateRevision` checks, and automatic atomic rollback on invariant violation.
4. **Implicit Cross-Module Coupling**: Cross-system consequences were called imperatively rather than published over a typed durable Domain Event Bus with recursion protection and storm throttling.
5. **Hidden O(N²) Scalability Traps (Discovered & Eliminated During Phase 11 Benchmarking)**:
   - `NPCSimulationEngine.processAnnualFamilyAndMarriage()` lacked a `tier === 3` guard, causing distant unmet Tier 3 NPCs to run O(N²) spouse scans (`state.npcs.find` + `Set` builds).
   - `Phase94RelationshipStoryEngine.ensureNpcPhase94Profile()` scanned `state.directionalRelationships.some(...)` inside an N-NPC loop and evaluated unmet Tier 3 NPCs every month.
   - `Phase104ReleaseCandidateEngine.evaluateAchievements()` re-scanned `state.npcs` 4 times inside a 60-achievement closure (`240 × N` iterations per tick).
   - `Phase97BDynastyEngine.syncDynastyRegistry()` deep-cloned `dynasty.membersById` and scanned all `state.npcs` every month regardless of world size.
   - `GameEngine.advanceOneMonth()` ran `structuredClone(this.state)` every 12 months unconditionally even at 20,000 NPCs.
6. **Unbounded Causal Archive Bloat (Caught During Phase 11 Profiling)**:
   - Recording every routine NPC monthly `act_work` / `act_recover` action into `CausalHistoryEngine` grew `historicalArchives` to 2,746 KB within 12 years; fixed by filtering causal records to high-impact actions/milestones and compacting archived slices to bounded windows.
7. **Missing Epistemic Separation & Data-Driven World Packs**:
   - No formal 3-layer separation between `WORLD_TRUTH`, `CHARACTER_KNOWLEDGE`, and `CHARACTER_BELIEF`.
   - World-specific rules (Isekai vs Hunter) were branched imperatively instead of declarative `WorldPack` contracts.

---

## 2. Architectural Decision Records (ADRs)

| ADR | Decision | Rationale |
|---|---|---|
| **ADR-01** | **Single Authoritative Simulation Kernel 2.0 (`SimulationKernel2`)** wrapping `LifeSimulationEngine` & all Engine 2.0 domains behind one World Clock (`state.tick === state.worldMonth === state.world.worldMonth`). | Guarantees zero duplicate schedulers, zero double ticks, headless execution without React, and full backward compatibility with Phases 1–10.5.1. |
| **ADR-02** | **Command & Transaction Architecture (`dispatchCommand`)** with `commandId` idempotency, `expectedStateRevision` optimistic concurrency, invariant validation, and atomic rollback on failure. | Eliminates double-spending, half-committed trades/builds, and stale UI race conditions. |
| **ADR-03** | **Typed Durable Domain Event Bus (`DomainEventBus`)** strictly separated from Player Choice Popups (`GameDirector2`). | Prevents simulation facts from accidentally spawning UI popups, eliminates recursive loops (`MAX_RECURSION_DEPTH = 3`), and throttles event storms (`MAX_EVENTS_PER_FLUSH = 120`). |
| **ADR-04** | **Normalized Entity Registry 2.0 (`EntityRegistry2`)** with stable namespaced IDs, retired ID tombstones, O(1) steady-state spatial index, and relationship adjacency graph. | Supports 100,000+ named records with O(1) lookup (`0.0018ms` measured) and prevents ID resurrection or location desync. |
| **ADR-05** | **Multi-Stream Seeded RNG (`MultiStreamRng`)** with 8 isolated deterministic streams (`worldGenesis`, `npcDecisions`, `lifecycle`, `power`, `missions`, `economy`, `eventSelection`, `narrativeVariants`). | Narrative/UI variation rolls never alter simulation outcomes, preserving strict seed reproducibility across Manual and Auto x1–x10. |
| **ADR-06** | **Universal Action System (100 Monthly Capacity Units, No Fatigue Meter)** + **NPC Cognition 2.0** (`PERCEIVE -> EVALUATE -> PLAN -> RESERVE -> ACT -> OBSERVE -> LEARN -> REPLAN`) with 3-Layer Epistemic Separation. | Unifies Player and NPC action semantics, enforces atomic resource reservation, and prevents NPC omniscience. |
| **ADR-07** | **Adaptive LOD & Bounded Memory Architecture** across Tier 1/2/3 NPCs, Causal History Graph (`MAX_ACTIVE = 150`, `MAX_SLICES = 24`), and Domain Event Bus (`MAX_RECENT_HISTORY = 60`). | Scales cleanly from Standard Mobile (500 NPCs: `21.68ms`) to Massive Worlds (20,000 NPCs: `509.44ms`) and 1,000–5,000 year world simulations without memory leaks. |
| **ADR-08** | **Data-Driven World Packs & Versioned Content Packs** validated by a strict static compiler (no `eval`, no infinite skill stacking, required Thai localization). | Enables adding new worlds (World 3+) and expansions without modifying the Core Kernel. |

---

## 3. Layered System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│ PRESENTATION LAYER (React Mobile Portrait UI — src/App.tsx)             │
│  • Consumes Read-Only Snapshots via engine.getReadModel()               │
│  • Dispatches Intent Commands via engine.dispatchCommand() / API        │
│  • ZERO direct simulation state mutation                                │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │ ReadModel / EngineCommand
┌───────────────────────────────────▼─────────────────────────────────────┐
│ KERNEL FACADE (src/engine/GameEngine.ts -> SimulationKernel2)           │
│  • Single Authoritative World Clock (1 Tick = 1 Month)                  │
│  • Command Idempotency, Revision Checks, Atomic Rollback Transactions   │
│  • State Invariant Validator & Save Migration 2.0                       │
└──────┬───────────────────┬─────────────────────┬────────────────────────┘
       │                   │                     │
┌──────▼──────┐   ┌────────▼────────┐   ┌────────▼────────────────────────┐
│ CORE INFRA  │   │ SIMULATION      │   │ NARRATIVE & PACK LAYER          │
│ src/engine2 │   │ DOMAINS         │   │ src/engine2/narrative & packs   │
│ /core/      │   │                 │   │                                 │
│ • MultiRng  │   │ • Universal     │   │ • CausalHistoryEngine           │
│ • EventBus  │   │   Action System │   │   (Directed Causal Graph +      │
│ • Entity    │   │ • NpcCognition2 │   │    Compacted Era Archives)      │
│   Registry2 │   │   (Goals, Plans,│   │ • GameDirector2                 │
│ • BudgetMgr │   │    Knowledge,   │   │   (Arbitration, Childhood Guard,│
│             │   │    Beliefs, LOD)│   │    Storylets, Semantic Novelty, │
│             │   │ • MultiScale    │   │    Continuous & Main Story,     │
│             │   │   WorldEngine2  │   │    Thai Realizer)               │
│             │   │   (L1-L7, Graph,│   │ • WorldAndContentPackRegistry   │
│             │   │    Markets, Biz,│   │   (Isekai/Hunter Packs +        │
│             │   │    Tech, Orgs,  │   │    Strict Content Validator)    │
│             │   │    Power 2.0)   │   │                                 │
└─────────────┘   └─────────────────┘   └─────────────────────────────────┘
       │                   │                     │
┌──────▼───────────────────▼─────────────────────▼────────────────────────┐
│ LEGACY AUTHORITATIVE SUBSYSTEMS (Phases 1–10.5.1, invoked deterministically│
│ by SimulationKernel2 — never running duplicate schedulers):              │
│ LifeSimulationEngine, NPCSimulationEngine, EventEngine,                  │
│ Phase1051ChildhoodEventDirector, CulturalNamingEngine,                   │
│ Phase88SaveAndSettingsEngine, Phase97GenerationalEngine, etc.            │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Deterministic Monthly Execution Pipeline

Every `AdvanceMonth` command executes deterministically inside `SimulationKernel2.executeDeterministicMonthlyPipeline()`:

1. **Core Authoritative Tick (`LifeSimulationEngine.processOneMonthTick`)**:
   - Single World Clock increment (`tick`, `worldMonth`, `world.worldMonth`, `character.ageMonths`).
   - Age-12 Mandatory Blessing/Talent (Isekai) & First Gate / Awakening (Hunter) milestones.
   - Monthly Focus growth (100 capacity model, HP-based health, zero Fatigue Meter).
   - Education, Career, Skill Mastery, Personal & Macro Economy.
   - Adaptive-LOD NPC Lifecycle, Family Growth, Social Simulation, Dynasty Tick.
   - World Simulation, Missions, Organizations, Politics, Era Shifts.
   - Story Threads, Butterfly Consequences, Main Story, Event Selection (with Hotfix 10.5.1 Childhood Pacing).
2. **Milestone Domain Events**: Publishes `FirstGateOpened`, `BlessingGranted`, or `PowerAwakened` on transitions.
3. **Multi-Scale World Engine 2.0 (`MultiScaleWorldEngine2`)**:
   - Spatial city markets, dynamic scarcity pricing, business production & trade flows.
   - Civilization technology project progression & cross-settlement diffusion.
   - Organization leadership succession & vacancy resolution.
   - Multi-scale clock dispatchers: Monthly, Quarterly (3m), Seasonal (3m), Yearly (12m), Decade/Era (120m).
4. **NPC Cognition Engine 2.0 (`NpcCognitionEngine2`)**:
   - Budgeted execution (`SimulationBudgetManager`) prioritizing Tier 1 Detailed NPCs -> Tier 2 Standard -> Tier 3 Dormant.
   - 8-stage cognition loop: `PERCEIVE -> EVALUATE -> PLAN -> RESERVE -> ACT -> OBSERVE -> LEARN -> REPLAN`.
5. **Continuous Story & Main Story Autonomy (`GameDirector2`)**:
   - Advances active world story arcs and dynamic main story independently even when the player ignores them.
6. **Procedural Storylet Composition (`GameDirector2`)**:
   - Strictly gated by Childhood Protection (`ageMonths >= 144`, `pendingEvent === null`) and semantic novelty cooldowns.
7. **Entity Registry Sync & Bus Flush**:
   - O(1) steady-state updates to `EntityRegistry2`, publishes `MonthAdvanced`, and deterministically flushes `DomainEventBus`.
8. **Invariant Verification & Revision Commit**:
   - Verifies non-negative age, unique single blocking popup, consistent World Clock, and increments `stateRevision`.

---

## 5. Preserved Non-Negotiable Game Pillars

- **Mobile Portrait 9:16** layout, Focus Bar, Stats Popup, Choice Popup, Auto x1–x10, 1 Tick = 1 Month.
- **No Fatigue Meter**: Health remains HP/injury/risk-based; monthly capacity is a 100-unit allocation budget.
- **Age 12 Blessing & Talent Milestone** (Isekai) and **First Gate Once Per World + Age 12 Awakening** (Hunter).
- **Cultural NPC Naming & Family Surname Consistency** (Phase 10.1.1).
- **Childhood Narrative Protection & Semantic Anti-Repetition** (Hotfix 10.5.1).
- **Generational Same-World Successor Transfer** and **3 Isolated Save Slots** with stale-token protection.
- **100% Deterministic Local Engine**: Zero runtime AI API calls, zero `eval`, pure Thai UI text.
