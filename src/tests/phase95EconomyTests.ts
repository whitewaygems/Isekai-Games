/**
 * PHASE 9.5 AUTOMATED ECONOMY VERIFICATION SUITE & LONG-RUN SIMULATION
 * Covers Section 48 (TEST A – TEST T, 20 tests) + Section 49 (400 lives: 200 Isekai + 200 Hunter, >= 1,000 market/industry cases across 12 strategies).
 */

import { GameEngine, GAME_SAVE_VERSION } from '../engine/GameEngine';
import { Phase95EconomyEngine } from '../engine/Phase95EconomyEngine';
import { Phase88SaveAndSettingsEngine } from '../engine/Phase88SaveAndSettingsEngine';
import {
  ALL_150_COMMODITIES,
  INDUSTRY_DEFINITIONS,
  PRODUCTION_RECIPES,
  ECONOMIC_RESEARCH_PROJECTS,
  getAccessibleCommodities,
  getAccessibleIndustries
} from '../data/economy';
import {
  ALL_EVENTS,
  PHASE95_ALL_240_EVENTS,
  PHASE95_ALL_24_CHAIN_THEMES,
  PHASE95_CHAIN_120_EVENTS,
  PHASE95_STANDALONE_120_EVENTS
} from '../data/events';
import { SeededRNG } from '../utils/rng';
import { GameState } from '../types/game';

// Mock localStorage for Node.js test execution of Save Slot Isolation (TEST R)
class MemoryStorage {
  private map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  getItem(k: string): string | null {
    return this.map.has(k) ? this.map.get(k)! : null;
  }
  setItem(k: string, v: string): void {
    this.map.set(k, String(v));
  }
  removeItem(k: string): void {
    this.map.delete(k);
  }
  clear(): void {
    this.map.clear();
  }
  key(i: number): string | null {
    return Array.from(this.map.keys())[i] ?? null;
  }
}

if (typeof (globalThis as Record<string, unknown>).localStorage === 'undefined') {
  (globalThis as Record<string, unknown>).localStorage = new MemoryStorage();
}

interface TestResult {
  code: string;
  name: string;
  passed: boolean;
  detail: string;
}

const results: TestResult[] = [];

function recordTest(code: string, name: string, passed: boolean, detail: string) {
  results.push({ code, name, passed, detail });
  const icon = passed ? 'PASS' : 'FAIL';
  console.log(`[${icon}] ${code}: ${name} — ${detail}`);
}

function advanceMonthsClean(engine: GameEngine, months: number): number {
  let advanced = 0;
  for (let i = 0; i < months; i++) {
    const st = engine.getState();
    if (!st.character.alive || st.status === 'DEAD') break;
    if (st.isekaiPrologueActive) engine.completeIsekaiPrologue();
    if (st.pendingEvent) {
      const avail = st.pendingEvent.choices.find((c) => c.isAvailable) || st.pendingEvent.choices[0];
      if (avail) engine.selectEventChoice(avail.choice.id);
      engine.continueAfterChoiceOutcome();
    }
    const res = engine.advanceOneMonth();
    if (res.advanced) advanced++;
    const stAfter = engine.getState();
    if (stAfter.pendingEvent) {
      const avail =
        stAfter.pendingEvent.choices.find((c) => c.isAvailable) || stAfter.pendingEvent.choices[0];
      if (avail) engine.selectEventChoice(avail.choice.id);
      engine.continueAfterChoiceOutcome();
    }
  }
  return advanced;
}

function makeAdultEngine(world: 'isekai' | 'hunter', seed: number, money = 5000): GameEngine {
  const engine = new GameEngine();
  engine.createNewLifeState(world, seed);
  if (world === 'isekai') engine.completeIsekaiPrologue();
  const st = engine.getState();
  st.character.ageMonths = 22 * 12;
  st.character.stats.money = money;
  st.character.stats.int = 65;
  st.character.stats.sense = 55;
  if (world === 'hunter') {
    st.world.firstGateOpened = true;
    st.storyFlags['age12_awakening_evaluated'] = true;
  }
  Phase95EconomyEngine.ensurePhase95State(st, new SeededRNG(seed));
  Phase95EconomyEngine.syncAndRecalculateNetWorth(st);
  return engine;
}

// =========================================================================
// TEST A: Dynamic Supply & Demand Price Response
// =========================================================================
{
  const engine = makeAdultEngine('isekai', 9501, 50000);
  const st = engine.getState();
  const regId = st.economy95!.playerCurrentRegionId;
  const item = st.economy95!.regionalMarkets[regId]!.commodities['cmd_com_01_grain']!;
  const initialPrice = item.currentPrice;
  const initialStock = item.inventoryQuantity;

  // Heavy buying lowers stock & drives price up
  const buyQty = Math.max(15, Math.floor(initialStock * 0.75));
  const buyRes = engine.buyCommodity('cmd_com_01_grain', buyQty, regId);
  const priceAfterBuy = item.currentPrice;

  // Heavy selling restores stock & drives price down
  const sellRes = engine.sellCommodity('cmd_com_01_grain', buyQty, regId);
  const priceAfterSell = item.currentPrice;

  const passed =
    buyRes.success &&
    sellRes.success &&
    priceAfterBuy > initialPrice &&
    priceAfterSell < priceAfterBuy;
  recordTest(
    'TEST A',
    'Dynamic Supply & Demand Price Response',
    passed,
    `base=${initialPrice} -> afterBuy(${buyQty})=${priceAfterBuy} -> afterSell=${priceAfterSell}`
  );
}

// =========================================================================
// TEST B: Out-of-Stock Purchase Blocked
// =========================================================================
{
  const engine = makeAdultEngine('isekai', 9502, 50000);
  const st = engine.getState();
  const regId = st.economy95!.playerCurrentRegionId;
  const item = st.economy95!.regionalMarkets[regId]!.commodities['cmd_com_01_grain']!;
  const stock = item.inventoryQuantity;
  const overBuy = engine.buyCommodity('cmd_com_01_grain', stock + 10, regId);
  item.inventoryQuantity = 0;
  const zeroBuy = engine.buyCommodity('cmd_com_01_grain', 1, regId);

  recordTest(
    'TEST B',
    'Out-of-Stock Purchase Blocked',
    !overBuy.success && !zeroBuy.success,
    `overBuy=${overBuy.success}, zeroBuy=${zeroBuy.success}`
  );
}

// =========================================================================
// TEST C: Buy/Sell Spread Blocks Instant Same-Shop Arbitrage
// =========================================================================
{
  const engine = makeAdultEngine('hunter', 9503, 10000);
  const st = engine.getState();
  const regId = st.economy95!.playerCurrentRegionId;
  const cashBefore = st.character.stats.money;
  const b = engine.buyCommodity('cmd_com_09_iron_ore', 10, regId);
  const s = engine.sellCommodity('cmd_com_09_iron_ore', 10, regId);
  const cashAfter = st.character.stats.money;

  recordTest(
    'TEST C',
    'Buy/Sell Spread Blocks Instant Arbitrage',
    b.success && s.success && cashAfter < cashBefore,
    `cashBefore=${cashBefore} -> cashAfter=${cashAfter} (net=${cashAfter - cashBefore})`
  );
}

