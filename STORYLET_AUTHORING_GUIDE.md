# STORYLET AUTHORING GUIDE — PHASE 11.2 CONTENT PACK SPECIFICATION
**Project**: ONE LIFE, TWO WORLDS (ชีวิตเดียว สองโลก)  
**Registry & Compiler**: `src/engine2/packs/InfiniteNarrativeContentPack.ts`  
**Authoring Sandbox**: `StoryAuthoringTools2` in `src/engine2/narrative/NarrativeRealizationAndTools.ts`

---

## 1. Content Pack Extensibility Without Engine Changes

New narrative packs can be registered at runtime or load time through `NarrativeContentRegistry2.registerPack(...)` without modifying `SimulationKernel2`, `GameDirector2`, or `NpcCognitionEngine2`. Every registered pack is automatically verified by the **14-Rule Narrative Content Compiler** (`compileAndValidateNarrativeContent()`), which rejects invalid definitions before they can enter live gameplay.

---

## 2. Core Content Schemas

### A. Storylet Archetype (`NarrativeStoryletArchetype2`)
Required fields:
- `storyletId`: Unique stable ID (`stl_com_*`, `stl_isk_*`, `stl_hnt_*`, or custom pack prefix).
- `semanticFamilyId`: Semantic family key used by Level 2 Novelty Cooldown (renaming NPCs never bypasses this).
- `worldScope`: `'common' | 'isekai' | 'hunter'`.
- `eraScope`: `'any' | 'pre_first_gate' | 'post_first_gate'`.
- `ageScope`: `{ minAgeMonths, maxAgeMonths }` — strictly respected by Hard Eligibility; pre-12 (`< 144`) storylets are prohibited from awakening or gate-specific mechanics.
- `storyFunction`, `scenarioIntent`, `opportunityType`: Used by Levels 3–6 Novelty and P0–P7 Priority Scoring.
- `actorSlotRequirements`: Declares living actor role requirements (`friend`, `mentor`, `family`, `colleague`, etc.); dead NPCs are never bound as active present actors.
- `requiredFacts` / `forbiddenFacts`: Grounded world/character facts checked in `evaluateStoryletHardEligibility`.
- `actionBlueprintIds`: References 2–4 valid Action Blueprint IDs from `ACTION_BLUEPRINTS_80` (or registered pack).
- `presentationPolicy`: `{ channel, priorityTier, adaptiveLength }`.
- `cooldownPolicy`: `{ exactMonths, semanticMonths, actorPairMonths }`.
- `titleTemplateTh` / `bodyTemplateTh`: Thai localization templates with supported tokens (`{playerName}`, `{actorName}`, `{cityName}`, `{orgName}`, `{eraLabel}`) — zero unresolved placeholders permitted.

### B. Action Blueprint (`NarrativeActionBlueprint`)
- Every choice must be a **concrete, feasible action** backed by `eligibility` (`minAgeMonths`, `minInt`, `minCombat`, `requiresAwakened`, `requiresBoundNpc`) and `resourceCost` (`money`, `months`, `hpRisk`).
- **Forbidden Generic Special Choices**: Choices containing generic cheat phrases such as `"ใช้พลังพิเศษ"`, `"โชคช่วย"`, `"ทางลัดปาฏิหาริย์"`, or `"ตัวเลือกพิเศษ"` are automatically rejected by Compiler Rule 7.

### C. Long-Form Story Arc Template (`StoryArcTemplate2`)
- Defines a multi-stage state graph (`states: StoryArcStateNode[]`, `transitions: StoryArcTransitionDef[]`) with `defaultScope` (`PERSONAL | RELATIONSHIP | ORGANIZATION | REGIONAL | FAMILY | DYNASTY | WORLD`), `horizon` (`SHORT | MEDIUM | LONG | LIFETIME`), and at least one terminal state (`isTerminal: true`) so arcs can never hang indefinitely.
- Every state transition in runtime requires a real committed `causeRecordId` from `CausalHistoryEngine`.

### D. Acyclic Follow-up Rule (`CausalFollowUpRule`)
- Links a `triggerDomainEvent` or `sourceRuleId` to a delayed consequence (`minDelayMonths..maxDelayMonths`) with an optional `nextRuleId`.
- All follow-up chains must form a **DAG (Directed Acyclic Graph)** — Compiler Rule 10 runs DFS cycle detection across all rules and rejects any cycle (`FOLLOWUP_CYCLE_DETECTED`).

### E. Story Intersection Pattern (`StoryIntersectionPattern`)
- Declares `sharedContextType` (`SHARED_ACTOR | SHARED_LOCATION | SHARED_ORGANIZATION | SHARED_RESOURCE | SHARED_GOAL`), `conflictType`, and Thai narrative synthesis template triggered only when two active Story Arcs genuinely share that runtime entity.

