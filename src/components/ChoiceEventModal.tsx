import React, { useEffect, useState } from 'react';
import { GameState } from '../types/game';
import { formatLifeAge } from '../engine/TimeEngine';
import { RISK_LEVEL_LABELS } from '../data/common';
import { NpcProfileModal } from './NpcProfileModal';
import { Sparkles, ShieldAlert, UserCheck, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';

interface ChoiceEventModalProps {
  state: GameState;
  onSelectChoice: (choiceId: string) => void;
  onContinueLife: () => void;
}

export const ChoiceEventModal: React.FC<ChoiceEventModalProps> = ({
  state,
  onSelectChoice,
  onContinueLife
}) => {
  const [inspectNpcId, setInspectNpcId] = useState<string | null>(null);
  const [showHints, setShowHints] = useState(false);
  const [expandedRiskChoiceId, setExpandedRiskChoiceId] = useState<string | null>(null);
  const { pendingEvent, lastOutcomeBanner, character } = state;
  const isOpen = pendingEvent !== null || lastOutcomeBanner !== null;

  useEffect(() => {
    setExpandedRiskChoiceId(null);
  }, [pendingEvent?.instanceId]);

  if (!isOpen) return null;

  const isIsekai = character.world === 'isekai';
  const formattedLifeAge = formatLifeAge(character.ageMonths);

  const inspectedNpc = inspectNpcId
    ? state.npcs.find((n) => n.id === inspectNpcId) || null
    : null;

  const modalFrameClass = isIsekai
    ? 'bg-gradient-to-b from-[#FFFFFF] via-[#F9F5FF] to-[#F1E8FF] border-2 border-[#7549F8] text-[#211447] shadow-[0_20px_60px_rgba(117,73,248,0.28)]'
    : 'bg-gradient-to-b from-[#132352] via-[#101D43] to-[#171842] border-2 border-[#27E5FF] text-[#F0F7FF] shadow-[0_20px_60px_rgba(39,229,255,0.28)]';

  const headerBadgeClass = isIsekai
    ? 'bg-[#7549F8]/12 text-[#7549F8] border border-[#7549F8]/30'
    : 'bg-[#27E5FF]/15 text-[#27E5FF] border border-[#27E5FF]/40';

  const layers = lastOutcomeBanner?.structuredLayers;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full max-w-lg max-h-[88dvh] flex flex-col rounded-2xl overflow-hidden animate-modal-pop ${modalFrameClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Decorative Fantasy / Gate Accent Bar */}
        <div
          className={`h-1.5 w-full shrink-0 ${
            isIsekai
              ? 'bg-gradient-to-r from-[#7549F8] via-[#FFC857] to-[#37D9A0]'
              : 'bg-gradient-to-r from-[#3578FF] via-[#27E5FF] to-[#BC8CFF]'
          }`}
        />

        {/* Scrollable Modal Body */}
        <div key={pendingEvent?.instanceId || (lastOutcomeBanner ? 'result-' + lastOutcomeBanner.eventId : 'choice')}
          className="p-4 sm:p-6 overflow-y-auto overscroll-contain space-y-3">
          {pendingEvent ? (
            <>
              {/* Header Meta */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-bold ${headerBadgeClass}`}>
                  <Sparkles className="w-3.5 h-3.5" />
                  {pendingEvent.chainStep === 2 && pendingEvent.eventId.startsWith('p12_')
                    ? 'ตอนต่อ' : pendingEvent.chainStep === 1 && pendingEvent.eventId.startsWith('p12_') ? 'เรื่องใหม่' : 'จุดตัดสินใจ'}
                </span>
                <span className={`font-mono-num font-semibold ${isIsekai ? 'text-[#534085]' : 'text-[#A5C4FF]'}`}>
                  อายุ {formattedLifeAge}
                </span>
              </div>

              {/* Event Title */}
              <h2
                className={`text-lg sm:text-xl font-extrabold leading-snug ${
                  isIsekai ? 'text-[#211447]' : 'text-white'
                }`}
              >
                {pendingEvent.title}
              </h2>

              {/* Related NPC Info (Clickable Read-Only NPC Profile) */}
              {pendingEvent.targetNpcName && (
                <button
                  type="button"
                  onClick={() =>
                    pendingEvent.targetNpcId && setInspectNpcId(pendingEvent.targetNpcId)
                  }
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium text-left transition-colors ${
                    isIsekai
                      ? 'bg-[#E9DFFF]/70 hover:bg-[#E0D1FF] text-[#3B237A] border border-[#7549F8]/20'
                      : 'bg-[#1B2E6B]/70 hover:bg-[#233B85] text-[#27E5FF] border border-[#27E5FF]/25'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <UserCheck className="w-4 h-4 shrink-0" />
                    <span className="truncate">
                      ตัวละครที่เกี่ยวข้อง: <strong>{pendingEvent.targetNpcName}</strong>
                      {pendingEvent.targetNpcRole ? ` (${pendingEvent.targetNpcRole})` : ''}
                    </span>
                  </div>
                  {pendingEvent.targetNpcId && (
                    <span className="text-[11px] font-bold underline shrink-0">
                      ดูโปรไฟล์
                    </span>
                  )}
                </button>
              )}

              {/* Phase 9.2: Active Mission & Adventure Context Box (Section 32) */}
              {pendingEvent.missionContext && (
                <div
                  className={`px-3.5 py-2.5 rounded-xl text-xs space-y-1.5 border ${
                    isIsekai
                      ? 'bg-[#FFF9E6]/95 text-[#3B237A] border-[#FFC857] shadow-sm'
                      : 'bg-[#0C1D42]/95 text-[#E6F1FF] border-[#27E5FF]/50 shadow-sm'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-extrabold">
                    <span className={isIsekai ? 'text-[#5B32D6]' : 'text-[#27E5FF]'}>
                      ⚔️ บริบทภารกิจ: {pendingEvent.missionContext.missionTitle}
                    </span>
                    <span className="px-2 py-0.5 rounded font-mono-num text-[11px] bg-black/15">
                      Rank {pendingEvent.missionContext.estimatedRank} · {pendingEvent.missionContext.stageLabel}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] opacity-95">
                    <div>
                      <strong>สภาพแวดล้อม:</strong> {pendingEvent.missionContext.environmentName}
                    </div>
                    <div>
                      <strong>เป้าหมายปัจจุบัน:</strong> {pendingEvent.missionContext.currentObjective}
                    </div>
                  </div>
                  {pendingEvent.missionContext.partyMembers.length > 0 && (
                    <div className="text-[11px]">
                      <strong>สมาชิกทีม:</strong> {pendingEvent.missionContext.partyMembers.join(' · ')}
                    </div>
                  )}
                  {pendingEvent.missionContext.knownThreats.length > 0 && (
                    <div className="text-[11px] text-amber-600 dark:text-amber-300 font-medium">
                      <strong>ภัยคุกคามที่ตรวจพบ:</strong> {pendingEvent.missionContext.knownThreats.join(' · ')}
                    </div>
                  )}
                </div>
              )}

              {/* Phase 6.5: Current Situation & Context Box (Section 25) */}
              {(pendingEvent.situationSummary ||
                (pendingEvent.contextSnapshot?.historyReferences &&
                  pendingEvent.contextSnapshot.historyReferences.length > 0)) && (
                <div
                  className={`px-3.5 py-2.5 rounded-xl text-xs space-y-1.5 border ${
                    isIsekai
                      ? 'bg-[#F4EDFF]/90 text-[#3B237A] border-[#7549F8]/25'
                      : 'bg-[#0F1E47]/90 text-[#B8D4FF] border-[#27E5FF]/25'
                  }`}
                >
                  <div className="font-bold flex items-center justify-between gap-2">
                    <span>{pendingEvent.chainStep === 2 ? 'ความเดิม' : 'ก่อนตัดสินใจ'}</span>
                    {pendingEvent.contextSnapshot?.triggerReason && (
                      <span className="text-[11px] opacity-80 font-normal">
                        {pendingEvent.contextSnapshot.triggerReason}
                      </span>
                    )}
                  </div>
                  {pendingEvent.situationSummary && (
                    <div className="leading-relaxed opacity-95">
                      {pendingEvent.situationSummary}
                    </div>
                  )}
                  {pendingEvent.contextSnapshot?.historyReferences &&
                    pendingEvent.contextSnapshot.historyReferences.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {pendingEvent.contextSnapshot.historyReferences.slice(0, 3).map((ref, idx) => (
                          <span
                            key={idx}
                            className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                              isIsekai
                                ? 'bg-white/80 text-[#534085] border border-[#7549F8]/20'
                                : 'bg-[#172B63] text-[#27E5FF] border border-[#27E5FF]/20'
                            }`}
                          >
                            {ref}
                          </span>
                        ))}
                      </div>
                    )}
                </div>
              )}

              {/* Story Description */}
              <div
                className={`p-3.5 sm:p-4 rounded-xl text-sm sm:text-base leading-relaxed whitespace-pre-line ${
                  isIsekai
                    ? 'bg-white/90 text-[#2B1B54] border border-[#7549F8]/15 shadow-inner'
                    : 'bg-[#0B1430]/80 text-[#E6F1FF] border border-[#3578FF]/30 shadow-inner'
                }`}
              >
                {pendingEvent.renderedDescription}
              </div>

              {/* Choices List */}
              <div className="space-y-2.5 pt-1">
                <div
                  className={`text-xs font-bold flex items-center justify-between gap-1.5 ${
                    isIsekai ? 'text-[#534085]' : 'text-[#A5C4FF]'
                  }`}
                >
                  <span className="flex items-center gap-1"><ShieldAlert className="w-3.5 h-3.5" />คุณจะทำอย่างไร</span>
                  {pendingEvent.choices.some(item => item.choice.longTermPreview) && (
                    <button type="button" className="min-h-[40px] px-2 underline underline-offset-4"
                      aria-pressed={showHints} onClick={() => setShowHints(value => !value)}>
                      {showHints ? 'ซ่อนแนวโน้ม' : 'ดูแนวโน้มระยะยาว'}
                    </button>
                  )}
                </div>

                {pendingEvent.choices.map((item) => {
                  const riskInfo = RISK_LEVEL_LABELS[item.riskLevel];
                  const isRiskExpanded = expandedRiskChoiceId === item.choice.id;
                  const compactRiskTone =
                    item.riskLevel === 'CERTAIN'
                      ? isIsekai
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-400'
                        : 'bg-emerald-950/80 text-emerald-300 border-emerald-500/60'
                      : item.riskLevel === 'LIKELY'
                      ? isIsekai
                        ? 'bg-teal-100 text-teal-800 border-teal-400'
                        : 'bg-teal-950/80 text-teal-300 border-teal-500/60'
                      : item.riskLevel === 'RISKY'
                      ? isIsekai
                        ? 'bg-amber-100 text-amber-800 border-amber-400'
                        : 'bg-amber-950/80 text-amber-300 border-amber-500/60'
                      : item.riskLevel === 'HIGH_RISK'
                      ? isIsekai
                        ? 'bg-orange-100 text-orange-800 border-orange-400'
                        : 'bg-orange-950/80 text-orange-300 border-orange-500/60'
                      : item.riskLevel === 'NEAR_IMPOSSIBLE'
                      ? isIsekai
                        ? 'bg-rose-100 text-rose-800 border-rose-400'
                        : 'bg-rose-950/80 text-rose-300 border-rose-500/60'
                      : isIsekai
                      ? 'bg-red-100 text-red-900 border-red-500'
                      : 'bg-red-950/90 text-red-400 border-red-600/70';

                  return (
                    <div
                      key={item.choice.id}
                      className={`w-full rounded-xl border-2 transition-all overflow-hidden ${
                        !item.isAvailable
                          ? isIsekai
                            ? 'opacity-55 bg-stone-200/70 border-stone-300 text-stone-500'
                            : 'opacity-50 bg-slate-900/50 border-slate-700 text-slate-400'
                          : isIsekai
                          ? 'bg-white border-[#7549F8]/35 hover:border-[#7549F8] shadow-sm'
                          : 'bg-[#16275A]/90 border-[#3578FF]/50 hover:border-[#27E5FF] shadow-sm'
                      }`}
                    >
                      <div className="flex items-stretch gap-2 p-2.5 sm:p-3">
                        <button
                          type="button"
                          disabled={!item.isAvailable}
                          onClick={() => onSelectChoice(item.choice.id)}
                          className="flex-1 min-w-0 min-h-[48px] text-left rounded-lg p-1 transition-colors active:scale-[0.99] disabled:cursor-not-allowed"
                        >
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            {item.actionBadgeThai && (
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${
                                  isIsekai
                                    ? 'bg-[#7549F8]/10 text-[#5B32D6] border-[#7549F8]/30'
                                    : 'bg-[#27E5FF]/15 text-[#27E5FF] border-[#27E5FF]/35'
                                }`}
                              >
                                {item.actionBadgeThai}
                              </span>
                            )}
                            <span
                              className={`font-bold text-sm sm:text-base leading-snug ${
                                isIsekai ? 'text-[#211447]' : 'text-white'
                              }`}
                            >
                              {item.choice.text}
                            </span>
                          </div>

                          <div
                            className={`text-xs space-y-0.5 ${
                              isIsekai ? 'text-[#534085]' : 'text-[#A5C4FF]'
                            }`}
                          >
                            {item.choice.shortTermPreview && <div>{item.choice.shortTermPreview}</div>}
                            {showHints && item.choice.longTermPreview && (
                              <div className="pt-1 font-semibold">{item.choice.longTermPreview}</div>
                            )}
                            {(item.requirementSummary || item.knownCostText) && (
                              <div className="pt-0.5 font-mono-num opacity-90">
                                {item.requirementSummary ? `[เกณฑ์: ${item.requirementSummary}] ` : ''}
                                {item.knownCostText ? `[ต้นทุน: ${item.knownCostText}]` : ''}
                              </div>
                            )}
                            {item.limitationNote && (
                              <div className="text-amber-500 font-semibold pt-0.5">
                                ⚠ ข้อจำกัดปัจจุบัน: {item.limitationNote}
                              </div>
                            )}
                            {!item.isAvailable && item.unavailableReason && (
                              <div className="text-rose-500 font-bold pt-1">
                                เงื่อนไขไม่ครบ: {item.unavailableReason}
                              </div>
                            )}
                          </div>
                        </button>

                        {/* Compact Risk Badge: Color + Single Icon First; Tap to Expand Details */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedRiskChoiceId((prev) =>
                              prev === item.choice.id ? null : item.choice.id
                            );
                          }}
                          aria-expanded={isRiskExpanded}
                          aria-label={`ดูรายละเอียดความเสี่ยง: ${riskInfo.label} (${item.calculatedSuccessChance}%)`}
                          title={`แตะเพื่อดูความเสี่ยง (${riskInfo.shortLabel})`}
                          className={`self-start min-w-[44px] min-h-[44px] rounded-xl border-2 flex items-center justify-center text-base font-extrabold shrink-0 transition-transform active:scale-95 ${compactRiskTone}`}
                        >
                          <span aria-hidden="true">{riskInfo.icon}</span>
                        </button>
                      </div>

                      {isRiskExpanded && (
                        <div
                          className={`px-3.5 py-2.5 border-t text-xs flex flex-col gap-1 ${
                            isIsekai
                              ? 'bg-[#F6F1FF] border-[#7549F8]/20 text-[#2B1B54]'
                              : 'bg-[#0B1430]/90 border-[#27E5FF]/25 text-[#E6F1FF]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 font-extrabold px-2 py-0.5 rounded-md border ${compactRiskTone}`}
                            >
                              <span aria-hidden="true">{riskInfo.icon}</span>
                              <span>ความเสี่ยงระดับ {riskInfo.label}</span>
                            </span>
                            <span className="font-mono-num font-extrabold">
                              โอกาสสำเร็จ {item.calculatedSuccessChance}%
                            </span>
                          </div>
                          <p className="opacity-85 leading-relaxed">{riskInfo.hintTh}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          ) : lastOutcomeBanner ? (
            /* PHASE 8.6: CONSEQUENCE RESULT POPUP WITH MULTI-LAYER BREAKDOWN (Section 32) */
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold ${
                    lastOutcomeBanner.succeeded
                      ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/40'
                      : 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/40'
                  }`}
                >
                  {lastOutcomeBanner.succeeded ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <AlertTriangle className="w-4 h-4" />
                  )}
                  {lastOutcomeBanner.succeeded ? 'การตัดสินใจสำเร็จ' : 'เผชิญอุปสรรค'}
                </span>
                <span className={`text-xs font-mono-num ${isIsekai ? 'text-[#534085]' : 'text-[#A5C4FF]'}`}>
                  อายุ {formattedLifeAge}
                </span>
              </div>

              <h3 className="text-lg sm:text-xl font-extrabold">
                {lastOutcomeBanner.title}
              </h3>

              {lastOutcomeBanner.relatedNpcName && (
                <button
                  type="button"
                  onClick={() =>
                    lastOutcomeBanner.relatedNpcId &&
                    setInspectNpcId(lastOutcomeBanner.relatedNpcId)
                  }
                  className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl text-xs font-medium text-left ${
                    isIsekai
                      ? 'bg-[#E9DFFF]/70 text-[#3B237A] border border-[#7549F8]/20'
                      : 'bg-[#1B2E6B]/70 text-[#27E5FF] border border-[#27E5FF]/25'
                  }`}
                >
                  <span>
                    ตัวละครที่เกี่ยวข้อง: <strong>{lastOutcomeBanner.relatedNpcName}</strong>
                  </span>
                  {lastOutcomeBanner.relatedNpcId && (
                    <span className="text-[11px] font-bold underline">ดูโปรไฟล์</span>
                  )}
                </button>
              )}

              {lastOutcomeBanner.decisionText && (
                <div
                  className={`p-3 rounded-xl text-xs sm:text-sm ${
                    isIsekai
                      ? 'bg-[#E9DFFF]/60 text-[#3B237A] border border-[#7549F8]/20'
                      : 'bg-[#16275A]/80 text-[#A5C4FF] border border-[#3578FF]/30'
                  }`}
                >
                  <span className="font-bold">สิ่งที่คุณเลือก: </span>
                  <span>{lastOutcomeBanner.decisionText}</span>
                </div>
              )}

              <div
                className={`p-4 rounded-xl text-sm sm:text-base leading-relaxed ${
                  isIsekai
                    ? 'bg-white text-[#211447] border border-[#7549F8]/20 shadow-sm'
                    : 'bg-[#0B1430]/90 text-white border border-[#27E5FF]/30'
                }`}
              >
                {lastOutcomeBanner.text}
              </div>

              {/* Phase 8.6 Multi-Layer Consequence Summary */}
              {layers ? (
                <div
                  className={`p-3.5 rounded-xl border space-y-2.5 text-xs ${
                    isIsekai
                      ? 'bg-[#FFFDF7] border-[#FFC857] text-[#3B237A]'
                      : 'bg-[#122252] border-[#27E5FF]/40 text-[#E6F1FF]'
                  }`}
                >
                  <div className="font-extrabold text-xs sm:text-sm">
                    สิ่งที่เปลี่ยนไป
                  </div>

                  {layers.playerEffects.length > 0 && (
                    <div>
                      <div className="font-bold opacity-85 mb-1">ตัวคุณ</div>
                      <div className="flex flex-wrap gap-1.5 font-mono-num">
                        {layers.playerEffects.map((ef, idx) => (
                          <span
                            key={idx}
                            className={`px-2 py-0.5 rounded font-bold ${
                              isIsekai
                                ? 'bg-[#7549F8]/10 text-[#7549F8] border border-[#7549F8]/25'
                                : 'bg-[#3578FF]/25 text-[#27E5FF] border border-[#27E5FF]/30'
                            }`}
                          >
                            {ef}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {layers.npcEffects.length > 0 && (
                    <div>
                      <div className="font-bold opacity-85 mb-1">คนที่เกี่ยวข้อง</div>
                      <div className="flex flex-wrap gap-1.5">
                        {layers.npcEffects.map((ef, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                          >
                            {ef}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {layers.relationshipEffects.length > 0 && (
                    <div>
                      <div className="font-bold opacity-85 mb-1">ความสัมพันธ์</div>
                      <div className="flex flex-wrap gap-1.5">
                        {layers.relationshipEffects.map((ef, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded font-semibold bg-pink-500/15 text-pink-700 dark:text-pink-300 border border-pink-500/30"
                          >
                            {ef}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {layers.careerAndResourceEffects.length > 0 && (
                    <div>
                      <div className="font-bold opacity-85 mb-1">อาชีพและทรัพยากร</div>
                      <div className="flex flex-wrap gap-1.5">
                        {layers.careerAndResourceEffects.map((ef, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded font-semibold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30"
                          >
                            {ef}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {layers.worldAndFactionEffects.length > 0 && (
                    <div>
                      <div className="font-bold opacity-85 mb-1">เมืองและโลก</div>
                      <div className="flex flex-wrap gap-1.5">
                        {layers.worldAndFactionEffects.map((ef, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded font-semibold bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30"
                          >
                            {ef}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {layers.longTermThreads.length > 0 && (
                    <div>
                      <div className="font-bold opacity-85 mb-1">ผลที่อาจตามมา</div>
                      <div className="flex flex-wrap gap-1.5">
                        {layers.longTermThreads.map((ef, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded font-semibold bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30"
                          >
                            {ef}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                lastOutcomeBanner.deltas.length > 0 && (
                  <div
                    className={`p-3.5 rounded-xl border ${
                      isIsekai
                        ? 'bg-[#FFFDF7] border-[#FFC857] text-[#3B237A]'
                        : 'bg-[#122252] border-[#27E5FF]/40 text-[#27E5FF]'
                    }`}
                  >
                    <div className="text-xs font-bold mb-1.5">
                      ผลลัพธ์และการเปลี่ยนแปลงค่าสถานะ:
                    </div>
                    <div className="flex flex-wrap gap-1.5 font-mono-num text-xs">
                      {lastOutcomeBanner.deltas.map((d, idx) => (
                        <span
                          key={idx}
                          className={`px-2 py-1 rounded-md font-bold ${
                            isIsekai
                              ? 'bg-[#7549F8]/10 text-[#7549F8] border border-[#7549F8]/25'
                              : 'bg-[#3578FF]/25 text-[#27E5FF] border border-[#27E5FF]/30'
                          }`}
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>
                )
              )}

            </div>
          ) : null}
        </div>
        {!pendingEvent && lastOutcomeBanner && (
          <div className="shrink-0 px-4 pt-2 pb-4 border-t border-current/10">
              <button
                type="button"
                onClick={onContinueLife}
                className={`w-full min-h-[48px] py-3 px-5 rounded-xl font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 transition-all shadow-lg active:scale-[0.99] ${
                  isIsekai
                    ? 'bg-gradient-to-r from-[#7549F8] to-[#5B32D6] hover:from-[#6438E8] hover:to-[#4B24C2] text-white'
                    : 'bg-gradient-to-r from-[#3578FF] to-[#27E5FF] hover:opacity-95 text-[#08122E]'
                }`}
              >
                <span>{state.phase104?.activeMilestonePresentation ? 'อ่านเหตุการณ์ถัดไป' : 'ดำเนินชีวิตต่อ'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
          </div>
        )}
      </div>

      {/* Read-Only NPC Profile Modal */}
      <NpcProfileModal
        state={state}
        npc={inspectedNpc}
        onClose={() => setInspectNpcId(null)}
      />
    </div>
  );
};
