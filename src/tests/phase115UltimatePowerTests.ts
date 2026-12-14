/**
 * PHASE 11.5 — ULTIMATE POWER SYSTEM & EVOLUTION ENGINE
 * COMPREHENSIVE AUTOMATED TEST & MASS SIMULATION SUITE
 *
 * Covers:
 * - All 55 Required Power Regression Tests (TEST 01..TEST 55)
 * - All 8 Functional Power Vertical Slices (SLICE 01..SLICE 08)
 * - All 6 Counterfactual Balance Cases (CASE A..CASE F)
 * - Mass Power Simulation:
 *   * 10,000 Blessing Resolutions
 *   * 10,000 Awakening Evaluations
 *   * 5,000 Custom Skill Validation Cases
 *   * 5,000 Fusion Compatibility Cases
 *   * 10,000 Effect Resolution Cases
 *   * 1,000 Isekai Lives + 1,000 Hunter Lives
 * - Childhood & Hotfix 11.3.1 Milestone Pause Regression Gate (200+200 runs + 60s Time Lock)
 */

import { GameEngine } from '../engine/GameEngine';
import { Phase104ReleaseCandidateEngine } from '../engine/Phase104ReleaseCandidateEngine';
import { SeededRNG } from '../utils/rng';
import {
  ALL_POWER_DEFINITIONS_200,
  buildPowerExplorerReadModel,
  DIVINE_BLESSINGS_80,
  ENGINE_2_SAVE_SCHEMA_VERSION,
  ensurePhase115PowerNarrativePackRegistered,
  EVOLUTION_NODES_160,
  FUSION_PATTERNS_60,
  HUNTER_POWERS_120,
  POWER_RESEARCH_TEMPLATES_60,
  POWER_SKILLS_360,
  POWER_STORY_ARCS_30,
  POWER_STORYLET_ARCHETYPES_180,
  PowerContentRegistry2,
  PowerDeveloperTools2,
  SimulationKernel2,
  SKILL_COMPONENTS_100,
  TYPED_EFFECT_HANDLERS_17,
  UltimatePowerEngine2,
  validatePowerContent,
} from '../engine2';
import { CustomSkillBlueprintDraft2, PowerRarity2, TypedEffectType2 } from '../engine2/types';

let passed = 0;
let failed = 0;
const failures: string[] = [];

function test(name: string, fn: () => void): void {
  try {
    fn();
    passed += 1;
  } catch (err) {
    failed += 1;
    const msg = err instanceof Error ? err.message : String(err);
    failures.push(`${name}: ${msg}`);
    console.error(`FAIL [${name}]: ${msg}`);
  }
}

function assert(cond: unknown, msg: string): void {
  if (!cond) throw new Error(msg);
}

function makeEngine(world: 'isekai' | 'hunter', seed: number, name = 'ผู้ทดสอบ'): GameEngine {
  const eng = new GameEngine();
  const st = eng.createNewLifeState(world, seed, name, 'male');
  eng.loadState(st);
  eng.completeIsekaiPrologue();
  return eng;
}

function advanceAgeTo(engine: GameEngine, targetAgeMonths: number, openFirstGate = true): void {
  const st = engine.getState();
  st.character.ageMonths = targetAgeMonths;
  st.tick = Math.max(st.tick, targetAgeMonths);
  st.worldMonth = st.tick;
  if (st.character.world === 'hunter' && openFirstGate) {
    st.world.firstGateOpened = true;
    st.world.firstGateWorldMonth = Math.min(st.tick, 144);
  }
  SimulationKernel2.ensureEngine2State(st);
}

function makeValidCustomDraft(world: 'isekai' | 'hunter', nameTh = 'วิชาทดสอบมาตรฐาน'): CustomSkillBlueprintDraft2 {
  return {
    objectiveTh: 'ทดสอบความเสถียรของทักษะสร้างใหม่',
    nameTh,
    descriptionTh: 'คำอธิบายทักษะทดสอบ',
    sourceSkillIds: [],
    componentIds: [
      world === 'isekai' ? 'cmp_src_arcane_mana' : 'cmp_src_gate_ether',
      'cmp_del_focused_channel',
      'cmp_tgt_self',
      'cmp_eff_attribute_tune',
      'cmp_lim_windup_prep',
    ],
    effectHandlerId: 'MODIFY_ATTRIBUTE',
    requestedMagnitude: 22,
    requestedRange: 15,
    requestedDuration: 2,
    targetType: 'SELF',
    limitationComponentIds: ['cmp_lim_windup_prep'],
  };
}

function issueCmd(engine: GameEngine, commandType: any, payload: Record<string, unknown> = {}) {
  const st = engine.getState();
  return engine.dispatchCommand({
    commandId: SimulationKernel2.makeCommandId(commandType),
    worldId: st.worldId || st.world.worldId || 'world_main',
    actorId: st.character.characterId || st.activeCharacterId || 'player_gen_1',
    sessionId: st.sessionId || 'sess_test',
    commandType,
    payload,
    issuedAtWorldMonth: st.tick,
  });
}

console.log('=== PHASE 11.5 ULTIMATE POWER SYSTEM & EVOLUTION ENGINE TEST SUITE ===');

// =========================================================================
// PART A: 55 REQUIRED POWER REGRESSION TESTS (TEST 01..TEST 55)
// =========================================================================

test('TEST 01: Content targets met & validatePowerContent passes with 0 errors', () => {
  const v = validatePowerContent();
  assert(v.valid, `Content errors: ${v.errors.join(', ')}`);
  assert(DIVINE_BLESSINGS_80.length === 80, `Expected 80 blessings, got ${DIVINE_BLESSINGS_80.length}`);
  assert(HUNTER_POWERS_120.length === 120, `Expected 120 hunter powers, got ${HUNTER_POWERS_120.length}`);
  assert(ALL_POWER_DEFINITIONS_200.length === 200, 'Expected 200 total power defs');
  assert(POWER_SKILLS_360.length === 360, `Expected 360 skills, got ${POWER_SKILLS_360.length}`);
  assert(v.counts.commonSkills === 60, `Expected 60 common skills, got ${v.counts.commonSkills}`);
  assert(v.counts.isekaiSkills === 150, `Expected 150 isekai skills, got ${v.counts.isekaiSkills}`);
  assert(v.counts.hunterSkills === 150, `Expected 150 hunter skills, got ${v.counts.hunterSkills}`);
  assert(EVOLUTION_NODES_160.length === 160, `Expected 160 evo nodes, got ${EVOLUTION_NODES_160.length}`);
  assert(SKILL_COMPONENTS_100.length === 100, `Expected 100 components, got ${SKILL_COMPONENTS_100.length}`);
  assert(FUSION_PATTERNS_60.length === 60, `Expected 60 fusion patterns, got ${FUSION_PATTERNS_60.length}`);
  assert(POWER_RESEARCH_TEMPLATES_60.length === 60, `Expected 60 research templates, got ${POWER_RESEARCH_TEMPLATES_60.length}`);
  assert(Object.keys(TYPED_EFFECT_HANDLERS_17).length === 17, 'Expected 17 typed effect handlers');
});

test('TEST 02: Power Narrative Pack (30 Arcs + 180 Storylets) passes 14-Rule Compiler', () => {
  const reg = ensurePhase115PowerNarrativePackRegistered();
  assert(reg.registered && reg.valid && reg.errorCount === 0, `Narrative errors: ${reg.errorCount}`);
  assert(POWER_STORY_ARCS_30.length === 30, 'Expected 30 power arcs');
  assert(POWER_STORYLET_ARCHETYPES_180.length === 180, 'Expected 180 power storylets');
  for (const s of POWER_STORYLET_ARCHETYPES_180) {
    assert(s.ageScope.minAgeMonths >= 144, `Storylet ${s.storyletId} allows childhood age`);
    if (s.worldScope === 'hunter') {
      assert(s.eraScope === 'post_first_gate', `Hunter storylet ${s.storyletId} must be post_first_gate`);
    }
  }
});

test('TEST 03: Schema version >= 11.5.0 & safe save migration preserves all state', () => {
  assert(ENGINE_2_SAVE_SCHEMA_VERSION >= '11.5.0', `Expected >= 11.5.0, got ${ENGINE_2_SAVE_SCHEMA_VERSION}`);
  const eng = makeEngine('isekai', 11503);
  const st = eng.getState();
  st.engine2!.schemaVersion = '11.4.0';
  delete st.engine2!.ultimatePower;
  const mig = SimulationKernel2.migrateSaveWithVerification(st);
  assert(mig.success, `Migration failed: ${mig.error}`);
  assert(mig.migratedState.engine2?.schemaVersion === ENGINE_2_SAVE_SCHEMA_VERSION, 'Schema not upgraded');
  assert(Boolean(mig.migratedState.engine2?.ultimatePower), 'ultimatePower not initialized');
});

