/**
 * PHASE 9.8E — END-TO-END MULTI-GENERATION POWER EVOLUTION, CUSTOM SKILLS,
 * TEACHING, MANUALS, POWER SCHOOLS, DATA HYGIENE & UI VIEW-MODEL QA SUITE
 *
 * Run with: npx tsx src/tests/phase98EFullSystemQATests.ts
 */

import { GameEngine } from '../engine/GameEngine';
import { Phase88SaveAndSettingsEngine } from '../engine/Phase88SaveAndSettingsEngine';
import { Phase97GenerationalEngine } from '../engine/Phase97GenerationalEngine';
import { Phase97BDynastyEngine } from '../engine/Phase97BDynastyEngine';
import { Phase97FSaveAndPerformanceEngine } from '../engine/Phase97FSaveAndPerformanceEngine';
import { Phase98APowerEvolutionEngine } from '../engine/Phase98APowerEvolutionEngine';
import { Phase98BCustomSkillEngine } from '../engine/Phase98BCustomSkillEngine';
import { Phase98CNpcPowerAndTeachingEngine } from '../engine/Phase98CNpcPowerAndTeachingEngine';
import {
  HUNTER_SCHOOL_TYPES,
  ISEKAI_SCHOOL_TYPES,
  POWER_SCHOOL_TYPE_LABELS_THAI,
  Phase98DLegacyAndSchoolEngine
} from '../engine/Phase98DLegacyAndSchoolEngine';
import { RelationshipEngine } from '../engine/RelationshipEngine';
import {
  POWER_EVOLUTION_CATALOG,
  POWER_MASTERY_TIERS,
  validatePowerEvolutionGraph
} from '../data/powerEvolutions';
import {
  CUSTOM_SKILL_EFFECT_HANDLERS,
  CUSTOM_SKILL_LIMITATIONS,
  SKILL_FUSION_RECIPES,
  validateCustomSkillCatalog
} from '../data/customSkillCatalog';
import { GameState, NPCEntity, WorldType } from '../types/game';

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

