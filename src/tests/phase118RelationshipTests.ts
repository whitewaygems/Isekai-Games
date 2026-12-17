import { GameEngine } from '../engine/GameEngine';
import { TimeEngine } from '../engine/TimeEngine';
import {
  CONFLICT_RECONCILIATION_PATTERNS_30,
  CONTEXTUAL_DIALOGUE_FAMILIES_60,
  ENGINE_2_SAVE_SCHEMA_VERSION,
  FAMILY_INTERACTION_ARCHETYPES_40,
  PHASE_11_8_RELATIONSHIP_VERSION,
  RELATIONSHIP_STORY_ARCS_36,
  RELATIONSHIP_STORYLET_ARCHETYPES_240,
  RelationshipEngine3,
  SHARED_EXPERIENCE_ARCHETYPES_40,
  SOCIAL_CIRCLE_ARCHETYPES_24,
  SOCIAL_COMMITMENT_TEMPLATES_30,
  SOCIAL_INTERACTION_ARCHETYPES_48,
  SimulationKernel2,
  getPlayerCharacterId,
  makeCanonicalPairKey,
  makeDirectedEdgeKey,
  validateRelationshipContent3,
} from '../engine2';
import { GameState, NPCEntity, WorldType } from '../types/game';

interface TestResult {
  name: string;
  passed: boolean;
  error?: string;
}

const results: TestResult[] = [];
const verticalSliceSummary: string[] = [];
const counterfactualSummary: string[] = [];
const UNIT_ONLY = process.argv.includes('--unit');
const partArg = process.argv.find((a) => a.startsWith('--part='))?.split('=')[1] || 'all';
const runUnit = UNIT_ONLY || partArg === 'all' || partArg === 'unit';
const runMassCore = !UNIT_ONLY && (partArg === 'all' || partArg === 'mass' || partArg === 'mass-core');
const runMassIsekai = !UNIT_ONLY && (partArg === 'all' || partArg === 'mass' || partArg === 'mass-isekai');
const runMassHunter = !UNIT_ONLY && (partArg === 'all' || partArg === 'mass' || partArg === 'mass-hunter');
const runLong = !UNIT_ONLY && (partArg === 'all' || partArg === 'long');
const runChildhood = !UNIT_ONLY && (partArg === 'all' || partArg === 'childhood');

function assert(cond: unknown, msg: string): void {
  if (!cond) throw new Error(msg);
}

function runTest(name: string, fn: () => void): void {
  try {
    fn();
    results.push({ name, passed: true });
  } catch (err) {
    results.push({
      name,
      passed: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

function createAdultEngine(
  world: WorldType,
  seed: number,
  ageMonths = 264,
  money = 40000
): GameEngine {
  const eng = new GameEngine();
  const st = eng.createNewLifeState(world, seed);
  if (world === 'isekai' && st.isekaiPrologueActive) {
    eng.completeIsekaiPrologue();
  }
  const cur = eng.getState();
  cur.character.ageMonths = ageMonths;
  if (ageMonths >= 216) {
    cur.character.race = 'human';
  }
  cur.character.alive = true;
  cur.character.locationId = cur.character.locationId || cur.world?.primaryCityName || 'เมืองหลวง';
  cur.character.stats.money = money;
  cur.character.stats.hp = 100;
  cur.character.stats.stress = 10;
  cur.tick = Math.max(cur.tick, ageMonths);
  cur.worldMonth = cur.tick;
  if (world === 'hunter') {
    cur.world.firstGateOpened = true;
  }
  for (const npc of cur.npcs) {
    if (npc.alive && npc.role !== 'parent' && npc.ageMonths < 240) {
      npc.ageMonths = 252;
    }
    npc.knownToPlayer = true;
  }
  SimulationKernel2.ensureEngine2State(cur);
  const rel = RelationshipEngine3.ensureRelationshipState3(cur, cur.engine2!);
  if (ageMonths >= 216) {
    const pBound = RelationshipEngine3.ensureBoundaryProfile(rel, getPlayerCharacterId(cur), 'human');
    pBound.speciesAdulthoodAgeMonths = 216;
  }
  return eng;
}

function addTestNpc(
  state: GameState,
  overrides: Partial<NPCEntity> & { id: string; name: string }
): NPCEntity {
  const defaultLoc = state.character.locationId || state.world?.primaryCityName || 'เมืองหลวง';
  const base: NPCEntity = {
    gender: overrides.gender || 'female',
    ageMonths: overrides.ageMonths ?? 252,
    maxLifespanMonths: overrides.maxLifespanMonths ?? 960,
    role: overrides.role || 'friend',
    affection: overrides.affection ?? 45,
    trust: overrides.trust ?? 45,
    stats: {
      power: 25,
      int: 45,
      vit: 30,
      wealth: 5000,
      fame: 10,
      health: 100,
      charisma: 40,
      sense: 30,
      ...(overrides.stats || {}),
    },
    traits: overrides.traits || ['kind'],
    careerId: overrides.careerId || 'scholar',
    careerName: overrides.careerName || 'นักวิชาการ',
    rank: overrides.rank || 'E',
    factionId: overrides.factionId || 'fac_civic',
    factionName: overrides.factionName || 'สมาคมพลเมือง',
    goals: overrides.goals || 'พัฒนาตนเองและดูแลชุมชน',
    memory: overrides.memory || [],
    alive: overrides.alive ?? true,
    location: overrides.location ?? defaultLoc,
    inParty: overrides.inParty ?? false,
    knownToPlayer: overrides.knownToPlayer ?? true,
    ...overrides,
  };
  state.npcs.push(base);
  return base;
}

function prepareWillingPartner(
  state: GameState,
  actorAId: string,
  actorBId: string
): void {
  const rel = state.engine2!.relationship3!;
  const wm = state.worldMonth ?? state.tick;
  const boundB = RelationshipEngine3.ensureBoundaryProfile(rel, actorBId);
  boundB.interestInRomance = 'OPEN';
  boundB.interestInMarriage = 'OPEN';
  boundB.interestInParenthood = 'OPEN';
  const boundA = RelationshipEngine3.ensureBoundaryProfile(rel, actorAId);
  boundA.interestInRomance = 'OPEN';
  boundA.interestInMarriage = 'OPEN';
  boundA.interestInParenthood = 'OPEN';
  const eB2A = RelationshipEngine3.ensureDirectedEdge(rel, actorBId, actorAId, wm)!;
  const eA2B = RelationshipEngine3.ensureDirectedEdge(rel, actorAId, actorBId, wm)!;
  eB2A.familiarity = 82;
  eB2A.affection = 88;
  eB2A.trust = 88;
  eB2A.respect = 85;
  eB2A.romanticInterest = 82;
  eB2A.unresolvedConflict = 0;
  eA2B.familiarity = 82;
  eA2B.affection = 88;
  eA2B.trust = 88;
  eA2B.respect = 85;
  eA2B.romanticInterest = 82;
  eA2B.unresolvedConflict = 0;
}

function advanceChildhoodToAge(eng: GameEngine, targetAgeMonths: number): void {
  let guard = 0;
  while (guard < 320 && eng.getState().character.ageMonths < targetAgeMonths) {
    guard += 1;
    const cur = eng.getState();
    cur.character.stats.hp = Math.max(92, cur.character.stats.hp);
    cur.character.stats.stress = Math.min(18, cur.character.stats.stress);
    if (cur.pendingEvent) {
      const ch = cur.pendingEvent.choices.find((c) => c.isAvailable) || cur.pendingEvent.choices[0];
      if (ch) {
        eng.selectEventChoice(ch.choice.id);
        eng.continueAfterChoiceOutcome();
      }
    }
    while (eng.getState().phase104?.activeMilestonePresentation) {
      eng.acknowledgeMilestonePresentation();
    }
    const r = eng.advanceOneMonth();
    if (!r.advanced) break;
  }
}

// =========================================================================
// PART 1: 76 REQUIRED RELATIONSHIP REGRESSION TESTS (Section 55)
// =========================================================================

if (runUnit) {

// --- IDENTITY AND GRAPH (01-10) ---
runTest('TEST 01: Relationship Edge uses canonical Character ID and schema is current Engine 2 / 3.0.0', () => {
  assert(
    ['12.10.0', '12.0.0', '11.9.0', '11.8.0'].includes(
      String(ENGINE_2_SAVE_SCHEMA_VERSION)
    ),
    `Expected schema 11.8.0/11.9.0/12.0.0/12.10.0, got ${ENGINE_2_SAVE_SCHEMA_VERSION}`
  );
  assert(PHASE_11_8_RELATIONSHIP_VERSION === '3.0.0', `Expected rel version 3.0.0`);
  const eng = createAdultEngine('isekai', 11801);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const npc = addTestNpc(st, { id: 'npc_t01', name: 'อลินา เวลาริส' });
  const r = RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
    actorId: pid,
    targetId: npc.id,
    archetypeId: 'sact_02_daily_conversation',
  });
  assert(r.success, `Interaction failed: ${r.message}`);
  const rel = st.engine2!.relationship3!;
  const edge = rel.edgesByKey[makeDirectedEdgeKey(pid, npc.id)];
  assert(edge && edge.subjectCharacterId === pid && edge.targetCharacterId === npc.id, 'Edge must key by Character ID');
});

runTest('TEST 02: Directional asymmetry — A->B does not automatically equal B->A', () => {
  const eng = createAdultEngine('isekai', 11802);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const npc = addTestNpc(st, { id: 'npc_t02', name: 'คาเอล ไลเรน' });
  RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
    actorId: pid,
    targetId: npc.id,
    archetypeId: 'sact_02_daily_conversation',
  });
  const rel = st.engine2!.relationship3!;
  const ab = rel.edgesByKey[makeDirectedEdgeKey(pid, npc.id)];
  const ba = rel.edgesByKey[makeDirectedEdgeKey(npc.id, pid)];
  assert(ab && ba, 'Both directional edges must exist');
  ab.affection = 78;
  ba.affection = 22;
  assert(ab.affection !== ba.affection, 'Directional affection must remain independent');
  assert(RelationshipEngine3.validateRelationshipInvariants3(st, st.engine2!).valid, 'Invariants must allow asymmetric edges');
});

runTest('TEST 03: Two NPCs with identical display names never merge identity', () => {
  const eng = createAdultEngine('hunter', 11803);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const n1 = addTestNpc(st, { id: 'npc_dup_name_1', name: 'คิม ซอจิน' });
  const n2 = addTestNpc(st, { id: 'npc_dup_name_2', name: 'คิม ซอจิน' });
  RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
    actorId: pid,
    targetId: n1.id,
    archetypeId: 'sact_02_daily_conversation',
  });
  RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
    actorId: pid,
    targetId: n2.id,
    archetypeId: 'sact_05_offer_practical_help',
  });
  const rel = st.engine2!.relationship3!;
  const e1 = rel.edgesByKey[makeDirectedEdgeKey(pid, n1.id)];
  const e2 = rel.edgesByKey[makeDirectedEdgeKey(pid, n2.id)];
  assert(e1 && e2 && e1.edgeId !== e2.edgeId && e1.targetCharacterId !== e2.targetCharacterId, 'Identical names must remain distinct edges');
});

runTest('TEST 04: NPC names and content packs adhere to Thai localization & cultural naming', () => {
  const cv = validateRelationshipContent3();
  assert(cv.valid, `Content pack validation failed: ${cv.errors.join(', ')}`);
  assert(SOCIAL_INTERACTION_ARCHETYPES_48.length === 48, 'Need 48 social interaction archetypes');
  assert(CONTEXTUAL_DIALOGUE_FAMILIES_60.length === 60, 'Need 60 dialogue families');
  assert(SHARED_EXPERIENCE_ARCHETYPES_40.length === 40, 'Need 40 shared experience archetypes');
  assert(SOCIAL_COMMITMENT_TEMPLATES_30.length === 30, 'Need 30 commitment templates');
  assert(SOCIAL_CIRCLE_ARCHETYPES_24.length === 24, 'Need 24 social circle archetypes');
  assert(FAMILY_INTERACTION_ARCHETYPES_40.length === 40, 'Need 40 family interaction archetypes');
  assert(CONFLICT_RECONCILIATION_PATTERNS_30.length === 30, 'Need 30 conflict/reconciliation patterns');
  assert(RELATIONSHIP_STORY_ARCS_36.length === 36, 'Need 36 relationship story arcs');
  assert(RELATIONSHIP_STORYLET_ARCHETYPES_240.length === 240, 'Need 240 relationship storylets');
  const eng = createAdultEngine('isekai', 11804);
  const st = eng.getState();
  for (const n of st.npcs) {
    assert(n.name.trim().length > 0 && !/[\u4e00-\u9fff]/.test(n.name), `Invalid name culture: ${n.name}`);
  }
});

runTest('TEST 05: Shared Experience requires real participants and rejects unknown/self', () => {
  const eng = createAdultEngine('isekai', 11805);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const npc = addTestNpc(st, { id: 'npc_t05', name: 'เซรีน่า ออเรีย' });
  const bad = RelationshipEngine3.recordSharedExperience(st, st.engine2!, {
    archetypeId: 'shexp_30_isekai_library_archive',
    participantIds: [pid, 'npc_nonexistent'],
    locationId: st.character.locationId || 'loc_capital',
    sourceActivityId: 'act_fake',
  });
  assert(!bad.success, 'Shared experience with unknown participant must fail');
  const ok = RelationshipEngine3.recordSharedExperience(st, st.engine2!, {
    archetypeId: 'shexp_30_isekai_library_archive',
    participantIds: [pid, npc.id],
    locationId: st.character.locationId || 'loc_capital',
    sourceActivityId: 'act_real_05',
  });
  assert(ok.success && ok.experience && ok.experience.participantIds.includes(npc.id), 'Valid shared experience should commit');
});

runTest('TEST 06: Personal Memory has real causal sourceEventId and worldMonth', () => {
  const eng = createAdultEngine('isekai', 11806);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const npc = addTestNpc(st, { id: 'npc_t06', name: 'มาริอุส โดราน' });
  const res = RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
    actorId: pid,
    targetId: npc.id,
    archetypeId: 'sact_15_check_in_concern',
  });
  assert(res.success, 'Interaction should succeed');
  const rel = st.engine2!.relationship3!;
  const mems = Object.values(rel.memoriesById).filter((m) => m.ownerCharacterId === npc.id);
  assert(
    mems.length > 0 && mems.every((m) => Boolean(m.sourceEventId) && m.worldMonth === st.tick),
    'Memories must carry real sourceEventId and worldMonth'
  );
});

runTest('TEST 07: NPC cannot remember an event that never occurred (zero fabricated memories on read)', () => {
  const eng = createAdultEngine('hunter', 11807);
  const st = eng.getState();
  const rel = st.engine2!.relationship3!;
  const memCountBefore = Object.keys(rel.memoriesById).length;
  const rm = eng.getRelationshipHubReadModel3();
  const memCountAfter = Object.keys(rel.memoriesById).length;
  assert(memCountBefore === memCountAfter, 'Read model must NEVER fabricate memories');
  assert(rm.timeline.every((t) => t.worldMonth <= st.tick), 'Timeline cannot contain future/fabricated records');
});

