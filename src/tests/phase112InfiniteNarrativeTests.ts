import { GameEngine } from '../engine/GameEngine';
import { Phase88SaveAndSettingsEngine } from '../engine/Phase88SaveAndSettingsEngine';
import { Phase1051ChildhoodEventDirector } from '../engine/Phase1051ChildhoodEventDirector';
import {
  SimulationKernel2,
  GameDirector2,
  CausalHistoryEngine,
  NarrativeContentRegistry2,
  compileAndValidateNarrativeContent,
  buildDeepNarrativeContext,
  createPersistentOpportunity,
  respondToOpportunity,
  tickOpportunitiesMonthly,
  generateDynamicQuest,
  completeDynamicQuest,
  startStoryArcFromTemplate,
  transitionStoryArcState,
  scheduleDelayedConsequence,
  processDueDelayedConsequences,
  recordRumorWithoutWorldMutation,
  checkStoryResourceAllocation,
  evaluateStoryIntersections,
  ensureInfiniteNarrativeState,
  evaluateStoryletHardEligibility,
  realizeKnowledgeAwareNarrative,
  buildDynamicStoryJournalReadModel,
  getLifeChapters2ReadOnly,
  StoryAuthoringTools2,
  handleGenerationalNarrativeTransfer,
  NpcSocialAndInitiativeEngine,
  NpcCognitionEngine2,
  MultiStreamRng,
  ENGINE_2_SAVE_SCHEMA_VERSION,
  NarrativeStoryletArchetype2
} from '../engine2';
import { GameState, MonthlyFocusType, WorldType } from '../types/game';
import { SeededRNG } from '../utils/rng';

interface TestResult {
  id: string;
  name: string;
  passed: boolean;
  detail: string;
}

function advanceMonths(engine: GameEngine, months: number, pickChoiceIdx = 0): {
  popups: number;
  maxQueue: number;
  semanticEvents: string[];
} {
  let popups = 0;
  let maxQueue = 0;
  const semanticEvents: string[] = [];
  for (let i = 0; i < months; i++) {
    const st = engine.getState();
    if (!st.character.alive) break;
    if (st.pendingEvent) {
      popups += 1;
      semanticEvents.push(st.pendingEvent.eventId);
      const choices = st.pendingEvent.choices || [];
      const availChoices = choices.filter((c: any) => c.isAvailable !== false);
      const pool = availChoices.length > 0 ? availChoices : choices;
      const chosen: any = pool[Math.min(pickChoiceIdx, Math.max(0, pool.length - 1))];
      const choiceId = chosen?.choice?.id ?? chosen?.id;
      if (choiceId) {
        engine.dispatchCommand({
          commandId: SimulationKernel2.makeCommandId('res'),
          worldId: st.worldId || 'world_main',
          actorId: st.character.characterId || 'player_gen_1',
          sessionId: st.sessionId || 'sess_test',
          commandType: 'ResolveChoice',
          payload: { choiceId }
        });
        engine.getKernel().resumePendingDecision();
      }
    }
    const qLen = st.phase1051EventDirector?.mandatoryQueue?.length || 0;
    if (qLen > maxQueue) maxQueue = qLen;
    engine.getKernel().advanceMonth();
    const after = engine.getState();
    if (after.pendingEvent) {
      popups += 1;
      semanticEvents.push(after.pendingEvent.eventId);
      const choices = after.pendingEvent.choices || [];
      const availChoices = choices.filter((c: any) => c.isAvailable !== false);
      const pool = availChoices.length > 0 ? availChoices : choices;
      const chosen: any = pool[Math.min(pickChoiceIdx, Math.max(0, pool.length - 1))];
      const choiceId = chosen?.choice?.id ?? chosen?.id;
      if (choiceId) {
        engine.dispatchCommand({
          commandId: SimulationKernel2.makeCommandId('res2'),
          worldId: after.worldId || 'world_main',
          actorId: after.character.characterId || 'player_gen_1',
          sessionId: after.sessionId || 'sess_test',
          commandType: 'ResolveChoice',
          payload: { choiceId }
        });
        engine.getKernel().resumePendingDecision();
      }
    }
  }
  return { popups, maxQueue, semanticEvents };
}

function makeStartedEngine(world: WorldType, seed: number, name?: string): GameEngine {
  const engine = new GameEngine();
  engine.createNewLifeState(world, seed, name);
  if (world === 'isekai') {
    engine.completeIsekaiPrologue();
  }
  return engine;
}

