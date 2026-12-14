import React, { useState } from 'react';
import { GameState, NPCEntity } from '../types/game';
import { Phase94RelationshipStoryEngine } from '../engine/Phase94RelationshipStoryEngine';
import { NpcCognitionEngine2 } from '../engine2/cognition/NpcCognitionEngine2';
import {
  UserCheck,
  Shield,
  Heart,
  Briefcase,
  MapPin,
  Users,
  Clock,
  X,
  BookOpen,
  History,
  Sparkles,
  Handshake,
  AlertCircle,
} from 'lucide-react';

interface NpcProfileModalProps {
  state: GameState;
  npc: NPCEntity | null;
  onClose: () => void;
}

type ProfileTabId = 'overview' | 'relationship' | 'memories' | 'life_history' | 'personal_story';

function formatQualitativeLevel(score: number, isConflict = false): string {
  if (isConflict) {
    if (score >= 70) return 'ตึงเครียดรุนแรง';
    if (score >= 45) return 'มีความขัดแย้งชัดเจน';
    if (score >= 20) return 'มีรอยร้าวเล็กน้อย';
    return 'สงบเรียบร้อย';
  }
  if (score >= 80) return 'ลึกซึ้งมาก';
  if (score >= 60) return 'มั่นคงและชัดเจน';
  if (score >= 40) return 'กำลังพัฒนา';
  if (score >= 20) return 'เบื้องต้น';
  return 'ห่างเหิน / ยังไม่ชัดเจน';
}

function getCommitmentStatusThai(status: string): string {
  switch (status) {
    case 'PROPOSED':
      return 'รอการตอบรับ';
    case 'ACCEPTED':
      return 'ยอมรับแล้ว';
    case 'IN_PROGRESS':
      return 'กำลังดำเนินการ';
    case 'FULFILLED':
      return 'ทำตามสัญญาสำเร็จ';
    case 'EXPIRED':
      return 'เกินกำหนดเวลา';
    case 'RENEGOTIATED':
      return 'เจรจาปรับเงื่อนไขแล้ว';
    case 'BROKEN':
      return 'ผิดสัญญา';
    case 'CANCELLED':
      return 'ยกเลิกตามสถานการณ์';
    default:
      return status;
  }
}

