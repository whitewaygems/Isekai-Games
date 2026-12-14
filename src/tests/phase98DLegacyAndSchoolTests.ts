/**
 * PHASE 9.8D — TECHNIQUE MANUALS / GRIMOIRES, MAGIC & COMBAT SCHOOLS,
 * AND MULTI-GENERATION TECHNIQUE LEGACY TEST SUITE
 *
 * Run with: npx tsx src/tests/phase98DLegacyAndSchoolTests.ts
 */

import { GameEngine } from '../engine/GameEngine';
import { Phase88SaveAndSettingsEngine } from '../engine/Phase88SaveAndSettingsEngine';
import { Phase97GenerationalEngine } from '../engine/Phase97GenerationalEngine';
import { Phase97BDynastyEngine } from '../engine/Phase97BDynastyEngine';
import { Phase98APowerEvolutionEngine } from '../engine/Phase98APowerEvolutionEngine';
import { Phase98BCustomSkillEngine } from '../engine/Phase98BCustomSkillEngine';
import { Phase98DLegacyAndSchoolEngine } from '../engine/Phase98DLegacyAndSchoolEngine';
import { RelationshipEngine } from '../engine/RelationshipEngine';
import { SeededRNG } from '../utils/rng';
import { CustomSkillDefinition, GameState, NPCEntity, WorldType } from '../types/game';

let passed = 0;
let failed = 0;

function assert(condition: unknown, message: string): void {
  if (!condition) {
    throw new Error(message);
  }
}

function runTest(id: string, title: string, fn: () => void): void {
  try {
    fn();
    passed += 1;
    console.log(`✅ [${id}] ${title}`);
  } catch (err) {
    failed += 1;
    console.error(`❌ [${id}] ${title}`);
    console.error(`   -> ${err instanceof Error ? err.message : String(err)}`);
  }
}

function createAwakenedAdultEngine(world: WorldType, seed: number, name: string): GameEngine {
  const engine = new GameEngine();
  const st = engine.createNewLifeState(world, seed, name, 'male');
  st.isekaiPrologueActive = false;
  st.tick = 26 * 12;
  st.worldMonth = st.tick;
  st.character.ageMonths = 26 * 12;
  st.character.birthWorldMonth = 0;
  st.character.awakened = true;
  st.character.awakeningEvaluated = true;
  st.character.blessingEvaluated = world === 'isekai';
  st.character.rank = 'C';
  st.character.stats.int = 75;
  st.character.stats.mana = 78;
  st.character.stats.str = 72;
  st.character.stats.money = 12000;
  if (st.personalFinances) st.personalFinances.cash = 12000;
  if (world === 'hunter') {
    st.world.firstGateOpened = true;
    if (st.worldMilestones) {
      st.worldMilestones.firstGateTriggered = true;
      st.worldMilestones.firstGateOpenedWorldMonth = 144;
    }
  }
  st.character.powerDefinitionId =
    world === 'isekai' ? 'power_isk_arcane_weave' : 'power_hnt_ether_blade';
  Phase98APowerEvolutionEngine.ensurePhase98AState(st);
  Phase98BCustomSkillEngine.ensurePhase98BState(st);
  st.character.powerEvolutionState!.powerMastery = 74;
  st.character.powerEvolutionState!.powerControl = 72;
  st.character.powerEvolutionState!.researchInsightPoints = 35;
  engine.loadState(st);
  return engine;
}

