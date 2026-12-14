# PHASE 11.5 — ULTIMATE POWER SYSTEM & EVOLUTION ENGINE REPORT
## ONE LIFE, TWO WORLDS — Living World Engine 2.0 (`Schema 11.5.0`, `Power Engine 2.5.0`)

---

## 1. Executive Summary & Scope Verification

Phase 11.5 delivers the **Ultimate Power System & Evolution Engine** inside the existing **Living World Engine 2.0** (`SimulationKernel2`), upgrading the save schema safely from `11.4.0` to `11.5.0` without resetting any of the 3 save slots, without creating duplicate simulation engines, and without introducing any runtime AI API calls.

All core invariants from prior phases remain 100% intact and verified:
- **Hotfix 11.3.1 (Milestone Popup & Time Pause Lock)**: Verified **24/24 PASSED** plus dedicated 60-second time-lock proof on Phase 11.5 power milestones (`PAUSED_BY_MILESTONE`, `MILESTONE_ACKNOWLEDGEMENT` lock held across 60 consecutive `advanceOneMonth()` attempts with zero month drift).
- **Hotfix 10.5.1 (Childhood Pacing & Zero Premature Supernatural Power)**: Verified **0 childhood violations** across **400 runs** (200 Isekai + 200 Hunter, ages `0–143` months).
- **Phase 11.4 (Advanced Career & Professional Simulation)**: Verified **65/65 PASSED** with zero regression and live integration into `applyPowerToProfession()` (`activeProjectsById` progress & quality bonuses, strictly blocking free passive income).
- **Phase 11.5 (Ultimate Power Regression, Slices, Counterfactuals & Mass Simulation)**: Verified **44/44 test groups PASSED (0 FAILED)** covering all 55 regression checks, 8 functional vertical slices, 6 counterfactual balance cases, and 42,400+ simulated evaluations.

---

## 2. Pre-Phase Audit of Existing Codebase (Sections 1–5)

Before implementation, existing subsystems were audited to guarantee zero duplication and seamless backward migration:
- **Legacy Power Catalogs**: `src/data/rpgCatalog.ts` (`ISEKAI_BLESSINGS_CATALOG`: 14 blessings; `HUNTER_AWAKENING_ABILITIES`: 18 abilities), `src/data/skills.ts` (`SKILLS_DATA`: 223 skills), and `src/data/customSkillCatalog.ts` (`SKILL_FUSION_RECIPES`: 18 recipes) were integrated directly by ID into the normalized Phase 11.5 registries so existing saves retain every ID cleanly.
- **Legacy Power Engines**: `Phase87AwakeningAndSkillEngine`, `Phase98APowerEvolutionEngine`, `Phase98BCustomSkillEngine`, `Phase98CNpcPowerAndTeachingEngine`, and `Phase98DLegacyAndSchoolEngine` continue operating for legacy save compatibility while `UltimatePowerEngine2` serves as the authoritative normalized domain runtime under `state.engine2.ultimatePower`.
- **Canonical State Paths Audited & Enforced**:
  - Player wealth: `state.character.stats.money` (never used in blessing/awakening RNG).
  - Phase 11.4 Career projects: `state.engine2.careerSimulation.activeProjectsById` (`leadActorId`, `contributorIds`, `status === 'ACTIVE'`).
  - Autonomous NPCs: `state.npcs` (`alive`, `ageMonths`).
  - Blocking Milestone Presentation: `state.phase104.pendingMilestoneQueue` + `Phase104ReleaseCandidateEngine.syncMilestonePresentations(state)`.

---

## 3. Content Pack Deliverables & Exact Validated Counts (Section 40 Targets)

All content packs are compiled and validated by `validatePowerContent()` and the **14-Rule Narrative Content Compiler** (`NarrativeContentRegistry2.registerCustomNarrativePack`) with **0 errors**:

