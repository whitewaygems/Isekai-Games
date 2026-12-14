# HOTFIX 11.3.1 — MILESTONE POPUP & TIME PAUSE FIX REPORT
**Project**: ONE LIFE, TWO WORLDS — Living World Engine 2.0  
**Hotfix Version**: `11.3.1`  
**Status**: 100% VERIFIED & PRODUCTION READY

---

## 1. Root Cause Analysis of Why Blessing Popup Did Not Stop Time
From inspecting the authoritative simulation pipeline (`GameEngine.ts`, `TimeEngine.ts`, `Phase10NextGenEngine.ts`, `Phase104ReleaseCandidateEngine.ts`, and `App.tsx`), five exact root causes were identified and fixed:
1. **`Phase104ReleaseCandidateEngine.syncMilestonePresentations` did not acquire a Scheduler Pause Lock**: It populated `state.phase104.activeMilestonePresentation` at Month 144 without adding `'MILESTONE_ACKNOWLEDGEMENT'` to `activePauseReasons` or transitioning `state.playbackMode` to `'PAUSED_BY_MILESTONE'`.
2. **`continueAfterChoiceOutcome()` resumed `RUNNING` while Milestone Presentation was pending**: When the player resolved the Age 12 Ceremony Choice Event (`isekai_milestone_age12` / `hunter_milestone_age12`) and clicked `"ดำเนินชีวิตต่อ"`, `Phase10NextGenEngine.completeTickCheckpointAfterChoice()` immediately set `state.playbackMode = 'RUNNING'`, ignoring `state.phase104.activeMilestonePresentation`.
3. **`TimeEngine.canAdvanceMonth(state)` did not check `activeMilestonePresentation`**: `TimeEngine.canAdvanceMonth` only checked `state.pendingEvent !== null`, allowing monthly ticks to advance while the Milestone Result Popup was open.
4. **`App.tsx` Auto Play `setInterval` loop ignored `activeMilestonePresentation` and lacked a scheduler generation token guard**: The React interval loop only checked `gameState.pendingEvent` and `gameState.lastOutcomeBanner`, allowing Auto Play ticks to fire while `Phase104MilestonePresentationModal` was open.
5. **Same-month milestones were not queued in causal dependency order**: When `FIRST_GATE` and Age 12 `TALENT_DISCOVERY` / `AWAKENING` occurred in the same month (Month 144), only a single milestone was stored without queueing or sequential promotion on acknowledgement.

---