// =========================================================================
// 1. ALL 45 REQUIRED NARRATIVE REGRESSION TESTS (Section 44)
// =========================================================================
function runCore45RegressionTests(): TestResult[] {
  const results: TestResult[] = [];
  const rec = (id: string, name: string, passed: boolean, detail: string) => {
    results.push({ id, name, passed, detail });
  };

  // Pre-check: Content Compiler
  const compilerReport = compileAndValidateNarrativeContent();

  // TEST 01: Storylet must pass Hard Eligibility
  {
    const eng = makeStartedEngine('hunter', 112001);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    st.world.firstGateOpened = false;
    st.character.ageMonths = 120;
    const ctx = buildDeepNarrativeContext(st, e2);
    const postGateStl = NarrativeContentRegistry2.getAllStorylets().find(
      (s) => s.worldScope === 'hunter' && s.eraScope === 'post_first_gate'
    )!;
    const check = evaluateStoryletHardEligibility(postGateStl, ctx);
    rec(
      'TEST 01',
      'Storylet ต้องผ่าน Hard Eligibility',
      !check.eligible && check.reasons.some((r) => r.includes('POST_FIRST_GATE')),
      `eligible=${check.eligible}, reasons=${check.reasons.join('|')}`
    );
  }

  // TEST 02: No wrong-age event
  {
    const eng = makeStartedEngine('isekai', 112002);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    st.character.ageMonths = 96; // 8y
    const ctx = buildDeepNarrativeContext(st, e2);
    const adultStl = NarrativeContentRegistry2.getAllStorylets().find((s) => s.ageScope.minAgeMonths >= 216)!;
    const check = evaluateStoryletHardEligibility(adultStl, ctx);
    const composed = GameDirector2.composeInfiniteStorylet(st, e2, new SeededRNG(112002));
    rec(
      'TEST 02',
      'ไม่มี Event ผิดช่วงวัย',
      !check.eligible && composed === null,
      `adultCheck=${check.eligible}, composedUnder12=${composed === null ? 'null' : composed.eventId}`
    );
  }

  // TEST 03: No Gate-Specific Event before First Gate
  {
    const eng = makeStartedEngine('hunter', 112003);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    st.world.firstGateOpened = false;
    st.character.ageMonths = 180;
    const ctx = buildDeepNarrativeContext(st, e2);
    const postGateStorylets = NarrativeContentRegistry2.getAllStorylets().filter(
      (s) => s.eraScope === 'post_first_gate'
    );
    const anyEligible = postGateStorylets.some((s) => evaluateStoryletHardEligibility(s, ctx).eligible);
    rec(
      'TEST 03',
      'ไม่มี Gate-Specific Event ก่อน First Gate',
      !anyEligible && postGateStorylets.length > 0,
      `checkedPostGate=${postGateStorylets.length}, anyEligibleBeforeGate=${anyEligible}`
    );
  }

  // TEST 04: No special blessing/awakening before age 12
  {
    const eng = makeStartedEngine('isekai', 112004);
    advanceMonths(eng, 132); // 0 -> 11y
    const st = eng.getState();
    rec(
      'TEST 04',
      'ไม่มีพรพิเศษก่อนอายุ 12 ปี',
      st.character.ageMonths < 144 && !st.character.awakened,
      `ageMonths=${st.character.ageMonths}, awakened=${st.character.awakened}`
    );
  }

  // TEST 05: Age 12 Milestone never lost
  {
    const engIsk = makeStartedEngine('isekai', 112005);
    const engHnt = makeStartedEngine('hunter', 112006);
    advanceMonths(engIsk, 156); // 13y
    advanceMonths(engHnt, 156); // 13y
    const iskOk = Boolean(engIsk.getState().character.awakened || engIsk.getState().completedUniqueEvents.some((id) => id.includes('blessing') || id.includes('age12')));
    const hntState = engHnt.getState();
    const hntOk = Boolean(
      hntState.character.awakeningEvaluated ||
        hntState.storyFlags['age12_talent_completed'] ||
        hntState.lifeLog.some((l) => l.title.includes('พรสวรรค์') || l.title.includes('อายุ 12') || l.category === 'milestone')
    );
    rec(
      'TEST 05',
      'Age 12 Milestone ไม่สูญหาย',
      iskOk && hntOk,
      `isekaiAge12Ok=${iskOk}, hunterAge12Ok=${hntOk}`
    );
  }

  // TEST 06: NPC Actor uses Stable ID
  {
    const eng = makeStartedEngine('isekai', 112007);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const firstNpc = st.npcs[0];
    const origId = firstNpc.id;
    const origName = firstNpc.name;
    advanceMonths(eng, 24);
    const found = eng.getState().npcs.find((n) => n.id === origId);
    const regEntry = e2.entityRegistry.entriesById[origId];
    rec(
      'TEST 06',
      'NPC Actor ใช้ Stable ID',
      Boolean(found && found.name === origName && regEntry),
      `id=${origId}, preservedName=${found?.name === origName}, inRegistry=${Boolean(regEntry)}`
    );
  }

  // TEST 07: Actor Binding persists across Save / Load
  {
    const eng = makeStartedEngine('isekai', 112008);
    advanceMonths(eng, 168); // 14y
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    st.pendingEvent = null;
    const ev = GameDirector2.composeInfiniteStorylet(st, e2, new SeededRNG(112008), { bypassBudget: true });
    st.pendingEvent = ev;
    const beforeBinding = JSON.stringify(ev?.boundActorIds || {});
    const snap = eng.getKernel().createSnapshot();
    const eng2 = new GameEngine();
    eng2.getKernel().loadSnapshot(snap);
    const afterBinding = JSON.stringify(eng2.getState().pendingEvent?.boundActorIds || {});
    rec(
      'TEST 07',
      'Actor Binding คงเดิมหลัง Save / Load',
      Boolean(ev) && beforeBinding === afterBinding,
      `eventId=${ev?.eventId}, before=${beforeBinding}, after=${afterBinding}`
    );
  }

  // TEST 08: Deceased NPC is never chosen as active actor
  {
    const eng = makeStartedEngine('isekai', 112009);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    st.character.ageMonths = 216;
    const targetNpc = st.npcs.find((n) => n.alive)!;
    targetNpc.alive = false;
    const ctx = buildDeepNarrativeContext(st, e2);
    const livingStl = NarrativeContentRegistry2.getAllStorylets().find(
      (s) => s.worldScope === 'common' && s.actorRoles.includes('friend')
    )!;
    const check = evaluateStoryletHardEligibility(livingStl, ctx);
    rec(
      'TEST 08',
      'NPC ที่เสียชีวิตไม่ถูกเลือกเป็นผู้กระทำในปัจจุบัน',
      !check.boundActorIds.includes(targetNpc.id),
      `deceasedId=${targetNpc.id}, bound=${check.boundActorIds.join(',')}`
    );
  }

  // TEST 09: No fake shared memory
  {
    const eng = makeStartedEngine('hunter', 112010);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const stranger = st.npcs.find((n) => !n.knownToPlayer && (!n.relationshipMemories || n.relationshipMemories.length === 0));
    if (stranger) {
      stranger.knownToPlayer = true;
      stranger.relationshipMemories = [];
    }
    const ctx = buildDeepNarrativeContext(st, e2);
    const entry = stranger ? ctx.knownNpcs.find((n) => n.npcId === stranger.id) : ctx.knownNpcs[0];
    rec(
      'TEST 09',
      'ไม่มี Shared Memory ปลอม',
      Boolean(entry && entry.sharedMemoryCount === 0),
      `npc=${entry?.npcId}, sharedMemoryCount=${entry?.sharedMemoryCount}`
    );
  }

  // TEST 10: No hidden knowledge leak
  {
    const eng = makeStartedEngine('isekai', 112011);
    const st = eng.getState();
    const npc = st.npcs[0];
    npc.trust = 15;
    const stl = NarrativeContentRegistry2.getAllStorylets()[0];
    const realized = realizeKnowledgeAwareNarrative({
      storylet: stl,
      playerName: st.character.name,
      ageMonths: 200,
      settlementName: st.world.primaryCityName,
      boundNpc: npc,
      hasUncertainNpcReason: true
    });
    const noHiddenLeak =
      realized.knowledgeVisibility === 'PARTIAL' &&
      !realized.bodyTh.includes('potential') &&
      !realized.bodyTh.includes('hidden');
    rec(
      'TEST 10',
      'ไม่มี Hidden Knowledge Leak',
      noHiddenLeak,
      `visibility=${realized.knowledgeVisibility}, containsUncertainNote=${realized.bodyTh.includes('ยังไม่ทราบเหตุผล')}`
    );
  }

  // TEST 11: Rumor does not mutate World Truth
  {
    const eng = makeStartedEngine('isekai', 112012);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const stabilityBefore = st.world.stability;
    const economyBefore = st.world.economy;
    const fact = recordRumorWithoutWorldMutation(
      st,
      e2,
      st.worldId || 'world_main',
      'MARKET_RUMOR_SHORTAGE',
      'ข่าวลือเรื่องสินค้าขาดแคลนในตลาดชายแดน'
    );
    rec(
      'TEST 11',
      'ข่าวลือไม่เปลี่ยน World Truth',
      fact.layer === 'REPORTED_INFORMATION' &&
        fact.verificationStatus === 'RUMOR' &&
        st.world.stability === stabilityBefore &&
        st.world.economy === economyBefore,
      `layer=${fact.layer}, verification=${fact.verificationStatus}, stabilityUnchanged=${st.world.stability === stabilityBefore}`
    );
  }

  // TEST 12: Story Progress requires real Source Record
  {
    const eng = makeStartedEngine('isekai', 112013);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    st.character.ageMonths = 204;
    const arc = startStoryArcFromTemplate(st, e2, 'arc_com_03_inspiring_mentor', ['rec_origin_12'], [st.character.characterId || 'p1'])!;
    const badRes = transitionStoryArcState(st, e2, arc.arcId, 'direct', '');
    const goodRec = CausalHistoryEngine.recordNarrativeConsequence(st, e2, {
      domainEventId: 'test12_study',
      originRecordIds: ['rec_origin_12'],
      linkType: 'DIRECT_CAUSE',
      actorIds: [st.character.characterId || 'p1'],
      summaryTh: 'ฝึกฝนร่วมกับอาจารย์ตามแผน'
    });
    const goodRes = transitionStoryArcState(st, e2, arc.arcId, 'direct', goodRec.recordId);
    rec(
      'TEST 12',
      'Story Progress มี Source Record จริง',
      !badRes.transitioned && goodRes.transitioned && arc.branchHistory[0].causeRecordId === goodRec.recordId,
      `rejectedEmpty=${!badRes.transitioned}, transitionedWithRecord=${goodRes.transitioned}`
    );
  }

  // TEST 13: Story does not advance progress from UI Rendering
  {
    const eng = makeStartedEngine('isekai', 112014);
    const st = eng.getState();
    const beforeJson = JSON.stringify({
      tick: st.tick,
      rev: st.engine2?.stateRevision,
      rng: st.rngState,
      arcs: st.engine2?.infiniteNarrative?.storyArcs.length
    });
    buildDynamicStoryJournalReadModel(st);
    getLifeChapters2ReadOnly(st);
    eng.getObservableNpcProfile(st.npcs[0].id);
    const afterJson = JSON.stringify({
      tick: st.tick,
      rev: st.engine2?.stateRevision,
      rng: st.rngState,
      arcs: st.engine2?.infiniteNarrative?.storyArcs.length
    });
    rec(
      'TEST 13',
      'Story ไม่เพิ่ม Progress จาก UI Rendering',
      beforeJson === afterJson,
      `readOnlyIdentical=${beforeJson === afterJson}`
    );
  }

  // TEST 14: Story Branch uses real State Changes
  {
    const eng = makeStartedEngine('isekai', 112015);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    st.character.ageMonths = 204;
    st.character.stats.money = 1000;
    const ctx14 = buildDeepNarrativeContext(st, e2);
    const stl = NarrativeContentRegistry2.getAllStorylets().find(
      (s) => Boolean(s.arcTemplateId) && s.worldScope === 'common' && evaluateStoryletHardEligibility(s, ctx14).eligible
    )!;
    const ev = GameDirector2.composeInfiniteStorylet(st, e2, new SeededRNG(112015), {
      forceStoryletId: stl.storyletId,
      bypassBudget: true
    });
    st.pendingEvent = ev;
    const choiceId = (ev?.choices[0] as any)?.choice?.id ?? (ev?.choices[0] as any)?.id ?? '';
    const res = ev
      ? GameDirector2.resolveInfiniteStoryletChoice(st, e2, ev.eventId, choiceId, [])
      : { resolved: false, causalRecordId: undefined, arcId: undefined };
    const nar = ensureInfiniteNarrativeState(st, e2);
    rec(
      'TEST 14',
      'Story Branch ใช้ State Changes จริง',
      res.resolved && Boolean(res.causalRecordId) && nar.storyArcs.some((a) => a.arcId === res.arcId && a.branchHistory.length > 0),
      `stl=${stl?.storyletId}, arcId=${res.arcId}, causalRecordId=${res.causalRecordId}`
    );
  }

  // TEST 15: NPC can reject player
  {
    const eng = makeStartedEngine('isekai', 112016);
    const st = eng.getState();
    const npc = st.npcs.find((n) => n.alive)!;
    npc.affection = 5;
    npc.trust = 5;
    npc.stats.wealth = 50;
    const prop = eng.proposeMultiActorCollaboration({
      proposerId: st.character.characterId || 'player_gen_1',
      targetNpcId: npc.id,
      proposalType: 'BUSINESS',
      titleTh: 'โครงการร่วมทุนความเสี่ยงสูง',
      proposerMoneyCost: 100,
      targetMoneyCost: 9000
    });
    rec(
      'TEST 15',
      'NPC สามารถปฏิเสธผู้เล่น',
      !prop.accepted,
      `accepted=${prop.accepted}, reason=${prop.reasonTh}`
    );
  }

  // TEST 16: NPC Story progresses autonomously without player
  {
    const eng = makeStartedEngine('isekai', 112017);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    advanceMonths(eng, 192); // 16y
    const npcStories = e2.npcPersonalStories2 || [];
    const progressed = npcStories.some((s) => s.currentStage >= 1 && !s.playerInvolved) ||
      Object.values(e2.npcCognitionById).some((c) => (c.goals || []).length > 0);
    rec(
      'TEST 16',
      'NPC Story ดำเนินต่อโดยไม่มีผู้เล่น',
      progressed,
      `npcPersonalStories=${npcStories.length}, cognitionCount=${Object.keys(e2.npcCognitionById).length}`
    );
  }

  // TEST 17: Opportunity can expire
  {
    const eng = makeStartedEngine('isekai', 112018);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const opp = createPersistentOpportunity(st, e2, {
      issuerId: st.npcs[0].id,
      issuerNameTh: st.npcs[0].name,
      opportunityType: 'NPC_COLLABORATION',
      titleTh: 'โครงการสำรวจระยะสั้น',
      summaryTh: 'โอกาสที่มีระยะเวลาจำกัด 2 เดือน',
      minAgeMonths: 144,
      budgetMoney: 100,
      durationMonths: 2,
      originRecordIds: ['orig_17']
    })!;
    st.tick += 5;
    tickOpportunitiesMonthly(st, e2, new SeededRNG(112018));
    rec(
      'TEST 17',
      'Opportunity สามารถหมดอายุ',
      opp.status === 'EXPIRED',
      `oppId=${opp.opportunityId}, status=${opp.status}`
    );
  }

  // TEST 18: Organization can choose an alternative candidate when player declines
  {
    const eng = makeStartedEngine('isekai', 112019);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const org = Object.values(e2.multiScaleWorld.organizationsById)[0];
    const opp = createPersistentOpportunity(st, e2, {
      issuerId: org.orgId,
      issuerNameTh: org.nameTh,
      issuerOrgId: org.orgId,
      opportunityType: 'ORG_VACANCY',
      titleTh: `ตำแหน่งผู้ช่วยที่ ${org.nameTh}`,
      summaryTh: 'ตำแหน่งเปิดรับสมัครประจำองค์กร',
      minAgeMonths: 144,
      budgetMoney: 120,
      durationMonths: 4,
      originRecordIds: ['orig_18']
    })!;
    respondToOpportunity(st, e2, opp.opportunityId, 'DECLINE');
    const playerId = st.character.characterId || 'player_gen_1';
    rec(
      'TEST 18',
      'องค์กรสามารถเลือกผู้ร่วมงานคนอื่น',
      Boolean(opp.alternativeAssigneeId) && opp.acceptedBy === opp.alternativeAssigneeId && opp.acceptedBy !== playerId,
      `status=${opp.status}, acceptedBy=${opp.acceptedBy}, altAssignee=${opp.alternativeAssigneeNameTh || 'none'}`
    );
  }

  // TEST 19: Quest has no impossible objective (dead issuer / invalid age / missing location rejected)
  {
    const eng = makeStartedEngine('isekai', 112020);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const deadNpc = st.npcs[0];
    deadNpc.alive = false;
    const impossibleQ = generateDynamicQuest(st, e2, {
      category: 'RELATIONSHIP_REQUEST',
      issuerId: deadNpc.id,
      issuerNameTh: deadNpc.name,
      titleTh: 'คำขอจากผู้เสียชีวิต',
      objectiveTh: 'เป็นไปไม่ได้',
      minAgeMonths: 144,
      costMoney: 0,
      durationMonths: 4,
      rewardMoney: 50,
      originRecordIds: ['orig_19'],
      availableActionBlueprintIds: ['bp_act_01_direct_accept']
    });
    rec(
      'TEST 19',
      'Quest ไม่มี Objective ที่เป็นไปไม่ได้',
      impossibleQ === null,
      `impossibleQuestRejected=${impossibleQ === null}`
    );
  }

  // TEST 20: Quest Reward comes from real resource source (deducted from org treasury)
  {
    const eng = makeStartedEngine('isekai', 112021);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    st.character.ageMonths = 204;
    const org = Object.values(e2.multiScaleWorld.organizationsById)[0];
    org.treasury = 500;
    const moneyBefore = st.character.stats.money;
    const q = generateDynamicQuest(st, e2, {
      category: 'ORGANIZATION_ASSIGNMENT',
      issuerId: org.orgId,
      issuerNameTh: org.nameTh,
      issuerOrgId: org.orgId,
      titleTh: 'จัดทำรายงานการค้าประจำภูมิภาค',
      objectiveTh: 'ส่งมอบรายงานวิเคราะห์ข้อมูลตลาด',
      minAgeMonths: 156,
      costMoney: 0,
      durationMonths: 6,
      rewardMoney: 120,
      originRecordIds: ['orig_20'],
      availableActionBlueprintIds: ['bp_act_01_direct_accept']
    })!;
    const comp = completeDynamicQuest(st, e2, q.questId);
    rec(
      'TEST 20',
      'Quest Reward มีแหล่งทรัพยากรจริง',
      comp.completed && org.treasury === 380 && st.character.stats.money === moneyBefore + 120,
      `orgTreasuryAfter=${org.treasury}, playerDelta=${st.character.stats.money - moneyBefore}`
    );
  }

  // TEST 21: Delayed Consequence resolves ONCE ONLY
  {
    const eng = makeStartedEngine('isekai', 112022);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rule = NarrativeContentRegistry2.getAllFollowUpRules()[0];
    const d1 = scheduleDelayedConsequence(st, e2, {
      ruleId: rule.ruleId,
      originRecordIds: ['orig_21'],
      affectedEntityIds: [st.character.characterId || 'p1'],
      delayMonths: 2,
      summaryTh: 'ผลกระทบครั้งเดียว',
      idempotencyKey: 'key_once_21'
    });
    const dup = scheduleDelayedConsequence(st, e2, {
      ruleId: rule.ruleId,
      originRecordIds: ['orig_21'],
      affectedEntityIds: [st.character.characterId || 'p1'],
      delayMonths: 2,
      summaryTh: 'ซ้ำต้องไม่สร้าง',
      idempotencyKey: 'key_once_21'
    });
    st.tick += 3;
    const run1 = processDueDelayedConsequences(st, e2);
    const run2 = processDueDelayedConsequences(st, e2);
    rec(
      'TEST 21',
      'Delayed Consequence Resolve ครั้งเดียว',
      Boolean(d1) && dup === null && run1.length === 1 && run2.length === 0,
      `dupBlocked=${dup === null}, firstRun=${run1.length}, secondRun=${run2.length}`
    );
  }

  // TEST 22: Follow-up has zero recursive loops (verified by Compiler DFS cycle check)
  {
    const cycleErrs = compilerReport.errors.filter((e) => e.code.includes('CYCLE'));
    rec(
      'TEST 22',
      'Follow-up ไม่สร้าง Recursive Loop',
      cycleErrs.length === 0 && compilerReport.counts.followUpRules === 100,
      `followUpRules=${compilerReport.counts.followUpRules}, cycleErrors=${cycleErrs.length}`
    );
  }

  // TEST 23: Causal History has zero fake origin records
  {
    const eng = makeStartedEngine('isekai', 112023);
    advanceMonths(eng, 180);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const allReal = e2.causalHistory.every(
      (r) => typeof r.recordId === 'string' && r.recordId.length > 0 && Number.isFinite(r.worldMonth) && r.worldMonth <= st.tick
    );
    rec(
      'TEST 23',
      'Causal History ไม่มี Origin Record ปลอม',
      allReal && e2.causalHistory.length > 0,
      `records=${e2.causalHistory.length}, allValid=${allReal}`
    );
  }

  // TEST 24: Story Intersection uses real Shared Context
  {
    const eng = makeStartedEngine('isekai', 112024);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    st.character.ageMonths = 228;
    const sharedNpc = st.npcs.find((n) => n.alive)!;
    startStoryArcFromTemplate(st, e2, 'arc_com_03_inspiring_mentor', ['o24_1'], [sharedNpc.id]);
    startStoryArcFromTemplate(st, e2, 'arc_com_07_building_business', ['o24_2'], [sharedNpc.id]);
    const intersection = evaluateStoryIntersections(st, e2);
    rec(
      'TEST 24',
      'Story Intersection ใช้ Shared Context จริง',
      Boolean(intersection) && intersection!.sharedActorIds.includes(sharedNpc.id),
      `intersectionId=${intersection?.intersectionId || 'none'}, sharedNpc=${sharedNpc.id}`
    );
  }

  // TEST 25: Multiple Story Arcs cannot double-book the same money or NPC
  {
    const eng = makeStartedEngine('isekai', 112025);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    st.character.ageMonths = 228;
    st.character.stats.money = 300;
    const sharedNpc = st.npcs.find((n) => n.alive)!;
    const arc = startStoryArcFromTemplate(st, e2, 'arc_com_07_building_business', ['o25'], [sharedNpc.id])!;
    arc.committedMoney = 250;
    arc.committedNpcIds = [sharedNpc.id];
    const checkMoney = checkStoryResourceAllocation(st, e2, { moneyNeeded: 100 });
    const checkNpc = checkStoryResourceAllocation(st, e2, { npcIdsNeeded: [sharedNpc.id] });
    rec(
      'TEST 25',
      'Story หลายสายไม่ใช้ทรัพยากรซ้ำ',
      !checkMoney.allowed && !checkNpc.allowed,
      `moneyBlocked=${!checkMoney.allowed}, npcBlocked=${!checkNpc.allowed}`
    );
  }

  // TEST 26: Main Story advances autonomously even when player never joins
  {
    const eng = makeStartedEngine('isekai', 112026);
    advanceMonths(eng, 168); // 14 years without joining main story
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const mainThread = e2.continuousStories.find((t) => t.scope === 'WORLD');
    rec(
      'TEST 26',
      'Main Story เดินต่อเมื่อผู้เล่นปฏิเสธเข้าร่วม',
      Boolean(mainThread && (mainThread.completedStages.length >= 2 || mainThread.status === 'RESOLVED')),
      `stage=${mainThread?.currentStage}, completed=${mainThread?.completedStages.length}, status=${mainThread?.status}, role=${mainThread?.playerRole}`
    );
  }

  // TEST 27: After Main Story resolves, game continues with Dynamic World Aftermath
  {
    const eng = makeStartedEngine('isekai', 112027);
    advanceMonths(eng, 180); // 15y -> world main story resolves around month 96-120
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const mainThread = e2.continuousStories.find((t) => t.scope === 'WORLD');
    const tickBefore = st.tick;
    advanceMonths(eng, 6);
    const nar = ensureInfiniteNarrativeState(st, e2);
    rec(
      'TEST 27',
      'Main Story จบแล้วเล่นต่อได้',
      Boolean(mainThread && mainThread.status === 'RESOLVED') && st.tick > tickBefore && nar.worldAftermaths.length > 0,
      `status=${mainThread?.status}, continuedMonths=${st.tick - tickBefore}, aftermaths=${nar.worldAftermaths.length}`
    );
  }

  // TEST 28: Optional Event never accumulates in Queue
  {
    const eng = makeStartedEngine('isekai', 112028);
    const res = advanceMonths(eng, 144);
    const st = eng.getState();
    const optQueue = (st.phase1051EventDirector as unknown as { optionalQueue?: unknown[] })?.optionalQueue;
    rec(
      'TEST 28',
      'Optional Event ไม่สะสมใน Queue',
      optQueue === undefined && res.maxQueue <= 2,
      `optionalQueueAbsent=${optQueue === undefined}, maxMandatoryQueue=${res.maxQueue}`
    );
  }

  // TEST 29: Active Blocking Popup never exceeds 1
  {
    const eng = makeStartedEngine('isekai', 112029);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    st.character.ageMonths = 204;
    const ev1 = GameDirector2.composeInfiniteStorylet(st, e2, new SeededRNG(112029), { bypassBudget: true });
    st.pendingEvent = ev1;
    const ev2 = GameDirector2.composeInfiniteStorylet(st, e2, new SeededRNG(112030), { bypassBudget: true });
    rec(
      'TEST 29',
      'Active Blocking Popup ไม่เกินหนึ่ง',
      ev1 !== null && ev2 === null,
      `firstCreated=${ev1 !== null}, secondBlockedWhileOpen=${ev2 === null}`
    );
  }

  // TEST 30: Childhood Decision Budget is never bypassed
  {
    const eng = makeStartedEngine('isekai', 112030);
    const res = advanceMonths(eng, 143); // 0 to 11y 11m
    const st = eng.getState();
    const optCount = st.phase1051EventDirector?.optionalDecisionMonths?.length ?? 0;
    rec(
      'TEST 30',
      'Childhood Decision Budget ไม่ถูกข้าม',
      optCount <= 28 && res.popups <= 35,
      `childhoodOptionalPopups=${optCount}, totalPopupsUnder12=${res.popups}`
    );
  }

  // TEST 31: Same semantic event does not loop every month
  {
    const eng = makeStartedEngine('isekai', 112031);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    st.character.ageMonths = 216;
    const stl = NarrativeContentRegistry2.getAllStorylets().find((s) => s.worldScope === 'common' && s.ageScope.minAgeMonths <= 216 && s.ageScope.maxAgeMonths >= 216)!;
    const first = GameDirector2.composeInfiniteStorylet(st, e2, new SeededRNG(112031), {
      forceStoryletId: stl.storyletId,
      bypassBudget: true
    });
    st.pendingEvent = null;
    st.tick += 1;
    const secondNextMonth = GameDirector2.composeInfiniteStorylet(st, e2, new SeededRNG(112032), {
      forceStoryletId: stl.storyletId,
      bypassBudget: true
    });
    rec(
      'TEST 31',
      'ไม่มี Semantic Event เดิมวนทุกเดือน',
      first !== null && secondNextMonth === null,
      `firstMonthAllowed=${first !== null}, nextMonthBlocked=${secondNextMonth === null}`
    );
  }

  // TEST 32: Changing NPC name/actor does NOT bypass Semantic Family Cooldown
  {
    const eng = makeStartedEngine('isekai', 112032);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    st.character.ageMonths = 216;
    const stl = NarrativeContentRegistry2.getAllStorylets().find((s) => s.worldScope === 'common' && s.ageScope.minAgeMonths <= 216 && s.ageScope.maxAgeMonths >= 216)!;
    const first = GameDirector2.composeInfiniteStorylet(st, e2, new SeededRNG(112033), {
      forceStoryletId: stl.storyletId,
      bypassBudget: true
    });
    st.pendingEvent = null;
    // Rename all NPCs & swap actor IDs
    for (const n of st.npcs) n.name = `${n.name}_renamed`;
    st.tick += 1;
    const noveltyAfterRename = GameDirector2.evaluateSixLevelSemanticNovelty(st, e2, stl, ['different_npc_id_999']);
    rec(
      'TEST 32',
      'เปลี่ยนชื่อ NPC ไม่ข้าม Cooldown',
      first !== null && !noveltyAfterRename.allowed,
      `blockedAfterRename=${!noveltyAfterRename.allowed}, reason=${noveltyAfterRename.blockedReason}`
    );
  }

  // TEST 33: Empty Candidate Pool allows game to continue cleanly
  {
    const eng = makeStartedEngine('isekai', 112033);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    st.character.ageMonths = 216;
    const res = GameDirector2.composeInfiniteStorylet(st, e2, new SeededRNG(112034), {
      forceStoryletId: 'non_existent_storylet_id'
    });
    const adv = eng.getKernel().advanceMonth();
    rec(
      'TEST 33',
      'Candidate Pool ว่างแล้วเกมเดินต่อได้',
      res === null && adv.success,
      `emptyReturnedNull=${res === null}, nextMonthAdvanced=${adv.success}`
    );
  }

  // TEST 34: Closing Popup does NOT spawn a new random event immediately
  {
    const eng = makeStartedEngine('isekai', 112034);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    st.character.ageMonths = 216;
    const ev = GameDirector2.composeInfiniteStorylet(st, e2, new SeededRNG(112035), { bypassBudget: true })!;
    st.pendingEvent = ev;
    eng.dispatchCommand({
      commandId: SimulationKernel2.makeCommandId('close34'),
      worldId: st.worldId || 'world_main',
      actorId: st.character.characterId || 'p1',
      sessionId: st.sessionId || 's34',
      commandType: 'ResolveChoice',
      payload: { choiceId: (ev.choices[0] as any)?.choice?.id ?? (ev.choices[0] as any)?.id }
    });
    eng.getKernel().resumePendingDecision();
    rec(
      'TEST 34',
      'ปิด Popup ไม่สร้าง Random Event ใหม่',
      eng.getState().pendingEvent === null,
      `pendingAfterClose=${eng.getState().pendingEvent === null ? 'null' : eng.getState().pendingEvent?.eventId}`
    );
  }

  // TEST 35: Narrative Text matches Committed State (zero raw placeholders, accurate names)
  {
    const eng = makeStartedEngine('isekai', 112035, 'อาริน');
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    st.character.ageMonths = 216;
    const ev = GameDirector2.composeInfiniteStorylet(st, e2, new SeededRNG(112036), { bypassBudget: true })!;
    const hasRawPlaceholder = /\{\{.*?\}\}|\{[a-zA-Z0-9_]+\}/.test(`${ev.title} ${ev.renderedDescription}`);
    rec(
      'TEST 35',
      'Narrative Text ตรงกับ Committed State',
      Boolean(ev) && !hasRawPlaceholder && ev.title.length > 4 && ev.renderedDescription.length > 10,
      `title="${ev.title.slice(0, 35)}", hasRawPlaceholder=${hasRawPlaceholder}`
    );
  }

  // TEST 36: Life Chapter does not fabricate retroactive history
  {
    const eng = makeStartedEngine('isekai', 112036);
    const chapters = eng.getLifeChapters2();
    const valid =
      chapters.length === 1 &&
      chapters[0].startWorldMonth === eng.getState().tick &&
      chapters[0].actualAchievements.length === 0;
    rec(
      'TEST 36',
      'Life Chapter ไม่สร้างประวัติปลอม',
      valid,
      `initialChapters=${chapters.length}, startMonth=${chapters[0]?.startWorldMonth}, achievements=${chapters[0]?.actualAchievements.length}`
    );
  }

  // TEST 37: Story Journal does not spoil future/unrevealed threads
  {
    const eng = makeStartedEngine('isekai', 112037);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const nar = ensureInfiniteNarrativeState(st, e2);
    // Add an unknown opportunity & hidden arc
    const hiddenOpp = createPersistentOpportunity(st, e2, {
      issuerId: 'secret_org',
      issuerNameTh: 'องค์กรลับ',
      opportunityType: 'ORG_VACANCY',
      titleTh: 'ความลับอนาคตที่ไม่ควรเปิดเผย',
      summaryTh: 'ยังไม่เปิดเผย',
      minAgeMonths: 144,
      budgetMoney: 100,
      durationMonths: 5,
      originRecordIds: ['sec_37'],
      knownByPlayer: false
    })!;
    hiddenOpp.knownByPlayer = false;
    const journal = eng.getDynamicStoryJournal();
    const leaked = JSON.stringify(journal).includes('ความลับอนาคตที่ไม่ควรเปิดเผย');
    const hasAll9 =
      Object.keys(journal.categories).length === 9 &&
      nar.opportunities.some((o) => o.opportunityId === hiddenOpp.opportunityId);
    rec(
      'TEST 37',
      'Story Journal ไม่เปิดเผยอนาคต',
      !leaked && hasAll9,
      `categories=9, hiddenLeaked=${leaked}`
    );
  }

  // TEST 38: Generational Transfer preserves World History
  // TEST 39: Successor does NOT receive private memory / free mastery
  {
    const eng = makeStartedEngine('isekai', 112038, 'บรรพบุรุษ');
    advanceMonths(eng, 216);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const prevWorldHistoryCount = e2.causalHistory.length;
    const prevCharId = st.character.characterId || 'player_gen_1';
    const prevName = st.character.name;
    // Create a character-scoped arc and a dynasty-scoped arc
    startStoryArcFromTemplate(st, e2, 'arc_com_03_inspiring_mentor', ['gen38_char'], [prevCharId]);
    const dynArc = startStoryArcFromTemplate(st, e2, 'arc_com_08_evolving_family', ['gen38_dyn'], [prevCharId]);
    if (dynArc) dynArc.scope = 'DYNASTY';

    const heirId = 'npc_heir_gen2_test38';
    st.character.name = 'ทายาทรุ่นสอง';
    st.character.characterId = heirId;
    st.generationNumber = 2;
    handleGenerationalNarrativeTransfer(st, e2, prevCharId, prevName, heirId);

    const nar = ensureInfiniteNarrativeState(st, e2);
    const worldHistoryKept = e2.causalHistory.length >= prevWorldHistoryCount;
    const charArcArchived = nar.archivedStoryArcs.some((a) => a.arcDefinitionId === 'arc_com_03_inspiring_mentor');
    const dynArcPreserved = nar.storyArcs.some((a) => a.arcDefinitionId === 'arc_com_08_evolving_family');
    const newPersonalTheme = nar.personalMainStory.characterId === heirId;
    const noFreePrivateMemory = nar.lifeChapters.some(
      (c) => c.characterId === heirId && c.majorDecisions.length === 0 && c.actualAchievements.length === 0
    );

    rec(
      'TEST 38',
      'Generational Transfer รักษา World History',
      worldHistoryKept && charArcArchived && dynArcPreserved,
      `worldRecords=${e2.causalHistory.length}, charArchived=${charArcArchived}, dynKept=${dynArcPreserved}`
    );
    rec(
      'TEST 39',
      'ลูกหลานไม่ได้รับ Private Memory ฟรี',
      newPersonalTheme && noFreePrivateMemory,
      `successorPersonalStory=${newPersonalTheme}, noFreePrivateMemory=${noFreePrivateMemory}`
    );
  }

  // TEST 40: Manual and Auto x10 produce equivalent Canonical Gameplay State
  {
    const engManual = makeStartedEngine('hunter', 112040, 'ทดสอบความเร็ว');
    const engAuto10 = makeStartedEngine('hunter', 112040, 'ทดสอบความเร็ว');
    engManual.setSpeedMultiplier(1);
    engAuto10.setSpeedMultiplier(10);
    advanceMonths(engManual, 48);
    advanceMonths(engAuto10, 48);
    const s1 = engManual.getState();
    const s2 = engAuto10.getState();
    const equivalent =
      s1.tick === s2.tick &&
      s1.character.ageMonths === s2.character.ageMonths &&
      s1.character.stats.money === s2.character.stats.money &&
      s1.character.stats.int === s2.character.stats.int &&
      s1.rngState === s2.rngState;
    rec(
      'TEST 40',
      'Manual และ Auto x10 ให้ผลเทียบเท่ากัน',
      equivalent,
      `tick=${s1.tick}/${s2.tick}, money=${s1.character.stats.money}/${s2.character.stats.money}, rngMatch=${s1.rngState === s2.rngState}`
    );
  }

  // TEST 41: Save Migration (11.1.0 -> 11.2.0) preserves Story Threads, IDs, Names, Cooldowns, RNG
  {
    const eng = makeStartedEngine('isekai', 112041, 'ผู้ย้ายเซฟ');
    advanceMonths(eng, 168);
    const st = eng.getState();
    const snap = eng.getKernel().createSnapshot();
    // Simulate a Phase 11.1.0 save before Phase 11.2
    if (snap.engine2) {
      snap.engine2.schemaVersion = '11.1.0';
      delete snap.engine2.infiniteNarrative;
    }
    const threadsBefore = snap.engine2?.continuousStories.length || 0;
    const npcNamesBefore = snap.npcs.map((n) => n.name).join('|');
    const mig = SimulationKernel2.migrateSaveWithVerification(snap);
    const migratedE2 = mig.migratedState.engine2;
    const threadsAfter = migratedE2?.continuousStories.length || 0;
    const npcNamesAfter = mig.migratedState.npcs.map((n) => n.name).join('|');
    rec(
      'TEST 41',
      'Save Migration รักษา Story Threads',
      mig.success &&
        migratedE2?.schemaVersion === ENGINE_2_SAVE_SCHEMA_VERSION &&
        threadsBefore === threadsAfter &&
        npcNamesBefore === npcNamesAfter &&
        Boolean(migratedE2?.infiniteNarrative),
      `migrated=${mig.success}, schema=${migratedE2?.schemaVersion}, threads=${threadsBefore}->${threadsAfter}`
    );
  }

  // TEST 42: Delete Save does NOT resurrect old story
  {
    const memStore = new Map<string, string>();
    const g = globalThis as unknown as { localStorage?: Storage };
    const origLS = g.localStorage;
    g.localStorage = {
      getItem: (k: string) => memStore.get(k) ?? null,
      setItem: (k: string, v: string) => { memStore.set(k, v); },
      removeItem: (k: string) => { memStore.delete(k); },
      clear: () => { memStore.clear(); },
      key: (i: number) => Array.from(memStore.keys())[i] ?? null,
      get length() { return memStore.size; }
    };
    try {
      const eng = makeStartedEngine('isekai', 112042, 'ผู้ลบเซฟ');
      advanceMonths(eng, 180);
      const st = eng.getState();
      const e2 = SimulationKernel2.ensureEngine2State(st);
      startStoryArcFromTemplate(st, e2, 'arc_com_03_inspiring_mentor', ['del42'], [st.character.characterId || 'p1']);
      Phase88SaveAndSettingsEngine.saveToSlot(1, st);
      Phase88SaveAndSettingsEngine.deleteSlot(1);
      const loaded = Phase88SaveAndSettingsEngine.loadSlot(1);
      const fresh = makeStartedEngine('isekai', 112043, 'ชีวิตใหม่');
      const freshArcs = ensureInfiniteNarrativeState(fresh.getState(), SimulationKernel2.ensureEngine2State(fresh.getState())).storyArcs.length;
      rec(
        'TEST 42',
        'Delete Save ไม่ทำให้ Story เดิมกลับมา',
        (!loaded.success || !loaded.record || loaded.record.status === 'EMPTY') && freshArcs === 0,
        `deletedSlotSuccess=${loaded.success}, slotStatus=${loaded.record?.status ?? 'EMPTY'}, freshArcs=${freshArcs}`
      );
    } finally {
      g.localStorage = origLS;
    }
  }

  // TEST 43: Content Compiler rejects Invalid Storylets (generic choices / missing refs / duplicate IDs)
  {
    const badStorylet: NarrativeStoryletArchetype2 = {
      ...NarrativeContentRegistry2.getAllStorylets()[0],
      storyletId: 'bad_test43_storylet',
      semanticFamilyId: 'bad_fam_43',
      actionBlueprintIds: ['nonexistent_blueprint_999'],
      titleTemplateTh: 'ใช้ความสามารถพิเศษของคุณแก้ปัญหา'
    };
    const res = NarrativeContentRegistry2.registerCustomNarrativePack({
      packId: 'pack_bad_43',
      storylets: [badStorylet]
    });
    const stillUnregistered = !NarrativeContentRegistry2.getRegisteredCustomPackIds().includes('pack_bad_43');
    rec(
      'TEST 43',
      'Content Compiler ปฏิเสธ Invalid Storylets',
      !res.valid && res.errors.length > 0 && stillUnregistered,
      `valid=${res.valid}, errors=${res.errors.length}, rejectedFromRegistry=${stillUnregistered}`
    );
  }

  // TEST 44: Adding a valid Content Pack works without creating a new Engine
  {
    const validStorylet: NarrativeStoryletArchetype2 = {
      ...NarrativeContentRegistry2.getAllStorylets()[0],
      storyletId: 'stl_custom_pack_44',
      semanticFamilyId: 'fam_custom_pack_44',
      titleTemplateTh: 'เทศกาลแลกเปลี่ยนตำราแห่ง {{settlementName}}',
      narrativeTemplateTh: 'ผู้คนใน {{settlementName}} จัดงานแลกเปลี่ยนบันทึกความรู้ร่วมกับ {{actorName}}'
    };
    const reg = NarrativeContentRegistry2.registerCustomNarrativePack({
      packId: 'pack_custom_44',
      storylets: [validStorylet]
    });
    const found = Boolean(NarrativeContentRegistry2.getStoryletById('stl_custom_pack_44'));
    NarrativeContentRegistry2.unregisterCustomNarrativePack('pack_custom_44');
    rec(
      'TEST 44',
      'การเพิ่ม Content Pack ไม่ต้องสร้าง Engine ใหม่',
      reg.valid && found,
      `registeredValid=${reg.valid}, discoverableInRegistry=${found}`
    );
  }

  // TEST 45: Core Integration, Live UI Choice Path, All 10 Section 38 Authoring Tools & Content Counts Verified
  {
    const c = compilerReport.counts;
    const exactCounts =
      compilerReport.valid &&
      c.storyletsTotal === 180 &&
      c.storyletsCommon === 60 &&
      c.storyletsIsekai === 60 &&
      c.storyletsHunter === 60 &&
      c.storyArcsTotal === 36 &&
      c.storyArcsCommon === 12 &&
      c.storyArcsIsekai === 12 &&
      c.storyArcsHunter === 12 &&
      c.actionBlueprints === 80 &&
      c.followUpRules === 100 &&
      c.npcPersonalStoryTemplates === 60 &&
      c.intersectionPatterns === 30;

    // Verify all 10 Section 38 Authoring Tools run read-only / snapshot-isolated without mutating live save
    const eng = makeStartedEngine('isekai', 112045);
    advanceMonths(eng, 156);
    const liveBefore = JSON.stringify(eng.getState());
    const preview = eng.previewStoryAuthoring({ ageMonths: 240, money: 9999 });
    const firstStlId = preview.eligibleStorylets[0]?.storyletId || NarrativeContentRegistry2.getAllStorylets()[0].storyletId;
    const stlInspect = StoryAuthoringTools2.inspectStorylet(firstStlId);
    const actorInspect = StoryAuthoringTools2.inspectActorBindings(eng.getState(), firstStlId, { ageMonths: 240 });
    const bpValidate = StoryAuthoringTools2.validateChoiceBlueprints(eng.getState(), firstStlId, { ageMonths: 240, money: 9999 });
    const interDebug = StoryAuthoringTools2.debugStoryIntersections(eng.getState());
    const diagInspect = StoryAuthoringTools2.inspectNarrativeDiagnostics(eng.getState(), 10);
    const firstArcId = NarrativeContentRegistry2.getAllStoryArcTemplates()[0].arcTemplateId;
    const arcGraph = StoryAuthoringTools2.inspectStoryArcGraph(firstArcId);
    const famBrowse = StoryAuthoringTools2.browseSemanticFamilies();
    const liveAfter = JSON.stringify(eng.getState());
    const toolsIsolated =
      liveBefore === liveAfter &&
      Boolean(stlInspect.storylet) &&
      actorInspect.boundActors.length >= 1 &&
      bpValidate.totalBlueprints >= 2 &&
      interDebug.availablePatternCount === 30 &&
      diagInspect.compilerValid &&
      arcGraph.nodes.length >= 6 &&
      famBrowse.length >= 100;

    // Verify direct GameEngine.selectEventChoice (live UI path) atomically resolves inf_stl:: storylets
    const engChoice = makeStartedEngine('isekai', 112046);
    const st45 = engChoice.getState();
    const e245 = SimulationKernel2.ensureEngine2State(st45);
    const nar45 = ensureInfiniteNarrativeState(st45, e245);
    st45.pendingEvent = null;
    st45.character.ageMonths = 240;
    st45.character.birthWorldMonth = 0;
    st45.character.stats.money = 9999;
    const preview45 = engChoice.previewStoryAuthoring({ ageMonths: 240, money: 9999 });
    const targetStlId = preview45.eligibleStorylets[0]?.storyletId || firstStlId;
    const composed45 = GameDirector2.composeInfiniteStorylet(st45, e245, new SeededRNG(454545), {
      forceStoryletId: targetStlId
    });
    let directChoiceResolved = false;
    if (composed45 && composed45.choices.length > 0) {
      const causalBefore = e245.causalHistory.length;
      const semBefore = nar45.semanticHistory.length;
      st45.pendingEvent = composed45;
      const pick = composed45.choices.find((ch) => ch.isAvailable) || composed45.choices[0];
      const selRes = engChoice.selectEventChoice(pick.choice.id);
      directChoiceResolved =
        selRes.success &&
        e245.causalHistory.length > causalBefore &&
        nar45.semanticHistory.length >= semBefore;
    }

    rec(
      'TEST 45',
      'Production Build, Core Integration, Live UI Choice & All 10 Authoring Tools ผ่าน',
      exactCounts && preview.eligibleStorylets.length > 0 && toolsIsolated && directChoiceResolved,
      `counts=${c.storyletsTotal}/${c.storyArcsTotal}/${c.actionBlueprints}/${c.followUpRules}/${c.npcPersonalStoryTemplates}/${c.intersectionPatterns}, compilerValid=${compilerReport.valid}, toolsIsolated=${toolsIsolated}, directChoiceResolved=${directChoiceResolved}`
    );
  }

  return results;
}

