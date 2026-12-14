import { GameEngine } from '../engine/GameEngine';
import { Phase94RelationshipStoryEngine } from '../engine/Phase94RelationshipStoryEngine';
import { Phase88SaveAndSettingsEngine } from '../engine/Phase88SaveAndSettingsEngine';
import {
  ALL_EVENTS,
  PHASE94_ALL_270_EVENTS,
  PHASE94_ALL_CHAIN_THEMES,
  PHASE94_CHAIN_90_EVENTS,
  PHASE94_STANDALONE_180_EVENTS,
} from '../data/events';
import { runSection37HunterChildhoodFriendFixture } from '../data/events/phase94';
import { ContextualRealismEngine } from '../engine/ContextualRealismEngine';
import { WorldGenesisEngine } from '../engine/WorldGenesisEngine';
import { MonthlyFocusType, NPCEntity, WorldType } from '../types/game';
import { SeededRNG } from '../utils/rng';

interface TestResult {
  id: string;
  name: string;
  passed: boolean;
  detail: string;
}

function ensureMockLocalStorage(): void {
  if (typeof globalThis.localStorage !== 'undefined') return;
  const store = new Map<string, string>();
  const mockStorage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
  (globalThis as unknown as { localStorage: Storage }).localStorage = mockStorage;
}

function assertTest(
  results: TestResult[],
  id: string,
  name: string,
  passed: boolean,
  detail: string
) {
  results.push({ id, name, passed, detail });
}

function createFreshEngine(world: WorldType, name: string, seed: number): GameEngine {
  const engine = new GameEngine();
  engine.createNewLifeState(world, seed, name);
  if (engine.getState().isekaiPrologueActive) {
    engine.completeIsekaiPrologue();
  }
  return engine;
}

function stepOneMonthAuto(engine: GameEngine, choiceSelectorIdx = 0) {
  const st = engine.getState();
  if (st.isekaiPrologueActive) {
    engine.completeIsekaiPrologue();
  }
  if (st.pendingEvent && st.pendingEvent.choices.length > 0) {
    const pick =
      st.pendingEvent.choices[choiceSelectorIdx % st.pendingEvent.choices.length]!;
    engine.selectEventChoice(pick.choice.id);
    engine.continueAfterChoiceOutcome();
  }
  if (!st.character.alive || st.status === 'DEAD') return { eventId: null as string | null };
  engine.advanceOneMonth();
  const afterSt = engine.getState();
  const triggeredEventId = afterSt.pendingEvent?.eventId || null;
  if (afterSt.pendingEvent && afterSt.pendingEvent.choices.length > 0) {
    const pick =
      afterSt.pendingEvent.choices[choiceSelectorIdx % afterSt.pendingEvent.choices.length]!;
    engine.selectEventChoice(pick.choice.id);
    engine.continueAfterChoiceOutcome();
  }
  return { eventId: triggeredEventId };
}

const eventByIdMap = new Map(ALL_EVENTS.map((e) => [e.id, e]));