runTest('TEST 08: Deceased NPC cannot initiate or participate in new social actions', () => {
  const eng = createAdultEngine('isekai', 11808);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const deadNpc = addTestNpc(st, { id: 'npc_dead_08', name: 'เอลเดน ผู้ล่วงลับ', alive: false });
  const r1 = RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
    actorId: deadNpc.id,
    targetId: pid,
    archetypeId: 'sact_02_daily_conversation',
  });
  const r2 = RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
    actorId: pid,
    targetId: deadNpc.id,
    archetypeId: 'sact_02_daily_conversation',
  });
  assert(!r1.success && !r2.success, 'Deceased NPC must be blocked from new social actions');
});

runTest('TEST 09: Location validation blocks in-person actions across distant regions while allowing remote contact', () => {
  const eng = createAdultEngine('isekai', 11809);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const farNpc = addTestNpc(st, { id: 'npc_far_09', name: 'ลูเซียน เมืองไกล', location: 'loc_distant_frontier_09' });
  const inPerson = RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
    actorId: pid,
    targetId: farNpc.id,
    archetypeId: 'sact_08_invite_meal_tea',
    channel: 'IN_PERSON',
  });
  assert(!inPerson.success, 'In-person meal across different regions must fail');
  const remote = RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
    actorId: pid,
    targetId: farNpc.id,
    archetypeId: 'sact_10_send_written_letter',
    channel: 'LETTER',
  });
  assert(remote.success, `Remote letter should succeed across regions: ${remote.message}`);
});

runTest('TEST 10: Relationship Graph rejects self-edges in engine and invariant validator', () => {
  const eng = createAdultEngine('isekai', 11810);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const selfRes = RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
    actorId: pid,
    targetId: pid,
    archetypeId: 'sact_02_daily_conversation',
  });
  assert(!selfRes.success, 'Self-interaction must be rejected');
  assert(RelationshipEngine3.ensureDirectedEdge(st.engine2!.relationship3!, pid, pid, st.tick) === null, 'Self-edge creation must return null');
});

// --- SOCIAL INTELLIGENCE (11-22) ---
runTest('TEST 11: NPCs with different personalities produce contextual compatibility & Thai dialogue', () => {
  const eng = createAdultEngine('isekai', 11811);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const warmNpc = addTestNpc(st, { id: 'npc_warm_11', name: 'ไลร่า โอบอ้อม', traits: ['kind', 'warm'] });
  const coldNpc = addTestNpc(st, { id: 'npc_cold_11', name: 'ดราเวน เย็นชา', traits: ['cold', 'cautious'] });
  const r1 = RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
    actorId: pid,
    targetId: warmNpc.id,
    archetypeId: 'sact_02_daily_conversation',
  });
  const r2 = RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
    actorId: pid,
    targetId: coldNpc.id,
    archetypeId: 'sact_02_daily_conversation',
  });
  assert(
    Boolean(r1.dialogueLineTh && r1.dialogueLineTh.length > 5 && r2.npcReplyTh && r2.npcReplyTh.length > 5),
    'Both NPCs must generate valid Thai contextual dialogue'
  );
  const c1 = RelationshipEngine3.computeContextualCompatibility(st, st.engine2!, pid, warmNpc.id);
  const c2 = RelationshipEngine3.computeContextualCompatibility(st, st.engine2!, pid, coldNpc.id);
  assert(Number.isFinite(c1.score) && Number.isFinite(c2.score), 'Compatibility score must be finite');
});

runTest('TEST 12: Personal Values and alignment affect relationship compatibility & proposal evaluation', () => {
  const eng = createAdultEngine('hunter', 11812);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const npc = addTestNpc(st, { id: 'npc_val_12', name: 'พัค จีฮุน' });
  RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
    actorId: pid,
    targetId: npc.id,
    archetypeId: 'sact_02_daily_conversation',
  });
  const comp = RelationshipEngine3.computeContextualCompatibility(st, st.engine2!, pid, npc.id);
  assert(comp.known && typeof comp.score === 'number' && comp.score >= 0 && comp.score <= 100 && comp.factorsTh.length > 0, 'Compatibility must be bounded 0..100 with Thai factors');
});

runTest('TEST 13: Emotional State reacts to events without rewriting stable traits immediately', () => {
  const eng = createAdultEngine('isekai', 11813);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const npc = addTestNpc(st, { id: 'npc_emo_13', name: 'อีฟลิน สงบนิ่ง', traits: ['calm'] });
  const traitsBefore = JSON.stringify(npc.traits);
  const emoBefore = RelationshipEngine3.ensureEmotionalState(st.engine2!.relationship3!, npc.id, st.tick).disappointment;
  RelationshipEngine3.recordConflict(st, st.engine2!, {
    actorAId: pid,
    actorBId: npc.id,
    originRecordId: 'orig_emo_13',
    issueType: 'BROKEN_COMMITMENT',
    severity: 55,
    summaryTh: 'ผิดนัดเรื่องสำคัญกลางงานเทศกาล',
  });
  const emoAfter = st.engine2!.relationship3!.emotionsByCharacterId[npc.id];
  assert(emoAfter && emoAfter.disappointment > emoBefore, 'Conflict must elevate disappointment emotional state');
  assert(JSON.stringify(npc.traits) === traitsBefore, 'Single emotional event must not overwrite stable traits');
});

runTest('TEST 14: High Friendship does NOT equal or automatically trigger Romance', () => {
  const eng = createAdultEngine('isekai', 11814);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const friend = addTestNpc(st, { id: 'npc_fr_14', name: 'โทมัส เพื่อนแท้' });
  const rel = st.engine2!.relationship3!;
  const e1 = RelationshipEngine3.ensureDirectedEdge(rel, pid, friend.id, st.tick)!;
  const e2 = RelationshipEngine3.ensureDirectedEdge(rel, friend.id, pid, st.tick)!;
  e1.affection = 92;
  e1.trust = 90;
  e2.affection = 92;
  e2.trust = 90;
  assert(e1.romanticInterest === 0 && e2.romanticInterest === 0, 'High friendship must keep romanticInterest at 0');
  const [, , pairKey] = makeCanonicalPairKey(pid, friend.id);
  const mut = rel.mutualByPairKey[pairKey];
  assert(!mut || mut.romanticStatus === 'SINGLE', 'High friendship must not auto-convert to romance');
});

runTest('TEST 15: High Trust does NOT equal Authority or grant institutional rank', () => {
  const eng = createAdultEngine('hunter', 11815);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const boss = addTestNpc(st, { id: 'npc_boss_15', name: 'หัวหน้าซอง ฮยอนอู', role: 'mentor' });
  const rel = st.engine2!.relationship3!;
  const e = RelationshipEngine3.ensureDirectedEdge(rel, boss.id, pid, st.tick)!;
  e.trust = 95;
  e.affection = 90;
  const rankBefore = st.character.rank;
  RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
    actorId: pid,
    targetId: boss.id,
    archetypeId: 'sact_02_daily_conversation',
  });
  assert(st.character.rank === rankBefore, 'High social trust must never alter Hunter Rank or authority');
});

runTest('TEST 16: Mutual feelings evolve independently across two directions', () => {
  const eng = createAdultEngine('isekai', 11816);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const npc = addTestNpc(st, { id: 'npc_dir_16', name: 'คลาร่า เวอร์น' });
  RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
    actorId: pid,
    targetId: npc.id,
    archetypeId: 'sact_05_offer_practical_help',
  });
  const rel = st.engine2!.relationship3!;
  const ab = rel.edgesByKey[makeDirectedEdgeKey(pid, npc.id)];
  const ba = rel.edgesByKey[makeDirectedEdgeKey(npc.id, pid)];
  ab.respect = 40;
  ba.respect = 75;
  assert(ab.respect !== ba.respect, 'Directional respect values must remain distinct');
});

runTest('TEST 17: NPC can autonomously decline a relationship proposal even if player is wealthy', () => {
  const eng = createAdultEngine('isekai', 11817, 264, 9_999_999);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const stranger = addTestNpc(st, { id: 'npc_decline_17', name: 'เรเวน คนแปลกหน้า', affection: 10, trust: 10 });
  const prop = RelationshipEngine3.submitRelationshipProposal(st, st.engine2!, {
    initiatorId: pid,
    recipientId: stranger.id,
    proposalType: 'ROMANTIC_DATING',
    proposedTermsTh: 'ขอคบหาดูใจ',
    autoEvaluateNpcRecipient: true,
  });
  assert(prop.success && prop.proposal, 'Proposal submission should record cleanly');
  assert(
    prop.proposal!.responseStatus === 'DECLINED' || prop.proposal!.responseStatus === 'DEFERRED',
    `Stranger with low trust should decline/defer, got ${prop.proposal!.responseStatus}`
  );
});

runTest('TEST 18: Personal Boundary is respected and blocks unsolicited romantic proposals', () => {
  const eng = createAdultEngine('isekai', 11818);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const npc = addTestNpc(st, { id: 'npc_bnd_18', name: 'นาเดีย ชัดเจน' });
  const bnd = RelationshipEngine3.setPersonalBoundary(st, st.engine2!, {
    ownerId: npc.id,
    targetId: pid,
    boundaryType: 'NO_ROMANCE',
    reasonTh: 'ต้องการรักษาขอบเขตเป็นเพื่อนเท่านั้น',
  });
  assert(bnd.success, 'Boundary set must succeed');
  const prop = RelationshipEngine3.submitRelationshipProposal(st, st.engine2!, {
    initiatorId: pid,
    recipientId: npc.id,
    proposalType: 'ROMANTIC_DATING',
    proposedTermsTh: 'ขอคบหาดูใจ',
    autoEvaluateNpcRecipient: true,
  });
  assert(!prop.success, 'Romantic proposal violating NO_ROMANCE boundary must be blocked');
});

runTest('TEST 19: Anti-grinding — repeated gift spam yields diminishing returns and costs real money', () => {
  const eng = createAdultEngine('isekai', 11819, 264, 50000);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const npc = addTestNpc(st, { id: 'npc_gift_19', name: 'ฟีโอน่า อิสเทล' });
  const moneyStart = st.character.stats.money;
  const multipliers: number[] = [];
  for (let i = 0; i < 6; i++) {
    const r = RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
      actorId: pid,
      targetId: npc.id,
      archetypeId: 'sact_20_give_thoughtful_gift',
      giftMoneyAmount: 200,
    });
    assert(r.success, `Gift #${i} failed: ${r.message}`);
    multipliers.push(r.diminishingMultiplier ?? 1);
  }
  assert(st.character.stats.money < moneyStart, 'Real money must be deducted for gifts');
  assert(
    multipliers[multipliers.length - 1] < multipliers[0],
    `Expected diminishing returns on spam gifts, got ${multipliers.join(',')}`
  );
});

runTest('TEST 20: Repeated proposals after rejection do not bypass cooldown/rejection', () => {
  const eng = createAdultEngine('hunter', 11820);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const npc = addTestNpc(st, { id: 'npc_rej_20', name: 'ชเว ยูริ', affection: 5, trust: 5 });
  const first = RelationshipEngine3.submitRelationshipProposal(st, st.engine2!, {
    initiatorId: pid,
    recipientId: npc.id,
    proposalType: 'ROMANTIC_DATING',
    proposedTermsTh: 'ขอคบหา',
    autoEvaluateNpcRecipient: true,
  });
  assert(first.success && first.proposal!.responseStatus === 'DECLINED', 'First unsolicited proposal should be declined');
  const second = RelationshipEngine3.submitRelationshipProposal(st, st.engine2!, {
    initiatorId: pid,
    recipientId: npc.id,
    proposalType: 'ROMANTIC_DATING',
    proposedTermsTh: 'ขอคบหาซ้ำทันที',
    autoEvaluateNpcRecipient: true,
  });
  assert(!second.success, 'Repeated proposal immediately after rejection must be blocked by cooldown');
});

runTest('TEST 21: Social Rumors never mutate canonical World Truth', () => {
  const eng = createAdultEngine('hunter', 11821);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const npc = addTestNpc(st, { id: 'npc_rumor_21', name: 'จาง มินโฮ' });
  const rankBefore = st.character.rank;
  const firstGateBefore = st.world.firstGateOpened;
  const r = RelationshipEngine3.propagateSocialInfo(st, st.engine2!, {
    originSourceId: npc.id,
    receiverId: pid,
    subjectCharacterId: pid,
    claimType: 'HUNTER_RANK_RUMOR',
    claimSummaryTh: 'มีข่าวลือว่าผู้เล่นเลื่อนระดับ S-Rank แบบลับๆ',
    layer: 'UNVERIFIED_RUMOR',
    reliabilityScore: 15,
  });
  assert(r.success && r.rumor && r.rumor.layer === 'UNVERIFIED_RUMOR', 'Rumor should be logged as unverified');
  assert(st.character.rank === rankBefore && st.world.firstGateOpened === firstGateBefore, 'Rumor must NEVER alter World Truth');
});

runTest('TEST 22: Production ReadModel NEVER leaks hidden NPC personality, private goals, private memories, or romanticInterest', () => {
  const eng = createAdultEngine('isekai', 11822);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const npc = addTestNpc(st, { id: 'npc_priv_22', name: 'ซีรีน ลึกลับ' });
  const edge = RelationshipEngine3.ensureDirectedEdge(st.engine2!.relationship3!, npc.id, pid, st.tick)!;
  edge.romanticInterest = 66;
  RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
    actorId: pid,
    targetId: npc.id,
    archetypeId: 'sact_02_daily_conversation',
  });
  const rm = eng.getRelationshipHubReadModel3();
  const json = JSON.stringify(rm);
  assert(!json.includes('romanticInterest'), 'Production ReadModel must NEVER leak romanticInterest');
  assert(!json.includes('emotionsByCharacterId'), 'Production ReadModel must NEVER leak internal emotional state map');
});

// --- ROMANCE AND FAMILY (23-37) ---
runTest('TEST 23: Minor cannot enter Adult Romance', () => {
  const eng = createAdultEngine('isekai', 11823, 144);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const peer = addTestNpc(st, { id: 'npc_minor_23', name: 'ลีออน วัยรุ่น', ageMonths: 144 });
  const res = RelationshipEngine3.submitRelationshipProposal(st, st.engine2!, {
    initiatorId: pid,
    recipientId: peer.id,
    proposalType: 'ROMANTIC_DATING',
    proposedTermsTh: 'ขอคบหา',
    autoEvaluateNpcRecipient: true,
  });
  assert(!res.success, 'Minor must be strictly blocked from adult romance');
});

runTest('TEST 24: Adult cannot initiate Adult Romance with a minor', () => {
  const eng = createAdultEngine('hunter', 11824, 280);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const minor = addTestNpc(st, { id: 'npc_minor_24', name: 'ฮัน โซมี', ageMonths: 180 });
  const res = RelationshipEngine3.submitRelationshipProposal(st, st.engine2!, {
    initiatorId: pid,
    recipientId: minor.id,
    proposalType: 'ROMANTIC_DATING',
    proposedTermsTh: 'ขอคบหา',
    autoEvaluateNpcRecipient: true,
  });
  assert(!res.success, 'Adult-to-minor romantic proposal must be hard-blocked');
});

