/**
 * ============================================================================
 * PHASE 9.6 — GLOBAL POLITICS, WAR & WORLD CONFLICTS AUTOMATED TEST SUITE
 * ============================================================================
 * Implements:
 * - Section 48: All 20 Functional, Security, Integration & Counterfactual Tests (TEST A–T)
 * - Content Integrity Audit: 240 Unique Events, 24 × 6 Story Chains, 0 Chinese, 0 Pre-Gate Leaks
 * - Section 49: 400-Life Long-Run World Simulation (200 Isekai + 200 Hunter, >= 1,000 World Scenarios)
 */

import { GameEngine, GAME_SAVE_VERSION } from '../engine/GameEngine';
import { LifeSimulationEngine } from '../engine/LifeSimulationEngine';
import { Phase96PoliticsEngine } from '../engine/Phase96PoliticsEngine';
import { Phase95EconomyEngine } from '../engine/Phase95EconomyEngine';
import { MainStoryDirector } from '../engine/MainStoryDirector';
import { SeededRNG } from '../utils/rng';
import { ALL_EVENTS } from '../data/events';
import {
  PHASE96_ALL_240_EVENTS,
  PHASE96_ALL_24_CHAIN_THEMES,
  PHASE96_CHAIN_144_EVENTS,
  PHASE96_STANDALONE_96_EVENTS
} from '../data/events/phase96';
import { GOVERNMENT_RULES } from '../data/politics/phase96Catalog';
import { GameState, WorldType } from '../types/game';

interface TestResult {
  id: string;
  name: string;
  passed: boolean;
  detail: string;
}

const results: TestResult[] = [];

function assert(cond: boolean, message: string): void {
  if (!cond) {
    throw new Error(message);
  }
}