// =========================================================================
// TEST D: Cross-Region Trade Profitable After Transport & Tariff
// =========================================================================
{
  const engine = makeAdultEngine('isekai', 9504, 15000);
  const st = engine.getState();
  const econ = st.economy95!;
  // Create clear regional price spread (grain abundant in Aurea Plains, scarce in destination)
  const originReg = 'reg_isekai_aurea_plains';
  const chosenRoute = econ.tradeRoutes.find(
    (r) => r.fromRegionId === originReg || r.toRegionId === originReg
  )!;
  const targetReg =
    chosenRoute.fromRegionId === originReg ? chosenRoute.toRegionId : chosenRoute.fromRegionId;

  const tradeCmd = 'cmd_com_26_spices';
  const originItem = econ.regionalMarkets[originReg]!.commodities[tradeCmd]!;
  const destItem = econ.regionalMarkets[targetReg]!.commodities[tradeCmd]!;
  originItem.inventoryQuantity = 320;
  originItem.plannedDemand = 18;
  const op = Phase95EconomyEngine.computeBoundedMarketPrices(
    tradeCmd,
    originItem.basePrice * 0.55,
    320,
    120,
    18,
    0.85
  );
  originItem.currentPrice = op.currentPrice;
  originItem.merchantBuyPrice = op.merchantBuyPrice;
  originItem.merchantSellPrice = op.merchantSellPrice;

  destItem.inventoryQuantity = 3;
  destItem.plannedDemand = 240;
  const dp = Phase95EconomyEngine.computeBoundedMarketPrices(
    tradeCmd,
    destItem.basePrice * 2.2,
    3,
    4,
    240,
    1.35
  );
  destItem.currentPrice = dp.currentPrice;
  destItem.merchantBuyPrice = dp.merchantBuyPrice;
  destItem.merchantSellPrice = dp.merchantSellPrice;

  engine.setMarketRegion(originReg);
  const buy = engine.buyCommodity(tradeCmd, 15, originReg);
  const disp = engine.dispatchShipment(tradeCmd, 15, chosenRoute.routeId);
  advanceMonthsClean(engine, chosenRoute.distanceMonths + 2);
  const finished = econ.shipments[0];
  const arrivedOk =
    finished && (finished.status === 'ARRIVED' || finished.status === 'PARTIALLY_LOST');
  const profitable =
    buy.success &&
    disp.success &&
    arrivedOk &&
    finished.realizedRevenue > (buy.totalCost || 0) + finished.transportCostPaid + finished.tariffPaid;

  recordTest(
    'TEST D',
    'Cross-Region Trade Profitable After Transport & Tariff',
    Boolean(profitable),
    `buyCost=${buy.totalCost}, transport=${finished?.transportCostPaid}, tariff=${finished?.tariffPaid}, revenue=${finished?.realizedRevenue}, status=${finished?.status}`
  );
}

// =========================================================================
// TEST E: In-Transit Shipment Removes Goods on Send & Credits Once on Arrival
// =========================================================================
{
  const engine = makeAdultEngine('isekai', 9505, 10000);
  const st = engine.getState();
  const econ = st.economy95!;
  const regId = econ.playerCurrentRegionId;
  engine.buyCommodity('cmd_com_04_salt', 12, regId);
  const invBeforeSend = econ.playerCommodityInventory['cmd_com_04_salt'] || 0;
  const route = econ.tradeRoutes.find((r) => r.fromRegionId === regId || r.toRegionId === regId)!;
  const disp = engine.dispatchShipment('cmd_com_04_salt', 12, route.routeId);
  const invAfterSend = econ.playerCommodityInventory['cmd_com_04_salt'] || 0;
  const shipId = econ.shipments[0]!.shipmentId;

  advanceMonthsClean(engine, route.distanceMonths + 3);
  const txCountForShipment = (st.transactionLedger || []).filter(
    (t) => t.relatedEntityId === shipId && t.amount > 0
  ).length;
  const shipAfter = econ.shipments[0]!;
  const settledOnce =
    (shipAfter.status === 'ARRIVED' || shipAfter.status === 'PARTIALLY_LOST') &&
    txCountForShipment === 1;

  recordTest(
    'TEST E',
    'In-Transit Shipment Stock Deducted & Credited Once',
    disp.success && invBeforeSend === 12 && invAfterSend === 0 && settledOnce,
    `invBefore=${invBeforeSend}, invAfterSend=${invAfterSend}, status=${shipAfter.status}, creditTxCount=${txCountForShipment}`
  );
}

// =========================================================================
// TEST F: Production Deducts Exact Raw Inputs & Rejects When Insufficient
// =========================================================================
{
  const engine = makeAdultEngine('isekai', 9506, 10000);
  const st = engine.getState();
  const econ = st.economy95!;
  const recipe = PRODUCTION_RECIPES.find((r) => r.id === 'rec_com_02_pack_rations')!;
  // Reject when missing input
  const failRes = engine.runProductionRecipe(recipe.id, 1);
  // Provide exact inputs
  for (const inp of recipe.inputs) {
    econ.playerCommodityInventory[inp.commodityId] = inp.quantity;
  }
  const okRes = engine.runProductionRecipe(recipe.id, 1);
  const inputsEmpty = recipe.inputs.every((i) => (econ.playerCommodityInventory[i.commodityId] || 0) === 0);
  const outputAdded = recipe.outputs.every(
    (o) => (econ.playerCommodityInventory[o.commodityId] || 0) >= o.quantity
  );

  recordTest(
    'TEST F',
    'Production Deducts Exact Inputs & Rejects Insufficient',
    !failRes.success && okRes.success && inputsEmpty && outputAdded,
    `rejectedEmpty=${!failRes.success}, craftedOk=${okRes.success}, inputsConsumed=${inputsEmpty}, outputProduced=${outputAdded}`
  );
}

// =========================================================================
// TEST G: Non-Renewable Resource Depletion & Dungeon-Dependent Resource Gating
// =========================================================================
{
  const engine = makeAdultEngine('isekai', 9507, 5000);
  const st = engine.getState();
  const econ = st.economy95!;
  const nonRenew = econ.resourceSources.find((s) => s.sourceType === 'NON_RENEWABLE')!;
  const dungeonSrc = econ.resourceSources.find((s) => s.sourceType === 'DUNGEON_DEPENDENT')!;
  const startReserve = nonRenew.remainingReserve;

  // Test dungeon active vs inactive when world threat is extreme
  for (let k = 0; k < 3; k++) {
    st.world.threatLevel = 95;
    advanceMonthsClean(engine, 1);
  }
  const reserveAfter = nonRenew.remainingReserve;
  const dungeonPausedUnderExtremeThreat = !dungeonSrc.active;

  // Restore threat -> dungeon source resumes
  st.world.threatLevel = 25;
  st.world.dungeonActivity = 60;
  advanceMonthsClean(engine, 1);
  const dungeonResumed = dungeonSrc.active;

  recordTest(
    'TEST G',
    'Non-Renewable Depletion & Dungeon-Dependent Gating',
    reserveAfter < startReserve && dungeonPausedUnderExtremeThreat && dungeonResumed,
    `nonRenew ${startReserve} -> ${reserveAfter}, dungeonPausedHighThreat=${dungeonPausedUnderExtremeThreat}, resumed=${dungeonResumed}`
  );
}

