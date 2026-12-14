/**
 * PHASE 9.7B — AUTOMATED VERIFICATION SUITE
 * Dynasty System & Extended Family Tree
 *
 * Run with: npx tsx src/tests/phase97BDynastyTests.ts
 */

import { GameEngine } from '../engine/GameEngine';
import { Phase88SaveAndSettingsEngine } from '../engine/Phase88SaveAndSettingsEngine';
import { Phase97GenerationalEngine } from '../engine/Phase97GenerationalEngine';
import {
  DYNASTY_TRADITIONS_CATALOG,
  MAX_ACTIVE_DYNASTY_TRADITIONS,
  Phase97BDynastyEngine,
} from '../engine/Phase97BDynastyEngine';
import { SKILLS_DATA } from '../data/skills';
import { DynastyMemberNode, GameState, NPCEntity } from '../types/game';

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

const REAL_SKILL = SKILLS_DATA.find((s) => s.world === 'common') || SKILLS_DATA[0];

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
  customName: string,
  gender: 'male' | 'female' = 'male'
): GameEngine {
  const engine = new GameEngine();
  const state = engine.createNewLifeState(world, seed, customName, gender);
  engine.loadState(state);
  if (world === 'isekai' && engine.getState().isekaiPrologueActive) {
    engine.completeIsekaiPrologue();
  }
  return engine;
}

function simulateMonths(engine: GameEngine, months: number): void {
  for (let i = 0; i < months; i++) {
    const st = engine.getState();
    if (!st.character.alive || st.status === 'DEAD') break;
    if (st.generationIntroBanner && !st.generationIntroBanner.dismissed) {
      engine.dismissGenerationIntroBanner();
    }
    if (st.pendingEvent) {
      const choice =
        st.pendingEvent.choices.find((c) => c.isAvailable !== false) ||
        st.pendingEvent.choices[0];
      if (choice) engine.selectEventChoice(choice.choice.id);
      engine.continueAfterChoiceOutcome();
    }
    if (st.lastOutcomeBanner) {
      engine.continueAfterChoiceOutcome();
    }
    engine.advanceOneMonth();
    const after = engine.getState();
    if (after.pendingEvent) {
      const choice =
        after.pendingEvent.choices.find((c) => c.isAvailable !== false) ||
        after.pendingEvent.choices[0];
      if (choice) engine.selectEventChoice(choice.choice.id);
      engine.continueAfterChoiceOutcome();
    }
    if (after.lastOutcomeBanner) {
      engine.continueAfterChoiceOutcome();
    }
  }
}

function addDescendantNpc(
  state: GameState,
  overrides: Partial<NPCEntity> & {
    id: string;
    name: string;
    ageMonths: number;
    parentIds: string[];
  }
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
    affection: overrides.affection ?? 80,
    trust: overrides.trust ?? 80,
    respect: overrides.respect ?? 75,
    stats: overrides.stats ?? {
      power: 38,
      int: 46,
      vit: 38,
      wealth: 50,
      fame: 30,
      health: 92,
      sense: 40,
    },
    traits: overrides.traits ?? ['ฉลาด', 'มุ่งมั่น'],
    careerId: overrides.careerId ?? 'isekai_mage',
    careerName: overrides.careerName ?? 'นักวิจัยมานา',
    rank: overrides.rank ?? 'C',
    factionId: overrides.factionId ?? 'faction_neutral',
    factionName:
      overrides.factionName ??
      (state.character.world === 'isekai' ? 'ราชอาณาจักรเอลโดรา' : 'สมาคมฮันเตอร์'),
    goals: overrides.goals ?? 'สานต่อตระกูล',
    memory: overrides.memory ?? [],
    alive: overrides.alive ?? true,
    location: overrides.location ?? state.world.primaryCityName,
    inParty: false,
    awakened: overrides.awakened ?? true,
    parentIds: overrides.parentIds,
    spouseId: overrides.spouseId,
    childrenIds: overrides.childrenIds ?? [],
    monthlyIncome: overrides.monthlyIncome ?? 2400,
    learnedSkillIds: overrides.learnedSkillIds ?? [REAL_SKILL.id],
    skillMasteryMap: overrides.skillMasteryMap ?? { [REAL_SKILL.id]: 55 },
    skills: overrides.skills ?? [{ id: REAL_SKILL.id, name: REAL_SKILL.name, level: 3 }],
    hiddenPotential: overrides.hiddenPotential ?? 70,
    mana: overrides.mana ?? 45,
  };
  state.npcs.push(npc);
  return npc;
}

