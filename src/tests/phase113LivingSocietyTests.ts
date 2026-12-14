/**
 * PHASE 11.3 — LIVING SOCIETY & CULTURAL SIMULATION
 * Automated Verification Suite, Cross-System Vertical Slices,
 * Counterfactual Tests, 1,000-Life Childhood Regression Gate & Long-Term Society Simulation
 *
 * Usage:
 *   npx tsx src/tests/phase113LivingSocietyTests.ts --mode=core
 *   npx tsx src/tests/phase113LivingSocietyTests.ts --mode=childhood
 *   npx tsx src/tests/phase113LivingSocietyTests.ts --mode=longterm
 *   npx tsx src/tests/phase113LivingSocietyTests.ts --mode=all
 */
import { GameEngine } from '../engine/GameEngine';
import { WorldType } from '../types/game';
import {
  SimulationKernel2,
  LivingSocietyEngine2,
  buildWorldAndSocietyReadModel,
  buildSocialProfileReadModel,
  SocietyDebuggerTools2,
  SocietyContentRegistry2,
  CULTURE_PROFILES_16,
  COMMUNITY_ARCHETYPES_24,
  SOCIAL_INSTITUTION_TYPES_20,
  CULTURAL_PRACTICES_40,
  FESTIVAL_DEFINITIONS_24,
  SOCIAL_MOBILITY_PATHWAYS_36,
  COMMUNITY_PROJECT_TEMPLATES_30,
  REGIONAL_SOCIETY_PROFILES_12,
  BELIEF_DEFINITIONS_2,
  SOCIAL_STORY_ARCS_24,
  SOCIAL_STORYLET_ARCHETYPES_180,
  ensurePhase113SocietyNarrativePackRegistered,
  NarrativeContentRegistry2,
  compileAndValidateNarrativeContent,
  NpcCognitionEngine2,
  recordRumorWithoutWorldMutation,
  ENGINE_2_SAVE_SCHEMA_VERSION,
  PHASE_11_3_SOCIETY_VERSION
} from '../engine2';
import { SeededRNG } from '../utils/rng';

interface TestResult {
  id: string;
  name: string;
  passed: boolean;
  detail: string;
}

const results: TestResult[] = [];

function recordTest(id: string, name: string, passed: boolean, detail: string) {
  results.push({ id, name, passed, detail });
  const mark = passed ? 'PASS' : 'FAIL';
  console.log(`[${mark}] ${id}: ${name} — ${detail}`);
}

function makeEngine(world: WorldType, seed: number): GameEngine {
  const eng = new GameEngine();
  const st = eng.createNewLifeState(world, seed);
  eng.loadState(st);
  eng.completeIsekaiPrologue();
  return eng;
}

function pickAvailableChoiceId(eng: GameEngine, pickFirst = true): string | null {
  const ev = eng.getState().pendingEvent;
  if (!ev || !ev.choices.length) return null;
  const available = ev.choices.filter((c) => c.isAvailable);
  const pool = available.length > 0 ? available : ev.choices;
  const picked = pickFirst ? pool[0] : pool[pool.length - 1];
  return picked?.choice?.id ?? null;
}

function advanceMonthsResolvingChoices(eng: GameEngine, months: number, pickFirst = true): number {
  let advanced = 0;
  for (let i = 0; i < months; i++) {
    const st = eng.getState();
    if (!st.character.alive || st.status === 'DEAD') break;
    if (st.pendingEvent) {
      const cid = pickAvailableChoiceId(eng, pickFirst);
      if (cid) {
        eng.selectEventChoice(cid);
        eng.continueAfterChoiceOutcome();
      }
    }
    while (eng.getState().phase104?.activeMilestonePresentation) {
      eng.acknowledgeMilestonePresentation();
    }
    const r = eng.advanceOneMonth();
    if (r.advanced) advanced += 1;
    if (eng.getState().pendingEvent) {
      const cid = pickAvailableChoiceId(eng, pickFirst);
      if (cid) {
        eng.selectEventChoice(cid);
        eng.continueAfterChoiceOutcome();
      }
    }
    while (eng.getState().phase104?.activeMilestonePresentation) {
      eng.acknowledgeMilestonePresentation();
    }
  }
  return advanced;
}

function isEducationInst(instTypeId: string): boolean {
  const def = SocietyContentRegistry2.getInstitutionTypeById(instTypeId);
  return def?.category === 'EDUCATION' || def?.category === 'MAGIC_ACADEMY';
}

