import { GameState } from '../types/game';
import { SeededRNG } from '../utils/rng';
import { MONTHLY_FOCUS_DEFINITIONS } from '../data/common';
import { getMonthlyFocusNarrative } from '../data/templates';
import { TimeEngine } from './TimeEngine';
import { CharacterEngine } from './CharacterEngine';
import { CareerEngine } from './CareerEngine';
import { RPGProgressionEngine } from './RPGProgressionEngine';
import { NPCSimulationEngine } from './NPCSimulationEngine';
import { WorldSimulationEngine } from './WorldSimulationEngine';
import { ButterflyEffectEngine } from './ButterflyEffectEngine';
import { EventEngine } from './EventEngine';
import { DeathEngine } from './DeathEngine';
import { MainStoryDirector } from './MainStoryDirector';
import { Phase6LifeEngine } from './Phase6LifeEngine';
import { ContextualRealismEngine } from './ContextualRealismEngine';
import { AdaptiveLifeEngine } from './AdaptiveLifeEngine';
import { Phase87AwakeningAndSkillEngine } from './Phase87AwakeningAndSkillEngine';
import { Phase92AdventureEngine } from './Phase92AdventureEngine';
import { Phase93OrganizationEngine } from './Phase93OrganizationEngine';
import { Phase94RelationshipStoryEngine } from './Phase94RelationshipStoryEngine';
import { Phase95EconomyEngine } from './Phase95EconomyEngine';
import { Phase96PoliticsEngine } from './Phase96PoliticsEngine';
import { Phase97GenerationalEngine } from './Phase97GenerationalEngine';
import { Phase97BDynastyEngine } from './Phase97BDynastyEngine';
import { Phase97DKnowledgeEngine } from './Phase97DKnowledgeEngine';
import { Phase97EGenerationalStoryEngine } from './Phase97EGenerationalStoryEngine';
import { Phase97FSaveAndPerformanceEngine } from './Phase97FSaveAndPerformanceEngine';
import { Phase98APowerEvolutionEngine } from './Phase98APowerEvolutionEngine';
import { Phase98CNpcPowerAndTeachingEngine } from './Phase98CNpcPowerAndTeachingEngine';
import { Phase98DLegacyAndSchoolEngine } from './Phase98DLegacyAndSchoolEngine';
import { Phase99ProceduralNarrativeEngine } from './Phase99ProceduralNarrativeEngine';
import { Phase10NextGenEngine } from './Phase10NextGenEngine';
import { Phase103PerformanceEngine } from './Phase103PerformanceEngine';
import { Phase1051ChildhoodEventDirector } from './Phase1051ChildhoodEventDirector';