function registerSampleCustomSkill(
  state: GameState,
  id: string,
  nameTh: string,
  ownerId: string,
  ownerName: string,
  assignToPlayer: boolean
): CustomSkillDefinition {
  const skill: CustomSkillDefinition = {
    id,
    nameTh,
    descriptionTh: `วิชาเฉพาะตัว "${nameTh}" ที่พัฒนาจากประสบการณ์จริง`,
    world: state.character.world,
    origin: 'ORIGINAL_CREATION',
    category: 'COMBAT',
    tier: 'MASTERWORK_TECHNIQUE',
    creatorCharacterId: ownerId,
    creatorName: ownerName,
    createdWorldMonth: state.worldMonth ?? state.tick,
    createdGenerationNumber: state.generationNumber || 1,
    sourcePowerId: state.character.powerDefinitionId || null,
    sourceSkillIds: [],
    sourceEvolutionIds: [],
    effectSelections: [{ effectType: 'BURST_STRIKE', rank: 2 }],
    aggregateEffects: {
      combatBonus: 6,
      defenseBonus: 0,
      healingBonus: 0,
      detectionBonus: 0,
      controlBonus: 0,
      manaEfficiencyPct: 0,
      craftingEconomyBonusPct: 0,
      researchSpeedBonusPct: 0,
      teachingBonusPct: 0
    },
    limitationIds: ['lim_charge_windup'],
    limitationsTh: ['ต้องรวบรวมพลังก่อนปลดปล่อย'],
    balanceBudget: {
      baseMaxPoints: 10,
      limitationRebatePoints: 2,
      totalAvailablePoints: 12,
      spentPoints: 6,
      remainingPoints: 6,
      requiresLimitation: true,
      complexityScore: 55,
      reliabilityPct: 82
    },
    manaCost: 18,
    stressCost: 4,
    cooldownMonths: 1,
    usageCount: 3,
    refinementLevel: 1,
    isSignatureTechnique: true,
    worldFameScore: 30,
    knownByCharacterIds: [ownerId]
  };
  if (!state.customSkillsRegistry) state.customSkillsRegistry = {};
  state.customSkillsRegistry[id] = skill;
  if (assignToPlayer && state.character.powerEvolutionState) {
    if (!state.character.powerEvolutionState.customSkillIds.includes(id)) {
      state.character.powerEvolutionState.customSkillIds.push(id);
    }
    Phase98BCustomSkillEngine.syncCachedActiveEffects(state);
  }
  return skill;
}

function addLivingChild(
  state: GameState,
  name: string,
  ageYears: number,
  awakened: boolean
): NPCEntity {
  const playerCharId = state.character.characterId || `char_founder_${state.seed}`;
  const childId = RelationshipEngine.allocateNextNpcId(state, 'npc_98d_heir');
  const child: NPCEntity = {
    id: childId,
    name,
    gender: 'female',
    ageMonths: ageYears * 12,
    maxLifespanMonths: 88 * 12,
    role: 'child',
    affection: 90,
    trust: 88,
    stats: { power: 40, int: 62, vit: 42, wealth: 1200, fame: 18, health: 98 },
    traits: ['ทายาทสายตรง'],
    personalityTraits: ['รอบคอบ'],
    careerId: state.character.world === 'isekai' ? 'adventurer' : 'hunter_rookie',
    careerName: state.character.world === 'isekai' ? 'นักผจญภัย' : 'ฮันเตอร์หน้าใหม่',
    careerHistory: ['นักผจญภัย'],
    rank: awakened ? 'D' : 'NONE',
    factionId: state.world.factions[0]?.id || 'fac_none',
    factionName: state.world.factions[0]?.name || 'อิสระ',
    goals: 'สืบทอดเจตนารมณ์ของตระกูล',
    memory: [],
    relationshipTags: ['Family'],
    relationshipMemories: [],
    parentIds: [playerCharId],
    childrenIds: [],
    alive: true,
    location: state.world.primaryCityName,
    inParty: false,
    tier: 1,
    knownToPlayer: true,
    potentialRevealedToPlayer: true,
    race: state.character.race,
    familyBackground: `บุตรของ ${state.character.name}`,
    rarity: 'Rare',
    hiddenPotential: 78,
    awakened,
    powerDefinitionId: awakened ? state.character.powerDefinitionId : undefined,
    powerMastery: awakened ? 38 : 0,
    powerControl: awakened ? 36 : 0,
    unlockedEvolutionIds: [],
    customSkillIds: []
  };
  state.npcs.push(child);
  if (state.npcRegistry) state.npcRegistry[child.id] = child;
  if (!state.childrenIds) state.childrenIds = [];
  state.childrenIds.push(child.id);
  Phase97BDynastyEngine.syncDynastyRegistry(state);
  return child;
}

