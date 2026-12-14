import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Coins,
  FileText,
  Landmark,
  Scale,
  ScrollText,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  EstateSettlementReport,
  GameState,
  WillDistributionMode,
} from '../types/game';
import {
  Phase97CInheritanceEngine,
  WILL_MODE_LABELS_THAI,
} from '../engine/Phase97CInheritanceEngine';
import { TimeEngine } from '../engine/TimeEngine';

type EstateSubTab = 'overview' | 'editor' | 'ledger';

export interface WillUpdatePayload {
  willMode: WillDistributionMode;
  primaryHeirNpcId?: string | null;
  customHeirShares?: Array<{ heirNpcId: string; sharePct: number; isDisinherited?: boolean }>;
  specificAssetBequests?: Record<string, string>;
  specificBusinessBequests?: Record<string, string>;
  charitySharePct?: number;
  personalMessageThai?: string;
  orgSuccessionNominations?: Record<string, string>;
}

interface Phase97CWillAndEstatePanelProps {
  state: GameState;
  canManage?: boolean;
  onUpdateWill?: (payload: WillUpdatePayload) => void;
  onRevokeWill?: () => void;
}

const DISPUTE_BADGE_STYLES: Record<string, string> = {
  NONE: 'bg-emerald-950/35 border-emerald-500/35 text-emerald-200',
  LOW: 'bg-amber-950/35 border-amber-500/35 text-amber-200',
  MODERATE: 'bg-orange-950/40 border-orange-500/45 text-orange-200',
  HIGH: 'bg-rose-950/40 border-rose-500/50 text-rose-200',
};

const ALL_WILL_MODES: WillDistributionMode[] = [
  'INTESTATE_DEFAULT',
  'EQUAL_CHILDREN',
  'PRIMOGENITURE',
  'SPOUSE_THEN_CHILDREN',
  'DESIGNATED_HEIR',
  'CUSTOM_SHARES',
  'CHARITY_AND_GUILD',
];

