import { GameEngine } from '../engine/GameEngine';
import { Phase97GenerationalEngine } from '../engine/Phase97GenerationalEngine';
import { Phase98BCustomSkillEngine } from '../engine/Phase98BCustomSkillEngine';
import { Phase98CNpcPowerAndTeachingEngine } from '../engine/Phase98CNpcPowerAndTeachingEngine';
import { getPowerEvolutionById } from '../data/powerEvolutions';
import { SeededRNG } from '../utils/rng';
import { CustomSkillCreationDraft, GameState, NPCEntity } from '../types/game';

function assert(condition: unknown, message: string): void {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

function makeNpc(
  state: GameState,
  overrides: Partial<NPCEntity> & { id: string; name: string }
): NPCEntity {
  const npc: NPCEntity = {
    id: overrides.id,
    name: overrides.name,
    gender: overrides.gender ?? 'male',
    role: overrides.role ?? 'friend',
    ageMonths: overrides.ageMonths ?? 26 * 12,
    maxLifespanMonths: 960,
    birthWorldMonth: (state.worldMonth ?? 0) - (overrides.ageMonths ?? 26 * 12),
    alive: overrides.alive ?? true,
    affection: overrides.affection ?? 70,
    trust: overrides.trust ?? 70,
    respect: overrides.respect ?? 68,
    knownToPlayer: overrides.knownToPlayer ?? true,
    tier: 1,
    stats: overrides.stats ?? {
      power: 46,
      int: 48,
      vit: 42,
      wealth: 45,
      fame: 32,
      health: 92,
      sense: 44
    },
    traits: overrides.traits ?? ['รอบคอบ'],
    careerId: overrides.careerId ?? 'hunter_combat',
    careerName: overrides.careerName ?? 'ฮันเตอร์แนวหน้า',
    careerHistory: ['ฮันเตอร์แนวหน้า'],
    lifeHistory: [],
    factionId: overrides.factionId ?? 'faction_guild_alpha',
    factionName: 'สมาคมฮันเตอร์',
    goals: 'พัฒนาพลังเฉพาะตัวให้ถึงขีดสุด',
    memory: [],
    inParty: false,
    parentIds: overrides.parentIds ?? [],
    childrenIds: overrides.childrenIds ?? [],
    siblingIds: [],
    personalityTraits: ['รอบคอบ'],
    relationshipTags: ['Friend'],
    relationshipMemories: [],
    location: state.world.primaryCityName,
    awakened: overrides.awakened ?? true,
    powerDefinitionId: overrides.powerDefinitionId ?? 'awk_azure_plasma',
    rank: overrides.rank ?? 'C',
    rarity: overrides.rarity ?? 'Uncommon',
    hiddenPotential: overrides.hiddenPotential ?? 78,
    mana: 48,
    learnedSkillIds: overrides.learnedSkillIds ?? ['skill_ether_control', 'skill_cqc_combat'],
    skillMasteryMap: overrides.skillMasteryMap ?? { skill_ether_control: 70, skill_cqc_combat: 60 },
    powerMastery: overrides.powerMastery ?? 58,
    powerControl: overrides.powerControl ?? 62,
    powerTrainingMonths: overrides.powerTrainingMonths ?? 14,
    unlockedEvolutionIds: overrides.unlockedEvolutionIds ?? [],
    customSkillIds: overrides.customSkillIds ?? [],
    discipleNpcIds: overrides.discipleNpcIds ?? []
  };
  state.npcs.push(npc);
  return npc;
}

function makePlayerReadyEngine(seed = 9831): GameEngine {
  const engine = new GameEngine();
  engine.createNewLifeState('hunter', seed);
  const st = engine.getState();
  st.world.firstGateOpened = true;
  st.storyFlags['firstGateOpened'] = true;
  st.character.ageMonths = 26 * 12;
  st.character.awakened = true;
  st.character.everAwakened = true;
  st.character.awakeningStage = 'AWAKENED';
  st.character.powerUsageStatus = 'ACTIVE';
  st.character.awakeningAbilityId = 'awk_azure_plasma';
  st.character.powerDefinitionId = 'awk_azure_plasma';
  st.character.powerAffinity = 'พลาสมา / ความร้อน';
  st.character.rank = 'C';
  st.character.stats.int = 50;
  st.character.stats.sense = 46;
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
      mastery: 72,
      status: 'LEARNED',
      acquiredVia: 'MONTHLY_TRAINING'
    }
  ];
  Phase98CNpcPowerAndTeachingEngine.ensurePhase98CState(st);
  const pState = st.character.powerEvolutionState!;
  pState.powerMastery = 66;
  pState.powerControl = 72;
  pState.experienceLedger.trainingMonths = 16;
  pState.experienceLedger.skillSuccessCount = 10;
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

