/**
 * PHASE 10.1.1 — AUTOMATED VERIFICATION SUITE
 * NPC Cultural Naming System, Family Name Consistency,
 * Age 12 Blessing & Talent Milestone, and Hunter Awakening Validation
 *
 * Run with: npx tsx src/tests/phase1011CulturalNamingAndAge12Tests.ts
 */

import { GameEngine } from '../engine/GameEngine';
import { Phase88SaveAndSettingsEngine } from '../engine/Phase88SaveAndSettingsEngine';
import { CulturalNamingEngine } from '../engine/CulturalNamingEngine';
import { NPCSimulationEngine } from '../engine/NPCSimulationEngine';
import { CareerEngine } from '../engine/CareerEngine';
import { Phase6LifeEngine } from '../engine/Phase6LifeEngine';
import { AdaptiveLifeEngine } from '../engine/AdaptiveLifeEngine';
import { getNamingCultureProfile } from '../data/culturalNamingCatalog';
import { SeededRNG } from '../utils/rng';
import { GameState, NamingCultureId, SaveSlotId } from '../types/game';

// ============================================================================
// IN-MEMORY STORAGE SHIM (Node / TSX Execution)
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

const mockStorage = new MemoryStorage();
(globalThis as unknown as { localStorage: Storage }).localStorage = mockStorage;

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
  if (world === 'isekai' && state.isekaiPrologueActive) {
    engine.completeIsekaiPrologue();
  }
  engine.loadState(engine.getState());
  return engine;
}

function saveSlot(slotId: SaveSlotId, state: GameState): void {
  const res = Phase88SaveAndSettingsEngine.saveToSlotWithResult(slotId, state, {
    allowNewLifeCreation: true,
    forceNewGeneration: true
  });
  assert(res.success, `Failed to save slot ${slotId}: ${res.error}`);
}

function loadSlotState(slotId: SaveSlotId): GameState {
  const res = Phase88SaveAndSettingsEngine.loadSlot(slotId);
  assert(res.success && res.record.gameState, `Failed to load slot ${slotId}: ${res.error}`);
  return res.record.gameState!;
}

function resolvePendingEventIfAny(engine: GameEngine): string | null {
  const st = engine.getState();
  let evId: string | null = null;
  if (st.pendingEvent) {
    evId = st.pendingEvent.eventId;
    const firstAvailable =
      st.pendingEvent.choices.find((c) => c.isAvailable) || st.pendingEvent.choices[0];
    if (firstAvailable) {
      const res = engine.selectEventChoice(firstAvailable.choice.id);
      assert(res.success, `Choice resolution failed for event ${evId}: ${res.message}`);
    }
  }
  while (engine.getState().phase104?.activeMilestonePresentation) {
    engine.acknowledgeMilestonePresentation();
  }
  return evId;
}

function advanceToAgeMonths(engine: GameEngine, targetAgeMonths: number): void {
  let guard = 0;
  while (engine.getState().character.ageMonths < targetAgeMonths) {
    guard += 1;
    assert(
      guard <= targetAgeMonths + 50,
      `Simulation loop exceeded safety guard at ageMonths=${engine.getState().character.ageMonths} (errors=${
        engine.getDeveloperErrorReports()[0]?.message || 'none'
      })`
    );
    const st = engine.getState();
    st.character.stats.hp = Math.max(90, st.character.stats.hp);
    st.character.stats.stress = Math.min(20, st.character.stats.stress);
    resolvePendingEventIfAny(engine);
    const res = engine.advanceOneMonth();
    assert(
      res.advanced,
      `advanceOneMonth failed at ageMonths=${st.character.ageMonths}: ${res.reason} (${
        engine.getDeveloperErrorReports()[0]?.message || ''
      })`
    );
  }
}

console.log('========================================================================');
console.log('PHASE 10.1.1 — CULTURAL NAMING & AGE 12 MILESTONE AUTOMATED TEST SUITE');
console.log('========================================================================');

// First, audit catalog integrity (18 profiles, >=100 names per gender/surname, 0 CJK)
const catalogAudit = CulturalNamingEngine.auditCatalogIntegrity();
assert(
  catalogAudit.valid,
  `Catalog integrity failed: ${catalogAudit.errors.join('; ')}`
);
assert(
  catalogAudit.totalProfiles === 18,
  `Expected 18 NamingCultureProfiles (10 Hunter + 8 Isekai), got ${catalogAudit.totalProfiles}`
);

// ============================================================================
// NAMING TESTS (TEST 01 – TEST 12)
// ============================================================================

runTest(
  'TEST 01',
  'สร้าง NPC ญี่ปุ่น -> ชื่อและนามสกุลเป็นญี่ปุ่นทั้งหมดและเรียงตามรูปแบบวัฒนธรรม',
  () => {
    const rng = new SeededRNG(101101);
    const profile = getNamingCultureProfile('JAPANESE');
    for (let i = 0; i < 30; i++) {
      const gender = i % 2 === 0 ? 'male' : 'female';
      const generated = CulturalNamingEngine.generateCharacterName({
        rng,
        worldType: 'hunter',
        gender,
        namingCultureId: 'JAPANESE'
      });
      assert(generated.namingCultureId === 'JAPANESE', 'Must use JAPANESE namingCultureId');
      assert(
        profile.familyNames.includes(generated.familyName),
        `Family name "${generated.familyName}" must belong to JAPANESE familyNames`
      );
      const givenPool =
        gender === 'male' ? profile.masculineGivenNames : profile.feminineGivenNames;
      assert(
        givenPool.includes(generated.givenName),
        `Given name "${generated.givenName}" must belong to JAPANESE givenNames`
      );
      const val = CulturalNamingEngine.validateNameCulturalConsistency({
        givenName: generated.givenName,
        familyName: generated.familyName,
        displayName: generated.displayName,
        namingCultureId: generated.namingCultureId
      });
      assert(val.valid, `Validation failed for Japanese name: ${val.reason}`);
    }
  }
);

runTest(
  'TEST 02',
  'สร้าง NPC เกาหลี -> เรียงนามสกุลและชื่อถูกต้อง (FAMILY_NAME_FIRST)',
  () => {
    const rng = new SeededRNG(101102);
    const profile = getNamingCultureProfile('KOREAN');
    assert(profile.nameOrder === 'FAMILY_NAME_FIRST', 'KOREAN profile must be FAMILY_NAME_FIRST');
    for (let i = 0; i < 25; i++) {
      const generated = CulturalNamingEngine.generateCharacterName({
        rng,
        worldType: 'hunter',
        gender: i % 2 === 0 ? 'male' : 'female',
        namingCultureId: 'KOREAN'
      });
      assert(
        generated.displayName === `${generated.familyName} ${generated.givenName}`,
        `Expected Korean FAMILY_NAME_FIRST "${generated.familyName} ${generated.givenName}", got "${generated.displayName}"`
      );
      assert(
        profile.familyNames.includes(generated.familyName),
        `Korean surname "${generated.familyName}" not in KOREAN pool`
      );
    }
  }
);

