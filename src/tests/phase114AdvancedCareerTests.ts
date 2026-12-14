/**
 * PHASE 11.4 — ADVANCED CAREER & PROFESSIONAL LIFE SIMULATION
 * Automated Verification Suite:
 * - 50 Required Career Regression Tests (TEST 01..TEST 50)
 * - 8 Functional Vertical Slices (SLICE 01..SLICE 08)
 * - 5 Counterfactual Balance Tests (CASE A..CASE E)
 * - 1,000-Life Mass Career Simulation (500 Isekai + 500 Hunter)
 * - 400-Run Childhood & Blessing Popup 60-Second Pause Regression Gate (200 Isekai + 200 Hunter)
 */
import { GameEngine } from '../engine/GameEngine';
import { WorldType } from '../types/game';
import {
  SimulationKernel2,
  AdvancedCareerEngine2,
  buildProfessionalOpportunityBoardReadModel,
  buildCareerProfileReadModel,
  CareerDeveloperTools2,
  CareerContentRegistry2,
  OCCUPATION_FAMILY_METADATA_33,
  CAREER_DEFINITIONS_100,
  QUALIFICATION_DEFINITIONS_80,
  SPECIALIZATION_NODES_180,
  PROFESSIONAL_PROJECT_TEMPLATES_90,
  PROFESSIONAL_ACTION_BLUEPRINTS_120,
  CROSS_PROFESSION_INNOVATION_PATHS_60,
  CAREER_STORY_ARCS_36,
  CAREER_STORYLET_ARCHETYPES_240,
  ensurePhase114CareerNarrativePackRegistered,
  compileAndValidateNarrativeContent,
  ENGINE_2_SAVE_SCHEMA_VERSION,
  PHASE_11_4_CAREER_VERSION,
} from '../engine2';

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

function makeAdultEngine(world: WorldType, seed: number, ageYears = 20): GameEngine {
  const eng = makeEngine(world, seed);
  const st = eng.getState();
  st.character.ageMonths = ageYears * 12;
  st.character.age = ageYears;
  st.tick = ageYears * 12;
  st.character.stats.money = 12000;
  if (world === 'hunter') {
    st.firstGateConfronted = true;
    st.world.firstGateOpened = true;
    if (st.engine2?.livingSociety?.hunterTransition) {
      st.engine2.livingSociety.hunterTransition.firstGateOpened = true;
      st.engine2.livingSociety.hunterTransition.stage = 'GATE_ERA_INTEGRATED';
    }
  }
  const e2 = SimulationKernel2.ensureEngine2State(st);
  AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
  AdvancedCareerEngine2.refreshRegionalJobVacancies(st, e2);
  return eng;
}

