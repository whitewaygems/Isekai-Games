import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  GameState,
  GlobalGameSettings,
  LifeLogEntry
} from '../types/game';
import { TimeEngine } from '../engine/TimeEngine';
import { getChronicleRecap } from '../engine/narrative3/director';
import { Phase99ProceduralNarrativeEngine } from '../engine/Phase99ProceduralNarrativeEngine';
import { buildDynamicStoryJournalReadModel } from '../engine2/narrative/NarrativeRealizationAndTools';
import { NpcProfileModal } from './NpcProfileModal';
import type { ActiveTabId } from './BottomControlDock';
import { getCurrentGoalSummary, getTabUnlockStatus } from '../engine/ProgressiveDisclosure';
import {
  DisplayLifeLogItem,
  SkippedQuietSpan,
  buildFoldedDisplayLifeLogs
} from '../utils/quietMonthFold';

const EMPTY_EXPANDED_SPANS: ReadonlySet<string> = new Set();

interface EventAndLogCenterProps {
  state: GameState;
  settings?: GlobalGameSettings;
  skippedQuietSpans?: SkippedQuietSpan[];
  isSkippingToEvent?: boolean;
  onOpenStatsPopup: () => void;
  onSelectTab?: (tab: ActiveTabId) => void;
  onReadingChange: (open: boolean) => void;
  onRespondToOpportunity?: (opportunityId: string, decision: 'ACCEPT' | 'DECLINE') => void;
}

type LogFilterTab =
  | 'all'
  | 'life'
  | 'major'
  | 'npc'
  | 'guild'
  | 'kingdom'
  | 'gate'
  | 'world_events';

type StoryJournalCategory =
  | 'เรื่องราวชีวิตของฉัน'
  | 'เรื่องราวที่กำลังดำเนินอยู่'
  | 'บุคคลสำคัญ'
  | 'โอกาสที่เปิดอยู่'
  | 'โครงการและภารกิจ'
  | 'คำสัญญา'
  | 'เหตุการณ์ที่ยังไม่คลี่คลาย'
  | 'เรื่องราวที่สิ้นสุดแล้ว'
  | 'ประวัติศาสตร์โลก';

const STORY_JOURNAL_CATEGORIES: Array<{ id: StoryJournalCategory; icon: string }> = [
  { id: 'เรื่องราวชีวิตของฉัน', icon: '📖' },
  { id: 'เรื่องราวที่กำลังดำเนินอยู่', icon: '🧭' },
  { id: 'บุคคลสำคัญ', icon: '👥' },
  { id: 'โอกาสที่เปิดอยู่', icon: '✨' },
  { id: 'โครงการและภารกิจ', icon: '🎯' },
  { id: 'คำสัญญา', icon: '🤝' },
  { id: 'เหตุการณ์ที่ยังไม่คลี่คลาย', icon: '⏳' },
  { id: 'เรื่องราวที่สิ้นสุดแล้ว', icon: '🏛️' },
  { id: 'ประวัติศาสตร์โลก', icon: '🌍' }
];

interface LogEntryRowProps {
  entry: LifeLogEntry;
  isIsekai: boolean;
  isLatest: boolean;
  disableAnim: boolean;
  onInspectNpc?: (npcId: string) => void;
}

const getCategoryMeta = (cat: LifeLogEntry['category'], isIsekai: boolean) => {
  switch (cat) {
    case 'focus':
      return {
        label: 'ชีวิตประจำเดือน',
        icon: isIsekai ? '✦' : '◈',
        badgeClass: isIsekai
          ? 'bg-[#7549F8]/10 text-[#5829E0] border-[#7549F8]/25'
          : 'bg-[#3578FF]/20 text-[#9EC5FF] border-[#3578FF]/40'
      };
    case 'choice':
      return {
        label: 'การตัดสินใจ',
        icon: '⚖️',
        badgeClass: isIsekai
          ? 'bg-[#FFC857]/25 text-[#945600] border-[#FFC857]/60'
          : 'bg-[#27E5FF]/20 text-[#27E5FF] border-[#27E5FF]/50'
      };
    case 'milestone':
      return {
        label: 'ก้าวสำคัญของชีวิต',
        icon: '👑',
        badgeClass: isIsekai
          ? 'bg-[#7549F8]/20 text-[#5829E0] border-[#7549F8]/50'
          : 'bg-[#8B5CF6]/25 text-[#E0C8FF] border-[#BC8CFF]/50'
      };
    case 'rank':
      return {
        label: 'เลื่อนแรงก์',
        icon: '⚔️',
        badgeClass: 'bg-[#37D9A0]/20 text-[#0F8A5F] dark:text-[#37D9A0] border-[#37D9A0]/50'
      };
    case 'career':
      return {
        label: 'สายอาชีพ',
        icon: '📜',
        badgeClass: isIsekai
          ? 'bg-[#55C8FF]/20 text-[#0969A3] border-[#55C8FF]/50'
          : 'bg-[#3578FF]/25 text-[#9EC5FF] border-[#3578FF]/50'
      };
    case 'world':
      return {
        label: 'ความเคลื่อนไหวโลก',
        icon: '🌐',
        badgeClass: isIsekai
          ? 'bg-[#8B5CF6]/20 text-[#5829E0] border-[#8B5CF6]/45'
          : 'bg-[#BC8CFF]/20 text-[#E2C9FF] border-[#BC8CFF]/50'
      };
    case 'combat':
      return {
        label: isIsekai ? 'ดันเจี้ยน' : 'เรดเกต',
        icon: '🛡️',
        badgeClass: 'bg-rose-500/20 text-rose-600 dark:text-rose-300 border-rose-500/40'
      };
    case 'npc':
    case 'relationship':
      return {
        label: 'สายสัมพันธ์',
        icon: '🤝',
        badgeClass: 'bg-pink-500/15 text-pink-600 dark:text-pink-300 border-pink-500/35'
      };
    default:
      return {
        label: 'เหตุการณ์',
        icon: '✨',
        badgeClass: isIsekai
          ? 'bg-[#7549F8]/15 text-[#5829E0] border-[#7549F8]/35'
          : 'bg-[#27E5FF]/15 text-[#27E5FF] border-[#27E5FF]/35'
      };
  }
};