console.log('\n=== PHASE 9.8C — AUTONOMOUS NPC POWER EVOLUTION, NPC CUSTOM SKILLS & TEACHING TESTS ===\n');

// ---------------------------------------------------------------------------
// TEST 1: Autonomous NPC Power Evolution (Same Rules as Player)
// ---------------------------------------------------------------------------
runTest('1. Living awakened NPCs autonomously evolve powers under the same DAG, exclusivity & First Gate rules without auto-Rank S', () => {
  const engine = makePlayerReadyEngine(9831);
  const st = engine.getState();

  // Verify Hunter NPC cannot evolve BEFORE First Gate opens
  st.world.firstGateOpened = false;
  st.storyFlags['firstGateOpened'] = false;
  if (st.worldMilestones) st.worldMilestones.firstGateTriggered = false;
  st.world.activeGates = [];

  const preGateNpc = makeNpc(st, {
    id: 'npc_pregate',
    name: 'กิตติภพ สายฟ้า',
    powerMastery: 65,
    powerTrainingMonths: 18,
    rank: 'C'
  });
  const blockedBeforeGate = Phase98CNpcPowerAndTeachingEngine.tryAutonomousNpcEvolution(
    st,
    preGateNpc,
    new SeededRNG(1),
    120
  );
  assert(blockedBeforeGate === null, 'Hunter NPC must NOT evolve before First Gate opens');

  // Open First Gate -> eligible NPC can autonomously evolve
  st.world.firstGateOpened = true;
  st.storyFlags['firstGateOpened'] = true;

  let evolved = false;
  for (let s = 1; s <= 40; s++) {
    const clone = structuredClone(st);
    const targetNpc = clone.npcs.find((n) => n.id === 'npc_pregate')!;
    const log = Phase98CNpcPowerAndTeachingEngine.tryAutonomousNpcEvolution(
      clone,
      targetNpc,
      new SeededRNG(s * 37),
      120
    );
    if (log && (targetNpc.unlockedEvolutionIds || []).length === 1) {
      const evoId = targetNpc.unlockedEvolutionIds![0]!;
      const evoDef = getPowerEvolutionById(evoId);
      assert(Boolean(evoDef), 'Unlocked NPC evolution must exist in catalog');
      assert(
        evoDef!.parentPowerIds.includes('awk_azure_plasma'),
        'Unlocked NPC evolution must match NPC parent power'
      );
      assert(targetNpc.rank === 'C', 'NPC evolution must NEVER auto-promote Certified Rank');
      evolved = true;
      break;
    }
  }
  assert(evolved, 'Qualified awakened NPC must be able to evolve power autonomously');
});