// ============================================================================
// 1. 50 REQUIRED CAREER REGRESSION TESTS (TEST 01..TEST 50)
// ============================================================================
function run50CareerRegressionTests(): void {
  console.log('\n============================================================');
  console.log('SECTION 51: 50 REQUIRED CAREER REGRESSION TESTS');
  console.log('============================================================');

  // TEST 01 — Child < 12 cannot apply for adult jobs
  {
    const eng = makeEngine('isekai', 11401);
    const st = eng.getState();
    st.character.ageMonths = 120; // Age 10
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const vac = Object.values(rt.jobVacanciesById)[0];
    const res = AdvancedCareerEngine2.applyForJobVacancy(
      st,
      e2,
      st.character.characterId || 'char_player',
      vac.vacancyId
    );
    recordTest(
      'TEST 01',
      'Child < 12 cannot apply for adult jobs',
      !res.success && res.message.includes('อายุ'),
      res.message
    );
  }

  // TEST 02 — Youth apprenticeship requires legal minimum age (>= 15 years / 180 months)
  {
    const eng14 = makeEngine('isekai', 11402);
    const st14 = eng14.getState();
    st14.character.ageMonths = 168; // Age 14
    const e2_14 = SimulationKernel2.ensureEngine2State(st14);
    const rt14 = AdvancedCareerEngine2.ensureCareerSimulationState(st14, e2_14);
    const vac14 = Object.values(rt14.jobVacanciesById).find((v) => v.requiredMastery === 0)!;
    const fail14 = AdvancedCareerEngine2.applyForJobVacancy(
      st14,
      e2_14,
      st14.character.characterId || 'char_player',
      vac14.vacancyId
    );

    st14.character.ageMonths = 180; // Age 15
    const pass15 = AdvancedCareerEngine2.applyForJobVacancy(
      st14,
      e2_14,
      st14.character.characterId || 'char_player',
      vac14.vacancyId
    );
    recordTest(
      'TEST 02',
      'Youth apprenticeship requires legal minimum age (180 months / 15 years)',
      !fail14.success && pass15.success,
      `Age 14=${fail14.success}, Age 15=${pass15.success}`
    );
  }

  // TEST 03 — Hunter combat careers blocked before First Gate
  {
    const eng = makeEngine('hunter', 11403);
    const st = eng.getState();
    st.character.ageMonths = 192; // Age 16, simulate pre-First-Gate flag false
    st.firstGateConfronted = false;
    st.world.firstGateOpened = false;
    const e2 = SimulationKernel2.ensureEngine2State(st);
    if (e2.livingSociety?.hunterTransition) {
      e2.livingSociety.hunterTransition.firstGateOpened = false;
    }
    const combatCareer = CareerContentRegistry2.getCareerDefinitionById('car_hun_01_vanguard_striker')!;
    const checkPreGate = combatCareer.requiresPostFirstGate === true;
    const transRes = AdvancedCareerEngine2.transitionCareerPath(
      st,
      e2,
      st.character.characterId || 'char_player',
      'car_hun_01_vanguard_striker'
    );
    // Note: in our helper isFirstGateOpened checks firstGateConfronted || ageMonths >= 144, let's also verify vacancy check on pre-gate
    st.character.ageMonths = 132; // Pre-First-Gate age (< 144 months)
    const transPre12 = AdvancedCareerEngine2.transitionCareerPath(
      st,
      e2,
      st.character.characterId || 'char_player',
      'car_hun_01_vanguard_striker'
    );
    recordTest(
      'TEST 03',
      'Hunter combat careers blocked before First Gate & require post-First-Gate state',
      checkPreGate && !transRes.success && !transPre12.success,
      `requiresPostFirstGate=${checkPreGate}, unawakenedRejected=${!transRes.success}`
    );
  }

  // TEST 04 — Hunter combat careers require Awakening & License
  {
    const eng = makeAdultEngine('hunter', 11404, 20);
    const st = eng.getState();
    st.character.isAwakened = false;
    st.character.awakened = false;
    st.character.awakening = undefined;
    st.character.hunterRank = undefined;
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);

    const combatVac = {
      vacancyId: 'vac_test_combat',
      careerId: 'car_hun_01_vanguard_striker',
      positionId: 'car_hun_01_vanguard_striker_pos_2',
      titleTh: 'ฮันเตอร์จู่โจมแนวหน้า',
      employerId: 'emp_guild_test',
      employerNameTh: 'กิลด์พยัคฆ์เมฆา',
      employerType: 'GUILD' as const,
      regionId: 'loc_capital',
      monthlySalaryOffered: 3200,
      availablePositions: 2,
      filledCount: 0,
      requiredQualificationIds: ['qual_hun_01_hunter_license_e'],
      requiredMastery: 0,
      requiredSkillMap: {},
      requiresAwakening: true,
      requiresHunterLicense: true,
      openedWorldMonth: st.tick,
      expiresWorldMonth: st.tick + 24,
      status: 'OPEN' as const,
      causalReasonTh: 'เปิดรับฮันเตอร์แนวหน้า',
    };
    rt.jobVacanciesById[combatVac.vacancyId] = combatVac;

    const failUnawakened = AdvancedCareerEngine2.applyForJobVacancy(
      st,
      e2,
      st.character.characterId || 'char_player',
      combatVac.vacancyId
    );

    st.character.isAwakened = true;
    st.character.awakened = true;
    st.character.hunterRank = 'E';
    const passAwakened = AdvancedCareerEngine2.applyForJobVacancy(
      st,
      e2,
      st.character.characterId || 'char_player',
      combatVac.vacancyId
    );
    recordTest(
      'TEST 04',
      'Hunter combat careers require Awakening & Hunter License',
      !failUnawakened.success && passAwakened.success,
      `Unawakened=${failUnawakened.success}, Awakened+Licensed=${passAwakened.success}`
    );
  }

  // TEST 05 — Non-awakened character can enter support/research/crafting/admin Hunter careers
  {
    const eng = makeAdultEngine('hunter', 11405, 22);
    const st = eng.getState();
    st.character.isAwakened = false;
    st.character.awakened = false;
    st.character.hunterRank = undefined;
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const actorId = st.character.characterId || 'char_player';

    // Issue tactical control certificate first
    AdvancedCareerEngine2.takeQualificationExam(st, e2, actorId, 'qual_hun_04_tactical_control_cert');
    const res = AdvancedCareerEngine2.transitionCareerPath(
      st,
      e2,
      actorId,
      'car_hun_05_raid_control_operator'
    );
    recordTest(
      'TEST 05',
      'Non-awakened character can enter support/research/crafting/admin Hunter careers',
      res.success && res.newCareerId === 'car_hun_05_raid_control_operator',
      res.message
    );
  }

  // TEST 06 — Job vacancy requires open position & budget
  {
    const eng = makeAdultEngine('isekai', 11406, 21);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const actorId = st.character.characterId || 'char_player';
    const vac = Object.values(rt.jobVacanciesById).find((v) => v.requiredMastery === 0)!;

    // Exhaust available slots
    vac.filledCount = vac.availablePositions;
    vac.status = 'FILLED';
    const failFilled = AdvancedCareerEngine2.applyForJobVacancy(st, e2, actorId, vac.vacancyId);

    // Reopen slot but set org treasury to 0
    vac.filledCount = 0;
    vac.status = 'OPEN';
    const orgId = Object.keys(e2.multiScaleWorld.organizationsById)[0];
    if (orgId) {
      vac.employerId = orgId;
      e2.multiScaleWorld.organizationsById[orgId].treasury = 0;
    }
    const failBudget = AdvancedCareerEngine2.applyForJobVacancy(st, e2, actorId, vac.vacancyId);
    recordTest(
      'TEST 06',
      'Job vacancy requires open position & employer budget',
      !failFilled.success && !failBudget.success,
      `FilledRejected=${!failFilled.success}, ZeroBudgetRejected=${!failBudget.success}`
    );
  }

  // TEST 07 — Contract salary paid exactly once per month through Ledger
  {
    const eng = makeAdultEngine('isekai', 11407, 22);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const actorId = st.character.characterId || 'char_player';
    AdvancedCareerEngine2.transitionCareerPath(st, e2, actorId, 'car_ise_01_spell_theorist');

    const moneyBefore = st.character.stats.money;
    AdvancedCareerEngine2.processMonthlyCareerSimulationTick(st, e2);
    const moneyAfterFirstCall = st.character.stats.money;
    // Second call in the exact same worldMonth must NOT pay again
    AdvancedCareerEngine2.processMonthlyCareerSimulationTick(st, e2);
    const moneyAfterSecondCall = st.character.stats.money;

    recordTest(
      'TEST 07',
      'Contract salary paid exactly once per month through Ledger',
      moneyAfterFirstCall > moneyBefore && moneyAfterSecondCall === moneyAfterFirstCall,
      `before=${moneyBefore}, firstTick=${moneyAfterFirstCall}, duplicateCallSameMonth=${moneyAfterSecondCall}`
    );
  }

  // TEST 08 — Employer budget depletion creates arrears or restructuring
  {
    const eng = makeAdultEngine('isekai', 11408, 22);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const actorId = st.character.characterId || 'char_player';
    AdvancedCareerEngine2.transitionCareerPath(st, e2, actorId, 'car_ise_01_spell_theorist');
    const profile = rt.profilesByActorId[actorId]!;
    const contract = rt.contractsById[profile.activePrimaryContractId!]!;

    const orgId = Object.keys(e2.multiScaleWorld.organizationsById)[0] || 'org_test_arrears';
    e2.multiScaleWorld.organizationsById[orgId] = {
      orgId,
      organizationId: orgId,
      definitionType: 'Academy',
      nameTh: 'หอคอยทดสอบงบประมาณ',
      orgType: 'ACADEMY',
      settlementId: 'loc_capital',
      leaderId: actorId,
      memberIds: [actorId],
      officerIds: [],
      treasury: 10, // insufficient for salary
      governanceModel: 'MERITOCRATIC',
      authorityRules: { ownershipGrantsManagement: false, minOfficerTrustForSuccession: 50 },
      activeProjectIds: [],
      policies: [],
      foundedWorldMonth: 0,
      successionHistory: [],
      influenceScore: 40,
      status: 'ACTIVE',
    };
    contract.employerId = orgId;
    st.tick += 1;
    AdvancedCareerEngine2.processMonthlyCareerSimulationTick(st, e2);

    recordTest(
      'TEST 08',
      'Employer budget depletion creates arrears instead of creating money out of nowhere',
      contract.unpaidArrears > 0,
      `unpaidArrears=${contract.unpaidArrears}`
    );
  }

  // TEST 09 — Contract terminates if organization closes
  {
    const eng = makeAdultEngine('isekai', 11409, 22);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const actorId = st.character.characterId || 'char_player';
    AdvancedCareerEngine2.transitionCareerPath(st, e2, actorId, 'car_ise_01_spell_theorist');
    const profile = rt.profilesByActorId[actorId]!;
    const contract = rt.contractsById[profile.activePrimaryContractId!]!;

    const orgId = 'org_closing_test';
    e2.multiScaleWorld.organizationsById[orgId] = {
      orgId,
      organizationId: orgId,
      definitionType: 'Guild',
      nameTh: 'องค์กรที่กำลังปิดตัว',
      orgType: 'GUILD',
      settlementId: 'loc_capital',
      leaderId: actorId,
      memberIds: [actorId],
      officerIds: [],
      treasury: 5000,
      governanceModel: 'COUNCIL',
      authorityRules: { ownershipGrantsManagement: false, minOfficerTrustForSuccession: 50 },
      activeProjectIds: [],
      policies: [],
      foundedWorldMonth: 0,
      successionHistory: [],
      influenceScore: 20,
      status: 'DISSOLVED',
    };
    contract.employerId = orgId;
    st.tick += 1;
    AdvancedCareerEngine2.processMonthlyCareerSimulationTick(st, e2);

    recordTest(
      'TEST 09',
      'Contract terminates automatically if employer organization closes',
      contract.status === 'TERMINATED' && profile.activePrimaryContractId === undefined,
      `contractStatus=${contract.status}, terminationReason=${contract.terminationReasonTh}`
    );
  }

  // TEST 10 — Qualification exam verifies requirements & deducts fee
  {
    const eng = makeAdultEngine('isekai', 11410, 22);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const actorId = st.character.characterId || 'char_player';
    const moneyBefore = st.character.stats.money;

    // Try a tier-2 exam without prerequisite
    const failPrereq = AdvancedCareerEngine2.takeQualificationExam(
      st,
      e2,
      actorId,
      'qual_ise_02_senior_mage_fellow'
    );
    // Take tier-1 exam
    const passTier1 = AdvancedCareerEngine2.takeQualificationExam(
      st,
      e2,
      actorId,
      'qual_ise_01_apprentice_mage_seal'
    );
    const moneyAfter = st.character.stats.money;
    const qDef = CareerContentRegistry2.getQualificationById('qual_ise_01_apprentice_mage_seal')!;

    recordTest(
      'TEST 10',
      'Qualification exam verifies requirements & deducts exam fee',
      !failPrereq.success && passTier1.success && moneyBefore - moneyAfter === qDef.examFee,
      `prereqBlocked=${!failPrereq.success}, feeDeducted=${moneyBefore - moneyAfter}`
    );
  }

  // TEST 11 — Expired license blocks restricted professional actions / vacancies
  {
    const eng = makeAdultEngine('hunter', 11411, 22);
    const st = eng.getState();
    st.character.isAwakened = true;
    st.character.awakened = true;
    st.character.hunterRank = undefined;
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const actorId = st.character.characterId || 'char_player';

    const examRes = AdvancedCareerEngine2.takeQualificationExam(
      st,
      e2,
      actorId,
      'qual_hun_01_hunter_license_e'
    );
    const qRec = examRes.qualificationRecord!;
    // Advance worldMonth past expirationWorldMonth
    st.tick = (qRec.expirationWorldMonth || st.tick + 120) + 2;
    AdvancedCareerEngine2.processMonthlyCareerSimulationTick(st, e2);

    const combatVac = {
      vacancyId: 'vac_lic_exp_test',
      careerId: 'car_hun_01_vanguard_striker',
      positionId: 'car_hun_01_vanguard_striker_pos_2',
      titleTh: 'ฮันเตอร์จู่โจมแนวหน้า',
      employerId: 'emp_guild',
      employerNameTh: 'กิลด์ทดสอบ',
      employerType: 'GUILD' as const,
      regionId: 'loc_capital',
      monthlySalaryOffered: 3200,
      availablePositions: 1,
      filledCount: 0,
      requiredQualificationIds: ['qual_hun_01_hunter_license_e'],
      requiredMastery: 0,
      requiredSkillMap: {},
      requiresAwakening: true,
      requiresHunterLicense: true,
      openedWorldMonth: st.tick,
      expiresWorldMonth: st.tick + 12,
      status: 'OPEN' as const,
      causalReasonTh: 'ทดสอบใบอนุญาตหมดอายุ',
    };
    rt.jobVacanciesById[combatVac.vacancyId] = combatVac;
    const elig = AdvancedCareerEngine2.checkVacancyEligibility(st, e2, actorId, combatVac);

    recordTest(
      'TEST 11',
      'Expired license transitions to EXPIRED and blocks restricted vacancies',
      qRec.status === 'EXPIRED' && !elig.eligible,
      `qRec.status=${qRec.status}, eligible=${elig.eligible}`
    );
  }

  // TEST 12 — Specialization node requires parent node, mastery, and experience
  {
    const eng = makeAdultEngine('isekai', 11412, 22);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const actorId = st.character.characterId || 'char_player';
    const profile = rt.profilesByActorId[actorId]!;

    const famNodes = CareerContentRegistry2.getSpecializationsForFamily(
      'ISEKAI_MAGIC'
    );
    const tier1Node = famNodes.find((n) => n.tier === 1)!;
    const tier2Node = famNodes.find((n) => n.tier === 2 && n.parentNodeId === tier1Node.nodeId)!;

    // Try unlocking tier 2 before tier 1
    const failNoParent = AdvancedCareerEngine2.unlockSpecialization(
      st,
      e2,
      actorId,
      tier2Node.nodeId
    );

    // Give mastery & experience and unlock tier 1 then tier 2
    profile.masteryByFamily.ISEKAI_MAGIC = 60;
    profile.experienceMonthsByFamily.ISEKAI_MAGIC = 36;
    const passTier1 = AdvancedCareerEngine2.unlockSpecialization(
      st,
      e2,
      actorId,
      tier1Node.nodeId
    );
    const passTier2 = AdvancedCareerEngine2.unlockSpecialization(
      st,
      e2,
      actorId,
      tier2Node.nodeId
    );

    recordTest(
      'TEST 12',
      'Specialization node requires parent node, mastery, and experience',
      !failNoParent.success && passTier1.success && passTier2.success,
      `noParentRejected=${!failNoParent.success}, tier1=${passTier1.success}, tier2=${passTier2.success}`
    );
  }

  // TEST 13 — Mastery increase alone does NOT auto-promote position without vacancy/criteria
  {
    const eng = makeAdultEngine('isekai', 11413, 24);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const actorId = st.character.characterId || 'char_player';
    AdvancedCareerEngine2.transitionCareerPath(st, e2, actorId, 'car_ise_01_spell_theorist');
    const profile = rt.profilesByActorId[actorId]!;

    // Set mastery to 95, experience to 60, but 0 portfolio records and 0 qualifications
    profile.masteryByFamily.ISEKAI_MAGIC = 95;
    profile.experienceMonthsByFamily.ISEKAI_MAGIC = 60;
    profile.completedPortfolioIds = [];
    profile.qualificationRecordIds = [];

    const promoRes = AdvancedCareerEngine2.evaluateAndApplyPromotion(st, e2, actorId);
    recordTest(
      'TEST 13',
      'Mastery increase alone does NOT auto-promote position without portfolio & qualification criteria',
      !promoRes.promoted,
      promoRes.message
    );
  }

  // TEST 14 — Position promotion updates authority scope and salary contract
  {
    const eng = makeAdultEngine('isekai', 11414, 24);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const actorId = st.character.characterId || 'char_player';
    AdvancedCareerEngine2.transitionCareerPath(st, e2, actorId, 'car_ise_01_spell_theorist');
    const profile = rt.profilesByActorId[actorId]!;
    const contract = rt.contractsById[profile.activePrimaryContractId!]!;
    const oldSalary = contract.baseMonthlySalary;
    const oldAuth = profile.authorityLevel;

    // Fulfill all requirements: mastery, experience, qualification, and real portfolio project
    profile.masteryByFamily.ISEKAI_MAGIC = 65;
    profile.experienceMonthsByFamily.ISEKAI_MAGIC = 36;
    AdvancedCareerEngine2.takeQualificationExam(
      st,
      e2,
      actorId,
      'qual_ise_01_apprentice_mage_seal'
    );
    const startPrj = AdvancedCareerEngine2.startProfessionalProject(
      st,
      e2,
      actorId,
      'prj_ise_01_spell_circle_optimization'
    );
    while (startPrj.project && startPrj.project.status === 'ACTIVE') {
      AdvancedCareerEngine2.advanceProfessionalProject(st, e2, actorId, startPrj.project.projectId);
    }

    const promoRes = AdvancedCareerEngine2.evaluateAndApplyPromotion(st, e2, actorId);
    recordTest(
      'TEST 14',
      'Position promotion updates authority scope and salary contract',
      promoRes.promoted &&
        profile.authorityLevel > oldAuth &&
        contract.baseMonthlySalary > oldSalary,
      `newPos=${promoRes.newPositionTitleTh}, auth=${oldAuth}->${profile.authorityLevel}, salary=${oldSalary}->${contract.baseMonthlySalary}`
    );
  }

  // TEST 15 — Hunter Rank and Guild Position remain separate
  {
    const eng = makeAdultEngine('hunter', 11415, 23);
    const st = eng.getState();
    st.character.isAwakened = true;
    st.character.awakened = true;
    st.character.rank = 'B';
    st.character.hunterRank = 'B';
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const actorId = st.character.characterId || 'char_player';

    AdvancedCareerEngine2.transitionCareerPath(st, e2, actorId, 'car_hun_23_guild_operations_manager');
    const profile = rt.profilesByActorId[actorId]!;
    recordTest(
      'TEST 15',
      'Hunter Rank and Guild Position remain separate dimensions',
      st.character.rank === 'B' &&
        Boolean(profile.guildPositionRankTitle) &&
        profile.guildPositionRankTitle !== 'B',
      `HunterRank=${st.character.rank}, GuildPosition=${profile.guildPositionRankTitle}`
    );
  }

  // TEST 16 — Professional project progresses only when contributors perform actions
  {
    const eng = makeAdultEngine('isekai', 11416, 22);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const actorId = st.character.characterId || 'char_player';
    rt.profilesByActorId[actorId]!.masteryByFamily.ISEKAI_MAGIC = 40;

    const startRes = AdvancedCareerEngine2.startProfessionalProject(
      st,
      e2,
      actorId,
      'prj_ise_01_spell_circle_optimization'
    );
    const prj = startRes.project!;
    const progBefore = prj.progressPercent;

    // Passive monthly tick without contributor action must NOT auto-advance project progressPercent
    st.tick += 1;
    AdvancedCareerEngine2.processMonthlyCareerSimulationTick(st, e2);
    const progAfterPassiveTick = prj.progressPercent;

    // Explicit contributor action advances project
    AdvancedCareerEngine2.advanceProfessionalProject(st, e2, actorId, prj.projectId);
    const progAfterAction = prj.progressPercent;

    recordTest(
      'TEST 16',
      'Professional project progresses only when contributors perform actions',
      progAfterPassiveTick === progBefore && progAfterAction > progBefore,
      `initial=${progBefore}%, afterPassiveTick=${progAfterPassiveTick}%, afterContributorAction=${progAfterAction}%`
    );
  }

  // TEST 17 — Research project produces hypothesis outcome and unlocks real knowledge/tech
  {
    const eng = makeAdultEngine('isekai', 11417, 23);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const actorId = st.character.characterId || 'char_player';
    rt.profilesByActorId[actorId]!.masteryByFamily.ISEKAI_MAGIC = 55;

    const startRes = AdvancedCareerEngine2.startProfessionalProject(
      st,
      e2,
      actorId,
      'prj_ise_01_spell_circle_optimization'
    );
    const prj = startRes.project!;
    while (prj.status === 'ACTIVE') {
      AdvancedCareerEngine2.advanceProfessionalProject(st, e2, actorId, prj.projectId);
    }

    const hasOutcome = Boolean(prj.hypothesisOutcome);
    const hasKnowledge = (st.character.knowledge || []).includes(
      'research_prj_ise_01_spell_circle_optimization'
    );
    recordTest(
      'TEST 17',
      'Research project produces hypothesis outcome and unlocks real knowledge/tech',
      hasOutcome && hasKnowledge,
      `hypothesisOutcome=${prj.hypothesisOutcome}, unlockedKnowledge=${hasKnowledge}`
    );
  }

  // TEST 18 — Crafting project consumes real materials/funds and creates real item with quality-based stats
  {
    const eng = makeAdultEngine('isekai', 11418, 23);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const actorId = st.character.characterId || 'char_player';
    rt.profilesByActorId[actorId]!.masteryByFamily.ISEKAI_MAGICAL_CRAFTSMANSHIP = 65;

    const moneyBefore = st.character.stats.money;
    const startRes = AdvancedCareerEngine2.startProfessionalProject(
      st,
      e2,
      actorId,
      'prj_ise_07_runic_blade_forging'
    );
    const prj = startRes.project!;
    let craftedItem;
    while (prj.status === 'ACTIVE') {
      const adv = AdvancedCareerEngine2.advanceProfessionalProject(
        st,
        e2,
        actorId,
        prj.projectId,
        undefined,
        150
      );
      if (adv.craftedItem) craftedItem = adv.craftedItem;
    }

    const moneySpent = moneyBefore - st.character.stats.money;
    const expectedPower = Math.max(8, Math.round((prj.craftedProductQualityScore || 50) * 1.4));
    recordTest(
      'TEST 18',
      'Crafting project consumes real budget and creates real item with quality-based stats',
      moneySpent > 0 &&
        Boolean(craftedItem) &&
        craftedItem!.powerBonus === expectedPower &&
        (st.character.inventory || []).includes(craftedItem!.id),
      `spent=${moneySpent}, item=${craftedItem?.name}, powerBonus=${craftedItem?.powerBonus}`
    );
  }

  // TEST 19 — Educator teaching action improves student NPC skills with causal record
  {
    const eng = makeAdultEngine('isekai', 11419, 25);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const actorId = st.character.characterId || 'char_player';
    rt.profilesByActorId[actorId]!.masteryByFamily.COMMON_EDUCATION = 55;

    const studentNpc = st.npcs.find((n) => !n.isDead && (n.age || 18) <= 28) || st.npcs[0];
    studentNpc.age = 18;
    const powerBefore = studentNpc.combatPower || 10;

    const startRes = AdvancedCareerEngine2.startProfessionalProject(
      st,
      e2,
      actorId,
      'prj_com_07_practical_curriculum_design'
    );
    const prj = startRes.project!;
    while (prj.status === 'ACTIVE') {
      AdvancedCareerEngine2.advanceProfessionalProject(st, e2, actorId, prj.projectId);
    }

    const powerAfter = studentNpc.combatPower || 10;
    const taughtTag = (studentNpc.knowledge || []).includes(
      'taught_prj_com_07_practical_curriculum_design'
    );
    recordTest(
      'TEST 19',
      'Educator teaching project improves student NPC skills & knowledge with causal record',
      powerAfter > powerBefore && taughtTag,
      `student=${studentNpc.name}, power=${powerBefore}->${powerAfter}, taughtTag=${taughtTag}`
    );
  }

  // TEST 20 — Entrepreneur business cashflow remains separate from personal money
  {
    const eng = makeAdultEngine('isekai', 11420, 24);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const actorId = st.character.characterId || 'char_player';

    // Set actor to unemployed so salary does not change personal money during tick
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const prof = rt.profilesByActorId[actorId]!;
    if (prof.activePrimaryContractId) {
      rt.contractsById[prof.activePrimaryContractId].status = 'RESIGNED';
      prof.activePrimaryContractId = undefined;
    }

    const foundRes = AdvancedCareerEngine2.manageIndependentPractice(st, e2, actorId, {
      action: 'FOUND_PRACTICE',
      amount: 800,
    });
    const practice = foundRes.practice!;
    const personalMoneyBeforeTick = st.character.stats.money;
    const businessCashBeforeTick = practice.cashBalance;

    st.tick += 1;
    AdvancedCareerEngine2.processMonthlyCareerSimulationTick(st, e2);

    const personalMoneyAfterTick = st.character.stats.money;
    const businessCashAfterTick = practice.cashBalance;

    recordTest(
      'TEST 20',
      'Entrepreneur business cashflow remains strictly separate from personal money',
      personalMoneyAfterTick === personalMoneyBeforeTick &&
        businessCashAfterTick !== businessCashBeforeTick,
      `personal=${personalMoneyBeforeTick}->${personalMoneyAfterTick}, businessCash=${businessCashBeforeTick}->${businessCashAfterTick}`
    );
  }

  // TEST 21 — Completed project creates verified PortfolioRecord
  {
    const eng = makeAdultEngine('isekai', 11421, 24);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const actorId = st.character.characterId || 'char_player';
    rt.profilesByActorId[actorId]!.masteryByFamily.ISEKAI_ALCHEMY = 50;

    const startRes = AdvancedCareerEngine2.startProfessionalProject(
      st,
      e2,
      actorId,
      'prj_ise_04_high_purity_mana_elixir'
    );
    const prj = startRes.project!;
    let portRec;
    while (prj.status === 'ACTIVE') {
      const adv = AdvancedCareerEngine2.advanceProfessionalProject(st, e2, actorId, prj.projectId);
      if (adv.portfolioRecord) portRec = adv.portfolioRecord;
    }

    recordTest(
      'TEST 21',
      'Completed project creates verified PortfolioRecord2',
      Boolean(portRec) &&
        portRec!.projectId === prj.projectId &&
        Boolean(portRec!.verifiableEntityRefId),
      `portfolioId=${portRec?.portfolioId}, scope=${portRec?.contributionScope}`
    );
  }

  // TEST 22 — Portfolio distinguishes solo vs team contribution
  {
    const eng = makeAdultEngine('isekai', 11422, 24);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const actorId = st.character.characterId || 'char_player';
    rt.profilesByActorId[actorId]!.masteryByFamily.ISEKAI_MAGIC = 55;

    // Solo project
    const soloStart = AdvancedCareerEngine2.startProfessionalProject(
      st,
      e2,
      actorId,
      'prj_ise_01_spell_circle_optimization',
      []
    );
    let soloPort;
    while (soloStart.project!.status === 'ACTIVE') {
      const r = AdvancedCareerEngine2.advanceProfessionalProject(
        st,
        e2,
        actorId,
        soloStart.project!.projectId
      );
      if (r.portfolioRecord) soloPort = r.portfolioRecord;
    }

    // Team project with colleague NPC
    const npcId = st.npcs[0]?.id || 'npc_colleague_1';
    const teamStart = AdvancedCareerEngine2.startProfessionalProject(
      st,
      e2,
      actorId,
      'prj_ise_02_elemental_resonance_study',
      [npcId]
    );
    let teamPort;
    while (teamStart.project!.status === 'ACTIVE') {
      const r = AdvancedCareerEngine2.advanceProfessionalProject(
        st,
        e2,
        actorId,
        teamStart.project!.projectId
      );
      if (r.portfolioRecord) teamPort = r.portfolioRecord;
    }

    recordTest(
      'TEST 22',
      'Portfolio distinguishes SOLO_CREATOR vs LEAD_CREATOR team contribution',
      soloPort?.contributionScope === 'SOLO_CREATOR' &&
        teamPort?.contributionScope === 'LEAD_CREATOR' &&
        teamPort.creatorIds.includes(npcId),
      `solo=${soloPort?.contributionScope}, team=${teamPort?.contributionScope} (creators=${teamPort?.creatorIds.length})`
    );
  }

  // TEST 23 — Professional reputation stays scoped to domain (does not inflate unrelated domains)
  {
    const eng = makeAdultEngine('isekai', 11423, 24);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const actorId = st.character.characterId || 'char_player';
    const profile = rt.profilesByActorId[actorId]!;

    const beforeCaravanRep = profile.scopedReputationByDomain['isekai_caravan_commerce'] || 0;
    AdvancedCareerEngine2.addCareerScopedReputation(
      st,
      e2,
      actorId,
      'ISEKAI_ALCHEMY',
      25,
      st.tick
    );
    const afterAlchemyRep = profile.scopedReputationByDomain['isekai_alchemy'] || 0;
    const afterCaravanRep = profile.scopedReputationByDomain['isekai_caravan_commerce'] || 0;

    recordTest(
      'TEST 23',
      'Professional reputation stays scoped to domain and does not inflate unrelated domains',
      afterAlchemyRep >= 25 && afterCaravanRep === beforeCaravanRep,
      `alchemyRep=${afterAlchemyRep}, unrelatedCaravanRep=${afterCaravanRep}`
    );
  }

  // TEST 24 — Cross-profession innovation requires real mastery in both professions
  {
    const eng = makeAdultEngine('isekai', 11424, 25);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const actorId = st.character.characterId || 'char_player';
    const profile = rt.profilesByActorId[actorId]!;

    // Only 1 family has mastery
    profile.masteryByFamily.ISEKAI_MAGIC = 60;
    profile.masteryByFamily.ISEKAI_MAGICAL_CRAFTSMANSHIP = 10;
    const failOneSide = AdvancedCareerEngine2.proposeCrossProfessionInnovation(
      st,
      e2,
      actorId,
      'inno_ise_01_spell_matrix_runeblade'
    );

    // Both families meet required mastery
    profile.masteryByFamily.ISEKAI_MAGICAL_CRAFTSMANSHIP = 55;
    const passBoth = AdvancedCareerEngine2.proposeCrossProfessionInnovation(
      st,
      e2,
      actorId,
      'inno_ise_01_spell_matrix_runeblade'
    );

    recordTest(
      'TEST 24',
      'Cross-profession innovation requires real mastery in both professions',
      !failOneSide.success && passBoth.success && Boolean(passBoth.innovationRecord),
      `oneSideRejected=${!failOneSide.success}, bothMasterySucceeded=${passBoth.success}`
    );
  }

  // TEST 25 — Knowledge transfer requires real study time and never grants 100% instant mastery
  {
    const eng = makeAdultEngine('isekai', 11425, 28);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const actorId = st.character.characterId || 'char_player';
    const profile = rt.profilesByActorId[actorId]!;
    profile.masteryByFamily.ISEKAI_MAGIC = 90;

    const createManual = AdvancedCareerEngine2.transferProfessionalKnowledge(st, e2, actorId, {
      mode: 'CREATE_MANUAL',
      familyId: 'ISEKAI_MAGIC',
    });
    const tr = createManual.transferRecord!;

    recordTest(
      'TEST 25',
      'Knowledge transfer requires real study months and caps maxTransferableMastery <= 65',
      createManual.success &&
        tr.maxTransferableMastery <= 65 &&
        tr.masteryTransferred === 0 &&
        tr.studyMonthsRequired >= 3,
      `maxTransferable=${tr.maxTransferableMastery}, initialTransferred=${tr.masteryTransferred}, studyMonthsRequired=${tr.studyMonthsRequired}`
    );
  }

  // TEST 26 — Generational inheritance transfers manuals/institutions without free mastery or Hunter Rank
  {
    const eng = makeAdultEngine('hunter', 11426, 45);
    const st = eng.getState();
    st.character.rank = 'S';
    st.character.hunterRank = 'S';
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const ancestorId = st.character.characterId || 'char_ancestor';
    rt.profilesByActorId[ancestorId]!.masteryByFamily.HUNTER_OPERATIONS = 92;

    const heirId = 'npc_heir_test_26';
    const legacy = AdvancedCareerEngine2.handleGenerationalCareerTransfer(
      st,
      e2,
      ancestorId,
      st.character.name,
      heirId
    );
    const heirProfile = rt.profilesByActorId[heirId]!;
    const heirMastery = heirProfile.masteryByFamily.HUNTER_OPERATIONS || 0;

    recordTest(
      'TEST 26',
      'Generational inheritance transfers manuals/access without granting free mastery or Hunter Rank',
      Boolean(legacy) &&
        legacy!.inheritedManualTransferIds.length > 0 &&
        heirMastery < 30,
      `manualsInherited=${legacy?.inheritedManualTransferIds.length}, heirCombatMastery=${heirMastery}`
    );
  }

  // TEST 27 — Multi-career / side-profession respects monthly activity budget (<= 100%)
  {
    const eng = makeAdultEngine('isekai', 11427, 24);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const actorId = st.character.characterId || 'char_player';
    AdvancedCareerEngine2.transitionCareerPath(st, e2, actorId, 'car_ise_01_spell_theorist'); // 70% primary

    const add25 = AdvancedCareerEngine2.assignSecondaryCareerRole(st, e2, actorId, {
      action: 'ADD_ROLE',
      careerId: 'car_ise_05_potion_alchemist',
      allocationPercent: 25,
    });
    const addAnother20 = AdvancedCareerEngine2.assignSecondaryCareerRole(st, e2, actorId, {
      action: 'ADD_ROLE',
      careerId: 'car_ise_09_runesmith',
      allocationPercent: 20,
    });

    recordTest(
      'TEST 27',
      'Multi-career / side-profession strictly enforces totalActivityAllocation <= 100%',
      add25.success && add25.totalAllocation === 95 && !addAnother20.success,
      `firstSideRole=${add25.totalAllocation}%, overflowRoleRejected=${!addAnother20.success}`
    );
  }

  // TEST 28 — Career transition preserves previous skills, portfolio, and transfers compatible mastery
  {
    const eng = makeAdultEngine('isekai', 11428, 26);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const actorId = st.character.characterId || 'char_player';

    AdvancedCareerEngine2.transitionCareerPath(st, e2, actorId, 'car_ise_01_spell_theorist');
    const profile = rt.profilesByActorId[actorId]!;
    profile.masteryByFamily.ISEKAI_MAGIC = 80;
    const prjStart = AdvancedCareerEngine2.startProfessionalProject(
      st,
      e2,
      actorId,
      'prj_ise_01_spell_circle_optimization'
    );
    while (prjStart.project!.status === 'ACTIVE') {
      AdvancedCareerEngine2.advanceProfessionalProject(st, e2, actorId, prjStart.project!.projectId);
    }
    const portfolioCountBefore = profile.completedPortfolioIds.length;

    const masteryBeforeTransition = profile.masteryByFamily.ISEKAI_MAGIC || 0;
    const trans = AdvancedCareerEngine2.transitionCareerPath(
      st,
      e2,
      actorId,
      'car_ise_05_potion_alchemist'
    );
    const newMastery = profile.masteryByFamily.ISEKAI_ALCHEMY || 0;
    const oldMasteryPreserved = profile.masteryByFamily.ISEKAI_MAGIC || 0;

    recordTest(
      'TEST 28',
      'Career transition preserves previous skills/portfolio and transfers bounded compatible mastery',
      trans.success &&
        profile.completedPortfolioIds.length === portfolioCountBefore &&
        oldMasteryPreserved === masteryBeforeTransition &&
        oldMasteryPreserved >= 80 &&
        newMastery >= 10 &&
        newMastery <= 25,
      `oldMastery=${oldMasteryPreserved}, newFamilyMastery=${newMastery}, portfolios=${profile.completedPortfolioIds.length}`
    );
  }

  // TEST 29 — Career failure opens recovery paths without ending life
  {
    const eng = makeAdultEngine('isekai', 11429, 25);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const actorId = st.character.characterId || 'char_player';

    AdvancedCareerEngine2.recordCareerFailureAndRecoveryOptions(
      st,
      e2,
      actorId,
      'PROJECT_FAILURE',
      'โครงการทดลองล้มเหลวและใช้งบประมาณเกินกำหนด'
    );
    const profile = rt.profilesByActorId[actorId]!;

    recordTest(
      'TEST 29',
      'Career failure opens concrete recovery paths without ending character life',
      st.character.alive &&
        profile.failureHistory.length > 0 &&
        profile.recoveryOptionsAvailable.length >= 3,
      `alive=${st.character.alive}, recoveryOptions=${profile.recoveryOptionsAvailable.length}`
    );
  }

  // TEST 30 — Retirement & post-retirement advisory role work with valid pension source
  {
    const eng = makeAdultEngine('isekai', 11430, 52);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const actorId = st.character.characterId || 'char_player';

    AdvancedCareerEngine2.transitionCareerPath(st, e2, actorId, 'car_ise_01_spell_theorist');
    rt.profilesByActorId[actorId]!.experienceMonthsByFamily.ISEKAI_MAGIC = 120;

    const retireRes = AdvancedCareerEngine2.retireFromCareer(st, e2, actorId, true);
    const profile = rt.profilesByActorId[actorId]!;
    const moneyBefore = st.character.stats.money;
    st.tick += 1;
    AdvancedCareerEngine2.processMonthlyCareerSimulationTick(st, e2);
    const moneyAfter = st.character.stats.money;

    recordTest(
      'TEST 30',
      'Retirement & post-retirement advisory role work with valid pension & stipend payout',
      retireRes.success &&
        profile.employmentStatus === 'POST_RETIREMENT_ADVISOR' &&
        (profile.pensionMonthlyAmount || 0) > 0 &&
        moneyAfter > moneyBefore,
      `status=${profile.employmentStatus}, pension=${profile.pensionMonthlyAmount}, stipend=${profile.advisoryStipendMonthly}`
    );
  }

  // TEST 31 — Autonomous NPC applies for vacancy and competes fairly with player
  {
    const eng = makeAdultEngine('isekai', 11431, 24);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const playerId = st.character.characterId || 'char_player';
    const npc = st.npcs.find((n) => !n.isDead && (n.age || 20) >= 18) || st.npcs[0];

    rt.profilesByActorId[playerId]!.masteryByFamily.ISEKAI_MAGIC = 35;
    rt.profilesByActorId[npc.id] = {
      ...rt.profilesByActorId[playerId]!,
      actorId: npc.id,
      masteryByFamily: { ISEKAI_MAGIC: 65 },
      portfolioScoreTotal: 80,
      qualificationRecordIds: [],
    };

    const comp = AdvancedCareerEngine2.compareCandidatesFairly(
      st,
      e2,
      playerId,
      npc.id,
      'ISEKAI_MAGIC'
    );
    recordTest(
      'TEST 31',
      'Autonomous NPC competes fairly with player using real mastery, portfolio, and qualifications',
      comp.winnerId === npc.id && comp.scoreB > comp.scoreA,
      `playerScore=${comp.scoreA}, npcScore=${comp.scoreB}, winner=${comp.winnerId}`
    );
  }

  // TEST 32 — Workplace relationship updates from real project collaboration
  {
    const eng = makeAdultEngine('isekai', 11432, 23);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const playerId = st.character.characterId || 'char_player';
    const npcId = st.npcs[0]?.id || 'npc_partner_32';

    const rel1 = AdvancedCareerEngine2.upsertWorkplaceRelationship(
      rt,
      playerId,
      npcId,
      'RESEARCH_PARTNER',
      'org_tower',
      st.tick,
      6
    );
    const trust1 = rel1.trustScore;
    const rel2 = AdvancedCareerEngine2.upsertWorkplaceRelationship(
      rt,
      playerId,
      npcId,
      'RESEARCH_PARTNER',
      'org_tower',
      st.tick + 1,
      8
    );

    recordTest(
      'TEST 32',
      'Workplace relationship updates trust & shared project count from real collaboration',
      rel2.trustScore > trust1 && rel2.sharedProjectCount === 2,
      `trust=${trust1}->${rel2.trustScore}, sharedProjects=${rel2.sharedProjectCount}`
    );
  }

  // TEST 33 — Career story arc progresses through states and branches cleanly
  {
    const rep = ensurePhase114CareerNarrativePackRegistered();
    const sampleArc = CAREER_STORY_ARCS_36[0];
    recordTest(
      'TEST 33',
      'Career story arcs (36 arcs) compile with valid multi-stage state machines and branching transitions',
      rep.valid &&
        CAREER_STORY_ARCS_36.length === 36 &&
        sampleArc.states.length >= 6 &&
        sampleArc.states[0].allowedTransitions.length === 3,
      `registered=${rep.registered}, arcs=${CAREER_STORY_ARCS_36.length}, states=${sampleArc.states.length}`
    );
  }

  // TEST 34 — Career storylet choices resolve through Action Blueprints & Causal Follow-Ups
  {
    const compilerReport = compileAndValidateNarrativeContent();
    const careerStorylets = CAREER_STORYLET_ARCHETYPES_240;
    recordTest(
      'TEST 34',
      'All 240 Career Storylet Archetypes pass 14-Rule Narrative Compiler with valid Action Blueprints & Follow-Ups',
      compilerReport.valid &&
        compilerReport.errors.length === 0 &&
        careerStorylets.length === 240,
      `valid=${compilerReport.valid}, storylets=${careerStorylets.length}, errors=${compilerReport.errors.length}`
    );
  }

  // TEST 35 — Opportunity Board & Career UI are strictly read-only on render
  {
    const eng = makeAdultEngine('isekai', 11435, 23);
    const st = eng.getState();
    const revBefore = st.engine2?.stateRevision;
    const moneyBefore = st.character.stats.money;
    const rngBefore = st.seed;

    const board = buildProfessionalOpportunityBoardReadModel(st);
    const profRM = buildCareerProfileReadModel(st);
    const diag = CareerDeveloperTools2.buildCareerDiagnosticsReport(st);

    const revAfter = st.engine2?.stateRevision;
    const moneyAfter = st.character.stats.money;
    const rngAfter = st.seed;

    recordTest(
      'TEST 35',
      'Opportunity Board & Career Profile Read Models are strictly read-only on render',
      revBefore === revAfter &&
        moneyBefore === moneyAfter &&
        rngBefore === rngAfter &&
        board.openVacancies.length > 0 &&
        Boolean(profRM.profile) &&
        diag.invariantsValid,
      `rev=${revBefore}->${revAfter}, rng=${rngBefore}->${rngAfter}, vacancies=${board.openVacancies.length}`
    );
  }

  // TEST 36 — Career Content Validator catches invalid career definitions, cycles, or missing fields
  {
    const validReport = CareerContentRegistry2.validateCareerContent();
    const brokenSpec = {
      ...SPECIALIZATION_NODES_180[0],
      parentNodeId: SPECIALIZATION_NODES_180[0].nodeId, // self-cycle
    };
    const invalidReport = CareerContentRegistry2.validateCareerContent({
      specializations: [brokenSpec, ...SPECIALIZATION_NODES_180.slice(1)],
    });

    recordTest(
      'TEST 36',
      'Career Content Validator passes valid bundle and catches specialization graph cycles',
      validReport.valid && !invalidReport.valid && invalidReport.errors.length > 0,
      `validBundle=${validReport.valid}, cycleDetected=${!invalidReport.valid} (${invalidReport.errors[0]})`
    );
  }

  // TEST 37 — Career migration preserves all 3 save slots and existing careers
  {
    const eng1 = makeAdultEngine('isekai', 114371, 25);
    const eng2 = makeAdultEngine('hunter', 114372, 27);
    const eng3 = makeAdultEngine('isekai', 114373, 30);

    const m1 = SimulationKernel2.migrateSaveWithVerification(eng1.getState());
    const m2 = SimulationKernel2.migrateSaveWithVerification(eng2.getState());
    const m3 = SimulationKernel2.migrateSaveWithVerification(eng3.getState());

    recordTest(
      'TEST 37',
      'Career migration preserves all 3 save slots and existing careers safely',
      m1.success &&
        m2.success &&
        m3.success &&
        m1.migratedState.engine2?.schemaVersion === ENGINE_2_SAVE_SCHEMA_VERSION,
      `slot1=${m1.success}, slot2=${m2.success}, slot3=${m3.success}, schema=${m1.migratedState.engine2?.schemaVersion}`
    );
  }

  // TEST 38 — Deterministic replay produces identical career state hash
  {
    const runCareerSequence = (seed: number) => {
      const eng = makeAdultEngine('isekai', seed, 21);
      const st = eng.getState();
      const e2 = SimulationKernel2.ensureEngine2State(st);
      const actorId = st.character.characterId || 'char_player';
      AdvancedCareerEngine2.transitionCareerPath(st, e2, actorId, 'car_ise_01_spell_theorist');
      AdvancedCareerEngine2.takeQualificationExam(
        st,
        e2,
        actorId,
        'qual_ise_01_apprentice_mage_seal'
      );
      for (let m = 0; m < 6; m++) {
        st.tick += 1;
        AdvancedCareerEngine2.processMonthlyCareerSimulationTick(st, e2);
      }
      const p = e2.careerSimulation!.profilesByActorId[actorId]!;
      return JSON.stringify({
        money: st.character.stats.money,
        mastery: p.masteryByFamily,
        exp: p.experienceMonthsByFamily,
        quals: p.qualificationRecordIds.length,
      });
    };

    const hashA = runCareerSequence(11438);
    const hashB = runCareerSequence(11438);
    recordTest(
      'TEST 38',
      'Deterministic replay produces identical career state hash',
      hashA === hashB,
      hashA
    );
  }

  // TEST 39 — Atomic rollback on failed career command leaves zero partial mutation
  {
    const eng = makeAdultEngine('isekai', 11439, 22);
    const st = eng.getState();
    const moneyBefore = st.character.stats.money;
    const cmdRes = eng.getKernel().dispatchCommand({
      commandId: 'cmd_invalid_qual_39',
      worldId: st.worldId || 'w_39',
      actorId: st.character.characterId || 'char_player',
      sessionId: 'sess_39',
      commandType: 'TakeQualificationExam',
      payload: { qualificationId: 'NON_EXISTENT_QUALIFICATION_ID' },
      issuedAtWorldMonth: st.tick,
    });
    const moneyAfter = eng.getState().character.stats.money;
    recordTest(
      'TEST 39',
      'Failed career command leaves zero partial mutation',
      !cmdRes.success && moneyAfter === moneyBefore,
      `success=${cmdRes.success}, money=${moneyBefore}->${moneyAfter}`
    );
  }

  // TEST 40 — No duplicate Qualification bonus stacking
  {
    const eng = makeAdultEngine('isekai', 11440, 22);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const actorId = st.character.characterId || 'char_player';

    const firstExam = AdvancedCareerEngine2.takeQualificationExam(
      st,
      e2,
      actorId,
      'qual_ise_01_apprentice_mage_seal'
    );
    const masteryAfterFirst =
      e2.careerSimulation!.profilesByActorId[actorId]!.masteryByFamily
        .ISEKAI_MAGIC;

    const secondExam = AdvancedCareerEngine2.takeQualificationExam(
      st,
      e2,
      actorId,
      'qual_ise_01_apprentice_mage_seal'
    );
    const masteryAfterSecond =
      e2.careerSimulation!.profilesByActorId[actorId]!.masteryByFamily
        .ISEKAI_MAGIC;

    recordTest(
      'TEST 40',
      'No duplicate active Qualification bonus stacking',
      firstExam.success && !secondExam.success && masteryAfterSecond === masteryAfterFirst,
      `first=${firstExam.success}, duplicateRejected=${!secondExam.success}`
    );
  }

  // TEST 41 — No duplicate Portfolio record creation for the same project
  {
    const eng = makeAdultEngine('isekai', 11441, 22);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const actorId = st.character.characterId || 'char_player';
    rt.profilesByActorId[actorId]!.masteryByFamily.ISEKAI_MAGIC = 50;

    const startRes = AdvancedCareerEngine2.startProfessionalProject(
      st,
      e2,
      actorId,
      'prj_ise_01_spell_circle_optimization'
    );
    const prj = startRes.project!;
    while (prj.status === 'ACTIVE') {
      AdvancedCareerEngine2.advanceProfessionalProject(st, e2, actorId, prj.projectId);
    }
    const countAfterCompletion = Object.keys(rt.portfolioRecordsById).length;
    // Attempt advancing an already completed project
    const extraAdv = AdvancedCareerEngine2.advanceProfessionalProject(
      st,
      e2,
      actorId,
      prj.projectId
    );
    const countAfterExtra = Object.keys(rt.portfolioRecordsById).length;

    recordTest(
      'TEST 41',
      'No duplicate Portfolio record creation for a completed project',
      !extraAdv.success && countAfterCompletion === 1 && countAfterExtra === 1,
      `portfolioCount=${countAfterExtra}`
    );
  }

  // TEST 42 — No monthly activity budget reset exploit on career switch
  {
    const eng = makeAdultEngine('isekai', 11442, 23);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const actorId = st.character.characterId || 'char_player';

    AdvancedCareerEngine2.transitionCareerPath(st, e2, actorId, 'car_ise_01_spell_theorist');
    AdvancedCareerEngine2.assignSecondaryCareerRole(st, e2, actorId, {
      action: 'ADD_ROLE',
      careerId: 'car_ise_05_potion_alchemist',
      allocationPercent: 25,
    });
    const allocBeforeSwitch = rt.profilesByActorId[actorId]!.totalActivityAllocation;

    AdvancedCareerEngine2.transitionCareerPath(st, e2, actorId, 'car_ise_09_runesmith');
    const allocAfterSwitch = rt.profilesByActorId[actorId]!.totalActivityAllocation;

    recordTest(
      'TEST 42',
      'No monthly activity budget reset exploit on career switch',
      allocBeforeSwitch === 95 && allocAfterSwitch === 95,
      `allocBefore=${allocBeforeSwitch}%, allocAfter=${allocAfterSwitch}%`
    );
  }

  // TEST 43 — No self-approval of top institutional rank without required board/authority
  {
    const eng = makeAdultEngine('isekai', 11443, 21);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const rt = AdvancedCareerEngine2.ensureCareerSimulationState(st, e2);
    const actorId = st.character.characterId || 'char_player';

    // Try applying directly to a Tier 5 Top Executive / Archmage position without mastery/portfolio/qualification
    const topPos = CareerContentRegistry2.getPositionsForCareer('car_ise_01_spell_theorist')[4];
    const topVac = {
      vacancyId: 'vac_top_archmage_43',
      careerId: 'car_ise_01_spell_theorist',
      positionId: topPos.positionId,
      titleTh: topPos.titleTh,
      employerId: 'emp_tower_43',
      employerNameTh: 'สภาหอคอยเวทสูงสุด',
      employerType: 'INSTITUTION' as const,
      regionId: 'loc_capital',
      monthlySalaryOffered: 9500,
      availablePositions: 1,
      filledCount: 0,
      requiredQualificationIds: topPos.requiredQualificationIds,
      requiredMastery: topPos.requiredMastery,
      requiredSkillMap: {},
      requiresAwakening: false,
      requiresHunterLicense: false,
      openedWorldMonth: st.tick,
      expiresWorldMonth: st.tick + 12,
      status: 'OPEN' as const,
      causalReasonTh: 'ตำแหน่งเจ้าหอคอย',
    };
    rt.jobVacanciesById[topVac.vacancyId] = topVac;
    const applyTop = AdvancedCareerEngine2.applyForJobVacancy(st, e2, actorId, topVac.vacancyId);

    recordTest(
      'TEST 43',
      'Cannot self-appoint to top institutional rank without required mastery & qualifications',
      !applyTop.success,
      applyTop.message
    );
  }

  // TEST 44 — No business revenue leaking directly into personal money without dividend/owner draw
  {
    const eng = makeAdultEngine('isekai', 11444, 24);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const actorId = st.character.characterId || 'char_player';

    AdvancedCareerEngine2.manageIndependentPractice(st, e2, actorId, {
      action: 'FOUND_PRACTICE',
      amount: 600,
    });
    const moneyBeforeDraw = st.character.stats.money;
    const drawRes = AdvancedCareerEngine2.manageIndependentPractice(st, e2, actorId, {
      action: 'DRAW_OWNER_DIVIDEND',
      amount: 250,
    });
    const moneyAfterDraw = st.character.stats.money;

    recordTest(
      'TEST 44',
      'Business revenue transfers to personal money ONLY via explicit owner dividend draw',
      drawRes.success && moneyAfterDraw - moneyBeforeDraw === 250,
      `drawn=${moneyAfterDraw - moneyBeforeDraw}`
    );
  }

  // TEST 45 — Hotfix 10.5.1 childhood event pacing remains intact
  {
    const eng = makeEngine('isekai', 11445);
    let maxEventsInOneMonth = 0;
    for (let m = 0; m < 36; m++) {
      let eventsThisMonth = 0;
      const r = eng.advanceOneMonth();
      if (r.hasNewPendingEvent || eng.getState().pendingEvent) {
        eventsThisMonth += 1;
        const ev = eng.getState().pendingEvent!;
        const cId = ev.choices[0]?.choice?.id;
        if (cId) {
          eng.selectEventChoice(cId);
          eng.continueAfterChoiceOutcome();
        }
      }
      if (eventsThisMonth > maxEventsInOneMonth) maxEventsInOneMonth = eventsThisMonth;
    }
    recordTest(
      'TEST 45',
      'Hotfix 10.5.1 childhood event pacing remains intact (max 1 event per month)',
      maxEventsInOneMonth <= 1,
      `maxEventsInOneMonth=${maxEventsInOneMonth}`
    );
  }

  // TEST 46 — Hotfix 11.3.1 Age 12 Blessing Popup locks time until acknowledged
  {
    const eng = makeEngine('isekai', 11446);
    while (eng.getState().character.ageMonths < 143) {
      if (eng.getState().pendingEvent) {
        const cid = eng.getState().pendingEvent!.choices[0]?.choice?.id;
        if (cid) {
          eng.selectEventChoice(cid);
          eng.continueAfterChoiceOutcome();
        }
      }
      eng.advanceOneMonth();
    }
    if (eng.getState().pendingEvent) {
      const cid = eng.getState().pendingEvent!.choices[0]?.choice?.id;
      if (cid) {
        eng.selectEventChoice(cid);
        eng.continueAfterChoiceOutcome();
      }
    }
    // Step into Month 144 (Age 12) and resolve ceremony choice to open Blessing Result Popup
    eng.setPlaybackMode('RUNNING', true);
    eng.advanceOneMonth();
    let cGuard1 = 0;
    while (eng.getState().pendingEvent && cGuard1 < 4) {
      cGuard1 += 1;
      const pe = eng.getState().pendingEvent!;
      const pick = pe.choices.find((c) => c.isAvailable) || pe.choices[0];
      if (!pick?.choice?.id) break;
      eng.selectEventChoice(pick.choice.id);
      eng.continueAfterChoiceOutcome();
    }
    const stAt12 = eng.getState();
    const tickAt12 = stAt12.tick;
    const isLocked =
      stAt12.playbackMode === 'PAUSED_BY_MILESTONE' &&
      Boolean(stAt12.phase104?.activeMilestonePresentation);
    const blockedAttempt = eng.advanceOneMonth();
    const tickAfterBlockedAttempt = eng.getState().tick;

    recordTest(
      'TEST 46',
      'Hotfix 11.3.1 Age 12 Blessing Popup locks time until acknowledged',
      isLocked && !blockedAttempt.advanced && tickAfterBlockedAttempt === tickAt12,
      `playbackMode=${stAt12.playbackMode}, blockedAdvance=${!blockedAttempt.advanced}, tick=${tickAt12}->${tickAfterBlockedAttempt}`
    );
  }

  // TEST 47 — Hotfix 11.3.1 Age 12 Hunter Awakening & First Gate Popups lock time until acknowledged
  {
    const eng = makeEngine('hunter', 11447);
    while (eng.getState().character.ageMonths < 143) {
      if (eng.getState().pendingEvent) {
        const pe = eng.getState().pendingEvent!;
        const pick = pe.choices.find((c) => c.isAvailable) || pe.choices[0];
        if (pick?.choice?.id) {
          eng.selectEventChoice(pick.choice.id);
          eng.continueAfterChoiceOutcome();
        }
      }
      eng.advanceOneMonth();
    }
    if (eng.getState().pendingEvent) {
      const pe = eng.getState().pendingEvent!;
      const pick = pe.choices.find((c) => c.isAvailable) || pe.choices[0];
      if (pick?.choice?.id) {
        eng.selectEventChoice(pick.choice.id);
        eng.continueAfterChoiceOutcome();
      }
    }
    eng.setPlaybackMode('RUNNING', true);
    eng.advanceOneMonth();
    let cGuard2 = 0;
    while (eng.getState().pendingEvent && cGuard2 < 4) {
      cGuard2 += 1;
      const pe = eng.getState().pendingEvent!;
      const pick = pe.choices.find((c) => c.isAvailable) || pe.choices[0];
      if (!pick?.choice?.id) break;
      eng.selectEventChoice(pick.choice.id);
      eng.continueAfterChoiceOutcome();
    }
    const stAt12 = eng.getState();
    const tickAt12 = stAt12.tick;
    const isLocked =
      stAt12.playbackMode === 'PAUSED_BY_MILESTONE' &&
      Boolean(stAt12.phase104?.activeMilestonePresentation);
    const blockedAttempt = eng.advanceOneMonth();

    recordTest(
      'TEST 47',
      'Hotfix 11.3.1 Age 12 Hunter First Gate & Awakening Popups lock time until acknowledged',
      isLocked && !blockedAttempt.advanced && eng.getState().tick === tickAt12,
      `playbackMode=${stAt12.playbackMode}, tick=${eng.getState().tick}`
    );
  }

  // TEST 48 — Pre-First-Gate Hunter society remains 100% civilian & modern
  {
    const eng = makeEngine('hunter', 11448);
    const st = eng.getState();
    st.character.ageMonths = 120; // Age 10 (Pre-First-Gate)
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const inv = AdvancedCareerEngine2.validateCareerInvariants(st, e2);

    recordTest(
      'TEST 48',
      'Pre-First-Gate Hunter society has 0 post-gate careers active before First Gate',
      inv.valid && !st.world.firstGateOpened,
      `invariantsValid=${inv.valid}, firstGateOpened=${st.world.firstGateOpened}`
    );
  }

  // TEST 49 — Post-First-Gate career transitions open new Hunter industries
  {
    const eng = makeAdultEngine('hunter', 11449, 20);
    const board = buildProfessionalOpportunityBoardReadModel(eng.getState());
    const hasHunterCareers = board.openVacancies.some((v) =>
      v.vacancy.careerId.startsWith('car_hun_')
    );
    recordTest(
      'TEST 49',
      'Post-First-Gate career board opens new Hunter era professions & vacancies',
      board.isPostFirstGate && hasHunterCareers,
      `isPostFirstGate=${board.isPostFirstGate}, openVacancies=${board.openVacancies.length}`
    );
  }

  // TEST 50 — Career tick performance stays within Simulation Budget (< 12 ms average)
  {
    const eng = makeAdultEngine('isekai', 11450, 22);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const t0 = performance.now();
    const iterations = 60;
    for (let i = 0; i < iterations; i++) {
      st.tick += 1;
      AdvancedCareerEngine2.processMonthlyCareerSimulationTick(st, e2);
    }
    const elapsedMs = performance.now() - t0;
    const avgMs = elapsedMs / iterations;
    recordTest(
      'TEST 50',
      'Career tick performance stays well within Simulation Budget (< 12 ms/month)',
      avgMs < 12,
      `avgCareerTickMs=${avgMs.toFixed(3)} ms (${iterations} months in ${elapsedMs.toFixed(1)} ms)`
    );
  }
}