export const Phase97CWillAndEstatePanel: React.FC<Phase97CWillAndEstatePanelProps> = ({
  state,
  canManage = false,
  onUpdateWill,
  onRevokeWill,
}) => {
  const isIsekai = state.character.world === 'isekai';
  const accentText = isIsekai ? 'text-amber-300' : 'text-cyan-300';
  const accentBorder = isIsekai ? 'border-[#7549F8]/40' : 'border-[#27E5FF]/40';
  const accentActiveTab = isIsekai
    ? 'bg-[#7549F8]/30 border-[#7549F8]/70 text-amber-200'
    : 'bg-[#27E5FF]/20 border-[#27E5FF]/60 text-cyan-200';

  const preview = useMemo(
    () => Phase97CInheritanceEngine.buildEstatePreview(state),
    [state]
  );

  const plan = state.inheritancePlan;
  const currentAudit = plan?.lastEstateAudit;
  const dynastyLedger = state.dynastyOverview?.dynastyEstateLedger || [];
  const ageYears = TimeEngine.getAgeYears(state.character.ageMonths);
  const canEditWill = Boolean(canManage && onUpdateWill && state.character.alive && ageYears >= 15);

  const [subTab, setSubTab] = useState<EstateSubTab>(
    !state.character.alive && currentAudit ? 'ledger' : 'overview'
  );

  // Local editor state synced lazily when user edits
  const [willMode, setWillMode] = useState<WillDistributionMode>(preview.willMode);
  const [primaryHeirNpcId, setPrimaryHeirNpcId] = useState<string>(
    plan?.primaryHeirNpcId || preview.heirs[0]?.npcId || ''
  );
  const [charitySharePct, setCharitySharePct] = useState<number>(plan?.charitySharePct || 0);
  const [personalMessageThai, setPersonalMessageThai] = useState<string>(
    plan?.personalMessageThai || ''
  );
  const [customSharesMap, setCustomSharesMap] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    for (const c of plan?.customHeirShares || []) {
      initial[c.heirNpcId] = c.sharePct;
    }
    if (Object.keys(initial).length === 0 && preview.heirs.length > 0) {
      const equal = Math.floor(100 / preview.heirs.length);
      for (const h of preview.heirs) {
        initial[h.npcId] = equal;
      }
    }
    return initial;
  });
  const [assetBequests, setAssetBequests] = useState<Record<string, string>>(
    () => ({ ...(plan?.specificAssetBequests || {}) })
  );
  const [businessBequests, setBusinessBequests] = useState<Record<string, string>>(
    () => ({ ...(plan?.specificBusinessBequests || {}) })
  );
  const [orgNominations, setOrgNominations] = useState<Record<string, string>>(
    () => ({ ...(plan?.orgSuccessionNominations || {}) })
  );

  const activeAssets = state.assets || [];
  const activeBusinesses = (state.businessRegistry || []).filter(
    (b) => b.status !== 'BANKRUPT' && b.status !== 'SOLD' && b.playerOwnershipPct > 0
  );

  const handleSaveWill = () => {
    if (!onUpdateWill) return;
    const customHeirShares = preview.heirs.map((h) => {
      const pct = Math.max(0, Math.min(100, Math.round(customSharesMap[h.npcId] ?? 0)));
      return {
        heirNpcId: h.npcId,
        sharePct: pct,
        isDisinherited: pct === 0,
      };
    });

    onUpdateWill({
      willMode,
      primaryHeirNpcId: primaryHeirNpcId || null,
      customHeirShares: willMode === 'CUSTOM_SHARES' ? customHeirShares : undefined,
      specificAssetBequests: assetBequests,
      specificBusinessBequests: businessBequests,
      charitySharePct:
        willMode === 'CHARITY_AND_GUILD'
          ? Math.max(20, charitySharePct || 50)
          : willMode === 'CUSTOM_SHARES' || willMode === 'DESIGNATED_HEIR'
          ? charitySharePct
          : 0,
      personalMessageThai,
      orgSuccessionNominations: orgNominations,
    });
  };

  const renderSettlementAuditCard = (audit: EstateSettlementReport) => (
    <div
      key={audit.settlementId}
      className="p-3 rounded-lg bg-black/40 border border-white/12 space-y-2"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 font-bold">
            รุ่นที่ {audit.playedGenerationNumber}
          </span>
          <span className="font-bold text-white">{audit.deceasedName}</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-stone-300">
            {audit.usedValidWill ? 'พินัยกรรมมีผล' : 'แบ่งตามกฎหมายมรดก'}
          </span>
        </div>
        <span className="font-mono-num text-[11px] text-cyan-300">
          ปีโลกที่ {TimeEngine.getWorldYear(audit.worldMonth)}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[11px] font-mono-num">
        <div className="p-2 rounded bg-white/5">
          <div className="text-stone-400 text-[10px]">มูลค่ากองมรดกรวม</div>
          <div className="font-bold text-white">{audit.grossEstateValue.toLocaleString()}</div>
        </div>
        <div className="p-2 rounded bg-white/5">
          <div className="text-stone-400 text-[10px]">ชำระหนี้เจ้าหนี้ก่อน</div>
          <div className="font-bold text-rose-300">
            -{(audit.debtsSettledFromCash + audit.debtsSettledFromLiquidation).toLocaleString()}
          </div>
        </div>
        <div className="p-2 rounded bg-white/5">
          <div className="text-stone-400 text-[10px]">ภาษีมรดก / ค่าธรรมเนียม</div>
          <div className="font-bold text-amber-300">
            -{(audit.estateTax.taxAmount + audit.dispute.legalFeeDeducted).toLocaleString()}
          </div>
        </div>
        <div className="p-2 rounded bg-white/5">
          <div className="text-stone-400 text-[10px]">ส่งมอบสุทธิทายาท</div>
          <div className="font-bold text-emerald-300">{audit.netDistributedValue.toLocaleString()}</div>
        </div>
      </div>

      {audit.liquidatedAssetNames.length + audit.liquidatedBusinessNames.length > 0 && (
        <div className="text-[11px] text-orange-300">
          ขายทรัพย์สินชำระหนี้:{' '}
          {[...audit.liquidatedAssetNames, ...audit.liquidatedBusinessNames].join(', ')}
        </div>
      )}

      {audit.unpaidDebtWrittenOff > 0 && (
        <div className="text-[11px] text-stone-300">
          หนี้คงค้างที่ตัดหนี้สูญหลังขายทรัพย์สินทั้งหมด:{' '}
          <strong className="font-mono-num">{audit.unpaidDebtWrittenOff.toLocaleString()}</strong>{' '}
          (ไม่โอนหนี้ติดลบให้ทายาท)
        </div>
      )}

      {audit.dispute.occurred && (
        <div className="p-2 rounded bg-rose-950/35 border border-rose-500/35 text-[11px] text-rose-200">
          <strong>ข้อพิพาทพินัยกรรม:</strong> {audit.dispute.resolutionThai}
        </div>
      )}

      {audit.distributions.length > 0 && (
        <div className="space-y-1">
          <div className="text-[11px] font-bold text-emerald-200">รายการส่งมอบแก่ทายาท:</div>
          {audit.distributions.map((d) => (
            <div
              key={`${audit.settlementId}_${d.heirNpcId}`}
              className="px-2 py-1 rounded bg-white/5 flex flex-wrap items-center justify-between gap-1 text-[11px]"
            >
              <span>
                <strong className="text-white">{d.heirName}</strong> ({d.relation})
              </span>
              <span className="font-mono-num text-emerald-300">
                เงินสด {d.cashReceived.toLocaleString()}
                {d.assetsReceived.length > 0 ? ` • ทรัพย์สิน ${d.assetsReceived.length}` : ''}
                {d.businessesReceived.length > 0 ? ` • กิจการ ${d.businessesReceived.length}` : ''}
              </span>
            </div>
          ))}
        </div>
      )}

      {audit.orgSuccessionOutcomes.length > 0 && (
        <div className="space-y-1">
          <div className="text-[11px] font-bold text-cyan-200">การสืบทอดตำแหน่งองค์กร:</div>
          {audit.orgSuccessionOutcomes.map((o) => (
            <div
              key={`${audit.settlementId}_${o.organizationId}`}
              className="px-2 py-1 rounded bg-white/5 text-[11px] text-stone-300"
            >
              <strong className="text-white">{o.organizationName}</strong> → ผู้นำใหม่:{' '}
              <strong className="text-amber-200">{o.newLeaderName}</strong> ({o.reasonThai})
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div
      className={`rounded-xl border ${accentBorder} bg-black/30 p-3.5 sm:p-4 space-y-3.5 text-xs text-stone-100`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <div className="text-[11px] font-semibold text-stone-400">
            ระบบมรดก พินัยกรรม ภาษีมรดก และการสืบทอดตำแหน่ง (Inheritance & Succession)
          </div>
          <h3 className={`text-sm sm:text-base font-extrabold ${accentText} flex items-center gap-2 mt-0.5`}>
            <ScrollText className="w-4 h-4 shrink-0" />
            <span>
              {preview.willStatus === 'VALID_WILL' ? 'มีพินัยกรรมที่มีผลบังคับใช้' : 'ไม่มีพินัยกรรม (แบ่งตามกฎหมาย)'}
            </span>
          </h3>
        </div>
        <span
          className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold ${
            preview.willStatus === 'VALID_WILL'
              ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
              : 'bg-white/10 border-white/15 text-stone-300'
          }`}
        >
          {preview.willModeLabelThai}
        </span>
      </div>

      {/* 3 Compact Sub-Tabs */}
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => setSubTab('overview')}
          className={`min-h-[36px] px-2 py-1.5 rounded-lg border font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
            subTab === 'overview'
              ? accentActiveTab
              : 'bg-white/5 border-white/10 text-stone-300 hover:bg-white/10'
          }`}
        >
          <Scale className="w-3.5 h-3.5 shrink-0" />
          <span>กองมรดกและภาษี</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('editor')}
          className={`min-h-[36px] px-2 py-1.5 rounded-lg border font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
            subTab === 'editor'
              ? accentActiveTab
              : 'bg-white/5 border-white/10 text-stone-300 hover:bg-white/10'
          }`}
        >
          <FileText className="w-3.5 h-3.5 shrink-0" />
          <span>แก้ไขพินัยกรรม</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('ledger')}
          className={`min-h-[36px] px-2 py-1.5 rounded-lg border font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
            subTab === 'ledger'
              ? accentActiveTab
              : 'bg-white/5 border-white/10 text-stone-300 hover:bg-white/10'
          }`}
        >
          <Landmark className="w-3.5 h-3.5 shrink-0" />
          <span>บันทึกมรดก ({dynastyLedger.length})</span>
        </button>
      </div>

      {/* TAB 1: OVERVIEW, TAX, DEBTS & HEIRS FORECAST */}
      {subTab === 'overview' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono-num">
            <div className="p-2.5 rounded-lg bg-black/35 border border-white/10">
              <div className="text-[11px] text-stone-400">มูลค่ามรดกรวม</div>
              <div className="font-bold text-white">{preview.grossEstateValue.toLocaleString()}</div>
              <div className="text-[10px] text-stone-400">
                เงินสด {preview.grossLiquidCash.toLocaleString()}
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-black/35 border border-white/10">
              <div className="text-[11px] text-stone-400">หนี้เจ้าหนี้ (ชำระก่อน)</div>
              <div className={`font-bold ${preview.totalDebt > 0 ? 'text-rose-300' : 'text-emerald-300'}`}>
                {preview.totalDebt.toLocaleString()}
              </div>
              <div className="text-[10px] text-stone-400">
                {preview.estimatedLiquidationNeeded > 0
                  ? `อาจต้องขายทรัพย์ ${preview.estimatedLiquidationNeeded.toLocaleString()}`
                  : 'ครอบคลุมด้วยเงินสด'}
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-black/35 border border-white/10">
              <div className="text-[11px] text-stone-400">ประมาณการภาษีมรดก</div>
              <div className="font-bold text-amber-300">
                {preview.estimatedEstateTax.taxAmount.toLocaleString()}
              </div>
              <div className="text-[10px] text-stone-400">
                อัตราจริง {preview.estimatedEstateTax.effectiveRatePct}%
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-black/35 border border-white/10">
              <div className="text-[11px] text-stone-400">ค่าดูแลทรัพย์สินต่อเดือน</div>
              <div className="font-bold text-cyan-300">
                {preview.totalMonthlyAssetMaintenance.toLocaleString()}/ด.
              </div>
              <div className="text-[10px] text-stone-400">
                เงินสดส่งมอบ ~{preview.estimatedNetCashForHeirs.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Estate Tax Bracket & Legal Dispute Risk */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="p-2.5 rounded-lg bg-black/35 border border-white/10 space-y-1">
              <div className="font-bold text-amber-200 flex items-center gap-1.5 text-[11px]">
                <Coins className="w-3.5 h-3.5" />
                <span>{preview.estimatedEstateTax.jurisdictionLabelThai}</span>
              </div>
              <div className="text-[11px] text-stone-300">
                {preview.estimatedEstateTax.bracketLabelThai}
              </div>
            </div>
            <div
              className={`p-2.5 rounded-lg border space-y-1 ${
                DISPUTE_BADGE_STYLES[preview.disputeRisk.severity] || DISPUTE_BADGE_STYLES.NONE
              }`}
            >
              <div className="font-bold flex items-center gap-1.5 text-[11px]">
                {preview.disputeRisk.severity === 'NONE' ? (
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>ความเสี่ยงข้อพิพาทพินัยกรรม: {preview.disputeRisk.severity}</span>
              </div>
              <div className="text-[11px] opacity-90">{preview.disputeRisk.reasonThai}</div>
            </div>
          </div>

          {/* Projected Heirs Distribution */}
          <div className="space-y-1.5">
            <div className="font-bold text-emerald-200 text-[11px]">
              ประมาณการส่วนแบ่งทายาทที่มีชีวิต ({preview.heirs.length} คน)
            </div>
            {preview.heirs.length === 0 ? (
              <div className="p-2.5 rounded-lg bg-black/35 border border-white/10 text-stone-400">
                ยังไม่มีทายาทตามกฎหมายที่มีชีวิตอยู่ในปัจจุบัน
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {preview.heirs.map((h) => (
                  <div
                    key={h.npcId}
                    className="p-2.5 rounded-lg bg-black/35 border border-white/10 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-bold text-white truncate">
                        {h.name} ({h.ageYears} ปี)
                      </span>
                      <span className="font-mono-num text-amber-300 font-bold shrink-0">
                        {h.estimatedCashSharePct}%
                      </span>
                    </div>
                    <div className="text-[11px] text-stone-300 flex justify-between gap-1">
                      <span>{h.relationLabelThai}</span>
                      <span className="font-mono-num text-emerald-300">
                        ~{h.estimatedCashAmount.toLocaleString()}
                      </span>
                    </div>
                    {(h.assignedAssetNames.length > 0 || h.assignedBusinessNames.length > 0) && (
                      <div className="text-[10px] text-cyan-300">
                        พินัยกรรมระบุทรัพย์:{' '}
                        {[...h.assignedAssetNames, ...h.assignedBusinessNames].join(', ')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Led Organizations Governance Preview */}
          {preview.ledOrganizationsPreview.length > 0 && (
            <div className="space-y-1.5">
              <div className="font-bold text-purple-200 flex items-center gap-1.5 text-[11px]">
                <Building2 className="w-3.5 h-3.5" />
                <span>กฎการสืบทอดองค์กรที่คุณเป็นผู้นำ ({preview.ledOrganizationsPreview.length})</span>
              </div>
              {preview.ledOrganizationsPreview.map((org) => (
                <div
                  key={org.organizationId}
                  className="p-2.5 rounded-lg bg-black/35 border border-white/10 space-y-0.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white">{org.organizationName}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                        org.canNominateHereditary
                          ? 'bg-amber-500/20 text-amber-200'
                          : 'bg-white/10 text-stone-300'
                      }`}
                    >
                      {org.canNominateHereditary ? 'เสนอชื่อทายาทได้' : 'สืบทอดตามกฎองค์กรเท่านั้น'}
                    </span>
                  </div>
                  <div className="text-[11px] text-stone-400">{org.governanceNoteThai}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: WILL EDITOR */}
      {subTab === 'editor' && (
        <div className="space-y-3">
          {!canEditWill ? (
            <div className="p-3 rounded-lg bg-black/35 border border-white/10 text-stone-400">
              {!state.character.alive
                ? 'ตัวละครเสียชีวิตแล้ว ไม่สามารถแก้ไขพินัยกรรมย้อนหลังได้'
                : 'ต้องมีอายุอย่างน้อย 15 ปีขึ้นไปจึงจะสามารถจัดทำและแก้ไขพินัยกรรมได้'}
            </div>
          ) : (
            <>
              {/* Will Mode Selector */}
              <div className="space-y-1.5">
                <label className="block font-bold text-amber-200 text-[11px]">
                  รูปแบบการแบ่งมรดก / พินัยกรรม
                </label>
                <select
                  value={willMode}
                  onChange={(e) => setWillMode(e.target.value as WillDistributionMode)}
                  className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/20 text-white text-xs"
                >
                  {ALL_WILL_MODES.map((m) => (
                    <option key={m} value={m} className="bg-[#0D132B] text-white">
                      {WILL_MODE_LABELS_THAI[m]}
                    </option>
                  ))}
                </select>
              </div>

              {/* Primary Heir Selector */}
              {(willMode === 'DESIGNATED_HEIR' || willMode === 'PRIMOGENITURE') && (
                <div className="space-y-1.5">
                  <label className="block font-bold text-cyan-200 text-[11px]">
                    ทายาทหลักตามพินัยกรรม
                  </label>
                  <select
                    value={primaryHeirNpcId}
                    onChange={(e) => setPrimaryHeirNpcId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/20 text-white text-xs"
                  >
                    <option value="" className="bg-[#0D132B]">
                      -- เลือกทายาทที่ยังมีชีวิต --
                    </option>
                    {preview.heirs.map((h) => (
                      <option key={h.npcId} value={h.npcId} className="bg-[#0D132B]">
                        {h.name} ({h.relationLabelThai} • {h.ageYears} ปี)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Custom Shares Editor */}
              {willMode === 'CUSTOM_SHARES' && (
                <div className="p-2.5 rounded-lg bg-black/35 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-amber-200">กำหนดสัดส่วนทายาทแต่ละคน (%)</span>
                    <span className="font-mono-num text-cyan-300">
                      รวม{' '}
                      {preview.heirs.reduce(
                        (s, h) => s + Math.max(0, Math.round(customSharesMap[h.npcId] ?? 0)),
                        0
                      ) + charitySharePct}
                      % / 100%
                    </span>
                  </div>
                  {preview.heirs.map((h) => (
                    <div key={h.npcId} className="flex items-center justify-between gap-2">
                      <span className="truncate text-stone-200">
                        {h.name} ({h.relationLabelThai})
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={customSharesMap[h.npcId] ?? 0}
                          onChange={(e) =>
                            setCustomSharesMap((prev) => ({
                              ...prev,
                              [h.npcId]: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                            }))
                          }
                          className="w-16 px-2 py-1 rounded bg-black/60 border border-white/20 text-right font-mono-num text-white"
                        />
                        <span className="text-stone-400">%</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Charity Share */}
              {(willMode === 'CHARITY_AND_GUILD' ||
                willMode === 'CUSTOM_SHARES' ||
                willMode === 'DESIGNATED_HEIR') && (
                <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-black/35 border border-white/10">
                  <span className="text-stone-200">สัดส่วนบริจาคสาธารณกุศล / สมาคม (%)</span>
                  <input
                    type="number"
                    min={willMode === 'CHARITY_AND_GUILD' ? 20 : 0}
                    max={100}
                    value={charitySharePct}
                    onChange={(e) =>
                      setCharitySharePct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                    }
                    className="w-16 px-2 py-1 rounded bg-black/60 border border-white/20 text-right font-mono-num text-white"
                  />
                </div>
              )}

              {/* Specific Asset & Business Bequests */}
              {willMode !== 'INTESTATE_DEFAULT' &&
                (activeAssets.length > 0 || activeBusinesses.length > 0) &&
                preview.heirs.length > 0 && (
                  <div className="p-2.5 rounded-lg bg-black/35 border border-white/10 space-y-2">
                    <div className="font-bold text-emerald-200 text-[11px]">
                      ระบุผู้รับทรัพย์สินและกิจการเฉพาะรายการ
                    </div>
                    {activeAssets.map((a) => (
                      <div key={a.id} className="flex items-center justify-between gap-2">
                        <span className="truncate text-stone-300">
                          [ทรัพย์] {a.name}
                        </span>
                        <select
                          value={assetBequests[a.id] || ''}
                          onChange={(e) =>
                            setAssetBequests((prev) => ({ ...prev, [a.id]: e.target.value }))
                          }
                          className="px-2 py-1 rounded bg-black/60 border border-white/20 text-white text-[11px]"
                        >
                          <option value="" className="bg-[#0D132B]">
                            แบ่งตามกฎหลัก
                          </option>
                          {preview.heirs.map((h) => (
                            <option key={h.npcId} value={h.npcId} className="bg-[#0D132B]">
                              {h.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                    {activeBusinesses.map((b) => (
                      <div key={b.id} className="flex items-center justify-between gap-2">
                        <span className="truncate text-stone-300">
                          [กิจการ] {b.name}
                        </span>
                        <select
                          value={businessBequests[b.id] || ''}
                          onChange={(e) =>
                            setBusinessBequests((prev) => ({ ...prev, [b.id]: e.target.value }))
                          }
                          className="px-2 py-1 rounded bg-black/60 border border-white/20 text-white text-[11px]"
                        >
                          <option value="" className="bg-[#0D132B]">
                            แบ่งตามกฎหลัก
                          </option>
                          {preview.heirs.map((h) => (
                            <option key={h.npcId} value={h.npcId} className="bg-[#0D132B]">
                              {h.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                )}

              {/* Hereditary Organization Nominations */}
              {preview.ledOrganizationsPreview.some((o) => o.canNominateHereditary) &&
                preview.heirs.length > 0 && (
                  <div className="p-2.5 rounded-lg bg-black/35 border border-white/10 space-y-2">
                    <div className="font-bold text-purple-200 text-[11px]">
                      เสนอชื่อผู้สืบทอดองค์กร (เฉพาะระบบสายเลือด/ผู้ถือหุ้น)
                    </div>
                    {preview.ledOrganizationsPreview
                      .filter((o) => o.canNominateHereditary)
                      .map((org) => (
                        <div key={org.organizationId} className="flex items-center justify-between gap-2">
                          <span className="truncate text-stone-200">{org.organizationName}</span>
                          <select
                            value={orgNominations[org.organizationId] || ''}
                            onChange={(e) =>
                              setOrgNominations((prev) => ({
                                ...prev,
                                [org.organizationId]: e.target.value,
                              }))
                            }
                            className="px-2 py-1 rounded bg-black/60 border border-white/20 text-white text-[11px]"
                          >
                            <option value="" className="bg-[#0D132B]">
                              ตามทายาทหลัก/กฎองค์กร
                            </option>
                            {preview.heirs.map((h) => (
                              <option key={h.npcId} value={h.npcId} className="bg-[#0D132B]">
                                {h.name} ({h.ageYears} ปี)
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                  </div>
                )}

              {/* Personal Message */}
              <div className="space-y-1">
                <label className="block font-bold text-stone-300 text-[11px]">
                  คำสั่งเสียท้ายพินัยกรรม (ไม่บังคับ)
                </label>
                <input
                  type="text"
                  maxLength={140}
                  value={personalMessageThai}
                  onChange={(e) => setPersonalMessageThai(e.target.value)}
                  placeholder="เช่น ขอให้ลูกหลานสามัคคีและรักษาเกียรติยศของตระกูล..."
                  className="w-full px-3 py-1.5 rounded-lg bg-black/60 border border-white/20 text-white text-xs"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleSaveWill}
                  className="flex-1 min-h-[38px] px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-extrabold cursor-pointer transition"
                >
                  บันทึกพินัยกรรม
                </button>
                {onRevokeWill && preview.willStatus === 'VALID_WILL' && (
                  <button
                    type="button"
                    onClick={() => {
                      onRevokeWill();
                      setWillMode('INTESTATE_DEFAULT');
                    }}
                    className="min-h-[38px] px-3 py-2 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-200 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>เพิกถอน</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 3: ESTATE AUDIT & DYNASTY ESTATE LEDGER */}
      {subTab === 'ledger' && (
        <div className="space-y-2.5">
          {currentAudit &&
            !dynastyLedger.some((e) => e.settlementId === currentAudit.settlementId) &&
            renderSettlementAuditCard(currentAudit)}
          {dynastyLedger.length === 0 && !currentAudit ? (
            <div className="p-3 rounded-lg bg-black/35 border border-white/10 text-stone-400">
              ยังไม่มีประวัติการชำระบัญชีและแบ่งมรดกในพงศาวดารตระกูล
            </div>
          ) : (
            [...dynastyLedger].reverse().map((audit) => renderSettlementAuditCard(audit))
          )}
        </div>
      )}
    </div>
  );
};