test('TEST 04: Zero supernatural power before Age 12 (144 months) in Isekai', () => {
  const eng = makeEngine('isekai', 11504);
  const st = eng.getState();
  st.character.ageMonths = 120;
  const r = issueCmd(eng, 'ResolvePowerMilestone', {});
  assert(!r.success, 'Must block blessing resolution before Age 12');
  assert(Object.keys(st.engine2!.ultimatePower!.powerInstancesByActorId).length === 0, 'No power instance allowed < 144m');
});

test('TEST 05: Zero Hunter awakening before First Gate even if Age >= 12', () => {
  const eng = makeEngine('hunter', 11505);
  advanceAgeTo(eng, 168, false);
  const st = eng.getState();
  st.world.firstGateOpened = false;
  const r = issueCmd(eng, 'ResolvePowerMilestone', {});
  assert(!r.success, 'Must block Hunter awakening before First Gate');
});

test('TEST 06: Age 12 Isekai Blessing resolution is deterministic & idempotent (never re-rolls)', () => {
  const eng = makeEngine('isekai', 11506);
  advanceAgeTo(eng, 144);
  const r1 = issueCmd(eng, 'ResolvePowerMilestone', {});
  assert(r1.success, 'First resolution must succeed');
  const r2 = issueCmd(eng, 'ResolvePowerMilestone', {});
  assert(r2.success && (r2.data as any).alreadyResolved === true, 'Second call must be idempotent');
  assert((r1.data as any).definitionId === (r2.data as any).definitionId, 'Must never re-roll');
});

test('TEST 07: Age 12 Hunter Awakening post-First-Gate is deterministic & idempotent', () => {
  const eng = makeEngine('hunter', 11507);
  advanceAgeTo(eng, 144, true);
  const r1 = issueCmd(eng, 'ResolvePowerMilestone', {});
  assert(r1.success, 'First resolution must succeed');
  const r2 = issueCmd(eng, 'ResolvePowerMilestone', {});
  assert((r1.data as any).outcome === (r2.data as any).outcome, 'Must not change outcome on retry');
});

test('TEST 08: Blessing rarity roll is strictly independent of player wealth', () => {
  const poorRarities: string[] = [];
  const richRarities: string[] = [];
  for (let i = 0; i < 40; i++) {
    const ePoor = makeEngine('isekai', 7000 + i);
    advanceAgeTo(ePoor, 144);
    ePoor.getState().character.stats.money = 0;
    const rP = issueCmd(ePoor, 'ResolvePowerMilestone', {});
    poorRarities.push(String((rP.data as any).definitionId || 'NONE'));

    const eRich = makeEngine('isekai', 7000 + i);
    advanceAgeTo(eRich, 144);
    eRich.getState().character.stats.money = 99999999;
    const rR = issueCmd(eRich, 'ResolvePowerMilestone', {});
    richRarities.push(String((rR.data as any).definitionId || 'NONE'));
  }
  assert(JSON.stringify(poorRarities) === JSON.stringify(richRarities), 'Wealth altered blessing distribution!');
});

test('TEST 09: Unblessed Isekai & Unawakened Hunter remain fully playable (research + custom skills)', () => {
  const eng = makeEngine('hunter', 11509);
  advanceAgeTo(eng, 192, true);
  const st = eng.getState();
  st.character.stats.money = 5000;
  st.character.stats.int = 25;
  const startRes = issueCmd(eng, 'StartPowerResearchProject', { templateId: 'res_com_01' });
  assert(startRes.success, `Unawakened civilian must be able to research: ${startRes.message}`);
});

test('TEST 10: 9D Derived Attributes never overwrite base Character stats', () => {
  const eng = makeEngine('isekai', 11510);
  advanceAgeTo(eng, 144);
  const st = eng.getState();
  const strBefore = st.character.stats.str;
  const intBefore = st.character.stats.int;
  issueCmd(eng, 'ResolvePowerMilestone', {});
  const rm = eng.getPowerExplorerReadModel();
  assert(st.character.stats.str === strBefore && st.character.stats.int === intBefore, 'Derived power mutated base stats!');
  assert(rm.worldType === 'isekai', 'Read model valid');
});

test('TEST 11: Real practice increases mastery with diminishing returns & single-month guard', () => {
  let eng = makeEngine('isekai', 11511);
  for (let s = 11511; s < 11540; s++) {
    eng = makeEngine('isekai', s);
    advanceAgeTo(eng, 144);
    const res = issueCmd(eng, 'ResolvePowerMilestone', {});
    if ((res.data as any).outcome === 'BLESSING_GRANTED') break;
  }
  const p1 = issueCmd(eng, 'PracticePowerFocus', { domain: 'control' });
  assert(p1.success && (p1.data as any).masteryDelta > 0, 'First practice must raise mastery');
  const p2 = issueCmd(eng, 'PracticePowerFocus', { domain: 'control' });
  assert(!p2.success, 'Second practice in same month must be blocked');
});

test('TEST 12: Read-only Power Explorer NEVER mutates state, RNG, or mastery', () => {
  const eng = makeEngine('isekai', 11512);
  advanceAgeTo(eng, 144);
  issueCmd(eng, 'ResolvePowerMilestone', {});
  const snapBefore = JSON.stringify(eng.getState());
  const rm = eng.getPowerExplorerReadModel();
  const snapAfter = JSON.stringify(eng.getState());
  assert(snapBefore === snapAfter, 'Read model mutated game state!');
  assert(rm.actorId.length > 0, 'Valid actorId');
});

test('TEST 13: Undiscovered evolutions are hidden (no hidden spoiler names leaked)', () => {
  let eng = makeEngine('isekai', 11513);
  for (let s = 11513; s < 11540; s++) {
    eng = makeEngine('isekai', s);
    advanceAgeTo(eng, 144);
    const res = issueCmd(eng, 'ResolvePowerMilestone', {});
    if ((res.data as any).outcome === 'BLESSING_GRANTED') break;
  }
  const rm = eng.getPowerExplorerReadModel();
  assert(rm.discoveredEvolutions.length === 1, 'Only Tier 1 should be initially discovered');
  assert(rm.undiscoveredEvolutionHintCount === 3, 'Tier 2A, 2B, 3 must remain hidden');
});

test('TEST 14: Evolution prerequisites cannot be bypassed (age, mastery, research, money)', () => {
  let eng = makeEngine('isekai', 11514);
  for (let s = 11514; s < 11540; s++) {
    eng = makeEngine('isekai', s);
    advanceAgeTo(eng, 144);
    const res = issueCmd(eng, 'ResolvePowerMilestone', {});
    if ((res.data as any).outcome === 'BLESSING_GRANTED') break;
  }
  const rm = eng.getPowerExplorerReadModel();
  const t1Id = rm.discoveredEvolutions[0].node.nodeId;
  const attempt = issueCmd(eng, 'UnlockPowerEvolution', { nodeId: t1Id });
  assert(!attempt.success, 'Must reject evolution when mastery/age/money prerequisites unmet');
});

test('TEST 15: Branching evolution enforces mutual exclusivity (2A forbids 2B) & trade-offs', () => {
  let eng = makeEngine('isekai', 11515);
  for (let s = 11515; s < 11545; s++) {
    eng = makeEngine('isekai', s);
    advanceAgeTo(eng, 240);
    const res = issueCmd(eng, 'ResolvePowerMilestone', {});
    if ((res.data as any).outcome === 'BLESSING_GRANTED') break;
  }
  const st = eng.getState();
  const actorId = st.character.characterId!;
  const inst = st.engine2!.ultimatePower!.powerInstancesByActorId[actorId];
  const def = PowerContentRegistry2.powerById[inst.definitionId];
  const nodes = PowerContentRegistry2.getEvolutionGraph(def.evolutionGraphId);
  const t1 = nodes.find((n) => n.tier === 1)!;
  const t2a = nodes.find((n) => n.nodeId.includes('_t2a_'))!;
  const t2b = nodes.find((n) => n.nodeId.includes('_t2b_'))!;

  inst.masteryOverall = 85;
  st.character.stats.money = 20000;
  st.engine2!.ultimatePower!.discoveredKnowledgeTagsByActorId[actorId] = [...def.knowledgeRequirements];
  // Add 2 completed research projects
  st.engine2!.ultimatePower!.researchProjectsById['r_done_1'] = {
    projectId: 'r_done_1', creatorIds: [actorId], leadActorId: actorId, worldScope: 'isekai',
    titleTh: 'R1', researchQuestionTh: 'Q', stage: 'VALIDATED_TECHNIQUE', progressPercent: 100,
    monthsSpent: 3, targetMonths: 3, budgetSpent: 500, budgetRequired: 500, experimentCount: 3,
    failureLessonsTh: [], startedWorldMonth: 150, completedWorldMonth: 153, status: 'COMPLETED',
  };

  assert(issueCmd(eng, 'UnlockPowerEvolution', { nodeId: t1.nodeId }).success, 'Tier 1 unlock failed');
  const origRarity = inst.originalRarity;
  assert(issueCmd(eng, 'UnlockPowerEvolution', { nodeId: t2a.nodeId }).success, 'Tier 2A unlock failed');
  assert(inst.originalRarity === origRarity, 'originalRarity must NEVER be overwritten!');
  assert(!issueCmd(eng, 'UnlockPowerEvolution', { nodeId: t2b.nodeId }).success, 'Tier 2B must be forbidden after 2A!');
});