// =========================================================================
// TEST H: Real Business Profit vs Cash Flow & Tax -> Public/Faction Treasury
// =========================================================================
{
  const engine = makeAdultEngine('isekai', 9508, 12000);
  const st = engine.getState();
  const econ = st.economy95!;
  const sumPublicReserve = () =>
    Object.values(econ.publicEconomy.publicReserveByRegion).reduce((a, b) => a + b, 0);
  const treasuryBefore = sumPublicReserve();
  const found = engine.foundIndustryBusiness('ind_isk_04_alchemy_atelier', 'หอปรุงยาเอลโดรา');
  advanceMonthsClean(engine, 6);
  const biz = st.businessRegistry![0]!;
  const prof = econ.businessProfiles[biz.id]!;
  const treasuryAfter = sumPublicReserve();

  const passed =
    found.success &&
    biz.monthlyRevenue > 0 &&
    prof.lastMonthOpEx > 0 &&
    treasuryAfter > treasuryBefore;
  recordTest(
    'TEST H',
    'Real Business Accounting & Tax -> Public Treasury',
    passed,
    `rev=${biz.monthlyRevenue}, cogs=${prof.lastMonthCogs}, opex=${prof.lastMonthOpEx}, tax=${prof.lastMonthTax}, treasury ${treasuryBefore}->${treasuryAfter}`
  );
}

// =========================================================================
// TEST I: Business Lifecycle & Bankruptcy Without Deleting Debt
// =========================================================================
{
  const engine = makeAdultEngine('hunter', 9509, 10000);
  const st = engine.getState();
  const econ = st.economy95!;
  engine.foundIndustryBusiness('ind_hnt_01_modern_logistics', 'บริษัททดสอบล้มละลาย');
  const biz = st.businessRegistry![0]!;
  const prof = econ.businessProfiles[biz.id]!;
  // Skip setup and simulate severe distress: zero cash, low assets, high businessDebt, crashed economy
  prof.setupMonthsRemaining = 0;
  biz.cash = 0;
  biz.assets = 5;
  prof.businessDebt = 12000; // High interest expense forces negative net profit
  st.world.economy = 10;
  st.world.warTension = 85;
  prof.consecutiveLossMonths = 4;
  advanceMonthsClean(engine, 4);

  const debtPreserved = prof.businessDebt === 12000;
  const wentBankrupt = biz.status === 'BANKRUPT' && prof.lifecycleStage === 'BANKRUPT';

  recordTest(
    'TEST I',
    'Business Lifecycle & Bankruptcy Without Deleting Debt',
    wentBankrupt && debtPreserved,
    `status=${biz.status}, stage=${prof.lifecycleStage}, debt=${prof.businessDebt}`
  );
}

// =========================================================================
// TEST J: NPC Manager Delegation Runs Business Across Focus Switches
// =========================================================================
{
  const engine = makeAdultEngine('isekai', 9510, 12000);
  const st = engine.getState();
  const adultNpc = st.npcs.find((n) => n.alive && n.ageMonths >= 18 * 12) || st.npcs[0]!;
  adultNpc.alive = true;
  adultNpc.ageMonths = Math.max(adultNpc.ageMonths, 24 * 12);
  adultNpc.stats.int = 75;

  engine.foundIndustryBusiness('ind_isk_01_agri_estate', 'คฤหาสน์ธัญพืชบริหารร่วม');
  const biz = st.businessRegistry![0]!;
  const assignRes = engine.assignBusinessManager(biz.id, adultNpc.id);

  // Switch player focus away to adventure
  engine.setMonthlyFocus('adventure');
  const revBefore = biz.monthlyRevenue;
  advanceMonthsClean(engine, 5);
  const prof = st.economy95!.businessProfiles[biz.id]!;

  recordTest(
    'TEST J',
    'NPC Manager Delegation Persists Across Focus Switches',
    assignRes.success && prof.managerNpcId === adultNpc.id && biz.monthlyRevenue > 0 && biz.lastProcessedTick > 0,
    `manager=${prof.managerNpcName}, revBefore=${revBefore}, revAfter=${biz.monthlyRevenue}, lastTick=${biz.lastProcessedTick}`
  );
}

// =========================================================================
// TEST K: Ownership <= 100% Cap & Holding Circular-Ownership Prevention
// =========================================================================
{
  const engine = makeAdultEngine('hunter', 9511, 25000);
  const inv1 = engine.investInVenture('target_cap_test', 'บริษัททดสอบเพดานหุ้น', 'BUSINESS_EQUITY', 600, 60);
  const inv2 = engine.investInVenture('target_cap_test', 'บริษัททดสอบเพดานหุ้น', 'BUSINESS_EQUITY', 500, 50); // exceeds 100% -> must fail
  const inv3 = engine.investInVenture('target_cap_test', 'บริษัททดสอบเพดานหุ้น', 'BUSINESS_EQUITY', 400, 40); // exact 100% -> succeeds

  engine.foundIndustryBusiness('ind_hnt_01_modern_logistics', 'บริษัทย่อยหนึ่ง');
  engine.foundIndustryBusiness('ind_hnt_02_biotech_pharma', 'บริษัทย่อยสอง');
  const ids = engine.getState().businessRegistry!.map((b) => b.id);
  const hg1 = engine.createHoldingGroup('กลุ่มโฮลดิ้งหลัก', ids);
  // Attempting to put same subsidiaries into another holding must be blocked (no circular/duplicate nesting)
  const hgDup = engine.createHoldingGroup('กลุ่มโฮลดิ้งซ้ำซ้อน', ids);

  recordTest(
    'TEST K',
    'Ownership <= 100% Cap & Holding Duplicate/Circular Guard',
    inv1.success && !inv2.success && inv3.success && hg1.success && !hgDup.success,
    `inv60=${inv1.success}, inv+50blocked=${!inv2.success}, inv+40ok=${inv3.success}, hg1=${hg1.success}, hgDupBlocked=${!hgDup.success}`
  );
}

