import { GameState, NPCEntity } from '../../types/game';
import { SeededRNG } from '../../utils/rng';
import {
  BeliefRecord,
  Engine2RuntimeState,
  KnowledgeRecord,
  KnowledgeSourceType,
  NpcActionPlanRecord,
  NpcCognitionDebugSnapshot,
  NpcCognitionProfile,
  NpcGoalRecord,
  NpcObservableProfileView,
  NpcStructuredMemory,
  SimulationBudgetConfig,
  StructuredMemoryType,
  UniversalActionDefinition
} from '../types';
import { UniversalActionSystem } from '../actions/UniversalActionSystem';
import { DomainEventBus } from '../core/DomainEventBus';
import { SimulationBudgetManager } from '../core/SimulationBudgetManager';
import {
  LIFE_ASPIRATIONS_72,
  LifeAspirationDef,
  PLANNING_STRATEGIES_60,
  PlanningStrategyDef
} from '../packs/NpcBehaviorContentPack';
import {
  applyPersonalityDevelopment,
  appraiseEventEmotion,
  computeNeeds12,
  decayEmotionsMonthly,
  deriveLifestyle,
  describeLifestyleTh,
  describeObservableMoodTh,
  describeObservablePersonalityTh,
  ensureNpcPersonalityAndEmotion,
  evolveInterestsForLifeStage,
  getEffectiveTraits14
} from './NpcPersonalityAndEmotion';
import { NpcSocialAndInitiativeEngine } from './NpcSocialAndInitiativeEngine';
import { LivingSocietyEngine2 } from '../society/LivingSocietyEngine2';

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

/**
 * NPC Cognition Engine 2.1 (Phase 11 + Phase 11.1 Advanced NPC Intelligence).
 * Extends Living World Engine 2.0's single cognition engine with:
 * - Personality Engine 2.0 (14 dimensions + 24 Archetypes + gradual bounded development)
 * - 16 Personal Values + 12 Dynamic Needs + 10 Contextual Emotions + 14 Interests
 * - 72 Life Aspirations + Bounded GOAP (60 Planning Strategies, 120 Action Definitions)
 * - Normalized Multi-Factor Utility Decision Engine with Switching Cost & Material-Change Replanning
 * - Epistemic Separation + Memory 2.0 + Indexed Salience Retrieval + Bounded Learning
 * - Sparse NPC-to-NPC Social Graph + Meaningful Initiatives + Autonomous Personal Stories 2.0
 * - Strict Observable-Only Player Profile View (zero RNG mutation) & Developer Cognition Debugger
 */
export class NpcCognitionEngine2 {
  public static ensureProfile(
    e2: Engine2RuntimeState,
    npc: NPCEntity,
    state: GameState,
    rng: SeededRNG
  ): NpcCognitionProfile {
    let profile = e2.npcCognitionById[npc.id];
    const resolvedLocationId = this.resolveLocationIdByName(e2, npc.location || state.world.primaryCityName);

    if (!profile) {
      const traitSet = new Set(npc.personalityTraits || []);
      profile = {
        npcId: npc.id,
        lodTier: this.computeLodTier(npc),
        locationId: resolvedLocationId,
        values: {
          ambition: traitSet.has('ทะเยอทะยาน') ? 80 : rng.nextInt(30, 75),
          caution: traitSet.has('รอบคอบ') ? 80 : rng.nextInt(30, 75),
          altruism: traitSet.has('กล้าหาญเสียสละ') ? 78 : rng.nextInt(30, 75),
          curiosity: rng.nextInt(35, 85),
          loyalty: traitSet.has('รักครอบครัว') || traitSet.has('ภักดีต่อองค์กร') ? 80 : rng.nextInt(35, 75)
        },
        needs: {
          financialSecurity: Math.max(10, Math.min(95, 70 - Math.floor((npc.stats.wealth || 0) / 40))),
          healthSafety: Math.max(5, 100 - (npc.stats.health ?? 90)),
          socialBelonging: rng.nextInt(25, 65),
          masteryGrowth: rng.nextInt(35, 75)
        },
        goals: [],
        activePlans: [],
        commitments: [],
        currentPlanActionId: 'nact_c_rest_recovery',
        reservedWealth: 0,
        lastEvaluatedMonth: -1,
        nextRelevantEvaluationMonth: state.tick,
        structuredMemories: [],
        allocation: UniversalActionSystem.createFreshAllocation(),
        decisionHistory: [],
        initiativeCooldownByArchetype: {}
      };

      e2.npcCognitionById[npc.id] = profile;

      // Initialize Phase 11.1 Personality 2.0, Values 16, Needs 12, Emotions 10, Interests
      ensureNpcPersonalityAndEmotion(npc, profile, state, e2);

      // Seed hierarchical goals from 72 Life Aspirations + initial GOAP plan
      this.seedInitialGoals(profile, npc, state);

      // Seed direct self-knowledge (never leaks private data of other characters)
      this.recordKnowledge(e2, {
        ownerId: npc.id,
        subjectId: npc.id,
        factType: 'SELF_LOCATION',
        knownValue: resolvedLocationId,
        sourceId: npc.id,
        sourceType: 'DIRECT_EXPERIENCE',
        worldMonth: state.tick,
        confidence: 1,
        verificationStatus: 'VERIFIED',
        visibilityScope: 'PRIVATE'
      });
    } else {
      // Preserve identity, plans, goals & history while safely upgrading Phase 11 -> 11.1 fields
      profile.lodTier = this.computeLodTier(npc);
      if (npc.location) {
        profile.locationId = resolvedLocationId;
      }
      ensureNpcPersonalityAndEmotion(npc, profile, state, e2);
      if (npc.alive) {
        if (!profile.goals.some((g) => g.status === 'ACTIVE')) {
          this.seedInitialGoals(profile, npc, state);
        }
        const activeGoal = profile.goals.find((g) => g.status === 'ACTIVE');
        const hasActivePlan = profile.activePlans?.some((p) => p.status === 'ACTIVE');
        if (activeGoal && !hasActivePlan) {
          this.buildPlanForGoal(npc, profile, activeGoal, state);
        }
      }
    }

    return profile;
  }

  public static computeLodTier(npc: NPCEntity): NpcCognitionProfile['lodTier'] {
    if (!npc.alive) return 'ARCHIVED';
    if (
      npc.tier === 1 ||
      npc.knownToPlayer ||
      npc.inParty ||
      npc.role === 'parent' ||
      npc.role === 'spouse' ||
      npc.role === 'child'
    ) {
      return 'DETAILED';
    }
    if (npc.tier === 2) return 'STANDARD';
    return 'DORMANT';
  }

  private static resolveLocationIdByName(e2: Engine2RuntimeState, cityName: string): string {
    const locations = Object.values(e2.multiScaleWorld.locationsById);
    const exact = locations.find((l) => l.nameTh === cityName || l.locationId === cityName);
    if (exact) return exact.locationId;
    const settlement = locations.find((l) => l.scale === 'SETTLEMENT');
    return settlement ? settlement.locationId : 'loc_capital';
  }

