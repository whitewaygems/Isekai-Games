/**
 * Phase 2.2 — Event Pacing Benchmark & Verification Harness
 * Measures Choice Event frequency across 200 Isekai lives + 200 Hunter lives (400 independent seeds)
 * using the real GameEngine.advanceOneMonth() loop across all 6 age brackets:
 *   0-5, 6-11, 12-17, 18-29, 30-49, 50+
 *
 * Uses parallel worker processes across available CPU cores to complete 400 full-engine lives quickly.
 */

import { spawn } from 'node:child_process';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { ALL_STORY_NODES } from '../data/mainStoryCatalog';
import { GameEngine } from '../engine/GameEngine';
import { GameState, WorldType } from '../types/game';

interface AgeBracketSpec {
  id: '0-5' | '6-11' | '12-17' | '18-29' | '30-49' | '50+';
  startAgeYears: number;
  warmupMonths: number;
  measureMonths: number;
  livesPerWorld: number;
  targetMinPerYear?: number;
  targetMaxPerYear?: number;
}

const BRACKETS: AgeBracketSpec[] = [
  { id: '0-5', startAgeYears: 0, warmupMonths: 0, measureMonths: 12, livesPerWorld: 33 },
  { id: '6-11', startAgeYears: 6, warmupMonths: 2, measureMonths: 12, livesPerWorld: 33 },
  { id: '12-17', startAgeYears: 12, warmupMonths: 3, measureMonths: 12, livesPerWorld: 34, targetMinPerYear: 3.0, targetMaxPerYear: 6.0 },
  { id: '18-29', startAgeYears: 18, warmupMonths: 3, measureMonths: 12, livesPerWorld: 34, targetMinPerYear: 3.0, targetMaxPerYear: 6.0 },
  { id: '30-49', startAgeYears: 30, warmupMonths: 3, measureMonths: 12, livesPerWorld: 33, targetMinPerYear: 3.0, targetMaxPerYear: 6.0 },
  { id: '50+', startAgeYears: 50, warmupMonths: 3, measureMonths: 12, livesPerWorld: 33, targetMinPerYear: 3.0, targetMaxPerYear: 6.0 }
];

type EventSourceKind = 'catalog' | 'mainStory' | 'p99_proc' | 'p12_chronicle' | 'engine2_inf' | 'childhood';

interface BracketSummary {
  world: WorldType;
  bracket: AgeBracketSpec['id'];
  lives: number;
  totalMonths: number;
  totalEvents: number;
  nonMainStoryEvents: number;
  meanPerYear: number;
  medianPerYear: number;
  nonMainStoryPerYear: number;
  maxQuietStreak: number;
  sources: Record<EventSourceKind, number>;
  passed: boolean;
}

