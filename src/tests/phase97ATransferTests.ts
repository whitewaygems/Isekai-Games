/**
 * PHASE 9.7A — AUTOMATED VERIFICATION SUITE
 * Generational Gameplay & Atomic Character Transfer
 *
 * Run with: npx tsx src/tests/phase97ATransferTests.ts
 */

import { GameEngine } from '../engine/GameEngine';
import { Phase88SaveAndSettingsEngine } from '../engine/Phase88SaveAndSettingsEngine';
import { Phase97GenerationalEngine } from '../engine/Phase97GenerationalEngine';
import { Phase6LifeEngine } from '../engine/Phase6LifeEngine';
import { TimeEngine } from '../engine/TimeEngine';
import { ContextualRealismEngine } from '../engine/ContextualRealismEngine';
import { SKILLS_DATA } from '../data/skills';
import { POWER_DEFINITIONS_CATALOG } from '../data/rpgCatalog';
import { ALL_EVENTS } from '../data/events';
import { GameState, NPCEntity } from '../types/game';

// ============================================================================
// IN-MEMORY STORAGE SHIM (Node / TSX Execution)
// ============================================================================
class MemoryStorage implements Storage {
  private store = new Map<string, string>();
  public failNextWrite = false;

  get length(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }

  getItem(key: string): string | null {
    return this.store.has(key) ? this.store.get(key)! : null;
  }

  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  setItem(key: string, value: string): void {
    if (this.failNextWrite) {
      this.failNextWrite = false;
      throw new Error('QuotaExceededError: Simulated storage write failure');
    }
    this.store.set(key, String(value));
  }
}

const mockStorage = new MemoryStorage();
(globalThis as unknown as { localStorage: Storage }).localStorage = mockStorage;

// Pick real catalog IDs so all skills & powers are 100% genuine game data
const REAL_ISEKAI_SKILL_1 = SKILLS_DATA.find((s) => s.world === 'isekai' || s.world === 'common')!;
const REAL_ISEKAI_SKILL_2 = SKILLS_DATA.find(
  (s) => (s.world === 'isekai' || s.world === 'common') && s.id !== REAL_ISEKAI_SKILL_1.id
)!;
const REAL_ISEKAI_POWER = POWER_DEFINITIONS_CATALOG.find((p) => p.worldType === 'isekai')!;
const REAL_HUNTER_POWER = POWER_DEFINITIONS_CATALOG.find((p) => p.worldType === 'hunter')!;

// ============================================================================
// TEST HARNESS
// ============================================================================
interface TestResult {
  id: string;
  name: string;
  passed: boolean;
  error?: string;
}

const results: TestResult[] = [];

