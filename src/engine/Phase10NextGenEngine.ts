import {
  ActiveRecoveryChainState,
  AutoPlayStatus,
  ContentCoverageCell,
  ContentCoverageMatrixReport,
  DifficultyBalanceProfile,
  FinancialTransactionRecord,
  GameDifficultyMode,
  GameState,
  LifeStageType,
  MonthlyTickPipelineStage,
  Phase10ContentValidationReport,
  Phase10DiagnosticsReport,
  Phase10EngineState,
  ProceduralActorRole,
  QuarantinedEventRecord,
  RecoveryChainCategory,
  TickContinuationCheckpoint,
  TutorialGuideStep,
  TutorialProgressState,
  WorldType
} from '../types/game';
import {
  DIFFICULTY_BALANCE_PROFILES,
  PHASE10_RECOVERY_STORY_CHAINS,
  PHASE10_TUTORIAL_STEPS
} from '../data/phase10RecoveryAndGapCatalog';
import { ALL_EVENTS } from '../data/events';
import { PHASE99_EVENT_ARCHETYPES } from '../data/phase99EventArchetypesCatalog';
import { ContextualRealismEngine } from './ContextualRealismEngine';
import { Phase99ProceduralNarrativeEngine } from './Phase99ProceduralNarrativeEngine';
import { SeededRNG } from '../utils/rng';

const CJK_REGEX = /[\u4E00-\u9FFF\u3400-\u4DBF\u3040-\u30FF\uAC00-\uD7AF]/;

export class Phase10NextGenEngine {
  private static cachedValidationReport: Phase10ContentValidationReport | null = null;
  private static quarantinedSet: Set<string> = new Set();

  /**
   * Ensures `state.phase10` is initialized and migrated cleanly on any new or loaded GameState.
   */
  public static ensurePhase10State(state: GameState): Phase10EngineState {
    if (!state.phase10) {
      state.phase10 = {
        version: 10,
        difficultyMode: 'NORMAL',
        autoPlayStatus: (state.playbackMode as AutoPlayStatus) || 'MANUAL',
        tickCheckpoint: null,
        activeRecoveryChains: [],
        completedRecoveryChainIds: [],
        quarantinedEventIds: [],
        tutorialProgress: {
          completed: false,
          skipped: false,
          currentStepIndex: 0,
          totalSteps: PHASE10_TUTORIAL_STEPS.length
        },
        lastTickDurationMs: 0,
        recentTickDurationsMs: [],
        canonicalSyncChecksCount: 0,
        canonicalRepairsAppliedCount: 0,
        atomicTransactionIds: []
      };
    } else {
      if (!state.phase10.difficultyMode) state.phase10.difficultyMode = 'NORMAL';
      if (!state.phase10.autoPlayStatus) {
        state.phase10.autoPlayStatus = (state.playbackMode as AutoPlayStatus) || 'MANUAL';
      }
      if (!Array.isArray(state.phase10.activeRecoveryChains)) {
        state.phase10.activeRecoveryChains = [];
      }
      if (!Array.isArray(state.phase10.completedRecoveryChainIds)) {
        state.phase10.completedRecoveryChainIds = [];
      }
      if (!Array.isArray(state.phase10.quarantinedEventIds)) {
        state.phase10.quarantinedEventIds = [];
      }
      if (!state.phase10.tutorialProgress) {
        state.phase10.tutorialProgress = {
          completed: false,
          skipped: false,
          currentStepIndex: 0,
          totalSteps: PHASE10_TUTORIAL_STEPS.length
        };
      }
      if (!Array.isArray(state.phase10.recentTickDurationsMs)) {
        state.phase10.recentTickDurationsMs = [];
      }
      if (!Array.isArray(state.phase10.atomicTransactionIds)) {
        state.phase10.atomicTransactionIds = [];
      }
    }
    return state.phase10;
  }

  /**
   * Section 4, 5 & 9: Canonical GameState Synchronization
   * Eliminates split-brain state across:
   * - worldMonth <-> tick
   * - characterAgeMonths = worldMonth - birthWorldMonth
   * - displayAge = Math.floor(characterAgeMonths / 12), displayMonth = (characterAgeMonths % 12) + 1 (1..12)
   * - character.stats.money <-> personalFinances.cash
   * - activeCharacterId <-> character.characterId
   */
  public static syncCanonicalGameState(
    state: GameState,
    options?: { preferMoneyFrom?: 'stats' | 'finance' }
  ): { healthy: boolean; repairsApplied: string[]; displayAge: number; displayMonth: number } {
    const p10 = this.ensurePhase10State(state);
    p10.canonicalSyncChecksCount = (p10.canonicalSyncChecksCount || 0) + 1;
    const repairsApplied: string[] = [];

    // 1. Canonical World Month = state.tick
    if (typeof state.tick !== 'number' || Number.isNaN(state.tick) || state.tick < 0) {
      state.tick = 0;
      repairsApplied.push('repaired_invalid_tick');
    }
    if (state.worldMonth !== state.tick) {
      state.worldMonth = state.tick;
      repairsApplied.push('synced_worldMonth_to_tick');
    }

    // 2. Canonical Active Character ID
    if (!state.character.characterId) {
      state.character.characterId = state.activeCharacterId || 'char_gen1_root';
      repairsApplied.push('assigned_characterId');
    }
    if (state.activeCharacterId !== state.character.characterId) {
      state.activeCharacterId = state.character.characterId;
      repairsApplied.push('synced_activeCharacterId');
    }

    // 3. Canonical Birth World Month & Age Months Formula:
    // characterAgeMonths = worldMonth - birthWorldMonth
    if (
      typeof state.character.ageMonths !== 'number' ||
      Number.isNaN(state.character.ageMonths) ||
      state.character.ageMonths < 0
    ) {
      state.character.ageMonths = 0;
      repairsApplied.push('repaired_negative_or_nan_ageMonths');
    }

    const expectedBirthWorldMonth = state.worldMonth - state.character.ageMonths;
    if (typeof state.character.birthWorldMonth !== 'number' || Number.isNaN(state.character.birthWorldMonth)) {
      state.character.birthWorldMonth = expectedBirthWorldMonth;
      repairsApplied.push('initialized_birthWorldMonth');
    } else if (state.character.birthWorldMonth !== expectedBirthWorldMonth) {
      // Keep character.ageMonths and birthWorldMonth strictly consistent with worldMonth
      state.character.birthWorldMonth = expectedBirthWorldMonth;
      repairsApplied.push('reconciled_birthWorldMonth_with_ageMonths');
    }

    const characterAgeMonths = state.worldMonth - state.character.birthWorldMonth;
    const displayAge = Math.floor(characterAgeMonths / 12);
    const displayMonth = (characterAgeMonths % 12) + 1;

    // 4. Canonical Money Synchronization: character.stats.money <-> personalFinances.cash
    const rawStatsMoney = Number.isFinite(state.character.stats.money)
      ? Math.max(0, Math.round(state.character.stats.money))
      : 0;
    state.character.stats.money = rawStatsMoney;

    if (state.personalFinances) {
      const rawFinanceCash = Number.isFinite(state.personalFinances.cash)
        ? Math.max(0, Math.round(state.personalFinances.cash))
        : rawStatsMoney;

      if (rawStatsMoney !== rawFinanceCash) {
        const canonicalCash =
          options?.preferMoneyFrom === 'finance' ? rawFinanceCash : rawStatsMoney;
        state.character.stats.money = canonicalCash;
        state.personalFinances.cash = canonicalCash;
        repairsApplied.push('synced_stats_money_and_personalFinances_cash');
      }

      // Recompute canonical netWorth
      const savings = Number.isFinite(state.personalFinances.savings) ? state.personalFinances.savings : 0;
      const assetsVal = Number.isFinite(state.personalFinances.totalAssetValue)
        ? state.personalFinances.totalAssetValue
        : 0;
      const bizVal = Number.isFinite(state.personalFinances.businessHoldingsValue)
        ? state.personalFinances.businessHoldingsValue
        : 0;
      const debtVal = Number.isFinite(state.personalFinances.totalDebt)
        ? state.personalFinances.totalDebt
        : 0;
      state.personalFinances.netWorth = Math.round(
        state.personalFinances.cash + savings + assetsVal + bizVal - debtVal
      );
    }

    // 5. PlaybackMode <-> phase10.autoPlayStatus sync
    if (p10.autoPlayStatus !== state.playbackMode) {
      p10.autoPlayStatus = state.playbackMode as AutoPlayStatus;
    }

    if (repairsApplied.length > 0) {
      p10.canonicalRepairsAppliedCount =
        (p10.canonicalRepairsAppliedCount || 0) + repairsApplied.length;
    }

    return {
      healthy: repairsApplied.length === 0,
      repairsApplied,
      displayAge,
      displayMonth
    };
  }

