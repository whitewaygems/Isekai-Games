import { assertReadableRuntime } from '../engine2/core/Engine3';
import {
  BusinessStrategyType,
  CommitmentAgreementType,
  CustomSkillCreationAttemptResult,
  CustomSkillCreationDraft,
  CustomSkillValidationResult,
  DelegationTaskType,
  DeveloperErrorReport,
  DiplomaticActionType,
  DynastyFamilyTreeView,
  EstatePreviewSummary,
  FamilyArchiveCategory,
  FamilyTreeValidationReport,
  GameState,
  Gender,
  InvestmentHoldingRecord,
  LifestyleTier,
  MentorshipDiscipline,
  MilestonePresentationPayload,
  MonthlyFocusType,
  OrganizationBudgetAllocation,
  OrganizationGovernanceModel,
  OrganizationPolicyId,
  OrganizationType,
  PartyRoleType,
  Phase97DKnowledgeOverview,
  Phase97EGenerationalOverview,
  Phase98BCustomSkillOverview,
  Phase98CWorldPowerOverview,
  Phase98DLegacyOverview,
  PlaybackMode,
  PoliticalStrategicDirection,
  PowerBreakthroughAttemptResult,
  PowerEvolutionDefinition,
  PowerEvolutionEligibilityResult,
  PowerSchoolActionResult,
  PowerSchoolType,
  RankTier,
  SeparatedPowerProfileSnapshot,
  NarrativeContextSnapshot,
  SkillFusionEligibilityView,
  SocialInteractionActionType,
  SpeedMultiplier,
  SuccessorCandidate,
  SuccessorTransferResult,
  TeachingActionResult,
  TeachingEligibilityResult,
  TechniqueManualActionResult,
  TechniqueManualStorageScope,
  TreatyType,
  WillDistributionMode,
  WorldType,
  ContentCoverageMatrixReport,
  ContentValidationReport,
  DifficultyBalanceProfile,
  GameDifficultyMode,
  Phase10DiagnosticsReport,
  TutorialGuideStep,
  TutorialProgressState
} from '../types/game';
import { SeededRNG } from '../utils/rng';
import {
  MONTHLY_FOCUS_DEFINITIONS,
  RISK_LEVEL_LABELS,
  getRankIndex
} from '../data/common';
import { ISEKAI_DUNGEONS, ISEKAI_SHOP_EQUIPMENT } from '../data/isekai';
import { HUNTER_GATES, HUNTER_SHOP_EQUIPMENT } from '../data/hunter';
import { CharacterEngine } from './CharacterEngine';
import { TimeEngine } from './TimeEngine';
import { WorldSimulationEngine } from './WorldSimulationEngine';
import { RelationshipEngine } from './RelationshipEngine';
import { MonthlyDirector3 } from './MonthlyDirector3';
import { ConsequenceEngine } from './ConsequenceEngine';
import { RPGProgressionEngine } from './RPGProgressionEngine';
import { CombatResolutionEngine } from './CombatResolutionEngine';
import { CareerEngine } from './CareerEngine';
import { DeathEngine } from './DeathEngine';
import { MainStoryDirector } from './MainStoryDirector';
import { Phase6LifeEngine } from './Phase6LifeEngine';
import { ContextualRealismEngine } from './ContextualRealismEngine';
import { Phase7ContentEngine } from './Phase7ContentEngine';
import { PreviousLifeEngine } from './PreviousLifeEngine';
import { AdaptiveLifeEngine } from './AdaptiveLifeEngine';
import { WorldGenesisEngine } from './WorldGenesisEngine';
import { Phase87AwakeningAndSkillEngine } from './Phase87AwakeningAndSkillEngine';
import { Phase91EventIntelligenceEngine } from './Phase91EventIntelligenceEngine';
import { Phase92AdventureEngine } from './Phase92AdventureEngine';
import { Phase93OrganizationEngine } from './Phase93OrganizationEngine';
import { Phase94RelationshipStoryEngine } from './Phase94RelationshipStoryEngine';
import { Phase95EconomyEngine } from './Phase95EconomyEngine';
import { Phase96PoliticsEngine } from './Phase96PoliticsEngine';
import { Phase97GenerationalEngine } from './Phase97GenerationalEngine';
import { Phase97BDynastyEngine } from './Phase97BDynastyEngine';
import { Phase97CInheritanceEngine } from './Phase97CInheritanceEngine';
import { Phase97DKnowledgeEngine } from './Phase97DKnowledgeEngine';
import { Phase97EGenerationalStoryEngine } from './Phase97EGenerationalStoryEngine';
import { Phase97FSaveAndPerformanceEngine } from './Phase97FSaveAndPerformanceEngine';
import { Phase98APowerEvolutionEngine } from './Phase98APowerEvolutionEngine';
import { Phase98BCustomSkillEngine } from './Phase98BCustomSkillEngine';
import { Phase98CNpcPowerAndTeachingEngine } from './Phase98CNpcPowerAndTeachingEngine';
import { Phase98DLegacyAndSchoolEngine } from './Phase98DLegacyAndSchoolEngine';
import {
  Phase99ProceduralNarrativeEngine,
  StoryJournalViewModel
} from './Phase99ProceduralNarrativeEngine';
import { Phase10NextGenEngine } from './Phase10NextGenEngine';
import { Phase104ReleaseCandidateEngine } from './Phase104ReleaseCandidateEngine';
import { Phase1051ChildhoodEventDirector } from './Phase1051ChildhoodEventDirector';
import { SimulationKernel3 } from '../engine2/core/SimulationKernel';
import { NarrativeEngine3 } from '../engine2/narrative/NarrativeEngine3';
import { GameDirector3 } from '../engine2/narrative/GameDirector2';
import { NpcSocialAndInitiativeEngine } from '../engine2/cognition/NpcSocialAndInitiativeEngine';
import {
  CommandResult,
  DynamicStoryJournalReadModel,
  Engine2DiagnosticsSnapshot,
  EngineCommand,
  LifeChapterRecord2,
  MultiActorProposalRecord,
  NarrativeCompilerReport,
  NpcCognitionDebugSnapshot,
  NpcObservableProfileView,
  SimulationReadModel,
  SocialProfileReadModel2,
  StoryAuthoringPreviewResult,
  WorldAndSocietyReadModel2
} from '../engine2/types';
import { SocietyContentValidationReport2 } from '../engine2/packs/SocietyContentPack';
import { getEventById } from '../data/events';
import { BALANCE_CONFIG_VERSION } from '../data/balanceConfig';

const SAVE_STORAGE_KEY = 'oltw_active_save_v1';
const MANUAL_SAVE_STORAGE_KEY = 'oltw_manual_save_v1';
const BACKUP_SAVE_STORAGE_KEY = 'oltw_backup_save_v1';
export const GAME_SAVE_VERSION = '9.7.0';

export class GameEngine {
  private state: GameState;
  private static lifeEntropyCounter = 0;
  private rng: SeededRNG;
  private kernel!: SimulationKernel3;
  private isResolvingChoice = false;
  private lastSafeSnapshot: GameState | null = null;
  private lastSafeRngState: number = 0;

  public static generateUniqueId(prefix: string): string {
    GameEngine.lifeEntropyCounter += 1;
    const randHex = Math.floor(Math.random() * 0xffffff)
      .toString(16)
      .padStart(6, '0');
    return `${prefix}_${Date.now()}_${GameEngine.lifeEntropyCounter}_${randHex}`;
  }

  constructor(initialState?: GameState) {
    if (initialState && GameEngine.validateSaveData(initialState)) {
      this.state = GameEngine.migrateSaveData(structuredClone(initialState));
      this.rng = new SeededRNG(this.state.seed);
      this.rng.setState(this.state.rngState);
    } else {
      // Phase 9.3.1: NEVER silently load legacy localStorage keys or write a phantom save on startup.
      // Single Source of Truth for persistent storage is Phase88SaveAndSettingsEngine.
      this.state = this.createNewLifeState('isekai');
      this.state.status = 'TITLE';
      this.state.playbackMode = 'MANUAL';
      this.state.wasAutoRunning = false;
      this.rng = new SeededRNG(this.state.seed);
      this.rng.setState(this.state.rngState);
    }
    this.kernel = this.createSimulationKernel();
  }

  private createSimulationKernel(): SimulationKernel3 {
    return new SimulationKernel3({
      createNewLifeState: (params) =>
        this.createNewLifeState(
          params.worldType,
          params.seed,
          params.customName,
          params.preferredGender
        ),
      getState: () => this.state,
      setState: (next) => {
        this.state = next;
        this.rng = new SeededRNG(this.state.seed);
        this.rng.setState(this.state.rngState);
      },
      getRng: () => this.rng,
      setMonthlyFocus: (focus) => this.setMonthlyFocus(focus),
      selectEventChoice: (choiceId) => this.applyEventChoice(choiceId),
      continueAfterChoiceOutcome: () => this.continueAfterChoiceOutcome(),
      setSpeedMultiplier: (speed) => this.setSpeedMultiplier(speed),
      toggleUserAutoPlay: () => this.toggleUserAutoPlay(),
      transferToSuccessor: (successorNpcId) => {
        const res = this.applySuccessorTransfer(successorNpcId);
        return {
          ...res,
          message: res.error || (res.success ? 'โอนย้ายผู้สืบทอดเรียบร้อย' : 'ไม่สามารถโอนย้ายได้'),
          generationNumber: res.generationNumber
        };
      }
    });
  }

  public getKernel(): SimulationKernel3 {
    return this.kernel;
  }

  public dispatchCommand<TPayload = Record<string, unknown>, TData = Record<string, unknown>>(
    command: EngineCommand<TPayload>
  ): CommandResult<TData> {
    return this.kernel.dispatchCommand<TPayload, TData>(command);
  }

  public getReadModel(): SimulationReadModel {
    return this.kernel.getReadModel();
  }

  public getEngine2Diagnostics(): Engine2DiagnosticsSnapshot {
    return this.kernel.getDiagnostics();
  }

  public getObservableNpcProfile(npcId: string): NpcObservableProfileView | null {
    return this.kernel.getObservableNpcProfile(npcId);
  }

  public getNpcCognitionDebugSnapshot(npcId: string): NpcCognitionDebugSnapshot | null {
    return this.kernel.getNpcCognitionDebugSnapshot(npcId);
  }

  public respondToNpcInitiative(
    initiativeId: string,
    decision: 'ACCEPT' | 'REJECT'
  ): { resolved: boolean; summaryTh: string; replanned?: boolean } {
    return this.kernel.respondToNpcInitiative(initiativeId, decision);
  }

  public proposeMultiActorCollaboration(params: {
    proposerId: string;
    targetNpcId: string;
    proposalType: MultiActorProposalRecord['proposalType'];
    titleTh: string;
    proposerMoneyCost: number;
    targetMoneyCost: number;
    resourceKey?: string;
  }): { proposal: MultiActorProposalRecord; accepted: boolean; reasonTh: string } {
    return this.kernel.proposeMultiActorCollaboration(params);
  }

  public getDynamicStoryJournal(): DynamicStoryJournalReadModel {
    return this.kernel.getDynamicStoryJournal();
  }

  public getLifeChapters2(): LifeChapterRecord2[] {
    return this.kernel.getLifeChapters2();
  }

  public previewStoryAuthoring(contextOverrides?: {
    ageMonths?: number;
    worldType?: 'isekai' | 'hunter';
    firstGateOpened?: boolean;
    money?: number;
    intelligence?: number;
    focus?: GameState['currentFocus'];
  }): StoryAuthoringPreviewResult {
    return this.kernel.previewStoryAuthoring(contextOverrides);
  }

  public respondToOpportunity(
    opportunityId: string,
    decision: 'ACCEPT' | 'DECLINE'
  ): { success: boolean; reasonTh: string; opportunity?: unknown } {
    return this.kernel.respondToOpportunity(opportunityId, decision);
  }

  public validateNarrativeContent(): NarrativeCompilerReport {
    return this.kernel.validateNarrativeContent();
  }

  public getWorldAndSocietyReadModel(): WorldAndSocietyReadModel2 {
    return this.kernel.getWorldAndSocietyReadModel();
  }

  public getSocialProfileReadModel(): SocialProfileReadModel2 {
    return this.kernel.getSocialProfileReadModel();
  }

  public validateSocietyContent(): SocietyContentValidationReport2 {
    return this.kernel.validateSocietyContent();
  }

  public getPowerExplorerReadModel() {
    return this.kernel.getPowerExplorerReadModel();
  }

  public getPowerDiagnosticsReport() {
    return this.kernel.getPowerDiagnosticsReport();
  }

  public validatePowerContent() {
    return this.kernel.validatePowerContent();
  }

  public getCivilizationExplorerReadModel() {
    return this.kernel.getCivilizationExplorerReadModel();
  }

  public getCivilizationDiagnosticsReport() {
    return this.kernel.getCivilizationDiagnosticsReport();
  }

  public validateCivilizationContent() {
    return this.kernel.validateCivilizationContent();
  }

  public getGlobalEconomyDashboardReadModel() {
    return this.kernel.getGlobalEconomyDashboardReadModel();
  }

  public getGlobalEconomyDiagnosticsReport() {
    return this.kernel.getGlobalEconomyDiagnosticsReport();
  }

  public validateGlobalEconomyContent() {
    return this.kernel.validateGlobalEconomyContent();
  }

  public getRelationshipHubReadModel3() {
    return this.kernel.getRelationshipHubReadModel3();
  }

  public getRelationshipDiagnosticsReport3() {
    return this.kernel.getRelationshipDiagnosticsReport3();
  }

  public validateRelationshipContent3() {
    return this.kernel.validateRelationshipContent3();
  }

  public getDynastyHubReadModel3(treeQuery?: Parameters<SimulationKernel3['getDynastyHubReadModel3']>[0]) {
    return this.kernel.getDynastyHubReadModel3(treeQuery);
  }

  public getDynastyDiagnosticsReport3() {
    return this.kernel.getDynastyDiagnosticsReport3();
  }

  public getSuccessorPreviews3(deceasedCharacterId?: string) {
    return this.kernel.getSuccessorPreviews3(deceasedCharacterId);
  }

  public validateDynastyContent3() {
    return this.kernel.validateDynastyContent3();
  }

  public getPhase12ExtensionContract3() {
    return this.kernel.getPhase12ExtensionContract3();
  }

  public bindActiveSlot(slotId: 1 | 2 | 3): void {
    this.kernel.dispatchCommand({
      commandId: SimulationKernel3.makeCommandId('bind_slot'),
      worldId: this.state.worldId || this.state.world.worldId || 'world_main',
      actorId: this.state.character.characterId || this.state.activeCharacterId || 'player_gen_1',
      sessionId: this.state.sessionId || 'sess_ui',
      commandType: 'BindActiveSlot',
      payload: { slotId }
    });
  }

  public getState(): GameState {
    return this.state;
  }

  // A slot reopens on the life log. Menus from the previous session no longer
  // exist, but an unread choice, result or milestone must still block the clock.
  public loadSlotState(snapshot: GameState): GameState {
    const state = this.loadState(snapshot);
    const phase = Phase104ReleaseCandidateEngine.ensurePhase104State(state);
    const lock = phase.schedulerLockState!;
    lock.activePauseReasons = lock.activePauseReasons.filter(reason =>
      reason !== 'NAVIGATION' && reason !== 'SETTINGS' && reason !== 'SAVE_MANAGEMENT');
    lock.schedulerGeneration++;
    if (state.sessionId) lock.sessionId = state.sessionId;
    const interrupted = state.pendingEvent || state.lastOutcomeBanner || phase.activeMilestonePresentation;
    const checkpoint = state.phase10?.tickCheckpoint;
    const auto = interrupted && !state.isekaiPrologueActive &&
      (state.wasAutoRunning || (checkpoint?.worldMonth === state.tick && checkpoint.wasAutoRunningAtInterrupt));
    lock.previousPlaybackMode = lock.activePauseReasons.includes('USER_PAUSE')
      ? 'PAUSED_BY_USER' : auto ? 'RUNNING' : 'MANUAL';
    lock.previousAutoSpeed = state.speedMultiplier;
    state.wasAutoRunning = lock.previousPlaybackMode === 'RUNNING';
    Phase104ReleaseCandidateEngine.syncPlaybackModeWithPauseReasons(state);
    return state;
  }