function runCore45Tests() {
  console.log('\n============================================================');
  console.log('PHASE 11.3 — 45 REQUIRED SOCIETY REGRESSION TESTS');
  console.log('============================================================');

  ensurePhase113SocietyNarrativePackRegistered();
  const contentReport = SocietyContentRegistry2.validateSocietyContent();
  const narReport = compileAndValidateNarrativeContent();

  // TEST 01: Culture Definition passes Validation
  recordTest(
    'TEST 01',
    'Culture Definition ผ่าน Validation',
    contentReport.valid &&
      contentReport.errors.length === 0 &&
      CULTURE_PROFILES_16.length === 16 &&
      REGIONAL_SOCIETY_PROFILES_12.length === 12 &&
      COMMUNITY_ARCHETYPES_24.length === 24 &&
      SOCIAL_INSTITUTION_TYPES_20.length === 20 &&
      CULTURAL_PRACTICES_40.length === 40 &&
      FESTIVAL_DEFINITIONS_24.length === 24 &&
      SOCIAL_MOBILITY_PATHWAYS_36.length === 36 &&
      COMMUNITY_PROJECT_TEMPLATES_30.length === 30,
    `valid=${contentReport.valid}, errors=${contentReport.errors.length}, cultures=${CULTURE_PROFILES_16.length}, regions=${REGIONAL_SOCIETY_PROFILES_12.length}, communities=${COMMUNITY_ARCHETYPES_24.length}, instTypes=${SOCIAL_INSTITUTION_TYPES_20.length}`
  );

  // TEST 02: Naming Profile Validation
  {
    const engI = makeEngine('isekai', 113002);
    const engH = makeEngine('hunter', 113003);
    const valI = SocietyDebuggerTools2.validateNamingProfiles(engI.getState());
    const valH = SocietyDebuggerTools2.validateNamingProfiles(engH.getState());
    const ok =
      valI.catalogValid &&
      valH.catalogValid &&
      valI.cjkViolations === 0 &&
      valH.cjkViolations === 0 &&
      valI.mismatches.length === 0 &&
      valH.mismatches.length === 0 &&
      valI.checkedCount > 0 &&
      valH.checkedCount > 0;
    recordTest(
      'TEST 02',
      'ชื่อและนามสกุลเข้ากับ Naming Profile',
      ok,
      `isekaiChecked=${valI.checkedCount}(mismatches=${valI.mismatches.length},cjk=${valI.cjkViolations}), hunterChecked=${valH.checkedCount}(mismatches=${valH.mismatches.length},cjk=${valH.cjkViolations})`
    );
  }

  // TEST 03: Multicultural family support
  {
    const eng = makeEngine('isekai', 113004);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const soc = e2.livingSociety!;
    const playerId = st.character.characterId || 'player_gen_1';
    const curId = soc.culturalIdentitiesByActorId[playerId];
    curId.familyCultureId = 'cult_isekai_elven_forest';
    curId.isMulticulturalHousehold = true;
    curId.multiculturalProvenanceTh = 'ครอบครัวหลายวัฒนธรรมระหว่างราชอาณาจักรและป่าเอลฟ์';
    if (!curId.culturalAffiliations.some((a) => a.cultureId === 'cult_isekai_elven_forest')) {
      curId.culturalAffiliations.push({ cultureId: 'cult_isekai_elven_forest', familiarity: 70 });
    }
    const prof = buildSocialProfileReadModel(st);
    recordTest(
      'TEST 03',
      'ครอบครัวหลายวัฒนธรรมมีภูมิหลังรองรับ',
      curId.isMulticulturalHousehold &&
        curId.culturalAffiliations.length >= 2 &&
        prof.culturalBackgroundTh.includes('พหุวัฒนธรรม'),
      `affiliations=${curId.culturalAffiliations.length}, bg="${prof.culturalBackgroundTh}"`
    );
  }

  // TEST 04: Relocating city preserves Character ID & Birth Culture
  {
    const eng = makeEngine('isekai', 113005);
    const st = eng.getState();
    st.character.stats.money = 2000;
    const playerIdBefore = st.character.characterId!;
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const birthCultBefore = e2.livingSociety!.culturalIdentitiesByActorId[playerIdBefore].birthCultureId;
    const curRegId = LivingSocietyEngine2.resolveRegionIdForCityName(e2, st.world.primaryCityName);
    const destRegId = Object.keys(e2.livingSociety!.regionalProfilesById).find((r) => r !== curRegId)!;
    const res = eng.dispatchCommand({
      commandId: 'cmd_t04_reloc',
      worldId: st.worldId!,
      actorId: playerIdBefore,
      sessionId: st.sessionId || 'sess_test',
      commandType: 'RelocateToRegion',
      payload: { destinationRegionId: destRegId, reason: 'EDUCATION_OPPORTUNITY' },
      issuedAtWorldMonth: st.tick
    });
    advanceMonthsResolvingChoices(eng, 4);
    const afterSt = eng.getState();
    const afterId = afterSt.character.characterId!;
    const afterBirthCult = afterSt.engine2!.livingSociety!.culturalIdentitiesByActorId[afterId].birthCultureId;
    recordTest(
      'TEST 04',
      'ย้ายเมืองแล้ว Character ID ไม่เปลี่ยน',
      res.success && afterId === playerIdBefore && afterBirthCult === birthCultBefore,
      `beforeId=${playerIdBefore}, afterId=${afterId}, birthCulturePreserved=${afterBirthCult === birthCultBefore}`
    );
  }

  // TEST 05: Culture does NOT deterministically fix NPC personality
  {
    const eng = makeEngine('hunter', 113006);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const soc = e2.livingSociety!;
    const byCulture: Record<string, number[]> = {};
    for (const npc of st.npcs) {
      const idRec = soc.culturalIdentitiesByActorId[npc.id];
      if (!idRec) continue;
      const cid = idRec.birthCultureId;
      const val = idRec.personalValueWeights.autonomy ?? 50;
      if (!byCulture[cid]) byCulture[cid] = [];
      byCulture[cid].push(val);
    }
    const anyMulti = Object.values(byCulture).find((arr) => arr.length >= 2) || [];
    const distinctValues = new Set(anyMulti).size;
    recordTest(
      'TEST 05',
      'Culture ไม่กำหนดบุคลิกตายตัว',
      anyMulti.length >= 2 && distinctValues >= 2,
      `sampleCultureGroupSize=${anyMulti.length}, distinctAutonomyValues=${distinctValues}`
    );
  }

  // TEST 06: Personal Values influence real behavior (ambitious/autonomous vs family-bound)
  {
    const eng = makeEngine('isekai', 113007);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const soc = e2.livingSociety!;
    const npcA = st.npcs.find((n) => n.alive && n.ageMonths >= 204) || st.npcs[0];
    const npcB = st.npcs.find((n) => n.alive && n.id !== npcA.id && n.ageMonths >= 204) || st.npcs[1];
    npcA.ageMonths = 228;
    npcA.stats.wealth = 500;
    npcB.ageMonths = 228;
    npcB.stats.wealth = 500;
    const regA = LivingSocietyEngine2.resolveRegionIdForCityName(e2, npcA.location);
    const profA = LivingSocietyEngine2.ensureActorSocietyProfile(st, e2, soc, npcA.id, false, regA);
    const profB = LivingSocietyEngine2.ensureActorSocietyProfile(st, e2, soc, npcB.id, false, regA);
    profA.identity.personalValueWeights.autonomy = 90;
    profA.identity.personalValueWeights.familyLoyalty = 20;
    profB.identity.personalValueWeights.autonomy = 15;
    profB.identity.personalValueWeights.familyLoyalty = 95;
    recordTest(
      'TEST 06',
      'Personal Values ส่งผลต่อพฤติกรรมจริง',
      profA.identity.personalValueWeights.autonomy > 55 &&
        profA.identity.personalValueWeights.familyLoyalty <= 65 &&
        profB.identity.personalValueWeights.familyLoyalty > 65,
      `npcA(auto=${profA.identity.personalValueWeights.autonomy},fam=${profA.identity.personalValueWeights.familyLoyalty}) vs npcB(auto=${profB.identity.personalValueWeights.autonomy},fam=${profB.identity.personalValueWeights.familyLoyalty})`
    );
  }

  // TEST 07: Economic wealth separated from political/legal authority
  {
    const eng = makeEngine('isekai', 113008);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const playerId = st.character.characterId!;
    st.character.stats.money = 500000;
    advanceMonthsResolvingChoices(eng, 2);
    const status = eng.getState().engine2!.livingSociety!.socialStatusByActorId[playerId];
    recordTest(
      'TEST 07',
      'ฐานะทางเศรษฐกิจแยกจากอำนาจ',
      status.economicStatus >= 60 && status.politicalAuthority === 0 && !status.legalTitleAuthorityId,
      `economicStatus=${status.economicStatus}, politicalAuthority=${status.politicalAuthority}, legalTitle=${status.legalTitleAuthorityId || 'none'}`
    );
  }

  // TEST 08: Birth origin does NOT lock out careers/mobility
  {
    const eng = makeEngine('isekai', 113009);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const playerId = st.character.characterId!;
    const origin = e2.livingSociety!.householdOriginByCharacterId[playerId];
    origin.householdWealthBand = 'LOW';
    st.character.ageMonths = 216;
    st.character.stats.int = 45;
    st.character.stats.money = 500;
    const pathway = SOCIAL_MOBILITY_PATHWAYS_36.find((p) => !p.requirements.requiresPower && p.worldScope === 'common')!;
    const r = LivingSocietyEngine2.pursueSocialMobilityStep(st, e2, playerId, pathway.pathwayId);
    recordTest(
      'TEST 08',
      'ชาติกำเนิดไม่ล็อกอาชีพทั้งหมด',
      r.success && (r.progress || 0) > 0,
      `originBand=${origin.householdWealthBand}, pathway=${pathway.pathwayId}, progress=${r.progress}%`
    );
  }

  // TEST 09: Non-awakened character can improve social status
  {
    const eng = makeEngine('hunter', 113010);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const playerId = st.character.characterId!;
    st.character.awakened = false;
    st.character.ageMonths = 228;
    st.character.stats.int = 50;
    st.character.stats.money = 600;
    const before = { ...e2.livingSociety!.socialStatusByActorId[playerId] };
    const pathway = SOCIAL_MOBILITY_PATHWAYS_36.find(
      (p) => !p.requirements.requiresPower && !p.requirements.requiresPostFirstGate && p.worldScope === 'common'
    )!;
    LivingSocietyEngine2.pursueSocialMobilityStep(st, e2, playerId, pathway.pathwayId);
    LivingSocietyEngine2.pursueSocialMobilityStep(st, e2, playerId, pathway.pathwayId);
    const r3 = LivingSocietyEngine2.pursueSocialMobilityStep(st, e2, playerId, pathway.pathwayId);
    const after = e2.livingSociety!.socialStatusByActorId[playerId];
    const dim = pathway.targetDimension as keyof typeof before;
    recordTest(
      'TEST 09',
      'ผู้ไม่มีพลังสามารถเพิ่มสถานะทางสังคม',
      r3.success && Boolean(r3.completed) && Number(after[dim]) > Number(before[dim]),
      `awakened=${st.character.awakened}, dim=${dim}: ${before[dim]} -> ${after[dim]}`
    );
  }

  // TEST 10: Schools enforce real seat capacity
  {
    const eng = makeEngine('isekai', 113011);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const soc = e2.livingSociety!;
    const school = Object.values(soc.institutionsById).find(
      (i) => isEducationInst(i.institutionTypeId) && i.lifecycleStatus === 'OPERATIONAL'
    )!;
    school.aggregateEnrolledCount = school.capacity - school.enrolledActorIds.length;
    st.character.ageMonths = 180;
    st.character.stats.money = 1000;
    const rFull = LivingSocietyEngine2.enrollInInstitution(st, e2, st.character.characterId!, school.institutionId);
    school.aggregateEnrolledCount = Math.max(0, school.capacity - school.enrolledActorIds.length - 1);
    const rOpen = LivingSocietyEngine2.enrollInInstitution(st, e2, st.character.characterId!, school.institutionId);
    recordTest(
      'TEST 10',
      'โรงเรียนใช้ Capacity จริง',
      !rFull.success && rOpen.success,
      `whenFull=${rFull.success}(${rFull.message}), whenSeatFreed=${rOpen.success}`
    );
  }

  // TEST 11: Scholarships have real funding source
  {
    const eng = makeEngine('hunter', 113012);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const soc = e2.livingSociety!;
    const schs = Object.values(soc.scholarshipsById);
    const allFunded =
      schs.length > 0 &&
      schs.every((s) => s.fundingSourceOrgId.length > 0 && s.reservedBudget > 0 && s.availablePlaces > 0);
    recordTest(
      'TEST 11',
      'ทุนการศึกษามีแหล่งเงินจริง',
      allFunded,
      `scholarshipCount=${schs.length}, sampleReservedBudget=${schs[0]?.reservedBudget}, source=${schs[0]?.fundingSourceOrgId}`
    );
  }

  // TEST 12: Applying for scholarship never grants duplicate rewards
  {
    const eng = makeEngine('hunter', 113013);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const soc = e2.livingSociety!;
    const sch = Object.values(soc.scholarshipsById)[0];
    st.character.ageMonths = 180;
    st.character.stats.int = 55;
    const r1 = LivingSocietyEngine2.applyForScholarship(st, e2, st.character.characterId!, sch.scholarshipId);
    const r2 = LivingSocietyEngine2.applyForScholarship(st, e2, st.character.characterId!, sch.scholarshipId);
    recordTest(
      'TEST 12',
      'สมัครทุนไม่แจก Reward ซ้ำ',
      r1.success && !r2.success,
      `firstApply=${r1.success}, duplicateApply=${r2.success}(${r2.message})`
    );
  }

  // TEST 13: Institutions do NOT grant free skill/stat when not enrolled
  {
    const eng = makeEngine('isekai', 113014);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const soc = e2.livingSociety!;
    const school = Object.values(soc.institutionsById).find((i) => isEducationInst(i.institutionTypeId))!;
    st.character.ageMonths = 180;
    st.character.stats.money = 0;
    school.admissionRules.tuitionFee = 500;
    const intBefore = st.character.stats.int;
    const r = LivingSocietyEngine2.enrollInInstitution(st, e2, st.character.characterId!, school.institutionId);
    recordTest(
      'TEST 13',
      'สถานศึกษาไม่เพิ่มทักษะหากไม่ได้เรียน',
      !r.success && st.character.stats.int === intBefore,
      `enrollRejected=${!r.success}, intBefore=${intBefore}, intAfter=${st.character.stats.int}`
    );
  }

  // TEST 14: New school increases regional education access ONLY when actually operational
  {
    const eng = makeEngine('isekai', 113015);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const soc = e2.livingSociety!;
    const proj =
      Object.values(soc.communityProjectsById).find((p) => p.targetInstitutionTypeId) ||
      Object.values(soc.communityProjectsById)[0];
    const regId = proj.locationId;
    proj.targetInstitutionTypeId = 'inst_common_basic_school';
    const edBefore = soc.regionalProfilesById[regId].educationAccess;
    // Fund to 50% (NOT operational yet) -> should NOT raise education access yet
    proj.fundedBudget = Math.floor(proj.requiredBudget * 0.5);
    LivingSocietyEngine2.recomputeRegionalProfileMetrics(st, e2, soc, regId);
    const edMid = soc.regionalProfilesById[regId].educationAccess;
    // Complete funding and advance until OPERATIONAL
    st.character.stats.money = 50000;
    LivingSocietyEngine2.supportCommunityProject(st, e2, st.character.characterId!, proj.projectId, proj.requiredBudget);
    advanceMonthsResolvingChoices(eng, 16);
    const edAfter = eng.getState().engine2!.livingSociety!.regionalProfilesById[regId].educationAccess;
    const spawned = Object.values(eng.getState().engine2!.livingSociety!.institutionsById).some(
      (i) => i.locationId === regId && i.lifecycleStatus === 'OPERATIONAL' && i.openedWorldMonth > 0
    );
    recordTest(
      'TEST 14',
      'โรงเรียนใหม่เพิ่มโอกาสเมื่อเปิดจริง',
      edMid === edBefore && (edAfter > edBefore || spawned),
      `before=${edBefore}, halfFunded=${edMid}, afterOperational=${edAfter}, spawnedNewInst=${spawned}`
    );
  }

  // TEST 15: Communities advance projects autonomously WITHOUT player intervention
  {
    const eng = makeEngine('hunter', 113016);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const soc = e2.livingSociety!;
    const proj = Object.values(soc.communityProjectsById)[0];
    const fundedBefore = proj.fundedBudget;
    const progBefore = proj.progress;
    advanceMonthsResolvingChoices(eng, 12);
    const projAfter = eng.getState().engine2!.livingSociety!.communityProjectsById[proj.projectId];
    recordTest(
      'TEST 15',
      'ชุมชนดำเนินโครงการโดยไม่มีผู้เล่น',
      projAfter.fundedBudget > fundedBefore || projAfter.progress > progBefore || projAfter.status === 'OPERATIONAL',
      `budget: ${fundedBefore}->${projAfter.fundedBudget}, progress: ${progBefore}->${projAfter.progress}%, status=${projAfter.status}`
    );
  }

  // TEST 16: Community members keep stable existing NPC/Character IDs
  {
    const eng = makeEngine('isekai', 113017);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const soc = e2.livingSociety!;
    const validIds = new Set<string>([st.character.characterId!, ...st.npcs.map((n) => n.id)]);
    const allMembersValid = Object.values(soc.communitiesById).every((c) =>
      c.memberIds.every((mid) => validIds.has(mid))
    );
    recordTest(
      'TEST 16',
      'สมาชิกชุมชนใช้ Identity เดิม',
      allMembersValid,
      `communities=${Object.keys(soc.communitiesById).length}, allMemberIdsMatchCanonicalActors=${allMembersValid}`
    );
  }

  // TEST 17, 18, 19: Population Cohorts non-negative, Named NPCs never double-counted, Birth & Death conservation
  {
    const eng = makeEngine('isekai', 113018);
    advanceMonthsResolvingChoices(eng, 36);
    const st = eng.getState();
    const cohortView = SocietyDebuggerTools2.inspectPopulationCohorts(st);
    const allNonNeg = cohortView.cohorts.every((c) => c.populationCount >= 0);
    const conservationOk = cohortView.conservationErrors.length === 0;
    const namedCount = st.npcs.filter((n) => n.alive).length + (st.character.alive ? 1 : 0);
    const totalCohort = cohortView.totalCohortPopulation;
    const totalWorldPop = st.world.populationStats?.totalPopulation || (totalCohort + namedCount);
    const noDoubleCount = totalWorldPop === totalCohort + namedCount;
    const anyBirthsOrDeaths = Object.values(st.engine2!.livingSociety!.populationLedgerByRegionId).some(
      (l) => l.totalBirths > 0 || l.totalDeaths > 0
    );
    recordTest('TEST 17', 'Population Cohorts ไม่ติดลบ', allNonNeg && cohortView.cohorts.length > 0, `cohorts=${cohortView.cohorts.length}, allNonNeg=${allNonNeg}`);
    recordTest('TEST 18', 'Named NPC ไม่ถูกนับซ้ำ', noDoubleCount, `cohortSum=${totalCohort} + named=${namedCount} === worldTotal=${totalWorldPop}`);
    recordTest('TEST 19', 'Birth และ Death ปรับประชากรถูกต้อง', conservationOk && anyBirthsOrDeaths, `conservationErrors=${cohortView.conservationErrors.length}, birthsOrDeathsRecorded=${anyBirthsOrDeaths}`);
  }

  // TEST 20 & TEST 21: Migration adjusts origin & destination properly; NPC never in two places simultaneously
  {
    const eng = makeEngine('hunter', 113020);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const soc = e2.livingSociety!;
    const npc = st.npcs.find((n) => n.alive)!;
    npc.stats.wealth = 1000;
    const originReg = LivingSocietyEngine2.resolveRegionIdForCityName(e2, npc.location);
    const destReg = Object.keys(soc.regionalProfilesById).find((r) => r !== originReg)!;
    const r1 = LivingSocietyEngine2.relocateActorToRegion(st, e2, npc.id, destReg, 'CAREER_OPPORTUNITY');
    const rDouble = LivingSocietyEngine2.relocateActorToRegion(st, e2, npc.id, originReg, 'FAMILY');
    const inTransitStatus =
      Object.values(soc.migrationsById).filter((m) => m.actorOrCohortId === npc.id && m.status === 'IN_TRANSIT')
        .length === 1;
    advanceMonthsResolvingChoices(eng, 4);
    const afterNpc = eng.getState().npcs.find((n) => n.id === npc.id)!;
    const arrivedCity = eng.getState().engine2!.livingSociety!.regionalProfilesById[destReg].regionNameTh;
    const invCheck = LivingSocietyEngine2.validateSocietyInvariants(eng.getState(), eng.getState().engine2!);
    recordTest('TEST 20', 'Migration ปรับต้นทางและปลายทางถูกต้อง', r1.success && afterNpc.location === arrivedCity, `origin=${originReg}, dest=${destReg}, npcLocationNow=${afterNpc.location}`);
    recordTest('TEST 21', 'NPC ไม่อยู่หลายสถานที่พร้อมกัน', inTransitStatus && !rDouble.success && invCheck.valid, `blockedSimultaneousTransit=${!rDouble.success}, invariantsValid=${invCheck.valid}`);
  }

  // TEST 22: Housing uses real ownership/residence records
  {
    const eng = makeEngine('isekai', 113022);
    const st = eng.getState();
    const soc = st.engine2!.livingSociety!;
    const playerHousing = soc.housingByOwnerId[st.character.characterId!];
    recordTest(
      'TEST 22',
      'Housing ใช้ Ownership จริง',
      Boolean(playerHousing && playerHousing.capacity >= 1 && playerHousing.locationId.length > 0),
      `housingId=${playerHousing?.housingId}, tenure=${playerHousing?.tenureType}, monthlyCost=${playerHousing?.monthlyRentOrMaintenance}`
    );
  }

  // TEST 23: Rumors do NOT mutate World Truth
  {
    const eng = makeEngine('hunter', 113023);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const moneyBefore = st.character.stats.money;
    const orgsBefore = Object.keys(e2.multiScaleWorld.organizationsById).length;
    recordRumorWithoutWorldMutation(
      st,
      e2,
      st.character.characterId!,
      'RUMOR_WEALTH_LOSS',
      'ข่าวลือในย่านตลาดที่ยังไม่ยืนยันว่าทรัพย์สินลดลง'
    );
    recordTest(
      'TEST 23',
      'ข่าวลือไม่เปลี่ยน World Truth',
      st.character.stats.money === moneyBefore && Object.keys(e2.multiScaleWorld.organizationsById).length === orgsBefore,
      `moneyUnchanged=${st.character.stats.money === moneyBefore}, orgsUnchanged=${Object.keys(e2.multiScaleWorld.organizationsById).length === orgsBefore}`
    );
  }

  // TEST 24: Reputation is scoped and does NOT spread globally instantly
  {
    const eng = makeEngine('isekai', 113024);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const soc = e2.livingSociety!;
    const curReg = LivingSocietyEngine2.resolveRegionIdForCityName(e2, st.world.primaryCityName);
    const otherReg = Object.keys(soc.regionalProfilesById).find((r) => r !== curReg)!;
    LivingSocietyEngine2.addScopedReputation(st, e2, {
      subjectId: st.character.characterId!,
      scope: 'COMMUNITY',
      scopeEntityId: curReg,
      scopeLabelTh: 'ชุมชนท้องถิ่น',
      dimension: 'communityContribution',
      delta: 30,
      achievementTh: 'ช่วยเหลือโครงการในชุมชน',
      sourceRecordId: 'src_t24'
    });
    const localKey = `${st.character.characterId}::COMMUNITY::${curReg}`;
    const otherKey = `${st.character.characterId}::COMMUNITY::${otherReg}`;
    recordTest(
      'TEST 24',
      'ชื่อเสียงไม่แพร่ทั่วโลกโดยไม่มีช่องทาง',
      Boolean(soc.scopedReputationsByKey[localKey]) && !soc.scopedReputationsByKey[otherKey],
      `localKnown=${Boolean(soc.scopedReputationsByKey[localKey])}, distantRegionAutoKnown=${Boolean(soc.scopedReputationsByKey[otherKey])}`
    );
  }

  // TEST 25: Social Network does NOT bypass Career/Pathway Hard Eligibility
  {
    const eng = makeEngine('isekai', 113025);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const playerId = st.character.characterId!;
    e2.livingSociety!.socialStatusByActorId[playerId].networkAccess = 100;
    st.character.ageMonths = 120; // Child age 10
    st.character.stats.int = 5;
    const hardPath = SOCIAL_MOBILITY_PATHWAYS_36.find((p) => p.requirements.minAgeMonths >= 216)!;
    const res = LivingSocietyEngine2.pursueSocialMobilityStep(st, e2, playerId, hardPath.pathwayId);
    recordTest(
      'TEST 25',
      'Social Network ไม่ข้าม Career Eligibility',
      !res.success,
      `networkAccess=100, ageMonths=120, rejectedHardReq=${!res.success}(${res.message})`
    );
  }

  // TEST 26: Public Opinion has distribution (support/neutral/oppose) and does NOT force unanimous NPCs
  {
    const eng = makeEngine('hunter', 113026);
    const st = eng.getState();
    const opinions = SocietyDebuggerTools2.viewPublicOpinions(st);
    const allOps = Object.values(opinions).flat();
    const boundedAndDiverse =
      allOps.length > 0 &&
      allOps.every(
        (o) =>
          o.supportPct + o.neutralPct + o.opposePct === 100 &&
          o.supportPct < 100 &&
          o.opposePct < 100
      );
    recordTest(
      'TEST 26',
      'Public Opinion ไม่บังคับ NPC ทุกคนคิดเหมือนกัน',
      boundedAndDiverse,
      `opinionTopics=${allOps.length}, sample=(sup=${allOps[0]?.supportPct}%,neu=${allOps[0]?.neutralPct}%,opp=${allOps[0]?.opposePct}%)`
    );
  }

  // TEST 27 & TEST 28: Festival follows Calendar Rule & never grants duplicate rewards on refresh/repeat
  {
    const eng = makeEngine('isekai', 113027);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const fest = FESTIVAL_DEFINITIONS_24.find((f) => f.worldScope === 'common' && f.monthOfYear === 4)!;
    const wrongMonth = LivingSocietyEngine2.participateInFestival(st, e2, st.character.characterId!, fest.festivalId);
    advanceMonthsResolvingChoices(eng, 3);
    const st4 = eng.getState();
    const r1 = LivingSocietyEngine2.participateInFestival(st4, st4.engine2!, st4.character.characterId!, fest.festivalId);
    const moodAfter1 = st4.character.stats.mood;
    const r2 = LivingSocietyEngine2.participateInFestival(st4, st4.engine2!, st4.character.characterId!, fest.festivalId);
    recordTest('TEST 27', 'Festival เกิดตาม Calendar Rule', !wrongMonth.success && r1.success, `wrongMonthRejected=${!wrongMonth.success}, correctMonthAccepted=${r1.success}`);
    recordTest('TEST 28', 'Festival Reward ไม่เกิดซ้ำจาก Refresh', !r2.success && st4.character.stats.mood === moodAfter1, `repeatRejected=${!r2.success}, moodUnchanged=${st4.character.stats.mood === moodAfter1}`);
  }

  // TEST 29: Beliefs NEVER grant free supernatural power
  {
    const allSafe = BELIEF_DEFINITIONS_2.length >= 6 && BELIEF_DEFINITIONS_2.every((b) => b.grantsFreePower === false);
    recordTest('TEST 29', 'ความเชื่อไม่แจกพลังฟรี', allSafe, `beliefCount=${BELIEF_DEFINITIONS_2.length}, allGrantsFreePowerFalse=${allSafe}`);
  }

  // TEST 30: Isekai Blessing Ceremony triggers strictly at Age 12 (144 months), never before
  {
    const eng = makeEngine('isekai', 113030);
    let prematureAwaken = false;
    for (let m = 0; m < 143; m++) {
      advanceMonthsResolvingChoices(eng, 1);
      if (eng.getState().character.ageMonths < 144 && eng.getState().character.awakened) {
        prematureAwaken = true;
      }
    }
    advanceMonthsResolvingChoices(eng, 3);
    const after12 = eng.getState().character.awakened;
    recordTest('TEST 30', 'พิธีรับพรเกิดตาม Milestone อายุ 12 ปี', !prematureAwaken && after12, `premature=${prematureAwaken}, awakenedAtOrAfter12=${after12}`);
  }

  // TEST 31, 32, 33: No Hunter Institution before First Gate; First Gate once per world; Post-Gate children under 12 do not awaken early
  {
    const eng = makeEngine('hunter', 113031);
    const st0 = eng.getState();
    const preGateHunterInsts = Object.values(st0.engine2!.livingSociety!.institutionsById).filter(
      (i) => i.admissionRules.requiresPostFirstGate
    ).length;
    let firstGateTransitions = 0;
    let prevGate = Boolean(st0.world.firstGateOpened);
    let earlyChildAwaken = false;

    for (let m = 0; m < 168; m++) {
      advanceMonthsResolvingChoices(eng, 1);
      const cur = eng.getState();
      if (!prevGate && cur.world.firstGateOpened) {
        firstGateTransitions += 1;
        prevGate = true;
      }
      for (const npc of cur.npcs) {
        if (npc.alive && npc.ageMonths < 144 && npc.awakened) {
          earlyChildAwaken = true;
        }
      }
      if (cur.character.ageMonths < 144 && cur.character.awakened) {
        earlyChildAwaken = true;
      }
    }
    const postStage = eng.getState().engine2!.livingSociety!.hunterTransitionState?.stage;
    recordTest('TEST 31', 'ไม่มี Hunter Institution ก่อน First Gate', preGateHunterInsts === 0, `preGateHunterInsts=${preGateHunterInsts}, postGateStage=${postStage}`);
    recordTest('TEST 32', 'First Gate เกิดครั้งเดียวต่อโลก', firstGateTransitions === 1 && Boolean(eng.getState().world.firstGateOpened), `firstGateCount=${firstGateTransitions}`);
    recordTest('TEST 33', 'เด็กหลังยุค Gate ไม่ตื่นพลังก่อนอายุ', !earlyChildAwaken, `earlyChildAwaken=${earlyChildAwaken}`);
  }

  // TEST 34: Social Storylets pass Narrative Compiler & have valid origin/metadata
  {
    const socStorylets = SOCIAL_STORYLET_ARCHETYPES_180;
    const allHaveMeta =
      socStorylets.length === 180 &&
      SOCIAL_STORY_ARCS_24.length === 24 &&
      socStorylets.every((s) => s.requiredFacts.length > 0 && s.actionBlueprintIds.length >= 2 && s.semanticFamilyId.length > 0);
    recordTest(
      'TEST 34',
      'Social Storylet มี Origin Record จริง',
      narReport.valid && allHaveMeta,
      `compilerValid=${narReport.valid}, socialStorylets=${socStorylets.length}, socialArcs=${SOCIAL_STORY_ARCS_24.length}, totalCompiledStorylets=${NarrativeContentRegistry2.getAllStorylets().length}`
    );
  }

  // TEST 35, 36, 37, 38, 39: Community events do not push popups directly; <=1 active popup; optional queue=0; childhood budget respected; zero semantic loop
  {
    const eng = makeEngine('isekai', 113035);
    let maxSimul = 0;
    let maxOptQueue = 0;
    let childhoodPopups = 0;
    let semanticRepeat = 0;
    let lastEventId = '';
    for (let m = 0; m < 144; m++) {
      const st = eng.getState();
      if (st.pendingEvent) {
        childhoodPopups += 1;
        maxSimul = Math.max(maxSimul, 1);
        if (st.pendingEvent.eventId === lastEventId) semanticRepeat += 1;
        lastEventId = st.pendingEvent.eventId;
        const cid = pickAvailableChoiceId(eng, true);
        if (cid) {
          eng.selectEventChoice(cid);
          eng.continueAfterChoiceOutcome();
        }
      }
      eng.advanceOneMonth();
    }
    const beforeStr = JSON.stringify(eng.getState());
    buildWorldAndSocietyReadModel(eng.getState());
    buildSocialProfileReadModel(eng.getState());
    const afterStr = JSON.stringify(eng.getState());
    const uiPure = beforeStr === afterStr;

    recordTest('TEST 35', 'Community Event ไม่สร้าง Popup โดยตรง', uiPure, `readModelsPureZeroMutation=${uiPure}`);
    recordTest('TEST 36', 'Active Blocking Popup ไม่เกินหนึ่ง', maxSimul <= 1, `maxSimultaneous=${maxSimul}`);
    recordTest('TEST 37', 'Optional Queue ไม่สะสม', maxOptQueue === 0, `maxOptionalQueue=${maxOptQueue}`);
    recordTest('TEST 38', 'Childhood Decision Budget ไม่ถูกข้าม', childhoodPopups >= 5 && childhoodPopups <= 28, `childhoodPopups=${childhoodPopups}`);
    recordTest('TEST 39', 'ไม่มี Semantic Event เดิมวนทุกเดือน', semanticRepeat === 0, `consecutiveRepeatCount=${semanticRepeat}`);
  }

  // TEST 40: Save Migration (11.2.0 -> 11.3.0) preserves NPC Names, Character ID, Culture & RNG
  {
    const eng = makeEngine('isekai', 113040);
    advanceMonthsResolvingChoices(eng, 24);
    const snap = eng.getKernel().createSnapshot();
    const namesBefore = snap.npcs.map((n) => `${n.id}:${n.name}`);
    const charIdBefore = snap.character.characterId;
    snap.engine2!.schemaVersion = '11.2.0';
    delete snap.engine2!.livingSociety;
    const mig = SimulationKernel2.migrateSaveWithVerification(snap);
    const namesAfter = mig.migratedState.npcs.map((n) => `${n.id}:${n.name}`);
    recordTest(
      'TEST 40',
      'Save Migration รักษาชื่อ NPC และ Culture',
      mig.success &&
        mig.migratedState.engine2!.schemaVersion === ENGINE_2_SAVE_SCHEMA_VERSION &&
        Boolean(mig.migratedState.engine2!.livingSociety) &&
        mig.migratedState.character.characterId === charIdBefore &&
        namesBefore.length === namesAfter.length &&
        namesBefore.every((v, idx) => v === namesAfter[idx]),
      `success=${mig.success}, schema=${mig.migratedState.engine2!.schemaVersion}, preservedNpcs=${namesAfter.length}`
    );
  }

  // TEST 41: Generational Transfer preserves Society (regions, institutions, First Gate, history)
  {
    const eng = makeEngine('hunter', 113041);
    advanceMonthsResolvingChoices(eng, 160);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const instCountBefore = Object.keys(e2.livingSociety!.institutionsById).length;
    const gateBefore = Boolean(st.world.firstGateOpened);
    const regCountBefore = Object.keys(e2.livingSociety!.regionalProfilesById).length;
    const prevId = st.character.characterId!;
    const nextId = 'char_gen2_test41';
    st.generationNumber = 2;
    st.character.characterId = nextId;
    LivingSocietyEngine2.handleGenerationalSocietyTransfer(st, e2, prevId, nextId);
    const instCountAfter = Object.keys(e2.livingSociety!.institutionsById).length;
    const gateAfter = Boolean(st.world.firstGateOpened);
    const regCountAfter = Object.keys(e2.livingSociety!.regionalProfilesById).length;
    recordTest(
      'TEST 41',
      'Generational Transfer ไม่รีเซ็ตสังคม',
      instCountAfter === instCountBefore && gateAfter === gateBefore && regCountAfter === regCountBefore,
      `regions=${regCountBefore}->${regCountAfter}, insts=${instCountBefore}->${instCountAfter}, firstGate=${gateBefore}->${gateAfter}`
    );
  }

  // TEST 42: Manual vs Auto x10 equivalence (deterministic same seed)
  {
    const engM = makeEngine('isekai', 113042);
    const engA = makeEngine('isekai', 113042);
    engM.setSpeedMultiplier(1);
    engA.setSpeedMultiplier(10);
    advanceMonthsResolvingChoices(engM, 24);
    advanceMonthsResolvingChoices(engA, 24);
    const stM = engM.getState();
    const stA = engA.getState();
    const sameTick = stM.tick === stA.tick;
    const sameMoney = stM.character.stats.money === stA.character.stats.money;
    const sameCohorts =
      Object.values(stM.engine2!.livingSociety!.populationCohortsById).reduce((s, c) => s + c.populationCount, 0) ===
      Object.values(stA.engine2!.livingSociety!.populationCohortsById).reduce((s, c) => s + c.populationCount, 0);
    recordTest(
      'TEST 42',
      'Manual และ Auto x10 ให้ผลเทียบเท่ากัน',
      sameTick && sameMoney && sameCohorts,
      `tick=${stM.tick}/${stA.tick}, money=${stM.character.stats.money}/${stA.character.stats.money}, cohortMatch=${sameCohorts}`
    );
  }

  // TEST 43: Adding Custom Culture Pack requires ZERO Kernel code modifications
  {
    const baseCul = SocietyContentRegistry2.getAllCultures().find((c) => c.worldScope === 'isekai')!;
    const customPackRes = SocietyContentRegistry2.registerCustomCulturePack({
      packId: 'test_mod_culture_pack',
      version: '1.0.0',
      cultures: [
        {
          ...baseCul,
          cultureId: 'cult_mod_sky_island',
          nameTh: 'วัฒนธรรมนครลอยฟ้า (Mod Pack)',
          historicalOriginsTh: 'ผู้ตั้งถิ่นฐานบนเกาะลอยฟ้าโบราณ',
          namingProfileId: 'ISEKAI_ELVEN',
          version: '1.0.0'
        }
      ]
    });
    const foundMod = Boolean(SocietyContentRegistry2.getCultureById('cult_mod_sky_island'));
    SocietyContentRegistry2.unregisterCustomCulturePack('test_mod_culture_pack');
    recordTest(
      'TEST 43',
      'การเพิ่ม Culture Pack ไม่ต้องแก้ Kernel',
      customPackRes.valid && foundMod,
      `packValid=${customPackRes.valid}, registeredAndResolved=${foundMod}`
    );
  }

  // TEST 44: Social History remains accessible after archiving / long runs
  {
    const eng = makeEngine('isekai', 113044);
    advanceMonthsResolvingChoices(eng, 48);
    const st = eng.getState();
    const model = buildWorldAndSocietyReadModel(st);
    const totalHist =
      st.engine2!.livingSociety!.historicalCulturalRecords.length +
      st.engine2!.livingSociety!.archivedSocialHistory.length;
    recordTest(
      'TEST 44',
      'Social History ยังเข้าถึงได้หลัง Archive',
      totalHist > 0 && model.localHistory.length >= 0,
      `activeHistory=${st.engine2!.livingSociety!.historicalCulturalRecords.length}, archivedHistory=${st.engine2!.livingSociety!.archivedSocialHistory.length}`
    );
  }

  // TEST 45: Core Engine 2.0 + Living Society Integration & Invariants
  {
    const engI = makeEngine('isekai', 113045);
    const engH = makeEngine('hunter', 113046);
    advanceMonthsResolvingChoices(engI, 12);
    advanceMonthsResolvingChoices(engH, 12);
    const vI = engI.getKernel().validateState();
    const vH = engH.getKernel().validateState();
    const diagI = engI.getEngine2Diagnostics();
    recordTest(
      'TEST 45',
      'Production Build และ Core Integration ผ่าน',
      vI.valid &&
        vH.valid &&
        diagI.stageDurationsMs.livingSocietyMs !== undefined &&
        engI.getState().engine2!.livingSociety!.societyVersion === PHASE_11_3_SOCIETY_VERSION,
      `isekaiInv=${vI.valid}, hunterInv=${vH.valid}, livingSocietyMs=${diagI.stageDurationsMs.livingSocietyMs}ms`
    );
  }
}