  /**
   * Section 5: Authoritative Age Display Helper
   * Guarantees displayMonth is always in [1..12] and never Month 0 or Month 13.
   */
  public static computeCanonicalAgeDisplay(state: GameState): {
    characterAgeMonths: number;
    displayAge: number;
    displayMonth: number;
    formattedTh: string;
  } {
    const worldMonth = typeof state.worldMonth === 'number' ? state.worldMonth : state.tick;
    const birthWorldMonth =
      typeof state.character.birthWorldMonth === 'number'
        ? state.character.birthWorldMonth
        : worldMonth - state.character.ageMonths;
    const characterAgeMonths = Math.max(0, worldMonth - birthWorldMonth);
    const displayAge = Math.floor(characterAgeMonths / 12);
    const displayMonth = (characterAgeMonths % 12) + 1;
    return {
      characterAgeMonths,
      displayAge,
      displayMonth,
      formattedTh: `อายุ ${displayAge} ปี เดือนที่ ${displayMonth}`
    };
  }

  /**
   * Section 32 & 35: Difficulty Architecture & Balance Profile
   */
  public static getDifficultyProfile(state: GameState): DifficultyBalanceProfile {
    const p10 = this.ensurePhase10State(state);
    return DIFFICULTY_BALANCE_PROFILES[p10.difficultyMode] || DIFFICULTY_BALANCE_PROFILES.NORMAL;
  }

  public static setGameDifficulty(
    state: GameState,
    mode: GameDifficultyMode
  ): DifficultyBalanceProfile {
    const p10 = this.ensurePhase10State(state);
    p10.difficultyMode = mode;
    return DIFFICULTY_BALANCE_PROFILES[mode];
  }

  /**
   * Applies the active difficulty profile modifiers to monthly simulation without breaking age/era realism.
   */
  public static applyDifficultyProfileToMonthlyTick(state: GameState): void {
    const profile = this.getDifficultyProfile(state);
    if (profile.mode === 'NORMAL') return;

    const c = state.character;
    if (!c.alive) return;

    if (profile.mode === 'RELAXED') {
      // Faster recovery & slightly higher monthly savings buffer
      c.stats.hp = Math.min(100, c.stats.hp + 2);
      c.stats.stress = Math.max(0, c.stats.stress - 2);
      if (state.currentFocus === 'work') {
        c.stats.money = Math.max(0, Math.round(c.stats.money + 25));
      }
    } else if (profile.mode === 'CHALLENGING') {
      // Higher living cost pressure and slightly higher stress under heavy focus
      const extraCost = c.ageMonths >= 180 ? 18 : 0;
      if (extraCost > 0 && c.stats.money >= extraCost) {
        c.stats.money = Math.max(0, c.stats.money - extraCost);
      }
      if (state.currentFocus !== 'rest' && state.currentFocus !== 'social') {
        c.stats.stress = Math.min(100, c.stats.stress + 1);
      }
    }
    this.syncCanonicalGameState(state, { preferMoneyFrom: 'stats' });
  }

  /**
   * Section 7 & 8: Auto Play Engine 2.0 State Machine & Tick Continuation Checkpoint
   */
  public static transitionAutoPlayStatus(
    state: GameState,
    nextStatus: AutoPlayStatus,
    options?: { preserveWasAutoRunning?: boolean }
  ): AutoPlayStatus {
    const p10 = this.ensurePhase10State(state);
    if (nextStatus === 'RUNNING') {
      state.playbackMode = 'RUNNING';
      state.wasAutoRunning = true;
    } else if (
      nextStatus === 'PAUSED_BY_CHOICE' ||
      nextStatus === 'PAUSED_BY_MILESTONE' ||
      nextStatus === 'PAUSED_BY_NAVIGATION'
    ) {
      if (!options?.preserveWasAutoRunning) {
        state.wasAutoRunning = state.playbackMode === 'RUNNING' || state.wasAutoRunning;
      }
      state.playbackMode = nextStatus;
    } else if (nextStatus === 'PAUSED_BY_USER' || nextStatus === 'MANUAL') {
      state.playbackMode = nextStatus;
      state.wasAutoRunning = false;
    } else {
      state.playbackMode = nextStatus;
      state.wasAutoRunning = false;
    }
    p10.autoPlayStatus = state.playbackMode;
    return p10.autoPlayStatus;
  }