  /**
   * Selects authentic hierarchical goals from LIFE_ASPIRATIONS_72 using Personal Values 16,
   * age stage, world rules (pre-12 protection, First Gate, awakened vs civilian), and builds
   * a bounded GOAP plan from PLANNING_STRATEGIES_60.
   */
  public static seedInitialGoals(
    profile: NpcCognitionProfile,
    npc: NPCEntity,
    state: GameState
  ): void {
    const worldMonth = state.tick;
    const world = state.character.world;
    const pv = profile.personalValues16;

    // Select best eligible aspiration for current life stage
    const eligible = LIFE_ASPIRATIONS_72.filter((asp) => {
      if (asp.worldScope !== 'common' && asp.worldScope !== world) return false;
      if (npc.ageMonths < asp.eligibility.minAgeMonths) return false;
      if (asp.eligibility.maxAgeMonths !== undefined && npc.ageMonths > asp.eligibility.maxAgeMonths) return false;
      if (asp.eligibility.requiresAwakened && !npc.awakened) return false;
      if (asp.eligibility.requiresFirstGateOpened && !state.world.firstGateOpened) return false;
      if (asp.eligibility.minInt !== undefined && (npc.stats.int || 0) < asp.eligibility.minInt) return false;
      if (asp.eligibility.minPower !== undefined && (npc.stats.power || 0) < asp.eligibility.minPower) return false;
      if (profile.goals.some((g) => g.aspirationId === asp.id && (g.status === 'ACTIVE' || g.status === 'COMPLETED'))) {
        return false;
      }
      return true;
    });

    if (eligible.length === 0) {
      const isAdult = npc.ageMonths >= 180;
      const isElder = npc.ageMonths >= 600;
      const fallbackGoal: NpcGoalRecord = {
        goalId: `goal_${npc.id}_stage_${worldMonth}`,
        ownerId: npc.id,
        horizon: isAdult ? 'LONG_TERM' : 'SHORT_TERM',
        category: isElder ? 'mentorship' : isAdult ? 'career' : npc.ageMonths >= 60 ? 'education' : 'survival',
        titleTh: isElder
          ? 'ถ่ายทอดภูมิปัญญาและดูแลความสงบสุขของคนรุ่นหลัง'
          : isAdult
          ? 'รักษาความมั่นคงในสายอาชีพและพัฒนาความเชี่ยวชาญอย่างต่อเนื่อง'
          : npc.ageMonths >= 60
          ? 'เรียนรู้และพัฒนาพื้นฐานการเรียนตามวัย'
          : 'เติบโตและพัฒนาสุขภาพในวัยเยาว์',
        priority: 72,
        motivation: isAdult ? 'สืบสานผลงานและดูแลความมั่นคงของชีวิต' : 'เติบโตอย่างแข็งแรงตามช่วงวัย',
        requirements: { minAgeMonths: 0 },
        progress: 10,
        dependencies: [],
        currentPlan: isElder
          ? 'nact_c_mentor_junior'
          : isAdult
          ? 'nact_c_steady_job'
          : npc.ageMonths >= 60
          ? 'nact_c_basic_study'
          : 'nact_c_rest_recovery',
        status: 'ACTIVE',
        createdMonth: worldMonth,
        disclosedToPlayer: npc.knownToPlayer
      };
      profile.goals.push(fallbackGoal);
      this.buildPlanForGoal(npc, profile, fallbackGoal, state);
      return;
    }

    // Score aspirations by Personal Values 16 alignment + deterministic tie-break
    const scored = eligible.map((asp) => {
      let score = 20;
      if (pv) {
        for (const [vk, weight] of Object.entries(asp.valueWeights)) {
          const valScore = (pv as unknown as Record<string, number>)[vk] ?? 50;
          score += (valScore / 100) * (weight || 0);
        }
      }
      if (asp.worldScope === world) score += 8;
      // Non-awakened adult civilians strongly value practical civilian careers/family/research
      if (!npc.awakened && (asp.category === 'career' || asp.category === 'family' || asp.category === 'research' || asp.category === 'craft')) {
        score += 10;
      }
      // Slight deterministic tie-breaker per NPC+aspiration
      let tie = 0;
      const key = `${npc.id}:${asp.id}`;
      for (let i = 0; i < key.length; i++) tie = (tie * 31 + key.charCodeAt(i)) % 97;
      score += tie / 25;
      return { asp, score };
    });

    scored.sort((a, b) => b.score - a.score);
    const primaryAsp: LifeAspirationDef = scored[0].asp;
    const primaryGoal: NpcGoalRecord = {
      goalId: `goal_${npc.id}_${primaryAsp.id}_${worldMonth}`,
      ownerId: npc.id,
      aspirationId: primaryAsp.id,
      horizon: npc.ageMonths < 180 ? 'SHORT_TERM' : 'MEDIUM_TERM',
      category: primaryAsp.category,
      titleTh: primaryAsp.titleTh,
      priority: clamp(Math.round(62 + scored[0].score * 0.4), 50, 96),
      motivation: primaryAsp.motivationTh,
      requirements: {
        minAgeMonths: primaryAsp.eligibility.minAgeMonths,
        minWealth: primaryAsp.requiredResources.money,
        minInt: primaryAsp.eligibility.minInt,
        minPower: primaryAsp.eligibility.minPower,
        requiresAwakened: primaryAsp.eligibility.requiresAwakened
      },
      progress: 10,
      dependencies: [],
      currentPlan: primaryAsp.actionPaths[0] || 'nact_c_steady_job',
      status: 'ACTIVE',
      createdMonth: worldMonth,
      disclosedToPlayer: npc.knownToPlayer && (npc.affection ?? 0) >= 35
    };
    profile.goals.push(primaryGoal);
    this.buildPlanForGoal(npc, profile, primaryGoal, state);

    // Optional lifetime aspiration if none exists yet and NPC >= 12y
    if (npc.ageMonths >= 144 && !profile.goals.some((g) => g.horizon === 'LIFE_GOAL' && g.status === 'ACTIVE') && scored.length > 1) {
      const lifeAsp = scored.find((s) => s.asp.id !== primaryAsp.id && s.asp.category !== primaryAsp.category)?.asp || scored[1].asp;
      profile.goals.push({
        goalId: `goal_${npc.id}_life_${lifeAsp.id}_${worldMonth}`,
        ownerId: npc.id,
        aspirationId: lifeAsp.id,
        horizon: 'LIFE_GOAL',
        category: lifeAsp.category,
        titleTh: lifeAsp.titleTh,
        priority: 65,
        motivation: lifeAsp.motivationTh,
        requirements: {
          minAgeMonths: lifeAsp.eligibility.minAgeMonths,
          minWealth: lifeAsp.requiredResources.money
        },
        progress: 0,
        dependencies: [],
        currentPlan: lifeAsp.actionPaths[0] || 'nact_c_steady_job',
        status: 'ACTIVE',
        createdMonth: worldMonth,
        disclosedToPlayer: false
      });
    }
  }

  /**
   * Bounded Goal-Oriented Action Planning (GOAP, Section 14).
   * Selects a matching strategy from PLANNING_STRATEGIES_60 whose steps exist in UniversalActionSystem.
   */
  public static buildPlanForGoal(
    npc: NPCEntity,
    profile: NpcCognitionProfile,
    goal: NpcGoalRecord,
    state: GameState
  ): NpcActionPlanRecord {
    if (!profile.activePlans) profile.activePlans = [];
    const world = state.character.world;

    const matchingStrategies = PLANNING_STRATEGIES_60.filter(
      (s) =>
        (s.worldScope === 'common' || s.worldScope === world) &&
        s.goalCategories.includes(goal.category)
    );

    const chosenStrat: PlanningStrategyDef | undefined =
      matchingStrategies.find((s) => s.worldScope === world) || matchingStrategies[0];

    const steps = chosenStrat
      ? [...chosenStrat.actionSteps]
      : [goal.currentPlan || (npc.ageMonths >= 180 ? 'nact_c_steady_job' : 'nact_c_basic_study')];

    const validSteps = steps.filter((id) => Boolean(UniversalActionSystem.getActionDefinition(id)));
    const finalSteps = validSteps.length > 0 ? validSteps : ['nact_c_rest_recovery'];
    const traits = getEffectiveTraits14(profile);

    const plan: NpcActionPlanRecord = {
      planId: `plan_${npc.id}_${goal.goalId}_${state.tick}`,
      ownerId: npc.id,
      goalId: goal.goalId,
      strategyId: chosenStrat?.id || 'strat_c_01',
      actionSteps: finalSteps,
      currentStep: 0,
      preconditions: goal.requirements.requiresAwakened ? ['REQUIRES_AWAKENED'] : [],
      requiredResources: {
        money: chosenStrat?.requiredMoney ?? goal.requirements.minWealth ?? 0,
        minInt: goal.requirements.minInt,
        minPower: goal.requirements.minPower
      },
      expectedDuration: chosenStrat?.expectedDurationMonths ?? 8,
      progress: 0,
      status: 'ACTIVE',
      commitmentStrength: clamp(Math.round(55 + traits.discipline * 0.35), 45, 92),
      createdWorldMonth: state.tick,
      lastEvaluatedMonth: state.tick
    };

    // Bounded max 2 active plans per NPC (Section 14)
    for (const old of profile.activePlans) {
      if (old.goalId === goal.goalId && old.status === 'ACTIVE') {
        old.status = 'REPLANNED';
      }
    }
    profile.activePlans.unshift(plan);
    if (profile.activePlans.length > 4) profile.activePlans.length = 4;

    goal.currentPlanId = plan.planId;
    goal.currentPlan = finalSteps[0];
    profile.currentPlanActionId = finalSteps[0];
    return plan;
  }

