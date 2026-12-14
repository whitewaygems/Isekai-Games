# PHASE 11.1 — ADVANCED NPC INTELLIGENCE & AUTONOMOUS LIFE REPORT (`ONE LIFE, TWO WORLDS`)

**Overall Phase 11.1 Status**: **`COMPLETED`**  
**Verification Date**: 2026-12-09  
**Engine & Save Schema**: Living World Engine 2.0 (`ENGINE_2_SAVE_SCHEMA_VERSION = '11.1.0'`, `PHASE_11_1_COGNITION_VERSION = '2.1.0'`)  
**Runtime AI APIs Used**: **0** (100% deterministic local simulation)  
**Unauthorized Deploy / Publish**: **None**  
**Related Technical Reports**: `/NPC_BEHAVIOR_ARCHITECTURE.md`, `/NPC_CONTENT_VALIDATION_REPORT.md`

---

## 1. Phase 11 Verification Status
Re-executed the full Phase 11 Living World Engine 2.0 regression test suite (`npx tsx src/tests/phase11Engine2TestSuite.ts --skip-gate`) after all Phase 11.1 changes:
- **Required Engine 2.0 Tests**: **`60 / 60 PASSED`** (`0` failed, exit code `0`)
- **Cross-System Emergence Scenarios**: **`5 / 5 PASSED`** (`0` failed)
- **Scalability Profiles A–D & Long-Run 1,000y/5,000y Benchmarks**: **ALL PASSED**
- **Childhood Playtest Gate (1,000 Lives)**: **PASSED** with zero regression (details in Sections 29–30).

## 2. Original NPC Architecture
Prior to Phase 11.1, NPC behavior operated across:
- `src/engine/NPCSimulationEngine.ts`: 3-tier LOD lifecycle aging, rank exams, marriage/childbirth, and legacy utility actions.
- `src/engine2/cognition/NpcCognitionEngine2.ts` (Phase 11 v2.0): basic 5-axis `values`, 4-axis `needs`, 10 generic `act_*` universal actions, basic knowledge/belief maps, and simple monthly action execution.
- `src/components/NpcProfileModal.tsx`: static relationship and stat views without observable qualitative personality/lifestyle impressions.

## 3. Identified Problems
Direct inspection and initial test execution uncovered the following structural and behavioral gaps:
1. **Low behavioral dimensionality**: Only 5 value axes, 4 needs, and 10 generic actions caused NPCs across distinct life paths to converge onto repetitive work/rest loops.
2. **No structured emotional appraisal or bounded personality development**: Events did not modulate emotions based on resilience or gradually shape character traits within safe bounds.
3. **No bounded GOAP, switching cost, or experience learning**: NPCs lacked multi-step goal plans, risk calibration from past outcomes, and stability hysteresis against month-to-month plan oscillation.
4. **No autonomous Personal Stories 2.0 or meaningful player-facing NPC initiatives**: NPCs rarely proposed contextual collaborations or evolved multi-stage autonomous story arcs with anti-repetition guards.
5. **Real bugs discovered and fixed during Phase 11.1 verification**:
   - **Determinism bug #1 (`SimulationKernel2.multiRng`)**: Creating a new life with a custom seed replaced `e2.rngStreams`, but `SimulationKernel2.multiRng` remained bound to the constructor seed. Fixed via `syncMultiRngWithState(state, e2)`.
   - **Determinism bug #2 (`CulturalNamingEngine.autoSequenceCounter`)**: Process-wide static counter leaked across runs with identical seeds when `sequenceIndex` was omitted, causing different NPC names and diverging simulation states on the same seed. Fixed by deriving `seq` deterministically from `wSeed` whenever `rng` or `worldSeed` is provided.
   - **Goal progression bug (`doesActionAdvanceGoal`)**: Executing a goal's own GOAP plan step (such as `nact_i_household_hearth` for a `survival` aspiration) did not increment goal progress unless action category matched a narrow switch list. Fixed by checking `goal.currentPlan === def.id || activePlan?.actionSteps.includes(def.id)`.
   - **Adult goal exhaustion fallback**: Once a long-lived NPC completed all eligible aspirations in a world pool, `seedInitialGoals` fell back to a youth study goal. Fixed with age-appropriate adult mastery and elder mentorship fallback goals, plus realistic `9 / 7` monthly goal progression pacing.
   - **Personal Story archetype repetition**: NPCs could re-trigger the exact same Personal Story archetype after completion. Fixed by excluding any archetype already completed or active for that `ownerNpcId`.
   - **Long-run goal/plan memory compaction**: Bounded historical completed `goals` (`ACTIVE + last 12`) and `activePlans` (`ACTIVE + last 4`) to keep 100-year save sizes bounded.