  public static createTickContinuationCheckpoint(
    state: GameState,
    pendingEventId: string,
    completedStages: MonthlyTickPipelineStage[],
    remainingStages: MonthlyTickPipelineStage[],
    wasAutoRunningAtInterrupt: boolean
  ): TickContinuationCheckpoint {
    const p10 = this.ensurePhase10State(state);
    const checkpoint: TickContinuationCheckpoint = {
      tickId: `tick_${state.tick}_char_${state.activeCharacterId || state.character.characterId || 'gen1'}`,
      worldMonth: state.tick,
      activeCharacterId: state.activeCharacterId || state.character.characterId || 'char_gen1',
      completedStages,
      pendingEventId,
      remainingStages,
      rngState: state.rngState,
      wasAutoRunningAtInterrupt,
      createdAtTimestamp: Date.now()
    };
    p10.tickCheckpoint = checkpoint;
    return checkpoint;
  }

  public static completeTickCheckpointAfterChoice(state: GameState): {
    resumedFromCheckpoint: boolean;
    shouldResumeAutoPlay: boolean;
    completedWorldMonth: number;
  } {
    const p10 = this.ensurePhase10State(state);
    const cp = p10.tickCheckpoint;
    const shouldResumeAutoPlay = Boolean(cp?.wasAutoRunningAtInterrupt || state.wasAutoRunning);
    const completedWorldMonth = cp ? cp.worldMonth : state.tick;
    p10.tickCheckpoint = null;

    if (state.status === 'DEAD' || !state.character.alive) {
      this.transitionAutoPlayStatus(state, 'ENDED');
      return {
        resumedFromCheckpoint: Boolean(cp),
        shouldResumeAutoPlay: false,
        completedWorldMonth
      };
    }

    // Hotfix 11.3.1 Section 10: If a Blocking Milestone Presentation is active or queued, transition directly to PAUSED_BY_MILESTONE with zero gap!
    const hasPendingMilestone = Boolean(
      (state.phase104?.activeMilestonePresentation &&
        state.phase104.activeMilestonePresentation.acknowledgementStatus !== 'ACKNOWLEDGED') ||
        (state.phase104?.pendingMilestoneQueue && state.phase104.pendingMilestoneQueue.length > 0) ||
        state.phase104?.schedulerLockState?.activePauseReasons?.includes('MILESTONE_ACKNOWLEDGEMENT')
    );

    if (hasPendingMilestone) {
      this.transitionAutoPlayStatus(state, 'PAUSED_BY_MILESTONE', { preserveWasAutoRunning: true });
      this.syncCanonicalGameState(state, { preferMoneyFrom: 'stats' });
      return {
        resumedFromCheckpoint: Boolean(cp),
        shouldResumeAutoPlay: false,
        completedWorldMonth
      };
    }

    // Also respect any active navigation/settings/save or user pause reasons
    const pauseReasons = state.phase104?.schedulerLockState?.activePauseReasons || [];
    if (
      pauseReasons.includes('SETTINGS') ||
      pauseReasons.includes('SAVE_MANAGEMENT') ||
      pauseReasons.includes('NAVIGATION')
    ) {
      this.transitionAutoPlayStatus(state, 'PAUSED_BY_NAVIGATION', { preserveWasAutoRunning: true });
      this.syncCanonicalGameState(state, { preferMoneyFrom: 'stats' });
      return {
        resumedFromCheckpoint: Boolean(cp),
        shouldResumeAutoPlay: false,
        completedWorldMonth
      };
    }
    if (pauseReasons.includes('USER_PAUSE')) {
      this.transitionAutoPlayStatus(state, 'PAUSED_BY_USER');
      this.syncCanonicalGameState(state, { preferMoneyFrom: 'stats' });
      return {
        resumedFromCheckpoint: Boolean(cp),
        shouldResumeAutoPlay: false,
        completedWorldMonth
      };
    }

    if (shouldResumeAutoPlay) {
      this.transitionAutoPlayStatus(state, 'RUNNING');
    } else {
      const prevMode = state.phase104?.schedulerLockState?.previousPlaybackMode;
      this.transitionAutoPlayStatus(state, prevMode === 'PAUSED_BY_USER' ? 'PAUSED_BY_USER' : 'MANUAL');
    }

    this.syncCanonicalGameState(state, { preferMoneyFrom: 'stats' });
    return {
      resumedFromCheckpoint: Boolean(cp),
      shouldResumeAutoPlay,
      completedWorldMonth
    };
  }

  /**
   * Section 20 & 44: Atomic Financial Transaction Recorder with Idempotency
   */
  public static recordAtomicTransaction(
    state: GameState,
    params: {
      transactionId: string;
      type: 'INCOME' | 'EXPENSE';
      source: string;
      category: string;
      amount: number; // positive magnitude; sign determined by type
      relatedEntityId?: string;
      description: string;
    }
  ): { applied: boolean; duplicateBlocked: boolean; balanceAfter: number } {
    const p10 = this.ensurePhase10State(state);
    this.syncCanonicalGameState(state, { preferMoneyFrom: 'stats' });

    if (p10.atomicTransactionIds.includes(params.transactionId)) {
      return {
        applied: false,
        duplicateBlocked: true,
        balanceAfter: state.character.stats.money
      };
    }

    const magnitude = Math.max(0, Math.round(Math.abs(params.amount)));
    const signedDelta = params.type === 'INCOME' ? magnitude : -magnitude;
    const nextBalance = Math.max(0, state.character.stats.money + signedDelta);

    state.character.stats.money = nextBalance;
    if (state.personalFinances) {
      state.personalFinances.cash = nextBalance;
    }

    p10.atomicTransactionIds.push(params.transactionId);
    if (p10.atomicTransactionIds.length > 300) {
      p10.atomicTransactionIds = p10.atomicTransactionIds.slice(-300);
    }

    const txRecord: FinancialTransactionRecord = {
      transactionId: params.transactionId,
      id: params.transactionId,
      worldMonth: state.tick,
      tick: state.tick,
      ageYears: Math.floor(state.character.ageMonths / 12),
      type: params.type,
      source: params.source,
      category: params.category,
      amount: signedDelta,
      balanceAfter: nextBalance,
      relatedEntityId: params.relatedEntityId,
      description: params.description,
      note: params.description
    };

    if (!Array.isArray(state.transactionLedger)) {
      state.transactionLedger = [];
    }
    state.transactionLedger.push(txRecord);
    if (state.transactionLedger.length > 120) {
      state.transactionLedger = state.transactionLedger.slice(-120);
    }

    if (state.personalFinances) {
      if (!Array.isArray(state.personalFinances.transactionLedger)) {
        state.personalFinances.transactionLedger = [];
      }
      state.personalFinances.transactionLedger.push(txRecord);
      if (state.personalFinances.transactionLedger.length > 120) {
        state.personalFinances.transactionLedger =
          state.personalFinances.transactionLedger.slice(-120);
      }
    }

    this.syncCanonicalGameState(state, { preferMoneyFrom: 'stats' });
    return {
      applied: true,
      duplicateBlocked: false,
      balanceAfter: nextBalance
    };
  }