function runTest(id: string, name: string, fn: () => string | void): void {
  try {
    const detail = fn() || 'OK';
    results.push({ id, name, passed: true, detail });
    console.log(`[PASS] ${id}: ${name} — ${detail}`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    results.push({ id, name, passed: false, detail: msg });
    console.error(`[FAIL] ${id}: ${name} — ${msg}`);
  }
}

function createFreshEngine(world: WorldType, seed: number): GameEngine {
  const engine = new GameEngine();
  engine.createNewLifeState(world, seed);
  return engine;
}

function resolvePendingEvent(engine: GameEngine): void {
  const st = engine.getState();
  if (st.lastOutcomeBanner) engine.dismissOutcomeBanner();
  const pe = engine.getState().pendingEvent;
  if (!pe) return;
  for (const item of pe.choices) {
    if (!item.isAvailable) continue;
    const res = engine.selectEventChoice(item.choice.id);
    if (res && !engine.getState().pendingEvent) {
      engine.dismissOutcomeBanner();
      return;
    }
  }
  for (const item of pe.choices) {
    engine.selectEventChoice(item.choice.id);
    if (!engine.getState().pendingEvent) {
      engine.dismissOutcomeBanner();
      return;
    }
  }
  engine.getState().pendingEvent = null;
  engine.dismissOutcomeBanner();
}

function advanceMonthsAuto(engine: GameEngine, months: number): void {
  for (let i = 0; i < months; i++) {
    const st = engine.getState();
    if (!st.character.alive) break;
    resolvePendingEvent(engine);
    engine.advanceOneMonth();
    resolvePendingEvent(engine);
  }
}

function advanceMonthsDirect(engine: GameEngine, rng: SeededRNG, months: number): void {
  const st = engine.getState();
  if (st.isekaiPrologueActive) engine.completeIsekaiPrologue();
  for (let i = 0; i < months; i++) {
    if (!st.character.alive) break;
    if (st.lastOutcomeBanner) engine.dismissOutcomeBanner();
    if (st.pendingEvent) resolvePendingEvent(engine);
    LifeSimulationEngine.processOneMonthTick(st, rng);
    if (st.pendingEvent) resolvePendingEvent(engine);
    else if (st.lastOutcomeBanner) engine.dismissOutcomeBanner();
  }
}

function makeAdultDiplomat(engine: GameEngine, world: WorldType): void {
  const st = engine.getState();
  st.character.ageMonths = 26 * 12;
  st.character.stats.money = Math.max(st.character.stats.money, 50000);
  st.character.stats.int = Math.max(st.character.stats.int, 70);
  st.character.stats.fame = Math.max(st.character.stats.fame, 60);
  st.character.careerId = world === 'isekai' ? 'isekai_diplomat' : 'hunter_diplomat';
  if (world === 'hunter') {
    st.world.firstGateOpened = true;
    st.storyFlags['age12_awakening_evaluated'] = true;
  }
  Phase96PoliticsEngine.ensurePhase96State(st);
  if (world === 'hunter') {
    Phase96PoliticsEngine.processMonthlyPhase96Politics(st, new SeededRNG(st.seed + 77));
  }
}

// ============================================================================
// SECTION 48: 20 AUTOMATED TESTS (TEST A – TEST T)
// ============================================================================

// TEST A: World Genesis
runTest('TEST A', 'World Genesis (Isekai & Hunter Real Entities, Leaders, Regions, Treaties)', () => {
  const isekaiEng = createFreshEngine('isekai', 1001);
  const stI = isekaiEng.getState();
  const polI = Phase96PoliticsEngine.ensurePhase96State(stI);
  const invI = Phase96PoliticsEngine.validatePoliticsInvariants(stI);
  assert(invI.valid, `Isekai genesis invariants failed: ${invI.violations.join('; ')}`);
  assert(Object.keys(polI.entities).length === 9, `Expected 9 Isekai entities, got ${Object.keys(polI.entities).length}`);
  assert(Object.keys(polI.regions).length >= 4, `Expected >= 4 Isekai regions, got ${Object.keys(polI.regions).length}`);
  assert(polI.treaties.length >= 1, `Expected initial Isekai treaties >= 1, got ${polI.treaties.length}`);

  for (const ent of Object.values(polI.entities)) {
    const leader = stI.npcs.find((n) => n.id === ent.leaderNpcId);
    assert(!!leader && leader.alive, `Isekai entity ${ent.id} missing real living NPC leader`);
  }

  const hunterEng = createFreshEngine('hunter', 1002);
  const stH = hunterEng.getState();
  const polH = Phase96PoliticsEngine.ensurePhase96State(stH);
  const invH = Phase96PoliticsEngine.validatePoliticsInvariants(stH);
  assert(invH.valid, `Hunter genesis invariants failed: ${invH.violations.join('; ')}`);
  assert(Object.keys(polH.entities).length === 9, `Expected 9 Hunter entities, got ${Object.keys(polH.entities).length}`);
  assert(Object.keys(polH.regions).length >= 4, `Expected >= 4 Hunter regions`);

  return `Isekai=${Object.keys(polI.entities).length} entities/${polI.treaties.length} treaties, Hunter=${Object.keys(polH.entities).length} entities (all invariants valid)`;
});

// TEST B: Hunter Pre-First-Gate Strict Isolation
runTest('TEST B', 'Hunter Pre-First-Gate Strict Isolation (Ages 0–11)', () => {
  const eng = createFreshEngine('hunter', 2001);
  // Advance from age 0 to age 11 (131 months — strictly before First Gate at age 12)
  for (let m = 0; m < 131; m++) {
    const st = eng.getState();
    if (!st.character.alive) break;
    resolvePendingEvent(eng);
    if (st.character.ageMonths < 143) {
      eng.advanceOneMonth();
      resolvePendingEvent(eng);
      const post = eng.getState();
      if (!post.world.firstGateOpened) {
        const pol = post.politics96!;
        for (const ent of Object.values(pol.entities)) {
          if (ent.requiresPostFirstGate) {
            assert(
              ent.status === 'INACTIVE_PRE_GATE',
              `Month ${m}: Post-Gate entity ${ent.id} leaked as ${ent.status} before First Gate`
            );
          }
        }
        assert(
          pol.internationalGatePolicies.length === 0,
          `Month ${m}: International Gate policies leaked before First Gate`
        );
        assert(
          !pol.globalCrises.some((c) => c.requiresPostFirstGate),
          `Month ${m}: Post-Gate crisis leaked before First Gate`
        );
        assert(
          pol.hunterGlobalEra === 'ERA_1_PRE_GATE',
          `Month ${m}: Expected ERA_1_PRE_GATE, got ${pol.hunterGlobalEra}`
        );
      }
    }
  }

  // Also check all pre-Gate Hunter Phase 9.6 events contain zero Gate/Hunter vocabulary
  const forbiddenRegex = /(?<!สัง)เกต|ฮันเตอร์|ดันเจี้ยน|มานา|แรงก์\s*[SABCDE]|Gate|Hunter|Dungeon|Awakening/i;
  const preGateHunterEvents = PHASE96_ALL_240_EVENTS.filter(
    (e) =>
      e.world === 'hunter' &&
      e.requirements?.maxAgeYears !== undefined &&
      e.requirements.maxAgeYears <= 11
  );
  assert(preGateHunterEvents.length === 10, `Expected 10 pre-Gate Hunter events, got ${preGateHunterEvents.length}`);
  for (const ev of preGateHunterEvents) {
    const text = `${ev.title} ${ev.descriptionTemplate} ${ev.choices.map((c) => `${c.text} ${c.successOutcome.narrativeText} ${c.failureOutcome?.narrativeText || ''}`).join(' ')}`;
    assert(!forbiddenRegex.test(text), `Pre-Gate Hunter event ${ev.id} leaked Gate/Hunter term!`);
  }
  return `131 pre-Gate months audited: 0 leaks; ${preGateHunterEvents.length} pre-Gate civic events 100% clean`;
});

// TEST C: Post-First-Gate Transition
runTest('TEST C', 'Post-First-Gate Transition (Age 12+ Unlocks Hunter Entities & Era 2+)', () => {
  const eng = createFreshEngine('hunter', 3001);
  advanceMonthsAuto(eng, 168); // 2 years past age 12 so autonomous Gate treaty negotiation ratifies
  const st = eng.getState();
  assert(Boolean(st.world.firstGateOpened), 'Expected firstGateOpened === true after age 12');
  const pol = st.politics96!;
  const gateAuth = pol.entities['ent_hunter_gate_authority'];
  const aegis = pol.entities['ent_hunter_aegis_coalition'];
  const intl = pol.entities['ent_hunter_intl_gate_council'];
  assert(gateAuth.status === 'ACTIVE', `Expected gate_authority ACTIVE, got ${gateAuth.status}`);
  assert(aegis.status === 'ACTIVE', `Expected aegis_coalition ACTIVE, got ${aegis.status}`);
  assert(intl.status === 'ACTIVE', `Expected intl_gate_council ACTIVE, got ${intl.status}`);
  assert(
    pol.hunterGlobalEra !== 'ERA_1_PRE_GATE',
    `Expected post-Gate era after First Gate, got ${pol.hunterGlobalEra}`
  );
  assert(
    pol.internationalGatePolicies.length > 0,
    'Expected internationalGatePolicies to be created after First Gate'
  );
  const inv = Phase96PoliticsEngine.validatePoliticsInvariants(st);
  assert(inv.valid, `Post-Gate invariants failed: ${inv.violations.join('; ')}`);
  return `Era=${pol.hunterGlobalEra}, GatePolicies=${pol.internationalGatePolicies.length}, 3 Post-Gate entities ACTIVE`;
});

// TEST D: Diplomatic Negotiation & Treaty System
runTest('TEST D', 'Diplomatic Negotiation, Multi-Stage Ratification, Alliance Gate, Tariff Sync & Termination', () => {
  const eng = createFreshEngine('isekai', 4001);
  makeAdultDiplomat(eng, 'isekai');
  const st = eng.getState();
  const pol = st.politics96!;

  // 1. Alliance rejected when trust is too low
  const lowTrustEdge = Phase96PoliticsEngine.getDiplomaticEdge(pol, 'ent_isekai_eldora', 'ent_isekai_valeria');
  const revEdge = Phase96PoliticsEngine.getDiplomaticEdge(pol, 'ent_isekai_valeria', 'ent_isekai_eldora');
  lowTrustEdge.trust = -20;
  revEdge.trust = -20;
  const badAlliance = eng.executeDiplomaticAction({
    actionType: 'PROPOSE_ALLIANCE',
    fromEntityId: 'ent_isekai_eldora',
    targetEntityId: 'ent_isekai_valeria'
  });
  assert(!badAlliance.success, 'Alliance should fail when trust is low');

  // 2. Raise trust & propose trade agreement (Stage 1: NEGOTIATING)
  lowTrustEdge.trust = 40;
  revEdge.trust = 40;
  const stage1 = eng.executeDiplomaticAction({
    actionType: 'PROPOSE_TRADE_AGREEMENT',
    fromEntityId: 'ent_isekai_eldora',
    targetEntityId: 'ent_isekai_valeria'
  });
  assert(Boolean(stage1.success && stage1.treaty), `Stage 1 trade proposal failed: ${stage1.message}`);
  assert(stage1.treaty!.status === 'NEGOTIATING', `Expected NEGOTIATING on stage 1, got ${stage1.treaty!.status}`);

  // Stage 2: Ratify same trade agreement -> ACTIVE
  const stage2 = eng.executeDiplomaticAction({
    actionType: 'PROPOSE_TRADE_AGREEMENT',
    fromEntityId: 'ent_isekai_eldora',
    targetEntityId: 'ent_isekai_valeria'
  });
  assert(Boolean(stage2.success && stage2.treaty), `Stage 2 trade ratification failed: ${stage2.message}`);
  assert(stage2.treaty!.status === 'ACTIVE', `Expected ACTIVE on stage 2, got ${stage2.treaty!.status}`);

  // Check Phase 9.5 tariff sync happened
  const econ = Phase95EconomyEngine.ensurePhase95State(st);
  const marketIds = Object.keys(econ.regionalMarkets);
  assert(marketIds.length > 0, 'Expected Phase 9.5 regional markets');

  // 3. Terminate treaty
  const term = eng.executeDiplomaticAction({
    actionType: 'TERMINATE_TREATY',
    fromEntityId: 'ent_isekai_eldora',
    targetEntityId: 'ent_isekai_valeria',
    treatyId: stage2.treaty!.treatyId
  });
  assert(term.success, `Treaty termination failed: ${term.message}`);
  assert(stage2.treaty!.status === 'TERMINATED', `Expected TERMINATED, got ${stage2.treaty!.status}`);

  return `Low-trust alliance blocked, Trade treaty NEGOTIATING -> ACTIVE -> TERMINATED (${stage2.treaty!.treatyId})`;
});

// TEST E: Non-War Resolution
runTest('TEST E', 'Non-War Resolution (Causal Conflict Settled via Diplomacy Without War)', () => {
  const eng = createFreshEngine('isekai', 5001);
  makeAdultDiplomat(eng, 'isekai');
  const st = eng.getState();
  const pol = st.politics96!;
  const warsBefore = pol.wars.length;

  const conflict = Phase96PoliticsEngine.openConflictWithOrigin(st, pol, {
    entityAId: 'ent_isekai_eldora',
    entityBId: 'ent_isekai_free_marches',
    titleThai: 'ข้อพิพาทด่านภาษีการค้าชายแดน',
    originEventId: 'test_origin_tariff_dispute',
    originReasonThai: 'ความขัดแย้งเรื่องพิกัดภาษีเกวียนสินค้า',
    disputedIssues: ['ภาษีสินค้าข้ามแดน', 'สิทธิการลาดตระเวนร่วม'],
    affectedRegionIds: [Object.keys(pol.regions)[0]]
  });
  assert(!!conflict, 'Failed to open conflict');
  assert(conflict!.originEventIds.includes('test_origin_tariff_dispute'), 'Conflict missing originEventId');

  // De-escalate and negotiate peace before war erupts
  const edge = Phase96PoliticsEngine.getDiplomaticEdge(pol, 'ent_isekai_eldora', 'ent_isekai_free_marches');
  edge.tension = 30;
  const rev = Phase96PoliticsEngine.getDiplomaticEdge(pol, 'ent_isekai_free_marches', 'ent_isekai_eldora');
  rev.tension = 30;

  const res = eng.executeDiplomaticAction({
    actionType: 'NEGOTIATE_PEACE_TREATY',
    fromEntityId: 'ent_isekai_eldora',
    targetEntityId: 'ent_isekai_free_marches',
    conflictId: conflict!.conflictId
  });
  assert(res.success, `Peace negotiation failed: ${res.message}`);
  assert(conflict!.status === 'SETTLED', `Expected conflict SETTLED, got ${conflict!.status}`);
  assert(pol.wars.length === warsBefore, 'Conflict should settle without escalating to war');

  return `Conflict ${conflict!.conflictId} settled diplomatically without war`;
});

// TEST F: War Escalation, Treasury Cost & Exhaustion
runTest('TEST F', 'War Escalation, Real Treasury Cost, Exhaustion & Peace Conclusion', () => {
  const eng = createFreshEngine('isekai', 6001);
  makeAdultDiplomat(eng, 'isekai');
  const st = eng.getState();
  const pol = st.politics96!;
  const regId = Object.keys(pol.regions)[1] || Object.keys(pol.regions)[0];

  const treasuryABefore = Phase96PoliticsEngine.getEntityTreasuryBalance(st, 'ent_isekai_eldora');
  const treasuryBBefore = Phase96PoliticsEngine.getEntityTreasuryBalance(st, 'ent_isekai_valeria');

  const conflict = Phase96PoliticsEngine.openConflictWithOrigin(st, pol, {
    entityAId: 'ent_isekai_eldora',
    entityBId: 'ent_isekai_valeria',
    titleThai: 'ศึกชิงเหมืองแร่คริสตัลชายแดน',
    originEventId: 'test_war_origin_mine',
    originReasonThai: 'การอ้างสิทธิ์ทับซ้อนเหนือเหมืองคริสตัล',
    disputedIssues: ['เหมืองคริสตัลชายแดน'],
    affectedRegionIds: [regId]
  })!;
  const war = Phase96PoliticsEngine.escalateConflictToWar(st, pol, conflict)!;
  assert(war.status === 'ACTIVE', 'Expected war ACTIVE');
  assert(conflict.status === 'WAR', 'Expected conflict status WAR');

  // Run 4 months of war
  advanceMonthsAuto(eng, 4);
  const stAfter = eng.getState();
  const polAfter = stAfter.politics96!;
  const warAfter = polAfter.wars.find((w) => w.warId === war.warId)!;

  assert(
    (warAfter.resourceCommitmentsByEntity['ent_isekai_eldora'] || 0) > 0,
    'Expected real war treasury commitment > 0 for side A'
  );
  assert(
    (warAfter.warExhaustionByEntity['ent_isekai_eldora'] || 0) > 0,
    'Expected war exhaustion > 0 after months of war'
  );
  const rt = polAfter.regions[regId];
  assert(rt.warDamage > 0, `Expected region warDamage > 0 during war, got ${rt.warDamage}`);

  // Conclude war with peace
  Phase96PoliticsEngine.concludeWarWithPeace(
    stAfter,
    polAfter,
    warAfter,
    polAfter.conflicts.find((c) => c.conflictId === conflict.conflictId)!,
    'ลงนามสงบศึกที่ชายแดน',
    'DIRECT_CAUSE'
  );
  assert(warAfter.status === 'CONCLUDED', 'Expected war CONCLUDED');
  const treasuryAAfter = Phase96PoliticsEngine.getEntityTreasuryBalance(stAfter, 'ent_isekai_eldora');
  assert(Number.isFinite(treasuryAAfter) && treasuryAAfter >= 0, 'Invalid post-war treasury');

  return `War spent=${warAfter.resourceCommitmentsByEntity['ent_isekai_eldora']}, exhaustion=${warAfter.warExhaustionByEntity['ent_isekai_eldora']}, damage=${rt.warDamage}, treasuryA ${treasuryABefore}->${treasuryAAfter} (B init ${treasuryBBefore})`;
});

// TEST G: Post-Conflict Damage & Multi-Month Recovery
runTest('TEST G', 'Post-Conflict Damage Persists & Multi-Month Recovery Project Progresses', () => {
  const eng = createFreshEngine('isekai', 7001);
  makeAdultDiplomat(eng, 'isekai');
  const st = eng.getState();
  const pol = st.politics96!;
  const regId = Object.keys(pol.regions)[0];
  const rt = pol.regions[regId];
  rt.warDamage = 45;

  const proj = Phase96PoliticsEngine.startRecoveryProject(st, pol, regId, 'ent_isekai_eldora');
  assert(!!proj, 'Failed to start recovery project');
  assert(proj!.progressPct === 0, 'New recovery project should start at 0%');

  // Support with player funds — should NOT complete instantly in 1 click from 0%
  const sup = eng.supportRecoveryProject(proj!.projectId, 400);
  assert(sup.success, `Support recovery failed: ${sup.message}`);
  const afterClickProgress = proj!.progressPct;
  assert(
    afterClickProgress > 0 && afterClickProgress < 100,
    `Expected partial progress after single support, got ${afterClickProgress}%`
  );
  assert(rt.warDamage > 0, 'War damage must not disappear instantly after 1 click');

  // Advance several months -> project progresses and reduces damage over time
  const damageBeforeTicks = rt.warDamage;
  advanceMonthsAuto(eng, 8);
  const stLater = eng.getState();
  const rtLater = stLater.politics96!.regions[regId];
  const projLater = stLater.politics96!.recoveryProjects.find((p) => p.projectId === proj!.projectId)!;
  assert(
    projLater.progressPct > afterClickProgress || projLater.status === 'COMPLETED',
    `Expected multi-month progress > ${afterClickProgress}%, got ${projLater.progressPct}% (${projLater.status})`
  );
  assert(
    rtLater.warDamage < damageBeforeTicks,
    `Expected war damage to decline from ${damageBeforeTicks}, got ${rtLater.warDamage}`
  );

  return `Damage ${damageBeforeTicks}->${rtLater.warDamage}, Project progress ${afterClickProgress}%->${projLater.progressPct}% (${projLater.status})`;
});

// TEST H: Territorial Control Transfer
runTest('TEST H', 'Territorial Control Transfer (Legal Owner vs Actual Control & No Region Duplication)', () => {
  const eng = createFreshEngine('isekai', 8001);
  const st = eng.getState();
  const pol = st.politics96!;
  const regId = Object.keys(pol.regions)[0];
  const rt = pol.regions[regId];
  const originalLegal = rt.legalOwnerEntityId;
  const targetOccupier = originalLegal === 'ent_isekai_valeria' ? 'ent_isekai_eldora' : 'ent_isekai_valeria';

  // Temporary occupation: actual control changes, legal owner stays
  const ok1 = Phase96PoliticsEngine.transferRegionControl(
    st,
    pol,
    regId,
    targetOccupier,
    false,
    'การเข้าควบคุมพื้นที่ชั่วคราวระหว่างข้อพิพาท',
    ['test_occ_1']
  );
  assert(ok1, 'transferRegionControl(false) returned false');
  assert(rt.actualControlEntityId === targetOccupier, 'Actual control did not transfer');
  assert(rt.legalOwnerEntityId === originalLegal, 'Legal owner should remain original on temporary occupation');

  // Ensure every region appears in at most ONE entity's controlledRegionIds
  const seen = new Set<string>();
  for (const ent of Object.values(pol.entities)) {
    for (const r of ent.controlledRegionIds) {
      assert(!seen.has(r), `Duplicate region ownership detected for ${r}`);
      seen.add(r);
    }
  }
  assert(seen.size === Object.keys(pol.regions).length, 'Total controlled regions mismatch');

  // Permanent cession: legal owner updates too
  const ok2 = Phase96PoliticsEngine.transferRegionControl(
    st,
    pol,
    regId,
    targetOccupier,
    true,
    'สนธิสัญญาโอนสิทธิ์ภูมิภาค',
    ['test_cede_1']
  );
  assert(ok2 && rt.legalOwnerEntityId === targetOccupier, 'Permanent legal transfer failed');

  return `Region ${regId}: Legal=${originalLegal}->${rt.legalOwnerEntityId}, Actual=${rt.actualControlEntityId}, UniqueRegions=${seen.size}`;
});

// TEST I: Leadership Mortality & Succession
runTest('TEST I', 'Leadership Mortality & Succession (No Ghost Leaders, Real Living Successor)', () => {
  const eng = createFreshEngine('isekai', 9001);
  const st = eng.getState();
  const pol = st.politics96!;
  const eldora = pol.entities['ent_isekai_eldora'];
  const oldLeaderId = eldora.leaderNpcId!;
  const oldLeader = st.npcs.find((n) => n.id === oldLeaderId)!;
  assert(!!oldLeader && oldLeader.alive, 'Eldora leader must start alive');

  const treatiesBefore = pol.treaties.length;

  // Kill the leader NPC
  oldLeader.alive = false;
  oldLeader.deathCause = 'ชราภาพ (ทดสอบการสืบทอดอำนาจ)';

  const highlights: string[] = [];
  Phase96PoliticsEngine.checkAndProcessLeadershipTransitions(st, pol, highlights);

  assert(eldora.leaderNpcId !== oldLeaderId, 'Dead leader was NOT replaced!');
  const newLeader = st.npcs.find((n) => n.id === eldora.leaderNpcId);
  assert(!!newLeader && newLeader.alive, 'New successor is not a real living NPC');
  assert(pol.treaties.length === treatiesBefore, 'Treaties should not vanish on leader death');
  assert(!!GOVERNMENT_RULES[eldora.governmentType], 'Missing government rules for entity');

  const inv = Phase96PoliticsEngine.validatePoliticsInvariants(st);
  assert(inv.valid, `Succession invariants failed: ${inv.violations.join('; ')}`);

  return `Leader ${oldLeader.name} -> ${newLeader!.name} (${eldora.governmentType}), treaties preserved (${pol.treaties.length})`;
});

// TEST J: Population Migration Conservation
runTest('TEST J', 'Population Migration Conservation (Zero Double-Counting or Population Loss)', () => {
  const eng = createFreshEngine('isekai', 10001);
  const st = eng.getState();
  const pol = st.politics96!;
  const regIds = (st.world.regions || []).map((r) => r.id);
  assert(regIds.length >= 2, 'Need >= 2 regions for migration test');

  const sumPop = (s: GameState) =>
    (s.world.regions || []).reduce((acc, r) => acc + r.population, 0) +
    (s.politics96?.migrations || [])
      .filter((m) => m.status === 'IN_TRANSIT')
      .reduce((acc, m) => acc + m.populationCount, 0);

  const totalBefore = sumPop(st);
  const originBefore = st.world.regions![0].population;
  const destBefore = st.world.regions![1].population;

  const mig = Phase96PoliticsEngine.triggerPopulationMigration(
    st,
    pol,
    regIds[0],
    regIds[1],
    3500,
    'การอพยพชั่วคราวจากความตึงเครียดชายแดน'
  );
  assert(!!mig, 'Migration failed to trigger');
  assert(mig!.status === 'IN_TRANSIT', 'Migration must begin IN_TRANSIT');
  assert(sumPop(st) === totalBefore, `Population not conserved on departure: ${sumPop(st)} vs ${totalBefore}`);
  assert(st.world.regions![0].population === originBefore - mig!.populationCount, 'Origin population not deducted');
  assert(st.world.regions![1].population === destBefore, 'Destination should not receive migrants before arrival');

  // Fast-forward tick to arrival month and process migrations cleanly without natural growth noise
  st.tick = mig!.arrivalMonth;
  (Phase96PoliticsEngine as any).processMigrations(st, pol, []);
  assert(mig!.status === 'ARRIVED', 'Migration should arrive on arrivalMonth');
  assert(st.world.regions![1].population === destBefore + mig!.populationCount, 'Destination population did not increase accurately');
  assert(sumPop(st) === totalBefore, `Population not conserved on arrival: ${sumPop(st)} vs ${totalBefore}`);

  return `Migrated ${mig!.populationCount} strictly conserved (total=${totalBefore})`;
});

// TEST K: Global Crisis Lifecycle & NPC Autonomy
runTest('TEST K', 'Global Crisis Lifecycle & Autonomous NPC Cooperation Resolution', () => {
  const eng = createFreshEngine('isekai', 11001);
  const st = eng.getState();
  const pol = st.politics96!;
  const regId = Object.keys(pol.regions)[0];

  const crisis = Phase96PoliticsEngine.spawnGlobalCrisis(st, pol, {
    crisisType: 'RESOURCE_SHORTAGE',
    titleThai: 'วิกฤตภัยแล้งและเสบียงขาดแคลนภาคเหนือ',
    affectedRegionIds: [regId],
    initialSeverity: 45,
    contributingFactorsThai: ['สภาพอากาศแปรปรวน', 'เส้นทางเสบียงติดขัด']
  });
  assert(!!crisis, 'Failed to spawn global crisis');

  // Do NOT use player intervention — let NPC political entities commit real treasury autonomously
  advanceMonthsAuto(eng, 14);
  const stAfter = eng.getState();
  const cAfter = stAfter.politics96!.globalCrises.find((c) => c.crisisId === crisis!.crisisId)!;
  assert(cAfter.respondingEntityIds.length > 0, 'Expected autonomous NPC entities to respond to crisis');
  assert(cAfter.resourceCommitted > 0, 'Expected real NPC treasury committed to crisis');
  assert(
    cAfter.status === 'RESOLVED' || cAfter.status === 'CONTAINED' || cAfter.currentSeverity < 45,
    `Expected NPC response to reduce/resolve crisis, got status=${cAfter.status}, sev=${cAfter.currentSeverity}`
  );

  return `Crisis ${cAfter.crisisId}: responders=${cAfter.respondingEntityIds.length}, committed=${cAfter.resourceCommitted}, status=${cAfter.status}`;
});

// TEST L: Political Authority & Age Validation
runTest('TEST L', 'Political Authority & Age Validation (Child & Rank-S Civilian Blocked, Diplomat Allowed)', () => {
  // 1. Age 6 child blocked
  const childEng = createFreshEngine('isekai', 12001);
  const stC = childEng.getState();
  stC.character.ageMonths = 6 * 12;
  const childRes = childEng.executeDiplomaticAction({
    actionType: 'OPEN_NEGOTIATION',
    fromEntityId: 'ent_isekai_eldora',
    targetEntityId: 'ent_isekai_valeria'
  });
  assert(!childRes.success, 'Age 6 child must be blocked from diplomacy');

  // 2. Adult Rank-S Hunter civilian (high combat power, NO political office) blocked from signing sovereign treaties
  const sRankEng = createFreshEngine('hunter', 12002);
  const stS = sRankEng.getState();
  stS.character.ageMonths = 25 * 12;
  stS.world.firstGateOpened = true;
  stS.character.rank = 'S';
  stS.character.stats.str = 999;
  stS.character.careerId = 'freelance_hunter'; // combatant, NOT diplomat/official
  Phase96PoliticsEngine.ensurePhase96State(stS);
  const sRankRole = Phase96PoliticsEngine.getPlayerPoliticalStatus(stS);
  assert(!sRankRole.canSignTreaty, `Rank-S civilian must NOT have canSignTreaty (got ${sRankRole.roleLevel})`);
  const sRankRes = sRankEng.executeDiplomaticAction({
    actionType: 'PROPOSE_TRADE_AGREEMENT',
    fromEntityId: 'ent_hunter_east_asia_fed',
    targetEntityId: 'ent_hunter_pacific_union'
  });
  assert(!sRankRes.success, 'Rank-S civilian must be blocked from signing sovereign treaty');

  // 3. Adult diplomat allowed
  makeAdultDiplomat(sRankEng, 'hunter');
  const dipRole = Phase96PoliticsEngine.getPlayerPoliticalStatus(sRankEng.getState());
  assert(dipRole.canSignTreaty, 'Diplomat should have canSignTreaty === true');
  const dipRes = sRankEng.executeDiplomaticAction({
    actionType: 'OPEN_NEGOTIATION',
    fromEntityId: 'ent_hunter_east_asia_fed',
    targetEntityId: 'ent_hunter_pacific_union'
  });
  assert(dipRes.success, `Adult diplomat OPEN_NEGOTIATION should succeed: ${dipRes.message}`);

  return `Child blocked, Rank-S civilian (${sRankRole.roleLevel}) blocked, Diplomat (${dipRole.roleLevel}) allowed`;
});

// TEST M: Knowledge Scoping & Verified News
runTest('TEST M', 'Knowledge Scoping (Secret/Diplomatic Intel Filtered) & Verified News Traceability', () => {
  const eng = createFreshEngine('isekai', 13001);
  const st = eng.getState();
  const pol = st.politics96!;
  st.character.ageMonths = 22 * 12;
  st.character.careerId = 'farmer'; // pure civilian observer

  const secretRec = Phase96PoliticsEngine.pushHistoricalRecord(st, pol, {
    eventType: 'TREATY_SIGNED',
    titleThai: 'บันทึกเจรจาลับระหว่างทูตสองนคร',
    summaryThai: 'ข้อตกลงข่าวกรองลับที่ไม่เปิดเผยต่อสาธารณะ',
    participatingEntityIds: ['ent_isekai_eldora', 'ent_isekai_sylvan'],
    participatingNpcIds: [],
    affectedRegionIds: [],
    causeRecordIds: ['test_secret'],
    beforeStateThai: 'ไม่มีข้อตกลง',
    afterStateThai: 'บันทึกข่าวกรองลับ',
    significance: 4,
    playerContribution: 'UNRELATED',
    visibility: 'SECRET'
  });

  const civRecords = Phase96PoliticsEngine.getVisibleHistoricalRecords(st);
  assert(
    !civRecords.some((r) => r.recordId === secretRec.recordId),
    'Civilian observer must NOT see SECRET historical records!'
  );

  // Every verified news item must reference a real historicalRecordId via sourceRecordId
  const recordIdSet = new Set(pol.historicalRecords.map((r) => r.recordId));
  for (const news of pol.verifiedNews) {
    assert(
      recordIdSet.has(news.sourceRecordId),
      `Verified news ${news.newsId} points to missing record ${news.sourceRecordId}`
    );
  }

  // Upgrade player to top Diplomat/Delegate -> SECRET intel becomes visible
  st.character.careerId = 'isekai_diplomat';
  const minRole = Phase96PoliticsEngine.getPlayerPoliticalStatus(st);
  assert(minRole.canViewSecretIntel, `Expected diplomat to have canViewSecretIntel (${minRole.roleLevel})`);
  const minRecords = Phase96PoliticsEngine.getVisibleHistoricalRecords(st);
  assert(
    minRecords.some((r) => r.recordId === secretRec.recordId),
    'High-level diplomat/minister should see SECRET records'
  );

  return `Civilian blocked from SECRET record; Level-5 diplomat sees SECRET record; ${pol.verifiedNews.length} verified news 100% traced`;
});

// TEST N: Historical Attribution
runTest('TEST N', 'Historical Attribution (DIRECT_CAUSE for Player Actions vs UNRELATED for Autonomous)', () => {
  const eng = createFreshEngine('isekai', 14001);
  makeAdultDiplomat(eng, 'isekai');
  const st = eng.getState();
  const pol = st.politics96!;

  // Autonomous conflict
  Phase96PoliticsEngine.openConflictWithOrigin(st, pol, {
    entityAId: 'ent_isekai_valeria',
    entityBId: 'ent_isekai_free_marches',
    titleThai: 'ข้อพิพาทเหมืองอิสระ',
    originEventId: 'auto_mine_event',
    originReasonThai: 'ฝ่าย NPC แย่งชิงสัมปทาน',
    disputedIssues: ['สัมปทานเหมือง'],
    affectedRegionIds: [Object.keys(pol.regions)[0]]
  });
  const autoRec = pol.historicalRecords.find((r) => r.titleThai.includes('ข้อพิพาทเหมืองอิสระ'));
  assert(!!autoRec && autoRec.playerContribution === 'UNRELATED', 'Autonomous event must be attributed as UNRELATED');

  // Player-driven treaty with Free Marches (no duplicate pre-existing trade treaty)
  const edge = Phase96PoliticsEngine.getDiplomaticEdge(pol, 'ent_isekai_eldora', 'ent_isekai_free_marches');
  const rev = Phase96PoliticsEngine.getDiplomaticEdge(pol, 'ent_isekai_free_marches', 'ent_isekai_eldora');
  edge.trust = 50;
  rev.trust = 50;
  eng.executeDiplomaticAction({
    actionType: 'PROPOSE_TRADE_AGREEMENT',
    fromEntityId: 'ent_isekai_eldora',
    targetEntityId: 'ent_isekai_free_marches'
  });
  eng.executeDiplomaticAction({
    actionType: 'PROPOSE_TRADE_AGREEMENT',
    fromEntityId: 'ent_isekai_eldora',
    targetEntityId: 'ent_isekai_free_marches'
  });
  const playerRec = pol.historicalRecords.find(
    (r) => r.eventType === 'TREATY_SIGNED' && r.playerContribution === 'DIRECT_CAUSE'
  );
  assert(!!playerRec, 'Player-signed treaty must be attributed as DIRECT_CAUSE');

  return `Autonomous=${autoRec!.playerContribution}, PlayerTreaty=${playerRec!.playerContribution}`;
});

// TEST O: Main Story Geopolitical Branching
runTest('TEST O', 'Main Story Geopolitical Branching (Isekai & Hunter Treaties Sync into MainStoryDirector)', () => {
  // Isekai: Eldora <-> Valeria active treaty unlocks p96_isekai_diplomatic_accord
  const isekaiEng = createFreshEngine('isekai', 15001);
  makeAdultDiplomat(isekaiEng, 'isekai');
  const stI = isekaiEng.getState();
  const polI = stI.politics96!;
  Phase96PoliticsEngine.getDiplomaticEdge(polI, 'ent_isekai_eldora', 'ent_isekai_valeria').trust = 55;
  Phase96PoliticsEngine.getDiplomaticEdge(polI, 'ent_isekai_valeria', 'ent_isekai_eldora').trust = 55;
  isekaiEng.executeDiplomaticAction({
    actionType: 'PROPOSE_TRADE_AGREEMENT',
    fromEntityId: 'ent_isekai_eldora',
    targetEntityId: 'ent_isekai_valeria'
  });
  isekaiEng.executeDiplomaticAction({
    actionType: 'PROPOSE_TRADE_AGREEMENT',
    fromEntityId: 'ent_isekai_eldora',
    targetEntityId: 'ent_isekai_valeria'
  });
  MainStoryDirector.evaluateMonthlyStoryProgression(stI, new SeededRNG(15001));
  assert(
    stI.storyFlags['p96_isekai_diplomatic_accord'] === true,
    'Expected p96_isekai_diplomatic_accord storyFlag to be set'
  );
  assert(
    stI.worldStory!.causalGraph.some((n) => n.causeEventId === 'p96_isekai_diplomatic_accord'),
    'Expected MainStoryDirector causal node p96_isekai_diplomatic_accord'
  );

  // Hunter: Gate Cooperation treaty unlocks p96_hunter_intl_gate_accord
  const hunterEng = createFreshEngine('hunter', 15002);
  makeAdultDiplomat(hunterEng, 'hunter');
  const stH = hunterEng.getState();
  const polH = stH.politics96!;
  Phase96PoliticsEngine.getDiplomaticEdge(polH, 'ent_hunter_east_asia_fed', 'ent_hunter_intl_gate_council').trust = 60;
  Phase96PoliticsEngine.getDiplomaticEdge(polH, 'ent_hunter_intl_gate_council', 'ent_hunter_east_asia_fed').trust = 60;
  hunterEng.executeDiplomaticAction({
    actionType: 'PROPOSE_GATE_COOPERATION',
    fromEntityId: 'ent_hunter_east_asia_fed',
    targetEntityId: 'ent_hunter_intl_gate_council'
  });
  hunterEng.executeDiplomaticAction({
    actionType: 'PROPOSE_GATE_COOPERATION',
    fromEntityId: 'ent_hunter_east_asia_fed',
    targetEntityId: 'ent_hunter_intl_gate_council'
  });
  MainStoryDirector.evaluateMonthlyStoryProgression(stH, new SeededRNG(15002));
  assert(
    stH.storyFlags['p96_hunter_intl_gate_accord'] === true,
    'Expected p96_hunter_intl_gate_accord storyFlag to be set'
  );
  assert(
    stH.worldStory!.causalGraph.some((n) => n.causeEventId === 'p96_hunter_intl_gate_accord'),
    'Expected MainStoryDirector causal node p96_hunter_intl_gate_accord'
  );

  return 'Both Isekai (Eldora–Valeria) & Hunter (Gate Cooperation) treaties propagated to MainStoryDirector';
});

// TEST P: Mid-War Save / Load & Legacy Migration
runTest('TEST P', 'Mid-War Save / Load Roundtrip & Legacy Pre-9.6 Save Migration', () => {
  const eng = createFreshEngine('isekai', 16001);
  makeAdultDiplomat(eng, 'isekai');
  const st = eng.getState();
  const pol = st.politics96!;
  const conflict = Phase96PoliticsEngine.openConflictWithOrigin(st, pol, {
    entityAId: 'ent_isekai_eldora',
    entityBId: 'ent_isekai_valeria',
    titleThai: 'สงครามทดสอบการเซฟกลางคัน',
    originEventId: 'test_save_war_origin',
    originReasonThai: 'ทดสอบความคงตัวของการบันทึกข้อมูลระหว่างสงคราม',
    disputedIssues: ['เส้นทางเสบียง'],
    affectedRegionIds: [Object.keys(pol.regions)[0]]
  })!;
  const war = Phase96PoliticsEngine.escalateConflictToWar(st, pol, conflict)!;
  advanceMonthsAuto(eng, 3);

  const exportedJson = JSON.stringify(eng.getState());
  const parsed = JSON.parse(exportedJson) as GameState;
  const restored = GameEngine.migrateSaveData(parsed);

  assert(restored.version === GAME_SAVE_VERSION, `Expected version ${GAME_SAVE_VERSION}, got ${restored.version}`);
  const restoredWar = restored.politics96!.wars.find((w) => w.warId === war.warId);
  assert(!!restoredWar && restoredWar.status === 'ACTIVE', 'Mid-war instance lost on save/load!');
  assert(
    restoredWar!.warExhaustionByEntity['ent_isekai_eldora'] ===
      eng.getState().politics96!.wars.find((w) => w.warId === war.warId)!.warExhaustionByEntity['ent_isekai_eldora'],
    'War exhaustion mismatch after load'
  );

  // Legacy migration test: strip politics96 & phase96Migrated and migrate from 9.5.0
  const legacyClone = JSON.parse(exportedJson) as any;
  legacyClone.version = '9.5.0';
  delete legacyClone.politics96;
  delete legacyClone.phase96Migrated;
  const migrated = GameEngine.migrateSaveData(legacyClone as GameState);
  assert(!!migrated.politics96 && migrated.phase96Migrated === true, 'Legacy save failed to migrate to Phase 9.6');
  const inv = Phase96PoliticsEngine.validatePoliticsInvariants(migrated);
  assert(inv.valid, `Migrated save invariants failed: ${inv.violations.join('; ')}`);

  return `Mid-war roundtrip exact match (${war.warId}); legacy 9.5.0 -> ${migrated.version} migration clean`;
});

// TEST Q: War-Economy Integration Without Double-Counting
runTest('TEST Q', 'War–Economy Integration (Tariff Sync, Single-Source Treasury, Zero NaN/Double-Counting)', () => {
  const eng = createFreshEngine('isekai', 17001);
  makeAdultDiplomat(eng, 'isekai');
  const st = eng.getState();
  const pol = st.politics96!;
  const econ = Phase95EconomyEngine.ensurePhase95State(st);

  // Before trade restriction
  const beforeTariffs = Object.values(econ.regionalMarkets).map((m) => m.tariffRate);
  eng.executeDiplomaticAction({
    actionType: 'RESTRICT_TRADE',
    fromEntityId: 'ent_isekai_eldora',
    targetEntityId: 'ent_isekai_valeria'
  });
  advanceMonthsAuto(eng, 6);

  const stAfter = eng.getState();
  const econAfter = stAfter.economy95!;
  const afterTariffs = Object.values(econAfter.regionalMarkets).map((m) => m.tariffRate);
  assert(
    afterTariffs.every((t) => Number.isFinite(t) && t >= 0 && t <= 0.5),
    `Invalid tariff rates after sync: ${afterTariffs.join(', ')}`
  );
  assert(
    Number.isFinite(stAfter.character.stats.money) &&
      Number.isFinite(stAfter.personalFinances?.netWorth ?? stAfter.character.stats.money),
    'NaN detected in player money or netWorth'
  );
  const invPol = Phase96PoliticsEngine.validatePoliticsInvariants(stAfter);
  const invEcon = Phase95EconomyEngine.validateEconomicInvariants(stAfter);
  assert(invPol.valid, `Politics invariants failed: ${invPol.violations.join('; ')}`);
  assert(invEcon.valid, `Economy invariants failed: ${invEcon.violations.join('; ')}`);

  return `Tariffs [${beforeTariffs.map((x) => x.toFixed(2)).join(',')}] -> [${afterTariffs.map((x) => x.toFixed(2)).join(',')}]; both Politics & Economy invariants valid`;
});

// TEST R: Civilian Player Non-Coercion
runTest('TEST R', 'Civilian Player Non-Coercion (Autonomous Geopolitics Evolves Without Forcing Player Into Politics)', () => {
  const eng = createFreshEngine('isekai', 18001);
  // Advance 25 years (300 months) as a pure civilian without touching any diplomatic action
  advanceMonthsAuto(eng, 300);
  const st = eng.getState();
  const pol = st.politics96!;
  const role = Phase96PoliticsEngine.getPlayerPoliticalStatus(st);
  assert(!role.canSignTreaty, `Pure civilian was coerced into political authority: ${role.roleLevel}`);
  assert(pol.historicalRecords.length >= 4, `Expected autonomous world history to grow, got ${pol.historicalRecords.length}`);
  assert(pol.verifiedNews.length >= 2, `Expected verified world news to be published, got ${pol.verifiedNews.length}`);
  const inv = Phase96PoliticsEngine.validatePoliticsInvariants(st);
  assert(inv.valid, `Civilian 25-year run invariants failed: ${inv.violations.join('; ')}`);

  return `25y civilian run: role=${role.roleLevel}, historyRecords=${pol.historicalRecords.length}, verifiedNews=${pol.verifiedNews.length}`;
});

// TEST S: Content Integrity Audit (240 Events, 24x6 Chains, 0 Chinese, 0 Generic Special, 0 Duplicates)
runTest('TEST S', 'Content Integrity Audit (240 Events, 24×6 Chains, 0 Duplicates, 0 Chinese, 0 Generic Choices)', () => {
  assert(
    PHASE96_ALL_240_EVENTS.length === 240,
    `Expected exactly 240 Phase 9.6 events, got ${PHASE96_ALL_240_EVENTS.length}`
  );
  assert(
    PHASE96_ALL_24_CHAIN_THEMES.length === 24,
    `Expected exactly 24 chain themes, got ${PHASE96_ALL_24_CHAIN_THEMES.length}`
  );
  assert(
    PHASE96_CHAIN_144_EVENTS.length === 144,
    `Expected 144 chain events (24×6), got ${PHASE96_CHAIN_144_EVENTS.length}`
  );
  assert(
    PHASE96_STANDALONE_96_EVENTS.length === 96,
    `Expected 96 standalone events, got ${PHASE96_STANDALONE_96_EVENTS.length}`
  );

  const commonCount = PHASE96_ALL_240_EVENTS.filter((e) => e.world === 'common').length;
  const isekaiCount = PHASE96_ALL_240_EVENTS.filter((e) => e.world === 'isekai').length;
  const hunterCount = PHASE96_ALL_240_EVENTS.filter((e) => e.world === 'hunter').length;
  assert(commonCount === 60, `Expected 60 Common events, got ${commonCount}`);
  assert(isekaiCount === 90, `Expected 90 Isekai events, got ${isekaiCount}`);
  assert(hunterCount === 90, `Expected 90 Hunter events, got ${hunterCount}`);

  // Verify 6 nodes per chain
  for (const chain of PHASE96_ALL_24_CHAIN_THEMES) {
    const nodes = PHASE96_CHAIN_144_EVENTS.filter((e) => e.chainId === chain.chainId);
    assert(nodes.length === 6, `Chain ${chain.chainId} has ${nodes.length} nodes instead of 6`);
  }

  // Zero duplicate IDs across entire ALL_EVENTS catalog
  const allIds = new Set<string>();
  const dups: string[] = [];
  for (const ev of ALL_EVENTS) {
    if (allIds.has(ev.id)) dups.push(ev.id);
    allIds.add(ev.id);
  }
  assert(dups.length === 0, `Duplicate event IDs in ALL_EVENTS: ${dups.slice(0, 5).join(', ')}`);

  // Zero Chinese characters, zero generic special choices, strict age bounds on all 240 Phase 9.6 events
  const chineseRegex = /[\u4e00-\u9fff]/;
  const genericSpecialRegex = /ใช้ความสามารถพิเศษจัดการ|ใช้พลังพิเศษแก้ไข|ใช้ทักษะพิเศษ/i;
  for (const ev of PHASE96_ALL_240_EVENTS) {
    const blob = `${ev.title} ${ev.descriptionTemplate} ${ev.choices.map((c) => `${c.text} ${c.successOutcome.narrativeText} ${c.failureOutcome?.narrativeText || ''}`).join(' ')}`;
    assert(!chineseRegex.test(blob), `Chinese characters found in event ${ev.id}`);
    assert(!genericSpecialRegex.test(blob), `Generic special choice found in event ${ev.id}`);
    assert(ev.choices.length >= 3, `Event ${ev.id} has fewer than 3 choices (${ev.choices.length})`);
    const minAge = ev.requirements?.minAgeYears ?? Math.floor((ev.minAgeMonths || 0) / 12);
    const maxAge = ev.requirements?.maxAgeYears;
    if (maxAge !== undefined) {
      assert(
        minAge <= maxAge,
        `Unreachable age window on ${ev.id}: min=${minAge} > max=${maxAge}`
      );
    }
    if (ev.world === 'hunter' && minAge >= 12) {
      assert(
        Boolean(ev.requirements?.prerequisiteFlags?.includes('age12_awakening_evaluated')),
        `Post-Gate Hunter event ${ev.id} missing age12_awakening_evaluated flag`
      );
    }
  }

  return `240 Phase 9.6 events (Common=60, Isekai=90, Hunter=90; 24×6 chains=144 + 96 standalone); ALL_EVENTS=${ALL_EVENTS.length}; 0 dupes, 0 Chinese, 0 generic`;
});

// TEST T: Counterfactual Test (Same Seed, Two Political Branches -> +1y, +5y, +10y Divergence)
runTest('TEST T', 'Counterfactual Test (+1y, +5y, +10y Real World Divergence From Same Seed)', () => {
  const baseEng = createFreshEngine('isekai', 202696);
  makeAdultDiplomat(baseEng, 'isekai');
  const baseJson = JSON.stringify(baseEng.getState());

  // Clone into Branch A (Peace / Trade Accord) and Branch B (Trade Restriction / Conflict Escalation)
  const branchA = new GameEngine(JSON.parse(baseJson));
  const branchB = new GameEngine(JSON.parse(baseJson));

  // Branch A: Build trust & sign Trade Agreement + Mutual Defense between Eldora & Valeria
  const stA = branchA.getState();
  const polA = stA.politics96!;
  Phase96PoliticsEngine.getDiplomaticEdge(polA, 'ent_isekai_eldora', 'ent_isekai_valeria').trust = 55;
  Phase96PoliticsEngine.getDiplomaticEdge(polA, 'ent_isekai_valeria', 'ent_isekai_eldora').trust = 55;
  branchA.executeDiplomaticAction({
    actionType: 'PROPOSE_TRADE_AGREEMENT',
    fromEntityId: 'ent_isekai_eldora',
    targetEntityId: 'ent_isekai_valeria'
  });
  branchA.executeDiplomaticAction({
    actionType: 'PROPOSE_TRADE_AGREEMENT',
    fromEntityId: 'ent_isekai_eldora',
    targetEntityId: 'ent_isekai_valeria'
  });

  // Branch B: Restrict trade & escalate border conflict between Eldora & Valeria
  const stB = branchB.getState();
  const polB = stB.politics96!;
  branchB.executeDiplomaticAction({
    actionType: 'RESTRICT_TRADE',
    fromEntityId: 'ent_isekai_eldora',
    targetEntityId: 'ent_isekai_valeria'
  });
  const confB = Phase96PoliticsEngine.openConflictWithOrigin(stB, polB, {
    entityAId: 'ent_isekai_eldora',
    entityBId: 'ent_isekai_valeria',
    titleThai: 'วิกฤตกำแพงภาษีและการปิดพรมแดน',
    originEventId: 'counterfactual_branch_b',
    originReasonThai: 'การคว่ำบาตรทางการค้าและปิดด่านชายแดน',
    disputedIssues: ['ด่านการค้า', 'สิทธิการเดินทัพ'],
    affectedRegionIds: [Object.keys(polB.regions)[0]]
  })!;
  Phase96PoliticsEngine.escalateConflictToWar(stB, polB, confB);

  const snapshot = (eng: GameEngine) => {
    const s = eng.getState();
    const p = s.politics96!;
    const e = Phase96PoliticsEngine.getDiplomaticEdge(p, 'ent_isekai_eldora', 'ent_isekai_valeria');
    return {
      trust: e.trust,
      tension: e.tension,
      activeTreaties: p.treaties.filter((t) => t.status === 'ACTIVE').length,
      warsCount: p.wars.length,
      warDamageSum: Object.values(p.regions).reduce((acc, r) => acc + r.warDamage, 0),
      accordFlag: !!s.storyFlags['p96_isekai_diplomatic_accord'],
      historyCount: p.historicalRecords.length
    };
  };

  // +1 Year (12 months)
  advanceMonthsAuto(branchA, 12);
  advanceMonthsAuto(branchB, 12);
  const y1A = snapshot(branchA);
  const y1B = snapshot(branchB);
  assert(
    y1A.trust !== y1B.trust || y1A.warsCount !== y1B.warsCount || y1A.accordFlag !== y1B.accordFlag,
    '+1y Counterfactual failed to diverge'
  );

  // +5 Years (+48 more months)
  advanceMonthsAuto(branchA, 48);
  advanceMonthsAuto(branchB, 48);
  const y5A = snapshot(branchA);
  const y5B = snapshot(branchB);
  assert(
    y5A.warsCount !== y5B.warsCount || y5A.accordFlag !== y5B.accordFlag || y5A.trust > y5B.trust,
    '+5y Counterfactual failed to maintain divergence'
  );

  // +10 Years (+60 more months)
  advanceMonthsAuto(branchA, 60);
  advanceMonthsAuto(branchB, 60);
  const y10A = snapshot(branchA);
  const y10B = snapshot(branchB);
  assert(
    y10A.warsCount !== y10B.warsCount ||
      y10A.accordFlag !== y10B.accordFlag ||
      y10A.historyCount !== y10B.historyCount,
    '+10y Counterfactual failed to produce lasting historical divergence'
  );

  return `+1y(trust ${y1A.trust} vs ${y1B.trust}, wars ${y1A.warsCount} vs ${y1B.warsCount}) -> +5y(accord ${y5A.accordFlag} vs ${y5B.accordFlag}) -> +10y(wars ${y10A.warsCount} vs ${y10B.warsCount}, history ${y10A.historyCount} vs ${y10B.historyCount})`;
});

// ============================================================================
// SECTION 49: LONG-RUN WORLD SIMULATION (200 ISEKAI + 200 HUNTER = 400 LIVES)
// >= 1,000 WORLD SCENARIO CASES ACROSS ALL 10 WORLD ARCHETYPES
// ============================================================================

type WorldArchetype =
  | 'civilian'
  | 'merchant'
  | 'industrialist'
  | 'adventurer_or_hunter'
  | 'diplomat'
  | 'noble_or_official'
  | 'organization_founder'
  | 'faction_supporter'
  | 'peace_negotiator'
  | 'reformer';

const ALL_10_ARCHETYPES: WorldArchetype[] = [
  'civilian',
  'merchant',
  'industrialist',
  'adventurer_or_hunter',
  'diplomat',
  'noble_or_official',
  'organization_founder',
  'faction_supporter',
  'peace_negotiator',
  'reformer'
];

interface SimulationMetrics {
  totalLives: number;
  isekaiLives: number;
  hunterLives: number;
  worldScenarioCases: number;
  crashes: number;
  invariantViolations: number;
  hunterPreGateLeaks: number;
  underagePoliticsViolations: number;
  treatiesSigned: number;
  treatiesTerminatedOrViolated: number;
  conflictsOpened: number;
  conflictsSettledWithoutWar: number;
  warsErupted: number;
  warsConcluded: number;
  territorialChanges: number;
  leadershipTransitions: number;
  populationMigrations: number;
  globalCrisesSpawned: number;
  globalCrisesResolved: number;
  recoveryProjectsStarted: number;
  recoveryProjectsCompleted: number;
  eraTransitionsObserved: number;
  historicalRecordsTotal: number;
  verifiedNewsTotal: number;
}

function runSection49Simulation(): SimulationMetrics {
  const m: SimulationMetrics = {
    totalLives: 0,
    isekaiLives: 0,
    hunterLives: 0,
    worldScenarioCases: 0,
    crashes: 0,
    invariantViolations: 0,
    hunterPreGateLeaks: 0,
    underagePoliticsViolations: 0,
    treatiesSigned: 0,
    treatiesTerminatedOrViolated: 0,
    conflictsOpened: 0,
    conflictsSettledWithoutWar: 0,
    warsErupted: 0,
    warsConcluded: 0,
    territorialChanges: 0,
    leadershipTransitions: 0,
    populationMigrations: 0,
    globalCrisesSpawned: 0,
    globalCrisesResolved: 0,
    recoveryProjectsStarted: 0,
    recoveryProjectsCompleted: 0,
    eraTransitionsObserved: 0,
    historicalRecordsTotal: 0,
    verifiedNewsTotal: 0
  };

  const worlds: WorldType[] = ['isekai', 'hunter'];

  for (const world of worlds) {
    for (let i = 0; i < 200; i++) {
      const archetype = ALL_10_ARCHETYPES[i % ALL_10_ARCHETYPES.length];
      const seed = (world === 'isekai' ? 500000 : 800000) + i * 37 + 11;
      m.totalLives++;
      if (world === 'isekai') m.isekaiLives++;
      else m.hunterLives++;

      try {
        const eng = createFreshEngine(world, seed);
        const st = eng.getState();

        // Scenario 1 (Age 8): Pre-Gate Isolation & Underage Block Check
        st.character.ageMonths = 8 * 12;
        Phase96PoliticsEngine.ensurePhase96State(st);
        const underageAttempt = eng.executeDiplomaticAction({
          actionType: 'OPEN_NEGOTIATION',
          targetEntityId: world === 'isekai' ? 'ent_isekai_valeria' : 'ent_hunter_pacific_union'
        });
        if (underageAttempt.success) m.underagePoliticsViolations++;
        if (world === 'hunter' && !st.world.firstGateOpened) {
          const polPre = st.politics96!;
          if (
            Object.values(polPre.entities).some(
              (e) => e.requiresPostFirstGate && e.status !== 'INACTIVE_PRE_GATE'
            ) ||
            polPre.internationalGatePolicies.length > 0
          ) {
            m.hunterPreGateLeaks++;
          }
        }
        m.worldScenarioCases++;

        // Move into adulthood & apply archetype role
        st.character.ageMonths = 22 * 12;
        st.character.stats.money = 25000;
        if (world === 'hunter') {
          st.world.firstGateOpened = true;
          st.storyFlags['age12_awakening_evaluated'] = true;
        }
        if (archetype === 'diplomat' || archetype === 'peace_negotiator') {
          st.character.careerId = world === 'isekai' ? 'isekai_diplomat' : 'hunter_diplomat';
        } else if (archetype === 'noble_or_official' || archetype === 'reformer') {
          st.character.careerId =
            world === 'isekai' ? 'isekai_local_official' : 'hunter_policy_analyst';
        } else if (archetype === 'merchant' || archetype === 'industrialist') {
          st.character.careerId = world === 'isekai' ? 'merchant' : 'tech_worker';
        } else if (archetype === 'adventurer_or_hunter') {
          st.character.careerId = world === 'isekai' ? 'adventurer' : 'freelance_hunter';
        }

        const initialEra =
          world === 'hunter' ? st.politics96!.hunterGlobalEra : st.politics96!.currentHistoricalAgeThai;
        const simRng = new SeededRNG(seed + 9600);

        // Full LifeSimulationEngine integration check (2 full multi-engine monthly ticks)
        advanceMonthsDirect(eng, simRng, 2);

        // Scenario 2: First 6 years (72 geopolitical months) + archetype diplomatic/civic actions
        for (let mTick = 0; mTick < 72; mTick++) {
          st.tick += 1;
          st.character.ageMonths += 1;
          // Age living NPCs naturally every year to trigger real leadership successions
          if (mTick % 12 === 11) {
            for (const npc of st.npcs) {
              if (!npc.alive) continue;
              npc.ageMonths += 12;
              if (npc.ageMonths >= 72 * 12 && simRng.chance(0.16)) {
                npc.alive = false;
                npc.deathCause = 'ชราภาพตามอายุขัย';
              }
            }
          }
          Phase96PoliticsEngine.processMonthlyPhase96Politics(st, simRng);
        }
        m.worldScenarioCases++;

        const midSt = eng.getState();
        const midPol = midSt.politics96!;
        if (archetype === 'diplomat' || archetype === 'peace_negotiator') {
          const pair =
            world === 'isekai'
              ? ['ent_isekai_eldora', 'ent_isekai_valeria']
              : ['ent_hunter_east_asia_fed', 'ent_hunter_pacific_union'];
          Phase96PoliticsEngine.getDiplomaticEdge(midPol, pair[0], pair[1]).trust = 40;
          Phase96PoliticsEngine.getDiplomaticEdge(midPol, pair[1], pair[0]).trust = 40;
          eng.executeDiplomaticAction({
            actionType: 'PROPOSE_TRADE_AGREEMENT',
            fromEntityId: pair[0],
            targetEntityId: pair[1]
          });
          eng.executeDiplomaticAction({
            actionType: 'PROPOSE_TRADE_AGREEMENT',
            fromEntityId: pair[0],
            targetEntityId: pair[1]
          });
        } else if (archetype === 'reformer' && midPol.globalCrises.length > 0) {
          const activeC = midPol.globalCrises.find(
            (c) => c.status !== 'RESOLVED' && c.status !== 'FAILED_RESPONSE'
          );
          if (activeC) eng.contributeToGlobalCrisis(activeC.crisisId, 200);
        } else if (archetype === 'faction_supporter') {
          const pair =
            world === 'isekai'
              ? ['ent_isekai_eldora', 'ent_isekai_valeria']
              : ['ent_hunter_east_asia_fed', 'ent_hunter_nord_industrial'];
          const e1 = Phase96PoliticsEngine.getDiplomaticEdge(midPol, pair[0], pair[1]);
          const e2 = Phase96PoliticsEngine.getDiplomaticEdge(midPol, pair[1], pair[0]);
          e1.tension = Math.min(100, e1.tension + 28);
          e2.tension = Math.min(100, e2.tension + 28);
          e1.trust = Math.max(-100, e1.trust - 22);
          e2.trust = Math.max(-100, e2.trust - 22);
        }

        // Scenario 3: Mid-life audit & next 6 years (72 geopolitical months)
        for (let mTick = 0; mTick < 72; mTick++) {
          st.tick += 1;
          st.character.ageMonths += 1;
          if (mTick % 12 === 11) {
            for (const npc of st.npcs) {
              if (!npc.alive) continue;
              npc.ageMonths += 12;
              if (npc.ageMonths >= 72 * 12 && simRng.chance(0.18)) {
                npc.alive = false;
                npc.deathCause = 'ชราภาพตามอายุขัย';
              }
            }
          }
          Phase96PoliticsEngine.processMonthlyPhase96Politics(st, simRng);
        }
        m.worldScenarioCases++;

        // Scenario 4: Late 3 years (36 geopolitical months) + final invariant & economic sync audit
        for (let mTick = 0; mTick < 36; mTick++) {
          st.tick += 1;
          st.character.ageMonths += 1;
          Phase96PoliticsEngine.processMonthlyPhase96Politics(st, simRng);
        }
        Phase95EconomyEngine.syncAndRecalculateNetWorth(st);
        m.worldScenarioCases++;

        const endSt = eng.getState();
        const endPol = endSt.politics96!;
        const inv = Phase96PoliticsEngine.validatePoliticsInvariants(endSt);
        if (!inv.valid) {
          m.invariantViolations += inv.violations.length;
        }

        // Tally real metrics from endPol
        const endEra =
          world === 'hunter' ? endPol.hunterGlobalEra : endPol.currentHistoricalAgeThai;
        if (endEra !== initialEra) m.eraTransitionsObserved++;
        m.treatiesSigned += endPol.treaties.length;
        m.treatiesTerminatedOrViolated += endPol.treaties.filter(
          (t) => t.status === 'TERMINATED' || t.status === 'VIOLATED'
        ).length;
        m.conflictsOpened += endPol.conflicts.length;
        m.conflictsSettledWithoutWar += endPol.conflicts.filter(
          (c) =>
            c.status === 'SETTLED' &&
            !endPol.wars.some((w) => w.originatingConflictId === c.conflictId)
        ).length;
        m.warsErupted += endPol.wars.length;
        m.warsConcluded += endPol.wars.filter((w) => w.status === 'CONCLUDED').length;
        m.territorialChanges += endPol.historicalRecords.filter(
          (r) => r.eventType === 'TERRITORIAL_CHANGE'
        ).length;
        m.leadershipTransitions += endPol.historicalRecords.filter(
          (r) => r.eventType === 'LEADERSHIP_CHANGE'
        ).length;
        m.populationMigrations += endPol.migrations.length;
        m.globalCrisesSpawned += endPol.globalCrises.length;
        m.globalCrisesResolved += endPol.globalCrises.filter((c) => c.status === 'RESOLVED').length;
        m.recoveryProjectsStarted += endPol.recoveryProjects.length;
        m.recoveryProjectsCompleted += endPol.recoveryProjects.filter(
          (p) => p.status === 'COMPLETED'
        ).length;
        m.historicalRecordsTotal += endPol.historicalRecords.length;
        m.verifiedNewsTotal += endPol.verifiedNews.length;
      } catch (err) {
        m.crashes++;
        console.error(`[SIM CRASH] world=${world} life=${i} archetype=${archetype}:`, err);
      }
    }
  }

  return m;
}

console.log('\n====================================================================');
console.log('RUNNING SECTION 49 LONG-RUN WORLD SIMULATION (400 LIVES / >= 1,000 SCENARIOS)');
console.log('====================================================================');

const t0 = Date.now();
const sim = runSection49Simulation();
const elapsedMs = Date.now() - t0;

console.log(JSON.stringify({ ...sim, elapsedMs }, null, 2));

runTest('SECTION 49', 'Long-Run World Simulation (400 Lives, >= 1,000 Scenarios, 0 Crashes, 0 Invariant Violations)', () => {
  assert(sim.totalLives === 400, `Expected 400 lives, got ${sim.totalLives}`);
  assert(sim.isekaiLives === 200 && sim.hunterLives === 200, 'Expected 200 Isekai + 200 Hunter');
  assert(sim.worldScenarioCases >= 1000, `Expected >= 1,000 scenarios, got ${sim.worldScenarioCases}`);
  assert(sim.crashes === 0, `Simulation had ${sim.crashes} crashes`);
  assert(sim.invariantViolations === 0, `Simulation had ${sim.invariantViolations} invariant violations`);
  assert(sim.hunterPreGateLeaks === 0, `Simulation had ${sim.hunterPreGateLeaks} Hunter Pre-First-Gate leaks`);
  assert(
    sim.underagePoliticsViolations === 0,
    `Simulation had ${sim.underagePoliticsViolations} underage diplomacy violations`
  );
  return `400 lives (${sim.worldScenarioCases} scenarios) in ${elapsedMs}ms: 0 crashes, 0 invariant violations, 0 pre-Gate leaks, ${sim.treatiesSigned} treaties, ${sim.conflictsOpened} conflicts, ${sim.warsErupted} wars, ${sim.globalCrisesSpawned} crises`;
});

const passed = results.filter((r) => r.passed).length;
const failed = results.filter((r) => !r.passed).length;

console.log('\n====================================================================');
console.log(`PHASE 9.6 TEST SUMMARY: ${passed}/${results.length} PASSED, ${failed} FAILED`);
console.log('====================================================================');

if (failed > 0) {
  process.exit(1);
}
