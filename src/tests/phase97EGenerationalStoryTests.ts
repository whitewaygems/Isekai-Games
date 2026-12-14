/**
 * PHASE 9.7E — GENERATIONAL EVENTS, MULTI-GENERATION STORY CHAINS,
 * ANCESTOR REPUTATION, FEUDS/ALLIANCES & HISTORICAL WORLD SHIFTS TEST SUITE
 *
 * Run via: npx tsx src/tests/phase97EGenerationalStoryTests.ts
 */

import { GameEngine } from '../engine/GameEngine';
import { Phase88SaveAndSettingsEngine } from '../engine/Phase88SaveAndSettingsEngine';
import { Phase97GenerationalEngine } from '../engine/Phase97GenerationalEngine';
import { Phase97EGenerationalStoryEngine } from '../engine/Phase97EGenerationalStoryEngine';
import { GameState, NPCEntity } from '../types/game';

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
  ageYears = 35
): GameEngine {
  const engine = new GameEngine();
  const init = engine.createNewLifeState(world, seed, name, 'male');
  engine.loadState(init);
  if (world === 'isekai') {
    engine.completeIsekaiPrologue();
  }
  const st = engine.getState();
  st.tick = ageYears * 12;
  st.worldMonth = st.tick;
  st.world.worldMonth = st.tick;
  st.character.ageMonths = ageYears * 12;
  st.character.birthWorldMonth = 0;
  st.character.stats.money = 25000;
  st.character.stats.int = 75;
  st.character.stats.fame = 65;
  st.character.stats.str = 70;
  st.character.stats.sense = 70;
  st.character.stats.mana = 75;
  st.character.rank = 'A';
  st.character.awakened = true;
  st.character.awakeningStage = 'AWAKENED';
  st.character.powerUsageStatus = 'ACTIVE';
  st.world.firstGateOpened = world === 'hunter';
  Phase97GenerationalEngine.ensurePhase97State(st);
  return engine;
}

function addChildNpc(
  state: GameState,
  opts: { id: string; name: string; ageMonths: number; parentIds: string[] }
): NPCEntity {
  const npc: NPCEntity = {
    id: opts.id,
    name: opts.name,
    gender: 'female',
    ageMonths: opts.ageMonths,
    birthWorldMonth: state.tick - opts.ageMonths,
    maxLifespanMonths: 85 * 12,
    role: 'child',
    affection: 85,
    trust: 85,
    respect: 80,
    conflict: 0,
    familiarity: 90,
    stats: { power: 55, int: 68, vit: 60, wealth: 45, fame: 30, health: 100 },
    traits: ['trait_quick_learner'],
    careerId: opts.ageMonths < 180 ? 'career_child' : 'career_mage_novice',
    careerName: opts.ageMonths < 180 ? 'เยาวชนในครอบครัว' : 'นักการทูตแห่งราชอาณาจักร',
    rank: 'B',
    factionId: 'none',
    factionName: state.world.kingdomOrNationName,
    goals: 'สืบสานเกียรติยศของตระกูล',
    memory: [],
    alive: true,
    location: state.world.primaryCityName,
    inParty: false,
    tier: 1,
    knownToPlayer: true,
    race: state.character.race,
    familyBackground: 'บุตรแห่งตระกูล',
    hiddenPotential: 76,
    awakened: opts.ageMonths >= 144,
    learnedSkillIds: [],
    skillMasteryMap: {},
    parentIds: opts.parentIds,
    childrenIds: [],
  };
  state.npcs.push(npc);
  if (state.npcRegistry) state.npcRegistry[npc.id] = npc;
  return npc;
}