// ============================================================================
// B01: Backward-compatible migration & ZERO retroactive fake relatives
// ============================================================================
runTest('B01', 'Dynasty initialization & 9.7A migration creates ZERO fake retroactive relatives', () => {
  const engine = createEngine('isekai', 2001, 'เรย์มอนด์ วาลอริส', 'male');
  const state = engine.getState();

  // Simulate an older 9.7A save that has no Phase 9.7B fields yet
  if (state.dynastyOverview) {
    delete state.dynastyOverview.membersById;
    delete state.dynastyOverview.playedGenerations;
    delete state.dynastyOverview.branches;
    delete state.dynastyOverview.reputation;
    delete state.dynastyOverview.traditions;
    delete state.dynastyOverview.goals;
    delete state.dynastyOverview.historicalAchievements;
    delete state.dynastyOverview.treeValidation;
    delete state.dynastyOverview.phase97BInitialized;
  }

  const migrated = GameEngine.migrateSaveData(state);
  engine.loadState(migrated);
  const view = engine.getDynastyFamilyTreeView();

  const knownRealIds = new Set<string>([
    migrated.character.characterId!,
    ...migrated.npcs.map((n) => n.id),
  ]);

  assert(view.dynastyId === migrated.dynastyId, 'Dynasty ID must match state.dynastyId');
  assert(view.founder?.characterId === migrated.character.characterId, 'Founder must be current Gen-1 character');
  assert(view.validation.isValid && !view.validation.hasCycle, 'Initial family tree must be valid and acyclic');
  assert(view.playedGenerations.length === 1, 'Gen-1 must have exactly 1 played generation record');
  assert(view.playedGenerations[0].kinshipDepthFromFounder === 0, 'Founder kinship depth must be 0');

  // Verify every single node in membersById corresponds to a REAL character/NPC — zero invented ancestors
  const allMembers = Object.values(migrated.dynastyOverview?.membersById || {});
  assert(allMembers.length >= 1, 'Dynasty must contain at least the founder');
  for (const m of allMembers) {
    assert(
      knownRealIds.has(m.characterId),
      `Fabricated relative detected in Dynasty Registry: ${m.characterId} (${m.name})`
    );
  }
});