function assert(condition: unknown, message: string): void {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

function runTest(id: string, name: string, fn: () => void): void {
  mockStorage.clear();
  mockStorage.failNextWrite = false;
  Phase88SaveAndSettingsEngine.resetAllGameData();
  try {
    fn();
    results.push({ id, name, passed: true });
    console.log(`✅ [${id}] ${name}`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    results.push({ id, name, passed: false, error: msg });
    console.error(`❌ [${id}] ${name}\n   -> ${msg}`);
  }
}

function createEngine(
  world: 'isekai' | 'hunter',
  seed: number,
  customName?: string,
  gender?: 'male' | 'female'
): GameEngine {
  const engine = new GameEngine();
  const state = engine.createNewLifeState(world, seed, customName, gender);
  engine.loadState(state);
  return engine;
}

function simulateMonths(engine: GameEngine, months: number): {
  eventsTriggered: string[];
  ticksAdvanced: number;
} {
  const eventsTriggered: string[] = [];
  let ticksAdvanced = 0;

  for (let i = 0; i < months; i++) {
    const st = engine.getState();
    if (!st.character.alive || st.status === 'DEAD') break;

    if (st.isekaiPrologueActive) {
      engine.completeIsekaiPrologue();
    }
    if (st.generationIntroBanner && !st.generationIntroBanner.dismissed) {
      engine.dismissGenerationIntroBanner();
    }
    if (st.pendingEvent) {
      eventsTriggered.push(st.pendingEvent.eventId);
      const validChoice =
        st.pendingEvent.choices.find((c) => c.isAvailable !== false) ||
        st.pendingEvent.choices[0];
      if (validChoice) {
        engine.selectEventChoice(validChoice.choice.id);
      }
      engine.continueAfterChoiceOutcome();
    }
    if (st.lastOutcomeBanner) {
      engine.continueAfterChoiceOutcome();
    }

    const res = engine.advanceOneMonth();
    if (res.advanced) {
      ticksAdvanced += 1;
    }

    const after = engine.getState();
    if (after.pendingEvent) {
      eventsTriggered.push(after.pendingEvent.eventId);
      const validChoice =
        after.pendingEvent.choices.find((c) => c.isAvailable !== false) ||
        after.pendingEvent.choices[0];
      if (validChoice) {
        engine.selectEventChoice(validChoice.choice.id);
      }
      engine.continueAfterChoiceOutcome();
    }
    if (after.lastOutcomeBanner) {
      engine.continueAfterChoiceOutcome();
    }
  }

  return { eventsTriggered, ticksAdvanced };
}

// Helper: construct a schema-authentic NPCEntity inside a real GameState
function addRealisticDescendantNpc(
  state: GameState,
  overrides: Partial<NPCEntity> & { id: string; name: string; ageMonths: number; parentIds: string[] }
): NPCEntity {
  const birthWorldMonth = state.tick - overrides.ageMonths;
  const npc: NPCEntity = {
    id: overrides.id,
    name: overrides.name,
    gender: overrides.gender ?? 'female',
    ageMonths: overrides.ageMonths,
    maxLifespanMonths: overrides.maxLifespanMonths ?? 960,
    birthWorldMonth,
    role: overrides.role ?? 'child',
    affection: overrides.affection ?? 82,
    trust: overrides.trust ?? 80,
    respect: overrides.respect ?? 75,
    stats: overrides.stats ?? {
      power: 35,
      int: 44,
      vit: 36,
      wealth: 45,
      fame: 24,
      health: 90,
      sense: 38
    },
    traits: overrides.traits ?? ['ฉลาด', 'มุ่งมั่น'],
    careerId: overrides.careerId ?? 'isekai_mage',
    careerName: overrides.careerName ?? 'นักวิจัยมานา',
    rank: overrides.rank ?? 'NONE',
    factionId: overrides.factionId ?? 'faction_neutral',
    factionName:
      overrides.factionName ??
      (state.character.world === 'isekai' ? 'ชาวเมืองเอลโดรา' : 'สมาคมฮันเตอร์'),
    goals: overrides.goals ?? 'สานต่อปณิธานของครอบครัว',
    memory: overrides.memory ?? [],
    alive: overrides.alive ?? true,
    location: overrides.location ?? state.world.primaryCityName,
    inParty: overrides.inParty ?? false,
    awakened: overrides.awakened ?? false,
    powerDefinitionId: overrides.powerDefinitionId,
    parentIds: overrides.parentIds,
    spouseId: overrides.spouseId,
    childrenIds: overrides.childrenIds ?? [],
    monthlyIncome: overrides.monthlyIncome ?? 1800,
    learnedSkillIds: overrides.learnedSkillIds ?? [REAL_ISEKAI_SKILL_1.id],
    skillMasteryMap: overrides.skillMasteryMap ?? { [REAL_ISEKAI_SKILL_1.id]: 62 },
    skills: overrides.skills ?? [
      { id: REAL_ISEKAI_SKILL_1.id, name: REAL_ISEKAI_SKILL_1.name, level: 4 }
    ],
    hiddenPotential: overrides.hiddenPotential ?? 72,
    mana: overrides.mana ?? 42
  };
  state.npcs.push(npc);
  return npc;
}

// ============================================================================
// TEST 01: 78yo dies -> select existing 46yo daughter -> starts at age 46 (NOT 0)
// ============================================================================
runTest('T01', '78yo dies -> transfer to existing 46yo daughter -> starts at exact age 46', () => {
  const engine = createEngine('isekai', 1001, 'อาร์เธอร์ วาลอริส', 'male');
  engine.completeIsekaiPrologue();
  const state = engine.getState();

  state.tick = 936;
  state.worldMonth = 936;
  state.world.worldMonth = 936;
  state.character.birthWorldMonth = 0;
  state.character.ageMonths = 936;
  state.character.stats.money = 120000;
  const founderId = state.character.characterId!;

  const daughter = addRealisticDescendantNpc(state, {
    id: 'npc_daughter_elena',
    name: 'เอเลน่า วาลอริส',
    gender: 'female',
    ageMonths: 552, // 46 years, 0 months (month 1)
    parentIds: [founderId],
    careerName: 'จอมเวทหลวง',
    careerId: 'isekai_mage',
    rank: 'B',
    awakened: true,
    powerDefinitionId: REAL_ISEKAI_POWER.powerId
  });
  state.childrenIds = [daughter.id];

  state.character.deathCause = 'สิ้นอายุขัยด้วยความสงบในวัยชรา';
  state.character.deathTick = state.tick;
  Phase97GenerationalEngine.resolveDeathOnce(state);

  const candidates = engine.getEligibleSuccessors();
  assert(candidates.length === 1, `Expected 1 successor, got ${candidates.length}`);
  assert(candidates[0].npcId === daughter.id, 'Candidate should be daughter');
  assert(candidates[0].ageYears === 46, `Expected candidate age 46, got ${candidates[0].ageYears}`);

  const transferRes = engine.transferToSuccessor(daughter.id);
  assert(transferRes.success, `Transfer failed: ${transferRes.error}`);

  const nextState = engine.getState();
  assert(nextState.character.alive === true, 'Successor must be alive');
  assert(nextState.status === 'PLAYING', 'Status must be PLAYING');
  assert(nextState.character.name === 'เอเลน่า วาลอริส', 'Successor name mismatch');
  assert(nextState.character.ageMonths === 552, `Expected 552 months (age 46), got ${nextState.character.ageMonths}`);
  assert(TimeEngine.getAgeYears(nextState.character.ageMonths) === 46, 'Display age must be 46, not 0');
  assert(nextState.generationNumber === 2, `Expected generation 2, got ${nextState.generationNumber}`);
  assert(nextState.playbackMode === 'MANUAL', 'Auto Play must remain paused after transfer');
  assert(nextState.generationIntroBanner !== null && !nextState.generationIntroBanner?.dismissed, 'Generation intro banner must be displayed');
});

// ============================================================================
// TEST 02: World Month unchanged during transfer (0 months added, no duplicate tick)
// ============================================================================
runTest('T02', 'World Month & tick preserved verbatim during transfer (0 extra months, no World Genesis repeat)', () => {
  const engine = createEngine('hunter', 2002, 'คิม แทฮยอน', 'male');
  const state = engine.getState();
  state.tick = 720;
  state.worldMonth = 720;
  state.world.worldMonth = 720;
  state.world.firstGateOpened = true;
  state.worldMilestones!.firstGateTriggered = true;
  state.worldMilestones!.firstGateOpenedWorldMonth = 144;
  state.character.ageMonths = 720;
  const founderId = state.character.characterId!;
  const origWorldId = state.worldId;
  const origDynastyId = state.dynastyId;
  const origGenesisSeed = state.worldGenesis?.worldSeed;

  const son = addRealisticDescendantNpc(state, {
    id: 'npc_son_minho',
    name: 'คิม มินโฮ',
    gender: 'male',
    ageMonths: 360, // 30yo
    parentIds: [founderId],
    careerName: 'ฮันเตอร์แนวหน้า',
    careerId: 'hunter_combat',
    rank: 'A',
    awakened: true,
    powerDefinitionId: REAL_HUNTER_POWER.powerId
  });
  const bystander = state.npcs.find((n) => n.id !== son.id && n.alive)!;
  const bystanderAgeBefore = bystander.ageMonths;

  state.childrenIds = [son.id];
  Phase97GenerationalEngine.resolveDeathOnce(state);
  const res = engine.transferToSuccessor(son.id);
  assert(res.success, `Transfer failed: ${res.error}`);

  const after = engine.getState();
  assert(after.tick === 720, `Tick must stay 720, got ${after.tick}`);
  assert(after.worldMonth === 720, `worldMonth must stay 720, got ${after.worldMonth}`);
  assert(after.worldId === origWorldId, 'worldId must be preserved');
  assert(after.dynastyId === origDynastyId, 'dynastyId must be preserved');
  assert(after.worldGenesis?.worldSeed === origGenesisSeed, 'World Genesis must not re-run');
  assert(after.character.birthWorldMonth === 720 - 360, 'birthWorldMonth must equal worldMonth - ageMonths');

  const bystanderAfter = after.npcs.find((n) => n.id === bystander.id)!;
  assert(bystanderAfter.ageMonths === bystanderAgeBefore, 'Bystander NPC must NOT age during transfer');
});

// ============================================================================
// TEST 03: Stable characterId, zero duplicate NPC copy, predecessor archived
// ============================================================================
runTest('T03', 'Successor keeps exact NPC ID with zero duplicate NPC copy; predecessor archived as deceased NPC', () => {
  const engine = createEngine('isekai', 3003, 'ลูคัส เกรย์', 'male');
  engine.completeIsekaiPrologue();
  const state = engine.getState();
  state.tick = 600;
  state.worldMonth = 600;
  state.character.ageMonths = 600;
  const founderId = state.character.characterId!;
  const prevLifeId = state.lifeId;
  const prevSessionId = state.sessionId;

  const daughter = addRealisticDescendantNpc(state, {
    id: 'npc_daughter_claire',
    name: 'แคลร์ เกรย์',
    gender: 'female',
    ageMonths: 288, // 24yo
    parentIds: [founderId]
  });
  state.childrenIds = [daughter.id];

  Phase97GenerationalEngine.resolveDeathOnce(state);
  const res = engine.transferToSuccessor(daughter.id);
  assert(res.success, `Transfer failed: ${res.error}`);

  const after = engine.getState();
  assert(after.character.characterId === daughter.id, 'Active characterId must equal successor NPC id');
  assert(after.activeCharacterId === daughter.id, 'state.activeCharacterId must equal successor NPC id');
  assert(after.lifeId !== prevLifeId, 'lifeId must be newly generated');
  assert(after.sessionId !== prevSessionId, 'sessionId must be newly generated');

  const duplicateCopy = after.npcs.find((n) => n.id === daughter.id);
  assert(!duplicateCopy, 'Successor must be removed from state.npcs (zero duplicate NPC copy)');

  const archivedFounder = after.npcs.find((n) => n.id === founderId);
  assert(Boolean(archivedFounder), 'Predecessor must be archived in state.npcs with stable ID');
  assert(archivedFounder!.alive === false, 'Archived predecessor must be marked deceased');
  assert(archivedFounder!.role === 'parent', `Expected archived founder role 'parent' for daughter, got '${archivedFounder!.role}'`);
  assert(Boolean(after.dynastyOverview?.archivedCharactersById[founderId]), 'ArchivedPlayerSnapshot must exist');
});

// ============================================================================
// TEST 04: Retain exact skills, mastery, career, rank, stats, traits & family links
// ============================================================================
runTest('T04', 'Successor retains exact skills, mastery, career, rank, stats, traits, and rebound family relationships', () => {
  const engine = createEngine('isekai', 4004, 'เอ็ดเวิร์ด ไคลน์', 'male');
  engine.completeIsekaiPrologue();
  const state = engine.getState();
  state.tick = 780;
  state.worldMonth = 780;
  state.character.ageMonths = 780;
  const founderId = state.character.characterId!;

  const sonSpouse = addRealisticDescendantNpc(state, {
    id: 'npc_son_spouse',
    name: 'ลิเลียน ไคลน์',
    gender: 'female',
    ageMonths: 408,
    role: 'friend',
    parentIds: []
  });
  const grandChild = addRealisticDescendantNpc(state, {
    id: 'npc_grandchild_noah',
    name: 'โนอาห์ ไคลน์',
    gender: 'male',
    ageMonths: 108, // 9yo
    role: 'friend',
    parentIds: ['npc_son_marcus', sonSpouse.id]
  });
  const son = addRealisticDescendantNpc(state, {
    id: 'npc_son_marcus',
    name: 'มาร์คัส ไคลน์',
    gender: 'male',
    ageMonths: 432, // 36yo
    parentIds: [founderId],
    spouseId: sonSpouse.id,
    childrenIds: [grandChild.id],
    careerName: 'อัศวินองครักษ์',
    careerId: 'isekai_knight',
    rank: 'A',
    awakened: true,
    powerDefinitionId: REAL_ISEKAI_POWER.powerId,
    traits: ['กล้าหาญ', 'ซื่อสัตย์'],
    learnedSkillIds: [REAL_ISEKAI_SKILL_1.id, REAL_ISEKAI_SKILL_2.id],
    skillMasteryMap: {
      [REAL_ISEKAI_SKILL_1.id]: 84,
      [REAL_ISEKAI_SKILL_2.id]: 55
    },
    skills: [
      { id: REAL_ISEKAI_SKILL_1.id, name: REAL_ISEKAI_SKILL_1.name, level: 4 },
      { id: REAL_ISEKAI_SKILL_2.id, name: REAL_ISEKAI_SKILL_2.name, level: 3 }
    ],
    stats: { power: 68, vit: 64, int: 41, wealth: 62, fame: 45, health: 92, sense: 50 },
    hiddenPotential: 85
  });
  sonSpouse.spouseId = son.id;
  sonSpouse.childrenIds = [grandChild.id];
  state.childrenIds = [son.id];

  Phase97GenerationalEngine.resolveDeathOnce(state);
  const res = engine.transferToSuccessor(son.id);
  assert(res.success, `Transfer failed: ${res.error}`);

  const after = engine.getState();
  assert(after.character.careerId === 'isekai_knight', `Career mismatch: ${after.character.careerId}`);
  assert(after.character.rank === 'A', `Rank mismatch: ${after.character.rank}`);
  assert(after.character.stats.vit === 64 && after.character.stats.int === 41, `Stats mismatch: vit=${after.character.stats.vit}, int=${after.character.stats.int}`);
  assert(after.character.traits.includes('กล้าหาญ') && after.character.traits.includes('ซื่อสัตย์'), 'Traits must be preserved');

  const sk1 = after.character.skills.find((s) => s.id === REAL_ISEKAI_SKILL_1.id);
  const sk2 = after.character.skills.find((s) => s.id === REAL_ISEKAI_SKILL_2.id);
  assert(Boolean(sk1) && sk1!.mastery === 84, `Skill 1 mastery must be 84, got ${sk1?.mastery}`);
  assert(Boolean(sk2) && sk2!.mastery === 55, `Skill 2 mastery must be 55, got ${sk2?.mastery}`);

  const reboundSpouse = after.npcs.find((n) => n.id === sonSpouse.id)!;
  const reboundChild = after.npcs.find((n) => n.id === grandChild.id)!;
  assert(reboundSpouse.role === 'spouse', `Spouse role should be rebound to 'spouse', got '${reboundSpouse.role}'`);
  assert(reboundChild.role === 'child', `Grandchild should now be rebound to 'child', got '${reboundChild.role}'`);
  assert(after.childrenIds?.includes(grandChild.id), 'state.childrenIds must contain successor child');
  assert(
    after.playerFamily?.fatherId === founderId || after.playerFamily?.motherId === founderId,
    'state.playerFamily must link archived founder as parent (fatherId or motherId)'
  );
});

// ============================================================================
// TEST 05 & 06: 6yo Hunter grandchild in post-Gate world -> no age<12 inappropriate events;
// crossing age 12 does NOT re-trigger First Gate, ONLY evaluates personal Awakening
// ============================================================================
runTest('T05_06', '6yo Hunter grandchild in post-Gate world: zero age<12 violations & crossing age 12 evaluates personal Awakening without re-triggering First Gate', () => {
  const engine = createEngine('hunter', 5005, 'ปาร์ค จินอู', 'male');
  const state = engine.getState();

  state.tick = 720;
  state.worldMonth = 720;
  state.world.worldMonth = 720;
  state.world.firstGateOpened = true;
  state.worldMilestones = {
    worldGenesisCompleted: true,
    worldGenesisCompletedAtMonth: 0,
    firstGateTriggered: true,
    firstGateOpenedWorldMonth: 144,
    completedWorldMilestones: ['WORLD_FIRST_GATE']
  };
  if (state.milestoneFlags) {
    state.milestoneFlags.firstGateTriggered = true;
  }
  state.character.ageMonths = 720;
  const founderId = state.character.characterId!;

  const deceasedChild = addRealisticDescendantNpc(state, {
    id: 'npc_child_dead',
    name: 'ปาร์ค ซึงโฮ',
    gender: 'male',
    ageMonths: 420,
    alive: false,
    parentIds: [founderId],
    childrenIds: ['npc_grandchild_jiyeon']
  });
  const grandchild = addRealisticDescendantNpc(state, {
    id: 'npc_grandchild_jiyeon',
    name: 'ปาร์ค จียอน',
    gender: 'female',
    ageMonths: 72, // 6 years old
    role: 'friend',
    parentIds: [deceasedChild.id],
    careerName: 'นักเรียนประถม',
    careerId: 'child',
    rank: 'NONE',
    awakened: false,
    learnedSkillIds: [],
    skillMasteryMap: {},
    skills: [],
    stats: { power: 8, vit: 12, int: 14, wealth: 8, fame: 0, health: 95, sense: 10 }
  });
  state.childrenIds = [deceasedChild.id];

  Phase97GenerationalEngine.resolveDeathOnce(state);
  const candidates = engine.getEligibleSuccessors();
  assert(candidates.length === 1 && candidates[0].npcId === grandchild.id, 'Grandchild must be discovered via living-descendant BFS');
  assert(candidates[0].relationKind === 'grandchild', `Expected grandchild relation, got ${candidates[0].relationKind}`);

  const transferRes = engine.transferToSuccessor(grandchild.id);
  assert(transferRes.success, `Transfer failed: ${transferRes.error}`);

  const realPreGateEvent = ALL_EVENTS.find((e) => e.id === 'hunter_child_pre_gate_peace');
  assert(Boolean(realPreGateEvent), 'Real hunter_child_pre_gate_peace event must exist in catalog');
  const peaceCheck = ContextualRealismEngine.validateEventConsistency(
    engine.getState(),
    realPreGateEvent!
  );
  assert(!peaceCheck.valid, 'Pre-Gate peace event MUST be blocked in post-Gate world');

  assert(engine.getState().world.firstGateOpened === true, 'First Gate must remain open');
  assert(engine.getState().character.ageMonths === 72, 'Grandchild must start at 72 months (6yo)');
  assert(engine.getState().character.awakeningEvaluated === false, '6yo grandchild must not be evaluated for Awakening yet');

  let checkedBefore12 = 0;
  let firedFirstGateAgain = false;
  for (let m = 0; m < 73; m++) {
    const st = engine.getState();
    if (!st.character.alive) break;
    if (st.generationIntroBanner && !st.generationIntroBanner.dismissed) {
      engine.dismissGenerationIntroBanner();
    }
    const { eventsTriggered } = simulateMonths(engine, 1);
    for (const evId of eventsTriggered) {
      if (evId === 'hunter_milestone_age12') {
        firedFirstGateAgain = true;
      }
    }
    const cur = engine.getState();
    if (cur.character.ageMonths < 144) {
      checkedBefore12++;
      assert(!cur.character.awakened, `6-11yo grandchild should NOT awaken before age 12 (ageMonths=${cur.character.ageMonths})`);
      for (const evId of eventsTriggered) {
        assert(!evId.includes('dungeon') && !evId.includes('gate_raid'), `Under-12 child must never receive dungeon/raid event: ${evId}`);
      }
    }
  }

  const finalState = engine.getState();
  assert(checkedBefore12 >= 70, `Expected >=70 pre-12 checks, got ${checkedBefore12}`);
  assert(!firedFirstGateAgain, 'First Gate milestone event MUST NEVER fire a second time in the same world');
  assert(finalState.worldMilestones?.firstGateOpenedWorldMonth === 144, 'firstGateOpenedWorldMonth must remain original month 144');
  assert(finalState.character.ageMonths >= 144, `Expected grandchild to reach age 12+, got ${finalState.character.ageMonths}`);
  assert(finalState.character.awakeningEvaluated === true, 'Grandchild personal Awakening must be evaluated upon reaching age 12');
});

// ============================================================================
// TEST 07: Already-blessed Isekai & already-awakened Hunter successors NEVER re-roll power
// ============================================================================
runTest('T07', 'Already-blessed Isekai & already-awakened Hunter successors retain exact power without re-rolling across 12+ months', () => {
  // Part A: Isekai already-blessed 25yo successor
  const isekaiEng = createEngine('isekai', 7001, 'โรแลนด์ เดอ ลาครัวซ์', 'male');
  isekaiEng.completeIsekaiPrologue();
  const isekaiSt = isekaiEng.getState();
  isekaiSt.tick = 600;
  isekaiSt.worldMonth = 600;
  isekaiSt.character.ageMonths = 600;
  const fId = isekaiSt.character.characterId!;

  const blessedChild = addRealisticDescendantNpc(isekaiSt, {
    id: 'npc_isekai_blessed_son',
    name: 'เซบาสเตียน เดอ ลาครัวซ์',
    gender: 'male',
    ageMonths: 300, // 25yo
    parentIds: [fId],
    awakened: true,
    powerDefinitionId: REAL_ISEKAI_POWER.powerId,
    rank: 'A'
  });
  isekaiSt.childrenIds = [blessedChild.id];
  Phase97GenerationalEngine.resolveDeathOnce(isekaiSt);
  const trA = isekaiEng.transferToSuccessor(blessedChild.id);
  assert(trA.success, `Isekai transfer failed: ${trA.error}`);

  const afterA = isekaiEng.getState();
  assert(afterA.character.blessingEvaluated === true, 'blessingEvaluated must be true for already-blessed successor');
  assert(afterA.character.awakeningEvaluated === true, 'awakeningEvaluated must be true');
  assert(afterA.character.powerDefinitionId === REAL_ISEKAI_POWER.powerId, 'Exact Isekai powerDefinitionId must be preserved');
  const origBlessingId = afterA.character.blessingId;

  const simA = simulateMonths(isekaiEng, 14);
  assert(!simA.eventsTriggered.includes('isekai_milestone_age12'), 'Age 12 Blessing event must not re-fire for already-blessed successor');
  assert(isekaiEng.getState().character.powerDefinitionId === REAL_ISEKAI_POWER.powerId, 'Blessing powerDefinitionId must not be re-rolled');
  assert(isekaiEng.getState().character.blessingId === origBlessingId, 'Blessing ID must not be re-rolled');

  // Part B: Hunter already-awakened 32yo successor
  const hunterEng = createEngine('hunter', 7002, 'ฮัน ซอจุน', 'male');
  const hunterSt = hunterEng.getState();
  hunterSt.tick = 720;
  hunterSt.worldMonth = 720;
  hunterSt.world.firstGateOpened = true;
  hunterSt.character.ageMonths = 720;
  const hfId = hunterSt.character.characterId!;

  const awakenedDaughter = addRealisticDescendantNpc(hunterSt, {
    id: 'npc_hunter_awakened_daughter',
    name: 'ฮัน ยูนา',
    gender: 'female',
    ageMonths: 384, // 32yo
    parentIds: [hfId],
    awakened: true,
    powerDefinitionId: REAL_HUNTER_POWER.powerId,
    rank: 'S'
  });
  hunterSt.childrenIds = [awakenedDaughter.id];
  Phase97GenerationalEngine.resolveDeathOnce(hunterSt);
  const trB = hunterEng.transferToSuccessor(awakenedDaughter.id);
  assert(trB.success, `Hunter transfer failed: ${trB.error}`);

  const afterB = hunterEng.getState();
  assert(afterB.character.awakened === true, 'Awakened status must be preserved');
  assert(afterB.character.awakeningEvaluated === true, 'awakeningEvaluated must be true');
  assert(afterB.character.powerDefinitionId === REAL_HUNTER_POWER.powerId, 'Exact Hunter powerDefinitionId must be preserved');

  simulateMonths(hunterEng, 14);
  assert(hunterEng.getState().character.powerDefinitionId === REAL_HUNTER_POWER.powerId, 'Hunter awakening must not be re-rolled');
});

// ============================================================================
// TEST 08 & 09: Multi-heir estate share (only legal share) + Idempotent Death/Inheritance
// ============================================================================
runTest('T08_09', 'Multi-heir estate split grants ONLY legal share to chosen successor; duplicate death/inheritance calls never double-distribute', () => {
  const engine = createEngine('isekai', 8008, 'วิกเตอร์ มอร์แกน', 'male');
  engine.completeIsekaiPrologue();
  const state = engine.getState();
  state.tick = 780;
  state.worldMonth = 780;
  state.character.ageMonths = 780;
  state.character.stats.money = 300000;
  state.debts = [];
  const founderId = state.character.characterId!;

  const c1 = addRealisticDescendantNpc(state, { id: 'npc_c1', name: 'มอร์แกน หนึ่ง', ageMonths: 420, parentIds: [founderId], stats: { power: 20, vit: 20, int: 20, wealth: 30 }, monthlyIncome: 1000 });
  const c2 = addRealisticDescendantNpc(state, { id: 'npc_c2', name: 'มอร์แกน สอง', ageMonths: 396, parentIds: [founderId], stats: { power: 20, vit: 20, int: 20, wealth: 30 }, monthlyIncome: 1000 });
  const c3 = addRealisticDescendantNpc(state, { id: 'npc_c3', name: 'มอร์แกน สาม', ageMonths: 372, parentIds: [founderId], stats: { power: 20, vit: 20, int: 20, wealth: 30 }, monthlyIncome: 1000 });
  state.childrenIds = [c1.id, c2.id, c3.id];

  state.inheritancePlan = {
    primaryHeirNpcId: c1.id,
    primaryHeirName: c1.name,
    distributionRule: 'EQUAL_FAMILY'
  };

  Phase97GenerationalEngine.resolveDeathOnce(state);
  const firstCashToC3 =
    state.inheritancePlan.executedAtDeath?.distributions.find((d) => d.heirNpcId === c3.id)?.cashReceived ?? 0;
  const firstLegacyCount = state.generationHistory?.length ?? 0;

  // Call again -> must be strictly idempotent!
  Phase97GenerationalEngine.resolveDeathOnce(state);
  Phase6LifeEngine.executeInheritanceOnDeath(state);
  const secondCashToC3 =
    state.inheritancePlan.executedAtDeath?.distributions.find((d) => d.heirNpcId === c3.id)?.cashReceived ?? 0;
  const secondLegacyCount = state.generationHistory?.length ?? 0;

  assert(firstCashToC3 > 0 && firstCashToC3 < 200000, `Expected ~1/3 share for c3, got ${firstCashToC3}`);
  assert(firstCashToC3 === secondCashToC3, 'Inheritance distribution must NEVER duplicate on repeated calls');
  assert(firstLegacyCount === 1 && secondLegacyCount === 1, 'GenerationHistoryEntry must NEVER duplicate');

  const personalCashC3 = Phase97GenerationalEngine.estimateNpcPersonalCash(c3);
  const transferRes = engine.transferToSuccessor(c3.id);
  assert(transferRes.success, `Transfer failed: ${transferRes.error}`);

  const after = engine.getState();
  const expectedMoney = personalCashC3 + firstCashToC3;
  assert(
    after.character.stats.money === expectedMoney,
    `Child #3 must receive personal (${personalCashC3}) + legal share (${firstCashToC3}) = ${expectedMoney}, got ${after.character.stats.money}`
  );
  assert(after.character.stats.money < 250000, 'Child #3 must NOT receive entire estate of 300,000');
});

// ============================================================================
// TEST 10: Zero living descendants -> no fake heirs, normal game end works
// ============================================================================
runTest('T10', 'Character with 0 living descendants returns empty successor list & rejects fabricated transfer', () => {
  const engine = createEngine('hunter', 1010, 'โซโล่ เกรย์', 'male');
  const state = engine.getState();
  state.tick = 600;
  state.worldMonth = 600;
  state.character.ageMonths = 600;
  state.childrenIds = [];

  Phase97GenerationalEngine.resolveDeathOnce(state);
  const candidates = engine.getEligibleSuccessors();
  assert(candidates.length === 0, `Expected 0 successors, got ${candidates.length}`);

  const fakeTransfer = engine.transferToSuccessor('fake_heir_999');
  assert(!fakeTransfer.success, 'Fake/non-existent successor transfer MUST be rejected');
  assert(engine.getState().status === 'DEAD', 'State must remain safely DEAD when transfer is rejected');
});

// ============================================================================
// TEST 11 & 12: Atomic Save/Reload across transfer + Stale Gen-1 Auto Save Rejection
// ============================================================================
runTest('T11_12', 'Atomic commitSuccessorTransferToSlot persists Gen 2 cleanly & rejects stale Gen-1 Auto Save token', () => {
  const createRes = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 1112, 'กษัตริย์อาร์เธอร์', 'male');
  assert(createRes.success && createRes.commitToken && createRes.record?.gameState, 'Slot 1 creation failed');

  const gen1Token = createRes.commitToken!;
  const engine = new GameEngine();
  engine.loadState(createRes.record!.gameState!);
  engine.completeIsekaiPrologue();

  const st = engine.getState();
  st.tick = 720;
  st.worldMonth = 720;
  st.character.ageMonths = 720;
  const founderId = st.character.characterId!;
  const daughter = addRealisticDescendantNpc(st, {
    id: 'npc_gen2_aria',
    name: 'อาเรีย อาร์เธอร์',
    ageMonths: 360,
    parentIds: [founderId],
    careerName: 'นักปราชญ์หลวง',
    rank: 'B'
  });
  st.childrenIds = [daughter.id];

  Phase97GenerationalEngine.resolveDeathOnce(st);
  const preTransferSnapshot = structuredClone(engine.getState());

  const tr = engine.transferToSuccessor(daughter.id);
  assert(tr.success, `Transfer failed: ${tr.error}`);

  const commitRes = Phase88SaveAndSettingsEngine.commitSuccessorTransferToSlot(
    1,
    engine.getState(),
    gen1Token,
    preTransferSnapshot
  );
  assert(commitRes.success && commitRes.commitToken, `Atomic slot commit failed: ${commitRes.error}`);
  const gen2Token = commitRes.commitToken!;

  assert(gen2Token.lifeId !== gen1Token.lifeId, 'Gen 2 lifeId must differ from Gen 1');
  assert(gen2Token.sessionId !== gen1Token.sessionId, 'Gen 2 sessionId must differ from Gen 1');
  assert(gen2Token.worldId === gen1Token.worldId, 'worldId must match across generations');
  assert(gen2Token.slotGeneration > gen1Token.slotGeneration, 'slotGeneration must increment');

  const staleRes = Phase88SaveAndSettingsEngine.saveToSlotWithResult(1, preTransferSnapshot, {
    commitToken: gen1Token,
    isAutoSave: true
  });
  assert(!staleRes.success && staleRes.rejectedStale === true, 'Stale Gen-1 Auto Save MUST be rejected');

  const reloaded = Phase88SaveAndSettingsEngine.loadSlot(1);
  assert(reloaded.success && reloaded.record.gameState, 'Reloading Gen 2 slot failed');
  assert(reloaded.record.status === 'ACTIVE', `Expected ACTIVE status, got ${reloaded.record.status}`);
  assert(reloaded.record.gameState!.character.name === 'อาเรีย อาร์เธอร์', 'Reloaded character must be Gen 2 daughter');
  assert(reloaded.record.gameState!.generationNumber === 2, 'Reloaded generationNumber must be 2');
  assert(reloaded.record.gameState!.worldMonth === 720, 'Reloaded worldMonth must be 720');
  assert(reloaded.record.metadata?.generationNumber === 2, 'SaveMetadata must reflect generation 2');
  assert(reloaded.record.metadata?.worldMonth === 720, 'SaveMetadata must reflect worldMonth 720');
});

// ============================================================================
// TEST 13 & 14: Delete generational save stays deleted + 3-slot isolation
// ============================================================================
runTest('T13_14', 'Deleting generational save stays permanently EMPTY & all 3 save slots remain isolated', () => {
  const s1 = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 1301, 'สล็อตหนึ่ง', 'male');
  const s2 = Phase88SaveAndSettingsEngine.createNewLifeInSlot(2, 'hunter', 1302, 'สล็อตสอง', 'female');
  const s3 = Phase88SaveAndSettingsEngine.createNewLifeInSlot(3, 'isekai', 1303, 'สล็อตสาม', 'male');
  assert(s1.success && s2.success && s3.success, 'All 3 slots should initialize cleanly');

  const eng2 = new GameEngine();
  eng2.loadState(s2.record!.gameState!);
  const st2 = eng2.getState();
  st2.tick = 480;
  st2.worldMonth = 480;
  st2.character.ageMonths = 480;
  const heir2 = addRealisticDescendantNpc(st2, {
    id: 'npc_slot2_heir',
    name: 'ทายาทสล็อตสอง',
    ageMonths: 240,
    parentIds: [st2.character.characterId!]
  });
  st2.childrenIds = [heir2.id];
  Phase97GenerationalEngine.resolveDeathOnce(st2);
  const pre2 = structuredClone(eng2.getState());
  assert(eng2.transferToSuccessor(heir2.id).success, 'Slot 2 transfer should succeed');
  const commit2 = Phase88SaveAndSettingsEngine.commitSuccessorTransferToSlot(2, eng2.getState(), s2.commitToken!, pre2);
  assert(commit2.success, 'Slot 2 commit should succeed');

  const del2 = Phase88SaveAndSettingsEngine.deleteSlotTransaction(2);
  assert(del2.success, 'Slot 2 delete should succeed');
  assert(Phase88SaveAndSettingsEngine.inspectSlot(2).status === 'EMPTY', 'Deleted Slot 2 must stay EMPTY');

  const resurrectAttempt = Phase88SaveAndSettingsEngine.saveToSlotWithResult(2, eng2.getState(), {
    commitToken: commit2.commitToken!,
    isAutoSave: true
  });
  assert(!resurrectAttempt.success && resurrectAttempt.rejectedStale, 'Deleted generational slot must never resurrect');
  assert(Phase88SaveAndSettingsEngine.inspectSlot(2).status === 'EMPTY', 'Slot 2 must still be EMPTY');

  assert(Phase88SaveAndSettingsEngine.inspectSlot(1).metadata?.characterName === 'สล็อตหนึ่ง', 'Slot 1 must remain isolated');
  assert(Phase88SaveAndSettingsEngine.inspectSlot(3).metadata?.characterName === 'สล็อตสาม', 'Slot 3 must remain isolated');
});

