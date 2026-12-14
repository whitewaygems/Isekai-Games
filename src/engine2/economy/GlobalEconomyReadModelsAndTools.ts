import { GameState } from '../../types/game';
import {
  BalanceSheetReadModel2,
  BusinessValuationReadModel2,
  CashFlowStatementReadModel2,
  ConsolidatedGroupStatement2,
  GlobalEconomyDashboardReadModel2,
  GlobalEconomyDiagnosticsReport2,
  GlobalEconomyRuntimeState2,
  IncomeStatementReadModel2,
  PHASE_11_7_ECONOMY_VERSION,
} from '../types';
import {
  computeBalanceSheetReadOnly,
  getCanonicalPlayerId,
  getPersonalAccountId,
  isCommodityAllowedInWorld,
  roundMoney,
  validateGlobalEconomyInvariants,
  validateStockFlowRecord,
} from './GlobalEconomyEngine2';
import { GlobalEconomyContentRegistry2, validateGlobalEconomyContent } from '../packs/EconomyFinanceAndTradePack';
import { ECONOMY_STORY_ARCS_36, ECONOMY_STORYLET_ARCHETYPES_240 } from '../packs/EconomyNarrativePack';

// =========================================================================
// 1. STRICTLY READ-ONLY DERIVED FINANCIAL STATEMENTS (Sections 6, 33, 48)
//    NEVER mutates GameState, NEVER advances RNG, NEVER leaks private NPC data
// =========================================================================

export function buildPersonalIncomeStatementReadOnly(
  econ: GlobalEconomyRuntimeState2,
  playerId: string,
  worldMonth: number
): IncomeStatementReadModel2 {
  const personalAcctId = getPersonalAccountId(playerId);
  let operatingRevenue = 0;
  let operatingExpenses = 0;
  let interestExpense = 0;
  let taxes = 0;
  let otherIncomeNet = 0;

  for (const tx of econ.ledgerTransactions) {
    if (tx.worldMonth !== worldMonth || tx.status !== 'COMMITTED') continue;
    for (const entry of tx.accountEntries) {
      if (entry.accountId !== personalAcctId) continue;
      if (tx.transactionType === 'SALARY' || tx.transactionType === 'IP_ROYALTY') {
        if (entry.side === 'DEBIT') operatingRevenue = roundMoney(operatingRevenue + entry.amount);
      } else if (tx.transactionType === 'DIVIDEND' || tx.transactionType === 'INSURANCE_CLAIM') {
        if (entry.side === 'DEBIT') otherIncomeNet = roundMoney(otherIncomeNet + entry.amount);
      } else if (tx.transactionType === 'TAX') {
        if (entry.side === 'CREDIT') taxes = roundMoney(taxes + entry.amount);
      } else if (tx.transactionType === 'LOAN_REPAYMENT') {
        if (entry.side === 'CREDIT') interestExpense = roundMoney(interestExpense + entry.amount * 0.2);
      } else if (tx.transactionType === 'HOUSEHOLD_EXPENSE' || tx.transactionType === 'INSURANCE_PREMIUM' || tx.transactionType === 'SHIPMENT') {
        if (entry.side === 'CREDIT') operatingExpenses = roundMoney(operatingExpenses + entry.amount);
      }
    }
  }

  const netProfit = roundMoney(operatingRevenue + otherIncomeNet - operatingExpenses - interestExpense - taxes);
  return {
    entityId: playerId,
    worldMonth,
    operatingRevenue,
    costOfGoodsSold: 0,
    operatingExpenses,
    interestExpense,
    taxes,
    otherIncomeNet,
    netProfit,
  };
}

