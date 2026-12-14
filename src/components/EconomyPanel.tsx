import React, { useMemo, useState } from 'react';
import {
  BusinessStrategyType,
  CommodityCategory,
  GameState,
  InvestmentHoldingRecord,
  MarketPriceHistoryPoint
} from '../types/game';
import {
  COMMODITY_BY_ID,
  getAccessibleCommodities,
  getAccessibleIndustries,
  getAccessibleRecipes,
  getAccessibleResearchProjects
} from '../data/economy';
import {
  BUSINESS_STRATEGY_LABELS_TH,
  ECONOMIC_CYCLE_LABELS_TH,
  LIFECYCLE_STAGE_LABELS_TH,
  Phase95EconomyEngine
} from '../engine/Phase95EconomyEngine';

type EconomySubTabId =
  | 'OVERVIEW'
  | 'MARKET'
  | 'BUSINESS'
  | 'PRODUCTION'
  | 'TRADE'
  | 'INVESTMENTS'
  | 'HISTORY';

export interface EconomyPanelCallbacks {
  onSetMarketRegion?: (regionId: string) => void;
  onBuyCommodity?: (commodityId: string, quantity: number, regionId?: string) => void;
  onSellCommodity?: (commodityId: string, quantity: number, regionId?: string) => void;
  onDispatchShipment?: (commodityId: string, quantity: number, routeId: string) => void;
  onCreateTradeContract?: (
    commodityId: string,
    quantityPerMonth: number,
    durationMonths: number,
    regionId?: string
  ) => void;
  onCancelTradeContract?: (contractId: string) => void;
  onRunProductionRecipe?: (recipeId: string, batches: number) => void;
  onFoundIndustryBusiness?: (
    industryId: string,
    customName?: string,
    regionId?: string,
    ownershipPct?: number
  ) => void;
  onSetBusinessStrategy?: (businessId: string, strategy: BusinessStrategyType) => void;
  onAssignBusinessManager?: (businessId: string, npcId: string | null) => void;
  onExpandIndustryBusiness?: (businessId: string, capitalInjection: number) => void;
  onCreateHoldingGroup?: (nameThai: string, subsidiaryBusinessIds: string[]) => void;
  onDepositToBank?: (amount: number) => void;
  onWithdrawFromBank?: (amount: number) => void;
  onApplyForEconomyLoan?: (amount: number, termMonths: number, purposeThai?: string) => void;
  onRepayEconomyDebt?: (debtId: string, amount: number) => void;
  onInvestInVenture?: (
    targetId: string,
    targetNameThai: string,
    targetType: InvestmentHoldingRecord['targetType'],
    amount: number,
    ownershipPctRequested: number
  ) => void;
  onDivestInvestment?: (investmentId: string) => void;
  onStartResearchProject?: (projectId: string) => void;
}

interface EconomyPanelProps extends EconomyPanelCallbacks {
  state: GameState;
}

const SUB_TABS: { id: EconomySubTabId; label: string }[] = [
  { id: 'OVERVIEW', label: 'ภาพรวม' },
  { id: 'MARKET', label: 'ตลาดและราคา' },
  { id: 'BUSINESS', label: 'ธุรกิจ' },
  { id: 'PRODUCTION', label: 'การผลิต/วิจัย' },
  { id: 'TRADE', label: 'การค้า/ขนส่ง' },
  { id: 'INVESTMENTS', label: 'ธนาคาร/ลงทุน' },
  { id: 'HISTORY', label: 'รายงาน/ประวัติ' }
];

const CATEGORY_LABELS: Record<CommodityCategory | 'ALL', string> = {
  ALL: 'ทุกหมวดหมู่',
  FOOD_AGRI: 'อาหาร/เกษตร',
  RAW_MATERIAL: 'วัตถุดิบ/แร่',
  ENERGY_FUEL: 'พลังงาน/เชื้อเพลิง',
  MANUFACTURED: 'สินค้าแปรรูป',
  MEDICAL_ALCHEMY: 'ยา/แปรธาตุ',
  EQUIPMENT_GEAR: 'ยุทธภัณฑ์/เครื่องมือ',
  LUXURY_CULTURE: 'สินค้าหรู/วัฒนธรรม',
  ARCANE_MAGIC: 'เวทมนตร์/อักขระ',
  GATE_ETHER: 'ทรัพยากรเกต/อีเธอร์',
  TECH_INDUSTRIAL: 'อุตสาหกรรม/เทคโนโลยี'
};

const ALL_STRATEGIES: BusinessStrategyType[] = [
  'CONSERVATIVE',
  'BALANCED',
  'AGGRESSIVE_EXPANSION',
  'INNOVATION',
  'COST_EFFICIENCY',
  'PREMIUM_QUALITY'
];

const fmtNum = (n: number): string => Math.round(n || 0).toLocaleString('th-TH');

const RealPriceHistoryChart: React.FC<{
  points: MarketPriceHistoryPoint[];
  timeframeMonths: 6 | 12 | 36;
  basePrice: number;
  isIsekai: boolean;
  commodityName: string;
}> = ({ points, timeframeMonths, basePrice, isIsekai, commodityName }) => {
  const sliced = points.slice(-timeframeMonths);
  const strokeColor = isIsekai ? '#FFC857' : '#27E5FF';

  if (sliced.length < 2) {
    return (
      <div className="rounded-lg border border-white/10 bg-black/20 px-4 py-6 text-center text-xs text-slate-300">
        ยังไม่มีประวัติราคาเพียงพอสำหรับกราฟของ "{commodityName}" (มีข้อมูลจริง {sliced.length} เดือน — กราฟจะแสดงอัตโนมัติเมื่อเดินเวลาผ่านไปตั้งแต่ 2 เดือนขึ้นไปโดยไม่สร้างข้อมูลย้อนหลังปลอม)
      </div>
    );
  }

  const width = 560;
  const height = 160;
  const padX = 38;
  const padY = 18;
  const prices = sliced.map((p) => p.price);
  const minP = Math.min(...prices, basePrice * 0.9);
  const maxP = Math.max(...prices, basePrice * 1.1);
  const span = Math.max(1, maxP - minP);

  const coords = sliced.map((p, idx) => {
    const x = padX + (idx / Math.max(1, sliced.length - 1)) * (width - padX * 2);
    const y = height - padY - ((p.price - minP) / span) * (height - padY * 2);
    return { x, y, ...p };
  });

  const polyline = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const baseLineY = height - padY - ((basePrice - minP) / span) * (height - padY * 2);

  return (
    <div className="rounded-lg border border-white/10 bg-black/25 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs">
        <span className="font-semibold text-white">กราฟราคาจริง: {commodityName}</span>
        <span className="text-slate-300 font-mono tabular-nums">
          จุดข้อมูลจริง {sliced.length} เดือน · ต่ำสุด {fmtNum(Math.min(...prices))} · สูงสุด {fmtNum(Math.max(...prices))} · ฐาน {fmtNum(basePrice)}
        </span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-36 overflow-visible">
        <line
          x1={padX}
          y1={baseLineY}
          x2={width - padX}
          y2={baseLineY}
          stroke="rgba(255,255,255,0.2)"
          strokeDasharray="4 4"
        />
        <polyline
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.2"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={polyline}
        />
        {coords.map((c) => (
          <circle key={c.worldMonth} cx={c.x} cy={c.y} r="3" fill={strokeColor}>
            <title>
              เดือนที่ {c.worldMonth}: ราคา {c.price} (สต็อก {c.inventory})
            </title>
          </circle>
        ))}
        <text x={4} y={padY + 4} fill="#94a3b8" fontSize="10">
          {Math.round(maxP)}
        </text>
        <text x={4} y={height - padY} fill="#94a3b8" fontSize="10">
          {Math.round(minP)}
        </text>
        <text x={padX} y={height - 2} fill="#94a3b8" fontSize="10">
          ด.{sliced[0]!.worldMonth}
        </text>
        <text x={width - padX - 28} y={height - 2} fill="#94a3b8" fontSize="10">
          ด.{sliced[sliced.length - 1]!.worldMonth}
        </text>
      </svg>
    </div>
  );
};

