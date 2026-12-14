/**
 * PHASE 9.7F — SAVE OPTIMIZATION, MULTI-GENERATION COMPACTION,
 * 500-YEAR PERFORMANCE & FULL REGRESSION QA TEST SUITE
 *
 * Run with: npx tsx src/tests/phase97FSavePerfAndQATests.ts
 */

import { GameEngine } from '../engine/GameEngine';
import { Phase88SaveAndSettingsEngine, MAX_SAVE_IMPORT_BYTES } from '../engine/Phase88SaveAndSettingsEngine';
import { Phase97GenerationalEngine } from '../engine/Phase97GenerationalEngine';
import { Phase97BDynastyEngine } from '../engine/Phase97BDynastyEngine';
import { Phase97FSaveAndPerformanceEngine } from '../engine/Phase97FSaveAndPerformanceEngine';
import { RelationshipEngine } from '../engine/RelationshipEngine';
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

function createFreshEngine(world: WorldType, seed: number, name: string): GameEngine {
  const engine = new GameEngine();
  const st = engine.createNewLifeState(world, seed, name, 'male');
  st.isekaiPrologueActive = false;
  engine.loadState(st);
  return engine;
}

function ensureLivingChildForCurrentPlayer(state: GameState, name: string, ageYears = 24): NPCEntity {
  const playerCharId = state.character.characterId || `char_founder_${state.seed}`;
  const childId = RelationshipEngine.allocateNextNpcId(state, 'npc_f_heir');
  const child: NPCEntity = {
    id: childId,
    name,
    gender: state.generationNumber && state.generationNumber % 2 === 0 ? 'male' : 'female',
    ageMonths: ageYears * 12,
    maxLifespanMonths: 88 * 12,
    role: 'child',
    affection: 88,
    trust: 85,
    stats: {
      power: 35,
      int: 42,
      vit: 38,
      wealth: 1800,
      fame: 22,
      health: 96
    },
    traits: ['ทายาทสายตรง'],
    personalityTraits: ['รอบคอบ', 'ทะเยอทะยาน'],
    careerId: state.character.world === 'isekai' ? 'adventurer' : 'hunter_rookie',
    careerName: state.character.world === 'isekai' ? 'นักผจญภัยรุ่นใหม่' : 'เจ้าหน้าที่สืบสวน',
    careerHistory: [state.character.world === 'isekai' ? 'นักผจญภัยรุ่นใหม่' : 'เจ้าหน้าที่สืบสวน'],
    rank: state.character.world === 'isekai' ? 'D' : state.world.firstGateOpened ? 'D' : 'NONE',
    factionId: state.world.factions[0]?.id,
    factionName: state.world.factions[0]?.name,
    goals: 'สืบทอดเจตนารมณ์ของตระกูล',
    memory: [
      {
        tick: state.tick,
        ageYears: Math.floor(state.character.ageMonths / 12),
        summary: `ถือกำเนิดในสายตระกูลของ ${state.character.name}`,
        tag: 'birth'
      }
    ],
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
    rarity: 'Uncommon',
    hiddenPotential: 76,
    awakened: state.character.world === 'isekai' || Boolean(state.world.firstGateOpened)
  };
  state.npcs.push(child);
  if (state.npcRegistry) {
    state.npcRegistry[child.id] = child;
  }
  if (!state.childrenIds) state.childrenIds = [];
  state.childrenIds.push(child.id);
  Phase97BDynastyEngine.syncDynastyRegistry(state);
  return child;
}

/**
 * Advances N real monthly ticks cleanly, auto-resolving any blocking Choice Popup
 * with its first available choice so multi-century simulation tests run autonomously.
 */