// ============================================================================
// TEST 15 & 18: Full Vertical Slice (Isekai & Hunter) — 12+ months post-transfer + Save/Reload
// ============================================================================
runTest('T15_18', 'Full vertical slice (Isekai & Hunter): transfer -> simulate 15 months (Auto x10 speed) -> save -> reload cleanly', () => {
  const worlds: Array<{ world: 'isekai' | 'hunter'; slot: 1 | 2; seed: number }> = [
    { world: 'isekai', slot: 1, seed: 1501 },
    { world: 'hunter', slot: 2, seed: 1502 }
  ];

  for (const cfg of worlds) {
    const createRes = Phase88SaveAndSettingsEngine.createNewLifeInSlot(cfg.slot, cfg.world, cfg.seed);
    assert(createRes.success && createRes.commitToken && createRes.record?.gameState, `Create ${cfg.world} failed`);

    const engine = new GameEngine();
    engine.loadState(createRes.record!.gameState!);
    if (cfg.world === 'isekai') engine.completeIsekaiPrologue();

    const st = engine.getState();
    st.tick = 600;
    st.worldMonth = 600;
    st.world.worldMonth = 600;
    if (cfg.world === 'hunter') {
      st.world.firstGateOpened = true;
      st.worldMilestones!.firstGateTriggered = true;
      st.worldMilestones!.firstGateOpenedWorldMonth = 144;
    }
    st.character.ageMonths = 600;
    const heir = addRealisticDescendantNpc(st, {
      id: `npc_heir_${cfg.world}`,
      name: cfg.world === 'isekai' ? 'ลิซ่า เอลโดรา' : 'จุนโฮ ฮันเตอร์',
      ageMonths: 264, // 22yo
      parentIds: [st.character.characterId!],
      awakened: true,
      powerDefinitionId: cfg.world === 'isekai' ? REAL_ISEKAI_POWER.powerId : REAL_HUNTER_POWER.powerId,
      rank: 'C'
    });
    st.childrenIds = [heir.id];

    Phase97GenerationalEngine.resolveDeathOnce(st);
    const preSnap = structuredClone(engine.getState());
    const tr = engine.transferToSuccessor(heir.id);
    assert(tr.success, `${cfg.world} transfer failed: ${tr.error}`);

    const commitRes = Phase88SaveAndSettingsEngine.commitSuccessorTransferToSlot(
      cfg.slot,
      engine.getState(),
      createRes.commitToken!,
      preSnap
    );
    assert(commitRes.success && commitRes.commitToken, `${cfg.world} commit failed`);

    engine.dismissGenerationIntroBanner();
    engine.setSpeedMultiplier(10);
    const sim = simulateMonths(engine, 15);
    assert(sim.ticksAdvanced === 15, `${cfg.world}: expected 15 advanced ticks, got ${sim.ticksAdvanced}`);

    const postSim = engine.getState();
    assert(postSim.tick === 615, `${cfg.world}: expected worldMonth 615, got ${postSim.tick}`);
    assert(postSim.character.ageMonths === 279, `${cfg.world}: expected ageMonths 279, got ${postSim.character.ageMonths}`);

    const saveRes = Phase88SaveAndSettingsEngine.saveToSlotWithResult(cfg.slot, postSim, {
      commitToken: commitRes.commitToken!,
      isAutoSave: false
    });
    assert(saveRes.success, `${cfg.world}: Gen 2 manual save failed: ${saveRes.error}`);

    const reloaded = Phase88SaveAndSettingsEngine.loadSlot(cfg.slot);
    assert(reloaded.success && reloaded.record.gameState, `${cfg.world}: Gen 2 reload failed`);
    assert(reloaded.record.gameState!.tick === 615, `${cfg.world}: reloaded tick mismatch`);
    assert(reloaded.record.gameState!.character.ageMonths === 279, `${cfg.world}: reloaded ageMonths mismatch`);
    assert(reloaded.record.gameState!.character.characterId === heir.id, `${cfg.world}: reloaded characterId mismatch`);
  }
});

