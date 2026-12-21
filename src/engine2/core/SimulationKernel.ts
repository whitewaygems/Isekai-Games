import { ENGINE_VERSION, ENGINE_SCHEMA_VERSION, NARRATIVE_VERSION, assertReadableRuntime,
  staleCommand, verifyMonthCommit } from './Engine3';
import {
  GameState,
  MonthlyFocusType,
  SaveSlotId,
  SpeedMultiplier
} from '../../types/game';
import { SeededRNG } from '../../utils/rng';
import {
  CareerDiagnosticsReport2,
  CareerProfileReadModel2,
  CommandResult,
  DynamicStoryJournalReadModel,
  Engine2DiagnosticsSnapshot,
  Engine2MigrationRecord,
  Engine2RuntimeState,
  EngineCommand,
  LifeChapterRecord2,
  MultiActorProposalRecord,
  NarrativeCompilerReport,
  NewWorldInitParams,
  NpcCognitionDebugSnapshot,
  NpcObservableProfileView,
  OccupationFamilyId2,
  PHASE_11_1_COGNITION_VERSION,
  PHASE_11_3_SOCIETY_VERSION,
  PHASE_11_4_CAREER_VERSION,
  PHASE_11_5_POWER_VERSION,
  PHASE_11_6_CIVILIZATION_VERSION,
  PHASE_11_7_ECONOMY_VERSION,
  PHASE_11_8_RELATIONSHIP_VERSION,
  PHASE_11_9_DYNASTY_VERSION,
  GlobalEconomyDashboardReadModel2,
  GlobalEconomyDiagnosticsReport2,
  RelationshipHubReadModel3,
  RelationshipDiagnosticsReport3,
  SocialFocusMode3,
  DynastyHubReadModel3,
  DynastyDiagnosticsReport3,
  DynastyFamilyTreeQueryOptions3,
  DynastyFocusMode3,
  SuccessorPreview3,
  Phase12ExtensionContract3,
  PowerDeveloperDiagnosticsReport2,
  PowerExplorerReadModel2,
  CivilizationDiagnosticsReport2,
  CivilizationExplorerReadModel2,
  CivilizationContributionRole2,
  CivilizationCooperationAgreement2,
  KnowledgeDepthLevel2,
  KnowledgeDiffusionTransferRecord2,
  PoliticalTransitionRecord2,
  CustomSkillBlueprintDraft2,
  MissionContextType2,
  ProfessionalOpportunityBoardReadModel2,
  SimulationReadModel,
  SocialProfileReadModel2,
  StoryAuthoringPreviewResult,
  TransactionRecord,
  WorldAndSocietyReadModel2
} from '../types';
import { MultiStreamRng } from './MultiStreamRng';
import { DomainEventBus } from './DomainEventBus';
import { EntityRegistry2 } from './EntityRegistry';
import { SimulationBudgetManager } from './SimulationBudgetManager';
import { NpcCognitionEngine2 } from '../cognition/NpcCognitionEngine2';
import { NpcSocialAndInitiativeEngine } from '../cognition/NpcSocialAndInitiativeEngine';
import { MultiScaleWorldEngine2 } from '../world/MultiScaleWorldEngine2';
import { CausalHistoryEngine } from '../narrative/CausalHistoryEngine';
import { NarrativeEngine3 } from '../narrative/NarrativeEngine3';
import { GameDirector3 } from '../narrative/GameDirector2';
import {
  ensureInfiniteNarrativeState,
  registerCallbackCandidate,
  recordNarrativeFact,
  handleGenerationalNarrativeTransfer,
  respondToOpportunity
} from '../narrative/InfiniteNarrativeSystems';
import {
  buildDynamicStoryJournalReadModel,
  getLifeChapters2ReadOnly,
  StoryAuthoringTools2
} from '../narrative/NarrativeRealizationAndTools';
import { compileAndValidateNarrativeContent } from '../packs/InfiniteNarrativeContentPack';
import { WorldAndContentPackRegistry } from '../packs/WorldAndContentPacks';
import { LivingSocietyEngine2 } from '../society/LivingSocietyEngine2';
import {
  buildSocialProfileReadModel,
  buildWorldAndSocietyReadModel
} from '../society/SocietyReadModelsAndTools';
import { SocietyContentRegistry2, SocietyContentValidationReport2 } from '../packs/SocietyContentPack';
import { ensurePhase113SocietyNarrativePackRegistered } from '../packs/SocietyNarrativePack';
import { AdvancedCareerEngine2 } from '../career/AdvancedCareerEngine2';
import {
  buildCareerProfileReadModel,
  buildProfessionalOpportunityBoardReadModel,
  CareerDeveloperTools2
} from '../career/CareerReadModelsAndTools';
import { CareerContentRegistry2 } from '../packs/CareerContentPack';
import { ensurePhase114CareerNarrativePackRegistered } from '../packs/CareerNarrativePack';
import { UltimatePowerEngine2 } from '../power/UltimatePowerEngine2';
import {
  buildPowerExplorerReadModel,
  PowerDeveloperTools2
} from '../power/PowerReadModelsAndTools';
import { validatePowerContent } from '../packs/PowerContentPack';
import { ensurePhase115PowerNarrativePackRegistered } from '../packs/PowerNarrativePack';
import { CivilizationEvolutionEngine2 } from '../civilization/CivilizationEvolutionEngine2';
import {
  buildCivilizationExplorerReadModel,
  CivilizationDeveloperTools2
} from '../civilization/CivilizationReadModelsAndTools';
import { validateCivilizationContent } from '../packs/CivilizationTechnologyPack';
import { ensurePhase116CivilizationNarrativePackRegistered } from '../packs/CivilizationNarrativePack';
import {
  applyForLoan,
  assignBusinessDelegation,
  bankDepositOrWithdraw,
  cancelMarketOrder,
  createFinancialGoal,
  declareBusinessDividend,
  dispatchEconomyShipment,
  enactTaxOrPublicBudget,
  ensureGlobalEconomyState,
  executeProductionOrder,
  executeStockMarketAction,
  fileInsuranceClaim,
  formCorporateSubsidiary,
  foundBusiness,
  issueOrTradeShares,
  placeMarketOrder,
  processMonthlyGlobalEconomyTick,
  proposeMergerOrAcquisition,
  purchaseInsurancePolicy,
  registerIntellectualProperty,
  repayLoan,
  settleEstateAndSuccession,
  signIpLicenseAgreement,
  updateBusinessStrategy,
  validateGlobalEconomyInvariants,
} from '../economy/GlobalEconomyEngine2';
import {
  buildGlobalEconomyDashboardReadModel,
  GlobalEconomyDeveloperTools2,
} from '../economy/GlobalEconomyReadModelsAndTools';
import { validateGlobalEconomyContent } from '../packs/EconomyFinanceAndTradePack';
import { ensurePhase117EconomyNarrativePackRegistered } from '../packs/EconomyNarrativePack';
import { RelationshipEngine3 } from '../relationship/RelationshipEngine3';
import { RelationshipReadModelsAndTools3 } from '../relationship/RelationshipReadModelsAndTools';
import { validateRelationshipContent3 } from '../packs/RelationshipSocialContentPack';
import { ensurePhase118RelationshipNarrativePackRegistered } from '../packs/RelationshipNarrativePack';
import { DynastyEngine3 } from '../dynasty/DynastyEngine3';
import {
  buildDynastyDiagnosticsReport3,
  buildDynastyHubReadModel3,
  buildSuccessorPreviews3,
} from '../dynasty/DynastyReadModelsAndTools';
import { validateDynastyContent3 } from '../packs/DynastyContentPack';
import { ensurePhase119DynastyNarrativePackRegistered } from '../packs/DynastyNarrativePack';
import { LifeSimulationEngine } from '../../engine/LifeSimulationEngine';
import { MonthlyDirector3 } from '../../engine/MonthlyDirector3';
import { Phase1051ChildhoodEventDirector } from '../../engine/Phase1051ChildhoodEventDirector';
import { TimeEngine } from '../../engine/TimeEngine';
import { Phase104ReleaseCandidateEngine } from '../../engine/Phase104ReleaseCandidateEngine';

const MAX_PROCESSED_COMMANDS = 400;
const MAX_RECENT_TRANSACTIONS = 120;

let defaultSubscribersRegistered = false;

function registerCoreDomainSubscribers(): void {
  if (defaultSubscribersRegistered) return;
  defaultSubscribersRegistered = true;

  // Subscriber 1: Sync EntityRegistry on NPC travel or succession
  DomainEventBus.registerSubscriber({
    subscriberId: 'sub_entity_registry_sync',
    order: 10,
    eventTypes: ['NpcMovedLocation', 'CharacterDied', 'OrganizationLeaderChanged', 'SuccessorTransferred'],
    handle: (ev, state) => {
      if (!state.engine2) return;
      if (ev.eventType === 'CharacterDied') {
        for (const id of ev.affectedEntityIds) {
          EntityRegistry2.retireEntity(state.engine2.entityRegistry, id, ev.worldMonth);
        }
      } else {
        EntityRegistry2.syncFromGameState(state.engine2.entityRegistry, state);
      }
    }
  });

  // Subscriber 2: Record high-importance memories on ResearchCompleted / MarketShockOccurred
  DomainEventBus.registerSubscriber({
    subscriberId: 'sub_cognition_knowledge_propagation',
    order: 20,
    eventTypes: ['ResearchCompleted', 'MarketShockOccurred', 'FirstGateOpened'],
    handle: (ev, state) => {
      if (!state.engine2) return;
      const e2 = state.engine2;
      if (ev.eventType === 'ResearchCompleted') {
        for (const actorId of ev.affectedEntityIds) {
          const prof = e2.npcCognitionById[actorId];
          if (prof) {
            NpcCognitionEngine2.addStructuredMemory(prof, {
              memoryType: 'KNOWLEDGE_DISCOVERY',
              originRecordId: ev.causalOriginId,
              actorIds: ev.affectedEntityIds,
              worldMonth: ev.worldMonth,
              context: String(ev.payload.nameTh || 'การค้นพบทางวิชาการ'),
              actualOutcome: 'โครงการวิจัยบรรลุผลสำเร็จ',
              importance: 8
            });
          }
        }
      }
    }
  });
}

export interface KernelHostAdapter {
  createNewLifeState: (params: NewWorldInitParams) => GameState;
  getState: () => GameState;
  setState: (next: GameState) => void;
  getRng: () => SeededRNG;
  setMonthlyFocus: (focus: MonthlyFocusType) => { success: boolean; message: string };
  selectEventChoice: (choiceId: string) => { success: boolean; message: string };
  continueAfterChoiceOutcome: () => { resumedAuto: boolean };
  setSpeedMultiplier: (speed: SpeedMultiplier) => void;
  toggleUserAutoPlay: () => string;
  transferToSuccessor: (successorNpcId: string) => { success: boolean; message: string; generationNumber?: number };
}

/**
 * Simulation Kernel 3.0. The historical module path is retained for existing consumers.
 * Decoupled from React lifecycle — runs identically under Gameplay UI, Headless Tests,
 * Scalability Benchmarks, and Developer Scenario Runners.
 */
export class SimulationKernel3 {
  private host: KernelHostAdapter;
  private budgetManager: SimulationBudgetManager;
  private multiRng: MultiStreamRng;
  private boundRngStreamsRef: Engine2RuntimeState['rngStreams'] | null = null;
  private isProcessingCommand = false;
  private static commandSeq = 0;

  constructor(host: KernelHostAdapter, budgetManager?: SimulationBudgetManager) {
    registerCoreDomainSubscribers();
    this.host = host;
    this.budgetManager = budgetManager || new SimulationBudgetManager();
    const st = this.host.getState();
    const e2 = SimulationKernel3.ensureEngine2State(st);
    this.multiRng = new MultiStreamRng(st.seed || 100001, e2.rngStreams);
    this.boundRngStreamsRef = e2.rngStreams;
  }

  private syncMultiRngWithState(state: GameState, e2: Engine2RuntimeState): void {
    if (this.boundRngStreamsRef !== e2.rngStreams) {
      this.multiRng = new MultiStreamRng(state.seed || 100001, e2.rngStreams);
      this.boundRngStreamsRef = e2.rngStreams;
    }
  }

  public static createInitialEngine2State(state: GameState): Engine2RuntimeState {
    const worldPack = WorldAndContentPackRegistry.getWorldPackByType(state.character.world);
    const rngStreams = MultiStreamRng.createInitialState(state.seed || 100001);
    const entityRegistry = EntityRegistry2.createInitialState();
    const multiScaleWorld = MultiScaleWorldEngine2.createInitialMultiScaleWorld(state);

    const e2: Engine2RuntimeState = {
      engineVersion: ENGINE_VERSION,
      schemaVersion: ENGINE_SCHEMA_VERSION,
      stateRevision: 1,
      worldPackId: worldPack.id,
      loadedContentPackIds: WorldAndContentPackRegistry.getLoadedContentPackIds(),
      rngStreams,
      processedCommandIds: [],
      recentTransactions: [],
      eventBus: DomainEventBus.createInitialState(),
      entityRegistry,
      npcCognitionById: {},
      knowledgeByOwnerId: {},
      beliefsByOwnerId: {},
      activeActions: [],
      multiScaleWorld,
      causalHistory: [],
      historicalArchives: [],
      continuousStories: [],
      arbitrationTraces: [],
      storyletLastTriggeredMonth: {},
      lastTickDurationMs: 0,
      lastStageDurationsMs: {},
      migrationRecords: [],
      cognitionVersion: PHASE_11_1_COGNITION_VERSION,
      npcInitiatives: [],
      multiActorProposals: [],
      npcPersonalStories2: [],
      informationPropagationDedup: {},
      npcInventedSkills: []
    };

    EntityRegistry2.syncFromGameState(e2.entityRegistry, state);
    ensurePhase113SocietyNarrativePackRegistered();
    ensurePhase114CareerNarrativePackRegistered();
    ensurePhase115PowerNarrativePackRegistered();
    ensurePhase116CivilizationNarrativePackRegistered();
    ensurePhase117EconomyNarrativePackRegistered();
    ensurePhase118RelationshipNarrativePackRegistered();
    ensurePhase119DynastyNarrativePackRegistered();
    ensureInfiniteNarrativeState(state, e2);
    LivingSocietyEngine2.ensureLivingSocietyState(state, e2);
    AdvancedCareerEngine2.ensureCareerSimulationState(state, e2);
    UltimatePowerEngine2.ensureUltimatePowerState(state, e2);
    CivilizationEvolutionEngine2.ensureCivilizationState(state, e2);
    ensureGlobalEconomyState(state, e2);
    RelationshipEngine3.ensureRelationshipState3(state, e2);
    DynastyEngine3.ensureDynastyState3(state, e2);
    NarrativeEngine3.ensureNarrative3State(state, e2);
    return e2;
  }

