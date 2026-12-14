import React, { useMemo, useState } from 'react';
import {
  DelegationTaskType,
  GameState,
  OrganizationBudgetAllocation,
  OrganizationGovernanceModel,
  OrganizationInstance,
  OrganizationPolicyId,
  OrganizationType,
  RankTier,
} from '../types/game';
import {
  DEFAULT_BUDGET_ALLOCATION,
  DELEGATION_TASK_CATALOG,
  GOVERNANCE_LABELS_TH,
  LIFECYCLE_LABELS_TH,
  ORGANIZATION_POLICY_CATALOG,
  ORGANIZATION_TYPE_CATALOG,
  PERMISSION_LABELS_TH,
  getOrganizationTypesForWorld,
  getPoliciesForOrganization,
  getProjectTemplatesForOrganization,
} from '../data/organization/phase93Catalog';
import { Phase93OrganizationEngine } from '../engine/Phase93OrganizationEngine';

export interface OrganizationManagementCallbacks {
  onApplyOrganization?: (orgId: string) => void;
  onLeaveOrganization?: (orgId: string) => void;
  onStartFounding?: (params: {
    orgType: OrganizationType;
    proposedName: string;
    governanceModel?: OrganizationGovernanceModel;
    regionId?: string;
  }) => void;
  onAdvanceFounding?: (threadId: string, cofounderNpcIds?: string[]) => void;
  onRecruitNpc?: (
    orgId: string,
    npcId: string,
    positionId?: string,
    offeredSalary?: number
  ) => void;
  onPromoteMember?: (orgId: string, targetActorId: string, targetPositionId: string) => void;
  onSetBudget?: (orgId: string, allocation: OrganizationBudgetAllocation) => void;
  onWithdrawDividend?: (orgId: string, amount: number) => void;
  onEnactPolicy?: (orgId: string, policyId: OrganizationPolicyId) => void;
  onAssignDelegation?: (
    orgId: string,
    assigneeNpcId: string,
    taskType: DelegationTaskType,
    allowedBudget?: number
  ) => void;
  onProposeProject?: (orgId: string, templateId: string, assignedNpcIds?: string[]) => void;
  onDispatchMission?: (
    orgId: string,
    params: {
      missionTitle: string;
      rank: RankTier;
      teamActorIds: string[];
      missionBudget?: number;
      gateId?: string;
    }
  ) => void;
  onEnrollDisciple?: (orgId: string, npcId: string, curriculumFocus?: string) => void;
  onDissolveOrg?: (orgId: string) => void;
}

interface OrganizationManagementPanelProps extends OrganizationManagementCallbacks {
  state: GameState;
}

type ExecutiveSubTab =
  | 'OVERVIEW'
  | 'MEMBERS'
  | 'POSITIONS'
  | 'FINANCE'
  | 'MISSIONS'
  | 'PROJECTS'
  | 'POLICIES'
  | 'RELATIONS'
  | 'HISTORY';

const EXEC_TABS: { id: ExecutiveSubTab; label: string }[] = [
  { id: 'OVERVIEW', label: 'ภาพรวม & รายงาน' },
  { id: 'MEMBERS', label: 'สมาชิก & รับคน' },
  { id: 'POSITIONS', label: 'ตำแหน่ง & มอบหมาย' },
  { id: 'FINANCE', label: 'การเงิน & งบ' },
  { id: 'MISSIONS', label: 'ภารกิจ/ปฏิบัติการ' },
  { id: 'PROJECTS', label: 'โครงการระยะยาว' },
  { id: 'POLICIES', label: 'นโยบายองค์กร' },
  { id: 'RELATIONS', label: 'ความสัมพันธ์ & เมือง' },
  { id: 'HISTORY', label: 'ประวัติศาสตร์' },
];

const FOUNDING_STAGE_LABELS: Record<string, string> = {
  PLANNING: 'ขั้น 1/5: วางแผนโครงสร้าง',
  COFOUNDERS: 'ขั้น 2/5: รวบรวมผู้ร่วมก่อตั้ง',
  CAPITAL: 'ขั้น 3/5: วางเงินทุนตั้งต้น',
  PREMISES: 'ขั้น 4/5: จัดหาสถานที่ทำการ',
  APPROVAL: 'ขั้น 5/5: รับรองใบอนุญาต',
  ESTABLISHED: 'ก่อตั้งสำเร็จแล้ว',
  CANCELLED: 'ยกเลิกแล้ว',
};

const MISSION_RANKS: RankTier[] = ['E', 'D', 'C', 'B', 'A', 'S'];