  public loadState(nextState: GameState): GameState {
    const cloned = structuredClone(nextState);
    this.isResolvingChoice = false;
    this.state = GameEngine.migrateSaveData(cloned);
    this.rng = new SeededRNG(this.state.seed);
    this.rng.setState(this.state.rngState);
    this.lastSafeSnapshot = null;
    this.lastSafeRngState = this.rng.getState();
    this.kernel = this.createSimulationKernel();
    // Hotfix 11.3.1 Section 18: Restore and synchronize milestone pause lock on load/refresh
    Phase104ReleaseCandidateEngine.ensurePhase104State(this.state);
    if (
      this.state.phase104?.activeMilestonePresentation &&
      this.state.phase104.activeMilestonePresentation.acknowledgementStatus !== 'ACKNOWLEDGED'
    ) {
      Phase104ReleaseCandidateEngine.addSchedulerPauseReason(
        this.state,
        'MILESTONE_ACKNOWLEDGEMENT'
      );
    } else {
      Phase104ReleaseCandidateEngine.syncPlaybackModeWithPauseReasons(this.state);
    }
    return this.state;
  }

  /**
   * Phase 9.3.1: Completely disposes the active runtime session in memory without writing to storage.
   * Called when deleting the active slot or resetting all data so zero old NPCs/events/orgs remain in memory.
   */
  public resetToBlankTitleState(): GameState {
    this.isResolvingChoice = false;
    const blank = this.createNewLifeState('isekai');
    blank.status = 'TITLE';
    blank.playbackMode = 'MANUAL';
    blank.wasAutoRunning = false;
    blank.pendingEvent = null;
    blank.lastOutcomeBanner = null;
    blank.activeSlotId = undefined;
    blank.sessionId = undefined;
    blank.slotGeneration = undefined;
    blank.saveRevision = undefined;
    this.state = blank;
    this.kernel = this.createSimulationKernel();
    return this.state;
  }

  public getDeveloperErrorReports(): DeveloperErrorReport[] {
    return this.state.developerErrors || [];
  }

  public createNewLifeState(
    worldType: WorldType,
    customSeed?: number | string,
    customName?: string,
    preferredGender?: Gender
  ): GameState {
    GameEngine.lifeEntropyCounter += 1;
    const numericSeed =
      typeof customSeed === 'number'
        ? customSeed
        : typeof customSeed === 'string' && customSeed.trim().length > 0
        ? SeededRNG.hashString(customSeed.trim())
        : Math.abs(
            ((Date.now() % 2147483647) +
              GameEngine.lifeEntropyCounter * 7919 +
              Math.floor(Math.random() * 999983)) %
              2147483647
          ) || 100001;

    const lifeId = GameEngine.generateUniqueId('life');
    const worldId = GameEngine.generateUniqueId(`world_${worldType}`);
    const dynastyId = GameEngine.generateUniqueId(`dyn_${worldType}`);
    const sessionId = GameEngine.generateUniqueId('sess');
    const founderCharacterId = `char_founder_${numericSeed}`;

    this.isResolvingChoice = false;
    this.rng = new SeededRNG(numericSeed);
    const character = CharacterEngine.generateCharacter(
      this.rng,
      worldType,
      customName,
      preferredGender
    );
    character.characterId = founderCharacterId;
    character.birthWorldMonth = 0;
    character.generationNumber = 1;
    character.awakeningEvaluated = false;
    character.blessingEvaluated = false;
    character.adultTransitionResolved = false;

    const world = WorldSimulationEngine.createInitialWorldState(worldType);
    world.worldId = worldId;
    world.worldMonth = 0;

    const newState: GameState = {
      version: GAME_SAVE_VERSION,
      balanceVersion: BALANCE_CONFIG_VERSION,
      phase102Migrated: true,
      lifeId,
      worldId,
      dynastyId,
      activeCharacterId: founderCharacterId,
      worldMonth: 0,
      generationNumber: 1,
      sessionId,
      slotGeneration: 0,
      saveRevision: 0,
      seed: numericSeed,
      rngState: this.rng.getState(),
      tick: 0,
      status: 'PLAYING',
      currentFocus: 'rest',
      speedMultiplier: 1,
      playbackMode: 'MANUAL',
      wasAutoRunning: false,
      character,
      world,
      npcs: [],
      rivalIds: [],
      worldHistory: world.historicalEvents || [],
      pendingWorldEvents: [],
      storyFlags: {},
      storyMemory: {
        flags: {},
        majorLifeEvents: [],
        relationshipMemory: [],
        worldImpacts: [],
        eventHistory: [],
        completedChains: []
      },
      eventCooldowns: {},
      completedUniqueEvents: [],
      resolvedEventInstances: [],
      scheduledConsequences: [],
      butterflyLedger: [],
      pendingEvent: null,
      lastOutcomeBanner: null,
      lifeLog: [
        {
          id: 'log_birth_0',
          tick: 0,
          ageYears: 0,
          ageMonths: 0,
          category: 'milestone',
          eventTypeTag: 'ปฐมบทแห่งชีวิต',
          title: `ปฐมบทแห่งชีวิต: ${character.name}`,
          detail: `ถือกำเนิดในโลก ${
            worldType === 'isekai' ? 'Isekai (ราชอาณาจักรเอลโดรา)' : 'Hunter (มหานครนีโอ-แบงค็อก)'
          } · เผ่าพันธุ์: ${character.race} · ชาติกำเนิด: ${character.familyBackground} · พรสวรรค์แฝง: ${
            character.innateTalentName
          } [${character.rarity}]`,
          outcomeText: `ถือกำเนิดในฐานะ ${character.familyBackground} พร้อมพรสวรรค์ "${character.innateTalentName}" (${character.rarity})`,
          impactList: [
            `เผ่าพันธุ์: ${character.race}`,
            `ชนชั้น: ${character.socialClass}`,
            `พรสวรรค์: ${character.innateTalentName}`
          ],
          isMajor: true
        }
      ],
      dungeonReports: [],
      highestRankAchieved: 'NONE'
    };

    newState.npcs = RelationshipEngine.generateInitialFamilyAndPeers(newState, this.rng);
    newState.worldStory = MainStoryDirector.createInitialWorldStoryState(newState);

    // Phase 7.5: Generate Previous Life & Death Prologue for WORLD A: ISEKAI only
    if (worldType === 'isekai') {
      newState.previousLife = PreviousLifeEngine.generatePreviousLife(newState, this.rng);
      newState.isekaiPrologueActive = true;
      if (newState.previousLife && newState.lifeLog[0]) {
        newState.lifeLog[0].detail += ` · อดีตชาติ: ${newState.previousLife.occupation} (เสียชีวิตเมื่ออายุ ${newState.previousLife.ageAtDeathYears} ปี จาก${newState.previousLife.deathCause})`;
        newState.lifeLog[0].impactList = [
          ...(newState.lifeLog[0].impactList || []),
          `อดีตชาติ: ${newState.previousLife.occupation} (${newState.previousLife.ageAtDeathYears} ปี)`,
          `สาเหตุการกลับชาติมาเกิด: ${newState.previousLife.deathTitle}`
        ];
      }
    } else {
      newState.previousLife = null;
      newState.isekaiPrologueActive = false;
    }

    Phase6LifeEngine.ensurePhase6State(newState);
    ContextualRealismEngine.ensurePhase65State(newState);
    Phase7ContentEngine.ensurePhase7State(newState);
    AdaptiveLifeEngine.ensurePhase85State(newState);
    WorldGenesisEngine.runWorldGenesis(newState);
    Phase87AwakeningAndSkillEngine.syncAndRepairAwakeningConsistency(newState);
    Phase87AwakeningAndSkillEngine.ensureAndSimulateNpcSkills(newState);
    Phase92AdventureEngine.ensurePhase92State(newState);
    Phase93OrganizationEngine.ensurePhase93State(newState, this.rng);
    Phase94RelationshipStoryEngine.ensurePhase94State(newState, this.rng);
    Phase95EconomyEngine.ensurePhase95State(newState, this.rng);
    Phase96PoliticsEngine.ensurePhase96State(newState, this.rng);
    Phase97GenerationalEngine.ensurePhase97State(newState);
    Phase98APowerEvolutionEngine.ensurePhase98AState(newState);
    Phase98BCustomSkillEngine.ensurePhase98BState(newState);
    Phase98CNpcPowerAndTeachingEngine.ensurePhase98CState(newState);
    Phase98DLegacyAndSchoolEngine.ensurePhase98DState(newState);
    Phase99ProceduralNarrativeEngine.ensurePhase99State(newState);
    Phase10NextGenEngine.ensurePhase10State(newState);
    Phase1051ChildhoodEventDirector.ensureDirectorState(newState);
    Phase10NextGenEngine.syncCanonicalGameState(newState, { preferMoneyFrom: 'stats' });
    SimulationKernel3.ensureEngine2State(newState);
    newState.rngState = this.rng.getState();
    this.state = newState;
    this.lastSafeSnapshot = null;
    this.kernel = this.createSimulationKernel();
    this.autoSave();
    return this.state;
  }

  // =========================================================
  // PHASE 9.7A: GENERATIONAL CHARACTER TRANSFER API
  // =========================================================
  public getEligibleSuccessors(): SuccessorCandidate[] {
    return Phase97GenerationalEngine.getEligibleSuccessors(this.state);
  }

  public transferToSuccessor(successorNpcId: string): SuccessorTransferResult {
    const state = this.state;
    const result = this.kernel.dispatchCommand<{ successorNpcId: string }, SuccessorTransferResult>({
      commandId: SimulationKernel3.makeCommandId('succession'),
      worldId: state.worldId || state.world.worldId || 'world_main',
      actorId: state.character.characterId || state.activeCharacterId || 'player_gen_1',
      sessionId: state.sessionId || 'sess_headless',
      issuedAtWorldMonth: state.tick,
      commandType: 'SelectSuccessor',
      payload: { successorNpcId }
    });
    return result.data ?? { success: false, error: result.message, errorCode: 'TRANSFER_ROLLBACK' };
  }

  private applySuccessorTransfer(successorNpcId: string): SuccessorTransferResult {
    this.isResolvingChoice = false;
    const res = Phase97GenerationalEngine.executeAtomicSuccessorTransfer(
      this.state,
      successorNpcId,
      this.rng,
      {
        nextLifeId: () => GameEngine.generateUniqueId('life'),
        nextSessionId: () => GameEngine.generateUniqueId('sess')
      }
    );
    if (res.success) {
      this.lastSafeSnapshot = null;
      this.rng.setState(this.state.rngState);
      this.state.playbackMode = 'MANUAL';
      this.state.wasAutoRunning = false;
      SimulationKernel3.ensureEngine2State(this.state);
    }
    return res;
  }

  public dismissGenerationIntroBanner(): void {
    Phase97GenerationalEngine.dismissGenerationIntroBanner(this.state);
  }

  // =========================================================
  // PHASE 9.7B: DYNASTY SYSTEM & EXTENDED FAMILY TREE API
  // =========================================================
  public renameDynasty(newName: string): { success: boolean; message: string } {
    return Phase97BDynastyEngine.renameDynasty(this.state, newName);
  }

  public adoptDynastyTradition(traditionId: string): { success: boolean; message: string } {
    return Phase97BDynastyEngine.adoptDynastyTradition(this.state, traditionId);
  }

  public getDynastyFamilyTreeView(): DynastyFamilyTreeView {
    return Phase97BDynastyEngine.buildDynastyFamilyTreeView(this.state);
  }

  public validateDynastyIntegrity(): FamilyTreeValidationReport {
    const dyn = Phase97BDynastyEngine.syncDynastyRegistry(this.state);
    return (
      dyn.treeValidation ||
      Phase97BDynastyEngine.validateFamilyTree(dyn.membersById || {}, this.state.tick)
    );
  }

  // =========================================================
  // PHASE 9.7C: INHERITANCE, WILLS & SUCCESSION API
  // =========================================================
  public updateWill(params: {
    willMode: WillDistributionMode;
    primaryHeirNpcId?: string | null;
    customHeirShares?: Array<{ heirNpcId: string; sharePct: number; isDisinherited?: boolean }>;
    specificAssetBequests?: Record<string, string>;
    specificBusinessBequests?: Record<string, string>;
    charitySharePct?: number;
    personalMessageThai?: string;
    orgSuccessionNominations?: Record<string, string>;
  }): { success: boolean; message: string } {
    return Phase97CInheritanceEngine.updateWill(this.state, params);
  }

  public revokeWill(): { success: boolean; message: string } {
    return Phase97CInheritanceEngine.revokeWill(this.state);
  }

  public getEstatePreview(): EstatePreviewSummary {
    return Phase97CInheritanceEngine.buildEstatePreview(this.state);
  }

  // =========================================================
  // PHASE 9.7D: TALENT, FAMILY ARCHIVE, MENTORSHIP & HEIRLOOMS API
  // =========================================================
  public getKnowledgeOverview(): Phase97DKnowledgeOverview {
    return Phase97DKnowledgeEngine.buildKnowledgeOverview(this.state);
  }

  public authorArchiveVolume(params: {
    sourceSkillId?: string;
    category?: FamilyArchiveCategory;
    customTitleThai?: string;
  }): { success: boolean; message: string } {
    const res = Phase97DKnowledgeEngine.authorArchiveVolume(this.state, params);
    if (res.success) this.autoSave();
    return { success: res.success, message: res.message };
  }

  public studyArchiveVolume(archiveId: string): { success: boolean; message: string } {
    const res = Phase97DKnowledgeEngine.studyArchiveVolume(this.state, archiveId);
    if (res.success) this.autoSave();
    return { success: res.success, message: res.message };
  }

  public startFamilyMentorship(
    apprenticeNpcId: string,
    discipline: MentorshipDiscipline,
    targetSkillId?: string
  ): { success: boolean; message: string } {
    const res = Phase97DKnowledgeEngine.startMentorship(
      this.state,
      apprenticeNpcId,
      discipline,
      targetSkillId
    );
    if (res.success) this.autoSave();
    return { success: res.success, message: res.message };
  }

  public endFamilyMentorship(mentorshipId: string): { success: boolean; message: string } {
    const res = Phase97DKnowledgeEngine.endMentorship(this.state, mentorshipId);
    if (res.success) this.autoSave();
    return res;
  }

  public consecrateHeirloom(
    itemId: string,
    customTitleThai?: string,
    inscriptionThai?: string
  ): { success: boolean; message: string } {
    const res = Phase97DKnowledgeEngine.consecrateHeirloom(
      this.state,
      itemId,
      customTitleThai,
      inscriptionThai
    );
    if (res.success) this.autoSave();
    return { success: res.success, message: res.message };
  }

  public bestowHeirloom(
    heirloomId: string,
    recipientNpcId: string
  ): { success: boolean; message: string } {
    const res = Phase97DKnowledgeEngine.bestowHeirloom(this.state, heirloomId, recipientNpcId);
    if (res.success) this.autoSave();
    return res;
  }