export function buildPersonalCashFlowReadOnly(
  econ: GlobalEconomyRuntimeState2,
  playerId: string,
  worldMonth: number
): CashFlowStatementReadModel2 {
  const personalAcctId = getPersonalAccountId(playerId);
  let operatingCashFlow = 0;
  let investmentCashFlow = 0;
  let financingCashFlow = 0;

  for (const tx of econ.ledgerTransactions) {
    if (tx.worldMonth !== worldMonth || tx.status !== 'COMMITTED') continue;
    for (const entry of tx.accountEntries) {
      if (entry.accountId !== personalAcctId) continue;
      const signed = entry.side === 'DEBIT' ? entry.amount : -entry.amount;
      if (
        tx.transactionType === 'SALARY' ||
        tx.transactionType === 'HOUSEHOLD_EXPENSE' ||
        tx.transactionType === 'MARKET_TRADE' ||
        tx.transactionType === 'TAX' ||
        tx.transactionType === 'IP_ROYALTY' ||
        tx.transactionType === 'INSURANCE_PREMIUM' ||
        tx.transactionType === 'INSURANCE_CLAIM'
      ) {
        operatingCashFlow = roundMoney(operatingCashFlow + signed);
      } else if (
        tx.transactionType === 'BUSINESS_CAPITAL' ||
        tx.transactionType === 'EQUITY_PRIMARY_ISSUANCE' ||
        tx.transactionType === 'EQUITY_SECONDARY_TRADE' ||
        tx.transactionType === 'DIVIDEND' ||
        tx.transactionType === 'MERGER_ACQUISITION'
      ) {
        investmentCashFlow = roundMoney(investmentCashFlow + signed);
      } else if (
        tx.transactionType === 'LOAN_DISBURSEMENT' ||
        tx.transactionType === 'LOAN_REPAYMENT' ||
        tx.transactionType === 'DEPOSIT' ||
        tx.transactionType === 'WITHDRAWAL'
      ) {
        financingCashFlow = roundMoney(financingCashFlow + signed);
      }
    }
  }

  return {
    entityId: playerId,
    worldMonth,
    operatingCashFlow,
    investmentCashFlow,
    financingCashFlow,
    netCashChange: roundMoney(operatingCashFlow + investmentCashFlow + financingCashFlow),
  };
}

export function estimateBusinessValuationReadOnly(
  econ: GlobalEconomyRuntimeState2,
  businessId: string,
  worldMonth: number
): BusinessValuationReadModel2 {
  const biz = econ.businessesById[businessId];
  if (!biz) {
    return {
      businessId,
      netAssetValue: 0,
      annualizedEarnings: 0,
      debtTotal: 0,
      estimatedLow: null,
      estimatedHigh: null,
      valuationStatus: 'UNKNOWN_INSUFFICIENT_DATA',
      noteTh: 'ไม่พบข้อมูลกิจการสำหรับการประเมินมูลค่า',
    };
  }
  const bs = computeBalanceSheetReadOnly(econ, businessId, 'BUSINESS', worldMonth);
  if (biz.historicalMetrics.length < 1 && bs.totalAssets <= 0) {
    return {
      businessId,
      netAssetValue: bs.netWorthOrEquity,
      annualizedEarnings: 0,
      debtTotal: bs.totalLiabilities,
      estimatedLow: null,
      estimatedHigh: null,
      valuationStatus: 'UNKNOWN_INSUFFICIENT_DATA',
      noteTh: 'ข้อมูลผลการดำเนินงานยังไม่เพียงพอต่อการประเมินมูลค่า',
    };
  }

  const recentMetrics = biz.historicalMetrics.slice(-6);
  const avgMonthlyProfit =
    recentMetrics.length > 0
      ? recentMetrics.reduce((s, m) => s + m.netProfit, 0) / recentMetrics.length
      : biz.monthlyNetProfit;
  const annualizedEarnings = roundMoney(avgMonthlyProfit * 12);

  // Conservative range based strictly on NAV + positive earnings multiple (NEVER creates cash!)
  const navBase = Math.max(0, bs.netWorthOrEquity);
  const earningsComponent = Math.max(0, annualizedEarnings);
  const estimatedLow = roundMoney(navBase * 0.85 + earningsComponent * 2.5);
  const estimatedHigh = roundMoney(navBase * 1.15 + earningsComponent * 4.5);

  return {
    businessId,
    netAssetValue: bs.netWorthOrEquity,
    annualizedEarnings,
    debtTotal: bs.totalLiabilities,
    estimatedLow,
    estimatedHigh,
    valuationStatus: 'ESTIMATED_RANGE',
    noteTh: 'เป็นการประมาณการตามมูลค่าสินทรัพย์สุทธิและกำไรจริงเท่านั้น ไม่ใช่เงินสดที่รับรู้แล้ว',
  };
}