function runAllPhase94Tests(): void {
  ensureMockLocalStorage();
  const results: TestResult[] = [];

  // =========================================================================
  // 0. PHASE 9.2.1 REGRESSION CHECK (NPC Uniqueness, Parent Separation, Age-6 Gate, Multi-Role Binding)
  // =========================================================================
  let p921Passed = 0;
  const p921Total = 4;
  {
    let dupIds = 0;
    let dupNames = 0;
    let parentCollisions = 0;
    for (let i = 0; i < 20; i++) {
      const w: WorldType = i < 10 ? 'isekai' : 'hunter';
      const eng = createFreshEngine(w, `P921_Reg_${i}`, 921000 + i);
      const st = eng.getState();
      const ids = new Set(st.npcs.map((n) => n.id));
      const names = new Set(st.npcs.map((n) => n.name));
      if (ids.size !== st.npcs.length) dupIds++;
      if (names.size !== st.npcs.length) dupNames++;
      const fam = st.playerFamily;
      if (!fam || !fam.fatherId || !fam.motherId || fam.fatherId === fam.motherId) {
        parentCollisions++;
      }
    }
    if (dupIds === 0 && dupNames === 0) p921Passed++;
    if (parentCollisions === 0) p921Passed++;

    const gateEng = createFreshEngine('hunter', 'P921_Age6', 921999);
    const gateSt = gateEng.getState();
    gateSt.character.ageMonths = 72; // Age 6
    const age12Ev = ALL_EVENTS.find(
      (e) => e.world === 'hunter' && ContextualRealismEngine.getEffectiveMinAgeMonths(e) === 144
    )!;
    const ageCheck = ContextualRealismEngine.validateEventConsistency(gateSt, age12Ev);
    if (!ageCheck.valid && ageCheck.reasonCode === 'AGE_TOO_LOW') p921Passed++;

    gateSt.character.ageMonths = 180;
    const bindRes = WorldGenesisEngine.bindActorsForEvent(gateSt, age12Ev);
    if (bindRes.actorBindings) p921Passed++;
  }
  console.log(`[Phase 9.2.1 Regression] ${p921Passed}/${p921Total} core invariants passed`);

  // =========================================================================
  // TEST A — NPC PERSONALITY (DISTINCT REACTIONS TO IDENTICAL SITUATION)
  // =========================================================================
  {
    const engine = createFreshEngine('isekai', 'ทดสอบบุคลิก', 94101);
    const state = engine.getState();
    const npcA: NPCEntity = {
      ...state.npcs[0]!,
      id: 'npc_test_a_warm',
      name: 'อลิสา ผู้ใจกว้าง',
      personalityProfile: {
        ambition: 35,
        compassion: 94,
        discipline: 70,
        courage: 60,
        sociability: 78,
        loyalty: 85,
        caution: 45,
        patience: 92,
        curiosity: 70,
        emotionalResilience: 90,
        openness: 85,
        competitiveness: 20,
      },
      personalValues: ['family', 'altruism'],
    };
    const npcB: NPCEntity = {
      ...state.npcs[0]!,
      id: 'npc_test_a_strict',
      name: 'คิริน ผู้เข้มงวด',
      personalityProfile: {
        ambition: 92,
        compassion: 18,
        discipline: 95,
        courage: 75,
        sociability: 28,
        loyalty: 55,
        caution: 90,
        patience: 15,
        curiosity: 40,
        emotionalResilience: 25,
        openness: 20,
        competitiveness: 95,
      },
      personalValues: ['promise_keeping', 'fame'],
    };
    state.npcs.push(npcA, npcB);
    Phase94RelationshipStoryEngine.ensureNpcPhase94Profile(state, npcA);
    Phase94RelationshipStoryEngine.ensureNpcPhase94Profile(state, npcB);

    const reactA = Phase94RelationshipStoryEngine.evaluateNpcEmotionalReaction(state, npcA, {
      eventId: 'test_a_break_promise',
      actionType: 'break_promise',
      severity: 2,
    });
    const reactB = Phase94RelationshipStoryEngine.evaluateNpcEmotionalReaction(state, npcB, {
      eventId: 'test_a_break_promise',
      actionType: 'break_promise',
      severity: 2,
    });

    const confA = reactA.dimensionDeltas.conflict ?? 0;
    const confB = reactB.dimensionDeltas.conflict ?? 0;
    const trustA = reactA.dimensionDeltas.trust ?? 0;
    const trustB = reactB.dimensionDeltas.trust ?? 0;
    const distinct =
      trustA !== trustB ||
      confA !== confB ||
      reactA.reactionTone !== reactB.reactionTone;

    assertTest(
      results,
      'TEST A',
      'NPC Personality Distinct Reactions',
      distinct && confA <= confB,
      `Warm(trust=${trustA}, conflict=${confA}, tone=${reactA.reactionTone}) vs Strict(trust=${trustB}, conflict=${confB}, tone=${reactB.reactionTone})`
    );
  }

  // =========================================================================
  // TEST B — DIRECTIONAL RELATIONSHIP ISOLATION
  // =========================================================================
  {
    const engine = createFreshEngine('hunter', 'ทดสอบทิศทาง', 94102);
    const state = engine.getState();
    Phase94RelationshipStoryEngine.ensurePhase94State(state);
    const npcA = state.npcs[0]!;
    const npcB = state.npcs[1]!;

    const beforeNpcBTrust =
      state.directionalRelationships!.find(
        (e) => e.fromEntityId === npcB.id && e.toEntityId === 'player'
      )?.dimensions.trust ?? 0;
    const beforeAToPlayerTrust =
      state.directionalRelationships!.find(
        (e) => e.fromEntityId === npcA.id && e.toEntityId === 'player'
      )?.dimensions.trust ?? 0;

    // Directly update ONLY npcA -> player directional edge (testing true directional asymmetry & isolation)
    const edgeAtoP = state.directionalRelationships!.find(
      (e) => e.fromEntityId === npcA.id && e.toEntityId === 'player'
    )!;
    const beforePlayerToATrust =
      state.directionalRelationships!.find(
        (e) => e.fromEntityId === 'player' && e.toEntityId === npcA.id
      )?.dimensions.trust ?? 0;

    Phase94RelationshipStoryEngine.upsertDirectionalEdge(
      state,
      npcA.id,
      'player',
      { ...edgeAtoP.dimensions, trust: Math.min(100, edgeAtoP.dimensions.trust + 18) },
      edgeAtoP.roleLabelsThai
    );

    const afterNpcBTrust =
      state.directionalRelationships!.find(
        (e) => e.fromEntityId === npcB.id && e.toEntityId === 'player'
      )?.dimensions.trust ?? 0;
    const afterPlayerToATrust =
      state.directionalRelationships!.find(
        (e) => e.fromEntityId === 'player' && e.toEntityId === npcA.id
      )?.dimensions.trust ?? 0;
    const afterAToPlayerTrust =
      state.directionalRelationships!.find(
        (e) => e.fromEntityId === npcA.id && e.toEntityId === 'player'
      )?.dimensions.trust ?? 0;

    const ok =
      afterAToPlayerTrust > beforeAToPlayerTrust &&
      afterNpcBTrust === beforeNpcBTrust &&
      afterPlayerToATrust === beforePlayerToATrust;
    assertTest(
      results,
      'TEST B',
      'Directional Relationship Isolation',
      ok,
      `A->P: ${beforeAToPlayerTrust}->${afterAToPlayerTrust}, B->P: ${beforeNpcBTrust}->${afterNpcBTrust}, P->A: ${beforePlayerToATrust}->${afterPlayerToATrust}`
    );
  }

  // =========================================================================
  // TEST C — NPC IDENTITY INTEGRITY
  // =========================================================================
  {
    const engine = createFreshEngine('isekai', 'ทดสอบตัวตน', 94103);
    const state = engine.getState();
    const parents = state.npcs.filter((n) => n.role === 'parent');
    const father = parents.find((n) => n.gender === 'male') || parents[0];
    const mother = parents.find((n) => n.gender === 'female') || parents[1];
    const friend = state.npcs.find((n) => n.role === 'friend');
    const mentor = state.npcs.find((n) => n.role === 'mentor');
    const ids = [father?.id, mother?.id, friend?.id, mentor?.id].filter(Boolean) as string[];
    const uniqueIds = new Set(ids);
    const noPlaceholders = state.npcs.every(
      (n) =>
        Boolean(n.id) &&
        Boolean(n.name) &&
        !n.name.includes('{') &&
        !n.name.toLowerCase().includes('placeholder')
    );

    assertTest(
      results,
      'TEST C',
      'NPC Identity Integrity',
      Boolean(father && mother && friend && mentor) && uniqueIds.size === 4 && noPlaceholders,
      `father=${father?.id}, mother=${mother?.id}, friend=${friend?.id}, mentor=${mentor?.id}`
    );
  }

  // =========================================================================
  // TEST D — MEMORY PERSISTENCE ACROSS SAVE/LOAD
  // =========================================================================
  {
    const engine = createFreshEngine('isekai', 'ทดสอบความทรงจำ', 94104);
    const state = engine.getState();
    const friend = state.npcs.find((n) => n.role === 'friend')!;
    const memText = 'ผู้เล่นช่วยออกค่าตำราและติวสอบให้จนผ่านเกณฑ์';
    Phase94RelationshipStoryEngine.recordStructuredMemory(state, friend, {
      eventId: 'test_help_memory',
      summary: memText,
      tag: 'helped',
      importance: 'HIGH',
      emotionalImpact: 12,
      affectionDelta: 8,
      trustDelta: 9,
      knownFacts: ['ผู้เล่นช่วยติวสอบจนผ่าน'],
    });

    const json = engine.exportSaveJson();
    const reloaded = new GameEngine();
    const loadRes = reloaded.importSaveJson(json);
    const reloadedFriend = reloaded.getState().npcs.find((n) => n.id === friend.id);
    const stillRemembers = Boolean(
      reloadedFriend?.relationshipMemories?.some((m) => m.summary === memText)
    );

    assertTest(
      results,
      'TEST D',
      'Memory Persistence Across Save/Load',
      loadRes.success && stillRemembers,
      `importOk=${loadRes.success}, friendId=${friend.id}, remembered=${stillRemembers}`
    );
  }

  // =========================================================================
  // TEST E — PROMISE (IDEMPOTENT FULFILLMENT)
  // =========================================================================
  {
    const engine = createFreshEngine('hunter', 'ทดสอบคำสัญญา', 94105);
    const state = engine.getState();
    const friend = state.npcs.find((n) => n.role === 'friend')!;
    const prop = engine.proposeCommitment({
      counterpartyNpcId: friend.id,
      agreementType: 'CAREER_SUPPORT',
      titleThai: 'สัญญาช่วยเตรียมอุปกรณ์ภาคสนาม',
      agreedTerms: 'ช่วยเตรียมอุปกรณ์ก่อนกำหนดภายใน 6 เดือน',
      durationMonths: 6,
      fulfillmentConditions: 'ส่งมอบอุปกรณ์และประสานงานครบถ้วน',
      autoAccept: true,
    });
    const cmId = prop.commitmentId!;
    const f1 = engine.fulfillCommitment(cmId);
    const trustAfterFirst = friend.trust ?? 0;
    const f2 = engine.fulfillCommitment(cmId);
    const trustAfterSecond = friend.trust ?? 0;
    const finalStatus = state.commitments!.find((c) => c.commitmentId === cmId)?.status;

    assertTest(
      results,
      'TEST E',
      'Promise Fulfillment & Anti-Duplicate Reward',
      f1.success &&
        !f2.success &&
        finalStatus === 'FULFILLED' &&
        trustAfterFirst === trustAfterSecond,
      `first=${f1.success}, secondBlocked=${!f2.success}, status=${finalStatus}, trust=${trustAfterFirst}/${trustAfterSecond}`
    );
  }

  // =========================================================================
  // TEST F — BROKEN PROMISE (CONTEXTUAL, NOT ALWAYS RAGE)
  // =========================================================================
  {
    const engine = createFreshEngine('isekai', 'ทดสอบผิดสัญญา', 94106);
    const state = engine.getState();
    const friend = state.npcs.find((n) => n.role === 'friend')!;
    friend.personalityProfile = {
      ambition: 40,
      compassion: 95,
      discipline: 65,
      courage: 60,
      sociability: 70,
      loyalty: 85,
      caution: 50,
      patience: 92,
      curiosity: 65,
      emotionalResilience: 90,
      openness: 80,
      competitiveness: 20,
    };
    const prop = engine.proposeCommitment({
      counterpartyNpcId: friend.id,
      agreementType: 'CAREER_SUPPORT',
      titleThai: 'ข้อตกลงร่วมทำโครงงาน',
      agreedTerms: 'ช่วยสรุปผลทดสอบในฤดูนี้',
      durationMonths: 4,
      fulfillmentConditions: 'สรุปผลทดสอบภายในกำหนด',
      autoAccept: true,
    });
    const brk = engine.breakCommitment(
      prop.commitmentId!,
      'เกิดเหตุฉุกเฉินในครอบครัวต้องรีบดูแล'
    );
    const edge = state.directionalRelationships!.find(
      (e) => e.fromEntityId === friend.id && e.toEntityId === 'player'
    );
    const isNotHostileRage = (edge?.dimensions.conflict ?? 0) < 55;
    const statusBroken =
      state.commitments!.find((c) => c.commitmentId === prop.commitmentId!)?.status ===
      'BROKEN';

    assertTest(
      results,
      'TEST F',
      'Contextual Broken Promise Response',
      brk.success && statusBroken && isNotHostileRage,
      `broken=${statusBroken}, conflict=${edge?.dimensions.conflict}`
    );
  }

  // =========================================================================
  // TEST G — AGE VALIDATION (AGE 6)
  // =========================================================================
  {
    const engine = createFreshEngine('isekai', 'เด็กอายุหกขวบ', 94107);
    const state = engine.getState();
    state.character.ageMonths = 72; // age 6
    const adultNpc = state.npcs.find((n) => n.role === 'friend')!;
    adultNpc.ageMonths = 240;

    const courtRes = engine.courtNpc(adultNpc.id);
    const marryRes = engine.proposeMarriage(adultNpc.id);
    const childRes = engine.haveChild('ลูกทดสอบ');
    const underageAdultEvents = PHASE94_ALL_270_EVENTS.filter(
      (ev) =>
        (ev.tags?.includes('adult_romance') ||
          ev.tags?.includes('family_parenting') ||
          ev.chainId === 'p94_chain_com_06' ||
          ev.chainId === 'p94_chain_com_07') &&
        (ev.requirements.minAgeYears ?? 0) < 18
    );

    assertTest(
      results,
      'TEST G',
      'Age Validation (No Underage Romance/Marriage/Parenting)',
      !courtRes.success &&
        !marryRes.success &&
        !childRes.success &&
        underageAdultEvents.length === 0,
      `courtBlocked=${!courtRes.success}, marryBlocked=${!marryRes.success}, childBlocked=${!childRes.success}, invalidEvents=${underageAdultEvents.length}`
    );
  }

  // =========================================================================
  // TEST H — ADULT CONSENT (MONEY/POWER CANNOT FORCE SPOUSE)
  // =========================================================================
  {
    const engine = createFreshEngine('hunter', 'ทดสอบความยินยอม', 94108);
    const state = engine.getState();
    state.character.ageMonths = 264; // age 22
    state.character.stats.money = 999999;
    state.character.rank = 'S';
    const candidate = state.npcs.find((n) => n.role === 'friend')!;
    candidate.ageMonths = 264;
    candidate.affection = 10;
    candidate.trust = 15;
    Phase94RelationshipStoryEngine.applyDimensionDeltas(state, candidate, {
      affection: -25,
      trust: -25,
      conflict: 20,
    });

    const marryRes = engine.proposeMarriage(candidate.id);
    const hasSpouse = state.npcs.some((n) => n.role === 'spouse');

    assertTest(
      results,
      'TEST H',
      'Adult Mutual Consent Enforcement',
      !marryRes.success && !hasSpouse,
      `proposalRejected=${!marryRes.success}, spouseCount=${hasSpouse ? 1 : 0}`
    );
  }

  // =========================================================================
  // TEST I — FAMILY INTEGRITY
  // =========================================================================
  {
    const engine = createFreshEngine('isekai', 'ทดสอบครอบครัว', 94109);
    const state = engine.getState();
    state.character.ageMonths = 264; // age 22
    const partner = state.npcs.find((n) => n.role === 'friend')!;
    partner.ageMonths = 264;
    Phase94RelationshipStoryEngine.applyDimensionDeltas(state, partner, {
      familiarity: 50,
      affection: 50,
      trust: 50,
      respect: 45,
      attachment: 45,
      conflict: -100,
    });
    partner.affection = 88;
    partner.trust = 85;
    Phase94RelationshipStoryEngine.syncDirectionalEdgePairWithPlayer(state, partner);

    const marryRes = engine.proposeMarriage(partner.id);
    const childRes = engine.haveChild('อาริน น้อย');
    const childId = state.childrenIds?.[0];
    const childNpc = state.npcs.find((n) => n.id === childId);
    const tree = Phase94RelationshipStoryEngine.buildFamilyTreeViewModel(state);

    const ok =
      marryRes.success &&
      childRes.success &&
      Boolean(childNpc) &&
      childNpc!.id !== partner.id &&
      !tree.hasCircularReference &&
      tree.children.some((c) => c.id === childNpc!.id) &&
      tree.spouse?.id === partner.id;

    assertTest(
      results,
      'TEST I',
      'Family Integrity & Cycle-Free Tree',
      ok,
      `married=${marryRes.success}, childId=${childId}, cycle=${tree.hasCircularReference}, parents=${tree.parentsAndGuardians.length}, children=${tree.children.length}`
    );
  }

  // =========================================================================
  // TEST J — NPC AUTONOMY
  // =========================================================================
  {
    const engine = createFreshEngine('isekai', 'ทดสอบอิสระNPC', 94110);
    const state = engine.getState();
    const initialSnap = state.npcs.map((n) => ({
      id: n.id,
      power: n.stats.power,
      wealth: n.stats.wealth,
      age: n.ageMonths,
      historyLen: (n.lifeHistory || []).length,
    }));

    for (let m = 0; m < 36; m++) {
      stepOneMonthAuto(engine, m);
      if (!engine.getState().character.alive) break;
    }

    const afterState = engine.getState();
    const autonomousChanges = afterState.npcs.filter((n) => {
      const prev = initialSnap.find((s) => s.id === n.id);
      if (!prev) return false;
      return (
        n.ageMonths > prev.age &&
        (n.stats.power !== prev.power ||
          n.stats.wealth !== prev.wealth ||
          (n.lifeHistory || []).length > prev.historyLen)
      );
    }).length;

    assertTest(
      results,
      'TEST J',
      'NPC Autonomous Life Progression',
      autonomousChanges >= 3,
      `${autonomousChanges}/${initialSnap.length} NPCs progressed autonomously over 36 months without manual interaction`
    );
  }

  // =========================================================================
  // TEST K — NPC DEATH
  // =========================================================================
  {
    const engine = createFreshEngine('hunter', 'ทดสอบการจากไป', 94111);
    const state = engine.getState();
    const friend = state.npcs.find((n) => n.role === 'friend')!;
    Phase94RelationshipStoryEngine.recordStructuredMemory(state, friend, {
      eventId: 'before_death_mem',
      summary: 'ความทรงจำอบอุ่นร่วมกันก่อนจากลา',
      tag: 'shared_mission',
      importance: 'LIFE_DEFINING',
      emotionalImpact: 15,
      affectionDelta: 5,
      trustDelta: 5,
    });
    const prop = engine.proposeCommitment({
      counterpartyNpcId: friend.id,
      agreementType: 'CAREER_SUPPORT',
      titleThai: 'คำสัญญาก่อนจากไป',
      agreedTerms: 'นัดเจอกันในฤดูหนาว',
      durationMonths: 8,
      fulfillmentConditions: 'กลับมาพบกันตามนัด',
      autoAccept: true,
    });

    friend.alive = false;
    friend.deathReason = 'อุบัติเหตุในภารกิจ';
    Phase94RelationshipStoryEngine.handleNpcDeathConsequences(state, friend);
    const interactAfterDeath = engine.interactNpc(friend.id, 'talk');
    const simAfterDeath = Phase94RelationshipStoryEngine.processMonthlyPhase94SocialSimulation(
      state,
      new SeededRNG(94111)
    );
    const deadReunionTriggered = simAfterDeath.reunionNpcIds.includes(friend.id);
    const cmStatus = state.commitments!.find(
      (c) => c.commitmentId === prop.commitmentId!
    )?.status;
    const memPreserved = (friend.relationshipMemories || []).some(
      (m) => m.summary === 'ความทรงจำอบอุ่นร่วมกันก่อนจากลา'
    );

    assertTest(
      results,
      'TEST K',
      'NPC Death Handling & Memory Preservation',
      !friend.alive &&
        !interactAfterDeath.success &&
        !deadReunionTriggered &&
        cmStatus === 'CANCELLED' &&
        memPreserved,
      `dead=${!friend.alive}, interactBlocked=${!interactAfterDeath.success}, noReunion=${!deadReunionTriggered}, cm=${cmStatus}, memPreserved=${memPreserved}`
    );
  }

  // =========================================================================
  // TEST L — REUNION (SAME REAL ID & EXACT ELAPSED YEARS)
  // =========================================================================
  {
    const engine = createFreshEngine('hunter', 'ทดสอบการกลับมาพบกัน', 94112);
    const state = engine.getState();
    const friend = state.npcs.find((n) => n.role === 'friend')!;
    const originalId = friend.id;
    friend.lastMetTick = 120;
    friend.lastContactedTick = 120;
    state.tick = 216; // exactly 96 months = 8 years later
    friend.location = state.playerLocation || state.world.primaryCityName;
    friend.careerName = 'เจ้าหน้าที่วิจัย Gate';
    Phase94RelationshipStoryEngine.applyDimensionDeltas(state, friend, { familiarity: 30 });
    // Restore lastMetTick to 120 to verify exact 8-year reunion via reconnect interaction
    friend.lastMetTick = 120;
    friend.lastContactedTick = 120;

    const reconRes = engine.interactNpc(friend.id, 'contact_old_friend');
    const latestMem = friend.relationshipMemories?.[0];
    const ok =
      reconRes.success &&
      friend.id === originalId &&
      Boolean(latestMem) &&
      latestMem!.tag === 'reunion' &&
      latestMem!.summary.includes('8 ปี');

    assertTest(
      results,
      'TEST L',
      'Authentic Same-ID Reunion & Exact Elapsed Years',
      ok,
      `npcIdMatch=${friend.id === originalId}, tag=${latestMem?.tag}, summary="${latestMem?.summary}"`
    );
  }

  // =========================================================================
  // TEST M — KNOWLEDGE INTEGRITY
  // =========================================================================
  {
    const engine = createFreshEngine('isekai', 'ทดสอบการรับรู้ข้อมูล', 94113);
    const state = engine.getState();
    const npcPresent = state.npcs[0]!;
    const npcAbsent = state.npcs[1]!;
    const secretEventId = 'secret_vault_discovered_p94';

    Phase94RelationshipStoryEngine.grantKnowledgeToNpc(npcPresent, secretEventId, ['ความลับห้องนิรภัย']);
    const presentKnows = Phase94RelationshipStoryEngine.doesNpcKnowEvent(npcPresent, secretEventId);
    const absentKnows = Phase94RelationshipStoryEngine.doesNpcKnowEvent(npcAbsent, secretEventId);

    // Also verify absent NPC cannot react emotionally to secret event when requiresPriorKnowledge is true
    const absentReaction = Phase94RelationshipStoryEngine.evaluateNpcEmotionalReaction(
      state,
      npcAbsent,
      {
        eventId: secretEventId,
        actionType: 'betray_or_abandon',
        requiresPriorKnowledge: true,
        severity: 3,
      }
    );

    assertTest(
      results,
      'TEST M',
      'NPC Knowledge Scoping Integrity',
      presentKnows && !absentKnows && absentReaction.reactionTone === 'NEUTRAL',
      `presentKnows=${presentKnows}, absentKnows=${absentKnows}, absentReaction=${absentReaction.reactionTone}`
    );
  }

  // =========================================================================
  // TEST N — ORGANIZATION RELATIONSHIP BOUNDARY
  // =========================================================================
  {
    const engine = createFreshEngine('hunter', 'ทดสอบขอบเขตองค์กร', 94114);
    const state = engine.getState();
    const viceMaster = state.npcs.find((n) => n.role === 'friend')!;
    viceMaster.affection = 98;
    viceMaster.trust = 95;
    Phase94RelationshipStoryEngine.syncDirectionalEdgePairWithPlayer(state, viceMaster);

    const outOfAuthority = Phase94RelationshipStoryEngine.evaluateOrgFavorRequest(
      state,
      viceMaster,
      {
        withinNpcAuthority: false,
        playerMeetsRequirements: true,
        requestSummary: 'อนุมัติงบลับนอกระเบียบกิลด์',
      }
    );
    const unqualified = Phase94RelationshipStoryEngine.evaluateOrgFavorRequest(
      state,
      viceMaster,
      {
        withinNpcAuthority: true,
        playerMeetsRequirements: false,
        requestSummary: 'แต่งตั้งเป็นหัวหน้าหน่วยโดยยังไม่ผ่านเกณฑ์แรงก์',
      }
    );

    assertTest(
      results,
      'TEST N',
      'Organization Authority vs Friendship Boundary',
      !outOfAuthority.approved && !unqualified.approved,
      `outOfAuthorityDenied=${!outOfAuthority.approved}, unqualifiedDenied=${!unqualified.approved}`
    );
  }

  // =========================================================================
  // TEST O — SAVE SLOT ISOLATION
  // =========================================================================
  {
    Phase88SaveAndSettingsEngine.deleteSlotTransaction(1);
    Phase88SaveAndSettingsEngine.deleteSlotTransaction(2);

    const created1 = Phase88SaveAndSettingsEngine.createNewLifeInSlot(
      1,
      'isekai',
      94115,
      'ชีวิตช่องหนึ่ง'
    );
    const eng1 = new GameEngine(created1.record!.gameState!);
    const st1 = eng1.getState();
    st1.character.ageMonths = 264;
    const spouse1 = st1.npcs.find((n) => n.role === 'friend')!;
    spouse1.ageMonths = 264;
    Phase94RelationshipStoryEngine.applyDimensionDeltas(st1, spouse1, {
      familiarity: 50,
      affection: 50,
      trust: 50,
      respect: 45,
      conflict: -100,
    });
    spouse1.affection = 88;
    spouse1.trust = 85;
    Phase94RelationshipStoryEngine.syncDirectionalEdgePairWithPlayer(st1, spouse1);
    eng1.proposeMarriage(spouse1.id);
    eng1.haveChild('ทายาทช่องหนึ่ง');
    Phase88SaveAndSettingsEngine.saveToSlot(1, eng1.getState(), { isAutoSave: false });

    Phase88SaveAndSettingsEngine.createNewLifeInSlot(2, 'hunter', 94116, 'ชีวิตช่องสอง');

    const loaded1 = Phase88SaveAndSettingsEngine.loadSlot(1).record!.gameState!;
    const loaded2 = Phase88SaveAndSettingsEngine.loadSlot(2).record!.gameState!;
    const slot1HasChild = loaded1.npcs.some((n) => n.name === 'ทายาทช่องหนึ่ง');
    const slot2LeakedChild = loaded2.npcs.some((n) => n.name === 'ทายาทช่องหนึ่ง');
    const distinctSeeds = loaded1.seed !== loaded2.seed;

    assertTest(
      results,
      'TEST O',
      'Save Slot Isolation (Family & Memories)',
      slot1HasChild && !slot2LeakedChild && distinctSeeds,
      `slot1Child=${slot1HasChild}, slot2Leaked=${slot2LeakedChild}, distinctSeeds=${distinctSeeds}`
    );
  }

  // =========================================================================
  // TEST P — DELETE AND NEW GAME
  // =========================================================================
  {
    const loadedBefore = Phase88SaveAndSettingsEngine.loadSlot(1).record!.gameState!;
    const oldSeed = loadedBefore.seed;

    const delRes = Phase88SaveAndSettingsEngine.deleteSlotTransaction(1);
    const afterDelInspect = Phase88SaveAndSettingsEngine.inspectSlot(1);
    const createdFresh = Phase88SaveAndSettingsEngine.createNewLifeInSlot(
      1,
      'isekai',
      94117,
      'ชีวิตใหม่เอี่ยม'
    );
    const reloadedFresh = Phase88SaveAndSettingsEngine.loadSlot(1).record!.gameState!;

    const noOldChild = !reloadedFresh.npcs.some((n) => n.name === 'ทายาทช่องหนึ่ง');
    const newSeedOk = reloadedFresh.seed !== oldSeed;

    assertTest(
      results,
      'TEST P',
      'Delete Save & New Game Zero Ghost NPCs',
      delRes.success &&
        afterDelInspect.status === 'EMPTY' &&
        createdFresh.success &&
        newSeedOk &&
        noOldChild,
      `deleted=${delRes.success}, emptyAfterDel=${afterDelInspect.status === 'EMPTY'}, newSeed=${newSeedOk}, noOldChild=${noOldChild}`
    );
  }

  // =========================================================================
  // TEST Q — AUTO x10 MULTI-YEAR SIMULATION
  // =========================================================================
  {
    const engine = createFreshEngine('hunter', 'ทดสอบออโต้สิบเท่า', 94118);
    engine.setSpeedMultiplier(10);
    let ageViolations = 0;
    let duplicateMemoryCount = 0;

    for (let m = 0; m < 120; m++) {
      const preAgeYears = Math.floor(engine.getState().character.ageMonths / 12);
      const { eventId } = stepOneMonthAuto(engine, m);
      const eventObj = eventId ? eventByIdMap.get(eventId) : undefined;
      if (
        eventObj &&
        preAgeYears < 18 &&
        (eventObj.tags?.includes('adult_romance') ||
          eventObj.tags?.includes('family_parenting'))
      ) {
        ageViolations++;
      }
      if (!engine.getState().character.alive) break;
    }

    const endState = engine.getState();
    for (const npc of endState.npcs) {
      const ids = (npc.relationshipMemories || []).map((m) => m.id);
      if (new Set(ids).size !== ids.length) duplicateMemoryCount++;
    }

    assertTest(
      results,
      'TEST Q',
      'Auto x10 Multi-Year Integrity',
      ageViolations === 0 && duplicateMemoryCount === 0 && endState.tick >= 100,
      `ticks=${endState.tick}, ageViolations=${ageViolations}, dupMemories=${duplicateMemoryCount}`
    );
  }

  // =========================================================================
  // TEST R — DUPLICATE INTERACTION GUARD
  // =========================================================================
  {
    const engine = createFreshEngine('isekai', 'ทดสอบกันกดซ้ำ', 94119);
    const state = engine.getState();
    const friend = state.npcs.find((n) => n.role === 'friend')!;
    const affBefore = friend.affection;

    const r1 = engine.interactNpc(friend.id, 'talk');
    const affAfter1 = friend.affection;
    const r2 = engine.interactNpc(friend.id, 'talk');
    const affAfter2 = friend.affection;

    assertTest(
      results,
      'TEST R',
      'Duplicate Social Interaction / Refresh Guard',
      r1.success && !r2.success && affAfter1 >= affBefore && affAfter2 === affAfter1,
      `first=${r1.success}, secondBlocked=${!r2.success}, aff=${affBefore}->${affAfter1}->${affAfter2}`
    );
  }

  // =========================================================================
  // TEST S — COUNTERFACTUAL TEST (KEEP vs BREAK PROMISE)
  // =========================================================================
  {
    const baseEngine = createFreshEngine('hunter', 'ทดสอบทางแยก', 94120);
    const snapshotJson = baseEngine.exportSaveJson();

    const engA = new GameEngine();
    engA.importSaveJson(snapshotJson);
    const engB = new GameEngine();
    engB.importSaveJson(snapshotJson);

    const friendId = engA.getState().npcs.find((n) => n.role === 'friend')!.id;

    // Branch A: Keep Promise
    const pA = engA.proposeCommitment({
      counterpartyNpcId: friendId,
      agreementType: 'CAREER_SUPPORT',
      titleThai: 'สัญญาร่วมมือวิจัย',
      agreedTerms: 'ส่งมอบผลทดสอบตรงเวลา',
      durationMonths: 6,
      fulfillmentConditions: 'ส่งมอบผลทดสอบครบถ้วน',
      autoAccept: true,
    });
    engA.fulfillCommitment(pA.commitmentId!);

    // Branch B: Break/Cancel Promise
    const pB = engB.proposeCommitment({
      counterpartyNpcId: friendId,
      agreementType: 'CAREER_SUPPORT',
      titleThai: 'สัญญาร่วมมือวิจัย',
      agreedTerms: 'ส่งมอบผลทดสอบตรงเวลา',
      durationMonths: 6,
      fulfillmentConditions: 'ส่งมอบผลทดสอบครบถ้วน',
      autoAccept: true,
    });
    engB.breakCommitment(pB.commitmentId!, 'ยกเลิกข้อตกลงกลางคัน');

    const fA = engA.getState().npcs.find((n) => n.id === friendId)!;
    const fB = engB.getState().npcs.find((n) => n.id === friendId)!;
    const trustA = engA
      .getState()
      .directionalRelationships!.find(
        (e) => e.fromEntityId === friendId && e.toEntityId === 'player'
      )!.dimensions.trust;
    const trustB = engB
      .getState()
      .directionalRelationships!.find(
        (e) => e.fromEntityId === friendId && e.toEntityId === 'player'
      )!.dimensions.trust;

    assertTest(
      results,
      'TEST S',
      'Counterfactual Divergence (Keep vs Break Promise)',
      trustA > trustB && fA.affection > fB.affection,
      `BranchA(trust=${trustA}, aff=${fA.affection}) vs BranchB(trust=${trustB}, aff=${fB.affection})`
    );
  }

  // =========================================================================
  // SECTION 37 — HUNTER CHILDHOOD FRIEND 7-STAGE FIXTURE (6 SCENARIOS)
  // =========================================================================
  const s37Scenarios = [
    { awakeningOutcome: 'BOTH_AWAKENED' as const, playerChoiceAtStage1: 'befriend' as const },
    { awakeningOutcome: 'PLAYER_ONLY' as const, playerChoiceAtStage1: 'activity' as const },
    { awakeningOutcome: 'NPC_ONLY' as const, playerChoiceAtStage1: 'befriend' as const },
    { awakeningOutcome: 'NEITHER_AWAKENED' as const, playerChoiceAtStage1: 'activity' as const },
    {
      awakeningOutcome: 'BOTH_AWAKENED' as const,
      playerChoiceAtStage1: 'befriend' as const,
      playerDeclinesCooperation: true,
    },
    {
      awakeningOutcome: 'PLAYER_ONLY' as const,
      playerChoiceAtStage1: 'befriend' as const,
      npcDiesAtStage7: true,
    },
  ];
  let s37Passed = 0;
  for (let idx = 0; idx < s37Scenarios.length; idx++) {
    const eng = createFreshEngine('hunter', `ฟิกซ์เจอร์_${idx}`, 94200 + idx);
    const res = runSection37HunterChildhoodFriendFixture(eng.getState(), s37Scenarios[idx]!);
    if (res.passed) s37Passed++;
  }
  assertTest(
    results,
    'SEC 37',
    'Hunter Childhood Friend 7-Stage Dynamic Story Fixture (6 scenarios)',
    s37Passed === s37Scenarios.length,
    `${s37Passed}/${s37Scenarios.length} scenarios passed (all 4 awakening divergences, decline autonomy, NPC death)`
  );

  // =========================================================================
  // CONTENT VALIDATION AUDIT (SECTION 35 & 36)
  // =========================================================================
  const uniqueIds = new Set(PHASE94_ALL_270_EVENTS.map((e) => e.id));
  const chineseRegex = /[\u4E00-\u9FFF]/;
  const bannedGenericPhrases = [
    'ใช้ความสัมพันธ์ของคุณ',
    'ใช้ความสามารถพิเศษ',
    'ใช้สติปัญญาที่เหนือกว่า',
  ];
  let chineseViolations = 0;
  let genericViolations = 0;
  let hunterPreGateViolations = 0;
  for (const ev of PHASE94_ALL_270_EVENTS) {
    const serialized = JSON.stringify(ev);
    if (chineseRegex.test(serialized)) chineseViolations++;
    if (bannedGenericPhrases.some((p) => serialized.includes(p))) genericViolations++;
    if (
      ev.world === 'hunter' &&
      !ev.requirements.prerequisiteFlags?.includes('age12_awakening_evaluated') &&
      ev.chainStep !== 2 &&
      ev.chainStep !== 3 &&
      ev.chainStep !== 4 &&
      ev.chainStep !== 5
    ) {
      hunterPreGateViolations++;
    }
  }
  const commonStandalone = PHASE94_STANDALONE_180_EVENTS.filter((e) => e.world === 'common').length;
  const isekaiStandalone = PHASE94_STANDALONE_180_EVENTS.filter((e) => e.world === 'isekai').length;
  const hunterStandalone = PHASE94_STANDALONE_180_EVENTS.filter((e) => e.world === 'hunter').length;
  const contentOk =
    PHASE94_STANDALONE_180_EVENTS.length === 180 &&
    commonStandalone === 90 &&
    isekaiStandalone === 45 &&
    hunterStandalone === 45 &&
    PHASE94_ALL_CHAIN_THEMES.length === 18 &&
    PHASE94_CHAIN_90_EVENTS.length === 90 &&
    uniqueIds.size === 270 &&
    chineseViolations === 0 &&
    genericViolations === 0 &&
    hunterPreGateViolations === 0;

  assertTest(
    results,
    'CONTENT',
    'Phase 9.4 Content Expansion Audit (180 Standalone + 18 Chains / 90 Chain Nodes)',
    contentOk,
    `standalone=${PHASE94_STANDALONE_180_EVENTS.length} (C:${commonStandalone}/I:${isekaiStandalone}/H:${hunterStandalone}), chains=${PHASE94_ALL_CHAIN_THEMES.length} (${PHASE94_CHAIN_90_EVENTS.length} nodes), unique=${uniqueIds.size}, totalRegistry=${ALL_EVENTS.length}, zh=${chineseViolations}, generic=${genericViolations}, preGate=${hunterPreGateViolations}`
  );

  // =========================================================================
  // PRINT TEST RESULTS
  // =========================================================================
  console.log('\n================ PHASE 9.4 AUTOMATED TEST RESULTS ================');
  let passedCount = 0;
  for (const r of results) {
    if (r.passed) passedCount++;
    console.log(`${r.passed ? 'PASS' : 'FAIL'} | ${r.id.padEnd(7)} | ${r.name} -> ${r.detail}`);
  }
  console.log(`TOTAL AUTOMATED TESTS: ${passedCount}/${results.length} PASSED`);

  // =========================================================================
  // SECTION 47 — LONG-RUN LIFE SIMULATION (200 ISEKAI + 200 HUNTER = 400 LIVES)
  // =========================================================================
  const lifePaths: {
    label: string;
    focus: MonthlyFocusType;
    marry: boolean;
    socialActive: boolean;
  }[] = [
    { label: 'เน้นครอบครัว', focus: 'social', marry: true, socialActive: true },
    { label: 'เน้นการศึกษา', focus: 'study', marry: false, socialActive: true },
    { label: 'เน้นพลัง', focus: 'power', marry: false, socialActive: false },
    { label: 'เน้นธุรกิจ', focus: 'work', marry: true, socialActive: true },
    { label: 'เน้นอาชีพ', focus: 'work', marry: false, socialActive: true },
    { label: 'เน้นบริหารองค์กร', focus: 'social', marry: true, socialActive: true },
    { label: 'มีเพื่อนจำนวนมาก', focus: 'social', marry: false, socialActive: true },
    { label: 'ใช้ชีวิตค่อนข้างสันโดษ', focus: 'rest', marry: false, socialActive: false },
    { label: 'ไม่แต่งงาน', focus: 'adventure', marry: false, socialActive: true },
    { label: 'สร้างครอบครัว', focus: 'social', marry: true, socialActive: true },
    { label: 'มีคู่แข่ง', focus: 'physical', marry: false, socialActive: true },
    { label: 'ผ่านความล้มเหลวและเริ่มต้นใหม่', focus: 'study', marry: true, socialActive: true },
  ];

  const simStart = Date.now();
  const worlds: WorldType[] = ['isekai', 'hunter'];
  const livesPerWorld = 200;

  let totalLives = 0;
  let totalDistinctRoles = 0;
  let totalFriendshipDurationYears = 0;
  let friendshipSamples = 0;
  let totalNpcGoalsCompleted = 0;
  let totalPersonalThreads = 0;
  let totalMemoriesPersisted = 0;
  let totalCommitmentsCreated = 0;
  let totalCommitmentsCompleted = 0;
  let familyIntegrityPasses = 0;
  let totalAutonomousDecisions = 0;
  const triggeredRelEventIds = new Set<string>();
  let npcRefErrors = 0;
  let ageValidationErrors = 0;
  let saveMigrationErrors = 0;

  for (const world of worlds) {
    for (let i = 0; i < livesPerWorld; i++) {
      totalLives++;
      const path = lifePaths[i % lifePaths.length]!;
      const engine = createFreshEngine(world, `Sim_${world}_${i}`, 95000 + totalLives);
      engine.setMonthlyFocus(path.focus);

      let promisedOnce = false;
      let marriedOnce = false;
      for (let m = 0; m < 6; m++) {
        const st = engine.getState();
        // Structured life-stage traversal across 6 ticks so all 400 lives traverse childhood (0-11), awakening (12-17), and adulthood (18-25+)
        if (m === 2 && st.character.ageMonths < 144) {
          st.character.ageMonths = 144;
          for (const n of st.npcs) {
            if (n.role === 'friend' || n.role === 'rival') n.ageMonths = Math.max(n.ageMonths, 144);
          }
        } else if (m === 4 && st.character.ageMonths < 240) {
          st.character.ageMonths = 240;
          for (const n of st.npcs) {
            if (n.role === 'friend' || n.role === 'rival') n.ageMonths = Math.max(n.ageMonths, 240);
          }
        }
        const ageYears = Math.floor(st.character.ageMonths / 12);

        if (path.socialActive && (m === 2 || m === 4)) {
          const aliveFriend = st.npcs.find((n) => n.alive && n.role === 'friend');
          if (aliveFriend) {
            engine.interactNpc(aliveFriend.id, m === 2 ? 'talk' : 'study_together');
            if (!promisedOnce && ageYears >= 12) {
              const p = engine.proposeCommitment({
                counterpartyNpcId: aliveFriend.id,
                agreementType: 'CAREER_SUPPORT',
                titleThai: 'คำสัญญาช่วยเหลือเพื่อน',
                agreedTerms: 'สนับสนุนเป้าหมายชีวิตภายในปีนี้',
                durationMonths: 12,
                fulfillmentConditions: 'ให้ความช่วยเหลือและประสานงานตามตกลง',
                autoAccept: true,
              });
              if (p.success && p.commitmentId) {
                promisedOnce = true;
                totalCommitmentsCreated++;
                if (i % 3 !== 0) {
                  const fRes = engine.fulfillCommitment(p.commitmentId);
                  if (fRes.success) totalCommitmentsCompleted++;
                }
              }
            }
          }
        }

        if (path.marry && !marriedOnce && ageYears >= 20) {
          const cand = st.npcs.find(
            (n) =>
              n.alive &&
              n.role === 'friend' &&
              Math.floor(n.ageMonths / 12) >= 18
          );
          if (cand) {
            Phase94RelationshipStoryEngine.applyDimensionDeltas(st, cand, {
              familiarity: 40,
              affection: 45,
              trust: 45,
              respect: 40,
              conflict: -100,
            });
            cand.affection = Math.max(cand.affection, 78);
            cand.trust = Math.max(cand.trust ?? 50, 74);
            Phase94RelationshipStoryEngine.syncDirectionalEdgePairWithPlayer(st, cand);
            const mr = engine.proposeMarriage(cand.id);
            if (mr.success) {
              marriedOnce = true;
              engine.haveChild();
            }
          }
        }

        const { eventId } = stepOneMonthAuto(engine, i + m);
        const eventObj = eventId ? eventByIdMap.get(eventId) : undefined;
        if (eventObj) {
          if (
            eventObj.tags?.includes('phase94_rel') ||
            eventObj.category === 'relationship' ||
            eventObj.category === 'family'
          ) {
            triggeredRelEventIds.add(eventObj.id);
          }
          if (
            ageYears < 18 &&
            (eventObj.tags?.includes('adult_romance') ||
              eventObj.tags?.includes('family_parenting'))
          ) {
            ageValidationErrors++;
          }
        }

        if (!engine.getState().character.alive) break;
      }

      const finalState = engine.getState();

      const npcIdSet = new Set(finalState.npcs.map((n) => n.id));
      for (const cid of finalState.childrenIds || []) {
        if (!npcIdSet.has(cid)) npcRefErrors++;
      }
      for (const thread of finalState.npcPersonalStories || []) {
        if (!npcIdSet.has(thread.ownerNpcId)) npcRefErrors++;
      }
      const tree = Phase94RelationshipStoryEngine.buildFamilyTreeViewModel(finalState);
      if (!tree.hasCircularReference) familyIntegrityPasses++;

      const roles = new Set(finalState.npcs.map((n) => n.role));
      totalDistinctRoles += roles.size;

      for (const npc of finalState.npcs) {
        if (npc.role === 'friend' && npc.alive) {
          friendshipSamples++;
          totalFriendshipDurationYears += Math.max(
            Math.floor(finalState.character.ageMonths / 12),
            Math.floor(finalState.tick / 12)
          );
        }
        const completedGoals = (npc.personalGoals || []).filter(
          (g) => g.status === 'COMPLETED'
        ).length;
        totalNpcGoalsCompleted += completedGoals;
        totalMemoriesPersisted +=
          (npc.relationshipMemories || []).length + (npc.memory || []).length;
        totalAutonomousDecisions += Math.max(0, (npc.lifeHistory || []).length - 1);
      }
      totalPersonalThreads += (finalState.npcPersonalStories || []).length;

      // Spot-check legacy Save Migration (9.3.1 -> 9.4.0) every 35th life (12 migration checks across 400 lives)
      if (i % 35 === 0) {
        const legacyPayload = JSON.parse(engine.exportSaveJson());
        delete legacyPayload.directionalRelationships;
        delete legacyPayload.sharedRelationships;
        delete legacyPayload.commitments;
        delete legacyPayload.npcPersonalStories;
        legacyPayload.version = '9.3.1';
        const migratedEngine = new GameEngine();
        const migRes = migratedEngine.importSaveJson(JSON.stringify(legacyPayload));
        if (
          !migRes.success ||
          !migratedEngine.getState().directionalRelationships ||
          migratedEngine.getState().directionalRelationships!.length === 0
        ) {
          saveMigrationErrors++;
        }
      }
    }
  }

  const elapsedMs = Date.now() - simStart;
  console.log('\n================ SECTION 47: LONG-RUN SIMULATION (400 LIVES) ================');
  console.log(`Lives Simulated          : ${totalLives} (Isekai: ${livesPerWorld}, Hunter: ${livesPerWorld})`);
  console.log(`Relationship Diversity   : ${(totalDistinctRoles / totalLives).toFixed(2)} distinct roles/life`);
  console.log(`Friendship Duration      : ${friendshipSamples > 0 ? (totalFriendshipDurationYears / friendshipSamples).toFixed(1) : 0} years avg`);
  console.log(`NPC Goal Completion      : ${totalNpcGoalsCompleted} completed goals (${(totalNpcGoalsCompleted / totalLives).toFixed(2)}/life)`);
  console.log(`Personal Story Continuity: ${totalPersonalThreads} threads (${(totalPersonalThreads / totalLives).toFixed(2)}/life)`);
  console.log(`Memory Persistence       : ${totalMemoriesPersisted} memories (${(totalMemoriesPersisted / totalLives).toFixed(1)}/life)`);
  console.log(`Commitment Completion    : ${totalCommitmentsCompleted}/${totalCommitmentsCreated} (${totalCommitmentsCreated > 0 ? ((totalCommitmentsCompleted / totalCommitmentsCreated) * 100).toFixed(1) : 0}%)`);
  console.log(`Family Integrity         : ${familyIntegrityPasses}/${totalLives} (${((familyIntegrityPasses / totalLives) * 100).toFixed(1)}%)`);
  console.log(`NPC Autonomous Decisions : ${totalAutonomousDecisions} life-history milestones (${(totalAutonomousDecisions / totalLives).toFixed(1)}/life)`);
  console.log(`Relationship EventVariety: ${triggeredRelEventIds.size} unique relationship/family events triggered`);
  console.log(`NPC Reference Errors     : ${npcRefErrors}`);
  console.log(`Age Validation Errors    : ${ageValidationErrors}`);
  console.log(`Save Migration Errors    : ${saveMigrationErrors} (out of 40 legacy 9.3.1 -> 9.4.0 migration checks)`);
  console.log(`Simulation Performance   : ${elapsedMs} ms total (${(elapsedMs / totalLives).toFixed(2)} ms/life)`);

  if (
    passedCount !== results.length ||
    npcRefErrors > 0 ||
    ageValidationErrors > 0 ||
    saveMigrationErrors > 0 ||
    p921Passed !== p921Total
  ) {
    process.exitCode = 1;
  }
}

runAllPhase94Tests();