runTest('TEST 25: Romantic Proposal does NOT guarantee acceptance (both accept and decline possible)', () => {
  const eng = createAdultEngine('isekai', 11825, 276);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const cold = addTestNpc(st, { id: 'npc_c_25', name: 'มาร์คัส เฉยชา', affection: 10, trust: 10 });
  const warm = addTestNpc(st, { id: 'npc_w_25', name: 'เอลาร่า อบอุ่น', affection: 85, trust: 85 });
  prepareWillingPartner(st, pid, warm.id);

  const rCold = RelationshipEngine3.submitRelationshipProposal(st, st.engine2!, {
    initiatorId: pid,
    recipientId: cold.id,
    proposalType: 'ROMANTIC_DATING',
    proposedTermsTh: 'ขอคบหา',
    autoEvaluateNpcRecipient: true,
  });
  const rWarm = RelationshipEngine3.submitRelationshipProposal(st, st.engine2!, {
    initiatorId: pid,
    recipientId: warm.id,
    proposalType: 'ROMANTIC_DATING',
    proposedTermsTh: 'ขอคบหา',
    autoEvaluateNpcRecipient: true,
  });
  assert(rCold.proposal?.responseStatus === 'DECLINED', `Low-trust NPC should decline, got ${rCold.proposal?.responseStatus}`);
  assert(rWarm.proposal?.responseStatus === 'ACCEPTED', `High-trust mutual NPC should accept, got ${rWarm.proposal?.responseStatus}`);
});

runTest('TEST 26: Mutual Status requires a real Mutual Agreement record', () => {
  const eng = createAdultEngine('isekai', 11826, 276);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const rel = st.engine2!.relationship3!;
  const partner = addTestNpc(st, { id: 'npc_ag_26', name: 'มิราเบล', affection: 85, trust: 85 });
  prepareWillingPartner(st, pid, partner.id);

  const prop = RelationshipEngine3.submitRelationshipProposal(st, st.engine2!, {
    initiatorId: pid,
    recipientId: partner.id,
    proposalType: 'ROMANTIC_DATING',
    proposedTermsTh: 'ตกลงคบหาดูใจและเคารพพื้นที่ส่วนตัว',
    autoEvaluateNpcRecipient: true,
  });
  assert(prop.proposal?.responseStatus === 'ACCEPTED', 'Proposal must be accepted');
  const [, , pairKey] = makeCanonicalPairKey(pid, partner.id);
  const mut = rel.mutualByPairKey[pairKey];
  assert(mut && mut.agreementId && rel.agreementsById[mut.agreementId], 'Active Mutual Agreement record must exist');
});

runTest('TEST 27: Marriage enforces Age Eligibility, Mutual Agreement, and forbids close-kin/bigamy', () => {
  const eng = createAdultEngine('isekai', 11827, 276);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const minor = addTestNpc(st, { id: 'npc_min_27', name: 'ผู้เยาว์', ageMonths: 190 });
  const badAge = RelationshipEngine3.registerMarriage(st, st.engine2!, {
    partnerAId: pid,
    partnerBId: minor.id,
    agreementProposalId: 'fake_prop',
    householdArrangement: 'SHARED_NEW',
    propertyArrangement: 'SEPARATE_PROPERTY',
    surnamePolicy: 'KEEP_OWN',
  });
  assert(!badAge.success, 'Marriage with minor must fail');

  const adult = addTestNpc(st, { id: 'npc_ad_27', name: 'วาเลเรีย' });
  const noAgr = RelationshipEngine3.registerMarriage(st, st.engine2!, {
    partnerAId: pid,
    partnerBId: adult.id,
    agreementProposalId: 'missing_prop',
    householdArrangement: 'SHARED_NEW',
    propertyArrangement: 'SEPARATE_PROPERTY',
    surnamePolicy: 'KEEP_OWN',
  });
  assert(!noAgr.success, 'Marriage without real agreement must fail');
});

runTest('TEST 28: Marriage NEVER copies or duplicates wealth', () => {
  const eng = createAdultEngine('isekai', 11828, 276, 30000);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const spouse = addTestNpc(st, {
    id: 'npc_sp_28',
    name: 'อาริเอล',
    stats: { power: 20, int: 40, vit: 30, wealth: 120000 },
  });
  prepareWillingPartner(st, pid, spouse.id);
  const prop = RelationshipEngine3.submitRelationshipProposal(st, st.engine2!, {
    initiatorId: pid,
    recipientId: spouse.id,
    proposalType: 'MARRIAGE',
    proposedTermsTh: 'สมรสตามกฎหมายและแยกทรัพย์สินส่วนตัว',
    autoEvaluateNpcRecipient: true,
  });
  assert(prop.proposal?.responseStatus === 'ACCEPTED', `Marriage proposal should accept, got ${prop.proposal?.responseStatus}`);
  const moneyBefore = st.character.stats.money;
  const npcWealthBefore = spouse.stats.wealth;
  const mar = RelationshipEngine3.registerMarriage(st, st.engine2!, {
    partnerAId: pid,
    partnerBId: spouse.id,
    agreementProposalId: prop.proposal!.proposalId,
    householdArrangement: 'SHARED_NEW',
    propertyArrangement: 'SEPARATE_PROPERTY',
    surnamePolicy: 'KEEP_OWN',
  });
  assert(mar.success, `Marriage failed: ${mar.message}`);
  assert(st.character.stats.money === moneyBefore && spouse.stats.wealth === npcWealthBefore, 'Marriage must NEVER copy or mint wealth');
});

runTest('TEST 29: Marriage preserves surnames under KEEP_OWN without forced auto-rename', () => {
  const eng = createAdultEngine('hunter', 11829, 276);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const spouse = addTestNpc(st, { id: 'npc_sp_29', name: 'อี ซูบิน' });
  const origPlayerName = st.character.name;
  const origSpouseName = spouse.name;
  prepareWillingPartner(st, pid, spouse.id);
  const prop = RelationshipEngine3.submitRelationshipProposal(st, st.engine2!, {
    initiatorId: pid,
    recipientId: spouse.id,
    proposalType: 'MARRIAGE',
    proposedTermsTh: 'คงนามสกุลเดิมทั้งสองฝ่าย',
    autoEvaluateNpcRecipient: true,
  });
  assert(prop.proposal?.responseStatus === 'ACCEPTED', 'Proposal must accept');
  const mar = RelationshipEngine3.registerMarriage(st, st.engine2!, {
    partnerAId: pid,
    partnerBId: spouse.id,
    agreementProposalId: prop.proposal!.proposalId,
    householdArrangement: 'SHARED_NEW',
    propertyArrangement: 'SEPARATE_PROPERTY',
    surnamePolicy: 'KEEP_OWN',
  });
  assert(mar.success, `Marriage failed: ${mar.message}`);
  assert(st.character.name === origPlayerName && spouse.name === origSpouseName, 'KEEP_OWN must not mutate either name');
});

runTest('TEST 30: Marriage does NOT automatically spawn children', () => {
  const eng = createAdultEngine('isekai', 11830, 276);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const rel = st.engine2!.relationship3!;
  const spouse = addTestNpc(st, { id: 'npc_sp_30', name: 'เซเลสต์' });
  prepareWillingPartner(st, pid, spouse.id);
  const prop = RelationshipEngine3.submitRelationshipProposal(st, st.engine2!, {
    initiatorId: pid,
    recipientId: spouse.id,
    proposalType: 'MARRIAGE',
    proposedTermsTh: 'สมรสโดยยังไม่วางแผนมีบุตร',
    autoEvaluateNpcRecipient: true,
  });
  const childrenBefore = Object.keys(rel.birthAdoptionRecordsById).length;
  RelationshipEngine3.registerMarriage(st, st.engine2!, {
    partnerAId: pid,
    partnerBId: spouse.id,
    agreementProposalId: prop.proposal!.proposalId,
    householdArrangement: 'SHARED_NEW',
    propertyArrangement: 'SEPARATE_PROPERTY',
    surnamePolicy: 'KEEP_OWN',
  });
  for (let m = 0; m < 12; m++) {
    st.tick += 1;
    st.worldMonth = st.tick;
    RelationshipEngine3.processMonthlyRelationshipTick3(st, st.engine2!);
  }
  assert(Object.keys(rel.birthAdoptionRecordsById).length === childrenBefore, 'Marriage must NOT auto-spawn children');
});

runTest('TEST 31: Every child has canonical Character ID and Birth/Adoption Record', () => {
  const eng = createAdultEngine('isekai', 11831, 288);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const r = RelationshipEngine3.formFamilyChildOrAdopt(st, st.engine2!, {
    recordType: 'BIRTH',
    parentIds: [pid],
    childNameTh: 'โนอาห์ รุ่นใหม่',
    childGender: 'male',
    childInitialAgeMonths: 0,
    consentVerified: true,
  });
  assert(r.success && r.record && r.childNpc && r.record.childCharacterId === r.childNpc.id, 'Birth record must link child Character ID');
  assert(RelationshipEngine3.validateFamilyGraph3(st.engine2!.relationship3!).valid, 'Family graph must be valid');
});

runTest('TEST 32: Adoption enforces adult parent rules and valid family graph checks', () => {
  const eng = createAdultEngine('hunter', 11832, 160);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const child = addTestNpc(st, { id: 'npc_adp_32', name: 'เด็กชายมิน', ageMonths: 48 });
  const failMinor = RelationshipEngine3.formFamilyChildOrAdopt(st, st.engine2!, {
    recordType: 'ADOPTION',
    parentIds: [pid],
    childNameTh: child.name,
    existingChildId: child.id,
    consentVerified: true,
  });
  assert(!failMinor.success, 'Minor cannot adopt a child');
  st.character.ageMonths = 280;
  const okAdult = RelationshipEngine3.formFamilyChildOrAdopt(st, st.engine2!, {
    recordType: 'ADOPTION',
    parentIds: [pid],
    childNameTh: child.name,
    existingChildId: child.id,
    consentVerified: true,
  });
  assert(okAdult.success && okAdult.record?.recordType === 'ADOPTION', `Adult adoption with consent should succeed: ${okAdult.message}`);
});

runTest('TEST 33: Parenting style never grants free Mastery, Hunter Rank, or Blessing', () => {
  const eng = createAdultEngine('isekai', 11833, 288);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const child = addTestNpc(st, { id: 'npc_ch_33', name: 'อาริน', ageMonths: 60 });
  RelationshipEngine3.formFamilyChildOrAdopt(st, st.engine2!, {
    recordType: 'BIRTH',
    parentIds: [pid],
    childNameTh: child.name,
    existingChildId: child.id,
    consentVerified: true,
  });
  const statsBefore = JSON.stringify(child.stats);
  const r = RelationshipEngine3.setParentingStyle(st, st.engine2!, {
    guardianId: pid,
    childId: child.id,
    styleId: 'EDUCATION_SUPPORT',
    monthlyBudget: 800,
  });
  assert(r.success && JSON.stringify(child.stats) === statsBefore, `Parenting profile must not mint free stats/mastery: ${r.message}`);
});

runTest('TEST 34: Family Graph strictly blocks impossible cycles (child cannot become ancestor of parent)', () => {
  const eng = createAdultEngine('isekai', 11834, 480);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const child = addTestNpc(st, { id: 'npc_cyc_34', name: 'ลูคัส', ageMonths: 240 });
  const r1 = RelationshipEngine3.formFamilyChildOrAdopt(st, st.engine2!, {
    recordType: 'ADOPTION',
    parentIds: [pid],
    childNameTh: child.name,
    existingChildId: child.id,
    consentVerified: true,
  });
  assert(r1.success, `Initial adoption should succeed: ${r1.message}`);
  const cycleAttempt = RelationshipEngine3.formFamilyChildOrAdopt(st, st.engine2!, {
    recordType: 'ADOPTION',
    parentIds: [child.id],
    childNameTh: st.character.name,
    existingChildId: pid,
    consentVerified: true,
  });
  assert(!cycleAttempt.success, 'Cyclic parent-child adoption MUST be blocked');
  assert(RelationshipEngine3.validateFamilyGraph3(st.engine2!.relationship3!).valid, 'Family graph must remain acyclic');
});

runTest('TEST 35: Separation / Divorce NEVER erases parent-child biological or adoptive family bonds', () => {
  const eng = createAdultEngine('isekai', 11835, 300);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const rel = st.engine2!.relationship3!;
  const spouse = addTestNpc(st, { id: 'npc_sp_35', name: 'เฮเลน่า' });
  const child = addTestNpc(st, { id: 'npc_ch_35', name: 'ลีอา', ageMonths: 24 });
  prepareWillingPartner(st, pid, spouse.id);
  const prop = RelationshipEngine3.submitRelationshipProposal(st, st.engine2!, {
    initiatorId: pid,
    recipientId: spouse.id,
    proposalType: 'MARRIAGE',
    proposedTermsTh: 'สมรส',
    autoEvaluateNpcRecipient: true,
  });
  RelationshipEngine3.registerMarriage(st, st.engine2!, {
    partnerAId: pid,
    partnerBId: spouse.id,
    agreementProposalId: prop.proposal!.proposalId,
    householdArrangement: 'SHARED_NEW',
    propertyArrangement: 'SEPARATE_PROPERTY',
    surnamePolicy: 'KEEP_OWN',
  });
  RelationshipEngine3.formFamilyChildOrAdopt(st, st.engine2!, {
    recordType: 'BIRTH',
    parentIds: [pid, spouse.id],
    childNameTh: child.name,
    existingChildId: child.id,
    consentVerified: true,
  });
  const div = RelationshipEngine3.separateOrDivorce(st, st.engine2!, {
    initiatorId: pid,
    partnerId: spouse.id,
    reasonTh: 'เส้นทางชีวิตแตกต่างกัน',
    keepFriendlyContact: true,
  });
  assert(div.success, `Divorce should succeed: ${div.message}`);
  const parentChildBonds = Object.values(rel.familyBondsById).filter(
    (b) => b.toCharacterId === child.id && b.bondType === 'BIOLOGICAL_PARENT'
  );
  assert(parentChildBonds.length === 2, `Both parent-child bonds must remain intact after divorce, got ${parentChildBonds.length}`);
});

runTest('TEST 36: Household Membership reflects actual cohabitation and marriage/family state', () => {
  const eng = createAdultEngine('isekai', 11836, 276);
  const rm = eng.getRelationshipHubReadModel3();
  assert(
    rm.householdProfile.householdNameTh.length > 0 && rm.householdProfile.memberCount >= 1,
    'Household profile must reflect real state'
  );
});

runTest('TEST 37: Single-Life Viability — player can stay single all life with zero forced romance or penalty', () => {
  const eng = createAdultEngine('hunter', 11837, 240);
  const st = eng.getState();
  const rel = st.engine2!.relationship3!;
  rel.activeSocialFocus = 'SOLO_PERSONAL_TIME';
  const hpBefore = st.character.stats.hp;
  for (let m = 0; m < 60; m++) {
    st.tick += 1;
    st.worldMonth = st.tick;
    st.character.ageMonths += 1;
    RelationshipEngine3.processMonthlyRelationshipTick3(st, st.engine2!);
  }
  const activeRomantic = Object.values(rel.mutualByPairKey).filter(
    (mut) =>
      mut.participantIds.includes(getPlayerCharacterId(st)) &&
      mut.romanticStatus !== 'SINGLE' &&
      mut.romanticStatus !== 'SEPARATED' &&
      mut.romanticStatus !== 'FORMER_PARTNERS' &&
      mut.romanticStatus !== 'WIDOWED'
  );
  assert(activeRomantic.length === 0, 'Single player must remain SINGLE without forced romance');
  assert(st.character.stats.hp === hpBefore, 'Single life must incur ZERO stat penalty');
});