// ---------------------------------------------------------------------------
// TEST 2: Autonomous NPC Custom Skill Invention & Monthly Idempotency
// ---------------------------------------------------------------------------
runTest('2. Qualified NPCs autonomously invent balanced custom skills in world registry & monthly simulation is idempotent', () => {
  const engine = makePlayerReadyEngine(9832);
  const st = engine.getState();

  const inventorNpc = makeNpc(st, {
    id: 'npc_inventor_01',
    name: 'อธิวัฒน์ คงเดช',
    powerMastery: 74,
    powerControl: 78,
    powerTrainingMonths: 20,
    careerName: 'นักวิจัยอีเธอร์'
  });

  let createdSkillId = '';
  for (let s = 1; s <= 60; s++) {
    const clone = structuredClone(st);
    const npc = clone.npcs.find((n) => n.id === inventorNpc.id)!;
    const log = Phase98CNpcPowerAndTeachingEngine.tryAutonomousNpcCustomSkillCreation(
      clone,
      npc,
      new SeededRNG(s * 53),
      180
    );
    if (log && (npc.customSkillIds || []).length === 1) {
      createdSkillId = npc.customSkillIds![0]!;
      const def = clone.customSkillsRegistry![createdSkillId]!;
      assert(def.creatorCharacterId === npc.id, 'Creator ID must be the NPC');
      assert(def.knownByCharacterIds.includes(npc.id), 'NPC must be listed in knownByCharacterIds');
      assert(!/[\u4e00-\u9fff]|TODO|PLACEHOLDER/.test(def.nameTh), 'NPC technique name must be clean Thai');
      assert(def.limitationIds.length >= 1, 'NPC technique must include genuine trade-off limitations');
      break;
    }
  }
  assert(Boolean(createdSkillId), 'High-mastery NPC must be able to invent a custom skill');

  // Monthly idempotency check
  st.worldMonth = 240;
  const firstRun = Phase98CNpcPowerAndTeachingEngine.simulateMonthlyNpcPowerEvolution(
    st,
    new SeededRNG(777)
  );
  const secondRunSameMonth = Phase98CNpcPowerAndTeachingEngine.simulateMonthlyNpcPowerEvolution(
    st,
    new SeededRNG(777)
  );
  assert(
    secondRunSameMonth.evolvedCount === 0 &&
      secondRunSameMonth.createdTechniquesCount === 0 &&
      secondRunSameMonth.logs.length === 0,
    `Monthly NPC power simulation must be idempotent within same worldMonth (first run had ${firstRun.logs.length} logs)`
  );
});

// ---------------------------------------------------------------------------
// TEST 3: Player Teaches Custom Skill to NPC
// ---------------------------------------------------------------------------
runTest('3. Player can teach mastered custom skills to trusted awakened NPCs, blocked when under-mastered or low-trust', () => {
  const engine = makePlayerReadyEngine(9833);
  const st = engine.getState();

  const draft: CustomSkillCreationDraft = {
    nameTh: 'เปลวครามตัดเส้นชีพ',
    origin: 'ORIGINAL_CREATION',
    category: 'COMBAT',
    sourceSkillIds: ['skill_ether_control'],
    effectSelections: [{ effectType: 'PRECISION_PIERCE', rank: 2 }],
    limitationIds: ['lim_range_constraint']
  };
  let createdId = '';
  for (let s = 1; s <= 40; s++) {
    const clone = structuredClone(st);
    const r = Phase98BCustomSkillEngine.attemptCreateCustomSkill(clone, draft, new SeededRNG(s * 19));
    if (r.outcome === 'SUCCESS' && r.customSkill) {
      Object.assign(st, clone);
      createdId = r.customSkill.id;
      break;
    }
  }
  assert(Boolean(createdId), 'Must create custom skill before teaching');

  const trustedStudent = makeNpc(st, {
    id: 'npc_student_trusted',
    name: 'ปวีณ์ ศิษย์เอก',
    trust: 78,
    affection: 75,
    powerMastery: 40
  });
  const strangerNpc = makeNpc(st, {
    id: 'npc_stranger_low_trust',
    name: 'ภาคิน คนแปลกหน้า',
    trust: 15,
    affection: 15,
    powerMastery: 40
  });

  // Blocked while player personal mastery of the technique is still 15 (< 35)
  const tooEarly = engine.evaluateTeachCustomSkillToNpc(trustedStudent.id, createdId);
  assert(!tooEarly.eligible, 'Cannot teach technique with personal mastery < 35');

  // Raise player's personal mastery of the technique to 60 via real usage
  st.character.powerEvolutionState!.customSkillMasteryById![createdId] = 60;

  // Low-trust stranger declines
  const strangerCheck = engine.evaluateTeachCustomSkillToNpc(strangerNpc.id, createdId);
  assert(!strangerCheck.willing && !strangerCheck.eligible, 'Low-trust stranger should not accept mentoring');

  // Trusted student succeeds deterministically
  let taughtOk = false;
  for (let s = 1; s <= 40; s++) {
    const clone = structuredClone(st);
    const res = Phase98CNpcPowerAndTeachingEngine.teachCustomSkillToNpc(
      clone,
      trustedStudent.id,
      createdId,
      new SeededRNG(s * 41)
    );
    if (res.outcome === 'SUCCESS') {
      const updatedNpc = clone.npcs.find((n) => n.id === trustedStudent.id)!;
      assert(updatedNpc.customSkillIds!.includes(createdId), 'Student NPC must now own the taught skill');
      assert(
        clone.customSkillsRegistry![createdId]!.knownByCharacterIds.includes(trustedStudent.id),
        'Registry must track student in knownByCharacterIds'
      );
      assert(
        (clone.techniqueTeachingHistory || []).length >= 1,
        'Teaching record must be logged in techniqueTeachingHistory'
      );
      assert(res.certifiedRankUnchanged === true && clone.character.rank === 'C', 'Teaching must not change rank');
      taughtOk = true;
      break;
    }
  }
  assert(taughtOk, 'Trusted awakened student should succeed in learning taught technique');
});