function addLivingChildNpc(
  state: GameState,
  _idHint: string,
  name: string,
  ageYears: number,
  awakened: boolean,
  powerId: string | null
): NPCEntity {
  const playerCharId = state.character.characterId || `char_founder_${state.seed}`;
  const childId = RelationshipEngine.allocateNextNpcId(state, 'npc_98e_heir');
  const child: NPCEntity = {
    id: childId,
    name,
    gender: 'female',
    ageMonths: ageYears * 12,
    maxLifespanMonths: 88 * 12,
    role: 'child',
    affection: 90,
    trust: 88,
    stats: { power: 45, int: 68, vit: 46, wealth: 1500, fame: 18, health: 98 },
    traits: ['ทายาทสายตรง'],
    personalityTraits: ['รอบคอบ'],
    careerId: state.character.world === 'isekai' ? 'adventurer' : 'hunter_rookie',
    careerName: state.character.world === 'isekai' ? 'นักผจญภัย' : 'ฮันเตอร์หน้าใหม่',
    careerHistory: ['นักผจญภัย'],
    rank: awakened ? 'D' : 'NONE',
    factionId: state.world.factions[0]?.id || 'fac_none',
    factionName: state.world.factions[0]?.name || 'อิสระ',
    goals: 'สืบทอดเจตนารมณ์และวิชาประจำตระกูล',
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
    hiddenPotential: 80,
    awakened,
    powerDefinitionId: awakened ? powerId || state.character.powerDefinitionId : undefined,
    powerMastery: awakened ? 42 : 0,
    powerControl: awakened ? 40 : 0,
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

function advanceMonthsCleanly(engine: GameEngine, months: number): void {
  for (let i = 0; i < months; i++) {
    const st = engine.getState();
    if (st.pendingEvent) {
      const choice = st.pendingEvent.choices[0];
      if (choice) {
        engine.selectEventChoice(choice.choice.id);
      }
      engine.continueAfterChoiceOutcome();
    }
    if (st.status !== 'PLAYING') break;
    engine.advanceOneMonth();
    const after = engine.getState();
    if (after.pendingEvent) {
      const choice = after.pendingEvent.choices[0];
      if (choice) {
        engine.selectEventChoice(choice.choice.id);
      }
      engine.continueAfterChoiceOutcome();
    }
  }
}

function upsertCharSkill(state: GameState, skillId: string, level: number): void {
  const existing = state.character.skills.find((s) => s.id === skillId);
  if (existing) {
    existing.level = Math.max(existing.level, level);
  } else {
    state.character.skills.push({ id: skillId, level, exp: 0, mastery: level * 15 });
  }
}

function prepareAwakenedAdult(
  engine: GameEngine,
  world: WorldType,
  money: number
): { primarySkillId: string; secondarySkillId: string; activePowerId: string } {
  const st = engine.getState();
  st.isekaiPrologueActive = false;
  st.tick = 26 * 12;
  st.worldMonth = st.tick;
  st.character.ageMonths = 26 * 12;
  st.character.birthWorldMonth = 0;
  st.character.awakened = true;
  st.character.awakeningEvaluated = true;
  st.character.blessingEvaluated = world === 'isekai';
  st.character.rank = 'C';
  st.character.stats.str = 72;
  st.character.stats.agi = 70;
  st.character.stats.vit = 74;
  st.character.stats.int = 82;
  st.character.stats.sense = 75;
  st.character.stats.mana = 84;
  st.character.stats.hp = 95;
  st.character.stats.stress = 12;
  st.character.stats.money = money;
  if (st.personalFinances) st.personalFinances.cash = money;

  let activePowerId: string;
  let primarySkillId: string;
  let secondarySkillId: string;

  if (world === 'isekai') {
    activePowerId = 'blessing_elemental';
    primarySkillId = 'skill_elemental_magic';
    secondarySkillId = 'skill_ancient_runes';
    st.character.blessingId = activePowerId;
    st.character.elementalAffinity = 'Fire';
    st.character.powerDefinitionId = activePowerId;
  } else {
    activePowerId = 'awk_azure_plasma';
    primarySkillId = 'skill_ether_control';
    secondarySkillId = 'skill_mage_spell_amplification';
    st.character.awakeningAbilityId = activePowerId;
    st.character.elementalAffinity = 'Fire';
    st.character.powerDefinitionId = activePowerId;
    st.world.firstGateOpened = true;
    if (st.worldMilestones) {
      st.worldMilestones.firstGateTriggered = true;
      st.worldMilestones.firstGateOpenedWorldMonth = 144;
    }
  }

  upsertCharSkill(st, primarySkillId, 5);
  upsertCharSkill(st, secondarySkillId, 4);

  Phase98APowerEvolutionEngine.ensurePhase98AState(st);
  Phase98BCustomSkillEngine.ensurePhase98BState(st);
  const evo = st.character.powerEvolutionState!;
  evo.powerMastery = 78;
  evo.powerControl = 76;
  evo.researchInsightPoints = 48;
  evo.lastSkillCreationWorldMonth = -999;
  evo.experienceLedger.trainingMonths = 48;
  evo.experienceLedger.missionCount = 18;
  evo.experienceLedger.researchMonths = 24;
  evo.experienceLedger.skillSuccessCount = 40;
  evo.experienceLedger.environmentalExposures = ['dungeon', 'volcanic_forge', 'arcane_tower'];

  engine.loadState(st);
  return { primarySkillId, secondarySkillId, activePowerId };
}

// =========================================================================
// E01: Full Isekai 3-Generation Pipeline (9.8A + 9.8B + 9.8C + 9.8D)
// =========================================================================
runTest(
  'E01',
  'Full Isekai 3-generation dynasty: breakthrough -> custom skill -> teach -> manual -> school -> Gen 2 & Gen 3 transfer with zero Rank S auto-promotion',
  () => {
    const engine = new GameEngine();
    const initial = engine.createNewLifeState('isekai', 98501, 'เรเวน ปฐมจอมเวท', 'male');
    engine.loadState(initial);
    const { primarySkillId, secondarySkillId, activePowerId } = prepareAwakenedAdult(
      engine,
      'isekai',
      18000
    );

    const st1 = engine.getState();
    const gen1RankBefore = st1.character.rank;

    // 1. Power Evolution Breakthrough (9.8A)
    const evos = engine.getAvailablePowerEvolutions();
    const eligibleEvo = evos.find((e) => e.eligibility.eligible);
    assert(Boolean(eligibleEvo), 'Gen 1 awakened master should have at least one eligible evolution');
    let breakthroughSucceeded = false;
    for (let attempt = 0; attempt < 12 && !breakthroughSucceeded; attempt++) {
      const cur = engine.getState();
      cur.character.powerEvolutionState!.lastBreakthroughAttemptWorldMonth = -999;
      cur.character.stats.hp = 95;
      cur.character.stats.stress = 10;
      cur.character.stats.money = 18000;
      if (cur.personalFinances) cur.personalFinances.cash = 18000;
      const bt = engine.attemptPowerBreakthrough(eligibleEvo!.definition.id);
      if (bt.outcome === 'SUCCESS') breakthroughSucceeded = true;
    }
    assert(breakthroughSucceeded, 'Gen 1 should succeed in power breakthrough within 12 attempts');
    assert(
      engine.getState().character.rank === gen1RankBefore,
      'Breakthrough must NEVER auto-promote Certified Rank'
    );

    // 2. Create Original Custom Skills (9.8B)
    let createdSkillId = '';
    for (let attempt = 0; attempt < 10 && !createdSkillId; attempt++) {
      const cur = engine.getState();
      cur.character.powerEvolutionState!.lastSkillCreationWorldMonth = -999;
      cur.character.stats.money = 18000;
      if (cur.personalFinances) cur.personalFinances.cash = 18000;
      const res = engine.createCustomSkill({
        nameTh: 'อัคคีประณีตแห่งตระกูลเรเวน',
        descriptionTh: 'ควบคุมความร้อนแบบเจาะจงจุดเพื่อทั้งต่อสู้และหลอมสร้าง',
        origin: 'ORIGINAL_CREATION',
        category: 'COMBAT',
        effectSelections: [{ effectType: 'BURST_STRIKE', rank: 2 }],
        limitationIds: ['lim_charge_windup'],
        sourceSkillIds: [primarySkillId]
      });
      if (res.outcome === 'SUCCESS' && res.customSkill) {
        createdSkillId = res.customSkill.id;
      }
    }
    assert(Boolean(createdSkillId), 'Gen 1 should create an original custom skill');

    let secondSkillId = '';
    for (let attempt = 0; attempt < 10 && !secondSkillId; attempt++) {
      const cur = engine.getState();
      cur.character.powerEvolutionState!.lastSkillCreationWorldMonth = -999;
      cur.character.stats.money = 18000;
      if (cur.personalFinances) cur.personalFinances.cash = 18000;
      const res = engine.createCustomSkill({
        nameTh: 'เกราะไออุ่นนิรันดร์',
        descriptionTh: 'ม่านความร้อนป้องกันภัยและลดการใช้พลังเวท',
        origin: 'ORIGINAL_CREATION',
        category: 'DEFENSE',
        effectSelections: [{ effectType: 'PROTECTIVE_BARRIER', rank: 2 }],
        limitationIds: ['lim_high_mana_cost'],
        sourceSkillIds: [secondarySkillId]
      });
      if (res.outcome === 'SUCCESS' && res.customSkill) {
        secondSkillId = res.customSkill.id;
      }
    }
    assert(Boolean(secondSkillId), 'Gen 1 should create a second custom skill for manual authoring');

    const equipRes = engine.setActiveCustomSkills([createdSkillId, secondSkillId]);
    assert(equipRes.success, 'Equipping 2 custom skills must succeed');

    // Practice & refine signature skill with real usage before refining & teaching
    const curForMastery = engine.getState();
    if (!curForMastery.character.powerEvolutionState!.customSkillMasteryById) {
      curForMastery.character.powerEvolutionState!.customSkillMasteryById = {};
    }
    curForMastery.character.powerEvolutionState!.customSkillMasteryById[createdSkillId] = 52;
    curForMastery.character.powerEvolutionState!.customSkillMasteryById[secondSkillId] = 50;
    if (curForMastery.customSkillsRegistry?.[createdSkillId]) {
      curForMastery.customSkillsRegistry[createdSkillId].usageCount = 3;
    }
    const refineRes = engine.refineCustomSkill(createdSkillId);
    assert(refineRes.success, `Refining signature skill failed: ${refineRes.messageThai}`);

    // 3. Teach first skill directly to awakened heir NPC (9.8C)
    const heirGen2Npc = addLivingChildNpc(
      engine.getState(),
      'npc_e01_gen2_heir',
      'อลิเซีย ทายาทรุ่นสอง',
      20,
      true,
      activePowerId
    );
    let taught = false;
    for (let attempt = 0; attempt < 10 && !taught; attempt++) {
      const cur = engine.getState();
      cur.worldMonth = (cur.worldMonth ?? cur.tick) + 6;
      cur.tick = cur.worldMonth;
      const teachRes = engine.teachCustomSkillToNpc(heirGen2Npc.id, createdSkillId);
      if (teachRes.outcome === 'SUCCESS') taught = true;
    }
    assert(taught, 'Gen 1 must successfully teach signature skill to awakened heir NPC');

    // 4. Author Family Technique Manual for second skill & Found Magic School (9.8D)
    const manualRes = engine.authorTechniqueManual({
      customSkillId: secondSkillId,
      customTitleTh: 'คัมภีร์เกราะไออุ่นตระกูลเรเวน',
      storageScope: 'FAMILY_ARCHIVE'
    });
    assert(manualRes.success && manualRes.manual, `Author manual failed: ${manualRes.messageThai}`);

    const schoolRes = engine.foundPowerSchool({
      nameTh: 'สำนักเวทอัคคีประณีต',
      mottoTh: 'ควบคุมเปลวไฟด้วยสติและวินัย',
      schoolType: 'MAGIC_SCHOOL',
      signatureSkillId: createdSkillId
    });
    assert(schoolRes.success && schoolRes.school, `Found school failed: ${schoolRes.messageThai}`);
    const schoolId = schoolRes.school!.id;

    const currRes = engine.addSkillToSchoolCurriculum(schoolId, secondSkillId);
    assert(currRes.success, 'Adding second skill to school curriculum should succeed');

    assert(
      engine.getState().character.rank === gen1RankBefore,
      'Phase 9.8 operations must NEVER auto-promote Certified Rank'
    );

    // 5. Generational Transfer: Gen 1 -> Gen 2
    const stBeforeTransfer = engine.getState();
    Phase97BDynastyEngine.syncDynastyRegistry(stBeforeTransfer);
    Phase97GenerationalEngine.resolveDeathOnce(stBeforeTransfer);
    const transfer1 = engine.transferToSuccessor(heirGen2Npc.id);
    assert(transfer1.success, `Gen 1->2 transfer failed: ${transfer1.error}`);
    const stGen2 = engine.getState();
    assert(stGen2.generationNumber === 2, 'Generation number should now be 2');

    // Gen 2 inherits the taught first custom skill automatically
    const gen2Evo = stGen2.character.powerEvolutionState!;
    assert(
      gen2Evo.customSkillIds.includes(createdSkillId),
      'Gen 2 must inherit custom skill learned as an NPC before transfer'
    );

    // Adult awakened Gen 2 heir who learned the signature skill automatically inherits Headmastership
    assert(
      engine.getState().powerSchoolsRegistry![schoolId].headmasterCharacterId ===
        engine.getState().character.characterId,
      'Adult awakened Gen 2 heir with signature skill must automatically succeed as headmaster'
    );

    // Gen 2 studies Family Technique Manual across months until learned
    let learnedFromManual = false;
    for (let m = 0; m < 10 && !learnedFromManual; m++) {
      const cur = engine.getState();
      cur.worldMonth = (cur.worldMonth ?? cur.tick) + 1;
      cur.tick = cur.worldMonth;
      cur.character.stats.int = 80;
      const study = engine.studyTechniqueManual(manualRes.manual!.id);
      if (study.learnedCustomSkillId === secondSkillId) {
        learnedFromManual = true;
      }
    }
    assert(learnedFromManual, 'Gen 2 must learn second skill by studying Gen 1 family manual');

    // 6. Generational Transfer: Gen 2 -> Gen 3
    const heirGen3Npc = addLivingChildNpc(
      engine.getState(),
      'npc_e01_gen3_heir',
      'คีแรน ทายาทรุ่นสาม',
      19,
      true,
      activePowerId
    );
    Phase97GenerationalEngine.resolveDeathOnce(engine.getState());
    const transfer2 = engine.transferToSuccessor(heirGen3Npc.id);
    assert(transfer2.success, `Gen 2->3 transfer failed: ${transfer2.error}`);
    assert(engine.getState().generationNumber === 3, 'Generation number should now be 3');

    const legacyOverview = engine.getPowerLegacyAndSchoolsOverview();
    assert(
      legacyOverview.worldSchools.some((s) => s.id === schoolId),
      'Gen 1 Magic School must still exist in Gen 3 overview'
    );
    assert(
      legacyOverview.accessibleManuals.some((m) => m.id === manualRes.manual!.id),
      'Gen 1 Family Technique Manual must still exist in Gen 3 overview'
    );

    const npcIds = engine.getState().npcs.map((n) => n.id);
    assert(
      new Set(npcIds).size === npcIds.length,
      'All NPC IDs must remain strictly unique across 3 generations'
    );
  }
);

// =========================================================================
// E02: Hunter Pre-Gate Guard & Multi-Gen First Gate Once-Only + Combat Dojo
// =========================================================================
runTest(
  'E02',
  'Hunter pre-gate strictly blocks power evolution/custom skills/schools, and Gen 2 never re-triggers First Gate while inheriting Combat Dojo',
  () => {
    const engine = new GameEngine();
    const initial = engine.createNewLifeState('hunter', 98502, 'คิม แทจุน', 'male');
    engine.loadState(initial);

    // Pre-Gate state (age 8, firstGateOpened = false)
    const pre = engine.getState();
    pre.tick = 8 * 12;
    pre.worldMonth = pre.tick;
    pre.character.ageMonths = 8 * 12;
    pre.world.firstGateOpened = false;
    pre.character.awakened = false;
    pre.character.powerDefinitionId = undefined;
    Phase98APowerEvolutionEngine.ensurePhase98AState(pre);
    Phase98BCustomSkillEngine.ensurePhase98BState(pre);

    const preEvos = engine.getAvailablePowerEvolutions();
    assert(
      preEvos.every((e) => !e.eligibility.eligible),
      'Pre-Gate Hunter must NOT be able to attempt any power breakthrough'
    );

    const preDraft = engine.validateCustomSkillDraft({
      nameTh: 'ดาบอีเธอร์ก่อนเกท',
      descriptionTh: 'ไม่ควรสร้างได้ก่อนเปิดเกท',
      origin: 'ORIGINAL_CREATION',
      category: 'COMBAT',
      effectSelections: [{ effectType: 'BURST_STRIKE', rank: 1 }],
      limitationIds: ['lim_charge_windup'],
      sourceSkillIds: ['skill_ether_control']
    });
    assert(!preDraft.valid, 'Pre-Gate Hunter must be blocked from creating custom skills');

    // Progress to post-gate awakened adult Hunter
    const { primarySkillId } = prepareAwakenedAdult(engine, 'hunter', 20000);
    const gateOpenedMonth = engine.getState().worldMilestones?.firstGateOpenedWorldMonth || 144;

    let hunterSkillId = '';
    for (let attempt = 0; attempt < 10 && !hunterSkillId; attempt++) {
      const cur = engine.getState();
      cur.character.powerEvolutionState!.lastSkillCreationWorldMonth = -999;
      const res = engine.createCustomSkill({
        nameTh: 'เพลงดาบตัดคลื่นอีเธอร์',
        descriptionTh: 'เร่งคมดาบอีเธอร์ฟันตัดสนามพลังในระยะประชิด',
        origin: 'ORIGINAL_CREATION',
        category: 'COMBAT',
        effectSelections: [{ effectType: 'BURST_STRIKE', rank: 2 }],
        limitationIds: ['lim_range_constraint'],
        sourceSkillIds: [primarySkillId]
      });
      if (res.outcome === 'SUCCESS' && res.customSkill) {
        hunterSkillId = res.customSkill.id;
      }
    }
    assert(Boolean(hunterSkillId), 'Post-gate awakened Hunter must be able to create custom skill');

    const dojoRes = engine.foundPowerSchool({
      nameTh: 'สำนักดาบอีเธอร์โซล',
      schoolType: 'COMBAT_DOJO',
      signatureSkillId: hunterSkillId
    });
    assert(
      dojoRes.success && dojoRes.school,
      `Found Hunter Combat Dojo failed: ${dojoRes.messageThai}`
    );

    // Transfer to a young Gen 2 child (age 10 -> cross age 12 cleanly!)
    const youngHeir = addLivingChildNpc(
      engine.getState(),
      'npc_e02_young_heir',
      'คิม มินซู',
      10,
      false,
      null
    );
    Phase97GenerationalEngine.resolveDeathOnce(engine.getState());
    const transfer = engine.transferToSuccessor(youngHeir.id);
    assert(transfer.success, `Hunter Gen 1->2 transfer failed: ${transfer.error}`);

    advanceMonthsCleanly(engine, 30);

    const post = engine.getState();
    assert(post.world.firstGateOpened === true, 'First Gate must remain open in Gen 2');
    assert(
      post.worldMilestones?.firstGateOpenedWorldMonth === gateOpenedMonth,
      'First Gate opened worldMonth must NEVER reset or re-trigger in Gen 2'
    );
    assert(
      Boolean(post.powerSchoolsRegistry?.[dojoRes.school!.id]),
      'Gen 1 Combat Dojo must persist into Gen 2 even while heir is a youth (regent/dormant)'
    );
  }
);

// =========================================================================
// E03: Phase 9.8 Catalog & Text Hygiene Audit
// =========================================================================
runTest(
  'E03',
  'Phase 9.8 catalogs have acyclic DAG, valid fusion recipes, zero Chinese chars, and zero raw placeholders',
  () => {
    const graphValidation = validatePowerEvolutionGraph();
    assert(
      graphValidation.valid,
      `Power evolution graph invalid: ${graphValidation.errors.join('; ')}`
    );

    const customCatalogValidation = validateCustomSkillCatalog();
    assert(
      customCatalogValidation.valid,
      `Custom skill catalog invalid: ${customCatalogValidation.errors.join('; ')}`
    );

    const chineseRegex = /[\u4e00-\u9fff]/;
    const rawPlaceholderRegex = /\{[a-zA-Z0-9_]+\}/;

    const allStrings: Array<{ src: string; text: string }> = [];

    for (const tier of POWER_MASTERY_TIERS) {
      allStrings.push({ src: `tier:${tier.code}:label`, text: tier.labelThai });
      allStrings.push({ src: `tier:${tier.code}:desc`, text: tier.descriptionThai });
    }
    for (const evo of POWER_EVOLUTION_CATALOG) {
      allStrings.push({ src: `evo:${evo.id}:name`, text: evo.nameTh });
      allStrings.push({ src: `evo:${evo.id}:desc`, text: evo.descriptionTh });
      for (const lim of evo.limitations) {
        allStrings.push({ src: `evo:${evo.id}:lim`, text: lim });
      }
    }
    for (const eff of Object.values(CUSTOM_SKILL_EFFECT_HANDLERS)) {
      allStrings.push({ src: `eff:${eff.effectType}:name`, text: eff.nameTh });
      allStrings.push({ src: `eff:${eff.effectType}:desc`, text: eff.descriptionTh });
    }
    for (const lim of Object.values(CUSTOM_SKILL_LIMITATIONS)) {
      allStrings.push({ src: `lim:${lim.id}:name`, text: lim.nameTh });
      allStrings.push({ src: `lim:${lim.id}:desc`, text: lim.descriptionTh });
    }
    for (const rec of SKILL_FUSION_RECIPES) {
      allStrings.push({ src: `fusion:${rec.id}:name`, text: rec.defaultNameTh });
      allStrings.push({ src: `fusion:${rec.id}:desc`, text: rec.descriptionTh });
    }
    for (const [k, v] of Object.entries(POWER_SCHOOL_TYPE_LABELS_THAI)) {
      allStrings.push({ src: `schoolType:${k}`, text: v });
    }

    assert(ISEKAI_SCHOOL_TYPES.size >= 4, 'Isekai must support >= 4 school types');
    assert(HUNTER_SCHOOL_TYPES.size >= 4, 'Hunter must support >= 4 school types');
    assert(
      POWER_EVOLUTION_CATALOG.some((e) => e.world === 'isekai') &&
        POWER_EVOLUTION_CATALOG.some((e) => e.world === 'hunter'),
      'Evolution catalog must cover both Isekai and Hunter worlds'
    );

    for (const item of allStrings) {
      assert(typeof item.text === 'string' && item.text.trim().length > 0, `Empty catalog string at ${item.src}`);
      assert(
        !chineseRegex.test(item.text),
        `Chinese character detected at ${item.src}: ${item.text}`
      );
      assert(
        !rawPlaceholderRegex.test(item.text),
        `Unresolved placeholder detected at ${item.src}: ${item.text}`
      );
    }
  }
);

// =========================================================================
// E04: 5-Generation Compacted Save / Slot / JSON Round-Trip & No Resurrection
// =========================================================================
runTest(
  'E04',
  '5-generation compacted Save/Reload preserves all Phase 9.8 data under 2 MB, passes integrity audit, and deleted slot stays deleted',
  () => {
    Phase88SaveAndSettingsEngine.resetAllGameData();
    const createRes = Phase88SaveAndSettingsEngine.createNewLifeInSlot(
      2,
      'isekai',
      98504,
      'ลูเซียน ปฐมรุ่น',
      'male'
    );
    assert(
      createRes.success && createRes.record?.gameState && createRes.commitToken,
      'Slot 2 creation failed'
    );

    const engine = new GameEngine();
    engine.loadState(createRes.record!.gameState!);
    const { primarySkillId, activePowerId } = prepareAwakenedAdult(engine, 'isekai', 25000);

    let sigSkillId = '';
    for (let a = 0; a < 10 && !sigSkillId; a++) {
      const st = engine.getState();
      st.character.powerEvolutionState!.lastSkillCreationWorldMonth = -999;
      const res = engine.createCustomSkill({
        nameTh: 'ข่ายเวทห้ารุ่นนิรันดร์',
        descriptionTh: 'ถักทอโครงสร้างเวทที่สืบทอดได้หลายชั่วอายุคน',
        origin: 'ORIGINAL_CREATION',
        category: 'SCHOLARSHIP',
        effectSelections: [{ effectType: 'MANA_EFFICIENCY', rank: 2 }],
        limitationIds: ['lim_high_mana_cost'],
        sourceSkillIds: [primarySkillId]
      });
      if (res.outcome === 'SUCCESS' && res.customSkill) sigSkillId = res.customSkill.id;
    }
    assert(Boolean(sigSkillId), 'Gen 1 signature skill creation failed');

    const man = engine.authorTechniqueManual({
      customSkillId: sigSkillId,
      storageScope: 'FAMILY_ARCHIVE'
    });
    const sch = engine.foundPowerSchool({
      nameTh: 'สำนักข่ายเวทลูเซียน',
      schoolType: 'MAGIC_SCHOOL',
      signatureSkillId: sigSkillId
    });
    assert(man.success && sch.success, 'Manual or School creation failed');

    for (let gen = 1; gen <= 4; gen++) {
      const st = engine.getState();
      Phase97BDynastyEngine.syncDynastyRegistry(st);
      const heir = addLivingChildNpc(
        st,
        `npc_e04_gen${gen + 1}_heir`,
        `ทายาทลูเซียน รุ่นที่${gen + 1}`,
        20,
        true,
        activePowerId
      );
      Phase97GenerationalEngine.resolveDeathOnce(st);
      const t = engine.transferToSuccessor(heir.id);
      assert(t.success, `Gen ${gen}->${gen + 1} transfer failed: ${t.error}`);
      advanceMonthsCleanly(engine, 6);
    }

    const gen5State = engine.getState();
    assert(gen5State.generationNumber === 5, `Expected Gen 5, got ${gen5State.generationNumber}`);

    Phase97FSaveAndPerformanceEngine.compactStateForPersistence(gen5State);
    const audit = Phase97FSaveAndPerformanceEngine.auditMultiGenerationIntegrity(gen5State);
    assert(audit.valid, `5-Gen integrity audit failed: ${audit.violations.join('; ')}`);

    const payloadBytes = Buffer.byteLength(JSON.stringify(gen5State), 'utf8');
    assert(
      payloadBytes < 2 * 1024 * 1024,
      `Compacted 5-gen save exceeded 2 MB: ${(payloadBytes / 1024).toFixed(1)} KB`
    );

    const saveRes = Phase88SaveAndSettingsEngine.saveToSlotWithResult(2, gen5State, {
      commitToken: createRes.commitToken
    });
    assert(saveRes.success, `Slot 2 save failed: ${saveRes.error}`);

    const loaded = Phase88SaveAndSettingsEngine.loadSlot(2);
    assert(loaded.success && loaded.record.gameState, 'Slot 2 reload failed');
    const reloadedState = loaded.record.gameState!;
    assert(reloadedState.generationNumber === 5, 'Reloaded state must still be Gen 5');
    assert(
      Boolean(reloadedState.customSkillsRegistry?.[sigSkillId]),
      'Gen 1 custom skill must survive 5 generations & compacted save/reload'
    );
    assert(
      Boolean(reloadedState.techniqueManualsRegistry?.[man.manual!.id]),
      'Gen 1 technique manual must survive 5 generations & compacted save/reload'
    );
    assert(
      Boolean(reloadedState.powerSchoolsRegistry?.[sch.school!.id]),
      'Gen 1 power school must survive 5 generations & compacted save/reload'
    );

    Phase88SaveAndSettingsEngine.deleteSlot(2);
    const afterDelete = Phase88SaveAndSettingsEngine.loadSlot(2);
    assert(!afterDelete.success, 'Deleted save slot must NOT resurrect on reload');
  }
);

// =========================================================================
// E05: UI View-Model Safety & Determinism Audit across All Life Stages
// =========================================================================
runTest(
  'E05',
  'All Phase 9.8 UI view-models run safely with zero exceptions/NaN across infant, pre-gate Hunter, master adult, and identical seeds are 100% deterministic',
  () => {
    const assertViewModelsSafe = (state: GameState, label: string) => {
      const profile = Phase98APowerEvolutionEngine.buildSeparatedPowerProfile(state);
      const evos = Phase98APowerEvolutionEngine.getAvailablePowerEvolutions(state);
      const customOv = Phase98BCustomSkillEngine.buildCustomSkillOverview(state);
      const fusions = Phase98BCustomSkillEngine.getAvailableSkillFusionRecipes(state);
      const worldOv = Phase98CNpcPowerAndTeachingEngine.buildWorldPowerEvolutionOverview(state);
      const legacyOv = Phase98DLegacyAndSchoolEngine.buildLegacyOverview(state);

      assert(!Number.isNaN(profile.combatRating.totalCombatPower), `${label}: combatRating is NaN`);
      assert(!Number.isNaN(profile.powerMastery.score), `${label}: powerMastery is NaN`);
      assert(typeof profile.certifiedRank.rank === 'string', `${label}: certifiedRank invalid`);
      assert(profile.certifiedRank.isSeparateFromRarity === true, `${label}: rank/rarity flag false`);
      assert(Array.isArray(evos), `${label}: evos not array`);
      assert(Array.isArray(customOv.ownedCustomSkills), `${label}: ownedCustomSkills not array`);
      assert(Array.isArray(fusions), `${label}: fusions not array`);
      assert(Array.isArray(worldOv.notableEvolvedNpcs), `${label}: notableEvolvedNpcs not array`);
      assert(Array.isArray(legacyOv.accessibleManuals), `${label}: accessibleManuals not array`);
      assert(Array.isArray(legacyOv.worldSchools), `${label}: worldSchools not array`);
    };

    const e1 = new GameEngine();
    const s1 = e1.createNewLifeState('isekai', 98505, 'ทารกต่างโลก', 'male');
    e1.loadState(s1);
    assertViewModelsSafe(e1.getState(), 'Isekai Infant');

    const e2 = new GameEngine();
    const s2 = e2.createNewLifeState('hunter', 98506, 'เด็กก่อนเกท', 'female');
    e2.loadState(s2);
    assertViewModelsSafe(e2.getState(), 'Hunter Pre-Gate');

    const runDeterministicSample = (seed: number) => {
      const eng = new GameEngine();
      const st = eng.createNewLifeState('isekai', seed, 'นักทดสอบเสถียรภาพ', 'male');
      eng.loadState(st);
      prepareAwakenedAdult(eng, 'isekai', 15000);
      const eligible = eng.getAvailablePowerEvolutions().find((e) => e.eligibility.eligible);
      assert(Boolean(eligible), 'Deterministic adult should have eligible evolution');
      const bt = eng.attemptPowerBreakthrough(eligible!.definition.id);
      const profile = eng.getSeparatedPowerProfile();
      assertViewModelsSafe(eng.getState(), 'Deterministic Adult');
      return {
        outcome: bt.outcome,
        combatRating: profile.combatRating.totalCombatPower,
        mastery: profile.powerMastery.score,
        unlockedCount: profile.unlockedEvolutionIds.length
      };
    };

    const runA = runDeterministicSample(98509);
    const runB = runDeterministicSample(98509);
    assert(
      JSON.stringify(runA) === JSON.stringify(runB),
      `Determinism violation: ${JSON.stringify(runA)} !== ${JSON.stringify(runB)}`
    );
  }
);

console.log('======================================================');
console.log(`Phase 9.8E Summary: ${passed}/${passed + failed} PASSED, ${failed} FAILED`);
console.log('======================================================');
if (failed > 0) {
  process.exit(1);
}