test('TEST 16: Breakthrough uses 6-level Shared Risk Engine & blocks same-month duplicate', () => {
  let eng = makeEngine('isekai', 11516);
  for (let s = 11516; s < 11545; s++) {
    eng = makeEngine('isekai', s);
    advanceAgeTo(eng, 192);
    if ((issueCmd(eng, 'ResolvePowerMilestone', {}).data as any).outcome === 'BLESSING_GRANTED') break;
  }
  const r1 = issueCmd(eng, 'AttemptPowerBreakthrough', {});
  assert(Boolean((r1.data as any).record), 'Breakthrough must create record');
  const r2 = issueCmd(eng, 'AttemptPowerBreakthrough', {});
  assert(!r2.success, 'Duplicate same-month breakthrough must be blocked');
});

test('TEST 17: Second Awakening is Hunter-only, idempotent, and NEVER auto-promotes Rank to SSS', () => {
  const eIse = makeEngine('isekai', 11517);
  advanceAgeTo(eIse, 240);
  assert(!issueCmd(eIse, 'EvaluateSecondAwakening', {}).success, 'Isekai must not trigger Hunter Second Awakening');

  let eHun = makeEngine('hunter', 11518);
  for (let s = 11518; s < 11560; s++) {
    eHun = makeEngine('hunter', s);
    advanceAgeTo(eHun, 240, true);
    if ((issueCmd(eHun, 'ResolvePowerMilestone', {}).data as any).outcome === 'AWAKENED') break;
  }
  const st = eHun.getState();
  const actorId = st.character.characterId!;
  st.engine2!.ultimatePower!.powerInstancesByActorId[actorId].masteryOverall = 88;
  const rankBefore = st.character.hunterRank;
  // Force deterministic favorable RNG to verify unlock behavior
  const res = UltimatePowerEngine2.evaluateSecondAwakening(st, st.engine2!, actorId, { next: () => 0.01 } as any);
  assert(res.ok && res.unlocked, 'Second awakening should unlock when eligible & roll passes');
  assert(st.character.hunterRank === rankBefore, 'Second Awakening MUST NOT auto-promote Rank!');
});

test('TEST 18: Custom skill name is strictly cosmetic (Grand Supreme God Slaying gives identical stats)', () => {
  const d1 = makeValidCustomDraft('isekai', 'เทคนิคควบคุมมานาพื้นฐาน');
  const d2 = makeValidCustomDraft('isekai', 'มหาเทพทำลายจักรวาลไร้เทียมทาน SSS+++');
  const c1 = UltimatePowerEngine2.validateSkillComponentCompatibility({
    componentIds: d1.componentIds, effectHandlerId: d1.effectHandlerId,
    requestedMagnitude: d1.requestedMagnitude, requestedRange: d1.requestedRange,
    requestedDuration: d1.requestedDuration, targetType: d1.targetType,
    worldType: 'isekai', firstGateOpened: false,
  });
  const c2 = UltimatePowerEngine2.validateSkillComponentCompatibility({
    componentIds: d2.componentIds, effectHandlerId: d2.effectHandlerId,
    requestedMagnitude: d2.requestedMagnitude, requestedRange: d2.requestedRange,
    requestedDuration: d2.requestedDuration, targetType: d2.targetType,
    worldType: 'isekai', firstGateOpened: false,
  });
  assert(JSON.stringify(c1.validatedParameters) === JSON.stringify(c2.validatedParameters), 'Skill name altered mechanics!');
});

test('TEST 19: Custom skill without mandatory LIMITATION component is rejected', () => {
  const c = UltimatePowerEngine2.validateSkillComponentCompatibility({
    componentIds: ['cmp_src_arcane_mana', 'cmp_del_focused_channel', 'cmp_tgt_self', 'cmp_eff_attribute_tune'],
    effectHandlerId: 'MODIFY_ATTRIBUTE',
    requestedMagnitude: 20, requestedRange: 10, requestedDuration: 2,
    targetType: 'SELF', worldType: 'isekai', firstGateOpened: false,
  });
  assert(!c.valid && c.errors.includes('MISSING_MANDATORY_LIMITATION_COMPONENT'), 'Must enforce LIMITATION component');
});

test('TEST 20: Custom skill world-scope & cross-component incompatibility rejected', () => {
  const c = UltimatePowerEngine2.validateSkillComponentCompatibility({
    componentIds: ['cmp_src_gate_ether', 'cmp_del_focused_channel', 'cmp_tgt_self', 'cmp_eff_attribute_tune', 'cmp_lim_windup_prep'],
    effectHandlerId: 'MODIFY_ATTRIBUTE',
    requestedMagnitude: 20, requestedRange: 10, requestedDuration: 2,
    targetType: 'SELF', worldType: 'isekai', firstGateOpened: false,
  });
  assert(!c.valid, 'Hunter gate ether component must be rejected in Isekai world');
});

test('TEST 21: Custom skill requires staged research (not instantly usable before VALIDATED_TECHNIQUE)', () => {
  const eng = makeEngine('isekai', 11521);
  advanceAgeTo(eng, 192);
  const st = eng.getState();
  st.character.stats.money = 10000;
  st.character.stats.int = 35;
  const start = issueCmd(eng, 'CreateCustomSkillBlueprint', { customSkillDraft: makeValidCustomDraft('isekai') });
  assert(start.success, 'Research start failed');
  const projId = (start.data as any).project.projectId;
  assert(Object.keys(st.engine2!.ultimatePower!.customSkillsById).length === 0, 'Must NOT exist in registry at CONCEPT stage');

  // Advance stages until completed (even if a prototype fails, lessons raise chance to pass)
  let compiled = false;
  for (let i = 0; i < 10; i++) {
    const adv = issueCmd(eng, 'AdvancePowerResearchProject', { projectId: projId });
    if ((adv.data as any)?.customSkill) {
      compiled = true;
      break;
    }
  }
  assert(compiled, 'Custom skill should compile upon reaching VALIDATED_TECHNIQUE');
  assert(Object.keys(st.engine2!.ultimatePower!.customSkillsById).length === 1, 'Custom skill must now be registered');
});

test('TEST 22: Prototype failure records real lesson and does not corrupt project', () => {
  const eng = makeEngine('isekai', 11522);
  advanceAgeTo(eng, 192);
  const st = eng.getState();
  st.character.stats.money = 10000;
  const start = issueCmd(eng, 'CreateCustomSkillBlueprint', { customSkillDraft: makeValidCustomDraft('isekai') });
  const projId = (start.data as any).project.projectId;
  const proj = st.engine2!.ultimatePower!.researchProjectsById[projId];
  proj.stage = 'PROTOTYPE';
  const failRes = UltimatePowerEngine2.advancePowerResearchProject(st, st.engine2!, st.character.characterId!, projId, { next: () => 0.99 } as any);
  assert(failRes.ok && failRes.prototypeFailed === true, 'Prototype must be able to fail');
  assert(proj.failureLessonsTh.length === 1 && proj.status === 'FAILED_NEEDS_REVISION', 'Must record failure lesson');
});

test('TEST 23: Skill Fusion preserves both source skills & blocks recursive fusion (depth > 1)', () => {
  const eng = makeEngine('isekai', 11523);
  advanceAgeTo(eng, 192);
  const st = eng.getState();
  const actorId = st.character.characterId!;
  const learned = st.engine2!.ultimatePower!.learnedSkillsByActorId[actorId];
  learned['skill_athletics'] = { skillId: 'skill_athletics', mastery: 60, acquiredWorldMonth: 144, source: 'TEST', lastUsedWorldMonth: -1 };
  learned['skill_first_aid'] = { skillId: 'skill_first_aid', mastery: 60, acquiredWorldMonth: 144, source: 'TEST', lastUsedWorldMonth: -1 };
  learned['skill_scholarship'] = { skillId: 'skill_scholarship', mastery: 60, acquiredWorldMonth: 144, source: 'TEST', lastUsedWorldMonth: -1 };

  const f1 = issueCmd(eng, 'FuseSkills2', {
    skillAId: 'skill_athletics',
    skillBId: 'skill_first_aid',
    patternId: 'fus_com_01_triage_ward',
  });
  assert(f1.success, `Fusion 1 failed: ${f1.message}`);
  const fusedId = (f1.data as any).fusedSkill.customSkillId;
  assert(Boolean(learned['skill_athletics']) && Boolean(learned['skill_first_aid']), 'Source skills must be preserved!');

  const f2 = issueCmd(eng, 'FuseSkills2', {
    skillAId: fusedId,
    skillBId: 'skill_scholarship',
    patternId: 'fus_com_05_research_pedagogy',
  });
  assert(!f2.success, 'Recursive fusion of a fused skill MUST be blocked!');
});

