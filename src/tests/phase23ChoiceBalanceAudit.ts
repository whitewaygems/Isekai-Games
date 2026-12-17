/**
 * Phase 2.3 — Choice Balance & Risk-Reward Audit Script
 * Scans the entire event database (ALL_EVENTS + ALL_STORY_NODES) for:
 *  1. auto_pass_free: difficulty === 0 choice with strictly positive stat/resource effects and zero cost/trade-off
 *  2. dominated: choice A is strictly better than choice B on every measurable dimension at <= difficulty
 *  3. fake_choice: all choices in an event yield nearly identical net outcomes (L1 distance <= 3, no distinguishing flags/skills/npc/world effects)
 *
 * Flags:
 *  --strict : exit code 1 if any dominated or fake_choice remains (or non-childhood auto_pass_free > 0)
 *  --group=<name> : filter detailed listing by file/prefix group
 */

import { ALL_EVENTS } from '../data/events';
import { ALL_STORY_NODES } from '../data/mainStoryCatalog';
import { EventChoiceDefinition, EventOutcomeDefinition, GameEventDefinition } from '../types/game';

interface NormalizedEvent {
  id: string;
  title: string;
  world: string;
  category: string;
  minAgeYears: number;
  maxAgeYears: number;
  group: string;
  choices: EventChoiceDefinition[];
}

function classifyEventGroup(ev: GameEventDefinition): string {
  const id = ev.id;
  if (id.startsWith('ms_') || id.startsWith('side_')) return 'mainStoryCatalog';
  if (id.startsWith('c1051_')) return 'phase1051_childhood';
  if (id.startsWith('p10_rec_')) return 'phase10_recovery';
  if (id.startsWith('p102_')) return 'phase102';
  if (id.startsWith('p96_')) return 'phase96';
  if (id.startsWith('p95_')) return 'phase95';
  if (id.startsWith('p94_')) return 'phase94';
  if (id.startsWith('p93_')) return 'phase93';
  if (id.startsWith('p92_')) return 'phase92';
  if (id.startsWith('p91_')) return 'phase91';
  if (id.startsWith('p87_')) return 'phase87';
  if (id.startsWith('p86_')) return 'phase86';
  if (id.startsWith('p85_')) return 'phase85';
  if (id.startsWith('p7_')) return 'phase7';
  if (id.startsWith('p6_ch_')) return 'phase6Chains';
  if (id.startsWith('p6_')) return 'phase6Events';
  if (id.startsWith('p4_')) return 'phase4Chains';
  if (id.startsWith('p2_')) return 'phase2Chains';
  if (id.startsWith('isekai_')) return 'isekaiEvents';
  if (id.startsWith('hunter_')) return 'hunterEvents';
  if (id.startsWith('com_')) return 'commonEvents';
  return 'other';
}

function isChildhoodOnly(ev: NormalizedEvent): boolean {
  return ev.category === 'childhood' || (ev.maxAgeYears <= 11 && ev.maxAgeYears > 0);
}