  /**
   * Upgrade an existing 2.x world in place. Only initialize all domains for pre-kernel saves.
   * Preserves World ID, Character IDs, NPC Names, Family Graph, World Month, AgeMonths,
   * Money, Inventory, Skills, Blessing/Awakening results, First Gate status, and Pending Events.
   * Never re-rolls history or names; never fabricates retroactive NPC memories or portfolios; rolls back on error.
   */
  public static ensureEngine2State(state: GameState): Engine2RuntimeState {
    assertReadableRuntime(state);
    if (state.engine2) {
      const legacy = state.engine2;
      if (!legacy.rngStreams) legacy.rngStreams = MultiStreamRng.createInitialState(state.seed || 100001);
      if (!legacy.storyletLastTriggeredMonth) legacy.storyletLastTriggeredMonth = {};
      if (!Number.isSafeInteger(legacy.stateRevision)) legacy.stateRevision = 1;
      // Ensure required sub-structures exist after partial deserialization
      if (!state.engine2.eventBus) state.engine2.eventBus = DomainEventBus.createInitialState();
      if (!state.engine2.entityRegistry) state.engine2.entityRegistry = EntityRegistry2.createInitialState();
      if (!state.engine2.multiScaleWorld) {
        state.engine2.multiScaleWorld = MultiScaleWorldEngine2.createInitialMultiScaleWorld(state);
      }
      if (!state.engine2.npcCognitionById) state.engine2.npcCognitionById = {};
      if (!state.engine2.knowledgeByOwnerId) state.engine2.knowledgeByOwnerId = {};
      if (!state.engine2.beliefsByOwnerId) state.engine2.beliefsByOwnerId = {};
      if (!Array.isArray(state.engine2.causalHistory)) state.engine2.causalHistory = [];
      if (!Array.isArray(state.engine2.historicalArchives)) state.engine2.historicalArchives = [];
      if (!Array.isArray(state.engine2.continuousStories)) state.engine2.continuousStories = [];
      if (!Array.isArray(state.engine2.arbitrationTraces)) state.engine2.arbitrationTraces = [];
      if (!Array.isArray(state.engine2.processedCommandIds)) state.engine2.processedCommandIds = [];
      if (!Array.isArray(state.engine2.recentTransactions)) state.engine2.recentTransactions = [];
      if (!Array.isArray(state.engine2.migrationRecords)) state.engine2.migrationRecords = [];
      if (!Array.isArray(state.engine2.npcInitiatives)) state.engine2.npcInitiatives = [];
      if (!Array.isArray(state.engine2.multiActorProposals)) state.engine2.multiActorProposals = [];
      if (!Array.isArray(state.engine2.npcPersonalStories2)) state.engine2.npcPersonalStories2 = [];
      if (!state.engine2.informationPropagationDedup) state.engine2.informationPropagationDedup = {};
      if (!Array.isArray(state.engine2.npcInventedSkills)) state.engine2.npcInventedSkills = [];

      // Ensure Phase 11.2..11.7 runtime states without fabricating retroactive history
      ensurePhase113SocietyNarrativePackRegistered();
      ensurePhase114CareerNarrativePackRegistered();
      ensurePhase115PowerNarrativePackRegistered();
      ensurePhase116CivilizationNarrativePackRegistered();
      ensurePhase117EconomyNarrativePackRegistered();
      ensurePhase118RelationshipNarrativePackRegistered();
      ensurePhase119DynastyNarrativePackRegistered();
      ensureInfiniteNarrativeState(state, state.engine2);
      LivingSocietyEngine2.ensureLivingSocietyState(state, state.engine2);
      AdvancedCareerEngine2.ensureCareerSimulationState(state, state.engine2);
      UltimatePowerEngine2.ensureUltimatePowerState(state, state.engine2);
      CivilizationEvolutionEngine2.ensureCivilizationState(state, state.engine2);
      ensureGlobalEconomyState(state, state.engine2);
      RelationshipEngine3.ensureRelationshipState3(state, state.engine2);
      DynastyEngine3.ensureDynastyState3(state, state.engine2);

      // Saves from 12.10 can already have the current schema but lack this runtime.
      // Keep state.narrative3 (the player's chronicle) separate from the engine state.
      if (!legacy.narrative3) {
        NarrativeEngine3.migrateSaveToNarrative3(state, legacy, legacy.schemaVersion);
      } else {
        NarrativeEngine3.ensureNarrative3State(state, legacy);
      }

      // Preserve the 11.9 dynasty migration record and the Phase 12 journal.
      if (legacy.schemaVersion !== ENGINE_SCHEMA_VERSION || legacy.engineVersion !== ENGINE_VERSION) {
        const prevSchema = state.engine2.schemaVersion || '11.8.0';
        const [major, minor] = prevSchema.split('.').map(Number);
        if (major < 11 || (major === 11 && minor < 9)) {
          DynastyEngine3.migrateLegacySaveToDynasty3(state, state.engine2, prevSchema);
        }
        legacy.engineVersion = ENGINE_VERSION;
        state.engine2.schemaVersion = ENGINE_SCHEMA_VERSION;
        state.engine2.cognitionVersion = PHASE_11_1_COGNITION_VERSION;
        if (state.engine2.livingSociety) {
          state.engine2.livingSociety.societyVersion = PHASE_11_3_SOCIETY_VERSION;
        }
        if (state.engine2.careerSimulation) {
          state.engine2.careerSimulation.version = PHASE_11_4_CAREER_VERSION;
        }
        if (state.engine2.ultimatePower) {
          state.engine2.ultimatePower.version = PHASE_11_5_POWER_VERSION;
        }
        if (state.engine2.civilization) {
          state.engine2.civilization.version = PHASE_11_6_CIVILIZATION_VERSION;
        }
        if (state.engine2.globalEconomy) {
          state.engine2.globalEconomy.version = PHASE_11_7_ECONOMY_VERSION;
        }
        if (state.engine2.relationship3) {
          state.engine2.relationship3.version = PHASE_11_8_RELATIONSHIP_VERSION;
        }
        if (state.engine2.dynasty3) {
          state.engine2.dynasty3.version = PHASE_11_9_DYNASTY_VERSION;
        }
        state.engine2.migrationRecords.push({
          fromSchemaVersion: prevSchema,
          toSchemaVersion: ENGINE_SCHEMA_VERSION,
          migratedAtIso: new Date().toISOString(),
          worldId: state.worldId || state.world?.worldId || 'world_migrated',
          worldMonth: state.tick,
          preservedCharacterId: state.character?.characterId || state.activeCharacterId || 'player_gen_1',
          preservedNpcCount: (state.npcs || []).length,
          invariantsPassed: true,
          notes: [
            `Migrated safely from ${prevSchema} to ${ENGINE_SCHEMA_VERSION} (Ultimate Game Engine 3.0)`,
            'Preserved NPC IDs, cultural names, family graph, pending choices, First Gate state, canonical money, and RNG without re-rolling or fabricating history'
          ]
        });
      }
      if (legacy.infiniteNarrative && legacy.infiniteNarrative.narrativeVersion !== NARRATIVE_VERSION) {
        legacy.infiniteNarrative.narrativeVersion = NARRATIVE_VERSION;
      }
      return legacy;
    }

    const fromSchema = state.version || 'pre-11';
    const e2 = this.createInitialEngine2State(state);

    const migRec: Engine2MigrationRecord = {
      fromSchemaVersion: fromSchema,
      toSchemaVersion: ENGINE_SCHEMA_VERSION,
      migratedAtIso: new Date().toISOString(),
      worldId: state.worldId || state.world?.worldId || 'world_migrated',
      worldMonth: state.tick,
      preservedCharacterId: state.character?.characterId || state.activeCharacterId || 'player_gen_1',
      preservedNpcCount: (state.npcs || []).length,
      invariantsPassed: true,
      notes: [
        'Initialized Ultimate Game Engine 3.0',
        'Preserved Character ID, NPC cultural names, World Month, Blessing/Awakening & First Gate state'
      ]
    };
    e2.migrationRecords.push(migRec);
    state.engine2 = e2;
    return e2;
  }

  /**
   * Safe transactional pre-Phase-11 migration with backup & rollback verification (Section 43).
   */
  public static migrateSaveWithVerification(sourceState: GameState): {
    success: boolean;
    migratedState: GameState;
    backupSnapshot: GameState;
    record?: Engine2MigrationRecord;
    error?: string;
  } {
    const backupSnapshot = structuredClone(sourceState);
    try {
      const working: GameState = structuredClone(sourceState);
      const beforeCharId = working.character.characterId || working.activeCharacterId;
      const beforeWorldMonth = working.tick;
      const beforeAgeMonths = working.character.ageMonths;
      const beforeMoney = working.character.stats.money;
      const beforeFirstGate = Boolean(working.world.firstGateOpened);
      const beforeNpcNames = working.npcs.map((n) => `${n.id}:${n.name}`);
      const beforePendingId = sourceState.pendingEvent?.eventId || null;
      const pendingInstance = working.pendingEvent?.instanceId;
      const rng = working.rngState;
      const streams = working.engine2?.rngStreams;
      const beforeStreams = streams && JSON.stringify(streams);
      const journal = JSON.stringify(working.narrative3);

      const e2 = this.ensureEngine2State(working);
      Phase1051ChildhoodEventDirector.repairExistingSaveChildhoodState(working);
      MonthlyDirector3.checkpointPending(working);

      // Post-migration invariant verification
      const afterNpcNames = working.npcs.map((n) => `${n.id}:${n.name}`);
      const invariantsOk =
        (working.character.characterId || working.activeCharacterId) === beforeCharId &&
        working.tick === beforeWorldMonth &&
        working.character.ageMonths === beforeAgeMonths &&
        working.character.stats.money === beforeMoney &&
        Boolean(working.world.firstGateOpened) === beforeFirstGate &&
        beforeNpcNames.length === afterNpcNames.length &&
        beforeNpcNames.every((v, i) => v === afterNpcNames[i]) &&
        (working.pendingEvent?.eventId || null) === beforePendingId &&
        working.pendingEvent?.instanceId === pendingInstance &&
        working.rngState === rng && (!streams || JSON.stringify(e2.rngStreams) === beforeStreams) &&
        JSON.stringify(working.narrative3) === journal;

      if (!invariantsOk) {
        return {
          success: false,
          migratedState: backupSnapshot,
          backupSnapshot,
          error: 'POST_MIGRATION_INVARIANT_MISMATCH'
        };
      }

      const rec = e2.migrationRecords[e2.migrationRecords.length - 1];
      return { success: true, migratedState: working, backupSnapshot, record: rec };
    } catch (err) {
      return {
        success: false,
        migratedState: backupSnapshot,
        backupSnapshot,
        error: err instanceof Error ? err.message : String(err)
      };
    }
  }

  public initializeWorld(params: NewWorldInitParams): GameState {
    const state = this.host.createNewLifeState(params);
    const e2 = SimulationKernel3.ensureEngine2State(state);
    this.multiRng = new MultiStreamRng(state.seed, e2.rngStreams);
    e2.rngStreams = this.multiRng.snapshot();
    return state;
  }

  public loadSnapshot(snapshot: GameState): GameState {
    const res = SimulationKernel3.migrateSaveWithVerification(snapshot);
    if (!res.success) throw new Error(res.error || 'MIGRATION_FAILED');
    this.host.setState(res.migratedState);
    const e2 = SimulationKernel3.ensureEngine2State(this.host.getState());
    this.multiRng = new MultiStreamRng(this.host.getState().seed, e2.rngStreams);
    return this.host.getState();
  }

  public createSnapshot(): GameState {
    const st = this.host.getState();
    const e2 = SimulationKernel3.ensureEngine2State(st);
    this.syncMultiRngWithState(st, e2);
    e2.rngStreams = this.multiRng.snapshot();
    this.boundRngStreamsRef = e2.rngStreams;
    return structuredClone(st);
  }

  public static makeCommandId(prefix: string): string {
    SimulationKernel3.commandSeq += 1;
    return `cmd_${prefix}_${Date.now()}_${SimulationKernel3.commandSeq}`;
  }

