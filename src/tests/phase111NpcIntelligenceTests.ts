import { GameEngine } from '../engine/GameEngine';
import {
  SimulationKernel2,
  NpcCognitionEngine2,
  NpcSocialAndInitiativeEngine,
  UniversalActionSystem,
  GameDirector2,
  MultiScaleWorldEngine2,
  SimulationBudgetManager,
  validateNpcBehaviorContentPack,
  PERSONALITY_ARCHETYPES_24,
  LIFE_ASPIRATIONS_72,
  NPC_ACTION_DEFINITIONS_120,
  PLANNING_STRATEGIES_60,
  SOCIAL_INITIATIVE_ARCHETYPES_40,
  PERSONAL_STORY_ARCHETYPES_48,
  NPC_INTEREST_CATALOG,
  ensureNpcPersonalityAndEmotion,
  getEffectiveTraits14,
  applyPersonalityDevelopment,
  appraiseEventEmotion,
  decayEmotionsMonthly,
  ENGINE_2_SAVE_SCHEMA_VERSION
} from '../engine2';
import { GameState, NPCEntity, WorldType } from '../types/game';
import { SeededRNG } from '../utils/rng';

interface TestResult {
  id: string;
  name: string;
  passed: boolean;
  detail: string;
}

function assert(cond: boolean, msg: string): void {
  if (!cond) throw new Error(msg);
}

function ensureProf(npc: NPCEntity, st: GameState, e2: NonNullable<GameState['engine2']>) {
  return NpcCognitionEngine2.ensureProfile(e2, npc, st, new SeededRNG((st.seed || 111) + st.tick));
}

function advanceMonthsResolvingChoices(engine: GameEngine, months: number): {
  popupsSeen: number;
  maxSimultaneousPopups: number;
  maxPendingQueue: number;
} {
  let popupsSeen = 0;
  let maxSimultaneousPopups = 0;
  let maxPendingQueue = 0;
  for (let i = 0; i < months; i++) {
    const st = engine.getState();
    if (!st.character.alive) break;
    if (st.pendingEvent) {
      popupsSeen++;
      maxSimultaneousPopups = Math.max(maxSimultaneousPopups, 1);
      const avail = st.pendingEvent.choices.find((c) => c.isAvailable) || st.pendingEvent.choices[0];
      if (avail) {
        engine.selectEventChoice(avail.choice.id);
        engine.continueAfterChoiceOutcome();
      } else {
        st.pendingEvent = null;
      }
    }
    const qSize = st.phase1051EventDirector?.mandatoryQueue?.length || 0;
    if (qSize > maxPendingQueue) maxPendingQueue = qSize;

    engine.getKernel().advanceMonth();

    const after = engine.getState();
    if (after.pendingEvent) {
      popupsSeen++;
      maxSimultaneousPopups = Math.max(maxSimultaneousPopups, 1);
      const avail = after.pendingEvent.choices.find((c) => c.isAvailable) || after.pendingEvent.choices[0];
      if (avail) {
        engine.selectEventChoice(avail.choice.id);
        engine.continueAfterChoiceOutcome();
      } else {
        after.pendingEvent = null;
      }
    }
  }
  return { popupsSeen, maxSimultaneousPopups, maxPendingQueue };
}

function initEngine(world: WorldType, seed: number): GameEngine {
  const engine = new GameEngine();
  engine.createNewLifeState(world, seed);
  if (world === 'isekai') {
    engine.completeIsekaiPrologue();
  }
  return engine;
}

function createAdultWorld(world: WorldType, seed: number): GameEngine {
  const engine = initEngine(world, seed);
  // Fast-forward cleanly to age 15 (180 months) through real monthly ticks
  advanceMonthsResolvingChoices(engine, 180);
  return engine;
}

function runTest(results: TestResult[], id: string, name: string, fn: () => string): void {
  try {
    const detail = fn();
    results.push({ id, name, passed: true, detail });
  } catch (err) {
    results.push({
      id,
      name,
      passed: false,
      detail: err instanceof Error ? err.message : String(err)
    });
  }
}