## 2. Files Modified
- `/src/types/game.ts` — Added `'PAUSED_BY_MILESTONE'` to `PlaybackMode`, `PopupPresentationPolicy`, `SchedulerPauseReason`, `MilestoneReadingTabKey`, `MilestoneAbilityDetailItem`, `MilestoneSchedulerDiagnosticStep`, `MilestoneSchedulerDiagnosticEntry`, `MilestoneSchedulerLockState`, and extended `MilestonePresentationType`, `MilestonePresentationPayload`, and `Phase104ReleaseCandidateState`.
- `/src/engine2/types.ts` — Added `'AcknowledgeMilestonePresentation'` to `EngineCommandType` and `'MilestonePresentationAcknowledged'` to `DomainEventType`.
- `/src/engine/Phase104ReleaseCandidateEngine.ts` — Implemented Central Popup Classification (`getModalPresentationPolicy`), Blocking Milestone Registry (`BLOCKING_MILESTONE_TYPES`), Causal Priority Queue (`MILESTONE_CAUSAL_PRIORITY`), Centralized Pause Reason Manager (`addSchedulerPauseReason`, `removeSchedulerPauseReason`, `syncPlaybackModeWithPauseReasons`), 5-tab detailed Blessing/Power/Talent presentation builders, ordered diagnostic trace logging, and atomic idempotent `acknowledgeMilestonePresentation`.
- `/src/engine/TimeEngine.ts` — Updated `TimeEngine.canAdvanceMonth(state)` to block advancing whenever `activeMilestonePresentation` is unacknowledged, `playbackMode === 'PAUSED_BY_MILESTONE'`, or `'MILESTONE_ACKNOWLEDGEMENT'` is in `activePauseReasons`.
- `/src/engine/Phase10NextGenEngine.ts` — Updated `transitionAutoPlayStatus` and `completeTickCheckpointAfterChoice` to support `'PAUSED_BY_MILESTONE'` and transition directly into `'PAUSED_BY_MILESTONE'` after a choice event when a milestone presentation is pending.
- `/src/engine2/core/SimulationKernel.ts` — Added transactional command handler for `'AcknowledgeMilestonePresentation'` and published `'MilestonePresentationAcknowledged'` domain events.
- `/src/engine/GameEngine.ts` — Integrated centralized pause reasons into `setPlaybackMode`, `toggleUserAutoPlay`, `pauseForNavigation`, `resumeFromNavigation`, `continueAfterChoiceOutcome`, `loadState`, and `attemptPowerBreakthrough`; added `acknowledgeMilestonePresentation` and stale timer token guards (`getSchedulerTimerToken`, `executeGuardedTimerTick`).
- `/src/components/Phase104Modals.tsx` — Upgraded `Phase104MilestonePresentationModal` with the top time-paused banner (`"หยุดเวลาอยู่ — กำลังอ่านรายละเอียดพรสวรรค์"`), 5 structured tabs (`OVERVIEW`, `ABILITIES`, `EFFECTS`, `LIMITATIONS`, `DEVELOPMENT`) + expand-all view, and sticky bottom `"รับทราบและดำเนินชีวิตต่อ"` action bar with zero auto-dismiss or backdrop-dismiss.
- `/src/components/BottomControlDock.tsx` — Included `activeMilestonePresentation` and `'PAUSED_BY_MILESTONE'` in `isModalBlocking`.
- `/src/App.tsx` — Guarded the single authoritative `setInterval` loop with `activeMilestonePresentation` and `executeGuardedTimerTick(scheduledToken)`, preserved `PAUSED_BY_MILESTONE` on save slot load, suppressed `CharacterStatsModal` and `Phase104AchievementToastBanner` while a Blocking Milestone Popup is open, and wired `Phase104MilestonePresentationModal` to `engineRef.current.acknowledgeMilestonePresentation`.
- `/src/tests/hotfix1131MilestonePauseTests.ts` — Created 24-test automated regression suite (`TEST 01`–`TEST 24`).

---

## 3. Popup Classification Table (`PopupPresentationPolicy`)
| Classification Tier | Policy Constant | Modal Surfaces Covered | Scheduler Behavior |
| :--- | :--- | :--- | :--- |
| **TYPE A** | `BLOCKING_DECISION` | `ChoiceEventModal` (`CHOICE_EVENT`) | Acquires `'REQUIRED_CHOICE'`, sets `PAUSED_BY_CHOICE`, blocks `TimeEngine.canAdvanceMonth`. |
| **TYPE B** | `BLOCKING_ACKNOWLEDGEMENT` | `Phase104MilestonePresentationModal`, `IsekaiPrologueModal`, `GenerationIntroModal` | Acquires `'MILESTONE_ACKNOWLEDGEMENT'`, sets `PAUSED_BY_MILESTONE`, blocks `TimeEngine.canAdvanceMonth` until explicit acknowledgement. |
| **TYPE C** | `BLOCKING_NAVIGATION` | `InGamePauseMenuModal`, `Settings`, `SaveManagement`, `NavigationTabs`, `DeathSummary`, `SuccessorSelection` | Acquires `'NAVIGATION' \| 'SETTINGS' \| 'SAVE_MANAGEMENT'` (or `'LIFE_ENDED'`), sets `PAUSED_BY_NAVIGATION` (or `ENDED`). |
| **TYPE D** | `NON_BLOCKING_INFORMATION` | `CharacterStatsModal`, `SkillDetail`, `NpcProfile` | Does not pause Auto Play during normal play; strictly suppressed while TYPE A or TYPE B blocking popups are open. |
| **TYPE E** | `PASSIVE_NOTIFICATION` | `Phase104AchievementToastBanner` | Never pauses time; remains queued in `pendingAchievementToasts` until TYPE A and TYPE B blocking popups close. |

---

