import React, { useMemo, useState } from 'react';
import {
  DiplomaticActionType,
  GameState,
  HistoricalPlayerContribution,
  PoliticalStrategicDirection,
  TreatyType
} from '../types/game';
import {
  GOVERNMENT_RULES,
  TREATY_TYPE_LABELS_TH
} from '../data/politics/phase96Catalog';
import { Phase96PoliticsEngine } from '../engine/Phase96PoliticsEngine';
import { TimeEngine } from '../engine/TimeEngine';
import {
  WorldAndSocietyCallbacks,
  WorldAndSocietyPanel
} from './WorldAndSocietyPanel';

export type WorldPoliticsSubTabId =
  | 'WORLD_OVERVIEW'
  | 'LIVING_SOCIETY'
  | 'REGIONS'
  | 'DIPLOMACY'
  | 'CONFLICTS'
  | 'GLOBAL_CRISISES'
  | 'WORLD_HISTORY';

export interface WorldPoliticsPanelCallbacks extends WorldAndSocietyCallbacks {
  onExecuteDiplomaticAction?: (params: {
    actionType: DiplomaticActionType;
    fromEntityId?: string;
    targetEntityId: string;
    treatyType?: TreatyType;
    conflictId?: string;
    treatyId?: string;
  }) => void;
  onSetPoliticalDirection?: (
    entityId: string,
    direction: PoliticalStrategicDirection
  ) => void;
  onContributeGlobalCrisis?: (crisisId: string, amount: number) => void;
  onSupportRecoveryProject?: (projectId: string, amount: number) => void;
  onInterveneFaction?: (
    factionId: string,
    mode: 'support' | 'oppose' | 'mediate_peace' | 'join_faction'
  ) => void;
}

interface WorldPoliticsPanelProps extends WorldPoliticsPanelCallbacks {
  state: GameState;
}

const SUB_TABS: { id: WorldPoliticsSubTabId; label: string }[] = [
  { id: 'WORLD_OVERVIEW', label: 'ภาพรวมโลก' },
  { id: 'LIVING_SOCIETY', label: 'โลกและสังคม' },
  { id: 'REGIONS', label: 'ภูมิภาคและดินแดน' },
  { id: 'DIPLOMACY', label: 'การทูต/สนธิสัญญา' },
  { id: 'CONFLICTS', label: 'ความขัดแย้ง/สงคราม' },
  { id: 'GLOBAL_CRISISES', label: 'วิกฤตการณ์โลก' },
  { id: 'WORLD_HISTORY', label: 'ประวัติศาสตร์โลก' }
];

const DIRECTION_LABELS_TH: Record<PoliticalStrategicDirection, string> = {
  DIPLOMATIC: 'เน้นการทูตและสันติภาพ',
  ECONOMIC: 'เน้นการค้าและคลังหลวง',
  DEFENSIVE: 'เน้นป้องกันและความมั่นคง',
  RESEARCH: 'เน้นวิจัยและพัฒนา',
  PUBLIC_WELFARE: 'เน้นสวัสดิการและฟื้นฟู',
  BALANCED: 'สมดุลรอบด้าน'
};

const CONTRIBUTION_BADGE: Record<
  HistoricalPlayerContribution,
  { label: string; cls: string }
> = {
  DIRECT_CAUSE: {
    label: 'คุณเป็นต้นเหตุโดยตรง',
    cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
  },
  CONTRIBUTING_FACTOR: {
    label: 'คุณมีส่วนร่วมสำคัญ',
    cls: 'bg-sky-500/20 text-sky-300 border-sky-500/40'
  },
  INDIRECT_INFLUENCE: {
    label: 'ส่งผลทางอ้อมจากคุณ',
    cls: 'bg-amber-500/20 text-amber-300 border-amber-500/40'
  },
  UNRELATED: {
    label: 'เหตุการณ์โลกอิสระ',
    cls: 'bg-white/10 text-stone-300 border-white/15'
  }
};

const DIPLOMATIC_ACTIONS_UI: {
  actionType: DiplomaticActionType;
  labelThai: string;
  requiresPostGateOnly?: boolean;
}[] = [
  { actionType: 'OPEN_NEGOTIATION', labelThai: 'เปิดช่องทางและสร้างความไว้วางใจทางการทูต' },
  { actionType: 'PROPOSE_TRADE_AGREEMENT', labelThai: 'เสนอสนธิสัญญาการค้าและลดภาษีศุลกากร' },
  { actionType: 'PROPOSE_KNOWLEDGE_EXCHANGE', labelThai: 'เสนอข้อตกลงแลกเปลี่ยนองค์ความรู้/วิจัย' },
  { actionType: 'REQUEST_RESOURCE_ACCESS', labelThai: 'เสนอข้อตกลงแบ่งปันทรัพยากรยุทธศาสตร์' },
  { actionType: 'PROPOSE_ALLIANCE', labelThai: 'เสนอสนธิสัญญาพันธมิตรป้องกันร่วม' },
  { actionType: 'NEGOTIATE_DISPUTE_SETTLEMENT', labelThai: 'เจรจายุติข้อพิพาทอย่างสันติ' },
  { actionType: 'REQUEST_MEDIATION', labelThai: 'ขอผู้ไกล่เกลี่ยฝ่ายที่สามลดความตึงเครียด' },
  { actionType: 'COORDINATE_CIVILIAN_AID', labelThai: 'ประสานความช่วยเหลือด้านมนุษยธรรมแก่พลเรือน' },
  {
    actionType: 'PROPOSE_GATE_COOPERATION',
    labelThai: 'เสนอความร่วมมือจัดการเกตระดับนานาชาติ',
    requiresPostGateOnly: true
  },
  { actionType: 'RESTRICT_TRADE', labelThai: 'ประกาศจำกัดการค้าตอบโต้ (เพิ่มความตึงเครียด)' }
];

