import React, { useMemo, useState } from 'react';
import { GameState } from '../types/game';
import {
  EngineCommandType,
  ObservableNpcRelationshipCard3,
  ProposalType3,
  RelationshipHubCategory3,
  SocialFocusMode3,
} from '../engine2/types';
import { RelationshipReadModelsAndTools3 } from '../engine2/relationship/RelationshipReadModelsAndTools';
import { SOCIAL_INTERACTION_ARCHETYPES_48 } from '../engine2/packs/RelationshipSocialContentPack';

interface RelationshipHubPanelProps {
  state: GameState;
  onDispatchCommand?: (commandType: EngineCommandType, payload: Record<string, unknown>) => void;
}

type RelViewId = 'network' | 'timeline' | 'family' | 'commitments';

const TOP_VIEWS: Array<{ id: RelViewId; labelTh: string }> = [
  { id: 'network', labelTh: 'เครือข่ายความสัมพันธ์' },
  { id: 'timeline', labelTh: 'ไทม์ไลน์ความสัมพันธ์' },
  { id: 'family', labelTh: 'ผังครอบครัว' },
  { id: 'commitments', labelTh: 'คำสัญญา' },
];

const CATEGORY_TABS: Array<{ id: RelationshipHubCategory3; labelTh: string }> = [
  { id: 'FAMILY', labelTh: 'ครอบครัว' },
  { id: 'FRIENDS', labelTh: 'เพื่อน' },
  { id: 'PARTNER', labelTh: 'คู่ชีวิต' },
  { id: 'MENTOR_STUDENT', labelTh: 'อาจารย์/ศิษย์' },
  { id: 'COLLEAGUES', labelTh: 'เพื่อนร่วมงาน' },
  { id: 'PARTNERSHIPS', labelTh: 'หุ้นส่วน' },
  { id: 'RIVALS', labelTh: 'คู่แข่ง' },
  { id: 'ACQUAINTANCES', labelTh: 'ผู้ที่เคยรู้จัก' },
  { id: 'SOCIAL_CIRCLES', labelTh: 'กลุ่มสังคม' },
];

const QUICK_INTERACTION_IDS = [
  'sact_02_daily_conversation',
  'sact_08_invite_meal_tea',
  'sact_10_send_written_letter',
  'sact_05_offer_practical_help',
  'sact_15_check_in_concern',
  'sact_06_study_together',
];

const EDGE_CATEGORY_LABELS_TH: Record<string, string> = {
  BIOLOGICAL: 'สายเลือด',
  ADOPTIVE: 'บุญธรรม',
  MARRIAGE: 'สมรส',
  GUARDIAN: 'ผู้ปกครอง',
};

/**
 * Phase 11.8 Relationship Hub Panel (Sections 42-44).
 * Strictly READ-ONLY during render: builds derived ReadModel via RelationshipReadModelsAndTools3
 * without mutating GameState, Engine2 state, RNG, or fabricating memories.
 * Production UI displays observable impressions, shared memories, and confirmed agreements only —
 * NEVER leaks hidden NPC personality, private goals, private memories, or hidden romanticInterest.
 */
