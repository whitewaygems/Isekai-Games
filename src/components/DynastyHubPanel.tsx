import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  ChevronDown,
  ChevronRight,
  Crown,
  GitBranch,
  History,
  Landmark,
  ScrollText,
  Search,
  Shield,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { GameState } from '../types/game';
import {
  DynastyTimelineEntry3,
  EngineCommandType,
} from '../engine2/types';
import { buildDynastyHubReadModel3 } from '../engine2/dynasty/DynastyReadModelsAndTools';
import { TimeEngine } from '../engine/TimeEngine';

export interface DynastyHubPanelProps {
  state: GameState;
  onDispatchCommand?: (
    commandType: EngineCommandType,
    payload: Record<string, unknown>
  ) => void | { success: boolean; message: string };
  onSelectNpcId?: (npcId: string) => void;
}

type DynastySectionId =
  | 'overview'
  | 'tree'
  | 'branches'
  | 'ancestors'
  | 'succession'
  | 'assets'
  | 'businesses'
  | 'knowledge'
  | 'traditions'
  | 'heirlooms'
  | 'history';

const SECTION_TABS: Array<{ id: DynastySectionId; labelTh: string }> = [
  { id: 'overview', labelTh: 'ภาพรวมตระกูล' },
  { id: 'tree', labelTh: 'แผนผังเครือญาติ' },
  { id: 'branches', labelTh: 'สายสาขาตระกูล' },
  { id: 'ancestors', labelTh: 'บรรพบุรุษ' },
  { id: 'succession', labelTh: 'แผนผู้สืบทอด' },
  { id: 'assets', labelTh: 'ทรัพย์สินที่มีสิทธิ์เข้าถึง' },
  { id: 'businesses', labelTh: 'กิจการครอบครัว' },
  { id: 'knowledge', labelTh: 'ศาสตร์และองค์ความรู้' },
  { id: 'traditions', labelTh: 'ประเพณีและแนวทางของตระกูล' },
  { id: 'heirlooms', labelTh: 'สิ่งของสำคัญ' },
  { id: 'history', labelTh: 'ประวัติศาสตร์สายตระกูล' },
];

const TIMELINE_SCOPE_LABELS: Array<{
  scope: 'ALL' | DynastyTimelineEntry3['scopeLevel'];
  labelTh: string;
}> = [
  { scope: 'ALL', labelTh: 'ทุกขอบเขต' },
  { scope: 'PERSONAL_LIFE', labelTh: 'ชีวิตส่วนตัว' },
  { scope: 'GENERATION', labelTh: 'รุ่นตระกูล' },
  { scope: 'FAMILY_BRANCH', labelTh: 'สายสาขา' },
  { scope: 'DYNASTY', labelTh: 'ตระกูล' },
  { scope: 'WORLD_ERA', labelTh: 'ยุคของโลก' },
];