runTest(
  'TEST 03',
  'สร้าง NPC จีน -> เป็นภาษาไทยทั้งหมด ไม่มีตัวอักษรจีนหลุด (0 CJK characters)',
  () => {
    const rng = new SeededRNG(101103);
    const profile = getNamingCultureProfile('CHINESE');
    assert(profile.nameOrder === 'FAMILY_NAME_FIRST', 'CHINESE profile must be FAMILY_NAME_FIRST');
    for (let i = 0; i < 40; i++) {
      const generated = CulturalNamingEngine.generateCharacterName({
        rng,
        worldType: 'hunter',
        gender: i % 2 === 0 ? 'male' : 'female',
        namingCultureId: 'CHINESE'
      });
      assert(
        !CulturalNamingEngine.containsCjkCharacters(generated.displayName),
        `CJK leak detected in Chinese name: ${generated.displayName}`
      );
      assert(
        generated.displayName === `${generated.familyName} ${generated.givenName}`,
        `Chinese name order mismatch: ${generated.displayName}`
      );
    }
  }
);

runTest(
  'TEST 04',
  'สร้าง NPC ตะวันตก -> ไม่ผสมกับนามสกุลเอเชียโดยไม่มีบริบทครอบครัวผสม',
  () => {
    const rng = new SeededRNG(101104);
    const westernCultures: NamingCultureId[] = [
      'ENGLISH',
      'FRENCH',
      'GERMAN',
      'RUSSIAN',
      'SPANISH',
      'ITALIAN'
    ];
    const asianSurnames = new Set<string>([
      ...getNamingCultureProfile('THAI').familyNames,
      ...getNamingCultureProfile('JAPANESE').familyNames,
      ...getNamingCultureProfile('KOREAN').familyNames,
      ...getNamingCultureProfile('CHINESE').familyNames
    ]);

    for (const wc of westernCultures) {
      const profile = getNamingCultureProfile(wc);
      for (let i = 0; i < 15; i++) {
        const gen = CulturalNamingEngine.generateCharacterName({
          rng,
          worldType: 'hunter',
          gender: i % 2 === 0 ? 'male' : 'female',
          namingCultureId: wc
        });
        assert(
          profile.familyNames.includes(gen.familyName),
          `Western (${wc}) surname "${gen.familyName}" not in ${wc} pool`
        );
        assert(
          !asianSurnames.has(gen.familyName),
          `Western (${wc}) NPC illegally received Asian surname "${gen.familyName}"`
        );
      }
    }
  }
);

runTest(
  'TEST 05',
  'สร้าง NPC แฟนตาซี (Isekai) -> แยกตามเผ่าและอาณาจักรอย่างถูกต้อง (8 Isekai cultures)',
  () => {
    const rng = new SeededRNG(101105);
    const raceMappings: Array<{ race: string; expected: NamingCultureId }> = [
      { race: 'เอลฟ์ (Elf)', expected: 'ISEKAI_ELVEN' },
      { race: 'คนแคระ (Dwarf)', expected: 'ISEKAI_DWARVEN' },
      { race: 'ครึ่งสัตว์ (Beastkin)', expected: 'ISEKAI_BEASTKIN' },
      { race: 'เผ่ามารโบราณ (Demonkin)', expected: 'ISEKAI_DEMON_REALM' }
    ];
    for (const rm of raceMappings) {
      const gen = CulturalNamingEngine.generateCharacterName({
        rng,
        worldType: 'isekai',
        gender: 'female',
        race: rm.race
      });
      assert(
        gen.namingCultureId === rm.expected,
        `Race "${rm.race}" expected culture ${rm.expected}, got ${gen.namingCultureId}`
      );
      const val = CulturalNamingEngine.validateNameCulturalConsistency({
        givenName: gen.givenName,
        familyName: gen.familyName,
        displayName: gen.displayName,
        namingCultureId: gen.namingCultureId
      });
      assert(val.valid, `Validation failed for ${rm.expected}: ${val.reason}`);
    }
  }
);

runTest(
  'TEST 06',
  'สร้างครอบครัว -> ลูกใช้นามสกุลตามพ่อหรือแม่ตามกฎวัฒนธรรม (Surname Inheritance)',
  () => {
    const engine = createEngine('hunter', 101106, undefined, 'male');
    const st = engine.getState();
    const player = st.character;
    const parents = st.npcs.filter((n) => n.role === 'parent');
    const siblings = st.npcs.filter((n) => n.role === 'sibling');

    if (parents.length > 0 && player.familyName) {
      const matchingParent = parents.find((p) => p.familyName === player.familyName);
      assert(
        Boolean(matchingParent),
        `Player surname "${player.familyName}" must match at least one parent (${parents
          .map((p) => p.familyName)
          .join(', ')})`
      );
    }
    for (const sib of siblings) {
      assert(
        sib.familyName === player.familyName,
        `Sibling "${sib.name}" surname "${sib.familyName}" must match player surname "${player.familyName}"`
      );
      assert(
        sib.givenName !== player.givenName,
        `Sibling givenName "${sib.givenName}" must not duplicate player givenName "${player.givenName}"`
      );
    }
  }
);

runTest(
  'TEST 07',
  'คู่สมรสคนละวัฒนธรรม -> ลูกมีที่มาของชื่อและนามสกุลชัดเจนและสมเหตุสมผล',
  () => {
    const rng = new SeededRNG(101107);
    const childName = CulturalNamingEngine.resolveChildNamingFromParents({
      rng,
      worldType: 'hunter',
      childGender: 'female',
      father: {
        id: 'npc_father_jp',
        givenName: 'ฮารุกะ',
        familyName: 'ทานากะ',
        namingCultureId: 'JAPANESE',
        cultureId: 'JAPANESE',
        nationalityId: 'JP',
        familyId: 'fam_tanaka'
      },
      mother: {
        id: 'npc_mother_th',
        givenName: 'กานดา',
        familyName: 'วงศ์สวัสดิ์',
        namingCultureId: 'THAI',
        cultureId: 'THAI',
        nationalityId: 'TH',
        familyId: 'fam_wongsawat'
      },
      currentResidenceId: 'neo_bangkok',
      existingFamilyGivenNames: new Set(['ฮารุกะ', 'กานดา'])
    });

    assert(
      childName.familyName === 'ทานากะ' || childName.familyName === 'วงศ์สวัสดิ์',
      `Mixed-culture child surname "${childName.familyName}" must come from father or mother`
    );
    assert(
      childName.parentCultureIds.includes('JAPANESE') &&
        childName.parentCultureIds.includes('THAI'),
      `Mixed-culture child must record both parentCultureIds: ${childName.parentCultureIds.join(',')}`
    );
    const val = CulturalNamingEngine.validateNameCulturalConsistency({
      givenName: childName.givenName,
      familyName: childName.familyName,
      displayName: childName.displayName,
      namingCultureId: childName.namingCultureId,
      parentCultureIds: childName.parentCultureIds,
      namingOriginNote: childName.namingOriginNote
    });
    assert(val.valid, `Mixed-culture child validation failed: ${val.reason}`);
  }
);