  /**
   * Central Command & Transaction Processor (Section 8):
   * RECEIVE -> VALIDATE -> PLAN -> CHECK_INVARIANTS -> COMMIT -> PUBLISH_DOMAIN_EVENTS -> UPDATE_READ_MODELS
   */
  public dispatchCommand<TPayload = Record<string, unknown>, TData = Record<string, unknown>>(
    command: EngineCommand<TPayload>
  ): CommandResult<TData> {
    const state = this.host.getState();
    const e2 = SimulationKernel3.ensureEngine2State(state);

    // Idempotency guard: duplicate commandId NEVER executes twice!
    if (e2.processedCommandIds.includes(command.commandId)) {
      this.recordTransaction(e2, {
        transactionId: `tx_replay_${command.commandId}`,
        commandId: command.commandId,
        commandType: command.commandType,
        worldMonth: state.tick,
        actorId: command.actorId,
        stateRevisionBefore: e2.stateRevision,
        stateRevisionAfter: e2.stateRevision,
        status: 'IDEMPOTENT_REPLAY',
        affectedDomains: [],
        reason: 'DUPLICATE_COMMAND_ID_REPLAY'
      });
      return {
        success: true,
        commandId: command.commandId,
        idempotentReplay: true,
        stateRevision: e2.stateRevision,
        message: 'คำสั่งนี้ถูกประมวลผลไปแล้ว (Idempotent Replay)',
        emittedDomainEventIds: []
      };
    }

    if (this.isProcessingCommand) {
      return {
        success: false,
        commandId: command.commandId,
        stateRevision: e2.stateRevision,
        message: 'Kernel กำลังประมวลผลคำสั่งอื่นอยู่',
        emittedDomainEventIds: []
      };
    }

    if (staleCommand(state, command)) {
      return {
        success: false, commandId: command.commandId, stateRevision: e2.stateRevision,
        message: 'คำสั่งนี้มาจากเดือนหรือตัวละครก่อนหน้า', emittedDomainEventIds: []
      };
    }

    // Optimistic concurrency revision check if caller supplied expectedStateRevision
    if (
      command.expectedStateRevision !== undefined &&
      command.expectedStateRevision !== e2.stateRevision
    ) {
      this.recordTransaction(e2, {
        transactionId: `tx_rej_${command.commandId}`,
        commandId: command.commandId,
        commandType: command.commandType,
        worldMonth: state.tick,
        actorId: command.actorId,
        stateRevisionBefore: e2.stateRevision,
        stateRevisionAfter: e2.stateRevision,
        status: 'REJECTED',
        affectedDomains: [],
        reason: `STATE_REVISION_MISMATCH:${command.expectedStateRevision}!=${e2.stateRevision}`
      });
      return {
        success: false,
        commandId: command.commandId,
        stateRevision: e2.stateRevision,
        message: 'สถานะโลกมีการเปลี่ยนแปลงแล้ว กรุณาลองใหม่อีกครั้ง',
        emittedDomainEventIds: []
      };
    }

    if (command.commandType === 'ResolveChoice' && (!state.pendingEvent ||
        state.lastOutcomeBanner || state.status !== 'PLAYING' || !state.character.alive)) {
      return {
        success: false, commandId: command.commandId, stateRevision: e2.stateRevision,
        message: 'ไม่มีเหตุการณ์ที่รอการตัดสินใจ', emittedDomainEventIds: []
      };
    }

    this.syncMultiRngWithState(state, e2);
    const revBefore = e2.stateRevision;
    const busPublishedBefore = e2.eventBus.totalPublished;

    // A choice can mutate many domains before the final journal entry. Back it up once.
    const needsAtomicBackup =
      command.commandType !== 'AdvanceMonth' &&
      command.commandType !== 'ChangeFocus';
    const rollbackSnapshot = needsAtomicBackup ? structuredClone(state) : null;
    const rollbackRngState = this.host.getRng().getState();
    const rollbackStreams = this.multiRng.snapshot();
    this.isProcessingCommand = true;

    try {
      let success = true;
      let message = 'ดำเนินการเรียบร้อย';
      let data: Record<string, unknown> = {};
      const affectedDomains: string[] = [];

      switch (command.commandType) {
        case 'AdvanceMonth': {
          const tickRes = this.executeDeterministicMonthlyPipeline();
          success = tickRes.advanced;
          message = tickRes.reason || 'เดินเวลา 1 เดือนเรียบร้อย';
          data = tickRes as unknown as Record<string, unknown>;
          affectedDomains.push('time', 'character', 'npc', 'world', 'narrative');
          break;
        }
        case 'ChangeFocus': {
          const focus = (command.payload as { focus: MonthlyFocusType }).focus;
          const r = this.host.setMonthlyFocus(focus);
          success = r.success;
          message = r.message;
          affectedDomains.push('character');
          break;
        }
        case 'ResolveChoice': {
          const choiceId = (command.payload as { choiceId: string }).choiceId;
          const active = state.pendingEvent!;
          const evId = active.eventId;
          const actorId = active.targetNpcId;
          const affected = actorId && actorId !== command.actorId ? [command.actorId, actorId] : [command.actorId];
          const r = this.host.selectEventChoice(choiceId);
          success = r.success;
          message = r.message;
          if (r.success) {
            const cRec = CausalHistoryEngine.recordConsequence(e2, {
              worldId: state.worldId || state.world.worldId || 'world_main',
              worldMonth: state.tick,
              actorIds: [command.actorId],
              affectedEntityIds: affected,
              sourceActionId: command.commandId,
              effectType: 'PLAYER_CHOICE_RESOLVED',
              beforeValues: { eventId: evId },
              afterValues: { choiceId, resolved: true },
              causalRelationship: 'DIRECT_CAUSE',
              summaryTh: active.title + ' — ' + (state.lastOutcomeBanner?.choiceText || choiceId)
            });
            if (evId.startsWith('p12_')) {
              recordNarrativeFact(state, e2, {
                factType: 'CHRONICLE_' + evId, layer: 'OBSERVED_FACT', subjectIds: affected,
                sourceRecordIds: [cRec.recordId], knownValue: choiceId, summaryTh: cRec.summaryTh,
                visibilityScope: 'PRIVATE', verificationStatus: 'VERIFIED'
              });
              const actor = actorId && state.npcs.find(n => n.id === actorId && n.alive);
              if (actor) registerCallbackCandidate(state, e2, {
                originRecordId: cRec.recordId, actorId: actor.id, actorNameTh: actor.name,
                callbackType: 'chronicle', memoryRelevanceScore: 75,
                summaryTh: 'เมื่ออายุ ' + Math.floor(state.character.ageMonths / 12) +
                  ' ปี คุณกับ' + actor.name + ' เคยผ่านเหตุการณ์ “' + active.title + '” มาด้วยกัน'
              });
            }
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'PlayerDecisionCommitted',
              causalOriginId: cRec.recordId,
              worldMonth: state.tick,
              affectedEntityIds: affected,
              payload: { eventId: evId, choiceId, actorId }
            });
          }
          affectedDomains.push('narrative', 'character');
          break;
        }
        case 'ResumePendingDecision': {
          const r = this.host.continueAfterChoiceOutcome();
          success = true;
          data = r;
          affectedDomains.push('narrative');
          break;
        }
        case 'SetSpeedMultiplier': {
          const speed = (command.payload as { speed: SpeedMultiplier }).speed;
          this.host.setSpeedMultiplier(speed);
          affectedDomains.push('time');
          break;
        }
        case 'ToggleAutoPlay': {
          const mode = this.host.toggleUserAutoPlay();
          data = { playbackMode: mode };
          affectedDomains.push('time');
          break;
        }
        case 'BindActiveSlot': {
          const slotId = (command.payload as { slotId: SaveSlotId }).slotId;
          state.activeSlotId = slotId;
          affectedDomains.push('persistence');
          break;
        }
        case 'PurchaseResource': {
          const p = command.payload as { settlementId?: string; resourceId: string; quantity: number; simulateFailureAfterDebit?: boolean };
          const qty = Math.max(1, Math.floor(p.quantity || 1));
          const market =
            (p.settlementId && e2.multiScaleWorld.marketsBySettlementId[p.settlementId]) ||
            Object.values(e2.multiScaleWorld.marketsBySettlementId)[0];
          if (!market) {
            success = false;
            message = 'ไม่พบตลาดท้องถิ่น';
            break;
          }
          const unitPrice = market.priceByResource[p.resourceId] || 20;
          const totalCost = unitPrice * qty;
          const stock = market.stockByResource[p.resourceId] || 0;
          if (state.character.stats.money < totalCost || stock < qty) {
            success = false;
            message = 'เงินหรือสินค้าคงคลังไม่เพียงพอ';
            break;
          }
          // Debit money first
          state.character.stats.money -= totalCost;
          if (p.simulateFailureAfterDebit) {
            throw new Error('SIMULATED_DELIVERY_FAILURE_FOR_ATOMIC_ROLLBACK');
          }
          market.stockByResource[p.resourceId] = stock - qty;
          e2.multiScaleWorld.recentResourceFlows.unshift({
            flowId: `flow_buy_${state.tick}_${command.commandId}`,
            worldMonth: state.tick,
            sourceEntityId: market.settlementId,
            targetEntityId: command.actorId,
            resourceId: p.resourceId,
            quantity: qty,
            unitPrice,
            totalValue: totalCost,
            flowType: 'TRADE',
            causalOriginId: command.commandId
          });
          DomainEventBus.publish(e2.eventBus, {
            eventType: 'ResourceTransferred',
            causalOriginId: command.commandId,
            worldMonth: state.tick,
            affectedEntityIds: [command.actorId, market.settlementId],
            payload: { resourceId: p.resourceId, quantity: qty, totalCost }
          });
          data = { resourceId: p.resourceId, quantity: qty, totalCost };
          affectedDomains.push('economy', 'character');
          break;
        }
        case 'EstablishBusiness': {
          const p = command.payload as {
            nameTh: string;
            settlementId?: string;
            inputResourceId?: string;
            outputResourceId?: string;
            initialCapital: number;
            managerId?: string;
          };
          const capital = Math.max(200, p.initialCapital || 500);
          if (state.character.stats.money < capital) {
            success = false;
            message = 'เงินทุนไม่เพียงพอสำหรับการตั้งกิจการ';
            break;
          }
          const settlementId =
            p.settlementId || Object.keys(e2.multiScaleWorld.marketsBySettlementId)[0] || 'loc_capital';
          const bizId = EntityRegistry2.allocateStableId(e2.entityRegistry, 'business', state.tick);
          state.character.stats.money -= capital;
          e2.multiScaleWorld.businessesById[bizId] = {
            businessId: bizId,
            nameTh: p.nameTh || 'กิจการท้องถิ่น',
            ownerId: command.actorId,
            managerId: p.managerId || command.actorId,
            settlementId,
            employeeIds: [],
            inputResourceId: p.inputResourceId || 'res_iron',
            outputResourceId: p.outputResourceId || 'res_goods',
            inventoryInput: 0,
            inventoryOutput: 0,
            cashBalance: capital,
            monthlyCapacity: 8,
            competitionPressure: 25,
            foundedWorldMonth: state.tick,
            status: 'ACTIVE'
          };
          EntityRegistry2.upsertEntity(e2.entityRegistry, {
            id: bizId,
            namespace: 'business',
            status: 'ACTIVE',
            createdWorldMonth: state.tick,
            updatedWorldMonth: state.tick,
            locationId: settlementId,
            ownerId: command.actorId,
            displayLabel: p.nameTh
          });
          data = { businessId: bizId };
          affectedDomains.push('economy', 'character');
          break;
        }
        case 'CreateResearchProject': {
          const p = command.payload as { techId: string; funding?: number; contributorIds?: string[] };
          const tech = e2.multiScaleWorld.technologiesById[p.techId];
          if (!tech) {
            success = false;
            message = 'ไม่พบโครงการวิจัยที่ระบุ';
            break;
          }
          const funding = Math.max(0, p.funding || 0);
          if (funding > 0 && state.character.stats.money < funding) {
            success = false;
            message = 'งบประมาณวิจัยไม่เพียงพอ';
            break;
          }
          if (funding > 0) state.character.stats.money -= funding;
          tech.status = 'RESEARCHING';
          for (const cid of [command.actorId, ...(p.contributorIds || [])]) {
            if (!tech.contributorIds.includes(cid)) tech.contributorIds.push(cid);
          }
          tech.progress = Math.min(100, tech.progress + Math.max(10, Math.round(funding / 40)));
          data = { techId: tech.techId, progress: tech.progress };
          affectedDomains.push('civilization', 'economy');
          break;
        }
        case 'SelectSuccessor': {
          const successorNpcId = (command.payload as { successorNpcId: string }).successorNpcId;
          const prevCharId = state.character.characterId || state.activeCharacterId || command.actorId;
          const prevCharName = state.character.name || 'บรรพบุรุษ';
          const r = this.host.transferToSuccessor(successorNpcId);
          success = r.success;
          message = r.message;
          data = r as unknown as Record<string, unknown>;
          if (r.success) {
            const nextState = this.host.getState();
            const nextE2 = SimulationKernel3.ensureEngine2State(nextState);
            const nextCharId = nextState.character.characterId || nextState.activeCharacterId || successorNpcId;
            // Transfer business ownership to the new active character according to inheritance rules
            for (const biz of Object.values(nextE2.multiScaleWorld.businessesById)) {
              if (biz.ownerId === command.actorId || biz.ownerId === prevCharId) {
                biz.ownerId = nextCharId;
              }
            }
            // Phase 11.2: Multi-Generational Narrative Continuity (archive character arcs, keep world/dynasty arcs, zero free mastery copy)
            handleGenerationalNarrativeTransfer(nextState, nextE2, prevCharId, prevCharName, nextCharId);
          NarrativeEngine3.transferToSuccessor(nextState, nextE2, successorNpcId);
            Phase1051ChildhoodEventDirector.ensureDirectorState(nextState);
            // Character-private memories are retired by handleGenerationalNarrativeTransfer.
            // Phase 11.3: Multi-Generational Living Society Continuity (preserve regions, institutions, cohorts, First Gate, cultural history)
            LivingSocietyEngine2.handleGenerationalSocietyTransfer(nextState, nextE2, prevCharId, nextCharId);
            // Phase 11.4: Multi-Generational Career Legacy Continuity (transfer manuals & business ownership without granting free mastery or Hunter Rank)
            AdvancedCareerEngine2.handleGenerationalCareerTransfer(nextState, nextE2, prevCharId, prevCharName, nextCharId);
            // Phase 11.5: Multi-Generational Power Legacy Continuity (preserve manuals/schools/history, ZERO free mastery/rank/blessing copy)
            UltimatePowerEngine2.handleGenerationalPowerTransfer(nextState, nextE2, prevCharId, prevCharName, nextCharId);
            // Phase 11.6: Multi-Generational Civilization Continuity (preserve world timeline, tech, infra, megaproject succession, ZERO free mastery)
            CivilizationEvolutionEngine2.handleGenerationalCivilizationTransfer(nextState, nextE2, {
              ancestorActorId: prevCharId,
              ancestorNameTh: prevCharName,
              heirActorId: nextCharId,
            });
            // Phase 11.7: Multi-Generational Estate Settlement (freeze deceased personal account, settle debts, transfer net cash & shares, NEVER copy company treasury)
            settleEstateAndSuccession(nextState, nextE2, {
              deceasedActorId: prevCharId,
              deceasedNameTh: prevCharName,
              heirs: [{ heirId: nextCharId, sharePct: 100, ageMonths: nextState.character.ageMonths }],
            });
            // Phase 11.8: Multi-Generational Relationship Continuity (preserve family tree & history, NEVER copy personal friendships/romance/private memories)
            RelationshipEngine3.transferRelationshipDynastyOnSuccession3(
              nextState,
              nextE2,
              prevCharId,
              nextCharId
            );
            // Phase 11.9: Sync Historical Dynasty & Legacy Engine 3.0 active character, generation & invalidated session
            const nextDyn = DynastyEngine3.ensureDynastyState3(nextState, nextE2);
            nextDyn.activeSessionId = nextState.sessionId || nextDyn.activeSessionId;
            nextDyn.slotGeneration = Math.max(nextDyn.slotGeneration + 1, nextState.generationNumber || 1);
            DomainEventBus.publish(nextE2.eventBus, {
              eventType: 'SuccessorTransferred',
              causalOriginId: command.commandId,
              worldMonth: nextState.tick,
              affectedEntityIds: [successorNpcId],
              payload: { generationNumber: nextState.generationNumber }
            });
          }
          affectedDomains.push('dynasty', 'dynasty3', 'character', 'economy', 'narrative', 'society', 'career', 'power', 'civilization', 'relationship3');
          break;
        }
        case 'SupportCommunityProject': {
          const p = command.payload as { projectId: string; amount: number };
          const r = LivingSocietyEngine2.supportCommunityProject(state, e2, command.actorId, p.projectId, p.amount);
          success = r.success;
          message = r.message;
          data = { project: r.project };
          affectedDomains.push('society', 'economy', 'character');
          break;
        }
        case 'ApplyForScholarship': {
          const p = command.payload as { scholarshipId: string };
          const r = LivingSocietyEngine2.applyForScholarship(state, e2, command.actorId, p.scholarshipId);
          success = r.success;
          message = r.message;
          data = { scholarship: r.scholarship };
          affectedDomains.push('society', 'character');
          break;
        }
        case 'EnrollInInstitution': {
          const p = command.payload as { institutionId: string };
          const r = LivingSocietyEngine2.enrollInInstitution(state, e2, command.actorId, p.institutionId);
          success = r.success;
          message = r.message;
          data = { institution: r.institution };
          affectedDomains.push('society', 'character', 'economy');
          break;
        }
        case 'RelocateToRegion': {
          const p = command.payload as {
            destinationRegionId: string;
            reason?:
              | 'EDUCATION_OPPORTUNITY'
              | 'CAREER_OPPORTUNITY'
              | 'FAMILY'
              | 'HOUSING'
              | 'BUSINESS_OPPORTUNITY'
              | 'PUBLIC_SERVICES'
              | 'SAFETY'
              | 'PERSONAL_GOALS'
              | 'CULTURAL_INTEREST'
              | 'RETIREMENT';
          };
          const r = LivingSocietyEngine2.relocateActorToRegion(
            state,
            e2,
            command.actorId,
            p.destinationRegionId,
            p.reason || 'CAREER_OPPORTUNITY'
          );
          success = r.success;
          message = r.message;
          data = { migration: r.migration };
          affectedDomains.push('society', 'world', 'character', 'economy');
          break;
        }
        case 'JoinCommunity': {
          const p = command.payload as { communityId: string };
          const r = LivingSocietyEngine2.joinCommunity(state, e2, command.actorId, p.communityId);
          success = r.success;
          message = r.message;
          data = { community: r.community };
          affectedDomains.push('society', 'character');
          break;
        }
        case 'ParticipateFestival': {
          const p = command.payload as { festivalId: string };
          const r = LivingSocietyEngine2.participateInFestival(state, e2, command.actorId, p.festivalId);
          success = r.success;
          message = r.message;
          affectedDomains.push('society', 'character');
          break;
        }
        case 'SupportSocialInitiative': {
          const p = command.payload as {
            initiativeId?: string;
            regionId?: string;
            titleTh?: string;
            objectiveTh?: string;
            contribution?: number;
          };
          const r = LivingSocietyEngine2.supportSocialInitiative(state, e2, command.actorId, p);
          success = r.success;
          message = r.message;
          data = { initiative: r.initiative };
          affectedDomains.push('society', 'economy', 'politics');
          break;
        }
        case 'PursueSocialMobilityStep': {
          const p = command.payload as { pathwayId: string };
          const r = LivingSocietyEngine2.pursueSocialMobilityStep(state, e2, command.actorId, p.pathwayId);
          success = r.success;
          message = r.message;
          data = { progress: r.progress, completed: r.completed };
          affectedDomains.push('society', 'character');
          break;
        }
        case 'AcknowledgeMilestonePresentation': {
          const p = command.payload as {
            presentationId?: string;
            milestoneId?: string;
            characterId?: string;
            worldId?: string;
            sessionId?: string;
            expectedRevision?: number;
          };
          const ackRes = Phase104ReleaseCandidateEngine.acknowledgeMilestonePresentation(state, p);
          success = true;
          message = ackRes.acknowledged
            ? `รับทราบเหตุการณ์สำคัญ ${ackRes.acknowledgedMilestoneId || ''} เรียบร้อยแล้ว`
            : 'เหตุการณ์นี้ได้รับการยืนยันรับทราบไปแล้ว';
          data = ackRes as unknown as Record<string, unknown>;
          if (ackRes.acknowledged && ackRes.acknowledgedMilestoneId) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'MilestonePresentationAcknowledged',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [command.actorId],
              payload: {
                milestoneId: ackRes.acknowledgedMilestoneId,
                resumedPlaybackMode: ackRes.resumedPlaybackMode,
                promotedNextMilestoneId: ackRes.promotedNextMilestone?.milestoneId || null,
              },
            });
          }
          affectedDomains.push('narrative', 'time', 'character');
          break;
        }
        case 'ApplyForJobVacancy': {
          const p = command.payload as { vacancyId: string; asSecondaryRole?: boolean };
          const r = AdvancedCareerEngine2.applyForJobVacancy(
            state,
            e2,
            command.actorId,
            p.vacancyId,
            Boolean(p.asSecondaryRole)
          );
          success = r.success;
          message = r.message;
          data = { contract: r.contract, vacancy: r.vacancy };
          affectedDomains.push('career', 'character', 'economy');
          break;
        }
        case 'TakeQualificationExam': {
          const p = command.payload as { qualificationId: string };
          const r = AdvancedCareerEngine2.takeQualificationExam(
            state,
            e2,
            command.actorId,
            p.qualificationId
          );
          success = r.success;
          message = r.message;
          data = { qualificationRecord: r.qualificationRecord };
          affectedDomains.push('career', 'character', 'economy');
          break;
        }
        case 'UnlockSpecialization': {
          const p = command.payload as { nodeId: string };
          const r = AdvancedCareerEngine2.unlockSpecialization(
            state,
            e2,
            command.actorId,
            p.nodeId
          );
          success = r.success;
          message = r.message;
          data = { nodeId: r.nodeId };
          affectedDomains.push('career', 'character', 'economy');
          break;
        }
        case 'StartProfessionalProject': {
          const p = command.payload as { templateId: string; collaboratorIds?: string[] };
          const r = AdvancedCareerEngine2.startProfessionalProject(
            state,
            e2,
            command.actorId,
            p.templateId,
            p.collaboratorIds || []
          );
          success = r.success;
          message = r.message;
          data = { project: r.project };
          affectedDomains.push('career', 'character', 'economy');
          break;
        }
        case 'AdvanceProfessionalProject': {
          const p = command.payload as {
            projectId: string;
            actionBlueprintId?: string;
            extraFunding?: number;
          };
          const r = AdvancedCareerEngine2.advanceProfessionalProject(
            state,
            e2,
            command.actorId,
            p.projectId,
            p.actionBlueprintId,
            p.extraFunding || 0
          );
          success = r.success;
          message = r.message;
          data = {
            project: r.project,
            portfolioRecord: r.portfolioRecord,
            craftedItem: r.craftedItem
          };
          affectedDomains.push('career', 'character', 'economy');
          break;
        }
        case 'ProposeCrossProfessionInnovation': {
          const p = command.payload as { innovationPathId: string };
          const r = AdvancedCareerEngine2.proposeCrossProfessionInnovation(
            state,
            e2,
            command.actorId,
            p.innovationPathId
          );
          success = r.success;
          message = r.message;
          data = {
            innovationRecord: r.innovationRecord,
            portfolioRecord: r.portfolioRecord
          };
          affectedDomains.push('career', 'character', 'economy', 'civilization');
          break;
        }
        case 'TransferProfessionalKnowledge': {
          const p = command.payload as {
            mode: 'CREATE_MANUAL' | 'MENTOR_STUDENT' | 'STUDY_MANUAL';
            familyId?: OccupationFamilyId2;
            recipientId?: string;
            transferId?: string;
            titleTh?: string;
          };
          const r = AdvancedCareerEngine2.transferProfessionalKnowledge(
            state,
            e2,
            command.actorId,
            p
          );
          success = r.success;
          message = r.message;
          data = { transferRecord: r.transferRecord };
          affectedDomains.push('career', 'character', 'society');
          break;
        }
        case 'ManageIndependentPractice': {
          const p = command.payload as {
            action: 'FOUND_PRACTICE' | 'INVEST_CAPITAL' | 'DRAW_OWNER_DIVIDEND' | 'UPGRADE_SERVICE' | 'CLOSE_PRACTICE';
            nameTh?: string;
            familyId?: OccupationFamilyId2;
            amount?: number;
          };
          const r = AdvancedCareerEngine2.manageIndependentPractice(
            state,
            e2,
            command.actorId,
            p
          );
          success = r.success;
          message = r.message;
          data = { practice: r.practice };
          affectedDomains.push('career', 'economy', 'character');
          break;
        }
        case 'AssignSecondaryCareerRole': {
          const p = command.payload as {
            action: 'ADD_ROLE' | 'REMOVE_ROLE' | 'UPDATE_ALLOCATION';
            careerId: string;
            allocationPercent?: number;
          };
          const r = AdvancedCareerEngine2.assignSecondaryCareerRole(
            state,
            e2,
            command.actorId,
            p
          );
          success = r.success;
          message = r.message;
          data = { totalAllocation: r.totalAllocation };
          affectedDomains.push('career', 'character');
          break;
        }
        case 'TransitionCareerPath': {
          const p = command.payload as { targetCareerId: string; reasonTh?: string };
          const r = AdvancedCareerEngine2.transitionCareerPath(
            state,
            e2,
            command.actorId,
            p.targetCareerId,
            p.reasonTh
          );
          success = r.success;
          message = r.message;
          data = {
            newCareerId: r.newCareerId,
            transferredMastery: r.transferredMastery
          };
          affectedDomains.push('career', 'character', 'economy');
          break;
        }
        case 'RetireFromCareer': {
          const p = command.payload as { asAdvisor?: boolean };
          const r = AdvancedCareerEngine2.retireFromCareer(
            state,
            e2,
            command.actorId,
            Boolean(p.asAdvisor)
          );
          success = r.success;
          message = r.message;
          data = { pensionMonthlyAmount: r.pensionMonthlyAmount };
          affectedDomains.push('career', 'character', 'economy');
          break;
        }
        case 'ResumePostRetirementAdvisory': {
          const r = AdvancedCareerEngine2.retireFromCareer(
            state,
            e2,
            command.actorId,
            true
          );
          success = r.success;
          message = r.message;
          data = { pensionMonthlyAmount: r.pensionMonthlyAmount };
          affectedDomains.push('career', 'character', 'economy');
          break;
        }
        // Phase 11.5 Ultimate Power System & Evolution Engine Commands
        case 'ResolvePowerMilestone': {
          const r = UltimatePowerEngine2.resolvePowerMilestone(state, e2, command.actorId);
          success = r.ok;
          message = r.reasonTh;
          data = { outcome: r.outcome, definitionId: r.definition?.id || null, alreadyResolved: r.alreadyResolved };
          if (r.ok && r.definition) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'PowerAwakened',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [command.actorId],
              payload: { definitionId: r.definition.id, outcome: r.outcome }
            });
          }
          affectedDomains.push('power', 'character');
          break;
        }
        case 'PracticePowerFocus': {
          const p = command.payload as { domain: 'output' | 'control' | 'efficiency' | 'versatility' | 'professional' };
          const r = UltimatePowerEngine2.practicePowerFocus(state, e2, command.actorId, p.domain || 'control');
          success = r.ok;
          message = r.reasonTh;
          data = { masteryDelta: r.masteryDelta };
          affectedDomains.push('power', 'character');
          break;
        }
        case 'UnlockPowerEvolution': {
          const p = command.payload as { nodeId: string };
          const r = UltimatePowerEngine2.unlockPowerEvolution(state, e2, command.actorId, p.nodeId);
          success = r.ok;
          message = r.reasonTh;
          data = { nodeId: p.nodeId, unlocked: r.ok };
          if (r.ok) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'PowerEvolutionUnlocked',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [command.actorId],
              payload: { nodeId: p.nodeId }
            });
          }
          affectedDomains.push('power', 'character', 'economy');
          break;
        }
        case 'AttemptPowerBreakthrough': {
          const p = command.payload as { targetNodeId?: string };
          const r = UltimatePowerEngine2.attemptPowerBreakthrough(state, e2, command.actorId, p.targetNodeId);
          success = r.ok;
          message = r.reasonTh;
          data = { record: r.record };
          if (r.record) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'PowerBreakthroughResolved',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [command.actorId],
              payload: { breakthroughId: r.record.breakthroughId, status: r.record.resolutionStatus }
            });
          }
          affectedDomains.push('power', 'character');
          break;
        }
        case 'EvaluateSecondAwakening': {
          const r = UltimatePowerEngine2.evaluateSecondAwakening(state, e2, command.actorId);
          success = r.ok;
          message = r.reasonTh;
          data = { unlocked: r.unlocked };
          if (r.unlocked) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'SecondAwakeningTriggered',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [command.actorId],
              payload: { unlocked: true }
            });
          }
          affectedDomains.push('power', 'character');
          break;
        }
        case 'StartPowerResearchProject':
        case 'CreateCustomSkillBlueprint': {
          const p = command.payload as {
            templateId?: string;
            customSkillDraft?: CustomSkillBlueprintDraft2;
            titleTh?: string;
          };
          const r = UltimatePowerEngine2.startPowerResearchProject(state, e2, command.actorId, p);
          success = r.ok;
          message = r.reasonTh;
          data = { project: r.project };
          affectedDomains.push('power', 'economy');
          break;
        }
        case 'AdvancePowerResearchProject':
        case 'ValidateAndCompileCustomSkill': {
          const p = command.payload as { projectId: string };
          const r = UltimatePowerEngine2.advancePowerResearchProject(state, e2, command.actorId, p.projectId);
          success = r.ok;
          message = r.reasonTh;
          data = { stage: r.stage, prototypeFailed: r.prototypeFailed, customSkill: r.createdCustomSkill };
          if (r.createdCustomSkill) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'CustomSkillCompiled',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [command.actorId],
              payload: { customSkillId: r.createdCustomSkill.customSkillId }
            });
          } else if (r.stage === 'VALIDATED_TECHNIQUE') {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'PowerResearchCompleted',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [command.actorId],
              payload: { projectId: p.projectId }
            });
          }
          affectedDomains.push('power', 'economy');
          break;
        }
        case 'FuseSkills2': {
          const p = command.payload as { skillAId: string; skillBId: string; patternId: string; customNameTh?: string };
          const r = UltimatePowerEngine2.fuseSkills2(state, e2, command.actorId, p);
          success = r.ok;
          message = r.reasonTh;
          data = { fusedSkill: r.fusedSkill };
          if (r.ok && r.fusedSkill) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'SkillFusionCompleted',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [command.actorId],
              payload: { customSkillId: r.fusedSkill.customSkillId }
            });
          }
          affectedDomains.push('power');
          break;
        }
        case 'ExecuteTypedSkillEffect': {
          const p = command.payload as {
            skillId: string;
            targetId?: string;
            missionContext?: MissionContextType2;
            enemyCounterTags?: string[];
          };
          const r = UltimatePowerEngine2.executeTypedSkillEffect(state, e2, {
            actorId: command.actorId,
            skillId: p.skillId,
            targetId: p.targetId,
            missionContext: p.missionContext,
            enemyCounterTags: p.enemyCounterTags,
          });
          success = r.ok;
          message = r.reasonTh;
          data = { trace: r.trace, summonedEntity: r.summonedEntity };
          affectedDomains.push('power');
          break;
        }
        case 'ApplyPowerToProfession': {
          const p = command.payload as { applicationId: string };
          const r = UltimatePowerEngine2.applyPowerToProfession(state, e2, command.actorId, p.applicationId);
          success = r.ok;
          message = r.reasonTh;
          data = { projectBonusApplied: r.projectBonusApplied };
          affectedDomains.push('power', 'career', 'economy');
          break;
        }
        case 'AssessHunterRankCertification': {
          const r = UltimatePowerEngine2.assessHunterRankCertification(state, e2, command.actorId);
          success = r.ok;
          message = r.reasonTh;
          data = { assessment: r.assessment };
          if (r.ok && r.assessment) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'HunterRankCertified',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [command.actorId],
              payload: { certifiedRank: r.assessment.certifiedRank }
            });
          }
          affectedDomains.push('power', 'character');
          break;
        }
        case 'TransferPowerKnowledge2': {
          const p = command.payload as {
            mode: 'AUTHOR_MANUAL' | 'TEACH_TECHNIQUE' | 'STUDY_KNOWLEDGE';
            skillId?: string;
            knowledgeTag?: string;
            targetActorId?: string;
          };
          const r = UltimatePowerEngine2.transferPowerKnowledge2(state, e2, command.actorId, p);
          success = r.ok;
          message = r.reasonTh;
          if (r.ok) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'PowerKnowledgeTransferred',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [command.actorId],
              payload: { mode: p.mode, skillId: p.skillId || null }
            });
          }
          affectedDomains.push('power', 'knowledge');
          break;
        }
        // ---------------- PHASE 11.6 DYNAMIC CIVILIZATION & ERA COMMANDS ----------------
        case 'StartCivilizationResearch': {
          const p = command.payload as {
            templateId?: string;
            targetTechnologyId?: string;
            regionId?: string;
            organizationId?: string;
            researcherIds?: string[];
          };
          const r = CivilizationEvolutionEngine2.startCivilizationResearch(state, e2, {
            ...p,
            leadActorId: command.actorId,
          });
          success = r.ok;
          message = r.summaryTh;
          data = { entityId: r.entityId, reason: r.reason };
          if (r.ok) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'HistoricalRecordArchived',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [r.entityId || command.actorId],
              payload: { targetTechnologyId: p.targetTechnologyId || null },
            });
          }
          affectedDomains.push('civilization', 'economy', 'knowledge');
          break;
        }
        case 'AdvanceCivilizationResearch': {
          const p = command.payload as {
            projectId: string;
            effortUnits?: number;
            forceOutcome?: 'AUTO' | 'FAIL_EXPERIMENT' | 'VALIDATE';
          };
          const r = CivilizationEvolutionEngine2.advanceCivilizationResearch(state, e2, p);
          success = r.ok;
          message = r.summaryTh;
          data = { entityId: r.entityId, recordId: r.recordId, reason: r.reason };
          if (r.ok && r.recordId) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'TechnologyDiscovered',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [r.entityId || command.actorId],
              payload: { recordId: r.recordId },
            });
          }
          affectedDomains.push('civilization', 'economy', 'knowledge');
          break;
        }
        case 'TransferTechnologyKnowledge': {
          const p = command.payload as {
            technologyId: string;
            sourceOwnerId?: string;
            recipientId: string;
            recipientType: 'ACTOR' | 'ORGANIZATION' | 'REGION';
            channelId: KnowledgeDiffusionTransferRecord2['channelId'];
            targetDepth?: KnowledgeDepthLevel2;
            licenseAuthorized?: boolean;
          };
          const r = CivilizationEvolutionEngine2.transferTechnologyKnowledge(state, e2, {
            ...p,
            sourceOwnerId: p.sourceOwnerId || command.actorId,
          });
          success = r.ok;
          message = r.summaryTh;
          data = { entityId: r.entityId, reason: r.reason };
          if (r.ok) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'TechnologyKnowledgeDiffused',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [p.recipientId],
              payload: { technologyId: p.technologyId, channelId: p.channelId },
            });
          }
          affectedDomains.push('civilization', 'knowledge');
          break;
        }
        case 'AdoptRegionalTechnology': {
          const p = command.payload as {
            technologyId: string;
            regionId?: string;
            organizationId?: string;
            unitsToInstall: number;
            manufactureItemId?: string;
          };
          const r = CivilizationEvolutionEngine2.adoptRegionalTechnology(state, e2, {
            ...p,
            actorId: command.actorId,
          });
          success = r.ok;
          message = r.summaryTh;
          data = { entityId: r.entityId, reason: r.reason };
          if (r.ok) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'TechnologyAdopted',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [r.entityId || command.actorId],
              payload: { technologyId: p.technologyId, units: p.unitsToInstall },
            });
          }
          affectedDomains.push('civilization', 'economy');
          break;
        }
        case 'StartCivilizationMegaproject': {
          const p = command.payload as {
            templateId: string;
            regionId?: string;
            ownerId?: string;
            legalAuthorityId?: string;
          };
          const r = CivilizationEvolutionEngine2.startCivilizationMegaproject(state, e2, {
            ...p,
            leadActorId: command.actorId,
          });
          success = r.ok;
          message = r.summaryTh;
          data = { entityId: r.entityId, reason: r.reason };
          if (r.ok) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'HistoricalRecordArchived',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [r.entityId || command.actorId],
              payload: { templateId: p.templateId },
            });
          }
          affectedDomains.push('civilization', 'economy');
          break;
        }
        case 'AdvanceCivilizationMegaproject': {
          const p = command.payload as {
            projectId: string;
            fundingAmount?: number;
            laborMonths?: number;
          };
          const r = CivilizationEvolutionEngine2.advanceCivilizationMegaproject(state, e2, {
            ...p,
            contributorActorId: command.actorId,
          });
          success = r.ok;
          message = r.summaryTh;
          data = { entityId: r.entityId, recordId: r.recordId, reason: r.reason };
          if (r.ok && r.recordId) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'InfrastructureCompleted',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [r.entityId || command.actorId],
              payload: { recordId: r.recordId },
            });
          }
          affectedDomains.push('civilization', 'economy');
          break;
        }
        case 'MaintainInfrastructureAsset': {
          const p = command.payload as { infrastructureId: string };
          const r = CivilizationEvolutionEngine2.maintainInfrastructureAsset(state, e2, {
            ...p,
            actorId: command.actorId,
          });
          success = r.ok;
          message = r.summaryTh;
          data = { entityId: r.entityId, reason: r.reason };
          affectedDomains.push('civilization', 'economy');
          break;
        }
        case 'ExtractOrRecycleResource': {
          const p = command.payload as {
            regionId?: string;
            resourceKey: string;
            mode: 'EXTRACT' | 'RECYCLE';
            quantity: number;
          };
          const r = CivilizationEvolutionEngine2.extractOrRecycleResource(state, e2, p);
          success = r.ok;
          message = r.summaryTh;
          data = { entityId: r.entityId, reason: r.reason };
          affectedDomains.push('civilization', 'economy');
          break;
        }
        case 'EnactPoliticalTransition': {
          const p = command.payload as {
            politicalEntityId: string;
            entityNameTh: string;
            transitionType: PoliticalTransitionRecord2['transitionType'];
            authorityBasisTh: string;
            publicSupportPct: number;
            territorialRegionIds: string[];
            participantIds?: string[];
            predecessorEntityId?: string;
            successorEntityId?: string;
          };
          const r = CivilizationEvolutionEngine2.enactPoliticalTransition(state, e2, p);
          success = r.ok;
          message = r.summaryTh;
          data = { entityId: r.entityId, recordId: r.recordId, reason: r.reason };
          if (r.ok) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'PoliticalTransitionCompleted',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [p.politicalEntityId],
              payload: { transitionType: p.transitionType },
            });
          }
          affectedDomains.push('civilization', 'politics');
          break;
        }
        case 'SignCivilizationCooperation': {
          const p = command.payload as {
            titleTh: string;
            domain: CivilizationCooperationAgreement2['domain'];
            participantEntityIds: string[];
            durationMonths?: number;
            resourceCommitmentMoney: number;
            termsSummaryTh: string;
          };
          const r = CivilizationEvolutionEngine2.signCivilizationCooperation(state, e2, {
            ...p,
            authorityActorId: command.actorId,
          });
          success = r.ok;
          message = r.summaryTh;
          data = { entityId: r.entityId, reason: r.reason };
          if (r.ok) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'HistoricalRecordArchived',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: p.participantEntityIds,
              payload: { domain: p.domain },
            });
          }
          affectedDomains.push('civilization', 'politics');
          break;
        }
        case 'LaunchCrisisRecoveryProject': {
          const p = command.payload as { crisisId: string; fundingAmount: number };
          const r = CivilizationEvolutionEngine2.launchCrisisRecoveryProject(state, e2, {
            ...p,
            actorId: command.actorId,
          });
          success = r.ok;
          message = r.summaryTh;
          data = { entityId: r.entityId, recordId: r.recordId, reason: r.reason };
          if (r.ok && r.recordId) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'CivilizationCrisisRecovered',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [p.crisisId],
              payload: { recordId: r.recordId },
            });
          }
          affectedDomains.push('civilization', 'economy');
          break;
        }
        case 'RecordCivilizationContribution': {
          const p = command.payload as {
            actorId: string;
            role: CivilizationContributionRole2;
            verifiedRecordId: string;
            detailTh: string;
          };
          const r = CivilizationEvolutionEngine2.recordCivilizationContribution(state, e2, p);
          success = r.ok;
          message = r.summaryTh;
          data = { entityId: r.entityId, reason: r.reason };
          affectedDomains.push('civilization', 'history');
          break;
        }
        // ---------------- PHASE 11.7 GLOBAL ECONOMY & INDUSTRIAL SIMULATION COMMANDS ----------------
        case 'PlaceMarketOrder2': {
          const p = command.payload as Parameters<typeof placeMarketOrder>[2];
          const r = placeMarketOrder(state, e2, { ...p, idempotencyKey: p.idempotencyKey || command.commandId });
          success = r.ok;
          message = r.ok ? 'ส่งคำสั่งซื้อขายในตลาดสำเร็จ' : (r.error || 'ส่งคำสั่งซื้อขายไม่สำเร็จ');
          data = { order: r.order, filledQuantity: r.filledQuantity, executedPrice: r.executedPrice };
          if (r.ok && (r.filledQuantity || 0) > 0) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'MarketOrderFilled',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [p.marketId, p.commodityId],
              payload: { filledQuantity: r.filledQuantity, executedPrice: r.executedPrice },
            });
          }
          affectedDomains.push('economy');
          break;
        }
        case 'CancelMarketOrder2': {
          const p = command.payload as { orderId: string };
          const r = cancelMarketOrder(state, e2, p.orderId);
          success = r.ok;
          message = r.ok ? 'ยกเลิกคำสั่งซื้อขายและคืนยอดคงเหลือสำเร็จ' : (r.error || 'ยกเลิกคำสั่งซื้อขายไม่สำเร็จ');
          data = { refundedFunds: r.refundedFunds, refundedInventory: r.refundedInventory };
          affectedDomains.push('economy');
          break;
        }
        case 'ExecuteProductionOrder2': {
          const p = command.payload as Parameters<typeof executeProductionOrder>[2];
          const r = executeProductionOrder(state, e2, p);
          success = r.ok;
          message = r.ok ? 'ดำเนินการผลิตสินค้าตามสูตรสำเร็จ' : (r.error || 'ไม่สามารถดำเนินการผลิตได้');
          data = { order: r.order, outputsProduced: r.outputsProduced };
          if (r.ok && r.order) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'ProductionCompleted2',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [p.businessId, p.facilityId],
              payload: { recipeId: p.recipeId, actualBatches: r.order.actualBatches },
            });
          }
          affectedDomains.push('economy');
          break;
        }
        case 'DispatchEconomyShipment2': {
          const p = command.payload as Parameters<typeof dispatchEconomyShipment>[2];
          const r = dispatchEconomyShipment(state, e2, p);
          success = r.ok;
          message = r.ok ? 'ปล่อยขบวนขนส่งสินค้าสำเร็จ' : (r.error || 'ไม่สามารถปล่อยขบวนขนส่งสินค้าได้');
          data = { shipment: r.shipment };
          affectedDomains.push('economy');
          break;
        }
        case 'FoundBusiness2': {
          const p = command.payload as Parameters<typeof foundBusiness>[2];
          const r = foundBusiness(state, e2, p);
          success = r.ok;
          message = r.ok ? `จัดตั้งกิจการ ${r.business?.nameTh} สำเร็จ` : (r.error || 'ไม่สามารถจัดตั้งกิจการได้');
          data = { business: r.business };
          if (r.ok && r.business) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'BusinessFounded2',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [r.business.businessId],
              payload: { nameTh: r.business.nameTh, archetypeId: r.business.archetypeId },
            });
          }
          affectedDomains.push('economy', 'character');
          break;
        }
        case 'UpdateBusinessStrategy2': {
          const p = command.payload as Parameters<typeof updateBusinessStrategy>[2];
          const r = updateBusinessStrategy(state, e2, p);
          success = r.ok;
          message = r.ok ? 'อัปเดตกลยุทธ์และงบประมาณกิจการสำเร็จ' : (r.error || 'อัปเดตกลยุทธ์กิจการไม่สำเร็จ');
          data = { business: r.business };
          affectedDomains.push('economy');
          break;
        }
        case 'AssignBusinessDelegation2': {
          const p = command.payload as Parameters<typeof assignBusinessDelegation>[2];
          const r = assignBusinessDelegation(state, e2, p);
          success = r.ok;
          message = r.ok ? 'มอบหมายผู้บริหารและวงเงินดำเนินการสำเร็จ' : (r.error || 'มอบหมายผู้บริหารไม่สำเร็จ');
          data = { delegation: r.delegation };
          affectedDomains.push('economy');
          break;
        }
        case 'IssueOrTradeShares2': {
          const p = command.payload as Parameters<typeof issueOrTradeShares>[2];
          const r = issueOrTradeShares(state, e2, p);
          success = r.ok;
          message = r.ok ? 'ดำเนินการออกหุ้นหรือโอนกรรมสิทธิ์หุ้นสำเร็จ' : (r.error || 'ดำเนินการเกี่ยวกับหุ้นไม่สำเร็จ');
          data = { totalAmount: r.totalAmount };
          affectedDomains.push('economy');
          break;
        }
        case 'FormCorporateSubsidiary2': {
          const p = command.payload as Parameters<typeof formCorporateSubsidiary>[2];
          const r = formCorporateSubsidiary(state, e2, p);
          success = r.ok;
          message = r.ok ? 'จัดโครงสร้างบริษัทแม่-บริษัทย่อยสำเร็จ' : (r.error || 'ไม่สามารถจัดโครงสร้างกลุ่มบริษัทได้');
          data = { group: r.group };
          affectedDomains.push('economy');
          break;
        }
        case 'DeclareBusinessDividend2': {
          const p = command.payload as Parameters<typeof declareBusinessDividend>[2];
          const r = declareBusinessDividend(state, e2, p);
          success = r.ok;
          message = r.ok ? 'จ่ายเงินปันผลจากกำไรสะสมและเงินสดจริงสำเร็จ' : (r.error || 'ไม่สามารถจ่ายเงินปันผลได้');
          data = { distributedTotal: r.distributedTotal };
          if (r.ok) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'DividendDistributed2',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [p.businessId],
              payload: { distributedTotal: r.distributedTotal },
            });
          }
          affectedDomains.push('economy');
          break;
        }
        case 'RegisterIntellectualProperty2': {
          const p = command.payload as Parameters<typeof registerIntellectualProperty>[2];
          const r = registerIntellectualProperty(state, e2, p);
          success = r.ok;
          message = r.ok ? 'จดทะเบียนทรัพย์สินทางปัญญาสำเร็จ' : (r.error || 'จดทะเบียนทรัพย์สินทางปัญญาไม่สำเร็จ');
          data = { ip: r.ip };
          affectedDomains.push('economy');
          break;
        }
        case 'SignIpLicenseAgreement2': {
          const p = command.payload as Parameters<typeof signIpLicenseAgreement>[2];
          const r = signIpLicenseAgreement(state, e2, p);
          success = r.ok;
          message = r.ok ? 'ลงนามสัญญาอนุญาตใช้สิทธิทรัพย์สินทางปัญญาสำเร็จ' : (r.error || 'ลงนามสัญญาใช้สิทธิไม่สำเร็จ');
          data = { license: r.license };
          affectedDomains.push('economy');
          break;
        }
        case 'BankDepositOrWithdraw2': {
          const p = command.payload as Parameters<typeof bankDepositOrWithdraw>[2];
          const r = bankDepositOrWithdraw(state, e2, p);
          success = r.ok;
          message = r.ok
            ? p.mode === 'DEPOSIT'
              ? 'ฝากเงินเข้าสถาบันการเงินสำเร็จ'
              : 'ถอนเงินจากสถาบันการเงินสำเร็จ'
            : (r.error || 'ทำรายการธนาคารไม่สำเร็จ');
          data = { depositAccount: r.depositAccount };
          affectedDomains.push('economy', 'character');
          break;
        }
        case 'ApplyForLoan2': {
          const p = command.payload as Parameters<typeof applyForLoan>[2];
          const r = applyForLoan(state, e2, p);
          success = r.ok;
          message = r.ok ? 'อนุมัติและเบิกจ่ายสินเชื่อสำเร็จ' : (r.error || 'คำขอสินเชื่อไม่ผ่านการอนุมัติ');
          data = { loan: r.loan };
          if (r.ok && r.loan) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'LoanOriginated2',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [r.loan.loanId],
              payload: { principal: r.loan.principal },
            });
          }
          affectedDomains.push('economy', 'character');
          break;
        }
        case 'RepayLoan2': {
          const p = command.payload as Parameters<typeof repayLoan>[2];
          const r = repayLoan(state, e2, p);
          success = r.ok;
          message = r.ok ? 'ชำระหนี้สินเชื่อสำเร็จ' : (r.error || 'ชำระหนี้สินเชื่อไม่สำเร็จ');
          data = { interestPaid: r.interestPaid, principalPaid: r.principalPaid, loan: r.loan };
          affectedDomains.push('economy', 'character');
          break;
        }
        case 'ExecuteStockMarketAction2': {
          const p = command.payload as Parameters<typeof executeStockMarketAction>[2];
          const r = executeStockMarketAction(state, e2, p);
          success = r.ok;
          message = r.ok ? 'ทำรายการตลาดทุนสำเร็จ' : (r.error || 'ทำรายการตลาดทุนไม่สำเร็จ');
          data = { instrument: r.instrument, position: r.position };
          affectedDomains.push('economy', 'character');
          break;
        }
        case 'ProposeMergerOrAcquisition2': {
          const p = command.payload as Parameters<typeof proposeMergerOrAcquisition>[2];
          const r = proposeMergerOrAcquisition(state, e2, p);
          success = r.ok;
          message = r.ok ? 'ดำเนินการควบรวมหรือเข้าซื้อกิจการสำเร็จ' : (r.error || 'ไม่สามารถเข้าซื้อกิจการได้');
          data = { merger: r.merger };
          if (r.ok && r.merger) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'MergerCompleted2',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [p.acquirerBusinessId, p.targetBusinessId],
              payload: { purchasePrice: p.purchasePrice },
            });
          }
          affectedDomains.push('economy');
          break;
        }
        case 'PurchaseInsurancePolicy2': {
          const p = command.payload as Parameters<typeof purchaseInsurancePolicy>[2];
          const r = purchaseInsurancePolicy(state, e2, p);
          success = r.ok;
          message = r.ok ? 'จัดทำกรมธรรม์ประกันภัยสำเร็จ' : (r.error || 'จัดทำกรมธรรม์ประกันภัยไม่สำเร็จ');
          data = { policy: r.policy };
          affectedDomains.push('economy', 'character');
          break;
        }
        case 'FileInsuranceClaim2': {
          const p = command.payload as Parameters<typeof fileInsuranceClaim>[2];
          const r = fileInsuranceClaim(state, e2, p);
          success = r.ok;
          message = r.ok ? 'อนุมัติและจ่ายค่าสินไหมทดแทนสำเร็จ' : (r.error || 'คำขอเคลมประกันถูกปฏิเสธ');
          data = { payoutAmount: r.payoutAmount };
          if (r.ok) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'InsuranceClaimPaid',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [p.policyId],
              payload: { payoutAmount: r.payoutAmount },
            });
          }
          affectedDomains.push('economy', 'character');
          break;
        }
        case 'EnactTaxOrPublicBudget2': {
          const p = command.payload as Parameters<typeof enactTaxOrPublicBudget>[2];
          const r = enactTaxOrPublicBudget(state, e2, p);
          success = r.ok;
          message = r.ok ? 'จัดสรรงบประมาณสาธารณะสำเร็จ' : (r.error || 'ไม่สามารถเบิกจ่ายงบสาธารณะได้');
          data = { budget: r.budget };
          affectedDomains.push('economy', 'politics');
          break;
        }
        case 'CreateFinancialGoal2': {
          const p = command.payload as Parameters<typeof createFinancialGoal>[2];
          const r = createFinancialGoal(state, e2, p);
          success = r.ok;
          message = r.ok ? 'ตั้งเป้าหมายทางการเงินส่วนบุคคลสำเร็จ' : (r.error || 'ตั้งเป้าหมายทางการเงินไม่สำเร็จ');
          data = { goal: r.goal };
          affectedDomains.push('economy');
          break;
        }
        case 'SettleEstateAndSuccession2': {
          const p = command.payload as Parameters<typeof settleEstateAndSuccession>[2];
          const r = settleEstateAndSuccession(state, e2, p);
          success = r.ok;
          message = r.ok ? 'จัดการมรดกและโอนกรรมสิทธิ์ทายาทสำเร็จ' : (r.error || 'จัดการมรดกไม่สำเร็จ');
          data = { estate: r.estate };
          if (r.ok && r.estate) {
            DomainEventBus.publish(e2.eventBus, {
              eventType: 'EstateSettled2',
              causalOriginId: command.commandId,
              worldMonth: state.tick,
              affectedEntityIds: [p.deceasedActorId],
              payload: { estateId: r.estate.estateId, netDistributableCash: r.estate.netDistributableCash },
            });
          }
          affectedDomains.push('economy', 'dynasty');
          break;
        }
        // ============================================================
        // PHASE 11.8: RELATIONSHIP ENGINE 3.0 COMMAND HANDLERS
        // ============================================================
        case 'RelSocialInteract3': {
          const p = command.payload as Parameters<typeof RelationshipEngine3.executeSocialInteraction>[2];
          const r = RelationshipEngine3.executeSocialInteraction(state, e2, {
            ...p,
            actorId: p.actorId || command.actorId,
          });
          success = r.success;
          message = r.message;
          data = { ...r };
          affectedDomains.push('relationship3', 'social');
          break;
        }
        case 'RelProposeStatus3': {
          const p = command.payload as Parameters<typeof RelationshipEngine3.submitRelationshipProposal>[2];
          const r = RelationshipEngine3.submitRelationshipProposal(state, e2, {
            ...p,
            initiatorId: p.initiatorId || command.actorId,
          });
          success = r.success;
          message = r.message;
          data = { ...r };
          affectedDomains.push('relationship3', 'social');
          break;
        }
        case 'RelRespondProposal3': {
          const p = command.payload as Parameters<typeof RelationshipEngine3.respondToProposal>[2];
          const r = RelationshipEngine3.respondToProposal(state, e2, {
            ...p,
            responderId: p.responderId || command.actorId,
          });
          success = r.success;
          message = r.message;
          data = { ...r };
          affectedDomains.push('relationship3', 'social');
          break;
        }
        case 'RelSetBoundary3': {
          const p = command.payload as Parameters<typeof RelationshipEngine3.setPersonalBoundary>[2];
          const r = RelationshipEngine3.setPersonalBoundary(state, e2, {
            ...p,
            ownerId: p.ownerId || command.actorId,
          });
          success = r.success;
          message = r.message;
          data = { ...r };
          affectedDomains.push('relationship3', 'social');
          break;
        }
        case 'RelUpdateAgreement3': {
          const p = command.payload as {
            agreementId: string;
            exclusivity?: 'MONOGAMOUS' | 'MUTUAL_OPEN_CONSENTED' | 'PLATONIC_COMPANIONSHIP';
            cohabitationAgreed?: boolean;
            sharedFinancesPolicy?: 'SEPARATE' | 'SHARED_HOUSEHOLD_POOL' | 'CUSTOM_SPLIT';
            futureGoalsSummaryTh?: string;
            personalBoundariesSummaryTh?: string;
            confirmedByBoth?: boolean;
          };
          const rel = RelationshipEngine3.ensureRelationshipState3(state, e2);
          const agr = rel.agreementsById[p.agreementId];
          if (!agr || !agr.active) {
            success = false;
            message = 'ไม่พบข้อตกลงความสัมพันธ์ที่ใช้งานอยู่';
          } else if (!p.confirmedByBoth) {
            success = false;
            message = 'การปรับปรุงข้อตกลงความสัมพันธ์ต้องได้รับการยืนยันร่วมกันทั้งสองฝ่าย';
          } else {
            if (p.exclusivity) agr.exclusivity = p.exclusivity;
            if (typeof p.cohabitationAgreed === 'boolean') agr.cohabitationAgreed = p.cohabitationAgreed;
            if (p.sharedFinancesPolicy) agr.sharedFinancesPolicy = p.sharedFinancesPolicy;
            if (p.futureGoalsSummaryTh) agr.futureGoalsSummaryTh = p.futureGoalsSummaryTh;
            if (p.personalBoundariesSummaryTh) agr.personalBoundariesSummaryTh = p.personalBoundariesSummaryTh;
            agr.amendedWorldMonth = state.tick;
            success = true;
            message = 'อัปเดตข้อตกลงร่วมกันของทั้งสองฝ่ายเรียบร้อยแล้ว';
            data = { agreement: agr };
          }
          affectedDomains.push('relationship3', 'social');
          break;
        }
        case 'RelCreateCommitment3': {
          const p = command.payload as Parameters<typeof RelationshipEngine3.createCommitment>[2];
          const r = RelationshipEngine3.createCommitment(state, e2, {
            ...p,
            initiatorId: p.initiatorId || command.actorId,
          });
          success = r.success;
          message = r.message;
          data = { ...r };
          affectedDomains.push('relationship3', 'social');
          break;
        }
        case 'RelResolveCommitment3': {
          const p = command.payload as Parameters<typeof RelationshipEngine3.resolveCommitment>[2];
          const r = RelationshipEngine3.resolveCommitment(state, e2, p);
          success = r.success;
          message = r.message;
          data = { ...r };
          affectedDomains.push('relationship3', 'social');
          break;
        }
        case 'RelMarry3': {
          const p = command.payload as Parameters<typeof RelationshipEngine3.registerMarriage>[2];
          const r = RelationshipEngine3.registerMarriage(state, e2, p);
          success = r.success;
          message = r.message;
          data = { ...r };
          affectedDomains.push('relationship3', 'family', 'dynasty');
          break;
        }
        case 'RelSeparateOrDivorce3': {
          const p = command.payload as Parameters<typeof RelationshipEngine3.separateOrDivorce>[2];
          const r = RelationshipEngine3.separateOrDivorce(state, e2, {
            ...p,
            initiatorId: p.initiatorId || command.actorId,
          });
          success = r.success;
          message = r.message;
          data = { ...r };
          affectedDomains.push('relationship3', 'family');
          break;
        }
        case 'RelFormFamilyOrAdopt3': {
          const p = command.payload as Parameters<typeof RelationshipEngine3.formFamilyChildOrAdopt>[2];
          const r = RelationshipEngine3.formFamilyChildOrAdopt(state, e2, p);
          success = r.success;
          message = r.message;
          data = { ...r };
          affectedDomains.push('relationship3', 'family', 'dynasty');
          break;
        }
        case 'RelSetParentingStyle3': {
          const p = command.payload as Parameters<typeof RelationshipEngine3.setParentingStyle>[2];
          const r = RelationshipEngine3.setParentingStyle(state, e2, {
            ...p,
            guardianId: p.guardianId || command.actorId,
          });
          success = r.success;
          message = r.message;
          data = { ...r };
          affectedDomains.push('relationship3', 'family');
          break;
        }
        case 'RelEstablishMentorship3': {
          const p = command.payload as Parameters<typeof RelationshipEngine3.establishMentorship>[2];
          const r = RelationshipEngine3.establishMentorship(state, e2, p);
          success = r.success;
          message = r.message;
          data = { ...r };
          affectedDomains.push('relationship3', 'career');
          break;
        }
        case 'RelAdvanceMentorship3': {
          const p = command.payload as Parameters<typeof RelationshipEngine3.advanceMentorshipSession>[2];
          const r = RelationshipEngine3.advanceMentorshipSession(state, e2, p);
          success = r.success;
          message = r.message;
          data = { ...r };
          affectedDomains.push('relationship3', 'career');
          break;
        }
        case 'RelFormProfessionalPartnership3': {
          const p = command.payload as Parameters<typeof RelationshipEngine3.formProfessionalPartnership>[2];
          const r = RelationshipEngine3.formProfessionalPartnership(state, e2, p);
          success = r.success;
          message = r.message;
          data = { ...r };
          affectedDomains.push('relationship3', 'career', 'economy');
          break;
        }
        case 'RelCreateOrJoinSocialCircle3': {
          const p = command.payload as Parameters<typeof RelationshipEngine3.createOrJoinSocialCircle>[2];
          const r = RelationshipEngine3.createOrJoinSocialCircle(state, e2, {
            ...p,
            actorIds: Array.isArray(p.actorIds) && p.actorIds.length > 0 ? p.actorIds : [command.actorId],
          });
          success = r.success;
          message = r.message;
          data = { ...r };
          affectedDomains.push('relationship3', 'society');
          break;
        }
        case 'RelRecordConflict3': {
          const p = command.payload as Parameters<typeof RelationshipEngine3.recordConflict>[2];
          const r = RelationshipEngine3.recordConflict(state, e2, p);
          success = r.success;
          message = r.message;
          data = { ...r };
          affectedDomains.push('relationship3', 'social');
          break;
        }
        case 'RelAttemptReconciliation3': {
          const p = command.payload as Parameters<typeof RelationshipEngine3.attemptReconciliation>[2];
          const r = RelationshipEngine3.attemptReconciliation(state, e2, {
            ...p,
            initiatorId: p.initiatorId || command.actorId,
          });
          success = r.success;
          message = r.message;
          data = { ...r };
          affectedDomains.push('relationship3', 'social');
          break;
        }
        case 'RelPropagateSocialInfo3': {
          const p = command.payload as Parameters<typeof RelationshipEngine3.propagateSocialInfo>[2];
          const r = RelationshipEngine3.propagateSocialInfo(state, e2, p);
          success = r.success;
          message = r.message;
          data = { ...r };
          affectedDomains.push('relationship3', 'social');
          break;
        }
        case 'RelSetSocialFocus3': {
          const p = command.payload as { mode: SocialFocusMode3 };
          const rel = RelationshipEngine3.ensureRelationshipState3(state, e2);
          rel.activeSocialFocus = p.mode || 'NONE';
          success = true;
          message = 'อัปเดตความตั้งใจด้านความสัมพันธ์เรียบร้อยแล้ว (ไม่บังคับตัดสินใจแทนผู้เล่น)';
          data = { activeSocialFocus: rel.activeSocialFocus };
          affectedDomains.push('relationship3');
          break;
        }
        // ---------------- PHASE 11.9 HISTORICAL DYNASTY & LEGACY ENGINE 3.0 COMMANDS ----------------
        case 'DynFoundOrUpdateDynasty3': {
          const p = command.payload as Parameters<typeof DynastyEngine3.foundOrUpdateDynasty3>[2];
          const r = DynastyEngine3.foundOrUpdateDynasty3(state, e2, p);
          success = r.success;
          message = r.message;
          data = { dynasty: r.dynasty };
          affectedDomains.push('dynasty3');
          break;
        }
        case 'DynCreateBranch3': {
          const p = command.payload as Parameters<typeof DynastyEngine3.createDynastyBranch3>[2];
          const r = DynastyEngine3.createDynastyBranch3(state, e2, p);
          success = r.success;
          message = r.message;
          data = { branch: r.branch };
          affectedDomains.push('dynasty3', 'relationship3');
          break;
        }
        case 'DynUpdateBranchStatus3': {
          const p = command.payload as Parameters<typeof DynastyEngine3.updateBranchStatus3>[2];
          const r = DynastyEngine3.updateBranchStatus3(state, e2, p);
          success = r.success;
          message = r.message;
          data = { branch: r.branch };
          affectedDomains.push('dynasty3');
          break;
        }
        case 'DynResolveDeath3': {
          const p = command.payload as Parameters<typeof DynastyEngine3.resolveCharacterDeath3>[2];
          const r = DynastyEngine3.resolveCharacterDeath3(state, e2, p);
          success = r.success;
          message = r.message;
          data = {
            alreadyResolved: r.alreadyResolved,
            deathRecord: r.deathRecord,
            lifeArchive: r.lifeArchive,
            estate: r.estate,
            dynastyEndedNaturally: r.dynastyEndedNaturally,
          };
          affectedDomains.push('dynasty3', 'character', 'economy', 'relationship3');
          break;
        }
        case 'DynTransferPlayerControl3': {
          const p = command.payload as {
            successorCharacterId: string;
            sessionId?: string;
            expectedRevision?: number;
          };
          const prevCharId = state.character.characterId || state.activeCharacterId || command.actorId;
          const prevCharName = state.character.name || 'บรรพบุรุษ';
          const r = DynastyEngine3.transferPlayerControl3(state, e2, {
            commandId: command.commandId,
            successorCharacterId: p.successorCharacterId,
            sessionId: p.sessionId || command.sessionId,
            expectedRevision: p.expectedRevision,
          });
          success = r.success;
          message = r.message;
          data = { record: r.record, idempotentReplay: r.idempotentReplay };
          if (r.success && !r.idempotentReplay) {
            const nextCharId = state.character.characterId || state.activeCharacterId || p.successorCharacterId;
            // Sync Engine 2.0 domains without fabricating mastery/rank/blessing or modifying World Month
            handleGenerationalNarrativeTransfer(state, e2, prevCharId, prevCharName, nextCharId);
            LivingSocietyEngine2.handleGenerationalSocietyTransfer(state, e2, prevCharId, nextCharId);
            AdvancedCareerEngine2.handleGenerationalCareerTransfer(state, e2, prevCharId, prevCharName, nextCharId);
            UltimatePowerEngine2.handleGenerationalPowerTransfer(state, e2, prevCharId, prevCharName, nextCharId);
            CivilizationEvolutionEngine2.handleGenerationalCivilizationTransfer(state, e2, {
              ancestorActorId: prevCharId,
              ancestorNameTh: prevCharName,
              heirActorId: nextCharId,
            });
            RelationshipEngine3.transferRelationshipDynastyOnSuccession3(
              state,
              e2,
              prevCharId,
              nextCharId
            );
          }
          affectedDomains.push('dynasty3', 'character', 'economy', 'narrative', 'society', 'career', 'power', 'civilization', 'relationship3');
          break;
        }
        case 'DynUpdateWill3': {
          const p = command.payload as Parameters<typeof DynastyEngine3.updateWill3>[2];
          const r = DynastyEngine3.updateWill3(state, e2, p);
          success = r.success;
          message = r.message;
          data = { will: r.will };
          affectedDomains.push('dynasty3', 'economy');
          break;
        }
        case 'DynRevokeWill3': {
          const p = command.payload as { ownerCharacterId?: string };
          const r = DynastyEngine3.revokeWill3(state, e2, p?.ownerCharacterId);
          success = r.success;
          message = r.message;
          affectedDomains.push('dynasty3', 'economy');
          break;
        }
        case 'DynSettleEstate3': {
          const p = command.payload as Parameters<typeof DynastyEngine3.settleEstate3>[2];
          const r = DynastyEngine3.settleEstate3(state, e2, p);
          success = r.success;
          message = r.message;
          data = { estate: r.estate };
          affectedDomains.push('dynasty3', 'economy');
          break;
        }
        case 'DynManageCollectiveAsset3': {
          const p = command.payload as Parameters<typeof DynastyEngine3.manageCollectiveAsset3>[2];
          const r = DynastyEngine3.manageCollectiveAsset3(state, e2, p);
          success = r.success;
          message = r.message;
          data = { asset: r.asset };
          affectedDomains.push('dynasty3', 'economy');
          break;
        }
        case 'DynRegisterFamilyBusiness3': {
          const p = command.payload as Parameters<typeof DynastyEngine3.registerFamilyBusiness3>[2];
          const r = DynastyEngine3.registerFamilyBusiness3(state, e2, p);
          success = r.success;
          message = r.message;
          data = { business: r.business };
          affectedDomains.push('dynasty3', 'economy');
          break;
        }
        case 'DynConsecrateHeirloom3': {
          const p = command.payload as Parameters<typeof DynastyEngine3.consecrateHeirloom3>[2];
          const r = DynastyEngine3.consecrateHeirloom3(state, e2, p);
          success = r.success;
          message = r.message;
          data = { heirloom: r.heirloom };
          affectedDomains.push('dynasty3', 'character');
          break;
        }
        case 'DynTransferHeirloom3': {
          const p = command.payload as Parameters<typeof DynastyEngine3.transferHeirloom3>[2];
          const r = DynastyEngine3.transferHeirloom3(state, e2, p);
          success = r.success;
          message = r.message;
          data = { heirloom: r.heirloom };
          affectedDomains.push('dynasty3', 'character');
          break;
        }
        case 'DynRecordAncestralKnowledge3': {
          const p = command.payload as Parameters<typeof DynastyEngine3.recordAncestralKnowledge3>[2];
          const r = DynastyEngine3.recordAncestralKnowledge3(state, e2, p);
          success = r.success;
          message = r.message;
          data = { knowledge: r.knowledge };
          affectedDomains.push('dynasty3', 'knowledge');
          break;
        }
        case 'DynStudyAncestralKnowledge3': {
          const p = command.payload as Parameters<typeof DynastyEngine3.studyAncestralKnowledge3>[2];
          const r = DynastyEngine3.studyAncestralKnowledge3(state, e2, p);
          success = r.success;
          message = r.message;
          data = { understandingPct: r.understandingPct, learned: r.learned };
          affectedDomains.push('dynasty3', 'knowledge', 'character');
          break;
        }
        case 'DynCultivateTradition3': {
          const p = command.payload as Parameters<typeof DynastyEngine3.cultivateFamilyTradition3>[2];
          const r = DynastyEngine3.cultivateFamilyTradition3(state, e2, p);
          success = r.success;
          message = r.message;
          data = { tradition: r.tradition };
          affectedDomains.push('dynasty3', 'society');
          break;
        }
        case 'DynAppointGovernanceRole3': {
          const p = command.payload as Parameters<typeof DynastyEngine3.appointGovernanceRole3>[2];
          const r = DynastyEngine3.appointGovernanceRole3(state, e2, p);
          success = r.success;
          message = r.message;
          data = { role: r.role };
          affectedDomains.push('dynasty3', 'relationship3');
          break;
        }
        case 'DynRecordHistoricalButterfly3': {
          const p = command.payload as Parameters<typeof DynastyEngine3.recordHistoricalButterfly3>[2];
          const r = DynastyEngine3.recordHistoricalButterfly3(state, e2, p);
          success = r.success;
          message = r.message;
          data = { link: r.link };
          affectedDomains.push('dynasty3', 'narrative');
          break;
        }
        case 'DynStartMultiGenProject3': {
          const p = command.payload as Parameters<typeof DynastyEngine3.startMultiGenProject3>[2];
          const r = DynastyEngine3.startMultiGenProject3(state, e2, p);
          success = r.success;
          message = r.message;
          data = { project: r.project };
          affectedDomains.push('dynasty3', 'economy');
          break;
        }
        case 'DynAdvanceMultiGenProject3': {
          const p = command.payload as Parameters<typeof DynastyEngine3.advanceMultiGenProject3>[2];
          const r = DynastyEngine3.advanceMultiGenProject3(state, e2, p);
          success = r.success;
          message = r.message;
          data = { project: r.project };
          affectedDomains.push('dynasty3', 'economy');
          break;
        }
        case 'DynSetFocusMode3': {
          const p = command.payload as { mode: DynastyFocusMode3 };
          const dyn = DynastyEngine3.ensureDynastyState3(state, e2);
          dyn.activeDynastyFocus = p.mode || 'NONE';
          success = true;
          message = 'อัปเดตแนวทางที่ตระกูลให้ความสำคัญเรียบร้อยแล้ว (ไม่บังคับการตัดสินใจส่วนตัว)';
          data = { activeDynastyFocus: dyn.activeDynastyFocus };
          affectedDomains.push('dynasty3');
          break;
        }
        default: {
          success = true;
          message = `ประมวลผลคำสั่ง ${command.commandType} สำเร็จ`;
          break;
        }
      }

      // Verify state invariants before commit
      const latestState = this.host.getState();
      const latestE2 = SimulationKernel3.ensureEngine2State(latestState);
      const inv = this.validateState(latestState);
      if (!inv.valid && rollbackSnapshot) {
        throw new Error(`INVARIANT_FAILED:${inv.errors.join(',')}`);
      }

      // Flush Domain Event Bus deterministically
      DomainEventBus.flush(latestE2.eventBus, latestState);
      this.syncMultiRngWithState(latestState, latestE2);
      latestE2.rngStreams = this.multiRng.snapshot();
      this.boundRngStreamsRef = latestE2.rngStreams;

      if (success) {
        latestE2.stateRevision += 1;
        latestE2.processedCommandIds.push(command.commandId);
        if (latestE2.processedCommandIds.length > MAX_PROCESSED_COMMANDS) {
          latestE2.processedCommandIds.splice(
            0,
            latestE2.processedCommandIds.length - MAX_PROCESSED_COMMANDS
          );
        }
      }

      const emittedCount = Math.max(0, latestE2.eventBus.totalPublished - busPublishedBefore);
      const emittedIds = latestE2.eventBus.recentHistory
        .slice(0, emittedCount)
        .map((e) => e.eventId);

      this.recordTransaction(latestE2, {
        transactionId: `tx_${latestState.tick}_${command.commandId}`,
        commandId: command.commandId,
        commandType: command.commandType,
        worldMonth: latestState.tick,
        actorId: command.actorId,
        stateRevisionBefore: revBefore,
        stateRevisionAfter: latestE2.stateRevision,
        status: success ? 'COMMITTED' : 'REJECTED',
        affectedDomains
      });

      return {
        success,
        commandId: command.commandId,
        stateRevision: latestE2.stateRevision,
        message,
        data: data as TData,
        emittedDomainEventIds: emittedIds
      };
    } catch (err) {
      // Atomic Rollback: restore exact pre-transaction state & RNG streams
      if (rollbackSnapshot) {
        this.host.setState(rollbackSnapshot);
        this.host.getRng().setState(rollbackRngState);
        this.multiRng.restore(rollbackStreams);
        this.boundRngStreamsRef = null;
        const restoredE2 = SimulationKernel3.ensureEngine2State(this.host.getState());
        this.recordTransaction(restoredE2, {
          transactionId: `tx_rb_${command.commandId}`,
          commandId: command.commandId,
          commandType: command.commandType,
          worldMonth: rollbackSnapshot.tick,
          actorId: command.actorId,
          stateRevisionBefore: revBefore,
          stateRevisionAfter: revBefore,
          status: 'ROLLED_BACK',
          affectedDomains: [],
          reason: err instanceof Error ? err.message : String(err)
        });
      }
      return {
        success: false,
        commandId: command.commandId,
        rolledBack: Boolean(rollbackSnapshot),
        stateRevision: revBefore,
        message: err instanceof Error ? err.message : 'TRANSACTION_ROLLED_BACK',
        emittedDomainEventIds: []
      };
    } finally {
      this.isProcessingCommand = false;
    }
  }

  /**
   * Deterministic Monthly Simulation Pipeline (Section 11):
   * Coordinates the existing authoritative LifeSimulationEngine tick with Engine 3.0
   * Multi-Scale World, NPC Cognition 2.0, Continuous Story Autonomy, Storylet Composer,
   * Entity Registry Sync, and Durable Domain Event Bus — strictly ONE World Clock!
   */
  private executeDeterministicMonthlyPipeline(): {
    advanced: boolean;
    hasNewPendingEvent: boolean;
    diedThisTick: boolean;
    reason?: string;
  } {
    const state = this.host.getState();
    const e2 = SimulationKernel3.ensureEngine2State(state);
    this.syncMultiRngWithState(state, e2);
    const nowMs = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
    const t0 = nowMs();

    const preFirstGate = Boolean(state.world.firstGateOpened);
    const preAwakened = Boolean(state.character.awakened);

    // Stages 1-10: Single clock and decision slot. Narrative draws do not consume the lifecycle RNG.
    const beforeTick = state.tick;
    const beforeAge = state.character.ageMonths;
    const coreRes = LifeSimulationEngine.processOneMonthTick(state, this.host.getRng(), undefined, {
      rng: this.multiRng.getStream('eventSelection'),
      contextual: () => GameDirector3.tryComposeContextualStorylet(
        state, e2, this.multiRng.getStream('narrativeVariants'), this.budgetManager.getConfig().maxStoryletCandidatesPerTick
      ),
      initiative: () => GameDirector3.arbitrateNpcInitiatives(state, e2)
    });
    const tCore = nowMs();

    if (!coreRes.advanced) {
      return coreRes;
    }

    // Publish Milestone Domain Events if triggered this tick
    const worldId = state.worldId || state.world.worldId || 'world_main';
    const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
    if (!preFirstGate && state.world.firstGateOpened) {
      DomainEventBus.publish(e2.eventBus, {
        eventType: 'FirstGateOpened',
        causalOriginId: `world_milestone_gate_${state.tick}`,
        worldMonth: state.tick,
        affectedEntityIds: [worldId],
        payload: { worldMonth: state.tick }
      });
    }
    if (!preAwakened && state.character.awakened) {
      DomainEventBus.publish(e2.eventBus, {
        eventType: state.character.world === 'isekai' ? 'BlessingGranted' : 'PowerAwakened',
        causalOriginId: `char_milestone_12_${playerId}_${state.tick}`,
        worldMonth: state.tick,
        affectedEntityIds: [playerId],
        payload: { powerName: state.character.blessingOrPowerName }
      });
    }

    // Stage 11: Multi-Scale World Simulation (Economy, Resources, Tech, Orgs, Multi-Scale Clocks)
    const tWorld0 = nowMs();
    MultiScaleWorldEngine2.processMultiScaleWorldTick(
      state,
      e2,
      this.multiRng.getStream('economy')
    );
    const tWorld1 = nowMs();

    // Stage 11.5: Living Society & Cultural Simulation (Phase 11.3 — Communities, Institutions, Cohorts, Migrations, Festivals, Hunter Transition)
    LivingSocietyEngine2.processMonthlySocietyTick(
      state,
      e2,
      this.multiRng.getStream('worldGenesis')
    );
    const tSociety1 = nowMs();

    // Stage 11.8: Advanced Career & Professional Life Simulation (Phase 11.4 — Contracts, Payroll, Loops, Practices, NPC Careers, Vacancies)
    AdvancedCareerEngine2.processMonthlyCareerSimulationTick(state, e2);

    // Stage 11.9: Ultimate Power System & Evolution Engine (Phase 11.5 — Resource Recovery, Expiry, Focus Practice, Autonomous NPC Power Growth)
    UltimatePowerEngine2.processMonthlyPowerTick(
      state,
      e2,
      this.multiRng.getStream('npcDecisions')
    );

    // Stage 11.95: Dynamic Civilization & Era Evolution (Phase 11.6 — Multi-Scale LOD: Monthly/Quarterly/Yearly/Long-Term)
    CivilizationEvolutionEngine2.processMonthlyCivilizationTick(
      state,
      e2,
      () => this.multiRng.getStream('worldGenesis').next()
    );

    // Stage 11.98: Global Economy & Industrial Simulation (Phase 11.7 — Single World Clock Monthly Ledger, Markets, Production, Logistics, Macro)
    processMonthlyGlobalEconomyTick(
      state,
      e2,
      () => this.multiRng.getStream('economy').next()
    );

    // Stage 11.99: Advanced Relationships & Social Intelligence (Phase 11.8 — Bounded Monthly Decay, Commitments, Memory Archiving, Autonomous NPC-to-NPC Life)
    RelationshipEngine3.processMonthlyRelationshipTick3(state, e2);

    // Stage 11.995: Historical Dynasty & Legacy Simulation (Phase 11.9 — O(1) Bounded Lineage Maintenance, Archive Compaction, Multi-Gen Projects, Zero Forced Marriage)
    DynastyEngine3.processMonthlyDynastyTick3(
      state,
      e2,
      this.multiRng.getStream('lifecycle')
    );

    // Stage 12: NPC Cognition 2.0 (Bounded Autonomous Planning, Goals, Knowledge, Memory)
    NpcCognitionEngine2.simulateMonthlyCognition(
      state,
      e2,
      this.multiRng.getStream('npcDecisions'),
      this.budgetManager
    );
    const tCognition1 = nowMs();

    // Stage 13: Continuous Story Engine, Dynamic Main Story Autonomy & Phase 11.2 Infinite Narrative Tick
    GameDirector3.advanceContinuousStoriesAndMainStoryAutonomy(state, e2);
    GameDirector3.tickInfiniteNarrativeMonthly(
      state,
      e2,
      this.multiRng.getStream('narrativeVariants')
    );

    if (state.character.alive && state.status === 'PLAYING') {
      NarrativeEngine3.tickNarrativeEngine3Monthly(state, e2);
    }

    // Stage 14: all decision sources now share the core presentation checkpoint.
    verifyMonthCommit(state, beforeTick, beforeAge);
    const tNarrative1 = nowMs();

    // Stage 15: Sync Normalized Entity Registry & Publish MonthAdvanced
    EntityRegistry2.syncFromGameState(e2.entityRegistry, state);
    DomainEventBus.publish(e2.eventBus, {
      eventType: 'MonthAdvanced',
      causalOriginId: `tick_${state.tick}`,
      worldMonth: state.tick,
      affectedEntityIds: [worldId, playerId],
      payload: { ageMonths: state.character.ageMonths }
    });
    const tEnd = nowMs();

    e2.lastTickDurationMs = Number((tEnd - t0).toFixed(3));
    e2.lastStageDurationsMs = {
      corePipelineMs: Number((tCore - t0).toFixed(3)),
      multiScaleWorldMs: Number((tWorld1 - tWorld0).toFixed(3)),
      livingSocietyMs: Number((tSociety1 - tWorld1).toFixed(3)),
      npcCognitionMs: Number((tCognition1 - tSociety1).toFixed(3)),
      narrativeDirectorMs: Number((tNarrative1 - tCognition1).toFixed(3)),
      registryAndBusMs: Number((tEnd - tNarrative1).toFixed(3))
    };

    return {
      advanced: true,
      hasNewPendingEvent: state.pendingEvent !== null,
      diedThisTick: coreRes.diedThisTick
    };
  }

  public advanceMonth(): CommandResult<{
    advanced: boolean;
    hasNewPendingEvent: boolean;
    diedThisTick: boolean;
    reason?: string;
  }> {
    const st = this.host.getState();
    return this.dispatchCommand({
      commandId: SimulationKernel3.makeCommandId('adv'),
      worldId: st.worldId || st.world.worldId || 'world_main',
      actorId: st.character.characterId || st.activeCharacterId || 'player_gen_1',
      sessionId: st.sessionId || 'sess_headless',
      commandType: 'AdvanceMonth',
      payload: {},
      issuedAtWorldMonth: st.tick
    });
  }

  public resumePendingDecision(): CommandResult<{ resumedAuto: boolean }> {
    const st = this.host.getState();
    return this.dispatchCommand({
      commandId: SimulationKernel3.makeCommandId('resume'),
      worldId: st.worldId || st.world.worldId || 'world_main',
      actorId: st.character.characterId || st.activeCharacterId || 'player_gen_1',
      sessionId: st.sessionId || 'sess_headless',
      commandType: 'ResumePendingDecision',
      payload: {},
      issuedAtWorldMonth: st.tick
    });
  }

  public validateState(state: GameState = this.host.getState()): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    if (!Number.isFinite(state.tick) || state.tick < 0) errors.push('INVALID_WORLD_MONTH');
    if (!Number.isFinite(state.character.ageMonths) || state.character.ageMonths < 0) errors.push('INVALID_AGE_MONTHS');
    if (!Number.isFinite(state.character.stats.money)) errors.push('NAN_PLAYER_MONEY');
    if (state.character.ageMonths < 144 && state.character.awakened) {
      errors.push('PRE_AGE12_AWAKENING_VIOLATION');
    }
    if (TimeEngine.getWorldMonth(state) !== state.tick) {
      errors.push('CLOCK_DESYNC');
    }
    if (state.engine2?.livingSociety) {
      const socCheck = LivingSocietyEngine2.validateSocietyInvariants(state, state.engine2);
      if (!socCheck.valid) {
        errors.push(...socCheck.errors);
      }
    }
    if (state.engine2?.careerSimulation) {
      const carCheck = AdvancedCareerEngine2.validateCareerInvariants(state, state.engine2);
      if (!carCheck.valid) {
        errors.push(...carCheck.errors);
      }
    }
    if (state.engine2?.ultimatePower) {
      const pwrCheck = UltimatePowerEngine2.validatePowerInvariants(state, state.engine2);
      if (!pwrCheck.valid) {
        errors.push(...pwrCheck.errors);
      }
    }
    if (state.engine2?.civilization) {
      const civCheck = CivilizationEvolutionEngine2.validateCivilizationInvariants(state, state.engine2);
      if (!civCheck.valid) {
        errors.push(...civCheck.errors);
      }
    }
    if (state.engine2?.globalEconomy) {
      const econCheck = validateGlobalEconomyInvariants(state, state.engine2);
      if (!econCheck.valid) {
        errors.push(...econCheck.errors);
      }
    }
    if (state.engine2?.relationship3) {
      const relCheck = RelationshipEngine3.validateRelationshipInvariants3(state, state.engine2);
      if (!relCheck.valid) {
        errors.push(...relCheck.errors);
      }
    }
    if (state.engine2?.dynasty3) {
      const dynCheck = DynastyEngine3.validateDynastyInvariants3(state, state.engine2);
      if (!dynCheck.valid) {
        errors.push(...dynCheck.errors);
      }
    }
    return { valid: errors.length === 0, errors };
  }

  public getDiagnostics(): Engine2DiagnosticsSnapshot {
    const state = this.host.getState();
    const e2 = SimulationKernel3.ensureEngine2State(state);

    let detailed = 0;
    let standard = 0;
    let dormant = 0;
    let archived = 0;
    for (const npc of state.npcs) {
      const tier = NpcCognitionEngine2.computeLodTier(npc);
      if (tier === 'DETAILED') detailed += 1;
      else if (tier === 'STANDARD') standard += 1;
      else if (tier === 'DORMANT') dormant += 1;
      else archived += 1;
    }

    const aggregatePopulation = Object.values(
      e2.multiScaleWorld.aggregatePopulationBySettlement
    ).reduce((acc, v) => acc + v, 0);

    return {
      engineVersion: e2.engineVersion,
      schemaVersion: e2.schemaVersion,
      narrativeVersion: e2.infiniteNarrative!.narrativeVersion,
      worldId: state.worldId || state.world.worldId || 'world_main',
      worldMonth: state.tick,
      activeCharacterId: state.character.characterId || state.activeCharacterId || 'player_gen_1',
      activeSessionId: state.sessionId || 'sess_headless',
      stateRevision: e2.stateRevision,
      lastTickDurationMs: e2.lastTickDurationMs,
      stageDurationsMs: { ...e2.lastStageDurationsMs },
      npcTierCounts: {
        detailed,
        standard,
        dormant,
        archived,
        aggregatePopulation
      },
      domainEventCount: e2.eventBus.totalPublished,
      eventBusQueueSize: e2.eventBus.durableQueue.length,
      activePopupCount: state.pendingEvent ? 1 : 0,
      pendingMandatoryQueueSize: state.phase1051EventDirector?.mandatoryQueue?.length || 0,
      causalGraphSize:
        e2.causalHistory.length +
        e2.historicalArchives.reduce((sum, a) => sum + a.causalRecords.length, 0),
      entityRegistrySize: Object.keys(e2.entityRegistry.entriesById).length,
      storyThreadsCount: e2.continuousStories.length,
      recentArbitrations: e2.arbitrationTraces.slice(0, 15),
      loadedContentPacks: WorldAndContentPackRegistry.getLoadedContentPackIds(),
      loadedWorldPackId: e2.worldPackId
    };
  }

  public getReadModel(): SimulationReadModel {
    const state = this.host.getState();
    const e2 = SimulationKernel3.ensureEngine2State(state);
    return {
      worldId: state.worldId || state.world.worldId || 'world_main',
      worldType: state.character.world,
      worldMonth: state.tick,
      stateRevision: e2.stateRevision,
      characterId: state.character.characterId || state.activeCharacterId || 'player_gen_1',
      characterName: state.character.name,
      ageMonths: state.character.ageMonths,
      alive: state.character.alive,
      money: state.character.stats.money,
      currentFocus: state.currentFocus,
      speedMultiplier: state.speedMultiplier,
      hasPendingEvent: state.pendingEvent !== null,
      pendingEvent: state.pendingEvent,
      activeStoryThreadsCount: e2.continuousStories.filter((t) => t.status === 'ACTIVE').length,
      causalRecordsCount: e2.causalHistory.length,
      npcCount: state.npcs.length,
      worldSeason: e2.multiScaleWorld.currentSeason,
      diagnostics: this.getDiagnostics()
    };
  }

  /**
   * Read-only Observable NPC Profile View (Phase 11.1 Section 42, TEST 34).
   * Strictly read-only — ZERO RNG mutation, ZERO global state mutation, ZERO hidden numeric leaks.
   */
  public getObservableNpcProfile(npcId: string): NpcObservableProfileView | null {
    return NpcCognitionEngine2.buildObservableNpcProfile(this.host.getState(), npcId);
  }

  /**
   * Developer-Only NPC Cognition Debugger Snapshot (Phase 11.1 Section 43).
   */
  public getNpcCognitionDebugSnapshot(npcId: string): NpcCognitionDebugSnapshot | null {
    const state = this.host.getState();
    SimulationKernel3.ensureEngine2State(state);
    return NpcCognitionEngine2.buildNpcCognitionDebugSnapshot(state, npcId);
  }

  /**
   * Responds to an NPC social initiative (ACCEPT / REJECT).
   */
  public respondToNpcInitiative(
    initiativeId: string,
    decision: 'ACCEPT' | 'REJECT'
  ): { resolved: boolean; summaryTh: string; replanned?: boolean } {
    const state = this.host.getState();
    const e2 = SimulationKernel3.ensureEngine2State(state);
    return NpcSocialAndInitiativeEngine.resolveNpcInitiativeResponse(state, e2, initiativeId, decision);
  }

  /**
   * Proposes a multi-actor collaboration with an autonomous NPC (NPC can accept or reject).
   */
  public proposeMultiActorCollaboration(params: {
    proposerId: string;
    targetNpcId: string;
    proposalType: MultiActorProposalRecord['proposalType'];
    titleTh: string;
    proposerMoneyCost: number;
    targetMoneyCost: number;
    resourceKey?: string;
  }): { proposal: MultiActorProposalRecord; accepted: boolean; reasonTh: string } {
    const state = this.host.getState();
    const e2 = SimulationKernel3.ensureEngine2State(state);
    return NpcSocialAndInitiativeEngine.proposeMultiActorCollaboration(state, e2, params);
  }

  /**
   * Read-only Dynamic Story Journal Read Model (Phase 11.2 Section 34, TEST 37).
   * Strictly read-only — ZERO state or RNG mutation, ZERO future spoilers, ZERO hidden threads.
   */
  public getDynamicStoryJournal(): DynamicStoryJournalReadModel {
    return buildDynamicStoryJournalReadModel(this.host.getState());
  }

  /**
   * Read-only Life Chapters 2.0 view (Phase 11.2 Section 33).
   */
  public getLifeChapters2(): LifeChapterRecord2[] {
    return getLifeChapters2ReadOnly(this.host.getState());
  }

  /**
   * Developer Story Authoring Preview (Phase 11.2 Section 38, TEST 43).
   * Runs strictly on an isolated cloned snapshot — NEVER mutates live save!
   */
  public previewStoryAuthoring(contextOverrides?: {
    ageMonths?: number;
    worldType?: 'isekai' | 'hunter';
    firstGateOpened?: boolean;
    money?: number;
    intelligence?: number;
    focus?: GameState['currentFocus'];
  }): StoryAuthoringPreviewResult {
    return StoryAuthoringTools2.previewScenarioOnTestSnapshot(
      this.host.getState(),
      contextOverrides
    );
  }

  /**
   * Responds to an open persistent narrative opportunity (ACCEPT / DECLINE).
   */
  public respondToOpportunity(
    opportunityId: string,
    decision: 'ACCEPT' | 'DECLINE'
  ): { success: boolean; reasonTh: string; opportunity?: unknown } {
    const state = this.host.getState();
    const e2 = SimulationKernel3.ensureEngine2State(state);
    return respondToOpportunity(state, e2, opportunityId, decision);
  }

  /**
   * Runs the 14-rule Narrative Content Compiler validation (Phase 11.2 Section 39).
   */
  public validateNarrativeContent(): NarrativeCompilerReport {
    return compileAndValidateNarrativeContent();
  }

  /**
   * Read-only World & Society Panel Read Model (Phase 11.3 Section 41, TEST 38).
   * Strictly read-only — ZERO state/NPC/event/RNG mutation!
   */
  public getWorldAndSocietyReadModel(): WorldAndSocietyReadModel2 {
    return buildWorldAndSocietyReadModel(this.host.getState());
  }

  /**
   * Read-only Character Social Profile Read Model (Phase 11.3 Section 42).
   * Strictly read-only — ZERO single social-worth score, ZERO private NPC beliefs!
   */
  public getSocialProfileReadModel(): SocialProfileReadModel2 {
    return buildSocialProfileReadModel(this.host.getState());
  }

  /**
   * Validates all Phase 11.3 Society & Culture content packs.
   */
  public validateSocietyContent(): SocietyContentValidationReport2 {
    return SocietyContentRegistry2.validateSocietyContent();
  }

  /**
   * Read-only Professional Opportunity Board Read Model (Phase 11.4).
   * Strictly read-only — ZERO state/NPC/event/RNG mutation!
   */
  public getProfessionalOpportunityBoardReadModel(): ProfessionalOpportunityBoardReadModel2 {
    return buildProfessionalOpportunityBoardReadModel(this.host.getState());
  }

  /**
   * Read-only Multidimensional Career Profile Read Model (Phase 11.4).
   * Strictly read-only — ZERO state/NPC/event/RNG mutation!
   */
  public getCareerProfileReadModel(): CareerProfileReadModel2 {
    return buildCareerProfileReadModel(this.host.getState());
  }

  /**
   * Read-only Career Developer Diagnostics Report (Phase 11.4).
   */
  public getCareerDiagnosticsReport(): CareerDiagnosticsReport2 {
    return CareerDeveloperTools2.buildCareerDiagnosticsReport(this.host.getState());
  }

  /**
   * Validates all Phase 11.4 Career & Professional Life content packs.
   */
  public validateCareerContent(): ReturnType<typeof CareerContentRegistry2.validateCareerContent> {
    return CareerContentRegistry2.validateCareerContent();
  }

  /**
   * Read-only Power Explorer Read Model (Phase 11.5).
   * Strictly read-only — ZERO state/NPC/event/RNG mutation, ZERO hidden potential leaks!
   */
  public getPowerExplorerReadModel(): PowerExplorerReadModel2 {
    const state = this.host.getState();
    return buildPowerExplorerReadModel(state, state.engine2);
  }

  /**
   * Read-only Power Developer Diagnostics Report (Phase 11.5).
   */
  public getPowerDiagnosticsReport(): PowerDeveloperDiagnosticsReport2 {
    const state = this.host.getState();
    return PowerDeveloperTools2.buildDiagnosticsReport(state, state.engine2);
  }

  /**
   * Validates all Phase 11.5 Ultimate Power content packs.
   */
  public validatePowerContent(): ReturnType<typeof validatePowerContent> {
    return validatePowerContent();
  }

  /**
   * Read-only World & Civilization Explorer Read Model (Phase 11.6).
   * Strictly read-only — ZERO state/NPC/event/RNG mutation, ZERO hidden research leaks!
   */
  public getCivilizationExplorerReadModel(): CivilizationExplorerReadModel2 {
    const state = this.host.getState();
    return buildCivilizationExplorerReadModel(state);
  }

  /**
   * Read-only Civilization Developer Diagnostics Report (Phase 11.6).
   */
  public getCivilizationDiagnosticsReport(): CivilizationDiagnosticsReport2 {
    const state = this.host.getState();
    return CivilizationDeveloperTools2.buildDiagnosticsReport(state);
  }

  /**
   * Validates all Phase 11.6 Dynamic Civilization & Era Evolution content packs.
   */
  public validateCivilizationContent(): ReturnType<typeof validateCivilizationContent> {
    return validateCivilizationContent();
  }

  /**
   * Read-only Global Economy & Financial Dashboard Read Model (Phase 11.7).
   * Strictly read-only — ZERO state/RNG mutation, ZERO fake history, ZERO private NPC data leaks!
   */
  public getGlobalEconomyDashboardReadModel(): GlobalEconomyDashboardReadModel2 {
    return buildGlobalEconomyDashboardReadModel(this.host.getState());
  }

  /**
   * Read-only Global Economy Diagnostics & Audit Report (Phase 11.7).
   */
  public getGlobalEconomyDiagnosticsReport(): GlobalEconomyDiagnosticsReport2 {
    return GlobalEconomyDeveloperTools2.buildDiagnosticsReport(this.host.getState());
  }

  /**
   * Validates all Phase 11.7 Global Economy & Industrial Simulation content packs.
   */
  public validateGlobalEconomyContent(): ReturnType<typeof validateGlobalEconomyContent> {
    return validateGlobalEconomyContent();
  }

  /**
   * Read-only Relationship Hub Read Model (Phase 11.8).
   * Strictly read-only — ZERO state/RNG mutation, ZERO fake history, ZERO hidden NPC stats leaked!
   */
  public getRelationshipHubReadModel3(): RelationshipHubReadModel3 {
    const state = this.host.getState();
    const e2 = state.engine2;
    if (!e2) {
      return RelationshipReadModelsAndTools3.buildRelationshipHubReadModel3(
        state,
        SimulationKernel3.ensureEngine2State(state)
      );
    }
    return RelationshipReadModelsAndTools3.buildRelationshipHubReadModel3(state, e2);
  }

  /**
   * Read-only Relationship Engine 3.0 Diagnostics & Audit Report (Phase 11.8).
   */
  public getRelationshipDiagnosticsReport3(): RelationshipDiagnosticsReport3 {
    const state = this.host.getState();
    const e2 = state.engine2 || SimulationKernel3.ensureEngine2State(state);
    return RelationshipReadModelsAndTools3.buildDiagnosticsReport3(state, e2);
  }

  /**
   * Validates all Phase 11.8 Relationship & Social Intelligence content packs.
   */
  public validateRelationshipContent3(): ReturnType<typeof validateRelationshipContent3> {
    return validateRelationshipContent3();
  }

  /**
   * Read-only Dynasty & Legacy Hub Read Model (Phase 11.9).
   * Strictly read-only — ZERO state/RNG mutation, ZERO fabricated heirs, ZERO future spoilers!
   */
  public getDynastyHubReadModel3(treeQuery?: DynastyFamilyTreeQueryOptions3): DynastyHubReadModel3 {
    const state = this.host.getState();
    const e2 = state.engine2 || SimulationKernel3.ensureEngine2State(state);
    return buildDynastyHubReadModel3(state, e2, treeQuery);
  }

  /**
   * Read-only Dynasty Engine 3.0 Diagnostics & Integrity Audit Report (Phase 11.9).
   */
  public getDynastyDiagnosticsReport3(): DynastyDiagnosticsReport3 {
    const state = this.host.getState();
    const e2 = state.engine2 || SimulationKernel3.ensureEngine2State(state);
    return buildDynastyDiagnosticsReport3(state, e2);
  }

  /**
   * Read-only Eligible Playable Successor Previews (Phase 11.9).
   * Strictly verified direct living descendants only — NEVER fabricates heirs.
   */
  public getSuccessorPreviews3(deceasedCharacterId?: string): SuccessorPreview3[] {
    const state = this.host.getState();
    const e2 = state.engine2 || SimulationKernel3.ensureEngine2State(state);
    return buildSuccessorPreviews3(state, e2, deceasedCharacterId);
  }

  /**
   * Validates all Phase 11.9 Dynasty, Inheritance & Historical Legacy content packs.
   */
  public validateDynastyContent3(): ReturnType<typeof validateDynastyContent3> {
    return validateDynastyContent3();
  }

  /**
   * Read-only Phase 12 Future Compatibility Contract (Phase 11.9 Section 47).
   * Explicitly guarantees crossWorldGameplayEnabled === false.
   */
  public getPhase12ExtensionContract3(): Phase12ExtensionContract3 {
    const state = this.host.getState();
    const e2 = state.engine2 || SimulationKernel3.ensureEngine2State(state);
    return DynastyEngine3.buildPhase12ExtensionContract3(state, e2);
  }

  private recordTransaction(e2: Engine2RuntimeState, rec: TransactionRecord): void {
    e2.recentTransactions.unshift(rec);
    if (e2.recentTransactions.length > MAX_RECENT_TRANSACTIONS) {
      e2.recentTransactions.length = MAX_RECENT_TRANSACTIONS;
    }
  }
}

// Compatibility for integrations importing the original class name.
export { SimulationKernel3 as SimulationKernel2 };