function advanceMonthsAutonomously(engine: GameEngine, months: number): number {
  let advancedCount = 0;
  for (let i = 0; i < months; i++) {
    const st = engine.getState();
    if (!st.character.alive || st.status === 'DEAD') break;
    if (st.pendingEvent) {
      const avail =
        st.pendingEvent.choices.find((c) => c.isAvailable) || st.pendingEvent.choices[0];
      if (avail) {
        engine.selectEventChoice(avail.choice.id);
      } else {
        st.pendingEvent = null;
        st.playbackMode = 'MANUAL';
      }
    }
    const res = engine.advanceOneMonth();
    if (res.advanced) {
      advancedCount += 1;
    } else if (engine.getState().pendingEvent) {
      const ev = engine.getState().pendingEvent!;
      const avail = ev.choices.find((c) => c.isAvailable) || ev.choices[0];
      if (avail) engine.selectEventChoice(avail.choice.id);
    }
  }
  return advancedCount;
}

// ============================================================================
// TEST F01: Lossless npcRegistry Deduplication & Rehydration on Save/Reload
// ============================================================================
runTest(
  'F01',
  'Lossless persistence compaction strips redundant npcRegistry (20%+ byte savings) & rehydrates 100% on load',
  () => {
    Phase88SaveAndSettingsEngine.resetAllGameData();
    const createRes = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 97601, 'อาร์เธอร์ วาลอริส', 'male');
    assert(createRes.success && createRes.record?.gameState && createRes.commitToken, 'Slot 1 creation failed');

    const engine = new GameEngine();
    engine.loadState(createRes.record!.gameState!);
    const st = engine.getState();
    st.isekaiPrologueActive = false;

    // Ensure npcRegistry is populated in runtime memory
    Phase97FSaveAndPerformanceEngine.rehydrateTransientIndices(st);
    const runtimeNpcCount = st.npcs.length;
    assert(
      Object.keys(st.npcRegistry || {}).length === runtimeNpcCount,
      'Runtime npcRegistry should match npcs.length before save'
    );

    const uncompactedBytes = JSON.stringify(st).length;
    const compactedCopy = structuredClone(st);
    const stats = Phase97FSaveAndPerformanceEngine.compactStateForPersistence(compactedCopy, {
      aggressive: false,
      measureExactBytes: true
    });

    assert(stats.npcRegistryStripped, 'npcRegistry must be stripped in persistence snapshot');
    assert(
      stats.estimatedBytesAfter < uncompactedBytes * 0.8,
      `Expected >=20% size reduction from compaction (before=${uncompactedBytes}, after=${stats.estimatedBytesAfter})`
    );

    // Save through Phase88SaveAndSettingsEngine and reload -> npcRegistry MUST be 100% rehydrated!
    const saveRes = Phase88SaveAndSettingsEngine.saveToSlotWithResult(1, st, {
      commitToken: createRes.commitToken
    });
    assert(saveRes.success && saveRes.record?.metadata?.compactionApplied, 'Compacted save must succeed');
    assert(
      typeof saveRes.record!.metadata!.payloadSizeBytes === 'number' &&
        saveRes.record!.metadata!.payloadSizeBytes! > 0,
      'payloadSizeBytes metadata must be recorded'
    );

    const loadRes = Phase88SaveAndSettingsEngine.loadSlot(1);
    assert(loadRes.success && loadRes.record.gameState, 'Reload of compacted save failed');
    const loaded = loadRes.record.gameState!;
    assert(loaded.npcs.length === runtimeNpcCount, 'All NPCs must survive compacted save/reload');
    assert(
      Object.keys(loaded.npcRegistry || {}).length === runtimeNpcCount,
      'npcRegistry must be 100% rehydrated after reload'
    );
  }
);

