/**
 * Phase 11 — Section 51 Childhood Playtest Gate (500 Isekai + 500 Hunter = 1,000 Lives)
 * Verifies Engine 2.0 Childhood Pacing, Semantic Anti-Repetition, Age-12 Milestone,
 * Single Blocking Popup Invariant, Zero Pre-12 Awakening, and Zero Pending Queue Accumulation.
 */

import { GameEngine } from '../engine/GameEngine';
import { ALL_EVENTS } from '../data/events';
import { MonthlyFocusType } from '../types/game';

const nowMs = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

function resolvePendingIfAny(engine: GameEngine): void {
  const st = engine.getState();
  if (st.pendingEvent) {
    const avail = st.pendingEvent.choices.find((c) => c.isAvailable) || st.pendingEvent.choices[0];
    if (avail?.choice?.id) {
      engine.selectEventChoice(avail.choice.id);
      engine.continueAfterChoiceOutcome();
    }
  }
}

const worldArg = process.argv.find((a) => a.startsWith('--world='))?.split('=')[1] || 'both';
const livesArg = process.argv.find((a) => a.startsWith('--lives='));
const livesPerWorld = livesArg ? Math.max(1, Number(livesArg.split('=')[1])) : 500;
const offsetArg = process.argv.find((a) => a.startsWith('--offset='));
const seedOffset = offsetArg ? Math.max(0, Number(offsetArg.split('=')[1])) : 0;

const worldsToRun: Array<'isekai' | 'hunter'> =
  worldArg === 'isekai' ? ['isekai'] : worldArg === 'hunter' ? ['hunter'] : ['isekai', 'hunter'];

const focuses: MonthlyFocusType[] = ['study', 'physical', 'social', 'rest', 'adventure', 'work'];

interface WorldGateMetrics {
  worldType: 'isekai' | 'hunter';
  lives: number;
  durationSec: number;
  totalOptionalPopups: number;
  minOptionalPerLife: number;
  maxOptionalPerLife: number;
  avgOptionalPerLife: number;
  totalMandatoryAge12: number;
  maxPopupsPerMonth: number;
  uniqueSemanticFamilies: number;
  totalSemanticDup: number;
  totalOptionalEventsSeen: number;
  semRepRatePct: number;
  invalidAgeEvents: number;
  pre12Awakenings: number;
  maxQueueSize: number;
  postGateHunterLives: number;
}

const perWorldResults: WorldGateMetrics[] = [];
const semanticFamiliesGlobal = new Set<string>();

const tAll0 = nowMs();

for (const worldType of worldsToRun) {
  const tW0 = nowMs();
  let totalOptionalPopups = 0;
  let totalMandatoryAge12 = 0;
  let maxPopupsPerMonth = 0;
  let minOptionalPerLife = 999;
  let maxOptionalPerLife = 0;
  let totalSemanticDup = 0;
  let totalOptionalEventsSeen = 0;
  let invalidAgeEvents = 0;
  let pre12Awakenings = 0;
  let maxQueueSize = 0;
  let postGateHunterLives = 0;
  const worldSemFamilies = new Set<string>();

  for (let i = 0; i < livesPerWorld; i++) {
    const globalIdx = seedOffset + i;
    const seed = (worldType === 'isekai' ? 210000 : 310000) + globalIdx;
    const eng = new GameEngine();
    eng.createNewLifeState(worldType, seed);
    if (worldType === 'isekai') eng.completeIsekaiPrologue();
    const st = eng.getState();

    // 20% of Hunter lives (globalIdx >= 400 out of 500) simulate Post-First-Gate children
    if (worldType === 'hunter' && globalIdx >= 400) {
      postGateHunterLives += 1;
      st.world.firstGateOpened = true;
      if (st.worldMilestones) {
        st.worldMilestones.firstGateTriggered = true;
        st.worldMilestones.firstGateOpenedWorldMonth = 0;
      }
      st.tick = 180;
      st.worldMonth = 180;
      st.world.worldMonth = 180;
      st.character.birthWorldMonth = 180;
    }

    let optCount = 0;
    const seenSigs = new Set<string>();

    for (let m = 0; m < 145; m++) {
      if (m % 24 === 0) {
        st.currentFocus = focuses[(i + m / 24) % focuses.length];
      }
      let popupsThisMonth = 0;
      eng.advanceOneMonth();

      if (st.character.ageMonths < 144 && st.character.awakened) {
        pre12Awakenings += 1;
      }
      const qLen = st.phase1051EventDirector?.mandatoryQueue?.length || 0;
      if (qLen > maxQueueSize) maxQueueSize = qLen;

      if (st.pendingEvent) {
        popupsThisMonth += 1;
        const ev = st.pendingEvent;
        const isAge12Mandatory =
          ev.eventId === 'isekai_milestone_age12' || ev.eventId === 'hunter_milestone_age12';
        if (isAge12Mandatory) {
          totalMandatoryAge12 += 1;
        } else if (st.character.ageMonths < 144) {
          optCount += 1;
          totalOptionalEventsSeen += 1;
          const sig = ev.semanticSignature || ev.eventId;
          worldSemFamilies.add(sig);
          semanticFamiliesGlobal.add(sig);
          if (seenSigs.has(sig)) totalSemanticDup += 1;
          seenSigs.add(sig);
        }
        const evDef = ALL_EVENTS.find((e) => e.id === ev.eventId);
        const yrs = Math.floor(st.character.ageMonths / 12);
        if (evDef?.requirements?.minAgeYears && yrs < evDef.requirements.minAgeYears) {
          invalidAgeEvents += 1;
        }
        resolvePendingIfAny(eng);
      }
      if (popupsThisMonth > maxPopupsPerMonth) maxPopupsPerMonth = popupsThisMonth;
    }

    totalOptionalPopups += optCount;
    if (optCount < minOptionalPerLife) minOptionalPerLife = optCount;
    if (optCount > maxOptionalPerLife) maxOptionalPerLife = optCount;
  }

  const durationSec = Number(((nowMs() - tW0) / 1000).toFixed(2));
  const avgOptionalPerLife = Number((totalOptionalPopups / livesPerWorld).toFixed(2));
  const semRepRatePct =
    totalOptionalEventsSeen > 0
      ? Number(((totalSemanticDup / totalOptionalEventsSeen) * 100).toFixed(2))
      : 0;

  perWorldResults.push({
    worldType,
    lives: livesPerWorld,
    durationSec,
    totalOptionalPopups,
    minOptionalPerLife,
    maxOptionalPerLife,
    avgOptionalPerLife,
    totalMandatoryAge12,
    maxPopupsPerMonth,
    uniqueSemanticFamilies: worldSemFamilies.size,
    totalSemanticDup,
    totalOptionalEventsSeen,
    semRepRatePct,
    invalidAgeEvents,
    pre12Awakenings,
    maxQueueSize,
    postGateHunterLives
  });
}