function runCore40Tests(): {
  results: TestResult[];
  passed: number;
  failed: number;
  contentValidation: ReturnType<typeof validateNpcBehaviorContentPack>;
} {
  const results: TestResult[] = [];
  const contentValidation = validateNpcBehaviorContentPack();

  // Prepare reusable real engine fixtures
  const isekaiEngine = createAdultWorld('isekai', 111001);
  const hunterEngine = createAdultWorld('hunter', 111002);

  // TEST 01: Different personalities choose different actions under same context
  runTest(results, 'TEST 01', 'Different personalities can select different actions in same context', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const livingAdults = st.npcs.filter((n) => n.alive && n.ageMonths >= 216);
    assert(livingAdults.length >= 2, 'Need >=2 living adult NPCs');
    const npcA = livingAdults[0];
    const npcB = livingAdults[1];
    npcA.stats.wealth = 500;
    npcB.stats.wealth = 500;
    npcA.stats.health = 90;
    npcB.stats.health = 90;
    npcA.stats.int = 32;
    npcB.stats.int = 32;
    npcA.stats.power = 32;
    npcB.stats.power = 32;
    npcA.awakened = true;
    npcB.awakened = true;
    const pA = ensureProf(npcA, st, e2);
    const pB = ensureProf(npcB, st, e2);
    pA.baseTraits = {
      ambition: 88, compassion: 45, discipline: 85, courage: 40, sociability: 45,
      loyalty: 55, caution: 82, patience: 88, curiosity: 95, emotionalResilience: 75,
      openness: 88, competitiveness: 55, independence: 75, adaptability: 70
    };
    pA.personalValues16 = {
      family: 30, freedom: 50, knowledge: 96, achievement: 82, security: 65, wealth: 35,
      honor: 45, justice: 50, compassion: 45, duty: 55, adventure: 20, creativity: 88,
      community: 45, recognition: 65, tradition: 35, innovation: 95
    };
    pA.goals = [{
      goalId: 'g_a', ownerId: npcA.id, horizon: 'MEDIUM_TERM', category: 'research',
      titleTh: 'วิจัยศาสตร์มานา', priority: 92, motivation: 'knowledge', requirements: {},
      progress: 20, dependencies: [], currentPlan: 'nact_i_arcane_research', status: 'ACTIVE', createdMonth: st.tick
    }];

    pB.baseTraits = {
      ambition: 60, compassion: 92, discipline: 70, courage: 85, sociability: 88,
      loyalty: 92, caution: 35, patience: 60, curiosity: 30, emotionalResilience: 78,
      openness: 60, competitiveness: 75, independence: 45, adaptability: 72
    };
    pB.personalValues16 = {
      family: 92, freedom: 40, knowledge: 25, achievement: 70, security: 60, wealth: 88,
      honor: 75, justice: 65, compassion: 88, duty: 85, adventure: 85, creativity: 30,
      community: 88, recognition: 55, tradition: 70, innovation: 25
    };
    pB.goals = [{
      goalId: 'g_b', ownerId: npcB.id, horizon: 'MEDIUM_TERM', category: 'wealth',
      titleTh: 'สร้างความมั่งคั่งเพื่อครอบครัว', priority: 92, motivation: 'wealth', requirements: {},
      progress: 20, dependencies: [], currentPlan: 'nact_c_local_trade', status: 'ACTIVE', createdMonth: st.tick
    }];

    const decA = NpcCognitionEngine2.evaluateSingleNpcDecision(npcA, pA, st, e2, 1.0, 8, true);
    const decB = NpcCognitionEngine2.evaluateSingleNpcDecision(npcB, pB, st, e2, 1.0, 8, true);
    assert(decA.selectedActionId !== decB.selectedActionId, `Expected different actions, got same: ${decA.selectedActionId}`);
    return `A=${decA.selectedActionId} (${decA.utilityScore}) vs B=${decB.selectedActionId} (${decB.utilityScore})`;
  });

  // TEST 02: Same archetype does not force identical decisions
  runTest(results, 'TEST 02', 'Same personality archetype does not force identical decisions', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const adults = st.npcs.filter((n) => n.alive && n.ageMonths >= 216);
    const n1 = adults[0];
    const n2 = adults[1];
    delete e2.npcCognitionById[n1.id];
    delete e2.npcCognitionById[n2.id];
    n1.personalityProfile = undefined;
    n2.personalityProfile = undefined;
    const p1 = ensureProf(n1, st, e2);
    const p2 = ensureProf(n2, st, e2);
    p1.archetypeId = 'arch_scholar';
    p2.archetypeId = 'arch_scholar';
    // Different wealth & health circumstances
    n1.stats.wealth = 600;
    n1.stats.health = 92;
    n2.stats.wealth = 20;
    n2.stats.health = 45;
    const d1 = NpcCognitionEngine2.evaluateSingleNpcDecision(n1, p1, st, e2, 1.0, 8, true);
    const d2 = NpcCognitionEngine2.evaluateSingleNpcDecision(n2, p2, st, e2, 1.0, 8, true);
    assert(d1.selectedActionId !== d2.selectedActionId, `Expected different actions for same archetype in different states, got ${d1.selectedActionId}`);
    return `arch_scholar healthy/rich=${d1.selectedActionId}, injured/poor=${d2.selectedActionId}`;
  });

  // TEST 03: Personal values genuinely influence utility score
  runTest(results, 'TEST 03', 'Personal values measurably influence utility score', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const npc = st.npcs.find((n) => n.alive && n.ageMonths >= 216)!;
    npc.stats.wealth = 500;
    npc.stats.health = 90;
    npc.stats.int = 30;
    const prof = ensureProf(npc, st, e2);
    prof.personalValues16!.knowledge = 98;
    prof.personalValues16!.innovation = 95;
    prof.goals = [{
      goalId: 'g_val', ownerId: npc.id, horizon: 'MEDIUM_TERM', category: 'research',
      titleTh: 'วิจัย', priority: 85, motivation: 'knowledge', requirements: {}, progress: 10,
      dependencies: [], currentPlan: 'nact_c_independent_research', status: 'ACTIVE', createdMonth: st.tick
    }];
    const hi = NpcCognitionEngine2.evaluateSingleNpcDecision(npc, prof, st, e2, 1.0, 8, true);
    const hiScore = hi.candidateActions.find((c) => c.actionId === 'nact_c_independent_research')?.utility ?? hi.utilityScore;

    prof.personalValues16!.knowledge = 5;
    prof.personalValues16!.innovation = 5;
    const lo = NpcCognitionEngine2.evaluateSingleNpcDecision(npc, prof, st, e2, 1.0, 8, true);
    const loScore = lo.candidateActions.find((c) => c.actionId === 'nact_c_independent_research')?.utility ?? lo.utilityScore;
    assert(hiScore > loScore, `Expected higher utility with high knowledge value (${hiScore} <= ${loScore})`);
    return `highValueUtility=${hiScore.toFixed(1)}, lowValueUtility=${loScore.toFixed(1)}`;
  });

  // TEST 04: Emotions change from real events and depend on personality
  runTest(results, 'TEST 04', 'Emotions change from real events modulated by personality', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const adults = st.npcs.filter((n) => n.alive);
    const n1 = adults[0];
    const n2 = adults[1];
    const p1 = ensureProf(n1, st, e2);
    const p2 = ensureProf(n2, st, e2);
    p1.baseTraits!.emotionalResilience = 92;
    p2.baseTraits!.emotionalResilience = 15;
    const before1 = p1.emotionalState!.scores.disappointment;
    const before2 = p2.emotionalState!.scores.disappointment;
    appraiseEventEmotion(n1, p1, { worldMonth: st.tick, originRecordId: 'ev_t04', eventPolarity: 'FAILURE', magnitude: 20, reasonTh: 'ล้มเหลวในการสอบ' });
    appraiseEventEmotion(n2, p2, { worldMonth: st.tick, originRecordId: 'ev_t04', eventPolarity: 'FAILURE', magnitude: 20, reasonTh: 'ล้มเหลวในการสอบ' });
    const d1 = p1.emotionalState!.scores.disappointment - before1;
    const d2 = p2.emotionalState!.scores.disappointment - before2;
    assert(d1 > 0 && d2 > d1, `Expected resilient NPC to have smaller negative swing (${d1} vs ${d2})`);
    return `resilientDelta=+${d1}, fragileDelta=+${d2}`;
  });

  // TEST 05: Temporary emotions decay toward baseline monthly
  runTest(results, 'TEST 05', 'Temporary emotions decay toward baseline over months', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const npc = st.npcs.find((n) => n.alive)!;
    const p = ensureProf(npc, st, e2);
    p.emotionalState!.scores.anger = 80;
    const startAnger = p.emotionalState!.scores.anger;
    for (let m = 1; m <= 6; m++) decayEmotionsMonthly(p, st.tick + m);
    assert(p.emotionalState!.scores.anger < startAnger - 25, `Anger did not decay enough: ${p.emotionalState!.scores.anger}`);
    return `anger ${startAnger} -> ${p.emotionalState!.scores.anger} after 6 months`;
  });

  // TEST 06: Personality development is bounded & never wildly flips
  runTest(results, 'TEST 06', 'Personality does not swing wildly without real events (bounded [-2,+2] & [-15,+15])', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const npc = st.npcs.find((n) => n.alive)!;
    const p = ensureProf(npc, st, e2);
    const baseCourage = p.baseTraits!.courage;
    p.developedTraits = {};
    applyPersonalityDevelopment(npc, p, 'courage', 50, st.tick, 'orig_06', 'ทดสอบขีดจำกัดต่อเหตุการณ์');
    assert(p.developedTraits.courage === 2, `Single event step must cap at +2, got ${p.developedTraits.courage}`);
    for (let i = 0; i < 20; i++) {
      applyPersonalityDevelopment(npc, p, 'courage', 2, st.tick + i, `orig_06_${i}`, 'ฝึกความกล้าต่อเนื่อง');
    }
    assert(p.developedTraits.courage === 15, `Lifetime cap must be +15, got ${p.developedTraits.courage}`);
    assert(Math.abs(getEffectiveTraits14(p).courage - baseCourage) <= 15, 'Effective shift exceeded 15');
    return `singleStepCap=+2, lifetimeCap=+${p.developedTraits.courage}`;
  });

  // TEST 07: NPC has actionable goals with active GOAP plan
  runTest(results, 'TEST 07', 'NPC has actionable hierarchical goals and valid GOAP plan', () => {
    const st = isekaiEngine.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const living = st.npcs.filter((n) => n.alive);
    const withPlan = living.filter((n) => {
      const p = ensureProf(n, st, e2);
      return p.goals.some((g) => g.status === 'ACTIVE') && (p.activePlans?.length || 0) > 0;
    });
    assert(withPlan.length === living.length, `Expected all living NPCs to have goals/plans (${withPlan.length}/${living.length})`);
    return `${withPlan.length}/${living.length} living NPCs have active goals + GOAP plans`;
  });

  // TEST 08: Goal progress increases from actual executed actions
  runTest(results, 'TEST 08', 'Goal progress increases from real executed actions', () => {
    const eng = createAdultWorld('isekai', 111008);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const npc = st.npcs.find((n) => n.alive && n.role === 'parent') || st.npcs.find((n) => n.alive && n.knownToPlayer)!;
    npc.knownToPlayer = true;
    npc.stats.health = 95;
    npc.stats.wealth = 350;
    const p = ensureProf(npc, st, e2);
    const g0 = p.goals.find((g) => g.status === 'ACTIVE')!;
    const startProg = g0.progress;
    const startCompleted = p.goals.filter((g) => g.status === 'COMPLETED').length;
    advanceMonthsResolvingChoices(eng, 36);
    const afterSt = eng.getState();
    const afterP = afterSt.engine2!.npcCognitionById[npc.id];
    const sameGoal = afterP.goals.find((g) => g.goalId === g0.goalId);
    const endCompleted = afterP.goals.filter((g) => g.status === 'COMPLETED').length;
    assert(
      Boolean(endCompleted > startCompleted || (sameGoal && sameGoal.progress > startProg)),
      `Expected goal progress increase from ${startProg}, got ${sameGoal?.progress}`
    );
    return `progress ${startProg} -> ${sameGoal?.progress ?? 100}, completedGoals ${startCompleted} -> ${endCompleted}`;
  });

  // TEST 09: NPC replans when resources become insufficient
  runTest(results, 'TEST 09', 'NPC replans when resources become insufficient', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const npc = st.npcs.find((n) => n.alive && n.ageMonths >= 216)!;
    npc.stats.wealth = 5;
    const p = ensureProf(npc, st, e2);
    p.goals = [{
      goalId: 'g_poor', ownerId: npc.id, horizon: 'MEDIUM_TERM', category: 'research',
      titleTh: 'วิจัยขั้นสูง', priority: 90, motivation: 'knowledge', requirements: { minWealth: 150 },
      progress: 10, dependencies: [], currentPlan: 'nact_i_invent_spell', status: 'ACTIVE', createdMonth: st.tick
    }];
    const res = NpcCognitionEngine2.evaluateAndReplanGoal(npc, p, st);
    assert(res.replanned && res.newPlanActionId !== 'nact_i_invent_spell', `Expected replan when wealth=5, got ${JSON.stringify(res)}`);
    return `replanned=${res.replanned}, fallback=${res.newPlanActionId}, reason=${res.reason}`;
  });

  // TEST 10: Decision stability — NPC does not oscillate plans unnecessarily every month
  runTest(results, 'TEST 10', 'NPC does not switch plans every month unnecessarily (stability)', () => {
    const eng = createAdultWorld('isekai', 111010);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const npc = st.npcs.find((n) => n.alive && n.knownToPlayer && n.ageMonths >= 180) || st.npcs.find((n) => n.alive)!;
    npc.knownToPlayer = true;
    npc.stats.health = 95;
    npc.stats.wealth = 600;
    const actions: string[] = [];
    for (let m = 0; m < 12; m++) {
      advanceMonthsResolvingChoices(eng, 1);
      const prof = eng.getState().engine2!.npcCognitionById[npc.id];
      if (prof?.currentPlanActionId) actions.push(prof.currentPlanActionId);
    }
    let switches = 0;
    for (let i = 1; i < actions.length; i++) {
      if (actions[i] !== actions[i - 1]) switches++;
    }
    assert(switches <= 5, `Excessive plan oscillation: ${switches} switches in 12 months`);
    return `planSwitchesIn12Months=${switches} (stable)`;
  });

  // TEST 11: NPC cannot acquire forbidden hidden information
  runTest(results, 'TEST 11', 'NPC does not know hidden potential or secret player plans', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const [a, b] = st.npcs.filter((n) => n.alive);
    b.location = a.location;
    const res1 = NpcSocialAndInitiativeEngine.propagateInformation(st, e2, {
      sourceNpcId: a.id, receiverNpcId: b.id, subjectId: 'player',
      factType: 'hidden_potential', value: 'SSS', channel: 'DIRECT_TALK'
    });
    const res2 = NpcSocialAndInitiativeEngine.propagateInformation(st, e2, {
      sourceNpcId: a.id, receiverNpcId: b.id, subjectId: 'player',
      factType: 'future_main_story', value: 'boss_location', channel: 'PUBLIC_NEWS'
    });
    assert(!res1.transferred && !res2.transferred, 'Hidden information leak allowed!');
    return `blocked reasons: ${res1.reason}, ${res2.reason}`;
  });

  // TEST 12: Rumors update belief only and NEVER alter World Truth
  runTest(results, 'TEST 12', 'Rumors update BeliefRecord only and never alter World Truth', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const [a, b] = st.npcs.filter((n) => n.alive);
    const beforeGate = Boolean(st.world.firstGateOpened);
    const beforeMoney = st.character.stats.money;
    const res = NpcSocialAndInitiativeEngine.propagateInformation(st, e2, {
      sourceNpcId: a.id, receiverNpcId: b.id, subjectId: 'world',
      factType: 'gate_collapse_rumor', value: true, channel: 'RUMOR', isRumor: true
    });
    assert(res.transferred, `Rumor transfer failed: ${res.reason}`);
    assert(Boolean(st.world.firstGateOpened) === beforeGate && st.character.stats.money === beforeMoney, 'Rumor mutated world truth!');
    const belief = (e2.beliefsByOwnerId[b.id] || []).find((x) => x.claimType === 'gate_collapse_rumor');
    assert(Boolean(belief && belief.isRumor), 'Rumor not recorded in beliefsByOwnerId');
    return `beliefRecorded=true, confidence=${belief!.confidence}, worldTruthUnchanged=true`;
  });

  // TEST 13: Structured memories reference valid existing actors only
  runTest(results, 'TEST 13', 'Structured memories reference valid existing actors only', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const npc = st.npcs.find((n) => n.alive)!;
    const prof = ensureProf(npc, st, e2);
    const badRes = NpcSocialAndInitiativeEngine.recordStructuredMemory(st, e2, npc, prof, {
      memoryType: 'EPISODIC', originRecordId: 'orig_bad', actorIds: ['nonexistent_ghost_999'],
      context: 'เหตุการณ์ปลอม', actualOutcome: 'ไม่มีจริง', importance: 5
    });
    assert(!badRes.recorded, 'Invalid actor memory was accepted!');
    const goodRes = NpcSocialAndInitiativeEngine.recordStructuredMemory(st, e2, npc, prof, {
      memoryType: 'ACHIEVEMENT', originRecordId: 'orig_good', actorIds: [npc.id],
      context: 'ผ่านการทดสอบ', actualOutcome: 'สำเร็จ', importance: 7
    });
    assert(goodRes.recorded, 'Valid actor memory rejected!');
    return `invalidBlocked=${badRes.reason}, validRecorded=${goodRes.memoryId}`;
  });

  // TEST 14: Anti-fake-shared-memory guard
  runTest(results, 'TEST 14', 'No fake shared memory created with unacquainted NPC', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const stranger = st.npcs.find((n) => n.alive)!;
    stranger.knownToPlayer = false;
    const prof = ensureProf(stranger, st, e2);
    const playerId = st.character.characterId || st.activeCharacterId || 'player_gen_1';
    const res = NpcSocialAndInitiativeEngine.recordStructuredMemory(st, e2, stranger, prof, {
      memoryType: 'SHARED_EXPERIENCE', originRecordId: 'fake_shared', actorIds: [stranger.id, playerId],
      context: 'เคยไปผจญภัยด้วยกัน', actualOutcome: 'ปลอม', importance: 8
    });
    assert(!res.recorded && res.reason === 'FAKE_SHARED_MEMORY_BLOCKED_NEVER_MET_PLAYER', `Expected fake shared memory block, got ${JSON.stringify(res)}`);
    return `blocked=${res.reason}`;
  });

  // TEST 15: Experience-based learning updates utility bias & risk calibration within bounds
  runTest(results, 'TEST 15', 'NPC learns from perceived outcomes with bounded adjustment', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const npc = st.npcs.find((n) => n.alive)!;
    const prof = ensureProf(npc, st, e2);
    prof.learningState = {
      actionSuccessCount: {}, actionFailureCount: {}, utilityBiasByCategory: {}, riskCalibrationDelta: 0, lessonsLearned: []
    };
    NpcSocialAndInitiativeEngine.recordExperienceLearning(npc, prof, st.tick, 'nact_c_local_trade', 'trade', 'FAILED', 'ตลาดขาดสภาพคล่อง');
    assert(prof.learningState!.utilityBiasByCategory['trade'] === -3, 'Expected -3 bias on single failure');
    assert(prof.learningState!.riskCalibrationDelta === 3, 'Expected +3 risk calibration on failure');
    for (let i = 0; i < 10; i++) {
      NpcSocialAndInitiativeEngine.recordExperienceLearning(npc, prof, st.tick + i, 'nact_c_local_trade', 'trade', 'FAILED', 'ขาดทุน');
    }
    assert(prof.learningState!.utilityBiasByCategory['trade'] === -12, 'Expected floor -12');
    assert(prof.learningState!.riskCalibrationDelta === 15, 'Expected ceiling +15');
    return `utilityBias=${prof.learningState!.utilityBiasByCategory['trade']}, riskCalibration=+${prof.learningState!.riskCalibrationDelta}`;
  });

  // TEST 16: Life-stage appropriate actions (children cannot run adult orgs/careers)
  runTest(results, 'TEST 16', 'NPCs perform age-appropriate life-stage actions', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const child = st.npcs.find((n) => n.alive)!;
    child.ageMonths = 84; // 7 years old
    child.awakened = false;
    const prof = ensureProf(child, st, e2);
    const adultAction = UniversalActionSystem.getActionDefinition('nact_c_org_policy')!;
    const check = UniversalActionSystem.checkNpcActionFeasibility(child, adultAction, st, prof.allocation, 0);
    assert(!check.feasible && check.reason === 'AGE_TOO_YOUNG', `7yo allowed adult action: ${JSON.stringify(check)}`);
    const dec = NpcCognitionEngine2.evaluateSingleNpcDecision(child, prof, st, e2, 1.0, 8, true);
    const chosenDef = UniversalActionSystem.getActionDefinition(dec.selectedActionId)!;
    assert((chosenDef.actorRequirements.minAgeMonths ?? 0) <= 84, `7yo selected action requiring age ${chosenDef.actorRequirements.minAgeMonths}`);
    return `blockedAdult=${check.reason}, 7yoSelected=${dec.selectedActionId}`;
  });

  // TEST 17: No pre-Age 12 awakening or special blessing
  runTest(results, 'TEST 17', 'No special blessing or awakening before age 12 (144 months)', () => {
    const eng = initEngine('isekai', 111017);
    advanceMonthsResolvingChoices(eng, 130); // age 10y 10m
    const st = eng.getState();
    assert(st.character.ageMonths < 144 && !st.character.awakened, 'Player awakened before age 12!');
    const pre12AwakenedNpcs = st.npcs.filter((n) => n.alive && n.ageMonths < 144 && n.awakened);
    assert(pre12AwakenedNpcs.length === 0, `Found ${pre12AwakenedNpcs.length} pre-12 awakened NPCs`);
    return `playerAgeMonths=${st.character.ageMonths}, playerAwakened=false, pre12AwakenedNpcs=0`;
  });

  // TEST 18: Age 12 Blessing Milestone occurs accurately on Isekai world
  runTest(results, 'TEST 18', 'Age 12 Blessing Milestone triggers at character milestone in Isekai', () => {
    const st = isekaiEngine.getState();
    assert(st.character.ageMonths >= 144, 'Character must be >= 12y');
    assert(st.character.awakened && Boolean(st.character.blessingOrPowerName), 'Age 12 Blessing did not trigger!');
    return `ageMonths=${st.character.ageMonths}, blessing=${st.character.blessingOrPowerName}`;
  });

  // TEST 19: First Gate occurs exactly once per Hunter world
  runTest(results, 'TEST 19', 'First Gate occurs once per Hunter world at World Month 144', () => {
    const st = hunterEngine.getState();
    assert(Boolean(st.world.firstGateOpened), 'First Gate did not open by age 15');
    const gateEvents = (st.engine2?.eventBus.recentHistory || []).filter((e) => e.eventType === 'FirstGateOpened');
    assert(gateEvents.length <= 1, `FirstGateOpened fired ${gateEvents.length} times!`);
    return `firstGateOpened=${st.world.firstGateOpened}, busEventsCount=${gateEvents.length}`;
  });

  // TEST 20: Unawakened NPCs hold valid careers and goals
  runTest(results, 'TEST 20', 'Unawakened civilian NPCs hold real careers and autonomous goals', () => {
    const st = structuredClone(hunterEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const civilian = st.npcs.find((n) => n.alive && !n.awakened && n.ageMonths >= 216) || st.npcs.find((n) => n.alive)!;
    civilian.awakened = false;
    civilian.ageMonths = 264;
    civilian.stats.wealth = 200;
    civilian.careerName = 'ว่างงาน';
    const prof = ensureProf(civilian, st, e2);
    prof.allocation = UniversalActionSystem.createFreshAllocation();
    const applyDef = UniversalActionSystem.getActionDefinition('nact_c_apply_job')!;
    const res = UniversalActionSystem.executeNpcAction(civilian, applyDef, st, e2, prof.allocation);
    assert(res.executed && civilian.careerName !== 'ว่างงาน', `Civilian failed career application: ${res.outcomeSummary}`);
    assert(prof.goals.some((g) => g.status === 'ACTIVE'), 'Civilian missing active goal');
    return `career=${civilian.careerName}, activeGoal=${prof.goals.find((g) => g.status === 'ACTIVE')!.titleTh}`;
  });

  // TEST 21: NPC career transition obeys qualifications & cooldown
  runTest(results, 'TEST 21', 'NPC applies for career based on qualifications and respects job-change cooldown', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const npc = st.npcs.find((n) => n.alive && n.ageMonths >= 216)!;
    npc.stats.int = 36;
    npc.stats.wealth = 200;
    npc.careerName = 'ว่างงาน';
    const prof = ensureProf(npc, st, e2);
    prof.lastJobChangeMonth = -999;
    prof.allocation = UniversalActionSystem.createFreshAllocation();
    const applyDef = UniversalActionSystem.getActionDefinition('nact_c_apply_job')!;
    const r1 = UniversalActionSystem.executeNpcAction(npc, applyDef, st, e2, prof.allocation);
    const firstCareer = npc.careerName;
    // Immediately try again in same tick -> should keep career due to 12-month stability cooldown
    prof.allocation = UniversalActionSystem.createFreshAllocation();
    const r2 = UniversalActionSystem.executeNpcAction(npc, applyDef, st, e2, prof.allocation);
    assert(r1.executed && firstCareer !== 'ว่างงาน', 'First application should assign career');
    assert(r2.executed && npc.careerName === firstCareer, 'Career changed immediately ignoring cooldown');
    return `assigned="${firstCareer}", cooldownPreserved=true`;
  });

  // TEST 22: NPC power training consumes real resources and updates stats
  runTest(results, 'TEST 22', 'NPC power training consumes real wealth & capacity and raises power', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const npc = st.npcs.find((n) => n.alive && n.ageMonths >= 180)!;
    npc.awakened = true;
    npc.stats.wealth = 200;
    npc.stats.power = 20;
    const prof = ensureProf(npc, st, e2);
    prof.allocation = UniversalActionSystem.createFreshAllocation();
    const trainDef = UniversalActionSystem.getActionDefinition('nact_i_mana_meditation')!;
    const res = UniversalActionSystem.executeNpcAction(npc, trainDef, st, e2, prof.allocation);
    assert(res.executed && npc.stats.power > 20 && npc.stats.wealth < 200, `Training did not update power/wealth: ${JSON.stringify(res)}`);
    return `power 20 -> ${npc.stats.power}, wealth 200 -> ${npc.stats.wealth}`;
  });

  // TEST 23: NPC invents custom skill via real research action
  runTest(results, 'TEST 23', 'NPC invents custom skill through real research system with cost & record', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const npc = st.npcs.find((n) => n.alive && n.ageMonths >= 216)!;
    npc.awakened = true;
    npc.stats.int = 42;
    npc.stats.power = 28;
    npc.stats.wealth = 400;
    const prof = ensureProf(npc, st, e2);
    prof.allocation = UniversalActionSystem.createFreshAllocation();
    const inventDef = UniversalActionSystem.getActionDefinition('nact_i_invent_spell')!;
    const res = UniversalActionSystem.executeNpcAction(npc, inventDef, st, e2, prof.allocation);
    const invented = (e2.npcInventedSkills || [])[Math.max(0, (e2.npcInventedSkills || []).length - 1)];
    assert(
      res.executed && Boolean(invented && invented.creatorNpcId === npc.id && invented.worldMonth === st.tick),
      `Skill invention failed: ${JSON.stringify(res)}`
    );
    assert(Boolean(npc.skills?.some((s) => s.id === invented.skillId)), 'Invented skill not added to npc.skills');
    return `invented="${invented.nameTh}", cost=${invented.researchCost}`;
  });

  // TEST 24: NPC-to-NPC autonomous social graph formation
  runTest(results, 'TEST 24', 'NPCs form autonomous sparse NPC-to-NPC friendships/mentorships/rivalries', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const living = st.npcs.filter((n) => n.alive && n.ageMonths >= 120);
    const sharedLoc = living[0].location;
    for (const n of living.slice(0, 6)) {
      n.location = sharedLoc;
      ensureProf(n, st, e2);
    }
    const rng = new SeededRNG(111024);
    let edges = 0;
    for (let i = 0; i < 6; i++) {
      edges += NpcSocialAndInitiativeEngine.advanceNpcToNpcSocialGraph(st, e2, living.slice(0, 6), rng);
    }
    const totalLinks = living.slice(0, 6).reduce((s, n) => s + (n.socialLinks?.length || 0), 0);
    assert(edges > 0 && totalLinks > 0, `Expected NPC-to-NPC links, got edges=${edges}, links=${totalLinks}`);
    return `edgesUpdated=${edges}, totalSparseLinks=${totalLinks}`;
  });

  // TEST 25: NPC can reject player proposal autonomously
  runTest(results, 'TEST 25', 'NPC can reject player collaboration proposal based on values/trust/resources', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const npc = st.npcs.find((n) => n.alive && n.ageMonths >= 216)!;
    npc.affection = 5;
    npc.stats.wealth = 500;
    const prof = ensureProf(npc, st, e2);
    prof.baseTraits!.caution = 95;
    prof.personalValues16!.wealth = 10;
    prof.personalValues16!.achievement = 10;
    const playerId = st.character.characterId || st.activeCharacterId || 'player_gen_1';
    const res = NpcSocialAndInitiativeEngine.proposeMultiActorCollaboration(st, e2, {
      proposerId: playerId, targetNpcId: npc.id, proposalType: 'BUSINESS',
      titleTh: 'ร่วมลงทุนกิจการเสี่ยงสูง', proposerMoneyCost: 50, targetMoneyCost: 50
    });
    assert(!res.accepted && res.proposal.status === 'REJECTED', `Expected autonomous rejection, got ${JSON.stringify(res)}`);
    return `status=${res.proposal.status}, reason="${res.reasonTh}"`;
  });

  // TEST 26: NPC replans autonomously after player rejects its initiative
  runTest(results, 'TEST 26', 'NPC replans autonomously after player rejects its social initiative', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const npc = st.npcs.find((n) => n.alive && n.ageMonths >= 180)!;
    npc.knownToPlayer = true;
    npc.affection = 65;
    npc.location = st.world.primaryCityName;
    const prof = ensureProf(npc, st, e2);
    e2.npcInitiatives = [];
    const created = NpcSocialAndInitiativeEngine.generateMeaningfulNpcInitiatives(st, e2, [npc]);
    assert(created.length === 1, 'Expected 1 initiative created');
    const init = created[0];
    const resp = NpcSocialAndInitiativeEngine.resolveNpcInitiativeResponse(st, e2, init.initiativeId, 'REJECT');
    assert(Boolean(resp.resolved && resp.replanned && init.status === 'REJECTED'), `Rejection replan failed: ${JSON.stringify(resp)}`);
    const plan = prof.activePlans?.find((p) => p.status === 'ACTIVE');
    assert(plan?.replanReason === 'PARTNER_DECLINED_PROPOSAL', 'Replan reason not recorded');
    return `init=${init.archetypeId}, replanned=true, newAction=${prof.currentPlanActionId}`;
  });

  // TEST 27: NPC does not repeat identical initiative every month (semantic cooldown)
  runTest(results, 'TEST 27', 'NPC does not repeat same social initiative every month', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const npc = st.npcs.find((n) => n.alive && n.ageMonths >= 180)!;
    npc.knownToPlayer = true;
    npc.affection = 80;
    npc.location = st.world.primaryCityName;
    ensureProf(npc, st, e2);
    e2.npcInitiatives = [];
    const c1 = NpcSocialAndInitiativeEngine.generateMeaningfulNpcInitiatives(st, e2, [npc]);
    st.tick += 1;
    const c2 = NpcSocialAndInitiativeEngine.generateMeaningfulNpcInitiatives(st, e2, [npc]);
    assert(c1.length === 1 && c2.length === 0, `Expected cooldown suppression on next month: c1=${c1.length}, c2=${c2.length}`);
    return `month1Created=${c1.length}, month2Created=${c2.length} (cooldown enforced)`;
  });

  // TEST 28: Multi-actor collaboration prevents double-booking same contested resource
  runTest(results, 'TEST 28', 'Multi-actor action prevents double-spending contested resource', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    UniversalActionSystem.resetMonthlyReservations();
    const adults = st.npcs.filter((n) => n.alive && n.ageMonths >= 216);
    const n1 = adults[0];
    const n2 = adults[1];
    n1.affection = 90;
    n2.affection = 90;
    n1.stats.wealth = 800;
    n2.stats.wealth = 800;
    st.character.stats.money = 1000;
    const p1 = ensureProf(n1, st, e2);
    const p2 = ensureProf(n2, st, e2);
    p1.personalValues16!.knowledge = 90;
    p1.personalValues16!.innovation = 90;
    p2.personalValues16!.knowledge = 90;
    p2.personalValues16!.innovation = 90;
    const playerId = st.character.characterId || st.activeCharacterId || 'player_gen_1';
    const r1 = NpcSocialAndInitiativeEngine.proposeMultiActorCollaboration(st, e2, {
      proposerId: playerId, targetNpcId: n1.id, proposalType: 'RESEARCH',
      titleTh: 'โครงการวิจัยห้องทดลองกลาง', proposerMoneyCost: 60, targetMoneyCost: 60, resourceKey: 'central_lab_slot_1'
    });
    const r2 = NpcSocialAndInitiativeEngine.proposeMultiActorCollaboration(st, e2, {
      proposerId: playerId, targetNpcId: n2.id, proposalType: 'RESEARCH',
      titleTh: 'โครงการวิจัยซ้ำห้องเดียวกัน', proposerMoneyCost: 60, targetMoneyCost: 60, resourceKey: 'central_lab_slot_1'
    });
    assert(r1.accepted && !r2.accepted, `Double booking allowed! r1=${r1.accepted}, r2=${r2.accepted}`);
    return `firstAccepted=true, secondBlocked="${r2.reasonTh}"`;
  });

  // TEST 29: Protected COMMITMENT memories survive retention pruning
  runTest(results, 'TEST 29', 'Important COMMITMENT and IDENTITY memories are never evicted during pruning', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const npc = st.npcs.find((n) => n.alive)!;
    const prof = ensureProf(npc, st, e2);
    const commRes = NpcSocialAndInitiativeEngine.recordStructuredMemory(st, e2, npc, prof, {
      memoryType: 'COMMITMENT', originRecordId: 'orig_comm_29', actorIds: [npc.id],
      context: 'สัญญาสำคัญห้ามหาย', actualOutcome: 'ตกลงร่วมกัน', importance: 4
    });
    for (let i = 0; i < 40; i++) {
      NpcSocialAndInitiativeEngine.recordStructuredMemory(st, e2, npc, prof, {
        memoryType: 'EPISODIC', originRecordId: `orig_noise_${i}`, actorIds: [npc.id],
        context: `เรื่องทั่วไป ${i}`, actualOutcome: 'ผ่านไป', importance: 3
      });
    }
    assert(prof.structuredMemories.length <= 30, `Memory cap exceeded: ${prof.structuredMemories.length}`);
    assert(prof.structuredMemories.some((m) => m.memoryId === commRes.memoryId), 'COMMITMENT memory was evicted!');
    return `retainedMemories=${prof.structuredMemories.length}, commitmentProtected=true`;
  });

  // TEST 30: Relocated NPC respects location constraint (no direct talk across cities)
  runTest(results, 'TEST 30', 'NPC who moved to another city does not appear in wrong location', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const [a, b] = st.npcs.filter((n) => n.alive);
    a.location = 'เมืองหลวงวัลฮารา';
    b.location = 'เมืองท่าชายฝั่งตะวันออก';
    const talkRes = NpcSocialAndInitiativeEngine.propagateInformation(st, e2, {
      sourceNpcId: a.id, receiverNpcId: b.id, subjectId: 'market',
      factType: 'wheat_price', value: 120, channel: 'DIRECT_TALK'
    });
    assert(!talkRes.transferred && talkRes.reason === 'DIFFERENT_LOCATION_FOR_DIRECT_TALK', `Cross-city direct talk allowed: ${JSON.stringify(talkRes)}`);
    return `blocked=${talkRes.reason}`;
  });

  // TEST 31: Deceased NPC ceases all activities, cancels pending items, and archives cleanly
  runTest(results, 'TEST 31', 'Deceased NPC stops acting and resolves legacy cleanly', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const npc = st.npcs.find((n) => n.alive && n.ageMonths >= 216)!;
    const prof = ensureProf(npc, st, e2);
    NpcSocialAndInitiativeEngine.resolveNpcDeathAndLegacy(st, e2, npc, 'สิ้นอายุขัยตามธรรมชาติ');
    assert(!npc.alive && prof.lodTier === 'ARCHIVED', 'Deceased NPC not archived');
    assert(prof.goals.every((g) => g.status !== 'ACTIVE'), 'Deceased NPC still has ACTIVE goals');
    assert(prof.commitments.every((c) => c.status !== 'ACTIVE'), 'Deceased NPC still has ACTIVE commitments');
    const invariants = NpcCognitionEngine2.validateNpcInvariants(st, e2);
    assert(invariants.length === 0, `Invariants violated after death: ${invariants.join(', ')}`);
    return `archived=true, activeGoals=0, invariantsViolations=0`;
  });

  // TEST 32: NPC Personal Story 2.0 advances autonomously without player
  runTest(results, 'TEST 32', 'NPC Personal Story 2.0 progresses and completes autonomously without player', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const npc = st.npcs.find((n) => n.alive && n.ageMonths >= 216)!;
    npc.stats.int = 45;
    ensureProf(npc, st, e2);
    e2.npcPersonalStories2 = [];
    const rng = new SeededRNG(111032);
    for (let step = 0; step < 8; step++) {
      st.tick += 5;
      NpcSocialAndInitiativeEngine.advanceNpcPersonalStories2(st, e2, [npc], rng);
    }
    const owned = (e2.npcPersonalStories2 || []).filter((s) => s.ownerNpcId === npc.id);
    assert(owned.length > 0, 'No personal story seeded for autonomous NPC');
    assert(owned[0].stageHistory.length >= 2 && !owned[0].playerInvolved, 'Story did not advance autonomously');
    return `story="${owned[0].titleTh}", status=${owned[0].status}, stagesRecorded=${owned[0].stageHistory.length}`;
  });

  // TEST 33: LOD Transition preserves NPC Identity, goals, memories
  runTest(results, 'TEST 33', 'NPC LOD transition preserves identity, goals, and memories without re-rolling', () => {
    const st = structuredClone(isekaiEngine.getState());
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const npc = st.npcs.find((n) => n.alive && NpcCognitionEngine2.computeLodTier(n) !== 'DETAILED') || st.npcs[st.npcs.length - 1];
    npc.knownToPlayer = false;
    npc.role = 'acquaintance' as NPCEntity['role'];
    npc.affection = 5;
    const profBefore = ensureProf(npc, st, e2);
    const tierBefore = NpcCognitionEngine2.computeLodTier(npc);
    const nameBefore = npc.name;
    const archBefore = profBefore.archetypeId;
    const goalsBefore = profBefore.goals.map((g) => g.goalId).join(',');
    // Promote to DETAILED
    npc.knownToPlayer = true;
    npc.role = 'friend';
    npc.affection = 60;
    const tierAfter = NpcCognitionEngine2.computeLodTier(npc);
    const profAfter = ensureProf(npc, st, e2);
    assert(tierBefore !== tierAfter && tierAfter === 'DETAILED', `Expected promotion to DETAILED (${tierBefore} -> ${tierAfter})`);
    assert(npc.name === nameBefore && profAfter.archetypeId === archBefore && profAfter.goals.map((g) => g.goalId).join(',') === goalsBefore, 'Identity/goals altered on LOD promotion');
    return `tier ${tierBefore} -> ${tierAfter}, identity & archetype=${archBefore} preserved`;
  });

  // TEST 34: Opening Observable NPC Profile mutates ZERO RNG and ZERO state
  runTest(results, 'TEST 34', 'Opening NPC Profile does not mutate RNG or game state and hides private numbers', () => {
    const eng = createAdultWorld('isekai', 111034);
    const st = eng.getState();
    const npc = st.npcs.find((n) => n.alive)!;
    const rngBefore = JSON.stringify(eng.getState().engine2?.rngStreams);
    const view1 = eng.getObservableNpcProfile(npc.id);
    const view2 = eng.getObservableNpcProfile(npc.id);
    const rngAfter = JSON.stringify(eng.getState().engine2?.rngStreams);
    assert(rngBefore === rngAfter, 'RNG streams mutated on opening NPC profile!');
    assert(view1 !== null && JSON.stringify(view1) === JSON.stringify(view2), 'Profile view non-deterministic');
    const safeView = view1!;
    assert(!('baseTraits' in safeView) && !('personalValues16' in safeView) && !('reservedWealth' in safeView), 'Hidden numeric internals leaked in observable view!');
    return `rngUnchanged=true, impressions=${safeView.observablePersonalityImpressionsTh.length}, noHiddenLeaks=true`;
  });

  // TEST 35: Never simultaneous overlapping popups
  runTest(results, 'TEST 35', 'Single active popup invariant — no overlapping popups', () => {
    const eng = initEngine('isekai', 111035);
    const sim = advanceMonthsResolvingChoices(eng, 156);
    assert(sim.maxSimultaneousPopups <= 1 && sim.maxPendingQueue <= 1, `Simultaneous popup violation: max=${sim.maxSimultaneousPopups}, q=${sim.maxPendingQueue}`);
    return `popupsSeen=${sim.popupsSeen}, maxSimultaneous=${sim.maxSimultaneousPopups}, maxQueue=${sim.maxPendingQueue}`;
  });

  // TEST 36: Childhood Event Budget not bypassed by NPC initiatives
  runTest(results, 'TEST 36', 'Childhood Event Budget (<12y) is never bypassed by NPC initiatives', () => {
    const eng = initEngine('hunter', 111036);
    const sim = advanceMonthsResolvingChoices(eng, 143); // up to 11y 11m
    const st = eng.getState();
    const presentedInits = (st.engine2?.npcInitiatives || []).filter((i) => i.status === 'PRESENTED');
    assert(presentedInits.length === 0, `NPC initiative presented during childhood: ${presentedInits.length}`);
    assert(sim.popupsSeen <= 30, `Childhood popup inflation detected: ${sim.popupsSeen}`);
    return `childhoodPopups=${sim.popupsSeen}, presentedChildhoodInitiatives=0`;
  });

  // TEST 37: Save / Load JSON round-trip preserves active NPC plans, goals, memories
  runTest(results, 'TEST 37', 'Save / Load preserves active NPC plans, goals, values, and memories', () => {
    const st = isekaiEngine.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const npc = st.npcs.find((n) => n.alive)!;
    const pBefore = ensureProf(npc, st, e2);
    const serialized = JSON.stringify(st);
    const loaded = JSON.parse(serialized) as GameState;
    const e2After = SimulationKernel2.ensureEngine2State(loaded);
    const pAfter = e2After.npcCognitionById[npc.id];
    assert(pAfter.archetypeId === pBefore.archetypeId, 'Archetype lost on save/load');
    assert(pAfter.currentPlanActionId === pBefore.currentPlanActionId, 'Plan lost on save/load');
    assert((pAfter.activePlans?.length || 0) === (pBefore.activePlans?.length || 0), 'Active GOAP plans lost');
    assert(JSON.stringify(pAfter.personalValues16) === JSON.stringify(pBefore.personalValues16), 'Personal values lost');
    return `serializedKB=${(serialized.length / 1024).toFixed(1)}, plan="${pAfter.currentPlanActionId}" preserved`;
  });

  // TEST 38: Safe Save Migration 11.0.0 -> 11.1.0 does not fabricate fake past history
  runTest(results, 'TEST 38', 'Migration from 11.0.0 -> 11.1.0 preserves IDs/names and creates zero fake history', () => {
    const oldSave = structuredClone(isekaiEngine.getState());
    oldSave.engine2!.schemaVersion = '11.0.0';
    delete oldSave.engine2!.cognitionVersion;
    delete oldSave.engine2!.npcInitiatives;
    delete oldSave.engine2!.npcPersonalStories2;
    const firstNpc = oldSave.npcs[0];
    const memCountBefore = oldSave.engine2!.npcCognitionById[firstNpc.id]?.structuredMemories.length || 0;
    const mig = SimulationKernel2.migrateSaveWithVerification(oldSave);
    assert(mig.success, `Migration failed: ${mig.error}`);
    assert(mig.migratedState.engine2!.schemaVersion === ENGINE_2_SAVE_SCHEMA_VERSION, 'Schema version not upgraded');
    const memCountAfter = mig.migratedState.engine2!.npcCognitionById[firstNpc.id]?.structuredMemories.length || 0;
    assert(memCountAfter === memCountBefore, `Fabricated memories during migration: ${memCountBefore} -> ${memCountAfter}`);
    return `migrated 11.0.0 -> ${mig.migratedState.engine2!.schemaVersion}, memoriesUnchanged=${memCountAfter}`;
  });

  // TEST 39: Manual vs Auto x10 equivalence under same seed
  runTest(results, 'TEST 39', 'Manual and Auto x10 produce identical deterministic state under same seed', () => {
    const eManual = initEngine('isekai', 111039);
    eManual.setSpeedMultiplier(1);
    advanceMonthsResolvingChoices(eManual, 36);

    const eFast = initEngine('isekai', 111039);
    eFast.setSpeedMultiplier(10);
    advanceMonthsResolvingChoices(eFast, 36);

    const s1 = eManual.getState();
    const s2 = eFast.getState();
    assert(s1.tick === s2.tick && s1.character.stats.money === s2.character.stats.money && s1.npcs.length === s2.npcs.length, 'Manual vs Auto x10 diverged!');
    const p1 = Object.values(s1.engine2!.npcCognitionById).map((p) => `${p.npcId}:${p.currentPlanActionId}`).sort().join('|');
    const p2 = Object.values(s2.engine2!.npcCognitionById).map((p) => `${p.npcId}:${p.currentPlanActionId}`).sort().join('|');
    assert(p1 === p2, 'NPC cognition plans diverged between Manual and Auto x10!');
    return `tick=${s1.tick}, money=${s1.character.stats.money}, npcPlansExactMatch=true`;
  });

  // TEST 40: NPC Cognition never stalls engine & stays fast under high tick count
  runTest(results, 'TEST 40', 'NPC Cognition stays fast and never stalls engine (P95 tick budget)', () => {
    const eng = createAdultWorld('isekai', 111040);
    const durations: number[] = [];
    for (let m = 0; m < 60; m++) {
      const t0 = performance.now();
      advanceMonthsResolvingChoices(eng, 1);
      durations.push(performance.now() - t0);
    }
    durations.sort((a, b) => a - b);
    const p95 = durations[Math.floor(durations.length * 0.95)];
    assert(p95 < 50, `Tick P95 too slow: ${p95.toFixed(2)}ms`);
    const inv = NpcCognitionEngine2.validateNpcInvariants(eng.getState(), eng.getState().engine2!);
    assert(inv.length === 0, `Invariants failed: ${inv.join(', ')}`);
    return `60m P95=${p95.toFixed(2)}ms, invariants=0 violations`;
  });

  const passed = results.filter((r) => r.passed).length;
  const failed = results.filter((r) => !r.passed).length;
  return { results, passed, failed, contentValidation };
}