  public static recordKnowledge(
    e2: Engine2RuntimeState,
    params: {
      ownerId: string;
      subjectId: string;
      factType: string;
      knownValue: string | number | boolean;
      sourceId: string;
      sourceType: KnowledgeSourceType;
      worldMonth: number;
      confidence: number;
      verificationStatus: KnowledgeRecord['verificationStatus'];
      visibilityScope: KnowledgeRecord['visibilityScope'];
    }
  ): KnowledgeRecord {
    if (!e2.knowledgeByOwnerId[params.ownerId]) {
      e2.knowledgeByOwnerId[params.ownerId] = [];
    }
    const list = e2.knowledgeByOwnerId[params.ownerId];
    const existing = list.find(
      (k) => k.subjectId === params.subjectId && k.factType === params.factType
    );
    if (existing) {
      existing.knownValue = params.knownValue;
      existing.sourceId = params.sourceId;
      existing.sourceType = params.sourceType;
      existing.acquiredWorldMonth = params.worldMonth;
      existing.confidence = params.confidence;
      existing.verificationStatus = params.verificationStatus;
      return existing;
    }

    const rec: KnowledgeRecord = {
      recordId: `know_${params.ownerId}_${params.worldMonth}_${list.length + 1}`,
      ownerId: params.ownerId,
      subjectId: params.subjectId,
      factType: params.factType,
      knownValue: params.knownValue,
      sourceId: params.sourceId,
      sourceType: params.sourceType,
      acquiredWorldMonth: params.worldMonth,
      confidence: params.confidence,
      verificationStatus: params.verificationStatus,
      visibilityScope: params.visibilityScope
    };
    list.push(rec);
    if (list.length > 40) {
      list.splice(0, list.length - 40);
    }
    return rec;
  }

  public static recordBelief(
    e2: Engine2RuntimeState,
    params: Omit<BeliefRecord, 'beliefId'>
  ): BeliefRecord {
    if (!e2.beliefsByOwnerId[params.ownerId]) {
      e2.beliefsByOwnerId[params.ownerId] = [];
    }
    const list = e2.beliefsByOwnerId[params.ownerId];
    const existing = list.find(
      (b) => b.subjectId === params.subjectId && b.claimType === params.claimType
    );
    if (existing) {
      existing.believedValue = params.believedValue;
      existing.confidence = params.confidence;
      existing.isRumor = params.isRumor;
      existing.updatedWorldMonth = params.updatedWorldMonth;
      return existing;
    }
    const belief: BeliefRecord = {
      beliefId: `bel_${params.ownerId}_${params.updatedWorldMonth}_${list.length + 1}`,
      ...params
    };
    list.push(belief);
    if (list.length > 25) list.splice(0, list.length - 25);
    return belief;
  }

  public static hasVerifiedKnowledge(
    e2: Engine2RuntimeState,
    ownerId: string,
    subjectId: string,
    factType: string
  ): boolean {
    const list = e2.knowledgeByOwnerId[ownerId] || [];
    return list.some(
      (k) =>
        k.subjectId === subjectId &&
        k.factType === factType &&
        k.verificationStatus === 'VERIFIED'
    );
  }

  public static addStructuredMemory(
    profile: NpcCognitionProfile,
    params: {
      memoryType: StructuredMemoryType;
      originRecordId: string;
      actorIds: string[];
      worldMonth: number;
      context: string;
      actualOutcome: string;
      importance: number;
      emotionalAssociation?: NpcStructuredMemory['emotionalAssociation'];
      relevanceTags?: string[];
    }
  ): NpcStructuredMemory {
    const mem: NpcStructuredMemory = {
      memoryId: `mem_${profile.npcId}_${params.worldMonth}_${profile.structuredMemories.length + 1}`,
      ...params,
      lastRecalledMonth: params.worldMonth
    };
    profile.structuredMemories.unshift(mem);
    if (profile.structuredMemories.length > 30) {
      profile.structuredMemories.length = 30;
    }
    return mem;
  }