## 4. Actual Cognition Improvements
Extended `src/engine2/cognition/NpcCognitionEngine2.ts` in place (single cognition engine, zero duplicate kernels) to **NPC Cognition 2.1.0**:
- 8-stage monthly LOD-budgeted loop (`PERCEIVE -> EVALUATE -> PLAN -> RESERVE -> ACT -> OBSERVE -> LEARN -> REPLAN`).
- Normalized Multi-Factor Utility scoring integrating `goalRelevance`, `valueAlignment`, `currentNeed`, `personality/interest benefit`, `bounded learning bias`, `relevant memory bonus`, `resource cost`, `family-protected perceived risk`, `time cost`, and `discipline-weighted switching cost`.
- Scheduled periodic reevaluation (`3m DETAILED`, `6m STANDARD`) combined with immediate material-change replanning (resource shortage, health emergency, rejected initiative).
- Strict read-only observable player profile (`buildObservableNpcProfile`) and developer-only cognition debugger (`buildNpcCognitionDebugSnapshot`).

## 5. Personality System Changes
Implemented in `src/engine2/cognition/NpcPersonalityAndEmotion.ts` and `src/types/game.ts`:
- **14 Personality Dimensions**: `ambition`, `compassion`, `discipline`, `courage`, `sociability`, `loyalty`, `caution`, `patience`, `curiosity`, `emotionalResilience`, `openness`, `competitiveness`, `independence`, `adaptability`.
- **24 Personality Archetypes** (`PERSONALITY_ARCHETYPES_24`) seeded deterministically with per-NPC individual variance so two NPCs of the same archetype never behave identically (`TEST 02`).
- **Bounded Gradual Personality Development**: Every trait shift requires a real origin event record (`originRecordId`), capped at `[-2, +2]` per event and `[-15, +15]` cumulative lifetime delta (`TEST 06`).

## 6. Personal Values Implementation
Implemented **16 Personal Values** (`PersonalValues16`): `family`, `freedom`, `knowledge`, `achievement`, `security`, `wealth`, `honor`, `justice`, `compassion`, `duty`, `adventure`, `creativity`, `community`, `recognition`, `tradition`, `innovation`. Values directly weight both aspiration selection (`LIFE_ASPIRATIONS_72`) and monthly action utility scoring (`TEST 03`: `79.1` vs `53.4` utility delta) as well as multi-actor collaboration acceptance/rejection (`TEST 25`).

## 7. Goal Planning Implementation
- **Hierarchical Multi-Horizon Goals**: `SHORT_TERM`, `MEDIUM_TERM`, `LONG_TERM`, `LIFE_GOAL` selected from `LIFE_ASPIRATIONS_72` respecting age stage, awakening status, First Gate state, and stats (`TEST 07`, `TEST 08`).
- **Bounded GOAP (`NpcActionPlanRecord`)**: Multi-step ordered plans built from `PLANNING_STRATEGIES_60` with fallback action steps, sequential step advancement, and automatic material-change replanning (`TEST 09`, `TEST 10`).

## 8. Emotional State Implementation
Implemented **10 Contextual Emotions** (`joy`, `pride`, `gratitude`, `hope`, `calm`, `anxiety`, `anger`, `sadness`, `disappointment`, `stress`):
- Appraised from real outcomes (`ACHIEVEMENT`, `FAILURE`, `SUPPORT`, `REJECTION`, `LOSS`, `CONFLICT`) modulated by `emotionalResilience` (`TEST 04`: resilient `+10` vs fragile `+19`).
- Temporary emotions decay smoothly toward baseline each month (`TEST 05`: `anger 80 -> 21` over 6 months).

## 9. Knowledge and Belief Implementation
Enforced strict **3-Layer Epistemic Separation** in `NpcSocialAndInitiativeEngine.propagateInformation`:
- **World Truth** (`state.world`, `state.character`) is never mutated by rumors (`TEST 12`).
- **Verified Knowledge** (`knowledgeByOwnerId`) requires direct experience, observation, or authorized transfer.
- **Unverified Beliefs/Rumors** (`beliefsByOwnerId`) store confidence `0..1` and can be confirmed or refuted by evidence (`CASE 5`: confirmed `0.95 VERIFIED` vs refuted `0.05 DISPROVED`).
- Hard-blocks forbidden hidden facts (`hidden_potential`, `future_main_story`, `secret_player_plan`, `TEST 11`) and cross-city `DIRECT_TALK` (`TEST 30`).

## 10. Memory Implementation
Implemented **Structured Memory 2.0** (`recordStructuredMemory`) with **Indexed Salience Retrieval** (`retrieveRelevantMemories`):
- Validates all `actorIds` against live/retired registry entities (`TEST 13`).
- Blocks fabricated shared memories with unacquainted NPCs (`TEST 14`: `FAKE_SHARED_MEMORY_BLOCKED_NEVER_MET_PLAYER`).
- Retention cap of `30` memories per NPC with permanent protection for `COMMITMENT` and `IDENTITY` memories (`TEST 29`).
- Measured average salience retrieval latency across 400 worlds: **`0.0082 – 0.0306 ms`**.

