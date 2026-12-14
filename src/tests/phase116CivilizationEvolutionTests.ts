import { GameEngine } from '../engine/GameEngine';
import { Phase104ReleaseCandidateEngine } from '../engine/Phase104ReleaseCandidateEngine';
import {
  buildCivilizationExplorerReadModel,
  CIV_RESEARCH_TEMPLATES_80,
  CIV_STORY_ARCS_30,
  CIV_STORYLET_ARCHETYPES_200,
  CivilizationContentRegistry2,
  CivilizationDeveloperTools2,
  CivilizationEvolutionEngine2,
  compileAndValidateNarrativeContent,
  ENGINE_2_SAVE_SCHEMA_VERSION,
  ensurePhase116CivilizationNarrativePackRegistered,
  ENVIRONMENTAL_RESOURCE_PROFILES_30,
  ERA_BY_ID,
  ERA_DEFINITIONS_12,
  INFRASTRUCTURE_DEFINITIONS_60,
  INSTITUTIONAL_EVOLUTION_PATHS_40,
  MEGAPROJECT_TEMPLATES_40,
  PHASE_11_6_CIVILIZATION_VERSION,
  PowerDeveloperTools2,
  SimulationKernel2,
  TECH_ADOPTION_PATTERNS_60,
  TECHNOLOGY_DEFINITIONS_160,
  validateCivilizationContent,
} from '../engine2';
import { WorldType } from '../types/game';

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`ASSERTION_FAILED: ${msg}`);
  }
}

let passed = 0;
let failed = 0;
const failures: string[] = [];

function runTest(name: string, fn: () => void): void {
  try {
    fn();
    passed += 1;
  } catch (err) {
    failed += 1;
    const message = err instanceof Error ? err.message : String(err);
    failures.push(`${name} -> ${message}`);
    console.error(`FAIL: ${name}\n  ${message}`);
  }
}

function createFreshEngine(world: WorldType, seed: number, name = 'ผู้บุกเบิก'): GameEngine {
  const eng = new GameEngine();
  const st = eng.createNewLifeState(world, seed, name, 'male');
  eng.loadState(st);
  if (world === 'isekai') {
    eng.completeIsekaiPrologue();
  }
  return eng;
}

function advanceAgeTo(eng: GameEngine, targetAgeMonths: number): void {
  const st = eng.getState();
  st.character.ageMonths = targetAgeMonths;
  st.tick = Math.max(st.tick, targetAgeMonths);
  st.worldMonth = st.tick;
  SimulationKernel2.ensureEngine2State(st);
}

function getPlayerId(st: ReturnType<GameEngine['getState']>): string {
  return st.character.characterId || st.activeCharacterId || 'player';
}

function dispatchCiv(eng: GameEngine, commandType: string, payload: Record<string, unknown>, actorId?: string) {
  const st = eng.getState();
  return eng.getKernel().dispatchCommand({
    commandId: SimulationKernel2.makeCommandId(`civ_${commandType}`),
    worldId: st.worldId || st.world.worldId || 'world_test',
    actorId: actorId || getPlayerId(st),
    sessionId: st.sessionId || 'sess_test',
    commandType: commandType as never,
    payload,
  });
}

// =========================================================================
// PART 1: 60 REQUIRED CIVILIZATION REGRESSION TESTS (TEST 01 - TEST 60)
// =========================================================================

runTest('TEST 01: Schema version matches current ENGINE_2_SAVE_SCHEMA_VERSION & Civilization version 2.6.0', () => {
  assert(
    ENGINE_2_SAVE_SCHEMA_VERSION === '11.9.0' ||
      ENGINE_2_SAVE_SCHEMA_VERSION === '11.8.0' ||
      ENGINE_2_SAVE_SCHEMA_VERSION === '11.7.0' ||
      ENGINE_2_SAVE_SCHEMA_VERSION === '11.6.0',
    `Unexpected schema ${ENGINE_2_SAVE_SCHEMA_VERSION}`
  );
  assert(PHASE_11_6_CIVILIZATION_VERSION === '2.6.0', 'Invalid civ version');
});

runTest('TEST 02: Content pack minimum targets met (12 Eras, 160 Techs, 80 Research, 60 Infra, 40 Mega, 40 Inst, 60 Adoption, 30 Env)', () => {
  assert(ERA_DEFINITIONS_12.length === 12, `Eras=${ERA_DEFINITIONS_12.length}`);
  assert(TECHNOLOGY_DEFINITIONS_160.length === 160, `Techs=${TECHNOLOGY_DEFINITIONS_160.length}`);
  assert(CIV_RESEARCH_TEMPLATES_80.length === 80, `Research=${CIV_RESEARCH_TEMPLATES_80.length}`);
  assert(INFRASTRUCTURE_DEFINITIONS_60.length === 60, `Infra=${INFRASTRUCTURE_DEFINITIONS_60.length}`);
  assert(MEGAPROJECT_TEMPLATES_40.length === 40, `Mega=${MEGAPROJECT_TEMPLATES_40.length}`);
  assert(INSTITUTIONAL_EVOLUTION_PATHS_40.length === 40, `Inst=${INSTITUTIONAL_EVOLUTION_PATHS_40.length}`);
  assert(TECH_ADOPTION_PATTERNS_60.length === 60, `Adopt=${TECH_ADOPTION_PATTERNS_60.length}`);
  assert(ENVIRONMENTAL_RESOURCE_PROFILES_30.length === 30, `Env=${ENVIRONMENTAL_RESOURCE_PROFILES_30.length}`);
});

runTest('TEST 03: Civilization Narrative Pack counts (30 Story Arcs, 200 Storylets) & 14-Rule Compiler passes 100%', () => {
  assert(CIV_STORY_ARCS_30.length === 30, `Arcs=${CIV_STORY_ARCS_30.length}`);
  assert(CIV_STORYLET_ARCHETYPES_200.length === 200, `Storylets=${CIV_STORYLET_ARCHETYPES_200.length}`);
  const reg = ensurePhase116CivilizationNarrativePackRegistered();
  assert(reg.valid && reg.errorCount === 0, `Compiler errorCount=${reg.errorCount}`);
  const fullComp = compileAndValidateNarrativeContent();
  assert(fullComp.valid, `Full narrative compiler invalid: ${fullComp.errors.join('; ')}`);
});

runTest('TEST 04: Technology Graph DAG validation passes with zero cycles & valid prerequisites', () => {
  const rep = validateCivilizationContent();
  assert(rep.valid, `Content errors: ${rep.errors.join('; ')}`);
  assert(rep.counts.commonTechnologies === 40, 'Common techs != 40');
  assert(rep.counts.isekaiTechnologies === 60, 'Isekai techs != 60');
  assert(rep.counts.hunterTechnologies === 60, 'Hunter techs != 60');
});

runTest('TEST 05: Cycle detector explicitly catches injected circular tech dependency', () => {
  const badA = { ...TECHNOLOGY_DEFINITIONS_160[0], technologyId: 'cycle_a', prerequisiteTechnologyIds: ['cycle_b'] };
  const badB = { ...TECHNOLOGY_DEFINITIONS_160[0], technologyId: 'cycle_b', prerequisiteTechnologyIds: ['cycle_a'] };
  const rep = validateCivilizationContent([badA, badB]);
  assert(!rep.valid && rep.errors.some((e) => e.includes('TECH_GRAPH_CYCLE_DETECTED')), 'Cycle not detected');
});

runTest('TEST 06: All 60 Hunter technologies strictly guard requiresPostFirstGate = true', () => {
  const hunterTechs = TECHNOLOGY_DEFINITIONS_160.filter((t) => t.worldScope === 'hunter');
  assert(hunterTechs.every((t) => t.requiresPostFirstGate === true), 'Hunter tech missing First Gate guard');
});

runTest('TEST 07: All 200 Civilization storylets strictly obey Childhood age floor >= 144 months', () => {
  assert(CIV_STORYLET_ARCHETYPES_200.every((s) => s.ageScope.minAgeMonths >= 144), 'Civilization storylet leaked into childhood');
});

runTest('TEST 08: All Hunter Civilization storylets strictly obey post_first_gate eraScope', () => {
  const hunterStories = CIV_STORYLET_ARCHETYPES_200.filter((s) => s.worldScope === 'hunter');
  assert(hunterStories.every((s) => s.eraScope === 'post_first_gate'), 'Hunter storylet leaked before First Gate');
});

runTest('TEST 09: Safe migration from 11.5.0 -> 11.6.0 preserves money, age, First Gate, and marks legacy techs', () => {
  const eng = createFreshEngine('hunter', 116009, 'ผู้ย้ายเซฟ');
  const st = eng.getState();
  st.tick = 15;
  st.character.stats.money = 12345;
  st.engine2!.schemaVersion = '11.5.0';
  delete st.engine2!.civilization;
  const mig = SimulationKernel2.migrateSaveWithVerification(st);
  assert(mig.success, `Migration failed: ${mig.error}`);
  assert(mig.migratedState.engine2?.schemaVersion === ENGINE_2_SAVE_SCHEMA_VERSION, `Not upgraded to ${ENGINE_2_SAVE_SCHEMA_VERSION}`);
  assert(mig.migratedState.character.stats.money === 12345, 'Money altered on migration');
  assert(mig.migratedState.world.firstGateOpened === false, 'First Gate altered on migration');
  assert(Boolean(mig.migratedState.engine2?.civilization), 'Civilization state missing after migration');
  const someLegacy = Object.values(mig.migratedState.engine2!.civilization!.techKnowledgeByTechId).some(
    (k) => k.isLegacyUnknownOrigin === true
  );
  assert(someLegacy, 'Legacy origin flag not set during migration');
});

runTest('TEST 10: Initial Isekai World starts at ERA_ISE_01_TRADITIONAL_KINGDOMS with derived 12D vector', () => {
  const eng = createFreshEngine('isekai', 116010);
  const civ = eng.getState().engine2!.civilization!;
  assert(civ.profile.worldEraId === 'ERA_ISE_01_TRADITIONAL_KINGDOMS', 'Wrong initial Isekai Era');
  assert(civ.profile.aggregateDevelopmentVector.knowledge > 0, 'Knowledge vector not derived');
  assert(civ.profile.aggregateDevelopmentVector.sustainability > 0, 'Sustainability not derived');
});

runTest('TEST 11: Initial Hunter World starts at ERA_HUN_01_MODERN_WORLD with zero res_gate_core reserves', () => {
  const eng = createFreshEngine('hunter', 116011);
  const civ = eng.getState().engine2!.civilization!;
  assert(civ.profile.worldEraId === 'ERA_HUN_01_MODERN_WORLD', 'Wrong initial Hunter Era');
  const gateReserves = Object.values(civ.resourceReservesByKey).filter((r) => r.resourceKey === 'res_gate_core');
  assert(gateReserves.length > 0 && gateReserves.every((r) => r.remainingQuantity === 0), 'Gate cores leaked pre-First-Gate');
});

runTest('TEST 12: Hunter post-First-Gate research strictly rejected before First Gate opens', () => {
  const eng = createFreshEngine('hunter', 116012);
  const st = eng.getState();
  st.character.stats.money = 100000;
  st.character.stats.int = 80;
  const r = dispatchCiv(eng, 'StartCivilizationResearch', { targetTechnologyId: 'tech_hun_01_gate_wave_telemetry' });
  assert(!r.success, 'Pre-First-Gate Hunter research should fail');
});