// ============================================================================
// TEST D01: Authoring Technique Manuals (Validation, Hygiene & Rank Isolation)
// ============================================================================
runTest(
  'D01',
  'Authoring Technique Manuals validates ownership, rejects Chinese/placeholder titles, prevents duplicates & preserves Certified Rank',
  () => {
    const engine = createAwakenedAdultEngine('isekai', 98401, 'อาร์เคียน รุ่นหนึ่ง');
    const st = engine.getState();
    const charId = st.character.characterId!;
    const initialRank = st.character.rank;

    const skill = registerSampleCustomSkill(
      st,
      'cskill_98d_starblade',
      'ดาบดาราผ่ามิติ',
      charId,
      st.character.name,
      true
    );

    // Reject unowned skill
    const unowned = engine.authorTechniqueManual({ customSkillId: 'cskill_fake_none' });
    assert(!unowned.success, 'Must reject manual authoring for unowned skill');

    // Reject Chinese characters / placeholder in title
    const badTitle = engine.authorTechniqueManual({
      customSkillId: skill.id,
      customTitleTh: 'คัมภีร์ 剑法 {playerName}'
    });
    assert(!badTitle.success, 'Must reject Chinese characters or placeholders in manual title');

    // Valid authoring
    const ok = engine.authorTechniqueManual({
      customSkillId: skill.id,
      customTitleTh: 'มหาคัมภีร์ดาบดาราผ่ามิติ',
      storageScope: 'FAMILY_ARCHIVE'
    });
    assert(ok.success && ok.manual, `Expected valid manual authoring, got: ${ok.messageThai}`);
    assert(ok.manual!.storageScope === 'FAMILY_ARCHIVE', 'Expected FAMILY_ARCHIVE storageScope');
    assert(ok.manual!.ownerDynastyId === st.dynastyId, 'Manual must bind to founder dynastyId');
    assert(st.character.rank === initialRank, 'Authoring manual MUST NEVER alter Certified Rank');

    // Prevent duplicate manual by same author for same skill
    const dup = engine.authorTechniqueManual({ customSkillId: skill.id });
    assert(!dup.success, 'Must block duplicate manual by same author for same skill');
  }
);