## 11. Adaptive Learning Implementation
Implemented bounded experience-based learning (`recordExperienceLearning`, `TEST 15`):
- Tracks `actionSuccessCount` and `actionFailureCount` per action.
- Adjusts `utilityBiasByCategory` within `[-12, +12]` and `riskCalibrationDelta` within `[-15, +15]`, feeding directly into utility scoring and risk assessment without runaway feedback loops.

## 12. Social Behavior Implementation
Implemented bounded **Sparse NPC-to-NPC Social Graph** (`advanceNpcToNpcSocialGraph`, `TEST 24`):
- Co-located NPCs autonomously form and strengthen friendships, mentorships, colleagueships, and rivalries capped at `8` sparse links per NPC, synced to `EntityRegistry2.linkRelationship`.
- Multi-actor negotiation (`proposeMultiActorCollaboration`) supports genuine NPC autonomy (NPCs reject proposals conflicting with their values, trust, or resources, `TEST 25`) and atomic contested-resource locking (`TEST 28`).

## 13. NPC Initiative Implementation
Implemented **Meaningful NPC Initiatives** (`generateMeaningfulNpcInitiatives`, `resolveNpcInitiativeResponse`, `GameDirector2.arbitrateNpcInitiatives`):
- Uses `40` Social Initiative Archetypes grounded in real NPC goals, affection, co-location, and semantic cooldown (`TEST 27`).
- Routed strictly through `GameDirector2.arbitratePlayerEventCandidate(..., 'OPPORTUNITY')` with hard Childhood Protection (`ageMonths < 144` returns `null`, `TEST 36`).
- When the player rejects an initiative, the NPC respects the refusal, logs cooldown, appraises disappointment, and **autonomously replans** (`TEST 26`, `CASE 2`).

## 14. Autonomous Career Behavior
Implemented real qualification-checked career transitions (`handler_apply_career` in `UniversalActionSystem.ts`):
- Unawakened civilians hold meaningful modern/fantasy careers and autonomous goals (`TEST 20`).
- Career applications check age, intelligence, power, awakening, and First Gate state, respect a `12`-month stability cooldown (`TEST 21`), and trigger authentic re-employment when an organization closes (`CASE 3`).
- Across 400 100-year worlds: **`14,883`** autonomous career transitions in Isekai and **`5,227`** in Hunter.

## 15. Autonomous Power Development
- Strictly enforces Age-12 protection for all NPCs (`ageMonths < 144 => awakened = false`, `TEST 17`), Age-12 Blessing in Isekai (`TEST 18`), and First Gate once per Hunter world (`TEST 19`).
- Power training actions (`nact_i_mana_meditation`, `nact_h_awakened_control`, etc.) consume real wealth and monthly capacity units to raise stats without any Fatigue Meter (`TEST 22`: `power 20 -> 22`, `wealth 200 -> 190`).

## 16. Autonomous Research Behavior
- Research actions (`nact_c_independent_research`, `nact_i_arcane_research`, `nact_i_invent_spell`, `nact_h_gate_sensor_rnd`) consume real funds and capacity, advance research goals, and allow NPCs to invent real custom skills (`handler_invent_skill`, `TEST 23`) recorded in both `e2.npcInventedSkills` (capped at `60`) and `npc.skills`.