export class LifeSimulationEngine {
  /**
   * Executes the strict 13-step monthly pipeline once per tick:
   * 1. ตรวจสอบ Pending Choice
   * 2. เพิ่มเวลา 1 เดือน
   * 3. คำนวณ Focus ของผู้เล่น
   * 4. อัปเดตค่าสถานะ
   * 5. อัปเดต Career และ Skill Progression
   * 6. จำลองชีวิต NPC & Faction
   * 7. จำลองสถานะโลก & Crisis Progression & Main Story Condition Evaluation
   * 8. ประมวลผล Story Flags และ Scheduled Events (True Butterfly Effect)
   * 9. เลือกเหตุการณ์ที่เกิดขึ้นได้ (Event Eligibility & Queue)
   * 10. คำนวณผลลัพธ์
   * 11. บันทึก Life Log
   * 12. ตรวจสอบความตาย
   * 13. Auto Save (Optimized batching for high-speed x8/x10 Auto Play)
   */
  public static processOneMonthTick(
    state: GameState,
    rng: SeededRNG,
    onAutoSave?: (state: GameState) => void
  ): {
    advanced: boolean;
    hasNewPendingEvent: boolean;
    diedThisTick: boolean;
    reason?: string;
  } {
    // Step 1: ตรวจสอบ Pending Choice
    const check = TimeEngine.canAdvanceMonth(state);
    if (!check.allowed) {
      return {
        advanced: false,
        hasNewPendingEvent: state.pendingEvent !== null,
        diedThisTick: !state.character.alive,
        reason: check.reason
      };
    }

    if (!TimeEngine.lockTick()) {
      return {
        advanced: false,
        hasNewPendingEvent: state.pendingEvent !== null,
        diedThisTick: !state.character.alive,
        reason: 'ป้องกัน Double Tick'
      };
    }

    const tickStartMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    try {
      // Step 2: เพิ่มเวลา 1 เดือน (1 TICK = 1 MONTH)
      Phase97GenerationalEngine.ensurePhase97State(state);
      Phase10NextGenEngine.ensurePhase10State(state);
      Phase1051ChildhoodEventDirector.ensureDirectorState(state);
      TimeEngine.advanceOneMonth(state);
      Phase10NextGenEngine.syncCanonicalGameState(state, { preferMoneyFrom: 'stats' });
      if (state.character.ageMonths >= 144) {
        Phase1051ChildhoodEventDirector.pruneExpiredChildhoodEventsAtAge12(state);
      }
      const worldMonth = TimeEngine.getWorldMonth(state);
      const ageYears = TimeEngine.getAgeYears(state.character.ageMonths);
      const ageMonths = TimeEngine.getRemainingMonths(state.character.ageMonths);

      if (!state.milestoneFlags) {
        state.milestoneFlags = {
          firstGateTriggered: Boolean(state.world.firstGateOpened),
          hunterAwakeningEvaluated: Boolean(state.character.awakeningEvaluated && state.character.world === 'hunter'),
          isekaiBlessingEvaluated: Boolean(state.character.blessingEvaluated && state.character.world === 'isekai'),
          adultTransitionResolved: Boolean(state.character.adultTransitionResolved),
        };
      }
      const mf = state.milestoneFlags;

      // PHASE 9.7A SECTION 5 — WORLD MILESTONE: Hunter First Gate triggers ONCE at worldMonth >= 144
      let firstGateOpenedThisTick = false;
      if (
        state.character.world === 'hunter' &&
        worldMonth >= 144 &&
        !state.world.firstGateOpened &&
        !state.worldMilestones?.firstGateTriggered
      ) {
        state.world.firstGateOpened = true;
        mf.firstGateTriggered = true;
        firstGateOpenedThisTick = true;
        if (state.worldMilestones) {
          state.worldMilestones.firstGateTriggered = true;
          state.worldMilestones.firstGateOpenedWorldMonth = worldMonth;
          if (!state.worldMilestones.completedWorldMilestones.includes('WORLD_FIRST_GATE')) {
            state.worldMilestones.completedWorldMilestones.push('WORLD_FIRST_GATE');
          }
        }
      }

      // PHASE 9.7A & PHASE 10.1.1 — CHARACTER MILESTONE: Age 12 Awakening/Blessing & Talent Discovery per character (never re-rolled for already-evaluated successors!)
      let awakeningLogText: string | null = null;
      const charAwakeningPending =
        state.character.ageMonths >= 144 &&
        !state.character.awakeningEvaluated &&
        !state.character.age12MilestoneEvaluated &&
        !(state.generationNumber === 1 && state.storyFlags['age12_awakening_evaluated']);

      if (charAwakeningPending) {
        state.character.awakeningEvaluated = true;
        state.character.age12MilestoneEvaluated = true;
        state.storyFlags['age12_awakening_evaluated'] = true;
        const activeCharId =
          state.character.characterId || state.activeCharacterId || 'player_gen_1';
        if (!state.blessingMilestonesByCharacterId) {
          state.blessingMilestonesByCharacterId = {};
        }

        if (state.character.world === 'hunter') {
          mf.hunterAwakeningEvaluated = true;
          // Only evaluate awakening if character is not already awakened
          if (!state.character.awakened) {
            const awakenProbPct = RPGProgressionEngine.calculateHunterAwakeningProbability(state);
            const didAwaken = rng.chance(awakenProbPct / 100);
            const contextReason = firstGateOpenedThisTick
              ? 'ตื่นพลังในเหตุการณ์คลื่นมานาจากเกตแห่งแรก (อายุ 12 ปี)'
              : 'ตื่นพลังฮันเตอร์ระหว่างการตรวจประเมินเกณฑ์อายุ 12 ปีในยุคเกต';
            if (didAwaken) {
              const awkRes = Phase87AwakeningAndSkillEngine.activateAwakening(
                state,
                contextReason
              );
              const talentRes = CharacterEngine.resolveAge12TalentDiscovery(
                state.character,
                state.seed || 1,
                true
              );
              state.character.talentDomain = talentRes.talentDomain;
              state.character.talentGrade = talentRes.talentGrade;
              state.storyFlags['survived_first_gate_day'] = true;
              if (state.storyMemory) {
                state.storyMemory.flags['hunter_awakened'] = true;
                state.storyMemory.flags['survived_first_gate_day'] = true;
              }
              state.character.turningPoints.push(
                firstGateOpenedThisTick
                  ? `ตื่นรู้พลังฮันเตอร์ "${state.character.blessingOrPowerName}" ในวันอุบัติการณ์เกตแรก (อายุ 12 ปี)`
                  : `ตื่นรู้พลังฮันเตอร์ "${state.character.blessingOrPowerName}" ในการตรวจวัดพลังวัย 12 ปี`
              );
              const starterStr =
                awkRes.grantedSkillNames.length > 0
                  ? ` • ได้รับทักษะเริ่มต้น: ${awkRes.grantedSkillNames.join(', ')}`
                  : '';
              awakeningLogText = `ตื่นพลังฮันเตอร์สำเร็จ! (${state.character.blessingOrPowerName}) • เปิดเผยพรสวรรค์พิเศษ: ${talentRes.domainLabelThai} (${talentRes.gradeLabelThai})${starterStr} [โอกาสตื่นพลัง ${Math.round(awakenProbPct)}%]`;
            } else {
              state.character.awakened = false;
              state.character.awakeningStage = 'UNAWAKENED';
              state.character.powerUsageStatus = 'DORMANT';
              const talentRes = CharacterEngine.resolveAge12TalentDiscovery(
                state.character,
                state.seed || 1,
                false
              );
              state.character.talentDomain = talentRes.talentDomain;
              state.character.talentGrade = talentRes.talentGrade;
              state.character.blessingMilestoneState = {
                characterId: activeCharId,
                worldType: 'hunter',
                status: 'BLESSING_RESOLVED',
                resolvedAtWorldMonth: state.tick,
                resolvedAtAgeMonths: state.character.ageMonths,
                hunterOutcome: 'UNAWAKENED',
                talentDomain: talentRes.talentDomain,
                talentGrade: talentRes.talentGrade,
                starterSkillIds: [],
              };
              state.blessingMilestonesByCharacterId[activeCharId] = {
                ...state.character.blessingMilestoneState,
              };
              state.storyFlags['hunter_non_awakened'] = true;
              state.storyFlags['survived_first_gate_day'] = true;
              if (state.storyMemory) {
                state.storyMemory.flags['hunter_non_awakened'] = true;
                state.storyMemory.flags['survived_first_gate_day'] = true;
              }
              awakeningLogText = firstGateOpenedThisTick
                ? `คลื่นอีเธอร์จากเกตแรกผ่านพ้นไปโดยไม่เกิดการตื่นพลัง • เปิดเผยความถนัดเด่นด้าน${talentRes.domainLabelThai} (${talentRes.gradeLabelThai}) (ใช้ชีวิตในฐานะพลเรือนยุคเกต หรืออาจพบโอกาสตื่นพลังล่าช้าในอนาคต)`
                : `ผ่านการตรวจประเมินพลังวัย 12 ปีโดยไม่เกิดการตื่นพลัง • เปิดเผยความถนัดเด่นด้าน${talentRes.domainLabelThai} (${talentRes.gradeLabelThai}) (ดำเนินชีวิตในฐานะพลเรือนยุคเกต)`;
            }
          }
        } else {
          // Isekai World: Blessing Ceremony & Talent Discovery at Age 12 (never re-roll if already blessed!)
          mf.isekaiBlessingEvaluated = true;
          if (!state.character.blessingEvaluated && !state.character.awakened) {
            state.character.blessingEvaluated = true;
            const isNoBlessingOutcome =
              state.character.latentBlessingId === 'blessing_none' ||
              state.storyFlags?.['force_no_blessing'];

            if (!isNoBlessingOutcome) {
              const awkRes = Phase87AwakeningAndSkillEngine.activateAwakening(
                state,
                'เข้าร่วมพิธีรับพรที่วิหารแห่งการตื่นรู้เมื่ออายุครบ 12 ปี'
              );
              const talentRes = CharacterEngine.resolveAge12TalentDiscovery(
                state.character,
                state.seed || 1,
                true
              );
              state.character.talentDomain = talentRes.talentDomain;
              state.character.talentGrade = talentRes.talentGrade;
              if (state.character.blessingMilestoneState) {
                state.character.blessingMilestoneState.talentDomain = talentRes.talentDomain;
                state.character.blessingMilestoneState.talentGrade = talentRes.talentGrade;
                state.blessingMilestonesByCharacterId[activeCharId] = {
                  ...state.character.blessingMilestoneState,
                };
              }
              if (state.storyMemory) {
                state.storyMemory.flags['isekai_blessing_awakened'] = true;
              }
              const starterStr =
                awkRes.grantedSkillNames.length > 0
                  ? ` • ได้รับทักษะเริ่มต้น: ${awkRes.grantedSkillNames.join(', ')}`
                  : '';
              awakeningLogText = `เข้าร่วมพิธีรับพรที่วิหารแห่งการตื่นรู้ — พรแห่งทวยเทพ "${state.character.blessingOrPowerName}" ตื่นรู้แล้ว • เปิดเผยพรสวรรค์พิเศษ: ${talentRes.domainLabelThai} (${talentRes.gradeLabelThai})${starterStr}`;
            } else {
              // NO_BLESSING outcome (still reveals natural Talent Domain & Grade)
              state.character.awakened = false;
              state.character.awakeningStage = 'UNAWAKENED';
              state.character.powerUsageStatus = 'DORMANT';
              state.character.blessingId = undefined;
              state.character.powerDefinitionId = undefined;
              state.character.blessingOrPowerName = 'ไร้พรเทพ (พัฒนาด้วยทักษะและพรสวรรค์ตนเอง)';
              const talentRes = CharacterEngine.resolveAge12TalentDiscovery(
                state.character,
                state.seed || 1,
                false
              );
              state.character.talentDomain = talentRes.talentDomain;
              state.character.talentGrade = talentRes.talentGrade;
              state.character.blessingMilestoneState = {
                characterId: activeCharId,
                worldType: 'isekai',
                status: 'BLESSING_RESOLVED',
                resolvedAtWorldMonth: state.tick,
                resolvedAtAgeMonths: state.character.ageMonths,
                isekaiOutcome: 'NO_BLESSING',
                talentDomain: talentRes.talentDomain,
                talentGrade: talentRes.talentGrade,
                starterSkillIds: [],
              };
              state.blessingMilestonesByCharacterId[activeCharId] = {
                ...state.character.blessingMilestoneState,
              };
              awakeningLogText = `เข้าร่วมพิธีรับพรที่วิหารแห่งการตื่นรู้ — ไม่ได้รับตราพรเทพ แต่ค้นพบความถนัดธรรมชาติทางด้าน${talentRes.domainLabelThai} (${talentRes.gradeLabelThai})`;
            }
          } else {
            state.character.blessingEvaluated = true;
          }
        }
      }

      // Always keep Awakening & PowerDefinition state synchronized
      Phase87AwakeningAndSkillEngine.syncAndRepairAwakeningConsistency(state);

      // Step 2b: Phase 6, Phase 6.5, Phase 8.5 & Phase 9.5 State Validation & Monthly Focus Memory
      Phase6LifeEngine.ensurePhase6State(state);
      ContextualRealismEngine.ensurePhase65State(state);
      Phase95EconomyEngine.ensurePhase95State(state, rng);
      Phase96PoliticsEngine.ensurePhase96State(state, rng);
      Phase99ProceduralNarrativeEngine.ensurePhase99State(state);
      Phase99ProceduralNarrativeEngine.updatePersonalMainStoryAndThreads(state, rng);
      AdaptiveLifeEngine.recordMonthlyFocusAndActivity(state);

      if (awakeningLogText && state.lifePathMemory) {
        const pvm = AdaptiveLifeEngine.buildPowerStatusViewModel(state);
        state.lifePathMemory.powerHistory.unshift({
          id: `ph_awk_${state.tick}`,
          tick: state.tick,
          ageYears,
          ageMonths: state.character.ageMonths,
          title: state.character.world === 'isekai' ? 'พิธีศิลาดาราประเมินพลังอายุ 12 ปี' : 'เหตุการณ์เกตแรกและการประเมินการตื่นพลัง',
          detail: awakeningLogText,
          newStatus: pvm.statusCode,
        });
      }

      const nowMs = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
      const tFocusStart = nowMs();

      // Step 3 & Step 4: คำนวณ Focus ของผู้เล่น & อัปเดตค่าสถานะ
      const focusResult = CharacterEngine.applyMonthlyFocusGrowth(
        state.character,
        state.currentFocus,
        rng
      );
      const focusDef =
        MONTHLY_FOCUS_DEFINITIONS.find((f) => f.id === focusResult.appliedFocus) ||
        MONTHLY_FOCUS_DEFINITIONS[0];

      // Step 4b: Phase 6 Education Progress & Hotfix 10.5.1 Automatic Childhood Routine + Development Memory
      const eduResult = Phase6LifeEngine.processMonthlyEducation(state, rng);
      const childhoodRoutineRes =
        Phase1051ChildhoodEventDirector.processMonthlyChildhoodRoutineAndMemory(state, rng);

      // Step 5: อัปเดต Career, Skill Progression, Personal Economy, Business, Assets, Debts, Household & Life Goals
      const careerResult = CareerEngine.processMonthlyCareer(state);
      RPGProgressionEngine.processMonthlySkillTraining(state);
      const p87SkillRes = Phase87AwakeningAndSkillEngine.processMonthlySkillTrainingAndSummons(state);
      const p98aExpRes = Phase98APowerEvolutionEngine.recordMonthlyExperience(state);
      const tEconStart = nowMs();
      const focusAndCareerMs = tEconStart - tFocusStart;

      const econResult = Phase6LifeEngine.processMonthlyPersonalEconomy(
        state,
        rng,
        careerResult.salaryEarned,
        careerResult.workBonusEarned
      );
      const p95EconRes = Phase95EconomyEngine.processMonthlyPhase95Economy(state, rng);
      Phase10NextGenEngine.applyDifficultyProfileToMonthlyTick(state);

      // Phase 3 Section 4.4: Rare Second Awakening check during life crisis / breakthrough
      let secondAwakeningLog: string | null = null;
      if (RPGProgressionEngine.canTriggerSecondAwakening(state).eligible && rng.chance(0.08)) {
        const secRes = RPGProgressionEngine.executeSecondAwakening(state);
        if (secRes.triggered) {
          secondAwakeningLog = secRes.summary;
        }
      }
      const tNpcStart = nowMs();
      const economyMs = tNpcStart - tEconStart;

      // Step 6: จำลองชีวิต NPC & Children / Family Growth & Phase 8.7 NPC Skill Simulation & Phase 9.4 Social/Story
      const npcLogs = NPCSimulationEngine.simulateMonthlyNPCLives(state, rng);
      Phase87AwakeningAndSkillEngine.ensureAndSimulateNpcSkills(state, true);
      const p98cNpcPowerRes = Phase98CNpcPowerAndTeachingEngine.simulateMonthlyNpcPowerEvolution(state, rng);
      const p98dLegacyRes = Phase98DLegacyAndSchoolEngine.simulateMonthlySchoolsAndLegacy(state, rng);
      const familyLogs = Phase6LifeEngine.processMonthlyChildrenAndFamilyGrowth(state, rng);
      const p94SocialRes = Phase94RelationshipStoryEngine.processMonthlyPhase94SocialSimulation(state, rng);
      const p97BDynastyRes = Phase97BDynastyEngine.applyMonthlyDynastyTick(state);
      const p97DMentorLogs = Phase97DKnowledgeEngine.processMonthlyMentorships(state);
      CharacterEngine.clampStats(
        state.character.stats,
        ageYears,
        state.character.awakened,
        CharacterEngine.getEffectivePotentialCap(state.character)
      );
      const tWorldStart = nowMs();
      const npcSimMs = tWorldStart - tNpcStart;

      // Step 7: จำลองสถานะโลก, Factions, Crisis Progression, Mission/Adventure Progression, Organizations และ Main Story Director
      const worldNews = WorldSimulationEngine.simulateMonthlyWorld(state, rng);
      const p92MissionRes = Phase92AdventureEngine.processMonthlyMissionTick(state, rng);
      const p93OrgRes = Phase93OrganizationEngine.processMonthlyOrganizations(state, rng);
      const p96PolRes = Phase96PoliticsEngine.processMonthlyPhase96Politics(state, rng);
      const p97EEraLogs = Phase97EGenerationalStoryEngine.processMonthlyHistoricalWorldShifts(state);
      const tNarrativeStart = nowMs();
      const worldAndOrgMs = tNarrativeStart - tWorldStart;

      // Step 8: ประมวลผล Story Flags, Open Story Threads และ Scheduled Events (True Butterfly Effect)
      ContextualRealismEngine.processOpenStoryThreads(state, rng);
      const butterflyRes = ButterflyEffectEngine.processDueConsequences(state);

      // Phase 5 Step 7b: Main Story Condition Evaluation & Autonomous Story Progress
      const storyDirectorRes = MainStoryDirector.evaluateMonthlyStoryProgression(state, rng);

      // Phase 10 Section 31: Recovery Story Chains evaluation
      const recoveryChainEventId = Phase10NextGenEngine.evaluateAndAdvanceRecoveryChains(
        state,
        rng
      );

      // Step 9 & Step 10: เลือกเหตุการณ์ที่เกิดขึ้นได้ (Priority: Mandatory Age 12/15 -> Scheduled Butterfly -> Recovery Chain -> Interactive Main Story Node -> General Life Event -> Rank Exam)
      let selectedEvent = EventEngine.selectMonthlyEvent(
        state,
        rng,
        butterflyRes.forcedEventId || recoveryChainEventId || storyDirectorRes.interactiveStoryNodeId,
        butterflyRes.forcedActorBindings,
        butterflyRes.forcedTargetNpcId
      );
      const narrativeAndEventMs = nowMs() - tNarrativeStart;

      if (
        !selectedEvent &&
        storyDirectorRes.interactiveStoryNodeId &&
        state.character.ageMonths >= 144 &&
        !(ageYears === 12 && ageMonths === 0) &&
        !(ageYears === 15 && ageMonths === 0)
      ) {
        selectedEvent = MainStoryDirector.instantiateStoryNodeEvent(
          state,
          storyDirectorRes.interactiveStoryNodeId
        );
      }

      // Phase 9.7E: Multi-Generation Story Chains & Ancestor Consequence Echo Popup Events
      if (!selectedEvent && state.character.ageMonths >= 180) {
        selectedEvent = Phase97EGenerationalStoryEngine.tryBuildMonthlyGenerationalEvent(state);
      }

      // Phase 3 Section 5.4: Trigger Rank Evaluation Popup Event if player is eligible for Rank Promotion Exam
      if (!selectedEvent && state.character.ageMonths >= 180 && state.tick % 3 === 0) {
        const rankPopup = RPGProgressionEngine.buildRankEvaluationPopupEvent(state, rng);
        if (rankPopup) {
          selectedEvent = rankPopup;
        }
      }

      if (selectedEvent && state.lastTriggeredEventId === selectedEvent.eventId) {
        selectedEvent = null;
      }

      state.pendingEvent = selectedEvent;
      // Phase 9.2.1 Section 24: Revalidate Pending Event before display
      if (state.pendingEvent) {
        const reval = ContextualRealismEngine.revalidatePendingEvent(state);
        if (!reval.valid) {
          selectedEvent = null;
          state.pendingEvent = null;
        } else {
          state.lastTriggeredEventId = state.pendingEvent.eventId;
          Phase92AdventureEngine.syncPendingEventMissionContext(state);
        }
      }

      // Authoritative Playback State Transition & Tick Continuation Checkpoint if Choice Event appeared
      if (state.pendingEvent !== null) {
        const wasRunning = state.playbackMode === 'RUNNING' || state.wasAutoRunning;
        Phase10NextGenEngine.transitionAutoPlayStatus(state, 'PAUSED_BY_CHOICE');
        Phase10NextGenEngine.createTickContinuationCheckpoint(
          state,
          state.pendingEvent.eventId,
          [
            'VALIDATE_SESSION_AND_LOCK',
            'INCREMENT_WORLD_MONTH',
            'UPDATE_CHARACTER_AGE',
            'PROCESS_HEALTH_AND_INJURY',
            'EXECUTE_MONTHLY_FOCUS',
            'PROCESS_EDUCATION_CAREER_INCOME',
            'PROCESS_HOUSEHOLD_AND_LIVING_COSTS',
            'PROCESS_BUSINESS_ORG_ECONOMY',
            'SIMULATE_NPC_AND_RELATIONSHIPS',
            'SIMULATE_WORLD_POLITICS_AND_GATES',
            'EVALUATE_SCHEDULED_CONSEQUENCES',
            'EVALUATE_RECOVERY_CHAINS',
            'SELECT_OR_RESUME_MONTHLY_EVENT'
          ],
          ['APPEND_LIFE_LOG_AND_SYNC_CANONICAL', 'COMPACT_AND_COMMIT_TICK'],
          wasRunning
        );
      }

      // Step 11: บันทึก Life Log ทุกเดือน (กระชับสำหรับเดือนทั่วไป และโดดเด่นสำหรับเหตุการณ์สำคัญ)
      const focusNarrative =
        childhoodRoutineRes.routineSummaryTh ||
        getMonthlyFocusNarrative(state, focusDef, focusResult.summary);
      const detailParts: string[] = [focusNarrative];
      const impactList: string[] = [focusResult.summary];
      if (childhoodRoutineRes.memoryNoteTh) {
        impactList.push(`ความทรงจำวัยเด็ก: ${childhoodRoutineRes.memoryNoteTh}`);
      }

      if (p92MissionRes.missionLog) {
        detailParts.push(p92MissionRes.missionLog);
        impactList.push('ความคืบหน้าภารกิจ');
      }
      if (p92MissionRes.guildInterceptLog) {
        detailParts.push(p92MissionRes.guildInterceptLog);
        impactList.push('ปฏิบัติการกิลด์');
      }
      for (const orgLog of p93OrgRes.summaryLogs.slice(0, 3)) {
        detailParts.push(`[องค์กร] ${orgLog}`);
        impactList.push(orgLog);
      }
      for (const achTitle of p97BDynastyRes.unlockedAchievements.slice(0, 2)) {
        detailParts.push(`[พงศาวดารตระกูล] บันทึกความสำเร็จประวัติศาสตร์ใหม่: ${achTitle}`);
        impactList.push(`ความสำเร็จตระกูล: ${achTitle}`);
      }

      // Phase 10.2 Section 5: Age 0–2 (0–35 months) Automatic Family / Development Milestones in Life Log
      if (state.character.ageMonths <= 35) {
        const infantMilestones: Record<number, string> = {
          6: 'พัฒนาการวัยทารก: เริ่มจดจำเสียงและใบหน้าของผู้ปกครองในครอบครัว',
          12: 'พัฒนาการวัย 1 ปี: เริ่มก้าวเดินก้าวแรกและเปล่งเสียงคำแรกท่ามกลางความอบอุ่นของครอบครัว',
          18: 'พัฒนาการวัยทารก: เริ่มสำรวจสิ่งรอบตัวในบ้านและเล่นของเล่นชิ้นแรก',
          24: 'พัฒนาการวัย 2 ปี: เริ่มพูดเป็นประโยคสั้นๆ และฟังนิทานก่อนนอนจากผู้ปกครอง',
          30: 'พัฒนาการวัยเยาว์: เริ่มแสดงความอยากรู้อยากเห็นและเลียนแบบกิจวัตรของคนในบ้าน',
          35: 'พัฒนาการวัยเยาว์: เตรียมพร้อมก้าวสู่วัยเด็กเล็กและเริ่มออกไปวิ่งเล่นรอบบ้าน'
        };
        const infantNote = infantMilestones[state.character.ageMonths];
        if (infantNote) {
          detailParts.push(infantNote);
          impactList.push(infantNote);
          state.character.stats.mood = Math.min(100, state.character.stats.mood + 2);
        }
      }

      // Phase 10.1.1 Section 21: Age 11 years 12th month (ageMonths === 143) anticipation log
      if (state.character.ageMonths === 143) {
        const anticipationNote =
          state.character.world === 'isekai'
            ? 'ครอบครัวเริ่มพูดถึงพิธีรับพรที่จะมาถึงในปีหน้า'
            : 'ครอบครัวและโรงเรียนเริ่มพูดถึงการตรวจประเมินสมรรถภาพและคลื่นพลังงานในปีหน้า';
        detailParts.push(anticipationNote);
        impactList.push(anticipationNote);
      }

      // Phase 10.2 Section 21: Honest Rank Progression Feedback in Life Log
      if (state.character.ageMonths >= 180 && state.tick % 6 === 0) {
        const rankFeedback = RPGProgressionEngine.getRankProgressFeedbackLine(state);
        if (rankFeedback) {
          detailParts.push(rankFeedback);
          impactList.push(rankFeedback);
        }
      }

      if (awakeningLogText) {
        detailParts.push(awakeningLogText);
        impactList.push(awakeningLogText);
      }
      if (p87SkillRes.trainingLog) {
        detailParts.push(p87SkillRes.trainingLog);
        impactList.push(p87SkillRes.trainingLog);
      }
      if (p87SkillRes.evolvedLog) {
        detailParts.push(p87SkillRes.evolvedLog);
        impactList.push(p87SkillRes.evolvedLog);
      }
      if (secondAwakeningLog) {
        detailParts.push(secondAwakeningLog);
        impactList.push('Second Awakening!');
      }
      if (careerResult.salaryEarned > 0) {
        const bonusTxt =
          careerResult.workBonusEarned > 0 ? ` (+โบนัส ${careerResult.workBonusEarned})` : '';
        detailParts.push(`รายได้ +${careerResult.salaryEarned}${bonusTxt} 🪙`);
        impactList.push(
          `MONEY +${careerResult.salaryEarned + careerResult.workBonusEarned}`
        );
      }
      if (careerResult.promotedTo) {
        detailParts.push(`เลื่อนตำแหน่งเป็น "${careerResult.promotedTo}"!`);
        impactList.push(`ตำแหน่งใหม่: ${careerResult.promotedTo}`);
      }
      for (const eLog of eduResult.logs) {
        detailParts.push(eLog);
        impactList.push(eLog);
      }
      for (const ecLog of econResult.logs) {
        detailParts.push(ecLog);
        impactList.push(ecLog);
      }
      for (const p95Log of p95EconRes.logs.slice(0, 3)) {
        detailParts.push(`[เศรษฐกิจ] ${p95Log}`);
        impactList.push(p95Log);
      }
      for (const fLog of familyLogs) {
        detailParts.push(fLog);
        impactList.push(fLog);
      }
      for (const mLog of p97DMentorLogs) {
        detailParts.push(mLog);
        impactList.push(mLog);
      }
      for (const nLog of npcLogs) {
        detailParts.push(nLog);
        impactList.push(nLog);
      }
      for (const s94Log of p94SocialRes.logs) {
        detailParts.push(s94Log);
        impactList.push(s94Log);
      }
      for (const bLog of butterflyRes.triggeredSummaries) {
        detailParts.push(`[ผลพวงอดีต] ${bLog}`);
        impactList.push(`ผลพวงอดีต: ${bLog}`);
      }
      for (const p96Log of p96PolRes.logs.slice(0, 3)) {
        detailParts.push(`[การเมืองโลก] ${p96Log}`);
        impactList.push(p96Log);
      }
      for (const eraLog of p97EEraLogs) {
        detailParts.push(eraLog);
        impactList.push(eraLog);
      }
      for (const sLog of storyDirectorRes.autonomousLogs) {
        detailParts.push(sLog);
        impactList.push(sLog);
      }
      if (p98aExpRes.logLine) {
        detailParts.push(p98aExpRes.logLine);
        impactList.push(p98aExpRes.logLine);
      }
      for (const npcPwrLog of p98cNpcPowerRes.logs.slice(0, 2)) {
        detailParts.push(npcPwrLog);
        impactList.push(npcPwrLog);
      }
      for (const schLog of p98dLegacyRes.logs.slice(0, 2)) {
        detailParts.push(schLog);
        impactList.push(schLog);
      }

      const isMajor =
        Boolean(awakeningLogText) ||
        Boolean(secondAwakeningLog) ||
        Boolean(careerResult.promotedTo) ||
        eduResult.logs.length > 0 ||
        econResult.logs.length > 0 ||
        p95EconRes.logs.length > 0 ||
        p96PolRes.logs.length > 0 ||
        familyLogs.length > 0 ||
        butterflyRes.triggeredSummaries.length > 0 ||
        storyDirectorRes.autonomousLogs.length > 0 ||
        p93OrgRes.summaryLogs.length > 0 ||
        (ageMonths === 0 && (ageYears === 12 || ageYears === 15 || ageYears % 10 === 0));

      const monthlyLogId = `log_${state.tick}`;
      if (!state.lifeLog.some((l) => l.id === monthlyLogId)) {
        state.lifeLog.unshift({
          id: monthlyLogId,
          tick: state.tick,
          ageYears,
          ageMonths,
          category: careerResult.promotedTo
            ? 'career'
            : npcLogs.length > 0
            ? 'relationship'
            : ageMonths === 0
            ? 'milestone'
            : 'focus',
          eventTypeTag: careerResult.promotedTo
            ? 'เลื่อนตำแหน่งอาชีพ'
            : butterflyRes.triggeredSummaries.length > 0
            ? 'ผลพวงแห่งโชคชะตา'
            : ageMonths === 0
            ? `ครบรอบอายุ ${ageYears} ปี`
            : focusDef.name,
          title:
            careerResult.promotedTo
              ? `เลื่อนตำแหน่งสายอาชีพ: ${careerResult.promotedTo}`
              : ageMonths === 0
              ? `ก้าวสู่วัย ${ageYears} ปีบริบูรณ์`
              : `${focusDef.name}`,
          detail: detailParts.join(' · '),
          outcomeText: focusNarrative,
          impactList,
          isMajor
        });
      }

      if (worldNews) {
        const worldLogId = `log_world_${state.tick}`;
        if (!state.lifeLog.some((l) => l.id === worldLogId)) {
          state.lifeLog.unshift({
            id: worldLogId,
            tick: state.tick,
            ageYears,
            ageMonths,
            category: worldNews.category === 'npc' ? 'npc' : 'world',
            newsFilterCategory: worldNews.newsFilterCategory || 'World Events',
            eventTypeTag:
              worldNews.newsFilterCategory === 'NPC'
                ? 'ข่าวบุคคล/คู่แข่ง'
                : worldNews.newsFilterCategory === 'Guild'
                ? 'ข่าวกิลด์/ภาคี'
                : worldNews.newsFilterCategory === 'Kingdom'
                ? 'ข่าวอาณาจักร'
                : worldNews.newsFilterCategory === 'Gate'
                ? 'ข่าวเกต/ดันเจี้ยน'
                : 'ข่าวความเคลื่อนไหวโลก',
            title: `${worldNews.headline}`,
            detail: worldNews.impactSummary,
            outcomeText: worldNews.impactSummary,
            impactList: [worldNews.headline],
            isMajor: worldNews.category === 'catastrophe' || worldNews.category === 'butterfly'
          });
        }
      }

      // Phase 9.7F: Milestone-preserving Life Log compaction & annual 500-year memory maintenance
      if (state.lifeLog.length > 1200) {
        Phase97FSaveAndPerformanceEngine.compactLifeLog(state, false);
      }
      if (state.tick > 0 && state.tick % 12 === 0) {
        Phase97FSaveAndPerformanceEngine.runAnnualMaintenance(state);
      }

      if (
        Boolean(awakeningLogText) ||
        Boolean(secondAwakeningLog) ||
        Boolean(careerResult.promotedTo) ||
        (ageMonths === 0 && (ageYears === 12 || ageYears === 15 || ageYears === 18 || ageYears === 30))
      ) {
        const chapterTitle = careerResult.promotedTo
          ? `ก้าวหน้าสู่อาชีพ ${careerResult.promotedTo}`
          : awakeningLogText
          ? `จุดเปลี่ยนแห่งการตื่นรู้พลังวัย ${ageYears} ปี`
          : `ก้าวสู่วัย ${ageYears} ปีบริบูรณ์`;
        Phase99ProceduralNarrativeEngine.updateDynamicLifeChapters(
          state,
          `milestone_${state.tick}`,
          chapterTitle,
          awakeningLogText || careerResult.promotedTo || undefined
        );
      }

      // Step 12: ตรวจสอบความตาย (Phase 9.7A: Idempotent Death Resolution & Monthly Completion Tracking)
      const diedThisTick = DeathEngine.checkMortality(state, rng);
      if (diedThisTick) {
        Phase99ProceduralNarrativeEngine.updateDynamicLifeChapters(
          state,
          `death_${state.tick}`,
          `บทสรุปวาระสุดท้ายของชีวิต (${TimeEngine.formatLifeAge(state.character.ageMonths)})`,
          state.character.deathCause || 'สิ้นสุดการเดินทางของชีวิต'
        );
        state.lifeLog.unshift({
          id: `log_death_${state.tick}`,
          tick: state.tick,
          ageYears,
          ageMonths,
          category: 'milestone',
          eventTypeTag: 'วาระสุดท้ายของชีวิต',
          title: `วาระสุดท้ายของชีวิต (${TimeEngine.formatLifeAge(state.character.ageMonths)})`,
          detail: state.character.deathCause || 'สิ้นสุดการเดินทางของชีวิต',
          outcomeText: state.character.deathCause || 'สิ้นสุดการเดินทางของชีวิต',
          impactList: ['สิ้นสุดอายุขัย'],
          isMajor: true
        });
        Phase97GenerationalEngine.resolveDeathOnce(state);
        Phase10NextGenEngine.transitionAutoPlayStatus(state, 'ENDED');
      } else {
        state.lastTickCompletion = {
          worldMonth: state.tick,
          fullyCompleted: state.pendingEvent === null
        };
      }

      // Sync canonical GameState & record tick duration telemetry
      Phase10NextGenEngine.syncCanonicalGameState(state, { preferMoneyFrom: 'stats' });
      const tickEndMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const totalTickMs = tickEndMs - tickStartMs;
      Phase10NextGenEngine.recordTickDuration(state, totalTickMs);
      const p103 = Phase103PerformanceEngine.ensurePhase103State(state);
      p103.stageTimingsMs = {
        focusAndCareerMs: Number(focusAndCareerMs.toFixed(3)),
        economyMs: Number(economyMs.toFixed(3)),
        npcSimMs: Number(npcSimMs.toFixed(3)),
        worldAndOrgMs: Number(worldAndOrgMs.toFixed(3)),
        narrativeAndEventMs: Number(narrativeAndEventMs.toFixed(3)),
        totalTickMs: Number(totalTickMs.toFixed(3)),
      };
      Phase103PerformanceEngine.bumpStateRevision(state);

      // Update RNG state snapshot
      state.rngState = rng.getState();

      // Step 13: Auto Save (Immediate on choice event, death, or annual boundary to prevent localStorage lag at x10)
      if (
        onAutoSave &&
        (selectedEvent !== null ||
          diedThisTick ||
          state.tick % 12 === 0 ||
          state.speedMultiplier <= 2)
      ) {
        onAutoSave(state);
      }

      return {
        advanced: true,
        hasNewPendingEvent: state.pendingEvent !== null,
        diedThisTick
      };
    } finally {
      TimeEngine.unlockTick();
    }
  }
}