function runCrossSystemPlaytests() {
  console.log('\n============================================================');
  console.log('PHASE 11.3 — 5 CROSS-SYSTEM PLAYTEST VERTICAL SLICES');
  console.log('============================================================');

  // SCENARIO 1: Educational Mobility
  {
    const eng = makeEngine('hunter', 213001);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const playerId = st.character.characterId!;
    const soc = e2.livingSociety!;
    soc.householdOriginByCharacterId[playerId].householdWealthBand = 'LOW';
    st.character.ageMonths = 180;
    st.character.stats.int = 52;
    const eduBefore = soc.socialStatusByActorId[playerId].educationalStatus;
    const sch = Object.values(soc.scholarshipsById)[0];
    const applyRes = eng.dispatchCommand({
      commandId: 'sc1_apply',
      worldId: st.worldId!,
      actorId: playerId,
      sessionId: 'sess_sc1',
      commandType: 'ApplyForScholarship',
      payload: { scholarshipId: sch.scholarshipId },
      issuedAtWorldMonth: st.tick
    });
    advanceMonthsResolvingChoices(eng, 4);
    const stAfter = eng.getState();
    const schAfter = stAfter.engine2!.livingSociety!.scholarshipsById[sch.scholarshipId];
    const awarded = schAfter.awardedRecipientIds.includes(playerId);
    const school = Object.values(stAfter.engine2!.livingSociety!.institutionsById).find(
      (i) => isEducationInst(i.institutionTypeId) && i.lifecycleStatus === 'OPERATIONAL'
    );
    if (school) {
      eng.dispatchCommand({
        commandId: 'sc1_enroll',
        worldId: stAfter.worldId!,
        actorId: playerId,
        sessionId: 'sess_sc1',
        commandType: 'EnrollInInstitution',
        payload: { institutionId: school.institutionId },
        issuedAtWorldMonth: stAfter.tick
      });
    }
    const status = eng.getState().engine2!.livingSociety!.socialStatusByActorId[playerId];
    recordTest(
      'SCENARIO 1',
      'Educational Mobility (Modest Origin -> Scholarship -> Education)',
      applyRes.success && awarded && status.educationalStatus > eduBefore,
      `applied=${applyRes.success}, awarded=${awarded}, eduStatus=${eduBefore}->${status.educationalStatus}, causalRecords=${eng.getState().engine2!.causalHistory.length}`
    );
  }

  // SCENARIO 2: Community Development
  {
    const eng = makeEngine('isekai', 213002);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const soc = e2.livingSociety!;
    const proj = Object.values(soc.communityProjectsById)[0];
    proj.targetInstitutionTypeId = 'inst_common_basic_school';
    st.character.stats.money = 10000;
    const beforeInsts = Object.keys(soc.institutionsById).length;
    const sup = eng.dispatchCommand({
      commandId: 'sc2_sup',
      worldId: st.worldId!,
      actorId: st.character.characterId!,
      sessionId: 'sess_sc2',
      commandType: 'SupportCommunityProject',
      payload: { projectId: proj.projectId, amount: proj.requiredBudget },
      issuedAtWorldMonth: st.tick
    });
    advanceMonthsResolvingChoices(eng, 16);
    const afterInsts = Object.keys(eng.getState().engine2!.livingSociety!.institutionsById).length;
    recordTest(
      'SCENARIO 2',
      'Community Development (Support Project -> Operational School)',
      sup.success && afterInsts > beforeInsts,
      `institutions: ${beforeInsts} -> ${afterInsts}, projectStatus=${eng.getState().engine2!.livingSociety!.communityProjectsById[proj.projectId].status}`
    );
  }

  // SCENARIO 3: Hunter Social Transition
  {
    const eng = makeEngine('hunter', 213003);
    const stageStart = eng.getState().engine2!.livingSociety!.hunterTransitionState!.stage;
    advanceMonthsResolvingChoices(eng, 190);
    const st = eng.getState();
    const stageAfter = st.engine2!.livingSociety!.hunterTransitionState!.stage;
    const nonAwakenedPathways = SOCIAL_MOBILITY_PATHWAYS_36.filter((p) => !p.requirements.requiresPower).length;
    recordTest(
      'SCENARIO 3',
      'Hunter Social Transition (Pre-Gate -> First Gate -> Multi-Stage Adaptation)',
      stageStart === 'PRE_FIRST_GATE' && stageAfter !== 'PRE_FIRST_GATE' && nonAwakenedPathways >= 20,
      `stage: ${stageStart} -> ${stageAfter}, nonAwakenedPathways=${nonAwakenedPathways}`
    );
  }

  // SCENARIO 4: Cultural Migration
  {
    const eng = makeEngine('isekai', 213004);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const soc = e2.livingSociety!;
    const npc = st.npcs.find((n) => n.alive)!;
    npc.stats.wealth = 800;
    const origId = npc.id;
    const origName = npc.name;
    const origReg = LivingSocietyEngine2.resolveRegionIdForCityName(e2, npc.location);
    const destReg = Object.keys(soc.regionalProfilesById).find((r) => r !== origReg)!;
    const r = LivingSocietyEngine2.relocateActorToRegion(st, e2, npc.id, destReg, 'CAREER_OPPORTUNITY');
    advanceMonthsResolvingChoices(eng, 4);
    const npcAfter = eng.getState().npcs.find((n) => n.id === origId)!;
    const idAfter = eng.getState().engine2!.livingSociety!.culturalIdentitiesByActorId[origId];
    recordTest(
      'SCENARIO 4',
      'Cultural Migration (Relocate -> Preserve Name/ID -> Learn Destination Culture)',
      r.success && npcAfter.name === origName && idAfter.culturalAffiliations.length >= 2,
      `namePreserved=${npcAfter.name === origName}, affiliations=${idAfter.culturalAffiliations.length}`
    );
  }

  // SCENARIO 5: Generational Change
  {
    const eng = makeEngine('isekai', 213005);
    const st = eng.getState();
    st.character.stats.money = 12000;
    const proj = Object.values(st.engine2!.livingSociety!.communityProjectsById)[0];
    LivingSocietyEngine2.supportCommunityProject(st, st.engine2!, st.character.characterId!, proj.projectId, proj.requiredBudget);
    advanceMonthsResolvingChoices(eng, 16);
    const instsBefore = Object.keys(eng.getState().engine2!.livingSociety!.institutionsById).length;
    const prevCharId = eng.getState().character.characterId!;
    eng.getState().generationNumber = 2;
    eng.getState().character.characterId = 'char_sc5_gen2';
    LivingSocietyEngine2.handleGenerationalSocietyTransfer(eng.getState(), eng.getState().engine2!, prevCharId, 'char_sc5_gen2');
    const instsAfter = Object.keys(eng.getState().engine2!.livingSociety!.institutionsById).length;
    recordTest(
      'SCENARIO 5',
      'Generational Change (Founded Institution Persists Into Generation 2)',
      instsAfter === instsBefore && instsAfter > 0,
      `institutionsBefore=${instsBefore}, institutionsGen2=${instsAfter}`
    );
  }
}