  /**
   * Section 25: Development Content Validator & Quarantine System
   */
  public static validateAllEventRegistries(forceRevalidate = false): Phase10ContentValidationReport {
    if (this.cachedValidationReport && !forceRevalidate) {
      return this.cachedValidationReport;
    }

    const seenIds = new Set<string>();
    const duplicateIdsFound: string[] = [];
    const quarantinedEvents: QuarantinedEventRecord[] = [];
    let cjkCharactersFound = 0;
    let unresolvedPlaceholdersFound = 0;
    let invalidOutcomeHandlersFound = 0;
    let validStaticEventsCount = 0;

    this.quarantinedSet.clear();

    for (const ev of ALL_EVENTS) {
      const reasons: string[] = [];
      if (!ev.id || typeof ev.id !== 'string') {
        reasons.push('missing_event_id');
      } else if (seenIds.has(ev.id)) {
        duplicateIdsFound.push(ev.id);
        reasons.push('duplicate_event_id');
      } else {
        seenIds.add(ev.id);
      }

      if (!ev.world || !['isekai', 'hunter', 'common'].includes(ev.world)) {
        reasons.push('invalid_world_scope');
      }

      if (!Array.isArray(ev.choices) || ev.choices.length < 2) {
        reasons.push('fewer_than_2_choices');
      }

      const textPool = [
        ev.title || '',
        ev.descriptionTemplate || '',
        ...(ev.choices || []).flatMap((c) => [
          c.text || '',
          c.shortTermPreview || '',
          c.longTermPreview || '',
          c.successOutcome?.narrativeText || '',
          c.failureOutcome?.narrativeText || ''
        ])
      ].join(' ');

      if (CJK_REGEX.test(textPool)) {
        cjkCharactersFound += 1;
        reasons.push('contains_cjk_characters');
      }

      if (/\b(undefined|null|NaN)\b/.test(textPool)) {
        unresolvedPlaceholdersFound += 1;
        reasons.push('contains_unresolved_literal_token');
      }

      for (const ch of ev.choices || []) {
        if (!ch.successOutcome || typeof ch.successOutcome.narrativeText !== 'string') {
          invalidOutcomeHandlersFound += 1;
          reasons.push(`missing_outcome_handler_${ch.id}`);
        }
      }

      if (reasons.length > 0) {
        this.quarantinedSet.add(ev.id);
        quarantinedEvents.push({
          eventId: ev.id,
          title: ev.title || ev.id,
          reasons,
          detectedAtWorldMonth: 0
        });
      } else {
        validStaticEventsCount += 1;
      }
    }

    let validProceduralArchetypesCount = 0;
    for (const arch of PHASE99_EVENT_ARCHETYPES) {
      const archText = [
        arch.titleTemplateTh,
        arch.situationTemplateTh,
        arch.motivationTemplateTh,
        arch.conflictOrOpportunityTemplateTh,
        arch.stakesTemplateTh
      ].join(' ');

      const hasCjk = CJK_REGEX.test(archText);
      if (hasCjk) cjkCharactersFound += 1;
      if (
        arch.id &&
        arch.choiceBlueprintIds.length >= 2 &&
        !hasCjk
      ) {
        validProceduralArchetypesCount += 1;
      } else {
        this.quarantinedSet.add(arch.id);
        quarantinedEvents.push({
          eventId: arch.id,
          title: arch.titleTemplateTh,
          reasons: ['invalid_procedural_archetype'],
          detectedAtWorldMonth: 0
        });
      }
    }

    const report: Phase10ContentValidationReport = {
      totalStaticEventsChecked: ALL_EVENTS.length,
      totalProceduralArchetypesChecked: PHASE99_EVENT_ARCHETYPES.length,
      validStaticEventsCount,
      validProceduralArchetypesCount,
      quarantinedEvents,
      duplicateIdsFound,
      cjkCharactersFound,
      unresolvedPlaceholdersFound,
      invalidOutcomeHandlersFound,
      allPassed:
        quarantinedEvents.length === 0 &&
        duplicateIdsFound.length === 0 &&
        cjkCharactersFound === 0 &&
        unresolvedPlaceholdersFound === 0 &&
        invalidOutcomeHandlersFound === 0
    };

    this.cachedValidationReport = report;
    return report;
  }

  public static isEventQuarantined(eventId: string, state?: GameState): boolean {
    if (!this.cachedValidationReport) {
      this.validateAllEventRegistries();
    }
    if (this.quarantinedSet.has(eventId)) return true;
    if (state?.phase10?.quarantinedEventIds?.includes(eventId)) return true;
    return false;
  }

  public static quarantineEventAtRuntime(
    state: GameState,
    eventId: string,
    reason: string
  ): void {
    const p10 = this.ensurePhase10State(state);
    this.quarantinedSet.add(eventId);
    if (!p10.quarantinedEventIds.includes(eventId)) {
      p10.quarantinedEventIds.push(eventId);
    }
    if (!Array.isArray(state.developerErrors)) {
      state.developerErrors = [];
    }
    state.developerErrors.push({
      id: `quarantine_${eventId}_${state.tick}`,
      timestamp: new Date().toISOString(),
      errorType: 'EVENT_QUARANTINED',
      message: `Quarantined event ${eventId}: ${reason}`,
      world: state.character.world,
      ageMonths: state.character.ageMonths,
      tick: state.tick,
      eventId,
      seed: state.seed,
      relevantStateSummary: `age=${Math.floor(state.character.ageMonths / 12)}y, career=${state.character.careerId}`
    });
  }