// ============================================================================
// TEST F02: Deceased NPC Compaction & Protected Ancestor Preservation
// ============================================================================
runTest(
  'F02',
  'Deceased NPC compaction prunes ancient unrelated Tier 2 dead NPCs while strictly preserving ancestors & dynasty links',
  () => {
    const engine = createFreshEngine('isekai', 97602, 'เลออน ซิลเวอร์');
    const st = engine.getState();
    st.tick = 480; // World Year 40
    st.worldMonth = 480;
    st.character.ageMonths = 480;

    // 1. Create a deceased dynasty ancestor with bloated arrays -> MUST be preserved & compacted!
    const ancestorId = 'npc_protected_ancestor_f02';
    const ancestorNpc: NPCEntity = {
      ...st.npcs[0],
      id: ancestorId,
      name: 'บรรพบุรุษ ซิลเวอร์',
      alive: false,
      deathTick: 60, // dead 35 years ago!
      tier: 1,
      role: 'parent',
      relationshipTags: ['Family'],
      actionCooldowns: { TRAIN: 10, WORK: 12 },
      memory: Array.from({ length: 25 }, (_, i) => ({
        tick: i * 2,
        ageYears: i,
        summary: `ความทรงจำ #${i}`,
        tag: 'life'
      })),
      lifeHistory: Array.from({ length: 25 }, (_, i) => `[อายุ ${i} ปี] เหตุการณ์ #${i}`),
      relationshipMemories: Array.from({ length: 20 }, (_, i) => ({
        id: `relmem_f02_${i}`,
        tick: i * 3,
        ageYears: i,
        eventId: `ev_f02_${i}`,
        summary: `ความสัมพันธ์ #${i}`,
        tag: 'helped' as const,
        affectionDelta: 2,
        trustDelta: 2
      }))
    };
    st.npcs.push(ancestorNpc);

    // 2. Create 15 ancient unreferenced Tier 2 dead background NPCs -> MUST be pruned!
    const unrefIds: string[] = [];
    for (let i = 0; i < 15; i++) {
      const id = `npc_ancient_dead_bg_${i}`;
      unrefIds.push(id);
      st.npcs.push({
        ...st.npcs[0],
        id,
        name: `ชาวบ้านเก่า ${i}`,
        alive: false,
        deathTick: 24, // dead 38 years ago
        tier: 2,
        isRival: false,
        knownToPlayer: false,
        role: 'guildmate',
        relationshipTags: [],
        parentIds: [],
        childrenIds: [],
        spouseId: undefined,
        mentorNpcId: undefined,
        discipleNpcIds: []
      });
    }

    const res = Phase97FSaveAndPerformanceEngine.compactDeceasedNpcs(st, {
      pruneAncientUnrelated: true,
      aggressive: false
    });

    assert(
      res.prunedUnrelatedDeadNpcsCount >= 15,
      `Expected >=15 ancient unreferenced Tier 2 dead NPCs pruned, got ${res.prunedUnrelatedDeadNpcsCount}`
    );
    assert(res.compactedDeadNpcsCount >= 1, 'Expected deceased ancestor history to be compacted');

    const preservedAncestor = st.npcs.find((n) => n.id === ancestorId);
    assert(Boolean(preservedAncestor), 'Protected dynasty ancestor MUST NEVER be pruned');
    assert(preservedAncestor!.memory.length <= 8, 'Deceased ancestor memory should compact to <=8');
    assert(preservedAncestor!.lifeHistory!.length <= 10, 'Deceased ancestor lifeHistory should compact to <=10');
    assert(
      Object.keys(preservedAncestor!.actionCooldowns || {}).length === 0,
      'Deceased ancestor actionCooldowns should be cleared'
    );
    for (const id of unrefIds) {
      assert(!st.npcs.some((n) => n.id === id), `Ancient unreferenced Tier 2 NPC ${id} should be pruned`);
    }
  }
);

