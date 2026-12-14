# NARRATIVE REGRESSION REPORT — PHASE 11.2 VERIFICATION SUITE
**Project**: ONE LIFE, TWO WORLDS (ชีวิตเดียว สองโลก)  
**Verification Date**: 2026-12-09  
**Test Harnesses Executed**:
- `npx tsx src/tests/phase112InfiniteNarrativeTests.ts --mode=tests45` (Compiler + 45 Regression Tests)
- `npx tsx src/tests/phase112InfiniteNarrativeTests.ts --mode=cf` (5 Counterfactual Scenarios)
- `npx tsx src/tests/phase112InfiniteNarrativeTests.ts --mode=mass` (500 Isekai + 500 Hunter = 1,000 Lives)
- `npx tsx src/tests/phase112InfiniteNarrativeTests.ts --mode=childhood_edge` (5 Explicit Section 47 Childhood Edge Cases)
- `npx tsx src/tests/phase112InfiniteNarrativeTests.ts --mode=stress` (10y / 25y / 50y / 100y 3-Generation Stress Test)
- `npx tsx src/tests/phase11ChildhoodGate.ts` (500 Isekai + 500 Hunter = 1,000 Childhood Lives)
- `npx tsx src/tests/phase11Engine2TestSuite.ts --skip-gate` (Phase 11 Backward Compatibility)
- `npx tsx src/tests/phase111NpcIntelligenceTests.ts --mode=core` (Phase 11.1 Backward Compatibility)

---

## 1. Executive Verification Summary

| Verification Suite | Executed | Passed | Failed | Status |
|---|---:|---:|---:|---|
| **14-Rule Narrative Content Compiler** | 14 rules | 14 | 0 | **PASS** (`valid: true`, `0` errors, `0` warnings) |
| **Phase 11.2 Required Narrative Regression Tests** | 45 | **45** | **0** | **PASS (`45 / 45`)** |
| **Phase 11.2 Counterfactual Story Scenarios** | 5 | **5** | **0** | **PASS (`5 / 5`)** |
| **Phase 11.2 Mass Narrative Simulation** | 1,000 lives (`192,300` months) | **1,000** | **0** | **PASS (`0.000%` repetition, `0` invariant errors)** |
| **Childhood Narrative Regression Gate** | 1,000 lives (`145,000` months) | **1,000** | **0** | **PASS (`avg 16.73`, `0.000%` repetition)** |
| **Section 47 Childhood Edge-Case Suite** | 5 edge cases | **5** | **0** | **PASS (`5 / 5`)** |
| **Long-Term 3-Gen Stress Test (10y–100y)** | 4 horizons (`1,200` months, 3 gens) | **4** | **0** | **PASS (`0` stuck arcs, `1.01–2.76 ms` query)** |
| **Phase 11 Engine 2.0 Regression Suite** | 60 tests + 5 scenarios | **65** | **0** | **PASS (`60/60 + 5/5`)** |
| **Phase 11.1 NPC Intelligence Regression Suite** | 40 tests + 5 cases + Gen | **46** | **0** | **PASS (`totalFailed=0`)** |

---

## 2. All 45 Required Phase 11.2 Narrative Regression Tests (`45 / 45 PASSED`)