  /**
   * Section 33: Content Gap Coverage Matrix Audit
   * Checks World x LifeStage x PowerState x CareerDomain coverage across static, procedural, and recovery content.
   */
  public static computeContentCoverageMatrix(): ContentCoverageMatrixReport {
    const worlds: WorldType[] = ['isekai', 'hunter'];
    const lifeStages: Array<{ stage: LifeStageType; sampleAgeYears: number }> = [
      { stage: 'EARLY_CHILDHOOD', sampleAgeYears: 3 },
      { stage: 'CHILDHOOD_EDUCATION', sampleAgeYears: 9 },
      { stage: 'ADOLESCENCE', sampleAgeYears: 13 },
      { stage: 'EARLY_CAREER_PATH', sampleAgeYears: 16 },
      { stage: 'ADULT_LIFE', sampleAgeYears: 24 },
      { stage: 'ESTABLISHED_LIFE', sampleAgeYears: 40 },
      { stage: 'LATE_LIFE', sampleAgeYears: 60 }
    ];
    const powerStates: Array<'AWAKENED' | 'UNAWAKENED'> = ['AWAKENED', 'UNAWAKENED'];
    const careerDomains: ContentCoverageCell['careerDomain'][] = [
      'COMBAT_ADVENTURE',
      'SCHOLAR_RESEARCH',
      'COMMERCE_CRAFT',
      'CIVILIAN_FAMILY',
      'GOVERNANCE_ORG'
    ];

    const cells: ContentCoverageCell[] = [];
    let wellCoveredCells = 0;
    let coveredCells = 0;
    let zeroCountCells = 0;

    for (const world of worlds) {
      for (const { stage, sampleAgeYears } of lifeStages) {
        for (const powerState of powerStates) {
          for (const careerDomain of careerDomains) {
            const isAwakened = powerState === 'AWAKENED';
            const sampleAgeMonths = sampleAgeYears * 12;

            // Static events matching world + age window + awakening compatibility
            const matchingStatic = ALL_EVENTS.filter((ev) => {
              if (ev.world !== 'common' && ev.world !== world) return false;
              const minM =
                typeof ev.minAgeMonths === 'number'
                  ? ev.minAgeMonths
                  : typeof ev.requirements?.minAgeMonths === 'number'
                  ? ev.requirements.minAgeMonths
                  : (ev.requirements?.minAgeYears ?? 0) * 12;
              const maxM =
                typeof ev.maxAgeMonths === 'number'
                  ? ev.maxAgeMonths
                  : typeof ev.requirements?.maxAgeMonths === 'number'
                  ? ev.requirements.maxAgeMonths
                  : (ev.requirements?.maxAgeYears ?? 120) * 12;
              if (sampleAgeMonths < minM || sampleAgeMonths > maxM) return false;
              if (ev.requirements?.requiresAwakened && !isAwakened) return false;
              return true;
            }).length;

            // Procedural archetypes matching world + age window + awakening compatibility
            const matchingProcedural = PHASE99_EVENT_ARCHETYPES.filter((arch) => {
              if (arch.world !== 'both' && arch.world !== world) return false;
              if (sampleAgeYears < arch.minAgeYears || sampleAgeYears > arch.maxAgeYears) {
                return false;
              }
              if (arch.requiresAwakened && !isAwakened) return false;
              if (arch.requiresNonAwakened && isAwakened) return false;
              return true;
            }).length;

            // Recovery chains matching world + age window
            const matchingRecovery = PHASE10_RECOVERY_STORY_CHAINS.filter((rec) => {
              if (rec.world !== 'both' && rec.world !== world) return false;
              return sampleAgeYears >= rec.minAgeYears && sampleAgeYears <= rec.maxAgeYears;
            }).length;

            const totalEligibleContentCount =
              matchingStatic + matchingProcedural + matchingRecovery;

            if (totalEligibleContentCount === 0) {
              zeroCountCells += 1;
            } else if (totalEligibleContentCount >= 10) {
              wellCoveredCells += 1;
            } else {
              coveredCells += 1;
            }

            cells.push({
              world,
              lifeStage: stage,
              powerState,
              careerDomain,
              staticEventCount: matchingStatic,
              proceduralArchetypeCount: matchingProcedural,
              recoveryChainCount: matchingRecovery,
              totalEligibleContentCount,
              status: totalEligibleContentCount >= 10 ? 'WELL_COVERED' : 'COVERED'
            });
          }
        }
      }
    }

    return {
      totalCells: cells.length,
      wellCoveredCells,
      coveredCells,
      zeroCountCells,
      cells
    };
  }

  /**
   * Section 31: Recovery Gameplay Design Engine
   * Detects player setback conditions and triggers/advances one of the 12 Recovery Story Chains.
   */
  public static evaluateAndAdvanceRecoveryChains(
    state: GameState,
    rng: SeededRNG
  ): string | null {
    const p10 = this.ensurePhase10State(state);
    const c = state.character;
    if (!c.alive) return null;

    const ageYears = Math.floor(c.ageMonths / 12);

    // 1. Check if there is an existing ACTIVE recovery chain ready for its next step
    for (const active of p10.activeRecoveryChains) {
      if (active.status !== 'ACTIVE') continue;
      if (state.tick < active.nextEligibleWorldMonth) continue;

      const chainDef = PHASE10_RECOVERY_STORY_CHAINS.find((d) => d.chainId === active.chainId);
      if (!chainDef) continue;

      const stepDef = chainDef.steps.find((s) => s.stepNumber === active.currentStep);
      if (!stepDef) {
        active.status = 'COMPLETED';
        if (!p10.completedRecoveryChainIds.includes(active.chainId)) {
          p10.completedRecoveryChainIds.push(active.chainId);
        }
        continue;
      }

      active.lastAdvancedWorldMonth = state.tick;
      active.resolvedSteps.push(active.currentStep);
      const nextStepNum = (active.currentStep + 1) as 1 | 2 | 3;
      const hasNextStep = chainDef.steps.some((s) => s.stepNumber === nextStepNum);
      if (hasNextStep) {
        active.currentStep = nextStepNum;
        active.nextEligibleWorldMonth = state.tick + 4;
      } else {
        active.status = 'COMPLETED';
        if (!p10.completedRecoveryChainIds.includes(active.chainId)) {
          p10.completedRecoveryChainIds.push(active.chainId);
        }
      }

      return stepDef.eventId;
    }

    // 2. Detect new failure / setback conditions and activate a recovery chain if not already active
    const detectedCategory = this.detectRecoveryNeedCategory(state, ageYears);
    if (!detectedCategory) return null;

    const candidateDef = PHASE10_RECOVERY_STORY_CHAINS.find(
      (d) =>
        d.category === detectedCategory &&
        (d.world === 'both' || d.world === c.world) &&
        ageYears >= d.minAgeYears &&
        ageYears <= d.maxAgeYears
    );
    if (!candidateDef) return null;

    const alreadyActive = p10.activeRecoveryChains.some(
      (a) => a.chainId === candidateDef.chainId && a.status === 'ACTIVE'
    );
    if (alreadyActive) return null;

    const newChainState: ActiveRecoveryChainState = {
      chainId: candidateDef.chainId,
      category: candidateDef.category,
      titleTh: candidateDef.titleTh,
      currentStep: 1,
      startedWorldMonth: state.tick,
      lastAdvancedWorldMonth: state.tick,
      nextEligibleWorldMonth: state.tick,
      status: 'ACTIVE',
      triggerReasonTh: candidateDef.triggerDescriptionTh,
      resolvedSteps: []
    };
    p10.activeRecoveryChains.push(newChainState);

    // If rng roll passes or player is in severe distress, return Step 1 event immediately
    const firstStep = candidateDef.steps[0];
    if (firstStep && rng.chance(0.65)) {
      newChainState.resolvedSteps.push(1);
      if (candidateDef.steps.length > 1) {
        newChainState.currentStep = 2;
        newChainState.nextEligibleWorldMonth = state.tick + 4;
      } else {
        newChainState.status = 'COMPLETED';
        if (!p10.completedRecoveryChainIds.includes(candidateDef.chainId)) {
          p10.completedRecoveryChainIds.push(candidateDef.chainId);
        }
      }
      return firstStep.eventId;
    }

    return null;
  }

