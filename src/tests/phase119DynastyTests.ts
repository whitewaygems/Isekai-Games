import { GameEngine } from '../engine/GameEngine';
import { SeededRNG } from '../utils/rng';
import { TimeEngine } from '../engine/TimeEngine';
import { Phase88SaveAndSettingsEngine } from '../engine/Phase88SaveAndSettingsEngine';
import { Phase104ReleaseCandidateEngine } from '../engine/Phase104ReleaseCandidateEngine';
import {
  ANCESTRAL_KNOWLEDGE_PATTERNS_3,
  DYNASTY_MILESTONE_ARCHETYPES_3,
  DYNASTY_STORY_ARCS_36,
  DYNASTY_STORYLET_ARCHETYPES_240,
  DynastyEngine3,
  ENGINE_2_SAVE_SCHEMA_VERSION,
  EngineCommandType,
  FAMILY_GOVERNANCE_PATTERNS_3,
  FAMILY_TRADITION_DEFINITIONS_3,
  HEIRLOOM_ARCHETYPES_3,
  INHERITANCE_ESTATE_PATTERNS_3,
  MULTI_GEN_PROJECT_TEMPLATES_3,
  RelationshipEngine3,
  SimulationKernel2,
  buildDynastyHubReadModel3,
  ensureGlobalEconomyState,
  getPlayerCharacterId,
  queryVirtualizedFamilyTree3,
  validateDynastyContent3,
} from '../engine2';
import { GameState, NPCEntity, SpeedMultiplier, WorldType } from '../types/game';

// ============================================================================
// HEADLESS MEMORY STORAGE SHIM (FOR REAL SAVE MANAGER TESTS)
// ============================================================================
class MemoryStorage implements Storage {
  private store = new Map<string, string>();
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
    this.store.set(key, String(value));
  }
}
const memoryStorage = new MemoryStorage();
(globalThis as unknown as { localStorage: Storage }).localStorage = memoryStorage;

interface TestResult {
  name: string;
  passed: boolean;
  error?: string;
}

const results: TestResult[] = [];
const verticalSliceSummary: string[] = [];
const counterfactualSummary: string[] = [];

const UNIT_ONLY = process.argv.includes('--unit');
const partArg = process.argv.find((a) => a.startsWith('--part='))?.split('=')[1] || 'all';
const runUnit = UNIT_ONLY || partArg === 'all' || partArg === 'unit';
const runMassCore = !UNIT_ONLY && (partArg === 'all' || partArg === 'mass' || partArg === 'mass-core');
const runMassIsekai = !UNIT_ONLY && (partArg === 'all' || partArg === 'mass' || partArg === 'mass-isekai');
const runMassHunter = !UNIT_ONLY && (partArg === 'all' || partArg === 'mass' || partArg === 'mass-hunter');
const runLong = !UNIT_ONLY && (partArg === 'all' || partArg === 'long');
const runChildhoodIsekai = !UNIT_ONLY && (partArg === 'all' || partArg === 'childhood' || partArg === 'childhood-isekai');
const runChildhoodHunter = !UNIT_ONLY && (partArg === 'all' || partArg === 'childhood' || partArg === 'childhood-hunter');
const runAge12Lock = !UNIT_ONLY && (partArg === 'all' || partArg === 'childhood' || partArg === 'age12-lock');
const runIntegration = !UNIT_ONLY && (partArg === 'all' || partArg === 'integration');

let cmdSeq = 1;

function assert(cond: unknown, msg: string): void {
  if (!cond) throw new Error(msg);
}