// ============================================================================
// TEST F03: Full 5-Generation Continuous Isekai Dynasty (Save + Reload + Audit)
// ============================================================================
runTest(
  'F03',
  'Full 5-Generation Isekai Dynasty (Gen 1 -> Gen 5) preserves world history, archives log digests & passes full integrity audit',
  () => {
    Phase88SaveAndSettingsEngine.resetAllGameData();
    const createRes = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 97603, 'กษัตริย์ คาเอล รุ่นที่ 1', 'male');
    assert(createRes.success && createRes.record?.gameState && createRes.commitToken, 'Slot 1 Isekai creation failed');

    const engine = new GameEngine();
    engine.loadState(createRes.record!.gameState!);
    engine.getState().isekaiPrologueActive = false;

    const initialWorldId = engine.getState().worldId!;
    const initialDynastyId = engine.getState().dynastyId!;
    let currentToken = createRes.commitToken!;

    // Play Gen 1 -> Gen 2 -> Gen 3 -> Gen 4 -> Gen 5 (each generation plays 24+ real months then passes torch)
    for (let gen = 1; gen <= 4; gen++) {
      advanceMonthsAutonomously(engine, 24);
      const st = engine.getState();

      // Advance character to mature adult age safely without breaking birthWorldMonth invariant
      const ageDelta = Math.max(0, 35 * 12 - st.character.ageMonths);
      if (ageDelta > 0) {
        st.tick += ageDelta;
        st.worldMonth = st.tick;
        st.character.ageMonths += ageDelta;
      }

      const heir = ensureLivingChildForCurrentPlayer(st, `ทายาทรุ่นที่ ${gen + 1} แห่งคาเอล`, 22);
      const preTransferValidState = structuredClone(st);

      // Resolve death cleanly & transfer atomically
      st.character.deathCause = `สิ้นอายุขัยอย่างสมเกียรติในรุ่นที่ ${gen}`;
      Phase97GenerationalEngine.resolveDeathOnce(st);
      const trRes = engine.transferToSuccessor(heir.id);
      assert(trRes.success, `Gen ${gen} -> Gen ${gen + 1} transfer failed: ${trRes.error}`);

      const commitRes = Phase88SaveAndSettingsEngine.commitSuccessorTransferToSlot(
        1,
        engine.getState(),
        currentToken,
        preTransferValidState
      );
      assert(commitRes.success && commitRes.commitToken, `Atomic commit Gen ${gen + 1} failed: ${commitRes.error}`);
      currentToken = commitRes.commitToken!;
    }

    // Play 18 months in Gen 5 and save + reload!
    advanceMonthsAutonomously(engine, 18);
    const saveGen5 = Phase88SaveAndSettingsEngine.saveToSlotWithResult(1, engine.getState(), {
      commitToken: currentToken
    });
    assert(saveGen5.success, `Gen 5 save failed: ${saveGen5.error}`);

    const reloadRes = Phase88SaveAndSettingsEngine.loadSlot(1);
    assert(reloadRes.success && reloadRes.record.gameState, 'Gen 5 reload failed');
    const st5 = reloadRes.record.gameState!;

    assert(st5.generationNumber === 5, `Expected generationNumber 5, got ${st5.generationNumber}`);
    assert(st5.worldId === initialWorldId, 'worldId must stay identical across 5 generations');
    assert(st5.dynastyId === initialDynastyId, 'dynastyId must stay identical across 5 generations');
    assert(
      (st5.dynastyOverview?.compactedLifeLogSummaries?.length || 0) === 4,
      `Expected 4 archived generation life log digests (Gen 1..4), got ${st5.dynastyOverview?.compactedLifeLogSummaries?.length}`
    );

    const audit = Phase97FSaveAndPerformanceEngine.auditMultiGenerationIntegrity(st5);
    assert(
      audit.valid,
      `Gen 5 Isekai Integrity Audit failed: ${audit.violations.join('; ')}`
    );
    assert(
      audit.serializedPayloadBytes < 1.6 * 1024 * 1024,
      `Gen 5 compacted save (${Math.round(audit.serializedPayloadBytes / 1024)} KB) should be well under 1.6 MB`
    );
  }
);