runTest(
  'TEST 08',
  'Save / Load -> ชื่อและนามสกุล NPC ไม่เปลี่ยนหลัง Save และ Load ซ้ำ',
  () => {
    const engine = createEngine('isekai', 101108);
    const before = engine
      .getState()
      .npcs.map((n) => ({
        id: n.id,
        name: n.name,
        givenName: n.givenName,
        familyName: n.familyName,
        namingCultureId: n.namingCultureId
      }));

    saveSlot(1, engine.getState());
    const loadedState = loadSlotState(1);
    engine.loadState(loadedState);

    const after = engine.getState().npcs;
    assert(before.length === after.length, 'NPC count changed after Save/Load');
    for (const b of before) {
      const a = after.find((x) => x.id === b.id);
      assert(Boolean(a), `NPC ${b.id} missing after Save/Load`);
      assert(a!.name === b.name, `NPC ${b.id} name changed: "${b.name}" -> "${a!.name}"`);
      assert(
        a!.givenName === b.givenName && a!.familyName === b.familyName,
        `NPC ${b.id} given/family name changed after Save/Load`
      );
      assert(
        a!.namingCultureId === b.namingCultureId,
        `NPC ${b.id} namingCultureId changed after Save/Load`
      );
    }
  }
);

runTest(
  'TEST 09',
  'แต่งงาน -> นามสกุลอัปเดตตาม Marriage Rule โดยไม่เปลี่ยน characterId',
  () => {
    const engine = createEngine('hunter', 101109, undefined, 'male');
    const st = engine.getState();
    const candidate = st.npcs.find((n) => n.role === 'friend' || n.role === 'rival')!;
    const originalId = candidate.id;
    const originalCharacterId = candidate.characterId;

    // Set up marriage eligibility
    st.character.ageMonths = 25 * 12;
    candidate.ageMonths = 25 * 12;
    candidate.affection = 95;
    candidate.trust = 90;
    candidate.namingCultureId = 'JAPANESE'; // TAKE_SPOUSE_SURNAME

    const res = Phase6LifeEngine.proposeMarriage(st, candidate.id);
    assert(res.success, `Marriage proposal should succeed: ${res.message}`);
    assert(candidate.id === originalId, 'NPC id must not change on marriage');
    assert(
      candidate.characterId === originalCharacterId,
      'NPC characterId must not change on marriage'
    );
    if (st.character.familyName) {
      assert(
        candidate.familyName === st.character.familyName,
        `TAKE_SPOUSE_SURNAME spouse should adopt "${st.character.familyName}", got "${candidate.familyName}"`
      );
    }
  }
);

runTest(
  'TEST 10',
  'Migration Save เก่า -> ซ่อมชื่อที่ผสมผิดวัฒนธรรมโดยไม่ทำให้ความสัมพันธ์พัง',
  () => {
    const engine = createEngine('hunter', 101110);
    const st = engine.getState();

    // Simulate a legacy pre-10.1.1 save with mismatched cross-culture names
    delete st.nameRepairMigrationVersion;
    const friend = st.npcs.find((n) => n.role === 'friend')!;
    const friendId = friend.id;
    const oldAffection = friend.affection;

    // Inject a cross-cultural mismatch: English givenName + Japanese surname without mixed parents
    friend.givenName = 'อเล็กซานเดอร์';
    friend.familyName = 'ทาคาฮาชิ';
    friend.name = 'อเล็กซานเดอร์ ทาคาฮาชิ';
    friend.displayName = 'อเล็กซานเดอร์ ทาคาฮาชิ';
    friend.namingCultureId = 'ENGLISH';
    friend.parentCultureIds = ['ENGLISH'];

    const migrated = GameEngine.migrateSaveData(st);
    assert(
      migrated.nameRepairMigrationVersion === '10.1.1',
      'Migration must stamp nameRepairMigrationVersion = 10.1.1'
    );
    const migratedFriend = migrated.npcs.find((n) => n.id === friendId)!;
    assert(Boolean(migratedFriend), 'Friend ID must be preserved after name migration');
    assert(
      migratedFriend.affection === oldAffection,
      'Friend affection must be preserved after name migration'
    );
    const check = CulturalNamingEngine.validateNameCulturalConsistency(migratedFriend);
    assert(
      check.valid,
      `Migrated friend name "${migratedFriend.name}" (${migratedFriend.namingCultureId}) must be valid: ${check.reason}`
    );
  }
);

runTest(
  'TEST 11',
  'ผู้เล่นตั้งชื่อเอง (Custom Name) -> ระบบไม่เขียนทับชื่อที่ผู้เล่นตั้งเองระหว่าง Migration',
  () => {
    const customPlayerName = 'ราชาเงา พิชิตสวรรค์';
    const engine = createEngine('hunter', 101111, customPlayerName, 'male');
    const st = engine.getState();
    assert(st.character.name === customPlayerName, 'Custom player name must be used');
    assert(st.character.isPlayerCustomName === true, 'isPlayerCustomName must be true');

    // Force re-run of name repair migration
    delete st.nameRepairMigrationVersion;
    const migrated = GameEngine.migrateSaveData(st);
    assert(
      migrated.character.name === customPlayerName,
      `Custom player name was overwritten! Got "${migrated.character.name}"`
    );
  }
);

runTest(
  'TEST 12',
  'NPC Registry -> ไม่มี NPC ID ซ้ำหลังซ่อมชื่อและสร้างตัวละครใหม่',
  () => {
    const engine = createEngine('isekai', 101112);
    const st = engine.getState();
    const ids = st.npcs.map((n) => n.id);
    const uniqueIds = new Set(ids);
    assert(
      ids.length === uniqueIds.size,
      `Duplicate NPC IDs found: ${ids.length} total vs ${uniqueIds.size} unique`
    );
  }
);

// ============================================================================
// AGE 12 MILESTONE TESTS (TEST 13 – TEST 30)
// ============================================================================

