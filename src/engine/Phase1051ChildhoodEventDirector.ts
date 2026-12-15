import { selectChronicle, recordChronicle } from './narrative3/director';
import {
  ActiveEventInstance,
  ChildhoodDevelopmentMemoryState,
  ChildhoodEventDiagnosticEntry,
  ChildhoodStoryChainProgressState,
  EventChoiceDefinition,
  EventQueueCategory1051,
  EventRejectionReason1051,
  EventSelectionReason1051,
  GameEventDefinition,
  GameState,
  MonthlyFocusType,
  NPCEntity,
  Phase1051ChildhoodDirectorState,
  QueuedEventEnvelope1051
} from '../types/game';
import { SeededRNG } from '../utils/rng';
import {
  PHASE1051_CHILDHOOD_CHAIN_EVENTS,
  PHASE1051_CHILDHOOD_STORY_CHAINS,
  PHASE1051_COMMON_CHILDHOOD_EVENTS,
  PHASE1051_COMMON_CHILDHOOD_META,
  PHASE1051_HUNTER_CHILDHOOD_EVENTS,
  PHASE1051_ISEKAI_CHILDHOOD_EVENTS,
  PHASE1051_WORLD_CHILDHOOD_META,
  getEventById
} from '../data/events';
import { ChildhoodArchetypeMeta1051 } from '../data/events/phase1051ChildhoodCommonCatalog';
import { ChildhoodStoryChainDefinition1051 } from '../data/events/phase1051ChildhoodWorldAndChainsCatalog';
import { NarrativeEngine } from './NarrativeEngine';
import { ContextualRealismEngine } from './ContextualRealismEngine';

export const HOTFIX_1051_VERSION = '10.5.1';

const ALL_1051_CHILDHOOD_META: ChildhoodArchetypeMeta1051[] = [
  ...PHASE1051_COMMON_CHILDHOOD_META,
  ...PHASE1051_WORLD_CHILDHOOD_META
];

const META_BY_ID: Record<string, ChildhoodArchetypeMeta1051> = Object.fromEntries(
  ALL_1051_CHILDHOOD_META.map((m) => [m.id, m])
);

const ALL_1051_STANDALONE_EVENTS: GameEventDefinition[] = [
  ...PHASE1051_COMMON_CHILDHOOD_EVENTS,
  ...PHASE1051_ISEKAI_CHILDHOOD_EVENTS,
  ...PHASE1051_HUNTER_CHILDHOOD_EVENTS
];

const STANDALONE_BY_ID: Record<string, GameEventDefinition> = Object.fromEntries(
  ALL_1051_STANDALONE_EVENTS.map((e) => [e.id, e])
);

const CHAIN_BY_ID: Record<string, ChildhoodStoryChainDefinition1051> = Object.fromEntries(
  PHASE1051_CHILDHOOD_STORY_CHAINS.map((c) => [c.chainId, c])
);

const CHAIN_EVENT_BY_ID: Record<string, GameEventDefinition> = Object.fromEntries(
  PHASE1051_CHILDHOOD_CHAIN_EVENTS.map((e) => [e.id, e])
);

const MANDATORY_MILESTONE_IDS = new Set([
  'isekai_milestone_age12',
  'hunter_milestone_age12',
  'isekai_milestone_age15',
  'hunter_milestone_age15',
  'hunter_personal_awakening'
]);

// Semantic clustering rules so paraphrased texts or swapped NPC names map to the SAME semantic family
const SEMANTIC_KEYWORD_CLUSTERS: Array<{ family: string; patterns: RegExp[] }> = [
  {
    family: 'peer_training_invitation',
    patterns: [
      /(เพื่อน|สหาย).*(ฝึกฝน|ออกกำลังกาย|พัฒนาความสามารถ|ซ้อม)/,
      /(ฝึกฝน|ออกกำลังกาย|พัฒนาความสามารถ).*(เพื่อน|ด้วยกัน)/
    ]
  },
  {
    family: 'family_household_support',
    patterns: [/(ช่วยงานบ้าน|ช่วยครอบครัว|งานครัวเรือน|แบ่งเบาภาระครอบครัว)/]
  },
  {
    family: 'study_reading_routine',
    patterns: [/(อ่านหนังสือ|ทบทวนบทเรียน|ห้องสมุด|ทำการบ้าน|ศึกษาตำรา)/]
  },
  {
    family: 'neighborhood_play_social',
    patterns: [/(เล่นกับเพื่อน|สนามเด็กเล่น|วิ่งเล่น|เกมกระดาน)/]
  },
  {
    family: 'mentor_study_guidance',
    patterns: [/(อาจารย์|ครู).*(แนะนำ|ชี้แนะ|สอน|ติว)/]
  }
];

export interface ChildhoodBudgetSnapshot1051 {
  ageBand: 'INFANT_0_2' | 'EARLY_3_5' | 'MIDDLE_6_8' | 'PRETEEN_9_11' | 'ADULT_12_PLUS';
  rolling12MonthOptionalCount: number;
  rolling12MonthTargetMax: number;
  monthsSinceLastOptional: number;
  minMonthsSpacingTarget: number;
  monthlyTriggerChance: number;
  allowedForOptional: boolean;
  blockReason: EventRejectionReason1051 | null;
}

export class Phase1051ChildhoodEventDirector {
  public static getCatalogCounts(): {
    commonArchetypes: number;
    isekaiArchetypes: number;
    hunterArchetypes: number;
    hunterPreGateArchetypes: number;
    hunterPostGateArchetypes: number;
    totalArchetypes: number;
    storyChains: number;
    storyChainStages: number;
  } {
    const hunterPre = PHASE1051_WORLD_CHILDHOOD_META.filter(
      (m) => m.world === 'hunter' && m.era === 'PRE_FIRST_GATE'
    ).length;
    const hunterPost = PHASE1051_WORLD_CHILDHOOD_META.filter(
      (m) => m.world === 'hunter' && m.era === 'POST_FIRST_GATE'
    ).length;
    return {
      commonArchetypes: PHASE1051_COMMON_CHILDHOOD_META.length,
      isekaiArchetypes: PHASE1051_ISEKAI_CHILDHOOD_EVENTS.length,
      hunterArchetypes: PHASE1051_HUNTER_CHILDHOOD_EVENTS.length,
      hunterPreGateArchetypes: hunterPre,
      hunterPostGateArchetypes: hunterPost,
      totalArchetypes: ALL_1051_CHILDHOOD_META.length,
      storyChains: PHASE1051_CHILDHOOD_STORY_CHAINS.length,
      storyChainStages: PHASE1051_CHILDHOOD_CHAIN_EVENTS.length
    };
  }

  public static createEmptyMemory(): ChildhoodDevelopmentMemoryState {
    return {
      interests: [],
      hobbies: [],
      schoolExperiences: [],
      childhoodFriendships: [],
      familyExperiences: [],
      generalSkills: [],
      achievements: [],
      failures: [],
      earlyAspirations: [],
      mentorRelationships: [],
      focusProgressionStageByFocus: {}
    };
  }

  /**
   * Ensures director state exists and matches active character.
   * NEVER resets cooldowns or rolling event budget on Focus change, Career change, or Save/Load!
   * Only creates a fresh character-scoped director when switching to a brand-new heir characterId.
   */
  public static ensureDirectorState(state: GameState): Phase1051ChildhoodDirectorState {
    const charId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
    const existing = state.phase1051EventDirector;
    if (existing && existing.characterId === charId) {
      if (!existing.childhoodMemory) existing.childhoodMemory = this.createEmptyMemory();
      if (!existing.childhoodStoryChains) existing.childhoodStoryChains = {};
      if (!existing.semanticCooldownBySignature) existing.semanticCooldownBySignature = {};
      if (!existing.actorScenarioCooldownByKey) existing.actorScenarioCooldownByKey = {};
      if (!Array.isArray(existing.optionalDecisionMonths)) existing.optionalDecisionMonths = [];
      if (!Array.isArray(existing.mandatoryDecisionMonths)) existing.mandatoryDecisionMonths = [];
      if (!Array.isArray(existing.firstMeetingPairsResolved)) existing.firstMeetingPairsResolved = [];
      if (!Array.isArray(existing.occurrenceKeysTriggered)) existing.occurrenceKeysTriggered = [];
      if (!Array.isArray(existing.mandatoryQueue)) existing.mandatoryQueue = [];
      if (!Array.isArray(existing.scheduledQueue)) existing.scheduledQueue = [];
      if (!Array.isArray(existing.diagnosticsLog)) existing.diagnosticsLog = [];
      if (!existing.rejectionCountsByReason) existing.rejectionCountsByReason = {};
      if (!existing.selectionCountsByReason) existing.selectionCountsByReason = {};
      return existing;
    }

    const fresh: Phase1051ChildhoodDirectorState = {
      version: HOTFIX_1051_VERSION,
      characterId: charId,
      optionalDecisionMonths: [],
      mandatoryDecisionMonths: [],
      lastOptionalDecisionWorldMonth: -999,
      lastEventResolvedWorldMonth: -999,
      resolvedThisMonthCount: 0,
      resolvedThisMonthWorldMonth: -1,
      semanticCooldownBySignature: {},
      actorScenarioCooldownByKey: {},
      firstMeetingPairsResolved: [],
      occurrenceKeysTriggered: [],
      mandatoryQueue: [],
      scheduledQueue: [],
      childhoodMemory: this.createEmptyMemory(),
      childhoodStoryChains: {},
      diagnosticsLog: [],
      rejectionCountsByReason: {},
      selectionCountsByReason: {}
    };
    state.phase1051EventDirector = fresh;
    return fresh;
  }