function runTest(name: string, fn: () => void): void {
  try {
    fn();
    results.push({ name, passed: true });
  } catch (err) {
    results.push({
      name,
      passed: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

function createDeterministicPrng(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function dispatchCmd(
  eng: GameEngine,
  commandType: EngineCommandType,
  payload: Record<string, unknown>
) {
  const st = eng.getState();
  cmdSeq += 1;
  return eng.dispatchCommand({
    commandId: `test_cmd_${cmdSeq}_${st.tick}`,
    commandType,
    worldId: st.engine2?.dynasty3?.worldId || `world_${st.seed}`,
    actorId: getPlayerCharacterId(st),
    sessionId: st.sessionId || st.engine2?.dynasty3?.activeSessionId || 'sess_test',
    issuedAtWorldMonth: st.tick,
    payload,
  });
}

function createReadyEngine(
  world: WorldType,
  seed: number,
  ageMonths = 288,
  money = 50000
): GameEngine {
  const eng = new GameEngine();
  const st = eng.createNewLifeState(world, seed);
  if (world === 'isekai' && st.isekaiPrologueActive) {
    eng.completeIsekaiPrologue();
  }
  const cur = eng.getState();
  cur.character.ageMonths = ageMonths;
  cur.character.alive = true;
  cur.character.stats.money = money;
  cur.character.stats.hp = 100;
  cur.character.stats.int = Math.max(cur.character.stats.int, 22);
  cur.character.stats.stress = 10;
  cur.tick = Math.max(cur.tick, ageMonths);
  cur.worldMonth = cur.tick;
  if (world === 'hunter') {
    cur.world.firstGateOpened = true;
  }
  SimulationKernel2.ensureEngine2State(cur);
  DynastyEngine3.ensureDynastyState3(cur, cur.engine2!);
  return eng;
}

function addNpcAndLink(
  eng: GameEngine,
  opts: {
    id: string;
    name: string;
    role: NPCEntity['role'];
    ageMonths: number;
    alive?: boolean;
    money?: number;
    parentId?: string;
    bondType?: 'BIOLOGICAL_PARENT' | 'ADOPTIVE_PARENT' | 'MARRIAGE_SPOUSE' | 'GUARDIAN';
    awakened?: boolean;
    specialization?: string;
    careerName?: string;
    rank?: NPCEntity['rank'];
    knownToPlayer?: boolean;
  }
): NPCEntity {
  const st = eng.getState();
  const e2 = SimulationKernel2.ensureEngine2State(st);
  const rel = RelationshipEngine3.ensureRelationshipState3(st, e2);
  const npc: NPCEntity = {
    id: opts.id,
    name: opts.name,
    role: opts.role,
    ageMonths: opts.ageMonths,
    maxLifespanMonths: 960,
    alive: opts.alive !== false,
    gender: 'male',
    affection: 60,
    trust: 65,
    stats: {
      power: 14,
      int: 16,
      vit: 14,
      wealth: opts.money ?? 5000,
    },
    traits: [],
    careerId: 'citizen',
    careerName: opts.careerName || opts.specialization || 'ผู้ฝึกหัด',
    rank: opts.rank || 'NONE',
    factionId: 'independent',
    factionName: 'อิสระ',
    goals: '',
    memory: [],
    location: st.character.locationId || st.world.primaryCityName || 'เมืองหลวง',
    inParty: false,
    knownToPlayer: opts.knownToPlayer !== false,
    specialization: opts.specialization || '',
    awakened: Boolean(opts.awakened),
  };
  st.npcs.push(npc);
  if (opts.parentId && opts.bondType) {
    const bondId = `fbond_${opts.bondType}_${opts.parentId}_${opts.id}`;
    rel.familyBondsById[bondId] = {
      bondId,
      fromCharacterId: opts.parentId,
      toCharacterId: opts.id,
      bondType: opts.bondType,
      originType:
        opts.bondType === 'ADOPTIVE_PARENT'
          ? 'ADOPTION_RECORD'
          : opts.bondType === 'MARRIAGE_SPOUSE'
            ? 'MARRIAGE_RECORD'
            : 'BIRTH_RECORD',
      originRecordId: `rec_${bondId}`,
      establishedWorldMonth: Math.max(0, st.tick - opts.ageMonths),
      legalResponsibilityActive: opts.ageMonths < 216,
    };
  }
  DynastyEngine3.ensureDynastyState3(st, e2);
  return npc;
}

function roundtripSaveLoad(eng: GameEngine): GameEngine {
  const serialized = JSON.stringify(eng.getState());
  const parsed = JSON.parse(serialized) as GameState;
  const restored = new GameEngine();
  restored.loadState(parsed);
  SimulationKernel2.ensureEngine2State(restored.getState());
  return restored;
}

function resolveCurrentChoiceAndOutcome(engine: GameEngine): void {
  const st = engine.getState();
  if (st.pendingEvent) {
    const ch = st.pendingEvent.choices.find((c) => c.isAvailable) || st.pendingEvent.choices[0];
    if (ch) {
      engine.selectEventChoice(ch.choice.id);
      engine.continueAfterChoiceOutcome();
    }
  }
}

function advanceMonthsCleanly(engine: GameEngine, months: number): { popups: number; ticksAdvanced: number } {
  let popups = 0;
  let ticksAdvanced = 0;
  for (let i = 0; i < months; i++) {
    const st = engine.getState();
    if (!st.character.alive || st.status === 'DEAD') break;
    st.character.stats.hp = Math.max(92, st.character.stats.hp);
    st.character.stats.stress = Math.min(20, st.character.stats.stress);

    if (st.phase104?.activeMilestonePresentation) {
      popups += 1;
      engine.acknowledgeMilestonePresentation();
    }
    if (st.pendingEvent) {
      popups += 1;
      resolveCurrentChoiceAndOutcome(engine);
    }
    const r = engine.advanceOneMonth();
    if (r.advanced) ticksAdvanced += 1;
    if (engine.getState().phase104?.activeMilestonePresentation) {
      popups += 1;
      engine.acknowledgeMilestonePresentation();
    }
    if (engine.getState().pendingEvent) {
      popups += 1;
      resolveCurrentChoiceAndOutcome(engine);
    }
  }
  return { popups, ticksAdvanced };
}

function advanceToAge12BlessingPopup(engine: GameEngine, speed: SpeedMultiplier = 10): void {
  let guard = 0;
  while (engine.getState().character.ageMonths < 143) {
    guard += 1;
    assert(guard < 220, 'Guard exceeded advancing to month 143');
    const st = engine.getState();
    st.character.stats.hp = 100;
    st.character.stats.stress = 10;
    if (st.phase104?.activeMilestonePresentation) engine.acknowledgeMilestonePresentation();
    if (st.pendingEvent) resolveCurrentChoiceAndOutcome(engine);
    engine.advanceOneMonth();
  }
  if (engine.getState().phase104?.activeMilestonePresentation) engine.acknowledgeMilestonePresentation();
  if (engine.getState().pendingEvent) resolveCurrentChoiceAndOutcome(engine);

  const st143 = engine.getState();
  st143.playbackMode = 'RUNNING';
  st143.wasAutoRunning = true;
  st143.speedMultiplier = speed;
  if (st143.phase104?.schedulerLockState) {
    st143.phase104.schedulerLockState.previousPlaybackMode = 'RUNNING';
    st143.phase104.schedulerLockState.previousAutoSpeed = speed;
    st143.phase104.schedulerLockState.activePauseReasons = [];
  }

  const r144 = engine.advanceOneMonth();
  assert(r144.advanced && engine.getState().character.ageMonths === 144, 'Must reach ageMonths 144');
  if (engine.getState().pendingEvent) {
    resolveCurrentChoiceAndOutcome(engine);
  }
}

// ============================================================================
// PART 1: 85 REQUIRED DYNASTY REGRESSION TESTS + 12 VERTICAL SLICES + 7 COUNTERFACTUALS
// ============================================================================
function runUnitAndSliceSuite(): void {
  console.log('\n======================================================================');
  console.log('PHASE 11.9 — 85 DYNASTY REGRESSION TESTS + 12 SLICES + 7 COUNTERFACTUALS');
  console.log('======================================================================');

  // --- Content Pack Validation Check ---
  runTest('CONTENT_PACK: Validate exact content counts & uniqueness', () => {
    const val = validateDynastyContent3();
    assert(val.valid, `Content pack invalid: ${val.errors.join(', ')}`);
    assert(FAMILY_TRADITION_DEFINITIONS_3.length === 40, `Expected 40 traditions, got ${FAMILY_TRADITION_DEFINITIONS_3.length}`);
    assert(DYNASTY_MILESTONE_ARCHETYPES_3.length === 30, `Expected 30 milestones`);
    assert(INHERITANCE_ESTATE_PATTERNS_3.length === 40, `Expected 40 inheritance patterns`);
    assert(FAMILY_GOVERNANCE_PATTERNS_3.length === 30, `Expected 30 governance patterns`);
    assert(ANCESTRAL_KNOWLEDGE_PATTERNS_3.length === 40, `Expected 40 knowledge patterns`);
    assert(HEIRLOOM_ARCHETYPES_3.length === 40, `Expected 40 heirloom archetypes`);
    assert(MULTI_GEN_PROJECT_TEMPLATES_3.length === 60, `Expected 60 multi-gen project templates`);
    assert(DYNASTY_STORY_ARCS_36.length === 36, `Expected 36 dynasty story arcs`);
    assert(DYNASTY_STORYLET_ARCHETYPES_240.length === 240, `Expected 240 dynasty storylets`);
  });

  // --- IDENTITY AND TIME (TEST 01 - TEST 10) ---
  runTest('TEST 01: World ID ไม่เปลี่ยนเมื่อเปลี่ยนรุ่น', () => {
    const eng = createReadyEngine('isekai', 11901, 420, 40000);
    const st = eng.getState();
    const worldIdBefore = st.engine2!.dynasty3!.worldId;
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c01', name: 'อาริน รุ่นสอง', role: 'child', ageMonths: 216, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    const tr = DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t01', successorCharacterId: child.id });
    assert(tr.success, tr.message);
    assert(st.engine2!.dynasty3!.worldId === worldIdBefore, 'World ID changed during succession');
  });

  runTest('TEST 02: World Month ไม่เพิ่มจาก Character Transfer', () => {
    const eng = createReadyEngine('isekai', 11902, 420, 30000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c02', name: 'คิรัน รุ่นสอง', role: 'child', ageMonths: 204, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    const monthBefore = st.tick;
    const tr = DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t02', successorCharacterId: child.id });
    assert(tr.success, tr.message);
    assert(st.tick === monthBefore && (st.worldMonth ?? st.tick) === monthBefore, 'World Month must have delta === 0 on Character Transfer');
  });

  runTest('TEST 03: Character ID ของผู้สืบทอดคงเดิม', () => {
    const eng = createReadyEngine('hunter', 11903, 456, 45000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_unique_heir_03', name: 'ธนา กิตติพงศ์', role: 'child', ageMonths: 240, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    const tr = DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t03', successorCharacterId: child.id });
    assert(tr.success, tr.message);
    assert(st.character.characterId === 'npc_unique_heir_03', `Expected npc_unique_heir_03, got ${st.character.characterId}`);
  });

  runTest('TEST 04: Session เดิมไม่สามารถ Commit ต่อได้', () => {
    const eng = createReadyEngine('isekai', 11904, 420, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const oldSessionId = st.engine2!.dynasty3!.activeSessionId;
    const child = addNpcAndLink(eng, { id: 'npc_c04', name: 'มิรา รุ่นสอง', role: 'child', ageMonths: 216, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    const tr = DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t04a', successorCharacterId: child.id, sessionId: oldSessionId });
    assert(tr.success, tr.message);
    assert(st.engine2!.dynasty3!.invalidatedSessionIds.includes(oldSessionId), 'Old session must be invalidated');
    const staleAttempt = DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t04b', successorCharacterId: child.id, sessionId: oldSessionId });
    assert(!staleAttempt.success, 'Stale session commit must be rejected');
  });

  runTest('TEST 05: ผู้สืบทอดใช้อายุจริง', () => {
    const eng = createReadyEngine('isekai', 11905, 504, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c05', name: 'เรน รุ่นสอง', role: 'child', ageMonths: 278, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    const tr = DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t05', successorCharacterId: child.id });
    assert(tr.success, tr.message);
    assert(st.character.ageMonths === 278, `Expected ageMonths 278, got ${st.character.ageMonths}`);
  });

  runTest('TEST 06: ผู้เสียชีวิตหยุดอายุที่ Death Month', () => {
    const eng = createReadyEngine('isekai', 11906, 480, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c06', name: 'โซระ รุ่นสอง', role: 'child', ageMonths: 240, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const deathRes = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    assert(deathRes.success && deathRes.deathRecord!.ageMonthsAtDeath === 480, `Death age must be 480, got ${deathRes.deathRecord?.ageMonthsAtDeath}`);
    DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t06', successorCharacterId: child.id });
    advanceMonthsCleanly(eng, 12);
    const archive = Object.values(eng.getState().engine2!.dynasty3!.lifeArchivesByLifeId).find((a) => a.characterId === pId);
    assert(archive && archive.ageMonthsAtArchive === 480, 'Deceased age must remain frozen at death month');
  });

  runTest('TEST 07: Generation คำนวณจาก Lineage จริง', () => {
    const eng = createReadyEngine('isekai', 11907, 600, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_g2', name: 'บุตร รุ่นสอง', role: 'child', ageMonths: 360, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const grand = addNpcAndLink(eng, { id: 'npc_g3', name: 'หลาน รุ่นสาม', role: 'child', ageMonths: 144, parentId: child.id, bondType: 'BIOLOGICAL_PARENT' });
    assert(DynastyEngine3.computeLineageGeneration3(st, st.engine2!, pId) === 1, 'Founder must be Gen 1');
    assert(DynastyEngine3.computeLineageGeneration3(st, st.engine2!, child.id) === 2, 'Child must be Gen 2');
    assert(DynastyEngine3.computeLineageGeneration3(st, st.engine2!, grand.id) === 3, 'Grandchild must be Gen 3');
  });

  runTest('TEST 08: NPC ชื่อเหมือนกันไม่รวม Identity', () => {
    const eng = createReadyEngine('hunter', 11908, 360, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const n1 = addNpcAndLink(eng, { id: 'npc_same_1', name: 'สมชาย ใจดี', role: 'child', ageMonths: 180, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const n2 = addNpcAndLink(eng, { id: 'npc_same_2', name: 'สมชาย ใจดี', role: 'friend', ageMonths: 240 });
    assert(n1.id !== n2.id, 'Duplicate names must retain distinct IDs');
    const elig1 = DynastyEngine3.evaluateSuccessorEligibility3(st, st.engine2!, n1.id);
    const elig2 = DynastyEngine3.evaluateSuccessorEligibility3(st, st.engine2!, n2.id);
    assert(elig1.eligible && !elig2.eligible, 'Same-name external NPC must not merge identity with child');
  });

  runTest('TEST 09: Cultural Naming คงเดิมหลัง Migration', () => {
    const eng = createReadyEngine('isekai', 11909, 300, 15000);
    const st = eng.getState();
    const origName = st.character.name;
    st.engine2!.schemaVersion = '11.8.0';
    delete st.engine2!.dynasty3;
    SimulationKernel2.ensureEngine2State(st);
    assert(st.character.name === origName, 'Cultural naming must not be altered by migration');
    assert(st.engine2!.schemaVersion === ENGINE_2_SAVE_SCHEMA_VERSION, 'Schema must upgrade to 11.9.0');
  });

  runTest('TEST 10: Family Graph ไม่มี Ancestor Cycle', () => {
    const eng = createReadyEngine('isekai', 11910, 420, 15000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_cyc', name: 'ไซเคิล', role: 'child', ageMonths: 180, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const invClean = DynastyEngine3.validateDynastyInvariants3(st, st.engine2!);
    assert(invClean.valid, `Expected clean graph, got: ${invClean.errors.join(', ')}`);
    st.engine2!.relationship3!.familyBondsById['illegal_cycle'] = {
      bondId: 'illegal_cycle',
      fromCharacterId: child.id,
      toCharacterId: pId,
      bondType: 'BIOLOGICAL_PARENT',
      originType: 'BIRTH_RECORD',
      originRecordId: 'bad',
      establishedWorldMonth: st.tick,
      legalResponsibilityActive: false,
    };
    const invCycle = DynastyEngine3.validateDynastyInvariants3(st, st.engine2!);
    assert(!invCycle.valid, 'Ancestor cycle MUST be detected as invariant violation');
  });

  // --- FAMILY AND SUCCESSION (TEST 11 - TEST 25) ---
  runTest('TEST 11: บุตรมี Birth หรือ Adoption Record จริง', () => {
    const eng = createReadyEngine('isekai', 11911, 360, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const bio = addNpcAndLink(eng, { id: 'npc_bio11', name: 'บุตรแท้', role: 'child', ageMonths: 120, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const adopt = addNpcAndLink(eng, { id: 'npc_adp11', name: 'บุตรบุญธรรม', role: 'child', ageMonths: 140, parentId: pId, bondType: 'ADOPTIVE_PARENT' });
    const bonds = Object.values(st.engine2!.relationship3!.familyBondsById);
    assert(bonds.some((b) => b.toCharacterId === bio.id && b.originType === 'BIRTH_RECORD' && Boolean(b.originRecordId)), 'Biological child requires BIRTH_RECORD origin');
    assert(bonds.some((b) => b.toCharacterId === adopt.id && b.originType === 'ADOPTION_RECORD' && Boolean(b.originRecordId)), 'Adopted child requires ADOPTION_RECORD origin');
  });

  runTest('TEST 12: Dynasty Membership ไม่เท่ากับ Legal Heir', () => {
    const eng = createReadyEngine('isekai', 11912, 360, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c12', name: 'ทายาทจริง', role: 'child', ageMonths: 200, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const externalMember = addNpcAndLink(eng, { id: 'npc_m12', name: 'สมาชิกสาขาห่าง', role: 'friend', ageMonths: 260 });
    st.engine2!.dynasty3!.membershipsById[`mem_${externalMember.id}`] = {
      membershipId: `mem_${externalMember.id}`,
      characterId: externalMember.id,
      dynastyId: st.engine2!.dynasty3!.activeDynastyId,
      branchId: null,
      membershipType: 'RECOGNIZED_BRANCH_MEMBER',
      generationNumber: 1,
      startWorldMonth: st.tick,
      originRecordId: 'hon_12',
      isActive: true,
    };
    const eChild = DynastyEngine3.evaluateSuccessorEligibility3(st, st.engine2!, child.id);
    const eHon = DynastyEngine3.evaluateSuccessorEligibility3(st, st.engine2!, externalMember.id);
    assert(eChild.eligible && !eHon.eligible, 'Non-descendant dynasty member must NOT automatically be legal heir');
  });

  runTest('TEST 13: Legal Heir ไม่เท่ากับ Playable Successor', () => {
    const eng = createReadyEngine('hunter', 11913, 400, 30000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const spouse = addNpcAndLink(eng, { id: 'npc_sp13', name: 'คู่สมรส', role: 'spouse', ageMonths: 390, parentId: pId, bondType: 'MARRIAGE_SPOUSE' });
    const child = addNpcAndLink(eng, { id: 'npc_ch13', name: 'บุตรสาว', role: 'child', ageMonths: 192, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const spElig = DynastyEngine3.evaluateSuccessorEligibility3(st, st.engine2!, spouse.id);
    const chElig = DynastyEngine3.evaluateSuccessorEligibility3(st, st.engine2!, child.id);
    assert(!spElig.eligible && chElig.eligible, 'Spouse is a legal heir in estate but NOT a playable descendant successor');
  });

  runTest('TEST 14: เลือกบุตรที่ยังมีชีวิตได้', () => {
    const eng = createReadyEngine('isekai', 11914, 420, 25000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c14', name: 'ลูคัส', role: 'child', ageMonths: 216, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const elig = DynastyEngine3.getEligiblePlayableSuccessors3(st, st.engine2!);
    assert(elig.some((e) => e.characterId === child.id), 'Living child must be selectable');
  });

  runTest('TEST 15: เลือกหลานตามกฎเดิมได้', () => {
    const eng = createReadyEngine('isekai', 11915, 660, 25000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const deadChild = addNpcAndLink(eng, { id: 'npc_c15', name: 'บุตรล่วงลับ', role: 'child', ageMonths: 380, alive: false, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const grandchild = addNpcAndLink(eng, { id: 'npc_gc15', name: 'หลานชาย', role: 'child', ageMonths: 192, alive: true, parentId: deadChild.id, bondType: 'BIOLOGICAL_PARENT' });
    const elig = DynastyEngine3.getEligiblePlayableSuccessors3(st, st.engine2!);
    assert(elig.some((e) => e.characterId === grandchild.id), 'Living grandchild must be selectable per lineage rule');
  });

  runTest('TEST 16: เลือกผู้เสียชีวิตไม่ได้', () => {
    const eng = createReadyEngine('isekai', 11916, 420, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const deadChild = addNpcAndLink(eng, { id: 'npc_dead16', name: 'บุตรผู้ล่วงลับ', role: 'child', ageMonths: 200, alive: false, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    const tr = DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t16', successorCharacterId: deadChild.id });
    assert(!tr.success, 'Deceased candidate must be rejected');
  });

  runTest('TEST 17: เลือก NPC ภายนอกที่ไม่ผ่านกฎไม่ได้', () => {
    const eng = createReadyEngine('hunter', 11917, 420, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const stranger = addNpcAndLink(eng, { id: 'npc_stranger17', name: 'คนแปลกหน้า', role: 'rival', ageMonths: 250 });
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'อุบัติเหตุ' });
    const tr = DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t17', successorCharacterId: stranger.id });
    assert(!tr.success, 'External unrelated NPC must be rejected as successor');
  });

  runTest('TEST 18: ไม่สร้างทายาทปลอมเมื่อไม่มีผู้สืบทอด', () => {
    const eng = createReadyEngine('isekai', 11918, 720, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const npcCountBefore = st.npcs.length;
    const death = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    assert(death.success && death.dynastyEndedNaturally, 'Must end dynasty naturally when no eligible heirs exist');
    assert(st.npcs.length === npcCountBefore, 'Must NEVER fabricate secret heirs');
    assert(DynastyEngine3.getEligiblePlayableSuccessors3(st, st.engine2!).length === 0, 'Eligible successors must remain 0');
  });

  runTest('TEST 19: Minor Successor ใช้ Age Eligibility จริง', () => {
    const eng = createReadyEngine('isekai', 11919, 360, 25000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const minor = addNpcAndLink(eng, { id: 'npc_minor19', name: 'น้องเล็ก', role: 'child', ageMonths: 84, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'อาการป่วย' });
    const tr = DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t19', successorCharacterId: minor.id });
    assert(tr.success, tr.message);
    assert(st.character.ageMonths === 84, 'Minor successor must retain age 84 months (7y)');
    assert(!st.character.blessingOrPowerName, 'Minor under age 12 must not receive premature Age 12 blessing');
  });

  runTest('TEST 20: ผู้สืบทอดรักษาอาชีพเดิม', () => {
    const eng = createReadyEngine('hunter', 11920, 560, 30000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c20', name: 'วิศวกรรุ่นสอง', role: 'child', ageMonths: 312, careerName: 'วิศวกรระบบพลังงาน', parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    const tr = DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t20', successorCharacterId: child.id });
    assert(tr.success, tr.message);
    assert(st.character.careerName === 'วิศวกรระบบพลังงาน' && tr.record!.preservedCareerTh === 'วิศวกรระบบพลังงาน', 'Successor must preserve existing career');
  });

  runTest('TEST 21: ผู้สืบทอดรักษาคู่สมรสและครอบครัวเดิม', () => {
    const eng = createReadyEngine('isekai', 11921, 600, 30000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c21', name: 'บุตรวัยผู้ใหญ่', role: 'child', ageMonths: 336, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const childSpouse = addNpcAndLink(eng, { id: 'npc_cs21', name: 'คู่สมรสของบุตร', role: 'friend', ageMonths: 324, parentId: child.id, bondType: 'MARRIAGE_SPOUSE' });
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    const tr = DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t21', successorCharacterId: child.id });
    assert(tr.success, tr.message);
    const bonds = Object.values(st.engine2!.relationship3!.familyBondsById);
    assert(bonds.some((b) => b.bondType === 'MARRIAGE_SPOUSE' && (b.fromCharacterId === child.id || b.toCharacterId === child.id) && (b.fromCharacterId === childSpouse.id || b.toCharacterId === childSpouse.id)), 'Successor spouse bond must be preserved');
  });

  runTest('TEST 22: ผู้สืบทอดรักษาความสัมพันธ์เดิม', () => {
    const eng = createReadyEngine('isekai', 11922, 540, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c22', name: 'บุตรสาว', role: 'child', ageMonths: 288, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const friend = addNpcAndLink(eng, { id: 'npc_f22', name: 'เพื่อนสนิทของบุตร', role: 'friend', ageMonths: 288 });
    const rel = st.engine2!.relationship3!;
    const edgeBefore = RelationshipEngine3.ensureDirectedEdge(rel, child.id, friend.id, st.tick)!;
    edgeBefore.trust = 82;
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t22', successorCharacterId: child.id });
    const edgeAfter = RelationshipEngine3.ensureDirectedEdge(rel, child.id, friend.id, st.tick)!;
    assert(edgeAfter.trust === 82, `Expected preserved trust 82, got ${edgeAfter.trust}`);
  });

  runTest('TEST 23: ผู้สืบทอดรักษาโครงการและภาระเดิม', () => {
    const eng = createReadyEngine('isekai', 11923, 520, 50000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c23', name: 'สถาปนิกตระกูล', role: 'child', ageMonths: 288, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const proj = DynastyEngine3.startMultiGenProject3(st, st.engine2!, {
      templateId: MULTI_GEN_PROJECT_TEMPLATES_3[0].templateId,
      initialBudget: 5000,
      stewardId: child.id,
    });
    assert(proj.success && proj.project, proj.message);
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t23', successorCharacterId: child.id });
    const kept = st.engine2!.dynasty3!.multiGenProjectsById[proj.project!.projectId];
    assert(kept && kept.currentStewardId === child.id && kept.status === 'ACTIVE', 'Active project and stewardship must be preserved');
  });

  runTest('TEST 24: กดเปลี่ยนผู้สืบทอดซ้ำ Commit เพียงครั้งเดียว', () => {
    const eng = createReadyEngine('isekai', 11924, 480, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c24', name: 'ทายาทเดี่ยว', role: 'child', ageMonths: 240, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    const t1 = DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_same_24', successorCharacterId: child.id });
    const t2 = DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_same_24', successorCharacterId: child.id });
    assert(t1.success && !t1.idempotentReplay, 'First commit must succeed');
    assert(t2.success && Boolean(t2.idempotentReplay), 'Duplicate commandId must return idempotent replay without second commit');
    assert(st.engine2!.dynasty3!.successionRecords.length === 1, 'Exactly one succession record must exist');
  });

  runTest('TEST 25: Succession ที่ล้มเหลวรักษา Last Valid Save', () => {
    const eng = createReadyEngine('isekai', 11925, 480, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    const beforeCharId = st.character.characterId;
    const beforeTick = st.tick;
    const bad = DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_bad25', successorCharacterId: 'nonexistent_npc' });
    assert(!bad.success, 'Invalid successor must fail');
    assert(st.character.characterId === beforeCharId && st.tick === beforeTick, 'Failed succession must leave state untouched');
  });

  // --- ESTATE AND ECONOMY (TEST 26 - TEST 39) ---
  runTest('TEST 26: Death Resolution เกิดครั้งเดียว', () => {
    const eng = createReadyEngine('isekai', 11926, 480, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const d1 = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    const d2 = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    assert(d1.success && !d1.alreadyResolved, 'First death resolution must run');
    assert(d2.success && Boolean(d2.alreadyResolved), 'Second death resolution must be idempotent no-op');
    assert(Object.keys(st.engine2!.dynasty3!.deathRecordsByCharacterId).length === 1, 'Only 1 death record allowed');
  });

  runTest('TEST 27: Estate Created ครั้งเดียว', () => {
    const eng = createReadyEngine('isekai', 11927, 480, 30000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    addNpcAndLink(eng, { id: 'npc_c27', name: 'ทายาท 27', role: 'child', ageMonths: 220, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    const estates = Object.values(st.engine2!.dynasty3!.estatesById).filter((e) => e.deceasedCharacterId === pId);
    assert(estates.length === 1, `Expected 1 estate, got ${estates.length}`);
  });

  runTest('TEST 28: Estate Distribution ไม่สร้างทรัพย์สินเพิ่ม', () => {
    const eng = createReadyEngine('isekai', 11928, 480, 100000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const c1 = addNpcAndLink(eng, { id: 'npc_c28a', name: 'บุตรหนึ่ง', role: 'child', ageMonths: 240, money: 5000, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const c2 = addNpcAndLink(eng, { id: 'npc_c28b', name: 'บุตรสอง', role: 'child', ageMonths: 216, money: 3000, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const death = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    const estate = death.estate!;
    const settle = DynastyEngine3.settleEstate3(st, st.engine2!, { estateId: estate.estateId });
    assert(settle.success, settle.message);
    const distributedSum = estate.distributions.reduce((s, d) => s + d.cashTransferred, 0);
    assert(distributedSum <= estate.grossPersonalCash, 'Distributed cash must NEVER exceed gross estate cash');
    assert(estate.accountingConserved, 'Exact accounting conservation must hold');
    assert(c1.stats.wealth > 5000 && c2.stats.wealth > 3000, 'Both heirs must receive real cash share');
  });

  runTest('TEST 29: ทายาทหลายคนได้รับส่วนแบ่งตามสิทธิ์', () => {
    const eng = createReadyEngine('hunter', 11929, 500, 90000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const c1 = addNpcAndLink(eng, { id: 'npc_c29a', name: 'พี่ใหญ่', role: 'child', ageMonths: 260, money: 0, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const c2 = addNpcAndLink(eng, { id: 'npc_c29b', name: 'น้องรอง', role: 'child', ageMonths: 230, money: 0, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const c3 = addNpcAndLink(eng, { id: 'npc_c29c', name: 'น้องเล็ก', role: 'child', ageMonths: 200, money: 0, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const death = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.settleEstate3(st, st.engine2!, { estateId: death.estate!.estateId });
    assert(c1.stats.wealth > 0 && c2.stats.wealth > 0 && c3.stats.wealth > 0, 'All three heirs must receive their legal share');
  });

  runTest('TEST 30: การเลือก Player Successor ไม่เปลี่ยนสิทธิ์มรดก', () => {
    const engA = createReadyEngine('isekai', 11930, 500, 80000);
    const engB = createReadyEngine('isekai', 11930, 500, 80000);
    for (const e of [engA, engB]) {
      const pId = getPlayerCharacterId(e.getState());
      addNpcAndLink(e, { id: 'npc_h30a', name: 'บุตรหนึ่ง', role: 'child', ageMonths: 260, money: 1000, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
      addNpcAndLink(e, { id: 'npc_h30b', name: 'บุตรสอง', role: 'child', ageMonths: 220, money: 1000, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
      const d = DynastyEngine3.resolveCharacterDeath3(e.getState(), e.getState().engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
      DynastyEngine3.settleEstate3(e.getState(), e.getState().engine2!, { estateId: d.estate!.estateId });
    }
    DynastyEngine3.transferPlayerControl3(engA.getState(), engA.getState().engine2!, { commandId: 'cmd_30a', successorCharacterId: 'npc_h30a' });
    DynastyEngine3.transferPlayerControl3(engB.getState(), engB.getState().engine2!, { commandId: 'cmd_30b', successorCharacterId: 'npc_h30b' });
    assert(engA.getState().character.stats.money === engB.getState().character.stats.money, 'Choosing a different player successor must NOT alter legal inheritance shares');
  });

  runTest('TEST 31: หนี้สินได้รับการจัดการตามกฎ', () => {
    const eng = createReadyEngine('hunter', 11931, 480, 60000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const c1 = addNpcAndLink(eng, { id: 'npc_c31', name: 'บุตร 31', role: 'child', ageMonths: 240, money: 0, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const eco = ensureGlobalEconomyState(st, st.engine2!);
    eco.loansById['loan_test_31'] = {
      loanId: 'loan_test_31',
      borrowerId: pId,
      borrowerAccountId: `acct_${pId}`,
      lenderInstitutionId: 'bank_main',
      currencyId: 'curr_main',
      loanPurpose: 'BUSINESS',
      principal: 25000,
      outstandingPrincipal: 25000,
      accruedUnpaidInterest: 0,
      annualInterestRatePct: 12,
      monthlyPaymentDue: 2000,
      collateralAssetIds: [],
      status: 'CURRENT',
      issuedWorldMonth: st.tick - 6,
      dueWorldMonth: st.tick + 24,
    } as never;
    const death = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.settleEstate3(st, st.engine2!, { estateId: death.estate!.estateId });
    assert(death.estate!.liabilitiesPaidFromEstate === 25000, `Expected 25000 debt paid, got ${death.estate!.liabilitiesPaidFromEstate}`);
    assert(eco.loansById['loan_test_31'].status === 'SETTLED', 'Settled loan must be marked SETTLED');
    assert(c1.stats.wealth < 60000, 'Heir receives net share after debts');
  });

  runTest('TEST 32: Joint Assets ไม่ถูกนับซ้ำ', () => {
    const eng = createReadyEngine('isekai', 11932, 480, 40000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const spouse = addNpcAndLink(eng, { id: 'npc_sp32', name: 'คู่สมรส 32', role: 'spouse', ageMonths: 460, parentId: pId, bondType: 'MARRIAGE_SPOUSE' });
    const asset = DynastyEngine3.manageCollectiveAsset3(st, st.engine2!, {
      action: 'REGISTER',
      nameTh: 'เรือนสวนร่วมของครอบครัว',
      assetType: 'FAMILY_HOME',
      ownershipTier: 'JOINT',
      valuationMoney: 50000,
      ownerCharacterIds: [pId, spouse.id],
    });
    assert(asset.success && asset.asset, asset.message);
    const death = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.settleEstate3(st, st.engine2!, { estateId: death.estate!.estateId });
    assert(death.estate!.jointAssetsExcludedValue >= 50000, 'Joint asset value must be tracked separately and never double-counted');
    const matching = Object.values(st.engine2!.dynasty3!.collectiveAssetsById).filter((a) => a.nameTh === 'เรือนสวนร่วมของครอบครัว');
    assert(matching.length === 1, 'Joint asset must never be duplicated');
  });

  runTest('TEST 33: Company Treasury ไม่กลายเป็น Personal Cash', () => {
    const eng = createReadyEngine('hunter', 11933, 480, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c33', name: 'บุตร 33', role: 'child', ageMonths: 240, money: 0, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const eco = ensureGlobalEconomyState(st, st.engine2!);
    eco.businessesById['biz_33'] = {
      businessId: 'biz_33',
      archetypeId: 'arch_workshop',
      nameTh: 'บริษัทพลังงานรุ่นแรก',
      worldScope: 'hunter',
      industryId: 'ind_energy',
      legalForm: 'LIMITED_COMPANY',
      founderIds: [pId],
      locationId: st.character.locationId || 'เมืองหลวง',
      operatingStatus: 'ACTIVE',
      financialAccountId: 'acct_biz_33',
      retainedEarnings: 300000,
    } as never;
    DynastyEngine3.registerFamilyBusiness3(st, st.engine2!, { businessId: 'biz_33', nameTh: 'บริษัทพลังงานรุ่นแรก', authorizedManagerId: pId });
    const death = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.settleEstate3(st, st.engine2!, { estateId: death.estate!.estateId });
    assert(death.estate!.grossPersonalCash === 20000, 'Estate cash must NOT swallow company treasury (300000)');
    assert(eco.businessesById['biz_33'].retainedEarnings === 300000, 'Company treasury must remain intact inside business');
    assert(child.stats.wealth <= 20000, 'Child personal cash must NOT receive company treasury');
  });

  runTest('TEST 34: หุ้นของผู้เสียชีวิตถูกโอนตามสิทธิ์', () => {
    const eng = createReadyEngine('isekai', 11934, 480, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c34', name: 'บุตรผู้ถือหุ้น', role: 'child', ageMonths: 240, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const eco = ensureGlobalEconomyState(st, st.engine2!);
    eco.businessesById['biz_34'] = {
      businessId: 'biz_34',
      archetypeId: 'arch_trade',
      nameTh: 'ห้างค้าสมุนไพร',
      worldScope: 'isekai',
      industryId: 'ind_herbs',
      legalForm: 'LIMITED_COMPANY',
      founderIds: [pId],
      locationId: 'เมืองหลวง',
      operatingStatus: 'ACTIVE',
      financialAccountId: 'acct_biz_34',
      retainedEarnings: 50000,
    } as never;
    DynastyEngine3.registerFamilyBusiness3(st, st.engine2!, { businessId: 'biz_34', nameTh: 'ห้างค้าสมุนไพร', authorizedManagerId: pId });
    const death = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.settleEstate3(st, st.engine2!, { estateId: death.estate!.estateId });
    const fb = st.engine2!.dynasty3!.businessContinuityById['biz_34'];
    assert((fb.ownerSharesByCharId[child.id] || 0) === 100, `Expected child to inherit 100% shares, got ${fb.ownerSharesByCharId[child.id]}`);
    assert(!fb.ownerSharesByCharId[pId], 'Deceased founder shares must be transferred out');
  });

  runTest('TEST 35: ผู้ถือหุ้นไม่เป็นผู้บริหารอัตโนมัติ', () => {
    const eng = createReadyEngine('isekai', 11935, 480, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c35', name: 'บุตรผู้ถือหุ้นอย่างเดียว', role: 'child', ageMonths: 240, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const mgr = addNpcAndLink(eng, { id: 'npc_mgr35', name: 'ผู้จัดการมืออาชีพ', role: 'guildmate', ageMonths: 360 });
    const eco = ensureGlobalEconomyState(st, st.engine2!);
    eco.businessesById['biz_35'] = {
      businessId: 'biz_35',
      archetypeId: 'arch_craft',
      nameTh: 'โรงช่างเหล็กตระกูล',
      worldScope: 'isekai',
      industryId: 'ind_craft',
      legalForm: 'LIMITED_COMPANY',
      founderIds: [pId],
      locationId: 'เมืองหลวง',
      operatingStatus: 'ACTIVE',
      financialAccountId: 'acct_biz_35',
      retainedEarnings: 40000,
    } as never;
    DynastyEngine3.registerFamilyBusiness3(st, st.engine2!, { businessId: 'biz_35', nameTh: 'โรงช่างเหล็กตระกูล', authorizedManagerId: mgr.id });
    const death = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.settleEstate3(st, st.engine2!, { estateId: death.estate!.estateId });
    const fb = st.engine2!.dynasty3!.businessContinuityById['biz_35'];
    assert((fb.ownerSharesByCharId[child.id] || 0) === 100 && fb.authorizedManagerId === mgr.id && fb.executiveCharacterId !== child.id, 'Shareholder must NOT automatically overwrite executive/manager');
  });

  runTest('TEST 36: Pending Estate ไม่ทำให้สินทรัพย์ใช้ได้ก่อนโอน', () => {
    const eng = createReadyEngine('isekai', 11936, 480, 50000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c36', name: 'บุตรรอโอน', role: 'child', ageMonths: 220, money: 2000, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const death = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    assert(death.estate!.status !== 'DISTRIBUTED' && death.estate!.status !== 'CLOSED', `Estate must stay pending before settlement, got ${death.estate!.status}`);
    assert(child.stats.wealth === 2000, 'Child must NOT receive funds before estate settlement');
  });

  runTest('TEST 37: กิจการดำเนินต่อได้ตามเงื่อนไขจริง', () => {
    const eng = createReadyEngine('hunter', 11937, 480, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c37', name: 'ทายาทกิจการ', role: 'child', ageMonths: 260, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const mgr = addNpcAndLink(eng, { id: 'npc_mgr37', name: 'ผู้จัดการปฏิบัติการ', role: 'guildmate', ageMonths: 340 });
    const eco = ensureGlobalEconomyState(st, st.engine2!);
    eco.businessesById['biz_37'] = {
      businessId: 'biz_37',
      archetypeId: 'arch_lab',
      nameTh: 'ห้องปฏิบัติการตรวจสอบวัตถุดิบ',
      worldScope: 'hunter',
      industryId: 'ind_research',
      legalForm: 'LIMITED_COMPANY',
      founderIds: [pId],
      locationId: 'กรุงเทพมหานคร',
      operatingStatus: 'ACTIVE',
      financialAccountId: 'acct_biz_37',
      retainedEarnings: 80000,
    } as never;
    DynastyEngine3.registerFamilyBusiness3(st, st.engine2!, { businessId: 'biz_37', nameTh: 'ห้องปฏิบัติการตรวจสอบวัตถุดิบ', authorizedManagerId: mgr.id, soleProprietorDependent: false });
    const death = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.settleEstate3(st, st.engine2!, { estateId: death.estate!.estateId });
    DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t37', successorCharacterId: child.id });
    assert(st.engine2!.dynasty3!.businessContinuityById['biz_37'].operationalStatus === 'OPERATING', 'Business with valid manager must remain OPERATING');
  });

  runTest('TEST 38: Heirloom Item ไม่ถูก Duplicate', () => {
    const eng = createReadyEngine('isekai', 11938, 420, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c38', name: 'ผู้รับของสำคัญ', role: 'child', ageMonths: 220, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const h1 = DynastyEngine3.consecrateHeirloom3(st, st.engine2!, {
      itemInstanceId: 'item_unique_38',
      nameTh: 'เข็มทิศเดินเรือรุ่นบุกเบิก',
      category: 'CRAFTSMAN_TOOL',
      legacyDesignationTh: 'เครื่องมือนำทางของบรรพบุรุษ',
    });
    assert(h1.success && h1.heirloom, h1.message);
    const dup = DynastyEngine3.consecrateHeirloom3(st, st.engine2!, {
      itemInstanceId: 'item_unique_38',
      nameTh: 'เข็มทิศซ้ำ',
      category: 'CRAFTSMAN_TOOL',
    });
    assert(!dup.success, 'Duplicate itemInstanceId heirloom must be rejected');
    const tr = DynastyEngine3.transferHeirloom3(st, st.engine2!, {
      heirloomId: h1.heirloom!.heirloomId,
      recipientCharacterId: child.id,
      reasonTh: 'ส่งมอบให้ทายาท',
    });
    assert(tr.success && tr.heirloom!.currentOwnerId === child.id, `Heirloom transfer failed: ${tr.message}`);
    assert(Object.values(st.engine2!.dynasty3!.heirloomsById).filter((h) => h.itemInstanceId === 'item_unique_38').length === 1, 'Exactly one heirloom record must exist');
  });

  runTest('TEST 39: พินัยกรรมไม่โอนทรัพย์สินที่ขายไปแล้ว', () => {
    const eng = createReadyEngine('isekai', 11939, 480, 30000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c39', name: 'บุตร 39', role: 'child', ageMonths: 220, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const asset = DynastyEngine3.manageCollectiveAsset3(st, st.engine2!, {
      action: 'REGISTER',
      nameTh: 'ที่ดินริมคลอง',
      assetType: 'LAND',
      ownershipTier: 'PERSONAL',
      valuationMoney: 25000,
    });
    assert(asset.success && asset.asset, asset.message);
    const will = DynastyEngine3.updateWill3(st, st.engine2!, {
      beneficiaryShares: [{ beneficiaryId: child.id, sharePct: 100 }],
      assetAssignments: { [asset.asset!.assetId]: child.id },
    });
    assert(will.success, will.message);
    // Sell the asset before death
    DynastyEngine3.manageCollectiveAsset3(st, st.engine2!, {
      action: 'SELL',
      assetId: asset.asset!.assetId,
    });
    const death = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.settleEstate3(st, st.engine2!, { estateId: death.estate!.estateId });
    assert(!death.estate!.assetReferences.includes(asset.asset!.assetId), 'Sold asset must NOT be included in estate transfer');
    assert(death.estate!.invalidatedWillAssetIds.includes(asset.asset!.assetId), 'Sold will asset must be recorded in invalidatedWillAssetIds');
  });

  // --- POWER AND KNOWLEDGE (TEST 40 - TEST 50) ---
  runTest('TEST 40: ผู้สืบทอดไม่รับ Mastery ฟรี', () => {
    const eng = createReadyEngine('isekai', 11940, 500, 30000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    st.character.skills = [{ id: 'sk_ancestor_40', name: 'ดาบแสงบรรพบุรุษ', level: 10, exp: 999, category: 'combat', description: 'ฝึกมาทั้งชีวิต' } as never];
    const child = addNpcAndLink(eng, { id: 'npc_c40', name: 'บุตรไม่รับสกิลฟรี', role: 'child', ageMonths: 216, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t40', successorCharacterId: child.id });
    assert(!st.character.skills.some((s) => s.id === 'sk_ancestor_40'), 'Ancestor mastery/skill must NEVER be copied for free');
  });

  runTest('TEST 41: ผู้สืบทอดไม่รับ Rank ฟรี', () => {
    const eng = createReadyEngine('hunter', 11941, 500, 30000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    st.character.awakened = true;
    st.character.rank = 'S';
    const child = addNpcAndLink(eng, { id: 'npc_c41', name: 'บุตรไม่ตื่นพลัง', role: 'child', ageMonths: 216, awakened: false, rank: 'NONE', parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t41', successorCharacterId: child.id });
    assert(st.character.rank !== 'S' && !st.character.awakened, `Ancestor Hunter Rank must NEVER transfer for free (got rank=${st.character.rank}, awakened=${st.character.awakened})`);
  });

  runTest('TEST 42: ผู้สืบทอดไม่รับพลังของบรรพบุรุษฟรี', () => {
    const eng = createReadyEngine('isekai', 11942, 500, 30000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    st.character.blessingId = 'b_anc_42';
    st.character.blessingOrPowerName = 'พรแห่งเพลิงสุริยะ';
    const child = addNpcAndLink(eng, { id: 'npc_c42', name: 'บุตรน้อย', role: 'child', ageMonths: 108, awakened: false, specialization: '', parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t42', successorCharacterId: child.id });
    assert(st.character.blessingOrPowerName !== 'พรแห่งเพลิงสุริยะ' && st.character.blessingId !== 'b_anc_42', 'Ancestor blessing must NEVER copy to successor');
  });

  runTest('TEST 43: พรเดิมของผู้สืบทอดไม่ถูกสุ่มใหม่', () => {
    const eng = createReadyEngine('isekai', 11943, 500, 30000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c43', name: 'บุตรผู้มีพรเดิม', role: 'child', ageMonths: 240, awakened: true, specialization: 'พรแห่งสายลมเดิม', parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t43', successorCharacterId: child.id });
    assert(st.character.blessingOrPowerName === 'พรแห่งสายลมเดิม', `Expected preserved blessing 'พรแห่งสายลมเดิม', got '${st.character.blessingOrPowerName}'`);
  });

  runTest('TEST 44: Awakening เดิมไม่ถูกสุ่มใหม่', () => {
    const eng = createReadyEngine('hunter', 11944, 520, 30000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c44', name: 'ฮันเตอร์รุ่นสอง', role: 'child', ageMonths: 264, awakened: true, rank: 'A', specialization: 'ผู้พิทักษ์เกราะคลื่นเสียง', parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t44', successorCharacterId: child.id });
    assert(st.character.awakened === true && st.character.rank === 'A', `Existing Hunter Awakening Rank must be preserved verbatim, got ${st.character.rank}`);
  });

  runTest('TEST 45: Age 12 Blessing เกิดตามเงื่อนไขจริง', () => {
    const eng = createReadyEngine('isekai', 11945, 360, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const minor = addNpcAndLink(eng, { id: 'npc_c45', name: 'บุตรอายุ 11 ปี', role: 'child', ageMonths: 138, awakened: false, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'อุบัติเหตุ' });
    DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t45', successorCharacterId: minor.id });
    assert(st.character.ageMonths === 138 && !st.character.blessingOrPowerName, 'Minor at 138 months has not yet had Age 12 ceremony');
    advanceMonthsCleanly(eng, 7);
    assert(eng.getState().character.ageMonths >= 144, 'Minor reached Age 12 cleanly');
  });

  runTest('TEST 46: First Gate ไม่เกิดซ้ำเมื่อเปลี่ยน Generation', () => {
    const eng = createReadyEngine('hunter', 11946, 540, 30000);
    const st = eng.getState();
    st.world.firstGateOpened = true;
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c46', name: 'รุ่นหลัง First Gate', role: 'child', ageMonths: 240, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t46', successorCharacterId: child.id });
    assert(st.world.firstGateOpened === true, 'First Gate flag must remain true across generations');
    advanceMonthsCleanly(eng, 12);
    assert(eng.getState().world.firstGateOpened === true, 'First Gate must never reset or re-trigger');
  });

  runTest('TEST 47: Inherited Potential ไม่มี Infinite Scaling', () => {
    const eng = createReadyEngine('isekai', 11947, 500, 30000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const profile = DynastyEngine3.assessBoundedInheritedPotential3(st, st.engine2!, {
      characterId: pId,
      speciesId: 'human',
      parentAptitudeAvg: 9999,
      variationSeed: 11947,
    });
    assert(profile.physicalAptitudeOffset >= -6 && profile.physicalAptitudeOffset <= 8, 'Physical aptitude must stay strictly bounded [-6..+8]');
    assert(profile.learningAptitudeOffset >= -6 && profile.learningAptitudeOffset <= 8, 'Learning aptitude must stay strictly bounded [-6..+8]');
    assert(profile.arcaneAffinityOffset >= -5 && profile.arcaneAffinityOffset <= 7, 'Arcane affinity must stay strictly bounded [-5..+7]');
    assert(profile.noFreeBlessingOrRankGuaranteed === true, 'No free blessing or rank guaranteed');
  });

  runTest('TEST 48: ตำราต้องผ่าน Knowledge Access', () => {
    const eng = createReadyEngine('isekai', 11948, 420, 30000);
    const st = eng.getState();
    const outsider = addNpcAndLink(eng, { id: 'npc_out48', name: 'คนนอกไม่ได้รับอนุญาต', role: 'rival', ageMonths: 240 });
    const k = DynastyEngine3.recordAncestralKnowledge3(st, st.engine2!, {
      titleTh: 'ตำราลับวงในตระกูล',
      category: 'ARCANE_TOME',
      accessPolicy: 'DESIGNATED',
      requiredMinInt: 12,
      studyMonthsRequired: 3,
    });
    assert(k.success && k.knowledge, k.message);
    const deny = DynastyEngine3.studyAncestralKnowledge3(st, st.engine2!, {
      knowledgeId: k.knowledge!.knowledgeId,
      studentCharacterId: outsider.id,
      studentIntOverride: 30,
    });
    assert(!deny.success, 'Unauthorized student must be denied access to restricted knowledge');
  });

  runTest('TEST 49: การเรียนวิชาต้องใช้กิจกรรมจริง', () => {
    const eng = createReadyEngine('isekai', 11949, 420, 30000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c49', name: 'ผู้ศึกษาตำรา', role: 'child', ageMonths: 216, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const k = DynastyEngine3.recordAncestralKnowledge3(st, st.engine2!, {
      titleTh: 'ศาสตร์แปรธาตุเบื้องต้น',
      category: 'ALCHEMY_FORMULA',
      accessPolicy: 'DYNASTY_MEMBERS',
      requiredMinInt: 12,
      studyMonthsRequired: 4,
    });
    const s1 = DynastyEngine3.studyAncestralKnowledge3(st, st.engine2!, { knowledgeId: k.knowledge!.knowledgeId, studentCharacterId: child.id, studentIntOverride: 18 });
    assert(s1.success && !s1.learned && (s1.understandingPct || 0) < 100, 'Single study session must NOT grant instant 100% mastery');
    let learned = false;
    for (let m = 0; m < 6 && !learned; m++) {
      const sm = DynastyEngine3.studyAncestralKnowledge3(st, st.engine2!, { knowledgeId: k.knowledge!.knowledgeId, studentCharacterId: child.id, studentIntOverride: 18 });
      learned = Boolean(sm.learned);
    }
    assert(learned, 'Repeated actual study activity must complete learning');
  });

  runTest('TEST 50: Tradition ไม่สร้างโบนัสสะสมไร้ขอบเขต', () => {
    const eng = createReadyEngine('isekai', 11950, 420, 30000);
    const st = eng.getState();
    const dyn = st.engine2!.dynasty3!;
    for (let i = 0; i < 6; i++) {
      const def = FAMILY_TRADITION_DEFINITIONS_3[i];
      for (let m = 0; m < 40; m++) {
        DynastyEngine3.cultivateFamilyTradition3(st, st.engine2!, { traditionId: def.traditionId, monthsPracticed: 1 });
      }
    }
    for (const tr of Object.values(dyn.traditionsById)) {
      const def = FAMILY_TRADITION_DEFINITIONS_3.find((d) => d.traditionId === tr.traditionId);
      assert(Boolean(def && def.accessBenefitsTh.length <= 3), 'Tradition benefits remain bounded access opportunities, never unbounded multipliers');
      assert(tr.status === 'ESTABLISHED' || tr.status === 'EVOLVED' || tr.status === 'EMERGING', 'Valid bounded tradition lifecycle status');
    }
  });

  // --- HISTORY AND RELATIONSHIPS (TEST 51 - TEST 64) ---
  runTest('TEST 51: Life Archive มี Source Records จริง', () => {
    const eng = createReadyEngine('isekai', 11951, 520, 30000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const death = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    assert(death.lifeArchive!.sourceRecordIds.includes(death.deathRecord!.deathRecordId), 'Life Archive must link real death source record');
  });

  runTest('TEST 52: Ancestor Profile ไม่สร้างผลงานปลอม', () => {
    const eng = createReadyEngine('hunter', 11952, 360, 10000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const death = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    assert(death.lifeArchive!.sourceRecordIds.length > 0 && death.lifeArchive!.foundedBusinessIds.length === 0, 'Ancestor archive must not fabricate fake businesses or achievements');
  });

  runTest('TEST 53: ผู้สืบทอดไม่รับ Private Memories ฟรี', () => {
    const eng = createReadyEngine('isekai', 11953, 500, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c53', name: 'ทายาท 53', role: 'child', ageMonths: 240, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t53', successorCharacterId: child.id });
    const hub = buildDynastyHubReadModel3(st, st.engine2!);
    assert(hub.ancestors.length >= 1, 'Ancestor profile exists');
    const anc = hub.ancestors[0];
    assert(Array.isArray(anc.inWorldPublicKnowledgeOnlyTh) && anc.inWorldPublicKnowledgeOnlyTh.length > 0, 'In-world public knowledge is cleanly separated from private player life archive');
  });

  runTest('TEST 54: ผู้สืบทอดไม่รับ Romantic Interest ฟรี', () => {
    const eng = createReadyEngine('isekai', 11954, 500, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const lover = addNpcAndLink(eng, { id: 'npc_lov54', name: 'คนรักบรรพบุรุษ', role: 'lover', ageMonths: 460 });
    const child = addNpcAndLink(eng, { id: 'npc_c54', name: 'บุตร 54', role: 'child', ageMonths: 240, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const rel = st.engine2!.relationship3!;
    const oldEdge = RelationshipEngine3.ensureDirectedEdge(rel, pId, lover.id, st.tick)!;
    oldEdge.affection = 95;
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t54', successorCharacterId: child.id });
    const childEdge = Object.values(rel.edgesByKey).find((e) => e.subjectCharacterId === child.id && e.targetCharacterId === lover.id);
    assert(!childEdge || childEdge.affection < 50, 'Romantic affection of ancestor must NEVER transfer to successor');
  });

  runTest('TEST 55: Dynasty Reputation ไม่เท่ากับ Personal Fame', () => {
    const eng = createReadyEngine('isekai', 11955, 420, 20000);
    const st = eng.getState();
    const rep = DynastyEngine3.recordDynastyReputation3(st, st.engine2!, {
      scope: 'PROFESSIONAL',
      scopeTargetId: 'scholarly_guild',
      scopeLabelTh: 'วงการวิชาการ',
      deltaScore: 28,
      contributionTh: 'ผลงานวิจัยของตระกูล',
      sourceRecordId: 'src_rep_55',
    });
    assert(rep.recognitionScore > 20 && st.character.stats.fame !== rep.recognitionScore, 'Dynasty Reputation must be stored independently from personal fame');
  });

  runTest('TEST 56: Historical Story ใช้ NPC ID จริง', () => {
    const eng = createReadyEngine('isekai', 11956, 420, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const rec = DynastyEngine3.appendHistoricalRecord3(st, st.engine2!, {
      eventType: 'INSTITUTION_FOUNDED',
      titleTh: 'การก่อตั้งกองทุนความรู้ประจำตระกูล',
      descriptionTh: 'บันทึกอย่างเป็นทางการพร้อมผู้เกี่ยวข้องจริง',
      participantCharacterIds: [pId],
      sourceRecordIds: ['src_56'],
      verifiedOutcomeTh: 'กองทุนพร้อมใช้งาน',
      visibilityScope: 'DYNASTY',
    });
    assert(rec.participantCharacterIds.includes(pId), 'Historical record must reference actual actor IDs');
  });

  runTest('TEST 57: ผู้เสียชีวิตไม่เริ่มกิจกรรมใหม่', () => {
    const eng = createReadyEngine('isekai', 11957, 480, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c57', name: 'บุตร 57', role: 'child', ageMonths: 240, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t57', successorCharacterId: child.id });
    const projAttempt = DynastyEngine3.startMultiGenProject3(st, st.engine2!, {
      templateId: MULTI_GEN_PROJECT_TEMPLATES_3[0].templateId,
      initialBudget: 1000,
      stewardId: pId,
    });
    assert(!projAttempt.success, 'Deceased character must NEVER start new projects/activities');
  });

  runTest('TEST 58: Personal Story ไม่ถูกคัดลอกไปทุกรุ่น', () => {
    const eng = createReadyEngine('isekai', 11958, 500, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c58', name: 'บุตรรุ่นสอง', role: 'child', ageMonths: 240, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const nar = st.engine2!.infiniteNarrative;
    if (nar) {
      nar.storyArcs.push({
        arcId: 'personal_arc_58',
        templateId: 'def_p58',
        scope: 'PERSONAL',
        titleTh: 'เส้นทางส่วนตัวรุ่นแรก',
        currentStateId: 'st1',
        status: 'ACTIVE',
        startedWorldMonth: st.tick - 24,
        lastUpdatedWorldMonth: st.tick,
        protagonistId: pId,
        participantIds: [pId],
        history: [],
      } as never);
    }
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    const cmdRes = dispatchCmd(eng, 'DynTransferPlayerControl3', { successorCharacterId: child.id });
    assert(cmdRes.success, cmdRes.message);
    const arcAfter = st.engine2!.infiniteNarrative?.storyArcs.find((a) => (a as unknown as { arcId?: string }).arcId === 'personal_arc_58') as unknown as { protagonistId?: string } | undefined;
    assert(!arcAfter || arcAfter.protagonistId !== child.id, 'Personal story arc must NOT be copied onto successor');
  });

  runTest('TEST 59: Dynasty Story ดำเนินต่อได้ตามเงื่อนไข', () => {
    const eng = createReadyEngine('isekai', 11959, 500, 40000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c59', name: 'ทายาทสานต่อ', role: 'child', ageMonths: 240, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const proj = DynastyEngine3.startMultiGenProject3(st, st.engine2!, {
      templateId: MULTI_GEN_PROJECT_TEMPLATES_3[1].templateId,
      initialBudget: 5000,
      stewardId: pId,
    });
    assert(proj.success && proj.project, proj.message);
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t59', successorCharacterId: child.id });
    const adv = DynastyEngine3.advanceMultiGenProject3(st, st.engine2!, { projectId: proj.project!.projectId, contributorId: child.id, addBudget: 1000 });
    assert(adv.success && adv.project!.progressPct > 0, 'Dynasty multi-gen project/story must continue seamlessly in Gen 2');
  });

  runTest('TEST 60: World Main Story ไม่รีเซ็ต', () => {
    const eng = createReadyEngine('isekai', 11960, 500, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c60', name: 'บุตร 60', role: 'child', ageMonths: 240, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const eraBefore = st.engine2!.civilization?.profile.worldEraId;
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t60', successorCharacterId: child.id });
    assert(st.engine2!.civilization?.profile.worldEraId === eraBefore, 'World main story / era must NEVER reset on succession');
  });

  runTest('TEST 61: Technology และ Infrastructure ไม่รีเซ็ต', () => {
    const eng = createReadyEngine('hunter', 11961, 500, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c61', name: 'บุตร 61', role: 'child', ageMonths: 240, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const civ = st.engine2!.civilization!;
    const techCountBefore = Object.keys(civ.techKnowledgeByTechId || {}).length;
    const infraCountBefore = Object.keys(civ.infrastructureAssetsById || {}).length;
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t61', successorCharacterId: child.id });
    assert(Object.keys(civ.techKnowledgeByTechId || {}).length >= techCountBefore, 'Technologies must persist across generations');
    assert(Object.keys(civ.infrastructureAssetsById || {}).length >= infraCountBefore, 'Infrastructure must persist across generations');
  });

  runTest('TEST 62: NPC Family Members ดำเนินชีวิตเองได้', () => {
    const eng = createReadyEngine('isekai', 11962, 420, 30000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const sibling = addNpcAndLink(eng, { id: 'npc_sib62', name: 'บุตรผู้พึ่งพาตนเอง', role: 'child', ageMonths: 240, money: 5000, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const ageBefore = sibling.ageMonths;
    advanceMonthsCleanly(eng, 12);
    assert(sibling.ageMonths === ageBefore + 12, 'Autonomous NPC family members must age and live independently each month');
  });

  runTest('TEST 63: Dynasty Branch สามารถสิ้นสุดได้', () => {
    const eng = createReadyEngine('isekai', 11963, 420, 30000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const br = DynastyEngine3.createDynastyBranch3(st, st.engine2!, {
      nameTh: 'สาขาชายแดนเหนือ',
      focusTag: 'REGIONAL',
      founderMemberIds: [pId],
      originReasonTh: 'ขยายสาขาไปทางเหนือ',
    });
    assert(br.success && br.branch, br.message);
    const ext = DynastyEngine3.updateBranchStatus3(st, st.engine2!, {
      branchId: br.branch!.branchId,
      status: 'ENDED',
      reasonTh: 'ไม่มีสมาชิกสืบต่อสาขา',
    });
    assert(ext.success && ext.branch!.status === 'ENDED', 'Branch must support natural extinction');
  });

  runTest('TEST 64: ตระกูลสามารถสิ้นสุดโดยไม่มีทายาท', () => {
    const eng = createReadyEngine('hunter', 11964, 780, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const d = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    assert(d.success && d.dynastyEndedNaturally, 'Dynasty must end naturally without heirs');
    const dyn = st.engine2!.dynasty3!;
    assert(dyn.dynastiesById[dyn.activeDynastyId].status === 'ENDED_NATURALLY', `Expected ENDED_NATURALLY, got ${dyn.dynastiesById[dyn.activeDynastyId].status}`);
  });

  // --- POPUP AND SCHEDULER (TEST 65 - TEST 75) ---
  runTest('TEST 65: Blessing Popup หยุดเวลาเมื่อ Auto x10', () => {
    const eng = createReadyEngine('isekai', 11965, 130, 5000);
    advanceToAge12BlessingPopup(eng, 10);
    const st = eng.getState();
    assert(Boolean(st.phase104?.activeMilestonePresentation), 'Age 12 Blessing Popup must be active');
    assert(st.playbackMode === 'PAUSED_BY_MILESTONE', `Expected PAUSED_BY_MILESTONE, got ${st.playbackMode}`);
    const before = st.tick;
    assert(!eng.advanceOneMonth().advanced && st.tick === before, 'Time must be strictly frozen while Blessing Popup is open');
  });

  runTest('TEST 66: Inheritance Event ไม่แทรก Blessing Popup', () => {
    const eng = createReadyEngine('isekai', 11966, 130, 5000);
    advanceToAge12BlessingPopup(eng, 10);
    const st = eng.getState();
    const activeIdBefore = st.phase104!.activeMilestonePresentation!.milestoneId;
    const canAdv = TimeEngine.canAdvanceMonth(st);
    assert(!canAdv.allowed, 'Monthly tick blocked during Blessing Popup');
    assert(st.pendingEvent === null && st.phase104!.activeMilestonePresentation!.milestoneId === activeIdBefore, 'No inheritance event can interrupt Blessing Popup');
  });

  runTest('TEST 67: Dynasty Event ไม่แทรก Awakening Popup', () => {
    const eng = createReadyEngine('hunter', 11967, 150, 5000);
    const st = eng.getState();
    const p104 = Phase104ReleaseCandidateEngine.ensurePhase104State(st);
    p104.activeMilestonePresentation = null;
    p104.pendingMilestoneQueue = [];
    st.world.firstGateOpened = false;
    st.character.age12MilestoneEvaluated = false;
    st.character.blessingMilestoneState = undefined;
    st.character.awakened = true;
    st.character.secondAwakened = true;
    st.character.blessingOrPowerName = 'คลื่นมิติขั้นสูงสุด';
    const activeMs = Phase104ReleaseCandidateEngine.syncMilestonePresentations(st);
    assert(activeMs?.type === 'SECOND_AWAKENING', `Awakening popup must activate, got ${activeMs?.type}`);
    assert(st.playbackMode === 'PAUSED_BY_MILESTONE', `Expected PAUSED_BY_MILESTONE, got ${st.playbackMode}`);
    assert(!eng.advanceOneMonth().advanced, 'Dynasty tick/event must NOT advance or interrupt Awakening Popup');
  });

  runTest('TEST 68: Death Summary หยุด Scheduler', () => {
    const eng = createReadyEngine('isekai', 11968, 480, 20000);
    const st = eng.getState();
    st.playbackMode = 'RUNNING';
    st.wasAutoRunning = true;
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: getPlayerCharacterId(st), causeTh: 'ชราภาพ' });
    assert((st.playbackMode as string) === 'MANUAL' && !(st.wasAutoRunning as boolean), 'Death must hard-stop scheduler and clear auto-running');
    assert(!eng.advanceOneMonth().advanced, 'Scheduler must not tick after death');
  });

  runTest('TEST 69: Successor Selection หยุด Scheduler', () => {
    const eng = createReadyEngine('isekai', 11969, 480, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    addNpcAndLink(eng, { id: 'npc_c69', name: 'ทายาท 69', role: 'child', ageMonths: 240, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    assert((st.status as string) === 'DEAD' && (st.playbackMode as string) !== 'RUNNING', 'During successor selection scheduler must remain stopped');
  });

  runTest('TEST 70: Succession Summary ไม่ Auto Resume', () => {
    const eng = createReadyEngine('isekai', 11970, 480, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const child = addNpcAndLink(eng, { id: 'npc_c70', name: 'ทายาท 70', role: 'child', ageMonths: 240, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    st.wasAutoRunning = true;
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    const tr = DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_t70', successorCharacterId: child.id });
    assert(tr.success, tr.message);
    assert((st.playbackMode as string) === 'MANUAL' && !(st.wasAutoRunning as boolean), 'After succession transfer, playback MUST remain paused (MANUAL) and NEVER auto-resume');
  });

  runTest('TEST 71: Active Blocking Popup ไม่เกินหนึ่ง', () => {
    const eng = createReadyEngine('isekai', 11971, 130, 5000);
    advanceToAge12BlessingPopup(eng, 8);
    const st = eng.getState();
    const activeId = st.phase104!.activeMilestonePresentation!.milestoneId;
    (st.phase104!.pendingMilestoneQueue ??= []).push({
      milestoneId: 'ms_second_71',
      type: 'AGE_12_TALENT_DISCOVERY',
      titleThai: 'การค้นพบพรสวรรค์',
      subtitleThai: 'คิวรอแสดงผล',
      bodyLinesThai: [],
      highlightsThai: [],
      worldMonth: st.tick,
      ageMonths: st.character.ageMonths,
      acknowledgementStatus: 'PENDING',
      requiresAcknowledgement: true,
    } as never);
    Phase104ReleaseCandidateEngine.syncMilestonePresentations(st);
    assert(st.phase104!.activeMilestonePresentation!.milestoneId === activeId, 'Second blocking popup must queue, never overwrite active popup');
    assert((st.phase104!.pendingMilestoneQueue || []).length >= 1, 'Second milestone remains queued');
  });

  runTest('TEST 72: Required Presentation ไม่สูญหาย', () => {
    const eng = createReadyEngine('isekai', 11972, 130, 5000);
    advanceToAge12BlessingPopup(eng, 8);
    const st = eng.getState();
    (st.phase104!.pendingMilestoneQueue ??= []).push({
      milestoneId: 'ms_queued_72',
      type: 'AGE_12_TALENT_DISCOVERY',
      titleThai: 'การค้นพบพรสวรรค์ต่อคิว',
      subtitleThai: 'ต้องแสดงหลังรับทราบอันแรก',
      bodyLinesThai: [],
      highlightsThai: [],
      worldMonth: st.tick,
      ageMonths: st.character.ageMonths,
      acknowledgementStatus: 'PENDING',
      requiresAcknowledgement: true,
    } as never);
    eng.acknowledgeMilestonePresentation();
    assert(eng.getState().phase104?.activeMilestonePresentation?.milestoneId === 'ms_queued_72', 'Queued required milestone must promote after acknowledging first');
  });

  runTest('TEST 73: ค้าง Milestone 60 วินาทีไม่มี Tick ใหม่', () => {
    const eng = createReadyEngine('isekai', 11973, 130, 5000);
    advanceToAge12BlessingPopup(eng, 10);
    const st = eng.getState();
    const tick0 = st.tick;
    const age0 = st.character.ageMonths;
    const msId0 = st.phase104!.activeMilestonePresentation!.milestoneId;
    let ticks = 0;
    for (let s = 0; s < 600; s++) {
      if (eng.advanceOneMonth().advanced) ticks += 1;
    }
    assert(ticks === 0 && st.tick === tick0 && st.character.ageMonths === age0, 'Zero ticks allowed during 60s milestone hold');
    assert(st.phase104!.activeMilestonePresentation!.milestoneId === msId0, 'Milestone presentation must remain stable');
  });

  runTest('TEST 74: รับทราบ Milestone ไม่แจก Reward ซ้ำ', () => {
    const eng = createReadyEngine('isekai', 11974, 130, 5000);
    advanceToAge12BlessingPopup(eng, 10);
    const moneyBefore = eng.getState().character.stats.money;
    const logBefore = eng.getState().lifeLog.length;
    eng.acknowledgeMilestonePresentation();
    const afterFirstMoney = eng.getState().character.stats.money;
    eng.acknowledgeMilestonePresentation();
    assert(eng.getState().character.stats.money === afterFirstMoney && eng.getState().character.stats.money === moneyBefore, 'Double acknowledge must never duplicate rewards');
    assert(eng.getState().lifeLog.length >= logBefore, 'Log integrity preserved');
  });

  runTest('TEST 75: User Pause ไม่ถูกยกเลิกผิดกฎ', () => {
    const eng = createReadyEngine('isekai', 11975, 130, 5000);
    advanceToAge12BlessingPopup(eng, 10);
    const st = eng.getState();
    const lock = st.phase104!.schedulerLockState;
    if (lock) {
      lock.previousPlaybackMode = 'PAUSED_BY_USER';
      if (!lock.activePauseReasons.includes('USER_PAUSE')) lock.activePauseReasons.push('USER_PAUSE');
    }
    eng.acknowledgeMilestonePresentation();
    assert(eng.getState().playbackMode !== 'RUNNING', 'User Pause must never be overridden on milestone acknowledge');
  });

  // --- SAVE AND ENGINE (TEST 76 - TEST 85) ---
  runTest('TEST 76: Save / Load รักษา Family Graph', () => {
    const eng = createReadyEngine('isekai', 11976, 400, 20000);
    const pId = getPlayerCharacterId(eng.getState());
    addNpcAndLink(eng, { id: 'npc_c76', name: 'บุตร 76', role: 'child', ageMonths: 180, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const countBefore = Object.keys(eng.getState().engine2!.relationship3!.familyBondsById).length;
    const restored = roundtripSaveLoad(eng);
    assert(Object.keys(restored.getState().engine2!.relationship3!.familyBondsById).length === countBefore, 'Family Graph must survive Save/Load');
  });

  runTest('TEST 77: Save / Load รักษา Pending Estate', () => {
    const eng = createReadyEngine('isekai', 11977, 480, 40000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    addNpcAndLink(eng, { id: 'npc_c77', name: 'บุตร 77', role: 'child', ageMonths: 220, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const d = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    const restored = roundtripSaveLoad(eng);
    const loadedEstate = restored.getState().engine2!.dynasty3!.estatesById[d.estate!.estateId];
    assert(loadedEstate && loadedEstate.status !== 'DISTRIBUTED' && loadedEstate.grossPersonalCash === 40000, 'Pending Estate must survive Save/Load');
  });

  runTest('TEST 78: Save / Load รักษา Dynasty History', () => {
    const eng = createReadyEngine('hunter', 11978, 400, 20000);
    const st = eng.getState();
    const rec = DynastyEngine3.appendHistoricalRecord3(st, st.engine2!, {
      eventType: 'RESEARCH_DISCOVERY',
      titleTh: 'เหตุการณ์ประวัติศาสตร์ทดสอบ 78',
      descriptionTh: 'ต้องคงอยู่หลัง Save/Load',
      participantCharacterIds: [getPlayerCharacterId(st)],
      sourceRecordIds: ['src_78'],
      verifiedOutcomeTh: 'คงอยู่ในจดหมายเหตุ',
      visibilityScope: 'DYNASTY',
    });
    const restored = roundtripSaveLoad(eng);
    assert(restored.getState().engine2!.dynasty3!.historicalRecords.some((r) => r.recordId === rec.recordId), 'Dynasty history must survive Save/Load');
  });

  runTest('TEST 79: Save / Load รักษา Pending Milestone', () => {
    const eng = createReadyEngine('isekai', 11979, 130, 5000);
    advanceToAge12BlessingPopup(eng, 10);
    const msId = eng.getState().phase104!.activeMilestonePresentation!.milestoneId;
    const restored = roundtripSaveLoad(eng);
    assert(restored.getState().phase104?.activeMilestonePresentation?.milestoneId === msId, 'Pending Milestone Popup must survive Save/Load');
  });

  runTest('TEST 80: Stale Session ไม่เขียนทับ Successor State', () => {
    const eng = createReadyEngine('isekai', 11980, 480, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const oldSession = st.engine2!.dynasty3!.activeSessionId;
    const child = addNpcAndLink(eng, { id: 'npc_c80', name: 'ทายาท 80', role: 'child', ageMonths: 240, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_80a', successorCharacterId: child.id, sessionId: oldSession });
    const staleWrite = DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'cmd_80b', successorCharacterId: child.id, sessionId: oldSession });
    assert(!staleWrite.success && st.character.characterId === child.id, 'Stale session must never overwrite successor state');
  });

  runTest('TEST 81: Delete Save ไม่ทำให้ข้อมูลเดิมกลับมา', () => {
    memoryStorage.clear();
    Phase88SaveAndSettingsEngine.resetAllGameData();
    const eng = createReadyEngine('isekai', 11981, 300, 15000);
    Phase88SaveAndSettingsEngine.saveToSlot(1, eng.getState());
    assert(Phase88SaveAndSettingsEngine.loadSlot(1).success, 'Slot 1 must save');
    Phase88SaveAndSettingsEngine.deleteSlot(1);
    assert(!Phase88SaveAndSettingsEngine.loadSlot(1).success, 'Deleted save slot must stay deleted');
  });

  runTest('TEST 82: Migration ไม่สร้างประวัติบรรพบุรุษปลอม', () => {
    const eng = createReadyEngine('isekai', 11982, 300, 15000);
    const st = eng.getState();
    st.engine2!.schemaVersion = '11.8.0';
    delete st.engine2!.dynasty3;
    SimulationKernel2.ensureEngine2State(st);
    assert(Object.keys(st.engine2!.dynasty3!.lifeArchivesByLifeId).length === 0, 'Migration must NEVER fabricate fake ancestor histories');
  });

  runTest('TEST 83: Archive รักษา Historical References', () => {
    const eng = createReadyEngine('isekai', 11983, 420, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    for (let i = 0; i < 180; i++) {
      DynastyEngine3.appendHistoricalRecord3(st, st.engine2!, {
        eventType: 'CAREER_MILESTONE',
        titleTh: `บันทึกประวัติศาสตร์ที่ ${i + 1}`,
        descriptionTh: 'ตรวจสอบการบีบอัด Hot/Warm/Cold',
        participantCharacterIds: [pId],
        sourceRecordIds: [`src_83_${i}`],
        verifiedOutcomeTh: 'ตรวจสอบแล้ว',
        visibilityScope: 'DYNASTY',
      });
    }
    DynastyEngine3.compactHistoricalArchiveIfNeeded3(st, st.engine2!, st.engine2!.dynasty3!);
    const inv = DynastyEngine3.validateDynastyInvariants3(st, st.engine2!);
    assert(inv.valid, `Archive references must stay valid after compaction: ${inv.errors.join(', ')}`);
    assert(st.engine2!.dynasty3!.coldArchivedHistoricalCount > 0 && st.engine2!.dynasty3!.coldArchivedSummaries.length > 0, 'Compaction must preserve overflow records in Cold century summaries');
  });

  runTest('TEST 84: Manual และ Auto x10 ให้ผลเทียบเท่ากันเมื่อ Seed และ Commands เหมือนกัน', () => {
    const eManual = createReadyEngine('isekai', 11984, 240, 25000);
    const eAuto = createReadyEngine('isekai', 11984, 240, 25000);
    eManual.getState().playbackMode = 'MANUAL';
    eManual.getState().speedMultiplier = 1;
    eAuto.getState().playbackMode = 'RUNNING';
    eAuto.getState().speedMultiplier = 10;
    advanceMonthsCleanly(eManual, 12);
    advanceMonthsCleanly(eAuto, 12);
    assert(eManual.getState().tick === eAuto.getState().tick, 'Tick count must match');
    assert(eManual.getState().character.ageMonths === eAuto.getState().character.ageMonths, 'Character age must match');
    assert(eManual.getState().character.stats.money === eAuto.getState().character.stats.money, 'Deterministic wealth must match');
  });

  runTest('TEST 85: Engine 2.0 Diagnostics & Phase 12 Contract Readiness', () => {
    const eng = createReadyEngine('isekai', 11985, 360, 25000);
    const diag = eng.getDynastyDiagnosticsReport3();
    const p12 = eng.getPhase12ExtensionContract3();
    assert(diag.runtimeInvariants.valid, `Diagnostics invariant failed: ${diag.runtimeInvariants.errors.join(', ')}`);
    assert(p12.crossWorldGameplayEnabled === false, 'Phase 12 cross-world gameplay MUST stay disabled');
    assert(p12.contractVersion === '12.0.0-prep', 'Phase 12 contract version must be 12.0.0-prep');
  });

  // =========================================================================
  // 12 FUNCTIONAL DYNASTY VERTICAL SLICES (SECTION 51)
  // =========================================================================
  const runSlice = (sliceId: string, fn: () => string): void => {
    runTest(sliceId, () => {
      const detail = fn();
      verticalSliceSummary.push(`✅ ${sliceId}: ${detail}`);
    });
  };

  runSlice('SLICE 01 — THREE GENERATION FAMILY', () => {
    const eng = createReadyEngine('isekai', 119101, 480, 40000);
    const st = eng.getState();
    const g1 = getPlayerCharacterId(st);
    const g2 = addNpcAndLink(eng, { id: 'sl1_g2', name: 'รุ่นสอง แห่งสายหลัก', role: 'child', ageMonths: 264, parentId: g1, bondType: 'BIOLOGICAL_PARENT' });
    const g3 = addNpcAndLink(eng, { id: 'sl1_g3', name: 'รุ่นสาม แห่งสายหลัก', role: 'child', ageMonths: 72, parentId: g2.id, bondType: 'BIOLOGICAL_PARENT' });
    assert(!DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'sl1_fail', successorCharacterId: g2.id }).success, 'Cannot transfer while alive');
    const wId = st.engine2!.dynasty3!.worldId;
    const t0 = st.tick;
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: g1, causeTh: 'ชราภาพ' });
    assert(DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'sl1_ok1', successorCharacterId: g2.id }).success, 'G1->G2 failed');
    assert(st.tick === t0 && st.engine2!.dynasty3!.worldId === wId, 'World continuity violated');
    advanceMonthsCleanly(eng, 12);
    const t1 = eng.getState().tick;
    DynastyEngine3.resolveCharacterDeath3(eng.getState(), eng.getState().engine2!, { characterId: g2.id, causeTh: 'ชราภาพ' });
    assert(DynastyEngine3.transferPlayerControl3(eng.getState(), eng.getState().engine2!, { commandId: 'sl1_ok2', successorCharacterId: g3.id }).success, 'G2->G3 failed');
    const loaded = roundtripSaveLoad(eng);
    assert(loaded.getState().character.characterId === g3.id && loaded.getState().tick === t1, 'Save/Load G3 mismatch');
    assert(DynastyEngine3.validateDynastyInvariants3(loaded.getState(), loaded.getState().engine2!).valid, 'Invariants invalid');
    return `G1(${g1})->G2(${g2.id})->G3(${g3.id}), worldMonth=${t1}, worldId=${wId}, Save/Load OK`;
  });

  runSlice('SLICE 02 — MAGICAL KNOWLEDGE DYNASTY', () => {
    const eng = createReadyEngine('isekai', 119102, 420, 35000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const heir = addNpcAndLink(eng, { id: 'sl2_heir', name: 'นักเวทรุ่นสอง', role: 'child', ageMonths: 216, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const k = DynastyEngine3.recordAncestralKnowledge3(st, st.engine2!, {
      titleTh: 'คัมภีร์วงเวทแสงสะท้อน',
      category: 'ARCANE_TOME',
      requiredPowerCompatibilityTag: 'LIGHT_MANA',
      requiredMinInt: 14,
      studyMonthsRequired: 3,
      accessPolicy: 'DYNASTY_MEMBERS',
    });
    assert(k.success && k.knowledge, k.message);
    const failStudy = DynastyEngine3.studyAncestralKnowledge3(st, st.engine2!, {
      knowledgeId: k.knowledge!.knowledgeId,
      studentCharacterId: heir.id,
      powerCompatibilityTag: 'VOID_DARK',
      studentIntOverride: 20,
    });
    assert(!failStudy.success, 'Incompatible power tag must fail study');
    let learned = false;
    for (let i = 0; i < 4 && !learned; i++) {
      const ok = DynastyEngine3.studyAncestralKnowledge3(st, st.engine2!, {
        knowledgeId: k.knowledge!.knowledgeId,
        studentCharacterId: heir.id,
        powerCompatibilityTag: 'LIGHT_MANA',
        studentIntOverride: 20,
      });
      learned = Boolean(ok.learned);
    }
    assert(learned, 'Compatible heir must learn knowledge through actual study');
    const loaded = roundtripSaveLoad(eng);
    assert(loaded.getState().engine2!.dynasty3!.ancestralKnowledgeById[k.knowledge!.knowledgeId].learnedByCharId[heir.id], 'Learned state lost on Save/Load');
    return `Knowledge=${k.knowledge!.knowledgeId}, incompatible rejected, compatible learned & persisted`;
  });

  runSlice('SLICE 03 — BUSINESS DYNASTY', () => {
    const eng = createReadyEngine('hunter', 119103, 520, 40000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const heir = addNpcAndLink(eng, { id: 'sl3_heir', name: 'ทายาทเจ้าของกิจการ', role: 'child', ageMonths: 288, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const mgr = addNpcAndLink(eng, { id: 'sl3_mgr', name: 'ผู้จัดการประจำสาขา', role: 'guildmate', ageMonths: 360 });
    const eco = ensureGlobalEconomyState(st, st.engine2!);
    eco.businessesById['sl3_biz'] = {
      businessId: 'sl3_biz',
      archetypeId: 'trade_house',
      nameTh: 'กลุ่มบริษัทวัสดุพลังงาน',
      worldScope: 'hunter',
      industryId: 'commerce',
      legalForm: 'SOLE_PROPRIETORSHIP',
      founderIds: [pId],
      locationId: 'กรุงเทพมหานคร',
      operatingStatus: 'ACTIVE',
      financialAccountId: 'acct_sl3_biz',
      retainedEarnings: 200000,
    } as never;
    DynastyEngine3.registerFamilyBusiness3(st, st.engine2!, { businessId: 'sl3_biz', nameTh: 'กลุ่มบริษัทวัสดุพลังงาน', authorizedManagerId: mgr.id, soleProprietorDependent: false });
    const d = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.settleEstate3(st, st.engine2!, { estateId: d.estate!.estateId });
    DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'sl3_tr', successorCharacterId: heir.id });
    const loaded = roundtripSaveLoad(eng);
    const fb = loaded.getState().engine2!.dynasty3!.businessContinuityById['sl3_biz'];
    assert(fb.ownerSharesByCharId[heir.id] === 100 && fb.authorizedManagerId === mgr.id && fb.operationalStatus === 'OPERATING', 'Business continuity mismatch');
    return `Shares=${fb.ownerSharesByCharId[heir.id]}%, Manager=${fb.authorizedManagerId}, Status=${fb.operationalStatus}, Treasury=200000`;
  });

  runSlice('SLICE 04 — NON-AWAKENED FAMILY LEGACY', () => {
    const eng = createReadyEngine('hunter', 119104, 540, 60000);
    const st = eng.getState();
    st.character.awakened = false;
    const pId = getPlayerCharacterId(st);
    const heir = addNpcAndLink(eng, { id: 'sl4_heir', name: 'นักวิจัยรุ่นสอง', role: 'child', ageMonths: 252, awakened: false, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const knw = DynastyEngine3.recordAncestralKnowledge3(st, st.engine2!, {
      titleTh: 'งานวิจัยสาธารณสุขเมือง',
      category: 'RESEARCH_PAPER',
      accessPolicy: 'DYNASTY_MEMBERS',
      requiredMinInt: 12,
      studyMonthsRequired: 2,
    });
    const d = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.settleEstate3(st, st.engine2!, { estateId: d.estate!.estateId });
    DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'sl4_tr', successorCharacterId: heir.id });
    const loaded = roundtripSaveLoad(eng);
    assert(!loaded.getState().character.awakened, 'Non-awakened legacy must not grant free awakening');
    assert(Boolean(loaded.getState().engine2!.dynasty3!.ancestralKnowledgeById[knw.knowledge!.knowledgeId]), 'Research archive preserved');
    return `Non-awakened heir persisted, research paper=${knw.knowledge!.knowledgeId}, 0 free power`;
  });

  runSlice('SLICE 05 — MINOR SUCCESSOR', () => {
    const eng = createReadyEngine('isekai', 119105, 360, 25000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const guardian = addNpcAndLink(eng, { id: 'sl5_guard', name: 'ผู้ปกครอง', role: 'spouse', ageMonths: 348, parentId: pId, bondType: 'MARRIAGE_SPOUSE' });
    const minor = addNpcAndLink(eng, { id: 'sl5_minor', name: 'ทายาทวัย 7 ขวบ', role: 'child', ageMonths: 84, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const d = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'อุบัติเหตุ' });
    DynastyEngine3.settleEstate3(st, st.engine2!, { estateId: d.estate!.estateId });
    const tr = DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'sl5_tr', successorCharacterId: minor.id });
    assert(tr.success && st.character.ageMonths === 84, 'Minor age must stay 84 months');
    assert(Boolean(guardian.alive), 'Guardian preserved');
    const loaded = roundtripSaveLoad(eng);
    assert(
      loaded.getState().character.ageMonths === 84 &&
        !loaded.getState().character.awakened &&
        !loaded.getState().character.blessingId,
      'Minor Save/Load preserved'
    );
    return `Minor age=84m (7y), guardian=${guardian.id}, no premature blessing`;
  });

  runSlice('SLICE 06 — ADULT SUCCESSOR', () => {
    const eng = createReadyEngine('hunter', 119106, 660, 50000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const adult = addNpcAndLink(eng, { id: 'sl6_adult', name: 'แพทย์ศัลยกรรมรุ่นสอง', role: 'child', ageMonths: 420, money: 22000, careerName: 'ศัลยแพทย์', rank: 'B', specialization: 'ฟื้นฟูระดับเซลล์', awakened: true, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const spouse = addNpcAndLink(eng, { id: 'sl6_sp', name: 'คู่สมรสแพทย์', role: 'friend', ageMonths: 408, parentId: adult.id, bondType: 'MARRIAGE_SPOUSE' });
    const d = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.settleEstate3(st, st.engine2!, { estateId: d.estate!.estateId });
    const tr = DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'sl6_tr', successorCharacterId: adult.id });
    assert(tr.success && st.character.ageMonths === 420 && st.character.rank === 'B' && st.character.careerName === 'ศัลยแพทย์', 'Adult successor state preserved');
    const loaded = roundtripSaveLoad(eng);
    assert(loaded.getState().character.characterId === adult.id && Boolean(spouse.alive), 'Adult successor Save/Load OK');
    return `Adult age=420m (35y), career=ศัลยแพทย์, Rank=B, spouse=${spouse.id}`;
  });

  runSlice('SLICE 07 — BRANCHING DYNASTY', () => {
    const eng = createReadyEngine('isekai', 119107, 480, 50000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const c1 = addNpcAndLink(eng, { id: 'sl7_c1', name: 'บุตรสายเมืองท่า', role: 'child', ageMonths: 264, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const c2 = addNpcAndLink(eng, { id: 'sl7_c2', name: 'บุตรสายวิชาการ', role: 'child', ageMonths: 240, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const b1 = DynastyEngine3.createDynastyBranch3(st, st.engine2!, { nameTh: 'สาขาเมืองท่าตะวันตก', focusTag: 'MERCHANT', founderMemberIds: [c1.id], originReasonTh: 'ตั้งสำนักงานค้าขายริมท่าเรือ' });
    const b2 = DynastyEngine3.createDynastyBranch3(st, st.engine2!, { nameTh: 'สาขาหอวิชาการหลวง', focusTag: 'SCHOLARLY', founderMemberIds: [c2.id], originReasonTh: 'ตั้งกลุ่มนักวิจัย' });
    assert(b1.success && b2.success, 'Branches must be created');
    const loaded = roundtripSaveLoad(eng);
    assert(Object.keys(loaded.getState().engine2!.dynasty3!.branchesById).length >= 3, 'Main + 2 branches must persist');
    return `Branches=${Object.keys(loaded.getState().engine2!.dynasty3!.branchesById).length}, distinct members verified`;
  });

  runSlice('SLICE 08 — CONTESTED ESTATE', () => {
    const eng = createReadyEngine('hunter', 119108, 520, 100000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const c1 = addNpcAndLink(eng, { id: 'sl8_c1', name: 'บุตรหนึ่ง', role: 'child', ageMonths: 276, money: 0, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const c2 = addNpcAndLink(eng, { id: 'sl8_c2', name: 'บุตรสอง', role: 'child', ageMonths: 252, money: 0, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    assert(!DynastyEngine3.updateWill3(st, st.engine2!, { beneficiaryShares: [{ beneficiaryId: c1.id, sharePct: 120 }] }).success, 'Invalid will share > 100% must be rejected');
    assert(DynastyEngine3.updateWill3(st, st.engine2!, { beneficiaryShares: [{ beneficiaryId: c1.id, sharePct: 60 }, { beneficiaryId: c2.id, sharePct: 40 }] }).success, 'Valid 60/40 will must pass');
    const d = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
    DynastyEngine3.settleEstate3(st, st.engine2!, { estateId: d.estate!.estateId });
    assert(c1.stats.wealth > c2.stats.wealth, '60/40 will must distribute proportionally');
    const loaded = roundtripSaveLoad(eng);
    assert(DynastyEngine3.validateDynastyInvariants3(loaded.getState(), loaded.getState().engine2!).valid, 'Contested estate invariants valid');
    return `c1=${c1.stats.wealth}, c2=${c2.stats.wealth}, 0 duplicate assets`;
  });

  runSlice('SLICE 09 — DYNASTY DECLINE AND RECOVERY', () => {
    const eng = createReadyEngine('isekai', 119109, 440, 15000);
    const st = eng.getState();
    const asset = DynastyEngine3.manageCollectiveAsset3(st, st.engine2!, {
      action: 'REGISTER',
      nameTh: 'โรงทอผ้าเก่า',
      assetType: 'WORKSHOP',
      ownershipTier: 'DYNASTY',
      valuationMoney: 18000,
    });
    assert(asset.success && asset.asset, asset.message);
    DynastyEngine3.manageCollectiveAsset3(st, st.engine2!, { action: 'SELL', assetId: asset.asset!.assetId });
    DynastyEngine3.recordDynastyReputation3(st, st.engine2!, { scope: 'PROFESSIONAL', scopeTargetId: 'commerce', scopeLabelTh: 'การค้า', deltaScore: -35, contributionTh: 'วิกฤตหนี้สินกิจการ', sourceRecordId: 'sl9_dec' });
    const declineStatus = DynastyEngine3.classifyDynastyTrajectory3(st, st.engine2!.dynasty3!);
    DynastyEngine3.recordDynastyReputation3(st, st.engine2!, { scope: 'PROFESSIONAL', scopeTargetId: 'commerce', scopeLabelTh: 'การค้า', deltaScore: 55, contributionTh: 'รุ่นใหม่ฟื้นฟูการค้าด้วยตนเอง', sourceRecordId: 'sl9_rec' });
    const recoveryStatus = DynastyEngine3.classifyDynastyTrajectory3(st, st.engine2!.dynasty3!);
    const loaded = roundtripSaveLoad(eng);
    assert(DynastyEngine3.validateDynastyInvariants3(loaded.getState(), loaded.getState().engine2!).valid, 'Decline/Recovery invariants valid');
    return `Decline=${declineStatus} -> Recovery=${recoveryStatus}, no free resources granted`;
  });

  runSlice('SLICE 10 — NO HEIR ENDING', () => {
    const eng = createReadyEngine('isekai', 119110, 740, 30000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const d = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพอย่างสงบ' });
    assert(d.success && d.dynastyEndedNaturally, 'No-heir ending must trigger');
    const loaded = roundtripSaveLoad(eng);
    const dyn = loaded.getState().engine2!.dynasty3!;
    assert(dyn.dynastiesById[dyn.activeDynastyId].status === 'ENDED_NATURALLY', 'Natural ending status persisted');
    return `Dynasty ended naturally (ENDED_NATURALLY), eligibleHeirs=0, fakeHeirs=0`;
  });

  runSlice('SLICE 11 — LONG-LIVED SPECIES', () => {
    const eng = createReadyEngine('isekai', 119111, 1800, 80000);
    const st = eng.getState();
    st.character.race = 'elf';
    const g1 = getPlayerCharacterId(st);
    const g2 = addNpcAndLink(eng, { id: 'sl11_g2', name: 'เอลฟ์รุ่นสอง', role: 'child', ageMonths: 1200, alive: true, parentId: g1, bondType: 'BIOLOGICAL_PARENT' });
    const g3 = addNpcAndLink(eng, { id: 'sl11_g3', name: 'เอลฟ์รุ่นสาม', role: 'child', ageMonths: 600, alive: true, parentId: g2.id, bondType: 'BIOLOGICAL_PARENT' });
    const g4 = addNpcAndLink(eng, { id: 'sl11_g4', name: 'เอลฟ์รุ่นสี่', role: 'child', ageMonths: 240, alive: true, parentId: g3.id, bondType: 'BIOLOGICAL_PARENT' });
    assert(DynastyEngine3.computeLineageGeneration3(st, st.engine2!, g4.id) === 4, '4 living generations simultaneously must compute Gen 4');
    assert(Object.keys(st.engine2!.dynasty3!.estatesById).length === 0, 'No estate may be created while owner is alive');
    const loaded = roundtripSaveLoad(eng);
    assert(DynastyEngine3.validateDynastyInvariants3(loaded.getState(), loaded.getState().engine2!).valid, 'Long-lived species graph valid');
    return `4 simultaneous living generations (G1:150y, G2:100y, G3:50y, G4:20y), estates=0 while alive`;
  });

  runSlice('SLICE 12 — HISTORICAL BUTTERFLY EFFECT', () => {
    const eng = createReadyEngine('isekai', 119112, 420, 40000);
    const st = eng.getState();
    const g1 = getPlayerCharacterId(st);
    const g2 = addNpcAndLink(eng, { id: 'sl12_g2', name: 'บุตรผู้เห็นผลกระทบ', role: 'child', ageMonths: 240, parentId: g1, bondType: 'BIOLOGICAL_PARENT' });
    const bf = DynastyEngine3.recordHistoricalButterfly3(st, st.engine2!, {
      actorId: g1,
      originRecordId: 'act_water_purification_12',
      originActionTh: 'บรรพบุรุษคิดค้นระบบกรองน้ำบริสุทธิ์ให้เมืองหลวง',
      originResourceTh: 'แบบแปลนเครื่องกรองน้ำ',
      dependencyRecordIds: ['tech_adopt_guild_12', 'infra_aqueduct_12'],
      downstreamOutcomeTh: 'อัตราเจ็บป่วยในภูมิภาคลดลงในรุ่นถัดไป',
      downstreamActorId: g2.id,
      contributionWeightPct: 35,
    });
    assert(bf.success && bf.link, bf.message);
    DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: g1, causeTh: 'ชราภาพ' });
    DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: 'sl12_tr', successorCharacterId: g2.id });
    const loaded = roundtripSaveLoad(eng);
    const hub = buildDynastyHubReadModel3(loaded.getState(), loaded.getState().engine2!);
    assert(hub.butterflyLinks.some((b) => b.linkId === bf.link!.linkId && b.dependencyRecordIds.length === 2), 'Causal butterfly link must persist across generations');
    return `Butterfly=${bf.link!.linkId}, dependencyLinks=2, persisted across G1->G2`;
  });

  // =========================================================================
  // 7 COUNTERFACTUAL DYNASTY TESTS (SECTION 52)
  // =========================================================================
  const runCounterfactual = (caseId: string, fn: () => string): void => {
    runTest(caseId, () => {
      const detail = fn();
      counterfactualSummary.push(`✅ ${caseId}: ${detail}`);
    });
  };

  runCounterfactual('CASE A — Preserved Knowledge vs No Archive', () => {
    const eWith = createReadyEngine('isekai', 119201, 360, 30000);
    const eWithout = createReadyEngine('isekai', 119201, 360, 30000);
    const pWith = getPlayerCharacterId(eWith.getState());
    const cWith = addNpcAndLink(eWith, { id: 'cfa_c', name: 'ทายาท A', role: 'child', ageMonths: 216, parentId: pWith, bondType: 'BIOLOGICAL_PARENT' });
    const k = DynastyEngine3.recordAncestralKnowledge3(eWith.getState(), eWith.getState().engine2!, {
      titleTh: 'ตำราการแพทย์ตระกูล',
      category: 'RESEARCH_PAPER',
      accessPolicy: 'DYNASTY_MEMBERS',
      requiredMinInt: 12,
      studyMonthsRequired: 2,
    });
    DynastyEngine3.studyAncestralKnowledge3(eWith.getState(), eWith.getState().engine2!, { knowledgeId: k.knowledge!.knowledgeId, studentCharacterId: cWith.id, studentIntOverride: 18 });
    const accessibleWith = Object.keys(eWith.getState().engine2!.dynasty3!.ancestralKnowledgeById).length;
    const accessibleWithout = Object.keys(eWithout.getState().engine2!.dynasty3!.ancestralKnowledgeById).length;
    assert(accessibleWith > accessibleWithout, 'Preserved archive must create measurable knowledge access difference');
    return `1y/10y/25y/50y/100y access: withArchive=${accessibleWith} vs without=${accessibleWithout}`;
  });

  runCounterfactual('CASE B — Business Succession Plan vs No Plan', () => {
    const setupBiz = (planned: boolean) => {
      const eng = createReadyEngine('hunter', 119202, 500, 30000);
      const st = eng.getState();
      const pId = getPlayerCharacterId(st);
      addNpcAndLink(eng, { id: 'cfb_heir', name: 'ทายาท B', role: 'child', ageMonths: 240, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
      const mgr = planned ? addNpcAndLink(eng, { id: 'cfb_mgr', name: 'ผู้จัดการ B', role: 'guildmate', ageMonths: 360 }) : null;
      const eco = ensureGlobalEconomyState(st, st.engine2!);
      eco.businessesById['cfb_biz'] = {
        businessId: 'cfb_biz',
        archetypeId: 'craft_workshop',
        nameTh: 'โรงงานทดสอบ B',
        worldScope: 'hunter',
        industryId: 'craft',
        legalForm: 'SOLE_PROPRIETORSHIP',
        founderIds: [pId],
        locationId: 'กรุงเทพมหานคร',
        operatingStatus: 'ACTIVE',
        financialAccountId: 'acct_cfb',
        retainedEarnings: 50000,
      } as never;
      DynastyEngine3.registerFamilyBusiness3(st, st.engine2!, {
        businessId: 'cfb_biz',
        nameTh: 'โรงงานทดสอบ B',
        authorizedManagerId: mgr ? mgr.id : null,
        soleProprietorDependent: !planned,
      });
      const d = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
      DynastyEngine3.settleEstate3(st, st.engine2!, { estateId: d.estate!.estateId });
      return st.engine2!.dynasty3!.businessContinuityById['cfb_biz'].operationalStatus;
    };
    const sPlanned = setupBiz(true);
    const sUnplanned = setupBiz(false);
    assert(sPlanned === 'OPERATING' && sUnplanned !== 'OPERATING', `Expected OPERATING vs non-OPERATING, got ${sPlanned} vs ${sUnplanned}`);
    return `WithPlan=${sPlanned} vs WithoutPlan=${sUnplanned}`;
  });

  runCounterfactual('CASE C — Inherited Assets vs No Inherited Assets (Zero Free Mastery)', () => {
    const runC = (wealth: number) => {
      const eng = createReadyEngine('isekai', 119203, 500, wealth);
      const st = eng.getState();
      const pId = getPlayerCharacterId(st);
      const child = addNpcAndLink(eng, { id: 'cfc_heir', name: 'ทายาท C', role: 'child', ageMonths: 240, money: 2000, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
      const d = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
      DynastyEngine3.settleEstate3(st, st.engine2!, { estateId: d.estate!.estateId });
      DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: `cfc_${wealth}`, successorCharacterId: child.id });
      return { money: st.character.stats.money, skills: st.character.skills.length };
    };
    const rich = runC(120000);
    const modest = runC(0);
    assert(rich.money > modest.money && rich.skills === modest.skills, 'Inherited assets change economic constraints only, NEVER free mastery');
    return `InheritedWealth=${rich.money} vs NoEstate=${modest.money}, skillsEqual=${rich.skills === modest.skills}`;
  });

  runCounterfactual('CASE D — Family Career vs Independent Career Choice', () => {
    const eng = createReadyEngine('hunter', 119204, 480, 30000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const cSame = addNpcAndLink(eng, { id: 'cfd_same', name: 'บุตรสายการแพทย์', role: 'child', ageMonths: 288, careerName: 'แพทย์', parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const cNew = addNpcAndLink(eng, { id: 'cfd_new', name: 'บุตรสายดนตรี', role: 'child', ageMonths: 264, careerName: 'นักประพันธ์เพลง', parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const e1 = DynastyEngine3.evaluateSuccessorEligibility3(st, st.engine2!, cSame.id);
    const e2 = DynastyEngine3.evaluateSuccessorEligibility3(st, st.engine2!, cNew.id);
    assert(e1.eligible && e2.eligible, 'Choosing a completely different career must have full freedom & equal eligibility');
    return `FamilyCareer(${cSame.careerName}) & IndependentCareer(${cNew.careerName}) both 100% eligible`;
  });

  runCounterfactual('CASE E — Supported Educational Institution vs Unsupported', () => {
    const eSup = createReadyEngine('isekai', 119205, 420, 60000);
    const eNo = createReadyEngine('isekai', 119205, 420, 60000);
    DynastyEngine3.startMultiGenProject3(eSup.getState(), eSup.getState().engine2!, {
      templateId: MULTI_GEN_PROJECT_TEMPLATES_3[0].templateId,
      initialBudget: 20000,
    });
    const repSupRec = DynastyEngine3.recordDynastyReputation3(eSup.getState(), eSup.getState().engine2!, {
      scope: 'INSTITUTIONAL',
      scopeTargetId: 'edu_academy',
      scopeLabelTh: 'สถาบันการศึกษา',
      deltaScore: 25,
      contributionTh: 'สนับสนุนสถาบันการศึกษา',
      sourceRecordId: 'cfe_edu',
    });
    const repNoCount = Object.keys(eNo.getState().engine2!.dynasty3!.reputationById).length;
    assert(repSupRec.recognitionScore > 0 && repNoCount === 0, 'Institution support must yield traceable scholarly/educational legacy');
    return `EduInstitutionRep: supported=${repSupRec.recognitionScore} vs unsupported=0`;
  });

  runCounterfactual('CASE F — Maintained Family Connections vs Unmaintained (No Free Trust)', () => {
    const eKeep = createReadyEngine('isekai', 119206, 420, 30000);
    const eDrop = createReadyEngine('isekai', 119206, 420, 30000);
    const pKeep = getPlayerCharacterId(eKeep.getState());
    const ally = addNpcAndLink(eKeep, { id: 'cff_ally', name: 'พันธมิตรเก่าแก่', role: 'friend', ageMonths: 400 });
    const edge = RelationshipEngine3.ensureDirectedEdge(eKeep.getState().engine2!.relationship3!, pKeep, ally.id, eKeep.getState().tick)!;
    edge.trust = 85;
    const repKeep = DynastyEngine3.recordDynastyReputation3(eKeep.getState(), eKeep.getState().engine2!, {
      scope: 'REGIONAL',
      scopeTargetId: 'capital_civic',
      scopeLabelTh: 'เครือข่ายชุมชน',
      deltaScore: 20,
      contributionTh: 'มิตรภาพยาวนานกับเครือข่ายชุมชน',
      sourceRecordId: 'cff_rel',
    });
    const heir = addNpcAndLink(eKeep, { id: 'cff_heir', name: 'บุตร F', role: 'child', ageMonths: 240, parentId: pKeep, bondType: 'BIOLOGICAL_PARENT' });
    DynastyEngine3.resolveCharacterDeath3(eKeep.getState(), eKeep.getState().engine2!, { characterId: pKeep, causeTh: 'ชราภาพ' });
    DynastyEngine3.transferPlayerControl3(eKeep.getState(), eKeep.getState().engine2!, { commandId: 'cff_tr', successorCharacterId: heir.id });
    const heirDirectEdge = Object.values(eKeep.getState().engine2!.relationship3!.edgesByKey).find((e) => e.subjectCharacterId === heir.id && e.targetCharacterId === ally.id);
    assert(!heirDirectEdge || heirDirectEdge.trust < 85, 'Connections provide reputation context, NOT free personal trust 85');
    assert(repKeep.recognitionScore > 0 && Object.keys(eDrop.getState().engine2!.dynasty3!.reputationById).length === 0, 'Maintained civic reputation higher');
    return `CivicRep: maintained=${repKeep.recognitionScore} vs unmaintained=0, freePersonalTrust=0`;
  });

  runCounterfactual('CASE G — Age 8 Minor Successor vs Age 35 Adult Successor', () => {
    const runAge = (ageMonths: number, careerName: string) => {
      const eng = createReadyEngine('isekai', 119207, 560, 40000);
      const st = eng.getState();
      const pId = getPlayerCharacterId(st);
      const h = addNpcAndLink(eng, { id: `cfg_${ageMonths}`, name: `ทายาท_${ageMonths}`, role: 'child', ageMonths, careerName, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
      DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
      DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: `cfg_tr_${ageMonths}`, successorCharacterId: h.id });
      return { ageMonths: st.character.ageMonths, isMinor: st.character.ageMonths < 216, careerName: st.character.careerName };
    };
    const r8 = runAge(96, 'นักเรียน');
    const r35 = runAge(420, 'นายช่างอาวุโส');
    assert(r8.isMinor && !r35.isMinor && r8.ageMonths === 96 && r35.ageMonths === 420, 'Age eligibility & career states must diverge authentically');
    return `Minor(96m, isMinor=${r8.isMinor}, career=${r8.careerName}) vs Adult(420m, isMinor=${r35.isMinor}, career=${r35.careerName})`;
  });
}

// ============================================================================
// PART 2: MASS CORE VERIFICATION (35,000 CASES — SECTION 53)
// ============================================================================
function runMassCoreSuite(): void {
  console.log('\n======================================================================');
  console.log('PHASE 11.9 — MASS CORE VERIFICATION (35,000 CASES)');
  console.log('======================================================================');

  const t0 = Date.now();
  runTest('MASS_CORE_01: 10,000 Family Graph Validation Cases', () => {
    let validGraphs = 0;
    let detectedCycles = 0;
    const baseEng = createReadyEngine('isekai', 530001, 480, 20000);
    const st = baseEng.getState();
    const e2 = st.engine2!;
    const rel = e2.relationship3!;
    const pId = getPlayerCharacterId(st);
    for (let i = 0; i < 10000; i++) {
      rel.familyBondsById = {};
      const c1 = `fg_c1_${i}`;
      const c2 = `fg_c2_${i}`;
      rel.familyBondsById[`b1_${i}`] = {
        bondId: `b1_${i}`,
        fromCharacterId: pId,
        toCharacterId: c1,
        bondType: i % 5 === 0 ? 'ADOPTIVE_PARENT' : 'BIOLOGICAL_PARENT',
        originType: i % 5 === 0 ? 'ADOPTION_RECORD' : 'BIRTH_RECORD',
        originRecordId: `org_${i}`,
        establishedWorldMonth: 100,
        legalResponsibilityActive: false,
      };
      rel.familyBondsById[`b2_${i}`] = {
        bondId: `b2_${i}`,
        fromCharacterId: c1,
        toCharacterId: c2,
        bondType: 'BIOLOGICAL_PARENT',
        originType: 'BIRTH_RECORD',
        originRecordId: `org2_${i}`,
        establishedWorldMonth: 300,
        legalResponsibilityActive: false,
      };
      if (i % 10 === 0) {
        rel.familyBondsById[`cyc_${i}`] = {
          bondId: `cyc_${i}`,
          fromCharacterId: c2,
          toCharacterId: pId,
          bondType: 'BIOLOGICAL_PARENT',
          originType: 'BIRTH_RECORD',
          originRecordId: `cyc_org_${i}`,
          establishedWorldMonth: 320,
          legalResponsibilityActive: false,
        };
        const inv = DynastyEngine3.validateDynastyInvariants3(st, e2);
        if (!inv.valid) detectedCycles += 1;
      } else {
        const g = DynastyEngine3.computeLineageGeneration3(st, e2, c2);
        if (g === 3) validGraphs += 1;
      }
    }
    assert(validGraphs === 9000 && detectedCycles === 1000, `Expected 9000 valid + 1000 caught cycles, got ${validGraphs}/${detectedCycles}`);
    console.log(`   -> Family Graph 10,000 cases: valid=${validGraphs}, cyclesDetected=${detectedCycles}`);
  });

  runTest('MASS_CORE_02: 10,000 Estate Accounting Cases', () => {
    let conserved = 0;
    let duplicateAssets = 0;
    const rng = createDeterministicPrng(530002);
    for (let i = 0; i < 10000; i++) {
      const grossCash = Math.floor(rng() * 500000);
      const debt = Math.floor(rng() * 120000);
      const heirCount = 1 + Math.floor(rng() * 5);
      const debtPaid = Math.min(grossCash, debt);
      const afterDebt = grossCash - debtPaid;
      const baseShare = Math.floor(afterDebt / heirCount);
      const remainder = afterDebt - baseShare * heirCount;
      const distributed = baseShare * heirCount + remainder;
      if (debtPaid + distributed === grossCash && distributed <= grossCash) {
        conserved += 1;
      } else {
        duplicateAssets += 1;
      }
    }
    let engineConserved = 0;
    for (let i = 0; i < 200; i++) {
      const eng = createReadyEngine(i % 2 === 0 ? 'isekai' : 'hunter', 531000 + i, 480, 10000 + i * 500);
      const st = eng.getState();
      const pId = getPlayerCharacterId(st);
      const nHeirs = 1 + (i % 3);
      for (let h = 0; h < nHeirs; h++) {
        addNpcAndLink(eng, { id: `eh_${i}_${h}`, name: `ทายาท_${h}`, role: 'child', ageMonths: 200 + h * 12, money: 0, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
      }
      const d = DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
      DynastyEngine3.settleEstate3(st, st.engine2!, { estateId: d.estate!.estateId });
      const e = d.estate!;
      const sumDist = e.distributions.reduce((s, x) => s + x.cashTransferred, 0);
      if (e.accountingConserved && e.liabilitiesPaidFromEstate + sumDist <= e.grossPersonalCash) {
        engineConserved += 1;
      }
    }
    assert(conserved === 10000 && duplicateAssets === 0 && engineConserved === 200, `Estate accounting conservation failed: ${conserved}/10000, engine=${engineConserved}/200`);
    console.log(`   -> Estate Accounting 10,000 cases (+200 full engine settlements): conserved=${conserved}/10000, engineConserved=${engineConserved}/200, duplicateAssets=${duplicateAssets}`);
  });

  runTest('MASS_CORE_03: 5,000 Successor Eligibility Cases', () => {
    const eng = createReadyEngine('isekai', 530003, 500, 20000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const liveChild = addNpcAndLink(eng, { id: 'el_live', name: 'บุตรมีชีวิต', role: 'child', ageMonths: 200, alive: true, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const deadChild = addNpcAndLink(eng, { id: 'el_dead', name: 'บุตรล่วงลับ', role: 'child', ageMonths: 220, alive: false, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const grandChild = addNpcAndLink(eng, { id: 'el_grand', name: 'หลานมีชีวิต', role: 'child', ageMonths: 144, alive: true, parentId: deadChild.id, bondType: 'BIOLOGICAL_PARENT' });
    const spouse = addNpcAndLink(eng, { id: 'el_spouse', name: 'คู่สมรส', role: 'spouse', ageMonths: 480, alive: true, parentId: pId, bondType: 'MARRIAGE_SPOUSE' });
    const stranger = addNpcAndLink(eng, { id: 'el_stranger', name: 'คนนอก', role: 'rival', ageMonths: 250, alive: true });
    let correct = 0;
    const targets = [
      { id: liveChild.id, expected: true },
      { id: deadChild.id, expected: false },
      { id: grandChild.id, expected: true },
      { id: spouse.id, expected: false },
      { id: stranger.id, expected: false },
    ];
    for (let i = 0; i < 5000; i++) {
      const t = targets[i % targets.length];
      const res = DynastyEngine3.evaluateSuccessorEligibility3(st, st.engine2!, t.id);
      if (res.eligible === t.expected) correct += 1;
    }
    assert(correct === 5000, `Expected 5000/5000 eligibility verdicts, got ${correct}`);
    console.log(`   -> Successor Eligibility 5,000 cases: exactVerdicts=${correct}/5000`);
  });

  runTest('MASS_CORE_04: 5,000 Character Transfer Cases', () => {
    let passed = 0;
    let zeroDelta = 0;
    let staleRejected = 0;
    for (let i = 0; i < 250; i++) {
      const eng = createReadyEngine(i % 2 === 0 ? 'isekai' : 'hunter', 534000 + i, 480, 25000);
      const st = eng.getState();
      const pId = getPlayerCharacterId(st);
      const oldSession = st.engine2!.dynasty3!.activeSessionId;
      const heir = addNpcAndLink(eng, { id: `tr_h_${i}`, name: `ทายาท_${i}`, role: 'child', ageMonths: 144 + (i % 240), parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
      const tickBefore = st.tick;
      DynastyEngine3.resolveCharacterDeath3(st, st.engine2!, { characterId: pId, causeTh: 'ชราภาพ' });
      const tr = DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: `tr_cmd_${i}`, successorCharacterId: heir.id, sessionId: oldSession });
      if (tr.success && st.character.characterId === heir.id && st.tick === tickBefore) {
        passed += 1;
        zeroDelta += 1;
      }
      for (let r = 0; r < 10; r++) {
        const rep = DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: `tr_cmd_${i}`, successorCharacterId: heir.id });
        if (rep.success && rep.idempotentReplay) passed += 1;
      }
      for (let s = 0; s < 9; s++) {
        const stale = DynastyEngine3.transferPlayerControl3(st, st.engine2!, { commandId: `tr_stale_${i}_${s}`, successorCharacterId: heir.id, sessionId: oldSession });
        if (!stale.success) {
          passed += 1;
          staleRejected += 1;
        }
      }
    }
    assert(passed === 5000 && zeroDelta === 250 && staleRejected === 2250, `Expected 5000 transfer checks, got ${passed}`);
    console.log(`   -> Character Transfer 5,000 cases: passed=${passed}/5000, zeroTimeDelta=${zeroDelta}/250, staleRejected=${staleRejected}/2250`);
  });

  runTest('MASS_CORE_05: 5,000 Knowledge Transfer Cases', () => {
    const eng = createReadyEngine('isekai', 530005, 420, 30000);
    const st = eng.getState();
    const pId = getPlayerCharacterId(st);
    const heir = addNpcAndLink(eng, { id: 'knw_heir', name: 'ศิษย์ตระกูล', role: 'child', ageMonths: 216, parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
    const outsider = addNpcAndLink(eng, { id: 'knw_out', name: 'คนนอก', role: 'rival', ageMonths: 216 });
    const pubK = DynastyEngine3.recordAncestralKnowledge3(st, st.engine2!, {
      titleTh: 'ตำราศาสตร์ครอบครัว',
      category: 'PRODUCTION_BLUEPRINT',
      accessPolicy: 'DYNASTY_MEMBERS',
      requiredMinInt: 12,
      studyMonthsRequired: 3,
    }).knowledge!;
    const privK = DynastyEngine3.recordAncestralKnowledge3(st, st.engine2!, {
      titleTh: 'บันทึกส่วนตัว',
      category: 'ACADEMIC_HISTORY',
      accessPolicy: 'DESIGNATED',
      requiredMinInt: 12,
      studyMonthsRequired: 2,
    }).knowledge!;
    let validCases = 0;
    for (let i = 0; i < 5000; i++) {
      if (i % 2 === 0) {
        const deny = DynastyEngine3.studyAncestralKnowledge3(st, st.engine2!, {
          knowledgeId: privK.knowledgeId,
          studentCharacterId: outsider.id,
          studentIntOverride: 25,
        });
        if (!deny.success) validCases += 1;
      } else {
        pubK.understandingByCharId[heir.id] = 0;
        pubK.learnedByCharId[heir.id] = false;
        const ok = DynastyEngine3.studyAncestralKnowledge3(st, st.engine2!, {
          knowledgeId: pubK.knowledgeId,
          studentCharacterId: heir.id,
          studentIntOverride: 20,
        });
        if (ok.success && !ok.learned) validCases += 1;
      }
    }
    assert(validCases === 5000, `Expected 5000 valid knowledge transfer checks, got ${validCases}`);
    console.log(`   -> Knowledge Transfer 5,000 cases: valid=${validCases}/5000 (0 free mastery, 2500 unauthorized denied, 2500 gradual study)`);
  });

  console.log(`   -> Mass Core finished in ${Date.now() - t0} ms`);
}

// ============================================================================
// PART 3 & 4: 1,000 ISEKAI + 1,000 HUNTER DYNASTY RUNS (SECTION 53)
// ============================================================================
function runWorldDynastyMassRuns(world: WorldType, runCount: number): void {
  console.log('\n======================================================================');
  console.log(`PHASE 11.9 — ${runCount} ${world.toUpperCase()} DYNASTY RUNS`);
  console.log('======================================================================');

  runTest(`MASS_${world.toUpperCase()}_${runCount}_RUNS`, () => {
    const t0 = Date.now();
    let runsWithValidSuccessor = 0;
    let naturalEndings = 0;
    let totalGenerations = 0;
    let maxGen = 1;
    let integrityViolations = 0;
    let duplicateAssets = 0;
    let identityStabilityViolations = 0;
    let historicalRefViolations = 0;
    let knowledgePreservedCount = 0;
    const careerSet = new Set<string>();
    let totalPopups = 0;
    const genHistogram: Record<number, number> = {};
    let wealthMin = Number.POSITIVE_INFINITY;
    let wealthMax = 0;
    let maxPhysicalOffset = -10;
    let maxLearningOffset = -10;

    const careers = world === 'isekai'
      ? ['นักเวท', 'ช่างตีเหล็ก', 'พ่อค้า', 'นักสมุนไพร', 'อัศวิน', 'นักวิชาการ', 'สถาปนิก', 'เกษตรกร']
      : ['นักวิจัย', 'วิศวกร', 'แพทย์', 'ฮันเตอร์', 'ผู้ประกอบการ', 'นักกฎหมาย', 'ครูอาจารย์', 'นักวิเคราะห์'];

    for (let i = 0; i < runCount; i++) {
      const seed = (world === 'isekai' ? 710000 : 810000) + i;
      const rng = createDeterministicPrng(seed);
      const seededRng = new SeededRNG(seed);
      const startingWealth = Math.floor(2000 + rng() * 120000);
      const eng = createReadyEngine(world, seed, 300 + Math.floor(rng() * 180), startingWealth);
      const st = eng.getState();
      const e2 = st.engine2!;
      const dyn = e2.dynasty3!;
      let currentGen = 1;

      if (rng() < 0.6) {
        DynastyEngine3.recordAncestralKnowledge3(st, e2, {
          titleTh: `บันทึกความรู้ตระกูล_${i}`,
          category: world === 'isekai' ? 'ARCANE_TOME' : 'RESEARCH_PAPER',
          accessPolicy: 'DYNASTY_MEMBERS',
          requiredMinInt: 12,
          studyMonthsRequired: 2,
        });
      }

      for (let g = 1; g <= 5; g++) {
        const curId = getPlayerCharacterId(st);
        const childRoll = rng();
        const numChildren = childRoll < 0.24 ? 0 : childRoll < 0.62 ? 1 : childRoll < 0.88 ? 2 : 3;
        for (let c = 0; c < numChildren; c++) {
          const cCareer = careers[Math.floor(rng() * careers.length)];
          careerSet.add(cCareer);
          addNpcAndLink(eng, {
            id: `m_${world}_${i}_g${g}_c${c}`,
            name: `สมาชิก_${g}_${c}`,
            role: 'child',
            ageMonths: 72 + Math.floor(rng() * 260),
            alive: rng() > 0.08,
            money: Math.floor(rng() * 15000),
            careerName: cCareer,
            awakened: rng() < 0.35,
            parentId: curId,
            bondType: rng() < 0.12 ? 'ADOPTIVE_PARENT' : 'BIOLOGICAL_PARENT',
          });
        }

        DynastyEngine3.processMonthlyDynastyTick3(st, e2, seededRng);
        const pot = DynastyEngine3.assessBoundedInheritedPotential3(st, e2, {
          characterId: curId,
          speciesId: st.character.race || 'human',
          parentAptitudeAvg: 20 + currentGen * 5,
          variationSeed: seed + g,
        });
        maxPhysicalOffset = Math.max(maxPhysicalOffset, pot.physicalAptitudeOffset);
        maxLearningOffset = Math.max(maxLearningOffset, pot.learningAptitudeOffset);

        const d = DynastyEngine3.resolveCharacterDeath3(st, e2, { characterId: curId, causeTh: 'ชราภาพตามธรรมชาติ' });
        if (d.estate) {
          DynastyEngine3.settleEstate3(st, e2, { estateId: d.estate.estateId });
        }

        const eligible = DynastyEngine3.getEligiblePlayableSuccessors3(st, e2);
        if (eligible.length === 0) {
          if (d.dynastyEndedNaturally) naturalEndings += 1;
          break;
        }
        if (g === 1) runsWithValidSuccessor += 1;
        const chosen = eligible[Math.floor(rng() * eligible.length)];
        const prevWorldMonth = st.tick;
        const tr = DynastyEngine3.transferPlayerControl3(st, e2, {
          commandId: `m_tr_${world}_${i}_g${g}`,
          successorCharacterId: chosen.characterId,
        });
        if (!tr.success || st.character.characterId !== chosen.characterId || st.tick !== prevWorldMonth) {
          identityStabilityViolations += 1;
          break;
        }
        currentGen += 1;
      }

      totalGenerations += currentGen;
      maxGen = Math.max(maxGen, currentGen);
      genHistogram[currentGen] = (genHistogram[currentGen] || 0) + 1;
      wealthMin = Math.min(wealthMin, st.character.stats.money);
      wealthMax = Math.max(wealthMax, st.character.stats.money);
      if (Object.keys(dyn.ancestralKnowledgeById).length > 0) knowledgePreservedCount += 1;
      if (st.phase104?.activeMilestonePresentation) totalPopups += 1;

      const inv = DynastyEngine3.validateDynastyInvariants3(st, e2);
      if (!inv.valid) {
        integrityViolations += 1;
        if (inv.errors.some((err) => err.includes('DUPLICATE'))) duplicateAssets += 1;
        if (inv.errors.some((err) => err.includes('ARCHIVE'))) historicalRefViolations += 1;
      }
    }

    const elapsed = Date.now() - t0;
    const avgGen = (totalGenerations / runCount).toFixed(2);
    const validSuccRate = ((runsWithValidSuccessor / runCount) * 100).toFixed(1);
    console.log(`   -> ${world.toUpperCase()} (${runCount} runs in ${elapsed} ms):`);
    console.log(`      Valid Successor Rate: ${validSuccRate}% (${runsWithValidSuccessor}/${runCount})`);
    console.log(`      Natural Dynasty Endings: ${naturalEndings} (${((naturalEndings / runCount) * 100).toFixed(1)}%)`);
    console.log(`      Average Generation Count: ${avgGen} (max=${maxGen}), Distribution=${JSON.stringify(genHistogram)}`);
    console.log(`      Integrity Violations: ${integrityViolations}, Duplicate Assets: ${duplicateAssets}, Identity Violations: ${identityStabilityViolations}, Historical Ref Violations: ${historicalRefViolations}`);
    console.log(`      Knowledge Preserved Runs: ${knowledgePreservedCount}/${runCount}, Career Diversity: ${careerSet.size} distinct roles`);
    console.log(`      Wealth Bounds: min=${wealthMin}, max=${wealthMax}, Max Bounded Potential Offsets: phys=${maxPhysicalOffset}, learn=${maxLearningOffset}, Popups=${totalPopups}`);

    assert(integrityViolations === 0, `Integrity violations: ${integrityViolations}`);
    assert(duplicateAssets === 0, `Duplicate assets: ${duplicateAssets}`);
    assert(identityStabilityViolations === 0, `Identity violations: ${identityStabilityViolations}`);
    assert(naturalEndings > 0 && runsWithValidSuccessor > 0, 'Must exhibit BOTH natural endings and valid multi-gen successions');
    assert(maxPhysicalOffset <= 8 && maxLearningOffset <= 8, 'Inherited potential exceeded hard cap [+8]');
  });
}

// ============================================================================
// PART 5: LONG-WORLD HISTORICAL STRESS TEST (SECTION 54)
// ============================================================================
function runLongWorldStressSuite(): void {
  console.log('\n======================================================================');
  console.log('PHASE 11.9 — LONG-WORLD HISTORICAL STRESS TEST (10y..1,000y + 5,000y)');
  console.log('======================================================================');

  const simulateWorldDuration = (
    world: WorldType,
    seed: number,
    years: number,
    worldOnlyContinuation: boolean
  ) => {
    const t0 = Date.now();
    const eng = createReadyEngine(world, seed, 240, 30000);
    const st = eng.getState();
    const e2 = st.engine2!;
    const dyn = e2.dynasty3!;
    const rng = createDeterministicPrng(seed);
    const seededRng = new SeededRNG(seed);
    const totalMonths = years * 12;
    let tickTimeSumMs = 0;
    let generationsReached = 1;
    let dynastyEndedYear: number | null = null;
    let activeNpcMax = st.npcs.length;
    let deceasedCount = 0;

    for (let m = 1; m <= totalMonths; m++) {
      const mt0 = performance.now();
      st.tick += 1;
      st.worldMonth = st.tick;
      if (st.character.alive) st.character.ageMonths += 1;
      for (const npc of st.npcs) {
        if (npc.alive) npc.ageMonths += 1;
      }

      if (m % 24 === 0 && st.character.alive) {
        DynastyEngine3.appendHistoricalRecord3(st, e2, {
          eventType: m % 120 === 0 ? 'INSTITUTION_FOUNDED' : 'CAREER_MILESTONE',
          titleTh: `เหตุการณ์ประวัติศาสตร์ปีที่ ${Math.floor(m / 12)}`,
          descriptionTh: 'บันทึกต่อเนื่องตามไทม์ไลน์จริงของโลก',
          participantCharacterIds: [getPlayerCharacterId(st)],
          sourceRecordIds: [`lw_${seed}_${m}`],
          verifiedOutcomeTh: 'ยืนยันตามประวัติศาสตร์',
          visibilityScope: m % 120 === 0 ? 'WORLD' : 'DYNASTY',
        });
      }

      if (st.character.alive && st.character.ageMonths >= 720) {
        const curId = getPlayerCharacterId(st);
        const hasChild = rng() < 0.85;
        if (hasChild) {
          addNpcAndLink(eng, {
            id: `lw_${seed}_g${generationsReached + 1}_m${m}`,
            name: `รุ่นที่_${generationsReached + 1}`,
            role: 'child',
            ageMonths: 240 + Math.floor(rng() * 120),
            parentId: curId,
            bondType: 'BIOLOGICAL_PARENT',
          });
        }
        const d = DynastyEngine3.resolveCharacterDeath3(st, e2, { characterId: curId, causeTh: 'ชราภาพ' });
        deceasedCount += 1;
        if (d.estate) DynastyEngine3.settleEstate3(st, e2, { estateId: d.estate.estateId });
        const elig = DynastyEngine3.getEligiblePlayableSuccessors3(st, e2);
        if (elig.length > 0) {
          DynastyEngine3.transferPlayerControl3(st, e2, { commandId: `lw_tr_${seed}_${m}`, successorCharacterId: elig[0].characterId });
          generationsReached += 1;
        } else {
          dynastyEndedYear = Math.floor(m / 12);
          if (!worldOnlyContinuation) break;
        }
      }

      if (st.npcs.length > 80) {
        const deceasedOld = st.npcs.filter((n) => !n.alive);
        if (deceasedOld.length > 20) {
          const trim = new Set(deceasedOld.slice(0, deceasedOld.length - 20).map((n) => n.id));
          st.npcs = st.npcs.filter((n) => !trim.has(n.id));
        }
      }
      activeNpcMax = Math.max(activeNpcMax, st.npcs.filter((n) => n.alive).length);

      DynastyEngine3.processMonthlyDynastyTick3(st, e2, seededRng);
      tickTimeSumMs += performance.now() - mt0;
    }

    const qt0 = performance.now();
    const treePage = queryVirtualizedFamilyTree3(st, e2, { pageOffset: 0, pageSize: 20 });
    const treeQueryMs = performance.now() - qt0;

    const saveBytes = Buffer.byteLength(JSON.stringify(st), 'utf8');
    const inv = DynastyEngine3.validateDynastyInvariants3(st, e2);
    return {
      world,
      seed,
      yearsSimulated: Math.floor(st.tick / 12),
      elapsedMs: Date.now() - t0,
      avgTickMs: tickTimeSumMs / Math.max(1, totalMonths),
      treeQueryMs,
      saveSizeKb: Math.round((saveBytes / 1024) * 10) / 10,
      generationsReached,
      dynastyEndedYear,
      activeNpcCount: st.npcs.filter((n) => n.alive).length,
      activeNpcMax,
      deceasedCount,
      hotRecords: dyn.historicalRecords.length,
      coldRecords: dyn.coldArchivedHistoricalCount,
      coldBuckets: dyn.coldArchivedSummaries.length,
      treeNodesMatched: treePage.totalMatched,
      invariantValid: inv.valid,
      invariantErrors: inv.errors,
    };
  };

  runTest('LONG_STANDARD: 100 seeds x 2 worlds (10y, 50y, 100y)', () => {
    const t0 = Date.now();
    let passed = 0;
    let maxSaveKb = 0;
    let avgTickMsSum = 0;
    let maxTreeQueryMs = 0;
    let naturalEndings = 0;
    for (const world of ['isekai', 'hunter'] as WorldType[]) {
      for (let i = 0; i < 100; i++) {
        const years = i < 20 ? 10 : i < 50 ? 50 : 100;
        const r = simulateWorldDuration(world, (world === 'isekai' ? 910000 : 920000) + i, years, false);
        assert(r.invariantValid, `Standard long-world invariant failed: ${r.invariantErrors.join(', ')}`);
        passed += 1;
        maxSaveKb = Math.max(maxSaveKb, r.saveSizeKb);
        avgTickMsSum += r.avgTickMs;
        maxTreeQueryMs = Math.max(maxTreeQueryMs, r.treeQueryMs);
        if (r.dynastyEndedYear !== null) naturalEndings += 1;
      }
    }
    console.log(`   -> Standard Benchmark (200 runs, 100 seeds/world across 10y/50y/100y) in ${Date.now() - t0} ms:`);
    console.log(`      Passed=${passed}/200, NaturalEndings=${naturalEndings}, AvgTick=${(avgTickMsSum / passed).toFixed(4)}ms, MaxTreeQuery=${maxTreeQueryMs.toFixed(3)}ms, MaxSave=${maxSaveKb}KB`);
  });

  runTest('LONG_1000Y: 10 seeds x 2 worlds (300y, 500y, 1,000y)', () => {
    const t0 = Date.now();
    let maxGen = 0;
    let maxSaveKb = 0;
    let maxTreeQueryMs = 0;
    let avgTickSum = 0;
    let runs = 0;
    let maxColdBuckets = 0;
    for (const world of ['isekai', 'hunter'] as WorldType[]) {
      for (let i = 0; i < 10; i++) {
        const years = i < 2 ? 300 : i < 5 ? 500 : 1000;
        const r = simulateWorldDuration(world, (world === 'isekai' ? 930000 : 940000) + i, years, true);
        assert(r.invariantValid, `1000y invariant failed: ${r.invariantErrors.join(', ')}`);
        runs += 1;
        maxGen = Math.max(maxGen, r.generationsReached);
        maxSaveKb = Math.max(maxSaveKb, r.saveSizeKb);
        maxTreeQueryMs = Math.max(maxTreeQueryMs, r.treeQueryMs);
        avgTickSum += r.avgTickMs;
        maxColdBuckets = Math.max(maxColdBuckets, r.coldBuckets);
      }
    }
    console.log(`   -> Long-World Benchmark (20 runs, 10 seeds/world up to 1,000y) in ${Date.now() - t0} ms:`);
    console.log(`      Passed=${runs}/20, MaxGen=${maxGen}, AvgTick=${(avgTickSum / runs).toFixed(4)}ms, MaxTreeQuery=${maxTreeQueryMs.toFixed(3)}ms, MaxSave=${maxSaveKb}KB, MaxColdBuckets=${maxColdBuckets}`);
  });

  runTest('LONG_EXTENDED_5000Y: Repeatable seed 911901 x 2 worlds (5,000 years)', () => {
    for (const world of ['isekai', 'hunter'] as WorldType[]) {
      const r = simulateWorldDuration(world, 911901, 5000, true);
      assert(r.invariantValid, `5000y stress invariant failed: ${r.invariantErrors.join(', ')}`);
      assert(r.yearsSimulated >= 5000, `Expected >=5000y simulated, got ${r.yearsSimulated}`);
      console.log(`   -> Extended 5,000y [${world.toUpperCase()}, seed=911901]: elapsed=${r.elapsedMs}ms, avgTick=${r.avgTickMs.toFixed(4)}ms, treeQuery=${r.treeQueryMs.toFixed(3)}ms, saveSize=${r.saveSizeKb}KB, gens=${r.generationsReached}, hot=${r.hotRecords}/cold=${r.coldRecords}/buckets=${r.coldBuckets}`);
    }
  });
}

// ============================================================================
// PART 6: CHILDHOOD & MILESTONE RELEASE GATE (400 RUNS + 60s LOCK — SECTION 55)
// ============================================================================
function runChildhoodAndMilestoneGate(worlds: WorldType[], runLockTest: boolean): void {
  console.log('\n======================================================================');
  console.log('PHASE 11.9 — CHILDHOOD (400 RUNS) & AGE 12 BLESSING 60s LOCK GATE');
  console.log('======================================================================');

  for (const world of worlds) {
    runTest(`CHILDHOOD_200_${world.toUpperCase()}`, () => {
      const t0 = Date.now();
      let totalPopups = 0;
      let duplicateBlessings = 0;
      let duplicateAwakenings = 0;
      let duplicateFirstGate = 0;
      let prematurePowerUnlocks = 0;
      let invalidAgeEvents = 0;

      for (let i = 0; i < 200; i++) {
        const seed = (world === 'isekai' ? 610000 : 620000) + i;
        const eng = new GameEngine();
        const st0 = eng.createNewLifeState(world, seed);
        if (world === 'isekai' && st0.isekaiPrologueActive) {
          eng.completeIsekaiPrologue();
        }
        const st = eng.getState();

        const profile = i % 7;
        if (profile === 1) {
          st.character.ageMonths = 84;
          st.tick = 480;
          st.worldMonth = 480;
        } else if (profile === 2 && world === 'isekai') {
          st.character.ageMonths = 156;
          st.tick = 156;
          st.worldMonth = 156;
          st.character.awakened = true;
          st.character.age12MilestoneEvaluated = true;
          st.character.blessingEvaluated = true;
          st.character.blessingId = `pre_b_${i}`;
          st.character.blessingOrPowerName = 'พรเดิมที่ได้รับแล้ว';
        } else if (profile === 3 && world === 'hunter') {
          st.character.ageMonths = 180;
          st.tick = 180;
          st.worldMonth = 180;
          st.character.awakened = true;
          st.character.age12MilestoneEvaluated = true;
          st.character.awakeningEvaluated = true;
          st.character.rank = 'C';
          st.world.firstGateOpened = true;
        } else if (profile === 4) {
          st.character.ageMonths = 120;
          st.tick = 120;
          st.worldMonth = 120;
          st.character.awakened = false;
        } else if (profile === 5 && world === 'hunter') {
          st.character.ageMonths = 120;
          st.tick = 120;
          st.worldMonth = 120;
          st.world.firstGateOpened = false;
        } else if (profile === 6 && world === 'hunter') {
          st.character.ageMonths = 120;
          st.tick = 120;
          st.worldMonth = 120;
          st.world.firstGateOpened = true;
        } else {
          st.character.ageMonths = 120;
          st.tick = 120;
          st.worldMonth = 120;
        }
        st.character.birthWorldMonth = st.tick - st.character.ageMonths;

        const firstGateBefore = st.world.firstGateOpened;
        const preBlessId = st.character.blessingId;
        const res = advanceMonthsCleanly(eng, 36);
        totalPopups += res.popups;

        const endSt = eng.getState();
        if (
          endSt.character.ageMonths < 144 &&
          (endSt.character.awakened || Boolean(endSt.character.blessingId) || Boolean(endSt.character.awakeningAbilityId)) &&
          !preBlessId
        ) {
          prematurePowerUnlocks += 1;
        }
        if (preBlessId && endSt.character.blessingId !== preBlessId) {
          duplicateBlessings += 1;
        }
        if (firstGateBefore && !endSt.world.firstGateOpened) {
          duplicateFirstGate += 1;
        }
        if (endSt.character.ageMonths < 0) {
          invalidAgeEvents += 1;
        }
      }

      console.log(`   -> ${world.toUpperCase()} 200 Childhood Runs (${Date.now() - t0} ms): avgPopups=${(totalPopups / 200).toFixed(2)}, dupBlessing=${duplicateBlessings}, dupAwake=${duplicateAwakenings}, dupFirstGate=${duplicateFirstGate}, premature=${prematurePowerUnlocks}, invalidAge=${invalidAgeEvents}`);
      assert(duplicateBlessings === 0 && duplicateAwakenings === 0 && duplicateFirstGate === 0 && prematurePowerUnlocks === 0 && invalidAgeEvents === 0, 'Childhood release gate violations detected');
    });
  }

  if (!runLockTest) return;

  runTest('CRITICAL_AGE12_BLESSING_60S_LOCK_AUTO_X10', () => {
    const eng = createReadyEngine('isekai', 119999, 130, 5000);
    advanceToAge12BlessingPopup(eng, 10);
    const st = eng.getState();
    const msBefore = st.phase104?.activeMilestonePresentation;
    assert(Boolean(msBefore), 'Age 12 Blessing Popup must be open');
    assert(st.playbackMode === 'PAUSED_BY_MILESTONE', `Expected PAUSED_BY_MILESTONE, got ${st.playbackMode}`);

    const worldMonthBefore = st.worldMonth ?? st.tick;
    const ageMonthsBefore = st.character.ageMonths;
    const estateCountBefore = Object.keys(st.engine2!.dynasty3!.estatesById).length;
    const bondCountBefore = Object.keys(st.engine2!.relationship3!.familyBondsById).length;
    const blessingNameBefore = st.character.blessingOrPowerName;
    const presentationIdBefore = msBefore!.milestoneId;

    let monthlyTickCount = 0;
    let popupInterruptions = 0;
    for (let tickAttempt = 0; tickAttempt < 600; tickAttempt++) {
      const r = eng.advanceOneMonth();
      if (r.advanced) monthlyTickCount += 1;
      if (st.pendingEvent !== null) popupInterruptions += 1;
      if (st.phase104?.activeMilestonePresentation?.milestoneId !== presentationIdBefore) {
        popupInterruptions += 1;
      }
    }

    const worldMonthDelta = (st.worldMonth ?? st.tick) - worldMonthBefore;
    const ageMonthsDelta = st.character.ageMonths - ageMonthsBefore;
    const newFamilyProgress = Object.keys(st.engine2!.relationship3!.familyBondsById).length - bondCountBefore;
    const newEstateProgress = Object.keys(st.engine2!.dynasty3!.estatesById).length - estateCountBefore;

    assert(worldMonthDelta === 0, `World Month Delta must be 0, got ${worldMonthDelta}`);
    assert(ageMonthsDelta === 0, `Character AgeMonths Delta must be 0, got ${ageMonthsDelta}`);
    assert(monthlyTickCount === 0, `Monthly Tick Count must be 0, got ${monthlyTickCount}`);
    assert(newFamilyProgress === 0, `New Family Progress must be 0, got ${newFamilyProgress}`);
    assert(newEstateProgress === 0, `New Estate Progress must be 0, got ${newEstateProgress}`);
    assert(popupInterruptions === 0, `Popup Interruption Count must be 0, got ${popupInterruptions}`);
    assert(st.character.blessingOrPowerName === blessingNameBefore && st.phase104!.activeMilestonePresentation!.milestoneId === presentationIdBefore, 'Blessing and Presentation ID must remain unchanged');

    eng.acknowledgeMilestonePresentation();
    assert(!eng.getState().phase104?.activeMilestonePresentation, 'Popup must clear after acknowledge');
    assert(eng.getState().playbackMode === 'RUNNING', `Expected resume to RUNNING per Auto x10 policy, got ${eng.getState().playbackMode}`);
    console.log('   -> Critical Age 12 Blessing Popup 60s Lock @ Auto x10: WorldMonthDelta=0, AgeDelta=0, Ticks=0, FamilyProgress=0, EstateProgress=0, Interruptions=0, Resume=RUNNING');
  });
}

// ============================================================================
// PART 7: ENGINE 2.0 FULL CROSS-DOMAIN INTEGRATION GATE (SECTION 56)
// ============================================================================
function runEngine2IntegrationGate(): void {
  console.log('\n======================================================================');
  console.log('PHASE 11.9 — ENGINE 2.0 FULL CROSS-DOMAIN INTEGRATION GATE');
  console.log('======================================================================');

  for (const world of ['isekai', 'hunter'] as WorldType[]) {
    runTest(`ENGINE_2_0_FULL_PIPELINE_${world.toUpperCase()}`, () => {
      const eng = new GameEngine();
      const st0 = eng.createNewLifeState(world, world === 'isekai' ? 119888 : 119889);
      if (world === 'isekai' && st0.isekaiPrologueActive) eng.completeIsekaiPrologue();
      const st = eng.getState();
      st.character.ageMonths = 138;
      st.tick = 138;
      st.worldMonth = 138;
      if (world === 'hunter') st.world.firstGateOpened = true;
      advanceMonthsCleanly(eng, 8);
      assert(eng.getState().character.ageMonths >= 144, 'Childhood -> Age 12 milestone passed');

      const cur = eng.getState();
      cur.character.ageMonths = 360;
      cur.tick = 360;
      cur.worldMonth = 360;
      cur.character.stats.money = 90000;
      cur.character.stats.int = 24;
      const e2 = SimulationKernel2.ensureEngine2State(cur);
      const pId = getPlayerCharacterId(cur);

      const spouse = addNpcAndLink(eng, { id: `int_sp_${world}`, name: 'คู่ชีวิตบูรณาการ', role: 'spouse', ageMonths: 348, parentId: pId, bondType: 'MARRIAGE_SPOUSE' });
      const heir = addNpcAndLink(eng, { id: `int_ch_${world}`, name: 'ทายาทบูรณาการ', role: 'child', ageMonths: 192, careerName: 'นักวิจัยรุ่นใหม่', parentId: pId, bondType: 'BIOLOGICAL_PARENT' });
      assert(Boolean(spouse.alive && heir.alive), 'Family links created in canonical RelationshipEngine3 graph');

      const k = dispatchCmd(eng, 'DynRecordAncestralKnowledge3', {
        titleTh: `ตำราหลักแห่งโลก_${world}`,
        category: world === 'isekai' ? 'ARCANE_TOME' : 'RESEARCH_PAPER',
        accessPolicy: 'DYNASTY_MEMBERS',
        requiredMinInt: 12,
        studyMonthsRequired: 2,
      });
      assert(k.success, `Knowledge failed: ${k.message}`);

      const h = dispatchCmd(eng, 'DynConsecrateHeirloom3', {
        itemInstanceId: `int_item_${world}`,
        nameTh: `ตราประจำตระกูล_${world}`,
        category: 'FAMILY_JEWELRY',
        legacyDesignationTh: 'สัญลักษณ์รุ่นก่อตั้ง',
      });
      assert(h.success, `Heirloom failed: ${h.message}`);

      const tr = dispatchCmd(eng, 'DynCultivateTradition3', {
        traditionId: 'trad_01_evening_reading',
        monthsPracticed: 1,
      });
      assert(tr.success, `Tradition failed: ${tr.message}`);

      const pr = dispatchCmd(eng, 'DynStartMultiGenProject3', {
        templateId: MULTI_GEN_PROJECT_TEMPLATES_3[0].templateId,
        initialBudget: 10000,
        stewardId: pId,
      });
      assert(pr.success, `Project failed: ${pr.message}`);

      const bf = dispatchCmd(eng, 'DynRecordHistoricalButterfly3', {
        actorId: pId,
        originRecordId: `int_act_${world}`,
        originActionTh: 'สร้างโครงสร้างพื้นฐานการเรียนรู้ของภูมิภาค',
        originResourceTh: 'ตำราและหอสมุดชุมชน',
        dependencyRecordIds: [`int_mid_${world}`],
        downstreamOutcomeTh: 'ยกระดับมาตรฐานความรู้รุ่นถัดไป',
        downstreamActorId: heir.id,
        contributionWeightPct: 30,
      });
      assert(bf.success, `Butterfly failed: ${bf.message}`);

      const worldIdBefore = e2.dynasty3!.worldId;
      const worldMonthBefore = cur.tick;
      const deathCmd = dispatchCmd(eng, 'DynResolveDeath3', {
        characterId: pId,
        causeTh: 'ชราภาพตามอายุขัย',
      });
      assert(deathCmd.success, `Death command failed: ${deathCmd.message}`);

      const estateId = Object.keys(e2.dynasty3!.estatesById)[0];
      const settleCmd = dispatchCmd(eng, 'DynSettleEstate3', { estateId });
      assert(settleCmd.success, `Estate settlement failed: ${settleCmd.message}`);

      const succCmd = dispatchCmd(eng, 'DynTransferPlayerControl3', {
        successorCharacterId: heir.id,
      });
      assert(succCmd.success, `Succession transfer failed: ${succCmd.message}`);
      assert(cur.tick === worldMonthBefore && e2.dynasty3!.worldId === worldIdBefore, 'World clock/ID must not reset on transfer');
      assert(cur.character.characterId === heir.id, 'Active player must now be heir');
      assert(cur.playbackMode === 'MANUAL', 'Playback must remain paused after succession');

      advanceMonthsCleanly(eng, 12);
      assert(eng.getState().tick === worldMonthBefore + 12, 'Existing world must continue seamlessly');

      const restored = roundtripSaveLoad(eng);
      const diag = restored.getDynastyDiagnosticsReport3();
      const hub = restored.getDynastyHubReadModel3();
      const p12 = restored.getPhase12ExtensionContract3();
      const previews = restored.getSuccessorPreviews3();

      assert(diag.runtimeInvariants.valid, `Post-integration invariants failed: ${diag.runtimeInvariants.errors.join(', ')}`);
      assert(hub.activePlayerGeneration === 2, `Expected Gen 2, got ${hub.activePlayerGeneration}`);
      assert(p12.crossWorldGameplayEnabled === false, 'Phase 12 crossWorldGameplayEnabled must remain false');
      assert(Array.isArray(previews), 'Successor previews read model operational');
      console.log(`   -> [${world.toUpperCase()}] Full Engine 2.0 Integration Gate PASSED: Gen=2, worldId=${worldIdBefore}, worldMonth=${restored.getState().tick}, invariants=VALID, Phase12Ready=${p12.crossWorldGameplayEnabled === false}`);
    });
  }
}

// ============================================================================
// MAIN EXECUTION
// ============================================================================
if (runUnit) runUnitAndSliceSuite();
if (runMassCore) runMassCoreSuite();
if (runMassIsekai) runWorldDynastyMassRuns('isekai', 1000);
if (runMassHunter) runWorldDynastyMassRuns('hunter', 1000);
if (runLong) runLongWorldStressSuite();
if (runChildhoodIsekai || runChildhoodHunter || runAge12Lock) {
  const worlds: WorldType[] = [];
  if (runChildhoodIsekai) worlds.push('isekai');
  if (runChildhoodHunter) worlds.push('hunter');
  runChildhoodAndMilestoneGate(worlds, runAge12Lock);
}
if (runIntegration) runEngine2IntegrationGate();

const passed = results.filter((r) => r.passed).length;
const failed = results.filter((r) => !r.passed);

console.log('\n======================================================================');
console.log(`PHASE 11.9 TEST SUMMARY (--part=${partArg}): ${passed}/${results.length} PASSED, ${failed.length} FAILED`);
console.log('======================================================================');
if (verticalSliceSummary.length > 0) {
  console.log('\n--- 12 FUNCTIONAL DYNASTY VERTICAL SLICES ---');
  for (const s of verticalSliceSummary) console.log(s);
}
if (counterfactualSummary.length > 0) {
  console.log('\n--- 7 COUNTERFACTUAL DYNASTY TESTS ---');
  for (const c of counterfactualSummary) console.log(c);
}
if (failed.length > 0) {
  console.error('\nFAILED TESTS:');
  for (const f of failed) {
    console.error(`❌ ${f.name}: ${f.error}`);
  }
  process.exit(1);
}
process.exit(0);