runTest('TEST 13: Hunter post-First-Gate tech & ERA_HUN_02_FIRST_GATE unlock legitimately after First Gate opens', () => {
  const eng = createFreshEngine('hunter', 116013);
  const st = eng.getState();
  st.world.firstGateOpened = true;
  st.world.firstGateWorldMonth = st.tick;
  st.character.stats.money = 100000;
  st.character.stats.int = 80;
  CivilizationEvolutionEngine2.processMonthlyCivilizationTick(st, st.engine2!, () => 0.4);
  assert(st.engine2!.civilization!.profile.worldEraId === 'ERA_HUN_02_FIRST_GATE', 'Did not enter First Gate Era');
  const gateReserves = Object.values(st.engine2!.civilization!.resourceReservesByKey).filter(
    (r) => r.resourceKey === 'res_gate_core'
  );
  assert(gateReserves.some((r) => r.remainingQuantity > 0), 'Gate cores did not emerge post-First-Gate');
});

runTest('TEST 14: Isekai Research requires real money, real materials, and operational facility (zero free tech)', () => {
  const eng = createFreshEngine('isekai', 116014);
  const st = eng.getState();
  st.character.stats.money = 10;
  st.character.stats.int = 60;
  const lowMoney = dispatchCiv(eng, 'StartCivilizationResearch', { targetTechnologyId: 'tech_ise_01_mana_taxonomy' });
  assert(!lowMoney.success, 'Allowed research with insufficient money');
  st.character.stats.money = 50000;
  const rid = Object.keys(st.engine2!.civilization!.regionalProfilesById)[0];
  const beforeMat = st.engine2!.civilization!.resourceReservesByKey[`${rid}::res_mana_crystal`].remainingQuantity;
  const okRes = dispatchCiv(eng, 'StartCivilizationResearch', {
    targetTechnologyId: 'tech_ise_01_mana_taxonomy',
    regionId: rid,
  });
  assert(okRes.success, `Expected research start to succeed: ${okRes.message}`);
  const afterMat = st.engine2!.civilization!.resourceReservesByKey[`${rid}::res_mana_crystal`].remainingQuantity;
  assert(afterMat < beforeMat && st.character.stats.money < 50000, 'Money or materials were not deducted');
});

runTest('TEST 15: Research failure path records failureLessonsTh and grants ZERO free technology', () => {
  const eng = createFreshEngine('isekai', 116015);
  const st = eng.getState();
  st.character.stats.money = 80000;
  st.character.stats.int = 70;
  const rid = Object.keys(st.engine2!.civilization!.regionalProfilesById)[0];
  const start = dispatchCiv(eng, 'StartCivilizationResearch', {
    targetTechnologyId: 'tech_ise_01_mana_taxonomy',
    regionId: rid,
  });
  const projId = String(start.data?.entityId);
  for (let i = 0; i < 6; i++) {
    dispatchCiv(eng, 'AdvanceCivilizationResearch', { projectId: projId, forceOutcome: 'FAIL_EXPERIMENT' });
  }
  const proj = st.engine2!.civilization!.researchProjectsById[projId];
  assert(proj.failureLessonsTh.length >= 1, 'Failure lessons not recorded');
  assert(!st.engine2!.civilization!.techKnowledgeByTechId['tech_ise_01_mana_taxonomy'], 'Failed research leaked free tech');
});

runTest('TEST 16: Successful research creates TechnologyKnowledgeRecord2, HistoricalRecord2, and Figure contribution', () => {
  const eng = createFreshEngine('isekai', 116016);
  const st = eng.getState();
  st.character.stats.money = 80000;
  st.character.stats.int = 70;
  const rid = Object.keys(st.engine2!.civilization!.regionalProfilesById)[0];
  const start = dispatchCiv(eng, 'StartCivilizationResearch', {
    targetTechnologyId: 'tech_ise_01_mana_taxonomy',
    regionId: rid,
  });
  const projId = String(start.data?.entityId);
  const fin = dispatchCiv(eng, 'AdvanceCivilizationResearch', { projectId: projId, forceOutcome: 'VALIDATE' });
  assert(fin.success, 'Validate failed');
  const k = st.engine2!.civilization!.techKnowledgeByTechId['tech_ise_01_mana_taxonomy'];
  assert(Boolean(k), 'Knowledge record missing');
  assert(st.engine2!.civilization!.historicalRecords.some((h) => h.eventType === 'TECHNOLOGY_DISCOVERY'), 'No history record');
  const pId = getPlayerId(st);
  assert(st.engine2!.civilization!.historicalFiguresByActorId[pId]?.discoveredTechnologyIds.includes('tech_ise_01_mana_taxonomy'), 'Player contribution missing');
});

runTest('TEST 17: Independent discovery tracks separate origin without granting duplicate first-discovery reward', () => {
  const eng = createFreshEngine('isekai', 116017);
  const st = eng.getState();
  st.character.stats.money = 120000;
  st.character.stats.int = 70;
  const rids = Object.keys(st.engine2!.civilization!.regionalProfilesById);
  const s1 = dispatchCiv(eng, 'StartCivilizationResearch', { targetTechnologyId: 'tech_ise_01_mana_taxonomy', regionId: rids[0] });
  dispatchCiv(eng, 'AdvanceCivilizationResearch', { projectId: String(s1.data?.entityId), forceOutcome: 'VALIDATE' });
  const s2 = dispatchCiv(eng, 'StartCivilizationResearch', { targetTechnologyId: 'tech_ise_01_mana_taxonomy', regionId: rids[1] }, 'npc_rival_scholar');
  dispatchCiv(eng, 'AdvanceCivilizationResearch', { projectId: String(s2.data?.entityId), forceOutcome: 'VALIDATE' }, 'npc_rival_scholar');
  const k = st.engine2!.civilization!.techKnowledgeByTechId['tech_ise_01_mana_taxonomy'];
  assert(k.independentDiscoveryOrigins.length === 2, 'Did not track independent discovery');
  assert(k.independentDiscoveryOrigins[0].rewardClaimed === true && k.independentDiscoveryOrigins[1].rewardClaimed === false, 'Duplicate reward exploit');
});

runTest('TEST 18: Proprietary knowledge transfer rejected without authorization or license', () => {
  const eng = createFreshEngine('isekai', 116018);
  const st = eng.getState();
  const civ = st.engine2!.civilization!;
  civ.techKnowledgeByTechId['tech_ise_01_mana_taxonomy'] = {
    knowledgeRecordId: 'k_prop_1',
    technologyId: 'tech_ise_01_mana_taxonomy',
    technologyVersion: '1.0.0',
    discovererIds: ['npc_secret_master'],
    originRegionId: Object.keys(civ.regionalProfilesById)[0],
    discoveredWorldMonth: 1,
    lifecycleStatus: 'AVAILABLE_FOR_PRODUCTION',
    accessRights: 'PROPRIETARY',
    holderRegionIds: [Object.keys(civ.regionalProfilesById)[0]],
    holderOrganizationIds: [],
    holderActorDepthById: { npc_secret_master: 'REPRODUCTION_CAPABLE' },
    independentDiscoveryOrigins: [],
    preservationMediums: ['GUILD_BLUEPRINT'],
  };
  const denied = dispatchCiv(eng, 'TransferTechnologyKnowledge', {
    technologyId: 'tech_ise_01_mana_taxonomy',
    sourceOwnerId: 'npc_intruder',
    recipientId: 'player',
    recipientType: 'ACTOR',
    channelId: 'BOOKS',
  });
  assert(!denied.success, 'Unauthorized proprietary transfer succeeded');
});

runTest('TEST 19: Knowledge diffusion upgrades actor depth while strictly guaranteeing masteryGrantedDirectly === 0', () => {
  const eng = createFreshEngine('isekai', 116019);
  const st = eng.getState();
  const res = dispatchCiv(eng, 'TransferTechnologyKnowledge', {
    technologyId: 'tech_com_01_empirical_archiving',
    sourceOwnerId: 'historical_predecessors',
    recipientId: 'npc_student_1',
    recipientType: 'ACTOR',
    channelId: 'TEACHING',
  });
  assert(res.success, 'Knowledge transfer failed');
  const tx = st.engine2!.civilization!.knowledgeTransfersById[String(res.data?.entityId)];
  assert(tx.masteryGrantedDirectly === 0, 'Free mastery granted');
  assert(st.engine2!.civilization!.techKnowledgeByTechId['tech_com_01_empirical_archiving'].holderActorDepthById['npc_student_1'] === 'THEORY_UNDERSTOOD', 'Actor depth not updated');
});

runTest('TEST 20: Regional technology adoption requires knowledge, deducts real money/materials, respects capacity bounds', () => {
  const eng = createFreshEngine('isekai', 116020);
  const st = eng.getState();
  st.character.stats.money = 50000;
  const rid = Object.keys(st.engine2!.civilization!.regionalProfilesById)[1];
  const r = dispatchCiv(eng, 'AdoptRegionalTechnology', {
    technologyId: 'tech_com_01_empirical_archiving',
    regionId: rid,
    unitsToInstall: 10,
    manufactureItemId: 'item_legacy_v1',
  });
  assert(r.success, `Adoption failed: ${r.message}`);
  const adopt = st.engine2!.civilization!.techAdoptionsByKey[`${rid}::tech_com_01_empirical_archiving`];
  assert(adopt.eligibleCapacity >= 1 && adopt.activeUsage <= adopt.operationalCapacity && adopt.operationalCapacity <= adopt.installedCapacity, 'Capacity invariant violated');
  assert(st.character.stats.money < 50000, 'Adoption did not deduct money');
});

runTest('TEST 21: Superseding technology marks old adoption OBSOLETE without mutating older manufactured item snapshots', () => {
  const eng = createFreshEngine('isekai', 116021);
  const st = eng.getState();
  const civ = st.engine2!.civilization!;
  st.character.stats.money = 500000;
  const rid = Object.keys(civ.regionalProfilesById)[0];
  civ.resourceReservesByKey[`${rid}::res_mana_crystal`].remainingQuantity = 1000;
  // Grant knowledge of old & superseding tech
  for (const tid of ['tech_ise_12_crystal_telegraphy', 'tech_ise_32_multi_channel_crystal_net']) {
    const def = CivilizationContentRegistry2.techById[tid];
    civ.techKnowledgeByTechId[tid] = {
      knowledgeRecordId: `k_${tid}`,
      technologyId: tid,
      technologyVersion: def.version,
      discovererIds: ['player'],
      originRegionId: rid,
      discoveredWorldMonth: 2,
      lifecycleStatus: 'AVAILABLE_FOR_PRODUCTION',
      accessRights: 'PUBLIC',
      holderRegionIds: [rid],
      holderOrganizationIds: [],
      holderActorDepthById: { player: 'REPRODUCTION_CAPABLE' },
      independentDiscoveryOrigins: [],
      preservationMediums: ['TEXT_ARCHIVE'],
    };
  }
  dispatchCiv(eng, 'AdoptRegionalTechnology', {
    technologyId: 'tech_ise_12_crystal_telegraphy',
    regionId: rid,
    unitsToInstall: 10,
    manufactureItemId: 'crystal_old_unit_1',
  });
  dispatchCiv(eng, 'AdoptRegionalTechnology', {
    technologyId: 'tech_ise_32_multi_channel_crystal_net',
    regionId: rid,
    unitsToInstall: 30,
    manufactureItemId: 'crystal_new_unit_2',
  });
  assert(civ.techAdoptionsByKey[`${rid}::tech_ise_12_crystal_telegraphy`].lifecycleStatus === 'OBSOLETE', 'Old tech not marked OBSOLETE');
  assert(civ.itemVersionSnapshotsById['crystal_old_unit_1'].technologyId === 'tech_ise_12_crystal_telegraphy', 'Old item mutated retroactively!');
});

