import { GameEngine } from '../engine/GameEngine';
import { Phase97GenerationalEngine } from '../engine/Phase97GenerationalEngine';
import { Phase98APowerEvolutionEngine } from '../engine/Phase98APowerEvolutionEngine';
import { Phase98BCustomSkillEngine } from '../engine/Phase98BCustomSkillEngine';
import { RPGProgressionEngine } from '../engine/RPGProgressionEngine';
import {
  CUSTOM_SKILL_EFFECT_HANDLERS,
  CUSTOM_SKILL_LIMITATIONS,
  MAX_ACTIVE_CUSTOM_SKILLS,
  MAX_CUSTOM_SKILL_REFINEMENT_LEVEL,
  SKILL_FUSION_RECIPES,
  sanitizeAndValidateTechniqueName,
  validateCustomSkillCatalog
} from '../data/customSkillCatalog';
import { SeededRNG } from '../utils/rng';
import {
  CustomSkillCreationDraft,
  CustomSkillCreationOutcome,
  GameState
} from '../types/game';

function assert(condition: unknown, message: string): void {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

function makeReadyHunter(seed = 9821): GameEngine {
  const engine = new GameEngine();
  engine.createNewLifeState('hunter', seed);
  const st = engine.getState();
  st.world.firstGateOpened = true;
  st.storyFlags['firstGateOpened'] = true;
  st.character.ageMonths = 24 * 12;
  st.character.awakened = true;
  st.character.everAwakened = true;
  st.character.awakeningStage = 'AWAKENED';
  st.character.powerUsageStatus = 'ACTIVE';
  st.character.awakeningAbilityId = 'awk_azure_plasma';
  st.character.powerDefinitionId = 'awk_azure_plasma';
  st.character.powerAffinity = 'พลาสมา / ความร้อน';
  st.character.rank = 'C';
  st.character.rarity = 'Uncommon';
  st.character.stats.int = 48;
  st.character.stats.sense = 44;
  st.character.stats.mana = 58;
  st.character.stats.hp = 96;
  st.character.stats.stress = 12;
  st.character.stats.money = 40000;
  if (st.personalFinances) st.personalFinances.cash = 40000;
  st.character.skills = [
    {
      id: 'skill_ether_control',
      level: 4,
      exp: 0,
      mastery: 70,
      status: 'LEARNED',
      acquiredVia: 'MONTHLY_TRAINING'
    },
    {
      id: 'skill_assassin_vital_pierce',
      level: 3,
      exp: 0,
      mastery: 55,
      status: 'LEARNED',
      acquiredVia: 'MONTHLY_TRAINING'
    },
    {
      id: 'skill_core_engineering',
      level: 3,
      exp: 0,
      mastery: 52,
      status: 'LEARNED',
      acquiredVia: 'MONTHLY_TRAINING'
    }
  ];
  Phase98BCustomSkillEngine.ensurePhase98BState(st);
  const pState = st.character.powerEvolutionState!;
  pState.powerMastery = 65;
  pState.powerControl = 72;
  pState.experienceLedger.trainingMonths = 14;
  pState.experienceLedger.researchMonths = 6;
  pState.experienceLedger.skillSuccessCount = 8;
  return engine;
}

function makeReadyIsekai(seed = 9822): GameEngine {
  const engine = new GameEngine();
  engine.createNewLifeState('isekai', seed);
  const st = engine.getState();
  st.character.ageMonths = 22 * 12;
  st.character.awakened = true;
  st.character.everAwakened = true;
  st.character.awakeningStage = 'AWAKENED';
  st.character.powerUsageStatus = 'ACTIVE';
  st.character.blessingId = 'blessing_elemental';
  st.character.powerDefinitionId = 'blessing_elemental';
  st.character.rank = 'D';
  st.character.stats.int = 50;
  st.character.stats.mana = 56;
  st.character.stats.hp = 95;
  st.character.stats.stress = 10;
  st.character.stats.money = 25000;
  if (st.personalFinances) st.personalFinances.cash = 25000;
  st.character.skills = [
    {
      id: 'skill_elemental_magic',
      level: 4,
      exp: 0,
      mastery: 68,
      status: 'LEARNED',
      acquiredVia: 'MONTHLY_TRAINING'
    },
    {
      id: 'skill_ancient_runes',
      level: 3,
      exp: 0,
      mastery: 60,
      status: 'LEARNED',
      acquiredVia: 'MONTHLY_TRAINING'
    }
  ];
  Phase98BCustomSkillEngine.ensurePhase98BState(st);
  const pState = st.character.powerEvolutionState!;
  pState.powerMastery = 60;
  pState.powerControl = 68;
  pState.experienceLedger.trainingMonths = 12;
  pState.experienceLedger.researchMonths = 6;
  return engine;
}

const results: Array<{ name: string; passed: boolean; error?: string }> = [];

function runTest(name: string, fn: () => void): void {
  try {
    fn();
    results.push({ name, passed: true });
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    results.push({ name, passed: false, error: msg });
    console.error(`  [FAIL] ${name}: ${msg}`);
  }
}

console.log('\n=== PHASE 9.8B — CUSTOM SKILL CREATION, SKILL FUSION & BALANCING TESTS ===\n');

// ---------------------------------------------------------------------------
// TEST 1: Catalog Integrity
// ---------------------------------------------------------------------------
runTest('1. Custom skill handlers, limitations & 18 fusion recipes pass integrity and copy hygiene checks', () => {
  const check = validateCustomSkillCatalog();
  assert(check.valid, `Catalog invalid: ${check.errors.join('; ')}`);
  assert(Object.keys(CUSTOM_SKILL_EFFECT_HANDLERS).length === 10, 'Expected 10 whitelisted handlers');
  assert(Object.keys(CUSTOM_SKILL_LIMITATIONS).length === 7, 'Expected 7 structured limitations');
  assert(SKILL_FUSION_RECIPES.length === 18, `Expected 18 fusion recipes, got ${SKILL_FUSION_RECIPES.length}`);
});

// ---------------------------------------------------------------------------
// TEST 2: Technique Naming Sanitizer & Security Guards
// ---------------------------------------------------------------------------
runTest('2. Technique naming rejects empty, XSS/script characters, placeholders & Chinese characters', () => {
  assert(!sanitizeAndValidateTechniqueName('').valid, 'Empty name must fail');
  assert(!sanitizeAndValidateTechniqueName('ก').valid, '1-char name must fail');
  assert(!sanitizeAndValidateTechniqueName('ก'.repeat(55)).valid, '>48-char name must fail');
  assert(!sanitizeAndValidateTechniqueName('<script>alert(1)</script>').valid, 'HTML tags must fail');
  assert(!sanitizeAndValidateTechniqueName('วิชา {{test}}').valid, 'Template braces must fail');
  assert(!sanitizeAndValidateTechniqueName('TODO วิชาทดสอบ').valid, 'TODO placeholder must fail');
  assert(!sanitizeAndValidateTechniqueName('火焰斬').valid, 'Chinese characters must fail');

  const ok = sanitizeAndValidateTechniqueName('  เพลิงครามผ่ามิติ   รุ่นที่ 1  ');
  assert(ok.valid && ok.sanitized === 'เพลิงครามผ่ามิติ รุ่นที่ 1', 'Clean Thai name should sanitize spaces and pass');
});

// ---------------------------------------------------------------------------
// TEST 3: Structured Balancing, Budget Cap, Mandatory Limitations & Real Skill Gate
// ---------------------------------------------------------------------------
runTest('3. Balance budget enforces real learned skills, point caps, and mandatory trade-off limitations', () => {
  const engine = makeReadyHunter(9823);

  // Unlearned skill rejected
  const unlearnedDraft: CustomSkillCreationDraft = {
    nameTh: 'วิชาปลอมจากสกิลไม่เคยเรียน',
    origin: 'ORIGINAL_CREATION',
    category: 'COMBAT',
    sourceSkillIds: ['skill_mage_cataclysm_convergence'],
    effectSelections: [{ effectType: 'BURST_STRIKE', rank: 2 }],
    limitationIds: []
  };
  const vUnlearned = engine.validateCustomSkillDraft(unlearnedDraft);
  assert(!vUnlearned.valid, 'Draft using unlearned skill must be rejected');

  // High-output (>= 8 pts) without limitations MUST be rejected
  const noLimDraft: CustomSkillCreationDraft = {
    nameTh: 'เปลวพลาสมาไร้ข้อจำกัด',
    origin: 'ORIGINAL_CREATION',
    category: 'COMBAT',
    sourceSkillIds: ['skill_ether_control'],
    effectSelections: [
      { effectType: 'BURST_STRIKE', rank: 2 }, // 6 pts
      { effectType: 'PRECISION_PIERCE', rank: 1 } // 3 pts -> total 9 pts
    ],
    limitationIds: []
  };
  const vNoLim = engine.validateCustomSkillDraft(noLimDraft);
  assert(
    !vNoLim.valid && vNoLim.balanceBudget.requiresLimitation,
    'High-output technique (>=8 pts) without limitation must be rejected'
  );

  // Adding genuine trade-off limitations satisfies balance & makes draft valid
  const balancedDraft: CustomSkillCreationDraft = {
    ...noLimDraft,
    limitationIds: ['lim_high_mana_cost', 'lim_charge_windup']
  };
  const vBalanced = engine.validateCustomSkillDraft(balancedDraft);
  assert(
    vBalanced.valid,
    `Balanced draft with limitations should be valid, got errors: ${vBalanced.errorsThai.join(' | ')}`
  );

  // Trying to exceed total budget even with limitations must still fail
  const overBudgetDraft: CustomSkillCreationDraft = {
    nameTh: 'วิชาโกงเกินงบ',
    origin: 'ORIGINAL_CREATION',
    category: 'COMBAT',
    sourceSkillIds: ['skill_ether_control'],
    effectSelections: [
      { effectType: 'BURST_STRIKE', rank: 4 }, // 12
      { effectType: 'PRECISION_PIERCE', rank: 4 }, // 12 -> 24 pts (way over max ~18)
      { effectType: 'MANA_EFFICIENCY', rank: 4 } // 8 -> 32 pts
    ],
    limitationIds: ['lim_high_mana_cost', 'lim_charge_windup', 'lim_physical_strain']
  };
  const vOver = engine.validateCustomSkillDraft(overBudgetDraft);
  assert(!vOver.valid && vOver.balanceBudget.remainingPoints < 0, 'Over-budget technique must be rejected');
});

// ---------------------------------------------------------------------------
// TEST 4: 4 Creation Outcomes, Cooldown Anti-Spam, Combat Integration & Rank Protection
// ---------------------------------------------------------------------------
runTest('4. Custom skill creation produces 4 authentic outcomes, enforces cooldown, adds bounded combat bonus, and never alters Certified Rank', () => {
  const draft: CustomSkillCreationDraft = {
    nameTh: 'เข็มพลาสมาบีบอัด',
    origin: 'ORIGINAL_CREATION',
    category: 'COMBAT',
    sourceSkillIds: ['skill_ether_control'],
    effectSelections: [
      { effectType: 'PRECISION_PIERCE', rank: 2 },
      { effectType: 'MANA_EFFICIENCY', rank: 1 }
    ],
    limitationIds: ['lim_range_constraint']
  };

  const healthyOutcomes = new Set<CustomSkillCreationOutcome>();
  let sawSuccessCombatGain = false;

  for (let seed = 1; seed <= 120; seed++) {
    const eng = makeReadyHunter(9824);
    const st = eng.getState();
    const powerBefore = RPGProgressionEngine.calculateBaseCombatPower(st.character);
    const rankBefore = st.character.rank;

    const res = Phase98BCustomSkillEngine.attemptCreateCustomSkill(
      st,
      draft,
      new SeededRNG(seed * 6151)
    );
    assert(res.attempted && res.outcome, 'Valid draft must execute');
    assert(
      res.certifiedRankUnchanged === true && st.character.rank === rankBefore,
      'Custom skill creation must NEVER auto-promote Certified Rank'
    );
    healthyOutcomes.add(res.outcome!);
    assert(res.outcome !== 'BACKLASH', 'Healthy low-stress high-control character should not suffer BACKLASH');

    if (res.outcome === 'PARTIAL_INSIGHT') {
      assert(res.insightBonusGained > 0, 'PARTIAL_INSIGHT must grant researchInsightPoints');
      assert((st.character.powerEvolutionState?.researchInsightPoints || 0) >= 10, 'Insight points must persist');
    }
    if (res.outcome === 'SUCCESS' && !sawSuccessCombatGain) {
      const powerAfter = RPGProgressionEngine.calculateBaseCombatPower(st.character);
      assert(
        powerAfter > powerBefore,
        `Active custom combat skill should increase base combat power (${powerBefore} -> ${powerAfter})`
      );
      sawSuccessCombatGain = true;
    }
  }
  assert(healthyOutcomes.has('SUCCESS'), 'Must observe SUCCESS');
  assert(healthyOutcomes.has('PARTIAL_INSIGHT'), 'Must observe PARTIAL_INSIGHT');
  assert(healthyOutcomes.has('FAILED'), 'Must observe safe FAILED');
  assert(sawSuccessCombatGain, 'Must observe combat bonus after creating active combat technique');

  // High-risk stressed/injured character can suffer BACKLASH
  let sawBacklash = false;
  for (let seed = 1; seed <= 120; seed++) {
    const eng = makeReadyHunter(9825);
    const st = eng.getState();
    st.character.stats.hp = 45;
    st.character.stats.stress = 80;
    st.character.powerEvolutionState!.powerControl = 28;
    const res = Phase98BCustomSkillEngine.attemptCreateCustomSkill(
      st,
      draft,
      new SeededRNG(seed * 4099)
    );
    if (res.outcome === 'BACKLASH') {
      sawBacklash = true;
      assert((st.character.activeInjuries || []).length > 0, 'BACKLASH should add minor strain injury');
      break;
    }
  }
  assert(sawBacklash, 'High-risk stressed/injured character should be able to suffer BACKLASH');

  // Anti-spam cooldown in same month
  const cdEng = makeReadyHunter(9826);
  const first = cdEng.createCustomSkill(draft);
  assert(first.attempted, 'First attempt should run');
  const second = cdEng.createCustomSkill({ ...draft, nameTh: 'วิชาอีกอันในเดือนเดียวกัน' });
  assert(!second.attempted, 'Immediate repeat attempt in same month must be blocked by cooldown');
});

// ---------------------------------------------------------------------------
// TEST 5: Skill Fusion Recipes (Hunter & Isekai) + Max Active Slots Cap (3)
// ---------------------------------------------------------------------------
runTest('5. Skill Fusion works for Hunter & Isekai, blocks duplicate fusion, and enforces max 3 active custom skills', () => {
  // Hunter fusion
  const hEng = makeReadyHunter(9827);
  const hFusions = hEng.getAvailableSkillFusions();
  const needleView = hFusions.find((f) => f.recipe.id === 'fusion_h_ether_vital_needle');
  assert(Boolean(needleView?.eligible), `Expected fusion_h_ether_vital_needle eligible: ${needleView?.missingReasonsThai.join(' | ')}`);

  const hDraft: CustomSkillCreationDraft = {
    nameTh: 'ปลายเข็มอีเธอร์ทะลวงจุด',
    origin: 'SKILL_FUSION',
    category: 'COMBAT',
    sourceSkillIds: ['skill_ether_control', 'skill_assassin_vital_pierce'],
    effectSelections: needleView!.recipe.synergyEffects,
    limitationIds: needleView!.recipe.mandatoryLimitations,
    fusionRecipeId: needleView!.recipe.id
  };

  let fusedOk = false;
  for (let s = 1; s <= 40; s++) {
    const clone = structuredClone(hEng.getState());
    const r = Phase98BCustomSkillEngine.attemptCreateCustomSkill(clone, hDraft, new SeededRNG(s * 17));
    if (r.outcome === 'SUCCESS') {
      Object.assign(hEng.getState(), clone);
      fusedOk = true;
      break;
    }
  }
  assert(fusedOk, 'Hunter skill fusion should succeed');

  // Advance cooldown and verify duplicate fusion recipe is permanently blocked
  hEng.getState().worldMonth = (hEng.getState().worldMonth ?? 0) + 6;
  const dupFusionCheck = hEng.validateCustomSkillDraft({
    ...hDraft,
    nameTh: 'ปลายเข็มอีเธอร์รุ่นซ้ำ'
  });
  assert(!dupFusionCheck.valid, 'Creating the same fusion recipe twice must be rejected');

  // Isekai fusion
  const iEng = makeReadyIsekai(9828);
  const iFusions = iEng.getAvailableSkillFusions();
  const runicView = iFusions.find((f) => f.recipe.id === 'fusion_i_runic_elemental_matrix');
  assert(Boolean(runicView?.eligible), `Expected fusion_i_runic_elemental_matrix eligible: ${runicView?.missingReasonsThai.join(' | ')}`);

  // Create 3 more original skills on Hunter so character owns 4 total, then test MAX_ACTIVE_CUSTOM_SKILLS = 3
  const hState = hEng.getState();
  for (let idx = 1; idx <= 3; idx++) {
    hState.worldMonth = (hState.worldMonth ?? 0) + 5;
    const origDraft: CustomSkillCreationDraft = {
      nameTh: `กระบวนท่าเฉพาะตัวที่ ${idx}`,
      origin: 'ORIGINAL_CREATION',
      category: 'COMBAT',
      sourceSkillIds: ['skill_ether_control'],
      effectSelections: [{ effectType: 'BURST_STRIKE', rank: 2 }],
      limitationIds: ['lim_physical_strain']
    };
    for (let s = 1; s <= 40; s++) {
      const clone = structuredClone(hState);
      const r = Phase98BCustomSkillEngine.attemptCreateCustomSkill(clone, origDraft, new SeededRNG(s * 31 + idx));
      if (r.outcome === 'SUCCESS') {
        Object.assign(hState, clone);
        break;
      }
    }
  }
  const ownedIds = hState.character.powerEvolutionState!.customSkillIds;
  assert(ownedIds.length === 4, `Expected 4 owned custom skills, got ${ownedIds.length}`);
  assert(
    hState.character.powerEvolutionState!.activeCustomSkillIds!.length === MAX_ACTIVE_CUSTOM_SKILLS,
    `Auto-equip must cap at ${MAX_ACTIVE_CUSTOM_SKILLS} active custom skills`
  );

  // Attempting to equip all 4 at once must fail
  const overEquip = hEng.setActiveCustomSkills(ownedIds);
  assert(!overEquip.success, 'Equipping more than 3 active custom skills must be rejected');

  // Aggregate combat bonus must never exceed hard cap 14
  const overview = hEng.getCustomSkillOverview();
  assert(
    overview.activeEffectsSummary.combatBonus <= 14,
    `Active custom skill combatBonus (${overview.activeEffectsSummary.combatBonus}) must stay <= 14`
  );
});

// ---------------------------------------------------------------------------
// TEST 6: Usage, Bounded Refinement (0..3), Creator-Only Renaming & Generational Persistence + Isolation
// ---------------------------------------------------------------------------
runTest('6. Refinement caps at level 3, only creator can rename, and generational transfer preserves world registry while isolating successor', () => {
  const engine = makeReadyHunter(9829);
  const st = engine.getState();
  const gen1Id = st.character.characterId || 'char_gen1_98b';
  st.character.characterId = gen1Id;

  const draft: CustomSkillCreationDraft = {
    nameTh: 'เพลิงอัดเมฆา',
    origin: 'ORIGINAL_CREATION',
    category: 'COMBAT',
    sourceSkillIds: ['skill_ether_control'],
    effectSelections: [{ effectType: 'PRECISION_PIERCE', rank: 2 }],
    limitationIds: ['lim_range_constraint']
  };
  let createdId = '';
  for (let s = 1; s <= 40; s++) {
    const clone = structuredClone(st);
    const r = Phase98BCustomSkillEngine.attemptCreateCustomSkill(clone, draft, new SeededRNG(s * 29));
    if (r.outcome === 'SUCCESS' && r.customSkill) {
      Object.assign(st, clone);
      createdId = r.customSkill.id;
      break;
    }
  }
  assert(Boolean(createdId), 'Must create custom skill');

  // Creator can rename
  const renameOk = engine.renameCustomSkill(createdId, 'เพลิงอัดเมฆา ปรับปรุง');
  assert(renameOk.success && st.customSkillsRegistry![createdId]!.nameTh === 'เพลิงอัดเมฆา ปรับปรุง', 'Creator must be able to rename');

  // Cannot refine before earning real usage & personal mastery
  const earlyRefine = engine.refineCustomSkill(createdId);
  assert(!earlyRefine.success, 'Refinement without usage/mastery must be rejected');

  // Build real usage & mastery, refine cleanly up to MAX_CUSTOM_SKILL_REFINEMENT_LEVEL (3)
  for (let u = 0; u < 24; u++) {
    Phase98BCustomSkillEngine.recordCustomSkillUsage(st, createdId, true);
  }
  for (let target = 1; target <= MAX_CUSTOM_SKILL_REFINEMENT_LEVEL; target++) {
    let refined = false;
    for (let s = 1; s <= 40; s++) {
      const clone = structuredClone(st);
      const res = Phase98BCustomSkillEngine.refineCustomSkill(clone, createdId, new SeededRNG(s * 13 + target));
      if (res.success) {
        Object.assign(st, clone);
        refined = true;
        break;
      }
    }
    assert(refined, `Expected refinement to level ${target} to succeed`);
  }
  assert(
    st.customSkillsRegistry![createdId]!.refinementLevel === MAX_CUSTOM_SKILL_REFINEMENT_LEVEL,
    'Refinement level should reach 3'
  );
  // Attempting level 4 must be rejected
  const overRefine = engine.refineCustomSkill(createdId);
  assert(!overRefine.success, 'Refinement above max level 3 must be rejected');

  // Generational transfer: add living child, die, transfer to Gen 2
  const childId = 'npc_child_98b_test';
  st.npcs.push({
    id: childId,
    name: 'นรินทร์ วัฒนากูล',
    gender: 'male',
    role: 'child',
    ageMonths: 20 * 12,
    maxLifespanMonths: 960,
    birthWorldMonth: (st.worldMonth ?? 0) - 20 * 12,
    alive: true,
    affection: 88,
    trust: 84,
    respect: 80,
    knownToPlayer: true,
    tier: 1,
    stats: { power: 30, int: 42, vit: 35, wealth: 40, fame: 18, health: 92, sense: 36 },
    traits: ['รอบคอบ'],
    careerId: 'student',
    careerName: 'นักศึกษา',
    careerHistory: ['นักศึกษา'],
    lifeHistory: [],
    factionId: 'faction_neutral',
    factionName: 'สมาคมฮันเตอร์',
    goals: 'ศึกษาศาสตร์พลังของตระกูล',
    memory: [],
    inParty: false,
    parentIds: [gen1Id],
    childrenIds: [],
    siblingIds: [],
    personalityTraits: ['รอบคอบ'],
    relationshipTags: ['Family'],
    relationshipMemories: [],
    location: st.world.primaryCityName,
    awakened: true,
    powerDefinitionId: 'awk_azure_plasma',
    rank: 'NONE',
    rarity: 'Common',
    hiddenPotential: 70,
    mana: 36
  });
  st.childrenIds = [childId];
  st.character.deathCause = 'เสียชีวิตตามวัย';
  st.character.deathTick = st.tick;
  Phase97GenerationalEngine.resolveDeathOnce(st);
  const transfer = engine.transferToSuccessor(childId);
  assert(transfer.success, `Transfer failed: ${transfer.error}`);

  const gen2 = engine.getState();
  // World registry STILL remembers Gen 1's technique!
  assert(
    Boolean(gen2.customSkillsRegistry?.[createdId]),
    'World customSkillsRegistry must preserve ancestor techniques across generations'
  );
  // Gen 2 does NOT automatically own or equip Gen 1's personal custom skills!
  assert(
    gen2.character.powerEvolutionState!.customSkillIds.length === 0 &&
      (gen2.character.powerEvolutionState!.activeCustomSkillIds || []).length === 0,
    'Gen 2 must NOT auto-inherit Gen 1 personal custom skills without learning them'
  );
  // Gen 2 cannot rename Gen 1's original technique!
  const gen2Rename = engine.renameCustomSkill(createdId, 'ชื่อใหม่โดยลูกหลาน');
  assert(!gen2Rename.success, 'Non-creator successor must NOT be allowed to rename ancestor technique');
});

// ---------------------------------------------------------------------------
// TEST 7: Determinism, Save/Reload Persistence & Anti-Tamper Rehydration
// ---------------------------------------------------------------------------
runTest('7. Deterministic creation replay, save/reload round-trip & tamper-safe cached bonus rehydration', () => {
  const draft: CustomSkillCreationDraft = {
    nameTh: 'คมอีเธอร์เที่ยงตรง',
    origin: 'ORIGINAL_CREATION',
    category: 'COMBAT',
    sourceSkillIds: ['skill_ether_control'],
    effectSelections: [{ effectType: 'PRECISION_PIERCE', rank: 2 }],
    limitationIds: ['lim_range_constraint']
  };

  const e1 = makeReadyHunter(9830);
  const e2 = makeReadyHunter(9830);
  const r1 = e1.createCustomSkill(draft);
  const r2 = e2.createCustomSkill(draft);
  assert(
    r1.outcome === r2.outcome && r1.customSkill?.id === r2.customSkill?.id,
    'Same seed + same draft must produce deterministic creation result'
  );

  // Tamper cachedActiveCustomSkillEffects in serialized payload -> migrateSaveData must recompute honestly!
  const tampered = JSON.parse(JSON.stringify(e1.getState())) as GameState;
  tampered.character.powerEvolutionState!.cachedActiveCustomSkillEffects = {
    combatBonus: 9999,
    defenseBonus: 9999,
    healingBonus: 0,
    detectionBonus: 0,
    controlBonus: 0,
    manaEfficiencyPct: 0,
    craftingEconomyBonusPct: 0,
    researchSpeedBonusPct: 0,
    teachingBonusPct: 0,
    activeSkillCount: 99,
    activeLimitations: []
  };
  const migrated = GameEngine.migrateSaveData(tampered);
  const recomputedBonus =
    migrated.character.powerEvolutionState!.cachedActiveCustomSkillEffects?.combatBonus || 0;
  assert(
    recomputedBonus <= 14,
    `Tampered cachedActiveCustomSkillEffects must be overwritten to honest bounded value <= 14 (got ${recomputedBonus})`
  );
});

const passed = results.filter((r) => r.passed).length;
const failed = results.filter((r) => !r.passed).length;
console.log(`\nPhase 9.8B Summary: ${passed}/${results.length} PASSED, ${failed} FAILED\n`);
if (failed > 0) {
  process.exit(1);
}