// Convert statChanges to signed benefit vector (stress decrease is positive benefit, stress increase is cost!)
function outcomeBenefitVector(outcome?: EventOutcomeDefinition): Record<string, number> {
  const vec: Record<string, number> = {};
  if (!outcome) return vec;
  const sc = outcome.statChanges || {};
  for (const [k, rawVal] of Object.entries(sc)) {
    const v = Number(rawVal || 0);
    if (v === 0) continue;
    // stress: positive delta is a COST (-benefit), negative delta is a BENEFIT (+benefit)
    vec[k] = k === 'stress' ? -v : v;
  }
  if (outcome.npcEffects) {
    const aff = Number(outcome.npcEffects.affectionDelta || 0);
    const tru = Number(outcome.npcEffects.trustDelta || 0);
    if (aff !== 0) vec['__npcAff'] = aff;
    if (tru !== 0) vec['__npcTrust'] = tru;
  }
  if (outcome.worldChanges) {
    const wc = outcome.worldChanges as Record<string, number | undefined>;
    const danger = Number(wc.dangerDelta || 0) + Number(wc.threatLevel || 0) + Number(wc.warTension || 0) + Number(wc.politicalTension || 0);
    const stability = Number(wc.stabilityDelta || 0) + Number(wc.stability || 0) + Number(wc.publicSafety || 0);
    const econ = Number(wc.economyDelta || 0) + Number(wc.economy || 0);
    if (danger !== 0) vec['__worldSafety'] = -danger;
    if (stability !== 0) vec['__worldStability'] = stability;
    if (econ !== 0) vec['__worldEcon'] = econ;
  }
  if (outcome.grantSkillId) vec['__grantSkill'] = 1;
  if (outcome.grantSkillExp) vec['__grantSkillExp'] = Number(outcome.grantSkillExp);
  if (outcome.grantEquipment) vec['__grantEquip'] = 1;
  return vec;
}

function hasAnyCost(choice: EventChoiceDefinition): boolean {
  if ((choice.difficulty || 0) > 0) return true;
  if (choice.combatCheck) return true;
  if ((choice.requirements?.minMoney || 0) > 0) return true;
  const vec = outcomeBenefitVector(choice.successOutcome);
  for (const v of Object.values(vec)) {
    if (v < 0) return true;
  }
  const wc = choice.successOutcome?.worldChanges as Record<string, number | undefined> | undefined;
  if (wc) {
    if ((wc.dangerDelta || 0) > 0 || (wc.threatLevel || 0) > 0 || (wc.warTension || 0) > 0 || (wc.politicalTension || 0) > 0) {
      return true;
    }
    if ((wc.stabilityDelta || 0) < 0 || (wc.stability || 0) < 0 || (wc.publicSafety || 0) < 0) {
      return true;
    }
    if ((wc.economyDelta || 0) < 0 || (wc.economy || 0) < 0) {
      return true;
    }
  }
  return false;
}

function hasAnyPositiveBenefit(choice: EventChoiceDefinition): boolean {
  const vec = outcomeBenefitVector(choice.successOutcome);
  return Object.values(vec).some((v) => v > 0);
}

function isStrictlyDominated(a: EventChoiceDefinition, b: EventChoiceDefinition): boolean {
  // Check if choice A strictly dominates choice B:
  // A has <= difficulty, <= moneyCost, no combatCheck if B has none,
  // and on every benefit dimension A >= B with at least one strict A > B,
  // and B has no unique positive flag/skill/consequence/equipment that A lacks.
  const diffA = a.difficulty || 0;
  const diffB = b.difficulty || 0;
  if (diffA > diffB) return false;
  if ((a.requirements?.minMoney || 0) > (b.requirements?.minMoney || 0)) return false;
  if (a.combatCheck && !b.combatCheck) return false;

  // If B grants a unique skill/equipment/scheduleConsequence/setFlags that A doesn't, B isn't strictly dominated
  const outA = a.successOutcome;
  const outB = b.successOutcome;
  if (outB?.grantSkillId && outB.grantSkillId !== outA?.grantSkillId) return false;
  if (outB?.grantEquipment && outB.grantEquipment.id !== outA?.grantEquipment?.id) return false;
  if (outB?.scheduleConsequence && !outA?.scheduleConsequence) return false;

  const vecA = outcomeBenefitVector(outA);
  const vecB = outcomeBenefitVector(outB);
  const allKeys = new Set([...Object.keys(vecA), ...Object.keys(vecB)]);
  let strictlyBetterSomewhere = diffA < diffB;

  for (const k of allKeys) {
    const va = vecA[k] || 0;
    const vb = vecB[k] || 0;
    if (va < vb) return false;
    if (va > vb) strictlyBetterSomewhere = true;
  }

  return strictlyBetterSomewhere;
}