  public static isMandatoryEventId(eventId: string, category?: string): boolean {
    return MANDATORY_MILESTONE_IDS.has(eventId) || category === 'awakening';
  }

  /**
   * Computes canonical Semantic Signature (Section 10):
   * Based on Archetype, Narrative Purpose, Action Intent, Actor Role, Choice Structure & Story Thread.
   * Swapping NPC names or paraphrasing text within the same intent yields the SAME signature.
   */
  public static computeSemanticSignature(
    ev: Pick<GameEventDefinition, 'id' | 'title' | 'category' | 'chainId' | 'requirements' | 'choices'>,
    actorRoleOverride?: string
  ): string {
    const meta = META_BY_ID[ev.id];
    if (meta) {
      return `sem::${meta.semanticFamily}::${meta.narrativePurpose}::${meta.actionIntent}::${meta.actorRole || 'self'}`;
    }
    if (ev.id.startsWith('c1051_ch_')) {
      const match = ev.id.match(/_s(\d+)$/);
      const stageTag = match ? `s${match[1]}` : 's1';
      const chainKey = ev.chainId || ev.id.replace(/_s\d+$/, '');
      return `sem::chain::${chainKey}::${stageTag}`;
    }
    if (ev.id.startsWith('p99_proc__')) {
      const archId = ev.id.replace('p99_proc__', '');
      return `sem::p99::${archId}::${actorRoleOverride || ev.requirements?.requiresAliveNpcRole || 'any'}`;
    }

    const combinedText = `${ev.title} ${(ev.choices || []).map((c) => c.text).join(' ')}`;
    for (const cluster of SEMANTIC_KEYWORD_CLUSTERS) {
      if (cluster.patterns.some((rx) => rx.test(combinedText))) {
        return `sem::cluster::${cluster.family}::${actorRoleOverride || ev.requirements?.requiresAliveNpcRole || 'any'}`;
      }
    }

    const role = actorRoleOverride || ev.requirements?.requiresAliveNpcRole || 'self';
    const actionShape = (ev.choices || [])
      .map((c) => c.actionType || 'GEN')
      .slice(0, 2)
      .join('+');
    return `sem::${ev.category}::${ev.chainId || ev.id}::${role}::${actionShape}`;
  }

  public static buildOccurrenceKey(params: {
    characterId: string;
    archetypeId: string;
    worldMonth: number;
    actorIds: string[];
    triggerRecordId?: string;
  }): string {
    const actors = [...params.actorIds].sort().join(',') || 'self';
    return `occ::${params.characterId}::${params.archetypeId}::m${params.worldMonth}::${actors}::${params.triggerRecordId || 'monthly'}`;
  }

  /**
   * Section 6 & 7: Childhood Pacing & Rolling 12-Month Soft Budget (uses World Month only).
   */
  public static evaluateChildhoodBudgetAndPacing(state: GameState): ChildhoodBudgetSnapshot1051 {
    const dir = this.ensureDirectorState(state);
    const ageMonths = state.character.ageMonths;
    const worldMonth = state.tick;

    const rolling12 = dir.optionalDecisionMonths.filter(
      (m) => m > worldMonth - 12 && m <= worldMonth
    ).length;
    const monthsSinceLast =
      dir.lastOptionalDecisionWorldMonth < 0
        ? 999
        : Math.max(0, worldMonth - dir.lastOptionalDecisionWorldMonth);

    // Prevent > 1 optional event in the exact same worldMonth (including after resolving a popup!)
    const alreadyHadOptionalThisMonth =
      dir.optionalDecisionMonths.includes(worldMonth) ||
      (dir.resolvedThisMonthWorldMonth === worldMonth && dir.resolvedThisMonthCount >= 1);

    if (ageMonths <= 35) {
      return {
        ageBand: 'INFANT_0_2',
        rolling12MonthOptionalCount: rolling12,
        rolling12MonthTargetMax: 0,
        monthsSinceLastOptional: monthsSinceLast,
        minMonthsSpacingTarget: 36,
        monthlyTriggerChance: 0,
        allowedForOptional: false,
        blockReason: 'INFANT_AUTO_ONLY'
      };
    }

    if (ageMonths >= 144) {
      return {
        ageBand: 'ADULT_12_PLUS',
        rolling12MonthOptionalCount: rolling12,
        rolling12MonthTargetMax: 6,
        monthsSinceLastOptional: monthsSinceLast,
        minMonthsSpacingTarget: 2,
        monthlyTriggerChance: 0.26,
        allowedForOptional: !alreadyHadOptionalThisMonth && rolling12 < 6 && monthsSinceLast >= 2,
        blockReason: alreadyHadOptionalThisMonth || rolling12 >= 6 ? 'BUDGET_EXCEEDED' :
          monthsSinceLast < 2 ? 'PACING_SPACING_ACTIVE' : null
      };
    }

    // Age 3-5 (36-71m): every 6-12 months (1-2/yr)
    // Age 6-8 (72-107m): every 4-8 months (1-3/yr)
    // Age 9-11 (108-143m): every 3-6 months (2-4/yr)
    // Total across 0-11 years targets ~15-25 optional decisions naturally!
    let ageBand: ChildhoodBudgetSnapshot1051['ageBand'] = 'EARLY_3_5';
    let minSpacing = 6;
    let rollingMax = 2;
    let chance = 0.22;

    if (ageMonths >= 72 && ageMonths <= 107) {
      ageBand = 'MIDDLE_6_8';
      minSpacing = 4;
      rollingMax = 3;
      chance = 0.28;
    } else if (ageMonths >= 108 && ageMonths <= 143) {
      ageBand = 'PRETEEN_9_11';
      minSpacing = 3;
      rollingMax = 4;
      chance = 0.34;
    }

    if (alreadyHadOptionalThisMonth) {
      return {
        ageBand,
        rolling12MonthOptionalCount: rolling12,
        rolling12MonthTargetMax: rollingMax,
        monthsSinceLastOptional: monthsSinceLast,
        minMonthsSpacingTarget: minSpacing,
        monthlyTriggerChance: chance,
        allowedForOptional: false,
        blockReason: 'BUDGET_EXCEEDED'
      };
    }

    if (monthsSinceLast < minSpacing) {
      return {
        ageBand,
        rolling12MonthOptionalCount: rolling12,
        rolling12MonthTargetMax: rollingMax,
        monthsSinceLastOptional: monthsSinceLast,
        minMonthsSpacingTarget: minSpacing,
        monthlyTriggerChance: chance,
        allowedForOptional: false,
        blockReason: 'PACING_SPACING_ACTIVE'
      };
    }

    if (rolling12 >= rollingMax) {
      return {
        ageBand,
        rolling12MonthOptionalCount: rolling12,
        rolling12MonthTargetMax: rollingMax,
        monthsSinceLastOptional: monthsSinceLast,
        minMonthsSpacingTarget: minSpacing,
        monthlyTriggerChance: chance,
        allowedForOptional: false,
        blockReason: 'BUDGET_EXCEEDED'
      };
    }

    return {
      ageBand,
      rolling12MonthOptionalCount: rolling12,
      rolling12MonthTargetMax: rollingMax,
      monthsSinceLastOptional: monthsSinceLast,
      minMonthsSpacingTarget: minSpacing,
      monthlyTriggerChance: chance,
      allowedForOptional: true,
      blockReason: null
    };
  }