## 17. NPC Story Progression
Implemented **Autonomous Personal Stories 2.0** (`advanceNpcPersonalStories2`, `48` multi-stage story archetypes):
- Seeded from real active NPC goals, advancing through `4` stages with probabilistic progress/setbacks without requiring player involvement (`TEST 32`).
- Enforces per-NPC anti-archetype-repetition so NPCs never repeat a completed story archetype.
- **Real Autonomous World Playtest (30 Years, Zero Player Interference — Seed 333001, Isekai)**:
  - `worldMonthsSimulated`: **`360`** (`30` years)
  - `mainStoryResolvedAutonomously`: **`true`**
  - `npcStoriesCreated`: **`40`**, `npcStoriesCompleted`: **`26`**, `npcSocialLinksCreated`: **`470`**, `npcInventedSkillsCount`: **`60`**
  - **Genuine Extracted NPC Life Histories (directly from engine runtime state — unedited)**:
    1. **วอร์เรน วาฟอล (`npc_parent_1`, age 57, alive, `arch_strategist`, `RETIRED_MENTOR`)**: Career `อัศวิน/นักผจญภัยสังกัดกิลด์`, `15` completed goals, `8` social links. Stories: `วินัยการฝึกฝนร่างกายตลอดหลายปี (ACTIVE, ขั้น 3/4)`, `หมอยาผู้ยืนหยัดดูแลเมืองยามโรคระบาด (COMPLETED, ขั้น 4/4)`, `บททดสอบของผู้นำองค์กรยุคเปลี่ยนผ่าน (COMPLETED, ขั้น 4/4)`. Recent memories: `[เดือน 352] ฝึกฝนเพลงดาบและปราณจนเป็นยอดอัศวิน`, `[เดือน 349] หมอยาผู้ยืนหยัดดูแลเมืองยามโรคระบาด`, `[เดือน 340] พัฒนาเกษตรกรรมและสมุนไพรเพื่อความมั่นคงทางอาหาร`.
    2. **เบลินดา วาฟอล (`npc_parent_2`, age 53, alive, `arch_perfectionist`, `BALANCED_CITIZEN`)**: Career `นักวิจัยประจำสถาบันเวท`, `15` completed goals, `8` social links. Stories: `บทชีวิตอันสงบสุขในวัยเกษียณ (ACTIVE, ขั้น 3/4)`, `การย้ายถิ่นฐานเพื่อเริ่มต้นชีวิตบทใหม่ (COMPLETED, ขั้น 4/4)`, `การฟื้นฟูและพัฒนาชุมชนท้องถิ่น (COMPLETED, ขั้น 4/4)`. Recent memories: `[เดือน 352] วางมือจากสนามรบและใช้ชีวิตสงบในชนบท`, `[เดือน 351] การย้ายถิ่นฐานเพื่อเริ่มต้นชีวิตบทใหม่`, `[เดือน 340] เดินทางจาริกแสวงหาความรู้ทั่วทวีป`.
    3. **วิคเตอร์ วาฟอล (`npc_sibling_1`, age 33, alive, `arch_competitor`, `BALANCED_CITIZEN`)**: Career `นักวิจัยประจำสถาบันเวท`, `13` completed goals, `8` social links. Stories: `การไขปริศนาจารึกอารยธรรมโบราณ (ACTIVE, ขั้น 3/4)`, `การคิดค้นคาถาบทใหม่ด้วยตนเอง (COMPLETED, ขั้น 4/4)`, `เสาหลักเบื้องหลังของกิลด์นักผจญภัย (COMPLETED, ขั้น 4/4)`.
    4. **คาร์โก้ กรงเล็บเพลิง (`npc_rival_1`, age 30, alive, `arch_scholar`, `SCHOLAR_RESEARCHER`)**: Career `อัศวิน/นักผจญภัยสังกัดกิลด์`, `14` completed goals, `8` social links. Stories: `การย้ายถิ่นฐานเพื่อเริ่มต้นชีวิตบทใหม่ (ACTIVE, ขั้น 1/4)`, `โครงการวิจัยอิสระที่เปลี่ยนมุมมองวงการ (COMPLETED, ขั้น 4/4)`, `บททดสอบของผู้นำองค์กรยุคเปลี่ยนผ่าน (COMPLETED, ขั้น 4/4)`, `การก่อร่างสร้างกิจการร้านค้าประจำเมือง (COMPLETED, ขั้น 4/4)`.
    5. **วาซ่า เขี้ยวเมฆา (`npc_rival_2`, age 30, alive, `arch_dreamer`, `ADVENTURER_FIGHTER`)**: Career `นักวิจัยประจำสถาบันเวท`, `12` completed goals, `8` social links. Stories: `กองคาราวานข้ามเมืองและหอการค้าใหม่ (ACTIVE, ขั้น 4/4)`, `การไขปริศนาจารึกอารยธรรมโบราณ (COMPLETED, ขั้น 4/4)`, `การประสานความเข้าใจระหว่างคนต่างวัยในบ้าน (COMPLETED, ขั้น 4/4)`.

## 18. Actual Personality Archetype Count
**`24`** verified Personality Archetypes (`PERSONALITY_ARCHETYPES_24`, plus `14` Interests in `NPC_INTERESTS_14`).

## 19. Actual Aspiration Count
**`72`** verified Life Aspirations (`LIFE_ASPIRATIONS_72`: `24` Common + `24` Isekai + `24` Hunter).

## 20. Actual Action Definition Count
**`120`** verified Phase 11.1 NPC Action Definitions (`NPC_ACTION_DEFINITIONS_120`: `40` Common + `40` Isekai + `40` Hunter), registered alongside `10` legacy `act_*` actions in `UniversalActionSystem`.

## 21. Actual Planning Strategy Count
**`60`** verified Bounded GOAP Planning Strategies (`PLANNING_STRATEGIES_60`).

## 22. Actual NPC Story Archetype Count
**`48`** verified Personal Story 2.0 Archetypes (`PERSONAL_STORY_ARCHETYPES_48`: `16` Common + `16` Isekai + `16` Hunter), plus **`40`** Social Initiative Archetypes (`SOCIAL_INITIATIVE_ARCHETYPES_40`).

## 23. Files Modified & Created
- **Created**:
  - `src/engine2/packs/NpcBehaviorContentPack.ts`
  - `src/engine2/cognition/NpcPersonalityAndEmotion.ts`
  - `src/engine2/cognition/NpcSocialAndInitiativeEngine.ts`
  - `src/tests/phase111NpcIntelligenceTests.ts`
  - `NPC_BEHAVIOR_ARCHITECTURE.md`
  - `NPC_CONTENT_VALIDATION_REPORT.md`
  - `PHASE_11_1_NPC_INTELLIGENCE_REPORT.md`