function isFakeChoiceEvent(choices: EventChoiceDefinition[]): boolean {
  if (choices.length < 2) return false;
  const base = choices[0]!;
  const baseVec = outcomeBenefitVector(base.successOutcome);
  const baseFlags = new Set(base.successOutcome?.setFlags || []);

  for (let i = 1; i < choices.length; i++) {
    const other = choices[i]!;
    if (Boolean(other.combatCheck) !== Boolean(base.combatCheck)) return false;
    if ((other.requirements?.minMoney || 0) !== (base.requirements?.minMoney || 0)) return false;
    if ((other.successOutcome?.grantSkillId || '') !== (base.successOutcome?.grantSkillId || '')) return false;
    if ((other.successOutcome?.grantEquipment?.id || '') !== (base.successOutcome?.grantEquipment?.id || '')) return false;
    if (Boolean(other.successOutcome?.scheduleConsequence) !== Boolean(base.successOutcome?.scheduleConsequence)) return false;

    const otherFlags = new Set(other.successOutcome?.setFlags || []);
    if (otherFlags.size !== baseFlags.size || [...otherFlags].some((f) => !baseFlags.has(f))) {
      return false;
    }

    const otherVec = outcomeBenefitVector(other.successOutcome);
    const allKeys = new Set([...Object.keys(baseVec), ...Object.keys(otherVec)]);
    let l1 = 0;
    for (const k of allKeys) {
      l1 += Math.abs((baseVec[k] || 0) - (otherVec[k] || 0));
    }
    if (l1 > 3) return false;
  }

  return true;
}

function loadAllNormalizedEvents(): NormalizedEvent[] {
  const result: NormalizedEvent[] = [];
  for (const ev of ALL_EVENTS) {
    result.push({
      id: ev.id,
      title: ev.title,
      world: ev.world,
      category: ev.category,
      minAgeYears: ev.requirements?.minAgeYears ?? Math.floor((ev.minAgeMonths ?? 0) / 12),
      maxAgeYears: ev.requirements?.maxAgeYears ?? (ev.maxAgeMonths ? Math.floor(ev.maxAgeMonths / 12) : 99),
      group: classifyEventGroup(ev),
      choices: ev.choices || []
    });
  }
  for (const node of ALL_STORY_NODES) {
    result.push({
      id: node.id,
      title: node.title,
      world: node.worldId,
      category: node.isSideArc ? 'chain' : 'world_crisis',
      minAgeYears: node.prerequisites?.minAgeYears ?? 12,
      maxAgeYears: 99,
      group: 'mainStoryCatalog',
      choices: node.availableChoices || []
    });
  }
  return result;
}