// ============================================================================
// TEST 16: Main Story, Organizations (no auto-inherited leadership), Economy & Politics persist
// ============================================================================
runTest('T16', 'Main Story, Organizations (no auto-inherited leadership), Economy & Politics persist intact across transfer', () => {
  const engine = createEngine('isekai', 1600, 'แกรนด์มาสเตอร์ วาเลน', 'male');
  engine.completeIsekaiPrologue();
  const state = engine.getState();
  state.tick = 660;
  state.worldMonth = 660;
  state.character.ageMonths = 660;
  const founderId = state.character.characterId!;

  const mainStoryIdBefore = state.worldStory?.mainArcId;
  const mainStoryActBefore = state.worldStory?.currentAct;
  const economyMonthBefore = state.economy95?.lastProcessedMonth;
  const politicsEntitiesCountBefore = Object.keys(state.politics96?.entities || {}).length;

  const firstOrg = Object.values(state.organizations || {})[0];
  if (firstOrg) {
    firstOrg.leaderActorId = 'player';
    firstOrg.leaderName = state.character.name;
    if (!state.organizationMemberships) state.organizationMemberships = [];
    state.organizationMemberships.push({
      membershipId: 'mem_test_founder_leader',
      organizationId: firstOrg.organizationId,
      actorId: 'player',
      actorName: state.character.name,
      isPlayer: true,
      positionId: 'pos_leader',
      positionTitleThai: 'ผู้นำองค์กร',
      tierLevel: 5,
      isExecutive: true,
      isLeader: true,
      permissions: [],
      monthlySalary: 5000,
      ownershipSharePct: 100,
      joinedAtTick: 240,
      lastPromotedTick: 240,
      lastSalaryPaidTick: 659,
      performanceScore: 95,
      missionsCompleted: 12,
      status: 'ACTIVE',
      attitude: {
        personalRelationship: 100,
        trustInLeader: 100,
        organizationLoyalty: 100,
        jobSatisfaction: 95,
        workloadPct: 50,
        lastReviewTick: 659,
        grievances: []
      }
    });
  }

  const child = addRealisticDescendantNpc(state, {
    id: 'npc_child_serena',
    name: 'เซเรน่า วาเลน',
    ageMonths: 312,
    parentIds: [founderId],
    careerName: 'นักเล่นแร่แปรธาตุ',
    rank: 'B'
  });
  state.childrenIds = [child.id];

  Phase97GenerationalEngine.resolveDeathOnce(state);
  const res = engine.transferToSuccessor(child.id);
  assert(res.success, `Transfer failed: ${res.error}`);

  const after = engine.getState();
  assert(after.worldStory?.mainArcId === mainStoryIdBefore, 'Main Story arc ID must persist');
  assert(after.worldStory?.currentAct === mainStoryActBefore, 'Main Story act must persist');
  assert(after.economy95?.lastProcessedMonth === economyMonthBefore, 'Phase 9.5 Economy state must persist');
  assert(
    Object.keys(after.politics96?.entities || {}).length === politicsEntitiesCountBefore,
    'Phase 9.6 Politics entities must persist'
  );

  // Confirm child did NOT automatically inherit founder's organization leadership
  const inheritedLeaderOrg = firstOrg ? after.organizations?.[firstOrg.organizationId] : undefined;
  assert(
    !inheritedLeaderOrg || inheritedLeaderOrg.leaderActorId !== 'player',
    'Successor must NOT automatically inherit predecessor organization leadership'
  );
  const inheritedPlayerMem = (after.organizationMemberships || []).find(
    (m) => m.isPlayer && m.status === 'ACTIVE' && m.organizationId === firstOrg?.organizationId
  );
  assert(!inheritedPlayerMem, 'Successor must NOT automatically inherit founder active leadership membership');
});