  /**
   * Section 10 & 11: Multi-layer Semantic, Exact, Actor+Scenario, and First-Meeting Cooldown Check.
   */
  public static checkCooldownsAndRepetition(
    state: GameState,
    ev: GameEventDefinition,
    boundNpcId?: string,
    isStoryContinuation = false
  ): { allowed: boolean; reason: EventRejectionReason1051 | null; semanticSignature: string } {
    const dir = this.ensureDirectorState(state);
    const worldMonth = state.tick;
    const semanticSignature = this.computeSemanticSignature(ev);

    if (state.completedUniqueEvents.includes(ev.id)) {
      return { allowed: false, reason: 'ALREADY_RESOLVED', semanticSignature };
    }
    if (state.lastTriggeredEventId === ev.id) {
      return { allowed: false, reason: 'COOLDOWN_ACTIVE', semanticSignature };
    }

    // Exact Event Cooldown (>= 24 months for childhood optional events)
    const lastExact = state.eventCooldowns?.[ev.id];
    const exactCd = Math.max(ev.cooldownMonths || 0, state.character.ageMonths < 144 ? 24 : 12);
    if (typeof lastExact === 'number' && worldMonth - lastExact < exactCd) {
      return { allowed: false, reason: 'COOLDOWN_ACTIVE', semanticSignature };
    }

    // Semantic Family Cooldown (>= 12-24 months; story continuations with new stage progress allowed)
    if (!isStoryContinuation) {
      const meta = META_BY_ID[ev.id];
      const semanticCd = meta?.semanticCooldownMonths ?? 18;
      const lastSemantic = dir.semanticCooldownBySignature[semanticSignature];
      if (typeof lastSemantic === 'number' && worldMonth - lastSemantic < semanticCd) {
        return { allowed: false, reason: 'SEMANTIC_DUPLICATE', semanticSignature };
      }

      // Same Actor + Same Scenario Cooldown (>= 12 months)
      if (boundNpcId) {
        const actorScenarioKey = `${boundNpcId}::${semanticSignature}`;
        const lastActorScenario = dir.actorScenarioCooldownByKey[actorScenarioKey];
        if (typeof lastActorScenario === 'number' && worldMonth - lastActorScenario < 12) {
          return { allowed: false, reason: 'COOLDOWN_ACTIVE', semanticSignature };
        }
      }
    }

    return { allowed: true, reason: null, semanticSignature };
  }

  /**
   * Section 25: Record internal diagnostic telemetry (never rendered on normal gameplay UI).
   */
  public static recordDiagnosticEntry(
    state: GameState,
    entry: Omit<ChildhoodEventDiagnosticEntry, 'eventBudget' | 'pendingQueueSize' | 'activePopupCount'>
  ): void {
    const dir = this.ensureDirectorState(state);
    const budget = this.evaluateChildhoodBudgetAndPacing(state);
    const fullEntry: ChildhoodEventDiagnosticEntry = {
      ...entry,
      eventBudget: {
        rolling12MonthOptionalCount: budget.rolling12MonthOptionalCount,
        rolling12MonthTargetMax: budget.rolling12MonthTargetMax,
        monthsSinceLastOptional: budget.monthsSinceLastOptional,
        minMonthsSpacingTarget: budget.minMonthsSpacingTarget
      },
      pendingQueueSize: dir.mandatoryQueue.length + dir.scheduledQueue.length,
      activePopupCount: state.pendingEvent ? 1 : 0
    };
    dir.diagnosticsLog.push(fullEntry);
    if (dir.diagnosticsLog.length > 160) {
      dir.diagnosticsLog.shift();
    }
    if (entry.rejectionReason) {
      dir.rejectionCountsByReason[entry.rejectionReason] =
        (dir.rejectionCountsByReason[entry.rejectionReason] || 0) + 1;
    }
    if (entry.selectionReason) {
      dir.selectionCountsByReason[entry.selectionReason] =
        (dir.selectionCountsByReason[entry.selectionReason] || 0) + 1;
    }
  }

  /**
   * Section 8 & 27: Enqueue a Mandatory Event (never dropped, deduplicated by eventId).
   */
  public static enqueueMandatoryEvent(
    state: GameState,
    eventId: string,
    priority: number,
    triggerReasonTh: string,
    originRecordIds: string[] = []
  ): void {
    const dir = this.ensureDirectorState(state);
    if (state.completedUniqueEvents.includes(eventId)) return;
    if (state.pendingEvent?.eventId === eventId) return;
    if (dir.mandatoryQueue.some((q) => q.eventId === eventId)) return;

    const ev = getEventById(eventId);
    const sig = ev ? this.computeSemanticSignature(ev) : `sem::mandatory::${eventId}`;
    dir.mandatoryQueue.push({
      queueId: `mq_${state.tick}_${eventId}`,
      eventId,
      archetypeId: eventId,
      semanticSignature: sig,
      queueCategory: 'MANDATORY',
      priority,
      createdWorldMonth: state.tick,
      dueWorldMonth: state.tick,
      expiryWorldMonth: state.tick + 120,
      boundActorIds: [],
      originRecordIds,
      occurrenceKey: this.buildOccurrenceKey({
        characterId: dir.characterId,
        archetypeId: eventId,
        worldMonth: state.tick,
        actorIds: [],
        triggerRecordId: originRecordIds[0] || 'mandatory'
      }),
      triggerReasonTh
    });
    dir.mandatoryQueue.sort((a, b) => b.priority - a.priority || a.createdWorldMonth - b.createdWorldMonth);
  }

  /**
   * Promotes the highest-priority valid Mandatory Event from mandatoryQueue when no popup is open.
   * Used both during monthly tick AND when closing an outcome banner if another Mandatory Event is waiting.
   */
  public static promoteNextMandatoryIfAny(state: GameState): ActiveEventInstance | null {
    if (state.pendingEvent !== null) return null;
    const dir = this.ensureDirectorState(state);

    while (dir.mandatoryQueue.length > 0) {
      const next = dir.mandatoryQueue.shift()!;
      if (state.completedUniqueEvents.includes(next.eventId)) continue;
      const ev = getEventById(next.eventId);
      if (!ev) continue;
      const validation = ContextualRealismEngine.validateEventConsistency(state, ev);
      if (!validation.valid) {
        // If age requirement isn't met yet, postpone instead of losing mandatory event
        const minAgeMonths = ContextualRealismEngine.getEffectiveMinAgeMonths(ev);
        if (state.character.ageMonths < minAgeMonths) {
          dir.mandatoryQueue.push(next);
          break;
        }
        continue;
      }

      const inst = this.instantiateWithIdempotency(
        state,
        ev,
        'MANDATORY',
        next.triggerReasonTh || 'เหตุการณ์บังคับสำคัญตามช่วงชีวิต',
        next.preferredActorBindings,
        next.preferredTargetNpcId,
        next.originRecordIds
      );
      this.recordDiagnosticEntry(state, {
        worldMonth: state.tick,
        characterAgeMonths: state.character.ageMonths,
        candidateCount: dir.mandatoryQueue.length + 1,
        eligibleCount: 1,
        selectedEventId: inst.eventId,
        semanticSignature: inst.semanticSignature || null,
        triggerSource: 'MANDATORY_QUEUE',
        cooldownStatus: 'BYPASSED_MANDATORY',
        rejectionReason: null,
        selectionReason: 'MANDATORY_MILESTONE'
      });
      return inst;
    }

    return null;
  }

  /**
   * Section 8 & 21: Expire outdated optional childhood events when crossing Age 12 (144 months),
   * while strictly preserving Mandatory Milestones AND Story Chains that continue past Age 12.
   */
  public static pruneExpiredChildhoodEventsAtAge12(state: GameState): number {
    if (state.character.ageMonths < 144) return 0;
    const dir = this.ensureDirectorState(state);
    let expiredCount = 0;

    // 1. Clean scheduled optional childhood consequences (keep mandatory / adult / story chain continuations)
    for (const sc of state.scheduledConsequences || []) {
      if (sc.resolved) continue;
      if (!sc.forcedEventId) continue;
      if (this.isMandatoryEventId(sc.forcedEventId)) continue;
      if (sc.forcedEventId.startsWith('c1051_ch_')) continue;
      const meta = META_BY_ID[sc.forcedEventId];
      if (meta && meta.maxAgeMonths < 144) {
        sc.resolved = true;
        expiredCount += 1;
      }
    }

    // 2. Clean openStoryThreads whose followUpEventId is strictly maxAge < 12
    for (const thread of state.openStoryThreads || []) {
      if (thread.status !== 'OPEN' && thread.status !== 'WAITING') continue;
      if (!thread.followUpEventId) continue;
      if (this.isMandatoryEventId(thread.followUpEventId)) continue;
      const ev = getEventById(thread.followUpEventId);
      if (ev && typeof ev.requirements.maxAgeYears === 'number' && ev.requirements.maxAgeYears < 12) {
        thread.status = 'EXPIRED';
        expiredCount += 1;
      }
    }

    // 3. Clean expired entries in director scheduledQueue
    const before = dir.scheduledQueue.length;
    dir.scheduledQueue = dir.scheduledQueue.filter(
      (q) => q.queueCategory === 'MANDATORY' || q.expiryWorldMonth >= state.tick
    );
    expiredCount += before - dir.scheduledQueue.length;

    return expiredCount;
  }

