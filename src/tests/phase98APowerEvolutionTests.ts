import { GameEngine } from '../engine/GameEngine';
import { Phase97GenerationalEngine } from '../engine/Phase97GenerationalEngine';
import { Phase98APowerEvolutionEngine } from '../engine/Phase98APowerEvolutionEngine';
import { RPGProgressionEngine } from '../engine/RPGProgressionEngine';
import {
  POWER_EVOLUTION_CATALOG,
  POWER_MASTERY_TIERS,
  calculateEvolutionEffectsSummary,
  getPowerMasteryTierInfo,
  validatePowerEvolutionGraph
} from '../data/powerEvolutions';
import { POWER_DEFINITIONS_CATALOG } from '../data/rpgCatalog';
import { SeededRNG } from '../utils/rng';
import { BreakthroughOutcomeCode, GameState } from '../types/game';

function assert(condition: unknown, message: string): void {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

function makeHunterThermalCharacter(seed = 9801): GameEngine {
  const engine = new GameEngine();
  engine.createNewLifeState('hunter', seed);
  const st = engine.getState();
  st.world.firstGateOpened = true;
  st.storyFlags['firstGateOpened'] = true;
  st.character.ageMonths = 22 * 12;
  st.character.awakened = true;
  st.character.everAwakened = true;
  st.character.awakeningStage = 'AWAKENED';
  st.character.powerUsageStatus = 'ACTIVE';
  st.character.awakeningAbilityId = 'awk_azure_plasma';
  st.character.powerDefinitionId = 'awk_azure_plasma';
  st.character.powerAffinity = 'พลาสมา / ความร้อน';
  st.character.blessingOrPowerName = 'เพลิงพลาสมาสีคราม';
  st.character.rarity = 'Common';
  st.character.rank = 'D';
  st.character.stats.str = 30;
  st.character.stats.agi = 30;
  st.character.stats.vit = 38;
  st.character.stats.int = 45;
  st.character.stats.sense = 42;
  st.character.stats.mana = 55;
  st.character.stats.hp = 95;
  st.character.stats.stress = 15;
  st.character.stats.money = 25000;
  if (st.personalFinances) {
    st.personalFinances.cash = 25000;
  }
  st.character.skills = [
    {
      id: 'skill_ether_control',
      level: 4,
      exp: 0,
      mastery: 65,
      status: 'LEARNED',
      acquiredVia: 'MONTHLY_TRAINING'
    }
  ];
  Phase98APowerEvolutionEngine.ensurePhase98AState(st);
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

console.log('\n=== PHASE 9.8A — POWER ARCHITECTURE, MULTI-BRANCH EVOLUTION & BREAKTHROUGH TESTS ===\n');

// ---------------------------------------------------------------------------
// TEST 1: DAG Acyclicity, Full Power Coverage, Mastery Tiers & Copy Hygiene
// ---------------------------------------------------------------------------
runTest('1. Power Evolution Graph is strictly acyclic (DAG), clean Thai copy, and covers all 32 powers', () => {
  const validation = validatePowerEvolutionGraph();
  assert(validation.valid, `Evolution DAG invalid: ${validation.errors.join('; ')}`);
  assert(
    POWER_EVOLUTION_CATALOG.length >= 24,
    `Expected >= 24 multi-branch evolution nodes, got ${POWER_EVOLUTION_CATALOG.length}`
  );

  // Every single one of the 32 powers in POWER_DEFINITIONS_CATALOG must map to >= 1 evolution
  const uncoveredPowers: string[] = [];
  for (const pDef of POWER_DEFINITIONS_CATALOG) {
    const matching = POWER_EVOLUTION_CATALOG.filter((e) =>
      e.parentPowerIds.includes(pDef.powerId)
    );
    if (matching.length === 0) {
      uncoveredPowers.push(pDef.powerId);
    }
  }
  assert(
    uncoveredPowers.length === 0,
    `Uncovered base powers in evolution catalog: ${uncoveredPowers.join(', ')}`
  );

  // Verify exact 6 Thai Mastery Tiers (0-19, 20-39, 40-59, 60-79, 80-94, 95-100)
  assert(POWER_MASTERY_TIERS.length === 6, 'Expected 6 mastery tiers');
  assert(getPowerMasteryTierInfo(0).labelThai === 'เริ่มเรียนรู้', '0 should be เริ่มเรียนรู้');
  assert(getPowerMasteryTierInfo(25).labelThai === 'พื้นฐาน', '25 should be พื้นฐาน');
  assert(getPowerMasteryTierInfo(50).labelThai === 'ชำนาญ', '50 should be ชำนาญ');
  assert(getPowerMasteryTierInfo(70).labelThai === 'เชี่ยวชาญ', '70 should be เชี่ยวชาญ');
  assert(getPowerMasteryTierInfo(88).labelThai === 'ระดับปรมาจารย์', '88 should be ระดับปรมาจารย์');
  assert(
    getPowerMasteryTierInfo(98).labelThai === 'เข้าใจแก่นแท้ของวิชา',
    '98 should be เข้าใจแก่นแท้ของวิชา'
  );
});

// ---------------------------------------------------------------------------
// TEST 2: 10-Pillar Power Separation (Certified Rank != Power Rarity)
// ---------------------------------------------------------------------------
runTest('2. 10-pillar Power Architecture separates Certified Rank from Power Rarity & lets high-mastery Common beat untrained Legendary', () => {
  const commonEngine = makeHunterThermalCharacter(9802);
  const commonState = commonEngine.getState();
  commonState.character.rarity = 'Common';
  commonState.character.rank = 'E';
  const commonPState = Phase98APowerEvolutionEngine.ensurePhase98AState(commonState);
  commonPState.powerMastery = 92;
  commonPState.powerControl = 88;
  commonPState.unlockedEvolutionIds = ['evo_h_thermal_precision', 'evo_h_thermal_micro_calorimetry'];
  commonPState.activeEvolutionBranchIds = [...commonPState.unlockedEvolutionIds];

  const legEngine = makeHunterThermalCharacter(9802);
  const legState = legEngine.getState();
  legState.character.rarity = 'Legendary';
  legState.character.rank = 'E';
  const legPState = Phase98APowerEvolutionEngine.ensurePhase98AState(legState);
  legPState.powerMastery = 5;
  legPState.powerControl = 10;
  legPState.unlockedEvolutionIds = [];

  const commonProfile = commonEngine.getSeparatedPowerProfile();
  const legProfile = legEngine.getSeparatedPowerProfile();

  assert(commonProfile.certifiedRank.isSeparateFromRarity === true, 'Certified Rank must be separate from Rarity');
  assert(legProfile.powerRarity.rarity === 'Legendary' && legProfile.certifiedRank.rank === 'E', 'Legendary power must NOT auto-grant Rank S');
  assert(
    commonProfile.combatRating.baseCombatPower > legProfile.combatRating.baseCombatPower,
    `High-mastery evolved Common (${commonProfile.combatRating.baseCombatPower}) should outperform untrained Legendary (${legProfile.combatRating.baseCombatPower})`
  );
  assert(
    commonProfile.powerMastery.tier.code === 'MASTER',
    'Mastery 92 must report MASTER tier'
  );
  assert(
    Array.isArray(commonProfile.customSkills) && commonProfile.learnedSkills.length === 1,
    'Learned skills and custom skills must remain cleanly separated'
  );
});

// ---------------------------------------------------------------------------
// TEST 3: Experience-Based Development (Blocked by Age Alone, Unlocked by Real Actions)
// ---------------------------------------------------------------------------
runTest('3. Power Mastery & Evolution never advance from age/rest alone and require genuine experience', () => {
  const engine = makeHunterThermalCharacter(9803);
  const st = engine.getState();
  const pState = Phase98APowerEvolutionEngine.ensurePhase98AState(st);
  pState.powerMastery = 15;
  pState.powerControl = 20;
  pState.experienceLedger = Phase98APowerEvolutionEngine.createEmptyExperienceLedger(st.worldMonth ?? 0);

  // Rest for 12 simulated months — age increases, but ZERO real training/work/missions occur
  st.currentFocus = 'rest';
  st.character.skillTrainingPriorityId = null;
  st.character.careerId = 'unemployed';
  st.character.careerName = 'ว่างงาน';

  const startMastery = pState.powerMastery;
  for (let m = 1; m <= 12; m++) {
    st.worldMonth = (st.worldMonth ?? 0) + 1;
    st.tick += 1;
    st.character.ageMonths += 1;
    Phase98APowerEvolutionEngine.recordMonthlyExperience(st);
  }
  assert(
    pState.powerMastery === startMastery,
    `Rest/age-only must grant 0 mastery (expected ${startMastery}, got ${pState.powerMastery})`
  );
  assert(
    pState.experienceLedger.trainingMonths === 0,
    'Rest/age-only must grant 0 trainingMonths'
  );

  // Verify idempotency within the same worldMonth
  st.currentFocus = 'power';
  st.worldMonth = (st.worldMonth ?? 0) + 1;
  const firstCall = Phase98APowerEvolutionEngine.recordMonthlyExperience(st);
  const secondCallSameMonth = Phase98APowerEvolutionEngine.recordMonthlyExperience(st);
  assert(firstCall.masteryDelta > 0, 'Power focus training must increase mastery');
  assert(
    secondCallSameMonth.masteryDelta === 0 && pState.experienceLedger.trainingMonths === 1,
    'Calling recordMonthlyExperience twice in the same month must be idempotent'
  );

  // Verify thermal precision evolution is still blocked until real training + skill successes are earned
  const beforeElig = Phase98APowerEvolutionEngine.evaluateEvolutionEligibility(
    st,
    'evo_h_thermal_precision'
  );
  assert(!beforeElig.eligible, 'Should not be eligible before earning real experience & mastery');

  // Perform 14 real training months + 4 real skill applications
  for (let m = 0; m < 14; m++) {
    st.worldMonth = (st.worldMonth ?? 0) + 1;
    Phase98APowerEvolutionEngine.recordMonthlyExperience(st);
  }
  for (let s = 0; s < 4; s++) {
    Phase98APowerEvolutionEngine.recordSkillApplicationOutcome(st, true, `ev_practice_${s}`);
  }

  const afterElig = Phase98APowerEvolutionEngine.evaluateEvolutionEligibility(
    st,
    'evo_h_thermal_precision'
  );
  assert(
    afterElig.eligible,
    `Should become eligible after real training & skill applications, missing: ${afterElig.missingReasonsThai.join(' | ')}`
  );

  // Meanwhile Plasma Core requires real missions (minMissionCount: 2) -> must STILL be blocked!
  const plasmaElig = Phase98APowerEvolutionEngine.evaluateEvolutionEligibility(
    st,
    'evo_h_thermal_plasma_core'
  );
  assert(
    !plasmaElig.eligible &&
      plasmaElig.missingReasonsThai.some((r) => r.includes('ภารกิจ')),
    'Branch requiring real missions must remain blocked without real missions'
  );
});

// ---------------------------------------------------------------------------
// TEST 4: Multi-Branch Mutual Exclusivity, Non-Repeatable Loop Guard & Tier-2 DAG
// ---------------------------------------------------------------------------
runTest('4. Mutually exclusive branches lock conflicts, prevent repeatable loops, and enforce Tier-2 DAG prerequisites', () => {
  const engine = makeHunterThermalCharacter(9804);
  const st = engine.getState();
  const pState = Phase98APowerEvolutionEngine.ensurePhase98AState(st);
  pState.powerMastery = 78;
  pState.powerControl = 82;
  pState.powerAffinityScore = 88;
  pState.experienceLedger.trainingMonths = 20;
  pState.experienceLedger.skillSuccessCount = 12;
  pState.experienceLedger.researchMonths = 10;
  pState.experienceLedger.missionCount = 5;
  pState.experienceLedger.missionSuccessCount = 5;

  // Tier 2 must be locked before Tier 1 parent is unlocked
  const tier2Before = Phase98APowerEvolutionEngine.evaluateEvolutionEligibility(
    st,
    'evo_h_thermal_micro_calorimetry'
  );
  assert(!tier2Before.eligible, 'Tier-2 evolution must be blocked before Tier-1 parent is unlocked');

  // Unlock Tier-1 Precision branch deterministically (find a seed that succeeds)
  let unlocked = false;
  for (let s = 1; s <= 50; s++) {
    const clone = structuredClone(st);
    const attempt = Phase98APowerEvolutionEngine.attemptPowerBreakthrough(
      clone,
      'evo_h_thermal_precision',
      new SeededRNG(s)
    );
    if (attempt.outcome === 'SUCCESS') {
      Object.assign(st, clone);
      unlocked = true;
      break;
    }
  }
  assert(unlocked, 'Expected eligible high-mastery breakthrough to succeed on at least one seed');

  // Advance past cooldown
  st.worldMonth = (st.worldMonth ?? 0) + 10;

  // 1) Re-unlocking same evolution must be permanently blocked (anti-infinite loop)
  const repeatElig = Phase98APowerEvolutionEngine.evaluateEvolutionEligibility(
    st,
    'evo_h_thermal_precision'
  );
  assert(
    repeatElig.alreadyUnlocked && !repeatElig.eligible,
    'Already unlocked evolution must never be repeatable'
  );

  // 2) Mutually exclusive sibling branches must be blocked
  const exclPlasma = Phase98APowerEvolutionEngine.evaluateEvolutionEligibility(
    st,
    'evo_h_thermal_plasma_core'
  );
  const exclForge = Phase98APowerEvolutionEngine.evaluateEvolutionEligibility(
    st,
    'evo_h_thermal_industrial_forge'
  );
  assert(
    exclPlasma.blockedByExclusiveBranch && !exclPlasma.eligible,
    'Mutually exclusive Plasma Core branch must be blocked'
  );
  assert(
    exclForge.blockedByExclusiveBranch && !exclForge.eligible,
    'Mutually exclusive Industrial Forge branch must be blocked'
  );

  // 3) Tier-2 child evolution of Precision branch must now be eligible!
  const tier2After = Phase98APowerEvolutionEngine.evaluateEvolutionEligibility(
    st,
    'evo_h_thermal_micro_calorimetry'
  );
  assert(
    tier2After.eligible,
    `Tier-2 child should be eligible after parent unlocked, missing: ${tier2After.missingReasonsThai.join(' | ')}`
  );

  // 4) Duplicate ID injection into aggregate effects must still deduplicate & respect hard caps
  const dupFx = calculateEvolutionEffectsSummary(
    ['evo_h_thermal_precision', 'evo_h_thermal_precision', 'evo_h_thermal_precision'],
    'ACTIVE'
  );
  const singleFx = calculateEvolutionEffectsSummary(['evo_h_thermal_precision'], 'ACTIVE');
  assert(
    dupFx.combatBonus === singleFx.combatBonus && dupFx.controlBonus === singleFx.controlBonus,
    'Duplicate evolution IDs must never stack bonuses'
  );
});

// ---------------------------------------------------------------------------
// TEST 5: Breakthrough 4 Outcomes, Safe Failure, Cooldown Anti-Spam & Rank Protection
// ---------------------------------------------------------------------------
runTest('5. Breakthrough produces all 4 outcomes honestly, enforces cooldown, never injures healthy failures, and never changes Certified Rank', () => {
  // Healthy character -> should see SUCCESS, PARTIAL_PROGRESS, FAILED (with ZERO SETBACK / ZERO injury)
  const healthyOutcomes = new Set<BreakthroughOutcomeCode>();
  let failedWithoutInjury = false;

  for (let seed = 1; seed <= 120; seed++) {
    const engine = makeHunterThermalCharacter(9805);
    const st = engine.getState();
    st.character.rank = 'D';
    const pState = Phase98APowerEvolutionEngine.ensurePhase98AState(st);
    pState.powerMastery = 38;
    pState.powerControl = 55;
    pState.powerAffinityScore = 55;
    pState.experienceLedger.trainingMonths = 8;
    pState.experienceLedger.skillSuccessCount = 4;

    const res = Phase98APowerEvolutionEngine.attemptPowerBreakthrough(
      st,
      'evo_h_thermal_precision',
      new SeededRNG(seed * 7919)
    );
    assert(res.attempted && res.outcome, 'Breakthrough should execute when eligible');
    assert(res.certifiedRankUnchanged === true && st.character.rank === 'D', 'Breakthrough must NEVER auto-promote Certified Rank');
    healthyOutcomes.add(res.outcome!);
    if (res.outcome === 'FAILED') {
      assert(res.record?.injuryCaused === false, 'Standard FAILED breakthrough must not auto-injure');
      assert(st.character.awakened === true && st.character.powerUsageStatus === 'ACTIVE', 'FAILED must not strip base power');
      failedWithoutInjury = true;
    }
    assert(res.outcome !== 'SETBACK', 'Healthy low-stress high-control character should not suffer SETBACK');
  }
  assert(healthyOutcomes.has('SUCCESS'), 'Should observe SUCCESS outcome');
  assert(healthyOutcomes.has('PARTIAL_PROGRESS'), 'Should observe PARTIAL_PROGRESS outcome');
  assert(failedWithoutInjury, 'Should observe FAILED outcome without injury');

  // High-risk stressed/injured character -> SETBACK can occur proportionally
  let sawSetback = false;
  for (let seed = 1; seed <= 120; seed++) {
    const engine = makeHunterThermalCharacter(9806);
    const st = engine.getState();
    st.character.stats.hp = 45;
    st.character.stats.stress = 78;
    const pState = Phase98APowerEvolutionEngine.ensurePhase98AState(st);
    pState.powerMastery = 36;
    pState.powerControl = 28;
    pState.powerAffinityScore = 45;
    pState.experienceLedger.trainingMonths = 7;
    pState.experienceLedger.skillSuccessCount = 3;

    const res = Phase98APowerEvolutionEngine.attemptPowerBreakthrough(
      st,
      'evo_h_thermal_precision',
      new SeededRNG(seed * 3571)
    );
    if (res.outcome === 'SETBACK') {
      sawSetback = true;
      assert(res.record?.injuryCaused === true, 'SETBACK should record strain');
      assert(st.character.awakened === true, 'SETBACK must never permanently delete base power');
      break;
    }
  }
  assert(sawSetback, 'Elevated-risk character should be able to experience SETBACK outcome');

  // Cooldown anti-spam check
  const spamEngine = makeHunterThermalCharacter(9807);
  const spamState = spamEngine.getState();
  const spState = Phase98APowerEvolutionEngine.ensurePhase98AState(spamState);
  spState.powerMastery = 45;
  spState.powerControl = 50;
  spState.experienceLedger.trainingMonths = 10;
  spState.experienceLedger.skillSuccessCount = 5;
  const firstAttempt = spamEngine.attemptPowerBreakthrough('evo_h_thermal_precision');
  assert(firstAttempt.attempted, 'First attempt should run');
  const secondSameMonth = spamEngine.attemptPowerBreakthrough('evo_h_thermal_precision');
  assert(!secondSameMonth.attempted, 'Immediate repeat attempt in same month must be blocked by cooldown or already-unlocked');
});

// ---------------------------------------------------------------------------
// TEST 6: Generational Transfer Isolation (Zero Predecessor Mastery Leakage)
// ---------------------------------------------------------------------------
runTest('6. Generational character transfer keeps personal Power Mastery, Evolutions & Experience strictly isolated per characterId', () => {
  const engine = makeHunterThermalCharacter(9808);
  const st = engine.getState();
  const gen1Id = st.character.characterId || 'char_gen1_test';
  st.character.characterId = gen1Id;
  const pState = Phase98APowerEvolutionEngine.ensurePhase98AState(st);
  pState.powerMastery = 88;
  pState.powerControl = 90;
  pState.unlockedEvolutionIds = ['evo_h_thermal_precision', 'evo_h_thermal_micro_calorimetry'];
  pState.activeEvolutionBranchIds = [...pState.unlockedEvolutionIds];
  pState.experienceLedger.trainingMonths = 48;
  pState.experienceLedger.missionCount = 14;

  // Add a real living biological child NPC in the Family Registry
  const childId = 'npc_child_98a_isolation';
  st.npcs.push({
    id: childId,
    name: 'ธนินท์ ศิริวัฒน์',
    gender: 'male',
    role: 'child',
    ageMonths: 18 * 12,
    maxLifespanMonths: 960,
    birthWorldMonth: (st.worldMonth ?? 0) - 18 * 12,
    alive: true,
    affection: 85,
    trust: 80,
    respect: 78,
    knownToPlayer: true,
    tier: 1,
    stats: {
      power: 32,
      int: 40,
      vit: 34,
      wealth: 40,
      fame: 15,
      health: 92,
      sense: 36
    },
    traits: ['มุ่งมั่น'],
    careerId: 'student',
    careerName: 'นักศึกษา',
    careerHistory: ['นักศึกษา'],
    lifeHistory: [],
    factionId: 'faction_neutral',
    factionName: 'สมาคมฮันเตอร์',
    goals: 'ฝึกฝนพลังในแนวทางของตนเอง',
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
    powerDefinitionId: 'awk_frost_zero',
    rank: 'NONE',
    rarity: 'Uncommon',
    hiddenPotential: 72,
    mana: 35
  });
  st.childrenIds = [childId];

  // Trigger Gen 1 death cleanly via Phase97GenerationalEngine.resolveDeathOnce and transfer to Gen 2 child
  st.character.deathCause = 'เสียชีวิตตามวัย';
  st.character.deathTick = st.tick;
  Phase97GenerationalEngine.resolveDeathOnce(st);
  const transferRes = engine.transferToSuccessor(childId);
  assert(transferRes.success, `Transfer failed: ${transferRes.error}`);

  const gen2State = engine.getState();
  const gen2Power = gen2State.character.powerEvolutionState;
  assert(Boolean(gen2Power), 'Gen 2 must have initialized powerEvolutionState');
  assert(
    gen2Power!.ownerCharacterId === childId,
    `Owner ID must belong to Gen 2 (${childId}), got ${gen2Power!.ownerCharacterId}`
  );
  assert(
    gen2Power!.unlockedEvolutionIds.length === 0,
    'Gen 2 must NOT inherit Gen 1 unlocked personal power evolutions'
  );
  assert(
    gen2Power!.experienceLedger.trainingMonths === 0 &&
      gen2Power!.experienceLedger.missionCount === 0,
    'Gen 2 must NOT inherit Gen 1 personal training/mission ledger'
  );
  assert(
    gen2Power!.powerMastery < 60,
    `Gen 2 personal mastery (${gen2Power!.powerMastery}) must NOT copy Gen 1 mastery (88)`
  );
});

// ---------------------------------------------------------------------------
// TEST 7: Determinism, Legacy Migration (Zero Fake History) & Save/Reload Integrity
// ---------------------------------------------------------------------------
runTest('7. Deterministic replay, honest legacy migration (zero fake history), and save/reload round-trip integrity', () => {
  // Deterministic replay
  const e1 = makeHunterThermalCharacter(9809);
  const e2 = makeHunterThermalCharacter(9809);
  for (const eng of [e1, e2]) {
    const st = eng.getState();
    const ps = Phase98APowerEvolutionEngine.ensurePhase98AState(st);
    ps.powerMastery = 50;
    ps.powerControl = 60;
    ps.experienceLedger.trainingMonths = 10;
    ps.experienceLedger.skillSuccessCount = 5;
  }
  const r1 = e1.attemptPowerBreakthrough('evo_h_thermal_precision');
  const r2 = e2.attemptPowerBreakthrough('evo_h_thermal_precision');
  assert(
    r1.outcome === r2.outcome &&
      r1.record?.masteryAfter === r2.record?.masteryAfter &&
      r1.record?.powerControlDelta === r2.record?.powerControlDelta,
    'Same seed + same inputs must produce deterministic Breakthrough outcome'
  );

  // Legacy migration (strip powerEvolutionState) -> zero fake retroactive history
  const legacyState: GameState = structuredClone(e1.getState());
  delete legacyState.character.powerEvolutionState;
  const migrated = GameEngine.migrateSaveData(legacyState);
  assert(Boolean(migrated.character.powerEvolutionState), 'Migration must populate powerEvolutionState');
  assert(
    migrated.character.powerEvolutionState!.experienceLedger.trainingMonths === 0 &&
      migrated.character.powerEvolutionState!.experienceLedger.missionCount === 0 &&
      migrated.character.powerEvolutionState!.experienceLedger.researchMonths === 0,
    'Legacy save migration must NEVER fabricate fake training, mission, or research history'
  );

  // Save/reload JSON round-trip preserves Phase 9.8A fields
  const serialized = JSON.stringify(e1.getState());
  const parsed = JSON.parse(serialized) as GameState;
  const reloaded = GameEngine.migrateSaveData(parsed);
  assert(
    reloaded.character.powerEvolutionState!.breakthroughHistory.length ===
      e1.getState().character.powerEvolutionState!.breakthroughHistory.length &&
      reloaded.character.powerEvolutionState!.powerMastery ===
        e1.getState().character.powerEvolutionState!.powerMastery,
    'Save/reload round-trip must preserve Phase 9.8A mastery & breakthrough history'
  );
  // Ensure RPGProgressionEngine combat calculation works cleanly after reload
  const postReloadPower = RPGProgressionEngine.calculateBaseCombatPower(reloaded.character);
  assert(postReloadPower > 0, 'Combat power calculation must succeed post-reload');
});

const passed = results.filter((r) => r.passed).length;
const failed = results.filter((r) => !r.passed).length;
console.log(`\nPhase 9.8A Summary: ${passed}/${results.length} PASSED, ${failed} FAILED\n`);
if (failed > 0) {
  process.exit(1);
}