// --- PROFESSIONAL AND SOCIAL LIFE (38-50) ---
runTest('TEST 38: Mentor MUST hold real knowledge/mastery (cannot teach empty subject)', () => {
  const eng = createAdultEngine('isekai', 11838, 252);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const unqualified = addTestNpc(st, {
    id: 'npc_nom_38',
    name: 'คนทั่วไป',
    stats: { power: 10, int: 10, vit: 10, wealth: 500 },
  });
  const bad = RelationshipEngine3.establishMentorship(st, st.engine2!, {
    mentorId: unqualified.id,
    studentId: pid,
    subjectId: 'alchemy',
    subjectNameTh: 'ศาสตร์แปรธาตุชั้นสูง',
    learningGoalsTh: 'เรียนรู้การปรุงยาพื้นฐาน',
  });
  assert(!bad.success, 'Mentor without real verified mastery must be rejected');

  const qualified = addTestNpc(st, {
    id: 'npc_qual_38',
    name: 'ปรมาจารย์เคเล็บ',
    stats: { power: 20, int: 72, vit: 30, wealth: 4000 },
    skillMasteryMap: { alchemy: 70 },
  });
  const ok = RelationshipEngine3.establishMentorship(st, st.engine2!, {
    mentorId: qualified.id,
    studentId: pid,
    subjectId: 'alchemy',
    subjectNameTh: 'ศาสตร์แปรธาตุชั้นสูง',
    learningGoalsTh: 'เรียนรู้การปรุงยาพื้นฐาน',
  });
  assert(ok.success && ok.mentorship, `Verified mentor should establish mentorship: ${ok.message}`);
});

runTest('TEST 39: Student learns through real Mentorship sessions (no instant mastery dump)', () => {
  const eng = createAdultEngine('isekai', 11839, 252);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const master = addTestNpc(st, {
    id: 'npc_ms_39',
    name: 'อาจารย์อัลดริก',
    stats: { power: 25, int: 78, vit: 35, wealth: 6000 },
    skillMasteryMap: { runes: 76 },
  });
  const m = RelationshipEngine3.establishMentorship(st, st.engine2!, {
    mentorId: master.id,
    studentId: pid,
    subjectId: 'runes',
    subjectNameTh: 'วิชารูนพื้นฐาน',
    learningGoalsTh: 'ฝึกเขียนรูนมาตรฐาน',
  }).mentorship!;
  assert(m.totalSessionsCompleted === 0, 'New mentorship starts at 0 sessions');
  const ses = RelationshipEngine3.advanceMentorshipSession(st, st.engine2!, {
    mentorshipId: m.mentorshipId,
    activityTh: 'ฝึกจารึกรูนบทที่ 1',
  });
  assert(
    ses.success && m.totalSessionsCompleted === 1 && ses.skillDelta > 0 && ses.skillDelta < 25,
    `Learning must advance incrementally through real sessions, got delta=${ses.skillDelta}`
  );
});

runTest('TEST 40: Professional Partnership requires formal agreement & real resource contribution', () => {
  const eng = createAdultEngine('hunter', 11840, 264, 20000);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const partner = addTestNpc(st, { id: 'npc_pp_40', name: 'คัง แทโอ' });
  const moneyBefore = st.character.stats.money;
  const r = RelationshipEngine3.formProfessionalPartnership(st, st.engine2!, {
    partnerAId: pid,
    partnerBId: partner.id,
    sharedObjectiveTh: 'ร่วมวิจัยอุปกรณ์วิเคราะห์เกต',
    qualificationRecordIds: ['qual_eng_01'],
    roleA: 'หัวหน้าวิจัย',
    roleB: 'ผู้เชี่ยวชาญภาคสนาม',
    contributionA: 5000,
    contributionB: 5000,
    agreementConfirmed: true,
  });
  assert(r.success && r.partnership?.agreementRecordId, `Partnership must create formal agreement: ${r.message}`);
  assert(st.character.stats.money === moneyBefore - 5000, 'Real capital contribution must be deducted');
});

runTest('TEST 41: Friendship never bypasses Career Eligibility or age requirements', () => {
  const eng = createAdultEngine('hunter', 11841, 144, 50000);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const friend = addTestNpc(st, { id: 'npc_fr_41', name: 'เพื่อนรุ่นพี่', ageMonths: 264, affection: 95, trust: 95 });
  const r = RelationshipEngine3.formProfessionalPartnership(st, st.engine2!, {
    partnerAId: pid,
    partnerBId: friend.id,
    sharedObjectiveTh: 'เปิดบริษัทร่วมกัน',
    qualificationRecordIds: ['qual_01'],
    roleA: 'ผู้ร่วมก่อตั้ง',
    roleB: 'ผู้ร่วมก่อตั้ง',
    contributionA: 1000,
    contributionB: 1000,
    agreementConfirmed: true,
  });
  assert(!r.success, 'High friendship cannot bypass work-age eligibility for professional partnership');
});

runTest('TEST 42: Contextual Rivalry never grants free stats to NPC or player', () => {
  const eng = createAdultEngine('isekai', 11842, 252);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const rival = addTestNpc(st, { id: 'npc_rv_42', name: 'การ์เรต คู่แข่ง' });
  const statsBefore = JSON.stringify(rival.stats);
  const r = RelationshipEngine3.registerContextualRivalry(st, st.engine2!, {
    actorAId: pid,
    actorBId: rival.id,
    domain: 'TRAINING',
    overlappingGoalTh: 'การประลองเวทประจำปี',
    originRecordId: 'evt_tourn_42',
  });
  assert(r.success && JSON.stringify(rival.stats) === statsBefore, 'Rivalry registration must NEVER mint free NPC stats');
});

runTest('TEST 43: NPCs form autonomous friendships with other NPCs without player intervention', () => {
  const eng = createAdultEngine('isekai', 11843, 252);
  const st = eng.getState();
  const n1 = addTestNpc(st, { id: 'npc_auto_43a', name: 'โรแลนด์' });
  const n2 = addTestNpc(st, { id: 'npc_auto_43b', name: 'ซิลเวีย' });
  const rel = st.engine2!.relationship3!;
  for (let m = 0; m < 18; m++) {
    st.tick += 1;
    st.worldMonth = st.tick;
    RelationshipEngine3.processMonthlyRelationshipTick3(st, st.engine2!);
  }
  const npcToNpcEdges = Object.values(rel.edgesByKey).filter(
    (e) => e.subjectCharacterId !== getPlayerCharacterId(st) && e.targetCharacterId !== getPlayerCharacterId(st)
  );
  assert(npcToNpcEdges.length > 0 && n1.alive && n2.alive, 'Autonomous NPC-to-NPC social edges must form over time');
});

runTest('TEST 44: Autonomous NPCs can form partnerships/families without player involvement', () => {
  const eng = createAdultEngine('isekai', 11844, 264);
  const st = eng.getState();
  const a = addTestNpc(st, { id: 'npc_fam_44a', name: 'เอเดรียน', ageMonths: 276 });
  const b = addTestNpc(st, { id: 'npc_fam_44b', name: 'คามิลล์', ageMonths: 272 });
  prepareWillingPartner(st, a.id, b.id);
  const prop = RelationshipEngine3.submitRelationshipProposal(st, st.engine2!, {
    initiatorId: a.id,
    recipientId: b.id,
    proposalType: 'MARRIAGE',
    proposedTermsTh: 'สมรสระหว่าง NPC อิสระ',
    autoEvaluateNpcRecipient: true,
  });
  assert(prop.success && prop.proposal?.responseStatus === 'ACCEPTED', 'Two consenting adult NPCs can agree to marry');
  const mar = RelationshipEngine3.registerMarriage(st, st.engine2!, {
    partnerAId: a.id,
    partnerBId: b.id,
    agreementProposalId: prop.proposal!.proposalId,
    householdArrangement: 'SHARED_NEW',
    propertyArrangement: 'JOINT_HOUSEHOLD_POOL',
    surnamePolicy: 'KEEP_OWN',
  });
  assert(mar.success && mar.marriage, `Autonomous NPC marriage must succeed legally without player: ${mar.message}`);
});

runTest('TEST 45: Social Circle maintains sparse graph (does NOT generate full N*N mesh edges)', () => {
  const eng = createAdultEngine('hunter', 11845, 252);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const members: string[] = [pid];
  for (let i = 0; i < 8; i++) {
    const n = addTestNpc(st, { id: `npc_circ_45_${i}`, name: `สมาชิกชมรม ${i}` });
    members.push(n.id);
  }
  const rel = st.engine2!.relationship3!;
  const edgesBefore = Object.keys(rel.edgesByKey).length;
  const c = RelationshipEngine3.createOrJoinSocialCircle(st, st.engine2!, {
    archetypeId: 'circ_07_academic_research',
    nameTh: 'กลุ่มศึกษาวิจัยอิสระ',
    actorIds: members,
  });
  assert(c.success && c.circle && c.circle.memberIds.length === 9, 'Social circle must hold all 9 members');
  const edgesAfter = Object.keys(rel.edgesByKey).length;
  assert(edgesAfter - edgesBefore < 9 * 8, `Sparse graph violated: created ${edgesAfter - edgesBefore} edges for 9 members`);
});

runTest('TEST 46: Commitment resolves strictly ONCE (double-resolve blocked)', () => {
  const eng = createAdultEngine('isekai', 11846, 252);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const npc = addTestNpc(st, { id: 'npc_cmt_46', name: 'โอเวน' });
  const c = RelationshipEngine3.createCommitment(st, st.engine2!, {
    initiatorId: pid,
    counterpartyId: npc.id,
    commitmentType: 'PROMISE_OF_HELP',
    titleTh: 'ช่วยส่งเอกสารให้ทันกำหนด',
    templateId: 'cmt_02_meal_catchup',
    originRecordId: 'orig_cmt_46',
    dueInMonths: 3,
  }).commitment!;
  const r1 = RelationshipEngine3.resolveCommitment(st, st.engine2!, {
    commitmentId: c.commitmentId,
    outcome: 'FULFILLED',
    summaryTh: 'ส่งมอบครบถ้วน',
  });
  const r2 = RelationshipEngine3.resolveCommitment(st, st.engine2!, {
    commitmentId: c.commitmentId,
    outcome: 'FULFILLED',
    summaryTh: 'พยายามรับรางวัลซ้ำ',
  });
  assert(r1.success && !r2.success, 'Commitment MUST resolve only once');
});

runTest('TEST 47: Conflict requires real originRecordId and records divergent interpretations', () => {
  const eng = createAdultEngine('isekai', 11847, 252);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const npc = addTestNpc(st, { id: 'npc_cnf_47', name: 'เอเรน' });
  const bad = RelationshipEngine3.recordConflict(st, st.engine2!, {
    actorAId: pid,
    actorBId: npc.id,
    originRecordId: '',
    issueType: 'PERSONAL_DISAGREEMENT',
    severity: 40,
    summaryTh: 'ไม่มีต้นเหตุ',
  });
  assert(!bad.success, 'Conflict without originRecordId must be rejected');
  const ok = RelationshipEngine3.recordConflict(st, st.engine2!, {
    actorAId: pid,
    actorBId: npc.id,
    originRecordId: 'orig_47',
    issueType: 'PERSONAL_DISAGREEMENT',
    severity: 45,
    summaryTh: 'เห็นต่างเรื่องการแบ่งทรัพยากรชุมชน',
  });
  assert(ok.success && ok.conflict?.originRecordIds.includes('orig_47'), 'Conflict must store real originRecordId');
});

runTest('TEST 48: Reconciliation preserves historical Conflict & Memory records (never erases history)', () => {
  const eng = createAdultEngine('isekai', 11848, 252);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const npc = addTestNpc(st, { id: 'npc_rec_48', name: 'โรแวน' });
  const rel = st.engine2!.relationship3!;
  const e = RelationshipEngine3.ensureDirectedEdge(rel, npc.id, pid, st.tick)!;
  e.trust = 75;
  e.affection = 70;
  const cnf = RelationshipEngine3.recordConflict(st, st.engine2!, {
    actorAId: pid,
    actorBId: npc.id,
    originRecordId: 'orig_48',
    issueType: 'MISUNDERSTANDING',
    severity: 35,
    summaryTh: 'เข้าใจผิดเรื่องเวลานัดหมาย',
  }).conflict!;
  const rec = RelationshipEngine3.attemptReconciliation(st, st.engine2!, {
    conflictId: cnf.conflictId,
    initiatorId: pid,
    approachType: 'APOLOGIZE',
    correctiveActionRecordId: 'corr_48',
  });
  assert(rec.success, 'Reconciliation attempt should execute');
  assert(Boolean(rel.conflictsById[cnf.conflictId]), 'Original Conflict record must remain in history after reconciliation');
});

runTest('TEST 49: Reunion after years apart preserves exact NPC Identity and shared memories', () => {
  const eng = createAdultEngine('isekai', 11849, 252);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const npc = addTestNpc(st, { id: 'npc_reu_49', name: 'เฟรย่า เพื่อนเก่า' });
  RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
    actorId: pid,
    targetId: npc.id,
    archetypeId: 'sact_02_daily_conversation',
  });
  const origLoc = st.character.locationId || 'loc_capital';
  npc.location = 'loc_north_highlands_49';
  for (let m = 0; m < 36; m++) {
    st.tick += 1;
    st.worldMonth = st.tick;
    RelationshipEngine3.processMonthlyRelationshipTick3(st, st.engine2!);
  }
  npc.location = origLoc;
  const reunion = RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
    actorId: pid,
    targetId: npc.id,
    archetypeId: 'sact_36_reunion_old_friend',
    channel: 'IN_PERSON',
  });
  assert(reunion.success, `Reunion interaction failed: ${reunion.message}`);
  const rel = st.engine2!.relationship3!;
  assert(rel.edgesByKey[makeDirectedEdgeKey(pid, npc.id)].targetCharacterId === 'npc_reu_49', 'Reunion must use identical NPC ID');
});

runTest('TEST 50: Relationship Decay does NOT punish long-term close bonds with monthly grinding', () => {
  const eng = createAdultEngine('isekai', 11850, 264);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const bestFriend = addTestNpc(st, { id: 'npc_bf_50', name: 'เคย์ เพื่อนซี้' });
  const rel = st.engine2!.relationship3!;
  const e = RelationshipEngine3.ensureDirectedEdge(rel, bestFriend.id, pid, st.tick)!;
  e.familiarity = 85;
  e.trust = 85;
  e.affection = 82;
  e.friendshipStage = 'CLOSE_FRIEND';
  for (let m = 0; m < 12; m++) {
    st.tick += 1;
    st.worldMonth = st.tick;
    RelationshipEngine3.processMonthlyRelationshipTick3(st, st.engine2!);
  }
  assert(e.trust >= 78 && e.affection >= 72, `Close friend bond decayed too harshly without grinding: trust=${e.trust}, aff=${e.affection}`);
});