// ============================================================================
// TEST E01: Zero Fake Ancestors in Gen 1 -> Real Ancestor Reputation in Gen 2
// ============================================================================
runTest(
  'E01',
  'Gen 1 starts with ZERO fake ancestors/feuds, and Gen 2 inherits honest Ancestor Reputation from real Gen 1 deeds',
  () => {
    const engine = createAdultEngine('isekai', 97501, 'อาร์เธอร์ เซราฟิน', 55);
    const st = engine.getState();

    const gen1Overview = engine.getGenerationalOverview();
    assert(
      gen1Overview.ancestorReputation.ancestorEntries.length === 0 &&
        gen1Overview.ancestorReputation.dominantLegacyTone === 'EMERGING_FAMILY',
      'Gen 1 must have 0 fake ancestors and EMERGING_FAMILY tone'
    );
    assert(gen1Overview.houseRelations.length === 0, 'Gen 1 must start with 0 fake feuds/alliances');

    // Perform real heroic alliance deed
    const targetFaction = st.world.factions[0];
    assert(Boolean(targetFaction), 'World must have at least 1 real faction');
    const allyRes = engine.performDynastyDiplomacy(targetFaction.id, 'FORGE_ALLIANCE');
    assert(allyRes.success, `Alliance failed: ${allyRes.message}`);

    const child = addChildNpc(st, {
      id: 'npc_e01_child',
      name: 'เซเลสต์ เซราฟิน',
      ageMonths: 24 * 12,
      parentIds: [st.character.characterId!],
    });
    st.childrenIds = [child.id];

    Phase97GenerationalEngine.resolveDeathOnce(st);
    const xfer = engine.transferToSuccessor(child.id);
    assert(xfer.success, `Transfer failed: ${xfer.error}`);

    const gen2Overview = engine.getGenerationalOverview();
    assert(
      gen2Overview.ancestorReputation.ancestorEntries.length === 1 &&
        gen2Overview.ancestorReputation.ancestorEntries[0].name === 'อาร์เธอร์ เซราฟิน',
      'Gen 2 must have exactly 1 real ancestor entry (Gen 1)'
    );
    assert(
      gen2Overview.ancestorReputation.aggregateAncestorBonus > 0,
      `Expected positive Ancestor Reputation bonus, got ${gen2Overview.ancestorReputation.aggregateAncestorBonus}`
    );
    assert(
      gen2Overview.ancestorReputation.dominantLegacyTone !== 'CONTROVERSIAL_SHADOW',
      `Heroic Gen 1 should not produce CONTROVERSIAL_SHADOW, got ${gen2Overview.ancestorReputation.dominantLegacyTone}`
    );
  }
);

// ============================================================================
// TEST E02: Family Feuds & Alliances Persist Across Generations + Diplomacy Rules
// ============================================================================
runTest(
  'E02',
  'House Feuds & Alliances persist across generations, enforce reconciliation before alliance on BLOOD_FEUD, and sync factions',
  () => {
    const engine = createAdultEngine('isekai', 97502, 'ลอร์ด มัลคอม', 50);
    const st = engine.getState();
    const fac = st.world.factions[0];

    // Declare rivalry twice to reach BLOOD_FEUD (-90)
    assert(engine.performDynastyDiplomacy(fac.id, 'DECLARE_RIVALRY').success, 'Rivalry 1 failed');
    assert(engine.performDynastyDiplomacy(fac.id, 'DECLARE_RIVALRY').success, 'Rivalry 2 failed');

    const rel1 = st.dynastyOverview!.houseRelations!.find((r) => r.targetEntityId === fac.id);
    assert(rel1?.status === 'BLOOD_FEUD', `Expected BLOOD_FEUD, got ${rel1?.status}`);

    // Direct alliance while in BLOOD_FEUD must be blocked!
    const blockedAlly = engine.performDynastyDiplomacy(fac.id, 'FORGE_ALLIANCE');
    assert(!blockedAlly.success, 'Must require reconciliation before forging alliance during BLOOD_FEUD');

    const child = addChildNpc(st, {
      id: 'npc_e02_heir',
      name: 'ดาเรียน มัลคอม',
      ageMonths: 25 * 12,
      parentIds: [st.character.characterId!],
    });
    st.childrenIds = [child.id];

    Phase97GenerationalEngine.resolveDeathOnce(st);
    assert(engine.transferToSuccessor(child.id).success, 'Transfer failed');

    const st2 = engine.getState();
    const rel2 = st2.dynastyOverview!.houseRelations!.find((r) => r.targetEntityId === fac.id);
    assert(
      rel2?.status === 'BLOOD_FEUD' && rel2.generationsPersisted === 2,
      `Feud must persist to Gen 2 with generationsPersisted=2, got status=${rel2?.status}, gens=${rel2?.generationsPersisted}`
    );

    // Gen 2 reconciles multiple times -> moves out of BLOOD_FEUD cleanly
    st2.character.stats.money = 5000;
    assert(engine.performDynastyDiplomacy(fac.id, 'SEEK_RECONCILIATION').success, 'Reconcile 1 failed');
    assert(engine.performDynastyDiplomacy(fac.id, 'SEEK_RECONCILIATION').success, 'Reconcile 2 failed');
    assert(
      rel2!.status !== 'BLOOD_FEUD',
      `Reconciliation should lift BLOOD_FEUD, got ${rel2!.status} (${rel2!.standingScore})`
    );
  }
);