  public designateHeirloomRecipient(
    heirloomId: string,
    recipientNpcId: string | null
  ): { success: boolean; message: string } {
    const res = Phase97DKnowledgeEngine.designateHeirloomRecipient(
      this.state,
      heirloomId,
      recipientNpcId
    );
    if (res.success) this.autoSave();
    return res;
  }

  // =========================================================
  // PHASE 9.7E: GENERATIONAL STORY CHAINS, ANCESTOR REPUTATION & DYNASTY DIPLOMACY API
  // =========================================================
  public getGenerationalOverview(): Phase97EGenerationalOverview {
    return Phase97EGenerationalStoryEngine.buildGenerationalOverview(this.state);
  }

  public performDynastyDiplomacy(
    factionId: string,
    action: 'FORGE_ALLIANCE' | 'SEEK_RECONCILIATION' | 'DECLARE_RIVALRY'
  ): { success: boolean; message: string } {
    const res = Phase97EGenerationalStoryEngine.performDynastyDiplomacy(
      this.state,
      factionId,
      action
    );
    if (res.success) this.autoSave();
    return { success: res.success, message: res.message };
  }

  // =========================================================
  // PHASE 9.8A: POWER ARCHITECTURE, EVOLUTION & BREAKTHROUGH API
  // =========================================================
  public getSeparatedPowerProfile(): SeparatedPowerProfileSnapshot {
    return Phase98APowerEvolutionEngine.buildSeparatedPowerProfile(this.state);
  }

  public getAvailablePowerEvolutions(): Array<{
    definition: PowerEvolutionDefinition;
    eligibility: PowerEvolutionEligibilityResult;
  }> {
    return Phase98APowerEvolutionEngine.getAvailablePowerEvolutions(this.state);
  }

  public attemptPowerBreakthrough(evolutionId: string): PowerBreakthroughAttemptResult {
    const res = Phase98APowerEvolutionEngine.attemptPowerBreakthrough(
      this.state,
      evolutionId,
      this.rng
    );
    if (res.attempted) {
      this.state.rngState = this.rng.getState();
      this.autoSave();
    }
    return res;
  }

  // =========================================================
  // PHASE 9.8B: CUSTOM SKILL CREATION, SKILL FUSION & BALANCING API
  // =========================================================
  public getCustomSkillOverview(): Phase98BCustomSkillOverview {
    return Phase98BCustomSkillEngine.buildCustomSkillOverview(this.state);
  }

  public getAvailableSkillFusions(): SkillFusionEligibilityView[] {
    return Phase98BCustomSkillEngine.getAvailableSkillFusionRecipes(this.state);
  }

  public validateCustomSkillDraft(draft: CustomSkillCreationDraft): CustomSkillValidationResult {
    return Phase98BCustomSkillEngine.validateCustomSkillDraft(this.state, draft);
  }

  public createCustomSkill(draft: CustomSkillCreationDraft): CustomSkillCreationAttemptResult {
    const res = Phase98BCustomSkillEngine.attemptCreateCustomSkill(this.state, draft, this.rng);
    if (res.attempted) {
      this.state.rngState = this.rng.getState();
      this.autoSave();
    }
    return res;
  }

  public setActiveCustomSkills(skillIds: string[]): {
    success: boolean;
    messageThai: string;
    activeCustomSkillIds: string[];
  } {
    const res = Phase98BCustomSkillEngine.setActiveCustomSkills(this.state, skillIds);
    if (res.success) {
      this.autoSave();
    }
    return res;
  }

  public refineCustomSkill(customSkillId: string): {
    success: boolean;
    messageThai: string;
    newRefinementLevel: number;
  } {
    const res = Phase98BCustomSkillEngine.refineCustomSkill(this.state, customSkillId, this.rng);
    this.state.rngState = this.rng.getState();
    this.autoSave();
    return res;
  }

  public renameCustomSkill(
    customSkillId: string,
    newNameTh: string
  ): { success: boolean; messageThai: string; sanitizedNameTh?: string } {
    const res = Phase98BCustomSkillEngine.renameCustomSkill(this.state, customSkillId, newNameTh);
    if (res.success) {
      this.autoSave();
    }
    return res;
  }

  // =========================================================
  // PHASE 9.8C: NPC POWER EVOLUTION & BIDIRECTIONAL TEACHING API
  // =========================================================
  public getWorldPowerEvolutionOverview(): Phase98CWorldPowerOverview {
    return Phase98CNpcPowerAndTeachingEngine.buildWorldPowerEvolutionOverview(this.state);
  }

  public evaluateTeachCustomSkillToNpc(
    npcId: string,
    customSkillId: string
  ): TeachingEligibilityResult {
    return Phase98CNpcPowerAndTeachingEngine.evaluateTeachCustomSkillToNpc(
      this.state,
      npcId,
      customSkillId
    );
  }

  public teachCustomSkillToNpc(npcId: string, customSkillId: string): TeachingActionResult {
    const res = Phase98CNpcPowerAndTeachingEngine.teachCustomSkillToNpc(
      this.state,
      npcId,
      customSkillId,
      this.rng
    );
    if (res.attempted) {
      this.state.rngState = this.rng.getState();
      this.autoSave();
    }
    return res;
  }

  public evaluateLearnCustomSkillFromNpc(
    npcId: string,
    customSkillId: string
  ): TeachingEligibilityResult {
    return Phase98CNpcPowerAndTeachingEngine.evaluateLearnCustomSkillFromNpc(
      this.state,
      npcId,
      customSkillId
    );
  }

  public learnCustomSkillFromNpc(npcId: string, customSkillId: string): TeachingActionResult {
    const res = Phase98CNpcPowerAndTeachingEngine.learnCustomSkillFromNpc(
      this.state,
      npcId,
      customSkillId,
      this.rng
    );
    if (res.attempted) {
      this.state.rngState = this.rng.getState();
      this.autoSave();
    }
    return res;
  }

  // =========================================================
  // PHASE 9.8D: TECHNIQUE MANUALS, SCHOOLS & MULTI-GENERATION LEGACY API
  // =========================================================
  public getPowerLegacyAndSchoolsOverview(): Phase98DLegacyOverview {
    return Phase98DLegacyAndSchoolEngine.buildLegacyOverview(this.state);
  }

  public authorTechniqueManual(params: {
    customSkillId: string;
    customTitleTh?: string;
    storageScope?: TechniqueManualStorageScope;
    schoolId?: string;
  }): TechniqueManualActionResult {
    const res = Phase98DLegacyAndSchoolEngine.authorTechniqueManual(this.state, params);
    if (res.success) {
      this.autoSave();
    }
    return res;
  }

  public studyTechniqueManual(manualId: string): TechniqueManualActionResult {
    const res = Phase98DLegacyAndSchoolEngine.studyTechniqueManual(this.state, manualId);
    if (res.success) {
      this.autoSave();
    }
    return res;
  }

  public foundPowerSchool(params: {
    nameTh: string;
    mottoTh?: string;
    schoolType: PowerSchoolType;
    signatureSkillId: string;
    linkedOrganizationId?: string;
  }): PowerSchoolActionResult {
    const res = Phase98DLegacyAndSchoolEngine.foundPowerSchool(this.state, params);
    if (res.success) {
      this.autoSave();
    }
    return res;
  }

  public addSkillToSchoolCurriculum(
    schoolId: string,
    customSkillId: string
  ): PowerSchoolActionResult {
    const res = Phase98DLegacyAndSchoolEngine.addSkillToSchoolCurriculum(
      this.state,
      schoolId,
      customSkillId
    );
    if (res.success) {
      this.autoSave();
    }
    return res;
  }

  public enrollInPowerSchool(schoolId: string): PowerSchoolActionResult {
    const res = Phase98DLegacyAndSchoolEngine.enrollInPowerSchool(this.state, schoolId);
    if (res.success) {
      this.autoSave();
    }
    return res;
  }

  public recruitNpcToPowerSchool(schoolId: string, npcId: string): PowerSchoolActionResult {
    const res = Phase98DLegacyAndSchoolEngine.recruitNpcToPowerSchool(
      this.state,
      schoolId,
      npcId
    );
    if (res.success) {
      this.autoSave();
    }
    return res;
  }

  public claimInheritedSchoolHeadmastership(schoolId: string): PowerSchoolActionResult {
    const res = Phase98DLegacyAndSchoolEngine.claimInheritedSchoolHeadmastership(
      this.state,
      schoolId
    );
    if (res.success) {
      this.autoSave();
    }
    return res;
  }

  // =========================================================
  // PHASE 9.9: ULTIMATE PROCEDURAL NARRATIVE & LIVING WORLD API
  // =========================================================
  public getStoryJournalViewModel(): StoryJournalViewModel {
    return Phase99ProceduralNarrativeEngine.buildStoryJournalViewModel(this.state);
  }

  public getNarrativeContextSnapshot(): NarrativeContextSnapshot {
    return Phase99ProceduralNarrativeEngine.collectNarrativeContext(this.state);
  }

  // =========================================================
  // PHASE 10: NEXT-GEN ENGINE, DIFFICULTY, TUTORIAL & DIAGNOSTICS API
  // =========================================================
  public getDifficultyProfile(): DifficultyBalanceProfile {
    return Phase10NextGenEngine.getDifficultyProfile(this.state);
  }

  public setGameDifficulty(mode: GameDifficultyMode): DifficultyBalanceProfile {
    const profile = Phase10NextGenEngine.setGameDifficulty(this.state, mode);
    this.autoSave();
    return profile;
  }

  public getPhase10DiagnosticsReport(): Phase10DiagnosticsReport {
    return Phase10NextGenEngine.buildDeveloperDiagnosticsReport(this.state);
  }

  public validateAllEventContent(): ReturnType<typeof Phase10NextGenEngine.validateAllEventRegistries> {
    return Phase10NextGenEngine.validateAllEventRegistries();
  }

  public getContentCoverageMatrix(): ContentCoverageMatrixReport {
    return Phase10NextGenEngine.computeContentCoverageMatrix();
  }

  public getTutorialSteps(): TutorialGuideStep[] {
    return Phase10NextGenEngine.getTutorialSteps();
  }

  public updateTutorialProgress(
    action: 'NEXT' | 'PREV' | 'SKIP' | 'COMPLETE' | 'REOPEN',
    explicitStepIndex?: number
  ): TutorialProgressState {
    return Phase10NextGenEngine.updateTutorialProgress(this.state, action, explicitStepIndex);
  }

  /**
   * Phase 7.5: Completes the Isekai Reincarnation Prologue and transitions to normal infant gameplay (0 ปี เดือนที่ 1)
   */
  public completeIsekaiPrologue(autoStart = false): void {
    this.state.isekaiPrologueActive = false;
    if (this.state.previousLife) {
      this.state.previousLife.prologueCompleted = true;
    }
    if (autoStart && !this.state.pendingEvent) this.setPlaybackMode('RUNNING');
    else this.autoSave();
  }

  private recordDeveloperErrorAndRecover(
    snapshot: GameState,
    prevRngState: number,
    errorType: string,
    err: unknown,
    eventId?: string
  ): void {
    const errMsg = err instanceof Error ? err.message : String(err);
    const stack = err instanceof Error ? err.stack : undefined;
    const report: DeveloperErrorReport = {
      id: `err_${snapshot.tick}_${Date.now()}`,
      timestamp: new Date().toISOString(),
      errorType,
      message: errMsg,
      world: snapshot.character.world,
      ageMonths: snapshot.character.ageMonths,
      tick: snapshot.tick,
      eventId,
      seed: snapshot.seed,
      relevantStateSummary: `status=${snapshot.status}, career=${snapshot.character.careerId}, rank=${snapshot.character.rank}, pendingEvent=${snapshot.pendingEvent?.eventId || 'none'}`,
      stackTrace: stack
    };
    this.state = snapshot;
    this.kernel = this.createSimulationKernel();
    this.rng.setState(prevRngState);
    this.state.rngState = prevRngState;
    if (this.state.playbackMode === 'RUNNING') {
      this.state.playbackMode = 'PAUSED_BY_USER';
      this.state.wasAutoRunning = false;
    }
    if (!Array.isArray(this.state.developerErrors)) {
      this.state.developerErrors = [];
    }
    this.state.developerErrors.unshift(report);
    if (this.state.developerErrors.length > 30) {
      this.state.developerErrors.length = 30;
    }
  }

  public advanceOneMonth(): {
    advanced: boolean;
    hasNewPendingEvent: boolean;
    diedThisTick: boolean;
    reason?: string;
  } {
    if (this.state.isekaiPrologueActive) {
      this.completeIsekaiPrologue();
    }
    const preCheck = TimeEngine.canAdvanceMonth(this.state);
    if (!preCheck.allowed) {
      return {
        advanced: false,
        hasNewPendingEvent: this.state.pendingEvent !== null,
        diedThisTick: !this.state.character.alive,
        reason: preCheck.reason
      };
    }
    // Phase 9.7F & Phase 11 Performance Optimization: Refresh safe crash-recovery snapshot every 12 months
    // for normal worlds (<= 2,000 NPCs), and every 60 months for massive benchmark worlds (> 2,000 NPCs)
    // so multi-megabyte structuredClone does not stall per-tick frame budgets.
    const snapshotInterval = this.state.npcs.length > 2000 ? 60 : 12;
    if (
      !this.lastSafeSnapshot ||
      (this.state.tick > 0 && this.state.tick % snapshotInterval === 0)
    ) {
      this.lastSafeRngState = this.rng.getState();
      this.lastSafeSnapshot = structuredClone(this.state);
    }
    try {
      // Phase 11: Single Authoritative Simulation Kernel 3.0 drives the monthly pipeline
      const cmdRes = this.kernel.advanceMonth();
      if (!cmdRes.success && !cmdRes.data && cmdRes.rolledBack === false) throw new Error(cmdRes.message);
      const res = cmdRes.data || {
        advanced: cmdRes.success,
        hasNewPendingEvent: this.state.pendingEvent !== null,
        diedThisTick: !this.state.character.alive,
        reason: cmdRes.message
      };
      if (res.advanced) {
        Phase104ReleaseCandidateEngine.evaluateAchievements(this.state);
        Phase104ReleaseCandidateEngine.syncMilestonePresentations(this.state);
      }
      return res;
    } catch (err) {
      const recoverySnapshot = this.lastSafeSnapshot || this.state;
      this.recordDeveloperErrorAndRecover(
        recoverySnapshot,
        this.lastSafeRngState,
        'MONTHLY_TICK_ERROR',
        err,
        recoverySnapshot.pendingEvent?.eventId
      );
      this.lastSafeSnapshot = null;
      return {
        advanced: false,
        hasNewPendingEvent: this.state.pendingEvent !== null,
        diedThisTick: false,
        reason: 'เกิดข้อผิดพลาดระหว่างประมวลผล ระบบได้กู้คืนสถานะปลอดภัยล่าสุดแล้ว'
      };
    }
  }

  // =========================================================
  // AUTHORITATIVE PLAYBACK STATE MACHINE & SPEED CONTROLS
  // =========================================================
  public setSpeedMultiplier(speed: SpeedMultiplier): void {
    this.state.speedMultiplier = speed;
    const p104 = Phase104ReleaseCandidateEngine.ensurePhase104State(this.state);
    if (p104.schedulerLockState) {
      p104.schedulerLockState.previousAutoSpeed = speed;
    }
    this.autoSave();
  }

