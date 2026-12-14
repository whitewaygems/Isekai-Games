import React, { useState } from 'react';
import {
  CheckCircle2,
  Coins,
  Crown,
  GitBranch,
  History,
  Shield,
  Sparkles,
  UserCheck,
  Users,
  X
} from 'lucide-react';
import { GameState, GenerationIntroBanner, SuccessorCandidate } from '../types/game';
import { TimeEngine } from '../engine/TimeEngine';
import { Phase97BDynastyPanel } from './Phase97BDynastyPanel';
import { Phase97CWillAndEstatePanel } from './Phase97CWillAndEstatePanel';
import { Phase97DKnowledgePanel } from './Phase97DKnowledgePanel';
import { Phase97EGenerationalChroniclePanel } from './Phase97EGenerationalChroniclePanel';

// ============================================================================
// 1. SUCCESSOR SELECTION MODAL (Phase 9.7A — Section 3)
// ============================================================================
interface SuccessorSelectionModalProps {
  isOpen: boolean;
  state: GameState;
  candidates: SuccessorCandidate[];
  onClose: () => void;
  onConfirmTransfer: (successorNpcId: string) => void;
}

export const SuccessorSelectionModal: React.FC<SuccessorSelectionModalProps> = ({
  isOpen,
  state,
  candidates,
  onClose,
  onConfirmTransfer
}) => {
  const [selectedNpcId, setSelectedNpcId] = useState<string | null>(
    candidates[0]?.npcId ?? null
  );
  const [confirming, setConfirming] = useState(false);

  if (!isOpen) return null;

  const isIsekai = state.character.world === 'isekai';
  const currencyLabel = isIsekai ? 'เหรียญทอง' : 'เครดิต';
  const effectiveSelectedId =
    candidates.some((c) => c.npcId === selectedNpcId)
      ? selectedNpcId
      : candidates[0]?.npcId ?? null;
  const selectedCandidate =
    candidates.find((c) => c.npcId === effectiveSelectedId) || null;
  const currentWorldYear = TimeEngine.getWorldYear(state.worldMonth ?? state.tick);
  const nextGenNumber = (state.generationNumber || 1) + 1;

  const accentBorder = isIsekai ? 'border-[#7549F8]/50' : 'border-[#27E5FF]/50';
  const accentTitle = isIsekai ? 'text-[#FFC857]' : 'text-[#27E5FF]';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className={`bg-[#0D132B] border ${accentBorder} rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl text-stone-100 overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 px-4 sm:px-5 py-3.5 border-b border-white/10 bg-black/30 flex items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold text-stone-400">
              สืบสานสายเลือดในโลกเดิม • รุ่นที่ {nextGenNumber} • ปีโลกที่ {currentWorldYear}
            </div>
            <h3 className={`text-base sm:text-lg font-extrabold flex items-center gap-2 ${accentTitle}`}>
              <Users className="w-5 h-5 shrink-0" />
              <span>เลือกผู้สืบทอดจากลูกหลานสายตรงที่ยังมีชีวิตอยู่</span>
            </h3>
            <p className="text-xs text-stone-300 mt-0.5">
              โลก ประวัติศาสตร์ NPC องค์กร เศรษฐกิจ และการเมืองทั้งหมดจะดำเนินต่อไปจากจุดเดิม โดยไม่รีเซ็ตอายุ พลัง หรืออาชีพของผู้สืบทอด
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างเลือกผู้สืบทอด"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-stone-200 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Candidate List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          {candidates.length === 0 ? (
            <div className="p-6 rounded-xl bg-black/35 border border-white/10 text-center space-y-2">
              <p className="text-sm font-bold text-amber-300">
                ไม่พบลูกหลานสายตรงที่ยังมีชีวิตอยู่ในโลกนี้
              </p>
              <p className="text-xs text-stone-300 leading-relaxed">
                ระบบจะไม่สร้างผู้สืบทอดปลอมขึ้นมาใหม่ คุณสามารถดูบันทึกชีวิต ประวัติตระกูล ส่งออกไฟล์เซฟ หรือจบชีวิตเพื่อกลับหน้าแรกได้ตามปกติ
              </p>
            </div>
          ) : (
            candidates.map((cand) => {
              const isSelected = cand.npcId === effectiveSelectedId;
              return (
                <button
                  key={cand.npcId}
                  type="button"
                  onClick={() => {
                    setSelectedNpcId(cand.npcId);
                    setConfirming(false);
                  }}
                  className={`w-full text-left rounded-xl border p-3.5 sm:p-4 transition-all cursor-pointer ${
                    isSelected
                      ? isIsekai
                        ? 'bg-[#261852]/95 border-[#FFC857] shadow-lg shadow-[#7549F8]/25'
                        : 'bg-[#102654]/95 border-[#27E5FF] shadow-lg shadow-[#27E5FF]/20'
                      : 'bg-black/35 border-white/12 hover:bg-white/5 hover:border-white/25'
                  }`}
                >
                  {/* Top Row: Name, Relation, Age, Rank */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2.5 border-b border-white/10">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm sm:text-base font-extrabold text-white">
                        {cand.name}
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 border border-amber-400/35">
                        {cand.relationLabelThai}
                      </span>
                      <span className="text-[11px] font-mono-num px-2 py-0.5 rounded bg-white/10 text-cyan-200">
                        อายุ {cand.displayAgeText}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-mono-num font-bold px-2 py-0.5 rounded bg-indigo-500/25 text-indigo-200 border border-indigo-400/35">
                        {cand.rank === 'NONE' ? 'ไร้แรงก์' : `Rank ${cand.rank}`}
                      </span>
                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      )}
                    </div>
                  </div>

                  {/* Detail Grid: Career, Power, Family, Wealth & Known Inheritance */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="space-y-1">
                      <div>
                        <span className="text-stone-400">อาชีพปัจจุบัน: </span>
                        <span className="text-stone-100 font-semibold">{cand.careerName}</span>
                      </div>
                      <div className="flex items-start gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                        <span>
                          <span className="text-stone-400">พลัง: </span>
                          <span className="text-amber-200 font-medium">{cand.powerSummaryThai}</span>
                        </span>
                      </div>
                      <div>
                        <span className="text-stone-400">ครอบครัว: </span>
                        <span className="text-stone-200">{cand.familySummaryThai}</span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-1">
                        <Coins className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                        <span className="text-stone-400">ทรัพย์สินส่วนตัวโดยประมาณ: </span>
                        <span className="font-mono-num font-bold text-amber-300">
                          {cand.personalWealthEstimate.toLocaleString()} {currencyLabel}
                        </span>
                      </div>
                      <div>
                        <span className="text-stone-400">สิทธิ์มรดกที่ทราบ: </span>
                        <span
                          className={
                            cand.isLegalHeir
                              ? 'text-emerald-300 font-semibold'
                              : 'text-stone-300'
                          }
                        >
                          {cand.inheritanceSummaryThai}
                        </span>
                      </div>
                      <div className="text-[11px] text-stone-400">
                        ทักษะที่มี: <span className="text-stone-200 font-mono-num">{cand.skillsCount}</span> ทักษะ
                        {cand.traits.length > 0 && (
                          <span> • บุคลิก: {cand.traits.slice(0, 3).join(', ')}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Actions */}
        {candidates.length > 0 && selectedCandidate && (
          <div className="shrink-0 px-4 sm:px-5 py-3.5 border-t border-white/10 bg-black/40 space-y-2.5">
            {confirming && (
              <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-100 text-xs leading-relaxed space-y-1">
                <div className="font-bold text-amber-200">
                  คุณกำลังเริ่มควบคุมชีวิตของ {selectedCandidate.name}
                </div>
                <div>โลกและประวัติศาสตร์ทั้งหมดจะดำเนินต่อ</div>
                <div>ตัวละครนี้มีอายุและประสบการณ์ของตนเอง</div>
                <div className="text-[11px] text-amber-200/85 pt-1 border-t border-amber-400/20">
                  รุ่นที่ {nextGenNumber} · อายุปัจจุบัน {selectedCandidate.displayAgeText} · Auto Play จะหยุดชั่วคราวหลังเปลี่ยนตัวละคร
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/15 text-stone-200 border border-white/15 cursor-pointer"
              >
                ยกเลิก
              </button>

              {!confirming ? (
                <button
                  type="button"
                  onClick={() => setConfirming(true)}
                  className={`min-h-[44px] px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-2 cursor-pointer transition-all ${
                    isIsekai
                      ? 'bg-gradient-to-r from-[#FFC857] to-[#FFAE34] text-[#221404] hover:brightness-105'
                      : 'bg-gradient-to-r from-[#37D9A0] to-[#27E5FF] text-[#071226] hover:brightness-105'
                  }`}
                >
                  <UserCheck className="w-4 h-4" />
                  <span>เลือกเล่นต่อเป็น {selectedCandidate.name}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onConfirmTransfer(selectedCandidate.npcId)}
                  className="min-h-[44px] px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-2 bg-emerald-400 hover:bg-emerald-300 text-slate-950 cursor-pointer transition-all shadow-lg"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>ยืนยันเริ่มเล่นต่อรุ่นที่ {nextGenNumber}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 2. DYNASTY HISTORY MODAL (Death Summary Option 3: ดูประวัติตระกูล)
// ============================================================================
interface DynastyHistoryModalProps {
  isOpen: boolean;
  state: GameState;
  livingDescendants: SuccessorCandidate[];
  onClose: () => void;
}

export const DynastyHistoryModal: React.FC<DynastyHistoryModalProps> = ({
  isOpen,
  state,
  livingDescendants,
  onClose
}) => {
  if (!isOpen) return null;

  const isIsekai = state.character.world === 'isekai';
  const dynasty = state.dynastyOverview;
  const history = state.generationHistory || [];
  const transfers = dynasty?.successorTransferLog || [];
  const worldYear = TimeEngine.getWorldYear(state.worldMonth ?? state.tick);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className={`bg-[#0D132B] border ${
          isIsekai ? 'border-[#7549F8]/50' : 'border-[#27E5FF]/50'
        } rounded-2xl max-w-2xl w-full max-h-[88vh] flex flex-col shadow-2xl text-stone-100 overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 px-4 sm:px-5 py-3.5 border-b border-white/10 bg-black/30 flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold text-stone-400">
              พงศาวดารตระกูล • ปีโลกที่ {worldYear} • รุ่นปัจจุบัน: รุ่นที่ {state.generationNumber || 1}
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-amber-300 flex items-center gap-2">
              <Crown className="w-5 h-5 shrink-0" />
              <span>{dynasty?.dynastyName || `ตระกูลของ ${state.character.name}`}</span>
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดประวัติตระกูล"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-stone-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar text-xs">
          {/* Phase 9.7B: Full Dynasty Registry, Extended Family Tree, Branches, Traditions, Goals & Chronicle */}
          <Phase97BDynastyPanel state={state} canManage={false} />

          {/* Phase 9.7C: Estate Settlement Audit & Multi-Generation Inheritance Ledger */}
          <Phase97CWillAndEstatePanel state={state} canManage={false} />

          {/* Phase 9.7D: Family Knowledge Archive, Mentorships & Dynasty Heirlooms */}
          <Phase97DKnowledgePanel state={state} canManage={false} />

          {/* Phase 9.7E: Generational Story Chains, Ancestor Reputation, Feuds/Alliances & World Eras */}
          <Phase97EGenerationalChroniclePanel state={state} canManage={false} />

          {/* Played Generations Ledger */}
          <div className="space-y-2">
            <h4 className="font-bold text-amber-300 flex items-center gap-1.5">
              <History className="w-4 h-4" />
              <span>บันทึกตัวละครแต่ละรุ่น ({history.length} รุ่นที่จารึกแล้ว)</span>
            </h4>
            {history.length === 0 ? (
              <div className="p-3 rounded-xl bg-black/30 border border-white/10 text-stone-400">
                ยังไม่มีประวัติรุ่นก่อนหน้าในพงศาวดารตระกูล
              </div>
            ) : (
              history.map((gen) => (
                <div
                  key={`${gen.characterId}_${gen.lifeId}`}
                  className="p-3 rounded-xl bg-black/35 border border-white/12 space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 font-bold">
                        รุ่นที่ {gen.generationNumber}
                      </span>
                      <span className="font-extrabold text-white text-sm">{gen.name}</span>
                      <span className="text-stone-400">({gen.relationToPrevious})</span>
                    </div>
                    <span className="font-mono-num text-cyan-300">
                      อายุขัย {TimeEngine.formatLifeAgeFromParts(gen.finalAgeYears, gen.finalAgeMonths)}
                    </span>
                  </div>
                  <div className="text-stone-300">
                    อาชีพ: <strong className="text-stone-100">{gen.careerName}</strong> • แรงก์สูงสุด:{' '}
                    <strong className="text-amber-200">
                      {gen.highestRank === 'NONE' ? 'ไร้แรงก์' : `Rank ${gen.highestRank}`}
                    </strong>{' '}
                    • พลัง: {gen.blessingOrPowerName}
                  </div>
                  <div className="text-rose-300/90">สาเหตุการเสียชีวิต: {gen.deathCause}</div>
                  {gen.inheritanceSummary && (
                    <div className="text-emerald-300/90">มรดก: {gen.inheritanceSummary}</div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Living Direct Descendants */}
          <div className="space-y-2">
            <h4 className="font-bold text-emerald-300 flex items-center gap-1.5">
              <GitBranch className="w-4 h-4" />
              <span>ลูกหลานสายตรงที่ยังมีชีวิตอยู่ในโลกปัจจุบัน ({livingDescendants.length} คน)</span>
            </h4>
            {livingDescendants.length === 0 ? (
              <div className="p-3 rounded-xl bg-black/30 border border-white/10 text-stone-400">
                ไม่มีลูกหลานสายตรงที่ยังมีชีวิตอยู่ในปัจจุบัน
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {livingDescendants.map((desc) => (
                  <div
                    key={desc.npcId}
                    className="p-2.5 rounded-xl bg-black/35 border border-white/10 space-y-0.5"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold text-white">{desc.name}</span>
                      <span className="text-[11px] text-amber-300">{desc.relationLabelThai}</span>
                    </div>
                    <div className="text-stone-300">
                      อายุ {desc.displayAgeText} • {desc.careerName}
                    </div>
                    <div className="text-[11px] text-cyan-300">{desc.powerSummaryThai}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Succession Transfer Log */}
          {transfers.length > 0 && (
            <div className="space-y-1.5">
              <h4 className="font-bold text-cyan-300">ประวัติการส่งต่อสายเลือด</h4>
              {transfers.map((tr) => (
                <div
                  key={tr.id}
                  className="p-2.5 rounded-lg bg-black/30 border border-white/10 text-stone-300"
                >
                  ปีโลกที่ {TimeEngine.getWorldYear(tr.worldMonth)}: รุ่นที่ {tr.fromGeneration}{' '}
                  <strong className="text-white">{tr.fromCharacterName}</strong> → รุ่นที่{' '}
                  {tr.toGeneration}{' '}
                  <strong className="text-amber-300">{tr.toCharacterName}</strong> (
                  {tr.relationLabelThai})
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="shrink-0 px-4 py-3 border-t border-white/10 bg-black/40 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-5 py-2 rounded-xl text-xs font-bold bg-white/15 hover:bg-white/25 text-white cursor-pointer"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 3. GENERATION INTRO BANNER MODAL (Shown after Atomic Transfer — Auto Play Paused)
// ============================================================================
interface GenerationIntroModalProps {
  banner: GenerationIntroBanner;
  worldType: 'isekai' | 'hunter';
  onDismiss: () => void;
}

export const GenerationIntroModal: React.FC<GenerationIntroModalProps> = ({
  banner,
  worldType,
  onDismiss
}) => {
  const isIsekai = worldType === 'isekai';

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        className={`max-w-lg w-full rounded-2xl border p-5 sm:p-6 shadow-2xl space-y-4 text-stone-100 ${
          isIsekai
            ? 'bg-gradient-to-br from-[#23144B] via-[#171135] to-[#0D1025] border-[#FFC857]/55'
            : 'bg-gradient-to-br from-[#0F2452] via-[#0B1739] to-[#070E24] border-[#27E5FF]/55'
        }`}
      >
        <div className="text-center space-y-1.5 border-b border-white/10 pb-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-300 text-xs font-bold">
            <Crown className="w-3.5 h-3.5" />
            <span>
              เริ่มต้นรุ่นที่ {banner.generationNumber} • ปีโลกที่ {banner.worldYear}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">
            {banner.successorName}
          </h2>
          <p className="text-xs sm:text-sm text-cyan-200 font-semibold">
            {banner.relationLabelThai}ของ {banner.predecessorName} • อายุปัจจุบัน {banner.displayAgeText}
          </p>
        </div>

        <div className="space-y-2.5 text-xs sm:text-sm">
          <div className="p-3 rounded-xl bg-black/35 border border-white/10 space-y-1.5">
            <div>
              <span className="text-stone-400">อาชีพปัจจุบัน: </span>
              <strong className="text-white">{banner.careerName}</strong>
              <span className="text-stone-400"> • แรงก์: </span>
              <strong className="text-amber-300">
                {banner.rank === 'NONE' ? 'ไร้แรงก์' : `Rank ${banner.rank}`}
              </strong>
            </div>
            <div>
              <span className="text-stone-400">สถานะพลัง: </span>
              <strong className="text-cyan-200">{banner.powerSummaryThai}</strong>
            </div>
            <div>
              <span className="text-stone-400">มรดกและสิทธิ์ที่ได้รับ: </span>
              <span className="text-emerald-300 font-medium">{banner.inheritanceNoteThai}</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-black/30 border border-white/10 text-xs text-stone-300 leading-relaxed flex items-start gap-2">
            <Shield className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-stone-100 mb-0.5">ความต่อเนื่องของโลกเดิม</div>
              <div>{banner.worldStatusSummaryThai}</div>
              <div className="text-[11px] text-amber-300/90 mt-1">
                ระบบ Auto Play ถูกพักไว้ชั่วคราวเพื่อให้คุณตรวจสอบตัวละครและความสัมพันธ์ก่อนเดินเวลาต่อ
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className={`w-full min-h-[46px] py-2.5 px-5 rounded-xl font-extrabold text-sm cursor-pointer transition-all shadow-lg ${
            isIsekai
              ? 'bg-gradient-to-r from-[#FFC857] to-[#FFAE34] text-[#221404] hover:brightness-105'
              : 'bg-gradient-to-r from-[#37D9A0] to-[#27E5FF] text-[#071226] hover:brightness-105'
          }`}
        >
          เริ่มดำเนินชีวิตในฐานะผู้สืบทอด
        </button>
      </div>
    </div>
  );
};