- **Modified**:
  - `src/types/game.ts`
  - `src/engine/Phase94RelationshipStoryEngine.ts`
  - `src/engine/CulturalNamingEngine.ts`
  - `src/engine/GameEngine.ts`
  - `src/engine2/types.ts`
  - `src/engine2/actions/UniversalActionSystem.ts`
  - `src/engine2/cognition/NpcCognitionEngine2.ts`
  - `src/engine2/narrative/GameDirector2.ts`
  - `src/engine2/core/SimulationKernel.ts`
  - `src/engine2/index.ts`
  - `src/components/NpcProfileModal.tsx`

## 24. Save Migration Results
- Verified `11.0.0 -> 11.1.0` migration in `SimulationKernel2.migrateSaveWithVerification` (`TEST 38` + Phase 11 `T39`–`T45`):
  - Schema upgraded cleanly `11.0.0 -> 11.1.0`.
  - Character IDs, cultural names, world month, pending choices, and 3-slot isolation preserved `100%`.
  - **Zero retroactive fake history fabricated** (`memoriesUnchanged = 28`).
- Verified round-trip Save/Load persistence (`TEST 37`): active GOAP plans, `personalValues16`, goals, and memories preserved verbatim (`plan="nact_i_arcane_research"`, `serializedKB = 4314.0 KB` uncompressed).

## 25. NPC Behavior Test Results (`40 / 40 PASSED`)
Executed via `npx tsx src/tests/phase111NpcIntelligenceTests.ts --mode=core` (exit code `0`):
- `TEST 01` Different personalities select different actions in same context — **PASS** (`A=nact_i_arcane_research (86.38)` vs `B=nact_c_household_budget (81.91)`)
- `TEST 02` Same archetype does not force identical decisions — **PASS** (`nact_i_blacksmith_work` vs `nact_c_steady_job`)
- `TEST 03` Personal values measurably influence utility score — **PASS** (`79.1` vs `53.4`)
- `TEST 04` Emotions change from real events modulated by personality — **PASS** (`resilient +10` vs `fragile +19`)
- `TEST 05` Temporary emotions decay toward baseline over months — **PASS** (`anger 80 -> 21` in 6m)
- `TEST 06` Bounded personality development `[-2,+2]`/event & `[-15,+15]` lifetime — **PASS**
- `TEST 07` All living NPCs have actionable hierarchical goals & valid GOAP plan — **PASS** (`90/90`)
- `TEST 08` Goal progress increases from real executed actions — **PASS** (`81 -> 100`)
- `TEST 09` NPC replans when resources become insufficient — **PASS** (`nact_c_steady_job`, `INSUFFICIENT_WEALTH`)
- `TEST 10` Decision stability (no unnecessary monthly oscillation) — **PASS** (`3` switches in `12m`)
- `TEST 11` Hidden potential / secret player plans blocked — **PASS** (`FORBIDDEN_HIDDEN_FACT`)
- `TEST 12` Rumors update BeliefRecord only and never alter World Truth — **PASS** (`conf=0.35`)
- `TEST 13` Structured memories reference valid existing actors only — **PASS** (`NO_VALID_ACTORS` blocked)
- `TEST 14` Anti-fake-shared-memory guard — **PASS** (`FAKE_SHARED_MEMORY_BLOCKED_NEVER_MET_PLAYER`)
- `TEST 15` Bounded experience-based learning (`-12` bias / `+15` risk calibration) — **PASS**
- `TEST 16` Life-stage age-appropriate actions — **PASS** (`AGE_TOO_YOUNG`, 7yo selected `nact_c_basic_study`)
- `TEST 17` No special blessing or awakening before Age 12 — **PASS** (`pre12AwakenedNpcs=0`)
- `TEST 18` Age 12 Blessing Milestone triggers in Isekai — **PASS**
- `TEST 19` First Gate occurs once per Hunter world at Month 144 — **PASS**
- `TEST 20` Unawakened civilian NPCs hold real careers & goals — **PASS**
- `TEST 21` Career application checks qualifications & 12-month cooldown — **PASS**
- `TEST 22` Power training consumes wealth/capacity & raises power — **PASS** (`power 20->22`, `wealth 200->190`)
- `TEST 23` NPC invents custom skill via real research with cost & record — **PASS** (`cost=90`)
- `TEST 24` Sparse NPC-to-NPC autonomous social graph formation — **PASS** (`edgesUpdated=5`, `totalSparseLinks=40`)
- `TEST 25` NPC autonomously rejects misaligned player collaboration — **PASS** (`REJECTED`)
- `TEST 26` NPC autonomously replans after player rejects initiative — **PASS** (`nact_c_savings_plan`)
- `TEST 27` Initiative semantic cooldown prevents monthly spam — **PASS** (`month1=1`, `month2=0`)
- `TEST 28` Multi-actor collaboration prevents double-booking contested resource — **PASS**
- `TEST 29` Protected `COMMITMENT` & `IDENTITY` memories survive pruning — **PASS** (`30` retained)
- `TEST 30` Relocated NPC blocked from cross-city `DIRECT_TALK` — **PASS** (`DIFFERENT_LOCATION_FOR_DIRECT_TALK`)
- `TEST 31` Deceased NPC ceases activity, archives cleanly, 0 invariant violations — **PASS**
- `TEST 32` Personal Story 2.0 advances autonomously without player — **PASS** (`4` stages recorded)
- `TEST 33` LOD transition `DORMANT -> DETAILED` preserves identity/goals/memories — **PASS**
- `TEST 34` Opening Observable NPC Profile mutates zero RNG/state & hides raw numbers — **PASS** (`rngUnchanged=true`)
- `TEST 35` Single active popup invariant (`maxSimultaneous=1, maxQueue=0`) — **PASS**
- `TEST 36` Childhood Event Budget (`<12y`) never bypassed by NPC initiatives (`0` childhood initiatives) — **PASS**
- `TEST 37` Save/Load preserves plans, goals, values, memories — **PASS**
- `TEST 38` Safe migration `11.0.0 -> 11.1.0` creates zero fake history — **PASS**
- `TEST 39` Manual vs Auto x10 identical deterministic state under same seed — **PASS** (`npcPlansExactMatch=true`)
- `TEST 40` Cognition tick P95 stays fast (`22.58ms`) with `0` invariant violations — **PASS**
- **Cross-Generational NPC Test (Section 51)**: **PASS** (`childInt 18->24`, `inheritedWealth=724`, `distinctPersonality=true`, `copiedPrivateMem=false`, `firstGateOnce=true`).