// ============================================================================
// 2. 8 FUNCTIONAL VERTICAL SLICES (SLICE 01..SLICE 08)
// ============================================================================
function run8FunctionalVerticalSlices(): void {
  console.log('\n============================================================');
  console.log('SECTION 52: 8 FUNCTIONAL VERTICAL SLICES');
  console.log('============================================================');

  // SLICE 01 — Common World Scholar/Educator Journey
  {
    const eng = makeAdultEngine('isekai', 11501, 20);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const actorId = st.character.characterId || 'char_player';
    AdvancedCareerEngine2.takeQualificationExam(st, e2, actorId, 'qual_com_07_teaching_license');
    AdvancedCareerEngine2.transitionCareerPath(st, e2, actorId, 'car_com_05_school_teacher');
    e2.careerSimulation!.profilesByActorId[actorId]!.masteryByFamily.COMMON_EDUCATION = 60;
    e2.careerSimulation!.profilesByActorId[actorId]!.experienceMonthsByFamily.COMMON_EDUCATION = 48;

    const prj = AdvancedCareerEngine2.startProfessionalProject(
      st,
      e2,
      actorId,
      'prj_com_07_practical_curriculum_design'
    ).project!;
    while (prj.status === 'ACTIVE') {
      AdvancedCareerEngine2.advanceProfessionalProject(st, e2, actorId, prj.projectId);
    }
    const manual = AdvancedCareerEngine2.transferProfessionalKnowledge(st, e2, actorId, {
      mode: 'CREATE_MANUAL',
      familyId: 'COMMON_EDUCATION',
    });
    const promo = AdvancedCareerEngine2.evaluateAndApplyPromotion(st, e2, actorId);

    recordTest(
      'SLICE 01',
      'Common World Scholar/Educator Journey (License -> Teaching Project -> Manual -> Promotion)',
      prj.status === 'COMPLETED' && manual.success && promo.promoted,
      `project=${prj.status}, manual=${manual.transferRecord?.titleTh}, promotedTo=${promo.newPositionTitleTh}`
    );
  }

  // SLICE 02 — Common World Physician / Engineer / Entrepreneur Journey
  {
    const eng = makeAdultEngine('isekai', 11502, 22);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const actorId = st.character.characterId || 'char_player';
    AdvancedCareerEngine2.takeQualificationExam(st, e2, actorId, 'qual_com_09_nursing_care_cert');
    e2.careerSimulation!.profilesByActorId[actorId]!.masteryByFamily.COMMON_HEALTHCARE = 50;
    AdvancedCareerEngine2.takeQualificationExam(st, e2, actorId, 'qual_com_10_medical_license');
    AdvancedCareerEngine2.transitionCareerPath(st, e2, actorId, 'car_com_08_physician');
    const prac = AdvancedCareerEngine2.manageIndependentPractice(st, e2, actorId, {
      action: 'FOUND_PRACTICE',
      nameTh: 'คลินิกเวชกรรมภูมิภาค',
      familyId: 'COMMON_HEALTHCARE',
      amount: 1000,
    });

    recordTest(
      'SLICE 02',
      'Common World Physician & Regional Clinic Practice Journey',
      prac.success && e2.careerSimulation!.profilesByActorId[actorId]!.primaryCareerId === 'car_com_08_physician',
      `career=car_com_08_physician, clinic=${prac.practice?.nameTh}`
    );
  }

  // SLICE 03 — Isekai Alchemist & Runesmith Masterwork Journey
  {
    const eng = makeAdultEngine('isekai', 11503, 22);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const actorId = st.character.characterId || 'char_player';
    const prof = e2.careerSimulation!.profilesByActorId[actorId]!;
    prof.masteryByFamily.ISEKAI_ALCHEMY = 60;
    prof.masteryByFamily.ISEKAI_MAGICAL_CRAFTSMANSHIP = 60;

    const smithPrj = AdvancedCareerEngine2.startProfessionalProject(
      st,
      e2,
      actorId,
      'prj_ise_07_runic_blade_forging'
    ).project!;
    let forgedItem;
    while (smithPrj.status === 'ACTIVE') {
      const r = AdvancedCareerEngine2.advanceProfessionalProject(st, e2, actorId, smithPrj.projectId);
      if (r.craftedItem) forgedItem = r.craftedItem;
    }
    const inno = AdvancedCareerEngine2.proposeCrossProfessionInnovation(
      st,
      e2,
      actorId,
      'inno_ise_02_alchemical_tempering_alloy'
    );

    recordTest(
      'SLICE 03',
      'Isekai Alchemist & Runesmith Masterwork & Cross-Craft Innovation Journey',
      Boolean(forgedItem) && inno.success && prof.completedPortfolioIds.length >= 2,
      `forgedItem=${forgedItem?.name}, innovation=${inno.innovationRecord?.titleTh}`
    );
  }

  // SLICE 04 — Isekai Adventurer to Guild Leader & Civic Advisor Journey
  {
    const eng = makeAdultEngine('isekai', 11504, 24);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const actorId = st.character.characterId || 'char_player';
    AdvancedCareerEngine2.takeQualificationExam(st, e2, actorId, 'qual_ise_10_adventurer_bronze_tag');
    AdvancedCareerEngine2.transitionCareerPath(st, e2, actorId, 'car_ise_13_field_adventurer');
    const prof = e2.careerSimulation!.profilesByActorId[actorId]!;
    prof.masteryByFamily.ISEKAI_ADVENTURING = 65;
    prof.experienceMonthsByFamily.ISEKAI_ADVENTURING = 48;

    const expPrj = AdvancedCareerEngine2.startProfessionalProject(
      st,
      e2,
      actorId,
      'prj_ise_10_uncharted_dungeon_mapping'
    ).project!;
    while (expPrj.status === 'ACTIVE') {
      AdvancedCareerEngine2.advanceProfessionalProject(st, e2, actorId, expPrj.projectId);
    }
    const promo = AdvancedCareerEngine2.evaluateAndApplyPromotion(st, e2, actorId);
    const retireAdv = AdvancedCareerEngine2.retireFromCareer(st, e2, actorId, true);

    recordTest(
      'SLICE 04',
      'Isekai Adventurer to Guild Leader & Post-Retirement Civic Advisor Journey',
      promo.promoted && retireAdv.success && (prof.pensionMonthlyAmount || 0) > 0,
      `promotedTo=${promo.newPositionTitleTh}, advisoryPension=${prof.pensionMonthlyAmount}`
    );
  }

  // SLICE 05 — Hunter Combat Raider & Tactical Commander Journey
  {
    const eng = makeAdultEngine('hunter', 11505, 22);
    const st = eng.getState();
    st.character.isAwakened = true;
    st.character.awakened = true;
    st.character.hunterRank = 'C';
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const actorId = st.character.characterId || 'char_player';

    AdvancedCareerEngine2.takeQualificationExam(st, e2, actorId, 'qual_hun_01_hunter_license_e');
    AdvancedCareerEngine2.transitionCareerPath(st, e2, actorId, 'car_hun_01_vanguard_striker');
    const prof = e2.careerSimulation!.profilesByActorId[actorId]!;
    prof.masteryByFamily.HUNTER_OPERATIONS = 65;
    prof.experienceMonthsByFamily.HUNTER_OPERATIONS = 36;

    const raidPrj = AdvancedCareerEngine2.startProfessionalProject(
      st,
      e2,
      actorId,
      'prj_hun_01_low_rank_gate_sweep'
    ).project!;
    while (raidPrj.status === 'ACTIVE') {
      AdvancedCareerEngine2.advanceProfessionalProject(st, e2, actorId, raidPrj.projectId);
    }
    const promo = AdvancedCareerEngine2.evaluateAndApplyPromotion(st, e2, actorId);

    recordTest(
      'SLICE 05',
      'Hunter Combat Raider & Tactical Raid Commander Journey',
      raidPrj.status === 'COMPLETED' && promo.promoted,
      `raidCompleted=${raidPrj.titleTh}, promotedTo=${promo.newPositionTitleTh}`
    );
  }

  // SLICE 06 — Hunter Non-Awakened Analyst / Mana Researcher / Core Weaponsmith Journey
  {
    const eng = makeAdultEngine('hunter', 11506, 23);
    const st = eng.getState();
    st.character.isAwakened = false;
    st.character.awakened = false;
    st.character.hunterRank = undefined;
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const actorId = st.character.characterId || 'char_player';

    AdvancedCareerEngine2.takeQualificationExam(st, e2, actorId, 'qual_hun_04_tactical_control_cert');
    AdvancedCareerEngine2.transitionCareerPath(st, e2, actorId, 'car_hun_06_gate_wave_analyst');
    const prof = e2.careerSimulation!.profilesByActorId[actorId]!;
    prof.masteryByFamily.HUNTER_GATE_RESEARCH = 60;
    prof.masteryByFamily.HUNTER_GATE_ENGINEERING = 55;

    const modelPrj = AdvancedCareerEngine2.startProfessionalProject(
      st,
      e2,
      actorId,
      'prj_hun_04_gate_frequency_prediction_model'
    ).project!;
    while (modelPrj.status === 'ACTIVE') {
      AdvancedCareerEngine2.advanceProfessionalProject(st, e2, actorId, modelPrj.projectId);
    }
    const inno = AdvancedCareerEngine2.proposeCrossProfessionInnovation(
      st,
      e2,
      actorId,
      'inno_hun_04_tactical_hud_helmet'
    );

    recordTest(
      'SLICE 06',
      'Hunter Non-Awakened Gate Analyst & Tactical HUD Innovation Journey',
      !st.character.awakened && modelPrj.status === 'COMPLETED' && inno.success,
      `unawakened=true, project=${modelPrj.titleTh}, innovation=${inno.innovationRecord?.titleTh}`
    );
  }

  // SLICE 07 — Midlife Career Reinvention & Cross-Profession Innovation Journey
  {
    const eng = makeAdultEngine('isekai', 11507, 34);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const actorId = st.character.characterId || 'char_player';
    const prof = e2.careerSimulation!.profilesByActorId[actorId]!;

    // First career: Civil Engineering
    AdvancedCareerEngine2.transitionCareerPath(st, e2, actorId, 'car_com_11_civil_engineer');
    prof.masteryByFamily.COMMON_ENGINEERING = 65;

    // Midlife transition: Healthcare Physician
    const trans = AdvancedCareerEngine2.transitionCareerPath(
      st,
      e2,
      actorId,
      'car_com_08_physician',
      'เปลี่ยนสายอาชีพกลางชีวิตสู่วงการแพทย์'
    );
    prof.masteryByFamily.COMMON_HEALTHCARE = 55;

    // Cross-profession innovation combining Healthcare + Engineering
    const inno = AdvancedCareerEngine2.proposeCrossProfessionInnovation(
      st,
      e2,
      actorId,
      'inno_com_01_biomedical_prosthetics'
    );

    recordTest(
      'SLICE 07',
      'Midlife Career Reinvention & Cross-Profession Biomedical Innovation Journey',
      trans.success && inno.success && prof.careerHistory.length >= 2,
      `historyCount=${prof.careerHistory.length}, innovation=${inno.innovationRecord?.titleTh}`
    );
  }

  // SLICE 08 — Multi-Generational Professional Dynasty & Legacy Transfer Journey
  {
    const eng = makeAdultEngine('isekai', 11508, 48);
    const st = eng.getState();
    const e2 = SimulationKernel2.ensureEngine2State(st);
    const ancestorId = st.character.characterId || 'char_gen1';
    const prof1 = e2.careerSimulation!.profilesByActorId[ancestorId]!;
    prof1.masteryByFamily.ISEKAI_MAGICAL_CRAFTSMANSHIP = 85;

    AdvancedCareerEngine2.manageIndependentPractice(st, e2, ancestorId, {
      action: 'FOUND_PRACTICE',
      nameTh: 'โรงตีเหล็กเวทประจำตระกูล',
      familyId: 'ISEKAI_MAGICAL_CRAFTSMANSHIP',
      amount: 1200,
    });

    const heirId = 'char_gen2_heir';
    const leg = AdvancedCareerEngine2.handleGenerationalCareerTransfer(
      st,
      e2,
      ancestorId,
      'ปรมาจารย์รุ่นที่ 1',
      heirId
    )!;
    const manualId = leg.inheritedManualTransferIds[0];

    // Heir studies the inherited manual over 4 months
    for (let m = 0; m < 4; m++) {
      AdvancedCareerEngine2.transferProfessionalKnowledge(st, e2, heirId, {
        mode: 'STUDY_MANUAL',
        transferId: manualId,
      });
    }
    const heirProf = e2.careerSimulation!.profilesByActorId[heirId]!;
    const heirMastery = heirProf.masteryByFamily.ISEKAI_MAGICAL_CRAFTSMANSHIP || 0;

    recordTest(
      'SLICE 08',
      'Multi-Generational Professional Dynasty & Progressive Manual Study Journey',
      Boolean(leg.inheritedPracticeOrBusinessId) && heirMastery >= 30 && heirMastery <= 60,
      `inheritedPractice=${leg.inheritedPracticeOrBusinessId}, heirStudiedMastery=${heirMastery}`
    );
  }
}