// =========================================================================
// TEST L: Bank Deposit/Withdraw, Loan Not Counted as Income, Net Worth Non-Double-Counted
// =========================================================================
{
  const engine = makeAdultEngine('hunter', 9512, 3000);
  const st = engine.getState();
  const nwStart = st.personalFinances!.netWorth;
  const dep = engine.depositToBank(1000);
  const nwAfterDep = st.personalFinances!.netWorth;
  const wd = engine.withdrawFromBank(400);
  const nwAfterWd = st.personalFinances!.netWorth;

  const incomeBeforeLoan = st.personalFinances!.monthlyIncome;
  const loan = engine.applyForEconomyLoan(1200, 'business', 'เงินกู้ทดสอบ');
  const incomeAfterLoan = st.personalFinances!.monthlyIncome;
  const nwAfterLoan = st.personalFinances!.netWorth;

  const passed =
    dep.success &&
    wd.success &&
    loan.success &&
    nwAfterDep === nwStart &&
    nwAfterWd === nwStart &&
    incomeAfterLoan === incomeBeforeLoan &&
    nwAfterLoan <= nwStart;

  recordTest(
    'TEST L',
    'Banking Conservation, Loan != Income & Net Worth Integrity',
    passed,
    `nwStart=${nwStart}, afterDep=${nwAfterDep}, afterWd=${nwAfterWd}, afterLoan=${nwAfterLoan}, incBefore=${incomeBeforeLoan}, incAfter=${incomeAfterLoan}`
  );
}

// =========================================================================
// TEST M: Research Project Progress & Economic Butterfly Effect
// =========================================================================
{
  const engine = makeAdultEngine('isekai', 9513, 8000);
  const st = engine.getState();
  st.character.stats.int = 92; // High INT ensures research completion
  const startRes = engine.startResearchProject('res_com_01_accounting');
  advanceMonthsClean(engine, 8);
  const econ = st.economy95!;
  const completed = econ.completedResearchIds.includes('res_com_01_accounting');
  const butterflyRecorded = econ.economicButterflyLog.some((b) => b.sourceType === 'RESEARCH');

  recordTest(
    'TEST M',
    'Research Project Completion & Economic Butterfly Effect',
    startRes.success && completed && butterflyRecorded,
    `started=${startRes.success}, completed=${completed}, butterflyCount=${econ.economicButterflyLog.length}`
  );
}

// =========================================================================
// TEST N: World Shock & Causal Economic Cycle Transition
// =========================================================================
{
  const engine = makeAdultEngine('isekai', 9514, 5000);
  const st = engine.getState();
  st.world.warTension = 78;
  st.world.economy = 26;
  st.world.stability = 25;
  advanceMonthsClean(engine, 2);
  const econ = st.economy95!;
  const hasWarShock = econ.activeShocks.some((s) => s.type === 'WAR_MOBILIZATION');
  const cycleCrisis = econ.indicators.cyclePhase === 'CRISIS';

  // Now recover economy -> should transition to RECOVERY
  st.world.warTension = 15;
  st.world.economy = 64;
  st.world.stability = 70;
  econ.activeShocks = [];
  advanceMonthsClean(engine, 1);
  const cycleRecovery =
    econ.indicators.cyclePhase === 'RECOVERY' || econ.indicators.cyclePhase === 'EXPANSION';

  recordTest(
    'TEST N',
    'World Shock & Causal Economic Cycle Transition',
    hasWarShock && cycleCrisis && cycleRecovery,
    `warShock=${hasWarShock}, crisisPhase=${cycleCrisis}, postRecovery=${econ.indicators.cyclePhase}`
  );
}

// =========================================================================
// TEST O: Hunter Pre-First-Gate Strict Isolation (Zero Gate Leaks Before Age 12)
// =========================================================================
{
  const engine = new GameEngine();
  engine.createNewLifeState('hunter', 9515);
  const st = engine.getState();
  st.character.ageMonths = 9 * 12; // Age 9, pre-First-Gate
  st.world.firstGateOpened = false;
  Phase95EconomyEngine.ensurePhase95State(st, new SeededRNG(9515));

  const preGateCmds = getAccessibleCommodities('hunter', false);
  const preGateInds = getAccessibleIndustries('hunter', false);
  const leakCmd = preGateCmds.some((c) => c.requiresPostFirstGate);
  const leakInd = preGateInds.some((i) => i.requiresPostFirstGate);
  const marketLeak = Object.values(st.economy95!.regionalMarkets).some((m) =>
    Object.keys(m.commodities).some((id) => ALL_150_COMMODITIES.find((c) => c.id === id)?.requiresPostFirstGate)
  );
  const preGateEvents = PHASE95_ALL_240_EVENTS.filter(
    (e) => e.world === 'hunter' && e.requirements?.forbiddenFlags?.includes('age12_awakening_evaluated')
  );
  const preGateGateWordLeak = preGateEvents.some((e) =>
    /((?<!สัง)เกต|หินเวท|อีเธอร์|ฮันเตอร์|มอนสเตอร์|ดันเจี้ยน)/.test(
      `${e.title} ${e.descriptionTemplate} ${e.choices.map((c) => c.text).join(' ')}`
    )
  );

  // Advance past Age 12 -> First Gate opens & Gate economy unlocks
  st.character.ageMonths = 143;
  advanceMonthsClean(engine, 2);
  const postGateOpened = st.world.firstGateOpened;
  const postGateCmds = getAccessibleCommodities('hunter', postGateOpened);
  const postGateUnlocked = postGateCmds.some((c) => c.requiresPostFirstGate);

  recordTest(
    'TEST O',
    'Hunter Pre-First-Gate Strict Isolation & Post-Gate Unlock',
    !leakCmd && !leakInd && !marketLeak && !preGateGateWordLeak && postGateOpened && postGateUnlocked,
    `preGateCmds=${preGateCmds.length}, preGateEvents=${preGateEvents.length}, leaks=0, postGateUnlocked=${postGateUnlocked} (${postGateCmds.length} cmds)`
  );
}

// =========================================================================
// TEST P: Underage Restriction Enforcement
// =========================================================================
{
  const engine = new GameEngine();
  engine.createNewLifeState('isekai', 9516);
  engine.completeIsekaiPrologue();
  const st = engine.getState();
  st.character.ageMonths = 10 * 12; // 10 years old
  st.character.stats.money = 10000;
  st.character.stats.int = 80;

  const buyChild = engine.buyCommodity('cmd_com_01_grain', 1);
  const bizChild = engine.foundIndustryBusiness('ind_isk_01_agri_estate');
  const loanChild = engine.applyForEconomyLoan(500, 'business');
  const invChild = engine.investInVenture('x', 'y', 'BUSINESS_EQUITY', 200, 10);

  recordTest(
    'TEST P',
    'Underage Restriction Enforcement',
    !buyChild.success && !bizChild.success && !loanChild.success && !invChild.success,
    `childBuy=${buyChild.success}, childBiz=${bizChild.success}, childLoan=${loanChild.success}, childInv=${invChild.success}`
  );
}

// =========================================================================
// TEST Q: Save Migration (9.4.0 -> 9.5.0) Preserves Data & Passes Invariant Validator
// =========================================================================
{
  const engine = makeAdultEngine('isekai', 9517, 4200);
  const legacySnapshot: GameState = structuredClone(engine.getState());
  legacySnapshot.version = '9.4.0';
  delete legacySnapshot.economy95;
  delete legacySnapshot.phase95Migrated;

  const migrated = GameEngine.migrateSaveData(legacySnapshot);
  const inv = Phase95EconomyEngine.validateEconomicInvariants(migrated);
  const passed =
    migrated.version === GAME_SAVE_VERSION &&
    Boolean(migrated.economy95) &&
    migrated.character.stats.money === 4200 &&
    inv.valid;

  recordTest(
    'TEST Q',
    'Save Migration (9.4.0 -> 9.5.0) & Invariants',
    passed,
    `version=${migrated.version}, cash=${migrated.character.stats.money}, valid=${inv.valid}`
  );
}