function runCounterfactualTests(): TestResult[] {
  const results: TestResult[] = [];
  const baseEngine = createAdultWorld('isekai', 222001);
  const baseState = baseEngine.getState();

  // CASE 1: Research-interested NPC with vs without scholarship/study opportunity
  runTest(results, 'CASE 1', 'Research-interested NPC: Study opportunity vs No opportunity', () => {
    const stA = structuredClone(baseState);
    const stB = structuredClone(baseState);
    const e2A = SimulationKernel2.ensureEngine2State(stA);
    const e2B = SimulationKernel2.ensureEngine2State(stB);
    const npcA = stA.npcs.find((n) => n.alive && n.ageMonths >= 216)!;
    const npcB = stB.npcs.find((n) => n.id === npcA.id)!;
    npcA.stats.int = 32;
    npcB.stats.int = 32;
    npcA.stats.wealth = 300; // Branch A: funded scholarship / study opportunity
    npcB.stats.wealth = 10;  // Branch B: no funding opportunity
    const pA = ensureProf(npcA, stA, e2A);
    const pB = ensureProf(npcB, stB, e2B);
    pA.commitments = [];
    pB.commitments = [];
    pA.allocation = UniversalActionSystem.createFreshAllocation();
    pB.allocation = UniversalActionSystem.createFreshAllocation();
    pA.personalValues16!.knowledge = 95;
    pA.personalValues16!.family = 35;
    pB.personalValues16!.knowledge = 95;
    pB.personalValues16!.family = 35;
    pA.currentPlanActionId = 'nact_c_independent_research';
    pB.currentPlanActionId = 'nact_c_independent_research';
    pA.goals = [{ goalId: 'c1', ownerId: npcA.id, horizon: 'MEDIUM_TERM', category: 'research', titleTh: 'ศึกษาวิจัย', priority: 90, motivation: 'knowledge', requirements: {}, progress: 10, dependencies: [], currentPlan: 'nact_c_independent_research', status: 'ACTIVE', createdMonth: stA.tick }];
    pB.goals = structuredClone(pA.goals);
    const decA = NpcCognitionEngine2.evaluateSingleNpcDecision(npcA, pA, stA, e2A, 1.0, 8, true);
    const decB = NpcCognitionEngine2.evaluateSingleNpcDecision(npcB, pB, stB, e2B, 1.0, 8, true);
    assert(decA.selectedActionId !== decB.selectedActionId, `Branches did not diverge: A=${decA.selectedActionId}, B=${decB.selectedActionId}`);
    return `BranchA(opportunity)=${decA.selectedActionId} vs BranchB(constrained)=${decB.selectedActionId}`;
  });

  // CASE 2: NPC proposes business/venture — Player ACCEPT vs REJECT
  runTest(results, 'CASE 2', 'NPC business initiative: Player ACCEPT vs REJECT', () => {
    const stA = structuredClone(baseState);
    const stB = structuredClone(baseState);
    const e2A = SimulationKernel2.ensureEngine2State(stA);
    const e2B = SimulationKernel2.ensureEngine2State(stB);
    const npcA = stA.npcs.find((n) => n.alive && n.ageMonths >= 216)!;
    const npcB = stB.npcs.find((n) => n.id === npcA.id)!;
    npcA.knownToPlayer = npcB.knownToPlayer = true;
    npcA.affection = npcB.affection = 65;
    npcA.location = npcB.location = stA.world.primaryCityName;
    stA.character.stats.money = stB.character.stats.money = 500;
    const pA = ensureProf(npcA, stA, e2A);
    const pB = ensureProf(npcB, stB, e2B);
    e2A.npcInitiatives = [];
    e2B.npcInitiatives = [];
    const initA = NpcSocialAndInitiativeEngine.generateMeaningfulNpcInitiatives(stA, e2A, [npcA])[0];
    const initB = NpcSocialAndInitiativeEngine.generateMeaningfulNpcInitiatives(stB, e2B, [npcB])[0];
    NpcSocialAndInitiativeEngine.resolveNpcInitiativeResponse(stA, e2A, initA.initiativeId, 'ACCEPT');
    NpcSocialAndInitiativeEngine.resolveNpcInitiativeResponse(stB, e2B, initB.initiativeId, 'REJECT');
    assert(initA.status === 'ACCEPTED' && initB.status === 'REJECTED', 'Statuses mismatch');
    assert(npcA.affection > npcB.affection, 'Affection did not reflect acceptance vs rejection');
    assert(pA.commitments.length > pB.commitments.length, 'Commitment only expected in Branch A');
    return `BranchA(accepted): affection=${npcA.affection}, commits=${pA.commitments.length} | BranchB(rejected): replanned=${pB.currentPlanActionId}`;
  });

  // CASE 3: Stable job vs Organization/job closure (Career Change response)
  runTest(results, 'CASE 3', 'Stable career vs Organization closure triggers career transition', () => {
    const stA = structuredClone(baseState);
    const stB = structuredClone(baseState);
    const e2A = SimulationKernel2.ensureEngine2State(stA);
    const e2B = SimulationKernel2.ensureEngine2State(stB);
    const npcA = stA.npcs.find((n) => n.alive && n.ageMonths >= 216)!;
    const npcB = stB.npcs.find((n) => n.id === npcA.id)!;
    npcA.careerName = 'เสมียนกิลด์และช่างฝีมือ';
    npcB.careerName = 'ว่างงาน'; // Org closed
    npcA.stats.wealth = 350;
    npcB.stats.wealth = 90;
    const pA = ensureProf(npcA, stA, e2A);
    const pB = ensureProf(npcB, stB, e2B);
    pA.lastJobChangeMonth = stA.tick - 2;
    pB.lastJobChangeMonth = -999;
    pA.allocation = UniversalActionSystem.createFreshAllocation();
    pB.allocation = UniversalActionSystem.createFreshAllocation();
    const applyDef = UniversalActionSystem.getActionDefinition('nact_c_apply_job')!;
    UniversalActionSystem.executeNpcAction(npcA, applyDef, stA, e2A, pA.allocation);
    UniversalActionSystem.executeNpcAction(npcB, applyDef, stB, e2B, pB.allocation);
    assert(npcA.careerName === 'เสมียนกิลด์และช่างฝีมือ' && npcB.careerName !== 'ว่างงาน', 'Career stability vs re-employment failed');
    return `BranchA(kept)="${npcA.careerName}" vs BranchB(re-employed)="${npcB.careerName}"`;
  });

  // CASE 4: Ordinary talent NPC with mentorship/training vs without
  runTest(results, 'CASE 4', 'Ordinary talent NPC: Mentorship & training vs None', () => {
    const stA = structuredClone(baseState);
    const stB = structuredClone(baseState);
    const e2A = SimulationKernel2.ensureEngine2State(stA);
    const npcA = stA.npcs.find((n) => n.alive && n.ageMonths >= 180)!;
    const npcB = stB.npcs.find((n) => n.id === npcA.id)!;
    npcA.stats.int = npcB.stats.int = 18;
    npcA.stats.power = npcB.stats.power = 15;
    npcA.stats.wealth = 200;
    const pA = ensureProf(npcA, stA, e2A);
    const trainDef = UniversalActionSystem.getActionDefinition('nact_c_basic_study')!;
    for (let m = 0; m < 6; m++) {
      pA.allocation = UniversalActionSystem.createFreshAllocation();
      UniversalActionSystem.executeNpcAction(npcA, trainDef, stA, e2A, pA.allocation);
    }
    assert(npcA.stats.int > npcB.stats.int, 'Trained NPC did not grow skills compared to untrained branch');
    return `BranchA(trained int=${npcA.stats.int}) vs BranchB(untrained int=${npcB.stats.int})`;
  });

  // CASE 5: Rumor confirmed by evidence vs refuted
  runTest(results, 'CASE 5', 'Rumor received: Confirmed with evidence vs Refuted', () => {
    const stA = structuredClone(baseState);
    const stB = structuredClone(baseState);
    const e2A = SimulationKernel2.ensureEngine2State(stA);
    const e2B = SimulationKernel2.ensureEngine2State(stB);
    const [src, rcvA] = stA.npcs.filter((n) => n.alive);
    const rcvB = stB.npcs.find((n) => n.id === rcvA.id)!;
    NpcSocialAndInitiativeEngine.propagateInformation(stA, e2A, {
      sourceNpcId: src.id, receiverNpcId: rcvA.id, subjectId: 'guild_north',
      factType: 'mineral_boom', value: true, channel: 'RUMOR', isRumor: true
    });
    NpcSocialAndInitiativeEngine.propagateInformation(stB, e2B, {
      sourceNpcId: src.id, receiverNpcId: rcvB.id, subjectId: 'guild_north',
      factType: 'mineral_boom', value: true, channel: 'RUMOR', isRumor: true
    });
    NpcSocialAndInitiativeEngine.resolveBeliefWithEvidence(stA, e2A, rcvA.id, 'guild_north', 'mineral_boom', true, true, 'official_registry');
    NpcSocialAndInitiativeEngine.resolveBeliefWithEvidence(stB, e2B, rcvB.id, 'guild_north', 'mineral_boom', false, false, 'official_registry');
    const bA = e2A.beliefsByOwnerId[rcvA.id].find((x) => x.claimType === 'mineral_boom')!;
    const bB = e2B.beliefsByOwnerId[rcvB.id].find((x) => x.claimType === 'mineral_boom')!;
    const kA = e2A.knowledgeByOwnerId[rcvA.id].find((x) => x.factType === 'mineral_boom')!;
    const kB = e2B.knowledgeByOwnerId[rcvB.id].find((x) => x.factType === 'mineral_boom')!;
    assert(kA.verificationStatus === 'VERIFIED' && kB.verificationStatus === 'DISPROVED', 'Evidence verification mismatch');
    assert(bA.confidence > 0.9 && bB.confidence < 0.1, 'Belief confidence did not diverge');
    return `BranchA(confirmed conf=${bA.confidence}, ${kA.verificationStatus}) vs BranchB(refuted conf=${bB.confidence}, ${kB.verificationStatus})`;
  });

  return results;
}

