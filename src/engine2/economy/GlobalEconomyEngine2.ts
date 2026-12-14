import { GameState } from '../../types/game';
import {
  BalanceSheetReadModel2,
  BusinessDelegationRecord2,
  BusinessEntity2,
  BusinessLegalForm2,
  BusinessStrategyType2,
  CommodityInventoryRecord2,
  CorporateGroup2,
  CurrencyDefinition2,
  DepositAccount2,
  EconomicCycleRegime2,
  EconomicLedgerTransaction2,
  EconomyShipment2,
  Engine2RuntimeState,
  EstateSettlementRecord2,
  FinancialAccount2,
  FinancialAccountType2,
  FinancialInstitution2,
  GlobalEconomyRuntimeState2,
  HouseholdEconomy2,
  InsuranceContract2,
  IntellectualPropertyRecord2,
  InvestmentPosition2,
  IpLicenseAgreement2,
  LedgerAccountEntry2,
  LedgerResourceEntry2,
  LoanAgreement2,
  MacroeconomicSnapshot2,
  MarketOrder2,
  MergerAcquisitionRecord2,
  OwnershipRecord2,
  PHASE_11_7_ECONOMY_VERSION,
  PersonalFinancialGoal2,
  ProductionFacility2,
  ProductionOrder2,
  PublicBudget2,
  RegionalMarket2,
  StockInstrument2,
  TaxRule2,
  TradeRoute2,
} from '../types';
import { GlobalEconomyContentRegistry2 } from '../packs/EconomyFinanceAndTradePack';

function isFirstGateAwakened(state: GameState, e2: Engine2RuntimeState): boolean {
  return Boolean(
    state.world.firstGateOpened ||
      e2.livingSociety?.hunterTransition?.firstGateOpened
  );
}

// =========================================================================
// HELPERS & DETERMINISTIC PRIMITIVES
// =========================================================================

export function roundMoney(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.round(v * 100) / 100;
}

export function roundQty(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.round(v * 1000) / 1000;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function getCanonicalPlayerId(state: GameState): string {
  return state.character.characterId || state.activeCharacterId || 'player';
}

export function getCanonicalRegionId(state: GameState): string {
  return state.world.regions?.[0]?.id || ((state.worldType ?? state.world.worldType) === 'isekai' ? 'reg_isekai_capital' : 'reg_hunter_metro');
}

export function inventoryKey(scopeId: string, commodityId: string): string {
  return `${scopeId}::${commodityId}`;
}

function nextEconId(econ: GlobalEconomyRuntimeState2, prefix: string): string {
  econ.nextSequence += 1;
  return `${prefix}_${econ.worldId}_${econ.nextSequence}`;
}

export function isCommodityAllowedInWorld(
  state: GameState,
  e2: Engine2RuntimeState,
  worldScope: string,
  requiresPostFirstGate: boolean
): boolean {
  if (worldScope !== 'common' && worldScope !== (state.worldType ?? state.world.worldType)) return false;
  if (requiresPostFirstGate) {
    if ((state.worldType ?? state.world.worldType) !== 'hunter') return false;
    if (!isFirstGateAwakened(state, e2)) return false;
  }
  return true;
}

// =========================================================================
// 1. CANONICAL ACCOUNT & OPENING BALANCE MIGRATION (SINGLE CASH SOURCE)
// =========================================================================

export function getPersonalAccountId(playerId: string): string {
  return `acct_personal_${playerId}`;
}

export function syncPersonalCashFromCanonical(state: GameState, econ: GlobalEconomyRuntimeState2): void {
  const playerId = getCanonicalPlayerId(state);
  const personalAcctId = getPersonalAccountId(playerId);
  const acct = econ.accountsById[personalAcctId];
  const canonicalCash = Math.max(0, roundMoney(Number.isFinite(state.character.stats.money) ? state.character.stats.money : 0));
  if (!acct) return;
  const delta = roundMoney(canonicalCash - acct.balance);
  if (Math.abs(delta) > 0.005) {
    // External legacy system adjusted state.character.stats.money — record balancing adjustment against world clearing so ledger stays 100% consistent
    acct.balance = canonicalCash;
    acct.lastUpdatedWorldMonth = (state.worldMonth ?? state.tick);
    const clearing = econ.accountsById['acct_system_clearing'];
    if (clearing) {
      clearing.balance = roundMoney(clearing.balance - delta);
      clearing.lastUpdatedWorldMonth = (state.worldMonth ?? state.tick);
    }
  }
}

function syncCanonicalCashFromPersonalAccount(state: GameState, econ: GlobalEconomyRuntimeState2, accountId: string): void {
  const playerId = getCanonicalPlayerId(state);
  if (accountId === getPersonalAccountId(playerId)) {
    const acct = econ.accountsById[accountId];
    if (acct) {
      state.character.stats.money = Math.max(0, Math.round(acct.balance));
    }
  }
}

export function ensureAccount(
  econ: GlobalEconomyRuntimeState2,
  accountId: string,
  ownerId: string,
  accountType: FinancialAccountType2,
  currencyId: string,
  labelTh: string,
  worldMonth: number
): FinancialAccount2 {
  if (econ.accountsById[accountId]) return econ.accountsById[accountId];
  const acct: FinancialAccount2 = {
    accountId,
    ownerId,
    accountType,
    currencyId,
    labelTh,
    balance: 0,
    reservedBalance: 0,
    createdWorldMonth: worldMonth,
    lastUpdatedWorldMonth: worldMonth,
    frozen: false,
  };
  econ.accountsById[accountId] = acct;
  return acct;
}

// =========================================================================
// 2. DOUBLE-ENTRY LEDGER ENGINE (Section 6)
// =========================================================================

const SYSTEM_CLEARING_ACCOUNT_IDS = new Set<string>([
  'acct_equity_opening',
  'acct_system_clearing',
  'acct_market_clearing',
]);

export interface LedgerCommitResult2 {
  ok: boolean;
  replayed?: boolean;
  error?: string;
  transaction?: EconomicLedgerTransaction2;
}

export function commitBalancedLedgerTransaction(
  state: GameState,
  econ: GlobalEconomyRuntimeState2,
  params: {
    idempotencyKey: string;
    transactionType: EconomicLedgerTransaction2['transactionType'];
    currencyId?: string;
    accountEntries: LedgerAccountEntry2[];
    resourceEntries?: LedgerResourceEntry2[];
    originRecordIds?: string[];
    relatedContractIds?: string[];
    summaryTh: string;
    stateRevision?: number;
  }
): LedgerCommitResult2 {
  const key = params.idempotencyKey;
  if (!key) return { ok: false, error: 'MISSING_IDEMPOTENCY_KEY' };

  // Idempotency replay check
  if (econ.committedIdempotencyKeys.includes(key)) {
    const existing = econ.ledgerTransactions.find((tx) => tx.idempotencyKey === key);
    return { ok: true, replayed: true, transaction: existing };
  }

  // Keep player personal cash synced with canonical stats.money before checking balances
  syncPersonalCashFromCanonical(state, econ);

  let debitTotal = 0;
  let creditTotal = 0;
  const netDeltaByAccount: Record<string, number> = {};

  for (const entry of params.accountEntries) {
    if (!Number.isFinite(entry.amount) || entry.amount < 0) {
      return { ok: false, error: `INVALID_ENTRY_AMOUNT:${entry.accountId}` };
    }
    const amt = roundMoney(entry.amount);
    const acct = econ.accountsById[entry.accountId];
    if (!acct) {
      return { ok: false, error: `UNKNOWN_ACCOUNT:${entry.accountId}` };
    }
    if (acct.frozen && params.transactionType !== 'ESTATE_SETTLEMENT') {
      return { ok: false, error: `FROZEN_ACCOUNT:${entry.accountId}` };
    }
    if (entry.side === 'DEBIT') {
      debitTotal = roundMoney(debitTotal + amt);
      netDeltaByAccount[entry.accountId] = roundMoney((netDeltaByAccount[entry.accountId] || 0) + amt);
    } else {
      creditTotal = roundMoney(creditTotal + amt);
      netDeltaByAccount[entry.accountId] = roundMoney((netDeltaByAccount[entry.accountId] || 0) - amt);
    }
  }

  if (Math.abs(debitTotal - creditTotal) > 0.009) {
    return { ok: false, error: `UNBALANCED_LEDGER_TX:${debitTotal}!=${creditTotal}` };
  }

  // Validate non-negative balances on all real (non-system-clearing) accounts
  for (const [accountId, delta] of Object.entries(netDeltaByAccount)) {
    if (SYSTEM_CLEARING_ACCOUNT_IDS.has(accountId)) continue;
    const acct = econ.accountsById[accountId];
    if (roundMoney(acct.balance + delta) < -0.001) {
      return { ok: false, error: `INSUFFICIENT_FUNDS:${accountId}` };
    }
  }

  // Atomic commit of all account deltas
  for (const [accountId, delta] of Object.entries(netDeltaByAccount)) {
    const acct = econ.accountsById[accountId];
    acct.balance = roundMoney(acct.balance + delta);
    if (!SYSTEM_CLEARING_ACCOUNT_IDS.has(accountId) && acct.balance < 0 && acct.balance > -0.01) {
      acct.balance = 0;
    }
    acct.lastUpdatedWorldMonth = (state.worldMonth ?? state.tick);
    syncCanonicalCashFromPersonalAccount(state, econ, accountId);
  }

  const tx: EconomicLedgerTransaction2 = {
    transactionId: nextEconId(econ, 'tx'),
    idempotencyKey: key,
    worldId: econ.worldId,
    worldMonth: (state.worldMonth ?? state.tick),
    transactionType: params.transactionType,
    currencyId: params.currencyId || econ.baseCurrencyId,
    accountEntries: params.accountEntries.map((e) => ({ ...e, amount: roundMoney(e.amount) })),
    resourceEntries: params.resourceEntries || [],
    debitTotal,
    creditTotal,
    originRecordIds: params.originRecordIds || [],
    relatedContractIds: params.relatedContractIds || [],
    status: 'COMMITTED',
    stateRevision: params.stateRevision ?? econ.totalLedgerTransactionsCommitted + 1,
    summaryTh: params.summaryTh,
  };

  econ.totalLedgerTransactionsCommitted += 1;
  econ.ledgerTransactions.push(tx);
  if (econ.ledgerTransactions.length > 180) {
    econ.ledgerTransactions.splice(0, econ.ledgerTransactions.length - 180);
  }
  econ.committedIdempotencyKeys.push(key);
  if (econ.committedIdempotencyKeys.length > 480) {
    econ.committedIdempotencyKeys.splice(0, econ.committedIdempotencyKeys.length - 480);
  }

  return { ok: true, transaction: tx };
}

// =========================================================================
// 3. SAFE CURRENCY CONVERSION (ZERO ROUND-TRIP ARBITRAGE)
// =========================================================================

export function convertCurrencySafely(
  econ: GlobalEconomyRuntimeState2,
  fromCurrencyId: string,
  toCurrencyId: string,
  amount: number
): { ok: boolean; convertedAmount: number; feeAmount: number; error?: string } {
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, convertedAmount: 0, feeAmount: 0, error: 'INVALID_AMOUNT' };
  }
  const from = econ.currenciesById[fromCurrencyId];
  const to = econ.currenciesById[toCurrencyId];
  if (!from || !to) {
    return { ok: false, convertedAmount: 0, feeAmount: 0, error: 'UNKNOWN_CURRENCY' };
  }
  if (fromCurrencyId === toCurrencyId) {
    return { ok: true, convertedAmount: roundMoney(amount), feeAmount: 0 };
  }
  const spreadPct = Math.max(0.5, from.exchangeSpreadPct + to.exchangeSpreadPct);
  const grossBase = amount * from.conversionRateToBase;
  const netBase = grossBase * (1 - spreadPct / 100);
  const converted = roundMoney(netBase / to.conversionRateToBase);
  const feeInBase = roundMoney(grossBase - netBase);
  return { ok: true, convertedAmount: Math.max(0, converted), feeAmount: Math.max(0, feeInBase) };
}

// =========================================================================
// 4. STOCK-FLOW INVENTORY CONSERVATION (Section 9)
// =========================================================================

export function ensureInventoryRecord(
  econ: GlobalEconomyRuntimeState2,
  scopeId: string,
  commodityId: string,
  worldMonth: number,
  initialOpeningStock = 0
): CommodityInventoryRecord2 {
  const key = inventoryKey(scopeId, commodityId);
  if (econ.inventoriesByScopeAndCommodity[key]) {
    return econ.inventoriesByScopeAndCommodity[key];
  }
  const initQty = Math.max(0, roundQty(initialOpeningStock));
  const rec: CommodityInventoryRecord2 = {
    inventoryScopeId: scopeId,
    commodityId,
    openingStock: initQty,
    productionIn: 0,
    extractionIn: 0,
    arrivalsIn: 0,
    returnsIn: 0,
    consumptionOut: 0,
    departuresOut: 0,
    spoilageOut: 0,
    lossesOut: 0,
    availableStock: initQty,
    reservedStock: 0,
    inProductionStock: 0,
    inTransitStock: 0,
    damagedStock: 0,
    batches: [],
    lastUpdatedWorldMonth: worldMonth,
  };
  econ.inventoriesByScopeAndCommodity[key] = rec;
  return rec;
}

export function validateStockFlowRecord(rec: CommodityInventoryRecord2): boolean {
  const lhs = roundQty(
    rec.openingStock +
      rec.productionIn +
      rec.extractionIn +
      rec.arrivalsIn +
      rec.returnsIn -
      rec.consumptionOut -
      rec.departuresOut -
      rec.spoilageOut -
      rec.lossesOut
  );
  const rhs = roundQty(
    rec.availableStock +
      rec.reservedStock +
      rec.inProductionStock +
      rec.inTransitStock +
      rec.damagedStock
  );
  if (rec.availableStock < -0.001 || rec.reservedStock < -0.001 || rec.inTransitStock < -0.001 || rec.inProductionStock < -0.001) {
    return false;
  }
  return Math.abs(lhs - rhs) <= 0.02;
}

export function recordStockMovement(
  econ: GlobalEconomyRuntimeState2,
  scopeId: string,
  commodityId: string,
  movementType: LedgerResourceEntry2['movementType'],
  quantity: number,
  worldMonth: number
): { ok: boolean; error?: string; record?: CommodityInventoryRecord2 } {
  const q = roundQty(quantity);
  if (!Number.isFinite(q) || q < 0) return { ok: false, error: 'INVALID_QUANTITY' };
  if (q === 0) return { ok: true, record: ensureInventoryRecord(econ, scopeId, commodityId, worldMonth) };

  const rec = ensureInventoryRecord(econ, scopeId, commodityId, worldMonth);

  switch (movementType) {
    case 'PRODUCTION':
      rec.productionIn = roundQty(rec.productionIn + q);
      rec.availableStock = roundQty(rec.availableStock + q);
      break;
    case 'EXTRACTION':
      rec.extractionIn = roundQty(rec.extractionIn + q);
      rec.availableStock = roundQty(rec.availableStock + q);
      break;
    case 'ARRIVAL':
    case 'TRANSFER_IN':
      rec.arrivalsIn = roundQty(rec.arrivalsIn + q);
      rec.availableStock = roundQty(rec.availableStock + q);
      break;
    case 'RETURN':
      rec.returnsIn = roundQty(rec.returnsIn + q);
      rec.availableStock = roundQty(rec.availableStock + q);
      break;
    case 'CONSUMPTION':
      if (rec.availableStock + 0.0001 < q) return { ok: false, error: 'INSUFFICIENT_STOCK' };
      rec.consumptionOut = roundQty(rec.consumptionOut + q);
      rec.availableStock = Math.max(0, roundQty(rec.availableStock - q));
      break;
    case 'DEPARTURE':
    case 'TRANSFER_OUT':
      if (rec.availableStock + 0.0001 < q) return { ok: false, error: 'INSUFFICIENT_STOCK' };
      rec.departuresOut = roundQty(rec.departuresOut + q);
      rec.availableStock = Math.max(0, roundQty(rec.availableStock - q));
      break;
    case 'SPOILAGE':
      if (rec.availableStock + 0.0001 < q) return { ok: false, error: 'INSUFFICIENT_STOCK' };
      rec.spoilageOut = roundQty(rec.spoilageOut + q);
      rec.availableStock = Math.max(0, roundQty(rec.availableStock - q));
      break;
    case 'LOSS':
      if (rec.availableStock + 0.0001 < q) return { ok: false, error: 'INSUFFICIENT_STOCK' };
      rec.lossesOut = roundQty(rec.lossesOut + q);
      rec.availableStock = Math.max(0, roundQty(rec.availableStock - q));
      break;
    case 'RESERVE':
      if (rec.availableStock + 0.0001 < q) return { ok: false, error: 'INSUFFICIENT_STOCK_FOR_RESERVE' };
      rec.availableStock = Math.max(0, roundQty(rec.availableStock - q));
      rec.reservedStock = roundQty(rec.reservedStock + q);
      break;
    case 'RELEASE':
      if (rec.reservedStock + 0.0001 < q) return { ok: false, error: 'INSUFFICIENT_RESERVED_STOCK' };
      rec.reservedStock = Math.max(0, roundQty(rec.reservedStock - q));
      rec.availableStock = roundQty(rec.availableStock + q);
      break;
  }

  rec.lastUpdatedWorldMonth = worldMonth;
  return { ok: true, record: rec };
}

// =========================================================================
// 5. DETERMINISTIC INITIALIZATION (SINGLE WORLD ECONOMY)
// =========================================================================