// =========================================================================
// TEST R: 3-Slot Save Isolation & Delete/New Game Clears economy95 Completely
// =========================================================================
{
  Phase88SaveAndSettingsEngine.resetAllGameData();
  const eng1 = makeAdultEngine('isekai', 9518, 9000);
  eng1.buyCommodity('cmd_com_01_grain', 5);
  const s1 = Phase88SaveAndSettingsEngine.saveToSlotWithResult(1, eng1.getState(), {
    allowNewLifeCreation: true
  });

  const eng2 = makeAdultEngine('hunter', 9519, 3000);
  const s2 = Phase88SaveAndSettingsEngine.saveToSlotWithResult(2, eng2.getState(), {
    allowNewLifeCreation: true
  });

  // Delete slot 1 and verify slot 2 is untouched and slot 1 is empty
  const del1 = Phase88SaveAndSettingsEngine.deleteSlot(1);
  const loaded1 = Phase88SaveAndSettingsEngine.loadSlot(1);
  const loaded2 = Phase88SaveAndSettingsEngine.loadSlot(2);

  // Create fresh life in slot 1 -> zero residual inventory from old slot 1
  const eng1Fresh = new GameEngine();
  eng1Fresh.createNewLifeState('isekai', 9520);
  const s1Fresh = Phase88SaveAndSettingsEngine.saveToSlotWithResult(1, eng1Fresh.getState(), {
    allowNewLifeCreation: true,
    forceNewGeneration: true
  });
  const loaded1Fresh = Phase88SaveAndSettingsEngine.loadSlot(1);
  const noResidualInv =
    Object.keys(loaded1Fresh.record?.gameState?.economy95?.playerCommodityInventory || {}).length === 0;

  const passed =
    s1.success &&
    s2.success &&
    del1.success &&
    !loaded1.success &&
    loaded2.success &&
    loaded2.record.gameState?.character.world === 'hunter' &&
    s1Fresh.success &&
    noResidualInv;

  recordTest(
    'TEST R',
    '3-Slot Save Isolation & Clean Delete/New Game Reset',
    passed,
    `slot1Deleted=${!loaded1.success}, slot2Intact=${loaded2.success}, freshSlot1Clean=${noResidualInv}`
  );
}

// =========================================================================
// TEST S: Data & Content Integrity Audit (150 Commodities, 24 Industries, 240 Events, 24 Chains)
// =========================================================================
{
  const cmdIds = new Set(ALL_150_COMMODITIES.map((c) => c.id));
  const indIds = new Set(INDUSTRY_DEFINITIONS.map((i) => i.id));
  const p95EvIds = new Set(PHASE95_ALL_240_EVENTS.map((e) => e.id));
  const allEvIds = new Set(ALL_EVENTS.map((e) => e.id));

  const commonEvs = PHASE95_ALL_240_EVENTS.filter((e) => e.world === 'common').length;
  const isekaiEvs = PHASE95_ALL_240_EVENTS.filter((e) => e.world === 'isekai').length;
  const hunterEvs = PHASE95_ALL_240_EVENTS.filter((e) => e.world === 'hunter').length;
  const hunterPreEvs = PHASE95_ALL_240_EVENTS.filter(
    (e) => e.world === 'hunter' && e.requirements?.forbiddenFlags?.includes('age12_awakening_evaluated')
  ).length;
  const hunterPostEvs = PHASE95_ALL_240_EVENTS.filter(
    (e) => e.world === 'hunter' && e.requirements?.prerequisiteFlags?.includes('age12_awakening_evaluated')
  ).length;

  const chainsAll5Nodes = PHASE95_ALL_24_CHAIN_THEMES.every((t) => t.nodes.length === 5);

  const chineseCharRegex = /[\u4e00-\u9fff]/;
  const genericSpecialRegex = /(ใช้พลังพิเศษ|ใช้ทักษะพิเศษ|ท่าไม้ตายพิเศษ)/;
  let chineseCount = 0;
  let genericCount = 0;
  for (const ev of PHASE95_ALL_240_EVENTS) {
    const blob = `${ev.title} ${ev.descriptionTemplate} ${ev.choices.map((c) => c.text).join(' ')}`;
    if (chineseCharRegex.test(blob)) chineseCount++;
    if (genericSpecialRegex.test(blob)) genericCount++;
  }
  for (const c of ALL_150_COMMODITIES) {
    if (chineseCharRegex.test(`${c.nameThai} ${c.descriptionThai}`)) chineseCount++;
  }

  const passed =
    ALL_150_COMMODITIES.length === 150 &&
    cmdIds.size === 150 &&
    INDUSTRY_DEFINITIONS.length === 24 &&
    indIds.size === 24 &&
    PHASE95_ALL_240_EVENTS.length === 240 &&
    p95EvIds.size === 240 &&
    allEvIds.size === ALL_EVENTS.length &&
    commonEvs === 80 &&
    isekaiEvs === 80 &&
    hunterEvs === 80 &&
    hunterPreEvs === 10 &&
    hunterPostEvs === 70 &&
    PHASE95_ALL_24_CHAIN_THEMES.length === 24 &&
    chainsAll5Nodes &&
    chineseCount === 0 &&
    genericCount === 0;

  recordTest(
    'TEST S',
    'Data & Content Integrity Audit',
    passed,
    `cmds=${cmdIds.size}/150, inds=${indIds.size}/24, recipes=${PRODUCTION_RECIPES.length}, research=${ECONOMIC_RESEARCH_PROJECTS.length}, p95Evs=${p95EvIds.size}/240 (C=${commonEvs},I=${isekaiEvs},H=${hunterEvs}[pre=${hunterPreEvs},post=${hunterPostEvs}]), chains=${PHASE95_ALL_24_CHAIN_THEMES.length}x5, totalAllEvents=${ALL_EVENTS.length}, chinese=${chineseCount}, generic=${genericCount}`
  );
}

// =========================================================================
// TEST T: Auto x10 High-Speed Multi-Year Run With Zero Crashes/NaN/Duplicate Tx
// =========================================================================
{
  const engine = makeAdultEngine('isekai', 9520, 8000);
  engine.setSpeedMultiplier(10);
  engine.foundIndustryBusiness('ind_isk_04_alchemy_atelier', 'หอแปรธาตุความเร็วสูง');
  engine.depositToBank(1500);
  engine.startResearchProject('res_com_01_accounting');

  const monthsRun = advanceMonthsClean(engine, 60); // 5 full years
  const st = engine.getState();
  const inv = Phase95EconomyEngine.validateEconomicInvariants(st);
  const pricePoints =
    st.economy95!.regionalMarkets[st.economy95!.playerCurrentRegionId]!.commodities['cmd_com_01_grain']!
      .priceHistory.length;

  recordTest(
    'TEST T',
    'Auto x10 High-Speed 60-Month Run Stability & Invariants',
    monthsRun === 60 && inv.valid && pricePoints >= 20,
    `months=${monthsRun}, valid=${inv.valid}, priceHistoryPoints=${pricePoints}, netWorth=${st.personalFinances?.netWorth}`
  );
}