| Test ID | Verification Assertion | Result | Real Measured Evidence |
|---|---|---|---|
| **TEST 01** | Storylet ต้องผ่าน Hard Eligibility | **PASS** | `eligible=false`, `reasons=ERA_REQUIRES_POST_FIRST_GATE|AGE_OUT_OF_RANGE:120 not in [144,360]|MISSING_FACT:first_gate_opened` |
| **TEST 02** | ไม่มี Event ผิดช่วงวัย | **PASS** | `adultCheck=false`, `composedUnder12=null` |
| **TEST 03** | ไม่มี Gate-Specific Event ก่อน First Gate | **PASS** | `checkedPostGate=48`, `anyEligibleBeforeGate=false` |
| **TEST 04** | ไม่มีพรพิเศษก่อนอายุ 12 ปี | **PASS** | `ageMonths=132`, `awakened=false` |
| **TEST 05** | Age 12 Milestone ไม่สูญหาย | **PASS** | `isekaiAge12Ok=true`, `hunterAge12Ok=true` |
| **TEST 06** | NPC Actor ใช้ Stable ID | **PASS** | `id=npc_parent_1`, `preservedName=true`, `inRegistry=true` |
| **TEST 07** | Actor Binding คงเดิมหลัง Save / Load | **PASS** | `eventId=inf_stl::stl_com_24_setback_rebuild_plan::26`, identical 17-actor binding list pre/post snapshot |
| **TEST 08** | NPC ที่เสียชีวิตไม่ถูกเลือกเป็นผู้กระทำในปัจจุบัน | **PASS** | `deceasedId=npc_parent_1`, bound only living actors (`char_founder_112009`, `npc_friend_1`) |
| **TEST 09** | ไม่มี Shared Memory ปลอม | **PASS** | `npc=npc_leader_fac_hunter_crimson_lotus`, `sharedMemoryCount=0` |
| **TEST 10** | ไม่มี Hidden Knowledge Leak | **PASS** | `visibility=PARTIAL`, `containsUncertainNote=true` |
| **TEST 11** | ข่าวลือไม่เปลี่ยน World Truth | **PASS** | `layer=REPORTED_INFORMATION`, `verification=RUMOR`, `stabilityUnchanged=true` |
| **TEST 12** | Story Progress มี Source Record จริง | **PASS** | `rejectedEmpty=true`, `transitionedWithRecord=true` |
| **TEST 13** | Story ไม่เพิ่ม Progress จาก UI Rendering | **PASS** | `readOnlyIdentical=true` |
| **TEST 14** | Story Branch ใช้ State Changes จริง | **PASS** | `stl=stl_com_04_local_festival_booth`, `arcId=arc_0_4`, `causalRecordId=causal_0_8857_0` |
| **TEST 15** | NPC สามารถปฏิเสธผู้เล่น | **PASS** | `accepted=false`, `reason=ทรัพยากรทางการเงินที่ว่างอยู่ไม่เพียงพอต่อข้อเสนอ` |
| **TEST 16** | NPC Story ดำเนินต่อโดยไม่มีผู้เล่น | **PASS** | `npcPersonalStories=40`, `cognitionCount=45` |
| **TEST 17** | Opportunity สามารถหมดอายุ | **PASS** | `oppId=opp_0_1`, `status=EXPIRED` |
| **TEST 18** | องค์กรสามารถเลือกผู้ร่วมงานคนอื่น | **PASS** | `status=ACCEPTED`, `acceptedBy=npc_parent_1`, `altAssignee=เนลาริออน มูนลีฟ` |
| **TEST 19** | Quest ไม่มี Objective ที่เป็นไปไม่ได้ | **PASS** | `impossibleQuestRejected=true` |
| **TEST 20** | Quest Reward มีแหล่งทรัพยากรจริง | **PASS** | `orgTreasuryAfter=380` (from `500`), `playerDelta=+120` |
| **TEST 21** | Delayed Consequence Resolve ครั้งเดียว | **PASS** | `dupBlocked=true`, `firstRun=1`, `secondRun=0` |
| **TEST 22** | Follow-up ไม่สร้าง Recursive Loop | **PASS** | `followUpRules=100`, `cycleErrors=0` |
| **TEST 23** | Causal History ไม่มี Origin Record ปลอม | **PASS** | `records=100`, `allValid=true` |
| **TEST 24** | Story Intersection ใช้ Shared Context จริง | **PASS** | `intersectionId=intx_0_3`, `sharedNpc=npc_guardian_1` |
| **TEST 25** | Story หลายสายไม่ใช้ทรัพยากรซ้ำ | **PASS** | `moneyBlocked=true`, `npcBlocked=true` |
| **TEST 26** | Main Story เดินต่อเมื่อผู้เล่นปฏิเสธเข้าร่วม | **PASS** | `stage=4`, `completed=4`, `status=RESOLVED` |
| **TEST 27** | Main Story จบแล้วเล่นต่อได้ | **PASS** | `status=RESOLVED`, `continuedMonths=6`, `aftermaths=1` |
| **TEST 28** | Optional Event ไม่สะสมใน Queue | **PASS** | `optionalQueueAbsent=true`, `maxMandatoryQueue=0` |
| **TEST 29** | Active Blocking Popup ไม่เกินหนึ่ง | **PASS** | `firstCreated=true`, `secondBlockedWhileOpen=true` |
| **TEST 30** | Childhood Decision Budget ไม่ถูกข้าม | **PASS** | `childhoodOptionalPopups=18`, `totalPopupsUnder12=18` |
| **TEST 31** | ไม่มี Semantic Event เดิมวนทุกเดือน | **PASS** | `firstMonthAllowed=true`, `nextMonthBlocked=true` |
| **TEST 32** | เปลี่ยนชื่อ NPC ไม่ข้าม Cooldown | **PASS** | `blockedAfterRename=true`, `reason=LEVEL1_EXACT_ID_COOLDOWN:stl_com_04_local_festival_booth` |
| **TEST 33** | Candidate Pool ว่างแล้วเกมเดินต่อได้ | **PASS** | `emptyReturnedNull=true`, `nextMonthAdvanced=true` |
| **TEST 34** | ปิด Popup ไม่สร้าง Random Event ใหม่ | **PASS** | `pendingAfterClose=null` |
| **TEST 35** | Narrative Text ตรงกับ Committed State | **PASS** | `title="การเตรียมตัวสู่รอบประเมินผลการศึกษา"`, `hasRawPlaceholder=false` |
| **TEST 36** | Life Chapter ไม่สร้างประวัติปลอม | **PASS** | `initialChapters=1`, `startMonth=0`, `achievements=0` |
| **TEST 37** | Story Journal ไม่เปิดเผยอนาคต | **PASS** | `categories=9`, `hiddenLeaked=false` |
| **TEST 38** | Generational Transfer รักษา World History | **PASS** | `worldRecords=121`, `charArchived=true`, `dynKept=true` |
| **TEST 39** | ลูกหลานไม่ได้รับ Private Memory ฟรี | **PASS** | `successorPersonalStory=true`, `noFreePrivateMemory=true` |
| **TEST 40** | Manual และ Auto x10 ให้ผลเทียบเท่ากัน | **PASS** | `tick=48/48`, `money=280/280`, `rngMatch=true` |
| **TEST 41** | Save Migration รักษา Story Threads | **PASS** | `migrated=true`, `schema=11.2.0`, `threads=1->1` |
| **TEST 42** | Delete Save ไม่ทำให้ Story เดิมกลับมา | **PASS** | `deletedSlotSuccess=false`, `slotStatus=EMPTY`, `freshArcs=0` |
| **TEST 43** | Content Compiler ปฏิเสธ Invalid Storylets | **PASS** | `valid=false`, `errors=1`, `rejectedFromRegistry=true` |
| **TEST 44** | การเพิ่ม Content Pack ไม่ต้องสร้าง Engine ใหม่ | **PASS** | `registeredValid=true`, `discoverableInRegistry=true` |
| **TEST 45** | Production Build, Core Integration, Live UI Choice & All 10 Authoring Tools ผ่าน | **PASS** | `counts=180/36/80/100/60/30`, `compilerValid=true`, `toolsIsolated=true`, `directChoiceResolved=true` |