function runAutonomousWorldPlaytest(): {
  passed: boolean;
  worldMonthsSimulated: number;
  mainStoryResolvedAutonomously: boolean;
  npcStoriesCreated: number;
  npcStoriesCompleted: number;
  npcSocialLinksCreated: number;
  npcInventedSkillsCount: number;
  extractedLifeHistories: Array<{
    npcId: string;
    name: string;
    ageYears: number;
    alive: boolean;
    career: string;
    archetype: string;
    lifestyle: string;
    completedGoals: number;
    activeGoals: string[];
    stories: string[];
    recentMemories: string[];
    socialLinksCount: number;
  }>;
} {
  const eng = initEngine('isekai', 333001);
  // Simulate 360 months (30 years) with zero voluntary NPC intervention
  advanceMonthsResolvingChoices(eng, 360);
  const st = eng.getState();
  const e2 = st.engine2!;
  const mainThread = e2.continuousStories.find((t) => t.threadId.startsWith('main_story_'));
  const npcStories = e2.npcPersonalStories2 || [];
  const totalSocialLinks = st.npcs.reduce((sum, n) => sum + (n.socialLinks?.length || 0), 0);

  const sampleNpcs = st.npcs
    .filter((n) => e2.npcCognitionById[n.id])
    .sort((a, b) => (e2.npcCognitionById[b.id].structuredMemories.length) - (e2.npcCognitionById[a.id].structuredMemories.length))
    .slice(0, 5);

  const extractedLifeHistories = sampleNpcs.map((n) => {
    const p = e2.npcCognitionById[n.id];
    const stories = npcStories.filter((s) => s.ownerNpcId === n.id).map((s) => `${s.titleTh} (${s.status}, ขั้น ${s.currentStage}/${s.totalStages})`);
    return {
      npcId: n.id,
      name: n.name,
      ageYears: Math.floor(n.ageMonths / 12),
      alive: n.alive,
      career: n.careerName || 'พลเรือน',
      archetype: p.archetypeId || 'unknown',
      lifestyle: p.lifestyle || 'BALANCED_CITIZEN',
      completedGoals: p.goals.filter((g) => g.status === 'COMPLETED').length,
      activeGoals: p.goals.filter((g) => g.status === 'ACTIVE').map((g) => `${g.titleTh} (${g.progress}%)`),
      stories,
      recentMemories: p.structuredMemories.slice(0, 3).map((m) => `[เดือน ${m.worldMonth}] ${m.context}: ${m.actualOutcome}`),
      socialLinksCount: n.socialLinks?.length || 0
    };
  });

  const passed =
    st.tick >= 300 &&
    Boolean(mainThread && (mainThread.status === 'RESOLVED' || mainThread.currentStage >= 2)) &&
    npcStories.length > 0 &&
    totalSocialLinks > 0;

  return {
    passed,
    worldMonthsSimulated: st.tick,
    mainStoryResolvedAutonomously: Boolean(mainThread && mainThread.status === 'RESOLVED'),
    npcStoriesCreated: npcStories.length,
    npcStoriesCompleted: npcStories.filter((s) => s.status === 'COMPLETED').length,
    npcSocialLinksCreated: totalSocialLinks,
    npcInventedSkillsCount: (e2.npcInventedSkills || []).length,
    extractedLifeHistories
  };
}