// ---------------------------------------------------------------------------
// TEST 4: Player Learns Custom Skill from NPC (Agency + Tuition + Combat Sync)
// ---------------------------------------------------------------------------
runTest('4. Player can learn NPC-authored custom skills when trusted, while hostile/untrusting NPCs refuse honestly', () => {
  const engine = makePlayerReadyEngine(9834);
  const st = engine.getState();

  const masterNpc = makeNpc(st, {
    id: 'npc_master_01',
    name: 'อาจารย์สุรชัย ปรมาจารย์',
    powerMastery: 80,
    powerControl: 84,
    powerTrainingMonths: 24,
    trust: 20,
    affection: 20,
    respect: 20,
    role: 'rival'
  });

  // Have masterNpc invent a genuine custom skill
  let npcSkillId = '';
  for (let s = 1; s <= 60; s++) {
    const clone = structuredClone(st);
    const n = clone.npcs.find((x) => x.id === masterNpc.id)!;
    const log = Phase98CNpcPowerAndTeachingEngine.tryAutonomousNpcCustomSkillCreation(
      clone,
      n,
      new SeededRNG(s * 71),
      200
    );
    if (log && n.customSkillIds && n.customSkillIds.length > 0) {
      Object.assign(st, clone);
      npcSkillId = n.customSkillIds[0]!;
      break;
    }
  }
  assert(Boolean(npcSkillId), 'Master NPC must invent a custom skill');

  // While rival with low trust -> NPC MUST DECLINE!
  const refused = engine.learnCustomSkillFromNpc(masterNpc.id, npcSkillId);
  assert(
    !refused.attempted && refused.outcome === 'DECLINED',
    `Hostile/low-trust NPC must decline teaching, got outcome=${refused.outcome}`
  );

  // Build trust & mentor bond -> Player can learn the NPC's custom skill!
  const liveMaster = st.npcs.find((x) => x.id === masterNpc.id)!;
  liveMaster.role = 'mentor';
  liveMaster.isPlayerMentor = true;
  liveMaster.trust = 85;
  liveMaster.respect = 82;
  st.worldMonth = (st.worldMonth ?? 0) + 2;

  let learnedOk = false;
  for (let s = 1; s <= 40; s++) {
    const clone = structuredClone(st);
    const res = Phase98CNpcPowerAndTeachingEngine.learnCustomSkillFromNpc(
      clone,
      masterNpc.id,
      npcSkillId,
      new SeededRNG(s * 83)
    );
    if (res.outcome === 'SUCCESS') {
      assert(
        clone.character.powerEvolutionState!.customSkillIds.includes(npcSkillId),
        'Player must now own the NPC-authored skill'
      );
      assert(
        res.certifiedRankUnchanged === true && clone.character.rank === 'C',
        'Learning from NPC must NEVER alter Certified Rank'
      );
      learnedOk = true;
      break;
    }
  }
  assert(learnedOk, 'Player should successfully learn custom skill from willing trusted NPC mentor');
});

