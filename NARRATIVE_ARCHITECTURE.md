# NARRATIVE ARCHITECTURE — INFINITE NARRATIVE FRAMEWORK (PHASE 11.2)
**Project**: ONE LIFE, TWO WORLDS (ชีวิตเดียว สองโลก)  
**Engine**: Living World Engine 2.0 (`ENGINE_2_SAVE_SCHEMA_VERSION = '11.2.0'`, `PHASE_11_2_NARRATIVE_VERSION = '2.2.0'`)  
**Runtime AI APIs**: None (`0` external LLM or runtime AI calls — 100% deterministic local simulation)

---

## 1. Architectural Principle: Single Kernel, Zero Duplicate Engines

Phase 11.2 extends the existing **Living World Engine 2.0** (`src/engine2/`) directly in place. It introduces **no second simulation kernel**, **no second world clock**, **no second NPC cognition loop**, and **no independent popup/event generator**. Every narrative consequence commits through the single authoritative `SimulationKernel2` (`src/engine2/core/SimulationKernel.ts`) and `CausalHistoryEngine` (`src/engine2/narrative/CausalHistoryEngine.ts`), and every player-facing choice routes through the single `GameDirector2` (`src/engine2/narrative/GameDirector2.ts`).

---

## 2. Six-Layer Infinite Narrative Architecture

| Layer | Module(s) | Core Responsibility |
|---|---|---|
| **Layer 1: World & Character Narrative State** | `src/engine2/narrative/InfiniteNarrativeSystems.ts`, `src/engine2/narrative/CausalHistoryEngine.ts`, `src/engine2/types.ts` | Maintains structured `NarrativeFactRecord` entries with strict 3-layer epistemic separation (`OBJECTIVE_FACT` / `REPORTED_INFORMATION` / `SUBJECTIVE_INTERPRETATION`), `RumorGuard` (rumors never alter World Truth), indexed `DeepNarrativeContext`, and archive protection for active narrative references. |
| **Layer 2: Storylet & Composition Engine** | `src/engine2/narrative/GameDirector2.ts`, `src/engine2/narrative/NarrativeRealizationAndTools.ts`, `src/engine2/packs/NarrativeStoryletCatalog.ts`, `src/engine2/packs/NarrativeBlueprintsAndRules.ts` | Evaluates 180 contextual Storylet Archetypes against Hard Eligibility (world, era, age, facts, living actors) and 80 Action Blueprints (feasibility, affordability, skills, non-generic actions) with Resource Conflict Guard (no double-booked money or NPCs). |
| **Layer 3: Narrative Director & Pacing Engine** | `src/engine2/narrative/GameDirector2.ts`, `src/engine/Phase1051ChildhoodEventDirector.ts` | Enforces 6-Level Semantic Novelty filtering, P0–P7 context priority scoring, Single Active Blocking Popup invariant, Empty Pool Safety (`null` return without recycling), and strict Childhood Protection (`ageMonths < 144` never bypassed). |
| **Layer 4: Long-Form Story, Opportunity, Quest & Causality** | `src/engine2/narrative/InfiniteNarrativeSystems.ts`, `src/engine2/packs/NarrativeArcLibrary.ts` | Manages Persistent Opportunities (with expiry & alternative living NPC reassignment), Systemic Dynamic Quests (real funded reward sources), Personal Main Story (16 themes), 36 Multi-Horizon Story Arcs (state-based transitions backed by real `causeRecordId`), 100 Acyclic Delayed Consequence Rules (idempotent single-resolution), Narrative Memory Callbacks, 30 Story Intersection Patterns, World Main Story Autonomy & World Aftermath, and Multi-Generational Transfer. |
| **Layer 5: Knowledge-Aware Emotional Realizer** | `src/engine2/narrative/NarrativeRealizationAndTools.ts` | Pure read-only Thai text realization that inspects player visibility (`VISIBLE` / `PARTIAL` / `UNKNOWN`), injects authentic actor/city/era bindings with zero raw placeholders, and respects knowledge boundaries (never leaks hidden NPC motives or future plot). |
| **Layer 6: Story Journal, Life Chapters 2.0 & Authoring Tools** | `src/engine2/narrative/NarrativeRealizationAndTools.ts`, `src/components/EventAndLogCenter.tsx`, `src/App.tsx`, `src/components/Phase104Modals.tsx` | Pure read-only 9-category Dynamic Story Journal (`DynamicStoryJournalReadModel` — exact Section 34 Thai categories with interactive `ตอบรับโอกาส / ปฏิเสธอย่างสุภาพ` actions wired to `GameEngine.respondToOpportunity`), evidence-backed Life Chapters 2.0 (zero retroactive fabrication), and all 10 isolated `StoryAuthoringTools2` inspectors/diagnostics APIs. |