export function buildConsolidatedGroupStatementsReadOnly(
  econ: GlobalEconomyRuntimeState2,
  playerBusinessIds: Set<string>,
  worldMonth: number
): ConsolidatedGroupStatement2[] {
  const results: ConsolidatedGroupStatement2[] = [];
  for (const grp of Object.values(econ.corporateGroupsById)) {
    const memberIds = [grp.parentBusinessId, ...grp.subsidiaryBusinessIds];
    if (!memberIds.some((id) => playerBusinessIds.has(id))) continue;

    let grossAssets = 0;
    let totalLiabilities = 0;
    let monthlyRev = 0;
    let monthlyProfit = 0;
    let intercompanyInvestments = 0;

    for (const bid of memberIds) {
      const biz = econ.businessesById[bid];
      if (!biz) continue;
      const bs = computeBalanceSheetReadOnly(econ, bid, 'BUSINESS', worldMonth);
      grossAssets = roundMoney(grossAssets + bs.totalAssets);
      totalLiabilities = roundMoney(totalLiabilities + bs.totalLiabilities);
      monthlyRev = roundMoney(monthlyRev + biz.monthlyRevenue);
      monthlyProfit = roundMoney(monthlyProfit + biz.monthlyNetProfit);
    }

    // Eliminate parent's equity carrying value in subsidiaries so assets are NEVER double-counted!
    for (const own of Object.values(econ.ownershipsById)) {
      if (memberIds.includes(own.ownerId) && memberIds.includes(own.entityId) && own.shareUnits > 0) {
        intercompanyInvestments = roundMoney(intercompanyInvestments + own.acquisitionCostTotal);
      }
    }

    const eliminations = roundMoney(grp.intercompanyEliminationTotal + intercompanyInvestments);
    const consolidatedAssets = Math.max(0, roundMoney(grossAssets - eliminations));
    results.push({
      groupId: grp.groupId,
      groupNameTh: grp.nameTh,
      entityCount: memberIds.length,
      grossAssetsBeforeElimination: grossAssets,
      intercompanyEliminations: eliminations,
      consolidatedAssets,
      consolidatedLiabilities: totalLiabilities,
      consolidatedEquity: roundMoney(consolidatedAssets - totalLiabilities),
      consolidatedMonthlyRevenue: monthlyRev,
      consolidatedMonthlyProfit: monthlyProfit,
    });
  }
  return results;
}