export function ensureGlobalEconomyState(state: GameState, e2: Engine2RuntimeState): GlobalEconomyRuntimeState2 {
  if (e2.globalEconomy) {
    syncPersonalCashFromCanonical(state, e2.globalEconomy);
    return e2.globalEconomy;
  }

  const worldType = state.worldType ?? state.world.worldType;
  const seed = state.seed || 1;
  const deterministicWorldId = `world_${worldType}_${seed}`;
  const worldMonth = state.worldMonth ?? state.tick;
  const playerId = getCanonicalPlayerId(state);

  const currenciesById: Record<string, CurrencyDefinition2> =
    worldType === 'isekai'
      ? {
          cur_isk_gold: {
            currencyId: 'cur_isk_gold',
            worldScope: 'isekai',
            nameTh: 'เหรียญทองหลวง',
            symbol: 'G',
            minorUnitScale: 100,
            conversionRateToBase: 1,
            exchangeSpreadPct: 1.5,
            issuingAuthorityId: 'gov_isk_crown',
          },
          cur_isk_guild_note: {
            currencyId: 'cur_isk_guild_note',
            worldScope: 'isekai',
            nameTh: 'ตั๋วแลกเงินสมาคมการค้า',
            symbol: 'GN',
            minorUnitScale: 100,
            conversionRateToBase: 1.25,
            exchangeSpreadPct: 1.5,
            issuingAuthorityId: 'org_isk_merchant_guild',
          },
        }
      : {
          cur_hnt_credit: {
            currencyId: 'cur_hnt_credit',
            worldScope: 'hunter',
            nameTh: 'เครดิตกลางสหพันธ์',
            symbol: '฿',
            minorUnitScale: 100,
            conversionRateToBase: 1,
            exchangeSpreadPct: 1.2,
            issuingAuthorityId: 'gov_hnt_central',
          },
          cur_hnt_trade_unit: {
            currencyId: 'cur_hnt_trade_unit',
            worldScope: 'hunter',
            nameTh: 'หน่วยแลกเปลี่ยนการค้าระหว่างภูมิภาค',
            symbol: 'TU',
            minorUnitScale: 100,
            conversionRateToBase: 1.4,
            exchangeSpreadPct: 1.3,
            issuingAuthorityId: 'org_hnt_trade_board',
          },
        };

  const baseCurrencyId = worldType === 'isekai' ? 'cur_isk_gold' : 'cur_hnt_credit';

  const econ: GlobalEconomyRuntimeState2 = {
    version: PHASE_11_7_ECONOMY_VERSION,
    worldId: deterministicWorldId,
    worldType,
    baseCurrencyId,
    currenciesById,
    accountsById: {},
    ledgerTransactions: [],
    committedIdempotencyKeys: [],
    totalLedgerTransactionsCommitted: 0,
    inventoriesByScopeAndCommodity: {},
    marketsById: {},
    ordersById: {},
    facilitiesById: {},
    productionOrdersById: {},
    tradeRoutesById: {},
    shipmentsById: {},
    businessesById: {},
    ownershipsById: {},
    corporateGroupsById: {},
    ipRecordsById: {},
    ipLicensesById: {},
    banksById: {},
    depositAccountsById: {},
    loansById: {},
    stockInstrumentsById: {},
    investmentsById: {},
    mergersById: {},
    taxRulesById: {},
    publicBudgetsByJurisdiction: {},
    insuranceContractsById: {},
    financialGoalsById: {},
    householdsById: {},
    estateSettlementsById: {},
    economicCycle: {
      currentRegime: 'STABLE',
      pendingRegime: null,
      sustainCounterMonths: 0,
      requiredSustainMonths: 3,
      lastTransitionWorldMonth: worldMonth,
      regimeReasonTh: 'ภาวะเศรษฐกิจเริ่มต้นทรงตัวตามอุปสงค์และอุปทานพื้นฐาน',
    },
    macroHistory: [],
    lastProcessedWorldMonth: worldMonth - 1,
    lastQuarterlyWorldMonth: worldMonth - 1,
    lastYearlyWorldMonth: worldMonth - 1,
    openingBalanceMigrated: false,
    nextSequence: 0,
  };

  // System clearing & canonical accounts
  ensureAccount(econ, 'acct_equity_opening', 'system', 'ORGANIZATION', baseCurrencyId, 'บัญชีทุนเปิดยอดระบบ', worldMonth);
  ensureAccount(econ, 'acct_system_clearing', 'system', 'ORGANIZATION', baseCurrencyId, 'บัญชีปรับยอดระบบ', worldMonth);
  ensureAccount(econ, 'acct_market_clearing', 'system', 'ESCROW', baseCurrencyId, 'บัญชีพักชำระราคาตลาดกลาง', worldMonth);
  ensureAccount(econ, 'acct_escrow_global', 'system', 'ESCROW', baseCurrencyId, 'บัญชีเอสโครว์สัญญาการค้า', worldMonth);
  ensureAccount(econ, 'acct_transit_global', 'system', 'TRANSIT', baseCurrencyId, 'บัญชีขนส่งและค่าระวาง', worldMonth);

  // Player personal cash account (strictly synchronized with state.character.stats.money via OPENING_BALANCE without altering cash)
  const personalAcctId = getPersonalAccountId(playerId);
  ensureAccount(econ, personalAcctId, playerId, 'PERSONAL', baseCurrencyId, 'บัญชีเงินสดส่วนบุคคล', worldMonth);

  const initialMoney = Math.max(0, roundMoney(Number.isFinite(state.character.stats.money) ? state.character.stats.money : 0));
  if (initialMoney > 0) {
    // Directly establish opening balance via balanced ledger entry without adding extra cash to state.character.stats.money
    econ.accountsById[personalAcctId].balance = initialMoney;
    econ.accountsById['acct_equity_opening'].balance = roundMoney(-initialMoney);
    econ.totalLedgerTransactionsCommitted += 1;
    econ.ledgerTransactions.push({
      transactionId: nextEconId(econ, 'tx'),
      idempotencyKey: `opening_balance_${deterministicWorldId}_${playerId}`,
      worldId: deterministicWorldId,
      worldMonth,
      transactionType: 'OPENING_BALANCE',
      currencyId: baseCurrencyId,
      accountEntries: [
        { accountId: personalAcctId, side: 'DEBIT', amount: initialMoney, memoTh: 'ยกยอดเงินสดเริ่มต้น' },
        { accountId: 'acct_equity_opening', side: 'CREDIT', amount: initialMoney, memoTh: 'ทุนเปิดยอดยกมา' },
      ],
      resourceEntries: [],
      debitTotal: initialMoney,
      creditTotal: initialMoney,
      originRecordIds: [playerId],
      relatedContractIds: [],
      status: 'COMMITTED',
      stateRevision: 1,
      summaryTh: 'บันทึกยอดเงินสดเริ่มต้นเข้าสู่บัญชีแยกประเภท',
    });
    econ.committedIdempotencyKeys.push(`opening_balance_${deterministicWorldId}_${playerId}`);
  }
  econ.openingBalanceMigrated = true;

  // Household economy
  const householdId = `hh_${playerId}`;
  const hhAccountId = `acct_hh_${playerId}`;
  ensureAccount(econ, hhAccountId, householdId, 'HOUSEHOLD', baseCurrencyId, 'บัญชีกองกลางครอบครัว', worldMonth);
  const hhInitBalance = 2400;
  commitBalancedLedgerTransaction(state, econ, {
    idempotencyKey: `init_hh_${deterministicWorldId}`,
    transactionType: 'OPENING_BALANCE',
    accountEntries: [
      { accountId: hhAccountId, side: 'DEBIT', amount: hhInitBalance },
      { accountId: 'acct_equity_opening', side: 'CREDIT', amount: hhInitBalance },
    ],
    summaryTh: 'เงินสำรองครัวเรือนเริ่มต้น',
  });
  econ.householdsById[householdId] = {
    householdId,
    householdAccountId: hhAccountId,
    memberIds: [playerId],
    locationId: getCanonicalRegionId(state),
    monthlyIncomeTotal: 0,
    monthlyLivingExpenses: 180,
    monthlyEducationExpenses: 40,
    monthlyHealthExpenses: 30,
    monthlyHousingExpenses: 90,
    monthlyDebtService: 0,
    costOfLivingIndex: 100,
    lastProcessedWorldMonth: worldMonth - 1,
  };

  // Regional Markets (3 distinct regions with different supply/demand endowments)
  const regionConfigs =
    worldType === 'isekai'
      ? [
          { id: getCanonicalRegionId(state), marketId: 'mkt_central', nameTh: 'ตลาดหลวงนครกลาง', supplyMult: 1.0, demandMult: 1.08, tariff: 3, ctax: 4 },
          { id: 'reg_port_harbor', marketId: 'mkt_port', nameTh: 'ตลาดท่าเรือการค้าฝั่งตะวันออก', supplyMult: 1.22, demandMult: 0.94, tariff: 5, ctax: 3 },
          { id: 'reg_frontier_mine', marketId: 'mkt_frontier', nameTh: 'ตลาดชายแดนและเหมืองแร่เหนือ', supplyMult: 0.78, demandMult: 1.18, tariff: 2, ctax: 2 },
        ]
      : [
          { id: getCanonicalRegionId(state), marketId: 'mkt_central', nameTh: 'ตลาดกลางมหานคร', supplyMult: 1.0, demandMult: 1.08, tariff: 4, ctax: 5 },
          { id: 'reg_port_harbor', marketId: 'mkt_port', nameTh: 'ศูนย์กระจายสินค้าท่าเรืออุตสาหกรรม', supplyMult: 1.24, demandMult: 0.92, tariff: 6, ctax: 4 },
          { id: 'reg_frontier_mine', marketId: 'mkt_frontier', nameTh: 'ตลาดเขตอุตสาหกรรมและทรัพยากรภูมิภาค', supplyMult: 0.76, demandMult: 1.2, tariff: 3, ctax: 3 },
        ];

  const allowedCommodities = GlobalEconomyContentRegistry2.commodities.filter((c) =>
    isCommodityAllowedInWorld(state, e2, c.worldScope, c.requiresPostFirstGate)
  );
  // Seed top 28 active baseline commodities on every regional market (all 240 remain tradeable as markets unlock/produce)
  const seededCommodities = allowedCommodities.slice(0, 28);

  for (const rc of regionConfigs) {
    const market: RegionalMarket2 = {
      marketId: rc.marketId,
      locationId: rc.id,
      regionNameTh: rc.nameTh,
      currencyId: baseCurrencyId,
      availableCommodityIds: seededCommodities.map((c) => c.commodityId),
      referencePrices: {},
      indicativeBidPrices: {},
      indicativeAskPrices: {},
      lastExecutedPrices: {},
      effectiveDemandByCommodity: {},
      desiredDemandByCommodity: {},
      availableSupplyByCommodity: {},
      recentTradeVolumeByCommodity: {},
      priceHistoryByCommodity: {},
      marketLiquidity: 250000,
      tariffRatePct: rc.tariff,
      consumptionTaxPct: rc.ctax,
      restrictedCommodityIds: [],
      tradingStatus: 'OPEN',
    };
    for (let idx = 0; idx < seededCommodities.length; idx++) {
      const c = seededCommodities[idx];
      const localBias = 1 + (((idx * 7 + (rc.marketId === 'mkt_port' ? 3 : rc.marketId === 'mkt_frontier' ? 11 : 1)) % 9) - 4) * 0.04;
      const supply = roundQty(Math.max(15, 120 * rc.supplyMult * localBias));
      const demand = roundQty(Math.max(15, 115 * rc.demandMult / localBias));
      const eps = 10;
      const pressure = clamp(Math.log((demand + eps) / (supply + eps)), -2.5, 2.5);
      const refPrice = roundMoney(clamp(c.baseValue * Math.exp(c.elasticity * pressure), c.baseValue * 0.25, c.baseValue * 6));
      market.referencePrices[c.commodityId] = refPrice;
      market.indicativeBidPrices[c.commodityId] = roundMoney(refPrice * 0.97);
      market.indicativeAskPrices[c.commodityId] = roundMoney(refPrice * 1.03);
      market.lastExecutedPrices[c.commodityId] = refPrice;
      market.effectiveDemandByCommodity[c.commodityId] = demand;
      market.desiredDemandByCommodity[c.commodityId] = roundQty(demand * 1.08);
      market.availableSupplyByCommodity[c.commodityId] = supply;
      market.recentTradeVolumeByCommodity[c.commodityId] = 0;
      market.priceHistoryByCommodity[c.commodityId] = [];
      ensureInventoryRecord(econ, rc.marketId, c.commodityId, worldMonth, supply);
    }
    econ.marketsById[rc.marketId] = market;
  }

  // Trade Routes connecting regions
  const routes: TradeRoute2[] = [
    {
      routeId: 'route_central_port',
      originLocationId: regionConfigs[0].id,
      destinationLocationId: regionConfigs[1].id,
      transportMode: worldType === 'isekai' ? 'CARAVAN' : 'TRUCK_FLEET',
      capacity: 400,
      travelDurationMonths: 1,
      operatingCostPerUnit: 3.5,
      availability: 'OPEN',
      riskPct: 3,
      tariffPct: 2,
      isInternational: false,
    },
    {
      routeId: 'route_port_frontier',
      originLocationId: regionConfigs[1].id,
      destinationLocationId: regionConfigs[2].id,
      transportMode: worldType === 'isekai' ? 'RIVER_BARGE' : 'RAIL',
      capacity: 500,
      travelDurationMonths: 2,
      operatingCostPerUnit: 4.2,
      availability: 'OPEN',
      riskPct: 5,
      tariffPct: 4,
      isInternational: true,
    },
    {
      routeId: 'route_central_frontier',
      originLocationId: regionConfigs[0].id,
      destinationLocationId: regionConfigs[2].id,
      transportMode: worldType === 'isekai' ? 'CARAVAN' : 'TRUCK_FLEET',
      capacity: 300,
      travelDurationMonths: 2,
      operatingCostPerUnit: 5.0,
      availability: 'OPEN',
      riskPct: 6,
      tariffPct: 3,
      isInternational: false,
    },
  ];
  for (const r of routes) econ.tradeRoutesById[r.routeId] = r;

  // Financial Institutions (2 balanced banks per world)
  const bankConfigs =
    worldType === 'isekai'
      ? [
          { id: 'bank_royal_treasury', nameTh: 'ธนาคารหลวงและคลังรับฝากนครกลาง', equity: 500000, depRate: 3.2, loanRate: 8.5, minScore: 45 },
          { id: 'bank_merchant_guild', nameTh: 'สถาบันสินเชื่อสมาคมพาณิชย์', equity: 320000, depRate: 4.0, loanRate: 10.5, minScore: 35 },
        ]
      : [
          { id: 'bank_metro_central', nameTh: 'ธนาคารพาณิชย์มหานครกลาง', equity: 800000, depRate: 2.8, loanRate: 7.5, minScore: 45 },
          { id: 'bank_industrial_credit', nameTh: 'สถาบันสินเชื่ออุตสาหกรรมและผู้ประกอบการ', equity: 450000, depRate: 3.6, loanRate: 9.8, minScore: 35 },
        ];

  for (const bc of bankConfigs) {
    const bankAcctId = `acct_${bc.id}`;
    ensureAccount(econ, bankAcctId, bc.id, 'BANK', baseCurrencyId, bc.nameTh, worldMonth);
    commitBalancedLedgerTransaction(state, econ, {
      idempotencyKey: `init_bank_${deterministicWorldId}_${bc.id}`,
      transactionType: 'OPENING_BALANCE',
      accountEntries: [
        { accountId: bankAcctId, side: 'DEBIT', amount: bc.equity },
        { accountId: 'acct_equity_opening', side: 'CREDIT', amount: bc.equity },
      ],
      summaryTh: `ทุนจดทะเบียนเริ่มต้นของ ${bc.nameTh}`,
    });
    econ.banksById[bc.id] = {
      institutionId: bc.id,
      nameTh: bc.nameTh,
      worldScope: worldType,
      locationId: regionConfigs[0].id,
      bankAccountId: bankAcctId,
      cashReserves: bc.equity,
      totalCustomerDeposits: 0,
      totalLoanAssets: 0,
      equityCapital: bc.equity,
      baseDepositRateAnnualPct: bc.depRate,
      baseLoanRateAnnualPct: bc.loanRate,
      minCreditScore: bc.minScore,
      lendingModel: 'FUNDED_LENDING',
      solvencyStatus: 'HEALTHY',
    };
  }

  // Public Budget & Tax Rules
  const govJurisdiction = regionConfigs[0].id;
  const govAcctId = `acct_gov_${govJurisdiction}`;
  ensureAccount(econ, govAcctId, govJurisdiction, 'GOVERNMENT', baseCurrencyId, 'คลังสาธารณะภูมิภาคกลาง', worldMonth);
  commitBalancedLedgerTransaction(state, econ, {
    idempotencyKey: `init_gov_${deterministicWorldId}`,
    transactionType: 'OPENING_BALANCE',
    accountEntries: [
      { accountId: govAcctId, side: 'DEBIT', amount: 180000 },
      { accountId: 'acct_equity_opening', side: 'CREDIT', amount: 180000 },
    ],
    summaryTh: 'เงินคงคลังสาธารณะเริ่มต้น',
  });
  econ.publicBudgetsByJurisdiction[govJurisdiction] = {
    jurisdictionId: govJurisdiction,
    governmentAccountId: govAcctId,
    taxRevenueTotal: 0,
    otherRevenueTotal: 0,
    publicSpendingTotal: 0,
    infrastructureSpending: 0,
    educationSpending: 0,
    healthcareSpending: 0,
    publicDebtTotal: 0,
    reserves: 180000,
    collectedTaxKeys: [],
  };
  econ.taxRulesById['tax_business_std'] = {
    taxRuleId: 'tax_business_std',
    jurisdictionId: govJurisdiction,
    taxType: 'BUSINESS_TAX',
    ratePct: 12,
    exemptionThreshold: 200,
    active: true,
  };
  econ.taxRulesById['tax_trade_tariff'] = {
    taxRuleId: 'tax_trade_tariff',
    jurisdictionId: govJurisdiction,
    taxType: 'TRADE_TARIFF',
    ratePct: 4,
    exemptionThreshold: 0,
    active: true,
  };

  // Seed 3 Autonomous NPC Anchor Businesses + Public Stock Instruments
  const npcBizSpecs =
    worldType === 'isekai'
      ? [
          { id: 'biz_npc_grain_mill', arch: 'biz_com_01', nameTh: 'โรงโม่ธัญพืชตระกูลวาริน', cap: 60000, ticker: 'VRM', supplyCom: 'com_grain', outCom: 'com_flour', rec: 'rec_com_01_mill_flour' },
          { id: 'biz_npc_steelworks', arch: 'biz_com_10', nameTh: 'โรงหลอมเหล็กกล้ากิลด์ช่างหลวง', cap: 95000, ticker: 'RGF', supplyCom: 'com_iron_ore', outCom: 'com_iron_ingot', rec: 'rec_com_21_smelt_iron' },
          { id: 'biz_npc_textile', arch: 'biz_com_12', nameTh: 'ห้างทอผ้าไหมตะวันออก', cap: 72000, ticker: 'EST', supplyCom: 'com_raw_fiber', outCom: 'com_cloth', rec: 'rec_com_33_weave_cloth' },
        ]
      : [
          { id: 'biz_npc_grain_mill', arch: 'biz_com_01', nameTh: 'บริษัท เกษตรอุตสาหกรรมกลาง จำกัด', cap: 90000, ticker: 'CAG', supplyCom: 'com_grain', outCom: 'com_flour', rec: 'rec_com_01_mill_flour' },
          { id: 'biz_npc_steelworks', arch: 'biz_com_10', nameTh: 'บริษัท โลหะโครงสร้างสหพันธ์ จำกัด', cap: 140000, ticker: 'FMS', supplyCom: 'com_iron_ore', outCom: 'com_iron_ingot', rec: 'rec_com_21_smelt_iron' },
          { id: 'biz_npc_textile', arch: 'biz_com_12', nameTh: 'บริษัท สิ่งทอและเวชภัณฑ์นครหลวง จำกัด', cap: 110000, ticker: 'MTX', supplyCom: 'com_raw_fiber', outCom: 'com_cloth', rec: 'rec_com_33_weave_cloth' },
        ];

  for (let i = 0; i < npcBizSpecs.length; i++) {
    const spec = npcBizSpecs[i];
    const ownerNpcId = `npc_founder_${i + 1}`;
    const bizAcctId = `acct_${spec.id}`;
    const npcAcctId = `acct_${ownerNpcId}`;
    ensureAccount(econ, npcAcctId, ownerNpcId, 'PERSONAL', baseCurrencyId, `บัญชีเจ้าของกิจการ NPC ${i + 1}`, worldMonth);
    ensureAccount(econ, bizAcctId, spec.id, 'BUSINESS', baseCurrencyId, `บัญชีธุรกิจ ${spec.nameTh}`, worldMonth);
    commitBalancedLedgerTransaction(state, econ, {
      idempotencyKey: `init_npc_biz_${deterministicWorldId}_${spec.id}`,
      transactionType: 'OPENING_BALANCE',
      accountEntries: [
        { accountId: bizAcctId, side: 'DEBIT', amount: spec.cap },
        { accountId: 'acct_equity_opening', side: 'CREDIT', amount: spec.cap },
      ],
      summaryTh: `ทุนตั้งต้นกิจการ ${spec.nameTh}`,
    });

    const facId = `fac_${spec.id}`;
    const arch = GlobalEconomyContentRegistry2.businessArchetypeById[spec.arch];
    econ.facilitiesById[facId] = {
      facilityId: facId,
      ownerId: spec.id,
      businessId: spec.id,
      locationId: regionConfigs[i % regionConfigs.length].id,
      facilityType: 'MILL',
      nameTh: `โรงงานหลัก ${spec.nameTh}`,
      installedTechnologyIds: [],
      equipmentCapacity: 25,
      availableLabor: 30,
      availableEnergy: 30,
      operationalCapacity: 25,
      condition: 95,
      maintenanceState: 'OPTIMAL',
    };
    ensureInventoryRecord(econ, spec.id, spec.supplyCom, worldMonth, 60);
    ensureInventoryRecord(econ, spec.id, 'com_firewood', worldMonth, 40);
    ensureInventoryRecord(econ, spec.id, 'com_coal', worldMonth, 40);
    ensureInventoryRecord(econ, spec.id, 'com_charcoal', worldMonth, 40);

    const stockId = `stk_${spec.id}`;
    econ.businessesById[spec.id] = {
      businessId: spec.id,
      archetypeId: spec.arch,
      nameTh: spec.nameTh,
      worldScope: worldType,
      industryId: arch?.industryId || 'ind_com_food_processing',
      legalForm: 'PUBLIC_COMPANY',
      founderIds: [ownerNpcId],
      locationId: regionConfigs[i % regionConfigs.length].id,
      operatingStatus: 'OPERATING',
      financialAccountId: bizAcctId,
      facilityIds: [facId],
      employmentContracts: [],
      strategy: 'LONG_TERM_GROWTH',
      operatingBudgetMonthly: 1200,
      researchBudgetMonthly: 200,
      issuedShares: 1000,
      treasuryShares: 0,
      retainedEarnings: Math.round(spec.cap * 0.25),
      equipmentBookValue: Math.round(spec.cap * 0.4),
      propertyBookValue: Math.round(spec.cap * 0.3),
      brandRecognition: 22,
      preferredSupplierId: 'mkt_central',
      monthlyRevenue: 0,
      monthlyCogs: 0,
      monthlyOperatingExpenses: 0,
      monthlyInterestExpense: 0,
      monthlyTaxesPaid: 0,
      monthlyNetProfit: 0,
      consecutiveLossMonths: 0,
      foundedWorldMonth: worldMonth,
      isPubliclyListed: true,
      stockInstrumentId: stockId,
      historicalMetrics: [],
      historicalRecordIds: [],
    };
    econ.ownershipsById[`own_${ownerNpcId}_${spec.id}`] = {
      ownershipId: `own_${ownerNpcId}_${spec.id}`,
      ownerId: ownerNpcId,
      entityId: spec.id,
      shareClassId: 'COMMON',
      shareUnits: 1000,
      votingRightsPct: 100,
      economicRightsPct: 100,
      acquisitionCostTotal: spec.cap,
      acquisitionRecordId: `init_${spec.id}`,
      acquiredWorldMonth: worldMonth,
    };
    const initPrice = roundMoney((spec.cap * 1.5) / 1000);
    econ.stockInstrumentsById[stockId] = {
      instrumentId: stockId,
      issuerBusinessId: spec.id,
      ticker: spec.ticker,
      nameTh: `หุ้นสามัญ ${spec.nameTh}`,
      issuedShares: 1000,
      tradableShares: 400,
      tradingMarketId: 'mkt_central',
      quotedPrice: initPrice,
      lastTradePrice: initPrice,
      estimatedFundamentalPrice: initPrice,
      tradingStatus: 'LISTED',
      splitRatioCumulative: 1,
    };
  }

  e2.globalEconomy = econ;
  return econ;
}

// =========================================================================
// 6. DYNAMIC BOUNDED PRICE FORMATION (Section 10)
// =========================================================================

export function recomputeMarketPrices(econ: GlobalEconomyRuntimeState2, marketId: string, worldMonth: number, recordHistory = true): void {
  const mkt = econ.marketsById[marketId];
  if (!mkt) return;
  const eps = 10;

  for (const comId of mkt.availableCommodityIds) {
    const def = GlobalEconomyContentRegistry2.commodityById[comId];
    if (!def) continue;
    const inv = econ.inventoriesByScopeAndCommodity[inventoryKey(marketId, comId)];
    const supply = Math.max(0, inv ? inv.availableStock : mkt.availableSupplyByCommodity[comId] || 0);
    mkt.availableSupplyByCommodity[comId] = supply;

    const effDemand = Math.max(0, mkt.effectiveDemandByCommodity[comId] ?? 50);
    const prevRef = mkt.referencePrices[comId] || def.baseValue;
    const pressure = clamp(Math.log((effDemand + eps) / (supply + eps)), -2.5, 2.5);
    const targetPrice = clamp(def.baseValue * Math.exp(def.elasticity * pressure), def.baseValue * 0.25, def.baseValue * 6.0);
    const nextPrice = roundMoney(clamp(prevRef + 0.35 * (targetPrice - prevRef), def.baseValue * 0.25, def.baseValue * 6.0));

    mkt.referencePrices[comId] = nextPrice;
    mkt.indicativeBidPrices[comId] = roundMoney(Math.max(0.01, nextPrice * 0.97));
    mkt.indicativeAskPrices[comId] = roundMoney(nextPrice * 1.03);

    if (recordHistory) {
      const hist = mkt.priceHistoryByCommodity[comId] || [];
      hist.push({
        worldMonth,
        referencePrice: nextPrice,
        executedPrice: mkt.lastExecutedPrices[comId] || nextPrice,
        volume: mkt.recentTradeVolumeByCommodity[comId] || 0,
        effectiveDemand: effDemand,
        availableSupply: supply,
      });
      if (hist.length > 12) hist.splice(0, hist.length - 12);
      mkt.priceHistoryByCommodity[comId] = hist;
    }
  }
}

// =========================================================================
// 7. ORDER BOOK & TRADE EXECUTION (Section 11)
// =========================================================================