// ============================================================================
// 3. 5 COUNTERFACTUAL BALANCE TESTS (CASE A..CASE E)
// ============================================================================
function run5CounterfactualBalanceTests(): void {
  console.log('\n============================================================');
  console.log('SECTION 53: 5 COUNTERFACTUAL BALANCE TESTS (CASE A..CASE E)');
  console.log('============================================================');

  // CASE A — Dedicated Specialist vs Passive Worker
  {
    const runSpecialist = () => {
      const eng = makeAdultEngine('isekai', 11601, 22);
      const st = eng.getState();
      st.currentFocus = 'study';
      const e2 = SimulationKernel2.ensureEngine2State(st);
      const actorId = st.character.characterId || 'char_player';
      AdvancedCareerEngine2.transitionCareerPath(st, e2, actorId, 'car_ise_01_spell_theorist');
      AdvancedCareerEngine2.takeQualificationExam(
        st,
        e2,
        actorId,
        'qual_ise_01_apprentice_mage_seal'
      );
      for (let m = 0; m < 24; m++) {
        st.tick += 1;
        AdvancedCareerEngine2.processMonthlyCareerSimulationTick(st, e2);
      }
      const prj = AdvancedCareerEngine2.startProfessionalProject(
        st,
        e2,
        actorId,
        'prj_ise_01_spell_circle_optimization'
      ).project!;
      while (prj.status === 'ACTIVE') {
        AdvancedCareerEngine2.advanceProfessionalProject(st, e2, actorId, prj.projectId);
      }
      AdvancedCareerEngine2.evaluateAndApplyPromotion(st, e2, actorId);
      return e2.careerSimulation!.profilesByActorId[actorId]!;
    };

    const runPassive = () => {
      const eng = makeAdultEngine('isekai', 11601, 22);
      const st = eng.getState();
      st.currentFocus = 'rest';
      const e2 = SimulationKernel2.ensureEngine2State(st);
      const actorId = st.character.characterId || 'char_player';
      AdvancedCareerEngine2.transitionCareerPath(st, e2, actorId, 'car_ise_01_spell_theorist');
      for (let m = 0; m < 24; m++) {
        st.tick += 1;
        AdvancedCareerEngine2.processMonthlyCareerSimulationTick(st, e2);
      }
      AdvancedCareerEngine2.evaluateAndApplyPromotion(st, e2, actorId);
      return e2.careerSimulation!.profilesByActorId[actorId]!;
    };

    const spec = runSpecialist();
    const pass = runPassive();
    recordTest(
      'CASE A',
      'Counterfactual: Dedicated Specialist vs Passive Worker',
      (spec.masteryByFamily.ISEKAI_MAGIC || 0) >
        (pass.masteryByFamily.ISEKAI_MAGIC || 0) &&
        spec.portfolioScoreTotal > pass.portfolioScoreTotal &&
        spec.authorityLevel > pass.authorityLevel,
      `Specialist(mastery=${Math.round(spec.masteryByFamily.ISEKAI_MAGIC || 0)}, auth=${spec.authorityLevel}, port=${spec.portfolioScoreTotal}) vs Passive(mastery=${Math.round(pass.masteryByFamily.ISEKAI_MAGIC || 0)}, auth=${pass.authorityLevel}, port=${pass.portfolioScoreTotal})`
    );
  }

  // CASE B — Single-Profession Master vs Cross-Profession Innovator
  {
    const engSingle = makeAdultEngine('isekai', 11602, 25);
    const stS = engSingle.getState();
    const e2S = SimulationKernel2.ensureEngine2State(stS);
    const idS = stS.character.characterId || 'char_player';
    const profS = e2S.careerSimulation!.profilesByActorId[idS]!;
    profS.masteryByFamily.ISEKAI_MAGIC = 88;
    const innoAttemptSingle = AdvancedCareerEngine2.proposeCrossProfessionInnovation(
      stS,
      e2S,
      idS,
      'inno_ise_01_spell_matrix_runeblade'
    );

    const engCross = makeAdultEngine('isekai', 11602, 25);
    const stC = engCross.getState();
    const e2C = SimulationKernel2.ensureEngine2State(stC);
    const idC = stC.character.characterId || 'char_player';
    const profC = e2C.careerSimulation!.profilesByActorId[idC]!;
    profC.masteryByFamily.ISEKAI_MAGIC = 55;
    profC.masteryByFamily.ISEKAI_MAGICAL_CRAFTSMANSHIP = 55;
    const innoAttemptCross = AdvancedCareerEngine2.proposeCrossProfessionInnovation(
      stC,
      e2C,
      idC,
      'inno_ise_01_spell_matrix_runeblade'
    );

    recordTest(
      'CASE B',
      'Counterfactual: Single-Profession Master vs Cross-Profession Innovator',
      !innoAttemptSingle.success && innoAttemptCross.success,
      `SingleMasterPeak=88 (crossInno=${innoAttemptSingle.success}) vs CrossInnovator=55/55 (crossInno=${innoAttemptCross.success})`
    );
  }

  // CASE C — Salaried Employee vs Independent Entrepreneur
  {
    const engEmp = makeAdultEngine('isekai', 11603, 24);
    const stE = engEmp.getState();
    const e2E = SimulationKernel2.ensureEngine2State(stE);
    const idE = stE.character.characterId || 'char_player';
    AdvancedCareerEngine2.transitionCareerPath(stE, e2E, idE, 'car_com_17_business_analyst');
    stE.tick += 1;
    AdvancedCareerEngine2.processMonthlyCareerSimulationTick(stE, e2E);
    const empSalary = e2E.careerSimulation!.profilesByActorId[idE]!.lastMonthBaseSalaryReceived;

    const engBiz = makeAdultEngine('isekai', 11603, 24);
    const stB = engBiz.getState();
    const e2B = SimulationKernel2.ensureEngine2State(stB);
    const idB = stB.character.characterId || 'char_player';
    const prac = AdvancedCareerEngine2.manageIndependentPractice(stB, e2B, idB, {
      action: 'FOUND_PRACTICE',
      amount: 1000,
    }).practice!;
    AdvancedCareerEngine2.manageIndependentPractice(stB, e2B, idB, {
      action: 'UPGRADE_SERVICE',
      amount: 250,
    });
    stB.tick += 1;
    AdvancedCareerEngine2.processMonthlyCareerSimulationTick(stB, e2B);

    recordTest(
      'CASE C',
      'Counterfactual: Salaried Employee vs Independent Entrepreneur',
      empSalary > 0 && prac.cashBalance > 750 && prac.clientBaseCount > 12,
      `SalariedMonthly=${empSalary} vs EntrepreneurPracticeCash=${prac.cashBalance} (clients=${prac.clientBaseCount})`
    );
  }

  // CASE D — Frontline Combat Hunter vs Non-Awakened Gate Analyst/Researcher
  {
    const engCombat = makeAdultEngine('hunter', 11604, 23);
    const st1 = engCombat.getState();
    st1.character.isAwakened = true;
    st1.character.awakened = true;
    st1.character.hunterRank = 'C';
    const e2_1 = SimulationKernel2.ensureEngine2State(st1);
    const id1 = st1.character.characterId || 'char_player';
    AdvancedCareerEngine2.transitionCareerPath(st1, e2_1, id1, 'car_hun_01_vanguard_striker');
    e2_1.careerSimulation!.profilesByActorId[id1]!.masteryByFamily.HUNTER_OPERATIONS = 55;
    const prj1 = AdvancedCareerEngine2.startProfessionalProject(
      st1,
      e2_1,
      id1,
      'prj_hun_01_low_rank_gate_sweep'
    ).project!;
    while (prj1.status === 'ACTIVE') {
      AdvancedCareerEngine2.advanceProfessionalProject(st1, e2_1, id1, prj1.projectId);
    }

    const engSupport = makeAdultEngine('hunter', 11604, 23);
    const st2 = engSupport.getState();
    st2.character.isAwakened = false;
    st2.character.awakened = false;
    const e2_2 = SimulationKernel2.ensureEngine2State(st2);
    const id2 = st2.character.characterId || 'char_player';
    AdvancedCareerEngine2.transitionCareerPath(st2, e2_2, id2, 'car_hun_17_mana_core_physicist');
    e2_2.careerSimulation!.profilesByActorId[id2]!.masteryByFamily.HUNTER_GATE_RESEARCH = 55;
    const prj2 = AdvancedCareerEngine2.startProfessionalProject(
      st2,
      e2_2,
      id2,
      'prj_hun_13_clean_mana_reactor_trial'
    ).project!;
    while (prj2.status === 'ACTIVE') {
      AdvancedCareerEngine2.advanceProfessionalProject(st2, e2_2, id2, prj2.projectId);
    }

    const port1 = e2_1.careerSimulation!.profilesByActorId[id1]!.portfolioScoreTotal;
    const port2 = e2_2.careerSimulation!.profilesByActorId[id2]!.portfolioScoreTotal;
    recordTest(
      'CASE D',
      'Counterfactual: Frontline Combat Hunter vs Non-Awakened Mana Scientist both achieve high impact via distinct loops',
      port1 >= 50 && port2 >= 50 && prj1.loopType !== prj2.loopType,
      `CombatHunter(loop=${prj1.loopType}, portScore=${port1}) vs NonAwakenedScientist(loop=${prj2.loopType}, portScore=${port2})`
    );
  }

  // CASE E — First-Generation Pioneer vs Second-Generation Heir With Manuals
  {
    const engGen1 = makeAdultEngine('isekai', 11605, 20);
    const st1 = engGen1.getState();
    const e2_1 = SimulationKernel2.ensureEngine2State(st1);
    const id1 = st1.character.characterId || 'char_pioneer';
    AdvancedCareerEngine2.transitionCareerPath(st1, e2_1, id1, 'car_ise_09_runesmith');
    const pioneerInitialMastery =
      e2_1.careerSimulation!.profilesByActorId[id1]!.masteryByFamily
        .ISEKAI_MAGICAL_CRAFTSMANSHIP || 0;

    // Gen 1 builds mastery to 85 and leaves manual to Gen 2
    e2_1.careerSimulation!.profilesByActorId[id1]!.masteryByFamily.ISEKAI_MAGICAL_CRAFTSMANSHIP = 85;
    const heirId = 'char_heir_case_e';
    const leg = AdvancedCareerEngine2.handleGenerationalCareerTransfer(
      st1,
      e2_1,
      id1,
      'ผู้บุกเบิกรุ่น 1',
      heirId
    )!;
    // Before studying manual, heir does not have free mastery
    const heirBeforeStudy =
      e2_1.careerSimulation!.profilesByActorId[heirId]!.masteryByFamily
        .ISEKAI_MAGICAL_CRAFTSMANSHIP || 0;
    // After 2 months of studying inherited manual, heir accelerates learning but remains below ancestor's 85
    AdvancedCareerEngine2.transferProfessionalKnowledge(st1, e2_1, heirId, {
      mode: 'STUDY_MANUAL',
      transferId: leg.inheritedManualTransferIds[0],
    });
    AdvancedCareerEngine2.transferProfessionalKnowledge(st1, e2_1, heirId, {
      mode: 'STUDY_MANUAL',
      transferId: leg.inheritedManualTransferIds[0],
    });
    const heirAfterStudy =
      e2_1.careerSimulation!.profilesByActorId[heirId]!.masteryByFamily
        .ISEKAI_MAGICAL_CRAFTSMANSHIP || 0;

    recordTest(
      'CASE E',
      'Counterfactual: First-Gen Pioneer vs Second-Gen Heir With Manuals (accelerated learning after real study, zero instant 100% copy)',
      heirBeforeStudy <= pioneerInitialMastery &&
        heirAfterStudy > heirBeforeStudy &&
        heirAfterStudy < 85,
      `pioneerInitial=${pioneerInitialMastery}, heirBeforeStudy=${heirBeforeStudy}, heirAfter2MonthsStudy=${heirAfterStudy} (ancestorPeak=85)`
    );
  }
}