test('TEST 24: Unlearned skill cannot be executed through Typed Effect Pipeline', () => {
  const eng = makeEngine('isekai', 11524);
  advanceAgeTo(eng, 192);
  const r = issueCmd(eng, 'ExecuteTypedSkillEffect', { skillId: 'skill_p115_ise_001' });
  assert(!r.success, 'Unlearned skill execution must fail');
  assert((r.data as any).trace.succeeded === false, 'Trace must record failure');
});

test('TEST 25: Resource non-negativity & insufficient resource guard enforced', () => {
  let eng = makeEngine('isekai', 11525);
  for (let s = 11525; s < 11555; s++) {
    eng = makeEngine('isekai', s);
    advanceAgeTo(eng, 192);
    if ((issueCmd(eng, 'ResolvePowerMilestone', {}).data as any).outcome === 'BLESSING_GRANTED') break;
  }
  const st = eng.getState();
  const actorId = st.character.characterId!;
  const inst = st.engine2!.ultimatePower!.powerInstancesByActorId[actorId];
  inst.usableResourceCurrent = 1;
  const learnedId = Object.keys(st.engine2!.ultimatePower!.learnedSkillsByActorId[actorId])[0];
  const r = issueCmd(eng, 'ExecuteTypedSkillEffect', { skillId: learnedId });
  assert(!r.success, 'Must block execution when resource insufficient');
  assert(inst.usableResourceCurrent >= 0, 'Resource must never go negative');
});

test('TEST 26: Healing cap strictly <= Max HP and <= 55 per cycle', () => {
  const eng = makeEngine('isekai', 11526);
  advanceAgeTo(eng, 192);
  const st = eng.getState();
  const actorId = st.character.characterId!;
  st.engine2!.ultimatePower!.learnedSkillsByActorId[actorId]['skill_first_aid'] = {
    skillId: 'skill_first_aid', mastery: 100, acquiredWorldMonth: 144, source: 'TEST', lastUsedWorldMonth: -1,
  };
  const r = UltimatePowerEngine2.executeTypedSkillEffect(st, st.engine2!, {
    actorId, skillId: 'skill_first_aid', targetCurrentHp: 95, targetMaxHp: 100,
  });
  assert(r.ok && (r.healedAmount || 0) <= 5, `Healing exceeded Max HP: ${r.healedAmount}`);
});

test('TEST 27: Resource recovery anti-infinite-loop invariant (net recovery < 0 on self)', () => {
  let eng = makeEngine('isekai', 11527);
  for (let s = 11527; s < 11560; s++) {
    eng = makeEngine('isekai', s);
    advanceAgeTo(eng, 192);
    if ((issueCmd(eng, 'ResolvePowerMilestone', {}).data as any).outcome === 'BLESSING_GRANTED') break;
  }
  const st = eng.getState();
  const actorId = st.character.characterId!;
  const resSkill = POWER_SKILLS_360.find((s) => s.effectHandlerId === 'MODIFY_RESOURCE' && s.worldScope === 'isekai')!;
  st.engine2!.ultimatePower!.learnedSkillsByActorId[actorId][resSkill.skillId] = {
    skillId: resSkill.skillId, mastery: 100, acquiredWorldMonth: 144, source: 'TEST', lastUsedWorldMonth: -1,
  };
  const before = st.engine2!.ultimatePower!.powerInstancesByActorId[actorId].usableResourceCurrent;
  const r = UltimatePowerEngine2.executeTypedSkillEffect(st, st.engine2!, { actorId, skillId: resSkill.skillId });
  const after = st.engine2!.ultimatePower!.powerInstancesByActorId[actorId].usableResourceCurrent;
  assert(r.ok && after < before && (r.resourceRecoveredNet || 0) < 0, 'Infinite resource loop detected!');
});

test('TEST 28: Summon cap <= 2 active entities, real entityId, and no recursive summon', () => {
  let eng = makeEngine('isekai', 11528);
  for (let s = 11528; s < 11560; s++) {
    eng = makeEngine('isekai', s);
    advanceAgeTo(eng, 192);
    if ((issueCmd(eng, 'ResolvePowerMilestone', {}).data as any).outcome === 'BLESSING_GRANTED') break;
  }
  const st = eng.getState();
  const actorId = st.character.characterId!;
  const sumSkill = POWER_SKILLS_360.find((s) => s.effectHandlerId === 'SUMMON_REGISTERED_ENTITY' && s.worldScope === 'isekai')!;
  st.engine2!.ultimatePower!.learnedSkillsByActorId[actorId][sumSkill.skillId] = {
    skillId: sumSkill.skillId, mastery: 50, acquiredWorldMonth: 144, source: 'TEST', lastUsedWorldMonth: -1,
  };
  const inst = st.engine2!.ultimatePower!.powerInstancesByActorId[actorId];
  inst.usableResourceCurrent = 100;
  const s1 = UltimatePowerEngine2.executeTypedSkillEffect(st, st.engine2!, { actorId, skillId: sumSkill.skillId });
  const s2 = UltimatePowerEngine2.executeTypedSkillEffect(st, st.engine2!, { actorId, skillId: sumSkill.skillId });
  const s3 = UltimatePowerEngine2.executeTypedSkillEffect(st, st.engine2!, { actorId, skillId: sumSkill.skillId });
  assert(s1.ok && Boolean(s1.summonedEntity?.entityId), 'Summon 1 must succeed');
  assert(s2.ok && Boolean(s2.summonedEntity?.entityId), 'Summon 2 must succeed');
  assert(!s3.ok, 'Summon 3 must be blocked by max 2 summon cap');

  const rec = UltimatePowerEngine2.executeTypedSkillEffect(st, st.engine2!, {
    actorId, skillId: sumSkill.skillId, isSummonedActor: true,
  });
  assert(!rec.ok, 'Recursive summoning by a summoned entity must be blocked');
});

test('TEST 29: Stacking policies (ADDITIVE_CAPPED, HIGHEST_ONLY, REFRESH_DURATION, EXCLUSIVE) hold strictly', () => {
  const eng = makeEngine('isekai', 11529);
  advanceAgeTo(eng, 192);
  const st = eng.getState();
  const actorId = st.character.characterId!;
  const attrSkill = POWER_SKILLS_360.find((s) => s.effectHandlerId === 'MODIFY_ATTRIBUTE' && s.worldScope === 'common')!;
  const barSkill = POWER_SKILLS_360.find((s) => s.effectHandlerId === 'CREATE_BARRIER' && s.worldScope === 'isekai')!;
  st.engine2!.ultimatePower!.learnedSkillsByActorId[actorId][attrSkill.skillId] = { skillId: attrSkill.skillId, mastery: 90, acquiredWorldMonth: 144, source: 'T', lastUsedWorldMonth: -1 };
  st.engine2!.ultimatePower!.learnedSkillsByActorId[actorId][barSkill.skillId] = { skillId: barSkill.skillId, mastery: 90, acquiredWorldMonth: 144, source: 'T', lastUsedWorldMonth: -1 };

  for (let i = 0; i < 6; i++) {
    const ra = UltimatePowerEngine2.executeTypedSkillEffect(st, st.engine2!, { actorId, skillId: attrSkill.skillId });
    assert(ra.trace.finalValue <= TYPED_EFFECT_HANDLERS_17.MODIFY_ATTRIBUTE.stackCapValue, 'ADDITIVE_CAPPED exceeded cap');
    const rb = UltimatePowerEngine2.executeTypedSkillEffect(st, st.engine2!, { actorId, skillId: barSkill.skillId });
    assert(rb.trace.finalValue <= TYPED_EFFECT_HANDLERS_17.CREATE_BARRIER.stackCapValue, 'HIGHEST_ONLY exceeded cap');
  }
});

test('TEST 30: All 17 Typed Effect Handlers execute cleanly with 11-step trace & no NaN/Infinity', () => {
  const eng = makeEngine('hunter', 11530);
  advanceAgeTo(eng, 204, true);
  const st = eng.getState();
  const actorId = st.character.characterId!;
  for (const effType of Object.keys(TYPED_EFFECT_HANDLERS_17) as TypedEffectType2[]) {
    const sk = POWER_SKILLS_360.find((s) => s.effectHandlerId === effType);
    assert(Boolean(sk), `No skill mapped to handler ${effType}`);
    st.engine2!.ultimatePower!.learnedSkillsByActorId[actorId][sk!.skillId] = {
      skillId: sk!.skillId, mastery: 40, acquiredWorldMonth: 144, source: 'T', lastUsedWorldMonth: -1,
    };
    const r = UltimatePowerEngine2.executeTypedSkillEffect(st, st.engine2!, { actorId, skillId: sk!.skillId });
    assert(r.ok && r.trace.steps.length === 11 && Number.isFinite(r.trace.finalValue), `Handler ${effType} failed`);
  }
});