  /**
   * Section 13, 14, 20: Automatic Childhood Routine Simulation + Development Memory Progression.
   * Executes real activity stat/skill updates and returns a grouped summary for the Life Log
   * WITHOUT opening unnecessary choice popups.
   */
  public static processMonthlyChildhoodRoutineAndMemory(
    state: GameState,
    rng: SeededRNG
  ): {
    routineSummaryTh: string | null;
    memoryNoteTh: string | null;
    appliedActivityCode: string | null;
  } {
    const ageMonths = state.character.ageMonths;
    if (ageMonths >= 144) {
      return { routineSummaryTh: null, memoryNoteTh: null, appliedActivityCode: null };
    }

    const dir = this.ensureDirectorState(state);
    const mem = dir.childhoodMemory;
    const ageYears = Math.floor(ageMonths / 12);
    const focus = state.currentFocus;

    // Track continuous focus progression stage so childhood growth evolves over years
    const prevStage = mem.focusProgressionStageByFocus[focus] || 0;
    mem.focusProgressionStageByFocus[focus] = prevStage + 1;

    // Age 0-2 (0-35 months): Automatic infant development & parent-guided care
    if (ageMonths <= 35) {
      const autoCandidates = PHASE1051_COMMON_CHILDHOOD_META.filter(
        (m) =>
          m.automaticOnly &&
          ageMonths >= m.minAgeMonths &&
          ageMonths <= m.maxAgeMonths &&
          !state.completedUniqueEvents.includes(m.id)
      );
      if (autoCandidates.length > 0 && ageMonths % 3 === 0) {
        const chosenMeta = autoCandidates[0];
        const evDef = STANDALONE_BY_ID[chosenMeta.id];
        state.completedUniqueEvents.push(chosenMeta.id);
        state.eventCooldowns[chosenMeta.id] = state.tick;
        if (evDef && evDef.choices[0]?.successOutcome?.statChanges) {
          this.applySmallRoutineStats(state, evDef.choices[0].successOutcome.statChanges);
        }
        if (!mem.familyExperiences.some((f) => f.id === chosenMeta.memoryKey)) {
          mem.familyExperiences.push({
            id: chosenMeta.memoryKey,
            summaryTh: chosenMeta.memoryLabelTh,
            ageYears,
            worldMonth: state.tick
          });
        }
        return {
          routineSummaryTh: `พัฒนาการวัยเยาว์อัตโนมัติ: ${evDef?.title || chosenMeta.memoryLabelTh}`,
          memoryNoteTh: chosenMeta.memoryLabelTh,
          appliedActivityCode: chosenMeta.id
        };
      }

      // Standard infant care routine (real small health/mood update)
      this.applySmallRoutineStats(state, { vit: ageMonths % 4 === 0 ? 1 : 0, mood: 1 });
      return {
        routineSummaryTh: 'ผู้ปกครองดูแลการรับประทานอาหาร การนอนหลับ และการเล่นตามพัฒนาการวัยทารกอย่างอบอุ่น',
        memoryNoteTh: null,
        appliedActivityCode: 'infant_parent_care'
      };
    }

    // Age 3-11 (36-143 months): Grouped automatic childhood routine driven by Focus & Age
    const focusStage = Math.floor(prevStage / 12); // Evolves every year spent on a focus
    const parentNpc = state.npcs.find((n) => n.alive && n.role === 'parent');
    const friendNpc = state.npcs.find((n) => n.alive && n.role === 'friend');

    let summaryTh = '';
    let statDelta: Record<string, number> = {};
    let memNote: string | null = null;

    if (focus === 'study') {
      if (ageYears <= 5) {
        summaryTh = 'ฝึกอ่านภาพ นับเลข และฟังนิทานเสริมพัฒนาการกับครอบครัวตามปกติ';
        statDelta = { int: 1, mood: 1 };
      } else if (ageYears <= 8) {
        summaryTh =
          focusStage >= 1
            ? 'เข้าเรียนตามหลักสูตร ทำการบ้าน และต่อยอดการอ่านในห้องสมุดโรงเรียน'
            : 'เข้าเรียนตามหลักสูตร ฝึกเขียนอ่าน และทำการบ้านอย่างสม่ำเสมอ';
        statDelta = { int: 1, sense: focusStage >= 1 ? 1 : 0 };
      } else {
        summaryTh =
          focusStage >= 2
            ? 'ค้นคว้าโครงงานความรู้ระดับประถมปลายและทบทวนวิชาที่สนใจอย่างเป็นระบบ'
            : 'ตั้งใจเรียนในห้องเรียน ทำแบบฝึกหัด และอ่านหนังสือเสริมความรู้ตามวัย';
        statDelta = { int: 1, sense: 1 };
      }
      if (mem.schoolExperiences.length < 12 && ageMonths % 12 === 2) {
        memNote = `พัฒนาทักษะการเรียนวัย ${ageYears} ปี`;
        mem.schoolExperiences.push({
          id: `sch_y${ageYears}_m${state.tick}`,
          summaryTh: memNote,
          ageYears,
          worldMonth: state.tick
        });
      }
    } else if (focus === 'physical') {
      summaryTh =
        ageYears <= 5
          ? 'วิ่งเล่นกลางแจ้งและออกกำลังกายเสริมความแข็งแรงตามวัยเด็กเล็ก'
          : 'ฝึกสมรรถภาพร่างกาย วิ่งออกกำลังกาย และฝึกการทรงตัวหลังเลิกเรียน';
      statDelta = { vit: 1, agi: rng.chance(0.5) ? 1 : 0 };
    } else if (focus === 'social') {
      summaryTh = friendNpc
        ? `ใช้เวลาเล่นและทำกิจกรรมร่วมกับ ${friendNpc.name} รวมถึงพูดคุยกับคนในครอบครัว`
        : parentNpc
        ? `ใช้เวลาอบอุ่นกับ ${parentNpc.name} และเพื่อนร่วมชั้นตามปกติ`
        : 'ทำกิจกรรมกลุ่มและสร้างความคุ้นเคยกับเพื่อนในชุมชนตามปกติ';
      statDelta = { fame: 1, mood: 2 };
      if (friendNpc && !mem.childhoodFriendships.some((f) => f.npcId === friendNpc.id)) {
        mem.childhoodFriendships.push({
          npcId: friendNpc.id,
          npcName: friendNpc.name,
          bondNoteTh: `เล่นและเติบโตมาด้วยกันตั้งแต่ช่วงอายุ ${ageYears} ปี`,
          startedAtAgeYears: ageYears
        });
      }
    } else if (focus === 'work') {
      summaryTh = 'ช่วยงานบ้านเล็กๆ น้อยๆ ฝึกความรับผิดชอบและจัดระเบียบของใช้ส่วนตัว';
      statDelta = { vit: 1, sense: 1 };
    } else if (focus === 'adventure') {
      summaryTh = 'สำรวจธรรมชาติรอบชุมชน สังเกตสิ่งแวดล้อม และวิ่งเล่นเปิดโลกกว้างตามวัย';
      statDelta = { sense: 1, agi: 1, mood: 1 };
    } else {
      summaryTh = 'พักผ่อน ดูแลสุขภาพ อ่านหนังสือยามว่าง และใช้เวลากับครอบครัวอย่างสงบ';
      statDelta = { hp: 3, stress: -3, mood: 2 };
    }

    this.applySmallRoutineStats(state, statDelta);
    return {
      routineSummaryTh: summaryTh,
      memoryNoteTh: memNote,
      appliedActivityCode: `routine_${focus}_y${ageYears}`
    };
  }

  private static applySmallRoutineStats(state: GameState, deltas: Record<string, number>): void {
    const st = state.character.stats;
    if (deltas.str) st.str += deltas.str;
    if (deltas.agi) st.agi += deltas.agi;
    if (deltas.int) st.int += deltas.int;
    if (deltas.vit) st.vit += deltas.vit;
    if (deltas.fame) st.fame += deltas.fame;
    if (deltas.sense) st.sense += deltas.sense;
    if (deltas.hp) st.hp = Math.min(100, st.hp + deltas.hp);
    if (deltas.mood) st.mood = Math.max(0, Math.min(100, st.mood + deltas.mood));
    if (deltas.stress) st.stress = Math.max(0, Math.min(100, st.stress + deltas.stress));
  }