// ============================================================================
// TEST F04: Full 5-Generation Continuous Hunter Dynasty (First Gate Once Only!)
// ============================================================================
runTest(
  'F04',
  'Full 5-Generation Hunter Dynasty opens First Gate ONCE at month 144 and never re-triggers across Gen 2-Gen 5',
  () => {
    const engine = createFreshEngine('hunter', 97604, 'จิน ฮันเตอร์รุ่นแรก');

    // Advance through Month 144 (Year 12) so First Gate opens naturally in Gen 1
    advanceMonthsAutonomously(engine, 150);
    const st1 = engine.getState();
    assert(st1.world.firstGateOpened === true, 'Hunter First Gate must be opened by month 150');
    const recordedGateMonth = st1.worldMilestones?.firstGateOpenedWorldMonth;
    assert(
      typeof recordedGateMonth === 'number' && recordedGateMonth >= 144,
      `Expected firstGateOpenedWorldMonth >= 144, got ${recordedGateMonth}`
    );

    // Transfer through Gen 2 (starting as a 10yo child who crosses age 12!) -> Gen 3 -> Gen 4 -> Gen 5
    for (let gen = 1; gen <= 4; gen++) {
      const st = engine.getState();
      const heirAgeYears = gen === 1 ? 10 : 21; // Gen 2 starts at age 10 to test crossing age 12 in post-Gate world!
      const heir = ensureLivingChildForCurrentPlayer(st, `ทายาทฮันเตอร์ รุ่นที่ ${gen + 1}`, heirAgeYears);
      if (gen === 1) {
        heir.awakened = false;
        heir.rank = 'NONE';
      }

      st.character.deathCause = `สละชีพในภารกิจรุ่นที่ ${gen}`;
      Phase97GenerationalEngine.resolveDeathOnce(st);
      const trRes = engine.transferToSuccessor(heir.id);
      assert(trRes.success, `Hunter Gen ${gen} -> ${gen + 1} transfer failed: ${trRes.error}`);

      // Simulate 30 real months in the new generation (Gen 2 crosses age 12!)
      advanceMonthsAutonomously(engine, 30);

      const stAfter = engine.getState();
      assert(stAfter.world.firstGateOpened === true, 'First Gate must remain permanently open');
      assert(
        stAfter.worldMilestones?.firstGateOpenedWorldMonth === recordedGateMonth,
        `First Gate month mutated on Gen ${gen + 1}: ${stAfter.worldMilestones?.firstGateOpenedWorldMonth} != ${recordedGateMonth}`
      );
      if (gen === 1) {
        assert(
          stAfter.character.awakeningEvaluated === true,
          'Gen 2 youth crossing age 12 must have personal Awakening evaluated'
        );
      }
    }

    const st5 = engine.getState();
    assert(st5.generationNumber === 5, `Expected Gen 5, got ${st5.generationNumber}`);
    const audit = Phase97FSaveAndPerformanceEngine.auditMultiGenerationIntegrity(st5);
    assert(audit.valid, `Gen 5 Hunter Integrity Audit failed: ${audit.violations.join('; ')}`);
  }
);