export function buildGlobalEconomyDashboardReadModel(state: GameState): GlobalEconomyDashboardReadModel2 {
  const e2 = state.engine2;
  const econ = e2?.globalEconomy;
  const playerId = getCanonicalPlayerId(state);
  const wm = state.worldMonth ?? state.tick;
  const wt = state.worldType ?? state.world.worldType;

  if (!e2 || !econ) {
    const emptyBs: BalanceSheetReadModel2 = {
      entityId: playerId,
      entityType: 'PERSONAL',
      worldMonth: wm,
      cash: Math.max(0, state.character.stats.money || 0),
      deposits: 0,
      receivables: 0,
      inventoryValue: 0,
      equipmentValue: 0,
      propertyValue: 0,
      investmentsValue: 0,
      totalAssets: Math.max(0, state.character.stats.money || 0),
      totalLiabilities: 0,
      netWorthOrEquity: Math.max(0, state.character.stats.money || 0),
    };
    return {
      worldMonth: wm,
      worldType: wt,
      baseCurrencySymbol: wt === 'isekai' ? 'G' : '฿',
      personalBalanceSheet: emptyBs,
      personalIncomeStatement: { entityId: playerId, worldMonth: wm, operatingRevenue: 0, costOfGoodsSold: 0, operatingExpenses: 0, interestExpense: 0, taxes: 0, otherIncomeNet: 0, netProfit: 0 },
      personalCashFlow: { entityId: playerId, worldMonth: wm, operatingCashFlow: 0, investmentCashFlow: 0, financingCashFlow: 0, netCashChange: 0 },
      household: null,
      householdBalanceSheet: null,
      financialGoals: [],
      playerDeposits: [],
      playerLoans: [],
      playerBusinesses: [],
      consolidatedGroups: [],
      playerInvestments: [],
      stockMarketInstruments: [],
      regionalMarkets: [],
      activeTradeRoutes: [],
      activeShipments: [],
      playerIpRecords: [],
      playerInsurancePolicies: [],
      macroLatest: null,
      macroHistory6m: [],
      macroHistory12m: [],
      macroHistory36m: [],
      economicCycle: {
        currentRegime: 'STABLE',
        pendingRegime: null,
        sustainCounterMonths: 0,
        requiredSustainMonths: 3,
        lastTransitionWorldMonth: wm,
        regimeReasonTh: 'เศรษฐกิจอยู่ในภาวะทรงตัว',
      },
      publicBudgets: [],
      recentLedgerTransactions: [],
      availableBusinessArchetypes: [],
      availableCommoditiesCount: 0,
    };
  }

  const baseCurrency = econ.currenciesById[econ.baseCurrencyId];
  const personalBalanceSheet = computeBalanceSheetReadOnly(econ, playerId, 'PERSONAL', wm);
  const personalIncomeStatement = buildPersonalIncomeStatementReadOnly(econ, playerId, wm);
  const personalCashFlow = buildPersonalCashFlowReadOnly(econ, playerId, wm);

  const household = econ.householdsById[`hh_${playerId}`] || null;
  const householdBalanceSheet = household
    ? computeBalanceSheetReadOnly(econ, household.householdId, 'HOUSEHOLD', wm)
    : null;

  const playerDeposits = Object.values(econ.depositAccountsById).filter((d) => d.ownerId === playerId && d.active);
  const playerLoans = Object.values(econ.loansById).filter((l) => l.borrowerId === playerId);

  const liquidNet = roundMoney(personalBalanceSheet.cash + personalBalanceSheet.deposits);
  const financialGoals = Object.values(econ.financialGoalsById)
    .filter((g) => g.ownerId === playerId)
    .map((g) => ({
      ...g,
      currentProgressAmount: Math.min(g.targetAmount, liquidNet),
      progressPct: g.targetAmount > 0 ? Math.min(100, Math.round((liquidNet / g.targetAmount) * 100)) : 100,
    }));

  // Only include businesses the player actually owns (NEVER leaks private NPC business ledgers!)
  const playerOwnerships = Object.values(econ.ownershipsById).filter((o) => o.ownerId === playerId && o.shareUnits > 0);
  const playerBusinessIds = new Set(playerOwnerships.map((o) => o.entityId));
  const playerBusinesses = playerOwnerships
    .map((own) => {
      const biz = econ.businessesById[own.entityId];
      if (!biz) return null;
      return {
        business: biz,
        ownershipPct: own.economicRightsPct,
        balanceSheet: computeBalanceSheetReadOnly(econ, biz.businessId, 'BUSINESS', wm),
        valuation: estimateBusinessValuationReadOnly(econ, biz.businessId, wm),
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const consolidatedGroups = buildConsolidatedGroupStatementsReadOnly(econ, playerBusinessIds, wm);

  const playerInvestments = Object.values(econ.investmentsById)
    .filter((pos) => pos.investorId === playerId && pos.status === 'ACTIVE')
    .map((pos) => {
      const stk = econ.stockInstrumentsById[pos.instrumentId];
      const currentEstimatedValue = roundMoney(pos.quantity * (stk?.quotedPrice || 0));
      return {
        position: pos,
        currentEstimatedValue,
        unrealizedGainLoss: roundMoney(currentEstimatedValue - pos.costBasisTotal),
        instrumentNameTh: stk?.nameTh || pos.instrumentId,
      };
    });

  // Only include player's own transactions or player business transactions (privacy isolation)
  const playerAcctId = getPersonalAccountId(playerId);
  const playerBizAcctIds = new Set(playerBusinesses.map((pb) => pb.business.financialAccountId));
  const recentLedgerTransactions = econ.ledgerTransactions
    .filter((tx) =>
      tx.accountEntries.some((e) => e.accountId === playerAcctId || playerBizAcctIds.has(e.accountId))
    )
    .slice(-25)
    .reverse();

  const availableBusinessArchetypes = GlobalEconomyContentRegistry2.businessArchetypes.filter(
    (b) =>
      isCommodityAllowedInWorld(state, e2, b.worldScope, b.requiresPostFirstGate) &&
      state.character.ageMonths >= b.minAgeMonths
  );

  const availableCommoditiesCount = GlobalEconomyContentRegistry2.commodities.filter((c) =>
    isCommodityAllowedInWorld(state, e2, c.worldScope, c.requiresPostFirstGate)
  ).length;

  return {
    worldMonth: wm,
    worldType: wt,
    baseCurrencySymbol: baseCurrency?.symbol || (wt === 'isekai' ? 'G' : '฿'),
    personalBalanceSheet,
    personalIncomeStatement,
    personalCashFlow,
    household,
    householdBalanceSheet,
    financialGoals,
    playerDeposits,
    playerLoans,
    playerBusinesses,
    consolidatedGroups,
    playerInvestments,
    stockMarketInstruments: Object.values(econ.stockInstrumentsById).filter((s) => s.tradingStatus === 'LISTED'),
    regionalMarkets: Object.values(econ.marketsById),
    activeTradeRoutes: Object.values(econ.tradeRoutesById),
    activeShipments: Object.values(econ.shipmentsById).filter((s) => s.ownerId === playerId),
    playerIpRecords: Object.values(econ.ipRecordsById).filter((ip) => ip.rightsHolderIds.includes(playerId)),
    playerInsurancePolicies: Object.values(econ.insuranceContractsById).filter((p) => p.policyholderId === playerId && p.active),
    macroLatest: econ.macroHistory.length > 0 ? econ.macroHistory[econ.macroHistory.length - 1] : null,
    macroHistory6m: econ.macroHistory.slice(-6),
    macroHistory12m: econ.macroHistory.slice(-12),
    macroHistory36m: econ.macroHistory.slice(-36),
    economicCycle: econ.economicCycle,
    publicBudgets: Object.values(econ.publicBudgetsByJurisdiction),
    recentLedgerTransactions,
    availableBusinessArchetypes,
    availableCommoditiesCount,
  };
}

// =========================================================================
// 2. DEVELOPER ECONOMIC DIAGNOSTICS & INSPECTION TOOLS (Section 49)
// =========================================================================

export const GlobalEconomyDeveloperTools2 = {
  buildDiagnosticsReport(state: GameState): GlobalEconomyDiagnosticsReport2 {
    const contentCheck = validateGlobalEconomyContent();
    const e2 = state.engine2;
    const econ = e2?.globalEconomy;
    const runtimeInvariants = e2 ? validateGlobalEconomyInvariants(state, e2) : { valid: true, errors: [] };

    const allBalanced = econ
      ? econ.ledgerTransactions.every((tx) => Math.abs(tx.debitTotal - tx.creditTotal) <= 0.01)
      : true;
    const latestMacro = econ && econ.macroHistory.length > 0 ? econ.macroHistory[econ.macroHistory.length - 1] : null;

    return {
      version: PHASE_11_7_ECONOMY_VERSION,
      worldMonth: state.worldMonth ?? state.tick,
      counts: {
        commodities: contentCheck.counts.commodities,
        commonCommodities: contentCheck.counts.commonCommodities,
        isekaiCommodities: contentCheck.counts.isekaiCommodities,
        hunterCommodities: contentCheck.counts.hunterCommodities,
        productionRecipes: contentCheck.counts.recipes,
        industries: contentCheck.counts.industries,
        businessArchetypes: contentCheck.counts.businessArchetypes,
        tradeLogisticsPatterns: contentCheck.counts.tradePatterns,
        financialInstruments: contentCheck.counts.financialInstruments,
        economicProjectTemplates: contentCheck.counts.economicProjects,
        ipPatterns: contentCheck.counts.ipPatterns,
        economicStorylets: ECONOMY_STORYLET_ARCHETYPES_240.length,
        economicStoryArcs: ECONOMY_STORY_ARCS_36.length,
      },
      contentValidation: { valid: contentCheck.valid, errors: contentCheck.errors },
      runtimeInvariants,
      ledgerSummary: {
        totalTransactionsCommitted: econ?.totalLedgerTransactionsCommitted || 0,
        recentRetained: econ?.ledgerTransactions.length || 0,
        allBalanced,
        moneySupplyM1: latestMacro?.moneySupplyM1 || 0,
      },
      activeEntities: {
        accounts: econ ? Object.keys(econ.accountsById).length : 0,
        markets: econ ? Object.keys(econ.marketsById).length : 0,
        businesses: econ ? Object.keys(econ.businessesById).length : 0,
        banks: econ ? Object.keys(econ.banksById).length : 0,
        loans: econ ? Object.keys(econ.loansById).length : 0,
        shipments: econ ? Object.keys(econ.shipmentsById).length : 0,
        investments: econ ? Object.keys(econ.investmentsById).length : 0,
      },
    };
  },

  inspectLedgerAndMoneySupply(state: GameState): {
    totalCommitted: number;
    unbalancedCount: number;
    accountBalanceSum: number;
  } {
    const econ = state.engine2?.globalEconomy;
    if (!econ) return { totalCommitted: 0, unbalancedCount: 0, accountBalanceSum: 0 };
    const unbalancedCount = econ.ledgerTransactions.filter((t) => Math.abs(t.debitTotal - t.creditTotal) > 0.01).length;
    const accountBalanceSum = roundMoney(
      Object.values(econ.accountsById).reduce((s, a) => s + a.balance + a.reservedBalance, 0)
    );
    return {
      totalCommitted: econ.totalLedgerTransactionsCommitted,
      unbalancedCount,
      accountBalanceSum,
    };
  },

  inspectCommodityStockReconciliation(state: GameState): {
    totalRecords: number;
    invalidRecords: string[];
  } {
    const econ = state.engine2?.globalEconomy;
    if (!econ) return { totalRecords: 0, invalidRecords: [] };
    const invalidRecords: string[] = [];
    const records = Object.values(econ.inventoriesByScopeAndCommodity);
    for (const r of records) {
      if (!validateStockFlowRecord(r)) {
        invalidRecords.push(`${r.inventoryScopeId}::${r.commodityId}`);
      }
    }
    return { totalRecords: records.length, invalidRecords };
  },

  inspectOwnershipGraph(state: GameState): Array<{
    businessId: string;
    nameTh: string;
    issuedShares: number;
    owners: Array<{ ownerId: string; shareUnits: number; pct: number }>;
  }> {
    const econ = state.engine2?.globalEconomy;
    if (!econ) return [];
    return Object.values(econ.businessesById).map((biz) => ({
      businessId: biz.businessId,
      nameTh: biz.nameTh,
      issuedShares: biz.issuedShares,
      owners: Object.values(econ.ownershipsById)
        .filter((o) => o.entityId === biz.businessId && o.shareUnits > 0)
        .map((o) => ({ ownerId: o.ownerId, shareUnits: o.shareUnits, pct: o.economicRightsPct })),
    }));
  },
};