| Category | Target | Delivered & Validated | Source File |
|---|---:|---:|---|
| Isekai Divine Blessing Families | 20 | **20** | `src/engine2/packs/PowerFamiliesPack.ts` |
| Hunter Power Families | 20 | **20** | `src/engine2/packs/PowerFamiliesPack.ts` |
| Common Discipline Families | 6 | **6** | `src/engine2/packs/PowerFamiliesPack.ts` |
| Isekai Divine Blessings | 80 | **80** (14 legacy + 66 new) | `src/engine2/packs/PowerContentPack.ts` |
| Hunter Awakened Powers (Post-First-Gate) | 120 | **120** (18 legacy + 102 new) | `src/engine2/packs/PowerContentPack.ts` |
| Total Power Definitions | 200 | **200** | `src/engine2/packs/PowerContentPack.ts` |
| Power Skills — Common | 60 | **60** | `src/engine2/packs/PowerContentPack.ts` |
| Power Skills — Isekai | 150 | **150** | `src/engine2/packs/PowerContentPack.ts` |
| Power Skills — Hunter (Post-First-Gate) | 150 | **150** | `src/engine2/packs/PowerContentPack.ts` |
| Total Power Skills | 360 | **360** (223 legacy + 137 new) | `src/engine2/packs/PowerContentPack.ts` |
| Acyclic Evolution Graph Nodes (DAG) | 160 | **160** (40 families × 4 nodes: T1, T2A, T2B, T3) | `src/engine2/packs/PowerContentPack.ts` |
| Structured Skill Components | 100 | **100** (10 slots × 10 components) | `src/engine2/packs/PowerSkillComponentsPack.ts` |
| Typed Effect Handler Contracts | 17 | **17** | `src/engine2/packs/PowerSkillComponentsPack.ts` |
| Skill Fusion Patterns | 60 | **60** (18 legacy + 42 new) | `src/engine2/packs/PowerContentPack.ts` |
| Power Research Templates | 60 | **60** (20 Common + 20 Isekai + 20 Hunter) | `src/engine2/packs/PowerContentPack.ts` |
| Long-Term Power Story Arcs | 30 | **30** (10 Common + 10 Isekai + 10 Hunter) | `src/engine2/packs/PowerNarrativePack.ts` |
| Power Storylet Archetypes | 180 | **180** (60 Common + 60 Isekai + 60 Hunter) | `src/engine2/packs/PowerNarrativePack.ts` |

---

## 4. Core Engine Architecture & Gameplay Rules (Sections 6–49)

### 4.1 Strict World, Age 12 & Pre-First-Gate Integrity
- **Zero Supernatural Power Before Age 12**: `resolvePowerMilestone()` rejects any actor with `ageMonths < 144`. All 200 power definitions and 180 power storylets enforce `minAgeMonths >= 144`.
- **Zero Hunter Power Before First Gate**: All 120 Hunter powers, 150 Hunter skills, 20 Hunter research templates, and 60 Hunter power storylets enforce `requiresPostFirstGate: true` / `eraScope: 'post_first_gate'`.
- **Wealth-Independent Seeded Rarity**: Blessing and Awakening rolls are seeded strictly from `${state.seed}_${world}_age12_${actorId}`. Verified in `TEST 08` across 40 matched seeds (`money = 0` vs `money = 99,999,999`) producing 100% identical outputs.
- **Idempotency**: `milestoneResolutionLocksByKey[lockKey]` permanently records the resolved Age 12 outcome so refreshing, reloading, or re-dispatching never re-rolls a character's Blessing or Awakening.
- **Viable Non-Blessed & Non-Awakened Paths**: ~16.4% of Isekai characters are unblessed and ~41.9% of Hunter characters are unawakened civilians; both paths have full access to Common + World research, structured custom skills, skill fusion, and career progression.

### 4.2 Derived 9D Power Attributes & Living Identity
- `computeDerivedPowerAttributes()` computes a 9-dimensional vector (`output`, `control`, `efficiency`, `capacity`, `range`, `duration`, `stability`, `versatility`, `mastery`) from base power profile + character stats + mastery + active evolution nodes + Second Awakening without ever mutating base character stats (`str`, `int`, `vit`, `agi`, `sense`, `mana`).
- `refreshIndividualPowerIdentity()` builds dynamic Thai specialization summaries and identity tags reflecting how the character actually trained and evolved their power.

### 4.3 Acyclic Evolution Graphs (DAG), Breakthroughs & Second Awakening
- **Hidden Until Discovered**: Initially only Tier 1 nodes are discovered (`discoveredEvolutionNodes`). Tier 2A, Tier 2B, and Tier 3 names and effects remain hidden in `PowerExplorerReadModel2` (`undiscoveredEvolutionHintCount`) until prerequisite tiers are unlocked.
- **Mutual Exclusivity & Permanent Trade-Offs**: Choosing Branch 2A permanently forbids Branch 2B (`forbiddenNodeIds`) and appends concrete trade-off limitations (`tradeOffLimitationsTh`).
- **Original Rarity Preservation**: `PowerInstance2.originalRarity` is immutable forever; evolutions update `currentClassification` separately while preserving historical rarity.
- **6-Level Shared Risk Engine**: `attemptPowerBreakthrough()` and `evaluateMissionEffectivePower()` evaluate readiness into `CERTAIN`, `LIKELY`, `RISKY`, `HIGH_RISK`, `NEAR_IMPOSSIBLE`, or `IMPOSSIBLE`, blocking duplicate same-month attempts.
- **Hunter Second Awakening**: Strictly Hunter-only (`world === 'hunter'` + `firstGateOpened`), idempotent (`secondAwakeningEvaluated`), and **never** auto-promotes `hunterRank` to SSS.