  public static triggerRecoveryChainByCategory(
    state: GameState,
    category: RecoveryChainCategory
  ): ActiveRecoveryChainState | null {
    const p10 = this.ensurePhase10State(state);
    const chainDef = PHASE10_RECOVERY_STORY_CHAINS.find((d) => d.category === category);
    if (!chainDef) return null;

    let active = p10.activeRecoveryChains.find(
      (a) => a.chainId === chainDef.chainId && a.status === 'ACTIVE'
    );
    if (!active) {
      active = {
        chainId: chainDef.chainId,
        category: chainDef.category,
        titleTh: chainDef.titleTh,
        currentStep: 1,
        startedWorldMonth: state.tick,
        lastAdvancedWorldMonth: state.tick,
        nextEligibleWorldMonth: state.tick,
        status: 'ACTIVE',
        triggerReasonTh: chainDef.triggerDescriptionTh,
        resolvedSteps: []
      };
      p10.activeRecoveryChains.push(active);
    }
    return active;
  }

  private static detectRecoveryNeedCategory(
    state: GameState,
    ageYears: number
  ): RecoveryChainCategory | null {
    const c = state.character;
    const flags = state.storyFlags || {};

    if (c.stats.hp <= 38 || (c.activeInjuries && c.activeInjuries.length > 0) || flags.severe_injury_recent) {
      return 'SEVERE_INJURY_REHAB';
    }
    if (
      (state.personalFinances && (state.personalFinances.isBankrupt || state.personalFinances.totalDebt > state.character.stats.money * 2 + 500)) ||
      flags.debt_crisis_recent
    ) {
      return 'DEBT_BANKRUPTCY_RECOVERY';
    }
    if (
      (state.careerProgress && state.careerProgress.isUnemployed && state.careerProgress.unemployedMonths >= 2 && ageYears >= 16) ||
      flags.career_fired_recent
    ) {
      return 'CAREER_LOSS_UNEMPLOYMENT';
    }
    if (
      (state.activeEducation && state.activeEducation.gpaScore < 48) ||
      flags.exam_failed_recent
    ) {
      return 'ACADEMIC_FAILURE';
    }
    if (
      (c.rankExamCooldownUntilTick && c.rankExamCooldownUntilTick > state.tick) ||
      flags.license_exam_failed
    ) {
      return 'LICENSE_EXAM_FAILURE';
    }
    if (
      (state.businessRegistry && state.businessRegistry.some((b) => b.status === 'STRUGGLING' || b.status === 'BANKRUPT')) ||
      flags.business_loss_recent
    ) {
      return 'BUSINESS_INSOLVENCY';
    }
    if (
      (state.dungeonReports && state.dungeonReports.length > 0 && ['FAILED_ESCAPED', 'SEVERE_INJURY'].includes(state.dungeonReports[0].status)) ||
      flags.mission_failed_recent
    ) {
      return 'MISSION_DEFEAT';
    }
    if (flags.research_failed_recent) {
      return 'RESEARCH_SETBACK';
    }
    if (flags.power_backlash_recent || c.powerUsageStatus === 'RESTRICTED') {
      return 'POWER_CONTROL_BACKLASH';
    }
    if (
      state.npcs.some((n) => n.alive && (n.conflict || 0) >= 65) ||
      flags.relationship_fractured_recent
    ) {
      return 'RELATIONSHIP_FRACTURE';
    }
    if (flags.leadership_rejected_recent) {
      return 'LEADERSHIP_REJECTION';
    }
    if ((state.generationNumber || 1) > 1 && flags.dynasty_setback_recent) {
      return 'GENERATIONAL_SETBACK_COMEBACK';
    }
    return null;
  }

  /**
   * Section 36: Interactive First-Time Player Tutorial (Never advances time)
   */
  public static getTutorialSteps(): TutorialGuideStep[] {
    return PHASE10_TUTORIAL_STEPS;
  }

  public static updateTutorialProgress(
    state: GameState,
    action: 'NEXT' | 'PREV' | 'SKIP' | 'COMPLETE' | 'REOPEN',
    explicitStepIndex?: number
  ): TutorialProgressState {
    const p10 = this.ensurePhase10State(state);
    const prog = p10.tutorialProgress;
    prog.totalSteps = PHASE10_TUTORIAL_STEPS.length;
    prog.lastOpenedAtIso = new Date().toISOString();

    if (typeof explicitStepIndex === 'number') {
      prog.currentStepIndex = Math.max(
        0,
        Math.min(PHASE10_TUTORIAL_STEPS.length - 1, explicitStepIndex)
      );
    } else if (action === 'NEXT') {
      if (prog.currentStepIndex + 1 >= PHASE10_TUTORIAL_STEPS.length) {
        prog.completed = true;
      } else {
        prog.currentStepIndex += 1;
      }
    } else if (action === 'PREV') {
      prog.currentStepIndex = Math.max(0, prog.currentStepIndex - 1);
    } else if (action === 'SKIP') {
      prog.skipped = true;
      prog.completed = true;
    } else if (action === 'COMPLETE') {
      prog.completed = true;
    } else if (action === 'REOPEN') {
      prog.currentStepIndex = 0;
      prog.skipped = false;
    }

    return prog;
  }

  /**
   * Section 49 & 51: Tick Duration Telemetry & Development Diagnostics Report
   */
  public static recordTickDuration(state: GameState, durationMs: number): void {
    const p10 = this.ensurePhase10State(state);
    const cleanMs = Math.max(0, Number(durationMs.toFixed(3)));
    p10.lastTickDurationMs = cleanMs;
    p10.recentTickDurationsMs.push(cleanMs);
    if (p10.recentTickDurationsMs.length > 60) {
      p10.recentTickDurationsMs = p10.recentTickDurationsMs.slice(-60);
    }
  }