runTest(
  'TEST 13',
  'เริ่มเกมอายุ 0 ปี -> ยังไม่มีพรเทพหรือพลังตื่นรู้ที่ปลดล็อกใช้งานได้',
  () => {
    for (const world of ['isekai', 'hunter'] as const) {
      const engine = createEngine(world, 101113);
      const char = engine.getState().character;
      assert(char.ageMonths === 0, 'Character must start at 0 months');
      assert(char.awakened === false, `New ${world} infant must have awakened = false`);
      assert(!char.blessingId, `New ${world} infant must not have active blessingId`);
      assert(!char.awakeningAbilityId, `New ${world} infant must not have active awakeningAbilityId`);
      assert(!char.powerDefinitionId, `New ${world} infant must not have active powerDefinitionId`);
      assert(
        char.blessingMilestoneState?.status === 'NOT_ELIGIBLE',
        `New ${world} infant blessingMilestoneState.status must be NOT_ELIGIBLE`
      );
      const pvm = AdaptiveLifeEngine.buildPowerStatusViewModel(engine.getState());
      if (world === 'isekai') {
        assert(
          Boolean(
            pvm.powerNameThai?.includes('รอพิธีรับพรอายุ 12 ปี') &&
              pvm.powerTypeOrAffinityLabel?.includes('รอพิธีรับพรเมื่ออายุครบ 12 ปี')
          ),
          `Isekai pre-12 UI label mismatch: power="${pvm.powerNameThai}", type="${pvm.powerTypeOrAffinityLabel}"`
        );
      } else {
        assert(
          Boolean(pvm.powerNameThai?.includes('รออายุ 12 ปี')),
          `Hunter pre-12 UI label mismatch: ${pvm.powerNameThai}`
        );
      }
    }
  }
);

runTest(
  'TEST 14',
  'อายุ 6 ปี (72 เดือน) -> ยังไม่เกิดพิธีรับพรและยังไม่ตื่นพลัง',
  () => {
    const engine = createEngine('isekai', 101114);
    advanceToAgeMonths(engine, 72);
    const char = engine.getState().character;
    assert(char.ageMonths === 72, `Expected 72 months, got ${char.ageMonths}`);
    assert(!char.blessingEvaluated, 'Must not evaluate blessing at age 6 (72 months)');
    assert(!char.awakened, 'Must not awaken at age 6 (72 months)');
    assert(!char.blessingId, 'Must not have blessingId at age 6');
    assert(
      char.blessingMilestoneState?.status === 'NOT_ELIGIBLE',
      `Status at 72m must be NOT_ELIGIBLE, got ${char.blessingMilestoneState?.status}`
    );
  }
);

runTest(
  'TEST 15',
  'อายุ 11 ปี 12 เดือน (143 เดือน) -> มีข้อความเตรียมพิธีในครอบครัว แต่ยังไม่เกิดพิธีรับพร',
  () => {
    const engine = createEngine('isekai', 101115);
    advanceToAgeMonths(engine, 143);
    const st = engine.getState();
    assert(st.character.ageMonths === 143, `Expected 143 months, got ${st.character.ageMonths}`);
    assert(!st.character.blessingEvaluated, 'Must NOT evaluate blessing at 143 months');
    assert(
      st.pendingEvent?.eventId !== 'isekai_milestone_age12',
      'Age 12 ceremony must NOT trigger at 143 months'
    );
    const hasAnticipationLog = st.lifeLog.some(
      (l) =>
        l.detail?.includes('ครอบครัวเริ่มพูดถึงพิธีรับพรที่จะมาถึงในปีหน้า') ||
        (l.impactList || []).some((imp) =>
          imp.includes('ครอบครัวเริ่มพูดถึงพิธีรับพรที่จะมาถึงในปีหน้า')
        )
    );
    assert(hasAnticipationLog, 'LifeLog must contain family anticipation entry at 143 months');
  }
);

runTest(
  'TEST 16',
  'อายุ 12 ปี 1 เดือน (144 เดือน) -> เกิดพิธีรับพรและตรวจพรสวรรค์ทันที',
  () => {
    const engine = createEngine('isekai', 101116);
    advanceToAgeMonths(engine, 144);
    const st = engine.getState();
    assert(st.character.ageMonths === 144, `Expected 144 months, got ${st.character.ageMonths}`);
    assert(
      st.pendingEvent?.eventId === 'isekai_milestone_age12',
      `Expected pendingEvent 'isekai_milestone_age12' at 144 months, got ${st.pendingEvent?.eventId}`
    );
    assert(st.character.blessingEvaluated === true, 'blessingEvaluated must be true at 144 months');
    assert(
      Boolean(st.character.blessingMilestoneState?.talentDomain),
      'talentDomain must be discovered at 144 months'
    );
    assert(
      Boolean(st.character.blessingMilestoneState?.talentGrade),
      'talentGrade must be discovered at 144 months'
    );
  }
);

runTest(
  'TEST 17',
  'เปิด Auto Play x10 -> เกมหยุดที่พิธีอายุ 12 ปี (PAUSED_BY_CHOICE) ไม่ข้ามเหตุการณ์',
  () => {
    const engine = createEngine('isekai', 101117);
    engine.setSpeedMultiplier(10);
    advanceToAgeMonths(engine, 143);
    resolvePendingEventIfAny(engine);
    engine.setPlaybackMode('RUNNING', true);

    // Advance from 143 -> 144 while Auto Play x10 is RUNNING
    const tickRes = engine.advanceOneMonth();
    const st = engine.getState();
    assert(st.character.ageMonths === 144, 'Must stop exactly at month 144');
    assert(tickRes.hasNewPendingEvent, 'Must report hasNewPendingEvent = true at 144m');
    assert(
      st.pendingEvent?.eventId === 'isekai_milestone_age12',
      'Must have isekai_milestone_age12 pending'
    );
    assert(
      st.playbackMode === 'PAUSED_BY_CHOICE',
      `Auto Play x10 must pause with PAUSED_BY_CHOICE, got ${st.playbackMode}`
    );

    // Attempting to advance another month without choosing must be blocked
    const blockedRes = engine.advanceOneMonth();
    assert(
      blockedRes.advanced === false && engine.getState().character.ageMonths === 144,
      'Cannot advance past month 144 without resolving the ceremony choice'
    );
  }
);

runTest(
  'TEST 18',
  'Save / Load ก่อนอายุ 12 -> เมื่อเล่นต่อถึง 144 เดือน พิธีเกิดตามปกติ',
  () => {
    const engine = createEngine('isekai', 101118);
    advanceToAgeMonths(engine, 120);
    saveSlot(1, engine.getState());
    const loadedState = loadSlotState(1);
    engine.loadState(loadedState);

    advanceToAgeMonths(engine, 144);
    assert(
      engine.getState().pendingEvent?.eventId === 'isekai_milestone_age12',
      'Ceremony must trigger at 144 months after loading from 120 months'
    );
  }
);