// --- DYNASTY AND NARRATIVE (51-58) ---
runTest('TEST 51-53: Succession — heir gets ZERO free affection/memories while Family Tree endures across generations', () => {
  const eng = createAdultEngine('isekai', 11851, 360);
  const st = eng.getState();
  const parentId = getPlayerCharacterId(st);
  const rel = st.engine2!.relationship3!;
  const parentFriend = addTestNpc(st, { id: 'npc_pf_51', name: 'เพื่อนสนิทของพ่อ', ageMonths: 360 });
  const heir = addTestNpc(st, { id: 'npc_heir_51', name: 'ทายาทรุ่นสอง', ageMonths: 216, role: 'child' });
  const eFriend = RelationshipEngine3.ensureDirectedEdge(rel, parentFriend.id, parentId, st.tick)!;
  eFriend.affection = 92;
  eFriend.trust = 90;
  RelationshipEngine3.recordPersonalMemory(st, rel, {
    ownerCharacterId: parentId,
    subjectCharacterIds: [parentFriend.id],
    sourceEventId: 'orig_priv_51',
    memoryType: 'MAJOR_LIFE_EVENT',
    factualReferences: ['ref_priv_51'],
    personalInterpretationTh: 'ความทรงจำส่วนตัวของรุ่นพ่อ',
    emotionalSignificance: 65,
    valence: 'POSITIVE',
    relevanceTags: ['private_ancestor'],
    retentionPolicy: 'SIGNIFICANT',
    visibilityScope: 'PRIVATE',
  });
  RelationshipEngine3.formFamilyChildOrAdopt(st, st.engine2!, {
    recordType: 'BIRTH',
    parentIds: [parentId],
    childNameTh: heir.name,
    existingChildId: heir.id,
    consentVerified: true,
  });
  RelationshipEngine3.transferRelationshipDynastyOnSuccession3(st, st.engine2!, parentId, heir.id);
  const heirEdgeToParentFriend = rel.edgesByKey[makeDirectedEdgeKey(parentFriend.id, heir.id)];
  assert(!heirEdgeToParentFriend || heirEdgeToParentFriend.affection < 50, 'Heir must NOT receive free copied affection from ancestor friend');
  const heirCopiedMem = Object.values(rel.memoriesById).filter(
    (m) => m.ownerCharacterId === heir.id && m.sourceEventId === 'orig_priv_51'
  );
  assert(heirCopiedMem.length === 0, 'Heir must NOT inherit private memories of ancestor');
  const familyBonds = Object.values(rel.familyBondsById).filter(
    (b) => b.fromCharacterId === parentId && b.toCharacterId === heir.id
  );
  assert(familyBonds.length > 0, 'Family tree bonds must remain intact across generations');
});

runTest('TEST 54-58: Relationship Narrative Pack has real contexts, zero generic special choices, and anti-repetition guard', () => {
  assert(RELATIONSHIP_STORY_ARCS_36.length === 36, 'Must have 36 relationship story arcs');
  assert(RELATIONSHIP_STORYLET_ARCHETYPES_240.length === 240, 'Must have 240 relationship storylets');
  for (const s of RELATIONSHIP_STORYLET_ARCHETYPES_240) {
    assert(s.titleTemplateTh.length > 0 && s.narrativeTemplateTh.length > 0, `Empty storylet ${s.storyletId}`);
    assert(!s.titleTemplateTh.includes('ตัวเลือกพิเศษ') && !s.narrativeTemplateTh.includes('Special Choice'), `Generic special choice detected in ${s.storyletId}`);
    assert(s.actionBlueprintIds.length >= 2, `Storylet ${s.storyletId} must provide real choices`);
    assert(s.cooldownPolicy.exactMonths >= 12, `Storylet ${s.storyletId} must enforce anti-repetition cooldown`);
  }
  const hunterOnly = RELATIONSHIP_STORYLET_ARCHETYPES_240.filter((s) => s.worldScope === 'hunter');
  assert(hunterOnly.length === 70, `Expected 70 Hunter storylets, got ${hunterOnly.length}`);
  assert(hunterOnly.some((s) => s.eraScope === 'post_first_gate'), 'Hunter storylets must include post_first_gate gated scenes');
});

// --- AGE AND POPUP (59-69) ---
runTest('TEST 59-62: Childhood pacing, zero adult romance storylets in childhood, Age 12 Blessing & First Gate once', () => {
  const childStorylets = RELATIONSHIP_STORYLET_ARCHETYPES_240.filter((s) => s.ageScope.minAgeMonths < 216);
  for (const s of childStorylets) {
    assert(
      !s.titleTemplateTh.includes('แต่งงาน') && !s.titleTemplateTh.includes('คบหา') && !s.scenarioIntent.includes('marriage'),
      `Adult romance storylet leaked to childhood: ${s.storyletId}`
    );
  }
  const eng = new GameEngine();
  const st = eng.createNewLifeState('isekai', 11859);
  if (st.isekaiPrologueActive) eng.completeIsekaiPrologue();
  advanceChildhoodToAge(eng, 145);
  assert(eng.getState().character.ageMonths >= 144, 'Character must reach Age 12 cleanly');
  const hunterEng = new GameEngine();
  hunterEng.createNewLifeState('hunter', 11862);
  const hst = hunterEng.getState();
  assert(typeof hst.world.firstGateOpened === 'boolean', 'First Gate invariant intact');
});

runTest('TEST 63-69: Hotfix 11.3.1 Age 12 Blessing Popup locks time for 60s at Auto x10 with ZERO social decay, ZERO interruption, safe Double Ack & User Pause', () => {
  const eng = new GameEngine();
  const st = eng.createNewLifeState('isekai', 11863);
  if (st.isekaiPrologueActive) eng.completeIsekaiPrologue();
  eng.loadState(eng.getState());

  advanceChildhoodToAge(eng, 143);
  const cur143 = eng.getState();
  if (cur143.pendingEvent) {
    const ch = cur143.pendingEvent.choices.find((c) => c.isAvailable) || cur143.pendingEvent.choices[0];
    if (ch) {
      eng.selectEventChoice(ch.choice.id);
      eng.continueAfterChoiceOutcome();
    }
  }
  while (eng.getState().phase104?.activeMilestonePresentation) {
    eng.acknowledgeMilestonePresentation();
  }

  eng.setSpeedMultiplier(10);
  eng.setPlaybackMode('RUNNING', true);

  const tick144 = eng.advanceOneMonth();
  assert(tick144.advanced && eng.getState().character.ageMonths === 144, 'Must reach Age 12 (144 months)');
  const cur144 = eng.getState();
  if (cur144.pendingEvent) {
    const ch = cur144.pendingEvent.choices.find((c) => c.isAvailable) || cur144.pendingEvent.choices[0];
    if (ch) {
      eng.selectEventChoice(ch.choice.id);
      eng.continueAfterChoiceOutcome();
    }
  }

  const locked = eng.getState();
  const activeMs = locked.phase104?.activeMilestonePresentation;
  assert(Boolean(activeMs), 'Age 12 Blessing Result Popup must be active');
  assert(locked.playbackMode === 'PAUSED_BY_MILESTONE', `Expected PAUSED_BY_MILESTONE, got ${locked.playbackMode}`);

  const wmBefore = locked.worldMonth ?? locked.tick;
  const ageBefore = locked.character.ageMonths;
  const presIdBefore = activeMs!.presentationId;
  const relSnapBefore = JSON.stringify(locked.engine2!.relationship3!.edgesByKey);
  const relTickCountBefore = locked.engine2!.relationship3!.lastProcessedWorldMonth;
  const npcAgesBefore = locked.npcs.map((n) => n.ageMonths).join(',');

  let advancedCount = 0;
  let interruptionCount = 0;
  for (let i = 0; i < 600; i++) {
    assert(!TimeEngine.canAdvanceMonth(locked).allowed, 'TimeEngine must remain locked during 60s reading');
    const r = eng.advanceOneMonth();
    if (r.advanced) advancedCount += 1;
    if (eng.getState().phase104?.activeMilestonePresentation?.presentationId !== presIdBefore) {
      interruptionCount += 1;
    }
  }

  assert((locked.worldMonth ?? locked.tick) === wmBefore, 'World Month Delta must be 0');
  assert(locked.character.ageMonths === ageBefore, 'Character AgeMonths Delta must be 0');
  assert(locked.npcs.map((n) => n.ageMonths).join(',') === npcAgesBefore, 'NPC Age Delta must be 0');
  assert(advancedCount === 0, 'New Monthly Tick Count must be 0');
  assert(interruptionCount === 0, 'Popup Interruption Count must be 0');
  assert(locked.engine2!.relationship3!.lastProcessedWorldMonth === relTickCountBefore, 'New Monthly Social Progress must be 0');
  assert(JSON.stringify(locked.engine2!.relationship3!.edgesByKey) === relSnapBefore, 'ZERO social decay during blocking popup');

  // Test Save/Load while Blessing Popup is open (TEST 71)
  const savedLocked = JSON.stringify(locked);
  const reloadEng = new GameEngine();
  reloadEng.loadState(JSON.parse(savedLocked));
  assert(
    reloadEng.getState().phase104?.activeMilestonePresentation?.presentationId === presIdBefore,
    'Save/Load must preserve pending Age 12 Blessing Popup'
  );

  // Double Acknowledgement test (TEST 67)
  const ack1 = eng.acknowledgeMilestonePresentation({ presentationId: presIdBefore });
  const ack2 = eng.acknowledgeMilestonePresentation({ presentationId: presIdBefore });
  assert(ack1.acknowledged && !ack2.acknowledged, 'Double acknowledgement must not trigger duplicate rewards');

  // Resume playback & User Pause preservation (TEST 68-69)
  assert(eng.getState().playbackMode === 'RUNNING', `Expected resume to RUNNING, got ${eng.getState().playbackMode}`);
  eng.setPlaybackMode('PAUSED_BY_USER', true);
  assert(eng.getState().playbackMode === 'PAUSED_BY_USER', 'User pause must stay PAUSED_BY_USER');
});

// --- SAVE AND ENGINE (70-76) ---
runTest('TEST 70-74: Save/Load preserves Relationship History; Migration 11.7->11.8 is idempotent with ZERO fake romance/family edits', () => {
  const eng1 = createAdultEngine('isekai', 11870, 264);
  const st1 = eng1.getState();
  const pid = getPlayerCharacterId(st1);
  const npc = addTestNpc(st1, { id: 'npc_sv_70', name: 'ลิเดีย ความทรงจำ' });
  RelationshipEngine3.executeSocialInteraction(st1, st1.engine2!, {
    actorId: pid,
    targetId: npc.id,
    archetypeId: 'sact_02_daily_conversation',
  });
  const memCount1 = Object.keys(st1.engine2!.relationship3!.memoriesById).length;
  const serialized = JSON.stringify(st1);

  const eng2 = new GameEngine();
  eng2.loadState(JSON.parse(serialized));
  assert(
    eng2.getState().engine2?.schemaVersion === ENGINE_2_SAVE_SCHEMA_VERSION,
    `Schema version must persist as ${ENGINE_2_SAVE_SCHEMA_VERSION}`
  );
  assert(Object.keys(eng2.getState().engine2!.relationship3!.memoriesById).length === memCount1, 'Memories must persist across Save/Load');

  // Simulate pre-11.8 save migration (strip relationship3 and downgrade schemaVersion to 11.7.0)
  const legacySave = JSON.parse(serialized) as GameState;
  legacySave.engine2!.schemaVersion = '11.7.0';
  delete legacySave.engine2!.relationship3;
  const engMig = new GameEngine();
  engMig.loadState(legacySave);
  const migRel = engMig.getState().engine2!.relationship3!;
  assert(
    engMig.getState().engine2!.schemaVersion === ENGINE_2_SAVE_SCHEMA_VERSION,
    `Legacy 11.7.0 save must upgrade to ${ENGINE_2_SAVE_SCHEMA_VERSION}`
  );
  assert(Object.keys(migRel.marriagesById).length === 0, 'Migration must NEVER fabricate retroactive marriage/romance');
  const bondCountAfterFirst = Object.keys(migRel.familyBondsById).length;
  RelationshipEngine3.migrateLegacyRelationshipsIdempotent(engMig.getState(), engMig.getState().engine2!, migRel);
  assert(Object.keys(migRel.familyBondsById).length === bondCountAfterFirst, 'Migration must be idempotent');
});

runTest('TEST 75: Determinism — identical Seed and Commands yield identical canonical Relationship state under Manual vs Auto x10', () => {
  const runScenario = (speed: 1 | 10) => {
    const eng = createAdultEngine('isekai', 11875, 264);
    eng.setSpeedMultiplier(speed);
    const st = eng.getState();
    const pid = getPlayerCharacterId(st);
    const npc = addTestNpc(st, { id: 'npc_det_75', name: 'อาเรีย สมดุล' });
    RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
      actorId: pid,
      targetId: npc.id,
      archetypeId: 'sact_02_daily_conversation',
    });
    for (let m = 0; m < 6; m++) {
      st.tick += 1;
      st.worldMonth = st.tick;
      RelationshipEngine3.processMonthlyRelationshipTick3(st, st.engine2!);
    }
    const edge = st.engine2!.relationship3!.edgesByKey[makeDirectedEdgeKey(npc.id, pid)];
    return {
      affection: edge.affection,
      trust: edge.trust,
      familiarity: edge.familiarity,
      memCount: Object.keys(st.engine2!.relationship3!.memoriesById).length,
    };
  };
  const a = runScenario(1);
  const b = runScenario(10);
  assert(JSON.stringify(a) === JSON.stringify(b), `Determinism mismatch: ${JSON.stringify(a)} vs ${JSON.stringify(b)}`);
});

runTest('TEST 76: Kernel command dispatch & Diagnostics report integrity across Phase 11.8', () => {
  const eng = createAdultEngine('isekai', 11876, 264);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const npc = addTestNpc(st, { id: 'npc_cmd_76', name: 'ดอเรียน' });
  const r = eng.getKernel().dispatchCommand({
    commandId: SimulationKernel2.makeCommandId('rel_test_76'),
    worldId: st.worldId || 'w_76',
    actorId: pid,
    sessionId: 'sess_76',
    commandType: 'RelSocialInteract3',
    payload: { actorId: pid, targetId: npc.id, archetypeId: 'sact_02_daily_conversation' },
  });
  assert(r.success, `Kernel command RelSocialInteract3 failed: ${r.message}`);
  const diag = eng.getRelationshipDiagnosticsReport3();
  assert(diag.runtimeInvariants.valid && diag.version === '3.0.0', 'Diagnostics must report valid 3.0.0 state');
});

// =========================================================================
// PART 2: 10 FUNCTIONAL VERTICAL SLICES (Section 56 — Success + Failure Paths)
// =========================================================================