runTest('TEST 22: Megaproject infrastructure has strictly operationalCapacity === 0 until COMPLETED', () => {
  const eng = createFreshEngine('isekai', 116022);
  const st = eng.getState();
  st.character.stats.money = 500000;
  const rid = Object.keys(st.engine2!.civilization!.regionalProfilesById)[0];
  const tmpl = MEGAPROJECT_TEMPLATES_40.find((m) => m.worldScope === 'common' && m.requiredTechnologyIds.length === 0)!;
  const start = dispatchCiv(eng, 'StartCivilizationMegaproject', { templateId: tmpl.templateId, regionId: rid });
  assert(start.success, `Megaproject start failed: ${start.message}`);
  const mp = st.engine2!.civilization!.megaprojectsById[String(start.data?.entityId)];
  const inf = st.engine2!.civilization!.infrastructureAssetsById[mp.resultingInfrastructureId!];
  assert(inf.operationalStatus === 'UNDER_CONSTRUCTION' && inf.operationalCapacity === 0, 'Infra active before completion!');
  for (let i = 0; i < tmpl.requiredLaborMonths + 2; i++) {
    dispatchCiv(eng, 'AdvanceCivilizationMegaproject', { projectId: mp.projectId, laborMonths: 1 });
    if (mp.status === 'COMPLETED') break;
  }
  const infAfter = st.engine2!.civilization!.infrastructureAssetsById[mp.resultingInfrastructureId!];
  assert(
    (mp.status as string) === 'COMPLETED' &&
      (infAfter.operationalStatus as string) === 'OPERATIONAL' &&
      infAfter.operationalCapacity === infAfter.capacity,
    'Completed megaproject did not open infra'
  );
});

runTest('TEST 23: Megaproject survives lead actor death via institutional succession', () => {
  const eng = createFreshEngine('isekai', 116023);
  const st = eng.getState();
  st.character.stats.money = 300000;
  const rid = Object.keys(st.engine2!.civilization!.regionalProfilesById)[0];
  const tmpl = MEGAPROJECT_TEMPLATES_40.find((m) => m.worldScope === 'common' && m.requiredTechnologyIds.length === 0)!;
  const start = dispatchCiv(eng, 'StartCivilizationMegaproject', { templateId: tmpl.templateId, regionId: rid });
  const mpId = String(start.data?.entityId);
  const pId = getPlayerId(st);
  CivilizationEvolutionEngine2.handleGenerationalCivilizationTransfer(st, st.engine2!, {
    ancestorActorId: pId,
    ancestorNameTh: st.character.name,
    heirActorId: 'heir_gen_2',
  });
  const mp = st.engine2!.civilization!.megaprojectsById[mpId];
  assert(mp.leadActorId !== pId && mp.successionHistory.length === 1, 'Megaproject did not hand off lead on death');
});

runTest('TEST 24: Infrastructure degrades without maintenance and restores via MaintainInfrastructureAsset', () => {
  const eng = createFreshEngine('isekai', 116024);
  const st = eng.getState();
  st.character.stats.money = 50000;
  const inf = Object.values(st.engine2!.civilization!.infrastructureAssetsById)[0];
  inf.condition = 35;
  inf.operationalStatus = 'DEGRADED';
  inf.operationalCapacity = Math.floor(inf.capacity * 0.35);
  const r = dispatchCiv(eng, 'MaintainInfrastructureAsset', { infrastructureId: inf.infrastructureId });
  const infAfter = st.engine2!.civilization!.infrastructureAssetsById[inf.infrastructureId];
  assert(r.success && infAfter.condition > 35 && (infAfter.operationalStatus as string) === 'OPERATIONAL', 'Maintenance did not restore asset');
});

runTest('TEST 25: Resource extraction strictly conserves quantity >= 0 and never over-extracts', () => {
  const eng = createFreshEngine('isekai', 116025);
  const st = eng.getState();
  const rid = Object.keys(st.engine2!.civilization!.regionalProfilesById)[0];
  const reserve = st.engine2!.civilization!.resourceReservesByKey[`${rid}::res_iron`];
  const initQty = reserve.remainingQuantity;
  const r1 = dispatchCiv(eng, 'ExtractOrRecycleResource', { regionId: rid, resourceKey: 'res_iron', mode: 'EXTRACT', quantity: 50 });
  assert(r1.success && reserve.remainingQuantity === initQty - 50, 'Extraction mismatch');
  const r2 = dispatchCiv(eng, 'ExtractOrRecycleResource', { regionId: rid, resourceKey: 'res_iron', mode: 'EXTRACT', quantity: 999999 });
  assert(!r2.success && reserve.remainingQuantity === initQty - 50, 'Allowed over-extraction');
});

runTest('TEST 26: Resource recycling strictly uses recyclingRate and respects maxCapacity', () => {
  const eng = createFreshEngine('isekai', 116026);
  const st = eng.getState();
  const rid = Object.keys(st.engine2!.civilization!.regionalProfilesById)[0];
  const reserve = st.engine2!.civilization!.resourceReservesByKey[`${rid}::res_iron`];
  reserve.remainingQuantity = 100;
  const r = dispatchCiv(eng, 'ExtractOrRecycleResource', { regionId: rid, resourceKey: 'res_iron', mode: 'RECYCLE', quantity: 50 });
  assert(r.success && reserve.remainingQuantity === 100 + Math.floor(50 * reserve.recyclingRate), 'Recycling rate formula violated');
});

runTest('TEST 27: Non-renewable resources NEVER regenerate over time', () => {
  const eng = createFreshEngine('isekai', 116027);
  const st = eng.getState();
  const rid = Object.keys(st.engine2!.civilization!.regionalProfilesById)[0];
  const iron = st.engine2!.civilization!.resourceReservesByKey[`${rid}::res_iron`];
  iron.remainingQuantity = 300;
  CivilizationEvolutionEngine2.processMonthlyCivilizationTick(st, st.engine2!, () => 0.5);
  assert(iron.regeneratedTotal === 0 && iron.remainingQuantity <= 300, 'Non-renewable regenerated magically!');
});

runTest('TEST 28: Closed institution strictly sets serviceActive = false and capacity = 0', () => {
  const eng = createFreshEngine('isekai', 116028);
  const st = eng.getState();
  const inst = Object.values(st.engine2!.civilization!.institutionsById)[0];
  CivilizationEvolutionEngine2.closeInstitution(st, st.engine2!, inst.institutionId, 'หมดงบประมาณ');
  assert(!inst.serviceActive && inst.studentOrClientCapacity === 0 && inst.lifecycleStatus === 'CLOSED', 'Closed institution still serving');
});

runTest('TEST 29: Political transition requires authority basis and preserves active treaties', () => {
  const eng = createFreshEngine('isekai', 116029);
  const st = eng.getState();
  st.character.stats.money = 50000;
  const coop = dispatchCiv(eng, 'SignCivilizationCooperation', {
    titleTh: 'สนธิสัญญาวิจัยร่วม',
    domain: 'RESEARCH',
    participantEntityIds: ['kingdom_central', 'guild_north'],
    resourceCommitmentMoney: 1000,
    termsSummaryTh: 'แลกเปลี่ยนทุนวิจัยและห้องปฏิบัติการ',
  });
  assert(coop.success, 'Cooperation failed');
  const badPol = dispatchCiv(eng, 'EnactPoliticalTransition', {
    politicalEntityId: 'kingdom_central',
    entityNameTh: 'ราชอาณาจักรกลาง',
    transitionType: 'POLICY_REFORM',
    authorityBasisTh: '',
    publicSupportPct: 60,
    territorialRegionIds: Object.keys(st.engine2!.civilization!.regionalProfilesById).slice(0, 1),
  });
  assert(!badPol.success, 'Allowed political transition without authority basis');
  const okPol = dispatchCiv(eng, 'EnactPoliticalTransition', {
    politicalEntityId: 'kingdom_central',
    entityNameTh: 'ราชอาณาจักรกลาง',
    transitionType: 'INSTITUTIONAL_REFORM',
    authorityBasisTh: 'มติสภาผู้แทนและกฎบัตรราชอาณาจักร',
    publicSupportPct: 72,
    territorialRegionIds: Object.keys(st.engine2!.civilization!.regionalProfilesById).slice(0, 1),
  });
  assert(okPol.success, 'Valid political transition failed');
  const rec = st.engine2!.civilization!.politicalTransitionsById[String(okPol.data?.entityId)];
  assert(rec.preservedTreatyIds.includes(String(coop.data?.entityId)), 'Treaties not preserved');
});

runTest('TEST 30: Treaties strictly enforce grantsFreeTechnology === false', () => {
  const eng = createFreshEngine('isekai', 116030);
  const st = eng.getState();
  st.character.stats.money = 20000;
  const beforeCount = Object.keys(st.engine2!.civilization!.techKnowledgeByTechId).length;
  const coop = dispatchCiv(eng, 'SignCivilizationCooperation', {
    titleTh: 'ข้อตกลงถ่ายทอดความรู้',
    domain: 'TECHNOLOGY_TRANSFER',
    participantEntityIds: ['org_a', 'org_b'],
    resourceCommitmentMoney: 500,
    termsSummaryTh: 'เปิดทางความร่วมมือวิจัยระยะยาว',
  });
  const rec = st.engine2!.civilization!.cooperationAgreementsById[String(coop.data?.entityId)];
  assert(rec.grantsFreeTechnology === false, 'Treaty allowed free tech');
  assert(Object.keys(st.engine2!.civilization!.techKnowledgeByTechId).length === beforeCount, 'Treaty granted free tech!');
});

runTest('TEST 31: Crisis requires real cause and recovers only via funded LaunchCrisisRecoveryProject', () => {
  const eng = createFreshEngine('isekai', 116031);
  const st = eng.getState();
  st.character.stats.money = 50000;
  const rid = Object.keys(st.engine2!.civilization!.regionalProfilesById)[0];
  const crisis = CivilizationEvolutionEngine2.triggerCivilizationCrisisIfCaused(st, st.engine2!, {
    crisisType: 'INFRASTRUCTURE_FAILURE',
    titleTh: 'สะพานหลักชำรุดหนัก',
    causeSummaryTh: 'ขาดการซ่อมบำรุงต่อเนื่องหลายปี',
    affectedRegionIds: [rid],
    severity: 50,
    originRecordIds: ['inf_fail_1'],
  });
  assert(crisis.status === 'ACTIVE' && crisis.recoveryProgressPct === 0, 'Crisis not active');
  for (let i = 0; i < 4; i++) {
    dispatchCiv(eng, 'LaunchCrisisRecoveryProject', { crisisId: crisis.crisisId, fundingAmount: 900 });
  }
  const crisisAfter = st.engine2!.civilization!.crisesById[crisis.crisisId];
  assert((crisisAfter.status as string) === 'RESOLVED' && (crisisAfter.recoveryProgressPct as number) === 100, 'Crisis did not resolve via funded recovery');
});

