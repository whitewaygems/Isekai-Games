import { LifeLogEntry } from '../types/game';
import { TimeEngine } from '../engine/TimeEngine';

export interface SkippedQuietSpan {
  id: string;
  startTick: number;
  endTick: number;
  monthsAdvanced: number;
  stopReason: 'event' | 'milestone' | 'death' | 'cap' | 'paused';
}

export type DisplayLifeLogItem =
  | {
      kind: 'entry';
      id: string;
      category: LifeLogEntry['category'];
      isMajor?: boolean;
      entry: LifeLogEntry;
    }
  | {
      kind: 'folded_quiet';
      id: string;
      category: 'focus';
      isMajor: false;
      span: SkippedQuietSpan;
      entries: LifeLogEntry[];
      ageLabel: string;
      summaryTitle: string;
      summaryDetail: string;
      aggregatedImpacts: string[];
    };

export function isFoldableQuietEntry(entry: LifeLogEntry): boolean {
  return entry.category === 'focus' && !entry.isMajor;
}

function summarizeFoldedEntries(
  span: SkippedQuietSpan,
  entriesDesc: LifeLogEntry[]
): {
  ageLabel: string;
  summaryTitle: string;
  summaryDetail: string;
  aggregatedImpacts: string[];
} {
  // entriesDesc is reverse-chronological (newest first, oldest last)
  const newest = entriesDesc[0];
  const oldest = entriesDesc[entriesDesc.length - 1];
  const count = entriesDesc.length;

  const startYear = oldest.ageYears;
  const endYear = newest.ageYears;
  const ageLabel =
    startYear === endYear
      ? `ปีที่ ${startYear}`
      : `ปีที่ ${startYear}–${endYear}`;

  // Count actual focus titles / tags from skipped entries (never fabricated)
  const focusCounts = new Map<string, number>();
  for (const e of entriesDesc) {
    const label = (e.eventTypeTag || e.title || '').trim();
    if (!label) continue;
    focusCounts.set(label, (focusCounts.get(label) || 0) + 1);
  }
  const sortedFocuses = Array.from(focusCounts.entries()).sort((a, b) => b[1] - a[1]);
  const focusText =
    sortedFocuses.length === 0
      ? 'ดำเนินชีวิตตามปกติ'
      : sortedFocuses.length === 1
      ? `${sortedFocuses[0][0]}ไปเรื่อยๆ`
      : `${sortedFocuses[0][0]} และ ${sortedFocuses[1][0]}`;

  const summaryTitle = `${ageLabel}: เงียบสงบ ${count} เดือน — ${focusText}`;

  const rangeStartAge = TimeEngine.formatLifeAgeFromParts(
    oldest.ageYears,
    oldest.ageMonths,
    oldest.tick
  );
  const rangeEndAge = TimeEngine.formatLifeAgeFromParts(
    newest.ageYears,
    newest.ageMonths,
    newest.tick
  );
  const summaryDetail = `ช่วงอายุ ${rangeStartAge} ถึง ${rangeEndAge} ไม่มีเหตุการณ์สำคัญคั่นกลาง`;

  // Aggregate numeric impacts or preserve top distinct short tags from real entries
  const seenImpacts = new Set<string>();
  const aggregatedImpacts: string[] = [];
  for (const e of entriesDesc) {
    if (!e.impactList) continue;
    for (const imp of e.impactList) {
      const clean = imp.trim();
      if (clean && !seenImpacts.has(clean)) {
        seenImpacts.add(clean);
        aggregatedImpacts.push(clean);
      }
      if (aggregatedImpacts.length >= 4) break;
    }
    if (aggregatedImpacts.length >= 4) break;
  }

  return { ageLabel, summaryTitle, summaryDetail, aggregatedImpacts };
}

/**
 * Pure UI-layer projection that folds contiguous routine quiet focus entries belonging
 * to recorded skip-to-event spans into a single collapsible summary line.
 * Never mutates GameState, state.lifeLog, or RNG.
 */
export function buildFoldedDisplayLifeLogs(
  filteredEntriesDesc: LifeLogEntry[],
  skippedSpans: readonly SkippedQuietSpan[],
  expandedSpanIds: ReadonlySet<string>
): DisplayLifeLogItem[] {
  if (filteredEntriesDesc.length === 0 || skippedSpans.length === 0) {
    return filteredEntriesDesc.map((entry) => ({
      kind: 'entry',
      id: entry.id,
      category: entry.category,
      isMajor: entry.isMajor,
      entry
    }));
  }

  const findMatchingSpan = (tick: number): SkippedQuietSpan | undefined => {
    for (let i = skippedSpans.length - 1; i >= 0; i--) {
      const s = skippedSpans[i];
      if (tick >= s.startTick && tick <= s.endTick) {
        return s;
      }
    }
    return undefined;
  };

  const result: DisplayLifeLogItem[] = [];
  let i = 0;

  while (i < filteredEntriesDesc.length) {
    const entry = filteredEntriesDesc[i];
    const span = isFoldableQuietEntry(entry) ? findMatchingSpan(entry.tick) : undefined;

    if (!span || expandedSpanIds.has(span.id)) {
      result.push({
        kind: 'entry',
        id: entry.id,
        category: entry.category,
        isMajor: entry.isMajor,
        entry
      });
      i += 1;
      continue;
    }

    // Collect contiguous foldable quiet entries inside this exact skip span
    const group: LifeLogEntry[] = [entry];
    let j = i + 1;
    while (j < filteredEntriesDesc.length) {
      const next = filteredEntriesDesc[j];
      if (!isFoldableQuietEntry(next)) break;
      const nextSpan = findMatchingSpan(next.tick);
      if (!nextSpan || nextSpan.id !== span.id) break;
      group.push(next);
      j += 1;
    }

    // Only fold when at least 2 quiet entries can be collapsed together
    if (group.length >= 2) {
      const summary = summarizeFoldedEntries(span, group);
      result.push({
        kind: 'folded_quiet',
        id: `folded_${span.id}_${group[0].tick}_${group[group.length - 1].tick}`,
        category: 'focus',
        isMajor: false,
        span,
        entries: group,
        ...summary
      });
    } else {
      result.push({
        kind: 'entry',
        id: entry.id,
        category: entry.category,
        isMajor: entry.isMajor,
        entry
      });
    }

    i = j;
  }

  return result;
}
