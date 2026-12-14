import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Crown,
  Edit3,
  GitBranch,
  History,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import { DynastyMemberNode, GameState } from '../types/game';
import {
  MAX_ACTIVE_DYNASTY_TRADITIONS,
  Phase97BDynastyEngine,
} from '../engine/Phase97BDynastyEngine';
import { TimeEngine } from '../engine/TimeEngine';

type DynastySubTab = 'overview' | 'tree' | 'traditions' | 'chronicle';

interface Phase97BDynastyPanelProps {
  state: GameState;
  canManage?: boolean;
  onRenameDynasty?: (newName: string) => void;
  onAdoptTradition?: (traditionId: string) => void;
  onSelectNpcId?: (npcId: string) => void;
}

const TRADITION_CATEGORY_LABELS: Record<string, string> = {
  MARTIAL: 'วิถีนักรบ',
  SCHOLARLY: 'วิถีปราชญ์',
  MERCANTILE: 'วิถีพาณิชย์',
  ARCANE_OR_HUNTER: 'วิถีพลังพิเศษ',
  FAMILY_BOND: 'สายสัมพันธ์ครอบครัว',
};

const REPUTATION_TIER_COLORS: Record<string, string> = {
  OBSCURE: 'text-stone-300 border-stone-500/40 bg-stone-500/15',
  RECOGNIZED: 'text-sky-200 border-sky-400/40 bg-sky-500/15',
  INFLUENTIAL: 'text-emerald-200 border-emerald-400/40 bg-emerald-500/15',
  RENOWNED: 'text-amber-200 border-amber-400/40 bg-amber-500/15',
  LEGENDARY: 'text-purple-200 border-purple-400/50 bg-purple-500/20',
};