// ============================================================================
// TEST D02 & D03: Multi-Generation Manual Study, Lost-Art Revival & True Knowledge Loss
// ============================================================================
runTest(
  'D02',
  'Gen 2 descendant gradually studies ancestor Family Archive manual (1/month cap) to revive a PRESERVED_IN_TEXT art, while unrecorded art becomes LOST_ART',
  () => {
    const engine = createAwakenedAdultEngine('isekai', 98402, 'วาเลน รุ่นที่หนึ่ง');
    const st1 = engine.getState();
    const gen1Id = st1.character.characterId!;

    const preservedSkill = registerSampleCustomSkill(
      st1,
      'cskill_98d_preserved',
      'คลื่นดาราพิทักษ์',
      gen1Id,
      st1.character.name,
      true
    );
    const unrecordedSkill = registerSampleCustomSkill(
      st1,
      'cskill_98d_lost',
      'คมลับไร้ตำรา',
      gen1Id,
      st1.character.name,
      true
    );

    // Author manual ONLY for preservedSkill
    const manRes = engine.authorTechniqueManual({
      customSkillId: preservedSkill.id,
      customTitleTh: 'คัมภีร์คลื่นดาราพิทักษ์ประจำตระกูล',
      storageScope: 'FAMILY_ARCHIVE'
    });
    assert(manRes.success && manRes.manual, 'Gen 1 manual creation failed');
    const manualId = manRes.manual!.id;

    // Create Gen 2 child (awakened, age 20, does NOT know either custom skill!)
    const heir = addLivingChild(st1, 'เอลิซ่า รุ่นสอง', 20, true);
    st1.character.deathCause = 'สิ้นอายุขัยอย่างสงบ';
    Phase97GenerationalEngine.resolveDeathOnce(st1);
    const tr = engine.transferToSuccessor(heir.id);
    assert(tr.success, `Transfer to Gen 2 failed: ${tr.error}`);

    const st2 = engine.getState();
    const gen2RankBefore = st2.character.rank;
    assert(
      !(st2.character.powerEvolutionState?.customSkillIds || []).includes(preservedSkill.id),
      'Gen 2 must NOT auto-inherit untaught custom skill'
    );

    // Check honest lineage statuses right after Gen 1 death!
    const overviewBefore = engine.getPowerLegacyAndSchoolsOverview();
    const preservedRep = overviewBefore.techniqueLineages.find(
      (r) => r.customSkillId === preservedSkill.id
    );
    const lostRep = overviewBefore.techniqueLineages.find(
      (r) => r.customSkillId === unrecordedSkill.id
    );
    assert(
      preservedRep?.status === 'PRESERVED_IN_TEXT',
      `Expected PRESERVED_IN_TEXT for manual-backed art, got ${preservedRep?.status}`
    );
    assert(
      lostRep?.status === 'LOST_ART',
      `Expected LOST_ART for unrecorded art with 0 living practitioners, got ${lostRep?.status}`
    );

    // Gen 2 studies manual (1 session per month cap!)
    const study1 = engine.studyTechniqueManual(manualId);
    assert(study1.success, `First manual study failed: ${study1.messageThai}`);
    const studySameMonth = engine.studyTechniqueManual(manualId);
    assert(!studySameMonth.success, 'Must enforce 1 manual study session per world month');

    // Study across subsequent months until 100% graduation
    let graduated = Boolean(study1.learnedCustomSkillId);
    let revivedFlag = Boolean(study1.revivedLostArt);
    for (let m = 0; m < 5 && !graduated; m++) {
      st2.tick += 1;
      st2.worldMonth = st2.tick;
      st2.character.ageMonths += 1;
      const sRes = engine.studyTechniqueManual(manualId);
      assert(sRes.success, `Manual study month ${m + 2} failed: ${sRes.messageThai}`);
      if (sRes.learnedCustomSkillId === preservedSkill.id) {
        graduated = true;
        revivedFlag = Boolean(sRes.revivedLostArt);
      }
    }

    assert(graduated, 'Gen 2 must graduate and learn ancestor technique upon reaching 100% study');
    assert(revivedFlag, 'Graduating a technique with 0 living practitioners must flag revivedLostArt=true');
    assert(
      st2.character.powerEvolutionState!.customSkillIds.includes(preservedSkill.id),
      'Graduated technique must be in Gen 2 customSkillIds'
    );
    assert(
      st2.character.rank === gen2RankBefore,
      'Studying & graduating ancestor manual MUST NEVER alter Certified Rank'
    );

    const overviewAfter = engine.getPowerLegacyAndSchoolsOverview();
    const revivedRep = overviewAfter.techniqueLineages.find(
      (r) => r.customSkillId === preservedSkill.id
    );
    assert(
      revivedRep?.status === 'REVIVED_LEGACY',
      `Expected REVIVED_LEGACY after Gen 2 revives manual art, got ${revivedRep?.status}`
    );
  }
);

// ============================================================================
// TEST D03: Founding World-Specific Schools (Isekai & Hunter) + Curriculum & Recruitment
// ============================================================================
runTest(
  'D03',
  'Founding Magic School (Isekai) & Combat Dojo (Hunter) enforces world-type separation, curriculum cap, disciple recruitment & rank independence',
  () => {
    const isekaiEngine = createAwakenedAdultEngine('isekai', 98403, 'เซริส จอมเวท');
    const stI = isekaiEngine.getState();
    const rankBefore = stI.character.rank;
    const skI = registerSampleCustomSkill(
      stI,
      'cskill_98d_rune_arc',
      'วงจรอักขระเพลิงฟ้า',
      stI.character.characterId!,
      stI.character.name,
      true
    );

    // Reject Hunter school type in Isekai world
    const wrongWorld = isekaiEngine.foundPowerSchool({
      nameTh: 'สำนักอีเธอร์ผิดโลก',
      schoolType: 'ETHER_INSTITUTE',
      signatureSkillId: skI.id
    });
    assert(!wrongWorld.success, 'Must reject Hunter school type inside Isekai world');

    // Valid Isekai Magic School
    const founded = isekaiEngine.foundPowerSchool({
      nameTh: 'สำนักอักขระเพลิงฟ้า',
      mottoTh: 'แสงแห่งศาสตร์เวทไม่เคยดับสูญ',
      schoolType: 'MAGIC_SCHOOL',
      signatureSkillId: skI.id
    });
    assert(founded.success && founded.school, `Founding Isekai school failed: ${founded.messageThai}`);
    assert(stI.character.rank === rankBefore, 'Founding school MUST NEVER alter Certified Rank');

    // Add second skill to curriculum
    const skI2 = registerSampleCustomSkill(
      stI,
      'cskill_98d_rune_shield',
      'ม่านอักขระสะท้อน',
      stI.character.characterId!,
      stI.character.name,
      true
    );
    const addCur = isekaiEngine.addSkillToSchoolCurriculum(founded.school!.id, skI2.id);
    assert(addCur.success && addCur.school!.curriculumSkillIds.length === 2, 'Curriculum expansion failed');

    // Recruit a trusted awakened NPC disciple
    const disciple = addLivingChild(stI, 'ศิษย์เอก ไลรา', 19, true);
    const recRes = isekaiEngine.recruitNpcToPowerSchool(founded.school!.id, disciple.id);
    assert(recRes.success && recRes.school!.discipleIds.includes(disciple.id), 'Recruiting NPC disciple failed');

    // Hunter world Combat Dojo check
    const hunterEngine = createAwakenedAdultEngine('hunter', 98404, 'คิม ดาฮยอน');
    const stH = hunterEngine.getState();
    const skH = registerSampleCustomSkill(
      stH,
      'cskill_98d_ether_slash',
      'คมคลื่นอีเธอร์ตัดเกต',
      stH.character.characterId!,
      stH.character.name,
      true
    );
    const foundedH = hunterEngine.foundPowerSchool({
      nameTh: 'สำนักยุทธ์อีเธอร์แนวหน้า',
      schoolType: 'COMBAT_DOJO',
      signatureSkillId: skH.id
    });
    assert(foundedH.success && foundedH.school?.world === 'hunter', 'Hunter Combat Dojo founding failed');
  }
);