  public setPlaybackMode(mode: PlaybackMode, wasAutoRunning?: boolean): void {
    const p104 = Phase104ReleaseCandidateEngine.ensurePhase104State(this.state);
    const lock = p104.schedulerLockState!;

    if (!this.state.character.alive || this.state.status === 'DEAD') {
      Phase104ReleaseCandidateEngine.addSchedulerPauseReason(this.state, 'LIFE_ENDED');
      this.state.playbackMode = 'ENDED';
      this.state.wasAutoRunning = false;
      this.autoSave();
      return;
    }
    if (this.state.isekaiPrologueActive && mode === 'RUNNING') {
      this.state.playbackMode = 'MANUAL';
      this.state.wasAutoRunning = false;
      lock.previousPlaybackMode = 'MANUAL';
      this.autoSave();
      return;
    }
    if ((this.state.pendingEvent || this.state.lastOutcomeBanner) && mode === 'RUNNING') {
      if (typeof wasAutoRunning === 'boolean') {
        this.state.wasAutoRunning = wasAutoRunning;
        lock.previousPlaybackMode = wasAutoRunning ? 'RUNNING' : 'MANUAL';
      }
      Phase104ReleaseCandidateEngine.addSchedulerPauseReason(this.state, 'REQUIRED_CHOICE');
      this.state.playbackMode = 'PAUSED_BY_CHOICE';
      this.autoSave();
      return;
    }
    if (
      p104.activeMilestonePresentation &&
      p104.activeMilestonePresentation.acknowledgementStatus !== 'ACKNOWLEDGED' &&
      mode === 'RUNNING'
    ) {
      if (typeof wasAutoRunning === 'boolean') {
        this.state.wasAutoRunning = wasAutoRunning;
        lock.previousPlaybackMode = wasAutoRunning ? 'RUNNING' : 'MANUAL';
      }
      Phase104ReleaseCandidateEngine.addSchedulerPauseReason(
        this.state,
        'MILESTONE_ACKNOWLEDGEMENT'
      );
      this.state.playbackMode = 'PAUSED_BY_MILESTONE';
      this.autoSave();
      return;
    }

    if (mode === 'RUNNING') {
      lock.previousPlaybackMode = 'RUNNING';
      lock.previousAutoSpeed = (this.state.speedMultiplier || 1) as SpeedMultiplier;
      lock.activePauseReasons = lock.activePauseReasons.filter(
        (r) =>
          r !== 'USER_PAUSE' &&
          r !== 'NAVIGATION' &&
          r !== 'SETTINGS' &&
          r !== 'SAVE_MANAGEMENT'
      );
      this.state.wasAutoRunning = true;
    } else if (mode === 'PAUSED_BY_USER') {
      lock.previousPlaybackMode = 'PAUSED_BY_USER';
      if (!lock.activePauseReasons.includes('USER_PAUSE')) {
        lock.activePauseReasons.push('USER_PAUSE');
      }
      this.state.wasAutoRunning = false;
    } else if (mode === 'MANUAL') {
      lock.previousPlaybackMode = 'MANUAL';
      lock.activePauseReasons = lock.activePauseReasons.filter((r) => r !== 'USER_PAUSE');
      this.state.wasAutoRunning = false;
    }

    this.state.playbackMode = mode;
    if (typeof wasAutoRunning === 'boolean') {
      this.state.wasAutoRunning = wasAutoRunning;
    }
    if (this.state.phase10) {
      this.state.phase10.autoPlayStatus = this.state.playbackMode;
    }
    this.autoSave();
  }

  public toggleUserAutoPlay(): PlaybackMode {
    const p104 = Phase104ReleaseCandidateEngine.ensurePhase104State(this.state);
    const lock = p104.schedulerLockState!;

    if (!this.state.character.alive || this.state.status === 'DEAD') {
      this.state.playbackMode = 'ENDED';
      this.state.wasAutoRunning = false;
      return this.state.playbackMode;
    }
    if (this.state.isekaiPrologueActive) {
      this.state.playbackMode = 'MANUAL';
      this.state.wasAutoRunning = false;
      return this.state.playbackMode;
    }
    if (this.state.pendingEvent || this.state.lastOutcomeBanner) {
      this.state.playbackMode = 'PAUSED_BY_CHOICE';
      return this.state.playbackMode;
    }
    if (
      p104.activeMilestonePresentation &&
      p104.activeMilestonePresentation.acknowledgementStatus !== 'ACKNOWLEDGED'
    ) {
      this.state.playbackMode = 'PAUSED_BY_MILESTONE';
      return this.state.playbackMode;
    }
    if (this.state.playbackMode === 'RUNNING') {
      Phase104ReleaseCandidateEngine.addSchedulerPauseReason(this.state, 'USER_PAUSE');
      this.state.playbackMode = 'PAUSED_BY_USER';
      this.state.wasAutoRunning = false;
    } else {
      lock.activePauseReasons = lock.activePauseReasons.filter((r) => r !== 'USER_PAUSE');
      lock.previousPlaybackMode = 'RUNNING';
      lock.previousAutoSpeed = (this.state.speedMultiplier || 1) as SpeedMultiplier;
      this.state.playbackMode = 'RUNNING';
      this.state.wasAutoRunning = true;
      Phase104ReleaseCandidateEngine.syncPlaybackModeWithPauseReasons(this.state);
    }
    this.autoSave();
    return this.state.playbackMode;
  }

  public pauseForNavigation(
    reason: 'NAVIGATION' | 'SETTINGS' | 'SAVE_MANAGEMENT' = 'NAVIGATION'
  ): void {
    Phase104ReleaseCandidateEngine.addSchedulerPauseReason(this.state, reason);
    this.autoSave();
  }

  public resumeFromNavigation(
    reason: 'NAVIGATION' | 'SETTINGS' | 'SAVE_MANAGEMENT' = 'NAVIGATION'
  ): void {
    Phase104ReleaseCandidateEngine.removeSchedulerPauseReason(this.state, reason);
    this.autoSave();
  }

  /**
   * Called when player clicks "ดำเนินชีวิตต่อ" on the Choice Event Result View.
   * Clears the outcome banner and transitions into any pending Blocking Milestone Popup
   * (PAUSED_BY_MILESTONE) with zero scheduler gap, or resumes Auto Play ONLY if Auto Play
   * was running before and zero blocking pause reasons remain.
   */
  public continueAfterChoiceOutcome(): { resumedAuto: boolean } {
    if (!this.state.lastOutcomeBanner || this.state.pendingEvent) return { resumedAuto: false };
    this.state.lastOutcomeBanner = null;
    if (!this.state.character.alive || this.state.status === 'DEAD') {
      Phase10NextGenEngine.transitionAutoPlayStatus(this.state, 'ENDED');
      this.autoSave();
      return { resumedAuto: false };
    }

    // Hotfix 11.3.1 Section 10: Check if a Blocking Milestone Presentation is active or newly unlocked first!
    Phase104ReleaseCandidateEngine.syncMilestonePresentations(this.state);
    if (
      this.state.phase104?.activeMilestonePresentation &&
      this.state.phase104.activeMilestonePresentation.acknowledgementStatus !== 'ACKNOWLEDGED'
    ) {
      Phase10NextGenEngine.transitionAutoPlayStatus(this.state, 'PAUSED_BY_MILESTONE', {
        preserveWasAutoRunning: true,
      });
      Phase104ReleaseCandidateEngine.syncPlaybackModeWithPauseReasons(this.state);
      this.autoSave();
      return { resumedAuto: false };
    }

    // Hotfix 10.5.1 Section 4 & 27: Check queued Mandatory Events (never roll random optional events on popup close!)
    const nextMandatory = Phase1051ChildhoodEventDirector.promoteNextMandatoryIfAny(this.state);
    if (nextMandatory) {
      this.state.pendingEvent = nextMandatory;
      this.state.lastTriggeredEventId = nextMandatory.eventId;
      MonthlyDirector3.checkpointPending(this.state);
      Phase104ReleaseCandidateEngine.syncPlaybackModeWithPauseReasons(this.state);
      this.autoSave();
      return { resumedAuto: false };
    }

    const cpRes = Phase10NextGenEngine.completeTickCheckpointAfterChoice(this.state);
    Phase104ReleaseCandidateEngine.syncPlaybackModeWithPauseReasons(this.state);
    this.autoSave();
    return { resumedAuto: this.state.playbackMode === 'RUNNING' && cpRes.shouldResumeAutoPlay };
  }

  /**
   * Hotfix 11.3.1 Section 15 & 17: Authoritative Milestone Acknowledgement API
   * Dispatches 'AcknowledgeMilestonePresentation' command through SimulationKernel3.
   * Strictly idempotent: rapid clicks never duplicate stats/skills/blessings, never reroll rarity,
   * and never advance the world month.
   */
  public acknowledgeMilestonePresentation(params?: {
    presentationId?: string;
    milestoneId?: string;
    expectedRevision?: number;
  }): {
    acknowledged: boolean;
    idempotentReplay: boolean;
    acknowledgedMilestoneId: string | null;
    promotedNextMilestone: MilestonePresentationPayload | null;
    resumedPlaybackMode: PlaybackMode;
  } {
    const active = this.state.phase104?.activeMilestonePresentation;
    // Reject stale taps before dispatch so a wrong id cannot consume the real command id.
    if (active && ((params?.milestoneId && params.milestoneId !== active.milestoneId) ||
        (params?.presentationId && params.presentationId !== active.presentationId))) {
      return { acknowledged: false, idempotentReplay: true, acknowledgedMilestoneId: null,
        promotedNextMilestone: active, resumedPlaybackMode: this.state.playbackMode };
    }
    const targetMilestoneId = params?.milestoneId || active?.milestoneId || 'none';
    const targetPresId =
      params?.presentationId ||
      active?.presentationId ||
      `pres_${targetMilestoneId}_m${this.state.tick}`;
    const charId =
      this.state.character.characterId ||
      this.state.activeCharacterId ||
      `char_${this.state.seed}`;
    const worldId =
      this.state.worldId || this.state.world?.worldId || `world_${this.state.seed}`;
    const sessionId =
      this.state.sessionId ||
      this.state.phase104?.schedulerLockState?.sessionId ||
      `sess_${this.state.seed}`;

    // If already acknowledged / no active presentation, return idempotent no-op immediately
    if (!active) {
      return Phase104ReleaseCandidateEngine.acknowledgeMilestonePresentation(this.state, {
        presentationId: targetPresId,
        milestoneId: targetMilestoneId,
        characterId: charId,
        worldId,
        sessionId,
      });
    }

    const cmdRes = this.kernel.dispatchCommand({
      commandId: `cmd_ack_ms_${targetPresId}_${charId}`,
      worldId,
      actorId: charId,
      sessionId,
      expectedStateRevision: params?.expectedRevision,
      commandType: 'AcknowledgeMilestonePresentation',
      payload: {
        presentationId: params?.presentationId,
        milestoneId: params?.milestoneId,
        characterId: charId,
        worldId,
        sessionId,
        expectedRevision: params?.expectedRevision,
      },
      issuedAtWorldMonth: this.state.tick,
    });

    const ackData = (cmdRes.data as unknown as ReturnType<
      typeof Phase104ReleaseCandidateEngine.acknowledgeMilestonePresentation
    >) || {
      acknowledged: false,
      idempotentReplay: Boolean(cmdRes.idempotentReplay),
      acknowledgedMilestoneId: targetMilestoneId,
      promotedNextMilestone: this.state.phase104?.activeMilestonePresentation || null,
      resumedPlaybackMode: this.state.playbackMode,
    };

    // If all milestones are now acknowledged and no pendingEvent is active, check queued Mandatory Choice Events
    if (
      ackData.acknowledged &&
      !this.state.phase104?.activeMilestonePresentation &&
      !this.state.lastOutcomeBanner &&
      this.state.pendingEvent === null &&
      this.state.character.alive &&
      this.state.status === 'PLAYING'
    ) {
      const nextMandatory = Phase1051ChildhoodEventDirector.promoteNextMandatoryIfAny(this.state);
      if (nextMandatory) {
        this.state.pendingEvent = nextMandatory;
        this.state.lastTriggeredEventId = nextMandatory.eventId;
        MonthlyDirector3.checkpointPending(this.state);
        Phase104ReleaseCandidateEngine.syncPlaybackModeWithPauseReasons(this.state);
        ackData.resumedPlaybackMode = this.state.playbackMode;
      } else if (this.state.phase10?.tickCheckpoint?.worldMonth === this.state.tick) {
        Phase10NextGenEngine.completeTickCheckpointAfterChoice(this.state);
        ackData.resumedPlaybackMode = Phase104ReleaseCandidateEngine.syncPlaybackModeWithPauseReasons(this.state);
      }
    }

    this.autoSave();
    return ackData;
  }

  /**
   * Hotfix 11.3.1 Section 16: Stale Timer & Async Callback Guard
   * Captures the current scheduler generation token when scheduling a timer callback
   * and rejects any callback whose generation token no longer matches or arrives while paused.
   */
  public getSchedulerTimerToken(): {
    schedulerGeneration: number;
    sessionId: string;
    activeCharacterId: string;
    worldId: string;
  } {
    const p104 = Phase104ReleaseCandidateEngine.ensurePhase104State(this.state);
    const lock = p104.schedulerLockState!;
    return {
      schedulerGeneration: lock.schedulerGeneration,
      sessionId: this.state.sessionId || lock.sessionId || `sess_${this.state.seed}`,
      activeCharacterId:
        this.state.activeCharacterId ||
        this.state.character.characterId ||
        `char_${this.state.seed}`,
      worldId: this.state.worldId || this.state.world?.worldId || `world_${this.state.seed}`,
    };
  }

  public executeGuardedTimerTick(token: {
    schedulerGeneration: number;
    sessionId: string;
    activeCharacterId: string;
    worldId?: string;
  }): {
    advanced: boolean;
    staleRejected: boolean;
    hasNewPendingEvent: boolean;
    diedThisTick: boolean;
    reason?: string;
  } {
    const p104 = Phase104ReleaseCandidateEngine.ensurePhase104State(this.state);
    const lock = p104.schedulerLockState!;
    const currentSessionId = this.state.sessionId || lock.sessionId || `sess_${this.state.seed}`;
    const currentCharId =
      this.state.activeCharacterId ||
      this.state.character.characterId ||
      `char_${this.state.seed}`;

    if (
      token.schedulerGeneration !== lock.schedulerGeneration ||
      token.sessionId !== currentSessionId ||
      (token.worldId !== undefined && token.worldId !== (this.state.worldId || this.state.world?.worldId || `world_${this.state.seed}`)) ||
      token.activeCharacterId !== currentCharId ||
      this.state.playbackMode !== 'RUNNING' ||
      this.state.pendingEvent !== null ||
      this.state.lastOutcomeBanner !== null ||
      Boolean(p104.activeMilestonePresentation) ||
      lock.activePauseReasons.length > 0
    ) {
      return {
        advanced: false,
        staleRejected: true,
        hasNewPendingEvent: this.state.pendingEvent !== null,
        diedThisTick: !this.state.character.alive,
        reason: 'STALE_OR_PAUSED_TIMER_CALLBACK_REJECTED',
      };
    }

    const res = this.advanceOneMonth();
    return {
      ...res,
      staleRejected: false,
    };
  }

  public dismissOutcomeBanner(): void {
    this.continueAfterChoiceOutcome();
  }

  // Skip to Next Major Event: processes every month along the way (never skips logic)
  public skipToNextMajorEvent(maxMonths = 120): {
    monthsProcessed: number;
    stoppedReason: string;
  } {
    let monthsProcessed = 0;
    while (monthsProcessed < maxMonths) {
      if (this.state.pendingEvent !== null) {
        return { monthsProcessed, stoppedReason: 'พบเหตุการณ์ที่ต้องตัดสินใจ' };
      }
      if (!this.state.character.alive || this.state.status === 'DEAD') {
        return { monthsProcessed, stoppedReason: 'ตัวละครเสียชีวิต' };
      }
      const res = this.advanceOneMonth();
      if (!res.advanced) {
        return { monthsProcessed, stoppedReason: res.reason || 'หยุดเดินเวลา' };
      }
      monthsProcessed += 1;
      if (res.hasNewPendingEvent) {
        return { monthsProcessed, stoppedReason: 'พบเหตุการณ์สำคัญ' };
      }
      if (res.diedThisTick) {
        return { monthsProcessed, stoppedReason: 'สิ้นสุดอายุขัย' };
      }
    }
    return { monthsProcessed, stoppedReason: `เดินเวลาครบ ${maxMonths} เดือน` };
  }