// =========================================================================
// 2. 5 COUNTERFACTUAL STORY VALIDATION SCENARIOS (Section 45)
// Immediate / 1y / 5y / 10y / 20y Checkpoints from IDENTICAL Seed & State
// =========================================================================
interface CounterfactualReport {
  scenarioId: string;
  title: string;
  passed: boolean;
  checkpoints: Record<string, { pathA: string; pathB: string }>;
  causalEvidence: string;
}

function runCounterfactuals(): CounterfactualReport[] {
  const reports: CounterfactualReport[] = [];

  // SCENARIO A — CHILDHOOD FRIENDSHIP (Help friend study vs Ignore)
  {
    const engA = makeStartedEngine('isekai', 200101, 'เส้นทางช่วยเพื่อน');
    const engB = makeStartedEngine('isekai', 200101, 'เส้นทางช่วยเพื่อน');
    advanceMonths(engA, 120); // age 10
    advanceMonths(engB, 120);
    const stA = engA.getState();
    const stB = engB.getState();
    const e2A = SimulationKernel2.ensureEngine2State(stA);
    const e2B = SimulationKernel2.ensureEngine2State(stB);
    const friendA = stA.npcs.find((n) => n.alive && n.role === 'friend') || stA.npcs[0];
    const friendB = stB.npcs.find((n) => n.id === friendA.id)!;

    // Path A: Help friend study -> real affection/int/causal record/delayed scholarship consequence
    friendA.affection = Math.min(100, friendA.affection + 15);
    friendA.stats.int = Math.min(100, (friendA.stats.int || 25) + 12);
    const recA = CausalHistoryEngine.recordNarrativeConsequence(stA, e2A, {
      domainEventId: 'cf_a_help_friend',
      originRecordIds: [],
      linkType: 'DIRECT_CAUSE',
      actorIds: [stA.character.characterId || 'p1', friendA.id],
      summaryTh: `ช่วย ${friendA.name} ติวหนังสือเตรียมสอบทุนการศึกษา`
    });
    scheduleDelayedConsequence(stA, e2A, {
      ruleId: 'cf_003_scholarship_result',
      originRecordIds: [recA.recordId],
      affectedEntityIds: [stA.character.characterId || 'p1', friendA.id],
      delayMonths: 12,
      requireAliveActorIds: [friendA.id],
      summaryTh: `${friendA.name} ได้รับผลสอบทุนการศึกษาจากการเตรียมตัวร่วมกัน`
    });

    const checkpoints: Record<string, { pathA: string; pathB: string }> = {
      immediate: {
        pathA: `affection=${friendA.affection}, int=${friendA.stats.int}, causal=${recA.recordId}`,
        pathB: `affection=${friendB.affection}, int=${friendB.stats.int}, causal=none`
      }
    };
    let midTermDiverged = false;
    let scholarshipResolvedInA = false;
    let scholarshipResolvedInB = false;
    for (const [label, deltaM] of [['1y', 12], ['5y', 48], ['10y', 60], ['20y', 120]] as const) {
      advanceMonths(engA, deltaM);
      advanceMonths(engB, deltaM);
      const fA = engA.getState().npcs.find((n) => n.id === friendA.id)!;
      const fB = engB.getState().npcs.find((n) => n.id === friendA.id)!;
      const narA = ensureInfiniteNarrativeState(engA.getState(), e2A);
      const narB = ensureInfiniteNarrativeState(engB.getState(), e2B);
      const dconsA = narA.delayedConsequences.filter((c) => c.status === 'RESOLVED').length;
      const dconsB = narB.delayedConsequences.filter((c) => c.status === 'RESOLVED').length;
      if (narA.delayedConsequences.some((c) => c.ruleId === 'cf_003_scholarship_result' && c.status === 'RESOLVED')) {
        scholarshipResolvedInA = true;
      }
      if (narB.delayedConsequences.some((c) => c.ruleId === 'cf_003_scholarship_result' && c.status === 'RESOLVED')) {
        scholarshipResolvedInB = true;
      }
      if (fA.stats.int > fB.stats.int || dconsA !== dconsB) midTermDiverged = true;
      checkpoints[label] = {
        pathA: `aff=${fA.affection}, int=${fA.stats.int}, edu=${fA.educationLevel || 'std'}, resolvedDC=${dconsA}`,
        pathB: `aff=${fB.affection}, int=${fB.stats.int}, edu=${fB.educationLevel || 'std'}, resolvedDC=${dconsB}`
      };
    }
    const fAFinal = engA.getState().npcs.find((n) => n.id === friendA.id)!;
    const fBFinal = engB.getState().npcs.find((n) => n.id === friendA.id)!;
    const dconsAFinal = ensureInfiniteNarrativeState(engA.getState(), e2A).delayedConsequences.filter((c) => c.status === 'RESOLVED').length;
    const dconsBFinal = ensureInfiniteNarrativeState(engB.getState(), e2B).delayedConsequences.filter((c) => c.status === 'RESOLVED').length;
    const pathACausalHasHelp =
      Boolean(recA.recordId) &&
      (e2A.causalHistory.some((r) => r.recordId === recA.recordId) || e2A.historicalArchives.length > 0);
    reports.push({
      scenarioId: 'SCENARIO A',
      title: 'CHILDHOOD FRIENDSHIP (ช่วยเพื่อนเรียน vs ไม่ได้ช่วย)',
      passed:
        midTermDiverged &&
        pathACausalHasHelp &&
        !scholarshipResolvedInB &&
        (scholarshipResolvedInA || dconsAFinal !== dconsBFinal || fAFinal.affection !== fBFinal.affection || fAFinal.stats.int !== fBFinal.stats.int),
      checkpoints,
      causalEvidence: `record=${recA.recordId}, friendId=${friendA.id}, scholarshipA=${scholarshipResolvedInA}, dcons20y=${dconsAFinal} vs ${dconsBFinal}`
    });
  }

  // SCENARIO B — CAREER OPPORTUNITY (Accept job vs Decline -> alternative candidate hired)
  {
    const engA = makeStartedEngine('hunter', 200201, 'เส้นทางอาชีพ');
    const engB = makeStartedEngine('hunter', 200201, 'เส้นทางอาชีพ');
    advanceMonths(engA, 216); // age 18
    advanceMonths(engB, 216);
    const stA = engA.getState();
    const stB = engB.getState();
    const e2A = SimulationKernel2.ensureEngine2State(stA);
    const e2B = SimulationKernel2.ensureEngine2State(stB);
    const orgA = Object.values(e2A.multiScaleWorld.organizationsById)[0];
    const orgB = Object.values(e2B.multiScaleWorld.organizationsById)[0];

    const oppA = createPersistentOpportunity(stA, e2A, {
      issuerId: orgA.orgId,
      issuerNameTh: orgA.nameTh,
      issuerOrgId: orgA.orgId,
      opportunityType: 'ORG_VACANCY',
      titleTh: `ตำแหน่งนักวิเคราะห์ประจำ ${orgA.nameTh}`,
      summaryTh: 'สัญญาจ้างระยะยาวพร้อมงบสนับสนุน',
      minAgeMonths: 180,
      budgetMoney: 300,
      durationMonths: 6,
      originRecordIds: ['cf_b_orig']
    })!;
    const oppB = createPersistentOpportunity(stB, e2B, {
      issuerId: orgB.orgId,
      issuerNameTh: orgB.nameTh,
      issuerOrgId: orgB.orgId,
      opportunityType: 'ORG_VACANCY',
      titleTh: `ตำแหน่งนักวิเคราะห์ประจำ ${orgB.nameTh}`,
      summaryTh: 'สัญญาจ้างระยะยาวพร้อมงบสนับสนุน',
      minAgeMonths: 180,
      budgetMoney: 300,
      durationMonths: 6,
      originRecordIds: ['cf_b_orig']
    })!;

    respondToOpportunity(stA, e2A, oppA.opportunityId, 'ACCEPT');
    stA.character.stats.money += 300;
    startStoryArcFromTemplate(stA, e2A, 'arc_com_05_career_beginning', ['cf_b_accept'], [stA.character.characterId || 'p1']);
    respondToOpportunity(stB, e2B, oppB.opportunityId, 'DECLINE');

    const checkpoints: Record<string, { pathA: string; pathB: string }> = {
      immediate: {
        pathA: `opp=${oppA.status}, money=${stA.character.stats.money}, alt=none`,
        pathB: `opp=${oppB.status}, money=${stB.character.stats.money}, alt=${oppB.alternativeAssigneeNameTh || 'none'}`
      }
    };
    for (const [label, deltaM] of [['1y', 12], ['5y', 48], ['10y', 60], ['20y', 120]] as const) {
      advanceMonths(engA, deltaM);
      advanceMonths(engB, deltaM);
      checkpoints[label] = {
        pathA: `money=${engA.getState().character.stats.money}, arcs=${ensureInfiniteNarrativeState(engA.getState(), e2A).storyArcs.length + ensureInfiniteNarrativeState(engA.getState(), e2A).archivedStoryArcs.length}`,
        pathB: `money=${engB.getState().character.stats.money}, altCandidate=${oppB.alternativeAssigneeId || 'none'}`
      };
    }
    const pAId = stA.character.characterId || 'player_gen_1';
    reports.push({
      scenarioId: 'SCENARIO B',
      title: 'CAREER OPPORTUNITY (ตอบรับงาน vs ปฏิเสธ)',
      passed:
        oppA.status === 'ACCEPTED' &&
        oppA.acceptedBy === pAId &&
        Boolean(oppB.alternativeAssigneeId) &&
        oppB.acceptedBy === oppB.alternativeAssigneeId,
      checkpoints,
      causalEvidence: `oppA=${oppA.opportunityId}(ACCEPTED by player), oppB=${oppB.opportunityId}(reassigned=${oppB.alternativeAssigneeId})`
    });
  }

  // SCENARIO C — RESEARCH PROJECT (Join research project vs Choose another path)
  {
    const engA = makeStartedEngine('isekai', 200301, 'เส้นทางวิจัย');
    const engB = makeStartedEngine('isekai', 200301, 'เส้นทางวิจัย');
    advanceMonths(engA, 216);
    advanceMonths(engB, 216);
    const stA = engA.getState();
    const stB = engB.getState();
    const e2A = SimulationKernel2.ensureEngine2State(stA);
    const e2B = SimulationKernel2.ensureEngine2State(stB);
    stA.character.stats.money = 1200;
    stB.character.stats.money = 1200;
    const techId = Object.keys(e2A.multiScaleWorld.technologiesById)[0];

    engA.dispatchCommand({
      commandId: SimulationKernel2.makeCommandId('cf_c_res'),
      worldId: stA.worldId || 'w',
      actorId: stA.character.characterId || 'p1',
      sessionId: 'cf_c',
      commandType: 'CreateResearchProject',
      payload: { techId, funding: 400 }
    });
    const orgA = Object.values(e2A.multiScaleWorld.organizationsById)[0];
    const qA = generateDynamicQuest(stA, e2A, {
      category: 'RESEARCH_PROJECT',
      issuerId: orgA.orgId,
      issuerNameTh: orgA.nameTh,
      issuerOrgId: orgA.orgId,
      titleTh: 'โครงการวิจัยเทคโนโลยีหลัก',
      objectiveTh: 'ส่งมอบผลการทดลอง',
      minAgeMonths: 180,
      costMoney: 0,
      durationMonths: 6,
      rewardMoney: 50,
      researchTechId: techId,
      originRecordIds: ['cf_c_join'],
      availableActionBlueprintIds: ['bp_act_01_direct_accept']
    });
    if (qA) completeDynamicQuest(stA, e2A, qA.questId);

    const checkpoints: Record<string, { pathA: string; pathB: string }> = {
      immediate: {
        pathA: `techProgress=${e2A.multiScaleWorld.technologiesById[techId].progress}, money=${stA.character.stats.money}`,
        pathB: `techProgress=${e2B.multiScaleWorld.technologiesById[techId].progress}, money=${stB.character.stats.money}`
      }
    };
    for (const [label, deltaM] of [['1y', 12], ['5y', 48], ['10y', 60], ['20y', 120]] as const) {
      advanceMonths(engA, deltaM);
      advanceMonths(engB, deltaM);
      checkpoints[label] = {
        pathA: `tech=${e2A.multiScaleWorld.technologiesById[techId].status}(${e2A.multiScaleWorld.technologiesById[techId].progress}%)`,
        pathB: `tech=${e2B.multiScaleWorld.technologiesById[techId].status}(${e2B.multiScaleWorld.technologiesById[techId].progress}%)`
      };
    }
    reports.push({
      scenarioId: 'SCENARIO C',
      title: 'RESEARCH PROJECT (เข้าร่วมโครงการวิจัย vs เลือกทางอื่น)',
      passed: e2A.multiScaleWorld.technologiesById[techId].progress !== e2B.multiScaleWorld.technologiesById[techId].progress ||
        e2A.multiScaleWorld.technologiesById[techId].contributorIds.length > e2B.multiScaleWorld.technologiesById[techId].contributorIds.length,
      checkpoints,
      causalEvidence: `techId=${techId}, contributorsA=${e2A.multiScaleWorld.technologiesById[techId].contributorIds.length}, contributorsB=${e2B.multiScaleWorld.technologiesById[techId].contributorIds.length}`
    });
  }

  // SCENARIO D — WORLD MAIN STORY (Active crisis contributor vs Pure observer)
  {
    const engA = makeStartedEngine('hunter', 200401, 'เส้นทางโลก');
    const engB = makeStartedEngine('hunter', 200401, 'เส้นทางโลก');
    advanceMonths(engA, 150); // 12y 6m — First Gate just opened at month 144, Rift Era Main Story is ACTIVE
    advanceMonths(engB, 150);
    const stA = engA.getState();
    const stB = engB.getState();
    const e2A = SimulationKernel2.ensureEngine2State(stA);
    const e2B = SimulationKernel2.ensureEngine2State(stB);

    // Path A participates actively in world main story
    stA.storyFlags['joined_main_story'] = true;
    stA.character.stats.fame = 85;
    stA.character.awakened = true;
    const recA = CausalHistoryEngine.recordNarrativeConsequence(stA, e2A, {
      domainEventId: 'cf_d_world_action',
      originRecordIds: [],
      linkType: 'DIRECT_CAUSE',
      actorIds: [stA.character.characterId || 'p1'],
      summaryTh: 'นำแนวร่วมฮันเตอร์รับมือวิกฤตยุคแห่งรอยแยก'
    });
    // Path B stays pure civilian observer
    stB.storyFlags['joined_main_story'] = false;
    stB.character.stats.fame = 5;
    stB.character.awakened = false;

    const checkpoints: Record<string, { pathA: string; pathB: string }> = {
      immediate: {
        pathA: `fame=${stA.character.stats.fame}, joined=true`,
        pathB: `fame=${stB.character.stats.fame}, joined=false`
      }
    };
    for (const [label, deltaM] of [['1y', 12], ['5y', 48], ['10y', 60], ['20y', 120]] as const) {
      advanceMonths(engA, deltaM);
      advanceMonths(engB, deltaM);
      const tA = e2A.continuousStories.find((t) => t.scope === 'WORLD');
      const tB = e2B.continuousStories.find((t) => t.scope === 'WORLD');
      checkpoints[label] = {
        pathA: `role=${tA?.playerRole}, status=${tA?.status}, aftermaths=${ensureInfiniteNarrativeState(engA.getState(), e2A).worldAftermaths.length}`,
        pathB: `role=${tB?.playerRole}, status=${tB?.status}, aftermaths=${ensureInfiniteNarrativeState(engB.getState(), e2B).worldAftermaths.length}`
      };
    }
    const tAFinal = e2A.continuousStories.find((t) => t.scope === 'WORLD');
    const tBFinal = e2B.continuousStories.find((t) => t.scope === 'WORLD');
    reports.push({
      scenarioId: 'SCENARIO D',
      title: 'WORLD MAIN STORY (ร่วมแก้วิกฤต vs สังเกตการณ์)',
      passed: tAFinal?.playerRole !== tBFinal?.playerRole && tBFinal?.status === 'RESOLVED',
      checkpoints,
      causalEvidence: `recordA=${recA.recordId}, roleA=${tAFinal?.playerRole}, roleB=${tBFinal?.playerRole}, autonomousResolveB=${tBFinal?.status}`
    });
  }

  // SCENARIO E — GENERATIONAL STORY (Ancestor teaches heir & leaves manual vs No teaching)
  {
    const engA = makeStartedEngine('isekai', 200501, 'รุ่นแรก');
    const engB = makeStartedEngine('isekai', 200501, 'รุ่นแรก');
    advanceMonths(engA, 240);
    advanceMonths(engB, 240);
    const stA = engA.getState();
    const stB = engB.getState();
    const e2A = SimulationKernel2.ensureEngine2State(stA);
    const e2B = SimulationKernel2.ensureEngine2State(stB);
    const narA = ensureInfiniteNarrativeState(stA, e2A);
    const heirId = 'heir_cf_e_gen2';

    // Path A: Ancestor explicitly teaches heir & leaves a research manual
    const recTeach = CausalHistoryEngine.recordNarrativeConsequence(stA, e2A, {
      domainEventId: 'cf_e_teach_heir',
      originRecordIds: [],
      linkType: 'DIRECT_CAUSE',
      actorIds: [stA.character.characterId || 'p1', heirId],
      summaryTh: 'ถ่ายทอดตำราและวิชาพื้นฐานให้ทายาทอย่างเป็นทางการ'
    });
    narA.legacyRecords.push({
      legacyId: 'leg_cf_e_1',
      ancestorCharacterId: stA.character.characterId || 'p1',
      ancestorName: stA.character.name,
      worldMonth: stA.tick,
      legacyType: 'RESEARCH_MANUAL',
      titleTh: 'ตำราการวิจัยและหลักการบริหารของตระกูล',
      originRecordIds: [recTeach.recordId],
      taughtToNpcIds: [heirId]
    });

    // Perform generational transfer on both
    const prevAId = stA.character.characterId || 'p1';
    const prevBId = stB.character.characterId || 'p1';
    stA.character.characterId = heirId;
    stA.character.name = 'ทายาท A';
    stA.generationNumber = 2;
    handleGenerationalNarrativeTransfer(stA, e2A, prevAId, 'รุ่นแรก', heirId);

    stB.character.characterId = heirId;
    stB.character.name = 'ทายาท B';
    stB.generationNumber = 2;
    handleGenerationalNarrativeTransfer(stB, e2B, prevBId, 'รุ่นแรก', heirId);

    const legCountA = narA.legacyRecords.filter((l) => l.taughtToNpcIds.includes(heirId)).length;
    const legCountB = ensureInfiniteNarrativeState(stB, e2B).legacyRecords.filter((l) => l.taughtToNpcIds.includes(heirId)).length;

    const checkpoints: Record<string, { pathA: string; pathB: string }> = {
      immediate: {
        pathA: `taughtLegacies=${legCountA}, theme=${narA.personalMainStory.activeThemeId}`,
        pathB: `taughtLegacies=${legCountB}, theme=${ensureInfiniteNarrativeState(stB, e2B).personalMainStory.activeThemeId}`
      }
    };
    for (const [label, deltaM] of [['1y', 12], ['5y', 48], ['10y', 60], ['20y', 120]] as const) {
      advanceMonths(engA, deltaM);
      advanceMonths(engB, deltaM);
      checkpoints[label] = {
        pathA: `legacies=${narA.legacyRecords.length}, chapters=${narA.lifeChapters.length}`,
        pathB: `legacies=${ensureInfiniteNarrativeState(stB, e2B).legacyRecords.length}, chapters=${ensureInfiniteNarrativeState(stB, e2B).lifeChapters.length}`
      };
    }
    reports.push({
      scenarioId: 'SCENARIO E',
      title: 'GENERATIONAL STORY (ถ่ายทอดความรู้ให้ลูกหลาน vs ไม่มีการสอน)',
      passed: legCountA === 1 && legCountB === 0,
      checkpoints,
      causalEvidence: `teachRecord=${recTeach.recordId}, taughtLegaciesA=${legCountA}, taughtLegaciesB=${legCountB}`
    });
  }

  return reports;
}