export function placeMarketOrder(
  state: GameState,
  e2: Engine2RuntimeState,
  payload: {
    idempotencyKey?: string;
    ownerId?: string;
    accountId?: string;
    marketId: string;
    commodityId: string;
    side: 'BUY' | 'SELL';
    orderType?: MarketOrder2['orderType'];
    quantity: number;
    limitPrice: number;
    expiryMonths?: number;
  }
): { ok: boolean; error?: string; order?: MarketOrder2; filledQuantity?: number; executedPrice?: number } {
  const econ = ensureGlobalEconomyState(state, e2);
  syncPersonalCashFromCanonical(state, econ);
  const ownerId = payload.ownerId || getCanonicalPlayerId(state);
  const accountId = payload.accountId || getPersonalAccountId(ownerId);
  const market = econ.marketsById[payload.marketId];
  const comDef = GlobalEconomyContentRegistry2.commodityById[payload.commodityId];

  if (!market) return { ok: false, error: 'UNKNOWN_MARKET' };
  if (!comDef) return { ok: false, error: 'UNKNOWN_COMMODITY' };
  if (!isCommodityAllowedInWorld(state, e2, comDef.worldScope, comDef.requiresPostFirstGate)) {
    return { ok: false, error: 'COMMODITY_LOCKED_FOR_WORLD_OR_GATE' };
  }
  if (!Number.isFinite(payload.quantity) || payload.quantity <= 0) return { ok: false, error: 'INVALID_QUANTITY' };
  if (!Number.isFinite(payload.limitPrice) || payload.limitPrice <= 0) return { ok: false, error: 'INVALID_PRICE' };

  const idempKey = payload.idempotencyKey || `ord_${ownerId}_${payload.marketId}_${payload.commodityId}_${(state.worldMonth ?? state.tick)}_${econ.nextSequence + 1}`;
  const existingOrder = Object.values(econ.ordersById).find((o) => o.idempotencyKey === idempKey);
  if (existingOrder) {
    return { ok: true, order: existingOrder, filledQuantity: existingOrder.filledQuantity };
  }

  const qty = roundQty(payload.quantity);
  const limitPrice = roundMoney(payload.limitPrice);
  const acct = econ.accountsById[accountId];
  if (!acct) return { ok: false, error: 'UNKNOWN_ACCOUNT' };

  let reservedFunds = 0;
  let reservedInventory = 0;

  if (payload.side === 'BUY') {
    const needed = roundMoney(qty * limitPrice);
    if (acct.balance + 0.001 < needed) return { ok: false, error: 'INSUFFICIENT_FUNDS' };
    acct.balance = roundMoney(acct.balance - needed);
    acct.reservedBalance = roundMoney(acct.reservedBalance + needed);
    syncCanonicalCashFromPersonalAccount(state, econ, accountId);
    reservedFunds = needed;
  } else {
    const res = recordStockMovement(econ, ownerId, payload.commodityId, 'RESERVE', qty, (state.worldMonth ?? state.tick));
    if (!res.ok) return { ok: false, error: res.error || 'INSUFFICIENT_STOCK' };
    reservedInventory = qty;
  }

  const order: MarketOrder2 = {
    orderId: nextEconId(econ, 'ord'),
    idempotencyKey: idempKey,
    ownerId,
    accountId,
    marketId: payload.marketId,
    commodityId: payload.commodityId,
    side: payload.side,
    orderType: payload.orderType || 'LIMIT',
    quantity: qty,
    filledQuantity: 0,
    limitPrice,
    reservedFunds,
    reservedInventory,
    createdWorldMonth: (state.worldMonth ?? state.tick),
    expiryWorldMonth: (state.worldMonth ?? state.tick) + Math.max(1, payload.expiryMonths || 3),
    status: 'OPEN',
  };
  econ.ordersById[order.orderId] = order;

  if (!market.availableCommodityIds.includes(payload.commodityId)) {
    market.availableCommodityIds.push(payload.commodityId);
    market.referencePrices[payload.commodityId] = comDef.baseValue;
    market.indicativeBidPrices[payload.commodityId] = roundMoney(comDef.baseValue * 0.97);
    market.indicativeAskPrices[payload.commodityId] = roundMoney(comDef.baseValue * 1.03);
    market.lastExecutedPrices[payload.commodityId] = comDef.baseValue;
  }

  const matchRes = matchMarketOrders(state, econ, payload.marketId, payload.commodityId);
  return {
    ok: true,
    order: econ.ordersById[order.orderId],
    filledQuantity: econ.ordersById[order.orderId].filledQuantity,
    executedPrice: matchRes.lastExecutedPrice,
  };
}

export function cancelMarketOrder(
  state: GameState,
  e2: Engine2RuntimeState,
  orderId: string
): { ok: boolean; error?: string; refundedFunds?: number; refundedInventory?: number } {
  const econ = ensureGlobalEconomyState(state, e2);
  const order = econ.ordersById[orderId];
  if (!order) return { ok: false, error: 'UNKNOWN_ORDER' };
  if (order.status !== 'OPEN' && order.status !== 'PARTIALLY_FILLED') {
    return { ok: false, error: 'ORDER_NOT_CANCELLABLE' };
  }

  let refundedFunds = 0;
  let refundedInventory = 0;

  if (order.side === 'BUY' && order.reservedFunds > 0) {
    const acct = econ.accountsById[order.accountId];
    if (acct) {
      refundedFunds = roundMoney(order.reservedFunds);
      acct.reservedBalance = Math.max(0, roundMoney(acct.reservedBalance - refundedFunds));
      acct.balance = roundMoney(acct.balance + refundedFunds);
      syncCanonicalCashFromPersonalAccount(state, econ, order.accountId);
    }
    order.reservedFunds = 0;
  }
  if (order.side === 'SELL' && order.reservedInventory > 0) {
    refundedInventory = roundQty(order.reservedInventory);
    recordStockMovement(econ, order.ownerId, order.commodityId, 'RELEASE', refundedInventory, (state.worldMonth ?? state.tick));
    order.reservedInventory = 0;
  }

  order.status = 'CANCELLED';
  return { ok: true, refundedFunds, refundedInventory };
}

export function matchMarketOrders(
  state: GameState,
  econ: GlobalEconomyRuntimeState2,
  marketId: string,
  commodityId: string
): { fillsCount: number; totalVolume: number; lastExecutedPrice?: number } {
  const market = econ.marketsById[marketId];
  if (!market) return { fillsCount: 0, totalVolume: 0 };

  const buys = Object.values(econ.ordersById)
    .filter((o) => o.marketId === marketId && o.commodityId === commodityId && o.side === 'BUY' && (o.status === 'OPEN' || o.status === 'PARTIALLY_FILLED'))
    .sort((a, b) => b.limitPrice - a.limitPrice || a.createdWorldMonth - b.createdWorldMonth);

  const sells = Object.values(econ.ordersById)
    .filter((o) => o.marketId === marketId && o.commodityId === commodityId && o.side === 'SELL' && (o.status === 'OPEN' || o.status === 'PARTIALLY_FILLED'))
    .sort((a, b) => a.limitPrice - b.limitPrice || a.createdWorldMonth - b.createdWorldMonth);

  let fillsCount = 0;
  let totalVolume = 0;
  let lastExecutedPrice: number | undefined;

  // 1. Order-to-Order matching (real counterparty fills with partial fill support)
  for (const buy of buys) {
    for (const sell of sells) {
      const buyRem = roundQty(buy.quantity - buy.filledQuantity);
      const sellRem = roundQty(sell.quantity - sell.filledQuantity);
      if (buyRem <= 0) break;
      if (sellRem <= 0) continue;
      if (buy.ownerId === sell.ownerId) continue; // Prevent wash trading
      if (buy.limitPrice < sell.limitPrice) continue;

      const fillQty = roundQty(Math.min(buyRem, sellRem));
      const execPrice = roundMoney((buy.limitPrice + sell.limitPrice) / 2);
      const tradeValue = roundMoney(fillQty * execPrice);
      const buyReserveUsed = roundMoney(fillQty * buy.limitPrice);
      const buyRefund = roundMoney(Math.max(0, buyReserveUsed - tradeValue));

      const buyAcct = econ.accountsById[buy.accountId];
      const sellAcct = econ.accountsById[sell.accountId];
      if (!buyAcct || !sellAcct) continue;

      // Release reserved funds from buyer into available before balanced ledger transfer
      const actualReserveRelease = Math.min(buy.reservedFunds, buyReserveUsed);
      buyAcct.reservedBalance = Math.max(0, roundMoney(buyAcct.reservedBalance - actualReserveRelease));
      buyAcct.balance = roundMoney(buyAcct.balance + actualReserveRelease);
      buy.reservedFunds = Math.max(0, roundMoney(buy.reservedFunds - actualReserveRelease));

      const txRes = commitBalancedLedgerTransaction(state, econ, {
        idempotencyKey: `fill_${buy.orderId}_${sell.orderId}_${fillsCount}_${roundQty(buy.filledQuantity + fillQty)}`,
        transactionType: 'MARKET_TRADE',
        accountEntries: [
          { accountId: sell.accountId, side: 'DEBIT', amount: tradeValue, memoTh: `รับชำระค่าสินค้า ${commodityId}` },
          { accountId: buy.accountId, side: 'CREDIT', amount: tradeValue, memoTh: `ชำระค่าสินค้า ${commodityId}` },
        ],
        originRecordIds: [buy.orderId, sell.orderId],
        summaryTh: `จับคู่ซื้อขาย ${commodityId} จำนวน ${fillQty} ราคา ${execPrice}`,
      });
      if (!txRes.ok) {
        // Rollback reserve release on failure
        buyAcct.balance = roundMoney(buyAcct.balance - actualReserveRelease);
        buyAcct.reservedBalance = roundMoney(buyAcct.reservedBalance + actualReserveRelease);
        buy.reservedFunds = roundMoney(buy.reservedFunds + actualReserveRelease);
        continue;
      }

      // Transfer physical inventory from seller's reserved stock to buyer's available stock
      const sellerInv = ensureInventoryRecord(econ, sell.ownerId, commodityId, (state.worldMonth ?? state.tick));
      sellerInv.reservedStock = Math.max(0, roundQty(sellerInv.reservedStock - fillQty));
      sellerInv.departuresOut = roundQty(sellerInv.departuresOut + fillQty);
      sell.reservedInventory = Math.max(0, roundQty(sell.reservedInventory - fillQty));
      recordStockMovement(econ, buy.ownerId, commodityId, 'ARRIVAL', fillQty, (state.worldMonth ?? state.tick));

      buy.filledQuantity = roundQty(buy.filledQuantity + fillQty);
      sell.filledQuantity = roundQty(sell.filledQuantity + fillQty);
      buy.status = buy.filledQuantity >= buy.quantity - 0.0001 ? 'FILLED' : 'PARTIALLY_FILLED';
      sell.status = sell.filledQuantity >= sell.quantity - 0.0001 ? 'FILLED' : 'PARTIALLY_FILLED';

      // Refund any unused limit spread already sits in buyAcct.balance (since we released buyReserveUsed and only debited tradeValue)
      void buyRefund;
      syncCanonicalCashFromPersonalAccount(state, econ, buy.accountId);
      syncCanonicalCashFromPersonalAccount(state, econ, sell.accountId);

      market.lastExecutedPrices[commodityId] = execPrice;
      market.recentTradeVolumeByCommodity[commodityId] = roundQty((market.recentTradeVolumeByCommodity[commodityId] || 0) + fillQty);
      fillsCount += 1;
      totalVolume = roundQty(totalVolume + fillQty);
      lastExecutedPrice = execPrice;
    }
  }

  // 2. IMMEDIATE order matching against actual regional market physical stock (never creates goods from thin air)
  const marketInv = ensureInventoryRecord(econ, marketId, commodityId, (state.worldMonth ?? state.tick));
  const askPrice = market.indicativeAskPrices[commodityId] || market.referencePrices[commodityId] || 50;
  const bidPrice = market.indicativeBidPrices[commodityId] || market.referencePrices[commodityId] || 48;

  for (const buy of buys) {
    if (buy.orderType !== 'IMMEDIATE') continue;
    const rem = roundQty(buy.quantity - buy.filledQuantity);
    if (rem <= 0) continue;
    if (buy.limitPrice < askPrice) continue;
    const availableInMarket = Math.max(0, marketInv.availableStock);
    if (availableInMarket <= 0) continue;

    const fillQty = roundQty(Math.min(rem, availableInMarket));
    const tradeValue = roundMoney(fillQty * askPrice);
    const buyReserveUsed = roundMoney(fillQty * buy.limitPrice);
    const buyAcct = econ.accountsById[buy.accountId];
    if (!buyAcct) continue;

    const releaseAmt = Math.min(buy.reservedFunds, buyReserveUsed);
    buyAcct.reservedBalance = Math.max(0, roundMoney(buyAcct.reservedBalance - releaseAmt));
    buyAcct.balance = roundMoney(buyAcct.balance + releaseAmt);
    buy.reservedFunds = Math.max(0, roundMoney(buy.reservedFunds - releaseAmt));

    const txRes = commitBalancedLedgerTransaction(state, econ, {
      idempotencyKey: `mkt_buy_fill_${buy.orderId}_${roundQty(buy.filledQuantity + fillQty)}`,
      transactionType: 'MARKET_TRADE',
      accountEntries: [
        { accountId: 'acct_market_clearing', side: 'DEBIT', amount: tradeValue },
        { accountId: buy.accountId, side: 'CREDIT', amount: tradeValue },
      ],
      originRecordIds: [buy.orderId, marketId],
      summaryTh: `ซื้อสินค้า ${commodityId} จากตลาด ${market.regionNameTh}`,
    });
    if (!txRes.ok) continue;

    recordStockMovement(econ, marketId, commodityId, 'DEPARTURE', fillQty, (state.worldMonth ?? state.tick));
    recordStockMovement(econ, buy.ownerId, commodityId, 'ARRIVAL', fillQty, (state.worldMonth ?? state.tick));

    buy.filledQuantity = roundQty(buy.filledQuantity + fillQty);
    buy.status = buy.filledQuantity >= buy.quantity - 0.0001 ? 'FILLED' : 'PARTIALLY_FILLED';
    market.availableSupplyByCommodity[commodityId] = marketInv.availableStock;
    market.lastExecutedPrices[commodityId] = askPrice;
    market.recentTradeVolumeByCommodity[commodityId] = roundQty((market.recentTradeVolumeByCommodity[commodityId] || 0) + fillQty);
    fillsCount += 1;
    totalVolume = roundQty(totalVolume + fillQty);
    lastExecutedPrice = askPrice;
  }

  for (const sell of sells) {
    if (sell.orderType !== 'IMMEDIATE') continue;
    const rem = roundQty(sell.quantity - sell.filledQuantity);
    if (rem <= 0) continue;
    if (sell.limitPrice > bidPrice) continue;
    const maxLiquidityQty = Math.floor(market.marketLiquidity / Math.max(1, bidPrice));
    if (maxLiquidityQty <= 0) continue;

    const fillQty = roundQty(Math.min(rem, maxLiquidityQty));
    const tradeValue = roundMoney(fillQty * bidPrice);
    const txRes = commitBalancedLedgerTransaction(state, econ, {
      idempotencyKey: `mkt_sell_fill_${sell.orderId}_${roundQty(sell.filledQuantity + fillQty)}`,
      transactionType: 'MARKET_TRADE',
      accountEntries: [
        { accountId: sell.accountId, side: 'DEBIT', amount: tradeValue },
        { accountId: 'acct_market_clearing', side: 'CREDIT', amount: tradeValue },
      ],
      originRecordIds: [sell.orderId, marketId],
      summaryTh: `ขายสินค้า ${commodityId} เข้าสู่ตลาด ${market.regionNameTh}`,
    });
    if (!txRes.ok) continue;

    const sellerInv = ensureInventoryRecord(econ, sell.ownerId, commodityId, (state.worldMonth ?? state.tick));
    sellerInv.reservedStock = Math.max(0, roundQty(sellerInv.reservedStock - fillQty));
    sellerInv.departuresOut = roundQty(sellerInv.departuresOut + fillQty);
    sell.reservedInventory = Math.max(0, roundQty(sell.reservedInventory - fillQty));
    recordStockMovement(econ, marketId, commodityId, 'ARRIVAL', fillQty, (state.worldMonth ?? state.tick));

    market.marketLiquidity = Math.max(0, roundMoney(market.marketLiquidity - tradeValue * 0.25));
    sell.filledQuantity = roundQty(sell.filledQuantity + fillQty);
    sell.status = sell.filledQuantity >= sell.quantity - 0.0001 ? 'FILLED' : 'PARTIALLY_FILLED';
    market.availableSupplyByCommodity[commodityId] = marketInv.availableStock;
    market.lastExecutedPrices[commodityId] = bidPrice;
    market.recentTradeVolumeByCommodity[commodityId] = roundQty((market.recentTradeVolumeByCommodity[commodityId] || 0) + fillQty);
    fillsCount += 1;
    totalVolume = roundQty(totalVolume + fillQty);
    lastExecutedPrice = bidPrice;
  }

  return { fillsCount, totalVolume, lastExecutedPrice };
}

// =========================================================================
// 8. INDUSTRIAL PRODUCTION ENGINE (Section 12 & 13)
// =========================================================================

function isTechnologyAdoptedForFacility(
  e2: Engine2RuntimeState,
  facility: ProductionFacility2,
  techId: string
): boolean {
  if (facility.installedTechnologyIds.includes(techId)) return true;
  const civ = e2.civilization;
  if (!civ || !civ.techAdoptionsByKey) return false;
  // Strictly requires ADOPTED or WIDELY_ADOPTED with real operationalCapacity (DISCOVERED alone NEVER grants bonus!)
  const key = `${facility.locationId}::${techId}`;
  const adopt = civ.techAdoptionsByKey[key];
  if (
    adopt &&
    adopt.operationalCapacity > 0 &&
    (adopt.lifecycleStatus === 'EARLY_ADOPTION' ||
      adopt.lifecycleStatus === 'ESTABLISHED')
  ) {
    return true;
  }
  return false;
}

export function executeProductionOrder(
  state: GameState,
  e2: Engine2RuntimeState,
  payload: {
    businessId: string;
    facilityId: string;
    recipeId: string;
    requestedBatches: number;
  }
): { ok: boolean; error?: string; order?: ProductionOrder2; outputsProduced?: Record<string, number> } {
  const econ = ensureGlobalEconomyState(state, e2);
  const biz = econ.businessesById[payload.businessId];
  const fac = econ.facilitiesById[payload.facilityId];
  const recipe = GlobalEconomyContentRegistry2.recipeById[payload.recipeId];

  if (!biz) return { ok: false, error: 'UNKNOWN_BUSINESS' };
  if (!fac || fac.businessId !== biz.businessId) return { ok: false, error: 'UNKNOWN_FACILITY' };
  if (!recipe) return { ok: false, error: 'UNKNOWN_RECIPE' };
  if (!isCommodityAllowedInWorld(state, e2, recipe.worldScope, recipe.requiresPostFirstGate)) {
    return { ok: false, error: 'RECIPE_LOCKED_FOR_WORLD_OR_GATE' };
  }
  if (!Number.isFinite(payload.requestedBatches) || payload.requestedBatches <= 0) {
    return { ok: false, error: 'INVALID_BATCHES' };
  }
  if (fac.maintenanceState === 'HALTED' || fac.condition <= 5) {
    return { ok: false, error: 'FACILITY_HALTED' };
  }

  const installedCap = Math.max(0, fac.equipmentCapacity);
  const operationalCap = Math.max(0, fac.operationalCapacity * (fac.condition / 100));
  const laborLimit = recipe.laborUnitsRequired > 0 ? fac.availableLabor / recipe.laborUnitsRequired : payload.requestedBatches;
  const energyLimit = recipe.energyUnitsRequired > 0 ? fac.availableEnergy / recipe.energyUnitsRequired : payload.requestedBatches;

  let inputLimit = Number.POSITIVE_INFINITY;
  for (const [inpCom, perBatch] of Object.entries(recipe.inputCommodities)) {
    if (perBatch <= 0) continue;
    const inv = ensureInventoryRecord(econ, biz.businessId, inpCom, (state.worldMonth ?? state.tick));
    inputLimit = Math.min(inputLimit, inv.availableStock / perBatch);
  }
  if (!Number.isFinite(inputLimit)) inputLimit = 0;

  const rawMin = Math.min(payload.requestedBatches, installedCap, operationalCap, inputLimit, laborLimit, energyLimit);
  const actualBatches = Math.floor(rawMin);

  let limitingConstraint: ProductionOrder2['limitingConstraint'] = 'NONE';
  if (actualBatches < payload.requestedBatches) {
    if (inputLimit <= installedCap && inputLimit <= operationalCap && inputLimit <= laborLimit && inputLimit <= energyLimit) {
      limitingConstraint = 'INPUTS';
    } else if (laborLimit <= installedCap && laborLimit <= operationalCap && laborLimit <= energyLimit) {
      limitingConstraint = 'LABOR';
    } else if (energyLimit <= installedCap && energyLimit <= operationalCap) {
      limitingConstraint = 'ENERGY';
    } else if (operationalCap <= installedCap) {
      limitingConstraint = 'OPERATIONAL_CAPACITY';
    } else {
      limitingConstraint = 'INSTALLED_CAPACITY';
    }
  }

  if (actualBatches <= 0) {
    return { ok: false, error: `PRODUCTION_BLOCKED_BY_${limitingConstraint}` };
  }

  // Consume real input commodities atomically
  for (const [inpCom, perBatch] of Object.entries(recipe.inputCommodities)) {
    const consumeQty = roundQty(perBatch * actualBatches);
    const res = recordStockMovement(econ, biz.businessId, inpCom, 'CONSUMPTION', consumeQty, (state.worldMonth ?? state.tick));
    if (!res.ok) return { ok: false, error: `INPUT_CONSUME_FAILED:${inpCom}` };
  }

  // Tech efficiency bonus applies ONLY when technology is genuinely adopted/installed
  const techAdopted =
    recipe.requiredTechnologyIds.length > 0 &&
    recipe.requiredTechnologyIds.every((tid) => isTechnologyAdoptedForFacility(e2, fac, tid));
  const efficiencyMult = techAdopted ? recipe.techEfficiencyBonusMultiplier : 1.0;

  const outputsProduced: Record<string, number> = {};
  for (const [outCom, perBatch] of Object.entries(recipe.outputCommodities)) {
    const outQty = roundQty(perBatch * actualBatches * efficiencyMult);
    recordStockMovement(econ, biz.businessId, outCom, 'PRODUCTION', outQty, (state.worldMonth ?? state.tick));
    outputsProduced[outCom] = outQty;
  }
  for (const [byCom, perBatch] of Object.entries(recipe.byproducts)) {
    const byQty = roundQty(perBatch * actualBatches);
    if (byQty > 0) {
      recordStockMovement(econ, biz.businessId, byCom, 'PRODUCTION', byQty, (state.worldMonth ?? state.tick));
    }
  }

  // Maintenance wear
  fac.condition = clamp(roundMoney(fac.condition - recipe.maintenanceWearPerRun * actualBatches), 0, 100);
  fac.maintenanceState =
    fac.condition <= 5 ? 'HALTED' : fac.condition < 35 ? 'DEGRADED' : fac.condition < 70 ? 'WORN' : 'OPTIMAL';

  const prodOrder: ProductionOrder2 = {
    productionOrderId: nextEconId(econ, 'prod'),
    businessId: biz.businessId,
    facilityId: fac.facilityId,
    recipeId: recipe.recipeId,
    requestedBatches: payload.requestedBatches,
    actualBatches,
    limitingConstraint,
    startedWorldMonth: (state.worldMonth ?? state.tick),
    completionWorldMonth: (state.worldMonth ?? state.tick) + Math.max(0, recipe.productionDurationMonths - 1),
    status: 'COMPLETED',
    technologyVersionUsed: techAdopted ? recipe.requiredTechnologyIds.join(',') : 'BASELINE',
  };
  econ.productionOrdersById[prodOrder.productionOrderId] = prodOrder;

  return { ok: true, order: prodOrder, outputsProduced };
}

