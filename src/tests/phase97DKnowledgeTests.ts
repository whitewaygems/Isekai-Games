/**
 * PHASE 9.7D — TALENT INHERITANCE, FAMILY KNOWLEDGE ARCHIVE,
 * MENTORSHIP & DYNASTY HEIRLOOMS VERIFICATION SUITE
 *
 * Run via: npx tsx src/tests/phase97DKnowledgeTests.ts
 */

import { GameEngine } from '../engine/GameEngine';
import { Phase88SaveAndSettingsEngine } from '../engine/Phase88SaveAndSettingsEngine';
import { Phase97GenerationalEngine } from '../engine/Phase97GenerationalEngine';
import { Phase97DKnowledgeEngine } from '../engine/Phase97DKnowledgeEngine';
import { Phase87AwakeningAndSkillEngine } from '../engine/Phase87AwakeningAndSkillEngine';
import { Phase6LifeEngine } from '../engine/Phase6LifeEngine';
import { SeededRNG } from '../utils/rng';
import { EquipmentItem, GameState, NPCEntity } from '../types/game';

// Deterministic in-memory localStorage shim for Node test runs
const memoryStorage = new Map<string, string>();
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  get length() {
    return memoryStorage.size;
  },
  clear() {
    memoryStorage.clear();
  },
  getItem(key: string) {
    return memoryStorage.has(key) ? memoryStorage.get(key)! : null;
  },
  key(index: number) {
    return Array.from(memoryStorage.keys())[index] ?? null;
  },
  removeItem(key: string) {
    memoryStorage.delete(key);
  },
  setItem(key: string, value: string) {
    memoryStorage.set(key, String(value));
  },
};