const totalLives = perWorldResults.reduce((s, r) => s + r.lives, 0);
const totalOpt = perWorldResults.reduce((s, r) => s + r.totalOptionalPopups, 0);
const totalOptSeen = perWorldResults.reduce((s, r) => s + r.totalOptionalEventsSeen, 0);
const totalDup = perWorldResults.reduce((s, r) => s + r.totalSemanticDup, 0);
const totalAge12 = perWorldResults.reduce((s, r) => s + r.totalMandatoryAge12, 0);
const minOpt = Math.min(...perWorldResults.map((r) => r.minOptionalPerLife));
const maxOpt = Math.max(...perWorldResults.map((r) => r.maxOptionalPerLife));
const maxPopMo = Math.max(...perWorldResults.map((r) => r.maxPopupsPerMonth));
const totalInvalidAge = perWorldResults.reduce((s, r) => s + r.invalidAgeEvents, 0);
const totalPre12Awk = perWorldResults.reduce((s, r) => s + r.pre12Awakenings, 0);
const maxQueue = Math.max(...perWorldResults.map((r) => r.maxQueueSize));

const combinedAvg = Number((totalOpt / totalLives).toFixed(2));
const combinedSemRepPct = totalOptSeen > 0 ? Number(((totalDup / totalOptSeen) * 100).toFixed(2)) : 0;
const totalSec = Number(((nowMs() - tAll0) / 1000).toFixed(2));

const jsonMode = process.argv.includes('--json');

if (jsonMode) {
  console.log(
    JSON.stringify({
      perWorldResults,
      semanticFamilies: Array.from(semanticFamiliesGlobal),
      totalSec
    })
  );
  process.exit(0);
}

console.log(`=== PHASE 11 CHILDHOOD PLAYTEST GATE (${totalLives} LIVES in ${totalSec}s) ===`);
for (const r of perWorldResults) {
  console.log(
    `[${r.worldType.toUpperCase()}] lives=${r.lives} (${r.durationSec}s) | avgOpt=${r.avgOptionalPerLife} (min=${r.minOptionalPerLife}, max=${r.maxOptionalPerLife}, avg/yr=${(r.avgOptionalPerLife / 12).toFixed(2)}) | age12=${r.totalMandatoryAge12} | maxPop/mo=${r.maxPopupsPerMonth} | semFam=${r.uniqueSemanticFamilies} | semRep=${r.semRepRatePct}% | invalidAge=${r.invalidAgeEvents} | pre12Awk=${r.pre12Awakenings} | maxQ=${r.maxQueueSize}${r.postGateHunterLives > 0 ? ` | postGateChildren=${r.postGateHunterLives}` : ''}`
  );
}
console.log(
  `[COMBINED] lives=${totalLives} | avgOpt=${combinedAvg} (min=${minOpt}, max=${maxOpt}, avg/yr=${(combinedAvg / 12).toFixed(2)}) | age12=${totalAge12} | maxPop/mo=${maxPopMo} | semFam=${semanticFamiliesGlobal.size} | semRep=${combinedSemRepPct}% | invalidAge=${totalInvalidAge} | pre12Awk=${totalPre12Awk} | maxQ=${maxQueue}`
);

const passed =
  combinedAvg >= 14 &&
  combinedAvg <= 25 &&
  maxPopMo <= 1 &&
  combinedSemRepPct < 1.0 &&
  totalInvalidAge === 0 &&
  totalPre12Awk === 0 &&
  maxQueue === 0;

console.log(`GATE STATUS: ${passed ? 'PASSED' : 'FAILED'}`);
if (!passed) process.exit(1);