export const NpcProfileModal: React.FC<NpcProfileModalProps> = ({ state, npc, onClose }) => {
  const [activeTab, setActiveTab] = useState<ProfileTabId>('overview');

  if (!npc) return null;

  // Phase 11.1 Strictly Read-Only Observable View (ZERO RNG mutation, ZERO hidden numeric traits)
  const observableView = NpcCognitionEngine2.buildObservableNpcProfile(state, npc.id);

  const isIsekai = state.character.world === 'isekai';
  const lastSeenTick =
    typeof npc.lastMetTick === 'number'
      ? npc.lastMetTick
      : typeof npc.lastContactedTick === 'number'
      ? npc.lastContactedTick
      : state.tick;
  const ticksSinceContact = Math.max(0, state.tick - lastSeenTick);
  const isOutOfContact = npc.alive && ticksSinceContact >= 18;

  const displayAgeYears = Math.max(
    0,
    Math.floor((isOutOfContact ? Math.max(0, npc.ageMonths - ticksSinceContact) : npc.ageMonths) / 12)
  );
  const displayCareer =
    isOutOfContact && npc.lastKnownCareerName ? npc.lastKnownCareerName : npc.careerName;
  const displayLocation =
    isOutOfContact && npc.lastKnownLocation ? npc.lastKnownLocation : npc.location;
  const displayRank = isOutOfContact && npc.lastKnownRank ? npc.lastKnownRank : npc.rank;

  const sharedRecord = (state.sharedRelationships || []).find(
    (r) => r.participantIds.includes('player') && r.participantIds.includes(npc.id)
  );
  const npcToPlayerEdge = (state.directionalRelationships || []).find(
    (e) => e.fromEntityId === npc.id && e.toEntityId === 'player'
  );
  const playerToNpcEdge = (state.directionalRelationships || []).find(
    (e) => e.fromEntityId === 'player' && e.toEntityId === npc.id
  );

  const dims = npcToPlayerEdge?.dimensions || npc.relationshipDimensions || {
    familiarity: Math.max(10, Math.min(100, Math.round((npc.affection + 100) / 2))),
    affection: Math.max(0, Math.min(100, Math.round((npc.affection + 100) / 2))),
    trust: Math.max(0, Math.min(100, Math.round(((npc.trust ?? npc.affection) + 100) / 2))),
    respect: Math.max(0, Math.min(100, Math.round(((npc.trust ?? npc.affection) + 100) / 2))),
    attachment: Math.max(0, Math.min(100, Math.round(Math.max(0, npc.affection) * 0.7))),
    conflict: npc.affection < 0 ? Math.min(100, Math.abs(npc.affection)) : 5,
  };

  // Can only show estimated numeric readings when player actually knows this NPC well enough
  const hasReliableInsight = dims.familiarity >= 40 && !isOutOfContact;

  const dynamicRoles = Phase94RelationshipStoryEngine.getDynamicRoleLabelsThai(state, npc);

  const speciesLabel =
    npc.race === 'elf'
      ? 'เอลฟ์'
      : npc.race === 'dwarf'
      ? 'คนแคระ'
      : npc.race === 'beastkin'
      ? 'ครึ่งสัตว์'
      : npc.race === 'demonkin'
      ? 'สายเลือดอสูร'
      : npc.race === 'spiritkin'
      ? 'สายเลือดภูต'
      : 'มนุษย์';

  const powerStatusLabel =
    state.character.world === 'hunter'
      ? !state.world.firstGateOpened
        ? 'พลเรือนทั่วไป (ก่อนยุคเกต)'
        : displayRank !== 'NONE'
        ? `ผู้ตื่นพลัง (Rank ${displayRank})`
        : 'พลเรือน / ไม่ตื่นพลัง'
      : displayRank !== 'NONE'
      ? `ผู้ฝึกพลัง / นักผจญภัย (Rank ${displayRank})`
      : 'ชาวเมือง / ผู้เชี่ยวชาญทั่วไป';

  const npcCommitments = (state.commitments || []).filter((c) => c.counterpartyNpcId === npc.id);
  const activeCommitments = npcCommitments.filter(
    (c) =>
      c.status === 'PROPOSED' ||
      c.status === 'ACCEPTED' ||
      c.status === 'IN_PROGRESS' ||
      c.status === 'RENEGOTIATED'
  );

  const relatedStories = (state.npcPersonalStories || []).filter((t) => t.ownerNpcId === npc.id);

  // Memories: combine structured memories + legacy memories, deduplicated
  const structuredMemories = [...(npc.relationshipMemories || [])]
    .sort((a, b) => b.tick - a.tick)
    .slice(0, 12);
  const fallbackMemories = [...(npc.memory || [])]
    .filter((m) => !structuredMemories.some((sm) => sm.summary === m.summary))
    .slice(0, 8);
  const memorySummaries = npc.summarizedMemories || [];

  // Life history: strictly player-known facts only (never leak hiddenGoals!)
  const knownLifeHistory = Array.from(
    new Set([...(npc.knownFacts || []), ...(npc.lifeHistory || [])])
  ).slice(0, 10);

  const socialConnections = (npc.socialLinks || [])
    .slice(0, 6)
    .map((link) => {
      const target = state.npcs.find((n) => n.id === link.targetNpcId);
      return {
        ...link,
        targetName: target ? target.name : link.targetName,
      };
    });

  const modalFrameClass = isIsekai
    ? 'bg-gradient-to-b from-[#FFFFFF] via-[#F9F5FF] to-[#F1E8FF] border-2 border-[#7549F8] text-[#211447] shadow-[0_20px_60px_rgba(117,73,248,0.28)]'
    : 'bg-gradient-to-b from-[#132352] via-[#101D43] to-[#171842] border-2 border-[#27E5FF] text-[#F0F7FF] shadow-[0_20px_60px_rgba(39,229,255,0.28)]';

  const cardSurface = isIsekai
    ? 'bg-white/90 border border-[#7549F8]/20 text-[#211447]'
    : 'bg-[#0B1430]/85 border border-[#3578FF]/35 text-[#E6F1FF]';

  const tabs: { id: ProfileTabId; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'ภาพรวม', icon: <UserCheck className="w-3.5 h-3.5" /> },
    { id: 'relationship', label: 'ความสัมพันธ์', icon: <Heart className="w-3.5 h-3.5" /> },
    { id: 'memories', label: 'ความทรงจำ', icon: <History className="w-3.5 h-3.5" /> },
    { id: 'life_history', label: 'ประวัติชีวิต', icon: <Briefcase className="w-3.5 h-3.5" /> },
    { id: 'personal_story', label: 'เรื่องราวส่วนตัว', icon: <BookOpen className="w-3.5 h-3.5" /> },
  ];

  // Open opportunities (observable, never revealing hidden goals or future endings)
  const openOpportunities: string[] = [];
  if (npc.alive && !isOutOfContact) {
    if (dims.trust >= 55 && (npc.role === 'mentor' || npc.careerName.includes('อาจารย์'))) {
      openOpportunities.push('สามารถขอคำแนะนำด้านการเรียนรู้หรือการฝึกฝนได้');
    }
    if (dims.trust >= 60 && dims.familiarity >= 50 && npc.role === 'friend') {
      openOpportunities.push('ความเชื่อใจอยู่ในระดับสูง เปิดทางให้ร่วมมือด้านงานหรือโครงการได้');
    }
    if (dims.conflict >= 35) {
      openOpportunities.push('มีประเด็นค้างคาใจ สามารถเลือกพูดคุยเพื่อคลี่คลายความเข้าใจผิดได้');
    }
  } else if (isOutOfContact) {
    openOpportunities.push('ไม่ได้ติดต่อกันมานาน สามารถลองส่งข่าวถามไถ่สารทุกข์สุกดิบได้');
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-lg max-h-[88dvh] flex flex-col rounded-2xl overflow-hidden animate-modal-pop ${modalFrameClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className={`px-4 py-3 flex items-center justify-between border-b ${
            isIsekai
              ? 'bg-[#E9DFFF]/80 border-[#7549F8]/20'
              : 'bg-[#16275A]/90 border-[#27E5FF]/25'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <UserCheck className="w-4 h-4 shrink-0" />
            <div className="min-w-0">
              <h3 className="font-extrabold text-sm sm:text-base truncate">{npc.name}</h3>
              <div className="text-[11px] opacity-80 truncate">
                {dynamicRoles.join(' · ')}
                {isOutOfContact ? ' · (ข้อมูลล่าสุดที่ทราบ)' : ''}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-black/10 transition-colors"
            aria-label="ปิดหน้าต่างข้อมูล NPC"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 5 Tabs Navigation */}
        <div
          className={`px-2 py-1.5 flex items-center gap-1 overflow-x-auto border-b shrink-0 ${
            isIsekai
              ? 'bg-[#F5EEFF] border-[#7549F8]/15'
              : 'bg-[#0C1738] border-[#27E5FF]/20'
          }`}
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold flex items-center gap-1 whitespace-nowrap transition-colors ${
                  isActive
                    ? isIsekai
                      ? 'bg-[#7549F8] text-white shadow-sm'
                      : 'bg-[#27E5FF] text-[#081229] shadow-sm'
                    : isIsekai
                    ? 'text-[#4B23C9] hover:bg-[#E9DFFF]'
                    : 'text-[#A5C4FF] hover:bg-[#172A5E]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Body (Strictly Read-Only — safe during Auto Play) */}
        <div className="p-4 overflow-y-auto space-y-3 text-xs sm:text-sm">
          {isOutOfContact && (
            <div
              className={`p-2.5 rounded-xl flex items-start gap-2 text-xs ${
                isIsekai
                  ? 'bg-amber-50 border border-amber-300 text-amber-900'
                  : 'bg-amber-950/50 border border-amber-500/40 text-amber-200'
              }`}
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                ไม่ได้ติดต่อกันมานานประมาณ {Math.floor(ticksSinceContact / 12)} ปี ข้อมูลด้านล่างเป็นข้อมูลล่าสุดที่{' '}
                {state.character.name} รับรู้ ไม่ใช่ข้อมูลปัจจุบันแบบเรียลไทม์
              </span>
            </div>
          )}

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <>
              <div className={`p-3 rounded-xl space-y-2.5 ${cardSurface}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-base font-extrabold">{npc.name}</div>
                    <div className="text-xs opacity-80">
                      บทบาทความสัมพันธ์: <strong>{dynamicRoles.join(' / ')}</strong>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      npc.alive
                        ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40'
                        : 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/40'
                    }`}
                  >
                    {npc.alive ? 'ยังมีชีวิตอยู่' : `เสียชีวิต (${npc.deathReason || 'สิ้นอายุขัย'})`}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 opacity-75 shrink-0" />
                    <span>
                      {isOutOfContact ? 'อายุล่าสุดที่ทราบ' : 'อายุ'}: {displayAgeYears} ปี
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 opacity-75 shrink-0" />
                    <span>เผ่าพันธุ์: {speciesLabel}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 opacity-75 shrink-0" />
                    <span className="truncate">อาชีพ: {displayCareer}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 opacity-75 shrink-0" />
                    <span className="truncate">ถิ่นพำนัก: {displayLocation}</span>
                  </div>
                  <div className="flex items-center gap-1.5 col-span-2">
                    <Shield className="w-3.5 h-3.5 opacity-75 shrink-0" />
                    <span className="truncate">สังกัด: {npc.factionName}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1 text-[11px]">
                  <span className="px-2 py-0.5 rounded bg-purple-500/15 border border-purple-500/30 font-semibold">
                    สถานะพลัง: {powerStatusLabel}
                  </span>
                  {displayRank !== 'NONE' && (
                    <span className="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 font-semibold font-mono-num">
                      Rank {displayRank}
                    </span>
                  )}
                  {npc.potentialRevealedToPlayer && npc.hiddenPotentialRank && (
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 font-semibold">
                      ศักยภาพที่ค้นพบ: Rank {npc.hiddenPotentialRank}
                    </span>
                  )}
                </div>
              </div>

              {(npc.personalityTraits?.length || npc.traits?.length) > 0 && (
                <div className={`p-3 rounded-xl space-y-1.5 ${cardSurface}`}>
                  <div className="font-bold text-xs">ลักษณะนิสัยที่สังเกตได้</div>
                  <div className="flex flex-wrap gap-1.5">
                    {Array.from(
                      new Set([...(npc.personalityTraits || []), ...(npc.traits || [])])
                    ).map((tr, idx) => (
                      <span
                        key={idx}
                        className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                          isIsekai
                            ? 'bg-[#E9DFFF] text-[#4B23C9]'
                            : 'bg-[#172A5E] text-[#27E5FF]'
                        }`}
                      >
                        {tr}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {observableView && (
                <div className={`p-3 rounded-xl space-y-2 ${cardSurface}`}>
                  <div className="font-bold text-xs">บุคลิก วิถีชีวิต และสิ่งที่สังเกตได้</div>
                  <div className="space-y-1 text-xs">
                    <div>
                      <span className="opacity-75">แนวทางการใช้ชีวิต: </span>
                      <span className="font-semibold">{observableView.observableLifestyleTh}</span>
                    </div>
                    {!isOutOfContact && npc.alive && (
                      <div>
                        <span className="opacity-75">ท่าทีล่าสุด: </span>
                        <span className="font-semibold">{observableView.observableMoodImpressionTh}</span>
                      </div>
                    )}
                    {observableView.observablePersonalityImpressionsTh.length > 0 && (
                      <div className="pt-0.5 space-y-0.5">
                        {observableView.observablePersonalityImpressionsTh.map((imp, i) => (
                          <div key={i} className="text-[11px] opacity-90">
                            • {imp}
                          </div>
                        ))}
                      </div>
                    )}
                    {observableView.disclosedInterestsTh.length > 0 && (
                      <div className="pt-1">
                        <span className="text-[11px] opacity-75">ความสนใจที่เคยแสดงออก: </span>
                        <span className="text-[11px] font-semibold">
                          {observableView.disclosedInterestsTh.join(' · ')}
                        </span>
                      </div>
                    )}
                    {observableView.disclosedGoalsTh.length > 0 && (
                      <div>
                        <span className="text-[11px] opacity-75">เป้าหมายที่เคยเล่าให้ฟัง: </span>
                        <span className="text-[11px] font-semibold">
                          {observableView.disclosedGoalsTh.join(' · ')}
                        </span>
                      </div>
                    )}
                    {observableView.knownAchievementsTh.length > 0 && (
                      <div className="pt-1">
                        <div className="text-[11px] opacity-75">ผลงานที่รับรู้:</div>
                        {observableView.knownAchievementsTh.map((ach, idx) => (
                          <div key={idx} className="text-[11px] font-medium">
                            • {ach}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {socialConnections.length > 0 && (
                <div className={`p-3 rounded-xl space-y-1.5 ${cardSurface}`}>
                  <div className="font-bold text-xs flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    <span>บุคคลใกล้ชิดที่รับรู้ในเครือข่าย</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    {socialConnections.map((sc, idx) => (
                      <span
                        key={idx}
                        className={`px-2 py-0.5 rounded border ${
                          isIsekai
                            ? 'bg-[#F6F1FF] border-[#7549F8]/25 text-[#3B237A]'
                            : 'bg-[#13224E] border-[#27E5FF]/25 text-[#A5C4FF]'
                        }`}
                      >
                        {sc.targetName} ({sc.relationType})
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* TAB 2: RELATIONSHIP */}
          {activeTab === 'relationship' && (
            <div className={`p-3 rounded-xl space-y-3 ${cardSurface}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="font-bold flex items-center gap-1.5">
                  <Heart className="w-4 h-4 text-pink-500" />
                  <span>สถานะความสัมพันธ์กับ {state.character.name}</span>
                </div>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-indigo-500/15 border border-indigo-500/30">
                  {!npc.alive || sharedRecord?.status === 'WIDOWED'
                    ? 'ล่วงลับ'
                    : sharedRecord?.status === 'SEPARATED'
                    ? 'แยกทางกันด้วยดี'
                    : sharedRecord?.status === 'ENDED'
                    ? 'ยุติความสัมพันธ์แล้ว'
                    : isOutOfContact
                    ? 'ห่างเหิน / ขาดการติดต่อ'
                    : 'ติดต่อกันปกติ'}
                </span>
              </div>

              <div className="text-[11px] opacity-80">
                {hasReliableInsight
                  ? 'ค่าด้านล่างเป็นระดับความสัมพันธ์ที่ประเมินได้จากการพูดคุยและเหตุการณ์ที่ผ่านมาจริง'
                  : 'ยังมีความคุ้นเคยไม่เพียงพอหรือขาดการติดต่อ จึงแสดงเฉพาะมุมมองเชิงคุณภาพที่พอรับรู้ได้'}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="p-2 rounded-lg border border-current/15">
                  <div className="opacity-75 text-[11px]">ความสนิทสนม (Familiarity)</div>
                  <div className="font-bold mt-0.5">
                    {formatQualitativeLevel(dims.familiarity)}
                    {hasReliableInsight ? ` (~${Math.round(dims.familiarity)}/100)` : ''}
                  </div>
                </div>
                <div className="p-2 rounded-lg border border-current/15">
                  <div className="opacity-75 text-[11px]">ความไว้วางใจที่ประเมินได้ (Trust)</div>
                  <div className="font-bold mt-0.5">
                    {formatQualitativeLevel(dims.trust)}
                    {hasReliableInsight ? ` (~${Math.round(dims.trust)}/100)` : ''}
                  </div>
                </div>
                <div className="p-2 rounded-lg border border-current/15">
                  <div className="opacity-75 text-[11px]">ความเคารพ (Respect)</div>
                  <div className="font-bold mt-0.5">
                    {formatQualitativeLevel(dims.respect)}
                    {hasReliableInsight ? ` (~${Math.round(dims.respect)}/100)` : ''}
                  </div>
                </div>
                <div className="p-2 rounded-lg border border-current/15">
                  <div className="opacity-75 text-[11px]">ความผูกพัน (Attachment)</div>
                  <div className="font-bold mt-0.5">
                    {formatQualitativeLevel(dims.attachment)}
                    {hasReliableInsight ? ` (~${Math.round(dims.attachment)}/100)` : ''}
                  </div>
                </div>
                <div className="p-2 rounded-lg border border-current/15 sm:col-span-2">
                  <div className="opacity-75 text-[11px]">ความขัดแย้งที่รับรู้ (Conflict)</div>
                  <div className="font-bold mt-0.5">
                    {formatQualitativeLevel(dims.conflict, true)}
                    {hasReliableInsight && dims.conflict > 0
                      ? ` (~${Math.round(dims.conflict)}/100)`
                      : ''}
                  </div>
                </div>
              </div>

              {playerToNpcEdge && (
                <div className="pt-1 border-t border-current/10 text-[11px] opacity-85">
                  ท่าทีของ {state.character.name} ที่มีต่อ {npc.name}:{' '}
                  <strong>{formatQualitativeLevel(playerToNpcEdge.dimensions.affection)}</strong> ·
                  ความเชื่อใจ: <strong>{formatQualitativeLevel(playerToNpcEdge.dimensions.trust)}</strong>
                </div>
              )}

              <div className="text-[11px] opacity-75">
                สถานะบทบาทปัจจุบัน: {dynamicRoles.join(', ')}
              </div>
            </div>
          )}

          {/* TAB 3: MEMORIES */}
          {activeTab === 'memories' && (
            <div className="space-y-3">
              <div className={`p-3 rounded-xl space-y-2 ${cardSurface}`}>
                <div className="font-bold">เหตุการณ์สำคัญที่มีร่วมกัน</div>
                {structuredMemories.length === 0 && fallbackMemories.length === 0 ? (
                  <div className="text-xs opacity-75">ยังไม่มีบันทึกความทรงจำสำคัญร่วมกัน</div>
                ) : (
                  <ul className="space-y-1.5 text-xs">
                    {structuredMemories.map((m, idx) => (
                      <li key={`sm_${idx}`} className="leading-snug flex items-start gap-1.5">
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-bold shrink-0 bg-indigo-500/15 border border-indigo-500/30">
                          {m.importance === 'LIFE_DEFINING'
                            ? 'เปลี่ยนชีวิต'
                            : m.importance === 'HIGH'
                            ? 'สำคัญมาก'
                            : m.importance === 'MEDIUM'
                            ? 'สำคัญ'
                            : 'ทั่วไป'}
                        </span>
                        <span>{m.summary}</span>
                      </li>
                    ))}
                    {fallbackMemories.map((m, idx) => (
                      <li key={`fm_${idx}`} className="leading-snug flex items-start gap-1.5 opacity-90">
                        <span className="opacity-60">•</span>
                        <span>{m.summary}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {memorySummaries.length > 0 && (
                <div className={`p-3 rounded-xl space-y-1.5 ${cardSurface}`}>
                  <div className="font-bold text-xs">สรุปช่วงความทรงจำในอดีต</div>
                  <ul className="space-y-1 text-xs opacity-90">
                    {memorySummaries.map((blk, i) => (
                      <li key={blk.summaryId || i}>• {blk.summaryThai}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className={`p-3 rounded-xl space-y-1.5 ${cardSurface}`}>
                <div className="font-bold text-xs flex items-center gap-1.5">
                  <Handshake className="w-3.5 h-3.5" />
                  <span>คำสัญญาและข้อตกลงที่บันทึกไว้</span>
                </div>
                {npcCommitments.length === 0 ? (
                  <div className="text-xs opacity-75">ยังไม่มีคำสัญญาหรือข้อตกลงร่วมกัน</div>
                ) : (
                  <ul className="space-y-1.5 text-xs">
                    {npcCommitments.map((c) => (
                      <li key={c.commitmentId} className="p-2 rounded-lg border border-current/15">
                        <div className="font-bold">{c.titleThai}</div>
                        <div className="text-[11px] opacity-85">
                          สถานะ: {getCommitmentStatusThai(c.status)} · {c.agreedTerms}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: LIFE HISTORY */}
          {activeTab === 'life_history' && (
            <div className={`p-3 rounded-xl space-y-2.5 ${cardSurface}`}>
              <div className="font-bold">ประวัติชีวิตที่ {state.character.name} รับรู้</div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 rounded-lg border border-current/15">
                  <div className="text-[11px] opacity-75">อาชีพที่ทราบ</div>
                  <div className="font-bold">{displayCareer}</div>
                </div>
                <div className="p-2 rounded-lg border border-current/15">
                  <div className="text-[11px] opacity-75">สังกัด / องค์กร</div>
                  <div className="font-bold">{npc.factionName}</div>
                </div>
              </div>

              {knownLifeHistory.length === 0 ? (
                <div className="text-xs opacity-75">ยังไม่ทราบรายละเอียดภูมิหลังเพิ่มเติมของบุคคลนี้</div>
              ) : (
                <ul className="space-y-1 text-xs opacity-95">
                  {knownLifeHistory.map((item, idx) => (
                    <li key={idx} className="leading-snug flex items-start gap-1.5">
                      <span className="opacity-60">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="text-[11px] opacity-70 pt-1 border-t border-current/10">
                * แสดงเฉพาะข้อมูลและเหตุการณ์ชีวิตที่ผู้เล่นได้รับรู้จริงเท่านั้น
              </div>
            </div>
          )}

          {/* TAB 5: PERSONAL STORY */}
          {activeTab === 'personal_story' && (
            <div className="space-y-3">
              <div className={`p-3 rounded-xl space-y-2 ${cardSurface}`}>
                <div className="font-bold">เรื่องราวที่เกี่ยวข้องกับ {npc.name}</div>
                {relatedStories.length === 0 ? (
                  <div className="text-xs opacity-75">
                    ยังไม่มีสายเรื่องราวส่วนตัวยาวร่วมกันในตอนนี้ เรื่องราวจะก่อตัวขึ้นตามเหตุการณ์และการตัดสินใจจริง
                  </div>
                ) : (
                  <div className="space-y-2">
                    {relatedStories.map((st) => (
                      <div key={st.threadId} className="p-2.5 rounded-lg border border-current/15 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="font-bold text-xs">{st.titleThai}</div>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/15 border border-purple-500/30 font-semibold">
                            {st.status === 'ACTIVE'
                              ? 'กำลังดำเนินเรื่อง'
                              : st.status === 'WAITING'
                              ? 'รอจังหวะตามธรรมชาติ'
                              : st.status === 'COMPLETED'
                              ? 'คลี่คลายแล้ว'
                              : st.status === 'AUTONOMOUSLY_RESOLVED'
                              ? 'ดำเนินต่อด้วยตนเองแล้ว'
                              : 'ยุติลงตามเหตุการณ์'}
                          </span>
                        </div>
                        <div className="text-[11px] opacity-85">
                          จุดเริ่มต้น: {st.originEventId}
                        </div>
                        <div className="text-[11px] opacity-90">
                          สถานะล่าสุดที่ทราบ: <strong>{st.latestKnownUpdateThai}</strong>
                        </div>
                        {st.outcomeSummaryThai && (
                          <div className="text-[11px] opacity-80">
                            ผลสรุปที่รับรู้: {st.outcomeSummaryThai}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className={`p-3 rounded-xl space-y-1.5 ${cardSurface}`}>
                <div className="font-bold text-xs">โอกาสที่เปิดอยู่และภาระผูกพันที่ค้างอยู่</div>
                {openOpportunities.length === 0 && activeCommitments.length === 0 ? (
                  <div className="text-xs opacity-75">ยังไม่มีข้อผูกพันค้างอยู่หรือโอกาสพิเศษในขณะนี้</div>
                ) : (
                  <ul className="space-y-1 text-xs">
                    {activeCommitments.map((c) => (
                      <li key={c.commitmentId}>
                        • คำสัญญาที่ค้างอยู่: <strong>{c.titleThai}</strong> ({getCommitmentStatusThai(c.status)})
                      </li>
                    ))}
                    {openOpportunities.map((op, i) => (
                      <li key={i}>• {op}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