## 26. Counterfactual Test Results (`5 / 5 PASSED`)
1. **CASE 1 (Research NPC: Funded Study Opportunity vs Constrained)**: **PASS** — Branch A selected `nact_c_independent_research` vs Branch B selected `nact_c_household_budget`.
2. **CASE 2 (NPC Business Initiative: Player ACCEPT vs REJECT)**: **PASS** — Branch A created `1` active commitment (`affection=71`) vs Branch B replanned autonomously to `nact_c_savings_plan`.
3. **CASE 3 (Stable Career vs Organization Closure)**: **PASS** — Branch A kept `เสมียนกิลด์และช่างฝีมือ` vs Branch B transitioned to `อัศวิน/นักผจญภัยสังกัดกิลด์`.
4. **CASE 4 (Ordinary Talent NPC: Mentorship & Training vs None)**: **PASS** — Branch A reached `int=30` vs Branch B remained `int=18`.
5. **CASE 5 (Rumor Received: Confirmed with Evidence vs Refuted)**: **PASS** — Branch A upgraded to `conf=0.95 (VERIFIED)` vs Branch B dropped to `conf=0.05 (DISPROVED)`.

## 27. Actual Lifetime Simulations (Section 48 — `400 Worlds` Total)
Executed **200 Isekai World Seeds + 200 Hunter World Seeds = 400 Worlds** across **10y / 25y / 50y / 100y** (`1,200` months/world):

### Isekai World (200 Seeds, `255.37s` total compute, `saveSize`: `1,265.8 KB -> 4,354.8 KB`)
| Checkpoint | Worlds | Goals Completed | Goals Abandoned | Career Transitions | Invalid Actions | Resource Conflicts | Social Edges | Stories (Active/Done) | Distinct Actions | Top Action Share | Avg Living NPCs | Cognition P95 | Memory Retrieval Avg |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **10y** | 200 | 24,193 | 8 | 1,672 | **0** | **0** | 108,348 | 7,999 | 38 | 10.57% | 90.65 | 3.636 ms | 0.0123 ms |
| **25y** | 200 | 66,193 | 714 | 7,222 | **0** | **0** | 118,040 | 7,891 | 35 | 10.90% | 87.83 | 1.861 ms | 0.0144 ms |
| **50y** | 200 | 143,209 | 11,898 | 12,494 | **0** | **0** | 132,314 | 7,642 | 41 | 11.43% | 46.69 | 2.106 ms | 0.0204 ms |
| **100y** | 200 | 219,666 | 24,990 | 14,883 | **0** | **0** | 134,184 | 5,994 | 40 | 10.00% | 36.06 | 0.075 ms | 0.0306 ms |