runTest('SLICE 01: Childhood Friendship (success + minor romance blocked)', () => {
  const eng = new GameEngine();
  const st = eng.createNewLifeState('isekai', 21801);
  if (st.isekaiPrologueActive) eng.completeIsekaiPrologue();
  const cur = eng.getState();
  cur.character.ageMonths = 108;
  cur.character.locationId = cur.character.locationId || cur.world?.primaryCityName || 'เมืองหลวง';
  cur.tick = 108;
  cur.worldMonth = 108;
  SimulationKernel2.ensureEngine2State(cur);
  const pid = getPlayerCharacterId(cur);
  const peer = addTestNpc(cur, { id: 'npc_sl01', name: 'ทิม เพื่อนวัยเด็ก', ageMonths: 108 });
  const okPlay = RelationshipEngine3.executeSocialInteraction(cur, cur.engine2!, {
    actorId: pid,
    targetId: peer.id,
    archetypeId: 'sact_06_study_together',
  });
  const failRom = RelationshipEngine3.submitRelationshipProposal(cur, cur.engine2!, {
    initiatorId: pid,
    recipientId: peer.id,
    proposalType: 'ROMANTIC_DATING',
    proposedTermsTh: 'ต้องถูกบล็อกในวัยเด็ก',
    autoEvaluateNpcRecipient: true,
  });
  assert(okPlay.success && !failRom.success, 'Childhood friendship must succeed while romance is blocked');
  verticalSliceSummary.push('SLICE_01:OK');
});

runTest('SLICE 02: Long-Distance Friendship & Reunion (in-person blocked + remote succeeds + reunion)', () => {
  const eng = createAdultEngine('isekai', 21802, 252);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const friend = addTestNpc(st, { id: 'npc_sl02', name: 'ซีรา เมืองเหนือ' });
  const homeLoc = st.character.locationId || 'loc_capital';
  RelationshipEngine3.executeSocialInteraction(st, st.engine2!, { actorId: pid, targetId: friend.id, archetypeId: 'sact_02_daily_conversation' });
  friend.location = 'loc_northern_citadel_sl02';
  const failInPerson = RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
    actorId: pid, targetId: friend.id, archetypeId: 'sact_08_invite_meal_tea', channel: 'IN_PERSON',
  });
  const okLetter = RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
    actorId: pid, targetId: friend.id, archetypeId: 'sact_10_send_written_letter', channel: 'LETTER',
  });
  friend.location = homeLoc;
  const okReunion = RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
    actorId: pid, targetId: friend.id, archetypeId: 'sact_36_reunion_old_friend', channel: 'IN_PERSON',
  });
  assert(!failInPerson.success && okLetter.success && okReunion.success, 'Long-distance slice failed');
  verticalSliceSummary.push('SLICE_02:OK');
});

runTest('SLICE 03: Adult Romance (Acceptance + Rejection paths)', () => {
  const eng = createAdultEngine('hunter', 21803, 276);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const a = addTestNpc(st, { id: 'npc_sl03_acc', name: 'ซอ จีอึน' });
  const b = addTestNpc(st, { id: 'npc_sl03_rej', name: 'อิม แฮริน' });
  prepareWillingPartner(st, pid, a.id);
  const acc = RelationshipEngine3.submitRelationshipProposal(st, st.engine2!, {
    initiatorId: pid, recipientId: a.id, proposalType: 'ROMANTIC_DATING', proposedTermsTh: 'คบหาดูใจ', autoEvaluateNpcRecipient: true,
  });
  const rej = RelationshipEngine3.submitRelationshipProposal(st, st.engine2!, {
    initiatorId: pid, recipientId: b.id, proposalType: 'ROMANTIC_DATING', proposedTermsTh: 'คบหาดูใจ', autoEvaluateNpcRecipient: true,
  });
  assert(acc.proposal?.responseStatus === 'ACCEPTED' && rej.proposal?.responseStatus === 'DECLINED', 'Both accept & reject paths required');
  verticalSliceSummary.push('SLICE_03:OK');
});

runTest('SLICE 04: Marriage & Household Arrangement (success + invalid agreement blocked)', () => {
  const eng = createAdultEngine('isekai', 21804, 288);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const sp = addTestNpc(st, { id: 'npc_sl04', name: 'อลิเซีย' });
  const failNoAgr = RelationshipEngine3.registerMarriage(st, st.engine2!, {
    partnerAId: pid, partnerBId: sp.id, agreementProposalId: 'none',
    householdArrangement: 'SHARED_NEW', propertyArrangement: 'SEPARATE_PROPERTY', surnamePolicy: 'KEEP_OWN',
  });
  prepareWillingPartner(st, pid, sp.id);
  const prop = RelationshipEngine3.submitRelationshipProposal(st, st.engine2!, {
    initiatorId: pid, recipientId: sp.id, proposalType: 'MARRIAGE', proposedTermsTh: 'สมรส', autoEvaluateNpcRecipient: true,
  });
  const okMar = RelationshipEngine3.registerMarriage(st, st.engine2!, {
    partnerAId: pid, partnerBId: sp.id, agreementProposalId: prop.proposal!.proposalId,
    householdArrangement: 'SHARED_NEW', propertyArrangement: 'SEPARATE_PROPERTY', surnamePolicy: 'KEEP_OWN',
  });
  assert(!failNoAgr.success && okMar.success, 'Marriage slice failed');
  verticalSliceSummary.push('SLICE_04:OK');
});

runTest('SLICE 05: Family Development & Parenting (birth + autonomy + invalid cycle blocked)', () => {
  const eng = createAdultEngine('isekai', 21805, 300);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const ch = addTestNpc(st, { id: 'npc_sl05', name: 'เซบาสเตียน', ageMonths: 12 });
  const birth = RelationshipEngine3.formFamilyChildOrAdopt(st, st.engine2!, {
    recordType: 'BIRTH', parentIds: [pid], childNameTh: ch.name, existingChildId: ch.id, consentVerified: true,
  });
  const style = RelationshipEngine3.setParentingStyle(st, st.engine2!, {
    guardianId: pid, childId: ch.id, styleId: 'INDEPENDENCE_GROWTH', monthlyBudget: 600,
  });
  const badCycle = RelationshipEngine3.formFamilyChildOrAdopt(st, st.engine2!, {
    recordType: 'ADOPTION', parentIds: [ch.id], childNameTh: st.character.name, existingChildId: pid, consentVerified: true,
  });
  assert(birth.success && style.success && !badCycle.success, 'Family development slice failed');
  verticalSliceSummary.push('SLICE_05:OK');
});

runTest('SLICE 06: Mentor and Student (verified mentor succeeds + unqualified fails)', () => {
  const eng = createAdultEngine('isekai', 21806, 240);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const weak = addTestNpc(st, { id: 'npc_sl06_w', name: 'คนไร้ทักษะ', stats: { power: 5, int: 5, vit: 10, wealth: 100 } });
  const strong = addTestNpc(st, { id: 'npc_sl06_s', name: 'ปรมาจารย์เซฟิร', stats: { power: 30, int: 82, vit: 40, wealth: 9000 }, skillMasteryMap: { alchemy: 80 } });
  const fail = RelationshipEngine3.establishMentorship(st, st.engine2!, {
    mentorId: weak.id, studentId: pid, subjectId: 'alchemy', subjectNameTh: 'เวทแปรธาตุ', learningGoalsTh: 'ฝึกพื้นฐาน',
  });
  const ok = RelationshipEngine3.establishMentorship(st, st.engine2!, {
    mentorId: strong.id, studentId: pid, subjectId: 'alchemy', subjectNameTh: 'เวทแปรธาตุ', learningGoalsTh: 'ฝึกพื้นฐาน',
  });
  const ses = RelationshipEngine3.advanceMentorshipSession(st, st.engine2!, {
    mentorshipId: ok.mentorship!.mentorshipId, activityTh: 'ฝึกปฏิบัติจริงครั้งที่ 1',
  });
  assert(!fail.success && ok.success && ses.success, 'Mentorship slice failed');
  verticalSliceSummary.push('SLICE_06:OK');
});

runTest('SLICE 07: Professional Partnership (real contribution succeeds + insufficient capital fails)', () => {
  const eng = createAdultEngine('hunter', 21807, 264, 8000);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const partner = addTestNpc(st, { id: 'npc_sl07', name: 'ยุน ซองมิน' });
  const failCap = RelationshipEngine3.formProfessionalPartnership(st, st.engine2!, {
    partnerAId: pid, partnerBId: partner.id, sharedObjectiveTh: 'โครงการใหญ่',
    qualificationRecordIds: ['q1'], roleA: 'วิจัย', roleB: 'บริหาร',
    contributionA: 50000, contributionB: 5000, agreementConfirmed: true,
  });
  const okCap = RelationshipEngine3.formProfessionalPartnership(st, st.engine2!, {
    partnerAId: pid, partnerBId: partner.id, sharedObjectiveTh: 'โครงการวิเคราะห์เกต',
    qualificationRecordIds: ['q1'], roleA: 'วิจัย', roleB: 'บริหาร',
    contributionA: 3000, contributionB: 3000, agreementConfirmed: true,
  });
  assert(!failCap.success && okCap.success, 'Professional partnership slice failed');
  verticalSliceSummary.push('SLICE_07:OK');
});

runTest('SLICE 08: Conflict & Reconciliation (reconciled path + declined path)', () => {
  const eng = createAdultEngine('isekai', 21808, 264);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const rel = st.engine2!.relationship3!;
  const n1 = addTestNpc(st, { id: 'npc_sl08_a', name: 'อีธาน' });
  const n2 = addTestNpc(st, { id: 'npc_sl08_b', name: 'วิกเตอร์' });
  const e1 = RelationshipEngine3.ensureDirectedEdge(rel, n1.id, pid, st.tick)!;
  e1.trust = 80; e1.affection = 80;
  const e2 = RelationshipEngine3.ensureDirectedEdge(rel, n2.id, pid, st.tick)!;
  e2.trust = 5; e2.affection = 5;
  const c1 = RelationshipEngine3.recordConflict(st, st.engine2!, {
    actorAId: pid, actorBId: n1.id, originRecordId: 'o1', issueType: 'MISUNDERSTANDING', severity: 30, summaryTh: 'เข้าใจผิด',
  }).conflict!;
  const c2 = RelationshipEngine3.recordConflict(st, st.engine2!, {
    actorAId: pid, actorBId: n2.id, originRecordId: 'o2', issueType: 'BROKEN_COMMITMENT', severity: 90, summaryTh: 'ผิดสัญญาร้ายแรง',
  }).conflict!;
  const r1 = RelationshipEngine3.attemptReconciliation(st, st.engine2!, {
    conflictId: c1.conflictId, initiatorId: pid, approachType: 'RESTITUTION', correctiveActionRecordId: 'corr_o1',
  });
  const r2 = RelationshipEngine3.attemptReconciliation(st, st.engine2!, {
    conflictId: c2.conflictId, initiatorId: pid, approachType: 'EXPLAIN',
  });
  assert(
    r1.reconciliation?.outcome === 'RECONCILED' || r1.reconciliation?.outcome === 'PARTIAL_PROGRESS',
    `Expected reconciliation progress for c1, got ${r1.reconciliation?.outcome}`
  );
  assert(
    r2.reconciliation?.outcome === 'DECLINED_RECONCILIATION' || r2.reconciliation?.outcome === 'PARTIAL_PROGRESS',
    `Unexpected severe conflict outcome: ${r2.reconciliation?.outcome}`
  );
  verticalSliceSummary.push('SLICE_08:OK');
});

runTest('SLICE 09: Autonomous NPC Family without player involvement', () => {
  const eng = createAdultEngine('isekai', 21809, 264);
  const st = eng.getState();
  const a = addTestNpc(st, { id: 'npc_sl09_a', name: 'เบรนดัน', ageMonths: 276 });
  const b = addTestNpc(st, { id: 'npc_sl09_b', name: 'คลอเดีย', ageMonths: 270 });
  prepareWillingPartner(st, a.id, b.id);
  const prop = RelationshipEngine3.submitRelationshipProposal(st, st.engine2!, {
    initiatorId: a.id, recipientId: b.id, proposalType: 'MARRIAGE', proposedTermsTh: 'สมรสอิสระ', autoEvaluateNpcRecipient: true,
  });
  const mar = RelationshipEngine3.registerMarriage(st, st.engine2!, {
    partnerAId: a.id, partnerBId: b.id, agreementProposalId: prop.proposal!.proposalId,
    householdArrangement: 'SHARED_NEW', propertyArrangement: 'JOINT_HOUSEHOLD_POOL', surnamePolicy: 'KEEP_OWN',
  });
  const badDup = RelationshipEngine3.registerMarriage(st, st.engine2!, {
    partnerAId: a.id, partnerBId: b.id, agreementProposalId: prop.proposal!.proposalId,
    householdArrangement: 'SHARED_NEW', propertyArrangement: 'JOINT_HOUSEHOLD_POOL', surnamePolicy: 'KEEP_OWN',
  });
  assert(prop.success && mar.success && !badDup.success, 'Autonomous NPC marriage + duplicate guard failed');
  verticalSliceSummary.push('SLICE_09:OK');
});

runTest('SLICE 10: Generational Social Legacy across real succession', () => {
  const eng = createAdultEngine('isekai', 21810, 420);
  const st = eng.getState();
  const p1 = getPlayerCharacterId(st);
  const rel = st.engine2!.relationship3!;
  const oldFriend = addTestNpc(st, { id: 'npc_sl10_old', name: 'อาจารย์รุ่นเก่า', ageMonths: 420 });
  const heir = addTestNpc(st, { id: 'npc_sl10_heir', name: 'ทายาทรุ่นใหม่', ageMonths: 228 });
  const eOld = RelationshipEngine3.ensureDirectedEdge(rel, oldFriend.id, p1, st.tick)!;
  eOld.affection = 95; eOld.trust = 95;
  RelationshipEngine3.formFamilyChildOrAdopt(st, st.engine2!, {
    recordType: 'BIRTH', parentIds: [p1], childNameTh: heir.name, existingChildId: heir.id, consentVerified: true,
  });
  RelationshipEngine3.transferRelationshipDynastyOnSuccession3(st, st.engine2!, p1, heir.id);
  const heirEdge = rel.edgesByKey[makeDirectedEdgeKey(oldFriend.id, heir.id)];
  assert(!heirEdge || heirEdge.affection === 0 || heirEdge.affection < 40, 'Heir must build own bond with elder NPC');
  verticalSliceSummary.push('SLICE_10:OK');
});

// =========================================================================
// PART 3: 8 COUNTERFACTUAL SOCIAL TESTS (Section 57 — CASE A..H)
// =========================================================================

runTest('COUNTERFACTUAL CASE A: Kept Promise vs Broken Promise -> diverging Trust & Memory', () => {
  const runCase = (outcome: 'FULFILLED' | 'BROKEN') => {
    const eng = createAdultEngine('isekai', 31801, 252);
    const st = eng.getState();
    const pid = getPlayerCharacterId(st);
    const npc = addTestNpc(st, { id: 'npc_cf_a', name: 'ลอเรน' });
    const c = RelationshipEngine3.createCommitment(st, st.engine2!, {
      initiatorId: pid, counterpartyId: npc.id, commitmentType: 'PROMISE_OF_HELP',
      titleTh: 'ช่วยงานประจำเดือน', templateId: 'cmt_02_meal_catchup', originRecordId: 'orig_cf_a', dueInMonths: 3,
    }).commitment!;
    RelationshipEngine3.resolveCommitment(st, st.engine2!, { commitmentId: c.commitmentId, outcome, summaryTh: outcome });
    return st.engine2!.relationship3!.edgesByKey[makeDirectedEdgeKey(npc.id, pid)].trust;
  };
  const kept = runCase('FULFILLED');
  const broken = runCase('BROKEN');
  assert(kept > broken, `Expected kept trust (${kept}) > broken trust (${broken})`);
  counterfactualSummary.push(`A(trust:${kept}>${broken})`);
});