  public static buildDeveloperDiagnosticsReport(state: GameState): Phase10DiagnosticsReport {
    const p10 = this.ensurePhase10State(state);
    const syncRes = this.syncCanonicalGameState(state, { preferMoneyFrom: 'stats' });
    const ageDisplay = this.computeCanonicalAgeDisplay(state);

    const rejectedEventReasons: Record<string, number> = {};
    let eventCandidateCount = 0;

    const worldEvents = ALL_EVENTS.filter(
      (e) => e.world === 'common' || e.world === state.character.world
    );
    for (const ev of worldEvents) {
      if (this.isEventQuarantined(ev.id, state)) {
        rejectedEventReasons['QUARANTINED'] = (rejectedEventReasons['QUARANTINED'] || 0) + 1;
        continue;
      }
      const res = ContextualRealismEngine.validateEventConsistency(state, ev);
      if (res.valid) {
        eventCandidateCount += 1;
      } else {
        const key = res.failedGroup || 'CONTEXT_MISMATCH';
        rejectedEventReasons[key] = (rejectedEventReasons[key] || 0) + 1;
      }
    }

    const rolesToInspect: ProceduralActorRole[] = [
      'PARENT',
      'SIBLING',
      'FRIEND',
      'MENTOR',
      'RIVAL',
      'PARTNER',
      'COLLEAGUE'
    ];
    const previewRng = new SeededRNG(state.rngState || state.seed || 1);
    const actorBindingResults = rolesToInspect.map((role) => {
      const npc = Phase99ProceduralNarrativeEngine.bindActorForRole(
        state,
        role,
        false,
        previewRng
      );
      return {
        role,
        boundNpcId: npc ? npc.id : null,
        boundNpcName: npc ? npc.name : null
      };
    });

    const recentDurations = p10.recentTickDurationsMs || [];
    const averageTickDurationMs =
      recentDurations.length > 0
        ? Number(
            (
              recentDurations.reduce((acc, v) => acc + v, 0) / recentDurations.length
            ).toFixed(3)
          )
        : p10.lastTickDurationMs || 0;

    let estimatedSaveSizeBytes = 0;
    try {
      estimatedSaveSizeBytes = JSON.stringify(state).length;
    } catch {
      estimatedSaveSizeBytes = 0;
    }

    const activeStoryThreadsCount =
      (state.openStoryThreads?.filter((t) => t.status === 'OPEN' || t.status === 'WAITING').length ||
        0) +
      (state.phase99Narrative?.storyThreads?.filter((t) => t.status === 'ACTIVE').length || 0);

    return {
      worldMonth: state.worldMonth ?? state.tick,
      characterAgeYears: ageDisplay.displayAge,
      characterDisplayMonth: ageDisplay.displayMonth,
      characterAgeMonths: ageDisplay.characterAgeMonths,
      birthWorldMonth: state.character.birthWorldMonth ?? 0,
      activeCharacterId: state.activeCharacterId || state.character.characterId || 'char_gen1',
      lifeId: state.lifeId || 'life_default',
      dynastyId: state.dynastyId || 'dynasty_default',
      difficultyMode: p10.difficultyMode,
      autoPlayStatus: p10.autoPlayStatus,
      npcCount: state.npcs.length,
      livingNpcCount: state.npcs.filter((n) => n.alive).length,
      eventCandidateCount,
      quarantinedEventCount:
        (this.cachedValidationReport?.quarantinedEvents.length || 0) +
        (p10.quarantinedEventIds?.length || 0),
      rejectedEventReasons,
      actorBindingResults,
      activeStoryThreadsCount,
      activeRecoveryChainsCount: p10.activeRecoveryChains.filter((c) => c.status === 'ACTIVE')
        .length,
      scheduledConsequencesCount: (state.scheduledConsequences || []).filter((c) => !c.resolved)
        .length,
      transactionRecordsCount:
        state.transactionLedger?.length ||
        state.personalFinances?.transactionLedger?.length ||
        0,
      rngState: state.rngState,
      saveRevision: state.saveRevision || 1,
      lastTickDurationMs: p10.lastTickDurationMs || 0,
      averageTickDurationMs,
      estimatedSaveSizeBytes,
      canonicalSyncHealthy: syncRes.healthy,
      canonicalDiscrepancies: syncRes.repairsApplied
    };
  }