const LogEntryRow: React.FC<LogEntryRowProps> = React.memo(
  ({ entry, isIsekai, isLatest, disableAnim, onInspectNpc }) => {
    const meta = getCategoryMeta(entry.category, isIsekai);
    const isRoutineMonthly = entry.category === 'focus' && !entry.isMajor;
    const isWorldEvent = entry.category === 'world';
    const isMajorOrMilestone =
      Boolean(entry.isMajor) ||
      entry.category === 'choice' ||
      entry.category === 'milestone' ||
      entry.category === 'rank';

    if (isRoutineMonthly) {
      return (
        <div
          className={`flex items-start gap-2.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm transition-colors ${
            isLatest
              ? isIsekai
                ? 'bg-[#7549F8]/10 text-[#1E1438] font-medium'
                : 'bg-[#27E5FF]/10 text-[#F0F7FF] font-medium'
              : isIsekai
              ? 'text-[#433566] hover:bg-[#7549F8]/5'
              : 'text-[#B8D0F8] hover:bg-white/5'
          }`}
        >
          <span
            className={`font-mono-num text-[11px] sm:text-xs font-bold px-1.5 py-0.5 rounded shrink-0 ${
              isIsekai
                ? 'bg-[#E9DFFF] text-[#5829E0]'
                : 'bg-[#1A2B5E] text-[#27E5FF]'
            }`}
          >
            อายุ {TimeEngine.formatLifeAgeFromParts(entry.ageYears, entry.ageMonths, entry.tick)}
          </span>

          <div className="min-w-0 flex-1 leading-snug">
            <span>{entry.outcomeText || entry.detail}</span>
            {entry.impactList && entry.impactList.length > 0 && (
              <span
                className={`ml-2 font-mono-num text-[11px] font-semibold ${
                  isIsekai ? 'text-[#0F8A5F]' : 'text-[#37D9A0]'
                }`}
              >
                ({entry.impactList.join(', ')})
              </span>
            )}
          </div>
        </div>
      );
    }

    const cardStyle = isMajorOrMilestone
      ? isIsekai
        ? 'bg-gradient-to-r from-white via-[#FDFBFF] to-[#F3ECFF] border-l-4 border-l-[#7549F8] border border-[#7549F8]/30 shadow-sm text-[#1E1438]'
        : 'bg-gradient-to-r from-[#162654] via-[#13224A] to-[#1A265A] border-l-4 border-l-[#27E5FF] border border-[#27E5FF]/40 shadow-sm text-[#F0F7FF]'
      : isWorldEvent
      ? isIsekai
        ? 'bg-[#F1EAFF]/90 border border-[#8B5CF6]/35 text-[#1E1438]'
        : 'bg-[#1A1F4D]/90 border border-[#BC8CFF]/40 text-[#F0F7FF]'
      : isIsekai
      ? 'bg-white/85 border border-[#7549F8]/20 text-[#1E1438]'
      : 'bg-[#122047]/85 border border-[#3578FF]/30 text-[#F0F7FF]';

    return (
      <article
        className={`rounded-xl p-3 sm:p-3.5 text-xs sm:text-sm space-y-1.5 ${cardStyle} ${
          !disableAnim && isLatest ? 'animate-fade-in' : ''
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className={`font-mono-num text-xs font-bold px-2 py-0.5 rounded-md ${
                isIsekai
                  ? 'bg-[#7549F8] text-white'
                  : 'bg-[#27E5FF] text-[#09122C]'
              }`}
            >
              อายุ {TimeEngine.formatLifeAgeFromParts(entry.ageYears, entry.ageMonths, entry.tick)}
            </span>
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md border ${meta.badgeClass}`}
            >
              <span>{meta.icon}</span>
              <span>{entry.eventTypeTag || meta.label}</span>
            </span>
            {entry.relatedNpcId && entry.relatedNpcName && onInspectNpc && (
              <button
                type="button"
                onClick={() => onInspectNpc(entry.relatedNpcId!)}
                className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md border transition-colors ${
                  isIsekai
                    ? 'bg-[#E9DFFF] hover:bg-[#DDD0FF] text-[#4B23C9] border-[#7549F8]/30'
                    : 'bg-[#172A5E] hover:bg-[#1F3778] text-[#27E5FF] border-[#27E5FF]/40'
                }`}
              >
                <span>👤 {entry.relatedNpcName}</span>
              </button>
            )}
          </div>

          {isMajorOrMilestone && (
            <span
              className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                isIsekai
                  ? 'bg-[#FFC857]/30 text-[#8F5200]'
                  : 'bg-[#8B5CF6]/30 text-[#E2C9FF]'
              }`}
            >
              เหตุการณ์สำคัญ
            </span>
          )}
        </div>

        <div className="font-bold text-sm sm:text-base leading-snug">
          {entry.title}
        </div>

        {entry.decisionText && (
          <div
            className={`text-xs px-2.5 py-1 rounded-lg border ${
              isIsekai
                ? 'bg-[#F7F2FF] border-[#7549F8]/20 text-[#433566]'
                : 'bg-[#0B1430]/70 border-[#27E5FF]/20 text-[#9EC5FF]'
            }`}
          >
            <span className="font-semibold">ทางเลือกที่ตัดสินใจ: </span>
            <span>{entry.decisionText}</span>
          </div>
        )}

        <div
          className={`leading-relaxed ${
            isIsekai ? 'text-[#312450]' : 'text-[#D6E6FF]'
          }`}
        >
          {entry.outcomeText || entry.detail}
        </div>

        {entry.impactList && entry.impactList.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {entry.impactList.map((imp, idx) => (
              <span
                key={idx}
                className={`font-mono-num text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                  isIsekai
                    ? 'bg-[#37D9A0]/15 text-[#0C7A53] border border-[#37D9A0]/35'
                    : 'bg-[#37D9A0]/15 text-[#37D9A0] border border-[#37D9A0]/35'
                }`}
              >
                {imp}
              </span>
            ))}
          </div>
        )}
      </article>
    );
  }
);

interface FoldedQuietRowProps {
  item: Extract<DisplayLifeLogItem, { kind: 'folded_quiet' }>;
  isIsekai: boolean;
  isExpanded: boolean;
  onToggle: () => void;
}