function assert(condition: unknown, message: string): void {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

let passed = 0;
let failed = 0;

function runTest(id: string, name: string, fn: () => void): void {
  memoryStorage.clear();
  try {
    fn();
    passed++;
    console.log(`✅ [${id}] ${name}`);
  } catch (err) {
    failed++;
    console.error(`❌ [${id}] ${name}`);
    console.error(`   -> ${(err as Error).message}`);
  }
}

function createAdultEngine(
  world: 'isekai' | 'hunter',
  seed: number,
  name: string,
  ageYears = 30
): GameEngine {
  const engine = new GameEngine();
  const initialState = engine.createNewLifeState(world, seed, name, 'male');
  engine.loadState(initialState);
  if (world === 'isekai') {
    engine.completeIsekaiPrologue();
  }
  const st = engine.getState();
  st.tick = ageYears * 12;
  st.worldMonth = st.tick;
  st.world.worldMonth = st.tick;
  st.character.ageMonths = ageYears * 12;
  st.character.birthWorldMonth = 0;
  st.character.stats.money = 12000;
  st.character.stats.int = 75;
  st.character.stats.str = 70;
  st.character.stats.sense = 70;
  st.character.stats.mana = 75;
  st.character.awakened = true;
  st.character.awakeningStage = 'AWAKENED';
  st.character.powerUsageStatus = 'ACTIVE';
  st.world.firstGateOpened = world === 'hunter';
  Phase97GenerationalEngine.ensurePhase97State(st);
  return engine;
}

function addFamilyNpc(
  state: GameState,
  opts: {
    id: string;
    name: string;
    role: NPCEntity['role'];
    ageMonths: number;
    parentIds?: string[];
    awakened?: boolean;
    traits?: string[];
  }
): NPCEntity {
  const npc: NPCEntity = {
    id: opts.id,
    name: opts.name,
    gender: 'female',
    ageMonths: opts.ageMonths,
    birthWorldMonth: state.tick - opts.ageMonths,
    maxLifespanMonths: 85 * 12,
    role: opts.role,
    affection: 85,
    trust: 85,
    respect: 80,
    conflict: 0,
    familiarity: 90,
    stats: { power: 45, int: 60, vit: 55, wealth: 40, fame: 25, health: 100 },
    traits: opts.traits || ['trait_quick_learner'],
    careerId: opts.ageMonths < 180 ? 'career_child' : 'career_mage_novice',
    careerName: opts.ageMonths < 180 ? 'เยาวชนในครอบครัว' : 'นักผจญภัยรุ่นใหม่',
    rank: opts.awakened ? 'C' : 'NONE',
    factionId: 'none',
    factionName: state.world.kingdomOrNationName,
    goals: 'เติบโตอย่างมั่นคง',
    memory: [],
    alive: true,
    location: state.world.primaryCityName,
    inParty: false,
    tier: 1,
    knownToPlayer: true,
    race: state.character.race,
    familyBackground: 'สมาชิกตระกูล',
    hiddenPotential: 72,
    awakened: Boolean(opts.awakened),
    learnedSkillIds: [],
    skillMasteryMap: {},
    parentIds: opts.parentIds || [],
    childrenIds: [],
  };
  state.npcs.push(npc);
  if (state.npcRegistry) state.npcRegistry[npc.id] = npc;
  return npc;
}

function makeTestBlade(id = 'item_dynasty_blade_1'): EquipmentItem {
  return {
    id,
    name: 'ดาบแสงจันทร์เอลโดรา',
    description: 'ดาบเวทชั้นสูงที่ผ่านสมรภูมิมานับไม่ถ้วน',
    slot: 'weapon',
    rarity: 'Rare',
    world: 'isekai',
    rank: 'B',
    powerBonus: 18,
    defenseBonus: 4,
    value: 2400,
    equipped: true,
  };
}

// ============================================================================
// TEST D01: Probabilistic Non-Clone Trait & Talent Inheritance + Adopted Safety
// ============================================================================
runTest(
  'D01',
  'Probabilistic trait inheritance produces non-clone children, blocks unique/legendary cloning, and isolates adopted children',
  () => {
    const engine = createAdultEngine('isekai', 97401, 'เรย์มอนด์ วาลอริส', 28);
    const st = engine.getState();
    st.character.traits = [
      'trait_past_life_wisdom',
      'trait_ancient_sovereign_soul',
      'trait_quick_learner',
    ];

    const spouse = addFamilyNpc(st, {
      id: 'npc_spouse_elena',
      name: 'เอเลน่า วาลอริส',
      role: 'spouse',
      ageMonths: 27 * 12,
      awakened: true,
      traits: ['trait_resilient', 'trait_silver_tongue'],
    });

    const childRes1 = Phase6LifeEngine.haveChildWithSpouse(st, new SeededRNG(974011), 'อาร์เธอร์');
    const childRes2 = Phase6LifeEngine.haveChildWithSpouse(st, new SeededRNG(974012), 'เซเลน่า');
    assert(childRes1.success && childRes1.childNpc, 'Child 1 birth should succeed');
    assert(childRes2.success && childRes2.childNpc, 'Child 2 birth should succeed');

    const p1 = st.dynastyOverview!.talentProfilesByCharacterId![childRes1.childNpc!.id];
    const p2 = st.dynastyOverview!.talentProfilesByCharacterId![childRes2.childNpc!.id];
    assert(Boolean(p1) && Boolean(p2), 'Both biological children must have Talent Profiles');
    assert(
      !p1.inheritedTraitIds.includes('trait_past_life_wisdom') &&
        !p1.inheritedTraitIds.includes('trait_ancient_sovereign_soul'),
      'Unique/Legendary traits must NEVER be cloned onto biological children'
    );
    assert(
      p1.computedPotential !== p2.computedPotential ||
        p1.aptitudeBias.physical !== p2.aptitudeBias.physical ||
        p1.aptitudeBias.intellect !== p2.aptitudeBias.intellect,
      'Siblings must have individualized variance (not clones)'
    );

    // Adopted child must NOT inherit biological parent traits
    const adoptedNpc = addFamilyNpc(st, {
      id: 'npc_adopted_kyle',
      name: 'ไคล์ วาลอริส',
      role: 'child',
      ageMonths: 72,
      parentIds: [st.character.characterId!],
    });
    const pAdopted = Phase97DKnowledgeEngine.generateAndApplyChildTalentInheritance(
      st,
      adoptedNpc,
      spouse,
      { isAdopted: true, rng: new SeededRNG(974013) }
    );
    assert(pAdopted.isAdopted === true, 'Adopted profile must mark isAdopted=true');
    assert(
      pAdopted.biologicalParentIds.length === 0 && pAdopted.inheritedTraitIds.length === 0,
      'Adopted child must NOT inherit biological parent traits'
    );
  }
);

// ============================================================================
// TEST D02: Family Knowledge Archive Authoring Validation & World Authenticity
// ============================================================================
runTest(
  'D02',
  'Archive authoring enforces mastery prerequisites, blocks duplicates, and gates Hunter Intel Dossier behind First Gate',
  () => {
    const engine = createAdultEngine('hunter', 97402, 'คิริน นครา', 26);
    const st = engine.getState();

    // Pre-First-Gate Hunter cannot author Hunter Intel Dossier
    st.world.firstGateOpened = false;
    const preGateRes = engine.authorArchiveVolume({ category: 'HUNTER_INTEL_DOSSIER' });
    assert(!preGateRes.success, 'Hunter Intel Dossier must be blocked before First Gate');

    // Post-First-Gate + gate sense/intel succeeds
    st.world.firstGateOpened = true;
    st.character.stats.sense = 78;
    const postGateRes = engine.authorArchiveVolume({
      category: 'HUNTER_INTEL_DOSSIER',
      customTitleThai: 'แฟ้มยุทธวิธีเกตแห่งตระกูลนครา',
    });
    assert(postGateRes.success, `Post-Gate Hunter Intel authoring failed: ${postGateRes.message}`);

    // Duplicate same category by same author must be rejected
    const dupRes = engine.authorArchiveVolume({ category: 'HUNTER_INTEL_DOSSIER' });
    assert(!dupRes.success, 'Duplicate archive volume by same author must be rejected');

    // Unmastered skill (Lv.1 / mastery 20) cannot be authored
    Phase87AwakeningAndSkillEngine.grantOrAdvanceSkill(st, 'p87_c_surv_03', 20, 'MONTHLY_TRAINING');
    const lowMasteryRes = engine.authorArchiveVolume({ sourceSkillId: 'p87_c_surv_03' });
    assert(!lowMasteryRes.success, 'Low-mastery skill must be rejected from authoring');

    // Mastered skill (mastery 86) succeeds as GRANDMASTER
    Phase87AwakeningAndSkillEngine.grantOrAdvanceSkill(st, 'p87_c_surv_03', 70, 'MONTHLY_TRAINING');
    const skillArchRes = engine.authorArchiveVolume({ sourceSkillId: 'p87_c_surv_03' });
    assert(skillArchRes.success, `Mastered skill archive authoring failed: ${skillArchRes.message}`);
    const vol = st.dynastyOverview!.familyArchive!.find((v) => v.sourceSkillId === 'p87_c_surv_03');
    assert(Boolean(vol), 'Authored skill volume must exist in dynasty familyArchive');
    assert(
      vol!.qualityTier === 'GRANDMASTER' || vol!.qualityTier === 'MASTERWORK',
      `Expected MASTERWORK/GRANDMASTER quality, got ${vol!.qualityTier}`
    );
  }
);

// ============================================================================
// TEST D03: Cross-Generation Archive Study, Rate-Limit, Awakening Gate & Passive Bonus
// ============================================================================
runTest(
  'D03',
  'Gen 2 studies Gen 1 grimoire/manual with monthly rate-limit, strict awakening gate & passive monthly training bonus',
  () => {
    const engine = createAdultEngine('isekai', 97403, 'อาร์คเมจ ออริออน', 55);
    const st = engine.getState();

    // Master an Isekai common/combat skill + an awakened skill
    Phase87AwakeningAndSkillEngine.grantOrAdvanceSkill(st, 'p87_c_soc_07', 85, 'SKILL_BOOK_SCROLL');
    const authorCommon = engine.authorArchiveVolume({ sourceSkillId: 'p87_c_soc_07' });
    assert(authorCommon.success, `Authoring common treatise failed: ${authorCommon.message}`);
    const commonVolId = st.dynastyOverview!.familyArchive![0].archiveId;

    const authorBlessing = engine.authorArchiveVolume({ category: 'BLESSING_CHRONICLE' });
    assert(authorBlessing.success, `Authoring Blessing Chronicle failed: ${authorBlessing.message}`);
    const blessingVolId = st.dynastyOverview!.familyArchive![0].archiveId;

    // Create an unawakened Gen 2 adult child and transfer control
    const child = addFamilyNpc(st, {
      id: 'npc_gen2_scholar',
      name: 'ลิเลีย ออริออน',
      role: 'child',
      ageMonths: 24 * 12,
      parentIds: [st.character.characterId!],
      awakened: false,
    });
    st.childrenIds = [child.id];

    Phase97GenerationalEngine.resolveDeathOnce(st);
    const xfer = engine.transferToSuccessor(child.id);
    assert(xfer.success, `Transfer failed: ${xfer.error}`);

    const st2 = engine.getState();
    assert(st2.dynastyOverview!.familyArchive!.length === 2, 'Archive volumes must persist to Gen 2');

    // Unawakened Gen 2 must be blocked from studying Blessing Chronicle
    const blockedRes = engine.studyArchiveVolume(blessingVolId);
    assert(!blockedRes.success, 'Unawakened character must NOT study awakened Blessing Chronicle');

    // Gen 2 studies common skill manual -> learns skill immediately!
    const studyRes = engine.studyArchiveVolume(commonVolId);
    assert(studyRes.success, `Gen 2 archive study failed: ${studyRes.message}`);
    const learned = st2.character.skills.find((s) => s.id === 'p87_c_soc_07');
    assert(Boolean(learned), 'Studying archive volume must teach/advance the archived skill');
    const masteryBeforeTrain = learned!.mastery || 0;

    // Same-month repeat study must be rate-limited
    const repeatRes = engine.studyArchiveVolume(commonVolId);
    assert(!repeatRes.success, 'Studying twice in the same world month must be blocked');

    // Verify passive monthly training bonus accelerates skill mastery (> base gain of 4)
    st2.currentFocus = 'study';
    st2.character.skillTrainingPriorityId = 'p87_c_soc_07';
    const passiveBonus = Phase97DKnowledgeEngine.getPassiveArchiveMasteryBonus(st2, 'p87_c_soc_07');
    assert(passiveBonus >= 2, `Expected passive archive bonus >= 2, got ${passiveBonus}`);
    Phase87AwakeningAndSkillEngine.processMonthlySkillTrainingAndSummons(st2);
    const masteryAfterTrain = st2.character.skills.find((s) => s.id === 'p87_c_soc_07')!.mastery || 0;
    assert(
      masteryAfterTrain - masteryBeforeTrain >= 4 + passiveBonus,
      `Expected mastery gain >= ${4 + passiveBonus}, got ${masteryAfterTrain - masteryBeforeTrain}`
    );
  }
);

// ============================================================================
// TEST D04: Family Mentorship (Age < 12 Safety + Real Apprentice Skill Transfer)
// ============================================================================
runTest(
  'D04',
  'Mentorship blocks supernatural training under age 12, grows apprentice NPC skills monthly, and transfers them intact',
  () => {
    const engine = createAdultEngine('isekai', 97404, 'อาจารย์ วาเรน', 42);
    const st = engine.getState();
    Phase87AwakeningAndSkillEngine.grantOrAdvanceSkill(st, 'p87_c_surv_04', 70, 'MONTHLY_TRAINING');

    // 8-year-old child
    const child = addFamilyNpc(st, {
      id: 'npc_young_apprentice',
      name: 'ลูคัส วาเรน',
      role: 'child',
      ageMonths: 8 * 12,
      parentIds: [st.character.characterId!],
      awakened: false,
    });
    st.childrenIds = [child.id];

    // ARCANE_ETHER mentorship must be strictly blocked for age < 12
    const arcaneBlocked = engine.startFamilyMentorship(child.id, 'ARCANE_ETHER');
    assert(!arcaneBlocked.success, 'Supernatural ARCANE_ETHER mentorship must be blocked for age < 12');

    // Common survival skill mentorship is allowed for age 8
    const startRes = engine.startFamilyMentorship(child.id, 'SKILL_FOCUS', 'p87_c_surv_04');
    assert(startRes.success, `Starting common skill mentorship failed: ${startRes.message}`);

    // Simulate 6 monthly ticks -> apprentice learns & advances p87_c_surv_04
    for (let i = 0; i < 6; i++) {
      st.tick += 1;
      st.worldMonth = st.tick;
      Phase97DKnowledgeEngine.processMonthlyMentorships(st);
    }

    assert(
      (child.learnedSkillIds || []).includes('p87_c_surv_04'),
      'Apprentice NPC must acquire mentored skill in learnedSkillIds'
    );
    assert(
      (child.skillMasteryMap?.['p87_c_surv_04'] || 0) >= 35,
      `Expected apprentice mastery >= 35 after 6 months, got ${child.skillMasteryMap?.['p87_c_surv_04']}`
    );

    // Transfer to the mentored child -> trained skill MUST carry over into PlayerCharacter!
    Phase97GenerationalEngine.resolveDeathOnce(st);
    const xfer = engine.transferToSuccessor(child.id);
    assert(xfer.success, `Transfer to apprentice failed: ${xfer.error}`);
    const transferredSkill = engine
      .getState()
      .character.skills.find((s) => s.id === 'p87_c_surv_04');
    assert(
      Boolean(transferredSkill) && (transferredSkill!.mastery || 0) >= 35,
      'Mentored skill mastery must persist faithfully into transferred PlayerCharacter'
    );
  }
);

// ============================================================================
// TEST D05: Cross-Generation Mentorship Lifecycle (Dead Mentor vs Living Elder Mentor)
// ============================================================================
runTest(
  'D05',
  'Deceased mentor transitions cleanly to MENTOR_DECEASED while living elder mentor continues training Gen 2 player',
  () => {
    const engine = createAdultEngine('isekai', 97405, 'ดยุค โรแลนด์', 52);
    const st = engine.getState();

    const livingUncle = addFamilyNpc(st, {
      id: 'npc_elder_uncle',
      name: 'ท่านลุง อัลเบิร์ต',
      role: 'sibling',
      ageMonths: 48 * 12,
      awakened: true,
    });
    const heir = addFamilyNpc(st, {
      id: 'npc_gen2_heir',
      name: 'คลาร่า โรแลนด์',
      role: 'child',
      ageMonths: 20 * 12,
      parentIds: [st.character.characterId!],
      awakened: true,
    });
    st.childrenIds = [heir.id];

    // 1. Player mentors heir -> will become MENTOR_DECEASED after player dies & transfers
    const m1 = engine.startFamilyMentorship(heir.id, 'STUDY');
    assert(m1.success, 'Player->Heir mentorship should start');

    // 2. Living elder uncle also mentors heir directly in dynasty registry
    st.dynastyOverview!.mentorships!.push({
      mentorshipId: 'ment_uncle_heir',
      mentorCharacterId: livingUncle.id,
      mentorName: livingUncle.name,
      apprenticeCharacterId: heir.id,
      apprenticeName: heir.name,
      relationLabelThai: 'หลานสาว',
      discipline: 'STUDY',
      disciplineLabelThai: 'อบรมวิชาการและกลยุทธ์',
      startedWorldMonth: st.tick,
      lastTrainedWorldMonth: st.tick,
      monthsTrained: 2,
      totalMasteryImparted: 0,
      status: 'ACTIVE',
      legacyNoteThai: 'ท่านลุงสอนกลยุทธ์ให้หลานสาว',
    });

    Phase97GenerationalEngine.resolveDeathOnce(st);
    const xfer = engine.transferToSuccessor(heir.id);
    assert(xfer.success, `Transfer failed: ${xfer.error}`);

    const st2 = engine.getState();
    const deadMentorLink = st2.dynastyOverview!.mentorships!.find(
      (m) => m.mentorName === 'ดยุค โรแลนด์'
    );
    const livingMentorLink = st2.dynastyOverview!.mentorships!.find(
      (m) => m.mentorshipId === 'ment_uncle_heir'
    );
    assert(
      deadMentorLink?.status === 'MENTOR_DECEASED',
      `Deceased predecessor mentorship must be MENTOR_DECEASED, got ${deadMentorLink?.status}`
    );
    assert(
      livingMentorLink?.status === 'ACTIVE',
      'Living elder mentorship must remain ACTIVE after transfer'
    );

    const intBefore = st2.character.stats.int;
    const deadMonthsBefore = deadMentorLink!.monthsTrained;
    st2.tick += 1;
    st2.worldMonth = st2.tick;
    Phase97DKnowledgeEngine.processMonthlyMentorships(st2);

    assert(
      deadMentorLink!.monthsTrained === deadMonthsBefore,
      'Deceased mentor must NEVER keep training the player'
    );
    assert(
      livingMentorLink!.monthsTrained === 3 && st2.character.stats.int > intBefore,
      'Living elder mentor must actively train Gen 2 player each month'
    );
  }
);

// ============================================================================
// TEST D06: Dynasty Heirloom Single-Holder Guarantee (Zero Sibling Duplication)
// ============================================================================
runTest(
  'D06',
  'Consecrated heirloom passes strictly to ONE designated heir on death with zero duplication to non-inheriting siblings',
  () => {
    const engine = createAdultEngine('isekai', 97406, 'วีรบุรุษ คาเอล', 64);
    const st = engine.getState();
    const blade = makeTestBlade('item_kael_sword');
    st.character.equipment.push(blade);

    const childA = addFamilyNpc(st, {
      id: 'npc_child_a',
      name: 'เอเรน คาเอล',
      role: 'child',
      ageMonths: 34 * 12,
      parentIds: [st.character.characterId!],
      awakened: true,
    });
    const childB = addFamilyNpc(st, {
      id: 'npc_child_b',
      name: 'มิร่า คาเอล',
      role: 'child',
      ageMonths: 30 * 12,
      parentIds: [st.character.characterId!],
      awakened: true,
    });
    st.childrenIds = [childA.id, childB.id];

    const consRes = engine.consecrateHeirloom(
      blade.id,
      'ดาบศาสตราแห่งตระกูลคาเอล',
      'พิทักษ์เกียรติยศทุกรุ่น'
    );
    assert(consRes.success, `Consecration failed: ${consRes.message}`);
    const heirloomId = st.dynastyOverview!.heirlooms![0].heirloomId;

    // Designate Child A specifically
    const desRes = engine.designateHeirloomRecipient(heirloomId, childA.id);
    assert(desRes.success, `Designation failed: ${desRes.message}`);

    // Gen 1 dies -> heirloom transfers ONLY to Child A
    Phase97GenerationalEngine.resolveDeathOnce(st);
    const hAfterDeath = st.dynastyOverview!.heirlooms![0];
    assert(
      hAfterDeath.currentHolderId === childA.id,
      `Expected heirloom holder Child A (${childA.id}), got ${hAfterDeath.currentHolderId}`
    );
    assert(
      hAfterDeath.generationsPassed === 1 && hAfterDeath.lineagePowerBonus === 2,
      'Heirloom must increment generationsPassed=1 and lineagePowerBonus=+2'
    );

    // Transfer to Child B (who did NOT inherit the sword) -> Child B must NOT get a duplicate copy!
    const xferB = engine.transferToSuccessor(childB.id);
    assert(xferB.success, `Transfer to Child B failed: ${xferB.error}`);
    const stB = engine.getState();
    assert(
      !stB.character.equipment.some((e) => e.id === blade.id),
      'Non-inheriting sibling (Child B) must NOT receive a duplicate copy of Child A heirloom'
    );
    assert(
      stB.dynastyOverview!.heirlooms![0].currentHolderId === childA.id,
      'Heirloom holder must remain Child A'
    );
  }
);

// ============================================================================
// TEST D07: Heirloom Inheritance into Active Successor & Early Bestow (Zero Dup)
// ============================================================================
runTest(
  'D07',
  'Inheriting successor receives heirloom with lineage power bonus in equipment & early Bestow transfers cleanly without duplication',
  () => {
    const engine = createAdultEngine('isekai', 97407, 'ราเชล ซิลเวอร์', 60);
    const st = engine.getState();
    const blade = makeTestBlade('item_silver_lance');
    st.character.equipment.push(blade);

    const childA = addFamilyNpc(st, {
      id: 'npc_silver_gen2',
      name: 'เอเดน ซิลเวอร์',
      role: 'child',
      ageMonths: 32 * 12,
      parentIds: [st.character.characterId!],
      awakened: true,
    });
    const grandchild = addFamilyNpc(st, {
      id: 'npc_silver_gen3',
      name: 'โนอาห์ ซิลเวอร์',
      role: 'child',
      ageMonths: 14 * 12,
      parentIds: [childA.id],
      awakened: false,
    });
    st.childrenIds = [childA.id];

    assert(engine.consecrateHeirloom(blade.id, 'หอกเงินแห่งซิลเวอร์').success, 'Consecrate failed');
    const heirloomId = st.dynastyOverview!.heirlooms![0].heirloomId;
    assert(
      engine.designateHeirloomRecipient(heirloomId, childA.id).success,
      'Designate recipient failed'
    );

    Phase97GenerationalEngine.resolveDeathOnce(st);
    const xfer = engine.transferToSuccessor(childA.id);
    assert(xfer.success, `Transfer to Child A failed: ${xfer.error}`);

    const st2 = engine.getState();
    const h2 = st2.dynastyOverview!.heirlooms![0];
    assert(h2.currentHolderId === 'player', 'Heirloom holder must rebind to player for Child A');
    const eqMatches = st2.character.equipment.filter((e) => e.id === blade.id);
    assert(eqMatches.length === 1, `Expected exactly 1 heirloom item in equipment, got ${eqMatches.length}`);
    assert(
      eqMatches[0].powerBonus === 20,
      `Expected base 18 + lineage bonus 2 = 20 powerBonus, got ${eqMatches[0].powerBonus}`
    );

    // Bestow early to Gen 3 grandchild (age 14) -> removed from player's equipment, transferred with bonus +4
    const bestowRes = engine.bestowHeirloom(heirloomId, grandchild.id);
    assert(bestowRes.success, `Bestow heirloom failed: ${bestowRes.message}`);
    assert(
      !st2.character.equipment.some((e) => e.id === blade.id),
      'Bestowed heirloom must be removed from giver equipment (zero duplication)'
    );
    assert(
      h2.currentHolderId === grandchild.id &&
        h2.generationsPassed === 2 &&
        h2.lineagePowerBonus === 4 &&
        h2.itemSnapshot.powerBonus === 22,
      'Bestowed heirloom must advance generationsPassed=2, lineagePowerBonus=+4, powerBonus=22'
    );
  }
);

// ============================================================================
// TEST D08: Atomic Slot Save & Reload Persistence of All Phase 9.7D Records
// ============================================================================
runTest(
  'D08',
  'All Phase 9.7D records (Talents, Archive, Mentorships, Heirlooms) persist intact across atomic transfer save & reload',
  () => {
    const slotInit = Phase88SaveAndSettingsEngine.createNewLifeInSlot(
      1,
      'isekai',
      97408,
      'โซเรน ดราโกนิส',
      'male'
    );
    assert(slotInit.success && slotInit.record?.gameState && slotInit.commitToken, 'Slot init failed');

    const engine = new GameEngine();
    engine.loadState(slotInit.record!.gameState!);
    engine.completeIsekaiPrologue();
    const st = engine.getState();
    st.tick = 48 * 12;
    st.worldMonth = st.tick;
    st.character.ageMonths = 48 * 12;
    st.character.stats.money = 10000;
    st.character.stats.int = 80;
    st.character.awakened = true;

    const spouse = addFamilyNpc(st, {
      id: 'npc_sp_save',
      name: 'ออร่า ดราโกนิส',
      role: 'spouse',
      ageMonths: 45 * 12,
      awakened: true,
    });
    const born = Phase6LifeEngine.haveChildWithSpouse(st, new SeededRNG(974081), 'เดเมียน');
    assert(born.success && born.childNpc, 'Child birth failed');
    const child = born.childNpc!;
    child.ageMonths = 22 * 12;
    child.birthWorldMonth = st.tick - child.ageMonths;
    child.awakened = true;

    // Add Archive + Mentorship + Heirloom
    Phase87AwakeningAndSkillEngine.grantOrAdvanceSkill(st, 'p87_c_soc_07', 80, 'SKILL_BOOK_SCROLL');
    assert(engine.authorArchiveVolume({ sourceSkillId: 'p87_c_soc_07' }).success, 'Archive failed');
    assert(engine.startFamilyMentorship(child.id, 'STUDY').success, 'Mentorship failed');
    const blade = makeTestBlade('item_save_heirloom');
    st.character.equipment.push(blade);
    assert(engine.consecrateHeirloom(blade.id, 'ศาสตราแห่งดราโกนิส').success, 'Heirloom failed');
    assert(
      engine.designateHeirloomRecipient(st.dynastyOverview!.heirlooms![0].heirloomId, child.id).success,
      'Designate heirloom failed'
    );

    Phase97GenerationalEngine.resolveDeathOnce(st);
    const preTransfer = structuredClone(engine.getState());
    const xfer = engine.transferToSuccessor(child.id);
    assert(xfer.success, `Transfer failed: ${xfer.error}`);

    const commit = Phase88SaveAndSettingsEngine.commitSuccessorTransferToSlot(
      1,
      engine.getState(),
      slotInit.commitToken!,
      preTransfer
    );
    assert(commit.success, `Commit failed: ${commit.error}`);

    const loaded = Phase88SaveAndSettingsEngine.loadSlot(1);
    assert(loaded.success && loaded.record.gameState, 'Load slot failed');
    const dyn = loaded.record.gameState!.dynastyOverview!;
    assert(
      Boolean(dyn.talentProfilesByCharacterId?.[child.id]),
      'Talent profile must persist across reload'
    );
    assert(dyn.familyArchive!.length === 1, 'Family archive must persist across reload');
    assert(dyn.mentorships!.length === 1, 'Mentorship history must persist across reload');
    assert(
      dyn.heirlooms!.length === 1 &&
        dyn.heirlooms![0].currentHolderId === 'player' &&
        dyn.heirlooms![0].provenanceLog.length >= 2,
      'Heirloom & provenance log must persist across reload'
    );
    assert(
      loaded.record.gameState!.character.equipment.some((e) => e.id === blade.id),
      'Inherited heirloom item must persist in Gen 2 equipment after reload'
    );
  }
);

console.log('======================================================');
console.log(`PHASE 9.7D KNOWLEDGE TESTS SUMMARY: ${passed}/${passed + failed} PASSED, ${failed} FAILED`);
console.log('======================================================');
if (failed > 0) {
  process.exit(1);
}