// ============================================================================
// B02: Played Generations vs Real Kinship Separation (Grandfather -> Grandchild skip)
// ============================================================================
runTest('B02', 'Played Generations strictly separated from Real Kinship Depth (Grandfather -> Grandchild)', () => {
  const engine = createEngine('isekai', 2002, 'ลูเซียน ออเรเลีย', 'male');
  const state = engine.getState();

  // Advance clock to age 76 (912 months)
  state.tick = 912;
  state.worldMonth = 912;
  state.world.worldMonth = 912;
  state.character.birthWorldMonth = 0;
  state.character.ageMonths = 912;
  const founderId = state.character.characterId!;

  // Deceased son (kinship depth 1) + Living granddaughter (kinship depth 2)
  const deceasedSon = addDescendantNpc(state, {
    id: 'npc_son_deceased',
    name: 'เอ็ดเวิร์ด ออเรเลีย',
    gender: 'male',
    ageMonths: 560,
    alive: false,
    deathTick: 880,
    role: 'child',
    parentIds: [founderId],
    childrenIds: ['npc_granddaughter_live'],
  });
  const granddaughter = addDescendantNpc(state, {
    id: 'npc_granddaughter_live',
    name: 'คลาร่า ออเรเลีย',
    gender: 'female',
    ageMonths: 288, // 24 years old
    alive: true,
    role: 'child',
    parentIds: [deceasedSon.id],
    childrenIds: [],
  });
  state.childrenIds = [deceasedSon.id];
  state.familyRelationships = [
    ...(state.familyRelationships || []),
    {
      npcId: deceasedSon.id,
      npcName: deceasedSon.name,
      relation: 'child',
      isDependent: false,
      alive: false,
    },
  ];

  // Founder dies -> Resolve death -> Transfer directly to granddaughter
  state.character.alive = false;
  state.character.deathTick = state.tick;
  state.character.deathCause = 'สิ้นอายุขัยตามวัยชรา';
  Phase97GenerationalEngine.resolveDeathOnce(state);

  const transfer = engine.transferToSuccessor(granddaughter.id);
  assert(transfer.success, `Transfer to granddaughter failed: ${transfer.error}`);

  const view = engine.getDynastyFamilyTreeView();
  assert(view.playedGenerations.length === 2, `Expected 2 played generations, got ${view.playedGenerations.length}`);

  const gen2Played = view.playedGenerations[1];
  assert(gen2Played.playedGenerationNumber === 2, 'Played generation number must be 2');
  assert(gen2Played.characterId === granddaughter.id, 'Gen 2 played characterId must match granddaughter');
  assert(
    gen2Played.kinshipDepthFromFounder === 2,
    `Real kinship depth must be 2 (grandchild), got ${gen2Played.kinshipDepthFromFounder}`
  );
  assert(
    gen2Played.skippedKinshipGenerations === 1,
    `Expected skippedKinshipGenerations = 1, got ${gen2Played.skippedKinshipGenerations}`
  );
  assert(
    gen2Played.actualKinshipRelationToPrevious.includes('หลาน'),
    `Relation to previous must reflect grandchild (หลาน), got "${gen2Played.actualKinshipRelationToPrevious}"`
  );

  // Verify granddaughter node in membersById is NEVER misclassified as direct child
  const gdNode = engine.getState().dynastyOverview?.membersById?.[granddaughter.id];
  assert(gdNode !== undefined, 'Granddaughter must exist in dynasty membersById');
  assert(gdNode!.kinshipDepthFromFounder === 2, 'Granddaughter node kinship depth must be 2');
  assert(gdNode!.playedGenerationNumber === 2, 'Granddaughter node played generation must be 2');
  assert(
    !gdNode!.parentIds.includes(founderId),
    'Granddaughter must NOT be rewritten as direct child of grandfather'
  );
  assert(
    gdNode!.parentIds.includes(deceasedSon.id),
    'Granddaughter must preserve real parentId (deceased son)'
  );

  // Cross-generation achievement must unlock honestly
  assert(
    view.historicalAchievements.some((a) => a.achievementId === 'ach_cross_generation_heir'),
    'Cross-generation inheritance achievement must unlock when skipping from Gen 1 to grandchild'
  );
});