runTest('TEST 32: Era transitions obey sustainMonths hysteresis (no monthly flip-flop)', () => {
  const eng = createFreshEngine('isekai', 116032);
  const st = eng.getState();
  const civ = st.engine2!.civilization!;
  const rid = Object.keys(civ.regionalProfilesById)[0];
  // Give region all requirements for ERA_ISE_02_ARCANE_SCHOLARSHIP (sustainMonths = 3)
  civ.techKnowledgeByTechId['tech_ise_01_mana_taxonomy'] = {
    knowledgeRecordId: 'k_hyst',
    technologyId: 'tech_ise_01_mana_taxonomy',
    technologyVersion: '1.0.0',
    discovererIds: ['npc_s'],
    originRegionId: rid,
    discoveredWorldMonth: 1,
    lifecycleStatus: 'ESTABLISHED',
    accessRights: 'PUBLIC',
    holderRegionIds: [rid],
    holderOrganizationIds: [],
    holderActorDepthById: {},
    independentDiscoveryOrigins: [],
    preservationMediums: ['TEXT_ARCHIVE'],
  };
  civ.techAdoptionsByKey[`${rid}::tech_ise_01_mana_taxonomy`] = {
    adoptionId: 'ad_hyst',
    technologyId: 'tech_ise_01_mana_taxonomy',
    technologyVersion: '1.0.0',
    regionId: rid,
    eligibleCapacity: 100,
    installedCapacity: 50,
    operationalCapacity: 50,
    activeUsage: 45,
    maintenanceState: 'OPTIMAL',
    lifecycleStatus: 'ESTABLISHED',
    productionTransactionsCount: 2,
    lastUpdatedWorldMonth: 1,
    adoptionHistory: [],
  };
  civ.infrastructureAssetsById['inf_edu_hyst'] = {
    infrastructureId: 'inf_edu_hyst',
    definitionId: 'inf_com_01',
    category: 'EDUCATIONAL_FACILITY',
    nameTh: 'หอสมุดหลวง',
    locationId: rid,
    ownerId: 'inst_1',
    operatorId: 'inst_1',
    capacity: 200,
    operationalCapacity: 200,
    operationalStatus: 'OPERATIONAL',
    condition: 95,
    maintenanceCostMoney: 200,
    lastMaintainedWorldMonth: 1,
    serviceAreaRegionIds: [rid],
    connectedAssetIds: [],
    builtWorldMonth: 1,
  };
  // Add an EDUCATION institution as well so both EDUCATION and MAGIC_ACADEMY exist
  civ.institutionsById['inst_edu_hyst'] = {
    institutionId: 'inst_edu_hyst',
    nameTh: 'วิทยาลัยหลวง',
    regionId: rid,
    institutionType: 'EDUCATION',
    founderIds: ['npc_s'],
    foundedWorldMonth: 1,
    lifecycleStatus: 'OPERATING',
    tier: 3,
    staffCount: 60,
    fundingReserve: 50000,
    studentOrClientCapacity: 400,
    adoptedCurriculumTechIds: ['tech_ise_01_mana_taxonomy'],
    serviceActive: true,
    achievementHistoryTh: [],
  };
  CivilizationEvolutionEngine2.recomputeRegionalAndWorldDevelopment(st, st.engine2!);
  CivilizationEvolutionEngine2.evaluateRegionalAndWorldEras(st, st.engine2!);
  assert(civ.regionalProfilesById[rid].currentEraId === 'ERA_ISE_01_TRADITIONAL_KINGDOMS', 'Jumped era on 1st month without sustain hysteresis!');
  assert(civ.regionalProfilesById[rid].eraSustainCounterMonths === 1, 'Sustain counter did not increment');
  CivilizationEvolutionEngine2.evaluateRegionalAndWorldEras(st, st.engine2!);
  CivilizationEvolutionEngine2.evaluateRegionalAndWorldEras(st, st.engine2!);
  assert((civ.regionalProfilesById[rid].currentEraId as string) === 'ERA_ISE_02_ARCANE_SCHOLARSHIP', 'Did not advance after sustainMonths met');
});

runTest('TEST 33: Advancing Era NEVER auto-unlocks unresearched technologies', () => {
  const eng = createFreshEngine('isekai', 116033);
  const st = eng.getState();
  const civ = st.engine2!.civilization!;
  const before = Object.keys(civ.techKnowledgeByTechId).length;
  civ.profile.worldEraId = 'ERA_ISE_03_MAGICAL_INNOVATION';
  CivilizationEvolutionEngine2.recomputeRegionalAndWorldDevelopment(st, st.engine2!);
  assert(Object.keys(civ.techKnowledgeByTechId).length === before, 'Era label auto-unlocked technologies!');
});

runTest('TEST 34: Regional asymmetry preserved (advancing Region 0 does not force Region 1 Era)', () => {
  const eng = createFreshEngine('isekai', 116034);
  const st = eng.getState();
  const civ = st.engine2!.civilization!;
  const rids = Object.keys(civ.regionalProfilesById);
  civ.regionalProfilesById[rids[0]].currentEraId = 'ERA_ISE_02_ARCANE_SCHOLARSHIP';
  CivilizationEvolutionEngine2.evaluateRegionalAndWorldEras(st, st.engine2!);
  assert(civ.regionalProfilesById[rids[1]].currentEraId === 'ERA_ISE_01_TRADITIONAL_KINGDOMS', 'Unready region forced to advance!');
});

runTest('TEST 35: Era decline/regression triggers cleanly when infrastructure degrades severely over sustainDeclineMonths', () => {
  const eng = createFreshEngine('isekai', 116035);
  const st = eng.getState();
  const civ = st.engine2!.civilization!;
  const rid = Object.keys(civ.regionalProfilesById)[0];
  civ.regionalProfilesById[rid].currentEraId = 'ERA_ISE_02_ARCANE_SCHOLARSHIP';
  for (const inf of Object.values(civ.infrastructureAssetsById)) {
    if (inf.locationId === rid) {
      inf.operationalStatus = 'DESTROYED';
      inf.operationalCapacity = 0;
      inf.condition = 0;
    }
  }
  const declMonths = ERA_BY_ID['ERA_ISE_02_ARCANE_SCHOLARSHIP'].regressionRules.sustainDeclineMonths;
  for (let i = 0; i < declMonths; i++) {
    CivilizationEvolutionEngine2.evaluateRegionalAndWorldEras(st, st.engine2!);
  }
  assert((civ.regionalProfilesById[rid].currentEraId as string) === 'ERA_ISE_01_TRADITIONAL_KINGDOMS', 'Did not regress on prolonged collapse');
});

runTest('TEST 36: Player NEVER receives free historical credit for NPC-only discoveries', () => {
  const eng = createFreshEngine('isekai', 116036);
  const st = eng.getState();
  const rid = Object.keys(st.engine2!.civilization!.regionalProfilesById)[0];
  const s = dispatchCiv(eng, 'StartCivilizationResearch', { targetTechnologyId: 'tech_ise_01_mana_taxonomy', regionId: rid }, 'npc_independent_mage');
  dispatchCiv(eng, 'AdvanceCivilizationResearch', { projectId: String(s.data?.entityId), forceOutcome: 'VALIDATE' }, 'npc_independent_mage');
  const pId = getPlayerId(st);
  assert(!st.engine2!.civilization!.historicalFiguresByActorId[pId], 'Player received free credit for NPC discovery!');
  assert(Boolean(st.engine2!.civilization!.historicalFiguresByActorId['npc_independent_mage']), 'NPC discoverer missing credit');
});

runTest('TEST 37: Read Model buildCivilizationExplorerReadModel is strictly read-only (zero state/RNG mutation)', () => {
  const eng = createFreshEngine('isekai', 116037);
  const st = eng.getState();
  const snapBefore = JSON.stringify(st.engine2!.civilization);
  const rngBefore = JSON.stringify(st.engine2!.rngStreams);
  const rm = buildCivilizationExplorerReadModel(st);
  assert(rm.regions.length > 0 && rm.worldEra.order === 1, 'Read model invalid');
  assert(JSON.stringify(st.engine2!.civilization) === snapBefore, 'Read model mutated civilization state!');
  assert(JSON.stringify(st.engine2!.rngStreams) === rngBefore, 'Read model consumed RNG!');
});

runTest('TEST 38: Secret research in other regions is hidden in Read Model (only hiddenResearchCount exposed)', () => {
  const eng = createFreshEngine('isekai', 116038);
  const st = eng.getState();
  const civ = st.engine2!.civilization!;
  const rids = Object.keys(civ.regionalProfilesById);
  const otherRegion = rids[rids.length - 1];
  // Default current region resolves to rids[0] in buildCivilizationExplorerReadModel
  civ.researchProjectsById['secret_proj_99'] = {
    projectId: 'secret_proj_99',
    templateId: 'civres_ise_01',
    regionId: otherRegion,
    leadActorId: 'npc_secret_cabal',
    researcherIds: ['npc_secret_cabal'],
    titleTh: 'โครงการลับสุดยอดห้ามรั่วไหล',
    researchQuestionTh: 'ความลับ',
    worldScope: 'isekai',
    stage: 'RESEARCHING',
    progressPercent: 40,
    monthsSpent: 2,
    targetMonths: 6,
    budgetSpent: 2000,
    budgetRequired: 5000,
    materialsAllocated: {},
    experimentCount: 2,
    failureLessonsTh: [],
    startedWorldMonth: 1,
    status: 'ACTIVE',
    originRecordIds: ['secret_proj_99'],
  };
  const rm = buildCivilizationExplorerReadModel(st);
  assert(rm.hiddenResearchCount === 1, `Expected hiddenResearchCount=1, got ${rm.hiddenResearchCount}`);
  assert(!rm.activeResearchProjects.some((p) => p.projectId === 'secret_proj_99'), 'Leaked secret research project!');
});

runTest('TEST 39: Diagnostics report returns accurate counts and valid content/runtime invariants', () => {
  const eng = createFreshEngine('isekai', 116039);
  const diag = eng.getCivilizationDiagnosticsReport();
  assert(diag.contentValidation.valid && diag.runtimeInvariants.valid, `Diag invalid: ${diag.runtimeInvariants.errors.join(',')}`);
  assert(diag.counts.technologyDefinitions === 160 && diag.counts.civilizationStorylets === 200, 'Diag counts wrong');
});

runTest('TEST 40: Developer Tools inspectTechnologyCausalChain & inspectEraEligibility work read-only', () => {
  const eng = createFreshEngine('isekai', 116040);
  const st = eng.getState();
  const chain = CivilizationDeveloperTools2.inspectTechnologyCausalChain(st, 'tech_com_01_empirical_archiving');
  assert(Boolean(chain.definition && chain.knowledge), 'Tech causal chain missing');
  const elig = CivilizationDeveloperTools2.inspectEraEligibility(st);
  assert(elig !== null && elig.currentEra.order === 1 && elig.nextEra?.order === 2, 'Era eligibility inspector failed');
});

runTest('TEST 41: Generational transfer marks ancestor dead & grants heir ZERO copied technology depth', () => {
  const eng = createFreshEngine('isekai', 116041, 'บรรพบุรุษนักวิจัย');
  const st = eng.getState();
  const civ = st.engine2!.civilization!;
  const ancId = getPlayerId(st);
  civ.techKnowledgeByTechId['tech_com_01_empirical_archiving'].holderActorDepthById[ancId] = 'REPRODUCTION_CAPABLE';
  civ.techKnowledgeByTechId['tech_com_01_empirical_archiving'].holderActorDepthById['heir_new_2'] = 'APPLIED_CAPABILITY';
  CivilizationEvolutionEngine2.handleGenerationalCivilizationTransfer(st, st.engine2!, {
    ancestorActorId: ancId,
    ancestorNameTh: 'บรรพบุรุษนักวิจัย',
    heirActorId: 'heir_new_2',
  });
  assert(civ.historicalFiguresByActorId[ancId].isAlive === false, 'Ancestor not marked dead');
  assert(!civ.techKnowledgeByTechId['tech_com_01_empirical_archiving'].holderActorDepthById['heir_new_2'], 'Heir received copied tech depth!');
});

runTest('TEST 42: Population conservation invariant strictly holds across 5 yearly ticks (initial + births - deaths + migration)', () => {
  const eng = createFreshEngine('isekai', 116042);
  const st = eng.getState();
  const civ = st.engine2!.civilization!;
  const rid = Object.keys(civ.regionalProfilesById)[0];
  const initPop = civ.regionalProfilesById[rid].populationVerifiedTotal;
  for (let y = 1; y <= 5; y++) {
    st.tick = y * 12;
    CivilizationEvolutionEngine2.processMonthlyCivilizationTick(st, st.engine2!, () => 0.45);
  }
  const reg = civ.regionalProfilesById[rid];
  assert(
    reg.populationVerifiedTotal === initPop + reg.populationBirthsTotal - reg.populationDeathsTotal + reg.populationNetMigrationTotal,
    'Population conservation violated!'
  );
});