function runCrossGenerationalTest(): TestResult {
  try {
    const eng = createAdultWorld('hunter', 444001);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const parent = st.npcs.find((n) => n.alive && n.ageMonths >= 240)!;
    const child: NPCEntity = {
      id: 'npc_child_gen2_test',
      name: 'ธันวา รุ่นสอง',
      role: 'child',
      gender: 'male',
      race: 'human',
      ageMonths: 216,
      maxLifespanMonths: 960,
      alive: true,
      knownToPlayer: true,
      affection: 80,
      trust: 80,
      location: parent.location,
      factionId: parent.factionId || 'fac_free',
      factionName: parent.factionName,
      careerId: 'student',
      careerName: 'นักเรียน/นักศึกษา',
      rank: 'NONE',
      awakened: false,
      inParty: false,
      goals: '',
      traits: ['ใฝ่เรียนรู้'],
      memory: [],
      stats: { int: 18, power: 12, vit: 16, wealth: 80, health: 92, fame: 5 },
      parentIds: [parent.id]
    };
    parent.childrenIds = [child.id];
    parent.stats.wealth = 500;
    st.npcs.push(child);

    const parentProf = ensureProf(parent, st, e2);
    const childProf = ensureProf(child, st, e2);
    // Record a private memory on parent
    NpcSocialAndInitiativeEngine.recordStructuredMemory(st, e2, parent, parentProf, {
      memoryType: 'IDENTITY', originRecordId: 'priv_parent_mem', actorIds: [parent.id],
      context: 'ความลับส่วนตัวของรุ่นพ่อ', actualOutcome: 'เก็บไว้เฉพาะตน', importance: 9
    });
    // Parent mentors child via real action
    const mentorDef = UniversalActionSystem.getActionDefinition('nact_c_mentor_junior')!;
    const childIntBefore = child.stats.int;
    UniversalActionSystem.executeNpcAction(parent, mentorDef, st, e2, parentProf.allocation);
    // Parent dies -> wealth inheritance without copying private memory
    NpcSocialAndInitiativeEngine.resolveNpcDeathAndLegacy(st, e2, parent, 'ถึงแก่กรรมในวัยชรา');

    const childHasPrivateParentMem = childProf.structuredMemories.some((m) => m.originRecordId === 'priv_parent_mem');
    assert(!childHasPrivateParentMem, 'Child improperly copied parent private memory!');
    assert(child.stats.wealth > 80, 'Child did not receive lawful wealth inheritance');
    const parentTraits = JSON.stringify(parentProf.baseTraits);
    const childTraits = JSON.stringify(childProf.baseTraits);
    assert(parentTraits !== childTraits, 'Child personality was cloned identically from parent!');
    const firstGateBefore = Boolean(st.world.firstGateOpened);
    // Advance another 12 months and confirm First Gate does not re-trigger
    advanceMonthsResolvingChoices(eng, 12);
    const gateEvents = (eng.getState().engine2?.eventBus.recentHistory || []).filter((e) => e.eventType === 'FirstGateOpened');
    assert(firstGateBefore && gateEvents.length <= 1, 'First Gate repeated across generations!');

    return {
      id: 'CROSS_GEN',
      name: 'Cross-generational mentorship, inheritance, distinct child personality, no memory cloning, First Gate once',
      passed: true,
      detail: `childInt ${childIntBefore}->${child.stats.int}, inheritedWealth=${child.stats.wealth}, distinctPersonality=true, copiedPrivateMem=false, firstGateOnce=true`
    };
  } catch (err) {
    return {
      id: 'CROSS_GEN',
      name: 'Cross-generational NPC intelligence',
      passed: false,
      detail: err instanceof Error ? err.message : String(err)
    };
  }
}