export const OrganizationManagementPanel: React.FC<OrganizationManagementPanelProps> = ({
  state,
  onApplyOrganization,
  onLeaveOrganization,
  onStartFounding,
  onAdvanceFounding,
  onRecruitNpc,
  onPromoteMember,
  onSetBudget,
  onWithdrawDividend,
  onEnactPolicy,
  onAssignDelegation,
  onProposeProject,
  onDispatchMission,
  onEnrollDisciple,
  onDissolveOrg,
}) => {
  const isIsekai = state.character.world === 'isekai';
  const ageYears = Math.floor(state.character.ageMonths / 12);
  const personalCash = state.personalFinances ? state.personalFinances.cash : state.character.stats.money;

  const visibleOrgs = useMemo(() => Phase93OrganizationEngine.getVisibleOrganizations(state), [state]);
  const playerMemberships = useMemo(
    () => Phase93OrganizationEngine.getPlayerActiveMemberships(state),
    [state]
  );

  const [viewMode, setViewMode] = useState<'MY_ORG' | 'EXPLORE_AND_FOUND'>(() =>
    playerMemberships.length > 0 ? 'MY_ORG' : 'EXPLORE_AND_FOUND'
  );
  const [selectedOrgId, setSelectedOrgId] = useState<string>(
    () => state.playerPrimaryOrganizationId || playerMemberships[0]?.organizationId || ''
  );
  const [execTab, setExecTab] = useState<ExecutiveSubTab>('OVERVIEW');
  const [confirmDissolveOrgId, setConfirmDissolveOrgId] = useState<string | null>(null);

  // Founding form states
  const foundableTypes = useMemo(
    () =>
      getOrganizationTypesForWorld(state.character.world, Boolean(state.world.firstGateOpened)).filter(
        (t) => t.playerCanFound
      ),
    [state.character.world, state.world.firstGateOpened]
  );
  const [foundOrgType, setFoundOrgType] = useState<OrganizationType>(
    () => foundableTypes[0]?.orgType || (isIsekai ? 'adventurer_guild' : 'general_corporation')
  );
  const [foundOrgName, setFoundOrgName] = useState<string>('');
  const [foundGovernance, setFoundGovernance] =
    useState<OrganizationGovernanceModel>('FOUNDER_LED');
  const [selectedCofounders, setSelectedCofounders] = useState<string[]>([]);

  // Executive interactive form states
  const [recruitNpcId, setRecruitNpcId] = useState<string>('');
  const [recruitPosId, setRecruitPosId] = useState<string>('');
  const [recruitSalary, setRecruitSalary] = useState<number>(300);

  const [delegateNpcId, setDelegateNpcId] = useState<string>('');
  const [delegateTaskType, setDelegateTaskType] = useState<DelegationTaskType>('RECRUITMENT_DRIVE');

  const [budgetDraft, setBudgetDraft] = useState<OrganizationBudgetAllocation>({
    ...DEFAULT_BUDGET_ALLOCATION,
  });
  const [dividendAmount, setDividendAmount] = useState<number>(300);

  const [missionTitle, setMissionTitle] = useState<string>(
    isIsekai ? 'ปฏิบัติการกวาดล้างอสูรแนวชายแดน' : 'ปฏิบัติการปิดเกตแรงก์ประจำเดือน'
  );
  const [missionRank, setMissionRank] = useState<RankTier>('D');
  const [missionTeamIds, setMissionTeamIds] = useState<string[]>(['player']);

  const [selectedDiscipleNpcId, setSelectedDiscipleNpcId] = useState<string>('');

  const cardSurface = isIsekai
    ? 'bg-[#1F153C]/95 border-[#7549F8]/40 text-stone-100 shadow-lg shadow-[#7549F8]/10'
    : 'bg-[#101D43]/95 border-[#27E5FF]/40 text-slate-100 shadow-lg shadow-[#060C1F]/60';
  const accentText = isIsekai ? 'text-[#FFC857]' : 'text-[#27E5FF]';
  const primaryBtn = isIsekai
    ? 'bg-[#7549F8] hover:bg-[#6439E8] text-white border-[#9B7BFF]/40'
    : 'bg-[#27E5FF] hover:bg-[#19CBE6] text-[#07112B] border-[#27E5FF]';

  // Resolve currently viewed player org
  const activeMembership =
    playerMemberships.find((m) => m.organizationId === selectedOrgId) || playerMemberships[0];
  const activeOrg: OrganizationInstance | undefined = activeMembership
    ? state.organizations?.[activeMembership.organizationId]
    : undefined;

  const isExecutiveView = Boolean(
    activeMembership && (activeMembership.isLeader || activeMembership.isExecutive)
  );

  const activeMembers = useMemo(
    () =>
      activeOrg ? Phase93OrganizationEngine.getActiveMembers(state, activeOrg.organizationId) : [],
    [state, activeOrg]
  );

  const availableNpcCandidates = useMemo(() => {
    if (!activeOrg) return [];
    const memberIds = new Set(activeMembers.map((m) => m.actorId));
    return state.npcs
      .filter((n) => n.alive && n.ageMonths >= 192 && !memberIds.has(n.id))
      .sort((a, b) => b.affection + b.stats.power - (a.affection + a.stats.power))
      .slice(0, 16);
  }, [state.npcs, activeOrg, activeMembers]);

  const cofounderCandidates = useMemo(
    () =>
      state.npcs
        .filter((n) => n.alive && n.ageMonths >= 216 && n.affection >= 15)
        .sort((a, b) => b.affection + b.trust - (a.affection + a.trust))
        .slice(0, 12),
    [state.npcs]
  );

  const activeThreads = (state.organizationFoundingThreads || []).filter(
    (t) => t.stage !== 'ESTABLISHED' && t.stage !== 'CANCELLED'
  );

  const orgMonthlyReports = useMemo(
    () =>
      activeOrg
        ? (state.organizationMonthlyReports || []).filter(
            (r) => r.organizationId === activeOrg.organizationId
          )
        : [],
    [state.organizationMonthlyReports, activeOrg]
  );

  const orgTransactions = useMemo(
    () =>
      activeOrg
        ? (state.organizationTransactions || []).filter(
            (t) => t.organizationId === activeOrg.organizationId
          )
        : [],
    [state.organizationTransactions, activeOrg]
  );

  const budgetSum =
    budgetDraft.trainingPct +
    budgetDraft.recruitmentPct +
    budgetDraft.researchPct +
    budgetDraft.medicalPct +
    budgetDraft.equipmentSafetyPct +
    budgetDraft.administrationPct +
    budgetDraft.expansionPct +
    budgetDraft.emergencyReservePct;

  const syncBudgetDraftFromOrg = (org: OrganizationInstance) => {
    setBudgetDraft({ ...org.budgetAllocation });
  };

  const canDo = (perm: Parameters<typeof Phase93OrganizationEngine.hasAuthority>[3]): boolean => {
    if (!activeOrg) return false;
    return Phase93OrganizationEngine.hasAuthority(state, activeOrg.organizationId, 'player', perm)
      .allowed;
  };

  const formatMoney = (n: number) => `${Math.round(n).toLocaleString()} เหรียญ`;

  return (
    <div className="space-y-4 pb-6">
      {/* Top Organization Header & Mode Switcher */}
      <section className={`rounded-xl border p-4 sm:p-5 ${cardSurface}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className={`text-lg sm:text-xl font-extrabold ${accentText}`}>
              ศูนย์บริหารองค์กรและสถาบัน
            </h2>
            <p className="text-xs text-stone-300/85 mt-0.5">
              เงินสดส่วนตัว:{' '}
              <span className="font-mono-num font-bold text-emerald-300">
                {formatMoney(personalCash)}
              </span>{' '}
              · สังกัดปัจจุบัน:{' '}
              <span className="font-mono-num font-bold">{playerMemberships.length}</span> องค์กร
              {state.character.world === 'hunter' && !state.world.firstGateOpened && (
                <span className="text-amber-300">
                  {' '}
                  · (ยุคก่อนเกต: เฉพาะองค์กรพลเรือนและสถาบันปกติ)
                </span>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {playerMemberships.length > 0 && (
              <button
                type="button"
                onClick={() => setViewMode('MY_ORG')}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                  viewMode === 'MY_ORG'
                    ? primaryBtn
                    : 'bg-black/30 border-white/15 text-stone-200 hover:bg-black/45'
                }`}
              >
                องค์กรของฉัน ({playerMemberships.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => setViewMode('EXPLORE_AND_FOUND')}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                viewMode === 'EXPLORE_AND_FOUND' || playerMemberships.length === 0
                  ? primaryBtn
                  : 'bg-black/30 border-white/15 text-stone-200 hover:bg-black/45'
              }`}
            >
              สำรวจ / ก่อตั้งองค์กร
            </button>
          </div>
        </div>

        {/* Political Legitimacy Separation Strip (Section 29) */}
        {state.politicalLegitimacy && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 pt-3 border-t border-white/10 text-xs">
            <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
              <div className="text-[11px] text-stone-400">ชื่อเสียงส่วนตัว</div>
              <div className="font-mono-num font-bold text-sm mt-0.5">
                {state.politicalLegitimacy.personalFame}/100
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
              <div className="text-[11px] text-stone-400">อำนาจตามตำแหน่ง</div>
              <div className="font-mono-num font-bold text-sm mt-0.5">
                {state.politicalLegitimacy.institutionalAuthority}/100
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
              <div className="text-[11px] text-stone-400">ความชอบธรรม</div>
              <div className="font-mono-num font-bold text-sm mt-0.5">
                {state.politicalLegitimacy.legitimacy}/100
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
              <div className="text-[11px] text-stone-400">ความเชื่อมั่นสาธารณะ</div>
              <div className="font-mono-num font-bold text-sm mt-0.5">
                {state.politicalLegitimacy.publicConfidence}/100
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ==================================================================== */}
      {/* MODE A: NON-MEMBER / EXPLORE / FOUNDING THREAD VIEW                  */}
      {/* ==================================================================== */}
      {(viewMode === 'EXPLORE_AND_FOUND' || !activeOrg || !activeMembership) && (
        <div className="space-y-4">
          {/* Active Founding Threads */}
          {activeThreads.length > 0 && (
            <section className={`rounded-xl border p-4 sm:p-5 space-y-3 ${cardSurface}`}>
              <h3 className={`text-base font-bold ${accentText}`}>
                โครงการก่อตั้งองค์กรที่กำลังดำเนินการ ({activeThreads.length})
              </h3>
              {activeThreads.map((thread) => {
                const cat = ORGANIZATION_TYPE_CATALOG[thread.orgType];
                return (
                  <div
                    key={thread.threadId}
                    className="p-4 rounded-xl bg-black/35 border border-white/15 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-sm text-white">{thread.proposedName}</div>
                        <div className="text-xs text-stone-300">
                          {cat?.nameThai} · {GOVERNANCE_LABELS_TH[thread.governanceModel]} · พื้นที่:{' '}
                          {thread.regionName}
                        </div>
                      </div>
                      <span className="text-xs font-mono-num font-bold text-amber-300">
                        {FOUNDING_STAGE_LABELS[thread.stage] || thread.stage}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div className="p-2 rounded bg-black/30 border border-white/5">
                        <div className="text-stone-400">ผู้ร่วมก่อตั้ง</div>
                        <div className="font-mono-num font-bold">
                          {thread.cofounderNpcIds.length}/{thread.requiredCofounders} คน
                        </div>
                      </div>
                      <div className="p-2 rounded bg-black/30 border border-white/5">
                        <div className="text-stone-400">ทุนตั้งต้น</div>
                        <div className="font-mono-num font-bold">
                          {thread.committedCapital.toLocaleString()}/
                          {thread.requiredCapital.toLocaleString()}
                        </div>
                      </div>
                      <div className="p-2 rounded bg-black/30 border border-white/5">
                        <div className="text-stone-400">สถานที่ทำการ</div>
                        <div className="font-mono-num font-bold">
                          {thread.premisesSecured
                            ? 'จัดหาแล้ว'
                            : formatMoney(thread.premisesCost)}
                        </div>
                      </div>
                      <div className="p-2 rounded bg-black/30 border border-white/5">
                        <div className="text-stone-400">ใบอนุญาต</div>
                        <div className="font-mono-num font-bold">
                          {thread.licenseApproved
                            ? 'อนุมัติแล้ว'
                            : formatMoney(thread.licenseFee)}
                        </div>
                      </div>
                    </div>

                    {thread.stage === 'COFOUNDERS' && (
                      <div className="space-y-2">
                        <div className="text-xs text-stone-300">
                          เลือกผู้ร่วมก่อตั้งที่เป็นผู้ใหญ่ ({thread.requiredCofounders} คนขึ้นไป —
                          หรือปล่อยว่างให้ระบบเชิญพันธมิตรที่ใกล้ชิดที่สุด):
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-40 overflow-y-auto">
                          {cofounderCandidates.map((npc) => {
                            const checked = selectedCofounders.includes(npc.id);
                            return (
                              <button
                                key={npc.id}
                                type="button"
                                onClick={() =>
                                  setSelectedCofounders((prev) =>
                                    prev.includes(npc.id)
                                      ? prev.filter((id) => id !== npc.id)
                                      : [...prev, npc.id]
                                  )
                                }
                                className={`min-h-[44px] px-3 py-2 rounded-lg text-left text-xs border transition-colors ${
                                  checked
                                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100'
                                    : 'bg-black/25 border-white/10 text-stone-200 hover:bg-black/40'
                                }`}
                              >
                                <div className="font-bold">{npc.name}</div>
                                <div className="text-[11px] text-stone-400">
                                  {npc.careerName} · สัมพันธ์ {npc.affection} · ไว้วางใจ {npc.trust}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="text-[11px] text-stone-400 space-y-0.5">
                      {thread.notes.slice(-3).map((n, idx) => (
                        <div key={idx}>• {n}</div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onAdvanceFounding?.(
                          thread.threadId,
                          thread.stage === 'COFOUNDERS' && selectedCofounders.length > 0
                            ? selectedCofounders
                            : undefined
                        );
                        setSelectedCofounders([]);
                      }}
                      className={`min-h-[44px] w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-extrabold border ${primaryBtn}`}
                    >
                      ดำเนินการขั้นถัดไป ({FOUNDING_STAGE_LABELS[thread.stage]})
                    </button>
                  </div>
                );
              })}
            </section>
          )}

          {/* Start New Organization Founding Thread */}
          <section className={`rounded-xl border p-4 sm:p-5 space-y-3 ${cardSurface}`}>
            <div>
              <h3 className={`text-base font-bold ${accentText}`}>
                เริ่มโครงการก่อตั้งองค์กรใหม่ (5 ขั้นตอนจริง)
              </h3>
              <p className="text-xs text-stone-300/80 mt-0.5">
                ต้องมีอายุถึงเกณฑ์ รวบรวมผู้ร่วมก่อตั้งที่เป็น NPC จริง วางเงินทุนแยกจากกระเป๋าส่วนตัว
                จัดหาสถานที่ และขอรับรองใบอนุญาต
              </p>
            </div>

            {ageYears < 18 ? (
              <div className="p-3 rounded-lg bg-amber-500/15 border border-amber-400/35 text-xs text-amber-200">
                ปัจจุบันคุณอายุ {ageYears} ปี — การก่อตั้งองค์กรต้องมีอายุตั้งแต่ 18 ปีขึ้นไป
                (สามารถเตรียมทักษะ เงินทุน และสร้างสายสัมพันธ์กับพันธมิตรไว้ล่วงหน้าได้)
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="space-y-1.5">
                  <label className="block font-bold text-stone-200">ประเภทองค์กร</label>
                  <select
                    value={foundOrgType}
                    onChange={(e) => setFoundOrgType(e.target.value as OrganizationType)}
                    className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-black/50 border border-white/20 text-stone-100"
                  >
                    {foundableTypes.map((t) => (
                      <option key={t.orgType} value={t.orgType} className="bg-slate-900">
                        {t.nameThai} (ทุน {t.foundingRequirements.minCapital.toLocaleString()} · อายุ{' '}
                        {t.foundingRequirements.minAgeYears}+)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-stone-200">รูปแบบการปกครอง</label>
                  <select
                    value={foundGovernance}
                    onChange={(e) =>
                      setFoundGovernance(e.target.value as OrganizationGovernanceModel)
                    }
                    className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-black/50 border border-white/20 text-stone-100"
                  >
                    {(Object.keys(GOVERNANCE_LABELS_TH) as OrganizationGovernanceModel[]).map(
                      (gm) => (
                        <option key={gm} value={gm} className="bg-slate-900">
                          {GOVERNANCE_LABELS_TH[gm]}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label className="block font-bold text-stone-200">ชื่อองค์กรใหม่</label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={foundOrgName}
                      onChange={(e) => setFoundOrgName(e.target.value)}
                      placeholder={
                        isIsekai ? 'เช่น ภาคีอัศวินแสงอรุณ หรือ สำนักเวทจันทรา' : 'เช่น กิลด์วายุพิทักษ์ หรือ บริษัทเอเธอร์เทค'
                      }
                      className="flex-1 min-h-[44px] px-3 py-2 rounded-lg bg-black/50 border border-white/20 text-stone-100"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const chosen = ORGANIZATION_TYPE_CATALOG[foundOrgType];
                        const nameToUse =
                          foundOrgName.trim() ||
                          `${chosen?.nameThai || 'องค์กร'}ของ${state.character.name}`;
                        onStartFounding?.({
                          orgType: foundOrgType,
                          proposedName: nameToUse,
                          governanceModel: foundGovernance,
                        });
                        setFoundOrgName('');
                      }}
                      className={`min-h-[44px] px-4 py-2 rounded-xl font-extrabold border whitespace-nowrap ${primaryBtn}`}
                    >
                      เปิดแผนก่อตั้งองค์กร
                    </button>
                  </div>
                </div>

                {ORGANIZATION_TYPE_CATALOG[foundOrgType] && (
                  <div className="md:col-span-2 p-3 rounded-lg bg-black/30 border border-white/10 text-[11px] text-stone-300 space-y-1">
                    <div className="font-bold text-stone-100">
                      เงื่อนไขของ {ORGANIZATION_TYPE_CATALOG[foundOrgType].nameThai}
                    </div>
                    <div>{ORGANIZATION_TYPE_CATALOG[foundOrgType].shortDescThai}</div>
                    <div className="font-mono-num text-amber-200">
                      ทุนตั้งต้น:{' '}
                      {ORGANIZATION_TYPE_CATALOG[
                        foundOrgType
                      ].foundingRequirements.minCapital.toLocaleString()}{' '}
                      · สถานที่:{' '}
                      {ORGANIZATION_TYPE_CATALOG[
                        foundOrgType
                      ].foundingRequirements.premisesCost.toLocaleString()}{' '}
                      · ใบอนุญาต:{' '}
                      {ORGANIZATION_TYPE_CATALOG[
                        foundOrgType
                      ].foundingRequirements.licenseFee.toLocaleString()}{' '}
                      · ผู้ร่วมก่อตั้ง:{' '}
                      {ORGANIZATION_TYPE_CATALOG[foundOrgType].foundingRequirements.minCofounders}{' '}
                      คน
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Directory of Known Organizations in This World */}
          <section className={`rounded-xl border p-4 sm:p-5 space-y-3 ${cardSurface}`}>
            <div>
              <h3 className={`text-base font-bold ${accentText}`}>
                ทำเนียบองค์กรในโลกปัจจุบัน ({visibleOrgs.length} แห่ง)
              </h3>
              <p className="text-xs text-stone-400">
                ผู้ที่ยังไม่ได้เป็นสมาชิกจะเห็นเฉพาะข้อมูลสาธารณะ ชื่อเสียง ผู้นำ และเงื่อนไขการสมัคร
                (ไม่เปิดเผยงบการเงินภายใน)
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {visibleOrgs.map((org) => {
                const cat = ORGANIZATION_TYPE_CATALOG[org.orgType];
                const myMem = playerMemberships.find((m) => m.organizationId === org.organizationId);
                const memberCount = Phase93OrganizationEngine.getActiveMembers(
                  state,
                  org.organizationId
                ).length;
                const entryPos = [...org.positions].sort((a, b) => a.tierLevel - b.tierLevel)[0];

                return (
                  <div
                    key={org.organizationId}
                    className="p-4 rounded-xl bg-black/35 border border-white/15 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-sm text-white">{org.name}</div>
                          <div className="text-[11px] text-stone-400">
                            {cat?.nameThai} · เขต {org.regionName} · Lv.{org.level}
                          </div>
                        </div>
                        <span className="text-[11px] font-mono-num text-amber-300 shrink-0">
                          {LIFECYCLE_LABELS_TH[org.lifecycleStatus] || org.lifecycleStatus}
                        </span>
                      </div>
                      <p className="text-xs text-stone-300 leading-relaxed">{org.shortDescThai}</p>
                      <div className="text-[11px] text-stone-400 flex flex-wrap gap-x-3 gap-y-1">
                        <span>ผู้นำ: {org.leaderName}</span>
                        <span className="font-mono-num">สมาชิก: {memberCount} คน</span>
                        <span className="font-mono-num">ชื่อเสียง: {org.reputation}/100</span>
                      </div>
                      {entryPos && (
                        <div className="text-[11px] text-stone-300 bg-black/25 p-2 rounded border border-white/5">
                          ตำแหน่งเริ่มต้น: <strong>{entryPos.titleThai}</strong> (อายุ{' '}
                          {Math.max(15, entryPos.requirements.minAgeYears)}+ · เงินเดือน{' '}
                          <span className="font-mono-num">{entryPos.baseSalary}</span>)
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      {myMem ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedOrgId(org.organizationId);
                            setViewMode('MY_ORG');
                          }}
                          className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border ${primaryBtn}`}
                        >
                          เข้าสู่หน้าองค์กร ({myMem.positionTitleThai})
                        </button>
                      ) : org.lifecycleStatus !== 'DISSOLVED' ? (
                        <button
                          type="button"
                          disabled={ageYears < 15}
                          onClick={() => onApplyOrganization?.(org.organizationId)}
                          className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                            ageYears < 15
                              ? 'opacity-40 cursor-not-allowed bg-black/20 border-white/10 text-stone-400'
                              : primaryBtn
                          }`}
                        >
                          {ageYears < 15 ? 'ต้องอายุ 15 ปีขึ้นไป' : 'สมัครเข้าร่วมองค์กร'}
                        </button>
                      ) : (
                        <span className="text-xs text-rose-300">ยุติการดำเนินงานแล้ว</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODE B: PLAYER MEMBER OR EXECUTIVE VIEW                              */}
      {/* ==================================================================== */}
      {viewMode === 'MY_ORG' && activeOrg && activeMembership && (
        <div className="space-y-4">
          {/* Org Switcher when member of multiple organizations */}
          {playerMemberships.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {playerMemberships.map((m) => {
                const orgItem = state.organizations?.[m.organizationId];
                if (!orgItem) return null;
                const active = orgItem.organizationId === activeOrg.organizationId;
                return (
                  <button
                    key={orgItem.organizationId}
                    type="button"
                    onClick={() => {
                      setSelectedOrgId(orgItem.organizationId);
                      syncBudgetDraftFromOrg(orgItem);
                    }}
                    className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border whitespace-nowrap shrink-0 ${
                      active
                        ? primaryBtn
                        : 'bg-black/35 border-white/15 text-stone-200 hover:bg-black/50'
                    }`}
                  >
                    {orgItem.name} ({m.positionTitleThai})
                  </button>
                );
              })}
            </div>
          )}

          {/* Active Organization Hero Summary */}
          <section className={`rounded-xl border p-4 sm:p-5 space-y-3 ${cardSurface}`}>
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-3">
              <div>
                <div className="text-[11px] text-stone-400">
                  {ORGANIZATION_TYPE_CATALOG[activeOrg.orgType]?.nameThai} ·{' '}
                  {GOVERNANCE_LABELS_TH[activeOrg.governanceModel]} · เขต {activeOrg.regionName}
                </div>
                <h3 className={`text-lg sm:text-xl font-extrabold ${accentText}`}>
                  {activeOrg.name} (Lv.{activeOrg.level})
                </h3>
                <div className="text-xs text-stone-300 mt-1">
                  ตำแหน่งของคุณ: <strong className="text-white">{activeMembership.positionTitleThai}</strong>{' '}
                  (ระดับ {activeMembership.tierLevel}) · ผู้นำองค์กร: {activeOrg.leaderName} ·
                  สถานะ: {LIFECYCLE_LABELS_TH[activeOrg.lifecycleStatus]}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onLeaveOrganization?.(activeOrg.organizationId)}
                  className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200"
                >
                  ลาออกจากองค์กร
                </button>
              </div>
            </div>

            {/* Role-Gated KPI Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
                <div className="text-stone-400">สมาชิกที่ปฏิบัติงาน</div>
                <div className="font-mono-num text-sm font-bold">{activeMembers.length} คน</div>
              </div>
              <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
                <div className="text-stone-400">ชื่อเสียง / ความเชื่อมั่น</div>
                <div className="font-mono-num text-sm font-bold">
                  {activeOrg.reputation} / {activeOrg.publicConfidence}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
                <div className="text-stone-400">เงินเดือนของคุณ</div>
                <div className="font-mono-num text-sm font-bold text-emerald-300">
                  {formatMoney(activeMembership.monthlySalary)}
                </div>
              </div>
              {isExecutiveView ? (
                <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
                  <div className="text-stone-400">เงินคลังองค์กร (แยกส่วน)</div>
                  <div className="font-mono-num text-sm font-bold text-amber-300">
                    {formatMoney(activeOrg.treasury)}
                  </div>
                </div>
              ) : (
                <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
                  <div className="text-stone-400">ผลงานประเมินของคุณ</div>
                  <div className="font-mono-num text-sm font-bold text-sky-300">
                    {activeMembership.performanceScore}/100
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* ------------------------------------------------------------ */}
          {/* REGULAR MEMBER VIEW (Strictly hides confidential exec tools) */}
          {/* ------------------------------------------------------------ */}
          {!isExecutiveView && (
            <div className="space-y-4">
              <section className={`rounded-xl border p-4 sm:p-5 space-y-3 ${cardSurface}`}>
                <h4 className={`text-sm font-bold ${accentText}`}>
                  หน้าที่ความรับผิดชอบและเส้นทางเลื่อนตำแหน่ง
                </h4>
                <div className="text-xs text-stone-300 space-y-1.5">
                  <div>
                    สิทธิ์ตามตำแหน่งปัจจุบัน:{' '}
                    {activeMembership.permissions.length > 0
                      ? activeMembership.permissions
                          .map((p) => PERMISSION_LABELS_TH[p])
                          .join(', ')
                      : 'สมาชิกปฏิบัติการทั่วไป (ไม่มีอำนาจอนุมัติงบหรือนโยบายระดับองค์กร)'}
                  </div>
                  <div className="text-stone-400">
                    ข้อมูลการคลังภายใน การจัดสรรงบประมาณ และอำนาจสั่งการระดับสูงสงวนไว้สำหรับผู้บริหารและผู้นำองค์กรเท่านั้น
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-white/10">
                  <div className="text-xs font-bold text-stone-200">โครงสร้างตำแหน่งในองค์กร</div>
                  {activeOrg.positions.map((pos) => {
                    const isMine = pos.positionId === activeMembership.positionId;
                    const heldCount = activeMembers.filter((m) => m.positionId === pos.positionId).length;
                    return (
                      <div
                        key={pos.positionId}
                        className={`p-3 rounded-lg border text-xs flex flex-wrap items-center justify-between gap-2 ${
                          isMine
                            ? 'bg-emerald-500/15 border-emerald-400/40'
                            : 'bg-black/25 border-white/10'
                        }`}
                      >
                        <div>
                          <div className="font-bold text-white">
                            ระดับ {pos.tierLevel}: {pos.titleThai}{' '}
                            {isMine && <span className="text-emerald-300">(ตำแหน่งปัจจุบัน)</span>}
                          </div>
                          <div className="text-[11px] text-stone-400">
                            {pos.dutiesThai} · เงินเดือน {pos.baseSalary.toLocaleString()} · เกณฑ์อายุ{' '}
                            {pos.requirements.minAgeYears}+
                            {pos.requirements.minMonthsInOrg
                              ? ` · อายุงาน ${pos.requirements.minMonthsInOrg} เดือน`
                              : ''}
                          </div>
                        </div>
                        <span className="font-mono-num text-[11px] text-stone-300">
                          ครองตำแหน่ง {heldCount}/{pos.maxSlots}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className={`rounded-xl border p-4 sm:p-5 space-y-2.5 ${cardSurface}`}>
                <h4 className={`text-sm font-bold ${accentText}`}>
                  เพื่อนร่วมองค์กร ({activeMembers.length} คน)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {activeMembers.map((m) => (
                    <div
                      key={m.membershipId}
                      className="p-3 rounded-lg bg-black/30 border border-white/10"
                    >
                      <div className="font-bold text-white">{m.actorName}</div>
                      <div className="text-[11px] text-stone-400">
                        {m.positionTitleThai} (ระดับ {m.tierLevel})
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* ------------------------------------------------------------ */}
          {/* EXECUTIVE / LEADER VIEW (All 9 Executive Tabs + Reports)     */}
          {/* ------------------------------------------------------------ */}
          {isExecutiveView && (
            <div className="space-y-4">
              {/* 9-Tab Horizontal Scrollable Executive Navigation */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {EXEC_TABS.map((t) => {
                  const active = execTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setExecTab(t.id);
                        if (t.id === 'FINANCE') {
                          syncBudgetDraftFromOrg(activeOrg);
                        }
                      }}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border whitespace-nowrap shrink-0 transition-all ${
                        active
                          ? primaryBtn
                          : 'bg-black/35 border-white/15 text-stone-200 hover:bg-black/50'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {/* TAB 1: OVERVIEW & MONTHLY REPORT */}
              {execTab === 'OVERVIEW' && (
                <div className="space-y-4">
                  <section className={`rounded-xl border p-4 sm:p-5 space-y-3 ${cardSurface}`}>
                    <h4 className={`text-sm font-bold ${accentText}`}>
                      ตัวชี้วัดสมรรถนะและเป้าหมายเชิงกลยุทธ์
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
                        <div className="text-stone-400">ความแข็งแกร่งการเงิน</div>
                        <div className="font-mono-num font-bold text-sm">
                          {activeOrg.financialHealth}/100
                        </div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
                        <div className="text-stone-400">ศักยภาพปฏิบัติการ</div>
                        <div className="font-mono-num font-bold text-sm">
                          {activeOrg.operatingCapacity}/100
                        </div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
                        <div className="text-stone-400">การรักษาบุคลากร</div>
                        <div className="font-mono-num font-bold text-sm">
                          {activeOrg.memberRetention}/100
                        </div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
                        <div className="text-stone-400">ศักยภาพวิจัย/ฝึกฝน</div>
                        <div className="font-mono-num font-bold text-sm">
                          {activeOrg.researchCapacity}/100
                        </div>
                      </div>
                    </div>

                    {/* Strategic Goals */}
                    <div className="space-y-2 pt-2 border-t border-white/10">
                      <div className="text-xs font-bold text-stone-200">
                        เป้าหมายเชิงกลยุทธ์ที่คำนวณจากสถานะจริง ({activeOrg.strategicGoals.length})
                      </div>
                      {activeOrg.strategicGoals.map((goal) => (
                        <div
                          key={goal.goalId}
                          className="p-3 rounded-lg bg-black/30 border border-white/10 space-y-1.5 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-white">{goal.objectiveThai}</span>
                            <span className="font-mono-num text-amber-300">
                              {goal.progressPct}% ({goal.status})
                            </span>
                          </div>
                          <div className="text-[11px] font-mono-num text-stone-400">
                            ปัจจุบัน {goal.currentValue.toLocaleString()} / เป้าหมาย {goal.targetValue.toLocaleString()}
                          </div>
                          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="h-full bg-emerald-400"
                              style={{ width: `${Math.min(100, goal.progressPct)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Monthly Organization Report Viewer (Section 39) */}
                  <section className={`rounded-xl border p-4 sm:p-5 space-y-3 ${cardSurface}`}>
                    <h4 className={`text-sm font-bold ${accentText}`}>
                      รายงานสรุปองค์กรประจำเดือน ({orgMonthlyReports.length} ฉบับ)
                    </h4>
                    {orgMonthlyReports.length === 0 ? (
                      <p className="text-xs text-stone-400">
                        ยังไม่มีรายงานประจำเดือน เมื่อเดินเวลาผ่านไปอย่างน้อย 1 เดือน
                        ระบบจะสรุปรายรับ-รายจ่าย สมาชิก โครงการ และประเด็นความเสี่ยงให้โดยอัตโนมัติ
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {orgMonthlyReports.slice(0, 4).map((rep) => (
                          <div
                            key={rep.reportId}
                            className="p-3.5 rounded-xl bg-black/35 border border-white/15 space-y-2 text-xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
                              <span className="font-bold text-white">
                                เดือนที่ {rep.tick} (อายุผู้เล่น {rep.ageYears} ปี)
                              </span>
                              <span
                                className={`font-mono-num font-bold ${
                                  rep.netCashFlow >= 0 ? 'text-emerald-300' : 'text-rose-300'
                                }`}
                              >
                                กระแสเงินสดสุทธิ: {rep.netCashFlow >= 0 ? '+' : ''}
                                {rep.netCashFlow.toLocaleString()}
                              </span>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono-num text-[11px]">
                              <div>รายรับ: +{rep.revenue.toLocaleString()}</div>
                              <div>รายจ่าย: -{rep.expenses.toLocaleString()}</div>
                              <div>คลังคงเหลือ: {rep.treasuryBalance.toLocaleString()}</div>
                              <div>สมาชิก: {rep.memberCount} คน</div>
                            </div>
                            {rep.issuesToConsider.length > 0 && (
                              <div className="text-[11px] text-amber-300">
                                คำเตือน: {rep.issuesToConsider.join(' · ')}
                              </div>
                            )}
                            {rep.keyChanges.length > 0 && (
                              <div className="text-[11px] text-sky-200">
                                ความเปลี่ยนแปลงสำคัญ: {rep.keyChanges.join(' · ')}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Dissolve Organization (DISSOLVE_ORG) */}
                    {canDo('DISSOLVE_ORG') && activeOrg.lifecycleStatus !== 'DISSOLVED' && (
                      <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs text-stone-400">
                          อำนาจผู้นำสูงสุด: ยุติการดำเนินงานและชำระบัญชีองค์กร
                        </span>
                        {confirmDissolveOrgId === activeOrg.organizationId ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onDissolveOrg?.(activeOrg.organizationId);
                                setConfirmDissolveOrgId(null);
                              }}
                              className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-extrabold bg-rose-600 text-white border border-rose-300"
                            >
                              ยืนยันยุบองค์กรถาวร
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDissolveOrgId(null)}
                              className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold bg-black/40 border border-white/20 text-stone-200"
                            >
                              ยกเลิก
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDissolveOrgId(activeOrg.organizationId)}
                            className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold bg-rose-500/20 border border-rose-400/40 text-rose-200"
                          >
                            ยุติองค์กร
                          </button>
                        )}
                      </div>
                    )}
                  </section>
                </div>
              )}

              {/* TAB 2: MEMBERS & RECRUITMENT */}
              {execTab === 'MEMBERS' && (
                <div className="space-y-4">
                  {canDo('RECRUIT_MEMBER') && (
                    <section className={`rounded-xl border p-4 sm:p-5 space-y-3 ${cardSurface}`}>
                      <h4 className={`text-sm font-bold ${accentText}`}>
                        ชักชวนและว่าจ้าง NPC เข้าสู่องค์กร (ประเมินความเป็นจริง)
                      </h4>
                      <p className="text-xs text-stone-400">
                        NPC จะพิจารณาชื่อเสียงองค์กร ความสัมพันธ์ ความเหมาะสมของระดับพลัง และค่าตอบแทนที่เสนอ
                        โดยสามารถตอบรับ ต่อรอง หรือปฏิเสธได้
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                        <select
                          value={recruitNpcId}
                          onChange={(e) => setRecruitNpcId(e.target.value)}
                          className="min-h-[44px] px-3 py-2 rounded-lg bg-black/50 border border-white/20 text-stone-100"
                        >
                          <option value="" className="bg-slate-900">
                            -- เลือก NPC เป้าหมาย --
                          </option>
                          {availableNpcCandidates.map((n) => (
                            <option key={n.id} value={n.id} className="bg-slate-900">
                              {n.name} ({n.careerName} · Rank {n.rank} · สัมพันธ์ {n.affection})
                            </option>
                          ))}
                        </select>

                        <select
                          value={recruitPosId}
                          onChange={(e) => setRecruitPosId(e.target.value)}
                          className="min-h-[44px] px-3 py-2 rounded-lg bg-black/50 border border-white/20 text-stone-100"
                        >
                          <option value="" className="bg-slate-900">
                            -- ตำแหน่งเริ่มต้น --
                          </option>
                          {activeOrg.positions
                            .filter((p) => !p.isLeader)
                            .map((p) => (
                              <option key={p.positionId} value={p.positionId} className="bg-slate-900">
                                {p.titleThai} (ฐาน {p.baseSalary})
                              </option>
                            ))}
                        </select>

                        <input
                          type="number"
                          min={50}
                          step={50}
                          value={recruitSalary}
                          onChange={(e) => setRecruitSalary(Number(e.target.value) || 0)}
                          className="min-h-[44px] px-3 py-2 rounded-lg bg-black/50 border border-white/20 text-stone-100 font-mono-num"
                          placeholder="ข้อเสนอเงินเดือน"
                        />
                      </div>

                      {recruitNpcId && (() => {
                        const preview = Phase93OrganizationEngine.evaluateNpcRecruitment(
                          state,
                          activeOrg.organizationId,
                          recruitNpcId,
                          recruitSalary
                        );
                        return (
                          <div className="p-3 rounded-lg bg-black/35 border border-white/10 text-xs flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="font-bold text-white">การประเมินเบื้องต้น:</span>{' '}
                              <span
                                className={
                                  preview.decision === 'ACCEPTED'
                                    ? 'text-emerald-300 font-bold'
                                    : preview.decision === 'NEGOTIATE'
                                    ? 'text-amber-300 font-bold'
                                    : 'text-rose-300 font-bold'
                                }
                              >
                                {preview.decision}
                              </span>{' '}
                              · เงินเดือนที่คาดหวัง:{' '}
                              <span className="font-mono-num">{preview.requestedSalary}</span> ·{' '}
                              {preview.reasonThai}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                onRecruitNpc?.(
                                  activeOrg.organizationId,
                                  recruitNpcId,
                                  recruitPosId || undefined,
                                  recruitSalary
                                )
                              }
                              className={`min-h-[44px] px-4 py-2 rounded-xl font-extrabold border ${primaryBtn}`}
                            >
                              ยื่นข้อเสนอรับเข้าองค์กร
                            </button>
                          </div>
                        );
                      })()}

                      {/* Magic School Disciple Enrollment */}
                      {(activeOrg.orgType === 'magic_school' ||
                        activeOrg.orgType === 'academy_institute') && (
                        <div className="pt-3 border-t border-white/10 space-y-2 text-xs">
                          <div className="font-bold text-stone-200">
                            รับศิษย์เข้าสำนักเวทมนตร์ (Magic Academy Disciples)
                          </div>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <select
                              value={selectedDiscipleNpcId}
                              onChange={(e) => setSelectedDiscipleNpcId(e.target.value)}
                              className="flex-1 min-h-[44px] px-3 py-2 rounded-lg bg-black/50 border border-white/20 text-stone-100"
                            >
                              <option value="" className="bg-slate-900">
                                -- เลือก NPC เพื่อรับเป็นศิษย์ --
                              </option>
                              {availableNpcCandidates.map((n) => (
                                <option key={n.id} value={n.id} className="bg-slate-900">
                                  {n.name} (INT {n.stats.int} · พลัง {n.stats.power})
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              disabled={!selectedDiscipleNpcId}
                              onClick={() => {
                                if (!selectedDiscipleNpcId) return;
                                onEnrollDisciple?.(activeOrg.organizationId, selectedDiscipleNpcId);
                                setSelectedDiscipleNpcId('');
                              }}
                              className={`min-h-[44px] px-4 py-2 rounded-xl font-bold border ${primaryBtn} disabled:opacity-40`}
                            >
                              รับเป็นศิษย์สำนัก
                            </button>
                          </div>
                        </div>
                      )}
                    </section>
                  )}

                  {/* Active Roster with Multi-Dimensional Loyalty (Section 13) */}
                  <section className={`rounded-xl border p-4 sm:p-5 space-y-3 ${cardSurface}`}>
                    <h4 className={`text-sm font-bold ${accentText}`}>
                      รายชื่อสมาชิกและระดับความภักดีหลายมิติ ({activeMembers.length} คน)
                    </h4>
                    <div className="space-y-2">
                      {activeMembers.map((mem) => (
                        <div
                          key={mem.membershipId}
                          className="p-3.5 rounded-xl bg-black/35 border border-white/10 text-xs space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="font-bold text-white text-sm">{mem.actorName}</span>{' '}
                              <span className="text-stone-400">
                                · {mem.positionTitleThai} (ระดับ {mem.tierLevel})
                                {mem.isDisciple && ` · ศิษย์ (${mem.discipleProgressPct || 0}%)`}
                              </span>
                            </div>
                            <span className="font-mono-num text-emerald-300">
                              เงินเดือน {mem.monthlySalary.toLocaleString()} · ผลงาน{' '}
                              {mem.performanceScore}/100
                            </span>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono-num text-stone-300">
                            <div>สัมพันธ์ส่วนตัว: {mem.attitude.personalRelationship}</div>
                            <div>เชื่อมั่นผู้นำ: {mem.attitude.trustInLeader}</div>
                            <div>ภักดีต่อองค์กร: {mem.attitude.organizationLoyalty}</div>
                            <div>
                              พอใจงาน: {mem.attitude.jobSatisfaction} (ภาระงาน{' '}
                              {mem.attitude.workloadPct}%)
                            </div>
                          </div>
                          {mem.attitude.grievances.length > 0 && (
                            <div className="text-[11px] text-amber-300">
                              ข้อกังวล: {mem.attitude.grievances.join(' · ')}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              )}

              {/* TAB 3: POSITIONS & AUTONOMOUS NPC DELEGATION */}
              {execTab === 'POSITIONS' && (
                <div className="space-y-4">
                  <section className={`rounded-xl border p-4 sm:p-5 space-y-3 ${cardSurface}`}>
                    <h4 className={`text-sm font-bold ${accentText}`}>
                      แต่งตั้งและเลื่อนตำแหน่งสมาชิก
                    </h4>
                    <div className="space-y-2">
                      {activeMembers
                        .filter((m) => !m.isLeader)
                        .map((mem) => (
                          <div
                            key={mem.membershipId}
                            className="p-3 rounded-lg bg-black/30 border border-white/10 text-xs flex flex-wrap items-center justify-between gap-2"
                          >
                            <div>
                              <div className="font-bold text-white">
                                {mem.actorName} — {mem.positionTitleThai} (ระดับ {mem.tierLevel})
                              </div>
                              <div className="text-[11px] text-stone-400">
                                ผลงาน {mem.performanceScore}/100 · สิทธิ์: {mem.permissions.length}{' '}
                                รายการ
                              </div>
                            </div>
                            {canDo('APPOINT_POSITION') && (
                              <div className="flex flex-wrap gap-1.5">
                                {activeOrg.positions
                                  .filter(
                                    (p) =>
                                      p.positionId !== mem.positionId &&
                                      !p.isLeader &&
                                      p.tierLevel <= activeMembership.tierLevel
                                  )
                                  .map((pos) => (
                                    <button
                                      key={pos.positionId}
                                      type="button"
                                      onClick={() =>
                                        onPromoteMember?.(
                                          activeOrg.organizationId,
                                          mem.actorId,
                                          pos.positionId
                                        )
                                      }
                                      className="min-h-[38px] px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-bold"
                                    >
                                      แต่งตั้งเป็น {pos.titleThai}
                                    </button>
                                  ))}
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  </section>

                  {/* Delegation System (Section 20) */}
                  <section className={`rounded-xl border p-4 sm:p-5 space-y-3 ${cardSurface}`}>
                    <h4 className={`text-sm font-bold ${accentText}`}>
                      มอบหมายงานให้ NPC บริหารอัตโนมัติ (Delegation)
                    </h4>
                    {canDo('MANAGE_PROJECT') && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                        <select
                          value={delegateNpcId}
                          onChange={(e) => setDelegateNpcId(e.target.value)}
                          className="min-h-[44px] px-3 py-2 rounded-lg bg-black/50 border border-white/20 text-stone-100"
                        >
                          <option value="" className="bg-slate-900">
                            -- เลือกสมาชิก NPC --
                          </option>
                          {activeMembers
                            .filter((m) => !m.isPlayer)
                            .map((m) => (
                              <option key={m.actorId} value={m.actorId} className="bg-slate-900">
                                {m.actorName} ({m.positionTitleThai} · ภาระงาน{' '}
                                {m.attitude.workloadPct}%)
                              </option>
                            ))}
                        </select>

                        <select
                          value={delegateTaskType}
                          onChange={(e) =>
                            setDelegateTaskType(e.target.value as DelegationTaskType)
                          }
                          className="min-h-[44px] px-3 py-2 rounded-lg bg-black/50 border border-white/20 text-stone-100"
                        >
                          {(Object.keys(DELEGATION_TASK_CATALOG) as DelegationTaskType[]).map(
                            (dt) => (
                              <option key={dt} value={dt} className="bg-slate-900">
                                {DELEGATION_TASK_CATALOG[dt].titleThai} (งบ{' '}
                                {DELEGATION_TASK_CATALOG[dt].recommendedBudget})
                              </option>
                            )
                          )}
                        </select>

                        <button
                          type="button"
                          disabled={!delegateNpcId}
                          onClick={() => {
                            if (!delegateNpcId) return;
                            onAssignDelegation?.(
                              activeOrg.organizationId,
                              delegateNpcId,
                              delegateTaskType
                            );
                          }}
                          className={`min-h-[44px] px-4 py-2 rounded-xl font-extrabold border ${primaryBtn} disabled:opacity-40`}
                        >
                          มอบหมายงานให้ NPC
                        </button>
                      </div>
                    )}

                    <div className="space-y-2 pt-2 border-t border-white/10 text-xs">
                      <div className="font-bold text-stone-200">
                        งานมอบหมายที่กำลังดำเนินการ ({activeOrg.delegatedTasks.length})
                      </div>
                      {activeOrg.delegatedTasks.length === 0 ? (
                        <div className="text-stone-400">ยังไม่มีงานที่มอบหมายให้ NPC</div>
                      ) : (
                        activeOrg.delegatedTasks.slice(0, 8).map((dt) => (
                          <div
                            key={dt.taskId}
                            className="p-3 rounded-lg bg-black/30 border border-white/10 space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-white">
                                {dt.titleThai} — ผู้รับผิดชอบ: {dt.assigneeName}
                              </span>
                              <span className="font-mono-num text-amber-300">
                                {dt.status} ({dt.progressPct}%)
                              </span>
                            </div>
                            <div className="text-[11px] text-stone-400">
                              งบอนุมัติ {dt.allowedBudget.toLocaleString()} · ประสิทธิภาพ{' '}
                              {dt.effectivenessScore}/100
                              {dt.lastReportThai ? ` · ${dt.lastReportThai}` : ''}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </section>
                </div>
              )}

              {/* TAB 4: FINANCE & BUDGET SEPARATION */}
              {execTab === 'FINANCE' && (
                <div className="space-y-4">
                  <section className={`rounded-xl border p-4 sm:p-5 space-y-3 ${cardSurface}`}>
                    <h4 className={`text-sm font-bold ${accentText}`}>
                      บัญชีคลังองค์กร (แยกออกจากเงินส่วนตัวโดยเด็ดขาด)
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono-num">
                      <div className="p-3 rounded-lg bg-black/30 border border-white/10">
                        <div className="text-stone-400 font-sans">เงินคลังรวม</div>
                        <div className="text-base font-bold text-amber-300">
                          {activeOrg.treasury.toLocaleString()}
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-black/30 border border-white/10">
                        <div className="text-stone-400 font-sans">กันสำรองโครงการ</div>
                        <div className="text-base font-bold text-sky-300">
                          {activeOrg.reservedFunds.toLocaleString()}
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-black/30 border border-white/10">
                        <div className="text-stone-400 font-sans">งบที่ใช้ได้จริง</div>
                        <div className="text-base font-bold text-emerald-300">
                          {Phase93OrganizationEngine.getAvailableBudget(activeOrg).toLocaleString()}
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-black/30 border border-white/10">
                        <div className="text-stone-400 font-sans">หนี้สินองค์กร</div>
                        <div className="text-base font-bold text-rose-300">
                          {activeOrg.debtBalance.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    {/* Budget Allocation */}
                    {canDo('APPROVE_BUDGET') && (
                      <div className="space-y-3 pt-3 border-t border-white/10 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-stone-200">
                            สัดส่วนการจัดสรรงบประมาณรายเดือน (ผลรวมต้องเท่ากับ 100%)
                          </span>
                          <span
                            className={`font-mono-num font-bold ${
                              budgetSum === 100 ? 'text-emerald-300' : 'text-rose-300'
                            }`}
                          >
                            รวม: {budgetSum}%
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {(
                            [
                              ['trainingPct', 'ฝึกฝน'],
                              ['recruitmentPct', 'รับสมัคร'],
                              ['researchPct', 'วิจัย'],
                              ['medicalPct', 'การแพทย์'],
                              ['equipmentSafetyPct', 'อุปกรณ์/ปลอดภัย'],
                              ['administrationPct', 'บริหารงาน'],
                              ['expansionPct', 'ขยายกิจการ'],
                              ['emergencyReservePct', 'สำรองฉุกเฉิน'],
                            ] as const
                          ).map(([key, label]) => (
                            <label
                              key={key}
                              className="p-2.5 rounded-lg bg-black/30 border border-white/10 flex items-center justify-between gap-2"
                            >
                              <span>{label}</span>
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={budgetDraft[key]}
                                onChange={(e) =>
                                  setBudgetDraft((prev) => ({
                                    ...prev,
                                    [key]: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                                  }))
                                }
                                className="w-16 min-h-[36px] px-2 py-1 rounded bg-black/50 border border-white/20 text-right font-mono-num"
                              />
                            </label>
                          ))}
                        </div>
                        <button
                          type="button"
                          disabled={budgetSum !== 100}
                          onClick={() => onSetBudget?.(activeOrg.organizationId, budgetDraft)}
                          className={`min-h-[44px] px-4 py-2 rounded-xl font-extrabold border ${primaryBtn} disabled:opacity-40`}
                        >
                          บันทึกสัดส่วนงบประมาณ
                        </button>

                        {/* Dividend Withdrawal */}
                        <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                          <span className="text-stone-300">
                            เบิกเงินปันผลตามสัดส่วนหุ้น ({activeMembership.ownershipSharePct}%):
                          </span>
                          <input
                            type="number"
                            min={50}
                            step={50}
                            value={dividendAmount}
                            onChange={(e) => setDividendAmount(Number(e.target.value) || 0)}
                            className="w-full sm:w-32 min-h-[44px] px-3 py-2 rounded-lg bg-black/50 border border-white/20 font-mono-num"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              onWithdrawDividend?.(activeOrg.organizationId, dividendAmount)
                            }
                            className="min-h-[44px] px-4 py-2 rounded-xl font-bold bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200"
                          >
                            เบิกจ่ายเงินปันผล
                          </button>
                        </div>
                      </div>
                    )}
                  </section>

                  {/* Transaction Ledger */}
                  <section className={`rounded-xl border p-4 sm:p-5 space-y-2 ${cardSurface}`}>
                    <h4 className={`text-sm font-bold ${accentText}`}>
                      รายการเดินบัญชีคลังองค์กรล่าสุด ({orgTransactions.length})
                    </h4>
                    {orgTransactions.length === 0 ? (
                      <p className="text-xs text-stone-400">ยังไม่มีรายการธุรกรรม</p>
                    ) : (
                      <div className="space-y-1.5 text-xs">
                        {orgTransactions.slice(0, 12).map((tx) => (
                          <div
                            key={tx.transactionId}
                            className="p-2.5 rounded-lg bg-black/30 border border-white/5 flex flex-wrap items-center justify-between gap-2"
                          >
                            <div>
                              <div className="font-semibold text-stone-100">{tx.noteThai}</div>
                              <div className="text-[10px] font-mono-num text-stone-400">
                                ID: {tx.transactionId} · เดือนที่ {tx.tick} · {tx.type}
                              </div>
                            </div>
                            <div className="text-right font-mono-num">
                              <div
                                className={
                                  tx.type === 'INCOME' || tx.type === 'CAPITAL_INJECTION'
                                    ? 'text-emerald-300 font-bold'
                                    : 'text-rose-300 font-bold'
                                }
                              >
                                {tx.type === 'INCOME' || tx.type === 'CAPITAL_INJECTION' ? '+' : '-'}
                                {Math.abs(tx.amount).toLocaleString()}
                              </div>
                              <div className="text-[10px] text-stone-400">
                                คงเหลือ {tx.treasuryAfter.toLocaleString()}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </div>
              )}

              {/* TAB 5: MISSIONS & GUILD OPERATIONS */}
              {execTab === 'MISSIONS' && (
                <section className={`rounded-xl border p-4 sm:p-5 space-y-3 ${cardSurface}`}>
                  <h4 className={`text-sm font-bold ${accentText}`}>
                    จัดส่งทีมปฏิบัติการและภารกิจระดับองค์กร (เชื่อมระบบ Mission & World)
                  </h4>
                  {canDo('ACCEPT_MISSION') && canDo('ASSIGN_TEAM') ? (
                    <div className="space-y-3 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={missionTitle}
                          onChange={(e) => setMissionTitle(e.target.value)}
                          className="sm:col-span-2 min-h-[44px] px-3 py-2 rounded-lg bg-black/50 border border-white/20 text-stone-100"
                          placeholder="ชื่อภารกิจหรือปฏิบัติการ"
                        />
                        <select
                          value={missionRank}
                          onChange={(e) => setMissionRank(e.target.value as RankTier)}
                          className="min-h-[44px] px-3 py-2 rounded-lg bg-black/50 border border-white/20 text-stone-100"
                        >
                          {MISSION_RANKS.map((rk) => (
                            <option key={rk} value={rk} className="bg-slate-900">
                              ระดับความเสี่ยง Rank {rk}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <div className="font-bold text-stone-200">
                          เลือกสมาชิกทีมปฏิบัติการ ({missionTeamIds.length} คน):
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {activeMembers.map((m) => {
                            const selected = missionTeamIds.includes(m.actorId);
                            return (
                              <button
                                key={m.actorId}
                                type="button"
                                onClick={() =>
                                  setMissionTeamIds((prev) =>
                                    prev.includes(m.actorId)
                                      ? prev.filter((id) => id !== m.actorId)
                                      : [...prev, m.actorId]
                                  )
                                }
                                className={`min-h-[44px] px-3 py-2 rounded-lg text-left border ${
                                  selected
                                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                                    : 'bg-black/30 border-white/10 text-stone-300'
                                }`}
                              >
                                <div className="font-bold">{m.actorName}</div>
                                <div className="text-[11px] text-stone-400">
                                  {m.positionTitleThai} · ผลงาน {m.performanceScore}/100
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={missionTeamIds.length === 0}
                        onClick={() =>
                          onDispatchMission?.(activeOrg.organizationId, {
                            missionTitle: missionTitle.trim() || 'ปฏิบัติการภาคสนามขององค์กร',
                            rank: missionRank,
                            teamActorIds: missionTeamIds,
                          })
                        }
                        className={`min-h-[44px] px-4 py-2 rounded-xl font-extrabold border ${primaryBtn} disabled:opacity-40`}
                      >
                        อนุมัติและส่งทีมออกปฏิบัติการ
                      </button>
                    </div>
                  ) : (
                    <div className="text-xs text-stone-400">
                      ตำแหน่งปัจจุบันไม่มีสิทธิ์อนุมัติภารกิจและจัดส่งทีมปฏิบัติการ
                    </div>
                  )}

                  {/* Recent Mission Records */}
                  <div className="pt-3 border-t border-white/10 space-y-2 text-xs">
                    <div className="font-bold text-stone-200">
                      บันทึกภารกิจที่เกี่ยวข้อง ({(state.missionHistory || []).slice(0, 6).length})
                    </div>
                    {(state.missionHistory || []).slice(0, 6).map((mh) => (
                      <div
                        key={mh.id}
                        className="p-2.5 rounded-lg bg-black/30 border border-white/5 flex flex-wrap items-center justify-between gap-2"
                      >
                        <div>
                          <div className="font-bold text-white">{mh.missionTitle}</div>
                          <div className="text-[11px] text-stone-400">
                            พื้นที่: {mh.location} · หัวหน้าทีม: {mh.partyLeaderName}
                          </div>
                        </div>
                        <span className="font-mono-num text-[11px] text-amber-300">
                          Rank {mh.rank} · {mh.outcomeCode}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* TAB 6: LONG-TERM PROJECTS */}
              {execTab === 'PROJECTS' && (
                <div className="space-y-4">
                  <section className={`rounded-xl border p-4 sm:p-5 space-y-3 ${cardSurface}`}>
                    <h4 className={`text-sm font-bold ${accentText}`}>
                      โครงการระยะยาวขององค์กร ({activeOrg.projects.length})
                    </h4>
                    {activeOrg.projects.length === 0 ? (
                      <p className="text-xs text-stone-400">
                        ยังไม่มีโครงการระยะยาวที่กำลังดำเนินการ
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {activeOrg.projects.map((proj) => {
                          const elapsed = Math.max(0, state.tick - proj.startWorldMonth);
                          return (
                            <div
                              key={proj.projectId}
                              className="p-3.5 rounded-xl bg-black/35 border border-white/15 space-y-1.5 text-xs"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-white">{proj.titleThai}</span>
                                <span className="font-mono-num text-amber-300">
                                  {proj.status} · {proj.actualProgress}% ({elapsed}/
                                  {proj.durationMonths} เดือน)
                                </span>
                              </div>
                              <div className="text-[11px] text-stone-400">
                                งบประมาณโครงการ: {proj.totalBudget.toLocaleString()} เหรียญ · กันสำรอง:{' '}
                                {proj.reservedFunds.toLocaleString()}
                              </div>
                              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                                <div
                                  className="h-full bg-sky-400"
                                  style={{ width: `${Math.min(100, proj.actualProgress)}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>

                  {canDo('APPROVE_BUDGET') && canDo('MANAGE_PROJECT') && (
                    <section className={`rounded-xl border p-4 sm:p-5 space-y-3 ${cardSurface}`}>
                      <h4 className={`text-sm font-bold ${accentText}`}>
                        เสนอและอนุมัติโครงการใหม่ (กันงบจริงและค่อยๆ คืบหน้าตามเดือน)
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        {getProjectTemplatesForOrganization(
                          state.character.world,
                          activeOrg.orgType
                        ).map((tpl) => (
                          <div
                            key={tpl.templateId}
                            className="p-3.5 rounded-xl bg-black/35 border border-white/10 flex flex-col justify-between gap-2"
                          >
                            <div className="space-y-1">
                              <div className="font-bold text-white">{tpl.titleThai}</div>
                              <div className="text-[11px] text-stone-300">
                                {tpl.descriptionThai}
                              </div>
                              <div className="font-mono-num text-[11px] text-amber-200">
                                งบ: {tpl.totalBudget.toLocaleString()} เหรียญ · ระยะเวลา:{' '}
                                {tpl.durationMonths} เดือน
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                onProposeProject?.(
                                  activeOrg.organizationId,
                                  tpl.templateId,
                                  activeMembers
                                    .filter((m) => !m.isPlayer)
                                    .slice(0, 2)
                                    .map((m) => m.actorId)
                                )
                              }
                              className={`min-h-[44px] px-3 py-2 rounded-xl font-bold border ${primaryBtn}`}
                            >
                              อนุมัติและกันงบโครงการ
                            </button>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              )}

              {/* TAB 7: POLICIES WITH TRADE-OFFS */}
              {execTab === 'POLICIES' && (
                <section className={`rounded-xl border p-4 sm:p-5 space-y-3 ${cardSurface}`}>
                  <h4 className={`text-sm font-bold ${accentText}`}>
                    นโยบายองค์กรและผลแลกเปลี่ยน (ทุกนโยบายมีทั้งข้อดีและต้นทุนจริง)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    {getPoliciesForOrganization(state.character.world, activeOrg.orgType).map(
                      (pol) => {
                        const isActive = activeOrg.activePolicies.some(
                          (ap) => ap.policyId === pol.policyId && ap.active
                        );
                        return (
                          <div
                            key={pol.policyId}
                            className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2 ${
                              isActive
                                ? 'bg-emerald-500/15 border-emerald-400/50'
                                : 'bg-black/35 border-white/10'
                            }`}
                          >
                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-white">{pol.nameThai}</span>
                                <span className="font-mono-num text-[11px] text-amber-200">
                                  {pol.monthlyUpkeepCost > 0
                                    ? `ต้นทุน ${pol.monthlyUpkeepCost}/เดือน`
                                    : 'ไม่มีต้นทุนคงที่'}
                                </span>
                              </div>
                              <div className="text-[11px] text-emerald-300">
                                ข้อดี: {pol.positiveEffectThai}
                              </div>
                              <div className="text-[11px] text-rose-300">
                                ข้อแลกเปลี่ยน: {pol.negativeTradeOffThai}
                              </div>
                            </div>
                            {canDo('SET_POLICY') && (
                              <button
                                type="button"
                                onClick={() =>
                                  onEnactPolicy?.(activeOrg.organizationId, pol.policyId)
                                }
                                className={`min-h-[44px] px-3 py-2 rounded-xl font-bold border ${
                                  isActive
                                    ? 'bg-rose-500/20 border-rose-400/40 text-rose-200'
                                    : primaryBtn
                                }`}
                              >
                                {isActive ? 'ยกเลิกนโยบายนี้' : 'ประกาศใช้นโยบาย'}
                              </button>
                            )}
                          </div>
                        );
                      }
                    )}
                  </div>
                </section>
              )}

              {/* TAB 8: INTER-ORG RELATIONS & CITY GOVERNANCE */}
              {execTab === 'RELATIONS' && (() => {
                const relationsList = Object.values(activeOrg.relations || {});
                return (
                  <div className="space-y-4">
                    <section className={`rounded-xl border p-4 sm:p-5 space-y-3 ${cardSurface}`}>
                      <h4 className={`text-sm font-bold ${accentText}`}>
                        ความสัมพันธ์ระหว่างองค์กร ({relationsList.length})
                      </h4>
                      {relationsList.length === 0 ? (
                        <p className="text-xs text-stone-400">
                          ยังไม่มีข้อตกลงหรือความขัดแย้งอย่างเป็นทางการกับองค์กรอื่น
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          {relationsList.map((rel) => (
                            <div
                              key={rel.targetOrgId}
                              className="p-3 rounded-lg bg-black/30 border border-white/10"
                            >
                              <div className="font-bold text-white">{rel.targetOrgName}</div>
                              <div className="text-[11px] text-stone-300 font-mono-num">
                                สถานะ: {rel.relationType} · คะแนนความไว้วางใจ: {rel.trustScore}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>

                    <section className={`rounded-xl border p-4 sm:p-5 space-y-3 ${cardSurface}`}>
                      <h4 className={`text-sm font-bold ${accentText}`}>
                        ข้อมูลการปกครองเมืองและภูมิภาค (City Governance)
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        {Object.values(state.cityGovernanceByRegionId || {}).map((city) => (
                          <div
                            key={city.regionId}
                            className="p-3.5 rounded-xl bg-black/35 border border-white/10 space-y-1.5"
                          >
                            <div className="font-bold text-white">{city.regionName}</div>
                            <div className="grid grid-cols-2 gap-1 font-mono-num text-[11px] text-stone-300">
                              <div>ประชากร: {city.population.toLocaleString()}</div>
                              <div>ความมั่นคง: {city.security}/100</div>
                              <div>เศรษฐกิจ: {city.economy}/100</div>
                              <div>สวัสดิการเมือง: {city.publicWelfare}/100</div>
                              <div>การศึกษา: {city.education}/100</div>
                              <div>ความเชื่อมั่นประชาชน: {city.publicConfidence}/100</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>
                );
              })()}

              {/* TAB 9: ORGANIZATION HISTORY */}
              {execTab === 'HISTORY' && (
                <section className={`rounded-xl border p-4 sm:p-5 space-y-3 ${cardSurface}`}>
                  <h4 className={`text-sm font-bold ${accentText}`}>
                    พงศาวดารและประวัติศาสตร์องค์กร ({activeOrg.history.length} รายการ)
                  </h4>
                  <div className="space-y-2 text-xs">
                    {activeOrg.history.slice(0, 30).map((h) => (
                      <div
                        key={h.id}
                        className="p-3 rounded-lg bg-black/30 border border-white/10 space-y-0.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-white">{h.titleThai}</span>
                          <span className="font-mono-num text-[11px] text-stone-400">
                            เดือนที่ {h.tick} · {h.category}
                          </span>
                        </div>
                        <div className="text-[11px] text-stone-300">{h.detailThai}</div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