// =========================================================================
// 9. LOGISTICS, TRADE ROUTES & IN-TRANSIT CONSERVATION (Section 14)
// =========================================================================

export function dispatchEconomyShipment(
  state: GameState,
  e2: Engine2RuntimeState,
  payload: {
    ownerId?: string;
    payerAccountId?: string;
    senderScopeId: string;
    recipientScopeId: string;
    routeId: string;
    commodityId: string;
    quantity: number;
    insuranceContractId?: string;
  }
): { ok: boolean; error?: string; shipment?: EconomyShipment2 } {
  const econ = ensureGlobalEconomyState(state, e2);
  const route = econ.tradeRoutesById[payload.routeId];
  if (!route) return { ok: false, error: 'UNKNOWN_ROUTE' };
  if (route.availability === 'CLOSED') return { ok: false, error: 'ROUTE_CLOSED' };
  if (!Number.isFinite(payload.quantity) || payload.quantity <= 0) return { ok: false, error: 'INVALID_QUANTITY' };

  const qty = roundQty(Math.min(payload.quantity, route.capacity));
  const ownerId = payload.ownerId || getCanonicalPlayerId(state);
  const payerAccountId = payload.payerAccountId || getPersonalAccountId(ownerId);
  const senderInv = ensureInventoryRecord(econ, payload.senderScopeId, payload.commodityId, (state.worldMonth ?? state.tick));
  if (senderInv.availableStock + 0.0001 < qty) {
    return { ok: false, error: 'INSUFFICIENT_STOCK_AT_ORIGIN' };
  }

  const comDef = GlobalEconomyContentRegistry2.commodityById[payload.commodityId];
  const unitVal = comDef?.baseValue || 25;
  const transportCost = roundMoney(qty * route.operatingCostPerUnit);
  const tariffPaid = roundMoney(route.isInternational ? qty * unitVal * (route.tariffPct / 100) : 0);
  const totalCost = roundMoney(transportCost + tariffPaid);

  const govJurisdiction = Object.keys(econ.publicBudgetsByJurisdiction)[0];
  const govAcctId = govJurisdiction ? econ.publicBudgetsByJurisdiction[govJurisdiction].governmentAccountId : 'acct_transit_global';

  const entries: LedgerAccountEntry2[] = [
    { accountId: 'acct_transit_global', side: 'DEBIT', amount: transportCost, memoTh: 'ค่าขนส่งสินค้า' },
    { accountId: payerAccountId, side: 'CREDIT', amount: totalCost, memoTh: 'ชำระค่าขนส่งและภาษีศุลกากร' },
  ];
  if (tariffPaid > 0) {
    entries.push({ accountId: govAcctId, side: 'DEBIT', amount: tariffPaid, memoTh: 'ภาษีศุลกากรการค้า' });
  }

  const txRes = commitBalancedLedgerTransaction(state, econ, {
    idempotencyKey: `ship_dispatch_${payload.senderScopeId}_${payload.commodityId}_${(state.worldMonth ?? state.tick)}_${econ.nextSequence + 1}`,
    transactionType: 'SHIPMENT',
    accountEntries: entries,
    summaryTh: `จัดส่งสินค้า ${payload.commodityId} จำนวน ${qty} ผ่านเส้นทาง ${route.routeId}`,
  });
  if (!txRes.ok) return { ok: false, error: txRes.error };

  if (tariffPaid > 0 && govJurisdiction) {
    const budget = econ.publicBudgetsByJurisdiction[govJurisdiction];
    budget.taxRevenueTotal = roundMoney(budget.taxRevenueTotal + tariffPaid);
    budget.reserves = roundMoney(budget.reserves + tariffPaid);
  }

  // Move stock from origin availableStock -> inTransitStock (strict conservation: NOT available at origin OR destination during transit!)
  senderInv.availableStock = Math.max(0, roundQty(senderInv.availableStock - qty));
  senderInv.inTransitStock = roundQty(senderInv.inTransitStock + qty);
  senderInv.lastUpdatedWorldMonth = (state.worldMonth ?? state.tick);

  const delayMonths = route.availability === 'DISRUPTED' ? 2 : route.availability === 'CONGESTED' ? 1 : 0;
  const shipment: EconomyShipment2 = {
    shipmentId: nextEconId(econ, 'ship'),
    ownerId,
    senderScopeId: payload.senderScopeId,
    recipientScopeId: payload.recipientScopeId,
    routeId: route.routeId,
    commodityId: payload.commodityId,
    quantity: qty,
    deliveredQuantity: 0,
    lostQuantity: 0,
    unitCost: unitVal,
    departureMonth: (state.worldMonth ?? state.tick),
    expectedArrivalMonth: (state.worldMonth ?? state.tick) + Math.max(1, route.travelDurationMonths) + delayMonths,
    transportCost,
    tariffPaid,
    insuranceContractId: payload.insuranceContractId,
    status: 'IN_TRANSIT',
    arrivalResolved: false,
  };
  econ.shipmentsById[shipment.shipmentId] = shipment;
  return { ok: true, shipment };
}

export function resolveShipmentArrival(
  state: GameState,
  econ: GlobalEconomyRuntimeState2,
  shipmentId: string,
  rngNext?: () => number
): { ok: boolean; alreadyResolved?: boolean; deliveredQuantity: number; lostQuantity: number } {
  const ship = econ.shipmentsById[shipmentId];
  if (!ship) return { ok: false, deliveredQuantity: 0, lostQuantity: 0 };
  if (ship.arrivalResolved) {
    return { ok: true, alreadyResolved: true, deliveredQuantity: ship.deliveredQuantity, lostQuantity: ship.lostQuantity };
  }

  const route = econ.tradeRoutesById[ship.routeId];
  const roll = rngNext ? rngNext() * 100 : 99;
  const riskPct = route ? (route.availability === 'DISRUPTED' ? route.riskPct * 2.5 : route.riskPct) : 0;
  let lostQty = 0;
  if (roll < riskPct) {
    lostQty = roundQty(Math.max(1, Math.floor(ship.quantity * 0.25)));
    lostQty = Math.min(ship.quantity, lostQty);
  }
  const deliveredQty = roundQty(Math.max(0, ship.quantity - lostQty));

  // Release sender inTransitStock -> departuresOut (delivered) + lossesOut (lost)
  const senderInv = ensureInventoryRecord(econ, ship.senderScopeId, ship.commodityId, (state.worldMonth ?? state.tick));
  senderInv.inTransitStock = Math.max(0, roundQty(senderInv.inTransitStock - ship.quantity));
  senderInv.departuresOut = roundQty(senderInv.departuresOut + deliveredQty);
  senderInv.lossesOut = roundQty(senderInv.lossesOut + lostQty);
  senderInv.lastUpdatedWorldMonth = (state.worldMonth ?? state.tick);

  // Credit recipient arrivalsIn & availableStock
  if (deliveredQty > 0) {
    recordStockMovement(econ, ship.recipientScopeId, ship.commodityId, 'ARRIVAL', deliveredQty, (state.worldMonth ?? state.tick));
  }

  ship.deliveredQuantity = deliveredQty;
  ship.lostQuantity = lostQty;
  ship.actualArrivalMonth = (state.worldMonth ?? state.tick);
  ship.status = lostQty === 0 ? 'ARRIVED' : deliveredQty > 0 ? 'PARTIALLY_LOST' : 'FAILED';
  ship.arrivalResolved = true;

  return { ok: true, deliveredQuantity: deliveredQty, lostQuantity: lostQty };
}

// =========================================================================
// 10. BUSINESS, OWNERSHIP, CORPORATE GROUPS, DELEGATION & M&A (Sections 15-21, 28)
// =========================================================================

export function recalculateBusinessOwnershipPcts(econ: GlobalEconomyRuntimeState2, businessId: string): void {
  const biz = econ.businessesById[businessId];
  if (!biz) return;
  const records = Object.values(econ.ownershipsById).filter((o) => o.entityId === businessId && o.shareUnits > 0);
  const totalShares = records.reduce((s, r) => s + r.shareUnits, 0);
  biz.issuedShares = totalShares;
  for (const r of records) {
    const pct = totalShares > 0 ? roundMoney((r.shareUnits / totalShares) * 100) : 0;
    r.votingRightsPct = pct;
    r.economicRightsPct = pct;
  }
}

export function hasCircularOwnershipPath(econ: GlobalEconomyRuntimeState2, parentBusinessId: string, candidateChildId: string): boolean {
  if (parentBusinessId === candidateChildId) return true;
  // Walk upward from parentBusinessId through parentBusinessId pointers AND ownership graph
  const visited = new Set<string>();
  const stack: string[] = [parentBusinessId];
  while (stack.length > 0) {
    const cur = stack.pop()!;
    if (cur === candidateChildId) return true;
    if (visited.has(cur)) continue;
    visited.add(cur);
    const biz = econ.businessesById[cur];
    if (biz?.parentBusinessId) stack.push(biz.parentBusinessId);
    for (const own of Object.values(econ.ownershipsById)) {
      if (own.entityId === cur && own.shareUnits > 0 && econ.businessesById[own.ownerId]) {
        stack.push(own.ownerId);
      }
    }
  }
  return false;
}

export function foundBusiness(
  state: GameState,
  e2: Engine2RuntimeState,
  payload: {
    archetypeId: string;
    nameTh: string;
    startingCapital: number;
    legalForm?: BusinessLegalForm2;
    founderId?: string;
    founderAccountId?: string;
    locationId?: string;
  }
): { ok: boolean; error?: string; business?: BusinessEntity2 } {
  const econ = ensureGlobalEconomyState(state, e2);
  syncPersonalCashFromCanonical(state, econ);
  const founderId = payload.founderId || getCanonicalPlayerId(state);
  const isPlayer = founderId === getCanonicalPlayerId(state);

  // Childhood Economic Eligibility Gate (Section 42)
  if (isPlayer && state.character.ageMonths < 216) {
    return { ok: false, error: 'CHILDHOOD_BUSINESS_RESTRICTED' };
  }

  const arch = GlobalEconomyContentRegistry2.businessArchetypeById[payload.archetypeId];
  if (!arch) return { ok: false, error: 'UNKNOWN_ARCHETYPE' };
  if (!isCommodityAllowedInWorld(state, e2, arch.worldScope, arch.requiresPostFirstGate)) {
    return { ok: false, error: 'ARCHETYPE_LOCKED_FOR_WORLD_OR_GATE' };
  }
  const capital = roundMoney(payload.startingCapital);
  if (!Number.isFinite(capital) || capital < arch.minStartingCapital) {
    return { ok: false, error: 'INSUFFICIENT_STARTING_CAPITAL' };
  }

  const founderAccountId = payload.founderAccountId || getPersonalAccountId(founderId);
  const bizId = nextEconId(econ, 'biz');
  const bizAccountId = `acct_${bizId}`;
  ensureAccount(econ, bizAccountId, bizId, 'BUSINESS', econ.baseCurrencyId, `บัญชีธุรกิจ ${payload.nameTh}`, (state.worldMonth ?? state.tick));

  const txRes = commitBalancedLedgerTransaction(state, econ, {
    idempotencyKey: `found_biz_${bizId}`,
    transactionType: 'BUSINESS_CAPITAL',
    accountEntries: [
      { accountId: bizAccountId, side: 'DEBIT', amount: capital, memoTh: 'รับทุนจดทะเบียนจัดตั้งกิจการ' },
      { accountId: founderAccountId, side: 'CREDIT', amount: capital, memoTh: 'ลงทุนจัดตั้งกิจการ' },
    ],
    originRecordIds: [founderId, bizId],
    summaryTh: `จัดตั้งกิจการ ${payload.nameTh} ด้วยทุน ${capital}`,
  });
  if (!txRes.ok) {
    delete econ.accountsById[bizAccountId];
    return { ok: false, error: txRes.error };
  }

  const locId = payload.locationId || getCanonicalRegionId(state);
  const facId = nextEconId(econ, 'fac');
  const ind = GlobalEconomyContentRegistry2.industryById[arch.industryId];
  econ.facilitiesById[facId] = {
    facilityId: facId,
    ownerId: bizId,
    businessId: bizId,
    locationId: locId,
    facilityType: ind?.defaultFacilityType || 'WORKSHOP',
    nameTh: `สถานประกอบการหลัก ${payload.nameTh}`,
    installedTechnologyIds: [],
    equipmentCapacity: 15,
    availableLabor: 20,
    availableEnergy: 20,
    operationalCapacity: 15,
    condition: 100,
    maintenanceState: 'OPTIMAL',
  };

  const business: BusinessEntity2 = {
    businessId: bizId,
    archetypeId: arch.archetypeId,
    nameTh: payload.nameTh.trim() || arch.nameTh,
    worldScope: arch.worldScope,
    industryId: arch.industryId,
    legalForm: payload.legalForm || arch.legalForm,
    founderIds: [founderId],
    locationId: locId,
    operatingStatus: 'OPERATING',
    financialAccountId: bizAccountId,
    facilityIds: [facId],
    employmentContracts: [],
    strategy: arch.defaultStrategy,
    operatingBudgetMonthly: Math.max(200, roundMoney(capital * 0.08)),
    researchBudgetMonthly: Math.max(0, roundMoney(capital * 0.02)),
    issuedShares: 1000,
    treasuryShares: 0,
    retainedEarnings: 0,
    equipmentBookValue: roundMoney(capital * 0.25),
    propertyBookValue: 0,
    brandRecognition: 5,
    preferredSupplierId: 'mkt_central',
    monthlyRevenue: 0,
    monthlyCogs: 0,
    monthlyOperatingExpenses: 0,
    monthlyInterestExpense: 0,
    monthlyTaxesPaid: 0,
    monthlyNetProfit: 0,
    consecutiveLossMonths: 0,
    foundedWorldMonth: (state.worldMonth ?? state.tick),
    isPubliclyListed: false,
    historicalMetrics: [],
    historicalRecordIds: [],
  };
  econ.businessesById[bizId] = business;

  const ownId = nextEconId(econ, 'own');
  econ.ownershipsById[ownId] = {
    ownershipId: ownId,
    ownerId: founderId,
    entityId: bizId,
    shareClassId: 'COMMON',
    shareUnits: 1000,
    votingRightsPct: 100,
    economicRightsPct: 100,
    acquisitionCostTotal: capital,
    acquisitionRecordId: txRes.transaction?.transactionId || bizId,
    acquiredWorldMonth: (state.worldMonth ?? state.tick),
  };

  return { ok: true, business };
}

export function updateBusinessStrategy(
  state: GameState,
  e2: Engine2RuntimeState,
  payload: {
    businessId: string;
    strategy?: BusinessStrategyType2;
    operatingBudgetMonthly?: number;
    researchBudgetMonthly?: number;
    preferredSupplierId?: string;
  }
): { ok: boolean; error?: string; business?: BusinessEntity2 } {
  const econ = ensureGlobalEconomyState(state, e2);
  const biz = econ.businessesById[payload.businessId];
  if (!biz) return { ok: false, error: 'UNKNOWN_BUSINESS' };
  if (payload.strategy) biz.strategy = payload.strategy;
  if (typeof payload.operatingBudgetMonthly === 'number' && Number.isFinite(payload.operatingBudgetMonthly) && payload.operatingBudgetMonthly >= 0) {
    biz.operatingBudgetMonthly = roundMoney(payload.operatingBudgetMonthly);
  }
  if (typeof payload.researchBudgetMonthly === 'number' && Number.isFinite(payload.researchBudgetMonthly) && payload.researchBudgetMonthly >= 0) {
    biz.researchBudgetMonthly = roundMoney(payload.researchBudgetMonthly);
  }
  if (payload.preferredSupplierId) {
    biz.preferredSupplierId = payload.preferredSupplierId;
  }
  return { ok: true, business: biz };
}

export function assignBusinessDelegation(
  state: GameState,
  e2: Engine2RuntimeState,
  payload: {
    businessId: string;
    delegateNpcId: string;
    delegateNameTh: string;
    authorityScope: BusinessDelegationRecord2['authorityScope'];
    monthlyBudgetLimit: number;
  }
): { ok: boolean; error?: string; delegation?: BusinessDelegationRecord2 } {
  const econ = ensureGlobalEconomyState(state, e2);
  const biz = econ.businessesById[payload.businessId];
  if (!biz) return { ok: false, error: 'UNKNOWN_BUSINESS' };
  if (!Number.isFinite(payload.monthlyBudgetLimit) || payload.monthlyBudgetLimit < 0) {
    return { ok: false, error: 'INVALID_BUDGET_LIMIT' };
  }
  const delegation: BusinessDelegationRecord2 = {
    delegationId: nextEconId(econ, 'del'),
    delegatorId: getCanonicalPlayerId(state),
    delegateNpcId: payload.delegateNpcId,
    delegateNameTh: payload.delegateNameTh,
    businessId: biz.businessId,
    authorityScope: payload.authorityScope,
    monthlyBudgetLimit: roundMoney(payload.monthlyBudgetLimit),
    allowedActions: payload.authorityScope,
    active: true,
    appointedWorldMonth: (state.worldMonth ?? state.tick),
  };
  biz.delegation = delegation;
  return { ok: true, delegation };
}

export function issueOrTradeShares(
  state: GameState,
  e2: Engine2RuntimeState,
  payload: {
    mode: 'PRIMARY_ISSUANCE' | 'SECONDARY_TRANSFER';
    businessId: string;
    buyerId: string;
    buyerAccountId: string;
    sellerId?: string;
    sellerAccountId?: string;
    shareUnits: number;
    pricePerShare: number;
  }
): { ok: boolean; error?: string; totalAmount?: number } {
  const econ = ensureGlobalEconomyState(state, e2);
  const biz = econ.businessesById[payload.businessId];
  if (!biz) return { ok: false, error: 'UNKNOWN_BUSINESS' };
  if (!Number.isFinite(payload.shareUnits) || payload.shareUnits <= 0 || !Number.isFinite(payload.pricePerShare) || payload.pricePerShare <= 0) {
    return { ok: false, error: 'INVALID_SHARE_TRADE_PARAMS' };
  }

  // Reject circular ownership if buyer is itself a business
  if (econ.businessesById[payload.buyerId] && hasCircularOwnershipPath(econ, payload.buyerId, biz.businessId)) {
    return { ok: false, error: 'CIRCULAR_OWNERSHIP_REJECTED' };
  }

  const shares = Math.floor(payload.shareUnits);
  const totalAmount = roundMoney(shares * payload.pricePerShare);

  if (payload.mode === 'PRIMARY_ISSUANCE') {
    // Primary Issuance: Cash flows from Buyer -> Business Treasury; new shares issued
    const txRes = commitBalancedLedgerTransaction(state, econ, {
      idempotencyKey: `eq_prim_${biz.businessId}_${payload.buyerId}_${(state.worldMonth ?? state.tick)}_${econ.nextSequence + 1}`,
      transactionType: 'EQUITY_PRIMARY_ISSUANCE',
      accountEntries: [
        { accountId: biz.financialAccountId, side: 'DEBIT', amount: totalAmount, memoTh: 'รับเงินเพิ่มทุนออกหุ้นใหม่' },
        { accountId: payload.buyerAccountId, side: 'CREDIT', amount: totalAmount, memoTh: 'ชำระค่าซื้อหุ้นเพิ่มทุน' },
      ],
      originRecordIds: [biz.businessId, payload.buyerId],
      summaryTh: `ออกหุ้นเพิ่มทุน ${biz.nameTh} จำนวน ${shares} หุ้น`,
    });
    if (!txRes.ok) return { ok: false, error: txRes.error };

    let buyerOwn = Object.values(econ.ownershipsById).find((o) => o.ownerId === payload.buyerId && o.entityId === biz.businessId);
    if (!buyerOwn) {
      const ownId = nextEconId(econ, 'own');
      buyerOwn = {
        ownershipId: ownId,
        ownerId: payload.buyerId,
        entityId: biz.businessId,
        shareClassId: 'COMMON',
        shareUnits: 0,
        votingRightsPct: 0,
        economicRightsPct: 0,
        acquisitionCostTotal: 0,
        acquisitionRecordId: txRes.transaction?.transactionId || ownId,
        acquiredWorldMonth: (state.worldMonth ?? state.tick),
      };
      econ.ownershipsById[ownId] = buyerOwn;
    }
    buyerOwn.shareUnits += shares;
    buyerOwn.acquisitionCostTotal = roundMoney(buyerOwn.acquisitionCostTotal + totalAmount);
    recalculateBusinessOwnershipPcts(econ, biz.businessId);
    return { ok: true, totalAmount };
  }

  // Secondary Transfer: Cash flows from Buyer -> Seller; Business Treasury untouched!
  if (!payload.sellerId || !payload.sellerAccountId) return { ok: false, error: 'MISSING_SELLER' };
  const sellerOwn = Object.values(econ.ownershipsById).find((o) => o.ownerId === payload.sellerId && o.entityId === biz.businessId);
  if (!sellerOwn || sellerOwn.shareUnits < shares) return { ok: false, error: 'SELLER_INSUFFICIENT_SHARES' };

  const txRes = commitBalancedLedgerTransaction(state, econ, {
    idempotencyKey: `eq_sec_${biz.businessId}_${payload.sellerId}_${payload.buyerId}_${(state.worldMonth ?? state.tick)}_${econ.nextSequence + 1}`,
    transactionType: 'EQUITY_SECONDARY_TRADE',
    accountEntries: [
      { accountId: payload.sellerAccountId, side: 'DEBIT', amount: totalAmount, memoTh: 'รับเงินขายหุ้นตลาดรอง' },
      { accountId: payload.buyerAccountId, side: 'CREDIT', amount: totalAmount, memoTh: 'ชำระค่าซื้อหุ้นตลาดรอง' },
    ],
    originRecordIds: [biz.businessId, payload.sellerId, payload.buyerId],
    summaryTh: `ซื้อขายหุ้นตลาดรอง ${biz.nameTh} จำนวน ${shares} หุ้น`,
  });
  if (!txRes.ok) return { ok: false, error: txRes.error };

  const avgCost = sellerOwn.shareUnits > 0 ? sellerOwn.acquisitionCostTotal / sellerOwn.shareUnits : 0;
  sellerOwn.shareUnits -= shares;
  sellerOwn.acquisitionCostTotal = Math.max(0, roundMoney(sellerOwn.acquisitionCostTotal - avgCost * shares));

  let buyerOwn = Object.values(econ.ownershipsById).find((o) => o.ownerId === payload.buyerId && o.entityId === biz.businessId);
  if (!buyerOwn) {
    const ownId = nextEconId(econ, 'own');
    buyerOwn = {
      ownershipId: ownId,
      ownerId: payload.buyerId,
      entityId: biz.businessId,
      shareClassId: 'COMMON',
      shareUnits: 0,
      votingRightsPct: 0,
      economicRightsPct: 0,
      acquisitionCostTotal: 0,
      acquisitionRecordId: txRes.transaction?.transactionId || ownId,
      acquiredWorldMonth: (state.worldMonth ?? state.tick),
    };
    econ.ownershipsById[ownId] = buyerOwn;
  }
  buyerOwn.shareUnits += shares;
  buyerOwn.acquisitionCostTotal = roundMoney(buyerOwn.acquisitionCostTotal + totalAmount);
  recalculateBusinessOwnershipPcts(econ, biz.businessId);
  return { ok: true, totalAmount };
}