---

## 3. Five Counterfactual Story Validation Scenarios (`5 / 5 PASSED`)

| Scenario | Immediate | 1 Year | 5 Years | 10 Years | 20 Years | Causal Evidence |
|---|---|---|---|---|---|---|
| **SCENARIO A**: Childhood Friendship (Help study vs No help) | A: `aff=100, int=51.9` / B: `aff=90, int=39.9` | A: `int=53.3` / B: `int=41.3` | A: `int=69.8, dc=2` / B: `int=57.8, dc=2` | A: `int=123.8, dc=6` / B: `int=113.8, dc=6` | A: `int=200, dc=14` / B: `int=200, dc=12` | `record=causal_120_3187_93`, `friendId=npc_friend_1` |
| **SCENARIO B**: Career Opportunity (Accept vs Decline) | A: `ACCEPTED, money=1462` / B: `reassigned ศิวกร วัฒนกุล, money=1162` | A: `money=2165, arcs=5` / B: `money=2055` | A: `money=6728, arcs=5` / B: `money=5177` | A: `money=16863, arcs=7` / B: `money=9802` | A: `money=36655, arcs=13` / B: `money=18158` | `oppA=opp_216_56(player)`, `oppB=opp_216_56(npc_parent_1)` |
| **SCENARIO C**: Research Project (Join vs Other path) | A: `money=850` / B: `money=1200` | A: `DISCOVERED(100%)` / B: `ADOPTED_GLOBAL(100%)` | A: `DISCOVERED(100%)` / B: `ADOPTED_GLOBAL(100%)` | A: `DISCOVERED(100%)` / B: `ADOPTED_GLOBAL(100%)` | A: `DISCOVERED(100%)` / B: `ADOPTED_GLOBAL(100%)` | `techId=tech_irrigation_agri`, `contributors=16 vs 15` |
| **SCENARIO D**: World Main Story (Active Leader vs Civilian Observer) | A: `fame=85, joined=true` / B: `fame=5, joined=false` | A: `LEADER, ACTIVE` / B: `CIVILIAN, ACTIVE` | A: `LEADER, ACTIVE` / B: `CIVILIAN, ACTIVE` | A: `LEADER, RESOLVED, aftermaths=1` / B: `CIVILIAN, RESOLVED, aftermaths=1` | A: `LEADER, RESOLVED, aftermaths=1` / B: `CIVILIAN, RESOLVED, aftermaths=1` | `recordA=causal_150_52762_116`, immutable `CIVILIAN` post-resolve |
| **SCENARIO E**: Generational Story (Teach heir vs No teaching) | A: `legacies=1` / B: `legacies=0` | A: `legacies=1, ch=5` / B: `legacies=0, ch=5` | A: `legacies=1, ch=5` / B: `legacies=0, ch=5` | A: `legacies=1, ch=6` / B: `legacies=0, ch=5` | A: `legacies=1, ch=6` / B: `legacies=0, ch=5` | `teachRecord=causal_240_69655_117`, `legacies=1 vs 0` |