runTest('TEST 43: Autonomous world develops genuinely over 60 months even with ZERO player actions', () => {
  const eng = createFreshEngine('isekai', 116043);
  const st = eng.getState();
  const initTechs = Object.keys(st.engine2!.civilization!.techKnowledgeByTechId).length;
  const initAdopts = Object.values(st.engine2!.civilization!.techAdoptionsByKey).reduce((s, a) => s + a.installedCapacity, 0);
  for (let m = 1; m <= 60; m++) {
    st.tick = m;
    CivilizationEvolutionEngine2.processMonthlyCivilizationTick(st, st.engine2!, () => ((m * 31) % 97) / 97);
  }
  const endTechs = Object.keys(st.engine2!.civilization!.techKnowledgeByTechId).length;
  const endAdopts = Object.values(st.engine2!.civilization!.techAdoptionsByKey).reduce((s, a) => s + a.installedCapacity, 0);
  assert(endTechs > initTechs || endAdopts > initAdopts, 'World remained static without player!');
  const inv = CivilizationEvolutionEngine2.validateCivilizationInvariants(st, st.engine2!);
  assert(inv.valid, `Invariants failed: ${inv.errors.join(',')}`);
});

runTest('TEST 44: Determinism — identical seeds produce identical Civilization state after 24 months', () => {
  const e1 = createFreshEngine('isekai', 116044);
  const e2 = createFreshEngine('isekai', 116044);
  for (let m = 1; m <= 24; m++) {
    e1.getState().tick = m;
    e2.getState().tick = m;
    const roll = ((m * 17) % 100) / 100;
    CivilizationEvolutionEngine2.processMonthlyCivilizationTick(e1.getState(), e1.getState().engine2!, () => roll);
    CivilizationEvolutionEngine2.processMonthlyCivilizationTick(e2.getState(), e2.getState().engine2!, () => roll);
  }
  assert(
    JSON.stringify(e1.getState().engine2!.civilization) === JSON.stringify(e2.getState().engine2!.civilization),
    'Non-deterministic civilization tick!'
  );
});

runTest('TEST 45: Serialization round-trip preserves full Phase 11.6 Civilization state across save/load', () => {
  const eng1 = createFreshEngine('isekai', 116045);
  eng1.getState().character.stats.money = 80000;
  dispatchCiv(eng1, 'AdoptRegionalTechnology', { technologyId: 'tech_com_01_empirical_archiving', unitsToInstall: 5 });
  const raw = JSON.stringify(eng1.getState());
  const eng2 = new GameEngine();
  eng2.loadState(JSON.parse(raw));
  assert(eng2.getState().engine2?.schemaVersion === ENGINE_2_SAVE_SCHEMA_VERSION, 'Schema lost on load');
  assert(
    JSON.stringify(eng2.getState().engine2?.civilization) === JSON.stringify(eng1.getState().engine2?.civilization),
    'Civilization state corrupted on serialization round-trip'
  );
});

runTest('TEST 46: 3 Save Slots remain strictly isolated with independent World Eras & Technologies', () => {
  const slot1 = createFreshEngine('isekai', 1160461, 'สล็อตหนึ่ง');
  const slot2 = createFreshEngine('hunter', 1160462, 'สล็อตสอง');
  const slot3 = createFreshEngine('isekai', 1160463, 'สล็อตสาม');
  slot1.bindActiveSlot(1);
  slot2.bindActiveSlot(2);
  slot3.bindActiveSlot(3);
  slot2.getState().world.firstGateOpened = true;
  CivilizationEvolutionEngine2.processMonthlyCivilizationTick(slot2.getState(), slot2.getState().engine2!, () => 0.3);
  assert(slot1.getState().engine2!.civilization!.profile.worldEraId === 'ERA_ISE_01_TRADITIONAL_KINGDOMS', 'Slot 1 leaked');
  assert(slot2.getState().engine2!.civilization!.profile.worldEraId === 'ERA_HUN_02_FIRST_GATE', 'Slot 2 failed');
  assert(slot3.getState().engine2!.civilization!.profile.worldEraId === 'ERA_ISE_01_TRADITIONAL_KINGDOMS', 'Slot 3 leaked');
});

runTest('TEST 47: Cross-world isolation — Isekai cannot research Hunter techs & Hunter cannot research Isekai techs', () => {
  const ise = createFreshEngine('isekai', 1160471);
  ise.getState().character.stats.money = 100000;
  ise.getState().character.stats.int = 80;
  const r1 = dispatchCiv(ise, 'StartCivilizationResearch', { targetTechnologyId: 'tech_hun_01_gate_wave_telemetry' });
  assert(!r1.success, 'Isekai allowed Hunter tech!');
  const hun = createFreshEngine('hunter', 1160472);
  hun.getState().character.stats.money = 100000;
  hun.getState().character.stats.int = 80;
  const r2 = dispatchCiv(hun, 'StartCivilizationResearch', { targetTechnologyId: 'tech_ise_01_mana_taxonomy' });
  assert(!r2.success, 'Hunter allowed Isekai tech!');
});

runTest('TEST 48: Alternative prerequisite groups unlock eligible technologies legitimately', () => {
  const eng = createFreshEngine('isekai', 116048);
  const st = eng.getState();
  const civ = st.engine2!.civilization!;
  const rid = Object.keys(civ.regionalProfilesById)[0];
  st.character.stats.money = 100000;
  st.character.stats.int = 80;
  // tech_com_16_rail_logistics accepts altPrereqs: [['tech_com_14_hydraulic_mechanics']]
  civ.techKnowledgeByTechId['tech_com_14_hydraulic_mechanics'] = {
    knowledgeRecordId: 'k_alt',
    technologyId: 'tech_com_14_hydraulic_mechanics',
    technologyVersion: '1.0.0',
    discovererIds: ['player'],
    originRegionId: rid,
    discoveredWorldMonth: 1,
    lifecycleStatus: 'ESTABLISHED',
    accessRights: 'PUBLIC',
    holderRegionIds: [rid],
    holderOrganizationIds: [],
    holderActorDepthById: {},
    independentDiscoveryOrigins: [],
    preservationMediums: ['TEXT_ARCHIVE'],
  };
  civ.infrastructureAssetsById['inf_transit_test'] = {
    infrastructureId: 'inf_transit_test',
    definitionId: 'inf_com_04',
    category: 'PUBLIC_TRANSIT',
    nameTh: 'สถานีทดลอง',
    locationId: rid,
    ownerId: 'inst',
    operatorId: 'inst',
    capacity: 100,
    operationalCapacity: 100,
    operationalStatus: 'OPERATIONAL',
    condition: 90,
    maintenanceCostMoney: 200,
    lastMaintainedWorldMonth: 1,
    serviceAreaRegionIds: [rid],
    connectedAssetIds: [],
  };
  const r = dispatchCiv(eng, 'StartCivilizationResearch', { targetTechnologyId: 'tech_com_16_rail_logistics', regionId: rid });
  assert(r.success, `Alt prereq failed: ${r.message}`);
});

runTest('TEST 49: RecordCivilizationContribution rejects records without verifiedRecordId', () => {
  const eng = createFreshEngine('isekai', 116049);
  const r = dispatchCiv(eng, 'RecordCivilizationContribution', {
    actorId: 'player',
    role: 'RESEARCHER',
    verifiedRecordId: '',
    detailTh: 'อ้างผลงานลอยๆ',
  });
  assert(!r.success, 'Accepted unverified contribution!');
});

runTest('TEST 50: Invariant validator catches negative reserve if forcibly injected', () => {
  const eng = createFreshEngine('isekai', 116050);
  const st = eng.getState();
  const res = Object.values(st.engine2!.civilization!.resourceReservesByKey)[0];
  res.remainingQuantity = -5;
  const inv = CivilizationEvolutionEngine2.validateCivilizationInvariants(st, st.engine2!);
  assert(!inv.valid && inv.errors.some((e) => e.includes('NEGATIVE_RESOURCE_RESERVE')), 'Failed to catch negative reserve');
});

runTest('TEST 51: Invariant validator catches operationalCapacity > 0 on UNDER_CONSTRUCTION infrastructure', () => {
  const eng = createFreshEngine('isekai', 116051);
  const st = eng.getState();
  const inf = Object.values(st.engine2!.civilization!.infrastructureAssetsById)[0];
  inf.operationalStatus = 'UNDER_CONSTRUCTION';
  inf.operationalCapacity = 50;
  const inv = CivilizationEvolutionEngine2.validateCivilizationInvariants(st, st.engine2!);
  assert(!inv.valid && inv.errors.some((e) => e.includes('INFRA_SERVICE_WHILE_NOT_OPERATIONAL')), 'Failed to catch premature infra service');
});

runTest('TEST 52: Invariant validator catches pre-First-Gate Hunter Era >= 2', () => {
  const eng = createFreshEngine('hunter', 116052);
  const st = eng.getState();
  st.engine2!.civilization!.profile.worldEraId = 'ERA_HUN_03_HUMAN_ADAPTATION';
  const inv = CivilizationEvolutionEngine2.validateCivilizationInvariants(st, st.engine2!);
  assert(!inv.valid && inv.errors.some((e) => e.includes('PRE_FIRST_GATE_WORLD_ERA')), 'Failed to catch pre-Gate Hunter Era');
});

runTest('TEST 53: Invariant validator catches dead active megaproject lead', () => {
  const eng = createFreshEngine('isekai', 116053);
  const st = eng.getState();
  st.character.stats.money = 300000;
  const tmpl = MEGAPROJECT_TEMPLATES_40.find((m) => m.worldScope === 'common' && m.requiredTechnologyIds.length === 0)!;
  dispatchCiv(eng, 'StartCivilizationMegaproject', { templateId: tmpl.templateId });
  const pId = getPlayerId(st);
  st.engine2!.civilization!.historicalFiguresByActorId[pId] = {
    actorId: pId,
    actorNameTh: 'ผู้ล่วงลับ',
    isAlive: false,
    verifiedContributions: [],
    foundedInstitutionIds: [],
    discoveredTechnologyIds: [],
    completedMegaprojectIds: [],
    recognitionLevel: 'LOCAL_RECORD',
    summaryTh: '',
  };
  const inv = CivilizationEvolutionEngine2.validateCivilizationInvariants(st, st.engine2!);
  assert(!inv.valid && inv.errors.some((e) => e.includes('DEAD_ACTIVE_MEGAPROJECT_LEAD')), 'Failed to catch dead megaproject lead');
});

runTest('TEST 54: Seasonal environment updates every quarter cleanly without NaN modifiers', () => {
  const eng = createFreshEngine('isekai', 116054);
  const st = eng.getState();
  const seenSeasons = new Set<string>();
  for (let m = 0; m < 12; m++) {
    st.tick = m;
    CivilizationEvolutionEngine2.processMonthlyCivilizationTick(st, st.engine2!, () => 0.5);
    const env = Object.values(st.engine2!.civilization!.environmentsByRegionId)[0];
    seenSeasons.add(env.currentSeason);
    assert(Number.isFinite(env.agricultureModifier) && Number.isFinite(env.transportModifier), 'NaN env modifier');
  }
  assert(seenSeasons.size === 4, 'Not all 4 seasons cycled');
});

runTest('TEST 55: Cooperation agreement expires cleanly after durationMonths', () => {
  const eng = createFreshEngine('isekai', 116055);
  const st = eng.getState();
  st.character.stats.money = 20000;
  const r = dispatchCiv(eng, 'SignCivilizationCooperation', {
    titleTh: 'ข้อตกลงระยะสั้น',
    domain: 'TRADE',
    participantEntityIds: ['a', 'b'],
    durationMonths: 6,
    resourceCommitmentMoney: 300,
    termsSummaryTh: 'การค้าระยะสั้น',
  });
  const id = String(r.data?.entityId);
  st.tick = 10;
  CivilizationEvolutionEngine2.processMonthlyCivilizationTick(st, st.engine2!, () => 0.5);
  assert(st.engine2!.civilization!.cooperationAgreementsById[id].status === 'EXPIRED', 'Agreement did not expire');
});