// ============================================================================
// TEST 17: Atomic Rollback on storage failure preserves previous valid save
// ============================================================================
runTest('T17', 'Atomic rollback on storage write failure restores previous valid save with zero world data loss', () => {
  const createRes = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'hunter', 1700, 'คัง มินซู', 'male');
  assert(createRes.success && createRes.commitToken && createRes.record?.gameState, 'Create slot 1 failed');

  const engine = new GameEngine();
  engine.loadState(createRes.record!.gameState!);
  const st = engine.getState();
  st.tick = 540;
  st.worldMonth = 540;
  st.character.ageMonths = 540;
  const heir = addRealisticDescendantNpc(st, {
    id: 'npc_heir_rollback',
    name: 'คัง ซูบิน',
    ageMonths: 240,
    parentIds: [st.character.characterId!]
  });
  st.childrenIds = [heir.id];

  Phase97GenerationalEngine.resolveDeathOnce(st);
  const saveDeadRes = Phase88SaveAndSettingsEngine.saveToSlotWithResult(1, st, {
    commitToken: createRes.commitToken!,
    isAutoSave: false
  });
  assert(saveDeadRes.success, 'Saving pre-transfer state failed');

  const preTransferSnapshot = structuredClone(engine.getState());
  const tr = engine.transferToSuccessor(heir.id);
  assert(tr.success, 'In-memory transfer should succeed before simulated storage crash');

  mockStorage.failNextWrite = true;
  const commitRes = Phase88SaveAndSettingsEngine.commitSuccessorTransferToSlot(
    1,
    engine.getState(),
    createRes.commitToken!,
    preTransferSnapshot
  );
  assert(!commitRes.success, 'Commit should fail when storage throws');

  const inspected = Phase88SaveAndSettingsEngine.inspectSlot(1);
  assert(inspected.status !== 'CORRUPTED' && inspected.status !== 'EMPTY', `Slot must remain intact, got ${inspected.status}`);
  assert(inspected.gameState?.character.name === 'คัง มินซู', 'Pre-transfer character must still be safely stored after rollback');
});

// ============================================================================
// SUMMARY
// ============================================================================
const passedCount = results.filter((r) => r.passed).length;
const failedCount = results.filter((r) => !r.passed).length;
console.log('\n========================================');
console.log(`PHASE 9.7A TEST SUMMARY: ${passedCount}/${results.length} PASSED, ${failedCount} FAILED`);
console.log('========================================');
if (failedCount > 0) {
  process.exit(1);
}