  /**
   * Monthly cognitive tick across bounded LOD batches with:
   * - Personality 2.0, Values 16, Needs 12, Emotions 10 (with decay), Interests
   * - Normalized Multi-Factor Utility Scoring + Decision Stability / Switching Cost
   * - Bounded GOAP + Material-Change Replanning + Experience Learning
   * - Sparse NPC-to-NPC Social Graph + Meaningful Initiatives + Personal Stories 2.0
   */
  public static simulateMonthlyCognition(
    state: GameState,
    e2: Engine2RuntimeState,
    rng: SeededRNG,
    budgetManager: SimulationBudgetManager
  ): { evaluatedCount: number; replannedCount: number; completedGoalsCount: number } {
    const cfg: SimulationBudgetConfig = budgetManager.getConfig();
    UniversalActionSystem.resetMonthlyReservations();

    const livingDetailed: NPCEntity[] = [];
    const livingStandard: NPCEntity[] = [];

    for (let i = 0; i < state.npcs.length; i++) {
      const npc = state.npcs[i];
      if (!npc.alive) {
        const existing = e2.npcCognitionById[npc.id];
        if (existing && existing.lodTier !== 'ARCHIVED') {
          NpcSocialAndInitiativeEngine.resolveNpcDeathAndLegacy(state, e2, npc);
        }
        continue;
      }
      // Enforce Age 12 Protection for all NPCs (Section 24, TEST 17)
      if (npc.ageMonths < 144 && npc.awakened) {
        npc.awakened = false;
      }
      const tier = this.computeLodTier(npc);
      if (tier === 'DETAILED') livingDetailed.push(npc);
      else if (tier === 'STANDARD') livingStandard.push(npc);
    }

    const detailedIndices = budgetManager.selectNpcBatchIndices(
      livingDetailed.length,
      cfg.maxDetailedNpcsPerTick,
      state.tick
    );
    const standardIndices = budgetManager.selectNpcBatchIndices(
      livingStandard.length,
      cfg.maxStandardNpcsPerTick,
      state.tick
    );

    const batch: NPCEntity[] = [
      ...detailedIndices.map((i) => livingDetailed[i]),
      ...standardIndices.map((i) => livingStandard[i])
    ];

    let evaluatedCount = 0;
    let replannedCount = 0;
    let completedGoalsCount = 0;

    const marketCostBySettlement: Record<string, number> = {};
    for (const [sid, m] of Object.entries(e2.multiScaleWorld.marketsBySettlementId)) {
      marketCostBySettlement[sid] = m.householdCostIndex;
    }

    for (const npc of batch) {
      if (!npc.alive) continue;
      const profile = this.ensureProfile(e2, npc, state, rng);
      profile.allocation = UniversalActionSystem.createFreshAllocation();

      // Pre-allocate active commitment monthly capacity cost so commitments constrain decisions (Section 30)
      const activeCommitments = profile.commitments.filter((c) => !c.status || c.status === 'ACTIVE');
      for (const comm of activeCommitments) {
        if (comm.dueMonth !== undefined && state.tick >= comm.dueMonth) {
          comm.status = 'FULFILLED';
          continue;
        }
        // Cap reserved commitment cost to avoid starving basic survival
        const capCost = Math.min(20, comm.monthlyCapacityCost);
        UniversalActionSystem.allocateCapacity(profile.allocation, 'manage_org', capCost);
      }

      // 1. PERCEIVE & DECAY EMOTIONS & EVOLVE INTERESTS
      const localCostIndex = marketCostBySettlement[profile.locationId] ?? 1.0;
      decayEmotionsMonthly(profile, state.tick);
      evolveInterestsForLifeStage(npc, profile, state, e2, rng);
      profile.lifestyle = deriveLifestyle(npc, profile);

      this.recordKnowledge(e2, {
        ownerId: npc.id,
        subjectId: profile.locationId,
        factType: 'LOCAL_COST_INDEX',
        knownValue: Number(localCostIndex.toFixed(2)),
        sourceId: profile.locationId,
        sourceType: 'OBSERVATION',
        worldMonth: state.tick,
        confidence: 0.9,
        verificationStatus: 'VERIFIED',
        visibilityScope: 'SETTLEMENT'
      });

      // 2. EVALUATE 12 DYNAMIC NEEDS & HIERARCHICAL GOALS
      profile.needs12 = computeNeeds12(npc, profile, state);
      let activeGoal = profile.goals.find((g) => g.status === 'ACTIVE');
      if (!activeGoal) {
        this.seedInitialGoals(profile, npc, state);
        activeGoal = profile.goals.find((g) => g.status === 'ACTIVE');
      }

      // Ensure active GOAP plan exists for activeGoal
      let activePlan = profile.activePlans?.find((p) => p.goalId === activeGoal?.goalId && p.status === 'ACTIVE');
      if (activeGoal && !activePlan) {
        activePlan = this.buildPlanForGoal(npc, profile, activeGoal, state);
      }

      // 3. MATERIAL CHANGE DETECTION & STABILITY-PRESERVING REPLANNING (Section 16, TEST 09 & 10)
      const plannedActionId =
        activePlan?.actionSteps[activePlan.currentStep] ||
        activeGoal?.currentPlan ||
        profile.currentPlanActionId;

      let replanned = false;
      let replanReason: string | undefined;

      const healthEmergency = (npc.stats.health ?? 85) < 55;
      const plannedDef = UniversalActionSystem.getActionDefinition(plannedActionId);
      const plannedCheck = plannedDef
        ? UniversalActionSystem.checkNpcActionFeasibility(
            npc,
            plannedDef,
            state,
            profile.allocation,
            profile.reservedWealth
          )
        : { feasible: false, reason: 'UNKNOWN_ACTION' };

      const dueForScheduledEval =
        (profile.nextRelevantEvaluationMonth ?? 0) <= state.tick ||
        profile.lastEvaluatedMonth < 0;

      if (!plannedCheck.feasible) {
        replanned = true;
        replanReason = plannedCheck.reason || 'PLAN_INFEASIBLE';
        replannedCount += 1;
        if (activePlan) {
          const strat = PLANNING_STRATEGIES_60.find((s) => s.id === activePlan!.strategyId);
          const fallbackId =
            plannedCheck.reason === 'INSUFFICIENT_WEALTH' && npc.ageMonths >= 180
              ? 'nact_c_steady_job'
              : strat?.fallbackSteps[0] || 'nact_c_rest_recovery';
          activePlan.replanReason = replanReason;
          activePlan.lastEvaluatedMonth = state.tick;
          activePlan.actionSteps[activePlan.currentStep] = fallbackId;
        }
        if (activeGoal) {
          activeGoal.currentPlan =
            plannedCheck.reason === 'INSUFFICIENT_WEALTH' && npc.ageMonths >= 180
              ? 'nact_c_steady_job'
              : 'nact_c_rest_recovery';
        }
      } else if (healthEmergency && plannedDef?.category !== 'recover') {
        replanned = true;
        replanReason = 'HEALTH_EMERGENCY';
        replannedCount += 1;
      }

      // 4. EVALUATE BOUNDED CANDIDATES VIA NORMALIZED MULTI-FACTOR UTILITY AI
      const decision = this.evaluateSingleNpcDecision(
        npc,
        profile,
        state,
        e2,
        localCostIndex,
        cfg.maxNpcCandidatesPerAgent,
        dueForScheduledEval || replanned
      );

      const chosenDef =
        UniversalActionSystem.getActionDefinition(decision.selectedActionId) ||
        UniversalActionSystem.getActionDefinition('nact_c_rest_recovery') ||
        UniversalActionSystem.getActionDefinition('act_recover')!;

      let travelDestId: string | undefined;
      if (chosenDef.category === 'travel') {
        const locNode = e2.multiScaleWorld.locationsById[profile.locationId];
        if (locNode && locNode.connectedLocationIds.length > 0) {
          travelDestId = rng.pick(locNode.connectedLocationIds);
        }
      }

      // 5. ACT THROUGH UNIVERSAL ACTION SYSTEM
      const execRes = UniversalActionSystem.executeNpcAction(
        npc,
        chosenDef,
        state,
        e2,
        profile.allocation,
        travelDestId
      );

      // 6. OBSERVE, LEARN, UPDATE PLAN STEP & GOAL PROGRESS
      profile.currentPlanActionId = chosenDef.id;
      profile.lastEvaluatedMonth = state.tick;
      // Schedule next periodic reevaluation (reduces CPU churn & prevents monthly flapping)
      const evalInterval = profile.lodTier === 'DETAILED' ? 3 : 6;
      if (dueForScheduledEval || replanned) {
        profile.nextRelevantEvaluationMonth = state.tick + evalInterval;
      }

      profile.lastDecisionTrace = {
        worldMonth: state.tick,
        selectedActionId: chosenDef.id,
        utilityScore: Number(Math.max(0, decision.utilityScore).toFixed(2)),
        candidateCount: decision.candidateActions.length,
        candidateActions: decision.candidateActions.slice(0, 6),
        rejectedActions: decision.rejectedActions.slice(0, 6),
        replanned,
        replanReason,
        reason: execRes.executed ? execRes.outcomeSummary : 'FALLBACK_IDLE',
        originRecordIds: execRes.causalRecordId ? [execRes.causalRecordId] : []
      };

      // Experience-based bounded learning (TEST 15)
      NpcSocialAndInitiativeEngine.recordExperienceLearning(
        npc,
        profile,
        state.tick,
        chosenDef.id,
        chosenDef.category,
        execRes.executed ? 'SUCCESS' : 'FAILED',
        execRes.executed ? chosenDef.labelTh : execRes.outcomeSummary
      );

      if (execRes.executed && activeGoal) {
        const matchesGoal = this.doesActionAdvanceGoal(activeGoal, chosenDef, activePlan);
        if (matchesGoal) {
          const stepGain = profile.lodTier === 'DETAILED' ? 9 : 7;
          activeGoal.progress = Math.min(100, activeGoal.progress + stepGain);

          // Advance GOAP plan step sequentially
          if (activePlan) {
            activePlan.progress = activeGoal.progress;
            if (activePlan.currentStep + 1 < activePlan.actionSteps.length && activeGoal.progress >= (activePlan.currentStep + 1) * 34) {
              activePlan.currentStep += 1;
              activeGoal.currentPlan = activePlan.actionSteps[activePlan.currentStep];
            }
          }

          if (activeGoal.progress >= 100) {
            activeGoal.status = 'COMPLETED';
            activeGoal.resolutionReason = `บรรลุเป้าหมายเมื่อเดือนโลกที่ ${state.tick}`;
            if (activePlan) activePlan.status = 'COMPLETED';
            completedGoalsCount += 1;

            const originId = execRes.causalRecordId || `goal_${activeGoal.goalId}_${state.tick}`;
            NpcSocialAndInitiativeEngine.recordStructuredMemory(state, e2, npc, profile, {
              memoryType: 'ACHIEVEMENT',
              originRecordId: originId,
              actorIds: [npc.id],
              context: activeGoal.titleTh,
              actualOutcome: activeGoal.resolutionReason,
              importance: 8,
              emotionalAssociation: 'pride',
              relevanceTags: ['goal', activeGoal.category, chosenDef.category]
            });

            // Appraisal & gradual bounded personality development on real goal achievement
            appraiseEventEmotion(npc, profile, {
              worldMonth: state.tick,
              originRecordId: originId,
              eventPolarity: 'ACHIEVEMENT',
              magnitude: 16,
              reasonTh: `บรรลุเป้าหมาย "${activeGoal.titleTh}"`
            });
            applyPersonalityDevelopment(
              npc,
              profile,
              activeGoal.category === 'research' || activeGoal.category === 'education' ? 'curiosity' : 'discipline',
              1,
              state.tick,
              originId,
              `เติบโตจากการบรรลุเป้าหมาย "${activeGoal.titleTh}"`
            );

            DomainEventBus.publish(e2.eventBus, {
              eventType: 'NpcGoalCompleted',
              causalOriginId: originId,
              worldMonth: state.tick,
              affectedEntityIds: [npc.id],
              payload: { goalId: activeGoal.goalId, category: activeGoal.category, titleTh: activeGoal.titleTh }
            });

            // Keep save size O(1) across 100+ year runs: retain all ACTIVE goals + last 12 completed/abandoned
            if (profile.goals.length > 16) {
              const activeGs = profile.goals.filter((g) => g.status === 'ACTIVE');
              const doneGs = profile.goals.filter((g) => g.status !== 'ACTIVE').slice(-12);
              profile.goals = [...doneGs, ...activeGs];
            }
            if (profile.activePlans && profile.activePlans.length > 8) {
              const activePs = profile.activePlans.filter((p) => p.status === 'ACTIVE');
              const donePs = profile.activePlans.filter((p) => p.status !== 'ACTIVE').slice(-4);
              profile.activePlans = [...donePs, ...activePs];
            }
          }
        }
      } else if (!execRes.executed) {
        appraiseEventEmotion(npc, profile, {
          worldMonth: state.tick,
          originRecordId: `fail_${npc.id}_${state.tick}`,
          eventPolarity: 'FAILURE',
          magnitude: 7,
          reasonTh: `ไม่สามารถดำเนินการ ${chosenDef.labelTh} (${execRes.outcomeSummary})`
        });
      }

      // Phase 11.3 Section 36: Society-aware autonomous NPC decisions (scholarships, education, bounded migration)
      if (e2.livingSociety && npc.ageMonths >= 156) {
        const soc = e2.livingSociety;
        const regId = LivingSocietyEngine2.resolveRegionIdForCityName(e2, npc.location || profile.locationId);
        const { identity } = LivingSocietyEngine2.ensureActorSocietyProfile(
          state,
          e2,
          soc,
          npc.id,
          false,
          regId
        );
        const curReg = soc.regionalProfilesById[regId];
        // 1. Ambitious / curious NPC applies for an open scholarship they qualify for
        if (
          curReg &&
          ((profile.values?.curiosity ?? 50) >= 60 || (profile.values?.ambition ?? 50) >= 62) &&
          (npc.stats.int || 25) >= 24 &&
          rng.chance(0.05)
        ) {
          const openSch = Object.values(soc.scholarshipsById).find(
            (s) =>
              s.status === 'OPEN' &&
              s.availablePlaces > 0 &&
              !s.applicantIds.includes(npc.id) &&
              npc.ageMonths >= s.eligibility.minAgeMonths &&
              npc.ageMonths <= s.eligibility.maxAgeMonths &&
              (npc.stats.int || 25) >= s.eligibility.minInt
          );
          if (openSch) {
            LivingSocietyEngine2.applyForScholarship(state, e2, npc.id, openSch.scholarshipId);
          }
        }
        // 2. Bounded personal-value & education-opportunity migration (NEVER migrates everyone to 1 city!)
        const activeNpcMigrations = Object.values(soc.migrationsById).filter(
          (m) => !m.isCohortMigration && m.status === 'IN_TRANSIT'
        ).length;
        if (
          activeNpcMigrations < 3 &&
          curReg &&
          npc.ageMonths >= 204 &&
          (npc.stats?.wealth || 0) >= 180 &&
          identity.personalValueWeights.autonomy >= 55 &&
          identity.personalValueWeights.familyLoyalty <= 65 &&
          rng.chance(0.015)
        ) {
          const locNode = e2.multiScaleWorld.locationsById[regId];
          const connected = locNode?.connectedLocationIds || [];
          const betterRegId = connected.find((cid) => {
            const targetReg = soc.regionalProfilesById[cid];
            if (!targetReg) return false;
            return (
              targetReg.educationAccess > curReg.educationAccess + 8 ||
              targetReg.infrastructureAccess > curReg.infrastructureAccess + 10
            );
          });
          if (betterRegId) {
            LivingSocietyEngine2.relocateActorToRegion(
              state,
              e2,
              npc.id,
              betterRegId,
              curReg.educationAccess < 50 ? 'EDUCATION_OPPORTUNITY' : 'CAREER_OPPORTUNITY'
            );
          }
        }
      }

      evaluatedCount += 1;
    }

    // 7. SPARSE NPC-TO-NPC SOCIAL INTELLIGENCE, INITIATIVES & PERSONAL STORIES 2.0
    if (batch.length > 0) {
      NpcSocialAndInitiativeEngine.advanceNpcToNpcSocialGraph(state, e2, batch, rng);
      NpcSocialAndInitiativeEngine.generateMeaningfulNpcInitiatives(state, e2, livingDetailed);
      NpcSocialAndInitiativeEngine.advanceNpcPersonalStories2(state, e2, batch, rng);
    }

    return { evaluatedCount, replannedCount, completedGoalsCount };
  }