// ============================================================================
// TEST F05: 500-Year (World Month 6,000) Multi-Century Performance & Memory Benchmark
// ============================================================================
runTest(
  'F05',
  '500-Year multi-century dynasty (World Month 6,000+) stays fast, keeps living society populated, and bounds all histories & save size',
  () => {
    const engine = createFreshEngine('isekai', 97605, 'ปฐมกษัตริย์ห้าร้อยปี');
    let transfersExecuted = 0;
    let totalRealTicksRun = 0;
    const centuryAvgMs: number[] = [];

    const runWindow = (months: number): number => {
      let tickElapsedMs = 0;
      let ran = 0;
      for (let i = 0; i < months; i++) {
        const st = engine.getState();
        if (st.pendingEvent) {
          const avail = st.pendingEvent.choices.find((c) => c.isAvailable) || st.pendingEvent.choices[0];
          if (avail) engine.selectEventChoice(avail.choice.id);
          else {
            st.pendingEvent = null;
            st.playbackMode = 'MANUAL';
          }
        }
        if (!st.character.alive || st.status === 'DEAD') {
          let candidates = Phase97GenerationalEngine.getEligibleSuccessors(st).filter((c) => c.isEligible);
          if (candidates.length === 0) {
            ensureLivingChildForCurrentPlayer(st, `ทายาทรุ่นที่ ${(st.generationNumber || 1) + 1}`, 24);
            candidates = Phase97GenerationalEngine.getEligibleSuccessors(st).filter((c) => c.isEligible);
          }
          const tr = engine.transferToSuccessor(candidates[0].npcId);
          assert(tr.success, `500-year transfer at tick ${st.tick} failed: ${tr.error}`);
          transfersExecuted += 1;
        }
        const tTick0 = Date.now();
        const step = engine.advanceOneMonth();
        tickElapsedMs += Date.now() - tTick0;
        if (step.advanced) {
          ran += 1;
          totalRealTicksRun += 1;
        }
      }
      return ran > 0 ? tickElapsedMs / ran : 0;
    };

    // Simulate across 5 full centuries (World Year 0 -> 100 -> 200 -> 300 -> 400 -> 500 = tick 6,000+)
    // Running 100 real monthly ticks + real generational transfer + annual maintenance in EVERY century!
    for (let century = 1; century <= 5; century++) {
      const avgMs = runWindow(100);
      centuryAvgMs.push(avgMs);

      const st = engine.getState();
      // Advance cleanly to next century milestone (preserving age formula & aging NPCs)
      const targetTick = century * 1200;
      const jumpMonths = Math.max(0, targetTick - st.tick);
      if (jumpMonths > 0) {
        st.tick += jumpMonths;
        st.worldMonth = st.tick;
        st.character.ageMonths += jumpMonths;
        for (const npc of st.npcs) {
          if (npc.alive) {
            npc.ageMonths += jumpMonths;
            if (npc.ageMonths >= npc.maxLifespanMonths) {
              npc.alive = false;
              npc.deathTick = st.tick - 300;
            }
          }
        }
      }

      // Transfer to next generation at each century boundary & trigger annual maintenance + replenishment
      const heir = ensureLivingChildForCurrentPlayer(st, `ทายาทศตวรรษที่ ${century + 1}`, 24);
      st.character.deathCause = `สิ้นอายุขัยปิดฉากศตวรรษที่ ${century}`;
      Phase97GenerationalEngine.resolveDeathOnce(st);
      const tr = engine.transferToSuccessor(heir.id);
      assert(tr.success, `Century ${century} transfer failed: ${tr.error}`);
      transfersExecuted += 1;

      // Run 24 real monthly ticks right after century transfer so annual population replenishment & era shifts fire naturally!
      runWindow(24);
    }

    const stEnd = engine.getState();
    const overallAvgMs =
      centuryAvgMs.reduce((a, b) => a + b, 0) / Math.max(1, centuryAvgMs.length);

    assert(stEnd.tick >= 6000, `Expected tick >= 6000 (Year 500), got ${stEnd.tick}`);
    assert(totalRealTicksRun >= 500, `Expected >=500 real ticks executed, got ${totalRealTicksRun}`);
    assert(transfersExecuted >= 5, `Expected >=5 generational transfers over 500 years, got ${transfersExecuted}`);
    assert(
      overallAvgMs < 55,
      `Average tick too slow: ${overallAvgMs.toFixed(2)} ms/tick (centuries: ${centuryAvgMs.map((x) => x.toFixed(1)).join(', ')})`
    );
    // Verify no runaway performance degradation by Century 5 vs Century 1
    assert(
      centuryAvgMs[4] <= Math.max(centuryAvgMs[0] * 2.0, 55),
      `Performance degraded severely by Century 5: C1=${centuryAvgMs[0].toFixed(1)}ms vs C5=${centuryAvgMs[4].toFixed(1)}ms`
    );

    const livingCount = stEnd.npcs.filter((n) => n.alive).length;
    assert(
      livingCount >= 10,
      `Living NPC population collapsed in Year 500! Expected >=10, got ${livingCount}`
    );

    // Check strict subsystem bounds
    assert(stEnd.lifeLog.length <= 1200, `lifeLog unbounded: ${stEnd.lifeLog.length}`);
    assert((stEnd.world.worldNews?.length || 0) <= 50, `worldNews unbounded: ${stEnd.world.worldNews?.length}`);
    assert((stEnd.world.historicalLog?.length || 0) <= 130, `historicalLog unbounded: ${stEnd.world.historicalLog?.length}`);
    assert((stEnd.butterflyLedger?.length || 0) <= 70, `butterflyLedger unbounded: ${stEnd.butterflyLedger?.length}`);

    if (stEnd.economy95) {
      assert(stEnd.economy95.monthlyReports.length <= 36, 'economy95.monthlyReports unbounded');
      for (const market of Object.values(stEnd.economy95.regionalMarkets)) {
        for (const item of Object.values(market.commodities)) {
          assert(item.priceHistory.length <= 12, `priceHistory unbounded (${item.priceHistory.length})`);
        }
      }
    }

    const audit = Phase97FSaveAndPerformanceEngine.auditMultiGenerationIntegrity(stEnd);
    assert(audit.valid, `500-Year Integrity Audit failed: ${audit.violations.join('; ')}`);
    assert(
      audit.serializedPayloadBytes < MAX_SAVE_IMPORT_BYTES,
      `500-Year compacted save (${Math.round(audit.serializedPayloadBytes / 1024)} KB) exceeds 2MB import limit!`
    );

    console.log(
      `   [500-Year Benchmark] World Month=${stEnd.tick} (${stEnd.generationNumber} gens, ${totalRealTicksRun} real ticks) · Avg=${overallAvgMs.toFixed(1)} ms/tick (C1=${centuryAvgMs[0].toFixed(1)} -> C5=${centuryAvgMs[4].toFixed(1)}) · Living NPCs=${livingCount} · Dead NPCs=${audit.deceasedNpcCount} · Compacted Save=${Math.round(audit.serializedPayloadBytes / 1024)} KB`
    );
  }
);