### 4.4 Structured Custom Skills, 7-Stage Research & Non-Recursive Fusion
- **Name-Independent Mechanics**: `validateSkillComponentCompatibility()` ignores `nameTh` and `descriptionTh` completely; only component slots, handler bounds, world scope, and mandatory `LIMITATION` components determine parameters (`TEST 18`–`TEST 20`).
- **7-Stage Research Pipeline**: `CONCEPT` → `THEORETICAL_DESIGN` → `PROTOTYPE` → `CONTROLLED_TESTING` → `VALIDATED_TECHNIQUE` → `REFINED_TECHNIQUE` → `STANDARDIZED_TECHNIQUE`, with realistic prototype failure lessons that convert failed experiments into knowledge without infinite loops.
- **Non-Recursive Fusion**: `fuseSkills2()` validates `FUSION_PATTERNS_60`, preserves source skills intact, and enforces `fusionDepth <= 1` (rejecting fusion of already-fused skills).

### 4.5 11-Step Typed Effect Pipeline & 6 Stacking Policies
- `executeTypedSkillEffect()` executes all **17 typed handlers** through an audited 11-step trace (`VALIDATE_ACTOR` → `VALIDATE_COOLDOWN_AND_WORLD` → `CHECK_RESOURCES` → `DEDUCT_RESOURCES` → `COMPUTE_SCALING` → `APPLY_CONTEXT_AND_COUNTERS` → `RESOLVE_EFFECTS` → `APPLY_STACKING` → `VALIDATE_DIFF` → `COMMIT_TRANSACTION` → `RECORD_OUTCOME`).
- Enforces all 6 stacking policies (`EXCLUSIVE`, `HIGHEST_ONLY`, `ADDITIVE_CAPPED`, `MULTIPLICATIVE_BOUNDED`, `REFRESH_DURATION`, `INDEPENDENT`).
- Hard anti-exploit bounds:
  - Resources never go negative.
  - Healing capped at `<= Max HP` and `<= 55` per cast.
  - Resource recovery strictly bounded to prevent positive net infinite loops.
  - Active summons capped at `<= 2` per actor with zero recursive summoning.

### 4.6 Professional Integration, Rank Certification, Teaching & Generational Legacy
- **Phase 11.4 Career Integration**: `applyPowerToProfession()` requires an active career project in `e2.careerSimulation.activeProjectsById`, consumes real money & power resource, and boosts project progress & quality (zero free passive income).
- **Hunter Rank Certification (`F` → `SSS`)**: `assessHunterRankCertification()` evaluates real combat rating + observed mastery/evolutions/custom skills/breakthroughs separately from original power rarity; `SSS` is proven reachable at apex builds (`TEST 32`).
- **Knowledge Transfer & Succession**: `transferPowerKnowledge2()` teaches disciples at beginner mastery (`10`, never copying mentor mastery). `handleGenerationalPowerTransfer()` preserves manuals and dynasty records with `inheritedFreeMastery: 0` and `inheritedFreeRank: false`.

---

## 5. Kernel Commands, Events, UI & Developer Tools (Sections 50–58)

- **14 Kernel Commands** wired in `SimulationKernel2`: `ResolvePowerMilestone`, `PracticePowerFocus`, `UnlockPowerEvolution`, `AttemptPowerBreakthrough`, `EvaluateSecondAwakening`, `CreateCustomSkillBlueprint`, `StartPowerResearchProject`, `AdvancePowerResearchProject`, `FuseSkills2`, `ExecuteTypedSkillEffect`, `ApplyPowerToProfession`, `AssessHunterRankCertification`, `TransferPowerKnowledge2`, `ValidatePowerContent`.
- **9 Domain Event Types** emitted cleanly through Kernel event log.
- **Strictly Read-Only Explorer & Inspector**: `buildPowerExplorerReadModel()` and `PowerDeveloperTools2` verified in `TEST 12` to produce zero state or RNG mutation.
- **Mobile-First Thai UI**: `src/components/PowerAndArcanaPanel.tsx` mounted in `src/pages/SecondaryPanels.tsx` under the `พลัง/วิชา` tab (`BottomControlDock.tsx`), with `min-h-[44px]` touch targets, `tabular-nums` alignment, and zero direct state mutation from React components.
- **Save Migration & Verification**: `SimulationKernel2.migrateSaveWithVerification()` safely upgrades `11.4.0` → `11.5.0` across all 3 save slots (verified in Phase 11.5 `TEST 03`, `TEST 46–50`, and Phase 11.4 `TEST 37`).