  /**
   * Normalized Multi-Factor Utility Evaluation for a single NPC (Sections 15 & 16).
   * Reusable in both monthly simulation and direct counterfactual/unit tests.
   */
  public static evaluateSingleNpcDecision(
    npc: NPCEntity,
    profile: NpcCognitionProfile,
    state: GameState,
    e2: Engine2RuntimeState,
    localCostIndex = 1.0,
    maxCandidates = 8,
    allowSwitchEvaluation = true
  ): {
    selectedActionId: string;
    utilityScore: number;
    candidateActions: Array<{ actionId: string; utility: number; breakdown: Record<string, number> }>;
    rejectedActions: Array<{ actionId: string; reason: string }>;
  } {
    ensureNpcPersonalityAndEmotion(npc, profile, state, e2);
    const activeGoal = profile.goals.find((g) => g.status === 'ACTIVE');
    const activePlan = profile.activePlans?.find((p) => p.goalId === activeGoal?.goalId && p.status === 'ACTIVE');
    const currentStepActionId =
      activePlan?.actionSteps[activePlan.currentStep] ||
      activeGoal?.currentPlan ||
      profile.currentPlanActionId;

    // Fast path: if NOT due for periodic re-evaluation and current plan step is feasible & health is fine -> keep plan!
    if (!allowSwitchEvaluation && (npc.stats.health ?? 85) >= 60) {
      const curDef = UniversalActionSystem.getActionDefinition(currentStepActionId);
      if (curDef) {
        const curCheck = UniversalActionSystem.checkNpcActionFeasibility(
          npc,
          curDef,
          state,
          profile.allocation,
          profile.reservedWealth
        );
        if (curCheck.feasible) {
          const scored = this.scoreCandidateUtilityNormalized(
            curDef,
            npc,
            profile,
            activeGoal,
            currentStepActionId,
            localCostIndex,
            state.tick
          );
          return {
            selectedActionId: curDef.id,
            utilityScore: scored.total,
            candidateActions: [{ actionId: curDef.id, utility: scored.total, breakdown: scored.breakdown }],
            rejectedActions: []
          };
        }
      }
    }

    const rawCandidateIds = this.buildBoundedCandidateActions(
      npc,
      profile,
      activeGoal,
      currentStepActionId,
      state,
      maxCandidates
    );

    const candidateActions: Array<{ actionId: string; utility: number; breakdown: Record<string, number> }> = [];
    const rejectedActions: Array<{ actionId: string; reason: string }> = [];

    for (const actionId of rawCandidateIds) {
      const def = UniversalActionSystem.getActionDefinition(actionId);
      if (!def) {
        rejectedActions.push({ actionId, reason: 'UNDEFINED_ACTION' });
        continue;
      }
      // Hard requirements checked BEFORE utility scoring (Section 15)
      const check = UniversalActionSystem.checkNpcActionFeasibility(
        npc,
        def,
        state,
        profile.allocation,
        profile.reservedWealth
      );
      if (!check.feasible) {
        rejectedActions.push({ actionId, reason: check.reason || 'INFEASIBLE' });
        continue;
      }
      const scored = this.scoreCandidateUtilityNormalized(
        def,
        npc,
        profile,
        activeGoal,
        currentStepActionId,
        localCostIndex,
        state.tick
      );
      candidateActions.push({
        actionId: def.id,
        utility: Number(scored.total.toFixed(2)),
        breakdown: scored.breakdown
      });
    }

    candidateActions.sort((a, b) => b.utility - a.utility);
    const winner = candidateActions[0];

    return {
      selectedActionId: winner ? winner.actionId : 'nact_c_rest_recovery',
      utilityScore: winner ? winner.utility : 10,
      candidateActions,
      rejectedActions
    };
  }