  /**
   * 13-Step Atomic Choice Resolution Pipeline (Phase 2 & 2.5):
   * 1. Lock Current Event & verify instance has not been resolved
   * 2. Validate Choice Eligibility
   * 3. Calculate Risk & Success Chance
   * 4. Roll Outcome
   * 5. Apply Stat Changes
   * 6. Apply Inventory / Skill / Career Changes
   * 7. Update NPC Relationships
   * 8. Set Story Flags
   * 9. Schedule Future Events
   * 10. Update World State
   * 11. Append Life Log (Structured with Event Type, Decision, Outcome, Impact)
   * 12. Clear Active Event & record resolved instanceId
   * 13. Auto Save
   */
  public selectEventChoice(choiceId: string): {
    success: boolean;
    message: string;
  } {
    const state = this.state;
    const result = this.kernel.dispatchCommand({
      commandId: SimulationKernel3.makeCommandId('choice'),
      worldId: state.worldId || state.world.worldId || 'world_main',
      actorId: state.character.characterId || state.activeCharacterId || 'player_gen_1',
      sessionId: state.sessionId || 'sess_headless',
      issuedAtWorldMonth: state.tick,
      commandType: 'ResolveChoice',
      payload: { choiceId, instanceId: state.pendingEvent?.instanceId }
    });
    return { success: result.success, message: result.message };
  }

  // Only called from the kernel transaction. Exceptions unwind to its pre-choice snapshot.
  private applyEventChoice(choiceId: string): { success: boolean; message: string } {
    // Step 1: Lock Current Event & prevent double resolution
    if (this.isResolvingChoice) {
      return { success: false, message: 'กำลังประมวลผลการตัดสินใจ กรุณารอสักครู่' };
    }

    const active = this.state.pendingEvent;
    if (!active) {
      return { success: false, message: 'ไม่มีเหตุการณ์ที่รอการตัดสินใจ' };
    }

    const instanceKey = active.instanceId || `evinst_${this.state.tick}_${active.eventId}`;
    if (this.state.resolvedEventInstances.includes(instanceKey)) {
      if (this.state.realismMetrics) {
        this.state.realismMetrics.duplicateOutcomesPrevented += 1;
      }
      this.state.pendingEvent = null;
      return { success: false, message: 'เหตุการณ์นี้ถูกตัดสินใจไปแล้ว' };
    }

    // Step 2: Validate Choice Eligibility
    const evaluated = active.choices.find((c) => c.choice.id === choiceId);
    if (!evaluated) {
      return { success: false, message: 'ไม่พบตัวเลือกที่ระบุ' };
    }
    if (!evaluated.isAvailable) {
      return {
        success: false,
        message: evaluated.unavailableReason || 'คุณยังไม่ผ่านเงื่อนไขของตัวเลือกนี้'
      };
    }

    this.isResolvingChoice = true;
    try {
      // Mark instance resolved immediately before applying consequences
      this.state.resolvedEventInstances.push(instanceKey);

      // Steps 3 to 10: Roll Outcome & Apply All Consequences atomically
      const res = ConsequenceEngine.applyChoiceOutcome(
        this.state,
        active.eventId,
        active.title,
        evaluated.choice,
        evaluated.calculatedSuccessChance,
        evaluated.riskLevel,
        this.rng,
        active.targetNpcId,
        active.actorBindings
      );

      if (active.eventId.startsWith('mys3::') && choiceId !== 'mys_later') {
        const e2 = SimulationKernel3.ensureEngine2State(this.state);
        const id = active.eventId.slice(6, active.eventId.lastIndexOf('::'));
        const detail = choiceId === 'mys_solve'
          ? NarrativeEngine3.solveMystery3(this.state, e2, id).truthSummaryTh
          : NarrativeEngine3.discoverMysteryClue3(this.state, e2, id).revealedDetailTh;
        if (!detail) throw new Error('Invalid mystery decision');
        res.narrativeText += ' — ' + detail;
      }

      // Phase 9.7E: Update multi-generation story chains, house relations & consequence memory
      Phase97EGenerationalStoryEngine.onChoiceResolved(
        this.state,
        active,
        choiceId,
        res.succeeded
      );

      // Phase 9.8A: Record genuine power/skill application outcomes in relevant interactive events
      if (
        this.state.character.awakened &&
        (active.category === 'training' ||
          active.category === 'dungeon' ||
          active.category === 'awakening' ||
          active.category === 'world_crisis' ||
          active.category === 'career' ||
          Boolean(evaluated.choice.requirements?.requiredSkillId))
      ) {
        Phase98APowerEvolutionEngine.recordSkillApplicationOutcome(
          this.state,
          res.succeeded,
          active.eventId
        );
      }

      // Phase 10.1.1: Record Age 12 Blessing / Awakening ceremony choice resolution
      if (
        active.eventId === 'isekai_milestone_age12' ||
        active.eventId === 'hunter_milestone_age12' ||
        active.eventId === 'hunter_personal_awakening' ||
        active.category === 'awakening'
      ) {
        if (this.state.character.blessingMilestoneState) {
          this.state.character.blessingMilestoneState.choiceMade = choiceId;
          this.state.character.blessingMilestoneState.status = 'RESOLVED';
          this.state.character.blessingMilestoneState.resolvedAtMonth =
            this.state.character.blessingMilestoneState.resolvedAtMonth ??
            this.state.character.ageMonths;
        }
        Phase87AwakeningAndSkillEngine.syncAndRepairAwakeningConsistency(this.state);
      }

      // Phase 9.9: Update procedural narrative memory, causal attribution graph, custom skill usage & story arcs
      Phase99ProceduralNarrativeEngine.onEventChoiceResolved(
        this.state,
        active,
        evaluated.choice,
        res.succeeded,
        res.narrativeText,
        this.rng
      );

      // Hotfix 10.5.1: Record semantic cooldowns, resolution ID, childhood development memory & story chain progress
      Phase1051ChildhoodEventDirector.onEventChoiceResolved(
        this.state,
        active,
        evaluated.choice,
        res.succeeded
      );

      // Phase 11.1 & 11.2: Unified atomic resolution for NPC Initiatives & Infinite Narrative Storylets
      if (active.eventId.startsWith('npcinit_') || active.eventId.startsWith('inf_stl::')) {
        const e2 = SimulationKernel3.ensureEngine2State(this.state);
        if (active.eventId.startsWith('npcinit_')) {
          const decision = choiceId.endsWith('_accept') ? 'ACCEPT' : 'REJECT';
          NpcSocialAndInitiativeEngine.resolveNpcInitiativeResponse(
            this.state,
            e2,
            active.eventId,
            decision
          );
        } else if (active.eventId.startsWith('inf_stl::')) {
          const boundActorIds: string[] = [];
          if (active.targetNpcId && !boundActorIds.includes(active.targetNpcId)) {
            boundActorIds.push(active.targetNpcId);
          }
          if (active.actorBindings) {
            for (const aid of Object.values(active.actorBindings)) {
              if (typeof aid === 'string' && aid && !boundActorIds.includes(aid)) {
                boundActorIds.push(aid);
              }
            }
          }
          if (active.boundActorIds) {
            for (const aid of Object.values(active.boundActorIds)) {
              if (typeof aid === 'string' && aid && !boundActorIds.includes(aid)) {
                boundActorIds.push(aid);
              }
            }
          }
          GameDirector3.resolveInfiniteStoryletChoice(
            this.state,
            e2,
            active.eventId,
            choiceId,
            boundActorIds
          );
        }
      }

      const ageYears = Math.floor(this.state.character.ageMonths / 12);
      const ageMonths = this.state.character.ageMonths % 12;

      const categoryLabels: Record<string, string> = {
        childhood: 'เหตุการณ์วัยเยาว์',
        awakening: 'การตื่นรู้แห่งพลัง',
        milestone: 'จุดเปลี่ยนแห่งวัย',
        training: 'การฝึกฝนและพัฒนา',
        career: 'สายอาชีพและภารกิจ',
        dungeon: 'การสำรวจดันเจี้ยน/เกต',
        relationship: 'สายสัมพันธ์ตัวละคร',
        faction: 'การเมืองและกิลด์',
        world_crisis: 'วิกฤตการณ์ระดับโลก',
        random_life: 'เหตุการณ์ชีวิต',
        chain: 'เนื้อเรื่องต่อเนื่อง (Story Chain)'
      };

      // Step 11: Append Structured Life Log (with stable deduplicated ID)
      const choiceLogId = `log_choice_${this.state.tick}_${instanceKey}_${choiceId}`;
      if (!this.state.lifeLog.some((l) => l.id === choiceLogId)) {
        this.state.lifeLog.unshift({
          id: choiceLogId,
          tick: this.state.tick,
          ageYears,
          ageMonths,
          category:
            active.category === 'relationship'
              ? 'relationship'
              : active.category === 'career'
              ? 'career'
              : 'choice',
          eventTypeTag: categoryLabels[active.category] || 'เหตุการณ์สำคัญ',
          title: `${active.title} — ${res.succeeded ? 'สำเร็จ' : 'ไม่เป็นไปตามหวัง'}`,
          decisionText: evaluated.choice.text,
          outcomeText: res.narrativeText,
          impactList: res.deltas,
          detail: `${res.narrativeText}${
            res.deltas.length > 0 ? ` [${res.deltas.join(' · ')}]` : ''
          }`,
          statDeltaSummary: res.deltas.join(', '),
          isMajor: true,
          relatedNpcId: active.targetNpcId,
          relatedNpcName: active.targetNpcName,
          actorBindings: active.actorBindings
        });
      }

      this.state.lastOutcomeBanner = {
        eventId: active.eventId,
        title: active.title,
        decisionText: evaluated.choice.text,
        choiceText: evaluated.choice.text,
        text: res.narrativeText,
        riskLevel: evaluated.riskLevel,
        succeeded: res.succeeded,
        deltas: res.deltas,
        relatedNpcId: active.targetNpcId,
        relatedNpcName: active.targetNpcName,
        structuredLayers: res.structuredLayers
      };

      // Phase 9.1: Record resolved event into 6-Level Recent Event Memory before clearing active event
      Phase91EventIntelligenceEngine.recordResolvedEventInMemory(
        this.state,
        active,
        evaluated.choice,
        res.succeeded
      );

      // Step 12: Clear Active Event & complete tick continuation checkpoint
      this.state.pendingEvent = null;
      this.lastSafeSnapshot = null;
      this.state.lastTickCompletion = {
        worldMonth: this.state.tick,
        fullyCompleted: true
      };
      Phase10NextGenEngine.syncCanonicalGameState(this.state, { preferMoneyFrom: 'stats' });

      // Check if choice outcome caused mortality
      if (DeathEngine.checkMortality(this.state, this.rng)) {
        Phase97GenerationalEngine.resolveDeathOnce(this.state);
        Phase10NextGenEngine.transitionAutoPlayStatus(this.state, 'ENDED');
      }

      // Phase 10.4: Evaluate achievements & milestone presentations after choice resolution
      Phase104ReleaseCandidateEngine.evaluateAchievements(this.state);
      Phase104ReleaseCandidateEngine.syncMilestonePresentations(this.state);

      // Step 13: Update RNG state & Auto Save
      this.state.rngState = this.rng.getState();
      this.autoSave();

      return {
        success: true,
        message: `${RISK_LEVEL_LABELS[evaluated.riskLevel].label}: ${res.narrativeText}`
      };
    } finally {
      this.isResolvingChoice = false;
    }
  }

  public setMonthlyFocus(focus: MonthlyFocusType): { success: boolean; message: string } {
    const ageYears = Math.floor(this.state.character.ageMonths / 12);
    const def = MONTHLY_FOCUS_DEFINITIONS.find((f) => f.id === focus);
    if (!def) return { success: false, message: 'ไม่พบประเภท Focus' };

    if (ageYears < def.minAgeYears) {
      return {
        success: false,
        message: `ต้องมีอายุอย่างน้อย ${def.minAgeYears} ปี จึงจะเลือก "${def.name}" ได้`
      };
    }

    this.state.currentFocus = focus;
    this.autoSave();
    return { success: true, message: `ตั้งค่าเป้าหมายรายเดือนเป็น "${def.name}"` };
  }

  public takeRankPromotionExam(): { success: boolean; message: string } {
    const check = RPGProgressionEngine.checkRankPromotionEligibility(this.state);
    if (!check.eligible || !check.nextRank || !check.requirements) {
      return {
        success: false,
        message: `ยังไม่ผ่านเกณฑ์สอบเลื่อนแรงก์: ${check.reasons.join(' · ')}`
      };
    }

    Phase10NextGenEngine.recordAtomicTransaction(this.state, {
      transactionId: `tx_rank_exam_${this.state.tick}_${check.nextRank}_${this.state.activeCharacterId || 'player'}`,
      type: 'EXPENSE',
      source: 'สมาคมประเมินระดับแรงก์',
      category: 'EXAM_FEE',
      amount: check.requirements.examFee,
      description: `ค่าธรรมเนียมสอบเลื่อนระดับเป็น Rank ${check.nextRank}`
    });
    this.state.character.rank = check.nextRank;
    if (
      this.state.character.world === 'isekai' &&
      check.nextRank !== 'SS' &&
      check.nextRank !== 'SSS'
    ) {
      this.state.character.adventurerRank = check.nextRank;
    }
    this.state.character.stats.fame = Math.min(100, this.state.character.stats.fame + 8);

    if (getRankIndex(check.nextRank) > getRankIndex(this.state.highestRankAchieved)) {
      this.state.highestRankAchieved = check.nextRank;
    }

    const ageYears = Math.floor(this.state.character.ageMonths / 12);
    const ageMonths = this.state.character.ageMonths % 12;

    this.state.character.achievements.push(
      `สอบผ่านการรับรองขึ้นเป็นระดับ Rank ${check.nextRank} ตอนอายุ ${ageYears} ปี`
    );

    this.state.lifeLog.unshift({
      id: `log_rank_${this.state.tick}_${check.nextRank}`,
      tick: this.state.tick,
      ageYears,
      ageMonths,
      category: 'rank',
      eventTypeTag: 'การสอบเลื่อนระดับ Rank',
      title: `เลื่อนระดับสำเร็จ: ก้าวขึ้นสู่ Rank ${check.nextRank}!`,
      decisionText: `เข้าสอบเลื่อนระดับเป็น Rank ${check.nextRank}`,
      outcomeText: `${this.state.character.name} ผ่านการทดสอบและได้รับการรับรองเป็นระดับ Rank ${check.nextRank} อย่างเป็นทางการ!`,
      impactList: [`Rank ${check.nextRank}`, 'FAME +8', `MONEY -${check.requirements.examFee}`],
      detail: `${this.state.character.name} ผ่านการทดสอบและได้รับการรับรองเป็นระดับ Rank ${check.nextRank} อย่างเป็นทางการ!`,
      isMajor: true
    });

    Phase10NextGenEngine.syncCanonicalGameState(this.state, { preferMoneyFrom: 'stats' });
    this.autoSave();
    return {
      success: true,
      message: `ขอแสดงความยินดี! คุณผ่านการสอบเลื่อนระดับเป็น Rank ${check.nextRank} แล้ว!`
    };
  }

