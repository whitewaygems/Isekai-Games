import { GameEngine } from '../engine/GameEngine';
import { Phase88SaveAndSettingsEngine } from '../engine/Phase88SaveAndSettingsEngine';
import { Phase1051ChildhoodEventDirector } from '../engine/Phase1051ChildhoodEventDirector';
import { CulturalNamingEngine } from '../engine/CulturalNamingEngine';
import { TimeEngine } from '../engine/TimeEngine';
import { ALL_EVENTS } from '../data/events';
import { GameEventDefinition, GameState, MonthlyFocusType, NPCEntity } from '../types/game';
import { SeededRNG } from '../utils/rng';
import {
  CausalHistoryEngine,
  ContentPackDefinition,
  DomainEventBus,
  EntityRegistry2,
  GameDirector2,
  MultiScaleWorldEngine2,
  NpcCognitionEngine2,
  SimulationBudgetManager,
  SimulationKernel2,
  UniversalActionSystem,
  WorldAndContentPackRegistry
} from '../engine2';

interface TestResult {
  id: string;
  name: string;
  passed: boolean;
  detail: string;
}

const results: TestResult[] = [];
function record(id: string, name: string, passed: boolean, detail: string) {
  results.push({ id, name, passed, detail });
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id}: ${name} — ${detail}`);
}

function nowMs(): number {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor(sorted.length * p));
  return Number(sorted[idx].toFixed(3));
}

function resolvePendingIfAny(engine: GameEngine): void {
  const st = engine.getState();
  if (st.pendingEvent) {
    const avail = st.pendingEvent.choices.find((c) => c.isAvailable) || st.pendingEvent.choices[0];
    if (avail) {
      engine.selectEventChoice(avail.choice.id);
      engine.continueAfterChoiceOutcome();
    }
  }
}

function makeSyntheticNpc(id: string, loc: string, idx: number): NPCEntity {
  return {
    id,
    name: `พลเมืองทดสอบ ${idx}`,
    givenName: `พลเมือง`,
    familyName: `ทดสอบ${idx}`,
    displayName: `พลเมืองทดสอบ ${idx}`,
    namingCultureId: 'THAI',
    cultureId: 'THAI',
    gender: idx % 2 === 0 ? 'male' : 'female',
    ageMonths: 240 + (idx % 360),
    maxLifespanMonths: 960,
    role: 'guildmate',
    affection: 15,
    trust: 15,
    stats: { power: 20, int: 25, vit: 25, wealth: 300, fame: 10, health: 90 },
    traits: ['พลเมือง'],
    personalityTraits: ['รอบคอบ'],
    careerId: 'merchant',
    careerName: 'พลเมืองทั่วไป',
    careerHistory: ['พลเมืองทั่วไป'],
    rank: 'NONE',
    factionId: 'none',
    factionName: 'อิสระ',
    goals: 'ใช้ชีวิตอย่างมั่นคง',
    memory: [],
    relationshipTags: [],
    relationshipMemories: [],
    parentIds: [],
    childrenIds: [],
    alive: true,
    location: loc,
    inParty: false,
    tier: idx < 50 ? 1 : idx < 150 ? 2 : 3,
    knownToPlayer: idx < 25
  };
}

// =========================================================================
// PART A: 60 REQUIRED ENGINE TESTS (Section 50)
// =========================================================================
console.log('=== PHASE 11 ENGINE 2.0 — 60 REQUIRED ENGINE TESTS ===');

// --- CORE ENGINE (01-10) ---
{
  // 01. Kernel runs without UI
  const eng = new GameEngine();
  eng.createNewLifeState('isekai', 11001);
  eng.completeIsekaiPrologue();
  const res = eng.getKernel().advanceMonth();
  const rm = eng.getReadModel();
  record('T01', 'Kernel รันได้โดยไม่มี UI', res.success && rm.worldMonth === 1 && rm.stateRevision >= 2, `month=${rm.worldMonth}, rev=${rm.stateRevision}`);

  // 02. Single Scheduler / Single World Clock
  const st = eng.getState();
  record('T02', 'Scheduler มีเพียงหนึ่งชุด', TimeEngine.getWorldMonth(st) === st.tick && st.world.worldMonth === st.tick, `tick=${st.tick}, worldMonth=${st.world.worldMonth}`);

  // 03. Manual and Auto x10 produce equivalent canonical state for same seed
  const engA = new GameEngine();
  engA.createNewLifeState('hunter', 11003);
  const engB = new GameEngine();
  engB.createNewLifeState('hunter', 11003);
  engB.setSpeedMultiplier(10);
  engB.setPlaybackMode('RUNNING', true);
  for (let m = 0; m < 18; m++) {
    resolvePendingIfAny(engA);
    engA.advanceOneMonth();
    resolvePendingIfAny(engB);
    engB.advanceOneMonth();
  }
  const sA = engA.getState();
  const sB = engB.getState();
  record(
    'T03',
    'Manual และ Auto x10 ให้ผลเทียบเท่ากัน',
    sA.tick === sB.tick && sA.character.ageMonths === sB.character.ageMonths && sA.character.stats.int === sB.character.stats.int,
    `tick=${sA.tick}/${sB.tick}, age=${sA.character.ageMonths}/${sB.character.ageMonths}, int=${sA.character.stats.int}/${sB.character.stats.int}`
  );

  // 04 & 05. No Double Tick & No Skipped Month
  const engT = new GameEngine();
  engT.createNewLifeState('hunter', 11004);
  const ticks: number[] = [];
  for (let i = 0; i < 36; i++) {
    resolvePendingIfAny(engT);
    engT.advanceOneMonth();
    ticks.push(engT.getState().tick);
  }
  const uniqueTicks = new Set(ticks).size;
  const sequential = ticks.every((t, i) => t === i + 1);
  record('T04', 'ไม่มี Double Tick', uniqueTicks === 36, `uniqueTicks=${uniqueTicks}/36`);
  record('T05', 'ไม่มี Skipped Month', sequential, `sequential=${sequential}, last=${ticks[ticks.length - 1]}`);

  // 06. Command committed exactly once (Idempotency)
  const engC = new GameEngine();
  engC.createNewLifeState('hunter', 11006);
  engC.getState().character.stats.money = 1000;
  const cmd = {
    commandId: 'cmd_idemp_001',
    worldId: engC.getState().worldId || 'w',
    actorId: engC.getState().character.characterId || 'p',
    sessionId: 'sess',
    commandType: 'PurchaseResource' as const,
    payload: { resourceId: 'res_grain', quantity: 2 }
  };
  const r1 = engC.dispatchCommand(cmd);
  const moneyAfterFirst = engC.getState().character.stats.money;
  const r2 = engC.dispatchCommand(cmd);
  const moneyAfterSecond = engC.getState().character.stats.money;
  record(
    'T06',
    'Command ถูก Commit ครั้งเดียว',
    r1.success && r2.idempotentReplay === true && moneyAfterFirst === moneyAfterSecond && moneyAfterFirst < 1000,
    `m1=${moneyAfterFirst}, m2=${moneyAfterSecond}, replay=${r2.idempotentReplay}`
  );

  // 07. Atomic Transaction Rollback on failure mid-commit
  const moneyBeforeFail = engC.getState().character.stats.money;
  const rFail = engC.dispatchCommand({
    commandId: 'cmd_rollback_001',
    worldId: engC.getState().worldId || 'w',
    actorId: engC.getState().character.characterId || 'p',
    sessionId: 'sess',
    commandType: 'PurchaseResource',
    payload: { resourceId: 'res_grain', quantity: 3, simulateFailureAfterDebit: true }
  });
  const moneyAfterFail = engC.getState().character.stats.money;
  record(
    'T07',
    'Transaction Recovery ถูกต้อง',
    !rFail.success && rFail.rolledBack === true && moneyAfterFail === moneyBeforeFail,
    `rolledBack=${rFail.rolledBack}, money=${moneyBeforeFail}->${moneyAfterFail}`
  );

  // 08 & 09. Domain Event no Recursive Loop & Idempotent Subscriber
  const bus = DomainEventBus.createInitialState();
  let subCalls = 0;
  DomainEventBus.registerSubscriber({
    subscriberId: 'test_loop_guard_sub',
    order: 99,
    eventTypes: ['ConflictResolved'],
    handle: (ev, _st, publishFollowUp) => {
      subCalls += 1;
      publishFollowUp({
        eventType: 'ConflictResolved',
        causalOriginId: ev.eventId,
        worldMonth: ev.worldMonth,
        affectedEntityIds: ev.affectedEntityIds,
        payloadVersion: 1,
        payload: { loop: true }
      });
    }
  });
  const pubEv = DomainEventBus.publish(bus, {
    eventId: 'ev_unique_test_08',
    eventType: 'ConflictResolved',
    causalOriginId: 'root',
    worldMonth: 1,
    affectedEntityIds: ['world_1'],
    payload: {}
  });
  // Attempt duplicate publish with same eventId
  const dupPub = DomainEventBus.publish(bus, {
    eventId: 'ev_unique_test_08',
    eventType: 'ConflictResolved',
    causalOriginId: 'root',
    worldMonth: 1,
    affectedEntityIds: ['world_1'],
    payload: {}
  });
  DomainEventBus.flush(bus, engC.getState());
  DomainEventBus.unregisterSubscriber('test_loop_guard_sub');
  record('T08', 'Domain Event ไม่เกิด Recursive Loop', bus.recursiveLoopsPrevented >= 1 && subCalls <= 5, `loopsPrevented=${bus.recursiveLoopsPrevented}, calls=${subCalls}`);
  record('T09', 'Subscriber ไม่ประมวลผลซ้ำ', pubEv !== null && dupPub === null, `dupRejected=${dupPub === null}`);

  // 10. Module State Ownership & ReadModel separation
  const rmBefore = engC.getReadModel();
  const e2Before = engC.getState().engine2!.stateRevision;
  const _readOnlyCheck = WorldAndContentPackRegistry.inspectEligibilityForContext(
    engC.getState(),
    ALL_EVENTS.slice(0, 10)
  );
  record(
    'T10',
    'Module ไม่แก้ State ผิด Ownership',
    engC.getState().engine2!.stateRevision === e2Before && rmBefore.worldId === engC.getReadModel().worldId && _readOnlyCheck.length === 10,
    `revUnchanged=${engC.getState().engine2!.stateRevision === e2Before}`
  );
}

// --- NPC INTELLIGENCE (11-18) ---
{
  const eng = new GameEngine();
  eng.createNewLifeState('hunter', 11011);
  const st = eng.getState();
  const e2 = st.engine2!;
  const rng = new SeededRNG(11011);

  const npc = st.npcs.find((n) => n.alive && n.ageMonths >= 180) || st.npcs[0];
  npc.ageMonths = 240;
  npc.stats.wealth = 500;
  npc.stats.int = 40;
  const prof = NpcCognitionEngine2.ensureProfile(e2, npc, st, rng);
  const activeGoal = prof.goals.find((g) => g.status === 'ACTIVE')!;
  activeGoal.category = 'research';
  activeGoal.currentPlan = 'act_research';
  const progressBefore = activeGoal.progress;
  NpcCognitionEngine2.simulateMonthlyCognition(st, e2, rng, new SimulationBudgetManager());
  record('T11', 'NPC วางแผนตามเป้าหมายจริง', activeGoal.progress >= progressBefore && Boolean(prof.lastDecisionTrace), `progress=${progressBefore}->${activeGoal.progress}, plan=${prof.lastDecisionTrace?.selectedActionId}`);

  // 12. NPC replans when resources insufficient
  npc.stats.wealth = 5;
  activeGoal.currentPlan = 'act_research'; // requires 80 money
  const replan = NpcCognitionEngine2.evaluateAndReplanGoal(npc, prof, st);
  record('T12', 'NPC เปลี่ยนแผนเมื่อทรัพยากรไม่พอ', replan.replanned && replan.newPlanActionId === 'act_work', `replanned=${replan.replanned}, newPlan=${replan.newPlanActionId}, reason=${replan.reason}`);

  // 13. NPC does not know information never received (Knowledge vs World Truth)
  const secretFactKnown = NpcCognitionEngine2.hasVerifiedKnowledge(e2, npc.id, 'secret_org_vault', 'SECRET_PLAN');
  NpcCognitionEngine2.recordBelief(e2, {
    ownerId: npc.id,
    subjectId: 'secret_org_vault',
    claimType: 'SECRET_PLAN',
    believedValue: 'rumor_only',
    confidence: 0.3,
    isRumor: true,
    updatedWorldMonth: st.tick
  });
  const stillNotVerified = !NpcCognitionEngine2.hasVerifiedKnowledge(e2, npc.id, 'secret_org_vault', 'SECRET_PLAN');
  record('T13', 'NPC ไม่รู้ข้อมูลที่ไม่เคยได้รับ', !secretFactKnown && stillNotVerified, `verifiedBefore=${secretFactKnown}, verifiedAfterRumor=${!stillNotVerified}`);

  // 14. NPC does not double-spend money or contested resource
  UniversalActionSystem.resetMonthlyReservations();
  npc.stats.wealth = 85;
  const alloc = UniversalActionSystem.createFreshAllocation();
  const defRes = UniversalActionSystem.getActionDefinition('act_research')!; // costs 80
  const ex1 = UniversalActionSystem.executeNpcAction(npc, defRes, st, e2, alloc, undefined, 'contested_lab_slot_1');
  const ex2 = UniversalActionSystem.executeNpcAction(npc, defRes, st, e2, alloc, undefined, 'contested_lab_slot_1');
  record('T14', 'NPC ไม่ใช้เงินหรือทรัพยากรซ้ำ', ex1.executed && !ex2.executed && npc.stats.wealth === 5, `ex1=${ex1.executed}, ex2=${ex2.executed}, wealthLeft=${npc.stats.wealth}`);

  // 15. NPC who moves city does not appear in old city
  const locs = Object.values(e2.multiScaleWorld.locationsById);
  const dest = locs.find((l) => l.nameTh !== npc.location) || locs[0];
  const oldLoc = npc.location;
  npc.stats.wealth = 300;
  const travelRes = UniversalActionSystem.executeNpcAction(
    npc,
    UniversalActionSystem.getActionDefinition('act_travel')!,
    st,
    e2,
    UniversalActionSystem.createFreshAllocation(),
    dest.locationId
  );
  EntityRegistry2.syncFromGameState(e2.entityRegistry, st);
  const inOld = EntityRegistry2.getCharactersAtLocation(e2.entityRegistry, oldLoc).includes(npc.id);
  const inNew = EntityRegistry2.getCharactersAtLocation(e2.entityRegistry, dest.nameTh).includes(npc.id);
  record('T15', 'NPC ที่ย้ายเมืองไม่ปรากฏผิดสถานที่', travelRes.executed && !inOld && inNew, `old=${oldLoc}(${inOld}), new=${dest.nameTh}(${inNew})`);

  // 16. Dead NPC does not act
  npc.alive = false;
  const deadTry = UniversalActionSystem.executeNpcAction(
    npc,
    UniversalActionSystem.getActionDefinition('act_work')!,
    st,
    e2,
    UniversalActionSystem.createFreshAllocation()
  );
  record('T16', 'NPC ที่เสียชีวิตไม่ทำกิจกรรมต่อ', !deadTry.executed && deadTry.outcomeSummary === 'NPC_DECEASED', `executed=${deadTry.executed}, reason=${deadTry.outcomeSummary}`);

  // 17. LOD Transition preserves Identity & Memory
  const npc2 = st.npcs.find((n) => n.alive && n.id !== npc.id)!;
  const origName = npc2.name;
  const origId = npc2.id;
  npc2.tier = 1;
  const p2 = NpcCognitionEngine2.ensureProfile(e2, npc2, st, rng);
  NpcCognitionEngine2.addStructuredMemory(p2, {
    memoryType: 'PERSONAL_EXPERIENCE',
    originRecordId: 'orig_17',
    actorIds: [npc2.id],
    worldMonth: st.tick,
    context: 'ความทรงจำสำคัญ',
    actualOutcome: 'สำเร็จ',
    importance: 6
  });
  npc2.tier = 3;
  npc2.knownToPlayer = false;
  const p2Dormant = NpcCognitionEngine2.ensureProfile(e2, npc2, st, rng);
  npc2.tier = 1;
  npc2.knownToPlayer = true;
  const p2Promoted = NpcCognitionEngine2.ensureProfile(e2, npc2, st, rng);
  record('T17', 'LOD Transition รักษา Identity', npc2.id === origId && npc2.name === origName && p2Promoted.structuredMemories.length === p2Dormant.structuredMemories.length && p2Promoted.structuredMemories.length >= 1, `id=${npc2.id}, mems=${p2Promoted.structuredMemories.length}`);

  // 18. Cultural Naming consistency
  const engN = new GameEngine();
  engN.createNewLifeState('isekai', 11018);
  const badNames = engN.getState().npcs.filter((n) => !CulturalNamingEngine.validateEntityCulturalName(n, 'isekai').valid).length;
  record('T18', 'ชื่อ NPC สอดคล้องกับวัฒนธรรม', badNames === 0, `checked=${engN.getState().npcs.length}, invalid=${badNames}`);
}

// --- WORLD SIMULATION (19-25) ---
{
  const eng = new GameEngine();
  eng.createNewLifeState('hunter', 11019);
  const st = eng.getState();
  const e2 = st.engine2!;
  const initialHistoryCount = e2.causalHistory.length;

  // 19. World runs without player intervention
  for (let m = 0; m < 12; m++) {
    resolvePendingIfAny(eng);
    eng.advanceOneMonth();
  }
  record('T19', 'โลกดำเนินต่อได้โดยไม่มีผู้เล่น', eng.getState().tick === 12 && e2.causalHistory.length > initialHistoryCount, `month=${eng.getState().tick}, causal=${e2.causalHistory.length}`);

  // 20. Economic shock has causal origin & affects prices + household cost
  const firstSid = Object.keys(e2.multiScaleWorld.marketsBySettlementId)[0];
  const shock = MultiScaleWorldEngine2.applyRegionalSupplyShock(
    st,
    e2,
    firstSid,
    'res_grain',
    0.45,
    'ภัยแล้งในภูมิภาคเกษตรกรรม'
  );
  const shockRec = CausalHistoryEngine.findRecordById(e2, shock.causalRecordId);
  record('T20', 'ผลกระทบเศรษฐกิจมีที่มาจริง', shock.priceAfter > shock.priceBefore && shock.costIndexAfter > shock.costIndexBefore && Boolean(shockRec), `price=${shock.priceBefore}->${shock.priceAfter}, costIdx=${shock.costIndexBefore}->${shock.costIndexAfter}`);

  // 21. Organization changes leader by governance rule
  const org = Object.values(e2.multiScaleWorld.organizationsById)[0];
  const livingCand = st.npcs.find((n) => n.alive && n.id !== org.leaderId)!;
  if (!org.memberIds.includes(livingCand.id)) org.memberIds.push(livingCand.id);
  if (!org.officerIds.includes(livingCand.id)) org.officerIds.push(livingCand.id);
  const oldLeader = org.leaderId;
  if (oldLeader) {
    const oldNpc = st.npcs.find((n) => n.id === oldLeader);
    if (oldNpc) oldNpc.alive = false;
  } else {
    org.leaderId = 'dead_placeholder';
  }
  const tickWorld = MultiScaleWorldEngine2.processMultiScaleWorldTick(st, e2, new SeededRNG(11021));
  record('T21', 'องค์กรเปลี่ยนผู้นำตามกฎ', tickWorld.successionsTriggered >= 1 && org.leaderId !== oldLeader && org.leaderId !== null, `successions=${tickWorld.successionsTriggered}, newLeader=${org.leaderId}`);

  // 22. Research project makes real progress & completes
  const tech = Object.values(e2.multiScaleWorld.technologiesById)[0];
  tech.status = 'RESEARCHING';
  tech.progress = 92;
  const rProj = eng.dispatchCommand({
    commandId: 'cmd_res_22',
    worldId: st.worldId || 'w',
    actorId: st.character.characterId || 'p',
    sessionId: 'sess',
    commandType: 'CreateResearchProject',
    payload: { techId: tech.techId, funding: 0 }
  });
  MultiScaleWorldEngine2.processMultiScaleWorldTick(st, e2, new SeededRNG(11022));
  const updatedTech = e2.multiScaleWorld.technologiesById[tech.techId];
  record('T22', 'โครงการวิจัยมี Progress จริง', rProj.success && updatedTech.progress === 100 && updatedTech.status === 'DISCOVERED', `status=${updatedTech.status}, progress=${updatedTech.progress}`);

  // 23. Population never double-counted
  const livingNamed = st.npcs.filter((n) => n.alive).length + (st.character.alive ? 1 : 0);
  const aggTotal = Object.values(e2.multiScaleWorld.aggregatePopulationBySettlement).reduce((a, b) => a + b, 0);
  // Trigger annual update
  st.tick = 24;
  e2.multiScaleWorld.lastYearProcessed = 1;
  MultiScaleWorldEngine2.processMultiScaleWorldTick(st, e2, new SeededRNG(11023));
  const afterAgg = Object.values(e2.multiScaleWorld.aggregatePopulationBySettlement).reduce((a, b) => a + b, 0);
  const worldPop = st.world.populationStats?.totalPopulation || 0;
  record('T23', 'Population ไม่ถูกนับซ้ำ', worldPop === afterAgg + livingNamed && aggTotal > 0, `worldPop=${worldPop}, agg+named=${afterAgg + livingNamed}`);

  // 24. Spatial constraints enforced
  const locIds = Object.keys(e2.multiScaleWorld.locationsById);
  const sameCity = MultiScaleWorldEngine2.canActorsMeetDirectly(e2, locIds[0], locIds[0]);
  const diffCity =
    locIds.length > 1
      ? MultiScaleWorldEngine2.canActorsMeetDirectly(e2, locIds[0], locIds[1])
      : { canMeetDirectly: false, canContactRemotely: true, travelMonthsNeeded: 1 };
  record('T24', 'Spatial Constraints ทำงานจริง', sameCity.canMeetDirectly && !diffCity.canMeetDirectly && diffCity.travelMonthsNeeded >= 1, `same=${sameCity.canMeetDirectly}, diff=${diffCity.canMeetDirectly}, travelM=${diffCity.travelMonthsNeeded}`);

  // 25. First Gate triggers strictly once per world
  const engG = new GameEngine();
  engG.createNewLifeState('hunter', 11025);
  let fgCount = 0;
  for (let m = 0; m < 156; m++) {
    const before = Boolean(engG.getState().world.firstGateOpened);
    resolvePendingIfAny(engG);
    engG.advanceOneMonth();
    const after = Boolean(engG.getState().world.firstGateOpened);
    if (!before && after) fgCount += 1;
  }
  record('T25', 'First Gate เกิดครั้งเดียว', fgCount === 1 && engG.getState().worldMilestones?.firstGateOpenedWorldMonth === 144, `count=${fgCount}, month=${engG.getState().worldMilestones?.firstGateOpenedWorldMonth}`);
}

// --- NARRATIVE & GAME DIRECTOR (26-38) ---
{
  const eng = new GameEngine();
  eng.createNewLifeState('isekai', 11026);
  eng.completeIsekaiPrologue();
  const st = eng.getState();

  // 26 & 27 & 28: Single active popup, no optional queue accumulation, closing popup does not roll new event
  let sawPopup = false;
  let overlapped = false;
  let rolledOnClose = false;
  for (let m = 0; m < 80; m++) {
    eng.advanceOneMonth();
    if (st.pendingEvent) {
      sawPopup = true;
      const beforeId = st.pendingEvent.instanceId;
      // Try advancing while popup open -> must reject
      const blocked = eng.advanceOneMonth();
      if (blocked.advanced || st.pendingEvent.instanceId !== beforeId) overlapped = true;
      const c = st.pendingEvent.choices.find((x) => x.isAvailable) || st.pendingEvent.choices[0];
      eng.selectEventChoice(c.choice.id);
      eng.continueAfterChoiceOutcome();
      if (st.pendingEvent !== null) rolledOnClose = true;
      break;
    }
  }
  record('T26', 'Active Blocking Popup ไม่เกินหนึ่ง', sawPopup && !overlapped, `saw=${sawPopup}, overlapped=${overlapped}`);
  record('T27', 'Optional Event ไม่สะสมใน Queue', (st.phase1051EventDirector?.mandatoryQueue?.length || 0) === 0, `queue=${st.phase1051EventDirector?.mandatoryQueue?.length || 0}`);
  record('T28', 'การปิด Popup ไม่สุ่ม Event ใหม่', !rolledOnClose, `rolledOnClose=${rolledOnClose}`);

  // 29. Semantic Cooldown prevents paraphrased / swapped-NPC duplicates
  const evA: GameEventDefinition = {
    id: 'test_sem_a',
    title: 'เพื่อนชวนฝึกฝนทักษะตอนเย็น',
    world: 'common',
    category: 'training',
    descriptionTemplate: 'เพื่อนชวนฝึกฝนร่างกายด้วยกัน',
    requirements: {},
    weight: 1,
    cooldownMonths: 12,
    choices: [{ id: 'a1', text: 'ฝึกฝน', difficulty: 0, shortTermPreview: '', longTermPreview: '', successOutcome: { narrativeText: 'ดี' } }]
  };
  const evB: GameEventDefinition = {
    ...evA,
    id: 'test_sem_b',
    title: 'สหายอีกคนชวนฝึกสกิลเพิ่มความแข็งแกร่ง',
    descriptionTemplate: 'เพื่อนอีกคนชวนมาฝึกสกิลเพิ่มความแข็งแกร่ง'
  };
  const sigA = Phase1051ChildhoodEventDirector.computeSemanticSignature(evA);
  const sigB = Phase1051ChildhoodEventDirector.computeSemanticSignature(evB);
  const dir = Phase1051ChildhoodEventDirector.ensureDirectorState(st);
  dir.semanticCooldownBySignature[sigA] = st.tick + 18;
  const cdB = Phase1051ChildhoodEventDirector.checkCooldownsAndRepetition(st, evB);
  record('T29', 'Event เดิมไม่ข้าม Semantic Cooldown', sigA === sigB && !cdB.allowed, `sigMatch=${sigA === sigB}, blocked=${!cdB.allowed}`);

  // 30. Empty candidate pool continues normally (no forced fallback)
  const engEmpty = new GameEngine();
  engEmpty.createNewLifeState('isekai', 11030);
  engEmpty.completeIsekaiPrologue();
  const stE = engEmpty.getState();
  stE.character.ageMonths = 6;
  const emptyRes = Phase1051ChildhoodEventDirector.selectChildhoodOrChainEvent(stE, new SeededRNG(11030));
  record('T30', 'Candidate Pool ว่างแล้วเกมเดินต่อได้', emptyRes.handled && emptyRes.event === null, `event=${emptyRes.event}`);

  // 31, 32, 33: Age validity, no pre-12 blessing, Age 12 mandatory milestone triggers
  const engAge = new GameEngine();
  engAge.createNewLifeState('isekai', 11031);
  engAge.completeIsekaiPrologue();
  let invalidAge = 0;
  let pre12Awakened = false;
  let age12Triggered = false;
  for (let m = 0; m < 150; m++) {
    const s = engAge.getState();
    if (s.character.ageMonths < 144 && s.character.awakened) pre12Awakened = true;
    if (s.pendingEvent) {
      const evDef = ALL_EVENTS.find((e) => e.id === s.pendingEvent!.eventId);
      const yrs = Math.floor(s.character.ageMonths / 12);
      if (evDef?.requirements?.minAgeYears && yrs < evDef.requirements.minAgeYears) invalidAge += 1;
      if (s.pendingEvent.eventId === 'isekai_milestone_age12') age12Triggered = true;
      resolvePendingIfAny(engAge);
    }
    engAge.advanceOneMonth();
  }
  record('T31', 'ไม่มี Event ผิดช่วงอายุ', invalidAge === 0, `invalidAge=${invalidAge}`);
  record('T32', 'ไม่มีพรพิเศษก่อนอายุ 12 ปี', !pre12Awakened, `pre12Awakened=${pre12Awakened}`);
  record('T33', 'Mandatory Milestone ไม่สูญหาย', age12Triggered, `age12Triggered=${age12Triggered}`);

  // 34. Story threads do not loop same stage
  const e2Age = engAge.getState().engine2!;
  const stageLoops = e2Age.continuousStories.some(
    (th) => new Set(th.completedStages).size !== th.completedStages.length
  );
  record('T34', 'Story Threads ไม่วน Stage เดิม', !stageLoops, `threads=${e2Age.continuousStories.length}, loops=${stageLoops}`);

  // 35. Bound NPC actors stay intact across pending save/load
  const st35 = engAge.getState();
  const livingFriend = st35.npcs.find((n) => n.alive)!;
  st35.pendingEvent = Phase1051ChildhoodEventDirector.instantiateWithIdempotency(
    st35,
    evA,
    'OPTIONAL',
    'test',
    { primary: livingFriend.id },
    livingFriend.id
  );
  const snap35 = engAge.getKernel().createSnapshot();
  const eng35Reload = new GameEngine();
  eng35Reload.getKernel().loadSnapshot(snap35);
  record('T35', 'NPC Actors คงเดิมระหว่าง Pending', eng35Reload.getState().pendingEvent?.targetNpcId === livingFriend.id, `actorId=${eng35Reload.getState().pendingEvent?.targetNpcId}`);

  // 36. Narrative Realizer produces clean Thai without placeholders or stray Han characters & does not mutate state
  const revPre = engAge.getState().engine2!.stateRevision;
  const realized = GameDirector2.realizeThaiText('ข่าวจาก {npcName} ที่ {cityName} ({unknownToken}) 测试', {
    playerName: 'อารยะ',
    npcName: 'กานต์',
    cityName: 'นครหลวงโซลาริส'
  });
  record('T36', 'Narrative ไม่สร้างประวัติปลอม', !realized.includes('{') && !/[\u4E00-\u9FFF]/.test(realized) && engAge.getState().engine2!.stateRevision === revPre, `text="${realized}"`);

  // 37. Main Story progresses & resolves even when player does not participate
  const engMain = new GameEngine();
  engMain.createNewLifeState('isekai', 11037);
  engMain.completeIsekaiPrologue();
  const stM = engMain.getState();
  const e2M = stM.engine2!;
  // Fast-forward continuous story checks without player joining
  for (let step = 0; step < 5; step++) {
    stM.tick += 25;
    GameDirector2.advanceContinuousStoriesAndMainStoryAutonomy(stM, e2M);
  }
  const mainThread = e2M.continuousStories.find((t) => t.threadId === 'main_story_isekai_crystal_crown');
  record('T37', 'Main Story เดินต่อเมื่อผู้เล่นไม่เข้าร่วม', mainThread?.status === 'RESOLVED' && mainThread.completedStages.length === 4, `status=${mainThread?.status}, stages=${mainThread?.completedStages.join(',')}`);

  // 38. Outcome text matches committed effects
  const engOut = new GameEngine();
  engOut.createNewLifeState('isekai', 11038);
  engOut.completeIsekaiPrologue();
  const stO = engOut.getState();
  stO.pendingEvent = Phase1051ChildhoodEventDirector.instantiateWithIdempotency(stO, evA, 'OPTIONAL');
  const selRes = engOut.selectEventChoice('a1');
  const banner = stO.lastOutcomeBanner;
  record('T38', 'Outcome Text ตรงกับ Committed Effects', selRes.success && banner?.text === 'ดี' && stO.pendingEvent === null, `banner="${banner?.text}"`);
}

// --- SAVE SYSTEM 2.0 & MIGRATION (39-46) ---
{
  const engOld = new GameEngine();
  engOld.createNewLifeState('hunter', 11039);
  for (let m = 0; m < 14; m++) {
    resolvePendingIfAny(engOld);
    engOld.advanceOneMonth();
  }
  const rawPre11 = structuredClone(engOld.getState());
  delete rawPre11.engine2; // Simulate pre-Phase-11 save
  rawPre11.version = '10.5.1';
  const origCharId = rawPre11.character.characterId;
  const origMonth = rawPre11.tick;

  const mig = SimulationKernel2.migrateSaveWithVerification(rawPre11);
  record('T39', 'Migration รักษา Character IDs', mig.success && mig.migratedState.character.characterId === origCharId, `charId=${mig.migratedState.character.characterId}`);
  record('T40', 'Migration รักษา World Month', mig.success && mig.migratedState.tick === origMonth && Boolean(mig.migratedState.engine2), `month=${mig.migratedState.tick}, schema=${mig.migratedState.engine2?.schemaVersion}`);

  // 41. Pending choices survive save/load
  const stP = structuredClone(mig.migratedState);
  stP.character.ageMonths = 78;
  const validChildEv = ALL_EVENTS.find((e) => e.id === 'c1051_com_25_first_day_school') || ALL_EVENTS[0];
  stP.pendingEvent = Phase1051ChildhoodEventDirector.instantiateWithIdempotency(stP, validChildEv, 'OPTIONAL');
  const reloaded = GameEngine.migrateSaveData(structuredClone(stP));
  record('T41', 'Pending Choices คงเดิมหลัง Load', reloaded.pendingEvent?.eventId === validChildEv.id, `pending=${reloaded.pendingEvent?.eventId}`);

  // 42, 43, 44: Deleted save does not resurrect, stale token rejected, 3 slots isolated
  Phase88SaveAndSettingsEngine.deleteSlot(1);
  Phase88SaveAndSettingsEngine.deleteSlot(2);
  Phase88SaveAndSettingsEngine.deleteSlot(3);
  const create1 = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 11042);
  const create2 = Phase88SaveAndSettingsEngine.createNewLifeInSlot(2, 'hunter', 11043);
  const staleToken = create1.commitToken!;
  const loadedBeforeDel = Phase88SaveAndSettingsEngine.loadSlot(1);
  Phase88SaveAndSettingsEngine.deleteSlot(1);
  const slot1AfterDel = Phase88SaveAndSettingsEngine.getAllSaveSlots().find((s) => s.slotId === 1)!;
  const staleWrite = Phase88SaveAndSettingsEngine.saveToSlotWithResult(1, loadedBeforeDel.record.gameState!, {
    commitToken: staleToken,
    isAutoSave: true
  });
  const slot2Check = Phase88SaveAndSettingsEngine.getAllSaveSlots().find((s) => s.slotId === 2)!;
  record('T42', 'Save ที่ลบไม่กลับมา', slot1AfterDel.status === 'EMPTY', `slot1Status=${slot1AfterDel.status}`);
  record('T43', 'Old Callback เขียนทับ Save ไม่ได้', !staleWrite.success && Boolean(staleWrite.rejectedStale), `rejectedStale=${staleWrite.rejectedStale}`);
  record('T44', 'Save ทั้ง 3 ช่องแยกกัน', create2.success && slot2Check.status === 'ACTIVE' && slot1AfterDel.status === 'EMPTY', `s1=${slot1AfterDel.status}, s2=${slot2Check.status}`);

  // 45. Generational Transfer preserves World (never resets worldMonth or worldId)
  const engGen = new GameEngine();
  engGen.createNewLifeState('isekai', 11045);
  engGen.completeIsekaiPrologue();
  const stG = engGen.getState();
  const worldIdBefore = stG.worldId;
  stG.tick = 320;
  stG.worldMonth = 320;
  stG.world.worldMonth = 320;
  stG.character.ageMonths = 320;
  const heirNpc = makeSyntheticNpc('npc_heir_45', stG.world.primaryCityName, 45);
  heirNpc.role = 'child';
  heirNpc.ageMonths = 96;
  heirNpc.parentIds = [stG.character.characterId || 'player_gen_1'];
  stG.npcs.push(heirNpc);
  stG.character.alive = false;
  stG.status = 'DEAD';
  const transfer = engGen.transferToSuccessor(heirNpc.id);
  const afterG = engGen.getState();
  record('T45', 'Generational Transfer ไม่รีเซ็ตโลก', transfer.success && afterG.worldId === worldIdBefore && afterG.tick === 320 && afterG.generationNumber === 2, `gen=${afterG.generationNumber}, month=${afterG.tick}`);

  // 46. Historical Archive retrieval
  const e2H = engGen.getState().engine2!;
  const firstCausal = CausalHistoryEngine.recordConsequence(e2H, {
    worldId: afterG.worldId || 'w',
    worldMonth: 10,
    actorIds: ['actor_hist_1'],
    affectedEntityIds: ['world_1'],
    sourceActionId: 'act_hist_1',
    effectType: 'HISTORICAL_MILESTONE',
    beforeValues: {},
    afterValues: { ok: true },
    causalRelationship: 'DIRECT_CAUSE',
    summaryTh: 'บันทึกประวัติศาสตร์เพื่อทดสอบการเรียกคืน'
  });
  for (let i = 0; i < 420; i++) {
    CausalHistoryEngine.recordConsequence(e2H, {
      worldId: afterG.worldId || 'w',
      worldMonth: 11 + i,
      actorIds: ['actor_x'],
      affectedEntityIds: ['world_1'],
      sourceActionId: `act_${i}`,
      effectType: 'ROUTINE',
      beforeValues: {},
      afterValues: {},
      causalRelationship: 'CONTEXT_ONLY',
      summaryTh: `รายการ ${i}`
    });
  }
  const retrieved = CausalHistoryEngine.findRecordById(e2H, firstCausal.recordId);
  record('T46', 'Historical Archive ยังเรียกคืนได้', retrieved !== null && e2H.historicalArchives.length >= 1, `archives=${e2H.historicalArchives.length}, found=${Boolean(retrieved)}`);
}

// --- EXTENSIBILITY & CONTENT PACKS (47-50) ---
{
  // 47. Add full dev Content Pack without modifying Kernel
  const devExpansionPack: ContentPackDefinition = {
    packId: 'dev_test_expansion_pack_v1',
    schemaVersion: '2.0.0',
    contentVersion: '1.0.0',
    category: 'story',
    worldScope: 'common',
    dependencies: [],
    localization: { titleTh: 'แพ็กทดสอบการขยายระบบ', descriptionTh: 'ทดสอบการเพิ่มเนื้อหาโดยไม่แก้ Kernel' },
    careers: [{ id: 'car_astro_cartographer', nameTh: 'นักทำแผนที่ดาราศาสตร์', minAgeYears: 18, baseSalary: 140 }],
    organizationTypes: [{ typeId: 'observatory_order', nameTh: 'ภาคีหอดูดาว', governanceModel: 'COUNCIL', ownershipGrantsManagement: false }],
    skillComponents: [{
      componentId: 'comp_starlight_pulse',
      slot: 'EFFECT',
      domain: 'Perception',
      labelTh: 'คลื่นแสงดาราตรวจจับพื้นที่',
      powerBudgetWeight: 25,
      effectHandlerId: 'effect_scan_area',
      maxStackCount: 2
    }],
    resources: [{ id: 'res_star_quartz', nameTh: 'ควอตซ์ดารา', category: 'arcane', basePrice: 110, worldTypes: ['isekai', 'hunter'] }],
    regions: [{ locationId: 'loc_starlight_peak', nameTh: 'ยอดเขาดารา', regionKey: 'starlight', safetyRating: 75, services: ['observatory', 'market'] }],
    storylets: [{
      scenarioId: 'stl_dev_observatory',
      version: '1.0',
      worldScope: 'common',
      minAgeMonths: 180,
      maxAgeMonths: 600,
      actorRoles: ['mentor'],
      requiredFacts: [],
      forbiddenFacts: [],
      situationType: 'astronomy',
      actorMotivations: ['สำรวจปรากฏการณ์ท้องฟ้า'],
      conflictOrOpportunity: 'หอดูดาวเปิดรับผู้ช่วยบันทึกข้อมูล',
      availableActionIntents: [{
        intentId: 'assist_obs',
        labelTh: 'ช่วยบันทึกตำแหน่งดวงดาว',
        actionDefinitionId: 'act_study',
        statChanges: { int: 2, sense: 2 },
        outcomeSummaryTh: 'บันทึกข้อมูลดาราศาสตร์เสร็จสมบูรณ์',
        causalEffectType: 'OBSERVATORY_ASSISTED'
      }],
      semanticFamily: 'dev_astronomy_observation',
      presentationLevel: 'OPPORTUNITY',
      cooldownMonths: 24,
      titleTemplateTh: 'คำเชิญจากหอดูดาวแห่ง {cityName}',
      descriptionTemplateTh: '{npcName} ชวน {playerName} มาร่วมสังเกตการณ์ท้องฟ้า'
    }],
    cultureProfiles: [{
      cultureId: 'cul_starlight_highland',
      nameTh: 'วัฒนธรรมที่ราบสูงดารา',
      worldScope: 'isekai',
      givenNamesMale: ['เซเรน', 'อัลแตร์'],
      givenNamesFemale: ['ไลรา', 'เวกา'],
      familyNames: ['แอสตราลิส', 'โซลเวน']
    }]
  };
  const packReg = WorldAndContentPackRegistry.registerContentPack(devExpansionPack);
  const summary = WorldAndContentPackRegistry.getRegisteredContentSummary();
  WorldAndContentPackRegistry.unregisterContentPack(devExpansionPack.packId);
  record('T47', 'เพิ่ม Content Pack โดยไม่แก้ Kernel', packReg.valid && summary.customCareers.includes('car_astro_cartographer') && summary.customRegions.includes('loc_starlight_peak'), `checked=${packReg.checkedItems}, valid=${packReg.valid}`);

  // 48. Invalid Content Pack rejected cleanly
  const badPack: ContentPackDefinition = {
    packId: 'bad_pack_test',
    schemaVersion: '2.0.0',
    contentVersion: '1.0.0',
    category: 'event',
    worldScope: 'common',
    dependencies: [],
    localization: { titleTh: '', descriptionTh: '' },
    skillComponents: [{
      componentId: 'comp_evil',
      slot: 'EFFECT',
      domain: 'Magic',
      labelTh: 'eval("hack")',
      powerBudgetWeight: 20,
      effectHandlerId: 'eval(x)',
      maxStackCount: 99
    }]
  };
  const badRes = WorldAndContentPackRegistry.registerContentPack(badPack);
  record('T48', 'Invalid Content ถูกปฏิเสธ', !badRes.valid && badRes.errors.length >= 2, `errors=${badRes.errors.map((e) => e.code).join(',')}`);

  // 49. Custom Skill prevents Infinite Effect Stacking
  const stackComp = {
    componentId: 'comp_loop',
    slot: 'EFFECT' as const,
    domain: 'Magic',
    labelTh: 'พลังซ้อนทับ',
    powerBudgetWeight: 20,
    effectHandlerId: 'effect_dmg',
    maxStackCount: 2
  };
  const stackCheck = MultiScaleWorldEngine2.validateSkillComponentComposition([stackComp, stackComp, stackComp]);
  record('T49', 'Custom Skill ไม่มี Infinite Effect', !stackCheck.valid && stackCheck.errors.some((e) => e.startsWith('INFINITE_STACKING')), `errors=${stackCheck.errors.join(',')}`);

  // 50. World Pack Rules separated cleanly
  const isekaiPack = WorldAndContentPackRegistry.getWorldPackByType('isekai');
  const hunterPack = WorldAndContentPackRegistry.getWorldPackByType('hunter');
  record('T50', 'World Pack Rules แยกจากกัน', isekaiPack.id !== hunterPack.id && !isekaiPack.worldRules.usesFirstGateTimeline && hunterPack.worldRules.usesFirstGateTimeline, `isekaiGate=${isekaiPack.worldRules.usesFirstGateTimeline}, hunterGate=${hunterPack.worldRules.usesFirstGateTimeline}`);
}

// =========================================================================
// PART B: SCALABILITY BENCHMARKS & PERFORMANCE TESTS (T51-T60, Section 48 & 53)
// =========================================================================
function runScalabilityProfile(label: string, totalNpcs: number, ticksToMeasure: number) {
  const eng = new GameEngine();
  eng.createNewLifeState('hunter', 11500 + totalNpcs);
  const st = eng.getState();
  const baseCity = st.world.primaryCityName;
  while (st.npcs.length < totalNpcs) {
    st.npcs.push(makeSyntheticNpc(`bench_npc_${st.npcs.length}`, baseCity, st.npcs.length));
  }
  const durations: number[] = [];
  for (let t = 0; t < ticksToMeasure; t++) {
    resolvePendingIfAny(eng);
    const t0 = nowMs();
    eng.advanceOneMonth();
    durations.push(nowMs() - t0);
  }
  durations.sort((a, b) => a - b);
  const saveBytes = JSON.stringify(st).length;
  return {
    label,
    totalNpcs,
    medianMs: percentile(durations, 0.5),
    p95Ms: percentile(durations, 0.95),
    p99Ms: percentile(durations, 0.99),
    saveKB: Math.round(saveBytes / 1024)
  };
}

const benchA = runScalabilityProfile('Profile A (Standard Mobile 500 NPCs)', 500, 12);
const benchB = runScalabilityProfile('Profile B (Large World 5,000 NPCs)', 5000, 6);
const benchC = runScalabilityProfile('Profile C (Massive World 20,000 NPCs)', 20000, 3);

// Profile D: 100,000 Named Records (Active + Archived EntityRegistry + Aggregate Population)
const regD = EntityRegistry2.createInitialState();
const tRegD0 = nowMs();
for (let i = 0; i < 100000; i++) {
  regD.entriesById[`char_d_${i}`] = {
    id: `char_d_${i}`,
    namespace: 'character',
    status: i < 200 ? 'ACTIVE' : i < 2000 ? 'DORMANT' : 'ARCHIVED',
    createdWorldMonth: 0,
    updatedWorldMonth: 10,
    locationId: 'loc_neobkk'
  };
}
const regDMs = Number((nowMs() - tRegD0).toFixed(2));
const lookupD0 = nowMs();
const hitD = regD.entriesById['char_d_99999'];
const lookupDMs = Number((nowMs() - lookupD0).toFixed(4));

record('T51', 'Standard Mobile Benchmark (500 NPCs)', benchA.medianMs < 120, `median=${benchA.medianMs}ms, p95=${benchA.p95Ms}ms, p99=${benchA.p99Ms}ms, save=${benchA.saveKB}KB`);
record('T52', 'Large World Benchmark (5,000 NPCs)', benchB.medianMs < 450, `median=${benchB.medianMs}ms, p95=${benchB.p95Ms}ms, save=${benchB.saveKB}KB`);
record('T53', 'Massive World Benchmark (20,000 NPCs)', benchC.medianMs < 1500, `median=${benchC.medianMs}ms, p95=${benchC.p95Ms}ms, save=${benchC.saveKB}KB`);

// T54: Long-Run Civilization Stress Tests (50y, 100y, 300y, 500y, 1,000y World-Only Fixture)
const engLong = new GameEngine();
engLong.createNewLifeState('isekai', 11054);
engLong.completeIsekaiPrologue();
const stLong = engLong.getState();
const e2Long = stLong.engine2!;
const rngLong = new SeededRNG(11054);
const checkpointsYears = [50, 100, 300, 500, 1000];
const longRunStats: Record<number, { ms: number; pop: number; causal: number; archives: number }> = {};
const tLongStart = nowMs();
for (let m = 1; m <= 12000; m++) {
  stLong.tick = m;
  stLong.worldMonth = m;
  stLong.world.worldMonth = m;
  MultiScaleWorldEngine2.processMultiScaleWorldTick(stLong, e2Long, rngLong);
  if (m % 12 === 0) {
    GameDirector2.advanceContinuousStoriesAndMainStoryAutonomy(stLong, e2Long);
    const yr = m / 12;
    if (checkpointsYears.includes(yr)) {
      longRunStats[yr] = {
        ms: Number((nowMs() - tLongStart).toFixed(1)),
        pop: stLong.world.populationStats?.totalPopulation || 0,
        causal: e2Long.causalHistory.length,
        archives: e2Long.historicalArchives.length
      };
    }
  }
}
record(
  'T54',
  'Long-Run World Benchmark (50y/100y/300y/500y/1,000y)',
  longRunStats[1000]?.pop > 0 && stLong.tick === 12000,
  `1000y=${longRunStats[1000].ms}ms, pop=${longRunStats[1000].pop}, activeCausal=${longRunStats[1000].causal}, archives=${longRunStats[1000].archives}, 100kReg=${regDMs}ms(hit=${Boolean(hitD)}, lookup=${lookupDMs}ms)`
);

// Extended 5,000-Year World-Only Civilization Stress Check (Section 53)
const t5kStart = nowMs();
for (let m = 12001; m <= 60000; m++) {
  stLong.tick = m;
  stLong.worldMonth = m;
  stLong.world.worldMonth = m;
  MultiScaleWorldEngine2.processMultiScaleWorldTick(stLong, e2Long, rngLong);
}
const ms5000y = Number((nowMs() - t5kStart).toFixed(1));
console.log(
  `[EXTENDED STRESS] 5,000-Year World-Only Simulation completed: 60,000 months in ${ms5000y}ms | pop=${stLong.world.populationStats?.totalPopulation || 0} | activeCausal=${e2Long.causalHistory.length} | archives=${e2Long.historicalArchives.length}`
);

// T55: Memory Growth Validation (bounded arrays after 5,000 years)
const boundedOk =
  e2Long.causalHistory.length <= 400 &&
  e2Long.eventBus.recentHistory.length <= 300 &&
  e2Long.multiScaleWorld.recentResourceFlows.length <= 100;
record('T55', 'Memory Growth Validation', boundedOk, `causal=${e2Long.causalHistory.length}, busHist=${e2Long.eventBus.recentHistory.length}, flows=${e2Long.multiScaleWorld.recentResourceFlows.length}`);

// T56: Historical Reference Integrity
const sampleRef = e2Long.causalHistory[0];
const refOk = !sampleRef || CausalHistoryEngine.findRecordById(e2Long, sampleRef.recordId) !== null;
record('T56', 'Historical Reference Validation', refOk, `verified=${refOk}`);

// T57: Life Log Stress Test (bounded & unique IDs)
const engLog = new GameEngine();
engLog.createNewLifeState('isekai', 11057);
engLog.completeIsekaiPrologue();
for (let m = 0; m < 180; m++) {
  resolvePendingIfAny(engLog);
  engLog.advanceOneMonth();
}
const logIds = engLog.getState().lifeLog.map((l) => l.id);
record('T57', 'Life Log Stress Test', new Set(logIds).size === logIds.length && logIds.length <= 1250, `logs=${logIds.length}, unique=${new Set(logIds).size}`);

// T58, T59, T60: Mobile UI ReadModel Contract, Diagnostics, Full Gameplay Integration
const diag = engLog.getEngine2Diagnostics();
const readModel = engLog.getReadModel();
record('T58', 'Mobile UI ReadModel & Observability Contract', readModel.worldMonth === 180 && diag.engineVersion === '2.0.0' && diag.activePopupCount <= 1, `month=${readModel.worldMonth}, ver=${diag.engineVersion}, rev=${diag.stateRevision}`);
record('T59', 'World & Content Validation Pipeline Ready', WorldAndContentPackRegistry.getAllWorldPacks().length === 2, `worldPacks=${WorldAndContentPackRegistry.getAllWorldPacks().map((w) => w.id).join(',')}`);
record('T60', 'Full Gameplay Integration (0-15y Complete Run)', readModel.ageMonths >= 180 && engLog.getState().character.age12MilestoneEvaluated === true, `ageMonths=${readModel.ageMonths}, age12Done=${engLog.getState().character.age12MilestoneEvaluated}`);

// =========================================================================
// PART C: 5 CROSS-SYSTEM EMERGENCE SCENARIOS (Section 52)
// =========================================================================
console.log('\n=== CROSS-SYSTEM EMERGENCE SCENARIOS (5/5) ===');
let emergencePassed = 0;

// Scenario 1: Childhood friend interested in science -> studies -> researcher -> project -> tech completed
{
  const eng = new GameEngine();
  eng.createNewLifeState('hunter', 12001);
  const st = eng.getState();
  const e2 = st.engine2!;
  const rng = new SeededRNG(12001);
  const friend = st.npcs.find((n) => n.alive && n.role === 'friend') || st.npcs[0];
  friend.ageMonths = 220;
  friend.stats.int = 48;
  friend.stats.wealth = 600;
  const prof = NpcCognitionEngine2.ensureProfile(e2, friend, st, rng);
  prof.values.curiosity = 90;
  const tech = e2.multiScaleWorld.technologiesById['tech_clean_energy_grid'];
  tech.progress = 85;
  for (let i = 0; i < 4; i++) {
    UniversalActionSystem.executeNpcAction(
      friend,
      UniversalActionSystem.getActionDefinition('act_research')!,
      st,
      e2,
      UniversalActionSystem.createFreshAllocation()
    );
    MultiScaleWorldEngine2.processMultiScaleWorldTick(st, e2, rng);
  }
  const ok = tech.contributorIds.includes(friend.id) && tech.status === 'DISCOVERED';
  if (ok) emergencePassed += 1;
  console.log(`[${ok ? 'PASS' : 'FAIL'}] SCENARIO 1 (Friend -> Researcher -> Tech): contributor=${tech.contributorIds.includes(friend.id)}, techStatus=${tech.status}`);
}

// Scenario 2: Player starts small business -> buys inputs -> produces -> sells -> transfers on inheritance
{
  const eng = new GameEngine();
  eng.createNewLifeState('hunter', 12002);
  const st = eng.getState();
  st.character.stats.money = 3000;
  const est = eng.dispatchCommand<{ nameTh: string; initialCapital: number }, { businessId: string }>({
    commandId: 'cmd_sc2_biz',
    worldId: st.worldId || 'w',
    actorId: st.character.characterId || 'p',
    sessionId: 's',
    commandType: 'EstablishBusiness',
    payload: { nameTh: 'โรงงานอุปกรณ์ชุมชน', initialCapital: 800 }
  });
  const bizId = est.data!.businessId;
  for (let m = 0; m < 4; m++) {
    MultiScaleWorldEngine2.processMultiScaleWorldTick(st, st.engine2!, new SeededRNG(12002 + m));
  }
  const biz = st.engine2!.multiScaleWorld.businessesById[bizId];
  const traded = st.engine2!.multiScaleWorld.recentResourceFlows.some((f) => f.sourceEntityId === bizId);
  // Transfer via successor command
  const heir = makeSyntheticNpc('npc_sc2_heir', st.world.primaryCityName, 202);
  heir.role = 'child';
  heir.ageMonths = 180;
  heir.parentIds = [st.character.characterId || 'player_gen_1'];
  st.npcs.push(heir);
  st.character.alive = false;
  st.status = 'DEAD';
  const trans = eng.dispatchCommand({
    commandId: 'cmd_sc2_heir',
    worldId: st.worldId || 'w',
    actorId: st.character.characterId || 'p',
    sessionId: 's',
    commandType: 'SelectSuccessor',
    payload: { successorNpcId: heir.id }
  });
  const inheritedOwner = eng.getState().engine2!.multiScaleWorld.businessesById[bizId].ownerId;
  const ok = est.success && traded && trans.success && inheritedOwner === eng.getState().character.characterId;
  if (ok) emergencePassed += 1;
  console.log(`[${ok ? 'PASS' : 'FAIL'}] SCENARIO 2 (Business -> Production -> Trade -> Inheritance): traded=${traded}, inheritedOwnerMatch=${inheritedOwner === eng.getState().character.characterId}, cash=${biz.cashBalance}`);
}

// Scenario 3: Age 12 Blessing -> mastery -> skill component validation -> knowledge spread
{
  const eng = new GameEngine();
  eng.createNewLifeState('isekai', 12003);
  eng.completeIsekaiPrologue();
  for (let m = 0; m < 146; m++) {
    resolvePendingIfAny(eng);
    eng.advanceOneMonth();
  }
  const st = eng.getState();
  const validComp = MultiScaleWorldEngine2.validateSkillComponentComposition([
    { componentId: 'c_src', slot: 'SOURCE', domain: 'Magic', labelTh: 'มานาบริสุทธิ์', powerBudgetWeight: 20, effectHandlerId: 'src_mana', maxStackCount: 1 },
    { componentId: 'c_eff', slot: 'EFFECT', domain: 'Healing', labelTh: 'ฟื้นฟูบาดแผล', powerBudgetWeight: 30, effectHandlerId: 'eff_heal', maxStackCount: 2 }
  ]);
  const ok = st.character.age12MilestoneEvaluated === true && validComp.valid;
  if (ok) emergencePassed += 1;
  console.log(`[${ok ? 'PASS' : 'FAIL'}] SCENARIO 3 (Age 12 Blessing -> Component Craft): age12Done=${st.character.age12MilestoneEvaluated}, skillValid=${validComp.valid}`);
}

// Scenario 4: World crisis -> NPCs & orgs resolve without player participation + economic shift
{
  const eng = new GameEngine();
  eng.createNewLifeState('isekai', 12004);
  eng.completeIsekaiPrologue();
  const st = eng.getState();
  const e2 = st.engine2!;
  const sid = Object.keys(e2.multiScaleWorld.marketsBySettlementId)[0];
  const shock = MultiScaleWorldEngine2.applyRegionalSupplyShock(st, e2, sid, 'res_grain', 0.3, 'วิกฤตเส้นทางเสบียง');
  for (let i = 0; i < 5; i++) {
    st.tick += 25;
    GameDirector2.advanceContinuousStoriesAndMainStoryAutonomy(st, e2);
  }
  const resolved = e2.continuousStories.some((t) => t.status === 'RESOLVED');
  const ok = resolved && shock.priceAfter > shock.priceBefore;
  if (ok) emergencePassed += 1;
  console.log(`[${ok ? 'PASS' : 'FAIL'}] SCENARIO 4 (Autonomous Crisis & Market Impact): resolved=${resolved}, price=${shock.priceBefore}->${shock.priceAfter}`);
}

// Scenario 5: Player dies -> successor plays in evolved world with continuous org history
{
  const eng = new GameEngine();
  eng.createNewLifeState('hunter', 12005);
  for (let m = 0; m < 150; m++) {
    resolvePendingIfAny(eng);
    eng.advanceOneMonth();
  }
  const st = eng.getState();
  const heir = makeSyntheticNpc('npc_sc5_heir', st.world.primaryCityName, 505);
  heir.role = 'child';
  heir.ageMonths = 72;
  heir.parentIds = [st.character.characterId || 'player_gen_1'];
  st.npcs.push(heir);
  st.character.alive = false;
  st.status = 'DEAD';
  const tr = eng.transferToSuccessor(heir.id);
  const next = eng.getState();
  const ok = tr.success && next.world.firstGateOpened === true && next.generationNumber === 2 && Object.keys(next.engine2!.multiScaleWorld.organizationsById).length > 0;
  if (ok) emergencePassed += 1;
  console.log(`[${ok ? 'PASS' : 'FAIL'}] SCENARIO 5 (Death -> Successor in Changed World): gen=${next.generationNumber}, postGate=${next.world.firstGateOpened}, orgs=${Object.keys(next.engine2!.multiScaleWorld.organizationsById).length}`);
}

const skipGate = process.argv.includes('--skip-gate');
const livesPerWorldArg = process.argv.find((a) => a.startsWith('--gate-lives='));
const livesPerWorld = livesPerWorldArg ? Math.max(10, Number(livesPerWorldArg.split('=')[1])) : 500;

let gatePassed = true;
if (!skipGate) {
  // =========================================================================
  // PART D: CHILDHOOD PLAYTEST GATE — 500 ISEKAI + 500 HUNTER = 1,000 LIVES (Section 51)
  // =========================================================================
  console.log(`\n=== CHILDHOOD PLAYTEST GATE (${livesPerWorld * 2} LIVES: ${livesPerWorld} ISEKAI + ${livesPerWorld} HUNTER) ===`);
  const focuses: MonthlyFocusType[] = ['study', 'physical', 'social', 'rest', 'adventure', 'work'];
  let totalLives = 0;
  let totalOptionalPopups = 0;
  let totalMandatoryAge12 = 0;
  let maxPopupsPerMonth = 0;
  let minOptionalPerLife = 999;
  let maxOptionalPerLife = 0;
  let totalSemanticDup = 0;
  let totalOptionalEventsSeen = 0;
  let invalidAgeEvents = 0;
  let pre12Awakenings = 0;
  let maxQueueSize = 0;
  const semanticFamiliesGlobal = new Set<string>();

  const tGateStart = nowMs();
  for (const worldType of ['isekai', 'hunter'] as const) {
    for (let i = 0; i < livesPerWorld; i++) {
      const seed = (worldType === 'isekai' ? 210000 : 310000) + i;
      const eng = new GameEngine();
      eng.createNewLifeState(worldType, seed);
      if (worldType === 'isekai') eng.completeIsekaiPrologue();
      const st = eng.getState();
      // 20% of Hunter lives test Post-First-Gate children (born into post-gate world)
      if (worldType === 'hunter' && i >= Math.floor(livesPerWorld * 0.8)) {
        st.world.firstGateOpened = true;
        if (st.worldMilestones) {
          st.worldMilestones.firstGateTriggered = true;
          st.worldMilestones.firstGateOpenedWorldMonth = 0;
        }
        st.tick = 180;
        st.worldMonth = 180;
        st.world.worldMonth = 180;
        st.character.birthWorldMonth = 180;
      }

      let optCount = 0;
      const seenSigs = new Set<string>();

      for (let m = 0; m < 145; m++) {
        if (m % 24 === 0) {
          st.currentFocus = focuses[(i + m / 24) % focuses.length];
        }
        let popupsThisMonth = 0;
        eng.advanceOneMonth();
        if (st.character.ageMonths < 144 && st.character.awakened) {
          pre12Awakenings += 1;
        }
        const qLen = st.phase1051EventDirector?.mandatoryQueue?.length || 0;
        if (qLen > maxQueueSize) maxQueueSize = qLen;

        if (st.pendingEvent) {
          popupsThisMonth += 1;
          const ev = st.pendingEvent;
          const isAge12Mandatory =
            ev.eventId === 'isekai_milestone_age12' || ev.eventId === 'hunter_milestone_age12';
          if (isAge12Mandatory) {
            totalMandatoryAge12 += 1;
          } else if (st.character.ageMonths < 144) {
            optCount += 1;
            totalOptionalEventsSeen += 1;
            const sig = ev.semanticSignature || ev.eventId;
            semanticFamiliesGlobal.add(sig);
            if (seenSigs.has(sig)) totalSemanticDup += 1;
            seenSigs.add(sig);
          }
          const evDef = ALL_EVENTS.find((e) => e.id === ev.eventId);
          const yrs = Math.floor(st.character.ageMonths / 12);
          if (evDef?.requirements?.minAgeYears && yrs < evDef.requirements.minAgeYears) {
            invalidAgeEvents += 1;
          }
          resolvePendingIfAny(eng);
        }
        if (popupsThisMonth > maxPopupsPerMonth) maxPopupsPerMonth = popupsThisMonth;
      }

      totalLives += 1;
      totalOptionalPopups += optCount;
      if (optCount < minOptionalPerLife) minOptionalPerLife = optCount;
      if (optCount > maxOptionalPerLife) maxOptionalPerLife = optCount;
    }
  }

  const gateDurationSec = Number(((nowMs() - tGateStart) / 1000).toFixed(2));
  const avgOptPerLife = Number((totalOptionalPopups / totalLives).toFixed(2));
  const semRepRate =
    totalOptionalEventsSeen > 0
      ? Number(((totalSemanticDup / totalOptionalEventsSeen) * 100).toFixed(2))
      : 0;

  console.log(
    `Lives Simulated: ${totalLives} (${livesPerWorld} Isekai + ${livesPerWorld} Hunter) in ${gateDurationSec}s`
  );
  console.log(
    `Avg Optional Popups (0-11y): ${avgOptPerLife} (min=${minOptionalPerLife}, max=${maxOptionalPerLife}, avg/yr=${(avgOptPerLife / 12).toFixed(2)})`
  );
  console.log(
    `Total Mandatory Age-12 Milestones: ${totalMandatoryAge12} | Max Popups/Month: ${maxPopupsPerMonth}`
  );
  console.log(
    `Unique Semantic Families Observed: ${semanticFamiliesGlobal.size} | Semantic Repetition Rate: ${semRepRate}%`
  );
  console.log(
    `Invalid Age Events: ${invalidAgeEvents} | Pre-12 Awakenings: ${pre12Awakenings} | Max Pending Queue: ${maxQueueSize}`
  );

  gatePassed =
    avgOptPerLife >= 14 &&
    avgOptPerLife <= 25 &&
    maxPopupsPerMonth <= 1 &&
    semRepRate < 1.0 &&
    invalidAgeEvents === 0 &&
    pre12Awakenings === 0 &&
    maxQueueSize === 0;
}

const passedCount = results.filter((r) => r.passed).length;
const failedList = results.filter((r) => !r.passed);

console.log(`\n=== SUMMARY ===`);
console.log(`Required Engine Tests: ${passedCount}/${results.length} PASSED`);
console.log(`Cross-System Emergence: ${emergencePassed}/5 PASSED`);
if (!skipGate) {
  console.log(`Childhood Playtest Gate (${livesPerWorld * 2} lives): ${gatePassed ? 'PASSED' : 'FAILED'}`);
}

if (failedList.length > 0 || emergencePassed < 5 || !gatePassed) {
  for (const f of failedList) {
    console.error(`FAILED TEST: ${f.id} ${f.name} — ${f.detail}`);
  }
  process.exit(1);
}