export const DynastyHubPanel: React.FC<DynastyHubPanelProps> = ({
  state,
  onDispatchCommand,
  onSelectNpcId,
}) => {
  const isIsekai = state.character.world === 'isekai';
  const currencyTh = isIsekai ? 'เหรียญทอง' : 'เครดิต';
  const canManage = state.character.alive && state.status === 'PLAYING' && Boolean(onDispatchCommand);

  const [activeSection, setActiveSection] = useState<DynastySectionId>('overview');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [dismissedSuccessionId, setDismissedSuccessionId] = useState<string | null>(null);

  // Family Tree query state (Virtualized / Paginated)
  const [treeSearch, setTreeSearch] = useState('');
  const [treeAliveFilter, setTreeAliveFilter] = useState<'ALL' | 'ALIVE' | 'DECEASED'>('ALL');
  const [treeGenFilter, setTreeGenFilter] = useState<string>('ALL');
  const [treeBranchFilter, setTreeBranchFilter] = useState<string>('ALL');
  const [treePage, setTreePage] = useState(1);
  const [expandedNodeIds, setExpandedNodeIds] = useState<Record<string, boolean>>({});

  // Timeline filter state
  const [timelineScope, setTimelineScope] = useState<'ALL' | DynastyTimelineEntry3['scopeLevel']>('ALL');

  // Lightweight inline forms
  const [newBranchName, setNewBranchName] = useState('');
  const [newKnowledgeTitle, setNewKnowledgeTitle] = useState('');
  const [newHeirloomName, setNewHeirloomName] = useState('');

  const pageSize = 20;
  const hub = useMemo(() => {
    if (!state.engine2) return null;
    return buildDynastyHubReadModel3(state, state.engine2, {
      searchQuery: treeSearch.trim() || undefined,
      aliveFilter: treeAliveFilter,
      generationFilter: treeGenFilter === 'ALL' ? null : Number(treeGenFilter),
      branchIdFilter: treeBranchFilter === 'ALL' ? null : treeBranchFilter,
      pageOffset: (treePage - 1) * pageSize,
      pageSize,
    });
  }, [state, treeSearch, treeAliveFilter, treeGenFilter, treeBranchFilter, treePage]);

  const runCmd = (commandType: EngineCommandType, payload: Record<string, unknown>, fallbackMsg: string) => {
    if (!onDispatchCommand) return;
    const res = onDispatchCommand(commandType, payload);
    if (res && typeof res === 'object' && 'message' in res && res.message) {
      setFeedbackMsg(res.message);
    } else {
      setFeedbackMsg(fallbackMsg);
    }
  };

  if (!hub) {
    return (
      <div className="p-4 rounded-xl bg-black/30 border border-white/10 text-xs text-stone-400">
        กำลังเตรียมข้อมูลระบบสายตระกูลและมรดก 3.0...
      </div>
    );
  }

  const accentText = isIsekai ? 'text-[#FFC857]' : 'text-[#27E5FF]';
  const primaryBtn = isIsekai
    ? 'bg-[#FFC857] text-[#1D1204] hover:brightness-105'
    : 'bg-[#27E5FF] text-[#051021] hover:brightness-105';
  const activeTabBtn = isIsekai
    ? 'bg-[#7549F8] text-white border-[#9B78FF]'
    : 'bg-[#1D7FA3] text-white border-[#27E5FF]';
  const cardSurface = isIsekai
    ? 'bg-[#130E29]/90 border-[#7549F8]/30'
    : 'bg-[#0B1633]/90 border-[#27E5FF]/25';

  const latestSuccession = hub.lastSuccessionSummary;
  const showSuccessionBanner =
    Boolean(latestSuccession) && dismissedSuccessionId !== latestSuccession?.successionRecordId;

  const filteredTimeline: DynastyTimelineEntry3[] =
    timelineScope === 'ALL'
      ? hub.timeline
      : hub.timeline.filter((item) => item.scopeLevel === timelineScope);

  const totalTreePages = Math.max(1, Math.ceil(hub.familyTreePage.totalMatched / pageSize));
  const hasMoreTreePages = treePage < totalTreePages;

  const collectiveValuationTotal = hub.accessibleAssets
    .filter((a) => !a.isSoldOrDisposed && a.ownershipTier !== 'PERSONAL')
    .reduce((sum, a) => sum + Math.round(a.valuationMoney || 0), 0);

  const toggleNodeExpand = (id: string) => {
    setExpandedNodeIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4 text-stone-100">
      {/* Succession Summary Banner after transfer */}
      {showSuccessionBanner && latestSuccession && (
        <section className={`rounded-xl border p-4 ${cardSurface} space-y-2`}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className={`text-sm font-bold ${accentText}`}>
                สรุปการสืบสานรุ่นที่ {hub.activePlayerGeneration} · ปีโลกที่{' '}
                <span className="font-mono-num">{TimeEngine.getWorldYear(latestSuccession.worldMonth)}</span>
              </div>
              <p className="text-xs text-stone-300 mt-0.5 leading-relaxed">
                คุณกำลังดำเนินชีวิตต่อในฐานะ <strong>{latestSuccession.successorNameTh}</strong> (อายุ{' '}
                <span className="font-mono-num">{latestSuccession.successorAgeYears}</span> ปี) · โลกและประวัติศาสตร์ทั้งหมดดำเนินต่อโดยไม่รีเซ็ตเวลา
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDismissedSuccessionId(latestSuccession.successionRecordId)}
              className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
            >
              รับทราบ
            </button>
          </div>
        </section>
      )}

      {/* Header Overview Strip */}
      <section className={`rounded-xl border p-4 sm:p-5 ${cardSurface} space-y-3`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className={`text-lg sm:text-xl font-extrabold flex items-center gap-2 ${accentText}`}>
              <Crown className="w-5 h-5 shrink-0" />
              <span>{hub.activeDynasty.currentNameTh}</span>
            </h3>
            <p className="text-xs text-stone-300 mt-1">
              รุ่นปัจจุบัน <span className="font-mono-num font-bold text-white">{hub.activePlayerGeneration}</span>{' '}
              · ก่อตั้งปีโลกที่{' '}
              <span className="font-mono-num">{TimeEngine.getWorldYear(hub.activeDynasty.foundingWorldMonth)}</span>{' '}
              · {hub.trajectoryLabelTh}
            </p>
            <p className="text-xs text-stone-400 mt-0.5">
              ผู้เล่นควบคุม: <strong className="text-stone-100">{state.character.name}</strong> · สมาชิกมีชีวิต{' '}
              <span className="font-mono-num text-emerald-300">{hub.summaryMetrics.livingMembers}</span> คน · ผู้ล่วงลับ{' '}
              <span className="font-mono-num text-stone-300">{hub.summaryMetrics.deceasedMembers}</span> คน · สายสาขา{' '}
              <span className="font-mono-num">{hub.summaryMetrics.totalBranchCount}</span> สาย
            </p>
          </div>
          <div className="text-left sm:text-right text-xs text-stone-300 font-mono-num space-y-0.5">
            <div>
              เงินสดส่วนตัว:{' '}
              <span className="text-amber-300 font-bold">
                {Math.round(state.character.stats.money || 0).toLocaleString()} {currencyTh}
              </span>
            </div>
            <div>
              มูลค่าทรัพย์ส่วนรวม:{' '}
              <span className="text-cyan-300 font-bold">
                {collectiveValuationTotal.toLocaleString()} {currencyTh}
              </span>
            </div>
          </div>
        </div>

        {/* Feedback Line */}
        {feedbackMsg && (
          <div className="p-3 rounded-xl bg-white/8 border border-white/15 text-xs text-amber-200 flex items-center justify-between gap-2">
            <span>{feedbackMsg}</span>
            <button
              type="button"
              onClick={() => setFeedbackMsg(null)}
              className="min-h-[36px] px-2.5 text-stone-300 hover:text-white cursor-pointer"
            >
              ปิด
            </button>
          </div>
        )}

        {/* Mobile-friendly Horizontal Scroll Category Navigation (All 11 Categories) */}
        <div
          className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 custom-scrollbar"
          role="tablist"
          aria-label="หมวดหมู่ข้อมูลสายตระกูลและมรดก"
        >
          {SECTION_TABS.map((tab) => {
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveSection(tab.id)}
                className={`shrink-0 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? activeTabBtn
                    : 'bg-white/5 text-stone-300 border-white/10 hover:bg-white/10'
                }`}
              >
                {tab.labelTh}
              </button>
            );
          })}
        </div>
      </section>

      {/* 1. ภาพรวมตระกูล */}
      {activeSection === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <section className={`rounded-xl border p-4 ${cardSurface} space-y-3`}>
            <h4 className={`text-sm font-bold flex items-center gap-2 ${accentText}`}>
              <Landmark className="w-4 h-4" />
              <span>ชื่อเสียงตระกูลตามภูมิภาคและกลุ่มสังคม ({hub.reputations.length})</span>
            </h4>
            {hub.reputations.length === 0 ? (
              <p className="text-xs text-stone-400">
                ยังไม่มีบันทึกชื่อเสียงระดับตระกูลในสาธารณะ (ชื่อเสียงจะก่อตัวจากผลงานและเหตุการณ์จริง)
              </p>
            ) : (
              <div className="space-y-2 text-xs">
                {hub.reputations.slice(0, 6).map((rep) => (
                  <div key={rep.reputationId} className="p-2.5 rounded-lg bg-black/30 border border-white/10 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-white">
                        {rep.scopeLabelTh} ({rep.scope})
                      </span>
                      <span className="font-mono-num text-cyan-300">
                        การรับรู้ {rep.recognitionScore}/100
                      </span>
                    </div>
                    <div className="text-stone-400">
                      สถานะ: {rep.standingLabelTh}
                      {rep.relevantContributionsTh.length > 0
                        ? ` · ${rep.relevantContributionsTh[0]}`
                        : ''}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="text-xs text-stone-400">
              ตำราอนุรักษ์ <span className="font-mono-num text-stone-200">{hub.summaryMetrics.preservedKnowledgeCount}</span>{' '}
              · สิ่งของสำคัญ <span className="font-mono-num text-stone-200">{hub.summaryMetrics.heirloomCount}</span> · บันทึกประวัติศาสตร์{' '}
              <span className="font-mono-num text-stone-200">{hub.summaryMetrics.historicalRecordCount}</span>
            </div>
          </section>

          <section className={`rounded-xl border p-4 ${cardSurface} space-y-3`}>
            <h4 className={`text-sm font-bold flex items-center gap-2 ${accentText}`}>
              <Shield className="w-4 h-4" />
              <span>แนวทางที่ตระกูลให้ความสำคัญ (ไม่บังคับชีวิตส่วนตัว)</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {hub.availableFocusOptions.map((opt) => {
                const selected = hub.activeDynastyFocus === opt.mode;
                return (
                  <button
                    key={opt.mode}
                    type="button"
                    disabled={!canManage}
                    onClick={() =>
                      runCmd('DynSetFocusMode3', { mode: opt.mode }, `ตั้งแนวทางตระกูลเป็น ${opt.labelTh}`)
                    }
                    className={`min-h-[44px] p-2.5 rounded-xl border text-left transition-colors cursor-pointer disabled:opacity-60 ${
                      selected
                        ? activeTabBtn
                        : 'bg-black/30 border-white/10 hover:bg-white/10 text-stone-200'
                    }`}
                  >
                    <div className="text-xs font-bold">{opt.labelTh}</div>
                    <div className="text-[11px] opacity-80 mt-0.5">{opt.descriptionTh}</div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className={`rounded-xl border p-4 ${cardSurface} space-y-2.5`}>
            <h4 className={`text-sm font-bold flex items-center gap-2 ${accentText}`}>
              <Users className="w-4 h-4" />
              <span>ตำแหน่งบริหารในครอบครัว ({hub.governanceRoles.length})</span>
            </h4>
            {hub.governanceRoles.length === 0 ? (
              <p className="text-xs text-stone-400">ยังไม่มีการแต่งตั้งตำแหน่งผู้ดูแลในตระกูล</p>
            ) : (
              <div className="space-y-2">
                {hub.governanceRoles.map((r) => (
                  <div
                    key={r.roleRecordId}
                    className="p-2.5 rounded-lg bg-black/30 border border-white/10 text-xs flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-white">{r.titleTh}</div>
                      <div className="text-stone-400">
                        ผู้ดำรงตำแหน่ง: {r.holderCharacterId} · ปีที่แต่งตั้ง{' '}
                        <span className="font-mono-num">{TimeEngine.getWorldYear(r.appointedWorldMonth)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className={`rounded-xl border p-4 ${cardSurface} space-y-2.5`}>
            <h4 className={`text-sm font-bold flex items-center gap-2 ${accentText}`}>
              <Sparkles className="w-4 h-4" />
              <span>โครงการระยะยาวข้ามรุ่น ({hub.multiGenProjects.length})</span>
            </h4>
            {hub.multiGenProjects.length === 0 ? (
              <p className="text-xs text-stone-400">ยังไม่มีโครงการข้ามรุ่นที่กำลังดำเนินการ</p>
            ) : (
              <div className="space-y-2">
                {hub.multiGenProjects.map((prj) => (
                  <div key={prj.projectId} className="p-2.5 rounded-lg bg-black/30 border border-white/10 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-white">{prj.titleTh}</span>
                      <span className="font-mono-num text-cyan-300">{prj.progressPct}%</span>
                    </div>
                    <div className="text-stone-400">
                      ผู้มีส่วนร่วม <span className="font-mono-num">{prj.contributorCharacterIds.length}</span> คน · งบสมทบแล้ว{' '}
                      <span className="font-mono-num">{prj.budgetInvested.toLocaleString()}</span> /{' '}
                      <span className="font-mono-num">{prj.budgetRequired.toLocaleString()}</span> {currencyTh}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* 2. แผนผังเครือญาติ (Virtualized / Paginated) */}
      {activeSection === 'tree' && (
        <section className={`rounded-xl border p-4 ${cardSurface} space-y-3`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className={`text-sm font-bold flex items-center gap-2 ${accentText}`}>
              <GitBranch className="w-4 h-4" />
              <span>แผนผังเครือญาติ ({hub.familyTreePage.totalMatched} คน)</span>
            </h4>
            <div className="text-xs text-stone-400 font-mono-num">
              หน้า {treePage} / {totalTreePages}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={treeSearch}
                onChange={(e) => {
                  setTreeSearch(e.target.value);
                  setTreePage(1);
                }}
                placeholder="ค้นหาชื่อสมาชิก..."
                className="w-full min-h-[44px] pl-9 pr-3 rounded-xl bg-black/40 border border-white/15 text-xs text-white placeholder:text-stone-500"
              />
            </div>

            <select
              value={treeAliveFilter}
              onChange={(e) => {
                setTreeAliveFilter(e.target.value as 'ALL' | 'ALIVE' | 'DECEASED');
                setTreePage(1);
              }}
              aria-label="กรองสถานะชีวิต"
              className="min-h-[44px] px-3 rounded-xl bg-black/40 border border-white/15 text-xs text-white"
            >
              <option value="ALL">สถานะ: ทั้งหมด</option>
              <option value="ALIVE">ยังมีชีวิตอยู่</option>
              <option value="DECEASED">ล่วงลับแล้ว</option>
            </select>

            <select
              value={treeGenFilter}
              onChange={(e) => {
                setTreeGenFilter(e.target.value);
                setTreePage(1);
              }}
              aria-label="กรองตามรุ่น"
              className="min-h-[44px] px-3 rounded-xl bg-black/40 border border-white/15 text-xs text-white"
            >
              <option value="ALL">ทุกรุ่น</option>
              {hub.familyTreePage.availableGenerations.map((g) => (
                <option key={g} value={String(g)}>
                  รุ่นที่ {g}
                </option>
              ))}
            </select>

            <select
              value={treeBranchFilter}
              onChange={(e) => {
                setTreeBranchFilter(e.target.value);
                setTreePage(1);
              }}
              aria-label="กรองตามสายสาขา"
              className="min-h-[44px] px-3 rounded-xl bg-black/40 border border-white/15 text-xs text-white"
            >
              <option value="ALL">ทุกสายสาขา</option>
              {hub.branches.map((b) => (
                <option key={b.branchId} value={b.branchId}>
                  {b.nameTh}
                </option>
              ))}
            </select>
          </div>

          {hub.familyTreePage.entries.length === 0 ? (
            <p className="text-xs text-stone-400 py-4 text-center">ไม่พบสมาชิกที่ตรงกับเงื่อนไขการค้นหา</p>
          ) : (
            <div className="space-y-2">
              {hub.familyTreePage.entries.map((node) => {
                const expanded = Boolean(expandedNodeIds[node.characterId]);
                return (
                  <div
                    key={node.characterId}
                    className="rounded-xl bg-black/35 border border-white/12 p-3 text-xs space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleNodeExpand(node.characterId)}
                        className="min-h-[44px] flex items-center gap-2 text-left cursor-pointer"
                      >
                        {expanded ? (
                          <ChevronDown className="w-4 h-4 text-stone-400 shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
                        )}
                        <div>
                          <div className="font-bold text-white">
                            {node.nameTh} {node.isCurrentPlayer ? '(ผู้เล่นปัจจุบัน)' : ''}
                          </div>
                          <div className="text-stone-400">
                            รุ่นที่ <span className="font-mono-num">{node.generationNumber}</span> · {node.relationToActiveTh} ·{' '}
                            {node.alive ? 'ยังมีชีวิต' : 'ล่วงลับ'} · อายุ{' '}
                            <span className="font-mono-num">{node.ageYears}</span> ปี · {node.branchNameTh}
                          </div>
                        </div>
                      </button>

                      {onSelectNpcId && !node.isCurrentPlayer && (
                        <button
                          type="button"
                          onClick={() => onSelectNpcId(node.characterId)}
                          className="min-h-[44px] px-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-stone-100 cursor-pointer"
                        >
                          ดูโปรไฟล์
                        </button>
                      )}
                    </div>

                    {expanded && (
                      <div className="pt-2 border-t border-white/10 text-stone-300 space-y-1 pl-6">
                        <div>
                          อาชีพ: {node.knownCareerTh} · ถิ่นที่อยู่: {node.knownLocationTh}
                        </div>
                        <div>
                          ช่วงชีวิต: {node.lifespanLabelTh} · สถานะสายเลือด: {node.membershipTypeLabelTh}
                        </div>
                        <div>
                          บิดามารดา: <span className="font-mono-num">{node.parentIds.length}</span> · คู่สมรส:{' '}
                          <span className="font-mono-num">{node.spouseIds.length}</span> · บุตรสายตรง:{' '}
                          <span className="font-mono-num">{node.childIds.length}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {totalTreePages > 1 && (
            <div className="flex items-center justify-between gap-2 pt-2">
              <button
                type="button"
                disabled={treePage <= 1}
                onClick={() => setTreePage((p) => Math.max(1, p - 1))}
                className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-semibold cursor-pointer"
              >
                ก่อนหน้า
              </button>
              <span className="text-xs font-mono-num text-stone-300">
                หน้า {treePage} / {totalTreePages}
              </span>
              <button
                type="button"
                disabled={!hasMoreTreePages}
                onClick={() => setTreePage((p) => p + 1)}
                className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-semibold cursor-pointer"
              >
                ถัดไป
              </button>
            </div>
          )}
        </section>
      )}

      {/* 3. สายสาขาตระกูล */}
      {activeSection === 'branches' && (
        <section className={`rounded-xl border p-4 ${cardSurface} space-y-3`}>
          <h4 className={`text-sm font-bold flex items-center gap-2 ${accentText}`}>
            <GitBranch className="w-4 h-4" />
            <span>สายสาขาตระกูล ({hub.branches.length})</span>
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {hub.branches.map((b) => (
              <div key={b.branchId} className="p-3 rounded-xl bg-black/35 border border-white/12 text-xs space-y-1">
                <div className="font-bold text-white">{b.nameTh}</div>
                <div className="text-stone-400">
                  สถานะ: {b.status} · ก่อตั้งปีโลกที่{' '}
                  <span className="font-mono-num">{TimeEngine.getWorldYear(b.foundedWorldMonth)}</span> · สมาชิก{' '}
                  <span className="font-mono-num">{b.currentMemberIds.length}</span> คน
                </div>
                <div className="text-stone-300">
                  ที่มา: {b.originReasonTh} · แนวทาง: {b.focusTag}
                </div>
              </div>
            ))}
          </div>

          {canManage && (
            <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={newBranchName}
                onChange={(e) => setNewBranchName(e.target.value)}
                placeholder="ตั้งชื่อสายสาขาใหม่..."
                className="flex-1 min-h-[44px] px-3 rounded-xl bg-black/40 border border-white/15 text-xs text-white"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newBranchName.trim()) return;
                  const activeCharId = state.character.characterId || state.activeCharacterId || 'player';
                  runCmd(
                    'DynCreateBranch3',
                    {
                      nameTh: newBranchName.trim(),
                      focusTag: 'REGIONAL',
                      founderMemberIds: [activeCharId],
                      originReasonTh: 'จัดตั้งสายสาขาใหม่จากการขยายถิ่นฐานและบทบาทของสมาชิก',
                    },
                    'จัดตั้งสายสาขาใหม่เรียบร้อยแล้ว'
                  );
                  setNewBranchName('');
                }}
                className={`min-h-[44px] px-4 rounded-xl text-xs font-bold cursor-pointer ${primaryBtn}`}
              >
                จัดตั้งสายสาขาใหม่
              </button>
            </div>
          )}
        </section>
      )}

      {/* 4. บรรพบุรุษ (Separates Player Life Archive vs In-World Public Knowledge) */}
      {activeSection === 'ancestors' && (
        <section className={`rounded-xl border p-4 ${cardSurface} space-y-3`}>
          <h4 className={`text-sm font-bold flex items-center gap-2 ${accentText}`}>
            <Users className="w-4 h-4" />
            <span>ทำเนียบบรรพบุรุษ ({hub.ancestors.length})</span>
          </h4>
          <p className="text-xs text-stone-400">
            แยกระหว่างบันทึกชีวิตจริงของผู้เล่น กับเรื่องราวที่โลกและสาธารณชนรับรู้ตามหลักฐานประวัติศาสตร์
          </p>
          {hub.ancestors.length === 0 ? (
            <p className="text-xs text-stone-400 py-3">ยังไม่มีบันทึกบรรพบุรุษที่ล่วงลับในรุ่นก่อนหน้า</p>
          ) : (
            <div className="space-y-3">
              {hub.ancestors.map((anc) => (
                <div key={anc.archiveId} className="p-3.5 rounded-xl bg-black/35 border border-white/12 text-xs space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-white text-sm">
                      รุ่นที่ {anc.generationNumber} · {anc.nameTh}
                    </div>
                    <div className="font-mono-num text-stone-300">
                      {anc.lifespanLabelTh}
                      {anc.ageAtDeathYears != null ? ` · อายุขัย ${anc.ageAtDeathYears} ปี` : ''}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                    <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 space-y-1">
                      <div className="font-semibold text-amber-200">บันทึกชีวิตที่ผู้เล่นเคยเล่น (Life Archive)</div>
                      <div className="text-stone-300">
                        อาชีพ: {anc.careerHistoryTh.length > 0 ? anc.careerHistoryTh.join(', ') : 'พลเมืองทั่วไป'}
                      </div>
                      <div className="text-stone-300">พลัง: {anc.powerSummaryTh}</div>
                      <div className="text-stone-300">{anc.historicalImpactSummaryTh}</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 space-y-1">
                      <div className="font-semibold text-cyan-200">เรื่องราวที่โลกรับรู้ (สาธารณะ)</div>
                      {anc.inWorldPublicKnowledgeOnlyTh.length > 0 ? (
                        <div className="text-stone-300">{anc.inWorldPublicKnowledgeOnlyTh.join(' · ')}</div>
                      ) : (
                        <div className="text-stone-400">มีการบันทึกชื่อไว้ในทะเบียนตระกูลตามประวัติจริง</div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 5. แผนผู้สืบทอด */}
      {activeSection === 'succession' && (
        <section className={`rounded-xl border p-4 ${cardSurface} space-y-4`}>
          <h4 className={`text-sm font-bold flex items-center gap-2 ${accentText}`}>
            <ScrollText className="w-4 h-4" />
            <span>แผนผู้สืบทอดและพินัยกรรม</span>
          </h4>

          <div className="p-3 rounded-xl bg-black/35 border border-white/12 text-xs space-y-2">
            <div className="font-bold text-white">สถานะพินัยกรรมปัจจุบัน</div>
            {hub.activeWill ? (
              <div className="text-stone-300 space-y-1">
                <div>
                  สถานะพินัยกรรม: <strong>{hub.activeWill.status}</strong> (ฉบับที่{' '}
                  <span className="font-mono-num">{hub.activeWill.version}</span>) · จัดทำปีโลกที่{' '}
                  <span className="font-mono-num">{TimeEngine.getWorldYear(hub.activeWill.createdWorldMonth)}</span>
                </div>
                <div>จำนวนผู้รับมรดกตามสัดส่วน: {hub.activeWill.beneficiaryShares.length} คน</div>
              </div>
            ) : (
              <div className="text-stone-400">ยังไม่ได้ทำพินัยกรรม (จะใช้กฎมรดกตามกฎหมายเมื่อเสียชีวิต)</div>
            )}

            {canManage && (
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={hub.successorPreviews.length === 0}
                  onClick={() => {
                    const heirs = hub.successorPreviews;
                    if (heirs.length === 0) return;
                    const basePct = Math.floor(100 / heirs.length);
                    let remainder = 100 - basePct * heirs.length;
                    const shares = heirs.map((h) => {
                      const extra = remainder > 0 ? 1 : 0;
                      remainder = Math.max(0, remainder - 1);
                      return {
                        beneficiaryId: h.characterId,
                        sharePct: basePct + extra,
                        relationLabelTh: h.relationToDeceasedTh,
                      };
                    });
                    runCmd(
                      'DynUpdateWill3',
                      { beneficiaryShares: shares },
                      'อัปเดตพินัยกรรมแบบแบ่งเท่ากันแล้ว'
                    );
                  }}
                  className="min-h-[44px] px-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer disabled:opacity-40"
                >
                  ตั้งพินัยกรรมแบ่งเท่ากัน
                </button>
                <button
                  type="button"
                  disabled={hub.successorPreviews.length === 0}
                  onClick={() => {
                    const primary = hub.successorPreviews[0];
                    if (!primary) return;
                    runCmd(
                      'DynUpdateWill3',
                      {
                        beneficiaryShares: [
                          {
                            beneficiaryId: primary.characterId,
                            sharePct: 100,
                            relationLabelTh: primary.relationToDeceasedTh,
                          },
                        ],
                      },
                      'อัปเดตพินัยกรรมทายาทหลักแล้ว'
                    );
                  }}
                  className="min-h-[44px] px-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer disabled:opacity-40"
                >
                  ตั้งทายาทหลัก
                </button>
                {hub.activeWill && (
                  <button
                    type="button"
                    onClick={() => runCmd('DynRevokeWill3', {}, 'เพิกถอนพินัยกรรมเรียบร้อยแล้ว')}
                    className="min-h-[44px] px-3.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-semibold cursor-pointer"
                  >
                    เพิกถอนพินัยกรรม
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-stone-200">
              ลูกหลานสายตรงที่ยังมีชีวิตและมีสิทธิ์สืบทอด ({hub.successorPreviews.length} คน)
            </div>
            {hub.successorPreviews.length === 0 ? (
              <p className="text-xs text-stone-400">
                ยังไม่มีลูกหลานสายตรงที่ยังมีชีวิต (ระบบจะไม่สร้างผู้สืบทอดปลอมขึ้นมาใหม่เมื่อเสียชีวิต)
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {hub.successorPreviews.map((s) => (
                  <div key={s.characterId} className="p-3 rounded-xl bg-black/35 border border-white/12 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-white">{s.nameTh}</span>
                      <span className="text-amber-300">{s.relationToDeceasedTh}</span>
                    </div>
                    <div className="text-stone-300">
                      อายุ <span className="font-mono-num">{s.ageYears}</span> ปี · อาชีพ {s.knownCareerTh}
                    </div>
                    <div className="text-stone-400">พลัง: {s.knownPowerStatusTh}</div>
                    <div className="text-stone-400">
                      สิทธิ์ที่ยืนยันแล้ว: {s.confirmedAssetRightsTh.join(' · ')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 6. ทรัพย์สินที่มีสิทธิ์เข้าถึง */}
      {activeSection === 'assets' && (
        <section className={`rounded-xl border p-4 ${cardSurface} space-y-3`}>
          <h4 className={`text-sm font-bold flex items-center gap-2 ${accentText}`}>
            <Wallet className="w-4 h-4" />
            <span>ทรัพย์สินที่มีสิทธิ์เข้าถึง (แยกส่วนตัว vs กองกลางตระกูล)</span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-black/35 border border-white/12">
              <div className="text-stone-400">เงินสดส่วนตัวของผู้เล่น</div>
              <div className="text-base font-bold font-mono-num text-amber-300 mt-0.5">
                {Math.round(state.character.stats.money || 0).toLocaleString()} {currencyTh}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-black/35 border border-white/12">
              <div className="text-stone-400">ทรัพย์สินส่วนรวม / กองทรัสต์</div>
              <div className="text-base font-bold font-mono-num text-cyan-300 mt-0.5">
                {collectiveValuationTotal.toLocaleString()} {currencyTh}
              </div>
            </div>
          </div>

          {hub.accessibleAssets.length === 0 ? (
            <p className="text-xs text-stone-400">ยังไม่มีอสังหาริมทรัพย์หรือทรัพย์สินส่วนรวมที่จดทะเบียนในตระกูล</p>
          ) : (
            <div className="space-y-2">
              {hub.accessibleAssets.map((a) => (
                <div key={a.assetId} className="p-3 rounded-xl bg-black/35 border border-white/12 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white">{a.nameTh}</span>
                    <span className="font-mono-num text-amber-300">
                      {Math.round(a.valuationMoney).toLocaleString()} {currencyTh}
                    </span>
                  </div>
                  <div className="text-stone-400">
                    ประเภท: {a.assetType} · ระดับสิทธิ์: {a.ownershipTier} · สภาพ{' '}
                    <span className="font-mono-num">{a.conditionPct}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {hub.settledEstates.length > 0 && (
            <div className="pt-2 border-t border-white/10 space-y-2">
              <div className="text-xs font-bold text-stone-200">ประวัติการชำระบัญชีกองมรดก</div>
              {hub.settledEstates.slice(0, 6).map((est) => (
                <div key={est.estateId} className="p-2.5 rounded-lg bg-black/30 border border-white/10 text-xs">
                  <div className="font-semibold text-white">
                    กองมรดก ({est.deceasedCharacterId}) · ปีโลกที่ {TimeEngine.getWorldYear(est.createdWorldMonth)}
                  </div>
                  <div className="text-stone-400 font-mono-num">
                    เงินสดรวม {est.grossPersonalCash.toLocaleString()} · ชำระหนี้ {est.liabilitiesPaidFromEstate.toLocaleString()} · ตัดหนี้สูญ{' '}
                    {est.unpaidLiabilityWrittenOff.toLocaleString()} · จัดสรรสุทธิ {est.netDistributableCash.toLocaleString()} {currencyTh}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 7. กิจการครอบครัว */}
      {activeSection === 'businesses' && (
        <section className={`rounded-xl border p-4 ${cardSurface} space-y-3`}>
          <h4 className={`text-sm font-bold flex items-center gap-2 ${accentText}`}>
            <Briefcase className="w-4 h-4" />
            <span>กิจการครอบครัว ({hub.familyBusinesses.length})</span>
          </h4>
          {hub.familyBusinesses.length === 0 ? (
            <p className="text-xs text-stone-400">ยังไม่มีกิจการที่เชื่อมโยงกับแผนสืบทอดของตระกูล</p>
          ) : (
            <div className="space-y-2">
              {hub.familyBusinesses.map((b) => (
                <div key={b.businessId} className="p-3 rounded-xl bg-black/35 border border-white/12 text-xs space-y-1">
                  <div className="font-bold text-white">{b.nameTh}</div>
                  <div className="text-stone-400">
                    สถานะกิจการ: {b.operationalStatus} · พนักงาน{' '}
                    <span className="font-mono-num">{b.employeeCount}</span> คน · สัญญาที่รักษาไว้{' '}
                    <span className="font-mono-num">{b.preservedContractsCount}</span> ฉบับ
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 8. ศาสตร์และองค์ความรู้ */}
      {activeSection === 'knowledge' && (
        <section className={`rounded-xl border p-4 ${cardSurface} space-y-3`}>
          <h4 className={`text-sm font-bold flex items-center gap-2 ${accentText}`}>
            <BookOpen className="w-4 h-4" />
            <span>ศาสตร์และองค์ความรู้ประจำตระกูล ({hub.ancestralKnowledge.length})</span>
          </h4>
          <p className="text-xs text-stone-400">
            องค์ความรู้ของบรรพบุรุษต้องศึกษาและฝึกฝนจริง ไม่สามารถรับความชำนาญทันทีจากการสืบทอด
          </p>

          {hub.ancestralKnowledge.length === 0 ? (
            <p className="text-xs text-stone-400">ยังไม่มีตำราหรือบันทึกองค์ความรู้ในคลังตระกูล</p>
          ) : (
            <div className="space-y-2">
              {hub.ancestralKnowledge.map((k) => {
                const pct = k.understandingByCharId[hub.activePlayerCharacterId] || 0;
                return (
                  <div key={k.knowledgeId} className="p-3 rounded-xl bg-black/35 border border-white/12 text-xs space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="font-bold text-white">{k.titleTh}</div>
                        <div className="text-stone-400">
                          ผู้ประพันธ์: {k.creatorNamesTh.join(', ')} · สถานะ: {k.preservationStatus} · ความเข้าใจของคุณ{' '}
                          <span className="font-mono-num text-cyan-300">{pct}%</span>
                        </div>
                      </div>
                      {canManage && pct < 100 && (
                        <button
                          type="button"
                          onClick={() =>
                            runCmd(
                              'DynStudyAncestralKnowledge3',
                              { knowledgeId: k.knowledgeId, monthsStudied: 1 },
                              `ศึกษา ${k.titleTh} เพิ่มเติม 1 เดือนแล้ว`
                            )
                          }
                          className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold cursor-pointer ${primaryBtn}`}
                        >
                          ศึกษาต่อ (+1 เดือน)
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {canManage && (
            <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={newKnowledgeTitle}
                onChange={(e) => setNewKnowledgeTitle(e.target.value)}
                placeholder="บันทึกตำราหรือบทเรียนชีวิตใหม่..."
                className="flex-1 min-h-[44px] px-3 rounded-xl bg-black/40 border border-white/15 text-xs text-white"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newKnowledgeTitle.trim()) return;
                  runCmd(
                    'DynRecordAncestralKnowledge3',
                    {
                      titleTh: newKnowledgeTitle.trim(),
                      category: 'LIFE_LESSON',
                    },
                    'บันทึกองค์ความรู้ลงคลังตระกูลแล้ว'
                  );
                  setNewKnowledgeTitle('');
                }}
                className={`min-h-[44px] px-4 rounded-xl text-xs font-bold cursor-pointer ${primaryBtn}`}
              >
                จดบันทึกองค์ความรู้
              </button>
            </div>
          )}
        </section>
      )}

      {/* 9. ประเพณีและแนวทางของตระกูล */}
      {activeSection === 'traditions' && (
        <section className={`rounded-xl border p-4 ${cardSurface} space-y-3`}>
          <h4 className={`text-sm font-bold flex items-center gap-2 ${accentText}`}>
            <Crown className="w-4 h-4" />
            <span>ประเพณีและแนวทางของตระกูล ({hub.traditions.length})</span>
          </h4>
          {hub.traditions.length === 0 ? (
            <p className="text-xs text-stone-400">ยังไม่มีประเพณีที่ก่อตัวจากการปฏิบัติต่อเนื่องของสมาชิก</p>
          ) : (
            <div className="space-y-2">
              {hub.traditions.map((tr) => (
                <div key={tr.traditionId} className="p-3 rounded-xl bg-black/35 border border-white/12 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white">{tr.nameTh}</span>
                    <span className="font-mono-num text-amber-300">
                      {tr.sustainedActivityMonths} / {tr.requiredSustainedMonths} เดือน
                    </span>
                  </div>
                  <div className="text-stone-400">
                    สถานะ: {tr.status} · ผู้ร่วมปฏิบัติ{' '}
                    <span className="font-mono-num">{tr.adherentCharacterIds.length}</span> คน
                  </div>
                </div>
              ))}
            </div>
          )}
          {canManage && (
            <button
              type="button"
              onClick={() =>
                runCmd(
                  'DynCultivateTradition3',
                  {
                    traditionId: 'trad_08_seasonal_gathering',
                    monthsPracticed: 1,
                  },
                  'บันทึกการปฏิบัติประเพณีครอบครัวเรียบร้อยแล้ว'
                )
              }
              className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
            >
              ร่วมปฏิบัติประเพณีรวมญาติประจำเดือน
            </button>
          )}
        </section>
      )}

      {/* 10. สิ่งของสำคัญ */}
      {activeSection === 'heirlooms' && (
        <section className={`rounded-xl border p-4 ${cardSurface} space-y-3`}>
          <h4 className={`text-sm font-bold flex items-center gap-2 ${accentText}`}>
            <Sparkles className="w-4 h-4" />
            <span>สิ่งของสำคัญประจำตระกูล ({hub.heirlooms.length})</span>
          </h4>
          {hub.heirlooms.length === 0 ? (
            <p className="text-xs text-stone-400">ยังไม่มีสิ่งของสำคัญที่ขึ้นทะเบียนประจำตระกูล</p>
          ) : (
            <div className="space-y-2">
              {hub.heirlooms.map((h) => (
                <div key={h.heirloomId} className="p-3 rounded-xl bg-black/35 border border-white/12 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white">{h.nameTh}</span>
                    <span className="font-mono-num text-stone-300">สภาพ {h.conditionPct}%</span>
                  </div>
                  <div className="text-stone-400">
                    ผู้ครอบครองปัจจุบัน: {h.currentOwnerId} · ผู้สร้าง: {h.originalCreatorNameTh} · ประวัติการส่งต่อ{' '}
                    <span className="font-mono-num">{h.ownershipHistory.length}</span> ครั้ง
                  </div>
                  <div className="text-stone-300">{h.legacyDesignationTh}</div>
                </div>
              ))}
            </div>
          )}

          {canManage && (
            <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={newHeirloomName}
                onChange={(e) => setNewHeirloomName(e.target.value)}
                placeholder="ชื่อสิ่งของสำคัญที่จะขึ้นทะเบียน..."
                className="flex-1 min-h-[44px] px-3 rounded-xl bg-black/40 border border-white/15 text-xs text-white"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newHeirloomName.trim()) return;
                  runCmd(
                    'DynConsecrateHeirloom3',
                    {
                      itemInstanceId: `item_heir_${state.tick}_${hub.heirlooms.length + 1}`,
                      nameTh: newHeirloomName.trim(),
                      category: 'KEEPSAKE',
                      legacyDesignationTh: 'ของที่ระลึกที่มีคุณค่าทางประวัติศาสตร์ของครอบครัว',
                    },
                    'ขึ้นทะเบียนสิ่งของสำคัญประจำตระกูลแล้ว'
                  );
                  setNewHeirloomName('');
                }}
                className={`min-h-[44px] px-4 rounded-xl text-xs font-bold cursor-pointer ${primaryBtn}`}
              >
                ขึ้นทะเบียนสิ่งของสำคัญ
              </button>
            </div>
          )}
        </section>
      )}

      {/* 11. ประวัติศาสตร์สายตระกูล (All 5 Scopes + Butterfly Links) */}
      {activeSection === 'history' && (
        <section className={`rounded-xl border p-4 ${cardSurface} space-y-3`}>
          <h4 className={`text-sm font-bold flex items-center gap-2 ${accentText}`}>
            <History className="w-4 h-4" />
            <span>ประวัติศาสตร์สายตระกูล ({filteredTimeline.length} รายการ)</span>
          </h4>

          <div className="flex flex-wrap gap-1.5">
            {TIMELINE_SCOPE_LABELS.map((item) => (
              <button
                key={item.scope}
                type="button"
                onClick={() => setTimelineScope(item.scope)}
                className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold border cursor-pointer ${
                  timelineScope === item.scope
                    ? activeTabBtn
                    : 'bg-black/30 text-stone-300 border-white/10 hover:bg-white/10'
                }`}
              >
                {item.labelTh}
              </button>
            ))}
          </div>

          {filteredTimeline.length === 0 ? (
            <p className="text-xs text-stone-400 py-3">ยังไม่มีบันทึกเหตุการณ์ในขอบเขตที่เลือก</p>
          ) : (
            <div className="space-y-2">
              {filteredTimeline.map((entry) => (
                <div key={entry.recordId} className="p-3 rounded-xl bg-black/35 border border-white/12 text-xs space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-white">{entry.titleTh}</span>
                    <span className="font-mono-num text-stone-400">
                      ปีโลกที่ {entry.worldYear} · รุ่นที่ {entry.generationNumber}
                    </span>
                  </div>
                  <div className="text-stone-300 leading-relaxed">{entry.descriptionTh}</div>
                </div>
              ))}
            </div>
          )}

          {hub.butterflyLinks.length > 0 && (
            <div className="pt-2 border-t border-white/10 space-y-2">
              <div className="text-xs font-bold text-amber-200">
                สายโซ่เหตุและผลข้ามรุ่น ({hub.butterflyLinks.length})
              </div>
              {hub.butterflyLinks.slice(0, 6).map((b) => (
                <div key={b.linkId} className="p-2.5 rounded-lg bg-black/30 border border-white/10 text-xs">
                  <div className="text-stone-200">
                    {b.originActionTh}
                    {b.downstreamSteps.length > 0 ? ` → ${b.downstreamSteps[b.downstreamSteps.length - 1].outcomeTh}` : ''}
                  </div>
                  <div className="text-stone-400 font-mono-num mt-0.5">
                    เริ่มรุ่นที่ {b.originGeneration} (ปีโลกที่ {TimeEngine.getWorldYear(b.originWorldMonth)}) · ผลกระทบต่อเนื่อง{' '}
                    {b.downstreamSteps.length} ขั้น · สถานะ {b.status}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