export const RelationshipHubPanel: React.FC<RelationshipHubPanelProps> = ({
  state,
  onDispatchCommand,
}) => {
  const isIsekai = state.character.world === 'isekai';
  const [activeView, setActiveView] = useState<RelViewId>('network');
  const [selectedCategory, setSelectedCategory] = useState<RelationshipHubCategory3>('FAMILY');
  const [selectedNpcId, setSelectedNpcId] = useState<string | null>(null);
  const [timelineFilterNpcId, setTimelineFilterNpcId] = useState<string>('ALL');
  const [feedbackTh, setFeedbackTh] = useState<string | null>(null);
  const [promiseSummary, setPromiseSummary] = useState<string>('นัดพบปะพูดคุยและช่วยเหลือตามเวลาที่ตกลงกัน');

  // Strictly Read-Only Read Model computation
  const readModel = useMemo(() => {
    if (!state.engine2) return null;
    return RelationshipReadModelsAndTools3.buildRelationshipHubReadModel3(state, state.engine2);
  }, [state]);

  const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';

  const surfaceCard = isIsekai
    ? 'bg-[#1B1235]/95 border border-[#7549F8]/30 text-stone-100'
    : 'bg-[#0E1A3B]/95 border border-[#27E5FF]/30 text-slate-100';

  const subtleCard = isIsekai
    ? 'bg-[#261B4A]/70 border border-white/10'
    : 'bg-[#142552]/70 border border-white/10';

  const activeBtn = isIsekai
    ? 'bg-[#7549F8] text-white'
    : 'bg-[#27E5FF] text-slate-950';

  const inactiveBtn = 'bg-white/5 text-stone-300 border border-white/10 hover:bg-white/10';

  const quickArchetypes = useMemo(() => {
    const byId = new Map(SOCIAL_INTERACTION_ARCHETYPES_48.map((a) => [a.archetypeId, a]));
    return QUICK_INTERACTION_IDS.map((id) => byId.get(id)).filter(
      (a): a is (typeof SOCIAL_INTERACTION_ARCHETYPES_48)[number] => Boolean(a)
    );
  }, []);

  if (!readModel) {
    return (
      <section className={`rounded-2xl p-4 ${surfaceCard}`}>
        <h2 className="text-base font-bold">ระบบความสัมพันธ์และสังคม</h2>
        <p className="mt-1 text-xs text-stone-300">
          กำลังเตรียมข้อมูลเครือข่ายความสัมพันธ์ของชีวิตปัจจุบัน
        </p>
      </section>
    );
  }

  const dispatchAction = (
    commandType: EngineCommandType,
    payload: Record<string, unknown>,
    noteTh: string
  ) => {
    if (!onDispatchCommand) return;
    onDispatchCommand(commandType, payload);
    setFeedbackTh(noteTh);
  };

  const categoryCards: ObservableNpcRelationshipCard3[] =
    selectedCategory === 'SOCIAL_CIRCLES'
      ? []
      : readModel.cards.filter((c) => c.categories.includes(selectedCategory));

  const filteredTimeline = readModel.timeline.filter((entry) => {
    if (timelineFilterNpcId === 'ALL') return true;
    return entry.npcId === timelineFilterNpcId;
  });

  const handleInteract = (npc: ObservableNpcRelationshipCard3, archetypeId: string, labelTh: string) => {
    dispatchAction(
      'RelSocialInteract3',
      {
        actorId: playerId,
        targetId: npc.characterId,
        archetypeId,
      },
      `ดำเนินการ "${labelTh}" กับ ${npc.nameTh}`
    );
  };

  const handleSetBoundary = (
    npc: ObservableNpcRelationshipCard3,
    boundaryType: 'NO_ROMANCE' | 'NO_CONTACT' | 'NO_COMMITMENT' | 'NO_MENTORSHIP'
  ) => {
    dispatchAction(
      'RelSetBoundary3',
      {
        ownerId: playerId,
        targetId: npc.characterId,
        boundaryType,
        reasonTh: 'กำหนดขอบเขตความสัมพันธ์ส่วนตัวของผู้เล่น',
      },
      `ตั้งขอบเขตส่วนตัวต่อ ${npc.nameTh} เรียบร้อยแล้ว`
    );
  };

  const handlePropose = (npc: ObservableNpcRelationshipCard3, proposalType: ProposalType3, labelTh: string) => {
    dispatchAction(
      'RelProposeStatus3',
      {
        initiatorId: playerId,
        recipientId: npc.characterId,
        proposalType,
        proposedTermsTh: labelTh,
      },
      `ส่งข้อเสนอ "${labelTh}" ให้ ${npc.nameTh} พิจารณาตามการตัดสินใจอิสระ`
    );
  };

  const handleRespondProposal = (proposalId: string, decision: 'ACCEPTED' | 'DECLINED' | 'DEFERRED', labelTh: string) => {
    dispatchAction(
      'RelRespondProposal3',
      {
        proposalId,
        responderId: playerId,
        decision,
        reasonTh: labelTh,
      },
      `บันทึกการตอบรับข้อเสนอ: ${labelTh}`
    );
  };

  const handleCreateCommitment = (npc: ObservableNpcRelationshipCard3) => {
    const cleanText = promiseSummary.trim() || 'รักษาเวลานัดหมายและช่วยเหลือตามกำลัง';
    dispatchAction(
      'RelCreateCommitment3',
      {
        initiatorId: playerId,
        counterpartyId: npc.characterId,
        commitmentType: 'APPOINTMENT',
        titleTh: cleanText,
        templateId: 'cmt_02_meal_catchup',
        originRecordId: `ui_cmt_${state.tick}`,
        dueInMonths: 6,
      },
      `ให้คำสัญญากับ ${npc.nameTh} เรียบร้อยแล้ว`
    );
  };

  const handleResolveCommitment = (commitmentId: string, outcome: 'FULFILLED' | 'CANCELLED_MUTUAL') => {
    dispatchAction(
      'RelResolveCommitment3',
      {
        commitmentId,
        outcome,
        reasonTh:
          outcome === 'FULFILLED'
            ? 'ปฏิบัติตามคำสัญญาครบถ้วน'
            : 'แจ้งยกเลิกข้อตกลงอย่างตรงไปตรงมา',
      },
      outcome === 'FULFILLED' ? 'บันทึกการทำตามคำสัญญาแล้ว' : 'อัปเดตสถานะคำสัญญาแล้ว'
    );
  };

  const handleFocusChange = (mode: SocialFocusMode3, labelTh: string) => {
    dispatchAction(
      'RelSetSocialFocus3',
      { mode },
      `ปรับความตั้งใจทางสังคมเป็น "${labelTh}" (ไม่บังคับตัดสินใจแทน)`
    );
  };

  const getCounterpartName = (participantIds: string[]): string => {
    const otherId = participantIds.find((id) => id !== playerId) || participantIds[0];
    return state.npcs.find((n) => n.id === otherId)?.name || 'บุคคลที่รู้จัก';
  };

  return (
    <div className="space-y-3">
      {/* Header Summary Card */}
      <section className={`rounded-2xl p-4 ${surfaceCard}`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-base font-bold tracking-tight">ความสัมพันธ์และเครือข่ายชีวิต</h2>
            <p className="mt-0.5 text-xs text-stone-300 tabular-nums">
              {state.character.name} · อายุ {readModel.playerAgeYears} ปี · เดือนโลก {readModel.worldMonth}
            </p>
          </div>
          <div className="text-right text-xs text-stone-300 tabular-nums">
            <span>ผู้คนในเครือข่าย {readModel.cards.length} คน</span>
            <span className="mx-1.5 opacity-50">·</span>
            <span>คำสัญญา {readModel.activeCommitments.length} รายการ</span>
          </div>
        </div>

        {/* Social Focus Selector (Non-coercive Monthly Intent) */}
        <div className="mt-3 pt-3 border-t border-white/10">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold text-stone-200">
              ความตั้งใจทางสังคมประจำเดือน
            </span>
            <span className="text-[11px] text-stone-400">
              เลือกได้อิสระ ไม่บังคับความสัมพันธ์
            </span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {readModel.availableSocialFocusOptions.map((opt) => {
              const selected = readModel.activeSocialFocus === opt.mode;
              return (
                <button
                  key={opt.mode}
                  type="button"
                  onClick={() => handleFocusChange(opt.mode, opt.labelTh)}
                  className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    selected ? activeBtn : inactiveBtn
                  }`}
                >
                  {opt.labelTh}
                </button>
              );
            })}
          </div>
        </div>

        {feedbackTh && (
          <div className="mt-3 rounded-xl bg-white/10 px-3 py-2 text-xs text-stone-100 flex items-center justify-between gap-2">
            <span>{feedbackTh}</span>
            <button
              type="button"
              onClick={() => setFeedbackTh(null)}
              className="text-stone-300 hover:text-white text-xs font-semibold px-2 py-1"
            >
              ปิด
            </button>
          </div>
        )}
      </section>

      {/* Pending Proposals for Player (Consent-First) */}
      {readModel.pendingProposalsForPlayer.length > 0 && (
        <section className={`rounded-2xl p-4 space-y-3 ${surfaceCard}`}>
          <div>
            <h3 className="text-sm font-bold">ข้อเสนอความสัมพันธ์ที่รอการตัดสินใจของคุณ</h3>
            <p className="text-xs text-stone-300 mt-0.5">
              คุณมีสิทธิ์ตอบรับ ปฏิเสธ หรือขอเวลาคิดได้อย่างอิสระโดยไม่มีบทลงโทษ
            </p>
          </div>
          <div className="space-y-2.5">
            {readModel.pendingProposalsForPlayer.map((item) => (
              <div key={item.proposal.proposalId} className={`rounded-xl p-3 space-y-2 ${subtleCard}`}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold text-white">{item.initiatorNameTh}</span>
                  <span className="text-xs text-stone-300">{item.proposalLabelTh}</span>
                </div>
                <p className="text-xs text-stone-300">
                  {item.proposal.agreedTermsTh || item.proposal.decisionReasonTh || 'ข้อเสนอความสัมพันธ์ตามความสมัครใจ'}
                </p>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleRespondProposal(item.proposal.proposalId, 'ACCEPTED', 'ยินยอมและตกลงร่วมกัน')}
                    className={`min-h-[44px] rounded-xl text-xs font-semibold ${activeBtn}`}
                  >
                    ตอบรับ
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRespondProposal(item.proposal.proposalId, 'DEFERRED', 'ขอเวลาพิจารณาก่อน')}
                    className={`min-h-[44px] rounded-xl text-xs font-semibold ${inactiveBtn}`}
                  >
                    ขอคิดดูก่อน
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRespondProposal(item.proposal.proposalId, 'DECLINED', 'ปฏิเสธอย่างสุภาพ')}
                    className="min-h-[44px] rounded-xl text-xs font-semibold bg-rose-500/20 text-rose-200 border border-rose-400/30 hover:bg-rose-500/30"
                  >
                    ปฏิเสธ
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Top View Switcher */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TOP_VIEWS.map((view) => (
          <button
            key={view.id}
            type="button"
            onClick={() => setActiveView(view.id)}
            className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              activeView === view.id ? activeBtn : inactiveBtn
            }`}
          >
            {view.labelTh}
          </button>
        ))}
      </div>

      {/* VIEW 1: RELATIONSHIP NETWORK */}
      {activeView === 'network' && (
        <section className={`rounded-2xl p-4 space-y-3 ${surfaceCard}`}>
          {/* 9 Category Selector */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {CATEGORY_TABS.map((tab) => {
              const count = readModel.categoryCounts[tab.id] || 0;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(tab.id);
                    setSelectedNpcId(null);
                  }}
                  className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                    selectedCategory === tab.id ? activeBtn : inactiveBtn
                  }`}
                >
                  {tab.labelTh} ({count})
                </button>
              );
            })}
          </div>

          {/* Social Circles View */}
          {selectedCategory === 'SOCIAL_CIRCLES' ? (
            <div className="space-y-2.5">
              {readModel.socialCircles.length === 0 ? (
                <p className="text-xs text-stone-300 py-4 text-center">
                  ยังไม่ได้เข้าร่วมกลุ่มสังคมหรือชมรมใดในขณะนี้
                </p>
              ) : (
                readModel.socialCircles.map((circle) => (
                  <div key={circle.circleId} className={`rounded-xl p-3 space-y-1 ${subtleCard}`}>
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="text-sm font-semibold text-white">{circle.nameTh}</h4>
                      <span className="text-xs text-stone-300 tabular-nums">
                        {circle.memberNamesTh.length} คน
                      </span>
                    </div>
                    <p className="text-xs text-stone-300">
                      {circle.circleTypeLabelTh} · {circle.lifecycleStatusTh} · {circle.locationTh}
                    </p>
                  </div>
                ))
              )}
            </div>
          ) : categoryCards.length === 0 ? (
            <p className="text-xs text-stone-300 py-6 text-center">
              ยังไม่มีบุคคลในหมวดหมู่นี้จากเหตุการณ์จริงที่ผ่านมา
            </p>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {categoryCards.map((npc) => {
                const expanded = selectedNpcId === npc.characterId;
                return (
                  <article key={npc.characterId} className={`rounded-xl p-3.5 space-y-2.5 ${subtleCard}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-white truncate">
                          {npc.nameTh}
                          {!npc.alive && (
                            <span className="ml-1.5 text-xs font-normal text-stone-400">
                              (ล่วงลับ)
                            </span>
                          )}
                        </h4>
                        <p className="text-xs text-stone-300 mt-0.5 tabular-nums">
                          {npc.knownAgeYears !== undefined ? `อายุ ${npc.knownAgeYears} ปี` : npc.lifeSpanLabelTh} · {npc.relationshipLabelTh}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedNpcId(expanded ? null : npc.characterId)}
                        className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold shrink-0 ${
                          expanded ? activeBtn : inactiveBtn
                        }`}
                      >
                        {expanded ? 'ซ่อน' : 'โต้ตอบ'}
                      </button>
                    </div>

                    <div className="text-xs text-stone-300 space-y-1">
                      <p>
                        ท่าทีที่สังเกตได้: <span className="text-stone-100">{npc.qualitativeSummaryTh}</span>
                      </p>
                      <p>
                        พื้นที่ล่าสุด: <span className="text-stone-100">{npc.knownLocationTh}</span>
                        <span className="mx-1.5 opacity-50">·</span>
                        <span>{npc.lastContactLabelTh}</span>
                        {npc.sharedExperienceCount > 0 && (
                          <span className="tabular-nums"> · ประสบการณ์ร่วม {npc.sharedExperienceCount} ครั้ง</span>
                        )}
                      </p>
                      {npc.mutualStatusTh && (
                        <p>
                          สถานะร่วมกัน: <span className="text-stone-100">{npc.mutualStatusTh}</span>
                        </p>
                      )}
                      {npc.hasOpenConflict && (
                        <p className="text-amber-300">
                          มีความเห็นต่างหรือประเด็นที่ยังรอการพูดคุยคลี่คลาย
                        </p>
                      )}
                    </div>

                    {/* Expanded Interactive Actions */}
                    {expanded && npc.alive && (
                      <div className="pt-2.5 border-t border-white/10 space-y-3">
                        <div>
                          <p className="text-[11px] font-semibold text-stone-300 mb-1.5">
                            กิจกรรมและปฏิสัมพันธ์ตามบริบท
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            {quickArchetypes.map((arch) => (
                              <button
                                key={arch.archetypeId}
                                type="button"
                                onClick={() => handleInteract(npc, arch.archetypeId, arch.titleTh)}
                                className={`min-h-[44px] px-2.5 rounded-xl text-xs font-medium text-left leading-tight ${inactiveBtn}`}
                              >
                                {arch.titleTh}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Promise Creation */}
                        <div className="space-y-1.5">
                          <label className="block text-[11px] font-semibold text-stone-300">
                            ให้คำสัญญาที่ตรวจสอบได้จริง
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={promiseSummary}
                              onChange={(e) => setPromiseSummary(e.target.value)}
                              className="flex-1 min-h-[44px] rounded-xl bg-black/25 border border-white/15 px-3 text-xs text-white focus:outline-none"
                              placeholder="ระบุคำสัญญา..."
                            />
                            <button
                              type="button"
                              onClick={() => handleCreateCommitment(npc)}
                              className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold shrink-0 ${activeBtn}`}
                            >
                              สัญญา
                            </button>
                          </div>
                        </div>

                        {/* Adult-Only Consent-First Proposals */}
                        {npc.canProposeAdultRomance && (
                          <div className="space-y-1.5">
                            <p className="text-[11px] font-semibold text-stone-300">
                              ข้อเสนอสถานะผู้ใหญ่ (ต้องยินยอมร่วมกันทั้งสองฝ่าย)
                            </p>
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => handlePropose(npc, 'ROMANTIC_DATING', 'ขอคบหาดูใจในฐานะผู้ใหญ่')}
                                className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold ${inactiveBtn}`}
                              >
                                ขอคบหาดูใจ
                              </button>
                              <button
                                type="button"
                                onClick={() => handlePropose(npc, 'MARRIAGE', 'ขอแต่งงานตามกฎหมาย')}
                                className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold ${inactiveBtn}`}
                              >
                                ขอแต่งงาน
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Personal Boundaries */}
                        <div className="space-y-1.5">
                          <p className="text-[11px] font-semibold text-stone-300">
                            กำหนดขอบเขตส่วนตัวของคุณ
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => handleSetBoundary(npc, 'NO_ROMANCE')}
                              className={`min-h-[44px] px-3 rounded-xl text-xs font-medium ${inactiveBtn}`}
                            >
                              จำกัดเฉพาะมิตรภาพ
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSetBoundary(npc, 'NO_CONTACT')}
                              className="min-h-[44px] px-3 rounded-xl text-xs font-medium bg-rose-500/15 text-rose-200 border border-rose-400/25 hover:bg-rose-500/25"
                            >
                              งดการติดต่อ
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* VIEW 2: RELATIONSHIP TIMELINE */}
      {activeView === 'timeline' && (
        <section className={`rounded-2xl p-4 space-y-3 ${surfaceCard}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold">ไทม์ไลน์ความสัมพันธ์และบันทึกเหตุการณ์จริง</h3>
              <p className="text-xs text-stone-300 mt-0.5">
                แสดงเฉพาะเหตุการณ์ที่เกิดขึ้นจริงพร้อมอายุผู้เล่นและคู่สนทนา ณ เวลานั้น
              </p>
            </div>
            <select
              aria-label="กรองตามบุคคล"
              value={timelineFilterNpcId}
              onChange={(e) => setTimelineFilterNpcId(e.target.value)}
              className="min-h-[44px] rounded-xl bg-black/30 border border-white/15 px-3 text-xs text-white"
            >
              <option value="ALL">ทุกคน ({readModel.timeline.length})</option>
              {readModel.cards.map((c) => (
                <option key={c.characterId} value={c.characterId}>
                  {c.nameTh}
                </option>
              ))}
            </select>
          </div>

          {filteredTimeline.length === 0 ? (
            <p className="text-xs text-stone-300 py-6 text-center">
              ยังไม่มีบันทึกความสัมพันธ์ในหมวดนี้
            </p>
          ) : (
            <ol className="space-y-2.5">
              {filteredTimeline.slice(0, 40).map((entry) => (
                <li key={entry.entryId} className={`rounded-xl p-3 space-y-1 ${subtleCard}`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-1 text-[11px] text-stone-300 tabular-nums">
                    <span>
                      เดือนโลก {entry.worldMonth} · อายุคุณ {entry.playerAgeYearsAtEvent} ปี เดือนที่ {entry.playerAgeMonthRemainder}
                      {typeof entry.npcAgeYearsAtEvent === 'number' &&
                        ` · อายุ ${entry.npcNameTh} ${entry.npcAgeYearsAtEvent} ปี`}
                    </span>
                    <span>{entry.locationLabelTh}</span>
                  </div>
                  <p className="text-xs font-semibold text-white">{entry.npcNameTh}</p>
                  <p className="text-xs text-stone-300 leading-relaxed">{entry.descriptionTh}</p>
                </li>
              ))}
            </ol>
          )}
        </section>
      )}

      {/* VIEW 3: MULTI-GENERATIONAL FAMILY TREE & HOUSEHOLD */}
      {activeView === 'family' && (
        <section className={`rounded-2xl p-4 space-y-4 ${surfaceCard}`}>
          {/* Household Profile */}
          <div className={`rounded-xl p-3.5 space-y-1.5 ${subtleCard}`}>
            <h3 className="text-sm font-bold">{readModel.householdProfile.householdNameTh}</h3>
            <p className="text-xs text-stone-300 tabular-nums">
              สมาชิกอาศัยร่วมกัน{' '}
              <span className="text-white">{readModel.householdProfile.memberCount} คน</span>
              {readModel.householdProfile.memberNamesTh.length > 0 && (
                <span> · {readModel.householdProfile.memberNamesTh.join(' · ')}</span>
              )}
            </p>
            <p className="text-xs text-stone-300">
              {readModel.householdProfile.sharedResourcesSummaryTh}
            </p>
            {readModel.householdProfile.sharedGoalsTh.length > 0 && (
              <p className="text-xs text-stone-300">
                แนวทางครัวเรือน: {readModel.householdProfile.sharedGoalsTh.join(' · ')}
              </p>
            )}
          </div>

          {/* Family Tree Nodes */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold">ผังครอบครัวหลายรุ่น</h3>
            <p className="text-xs text-stone-300">
              แยกชัดเจนระหว่างสายเลือด บุตรบุญธรรม การสมรส และผู้ปกครองตามกฎหมาย
            </p>
            {readModel.familyTree.length === 0 ? (
              <p className="text-xs text-stone-300 py-4 text-center">
                ยังไม่มีบันทึกสมาชิกครอบครัวในสายตระกูลนี้
              </p>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
                {readModel.familyTree.map((node) => (
                  <div key={node.characterId} className={`rounded-xl p-3 space-y-1 ${subtleCard}`}>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-white">
                        {node.nameTh}
                        {!node.alive && (
                          <span className="ml-1.5 text-xs font-normal text-stone-400">
                            (ล่วงลับ)
                          </span>
                        )}
                      </span>
                      <span className="text-xs text-stone-300 tabular-nums">
                        {EDGE_CATEGORY_LABELS_TH[node.edgeCategory] || node.edgeCategory} · รุ่น {node.generationOffset >= 0 ? `+${node.generationOffset}` : node.generationOffset}
                      </span>
                    </div>
                    <p className="text-xs text-stone-300 tabular-nums">
                      {node.relationLabelTh} · {node.lifespanLabelTh}
                    </p>
                    <p className="text-[11px] text-stone-400">
                      {node.knownCareerTh} · {node.knownLocationTh}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* VIEW 4: ACTIVE COMMITMENTS */}
      {activeView === 'commitments' && (
        <section className={`rounded-2xl p-4 space-y-3 ${surfaceCard}`}>
          <div>
            <h3 className="text-sm font-bold">คำสัญญาและข้อตกลงที่กำลังดำเนินการ</h3>
            <p className="text-xs text-stone-300 mt-0.5">
              คำสัญญาแต่ละข้อถูกตัดสินผลเพียงครั้งเดียวและเชื่อมโยงกับความไว้วางใจจริง
            </p>
          </div>
          {readModel.activeCommitments.length === 0 ? (
            <p className="text-xs text-stone-300 py-6 text-center">
              ยังไม่มีคำสัญญาที่ค้างอยู่ในขณะนี้
            </p>
          ) : (
            <div className="space-y-2.5">
              {readModel.activeCommitments.map((cmt) => (
                <div key={cmt.commitmentId} className={`rounded-xl p-3 space-y-2 ${subtleCard}`}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-white">
                      {getCounterpartName(cmt.participantIds)}
                    </span>
                    <span className="text-xs text-stone-300 tabular-nums">
                      กำหนดเดือนโลก {cmt.dueWorldMonth}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-stone-200">{cmt.titleTh}</p>
                  <p className="text-xs text-stone-300">{cmt.amendmentRulesTh}</p>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleResolveCommitment(cmt.commitmentId, 'FULFILLED')}
                      className={`min-h-[44px] rounded-xl text-xs font-semibold ${activeBtn}`}
                    >
                      ทำตามคำสัญญาแล้ว
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolveCommitment(cmt.commitmentId, 'CANCELLED_MUTUAL')}
                      className={`min-h-[44px] rounded-xl text-xs font-semibold ${inactiveBtn}`}
                    >
                      แจ้งยกเลิกร่วมกัน
                    </button>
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