export const WorldPoliticsPanel: React.FC<WorldPoliticsPanelProps> = ({
  state,
  onExecuteDiplomaticAction,
  onSetPoliticalDirection,
  onContributeGlobalCrisis,
  onSupportRecoveryProject,
  onDispatchSocietyCommand
}) => {
  const isIsekai = state.character.world === 'isekai';
  const [subTab, setSubTab] = useState<WorldPoliticsSubTabId>('WORLD_OVERVIEW');

  const pol = useMemo(() => Phase96PoliticsEngine.ensurePhase96State(state), [state]);
  const playerRole = useMemo(
    () => Phase96PoliticsEngine.getPlayerPoliticalStatus(state),
    [state]
  );
  const visibleNews = useMemo(
    () => Phase96PoliticsEngine.getVisibleVerifiedNews(state),
    [state]
  );
  const visibleTreaties = useMemo(
    () => Phase96PoliticsEngine.getVisibleTreaties(state),
    [state]
  );
  const visibleHistory = useMemo(
    () => Phase96PoliticsEngine.getVisibleHistoricalRecords(state),
    [state]
  );

  const activeEntities = useMemo(
    () => Object.values(pol.entities).filter((e) => e.status !== 'INACTIVE_PRE_GATE'),
    [pol.entities]
  );

  const primaryEntityId =
    playerRole.authorityEntityId ||
    (isIsekai ? 'ent_isekai_eldora' : 'ent_hunter_east_asia_fed');

  const selectableTargets = useMemo(
    () => activeEntities.filter((e) => e.id !== primaryEntityId),
    [activeEntities, primaryEntityId]
  );

  const [selectedTargetId, setSelectedTargetId] = useState<string>(
    selectableTargets[0]?.id || ''
  );
  const [selectedAction, setSelectedAction] = useState<DiplomaticActionType>(
    'OPEN_NEGOTIATION'
  );
  const [supportAmount, setSupportAmount] = useState<number>(200);

  const effectiveTargetId = selectableTargets.some((t) => t.id === selectedTargetId)
    ? selectedTargetId
    : selectableTargets[0]?.id || '';

  const cardSurface = isIsekai
    ? 'bg-[#1F153C]/95 border-[#7549F8]/40 text-stone-100 shadow-lg shadow-[#7549F8]/10'
    : 'bg-[#101D43]/95 border-[#27E5FF]/40 text-slate-100 shadow-lg shadow-[#060C1F]/60';
  const accentText = isIsekai ? 'text-[#FFC857]' : 'text-[#27E5FF]';
  const activeTabBtn = isIsekai
    ? 'bg-amber-500 text-stone-950'
    : 'bg-sky-400 text-slate-950';

  const currentYear = Math.floor(state.character.ageMonths / 12);
  const currentMonth = TimeEngine.getDisplayMonth(state.character.ageMonths);
  const isPostGateHunter = !isIsekai && Boolean(state.world.firstGateOpened);

  const activeConflicts = pol.conflicts.filter((c) => c.status !== 'SETTLED');
  const activeWars = pol.wars.filter((w) => w.status !== 'CONCLUDED');
  const activeCrises = pol.globalCrises.filter(
    (c) => c.status !== 'RESOLVED' && c.status !== 'FAILED_RESPONSE'
  );
  const activeRecoveries = pol.recoveryProjects.filter((p) => p.status === 'ACTIVE');

  const availableDipActions = DIPLOMATIC_ACTIONS_UI.filter(
    (a) => !a.requiresPostGateOnly || isPostGateHunter
  );

  return (
    <div className="space-y-4 pb-6">
      <section className={`rounded-xl border p-4 md:p-5 ${cardSurface}`}>
        {/* Header & Era Summary */}
        <div className="flex flex-col gap-3 border-b border-white/10 pb-4 mb-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="text-[11px] text-stone-400 font-mono-num">
                ยุคสมัยโลก: <strong className="text-stone-100">{pol.currentHistoricalAgeThai}</strong> ·
                ปีที่ {currentYear} เดือนที่ {currentMonth}
              </div>
              <h2 className={`text-lg md:text-xl font-bold mt-0.5 ${accentText}`}>
                การเมืองโลก ภูมิรัฐศาสตร์ และประวัติศาสตร์ ({state.world.kingdomOrNationName})
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5 text-[11px] font-mono-num">
              <span className="px-2 py-1 rounded bg-black/40 border border-white/10 text-emerald-300">
                เศรษฐกิจ {state.world.economy}%
              </span>
              <span className="px-2 py-1 rounded bg-black/40 border border-white/10 text-sky-300">
                เสถียรภาพ {state.world.stability}%
              </span>
              <span className="px-2 py-1 rounded bg-black/40 border border-white/10 text-rose-300">
                ตึงเครียดสงคราม {state.world.warTension}%
              </span>
            </div>
          </div>

          {/* 6 Section 43 Sub-Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {SUB_TABS.map((t) => {
              const badgeCount =
                t.id === 'CONFLICTS'
                  ? activeConflicts.length + activeWars.length
                  : t.id === 'GLOBAL_CRISISES'
                  ? activeCrises.length
                  : t.id === 'DIPLOMACY'
                  ? visibleTreaties.filter((tr) => tr.status === 'ACTIVE').length
                  : 0;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSubTab(t.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    subTab === t.id
                      ? activeTabBtn
                      : 'bg-black/40 text-stone-300 border border-white/10 hover:bg-white/10'
                  }`}
                >
                  {t.label}
                  {badgeCount > 0 ? ` (${badgeCount})` : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* =======================================================
            TAB 1B: LIVING SOCIETY & CULTURE (Phase 11.3 Section 41)
           ======================================================= */}
        {subTab === 'LIVING_SOCIETY' && (
          <WorldAndSocietyPanel
            state={state}
            onDispatchSocietyCommand={onDispatchSocietyCommand}
          />
        )}

        {/* =======================================================
            TAB 1: WORLD OVERVIEW
           ======================================================= */}
        {subTab === 'WORLD_OVERVIEW' && (
          <div className="space-y-4">
            {/* Player Political Role & Authority Card */}
            <div className="p-3.5 rounded-xl bg-black/35 border border-white/15 space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-stone-400">สถานะทางการเมืองของคุณ: </span>
                  <strong className={`text-sm ${accentText}`}>{playerRole.roleLabelThai}</strong>
                </div>
                <div className="flex flex-wrap gap-1.5 text-[10px]">
                  <span
                    className={`px-2 py-0.5 rounded border ${
                      playerRole.canOpenNegotiation
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-white/5 text-stone-400 border-white/10'
                    }`}
                  >
                    {playerRole.canOpenNegotiation ? 'เปิดเจรจาได้' : 'ยังเปิดเจรจาไม่ได้'}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded border ${
                      playerRole.canSignTreaty
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-white/5 text-stone-400 border-white/10'
                    }`}
                  >
                    {playerRole.canSignTreaty ? 'ลงนามสนธิสัญญาได้' : 'ไม่มีอำนาจลงนามแทนรัฐ'}
                  </span>
                </div>
              </div>
              <p className="text-stone-300">{playerRole.explanationThai}</p>

              {/* Strategic Direction Selector (ONLY when player holds Political Leader authority) */}
              {playerRole.canSetStrategicDirection &&
                playerRole.authorityEntityId &&
                pol.entities[playerRole.authorityEntityId] && (
                  <div className="pt-2 border-t border-white/10 space-y-1.5">
                    <div className="text-[11px] font-bold text-amber-300">
                      กำหนดทิศทางยุทธศาสตร์ของ {pol.entities[playerRole.authorityEntityId]!.nameTh}:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(Object.keys(DIRECTION_LABELS_TH) as PoliticalStrategicDirection[]).map(
                        (dir) => {
                          const isCurrent =
                            pol.entities[playerRole.authorityEntityId!]!.strategicDirection === dir;
                          return (
                            <button
                              key={dir}
                              type="button"
                              onClick={() =>
                                onSetPoliticalDirection?.(playerRole.authorityEntityId!, dir)
                              }
                              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-all ${
                                isCurrent
                                  ? activeTabBtn
                                  : 'bg-black/40 border border-white/15 text-stone-300 hover:bg-white/10'
                              }`}
                            >
                              {DIRECTION_LABELS_TH[dir]}
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>
                )}
            </div>

            {/* Active Political Entities */}
            <div>
              <h3 className={`text-sm font-bold mb-2 ${accentText}`}>
                รัฐอธิปไตย รัฐบาลภูมิภาค และองค์กรสำคัญ ({activeEntities.length} หน่วย)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activeEntities.map((ent) => {
                  const gov = GOVERNMENT_RULES[ent.governmentType];
                  const treasury = Phase96PoliticsEngine.getEntityTreasuryBalance(state, ent.id);
                  const pop = Phase96PoliticsEngine.getEntityControlledPopulation(state, ent.id);
                  return (
                    <div
                      key={ent.id}
                      className="p-3.5 rounded-xl bg-black/30 border border-white/10 text-xs space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[10px] text-stone-400">
                            {gov.labelThai} · {DIRECTION_LABELS_TH[ent.strategicDirection]}
                          </div>
                          <div className={`font-bold text-sm ${accentText}`}>{ent.nameTh}</div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-white/10 text-stone-200 font-mono-num text-[10px]">
                          เสถียรภาพ {ent.institutionalStability}%
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5 bg-black/25 p-2 rounded-lg text-[11px]">
                        <div>
                          <span className="text-stone-400">ผู้นำปัจจุบัน: </span>
                          <strong className="text-stone-100">{ent.leaderNpcName}</strong>
                        </div>
                        <div>
                          <span className="text-stone-400">คลังสำรอง: </span>
                          <strong className="font-mono-num text-amber-300">
                            {treasury.toLocaleString()}
                          </strong>
                        </div>
                        <div>
                          <span className="text-stone-400">ประชากรในปกครอง: </span>
                          <strong className="font-mono-num text-stone-200">
                            {pop > 0 ? pop.toLocaleString() : 'สถาบันข้ามเขต'}
                          </strong>
                        </div>
                        <div>
                          <span className="text-stone-400">ความพร้อมป้องกัน: </span>
                          <strong className="font-mono-num text-sky-300">
                            {ent.militaryReadiness}%
                          </strong>
                        </div>
                      </div>

                      {ent.politicalGoals.length > 0 && (
                        <div className="text-[11px] text-stone-300">
                          <span className="text-stone-400">เป้าหมายหลัก: </span>
                          {ent.politicalGoals[0]!.titleThai} (
                          <span className="font-mono-num text-emerald-300">
                            {ent.politicalGoals[0]!.progressPct}%
                          </span>
                          )
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Verified World News (Knowledge-Scoped) */}
            <div>
              <h3 className={`text-sm font-bold mb-2 ${accentText}`}>
                ข่าวสารและรายงานโลกที่ยืนยันแล้ว ({visibleNews.length})
              </h3>
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {visibleNews.slice(0, 12).map((n) => (
                  <div
                    key={n.newsId}
                    className="p-3 rounded-lg bg-black/30 border border-white/10 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] text-stone-400">
                      <span className="font-mono-num">เดือนที่ {n.worldMonth}</span>
                      <span className="px-1.5 py-0.5 rounded bg-white/10 text-stone-200">
                        {n.infoType === 'OFFICIAL_ANNOUNCEMENT'
                          ? 'ประกาศทางการ'
                          : n.infoType === 'PERSONAL_REPORT'
                          ? 'รายงานลับเฉพาะตำแหน่ง'
                          : n.infoType === 'HISTORICAL_RECORD'
                          ? 'บันทึกประวัติศาสตร์'
                          : 'ข่าวยืนยันแล้ว'}
                      </span>
                    </div>
                    <div className="font-bold text-stone-100">{n.headlineThai}</div>
                    <p className="text-stone-300 text-[11px]">{n.detailThai}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =======================================================
            TAB 2: REGIONS & TERRITORIAL CONTROL
           ======================================================= */}
        {subTab === 'REGIONS' && (
          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-black/30 border border-white/10 text-xs text-stone-300">
              แสดงกรรมสิทธิ์ตามกฎหมาย (Legal Owner) แยกจากผู้ควบคุมจริง (Actual Control) ข้อเรียกร้องดินแดน เส้นทางเชื่อมต่อ และระดับความเสียหาย/การฟื้นฟูของทุกภูมิภาค
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(state.world.regions || []).map((reg) => {
                const terr = pol.regions[reg.id];
                const legalEnt = terr ? pol.entities[terr.legalOwnerEntityId] : undefined;
                const actualEnt = terr ? pol.entities[terr.actualControlEntityId] : undefined;
                const isOccupied =
                  terr && terr.legalOwnerEntityId !== terr.actualControlEntityId;
                return (
                  <div
                    key={reg.id}
                    className="p-3.5 rounded-xl bg-black/30 border border-white/15 text-xs space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className={`font-bold text-sm ${accentText}`}>{reg.name}</div>
                        <div className="text-[11px] text-stone-400">{reg.description}</div>
                      </div>
                      {isOccupied && (
                        <span className="px-2 py-0.5 rounded bg-rose-500/25 border border-rose-500/40 text-rose-200 text-[10px] font-bold shrink-0">
                          ควบคุมชั่วคราว
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 p-2 rounded-lg bg-black/30 text-[11px]">
                      <div>
                        <span className="text-stone-400">เจ้าของตามกฎหมาย: </span>
                        <strong className="text-stone-100">{legalEnt?.nameTh || '-'}</strong>
                      </div>
                      <div>
                        <span className="text-stone-400">ผู้ควบคุมจริง: </span>
                        <strong className="text-amber-300">{actualEnt?.nameTh || '-'}</strong>
                      </div>
                      <div>
                        <span className="text-stone-400">ประชากร: </span>
                        <strong className="font-mono-num text-stone-100">
                          {reg.population.toLocaleString()}
                        </strong>
                      </div>
                      <div>
                        <span className="text-stone-400">เศรษฐกิจภูมิภาค: </span>
                        <strong className="font-mono-num text-emerald-300">{reg.economy}%</strong>
                      </div>
                      {terr && (
                        <>
                          <div>
                            <span className="text-stone-400">ความมั่นคง/โครงสร้าง: </span>
                            <strong className="font-mono-num text-sky-300">
                              {terr.security}% / {terr.infrastructure}%
                            </strong>
                          </div>
                          <div>
                            <span className="text-stone-400">ความเสียหาย/ฟื้นฟู: </span>
                            <strong
                              className={`font-mono-num ${
                                terr.warDamage > 0 ? 'text-rose-300' : 'text-emerald-300'
                              }`}
                            >
                              {terr.warDamage}% / {terr.recoveryProgressPct}%
                            </strong>
                          </div>
                        </>
                      )}
                    </div>

                    {terr && terr.claimedByEntityIds.length > 0 && (
                      <div className="text-[11px] text-amber-200/90">
                        ข้อเรียกร้องสิทธิ:{' '}
                        {terr.claimedByEntityIds
                          .map((id) => pol.entities[id]?.nameTh || id)
                          .join(', ')}
                      </div>
                    )}

                    {terr && terr.neighborRegionIds.length > 0 && (
                      <div className="text-[11px] text-stone-400">
                        เชื่อมต่อภูมิภาค:{' '}
                        {terr.neighborRegionIds
                          .map(
                            (nid) =>
                              state.world.regions?.find((r) => r.id === nid)?.name || nid
                          )
                          .join(' · ')}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* =======================================================
            TAB 3: DIPLOMACY & TREATIES
           ======================================================= */}
        {subTab === 'DIPLOMACY' && (
          <div className="space-y-4">
            {/* Diplomatic Action Console */}
            <div className="p-3.5 rounded-xl bg-black/35 border border-white/15 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className={`font-bold text-sm ${accentText}`}>
                  ดำเนินการทางการทูต (ในนาม {pol.entities[primaryEntityId]?.nameTh || 'รัฐบาลหลัก'})
                </h3>
                <span className="text-[11px] text-stone-400">
                  บทบาทคุณ: <strong className="text-stone-200">{playerRole.roleLabelThai}</strong>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                <label className="space-y-1 block">
                  <span className="text-[11px] text-stone-400">เลือกคู่เจรจาทางการเมือง</span>
                  <select
                    value={effectiveTargetId}
                    onChange={(e) => setSelectedTargetId(e.target.value)}
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-xs text-stone-100"
                  >
                    {selectableTargets.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.nameTh} (ผู้นำ: {t.leaderNpcName})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 block">
                  <span className="text-[11px] text-stone-400">เลือกการดำเนินการทางการทูต</span>
                  <select
                    value={selectedAction}
                    onChange={(e) => setSelectedAction(e.target.value as DiplomaticActionType)}
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-3 py-2 text-xs text-stone-100"
                  >
                    {availableDipActions.map((a) => (
                      <option key={a.actionType} value={a.actionType}>
                        {a.labelThai}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-stone-400">
                  {playerRole.canSignTreaty
                    ? 'คุณมีอำนาจยื่นข้อเสนอและลงนามสนธิสัญญาในนามรัฐได้'
                    : playerRole.canOpenNegotiation
                    ? 'คุณสามารถเปิดการเจรจาและไกล่เกลี่ยได้ (การลงนามสนธิสัญญาต้องเป็นนักการทูตหรือผู้บริหารระดับสูง)'
                    : 'พลเรือนทั่วไปสามารถประสานความช่วยเหลือด้านมนุษยธรรมได้ (ต้องมีอายุ 18 ปีขึ้นไป)'}
                </span>
                <button
                  type="button"
                  disabled={!effectiveTargetId || !onExecuteDiplomaticAction}
                  onClick={() =>
                    onExecuteDiplomaticAction?.({
                      actionType: selectedAction,
                      fromEntityId: primaryEntityId,
                      targetEntityId: effectiveTargetId
                    })
                  }
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all disabled:opacity-40 ${activeTabBtn}`}
                >
                  ส่งข้อเสนอทางการทูต
                </button>
              </div>
            </div>

            {/* Active & Negotiating Treaties */}
            <div>
              <h3 className={`text-sm font-bold mb-2 ${accentText}`}>
                สนธิสัญญาและข้อตกลงระหว่างรัฐ ({visibleTreaties.length})
              </h3>
              {visibleTreaties.length === 0 ? (
                <div className="p-4 rounded-lg bg-black/25 border border-white/10 text-xs text-stone-400 text-center">
                  ยังไม่มีสนธิสัญญาที่เปิดเผยต่อสถานะของคุณ
                </div>
              ) : (
                <div className="space-y-2">
                  {visibleTreaties.map((tr) => (
                    <div
                      key={tr.treatyId}
                      className="p-3 rounded-xl bg-black/30 border border-white/10 text-xs space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-[10px] text-stone-400">
                            {TREATY_TYPE_LABELS_TH[tr.treatyType]} · หมดอายุเดือนที่{' '}
                            {tr.expirationWorldMonth}
                          </span>
                          <div className="font-bold text-stone-100">{tr.titleThai}</div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              tr.status === 'ACTIVE'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                : tr.status === 'NEGOTIATING' || tr.status === 'COUNTEROFFER'
                                ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40'
                                : 'bg-white/10 text-stone-400 border border-white/10'
                            }`}
                          >
                            {tr.status}
                          </span>
                          {tr.status === 'ACTIVE' &&
                            playerRole.canSignTreaty &&
                            tr.participantEntityIds.includes(primaryEntityId) && (
                              <button
                                type="button"
                                onClick={() =>
                                  onExecuteDiplomaticAction?.({
                                    actionType: 'TERMINATE_TREATY',
                                    fromEntityId: primaryEntityId,
                                    targetEntityId:
                                      tr.participantEntityIds.find((id) => id !== primaryEntityId) ||
                                      effectiveTargetId,
                                    treatyId: tr.treatyId
                                  })
                                }
                                className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-bold hover:bg-rose-500/30"
                              >
                                ยุติสัญญา
                              </button>
                            )}
                        </div>
                      </div>
                      <p className="text-stone-300 text-[11px]">{tr.agreedTermsThai}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Diplomatic Relations Table */}
            <div>
              <h3 className={`text-sm font-bold mb-2 ${accentText}`}>
                ความสัมพันธ์ทางการทูตของ {pol.entities[primaryEntityId]?.nameTh}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {pol.relations
                  .filter(
                    (r) =>
                      r.fromEntityId === primaryEntityId &&
                      pol.entities[r.toEntityId]?.status !== 'INACTIVE_PRE_GATE'
                  )
                  .map((edge) => {
                    const target = pol.entities[edge.toEntityId];
                    if (!target) return null;
                    return (
                      <div
                        key={`${edge.fromEntityId}_${edge.toEntityId}`}
                        className="p-3 rounded-lg bg-black/30 border border-white/10 text-xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <strong className="text-stone-100">{target.nameTh}</strong>
                          <div className="flex flex-wrap gap-1">
                            {edge.statusTags.map((tag) => (
                              <span
                                key={tag}
                                className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] text-amber-200"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="grid grid-cols-4 gap-1 font-mono-num text-[11px]">
                          <div>
                            <span className="text-stone-400">เชื่อใจ </span>
                            <strong
                              className={edge.trust >= 0 ? 'text-emerald-300' : 'text-rose-300'}
                            >
                              {edge.trust}
                            </strong>
                          </div>
                          <div>
                            <span className="text-stone-400">ร่วมมือ </span>
                            <strong className="text-sky-300">{edge.cooperation}</strong>
                          </div>
                          <div>
                            <span className="text-stone-400">ตึงเครียด </span>
                            <strong
                              className={edge.tension >= 55 ? 'text-rose-300' : 'text-amber-300'}
                            >
                              {edge.tension}
                            </strong>
                          </div>
                          <div>
                            <span className="text-stone-400">คุกคาม </span>
                            <strong className="text-stone-200">{edge.threatPerception}</strong>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        )}

        {/* =======================================================
            TAB 4: CONFLICTS, WARS & POST-CONFLICT RECOVERY
           ======================================================= */}
        {subTab === 'CONFLICTS' && (
          <div className="space-y-4">
            {/* Active & Concluded Wars */}
            <div>
              <h3 className={`text-sm font-bold mb-2 ${accentText}`}>
                สงครามและปฏิบัติการระดับภูมิภาค ({pol.wars.length})
              </h3>
              {pol.wars.length === 0 ? (
                <div className="p-4 rounded-lg bg-black/25 border border-white/10 text-xs text-stone-400 text-center">
                  โลกอยู่ในภาวะปลอดสงครามเต็มรูปแบบในขณะนี้
                </div>
              ) : (
                <div className="space-y-2.5">
                  {pol.wars.map((war) => {
                    const sideA = war.sideAEntityIds[0]!;
                    const sideB = war.sideBEntityIds[0]!;
                    const canNegotiatePeace =
                      war.status !== 'CONCLUDED' && playerRole.canSignTreaty;
                    return (
                      <div
                        key={war.warId}
                        className="p-3.5 rounded-xl bg-black/35 border border-rose-500/35 text-xs space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="font-bold text-rose-200">{war.titleThai}</div>
                          <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-200 text-[10px] font-bold">
                            {war.status}
                          </span>
                        </div>
                        <p className="text-stone-300 text-[11px]">
                          เป้าหมายข้อพิพาท: {war.declaredObjectivesThai.join(', ')}
                        </p>
                        <div className="grid grid-cols-2 gap-2 p-2 rounded bg-black/30 font-mono-num text-[11px]">
                          <div>
                            {pol.entities[sideA]?.nameTh}: เหนื่อยล้า{' '}
                            <strong className="text-amber-300">
                              {war.warExhaustionByEntity[sideA] || 0}%
                            </strong>{' '}
                            · งบที่ใช้{' '}
                            {(war.resourceCommitmentsByEntity[sideA] || 0).toLocaleString()}
                          </div>
                          <div>
                            {pol.entities[sideB]?.nameTh}: เหนื่อยล้า{' '}
                            <strong className="text-amber-300">
                              {war.warExhaustionByEntity[sideB] || 0}%
                            </strong>{' '}
                            · งบที่ใช้{' '}
                            {(war.resourceCommitmentsByEntity[sideB] || 0).toLocaleString()}
                          </div>
                        </div>
                        {canNegotiatePeace && (
                          <button
                            type="button"
                            onClick={() =>
                              onExecuteDiplomaticAction?.({
                                actionType: 'NEGOTIATE_PEACE_TREATY',
                                fromEntityId: sideA,
                                targetEntityId: sideB,
                                conflictId: war.originatingConflictId
                              })
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold ${activeTabBtn}`}
                          >
                            เปิดเจรจาสนธิสัญญาสันติภาพ
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Conflicts / Disputes with Real Origins */}
            <div>
              <h3 className={`text-sm font-bold mb-2 ${accentText}`}>
                ข้อพิพาททางการเมืองและเขตแดน ({pol.conflicts.length})
              </h3>
              {pol.conflicts.length === 0 ? (
                <div className="p-4 rounded-lg bg-black/25 border border-white/10 text-xs text-stone-400 text-center">
                  ยังไม่มีข้อพิพาททางการเมืองที่เปิดอยู่
                </div>
              ) : (
                <div className="space-y-2">
                  {pol.conflicts.map((conf) => (
                    <div
                      key={conf.conflictId}
                      className="p-3 rounded-xl bg-black/30 border border-white/10 text-xs space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong className="text-stone-100">{conf.titleThai}</strong>
                        <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-bold text-amber-200">
                          {conf.status}
                        </span>
                      </div>
                      <p className="text-stone-300 text-[11px]">
                        ต้นตอความขัดแย้ง: {conf.originReasonThai}
                      </p>
                      <div className="text-[11px] text-stone-400">
                        ประเด็นพิพาท: {conf.disputedIssues.join(' · ')}
                        {conf.resolutionTypeThai ? ` • ผลลัพธ์: ${conf.resolutionTypeThai}` : ''}
                      </div>
                      {conf.status !== 'SETTLED' && playerRole.canOpenNegotiation && (
                        <button
                          type="button"
                          onClick={() =>
                            onExecuteDiplomaticAction?.({
                              actionType: 'NEGOTIATE_DISPUTE_SETTLEMENT',
                              fromEntityId: conf.participantEntityIds[0],
                              targetEntityId: conf.participantEntityIds[1],
                              conflictId: conf.conflictId
                            })
                          }
                          className="px-3 py-1 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-bold hover:bg-emerald-500/30"
                        >
                          เจรจายุติข้อพิพาท
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Post-Conflict Recovery Projects */}
            <div>
              <h3 className={`text-sm font-bold mb-2 ${accentText}`}>
                โครงการฟื้นฟูหลังความขัดแย้ง ({activeRecoveries.length} กำลังดำเนินการ)
              </h3>
              {pol.recoveryProjects.length === 0 ? (
                <div className="p-3 rounded-lg bg-black/25 border border-white/10 text-xs text-stone-400 text-center">
                  ยังไม่มีโครงการฟื้นฟูหลังสงครามที่เปิดอยู่
                </div>
              ) : (
                <div className="space-y-2">
                  {pol.recoveryProjects.map((proj) => (
                    <div
                      key={proj.projectId}
                      className="p-3 rounded-xl bg-black/30 border border-white/10 text-xs space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong className="text-stone-100">{proj.titleThai}</strong>
                        <span className="font-mono-num text-emerald-300 font-bold">
                          {proj.progressPct}% ({proj.status})
                        </span>
                      </div>
                      <div className="h-2 w-full bg-black/50 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-400"
                          style={{ width: `${proj.progressPct}%` }}
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-400">
                        <span>
                          งบที่ใช้แล้ว {proj.budgetSpent.toLocaleString()} /{' '}
                          {proj.budgetTotal.toLocaleString()}
                        </span>
                        {proj.status === 'ACTIVE' && onSupportRecoveryProject && (
                          <button
                            type="button"
                            onClick={() => onSupportRecoveryProject(proj.projectId, supportAmount)}
                            className={`px-3 py-1 rounded text-[11px] font-bold ${activeTabBtn}`}
                          >
                            สมทบทุนฟื้นฟู {supportAmount.toLocaleString()}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* =======================================================
            TAB 5: GLOBAL CRISES & INTERNATIONAL GATE POLICIES
           ======================================================= */}
        {subTab === 'GLOBAL_CRISISES' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-black/30 border border-white/10 text-xs">
              <span className="text-stone-300">
                จำนวนเงินสนับสนุนต่อครั้ง (ใช้สำหรับร่วมรับมือวิกฤตหรือฟื้นฟูภูมิภาค):
              </span>
              <div className="flex items-center gap-1.5">
                {[100, 200, 500].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setSupportAmount(amt)}
                    className={`px-2.5 py-1 rounded text-[11px] font-mono-num font-bold ${
                      supportAmount === amt
                        ? activeTabBtn
                        : 'bg-black/40 border border-white/15 text-stone-300'
                    }`}
                  >
                    {amt}
                  </button>
                ))}
              </div>
            </div>

            {pol.globalCrises.length === 0 ? (
              <div className="p-6 rounded-xl bg-black/25 border border-white/10 text-xs text-stone-400 text-center">
                ยังไม่มีวิกฤตการณ์ระดับโลกที่ปะทุขึ้นในขณะนี้
              </div>
            ) : (
              <div className="space-y-3">
                {pol.globalCrises.map((cr) => {
                  const isActive = cr.status !== 'RESOLVED' && cr.status !== 'FAILED_RESPONSE';
                  return (
                    <div
                      key={cr.crisisId}
                      className="p-3.5 rounded-xl bg-black/35 border border-white/15 text-xs space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong className={`text-sm ${isActive ? 'text-rose-200' : 'text-emerald-300'}`}>
                          {cr.titleThai}
                        </strong>
                        <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-bold font-mono-num">
                          {cr.status} · ความรุนแรง {cr.currentSeverity}%
                        </span>
                      </div>
                      <p className="text-stone-300 text-[11px]">{cr.summaryThai}</p>
                      <div className="h-2 w-full bg-black/50 rounded-full overflow-hidden">
                        <div
                          className={isActive ? 'h-full bg-rose-500' : 'h-full bg-emerald-500'}
                          style={{ width: `${cr.currentSeverity}%` }}
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-400">
                        <span>
                          ทรัพยากรที่ระดมได้: {cr.resourceCommitted.toLocaleString()} /{' '}
                          {cr.resourceRequired.toLocaleString()} · ฝ่ายเข้าร่วม:{' '}
                          {cr.respondingEntityIds.length} ฝ่าย
                        </span>
                        {isActive && onContributeGlobalCrisis && (
                          <button
                            type="button"
                            onClick={() => onContributeGlobalCrisis(cr.crisisId, supportAmount)}
                            className={`px-3 py-1 rounded text-[11px] font-bold ${activeTabBtn}`}
                          >
                            สนับสนุนทรัพยากร ({supportAmount.toLocaleString()})
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Hunter Post-Gate International Gate Governance Policies */}
            {isPostGateHunter && (
              <div className="p-3.5 rounded-xl bg-black/30 border border-sky-500/30 text-xs space-y-2">
                <h3 className={`font-bold text-sm ${accentText}`}>
                  นโยบายและอนุสัญญาจัดการเกตระหว่างประเทศ ({pol.internationalGatePolicies.length})
                </h3>
                {pol.internationalGatePolicies.length === 0 ? (
                  <p className="text-stone-400 text-[11px]">
                    ยังไม่มีอนุสัญญาจัดการเกตระหว่างประเทศที่มีผลบังคับใช้ (สามารถเจรจาผ่านแท็บการทูตหรือรอการดำเนินการของสภาเกตนานาชาติ)
                  </p>
                ) : (
                  <ul className="list-disc list-inside space-y-1 text-sky-200">
                    {pol.internationalGatePolicies.map((p, idx) => (
                      <li key={idx}>{p}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}

        {/* =======================================================
            TAB 6: WORLD HISTORY, SUCCESSION & MIGRATIONS
           ======================================================= */}
        {subTab === 'WORLD_HISTORY' && (
          <div className="space-y-4">
            {/* Historical Records with Butterfly Attribution */}
            <div>
              <h3 className={`text-sm font-bold mb-2 ${accentText}`}>
                พงศาวดารและบันทึกประวัติศาสตร์การเมืองโลก ({visibleHistory.length})
              </h3>
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {visibleHistory.map((rec) => {
                  const badge = CONTRIBUTION_BADGE[rec.playerContribution];
                  return (
                    <div
                      key={rec.recordId}
                      className="p-3 rounded-xl bg-black/30 border border-white/10 text-xs space-y-1"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono-num text-[10px] text-stone-400">
                          เดือนที่ {rec.worldMonth} (อายุ {rec.ageYears} ปี) · {rec.eventType}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded border text-[10px] font-bold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <div className={`font-bold ${accentText}`}>{rec.titleThai}</div>
                      <p className="text-stone-200 text-[11px]">{rec.summaryThai}</p>
                      <div className="text-[10px] text-stone-400">
                        ก่อนหน้า: {rec.beforeStateThai} → ผลลัพธ์: {rec.afterStateThai}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Population Migrations */}
            <div>
              <h3 className={`text-sm font-bold mb-2 ${accentText}`}>
                การเคลื่อนย้ายและอพยพประชากร ({pol.migrations.length})
              </h3>
              {pol.migrations.length === 0 ? (
                <div className="p-3 rounded-lg bg-black/25 border border-white/10 text-xs text-stone-400 text-center">
                  ยังไม่มีการเคลื่อนย้ายประชากรขนาดใหญ่ในประวัติศาสตร์รอบนี้
                </div>
              ) : (
                <div className="space-y-2">
                  {pol.migrations.slice(0, 10).map((m) => (
                    <div
                      key={m.migrationId}
                      className="p-2.5 rounded-lg bg-black/30 border border-white/10 text-xs flex flex-wrap items-center justify-between gap-2"
                    >
                      <div>
                        <strong className="text-stone-100">
                          {m.populationCount.toLocaleString()} คน
                        </strong>{' '}
                        <span className="text-stone-400">
                          ({m.originRegionId} → {m.destinationRegionId})
                        </span>
                        <div className="text-[11px] text-stone-300">{m.reasonThai}</div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-mono-num">
                        {m.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