  public launchDungeonOrGateExpedition(
    dungeonId: string,
    specialEmergencyOverride = false
  ): {
    success: boolean;
    message: string;
  } {
    const ageYears = Math.floor(this.state.character.ageMonths / 12);
    if (ageYears < 15) {
      return { success: false, message: 'ต้องมีอายุอย่างน้อย 15 ปีจึงจะเข้าสำรวจดันเจี้ยนหรือเกตได้' };
    }
    if (this.state.pendingEvent !== null) {
      return { success: false, message: 'กรุณาตัดสินใจเหตุการณ์ปัจจุบันให้เสร็จสิ้นก่อนออกสำรวจ' };
    }
    if (this.state.character.stats.hp < 25) {
      return { success: false, message: 'พลังชีวิต (HP) ต่ำกว่า 25 กรุณาพักฟื้นก่อนเข้าสำรวจพื้นที่อันตราย' };
    }

    const pool =
      this.state.character.world === 'isekai' ? ISEKAI_DUNGEONS : HUNTER_GATES;
    const dungeon = pool.find((d) => d.id === dungeonId);
    if (!dungeon) {
      return { success: false, message: 'ไม่พบข้อมูลดันเจี้ยนหรือเกต' };
    }

    // Phase 3 Section 9.3: Strict Gate / Dungeon Entry Rule Verification
    const entryCheck = CombatResolutionEngine.checkGateEntryEligibility(
      this.state,
      dungeon,
      specialEmergencyOverride
    );
    if (!entryCheck.allowed) {
      return {
        success: false,
        message: entryCheck.reason || 'คุณยังไม่ผ่านเงื่อนไขการเข้าสำรวจดันเจี้ยน/เกตนี้'
      };
    }

    const report = CombatResolutionEngine.resolveDungeonExpedition(
      this.state,
      dungeon,
      this.rng
    );

    const ageMonths = this.state.character.ageMonths % 12;
    this.state.lifeLog.unshift({
      id: report.id,
      tick: this.state.tick,
      ageYears,
      ageMonths,
      category: 'combat',
      eventTypeTag: `สำรวจดันเจี้ยน/เกต (Rank ${dungeon.rank})`,
      title: `บันทึกสำรวจ: ${dungeon.name} [${report.status}]`,
      decisionText: `นำทีมบุกสำรวจ ${dungeon.name}`,
      outcomeText: report.narrativeLog[report.narrativeLog.length - 1],
      impactList: [
        `สถานะ: ${report.status}`,
        ...(report.moneyEarned > 0 ? [`MONEY +${report.moneyEarned}`] : []),
        ...(report.fameEarned > 0 ? [`FAME +${report.fameEarned}`] : []),
        ...(report.meritEarned > 0 ? [`แต้มผลงาน +${report.meritEarned}`] : []),
        ...(report.itemDropped ? [`ได้รับ: ${report.itemDropped}`] : []),
        ...(report.injurySustained ? [`บาดเจ็บ: ${report.injurySustained}`] : [])
      ],
      detail: report.narrativeLog.join(' — '),
      isMajor:
        report.status === 'DEATH' ||
        report.status === 'SEVERE_INJURY' ||
        dungeon.rank === 'S' ||
        dungeon.rank === 'A'
    });

    if (DeathEngine.checkMortality(this.state, this.rng)) {
      Phase97GenerationalEngine.resolveDeathOnce(this.state);
      Phase10NextGenEngine.transitionAutoPlayStatus(this.state, 'ENDED');
    }

    Phase10NextGenEngine.syncCanonicalGameState(this.state, { preferMoneyFrom: 'stats' });
    this.state.rngState = this.rng.getState();
    this.autoSave();

    return {
      success: true,
      message: report.narrativeLog[report.narrativeLog.length - 1]
    };
  }

  public switchCareer(targetCareerId: string): { success: boolean; message: string } {
    const available = CareerEngine.getAvailableCareersForWorld(this.state);
    const match = available.find((a) => a.career.id === targetCareerId);
    if (!match) {
      return { success: false, message: 'ไม่พบสายอาชีพนี้' };
    }
    if (!match.eligible) {
      return {
        success: false,
        message: `ไม่สามารถเปลี่ยนอาชีพได้: ${match.reasons.join(' · ')}`
      };
    }

    CareerEngine.setCareer(this.state, targetCareerId, true);
    const ageYears = Math.floor(this.state.character.ageMonths / 12);
    const ageMonths = this.state.character.ageMonths % 12;

    this.state.lifeLog.unshift({
      id: `log_career_switch_${this.state.tick}`,
      tick: this.state.tick,
      ageYears,
      ageMonths,
      category: 'career',
      eventTypeTag: 'การเปลี่ยนสายอาชีพ',
      title: `เปลี่ยนสายอาชีพเป็น "${match.career.name}"`,
      decisionText: `เลือกเข้าสู่อาชีพ ${match.career.name}`,
      outcomeText: match.career.description,
      impactList: [`อาชีพใหม่: ${match.career.name}`, `รายได้ ${match.career.monthlySalary}/เดือน`],
      detail: match.career.description,
      isMajor: true
    });

    this.autoSave();
    return {
      success: true,
      message: `เข้าดำรงตำแหน่ง "${match.career.name}" เรียบร้อยแล้ว!`
    };
  }

  public buyShopEquipment(itemId: string): { success: boolean; message: string } {
    const shopPool =
      this.state.character.world === 'isekai' ? ISEKAI_SHOP_EQUIPMENT : HUNTER_SHOP_EQUIPMENT;
    const item = shopPool.find((i) => i.id === itemId);
    if (!item) return { success: false, message: 'ไม่พบสินค้าในคลังยุทธภัณฑ์' };

    if (this.state.character.equipment.some((e) => e.id === item.id)) {
      return { success: false, message: 'คุณมียุทธภัณฑ์ชิ้นนี้อยู่ในครอบครองแล้ว' };
    }

    const elig = Phase92AdventureEngine.checkEquipmentEligibility(this.state.character, item);
    if (!elig.allowed) {
      return {
        success: false,
        message: `ยังไม่ผ่านเงื่อนไขการใช้งานยุทธภัณฑ์: ${elig.reasons.join(' · ')}`
      };
    }

    if (this.state.character.stats.money < item.value) {
      return {
        success: false,
        message: `เหรียญไม่พอ (ราคา ${item.value} เหรียญ / มี ${this.state.character.stats.money})`
      };
    }

    Phase10NextGenEngine.recordAtomicTransaction(this.state, {
      transactionId: `tx_shop_equip_${this.state.tick}_${item.id}_${this.state.activeCharacterId || 'player'}`,
      type: 'EXPENSE',
      source: 'คลังยุทธภัณฑ์',
      category: 'EQUIPMENT_PURCHASE',
      amount: item.value,
      relatedEntityId: item.id,
      description: `ซื้อยุทธภัณฑ์ "${item.name}"`
    });
    RPGProgressionEngine.grantEquipmentToCharacter(this.state.character, item);
    Phase10NextGenEngine.syncCanonicalGameState(this.state, { preferMoneyFrom: 'stats' });
    this.autoSave();
    return {
      success: true,
      message: `ซื้อและสวมใส่ "${item.name}" (+${item.powerBonus} พลังรบ) สำเร็จ!`
    };
  }

  public toggleEquipItem(itemId: string): { success: boolean; message: string } {
    const target = this.state.character.equipment.find((e) => e.id === itemId);
    if (!target) {
      return { success: false, message: 'ไม่พบไอเท็มในคลัง' };
    }
    if (!target.equipped) {
      const elig = Phase92AdventureEngine.checkEquipmentEligibility(this.state.character, target);
      if (!elig.allowed) {
        return {
          success: false,
          message: `ไม่สามารถสวมใส่ได้: ${elig.reasons.join(' · ')}`
        };
      }
    }
    RPGProgressionEngine.equipItem(this.state.character, itemId);
    this.autoSave();
    return {
      success: true,
      message: target.equipped ? `สวมใส่ "${target.name}" แล้ว` : `ถอด "${target.name}" แล้ว`
    };
  }

  // =====================================
  // PHASE 9.2 — ADVANCED MISSION, GATE & PARTY ACTIONS
  // =====================================
  public acceptMissionContract(instanceId: string): { success: boolean; message: string } {
    const res = Phase92AdventureEngine.acceptMission(this.state, instanceId);
    if (res.success) {
      this.state.rngState = this.rng.getState();
      this.autoSave();
    }
    return { success: res.success, message: res.message };
  }

  public advanceActiveMissionStage(
    tacticalDecision:
      | 'STANDARD_ADVANCE'
      | 'SCOUT_AND_ANALYZE'
      | 'CAUTIOUS_FORMATION'
      | 'AGGRESSIVE_STRIKE'
      | 'USE_COUNTER_GEAR'
      | 'CALL_SUPPORT'
      | 'TACTICAL_WITHDRAW' = 'STANDARD_ADVANCE'
  ): { success: boolean; completed: boolean; message: string } {
    const res = Phase92AdventureEngine.advanceActiveMissionStage(
      this.state,
      this.rng,
      tacticalDecision
    );
    this.state.rngState = this.rng.getState();
    this.autoSave();
    return {
      success: res.success,
      completed: res.completed,
      message: res.message
    };
  }

  public scoutMissionContract(instanceId: string): { success: boolean; message: string } {
    const res = Phase92AdventureEngine.scoutMissionOrGate(this.state, instanceId);
    if (res.success) {
      this.autoSave();
    }
    return { success: res.success, message: res.message };
  }

  public abandonActiveMissionContract(): { success: boolean; message: string } {
    const res = Phase92AdventureEngine.abandonOrWithdrawActiveMission(this.state, this.rng);
    if (res.success) {
      this.state.rngState = this.rng.getState();
      this.autoSave();
    }
    return res;
  }

  public refreshMissionBoard(): { success: boolean; message: string } {
    Phase92AdventureEngine.refreshAvailableMissions(this.state);
    this.autoSave();
    return {
      success: true,
      message: 'อัปเดตสัญญาภารกิจใหม่จากกระดานสมาคมเรียบร้อยแล้ว'
    };
  }

  public assignNpcPartyRole(npcId: string, role: PartyRoleType): { success: boolean; message: string } {
    const npc = this.state.npcs.find((n) => n.id === npcId && n.alive);
    if (!npc) {
      return { success: false, message: 'ไม่พบสมาชิกปาร์ตี้ที่ระบุ' };
    }
    npc.partyRole = role;
    if (this.state.activeMission) {
      Phase92AdventureEngine.calculateTacticalMatchupModifiers(
        this.state,
        this.state.activeMission
      );
    }
    this.autoSave();
    return {
      success: true,
      message: `กำหนดบทบาทของ ${npc.name} เป็น "${role}" เรียบร้อยแล้ว`
    };
  }

  // =====================================
  // PHASE 9.3 — ADVANCED ORGANIZATION & KINGDOM MANAGEMENT ACTIONS
  // =====================================
  public applyToOrganization(orgId: string): { success: boolean; message: string } {
    const res = Phase93OrganizationEngine.applyToOrganization(this.state, orgId);
    if (res.success) this.autoSave();
    return { success: res.success, message: res.message };
  }

  public leaveOrganization(orgId: string): { success: boolean; message: string } {
    const res = Phase93OrganizationEngine.leaveOrganization(this.state, orgId);
    if (res.success) this.autoSave();
    return { success: res.success, message: res.message };
  }

  public startFoundingOrganization(params: {
    orgType: OrganizationType;
    proposedName: string;
    governanceModel?: OrganizationGovernanceModel;
    regionId?: string;
  }): { success: boolean; message: string; threadId?: string } {
    const res = Phase93OrganizationEngine.startFoundingThread(this.state, params);
    if (res.success) this.autoSave();
    return { success: res.success, message: res.message, threadId: res.data?.threadId };
  }

  public advanceFoundingOrganization(
    threadId: string,
    cofounderNpcIds?: string[]
  ): { success: boolean; message: string; createdOrgId?: string } {
    const res = Phase93OrganizationEngine.advanceFoundingThread(this.state, threadId, {
      cofounderNpcIds
    });
    if (res.success) this.autoSave();
    return {
      success: res.success,
      message: res.message,
      createdOrgId: res.data?.createdOrg?.organizationId
    };
  }

  public recruitNpcToOrganization(
    orgId: string,
    npcId: string,
    positionId?: string,
    offeredSalary?: number
  ): { success: boolean; message: string; decision?: 'ACCEPTED' | 'NEGOTIATE' | 'REJECTED' } {
    const res = Phase93OrganizationEngine.recruitNpcToOrganization(
      this.state,
      orgId,
      npcId,
      positionId,
      offeredSalary
    );
    this.autoSave();
    return { success: res.success, message: res.message, decision: res.data?.decision };
  }

  public promoteOrAppointOrgMember(
    orgId: string,
    targetActorId: string,
    targetPositionId: string
  ): { success: boolean; message: string } {
    const res = Phase93OrganizationEngine.promoteOrAppointMember(
      this.state,
      orgId,
      targetActorId,
      targetPositionId
    );
    if (res.success) this.autoSave();
    return { success: res.success, message: res.message };
  }

  public setOrganizationBudget(
    orgId: string,
    allocation: OrganizationBudgetAllocation
  ): { success: boolean; message: string } {
    const res = Phase93OrganizationEngine.setBudgetAllocation(this.state, orgId, allocation);
    if (res.success) this.autoSave();
    return { success: res.success, message: res.message };
  }

  public withdrawOrganizationDividend(
    orgId: string,
    amount: number
  ): { success: boolean; message: string } {
    const res = Phase93OrganizationEngine.withdrawDividendIfAuthorized(this.state, orgId, amount);
    if (res.success) this.autoSave();
    return { success: res.success, message: res.message };
  }

  public enactOrganizationPolicy(
    orgId: string,
    policyId: OrganizationPolicyId
  ): { success: boolean; message: string } {
    const res = Phase93OrganizationEngine.enactPolicy(this.state, orgId, policyId);
    if (res.success) this.autoSave();
    return { success: res.success, message: res.message };
  }

  public assignOrganizationDelegation(
    orgId: string,
    assigneeNpcId: string,
    taskType: DelegationTaskType,
    allowedBudget?: number
  ): { success: boolean; message: string } {
    const res = Phase93OrganizationEngine.assignDelegatedTask(
      this.state,
      orgId,
      assigneeNpcId,
      taskType,
      allowedBudget
    );
    if (res.success) this.autoSave();
    return { success: res.success, message: res.message };
  }

  public proposeOrganizationProject(
    orgId: string,
    templateId: string,
    assignedNpcIds?: string[]
  ): { success: boolean; message: string } {
    const res = Phase93OrganizationEngine.proposeAndApproveProject(
      this.state,
      orgId,
      templateId,
      assignedNpcIds || []
    );
    if (res.success) this.autoSave();
    return { success: res.success, message: res.message };
  }

  public dispatchOrganizationMission(
    orgId: string,
    params: {
      missionTitle: string;
      rank: RankTier;
      teamActorIds: string[];
      missionBudget?: number;
      gateId?: string;
    }
  ): { success: boolean; message: string } {
    const res = Phase93OrganizationEngine.dispatchGuildMission(
      this.state,
      orgId,
      params,
      this.rng
    );
    this.state.rngState = this.rng.getState();
    this.autoSave();
    return { success: res.success, message: res.message };
  }

  public enrollOrganizationDisciple(
    orgId: string,
    npcId: string,
    curriculumFocus?: string
  ): { success: boolean; message: string } {
    const res = Phase93OrganizationEngine.enrollMagicDisciple(
      this.state,
      orgId,
      npcId,
      curriculumFocus
    );
    if (res.success) this.autoSave();
    return { success: res.success, message: res.message };
  }