export function formCorporateSubsidiary(
  state: GameState,
  e2: Engine2RuntimeState,
  payload: {
    parentBusinessId: string;
    childBusinessId: string;
    groupNameTh?: string;
  }
): { ok: boolean; error?: string; group?: CorporateGroup2 } {
  const econ = ensureGlobalEconomyState(state, e2);
  const parent = econ.businessesById[payload.parentBusinessId];
  const child = econ.businessesById[payload.childBusinessId];
  if (!parent || !child) return { ok: false, error: 'UNKNOWN_BUSINESS' };

  if (hasCircularOwnershipPath(econ, parent.businessId, child.businessId)) {
    return { ok: false, error: 'CIRCULAR_OWNERSHIP_REJECTED' };
  }

  let group = Object.values(econ.corporateGroupsById).find((g) => g.parentBusinessId === parent.businessId);
  if (!group) {
    const gid = nextEconId(econ, 'grp');
    group = {
      groupId: gid,
      nameTh: payload.groupNameTh || `กลุ่มธุรกิจ ${parent.nameTh}`,
      parentBusinessId: parent.businessId,
      subsidiaryBusinessIds: [],
      intercompanyEliminationTotal: 0,
      createdWorldMonth: (state.worldMonth ?? state.tick),
    };
    econ.corporateGroupsById[gid] = group;
    parent.corporateGroupId = gid;
  }
  if (!group.subsidiaryBusinessIds.includes(child.businessId)) {
    group.subsidiaryBusinessIds.push(child.businessId);
  }
  child.parentBusinessId = parent.businessId;
  child.corporateGroupId = group.groupId;
  return { ok: true, group };
}

export function declareBusinessDividend(
  state: GameState,
  e2: Engine2RuntimeState,
  payload: {
    businessId: string;
    totalDividendAmount: number;
  }
): { ok: boolean; error?: string; distributedTotal?: number } {
  const econ = ensureGlobalEconomyState(state, e2);
  const biz = econ.businessesById[payload.businessId];
  if (!biz) return { ok: false, error: 'UNKNOWN_BUSINESS' };
  const amount = roundMoney(payload.totalDividendAmount);
  if (!Number.isFinite(amount) || amount <= 0) return { ok: false, error: 'INVALID_DIVIDEND_AMOUNT' };

  const bizAcct = econ.accountsById[biz.financialAccountId];
  if (!bizAcct || bizAcct.balance + 0.001 < amount) return { ok: false, error: 'INSUFFICIENT_BUSINESS_CASH' };
  if (biz.retainedEarnings + 0.001 < amount) return { ok: false, error: 'INSUFFICIENT_RETAINED_EARNINGS' };

  const owners = Object.values(econ.ownershipsById).filter((o) => o.entityId === biz.businessId && o.shareUnits > 0);
  const totalShares = owners.reduce((s, o) => s + o.shareUnits, 0);
  if (totalShares <= 0) return { ok: false, error: 'NO_SHAREHOLDERS' };

  const entries: LedgerAccountEntry2[] = [];
  let allocated = 0;
  for (let i = 0; i < owners.length; i++) {
    const o = owners[i];
    const payout = i === owners.length - 1 ? roundMoney(amount - allocated) : roundMoney(amount * (o.shareUnits / totalShares));
    if (payout <= 0) continue;
    const ownerAcctId = econ.businessesById[o.ownerId]?.financialAccountId || getPersonalAccountId(o.ownerId);
    ensureAccount(econ, ownerAcctId, o.ownerId, 'PERSONAL', econ.baseCurrencyId, `บัญชีรับปันผล ${o.ownerId}`, (state.worldMonth ?? state.tick));
    entries.push({ accountId: ownerAcctId, side: 'DEBIT', amount: payout, memoTh: `รับเงินปันผลจาก ${biz.nameTh}` });
    allocated = roundMoney(allocated + payout);
  }
  entries.push({ accountId: biz.financialAccountId, side: 'CREDIT', amount: allocated, memoTh: 'จ่ายเงินปันผลผู้ถือหุ้น' });

  const txRes = commitBalancedLedgerTransaction(state, econ, {
    idempotencyKey: `div_${biz.businessId}_${(state.worldMonth ?? state.tick)}_${econ.nextSequence + 1}`,
    transactionType: 'DIVIDEND',
    accountEntries: entries,
    originRecordIds: [biz.businessId],
    summaryTh: `จ่ายเงินปันผล ${biz.nameTh} รวม ${allocated}`,
  });
  if (!txRes.ok) return { ok: false, error: txRes.error };

  biz.retainedEarnings = roundMoney(biz.retainedEarnings - allocated);
  return { ok: true, distributedTotal: allocated };
}

export function proposeMergerOrAcquisition(
  state: GameState,
  e2: Engine2RuntimeState,
  payload: {
    acquirerBusinessId: string;
    targetBusinessId: string;
    sellerOwnerId: string;
    purchasePrice: number;
  }
): { ok: boolean; error?: string; merger?: MergerAcquisitionRecord2 } {
  const econ = ensureGlobalEconomyState(state, e2);
  const acquirer = econ.businessesById[payload.acquirerBusinessId];
  const target = econ.businessesById[payload.targetBusinessId];
  if (!acquirer || !target) return { ok: false, error: 'UNKNOWN_BUSINESS' };
  if (acquirer.businessId === target.businessId) return { ok: false, error: 'SELF_ACQUISITION_FORBIDDEN' };
  if (hasCircularOwnershipPath(econ, acquirer.businessId, target.businessId)) {
    return { ok: false, error: 'CIRCULAR_OWNERSHIP_REJECTED' };
  }

  const sellerOwn = Object.values(econ.ownershipsById).find(
    (o) => o.ownerId === payload.sellerOwnerId && o.entityId === target.businessId && o.shareUnits > 0
  );
  if (!sellerOwn) return { ok: false, error: 'SELLER_DOES_NOT_OWN_TARGET' };

  const price = roundMoney(payload.purchasePrice);
  if (!Number.isFinite(price) || price <= 0) return { ok: false, error: 'INVALID_PURCHASE_PRICE' };

  const sellerAcctId = econ.businessesById[payload.sellerOwnerId]?.financialAccountId || getPersonalAccountId(payload.sellerOwnerId);
  ensureAccount(econ, sellerAcctId, payload.sellerOwnerId, 'PERSONAL', econ.baseCurrencyId, `บัญชีผู้ขายกิจการ ${payload.sellerOwnerId}`, (state.worldMonth ?? state.tick));

  const txRes = commitBalancedLedgerTransaction(state, econ, {
    idempotencyKey: `ma_${acquirer.businessId}_${target.businessId}_${(state.worldMonth ?? state.tick)}_${econ.nextSequence + 1}`,
    transactionType: 'MERGER_ACQUISITION',
    accountEntries: [
      { accountId: sellerAcctId, side: 'DEBIT', amount: price, memoTh: `รับเงินขายกิจการ ${target.nameTh}` },
      { accountId: acquirer.financialAccountId, side: 'CREDIT', amount: price, memoTh: `ชำระค่าเข้าซื้อกิจการ ${target.nameTh}` },
    ],
    originRecordIds: [acquirer.businessId, target.businessId],
    summaryTh: `${acquirer.nameTh} เข้าซื้อกิจการ ${target.nameTh} มูลค่า ${price}`,
  });
  if (!txRes.ok) return { ok: false, error: txRes.error };

  const sharesTransferred = sellerOwn.shareUnits;
  sellerOwn.shareUnits = 0;
  sellerOwn.acquisitionCostTotal = 0;

  let acqOwn = Object.values(econ.ownershipsById).find((o) => o.ownerId === acquirer.businessId && o.entityId === target.businessId);
  if (!acqOwn) {
    const oid = nextEconId(econ, 'own');
    acqOwn = {
      ownershipId: oid,
      ownerId: acquirer.businessId,
      entityId: target.businessId,
      shareClassId: 'COMMON',
      shareUnits: 0,
      votingRightsPct: 0,
      economicRightsPct: 0,
      acquisitionCostTotal: 0,
      acquisitionRecordId: txRes.transaction?.transactionId || oid,
      acquiredWorldMonth: (state.worldMonth ?? state.tick),
    };
    econ.ownershipsById[oid] = acqOwn;
  }
  acqOwn.shareUnits += sharesTransferred;
  acqOwn.acquisitionCostTotal = roundMoney(acqOwn.acquisitionCostTotal + price);
  recalculateBusinessOwnershipPcts(econ, target.businessId);
  formCorporateSubsidiary(state, e2, { parentBusinessId: acquirer.businessId, childBusinessId: target.businessId });

  const merger: MergerAcquisitionRecord2 = {
    mergerId: nextEconId(econ, 'ma'),
    acquirerBusinessId: acquirer.businessId,
    targetBusinessId: target.businessId,
    purchasePrice: price,
    sellerOwnerId: payload.sellerOwnerId,
    worldMonth: (state.worldMonth ?? state.tick),
    transactionId: txRes.transaction?.transactionId || '',
    status: 'COMPLETED',
  };
  econ.mergersById[merger.mergerId] = merger;
  return { ok: true, merger };
}

// =========================================================================
// 11. INTELLECTUAL PROPERTY & SALE-VERIFIED ROYALTIES (Section 23)
// =========================================================================

export function registerIntellectualProperty(
  state: GameState,
  e2: Engine2RuntimeState,
  payload: {
    patternId: string;
    titleTh: string;
    creatorId?: string;
    originRecordIds: string[];
    relatedTechnologyIds?: string[];
  }
): { ok: boolean; error?: string; ip?: IntellectualPropertyRecord2 } {
  const econ = ensureGlobalEconomyState(state, e2);
  const pattern = GlobalEconomyContentRegistry2.ipPatternById[payload.patternId];
  if (!pattern) return { ok: false, error: 'UNKNOWN_IP_PATTERN' };
  if (!isCommodityAllowedInWorld(state, e2, pattern.worldScope, pattern.requiresPostFirstGate)) {
    return { ok: false, error: 'IP_PATTERN_LOCKED' };
  }
  if (!payload.originRecordIds || payload.originRecordIds.length === 0) {
    return { ok: false, error: 'MISSING_ORIGIN_RECORD_PROVENANCE' };
  }

  const creatorId = payload.creatorId || getCanonicalPlayerId(state);
  const ip: IntellectualPropertyRecord2 = {
    ipId: nextEconId(econ, 'ip'),
    patternId: pattern.ipPatternId,
    titleTh: payload.titleTh.trim() || pattern.nameTh,
    creatorIds: [creatorId],
    rightsHolderIds: [creatorId],
    originRecordIds: payload.originRecordIds,
    relatedTechnologyIds: payload.relatedTechnologyIds || [],
    jurisdictionId: getCanonicalRegionId(state),
    protectionType: pattern.protectionType,
    validFromWorldMonth: (state.worldMonth ?? state.tick),
    expiryWorldMonth: (state.worldMonth ?? state.tick) + pattern.defaultDurationMonths,
    status: 'ACTIVE',
  };
  econ.ipRecordsById[ip.ipId] = ip;
  return { ok: true, ip };
}

export function signIpLicenseAgreement(
  state: GameState,
  e2: Engine2RuntimeState,
  payload: {
    ipId: string;
    licenseeId: string;
    licenseeAccountId: string;
    upfrontFee: number;
    royaltyPctPerActualSale: number;
    durationMonths?: number;
  }
): { ok: boolean; error?: string; license?: IpLicenseAgreement2 } {
  const econ = ensureGlobalEconomyState(state, e2);
  const ip = econ.ipRecordsById[payload.ipId];
  if (!ip || ip.status !== 'ACTIVE') return { ok: false, error: 'INVALID_OR_EXPIRED_IP' };
  const holderId = ip.rightsHolderIds[0];
  const holderAcctId = econ.businessesById[holderId]?.financialAccountId || getPersonalAccountId(holderId);
  ensureAccount(econ, holderAcctId, holderId, 'PERSONAL', econ.baseCurrencyId, `บัญชีผู้ถือสิทธิ ${holderId}`, (state.worldMonth ?? state.tick));

  const upfront = Math.max(0, roundMoney(payload.upfrontFee));
  if (upfront > 0) {
    const txRes = commitBalancedLedgerTransaction(state, econ, {
      idempotencyKey: `ip_lic_${ip.ipId}_${payload.licenseeId}_${(state.worldMonth ?? state.tick)}_${econ.nextSequence + 1}`,
      transactionType: 'IP_LICENSE',
      accountEntries: [
        { accountId: holderAcctId, side: 'DEBIT', amount: upfront, memoTh: `รับค่าอนุญาตใช้สิทธิ ${ip.titleTh}` },
        { accountId: payload.licenseeAccountId, side: 'CREDIT', amount: upfront, memoTh: `ชำระค่าอนุญาตใช้สิทธิ ${ip.titleTh}` },
      ],
      originRecordIds: [ip.ipId],
      summaryTh: `ลงนามสัญญาอนุญาตใช้สิทธิ ${ip.titleTh}`,
    });
    if (!txRes.ok) return { ok: false, error: txRes.error };
  }

  const lic: IpLicenseAgreement2 = {
    licenseId: nextEconId(econ, 'lic'),
    ipId: ip.ipId,
    rightsHolderId: holderId,
    licenseeId: payload.licenseeId,
    usageScopeTh: `ผลิตและจำหน่ายภายใต้สิทธิ ${ip.titleTh}`,
    upfrontFee: upfront,
    royaltyPctPerActualSale: clamp(payload.royaltyPctPerActualSale, 0, 50),
    totalRoyaltiesPaid: 0,
    startedWorldMonth: (state.worldMonth ?? state.tick),
    expiryWorldMonth: Math.min(ip.expiryWorldMonth, (state.worldMonth ?? state.tick) + Math.max(6, payload.durationMonths || 36)),
    active: true,
  };
  econ.ipLicensesById[lic.licenseId] = lic;
  return { ok: true, license: lic };
}

export function paySaleVerifiedRoyalty(
  state: GameState,
  econ: GlobalEconomyRuntimeState2,
  licenseId: string,
  verifiedSaleAmount: number,
  saleTransactionId: string
): { ok: boolean; royaltyPaid: number; error?: string } {
  const lic = econ.ipLicensesById[licenseId];
  if (!lic || !lic.active) return { ok: false, royaltyPaid: 0, error: 'INACTIVE_LICENSE' };
  if (!Number.isFinite(verifiedSaleAmount) || verifiedSaleAmount <= 0 || !saleTransactionId) {
    return { ok: false, royaltyPaid: 0, error: 'NO_VERIFIED_SALE' };
  }
  const royalty = roundMoney(verifiedSaleAmount * (lic.royaltyPctPerActualSale / 100));
  if (royalty <= 0) return { ok: true, royaltyPaid: 0 };

  const payerAcctId = econ.businessesById[lic.licenseeId]?.financialAccountId || getPersonalAccountId(lic.licenseeId);
  const holderAcctId = econ.businessesById[lic.rightsHolderId]?.financialAccountId || getPersonalAccountId(lic.rightsHolderId);
  ensureAccount(econ, holderAcctId, lic.rightsHolderId, 'PERSONAL', econ.baseCurrencyId, `บัญชีรับค่าสิทธิ ${lic.rightsHolderId}`, (state.worldMonth ?? state.tick));

  const txRes = commitBalancedLedgerTransaction(state, econ, {
    idempotencyKey: `roy_${lic.licenseId}_${saleTransactionId}`,
    transactionType: 'IP_ROYALTY',
    accountEntries: [
      { accountId: holderAcctId, side: 'DEBIT', amount: royalty, memoTh: 'รับค่าลิขสิทธิ์จากยอดขายจริง' },
      { accountId: payerAcctId, side: 'CREDIT', amount: royalty, memoTh: 'ชำระค่าลิขสิทธิ์ตามยอดขายจริง' },
    ],
    originRecordIds: [saleTransactionId, lic.ipId],
    relatedContractIds: [lic.licenseId],
    summaryTh: `จ่ายค่าลิขสิทธิ์ ${royalty} จากยอดขายจริง`,
  });
  if (!txRes.ok) return { ok: false, royaltyPaid: 0, error: txRes.error };

  lic.totalRoyaltiesPaid = roundMoney(lic.totalRoyaltiesPaid + royalty);
  return { ok: true, royaltyPaid: royalty };
}

// =========================================================================
// 12. BANKING, DEPOSITS, LOANS, CREDIT & DISTRESS (Sections 24-25)
// =========================================================================

export function bankDepositOrWithdraw(
  state: GameState,
  e2: Engine2RuntimeState,
  payload: {
    mode: 'DEPOSIT' | 'WITHDRAW';
    institutionId: string;
    ownerId?: string;
    ownerAccountId?: string;
    amount: number;
  }
): { ok: boolean; error?: string; depositAccount?: DepositAccount2 } {
  const econ = ensureGlobalEconomyState(state, e2);
  syncPersonalCashFromCanonical(state, econ);
  const bank = econ.banksById[payload.institutionId];
  if (!bank) return { ok: false, error: 'UNKNOWN_BANK' };
  const amount = roundMoney(payload.amount);
  if (!Number.isFinite(amount) || amount <= 0) return { ok: false, error: 'INVALID_AMOUNT' };

  const ownerId = payload.ownerId || getCanonicalPlayerId(state);
  const ownerAccountId = payload.ownerAccountId || getPersonalAccountId(ownerId);
  const depId = `dep_${bank.institutionId}_${ownerId}`;
  let dep = econ.depositAccountsById[depId];
  if (!dep) {
    dep = {
      depositAccountId: depId,
      ownerId,
      institutionId: bank.institutionId,
      currencyId: econ.baseCurrencyId,
      balance: 0,
      annualInterestRatePct: bank.baseDepositRateAnnualPct,
      lastInterestAccrualMonth: (state.worldMonth ?? state.tick),
      openedWorldMonth: (state.worldMonth ?? state.tick),
      active: true,
    };
    econ.depositAccountsById[depId] = dep;
  }

  if (payload.mode === 'DEPOSIT') {
    const txRes = commitBalancedLedgerTransaction(state, econ, {
      idempotencyKey: `dep_${depId}_${(state.worldMonth ?? state.tick)}_${econ.nextSequence + 1}`,
      transactionType: 'DEPOSIT',
      accountEntries: [
        { accountId: bank.bankAccountId, side: 'DEBIT', amount, memoTh: 'รับฝากเงินลูกค้า' },
        { accountId: ownerAccountId, side: 'CREDIT', amount, memoTh: `ฝากเงินเข้า ${bank.nameTh}` },
      ],
      originRecordIds: [depId],
      summaryTh: `ฝากเงินจำนวน ${amount} เข้า ${bank.nameTh}`,
    });
    if (!txRes.ok) return { ok: false, error: txRes.error };

    dep.balance = roundMoney(dep.balance + amount);
    bank.cashReserves = roundMoney(bank.cashReserves + amount);
    bank.totalCustomerDeposits = roundMoney(bank.totalCustomerDeposits + amount);
    return { ok: true, depositAccount: dep };
  }

  // WITHDRAW
  if (dep.balance + 0.001 < amount) return { ok: false, error: 'INSUFFICIENT_DEPOSIT_BALANCE' };
  if (bank.cashReserves + 0.001 < amount) return { ok: false, error: 'BANK_LIQUIDITY_SHORTAGE' };

  const txRes = commitBalancedLedgerTransaction(state, econ, {
    idempotencyKey: `wd_${depId}_${(state.worldMonth ?? state.tick)}_${econ.nextSequence + 1}`,
    transactionType: 'WITHDRAWAL',
    accountEntries: [
      { accountId: ownerAccountId, side: 'DEBIT', amount, memoTh: `ถอนเงินจาก ${bank.nameTh}` },
      { accountId: bank.bankAccountId, side: 'CREDIT', amount, memoTh: 'จ่ายคืนเงินฝากลูกค้า' },
    ],
    originRecordIds: [depId],
    summaryTh: `ถอนเงินจำนวน ${amount} จาก ${bank.nameTh}`,
  });
  if (!txRes.ok) return { ok: false, error: txRes.error };

  dep.balance = Math.max(0, roundMoney(dep.balance - amount));
  bank.cashReserves = Math.max(0, roundMoney(bank.cashReserves - amount));
  bank.totalCustomerDeposits = Math.max(0, roundMoney(bank.totalCustomerDeposits - amount));
  return { ok: true, depositAccount: dep };
}