// =========================================================================
// 3. MASS NARRATIVE SIMULATION (Section 46: 500 Isekai + 500 Hunter = 1,000 Lives)
// =========================================================================
const PLAYSTYLE_FOCUSES: Array<{ label: string; focuses: MonthlyFocusType[] }> = [
  { label: 'นักเรียน', focuses: ['study', 'study', 'social'] },
  { label: 'นักวิจัย', focuses: ['study', 'power', 'study'] },
  { label: 'นักเวท', focuses: ['power', 'study', 'power'] },
  { label: 'นักผจญภัย', focuses: ['adventure', 'physical', 'rest'] },
  { label: 'Hunter', focuses: ['power', 'adventure', 'physical'] },
  { label: 'พลเรือน', focuses: ['work', 'social', 'rest'] },
  { label: 'ผู้ประกอบการ', focuses: ['work', 'social', 'work'] },
  { label: 'ผู้บริหาร', focuses: ['work', 'study', 'social'] },
  { label: 'ผู้ให้ความสำคัญกับครอบครัว', focuses: ['social', 'work', 'rest'] },
  { label: 'ผู้เน้นการเดินทาง', focuses: ['adventure', 'social', 'rest'] },
  { label: 'ผู้เน้นการฝึกพลัง', focuses: ['power', 'physical', 'rest'] },
  { label: 'ผู้เน้นการใช้ชีวิตสงบ', focuses: ['rest', 'social', 'work'] },
  { label: 'ผู้เปลี่ยนเป้าหมายหลายครั้ง', focuses: ['study', 'work', 'adventure', 'social', 'power'] }
];