runTest(
  'TEST 19',
  'Refresh / Save-Load ระหว่างหน้าเลือกพิธี -> กลับมาหน้าเดิมและเลือกต่อได้ปกติ',
  () => {
    const engine = createEngine('isekai', 101119);
    advanceToAgeMonths(engine, 144);
    assert(
      engine.getState().pendingEvent?.eventId === 'isekai_milestone_age12',
      'Ceremony must be active at 144 months'
    );

    // Save during active choice screen and reload
    saveSlot(2, engine.getState());
    const loadedState = loadSlotState(2);

    const freshEngine = new GameEngine(loadedState);
    const st = freshEngine.getState();
    assert(
      st.pendingEvent?.eventId === 'isekai_milestone_age12',
      'Pending ceremony event must remain active after reload'
    );
    const choiceId = st.pendingEvent!.choices[0].choice.id;
    const choiceRes = freshEngine.selectEventChoice(choiceId);
    assert(choiceRes.success, `Resolving ceremony choice after reload failed: ${choiceRes.message}`);
    assert(
      freshEngine.getState().character.blessingMilestoneState?.status === 'RESOLVED' ||
        freshEngine.getState().character.blessingMilestoneState?.status === 'BLESSING_RESOLVED',
      `blessingMilestoneState.status must become resolved after choice, got ${
        freshEngine.getState().character.blessingMilestoneState?.status
      }`
    );
  }
);

runTest(
  'TEST 20',
  'Save / Load หลังได้รับพร -> พรและพรสวรรค์ยังคงอยู่ครบถ้วน',
  () => {
    const engine = createEngine('isekai', 101120);
    advanceToAgeMonths(engine, 144);
    resolvePendingEventIfAny(engine);

    const beforeChar = structuredClone(engine.getState().character);
    saveSlot(1, engine.getState());
    const loadedState = loadSlotState(1);

    const afterChar = loadedState.character;
    assert(
      afterChar.blessingId === beforeChar.blessingId,
      'blessingId must persist after Save/Load'
    );
    assert(
      afterChar.blessingMilestoneState?.talentDomain ===
        beforeChar.blessingMilestoneState?.talentDomain &&
        afterChar.blessingMilestoneState?.talentGrade ===
          beforeChar.blessingMilestoneState?.talentGrade,
      'talentDomain and talentGrade must persist after Save/Load'
    );
  }
);

runTest(
  'TEST 21',
  'พรไม่ถูกสุ่มใหม่หรือบวกค่าสถานะซ้ำเมื่อ Save / Load ซ้ำหลายครั้ง',
  () => {
    const engine = createEngine('isekai', 101121);
    advanceToAgeMonths(engine, 144);
    resolvePendingEventIfAny(engine);

    const snapStats = structuredClone(engine.getState().character.stats);
    const snapBlessing = engine.getState().character.blessingId;
    const snapDomain = engine.getState().character.blessingMilestoneState?.talentDomain;

    for (let i = 0; i < 3; i++) {
      saveSlot(1, engine.getState());
      const loadedState = loadSlotState(1);
      engine.loadState(loadedState);
    }

    const finalChar = engine.getState().character;
    assert(finalChar.blessingId === snapBlessing, 'Blessing must not re-roll on repeated load');
    assert(
      finalChar.blessingMilestoneState?.talentDomain === snapDomain,
      'Talent domain must not re-roll on repeated load'
    );
    assert(
      finalChar.stats.mana === snapStats.mana && finalChar.stats.int === snapStats.int,
      'Stats must not be duplicated on repeated load'
    );
  }
);

runTest(
  'TEST 22',
  'NPC อายุครบ 12 ปี (144 เดือน) -> ได้รับการประเมินพรและพรสวรรค์อย่างถูกต้อง',
  () => {
    const engine = createEngine('isekai', 101122);
    const st = engine.getState();
    const friend = st.npcs.find((n) => n.role === 'friend')!;
    assert(friend.ageMonths < 144, 'Childhood friend starts under 144 months');
    assert(!friend.awakened, 'Childhood friend under 144m must be unawakened');
    assert(!friend.age12MilestoneEvaluated, 'Childhood friend under 144m not yet evaluated');

    while (friend.ageMonths < 144 && st.character.ageMonths < 160) {
      resolvePendingEventIfAny(engine);
      engine.advanceOneMonth();
    }

    assert(friend.ageMonths >= 144, 'Friend reached 144 months');
    assert(
      friend.age12MilestoneEvaluated === true,
      'Friend must have age12MilestoneEvaluated = true at 144 months'
    );
    assert(
      Boolean(friend.talentDomain && friend.talentGrade),
      'Friend must have talentDomain and talentGrade assigned at 144 months'
    );
  }
);

runTest(
  'TEST 23',
  'NPC ผู้ใหญ่ในโลก Hunter -> มีโอกาสตื่นพลังหลัง First Gate เปิดแล้ว',
  () => {
    const engine = createEngine('hunter', 101123);
    const st = engine.getState();
    st.world.firstGateOpened = true;

    const unawakenedAdultNpcs = st.npcs.filter(
      (n) => n.alive && n.ageMonths >= 144 && !n.awakened
    );
    assert(unawakenedAdultNpcs.length > 0, 'Must have unawakened adult NPCs');

    const rng = new SeededRNG(99991);
    let awakenedCount = 0;
    for (const npc of unawakenedAdultNpcs) {
      npc.age12MilestoneEvaluated = false;
      NPCSimulationEngine.evaluateNpcAge12Milestone(st, npc, rng);
      if (npc.awakened) awakenedCount += 1;
    }
    assert(
      awakenedCount > 0,
      'At least some adult Hunter NPCs must awaken when evaluated after First Gate opens'
    );
  }
);

runTest(
  'TEST 24',
  'ตัวละครโลก Hunter ที่ยังไม่ตื่นพลัง -> ไม่สามารถเลือกสายอาชีพ Hunter ภาคสนามที่ต้องมีใบอนุญาตได้',
  () => {
    const engine = createEngine('hunter', 101124);
    const st = engine.getState();
    st.character.ageMonths = 20 * 12;
    st.character.awakened = false;
    st.character.awakeningAbilityId = undefined;
    st.character.powerDefinitionId = undefined;
    st.character.rank = 'NONE';
    st.character.stats.str = 60;
    st.character.stats.agi = 60;
    st.character.stats.vit = 60;
    st.character.stats.sense = 60;

    const careers = CareerEngine.getAvailableCareersForWorld(st);
    const licensedHunter = careers.find((c) => c.career.id === 'hunter_licensed_e')!;
    assert(Boolean(licensedHunter), 'hunter_licensed_e career must exist');
    assert(
      licensedHunter.eligible === false,
      'Unawakened character in Hunter world must NOT be eligible for combat Hunter career'
    );
  }
);