// ============================================================================
// TEST E03: Multi-Generation Story Chain (Seed Gen 1 -> Choice Event Gen 2 -> Complete)
// ============================================================================
runTest(
  'E03',
  'Multi-Generation Story Chain triggers valid Thai Choice Popup in Gen 2 (zero placeholders/Chinese) & advances to COMPLETED',
  () => {
    const engine = createAdultEngine('isekai', 97503, 'ดยุค โรนัน', 54);
    const st = engine.getState();
    const fac = st.world.factions[0];

    // Seed CHAIN_ANCESTRAL_OATH via alliance in Gen 1
    assert(engine.performDynastyDiplomacy(fac.id, 'FORGE_ALLIANCE').success, 'Alliance failed');
    const chain = st.dynastyOverview!.generationalStoryChains!.find(
      (c) => c.chainId === 'CHAIN_ANCESTRAL_OATH'
    );
    assert(Boolean(chain) && chain!.currentStage === 1, 'CHAIN_ANCESTRAL_OATH should seed at stage 1');

    const child = addChildNpc(st, {
      id: 'npc_e03_heir',
      name: 'อาเดล โรนัน',
      ageMonths: 22 * 12,
      parentIds: [st.character.characterId!],
    });
    st.childrenIds = [child.id];

    Phase97GenerationalEngine.resolveDeathOnce(st);
    assert(engine.transferToSuccessor(child.id).success, 'Transfer failed');

    const st2 = engine.getState();
    st2.tick += 24;
    st2.worldMonth = st2.tick;
    st2.character.ageMonths += 24;

    // Trigger Stage 2 interactive popup
    const ev2 = Phase97EGenerationalStoryEngine.tryBuildMonthlyGenerationalEvent(st2);
    assert(Boolean(ev2) && ev2!.eventId.includes('CHAIN_ANCESTRAL_OATH'), 'Stage 2 popup must instantiate');
    assert(
      !/\{[a-zA-Z0-9_.]+\}/.test(ev2!.title + ev2!.renderedDescription),
      'Event text must contain ZERO raw placeholders'
    );
    assert(
      !/[\u4e00-\u9fff]/.test(ev2!.title + ev2!.renderedDescription),
      'Event text must contain ZERO Chinese characters'
    );

    // Resolve Stage 2 via GameEngine.selectEventChoice
    st2.pendingEvent = ev2;
    const pick2 = engine.selectEventChoice(ev2!.choices[0].choice.id);
    assert(pick2.success, `Stage 2 choice resolution failed: ${pick2.message}`);
    const chAfter2 = st2.dynastyOverview!.generationalStoryChains!.find(
      (c) => c.chainId === 'CHAIN_ANCESTRAL_OATH'
    )!;
    assert(
      chAfter2.currentStage === 2 && chAfter2.participatingGenerations.includes(2),
      `Expected Stage 2 with Gen 2 participation, got stage=${chAfter2.currentStage}`
    );

    // Advance 25 months -> Trigger & resolve Stage 3 -> COMPLETED!
    st2.tick += 25;
    st2.worldMonth = st2.tick;
    st2.character.ageMonths += 25;
    const ev3 = Phase97EGenerationalStoryEngine.tryBuildMonthlyGenerationalEvent(st2);
    assert(Boolean(ev3) && ev3!.eventId.includes('_s3_'), 'Stage 3 finale popup must instantiate');
    st2.pendingEvent = ev3;
    const pick3 = engine.selectEventChoice(ev3!.choices[0].choice.id);
    assert(pick3.success, `Stage 3 choice resolution failed: ${pick3.message}`);
    assert(
      chAfter2.status === 'COMPLETED' && Boolean(chAfter2.finalOutcomeThai),
      `Expected COMPLETED chain after Stage 3, got ${chAfter2.status}`
    );
  }
);