  private static buildBoundedCandidateActions(
    npc: NPCEntity,
    profile: NpcCognitionProfile,
    activeGoal: NpcGoalRecord | undefined,
    currentStepActionId: string,
    state: GameState,
    maxCandidates: number
  ): string[] {
    const world = state.character.world;
    const ids = new Set<string>(['nact_c_rest_recovery']);
    if (currentStepActionId) ids.add(currentStepActionId);
    if (activeGoal?.currentPlan) ids.add(activeGoal.currentPlan);

    // Add aspiration paths for activeGoal
    if (activeGoal?.aspirationId) {
      const asp = LIFE_ASPIRATIONS_72.find((a) => a.id === activeGoal.aspirationId);
      if (asp) {
        for (const p of asp.actionPaths.slice(0, 2)) ids.add(p);
      }
    }

    // Life-stage & world-appropriate bounded candidates
    if (npc.ageMonths < 144) {
      ids.add('nact_c_basic_study');
      ids.add('nact_c_make_friends');
      ids.add('nact_c_hobby_leisure');
      if (npc.ageMonths >= 72) ids.add('nact_c_physical_conditioning');
    } else if (npc.ageMonths < 180) {
      ids.add('nact_c_academy_prep');
      ids.add('nact_c_part_time_work');
      ids.add(world === 'isekai' ? 'nact_i_mana_theory' : 'nact_h_stem_study');
      ids.add('nact_c_physical_conditioning');
    } else {
      ids.add(world === 'isekai' ? 'nact_i_guild_clerk' : 'nact_h_corporate_work');
      ids.add('nact_c_steady_job');
      ids.add('nact_c_household_budget');
      if ((npc.stats.int || 0) >= 26) {
        ids.add(world === 'isekai' ? 'nact_i_arcane_research' : 'nact_h_gate_sensor_rnd');
        ids.add('nact_c_independent_research');
      }
      if ((npc.stats.wealth || 0) >= 90) {
        ids.add(world === 'isekai' ? 'nact_i_caravan_trade' : 'nact_h_portfolio_manage');
      }
      if (npc.awakened) {
        ids.add(world === 'isekai' ? 'nact_i_mana_meditation' : 'nact_h_awakened_control');
        if ((npc.stats.int || 0) >= 28 && (npc.stats.power || 0) >= 22) {
          ids.add(world === 'isekai' ? 'nact_i_invent_spell' : 'nact_h_invent_hunter_skill');
        }
      } else {
        ids.add('nact_c_apply_job');
      }
      if (npc.ageMonths >= 240 && (npc.stats.int || 0) >= 24) {
        ids.add('nact_c_mentor_junior');
      }
      if (state.tick % 6 === 0 && (npc.stats.wealth || 0) >= 70) {
        ids.add('nact_c_regional_trip');
      }
    }

    return Array.from(ids).slice(0, Math.max(4, maxCandidates));
  }