// ============================================================================
// B03: 3-Generation Lineage, Ancestors/Descendants Graph & Stable Character IDs
// ============================================================================
runTest('B03', '3-Generation Lineage preserves stable Character IDs & exact Ancestor/Descendant queries', () => {
  const engine = createEngine('hunter', 2003, 'ธนกร อัศวเมฆ', 'male');
  const state = engine.getState();

  // Fast-forward world to age 50 (600 months)
  state.tick = 600;
  state.worldMonth = 600;
  state.world.worldMonth = 600;
  state.world.firstGateOpened = true;
  state.character.birthWorldMonth = 0;
  state.character.ageMonths = 600;
  const gen1Id = state.character.characterId!;

  // Gen 2 child (age 28) & Gen 3 grandchild (age 4)
  const gen2Child = addDescendantNpc(state, {
    id: 'npc_gen2_daughter',
    name: 'นลินี อัศวเมฆ',
    gender: 'female',
    ageMonths: 336,
    role: 'child',
    parentIds: [gen1Id],
    childrenIds: ['npc_gen3_grandson'],
  });
  const gen3Grandson = addDescendantNpc(state, {
    id: 'npc_gen3_grandson',
    name: 'ภาคิน อัศวเมฆ',
    gender: 'male',
    ageMonths: 48,
    role: 'child',
    parentIds: [gen2Child.id],
    childrenIds: [],
  });
  state.childrenIds = [gen2Child.id];

  // Transfer 1: Gen 1 -> Gen 2
  state.character.alive = false;
  state.character.deathTick = state.tick;
  Phase97GenerationalEngine.resolveDeathOnce(state);
  const t1 = engine.transferToSuccessor(gen2Child.id);
  assert(t1.success, `Gen1->Gen2 transfer failed: ${t1.error}`);

  // Advance Gen 2 to age 55 (worldMonth + 324 months)
  const st2 = engine.getState();
  st2.tick += 324;
  st2.worldMonth = st2.tick;
  st2.world.worldMonth = st2.tick;
  st2.character.ageMonths = st2.tick - (st2.character.birthWorldMonth ?? 0);
  const g3Npc = st2.npcs.find((n) => n.id === gen3Grandson.id)!;
  g3Npc.ageMonths = st2.tick - (g3Npc.birthWorldMonth ?? 0);

  // Transfer 2: Gen 2 -> Gen 3
  st2.character.alive = false;
  st2.character.deathTick = st2.tick;
  Phase97GenerationalEngine.resolveDeathOnce(st2);
  const t2 = engine.transferToSuccessor(gen3Grandson.id);
  assert(t2.success, `Gen2->Gen3 transfer failed: ${t2.error}`);

  const view = engine.getDynastyFamilyTreeView();
  const members = engine.getState().dynastyOverview?.membersById || {};

  assert(view.playedGenerations.length === 3, 'Must record all 3 played generations');
  assert(members[gen1Id]?.playedGenerationNumber === 1, 'Gen 1 stable ID preserved');
  assert(members[gen2Child.id]?.playedGenerationNumber === 2, 'Gen 2 stable ID preserved');
  assert(members[gen3Grandson.id]?.playedGenerationNumber === 3, 'Gen 3 stable ID preserved');

  // Graph queries: ancestors of Gen 3 must include Gen 2 and Gen 1
  const ancestorIds = view.ancestorsOfCurrent.map((a) => a.characterId);
  assert(ancestorIds.includes(gen2Child.id), 'Ancestors of Gen 3 must include Gen 2');
  assert(ancestorIds.includes(gen1Id), 'Ancestors of Gen 3 must include Gen 1 founder');

  // Descendants of Founder must include both Gen 2 and Gen 3
  const founderDescendants = Phase97BDynastyEngine.getDescendants(members, gen1Id).map(
    (d) => d.characterId
  );
  assert(founderDescendants.includes(gen2Child.id), 'Founder descendants must include Gen 2');
  assert(founderDescendants.includes(gen3Grandson.id), 'Founder descendants must include Gen 3');

  // Multi-gen goal & achievement completion
  const threeGenGoal = view.goals.find((g) => g.goalId === 'goal_three_generations');
  assert(threeGenGoal?.completed === true, 'Three-generation Dynasty Goal must complete at Gen 3');
  assert(
    view.historicalAchievements.some((a) => a.achievementId === 'ach_three_generations'),
    'Three-generation Historical Achievement must unlock at Gen 3'
  );
});