// ============================================================================
// TEST D04: Generational School Succession (Regent -> Heir Claim & Dormant Revival)
// ============================================================================
runTest(
  'D04',
  'School succession appoints senior NPC regent if heir is young, lets mature heir claim headmastership, and preserves DORMANT schools for revival',
  () => {
    const engine = createAwakenedAdultEngine('isekai', 98405, 'ดยุค โอไรออน');
    const st1 = engine.getState();
    const sk1 = registerSampleCustomSkill(
      st1,
      'cskill_98d_s1',
      'เพลงดาบแสงอรุณ',
      st1.character.characterId!,
      st1.character.name,
      true
    );
    const sk2 = registerSampleCustomSkill(
      st1,
      'cskill_98d_s2',
      'ค่ายกลศิลาเย็น',
      st1.character.characterId!,
      st1.character.name,
      true
    );

    // School A: Has senior NPC disciple -> should get NPC regent on young heir transfer!
    const schARes = engine.foundPowerSchool({
      nameTh: 'สำนักดาบแสงอรุณ',
      schoolType: 'MARTIAL_SECT',
      signatureSkillId: sk1.id
    });
    assert(schARes.success && schARes.school, 'School A founding failed');
    const seniorNpc = st1.npcs.find((n) => n.alive && n.id !== st1.character.characterId)!;
    seniorNpc.ageMonths = 28 * 12;
    seniorNpc.awakened = true;
    seniorNpc.powerMastery = 60;
    seniorNpc.trust = 85;
    assert(engine.recruitNpcToPowerSchool(schARes.school!.id, seniorNpc.id).success, 'Senior recruit failed');

    // School B: Zero disciples -> should become DORMANT on young heir transfer (preserving library manual!)
    const schBRes = engine.foundPowerSchool({
      nameTh: 'หอคัมภีร์ศิลาเย็น',
      schoolType: 'RUNE_ACADEMY',
      signatureSkillId: sk2.id
    });
    assert(schBRes.success && schBRes.school, 'School B founding failed');
    const manB = engine.authorTechniqueManual({
      customSkillId: sk2.id,
      storageScope: 'SCHOOL_LIBRARY',
      schoolId: schBRes.school!.id
    });
    assert(manB.success, 'School B library manual failed');

    // Young unawakened heir (age 10) inherits Gen 2
    const youngHeir = addLivingChild(st1, 'ทายาทน้อย โอไรออน', 10, false);
    Phase97GenerationalEngine.resolveDeathOnce(st1);
    const tr = engine.transferToSuccessor(youngHeir.id);
    assert(tr.success, `Transfer to young heir failed: ${tr.error}`);

    const st2 = engine.getState();
    const schA = st2.powerSchoolsRegistry![schARes.school!.id]!;
    const schB = st2.powerSchoolsRegistry![schBRes.school!.id]!;
    assert(
      schA.headmasterCharacterId === seniorNpc.id,
      `Expected senior disciple ${seniorNpc.id} as interim regent, got ${schA.headmasterCharacterId}`
    );
    assert(schB.status === 'DORMANT', `Expected School B with 0 disciples to be DORMANT, got ${schB.status}`);
    assert(schB.libraryManualIds.length === 1, 'DORMANT school must preserve its library manuals');

    // Heir grows up to 20, awakens, trains mastery -> claims headmastership of BOTH schools!
    st2.character.ageMonths = 20 * 12;
    st2.character.awakened = true;
    st2.character.powerEvolutionState!.powerMastery = 42;

    const claimA = engine.claimInheritedSchoolHeadmastership(schA.id);
    const claimB = engine.claimInheritedSchoolHeadmastership(schB.id);
    assert(claimA.success && schA.headmasterCharacterId === st2.character.characterId, 'Heir claim over regent failed');
    assert(claimB.success && schB.status === 'ACTIVE' && schB.headmasterCharacterId === st2.character.characterId, 'Heir revival of DORMANT school failed');
  }
);