---

## 4. Section 47 Childhood Edge-Case Suite (`5 / 5 PASSED`)

| Edge Case | Description | Result | Measured Evidence |
|---|---|---|---|
| **EDGE_47_1** | Childhood Successor (Gen 2 child in Post-First-Gate Hunter World) | **PASS** | `pre12Awakened=false`, `dupFirstGate=false`, `optionalPopups=15`, `semRepeats=0` |
| **EDGE_47_2** | Continuous Same Focus (`study` for 12 years straight) | **PASS** | `optionalPopups=13`, `repeatsWithin12m=0` |
| **EDGE_47_3** | High NPC Count (`301` living NPCs during childhood) | **PASS** | `npcCount=301`, `optionalPopups=15`, `maxQueue=0` |
| **EDGE_47_4** | Manual vs Auto x10 + Mid-Childhood Save/Load | **PASS** | Manual & Auto x10 identical (`17p`, `rng=352153003`); Save/Load bounded (`19p`, `tick=144`) |
| **EDGE_47_5** | Rejected NPC Initiative Non-Repetition (`0` repeats) | **PASS** | `rejected=true`, `replanned=true`, `repeatedRejectedCount=0` |

---

## 5. Section 48 Long-Term 3-Generation Stress Test (`10y / 25y / 50y / 100y`)