// ============================================================================
// B04: Non-Circular Family Tree Validator & Sanitizer
// ============================================================================
runTest('B04', 'Non-circular family tree validator rejects self-links & ancestry cycles', () => {
  const members: Record<string, DynastyMemberNode> = {
    a: {
      characterId: 'a',
      name: 'บรรพบุรุษ A',
      gender: 'male',
      race: 'มนุษย์',
      birthWorldMonth: 0,
      alive: false,
      deathWorldMonth: 700,
      isAdopted: false,
      parentIds: [],
      spouseIds: [],
      childrenIds: ['b'],
      siblingIds: [],
      branchId: 'branch_main',
      branchName: 'สายหลัก',
      kinshipDepthFromFounder: 0,
      kinshipRelationToFounderThai: 'ผู้ก่อตั้ง',
      wasPlayed: true,
      playedGenerationNumber: 1,
      isCurrentPlayer: false,
      careerName: 'อัศวิน',
      highestRank: 'A',
      powerSummary: 'พลังดาบ',
    },
    b: {
      characterId: 'b',
      name: 'บุตร B',
      gender: 'female',
      race: 'มนุษย์',
      birthWorldMonth: 300,
      alive: true,
      isAdopted: false,
      parentIds: ['a'],
      spouseIds: [],
      childrenIds: ['c'],
      siblingIds: [],
      branchId: 'branch_main',
      branchName: 'สายหลัก',
      kinshipDepthFromFounder: 1,
      kinshipRelationToFounderThai: 'ลูกสาว',
      wasPlayed: false,
      isCurrentPlayer: false,
      careerName: 'จอมเวท',
      highestRank: 'B',
      powerSummary: 'เวทแสง',
    },
    c: {
      characterId: 'c',
      name: 'หลาน C',
      gender: 'male',
      race: 'มนุษย์',
      birthWorldMonth: 600,
      alive: true,
      isAdopted: false,
      parentIds: ['b'],
      spouseIds: [],
      childrenIds: [],
      siblingIds: [],
      branchId: 'branch_main',
      branchName: 'สายหลัก',
      kinshipDepthFromFounder: 2,
      kinshipRelationToFounderThai: 'หลานชาย',
      wasPlayed: false,
      isCurrentPlayer: true,
      careerName: 'นักปราชญ์',
      highestRank: 'C',
      powerSummary: 'เวทน้ำ',
    },
  };

  // Valid clean graph
  const cleanReport = Phase97BDynastyEngine.validateFamilyTree(members, 900);
  assert(cleanReport.isValid && !cleanReport.hasCycle, 'Clean 3-node lineage must pass validation');

  // Reject self-parenting
  assert(
    !Phase97BDynastyEngine.canAddParentChildEdge(members, 'a', 'a').allowed,
    'Self-parent edge must be rejected'
  );
  // Reject circular edge: grandchild C -> parent of founder A
  assert(
    !Phase97BDynastyEngine.canAddParentChildEdge(members, 'c', 'a').allowed,
    'Circular edge (grandchild as parent of founder) must be rejected'
  );
  assert(
    !Phase97BDynastyEngine.safelyLinkParentChild(members, 'c', 'a'),
    'safelyLinkParentChild must refuse circular edge'
  );

  // Inject cycle directly and verify validator catches it
  members.c.childrenIds.push('a');
  members.a.parentIds.push('c');
  const cycleReport = Phase97BDynastyEngine.validateFamilyTree(members, 900);
  assert(cycleReport.hasCycle === true, 'Validator MUST detect injected cycle');
  assert(cycleReport.isValid === false, 'Cyclic family tree MUST be marked invalid');
  assert(cycleReport.cyclePaths.length >= 1, 'Validator must report at least 1 cycle path');

  // Verify live syncDynastyRegistry never allows an NPC circular link to corrupt the dynasty tree
  const engine = createEngine('isekai', 2004, 'ซีออน ดราโกเนีย', 'male');
  const st = engine.getState();
  st.tick = 400;
  st.worldMonth = 400;
  const fId = st.character.characterId!;
  const badChild = addDescendantNpc(st, {
    id: 'npc_bad_cycle',
    name: 'ลูกสาวทดสอบวงจร',
    ageMonths: 120,
    parentIds: [fId],
    childrenIds: [fId], // Corrupted circular child -> founder link!
  });
  st.childrenIds = [badChild.id];

  const integrity = engine.validateDynastyIntegrity();
  assert(!integrity.hasCycle, 'syncDynastyRegistry must block corrupted circular NPC edges');
  assert(integrity.isValid, 'Sanitized dynasty tree must remain strictly acyclic and valid');
});