function classifyEventSource(eventId: string): EventSourceKind {
  if (eventId.startsWith('ms_')) return 'mainStory';
  if (eventId.startsWith('c1051_')) return 'childhood';
  if (eventId.startsWith('p99_') || eventId.startsWith('proc_')) return 'p99_proc';
  if (eventId.startsWith('p12_') || eventId.startsWith('chron_')) return 'p12_chronicle';
  if (eventId.startsWith('e2_') || eventId.startsWith('inf_')) return 'engine2_inf';
  return 'catalog';
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function clearBlockingOverlays(engine: GameEngine): void {
  const st = engine.getState();
  if (st.isekaiPrologueActive) {
    engine.completeIsekaiPrologue();
  }
  while (st.phase104?.activeMilestonePresentation) {
    engine.acknowledgeMilestonePresentation({
      presentationId: st.phase104.activeMilestonePresentation.presentationId
    });
  }
  if (st.lastOutcomeBanner) {
    engine.continueAfterChoiceOutcome();
  }
}

function configureLifeAtAge(
  baseState: GameState,
  world: WorldType,
  seed: number,
  startAgeYears: number,
  lifeIndex: number
): GameState {
  const state = structuredClone(baseState);
  state.rngState = (seed >>> 0) || 1;
  state.seed = seed;
  state.isekaiPrologueActive = false;

  // Spread 0-5 bracket lives across ages 0-3 so both infant (0-2) and toddler (3-5) windows are sampled evenly
  const effectiveStartAge =
    startAgeYears === 0 ? (lifeIndex % 4) : startAgeYears + (lifeIndex % Math.max(1, startAgeYears >= 18 ? 6 : 3));

  if (effectiveStartAge > 0) {
    const startMonths = effectiveStartAge * 12;
    state.character.ageMonths = startMonths;

    if (effectiveStartAge >= 12) {
      state.character.age12MilestoneEvaluated = true;
      state.character.awakeningEvaluated = true;
      state.storyFlags['age12_awakening_evaluated'] = true;
      state.character.stats.str = Math.max(state.character.stats.str, 16 + Math.min(25, effectiveStartAge - 10));
      state.character.stats.agi = Math.max(state.character.stats.agi, 16 + Math.min(25, effectiveStartAge - 10));
      state.character.stats.vit = Math.max(state.character.stats.vit, 18 + Math.min(25, effectiveStartAge - 10));
      state.character.stats.int = Math.max(state.character.stats.int, 16 + Math.min(25, effectiveStartAge - 10));
      state.character.stats.sense = Math.max(state.character.stats.sense, 16 + Math.min(25, effectiveStartAge - 10));
      state.character.stats.money = Math.max(state.character.stats.money, 450 + effectiveStartAge * 35);
      if (world === 'isekai') {
        state.character.blessingEvaluated = true;
        state.storyFlags['age12_blessing_completed'] = true;
        state.character.stats.mana = Math.max(state.character.stats.mana, 18);
      } else {
        state.world.firstGateOpened = true;
        if (state.worldMilestones) {
          state.worldMilestones.firstGateTriggered = true;
          state.worldMilestones.firstGateOpenedWorldMonth = 144;
        }
        state.storyFlags['survived_first_gate_day'] = true;
        if (state.storyMemory) {
          state.storyMemory.flags['survived_first_gate_day'] = true;
        }
        // Reflect natural ~32% awakened / ~68% civilian split in Hunter world
        const isAwakened = seed % 100 < 32;
        state.character.awakened = isAwakened;
        if (isAwakened) {
          state.character.hunterRank = 'E';
          state.character.awakeningStage = 'AWAKENED';
          state.character.stats.mana = Math.max(state.character.stats.mana, 18);
          state.storyFlags['hunter_awakened'] = true;
          if (state.storyMemory) state.storyMemory.flags['hunter_awakened'] = true;
        } else {
          state.character.awakeningStage = 'UNAWAKENED';
          state.storyFlags['hunter_non_awakened'] = true;
          if (state.storyMemory) state.storyMemory.flags['hunter_non_awakened'] = true;
        }
      }
    }
    if (effectiveStartAge >= 30 && state.worldStory) {
      const maxCompletedAct = effectiveStartAge >= 50 ? 5 : 2;
      const earlyIds = ALL_STORY_NODES.filter(
        (n) => n.worldId === world && !n.isSideArc && n.actNumber <= maxCompletedAct
      ).map((n) => n.id);
      for (const nodeId of earlyIds) {
        if (!state.worldStory.resolvedNodeIds.includes(nodeId)) {
          state.worldStory.resolvedNodeIds.push(nodeId);
        }
        state.worldStory.nodeStatuses[nodeId] = 'RESOLVED';
      }
      state.worldStory.currentAct = Math.min(
        5,
        Math.max(state.worldStory.currentAct || 1, maxCompletedAct)
      ) as 1 | 2 | 3 | 4 | 5;
    }
    if (effectiveStartAge >= 18) {
      state.currentFocus = seed % 3 === 0 ? 'work' : seed % 3 === 1 ? 'physical' : 'social';
    }
  }

  return state;
}

function pickAvailableChoiceId(pendingEvent: NonNullable<GameState['pendingEvent']>, indexHint: number): string {
  const available = pendingEvent.choices.filter((c) => c.isAvailable);
  const pool = available.length > 0 ? available : pendingEvent.choices;
  return pool[indexHint % pool.length]!.choice.id;
}

function runBracket(world: WorldType, bracketIdx: number): BracketSummary {
  const spec = BRACKETS[bracketIdx]!;
  const seedBase = 1001 + bracketIdx * 5000;
  const engine = new GameEngine();
  const baseState = engine.createNewLifeState(world, seedBase, undefined, 'male');

  let totalMonths = 0;
  let totalEvents = 0;
  let nonMainStoryEvents = 0;
  let maxQuietStreak = 0;
  const perLifeRates: number[] = [];
  const sources: Record<EventSourceKind, number> = {
    catalog: 0,
    mainStory: 0,
    p99_proc: 0,
    p12_chronicle: 0,
    engine2_inf: 0,
    childhood: 0
  };

  for (let i = 0; i < spec.livesPerWorld; i++) {
    const seed = seedBase + i * 97 + (world === 'hunter' ? 50000 : 10000);
    const prepared = configureLifeAtAge(baseState, world, seed, spec.startAgeYears, i);
    engine.loadState(prepared);
    clearBlockingOverlays(engine);

    for (let w = 0; w < spec.warmupMonths; w++) {
      const st = engine.getState();
      if (!st.character.alive || st.status !== 'PLAYING') break;
      clearBlockingOverlays(engine);
      if (st.pendingEvent) {
        engine.selectEventChoice(pickAvailableChoiceId(st.pendingEvent, w + i));
        clearBlockingOverlays(engine);
      }
      engine.advanceOneMonth();
      clearBlockingOverlays(engine);
    }

    let lifeMonths = 0;
    let lifeEvents = 0;
    let quietStreak = 0;

    for (let m = 0; m < spec.measureMonths; m++) {
      const st = engine.getState();
      if (!st.character.alive || st.status !== 'PLAYING') break;

      clearBlockingOverlays(engine);
      if (st.pendingEvent) {
        engine.selectEventChoice(pickAvailableChoiceId(st.pendingEvent, m + i));
        clearBlockingOverlays(engine);
      }

      const stepRes = engine.advanceOneMonth();
      if (!stepRes.advanced) {
        clearBlockingOverlays(engine);
        continue;
      }
      const after = engine.getState();
      lifeMonths++;

      if (after.pendingEvent) {
        lifeEvents++;
        totalEvents++;
        const src = classifyEventSource(after.pendingEvent.eventId);
        sources[src]++;
        if (src !== 'mainStory') {
          nonMainStoryEvents++;
        }
        quietStreak = 0;

        engine.selectEventChoice(pickAvailableChoiceId(after.pendingEvent, m + i));
        clearBlockingOverlays(engine);
      } else {
        clearBlockingOverlays(engine);
        if (after.character.ageMonths >= 36) {
          quietStreak++;
          if (quietStreak > maxQuietStreak) maxQuietStreak = quietStreak;
        }
      }
    }

    totalMonths += lifeMonths;
    if (lifeMonths > 0) {
      perLifeRates.push((lifeEvents / lifeMonths) * 12);
    }
  }

  const meanPerYear = totalMonths > 0 ? (totalEvents / totalMonths) * 12 : 0;
  const nonMainStoryPerYear = totalMonths > 0 ? (nonMainStoryEvents / totalMonths) * 12 : 0;
  const medianPerYear = median(perLifeRates);

  const passed =
    (spec.targetMinPerYear === undefined || meanPerYear >= spec.targetMinPerYear) &&
    (spec.targetMaxPerYear === undefined || meanPerYear <= spec.targetMaxPerYear);

  return {
    world,
    bracket: spec.id,
    lives: spec.livesPerWorld,
    totalMonths,
    totalEvents,
    nonMainStoryEvents,
    meanPerYear,
    medianPerYear,
    nonMainStoryPerYear,
    maxQuietStreak,
    sources,
    passed
  };
}

function runWorkerSubprocess(scriptPath: string, world: WorldType, bracketIdx: number): Promise<BracketSummary> {
  return new Promise((resolve, reject) => {
    const tsxBin = `${process.cwd()}/node_modules/.bin/tsx`;
    const child = spawn(tsxBin, [scriptPath, '--worker', world, String(bracketIdx)], {
      stdio: ['ignore', 'pipe', 'pipe']
    });
    let out = '';
    let err = '';
    child.stdout.on('data', (chunk) => {
      out += chunk.toString();
    });
    child.stderr.on('data', (chunk) => {
      err += chunk.toString();
    });
    child.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`Worker ${world}:${bracketIdx} exited ${code}: ${err || out}`));
        return;
      }
      const marker = '__PACING_RESULT__:';
      const line = out
        .split('\n')
        .find((l) => l.startsWith(marker));
      if (!line) {
        reject(new Error(`Worker ${world}:${bracketIdx} missing result marker: ${out}`));
        return;
      }
      resolve(JSON.parse(line.slice(marker.length)) as BracketSummary);
    });
  });
}