| Horizon | World Month | Generation (Transfers) | Query Latency | Active Causal | Archived Slices | Active / Archived Arcs | Dynasty Arcs | Stuck Arcs | Save Size |
|---|---:|---|---:|---:|---:|---|---:|---:|---:|
| **10y** | `120` | `Gen 1 (0)` | `2.761 ms` | `113` | `24` | `0 / 0` | `0` | **0** | `4,897.5 KB` |
| **25y** | `300` | `Gen 1 (0)` | `1.011 ms` | `138` | `24` | `1 / 4` | `0` | **0** | `7,859.3 KB` |
| **50y** | `600` | `Gen 2 (1)` | `1.320 ms` | `140` | `24` | `1 / 10` | `0` | **0** | `11,123.7 KB` |
| **100y** | `1,200` | `Gen 3 (2)` | `2.086 ms` | `124` | `24` | `2 / 27` | **`1`** | **0** | `12,802.5 KB` |

---

## 6. Real Bugs Discovered & Fixed During Verification

1. **Historical Role Overwrite Bug (`GameDirector2.ts`)**: Counterfactual Scenario D caught that `advanceContinuousStoriesAndMainStoryAutonomy` recomputed `mainThread.playerRole` even after `mainThread.status === 'RESOLVED'`, allowing later-life fame changes to retroactively alter historical participation from `CIVILIAN` to `LEADER`. Fixed by guarding role recalculation strictly to `mainThread.status === 'ACTIVE'`.
2. **Duplicate Theme-Shift Chapter Titles (`NarrativeRealizationAndTools.ts`)**: Early mass-simulation probe caught that rotating focus between two close themes caused `syncLifeChapters2` to reopen previously used theme-shift chapter titles. Fixed by excluding any already-opened `THEME_SHIFT_${activeTheme}` boundary for that character.
3. **Routine Choice Snapshot Overhead (`SimulationKernel.ts`)**: Profiling long-run tests showed `ResolveChoice` and `ChangeFocus` triggered full-state `structuredClone` (`~50–100 ms` on mature worlds) despite `GameEngine.selectEventChoice` already validating inputs and rolling back `preRngState` atomically. Fixed by scoping `needsAtomicBackup` to multi-domain structural commands and reading bound actors across `targetNpcId`, `actorBindings`, and `boundActorIds`.
4. **Live-UI Choice Path Bypass (`App.tsx`, `GameEngine.ts`, `SimulationKernel.ts`)**: End-to-end audit caught that `App.tsx` called `GameEngine.selectEventChoice` directly, bypassing `resolveInfiniteStoryletChoice` / `resolveNpcInitiativeResponse` in `SimulationKernel2`. Fixed by routing `App.tsx` through `ResolveChoice` and executing `inf_stl::` / `npcinit_` resolution atomically inside `GameEngine.selectEventChoice`.
5. **Mid-Childhood Save/Load Cooldown Pollution (`Phase1051ChildhoodEventDirector.ts`)**: Section 47 Edge-Case testing caught that `repairExistingSaveChildhoodState` copied `automaticOnly` infant events into `semanticCooldownBySignature` on reload. Fixed by skipping `automaticOnly` entries during cooldown reconstruction.
6. **Childhood Successor Stale `pendingEvent` / `birthWorldMonth` (`InfiniteNarrativeSystems.ts`)**: Section 47 Edge-Case testing caught that generational transfer must clear previous-character `pendingEvent` and sync `birthWorldMonth = tick - ageMonths` cleanly. Fixed directly in `handleGenerationalNarrativeTransfer`.