// ============================================================================
// TEST E04: Ancestor Echo Age Gate (<15 Blocked) & Non-Repeating Per Generation
// ============================================================================
runTest(
  'E04',
  'Ancestor Consequence Echo strictly respects age >= 15 gate and echoes at most once per generation',
  () => {
    const engine = createAdultEngine('isekai', 97504, 'ไคเลอร์ วินด์', 48);
    const st = engine.getState();
    Phase97EGenerationalStoryEngine.recordConsequenceMemory(st, {
      category: 'HEROIC_DEED',
      polarity: 'POSITIVE',
      titleThai: 'การปกป้องกำแพงเมืองเหนือ',
      detailThai: 'ไคเลอร์ยืนหยัดต้านภัยพิบัติช่วยชีวิตชาวเมืองจำนวนมาก',
      impactWeight: 8,
    });

    // Transfer to an 8-year-old child first -> MUST block generational popup!
    const youngChild = addChildNpc(st, {
      id: 'npc_e04_kid',
      name: 'มิลล่า วินด์',
      ageMonths: 8 * 12,
      parentIds: [st.character.characterId!],
    });
    st.childrenIds = [youngChild.id];

    Phase97GenerationalEngine.resolveDeathOnce(st);
    assert(engine.transferToSuccessor(youngChild.id).success, 'Transfer to 8yo failed');

    const st2 = engine.getState();
    const blockedEv = Phase97EGenerationalStoryEngine.tryBuildMonthlyGenerationalEvent(st2);
    assert(blockedEv === null, 'Generational event MUST be blocked while character age < 15');

    // Age child to 16 -> echo fires!
    st2.tick += 8 * 12;
    st2.worldMonth = st2.tick;
    st2.character.ageMonths = 16 * 12;
    const echoEv = Phase97EGenerationalStoryEngine.tryBuildMonthlyGenerationalEvent(st2);
    assert(Boolean(echoEv) && echoEv!.eventId.startsWith('p97e_echo_'), 'Ancestor echo should trigger at age 16');

    st2.pendingEvent = echoEv;
    assert(engine.selectEventChoice(echoEv!.choices[0].choice.id).success, 'Echo choice failed');

    // Advance 18 months -> same memory must NOT echo again in Gen 2!
    st2.tick += 18;
    st2.worldMonth = st2.tick;
    st2.character.ageMonths += 18;
    const secondTry = Phase97EGenerationalStoryEngine.tryBuildMonthlyGenerationalEvent(st2);
    assert(
      !secondTry || !secondTry.eventId.startsWith('p97e_echo_'),
      'Same ancestor memory must NEVER echo twice in the same generation'
    );
  }
);

// ============================================================================
// TEST E05: Hunter World Era & Story Chain Strict First-Gate Isolation
// ============================================================================
runTest(
  'E05',
  'Hunter World stays in Pre-Gate Era & blocks Gate Story Chain until First Gate opens, then progresses eras monotonically',
  () => {
    const engine = createAdultEngine('hunter', 97505, 'ธันวา นครา', 10);
    const st = engine.getState();
    st.world.firstGateOpened = false;
    st.dynastyOverview!.worldEraChronicle = undefined;
    Phase97EGenerationalStoryEngine.ensurePhase97EState(st);

    // Pre-Gate check
    Phase97EGenerationalStoryEngine.processMonthlyHistoricalWorldShifts(st);
    Phase97EGenerationalStoryEngine.maybeSeedStoryChains(st);
    assert(
      st.dynastyOverview!.worldEraChronicle!.currentEraId === 'ERA_HUNTER_PRE_GATE',
      'Pre-Gate Hunter world must stay in ERA_HUNTER_PRE_GATE'
    );
    assert(
      !st.dynastyOverview!.generationalStoryChains!.some(
        (c) => c.chainId === 'CHAIN_HUNTER_GATE_CHRONICLE'
      ),
      'CHAIN_HUNTER_GATE_CHRONICLE must NOT seed before First Gate'
    );

    // Open First Gate at World Month 144 -> shifts cleanly to Awakening Dawn
    st.tick = 144;
    st.worldMonth = 144;
    st.world.firstGateOpened = true;
    st.worldMilestones!.firstGateTriggered = true;
    st.worldMilestones!.firstGateOpenedWorldMonth = 144;
    const logs1 = Phase97EGenerationalStoryEngine.processMonthlyHistoricalWorldShifts(st);
    assert(
      st.dynastyOverview!.worldEraChronicle!.currentEraId === 'ERA_HUNTER_AWAKENING_DAWN' &&
        logs1.length >= 1,
      'Opening First Gate must transition to ERA_HUNTER_AWAKENING_DAWN'
    );

    // 25 years after First Gate -> shifts to Ether Industry Era (idempotent!)
    st.tick = 144 + 25 * 12;
    st.worldMonth = st.tick;
    const logs2 = Phase97EGenerationalStoryEngine.processMonthlyHistoricalWorldShifts(st);
    const logs2Repeat = Phase97EGenerationalStoryEngine.processMonthlyHistoricalWorldShifts(st);
    assert(
      st.dynastyOverview!.worldEraChronicle!.currentEraId === 'ERA_HUNTER_ETHER_INDUSTRY' &&
        logs2.length >= 1 &&
        logs2Repeat.length === 0,
      'Era transition must occur once and never repeat'
    );

    // Now Gate Story Chain can seed honestly!
    Phase97EGenerationalStoryEngine.maybeSeedStoryChains(st);
    assert(
      st.dynastyOverview!.generationalStoryChains!.some(
        (c) => c.chainId === 'CHAIN_HUNTER_GATE_CHRONICLE'
      ),
      'Post-Gate high-rank Hunter should seed CHAIN_HUNTER_GATE_CHRONICLE'
    );
  }
);