// ============================================================================
// TEST F06: Export/Import Round-Trip + 3-Slot Isolation + Stale Writer Block
// ============================================================================
runTest(
  'F06',
  'Multi-generation compacted Export/Import round-trip, 3-Slot isolation, stale token rejection & permanent deletion',
  () => {
    Phase88SaveAndSettingsEngine.resetAllGameData();
    const s1 = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 97606, 'ฟินน์ ช่องหนึ่ง', 'male');
    const s2 = Phase88SaveAndSettingsEngine.createNewLifeInSlot(2, 'hunter', 97607, 'คิม ช่องสอง', 'female');
    assert(s1.success && s2.success && s1.commitToken && s2.commitToken, 'Slot 1 & 2 setup failed');

    // Transfer Slot 1 to Gen 2
    const engine = new GameEngine();
    engine.loadState(s1.record!.gameState!);
    const st = engine.getState();
    st.isekaiPrologueActive = false;
    const child = ensureLivingChildForCurrentPlayer(st, 'เอลิน่า รุ่นสอง', 20);
    const preState = structuredClone(st);
    Phase97GenerationalEngine.resolveDeathOnce(st);
    assert(engine.transferToSuccessor(child.id).success, 'Transfer failed');

    const staleGen1Token = { ...s1.commitToken! };
    const commit2 = Phase88SaveAndSettingsEngine.commitSuccessorTransferToSlot(1, engine.getState(), staleGen1Token, preState);
    assert(commit2.success, 'Gen 2 commit failed');

    // Delayed Gen 1 auto-save MUST be rejected!
    const staleWrite = Phase88SaveAndSettingsEngine.saveToSlotWithResult(1, preState, {
      commitToken: staleGen1Token,
      isAutoSave: true
    });
    assert(!staleWrite.success && staleWrite.rejectedStale, 'Stale Gen 1 auto-save must be rejected');

    // Export Slot 1 -> Import into Slot 3 cleanly!
    const exp = Phase88SaveAndSettingsEngine.exportSlotJson(1);
    assert(exp.success && exp.jsonString, 'Export Slot 1 failed');
    assert(exp.jsonString!.length < MAX_SAVE_IMPORT_BYTES, 'Exported JSON must stay under 2MB');

    const imp = Phase88SaveAndSettingsEngine.commitImportToSlot(3, exp.jsonString!);
    assert(imp.success && imp.record?.gameState, `Import to Slot 3 failed: ${imp.error}`);
    assert(imp.record!.gameState!.generationNumber === 2, 'Imported Slot 3 must preserve Gen 2');
    assert(imp.record!.gameState!.character.name === 'เอลิน่า รุ่นสอง', 'Imported Slot 3 must preserve successor');

    // Delete Slot 1 -> Slot 1 stays permanently EMPTY while Slot 2 (Hunter) & Slot 3 (Imported Gen 2) remain intact!
    const del = Phase88SaveAndSettingsEngine.deleteSlotTransaction(1);
    assert(del.success, 'Delete Slot 1 failed');
    assert(Phase88SaveAndSettingsEngine.inspectSlot(1).status === 'EMPTY', 'Slot 1 must stay EMPTY');
    assert(Phase88SaveAndSettingsEngine.inspectSlot(2).metadata?.characterName === 'คิม ช่องสอง', 'Slot 2 must stay intact');
    assert(Phase88SaveAndSettingsEngine.inspectSlot(3).metadata?.characterName === 'เอลิน่า รุ่นสอง', 'Slot 3 must stay intact');
  }
);