// ============================================================================
// TEST D05: Autonomous NPC Manual Authorship, NPC School Founding & Disciple Graduation
// ============================================================================
runTest(
  'D05',
  'Autonomous NPC masters write public manuals, found world schools, and active schools train NPC disciples to graduate curriculum techniques',
  () => {
    const engine = createAwakenedAdultEngine('hunter', 98406, 'ปฐมฮันเตอร์');
    const st = engine.getState();
    const rng = new SeededRNG(98406);

    // Prepare 4 high-mastery living NPC masters who already own custom skills
    const npcMasters = st.npcs.filter((n) => n.alive).slice(0, 4);
    for (let i = 0; i < npcMasters.length; i++) {
      const m = npcMasters[i]!;
      m.ageMonths = 30 * 12;
      m.awakened = true;
      m.powerDefinitionId = 'power_hnt_ether_blade';
      m.powerMastery = 82;
      m.powerControl = 78;
      const sk = registerSampleCustomSkill(
        st,
        `cskill_npc_m_${i}`,
        `คมอีเธอร์ปรมาจารย์ ${i + 1}`,
        m.id,
        m.name,
        false
      );
      m.customSkillIds = [sk.id];
    }

    // Also create a player school with 3 living awakened disciples to verify SCHOOL_TRAINING graduation
    const pSkill = registerSampleCustomSkill(
      st,
      'cskill_p_dojo',
      'กระบวนท่าพิชิตเกต',
      st.character.characterId!,
      st.character.name,
      true
    );
    const dojo = engine.foundPowerSchool({
      nameTh: 'สำนักยุทธ์พิชิตเกต',
      schoolType: 'TACTICAL_ACADEMY',
      signatureSkillId: pSkill.id
    });
    assert(dojo.success && dojo.school, 'Player dojo creation failed');

    const disciples = st.npcs.filter((n) => n.alive && !npcMasters.includes(n)).slice(0, 3);
    for (const d of disciples) {
      d.ageMonths = 21 * 12;
      d.awakened = true;
      d.powerMastery = 45;
      d.trust = 75;
      d.customSkillIds = [];
      engine.recruitNpcToPowerSchool(dojo.school!.id, d.id);
    }

    // Simulate 10 years of quarterly school/legacy ticks
    let totalGraduations = 0;
    let totalNpcSchools = 0;
    for (let m = 1; m <= 120; m++) {
      st.tick += 1;
      st.worldMonth = st.tick;
      const res = Phase98DLegacyAndSchoolEngine.simulateMonthlySchoolsAndLegacy(st, rng);
      totalGraduations += res.schoolGraduations;
      totalNpcSchools += res.autonomousSchoolsFounded;
    }

    const npcManuals = Object.values(st.techniqueManualsRegistry || {}).filter(
      (m) => m.storageScope === 'WORLD_PUBLIC'
    );
    const npcSchools = Object.values(st.powerSchoolsRegistry || {}).filter(
      (s) => s.founderCharacterId !== st.character.characterId
    );
    const schoolTrainHistory = (st.techniqueTeachingHistory || []).filter(
      (h) => h.method === 'SCHOOL_TRAINING'
    );

    assert(npcManuals.length >= 1, 'Expected at least 1 autonomous NPC public manual');
    assert(totalNpcSchools >= 1 && npcSchools.length >= 1, 'Expected at least 1 autonomous NPC world school');
    assert(
      totalGraduations >= 1 && schoolTrainHistory.length >= 1,
      'Expected at least 1 NPC disciple to graduate a school curriculum technique'
    );
    assert(
      disciples.some((d) => (d.customSkillIds || []).includes(pSkill.id)),
      'Graduated disciple NPC must genuinely own the school curriculum skill'
    );
  }
);