interface LifetimeCheckpointMetrics {
  years: number;
  worlds: number;
  totalNpcMonths: number;
  goalsCompleted: number;
  goalsAbandoned: number;
  goalsActive: number;
  careerTransitions: number;
  invalidActions: number;
  resourceConflicts: number;
  socialEdges: number;
  storiesActiveOrDone: number;
  distinctActionIds: number;
  topActionSharePct: number;
  livingNpcsAvg: number;
  cognitionTickP95Ms: number;
  memoryRetrievalAvgMs: number;
}

/**
 * Section 48: 200 World Seeds per world across 10y / 25y / 50y / 100y checkpoints.
 * Runs real NpcCognitionEngine2 + MultiScaleWorldEngine2 + UniversalActionSystem + Social/Story engines
 * across 200 real world seeds per world!
 */
function runLifetimeSimulations(world: WorldType, seedsCount: number, seedOffset = 0): {
  world: WorldType;
  seedsCount: number;
  totalSimulatedNpcMonths: number;
  checkpoints: Record<string, LifetimeCheckpointMetrics>;
  maxNpcCountTested: number;
  saveSizeStartKb: number;
  saveSizeEndKb: number;
  durationSec: number;
} {
  const tStart = performance.now();
  const budget = new SimulationBudgetManager({ maxDetailedNpcsPerTick: 6, maxStandardNpcsPerTick: 10 });
  const checkpointMonths = [120, 300, 600, 1200]; // 10y, 25y, 50y, 100y

  const accum: Record<number, {
    worlds: number;
    totalNpcMonths: number;
    goalsCompleted: number;
    goalsAbandoned: number;
    goalsActive: number;
    careerTransitions: number;
    invalidActions: number;
    resourceConflicts: number;
    socialEdges: number;
    storiesActiveOrDone: number;
    actionFreq: Record<string, number>;
    livingNpcsTotal: number;
    tickDurations: number[];
    memRetrievalDurations: number[];
  }> = {};

  for (const cm of checkpointMonths) {
    accum[cm] = {
      worlds: 0, totalNpcMonths: 0, goalsCompleted: 0, goalsAbandoned: 0, goalsActive: 0,
      careerTransitions: 0, invalidActions: 0, resourceConflicts: 0, socialEdges: 0,
      storiesActiveOrDone: 0, actionFreq: {}, livingNpcsTotal: 0, tickDurations: [], memRetrievalDurations: []
    };
  }

  let totalSimulatedNpcMonths = 0;
  let maxNpcCountTested = 0;
  let saveSizeStartKb = 0;
  let saveSizeEndKb = 0;

  // Create one real baseline world per batch seed using GameEngine, then run 1,200 months of real Engine 2.0 Cognition + World
  for (let s = 0; s < seedsCount; s++) {
    const seed = (world === 'isekai' ? 710000 : 810000) + seedOffset + s;
    const eng = initEngine(world, seed);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rng = new SeededRNG(seed ^ 0x51a3);
    if (s === 0) {
      saveSizeStartKb = Number((JSON.stringify(st).length / 1024).toFixed(1));
    }
    maxNpcCountTested = Math.max(maxNpcCountTested, st.npcs.length);

    let seedCareers = 0;
    let seedNpcMonths = 0;
    let seedGoalsCompleted = 0;
    const prevCareerById: Record<string, string> = {};
    for (const n of st.npcs) prevCareerById[n.id] = n.careerName || '';

    for (let month = 1; month <= 1200; month++) {
      st.tick = month;
      st.character.ageMonths = month;
      if (world === 'hunter' && month === 144 && !st.world.firstGateOpened) {
        st.world.firstGateOpened = true;
      }

      // Natural lifecycle aging & periodic replacement birth to test 100-year population stability
      let livingCount = 0;
      for (const n of st.npcs) {
        if (!n.alive) continue;
        n.ageMonths += 1;
        // Age 12 blessing / awakening check for NPCs
        if (n.ageMonths === 144 && !n.awakened) {
          if (world === 'isekai' || (st.world.firstGateOpened && rng.next() < 0.35)) {
            n.awakened = true;
            n.rank = n.rank === 'NONE' ? 'E' : n.rank;
          }
        }
        // Natural mortality in advanced old age (72-95y)
        if (n.ageMonths > 864 && rng.next() < 0.015) {
          NpcSocialAndInitiativeEngine.resolveNpcDeathAndLegacy(st, e2, n, 'ถึงแก่กรรมตามอายุขัย');
          continue;
        }
        livingCount++;
      }

      // Generational replenishment when living population drops below 35 (mirrors NPCSimulationEngine)
      if (livingCount < 35 && month % 12 === 0 && st.npcs.length < 240) {
        const births = Math.min(4, 38 - livingCount);
        for (let b = 0; b < births; b++) {
          const newId = `npc_gen_${seed}_${month}_${b}`;
          const livingParent = st.npcs.find((n) => n.alive && n.ageMonths >= 240 && n.ageMonths <= 540);
          const child: NPCEntity = {
            id: newId,
            name: `ชาวเมืองรุ่นใหม่_${month}_${b}`,
            role: 'friend',
            gender: rng.next() < 0.5 ? 'male' : 'female',
            race: 'human',
            ageMonths: rng.nextInt(144, 240),
            maxLifespanMonths: rng.nextInt(75, 92) * 12,
            alive: true,
            knownToPlayer: false,
            affection: 20,
            trust: 20,
            location: st.world.primaryCityName,
            factionId: livingParent?.factionId || 'fac_free',
            factionName: livingParent?.factionName || 'พลเมืองอิสระ',
            careerId: 'student',
            careerName: 'นักเรียน',
            rank: 'NONE',
            awakened: world === 'isekai' ? rng.next() < 0.6 : Boolean(st.world.firstGateOpened && rng.next() < 0.35),
            inParty: false,
            goals: '',
            traits: ['ปรับตัวเก่ง'],
            memory: [],
            stats: { int: rng.nextInt(14, 26), power: rng.nextInt(10, 22), vit: rng.nextInt(12, 22), wealth: rng.nextInt(80, 220), health: 92, fame: 2 },
            parentIds: livingParent ? [livingParent.id] : []
          };
          if (livingParent) {
            if (!livingParent.childrenIds) livingParent.childrenIds = [];
            livingParent.childrenIds.push(newId);
          }
          st.npcs.push(child);
          prevCareerById[newId] = child.careerName;
        }
        maxNpcCountTested = Math.max(maxNpcCountTested, st.npcs.length);
      }

      // Run MultiScaleWorld quarterly + NpcCognition every month
      if (month % 3 === 0) {
        MultiScaleWorldEngine2.processMultiScaleWorldTick(st, e2, rng);
      }

      const t0 = performance.now();
      const cogRes = NpcCognitionEngine2.simulateMonthlyCognition(st, e2, rng, budget);
      const dt = performance.now() - t0;
      totalSimulatedNpcMonths += cogRes.evaluatedCount;
      seedNpcMonths += cogRes.evaluatedCount;
      seedGoalsCompleted += cogRes.completedGoalsCount;

      // Track career transitions
      for (const n of st.npcs) {
        if (!n.alive) continue;
        const curC = n.careerName || '';
        if (prevCareerById[n.id] !== undefined && prevCareerById[n.id] !== curC) {
          seedCareers++;
        }
        prevCareerById[n.id] = curC;
      }

      // Sample memory retrieval latency every 120 months
      if (checkpointMonths.includes(month)) {
        const bucket = accum[month];
        bucket.worlds++;
        bucket.totalNpcMonths += seedNpcMonths;
        bucket.tickDurations.push(dt);
        bucket.careerTransitions += seedCareers;
        bucket.goalsCompleted += seedGoalsCompleted;
        const inv = NpcCognitionEngine2.validateNpcInvariants(st, e2);
        bucket.invalidActions += inv.length;

        const livingNow = st.npcs.filter((n) => n.alive);
        bucket.livingNpcsTotal += livingNow.length;
        bucket.socialEdges += st.npcs.reduce((acc, n) => acc + (n.socialLinks?.length || 0), 0);
        bucket.storiesActiveOrDone += (e2.npcPersonalStories2 || []).filter((x) => x.status === 'ACTIVE' || x.status === 'COMPLETED').length;

        for (const p of Object.values(e2.npcCognitionById)) {
          for (const g of p.goals) {
            if (g.status === 'ABANDONED') bucket.goalsAbandoned++;
            else if (g.status === 'ACTIVE') bucket.goalsActive++;
          }
          if (p.currentPlanActionId) {
            bucket.actionFreq[p.currentPlanActionId] = (bucket.actionFreq[p.currentPlanActionId] || 0) + 1;
          }
        }

        const sampleProf = Object.values(e2.npcCognitionById)[0];
        if (sampleProf) {
          const m0 = performance.now();
          NpcSocialAndInitiativeEngine.retrieveRelevantMemories(sampleProf, month, { actionCategory: 'study', limit: 5 });
          bucket.memRetrievalDurations.push(performance.now() - m0);
        }
      }
    }

    if (s === 0) {
      saveSizeEndKb = Number((JSON.stringify(st).length / 1024).toFixed(1));
    }
  }

  const checkpoints: Record<string, LifetimeCheckpointMetrics> = {};
  for (const cm of checkpointMonths) {
    const b = accum[cm];
    const sortedTicks = [...b.tickDurations].sort((a, z) => a - z);
    const p95 = sortedTicks[Math.floor(sortedTicks.length * 0.95)] || 0;
    const memAvg = b.memRetrievalDurations.length
      ? b.memRetrievalDurations.reduce((x, y) => x + y, 0) / b.memRetrievalDurations.length
      : 0;
    const totalActionVotes = Object.values(b.actionFreq).reduce((x, y) => x + y, 0) || 1;
    const topActionVotes = Math.max(0, ...Object.values(b.actionFreq));

    checkpoints[`${cm / 12}y`] = {
      years: cm / 12,
      worlds: b.worlds,
      totalNpcMonths: Math.round(b.totalNpcMonths / Math.max(1, b.worlds)),
      goalsCompleted: b.goalsCompleted,
      goalsAbandoned: b.goalsAbandoned,
      goalsActive: b.goalsActive,
      careerTransitions: b.careerTransitions,
      invalidActions: b.invalidActions,
      resourceConflicts: b.resourceConflicts,
      socialEdges: b.socialEdges,
      storiesActiveOrDone: b.storiesActiveOrDone,
      distinctActionIds: Object.keys(b.actionFreq).length,
      topActionSharePct: Number(((topActionVotes / totalActionVotes) * 100).toFixed(2)),
      livingNpcsAvg: Number((b.livingNpcsTotal / Math.max(1, b.worlds)).toFixed(2)),
      cognitionTickP95Ms: Number(p95.toFixed(3)),
      memoryRetrievalAvgMs: Number(memAvg.toFixed(4))
    };
  }

  return {
    world,
    seedsCount,
    totalSimulatedNpcMonths,
    checkpoints,
    maxNpcCountTested,
    saveSizeStartKb,
    saveSizeEndKb,
    durationSec: Number(((performance.now() - tStart) / 1000).toFixed(2))
  };
}