runTest(
  'TEST 25',
  'เปลี่ยนไปเล่นทายาทอายุ 6 ปี -> ทายาทไม่สืบทอดพรเทพของรุ่นก่อน และต้องรออายุ 12 ปีของตนเองเพื่อเข้าพิธี',
  () => {
    const engine = createEngine('isekai', 101125, undefined, 'male');
    advanceToAgeMonths(engine, 144);
    resolvePendingEventIfAny(engine);

    const st = engine.getState();
    // Advance founder to adulthood, marry, and have a child
    st.character.ageMonths = 26 * 12;
    const spouseCand = st.npcs.find((n) => n.role === 'friend')!;
    spouseCand.ageMonths = 26 * 12;
    spouseCand.affection = 95;
    spouseCand.trust = 95;
    Phase6LifeEngine.proposeMarriage(st, spouseCand.id);
    const childRes = engine.haveChild();
    assert(childRes.success, `Should have child: ${childRes.message}`);

    const childNpc = st.npcs.find(
      (n) => n.role === 'child' || (st.childrenIds || []).includes(n.id)
    )!;
    assert(Boolean(childNpc), 'Child NPC must exist');
    childNpc.ageMonths = 72; // 6 years old
    childNpc.awakened = false;
    childNpc.age12MilestoneEvaluated = false;

    st.character.alive = false;
    st.status = 'DEAD';
    const transferRes = engine.transferToSuccessor(childNpc.id);
    assert(transferRes.success, `Successor transfer to 6yo heir failed: ${transferRes.error}`);

    const heir = engine.getState().character;
    assert(heir.ageMonths === 72, `Heir must be 72 months old, got ${heir.ageMonths}`);
    assert(heir.awakened === false, '6yo heir must NOT start awakened');
    assert(!heir.blessingId, '6yo heir must NOT inherit ancestor blessingId as active blessing');
    assert(
      heir.blessingMilestoneState?.status === 'NOT_ELIGIBLE',
      '6yo heir milestone status must be NOT_ELIGIBLE'
    );

    // Simulate 6yo heir up to 144 months (12 years old)
    advanceToAgeMonths(engine, 144);
    assert(
      engine.getState().pendingEvent?.eventId === 'isekai_milestone_age12',
      `6yo Gen 2 heir reaching 144 months MUST trigger their own 'isekai_milestone_age12' ceremony, got ${engine.getState().pendingEvent?.eventId}`
    );
  }
);

runTest(
  'TEST 26',
  'เปลี่ยนไปเล่นทายาทอายุ 35 ปี -> ไม่เกิดพิธีอายุ 12 ซ้ำ',
  () => {
    const engine = createEngine('isekai', 101126, undefined, 'male');
    const st = engine.getState();
    st.character.ageMonths = 58 * 12;

    const spouseCand = st.npcs.find((n) => n.role === 'friend')!;
    spouseCand.ageMonths = 56 * 12;
    spouseCand.affection = 95;
    spouseCand.trust = 95;
    Phase6LifeEngine.proposeMarriage(st, spouseCand.id);
    const childRes = engine.haveChild();
    assert(childRes.success, `Should have child: ${childRes.message}`);

    const childNpc = st.npcs.find(
      (n) => n.role === 'child' || (st.childrenIds || []).includes(n.id)
    )!;
    childNpc.ageMonths = 35 * 12; // 35 years old (420 months)
    NPCSimulationEngine.evaluateNpcAge12Milestone(st, childNpc, new SeededRNG(777));
    assert(childNpc.age12MilestoneEvaluated === true, '35yo child NPC must already be evaluated');

    st.character.alive = false;
    st.status = 'DEAD';
    const transferRes = engine.transferToSuccessor(childNpc.id);
    assert(transferRes.success, `Transfer to 35yo heir failed: ${transferRes.error}`);

    const heir = engine.getState().character;
    assert(heir.ageMonths === 420, 'Heir ageMonths must be 420');
    assert(
      heir.blessingMilestoneState?.status === 'RESOLVED' ||
        heir.blessingMilestoneState?.status === 'BLESSING_RESOLVED',
      `35yo heir milestone status must be resolved, got ${heir.blessingMilestoneState?.status}`
    );

    // Advance 6 months and verify isekai_milestone_age12 never re-triggers
    for (let i = 0; i < 6; i++) {
      resolvePendingEventIfAny(engine);
      engine.advanceOneMonth();
      assert(
        engine.getState().pendingEvent?.eventId !== 'isekai_milestone_age12',
        '35yo heir must NEVER re-trigger isekai_milestone_age12'
      );
    }
  }
);

runTest(
  'TEST 27',
  'First Gate ในโลก Hunter -> เปิดครั้งเดียวต่อโลกและไม่เปิดซ้ำในรุ่นถัดไป',
  () => {
    const engine = createEngine('hunter', 101127, undefined, 'male');
    const st = engine.getState();
    st.world.firstGateOpened = true;
    if (!st.completedUniqueEvents.includes('hunter_milestone_age12')) {
      st.completedUniqueEvents.push('hunter_milestone_age12');
    }
    st.character.ageMonths = 50 * 12;

    const spouseCand = st.npcs.find((n) => n.role === 'friend')!;
    spouseCand.ageMonths = 48 * 12;
    spouseCand.affection = 95;
    spouseCand.trust = 95;
    Phase6LifeEngine.proposeMarriage(st, spouseCand.id);
    const childRes = engine.haveChild();
    assert(childRes.success, `Should have child: ${childRes.message}`);

    const childNpc = st.npcs.find(
      (n) => n.role === 'child' || (st.childrenIds || []).includes(n.id)
    )!;
    childNpc.ageMonths = 11 * 12; // 132 months (11 years old)

    st.character.alive = false;
    st.status = 'DEAD';
    const transferRes = engine.transferToSuccessor(childNpc.id);
    assert(transferRes.success, 'Transfer to 11yo Hunter heir must succeed');
    assert(
      engine.getState().world.firstGateOpened === true,
      'firstGateOpened must remain true in Gen 2'
    );

    // Advance heir to 144 months: personal awakening evaluates, but First Gate event does not re-open
    advanceToAgeMonths(engine, 144);
    assert(
      engine.getState().pendingEvent?.eventId !== 'hunter_milestone_age12',
      'First Gate event (hunter_milestone_age12) must NOT re-trigger in Gen 2 when First Gate already opened'
    );
    assert(
      engine.getState().character.awakeningEvaluated === true,
      'Gen 2 Hunter heir must still be evaluated for personal awakening at 144 months'
    );
  }
);

