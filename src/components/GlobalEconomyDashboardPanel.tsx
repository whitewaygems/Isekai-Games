import React, { useMemo, useState } from 'react';
import { GameState } from '../types/game';
import {
  BusinessStrategyType2,
  EngineCommandType,
} from '../engine2/types';
import { buildGlobalEconomyDashboardReadModel } from '../engine2/economy/GlobalEconomyReadModelsAndTools';
import { GlobalEconomyContentRegistry2 } from '../engine2/packs/EconomyFinanceAndTradePack';

interface GlobalEconomyDashboardPanelProps {
  state: GameState;
  onDispatchCommand?: (commandType: EngineCommandType, payload: Record<string, unknown>) => void;
}

type EconSectionId =
  | 'personal'
  | 'household'
  | 'assets'
  | 'business'
  | 'investments'
  | 'markets'
  | 'trade'
  | 'statements'
  | 'macro';

const ECON_SECTIONS: Array<{ id: EconSectionId; labelTh: string }> = [
  { id: 'personal', labelTh: 'การเงินส่วนบุคคล' },
  { id: 'household', labelTh: 'การเงินครอบครัว' },
  { id: 'assets', labelTh: 'ทรัพย์สินและหนี้สิน' },
  { id: 'business', labelTh: 'กิจการ' },
  { id: 'investments', labelTh: 'การลงทุน' },
  { id: 'markets', labelTh: 'ตลาดสินค้า' },
  { id: 'trade', labelTh: 'การค้า' },
  { id: 'statements', labelTh: 'รายงานการเงิน' },
  { id: 'macro', labelTh: 'ภาพรวมเศรษฐกิจ' },
];

const STRATEGY_LABELS_TH: Record<BusinessStrategyType2, string> = {
  COST_EFFICIENCY: 'เน้นประสิทธิภาพต้นทุน',
  PRODUCT_QUALITY: 'เน้นคุณภาพสินค้า',
  INNOVATION: 'เน้นนวัตกรรม',
  MARKET_EXPANSION: 'ขยายส่วนแบ่งตลาด',
  CUSTOMER_SERVICE: 'ยกระดับบริการลูกค้า',
  SPECIALIZED_PRODUCTION: 'ผลิตเฉพาะทาง',
  PREMIUM_PRODUCTS: 'สินค้าระดับพรีเมียม',
  MASS_PRODUCTION: 'ผลิตปริมาณมาก',
  LOCAL_COMMUNITY: 'ยึดโยงชุมชนท้องถิ่น',
  RESEARCH_INVESTMENT: 'ลงทุนวิจัยระยะยาว',
  FINANCIAL_STABILITY: 'รักษาเสถียรภาพการเงิน',
  LONG_TERM_GROWTH: 'เติบโตยั่งยืนระยะยาว',
};

const CYCLE_LABELS_TH: Record<string, string> = {
  EXPANSION: 'เศรษฐกิจขยายตัว',
  STABLE: 'เศรษฐกิจทรงตัว',
  SLOWDOWN: 'เศรษฐกิจชะลอตัว',
  RECESSION: 'เศรษฐกิจถดถอย',
  RECOVERY: 'เศรษฐกิจฟื้นตัว',
};

function fmtMoney(v: number, symbol: string): string {
  const n = Number.isFinite(v) ? v : 0;
  return `${n.toLocaleString('th-TH', { maximumFractionDigits: 0 })} ${symbol}`;
}