---

## 3. Authoritative Monthly Pipeline Integration

Within `SimulationKernel2.executeDeterministicMonthlyPipeline()` (one month per tick):
1. **Stages 1–10**: Authoritative `LifeSimulationEngine.processOneMonthTick` (age, focus, HP, childhood pacing, Age 12 Milestones, First Gate once per world).
2. **Stage 11**: `MultiScaleWorldEngine2.processMultiScaleWorldTick` (markets, prices, resources, organizations, technologies).
3. **Stage 12**: `NpcCognitionEngine2.simulateMonthlyCognition` (NPC goals, GOAP plans, emotions, memories, social graph, 60 Personal Story templates).
4. **Stage 13**: `GameDirector2.advanceContinuousStoriesAndMainStoryAutonomy` + `GameDirector2.tickInfiniteNarrativeMonthly`:
   - Processes idempotent due delayed consequences (`processDueDelayedConsequences`).
   - Ticks persistent opportunities (`tickOpportunitiesMonthly`) for expiry and alternative NPC reassignment.
   - Advances active story arcs & evaluates shared-context story intersections (`evaluateStoryIntersections`).
   - Re-evaluates emergent Personal Main Story theme (`evaluatePersonalMainStory`) and non-repeating Life Chapters 2.0 (`syncLifeChapters2`).
   - Ensures immutable historical `playerRole` once World Main Story transitions to `RESOLVED` and generates persistent World Aftermath records (`ensureWorldAftermathForResolvedMainStory`).
5. **Stage 14**: If `state.pendingEvent === null && state.character.ageMonths >= 144`, `GameDirector2.tryComposeContextualStorylet` delegates to `composeInfiniteStorylet` first, guaranteeing strict Childhood `< 144` protection and Single Active Blocking Popup.
6. **Stage 15**: `EntityRegistry2.syncFromGameState` + `MonthAdvanced` domain event.

---

## 4. Six-Level Semantic Novelty Filter (`GameDirector2.evaluateSixLevelSemanticNovelty`)

Every candidate Storylet passes all 6 novelty gates before composition:
1. **Level 1 — Exact Storylet ID Cooldown**: blocks identical `storyletId` within `cooldownPolicy.exactMonths`.
2. **Level 2 — Semantic Family Cooldown**: blocks same `semanticFamilyId` within `cooldownPolicy.semanticMonths` regardless of NPC renaming.
3. **Level 3 — Scenario Intent Cooldown**: avoids repeating the same `scenarioIntent` within 6 months.
4. **Level 4 — Outcome Structure Saturation**: prevents consecutive identical `opportunityType::channel` structures within 4 months.
5. **Level 5 — Actor Context Pair Cooldown**: prevents repeating `(primaryNpcId, storyFunction)` within `cooldownPolicy.actorPairMonths`.
6. **Level 6 — Story Function Rhythm**: prevents back-to-back identical `storyFunction` within 3 months.

---

## 5. Multi-Generational Continuity & Save Schema Migration

- **Save Migration (`11.1.0 -> 11.2.0`)**: Handled transactionally in `SimulationKernel2.migrateSaveWithVerification()` via `ensureInfiniteNarrativeState(state, e2)`. Preserves all 3 Save Slots, Character IDs, Cultural NPC Names, World Month, pending choices, bound actors, story threads, cooldowns, and RNG streams without fabricating any retroactive narrative history.
- **Generational Transfer (`handleGenerationalNarrativeTransfer`)**:
  - Archives character-scoped Story Arcs while preserving `FAMILY` / `DYNASTY` / `WORLD` arcs and full `causalHistory` / `worldAftermaths`.
  - Records genuine `LegacyRecord` entries only when real teaching, artifacts, or institutions exist.
  - Initializes a fresh Personal Main Story and empty starting Life Chapter for the successor — **zero private memory copy and zero free mastery**.

---

## 6. Performance & Memory Profile

Measured directly from live engine profiling and 100-year 3-generation stress testing (`Gen 1 -> Gen 2 -> Gen 3`):
- `buildDeepNarrativeContext`: **`0.05 ms / call`**
- `tickInfiniteNarrativeMonthly`: **`0.064 ms / month`**
- Full Stage 13–14 `narrativeDirectorMs` overhead: **`0.28 ms / month`** (`51 ms` over `180` months)
- `infiniteNarrative` serialized footprint after 20 years (240 months): **`30.8 KB`**
- Journal + Context read-model query latency across 10y–100y (3 generations): **`1.01 – 2.76 ms`**
- Active `causalHistory` bounded cleanly (`113 – 140` active records with `24` archive slices and `0` stuck active arcs at 100y).