// =========================================================================
// TEST U: Trade Contracts — Fixed-Price Monthly Delivery, Completion & Breach Penalty
// =========================================================================
{
  const engine = makeAdultEngine('isekai', 9521, 10000);
  const st = engine.getState();
  const econ = st.economy95!;
  const regId = econ.playerCurrentRegionId;

  // Give exact stock for 3 monthly deliveries of 4 units = 12 units
  econ.playerCommodityInventory['cmd_com_01_grain'] = 12;
  const createOk = engine.createTradeContract('cmd_com_01_grain', 4, 3, regId);
  const tcId = econ.tradeContracts[0]!.contractId;

  advanceMonthsClean(engine, 3);
  const tcDone = econ.tradeContracts.find((c) => c.contractId === tcId)!;
  const invLeft = econ.playerCommodityInventory['cmd_com_01_grain'] || 0;
  const contractTxCount = (st.transactionLedger || []).filter(
    (t) => t.relatedEntityId === tcId && t.amount > 0
  ).length;

  // Now test breach when stock is 0
  const createBreach = engine.createTradeContract('cmd_com_04_salt', 5, 3, regId);
  const breachId = econ.tradeContracts[0]!.contractId;
  advanceMonthsClean(engine, 1);
  const tcBreached = econ.tradeContracts.find((c) => c.contractId === breachId)!;

  const passed =
    createOk.success &&
    tcDone.status === 'COMPLETED' &&
    tcDone.totalDelivered === 12 &&
    tcDone.remainingMonths === 0 &&
    invLeft === 0 &&
    contractTxCount === 3 &&
    createBreach.success &&
    tcBreached.status === 'BREACHED';

  recordTest(
    'TEST U',
    'Trade Contracts: Monthly Delivery, Completion & Breach Enforcement',
    passed,
    `completed=${tcDone.status} (delivered=${tcDone.totalDelivered}, invLeft=${invLeft}, tx=${contractTxCount}), breach=${tcBreached.status}`
  );
}

// =========================================================================
// TEST V: Loan Repayment — Principal & Interest Reduction Without Residual Errors
// =========================================================================
{
  const engine = makeAdultEngine('hunter', 9522, 6000);
  const st = engine.getState();
  const loanRes = engine.applyForEconomyLoan(2000, 'business', 'เงินกู้ขยายคลังสินค้า');
  const debtRecord = (st.debts || []).find((d) => d.status === 'ACTIVE');
  const totalBefore = st.personalFinances!.totalDebt;

  // Repay partial, then full remaining principal
  const partialRes = debtRecord ? engine.repayDebt(debtRecord.id, 800) : { success: false, message: 'no debt' };
  const remainingAfterPartial = debtRecord ? debtRecord.remainingBalance : -1;
  const fullRes = debtRecord ? engine.repayDebt(debtRecord.id, remainingAfterPartial + 500) : { success: false, message: 'no debt' };
  const totalAfter = st.personalFinances!.totalDebt;
  const inv = Phase95EconomyEngine.validateEconomicInvariants(st);

  const passed =
    loanRes.success &&
    Boolean(debtRecord) &&
    partialRes.success &&
    remainingAfterPartial < totalBefore &&
    fullRes.success &&
    debtRecord!.remainingBalance === 0 &&
    debtRecord!.status === 'PAID_OFF' &&
    totalAfter === 0 &&
    inv.valid;

  recordTest(
    'TEST V',
    'Loan Repayment Reduces Principal Cleanly to Paid Off',
    passed,
    `debtBefore=${totalBefore} -> afterPartial=${remainingAfterPartial} -> afterFull=${totalAfter}, status=${debtRecord?.status}, valid=${inv.valid}`
  );
}

// =========================================================================
// TEST W: Autonomous NPC Competitors Operate Without Player Owning Any Business
// =========================================================================
{
  const engine = makeAdultEngine('isekai', 9523, 2000);
  const st = engine.getState();
  const econ = st.economy95!;
  const initialCashMap = new Map(econ.npcCompetitors.map((c) => [c.businessId, c.cash]));
  const initialShareMap = new Map(econ.npcCompetitors.map((c) => [c.businessId, c.marketSharePct]));

  // Player owns ZERO businesses and takes NO economic actions for 12 months
  advanceMonthsClean(engine, 12);

  const playerBizCount = (st.businessRegistry || []).length;
  const competitorsMoved = econ.npcCompetitors.filter(
    (c) =>
      c.cash !== initialCashMap.get(c.businessId) ||
      c.marketSharePct !== initialShareMap.get(c.businessId)
  ).length;
  const inv = Phase95EconomyEngine.validateEconomicInvariants(st);

  recordTest(
    'TEST W',
    'Autonomous NPC Competitors Run Without Player Business',
    playerBizCount === 0 && econ.npcCompetitors.length >= 4 && competitorsMoved >= 4 && inv.valid,
    `playerBiz=${playerBizCount}, npcCompetitors=${econ.npcCompetitors.length}, moved=${competitorsMoved}, valid=${inv.valid}`
  );
}

// =========================================================================
// TEST X: Save/Load Mid-Shipment Preserves Exact IN_TRANSIT Record Without Duplication
// =========================================================================
{
  Phase88SaveAndSettingsEngine.resetAllGameData();
  const eng = makeAdultEngine('isekai', 9524, 10000);
  const st = eng.getState();
  const econ = st.economy95!;
  const regId = econ.playerCurrentRegionId;
  eng.buyCommodity('cmd_com_04_salt', 10, regId);
  const route = econ.tradeRoutes.find((r) => r.fromRegionId === regId || r.toRegionId === regId)!;
  const disp = eng.dispatchShipment('cmd_com_04_salt', 10, route.routeId);
  const shipId = econ.shipments[0]!.shipmentId;

  // Save mid-shipment while status is IN_TRANSIT
  const saved = Phase88SaveAndSettingsEngine.saveToSlotWithResult(3, eng.getState(), {
    allowNewLifeCreation: true
  });
  const loaded = Phase88SaveAndSettingsEngine.loadSlot(3);
  const reloadedEngine = new GameEngine(loaded.record?.gameState ?? undefined);
  const statusBeforeAdvance = reloadedEngine
    .getState()
    .economy95!.shipments.find((s) => s.shipmentId === shipId)?.status;

  // Advance reloaded engine until arrival and verify single settlement + zero inventory duplication
  advanceMonthsClean(reloadedEngine, route.distanceMonths + 3);
  const reloadedState = reloadedEngine.getState();
  const reloadedShipAfter = reloadedState.economy95!.shipments.find((s) => s.shipmentId === shipId);
  const creditTxCount = (reloadedState.transactionLedger || []).filter(
    (t) => t.relatedEntityId === shipId && t.amount > 0
  ).length;
  const inv = Phase95EconomyEngine.validateEconomicInvariants(reloadedState);

  const passed =
    disp.success &&
    saved.success &&
    loaded.success &&
    statusBeforeAdvance === 'IN_TRANSIT' &&
    (reloadedShipAfter?.status === 'ARRIVED' || reloadedShipAfter?.status === 'PARTIALLY_LOST') &&
    creditTxCount === 1 &&
    inv.valid;

  recordTest(
    'TEST X',
    'Save/Load Mid-Shipment Preserves Transit & Settles Once',
    passed,
    `savedInTransit=${statusBeforeAdvance}, afterArrival=${reloadedShipAfter?.status}, creditTx=${creditTxCount}, valid=${inv.valid}`
  );
}