export function applyForLoan(
  state: GameState,
  e2: Engine2RuntimeState,
  payload: {
    institutionId: string;
    borrowerId?: string;
    borrowerAccountId?: string;
    principal: number;
    termMonths: number;
    loanPurpose: LoanAgreement2['loanPurpose'];
    collateralAssetIds?: string[];
  }
): { ok: boolean; error?: string; loan?: LoanAgreement2 } {
  const econ = ensureGlobalEconomyState(state, e2);
  syncPersonalCashFromCanonical(state, econ);
  const borrowerId = payload.borrowerId || getCanonicalPlayerId(state);
  const isPlayer = borrowerId === getCanonicalPlayerId(state);
  if (isPlayer && state.character.ageMonths < 216) {
    return { ok: false, error: 'CHILDHOOD_LOAN_RESTRICTED' };
  }

  const bank = econ.banksById[payload.institutionId];
  if (!bank) return { ok: false, error: 'UNKNOWN_BANK' };
  if (bank.solvencyStatus === 'INSOLVENT') return { ok: false, error: 'BANK_INSOLVENT' };

  const principal = roundMoney(payload.principal);
  const term = Math.max(6, Math.min(240, Math.floor(payload.termMonths || 24)));
  if (!Number.isFinite(principal) || principal <= 0) return { ok: false, error: 'INVALID_PRINCIPAL' };

  // Bank reserve & credit underwriting check
  if (bank.cashReserves < principal * 1.1) {
    return { ok: false, error: 'BANK_RESERVES_INSUFFICIENT' };
  }
  const existingDefaults = Object.values(econ.loansById).filter(
    (l) => l.borrowerId === borrowerId && (l.status === 'DEFAULTED' || l.status === 'DELINQUENT')
  ).length;
  if (existingDefaults > 0) {
    return { ok: false, error: 'UNDERWRITING_REJECTED_DEFAULT_HISTORY' };
  }

  const borrowerAccountId = payload.borrowerAccountId || getPersonalAccountId(borrowerId);
  const txRes = commitBalancedLedgerTransaction(state, econ, {
    idempotencyKey: `loan_disb_${borrowerId}_${(state.worldMonth ?? state.tick)}_${econ.nextSequence + 1}`,
    transactionType: 'LOAN_DISBURSEMENT',
    accountEntries: [
      { accountId: borrowerAccountId, side: 'DEBIT', amount: principal, memoTh: `รับเงินกู้จาก ${bank.nameTh}` },
      { accountId: bank.bankAccountId, side: 'CREDIT', amount: principal, memoTh: 'ปล่อยสินเชื่อลูกค้า' },
    ],
    originRecordIds: [bank.institutionId, borrowerId],
    summaryTh: `อนุมัติและเบิกจ่ายสินเชื่อจำนวน ${principal}`,
  });
  if (!txRes.ok) return { ok: false, error: txRes.error };

  const rate = bank.baseLoanRateAnnualPct;
  const monthlyRate = rate / 100 / 12;
  const monthlyPayment =
    monthlyRate > 0
      ? roundMoney((principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -term)))
      : roundMoney(principal / term);

  const loan: LoanAgreement2 = {
    loanId: nextEconId(econ, 'loan'),
    borrowerId,
    borrowerAccountId,
    lenderInstitutionId: bank.institutionId,
    currencyId: econ.baseCurrencyId,
    loanPurpose: payload.loanPurpose,
    principal,
    outstandingPrincipal: principal,
    accruedUnpaidInterest: 0,
    annualInterestRatePct: rate,
    monthlyPaymentDue: monthlyPayment,
    collateralAssetIds: payload.collateralAssetIds || [],
    startMonth: (state.worldMonth ?? state.tick),
    maturityMonth: (state.worldMonth ?? state.tick) + term,
    lastInterestAccrualMonth: (state.worldMonth ?? state.tick),
    missedPaymentsCount: 0,
    status: 'CURRENT',
  };
  econ.loansById[loan.loanId] = loan;

  // Bank balance sheet stays strictly balanced: cashReserves -principal, totalLoanAssets +principal
  bank.cashReserves = roundMoney(bank.cashReserves - principal);
  bank.totalLoanAssets = roundMoney(bank.totalLoanAssets + principal);

  return { ok: true, loan };
}

export function repayLoan(
  state: GameState,
  e2: Engine2RuntimeState,
  payload: {
    loanId: string;
    amount: number;
    payerAccountId?: string;
  }
): { ok: boolean; error?: string; interestPaid?: number; principalPaid?: number; loan?: LoanAgreement2 } {
  const econ = ensureGlobalEconomyState(state, e2);
  syncPersonalCashFromCanonical(state, econ);
  const loan = econ.loansById[payload.loanId];
  if (!loan) return { ok: false, error: 'UNKNOWN_LOAN' };
  if (loan.status === 'SETTLED' || loan.status === 'CLOSED') return { ok: false, error: 'LOAN_ALREADY_SETTLED' };

  const bank = econ.banksById[loan.lenderInstitutionId];
  if (!bank) return { ok: false, error: 'UNKNOWN_BANK' };

  const totalOwed = roundMoney(loan.outstandingPrincipal + loan.accruedUnpaidInterest);
  const payAmount = roundMoney(Math.min(Math.max(0, payload.amount), totalOwed));
  if (payAmount <= 0) return { ok: false, error: 'INVALID_REPAYMENT_AMOUNT' };

  const payerAcctId = payload.payerAccountId || loan.borrowerAccountId;
  const txRes = commitBalancedLedgerTransaction(state, econ, {
    idempotencyKey: `loan_repay_${loan.loanId}_${(state.worldMonth ?? state.tick)}_${econ.nextSequence + 1}`,
    transactionType: 'LOAN_REPAYMENT',
    accountEntries: [
      { accountId: bank.bankAccountId, side: 'DEBIT', amount: payAmount, memoTh: 'รับชำระหนี้สินเชื่อ' },
      { accountId: payerAcctId, side: 'CREDIT', amount: payAmount, memoTh: 'ชำระคืนเงินต้นและดอกเบี้ยสินเชื่อ' },
    ],
    relatedContractIds: [loan.loanId],
    summaryTh: `ชำระหนี้สินเชื่อ ${loan.loanId} จำนวน ${payAmount}`,
  });
  if (!txRes.ok) return { ok: false, error: txRes.error };

  const interestPaid = roundMoney(Math.min(payAmount, loan.accruedUnpaidInterest));
  const principalPaid = roundMoney(Math.max(0, payAmount - interestPaid));

  loan.accruedUnpaidInterest = Math.max(0, roundMoney(loan.accruedUnpaidInterest - interestPaid));
  loan.outstandingPrincipal = Math.max(0, roundMoney(loan.outstandingPrincipal - principalPaid));

  bank.cashReserves = roundMoney(bank.cashReserves + payAmount);
  bank.totalLoanAssets = Math.max(0, roundMoney(bank.totalLoanAssets - principalPaid));
  bank.equityCapital = roundMoney(bank.equityCapital + interestPaid);

  if (loan.outstandingPrincipal <= 0.01 && loan.accruedUnpaidInterest <= 0.01) {
    loan.outstandingPrincipal = 0;
    loan.accruedUnpaidInterest = 0;
    loan.status = 'SETTLED';
  } else if (loan.status === 'LATE' && loan.accruedUnpaidInterest <= 0.01) {
    loan.status = 'CURRENT';
  }

  return { ok: true, interestPaid, principalPaid, loan };
}

// =========================================================================
// 13. SIMULATED STOCK MARKET & INVESTMENTS (Section 26-27)
// =========================================================================

export function executeStockMarketAction(
  state: GameState,
  e2: Engine2RuntimeState,
  payload: {
    action: 'LIST' | 'DELIST' | 'BUY_SHARES' | 'SELL_SHARES' | 'STOCK_SPLIT';
    businessId?: string;
    instrumentId?: string;
    investorId?: string;
    investorAccountId?: string;
    quantity?: number;
    splitMultiplier?: number;
    ticker?: string;
  }
): { ok: boolean; error?: string; instrument?: StockInstrument2; position?: InvestmentPosition2 } {
  const econ = ensureGlobalEconomyState(state, e2);
  syncPersonalCashFromCanonical(state, econ);
  const investorId = payload.investorId || getCanonicalPlayerId(state);
  const isPlayer = investorId === getCanonicalPlayerId(state);

  if (payload.action === 'LIST') {
    const biz = payload.businessId ? econ.businessesById[payload.businessId] : undefined;
    if (!biz) return { ok: false, error: 'UNKNOWN_BUSINESS' };
    if (biz.isPubliclyListed && biz.stockInstrumentId && econ.stockInstrumentsById[biz.stockInstrumentId]) {
      return { ok: true, instrument: econ.stockInstrumentsById[biz.stockInstrumentId] };
    }
    const bizAcct = econ.accountsById[biz.financialAccountId];
    const nav = Math.max(1000, (bizAcct?.balance || 0) + biz.equipmentBookValue + biz.propertyBookValue);
    const price = roundMoney(nav / Math.max(1, biz.issuedShares));
    const instId = `stk_${biz.businessId}`;
    const inst: StockInstrument2 = {
      instrumentId: instId,
      issuerBusinessId: biz.businessId,
      ticker: (payload.ticker || biz.businessId.slice(-4)).toUpperCase(),
      nameTh: `หุ้นสามัญ ${biz.nameTh}`,
      issuedShares: biz.issuedShares,
      tradableShares: Math.floor(biz.issuedShares * 0.4),
      tradingMarketId: 'mkt_central',
      quotedPrice: price,
      lastTradePrice: price,
      estimatedFundamentalPrice: price,
      tradingStatus: 'LISTED',
      splitRatioCumulative: 1,
    };
    econ.stockInstrumentsById[instId] = inst;
    biz.isPubliclyListed = true;
    biz.legalForm = 'PUBLIC_COMPANY';
    biz.stockInstrumentId = instId;
    return { ok: true, instrument: inst };
  }

  const inst = payload.instrumentId ? econ.stockInstrumentsById[payload.instrumentId] : undefined;
  if (!inst) return { ok: false, error: 'UNKNOWN_INSTRUMENT' };

  if (payload.action === 'DELIST') {
    inst.tradingStatus = 'DELISTED';
    const biz = econ.businessesById[inst.issuerBusinessId];
    if (biz) biz.isPubliclyListed = false;
    return { ok: true, instrument: inst };
  }

  if (payload.action === 'STOCK_SPLIT') {
    const mult = Math.max(2, Math.floor(payload.splitMultiplier || 2));
    // Multiply shares & divide price strictly so total economic value is UNCHANGED!
    inst.issuedShares *= mult;
    inst.tradableShares *= mult;
    inst.quotedPrice = roundMoney(inst.quotedPrice / mult);
    inst.lastTradePrice = roundMoney(inst.lastTradePrice / mult);
    inst.estimatedFundamentalPrice = roundMoney(inst.estimatedFundamentalPrice / mult);
    inst.splitRatioCumulative *= mult;
    const biz = econ.businessesById[inst.issuerBusinessId];
    if (biz) biz.issuedShares *= mult;
    for (const own of Object.values(econ.ownershipsById)) {
      if (own.entityId === inst.issuerBusinessId) own.shareUnits *= mult;
    }
    for (const pos of Object.values(econ.investmentsById)) {
      if (pos.instrumentId === inst.instrumentId && pos.status === 'ACTIVE') {
        pos.quantity *= mult;
      }
    }
    return { ok: true, instrument: inst };
  }

  if (isPlayer && state.character.ageMonths < 216) {
    return { ok: false, error: 'CHILDHOOD_INVESTMENT_RESTRICTED' };
  }
  if (inst.tradingStatus !== 'LISTED') return { ok: false, error: 'INSTRUMENT_NOT_LISTED' };

  const qty = Math.floor(payload.quantity || 0);
  if (qty <= 0) return { ok: false, error: 'INVALID_SHARE_QTY' };
  const investorAcctId = payload.investorAccountId || getPersonalAccountId(investorId);
  const market = econ.marketsById[inst.tradingMarketId];

  if (payload.action === 'BUY_SHARES') {
    if (qty > inst.tradableShares) return { ok: false, error: 'INSUFFICIENT_MARKET_FLOAT' };
    const execPrice = inst.quotedPrice;
    const totalCost = roundMoney(qty * execPrice);

    const txRes = commitBalancedLedgerTransaction(state, econ, {
      idempotencyKey: `stk_buy_${inst.instrumentId}_${investorId}_${(state.worldMonth ?? state.tick)}_${econ.nextSequence + 1}`,
      transactionType: 'EQUITY_SECONDARY_TRADE',
      accountEntries: [
        { accountId: 'acct_market_clearing', side: 'DEBIT', amount: totalCost, memoTh: `ขายหุ้น ${inst.ticker}` },
        { accountId: investorAcctId, side: 'CREDIT', amount: totalCost, memoTh: `ซื้อหุ้น ${inst.ticker}` },
      ],
      originRecordIds: [inst.instrumentId],
      summaryTh: `ซื้อหุ้น ${inst.ticker} จำนวน ${qty} หุ้น ราคา ${execPrice}`,
    });
    if (!txRes.ok) return { ok: false, error: txRes.error };

    inst.tradableShares -= qty;
    inst.lastTradePrice = execPrice;
    let pos = Object.values(econ.investmentsById).find(
      (p) => p.investorId === investorId && p.instrumentId === inst.instrumentId && p.status === 'ACTIVE'
    );
    if (!pos) {
      const pid = nextEconId(econ, 'inv');
      pos = {
        investmentId: pid,
        investorId,
        instrumentId: inst.instrumentId,
        underlyingEntityId: inst.issuerBusinessId,
        instrumentType: 'PUBLIC_STOCK',
        quantity: 0,
        costBasisTotal: 0,
        realizedGainLoss: 0,
        cashDistributionsReceived: 0,
        acquisitionMonth: (state.worldMonth ?? state.tick),
        status: 'ACTIVE',
      };
      econ.investmentsById[pid] = pos;
    }
    pos.quantity += qty;
    pos.costBasisTotal = roundMoney(pos.costBasisTotal + totalCost);
    return { ok: true, instrument: inst, position: pos };
  }

  // SELL_SHARES — strictly requires market buyer liquidity (never mints free cash in illiquid market!)
  const pos = Object.values(econ.investmentsById).find(
    (p) => p.investorId === investorId && p.instrumentId === inst.instrumentId && p.status === 'ACTIVE'
  );
  if (!pos || pos.quantity < qty) return { ok: false, error: 'INSUFFICIENT_SHARES_OWNED' };

  const execPrice = roundMoney(inst.quotedPrice * 0.99);
  const proceeds = roundMoney(qty * execPrice);
  if (!market || market.marketLiquidity < proceeds) {
    return { ok: false, error: 'INSUFFICIENT_BUYER_LIQUIDITY' };
  }

  const txRes = commitBalancedLedgerTransaction(state, econ, {
    idempotencyKey: `stk_sell_${inst.instrumentId}_${investorId}_${(state.worldMonth ?? state.tick)}_${econ.nextSequence + 1}`,
    transactionType: 'EQUITY_SECONDARY_TRADE',
    accountEntries: [
      { accountId: investorAcctId, side: 'DEBIT', amount: proceeds, memoTh: `รับเงินขายหุ้น ${inst.ticker}` },
      { accountId: 'acct_market_clearing', side: 'CREDIT', amount: proceeds, memoTh: `รับซื้อหุ้น ${inst.ticker}` },
    ],
    originRecordIds: [inst.instrumentId],
    summaryTh: `ขายหุ้น ${inst.ticker} จำนวน ${qty} หุ้น ราคา ${execPrice}`,
  });
  if (!txRes.ok) return { ok: false, error: txRes.error };

  const unitCost = pos.quantity > 0 ? pos.costBasisTotal / pos.quantity : 0;
  const costSold = roundMoney(unitCost * qty);
  pos.quantity -= qty;
  pos.costBasisTotal = Math.max(0, roundMoney(pos.costBasisTotal - costSold));
  pos.realizedGainLoss = roundMoney(pos.realizedGainLoss + (proceeds - costSold));
  if (pos.quantity <= 0) pos.status = 'SOLD';

  inst.tradableShares += qty;
  inst.lastTradePrice = execPrice;
  market.marketLiquidity = Math.max(0, roundMoney(market.marketLiquidity - proceeds * 0.2));
  return { ok: true, instrument: inst, position: pos };
}

// =========================================================================
// 14. INSURANCE & NON-RETROACTIVE DEDUPLICATED CLAIMS (Section 31)
// =========================================================================

export function purchaseInsurancePolicy(
  state: GameState,
  e2: Engine2RuntimeState,
  payload: {
    insurerInstitutionId: string;
    policyholderId?: string;
    payerAccountId?: string;
    coverageType: InsuranceContract2['coverageType'];
    coverageLimit: number;
    deductible: number;
    durationMonths?: number;
  }
): { ok: boolean; error?: string; policy?: InsuranceContract2 } {
  const econ = ensureGlobalEconomyState(state, e2);
  const bank = econ.banksById[payload.insurerInstitutionId];
  if (!bank) return { ok: false, error: 'UNKNOWN_INSURER' };
  const limit = roundMoney(payload.coverageLimit);
  const deductible = Math.max(0, roundMoney(payload.deductible));
  if (!Number.isFinite(limit) || limit <= 0) return { ok: false, error: 'INVALID_COVERAGE_LIMIT' };

  const policyholderId = payload.policyholderId || getCanonicalPlayerId(state);
  const payerAcctId = payload.payerAccountId || getPersonalAccountId(policyholderId);
  const monthlyPremium = Math.max(15, roundMoney(limit * 0.015));

  const txRes = commitBalancedLedgerTransaction(state, econ, {
    idempotencyKey: `ins_prem_${policyholderId}_${(state.worldMonth ?? state.tick)}_${econ.nextSequence + 1}`,
    transactionType: 'INSURANCE_PREMIUM',
    accountEntries: [
      { accountId: bank.bankAccountId, side: 'DEBIT', amount: monthlyPremium, memoTh: 'รับเบี้ยประกันภัย' },
      { accountId: payerAcctId, side: 'CREDIT', amount: monthlyPremium, memoTh: 'ชำระเบี้ยประกันภัย' },
    ],
    summaryTh: `ทำสัญญาประกันภัยประเภท ${payload.coverageType}`,
  });
  if (!txRes.ok) return { ok: false, error: txRes.error };

  bank.cashReserves = roundMoney(bank.cashReserves + monthlyPremium);
  bank.equityCapital = roundMoney(bank.equityCapital + monthlyPremium);

  const policy: InsuranceContract2 = {
    policyId: nextEconId(econ, 'ins'),
    insurerInstitutionId: bank.institutionId,
    policyholderId,
    coverageType: payload.coverageType,
    monthlyPremium,
    coverageLimit: limit,
    deductible,
    validFromWorldMonth: (state.worldMonth ?? state.tick),
    validUntilWorldMonth: (state.worldMonth ?? state.tick) + Math.max(6, payload.durationMonths || 24),
    claimedEventIds: [],
    totalClaimsPaid: 0,
    active: true,
  };
  econ.insuranceContractsById[policy.policyId] = policy;
  return { ok: true, policy };
}

export function fileInsuranceClaim(
  state: GameState,
  e2: Engine2RuntimeState,
  payload: {
    policyId: string;
    incidentEventId: string;
    incidentWorldMonth: number;
    verifiedLossAmount: number;
    recipientAccountId?: string;
  }
): { ok: boolean; error?: string; payoutAmount?: number } {
  const econ = ensureGlobalEconomyState(state, e2);
  const policy = econ.insuranceContractsById[payload.policyId];
  if (!policy || !policy.active) return { ok: false, error: 'INACTIVE_POLICY' };

  // Reject retroactive claims before policy validity!
  if (payload.incidentWorldMonth < policy.validFromWorldMonth || payload.incidentWorldMonth > policy.validUntilWorldMonth) {
    return { ok: false, error: 'RETROACTIVE_OR_OUT_OF_PERIOD_CLAIM_REJECTED' };
  }
  // Reject duplicate claims for the same loss event!
  if (policy.claimedEventIds.includes(payload.incidentEventId)) {
    return { ok: false, error: 'DUPLICATE_INSURANCE_CLAIM_REJECTED' };
  }

  const bank = econ.banksById[policy.insurerInstitutionId];
  if (!bank) return { ok: false, error: 'UNKNOWN_INSURER' };

  const remainingLimit = Math.max(0, roundMoney(policy.coverageLimit - policy.totalClaimsPaid));
  const netLoss = Math.max(0, roundMoney(payload.verifiedLossAmount - policy.deductible));
  const payout = roundMoney(Math.min(netLoss, remainingLimit, bank.cashReserves));
  if (payout <= 0) return { ok: false, error: 'ZERO_ELIGIBLE_PAYOUT' };

  const recipientAcctId = payload.recipientAccountId || getPersonalAccountId(policy.policyholderId);
  const txRes = commitBalancedLedgerTransaction(state, econ, {
    idempotencyKey: `ins_claim_${policy.policyId}_${payload.incidentEventId}`,
    transactionType: 'INSURANCE_CLAIM',
    accountEntries: [
      { accountId: recipientAcctId, side: 'DEBIT', amount: payout, memoTh: 'รับค่าสินไหมทดแทนประกันภัย' },
      { accountId: bank.bankAccountId, side: 'CREDIT', amount: payout, memoTh: 'จ่ายค่าสินไหมทดแทน' },
    ],
    originRecordIds: [payload.incidentEventId],
    relatedContractIds: [policy.policyId],
    summaryTh: `จ่ายสินไหมทดแทน ${payout} สำหรับเหตุการณ์ ${payload.incidentEventId}`,
  });
  if (!txRes.ok) return { ok: false, error: txRes.error };

  bank.cashReserves = Math.max(0, roundMoney(bank.cashReserves - payout));
  bank.equityCapital = roundMoney(bank.equityCapital - payout);
  policy.claimedEventIds.push(payload.incidentEventId);
  policy.totalClaimsPaid = roundMoney(policy.totalClaimsPaid + payout);

  return { ok: true, payoutAmount: payout };
}

// =========================================================================
// 15. TAXATION, PUBLIC BUDGET & FINANCIAL GOALS (Sections 29 & 32)
// =========================================================================