  /**
   * Section 3, 4, 5, 6, 7, 10, 11, 12, 19:
   * Central Childhood Event Selector (Age 0–11) + Childhood Story Chain Continuation (can bridge Age 12+).
   * Returns an ActiveEventInstance OR null (NO_OPTIONAL_EVENT — never forces SAFE_FALLBACK_EVENT!).
   */
  public static selectChildhoodOrChainEvent(
    state: GameState,
    rng: SeededRNG
  ): {
    handled: boolean;
    event: ActiveEventInstance | null;
  } {
    const dir = this.ensureDirectorState(state);
    const ageMonths = state.character.ageMonths;

    // 0. Never create any event if a choice popup is already open (Single Active Choice Popup)
    if (state.pendingEvent !== null) {
      this.recordDiagnosticEntry(state, {
        worldMonth: state.tick,
        characterAgeMonths: ageMonths,
        candidateCount: 0,
        eligibleCount: 0,
        selectedEventId: null,
        semanticSignature: null,
        triggerSource: 'DIRECTOR_GUARD',
        cooldownStatus: 'READY',
        rejectionReason: 'PENDING_CHOICE_EXISTS',
        selectionReason: null
      });
      return { handled: true, event: null };
    }

    // 1. Check queued Mandatory Events first
    const queuedMandatory = this.promoteNextMandatoryIfAny(state);
    if (queuedMandatory) {
      return { handled: true, event: queuedMandatory };
    }

    // 2. If Age 12+ (144+ months), check if an active Childhood Story Chain has a post-age-12 continuation stage due!
    if (ageMonths >= 144) {
      if (!this.evaluateChildhoodBudgetAndPacing(state).allowedForOptional ||
          ageMonths === 144 || ageMonths === 180) return { handled: false, event: null };
      const post12Chain = this.trySelectEligibleChildhoodChainStage(state, rng, true);
      if (post12Chain) {
        return { handled: true, event: post12Chain };
      }
      // Let EventEngine run adult/teen selection (still without forced fallback & with semantic guards)
      return { handled: false, event: null };
    }

    // 3. Childhood (Age 0–11, 0–143 months): EXCLUSIVELY managed by Central Event Director!
    const budget = this.evaluateChildhoodBudgetAndPacing(state);
    if (!budget.allowedForOptional) {
      this.recordDiagnosticEntry(state, {
        worldMonth: state.tick,
        characterAgeMonths: ageMonths,
        candidateCount: 0,
        eligibleCount: 0,
        selectedEventId: null,
        semanticSignature: null,
        triggerSource: 'CHILDHOOD_PACING',
        cooldownStatus: 'READY',
        rejectionReason: budget.blockReason || 'PACING_SPACING_ACTIVE',
        selectionReason: null
      });
      return { handled: true, event: null };
    }

    // Probabilistic pacing roll (Soft Budget — never forces a popup every eligible month!)
    if (!rng.chance(budget.monthlyTriggerChance)) {
      this.recordDiagnosticEntry(state, {
        worldMonth: state.tick,
        characterAgeMonths: ageMonths,
        candidateCount: 0,
        eligibleCount: 0,
        selectedEventId: null,
        semanticSignature: null,
        triggerSource: 'CHILDHOOD_PACING',
        cooldownStatus: 'READY',
        rejectionReason: 'PACING_SPACING_ACTIVE',
        selectionReason: null
      });
      return { handled: true, event: null };
    }

    // 3a. Try Childhood Story Chain progression (~32% chance when a chain stage is due or eligible)
    if (rng.chance(0.32)) {
      const chainInst = this.trySelectEligibleChildhoodChainStage(state, rng, false);
      if (chainInst) {
        return { handled: true, event: chainInst };
      }
    }

    const chronicle = this.tryChronicle(state, rng);
    if (chronicle) return { handled: true, event: chronicle };

    // 3b. Collect eligible Phase 10.5.1 Childhood Archetypes (Common + World + Era)
    const world = state.character.world;
    const isPostFirstGate = Boolean(state.world.firstGateOpened || state.worldMilestones?.firstGateTriggered);
    const pool = ALL_1051_CHILDHOOD_META.filter((m) => !m.automaticOnly);

    const eligible: Array<{
      meta: ChildhoodArchetypeMeta1051;
      eventDef: GameEventDefinition;
      boundNpc: NPCEntity | null;
      weight: number;
      selectionReason: EventSelectionReason1051;
    }> = [];

    let lastRejection: EventRejectionReason1051 = 'NO_ELIGIBLE_CANDIDATES';

    for (const meta of pool) {
      if (meta.world !== 'common' && meta.world !== world) {
        continue;
      }
      if (world === 'hunter') {
        if (meta.era === 'PRE_FIRST_GATE' && isPostFirstGate) continue;
        if (meta.era === 'POST_FIRST_GATE' && !isPostFirstGate) continue;
      }
      if (ageMonths < meta.minAgeMonths || ageMonths > meta.maxAgeMonths) {
        lastRejection = 'AGE_MISMATCH';
        continue;
      }

      const evDef = STANDALONE_BY_ID[meta.id];
      if (!evDef) continue;

      const boundNpc = meta.actorRole
        ? state.npcs.find((n) => n.alive && n.role === meta.actorRole) || null
        : null;
      if (meta.actorRole && !boundNpc) {
        lastRejection = 'ACTOR_UNAVAILABLE';
        continue;
      }

      const cdCheck = this.checkCooldownsAndRepetition(state, evDef, boundNpc?.id, false);
      if (!cdCheck.allowed) {
        lastRejection = cdCheck.reason || 'COOLDOWN_ACTIVE';
        continue;
      }

      const consistency = ContextualRealismEngine.validateEventConsistency(state, evDef);
      if (!consistency.valid) {
        continue;
      }

      // Weighting: balance Focus relevance + Childhood Memory evolution (Focus NEVER bypasses cooldown/budget)
      let weight = 10;
      let reason: EventSelectionReason1051 = 'AGE_ELIGIBLE';
      if (meta.focusTags.includes(state.currentFocus)) {
        weight += 6;
        reason = 'FOCUS_RELEVANT';
      }
      if (this.hasRelatedMemory(dir.childhoodMemory, meta)) {
        weight += 5;
        reason = 'CHILDHOOD_MEMORY_EVOLUTION';
      }
      // Slightly prefer world-specific flavor so Isekai & Hunter feel distinct
      if (meta.world === world) {
        weight += 4;
      }

      eligible.push({
        meta,
        eventDef: evDef,
        boundNpc,
        weight,
        selectionReason: reason
      });
    }

    if (eligible.length === 0) {
      // Try story chain fallback ONLY if a genuine story chain stage is eligible
      const chainFallback = this.trySelectEligibleChildhoodChainStage(state, rng, false);
      if (chainFallback) {
        return { handled: true, event: chainFallback };
      }

      // Section 12: NO FORCED FALLBACK EVENTS! Return null cleanly.
      this.recordDiagnosticEntry(state, {
        worldMonth: state.tick,
        characterAgeMonths: ageMonths,
        candidateCount: pool.length,
        eligibleCount: 0,
        selectedEventId: null,
        semanticSignature: null,
        triggerSource: 'CHILDHOOD_DIRECTOR',
        cooldownStatus: lastRejection === 'COOLDOWN_ACTIVE' || lastRejection === 'SEMANTIC_DUPLICATE' ? 'COOLDOWN_BLOCKED' : 'READY',
        rejectionReason: lastRejection,
        selectionReason: null
      });
      return { handled: true, event: null };
    }

    const picked = rng.weightedPick(eligible.map((e) => ({ item: e, weight: e.weight })));
    const enrichedDef = this.injectMemoryContinuityText(state, picked.eventDef, picked.meta);
    const inst = this.instantiateWithIdempotency(
      state,
      enrichedDef,
      'OPTIONAL',
      picked.selectionReason === 'CHILDHOOD_MEMORY_EVOLUTION'
        ? `พัฒนาการต่อยอดจากความทรงจำวัยเด็ก (${picked.meta.memoryLabelTh})`
        : `ประสบการณ์ตามช่วงวัย (${Math.floor(ageMonths / 12)} ปี): ${picked.meta.memoryLabelTh}`,
      undefined,
      picked.boundNpc?.id,
      [`childhood_dir_${state.tick}`]
    );

    this.recordDiagnosticEntry(state, {
      worldMonth: state.tick,
      characterAgeMonths: ageMonths,
      candidateCount: pool.length,
      eligibleCount: eligible.length,
      selectedEventId: inst.eventId,
      semanticSignature: inst.semanticSignature || null,
      triggerSource: 'CHILDHOOD_DIRECTOR',
      cooldownStatus: 'READY',
      rejectionReason: null,
      selectionReason: picked.selectionReason
    });

    return { handled: true, event: inst };
  }