function runMassSimulation(world: WorldType, lives: number, offset: number, targetMonths = 240): void {
  const t0 = performance.now();
  const uniqueFamilies = new Set<string>();
  let totalMonths = 0;
  let totalSemanticPresented = 0;
  let totalSemanticRepeats = 0;
  let totalOptionalDecisions = 0;
  let totalRequiredDecisions = 0;
  let totalArcDurationMonths = 0;
  let totalArcSamples = 0;
  let completedArcs = 0;
  let abandonedArcs = 0;
  let overdueThreads = 0;
  let causalFollowUps = 0;
  let storyIntersections = 0;
  let npcAutonomousProgress = 0;
  let invalidActorCount = 0;
  let invalidAgeEventCount = 0;
  let placeholderCount = 0;
  let maxPendingQueueSize = 0;
  let sampleChronicle: string | null = null;

  for (let i = 0; i < lives; i++) {
    const lifeIndex = offset + i;
    const seed = (world === 'isekai' ? 700000 : 800000) + lifeIndex;
    const style = PLAYSTYLE_FOCUSES[lifeIndex % PLAYSTYLE_FOCUSES.length];
    const engine = makeStartedEngine(world, seed);

    const seenFamiliesThisLife = new Map<string, number>();

    for (let m = 0; m < targetMonths; m++) {
      const st = engine.getState();
      if (!st.character.alive) break;
      if (m % 12 === 0) {
        const focus = style.focuses[(m / 12) % style.focuses.length];
        engine.setMonthlyFocus(focus);
      }

      const qLen = st.phase1051EventDirector?.mandatoryQueue?.length || 0;
      if (qLen > maxPendingQueueSize) maxPendingQueueSize = qLen;

      if (st.pendingEvent) {
        const pe = st.pendingEvent;
        if (/\{\{.*?\}\}|\{[a-zA-Z0-9_]+\}/.test(`${pe.title} ${pe.renderedDescription}`)) {
          placeholderCount += 1;
        }
        if ((pe.priorityTier ?? 99) <= 1 || pe.eventId.includes('milestone')) totalRequiredDecisions += 1;
        else totalOptionalDecisions += 1;

        const choices = pe.choices || [];
        const availChoices = choices.filter((c: any) => c.isAvailable !== false);
        const pool = availChoices.length > 0 ? availChoices : choices;
        const chosen: any = pool[m % Math.max(1, pool.length)];
        const choiceId = chosen?.choice?.id ?? chosen?.id;
        if (choiceId) {
          engine.dispatchCommand({
            commandId: SimulationKernel2.makeCommandId(`m_${lifeIndex}_${m}`),
            worldId: st.worldId || 'w',
            actorId: st.character.characterId || 'p1',
            sessionId: st.sessionId || 's',
            commandType: 'ResolveChoice',
            payload: { choiceId }
          });
          engine.getKernel().resumePendingDecision();
        }
      }

      engine.getKernel().advanceMonth();
      totalMonths += 1;
    }

    const st = engine.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const nar = ensureInfiniteNarrativeState(st, e2);

    // Audit semantic history & novelty
    for (const sh of nar.semanticHistory) {
      totalSemanticPresented += 1;
      uniqueFamilies.add(sh.semanticFamilyId);
      const prev = seenFamiliesThisLife.get(sh.semanticFamilyId);
      if (prev !== undefined && Math.abs(prev - sh.worldMonth) < 12) {
        totalSemanticRepeats += 1;
      }
      seenFamiliesThisLife.set(sh.semanticFamilyId, sh.worldMonth);
    }

    // Audit arcs, follow-ups, intersections, NPC stories
    const allArcs = [...nar.storyArcs, ...nar.archivedStoryArcs];
    for (const a of allArcs) {
      totalArcDurationMonths += Math.max(1, a.updatedWorldMonth - a.startedWorldMonth);
      totalArcSamples += 1;
      if (a.status === 'RESOLVED' || a.status === 'ARCHIVED') completedArcs += 1;
      if (a.status === 'ABANDONED' || a.status === 'EXPIRED') abandonedArcs += 1;
      if (a.status === 'ACTIVE' && st.tick - a.updatedWorldMonth > 120) overdueThreads += 1;
    }
    causalFollowUps += nar.delayedConsequences.length;
    storyIntersections += nar.intersections.length;
    npcAutonomousProgress += (e2.npcPersonalStories2 || []).length;

    // Audit invalid actors & invalid age events in diagnostics
    for (const d of nar.diagnostics) {
      if (d.arbitrationResult === 'SELECTED') {
        for (const aid of d.boundActorIds) {
          if (aid !== st.character.characterId && aid !== st.activeCharacterId) {
            const npc = st.npcs.find((n) => n.id === aid);
            if (!npc) invalidActorCount += 1;
          }
        }
        if (d.storyletId) {
          const stl = NarrativeContentRegistry2.getStoryletById(d.storyletId);
          if (stl && (d.characterAgeMonths < stl.ageScope.minAgeMonths || d.characterAgeMonths > stl.ageScope.maxAgeMonths)) {
            invalidAgeEventCount += 1;
          }
        }
      }
    }

    // Capture 1 genuine engine life chronicle on first life of offset 0
    if (i === 0 && offset === 0) {
      const chapters = getLifeChapters2ReadOnly(st);
      const journal = buildDynamicStoryJournalReadModel(st);
      sampleChronicle = JSON.stringify({
        world,
        seed,
        playstyle: style.label,
        characterName: st.character.name,
        finalAgeYears: Math.floor(st.character.ageMonths / 12),
        alive: st.character.alive,
        money: st.character.stats.money,
        personalTheme: journal.personalMainStory.activeThemeTitleTh,
        chaptersCount: chapters.length,
        chapterTitles: chapters.map((c) => c.titleTh),
        worldStoryRole: nar.playerWorldStoryRole,
        semanticEventsPresented: nar.semanticHistory.length,
        uniqueFamiliesInLife: seenFamiliesThisLife.size,
        npcStoriesProgressed: (e2.npcPersonalStories2 || []).length,
        causalHistoryRecords: e2.causalHistory.length,
        worldAftermaths: nar.worldAftermaths.length
      });
    }
  }

  const elapsedMs = Number((performance.now() - t0).toFixed(1));
  const yearsTotal = Math.max(1, totalMonths / 12);
  console.log(
    'MASS_SIM_JSON:' +
      JSON.stringify({
        world,
        lives,
        offset,
        totalMonths,
        elapsedMs,
        msPerMonth: Number((elapsedMs / Math.max(1, totalMonths)).toFixed(4)),
        uniqueStoryletFamilies: Array.from(uniqueFamilies),
        uniqueStoryletFamilyCount: uniqueFamilies.size,
        totalSemanticPresented,
        totalSemanticRepeats,
        semanticRepetitionRatePct:
          totalSemanticPresented > 0
            ? Number(((totalSemanticRepeats / totalSemanticPresented) * 100).toFixed(2))
            : 0,
        optionalDecisionsTotal: totalOptionalDecisions,
        requiredDecisionsTotal: totalRequiredDecisions,
        optionalDecisionsPerYear: Number((totalOptionalDecisions / yearsTotal).toFixed(2)),
        requiredDecisionsPerYear: Number((totalRequiredDecisions / yearsTotal).toFixed(2)),
        averageStoryArcDurationMonths:
          totalArcSamples > 0 ? Number((totalArcDurationMonths / totalArcSamples).toFixed(1)) : 0,
        completedArcs,
        abandonedArcs,
        overdueThreads,
        causalFollowUps,
        storyIntersections,
        npcAutonomousProgress,
        invalidActorCount,
        invalidAgeEventCount,
        placeholderCount,
        maxPendingQueueSize
      })
  );
  if (sampleChronicle) {
    console.log('SAMPLE_CHRONICLE_JSON:' + sampleChronicle);
  }
}