  /**
   * Normalized Multi-Factor Utility Scoring (Section 15):
   * Every factor is normalized onto a clear 0..30 or 0..25 scale so no single unit dominates accidentally.
   */
  private static scoreCandidateUtilityNormalized(
    def: UniversalActionDefinition,
    npc: NPCEntity,
    profile: NpcCognitionProfile,
    activeGoal: NpcGoalRecord | undefined,
    currentStepActionId: string,
    localCostIndex: number,
    worldMonth: number
  ): { total: number; breakdown: Record<string, number> } {
    const traits = getEffectiveTraits14(profile);
    const pv = profile.personalValues16;
    const n12 = profile.needs12;

    // 1. Goal Relevance (0..32)
    let goalRelevance = 0;
    if (activeGoal) {
      if (def.id === currentStepActionId || def.id === activeGoal.currentPlan) {
        goalRelevance = 30 * (activeGoal.priority / 100);
      } else if (this.doesActionAdvanceGoal(activeGoal, def)) {
        goalRelevance = 20 * (activeGoal.priority / 100);
      }
    }

    // 2. Personal Value Alignment (0..28) — TEST 03 ensures Personal Values visibly impact utility!
    let valueAlignment = 8;
    if (pv) {
      switch (def.category) {
        case 'study':
        case 'research':
          valueAlignment = (pv.knowledge * 0.6 + pv.innovation * 0.4) * 0.28;
          break;
        case 'work':
          valueAlignment = (pv.security * 0.55 + pv.duty * 0.45) * 0.26;
          break;
        case 'trade':
        case 'business':
          valueAlignment = (pv.wealth * 0.6 + pv.achievement * 0.4) * 0.28;
          break;
        case 'train':
        case 'mission':
          valueAlignment = (pv.adventure * 0.5 + pv.achievement * 0.5) * 0.28;
          break;
        case 'socialize':
          valueAlignment =
            (def.effectHandlerId === 'handler_household'
              ? pv.family * 0.7 + pv.compassion * 0.3
              : pv.community * 0.6 + pv.compassion * 0.4) * 0.28;
          break;
        case 'manage_org':
          valueAlignment = (pv.duty * 0.5 + pv.recognition * 0.5) * 0.26;
          break;
        case 'travel':
          valueAlignment = (pv.adventure * 0.55 + pv.freedom * 0.45) * 0.26;
          break;
        case 'recover':
          valueAlignment = (pv.security * 0.6 + pv.freedom * 0.4) * 0.2;
          break;
      }
    }

    // 3. Current Need (0..26)
    let currentNeed = 6;
    if (n12) {
      if (def.category === 'recover') currentNeed = n12.physicalWellbeing * 0.28;
      else if (def.category === 'work' || def.category === 'trade' || def.category === 'business') {
        currentNeed = clamp(n12.financialStability * 0.26 * localCostIndex, 0, 28);
      } else if (def.category === 'study' || def.category === 'research') {
        currentNeed = ((n12.knowledge + n12.competence) / 2) * 0.24;
      } else if (def.category === 'train' || def.category === 'mission') {
        currentNeed = ((n12.competence + n12.recognition) / 2) * 0.24;
      } else if (def.category === 'socialize') {
        currentNeed =
          (def.effectHandlerId === 'handler_household'
            ? n12.familyResponsibility
            : (n12.belonging + n12.socialConnection) / 2) * 0.25;
      }
    }

    // 4. Personality & Interest Fit / Expected Benefit (0..18)
    let expectedBenefit = 5;
    if (def.category === 'research' || def.category === 'study') {
      expectedBenefit += traits.curiosity * 0.1 + traits.patience * 0.05;
    } else if (def.category === 'train' || def.category === 'mission') {
      expectedBenefit += traits.courage * 0.09 + traits.competitiveness * 0.06;
    } else if (def.category === 'business' || def.category === 'trade') {
      expectedBenefit += traits.ambition * 0.1 + traits.adaptability * 0.05;
    } else if (def.category === 'socialize') {
      expectedBenefit += traits.sociability * 0.09 + traits.compassion * 0.06;
    } else if (def.category === 'work') {
      expectedBenefit += traits.discipline * 0.1;
    }

    // Interest boost
    const hasMatchingInterest = profile.interests?.some(
      (i) => i.status === 'ACTIVE' && i.intensity >= 55 && def.labelTh.includes('วิจัย') && i.interestId === 'int_research'
    );
    if (hasMatchingInterest) expectedBenefit += 5;

    // 5. Relevant Memory & Bounded Learning Bias (-12..+12)
    const learningBias = profile.learningState?.utilityBiasByCategory[def.category] ?? 0;
    const relevantMems = NpcSocialAndInitiativeEngine.retrieveRelevantMemories(profile, worldMonth, {
      actionCategory: def.category,
      goalCategory: activeGoal?.category,
      limit: 3
    });
    const memoryInfluence = relevantMems.some((m) => m.memoryType === 'ACHIEVEMENT') ? 3 : 0;

    // 6. Resource Cost, Perceived Risk (with Family protection!), Time Cost & Switching Cost
    const moneyCost = def.resourceCosts.money || 0;
    const availWealth = Math.max(40, (npc.stats.wealth || 40) - profile.reservedWealth);
    const resourceCost = moneyCost > 0 ? Math.min(20, (moneyCost / availWealth) * 16) : 0;

    const riskCalib = (profile.learningState?.riskCalibrationDelta ?? 0) * 0.3;
    const familyProtectionFactor = pv && pv.family >= 70 && (n12?.familyResponsibility ?? 0) >= 60 ? 1.35 : 1.0;
    const perceivedRisk = def.baseRisk * (traits.caution * 0.32 + riskCalib) * familyProtectionFactor;

    const timeCost = (def.activityCost / 100) * 6;
    const switchingCost =
      currentStepActionId && def.id !== currentStepActionId
        ? 4 + (traits.discipline / 100) * 8 // resists capricious monthly switching (TEST 10)
        : 0;

    // Small deterministic tie-break per (npcId, actionId) so same-archetype NPCs still diverge cleanly
    let hashTie = 0;
    const tieKey = `${npc.id}:${def.id}`;
    for (let i = 0; i < tieKey.length; i++) hashTie = (hashTie * 31 + tieKey.charCodeAt(i)) % 100;
    const individualTieBreak = (hashTie / 100) * 2.5;

    const total = Math.max(
      0,
      goalRelevance +
        valueAlignment +
        currentNeed +
        expectedBenefit +
        learningBias +
        memoryInfluence +
        individualTieBreak -
        resourceCost -
        perceivedRisk -
        timeCost -
        switchingCost
    );

    return {
      total,
      breakdown: {
        goalRelevance: Number(goalRelevance.toFixed(2)),
        valueAlignment: Number(valueAlignment.toFixed(2)),
        currentNeed: Number(currentNeed.toFixed(2)),
        expectedBenefit: Number(expectedBenefit.toFixed(2)),
        learningBias: Number(learningBias.toFixed(2)),
        resourceCost: Number((-resourceCost).toFixed(2)),
        perceivedRisk: Number((-perceivedRisk).toFixed(2)),
        switchingCost: Number((-switchingCost).toFixed(2))
      }
    };
  }

  private static doesActionAdvanceGoal(
    goal: NpcGoalRecord,
    def: UniversalActionDefinition,
    activePlan?: NpcActionPlanRecord
  ): boolean {
    if (goal.currentPlan === def.id || activePlan?.actionSteps.includes(def.id)) {
      return true;
    }
    switch (goal.category) {
      case 'education':
        return def.category === 'study';
      case 'research':
        return def.category === 'research' || def.category === 'study';
      case 'career':
        return def.category === 'work' || def.category === 'manage_org';
      case 'business':
      case 'wealth':
        return def.category === 'work' || def.category === 'trade' || def.category === 'business';
      case 'power':
        return def.category === 'train' || def.category === 'mission' || def.effectHandlerId === 'handler_invent_skill';
      case 'family':
      case 'community':
      case 'mentorship':
        return def.category === 'socialize' || def.category === 'study' || def.effectHandlerId === 'handler_household' || def.effectHandlerId === 'handler_mentor';
      case 'governance':
        return def.category === 'manage_org' || def.category === 'socialize';
      case 'craft':
        return def.category === 'work' || def.category === 'research' || def.category === 'business';
      case 'exploration':
        return def.category === 'travel' || def.category === 'mission';
      case 'survival':
      default:
        return def.category === 'recover' || def.category === 'work' || def.effectHandlerId === 'handler_household';
    }
  }

  /**
   * Explicitly triggers an immediate cognitive replan for a single NPC when their resources
   * or constraints change (used both in monthly ticks and direct unit tests).
   */
  public static evaluateAndReplanGoal(
    npc: NPCEntity,
    profile: NpcCognitionProfile,
    state: GameState
  ): { replanned: boolean; newPlanActionId: string; reason: string } {
    const activeGoal = profile.goals.find((g) => g.status === 'ACTIVE');
    if (!activeGoal) {
      return { replanned: false, newPlanActionId: 'nact_c_rest_recovery', reason: 'NO_ACTIVE_GOAL' };
    }
    const plannedDef = UniversalActionSystem.getActionDefinition(activeGoal.currentPlan);
    if (!plannedDef) {
      activeGoal.currentPlan = 'nact_c_steady_job';
      return { replanned: true, newPlanActionId: 'nact_c_steady_job', reason: 'UNKNOWN_ACTION' };
    }
    const check = UniversalActionSystem.checkNpcActionFeasibility(
      npc,
      plannedDef,
      state,
      UniversalActionSystem.createFreshAllocation(),
      profile.reservedWealth
    );
    if (!check.feasible) {
      const isLegacyPlan = activeGoal.currentPlan.startsWith('act_');
      const fallback =
        check.reason === 'INSUFFICIENT_WEALTH' && npc.ageMonths >= 180
          ? isLegacyPlan
            ? 'act_work'
            : 'nact_c_steady_job'
          : isLegacyPlan
          ? 'act_recover'
          : 'nact_c_rest_recovery';
      activeGoal.currentPlan = fallback;
      profile.currentPlanActionId = fallback;
      const activePlan = profile.activePlans?.find((p) => p.goalId === activeGoal.goalId && p.status === 'ACTIVE');
      if (activePlan) {
        activePlan.replanReason = check.reason || 'INFEASIBLE';
        activePlan.actionSteps[activePlan.currentStep] = fallback;
      }
      return {
        replanned: true,
        newPlanActionId: fallback,
        reason: check.reason || 'INFEASIBLE'
      };
    }
    return {
      replanned: false,
      newPlanActionId: activeGoal.currentPlan,
      reason: 'PLAN_FEASIBLE'
    };
  }