  private static trySelectEligibleChildhoodChainStage(
    state: GameState,
    rng: SeededRNG,
    postAge12Only: boolean
  ): ActiveEventInstance | null {
    const dir = this.ensureDirectorState(state);
    const ageMonths = state.character.ageMonths;
    const world = state.character.world;
    const isPostFirstGate = Boolean(state.world.firstGateOpened || state.worldMilestones?.firstGateTriggered);

    // 1. Check active chains ready for next stage (NEVER repeat a stage; requires >= 6 months since last stage)
    const activeChains = Object.values(dir.childhoodStoryChains).filter((c) => c.status === 'ACTIVE');
    for (const progress of activeChains) {
      if (state.tick < progress.nextEligibleMonth) continue;
      const def = CHAIN_BY_ID[progress.chainId];
      if (!def) continue;
      const nextStageSpec = def.stages.find((s) => s.stage === progress.currentStage);
      if (!nextStageSpec) {
        progress.status = 'COMPLETED';
        continue;
      }
      if (postAge12Only && nextStageSpec.minAgeMonths < 144 && ageMonths < 144) continue;
      if (ageMonths < nextStageSpec.minAgeMonths) continue;
      if (ageMonths > nextStageSpec.maxAgeMonths) {
        // If stage aged out, see if a later stage fits current age so story doesn't stall
        const catchup = def.stages.find(
          (s) => s.stage > progress.currentStage && ageMonths >= s.minAgeMonths && ageMonths <= s.maxAgeMonths
        );
        if (catchup) {
          progress.currentStage = catchup.stage;
        } else {
          progress.status = 'EXPIRED';
          continue;
        }
      }

      const stageSpec = def.stages.find((s) => s.stage === progress.currentStage);
      if (!stageSpec) continue;
      if (state.completedUniqueEvents.includes(stageSpec.eventId)) continue;

      const evDef = CHAIN_EVENT_BY_ID[stageSpec.eventId];
      if (!evDef) continue;

      // Preserve persistent NPC ID bound to this chain!
      let boundNpc: NPCEntity | null = null;
      if (progress.primaryActorId) {
        boundNpc = state.npcs.find((n) => n.id === progress.primaryActorId && n.alive) || null;
      }
      if (!boundNpc && def.primaryActorRole) {
        boundNpc = state.npcs.find((n) => n.alive && n.role === def.primaryActorRole) || null;
        if (boundNpc) {
          progress.primaryActorId = boundNpc.id;
          progress.primaryActorName = boundNpc.name;
        }
      }
      if (def.primaryActorRole && !boundNpc) continue;

      const consistency = ContextualRealismEngine.validateEventConsistency(state, evDef);
      if (!consistency.valid) continue;

      // Post-age-12 continuation uses gentle probability (~25% when due) so it doesn't crowd teen milestones
      if (postAge12Only && !rng.chance(0.25)) continue;

      const inst = this.instantiateWithIdempotency(
        state,
        evDef,
        'SCHEDULED',
        `สานต่อเรื่องราว "${def.titleTh}" (ขั้นที่ ${stageSpec.stage}/${def.stages.length})`,
        undefined,
        boundNpc?.id,
        [`chain_${def.chainId}_s${stageSpec.stage}`]
      );

      this.recordDiagnosticEntry(state, {
        worldMonth: state.tick,
        characterAgeMonths: ageMonths,
        candidateCount: activeChains.length,
        eligibleCount: 1,
        selectedEventId: inst.eventId,
        semanticSignature: inst.semanticSignature || null,
        triggerSource: 'CHILDHOOD_STORY_CHAIN',
        cooldownStatus: 'READY',
        rejectionReason: null,
        selectionReason: 'STORY_CONTINUATION'
      });
      return inst;
    }

    // 2. Start a new Childhood Story Chain (max 2 active childhood chains per child, only before age 12)
    if (postAge12Only || activeChains.length >= 2) return null;

    const startable = PHASE1051_CHILDHOOD_STORY_CHAINS.filter((def) => {
      if (dir.childhoodStoryChains[def.chainId]) return false;
      if (def.world !== 'common' && def.world !== world) return false;
      if (world === 'hunter') {
        if (def.era === 'PRE_FIRST_GATE' && isPostFirstGate) return false;
        if (def.era === 'POST_FIRST_GATE' && !isPostFirstGate) return false;
      }
      if (ageMonths < def.minStartAgeMonths || ageMonths > def.maxStartAgeMonths) return false;
      const stage1 = def.stages[0];
      if (!stage1 || state.completedUniqueEvents.includes(stage1.eventId)) return false;
      if (def.primaryActorRole && !state.npcs.some((n) => n.alive && n.role === def.primaryActorRole)) {
        return false;
      }
      return true;
    });

    if (startable.length === 0) return null;
    const chosen = startable[rng.nextInt(0, startable.length - 1)];
    const stage1 = chosen.stages[0];
    const evDef = CHAIN_EVENT_BY_ID[stage1.eventId];
    if (!evDef) return null;

    const boundNpc = chosen.primaryActorRole
      ? state.npcs.find((n) => n.alive && n.role === chosen.primaryActorRole) || null
      : null;

    dir.childhoodStoryChains[chosen.chainId] = {
      chainId: chosen.chainId,
      titleTh: chosen.titleTh,
      world: chosen.world,
      currentStage: 1,
      maxStages: chosen.stages.length,
      primaryActorId: boundNpc?.id,
      primaryActorName: boundNpc?.name,
      startedWorldMonth: state.tick,
      lastResolvedMonth: -1,
      nextEligibleMonth: state.tick,
      chosenBranchKeys: [],
      status: 'ACTIVE'
    };

    const inst = this.instantiateWithIdempotency(
      state,
      evDef,
      'OPTIONAL',
      `เริ่มต้นเรื่องราววัยเด็ก: ${chosen.titleTh} (ขั้นที่ 1/${chosen.stages.length})`,
      undefined,
      boundNpc?.id,
      [`chain_${chosen.chainId}_s1`]
    );

    this.recordDiagnosticEntry(state, {
      worldMonth: state.tick,
      characterAgeMonths: ageMonths,
      candidateCount: startable.length,
      eligibleCount: startable.length,
      selectedEventId: inst.eventId,
      semanticSignature: inst.semanticSignature || null,
      triggerSource: 'CHILDHOOD_STORY_CHAIN_START',
      cooldownStatus: 'READY',
      rejectionReason: null,
      selectionReason: 'STORY_CONTINUATION'
    });

    return inst;
  }

  private static hasRelatedMemory(
    mem: ChildhoodDevelopmentMemoryState,
    meta: ChildhoodArchetypeMeta1051
  ): boolean {
    if (meta.memoryCategory === 'school' || meta.focusTags.includes('study')) {
      return mem.interests.length > 0 || mem.schoolExperiences.length > 0;
    }
    if (meta.memoryCategory === 'hobby') {
      return mem.hobbies.length > 0;
    }
    if (meta.memoryCategory === 'friendship') {
      return mem.childhoodFriendships.length > 0;
    }
    if (meta.memoryCategory === 'mentor') {
      return mem.mentorRelationships.length > 0;
    }
    return false;
  }

  private static injectMemoryContinuityText(
    state: GameState,
    evDef: GameEventDefinition,
    meta: ChildhoodArchetypeMeta1051
  ): GameEventDefinition {
    const dir = this.ensureDirectorState(state);
    const mem = dir.childhoodMemory;
    const ageYears = Math.floor(state.character.ageMonths / 12);

    // Reference an earlier genuine memory from a younger age if present (never fabricate fake history!)
    let refClause = '';
    if (ageYears >= 7) {
      const priorInterest = mem.interests.find((i) => i.discoveredAtAgeYears < ageYears);
      const priorHobby = mem.hobbies.find((h) => h.startedAtAgeYears < ageYears);
      const priorMentor = mem.mentorRelationships.find((m) => m.startedAtAgeYears < ageYears);
      if (meta.focusTags.includes('study') && priorInterest) {
        refClause = ` (ต่อยอดจากความสนใจด้าน "${priorInterest.labelTh}" ที่คุณเริ่มหลงใหลตั้งแต่อายุ ${priorInterest.discoveredAtAgeYears} ปี)`;
      } else if (meta.memoryCategory === 'hobby' && priorHobby) {
        refClause = ` (สืบเนื่องจากงานอดิเรก "${priorHobby.labelTh}" ที่ฝึกฝนมาตั้งแต่อายุ ${priorHobby.startedAtAgeYears} ปี)`;
      } else if (meta.memoryCategory === 'mentor' && priorMentor) {
        refClause = ` (โดยมีประสบการณ์จากการเรียนรู้ร่วมกับ ${priorMentor.npcName} ตั้งแต่อายุ ${priorMentor.startedAtAgeYears} ปีเป็นรากฐาน)`;
      }
    }

    if (!refClause) return evDef;
    return {
      ...evDef,
      descriptionTemplate: `${evDef.descriptionTemplate}${refClause}`
    };
  }