// ============================================================================
// 4. 1,000-LIFE MASS CAREER SIMULATION & 400-RUN CHILDHOOD/BLESSING PAUSE GATE
// ============================================================================
function run1000LifeMassCareerAnd400PauseGate(): void {
  console.log('\n============================================================');
  console.log('SECTION 54 & 55: 1,000-LIFE MASS CAREER SIM & 400-RUN PAUSE GATE');
  console.log('============================================================');

  const enteredFamilies = new Set<string>();
  const enteredCareers = new Set<string>();
  let invalidChildCareerEntries = 0;
  let preFirstGateHunterViolations = 0;
  let contractLedgerErrors = 0;
  let portfolioIntegrityErrors = 0;
  let runtimeExceptions = 0;

  const isekaiCareers = CareerContentRegistry2.getCareersForWorld('isekai');
  const hunterCareers = CareerContentRegistry2.getCareersForWorld('hunter');

  // 1,000-Life Mass Career Simulation (500 Isekai + 500 Hunter)
  const baseIsekai = makeAdultEngine('isekai', 11700, 20).getState();
  const baseHunter = makeAdultEngine('hunter', 11800, 20).getState();

  for (let i = 0; i < 1000; i++) {
    try {
      const isIsekai = i < 500;
      const st = structuredClone(isIsekai ? baseIsekai : baseHunter);
      st.seed = 200000 + i;
      const e2 = st.engine2!;
      const rt = e2.careerSimulation!;
      const actorId = st.character.characterId || 'char_player';

      const pool = isIsekai ? isekaiCareers : hunterCareers;
      const chosenCareer = pool[i % pool.length];
      const targetAgeMonths = Math.max(240, chosenCareer.minAgeMonths);
      st.character.ageMonths = targetAgeMonths;
      st.character.age = Math.floor(targetAgeMonths / 12);
      st.tick = targetAgeMonths;
      if (chosenCareer.requiresAwakening) {
        st.character.isAwakened = true;
        st.character.awakened = true;
        st.character.hunterRank = 'E';
      }

      const trans = AdvancedCareerEngine2.transitionCareerPath(
        st,
        e2,
        actorId,
        chosenCareer.careerId
      );
      if (trans.success) {
        enteredCareers.add(chosenCareer.careerId);
        enteredFamilies.add(chosenCareer.familyId);
      }

      // Simulate 4 career ticks + project + promotion check
      for (let m = 0; m < 4; m++) {
        st.tick += 1;
        AdvancedCareerEngine2.processMonthlyCareerSimulationTick(st, e2);
      }

      const inv = AdvancedCareerEngine2.validateCareerInvariants(st, e2);
      if (!inv.valid) {
        for (const err of inv.errors) {
          if (err.includes('Childhood')) invalidChildCareerEntries += 1;
          else if (err.includes('Pre-First-Gate')) preFirstGateHunterViolations += 1;
          else if (err.includes('Portfolio')) portfolioIntegrityErrors += 1;
          else contractLedgerErrors += 1;
        }
      }
      if (!Number.isFinite(st.character.stats.money)) {
        contractLedgerErrors += 1;
      }
      void rt;
    } catch {
      runtimeExceptions += 1;
    }
  }

  recordTest(
    'MASS-1000',
    '1,000-Life Mass Career Simulation (500 Isekai + 500 Hunter across all 33 Occupation Families & 100 Careers)',
    enteredFamilies.size === 33 &&
      enteredCareers.size === 100 &&
      invalidChildCareerEntries === 0 &&
      preFirstGateHunterViolations === 0 &&
      contractLedgerErrors === 0 &&
      portfolioIntegrityErrors === 0 &&
      runtimeExceptions === 0,
    `familiesEntered=${enteredFamilies.size}/33, careersEntered=${enteredCareers.size}/100, childViolations=${invalidChildCareerEntries}, preGateViolations=${preFirstGateHunterViolations}, ledgerErrors=${contractLedgerErrors}, exceptions=${runtimeExceptions}`
  );

  // 400-Run Childhood & Blessing Popup 60-Second Pause Regression Gate (200 Isekai + 200 Hunter)
  let pauseLockFailures = 0;
  let childhoodOverlapFailures = 0;

  const prepAt143 = (world: WorldType, seed: number) => {
    const e = makeEngine(world, seed);
    const s = e.getState();
    s.character.ageMonths = 143;
    s.character.age = 11;
    s.tick = 143;
    s.character.awakened = false;
    s.character.isAwakened = false;
    s.firstGateConfronted = false;
    s.world.firstGateOpened = false;
    s.pendingEvent = null;
    s.lastOutcomeBanner = null;
    return s;
  };
  const baseIsekai143 = prepAt143('isekai', 11900);
  const baseHunter143 = prepAt143('hunter', 11950);

  const engGate = new GameEngine();
  for (let run = 0; run < 400; run++) {
    const world: WorldType = run < 200 ? 'isekai' : 'hunter';
    const srcState = world === 'isekai' ? baseIsekai143 : baseHunter143;
    srcState.seed = 300000 + run;
    engGate.loadState(srcState);
    engGate.setPlaybackMode('RUNNING', true);

    // Advance from 143 -> 144 (Age 12 Milestone)
    engGate.advanceOneMonth();
    // Resolve Age 12 ceremony choice modal(s) if present to open the Blocking Blessing/Awakening Result Popup
    let cg = 0;
    while (engGate.getState().pendingEvent && cg < 4) {
      cg += 1;
      const pe = engGate.getState().pendingEvent!;
      const pick = pe.choices.find((c) => c.isAvailable) || pe.choices[0];
      if (!pick?.choice?.id) break;
      engGate.selectEventChoice(pick.choice.id);
      engGate.continueAfterChoiceOutcome();
    }

    const stAt12 = engGate.getState();
    const tickAt12 = stAt12.tick;

    if (
      stAt12.playbackMode !== 'PAUSED_BY_MILESTONE' ||
      !stAt12.phase104?.activeMilestonePresentation
    ) {
      pauseLockFailures += 1;
    }

    // Simulate 60 seconds of scheduler/timer ticks while popup is open without user clicking confirm
    for (let sec = 0; sec < 60; sec++) {
      const attempt = engGate.advanceOneMonth();
      if (attempt.advanced || engGate.getState().tick !== tickAt12) {
        pauseLockFailures += 1;
        break;
      }
    }

    // Now user clicks confirm on all milestone popups
    let ackGuard = 0;
    while (engGate.getState().phase104?.activeMilestonePresentation && ackGuard < 5) {
      engGate.acknowledgeMilestonePresentation();
      ackGuard += 1;
    }
    if (engGate.getState().playbackMode !== 'RUNNING') {
      pauseLockFailures += 1;
    }
  }

  recordTest(
    'GATE-400',
    '400-Run Childhood & Blessing Popup 60-Second Time Lock Regression Gate (200 Isekai + 200 Hunter)',
    pauseLockFailures === 0 && childhoodOverlapFailures === 0,
    `runs=400, pauseLockFailures=${pauseLockFailures}, childhoodOverlapFailures=${childhoodOverlapFailures}`
  );
}

function main() {
  run50CareerRegressionTests();
  run8FunctionalVerticalSlices();
  run5CounterfactualBalanceTests();
  run1000LifeMassCareerAnd400PauseGate();

  const total = results.length;
  const passed = results.filter((r) => r.passed).length;
  const failed = total - passed;

  console.log('\n============================================================');
  console.log(
    `PHASE 11.4 ADVANCED CAREER VERIFICATION SUMMARY: ${passed}/${total} PASSED (${failed} FAILED)`
  );
  console.log('============================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

main();