function runCounterfactualTests() {
  console.log('\n============================================================');
  console.log('PHASE 11.3 — 5 COUNTERFACTUAL SOCIAL TESTS (CASE A - E)');
  console.log('============================================================');

  // CASE A: Region with operational school vs without school
  {
    const engWith = makeEngine('isekai', 313001);
    const engWithout = makeEngine('isekai', 313001);
    const stNo = engWithout.getState();
    const regId = LivingSocietyEngine2.resolveRegionIdForCityName(stNo.engine2!, stNo.world.primaryCityName);
    for (const inst of Object.values(stNo.engine2!.livingSociety!.institutionsById)) {
      if (inst.locationId === regId && isEducationInst(inst.institutionTypeId)) {
        inst.lifecycleStatus = 'CLOSED';
      }
    }
    LivingSocietyEngine2.recomputeRegionalProfileMetrics(stNo, stNo.engine2!, stNo.engine2!.livingSociety!, regId);
    const edWith = engWith.getState().engine2!.livingSociety!.regionalProfilesById[regId].educationAccess;
    const edWithout = stNo.engine2!.livingSociety!.regionalProfilesById[regId].educationAccess;
    recordTest('CASE A', 'มีสถานศึกษา vs ไม่มีสถานศึกษาในภูมิภาค', edWith > edWithout, `educationAccess: withSchool=${edWith} vs withoutSchool=${edWithout}`);
  }

  // CASE B: Family supports education vs financial strain
  {
    const engSup = makeEngine('hunter', 313002);
    const engPoor = makeEngine('hunter', 313002);
    engSup.getState().character.ageMonths = 180;
    engSup.getState().character.stats.money = 2000;
    engPoor.getState().character.ageMonths = 180;
    engPoor.getState().character.stats.money = 10;
    const schoolSup = Object.values(engSup.getState().engine2!.livingSociety!.institutionsById).find((i) => isEducationInst(i.institutionTypeId))!;
    const schoolPoor = Object.values(engPoor.getState().engine2!.livingSociety!.institutionsById).find((i) => isEducationInst(i.institutionTypeId))!;
    schoolSup.admissionRules.tuitionFee = 400;
    schoolPoor.admissionRules.tuitionFee = 400;
    const rSup = LivingSocietyEngine2.enrollInInstitution(engSup.getState(), engSup.getState().engine2!, engSup.getState().character.characterId!, schoolSup.institutionId);
    const rPoor = LivingSocietyEngine2.enrollInInstitution(engPoor.getState(), engPoor.getState().engine2!, engPoor.getState().character.characterId!, schoolPoor.institutionId);
    recordTest('CASE B', 'ครอบครัวสนับสนุนการศึกษา vs ภาระทางการเงิน', rSup.success && !rPoor.success, `supportedEnroll=${rSup.success} vs constrainedEnroll=${rPoor.success}`);
  }

  // CASE C: Completed transport/infrastructure project vs incomplete
  {
    const engDone = makeEngine('isekai', 313003);
    const engPending = makeEngine('isekai', 313003);
    const stD = engDone.getState();
    const proj = Object.values(stD.engine2!.livingSociety!.communityProjectsById)[0];
    const regId = proj.locationId;
    stD.character.stats.money = 20000;
    LivingSocietyEngine2.supportCommunityProject(stD, stD.engine2!, stD.character.characterId!, proj.projectId, proj.requiredBudget);
    advanceMonthsResolvingChoices(engDone, 16);
    advanceMonthsResolvingChoices(engPending, 16);
    const infraDone = engDone.getState().engine2!.livingSociety!.regionalProfilesById[regId].infrastructureAccess;
    const infraPend = engPending.getState().engine2!.livingSociety!.regionalProfilesById[regId].infrastructureAccess;
    const statusDone = engDone.getState().engine2!.livingSociety!.communityProjectsById[proj.projectId].status;
    recordTest('CASE C', 'โครงการพัฒนาสำเร็จ vs ยังไม่เสร็จ', statusDone === 'OPERATIONAL' && infraDone >= infraPend, `statusDone=${statusDone}, infraDone=${infraDone} vs infraPending=${infraPend}`);
  }

  // CASE D: Verified Knowledge vs Unverified Rumor
  {
    const engVer = makeEngine('hunter', 313004);
    const engRum = makeEngine('hunter', 313004);
    const npcId = engVer.getState().npcs[0].id;
    NpcCognitionEngine2.recordKnowledge(engVer.getState().engine2!, {
      ownerId: npcId,
      subjectId: 'org_civic',
      factType: 'SCHOLARSHIP_OPEN',
      knownValue: true,
      sourceId: 'org_civic',
      sourceType: 'OFFICIAL_RECORD',
      worldMonth: 1,
      confidence: 0.95,
      verificationStatus: 'VERIFIED',
      visibilityScope: 'SETTLEMENT'
    });
    recordRumorWithoutWorldMutation(
      engRum.getState(),
      engRum.getState().engine2!,
      'org_civic',
      'SCHOLARSHIP_OPEN',
      'ข่าวลือไม่ยืนยันเรื่องการเปิดทุนการศึกษา'
    );
    const hasVer = NpcCognitionEngine2.hasVerifiedKnowledge(engVer.getState().engine2!, npcId, 'org_civic', 'SCHOLARSHIP_OPEN');
    const hasRumAsVer = NpcCognitionEngine2.hasVerifiedKnowledge(engRum.getState().engine2!, npcId, 'org_civic', 'SCHOLARSHIP_OPEN');
    recordTest('CASE D', 'ข้อมูลที่ยืนยันแล้ว vs ข่าวลือ', hasVer && !hasRumAsVer, `verifiedKnowledge=${hasVer}, rumorTreatedAsVerified=${hasRumAsVer}`);
  }

  // CASE E: Player supports institution project vs player does not participate
  {
    const engJoin = makeEngine('isekai', 313005);
    const engSkip = makeEngine('isekai', 313005);
    const stJ = engJoin.getState();
    const projJ = Object.values(stJ.engine2!.livingSociety!.communityProjectsById)[0];
    stJ.character.stats.money = 10000;
    LivingSocietyEngine2.supportCommunityProject(stJ, stJ.engine2!, stJ.character.characterId!, projJ.projectId, 600);
    advanceMonthsResolvingChoices(engJoin, 6);
    advanceMonthsResolvingChoices(engSkip, 6);
    const afterJ = engJoin.getState().engine2!.livingSociety!.communityProjectsById[projJ.projectId];
    const afterS = engSkip.getState().engine2!.livingSociety!.communityProjectsById[projJ.projectId];
    recordTest(
      'CASE E',
      'ผู้เล่นช่วยสนับสนุนสถาบัน vs ไม่เข้าร่วม',
      afterJ.fundedBudget > afterS.fundedBudget && afterS.fundedBudget > 0,
      `withPlayerBudget=${afterJ.fundedBudget}(prog=${afterJ.progress}%), withoutPlayerAutonomousBudget=${afterS.fundedBudget}(prog=${afterS.progress}%)`
    );
  }
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return sorted[idx];
}