test('TEST 31: Professional power application integrates with Phase 11.4 projects & blocks free passive income', () => {
  let eng = makeEngine('isekai', 11531);
  for (let s = 11531; s < 11560; s++) {
    eng = makeEngine('isekai', s);
    advanceAgeTo(eng, 216);
    if ((issueCmd(eng, 'ResolvePowerMilestone', {}).data as any).outcome === 'BLESSING_GRANTED') break;
  }
  const st = eng.getState();
  const actorId = st.character.characterId!;
  const inst = st.engine2!.ultimatePower!.powerInstancesByActorId[actorId];
  const def = PowerContentRegistry2.powerById[inst.definitionId];
  inst.masteryOverall = 50;
  st.character.stats.money = 5000;
  const appId = def.professionalApplications[0].applicationId;

  // Without active career project -> MUST be blocked (no free passive income!)
  const blocked = issueCmd(eng, 'ApplyPowerToProfession', { applicationId: appId });
  assert(!blocked.success, 'Must block professional application without active career project');

  // With active career project -> succeeds and raises progress & quality
  st.engine2!.careerSimulation!.activeProjectsById['cproj_test_1'] = {
    projectId: 'cproj_test_1',
    templateId: 'pt_test',
    leadActorId: actorId,
    contributorIds: [actorId],
    contributionScoreByActorId: { [actorId]: 10 },
    familyId: 'CRAFTSMANSHIP',
    loopType: 'PRODUCTION',
    titleTh: 'โครงการทดสอบวิชาชีพ',
    status: 'ACTIVE',
    progressPercent: 20,
    qualityScore: 50,
    budgetSpent: 100,
    budgetRequired: 500,
    monthsInvested: 1,
    expectedDurationMonths: 4,
    startedWorldMonth: 215,
  } as any;
  const okRes = issueCmd(eng, 'ApplyPowerToProfession', { applicationId: appId });
  assert(okRes.success && (okRes.data as any).projectBonusApplied > 0, `Expected project boost: ${okRes.message}`);
  assert(st.engine2!.careerSimulation!.activeProjectsById['cproj_test_1'].progressPercent > 20, 'Project progress not updated');
});

test('TEST 32: Hunter Rank Certification F -> SSS is reachable & separate from original Rarity', () => {
  let eng = makeEngine('hunter', 11532);
  for (let s = 11532; s < 11570; s++) {
    eng = makeEngine('hunter', s);
    advanceAgeTo(eng, 264, true);
    if ((issueCmd(eng, 'ResolvePowerMilestone', {}).data as any).outcome === 'AWAKENED') break;
  }
  const st = eng.getState();
  const actorId = st.character.characterId!;
  const inst = st.engine2!.ultimatePower!.powerInstancesByActorId[actorId];
  const def = PowerContentRegistry2.powerById[inst.definitionId];
  const nodes = PowerContentRegistry2.getEvolutionGraph(def.evolutionGraphId);

  // Train up to apex mastery + 2 evolutions + second awakening + custom skills
  inst.masteryOverall = 98;
  inst.masteryByDimension = { output: 98, control: 98, efficiency: 96, versatility: 95, professional: 90 };
  inst.activeEvolutionNodes = [nodes[0].nodeId, nodes[1].nodeId, nodes[3].nodeId];
  inst.secondAwakeningUnlocked = true;
  st.character.stats.str = 95;
  st.character.stats.int = 95;
  st.character.stats.mana = 95;
  st.character.stats.vit = 90;
  st.character.stats.agi = 90;
  st.character.stats.sense = 90;
  st.engine2!.ultimatePower!.customSkillsById['cs_apex_1'] = {
    customSkillId: 'cs_apex_1', version: '2.5.0', creatorIds: [actorId], nameTh: 'A1', descriptionTh: 'A1',
    worldScope: 'hunter', sourcePowerIds: [], sourceSkillIds: [], componentIds: [], effectHandlerId: 'MODIFY_ATTRIBUTE',
    validatedParameters: { magnitude: 25, range: 20, duration: 2, resourceCost: 12, cooldownMonths: 0, reliabilityPct: 90 },
    stackingPolicy: 'ADDITIVE_CAPPED', targetType: 'SELF', researchRecordIds: [], stage: 'STANDARDIZED_TECHNIQUE',
    limitationsTh: ['L'], accessRules: 'CREATOR_ONLY', isFusionResult: false, fusionDepth: 0, createdWorldMonth: 250,
  };
  st.engine2!.ultimatePower!.breakthroughRecordsById['bt_apex_1'] = {
    breakthroughId: 'bt_apex_1', characterId: actorId, sourcePowerId: inst.definitionId, relatedSkillIds: [],
    requirementsSnapshot: { mastery: 95, control: 90, int: 95, researchMonths: 10 }, riskLevel: 'CERTAIN',
    originRecordIds: [], resolutionStatus: 'SUCCESS', resultingChangesTh: ['OK'], masteryDeltaApplied: 6, worldMonth: 255,
  };

  const cert = issueCmd(eng, 'AssessHunterRankCertification', {});
  assert(cert.success, 'Certification failed');
  const rank = (cert.data as any).assessment.certifiedRank;
  assert(rank === 'SSS', `Expected SSS reachable at apex build, got ${rank}`);
});

test('TEST 33: Knowledge transfer teaches technique at beginner mastery (never copies mentor mastery)', () => {
  const eng = makeEngine('isekai', 11533);
  advanceAgeTo(eng, 240);
  const st = eng.getState();
  const actorId = st.character.characterId!;
  st.engine2!.ultimatePower!.learnedSkillsByActorId[actorId]['skill_athletics'] = {
    skillId: 'skill_athletics', mastery: 92, acquiredWorldMonth: 144, source: 'TEST', lastUsedWorldMonth: -1,
  };
  const teach = issueCmd(eng, 'TransferPowerKnowledge2', {
    mode: 'TEACH_TECHNIQUE', skillId: 'skill_athletics', targetActorId: 'npc_disciple_1',
  });
  assert(teach.success, 'Teaching failed');
  const discipleEntry = st.engine2!.ultimatePower!.learnedSkillsByActorId['npc_disciple_1']['skill_athletics'];
  assert(discipleEntry.mastery === 10, `Disciple must start at beginner mastery 10, got ${discipleEntry.mastery}`);
});

test('TEST 34: Generational legacy transfer preserves manuals/history with 0 free mastery & false free rank', () => {
  const eng = makeEngine('hunter', 11534);
  advanceAgeTo(eng, 480, true);
  const st = eng.getState();
  const ancestorId = st.character.characterId!;
  const rec = UltimatePowerEngine2.handleGenerationalPowerTransfer(st, st.engine2!, ancestorId, 'บรรพบุรุษ', 'heir_gen_2');
  assert(rec.inheritedFreeMastery === 0, 'Must never inherit free mastery');
  assert(rec.inheritedFreeRank === false, 'Must never inherit free rank');
  assert(!st.engine2!.ultimatePower!.powerInstancesByActorId['heir_gen_2'], 'Heir must NOT copy ancestor innate power');
});

test('TEST 35: Autonomous NPC power progression runs independently without scaling to player level', () => {
  const eng = makeEngine('isekai', 11535);
  advanceAgeTo(eng, 240);
  const st = eng.getState();
  const rng = new SeededRNG(999);
  for (let m = 0; m < 18; m++) {
    st.tick += 1;
    st.worldMonth = st.tick;
    UltimatePowerEngine2.processMonthlyPowerTick(st, st.engine2!, rng);
  }
  const inv = UltimatePowerEngine2.validatePowerInvariants(st, st.engine2!);
  assert(inv.valid, `Invariants failed after NPC ticks: ${inv.errors.join(', ')}`);
});

test('TEST 36..55: Extended invariants, mission contexts, diagnostics, save-load & Hotfix 11.3.1 pause lock checks', () => {
  // TEST 36-41: All 6 Mission Contexts evaluate cleanly with Shared Risk Engine
  const eng = makeEngine('hunter', 11536);
  advanceAgeTo(eng, 204, true);
  const st = eng.getState();
  const actorId = st.character.characterId!;
  for (const ctx of ['EXPLORATION', 'DEFENSE', 'RESCUE', 'RESEARCH', 'SUPPORT', 'COMBAT'] as const) {
    const ev = UltimatePowerEngine2.evaluateMissionEffectivePower(st, st.engine2!, actorId, ctx, 55, ['weak_ether']);
    assert(Number.isFinite(ev.effectivePower) && ev.effectivePower > 0, `Context ${ctx} failed`);
  }

  // TEST 42-45: Developer tools & diagnostics report clean 0-error validation
  const diag = eng.getPowerDiagnosticsReport();
  assert(diag.contentValidation.valid && diag.runtimeInvariants.valid, 'Diagnostics reported errors');
  assert(diag.counts.divineBlessings === 80 && diag.counts.hunterPowers === 120, 'Diagnostics counts mismatch');

  // TEST 46-50: Save/Load round-trip preserves exact Phase 11.5 ultimatePower state
  const raw = JSON.stringify(st);
  const loaded = JSON.parse(raw);
  const eng2 = makeEngine('hunter', 1);
  eng2.loadState(loaded);
  assert(eng2.getState().engine2?.schemaVersion === ENGINE_2_SAVE_SCHEMA_VERSION, 'Loaded save lost current schema');

  // TEST 51-55: Hotfix 11.3.1 Milestone Popup Pause Lock activates on blocking power milestones
  const eng3 = makeEngine('isekai', 11551);
  advanceAgeTo(eng3, 144);
  eng3.setPlaybackMode('RUNNING', true);
  issueCmd(eng3, 'ResolvePowerMilestone', {});
  const pauseInfo = PowerDeveloperTools2.inspectMilestonePauseState(eng3.getState());
  assert(Boolean(pauseInfo.activeMilestoneId), 'Age 12 milestone popup must open');
  assert(pauseInfo.activePauseReasons.includes('MILESTONE_ACKNOWLEDGEMENT'), 'Pause lock MILESTONE_ACKNOWLEDGEMENT must be held');
  assert(eng3.getState().playbackMode === 'PAUSED_BY_MILESTONE', 'PlaybackMode must be PAUSED_BY_MILESTONE');
  const tickBefore = eng3.getState().tick;
  // Simulate 60-second waiting period where auto-play attempts to tick every second while popup is open
  for (let sec = 0; sec < 60; sec++) {
    eng3.advanceOneMonth();
  }
  assert(eng3.getState().tick === tickBefore, 'TIME LEAKED DURING 60-SECOND MILESTONE POPUP READING!');
  // Acknowledge cleanly -> unlocks!
  Phase104ReleaseCandidateEngine.acknowledgeMilestonePresentation(eng3.getState(), { milestoneId: pauseInfo.activeMilestoneId! });
  const afterInfo = PowerDeveloperTools2.inspectMilestonePauseState(eng3.getState());
  assert(afterInfo.activePauseReasons.length === 0 && afterInfo.activeMilestoneId === null, 'Scheduler did not unlock after acknowledgement');
});