export const GlobalEconomyDashboardPanel: React.FC<GlobalEconomyDashboardPanelProps> = ({
  state,
  onDispatchCommand,
}) => {
  const isIsekai = state.character.world === 'isekai';
  const [section, setSection] = useState<EconSectionId>('personal');
  const [selectedMarketId, setSelectedMarketId] = useState<string>('mkt_central');
  const [selectedArchetypeId, setSelectedArchetypeId] = useState<string>('');
  const [newBizName, setNewBizName] = useState<string>('');
  const [goalTitle, setGoalTitle] = useState<string>('กองทุนสำรองฉุกเฉิน');
  const [goalTarget, setGoalTarget] = useState<string>('15000');
  const [bankAmount, setBankAmount] = useState<string>('1000');
  const [loanAmount, setLoanAmount] = useState<string>('5000');
  const [macroRange, setMacroRange] = useState<'6m' | '12m' | '36m'>('12m');

  // Strictly read-only read model derivation (ZERO state/RNG mutation!)
  const rm = useMemo(() => buildGlobalEconomyDashboardReadModel(state), [state]);
  const sym = rm.baseCurrencySymbol;
  const isChild = state.character.ageMonths < 216;
  const banks = Object.values(state.engine2?.globalEconomy?.banksById || {});
  const primaryBank = banks[0];
  const activeMarket =
    rm.regionalMarkets.find((m) => m.marketId === selectedMarketId) || rm.regionalMarkets[0] || null;

  const surfaceCls = isIsekai
    ? 'bg-[#1D1438] border border-[#7549F8]/35 text-stone-100'
    : 'bg-[#0F1B3D] border border-[#27E5FF]/30 text-slate-100';
  const subCardCls = isIsekai
    ? 'bg-[#150E2A] border border-[#7549F8]/20'
    : 'bg-[#0A132C] border border-[#27E5FF]/20';
  const accentCls = isIsekai ? 'text-[#FFC857]' : 'text-[#27E5FF]';
  const btnPrimaryCls = isIsekai
    ? 'bg-[#7549F8] hover:bg-[#663AE8] text-white'
    : 'bg-[#0EA5E9] hover:bg-[#0284C7] text-slate-950 font-semibold';

  const macroSeries =
    macroRange === '6m'
      ? rm.macroHistory6m
      : macroRange === '36m'
      ? rm.macroHistory36m
      : rm.macroHistory12m;

  const effectiveArchetype =
    rm.availableBusinessArchetypes.find((a) => a.archetypeId === selectedArchetypeId) ||
    rm.availableBusinessArchetypes[0];

  const handleDispatch = (cmd: EngineCommandType, payload: Record<string, unknown>) => {
    if (onDispatchCommand) onDispatchCommand(cmd, payload);
  };

  return (
    <div className="space-y-3 pb-6">
      {/* Header Summary Strip */}
      <div className={`rounded-2xl p-4 ${surfaceCls}`}>
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <h2 className="text-base font-bold tracking-tight">ศูนย์เศรษฐกิจและการเงินโลก</h2>
            <p className="text-xs text-stone-300/80 mt-0.5">
              เดือนโลก {rm.worldMonth} · {CYCLE_LABELS_TH[rm.economicCycle.currentRegime] || rm.economicCycle.currentRegime}
            </p>
          </div>
          <div className="text-right">
            <div className="text-[11px] text-stone-400">มูลค่าสุทธิส่วนบุคคล</div>
            <div className={`text-base font-bold tabular-nums ${accentCls}`}>
              {fmtMoney(rm.personalBalanceSheet.netWorthOrEquity, sym)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-white/10 text-xs">
          <div>
            <div className="text-stone-400">เงินสดพร้อมใช้</div>
            <div className="font-semibold tabular-nums mt-0.5">{fmtMoney(rm.personalBalanceSheet.cash, sym)}</div>
          </div>
          <div>
            <div className="text-stone-400">เงินฝากธนาคาร</div>
            <div className="font-semibold tabular-nums mt-0.5">{fmtMoney(rm.personalBalanceSheet.deposits, sym)}</div>
          </div>
          <div>
            <div className="text-stone-400">หนี้สินคงค้าง</div>
            <div className="font-semibold tabular-nums text-rose-300 mt-0.5">
              {fmtMoney(rm.personalBalanceSheet.totalLiabilities, sym)}
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal Scrollable Section Navigation (44px Touch Targets) */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {ECON_SECTIONS.map((item) => {
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`min-h-[44px] shrink-0 px-3.5 rounded-xl text-xs font-semibold transition-colors ${
                active
                  ? btnPrimaryCls
                  : 'bg-white/5 text-stone-300 border border-white/10 hover:bg-white/10'
              }`}
            >
              {item.labelTh}
            </button>
          );
        })}
      </div>

      {/* 1. PERSONAL FINANCE */}
      {section === 'personal' && (
        <div className="space-y-3">
          <div className={`rounded-2xl p-4 space-y-3 ${surfaceCls}`}>
            <h3 className="text-sm font-bold">งบกระแสเงินสดและรายได้เดือนปัจจุบัน</h3>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className={`rounded-xl p-3 ${subCardCls}`}>
                <div className="text-stone-400">รายได้รวมเดือนนี้</div>
                <div className="text-sm font-bold tabular-nums text-emerald-300 mt-1">
                  {fmtMoney(rm.personalIncomeStatement.operatingRevenue + rm.personalIncomeStatement.otherIncomeNet, sym)}
                </div>
              </div>
              <div className={`rounded-xl p-3 ${subCardCls}`}>
                <div className="text-stone-400">รายจ่ายและภาษีเดือนนี้</div>
                <div className="text-sm font-bold tabular-nums text-amber-300 mt-1">
                  {fmtMoney(
                    rm.personalIncomeStatement.operatingExpenses +
                      rm.personalIncomeStatement.interestExpense +
                      rm.personalIncomeStatement.taxes,
                    sym
                  )}
                </div>
              </div>
              <div className={`rounded-xl p-3 ${subCardCls}`}>
                <div className="text-stone-400">กระแสเงินสดดำเนินงาน</div>
                <div className="text-sm font-bold tabular-nums mt-1">
                  {fmtMoney(rm.personalCashFlow.operatingCashFlow, sym)}
                </div>
              </div>
              <div className={`rounded-xl p-3 ${subCardCls}`}>
                <div className="text-stone-400">กระแสเงินสดสุทธิ</div>
                <div className="text-sm font-bold tabular-nums mt-1">
                  {fmtMoney(rm.personalCashFlow.netCashChange, sym)}
                </div>
              </div>
            </div>
          </div>

          {primaryBank && (
            <div className={`rounded-2xl p-4 space-y-3 ${surfaceCls}`}>
              <div className="flex items-baseline justify-between">
                <h3 className="text-sm font-bold">บริการฝาก-ถอน ({primaryBank.nameTh})</h3>
                <span className="text-xs text-stone-400 tabular-nums">
                  ดอกเบี้ย {primaryBank.baseDepositRateAnnualPct}%/ปี
                </span>
              </div>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={100}
                  value={bankAmount}
                  onChange={(e) => setBankAmount(e.target.value)}
                  className="flex-1 min-h-[44px] rounded-xl bg-black/30 border border-white/15 px-3 text-sm tabular-nums"
                  placeholder="จำนวนเงิน"
                />
                <button
                  type="button"
                  onClick={() =>
                    handleDispatch('BankDepositOrWithdraw2', {
                      mode: 'DEPOSIT',
                      institutionId: primaryBank.institutionId,
                      amount: Number(bankAmount) || 0,
                    })
                  }
                  className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold ${btnPrimaryCls}`}
                >
                  ฝากเงิน
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleDispatch('BankDepositOrWithdraw2', {
                      mode: 'WITHDRAW',
                      institutionId: primaryBank.institutionId,
                      amount: Number(bankAmount) || 0,
                    })
                  }
                  className="min-h-[44px] px-4 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15"
                >
                  ถอนเงิน
                </button>
              </div>
            </div>
          )}

          {/* Personal Financial Goals */}
          <div className={`rounded-2xl p-4 space-y-3 ${surfaceCls}`}>
            <h3 className="text-sm font-bold">เป้าหมายทางการเงินส่วนบุคคล</h3>
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  className="flex-1 min-h-[44px] rounded-xl bg-black/30 border border-white/15 px-3 text-xs"
                  placeholder="ชื่อเป้าหมาย"
                />
                <input
                  type="number"
                  min={500}
                  value={goalTarget}
                  onChange={(e) => setGoalTarget(e.target.value)}
                  className="w-28 min-h-[44px] rounded-xl bg-black/30 border border-white/15 px-3 text-xs tabular-nums"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  handleDispatch('CreateFinancialGoal2', {
                    goalType: 'EMERGENCY_FUND',
                    titleTh: goalTitle,
                    targetAmount: Number(goalTarget) || 5000,
                  })
                }
                className={`min-h-[44px] w-full rounded-xl text-xs font-semibold ${btnPrimaryCls}`}
              >
                เพิ่มเป้าหมายการออม
              </button>
            </div>
            {rm.financialGoals.length === 0 ? (
              <p className="text-xs text-stone-400">ยังไม่มีเป้าหมายทางการเงินที่บันทึกไว้</p>
            ) : (
              <div className="space-y-2">
                {rm.financialGoals.map((g) => (
                  <div key={g.goalId} className={`rounded-xl p-3 ${subCardCls}`}>
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold">{g.titleTh}</span>
                      <span className="tabular-nums text-stone-300">
                        {g.progressPct}% · {g.status === 'COMPLETED' ? 'บรรลุแล้ว' : 'กำลังสะสม'}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 mt-2 overflow-hidden">
                      <div className="h-full bg-emerald-400" style={{ width: `${g.progressPct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. HOUSEHOLD FINANCE */}
      {section === 'household' && (
        <div className={`rounded-2xl p-4 space-y-3 ${surfaceCls}`}>
          <h3 className="text-sm font-bold">เศรษฐกิจครัวเรือนและค่าครองชีพ</h3>
          {rm.household && rm.householdBalanceSheet ? (
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1.5 border-b border-white/10">
                <span className="text-stone-400">กองกลางครัวเรือน</span>
                <span className="font-semibold tabular-nums">{fmtMoney(rm.householdBalanceSheet.cash, sym)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/10">
                <span className="text-stone-400">ดัชนีค่าครองชีพท้องถิ่น</span>
                <span className="font-semibold tabular-nums">{rm.household.costOfLivingIndex.toFixed(1)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/10">
                <span className="text-stone-400">ค่าครองชีพรายเดือน</span>
                <span className="font-semibold tabular-nums">{fmtMoney(rm.household.monthlyLivingExpenses, sym)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/10">
                <span className="text-stone-400">ค่าที่อยู่อาศัยรายเดือน</span>
                <span className="font-semibold tabular-nums">{fmtMoney(rm.household.monthlyHousingExpenses, sym)}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-stone-400">ค่าการศึกษาและสุขภาพ</span>
                <span className="font-semibold tabular-nums">
                  {fmtMoney(rm.household.monthlyEducationExpenses + rm.household.monthlyHealthExpenses, sym)}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-stone-400">ยังไม่มีข้อมูลบัญชีครัวเรือน</p>
          )}
        </div>
      )}

      {/* 3. ASSETS, LIABILITIES & LOANS */}
      {section === 'assets' && (
        <div className="space-y-3">
          <div className={`rounded-2xl p-4 space-y-2 text-xs ${surfaceCls}`}>
            <h3 className="text-sm font-bold mb-1">งบดุลสินทรัพย์และหนี้สินส่วนบุคคล</h3>
            <div className="flex justify-between py-1 border-b border-white/10">
              <span className="text-stone-400">เงินสดและยอดจองซื้อ</span>
              <span className="tabular-nums font-medium">{fmtMoney(rm.personalBalanceSheet.cash, sym)}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-white/10">
              <span className="text-stone-400">เงินฝากสถาบันการเงิน</span>
              <span className="tabular-nums font-medium">{fmtMoney(rm.personalBalanceSheet.deposits, sym)}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-white/10">
              <span className="text-stone-400">มูลค่าสินค้าคงคลัง</span>
              <span className="tabular-nums font-medium">{fmtMoney(rm.personalBalanceSheet.inventoryValue, sym)}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-white/10">
              <span className="text-stone-400">พอร์ตการลงทุนและหลักทรัพย์</span>
              <span className="tabular-nums font-medium">{fmtMoney(rm.personalBalanceSheet.investmentsValue, sym)}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-white/10">
              <span className="text-stone-400">หนี้สินรวม</span>
              <span className="tabular-nums font-semibold text-rose-300">
                {fmtMoney(rm.personalBalanceSheet.totalLiabilities, sym)}
              </span>
            </div>
            <div className="flex justify-between pt-1.5 text-sm font-bold">
              <span>มูลค่าสุทธิ (Net Worth)</span>
              <span className={`tabular-nums ${accentCls}`}>{fmtMoney(rm.personalBalanceSheet.netWorthOrEquity, sym)}</span>
            </div>
          </div>

          {primaryBank && (
            <div className={`rounded-2xl p-4 space-y-3 ${surfaceCls}`}>
              <div className="flex items-baseline justify-between">
                <h3 className="text-sm font-bold">สินเชื่อและการบริหารหนี้</h3>
                <span className="text-xs text-stone-400 tabular-nums">
                  ดอกเบี้ย {primaryBank.baseLoanRateAnnualPct}%/ปี
                </span>
              </div>
              {isChild ? (
                <p className="text-xs text-stone-400">ยังไม่สามารถขอสินเชื่อพาณิชย์ได้จนกว่าจะอายุครบ 18 ปี</p>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={500}
                    value={loanAmount}
                    onChange={(e) => setLoanAmount(e.target.value)}
                    className="flex-1 min-h-[44px] rounded-xl bg-black/30 border border-white/15 px-3 text-sm tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      handleDispatch('ApplyForLoan2', {
                        institutionId: primaryBank.institutionId,
                        principal: Number(loanAmount) || 1000,
                        termMonths: 24,
                        loanPurpose: 'PERSONAL',
                      })
                    }
                    className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold ${btnPrimaryCls}`}
                  >
                    ยื่นขอสินเชื่อ
                  </button>
                </div>
              )}

              {rm.playerLoans.length > 0 && (
                <div className="space-y-2 pt-1">
                  {rm.playerLoans.map((loan) => (
                    <div key={loan.loanId} className={`rounded-xl p-3 text-xs space-y-1.5 ${subCardCls}`}>
                      <div className="flex justify-between">
                        <span className="font-semibold">สัญญา {loan.loanPurpose} · {loan.status}</span>
                        <span className="tabular-nums text-rose-300">
                          คงเหลือ {fmtMoney(loan.outstandingPrincipal + loan.accruedUnpaidInterest, sym)}
                        </span>
                      </div>
                      {loan.status !== 'SETTLED' && loan.status !== 'CLOSED' && (
                        <button
                          type="button"
                          onClick={() =>
                            handleDispatch('RepayLoan2', {
                              loanId: loan.loanId,
                              amount: Math.min(
                                loan.outstandingPrincipal + loan.accruedUnpaidInterest,
                                Math.max(loan.monthlyPaymentDue, 500)
                              ),
                            })
                          }
                          className="min-h-[40px] w-full rounded-lg bg-white/10 hover:bg-white/15 font-semibold"
                        >
                          ชำระค่างวด ({fmtMoney(loan.monthlyPaymentDue, sym)})
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 4. BUSINESS MANAGEMENT */}
      {section === 'business' && (
        <div className="space-y-3">
          <div className={`rounded-2xl p-4 space-y-3 ${surfaceCls}`}>
            <h3 className="text-sm font-bold">จัดตั้งกิจการใหม่</h3>
            {isChild ? (
              <p className="text-xs text-stone-400">
                ผู้เยาว์อายุต่ำกว่า 18 ปีไม่สามารถจดทะเบียนจัดตั้งกิจการพาณิชย์ได้ (สามารถศึกษาพื้นฐานและสะสมทุนได้)
              </p>
            ) : effectiveArchetype ? (
              <div className="space-y-2">
                <select
                  value={effectiveArchetype.archetypeId}
                  onChange={(e) => setSelectedArchetypeId(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl bg-black/30 border border-white/15 px-3 text-xs"
                >
                  {rm.availableBusinessArchetypes.slice(0, 30).map((arch) => (
                    <option key={arch.archetypeId} value={arch.archetypeId}>
                      {arch.nameTh} (ทุนขั้นต่ำ {arch.minStartingCapital.toLocaleString('th-TH')} {sym})
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={newBizName}
                  onChange={(e) => setNewBizName(e.target.value)}
                  placeholder={`ชื่อกิจการ (ค่าเริ่มต้น: ${effectiveArchetype.nameTh})`}
                  className="w-full min-h-[44px] rounded-xl bg-black/30 border border-white/15 px-3 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    handleDispatch('FoundBusiness2', {
                      archetypeId: effectiveArchetype.archetypeId,
                      nameTh: newBizName.trim() || effectiveArchetype.nameTh,
                      startingCapital: effectiveArchetype.minStartingCapital,
                    })
                  }
                  className={`min-h-[44px] w-full rounded-xl text-xs font-semibold ${btnPrimaryCls}`}
                >
                  จดทะเบียนจัดตั้งกิจการ (ใช้ทุน {fmtMoney(effectiveArchetype.minStartingCapital, sym)})
                </button>
              </div>
            ) : (
              <p className="text-xs text-stone-400">ยังไม่มีรูปแบบกิจการที่ปลดล็อกในขณะนี้</p>
            )}
          </div>

          {rm.playerBusinesses.length === 0 ? (
            <div className={`rounded-2xl p-4 text-xs text-stone-400 ${surfaceCls}`}>
              คุณยังไม่ได้ถือครองกิจการใดๆ ในขณะนี้
            </div>
          ) : (
            rm.playerBusinesses.map(({ business, ownershipPct, balanceSheet, valuation }) => (
              <div key={business.businessId} className={`rounded-2xl p-4 space-y-3 ${surfaceCls}`}>
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold">{business.nameTh}</h4>
                    <p className="text-[11px] text-stone-400">
                      สถานะ {business.operatingStatus} · ถือหุ้น {ownershipPct}% · {STRATEGY_LABELS_TH[business.strategy]}
                    </p>
                  </div>
                  <div className="text-right text-xs">
                    <div className="text-stone-400">เงินสดกิจการ</div>
                    <div className="font-bold tabular-nums">{fmtMoney(balanceSheet.cash, sym)}</div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className={`rounded-xl p-2.5 ${subCardCls}`}>
                    <div className="text-stone-400">รายได้/เดือน</div>
                    <div className="font-semibold tabular-nums mt-0.5">{fmtMoney(business.monthlyRevenue, sym)}</div>
                  </div>
                  <div className={`rounded-xl p-2.5 ${subCardCls}`}>
                    <div className="text-stone-400">กำไรสุทธิ/เดือน</div>
                    <div className="font-semibold tabular-nums mt-0.5">{fmtMoney(business.monthlyNetProfit, sym)}</div>
                  </div>
                  <div className={`rounded-xl p-2.5 ${subCardCls}`}>
                    <div className="text-stone-400">มูลค่าประเมิน</div>
                    <div className="font-semibold tabular-nums mt-0.5">
                      {valuation.valuationStatus === 'ESTIMATED_RANGE' && valuation.estimatedLow !== null
                        ? `${Math.round(valuation.estimatedLow).toLocaleString('th-TH')}–${Math.round(valuation.estimatedHigh || 0).toLocaleString('th-TH')}`
                        : 'รอข้อมูลเพิ่ม'}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <select
                    value={business.strategy}
                    onChange={(e) =>
                      handleDispatch('UpdateBusinessStrategy2', {
                        businessId: business.businessId,
                        strategy: e.target.value,
                      })
                    }
                    className="flex-1 min-h-[44px] rounded-xl bg-black/30 border border-white/15 px-3 text-xs"
                  >
                    {(Object.keys(STRATEGY_LABELS_TH) as BusinessStrategyType2[]).map((sKey) => (
                      <option key={sKey} value={sKey}>
                        {STRATEGY_LABELS_TH[sKey]}
                      </option>
                    ))}
                  </select>
                  {business.retainedEarnings > 100 && balanceSheet.cash > 100 && (
                    <button
                      type="button"
                      onClick={() =>
                        handleDispatch('DeclareBusinessDividend2', {
                          businessId: business.businessId,
                          totalDividendAmount: Math.floor(Math.min(business.retainedEarnings, balanceSheet.cash) * 0.25),
                        })
                      }
                      className="min-h-[44px] px-3 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold"
                    >
                      จ่ายปันผล 25%
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 5. INVESTMENTS & STOCK MARKET */}
      {section === 'investments' && (
        <div className="space-y-3">
          <div className={`rounded-2xl p-4 space-y-2.5 ${surfaceCls}`}>
            <h3 className="text-sm font-bold">พอร์ตการลงทุนของคุณ</h3>
            {rm.playerInvestments.length === 0 ? (
              <p className="text-xs text-stone-400">ยังไม่มีหลักทรัพย์ที่ถือครองในพอร์ต</p>
            ) : (
              rm.playerInvestments.map((item) => (
                <div key={item.position.investmentId} className={`rounded-xl p-3 text-xs space-y-2 ${subCardCls}`}>
                  <div className="flex justify-between">
                    <span className="font-semibold">{item.instrumentNameTh}</span>
                    <span className="tabular-nums">{item.position.quantity} หุ้น</span>
                  </div>
                  <div className="flex justify-between text-stone-400">
                    <span>ต้นทุน {fmtMoney(item.position.costBasisTotal, sym)}</span>
                    <span className={item.unrealizedGainLoss >= 0 ? 'text-emerald-300 tabular-nums' : 'text-rose-300 tabular-nums'}>
                      กำไร/ขาดทุนยังไม่รับรู้ {fmtMoney(item.unrealizedGainLoss, sym)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleDispatch('ExecuteStockMarketAction2', {
                        action: 'SELL_SHARES',
                        instrumentId: item.position.instrumentId,
                        quantity: Math.min(5, item.position.quantity),
                      })
                    }
                    className="min-h-[40px] w-full rounded-lg bg-white/10 hover:bg-white/15 font-semibold"
                  >
                    ขาย {Math.min(5, item.position.quantity)} หุ้น
                  </button>
                </div>
              ))
            )}
          </div>

          <div className={`rounded-2xl p-4 space-y-2.5 ${surfaceCls}`}>
            <h3 className="text-sm font-bold">ตลาดหลักทรัพย์จำลอง</h3>
            {rm.stockMarketInstruments.map((stk) => (
              <div key={stk.instrumentId} className={`rounded-xl p-3 text-xs flex items-center justify-between gap-2 ${subCardCls}`}>
                <div>
                  <div className="font-semibold">{stk.ticker} · {stk.nameTh}</div>
                  <div className="text-stone-400 tabular-nums mt-0.5">
                    ราคาเสนอ {fmtMoney(stk.quotedPrice, sym)} · หุ้นหมุนเวียน {stk.tradableShares}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isChild || stk.tradableShares < 5}
                  onClick={() =>
                    handleDispatch('ExecuteStockMarketAction2', {
                      action: 'BUY_SHARES',
                      instrumentId: stk.instrumentId,
                      quantity: 5,
                    })
                  }
                  className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold shrink-0 disabled:opacity-40 ${btnPrimaryCls}`}
                >
                  ซื้อ 5 หุ้น
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. COMMODITY MARKETS */}
      {section === 'markets' && (
        <div className={`rounded-2xl p-4 space-y-3 ${surfaceCls}`}>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold">ตลาดสินค้าและราคาภูมิภาค</h3>
            <span className="text-[11px] text-stone-400">สินค้าทั้งหมด {rm.availableCommoditiesCount} รายการ</span>
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {rm.regionalMarkets.map((m) => (
              <button
                key={m.marketId}
                type="button"
                onClick={() => setSelectedMarketId(m.marketId)}
                className={`min-h-[40px] shrink-0 px-3 rounded-xl text-xs font-semibold ${
                  activeMarket?.marketId === m.marketId ? btnPrimaryCls : 'bg-white/5 text-stone-300'
                }`}
              >
                {m.regionNameTh}
              </button>
            ))}
          </div>

          {activeMarket && (
            <div className="space-y-2">
              {activeMarket.availableCommodityIds.slice(0, 12).map((comId) => {
                const def = GlobalEconomyContentRegistry2.commodityById[comId];
                const ask = activeMarket.indicativeAskPrices[comId] || activeMarket.referencePrices[comId] || 0;
                const bid = activeMarket.indicativeBidPrices[comId] || 0;
                const supply = activeMarket.availableSupplyByCommodity[comId] || 0;
                return (
                  <div key={comId} className={`rounded-xl p-3 text-xs flex items-center justify-between gap-2 ${subCardCls}`}>
                    <div>
                      <div className="font-semibold">{def?.nameTh || comId}</div>
                      <div className="text-stone-400 tabular-nums mt-0.5">
                        ซื้อ {fmtMoney(ask, sym)} · ขาย {fmtMoney(bid, sym)} · คงคลัง {Math.floor(supply)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleDispatch('PlaceMarketOrder2', {
                          marketId: activeMarket.marketId,
                          commodityId: comId,
                          side: 'BUY',
                          orderType: 'IMMEDIATE',
                          quantity: 2,
                          limitPrice: ask,
                        })
                      }
                      className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold shrink-0 ${btnPrimaryCls}`}
                    >
                      ซื้อ 2
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 7. TRADE & LOGISTICS */}
      {section === 'trade' && (
        <div className="space-y-3">
          <div className={`rounded-2xl p-4 space-y-2.5 ${surfaceCls}`}>
            <h3 className="text-sm font-bold">เส้นทางการค้าและโลจิสติกส์</h3>
            {rm.activeTradeRoutes.map((route) => (
              <div key={route.routeId} className={`rounded-xl p-3 text-xs ${subCardCls}`}>
                <div className="flex justify-between font-semibold">
                  <span>{route.routeId} · {route.transportMode}</span>
                  <span>{route.availability}</span>
                </div>
                <div className="text-stone-400 tabular-nums mt-1">
                  ระยะเวลา {route.travelDurationMonths} เดือน · ค่าระวาง {route.operatingCostPerUnit} {sym}/หน่วย · ความเสี่ยง {route.riskPct}%
                </div>
              </div>
            ))}
          </div>
          <div className={`rounded-2xl p-4 space-y-2 ${surfaceCls}`}>
            <h3 className="text-sm font-bold">ขบวนขนส่งสินค้าของคุณ ({rm.activeShipments.length})</h3>
            {rm.activeShipments.length === 0 ? (
              <p className="text-xs text-stone-400">ยังไม่มีขบวนสินค้าที่กำลังจัดส่ง</p>
            ) : (
              rm.activeShipments.slice(0, 10).map((s) => (
                <div key={s.shipmentId} className={`rounded-xl p-3 text-xs ${subCardCls}`}>
                  <div className="flex justify-between font-semibold">
                    <span>{s.commodityId} × {s.quantity}</span>
                    <span>{s.status}</span>
                  </div>
                  <div className="text-stone-400 tabular-nums mt-0.5">
                    คาดว่าจะถึงเดือนโลก {s.expectedArrivalMonth} · ส่งมอบแล้ว {s.deliveredQuantity}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 8. LEDGER & CONSOLIDATED FINANCIAL STATEMENTS */}
      {section === 'statements' && (
        <div className="space-y-3">
          {rm.consolidatedGroups.length > 0 && (
            <div className={`rounded-2xl p-4 space-y-2 text-xs ${surfaceCls}`}>
              <h3 className="text-sm font-bold">งบการเงินรวมกลุ่มบริษัท (ตัดรายการระหว่างกันแล้ว)</h3>
              {rm.consolidatedGroups.map((g) => (
                <div key={g.groupId} className={`rounded-xl p-3 space-y-1 ${subCardCls}`}>
                  <div className="font-semibold">{g.groupNameTh} ({g.entityCount} บริษัท)</div>
                  <div className="text-stone-400 tabular-nums">
                    สินทรัพย์รวมสุทธิ {fmtMoney(g.consolidatedAssets, sym)} · รายการตัดบัญชี {fmtMoney(g.intercompanyEliminations, sym)}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className={`rounded-2xl p-4 space-y-2 ${surfaceCls}`}>
            <h3 className="text-sm font-bold">สมุดบัญชีแยกประเภทล่าสุด ({rm.recentLedgerTransactions.length})</h3>
            {rm.recentLedgerTransactions.length === 0 ? (
              <p className="text-xs text-stone-400">ยังไม่มีรายการเดินบัญชีส่วนบุคคลหรือกิจการ</p>
            ) : (
              rm.recentLedgerTransactions.slice(0, 15).map((tx) => (
                <div key={tx.transactionId} className={`rounded-xl p-2.5 text-xs ${subCardCls}`}>
                  <div className="flex justify-between gap-2">
                    <span className="font-medium">{tx.summaryTh}</span>
                    <span className="tabular-nums font-semibold shrink-0">{fmtMoney(tx.debitTotal, sym)}</span>
                  </div>
                  <div className="text-[11px] text-stone-400 mt-0.5">
                    เดือนโลก {tx.worldMonth} · {tx.transactionType}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 9. MACROECONOMIC OVERVIEW & PUBLIC BUDGET */}
      {section === 'macro' && (
        <div className="space-y-3">
          <div className={`rounded-2xl p-4 space-y-3 ${surfaceCls}`}>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold">ภาวะเศรษฐกิจมหภาค</h3>
              <div className="flex gap-1">
                {(['6m', '12m', '36m'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setMacroRange(r)}
                    className={`min-h-[36px] px-2.5 rounded-lg text-[11px] font-semibold ${
                      macroRange === r ? btnPrimaryCls : 'bg-white/10 text-stone-300'
                    }`}
                  >
                    {r === '6m' ? '6 ด.' : r === '12m' ? '12 ด.' : '36 ด.'}
                  </button>
                ))}
              </div>
            </div>

            <p className="text-xs text-stone-300">{rm.economicCycle.regimeReasonTh}</p>

            {rm.macroLatest ? (
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className={`rounded-xl p-3 ${subCardCls}`}>
                  <div className="text-stone-400">ดัชนีราคาสินค้า</div>
                  <div className="text-sm font-bold tabular-nums mt-0.5">{rm.macroLatest.priceIndex.toFixed(1)}</div>
                </div>
                <div className={`rounded-xl p-3 ${subCardCls}`}>
                  <div className="text-stone-400">เงินเฟ้อต่อปี</div>
                  <div className="text-sm font-bold tabular-nums mt-0.5">{rm.macroLatest.inflationAnnualizedPct.toFixed(1)}%</div>
                </div>
                <div className={`rounded-xl p-3 ${subCardCls}`}>
                  <div className="text-stone-400">อัตราการจ้างงาน</div>
                  <div className="text-sm font-bold tabular-nums mt-0.5">{rm.macroLatest.employmentRatePct.toFixed(1)}%</div>
                </div>
                <div className={`rounded-xl p-3 ${subCardCls}`}>
                  <div className="text-stone-400">ปริมาณเงินหมุนเวียน (M1)</div>
                  <div className="text-sm font-bold tabular-nums mt-0.5">{fmtMoney(rm.macroLatest.moneySupplyM1, sym)}</div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-stone-400">ข้อมูลมหภาคจะเริ่มบันทึกเมื่อผ่านเดือนแรกของการจำลอง</p>
            )}

            {macroSeries.length > 0 && (
              <div className={`rounded-xl p-3 space-y-1.5 text-xs ${subCardCls}`}>
                <div className="text-stone-400">บันทึกจริงย้อนหลัง ({macroSeries.length} เดือน)</div>
                <div className="flex items-end gap-1 h-16 pt-2">
                  {macroSeries.map((pt) => {
                    const hPct = Math.max(12, Math.min(100, Math.round((pt.priceIndex / 160) * 100)));
                    return (
                      <div
                        key={pt.worldMonth}
                        title={`เดือน ${pt.worldMonth}: ดัชนี ${pt.priceIndex}`}
                        className={`flex-1 rounded-t ${isIsekai ? 'bg-[#7549F8]' : 'bg-[#27E5FF]'}`}
                        style={{ height: `${hPct}%` }}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {rm.publicBudgets.length > 0 && (
            <div className={`rounded-2xl p-4 space-y-2 text-xs ${surfaceCls}`}>
              <h3 className="text-sm font-bold">การคลังสาธารณะ</h3>
              {rm.publicBudgets.map((pb) => (
                <div key={pb.jurisdictionId} className={`rounded-xl p-3 space-y-1 ${subCardCls}`}>
                  <div className="flex justify-between">
                    <span className="text-stone-400">รายได้ภาษีสะสม</span>
                    <span className="tabular-nums font-semibold">{fmtMoney(pb.taxRevenueTotal, sym)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-400">เงินคงคลังสาธารณะ</span>
                    <span className="tabular-nums font-semibold">{fmtMoney(pb.reserves, sym)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-400">หนี้สาธารณะคงค้าง</span>
                    <span className="tabular-nums font-semibold text-amber-300">{fmtMoney(pb.publicDebtTotal, sym)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