// ============================================================================
// TEST D06: Player Enrolling in an NPC School & Studying School Library Manual
// ============================================================================
runTest(
  'D06',
  'Player can enroll in an NPC-founded school and access its SCHOOL_LIBRARY manuals cleanly',
  () => {
    const engine = createAwakenedAdultEngine('isekai', 98407, 'คีแรน นักเดินทาง');
    const st = engine.getState();
    const npcMaster = st.npcs.find((n) => n.alive)!;
    npcMaster.ageMonths = 42 * 12;
    npcMaster.awakened = true;
    npcMaster.powerMastery = 85;
    const npcSkill = registerSampleCustomSkill(
      st,
      'cskill_98d_npc_lib',
      'คัมภีร์แสงจันทร์เยียวยา',
      npcMaster.id,
      npcMaster.name,
      false
    );
    npcMaster.customSkillIds = [npcSkill.id];

    // Seed NPC school + SCHOOL_LIBRARY manual
    const schId = 'school_npc_test_lib';
    const manId = 'man_npc_test_lib';
    st.powerSchoolsRegistry![schId] = {
      id: schId,
      nameTh: 'ภาคีโอสถแสงจันทร์',
      mottoTh: 'เยียวยาด้วยแสงแห่งจันทรา',
      world: 'isekai',
      schoolType: 'HEALING_ORDER',
      schoolTypeLabelTh: 'ภาคีโอสถและศาสตร์เยียวยา',
      status: 'ACTIVE',
      founderCharacterId: npcMaster.id,
      founderName: npcMaster.name,
      foundedWorldMonth: 100,
      foundedGenerationNumber: 1,
      headmasterCharacterId: npcMaster.id,
      headmasterName: npcMaster.name,
      headmasterGenerationNumber: 1,
      signatureSkillId: npcSkill.id,
      curriculumSkillIds: [npcSkill.id],
      libraryManualIds: [manId],
      discipleIds: [],
      alumniIds: [],
      reputation: 68,
      cohesion: 80,
      treasury: 1000,
      totalTechniquesTaught: 4,
      generationsSurvived: 1,
      lastActiveWorldMonth: st.tick,
      history: []
    };
    st.techniqueManualsRegistry![manId] = {
      id: manId,
      titleTh: 'คัมภีร์โอสถแสงจันทร์ฉบับเจ้าสำนัก',
      customSkillId: npcSkill.id,
      customSkillNameTh: npcSkill.nameTh,
      world: 'isekai',
      authorCharacterId: npcMaster.id,
      authorName: npcMaster.name,
      authorGenerationNumber: 1,
      createdWorldMonth: 110,
      qualityTier: 'MASTERWORK',
      qualityLabelTh: 'คัมภีร์ฉบับปรมาจารย์',
      storageScope: 'SCHOOL_LIBRARY',
      schoolId: schId,
      minAgeYears: 12,
      requiresAwakened: true,
      progressPerStudyPct: 40,
      studiedByCharacterIds: [npcMaster.id],
      graduatedCharacterIds: [npcMaster.id],
      conditionPct: 100,
      summaryThai: 'คัมภีร์ลับเฉพาะศิษย์ภาคีโอสถแสงจันทร์'
    };

    // Before enrolling -> study must be DENIED
    const denied = engine.studyTechniqueManual(manId);
    assert(!denied.success, 'Non-member must be denied access to SCHOOL_LIBRARY manual');

    // Enroll -> study must SUCCEED
    const enrolled = engine.enrollInPowerSchool(schId);
    assert(enrolled.success, `Enrolling in NPC school failed: ${enrolled.messageThai}`);
    const allowed = engine.studyTechniqueManual(manId);
    assert(allowed.success, `Enrolled disciple should be able to study SCHOOL_LIBRARY manual: ${allowed.messageThai}`);
  }
);