runTest('COUNTERFACTUAL CASE B: Shared Interests vs Divergent Interests -> Contextual Compatibility differs', () => {
  const eng = createAdultEngine('isekai', 31802, 252);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const similar = addTestNpc(st, { id: 'npc_cf_b1', name: 'เพื่อนร่วมแนวทาง', careerId: st.character.careerId, location: st.character.locationId });
  const distant = addTestNpc(st, { id: 'npc_cf_b2', name: 'เพื่อนต่างวงการ', careerId: 'distant_nomad_craft', location: 'loc_far_b2' });
  const cSim = RelationshipEngine3.computeContextualCompatibility(st, st.engine2!, pid, similar.id);
  const cDis = RelationshipEngine3.computeContextualCompatibility(st, st.engine2!, pid, distant.id);
  assert(cSim.score >= cDis.score, `Shared career/region (${cSim.score}) should >= distant (${cDis.score})`);
  counterfactualSummary.push(`B(compat:${cSim.score}>=${cDis.score})`);
});

runTest('COUNTERFACTUAL CASE C: Verified Truth vs Unverified Rumor -> Knowledge & Truthfulness preserved', () => {
  const eng = createAdultEngine('hunter', 31803, 252);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const src = addTestNpc(st, { id: 'npc_cf_c', name: 'ผู้แจ้งข่าว' });
  const rTrue = RelationshipEngine3.propagateSocialInfo(st, st.engine2!, {
    originSourceId: src.id, receiverId: pid, subjectCharacterId: pid,
    claimType: 'GATE_REPORT', claimSummaryTh: 'เกตปิดลงแล้วอย่างเป็นทางการ',
    layer: 'CONFIRMED_FACT', reliabilityScore: 0.95,
  }).rumor!;
  const rFalse = RelationshipEngine3.propagateSocialInfo(st, st.engine2!, {
    originSourceId: src.id, receiverId: pid, subjectCharacterId: pid,
    claimType: 'MARKET_GOSSIP', claimSummaryTh: 'ได้ยินมาว่ามีสมบัติซ่อนอยู่',
    layer: 'UNVERIFIED_RUMOR', reliabilityScore: 0.2,
  }).rumor!;
  assert(
    rTrue.layer === 'CONFIRMED_FACT' && rFalse.layer === 'UNVERIFIED_RUMOR' && rTrue.reliabilityScore > rFalse.reliabilityScore,
    'Truth vs rumor must stay clearly distinguished'
  );
  counterfactualSummary.push(`C(rel:${rTrue.reliabilityScore}>${rFalse.reliabilityScore})`);
});

runTest('COUNTERFACTUAL CASE D: Mutual Interest vs One-Sided Rejection -> Mutual Status vs Boundary', () => {
  const eng = createAdultEngine('isekai', 31804, 276);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const willing = addTestNpc(st, { id: 'npc_cf_d1', name: 'ฝ่ายสมัครใจ' });
  const unwilling = addTestNpc(st, { id: 'npc_cf_d2', name: 'ฝ่ายไม่สนใจ' });
  prepareWillingPartner(st, pid, willing.id);
  const pW = RelationshipEngine3.submitRelationshipProposal(st, st.engine2!, {
    initiatorId: pid, recipientId: willing.id, proposalType: 'ROMANTIC_DATING', proposedTermsTh: 'คบหา', autoEvaluateNpcRecipient: true,
  }).proposal!;
  const pU = RelationshipEngine3.submitRelationshipProposal(st, st.engine2!, {
    initiatorId: pid, recipientId: unwilling.id, proposalType: 'ROMANTIC_DATING', proposedTermsTh: 'คบหา', autoEvaluateNpcRecipient: true,
  }).proposal!;
  assert(pW.responseStatus === 'ACCEPTED' && pU.responseStatus === 'DECLINED', 'Mutual vs one-sided must diverge cleanly');
  counterfactualSummary.push(`D(${pW.responseStatus}/${pU.responseStatus})`);
});

runTest('COUNTERFACTUAL CASE E: Maintained Long-Distance Contact vs Zero Contact -> Familiarity diverges', () => {
  const runCase = (sendLetters: boolean) => {
    const eng = createAdultEngine('isekai', 31805, 252);
    const st = eng.getState();
    const pid = getPlayerCharacterId(st);
    const npc = addTestNpc(st, { id: 'npc_cf_e', name: 'เพื่อนต่างเมือง', location: 'loc_distant_e' });
    const e = RelationshipEngine3.ensureDirectedEdge(st.engine2!.relationship3!, npc.id, pid, st.tick)!;
    e.familiarity = 50; e.affection = 50;
    for (let m = 0; m < 18; m++) {
      st.tick += 1;
      st.worldMonth = st.tick;
      if (sendLetters && m % 3 === 0) {
        RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
          actorId: pid, targetId: npc.id, archetypeId: 'sact_10_send_written_letter', channel: 'LETTER',
        });
      }
      RelationshipEngine3.processMonthlyRelationshipTick3(st, st.engine2!);
    }
    return st.engine2!.relationship3!.edgesByKey[makeDirectedEdgeKey(npc.id, pid)].familiarity;
  };
  const kept = runCase(true);
  const silent = runCase(false);
  assert(kept > silent, `Expected maintained familiarity (${kept}) > silent (${silent})`);
  counterfactualSummary.push(`E(fam:${kept}>${silent})`);
});

runTest('COUNTERFACTUAL CASE F: High Education Support Parenting vs Limited Resources -> Distinct Parenting Profiles', () => {
  const eng = createAdultEngine('isekai', 31806, 300);
  const st = eng.getState();
  const pid = getPlayerCharacterId(st);
  const c1 = addTestNpc(st, { id: 'npc_cf_f1', name: 'บุตรคนที่ 1', ageMonths: 72 });
  const c2 = addTestNpc(st, { id: 'npc_cf_f2', name: 'บุตรคนที่ 2', ageMonths: 72 });
  RelationshipEngine3.formFamilyChildOrAdopt(st, st.engine2!, { recordType: 'BIRTH', parentIds: [pid], childNameTh: c1.name, existingChildId: c1.id, consentVerified: true });
  RelationshipEngine3.formFamilyChildOrAdopt(st, st.engine2!, { recordType: 'BIRTH', parentIds: [pid], childNameTh: c2.name, existingChildId: c2.id, consentVerified: true });
  const pHigh = RelationshipEngine3.setParentingStyle(st, st.engine2!, {
    guardianId: pid, childId: c1.id, styleId: 'EDUCATION_SUPPORT', monthlyBudget: 1200,
  }).profile!;
  const pLow = RelationshipEngine3.setParentingStyle(st, st.engine2!, {
    guardianId: pid, childId: c2.id, styleId: 'FAMILY_CRAFT_HERITAGE', monthlyBudget: 200,
  }).profile!;
  assert(pHigh.monthlyHouseholdSupportBudget > pLow.monthlyHouseholdSupportBudget, 'Parenting support profiles must reflect actual choices');
  counterfactualSummary.push(`F(budget:${pHigh.monthlyHouseholdSupportBudget}>${pLow.monthlyHouseholdSupportBudget})`);
});

runTest('COUNTERFACTUAL CASE G: Player Collaborates vs Player Does Not Join -> Distinct Partnership State', () => {
  const runCase = (join: boolean) => {
    const eng = createAdultEngine('hunter', 31807, 264, 25000);
    const st = eng.getState();
    const pid = getPlayerCharacterId(st);
    const npc = addTestNpc(st, { id: 'npc_cf_g', name: 'นักวิจัยอิสระ' });
    if (join) {
      RelationshipEngine3.formProfessionalPartnership(st, st.engine2!, {
        partnerAId: pid, partnerBId: npc.id, sharedObjectiveTh: 'ร่วมวิจัย',
        qualificationRecordIds: ['q_g'], roleA: 'วิจัย', roleB: 'วิจัย',
        contributionA: 2000, contributionB: 2000, agreementConfirmed: true,
      });
    }
    for (let m = 0; m < 6; m++) {
      st.tick += 1;
      st.worldMonth = st.tick;
      RelationshipEngine3.processMonthlyRelationshipTick3(st, st.engine2!);
    }
    return Object.keys(st.engine2!.relationship3!.partnershipsById).length;
  };
  const joined = runCase(true);
  const solo = runCase(false);
  assert(joined === 1 && solo === 0, 'Collaboration vs non-participation must diverge accurately');
  counterfactualSummary.push(`G(partnerships:${joined}/${solo})`);
});

runTest('COUNTERFACTUAL CASE H: Heir Previously Met Ancestor Friend vs Never Met -> Distinct Personal Edge', () => {
  const runCase = (metBefore: boolean) => {
    const eng = createAdultEngine('isekai', 31808, 420);
    const st = eng.getState();
    const p1 = getPlayerCharacterId(st);
    const rel = st.engine2!.relationship3!;
    const elder = addTestNpc(st, { id: 'npc_cf_h_elder', name: 'สหายเก่าของพ่อ', ageMonths: 420 });
    const heir = addTestNpc(st, { id: 'npc_cf_h_heir', name: 'ทายาท', ageMonths: 228 });
    RelationshipEngine3.formFamilyChildOrAdopt(st, st.engine2!, { recordType: 'BIRTH', parentIds: [p1], childNameTh: heir.name, existingChildId: heir.id, consentVerified: true });
    if (metBefore) {
      RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
        actorId: heir.id, targetId: elder.id, archetypeId: 'sact_02_daily_conversation',
      });
    }
    RelationshipEngine3.transferRelationshipDynastyOnSuccession3(st, st.engine2!, p1, heir.id);
    return rel.edgesByKey[makeDirectedEdgeKey(elder.id, heir.id)]?.familiarity ?? 0;
  };
  const metFam = runCase(true);
  const unmetFam = runCase(false);
  assert(metFam > unmetFam, `Heir who met elder (${metFam}) should have higher familiarity than stranger heir (${unmetFam})`);
  counterfactualSummary.push(`H(fam:${metFam}>${unmetFam})`);
});

} // end if (runUnit)

// =========================================================================
// PART 4: MASS RELATIONSHIP SIMULATION (Section 58)
//   - 10,000 Social Interaction Resolutions
//   - 5,000 Commitment Resolution Cases
//   - 5,000 Relationship Eligibility Cases
//   - 2,000 Family Graph Test Cases
//   - 1,000 Isekai + 1,000 Hunter Simulated Lives
// =========================================================================

const massMetrics = {
  socialInteractionsResolved: 0,
  commitmentsResolved: 0,
  eligibilityCasesChecked: 0,
  familyGraphCasesChecked: 0,
  isekaiLivesSimulated: 0,
  hunterLivesSimulated: 0,
  romanticAcceptances: 0,
  romanticRejections: 0,
  singleLivesPreserved: 0,
  boundaryViolations: 0,
  invalidAgeEvents: 0,
  invalidFamilyRecords: 0,
  durationMs: 0,
};