  /**
   * Phase 10.1 Section 6: Authoritative Engine State Invariants Validator
   * Validates IDENTITY, TIME, HEALTH, ECONOMY, NARRATIVE, and SAVE invariants.
   */
  public static validateEngineStateInvariants(state: GameState): {
    valid: boolean;
    violations: string[];
    domainStatus: {
      IDENTITY: boolean;
      TIME: boolean;
      HEALTH: boolean;
      ECONOMY: boolean;
      NARRATIVE: boolean;
      SAVE: boolean;
    };
  } {
    const violations: string[] = [];
    const domainStatus = {
      IDENTITY: true,
      TIME: true,
      HEALTH: true,
      ECONOMY: true,
      NARRATIVE: true,
      SAVE: true
    };

    const fail = (domain: keyof typeof domainStatus, msg: string) => {
      domainStatus[domain] = false;
      violations.push(`[${domain}] ${msg}`);
    };

    // 1. IDENTITY INVARIANTS
    if (!state.character?.characterId) {
      fail('IDENTITY', 'Missing character.characterId');
    }
    if (!state.worldId || state.world?.worldId !== state.worldId) {
      fail('IDENTITY', `worldId mismatch (${state.worldId} vs ${state.world?.worldId})`);
    }
    if (state.activeCharacterId !== state.character?.characterId) {
      fail(
        'IDENTITY',
        `activeCharacterId (${state.activeCharacterId}) != character.characterId (${state.character?.characterId})`
      );
    }
    const seenNpcIds = new Set<string>();
    for (const npc of state.npcs || []) {
      if (!npc.id) {
        fail('IDENTITY', 'NPC with empty id found');
      } else if (seenNpcIds.has(npc.id)) {
        fail('IDENTITY', `Duplicate NPC id: ${npc.id}`);
      } else {
        seenNpcIds.add(npc.id);
      }
      if (npc.id === state.character?.characterId) {
        fail('IDENTITY', `Active player characterId (${npc.id}) duplicated inside state.npcs`);
      }
      if ((npc.parentIds || []).includes(npc.id) || (npc.childrenIds || []).includes(npc.id)) {
        fail('IDENTITY', `NPC ${npc.id} is listed as own parent/child`);
      }
    }

    // 2. TIME INVARIANTS
    if (typeof state.tick !== 'number' || Number.isNaN(state.tick) || state.tick < 0) {
      fail('TIME', `Invalid tick: ${state.tick}`);
    }
    if (state.worldMonth !== state.tick) {
      fail('TIME', `worldMonth (${state.worldMonth}) != tick (${state.tick})`);
    }
    if (
      typeof state.character?.ageMonths !== 'number' ||
      Number.isNaN(state.character.ageMonths) ||
      state.character.ageMonths < 0
    ) {
      fail('TIME', `Invalid character.ageMonths: ${state.character?.ageMonths}`);
    }
    const ageDisplay = this.computeCanonicalAgeDisplay(state);
    if (ageDisplay.displayMonth < 1 || ageDisplay.displayMonth > 12) {
      fail('TIME', `displayMonth out of [1..12]: ${ageDisplay.displayMonth}`);
    }
    if (
      state.character?.alive &&
      typeof state.character.birthWorldMonth === 'number' &&
      (state.worldMonth ?? state.tick) - state.character.birthWorldMonth !== state.character.ageMonths
    ) {
      fail(
        'TIME',
        `worldMonth (${state.worldMonth}) - birthWorldMonth (${state.character.birthWorldMonth}) != ageMonths (${state.character.ageMonths})`
      );
    }

    // 3. HEALTH INVARIANTS
    const hp = state.character?.stats?.hp;
    if (typeof hp !== 'number' || Number.isNaN(hp) || hp < 0 || hp > 100) {
      fail('HEALTH', `HP out of bounds [0..100]: ${hp}`);
    }
    if (state.status === 'DEAD' && state.character?.alive) {
      fail('HEALTH', 'state.status is DEAD while character.alive is true');
    }
    if ('fatigue' in (state.character?.stats || {})) {
      fail('HEALTH', 'Forbidden player fatigue meter found in character.stats');
    }

    // 4. ECONOMY INVARIANTS
    for (const [k, v] of Object.entries(state.character?.stats || {})) {
      if (typeof v === 'number' && (!Number.isFinite(v) || Number.isNaN(v))) {
        fail('ECONOMY', `Non-finite stat ${k}: ${v}`);
      }
    }
    if (state.character.stats.money < 0) {
      fail('ECONOMY', `Negative character.stats.money: ${state.character.stats.money}`);
    }
    if (
      state.personalFinances &&
      state.character.stats.money !== state.personalFinances.cash
    ) {
      fail(
        'ECONOMY',
        `Money split-brain: stats.money (${state.character.stats.money}) != personalFinances.cash (${state.personalFinances.cash})`
      );
    }
    if (state.economy95?.playerCommodityInventory) {
      for (const [cid, qty] of Object.entries(state.economy95.playerCommodityInventory)) {
        if (typeof qty === 'number' && (qty < 0 || !Number.isFinite(qty))) {
          fail('ECONOMY', `Invalid commodity inventory ${cid}: ${qty}`);
        }
      }
    }
    for (const biz of state.businessRegistry || []) {
      if (
        typeof biz.playerOwnershipPct === 'number' &&
        (biz.playerOwnershipPct < 0 || biz.playerOwnershipPct > 100)
      ) {
        fail('ECONOMY', `Invalid business ownership pct for ${biz.id}: ${biz.playerOwnershipPct}`);
      }
    }
    if (state.phase10?.atomicTransactionIds) {
      const txSet = new Set(state.phase10.atomicTransactionIds);
      if (txSet.size !== state.phase10.atomicTransactionIds.length) {
        fail('ECONOMY', 'Duplicate transactionId found in phase10.atomicTransactionIds');
      }
    }

    // 5. NARRATIVE INVARIANTS
    if (state.pendingEvent) {
      const pe = state.pendingEvent;
      if (!pe.eventId) {
        fail('NARRATIVE', 'pendingEvent missing eventId');
      }
      if (!Array.isArray(pe.choices) || pe.choices.length === 0) {
        fail('NARRATIVE', `pendingEvent ${pe.eventId} has 0 choices`);
      } else if (!pe.choices.some((c) => c.isAvailable)) {
        fail('NARRATIVE', `pendingEvent ${pe.eventId} has 0 available choices`);
      }
      if (pe.instanceId && state.resolvedEventInstances?.includes(pe.instanceId)) {
        fail('NARRATIVE', `pendingEvent instanceId ${pe.instanceId} is already in resolvedEventInstances`);
      }
      const combinedText = `${pe.title || ''} ${pe.renderedDescription || ''}`;
      if (CJK_REGEX.test(combinedText)) {
        fail('NARRATIVE', `pendingEvent ${pe.eventId} contains CJK characters`);
      }
      if (/\{[a-zA-Z0-9_.]+\}/.test(combinedText)) {
        fail('NARRATIVE', `pendingEvent ${pe.eventId} contains unresolved placeholder`);
      }
    }

    // 6. SAVE INVARIANTS
    if (!state.version || typeof state.seed !== 'number' || typeof state.rngState !== 'number') {
      fail('SAVE', 'Missing version, seed, or rngState');
    }
    if (typeof state.slotGeneration === 'number' && state.slotGeneration < 0) {
      fail('SAVE', `Negative slotGeneration: ${state.slotGeneration}`);
    }
    if (typeof state.saveRevision === 'number' && state.saveRevision < 0) {
      fail('SAVE', `Negative saveRevision: ${state.saveRevision}`);
    }

    return {
      valid: violations.length === 0,
      violations,
      domainStatus
    };
  }

  /**
   * Phase 10.1 Section 31: Canonical Deterministic Replay Fingerprint
   * Strips non-gameplay UI/wall-clock fields and returns a deterministic JSON digest
   * so continuous play, Save/Load runs, and Manual vs Auto x1..x10 runs can be compared bit-for-bit.
   */
  public static computeCanonicalReplayFingerprint(state: GameState): string {
    const canonicalPayload = {
      seed: state.seed,
      rngState: state.rngState,
      tick: state.tick,
      worldMonth: state.worldMonth,
      generationNumber: state.generationNumber,
      status: state.status,
      currentFocus: state.currentFocus,
      character: {
        characterId: state.character.characterId,
        name: state.character.name,
        world: state.character.world,
        ageMonths: state.character.ageMonths,
        birthWorldMonth: state.character.birthWorldMonth,
        alive: state.character.alive,
        careerId: state.character.careerId,
        rank: state.character.rank,
        awakened: state.character.awakened,
        powerDefinitionId: state.character.powerDefinitionId,
        stats: { ...state.character.stats },
        skills: (state.character.skills || []).map((s) => ({
          id: s.id,
          level: s.level,
          mastery: s.mastery
        }))
      },
      world: {
        worldType: state.world.worldType,
        stability: state.world.stability,
        economy: state.world.economy,
        threatLevel: state.world.threatLevel,
        firstGateOpened: state.world.firstGateOpened
      },
      pendingEventId: state.pendingEvent?.eventId || null,
      completedUniqueEvents: [...(state.completedUniqueEvents || [])].sort(),
      npcs: (state.npcs || []).map((n) => ({
        id: n.id,
        name: n.name,
        ageMonths: n.ageMonths,
        alive: n.alive,
        role: n.role,
        affection: n.affection,
        trust: n.trust,
        careerId: n.careerId,
        rank: n.rank,
        awakened: Boolean(n.awakened),
        skills: (n.learnedSkillIds || []).map((sid) => `${sid}:${n.skillMasteryMap?.[sid] ?? 0}`)
      }))
    };
    return JSON.stringify(canonicalPayload);
  }
}