export function enactTaxOrPublicBudget(
  state: GameState,
  e2: Engine2RuntimeState,
  payload: {
    jurisdictionId?: string;
    category: 'INFRASTRUCTURE' | 'EDUCATION' | 'HEALTHCARE';
    amount: number;
    allowPublicDebt?: boolean;
  }
): { ok: boolean; error?: string; budget?: PublicBudget2 } {
  const econ = ensureGlobalEconomyState(state, e2);
  const jid = payload.jurisdictionId || Object.keys(econ.publicBudgetsByJurisdiction)[0];
  const budget = jid ? econ.publicBudgetsByJurisdiction[jid] : undefined;
  if (!budget) return { ok: false, error: 'UNKNOWN_JURISDICTION' };

  const amt = roundMoney(payload.amount);
  if (!Number.isFinite(amt) || amt <= 0) return { ok: false, error: 'INVALID_SPENDING_AMOUNT' };

  const govAcct = econ.accountsById[budget.governmentAccountId];
  if (!govAcct) return { ok: false, error: 'UNKNOWN_GOV_ACCOUNT' };

  // Public spending strictly requires reserves OR explicit debt issuance from a solvent lender
  if (govAcct.balance + 0.001 < amt) {
    if (!payload.allowPublicDebt) {
      return { ok: false, error: 'INSUFFICIENT_PUBLIC_RESERVES' };
    }
    const lender = Object.values(econ.banksById).find((b) => b.cashReserves >= amt);
    if (!lender) return { ok: false, error: 'NO_PUBLIC_DEBT_LENDER_LIQUIDITY' };
    const deficit = roundMoney(amt - govAcct.balance);
    const debtTx = commitBalancedLedgerTransaction(state, econ, {
      idempotencyKey: `pub_debt_${jid}_${(state.worldMonth ?? state.tick)}_${econ.nextSequence + 1}`,
      transactionType: 'LOAN_DISBURSEMENT',
      accountEntries: [
        { accountId: budget.governmentAccountId, side: 'DEBIT', amount: deficit, memoTh: 'ออกพันธบัตรรัฐบาลกู้ยืม' },
        { accountId: lender.bankAccountId, side: 'CREDIT', amount: deficit, memoTh: 'ลงทุนพันธบัตรรัฐบาล' },
      ],
      summaryTh: `รัฐบาลออกหนี้สาธารณะจำนวน ${deficit}`,
    });
    if (!debtTx.ok) return { ok: false, error: debtTx.error };
    lender.cashReserves = roundMoney(lender.cashReserves - deficit);
    lender.totalLoanAssets = roundMoney(lender.totalLoanAssets + deficit);
    budget.publicDebtTotal = roundMoney(budget.publicDebtTotal + deficit);
    budget.reserves = roundMoney(budget.reserves + deficit);
  }

  const spendTx = commitBalancedLedgerTransaction(state, econ, {
    idempotencyKey: `pub_spend_${jid}_${payload.category}_${(state.worldMonth ?? state.tick)}_${econ.nextSequence + 1}`,
    transactionType: 'PUBLIC_SPENDING',
    accountEntries: [
      { accountId: 'acct_market_clearing', side: 'DEBIT', amount: amt, memoTh: `งบประมาณสาธารณะ ${payload.category}` },
      { accountId: budget.governmentAccountId, side: 'CREDIT', amount: amt, memoTh: `เบิกจ่ายงบสาธารณะ ${payload.category}` },
    ],
    summaryTh: `เบิกจ่ายงบสาธารณะด้าน ${payload.category} จำนวน ${amt}`,
  });
  if (!spendTx.ok) return { ok: false, error: spendTx.error };

  budget.reserves = Math.max(0, roundMoney(govAcct.balance));
  budget.publicSpendingTotal = roundMoney(budget.publicSpendingTotal + amt);
  if (payload.category === 'INFRASTRUCTURE') budget.infrastructureSpending = roundMoney(budget.infrastructureSpending + amt);
  if (payload.category === 'EDUCATION') budget.educationSpending = roundMoney(budget.educationSpending + amt);
  if (payload.category === 'HEALTHCARE') budget.healthcareSpending = roundMoney(budget.healthcareSpending + amt);
  return { ok: true, budget };
}

export function createFinancialGoal(
  state: GameState,
  e2: Engine2RuntimeState,
  payload: {
    goalType: PersonalFinancialGoal2['goalType'];
    titleTh: string;
    targetAmount: number;
  }
): { ok: boolean; error?: string; goal?: PersonalFinancialGoal2 } {
  const econ = ensureGlobalEconomyState(state, e2);
  const target = roundMoney(payload.targetAmount);
  if (!Number.isFinite(target) || target <= 0) return { ok: false, error: 'INVALID_TARGET_AMOUNT' };
  const ownerId = getCanonicalPlayerId(state);
  const goal: PersonalFinancialGoal2 = {
    goalId: nextEconId(econ, 'goal'),
    ownerId,
    goalType: payload.goalType,
    titleTh: payload.titleTh.trim() || 'เป้าหมายทางการเงินส่วนบุคคล',
    targetAmount: target,
    createdWorldMonth: (state.worldMonth ?? state.tick),
    status: 'ACTIVE',
  };
  econ.financialGoalsById[goal.goalId] = goal;
  return { ok: true, goal };
}

// =========================================================================
// 16. MULTI-GENERATIONAL ESTATE SETTLEMENT & SUCCESSION (Section 39)
// =========================================================================

export function settleEstateAndSuccession(
  state: GameState,
  e2: Engine2RuntimeState,
  payload: {
    deceasedActorId: string;
    deceasedNameTh: string;
    heirs: Array<{ heirId: string; sharePct: number; ageMonths: number }>;
  }
): { ok: boolean; error?: string; estate?: EstateSettlementRecord2 } {
  const econ = ensureGlobalEconomyState(state, e2);
  syncPersonalCashFromCanonical(state, econ);

  const deceasedId = payload.deceasedActorId;
  const deceasedAcctId = getPersonalAccountId(deceasedId);
  const deceasedAcct = econ.accountsById[deceasedAcctId];
  if (!deceasedAcct) return { ok: false, error: 'UNKNOWN_DECEASED_ACCOUNT' };

  // 1. Freeze deceased personal account
  deceasedAcct.frozen = true;

  // 2. Liquidate deceased personal deposits back into deceased estate account
  let grossDeposits = 0;
  for (const dep of Object.values(econ.depositAccountsById)) {
    if (dep.ownerId === deceasedId && dep.active && dep.balance > 0) {
      const bank = econ.banksById[dep.institutionId];
      if (bank && bank.cashReserves >= dep.balance) {
        const amt = dep.balance;
        commitBalancedLedgerTransaction(state, econ, {
          idempotencyKey: `est_dep_${dep.depositAccountId}_${(state.worldMonth ?? state.tick)}`,
          transactionType: 'ESTATE_SETTLEMENT',
          accountEntries: [
            { accountId: deceasedAcctId, side: 'DEBIT', amount: amt },
            { accountId: bank.bankAccountId, side: 'CREDIT', amount: amt },
          ],
          summaryTh: 'รวบรวมเงินฝากเข้ากองมรดก',
        });
        bank.cashReserves = roundMoney(bank.cashReserves - amt);
        bank.totalCustomerDeposits = Math.max(0, roundMoney(bank.totalCustomerDeposits - amt));
        dep.balance = 0;
        dep.active = false;
        grossDeposits = roundMoney(grossDeposits + amt);
      }
    }
  }

  const grossPersonalCash = roundMoney(deceasedAcct.balance - grossDeposits);

  // 3. Settle personal liabilities first from deceased personal estate (NEVER touches company treasury!)
  let totalLiabilitiesSettled = 0;
  for (const loan of Object.values(econ.loansById)) {
    if (loan.borrowerId === deceasedId && loan.status !== 'SETTLED' && loan.status !== 'CLOSED') {
      const owed = roundMoney(loan.outstandingPrincipal + loan.accruedUnpaidInterest);
      const payable = roundMoney(Math.min(owed, deceasedAcct.balance));
      if (payable > 0) {
        const bank = econ.banksById[loan.lenderInstitutionId];
        if (bank) {
          commitBalancedLedgerTransaction(state, econ, {
            idempotencyKey: `est_debt_${loan.loanId}_${(state.worldMonth ?? state.tick)}`,
            transactionType: 'ESTATE_SETTLEMENT',
            accountEntries: [
              { accountId: bank.bankAccountId, side: 'DEBIT', amount: payable },
              { accountId: deceasedAcctId, side: 'CREDIT', amount: payable },
            ],
            summaryTh: 'ชำระหนี้ส่วนบุคคลจากกองมรดก',
          });
          const intPaid = roundMoney(Math.min(payable, loan.accruedUnpaidInterest));
          const prinPaid = roundMoney(Math.max(0, payable - intPaid));
          loan.accruedUnpaidInterest = Math.max(0, roundMoney(loan.accruedUnpaidInterest - intPaid));
          loan.outstandingPrincipal = Math.max(0, roundMoney(loan.outstandingPrincipal - prinPaid));
          bank.cashReserves = roundMoney(bank.cashReserves + payable);
          bank.totalLoanAssets = Math.max(0, roundMoney(bank.totalLoanAssets - prinPaid));
          bank.equityCapital = roundMoney(bank.equityCapital + intPaid);
          totalLiabilitiesSettled = roundMoney(totalLiabilitiesSettled + payable);
        }
      }
      loan.status = loan.outstandingPrincipal <= 0.01 ? 'SETTLED' : 'CLOSED';
    }
  }

  const netDistributableCash = Math.max(0, roundMoney(deceasedAcct.balance));
  const heirs = payload.heirs.length > 0 ? payload.heirs : [];
  const totalPct = heirs.reduce((s, h) => s + Math.max(0, h.sharePct), 0) || 100;

  const heirDistributions: EstateSettlementRecord2['heirDistributions'] = [];
  const deceasedOwnerships = Object.values(econ.ownershipsById).filter((o) => o.ownerId === deceasedId && o.shareUnits > 0);
  const preservedBusinessIds = Array.from(new Set(deceasedOwnerships.map((o) => o.entityId)));

  let distributedCashSoFar = 0;
  for (let i = 0; i < heirs.length; i++) {
    const h = heirs[i];
    const normRatio = Math.max(0, h.sharePct) / totalPct;
    const cashReceived =
      i === heirs.length - 1
        ? roundMoney(netDistributableCash - distributedCashSoFar)
        : roundMoney(netDistributableCash * normRatio);
    distributedCashSoFar = roundMoney(distributedCashSoFar + cashReceived);

    const heirAcctId = getPersonalAccountId(h.heirId);
    ensureAccount(econ, heirAcctId, h.heirId, 'PERSONAL', econ.baseCurrencyId, `บัญชีเงินสดทายาท ${h.heirId}`, (state.worldMonth ?? state.tick));

    if (cashReceived > 0) {
      commitBalancedLedgerTransaction(state, econ, {
        idempotencyKey: `est_heir_${deceasedId}_${h.heirId}_${(state.worldMonth ?? state.tick)}`,
        transactionType: 'ESTATE_SETTLEMENT',
        accountEntries: [
          { accountId: heirAcctId, side: 'DEBIT', amount: cashReceived, memoTh: 'รับมรดกเงินสดสุทธิ' },
          { accountId: deceasedAcctId, side: 'CREDIT', amount: cashReceived, memoTh: 'จัดสรรเงินสดกองมรดก' },
        ],
        summaryTh: `จัดสรรเงินมรดกจำนวน ${cashReceived} ให้ทายาท ${h.heirId}`,
      });
    }

    // Transfer shares (company treasury NEVER copied into personal cash!)
    const sharesTransferredByBusinessId: Record<string, number> = {};
    for (const own of deceasedOwnerships) {
      const shareTransfer = i === heirs.length - 1 ? own.shareUnits : Math.floor(own.shareUnits * normRatio);
      if (shareTransfer <= 0) continue;
      own.shareUnits -= shareTransfer;
      const newOwnId = nextEconId(econ, 'own');
      econ.ownershipsById[newOwnId] = {
        ownershipId: newOwnId,
        ownerId: h.heirId,
        entityId: own.entityId,
        shareClassId: own.shareClassId,
        shareUnits: shareTransfer,
        votingRightsPct: 0,
        economicRightsPct: 0,
        acquisitionCostTotal: roundMoney(own.acquisitionCostTotal * normRatio),
        acquisitionRecordId: `est_${deceasedId}_${(state.worldMonth ?? state.tick)}`,
        acquiredWorldMonth: (state.worldMonth ?? state.tick),
      };
      sharesTransferredByBusinessId[own.entityId] = shareTransfer;
      recalculateBusinessOwnershipPcts(econ, own.entityId);
    }

    heirDistributions.push({
      heirId: h.heirId,
      sharePct: roundMoney(normRatio * 100),
      cashReceived,
      sharesTransferredByBusinessId,
      guardianManaged: h.ageMonths < 216,
    });
  }

  const estate: EstateSettlementRecord2 = {
    estateId: nextEconId(econ, 'est'),
    deceasedActorId: deceasedId,
    deceasedNameTh: payload.deceasedNameTh,
    worldMonth: (state.worldMonth ?? state.tick),
    grossPersonalCash: Math.max(0, grossPersonalCash),
    grossDeposits,
    totalLiabilitiesSettled,
    netDistributableCash,
    heirDistributions,
    preservedBusinessIds,
    companyTreasuryCopiedToPersonal: 0,
  };
  econ.estateSettlementsById[estate.estateId] = estate;
  return { ok: true, estate };
}

// =========================================================================
// 17. SINGLE WORLD CLOCK MONTHLY PIPELINE (Section 40)
// =========================================================================