  /**
   * Section 9: Instantiates an ActiveEventInstance with full Idempotency fields.
   */
  public static instantiateWithIdempotency(
    state: GameState,
    evDef: GameEventDefinition,
    queueCategory: EventQueueCategory1051,
    triggerReason?: string,
    preferredActorBindings?: Record<string, string>,
    preferredTargetNpcId?: string,
    originRecordIds: string[] = []
  ): ActiveEventInstance {
    const dir = this.ensureDirectorState(state);
    state.eventCooldowns[evDef.id] = state.tick;
    if (evDef.uniqueOncePerLife && !state.completedUniqueEvents.includes(evDef.id)) {
      state.completedUniqueEvents.push(evDef.id);
    }
    if (state.storyMemory && !state.storyMemory.eventHistory.includes(evDef.id)) {
      state.storyMemory.eventHistory.push(evDef.id);
    }

    const inst = NarrativeEngine.instantiateActiveEvent(
      state,
      evDef,
      triggerReason,
      preferredActorBindings,
      preferredTargetNpcId
    );

    const semanticSignature = this.computeSemanticSignature(evDef);
    const boundActorIds = Array.from(
      new Set([
        ...(inst.targetNpcId ? [inst.targetNpcId] : []),
        ...Object.values(inst.actorBindings || {})
      ])
    );
    const occurrenceKey = this.buildOccurrenceKey({
      characterId: dir.characterId,
      archetypeId: evDef.id,
      worldMonth: state.tick,
      actorIds: boundActorIds,
      triggerRecordId: originRecordIds[0] || 'monthly'
    });

    inst.definitionId = evDef.id;
    inst.archetypeId = evDef.id.startsWith('p99_proc__')
      ? evDef.id.replace('p99_proc__', '')
      : evDef.id;
    inst.semanticSignature = semanticSignature;
    inst.worldId = state.worldId || state.world.worldId || 'world_default';
    inst.characterId = dir.characterId;
    inst.createdWorldMonth = state.tick;
    inst.boundActorIds = boundActorIds;
    inst.originRecordIds = originRecordIds;
    inst.status = 'PENDING';
    inst.occurrenceKey = occurrenceKey;
    inst.queueCategory = queueCategory;

    // Record presentation-time semantic cooldown & occurrence key immediately (Section 10)
    dir.semanticCooldownBySignature[semanticSignature] = state.tick;
    if (inst.targetNpcId) {
      dir.actorScenarioCooldownByKey[`${inst.targetNpcId}::${semanticSignature}`] = state.tick;
    }
    if (!dir.occurrenceKeysTriggered.includes(occurrenceKey)) {
      dir.occurrenceKeysTriggered.push(occurrenceKey);
      if (dir.occurrenceKeysTriggered.length > 300) {
        dir.occurrenceKeysTriggered.shift();
      }
    }

    this.recordPresentation(state, queueCategory);
    return inst;
  }

  public static tryChronicle(state: GameState, rng: SeededRNG): ActiveEventInstance | null {
    const event = selectChronicle(state, rng);
    if (!event) return null;
    state.eventCooldowns[event.eventId] = state.tick;
    if (!state.storyMemory.eventHistory.includes(event.eventId)) state.storyMemory.eventHistory.push(event.eventId);
    this.recordPresentation(state, 'OPTIONAL');
    return event;
  }

  public static recordPresentation(state: GameState, queueCategory: EventQueueCategory1051) {
    const dir = this.ensureDirectorState(state);
    if (queueCategory === 'MANDATORY') {
      if (!dir.mandatoryDecisionMonths.includes(state.tick)) {
        dir.mandatoryDecisionMonths.push(state.tick);
      }
    } else {
      dir.optionalDecisionMonths = dir.optionalDecisionMonths.filter(month => month > state.tick - 12);
      if (!dir.optionalDecisionMonths.includes(state.tick)) {
        dir.optionalDecisionMonths.push(state.tick);
      }
      dir.lastOptionalDecisionWorldMonth = state.tick;
    }
  }

  /**
   * Section 9, 10, 14, 19: Records resolution, updates semantic cooldowns, advances childhood story chains,
   * and updates Childhood Development Memory with actual resolved facts.
   */
  public static onEventChoiceResolved(
    state: GameState,
    active: ActiveEventInstance,
    choice: EventChoiceDefinition,
    succeeded: boolean
  ): void {
    const dir = this.ensureDirectorState(state);
    const worldMonth = state.tick;
    const ageYears = Math.floor(state.character.ageMonths / 12);

    const resolutionId = `res_${worldMonth}_${active.instanceId}_${choice.id}`;
    active.resolutionId = resolutionId;
    active.status = 'RESOLVED';

    dir.lastEventResolvedWorldMonth = worldMonth;
    if (dir.resolvedThisMonthWorldMonth !== worldMonth) {
      dir.resolvedThisMonthWorldMonth = worldMonth;
      dir.resolvedThisMonthCount = 1;
    } else {
      dir.resolvedThisMonthCount += 1;
    }

    const sig = active.semanticSignature || this.computeSemanticSignature({
      id: active.eventId,
      title: active.title,
      category: active.category,
      requirements: {},
      choices: active.choices.map((c) => c.choice)
    });
    dir.semanticCooldownBySignature[sig] = worldMonth;
    if (active.targetNpcId) {
      dir.actorScenarioCooldownByKey[`${active.targetNpcId}::${sig}`] = worldMonth;
    }

    // Remove from mandatoryQueue/scheduledQueue if present
    dir.mandatoryQueue = dir.mandatoryQueue.filter((q) => q.eventId !== active.eventId);
    dir.scheduledQueue = dir.scheduledQueue.filter((q) => q.eventId !== active.eventId);

    if (succeeded) recordChronicle(state, active, choice.id);

    // Update Childhood Development Memory from Phase 10.5.1 standalone archetypes
    const meta = META_BY_ID[active.eventId];
    if (meta) {
      const mem = dir.childhoodMemory;
      if (meta.memoryCategory === 'interest' && !mem.interests.some((x) => x.id === meta.memoryKey)) {
        mem.interests.push({
          id: meta.memoryKey,
          labelTh: meta.memoryLabelTh,
          discoveredAtAgeYears: ageYears,
          discoveredAtMonth: worldMonth
        });
      } else if (meta.memoryCategory === 'hobby') {
        const existingHobby = mem.hobbies.find((x) => x.id === meta.memoryKey);
        if (existingHobby) {
          existingHobby.proficiency = Math.min(100, existingHobby.proficiency + 15);
        } else {
          mem.hobbies.push({
            id: meta.memoryKey,
            labelTh: meta.memoryLabelTh,
            startedAtAgeYears: ageYears,
            proficiency: 25
          });
        }
      } else if (meta.memoryCategory === 'school') {
        mem.schoolExperiences.push({
          id: `${meta.memoryKey}_${worldMonth}`,
          summaryTh: meta.memoryLabelTh,
          ageYears,
          worldMonth
        });
      } else if (meta.memoryCategory === 'friendship' && active.targetNpcId && active.targetNpcName) {
        if (!mem.childhoodFriendships.some((x) => x.npcId === active.targetNpcId)) {
          mem.childhoodFriendships.push({
            npcId: active.targetNpcId,
            npcName: active.targetNpcName,
            bondNoteTh: meta.memoryLabelTh,
            startedAtAgeYears: ageYears
          });
        }
      } else if (meta.memoryCategory === 'family') {
        mem.familyExperiences.push({
          id: `${meta.memoryKey}_${worldMonth}`,
          summaryTh: meta.memoryLabelTh,
          ageYears,
          worldMonth
        });
      } else if (meta.memoryCategory === 'skill') {
        const sk = mem.generalSkills.find((x) => x.id === meta.memoryKey);
        if (sk) sk.level += 1;
        else mem.generalSkills.push({ id: meta.memoryKey, labelTh: meta.memoryLabelTh, level: 1 });
      } else if (meta.memoryCategory === 'achievement' && succeeded) {
        mem.achievements.push({ id: meta.memoryKey, titleTh: meta.memoryLabelTh, ageYears });
      } else if (meta.memoryCategory === 'failure') {
        mem.failures.push({ id: meta.memoryKey, lessonTh: meta.memoryLabelTh, ageYears });
      } else if (meta.memoryCategory === 'aspiration') {
        if (!mem.earlyAspirations.some((x) => x.id === meta.memoryKey)) {
          mem.earlyAspirations.push({
            id: meta.memoryKey,
            aspirationTh: meta.memoryLabelTh,
            formedAtAgeYears: ageYears
          });
        }
      } else if (meta.memoryCategory === 'mentor' && active.targetNpcId && active.targetNpcName) {
        if (!mem.mentorRelationships.some((x) => x.npcId === active.targetNpcId)) {
          mem.mentorRelationships.push({
            npcId: active.targetNpcId,
            npcName: active.targetNpcName,
            disciplineTh: meta.memoryLabelTh,
            startedAtAgeYears: ageYears
          });
        }
      }
    }

    // Advance Childhood Story Chain if this event belonged to one (NEVER loops the same stage!)
    const setFlags = choice.successOutcome?.setFlags || [];
    const chainFlag = setFlags.find((f: string) => f.startsWith('c1051_chain::'));
    if (chainFlag) {
      const parts = chainFlag.split('::'); // ['c1051_chain', chainId, 's1', branchKey]
      const chainId = parts[1];
      const stageNum = Number((parts[2] || 's1').replace('s', '')) || 1;
      const branchKey = parts[3] || 'default';
      const def = CHAIN_BY_ID[chainId];
      const progress = dir.childhoodStoryChains[chainId];
      if (def && progress) {
        progress.lastResolvedMonth = worldMonth;
        progress.chosenBranchKeys.push(branchKey);
        if (active.targetNpcId && !progress.primaryActorId) {
          progress.primaryActorId = active.targetNpcId;
          progress.primaryActorName = active.targetNpcName;
        }
        if (stageNum >= def.stages.length) {
          progress.currentStage = def.stages.length;
          progress.status = 'COMPLETED';
          // Determine multi-ending from dominant branch key
          const counts: Record<string, number> = {};
          for (const bk of progress.chosenBranchKeys) {
            counts[bk] = (counts[bk] || 0) + 1;
          }
          const dominantKey = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || branchKey;
          const ending = def.endings[dominantKey] || Object.values(def.endings)[0];
          progress.endingId = ending?.endingId;
          progress.endingSummaryTh = ending?.summaryTh;
          if (state.storyMemory && !state.storyMemory.completedChains.includes(`p1051_${chainId}`)) {
            state.storyMemory.completedChains.push(`p1051_${chainId}`);
          }
        } else {
          // Strict forward progression + 8-month minimum spacing between chain stages
          progress.currentStage = Math.max(progress.currentStage + 1, stageNum + 1);
          progress.nextEligibleMonth = worldMonth + 8;
        }
      }
    }
  }

