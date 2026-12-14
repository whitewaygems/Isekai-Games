# POWER DOMAIN ARCHITECTURE — Living World Engine 2.0 (Phase 11.5)

## 1. Architectural Placement Inside Living World Engine 2.0

Phase 11.5 extends `SimulationKernel2` (`src/engine2/core/SimulationKernel.ts`) rather than introducing a parallel engine:

```
UI (PowerAndArcanaPanel.tsx)
   │  dispatches typed EngineCommand (14 Power Commands)
   ▼
SimulationKernel2.dispatchCommand()
   │  validates session/actor -> executes command -> emits DomainEvent -> checks invariants
   ▼
UltimatePowerEngine2 (src/engine2/power/UltimatePowerEngine2.ts)
   ├── PowerContentRegistry2 (80 Blessings, 120 Hunter Powers, 360 Skills, 160 Evo Nodes, 100 Components, 60 Fusions, 60 Research, 17 Handlers)
   ├── Phase104ReleaseCandidateEngine (Hotfix 11.3.1 BLOCKING_ACKNOWLEDGEMENT pause lock)
   ├── AdvancedCareerEngine2 state (`e2.careerSimulation.activeProjectsById`)
   └── NarrativeContentRegistry2 (`PowerNarrativePack.ts`: 30 Arcs, 180 Storylets)
   │
   ▼  Read-Only Projection (ZERO state / RNG mutation)
PowerReadModelsAndTools.ts (`buildPowerExplorerReadModel`, `PowerDeveloperTools2`)
```

---

## 2. Normalized Runtime State (`state.engine2.ultimatePower`)

Defined in `src/engine2/types.ts` (`UltimatePowerRuntimeState2`, schema version `11.5.0`, power engine version `2.5.0`):

- `powerInstancesByActorId: Record<string, PowerInstance2>` — Per-actor immutable origin + mutable mastery, evolution nodes, resource pool, identity summary, and modification audit log.
- `learnedSkillsByActorId: Record<string, Record<string, LearnedPowerSkillEntry2>>` — Standard and custom skills learned with individual mastery (`0–100`) and cooldown tracking.
- `customSkillsById: Record<string, CustomSkillDefinition2>` — Validated custom and fused skills (`fusionDepth: 0 | 1`).
- `researchProjectsById: Record<string, PowerResearchProject2>` — Active and completed 7-stage research projects.
- `breakthroughRecordsById: Record<string, BreakthroughRecord2>` — Historical breakthrough attempts with 6-level Shared Risk evaluation.
- `assessmentsById: Record<string, PowerAssessmentRecord2>` — Official Hunter Association Rank certifications (`Unawakened`, `F`–`SSS`).
- `summonedEntitiesById: Record<string, SummonedEntityRecord2>` — Registered active summons with bounded expiry (`<= 2` active per actor).
- `activeEffectsByActorId: Record<string, ActiveTypedEffectInstance2[]>` — Active typed status/buff/barrier effects governed by the 6 stacking policies.
- `powerLegacyTransfersById: Record<string, PowerLegacyTransferRecord2>` — Generational manuals and historical lineage records (`inheritedFreeMastery: 0`, `inheritedFreeRank: false`).
- `milestoneResolutionLocksByKey: Record<string, MilestoneResolutionLock2>` — Permanent idempotency locks for Age 12 Blessings and Hunter Awakenings.
- `effectTraces: PowerEffectTrace2[]` — Rolling 60-entry 11-step execution traces for deterministic auditing.

---

## 3. Derived 9-Dimensional Power Attribute Vector

Base stats (`str`, `int`, `vit`, `agi`, `sense`, `mana`) are never overwritten by power calculations. Instead, `computeDerivedPowerAttributes()` computes a pure 9D projection:

1. `output` — Peak offensive or operational magnitude.
2. `control` — Precision, targeting discrimination, and breakthrough stability.
3. `efficiency` — Resource conservation and stamina/mana cost reduction.
4. `capacity` — Usable resource pool ceiling and sustained throughput.
5. `range` — Spatial reach and exploration/reconnaissance coverage.
6. `duration` — Persistence of wards, buffs, zones, and summons.
7. `stability` — Resistance to backlash, interference, and adverse terrain.
8. `versatility` — Adaptability across the 6 mission contexts and professional tasks.
9. `mastery` — Overall cultivated proficiency (`0–100`) with diminishing returns above threshold `70`.