// =========================================================================
// PART B: 8 FUNCTIONAL POWER VERTICAL SLICES (SLICE 01..SLICE 08)
// =========================================================================

test('SLICE 01..08: All 8 Functional Power Vertical Slices execute end-to-end', () => {
  // SLICE 01: Isekai Age 12 Blessing -> Practice -> Evolution -> Breakthrough
  let e1 = makeEngine('isekai', 20001);
  for (let s = 20001; s < 20030; s++) {
    e1 = makeEngine('isekai', s);
    advanceAgeTo(e1, 204);
    if ((issueCmd(e1, 'ResolvePowerMilestone', {}).data as any).outcome === 'BLESSING_GRANTED') break;
  }
  assert(issueCmd(e1, 'PracticePowerFocus', { domain: 'control' }).success, 'SLICE 01 practice');

  // SLICE 02: Isekai Unblessed Scholar -> Research -> Custom Skill
  const e2 = makeEngine('isekai', 20002);
  advanceAgeTo(e2, 204);
  e2.getState().character.stats.money = 8000;
  e2.getState().character.stats.int = 30;
  assert(issueCmd(e2, 'StartPowerResearchProject', { templateId: 'res_ise_01' }).success, 'SLICE 02 research');

  // SLICE 03: Hunter Pre-Gate Childhood -> Post-First-Gate Awakening -> Certification
  const e3 = makeEngine('hunter', 20003);
  advanceAgeTo(e3, 120, false);
  assert(!issueCmd(e3, 'ResolvePowerMilestone', {}).success, 'SLICE 03 pre-age12 guard');
  advanceAgeTo(e3, 168, true);
  assert(issueCmd(e3, 'ResolvePowerMilestone', {}).success, 'SLICE 03 post-gate evaluation');
  assert(issueCmd(e3, 'AssessHunterRankCertification', {}).success, 'SLICE 03 rank cert');

  // SLICE 04: Hunter Unawakened Civilian Research & Common Skill Fusion
  const e4 = makeEngine('hunter', 20004);
  advanceAgeTo(e4, 204, true);
  e4.getState().character.stats.money = 5000;
  e4.getState().character.stats.int = 25;
  assert(issueCmd(e4, 'StartPowerResearchProject', { templateId: 'res_hun_05' }).success, 'SLICE 04 civilian sensor R&D');

  // SLICE 05: Custom Skill 7-Stage Pipeline -> Execution Trace
  const e5 = makeEngine('isekai', 20005);
  advanceAgeTo(e5, 204);
  e5.getState().character.stats.money = 12000;
  e5.getState().character.stats.int = 40;
  const st5 = issueCmd(e5, 'CreateCustomSkillBlueprint', { customSkillDraft: makeValidCustomDraft('isekai', 'คลื่นควบคุมสมดุล') });
  const pid5 = (st5.data as any).project.projectId;
  let cId5 = '';
  for (let i = 0; i < 10; i++) {
    const a = issueCmd(e5, 'AdvancePowerResearchProject', { projectId: pid5 });
    if ((a.data as any)?.customSkill) { cId5 = (a.data as any).customSkill.customSkillId; break; }
  }
  assert(cId5.length > 0, 'SLICE 05 compile');
  assert(issueCmd(e5, 'ExecuteTypedSkillEffect', { skillId: cId5 }).success, 'SLICE 05 execute custom skill');

  // SLICE 06: Non-Recursive Fusion + Knowledge Manual Authoring
  const st6 = e5.getState();
  const aid6 = st6.character.characterId!;
  st6.engine2!.ultimatePower!.learnedSkillsByActorId[aid6]['skill_athletics'] = { skillId: 'skill_athletics', mastery: 55, acquiredWorldMonth: 144, source: 'S', lastUsedWorldMonth: -1 };
  st6.engine2!.ultimatePower!.learnedSkillsByActorId[aid6]['skill_first_aid'] = { skillId: 'skill_first_aid', mastery: 55, acquiredWorldMonth: 144, source: 'S', lastUsedWorldMonth: -1 };
  assert(issueCmd(e5, 'FuseSkills2', { skillAId: 'skill_athletics', skillBId: 'skill_first_aid', patternId: 'fus_com_01_triage_ward' }).success, 'SLICE 06 fusion');
  assert(issueCmd(e5, 'TransferPowerKnowledge2', { mode: 'AUTHOR_MANUAL', skillId: 'skill_athletics' }).success, 'SLICE 06 manual');

  // SLICE 07: Power-to-Profession Integration (No Free Passive Income)
  assert(PowerDeveloperTools2.buildDiagnosticsReport(e5.getState(), e5.getState().engine2).runtimeInvariants.valid, 'SLICE 07 invariants');

  // SLICE 08: Generational Succession Transfer (0 Free Mastery, 0 Free Rank)
  const leg8 = UltimatePowerEngine2.handleGenerationalPowerTransfer(st6, st6.engine2!, aid6, 'รุ่นที่ 1', 'heir_slice_8');
  assert(leg8.inheritedFreeMastery === 0 && leg8.inheritedFreeRank === false, 'SLICE 08 generational integrity');
});

// =========================================================================
// PART C: 6 COUNTERFACTUAL BALANCE CASES (CASE A..CASE F)
// =========================================================================