runTest(
  'TEST 28',
  'Migration Save เก่า (CASE 01 – CASE 05) -> ตัวละครอายุน้อยกว่า 12 ปีถูกปรับเป็นรอพิธี ส่วนผู้ใหญ่รักษาพลังเดิมไว้',
  () => {
    // CASE 01 & CASE 02: character with ageMonths < 144 who had blessingId/awakened prematurely
    const youngEngine = createEngine('isekai', 101128);
    const youngSt = youngEngine.getState();
    youngSt.character.ageMonths = 84; // 7 years old
    youngSt.character.blessingId = 'blessing_elemental';
    youngSt.character.powerDefinitionId = 'blessing_elemental';
    youngSt.character.awakened = true;
    youngSt.character.blessingEvaluated = true;
    youngSt.completedUniqueEvents.push('isekai_milestone_age12');

    const migratedYoung = GameEngine.migrateSaveData(youngSt);
    assert(
      migratedYoung.character.awakened === false && !migratedYoung.character.blessingId,
      'CASE 02: Young character (<144m) must have active blessing deferred until age 12'
    );
    assert(
      migratedYoung.character.latentBlessingId === 'blessing_elemental',
      'CASE 02: Young character latentBlessingId must preserve the deferred blessing ID'
    );
    assert(
      !migratedYoung.completedUniqueEvents.includes('isekai_milestone_age12'),
      'CASE 02: isekai_milestone_age12 must be removed from completedUniqueEvents so it triggers at 144m'
    );

    // CASE 04: Adult character (ageMonths > 144) with existing blessing preserves their power
    const adultEngine = createEngine('isekai', 1011282);
    const adultSt = adultEngine.getState();
    adultSt.character.ageMonths = 240; // 20 years old
    adultSt.character.blessingId = 'blessing_elemental';
    adultSt.character.powerDefinitionId = 'blessing_elemental';
    adultSt.character.awakened = true;
    delete adultSt.character.blessingMilestoneState;

    const migratedAdult = GameEngine.migrateSaveData(adultSt);
    assert(
      migratedAdult.character.awakened === true &&
        migratedAdult.character.blessingId === 'blessing_elemental',
      'CASE 04: Adult character (>144m) must preserve existing blessingId'
    );
    assert(
      migratedAdult.character.blessingMilestoneState?.status === 'RESOLVED' ||
        migratedAdult.character.blessingMilestoneState?.status === 'BLESSING_RESOLVED',
      `CASE 04: Adult character blessingMilestoneState.status must be resolved, got ${migratedAdult.character.blessingMilestoneState?.status}`
    );
  }
);

runTest(
  'TEST 29',
  'Save 3 ช่อง (Slot 1, 2, 3) -> แยกสถานะชื่อและพรแต่ละช่องอย่างอิสระ',
  () => {
    const eng1 = createEngine('isekai', 1011291, 'อารอน แห่งเอลโดรา', 'male');
    const eng2 = createEngine('hunter', 1011292, 'ทาคุมิ ซาโตะ', 'male');
    const eng3 = createEngine('isekai', 1011293, 'เอลาร่า ซิลเวอร์ลีฟ', 'female');

    saveSlot(1, eng1.getState());
    saveSlot(2, eng2.getState());
    saveSlot(3, eng3.getState());

    const s1 = loadSlotState(1);
    const s2 = loadSlotState(2);
    const s3 = loadSlotState(3);

    assert(s1.character.name === 'อารอน แห่งเอลโดรา', 'Slot 1 name mismatch');
    assert(s2.character.name === 'ทาคุมิ ซาโตะ', 'Slot 2 name mismatch');
    assert(s3.character.name === 'เอลาร่า ซิลเวอร์ลีฟ', 'Slot 3 name mismatch');
    assert(s1.lifeId !== s2.lifeId && s2.lifeId !== s3.lifeId, 'Slot lifeIds must be distinct');
  }
);

runTest(
  'TEST 30',
  'Delete Save แล้วเริ่มเกมใหม่ -> ไม่มีสถานะพรหรือชื่อจาก Save เก่าติดมา',
  () => {
    const oldEng = createEngine('isekai', 1011301, 'ตัวละครเก่า ที่ถูกลบ', 'male');
    advanceToAgeMonths(oldEng, 144);
    resolvePendingEventIfAny(oldEng);
    saveSlot(1, oldEng.getState());

    // Delete slot 1 and reset engine
    Phase88SaveAndSettingsEngine.deleteSlot(1);
    oldEng.resetToBlankTitleState();

    // Start new game
    const newState = oldEng.createNewLifeState('hunter', 1011302);
    assert(
      newState.character.name !== 'ตัวละครเก่า ที่ถูกลบ',
      'Deleted save name must not leak into new game'
    );
    assert(newState.character.ageMonths === 0, 'New game must start at 0 months');
    assert(newState.character.awakened === false, 'New game must start unawakened');
    assert(!newState.character.blessingId, 'New game must not have old blessingId');
  }
);

// ============================================================================
// SECTION 25 — MASS SIMULATION VALIDATION (400 WORLDS / >= 10,000 NPCs)
// ============================================================================
console.log('\n------------------------------------------------------------------------');
console.log('RUNNING SECTION 25 MASS SIMULATION VALIDATION (200 Isekai + 200 Hunter)');
console.log('------------------------------------------------------------------------');

let totalWorldsSimulated = 0;
let totalNpcsAudited = 0;
let mixedCultureErrors = 0;
let familySurnameMismatches = 0;
let cjkCharactersFound = 0;
let duplicateNpcIdsFound = 0;
let preAge12BlessingUnlockCount = 0;
let age12BoundaryPassCount = 0;