---

## 3. The 14-Rule Narrative Content Compiler

Calling `compileAndValidateNarrativeContent(customPack?)` enforces all 14 validation rules:
1. Unique Storylet IDs (no duplicates).
2. Valid Storylet age ranges (`0 <= minAgeMonths <= maxAgeMonths`).
3. Valid World/Era alignment (no Isekai `post_first_gate`, no pre-12 awakening/gate storylets).
4. Complete Thai localization (`titleTemplateTh`, `bodyTemplateTh`, non-empty).
5. Valid Action Blueprint references (`actionBlueprintIds` must resolve in registry).
6. Minimum 2 feasible action blueprint slots per interactive storylet.
7. Zero Forbidden Generic Special Choices (`FORBIDDEN_GENERIC_CHOICE`).
8. Unique Story Arc Template IDs with valid state graphs and >= 1 terminal state.
9. Valid `arcTemplateId` links from Storylets to existing Story Arc Templates.
10. Acyclic Follow-up Graph verified by DFS (`FOLLOWUP_CYCLE_DETECTED`).
11. Valid Follow-up delay bounds (`minDelayMonths >= 1`, `maxDelayMonths >= minDelayMonths`).
12. Unique NPC Personal Story Template IDs and valid lowercase `NpcGoalCategory`.
13. Unique Story Intersection Pattern IDs with valid `sharedContextType` and `conflictType`.
14. Exact baseline pack integrity & non-empty semantic family tags.

---

## 4. Complete Developer Authoring & Diagnostics Suite (`StoryAuthoringTools2` — Section 38 & 40)

All 10 authoring, validation, and diagnostics APIs in `StoryAuthoringTools2` run **strictly read-only or on deep-cloned isolated snapshots** — guaranteeing **zero mutation to live `GameState`, `rngState`, `stateRevision`, or cooldowns** (verified byte-for-byte in `TEST 45`):

1. `StoryAuthoringTools2.previewScenarioOnTestSnapshot(baseState, contextOverrides?)` (also exposed via `engine.previewStoryAuthoring(...)`): Evaluates all eligible & rejected storylets, bound actors, feasible blueprints, and active intersections on an isolated clone.
2. `StoryAuthoringTools2.inspectStorylet(storyletId)`: Inspects a Storylet Archetype, its linked Story Arc Template, resolved Action Blueprints, and outgoing Follow-up Rules.
3. `StoryAuthoringTools2.inspectActorBindings(baseState, storyletId, contextOverrides?)`: Evaluates exact living actor role bindings and eligibility failure reasons on an isolated clone.
4. `StoryAuthoringTools2.validateChoiceBlueprints(baseState, storyletId, contextOverrides?)`: Validates every attached Action Blueprint's feasibility against character age, stats, wealth, and awakening state.
5. `StoryAuthoringTools2.inspectStoryArcGraph(arcTemplateId)`: Returns the full state-machine node and transition edge graph (including terminal states) for any Story Arc Template.
6. `StoryAuthoringTools2.browseSemanticFamilies()`: Lists every registered `semanticFamilyId`, its `worldScope`, and member Storylets.
7. `StoryAuthoringTools2.validateContentBundle()`: Executes the full 14-Rule Narrative Content Compiler (`compileAndValidateNarrativeContent()`).
8. `StoryAuthoringTools2.getCausalTraceForEntity(state, entityId)`: Traces up to 30 committed `CausalRecord` entries involving any character, NPC, or organization ID.
9. `StoryAuthoringTools2.debugStoryIntersections(baseState)`: Inspects active/resolved intersections, overlapping active Story Arc pairs, and all 30 intersection patterns.
10. `StoryAuthoringTools2.inspectNarrativeDiagnostics(baseState, limit?)`: Section 40 read-only trace viewer reporting active pacing phase, personal theme, active/archived arcs, open opportunities, semantic cooldown density, recent arbitration traces, and compiler health.

---

## 5. Current Registered Content Pack Inventory

| Content Category | Registered Count | Compiler Status |
|---|---:|---|
| Storylet Archetypes | **180** (60 Common / 60 Isekai / 60 Hunter) | `0` errors |
| Long-Form Story Arc Templates | **36** (12 Common / 12 Isekai / 12 Hunter) | `0` errors |
| Action Blueprints | **80** | `0` errors |
| Acyclic Causal Follow-up Rules | **100** | `0` errors (`0` cycles) |
| NPC Personal Story Templates | **60** (48 Phase 11.1 + 12 Phase 11.2) | `0` errors |
| Story Intersection Patterns | **30** | `0` errors |
| Personal Main Story Themes | **16** | `0` errors |