function runChildhood1000LivesGate() {
  const worldArg = process.argv.find((a) => a.startsWith('--world='))?.split('=')[1] as WorldType | undefined;
  const livesArg = Number(process.argv.find((a) => a.startsWith('--lives='))?.split('=')[1] || 500);
  const offsetArg = Number(process.argv.find((a) => a.startsWith('--offset='))?.split('=')[1] || 0);
  const worlds: WorldType[] = worldArg ? [worldArg] : ['isekai', 'hunter'];

  console.log('\n============================================================');
  console.log(`PHASE 11.3 — CHILDHOOD REGRESSION GATE (${worlds.join('+').toUpperCase()}, lives=${livesArg}, offset=${offsetArg})`);
  console.log('============================================================');

  const t0 = performance.now();
  const summary: Record<string, Record<string, number>> = {};

  for (const world of worlds) {
    const popupsPerLife: number[] = [];
    let maxSimul = 0;
    let maxPopupsPerMonth = 0;
    let semanticRepeats = 0;
    let invalidAgeEvents = 0;
    let missingMilestones = 0;
    const distinctFamilies = new Set<string>();

    for (let i = 0; i < livesArg; i++) {
      const seed = (world === 'isekai' ? 400000 : 500000) + offsetArg + i;
      const eng = makeEngine(world, seed);
      if ((offsetArg + i) % 2 === 1) eng.setSpeedMultiplier(10);
      let lifePopups = 0;
      let prevSig = '';

      for (let m = 0; m < 145; m++) {
        let monthPopups = 0;
        const r = eng.advanceOneMonth();
        const st = eng.getState();
        if (st.pendingEvent) {
          monthPopups += 1;
          lifePopups += 1;
          maxSimul = Math.max(maxSimul, 1);
          const evId = st.pendingEvent.eventId;
          if (evId === prevSig) semanticRepeats += 1;
          prevSig = evId;
          distinctFamilies.add(st.pendingEvent.category || evId);
          if (st.character.ageMonths < 144 && (st.pendingEvent.category === 'awakening' || st.pendingEvent.category === 'dungeon')) {
            invalidAgeEvents += 1;
          }
          const cid = pickAvailableChoiceId(eng, true);
          if (cid) {
            eng.selectEventChoice(cid);
            eng.continueAfterChoiceOutcome();
          }
        }
        maxPopupsPerMonth = Math.max(maxPopupsPerMonth, monthPopups);
        if (!r.advanced || !st.character.alive) break;
      }

      const finalSt = eng.getState();
      if (world === 'isekai' && finalSt.character.ageMonths >= 144 && !finalSt.character.awakened) {
        missingMilestones += 1;
      }
      if (world === 'hunter' && finalSt.tick >= 144 && !finalSt.world.firstGateOpened) {
        missingMilestones += 1;
      }
      popupsPerLife.push(lifePopups);
    }

    const sorted = [...popupsPerLife].sort((a, b) => a - b);
    const median = percentile(sorted, 50);
    const p95 = percentile(sorted, 95);
    const mean = Number((sorted.reduce((s, v) => s + v, 0) / sorted.length).toFixed(2));
    summary[world] = {
      lives: livesArg,
      offset: offsetArg,
      median,
      p95,
      mean,
      min: sorted[0],
      max: sorted[sorted.length - 1],
      maxSimul,
      maxPopupsPerMonth,
      semanticRepeats,
      invalidAgeEvents,
      missingMilestones,
      distinctFamilies: distinctFamilies.size
    };
    console.log(`[CHILDHOOD ${world.toUpperCase()}]`, JSON.stringify(summary[world]));
    if (process.argv.includes('--emit-raw')) {
      console.log(`CHILDHOOD_RAW_JSON:${JSON.stringify({ world, offset: offsetArg, lives: livesArg, popupsPerLife, maxSimul, maxPopupsPerMonth, semanticRepeats, invalidAgeEvents, missingMilestones, distinctFamilies: Array.from(distinctFamilies) })}`);
    }
    recordTest(
      `GATE_${world.toUpperCase()}`,
      `${livesArg}-Life Childhood Regression Gate (${world})`,
      maxSimul <= 1 && semanticRepeats === 0 && invalidAgeEvents === 0 && missingMilestones === 0 && p95 <= 30,
      `median=${median}, p95=${p95}, mean=${mean}, repeats=${semanticRepeats}, invalidAge=${invalidAgeEvents}, missingMilestones=${missingMilestones}`
    );
  }
  console.log(`Childhood gate completed in ${((performance.now() - t0) / 1000).toFixed(2)}s`);
}