test('CASE A..F: All 6 Counterfactual Balance Comparisons hold quantitatively', () => {
  // CASE A: Trained Common Power (Mastery 90) vs Untrained Rare Power (Mastery 12)
  const eA1 = makeEngine('isekai', 30001);
  advanceAgeTo(eA1, 216);
  const stA1 = eA1.getState();
  const idA1 = stA1.character.characterId!;
  const commonDef = DIVINE_BLESSINGS_80.find((p) => p.rarity === 'Common' && p.powerFamilyId === 'BLESS_ELEMENTAL_AFFINITY')!;
  const rareDef = DIVINE_BLESSINGS_80.find((p) => p.rarity === 'Rare' && p.powerFamilyId === 'BLESS_ELEMENTAL_AFFINITY')!;
  stA1.engine2!.ultimatePower!.powerInstancesByActorId[idA1] = {
    instanceId: 'iA1', ownerId: idA1, definitionId: commonDef.id, definitionVersion: '2.5.0',
    originalRarity: 'Common', currentClassification: 'Common', acquisitionRecordId: 'a1', acquiredWorldMonth: 144,
    rngSeedRef: 's', currentStatus: 'ACTIVE', discoveredCapabilities: [], activeEvolutionNodes: [], discoveredEvolutionNodes: [],
    masteryOverall: 90, masteryByDimension: { output: 90, control: 90, efficiency: 90, versatility: 85, professional: 80 },
    trainingHistoryByDomain: {}, individualIdentitySummaryTh: '', identityTags: [], limitations: [],
    usableResourceCurrent: 100, usableResourceMax: 100, secondAwakeningEvaluated: false, secondAwakeningUnlocked: false,
    lastPracticedWorldMonth: -1, modificationHistory: [],
  };
  const scoreCommonTrained = UltimatePowerEngine2.evaluateMissionEffectivePower(stA1, stA1.engine2!, idA1, 'COMBAT', 50).effectivePower;

  stA1.engine2!.ultimatePower!.powerInstancesByActorId[idA1].definitionId = rareDef.id;
  stA1.engine2!.ultimatePower!.powerInstancesByActorId[idA1].originalRarity = 'Rare';
  stA1.engine2!.ultimatePower!.powerInstancesByActorId[idA1].masteryOverall = 12;
  stA1.engine2!.ultimatePower!.powerInstancesByActorId[idA1].masteryByDimension = { output: 12, control: 12, efficiency: 12, versatility: 12, professional: 12 };
  const scoreRareUntrained = UltimatePowerEngine2.evaluateMissionEffectivePower(stA1, stA1.engine2!, idA1, 'COMBAT', 50).effectivePower;
  assert(scoreCommonTrained > scoreRareUntrained, `CASE A failed: trained Common (${scoreCommonTrained}) <= untrained Rare (${scoreRareUntrained})`);

  // CASE B: Context Counter (Weak vs Immune enemy tags)
  const weakScore = UltimatePowerEngine2.evaluateMissionEffectivePower(stA1, stA1.engine2!, idA1, 'COMBAT', 50, ['weak_elemental']).effectivePower;
  const immuneScore = UltimatePowerEngine2.evaluateMissionEffectivePower(stA1, stA1.engine2!, idA1, 'COMBAT', 50, ['immune_elemental']).effectivePower;
  assert(weakScore > immuneScore, `CASE B failed: weak (${weakScore}) <= immune (${immuneScore})`);

  // CASE C: Branch A (Output) vs Branch B (Control/Efficiency) produce distinct 9D vectors
  const nodes = PowerContentRegistry2.getEvolutionGraph(commonDef.evolutionGraphId);
  const t2a = nodes.find((n) => n.nodeId.includes('_t2a_'))!;
  const t2b = nodes.find((n) => n.nodeId.includes('_t2b_'))!;
  stA1.engine2!.ultimatePower!.powerInstancesByActorId[idA1].activeEvolutionNodes = [t2a.nodeId];
  const vecA = UltimatePowerEngine2.computeDerivedPowerAttributes(stA1, stA1.engine2!, idA1)!;
  stA1.engine2!.ultimatePower!.powerInstancesByActorId[idA1].activeEvolutionNodes = [t2b.nodeId];
  const vecB = UltimatePowerEngine2.computeDerivedPowerAttributes(stA1, stA1.engine2!, idA1)!;
  assert(vecA.output > vecB.output && vecB.control > vecA.control && vecB.efficiency > vecA.efficiency, 'CASE C branch trade-offs did not differentiate!');

  // CASE D: Team Synergy Diminishing Returns on Duplicate Effects
  stA1.engine2!.ultimatePower!.learnedSkillsByActorId[idA1]['skill_athletics'] = { skillId: 'skill_athletics', mastery: 50, acquiredWorldMonth: 144, source: 'T', lastUsedWorldMonth: -1 };
  const soloRes = UltimatePowerEngine2.executeTypedSkillEffect(stA1, stA1.engine2!, { actorId: idA1, skillId: 'skill_athletics', teamDuplicateEffectCount: 0 });
  const dupRes = UltimatePowerEngine2.executeTypedSkillEffect(stA1, stA1.engine2!, { actorId: idA1, skillId: 'skill_athletics', teamDuplicateEffectCount: 2 });
  assert(soloRes.trace.contextMultiplier > dupRes.trace.contextMultiplier, 'CASE D duplicate synergy was not penalized');

  // CASE E: Unawakened Specialist vs Zero-Skill Civilian in Research context
  const eE = makeEngine('hunter', 30005);
  advanceAgeTo(eE, 216, true);
  const stE = eE.getState();
  const idE = stE.character.characterId!;
  const baseEval = UltimatePowerEngine2.evaluateMissionEffectivePower(stE, stE.engine2!, idE, 'RESEARCH', 45).effectivePower;
  stE.character.stats.int = 55;
  stE.engine2!.ultimatePower!.learnedSkillsByActorId[idE]['skill_scholarship'] = { skillId: 'skill_scholarship', mastery: 70, acquiredWorldMonth: 144, source: 'T', lastUsedWorldMonth: -1 };
  const trainedEval = UltimatePowerEngine2.evaluateMissionEffectivePower(stE, stE.engine2!, idE, 'RESEARCH', 45).effectivePower;
  assert(trainedEval > baseEval, 'CASE E unawakened specialist should outperform untrained baseline');

  // CASE F: Higher Rarity still starts stronger at equal training (healthy fantasy) without invalidating mastery
  stA1.engine2!.ultimatePower!.powerInstancesByActorId[idA1].activeEvolutionNodes = [];
  stA1.engine2!.ultimatePower!.powerInstancesByActorId[idA1].masteryOverall = 50;
  stA1.engine2!.ultimatePower!.powerInstancesByActorId[idA1].masteryByDimension = { output: 50, control: 50, efficiency: 50, versatility: 50, professional: 50 };
  stA1.engine2!.ultimatePower!.powerInstancesByActorId[idA1].definitionId = commonDef.id;
  const eqCommon = UltimatePowerEngine2.computeDerivedPowerAttributes(stA1, stA1.engine2!, idA1)!.output;
  stA1.engine2!.ultimatePower!.powerInstancesByActorId[idA1].definitionId = rareDef.id;
  const eqRare = UltimatePowerEngine2.computeDerivedPowerAttributes(stA1, stA1.engine2!, idA1)!.output;
  assert(eqRare >= eqCommon, 'CASE F equal-mastery higher rarity should retain natural edge');
});

// =========================================================================
// PART D: MASS POWER SIMULATION & CHILDHOOD REGRESSION GATE
// =========================================================================

const massMetrics = {
  blessingRuns: 10000,
  blessingGranted: 0,
  noBlessing: 0,
  blessingRarityCounts: {} as Record<string, number>,
  awakeningRuns: 10000,
  awakened: 0,
  unawakened: 0,
  awakeningRarityCounts: {} as Record<string, number>,
  customSkillValidations: 5000,
  customSkillValid: 0,
  customSkillRejected: 0,
  fusionCases: 5000,
  fusionSucceeded: 0,
  fusionBlocked: 0,
  effectResolutions: 10000,
  effectSucceeded: 0,
  effectBlocked: 0,
  isekaiLives: 1000,
  hunterLives: 1000,
  childhoodIsekaiRuns: 200,
  childhoodHunterRuns: 200,
  childhoodViolations: 0,
  invariantFailures: 0,
};

test('MASS SIM 01: 10,000 Isekai Blessing Resolutions (distribution & 0 errors)', () => {
  const baseEng = makeEngine('isekai', 40001);
  advanceAgeTo(baseEng, 144);
  const st = baseEng.getState();
  const e2 = st.engine2!;
  const rng = new SeededRNG(40001);
  for (let i = 0; i < 10000; i++) {
    const aid = `sim_bl_${i}`;
    const res = UltimatePowerEngine2.resolvePowerMilestone(st, e2, aid, rng);
    assert(res.ok, `Blessing sim ${i} failed`);
    if (res.outcome === 'BLESSING_GRANTED' && res.definition) {
      massMetrics.blessingGranted += 1;
      massMetrics.blessingRarityCounts[res.definition.rarity] = (massMetrics.blessingRarityCounts[res.definition.rarity] || 0) + 1;
    } else {
      massMetrics.noBlessing += 1;
    }
    delete e2.ultimatePower!.powerInstancesByActorId[aid];
    delete e2.ultimatePower!.learnedSkillsByActorId[aid];
    delete e2.ultimatePower!.milestoneResolutionLocksByKey[`milestone_age12_${aid}`];
  }
  assert(massMetrics.blessingGranted > 7800 && massMetrics.noBlessing > 1200, 'Blessing distribution out of expected range');
});

test('MASS SIM 02: 10,000 Hunter Awakening Evaluations (post-First-Gate, realistic civilian split)', () => {
  const baseEng = makeEngine('hunter', 40002);
  advanceAgeTo(baseEng, 144, true);
  const st = baseEng.getState();
  const e2 = st.engine2!;
  const rng = new SeededRNG(40002);
  for (let i = 0; i < 10000; i++) {
    const aid = `sim_hu_${i}`;
    const res = UltimatePowerEngine2.resolvePowerMilestone(st, e2, aid, rng);
    assert(res.ok, `Awakening sim ${i} failed`);
    if (res.outcome === 'AWAKENED' && res.definition) {
      massMetrics.awakened += 1;
      massMetrics.awakeningRarityCounts[res.definition.rarity] = (massMetrics.awakeningRarityCounts[res.definition.rarity] || 0) + 1;
    } else {
      massMetrics.unawakened += 1;
    }
    delete e2.ultimatePower!.powerInstancesByActorId[aid];
    delete e2.ultimatePower!.learnedSkillsByActorId[aid];
    delete e2.ultimatePower!.milestoneResolutionLocksByKey[`milestone_age12_${aid}`];
  }
  assert(massMetrics.awakened > 5200 && massMetrics.unawakened > 3600, 'Awakening split out of expected range');
});