## 4. Blocking Milestone Registry (`BLOCKING_MILESTONE_TYPES`)
All 12 blocking milestone presentation types are registered in `BLOCKING_MILESTONE_TYPES` with deterministic causal priority (`MILESTONE_CAUSAL_PRIORITY`):
1. `BIRTH` (Priority `5`)
2. `FIRST_GATE` (Priority `10` — World Milestone always precedes personal Age 12 Awakening in the same month)
3. `AGE_12_BLESSING_CEREMONY` (Priority `20`)
4. `DIVINE_BLESSING_RESULT` (Priority `21`)
5. `AWAKENING` (Priority `22`)
6. `UNAWAKENED_RESULT` (Priority `23`)
7. `TALENT_DISCOVERY` (Priority `24`)
8. `SECOND_AWAKENING` (Priority `30`)
9. `POWER_EVOLUTION` (Priority `35`)
10. `POWER_BREAKTHROUGH` (Priority `36`)
11. `CUSTOM_SKILL_CREATION` (Priority `40`)
12. `RANK_CERTIFICATION` (Priority `45`)
*(Terminal states `DEATH` and `GENERATIONAL_TRANSITION` transition to `'ENDED'` with `'LIFE_ENDED'` and never auto-resume).*

---

## 5. Scheduler State Machine Diagram & Pause Reason Resolution
```
[RUNNING / MANUAL / PAUSED_BY_USER]
       │
       ├──► Choice Event Triggers ──► addPauseReason('REQUIRED_CHOICE')
       │                              state.playbackMode = 'PAUSED_BY_CHOICE'
       │                              (captures previousPlaybackMode & previousAutoSpeed)
       │
       ├──► Choice Outcome Continues with Pending Milestone ──►
       │                              removePauseReason('REQUIRED_CHOICE')
       │                              keep 'MILESTONE_ACKNOWLEDGEMENT'
       │                              state.playbackMode = 'PAUSED_BY_MILESTONE' (0 tick gap!)
       │
       └──► Player Clicks "รับทราบและดำเนินชีวิตต่อ" (AcknowledgeMilestonePresentation)
              ├── If pendingMilestoneQueue not empty ──► Promote next milestone, stay 'PAUSED_BY_MILESTONE'
              ├── Else if mandatory choice queued ────► Promote choice, transition to 'PAUSED_BY_CHOICE'
              ├── Else if other pause reasons active ─► Stay paused ('PAUSED_BY_NAVIGATION' / 'PAUSED_BY_USER')
              └── Else (activePauseReasons.length === 0) ──► Restore previousPlaybackMode & previousAutoSpeed
```

---

## 6. Timer Invalidation & Stale Callback Protection Design
- Every time a pause reason is added (`addSchedulerPauseReason`) or a queued milestone is promoted, `schedulerLockState.schedulerGeneration` is incremented atomically inside engine state.
- When `App.tsx` schedules a `setInterval` loop, it captures `scheduledToken = engineRef.current.getSchedulerTimerToken()` (`{ schedulerGeneration, sessionId, activeCharacterId, worldId }`).
- Every interval tick executes through `engine.executeGuardedTimerTick(scheduledToken)`, which verifies `token.schedulerGeneration === current.schedulerGeneration`, `token.sessionId === current.sessionId`, `token.activeCharacterId === current.activeCharacterId`, `playbackMode === 'RUNNING'`, `activeMilestonePresentation === null`, and `activePauseReasons.length === 0`. Any mismatch returns `{ advanced: false, staleRejected: true }` immediately.

---

## 7. Exclusive Modal Priority Rules
- At most `1` Blocking Popup (`TYPE_A` or `TYPE_B`) is active on screen at any time (`Active Blocking Popup <= 1`).
- While `pendingEvent` (`TYPE_A`) or `activeMilestonePresentation` (`TYPE_B`) is open, `CharacterStatsModal` (`TYPE_D`) and `Phase104AchievementToastBanner` (`TYPE_E`) are suppressed from rendering on top.

---