  public dissolvePlayerOrganization(orgId: string): { success: boolean; message: string } {
    const auth = Phase93OrganizationEngine.hasAuthority(this.state, orgId, 'player', 'DISSOLVE_ORG');
    if (!auth.allowed) {
      return { success: false, message: auth.reasonThai || 'ไม่มีสิทธิ์ยุบองค์กรนี้' };
    }
    const org = this.state.organizations?.[orgId];
    if (!org) return { success: false, message: 'ไม่พบองค์กรที่ระบุ' };
    Phase93OrganizationEngine.dissolveOrCollapseOrganization(
      this.state,
      org,
      `ผู้นำองค์กร (${this.state.character.name}) สั่งยุติการดำเนินงานอย่างเป็นทางการ`
    );
    this.autoSave();
    return { success: true, message: `ยุติการดำเนินงานของ "${org.name}" และชำระบัญชีเรียบร้อยแล้ว` };
  }

  public interactNpc(
    npcId: string,
    action: SocialInteractionActionType
  ): { success: boolean; message: string } {
    const res = Phase94RelationshipStoryEngine.performContextualSocialInteraction(
      this.state,
      npcId,
      action
    );
    if (res.success) {
      const npc = this.state.npcs.find((n) => n.id === npcId);
      const ageYears = Math.floor(this.state.character.ageMonths / 12);
      const ageMonths = this.state.character.ageMonths % 12;
      if (npc && action !== 'toggle_party') {
        this.state.lifeLog.unshift({
          id: `log_rel_${this.state.tick}_${npcId}_${action}`,
          tick: this.state.tick,
          ageYears,
          ageMonths,
          category: 'relationship',
          eventTypeTag: 'การสานสัมพันธ์ NPC',
          title: `สานสัมพันธ์กับ ${npc.name}`,
          decisionText: `ทำกิจกรรมสานสัมพันธ์ (${action}) กับ ${npc.name}`,
          outcomeText: res.message,
          impactList: [`ความสัมพันธ์ ${npc.name} (${npc.affection}/100)`],
          detail: res.message,
          isMajor: action === 'reconcile' || action === 'mentor_request' || action === 'separate_spouse'
        });
      }
      this.autoSave();
    }
    return { success: res.success, message: res.message };
  }

  public proposeCommitment(params: {
    counterpartyNpcId: string;
    agreementType: CommitmentAgreementType;
    titleThai: string;
    agreedTerms: string;
    durationMonths: number;
    fulfillmentConditions: string;
    requiredResources?: { money?: number };
    autoAccept?: boolean;
  }): { success: boolean; message: string; commitmentId?: string } {
    const res = Phase94RelationshipStoryEngine.proposeCommitment(this.state, params);
    if (res.success) this.autoSave();
    return {
      success: res.success,
      message: res.message,
      commitmentId: res.commitment?.commitmentId,
    };
  }

  public fulfillCommitment(commitmentId: string): { success: boolean; message: string } {
    const res = Phase94RelationshipStoryEngine.fulfillCommitment(this.state, commitmentId);
    if (res.success) this.autoSave();
    return { success: res.success, message: res.message };
  }

  public renegotiateCommitment(
    commitmentId: string,
    extraMonths = 6,
    reasonThai?: string
  ): { success: boolean; message: string } {
    const res = Phase94RelationshipStoryEngine.renegotiateCommitment(
      this.state,
      commitmentId,
      extraMonths,
      reasonThai
    );
    if (res.success) this.autoSave();
    return res;
  }

  public breakCommitment(commitmentId: string, reasonThai?: string): { success: boolean; message: string } {
    const res = Phase94RelationshipStoryEngine.breakCommitment(this.state, commitmentId, reasonThai);
    if (res.success) this.autoSave();
    return res;
  }

  public requestMentorship(
    npcId: string,
    mode: 'become_student' | 'take_disciple'
  ): { success: boolean; message: string } {
    const res = Phase94RelationshipStoryEngine.requestMentorship(this.state, npcId, mode);
    if (res.success) this.autoSave();
    return res;
  }

  public interveneFaction(
    factionId: string,
    mode: 'support' | 'oppose' | 'mediate_peace' | 'join_faction'
  ): { success: boolean; message: string } {
    const res = WorldSimulationEngine.playerInterveneInFaction(this.state, factionId, mode);
    if (res.success) {
      this.autoSave();
    }
    return res;
  }

  // =====================================
  // PHASE 6 — ADVANCED LIFE, CAREER & SOCIETY ACTIONS
  // =====================================
  public enrollEducation(institutionId: string): { success: boolean; message: string } {
    const res = Phase6LifeEngine.enrollInEducation(this.state, institutionId);
    if (res.success) this.autoSave();
    return res;
  }

  public startBusiness(templateId: string): { success: boolean; message: string } {
    const res = Phase6LifeEngine.startNewBusiness(this.state, templateId);
    if (res.success) this.autoSave();
    return res;
  }

  public manageBusiness(
    businessId: string,
    action: 'expand' | 'hire' | 'downsize' | 'sell'
  ): { success: boolean; message: string } {
    const res = Phase6LifeEngine.manageExistingBusiness(this.state, businessId, action);
    if (res.success) this.autoSave();
    return res;
  }

  public buyAsset(templateId: string): { success: boolean; message: string } {
    const res = Phase6LifeEngine.buyPropertyAsset(this.state, templateId);
    if (res.success) this.autoSave();
    return res;
  }

  public sellAsset(assetInstanceId: string): { success: boolean; message: string } {
    const res = Phase6LifeEngine.sellPropertyAsset(this.state, assetInstanceId);
    if (res.success) this.autoSave();
    return res;
  }

  public takeLoan(
    category: 'education' | 'housing' | 'business' | 'emergency' | 'investment',
    amount: number,
    purposeName?: string
  ): { success: boolean; message: string } {
    const res = Phase6LifeEngine.takeLoan(
      this.state,
      amount,
      category,
      purposeName || `สินเชื่อ (${category})`
    );
    if (res.success) this.autoSave();
    return res;
  }

  public repayDebt(
    debtId: string,
    amount: number
  ): { success: boolean; message: string } {
    const res = Phase6LifeEngine.repayDebtManual(this.state, debtId, amount);
    if (res.success) {
      Phase95EconomyEngine.syncAndRecalculateNetWorth(this.state);
      this.autoSave();
    }
    return res;
  }

  public changeLifestyle(tier: LifestyleTier): { success: boolean; message: string } {
    const res = Phase6LifeEngine.changeLifestyle(this.state, tier);
    if (res.success) this.autoSave();
    return res;
  }

  public courtNpc(npcId: string): { success: boolean; message: string } {
    const res = Phase6LifeEngine.courtNpc(this.state, npcId);
    if (res.success) this.autoSave();
    return res;
  }

  public proposeMarriage(npcId: string): { success: boolean; message: string } {
    const res = Phase6LifeEngine.proposeMarriage(this.state, npcId);
    if (res.success) this.autoSave();
    return res;
  }

  public haveChild(customChildName?: string): {
    success: boolean;
    message: string;
  } {
    const res = Phase6LifeEngine.haveChildWithSpouse(this.state, this.rng, customChildName);
    if (res.success) {
      this.state.rngState = this.rng.getState();
      this.autoSave();
    }
    return res;
  }

  public executePoliticalAction(
    action: 'run_for_office' | 'propose_policy' | 'build_coalition' | 'step_down'
  ): { success: boolean; message: string } {
    const res = Phase6LifeEngine.executePoliticalAction(this.state, action);
    if (res.success) this.autoSave();
    return res;
  }

  public switchLifeGoal(goalId: string): { success: boolean; message: string } {
    const res = Phase6LifeEngine.switchActiveLifeGoal(this.state, goalId);
    if (res.success) this.autoSave();
    return res;
  }

  public retireOrBecomeAdvisor(
    mode: 'retire' | 'advisor'
  ): { success: boolean; message: string } {
    const res = Phase6LifeEngine.retireOrBecomeAdvisor(this.state, mode);
    if (res.success) this.autoSave();
    return res;
  }

  public toggleRomanceAndFamilySetting(enabled: boolean): void {
    Phase6LifeEngine.ensurePhase6State(this.state);
    this.state.enableRomanceAndFamilyContent = enabled;
    this.autoSave();
  }

  // =====================================
  // PHASE 6.5: CONTEXTUAL REALISM ACTIONS
  // =====================================
  public travelToLocation(destination: string): {
    success: boolean;
    message: string;
    cost: number;
  } {
    const res = ContextualRealismEngine.travelToLocation(this.state, destination);
    if (res.success) this.autoSave();
    return res;
  }

  public requestNpcAssistance(
    npcId: string,
    requestType: 'borrow_money' | 'guild_recommend' | 'crisis_aid' | 'business_partner'
  ): {
    status: 'ACCEPTED' | 'COUNTER_OFFER' | 'REFUSED';
    title: string;
    narrative: string;
    moneyDelta: number;
    affectionDelta: number;
    trustDelta: number;
  } {
    const res = ContextualRealismEngine.evaluateNpcAgencyRequest(
      this.state,
      npcId,
      requestType,
      this.rng
    );
    this.state.lifeLog.unshift({
      id: `log_npcreq_${this.state.tick}_${npcId}`,
      tick: this.state.tick,
      ageYears: Math.floor(this.state.character.ageMonths / 12),
      ageMonths: this.state.character.ageMonths % 12,
      category: 'relationship',
      eventTypeTag: 'การเจรจาความสัมพันธ์',
      title: res.title,
      detail: res.narrative,
      outcomeText: res.narrative,
      impactList: [
        `ผลลัพธ์: ${res.status}`,
        ...(res.moneyDelta !== 0 ? [`MONEY +${res.moneyDelta}`] : []),
      ],
    });
    this.state.rngState = this.rng.getState();
    this.autoSave();
    return res;
  }

  public setSkillTrainingPriority(skillId: string | null): void {
    this.state.character.skillTrainingPriorityId = skillId;
    this.autoSave();
  }

  public resignCurrentCareer(): { success: boolean; message: string } {
    const { character, careerProgress, personalFinances } = this.state;
    if (
      character.careerId === 'career_child' ||
      character.careerId === 'career_unemployed' ||
      character.careerId === 'common_unemployed' ||
      careerProgress?.isUnemployed
    ) {
      return { success: false, message: 'ปัจจุบันคุณไม่ได้ประกอบอาชีพประจำอยู่แล้ว' };
    }
    const oldCareerName = character.careerName;
    CareerEngine.setCareer(this.state, 'career_unemployed', false);
    if (this.state.careerProgress) {
      this.state.careerProgress.isUnemployed = true;
      this.state.careerProgress.unemployedMonths = 0;
    }
    if (personalFinances) {
      personalFinances.monthlySalaryIncome = 0;
    }
    this.state.lifeLog.unshift({
      id: `log_resign_${this.state.tick}`,
      tick: this.state.tick,
      ageYears: Math.floor(character.ageMonths / 12),
      ageMonths: character.ageMonths % 12,
      category: 'career',
      eventTypeTag: 'ลาออกจากอาชีพ',
      title: `ลาออกจากอาชีพ ${oldCareerName}`,
      detail: `คุณตัดสินใจลาออกจากตำแหน่งในสายอาชีพ ${oldCareerName} และเข้าสู่สถานะว่างงาน/อิสระ`,
      outcomeText: `ยุติการรับเงินเดือนประจำจากอาชีพ ${oldCareerName}`,
      impactList: [`อดีตอาชีพ: ${oldCareerName}`, 'สถานะปัจจุบัน: ว่างงาน'],
    });
    this.autoSave();
    return {
      success: true,
      message: `ลาออกจากอาชีพ ${oldCareerName} เรียบร้อยแล้ว`,
    };
  }

  // =====================================
  // PHASE 9.5: DYNAMIC ECONOMY, TRADE & INDUSTRY ACTIONS
  // =====================================
  public setMarketRegion(regionId: string): { success: boolean; message: string } {
    const res = Phase95EconomyEngine.setPlayerMarketRegion(this.state, regionId);
    if (res.success) this.autoSave();
    return res;
  }

  public buyCommodity(
    commodityId: string,
    quantity: number,
    regionId?: string
  ): { success: boolean; message: string; totalCost?: number } {
    const res = Phase95EconomyEngine.buyCommodityFromMarket(this.state, commodityId, quantity, regionId);
    if (res.success) this.autoSave();
    return res;
  }

  public sellCommodity(
    commodityId: string,
    quantity: number,
    regionId?: string
  ): { success: boolean; message: string; totalRevenue?: number } {
    const res = Phase95EconomyEngine.sellCommodityToMarket(this.state, commodityId, quantity, regionId);
    if (res.success) this.autoSave();
    return res;
  }

  public dispatchShipment(
    commodityId: string,
    quantity: number,
    routeId: string
  ): { success: boolean; message: string } {
    const econ = Phase95EconomyEngine.ensurePhase95State(this.state);
    const route = econ.tradeRoutes.find((r) => r.routeId === routeId);
    const reverseDirection = Boolean(
      route &&
        route.toRegionId === econ.playerCurrentRegionId &&
        route.fromRegionId !== econ.playerCurrentRegionId
    );
    const res = Phase95EconomyEngine.dispatchShipment(
      this.state,
      routeId,
      commodityId,
      quantity,
      reverseDirection,
      true
    );
    if (res.success) this.autoSave();
    return res;
  }

  public createTradeContract(
    commodityId: string,
    quantityPerMonth: number,
    durationMonths: number,
    regionId?: string
  ): { success: boolean; message: string } {
    const res = Phase95EconomyEngine.createTradeContract(
      this.state,
      commodityId,
      quantityPerMonth,
      durationMonths,
      regionId
    );
    if (res.success) this.autoSave();
    return res;
  }

  public cancelTradeContract(contractId: string): { success: boolean; message: string } {
    const res = Phase95EconomyEngine.cancelTradeContract(this.state, contractId);
    if (res.success) this.autoSave();
    return res;
  }

  public runProductionRecipe(
    recipeId: string,
    batches = 1
  ): { success: boolean; message: string } {
    const res = Phase95EconomyEngine.executeProductionBatch(this.state, recipeId, batches);
    if (res.success) this.autoSave();
    return res;
  }

  public foundIndustryBusiness(
    industryId: string,
    customName?: string,
    regionId?: string,
    ownershipPct = 100
  ): { success: boolean; message: string } {
    const res = Phase95EconomyEngine.foundIndustryBusiness(
      this.state,
      industryId,
      regionId,
      customName,
      ownershipPct
    );
    if (res.success) this.autoSave();
    return res;
  }

  public setBusinessStrategy(
    businessId: string,
    strategy: BusinessStrategyType
  ): { success: boolean; message: string } {
    const res = Phase95EconomyEngine.setBusinessStrategy(this.state, businessId, strategy);
    if (res.success) this.autoSave();
    return res;
  }

  public assignBusinessManager(
    businessId: string,
    npcId: string | null
  ): { success: boolean; message: string } {
    const res = Phase95EconomyEngine.assignBusinessManager(this.state, businessId, npcId);
    if (res.success) this.autoSave();
    return res;
  }

  public expandIndustryBusiness(
    businessId: string,
    _capitalInjection?: number
  ): { success: boolean; message: string } {
    const res = Phase95EconomyEngine.startBusinessExpansion(this.state, businessId);
    if (res.success) this.autoSave();
    return res;
  }

  public createHoldingGroup(
    nameThai: string,
    subsidiaryBusinessIds: string[]
  ): { success: boolean; message: string } {
    const res = Phase95EconomyEngine.createHoldingGroup(this.state, nameThai, subsidiaryBusinessIds);
    if (res.success) this.autoSave();
    return res;
  }