export const EconomyPanel: React.FC<EconomyPanelProps> = ({
  state,
  onSetMarketRegion,
  onBuyCommodity,
  onSellCommodity,
  onDispatchShipment,
  onCreateTradeContract,
  onCancelTradeContract,
  onRunProductionRecipe,
  onFoundIndustryBusiness,
  onSetBusinessStrategy,
  onAssignBusinessManager,
  onExpandIndustryBusiness,
  onCreateHoldingGroup,
  onDepositToBank,
  onWithdrawFromBank,
  onApplyForEconomyLoan,
  onRepayEconomyDebt,
  onInvestInVenture,
  onDivestInvestment,
  onStartResearchProject
}) => {
  const isIsekai = state.character.world === 'isekai';
  const ageYears = Math.floor(state.character.ageMonths / 12);
  const currencyUnit = isIsekai ? 'G' : '฿';
  const econ = state.economy95;
  const pf = state.personalFinances;

  const [subTab, setSubTab] = useState<EconomySubTabId>('OVERVIEW');
  const [categoryFilter, setCategoryFilter] = useState<CommodityCategory | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [tradeQty, setTradeQty] = useState(5);
  const [selectedCommodityId, setSelectedCommodityId] = useState<string | null>(null);
  const [chartTimeframe, setChartTimeframe] = useState<6 | 12 | 36>(12);

  // Business form state
  const [newBizName, setNewBizName] = useState('');
  const [holdingName, setHoldingName] = useState('');
  const [selectedSubBizIds, setSelectedSubBizIds] = useState<string[]>([]);

  // Shipment & Trade Contract form state
  const [shipCommodityId, setShipCommodityId] = useState('');
  const [shipRouteId, setShipRouteId] = useState('');
  const [shipQty, setShipQty] = useState(5);
  const [contractCommodityId, setContractCommodityId] = useState('');
  const [contractRegionId, setContractRegionId] = useState('');
  const [contractQtyPerMonth, setContractQtyPerMonth] = useState(5);
  const [contractDurationMonths, setContractDurationMonths] = useState(6);

  // Banking & Investment form state
  const [bankAmount, setBankAmount] = useState(100);
  const [loanAmount, setLoanAmount] = useState(500);
  const [loanTerm, setLoanTerm] = useState(24);
  const [venturePct, setVenturePct] = useState(10);

  const surfaceCls = isIsekai
    ? 'bg-[#1B1333] border-[#7549F8]/30 text-stone-100'
    : 'bg-[#0E1938] border-[#27E5FF]/30 text-slate-100';
  const subtleBoxCls = isIsekai
    ? 'bg-[#251A45]/70 border-[#7549F8]/20'
    : 'bg-[#14234C]/70 border-[#27E5FF]/20';
  const accentBtnCls = isIsekai
    ? 'bg-[#7549F8] hover:bg-[#663AE8] text-white'
    : 'bg-[#0EA5E9] hover:bg-[#0284C7] text-slate-950 font-semibold';
  const accentTextCls = isIsekai ? 'text-[#FFC857]' : 'text-[#27E5FF]';

  const firstGateOpened = Boolean(state.world.firstGateOpened);

  const accessibleCommodities = useMemo(
    () => getAccessibleCommodities(state.character.world, firstGateOpened),
    [state.character.world, firstGateOpened]
  );

  const accessibleIndustries = useMemo(
    () => getAccessibleIndustries(state.character.world, firstGateOpened),
    [state.character.world, firstGateOpened]
  );

  const accessibleRecipes = useMemo(
    () => getAccessibleRecipes(state.character.world, firstGateOpened),
    [state.character.world, firstGateOpened]
  );

  const accessibleResearch = useMemo(
    () => getAccessibleResearchProjects(state.character.world, firstGateOpened),
    [state.character.world, firstGateOpened]
  );

  if (!econ) {
    return (
      <div className={`rounded-xl border p-4 text-sm ${surfaceCls}`}>
        ระบบเศรษฐกิจและการค้า Phase 9.5 ยังไม่ได้เริ่มต้นสำหรับข้อมูลนี้ กรุณาเดินเวลา 1 เดือนหรือรีโหลดเซฟ
      </div>
    );
  }

  const regions = Object.values(econ.regionalMarkets);
  const activeRegion = econ.regionalMarkets[econ.playerCurrentRegionId] || regions[0];
  const ownedBusinesses = (state.businessRegistry || []).filter((b) => b.status !== 'SOLD');
  const eligibleManagers = state.npcs.filter((n) => n.alive && n.ageMonths >= 18 * 12);
  const inventoryEntries = Object.entries(econ.playerCommodityInventory || {}).filter(([, q]) => q > 0);

  const filteredMarketItems = accessibleCommodities
    .filter((def) => categoryFilter === 'ALL' || def.category === categoryFilter)
    .filter((def) => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return def.nameThai.toLowerCase().includes(q) || def.id.toLowerCase().includes(q);
    })
    .map((def) => ({
      def,
      market: activeRegion?.commodities[def.id]
    }))
    .filter((row) => Boolean(row.market));

  const inspectedCommodityId =
    selectedCommodityId && activeRegion?.commodities[selectedCommodityId]
      ? selectedCommodityId
      : filteredMarketItems[0]?.def.id || null;
  const inspectedMarketItem = inspectedCommodityId
    ? activeRegion?.commodities[inspectedCommodityId]
    : undefined;

  const ventureOpportunities: {
    id: string;
    nameThai: string;
    targetType: InvestmentHoldingRecord['targetType'];
    valuation: number;
    desc: string;
  }[] = [
    ...econ.npcCompetitors.slice(0, 4).map((c) => ({
      id: c.businessId,
      nameThai: c.nameThai,
      targetType: 'BUSINESS_EQUITY' as const,
      valuation: Math.max(1200, Math.round(c.capital * 1.4)),
      desc: `คู่แข่งในตลาด · ทุน ${fmtNum(c.capital)} ${currencyUnit} · ส่วนแบ่ง ${c.marketSharePct}%`
    })),
    {
      id: `venture_infra_${state.character.world}`,
      nameThai: isIsekai
        ? 'กองทุนพันธบัตรเส้นทางคาราวานและท่าเรือหลวง'
        : 'พันธบัตรโครงสร้างพื้นฐานพลังงานและท่าเรือมหานคร',
      targetType: 'INFRASTRUCTURE_BOND',
      valuation: 3000,
      desc: 'ผลตอบแทนมั่นคง ผูกกับดัชนีสุขภาพเศรษฐกิจโลก'
    }
  ];

  const cycleLabel = ECONOMIC_CYCLE_LABELS_TH[econ.indicators.cyclePhase] || econ.indicators.cyclePhase;
  const latestReport = econ.monthlyReports[0];
  const invariants = Phase95EconomyEngine.validateEconomicInvariants(state);

  return (
    <div className="space-y-3 pb-4">
      {/* Header & Single-Line Macro Status */}
      <div className={`rounded-xl border p-4 ${surfaceCls}`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className={`text-base sm:text-lg font-bold ${accentTextCls}`}>
              เศรษฐกิจและการค้า · {activeRegion?.regionNameThai || state.world.primaryCityName}
            </h2>
            <p className="text-xs text-slate-300 mt-0.5 font-mono tabular-nums">
              วัฏจักร: {cycleLabel} · ดัชนีค่าครองชีพ {econ.indicators.costOfLivingIndex} · ดัชนีราคาสินค้า {econ.indicators.commodityPriceIndex} · สินค้าเปิดตลาด {accessibleCommodities.length} รายการ
            </p>
          </div>
          <div className="text-right font-mono tabular-nums">
            <div className="text-[11px] text-slate-300">มูลค่าสุทธิรวม (Net Worth)</div>
            <div className={`text-lg font-bold ${accentTextCls}`}>
              {fmtNum(pf?.netWorth ?? state.character.stats.money)} {currencyUnit}
            </div>
          </div>
        </div>

        {/* Strict Age Gate Notice */}
        {ageYears < 18 && (
          <div className="mt-3 rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
            อายุปัจจุบัน {ageYears} ปี:{' '}
            {ageYears < 12
              ? 'สามารถติดตามตลาดและศึกษาข้อมูลเศรษฐกิจได้แบบอ่านอย่างเดียว (เริ่มซื้อขายสินค้าได้ตั้งแต่อายุ 12 ปี และก่อตั้งธุรกิจ/กู้ยืม/ลงทุนได้เมื่ออายุครบ 18 ปี)'
              : 'สามารถซื้อขายสินค้าตลาดและฝึกออมเงินได้ (การก่อตั้งธุรกิจ กู้ยืมสินเชื่อ และลงทุนถือหุ้นจะปลดล็อกเมื่ออายุครบ 18 ปี)'}
          </div>
        )}

        {/* 7 Sub-Tabs Navigation */}
        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar border-t border-white/10 pt-3">
          {SUB_TABS.map((t) => {
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors border ${
                  active
                    ? isIsekai
                      ? 'bg-[#7549F8] text-white border-[#7549F8]'
                      : 'bg-[#27E5FF] text-slate-950 border-[#27E5FF]'
                    : 'bg-white/5 text-slate-200 border-white/10 hover:bg-white/10'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ================================================================= */}
      {/* TAB 1: OVERVIEW                                                   */}
      {/* ================================================================= */}
      {subTab === 'OVERVIEW' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className={`rounded-xl border p-3 ${surfaceCls}`}>
              <div className="text-[11px] text-slate-300">เงินสดในมือ (Cash)</div>
              <div className="text-base font-bold font-mono tabular-nums text-emerald-300 mt-1">
                {fmtNum(state.character.stats.money)} {currencyUnit}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 font-mono tabular-nums">
                ฝากธนาคาร {fmtNum(econ.bankAccount.balance)} {currencyUnit}
              </div>
            </div>
            <div className={`rounded-xl border p-3 ${surfaceCls}`}>
              <div className="text-[11px] text-slate-300">รายรับ / รายจ่ายรายเดือน</div>
              <div className="text-base font-bold font-mono tabular-nums text-white mt-1">
                +{fmtNum(pf?.monthlyIncome || 0)} / -{fmtNum(pf?.monthlyExpenses || 0)}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 font-mono tabular-nums">
                สุทธิ {fmtNum((pf?.monthlyIncome || 0) - (pf?.monthlyExpenses || 0))} {currencyUnit}
              </div>
            </div>
            <div className={`rounded-xl border p-3 ${surfaceCls}`}>
              <div className="text-[11px] text-slate-300">หนี้สินคงค้าง / เครดิต</div>
              <div className="text-base font-bold font-mono tabular-nums text-rose-300 mt-1">
                {fmtNum(pf?.totalDebt || 0)} {currencyUnit}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 font-mono tabular-nums">
                Credit Score {pf?.creditScore ?? 65}/100
              </div>
            </div>
            <div className={`rounded-xl border p-3 ${surfaceCls}`}>
              <div className="text-[11px] text-slate-300">คลังสาธารณะ / ภาษีเดือนล่าสุด</div>
              <div className="text-base font-bold font-mono tabular-nums text-amber-200 mt-1">
                {fmtNum(
                  Object.values(econ.publicEconomy.publicReserveByRegion || {}).reduce(
                    (acc, v) => acc + v,
                    0
                  )
                )}{' '}
                {currencyUnit}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 font-mono tabular-nums">
                ภาษี +{fmtNum(econ.publicEconomy.taxCollectedLastMonth)} · ศุลกากร +{fmtNum(econ.publicEconomy.tariffCollectedLastMonth)}
              </div>
            </div>
          </div>

          <div className={`rounded-xl border p-4 space-y-2 ${surfaceCls}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white">สถานะวัฏจักรเศรษฐกิจมหภาค</h3>
              <span className={`text-xs font-semibold ${accentTextCls}`}>
                {cycleLabel} (อยู่ในระยะนี้ {econ.indicators.cycleMonthsInPhase} เดือน)
              </span>
            </div>
            <p className="text-xs text-slate-300">{econ.indicators.cycleTriggerReasonThai}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-white/10 text-xs font-mono tabular-nums">
              <div>สุขภาพเศรษฐกิจ: {econ.indicators.economicHealth}/100</div>
              <div>ดัชนีค่าจ้าง: {econ.indicators.wageIndex}</div>
              <div>เงินเฟ้อรายเดือน: {(econ.indicators.inflationRateMonthly * 100).toFixed(2)}%</div>
              <div>ความสมบูรณ์บัญชี: {invariants.valid ? 'ปกติ' : `พบ ${invariants.violations.length} จุด`}</div>
            </div>
          </div>

          {/* Active Shocks */}
          <div className={`rounded-xl border p-4 space-y-2 ${surfaceCls}`}>
            <h3 className="text-sm font-bold text-white">
              เหตุการณ์ช็อกเศรษฐกิจที่ส่งผลอยู่ในปัจจุบัน ({econ.activeShocks.length})
            </h3>
            {econ.activeShocks.length === 0 ? (
              <p className="text-xs text-slate-400">
                ไม่มีวิกฤตช็อกราคาฉับพลัน ตลาดกำลังเคลื่อนไหวตามอุปสงค์-อุปทานและฤดูกาลปกติ
              </p>
            ) : (
              <div className="space-y-2">
                {econ.activeShocks.map((sh) => (
                  <div key={sh.shockId} className={`rounded-lg border p-2.5 text-xs ${subtleBoxCls}`}>
                    <div className="font-semibold text-amber-200">{sh.titleThai}</div>
                    <div className="text-slate-300 mt-0.5">
                      สาเหตุ: {sh.causeThai} · อุปทาน ×{sh.supplyMultiplier.toFixed(2)} · อุปสงค์ ×{sh.demandMultiplier.toFixed(2)} · คงเหลือ {sh.remainingMonths} เดือน
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Latest Monthly Report */}
          {latestReport && (
            <div className={`rounded-xl border p-4 space-y-2 ${surfaceCls}`}>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">
                  รายงานเศรษฐกิจเดือนล่าสุด (เดือนที่ {latestReport.worldMonth} · อายุ {latestReport.ageYears} ปี)
                </h3>
                <span className="text-xs font-mono tabular-nums text-slate-300">
                  เงินสด {fmtNum(latestReport.cashStart)} → {fmtNum(latestReport.cashEnd)} {currencyUnit}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono tabular-nums">
                <div>กำไรสุทธิธุรกิจ: {fmtNum(latestReport.businessNetProfit)}</div>
                <div>ปันผลธุรกิจ: +{fmtNum(latestReport.businessDividends)}</div>
                <div>กำไรขนส่งข้ามเมือง: {fmtNum(latestReport.tradeNetProfit)}</div>
                <div>ภาษีจ่ายจริง: -{fmtNum(latestReport.taxesPaid)}</div>
              </div>
              {latestReport.highlightsThai.length > 0 && (
                <ul className="text-xs text-slate-300 list-disc pl-4 space-y-0.5 pt-1">
                  {latestReport.highlightsThai.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: MARKET & REAL PRICE HISTORY CHART                          */}
      {/* ================================================================= */}
      {subTab === 'MARKET' && (
        <div className="space-y-3">
          {/* Region & Filter Controls */}
          <div className={`rounded-xl border p-3.5 space-y-3 ${surfaceCls}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-300 mr-1">ภูมิภาคตลาด:</span>
                {regions.map((r) => (
                  <button
                    key={r.regionId}
                    type="button"
                    onClick={() => onSetMarketRegion?.(r.regionId)}
                    className={`px-2.5 py-1 rounded-lg text-xs border transition-colors ${
                      r.regionId === activeRegion?.regionId
                        ? isIsekai
                          ? 'bg-[#7549F8] text-white border-[#7549F8]'
                          : 'bg-[#27E5FF] text-slate-950 border-[#27E5FF] font-semibold'
                        : 'bg-white/5 text-slate-200 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {r.regionNameThai}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
                <label className="text-slate-300">จำนวนซื้อ/ขาย:</label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={tradeQty}
                  onChange={(e) => setTradeQty(Math.max(1, Number(e.target.value) || 1))}
                  className="w-16 rounded-md border border-white/20 bg-black/30 px-2 py-1 text-right text-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                placeholder="ค้นหาชื่อสินค้า..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 min-w-[160px] rounded-lg border border-white/15 bg-black/25 px-3 py-1.5 text-xs text-white placeholder:text-slate-400"
              />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as CommodityCategory | 'ALL')}
                className="rounded-lg border border-white/15 bg-[#0f172a] px-2.5 py-1.5 text-xs text-white"
              >
                {(Object.keys(CATEGORY_LABELS) as (CommodityCategory | 'ALL')[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>

            {activeRegion && (
              <div className="text-[11px] text-slate-300 font-mono tabular-nums">
                ดัชนีอุปสงค์ท้องถิ่น ×{activeRegion.localDemandIndex.toFixed(2)} · อัตราภาษีการค้า {(activeRegion.taxRate * 100).toFixed(0)}% · ศุลกากร {(activeRegion.tariffRate * 100).toFixed(0)}% · ความผันผวนจากราคาซื้อ-ขายมี Spread ป้องกันการปั่นกำไรในร้านเดิม
              </div>
            )}
          </div>

          {/* Real SVG Price History Chart */}
          {inspectedMarketItem && inspectedCommodityId && (
            <div className={`rounded-xl border p-3.5 space-y-2 ${surfaceCls}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-semibold text-white">
                  ประวัติราคาตลาดจริง — {COMMODITY_BY_ID[inspectedCommodityId]?.nameThai}
                </div>
                <div className="flex items-center gap-1">
                  {([6, 12, 36] as const).map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => setChartTimeframe(tf)}
                      className={`px-2 py-0.5 rounded text-[11px] border ${
                        chartTimeframe === tf
                          ? isIsekai
                            ? 'bg-[#7549F8] text-white border-[#7549F8]'
                            : 'bg-[#27E5FF] text-slate-950 border-[#27E5FF] font-semibold'
                          : 'bg-white/5 text-slate-300 border-white/10'
                      }`}
                    >
                      {tf} เดือน
                    </button>
                  ))}
                </div>
              </div>
              <RealPriceHistoryChart
                points={inspectedMarketItem.priceHistory}
                timeframeMonths={chartTimeframe}
                basePrice={inspectedMarketItem.basePrice}
                isIsekai={isIsekai}
                commodityName={COMMODITY_BY_ID[inspectedCommodityId]?.nameThai || inspectedCommodityId}
              />
            </div>
          )}

          {/* Commodities Table */}
          <div className={`rounded-xl border overflow-hidden ${surfaceCls}`}>
            <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-black/60 text-slate-300 border-b border-white/10">
                  <tr>
                    <th className="py-2 px-3">สินค้า</th>
                    <th className="py-2 px-2 text-right">สต็อกตลาด</th>
                    <th className="py-2 px-2 text-right">ร้านขาย (เราซื้อ)</th>
                    <th className="py-2 px-2 text-right">ร้านรับซื้อ (เราขาย)</th>
                    <th className="py-2 px-2 text-right">ในคลังเรา</th>
                    <th className="py-2 px-3 text-right">ซื้อ / ขาย</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 font-mono tabular-nums">
                  {filteredMarketItems.map(({ def, market }) => {
                    if (!market) return null;
                    const held = econ.playerCommodityInventory[def.id] || 0;
                    const diffPct = Math.round(((market.currentPrice - market.basePrice) / Math.max(1, market.basePrice)) * 100);
                    const isSelected = inspectedCommodityId === def.id;
                    return (
                      <tr
                        key={def.id}
                        onClick={() => setSelectedCommodityId(def.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-white/10' : 'hover:bg-white/5'
                        }`}
                      >
                        <td className="py-2 px-3 font-sans">
                          <div className="font-semibold text-white">{def.nameThai}</div>
                          <div className="text-[11px] text-slate-400">
                            {CATEGORY_LABELS[def.category]} · ฐาน {fmtNum(def.basePrice)} ({diffPct >= 0 ? `+${diffPct}%` : `${diffPct}%`})
                            {market.shortageLevel === 'SHORTAGE' || market.shortageLevel === 'OUT_OF_STOCK'
                              ? ' · ขาดตลาด'
                              : ''}
                          </div>
                        </td>
                        <td className="py-2 px-2 text-right text-slate-200">
                          {fmtNum(market.inventoryQuantity)}
                        </td>
                        <td className="py-2 px-2 text-right text-amber-200 font-semibold">
                          {fmtNum(market.merchantSellPrice)} {currencyUnit}
                        </td>
                        <td className="py-2 px-2 text-right text-emerald-300">
                          {fmtNum(market.merchantBuyPrice)} {currencyUnit}
                        </td>
                        <td className="py-2 px-2 text-right text-white">{fmtNum(held)}</td>
                        <td className="py-2 px-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            disabled={ageYears < 12 || market.inventoryQuantity <= 0}
                            onClick={(e) => {
                              e.stopPropagation();
                              onBuyCommodity?.(def.id, tradeQty, activeRegion?.regionId);
                            }}
                            className="px-2 py-1 rounded text-[11px] bg-emerald-600/80 hover:bg-emerald-500 disabled:opacity-35 text-white mr-1"
                          >
                            ซื้อ {tradeQty}
                          </button>
                          <button
                            type="button"
                            disabled={ageYears < 12 || held <= 0}
                            onClick={(e) => {
                              e.stopPropagation();
                              onSellCommodity?.(def.id, Math.min(tradeQty, held), activeRegion?.regionId);
                            }}
                            className="px-2 py-1 rounded text-[11px] bg-amber-600/80 hover:bg-amber-500 disabled:opacity-35 text-white"
                          >
                            ขาย
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: BUSINESS & INDUSTRY                                        */}
      {/* ================================================================= */}
      {subTab === 'BUSINESS' && (
        <div className="space-y-3">
          {/* Owned Businesses */}
          <div className={`rounded-xl border p-4 space-y-3 ${surfaceCls}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">
                กิจการในความดูแลของคุณ ({ownedBusinesses.length})
              </h3>
              <span className="text-xs text-slate-300 font-mono tabular-nums">
                มูลค่าหุ้นกิจการรวม: {fmtNum(pf?.businessHoldingsValue || 0)} {currencyUnit}
              </span>
            </div>

            {ownedBusinesses.length === 0 ? (
              <p className="text-xs text-slate-400">
                คุณยังไม่ได้ก่อตั้งธุรกิจ เลือกอุตสาหกรรมด้านล่างเพื่อจดทะเบียนกิจการแรกของคุณ (ต้องมีอายุ ≥ 18 ปี)
              </p>
            ) : (
              <div className="space-y-2.5">
                {ownedBusinesses.map((biz) => {
                  const ext = econ.businessProfiles[biz.id];
                  const stageLabel = ext
                    ? LIFECYCLE_STAGE_LABELS_TH[ext.lifecycleStage]
                    : biz.status;
                  return (
                    <div key={biz.id} className={`rounded-lg border p-3 space-y-2 ${subtleBoxCls}`}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <div className="font-bold text-sm text-white">
                            {biz.name} (Lv.{biz.businessLevel})
                          </div>
                          <div className="text-[11px] text-slate-300">
                            สถานะ: {stageLabel} · ถือหุ้น {biz.playerOwnershipPct}% · พนักงาน {biz.employees} คน · ชื่อเสียง {biz.reputation}/100
                          </div>
                        </div>
                        <div className="text-right text-xs font-mono tabular-nums">
                          <div className="text-emerald-300">
                            เงินสดกิจการ {fmtNum(biz.cash)} {currencyUnit}
                          </div>
                          <div className="text-slate-300">
                            ทรัพย์สิน {fmtNum(biz.assets)} · หนี้กิจการ {fmtNum(ext?.businessDebt || 0)}
                          </div>
                        </div>
                      </div>

                      {/* Real Accounting Breakdown */}
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-[11px] font-mono tabular-nums border-t border-white/10 pt-2">
                        <div>รายรับ: {fmtNum(biz.monthlyRevenue)}</div>
                        <div>COGS: -{fmtNum(ext?.lastMonthCogs || 0)}</div>
                        <div>OpEx: -{fmtNum(ext?.lastMonthOpEx || biz.monthlyOperatingCosts)}</div>
                        <div>ภาษี: -{fmtNum(ext?.lastMonthTax || 0)}</div>
                        <div className={biz.lastOperatingProfit >= 0 ? 'text-emerald-300 font-semibold' : 'text-rose-300 font-semibold'}>
                          กำไรสุทธิ: {fmtNum(biz.lastOperatingProfit)}
                        </div>
                      </div>

                      {/* Controls: Strategy, NPC Manager Delegation, Expansion */}
                      {biz.status !== 'BANKRUPT' && (
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10 text-xs">
                          <select
                            value={ext?.strategy || 'BALANCED'}
                            onChange={(e) =>
                              onSetBusinessStrategy?.(biz.id, e.target.value as BusinessStrategyType)
                            }
                            className="rounded-md border border-white/15 bg-[#0f172a] px-2 py-1 text-xs text-white"
                          >
                            {ALL_STRATEGIES.map((st) => (
                              <option key={st} value={st}>
                                กลยุทธ์: {BUSINESS_STRATEGY_LABELS_TH[st]}
                              </option>
                            ))}
                          </select>

                          <select
                            value={ext?.managerNpcId || ''}
                            onChange={(e) =>
                              onAssignBusinessManager?.(biz.id, e.target.value || null)
                            }
                            className="rounded-md border border-white/15 bg-[#0f172a] px-2 py-1 text-xs text-white"
                          >
                            <option value="">บริหารด้วยตนเอง (ไม่ตั้งผู้จัดการ)</option>
                            {eligibleManagers.map((npc) => (
                              <option key={npc.id} value={npc.id}>
                                ผู้จัดการ: {npc.name} (INT {Math.floor(npc.stats.int)})
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() => onExpandIndustryBusiness?.(biz.id, 350)}
                            className={`px-2.5 py-1 rounded-md text-xs ${accentBtnCls}`}
                          >
                            ขยายกิจการ (+350 {currencyUnit})
                          </button>

                          {ext?.managerNpcId && (
                            <span className="text-[11px] text-emerald-300">
                              ดูแลโดย {ext.managerNpcName} (ทำงานต่อเนื่องแม้คุณเปลี่ยน Focus)
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Holding Groups */}
          {ownedBusinesses.filter((b) => b.status !== 'BANKRUPT').length >= 2 && (
            <div className={`rounded-xl border p-4 space-y-2.5 ${surfaceCls}`}>
              <h3 className="text-sm font-bold text-white">
                จัดตั้งกลุ่มธุรกิจ / Holding Group ({econ.holdingGroups.length})
              </h3>
              <div className="flex flex-wrap gap-2 items-center text-xs">
                <input
                  type="text"
                  placeholder="ชื่อกลุ่มบริษัทโฮลดิ้ง..."
                  value={holdingName}
                  onChange={(e) => setHoldingName(e.target.value)}
                  className="flex-1 min-w-[180px] rounded-lg border border-white/15 bg-black/25 px-3 py-1.5 text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    const targets =
                      selectedSubBizIds.length >= 2
                        ? selectedSubBizIds
                        : ownedBusinesses
                            .filter((b) => b.status !== 'BANKRUPT')
                            .slice(0, 2)
                            .map((b) => b.id);
                    onCreateHoldingGroup?.(
                      holdingName || `กลุ่มธุรกิจ ${state.character.name}`,
                      targets
                    );
                    setHoldingName('');
                  }}
                  className={`px-3 py-1.5 rounded-lg ${accentBtnCls}`}
                >
                  ก่อตั้ง Holding Group
                </button>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                {ownedBusinesses
                  .filter((b) => b.status !== 'BANKRUPT')
                  .map((b) => {
                    const checked = selectedSubBizIds.includes(b.id);
                    return (
                      <label key={b.id} className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setSelectedSubBizIds((prev) =>
                              e.target.checked ? [...prev, b.id] : prev.filter((x) => x !== b.id)
                            )
                          }
                        />
                        <span>{b.name}</span>
                      </label>
                    );
                  })}
              </div>
              {econ.holdingGroups.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-white/10 text-xs">
                  {econ.holdingGroups.map((hg) => (
                    <div key={hg.holdingId} className="text-slate-200">
                      {hg.nameThai} · บริษัทลูก {hg.subsidiaryBusinessIds.length} แห่ง · ชื่อเสียงเครือ {hg.reputation}/100
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Industry Founding Catalog */}
          <div className={`rounded-xl border p-4 space-y-3 ${surfaceCls}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white">
                ก่อตั้งกิจการอุตสาหกรรมใหม่ ({accessibleIndustries.length} อุตสาหกรรม)
              </h3>
              <input
                type="text"
                placeholder="ตั้งชื่อกิจการ (ไม่บังคับ)..."
                value={newBizName}
                onChange={(e) => setNewBizName(e.target.value)}
                className="rounded-lg border border-white/15 bg-black/25 px-2.5 py-1 text-xs text-white"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {accessibleIndustries.map((ind) => (
                <div key={ind.id} className={`rounded-lg border p-3 flex flex-col justify-between gap-2 ${subtleBoxCls}`}>
                  <div>
                    <div className="font-semibold text-sm text-white">{ind.nameThai}</div>
                    <div className="text-[11px] text-slate-300 mt-0.5">{ind.descriptionThai}</div>
                    <div className="text-[11px] text-slate-300 mt-1.5 font-mono tabular-nums">
                      ทุนจดทะเบียน {fmtNum(ind.minStartupCapital)} {currencyUnit} · ต้นทุนฐาน {fmtNum(ind.baseMonthlyOpEx)}/ด. · INT ≥ {ind.minIntRequired}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={ageYears < 18}
                    onClick={() => {
                      onFoundIndustryBusiness?.(
                        ind.id,
                        newBizName.trim() || undefined,
                        activeRegion?.regionId,
                        100
                      );
                      setNewBizName('');
                    }}
                    className={`w-full py-1.5 rounded-lg text-xs disabled:opacity-35 ${accentBtnCls}`}
                  >
                    จดทะเบียนกิจการ ({fmtNum(ind.minStartupCapital)} {currencyUnit})
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Autonomous NPC Competitors */}
          <div className={`rounded-xl border p-4 space-y-2 ${surfaceCls}`}>
            <h3 className="text-sm font-bold text-white">คู่แข่งภาคเอกชนในตลาด (Autonomous NPC Competitors)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {econ.npcCompetitors.map((comp) => (
                <div key={comp.businessId} className={`rounded-lg border p-2.5 ${subtleBoxCls}`}>
                  <div className="font-semibold text-white">{comp.nameThai}</div>
                  <div className="text-[11px] text-slate-300 font-mono tabular-nums mt-0.5">
                    ทุน {fmtNum(comp.capital)} {currencyUnit} · ส่วนแบ่ง {comp.marketSharePct}% · กลยุทธ์ {BUSINESS_STRATEGY_LABELS_TH[comp.strategy]}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 4: PRODUCTION, RESOURCES & ECONOMIC RESEARCH                  */}
      {/* ================================================================= */}
      {subTab === 'PRODUCTION' && (
        <div className="space-y-3">
          {/* Player Commodity Inventory */}
          <div className={`rounded-xl border p-4 space-y-2 ${surfaceCls}`}>
            <h3 className="text-sm font-bold text-white">
              คลังสินค้าวัตถุดิบและผลิตภัณฑ์ของคุณ ({inventoryEntries.length} รายการ)
            </h3>
            {inventoryEntries.length === 0 ? (
              <p className="text-xs text-slate-400">
                ยังไม่มีสินค้าในคลัง ซื้อวัตถุดิบจากแท็บ "ตลาดและราคา" เพื่อนำมาผลิตแปรรูปหรือส่งค้าขายข้ามภูมิภาค
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-mono tabular-nums">
                {inventoryEntries.map(([cid, qty]) => (
                  <div key={cid} className={`rounded-lg border px-2.5 py-2 ${subtleBoxCls}`}>
                    <div className="font-sans font-semibold text-white truncate">
                      {COMMODITY_BY_ID[cid]?.nameThai || cid}
                    </div>
                    <div className="text-emerald-300">คงเหลือ {fmtNum(qty)} หน่วย</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Production Recipes */}
          <div className={`rounded-xl border p-4 space-y-2.5 ${surfaceCls}`}>
            <h3 className="text-sm font-bold text-white">
              สูตรการผลิตและแปรรูป ({accessibleRecipes.length} สูตร)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {accessibleRecipes.map((rec) => {
                const canCraft = rec.inputs.every(
                  (inp) => (econ.playerCommodityInventory[inp.commodityId] || 0) >= inp.quantity
                );
                return (
                  <div key={rec.id} className={`rounded-lg border p-3 space-y-1.5 text-xs ${subtleBoxCls}`}>
                    <div className="font-semibold text-white">{rec.nameThai}</div>
                    <div className="text-[11px] text-slate-300">{rec.descriptionThai}</div>
                    <div className="text-[11px] text-slate-200 font-mono tabular-nums">
                      วัตถุดิบ:{' '}
                      {rec.inputs
                        .map((i) => {
                          const have = econ.playerCommodityInventory[i.commodityId] || 0;
                          return `${COMMODITY_BY_ID[i.commodityId]?.nameThai || i.commodityId} (${have}/${i.quantity})`;
                        })
                        .join(' + ')}
                    </div>
                    <div className="text-[11px] text-emerald-300 font-mono tabular-nums">
                      ผลผลิต:{' '}
                      {rec.outputs
                        .map((o) => `${COMMODITY_BY_ID[o.commodityId]?.nameThai || o.commodityId} ×${o.quantity}`)
                        .join(', ')}{' '}
                      · ค่าดำเนินการ {fmtNum(rec.laborCost + rec.energyOrManaCost)} {currencyUnit}
                    </div>
                    <button
                      type="button"
                      disabled={ageYears < 15 || !canCraft}
                      onClick={() => onRunProductionRecipe?.(rec.id, 1)}
                      className={`w-full py-1.5 rounded-lg text-xs disabled:opacity-35 ${accentBtnCls}`}
                    >
                      สั่งผลิต 1 รอบ
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Resource Sources Scarcity & Reserves */}
          <div className={`rounded-xl border p-4 space-y-2 ${surfaceCls}`}>
            <h3 className="text-sm font-bold text-white">
              แหล่งทรัพยากรและความขาดแคลน ({econ.resourceSources.length} แหล่ง)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {econ.resourceSources
                .filter((s) => !s.requiresPostFirstGate || state.world.firstGateOpened)
                .map((src) => {
                  const pct = Math.round((src.remainingReserve / Math.max(1, src.maxCapacity)) * 100);
                  const typeLabel =
                    src.sourceType === 'RENEWABLE'
                      ? 'ฟื้นฟูได้'
                      : src.sourceType === 'NON_RENEWABLE'
                      ? 'ใช้แล้วหมดไป'
                      : 'อิงดันเจี้ยน/เกต';
                  return (
                    <div key={src.sourceId} className={`rounded-lg border p-2.5 ${subtleBoxCls}`}>
                      <div className="flex justify-between gap-2">
                        <span className="font-semibold text-white">{src.nameThai}</span>
                        <span className="font-mono tabular-nums text-slate-300">
                          {src.active ? `${pct}%` : 'หยุดทำงาน'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-300 mt-0.5 font-mono tabular-nums">
                        ประเภท: {typeLabel} · คงเหลือ {fmtNum(src.remainingReserve)}/{fmtNum(src.maxCapacity)} · ผลผลิต {src.monthlyOutputRate}/เดือน
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Economic Research Projects */}
          <div className={`rounded-xl border p-4 space-y-2.5 ${surfaceCls}`}>
            <h3 className="text-sm font-bold text-white">
              โครงการวิจัยเศรษฐกิจและนวัตกรรม (สำเร็จแล้ว {econ.completedResearchIds.length}/{accessibleResearch.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {accessibleResearch.map((proj) => {
                const completed = econ.completedResearchIds.includes(proj.projectId);
                const activeRec = econ.researchProjects.find(
                  (p) => p.projectId === proj.projectId && p.status === 'IN_PROGRESS'
                );
                return (
                  <div key={proj.projectId} className={`rounded-lg border p-3 space-y-1.5 ${subtleBoxCls}`}>
                    <div className="font-semibold text-white">{proj.nameThai}</div>
                    <div className="text-[11px] text-slate-300">{proj.descriptionThai}</div>
                    <div className="text-[11px] text-amber-200">
                      ผลกระทบระดับโลก: {proj.worldAdoptionEffectThai}
                    </div>
                    <div className="text-[11px] text-slate-300 font-mono tabular-nums">
                      งบ {fmtNum(proj.costTotal)} {currencyUnit} · {proj.durationMonths} เดือน · INT ≥ {proj.minInt} · ประสิทธิภาพ +{proj.productionEfficiencyBonusPct}%
                    </div>
                    {completed ? (
                      <div className="text-[11px] font-semibold text-emerald-300">
                        วิจัยสำเร็จแล้วและกำลังส่งผลระดับเศรษฐกิจ
                      </div>
                    ) : activeRec ? (
                      <div className="text-[11px] font-mono tabular-nums text-sky-300">
                        กำลังวิจัย: {activeRec.monthsSpent}/{activeRec.durationMonths} เดือน ({activeRec.progressPct}%)
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={ageYears < 16}
                        onClick={() => onStartResearchProject?.(proj.projectId)}
                        className={`w-full py-1.5 rounded-lg text-xs disabled:opacity-35 ${accentBtnCls}`}
                      >
                        เริ่มโครงการวิจัย ({fmtNum(proj.costTotal)} {currencyUnit})
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 5: TRADE ROUTES & IN-TRANSIT SHIPMENTS                        */}
      {/* ================================================================= */}
      {subTab === 'TRADE' && (
        <div className="space-y-3">
          {/* Dispatch Shipment Form */}
          <div className={`rounded-xl border p-4 space-y-3 ${surfaceCls}`}>
            <h3 className="text-sm font-bold text-white">จัดส่งสินค้าค้าขายข้ามภูมิภาค (Inter-Regional Shipment)</h3>
            <p className="text-xs text-slate-300">
              สินค้าจะถูกหักออกจากคลังของคุณทันทีเมื่อปล่อยขบวน และจะถูกคำนวณกำไร-ภาษีศุลกากรเข้าบัญชีเพียงครั้งเดียวเมื่อขบวนเดินทางถึงเมืองปลายทาง
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
              <select
                value={shipCommodityId}
                onChange={(e) => setShipCommodityId(e.target.value)}
                className="rounded-lg border border-white/15 bg-[#0f172a] px-2.5 py-2 text-white"
              >
                <option value="">เลือกสินค้าในคลัง...</option>
                {inventoryEntries.map(([cid, qty]) => (
                  <option key={cid} value={cid}>
                    {COMMODITY_BY_ID[cid]?.nameThai || cid} (มี {qty})
                  </option>
                ))}
              </select>

              <select
                value={shipRouteId}
                onChange={(e) => setShipRouteId(e.target.value)}
                className="rounded-lg border border-white/15 bg-[#0f172a] px-2.5 py-2 text-white"
              >
                <option value="">เลือกเส้นทางขนส่ง...</option>
                {econ.tradeRoutes.map((rt) => (
                  <option key={rt.routeId} value={rt.routeId}>
                    {rt.nameThai} ({rt.distanceMonths} เดือน)
                  </option>
                ))}
              </select>

              <input
                type="number"
                min={1}
                value={shipQty}
                onChange={(e) => setShipQty(Math.max(1, Number(e.target.value) || 1))}
                className="rounded-lg border border-white/15 bg-black/30 px-3 py-2 text-white font-mono tabular-nums"
              />

              <button
                type="button"
                disabled={ageYears < 15 || !shipCommodityId || !shipRouteId}
                onClick={() => {
                  onDispatchShipment?.(shipCommodityId, shipQty, shipRouteId);
                }}
                className={`rounded-lg px-3 py-2 text-xs disabled:opacity-35 ${accentBtnCls}`}
              >
                ปล่อยขบวนขนส่ง
              </button>
            </div>
          </div>

          {/* Trade Routes Directory */}
          <div className={`rounded-xl border p-4 space-y-2 ${surfaceCls}`}>
            <h3 className="text-sm font-bold text-white">เส้นทางการค้าระหว่างภูมิภาค ({econ.tradeRoutes.length})</h3>
            <div className="space-y-2 text-xs">
              {econ.tradeRoutes.map((rt) => (
                <div key={rt.routeId} className={`rounded-lg border p-2.5 flex flex-wrap justify-between gap-2 ${subtleBoxCls}`}>
                  <div>
                    <div className="font-semibold text-white">{rt.nameThai}</div>
                    <div className="text-[11px] text-slate-300 font-mono tabular-nums">
                      ระยะเวลา {rt.distanceMonths} เดือน · ค่าขนส่ง {rt.baseTransportCostPerUnit} {currencyUnit}/หน่วย · ความเสี่ยง {(rt.riskRate * 100).toFixed(0)}%
                    </div>
                  </div>
                  <div className={`text-xs font-semibold ${rt.status === 'OPEN' ? 'text-emerald-300' : 'text-amber-300'}`}>
                    {rt.status === 'OPEN' ? 'เปิดเดินรถปกติ' : 'เส้นทางเสี่ยงสูง'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Active & Historical Shipments */}
          <div className={`rounded-xl border p-4 space-y-2 ${surfaceCls}`}>
            <h3 className="text-sm font-bold text-white">รายการขบวนขนส่ง ({econ.shipments.length})</h3>
            {econ.shipments.length === 0 ? (
              <p className="text-xs text-slate-400">ยังไม่มีประวัติการส่งสินค้าข้ามภูมิภาค</p>
            ) : (
              <div className="space-y-2 text-xs font-mono tabular-nums">
                {econ.shipments.slice(0, 15).map((sh) => (
                  <div key={sh.shipmentId} className={`rounded-lg border p-2.5 ${subtleBoxCls}`}>
                    <div className="flex justify-between gap-2 font-sans">
                      <span className="font-semibold text-white">
                        {COMMODITY_BY_ID[sh.commodityId]?.nameThai || sh.commodityId} ×{sh.quantitySent}
                      </span>
                      <span className="text-amber-200">{sh.status}</span>
                    </div>
                    <div className="text-[11px] text-slate-300 mt-0.5">
                      ถึงเดือนที่ {sh.arrivedMonth ?? sh.expectedArrivalMonth} · ค่าขนส่ง -{fmtNum(sh.transportCostPaid)} · ศุลกากร -{fmtNum(sh.tariffPaid)}
                      {sh.realizedRevenue > 0
                        ? ` · รายรับปลายทาง +${fmtNum(sh.realizedRevenue)} ${currencyUnit}`
                        : ''}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Long-Term Trade Contracts */}
          <div className={`rounded-xl border p-4 space-y-3 ${surfaceCls}`}>
            <h3 className="text-sm font-bold text-white">
              สัญญาจัดส่งสินค้าระยะยาว ({econ.tradeContracts.filter((c) => c.status === 'ACTIVE').length} สัญญาที่ใช้งาน)
            </h3>
            <p className="text-xs text-slate-300">
              ลงนามส่งมอบสินค้าคงที่รายเดือนในราคาที่ตกลงล่วงหน้า ระบบจะหักสต็อกจากคลังของคุณอัตโนมัติทุกเดือน (หากสินค้าไม่พอส่งมอบจะถือว่าผิดสัญญาและเสียค่าปรับ)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
              <select
                value={contractCommodityId}
                onChange={(e) => setContractCommodityId(e.target.value)}
                className="rounded-lg border border-white/15 bg-[#0f172a] px-2.5 py-2 text-white"
              >
                <option value="">เลือกสินค้าตามสัญญา...</option>
                {accessibleCommodities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameThai} (คลัง {econ.playerCommodityInventory[c.id] || 0})
                  </option>
                ))}
              </select>

              <select
                value={contractRegionId || activeRegion?.regionId || ''}
                onChange={(e) => setContractRegionId(e.target.value)}
                className="rounded-lg border border-white/15 bg-[#0f172a] px-2.5 py-2 text-white"
              >
                {regions.map((r) => (
                  <option key={r.regionId} value={r.regionId}>
                    ตลาด: {r.regionNameThai}
                  </option>
                ))}
              </select>

              <input
                type="number"
                min={1}
                max={200}
                value={contractQtyPerMonth}
                onChange={(e) => setContractQtyPerMonth(Math.max(1, Math.min(200, Number(e.target.value) || 1)))}
                placeholder="หน่วย/เดือน"
                className="rounded-lg border border-white/15 bg-black/30 px-2.5 py-2 text-white font-mono tabular-nums"
              />

              <select
                value={contractDurationMonths}
                onChange={(e) => setContractDurationMonths(Number(e.target.value))}
                className="rounded-lg border border-white/15 bg-[#0f172a] px-2.5 py-2 text-white font-mono tabular-nums"
              >
                <option value={3}>สัญญา 3 เดือน</option>
                <option value={6}>สัญญา 6 เดือน</option>
                <option value={12}>สัญญา 12 เดือน</option>
              </select>

              <button
                type="button"
                disabled={ageYears < 18 || !contractCommodityId}
                onClick={() => {
                  onCreateTradeContract?.(
                    contractCommodityId,
                    contractQtyPerMonth,
                    contractDurationMonths,
                    contractRegionId || activeRegion?.regionId
                  );
                }}
                className={`rounded-lg px-3 py-2 text-xs disabled:opacity-35 ${accentBtnCls}`}
              >
                ลงนามสัญญา
              </button>
            </div>

            {econ.tradeContracts.length === 0 ? (
              <p className="text-xs text-slate-400">ยังไม่มีสัญญาจัดส่งสินค้าระยะยาว (ต้องมีอายุ ≥ 18 ปี)</p>
            ) : (
              <div className="space-y-2 text-xs">
                {econ.tradeContracts.slice(0, 12).map((tc) => {
                  const statusLabel =
                    tc.status === 'ACTIVE'
                      ? 'กำลังส่งมอบ'
                      : tc.status === 'COMPLETED'
                      ? 'ปิดสัญญาสำเร็จ'
                      : tc.status === 'BREACHED'
                      ? 'ผิดสัญญา'
                      : 'ยกเลิกแล้ว';
                  const statusColor =
                    tc.status === 'ACTIVE'
                      ? 'text-sky-300'
                      : tc.status === 'COMPLETED'
                      ? 'text-emerald-300'
                      : tc.status === 'BREACHED'
                      ? 'text-rose-300'
                      : 'text-slate-400';
                  return (
                    <div
                      key={tc.contractId}
                      className={`rounded-lg border p-2.5 flex flex-wrap items-center justify-between gap-2 ${subtleBoxCls}`}
                    >
                      <div>
                        <div className="font-semibold text-white">
                          {COMMODITY_BY_ID[tc.commodityId]?.nameThai || tc.commodityId} · {tc.quantityPerMonth} หน่วย/เดือน × {fmtNum(tc.agreedUnitPrice)} {currencyUnit}
                        </div>
                        <div className="text-[11px] text-slate-300 font-mono tabular-nums">
                          คู่สัญญา: {tc.counterpartyNameThai} · ส่งมอบแล้ว {tc.totalDelivered} หน่วย · เหลือ {tc.remainingMonths} เดือน
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-semibold ${statusColor}`}>{statusLabel}</span>
                        {tc.status === 'ACTIVE' && (
                          <button
                            type="button"
                            onClick={() => onCancelTradeContract?.(tc.contractId)}
                            className="px-2 py-1 rounded text-[11px] bg-rose-700/70 hover:bg-rose-600 text-white"
                          >
                            ยกเลิก
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 6: BANKING, LOANS & INVESTMENTS                               */}
      {/* ================================================================= */}
      {subTab === 'INVESTMENTS' && (
        <div className="space-y-3">
          {/* Lore-Appropriate Banking */}
          <div className={`rounded-xl border p-4 space-y-3 ${surfaceCls}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white">{econ.bankAccount.institutionNameThai}</h3>
                <p className="text-xs text-slate-300 font-mono tabular-nums">
                  ยอดเงินฝาก {fmtNum(econ.bankAccount.balance)} {currencyUnit} · ดอกเบี้ยรับ {(econ.bankAccount.monthlyInterestRate * 100).toFixed(2)}%/เดือน · ดอกเบี้ยสะสม +{fmtNum(econ.bankAccount.totalInterestEarned)}
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <input
                  type="number"
                  min={10}
                  value={bankAmount}
                  onChange={(e) => setBankAmount(Math.max(10, Number(e.target.value) || 10))}
                  className="w-24 rounded-lg border border-white/15 bg-black/30 px-2.5 py-1.5 text-right text-white font-mono tabular-nums"
                />
                <button
                  type="button"
                  onClick={() => onDepositToBank?.(bankAmount)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
                >
                  ฝากเงิน
                </button>
                <button
                  type="button"
                  onClick={() => onWithdrawFromBank?.(bankAmount)}
                  className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-semibold"
                >
                  ถอนเงิน
                </button>
              </div>
            </div>
          </div>

          {/* Loans & Debt Repayment */}
          <div className={`rounded-xl border p-4 space-y-3 ${surfaceCls}`}>
            <h3 className="text-sm font-bold text-white">สินเชื่อธุรกิจและภาระหนี้สิน</h3>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <input
                type="number"
                min={100}
                step={100}
                value={loanAmount}
                onChange={(e) => setLoanAmount(Math.max(100, Number(e.target.value) || 100))}
                className="w-28 rounded-lg border border-white/15 bg-black/30 px-2.5 py-1.5 text-white font-mono tabular-nums"
              />
              <select
                value={loanTerm}
                onChange={(e) => setLoanTerm(Number(e.target.value))}
                className="rounded-lg border border-white/15 bg-[#0f172a] px-2.5 py-1.5 text-white"
              >
                <option value={12}>ผ่อน 12 เดือน</option>
                <option value={24}>ผ่อน 24 เดือน</option>
                <option value={36}>ผ่อน 36 เดือน</option>
              </select>
              <button
                type="button"
                disabled={ageYears < 18}
                onClick={() => onApplyForEconomyLoan?.(loanAmount, loanTerm, 'สินเชื่อขยายทุนและธุรกิจ')}
                className={`px-3 py-1.5 rounded-lg disabled:opacity-35 ${accentBtnCls}`}
              >
                ยื่นขอสินเชื่อ (เงินกู้ไม่นับเป็นรายได้)
              </button>
            </div>

            {(state.debts || []).filter((d) => d.status !== 'PAID_OFF').length > 0 && (
              <div className="space-y-2 pt-2 border-t border-white/10 text-xs font-mono tabular-nums">
                {(state.debts || [])
                  .filter((d) => d.status !== 'PAID_OFF')
                  .map((debt) => (
                    <div key={debt.id} className={`rounded-lg border p-2.5 flex flex-wrap items-center justify-between gap-2 ${subtleBoxCls}`}>
                      <div>
                        <div className="font-sans font-semibold text-white">{debt.name}</div>
                        <div className="text-[11px] text-slate-300">
                          คงเหลือ {fmtNum(debt.remainingBalance)} {currencyUnit} · ค่างวด {fmtNum(debt.monthlyPayment)}/เดือน · สถานะ {debt.status}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRepayEconomyDebt?.(debt.id, Math.min(debt.remainingBalance, 250))}
                        className="px-2.5 py-1 rounded bg-emerald-600/80 hover:bg-emerald-500 text-white font-sans"
                      >
                        โปะหนี้ 250
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Investment Portfolio & Venture Opportunities */}
          <div className={`rounded-xl border p-4 space-y-3 ${surfaceCls}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white">พอร์ตการลงทุนและร่วมทุน (Ownership ≤ 100%)</h3>
              <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
                <label className="text-slate-300">สัดส่วนที่ต้องการซื้อ (%):</label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={venturePct}
                  onChange={(e) => setVenturePct(Math.max(1, Math.min(50, Number(e.target.value) || 5)))}
                  className="w-16 rounded border border-white/15 bg-black/30 px-2 py-1 text-right text-white"
                />
              </div>
            </div>

            {econ.investments.filter((i) => i.status === 'ACTIVE').length > 0 && (
              <div className="space-y-2 text-xs font-mono tabular-nums">
                {econ.investments
                  .filter((i) => i.status === 'ACTIVE')
                  .map((inv) => (
                    <div key={inv.investmentId} className={`rounded-lg border p-2.5 flex flex-wrap justify-between items-center gap-2 ${subtleBoxCls}`}>
                      <div>
                        <div className="font-sans font-semibold text-white">
                          {inv.targetNameThai} ({inv.ownershipPct}%)
                        </div>
                        <div className="text-[11px] text-slate-300">
                          ต้นทุน {fmtNum(inv.costBasis)} · มูลค่าปัจจุบัน {fmtNum(inv.currentValuation)} · ปันผลสะสม +{fmtNum(inv.totalDividendsReceived)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDivestInvestment?.(inv.investmentId)}
                        className="px-2.5 py-1 rounded bg-amber-600/80 hover:bg-amber-500 text-white font-sans"
                      >
                        ขายคืน
                      </button>
                    </div>
                  ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-white/10 text-xs">
              {ventureOpportunities.map((v) => {
                const cost = Math.max(50, Math.round(v.valuation * (venturePct / 100)));
                return (
                  <div key={v.id} className={`rounded-lg border p-3 flex flex-col justify-between gap-2 ${subtleBoxCls}`}>
                    <div>
                      <div className="font-semibold text-white">{v.nameThai}</div>
                      <div className="text-[11px] text-slate-300 mt-0.5">{v.desc}</div>
                    </div>
                    <button
                      type="button"
                      disabled={ageYears < 18}
                      onClick={() =>
                        onInvestInVenture?.(v.id, v.nameThai, v.targetType, cost, venturePct)
                      }
                      className={`w-full py-1.5 rounded-lg text-xs disabled:opacity-35 ${accentBtnCls}`}
                    >
                      ลงทุนถือหุ้น {venturePct}% ({fmtNum(cost)} {currencyUnit})
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 7: HISTORY, REPORTS & ECONOMIC BUTTERFLY EFFECT               */}
      {/* ================================================================= */}
      {subTab === 'HISTORY' && (
        <div className="space-y-3">
          {/* Butterfly Log */}
          <div className={`rounded-xl border p-4 space-y-2 ${surfaceCls}`}>
            <h3 className="text-sm font-bold text-white">
              บันทึกผลกระทบลูกโซ่ทางเศรษฐกิจ (Economic Butterfly Effect: {econ.economicButterflyLog.length})
            </h3>
            {econ.economicButterflyLog.length === 0 ? (
              <p className="text-xs text-slate-400">
                ยังไม่มีผลกระทบเชิงโครงสร้างระดับโลก (จะบันทึกเมื่อวิจัยเทคโนโลยีสำเร็จ เปิดโครงการใหญ่ หรือเกิดจุดเปลี่ยนเศรษฐกิจ)
              </p>
            ) : (
              <div className="space-y-1.5 text-xs">
                {econ.economicButterflyLog.slice(0, 15).map((b) => (
                  <div key={b.id} className={`rounded-lg border p-2.5 ${subtleBoxCls}`}>
                    <div className="font-semibold text-amber-200">
                      เดือนที่ {b.worldMonth} · {b.titleThai}
                    </div>
                    <div className="text-slate-300 mt-0.5">{b.economicImpactThai}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Monthly Reports Archive */}
          <div className={`rounded-xl border p-4 space-y-2 ${surfaceCls}`}>
            <h3 className="text-sm font-bold text-white">
              รายงานสรุปเศรษฐกิจรายเดือน ({econ.monthlyReports.length} เดือนล่าสุด)
            </h3>
            <div className="overflow-x-auto max-h-60 overflow-y-auto">
              <table className="w-full text-left text-xs font-mono tabular-nums">
                <thead className="sticky top-0 bg-black/60 text-slate-300 border-b border-white/10">
                  <tr>
                    <th className="py-1.5 px-2">เดือน</th>
                    <th className="py-1.5 px-2 text-right">เงินสดปลายเดือน</th>
                    <th className="py-1.5 px-2 text-right">กำไรธุรกิจ</th>
                    <th className="py-1.5 px-2 text-right">ภาษี</th>
                    <th className="py-1.5 px-2 text-right">Net Worth</th>
                    <th className="py-1.5 px-2 text-right">ค่าครองชีพ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {econ.monthlyReports.slice(0, 24).map((rep) => (
                    <tr key={rep.worldMonth}>
                      <td className="py-1.5 px-2">ด.{rep.worldMonth} ({rep.ageYears} ปี)</td>
                      <td className="py-1.5 px-2 text-right">{fmtNum(rep.cashEnd)}</td>
                      <td className={`py-1.5 px-2 text-right ${rep.businessNetProfit >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                        {fmtNum(rep.businessNetProfit)}
                      </td>
                      <td className="py-1.5 px-2 text-right text-amber-200">-{fmtNum(rep.taxesPaid)}</td>
                      <td className="py-1.5 px-2 text-right font-semibold text-white">{fmtNum(rep.netWorth)}</td>
                      <td className="py-1.5 px-2 text-right">{rep.costOfLivingIndex}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Central Transaction Ledger */}
          <div className={`rounded-xl border p-4 space-y-2 ${surfaceCls}`}>
            <h3 className="text-sm font-bold text-white">
              สมุดบัญชีรายการเงินสดกลาง ({(state.transactionLedger || []).length} รายการ)
            </h3>
            <div className="max-h-64 overflow-y-auto divide-y divide-white/10 text-xs">
              {(state.transactionLedger || []).slice(0, 40).map((tx) => (
                <div key={tx.transactionId} className="py-1.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-white truncate">{tx.description || tx.source}</div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      ด.{tx.worldMonth} · {tx.category}
                    </div>
                  </div>
                  <div
                    className={`font-mono tabular-nums font-semibold shrink-0 ${
                      tx.amount >= 0 ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {tx.amount >= 0 ? `+${fmtNum(tx.amount)}` : fmtNum(tx.amount)} {currencyUnit}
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