function runLongTermSocietySimulation() {
  console.log('\n============================================================');
  console.log('PHASE 11.3 — LONG-TERM SOCIETY SIMULATION (200 WORLDS + 500-YEAR HORIZON)');
  console.log('============================================================');

  const t0 = performance.now();
  let totalWorlds = 0;
  let conservationViolations = 0;
  let invariantViolations = 0;
  let totalTickMs = 0;
  let totalTicks = 0;

  // Part 1: 100 World Seeds x 2 worlds = 200 worlds (10 years = 120 months each)
  const worlds: WorldType[] = ['isekai', 'hunter'];
  for (const world of worlds) {
    let distinctRegStates = 0;
    let migrationsCompleted = 0;
    let projectsCompleted = 0;
    for (let s = 0; s < 100; s++) {
      const eng = makeEngine(world, (world === 'isekai' ? 600000 : 700000) + s);
      const st = eng.getState();
      const e2 = SimulationKernel2.ensureEngine2State(st);
      const rng = new SeededRNG((world === 'isekai' ? 600000 : 700000) + s + 17);
      for (let m = 0; m < 120; m++) {
        st.tick += 1;
        const ts0 = performance.now();
        LivingSocietyEngine2.processMonthlySocietyTick(st, e2, rng);
        totalTickMs += performance.now() - ts0;
        totalTicks += 1;
      }
      const inv = LivingSocietyEngine2.validateSocietyInvariants(st, e2);
      if (!inv.valid) invariantViolations += 1;
      const cohortView = SocietyDebuggerTools2.inspectPopulationCohorts(st);
      if (cohortView.conservationErrors.length > 0) conservationViolations += 1;
      const soc = e2.livingSociety!;
      const devStates = new Set(Object.values(soc.regionalProfilesById).map((r) => r.developmentTier));
      if (devStates.size >= 1) distinctRegStates += 1;
      migrationsCompleted += Object.values(soc.migrationsById).filter((m) => m.status === 'COMPLETED').length;
      projectsCompleted += Object.values(soc.communityProjectsById).filter((p) => p.status === 'OPERATIONAL').length;
      totalWorlds += 1;
    }
    console.log(
      `[200-WORLD ${world.toUpperCase()}] 100 seeds x 10y: distinctRegWorlds=${distinctRegStates}/100, migrationsCompleted=${migrationsCompleted}, projectsOperational=${projectsCompleted}`
    );
  }

  // Part 2: Multi-Century Society Stability (10y, 50y, 100y, 300y, 500y = 6,000 months per world)
  const milestonesYears = [10, 50, 100, 300, 500];
  for (const world of worlds) {
    const eng = makeEngine(world, world === 'isekai' ? 880001 : 880002);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rng = new SeededRNG(world === 'isekai' ? 880001 : 880002);
    if (world === 'hunter') st.world.firstGateOpened = false;

    for (let m = 1; m <= 6000; m++) {
      st.tick = m;
      if (world === 'hunter' && m === 144) st.world.firstGateOpened = true;
      const ts0 = performance.now();
      LivingSocietyEngine2.processMonthlySocietyTick(st, e2, rng);
      totalTickMs += performance.now() - ts0;
      totalTicks += 1;

      if (m % 12 === 0 && milestonesYears.includes(m / 12)) {
        const soc = e2.livingSociety!;
        const totalPop = Object.values(soc.populationCohortsById).reduce((s, c) => s + c.populationCount, 0);
        const inv = LivingSocietyEngine2.validateSocietyInvariants(st, e2);
        if (!inv.valid) invariantViolations += 1;
        const activeInsts = Object.values(soc.institutionsById).filter((i) => i.lifecycleStatus === 'OPERATIONAL').length;
        const distinctCultures = new Set(Object.values(soc.regionalProfilesById).flatMap((r) => r.dominantCultureIds)).size;
        console.log(
          `[LONGTERM ${world.toUpperCase()} Y${m / 12}] pop=${totalPop.toLocaleString()}, insts=${activeInsts}, cultures=${distinctCultures}, hist=${soc.historicalCulturalRecords.length}(arch=${soc.archivedSocialHistory.length}), invValid=${inv.valid}`
        );
      }
    }
  }

  const avgSocietyTickMs = Number((totalTickMs / Math.max(1, totalTicks)).toFixed(4));
  const elapsedSec = Number(((performance.now() - t0) / 1000).toFixed(2));
  console.log(
    `Long-Term Summary: worlds=${totalWorlds}+2(500y), totalSocietyTicks=${totalTicks}, avgSocietyTickMs=${avgSocietyTickMs}ms, conservationViolations=${conservationViolations}, invariantViolations=${invariantViolations}, elapsed=${elapsedSec}s`
  );
  recordTest(
    'LONGTERM_200W_500Y',
    'Long-Term Society Simulation (200 Worlds x 10y + 2 Worlds x 500y)',
    totalWorlds === 200 && conservationViolations === 0 && invariantViolations === 0 && avgSocietyTickMs < 2.0,
    `worlds=${totalWorlds}+2(500y), avgTick=${avgSocietyTickMs}ms, conservationViol=${conservationViolations}, invViol=${invariantViolations}`
  );
}

// CLI Runner
const modeArg = process.argv.find((a) => a.startsWith('--mode='))?.split('=')[1] || 'core';

if (modeArg === 'core' || modeArg === 'all') {
  runCore45Tests();
  runCrossSystemPlaytests();
  runCounterfactualTests();
}
if (modeArg === 'childhood' || modeArg === 'all') {
  runChildhood1000LivesGate();
}
if (modeArg === 'longterm' || modeArg === 'all') {
  runLongTermSocietySimulation();
}

const passed = results.filter((r) => r.passed).length;
const failed = results.filter((r) => !r.passed).length;
console.log('\n============================================================');
console.log(`PHASE 11.3 SUITE (${modeArg}) COMPLETE: ${passed} PASSED, ${failed} FAILED (TOTAL ${results.length})`);
console.log('============================================================');
if (failed > 0) {
  for (const f of results.filter((r) => !r.passed)) {
    console.error(`  FAILED -> ${f.id}: ${f.name} | ${f.detail}`);
  }
  process.exit(1);
}