const FoldedQuietRow: React.FC<FoldedQuietRowProps> = React.memo(
  ({ item, isIsekai, isExpanded, onToggle }) => {
    const surface = isIsekai
      ? 'bg-[#F6F2FF]/85 border-[#7549F8]/20 text-[#2E2052] hover:bg-white/95'
      : 'bg-[#0F1B3E]/85 border-[#5886CE]/30 text-[#D6E6FF] hover:bg-[#142452]';

    return (
      <article className={`rounded-xl border transition-colors ${surface}`}>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isExpanded}
          className="w-full min-h-[44px] px-3 py-2 text-left flex items-center justify-between gap-2"
        >
          <div className="min-w-0 flex-1">
            <div className="text-xs sm:text-sm font-bold leading-snug truncate">
              {item.summaryTitle}
            </div>
            <div className="text-[11px] opacity-75 truncate mt-0.5">
              {item.summaryDetail}
            </div>
          </div>
          <span
            className={`text-[11px] font-bold shrink-0 whitespace-nowrap ${
              isIsekai ? 'text-[#5829E0]' : 'text-[#27E5FF]'
            }`}
          >
            {isExpanded ? 'พับเก็บ ▴' : `ดู ${item.entries.length} ด. ▾`}
          </span>
        </button>

        {isExpanded && (
          <div
            className={`px-3 pb-2.5 pt-1.5 border-t space-y-1.5 ${
              isIsekai ? 'border-[#7549F8]/15' : 'border-[#5886CE]/25'
            }`}
          >
            {item.entries.map((sub) => (
              <div
                key={sub.id}
                className="text-xs leading-relaxed flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5"
              >
                <span className="font-mono-num font-bold opacity-80 shrink-0">
                  อายุ {TimeEngine.formatLifeAgeFromParts(sub.ageYears, sub.ageMonths, sub.tick)}
                </span>
                <span aria-hidden="true" className="opacity-45">·</span>
                <span className="font-semibold">{sub.title}</span>
                {sub.detail && (
                  <>
                    <span aria-hidden="true" className="opacity-45">—</span>
                    <span className="opacity-80">{sub.detail}</span>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </article>
    );
  }
);

export interface VirtualWindowRange {
  startIndex: number;
  endIndex: number;
  topSpacerPx: number;
  bottomSpacerPx: number;
  totalHeightPx: number;
  renderedNodeCount: number;
}

/**
 * Pure helper exported for deterministic headless & unit testing of Life Log Virtualization
 * across 1,000 / 10,000 / 50,000 / 100,000 entries with variable heights.
 */
export function computeVirtualizedLogWindow(
  entries: ReadonlyArray<Pick<LifeLogEntry, 'id' | 'category' | 'isMajor'>>,
  scrollTopPx: number,
  viewportHeightPx: number,
  measuredHeights?: ReadonlyMap<string, number>,
  overscanCount = 6
): VirtualWindowRange {
  const count = entries.length;
  if (count === 0) {
    return {
      startIndex: 0,
      endIndex: -1,
      topSpacerPx: 0,
      bottomSpacerPx: 0,
      totalHeightPx: 0,
      renderedNodeCount: 0,
    };
  }

  const estimateHeight = (entry: Pick<LifeLogEntry, 'id' | 'category' | 'isMajor'>): number => {
    const measured = measuredHeights?.get(entry.id);
    if (measured && measured > 20) return measured;
    const isRoutine = entry.category === 'focus' && !entry.isMajor;
    return isRoutine ? 56 : 148;
  };

  const offsets = new Float64Array(count + 1);
  offsets[0] = 0;
  for (let i = 0; i < count; i++) {
    offsets[i + 1] = offsets[i] + estimateHeight(entries[i]);
  }
  const totalHeightPx = offsets[count];
  const clampedScrollTop = Math.max(0, Math.min(scrollTopPx, Math.max(0, totalHeightPx - viewportHeightPx)));

  // Binary search first item whose bottom edge > clampedScrollTop
  let low = 0;
  let high = count - 1;
  while (low < high) {
    const mid = (low + high) >>> 1;
    if (offsets[mid + 1] <= clampedScrollTop) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  const firstVisible = low;

  // Find last item whose top edge < clampedScrollTop + viewportHeightPx
  const bottomEdge = clampedScrollTop + Math.max(240, viewportHeightPx);
  let lastVisible = firstVisible;
  while (lastVisible + 1 < count && offsets[lastVisible + 1] < bottomEdge) {
    lastVisible += 1;
  }

  const startIndex = Math.max(0, firstVisible - overscanCount);
  const endIndex = Math.min(count - 1, lastVisible + overscanCount);
  const topSpacerPx = offsets[startIndex];
  const bottomSpacerPx = Math.max(0, totalHeightPx - offsets[endIndex + 1]);

  return {
    startIndex,
    endIndex,
    topSpacerPx,
    bottomSpacerPx,
    totalHeightPx,
    renderedNodeCount: endIndex >= startIndex ? endIndex - startIndex + 1 : 0,
  };
}

export const EventAndLogCenter: React.FC<EventAndLogCenterProps> = ({
  state,
  settings,
  skippedQuietSpans = [],
  isSkippingToEvent = false,
  onOpenStatsPopup,
  onReadingChange,
  onRespondToOpportunity,
  onSelectTab,
}) => {
  const [logFilter, setLogFilter] = useState<LogFilterTab>('all');
  const [scrollMode, setScrollMode] = useState<'FOLLOW_LATEST' | 'READING_HISTORY'>('FOLLOW_LATEST');
  const [newEntriesWhileReading, setNewEntriesWhileReading] = useState<number>(0);
  const [scrollTopPx, setScrollTopPx] = useState<number>(0);
  const [viewportHeightPx, setViewportHeightPx] = useState<number>(520);
  const [inspectNpcId, setInspectNpcId] = useState<string | null>(null);
  const [showStoryJournalModal, setShowStoryJournalModal] = useState<boolean>(false);
  const [expandedFoldedIds, setExpandedFoldedIds] = useState<Set<string>>(() => new Set());
  const [activeJournalCategory, setActiveJournalCategory] =
    useState<StoryJournalCategory>('เรื่องราวชีวิตของฉัน');

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const measuredHeightsRef = useRef<Map<string, number>>(new Map());
  const lastTopEntryIdRef = useRef<string | null>(null);
  const lastFilteredCountRef = useRef<number>(0);

  const toggleFoldedGroup = (id: string) => {
    setExpandedFoldedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    measuredHeightsRef.current.delete(id);
  };

  const isFollowingLatest = scrollMode === 'FOLLOW_LATEST';

  const { lifeLog, character, playbackMode, speedMultiplier } = state;
  const isIsekai =
    settings?.themeMode === 'isekai'
      ? true
      : settings?.themeMode === 'hunter'
      ? false
      : character.world === 'isekai';
  const disableAnim =
    speedMultiplier >= 8 ||
    settings?.animationsEnabled === false ||
    settings?.reducedMotion === true;
  const inspectedNpc = inspectNpcId
    ? state.npcs.find((n) => n.id === inspectNpcId) || null
    : null;

  const reading = showStoryJournalModal || Boolean(inspectedNpc);
  React.useLayoutEffect(() => {
    if (!reading) return;
    onReadingChange(true);
    return () => onReadingChange(false);
  }, [reading, onReadingChange]);
  const recap = showStoryJournalModal ? getChronicleRecap(state) : [];

  const storyJournalVM = useMemo(
    () => Phase99ProceduralNarrativeEngine.buildStoryJournalViewModel(state),
    [
      state.tick,
      state.character.ageMonths,
      state.lifeLog.length,
      state.phase99Narrative?.storyThreads.length,
      state.phase99Narrative?.narrativeMemories.length,
      showStoryJournalModal
    ]
  );

  // Phase 11.2: Strictly read-only Dynamic Story Journal model (zero state mutation, zero future spoilers)
  const dynamicJournal2 = useMemo(
    () => (showStoryJournalModal ? buildDynamicStoryJournalReadModel(state) : null),
    [
      state.tick,
      state.character.ageMonths,
      state.engine2?.stateRevision,
      state.engine2?.infiniteNarrative,
      showStoryJournalModal
    ]
  );

  // Reverse-chronological order (newest at top -> oldest at bottom)
  const filteredLogs = useMemo(() => {
    return lifeLog.filter((entry) => {
      if (
        settings?.hideMinorLogDetails &&
        entry.category === 'focus' &&
        !entry.isMajor
      ) {
        return false;
      }
      const nc = entry.newsFilterCategory || entry.newsCategory;
      if (logFilter === 'all') return true;
      if (logFilter === 'life')
        return (
          nc === 'Life' ||
          entry.category === 'focus' ||
          entry.category === 'choice' ||
          entry.category === 'milestone' ||
          entry.category === 'career' ||
          entry.category === 'rank'
        );
      if (logFilter === 'major')
        return Boolean(entry.isMajor) || entry.category === 'milestone' || entry.category === 'choice';
      if (logFilter === 'npc')
        return (
          nc === 'NPC' ||
          entry.category === 'npc' ||
          entry.category === 'relationship'
        );
      if (logFilter === 'guild')
        return (
          nc === 'Guild' ||
          (entry.category === 'world' && (entry.title.includes('กิลด์') || entry.detail.includes('กิลด์')))
        );
      if (logFilter === 'kingdom')
        return (
          nc === 'Kingdom' ||
          (entry.category === 'world' &&
            (entry.title.includes('อาณาจักร') ||
              entry.title.includes('สงคราม') ||
              entry.title.includes('สนธิสัญญา')))
        );
      if (logFilter === 'gate')
        return (
          nc === 'Gate' ||
          entry.category === 'combat' ||
          (entry.category === 'world' &&
            (entry.title.includes('เกต') || entry.title.includes('ดันเจี้ยน')))
        );
      if (logFilter === 'world_events')
        return nc === 'World Events' || entry.category === 'world';
      return true;
    });
  }, [lifeLog, logFilter, settings?.hideMinorLogDetails]);

  const displayLogs = useMemo(
    () => buildFoldedDisplayLifeLogs(filteredLogs, skippedQuietSpans, EMPTY_EXPANDED_SPANS),
    [filteredLogs, skippedQuietSpans]
  );

  // Measure viewport height
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const updateHeight = () => {
      if (el.clientHeight > 0) {
        setViewportHeightPx(el.clientHeight);
      }
    };
    updateHeight();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateHeight);
      ro.observe(el);
      return () => ro.disconnect();
    }
  }, []);

  // Smart Scroll State & Scroll Position Preservation when new logs arrive
  useEffect(() => {
    const currentTopId = displayLogs[0]?.id ?? null;
    const prevTopId = lastTopEntryIdRef.current;

    if (currentTopId && prevTopId && currentTopId !== prevTopId) {
      let prependedCount = displayLogs.findIndex((e) => e.id === prevTopId);
      if (prependedCount < 0) {
        prependedCount = Math.max(1, displayLogs.length - lastFilteredCountRef.current);
      }

      if (!isFollowingLatest && prependedCount > 0) {
        // Player is reading older history: count exact new entries and anchor scrollTop so view doesn't jump
        setNewEntriesWhileReading((prev) => prev + prependedCount);
        let addedHeightPx = 0;
        for (let i = 0; i < prependedCount; i++) {
          const item = displayLogs[i];
          if (!item) continue;
          const m = measuredHeightsRef.current.get(item.id);
          addedHeightPx += m && m > 20 ? m : item.category === 'focus' && !item.isMajor ? 56 : 148;
        }
        const el = scrollContainerRef.current;
        if (el && addedHeightPx > 0) {
          isProgrammaticScrollRef.current = true;
          const nextScroll = el.scrollTop + addedHeightPx;
          el.scrollTop = nextScroll;
          setScrollTopPx(nextScroll);
          window.setTimeout(() => {
            isProgrammaticScrollRef.current = false;
          }, 40);
        }
      } else if (isFollowingLatest && settings?.autoScrollLifeLog !== false) {
        const el = scrollContainerRef.current;
        if (el && el.scrollTop > 0) {
          isProgrammaticScrollRef.current = true;
          el.scrollTop = 0;
          setScrollTopPx(0);
          window.setTimeout(() => {
            isProgrammaticScrollRef.current = false;
          }, 40);
        }
      }
    }

    lastTopEntryIdRef.current = currentTopId;
    lastFilteredCountRef.current = displayLogs.length;
  }, [displayLogs, isFollowingLatest, settings?.autoScrollLifeLog]);

  // Compute virtualized viewport slice
  const virtualWindow = useMemo(
    () =>
      computeVirtualizedLogWindow(
        displayLogs,
        scrollTopPx,
        viewportHeightPx,
        measuredHeightsRef.current,
        6
      ),
    [displayLogs, scrollTopPx, viewportHeightPx, expandedFoldedIds]
  );

  const visibleSlice = useMemo(() => {
    if (displayLogs.length === 0 || virtualWindow.endIndex < virtualWindow.startIndex) {
      return [];
    }
    return displayLogs.slice(virtualWindow.startIndex, virtualWindow.endIndex + 1);
  }, [displayLogs, virtualWindow.startIndex, virtualWindow.endIndex]);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const currentScrollTop = el.scrollTop;
    setScrollTopPx(currentScrollTop);

    if (isProgrammaticScrollRef.current) return;

    // If user scrolls down away from top, switch to READING_HISTORY mode
    if (currentScrollTop > 65) {
      if (scrollMode !== 'READING_HISTORY') {
        setScrollMode('READING_HISTORY');
      }
    } else {
      if (scrollMode !== 'FOLLOW_LATEST') {
        setScrollMode('FOLLOW_LATEST');
        setNewEntriesWhileReading(0);
      }
    }
  };

  const scrollToLatest = () => {
    setScrollMode('FOLLOW_LATEST');
    setNewEntriesWhileReading(0);
    setScrollTopPx(0);
    const el = scrollContainerRef.current;
    if (el) {
      isProgrammaticScrollRef.current = true;
      el.scrollTop = 0;
      window.setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 60);
    }
  };

  const containerSurface = isIsekai
    ? 'bg-white/80 border-[#7549F8]/25 text-[#1E1438] shadow-lg shadow-[#7549F8]/10'
    : 'bg-[#101D43]/90 border-[#27E5FF]/30 text-[#F0F7FF] shadow-lg shadow-[#060C1F]/60';

  const headerStripSurface = isIsekai
    ? 'bg-gradient-to-r from-[#E9DFFF]/90 to-[#DFF4FF]/90 border-b border-[#7549F8]/20'
    : 'bg-gradient-to-r from-[#152657]/95 to-[#1D1B4E]/95 border-b border-[#27E5FF]/25';

  return (
    <section
      className={`flex-1 min-h-0 w-full max-w-5xl mx-auto flex flex-col rounded-2xl border overflow-hidden relative ${containerSurface}`}
    >
      {/* Compact Journal Header + Current Goal + Clean Filter Bar */}
      <div className={`shrink-0 px-3 sm:px-4 py-2 flex flex-col gap-2 ${headerStripSurface}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-base" aria-hidden="true">{isIsekai ? '📖' : '💠'}</span>
            <h2
              className={`text-sm sm:text-base font-bold truncate ${
                isIsekai ? 'text-[#4B23C9]' : 'text-[#27E5FF]'
              }`}
            >
              บันทึกชีวิต
            </h2>
            {isSkippingToEvent ? (
              <span
                className={`text-[11px] font-bold whitespace-nowrap ${
                  isIsekai ? 'text-[#8F5200]' : 'text-amber-300'
                }`}
              >
                · กำลังข้ามเดือนว่าง
              </span>
            ) : playbackMode === 'RUNNING' ? (
              <span
                className={`text-[11px] font-bold whitespace-nowrap ${
                  isIsekai ? 'text-[#096A48]' : 'text-[#37D9A0]'
                }`}
              >
                · ออโต้ ×{speedMultiplier}
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowStoryJournalModal(true)}
              className={`min-h-[40px] px-2.5 py-1 rounded-xl text-xs font-bold border transition-colors flex items-center gap-1 whitespace-nowrap ${
                isIsekai
                  ? 'bg-[#6739D3] border-[#6739D3] text-white hover:bg-[#572EC0]'
                  : 'bg-[#27E5FF]/20 border-[#27E5FF]/50 text-[#27E5FF] hover:bg-[#27E5FF]/30'
              }`}
            >
              <span>📚 เรื่องราว</span>
              {storyJournalVM.ongoingThreads.length > 0 && (
                <span className="font-mono-num text-[11px] opacity-90">
                  ({storyJournalVM.ongoingThreads.length})
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Current Goal Strip (Answers "What am I playing toward right now?") */}
        {(() => {
          const goal = getCurrentGoalSummary(state);
          const canJumpToGoal =
            Boolean(onSelectTab) &&
            Boolean(goal.targetTab) &&
            getTabUnlockStatus(state, goal.targetTab!).unlocked;
          return (
            <div
              className={`px-3 py-2 rounded-xl border flex items-center justify-between gap-2 ${
                isIsekai
                  ? 'bg-white/85 border-[#7549F8]/20 text-[#2B1B54]'
                  : 'bg-[#0B1430]/75 border-[#27E5FF]/25 text-[#E8F2FF]'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold opacity-75">
                  🎯 {goal.kickerTh}
                </div>
                <div className="text-xs sm:text-sm font-extrabold leading-snug truncate">
                  {goal.titleTh}
                </div>
                <div className="text-[11px] opacity-80 leading-snug line-clamp-1">
                  {goal.detailTh}
                </div>
              </div>
              {canJumpToGoal && goal.targetTab && (
                <button
                  type="button"
                  onClick={() => onSelectTab?.(goal.targetTab!)}
                  className={`min-h-[38px] px-2.5 rounded-lg text-xs font-bold shrink-0 whitespace-nowrap ${
                    isIsekai
                      ? 'bg-[#F1E8FF] text-[#5829E0] hover:bg-[#E5D6FF]'
                      : 'bg-[#172A5E] text-[#27E5FF] hover:bg-[#1F3778]'
                  }`}
                >
                  ไปดู ›
                </button>
              )}
            </div>
          );
        })()}

        {/* Filter Tabs (Progressive Disclosure: show advanced world filters once relevant) */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
          {(
            [
              { id: 'all', label: 'ทั้งหมด', unlocked: true },
              { id: 'life', label: 'ชีวิต', unlocked: true },
              { id: 'major', label: 'สำคัญ', unlocked: true },
              { id: 'npc', label: 'ผู้คน', unlocked: true },
              { id: 'world_events', label: 'ข่าวโลก', unlocked: true },
              { id: 'gate', label: isIsekai ? 'ดันเจี้ยน' : 'เกต', unlocked: getTabUnlockStatus(state, 'dungeon').unlocked },
              { id: 'guild', label: 'องค์กร', unlocked: getTabUnlockStatus(state, 'organization').unlocked },
              { id: 'kingdom', label: 'อาณาจักร', unlocked: getTabUnlockStatus(state, 'world_story').unlocked }
            ] as const
          )
            .filter((tab) => tab.unlocked)
            .map((tab) => {
              const active = logFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLogFilter(tab.id)}
                  className={`min-h-[38px] px-2.5 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? isIsekai
                        ? 'bg-[#6739D3] text-white'
                        : 'bg-[#27E5FF] text-[#09122C]'
                      : isIsekai
                      ? 'bg-white/65 text-[#53447A] hover:bg-white'
                      : 'bg-[#0B1430]/55 text-[#9EC5FF] hover:bg-[#0B1430]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
        </div>
      </div>

      {/* Main Scrollable Virtualized Timeline Container (flex: 1, min-height: 0) — Newest at top */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className={`flex-1 min-h-0 overflow-y-auto px-2.5 sm:px-4 py-2.5 custom-scrollbar ${
          settings?.fontSize === 'large'
            ? 'text-base'
            : settings?.fontSize === 'small'
            ? 'text-xs'
            : 'text-sm'
        }`}
      >
        {displayLogs.length === 0 ? (
          <div
            className={`h-full flex flex-col items-center justify-center text-center py-12 text-xs sm:text-sm ${
              isIsekai ? 'text-[#6A5A94]' : 'text-[#84A7E0]'
            }`}
          >
            <div className="text-2xl mb-2">{isIsekai ? '✨' : '💠'}</div>
            <p className="font-semibold">ยังไม่มีบันทึกเหตุการณ์ในหมวดหมู่นี้</p>
            <p className="text-xs opacity-80 mt-1">
              กดปุ่ม "⏭ เหตุการณ์", "+1 เดือน" หรือ "▶ ออโต้" ด้านล่างเพื่อเริ่มต้นเส้นทางชีวิต
            </p>
          </div>
        ) : (
          <div className="relative w-full">
            {virtualWindow.topSpacerPx > 0 && (
              <div style={{ height: `${virtualWindow.topSpacerPx}px` }} aria-hidden="true" />
            )}

            <div className="space-y-2">
              {visibleSlice.map((item, idx) => {
                const absoluteIndex = virtualWindow.startIndex + idx;
                return (
                  <div
                    key={item.id}
                    ref={(node) => {
                      if (node) {
                        const h = node.offsetHeight;
                        if (h > 20) {
                          measuredHeightsRef.current.set(item.id, h + 8);
                        }
                      }
                    }}
                  >
                    {item.kind === 'folded_quiet' ? (
                      <FoldedQuietRow
                        item={item}
                        isIsekai={isIsekai}
                        isExpanded={expandedFoldedIds.has(item.id)}
                        onToggle={() => toggleFoldedGroup(item.id)}
                      />
                    ) : (
                      <LogEntryRow
                        entry={item.entry}
                        isIsekai={isIsekai}
                        isLatest={absoluteIndex === 0}
                        disableAnim={disableAnim}
                        onInspectNpc={(id) => setInspectNpcId(id)}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {virtualWindow.bottomSpacerPx > 0 && (
              <div style={{ height: `${virtualWindow.bottomSpacerPx}px` }} aria-hidden="true" />
            )}
          </div>
        )}
      </div>

      {/* Floating "↑ กลับสู่เหตุการณ์ล่าสุด" Button when user scrolls down to read older history (READING_HISTORY mode) */}
      {!isFollowingLatest && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20">
          <button
            type="button"
            onClick={scrollToLatest}
            className={`min-h-[44px] min-w-[44px] px-4 py-2 rounded-full font-bold text-xs sm:text-sm shadow-xl border flex items-center gap-2 transition-transform active:scale-95 ${
              isIsekai
                ? 'bg-[#7549F8] text-white border-white/40 shadow-[#7549F8]/40'
                : 'bg-[#27E5FF] text-[#09122C] border-white/40 shadow-[#27E5FF]/40'
            }`}
          >
            <span>↑ กลับสู่เหตุการณ์ล่าสุด</span>
            {newEntriesWhileReading > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-400 text-stone-950">
                +{newEntriesWhileReading} รายการใหม่
              </span>
            )}
            <span className="font-mono-num text-[11px] opacity-90">
              (อายุ {TimeEngine.formatLifeAge(character.ageMonths)})
            </span>
          </button>
        </div>
      )}

      {/* Phase 9.9: 9-Category Story Journal Modal */}
      {showStoryJournalModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
          onClick={() => setShowStoryJournalModal(false)}
        >
          <div
            className="bg-slate-950 border border-indigo-500/40 rounded-2xl max-w-3xl w-full p-4 sm:p-5 max-h-[86vh] flex flex-col shadow-2xl text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3 mb-3">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-amber-300">
                  📚 สมุดเรื่องราว
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  ธีมหลักปัจจุบัน: <strong className="text-cyan-300">{storyJournalVM.myLifeStory.themeTh}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowStoryJournalModal(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
              >
                ปิดหน้าต่าง
              </button>
            </div>

            {/* 9 Category Selector (Phase 11.2 Section 34 Exact Categories) */}
            <div className="flex flex-wrap gap-1.5 pb-3 border-b border-white/10 mb-3">
              {STORY_JOURNAL_CATEGORIES.map((cat) => {
                const isAct = activeJournalCategory === cat.id;
                const badgeCount =
                  cat.id === 'โอกาสที่เปิดอยู่'
                    ? dynamicJournal2?.categories.openOpportunities.length || 0
                    : cat.id === 'เรื่องราวที่กำลังดำเนินอยู่'
                    ? (dynamicJournal2?.categories.ongoingStories.length || 0) +
                      storyJournalVM.ongoingThreads.length
                    : cat.id === 'เหตุการณ์ที่ยังไม่คลี่คลาย'
                    ? dynamicJournal2?.categories.unresolvedSituations.length || 0
                    : 0;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveJournalCategory(cat.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                      isAct
                        ? 'bg-indigo-600 text-white shadow'
                        : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-white/10'
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.id}</span>
                    {badgeCount > 0 && (
                      <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-400 text-slate-950 font-extrabold">
                        {badgeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Category Content Body (Strictly Read-Only on Render; zero hidden spoilers) */}
            <div className="flex-1 min-h-0 overflow-y-auto space-y-2.5 pr-1 text-xs sm:text-sm">
              {/* 1. เรื่องราวชีวิตของฉัน */}
              {activeJournalCategory === 'เรื่องราวชีวิตของฉัน' && (
                <div className="space-y-3">
                  {recap.length > 0 && (
                    <section className="rounded-xl bg-slate-900 border border-indigo-400/30 px-3.5 py-3">
                      <h4 className="text-amber-200 font-bold mb-2">ทางที่ฉันเลือก · {recap.length} เรื่อง</h4>
                      {recap.map((entry, index) => (
                        <details key={entry.id} open={index === 0} className="border-t border-white/10 py-2">
                          <summary className="cursor-pointer py-1 font-semibold">
                            {entry.title}{entry.npc && <span className="text-cyan-200"> · {entry.npc}</span>}
                            <span className="ml-2 text-xs text-slate-400">{entry.conclusion ? 'จบแล้ว' : 'เคยเลือกไว้'}</span>
                          </summary>
                          <p className="text-slate-300 leading-relaxed">คุณเลือก “{entry.choice}”</p>
                          {entry.conclusion && <p className="mt-1 text-emerald-200 leading-relaxed">{entry.conclusion}</p>}
                        </details>
                      ))}
                    </section>
                  )}
                  <div className="p-3.5 rounded-xl bg-indigo-950/50 border border-indigo-500/40 space-y-1.5">
                    <div className="text-xs text-indigo-300 font-bold">
                      เรื่องหลักในชีวิต
                    </div>
                    <div className="text-base font-bold text-amber-300">
                      {dynamicJournal2?.personalMainStory.activeThemeTitleTh || storyJournalVM.myLifeStory.themeTh}
                    </div>
                    <p className="text-slate-200 leading-relaxed">
                      {dynamicJournal2?.personalMainStory.summaryTh || `ปณิธาน: ${storyJournalVM.myLifeStory.ambitionTh}`}
                    </p>
                    <p className="text-xs text-cyan-300">
                      ที่มาที่รับรู้: {dynamicJournal2?.personalMainStory.confidenceReasonTh || storyJournalVM.myLifeStory.pressureSummaryTh}
                    </p>
                  </div>

                  {dynamicJournal2 && dynamicJournal2.categories.myLifeStory.slice(1).length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-cyan-300">บทชีวิตจากเหตุการณ์จริง (Life Chapters)</div>
                      {dynamicJournal2.categories.myLifeStory.slice(1).map((ch) => (
                        <div
                          key={ch.cardId}
                          className="p-3 rounded-xl bg-slate-900 border border-white/10 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-amber-300">{ch.titleTh}</span>
                            <span className="text-[11px] px-2 py-0.5 rounded bg-white/10 text-slate-300">
                              {ch.currentStatusTh}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400">{ch.knownOriginTh}</div>
                          <p className="text-slate-200 text-xs">{ch.latestEventTh}</p>
                          {ch.involvedActorNamesTh.length > 0 && (
                            <div className="text-[11px] text-indigo-300">
                              บุคคลที่เกี่ยวข้อง: {ch.involvedActorNamesTh.join(', ')}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {storyJournalVM.myLifeStory.turningPoints.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-slate-900/90 border border-white/10 space-y-1.5">
                      <div className="font-bold text-cyan-300">จุดเปลี่ยนสำคัญในชีวิต</div>
                      <ul className="list-disc list-inside space-y-1 text-slate-300 text-xs">
                        {storyJournalVM.myLifeStory.turningPoints.map((tp, idx) => (
                          <li key={idx}>
                            อายุ {tp.ageYears} ปี ({tp.titleTh}): {tp.summaryTh}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* 2. เรื่องราวที่กำลังดำเนินอยู่ */}
              {activeJournalCategory === 'เรื่องราวที่กำลังดำเนินอยู่' && (
                <div className="space-y-2.5">
                  {dynamicJournal2?.categories.ongoingStories.map((arc) => (
                    <div
                      key={arc.cardId}
                      className="p-3.5 rounded-xl bg-indigo-950/60 border border-indigo-400/40 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-amber-300">{arc.titleTh}</span>
                        <span className="px-2 py-0.5 rounded bg-indigo-500/25 text-indigo-200 text-xs font-bold">
                          {arc.currentStatusTh}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400">{arc.knownOriginTh}</div>
                      <p className="text-slate-200 text-xs">{arc.latestEventTh}</p>
                      {arc.involvedActorNamesTh.length > 0 && (
                        <div className="text-[11px] text-indigo-300">
                          ผู้เกี่ยวข้อง: {arc.involvedActorNamesTh.join(', ')}
                        </div>
                      )}
                      {arc.availableActionsTh.length > 0 && (
                        <div className="text-[11px] text-emerald-300">
                          แนวทางที่ทำได้: {arc.availableActionsTh.join(' · ')}
                        </div>
                      )}
                    </div>
                  ))}
                  {storyJournalVM.ongoingThreads.map((th) => (
                    <div
                      key={th.id}
                      className="p-3.5 rounded-xl bg-slate-900 border border-cyan-500/30 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-amber-300">{th.titleTh}</span>
                        <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-xs font-bold">
                          {th.stageLabelTh} · {th.progressTextTh}
                        </span>
                      </div>
                      <p className="text-slate-200 text-xs">{th.lastNoteTh}</p>
                      {th.primaryNpcNameTh && (
                        <div className="text-[11px] text-indigo-300">
                          ตัวละครร่วมเส้นทาง: {th.primaryNpcNameTh}
                        </div>
                      )}
                    </div>
                  ))}
                  {storyJournalVM.ongoingThreads.length === 0 &&
                    (!dynamicJournal2 || dynamicJournal2.categories.ongoingStories.length === 0) && (
                      <p className="text-slate-400 py-6 text-center">
                        ขณะนี้ยังไม่มีสายเรื่องราวระยะยาวที่เปิดอยู่ เมื่อคุณดำเนินชีวิตหรือตัดสินใจในเหตุการณ์สำคัญ สายเรื่องราวใหม่จะก่อตัวขึ้นตามบริบทจริง
                      </p>
                    )}
                </div>
              )}

              {/* 3. บุคคลสำคัญ */}
              {activeJournalCategory === 'บุคคลสำคัญ' && (
                <div className="space-y-2">
                  {dynamicJournal2 && dynamicJournal2.categories.importantPeople.length > 0 ? (
                    dynamicJournal2.categories.importantPeople.map((person) => (
                      <div
                        key={person.cardId}
                        className="p-3 rounded-xl bg-slate-900 border border-white/10 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-indigo-300">{person.titleTh}</span>
                          <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-200 text-[11px] font-bold">
                            {person.currentStatusTh}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">{person.knownOriginTh}</div>
                        <p className="text-slate-200 text-xs">{person.latestEventTh}</p>
                        {person.availableActionsTh.length > 0 && (
                          <div className="text-[11px] text-cyan-300">
                            แนวทางที่ทำได้: {person.availableActionsTh.join(' · ')}
                          </div>
                        )}
                      </div>
                    ))
                  ) : storyJournalVM.acquaintanceStories.length > 0 ? (
                    storyJournalVM.acquaintanceStories.map((acq) => (
                      <div
                        key={acq.npcId}
                        className="p-3 rounded-xl bg-slate-900 border border-white/10 space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-indigo-300">{acq.npcNameTh}</span>
                          <span className="text-xs text-slate-400">
                            {acq.roleTh} · ความผูกพัน {acq.affection}
                          </span>
                        </div>
                        <p className="text-slate-200 text-xs">{acq.sharedMemoriesTh.join(' · ')}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-400 py-6 text-center">
                      ยังไม่มีบุคคลสำคัญที่บันทึกความสัมพันธ์ไว้
                    </p>
                  )}
                </div>
              )}

              {/* 4. โอกาสที่เปิดอยู่ (Interactive Accept / Decline) */}
              {activeJournalCategory === 'โอกาสที่เปิดอยู่' && (
                <div className="space-y-2.5">
                  {dynamicJournal2 && dynamicJournal2.categories.openOpportunities.length > 0 ? (
                    dynamicJournal2.categories.openOpportunities.map((opp) => (
                      <div
                        key={opp.cardId}
                        className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-500/40 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-amber-300">{opp.titleTh}</span>
                          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 text-[11px] font-bold">
                            {opp.currentStatusTh}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">{opp.knownOriginTh}</div>
                        <p className="text-slate-200 text-xs">{opp.latestEventTh}</p>
                        {opp.deadlineTextTh && (
                          <div className="text-[11px] text-rose-300 font-semibold">
                            ⏳ {opp.deadlineTextTh}
                          </div>
                        )}
                        {onRespondToOpportunity && (
                          <div className="flex items-center gap-2 pt-1.5">
                            <button
                              type="button"
                              onClick={() => onRespondToOpportunity(opp.cardId, 'ACCEPT')}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
                            >
                              ตอบรับโอกาส
                            </button>
                            <button
                              type="button"
                              onClick={() => onRespondToOpportunity(opp.cardId, 'DECLINE')}
                              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-white/10 transition-colors"
                            >
                              ปฏิเสธอย่างสุภาพ
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-400 py-6 text-center">
                      ขณะนี้ยังไม่มีโอกาสหรือคำเชิญที่เปิดรับพิจารณา โอกาสใหม่จะเกิดขึ้นจากชื่อเสียง ความสัมพันธ์ และสถานการณ์ของโลก
                    </p>
                  )}
                </div>
              )}

              {/* 5. โครงการและภารกิจ */}
              {activeJournalCategory === 'โครงการและภารกิจ' && (
                <div className="space-y-2.5">
                  {dynamicJournal2?.categories.projectsAndQuests.map((q) => (
                    <div
                      key={q.cardId}
                      className="p-3.5 rounded-xl bg-slate-900 border border-emerald-500/35 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-emerald-300">{q.titleTh}</span>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200 text-[11px] font-bold">
                          {q.currentStatusTh}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400">{q.knownOriginTh}</div>
                      <p className="text-slate-200 text-xs">{q.latestEventTh}</p>
                      {q.availableActionsTh.length > 0 && (
                        <div className="text-[11px] text-cyan-300">
                          เกณฑ์ความสำเร็จ: {q.availableActionsTh.join(' · ')}
                        </div>
                      )}
                      {q.deadlineTextTh && (
                        <div className="text-[11px] text-amber-300">⏳ {q.deadlineTextTh}</div>
                      )}
                    </div>
                  ))}
                  {storyJournalVM.lifeGoals.map((g) => (
                    <div
                      key={g.id}
                      className="p-3 rounded-xl bg-slate-900 border border-emerald-500/20 flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-bold text-emerald-300">{g.titleTh}</div>
                        <div className="text-xs text-slate-300">เป้าหมายส่วนตัว · ความคืบหน้า {g.progressPct}%</div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200 text-xs font-bold">
                        {g.statusTh}
                      </span>
                    </div>
                  ))}
                  {storyJournalVM.lifeGoals.length === 0 &&
                    (!dynamicJournal2 || dynamicJournal2.categories.projectsAndQuests.length === 0) && (
                      <p className="text-slate-400 py-6 text-center">
                        ยังไม่มีโครงการหรือภารกิจที่รับดำเนินการอยู่ในขณะนี้
                      </p>
                    )}
                </div>
              )}

              {/* 6. คำสัญญา */}
              {activeJournalCategory === 'คำสัญญา' && (
                <div className="space-y-2">
                  {dynamicJournal2?.categories.commitments.map((c) => (
                    <div
                      key={c.cardId}
                      className="p-3 rounded-xl bg-slate-900 border border-amber-500/35 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-amber-300">{c.titleTh}</span>
                        <span className="text-[11px] text-cyan-300 font-bold">{c.currentStatusTh}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">{c.knownOriginTh}</div>
                      <p className="text-slate-200 text-xs">{c.latestEventTh}</p>
                    </div>
                  ))}
                  {storyJournalVM.promisesAndObligations.map((p) => (
                    <div
                      key={p.id}
                      className="p-3 rounded-xl bg-slate-900 border border-amber-500/25 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-amber-300">{p.titleTh}</span>
                        <span className="text-xs text-cyan-300">{p.statusTh}</span>
                      </div>
                      <div className="text-xs text-slate-300">
                        ผู้เกี่ยวข้อง: {p.targetNpcNameTh} · {p.dueAgeTextTh}
                      </div>
                    </div>
                  ))}
                  {storyJournalVM.promisesAndObligations.length === 0 &&
                    (!dynamicJournal2 || dynamicJournal2.categories.commitments.length === 0) && (
                      <p className="text-slate-400 py-6 text-center">
                        ยังไม่มีคำสัญญาหรือข้อตกลงที่ผูกพันอยู่ในขณะนี้
                      </p>
                    )}
                </div>
              )}

              {/* 7. เหตุการณ์ที่ยังไม่คลี่คลาย */}
              {activeJournalCategory === 'เหตุการณ์ที่ยังไม่คลี่คลาย' && (
                <div className="space-y-2.5">
                  {dynamicJournal2?.categories.unresolvedSituations.map((sit) => (
                    <div
                      key={sit.cardId}
                      className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-500/40 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-rose-300">{sit.titleTh}</span>
                        <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-200 text-[11px] font-bold">
                          {sit.currentStatusTh}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400">{sit.knownOriginTh}</div>
                      <p className="text-slate-200 text-xs">{sit.latestEventTh}</p>
                      {sit.involvedActorNamesTh.length > 0 && (
                        <div className="text-[11px] text-indigo-300">
                          ผู้เกี่ยวข้อง: {sit.involvedActorNamesTh.join(', ')}
                        </div>
                      )}
                      {sit.availableActionsTh.length > 0 && (
                        <div className="text-[11px] text-amber-300">
                          ทางเลือกที่พิจารณาได้: {sit.availableActionsTh.join(' · ')}
                        </div>
                      )}
                    </div>
                  ))}
                  {storyJournalVM.decisionConsequences.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <div className="text-xs font-bold text-cyan-300">
                        ผลสืบเนื่องจากการตัดสินใจที่กำลังส่งผล
                      </div>
                      {storyJournalVM.decisionConsequences.slice(0, 6).map((dc) => (
                        <div
                          key={dc.id}
                          className="p-3 rounded-xl bg-slate-900 border border-cyan-500/25 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-amber-300">{dc.causeTitleTh}</span>
                            <span className="text-[11px] px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300">
                              {dc.attributionLabelTh} · ผ่านมา {dc.monthsElapsed} เดือน
                            </span>
                          </div>
                          <p className="text-slate-200 text-xs">{dc.effectSummaryTh}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  {storyJournalVM.decisionConsequences.length === 0 &&
                    (!dynamicJournal2 || dynamicJournal2.categories.unresolvedSituations.length === 0) && (
                      <p className="text-slate-400 py-6 text-center">
                        ยังไม่มีเหตุการณ์ทับซ้อน ข่าวลือ หรือปมที่รอการคลี่คลายในขณะนี้
                      </p>
                    )}
                </div>
              )}

              {/* 8. เรื่องราวที่สิ้นสุดแล้ว */}
              {activeJournalCategory === 'เรื่องราวที่สิ้นสุดแล้ว' && (
                <div className="space-y-2">
                  {dynamicJournal2 && dynamicJournal2.categories.completedStories.length > 0 ? (
                    dynamicJournal2.categories.completedStories.map((done) => (
                      <div
                        key={done.cardId}
                        className="p-3.5 rounded-xl bg-slate-900 border border-white/15 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-100">{done.titleTh}</span>
                          <span className="px-2 py-0.5 rounded bg-white/10 text-slate-300 text-[11px] font-bold">
                            {done.currentStatusTh}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">{done.knownOriginTh}</div>
                        <p className="text-slate-300 text-xs">{done.latestEventTh}</p>
                        {done.involvedActorNamesTh.length > 0 && (
                          <div className="text-[11px] text-indigo-300">
                            ผู้เกี่ยวข้อง: {done.involvedActorNamesTh.join(', ')}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-400 py-6 text-center">
                      ยังไม่มีสายเรื่องราวหรือภารกิจที่ปิดฉากลง เรื่องราวที่จบลงแล้วจะถูกจารึกไว้ที่นี่
                    </p>
                  )}
                </div>
              )}

              {/* 9. ประวัติศาสตร์โลก */}
              {activeJournalCategory === 'ประวัติศาสตร์โลก' && (
                <div className="space-y-2.5">
                  {dynamicJournal2?.categories.worldHistory.map((wh2) => (
                    <div
                      key={wh2.cardId}
                      className="p-3.5 rounded-xl bg-indigo-950/40 border border-cyan-500/35 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-amber-300">{wh2.titleTh}</span>
                        <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-200 text-[11px] font-bold">
                          {wh2.currentStatusTh}
                        </span>
                      </div>
                      <div className="text-[11px] text-cyan-300">{wh2.knownOriginTh}</div>
                      <p className="text-slate-200 text-xs">{wh2.latestEventTh}</p>
                    </div>
                  ))}
                  {storyJournalVM.worldHistory.map((wh, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-xl bg-slate-900 border border-white/10 text-slate-200 space-y-0.5"
                    >
                      <div className="font-bold text-amber-300">
                        ปีโลกที่ {wh.year}: {wh.titleTh}
                      </div>
                      <div className="text-xs text-slate-300">{wh.summaryTh}</div>
                    </div>
                  ))}
                  <div className="p-3.5 rounded-xl bg-slate-900 border border-amber-500/30 text-slate-200 space-y-1.5">
                    <div className="font-bold text-amber-300">
                      พงศาวดารตระกูล — รุ่นที่ {storyJournalVM.dynastyHistory.generation} ({storyJournalVM.dynastyHistory.inheritedThreadsCount} สายเรื่องราวสืบทอด)
                    </div>
                    <p className="text-xs">{storyJournalVM.dynastyHistory.summaryTh}</p>
                    {storyJournalVM.dynastyHistory.heirloomsAndManualsTh.length > 0 && (
                      <ul className="list-disc list-inside text-xs text-cyan-300">
                        {storyJournalVM.dynastyHistory.heirloomsAndManualsTh.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <NpcProfileModal
        state={state}
        npc={inspectedNpc}
        onClose={() => setInspectNpcId(null)}
      />
    </section>
  );
};