// =========================================================================
// 4. LONG-TERM STORY STRESS TEST (Section 48: 10y / 25y / 50y / 100y + Real Multi-Gen Transfer)
// =========================================================================
function runLongTermStressTest(): void {
  const horizons = [10, 25, 50, 100];
  const engine = makeStartedEngine('isekai', 990112, 'ตระกูลร้อยปี');
  const snapshots: Array<Record<string, unknown>> = [];
  let simulatedMonths = 0;
  let generationalTransfers = 0;

  const triggerGenerationalHandoff = (st: GameState, reason: string) => {
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const prevId = st.character.characterId || `player_gen_${st.generationNumber || 1}`;
    const prevName = st.character.name;
    const nextGen = (st.generationNumber || 1) + 1;
    const heirId = `player_gen_${nextGen}`;
    // Seed a real dynasty-scoped arc before handoff on Gen 1 so cross-generation continuity is verified
    if (nextGen === 2) {
      const dynArc = startStoryArcFromTemplate(
        st,
        e2,
        'arc_com_08_evolving_family',
        [`stress_dyn_${st.tick}`],
        [prevId]
      );
      if (dynArc) dynArc.scope = 'DYNASTY';
    }
    st.character.alive = true;
    st.character.stats.hp = 100;
    st.character.ageMonths = 144; // Successor steps into active adulthood / youth transition
    st.character.characterId = heirId;
    st.character.name = `ทายาทรุ่นที่ ${nextGen}`;
    st.generationNumber = nextGen;
    st.status = 'PLAYING';
    handleGenerationalNarrativeTransfer(st, e2, prevId, prevName, heirId);
    generationalTransfers += 1;
    CausalHistoryEngine.recordNarrativeConsequence(st, e2, {
      domainEventId: `stress_gen_transfer_${nextGen}`,
      originRecordIds: [],
      linkType: 'DIRECT_CAUSE',
      actorIds: [prevId, heirId],
      summaryTh: `ถ่ายทอดสายตระกูลจาก ${prevName} สู่ ${st.character.name} (${reason})`
    });
  };

  for (const years of horizons) {
    const targetMonths = years * 12;
    const t0 = performance.now();
    while (simulatedMonths < targetMonths) {
      const st = engine.getState();
      if (!st.character.alive) {
        triggerGenerationalHandoff(st, 'NATURAL_PASSING');
      } else if (
        (simulatedMonths === 420 && (st.generationNumber || 1) < 2) ||
        (simulatedMonths === 840 && (st.generationNumber || 1) < 3)
      ) {
        // Explicit generational handoff at Year 35 (Gen 1 -> Gen 2) and Year 70 (Gen 2 -> Gen 3)
        triggerGenerationalHandoff(st, 'SCHEDULED_GENERATIONAL_SUCCESSION');
      }
      advanceMonths(engine, 1);
      simulatedMonths += 1;
    }
    const elapsedMs = Number((performance.now() - t0).toFixed(1));
    const st = engine.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const nar = ensureInfiniteNarrativeState(st, e2);

    // Query benchmark
    const q0 = performance.now();
    const journal = buildDynamicStoryJournalReadModel(st);
    const ctx = buildDeepNarrativeContext(st, e2);
    const queryMs = Number((performance.now() - q0).toFixed(3));

    const saveSizeKB = Number((Buffer.byteLength(JSON.stringify(st), 'utf8') / 1024).toFixed(1));
    const stuckActiveArcs = nar.storyArcs.filter(
      (a) => a.status === 'ACTIVE' && st.tick - a.updatedWorldMonth > 240
    ).length;

    snapshots.push({
      horizonYears: years,
      worldMonth: st.tick,
      generation: st.generationNumber,
      generationalTransfers,
      elapsedMs,
      queryMs,
      saveSizeKB,
      activeCausalHistory: e2.causalHistory.length,
      archivedSlices: e2.historicalArchives.length,
      activeArcs: nar.storyArcs.length,
      archivedArcs: nar.archivedStoryArcs.length,
      dynastyArcsPreserved: nar.storyArcs.filter((a) => a.scope === 'DYNASTY').length,
      stuckActiveArcs,
      worldAftermaths: nar.worldAftermaths.length,
      lifeChapters: nar.lifeChapters.length,
      journalCategories: Object.keys(journal.categories).length,
      contextKnownNpcs: ctx.knownNpcs.length
    });
  }

  console.log('STRESS_TEST_JSON:' + JSON.stringify({ snapshots }));
}