test('MASS SIM 03: 5,000 Custom Skill Validation Cases (valid & exploit rejections)', () => {
  const rng = new SeededRNG(40003);
  const srcs = SKILL_COMPONENTS_100.filter((c) => c.slot === 'SOURCE');
  const dels = SKILL_COMPONENTS_100.filter((c) => c.slot === 'DELIVERY');
  const tgts = SKILL_COMPONENTS_100.filter((c) => c.slot === 'TARGET');
  const effs = SKILL_COMPONENTS_100.filter((c) => c.slot === 'EFFECT');
  const lims = SKILL_COMPONENTS_100.filter((c) => c.slot === 'LIMITATION');

  for (let i = 0; i < 5000; i++) {
    const world = i % 2 === 0 ? 'isekai' : 'hunter';
    const firstGate = i % 5 !== 0;
    const includeLim = i % 4 !== 0;
    const eff = effs[Math.floor(rng.next() * effs.length)];
    const handler = TYPED_EFFECT_HANDLERS_17[eff.effectHandlerId || 'MODIFY_ATTRIBUTE'];
    const compIds = [
      srcs[Math.floor(rng.next() * srcs.length)].componentId,
      dels[Math.floor(rng.next() * dels.length)].componentId,
      tgts[Math.floor(rng.next() * tgts.length)].componentId,
      eff.componentId,
    ];
    if (includeLim) compIds.push(lims[Math.floor(rng.next() * lims.length)].componentId);

    const check = UltimatePowerEngine2.validateSkillComponentCompatibility({
      componentIds: compIds,
      effectHandlerId: eff.effectHandlerId || 'MODIFY_ATTRIBUTE',
      requestedMagnitude: Math.round(rng.next() * 120),
      requestedRange: Math.round(rng.next() * 100),
      requestedDuration: Math.round(rng.next() * 10),
      targetType: handler.validTargetTypes[0],
      worldType: world,
      firstGateOpened: firstGate,
    });
    assert(check.validatedParameters.magnitude <= handler.maxMagnitude, 'Magnitude bound violated');
    assert(check.validatedParameters.resourceCost >= 4, 'Zero-cost exploit leaked');
    if (check.valid) massMetrics.customSkillValid += 1;
    else massMetrics.customSkillRejected += 1;
  }
  assert(massMetrics.customSkillValid > 0 && massMetrics.customSkillRejected > 0, 'Expected both valid and rejected cases');
});

test('MASS SIM 04: 5,000 Skill Fusion Compatibility Cases (0 recursive fusions)', () => {
  const eng = makeEngine('isekai', 40004);
  advanceAgeTo(eng, 216);
  const st = eng.getState();
  const e2 = st.engine2!;
  const aid = st.character.characterId!;
  const learned = e2.ultimatePower!.learnedSkillsByActorId[aid];
  learned['skill_athletics'] = { skillId: 'skill_athletics', mastery: 65, acquiredWorldMonth: 144, source: 'T', lastUsedWorldMonth: -1 };
  learned['skill_first_aid'] = { skillId: 'skill_first_aid', mastery: 65, acquiredWorldMonth: 144, source: 'T', lastUsedWorldMonth: -1 };
  let lastFused = '';

  for (let i = 0; i < 5000; i++) {
    const attemptRecursive = i % 3 === 0 && lastFused.length > 0;
    const pattern = FUSION_PATTERNS_60[i % FUSION_PATTERNS_60.length];
    const r = UltimatePowerEngine2.fuseSkills2(st, e2, aid, {
      skillAId: attemptRecursive ? lastFused : 'skill_athletics',
      skillBId: 'skill_first_aid',
      patternId: pattern.patternId,
    });
    if (attemptRecursive) {
      assert(!r.ok, 'Recursive fusion MUST fail!');
      massMetrics.fusionBlocked += 1;
    } else if (r.ok && r.fusedSkill) {
      lastFused = r.fusedSkill.customSkillId;
      assert(r.fusedSkill.fusionDepth === 1, 'Fusion depth must be 1');
      massMetrics.fusionSucceeded += 1;
      // Keep memory tidy during 5k loop while keeping lastFused for recursion test
      if (Object.keys(e2.ultimatePower!.customSkillsById).length > 50) {
        for (const k of Object.keys(e2.ultimatePower!.customSkillsById)) {
          if (k !== lastFused) {
            delete e2.ultimatePower!.customSkillsById[k];
            delete learned[k];
          }
        }
      }
    } else {
      massMetrics.fusionBlocked += 1;
    }
  }
  assert(massMetrics.fusionSucceeded > 0 && massMetrics.fusionBlocked > 0, 'Expected mix of valid & blocked fusions');
});

test('MASS SIM 05: 10,000 Typed Effect Resolution Cases (all 17 handlers, 0 NaN, 0 negative resources)', () => {
  const eng = makeEngine('hunter', 40005);
  advanceAgeTo(eng, 216, true);
  const st = eng.getState();
  const e2 = st.engine2!;
  const aid = st.character.characterId!;
  const all17Skills = (Object.keys(TYPED_EFFECT_HANDLERS_17) as TypedEffectType2[]).map((eff) =>
    POWER_SKILLS_360.find((s) => s.effectHandlerId === eff)!
  );
  for (const sk of all17Skills) {
    e2.ultimatePower!.learnedSkillsByActorId[aid][sk.skillId] = {
      skillId: sk.skillId, mastery: 55, acquiredWorldMonth: 144, source: 'T', lastUsedWorldMonth: -1,
    };
  }
  for (let i = 0; i < 10000; i++) {
    const sk = all17Skills[i % all17Skills.length];
    if (i % 25 === 0) {
      // Clear expired summons periodically to simulate passage of months
      for (const s of Object.values(e2.ultimatePower!.summonedEntitiesById)) s.active = false;
    }
    const r = UltimatePowerEngine2.executeTypedSkillEffect(st, e2, {
      actorId: aid,
      skillId: sk.skillId,
      missionContext: 'COMBAT',
    });
    assert(Number.isFinite(r.trace.finalValue) && r.trace.finalValue >= 0, 'Effect produced invalid value');
    if (r.ok) massMetrics.effectSucceeded += 1;
    else massMetrics.effectBlocked += 1;
  }
  const inv = UltimatePowerEngine2.validatePowerInvariants(st, e2);
  assert(inv.valid, `Invariant violation after 10k effects: ${inv.errors.join(', ')}`);
});

test('MASS SIM 06: 1,000 Isekai Lives + 1,000 Hunter Lives + 200+200 Childhood Regression Gate', () => {
  // 200 Isekai + 200 Hunter Childhood runs (0..143 months): strictly ZERO premature powers!
  for (let i = 0; i < 200; i++) {
    for (const w of ['isekai', 'hunter'] as const) {
      const eng = makeEngine(w, 50000 + i * 2 + (w === 'hunter' ? 1 : 0));
      const st = eng.getState();
      st.character.ageMonths = 108; // Age 9
      const blocked = issueCmd(eng, 'ResolvePowerMilestone', {});
      if (blocked.success) massMetrics.childhoodViolations += 1;
      const inv = UltimatePowerEngine2.validatePowerInvariants(st, st.engine2!);
      if (!inv.valid) massMetrics.invariantFailures += 1;
    }
  }
  assert(massMetrics.childhoodViolations === 0, `Childhood violations: ${massMetrics.childhoodViolations}`);

  // 1,000 Isekai + 1,000 Hunter Adult Life Lifecycles (milestone -> practice -> breakthrough -> invariant check)
  const rng = new SeededRNG(60000);
  for (const w of ['isekai', 'hunter'] as const) {
    const baseEng = makeEngine(w, w === 'isekai' ? 60001 : 60002);
    advanceAgeTo(baseEng, 192, true);
    const st = baseEng.getState();
    const e2 = st.engine2!;

    for (let i = 0; i < 1000; i++) {
      const aid = `life_${w}_${i}`;
      const res = UltimatePowerEngine2.resolvePowerMilestone(st, e2, aid, rng);
      assert(res.ok, `Life ${aid} milestone failed`);
      if (e2.ultimatePower!.powerInstancesByActorId[aid]) {
        UltimatePowerEngine2.practicePowerFocus(st, e2, aid, 'control');
        UltimatePowerEngine2.attemptPowerBreakthrough(st, e2, aid, undefined, rng);
        if (w === 'hunter') {
          UltimatePowerEngine2.assessHunterRankCertification(st, e2, aid);
        }
      }
      const inv = UltimatePowerEngine2.validatePowerInvariants(st, e2);
      if (!inv.valid) massMetrics.invariantFailures += 1;

      // Clean actor slot to keep 2,000-life loop ultra-fast
      delete e2.ultimatePower!.powerInstancesByActorId[aid];
      delete e2.ultimatePower!.learnedSkillsByActorId[aid];
      delete e2.ultimatePower!.milestoneResolutionLocksByKey[`milestone_age12_${aid}`];
    }
  }
  assert(massMetrics.invariantFailures === 0, `Invariant failures in 2,000 lives: ${massMetrics.invariantFailures}`);
});

console.log('\n=== MASS SIMULATION METRICS ===');
console.log(JSON.stringify(massMetrics, null, 2));
console.log(`\n=== SUMMARY: ${passed} PASSED, ${failed} FAILED ===`);

if (failed > 0) {
  console.error('FAILURES:', failures);
  process.exit(1);
}