function main() {
  const args = process.argv.slice(2);
  const strict = args.includes('--strict');
  const groupFilterArg = args.find((a) => a.startsWith('--group='));
  const groupFilter = groupFilterArg ? groupFilterArg.slice('--group='.length) : null;

  const events = loadAllNormalizedEvents();
  const byGroup: Record<
    string,
    {
      total: number;
      autoPassEvents: number;
      autoPassChoices: number;
      nonChildAutoPassEvents: number;
      nonChildAutoPassChoices: number;
      dominatedEvents: number;
      dominatedPairs: number;
      fakeChoiceEvents: number;
      sampleIds: string[];
    }
  > = {};

  let totalAutoPassEvents = 0;
  let totalAutoPassChoices = 0;
  let totalNonChildAutoPassEvents = 0;
  let totalNonChildAutoPassChoices = 0;
  let totalDominatedEvents = 0;
  let totalDominatedPairs = 0;
  let totalFakeChoiceEvents = 0;

  for (const ev of events) {
    if (!byGroup[ev.group]) {
      byGroup[ev.group] = {
        total: 0,
        autoPassEvents: 0,
        autoPassChoices: 0,
        nonChildAutoPassEvents: 0,
        nonChildAutoPassChoices: 0,
        dominatedEvents: 0,
        dominatedPairs: 0,
        fakeChoiceEvents: 0,
        sampleIds: []
      };
    }
    const g = byGroup[ev.group]!;
    g.total++;

    const childOnly = isChildhoodOnly(ev);
    let evAutoChoices = 0;
    for (const c of ev.choices) {
      if ((c.difficulty || 0) === 0 && !hasAnyCost(c) && hasAnyPositiveBenefit(c)) {
        evAutoChoices++;
      }
    }
    if (evAutoChoices > 0) {
      g.autoPassEvents++;
      g.autoPassChoices += evAutoChoices;
      totalAutoPassEvents++;
      totalAutoPassChoices += evAutoChoices;
      if (!childOnly) {
        g.nonChildAutoPassEvents++;
        g.nonChildAutoPassChoices += evAutoChoices;
        totalNonChildAutoPassEvents++;
        totalNonChildAutoPassChoices += evAutoChoices;
      }
    }

    let domPairs = 0;
    for (let i = 0; i < ev.choices.length; i++) {
      for (let j = 0; j < ev.choices.length; j++) {
        if (i === j) continue;
        if (isStrictlyDominated(ev.choices[i]!, ev.choices[j]!)) {
          domPairs++;
        }
      }
    }
    if (domPairs > 0) {
      g.dominatedEvents++;
      g.dominatedPairs += domPairs;
      totalDominatedEvents++;
      totalDominatedPairs += domPairs;
      if (g.sampleIds.length < 5) g.sampleIds.push(`${ev.id}[DOM]`);
    }

    const fake = isFakeChoiceEvent(ev.choices);
    if (fake) {
      g.fakeChoiceEvents++;
      totalFakeChoiceEvents++;
      if (g.sampleIds.length < 5) g.sampleIds.push(`${ev.id}[FAKE]`);
    }

    if (groupFilter && ev.group === groupFilter && (domPairs > 0 || fake || (!childOnly && evAutoChoices > 0))) {
      console.log(`  [${ev.group}] ${ev.id} | autoFree=${evAutoChoices} (child=${childOnly}) | dom=${domPairs} | fake=${fake}`);
    }
  }

  console.log('======================================================================================================');
  console.log(`PHASE 2.3 CHOICE BALANCE AUDIT (${events.length} Events Total)`);
  console.log('======================================================================================================');
  console.log(
    'Group                 | Events | AutoFree(All) | AutoFree(12+) | Dominated(Ev/Pr) | FakeChoice'
  );
  console.log('------------------------------------------------------------------------------------------------------');

  for (const [name, g] of Object.entries(byGroup).sort((a, b) => b[1].nonChildAutoPassEvents - a[1].nonChildAutoPassEvents)) {
    console.log(
      [
        name.padEnd(21),
        String(g.total).padStart(6),
        `${g.autoPassEvents}/${g.autoPassChoices}`.padStart(13),
        `${g.nonChildAutoPassEvents}/${g.nonChildAutoPassChoices}`.padStart(13),
        `${g.dominatedEvents}/${g.dominatedPairs}`.padStart(16),
        String(g.fakeChoiceEvents).padStart(10)
      ].join(' | ')
    );
  }

  console.log('------------------------------------------------------------------------------------------------------');
  console.log(
    `TOTAL                 | ${String(events.length).padStart(6)} | ${`${totalAutoPassEvents}/${totalAutoPassChoices}`.padStart(13)} | ${`${totalNonChildAutoPassEvents}/${totalNonChildAutoPassChoices}`.padStart(13)} | ${`${totalDominatedEvents}/${totalDominatedPairs}`.padStart(16)} | ${String(totalFakeChoiceEvents).padStart(10)}`
  );
  console.log('======================================================================================================');

  if (strict && (totalDominatedEvents > 0 || totalFakeChoiceEvents > 0 || totalNonChildAutoPassEvents > 0)) {
    console.error('STRICT AUDIT FAILED: remaining dominated, fake_choice, or non-childhood auto_pass_free choices found.');
    process.exit(1);
  }
}

main();