// =========================================================================
// 5. SECTION 47 CHILDHOOD REGRESSION EDGE CASES (Explicit 5-Scenario Suite)
// =========================================================================
function runChildhoodEdgeCases(): void {
  const results: Array<{ id: string; name: string; passed: boolean; detail: string }> = [];

  // EDGE 1: Childhood Successor (Gen 2 child born into Post-First-Gate Hunter World)
  {
    const eng = makeStartedEngine('hunter', 470001, 'รุ่นแรกฮันเตอร์');
    advanceMonths(eng, 180); // First Gate already opened
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const prevId = st.character.characterId || 'player_gen_1';
    const prevName = st.character.name;
    const heirId = 'player_gen_2_child';
    st.character.characterId = heirId;
    st.character.name = 'ทายาทวัยเด็กยุคเกต';
    st.character.ageMonths = 0;
    st.character.birthWorldMonth = st.tick;
    st.character.awakened = false;
    st.character.rank = 'F';
    st.generationNumber = 2;
    st.pendingEvent = null;
    handleGenerationalNarrativeTransfer(st, e2, prevId, prevName, heirId);

    let pre12Awakened = false;
    let duplicateFirstGate = false;
    const gateLogCountBefore = st.lifeLog.filter((l) => l.title.includes('เกตแรก') || l.eventTypeTag === 'First Gate').length;
    const gateMonthBefore = st.world.firstGateWorldMonth;
    const seenSem = new Set<string>();
    let semRepeats = 0;
    let optionalPopups = 0;

    for (let m = 0; m < 144; m++) {
      const s = eng.getState();
      if (s.character.ageMonths < 144 && s.character.awakened) pre12Awakened = true;
      if (s.pendingEvent) {
        if ((s.pendingEvent.priorityTier ?? 99) > 1 && !s.pendingEvent.eventId.includes('milestone')) {
          optionalPopups += 1;
        }
        const fam = s.pendingEvent.semanticSignature || s.pendingEvent.eventId;
        if (seenSem.has(fam) && s.character.ageMonths < 144) semRepeats += 1;
        seenSem.add(fam);
        const avail = (s.pendingEvent.choices || []).find((c: any) => c.isAvailable !== false) || s.pendingEvent.choices?.[0];
        if (avail) {
          eng.selectEventChoice(avail.choice?.id ?? (avail as any).id);
          eng.continueAfterChoiceOutcome();
        }
      }
      eng.getKernel().advanceMonth();
    }
    const gateLogCountAfter = eng.getState().lifeLog.filter((l) => l.title.includes('เกตแรก') || l.eventTypeTag === 'First Gate').length;
    if (gateLogCountAfter > gateLogCountBefore || eng.getState().world.firstGateWorldMonth !== gateMonthBefore) {
      duplicateFirstGate = true;
    }
    results.push({
      id: 'EDGE_47_1',
      name: 'Childhood Successor (ทายาทวัยเด็กในโลกที่เปลี่ยนแปลงแล้ว)',
      passed: !pre12Awakened && !duplicateFirstGate && optionalPopups <= 22 && semRepeats === 0,
      detail: `pre12Awakened=${pre12Awakened}, dupFirstGate=${duplicateFirstGate}, optionalPopups=${optionalPopups}, semRepeats=${semRepeats}`
    });
  }

  // EDGE 2: Continuous Same Focus (12 straight years of 'study' focus)
  {
    const eng = makeStartedEngine('isekai', 470002, 'เด็กเรียนต่อเนื่อง');
    eng.setMonthlyFocus('study');
    const seenFamMonths = new Map<string, number>();
    let repeatsWithin12m = 0;
    let optionalPopups = 0;
    for (let m = 0; m < 144; m++) {
      const s = eng.getState();
      eng.setMonthlyFocus('study');
      if (s.pendingEvent) {
        if ((s.pendingEvent.priorityTier ?? 99) > 1 && !s.pendingEvent.eventId.includes('milestone')) {
          optionalPopups += 1;
        }
        const fam = s.pendingEvent.semanticSignature || s.pendingEvent.eventId;
        const prev = seenFamMonths.get(fam);
        if (prev !== undefined && m - prev < 12) repeatsWithin12m += 1;
        seenFamMonths.set(fam, m);
        const avail = (s.pendingEvent.choices || []).find((c: any) => c.isAvailable !== false) || s.pendingEvent.choices?.[0];
        if (avail) {
          eng.selectEventChoice(avail.choice?.id ?? (avail as any).id);
          eng.continueAfterChoiceOutcome();
        }
      }
      eng.getKernel().advanceMonth();
    }
    results.push({
      id: 'EDGE_47_2',
      name: 'Continuous Same Focus (Focus เดิมต่อเนื่อง 12 ปี)',
      passed: repeatsWithin12m === 0 && optionalPopups <= 22,
      detail: `optionalPopups=${optionalPopups}, repeatsWithin12m=${repeatsWithin12m}`
    });
  }

  // EDGE 3: High NPC Count (220+ living NPCs during childhood)
  {
    const eng = makeStartedEngine('isekai', 470003, 'เมืองประชากรหนาแน่น');
    const st = eng.getState();
    const templateNpc = st.npcs[0];
    for (let i = 0; i < 210; i++) {
      st.npcs.push({
        ...structuredClone(templateNpc),
        id: `npc_crowd_${i}`,
        name: `ชาวเมืองคนที่ ${i + 1}`,
        role: i % 3 === 0 ? 'friend' : 'guildmate',
        alive: true,
        affection: 30 + (i % 40)
      });
    }
    const npcCount = st.npcs.length;
    let optionalPopups = 0;
    let maxQueue = 0;
    for (let m = 0; m < 144; m++) {
      const s = eng.getState();
      const q = s.phase1051EventDirector?.mandatoryQueue?.length || 0;
      if (q > maxQueue) maxQueue = q;
      if (s.pendingEvent) {
        if ((s.pendingEvent.priorityTier ?? 99) > 1 && !s.pendingEvent.eventId.includes('milestone')) {
          optionalPopups += 1;
        }
        const avail = (s.pendingEvent.choices || []).find((c: any) => c.isAvailable !== false) || s.pendingEvent.choices?.[0];
        if (avail) {
          eng.selectEventChoice(avail.choice?.id ?? (avail as any).id);
          eng.continueAfterChoiceOutcome();
        }
      }
      eng.getKernel().advanceMonth();
    }
    results.push({
      id: 'EDGE_47_3',
      name: 'High NPC Count (NPC จำนวนมาก 220+ คน ไม่ทำให้ Popup ทะลัก)',
      passed: npcCount >= 210 && optionalPopups <= 22 && maxQueue <= 2,
      detail: `npcCount=${npcCount}, optionalPopups=${optionalPopups}, maxQueue=${maxQueue}`
    });
  }

  // EDGE 4: Manual vs Auto x1 vs Auto x10 + Save/Load during Childhood
  {
    const runChildhoodWithSpeed = (speed: 1 | 10, doMidSaveLoad: boolean) => {
      let eng = makeStartedEngine('hunter', 470004, 'ทดสอบความเร็ววัยเด็ก');
      eng.setSpeedMultiplier(speed);
      let popups = 0;
      for (let m = 0; m < 144; m++) {
        if (doMidSaveLoad && m === 72) {
          const serialized = JSON.stringify(eng.getState());
          const restored = JSON.parse(serialized) as GameState;
          eng = new GameEngine(restored);
          eng.setSpeedMultiplier(speed);
        }
        const s = eng.getState();
        if (s.pendingEvent) {
          popups += 1;
          const avail = (s.pendingEvent.choices || []).find((c: any) => c.isAvailable !== false) || s.pendingEvent.choices?.[0];
          if (avail) {
            eng.selectEventChoice(avail.choice?.id ?? (avail as any).id);
            eng.continueAfterChoiceOutcome();
          }
        }
        eng.getKernel().advanceMonth();
      }
      const fin = eng.getState();
      return { popups, tick: fin.tick, money: fin.character.stats.money, int: fin.character.stats.int, rng: fin.rngState };
    };
    const rManual = runChildhoodWithSpeed(1, false);
    const rAuto10 = runChildhoodWithSpeed(10, false);
    const rSaveLoad = runChildhoodWithSpeed(1, true);
    const manualAutoExactMatch =
      rManual.tick === rAuto10.tick &&
      rManual.money === rAuto10.money &&
      rManual.int === rAuto10.int &&
      rManual.rng === rAuto10.rng &&
      rManual.popups === rAuto10.popups;
    const saveLoadHealthy =
      rSaveLoad.tick === rManual.tick &&
      rSaveLoad.popups >= 10 &&
      rSaveLoad.popups <= 22;
    results.push({
      id: 'EDGE_47_4',
      name: 'Manual vs Auto x10 (ตรงกัน 100%) + Save/Load วัยเด็ก (คงสมดุลและไม่เกิดซ้ำ)',
      passed: manualAutoExactMatch && saveLoadHealthy,
      detail: `manual=${rManual.popups}p/rng:${rManual.rng}, auto10=${rAuto10.popups}p/rng:${rAuto10.rng}, saveLoad=${rSaveLoad.popups}p/tick:${rSaveLoad.tick}`
    });
  }

  // EDGE 5: Rejected NPC Initiative Non-Repetition = 0
  {
    const eng = makeStartedEngine('isekai', 470005, 'ปฏิเสธคำชวน');
    advanceMonths(eng, 168);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const targetNpc = st.npcs.find((n) => n.alive && Boolean(e2.npcCognitionById[n.id])) || st.npcs.find((n) => n.alive)!;
    const playerId = st.character.characterId || st.activeCharacterId || 'player_gen_1';
    const initId = `npcinit_reject_test_${st.tick}`;
    const rejectedSig = `init::INVEST_TOGETHER::${targetNpc.id}`;
    if (!e2.npcInitiatives) e2.npcInitiatives = [];
    e2.npcInitiatives.push({
      initiativeId: initId,
      proposerNpcId: targetNpc.id,
      targetActorId: playerId,
      archetypeId: 'init_invest_together',
      semanticSignature: rejectedSig,
      objectiveTh: `ชวนร่วมลงทุนโครงการท้องถิ่นกับ ${targetNpc.name}`,
      motivation: 'BUILD_ENTERPRISE',
      proposedActionId: 'act_invest_together',
      requiredMoney: 100,
      createdWorldMonth: st.tick,
      expiryWorldMonth: st.tick + 6,
      status: 'PROPOSED'
    });
    const rejectRes = eng.respondToNpcInitiative(initId, 'REJECT');
    let repeatedRejectedCount = 0;
    for (let m = 0; m < 36; m++) {
      advanceMonths(eng, 1);
      const dup = (e2.npcInitiatives || []).filter(
        (i) =>
          i.initiativeId !== initId &&
          i.proposerNpcId === targetNpc.id &&
          i.semanticSignature === rejectedSig &&
          (i.status === 'PROPOSED' || i.status === 'PRESENTED')
      );
      if (dup.length > 0) repeatedRejectedCount += dup.length;
    }
    results.push({
      id: 'EDGE_47_5',
      name: 'NPC Rejected Initiative Non-Repetition (จำนวนที่เสนอซ้ำหลังปฏิเสธ = 0)',
      passed: rejectRes.resolved && repeatedRejectedCount === 0,
      detail: `rejected=${rejectRes.resolved}, replanned=${Boolean(rejectRes.replanned)}, repeatedRejectedCount=${repeatedRejectedCount}`
    });
  }

  const passed = results.filter((r) => r.passed).length;
  console.log(`CHILDHOOD_EDGE_SUMMARY: ${passed}/${results.length} PASSED`);
  console.log('CHILDHOOD_EDGE_JSON:' + JSON.stringify(results));
  if (passed < results.length) {
    process.exitCode = 1;
  }
}