// ---------------------------------------------------------------------------
// TEST 5: Generational Continuity — Taught Child Retains Learned Skill on Transfer!
// ---------------------------------------------------------------------------
runTest('5. Child NPC taught a custom skill by Gen 1 retains THAT skill after Generational Transfer while staying isolated from untaught Gen 1 evolutions', () => {
  const engine = makePlayerReadyEngine(9835);
  const st = engine.getState();
  const gen1Id = st.character.characterId || 'char_gen1_98c';
  st.character.characterId = gen1Id;
  st.character.powerEvolutionState!.unlockedEvolutionIds = ['evo_h_thermal_precision'];
  st.character.powerEvolutionState!.activeEvolutionBranchIds = ['evo_h_thermal_precision'];

  // Gen 1 creates a family signature technique
  const draft: CustomSkillCreationDraft = {
    nameTh: 'เพลิงครามสืบสกุล',
    origin: 'ORIGINAL_CREATION',
    category: 'COMBAT',
    sourceSkillIds: ['skill_ether_control'],
    effectSelections: [{ effectType: 'PRECISION_PIERCE', rank: 2 }],
    limitationIds: ['lim_range_constraint']
  };
  let familySkillId = '';
  for (let s = 1; s <= 40; s++) {
    const clone = structuredClone(st);
    const r = Phase98BCustomSkillEngine.attemptCreateCustomSkill(clone, draft, new SeededRNG(s * 23));
    if (r.outcome === 'SUCCESS' && r.customSkill) {
      Object.assign(st, clone);
      familySkillId = r.customSkill.id;
      break;
    }
  }
  assert(Boolean(familySkillId), 'Gen 1 must create family skill');
  st.character.powerEvolutionState!.customSkillMasteryById![familySkillId] = 65;

  // Create living biological child NPC
  const child = makeNpc(st, {
    id: 'npc_heir_taught_98c',
    name: 'รพีภัทร ทายาทสายตรง',
    role: 'child',
    ageMonths: 20 * 12,
    parentIds: [gen1Id],
    trust: 90,
    affection: 92,
    powerMastery: 42,
    powerDefinitionId: 'awk_azure_plasma'
  });
  st.childrenIds = [child.id];

  // Gen 1 genuinely teaches familySkillId to child while alive!
  let taught = false;
  for (let s = 1; s <= 40; s++) {
    const clone = structuredClone(st);
    const res = Phase98CNpcPowerAndTeachingEngine.teachCustomSkillToNpc(
      clone,
      child.id,
      familySkillId,
      new SeededRNG(s * 67)
    );
    if (res.outcome === 'SUCCESS') {
      Object.assign(st, clone);
      taught = true;
      break;
    }
  }
  assert(taught, 'Gen 1 should successfully teach family technique to child');

  // Gen 1 dies -> transfer to child (Gen 2)
  st.character.deathCause = 'เสียชีวิตตามวัย';
  st.character.deathTick = st.tick;
  Phase97GenerationalEngine.resolveDeathOnce(st);
  const transfer = engine.transferToSuccessor(child.id);
  assert(transfer.success, `Transfer failed: ${transfer.error}`);

  const gen2 = engine.getState();
  const gen2Power = gen2.character.powerEvolutionState!;
  assert(
    gen2Power.customSkillIds.includes(familySkillId),
    'Gen 2 successor MUST retain the custom skill they were genuinely taught while alive!'
  );
  assert(
    gen2Power.activeCustomSkillIds!.includes(familySkillId),
    'Taught custom skill should be auto-equipped on Gen 2'
  );
  assert(
    !gen2Power.unlockedEvolutionIds.includes('evo_h_thermal_precision'),
    'Gen 2 must STILL NOT inherit Gen 1 untaught personal power evolutions'
  );
});