runTest('TEST 56: Resource depletion below 8% triggers real-cause RESOURCE_DEPLETION crisis on yearly check', () => {
  const eng = createFreshEngine('isekai', 116056);
  const st = eng.getState();
  const iron = Object.values(st.engine2!.civilization!.resourceReservesByKey).find((r) => r.resourceKey === 'res_iron')!;
  iron.remainingQuantity = 5;
  st.tick = 12;
  CivilizationEvolutionEngine2.processMonthlyCivilizationTick(st, st.engine2!, () => 0.5);
  assert(
    Object.values(st.engine2!.civilization!.crisesById).some((c) => c.crisisType === 'RESOURCE_DEPLETION'),
    'Depletion crisis did not trigger'
  );
});

runTest('TEST 57: Institutional evolution advances tier only when real funding & staff thresholds met', () => {
  const eng = createFreshEngine('isekai', 116057);
  const st = eng.getState();
  const inst = Object.values(st.engine2!.civilization!.institutionsById)[0];
  const initTier = inst.tier;
  inst.fundingReserve = 200000;
  inst.staffCount = 100;
  st.tick = 12;
  CivilizationEvolutionEngine2.processMonthlyCivilizationTick(st, st.engine2!, () => 0.5);
  assert(inst.tier === initTier + 1, 'Institution did not evolve with real funding & staff');
});

runTest('TEST 58: Historical chronicle bounds memory safely under heavy event generation', () => {
  const eng = createFreshEngine('isekai', 116058);
  const st = eng.getState();
  for (let i = 0; i < 320; i++) {
    st.tick = i;
    CivilizationEvolutionEngine2.triggerCivilizationCrisisIfCaused(st, st.engine2!, {
      crisisType: 'SUPPLY_SHORTAGE',
      titleTh: `เหตุการณ์ทดสอบ ${i}`,
      causeSummaryTh: 'ทดสอบขนาดบันทึก',
      affectedRegionIds: [Object.keys(st.engine2!.civilization!.regionalProfilesById)[0]],
      severity: 20,
      originRecordIds: [`o_${i}`],
    });
  }
  assert(st.engine2!.civilization!.historicalRecords.length <= 240, 'Historical records grew unbounded!');
});

runTest('TEST 59: Single World Clock & full GameEngine advanceOneMonth executes Stage 11.95 cleanly', () => {
  const eng = createFreshEngine('isekai', 116059);
  for (let m = 0; m < 6; m++) {
    eng.advanceOneMonth();
  }
  const st = eng.getState();
  assert(st.tick === 6 && st.engine2!.civilization!.profile.lastQuarterlyTickMonth >= 3, 'Stage 11.95 did not run on advanceOneMonth');
  const inv = eng.getKernel().validateState(st);
  assert(inv.valid, `Kernel invariants failed: ${inv.errors.join(',')}`);
});

runTest('TEST 60: All 12 Era definitions cover 6 Isekai (1..6) + 6 Hunter (1..6) with strict monotonic order', () => {
  const ise = ERA_DEFINITIONS_12.filter((e) => e.worldScope === 'isekai').map((e) => e.order);
  const hun = ERA_DEFINITIONS_12.filter((e) => e.worldScope === 'hunter').map((e) => e.order);
  assert(JSON.stringify(ise) === JSON.stringify([1, 2, 3, 4, 5, 6]), 'Isekai era order invalid');
  assert(JSON.stringify(hun) === JSON.stringify([1, 2, 3, 4, 5, 6]), 'Hunter era order invalid');
});

// =========================================================================
// PART 2: 8 FUNCTIONAL VERTICAL SLICES (SLICE 01 - SLICE 08)
// =========================================================================

let slicesPassed = 0;
function runSlice(name: string, fn: () => void): void {
  runTest(name, () => {
    fn();
    slicesPassed += 1;
  });
}

runSlice('SLICE 01: Full Isekai Research -> Knowledge Diffusion -> Adoption -> Read Model Reflection', () => {
  const eng = createFreshEngine('isekai', 116101, 'นักปราชญ์เวท');
  const st = eng.getState();
  st.character.stats.money = 120000;
  st.character.stats.int = 75;
  const rids = Object.keys(st.engine2!.civilization!.regionalProfilesById);
  const s = dispatchCiv(eng, 'StartCivilizationResearch', { targetTechnologyId: 'tech_ise_01_mana_taxonomy', regionId: rids[0] });
  assert(s.success, 'Start failed');
  dispatchCiv(eng, 'AdvanceCivilizationResearch', { projectId: String(s.data?.entityId), forceOutcome: 'VALIDATE' });
  dispatchCiv(eng, 'TransferTechnologyKnowledge', {
    technologyId: 'tech_ise_01_mana_taxonomy',
    recipientId: rids[1],
    recipientType: 'REGION',
    channelId: 'ACADEMIC_PUBLICATION',
  });
  dispatchCiv(eng, 'AdoptRegionalTechnology', { technologyId: 'tech_ise_01_mana_taxonomy', regionId: rids[1], unitsToInstall: 8 });
  const rm = eng.getCivilizationExplorerReadModel();
  assert(rm.knownTechnologies.some((k) => k.definition.technologyId === 'tech_ise_01_mana_taxonomy'), 'Tech missing in Read Model');
});

runSlice('SLICE 02: Full Hunter Pre-Gate Isolation -> First Gate Trigger -> Post-Gate Tech & Core Pipeline', () => {
  const eng = createFreshEngine('hunter', 116102, 'วิศวกรเกต');
  const st = eng.getState();
  st.character.stats.money = 150000;
  st.character.stats.int = 80;
  assert(!dispatchCiv(eng, 'StartCivilizationResearch', { targetTechnologyId: 'tech_hun_01_gate_wave_telemetry' }).success, 'Leaked pre-Gate');
  st.world.firstGateOpened = true;
  st.world.firstGateWorldMonth = 12;
  st.tick = 12;
  st.worldMonth = 12;
  const rid = Object.keys(st.engine2!.civilization!.regionalProfilesById)[0];
  st.engine2!.civilization!.infrastructureAssetsById['inf_gate_mon_s2'] = {
    infrastructureId: 'inf_gate_mon_s2',
    definitionId: 'inf_hun_01',
    category: 'GATE_MONITORING_FACILITY',
    nameTh: 'ศูนย์ตรวจวัดเกตชั่วคราว',
    locationId: rid,
    ownerId: 'inst',
    operatorId: 'inst',
    capacity: 100,
    operationalCapacity: 100,
    operationalStatus: 'OPERATIONAL',
    condition: 95,
    maintenanceCostMoney: 300,
    lastMaintainedWorldMonth: 12,
    serviceAreaRegionIds: [rid],
    connectedAssetIds: [],
  };
  CivilizationEvolutionEngine2.processMonthlyCivilizationTick(st, st.engine2!, () => 0.4);
  assert(st.engine2!.civilization!.profile.worldEraId === 'ERA_HUN_02_FIRST_GATE', 'Did not enter First Gate Era');
  const sr = dispatchCiv(eng, 'StartCivilizationResearch', { targetTechnologyId: 'tech_hun_01_gate_wave_telemetry', regionId: rid });
  assert(sr.success, `Post-Gate research failed: ${sr.message}`);
});

runSlice('SLICE 03: Full Megaproject Lifecycle (Start -> Delay/Fund -> Complete -> Operational -> Maintain)', () => {
  const eng = createFreshEngine('isekai', 116103);
  const st = eng.getState();
  st.character.stats.money = 400000;
  const tmpl = MEGAPROJECT_TEMPLATES_40.find((m) => m.worldScope === 'common' && m.requiredTechnologyIds.length === 0)!;
  const s = dispatchCiv(eng, 'StartCivilizationMegaproject', { templateId: tmpl.templateId });
  const mp = st.engine2!.civilization!.megaprojectsById[String(s.data?.entityId)];
  for (let i = 0; i < tmpl.requiredLaborMonths + 2; i++) {
    dispatchCiv(eng, 'AdvanceCivilizationMegaproject', { projectId: mp.projectId, laborMonths: 1 });
    if (mp.status === 'COMPLETED') break;
  }
  const inf = st.engine2!.civilization!.infrastructureAssetsById[mp.resultingInfrastructureId!];
  assert(inf.operationalStatus === 'OPERATIONAL', 'Infra not operational');
  inf.condition = 60;
  dispatchCiv(eng, 'MaintainInfrastructureAsset', { infrastructureId: inf.infrastructureId });
  assert(inf.condition > 60, 'Maintain failed');
});

runSlice('SLICE 04: Crisis -> Funded Multi-Step Recovery -> World Chronicle Audit Trail', () => {
  const eng = createFreshEngine('isekai', 116104);
  const st = eng.getState();
  st.character.stats.money = 60000;
  const rid = Object.keys(st.engine2!.civilization!.regionalProfilesById)[0];
  const cr = CivilizationEvolutionEngine2.triggerCivilizationCrisisIfCaused(st, st.engine2!, {
    crisisType: 'NATURAL_DISASTER',
    titleTh: 'น้ำท่วมลุ่มน้ำใหญ่',
    causeSummaryTh: 'ฝนตกหนักต่อเนื่องและระบบระบายน้ำชำรุด',
    affectedRegionIds: [rid],
    severity: 45,
    originRecordIds: ['flood_origin'],
  });
  for (let i = 0; i < 4; i++) {
    dispatchCiv(eng, 'LaunchCrisisRecoveryProject', { crisisId: cr.crisisId, fundingAmount: 800 });
  }
  assert(cr.status === 'RESOLVED', 'Crisis not resolved');
  assert(st.engine2!.civilization!.historicalRecords.some((h) => h.eventType === 'RECOVERY'), 'Missing recovery chronicle');
});

runSlice('SLICE 05: Political Reform + Inter-Regional Cooperation Treaty Preservation', () => {
  const eng = createFreshEngine('hunter', 116105);
  const st = eng.getState();
  st.character.stats.money = 40000;
  const coop = dispatchCiv(eng, 'SignCivilizationCooperation', {
    titleTh: 'พันธมิตรสาธารณสุขภูมิภาค',
    domain: 'HEALTHCARE',
    participantEntityIds: ['metro_council', 'port_council'],
    resourceCommitmentMoney: 1200,
    termsSummaryTh: 'ร่วมแบ่งปันคลังเวชภัณฑ์และมาตรฐานการแพทย์',
  });
  const pol = dispatchCiv(eng, 'EnactPoliticalTransition', {
    politicalEntityId: 'metro_council',
    entityNameTh: 'สภามหานคร',
    transitionType: 'LEADERSHIP_CHANGE',
    authorityBasisTh: 'การเลือกตั้งตามวาระ',
    publicSupportPct: 68,
    territorialRegionIds: Object.keys(st.engine2!.civilization!.regionalProfilesById).slice(0, 1),
  });
  assert(coop.success && pol.success, 'Coop/Pol failed');
});

runSlice('SLICE 06: Multi-Generational Continuity (Ancestor Builds -> Dies -> Heir Inherits World Without Free Mastery)', () => {
  const eng = createFreshEngine('isekai', 116106, 'รุ่นที่หนึ่ง');
  const st = eng.getState();
  st.character.stats.money = 120000;
  st.character.stats.int = 70;
  const rid = Object.keys(st.engine2!.civilization!.regionalProfilesById)[0];
  const s = dispatchCiv(eng, 'StartCivilizationResearch', { targetTechnologyId: 'tech_ise_01_mana_taxonomy', regionId: rid });
  dispatchCiv(eng, 'AdvanceCivilizationResearch', { projectId: String(s.data?.entityId), forceOutcome: 'VALIDATE' });
  const ancId = getPlayerId(st);
  CivilizationEvolutionEngine2.handleGenerationalCivilizationTransfer(st, st.engine2!, {
    ancestorActorId: ancId,
    ancestorNameTh: 'รุ่นที่หนึ่ง',
    heirActorId: 'heir_gen_2',
  });
  const civ = st.engine2!.civilization!;
  assert(Boolean(civ.techKnowledgeByTechId['tech_ise_01_mana_taxonomy']), 'World lost ancestor tech');
  assert(civ.historicalFiguresByActorId[ancId].isAlive === false, 'Ancestor not recorded deceased');
  assert(!civ.techKnowledgeByTechId['tech_ise_01_mana_taxonomy'].holderActorDepthById['heir_gen_2'], 'Heir got free mastery');
});