  /**
   * Section 24: Existing Save Repair.
   * Safely cleans duplicate/resolved/expired optional queues and reconstructs semantic cooldowns
   * from real history WITHOUT touching Mandatory Events, committed outcomes, age, NPC names, or talents.
   */
  public static repairExistingSaveChildhoodState(state: GameState): NonNullable<
    Phase1051ChildhoodDirectorState['saveRepairReport']
  > {
    const dir = this.ensureDirectorState(state);
    let expiredOptionalRemoved = 0;
    let duplicateInstancesRemoved = 0;
    let resolvedQueueEntriesRemoved = 0;
    let cooldownsReconstructed = 0;
    const notes: string[] = [];

    // 1. Check pendingEvent for already-resolved or expired optional state (NEVER delete Mandatory!)
    if (state.pendingEvent) {
      const pe = state.pendingEvent;
      const isMandatory =
        this.isMandatoryEventId(pe.eventId, pe.category) || pe.queueCategory === 'MANDATORY';
      const instKey = pe.instanceId || `evinst_${state.tick}_${pe.eventId}`;

      if (state.resolvedEventInstances.includes(instKey)) {
        state.pendingEvent = null;
        resolvedQueueEntriesRemoved += 1;
        notes.push(`ล้าง pendingEvent ที่ถูกตัดสินใจไปแล้ว (${pe.eventId})`);
      } else if (!isMandatory) {
        const evDef = getEventById(pe.eventId);
        if (evDef) {
          const val = ContextualRealismEngine.validateEventConsistency(state, evDef);
          if (!val.valid && (val.failedGroup === 'A_TIME' || val.failedGroup === 'C_NPC')) {
            state.pendingEvent = null;
            expiredOptionalRemoved += 1;
            notes.push(`ยกเลิก Optional Event ที่หมดช่วงอายุ/เงื่อนไข (${pe.eventId})`);
          }
        }
      }
    }

    // 2. Deduplicate scheduledConsequences (prevent self-looping p99_proc__* pileups in old saves)
    const seenScheduled = new Set<string>();
    const cleanedScheduled = [];
    for (const sc of state.scheduledConsequences || []) {
      if (sc.resolved) {
        cleanedScheduled.push(sc);
        continue;
      }
      if (sc.forcedEventId && this.isMandatoryEventId(sc.forcedEventId)) {
        cleanedScheduled.push(sc);
        continue;
      }
      const dedupKey = `${sc.forcedEventId || sc.description}::${sc.requiredAliveNpcId || 'none'}`;
      if (seenScheduled.has(dedupKey)) {
        duplicateInstancesRemoved += 1;
        continue;
      }
      // Drop looping procedural childhood follow-ups that already fired recently
      if (
        sc.forcedEventId &&
        sc.forcedEventId.startsWith('p99_proc__') &&
        state.character.ageMonths < 144 &&
        typeof state.eventCooldowns?.[sc.forcedEventId] === 'number' &&
        state.tick - state.eventCooldowns[sc.forcedEventId] < 18
      ) {
        expiredOptionalRemoved += 1;
        continue;
      }
      seenScheduled.add(dedupKey);
      cleanedScheduled.push(sc);
    }
    state.scheduledConsequences = cleanedScheduled;

    // 3. Remove already-resolved entries from mandatoryQueue & scheduledQueue
    const beforeMq = dir.mandatoryQueue.length;
    dir.mandatoryQueue = dir.mandatoryQueue.filter(
      (q) => !state.completedUniqueEvents.includes(q.eventId)
    );
    resolvedQueueEntriesRemoved += beforeMq - dir.mandatoryQueue.length;

    // 4. Reconstruct semantic cooldowns from real eventCooldowns & recentEventMemory (never fabricate history!)
    for (const [evId, triggeredTick] of Object.entries(state.eventCooldowns || {})) {
      if (typeof triggeredTick !== 'number') continue;
      const meta = META_BY_ID[evId];
      if (meta?.automaticOnly) continue;
      const evDef = getEventById(evId);
      const sig = evDef
        ? this.computeSemanticSignature(evDef)
        : `sem::legacy::${evId}`;
      const existing = dir.semanticCooldownBySignature[sig];
      if (typeof existing !== 'number' || triggeredTick > existing) {
        dir.semanticCooldownBySignature[sig] = triggeredTick;
        cooldownsReconstructed += 1;
      }
    }

    const shouldBackfillBudget = dir.optionalDecisionMonths.length === 0;
    for (const rec of state.recentEventMemory || []) {
      const evDef = getEventById(rec.eventId);
      const sig = evDef ? this.computeSemanticSignature(evDef) : `sem::legacy::${rec.eventId}`;
      const recMonth = rec.worldMonth;
      const existing = dir.semanticCooldownBySignature[sig];
      if (typeof existing !== 'number' || recMonth > existing) {
        dir.semanticCooldownBySignature[sig] = recMonth;
        cooldownsReconstructed += 1;
      }
      if (
        shouldBackfillBudget &&
        !this.isMandatoryEventId(rec.eventId) &&
        !dir.optionalDecisionMonths.includes(recMonth)
      ) {
        dir.optionalDecisionMonths.push(recMonth);
        if (recMonth > dir.lastOptionalDecisionWorldMonth) {
          dir.lastOptionalDecisionWorldMonth = recMonth;
        }
      }
    }
    if (shouldBackfillBudget) {
      dir.optionalDecisionMonths.sort((a, b) => a - b);
    }

    // 5. Deduplicate Life Log by stable ID
    if (Array.isArray(state.lifeLog) && state.lifeLog.length > 1) {
      const seenLogIds = new Set<string>();
      const dedupedLogs = [];
      for (const entry of state.lifeLog) {
        if (seenLogIds.has(entry.id)) {
          duplicateInstancesRemoved += 1;
          continue;
        }
        seenLogIds.add(entry.id);
        dedupedLogs.push(entry);
      }
      state.lifeLog = dedupedLogs;
    }

    const report = {
      repairedAtWorldMonth: state.tick,
      expiredOptionalRemoved,
      duplicateInstancesRemoved,
      resolvedQueueEntriesRemoved,
      cooldownsReconstructed,
      notes
    };
    dir.saveRepairReport = report;
    return report;
  }
}