// 1. Mass Naming & Pre-Age-12 Audit across 200 Isekai seeds + 200 Hunter seeds (400 worlds, >12,000 NPCs)
for (let i = 0; i < 200; i++) {
  for (const worldType of ['isekai', 'hunter'] as const) {
    const seed = (worldType === 'isekai' ? 500000 : 700000) + i;
    const engine = new GameEngine();
    const state = engine.createNewLifeState(worldType, seed);
    totalWorldsSimulated += 1;

    // Verify player at birth (0 months) has 0 pre-12 unlocked blessings/powers
    if (
      state.character.ageMonths < 144 &&
      (state.character.awakened ||
        state.character.blessingId ||
        state.character.awakeningAbilityId ||
        state.character.powerDefinitionId)
    ) {
      preAge12BlessingUnlockCount += 1;
    }

    // Validate player name
    if (CulturalNamingEngine.containsCjkCharacters(state.character.name)) {
      cjkCharactersFound += 1;
    }
    const pVal = CulturalNamingEngine.validateNameCulturalConsistency(state.character);
    if (!pVal.valid) {
      mixedCultureErrors += 1;
    }

    // Check duplicate NPC IDs in world
    const seenIds = new Set<string>();
    for (const npc of state.npcs) {
      totalNpcsAudited += 1;
      if (seenIds.has(npc.id)) {
        duplicateNpcIdsFound += 1;
      }
      seenIds.add(npc.id);

      if (CulturalNamingEngine.containsCjkCharacters(npc.name)) {
        cjkCharactersFound += 1;
      }

      const nVal = CulturalNamingEngine.validateNameCulturalConsistency(npc);
      if (!nVal.valid) {
        mixedCultureErrors += 1;
      }

      // Check pre-Age-12 NPC awakening or supernatural skill leak (common non-supernatural skills p87_c_* are normal life skills)
      const hasSupernaturalSkill = (npc.learnedSkillIds || []).some(
        (sid) => !sid.startsWith('p87_c_')
      );
      if (
        npc.ageMonths < 144 &&
        (npc.awakened || npc.powerDefinitionId || npc.blessingId || hasSupernaturalSkill)
      ) {
        preAge12BlessingUnlockCount += 1;
      }
    }

    // Check family surname consistency between player, parents, and siblings
    const playerSurname = state.character.familyName || '';
    if (playerSurname) {
      const parents = state.npcs.filter((n) => n.role === 'parent');
      if (parents.length > 0 && !parents.some((p) => p.familyName === playerSurname)) {
        familySurnameMismatches += 1;
      }
      const siblings = state.npcs.filter((n) => n.role === 'sibling');
      for (const sib of siblings) {
        if (sib.familyName !== playerSurname) {
          familySurnameMismatches += 1;
        }
      }
    }
  }
}

// 2. Boundary Simulation Verification across months 142, 143, 144, 145, 155, 156
const boundarySeeds = [810001, 810002, 810003, 810004, 810005, 810006, 810007, 810008];
for (const bSeed of boundarySeeds) {
  const worldType = bSeed % 2 === 0 ? 'isekai' : 'hunter';
  const engine = createEngine(worldType, bSeed);

  while (engine.getState().character.ageMonths < 156 && engine.getState().character.alive) {
    const st = engine.getState();
    const m = st.character.ageMonths;

    if (m === 142 || m === 143) {
      if (
        st.character.awakened ||
        st.character.blessingId ||
        st.character.awakeningAbilityId ||
        st.character.powerDefinitionId
      ) {
        preAge12BlessingUnlockCount += 1;
      }
    }
    if (m === 143) {
      const hasAntic = st.lifeLog.some(
        (l) =>
          l.detail?.includes('พิธีรับพรที่จะมาถึงในปีหน้า') ||
          l.detail?.includes('การตรวจประเมินสมรรถภาพและคลื่นพลังงานในปีหน้า')
      );
      assert(hasAntic, `Seed ${bSeed} missing 143m anticipation log`);
    }
    if (m === 144) {
      const expectedEv =
        worldType === 'isekai' ? 'isekai_milestone_age12' : 'hunter_milestone_age12';
      assert(
        st.pendingEvent?.eventId === expectedEv,
        `Seed ${bSeed} (${worldType}) expected ${expectedEv} at 144m, got ${st.pendingEvent?.eventId}`
      );
      assert(
        Boolean(
          st.character.blessingMilestoneState?.talentDomain &&
            st.character.blessingMilestoneState?.talentGrade
        ),
        `Seed ${bSeed} missing talent discovery at 144m`
      );
      age12BoundaryPassCount += 1;
    }

    st.character.stats.hp = Math.max(90, st.character.stats.hp);
    resolvePendingEventIfAny(engine);
    const adv = engine.advanceOneMonth();
    assert(adv.advanced, `Boundary seed ${bSeed} failed to advance at month ${m}`);

    const afterSt = engine.getState();
    if (
      afterSt.character.ageMonths === 145 ||
      afterSt.character.ageMonths === 155 ||
      afterSt.character.ageMonths === 156
    ) {
      assert(
        afterSt.character.blessingMilestoneState?.status === 'RESOLVED' ||
          afterSt.character.blessingMilestoneState?.status === 'BLESSING_RESOLVED',
        `Seed ${bSeed} milestone must remain resolved at month ${afterSt.character.ageMonths}`
      );
    }
  }
}

assert(totalWorldsSimulated === 400, `Expected 400 worlds simulated, got ${totalWorldsSimulated}`);
assert(totalNpcsAudited >= 10000, `Expected >= 10,000 NPCs audited, got ${totalNpcsAudited}`);
assert(mixedCultureErrors === 0, `Expected 0 mixed-culture errors, got ${mixedCultureErrors}`);
assert(
  familySurnameMismatches === 0,
  `Expected 0 family surname mismatches, got ${familySurnameMismatches}`
);
assert(cjkCharactersFound === 0, `Expected 0 CJK characters, got ${cjkCharactersFound}`);
assert(duplicateNpcIdsFound === 0, `Expected 0 duplicate NPC IDs, got ${duplicateNpcIdsFound}`);
assert(
  preAge12BlessingUnlockCount === 0,
  `Expected 0 pre-Age-12 blessing unlocks, got ${preAge12BlessingUnlockCount}`
);
assert(
  age12BoundaryPassCount === boundarySeeds.length,
  `Expected ${boundarySeeds.length} boundary seeds to pass 144m check, got ${age12BoundaryPassCount}`
);

console.log(`✅ Mass Simulation Worlds Verified: ${totalWorldsSimulated} (200 Isekai + 200 Hunter)`);
console.log(`✅ Total NPCs Audited: ${totalNpcsAudited.toLocaleString()}`);
console.log(`✅ Mixed-Culture Naming Errors: ${mixedCultureErrors}`);
console.log(`✅ Family Surname Mismatches: ${familySurnameMismatches}`);
console.log(`✅ CJK Characters Leaked: ${cjkCharactersFound}`);
console.log(`✅ Duplicate NPC IDs: ${duplicateNpcIdsFound}`);
console.log(`✅ Pre-Age-12 Blessing/Power Unlocks: ${preAge12BlessingUnlockCount}`);
console.log(
  `✅ Age 12 Boundary Verification (142, 143, 144, 145, 155, 156 months): ${age12BoundaryPassCount}/${boundarySeeds.length} PASSED`
);

const failed = results.filter((r) => !r.passed);
console.log('\n========================================================================');
console.log(`TOTAL REQUIRED TESTS: ${results.length}/30 PASSED (${failed.length} FAILED)`);
console.log('========================================================================');

if (failed.length > 0) {
  process.exit(1);
}