  public depositToBank(amount: number): { success: boolean; message: string } {
    const res = Phase95EconomyEngine.depositToBank(this.state, amount);
    if (res.success) this.autoSave();
    return res;
  }

  public withdrawFromBank(amount: number): { success: boolean; message: string } {
    const res = Phase95EconomyEngine.withdrawFromBank(this.state, amount);
    if (res.success) this.autoSave();
    return res;
  }

  public applyForEconomyLoan(
    amount: number,
    termMonthsOrCategory: number | 'education' | 'housing' | 'business' | 'emergency' | 'investment' = 'business',
    purposeThai?: string
  ): { success: boolean; message: string } {
    const category: 'education' | 'housing' | 'business' | 'emergency' | 'investment' =
      typeof termMonthsOrCategory === 'string' ? termMonthsOrCategory : 'business';
    const res = Phase95EconomyEngine.applyForEconomyLoan(this.state, amount, category, purposeThai);
    if (res.success) this.autoSave();
    return res;
  }

  public investInVenture(
    targetId: string,
    targetNameThai: string,
    targetType: InvestmentHoldingRecord['targetType'],
    amount: number,
    ownershipPctRequested: number
  ): { success: boolean; message: string } {
    const econ = Phase95EconomyEngine.ensurePhase95State(this.state);
    const res = Phase95EconomyEngine.investInMarketVenture(this.state, {
      targetId,
      targetNameThai,
      targetType,
      regionId: econ.playerCurrentRegionId,
      amount,
      ownershipPct: ownershipPctRequested
    });
    if (res.success) this.autoSave();
    return res;
  }

  public divestInvestment(investmentId: string): { success: boolean; message: string } {
    const res = Phase95EconomyEngine.divestInvestment(this.state, investmentId);
    if (res.success) this.autoSave();
    return res;
  }

  public startResearchProject(projectId: string): { success: boolean; message: string } {
    const res = Phase95EconomyEngine.startResearchProject(this.state, projectId);
    if (res.success) this.autoSave();
    return res;
  }

  // =====================================
  // PHASE 9.6: GLOBAL POLITICS, DIPLOMACY, CRISES & RECOVERY ACTIONS
  // =====================================
  public executeDiplomaticAction(params: {
    actionType: DiplomaticActionType;
    fromEntityId?: string;
    targetEntityId: string;
    treatyType?: TreatyType;
    conflictId?: string;
    treatyId?: string;
  }): ReturnType<typeof Phase96PoliticsEngine.executeDiplomaticAction> {
    const res = Phase96PoliticsEngine.executeDiplomaticAction(this.state, params);
    if (res.success) this.autoSave();
    return res;
  }

  public setEntityStrategicDirection(
    entityId: string,
    direction: PoliticalStrategicDirection
  ): { success: boolean; message: string } {
    const res = Phase96PoliticsEngine.setEntityStrategicDirection(this.state, entityId, direction);
    if (res.success) this.autoSave();
    return res;
  }

  public contributeToGlobalCrisis(
    crisisId: string,
    amount: number
  ): { success: boolean; message: string } {
    const res = Phase96PoliticsEngine.contributeToGlobalCrisis(this.state, crisisId, amount);
    if (res.success) this.autoSave();
    return res;
  }

  public supportRecoveryProject(
    projectId: string,
    amount: number
  ): { success: boolean; message: string } {
    const res = Phase96PoliticsEngine.supportRecoveryProject(this.state, projectId, amount);
    if (res.success) this.autoSave();
    return res;
  }

  // =====================================
  // SAVE / LOAD / VALIDATION / MIGRATION
  // =====================================
  public autoSave(): void {
    // Phase 9.3.1: No-op in GameEngine.
    // All persistent slot saves MUST flow exclusively through Phase88SaveAndSettingsEngine
    // with slotGeneration, sessionId, and lifeId validation to prevent save resurrection.
  }

  public manualSave(): { success: boolean; message: string } {
    // Phase 9.3.1 Single Source of Truth: persistent saves MUST go through Phase88SaveAndSettingsEngine
    return {
      success: false,
      message: 'กรุณาบันทึกผ่านระบบช่องเซฟหลัก (Save Manager)'
    };
  }

  public loadManualSave(): { success: boolean; message: string } {
    return {
      success: false,
      message: 'กรุณาโหลดข้อมูลผ่านระบบช่องเซฟหลัก (Save Manager)'
    };
  }

  public exportSaveJson(): string {
    return JSON.stringify(this.state, null, 2);
  }

  public importSaveJson(jsonStr: string): { success: boolean; message: string } {
    try {
      const parsed = JSON.parse(jsonStr);
      if (!GameEngine.validateSaveData(parsed)) {
        return {
          success: false,
          message: 'รูปแบบไฟล์ Save JSON ไม่ถูกต้องหรือข้อมูลสำคัญไม่ครบถ้วน'
        };
      }
      this.loadState(parsed);
      this.autoSave();
      return {
        success: true,
        message: `นำเข้าข้อมูลชีวิตของ "${this.state.character.name}" (Version ${this.state.version}) สำเร็จ!`
      };
    } catch {
      return {
        success: false,
        message: 'ไม่สามารถอ่านไฟล์ JSON ได้ กรุณาตรวจสอบรูปแบบข้อความ'
      };
    }
  }

  /**
   * Backward-compatible Save Migration from Phase 1 / Phase 2 / Phase 2.5 / Phase 3 / Phase 4 / Phase 5 to Phase 6 (v6.0.0)
   */
  public static migrateSaveData(state: GameState): GameState {
    assertReadableRuntime(state);
    if (!state.storyMemory) {
      state.storyMemory = {
        flags: { ...(state.storyFlags || {}) },
        majorLifeEvents: [],
        relationshipMemory: [],
        worldImpacts: [],
        eventHistory: [...(state.completedUniqueEvents || [])],
        completedChains: []
      };
    }
    if (!Array.isArray(state.resolvedEventInstances)) {
      state.resolvedEventInstances = [];
    }
    if (state.pendingEvent && !state.pendingEvent.instanceId) {
      state.pendingEvent.instanceId = `evinst_${state.tick}_${state.pendingEvent.eventId}`;
    }
    const validSpeeds: SpeedMultiplier[] = [1, 2, 4, 6, 8, 10];
    if (!validSpeeds.includes(state.speedMultiplier)) {
      state.speedMultiplier = 1;
    }
    if (typeof state.wasAutoRunning !== 'boolean') {
      state.wasAutoRunning = false;
    }
    if (!state.playbackMode) {
      state.playbackMode =
        !state.character.alive || state.status === 'DEAD'
          ? 'ENDED'
          : state.pendingEvent !== null
          ? 'PAUSED_BY_CHOICE'
          : 'MANUAL';
    }
    if (state.pendingEvent !== null && state.playbackMode === 'RUNNING') {
      state.wasAutoRunning = true;
      state.playbackMode = 'PAUSED_BY_CHOICE';
    }

    // Phase 3 & Phase 4 Migration
    CharacterEngine.ensurePhase3CharacterFields(state.character);
    WorldSimulationEngine.ensurePhase4WorldFields(state);

    for (const npc of state.npcs) {
      if (!npc.tier) npc.tier = 1;
      if (typeof npc.knownToPlayer !== 'boolean') npc.knownToPlayer = true;
      if (typeof npc.trust !== 'number') npc.trust = Math.round(npc.affection * 0.8);
      if (!Array.isArray(npc.relationshipTags)) {
        npc.relationshipTags =
          npc.role === 'parent' || npc.role === 'sibling'
            ? ['Family']
            : npc.role === 'rival'
            ? ['Rival']
            : npc.role === 'mentor'
            ? ['Mentor']
            : ['Friend'];
      }
      if (!Array.isArray(npc.relationshipMemories)) npc.relationshipMemories = [];
      if (!Array.isArray(npc.careerHistory)) npc.careerHistory = [npc.careerName];
      if (!Array.isArray(npc.lifeHistory)) npc.lifeHistory = [];
      if (!Array.isArray(npc.parentIds)) npc.parentIds = [];
      if (!Array.isArray(npc.childrenIds)) npc.childrenIds = [];
      if (!Array.isArray(npc.personalityTraits)) npc.personalityTraits = ['รอบคอบ', 'ภักดีต่อองค์กร'];
      if (!npc.location) npc.location = state.world.primaryCityName;
    }
    if (!Array.isArray(state.rivalIds) || state.rivalIds.length === 0) {
      state.rivalIds = state.npcs.filter((n) => n.isRival || n.role === 'rival').map((n) => n.id);
    }

    // Phase 5 Main Story & True Butterfly Effect Migration
    MainStoryDirector.ensureWorldStoryState(state);

    // Phase 6 Advanced Life, Career & Society Migration
    Phase6LifeEngine.ensurePhase6State(state);

    // Phase 6.5 True Life Realism & Contextual Event Engine Migration
    ContextualRealismEngine.ensurePhase65State(state);

    // Phase 7 Content Expansion & Infinite Replayability Migration
    Phase7ContentEngine.ensurePhase7State(state);

    // Phase 8.5 Adaptive Life Story & Power Awareness Migration
    AdaptiveLifeEngine.ensurePhase85State(state);

    // Phase 8.6 World Genesis, Living NPC & True Consequences Migration & Save Repair
    WorldGenesisEngine.repairAndMigrateSaveState(state);

    // Phase 8.7 Awakening State Machine & Skill Library Repair
    Phase87AwakeningAndSkillEngine.syncAndRepairAwakeningConsistency(state);
    Phase87AwakeningAndSkillEngine.ensureAndSimulateNpcSkills(state);

    // Phase 9.1: Migrate any pendingEvent holding deprecated generic special choices
    if (!Array.isArray(state.recentEventMemory)) {
      state.recentEventMemory = [];
    }
    Phase91EventIntelligenceEngine.migratePendingEventOnLoad(state, getEventById);

    // Phase 9.2: Advanced Dungeon, Gate & Adventure Simulation Migration
    Phase92AdventureEngine.ensurePhase92State(state);

    // Phase 9.3: Advanced Organization & Kingdom Management Migration
    Phase93OrganizationEngine.ensurePhase93State(state);

    // Phase 9.4: Advanced Relationships & NPC Personal Story Safe Migration
    Phase94RelationshipStoryEngine.ensurePhase94State(state);

    // Phase 9.5: Dynamic Economy, Trade & Industry Safe Migration
    Phase95EconomyEngine.ensurePhase95State(state);

    // Phase 9.6: Global Politics, Diplomacy & World Conflicts Safe Migration
    Phase96PoliticsEngine.ensurePhase96State(state);

    // Phase 9.7A: Generational Identity, World Time & Milestones Safe Migration
    Phase97GenerationalEngine.ensurePhase97State(state);

    // Phase 9.8A, 9.8B, 9.8C & 9.8D: Separated Power Architecture, Custom Skills, NPC Evolution & Legacy/Schools Safe Migration
    Phase98APowerEvolutionEngine.ensurePhase98AState(state);
    Phase98BCustomSkillEngine.ensurePhase98BState(state);
    Phase98CNpcPowerAndTeachingEngine.ensurePhase98CState(state);
    Phase98DLegacyAndSchoolEngine.ensurePhase98DState(state);
    Phase99ProceduralNarrativeEngine.ensurePhase99State(state);
    Phase10NextGenEngine.ensurePhase10State(state);
    Phase10NextGenEngine.syncCanonicalGameState(state, { preferMoneyFrom: 'stats' });

    // Phase 9.7F: Rehydrate stripped transient indices (e.g. npcRegistry) after load/migration
    Phase97FSaveAndPerformanceEngine.rehydrateTransientIndices(state);

    // Phase 9.2.1: Repair scheduledConsequences & openStoryThreads minAgeMonths & revalidate pendingEvent
    for (const item of state.scheduledConsequences || []) {
      if (!item.resolved && item.forcedEventId) {
        const targetEv = getEventById(item.forcedEventId);
        if (targetEv) {
          const minAgeMonths = ContextualRealismEngine.getEffectiveMinAgeMonths(targetEv);
          const minAgeOffset = Math.max(0, minAgeMonths - state.character.ageMonths);
          item.triggerTick = Math.max(item.triggerTick, state.tick + minAgeOffset);
        }
      }
    }
    for (const thread of state.openStoryThreads || []) {
      if ((thread.status === 'OPEN' || thread.status === 'WAITING') && thread.followUpEventId) {
        const targetEv = getEventById(thread.followUpEventId);
        if (targetEv) {
          const minAgeMonths = ContextualRealismEngine.getEffectiveMinAgeMonths(targetEv);
          const minAgeOffset = Math.max(0, minAgeMonths - state.character.ageMonths);
          if (state.character.ageMonths < minAgeMonths) {
            thread.dueTick = Math.max(thread.dueTick, state.tick + minAgeOffset);
            thread.status = 'WAITING';
          }
        }
      }
    }

    if (state.pendingEvent) {
      ContextualRealismEngine.revalidatePendingEvent(state);
    }
    if (state.pendingEvent) {
      Phase92AdventureEngine.syncPendingEventMissionContext(state);
    }

    // Hotfix 10.5.1 Section 24: Safe Existing Save Repair (clean duplicate/expired optional queues & reconstruct semantic cooldowns)
    Phase1051ChildhoodEventDirector.repairExistingSaveChildhoodState(state);

    // Phase 12.10: Safe Engine 3.0 State Initialization / Migration (preserves IDs, names, worldMonth, milestones)
    SimulationKernel3.ensureEngine2State(state);
    MonthlyDirector3.checkpointPending(state);

    // Phase 7.5 Isekai Death & Reincarnation Prologue Migration (Backward-compatible)
    if (state.previousLife === undefined) {
      state.previousLife = null;
    }
    if (typeof state.isekaiPrologueActive !== 'boolean') {
      state.isekaiPrologueActive = false;
    }
    if (state.character.world !== 'isekai') {
      state.previousLife = null;
      state.isekaiPrologueActive = false;
    }
    if (state.isekaiPrologueActive && state.playbackMode === 'RUNNING') {
      state.playbackMode = 'MANUAL';
      state.wasAutoRunning = false;
    }

    state.version = GAME_SAVE_VERSION;
    state.balanceVersion = BALANCE_CONFIG_VERSION;
    state.phase102Migrated = true;
    return state;
  }

  public recoverBackupSave(): { success: boolean; message: string } {
    return {
      success: false,
      message: 'กรุณากู้คืนข้อมูลสำรองผ่านหน้าจัดการช่องเซฟ (Save Manager)'
    };
  }

  public static validateSaveData(data: unknown): data is GameState {
    if (!data || typeof data !== 'object') return false;
    const obj = data as Record<string, unknown>;
    if (typeof obj.version !== 'string') return false;
    if (typeof obj.seed !== 'number' || typeof obj.tick !== 'number') return false;
    if (!obj.character || typeof obj.character !== 'object') return false;
    const char = obj.character as Record<string, unknown>;
    if (typeof char.name !== 'string' || typeof char.ageMonths !== 'number') return false;
    if (!char.stats || typeof char.stats !== 'object') return false;
    if (!obj.world || typeof obj.world !== 'object') return false;
    if (!Array.isArray(obj.npcs) || !Array.isArray(obj.lifeLog)) return false;
    return true;
  }

  public static saveToLocalStorage(_key: string, _state: GameState): boolean {
    // Phase 9.3.1 Single Source of Truth: direct legacy localStorage writes from GameEngine are disabled
    return false;
  }

  public static loadFromLocalStorage(_key: string): GameState | null {
    // Phase 9.3.1 Single Source of Truth: direct legacy localStorage reads from GameEngine are disabled
    return null;
  }
}