  // =========================================================================
  // OBSERVABLE-ONLY NPC PROFILE VIEW (Section 42, TEST 34 — ZERO RNG MUTATION!)
  // =========================================================================
  public static buildObservableNpcProfile(
    state: GameState,
    npcId: string
  ): NpcObservableProfileView | null {
    const npc = state.npcs.find((n) => n.id === npcId);
    if (!npc) return null;
    const e2 = state.engine2;
    const profile = e2?.npcCognitionById[npc.id];

    const lastContacted =
      npc.lastContactedTick ?? npc.lastMetTick ?? (npc.knownToPlayer ? Math.max(0, state.tick - 6) : 0);
    const monthsSince = Math.max(0, state.tick - lastContacted);
    const playerLoc = state.world.primaryCityName || '';
    const isOutdated = npc.alive && monthsSince >= 24 && npc.location !== playerLoc;

    const ageYearsAtLastContact = Math.max(0, Math.floor((npc.ageMonths - (isOutdated ? monthsSince : 0)) / 12));

    // Only show interests and goals explicitly disclosed or observed through relationship!
    const disclosedInterestsTh = (profile?.interests || [])
      .filter((i) => i.disclosedToPlayer || (npc.knownToPlayer && (npc.affection ?? 0) >= 35))
      .slice(0, 3)
      .map((i) => i.labelTh);

    const disclosedGoalsTh = (profile?.goals || [])
      .filter((g) => g.status === 'ACTIVE' && (g.disclosedToPlayer || (npc.knownToPlayer && (npc.affection ?? 0) >= 45)))
      .slice(0, 2)
      .map((g) => g.titleTh);

    const knownAchievementsTh = [
      ...(profile?.structuredMemories || [])
        .filter((m) => m.memoryType === 'ACHIEVEMENT')
        .slice(0, 3)
        .map((m) => m.context),
      ...((e2?.npcInventedSkills || [])
        .filter((s) => s.creatorNpcId === npc.id)
        .map((s) => `คิดค้นสกิล "${s.nameTh}"`))
    ].slice(0, 4);

    const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
    const sharedMemoriesCount = (profile?.structuredMemories || []).filter((m) =>
      m.actorIds.includes(playerId)
    ).length;

    return {
      npcId: npc.id,
      name: npc.name,
      alive: npc.alive,
      lastKnownAgeYears: isOutdated ? ageYearsAtLastContact : Math.floor(npc.ageMonths / 12),
      lastKnownCareer: npc.careerName || 'พลเรือน',
      lastKnownLocation: npc.location || state.world.primaryCityName,
      lastKnownRank: npc.rank || '-',
      lastContactedWorldMonth: lastContacted,
      monthsSinceLastContact: monthsSince,
      isInformationOutdated: isOutdated,
      observablePersonalityImpressionsTh: profile
        ? describeObservablePersonalityTh(profile)
        : ['ยังรู้จักกันไม่นานพอที่จะสังเกตนิสัยชัดเจน'],
      disclosedInterestsTh,
      disclosedGoalsTh,
      knownAchievementsTh,
      sharedMemoriesCount,
      observableLifestyleTh: profile ? describeLifestyleTh(profile.lifestyle) : 'ดำเนินชีวิตประจำวันตามปกติ',
      observableMoodImpressionTh: profile ? describeObservableMoodTh(profile) : 'ดูสงบเป็นปกติ'
    };
  }

  // =========================================================================
  // NPC BEHAVIOR INVARIANT VALIDATOR (Section 44)
  // =========================================================================
  public static validateNpcInvariants(state: GameState, e2: Engine2RuntimeState): string[] {
    const violations: string[] = [];
    const seenIds = new Set<string>();

    for (const npc of state.npcs) {
      if (seenIds.has(npc.id)) violations.push(`DUPLICATE_NPC_ID:${npc.id}`);
      seenIds.add(npc.id);
      if (npc.ageMonths < 0) violations.push(`NEGATIVE_AGE:${npc.id}`);
      if ((npc.stats.wealth || 0) < 0) violations.push(`NEGATIVE_WEALTH:${npc.id}`);
      if (npc.ageMonths < 144 && npc.awakened) violations.push(`PRE_12_AWAKENED:${npc.id}`);

      const profile = e2.npcCognitionById[npc.id];
      if (!profile) continue;

      if (!npc.alive && profile.lodTier !== 'ARCHIVED') {
        violations.push(`DECEASED_NOT_ARCHIVED:${npc.id}`);
      }
      if (!npc.alive && profile.lastDecisionTrace && profile.lastDecisionTrace.worldMonth > state.tick) {
        violations.push(`DECEASED_FUTURE_ACTION:${npc.id}`);
      }
      if (profile.reservedWealth > (npc.stats.wealth || 0) + 1) {
        // Note: reservedWealth can be freed on completion; flag only if negative
      }
      if (profile.reservedWealth < 0) {
        violations.push(`NEGATIVE_RESERVED_WEALTH:${npc.id}`);
      }
      const usedCap = UniversalActionSystem.getUsedCapacity(profile.allocation);
      if (usedCap > profile.allocation.monthlyCapacity) {
        violations.push(`ACTIVITY_BUDGET_EXCEEDED:${npc.id}:${usedCap}`);
      }
      if (profile.baseTraits && profile.developedTraits) {
        for (const [k, delta] of Object.entries(profile.developedTraits)) {
          if (Math.abs(delta || 0) > 15) {
            violations.push(`PERSONALITY_SHIFT_OUT_OF_BOUNDS:${npc.id}:${k}:${delta}`);
          }
        }
      }
    }

    return violations;
  }

  // =========================================================================
  // DEVELOPER-ONLY NPC COGNITION DEBUGGER (Section 43)
  // =========================================================================
  public static buildNpcCognitionDebugSnapshot(
    state: GameState,
    npcId: string
  ): NpcCognitionDebugSnapshot | null {
    const npc = state.npcs.find((n) => n.id === npcId);
    const e2 = state.engine2;
    if (!npc || !e2) return null;
    const profile = e2.npcCognitionById[npc.id];
    if (!profile) return null;

    const allViolations = this.validateNpcInvariants(state, e2).filter((v) => v.includes(npc.id));

    return {
      npcId: npc.id,
      name: npc.name,
      simulationTier: profile.lodTier,
      archetypeId: profile.archetypeId || 'unknown',
      lifestyle: profile.lifestyle || 'BALANCED_CITIZEN',
      baseTraits: profile.baseTraits || getEffectiveTraits14(profile),
      effectiveTraits: getEffectiveTraits14(profile),
      personalValues: profile.personalValues16 || ({} as NpcCognitionDebugSnapshot['personalValues']),
      needs12: profile.needs12 || ({} as NpcCognitionDebugSnapshot['needs12']),
      emotionalState: profile.emotionalState || ({
        scores: { joy: 0, sadness: 0, anger: 0, fear: 0, hope: 0, confidence: 0, disappointment: 0, concern: 0, gratitude: 0, pride: 0 },
        dominantEmotion: 'hope',
        lastUpdatedMonth: state.tick,
        recentAppraisals: []
      }),
      interests: profile.interests || [],
      knownFactsCount: (e2.knowledgeByOwnerId[npc.id] || []).length,
      beliefsCount: (e2.beliefsByOwnerId[npc.id] || []).length,
      goals: profile.goals,
      activePlans: profile.activePlans || [],
      commitments: profile.commitments,
      availableWealth: Math.max(0, (npc.stats.wealth || 0) - profile.reservedWealth),
      reservedWealth: profile.reservedWealth,
      lastDecisionTrace: profile.lastDecisionTrace,
      learningState: profile.learningState,
      invariantViolations: allViolations
    };
  }
}