// ============================================================================
// TEST E06: Isekai Century & Era Progression Preserved Across Successor Transfer
// ============================================================================
runTest(
  'E06',
  'Isekai Historical World Shifts & Century Milestones advance across 120+ years and NEVER reset on transfer',
  () => {
    const engine = createAdultEngine('isekai', 97506, 'เอลาร่า ซอล', 30);
    const st = engine.getState();

    // Advance world to Year 30 -> Era 2
    st.tick = 30 * 12;
    st.worldMonth = st.tick;
    Phase97EGenerationalStoryEngine.processMonthlyHistoricalWorldShifts(st);
    assert(
      st.dynastyOverview!.worldEraChronicle!.currentEraId === 'ERA_ISEKAI_ARCANE_EXPANSION',
      'Year 30 should reach ERA_ISEKAI_ARCANE_EXPANSION'
    );

    // Transfer to Gen 2 -> Era history MUST remain intact!
    const child = addChildNpc(st, {
      id: 'npc_e06_gen2',
      name: 'ลิออน ซอล',
      ageMonths: 20 * 12,
      parentIds: [st.character.characterId!],
    });
    st.childrenIds = [child.id];
    Phase97GenerationalEngine.resolveDeathOnce(st);
    assert(engine.transferToSuccessor(child.id).success, 'Transfer failed');

    const st2 = engine.getState();
    assert(
      st2.dynastyOverview!.worldEraChronicle!.currentEraId === 'ERA_ISEKAI_ARCANE_EXPANSION' &&
        st2.dynastyOverview!.worldEraChronicle!.eraHistory.length === 2,
      'Era history must persist unbroken after transfer'
    );

    // Advance to World Year 115 -> Magitech Age + Century 1 milestone!
    st2.tick = 115 * 12;
    st2.worldMonth = st2.tick;
    const logsCentury = Phase97EGenerationalStoryEngine.processMonthlyHistoricalWorldShifts(st2);
    assert(
      st2.dynastyOverview!.worldEraChronicle!.currentEraId === 'ERA_ISEKAI_MAGITECH_AGE',
      'Year 115 should reach ERA_ISEKAI_MAGITECH_AGE'
    );
    assert(
      st2.dynastyOverview!.worldEraChronicle!.centuryMilestonesLogged.includes(1) &&
        logsCentury.some((l) => l.includes('ศตวรรษที่ 1')),
      'Year 115 must log Century 1 historical milestone'
    );
  }
);