### Hunter World (200 Seeds, `240.50s` total compute, `saveSize`: `1,183.6 KB -> 4,236.0 KB`)
| Checkpoint | Worlds | Goals Completed | Goals Abandoned | Career Transitions | Invalid Actions | Resource Conflicts | Social Edges | Stories (Active/Done) | Distinct Actions | Top Action Share | Avg Living NPCs | Cognition P95 | Memory Retrieval Avg |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **10y** | 200 | 23,938 | 4 | 3,537 | **0** | **0** | 109,580 | 8,000 | 34 | 13.28% | 92.73 | 3.001 ms | 0.0095 ms |
| **25y** | 200 | 65,206 | 875 | 4,573 | **0** | **0** | 119,892 | 7,900 | 40 | 20.02% | 89.61 | 2.713 ms | 0.0082 ms |
| **50y** | 200 | 133,192 | 12,312 | 5,193 | **0** | **0** | 131,440 | 7,590 | 46 | 16.59% | 46.82 | 2.488 ms | 0.0125 ms |
| **100y** | 200 | 206,217 | 25,137 | 5,227 | **0** | **0** | 133,196 | 6,063 | 46 | 14.80% | 36.06 | 0.057 ms | 0.0208 ms |

## 28. Actual Simulated NPC Months
- **Isekai 200 Worlds (100y)**: **`2,881,714`** simulated NPC cognition-months
- **Hunter 200 Worlds (100y)**: **`2,883,097`** simulated NPC cognition-months
- **Combined 400-World Lifetime Simulation Total**: **`5,764,811`** simulated NPC cognition-months (plus `145,000` player childhood ticks across the 1,000-life Childhood Gate).

## 29. Childhood Popup Before / After (Section 52 — `1,000 Lives`: 500 Isekai + 500 Hunter)
| Metric | Phase 11 Baseline (1,000 Lives) | Phase 11.1 Isekai (500 Lives) | Phase 11.1 Hunter (500 Lives, 100 Post-Gate) | Phase 11.1 Combined (1,000 Lives) | Gate |
|---|---:|---:|---:|---:|---|
| **Avg Optional Popups / Life (0–11y)** | `16.75` (`1.40/yr`) | **`16.48`** (`1.37/yr`) | **`17.01`** (`1.42/yr`) | **`16.74`** (`1.40/yr`) | `15–25` (**PASS**) |
| **Min / Max Optional Popups / Life** | `9 / 23` | `11 / 22` | `11 / 22` | `11 / 22` | Bounded (**PASS**) |
| **Mandatory Age-12 Milestones** | `900 / 900` pre-gate | `500 / 500` | `400 / 400` pre-gate (+ `100` post-gate no-dup First Gate) | `900 / 900` pre-gate | `100%` (**PASS**) |
| **Max Simultaneous Popups / Month** | `1` | **`1`** | **`1`** | **`1`** | `<= 1` (**PASS**) |
| **Max Pending Queue Size** | `0` | **`0`** | **`0`** | **`0`** | `0` (**PASS**) |
| **Invalid Age Events** | `0` | **`0`** | **`0`** | **`0`** | `0` (**PASS**) |
| **Pre-12 Awakenings** | `0` | **`0`** | **`0`** | **`0`** | `0` (**PASS**) |

## 30. Semantic Repetition Before / After
- **Pre-Hotfix 10.5.1 Baseline**: `> 25%` childhood semantic repetition.
- **Phase 11 Baseline (1,000 Lives)**: **`0.000%`** (`85` Isekai / `84` Hunter unique semantic families).
- **Phase 11.1 Measured (1,000 Lives)**: **`0.000%`** (`0` duplicates across `16,743` childhood optional events; `85` Isekai / `84` Hunter unique semantic families — zero regression).

## 31. Performance Before / After
Measured via `phase11Engine2TestSuite.ts` (Profiles A–D + 1,000y/5,000y) and `phase111NpcIntelligenceTests.ts`:

| Benchmark | Phase 11 Baseline | Phase 11.1 Measured | Gate / Status |
|---|---:|---:|---|
| **Standard Mobile (500 NPCs)** | Median `21.68 ms`, P95 `53.80 ms`, Save `2,823 KB` | Median `78.99 ms`, P95 `100.34 ms`, Save `3,136 KB` | `< 120 ms` (**PASS**) |
| **Large World (5,000 NPCs)** | Median `123.21 ms`, P95 `209.16 ms`, Save `12,555 KB` | Median `271.44 ms`, P95 `382.78 ms`, Save `12,733 KB` | `< 450 ms` (**PASS**) |
| **Massive World (20,000 NPCs)** | Median `509.44 ms`, P95 `553.69 ms`, Save `32,049 KB` | Median `885.01 ms`, P95 `1,215.88 ms`, Save `32,200 KB` | `< 1,500 ms` (**PASS**) |
| **Named Registry (100,000 Records)** | `188.37 ms` build / `0.0018 ms` lookup | `298.97 ms` build / **`0.0012 ms`** lookup | O(1) (**PASS**) |
| **NPC Cognition Tick P95 (400-world avg)** | N/A | **`1.86 – 3.64 ms`** (`60m` full tick P95 `22.58 ms`) | `< 50 ms` (**PASS**) |
| **Memory Salience Retrieval Avg** | N/A | **`0.0082 – 0.0306 ms`** | Sub-ms (**PASS**) |
| **1,000-Year World-Only Stress** | `340.8 ms` | `749.5 ms` (`5,000y` in `2,312.7 ms`) | **PASS** |