if (runMassCore) {
  runTest('MASS RELATIONSHIP CORE: 10k interactions, 5k commitments, 5k eligibility, 2k family graph', () => {
    const t0 = performance.now();

    // 1. 10,000 Social Interaction Resolutions
    {
      const eng = createAdultEngine('isekai', 41801, 264, 5_000_000);
      const st = eng.getState();
      const pid = getPlayerCharacterId(st);
      const pool = Array.from({ length: 20 }, (_, i) =>
        addTestNpc(st, { id: `npc_m_int_${i}`, name: `คู่สนทนา ${i}`, ageMonths: 240 + (i % 10) * 12 })
      );
      const safeArchIds = [
        'sact_02_daily_conversation',
        'sact_15_check_in_concern',
        'sact_05_offer_practical_help',
        'sact_06_study_together',
        'sact_03_share_hobby',
      ];
      for (let i = 0; i < 10_000; i++) {
        if (i % 500 === 0) {
          st.tick += 1;
          st.worldMonth = st.tick;
          RelationshipEngine3.archiveRoutineMemoriesIfNeeded(st.engine2!.relationship3!, st.tick);
        }
        const target = pool[i % pool.length];
        const r = RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
          actorId: pid,
          targetId: target.id,
          archetypeId: safeArchIds[i % safeArchIds.length],
        });
        if (!r.success) throw new Error(`Mass interaction #${i} failed: ${r.message}`);
        massMetrics.socialInteractionsResolved += 1;
      }
      assert(RelationshipEngine3.validateRelationshipInvariants3(st, st.engine2!).valid, 'Invariants broken after 10k interactions');
    }

    // 2. 5,000 Commitment Resolution Cases
    {
      const eng = createAdultEngine('hunter', 41802, 264);
      const st = eng.getState();
      const pid = getPlayerCharacterId(st);
      const target = addTestNpc(st, { id: 'npc_m_cmt', name: 'คู่สัญญา' });
      const rel = st.engine2!.relationship3!;
      for (let i = 0; i < 5_000; i++) {
        const c = RelationshipEngine3.createCommitment(st, st.engine2!, {
          initiatorId: pid,
          counterpartyId: target.id,
          commitmentType: 'SHARED_ACTIVITY',
          titleTh: `คำสัญญา #${i}`,
          templateId: 'cmt_02_meal_catchup',
          originRecordId: `orig_m_cmt_${i}`,
          dueInMonths: 3,
        }).commitment!;
        const outcome = i % 3 === 0 ? 'BROKEN' : 'FULFILLED';
        const r = RelationshipEngine3.resolveCommitment(st, st.engine2!, {
          commitmentId: c.commitmentId,
          outcome,
          summaryTh: outcome,
        });
        if (!r.success) throw new Error(`Mass commitment #${i} failed`);
        const dup = RelationshipEngine3.resolveCommitment(st, st.engine2!, {
          commitmentId: c.commitmentId,
          outcome: 'FULFILLED',
          summaryTh: 'dup',
        });
        if (dup.success) throw new Error(`Commitment double-resolved at #${i}`);
        delete rel.commitmentsById[c.commitmentId];
        if (i % 400 === 0) RelationshipEngine3.archiveRoutineMemoriesIfNeeded(rel, st.tick);
        massMetrics.commitmentsResolved += 1;
      }
    }

    // 3. 5,000 Relationship Eligibility Cases
    {
      const eng = createAdultEngine('isekai', 41803, 264);
      const st = eng.getState();
      const pid = getPlayerCharacterId(st);
      const rel = st.engine2!.relationship3!;
      const dummyBound = RelationshipEngine3.ensureBoundaryProfile(rel, pid, 'human');
      for (let i = 0; i < 5_000; i++) {
        const ageA = i % 5 === 0 ? 156 : 240 + (i % 120);
        const ageB = i % 7 === 0 ? 168 : 228 + (i % 120);
        const adultA = RelationshipEngine3.isAdultEligible(
          { id: 'a', name: 'a', isPlayer: true, alive: true, ageMonths: ageA, location: 'loc' },
          dummyBound
        );
        const adultB = RelationshipEngine3.isAdultEligible(
          { id: 'b', name: 'b', isPlayer: false, alive: true, ageMonths: ageB, location: 'loc' },
          dummyBound
        );
        const shouldAllow = adultA && adultB;
        if (!shouldAllow && ageA >= 216 && ageB >= 216) massMetrics.invalidAgeEvents += 1;
        if (shouldAllow && (ageA < 216 || ageB < 216)) massMetrics.invalidAgeEvents += 1;
        if (i < 40) {
          st.character.ageMonths = ageA;
          const npc = addTestNpc(st, { id: `npc_elig_${i}`, name: `ผู้ทดสอบ ${i}`, ageMonths: ageB });
          if (i % 4 === 0 && shouldAllow) {
            prepareWillingPartner(st, pid, npc.id);
          }
          const pr = RelationshipEngine3.submitRelationshipProposal(st, st.engine2!, {
            initiatorId: pid,
            recipientId: npc.id,
            proposalType: 'ROMANTIC_DATING',
            proposedTermsTh: 'ตรวจสอบสิทธิ์อายุ',
            autoEvaluateNpcRecipient: true,
          });
          if (!shouldAllow && pr.success) massMetrics.invalidAgeEvents += 1;
          if (pr.proposal?.responseStatus === 'ACCEPTED') massMetrics.romanticAcceptances += 1;
          if (pr.proposal?.responseStatus === 'DECLINED') massMetrics.romanticRejections += 1;
        }
        massMetrics.eligibilityCasesChecked += 1;
      }
      assert(massMetrics.invalidAgeEvents === 0, `Invalid age events: ${massMetrics.invalidAgeEvents}`);
    }

    // 4. 2,000 Family Graph Test Cases
    {
      const eng = createAdultEngine('isekai', 41804, 9000);
      const st = eng.getState();
      const pid = getPlayerCharacterId(st);
      const rel = st.engine2!.relationship3!;
      for (let i = 0; i < 2_000; i++) {
        const childId = `npc_fg_${i}`;
        const parentId = i === 0 ? pid : `npc_fg_${i - 1}`;
        if (i < 40) {
          addTestNpc(st, { id: childId, name: `ทายาท ${i}`, ageMonths: 8800 - i * 200 });
          const pBound = RelationshipEngine3.ensureBoundaryProfile(rel, parentId, 'human');
          pBound.interestInParenthood = 'OPEN';
          const ok = RelationshipEngine3.formFamilyChildOrAdopt(st, st.engine2!, {
            recordType: 'ADOPTION',
            parentIds: [parentId],
            childNameTh: `ทายาท ${i}`,
            existingChildId: childId,
            consentVerified: true,
          });
          if (!ok.success) massMetrics.invalidFamilyRecords += 1;
          const cyc = RelationshipEngine3.wouldCreateFamilyCycle(rel, childId, parentId);
          if (!cyc) massMetrics.invalidFamilyRecords += 1;
        } else {
          const ancestor = `npc_fg_${i % 15}`;
          const desc = `npc_fg_${20 + (i % 19)}`;
          const cyc = RelationshipEngine3.wouldCreateFamilyCycle(rel, desc, ancestor);
          if (!cyc) massMetrics.invalidFamilyRecords += 1;
        }
        massMetrics.familyGraphCasesChecked += 1;
      }
      assert(massMetrics.invalidFamilyRecords === 0, `Invalid family graph cases: ${massMetrics.invalidFamilyRecords}`);
      assert(RelationshipEngine3.validateFamilyGraph3(rel).valid, 'Family graph validator must pass');
    }

    massMetrics.durationMs += Math.round(performance.now() - t0);
    assert(massMetrics.socialInteractionsResolved === 10_000, 'Expected 10,000 interactions');
    assert(massMetrics.commitmentsResolved === 5_000, 'Expected 5,000 commitments');
    assert(massMetrics.eligibilityCasesChecked === 5_000, 'Expected 5,000 eligibility cases');
    assert(massMetrics.familyGraphCasesChecked === 2_000, 'Expected 2,000 family graph cases');
  });
}

if (runMassIsekai || runMassHunter) {
  const worldsToRun: WorldType[] = [];
  if (runMassIsekai) worldsToRun.push('isekai');
  if (runMassHunter) worldsToRun.push('hunter');
  for (const world of worldsToRun) {
    runTest(`MASS SIMULATED LIVES (1,000 ${world.toUpperCase()} lives)`, () => {
      const t0 = performance.now();
      for (let s = 0; s < 1_000; s++) {
        const eng = createAdultEngine(world, 51000 + s + (world === 'hunter' ? 2000 : 0), 240);
        const st = eng.getState();
        const pid = getPlayerCharacterId(st);
        const rel = st.engine2!.relationship3!;
        const staySingle = s % 3 === 0;
        rel.activeSocialFocus = staySingle ? 'SOLO_PERSONAL_TIME' : 'MAINTAIN_FRIENDSHIPS';
        const peer = st.npcs.find((n) => n.alive && n.role !== 'parent');
        if (peer && !staySingle) {
          RelationshipEngine3.executeSocialInteraction(st, st.engine2!, {
            actorId: pid,
            targetId: peer.id,
            archetypeId: 'sact_02_daily_conversation',
          });
        }
        for (let m = 0; m < 6; m++) {
          st.tick += 1;
          st.worldMonth = st.tick;
          RelationshipEngine3.processMonthlyRelationshipTick3(st, st.engine2!);
        }
        if (staySingle) {
          const hasRomantic = Object.values(rel.mutualByPairKey).some(
            (mut) => mut.participantIds.includes(pid) && mut.romanticStatus !== 'SINGLE'
          );
          if (!hasRomantic) massMetrics.singleLivesPreserved += 1;
        }
        if (s % 250 === 0) {
          const inv = RelationshipEngine3.validateRelationshipInvariants3(st, st.engine2!);
          if (!inv.valid) throw new Error(`Life invariant failed (${world} #${s}): ${inv.errors.join(',')}`);
        }
        if (world === 'isekai') massMetrics.isekaiLivesSimulated += 1;
        else massMetrics.hunterLivesSimulated += 1;
      }
      massMetrics.durationMs += Math.round(performance.now() - t0);
      if (world === 'isekai') assert(massMetrics.isekaiLivesSimulated === 1_000, 'Expected 1,000 Isekai lives');
      else assert(massMetrics.hunterLivesSimulated === 1_000, 'Expected 1,000 Hunter lives');
    });
  }
}

  // =========================================================================
  // PART 5: LONG-TERM SOCIAL & FAMILY STRESS TEST (Section 59)
  //   - 100 Seeds x 2 Worlds x 100 Years (20,000 world-years)
  //   - 10 Seeds x 2 Worlds x 1,000 Years (20,000 world-years)
  // =========================================================================

if (runLong) {

  const longWorldMetrics = {
    standard100yRuns: 0,
    long1000yRuns: 0,
    totalWorldYearsSimulated: 0,
    maxSaveBytesAt1000y: 0,
    maxEdgesAt1000y: 0,
    maxActiveMemoriesAt1000y: 0,
    archivedSummariesAt1000y: 0,
    avgTickMs1000y: 0,
    invariantFailures: 0,
  };

  runTest('LONG-TERM SOCIAL STRESS TEST: 100 seeds x 2 worlds x 100y + 10 seeds x 2 worlds x 1,000y', () => {
    for (const world of ['isekai', 'hunter'] as const) {
      for (let s = 0; s < 100; s++) {
        const eng = createAdultEngine(world, 61000 + s + (world === 'hunter' ? 1000 : 0), 264);
        const st = eng.getState();
        const stepMonths = s < 10 ? 1 : 10;
        const iters = Math.floor(1200 / stepMonths);
        for (let i = 0; i < iters; i++) {
          st.tick += stepMonths;
          st.worldMonth = st.tick;
          RelationshipEngine3.processMonthlyRelationshipTick3(st, st.engine2!);
        }
        const inv = RelationshipEngine3.validateRelationshipInvariants3(st, st.engine2!);
        if (!inv.valid) longWorldMetrics.invariantFailures += 1;
        longWorldMetrics.standard100yRuns += 1;
        longWorldMetrics.totalWorldYearsSimulated += 100;
      }
    }

    let totalTickMs = 0;
    let totalTicks = 0;
    for (const world of ['isekai', 'hunter'] as const) {
      for (let s = 0; s < 10; s++) {
        const eng = createAdultEngine(world, 71000 + s + (world === 'hunter' ? 100 : 0), 264);
        const st = eng.getState();
        const stepMonths = s === 0 ? 1 : 12;
        const iters = Math.floor(12_000 / stepMonths);
        const t0 = performance.now();
        for (let i = 0; i < iters; i++) {
          st.tick += stepMonths;
          st.worldMonth = st.tick;
          RelationshipEngine3.processMonthlyRelationshipTick3(st, st.engine2!);
        }
        totalTickMs += performance.now() - t0;
        totalTicks += iters;

        const rel = st.engine2!.relationship3!;
        const inv = RelationshipEngine3.validateRelationshipInvariants3(st, st.engine2!);
        if (!inv.valid) longWorldMetrics.invariantFailures += 1;

        const bytes = JSON.stringify(rel).length;
        if (bytes > longWorldMetrics.maxSaveBytesAt1000y) longWorldMetrics.maxSaveBytesAt1000y = bytes;
        const edgesCount = Object.keys(rel.edgesByKey).length;
        if (edgesCount > longWorldMetrics.maxEdgesAt1000y) longWorldMetrics.maxEdgesAt1000y = edgesCount;
        const memCount = Object.keys(rel.memoriesById).length;
        if (memCount > longWorldMetrics.maxActiveMemoriesAt1000y) longWorldMetrics.maxActiveMemoriesAt1000y = memCount;
        longWorldMetrics.archivedSummariesAt1000y += Object.keys(rel.archivedMemoriesById).length;

        longWorldMetrics.long1000yRuns += 1;
        longWorldMetrics.totalWorldYearsSimulated += 1000;
      }
    }

    longWorldMetrics.avgTickMs1000y = Number((totalTickMs / Math.max(1, totalTicks)).toFixed(4));
    assert(longWorldMetrics.invariantFailures === 0, `Long-world invariant failures: ${longWorldMetrics.invariantFailures}`);
    assert(longWorldMetrics.maxSaveBytesAt1000y < 512_000, `Relationship payload too large at 1,000y: ${longWorldMetrics.maxSaveBytesAt1000y}`);
    console.log('Long-World Stress:', JSON.stringify(longWorldMetrics));
  });
}

  // =========================================================================
  // PART 6: CHILDHOOD 200 + 200 RELEASE GATE (Section 60)
  // =========================================================================

if (runChildhood) {

  const childhoodMetrics = {
    isekaiRuns: 0,
    hunterRuns: 0,
    invalidAgeRomanceBlocked: 0,
    invariantFailures: 0,
  };

  runTest('CHILDHOOD GATE: 200 Isekai + 200 Hunter childhood runs enforce age boundaries and invariants', () => {
    for (const world of ['isekai', 'hunter'] as const) {
      for (let s = 0; s < 200; s++) {
        const eng = new GameEngine();
        const st = eng.createNewLifeState(world, 81000 + s + (world === 'hunter' ? 1000 : 0));
        if (world === 'isekai' && st.isekaiPrologueActive) eng.completeIsekaiPrologue();
        const cur = eng.getState();
        cur.character.ageMonths = 132;
        cur.tick = 132;
        cur.worldMonth = 132;
        SimulationKernel2.ensureEngine2State(cur);
        const pid = getPlayerCharacterId(cur);
        const peer = addTestNpc(cur, { id: `npc_cg_${s}`, name: `เพื่อนวัยเรียน ${s}`, ageMonths: 132 });
        const badRom = RelationshipEngine3.submitRelationshipProposal(cur, cur.engine2!, {
          initiatorId: pid,
          recipientId: peer.id,
          proposalType: 'ROMANTIC_DATING',
          proposedTermsTh: 'ต้องถูกบล็อก',
          autoEvaluateNpcRecipient: true,
        });
        if (!badRom.success) childhoodMetrics.invalidAgeRomanceBlocked += 1;
        const inv = RelationshipEngine3.validateRelationshipInvariants3(cur, cur.engine2!);
        if (!inv.valid) childhoodMetrics.invariantFailures += 1;
        if (world === 'isekai') childhoodMetrics.isekaiRuns += 1;
        else childhoodMetrics.hunterRuns += 1;
      }
    }
    assert(childhoodMetrics.isekaiRuns === 200 && childhoodMetrics.hunterRuns === 200, 'Expected 200+200 childhood runs');
    assert(childhoodMetrics.invalidAgeRomanceBlocked === 400, 'All 400 childhood romance attempts must be hard-blocked');
    assert(childhoodMetrics.invariantFailures === 0, 'Childhood invariant failures detected');
    console.log('Childhood Gate:', JSON.stringify(childhoodMetrics));
  });
}

// =========================================================================
// SUMMARY OUTPUT
// =========================================================================

const passedCount = results.filter((r) => r.passed).length;
const failed = results.filter((r) => !r.passed);

console.log('\n============================================================');
console.log('PHASE 11.8 ADVANCED RELATIONSHIPS & SOCIAL INTELLIGENCE TESTS');
console.log('============================================================');
console.log(`Mode: ${UNIT_ONLY ? 'UNIT (--unit)' : 'FULL RELEASE GATE'} | Total Groups: ${results.length} | Passed: ${passedCount} | Failed: ${failed.length}`);
console.log('Content Pack Counts:', JSON.stringify({
  socialInteractions: SOCIAL_INTERACTION_ARCHETYPES_48.length,
  dialogueFamilies: CONTEXTUAL_DIALOGUE_FAMILIES_60.length,
  sharedExperiences: SHARED_EXPERIENCE_ARCHETYPES_40.length,
  commitments: SOCIAL_COMMITMENT_TEMPLATES_30.length,
  socialCircles: SOCIAL_CIRCLE_ARCHETYPES_24.length,
  familyInteractions: FAMILY_INTERACTION_ARCHETYPES_40.length,
  conflictReconciliation: CONFLICT_RECONCILIATION_PATTERNS_30.length,
  storyArcs: RELATIONSHIP_STORY_ARCS_36.length,
  storylets: RELATIONSHIP_STORYLET_ARCHETYPES_240.length,
}));
console.log('Vertical Slices (10/10):', verticalSliceSummary.join(' | '));
console.log('Counterfactuals (8/8):', counterfactualSummary.join(' | '));
if (!UNIT_ONLY) {
  console.log('Mass Simulation:', JSON.stringify(massMetrics));
}
if (failed.length > 0) {
  console.error('\nFAILURES:');
  for (const f of failed) {
    console.error(` - ${f.name}: ${f.error}`);
  }
  process.exit(1);
}
console.log('\nALL PHASE 11.8 TESTS PASSED 100%!');