// ============================================================================
// TEST D07: Compacted Save/Reload Persistence & Clean Legacy Save Migration
// ============================================================================
runTest(
  'D07',
  'Technique Manuals, Power Schools & study progress survive full compacted Save/Reload, and legacy saves migrate cleanly with zero fabricated records',
  () => {
    Phase88SaveAndSettingsEngine.resetAllGameData();
    const createRes = Phase88SaveAndSettingsEngine.createNewLifeInSlot(
      1,
      'isekai',
      98408,
      'โซลาริส บันทึกเซฟ',
      'male'
    );
    assert(createRes.success && createRes.record?.gameState && createRes.commitToken, 'Slot 1 create failed');

    const engine = new GameEngine();
    engine.loadState(createRes.record!.gameState!);
    const st = engine.getState();
    st.isekaiPrologueActive = false;
    st.tick = 26 * 12;
    st.worldMonth = st.tick;
    st.character.ageMonths = 26 * 12;
    st.character.awakened = true;
    st.character.stats.int = 75;
    st.character.stats.money = 10000;
    if (st.personalFinances) st.personalFinances.cash = 10000;
    st.character.powerDefinitionId = 'power_isk_arcane_weave';
    Phase98APowerEvolutionEngine.ensurePhase98AState(st);
    st.character.powerEvolutionState!.powerMastery = 70;

    const sk = registerSampleCustomSkill(
      st,
      'cskill_98d_persist',
      'อักขระนิรันดร์',
      st.character.characterId!,
      st.character.name,
      true
    );
    const man = engine.authorTechniqueManual({ customSkillId: sk.id, storageScope: 'FAMILY_ARCHIVE' });
    const sch = engine.foundPowerSchool({
      nameTh: 'สำนักอักขระนิรันดร์',
      schoolType: 'MAGIC_SCHOOL',
      signatureSkillId: sk.id
    });
    assert(man.success && sch.success, 'Manual & School creation failed before save');

    // Save & Reload
    const saved = Phase88SaveAndSettingsEngine.saveToSlotWithResult(1, st, {
      commitToken: createRes.commitToken
    });
    assert(saved.success, `Compacted save failed: ${saved.error}`);

    const loadedRes = Phase88SaveAndSettingsEngine.loadSlot(1);
    assert(loadedRes.success && loadedRes.record.gameState, 'Reload failed');
    const loaded = loadedRes.record.gameState!;
    assert(
      Boolean(loaded.techniqueManualsRegistry?.[man.manual!.id]),
      'Technique Manual must survive compacted save/reload'
    );
    assert(
      Boolean(loaded.powerSchoolsRegistry?.[sch.school!.id]),
      'Power School must survive compacted save/reload'
    );

    // Clean legacy save migration (strip Phase 9.8D fields -> migrate -> must NOT fabricate fake schools/manuals)
    const legacyClone = structuredClone(loaded);
    delete legacyClone.techniqueManualsRegistry;
    delete legacyClone.powerSchoolsRegistry;
    delete legacyClone.manualStudyProgressByCharacterId;
    delete legacyClone.lastManualStudyWorldMonthByCharacterId;
    delete legacyClone.lastSchoolSimWorldMonth;

    const migrated = GameEngine.migrateSaveData(legacyClone);
    assert(
      Object.keys(migrated.techniqueManualsRegistry || {}).length === 0,
      'Legacy save migration must NOT fabricate fake manuals'
    );
    assert(
      Object.keys(migrated.powerSchoolsRegistry || {}).length === 0,
      'Legacy save migration must NOT fabricate fake schools'
    );
  }
);

console.log('======================================================');
console.log(`Phase 9.8D Summary: ${passed}/${passed + failed} PASSED, ${failed} FAILED`);
console.log('======================================================');
if (failed > 0) {
  process.exit(1);
}