// ============================================================================
// B05: Family Branches (Main Line + Real Cadet Branch)
// ============================================================================
runTest('B05', 'Family Branches cleanly distinguish Main Line from Cadet Branches', () => {
  const engine = createEngine('isekai', 2005, 'คาร์ลอส เกรย์มอร์', 'male');
  const state = engine.getState();
  state.tick = 720;
  state.worldMonth = 720;
  state.world.worldMonth = 720;
  state.character.ageMonths = 720;
  const founderId = state.character.characterId!;

  // Child A -> becomes Gen 2 (Main Line)
  const childA = addDescendantNpc(state, {
    id: 'npc_main_heir',
    name: 'เอริค เกรย์มอร์',
    gender: 'male',
    ageMonths: 420,
    role: 'child',
    parentIds: [founderId],
    childrenIds: [],
  });
  // Child B -> stays non-played and founds a Cadet Branch with 2 children
  const childB = addDescendantNpc(state, {
    id: 'npc_cadet_founder',
    name: 'มิเรลลา เกรย์มอร์',
    gender: 'female',
    ageMonths: 396,
    role: 'child',
    parentIds: [founderId],
    childrenIds: ['npc_cadet_child_1', 'npc_cadet_child_2'],
  });
  addDescendantNpc(state, {
    id: 'npc_cadet_child_1',
    name: 'ลีออน เกรย์มอร์',
    gender: 'male',
    ageMonths: 144,
    role: 'child',
    parentIds: [childB.id],
    childrenIds: [],
  });
  addDescendantNpc(state, {
    id: 'npc_cadet_child_2',
    name: 'โซเฟีย เกรย์มอร์',
    gender: 'female',
    ageMonths: 108,
    role: 'child',
    parentIds: [childB.id],
    childrenIds: [],
  });
  state.childrenIds = [childA.id, childB.id];

  // Transfer to Child A (Main Line Gen 2)
  state.character.alive = false;
  state.character.deathTick = state.tick;
  Phase97GenerationalEngine.resolveDeathOnce(state);
  const transfer = engine.transferToSuccessor(childA.id);
  assert(transfer.success, `Transfer to Main Line heir failed: ${transfer.error}`);

  const view = engine.getDynastyFamilyTreeView();
  assert(view.branches.length >= 2, `Expected Main + Cadet branch (>=2), got ${view.branches.length}`);

  const mainBranch = view.branches.find((b) => b.isMainBranch);
  const cadetBranch = view.branches.find((b) => !b.isMainBranch && b.branchFounderId === childB.id);
  assert(mainBranch !== undefined, 'Main branch must exist');
  assert(cadetBranch !== undefined, 'Cadet branch founded by non-played sibling with children must exist');
  assert(cadetBranch!.memberIds.includes(childB.id), 'Cadet branch must include its founder');
  assert(cadetBranch!.memberIds.includes('npc_cadet_child_1'), 'Cadet branch must include cadet child 1');
  assert(cadetBranch!.memberIds.includes('npc_cadet_child_2'), 'Cadet branch must include cadet child 2');
  assert(
    view.historicalAchievements.some((a) => a.achievementId === 'ach_cadet_branch'),
    'Cadet branch achievement must unlock when a real cadet branch forms'
  );
});