// ============================================================================
// TEST E07: Estate Dispute Scandal Automatically Feeds Phase 9.7E Memory
// ============================================================================
runTest(
  'E07',
  'Disinheriting a close living heir on a large estate records a real DYNASTY_SCANDAL in Phase 9.7E generationalMemory',
  () => {
    const engine = createAdultEngine('isekai', 97507, 'คหบดี วิคเตอร์', 65);
    const st = engine.getState();
    st.character.stats.money = 60000;

    const childA = addChildNpc(st, {
      id: 'npc_e07_a',
      name: 'จูเลียน วิคเตอร์',
      ageMonths: 35 * 12,
      parentIds: [st.character.characterId!],
    });
    const childB = addChildNpc(st, {
      id: 'npc_e07_b',
      name: 'โซเฟีย วิคเตอร์',
      ageMonths: 32 * 12,
      parentIds: [st.character.characterId!],
    });
    st.childrenIds = [childA.id, childB.id];

    // Write valid will excluding Child B completely -> triggers Legal Heir Dispute at death
    const willRes = engine.updateWill({
      willMode: 'CUSTOM_SHARES',
      primaryHeirNpcId: childA.id,
      customHeirShares: [
        { heirNpcId: childA.id, sharePct: 100 },
        { heirNpcId: childB.id, sharePct: 0, isDisinherited: true },
      ],
    });
    assert(willRes.success, `Will update failed: ${willRes.message}`);

    Phase97GenerationalEngine.resolveDeathOnce(st);
    const hasScandal = st.dynastyOverview!.generationalMemory!.some(
      (m) => m.category === 'DYNASTY_SCANDAL' && m.polarity === 'NEGATIVE'
    );
    assert(hasScandal, 'Estate dispute must automatically record DYNASTY_SCANDAL in generationalMemory');
  }
);

// ============================================================================
// TEST E08: Atomic Slot Save & Reload Persistence of All Phase 9.7E Records
// ============================================================================
runTest(
  'E08',
  'All Phase 9.7E records persist intact across atomic generational transfer save & reload',
  () => {
    const slotInit = Phase88SaveAndSettingsEngine.createNewLifeInSlot(
      2,
      'isekai',
      97508,
      'คอร์เนเลียส แวนการ์ด',
      'male'
    );
    assert(slotInit.success && slotInit.record?.gameState && slotInit.commitToken, 'Slot init failed');

    const engine = new GameEngine();
    engine.loadState(slotInit.record!.gameState!);
    engine.completeIsekaiPrologue();
    const st = engine.getState();
    st.tick = 40 * 12;
    st.worldMonth = st.tick;
    st.character.ageMonths = 40 * 12;
    st.character.stats.money = 15000;
    st.character.stats.fame = 60;
    st.character.rank = 'A';

    Phase97EGenerationalStoryEngine.processMonthlyHistoricalWorldShifts(st);
    const fac = st.world.factions[0];
    assert(engine.performDynastyDiplomacy(fac.id, 'FORGE_ALLIANCE').success, 'Diplomacy failed');

    const child = addChildNpc(st, {
      id: 'npc_e08_heir',
      name: 'เอเวอลิน แวนการ์ด',
      ageMonths: 20 * 12,
      parentIds: [st.character.characterId!],
    });
    st.childrenIds = [child.id];

    Phase97GenerationalEngine.resolveDeathOnce(st);
    const preTransfer = structuredClone(engine.getState());
    assert(engine.transferToSuccessor(child.id).success, 'Transfer failed');

    const commit = Phase88SaveAndSettingsEngine.commitSuccessorTransferToSlot(
      2,
      engine.getState(),
      slotInit.commitToken!,
      preTransfer
    );
    assert(commit.success, `Commit failed: ${commit.error}`);

    const loaded = Phase88SaveAndSettingsEngine.loadSlot(2);
    assert(loaded.success && loaded.record.gameState, 'Reload failed');
    const dyn = loaded.record.gameState!.dynastyOverview!;
    assert(dyn.generationalMemory!.length >= 1, 'generationalMemory must persist across reload');
    assert(dyn.houseRelations!.length === 1, 'houseRelations must persist across reload');
    assert(dyn.generationalStoryChains!.length >= 1, 'generationalStoryChains must persist across reload');
    assert(
      dyn.worldEraChronicle!.currentEraId === 'ERA_ISEKAI_ARCANE_EXPANSION' &&
        dyn.worldEraChronicle!.eraHistory.length >= 2,
      'worldEraChronicle must persist across reload'
    );
    assert(
      dyn.ancestorReputation!.ancestorEntries.length === 1,
      'ancestorReputation must persist across reload'
    );
  }
);

console.log('======================================================');
console.log(
  `PHASE 9.7E GENERATIONAL STORY TESTS SUMMARY: ${passed}/${passed + failed} PASSED, ${failed} FAILED`
);
console.log('======================================================');
if (failed > 0) {
  process.exit(1);
}