---

## 4. Evolution Graph Model (DAG — 160 Nodes Across 40 Families)

Every supernatural power family (20 Isekai + 20 Hunter) defines a strict 4-node Directed Acyclic Graph validated at load time by a DFS cycle detector in `validatePowerContent()`:

- **Tier 1 (Foundation Refinement)**: Unlocks after Age/Mastery/Research/Resource prerequisites; discovers Tier 2A and Tier 2B.
- **Tier 2A (High-Output / Expansion Branch)**: Permanently forbids Tier 2B; boosts output/range/capacity while adding explicit energy/control trade-offs.
- **Tier 2B (Precision / Efficiency Branch)**: Permanently forbids Tier 2A; boosts control/efficiency/stability while adding explicit burst-ceiling trade-offs.
- **Tier 3 (Apex Synthesis)**: Requires at least one unlocked Tier 2 branch, high mastery, completed research, and knowledge tags; preserves `originalRarity` permanently while elevating `currentClassification`.

Unlocking an evolution node for the player enqueues a `BLOCKING_ACKNOWLEDGEMENT` milestone into `Phase104ReleaseCandidateEngine`, immediately pausing auto-play until acknowledged.

---

## 5. 11-Step Typed Effect Execution Pipeline & 6 Stacking Policies

`executeTypedSkillEffect()` processes every skill execution deterministically through 11 explicit trace steps:
1. `VALIDATE_ACTOR` — Actor exists and owns the skill.
2. `VALIDATE_COOLDOWN_AND_WORLD` — World scope, post-First-Gate requirement, and cooldown checks.
3. `CHECK_RESOURCES` — Actor has sufficient usable power resource (or stamina for common disciplines).
4. `DEDUCT_RESOURCES` — Atomic resource expenditure (never drops below `0`).
5. `COMPUTE_SCALING` — Mastery + derived 9D attribute scaling within handler bounds.
6. `APPLY_CONTEXT_AND_COUNTERS` — 6 Mission Context weights (`EXPLORATION`, `DEFENSE`, `RESCUE`, `RESEARCH`, `SUPPORT`, `COMBAT`), enemy immunity/weakness counters, and duplicate team effect diminishing returns.
7. `RESOLVE_EFFECTS` — Handler-specific logic (healing capped `<= Max HP` & `<= 55`; resource recovery net-negative anti-loop guard; summon cap `<= 2` & zero recursive summoning).
8. `APPLY_STACKING` — Enforces handler policy:
   - `EXCLUSIVE` (replaces existing instance of same type)
   - `HIGHEST_ONLY` (retains maximum magnitude, e.g., Barriers)
   - `ADDITIVE_CAPPED` (sums up to `handler.stackCapValue`)
   - `MULTIPLICATIVE_BOUNDED` (diminishing 0.4× incremental blend capped at `stackCapValue`)
   - `REFRESH_DURATION` (extends duration without inflating magnitude)
   - `INDEPENDENT` (tracks distinct bounded instances)
9. `VALIDATE_DIFF` — Asserts finite non-negative results and invariant safety.
10. `COMMIT_TRANSACTION` — Updates skill cooldown and increments real-usage mastery (`+0.6`).
11. `RECORD_OUTCOME` — Appends trace to `up.effectTraces`.

---

## 6. Monthly Tick, Autonomous NPCs & Generational Continuity

- **Stage 11.9 Kernel Tick**: `UltimatePowerEngine2.processMonthlyPowerTick()` regenerates bounded actor resources, expires timed effects and summons cleanly, and advances autonomous adult NPCs (`ageMonths >= 144`) independently without rubber-banding to player level.
- **Succession (`SelectSuccessor`)**: `handleGenerationalPowerTransfer()` converts ancestor custom skills and research outputs into archival manuals and legacy records. Heirs always begin with `inheritedFreeMastery: 0`, `inheritedFreeRank: false`, and zero copied innate Blessings/Awakenings.