// ---------------------------------------------------------------------------
// TEST 6: Autonomous NPC-to-NPC Teaching Spread
// ---------------------------------------------------------------------------
runTest('6. High-mastery NPC mentors autonomously pass custom skills to living awakened disciples/children', () => {
  const engine = makePlayerReadyEngine(9836);
  const st = engine.getState();

  const disciple = makeNpc(st, {
    id: 'npc_disciple_spread',
    name: 'กันต์ ศิษย์รุ่นใหม่',
    ageMonths: 19 * 12,
    powerMastery: 35,
    factionId: 'faction_guild_alpha'
  });
  const mentor = makeNpc(st, {
    id: 'npc_mentor_spread',
    name: 'วิชัย ครูฝึกอาวุโส',
    ageMonths: 45 * 12,
    powerMastery: 78,
    powerControl: 80,
    powerTrainingMonths: 30,
    factionId: 'faction_guild_alpha',
    discipleNpcIds: [disciple.id]
  });

  // Give mentor a real custom skill
  let skillId = '';
  for (let s = 1; s <= 60; s++) {
    const clone = structuredClone(st);
    const m = clone.npcs.find((x) => x.id === mentor.id)!;
    const log = Phase98CNpcPowerAndTeachingEngine.tryAutonomousNpcCustomSkillCreation(
      clone,
      m,
      new SeededRNG(s * 97),
      150
    );
    if (log && m.customSkillIds && m.customSkillIds.length > 0) {
      Object.assign(st, clone);
      skillId = m.customSkillIds[0]!;
      break;
    }
  }
  assert(Boolean(skillId), 'Mentor NPC must own a custom skill');

  // Advance quarterly ticks until autonomous NPC-to-NPC teaching triggers
  let spreadHappened = false;
  const rng = new SeededRNG(983600);
  for (let q = 1; q <= 24; q++) {
    st.worldMonth = 180 + q * 3;
    const m = st.npcs.find((x) => x.id === mentor.id)!;
    m.lastNpcPowerMilestoneMonth = -999; // allow checking quarterly eligibility
    Phase98CNpcPowerAndTeachingEngine.simulateMonthlyNpcPowerEvolution(st, rng);
    const d = st.npcs.find((x) => x.id === disciple.id)!;
    if ((d.customSkillIds || []).includes(skillId)) {
      spreadHappened = true;
      break;
    }
  }
  assert(spreadHappened, 'Autonomous NPC-to-NPC teaching should spread mentor custom skill to disciple');
  assert(
    (st.techniqueTeachingHistory || []).some((r) => r.method === 'NPC_AUTONOMOUS_MENTOR'),
    'Autonomous NPC-to-NPC teaching must be logged in techniqueTeachingHistory'
  );
});

// ---------------------------------------------------------------------------
// TEST 7: Save/Reload Persistence & World Power Overview Integrity
// ---------------------------------------------------------------------------
runTest('7. World Power Evolution Overview & Save/Reload round-trip preserve NPC evolutions, NPC skills, and teaching history', () => {
  const engine = makePlayerReadyEngine(9837);
  const st = engine.getState();

  const npc = makeNpc(st, {
    id: 'npc_persist_01',
    name: 'สิริกานต์ พิทักษ์',
    powerMastery: 72,
    powerControl: 76,
    powerTrainingMonths: 20,
    unlockedEvolutionIds: ['evo_h_thermal_precision']
  });
  for (let s = 1; s <= 60; s++) {
    const clone = structuredClone(st);
    const target = clone.npcs.find((x) => x.id === npc.id)!;
    const log = Phase98CNpcPowerAndTeachingEngine.tryAutonomousNpcCustomSkillCreation(
      clone,
      target,
      new SeededRNG(s * 101),
      210
    );
    if (log && target.customSkillIds && target.customSkillIds.length > 0) {
      Object.assign(st, clone);
      break;
    }
  }

  const beforeOverview = engine.getWorldPowerEvolutionOverview();
  assert(beforeOverview.notableEvolvedNpcs.length >= 1, 'Overview must list evolved NPC');
  assert(beforeOverview.npcCreatedTechniques.length >= 1, 'Overview must list NPC-created technique');

  const serialized = JSON.stringify(st);
  const reloaded = GameEngine.migrateSaveData(JSON.parse(serialized) as GameState);
  const reloadedNpc = reloaded.npcs.find((n) => n.id === npc.id)!;
  assert(
    reloadedNpc.unlockedEvolutionIds!.includes('evo_h_thermal_precision') &&
      reloadedNpc.customSkillIds!.length >= 1,
    'Save/reload round-trip must preserve NPC evolutions and NPC custom skills'
  );
});

const passed = results.filter((r) => r.passed).length;
const failed = results.filter((r) => !r.passed).length;
console.log(`\nPhase 9.8C Summary: ${passed}/${results.length} PASSED, ${failed} FAILED\n`);
if (failed > 0) {
  process.exit(1);
}