export const Phase97BDynastyPanel: React.FC<Phase97BDynastyPanelProps> = ({
  state,
  canManage = false,
  onRenameDynasty,
  onAdoptTradition,
  onSelectNpcId,
}) => {
  const [subTab, setSubTab] = useState<DynastySubTab>('overview');
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState('');

  const isIsekai = state.character.world === 'isekai';
  const accentText = isIsekai ? 'text-amber-300' : 'text-cyan-300';
  const accentBorder = isIsekai ? 'border-[#7549F8]/40' : 'border-[#27E5FF]/40';
  const accentActiveTab = isIsekai
    ? 'bg-[#7549F8]/30 border-[#7549F8]/70 text-amber-200'
    : 'bg-[#27E5FF]/20 border-[#27E5FF]/60 text-cyan-200';

  const view = useMemo(
    () => Phase97BDynastyEngine.buildDynastyFamilyTreeView(state),
    [state]
  );

  const worldMonth = state.worldMonth ?? state.tick;
  const worldYear = TimeEngine.getWorldYear(worldMonth);
  const npcIdSet = useMemo(
    () => new Set((state.npcs || []).map((n) => n.id)),
    [state.npcs]
  );

  const startRename = () => {
    setDraftName(view.dynastyName);
    setIsEditingName(true);
  };

  const commitRename = () => {
    if (!onRenameDynasty) return;
    const trimmed = draftName.trim();
    if (trimmed.length >= 2) {
      onRenameDynasty(trimmed);
      setIsEditingName(false);
    }
  };

  const formatMemberAge = (m: DynastyMemberNode): string => {
    if (!m.alive && typeof m.deathWorldMonth === 'number') {
      const lifespan = Math.max(0, m.deathWorldMonth - m.birthWorldMonth);
      return `สิ้นอายุขัย ${TimeEngine.formatLifeAge(lifespan)}`;
    }
    const ageMonths = Math.max(0, worldMonth - m.birthWorldMonth);
    return `อายุ ${TimeEngine.formatLifeAge(ageMonths)}`;
  };

  return (
    <div
      className={`rounded-xl border ${accentBorder} bg-black/30 p-3.5 sm:p-4 space-y-3.5 text-xs text-stone-100`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2.5 border-b border-white/10 pb-3">
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold text-stone-400">
            ระบบตระกูลและพงศาวดารสายเลือด • ปีโลกที่ {worldYear} ({worldMonth} เดือน)
          </div>
          {isEditingName && canManage && onRenameDynasty ? (
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                maxLength={36}
                placeholder="ตั้งชื่อตระกูล..."
                className="flex-1 min-w-[160px] px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/20 text-white text-xs focus:outline-none focus:border-amber-400"
              />
              <button
                type="button"
                onClick={commitRename}
                className="px-3 py-1.5 rounded-lg bg-emerald-600/80 hover:bg-emerald-500 text-white font-bold cursor-pointer"
              >
                บันทึก
              </button>
              <button
                type="button"
                onClick={() => setIsEditingName(false)}
                className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-stone-200 cursor-pointer"
              >
                ยกเลิก
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              <Crown className={`w-4 h-4 shrink-0 ${accentText}`} />
              <h3 className={`text-sm sm:text-base font-extrabold ${accentText} truncate`}>
                {view.dynastyName}
              </h3>
              {canManage && onRenameDynasty && (
                <button
                  type="button"
                  onClick={startRename}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-[11px] text-stone-200 cursor-pointer"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>เปลี่ยนชื่อตระกูล</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Reputation Tier Pill */}
        <div
          className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold shrink-0 ${
            REPUTATION_TIER_COLORS[view.reputation.tierCode] ||
            REPUTATION_TIER_COLORS.OBSCURE
          }`}
        >
          ชื่อเสียงตระกูล: {view.reputation.overallScore}/100 ({view.reputation.tierLabelThai})
        </div>
      </div>

      {/* Sub-navigation Tabs (4 compact buttons, Mobile Portrait friendly) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        <button
          type="button"
          onClick={() => setSubTab('overview')}
          className={`min-h-[36px] px-2.5 py-1.5 rounded-lg border font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
            subTab === 'overview'
              ? accentActiveTab
              : 'bg-white/5 border-white/10 text-stone-300 hover:bg-white/10'
          }`}
        >
          <Crown className="w-3.5 h-3.5 shrink-0" />
          <span>ภาพรวม</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('tree')}
          className={`min-h-[36px] px-2.5 py-1.5 rounded-lg border font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
            subTab === 'tree'
              ? accentActiveTab
              : 'bg-white/5 border-white/10 text-stone-300 hover:bg-white/10'
          }`}
        >
          <GitBranch className="w-3.5 h-3.5 shrink-0" />
          <span>แผนผัง ({view.totalMembers})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('traditions')}
          className={`min-h-[36px] px-2.5 py-1.5 rounded-lg border font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
            subTab === 'traditions'
              ? accentActiveTab
              : 'bg-white/5 border-white/10 text-stone-300 hover:bg-white/10'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" />
          <span>ประเพณี ({view.traditions.length}/{MAX_ACTIVE_DYNASTY_TRADITIONS})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('chronicle')}
          className={`min-h-[36px] px-2.5 py-1.5 rounded-lg border font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
            subTab === 'chronicle'
              ? accentActiveTab
              : 'bg-white/5 border-white/10 text-stone-300 hover:bg-white/10'
          }`}
        >
          <History className="w-3.5 h-3.5 shrink-0" />
          <span>พงศาวดาร ({view.historicalAchievements.length})</span>
        </button>
      </div>

      {/* TAB 1: OVERVIEW & REPUTATION */}
      {subTab === 'overview' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="p-2.5 rounded-lg bg-black/35 border border-white/10">
              <div className="text-[11px] text-stone-400">ผู้ก่อตั้งตระกูล</div>
              <div className="font-bold text-white truncate">
                {view.founder?.name || state.dynastyOverview?.founderName || state.character.name}
              </div>
              <div className="text-[10px] text-stone-400">
                {view.founder?.alive ? 'ยังมีชีวิต' : 'บรรพบุรุษผู้ล่วงลับ'}
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-black/35 border border-white/10">
              <div className="text-[11px] text-stone-400">รุ่นที่ผู้เล่นควบคุม</div>
              <div className="font-mono-num font-bold text-amber-300">
                {view.playedGenerations.length} รุ่นที่เล่น
              </div>
              <div className="text-[10px] text-stone-400">
                สายตระกูล {view.branches.length} สาย
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-black/35 border border-white/10">
              <div className="text-[11px] text-stone-400">สมาชิกในสายเลือด</div>
              <div className="font-mono-num font-bold text-emerald-300">
                มีชีวิต {view.livingMembers} คน
              </div>
              <div className="text-[10px] text-stone-400 font-mono-num">
                ล่วงลับ {view.deceasedMembers} • รวม {view.totalMembers}
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-black/35 border border-white/10">
              <div className="text-[11px] text-stone-400">เครือญาติของรุ่นปัจจุบัน</div>
              <div className="font-mono-num font-bold text-cyan-300">
                บรรพบุรุษ {view.ancestorsOfCurrent.length}
              </div>
              <div className="text-[10px] text-stone-400 font-mono-num">
                ผู้สืบเชื้อสาย {view.descendantsOfCurrent.length} คน
              </div>
            </div>
          </div>

          {/* Family Reputation Breakdown */}
          <div className="p-3 rounded-lg bg-black/35 border border-white/10 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="font-bold text-amber-200 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" />
                <span>เกียรติภูมิและอิทธิพลตระกูล (Family Reputation)</span>
              </div>
              <span className="font-mono-num text-[11px] text-stone-300">
                รวม {view.reputation.overallScore}/100
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { label: 'เกียรติยศ', val: view.reputation.honor, color: 'bg-amber-400' },
                { label: 'ฐานะมั่งคั่ง', val: view.reputation.wealthPrestige, color: 'bg-emerald-400' },
                { label: 'บารมีพลัง', val: view.reputation.powerRenown, color: 'bg-purple-400' },
                { label: 'อิทธิพลสังคม', val: view.reputation.civicInfluence, color: 'bg-cyan-400' },
              ].map((axis) => (
                <div key={axis.label} className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-stone-300">{axis.label}</span>
                    <span className="font-mono-num font-bold text-white">{axis.val}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${axis.color}`}
                      style={{ width: `${Math.max(4, Math.min(100, axis.val))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Integrity Validation Status */}
          <div
            className={`p-2.5 rounded-lg border flex items-center justify-between gap-2 text-[11px] ${
              view.validation.isValid
                ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200'
                : 'bg-rose-950/30 border-rose-500/40 text-rose-200'
            }`}
          >
            <div className="flex items-center gap-1.5">
              {view.validation.isValid ? (
                <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-400" />
              ) : (
                <ShieldAlert className="w-4 h-4 shrink-0 text-rose-400" />
              )}
              <span>
                {view.validation.isValid
                  ? 'ความสมบูรณ์ของแผนผังตระกูล: ถูกต้อง ไม่พบวงจรเครือญาติย้อนกลับ'
                  : `พบความผิดปกติในแผนผังตระกูล (${view.validation.cyclePaths.length} วงจร / ${view.validation.invalidChronologyEdges.length} ลำดับเวลา)`}
              </span>
            </div>
            <span className="font-mono-num text-[10px] opacity-80 shrink-0">
              ID: {view.dynastyId.slice(0, 14)}
            </span>
          </div>
        </div>
      )}

      {/* TAB 2: EXTENDED FAMILY TREE & BRANCHES */}
      {subTab === 'tree' && (
        <div className="space-y-3.5">
          {/* Current Character Ancestors & Descendants Quick Chips */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="p-2.5 rounded-lg bg-black/35 border border-white/10 space-y-1.5">
              <div className="font-bold text-amber-200 text-[11px]">
                บรรพบุรุษสายตรงของ {state.character.name} ({view.ancestorsOfCurrent.length})
              </div>
              {view.ancestorsOfCurrent.length === 0 ? (
                <div className="text-stone-400 text-[11px]">
                  ไม่มีบรรพบุรุษบันทึกไว้เพิ่มเติม (ไม่สร้างญาติปลอมย้อนหลัง)
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {view.ancestorsOfCurrent.map((anc) => (
                    <span
                      key={anc.characterId}
                      className="px-2 py-0.5 rounded bg-white/10 text-stone-200 text-[11px]"
                    >
                      {anc.name} ({anc.kinshipRelationToFounderThai})
                      {anc.playedGenerationNumber
                        ? ` • เล่นรุ่น ${anc.playedGenerationNumber}`
                        : ''}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="p-2.5 rounded-lg bg-black/35 border border-white/10 space-y-1.5">
              <div className="font-bold text-emerald-200 text-[11px]">
                ผู้สืบเชื้อสายของ {state.character.name} ({view.descendantsOfCurrent.length})
              </div>
              {view.descendantsOfCurrent.length === 0 ? (
                <div className="text-stone-400 text-[11px]">
                  ยังไม่มีลูกหลานสายตรงในบันทึกปัจจุบัน
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {view.descendantsOfCurrent.map((desc) => (
                    <span
                      key={desc.characterId}
                      className={`px-2 py-0.5 rounded text-[11px] ${
                        desc.alive
                          ? 'bg-emerald-500/20 text-emerald-200'
                          : 'bg-white/10 text-stone-400 line-through'
                      }`}
                    >
                      {desc.name} ({desc.kinshipRelationToFounderThai})
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Layered Family Tree by Real Kinship Depth */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="font-bold text-cyan-200 flex items-center gap-1.5">
                <GitBranch className="w-3.5 h-3.5" />
                <span>แผนผังสายเลือดจำแนกตามชั้นเครือญาติจริง</span>
              </div>
              <span className="text-[10px] text-stone-400">
                แยกลำดับรุ่นที่เล่นออกจากชั้นเครือญาติจริง
              </span>
            </div>

            {view.membersByDepth.map((layer) => (
              <div
                key={`layer_${String(layer.depth)}`}
                className="p-2.5 rounded-lg bg-black/35 border border-white/10 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-bold text-amber-200">{layer.labelThai}</span>
                  <span className="font-mono-num text-stone-400">
                    {layer.members.length} คน
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {layer.members.map((m) => {
                    const clickable =
                      Boolean(onSelectNpcId) && !m.isCurrentPlayer && npcIdSet.has(m.characterId);
                    return (
                      <div
                        key={m.characterId}
                        onClick={() => {
                          if (clickable && onSelectNpcId) onSelectNpcId(m.characterId);
                        }}
                        className={`p-2.5 rounded-lg border transition space-y-1 ${
                          m.isCurrentPlayer
                            ? isIsekai
                              ? 'bg-[#7549F8]/20 border-[#7549F8]/60'
                              : 'bg-[#27E5FF]/15 border-[#27E5FF]/60'
                            : m.alive
                            ? 'bg-white/5 border-white/10'
                            : 'bg-black/45 border-white/5 opacity-80'
                        } ${clickable ? 'cursor-pointer hover:border-amber-400/50' : ''}`}
                      >
                        <div className="flex items-center justify-between gap-1.5 flex-wrap">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-bold text-white truncate">{m.name}</span>
                            {m.isCurrentPlayer && (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-500/25 text-emerald-200 text-[10px] font-bold">
                                กำลังควบคุม
                              </span>
                            )}
                            {m.wasPlayed && m.playedGenerationNumber && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/25 text-amber-200 text-[10px] font-bold">
                                รุ่นที่เล่น #{m.playedGenerationNumber}
                              </span>
                            )}
                          </div>
                          <span
                            className={`text-[10px] font-bold ${
                              m.alive ? 'text-emerald-300' : 'text-rose-300'
                            }`}
                          >
                            {m.alive ? 'มีชีวิต' : 'ล่วงลับ'}
                          </span>
                        </div>
                        <div className="text-[11px] text-stone-300">
                          {m.kinshipRelationToFounderThai}
                          {m.isAdopted ? ' (บุตรบุญธรรม)' : ''} • {formatMemberAge(m)}
                        </div>
                        <div className="text-[11px] text-stone-400 flex flex-wrap items-center justify-between gap-1">
                          <span className="truncate">
                            {m.careerName}
                            {m.highestRank !== 'NONE' ? ` • Rank ${m.highestRank}` : ''}
                          </span>
                          <span className="text-[10px] text-cyan-300/90 truncate">
                            {m.branchName}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Family Branches (Main Line & Cadet Branches) */}
          <div className="space-y-2">
            <div className="font-bold text-purple-200 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              <span>สายตระกูลหลักและสายรอง (Family Branches — {view.branches.length} สาย)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {view.branches.map((br) => (
                <div
                  key={br.branchId}
                  className={`p-2.5 rounded-lg border space-y-1 ${
                    br.isMainBranch
                      ? 'bg-amber-500/10 border-amber-400/35'
                      : 'bg-black/35 border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white truncate">{br.branchName}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-amber-200 shrink-0">
                      {br.isMainBranch ? 'สายหลัก' : 'สายรอง'}
                    </span>
                  </div>
                  <div className="text-[11px] text-stone-300">
                    ผู้ตั้งสาย: {br.branchFounderName} • ผู้นำสาย: <strong>{br.headName}</strong>
                  </div>
                  <div className="text-[11px] text-stone-400 font-mono-num flex justify-between">
                    <span>
                      สมาชิกมีชีวิต {br.livingMemberCount} / รวม {br.memberIds.length} คน
                    </span>
                    <span className="text-amber-300">บารมี {br.branchPrestige}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TRADITIONS & DYNASTY GOALS */}
      {subTab === 'traditions' && (
        <div className="space-y-3.5">
          {/* Active Traditions */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="font-bold text-amber-200 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                <span>
                  ประเพณีประจำตระกูลที่บัญญัติแล้ว ({view.traditions.length}/
                  {MAX_ACTIVE_DYNASTY_TRADITIONS})
                </span>
              </div>
              <span className="text-[10px] text-stone-400">ส่งผลต่อเนื่องทุกชั่วอายุคน</span>
            </div>

            {view.traditions.length === 0 ? (
              <div className="p-3 rounded-lg bg-black/35 border border-white/10 text-stone-400">
                ตระกูลยังไม่ได้บัญญัติประเพณีประจำตระกูล สามารถเลือกบัญญัติได้ด้านล่างเมื่อครบเงื่อนไข
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {view.traditions.map((tr) => (
                  <div
                    key={tr.traditionId}
                    className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-400/35 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-amber-200">{tr.nameThai}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-stone-200">
                        {TRADITION_CATEGORY_LABELS[tr.category] || tr.category}
                      </span>
                    </div>
                    <div className="italic text-[11px] text-stone-300">“{tr.mottoThai}”</div>
                    <div className="text-[11px] text-emerald-300">{tr.effectSummaryThai}</div>
                    <div className="text-[10px] text-stone-400">
                      บัญญัติโดย {tr.adoptedByCharacterName} (รุ่นที่ {tr.adoptedInGeneration} •
                      ปีโลกที่ {TimeEngine.getWorldYear(tr.adoptedAtWorldMonth)})
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Available Traditions to Adopt */}
          {canManage && onAdoptTradition && view.traditions.length < MAX_ACTIVE_DYNASTY_TRADITIONS && (
            <div className="space-y-2">
              <div className="font-bold text-cyan-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>ประเพณีที่สามารถบัญญัติได้</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {view.availableTraditions.map((def) => {
                  const meetsGen = (state.generationNumber || 1) >= def.minGenerationRequired;
                  const meetsRep = view.reputation.overallScore >= def.minReputationRequired;
                  const meetsMoney = state.character.stats.money >= def.adoptionCostMoney;
                  const canAdopt = meetsGen && meetsRep && meetsMoney;
                  return (
                    <div
                      key={def.traditionId}
                      className="p-2.5 rounded-lg bg-black/35 border border-white/10 flex flex-col justify-between gap-2"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-white">{def.nameThai}</span>
                          <span className="text-[10px] font-mono-num text-amber-300">
                            {def.adoptionCostMoney.toLocaleString()} 🪙
                          </span>
                        </div>
                        <div className="text-[11px] text-stone-400">{def.descriptionThai}</div>
                        <div className="text-[11px] text-emerald-300">{def.effectSummaryThai}</div>
                        <div className="text-[10px] text-stone-400">
                          เงื่อนไข: รุ่น ≥ {def.minGenerationRequired} • ชื่อเสียงตระกูล ≥{' '}
                          {def.minReputationRequired}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!canAdopt}
                        onClick={() => onAdoptTradition(def.traditionId)}
                        className={`w-full min-h-[34px] px-3 py-1.5 rounded-lg font-bold text-[11px] transition ${
                          canAdopt
                            ? 'bg-amber-500/80 hover:bg-amber-400 text-stone-950 cursor-pointer'
                            : 'bg-white/5 text-stone-500 cursor-not-allowed'
                        }`}
                      >
                        {canAdopt
                          ? 'บัญญัติประเพณีตระกูล'
                          : !meetsGen
                          ? `ต้องถึงรุ่นที่ ${def.minGenerationRequired}`
                          : !meetsRep
                          ? `ต้องการชื่อเสียงตระกูล ${def.minReputationRequired}`
                          : 'เงินสดไม่เพียงพอ'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Multi-Generational Dynasty Goals */}
          <div className="space-y-2">
            <div className="font-bold text-emerald-200 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5" />
              <span>
                เป้าหมายระยะยาวของตระกูล (Dynasty Goals —{' '}
                {view.goals.filter((g) => g.completed).length}/{view.goals.length})
              </span>
            </div>
            <div className="space-y-2">
              {view.goals.map((goal) => (
                <div
                  key={goal.goalId}
                  className={`p-2.5 rounded-lg border space-y-1.5 ${
                    goal.completed
                      ? 'bg-emerald-950/30 border-emerald-500/35'
                      : 'bg-black/35 border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-bold text-white">
                      {goal.completed && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      )}
                      <span>{goal.titleThai}</span>
                    </div>
                    <span className="font-mono-num text-[11px] text-amber-200 shrink-0">
                      {goal.currentValue.toLocaleString()} / {goal.targetValue.toLocaleString()} (
                      {goal.progressPct}%)
                    </span>
                  </div>
                  <div className="text-[11px] text-stone-400">{goal.descriptionThai}</div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        goal.completed ? 'bg-emerald-400' : 'bg-cyan-400'
                      }`}
                      style={{ width: `${Math.max(2, Math.min(100, goal.progressPct))}%` }}
                    />
                  </div>
                  {goal.completed && goal.completedByCharacterName && (
                    <div className="text-[10px] text-emerald-300">
                      สำเร็จในสมัยของ {goal.completedByCharacterName} (ปีโลกที่{' '}
                      {TimeEngine.getWorldYear(goal.completedAtWorldMonth ?? worldMonth)}) • +
                      {goal.rewardReputationBonus} ชื่อเสียงตระกูล
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: PLAYED GENERATIONS & HISTORICAL ACHIEVEMENTS */}
      {subTab === 'chronicle' && (
        <div className="space-y-3.5">
          {/* Played Generations Sequence (Strictly separated from real kinship depth) */}
          <div className="space-y-2">
            <div className="font-bold text-amber-200 flex items-center gap-1.5">
              <History className="w-3.5 h-3.5" />
              <span>ลำดับตัวละครที่ผู้เล่นควบคุม (Played Generations)</span>
            </div>
            <div className="space-y-1.5">
              {view.playedGenerations.map((pg) => (
                <div
                  key={`${pg.characterId}_${pg.playedGenerationNumber}`}
                  className={`p-2.5 rounded-lg border space-y-1 ${
                    pg.isActive
                      ? 'bg-emerald-950/25 border-emerald-500/35'
                      : 'bg-black/35 border-white/10'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 font-bold">
                        รุ่นที่เล่น #{pg.playedGenerationNumber}
                      </span>
                      <span className="font-bold text-white">{pg.name}</span>
                      {pg.isActive && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/25 text-emerald-200 font-bold">
                          รุ่นปัจจุบัน
                        </span>
                      )}
                    </div>
                    <span className="font-mono-num text-[11px] text-cyan-300">
                      ชั้นเครือญาติจริง:{' '}
                      {pg.kinshipDepthFromFounder === null
                        ? 'คู่สมรส/เครือญาติ'
                        : `ชั้นที่ ${pg.kinshipDepthFromFounder}`}
                    </span>
                  </div>
                  <div className="text-[11px] text-stone-300">
                    ความสัมพันธ์จริงกับรุ่นก่อนหน้า: <strong>{pg.actualKinshipRelationToPrevious}</strong>
                    {pg.skippedKinshipGenerations > 0 && (
                      <span className="ml-1.5 px-1.5 py-0.5 rounded bg-purple-500/25 text-purple-200 text-[10px] font-bold">
                        สืบทอดข้าม {pg.skippedKinshipGenerations} ชั้นเครือญาติ
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-stone-400 font-mono-num">
                    เริ่มควบคุมปีโลกที่ {TimeEngine.getWorldYear(pg.startWorldMonth)}
                    {typeof pg.endWorldMonth === 'number'
                      ? ` — สิ้นสุดปีโลกที่ ${TimeEngine.getWorldYear(pg.endWorldMonth)}`
                      : ' — กำลังดำเนินชีวิต'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Historical Achievements Chronicle */}
          <div className="space-y-2">
            <div className="font-bold text-cyan-200 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" />
              <span>
                ความสำเร็จประวัติศาสตร์ของตระกูล ({view.historicalAchievements.length} รายการ)
              </span>
            </div>
            <div className="space-y-1.5">
              {view.historicalAchievements.map((ach) => (
                <div
                  key={ach.achievementId}
                  className="p-2.5 rounded-lg bg-black/35 border border-white/10 space-y-0.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-amber-200">{ach.titleThai}</span>
                    <span className="font-mono-num text-[10px] text-stone-400 shrink-0">
                      ปีโลกที่ {TimeEngine.getWorldYear(ach.unlockedAtWorldMonth)} • รุ่นที่{' '}
                      {ach.playedGenerationNumber}
                    </span>
                  </div>
                  <div className="text-[11px] text-stone-300">{ach.descriptionThai}</div>
                  <div className="text-[10px] text-emerald-300/90">
                    ผู้สร้างประวัติศาสตร์: {ach.achievedByCharacterName} · หลักฐาน: {ach.evidenceThai}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