// ============================================================================
// B06: Rename Dynasty & Adopt Family Traditions + Monthly Passive Effect
// ============================================================================
runTest('B06', 'Rename Dynasty & Adopt Family Traditions enforces rules and applies monthly effects', () => {
  const engine = createEngine('isekai', 2006, 'อาร์เดน ซิลเวอร์เบลด', 'male');
  const state = engine.getState();

  // Reject invalid short name
  const badRename = engine.renameDynasty('ก');
  assert(!badRename.success, '1-character dynasty name must be rejected');

  // Accept valid name
  const goodRename = engine.renameDynasty('ราชสกุลดาราจักร');
  assert(goodRename.success, `Valid rename failed: ${goodRename.message}`);
  assert(
    engine.getDynastyFamilyTreeView().dynastyName === 'ราชสกุลดาราจักร',
    'Dynasty name must update immediately'
  );

  // Give character enough money to test tradition adoption rules
  state.character.stats.money = 12000;
  Phase97BDynastyEngine.syncDynastyRegistry(state);

  // Hunter-only tradition must be rejected in Isekai world
  const hunterOnly = DYNASTY_TRADITIONS_CATALOG.find((t) => t.worldScope === 'hunter')!;
  const wrongWorldRes = engine.adoptDynastyTradition(hunterOnly.traditionId);
  assert(!wrongWorldRes.success, 'Hunter-only tradition must be blocked in Isekai world');

  // Adopt valid family bond tradition (minRep 10, minGen 1, cost 1500)
  const moneyBefore = state.character.stats.money;
  const adopt1 = engine.adoptDynastyTradition('trad_family_unity');
  assert(adopt1.success, `Adopting valid tradition failed: ${adopt1.message}`);
  assert(
    state.character.stats.money === moneyBefore - 1500,
    'Adoption cost must be deducted accurately'
  );

  // Reject duplicate adoption
  const dupAdopt = engine.adoptDynastyTradition('trad_family_unity');
  assert(!dupAdopt.success, 'Duplicate tradition adoption must be rejected');

  // Verify achievement unlocked
  const viewAfterAdopt = engine.getDynastyFamilyTreeView();
  assert(viewAfterAdopt.traditions.length === 1, 'Active traditions count must be 1');
  assert(
    viewAfterAdopt.historicalAchievements.some((a) => a.achievementId === 'ach_first_tradition'),
    'First tradition achievement must unlock'
  );

  // Test max-3 cap cleanly
  state.character.stats.money = 80000;
  state.character.rank = 'A';
  state.character.stats.fame = 85;
  Phase97BDynastyEngine.syncDynastyRegistry(state);

  const adopt2 = engine.adoptDynastyTradition('trad_scholarly_archive');
  const adopt3 = engine.adoptDynastyTradition('trad_isekai_arcane_lineage');
  assert(adopt2.success && adopt3.success, 'Should be able to adopt up to 3 eligible traditions');

  const adopt4 = engine.adoptDynastyTradition('trad_martial_discipline');
  assert(!adopt4.success, `Must enforce max ${MAX_ACTIVE_DYNASTY_TRADITIONS} active traditions`);

  // Run 12 simulated months to ensure applyMonthlyDynastyTick executes cleanly without NaN or errors
  simulateMonths(engine, 12);
  const stAfter = engine.getState();
  assert(!Number.isNaN(stAfter.character.stats.int), 'Stats must remain finite after monthly tradition ticks');
  assert(!Number.isNaN(stAfter.character.stats.mana), 'Mana must remain finite after monthly tradition ticks');
  assert(
    (stAfter.dynastyOverview?.lastSyncedWorldMonth ?? -1) === stAfter.tick,
    'Dynasty registry must stay synced with latest worldMonth'
  );
});

// ============================================================================
// B07: Family Reputation, Dynasty Goals & Historical Achievements Honesty
// ============================================================================
runTest('B07', 'Family Reputation, Dynasty Goals & Historical Achievements reflect real accomplishments only', () => {
  const engine = createEngine('hunter', 2007, 'กิตติพัฒน์ วีรกุล', 'male');
  const state = engine.getState();

  const initialView = engine.getDynastyFamilyTreeView();
  assert(
    !initialView.historicalAchievements.some((a) => a.achievementId === 'ach_rank_s_dynasty'),
    'Rank S achievement must NOT unlock before actually reaching Rank S'
  );
  assert(
    !initialView.goals.find((g) => g.goalId === 'goal_high_rank_champion')?.completed,
    'High rank goal must NOT be completed at start'
  );

  const initialScore = initialView.reputation.overallScore;

  // Earn real Rank S, high wealth, and fame
  state.character.rank = 'S';
  state.highestRankAchieved = 'S';
  state.character.stats.money = 280000;
  if (state.personalFinances) {
    state.personalFinances.cash = 280000;
    state.personalFinances.netWorth = 280000;
  }
  state.character.stats.fame = 90;
  Phase97BDynastyEngine.syncDynastyRegistry(state);

  const upgradedView = engine.getDynastyFamilyTreeView();
  assert(
    upgradedView.reputation.overallScore > initialScore,
    `Reputation score should increase after major achievements (${initialScore} -> ${upgradedView.reputation.overallScore})`
  );
  assert(
    upgradedView.goals.find((g) => g.goalId === 'goal_high_rank_champion')?.completed === true,
    'High rank goal must complete when reaching Rank S'
  );
  assert(
    upgradedView.goals.find((g) => g.goalId === 'goal_dynasty_wealth_250k')?.completed === true,
    'Wealth goal must complete when net worth >= 250,000'
  );
  assert(
    upgradedView.historicalAchievements.some((a) => a.achievementId === 'ach_rank_s_dynasty'),
    'Rank S historical achievement must unlock once Rank S is truly achieved'
  );
});