## 8. Same-Month Milestone Queue Ordering
- When both `FIRST_GATE` and Age 12 `TALENT_DISCOVERY` / `AWAKENING` trigger at Month `144` in Hunter World, `syncMilestonePresentations` sorts candidates by `MILESTONE_CAUSAL_PRIORITY`:
  1. `FIRST_GATE` (`priority = 10`) becomes `activeMilestonePresentation`.
  2. `TALENT_DISCOVERY` / `AWAKENING` (`priority = 24`) is placed in `pendingMilestoneQueue`.
  3. Clicking `"รับทราบและดำเนินชีวิตต่อ"` on `FIRST_GATE` immediately promotes `TALENT_DISCOVERY` / `AWAKENING` at Month `144` with zero month advance and zero scheduler gap.

---

## 9. Blessing Result Presentation Design (5 Reading Sections)
- **Top Status Banner**: `"หยุดเวลาอยู่ — กำลังอ่านรายละเอียดพรสวรรค์ (เวลาและอายุตัวละครไม่เดินต่อจนกว่าจะกดรับทราบ)"`
- **Tab 1 (`OVERVIEW` — ภาพรวม)**: Ceremony title, Blessing/Power/Talent name, Power category, Rarity badge, full narrative & detailed catalog description, and key highlights.
- **Tab 2 (`ABILITIES` — ความสามารถ)**: Unlocked starter skills from `POWER_DEFINITIONS_CATALOG` / `SKILLS_DATA` and innate talent domain mastery.
- **Tab 3 (`EFFECTS` — ผลต่อการเล่น)**: Concrete stat growth percentages, flat combat power bonuses, mana/healing/injury modifiers, and learning speed bonuses.
- **Tab 4 (`LIMITATIONS` — ข้อจำกัด)**: Explicit power/blessing limitations and usage conditions.
- **Tab 5 (`DEVELOPMENT` — แนวทางพัฒนา)**: Known, non-spoiler progression directions (strictly hiding undiscovered secret evolution paths).
- **Single-Page Toggle**: `"กางอ่านทั้ง 5 หมวดในหน้าเดียว"` button allows reading all 5 sections sequentially in one scroll container.
- **Primary Action Button**: `"รับทราบและดำเนินชีวิตต่อ"` (no countdown, no auto-dismiss, no backdrop-click dismiss).

---

## 10. Idempotent Acknowledgement Transaction Design
- Clicking `"รับทราบและดำเนินชีวิตต่อ"` dispatches `AcknowledgeMilestonePresentation` through `SimulationKernel2`.
- Re-clicking or re-dispatching for an already-acknowledged `presentationId` / `milestoneId` returns `{ acknowledged: false, idempotentReplay: true }` without re-granting stats, skills, money, or advancing `worldMonth`.

---

## 11. Save / Load & Refresh Behavior During Open Milestone Popup
- Saving or refreshing while `activeMilestonePresentation` is open persists `activeMilestonePresentation`, `pendingMilestoneQueue`, and `schedulerLockState` in `state.phase104`.
- On `GameEngine.loadState` and `App.tsx:handleLoadSlotIntoGameplay`, if an unacknowledged `activeMilestonePresentation` is present, `'MILESTONE_ACKNOWLEDGEMENT'` is enforced and `state.playbackMode` is restored as `'PAUSED_BY_MILESTONE'` with the exact same Blessing/Talent result (zero rerolls).

---

## 12. 24-Test Regression Results & Verification Metrics
Executed via `npx tsx src/tests/hotfix1131MilestonePauseTests.ts`:
- **Total Hotfix 11.3.1 Regression Tests**: **24 / 24 PASSED (100%)**
- **Backward Compatibility Suites**:
  - `phase1011CulturalNamingAndAge12Tests.ts`: **32 / 32 PASSED (100%)**
  - `phase113LivingSocietyTests.ts --mode=core`: **55 / 55 PASSED (100%)**
- **Key Measured Invariants**:
  - Extra monthly ticks while Blessing Popup open (including Auto Play x10 across 30 rapid callbacks): **`0`**
  - Interrupting events while Blessing Popup open: **`0`**
  - Simultaneous blocking popups (`Active Blocking Popup <= 1`): **`1` max**
  - Duplicate rewards or rerolls on 10x rapid acknowledgement clicks: **`0`**
  - Production TypeScript compilation (`compile_applet`) & ESLint (`lint_applet`): **`0` errors**