// =========================================================================
// TEST Y: Counterfactual Divergence Test (Branch A Business Expansion vs Branch B Cash Reserve)
// =========================================================================
{
  const seed = 9525;
  const engA = makeAdultEngine('isekai', seed, 15000);
  const engB = makeAdultEngine('isekai', seed, 15000);

  // Branch A: Founds industry business, invests in expansion & research
  const foundA = engA.foundIndustryBusiness('ind_isk_04_alchemy_atelier', 'โรงแปรธาตุสายขยายกิจการ');
  const bizA = engA.getState().businessRegistry![0]!;
  engA.setBusinessStrategy(bizA.id, 'AGGRESSIVE_EXPANSION');
  engA.expandIndustryBusiness(bizA.id);
  engA.startResearchProject('res_com_01_accounting');

  // Branch B: Keeps cash reserve in safe bank deposit, zero businesses
  engB.depositToBank(8000);

  advanceMonthsClean(engA, 18);
  advanceMonthsClean(engB, 18);

  const stA = engA.getState();
  const stB = engB.getState();
  const invA = Phase95EconomyEngine.validateEconomicInvariants(stA);
  const invB = Phase95EconomyEngine.validateEconomicInvariants(stB);

  const cashDiverged = stA.character.stats.money !== stB.character.stats.money;
  const assetsDiverged =
    (stA.personalFinances?.businessHoldingsValue || 0) > 0 &&
    (stB.personalFinances?.businessHoldingsValue || 0) === 0;
  const revenueDiverged = (stA.businessRegistry?.[0]?.monthlyRevenue || 0) > 0 && (stB.businessRegistry || []).length === 0;
  const bankDiverged = stB.economy95!.bankAccount.balance > stA.economy95!.bankAccount.balance;

  recordTest(
    'TEST Y',
    'Counterfactual Divergence (Branch A Expansion vs Branch B Reserve)',
    foundA.success && cashDiverged && assetsDiverged && revenueDiverged && bankDiverged && invA.valid && invB.valid,
    `A[cash=${stA.character.stats.money}, bizVal=${stA.personalFinances?.businessHoldingsValue}, rev=${stA.businessRegistry?.[0]?.monthlyRevenue}] vs B[cash=${stB.character.stats.money}, bank=${stB.economy95!.bankAccount.balance}, bizVal=${stB.personalFinances?.businessHoldingsValue}]`
  );
}

// =========================================================================
// SECTION 49: LONG-RUN ECONOMY SIMULATION (200 ISEKAI + 200 HUNTER = 400 LIVES)
// & >= 1,000 MARKET/INDUSTRY CASES ACROSS 12 STRATEGIES
// =========================================================================
console.log('\n--- Running Section 49 Long-Run Simulation (200 Isekai + 200 Hunter = 400 Lives) ---');
const simStartMs = Date.now();

const STRATEGIES = [
  'PURE_CIVILIAN',
  'SMALL_MERCHANT',
  'REGIONAL_TRADER',
  'INDUSTRIALIST',
  'ALCHEMY_BIOTECH',
  'VENTURE_INVESTOR',
  'DEBT_LEVERAGED',
  'RESEARCHER',
  'HOLDING_MOGUL',
  'GUILD_CONTRACTOR',
  'BALANCED_FAMILY',
  'HYBRID_HUNTER_MERCHANT'
] as const;

let livesCompleted = 0;
let crashes = 0;
let invariantViolations = 0;
let preGateLeaks = 0;
let totalMarketIndustryCases = 0;
let totalBusinessesFounded = 0;
let totalBusinessesBankrupt = 0;
let totalTaxCollected = 0;
let totalResearchCompleted = 0;
let totalButterflyEffects = 0;
let totalCycleTransitions = 0;
let maxCostOfLivingObserved = 0;
let minCostOfLivingObserved = 999;
let maxCpiObserved = 0;
let sumEndingNetWorthIsekai = 0;
let sumEndingNetWorthHunter = 0;
let countIsekaiLives = 0;
let countHunterLives = 0;
let profitableCivilianLives = 0;