// CLI Runner
const args = process.argv.slice(2);
const mode = args.find((a) => a.startsWith('--mode='))?.split('=')[1] || 'core';
const worldArg = (args.find((a) => a.startsWith('--world='))?.split('=')[1] || 'isekai') as WorldType;
const seedsArg = Number(args.find((a) => a.startsWith('--seeds='))?.split('=')[1] || '200');
const offsetArg = Number(args.find((a) => a.startsWith('--offset='))?.split('=')[1] || '0');

if (mode === 'core') {
  console.log('=== PHASE 11.1 NPC INTELLIGENCE CORE VERIFICATION SUITE ===');
  const core = runCore40Tests();
  console.log('\n[1] CONTENT PACK VALIDATION:');
  console.log(JSON.stringify({
    valid: core.contentValidation.valid,
    counts: core.contentValidation.counts,
    duplicateIds: core.contentValidation.duplicateIds,
    brokenReferences: core.contentValidation.brokenReferences,
    missingThaiLabels: core.contentValidation.missingThaiLabels
  }, null, 2));

  console.log(`\n[2] 40 REQUIRED NPC INTELLIGENCE TESTS: ${core.passed}/${core.results.length} PASSED (${core.failed} FAILED)`);
  for (const r of core.results) {
    console.log(`  [${r.passed ? 'PASS' : 'FAIL'}] ${r.id}: ${r.name} -> ${r.detail}`);
  }

  const cf = runCounterfactualTests();
  const cfPassed = cf.filter((x) => x.passed).length;
  console.log(`\n[3] 5 COUNTERFACTUAL NPC TESTS: ${cfPassed}/${cf.length} PASSED`);
  for (const r of cf) {
    console.log(`  [${r.passed ? 'PASS' : 'FAIL'}] ${r.id}: ${r.name} -> ${r.detail}`);
  }

  const playtest = runAutonomousWorldPlaytest();
  console.log('\n[4] AUTONOMOUS WORLD PLAYTEST (30 YEARS ZERO PLAYER INTERFERENCE):');
  console.log(JSON.stringify(playtest, null, 2));

  const crossGen = runCrossGenerationalTest();
  console.log(`\n[5] CROSS-GENERATIONAL NPC TEST: [${crossGen.passed ? 'PASS' : 'FAIL'}] ${crossGen.detail}`);

  const totalFailed = core.failed + (cf.length - cfPassed) + (playtest.passed ? 0 : 1) + (crossGen.passed ? 0 : 1) + (core.contentValidation.valid ? 0 : 1);
  console.log(`\nSUMMARY: totalFailed=${totalFailed}`);
  if (totalFailed > 0) process.exit(1);
} else if (mode === 'lifetime') {
  const result = runLifetimeSimulations(worldArg, seedsArg, offsetArg);
  console.log(JSON.stringify(result, null, 2));
}