export function processMonthlyGlobalEconomyTick(
  state: GameState,
  e2: Engine2RuntimeState,
  rngNext?: () => number
): { skipped: boolean; worldMonth: number; snapshot?: MacroeconomicSnapshot2 } {
  const econ = ensureGlobalEconomyState(state, e2);

  // STRICT IDEMPOTENCY: Never double-process the same worldMonth!
  if (econ.lastProcessedWorldMonth === (state.worldMonth ?? state.tick)) {
    return { skipped: true, worldMonth: (state.worldMonth ?? state.tick) };
  }

  const wm = (state.worldMonth ?? state.tick);
  syncPersonalCashFromCanonical(state, econ);

  // 1. Banking Interest Accrual (strictly once per worldMonth via lastInterestAccrualMonth)
  for (const dep of Object.values(econ.depositAccountsById)) {
    if (!dep.active || dep.balance <= 0 || dep.lastInterestAccrualMonth === wm) continue;
    const bank = econ.banksById[dep.institutionId];
    if (!bank || bank.solvencyStatus === 'INSOLVENT') continue;
    const interest = roundMoney(dep.balance * (dep.annualInterestRatePct / 100 / 12));
    if (interest > 0 && bank.equityCapital >= interest) {
      dep.balance = roundMoney(dep.balance + interest);
      bank.totalCustomerDeposits = roundMoney(bank.totalCustomerDeposits + interest);
      bank.equityCapital = roundMoney(bank.equityCapital - interest);
      dep.lastInterestAccrualMonth = wm;
    }
  }

  // 2. Loan Monthly Interest & Repayment Distress Ladder
  for (const loan of Object.values(econ.loansById)) {
    if (loan.status === 'SETTLED' || loan.status === 'CLOSED' || loan.status === 'DEFAULTED') continue;
    if (loan.lastInterestAccrualMonth === wm) continue;
    const bank = econ.banksById[loan.lenderInstitutionId];
    const monthlyInterest = roundMoney(loan.outstandingPrincipal * (loan.annualInterestRatePct / 100 / 12));
    loan.accruedUnpaidInterest = roundMoney(loan.accruedUnpaidInterest + monthlyInterest);
    loan.lastInterestAccrualMonth = wm;

    // Attempt scheduled payment from borrower account
    const borrowerAcct = econ.accountsById[loan.borrowerAccountId];
    const dueNow = roundMoney(Math.min(loan.monthlyPaymentDue, loan.outstandingPrincipal + loan.accruedUnpaidInterest));
    if (borrowerAcct && !borrowerAcct.frozen && borrowerAcct.balance >= dueNow && dueNow > 0) {
      repayLoan(state, e2, { loanId: loan.loanId, amount: dueNow });
      loan.missedPaymentsCount = 0;
    } else if (dueNow > 0) {
      loan.missedPaymentsCount += 1;
      if (loan.missedPaymentsCount === 1) loan.status = 'LATE';
      else if (loan.missedPaymentsCount <= 3) loan.status = 'DELINQUENT';
      else if (loan.missedPaymentsCount === 4) loan.status = 'RESTRUCTURED';
      else {
        loan.status = 'DEFAULTED';
        if (bank) {
          // Real credit loss hits bank capital — debt is NEVER silently erased for free!
          const writeOff = loan.outstandingPrincipal;
          bank.totalLoanAssets = Math.max(0, roundMoney(bank.totalLoanAssets - writeOff));
          bank.equityCapital = roundMoney(bank.equityCapital - writeOff);
          bank.solvencyStatus =
            bank.equityCapital <= 0
              ? 'INSOLVENT'
              : bank.equityCapital < bank.totalCustomerDeposits * 0.08
              ? 'DISTRESSED'
              : bank.equityCapital < bank.totalCustomerDeposits * 0.15
              ? 'STRESSED'
              : 'HEALTHY';
        }
      }
    }
  }

  // 3. Household Living Expenses (grounded in local market prices)
  const centralMarket = econ.marketsById['mkt_central'];
  const foodPrice = centralMarket?.referencePrices['com_grain'] || 18;
  const colIndex = roundMoney((foodPrice / 18) * 100);
  for (const hh of Object.values(econ.householdsById)) {
    if (hh.lastProcessedWorldMonth === wm) continue;
    hh.costOfLivingIndex = colIndex;
    hh.monthlyLivingExpenses = roundMoney(180 * (colIndex / 100));
    const totalExpense = roundMoney(hh.monthlyLivingExpenses + hh.monthlyHousingExpenses);
    const hhAcct = econ.accountsById[hh.householdAccountId];
    if (hhAcct && hhAcct.balance >= totalExpense) {
      commitBalancedLedgerTransaction(state, econ, {
        idempotencyKey: `hh_exp_${hh.householdId}_${wm}`,
        transactionType: 'HOUSEHOLD_EXPENSE',
        accountEntries: [
          { accountId: 'acct_market_clearing', side: 'DEBIT', amount: totalExpense },
          { accountId: hh.householdAccountId, side: 'CREDIT', amount: totalExpense },
        ],
        summaryTh: 'ค่าครองชีพครัวเรือนประจำเดือน',
      });
    }
    hh.lastProcessedWorldMonth = wm;
  }

  // 4. Shipment Arrivals (resolves strictly ONCE per shipment)
  for (const ship of Object.values(econ.shipmentsById)) {
    if (ship.status === 'IN_TRANSIT' && !ship.arrivalResolved && wm >= ship.expectedArrivalMonth) {
      resolveShipmentArrival(state, econ, ship.shipmentId, rngNext);
    }
  }

  // 5. Autonomous NPC Business Operations & Adaptive Supplier Switching + Business Payroll/Tax
  const govJid = Object.keys(econ.publicBudgetsByJurisdiction)[0];
  const govBudget = govJid ? econ.publicBudgetsByJurisdiction[govJid] : undefined;
  const bizTaxRule = econ.taxRulesById['tax_business_std'];

  let industrialOutputSum = 0;
  let activeBusinesses = 0;
  let closedBusinesses = 0;

  for (const biz of Object.values(econ.businessesById)) {
    if (biz.operatingStatus === 'CLOSED') {
      closedBusinesses += 1;
      continue;
    }
    activeBusinesses += 1;

    // Payroll (strictly once per month via lastPaidWorldMonth)
    let payrollTotal = 0;
    for (const emp of biz.employmentContracts) {
      if (!emp.active || emp.lastPaidWorldMonth === wm) continue;
      const empAcctId = getPersonalAccountId(emp.employeeId);
      ensureAccount(econ, empAcctId, emp.employeeId, 'PERSONAL', econ.baseCurrencyId, `บัญชีลูกจ้าง ${emp.employeeNameTh}`, wm);
      const payTx = commitBalancedLedgerTransaction(state, econ, {
        idempotencyKey: `sal_${emp.contractId}_${wm}`,
        transactionType: 'SALARY',
        accountEntries: [
          { accountId: empAcctId, side: 'DEBIT', amount: emp.monthlySalary, memoTh: `เงินเดือนจาก ${biz.nameTh}` },
          { accountId: biz.financialAccountId, side: 'CREDIT', amount: emp.monthlySalary, memoTh: `จ่ายเงินเดือน ${emp.employeeNameTh}` },
        ],
        relatedContractIds: [emp.contractId],
        summaryTh: `จ่ายเงินเดือน ${emp.employeeNameTh}`,
      });
      if (payTx.ok) {
        emp.lastPaidWorldMonth = wm;
        payrollTotal = roundMoney(payrollTotal + emp.monthlySalary);
      }
    }

    // Autonomous NPC supplier switching & light baseline production for NPC anchor businesses
    const isNpcBiz = biz.founderIds.every((fid) => fid.startsWith('npc_'));
    let rev = 0;
    let cogs = 0;
    if (isNpcBiz && centralMarket) {
      const arch = GlobalEconomyContentRegistry2.businessArchetypeById[biz.archetypeId];
      const recId = arch?.defaultRecipeIds[0];
      const rec = recId ? GlobalEconomyContentRegistry2.recipeById[recId] : undefined;
      if (rec && biz.facilityIds[0]) {
        // Check if preferred supplier market has inputs; if not, switch supplier autonomously!
        const firstInput = Object.keys(rec.inputCommodities)[0];
        const supMkt = econ.marketsById[biz.preferredSupplierId || 'mkt_central'];
        const supInv = supMkt ? econ.inventoriesByScopeAndCommodity[inventoryKey(supMkt.marketId, firstInput)] : undefined;
        if (!supInv || supInv.availableStock < 10) {
          const alt = Object.values(econ.marketsById).find(
            (m) => (econ.inventoriesByScopeAndCommodity[inventoryKey(m.marketId, firstInput)]?.availableStock || 0) >= 10
          );
          if (alt) biz.preferredSupplierId = alt.marketId;
        }
        // Replenish inputs from regional market if available and business has cash
        const activeMkt = econ.marketsById[biz.preferredSupplierId || 'mkt_central'] || centralMarket;
        const bizAcct = econ.accountsById[biz.financialAccountId];
        for (const [inpCom, perBatch] of Object.entries(rec.inputCommodities)) {
          const need = roundQty(perBatch * 2);
          const mktInv = ensureInventoryRecord(econ, activeMkt.marketId, inpCom, wm);
          const price = activeMkt.referencePrices[inpCom] || 25;
          const cost = roundMoney(need * price);
          if (mktInv.availableStock >= need && bizAcct && bizAcct.balance >= cost) {
            const buyTx = commitBalancedLedgerTransaction(state, econ, {
              idempotencyKey: `npc_in_${biz.businessId}_${inpCom}_${wm}`,
              transactionType: 'BUSINESS_OPERATION',
              accountEntries: [
                { accountId: 'acct_market_clearing', side: 'DEBIT', amount: cost },
                { accountId: biz.financialAccountId, side: 'CREDIT', amount: cost },
              ],
              summaryTh: `${biz.nameTh} จัดซื้อวัตถุดิบ ${inpCom}`,
            });
            if (buyTx.ok) {
              recordStockMovement(econ, activeMkt.marketId, inpCom, 'DEPARTURE', need, wm);
              recordStockMovement(econ, biz.businessId, inpCom, 'ARRIVAL', need, wm);
              cogs = roundMoney(cogs + cost);
            }
          }
        }

        const prodRes = executeProductionOrder(state, e2, {
          businessId: biz.businessId,
          facilityId: biz.facilityIds[0],
          recipeId: rec.recipeId,
          requestedBatches: 2,
        });
        if (prodRes.ok && prodRes.outputsProduced) {
          for (const [outCom, outQty] of Object.entries(prodRes.outputsProduced)) {
            industrialOutputSum += outQty;
            const sellPrice = activeMkt.referencePrices[outCom] || 40;
            const saleVal = roundMoney(outQty * sellPrice);
            const saleTx = commitBalancedLedgerTransaction(state, econ, {
              idempotencyKey: `npc_out_${biz.businessId}_${outCom}_${wm}`,
              transactionType: 'BUSINESS_OPERATION',
              accountEntries: [
                { accountId: biz.financialAccountId, side: 'DEBIT', amount: saleVal },
                { accountId: 'acct_market_clearing', side: 'CREDIT', amount: saleVal },
              ],
              summaryTh: `${biz.nameTh} จำหน่ายผลผลิต ${outCom}`,
            });
            if (saleTx.ok) {
              recordStockMovement(econ, biz.businessId, outCom, 'DEPARTURE', outQty, wm);
              recordStockMovement(econ, activeMkt.marketId, outCom, 'ARRIVAL', outQty, wm);
              rev = roundMoney(rev + saleVal);
              activeMkt.recentTradeVolumeByCommodity[outCom] = roundQty((activeMkt.recentTradeVolumeByCommodity[outCom] || 0) + outQty);
            }
          }
        }
      }
    }

    // Business profit & idempotent business tax
    const preTaxProfit = roundMoney(rev - cogs - payrollTotal);
    let taxPaid = 0;
    if (preTaxProfit > (bizTaxRule?.exemptionThreshold || 200) && bizTaxRule?.active && govBudget) {
      const taxKey = `btax_${biz.businessId}_${wm}`;
      if (!govBudget.collectedTaxKeys.includes(taxKey)) {
        const taxAmt = roundMoney(preTaxProfit * (bizTaxRule.ratePct / 100));
        const taxTx = commitBalancedLedgerTransaction(state, econ, {
          idempotencyKey: taxKey,
          transactionType: 'TAX',
          accountEntries: [
            { accountId: govBudget.governmentAccountId, side: 'DEBIT', amount: taxAmt },
            { accountId: biz.financialAccountId, side: 'CREDIT', amount: taxAmt },
          ],
          summaryTh: `ชำระภาษีธุรกิจ ${biz.nameTh}`,
        });
        if (taxTx.ok) {
          taxPaid = taxAmt;
          govBudget.taxRevenueTotal = roundMoney(govBudget.taxRevenueTotal + taxAmt);
          govBudget.reserves = roundMoney(govBudget.reserves + taxAmt);
          govBudget.collectedTaxKeys.push(taxKey);
          if (govBudget.collectedTaxKeys.length > 300) {
            govBudget.collectedTaxKeys.splice(0, govBudget.collectedTaxKeys.length - 300);
          }
        }
      }
    }

    const netProfit = roundMoney(preTaxProfit - taxPaid);
    biz.monthlyRevenue = rev;
    biz.monthlyCogs = cogs;
    biz.monthlyOperatingExpenses = payrollTotal;
    biz.monthlyTaxesPaid = taxPaid;
    biz.monthlyNetProfit = netProfit;
    biz.retainedEarnings = roundMoney(biz.retainedEarnings + netProfit);
    if (netProfit < 0) biz.consecutiveLossMonths += 1;
    else biz.consecutiveLossMonths = 0;

    const bizCash = econ.accountsById[biz.financialAccountId]?.balance || 0;
    if (biz.consecutiveLossMonths >= 6 && bizCash < 100) {
      biz.operatingStatus = 'DISTRESSED';
    }

    // Update stock fundamental & quoted price
    if (biz.isPubliclyListed && biz.stockInstrumentId && econ.stockInstrumentsById[biz.stockInstrumentId]) {
      const stk = econ.stockInstrumentsById[biz.stockInstrumentId];
      const nav = Math.max(100, bizCash + biz.equipmentBookValue + biz.propertyBookValue + Math.max(0, biz.retainedEarnings * 0.2));
      const fundPrice = roundMoney(Math.max(1, nav / Math.max(1, stk.issuedShares)));
      stk.estimatedFundamentalPrice = fundPrice;
      stk.quotedPrice = roundMoney(Math.max(1, stk.quotedPrice + 0.25 * (fundPrice - stk.quotedPrice)));
    }

    biz.historicalMetrics.push({
      worldMonth: wm,
      revenue: rev,
      netProfit,
      cash: bizCash,
      equity: roundMoney(bizCash + biz.equipmentBookValue + biz.propertyBookValue),
    });
    if (biz.historicalMetrics.length > 36) biz.historicalMetrics.splice(0, biz.historicalMetrics.length - 36);
  }

  // 6. Regional Market Extraction Replenishment, Order Expiration & Dynamic Bounded Price Update
  let totalTradeVolume = 0;
  for (const mkt of Object.values(econ.marketsById)) {
    // Natural resource replenishment for extraction/agriculture commodities so 1,000-year worlds remain vibrant
    for (const comId of mkt.availableCommodityIds) {
      const def = GlobalEconomyContentRegistry2.commodityById[comId];
      if (!def) continue;
      const inv = ensureInventoryRecord(econ, mkt.marketId, comId, wm);
      if (def.resourceOriginType === 'EXTRACTION' || def.resourceOriginType === 'AGRICULTURE') {
        const replenish = roundQty(Math.max(4, Math.min(24, (110 - inv.availableStock) * 0.18)));
        if (replenish > 0) recordStockMovement(econ, mkt.marketId, comId, 'EXTRACTION', replenish, wm);
      }
      // Household consumption pressure proportional to population
      const pop = e2.multiScaleWorld?.aggregatePopulationBySettlement?.[mkt.locationId] || 1200;
      const effDemand = roundQty(Math.max(12, (pop / 40) * (def.consumptionRules.householdMonthlyPerCapita + def.consumptionRules.industrialDemandWeight * 0.6)));
      mkt.effectiveDemandByCommodity[comId] = effDemand;
      mkt.desiredDemandByCommodity[comId] = roundQty(effDemand * 1.06);

      // Actual physical household consumption bounded by available stock
      const consumeQty = roundQty(Math.min(inv.availableStock * 0.12, effDemand * 0.15));
      if (consumeQty > 0) recordStockMovement(econ, mkt.marketId, comId, 'CONSUMPTION', consumeQty, wm);

      totalTradeVolume = roundQty(totalTradeVolume + (mkt.recentTradeVolumeByCommodity[comId] || 0));
    }

    // Expire overdue open orders & refund remaining reserve ONCE
    for (const ord of Object.values(econ.ordersById)) {
      if (ord.marketId !== mkt.marketId) continue;
      if ((ord.status === 'OPEN' || ord.status === 'PARTIALLY_FILLED') && wm >= ord.expiryWorldMonth) {
        cancelMarketOrder(state, e2, ord.orderId);
        ord.status = 'EXPIRED';
      }
    }

    recomputeMarketPrices(econ, mkt.marketId, wm, true);
    // Replenish bounded market liquidity slowly
    mkt.marketLiquidity = clamp(roundMoney(mkt.marketLiquidity + 2500), 25000, 500000);
    for (const comId of mkt.availableCommodityIds) {
      mkt.recentTradeVolumeByCommodity[comId] = 0;
    }
  }

  // Prune old closed orders, completed production orders & resolved shipments to keep 1,000-year memory footprint tight
  const orderIds = Object.keys(econ.ordersById);
  if (orderIds.length > 160) {
    for (const oid of orderIds) {
      const o = econ.ordersById[oid];
      if ((o.status === 'FILLED' || o.status === 'CANCELLED' || o.status === 'EXPIRED') && wm - o.createdWorldMonth > 6) {
        delete econ.ordersById[oid];
      }
    }
  }
  const prodIds = Object.keys(econ.productionOrdersById);
  if (prodIds.length > 120) {
    for (const pidKey of prodIds) {
      const po = econ.productionOrdersById[pidKey];
      if ((po.status === 'COMPLETED' || po.status === 'HALTED') && wm - po.completionWorldMonth > 6) {
        delete econ.productionOrdersById[pidKey];
      }
    }
  }
  const shipIds = Object.keys(econ.shipmentsById);
  if (shipIds.length > 120) {
    for (const sidKey of shipIds) {
      const sh = econ.shipmentsById[sidKey];
      if ((sh.status === 'ARRIVED' || sh.status === 'PARTIALLY_LOST' || sh.status === 'FAILED' || sh.status === 'CANCELLED') && wm - sh.expectedArrivalMonth > 6) {
        delete econ.shipmentsById[sidKey];
      }
    }
  }

  // 7. Macroeconomic Snapshot & Sustain-Hysteresis Economic Cycle (Section 30)
  let priceRatioSum = 0;
  let priceCount = 0;
  if (centralMarket) {
    for (const comId of centralMarket.availableCommodityIds.slice(0, 12)) {
      const def = GlobalEconomyContentRegistry2.commodityById[comId];
      const p = centralMarket.referencePrices[comId];
      if (def && p > 0) {
        priceRatioSum += p / def.baseValue;
        priceCount += 1;
      }
    }
  }
  const priceIndex = roundMoney(priceCount > 0 ? (priceRatioSum / priceCount) * 100 : 100);
  const prev12 = econ.macroHistory.length >= 12 ? econ.macroHistory[econ.macroHistory.length - 12] : econ.macroHistory[0];
  const inflationAnnualizedPct = prev12 && prev12.priceIndex > 0 ? roundMoney(((priceIndex - prev12.priceIndex) / prev12.priceIndex) * 100) : 0;

  const totalCreditOutstanding = roundMoney(
    Object.values(econ.loansById)
      .filter((l) => l.status !== 'SETTLED' && l.status !== 'CLOSED' && l.status !== 'DEFAULTED')
      .reduce((s, l) => s + l.outstandingPrincipal, 0)
  );
  const publicDebtTotal = roundMoney(
    Object.values(econ.publicBudgetsByJurisdiction).reduce((s, b) => s + b.publicDebtTotal, 0)
  );
  const householdDebtTotal = roundMoney(
    Object.values(econ.loansById)
      .filter((l) => l.loanPurpose === 'PERSONAL' || l.loanPurpose === 'EDUCATION' || l.loanPurpose === 'PROPERTY')
      .filter((l) => l.status !== 'SETTLED' && l.status !== 'CLOSED')
      .reduce((s, l) => s + l.outstandingPrincipal, 0)
  );
  const moneySupplyM1 = roundMoney(
    Object.values(econ.accountsById)
      .filter((a) => !SYSTEM_CLEARING_ACCOUNT_IDS.has(a.accountId) && a.accountType !== 'BANK')
      .reduce((s, a) => s + a.balance + a.reservedBalance, 0) +
      Object.values(econ.depositAccountsById)
        .filter((d) => d.active)
        .reduce((s, d) => s + d.balance, 0)
  );

  // Derive target cycle regime strictly from real macroeconomic fundamentals with sustain hysteresis
  const distressedCount = Object.values(econ.businessesById).filter((b) => b.operatingStatus === 'DISTRESSED' || b.operatingStatus === 'INSOLVENT').length;
  const outputIndex = roundMoney(Math.max(10, 80 + industrialOutputSum * 2 + activeBusinesses * 5));
  const candidateRegime: EconomicCycleRegime2 =
    distressedCount >= 2 || inflationAnnualizedPct > 18
      ? 'RECESSION'
      : inflationAnnualizedPct > 10 || outputIndex < 90
      ? 'SLOWDOWN'
      : outputIndex >= 110 && inflationAnnualizedPct >= -2 && inflationAnnualizedPct <= 6
      ? 'EXPANSION'
      : econ.economicCycle.currentRegime === 'RECESSION' && distressedCount === 0
      ? 'RECOVERY'
      : 'STABLE';

  if (candidateRegime !== econ.economicCycle.currentRegime) {
    if (econ.economicCycle.pendingRegime === candidateRegime) {
      econ.economicCycle.sustainCounterMonths += 1;
      if (econ.economicCycle.sustainCounterMonths >= econ.economicCycle.requiredSustainMonths) {
        econ.economicCycle.currentRegime = candidateRegime;
        econ.economicCycle.pendingRegime = null;
        econ.economicCycle.sustainCounterMonths = 0;
        econ.economicCycle.lastTransitionWorldMonth = wm;
        econ.economicCycle.regimeReasonTh =
          candidateRegime === 'EXPANSION'
            ? 'ผลผลิตอุตสาหกรรมและการค้าขยายตัวต่อเนื่อง'
            : candidateRegime === 'RECESSION'
            ? 'ธุรกิจหลายแห่งประสบภาวะขาดสภาพคล่องหรือเงินเฟ้อสูงยืดเยื้อ'
            : candidateRegime === 'SLOWDOWN'
            ? 'กิจกรรมทางเศรษฐกิจชะลอตัวจากแรงกดดันด้านต้นทุน'
            : candidateRegime === 'RECOVERY'
            ? 'เศรษฐกิจเริ่มฟื้นตัวจากภาวะถดถอยอย่างค่อยเป็นค่อยไป'
            : 'ดัชนีราคาและการผลิตกลับเข้าสู่สมดุล';
      }
    } else {
      econ.economicCycle.pendingRegime = candidateRegime;
      econ.economicCycle.sustainCounterMonths = 1;
    }
  } else {
    econ.economicCycle.pendingRegime = null;
    econ.economicCycle.sustainCounterMonths = 0;
  }

  const snapshot: MacroeconomicSnapshot2 = {
    worldMonth: wm,
    priceIndex,
    inflationAnnualizedPct,
    employmentRatePct: clamp(roundMoney(88 + activeBusinesses * 1.2 - distressedCount * 4), 55, 99),
    industrialOutputIndex: outputIndex,
    tradeVolumeTotal: totalTradeVolume,
    activeBusinessCount: activeBusinesses,
    businessFormationCount: Object.values(econ.businessesById).filter((b) => b.foundedWorldMonth === wm).length,
    businessClosureCount: closedBusinesses,
    totalCreditOutstanding,
    publicDebtTotal,
    householdDebtTotal,
    moneySupplyM1,
    regime: econ.economicCycle.currentRegime,
  };
  econ.macroHistory.push(snapshot);
  if (econ.macroHistory.length > 48) econ.macroHistory.splice(0, econ.macroHistory.length - 48);

  // Update financial goals completion from REAL balances (never mints cash)
  const playerId = getCanonicalPlayerId(state);
  const playerCash = econ.accountsById[getPersonalAccountId(playerId)]?.balance || 0;
  const playerDeps = Object.values(econ.depositAccountsById)
    .filter((d) => d.ownerId === playerId && d.active)
    .reduce((s, d) => s + d.balance, 0);
  for (const g of Object.values(econ.financialGoalsById)) {
    if (g.ownerId === playerId && g.status === 'ACTIVE' && playerCash + playerDeps >= g.targetAmount) {
      g.status = 'COMPLETED';
      g.completedWorldMonth = wm;
    }
  }

  econ.lastProcessedWorldMonth = wm;
  if (wm % 3 === 0) econ.lastQuarterlyWorldMonth = wm;
  if (wm % 12 === 0) econ.lastYearlyWorldMonth = wm;

  return { skipped: false, worldMonth: wm, snapshot };
}

// =========================================================================
// 18. RUNTIME ECONOMIC INVARIANT VALIDATOR (Section 49 & 53)
// =========================================================================

export function validateGlobalEconomyInvariants(
  state: GameState,
  e2: Engine2RuntimeState
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const econ = e2.globalEconomy;
  if (!econ) return { valid: true, errors: [] };

  // 1. Every retained ledger transaction strictly balanced & finite
  for (const tx of econ.ledgerTransactions) {
    if (!Number.isFinite(tx.debitTotal) || !Number.isFinite(tx.creditTotal) || Math.abs(tx.debitTotal - tx.creditTotal) > 0.01) {
      errors.push(`UNBALANCED_TX:${tx.transactionId}`);
    }
  }

  // 2. Non-system accounts must be finite and non-negative
  for (const acct of Object.values(econ.accountsById)) {
    if (!Number.isFinite(acct.balance) || !Number.isFinite(acct.reservedBalance)) {
      errors.push(`NON_FINITE_ACCOUNT:${acct.accountId}`);
    }
    if (!SYSTEM_CLEARING_ACCOUNT_IDS.has(acct.accountId) && (acct.balance < -0.01 || acct.reservedBalance < -0.01)) {
      errors.push(`NEGATIVE_ACCOUNT:${acct.accountId}:${acct.balance}`);
    }
  }

  // 3. Stock-flow conservation on every inventory record
  for (const rec of Object.values(econ.inventoriesByScopeAndCommodity)) {
    if (!validateStockFlowRecord(rec)) {
      errors.push(`STOCK_FLOW_BROKEN:${rec.inventoryScopeId}:${rec.commodityId}`);
    }
  }

  // 4. Positive finite market prices
  for (const mkt of Object.values(econ.marketsById)) {
    for (const [comId, p] of Object.entries(mkt.referencePrices)) {
      if (!Number.isFinite(p) || p <= 0) {
        errors.push(`INVALID_PRICE:${mkt.marketId}:${comId}:${p}`);
      }
    }
  }

  // 5. Bank customer deposit parity (totalCustomerDeposits === sum of active DepositAccount2.balance)
  for (const bank of Object.values(econ.banksById)) {
    const depSum = roundMoney(
      Object.values(econ.depositAccountsById)
        .filter((d) => d.institutionId === bank.institutionId && d.active)
        .reduce((s, d) => s + d.balance, 0)
    );
    if (Math.abs(depSum - bank.totalCustomerDeposits) > 0.05) {
      errors.push(`BANK_DEPOSIT_MISMATCH:${bank.institutionId}:${depSum}!=${bank.totalCustomerDeposits}`);
    }
  }

  // 6. Ownership sum <= 100.05% per business
  for (const biz of Object.values(econ.businessesById)) {
    const pctSum = Object.values(econ.ownershipsById)
      .filter((o) => o.entityId === biz.businessId && o.shareUnits > 0)
      .reduce((s, o) => s + o.economicRightsPct, 0);
    if (pctSum > 100.1) {
      errors.push(`OWNERSHIP_EXCEEDS_100:${biz.businessId}:${pctSum}`);
    }
  }

  // 7. Hunter Pre-First-Gate Guard: Zero Gate commodities on markets before First Gate
  if ((state.worldType ?? state.world.worldType) === 'hunter' && !isFirstGateAwakened(state, e2)) {
    for (const mkt of Object.values(econ.marketsById)) {
      for (const comId of mkt.availableCommodityIds) {
        const def = GlobalEconomyContentRegistry2.commodityById[comId];
        if (def?.requiresPostFirstGate) {
          errors.push(`PRE_FIRST_GATE_COMMODITY_LEAK:${comId}`);
        }
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

// =========================================================================
// 19. READ-ONLY BALANCE SHEET HELPER (USED BY READ MODELS)
// =========================================================================

export function computeBalanceSheetReadOnly(
  econ: GlobalEconomyRuntimeState2,
  entityId: string,
  entityType: 'PERSONAL' | 'HOUSEHOLD' | 'BUSINESS',
  worldMonth: number
): BalanceSheetReadModel2 {
  const acctId =
    entityType === 'PERSONAL'
      ? getPersonalAccountId(entityId)
      : entityType === 'HOUSEHOLD'
      ? `acct_hh_${entityId.replace(/^hh_/, '')}`
      : econ.businessesById[entityId]?.financialAccountId || `acct_${entityId}`;
  const acct = econ.accountsById[acctId];
  const cash = roundMoney((acct?.balance || 0) + (acct?.reservedBalance || 0));

  const deposits = roundMoney(
    Object.values(econ.depositAccountsById)
      .filter((d) => d.ownerId === entityId && d.active)
      .reduce((s, d) => s + d.balance, 0)
  );

  // Inventory value from actual regional market reference prices
  const centralMkt = econ.marketsById['mkt_central'];
  let inventoryValue = 0;
  for (const inv of Object.values(econ.inventoriesByScopeAndCommodity)) {
    if (inv.inventoryScopeId !== entityId) continue;
    const totalUnits = inv.availableStock + inv.reservedStock + inv.inTransitStock;
    if (totalUnits <= 0) continue;
    const price = centralMkt?.referencePrices[inv.commodityId] || GlobalEconomyContentRegistry2.commodityById[inv.commodityId]?.baseValue || 10;
    inventoryValue = roundMoney(inventoryValue + totalUnits * price);
  }

  const biz = entityType === 'BUSINESS' ? econ.businessesById[entityId] : undefined;
  const equipmentValue = biz ? roundMoney(biz.equipmentBookValue) : 0;
  const propertyValue = biz ? roundMoney(biz.propertyBookValue) : 0;

  let investmentsValue = 0;
  for (const pos of Object.values(econ.investmentsById)) {
    if (pos.investorId !== entityId || pos.status !== 'ACTIVE') continue;
    const stk = econ.stockInstrumentsById[pos.instrumentId];
    const price = stk?.quotedPrice || 0;
    investmentsValue = roundMoney(investmentsValue + pos.quantity * price);
  }

  const totalAssets = roundMoney(cash + deposits + inventoryValue + equipmentValue + propertyValue + investmentsValue);
  const totalLiabilities = roundMoney(
    Object.values(econ.loansById)
      .filter((l) => l.borrowerId === entityId && l.status !== 'SETTLED' && l.status !== 'CLOSED' && l.status !== 'DEFAULTED')
      .reduce((s, l) => s + l.outstandingPrincipal + l.accruedUnpaidInterest, 0)
  );
  const netWorthOrEquity = roundMoney(totalAssets - totalLiabilities);

  return {
    entityId,
    entityType,
    worldMonth,
    cash,
    deposits,
    receivables: 0,
    inventoryValue,
    equipmentValue,
    propertyValue,
    investmentsValue,
    totalAssets,
    totalLiabilities,
    netWorthOrEquity,
  };
}