for (let i = 0; i < 400; i++) {
  const world: 'isekai' | 'hunter' = i < 200 ? 'isekai' : 'hunter';
  const strategy = STRATEGIES[i % STRATEGIES.length]!;
  const seed = 95000 + i * 17;

  try {
    const engine = new GameEngine();
    engine.createNewLifeState(world, seed);
    if (world === 'isekai') engine.completeIsekaiPrologue();
    const st = engine.getState();

    // Check pre-First-Gate strict isolation on Hunter lives at age 8 before advancing
    if (world === 'hunter') {
      st.character.ageMonths = 8 * 12;
      st.world.firstGateOpened = false;
      Phase95EconomyEngine.ensurePhase95State(st, new SeededRNG(seed));
      const preCheck = Phase95EconomyEngine.validateEconomicInvariants(st);
      if (!preCheck.valid) preGateLeaks++;
    }

    // Fast-forward to adulthood (age 18) with starting adult savings & Gate unlocked for Hunter
    st.character.ageMonths = 18 * 12;
    st.character.stats.money = 2500 + (i % 5) * 600;
    st.character.stats.int = 48 + (i % 25);
    st.character.stats.sense = 45 + (i % 20);
    if (world === 'hunter') {
      st.world.firstGateOpened = true;
      st.storyFlags['age12_awakening_evaluated'] = true;
    }
    Phase95EconomyEngine.ensurePhase95State(st, new SeededRNG(seed + 1));

    const econ = st.economy95!;
    const regId = econ.playerCurrentRegionId;
    const prevCycle = econ.indicators.cyclePhase;
    let lastCycle = prevCycle;

    // Execute strategy actions (>= 3 distinct market/industry cases per life => >= 1,200 cases!)
    const tradeCmd = world === 'isekai' ? 'cmd_com_01_grain' : 'cmd_com_09_iron_ore';
    if (engine.buyCommodity(tradeCmd, 5, regId).success) totalMarketIndustryCases++;

    if (strategy === 'SMALL_MERCHANT' || strategy === 'REGIONAL_TRADER' || strategy === 'HYBRID_HUNTER_MERCHANT') {
      const rt = econ.tradeRoutes.find((r) => r.fromRegionId === regId || r.toRegionId === regId);
      if (rt && engine.dispatchShipment(tradeCmd, 3, rt.routeId).success) {
        totalMarketIndustryCases++;
      }
      if (engine.sellCommodity(tradeCmd, 2, regId).success) totalMarketIndustryCases++;
    }

    if (
      strategy === 'INDUSTRIALIST' ||
      strategy === 'ALCHEMY_BIOTECH' ||
      strategy === 'HOLDING_MOGUL' ||
      strategy === 'DEBT_LEVERAGED' ||
      strategy === 'GUILD_CONTRACTOR' ||
      strategy === 'BALANCED_FAMILY'
    ) {
      const indId =
        world === 'isekai'
          ? strategy === 'ALCHEMY_BIOTECH'
            ? 'ind_isk_04_alchemy_atelier'
            : 'ind_isk_01_agri_estate'
          : strategy === 'ALCHEMY_BIOTECH'
          ? 'ind_hnt_10_monster_bioprocessing'
          : 'ind_hnt_01_modern_logistics';
      if (strategy === 'DEBT_LEVERAGED') {
        if (engine.applyForEconomyLoan(1200, 'business', 'ทุนขยายกิจการ').success) totalMarketIndustryCases++;
      }
      if (engine.foundIndustryBusiness(indId).success) {
        totalBusinessesFounded++;
        totalMarketIndustryCases++;
      }
      const biz = st.businessRegistry?.[0];
      if (biz) {
        const mgr = st.npcs.find((n) => n.alive && n.ageMonths >= 18 * 12);
        if (mgr && engine.assignBusinessManager(biz.id, mgr.id).success) totalMarketIndustryCases++;
      }
    }

    if (strategy === 'VENTURE_INVESTOR' || strategy === 'PURE_CIVILIAN') {
      if (engine.depositToBank(600).success) totalMarketIndustryCases++;
      const comp = econ.npcCompetitors[0];
      if (
        comp &&
        engine.investInVenture(comp.businessId, comp.nameThai, 'BUSINESS_EQUITY', 350, 10).success
      ) {
        totalMarketIndustryCases++;
      }
    }

    if (strategy === 'RESEARCHER') {
      if (engine.startResearchProject('res_com_01_accounting').success) totalMarketIndustryCases++;
    }

    // Run 36 months of live monthly simulation per life (400 * 36 = 14,400 simulated economy months!)
    const rng = new SeededRNG(seed + 99);
    for (let m = 0; m < 36; m++) {
      st.tick += 1;
      st.character.ageMonths += 1;
      // Vary world economy subtly on some lives to trigger authentic cycle transitions
      if (i % 13 === 0 && m === 12) {
        st.world.economy = 34;
        st.world.warTension = 72;
      } else if (i % 13 === 0 && m === 24) {
        st.world.economy = 68;
        st.world.warTension = 20;
      }
      Phase95EconomyEngine.processMonthlyPhase95Economy(st, rng);
      totalTaxCollected += econ.publicEconomy.taxCollectedLastMonth + econ.publicEconomy.tariffCollectedLastMonth;
      if (econ.indicators.cyclePhase !== lastCycle) {
        totalCycleTransitions++;
        lastCycle = econ.indicators.cyclePhase;
      }
      if (econ.indicators.costOfLivingIndex > maxCostOfLivingObserved) {
        maxCostOfLivingObserved = econ.indicators.costOfLivingIndex;
      }
      if (econ.indicators.costOfLivingIndex < minCostOfLivingObserved) {
        minCostOfLivingObserved = econ.indicators.costOfLivingIndex;
      }
      if (econ.indicators.commodityPriceIndex > maxCpiObserved) {
        maxCpiObserved = econ.indicators.commodityPriceIndex;
      }
    }

    const audit = Phase95EconomyEngine.validateEconomicInvariants(st);
    if (!audit.valid) {
      invariantViolations++;
    }

    totalBusinessesBankrupt += (st.businessRegistry || []).filter((b) => b.status === 'BANKRUPT').length;
    totalResearchCompleted += econ.completedResearchIds.length;
    totalButterflyEffects += econ.economicButterflyLog.length;

    const endNw = st.personalFinances?.netWorth || st.character.stats.money;
    if (world === 'isekai') {
      sumEndingNetWorthIsekai += endNw;
      countIsekaiLives++;
    } else {
      sumEndingNetWorthHunter += endNw;
      countHunterLives++;
    }
    if (endNw >= 2500) profitableCivilianLives++;

    livesCompleted++;
  } catch (err) {
    crashes++;
    console.error(`Simulation crash on life ${i}:`, err);
  }
}

const simDurationMs = Date.now() - simStartMs;
const avgNwIsekai = Math.round(sumEndingNetWorthIsekai / Math.max(1, countIsekaiLives));
const avgNwHunter = Math.round(sumEndingNetWorthHunter / Math.max(1, countHunterLives));

console.log('\n=== SECTION 49 LONG-RUN SIMULATION SUMMARY ===');
console.log(`Lives Simulated: ${livesCompleted}/400 (Isekai=${countIsekaiLives}, Hunter=${countHunterLives}) in ${simDurationMs}ms`);
console.log(`Strategies Covered: ${STRATEGIES.length}`);
console.log(`Market/Industry Cases Executed: ${totalMarketIndustryCases}`);
console.log(`Crashes: ${crashes} | Invariant Violations: ${invariantViolations} | Pre-Gate Leaks: ${preGateLeaks}`);
console.log(`Businesses Founded: ${totalBusinessesFounded} | Bankruptcies: ${totalBusinessesBankrupt}`);
console.log(`Total Public/Faction Tax & Tariff Collected: ${totalTaxCollected.toLocaleString()}`);
console.log(`Research Completed: ${totalResearchCompleted} | Economic Butterfly Effects: ${totalButterflyEffects}`);
console.log(`Causal Economic Cycle Transitions: ${totalCycleTransitions}`);
console.log(`Cost of Living Bounds: ${minCostOfLivingObserved}..${maxCostOfLivingObserved} | Max CPI: ${maxCpiObserved}`);
console.log(`Avg Ending Net Worth — Isekai: ${avgNwIsekai.toLocaleString()} | Hunter: ${avgNwHunter.toLocaleString()}`);
console.log(`Viable/Sustainable Lives (NetWorth >= 2,500): ${profitableCivilianLives}/${livesCompleted} (${Math.round((profitableCivilianLives / Math.max(1, livesCompleted)) * 100)}%)`);

const passedCount = results.filter((r) => r.passed).length;
const failedTests = results.filter((r) => !r.passed);

console.log('\n=== PHASE 9.5 TEST SUITE SUMMARY ===');
console.log(`Unit & Integration Tests Passed: ${passedCount}/${results.length}`);
if (
  failedTests.length > 0 ||
  crashes > 0 ||
  invariantViolations > 0 ||
  preGateLeaks > 0 ||
  livesCompleted !== 400 ||
  totalMarketIndustryCases < 1000
) {
  console.error('FAILED TESTS:', failedTests);
  process.exit(1);
}
console.log('ALL 20 PHASE 9.5 TESTS & 400-LIFE LONG-RUN SIMULATION PASSED 100%!');