// ============================================================================
// B08: Persistence Across Atomic Slot Commit & Reload (Isekai + Hunter)
// ============================================================================
runTest('B08', 'Phase 9.7B Dynasty data persists cleanly across atomic slot save & reload', () => {
  // Create Gen 1 directly in Slot 1 via Phase88SaveAndSettingsEngine
  const created = Phase88SaveAndSettingsEngine.createNewLifeInSlot(
    1,
    'isekai',
    2008,
    'เอลาร่า เวอร์เดนต์',
    'female'
  );
  assert(
    created.success && created.record?.gameState && created.commitToken,
    `Slot 1 init failed: ${created.error}`
  );
  const engine = new GameEngine(created.record!.gameState!);
  if (engine.getState().isekaiPrologueActive) {
    engine.completeIsekaiPrologue();
  }
  const state = engine.getState();
  const gen1Token = created.commitToken!;

  // Rename dynasty & adopt tradition
  state.character.stats.money = 8000;
  assert(engine.renameDynasty('ตระกูลมรกตนิรันดร์').success, 'Rename should succeed');
  assert(engine.adoptDynastyTradition('trad_family_unity').success, 'Tradition adoption should succeed');

  // Create real daughter & transfer to Gen 2
  state.tick = 540;
  state.worldMonth = 540;
  state.world.worldMonth = 540;
  state.character.ageMonths = 540;
  const daughter = addDescendantNpc(state, {
    id: 'npc_persist_daughter',
    name: 'ไลร่า เวอร์เดนต์',
    gender: 'female',
    ageMonths: 240,
    role: 'child',
    parentIds: [state.character.characterId!],
    childrenIds: [],
  });
  state.childrenIds = [daughter.id];

  state.character.alive = false;
  state.character.deathTick = state.tick;
  Phase97GenerationalEngine.resolveDeathOnce(state);
  const preTransferSnapshot = structuredClone(state);

  const transfer = engine.transferToSuccessor(daughter.id);
  assert(transfer.success, `Transfer failed: ${transfer.error}`);

  // Commit atomically to Slot 1 and reload from storage
  const commit = Phase88SaveAndSettingsEngine.commitSuccessorTransferToSlot(
    1,
    engine.getState(),
    gen1Token,
    preTransferSnapshot
  );
  assert(commit.success, `Atomic slot commit failed: ${commit.error}`);

  const loaded = Phase88SaveAndSettingsEngine.loadSlot(1);
  assert(loaded.success && loaded.record?.gameState, `Reloading Slot 1 failed: ${loaded.error}`);

  const reloadedEngine = new GameEngine(loaded.record!.gameState!);
  const reloadedView = reloadedEngine.getDynastyFamilyTreeView();

  assert(
    reloadedView.dynastyName === 'ตระกูลมรกตนิรันดร์',
    `Dynasty name failed to persist: got ${reloadedView.dynastyName}`
  );
  assert(
    reloadedView.playedGenerations.length === 2,
    `Played generations failed to persist: got ${reloadedView.playedGenerations.length}`
  );
  assert(
    reloadedView.traditions.some((t) => t.traditionId === 'trad_family_unity'),
    'Adopted family tradition failed to persist across save/reload'
  );
  assert(
    reloadedView.ancestorsOfCurrent.some((a) => a.name === 'เอลาร่า เวอร์เดนต์'),
    'Deceased Gen-1 founder must persist as ancestor after reload'
  );
  assert(
    reloadedView.validation.isValid && !reloadedView.validation.hasCycle,
    'Reloaded family tree must pass acyclicity validation'
  );
});

// ============================================================================
// SUMMARY
// ============================================================================
const passedCount = results.filter((r) => r.passed).length;
const failedCount = results.filter((r) => !r.passed).length;
console.log('\n======================================================');
console.log(`PHASE 9.7B DYNASTY TESTS SUMMARY: ${passedCount}/${results.length} PASSED, ${failedCount} FAILED`);
console.log('======================================================');

if (failedCount > 0) {
  process.exit(1);
}