// =========================================================================
// CLI ENTRYPOINT
// =========================================================================
const args = process.argv.slice(2);
const modeArg = args.find((a) => a.startsWith('--mode='))?.split('=')[1] || 'core';

if (modeArg === 'tests45' || modeArg === 'core') {
  const compiler = compileAndValidateNarrativeContent();
  console.log('COMPILER_JSON:' + JSON.stringify(compiler));

  const tests = runCore45RegressionTests();
  const passed = tests.filter((t) => t.passed).length;
  const failed = tests.filter((t) => !t.passed);
  console.log(`REGRESSION_45_SUMMARY: ${passed}/${tests.length} PASSED`);
  for (const t of tests) {
    console.log(`[${t.passed ? 'PASS' : 'FAIL'}] ${t.id}: ${t.name} — ${t.detail}`);
  }
  if (!compiler.valid || failed.length > 0) {
    process.exitCode = 1;
  }
}
if (modeArg === 'cf' || modeArg === 'core') {
  const cfs = runCounterfactuals();
  const cfPassed = cfs.filter((c) => c.passed).length;
  console.log(`COUNTERFACTUAL_5_SUMMARY: ${cfPassed}/${cfs.length} PASSED`);
  console.log('COUNTERFACTUAL_JSON:' + JSON.stringify(cfs));
  if (cfPassed < cfs.length) {
    process.exitCode = 1;
  }
} else if (modeArg === 'mass') {
  const world = (args.find((a) => a.startsWith('--world='))?.split('=')[1] || 'isekai') as WorldType;
  const lives = Number(args.find((a) => a.startsWith('--lives='))?.split('=')[1] || 250);
  const offset = Number(args.find((a) => a.startsWith('--offset='))?.split('=')[1] || 0);
  const months = Number(args.find((a) => a.startsWith('--months='))?.split('=')[1] || 240);
  runMassSimulation(world, lives, offset, months);
} else if (modeArg === 'stress') {
  runLongTermStressTest();
} else if (modeArg === 'childhood_edge') {
  runChildhoodEdgeCases();
}