// ============================================================================
// TEST F07: QuotaExceededError One-Pass Aggressive Compaction Recovery
// ============================================================================
runTest(
  'F07',
  'Aggressive compaction reduces save payload cleanly for QuotaExceeded recovery without losing dynasty/world integrity',
  () => {
    const engine = createFreshEngine('isekai', 97608, 'แกรนท์ ทดสอบบีบอัด');
    const st = engine.getState();
    // Inject large routine logs & diagnostic traces
    for (let i = 0; i < 600; i++) {
      st.lifeLog.push({
        id: `routine_log_${i}`,
        tick: i,
        ageYears: Math.floor(i / 12),
        ageMonths: i % 12,
        category: 'focus',
        title: `ฝึกฝนประจำเดือนรอบที่ ${i}`,
        detail: `รายละเอียดกิจวัตรประจำเดือนที่ ${i} ของตัวละครในอาณาจักร`,
        outcomeText: 'พัฒนาทักษะอย่างต่อเนื่อง',
        impactList: ['ฝึกฝน'],
        isMajor: false
      });
    }
    st.developerEventTraces = Array.from({ length: 60 }, (_, i) => ({
      tick: i,
      eventId: `trace_${i}`,
      playerAgeMonths: i,
      eventMinAgeMonths: 0,
      eventMaxAgeMonths: 1000,
      boundActors: {},
      eligibilityResult: 'ACCEPTED'
    }));

    const stdClone = structuredClone(st);
    const stdStats = Phase97FSaveAndPerformanceEngine.compactStateForPersistence(stdClone, {
      aggressive: false,
      measureExactBytes: true
    });

    const aggClone = structuredClone(st);
    const aggStats = Phase97FSaveAndPerformanceEngine.compactStateForPersistence(aggClone, {
      aggressive: true,
      measureExactBytes: true
    });

    assert(aggStats.aggressiveMode === true, 'aggressiveMode flag must be true');
    assert(
      aggStats.estimatedBytesAfter < stdStats.estimatedBytesAfter,
      `Aggressive compaction (${aggStats.estimatedBytesAfter}B) must be smaller than standard (${stdStats.estimatedBytesAfter}B)`
    );
    assert((aggClone.developerEventTraces?.length || 0) === 0, 'Aggressive compaction must strip developerEventTraces');
    assert(
      aggClone.worldId === st.worldId && aggClone.dynastyId === st.dynastyId,
      'Aggressive compaction must NEVER drop worldId or dynastyId'
    );
  }
);

console.log('======================================================');
console.log(`PHASE 9.7F SAVE, PERFORMANCE & QA TESTS SUMMARY: ${passed}/${passed + failed} PASSED, ${failed} FAILED`);
console.log('======================================================');
if (failed > 0) {
  process.exit(1);
}