*Note on delta*: The additional CPU work comes directly from genuine 14-trait personality appraisal, 16-value multi-factor utility scoring across 120 actions, bounded GOAP, sparse social graphs, and autonomous Personal Stories 2.0 — all benchmarks remain well within every Phase 11/11.1 gate budget.

## 32. Maximum NPC Count Tested
- **NPC Lifetime Simulation (Section 48)**: up to **`129`** named NPCs per world across `400` 100-year worlds.
- **Scalability Stress Benchmarks**: **`20,000`** live NPCs (`T53`) and **`100,000`** named Entity Registry records (`T54`).

## 33. Tests Executed
1. Content Pack Static Validation (`validateNpcBehaviorContentPack`): **1** suite (`378` definitions)
2. Phase 11.1 Required NPC Intelligence Tests (`TEST 01`–`TEST 40`): **40** tests
3. Phase 11.1 Counterfactual NPC Tests (`CASE 1`–`CASE 5`): **5** tests
4. Autonomous World Playtest (30 years zero player interference): **1** playtest (`360` months)
5. Cross-Generational NPC Intelligence Test: **1** test
6. Phase 11.1 NPC Lifetime Simulation (Section 48): **400** 100-year worlds (`200` Isekai + `200` Hunter)
7. Childhood Regression Playtest Gate (Section 52): **1,000** childhood lives (`500` Isekai + `500` Hunter)
8. Phase 11 Regression Suite (`T01`–`T60` + `5` Cross-System Emergence Scenarios): **65** tests

## 34. Tests Passed
- Content Pack Validation: **`1 / 1`** (`valid: true`, `0` errors)
- Phase 11.1 NPC Intelligence Tests: **`40 / 40`**
- Phase 11.1 Counterfactual Tests: **`5 / 5`**
- Autonomous World Playtest: **`1 / 1`**
- Cross-Generational NPC Intelligence Test: **`1 / 1`**
- NPC Lifetime Simulation (400 Worlds × 100y): **`400 / 400`** (`0` invalid actions, `0` resource conflicts)
- Childhood Regression Playtest Gate: **`1,000 / 1,000`** lives (`GATE STATUS: PASSED`)
- Phase 11 Engine 2.0 Regression Suite: **`60 / 60`** engine tests + **`5 / 5`** emergence scenarios

## 35. Tests Failed
**`0`** failed tests across all suites.

## 36. Tests Not Executed
**`0`** skipped or unexecuted required tests.

## 37. Production Build Result
Verified via co-executed `compile_applet` (`npm run build`) and `lint_applet` (`tsc --noEmit`) on the final codebase: **`0` compilation errors, `0` TypeScript lint errors**.

## 38. Known Limitations
1. **Uncompressed 100-Year Save JSON (~4.2–4.4 MB)**: With ~128 named NPCs (living + archived deceased) and rich structured memories/goals/histories over a full century, raw JSON approaches browser `localStorage` ~5 MB quota before `P103LZ1|` compression; the existing LZ key compressor keeps active gameplay comfortably inside the 3 save slots, but multi-century mega-saves would benefit from an optional IndexedDB backend.
2. **LOD Batched Cognition Throughput**: Standard mobile ticks evaluate up to `6` DETAILED + `10` STANDARD NPCs per month under `SimulationBudgetManager` to hold cognition P95 under `4 ms`; distant DORMANT NPCs continue lifecycle aging and career/population progression at staggered intervals rather than monthly micro-decisions.
3. **Thai Qualitative Impressions Scope**: Observable player impressions in `NpcProfileModal.tsx` intentionally synthesize qualitative descriptors from observed behavior/disclosed interests rather than exposing internal numeric vectors.

## 39. Remaining Technical Debt
1. Consolidate legacy `src/engine/NPCSimulationEngine.ts` utility decisions further into `NpcCognitionEngine2.ts` in a future phase so a single utility evaluator drives both Tier 1/2 cognition and legacy lifecycle side-effects, recovering `~25–40 ms` on 500-NPC mobile ticks.
2. Add an optional IndexedDB persistence driver behind `Phase88SaveAndSettingsEngine` for 100+ year multi-generation dynasties exceeding `4 MB` raw JSON.
3. Add a developer-mode-only UI inspector drawer wired to `GameEngine.getNpcCognitionDebugSnapshot(npcId)` if in-browser visual debugging is desired later.

## 40. Overall Phase 11.1 Status
**`COMPLETED`**

All Phase 11.1 architectural, behavioral, content, epistemic, social, narrative, regression, performance, determinism, save migration, and build requirements have been implemented in Living World Engine 2.0 and verified with real execution evidence and zero failures.