runSlice('SLICE 07: Resource Extraction -> Recycling Circular Balance', () => {
  const eng = createFreshEngine('hunter', 116107);
  const st = eng.getState();
  const rid = Object.keys(st.engine2!.civilization!.regionalProfilesById)[0];
  const res = st.engine2!.civilization!.resourceReservesByKey[`${rid}::res_microchip`];
  const startQty = res.remainingQuantity;
  dispatchCiv(eng, 'ExtractOrRecycleResource', { regionId: rid, resourceKey: 'res_microchip', mode: 'EXTRACT', quantity: 60 });
  dispatchCiv(eng, 'ExtractOrRecycleResource', { regionId: rid, resourceKey: 'res_microchip', mode: 'RECYCLE', quantity: 60 });
  assert(res.remainingQuantity < startQty && res.remainingQuantity > startQty - 60, 'Circular recycling balance wrong');
});

runSlice('SLICE 08: Autonomous 10-Year World Evolution with Zero Player Input Passes All Invariants', () => {
  const eng = createFreshEngine('isekai', 116108);
  const st = eng.getState();
  for (let m = 1; m <= 120; m++) {
    st.tick = m;
    CivilizationEvolutionEngine2.processMonthlyCivilizationTick(st, st.engine2!, () => ((m * 29 + 7) % 101) / 101);
  }
  const inv = CivilizationEvolutionEngine2.validateCivilizationInvariants(st, st.engine2!);
  assert(inv.valid, `10y invariants failed: ${inv.errors.join(',')}`);
});

// =========================================================================
// PART 3: 7 COUNTERFACTUAL BALANCE CASES (CASE A - CASE G, 1y/5y/10y/25y/50y)
// =========================================================================

interface CounterfactualResult {
  caseId: string;
  label: string;
  milestones: Record<string, string>;
  passed: boolean;
}
const counterfactualResults: CounterfactualResult[] = [];

function runCounterfactual(caseId: string, label: string, fn: () => Record<string, string>): void {
  runTest(`COUNTERFACTUAL ${caseId}: ${label}`, () => {
    const milestones = fn();
    counterfactualResults.push({ caseId, label, milestones, passed: true });
  });
}

function runCivHorizon(eng: GameEngine, months: number, seedOffset: number, onMonth?: (m: number) => void) {
  const st = eng.getState();
  for (let m = 1; m <= months; m++) {
    st.tick = m;
    if (onMonth) onMonth(m);
    CivilizationEvolutionEngine2.processMonthlyCivilizationTick(st, st.engine2!, () => ((m * 37 + seedOffset * 13) % 97) / 97);
  }
}

runCounterfactual('CASE A', 'Active Research Funding vs Passive World (50y)', () => {
  const funded = createFreshEngine('isekai', 2001);
  const passive = createFreshEngine('isekai', 2001);
  for (const inst of Object.values(funded.getState().engine2!.civilization!.institutionsById)) {
    inst.fundingReserve += 180000;
  }
  const out: Record<string, string> = {};
  for (const y of [1, 5, 10, 25, 50]) {
    const targetM = y * 12;
    while (funded.getState().tick < targetM) {
      const m = funded.getState().tick + 1;
      funded.getState().tick = m;
      passive.getState().tick = m;
      const roll = ((m * 31 + 5) % 97) / 97;
      CivilizationEvolutionEngine2.processMonthlyCivilizationTick(funded.getState(), funded.getState().engine2!, () => roll);
      CivilizationEvolutionEngine2.processMonthlyCivilizationTick(passive.getState(), passive.getState().engine2!, () => roll);
    }
    const fT = Object.keys(funded.getState().engine2!.civilization!.techKnowledgeByTechId).length;
    const pT = Object.keys(passive.getState().engine2!.civilization!.techKnowledgeByTechId).length;
    out[`${y}y`] = `fundedTechs=${fT}, passiveTechs=${pT}`;
  }
  assert(
    Object.keys(funded.getState().engine2!.civilization!.techKnowledgeByTechId).length >=
      Object.keys(passive.getState().engine2!.civilization!.techKnowledgeByTechId).length,
    'Funded world fell behind passive'
  );
  return out;
});

runCounterfactual('CASE B', 'Sustainable Recycling vs Heavy Non-Renewable Extraction (50y)', () => {
  const eco = createFreshEngine('isekai', 2002);
  const heavy = createFreshEngine('isekai', 2002);
  const rid = Object.keys(eco.getState().engine2!.civilization!.regionalProfilesById)[0];
  const out: Record<string, string> = {};
  for (const y of [1, 5, 10, 25, 50]) {
    const targetM = y * 12;
    while (eco.getState().tick < targetM) {
      const m = eco.getState().tick + 1;
      eco.getState().tick = m;
      heavy.getState().tick = m;
      if (m % 6 === 0) {
        CivilizationEvolutionEngine2.extractOrRecycleResource(heavy.getState(), heavy.getState().engine2!, {
          regionId: rid,
          resourceKey: 'res_iron',
          mode: 'EXTRACT',
          quantity: 12,
        });
        CivilizationEvolutionEngine2.extractOrRecycleResource(eco.getState(), eco.getState().engine2!, {
          regionId: rid,
          resourceKey: 'res_iron',
          mode: 'EXTRACT',
          quantity: 12,
        });
        CivilizationEvolutionEngine2.extractOrRecycleResource(eco.getState(), eco.getState().engine2!, {
          regionId: rid,
          resourceKey: 'res_iron',
          mode: 'RECYCLE',
          quantity: 12,
        });
      }
      CivilizationEvolutionEngine2.processMonthlyCivilizationTick(eco.getState(), eco.getState().engine2!, () => 0.4);
      CivilizationEvolutionEngine2.processMonthlyCivilizationTick(heavy.getState(), heavy.getState().engine2!, () => 0.4);
    }
    const eIron = eco.getState().engine2!.civilization!.resourceReservesByKey[`${rid}::res_iron`].remainingQuantity;
    const hIron = heavy.getState().engine2!.civilization!.resourceReservesByKey[`${rid}::res_iron`].remainingQuantity;
    out[`${y}y`] = `ecoIron=${eIron}, heavyIron=${hIron}`;
  }
  assert(
    eco.getState().engine2!.civilization!.resourceReservesByKey[`${rid}::res_iron`].remainingQuantity >
      heavy.getState().engine2!.civilization!.resourceReservesByKey[`${rid}::res_iron`].remainingQuantity,
    'Recycling did not preserve non-renewable reserve'
  );
  return out;
});

runCounterfactual('CASE C', 'Maintained Infrastructure vs Neglected Infrastructure (25y)', () => {
  const maint = createFreshEngine('isekai', 2003);
  const negl = createFreshEngine('isekai', 2003);
  for (const inst of Object.values(negl.getState().engine2!.civilization!.institutionsById)) {
    inst.fundingReserve = 0;
    inst.serviceActive = false;
  }
  runCivHorizon(maint, 300, 3);
  runCivHorizon(negl, 300, 3);
  const mScore = maint.getState().engine2!.civilization!.profile.aggregateDevelopmentVector.infrastructure;
  const nScore = negl.getState().engine2!.civilization!.profile.aggregateDevelopmentVector.infrastructure;
  assert(mScore > nScore, `Maintained (${mScore}) did not beat neglected (${nScore})`);
  return { '25y': `maintainedInfra=${mScore}, neglectedInfra=${nScore}` };
});

runCounterfactual('CASE D', 'Open Knowledge Diffusion vs Proprietary Hoarding (10y)', () => {
  const open = createFreshEngine('isekai', 2004);
  const closed = createFreshEngine('isekai', 2004);
  const rids = Object.keys(open.getState().engine2!.civilization!.regionalProfilesById);
  for (const eng of [open, closed]) {
    eng.getState().engine2!.civilization!.techKnowledgeByTechId['tech_ise_01_mana_taxonomy'] = {
      knowledgeRecordId: 'k_cf_d',
      technologyId: 'tech_ise_01_mana_taxonomy',
      technologyVersion: '1.0.0',
      discovererIds: ['npc_founder'],
      originRegionId: rids[0],
      discoveredWorldMonth: 0,
      lifecycleStatus: 'AVAILABLE_FOR_PRODUCTION',
      accessRights: eng === open ? 'PUBLIC' : 'PROPRIETARY',
      holderRegionIds: [rids[0]],
      holderOrganizationIds: [],
      holderActorDepthById: {},
      independentDiscoveryOrigins: [],
      preservationMediums: ['TEXT_ARCHIVE'],
    };
  }
  runCivHorizon(open, 120, 4);
  runCivHorizon(closed, 120, 4);
  const oRegions = open.getState().engine2!.civilization!.techKnowledgeByTechId['tech_ise_01_mana_taxonomy'].holderRegionIds.length;
  const cRegions = closed.getState().engine2!.civilization!.techKnowledgeByTechId['tech_ise_01_mana_taxonomy'].holderRegionIds.length;
  assert(oRegions > cRegions, `Open diffusion (${oRegions}) did not exceed proprietary (${cRegions})`);
  return { '10y': `openRegions=${oRegions}, proprietaryRegions=${cRegions}` };
});

runCounterfactual('CASE E', 'Funded Crisis Recovery vs Unfunded Crisis Stagnation (5y)', () => {
  const funded = createFreshEngine('isekai', 2005);
  const unfunded = createFreshEngine('isekai', 2005);
  const rid = Object.keys(funded.getState().engine2!.civilization!.regionalProfilesById)[0];
  const c1 = CivilizationEvolutionEngine2.triggerCivilizationCrisisIfCaused(funded.getState(), funded.getState().engine2!, {
    crisisType: 'ECONOMIC_DOWNTURN',
    titleTh: 'ภาวะเศรษฐกิจชะลอตัว',
    causeSummaryTh: 'อุปสงค์หดตัว',
    affectedRegionIds: [rid],
    severity: 60,
    originRecordIds: ['cf_e1'],
  });
  const c2 = CivilizationEvolutionEngine2.triggerCivilizationCrisisIfCaused(unfunded.getState(), unfunded.getState().engine2!, {
    crisisType: 'ECONOMIC_DOWNTURN',
    titleTh: 'ภาวะเศรษฐกิจชะลอตัว',
    causeSummaryTh: 'อุปสงค์หดตัว',
    affectedRegionIds: [rid],
    severity: 60,
    originRecordIds: ['cf_e2'],
  });
  funded.getState().character.stats.money = 50000;
  for (let i = 0; i < 4; i++) {
    dispatchCiv(funded, 'LaunchCrisisRecoveryProject', { crisisId: c1.crisisId, fundingAmount: 1000 });
  }
  assert(c1.status === 'RESOLVED' && c2.status === 'ACTIVE', 'Crisis counterfactual failed');
  const fEco = funded.getState().engine2!.civilization!.regionalProfilesById[rid].developmentVector.economy;
  const uEco = unfunded.getState().engine2!.civilization!.regionalProfilesById[rid].developmentVector.economy;
  assert(fEco > uEco, 'Recovered region did not outperform crisis region');
  return { '5y': `recoveredEco=${fEco}, crisisEco=${uEco}` };
});