async function main() {
  const args = process.argv.slice(2);
  if (args[0] === '--worker') {
    const world = args[1] as WorldType;
    const bracketIdx = Number(args[2]);
    const res = runBracket(world, bracketIdx);
    console.log('__PACING_RESULT__:' + JSON.stringify(res));
    return;
  }

  const startedAt = Date.now();
  const scriptPath = fileURLToPath(import.meta.url);
  const jobs: Array<{ world: WorldType; bracketIdx: number }> = [];
  for (const world of ['isekai', 'hunter'] as WorldType[]) {
    for (let idx = 0; idx < BRACKETS.length; idx++) {
      jobs.push({ world, bracketIdx: idx });
    }
  }

  const concurrency = Math.max(1, Math.min(4, os.cpus().length));
  const results: BracketSummary[] = new Array(jobs.length);
  let cursor = 0;

  await Promise.all(
    Array.from({ length: concurrency }, async () => {
      while (cursor < jobs.length) {
        const jobIndex = cursor++;
        const job = jobs[jobIndex]!;
        results[jobIndex] = await runWorkerSubprocess(scriptPath, job.world, job.bracketIdx);
      }
    })
  );

  const isekaiLives = results.filter((r) => r.world === 'isekai').reduce((a, b) => a + b.lives, 0);
  const hunterLives = results.filter((r) => r.world === 'hunter').reduce((a, b) => a + b.lives, 0);

  console.log('===================================================================================================');
  console.log(`PHASE 2.2 EVENT PACING BENCHMARK (${isekaiLives} Isekai + ${hunterLives} Hunter = ${isekaiLives + hunterLives} Lives)`);
  console.log('===================================================================================================');
  console.log(
    'World   | Bracket | Mean/Yr | Med/Yr | NonMS/Yr | MaxQuiet | Catalog | MainSt | P99 | P12 | E2  | Child | Status'
  );
  console.log('---------------------------------------------------------------------------------------------------');

  let allPassed = true;
  for (const r of results) {
    if (!r.passed) allPassed = false;
    const line = [
      r.world.padEnd(7),
      r.bracket.padEnd(7),
      r.meanPerYear.toFixed(2).padStart(7),
      r.medianPerYear.toFixed(2).padStart(6),
      r.nonMainStoryPerYear.toFixed(2).padStart(8),
      String(r.maxQuietStreak).padStart(8),
      String(r.sources.catalog).padStart(7),
      String(r.sources.mainStory).padStart(6),
      String(r.sources.p99_proc).padStart(3),
      String(r.sources.p12_chronicle).padStart(3),
      String(r.sources.engine2_inf).padStart(3),
      String(r.sources.childhood).padStart(5),
      r.passed ? 'PASS' : 'FAIL'
    ].join(' | ');
    console.log(line);
  }

  console.log('---------------------------------------------------------------------------------------------------');
  console.log(`Completed in ${((Date.now() - startedAt) / 1000).toFixed(1)}s (${concurrency} workers) | Overall: ${allPassed ? 'PASS' : 'FAIL'}`);
  if (!allPassed) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