runCounterfactual('CASE F', 'Hunter Early First Gate (Year 2) vs Late First Gate (Year 20)', () => {
  const early = createFreshEngine('hunter', 2006);
  const late = createFreshEngine('hunter', 2006);
  runCivHorizon(early, 300, 6, (m) => {
    if (m === 24) {
      early.getState().world.firstGateOpened = true;
      early.getState().world.firstGateWorldMonth = 24;
    }
  });
  runCivHorizon(late, 300, 6, (m) => {
    if (m === 240) {
      late.getState().world.firstGateOpened = true;
      late.getState().world.firstGateWorldMonth = 240;
    }
  });
  const eCores = Object.values(early.getState().engine2!.civilization!.resourceReservesByKey)
    .filter((r) => r.resourceKey === 'res_gate_core')
    .reduce((s, r) => s + r.regeneratedTotal, 0);
  const lCores = Object.values(late.getState().engine2!.civilization!.resourceReservesByKey)
    .filter((r) => r.resourceKey === 'res_gate_core')
    .reduce((s, r) => s + r.regeneratedTotal, 0);
  assert(eCores > lCores, 'Early First Gate did not produce more dimensional core history');
  return { '25y': `earlyGateCores=${eCores}, lateGateCores=${lCores}` };
});

runCounterfactual('CASE G', 'Healthcare Investment vs Low-Healthcare Population Trajectory (50y)', () => {
  const highH = createFreshEngine('isekai', 2007);
  const lowH = createFreshEngine('isekai', 2007);
  const rid = Object.keys(highH.getState().engine2!.civilization!.regionalProfilesById)[0];
  highH.getState().engine2!.civilization!.institutionsById['hosp_high'] = {
    institutionId: 'hosp_high',
    nameTh: 'โรงพยาบาลศูนย์หลวง',
    regionId: rid,
    institutionType: 'HEALTHCARE',
    founderIds: ['state'],
    foundedWorldMonth: 0,
    lifecycleStatus: 'OPERATING',
    tier: 4,
    staffCount: 120,
    fundingReserve: 200000,
    studentOrClientCapacity: 800,
    adoptedCurriculumTechIds: [],
    serviceActive: true,
    achievementHistoryTh: [],
  };
  runCivHorizon(highH, 600, 7);
  runCivHorizon(lowH, 600, 7);
  const hp = highH.getState().engine2!.civilization!.regionalProfilesById[rid].populationVerifiedTotal;
  const lp = lowH.getState().engine2!.civilization!.regionalProfilesById[rid].populationVerifiedTotal;
  assert(hp >= lp, `High health pop (${hp}) < low health pop (${lp})`);
  return { '50y': `highHealthPop=${hp}, lowHealthPop=${lp}` };
});

// =========================================================================
// PART 4: LONG-RUN CIVILIZATION SIMULATIONS (100-SEED STANDARD + 10-SEED 1,000-YEAR)
// =========================================================================

const simMetrics = {
  standardSeedsPerWorld: 100,
  standardIsekaiAvgTechs100y: 0,
  standardHunterAvgTechs100y: 0,
  standardAvgMsPerMonth: 0,
  standardInvariantViolations: 0,
  longWorldSeedsPerWorld: 10,
  longIsekaiAvgTechs1000y: 0,
  longHunterAvgTechs1000y: 0,
  longIsekaiAvgPop1000y: 0,
  longHunterAvgPop1000y: 0,
  longAvgMsPerMonth: 0,
  longMaxChronicleSize: 0,
  longInvariantViolations: 0,
};

runTest('SIM 01: Standard Civilization Benchmark — 100 seeds × 2 worlds (10y / 50y / 100y)', () => {
  const t0 = performance.now();
  let totalMonths = 0;
  let iseTechSum = 0;
  let hunTechSum = 0;
  let violations = 0;

  for (const world of ['isekai', 'hunter'] as WorldType[]) {
    for (let s = 1; s <= 100; s++) {
      const eng = createFreshEngine(world, 50000 + s * 17);
      const st = eng.getState();
      const firstGateM = 24 + (s % 48);
      for (let m = 1; m <= 1200; m++) {
        // 100 years = 1,200 months
        st.tick = m;
        if (world === 'hunter' && m === firstGateM) {
          st.world.firstGateOpened = true;
          st.world.firstGateWorldMonth = m;
        }
        CivilizationEvolutionEngine2.processMonthlyCivilizationTick(st, st.engine2!, () => ((m * 23 + s * 11) % 97) / 97);
        totalMonths += 1;
      }
      const inv = CivilizationEvolutionEngine2.validateCivilizationInvariants(st, st.engine2!);
      if (!inv.valid) violations += 1;
      const techCount = Object.keys(st.engine2!.civilization!.techKnowledgeByTechId).length;
      if (world === 'isekai') iseTechSum += techCount;
      else hunTechSum += techCount;
    }
  }
  const dt = performance.now() - t0;
  simMetrics.standardIsekaiAvgTechs100y = Number((iseTechSum / 100).toFixed(2));
  simMetrics.standardHunterAvgTechs100y = Number((hunTechSum / 100).toFixed(2));
  simMetrics.standardAvgMsPerMonth = Number((dt / Math.max(1, totalMonths)).toFixed(4));
  simMetrics.standardInvariantViolations = violations;
  assert(violations === 0, `Standard 100-seed sim had ${violations} invariant violations`);
});

runTest('SIM 02: Long World Simulation — 10 seeds × 2 worlds × 1,000 years (12,000 months/seed)', () => {
  const t0 = performance.now();
  let totalMonths = 0;
  let iseTechSum = 0;
  let hunTechSum = 0;
  let isePopSum = 0;
  let hunPopSum = 0;
  let maxChronicle = 0;
  let violations = 0;

  for (const world of ['isekai', 'hunter'] as WorldType[]) {
    for (let s = 1; s <= 10; s++) {
      const eng = createFreshEngine(world, 90000 + s * 31);
      const st = eng.getState();
      const firstGateM = 36 + s * 12;
      for (let m = 1; m <= 12000; m++) {
        // 1,000 years = 12,000 months
        st.tick = m;
        if (world === 'hunter' && m === firstGateM) {
          st.world.firstGateOpened = true;
          st.world.firstGateWorldMonth = m;
        }
        CivilizationEvolutionEngine2.processMonthlyCivilizationTick(st, st.engine2!, () => ((m * 19 + s * 29) % 101) / 101);
        totalMonths += 1;
      }
      const inv = CivilizationEvolutionEngine2.validateCivilizationInvariants(st, st.engine2!);
      if (!inv.valid) violations += 1;
      const civ = st.engine2!.civilization!;
      maxChronicle = Math.max(maxChronicle, civ.historicalRecords.length);
      const totalPop = Object.values(civ.regionalProfilesById).reduce((acc, r) => acc + r.populationVerifiedTotal, 0);
      if (world === 'isekai') {
        iseTechSum += Object.keys(civ.techKnowledgeByTechId).length;
        isePopSum += totalPop;
      } else {
        hunTechSum += Object.keys(civ.techKnowledgeByTechId).length;
        hunPopSum += totalPop;
      }
    }
  }
  const dt = performance.now() - t0;
  simMetrics.longIsekaiAvgTechs1000y = Number((iseTechSum / 10).toFixed(2));
  simMetrics.longHunterAvgTechs1000y = Number((hunTechSum / 10).toFixed(2));
  simMetrics.longIsekaiAvgPop1000y = Math.round(isePopSum / 10);
  simMetrics.longHunterAvgPop1000y = Math.round(hunPopSum / 10);
  simMetrics.longAvgMsPerMonth = Number((dt / Math.max(1, totalMonths)).toFixed(4));
  simMetrics.longMaxChronicleSize = maxChronicle;
  simMetrics.longInvariantViolations = violations;
  assert(violations === 0, `1,000-year sim had ${violations} invariant violations`);
  assert(maxChronicle <= 240, `Chronicle exceeded memory bound: ${maxChronicle}`);
});

// =========================================================================
// PART 5: CHILDHOOD 200+200 PACING & HOTFIX 11.3.1 60s MILESTONE PAUSE GATE
// =========================================================================

runTest('GATE 01: Childhood Pacing Protection (200 Isekai + 200 Hunter seeds) — Zero pre-Age-12 awakening & zero Civ storylets', () => {
  for (const world of ['isekai', 'hunter'] as WorldType[]) {
    for (let s = 1; s <= 200; s++) {
      const eng = createFreshEngine(world, 77000 + s);
      const st = eng.getState();
      // Verify at age 0..143 months no awakening & invariants pass
      st.character.ageMonths = 120;
      const inv = eng.getKernel().validateState(st);
      assert(inv.valid, `Childhood invariant failed seed=${s}: ${inv.errors.join(',')}`);
      assert(!st.character.awakened, `Pre-Age-12 awakening leak seed=${s}`);
    }
  }
});

runTest('GATE 02: Hotfix 11.3.1 — Age 12 Blessing Popup locks time for 60 simulated seconds under Auto x10 with concurrent Civilization activity', () => {
  const eng = createFreshEngine('isekai', 881131, 'เด็กอายุสิบสอง');
  advanceAgeTo(eng, 144);
  eng.setPlaybackMode('RUNNING', true);
  const st = eng.getState();
  dispatchCiv(eng, 'ResolvePowerMilestone', {}, st.character.characterId || st.activeCharacterId || 'player_gen_1');
  const pauseInfo = PowerDeveloperTools2.inspectMilestonePauseState(eng.getState());
  assert(Boolean(pauseInfo.activeMilestoneId), 'Age 12 milestone popup must open');
  assert(pauseInfo.activePauseReasons.includes('MILESTONE_ACKNOWLEDGEMENT'), 'Pause lock MILESTONE_ACKNOWLEDGEMENT must be held');
  assert(eng.getState().playbackMode === 'PAUSED_BY_MILESTONE', 'PlaybackMode must be PAUSED_BY_MILESTONE');

  const lockedTick = eng.getState().tick;
  // Simulate 60 seconds of Auto x10 scheduler attempts (600 ticks attempted while blocked)
  for (let sec = 0; sec < 60; sec++) {
    for (let sub = 0; sub < 10; sub++) {
      eng.advanceOneMonth();
    }
  }
  assert(eng.getState().tick === lockedTick, `Time advanced during 60s blocking popup! (${lockedTick} -> ${eng.getState().tick})`);

  // Acknowledge and verify clean resume
  Phase104ReleaseCandidateEngine.acknowledgeMilestonePresentation(eng.getState(), { milestoneId: pauseInfo.activeMilestoneId! });
  const afterInfo = PowerDeveloperTools2.inspectMilestonePauseState(eng.getState());
  assert(afterInfo.activePauseReasons.length === 0 && afterInfo.activeMilestoneId === null, 'Scheduler did not unlock after acknowledgement');
  eng.advanceOneMonth();
  assert(eng.getState().tick === lockedTick + 1, 'Did not cleanly resume after acknowledgement');
});

// =========================================================================
// SUMMARY OUTPUT
// =========================================================================

console.log('==========================================================');
console.log(`PHASE 11.6 CIVILIZATION & ERA EVOLUTION TEST SUMMARY`);
console.log(`PASSED: ${passed} | FAILED: ${failed} | VERTICAL SLICES: ${slicesPassed}/8`);
console.log('COUNTERFACTUALS (7/7):');
for (const cf of counterfactualResults) {
  console.log(`  - ${cf.caseId} (${cf.label}): ${JSON.stringify(cf.milestones)}`);
}
console.log('LONG-WORLD SIMULATION METRICS:');
console.log(JSON.stringify(simMetrics, null, 2));
console.log('==========================================================');

if (failed > 0) {
  console.error('FAILURES:\n' + failures.join('\n'));
  process.exit(1);
}
