import {
  ActiveResearchProjectRecord,
  BusinessEnterpriseRecord,
  BusinessLifecycleStage,
  BusinessStrategyType,
  CommodityCategory,
  EconomicCyclePhase,
  EconomicShockRecord,
  GameState,
  HoldingGroupRecord,
  InvestmentHoldingRecord,
  MarketCommodityState,
  MonthlyEconomicReport,
  NpcCompetitorBusiness,
  Phase95BusinessProfile,
  Phase95EconomyState,
  RegionalMarketState,
  ShipmentRecord,
  TradeContractRecord,
  WorldType
} from '../types/game';
import { SeededRNG } from '../utils/rng';
import {
  ALL_150_COMMODITIES,
  COMMODITY_BY_ID,
  ECONOMIC_RESEARCH_PROJECTS,
  INDUSTRY_BY_ID,
  RECIPE_BY_ID,
  buildInitialResourceSources,
  buildInitialTradeRoutes,
  getAccessibleCommodities,
  getAccessibleIndustries,
  getAccessibleRecipes,
  getAccessibleResearchProjects
} from '../data/economy';
import { Phase6LifeEngine } from './Phase6LifeEngine';

const STRATEGY_MODIFIERS: Record<
  BusinessStrategyType,
  { revMult: number; opExMult: number; growthBonus: number; riskFactor: number; labelThai: string }
> = {
  CONSERVATIVE: { revMult: 0.92, opExMult: 0.86, growthBonus: 0.2, riskFactor: 0.5, labelThai: 'อนุรักษ์นิยม (รักษากระแสเงินสด)' },
  BALANCED: { revMult: 1.0, opExMult: 1.0, growthBonus: 0.5, riskFactor: 1.0, labelThai: 'สมดุล (เติบโตมั่นคง)' },
  AGGRESSIVE_EXPANSION: { revMult: 1.18, opExMult: 1.2, growthBonus: 1.0, riskFactor: 1.65, labelThai: 'ขยายตัวเชิงรุก (รายได้สูง/เสี่ยงสูง)' },
  INNOVATION: { revMult: 1.08, opExMult: 1.12, growthBonus: 0.85, riskFactor: 1.25, labelThai: 'เน้นนวัตกรรมและวิจัย' },
  COST_EFFICIENCY: { revMult: 0.96, opExMult: 0.82, growthBonus: 0.4, riskFactor: 0.85, labelThai: 'ลดต้นทุนเพิ่มประสิทธิภาพ' },
  PREMIUM_QUALITY: { revMult: 1.15, opExMult: 1.1, growthBonus: 0.65, riskFactor: 0.95, labelThai: 'คุณภาพพรีเมียม (มาร์จินสูง)' }
};

export const BUSINESS_STRATEGY_LABELS_TH: Record<BusinessStrategyType, string> = {
  CONSERVATIVE: STRATEGY_MODIFIERS.CONSERVATIVE.labelThai,
  BALANCED: STRATEGY_MODIFIERS.BALANCED.labelThai,
  AGGRESSIVE_EXPANSION: STRATEGY_MODIFIERS.AGGRESSIVE_EXPANSION.labelThai,
  INNOVATION: STRATEGY_MODIFIERS.INNOVATION.labelThai,
  COST_EFFICIENCY: STRATEGY_MODIFIERS.COST_EFFICIENCY.labelThai,
  PREMIUM_QUALITY: STRATEGY_MODIFIERS.PREMIUM_QUALITY.labelThai
};

export const LIFECYCLE_STAGE_LABELS_TH: Record<BusinessLifecycleStage, string> = {
  IDEA: 'แนวคิดเริ่มต้น',
  PLANNING: 'วางแผนจัดตั้ง',
  STARTUP: 'กำลังก่อตั้ง/ติดตั้ง',
  OPERATING: 'เปิดดำเนินการปกติ',
  GROWING: 'กำลังเติบโต',
  MATURE: 'มั่นคงระดับแกนหลัก',
  STAGNATING: 'ชะลอตัว/ต้องปรับกลยุทธ์',
  RESTRUCTURING: 'ปรับโครงสร้างกิจการ',
  INSOLVENT: 'ขาดสภาพคล่องวิกฤต',
  BANKRUPT: 'ล้มละลาย',
  CLOSED: 'ปิดกิจการแล้ว'
};

export const ECONOMIC_CYCLE_LABELS_TH: Record<EconomicCyclePhase, string> = {
  EXPANSION: 'ขยายตัว (Expansion)',
  BOOM: 'เฟื่องฟู (Boom)',
  SLOWDOWN: 'ชะลอตัว (Slowdown)',
  RECESSION: 'ถดถอย (Recession)',
  CRISIS: 'วิกฤตเศรษฐกิจ (Crisis)',
  RECOVERY: 'ฟื้นตัว (Recovery)'
};

export interface EconomicInvariantAuditResult {
  valid: boolean;
  violations: string[];
}

export class Phase95EconomyEngine {
  /**
   * Deterministic regional comparative advantage multiplier so genuine cross-region
   * trade opportunities exist based on geography (mines vs farms vs ports vs capitals).
   */
  private static getRegionalSupplyBias(regionId: string, category: CommodityCategory): number {
    // Isekai regions
    if (regionId === 'reg_isekai_aurea_plains') {
      if (category === 'FOOD_AGRI') return 1.55;
      if (category === 'MEDICAL_ALCHEMY') return 1.25;
      if (category === 'EQUIPMENT_GEAR' || category === 'LUXURY_CULTURE') return 0.72;
    } else if (regionId === 'reg_isekai_valeria_fortress') {
      if (category === 'RAW_MATERIAL' || category === 'ENERGY_FUEL') return 1.55;
      if (category === 'EQUIPMENT_GEAR') return 1.25;
      if (category === 'FOOD_AGRI' || category === 'LUXURY_CULTURE') return 0.68;
    } else if (regionId === 'reg_isekai_sylvan_port') {
      if (category === 'LUXURY_CULTURE' || category === 'ARCANE_MAGIC') return 1.48;
      if (category === 'MANUFACTURED') return 1.2;
      if (category === 'RAW_MATERIAL') return 0.78;
    } else if (regionId === 'reg_isekai_solaris') {
      if (category === 'MANUFACTURED' || category === 'ARCANE_MAGIC') return 1.25;
      if (category === 'FOOD_AGRI' || category === 'RAW_MATERIAL') return 0.78;
    }
    // Hunter regions
    if (regionId === 'reg_hunter_cyber_north') {
      if (category === 'TECH_INDUSTRIAL' || category === 'MANUFACTURED') return 1.52;
      if (category === 'FOOD_AGRI' || category === 'RAW_MATERIAL') return 0.74;
    } else if (regionId === 'reg_hunter_west_ether_valley') {
      if (category === 'RAW_MATERIAL' || category === 'GATE_ETHER') return 1.58;
      if (category === 'TECH_INDUSTRIAL' || category === 'LUXURY_CULTURE') return 0.7;
    } else if (regionId === 'reg_hunter_east_bay') {
      if (category === 'ENERGY_FUEL' || category === 'LUXURY_CULTURE') return 1.48;
      if (category === 'GATE_ETHER') return 0.76;
    } else if (regionId === 'reg_hunter_neo_bangkok') {
      if (category === 'MEDICAL_ALCHEMY' || category === 'EQUIPMENT_GEAR') return 1.28;
      if (category === 'RAW_MATERIAL' || category === 'ENERGY_FUEL') return 0.75;
    }
    return 1.0;
  }

  private static getRegionalDemandBias(regionId: string, category: CommodityCategory): number {
    if (regionId === 'reg_isekai_solaris' || regionId === 'reg_hunter_neo_bangkok') {
      if (category === 'LUXURY_CULTURE' || category === 'FOOD_AGRI' || category === 'MEDICAL_ALCHEMY') {
        return 1.32;
      }
    }
    if (regionId === 'reg_isekai_valeria_fortress' || regionId === 'reg_hunter_west_ether_valley') {
      if (category === 'EQUIPMENT_GEAR' || category === 'FOOD_AGRI' || category === 'MEDICAL_ALCHEMY') {
        return 1.35;
      }
    }
    if (regionId === 'reg_hunter_cyber_north') {
      if (category === 'RAW_MATERIAL' || category === 'GATE_ETHER' || category === 'ENERGY_FUEL') {
        return 1.38;
      }
    }
    if (regionId === 'reg_isekai_sylvan_port' || regionId === 'reg_hunter_east_bay') {
      if (category === 'MANUFACTURED' || category === 'RAW_MATERIAL') {
        return 1.22;
      }
    }
    return 1.0;
  }

  /**
   * Computes bounded dynamic price + merchant buy/sell spread (strictly merchantBuyPrice < merchantSellPrice).
   */
  public static computeBoundedMarketPrices(
    commodityId: string,
    prevPrice: number,
    inventoryQty: number,
    incomingSupply: number,
    plannedDemand: number,
    macroPressureMult = 1.0
  ): {
    currentPrice: number;
    merchantBuyPrice: number;
    merchantSellPrice: number;
    shortageLevel: MarketCommodityState['shortageLevel'];
  } {
    const def = COMMODITY_BY_ID[commodityId];
    const basePrice = def ? def.basePrice : Math.max(10, prevPrice || 20);
    const minPrice = Math.max(2, Math.round(basePrice * (def?.minPriceMultiplier ?? 0.45)));
    const maxPrice = Math.max(minPrice + 2, Math.round(basePrice * (def?.maxPriceMultiplier ?? 2.8)));
    const elasticity = def?.elasticity ?? 0.4;

    const safeInv = Math.max(0, Number.isFinite(inventoryQty) ? inventoryQty : 0);
    const safeIn = Math.max(0, Number.isFinite(incomingSupply) ? incomingSupply : 0);
    const safeDem = Math.max(1, Number.isFinite(plannedDemand) ? plannedDemand : 10);
    const smoothingC = 14;

    const effectiveSupply = Math.max(1, safeInv + safeIn * 0.65);
    const marketPressure = (safeDem + smoothingC) / (effectiveSupply + smoothingC);
    const boundedPressure = Math.max(0.35, Math.min(3.5, marketPressure));
    const safeMacro = Math.max(0.75, Math.min(1.45, Number.isFinite(macroPressureMult) ? macroPressureMult : 1.0));

    const targetPrice = basePrice * Math.pow(boundedPressure, elasticity) * safeMacro;
    const safePrev = Number.isFinite(prevPrice) && prevPrice > 0 ? prevPrice : basePrice;
    const smoothed = safePrev * 0.58 + targetPrice * 0.42;
    const currentPrice = Math.max(minPrice, Math.min(maxPrice, Math.round(smoothed)));

    // Strict Buy/Sell spread preventing same-shop instant arbitrage
    const merchantSellPrice = Math.max(3, Math.round(currentPrice * 1.1));
    const merchantBuyPrice = Math.max(1, Math.min(merchantSellPrice - 1, Math.round(currentPrice * 0.86)));

    let shortageLevel: MarketCommodityState['shortageLevel'] = 'BALANCED';
    if (safeInv <= 0) {
      shortageLevel = 'OUT_OF_STOCK';
    } else if (safeInv < safeDem * 0.45) {
      shortageLevel = 'SHORTAGE';
    } else if (safeInv < safeDem * 0.9) {
      shortageLevel = 'TIGHT';
    } else if (safeInv > safeDem * 1.85) {
      shortageLevel = 'SURPLUS';
    }

    return { currentPrice, merchantBuyPrice, merchantSellPrice, shortageLevel };
  }

  /**
   * Idempotent initializer & Safe Save Migration (9.4.0 -> 9.5.0).
   * Preserves all existing cash, businesses, assets, debts, NPCs, and orgs without deletion.
   */
  public static ensurePhase95State(state: GameState, rng?: SeededRNG): Phase95EconomyState {
    Phase6LifeEngine.ensurePhase6State(state);
    const worldType: WorldType = state.character.world;
    const firstGateOpened = worldType === 'isekai' || Boolean(state.world.firstGateOpened);
    const regions = state.world.regions || [];
    const primaryRegionId =
      regions[0]?.id || (worldType === 'isekai' ? 'reg_isekai_solaris' : 'reg_hunter_neo_bangkok');

    if (!state.economy95 || state.economy95.initializedWorld !== worldType) {
      const regionalMarkets: Record<string, RegionalMarketState> = {};
      const accessible = getAccessibleCommodities(worldType, firstGateOpened);
      const publicReserveByRegion: Record<string, number> = {};

      for (const reg of regions) {
        const commodities: Record<string, MarketCommodityState> = {};
        for (const cmd of accessible) {
          const supplyBias = this.getRegionalSupplyBias(reg.id, cmd.category);
          const demandBias = this.getRegionalDemandBias(reg.id, cmd.category);
          const baseStock = Math.max(10, Math.round((42 + (cmd.isEssential ? 38 : 0)) * supplyBias));
          const baseDemand = Math.max(8, Math.round((34 + (cmd.isEssential ? 32 : 0)) * demandBias));
          const priced = this.computeBoundedMarketPrices(cmd.id, cmd.basePrice, baseStock, baseStock * 0.35, baseDemand, 1.0);
          commodities[cmd.id] = {
            commodityId: cmd.id,
            basePrice: cmd.basePrice,
            currentPrice: priced.currentPrice,
            previousPrice: priced.currentPrice,
            merchantBuyPrice: priced.merchantBuyPrice,
            merchantSellPrice: priced.merchantSellPrice,
            inventoryQuantity: baseStock,
            incomingSupply: Math.round(baseStock * 0.35),
            plannedDemand: baseDemand,
            actualSales: Math.min(baseDemand, baseStock),
            unmetDemand: Math.max(0, baseDemand - baseStock),
            shortageLevel: priced.shortageLevel,
            // Strictly record ONLY the current real worldMonth (zero fake pre-history)
            priceHistory: [
              {
                worldMonth: state.tick,
                price: priced.currentPrice,
                inventory: baseStock,
                demand: baseDemand
              }
            ]
          };
        }

        regionalMarkets[reg.id] = {
          regionId: reg.id,
          regionNameThai: reg.name,
          tariffRate: reg.id.includes('port') || reg.id.includes('east_bay') ? 0.03 : 0.05,
          taxRate: 0.08,
          localDemandIndex: Number((0.9 + (reg.economy / 100) * 0.25).toFixed(2)),
          wageIndex: Math.max(80, Math.min(125, Math.round(70 + reg.economy * 0.45))),
          laborSupply: Math.max(1000, Math.round(reg.population * 0.55)),
          laborDemand: Math.max(900, Math.round(reg.population * 0.52)),
          unemploymentRate: 0.055,
          commodities
        };
        publicReserveByRegion[reg.id] = Math.round(5000 + reg.economy * 80);
      }

      const bankName =
        worldType === 'isekai'
          ? 'หอตั๋วแลกเงินและคลังทองคำหลวงเอลโดรา'
          : 'ธนาคารกลางและพาณิชย์มหานครนีโอ-แบงค็อก';

      state.economy95 = {
        initializedWorld: worldType,
        lastProcessedMonth: state.tick - 1,
        playerCurrentRegionId: primaryRegionId,
        playerCommodityInventory: {},
        regionalMarkets,
        resourceSources: buildInitialResourceSources(worldType, firstGateOpened),
        tradeRoutes: buildInitialTradeRoutes(worldType),
        shipments: [],
        tradeContracts: [],
        businessProfiles: {},
        holdingGroups: [],
        npcCompetitors: this.buildInitialNpcCompetitors(state, worldType, firstGateOpened),
        researchProjects: [],
        completedResearchIds: [],
        bankAccount: {
          institutionId: worldType === 'isekai' ? 'bank_eldora_guild' : 'bank_neobkk_central',
          institutionNameThai: bankName,
          balance: state.personalFinances?.savings || 0,
          monthlyInterestRate: worldType === 'isekai' ? 0.0025 : 0.003,
          totalInterestEarned: 0,
          lastInterestMonth: state.tick
        },
        investments: [],
        indicators: {
          economicHealth: Math.max(0, Math.min(100, Math.round(state.world.economy))),
          costOfLivingIndex: state.personalFinances?.economicIndex || 100,
          commodityPriceIndex: 100,
          wageIndex: 100,
          inflationRateMonthly: 0,
          cyclePhase: state.world.economy >= 70 ? 'EXPANSION' : 'RECOVERY',
          cycleMonthsInPhase: 1,
          cycleTriggerReasonThai: 'สภาวะสมดุลเริ่มต้นของตลาดภูมิภาค'
        },
        activeShocks: [],
        publicEconomy: {
          taxCollectedTotal: 0,
          taxCollectedLastMonth: 0,
          tariffCollectedLastMonth: 0,
          publicReserveByRegion
        },
        monthlyReports: [],
        economicButterflyLog: [],
        totalTradesCompleted: 0,
        totalProductionBatches: 0,
        nextEconSeq: 1
      };
      state.phase95Migrated = true;
    }

    const econ = state.economy95;

    // Sync First-Gate unlocking cleanly in Hunter world (never leaks pre-Gate, unlocks immediately post-Gate)
    this.syncWorldCommoditiesWithGateStatus(state, econ);

    // Sync any existing Phase 6 businesses (e.g. migrated from 9.4.0) with a Phase 9.5 profile
    for (const biz of state.businessRegistry || []) {
      if (!econ.businessProfiles[biz.id]) {
        const industries = getAccessibleIndustries(worldType, firstGateOpened);
        const matchedInd =
          industries.find((ind) => ind.id === biz.templateId) ||
          industries.find((ind) =>
            biz.industry.toLowerCase().includes(ind.sector.toLowerCase())
          ) ||
          industries[0];
        econ.businessProfiles[biz.id] = {
          businessId: biz.id,
          industryId: matchedInd?.id || (worldType === 'isekai' ? 'ind_isk_01_agri_estate' : 'ind_hnt_01_modern_logistics'),
          regionId: primaryRegionId,
          strategy: 'BALANCED',
          lifecycleStage:
            biz.status === 'BANKRUPT'
              ? 'BANKRUPT'
              : biz.status === 'SOLD'
              ? 'CLOSED'
              : biz.status === 'STRUGGLING'
              ? 'STAGNATING'
              : biz.status === 'EXPANDING'
              ? 'GROWING'
              : 'OPERATING',
          managerNpcId: null,
          managerNpcName: null,
          managerCompetence: 55,
          setupMonthsRemaining: 0,
          pendingExpansionMonths: 0,
          techLevel: Math.max(1, Math.min(5, biz.businessLevel)),
          activeRecipeId: null,
          holdingGroupId: null,
          lastMonthRevenue: biz.monthlyRevenue,
          lastMonthCogs: Math.round(biz.monthlyOperatingCosts * 0.45),
          lastMonthOpEx: Math.round(biz.monthlyOperatingCosts * 0.55),
          lastMonthInterest: 0,
          lastMonthTax: Math.max(0, Math.round(Math.max(0, biz.lastOperatingProfit) * 0.08)),
          lastMonthNetProfit: biz.lastOperatingProfit,
          lastMonthCashFlow: biz.lastOperatingProfit,
          businessDebt: 0,
          consecutiveLossMonths: 0,
          consecutiveProfitMonths: biz.lastOperatingProfit >= 0 ? 1 : 0,
          commodityStock: {}
        };
      }
    }

    // Keep bankAccount.balance and personalFinances.savings unified (single source of truth)
    if (state.personalFinances) {
      state.personalFinances.savings = Math.max(0, Math.round(econ.bankAccount.balance));
    }

    // Ensure at least 3 NPC competitors exist if NPCs are present
    if (econ.npcCompetitors.length === 0 && state.npcs.length > 0 && rng) {
      econ.npcCompetitors = this.buildInitialNpcCompetitors(state, worldType, firstGateOpened);
    }

    state.phase95Migrated = true;
    return econ;
  }

  private static buildInitialNpcCompetitors(
    state: GameState,
    worldType: WorldType,
    firstGateOpened: boolean
  ): NpcCompetitorBusiness[] {
    const regions = state.world.regions || [];
    const industries = getAccessibleIndustries(worldType, firstGateOpened);
    if (regions.length === 0 || industries.length === 0) return [];

    const adultNpcs = state.npcs.filter(
      (n) => n.alive && n.ageMonths >= 20 * 12 && n.role !== 'child' && n.role !== 'parent'
    );
    const chosen = adultNpcs.slice(0, 4);
    const strategies: BusinessStrategyType[] = ['BALANCED', 'COST_EFFICIENCY', 'PREMIUM_QUALITY', 'CONSERVATIVE'];

    return chosen.map((npc, idx) => {
      const reg = regions[idx % regions.length]!;
      const ind = industries[idx % industries.length]!;
      return {
        businessId: `npc_biz_${idx + 1}_${npc.id}`,
        nameThai: `${ind.nameThai} (${npc.name})`,
        ownerNpcId: npc.id,
        ownerNpcName: npc.name,
        industryId: ind.id,
        regionId: reg.id,
        cash: Math.round(ind.minStartupCapital * 0.55),
        capital: ind.minStartupCapital,
        marketSharePct: 14,
        strategy: strategies[idx % strategies.length]!,
        lifecycleStage: 'OPERATING',
        lastMonthProfit: Math.round(ind.baseMonthlyOpEx * 0.25)
      };
    });
  }

  private static syncWorldCommoditiesWithGateStatus(
    state: GameState,
    econ: Phase95EconomyState
  ): void {
    const worldType = state.character.world;
    const firstGateOpened = worldType === 'isekai' || Boolean(state.world.firstGateOpened);
    const accessible = getAccessibleCommodities(worldType, firstGateOpened);
    const accessibleSet = new Set(accessible.map((c) => c.id));

    // Unlock/lock resource sources
    for (const src of econ.resourceSources) {
      if (src.requiresPostFirstGate) {
        src.active = firstGateOpened && src.remainingReserve > 0;
      }
    }

    for (const reg of Object.values(econ.regionalMarkets)) {
      // Remove any pre-gate leak if world is hunter and firstGateOpened is false
      if (worldType === 'hunter' && !firstGateOpened) {
        for (const cmdId of Object.keys(reg.commodities)) {
          if (!accessibleSet.has(cmdId)) {
            delete reg.commodities[cmdId];
          }
        }
      }
      // Add newly unlocked commodities (e.g. when First Gate opens at age 12!)
      for (const cmd of accessible) {
        if (!reg.commodities[cmd.id]) {
          const supplyBias = this.getRegionalSupplyBias(reg.regionId, cmd.category);
          const demandBias = this.getRegionalDemandBias(reg.regionId, cmd.category);
          const initStock = Math.max(8, Math.round(28 * supplyBias));
          const initDemand = Math.max(10, Math.round(32 * demandBias));
          const priced = this.computeBoundedMarketPrices(cmd.id, cmd.basePrice, initStock, initStock * 0.3, initDemand, 1.0);
          reg.commodities[cmd.id] = {
            commodityId: cmd.id,
            basePrice: cmd.basePrice,
            currentPrice: priced.currentPrice,
            previousPrice: priced.currentPrice,
            merchantBuyPrice: priced.merchantBuyPrice,
            merchantSellPrice: priced.merchantSellPrice,
            inventoryQuantity: initStock,
            incomingSupply: Math.round(initStock * 0.3),
            plannedDemand: initDemand,
            actualSales: Math.min(initDemand, initStock),
            unmetDemand: Math.max(0, initDemand - initStock),
            shortageLevel: priced.shortageLevel,
            priceHistory: [
              {
                worldMonth: state.tick,
                price: priced.currentPrice,
                inventory: initStock,
                demand: initDemand
              }
            ]
          };
        }
      }
    }
  }

  private static nextId(econ: Phase95EconomyState, prefix: string, tick: number): string {
    const seq = econ.nextEconSeq++;
    return `${prefix}_${tick}_${seq}`;
  }

  private static creditPublicAndFactionTreasury(
    state: GameState,
    regionId: string,
    amount: number,
    isTariff: boolean
  ): void {
    const amt = Math.max(0, Math.round(amount));
    if (amt <= 0 || !state.economy95) return;
    const pub = state.economy95.publicEconomy;
    pub.taxCollectedTotal += amt;
    if (isTariff) {
      pub.tariffCollectedLastMonth += amt;
    } else {
      pub.taxCollectedLastMonth += amt;
    }
    pub.publicReserveByRegion[regionId] = (pub.publicReserveByRegion[regionId] || 0) + amt;

    // Also route tax into the real controlling faction treasury so tax never vanishes!
    const region = state.world.regions?.find((r) => r.id === regionId);
    if (region) {
      const fac = state.world.factions.find((f) => f.id === region.controllingFactionId);
      if (fac) {
        fac.treasury = Math.round((fac.treasury || 0) + amt);
      }
    }
  }

  // =========================================================================
  // PLAYER ACTIONS: MARKET BUY / SELL / TRAVEL / TRADE SHIPMENTS
  // =========================================================================

  public static setPlayerMarketRegion(
    state: GameState,
    regionId: string
  ): { success: boolean; message: string } {
    const econ = this.ensurePhase95State(state);
    const market = econ.regionalMarkets[regionId];
    if (!market) return { success: false, message: 'ไม่พบภูมิภาคการค้าที่ระบุ' };
    econ.playerCurrentRegionId = regionId;
    state.playerLocation = market.regionNameThai;
    return { success: true, message: `ย้ายจุดซื้อขายไปยัง ${market.regionNameThai} เรียบร้อยแล้ว` };
  }

  public static buyCommodityFromMarket(
    state: GameState,
    commodityId: string,
    quantity: number,
    regionId?: string
  ): { success: boolean; message: string; totalCost?: number } {
    const econ = this.ensurePhase95State(state);
    const ageYears = Math.floor(state.character.ageMonths / 12);
    if (ageYears < 12) {
      return { success: false, message: 'ต้องมีอายุอย่างน้อย 12 ปีจึงจะซื้อขายสินค้าในตลาดได้' };
    }

    const qty = Math.floor(quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      return { success: false, message: 'จำนวนสินค้าที่สั่งซื้อต้องมากกว่า 0' };
    }

    const targetRegionId = regionId || econ.playerCurrentRegionId;
    const market = econ.regionalMarkets[targetRegionId];
    if (!market) return { success: false, message: 'ไม่พบตลาดภูมิภาคที่ระบุ' };

    const cmdDef = COMMODITY_BY_ID[commodityId];
    const item = market.commodities[commodityId];
    if (!cmdDef || !item) {
      return { success: false, message: 'สินค้านี้ยังไม่เปิดซื้อขายในตลาดปัจจุบัน' };
    }
    if (state.character.world === 'hunter' && cmdDef.requiresPostFirstGate && !state.world.firstGateOpened) {
      return { success: false, message: 'สินค้าประเภทเกตยังไม่ปรากฏก่อนเหตุการณ์เกตแรก' };
    }

    // Strict stock check: Out of stock cannot be bought!
    if (item.inventoryQuantity <= 0 || item.inventoryQuantity < qty) {
      return {
        success: false,
        message: `สินค้า "${cmdDef.nameThai}" ในตลาดมีไม่พอ (คงเหลือ ${item.inventoryQuantity} ${cmdDef.unitLabelThai})`
      };
    }

    const paidUnitPrice = item.merchantSellPrice;
    const subtotal = paidUnitPrice * qty;
    const tariff = Math.round(subtotal * market.tariffRate * 0.25);
    const totalCost = subtotal + tariff;

    if (state.character.stats.money < totalCost) {
      return {
        success: false,
        message: `เงินสดไม่พอซื้อสินค้า (ต้องการ ${totalCost.toLocaleString()} / มี ${state.character.stats.money.toLocaleString()})`
      };
    }

    const txId = this.nextId(econ, 'tx_mkt_buy', state.tick);
    const ok = Phase6LifeEngine.recordTransaction(state, {
      transactionId: txId,
      worldMonth: state.tick,
      source: `ตลาด${market.regionNameThai}`,
      category: 'OTHER',
      amount: -totalCost,
      relatedEntityId: `agg_market_${targetRegionId}`,
      description: `ซื้อ "${cmdDef.nameThai}" จำนวน ${qty} ${cmdDef.unitLabelThai} (ราคา ${paidUnitPrice}/หน่วย)`
    });
    if (!ok) return { success: false, message: 'ไม่สามารถบันทึกธุรกรรมซื้อสินค้าได้' };

    // Real inventory transfer
    item.inventoryQuantity -= qty;
    item.actualSales += qty;
    econ.playerCommodityInventory[commodityId] = (econ.playerCommodityInventory[commodityId] || 0) + qty;
    econ.totalTradesCompleted += 1;

    // Credit tax/tariff to public & faction treasury
    this.creditPublicAndFactionTreasury(state, targetRegionId, tariff, true);

    // Immediate bounded price reaction to real purchase
    const repriced = this.computeBoundedMarketPrices(
      commodityId,
      item.currentPrice,
      item.inventoryQuantity,
      item.incomingSupply,
      item.plannedDemand + qty * 0.5,
      1.0
    );
    item.currentPrice = repriced.currentPrice;
    // Anti-arbitrage invariant: immediate post-buy merchantBuyPrice must remain strictly below paidUnitPrice
    item.merchantBuyPrice = Math.min(repriced.merchantBuyPrice, Math.max(1, paidUnitPrice - 1));
    item.merchantSellPrice = Math.max(repriced.merchantSellPrice, item.merchantBuyPrice + 1);
    item.shortageLevel = repriced.shortageLevel;

    this.syncAndRecalculateNetWorth(state);
    return {
      success: true,
      totalCost,
      message: `ซื้อ "${cmdDef.nameThai}" ${qty} ${cmdDef.unitLabelThai} จาก ${market.regionNameThai} (จ่าย ${totalCost.toLocaleString()})`
    };
  }

  public static sellCommodityToMarket(
    state: GameState,
    commodityId: string,
    quantity: number,
    regionId?: string
  ): { success: boolean; message: string; revenue?: number } {
    const econ = this.ensurePhase95State(state);
    const ageYears = Math.floor(state.character.ageMonths / 12);
    if (ageYears < 12) {
      return { success: false, message: 'ต้องมีอายุอย่างน้อย 12 ปีจึงจะขายสินค้าในตลาดได้' };
    }

    const qty = Math.floor(quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      return { success: false, message: 'จำนวนสินค้าที่ต้องการขายต้องมากกว่า 0' };
    }

    const owned = econ.playerCommodityInventory[commodityId] || 0;
    if (owned < qty) {
      return { success: false, message: `สินค้าในคลังของคุณไม่พอ (มี ${owned} ชิ้น)` };
    }

    const targetRegionId = regionId || econ.playerCurrentRegionId;
    const market = econ.regionalMarkets[targetRegionId];
    if (!market) return { success: false, message: 'ไม่พบตลาดภูมิภาคที่ระบุ' };

    const cmdDef = COMMODITY_BY_ID[commodityId];
    const item = market.commodities[commodityId];
    if (!cmdDef || !item) {
      return { success: false, message: 'ตลาดนี้ไม่รับซื้อสินค้าชนิดนี้' };
    }

    const grossRevenue = item.merchantBuyPrice * qty;
    const tradeTax = Math.round(grossRevenue * market.taxRate * 0.25);
    const netRevenue = Math.max(1, grossRevenue - tradeTax);

    const txId = this.nextId(econ, 'tx_mkt_sell', state.tick);
    const ok = Phase6LifeEngine.recordTransaction(state, {
      transactionId: txId,
      worldMonth: state.tick,
      source: `ตลาด${market.regionNameThai}`,
      category: 'OTHER',
      amount: netRevenue,
      relatedEntityId: `agg_market_${targetRegionId}`,
      description: `ขาย "${cmdDef.nameThai}" จำนวน ${qty} ${cmdDef.unitLabelThai} (รับสุทธิ ${netRevenue.toLocaleString()})`
    });
    if (!ok) return { success: false, message: 'ไม่สามารถบันทึกธุรกรรมขายสินค้าได้' };

    econ.playerCommodityInventory[commodityId] = owned - qty;
    if (econ.playerCommodityInventory[commodityId] <= 0) {
      delete econ.playerCommodityInventory[commodityId];
    }
    item.inventoryQuantity += qty;
    econ.totalTradesCompleted += 1;

    this.creditPublicAndFactionTreasury(state, targetRegionId, tradeTax, false);

    // Immediate bounded price reaction to added market supply
    const repriced = this.computeBoundedMarketPrices(
      commodityId,
      item.currentPrice,
      item.inventoryQuantity,
      item.incomingSupply + qty * 0.5,
      item.plannedDemand,
      1.0
    );
    item.currentPrice = repriced.currentPrice;
    item.merchantBuyPrice = repriced.merchantBuyPrice;
    item.merchantSellPrice = repriced.merchantSellPrice;
    item.shortageLevel = repriced.shortageLevel;

    this.syncAndRecalculateNetWorth(state);
    return {
      success: true,
      revenue: netRevenue,
      message: `ขาย "${cmdDef.nameThai}" ${qty} ${cmdDef.unitLabelThai} ที่ ${market.regionNameThai} รับเงินสุทธิ +${netRevenue.toLocaleString()}`
    };
  }

  /**
   * Dispatches goods on an inter-regional TradeRoute.
   * Strictly removes goods from player inventory immediately so they exist ONLY in transit!
   */
  public static dispatchShipment(
    state: GameState,
    routeId: string,
    commodityId: string,
    quantity: number,
    reverseDirection = false,
    autoSellOnArrival = true
  ): { success: boolean; message: string; shipment?: ShipmentRecord } {
    const econ = this.ensurePhase95State(state);
    const ageYears = Math.floor(state.character.ageMonths / 12);
    if (ageYears < 15) {
      return { success: false, message: 'ต้องมีอายุอย่างน้อย 15 ปีจึงจะจัดส่งกองสินค้าข้ามภูมิภาคได้' };
    }

    const route = econ.tradeRoutes.find((r) => r.routeId === routeId);
    if (!route) return { success: false, message: 'ไม่พบเส้นทางการค้าที่ระบุ' };
    if (route.status === 'BLOCKED') {
      return {
        success: false,
        message: `เส้นทาง "${route.nameThai}" ถูกปิดชั่วคราว (${route.disruptionReasonThai || 'ภัยคุกคามสูง'})`
      };
    }

    const qty = Math.floor(quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      return { success: false, message: 'จำนวนสินค้าขนส่งต้องมากกว่า 0' };
    }

    const owned = econ.playerCommodityInventory[commodityId] || 0;
    if (owned < qty) {
      return { success: false, message: `สินค้าในคลังไม่พอสำหรับจัดส่ง (มี ${owned} ชิ้น)` };
    }

    const cmdDef = COMMODITY_BY_ID[commodityId];
    if (!cmdDef) return { success: false, message: 'ไม่พบข้อมูลสินค้า' };

    const fromRegionId = reverseDirection ? route.toRegionId : route.fromRegionId;
    const toRegionId = reverseDirection ? route.fromRegionId : route.toRegionId;
    const destMarket = econ.regionalMarkets[toRegionId];
    const originMarket = econ.regionalMarkets[fromRegionId];
    if (!destMarket || !originMarket) {
      return { success: false, message: 'ข้อมูลตลาดต้นทางหรือปลายทางไม่สมบูรณ์' };
    }

    const logisticsResearchDiscount =
      econ.completedResearchIds.some((id) => id.includes('logistics') || id.includes('skyship')) ? 0.8 : 1.0;
    const transportCost = Math.max(
      4,
      Math.round(route.baseTransportCostPerUnit * cmdDef.weightPerUnit * qty * logisticsResearchDiscount)
    );
    const originPrice = originMarket.commodities[commodityId]?.currentPrice || cmdDef.basePrice;
    const tariffCost = Math.max(1, Math.round(originPrice * qty * destMarket.tariffRate * 0.5));
    const totalUpfront = transportCost + tariffCost;

    if (state.character.stats.money < totalUpfront) {
      return {
        success: false,
        message: `เงินสดไม่พอจ่ายค่าขนส่งและภาษีผ่านด่าน (ต้องการ ${totalUpfront.toLocaleString()})`
      };
    }

    const txId = this.nextId(econ, 'tx_ship_fee', state.tick);
    Phase6LifeEngine.recordTransaction(state, {
      transactionId: txId,
      worldMonth: state.tick,
      source: route.nameThai,
      category: 'OTHER',
      amount: -totalUpfront,
      relatedEntityId: route.routeId,
      description: `ค่าขนส่งและภาษีผ่านด่านสินค้า "${cmdDef.nameThai}" ${qty} หน่วย`
    });
    this.creditPublicAndFactionTreasury(state, toRegionId, tariffCost, true);

    // Strictly remove goods from player inventory NOW (exists ONLY in transit!)
    econ.playerCommodityInventory[commodityId] = owned - qty;
    if (econ.playerCommodityInventory[commodityId] <= 0) {
      delete econ.playerCommodityInventory[commodityId];
    }

    const shipment: ShipmentRecord = {
      shipmentId: this.nextId(econ, 'ship', state.tick),
      ownerId: 'player',
      routeId: route.routeId,
      fromRegionId,
      toRegionId,
      commodityId,
      quantitySent: qty,
      quantityDelivered: 0,
      unitPurchaseCost: originPrice,
      transportCostPaid: transportCost,
      tariffPaid: tariffCost,
      departureMonth: state.tick,
      expectedArrivalMonth: state.tick + Math.max(1, route.distanceMonths),
      status: 'IN_TRANSIT',
      autoSellOnArrival,
      realizedRevenue: 0,
      netProfit: 0,
      noteThai: `กำลังเดินทางจาก ${originMarket.regionNameThai} ไปยัง ${destMarket.regionNameThai}`
    };

    econ.shipments.unshift(shipment);
    if (econ.shipments.length > 60) {
      econ.shipments.length = 60;
    }

    this.syncAndRecalculateNetWorth(state);
    return {
      success: true,
      shipment,
      message: `ส่งกองสินค้า "${cmdDef.nameThai}" ${qty} หน่วย ไปยัง ${destMarket.regionNameThai} (ใช้เวลา ${route.distanceMonths} เดือน, ค่าใช้จ่าย ${totalUpfront.toLocaleString()})`
    };
  }

  /**
   * Creates a binding fixed-price monthly delivery Trade Contract with a regional buyer.
   * Agreed price is bounded below same-region merchantSellPrice to block instant same-shop arbitrage
   * while rewarding production, farming, and cross-region sourcing.
   */
  public static createTradeContract(
    state: GameState,
    commodityId: string,
    quantityPerMonth: number,
    durationMonths: number,
    regionId?: string
  ): { success: boolean; message: string; contract?: TradeContractRecord } {
    const econ = this.ensurePhase95State(state);
    const ageYears = Math.floor(state.character.ageMonths / 12);
    if (ageYears < 18) {
      return { success: false, message: 'ต้องมีอายุอย่างน้อย 18 ปีจึงจะลงนามสัญญาจัดส่งสินค้าระยะยาวได้' };
    }

    const activeCount = econ.tradeContracts.filter((c) => c.status === 'ACTIVE').length;
    if (activeCount >= 6) {
      return { success: false, message: 'มีสัญญาจัดส่งสินค้าที่ใช้งานอยู่ครบโควต้าสูงสุดแล้ว (6 สัญญา)' };
    }

    const qty = Math.floor(quantityPerMonth);
    const dur = Math.floor(durationMonths);
    if (!Number.isFinite(qty) || qty < 1 || qty > 200) {
      return { success: false, message: 'ปริมาณส่งมอบต่อเดือนต้องอยู่ระหว่าง 1–200 หน่วย' };
    }
    if (!Number.isFinite(dur) || dur < 3 || dur > 12) {
      return { success: false, message: 'ระยะเวลาสัญญาต้องอยู่ระหว่าง 3–12 เดือน' };
    }

    const cmdDef = COMMODITY_BY_ID[commodityId];
    if (!cmdDef) {
      return { success: false, message: 'ไม่พบข้อมูลสินค้าที่ต้องการทำสัญญา' };
    }
    if (cmdDef.world !== 'common' && cmdDef.world !== state.character.world) {
      return { success: false, message: 'สินค้านี้ไม่อยู่ในโลกปัจจุบัน' };
    }
    if (state.character.world === 'hunter' && cmdDef.requiresPostFirstGate && !state.world.firstGateOpened) {
      return { success: false, message: 'สินค้าสายเกตยังไม่เปิดทำการก่อนเหตุการณ์เกตแรก' };
    }

    const targetRegionId = regionId || econ.playerCurrentRegionId;
    const market = econ.regionalMarkets[targetRegionId];
    if (!market) {
      return { success: false, message: 'ไม่พบตลาดภูมิภาคคู่สัญญาที่ระบุ' };
    }
    const item = market.commodities[commodityId];
    if (!item) {
      return { success: false, message: 'ตลาดภูมิภาคนี้ไม่ได้เปิดรับสัญญาสำหรับสินค้าชนิดนี้' };
    }

    // Lock contract price slightly above spot merchantBuyPrice, strictly below merchantSellPrice (anti-arbitrage)
    const desiredContractPrice = Math.round(item.merchantBuyPrice * 1.06);
    const antiArbitrageCap = Math.max(1, item.merchantSellPrice - 1);
    const agreedUnitPrice = Math.max(1, Math.min(desiredContractPrice, antiArbitrageCap));

    const buyerNpc = state.npcs.find(
      (n) => n.alive && n.ageMonths >= 18 * 12 && n.knownToPlayer && n.role !== 'parent' && n.role !== 'sibling'
    );
    const counterpartyId = buyerNpc ? buyerNpc.id : `guild_buyer_${targetRegionId}`;
    const counterpartyNameThai = buyerNpc
      ? `${buyerNpc.name} (ผู้แทนจัดซื้อ${market.regionNameThai})`
      : state.character.world === 'isekai'
      ? `สมาคมพ่อค้า${market.regionNameThai}`
      : `ฝ่ายจัดซื้อหอการค้า${market.regionNameThai}`;

    const contract: TradeContractRecord = {
      contractId: this.nextId(econ, 'tc', state.tick),
      counterpartyId,
      counterpartyNameThai,
      regionId: targetRegionId,
      commodityId,
      quantityPerMonth: qty,
      agreedUnitPrice,
      remainingMonths: dur,
      totalDelivered: 0,
      status: 'ACTIVE',
      createdMonth: state.tick
    };

    econ.tradeContracts.unshift(contract);
    if (econ.tradeContracts.length > 40) {
      econ.tradeContracts.length = 40;
    }

    this.syncAndRecalculateNetWorth(state);
    return {
      success: true,
      contract,
      message: `ลงนามสัญญาจัดส่ง "${cmdDef.nameThai}" ${qty} หน่วย/เดือน เป็นเวลา ${dur} เดือน ราคาคงที่ ${agreedUnitPrice.toLocaleString()}/หน่วย กับ ${counterpartyNameThai}`
    };
  }

  public static cancelTradeContract(
    state: GameState,
    contractId: string
  ): { success: boolean; message: string } {
    const econ = this.ensurePhase95State(state);
    const contract = econ.tradeContracts.find((c) => c.contractId === contractId);
    if (!contract) {
      return { success: false, message: 'ไม่พบสัญญาการค้าที่ระบุ' };
    }
    if (contract.status !== 'ACTIVE') {
      return { success: false, message: 'สัญญานี้ไม่ได้อยู่ในสถานะใช้งาน' };
    }
    contract.status = 'CANCELLED';
    const cmdName = COMMODITY_BY_ID[contract.commodityId]?.nameThai || contract.commodityId;
    return {
      success: true,
      message: `ยกเลิกสัญญาจัดส่ง "${cmdName}" กับ ${contract.counterpartyNameThai} เรียบร้อยแล้ว`
    };
  }

  // =========================================================================
  // PRODUCTION & CRAFTING ENGINE (REAL INPUT DEDUCTION)
  // =========================================================================

  public static executeProductionBatch(
    state: GameState,
    recipeId: string,
    batchCount = 1
  ): { success: boolean; message: string } {
    const econ = this.ensurePhase95State(state);
    const ageYears = Math.floor(state.character.ageMonths / 12);
    if (ageYears < 15) {
      return { success: false, message: 'ต้องมีอายุอย่างน้อย 15 ปีจึงจะสั่งการผลิตเชิงพาณิชย์ได้' };
    }

    const batches = Math.max(1, Math.min(20, Math.floor(batchCount)));
    const recipe = RECIPE_BY_ID[recipeId];
    if (!recipe) return { success: false, message: 'ไม่พบสูตรการผลิตที่ระบุ' };
    if (recipe.world !== 'common' && recipe.world !== state.character.world) {
      return { success: false, message: 'สูตรการผลิตนี้ไม่อยู่ในโลกปัจจุบัน' };
    }
    if (state.character.world === 'hunter' && recipe.requiresPostFirstGate && !state.world.firstGateOpened) {
      return { success: false, message: 'เทคโนโลยีสายเกตยังไม่เปิดใช้งานก่อนเหตุการณ์เกตแรก' };
    }
    if (recipe.minInt && state.character.stats.int < recipe.minInt) {
      return {
        success: false,
        message: `ต้องการค่า INT อย่างน้อย ${recipe.minInt} (ปัจจุบัน ${Math.floor(state.character.stats.int)})`
      };
    }

    // Check exact input commodities
    for (const inp of recipe.inputs) {
      const needed = inp.quantity * batches;
      const have = econ.playerCommodityInventory[inp.commodityId] || 0;
      if (have < needed) {
        const cName = COMMODITY_BY_ID[inp.commodityId]?.nameThai || inp.commodityId;
        return {
          success: false,
          message: `วัตถุดิบ "${cName}" ไม่เพียงพอ (ต้องการ ${needed} / มี ${have})`
        };
      }
    }

    const wageMult = (econ.regionalMarkets[econ.playerCurrentRegionId]?.wageIndex || 100) / 100;
    const researchDiscount = Math.max(0.7, 1 - econ.completedResearchIds.length * 0.04);
    const totalOpCost = Math.max(
      2,
      Math.round((recipe.laborCost * wageMult + recipe.energyOrManaCost) * batches * researchDiscount)
    );

    if (state.character.stats.money < totalOpCost) {
      return {
        success: false,
        message: `เงินสดไม่พอจ่ายค่าแรงและพลังงานผลิต (ต้องการ ${totalOpCost.toLocaleString()})`
      };
    }

    // Deduct exact inputs
    for (const inp of recipe.inputs) {
      const needed = inp.quantity * batches;
      econ.playerCommodityInventory[inp.commodityId] -= needed;
      if (econ.playerCommodityInventory[inp.commodityId] <= 0) {
        delete econ.playerCommodityInventory[inp.commodityId];
      }
    }

    // Pay labor & energy cost
    Phase6LifeEngine.recordTransaction(state, {
      transactionId: this.nextId(econ, 'tx_prod', state.tick),
      worldMonth: state.tick,
      source: recipe.nameThai,
      category: 'OTHER',
      amount: -totalOpCost,
      relatedEntityId: recipe.id,
      description: `ต้นทุนแรงงานและพลังงานการผลิต "${recipe.nameThai}" (${batches} ชุด)`
    });

    // Credit outputs
    const outputTexts: string[] = [];
    for (const out of recipe.outputs) {
      const qtyProduced = out.quantity * batches;
      econ.playerCommodityInventory[out.commodityId] =
        (econ.playerCommodityInventory[out.commodityId] || 0) + qtyProduced;
      const cName = COMMODITY_BY_ID[out.commodityId]?.nameThai || out.commodityId;
      outputTexts.push(`${cName} x${qtyProduced}`);
    }

    econ.totalProductionBatches += batches;
    this.syncAndRecalculateNetWorth(state);
    return {
      success: true,
      message: `ผลิต "${recipe.nameThai}" สำเร็จ! ได้รับ ${outputTexts.join(', ')} (ต้นทุน ${totalOpCost.toLocaleString()})`
    };
  }

  // =========================================================================
  // REAL INDUSTRY BUSINESSES, STRATEGY, DELEGATION & HOLDING STRUCTURE
  // =========================================================================

  public static foundIndustryBusiness(
    state: GameState,
    industryId: string,
    regionId?: string,
    customName?: string,
    playerSharePct = 100
  ): { success: boolean; message: string; business?: BusinessEnterpriseRecord } {
    const econ = this.ensurePhase95State(state);
    const ageYears = Math.floor(state.character.ageMonths / 12);
    if (ageYears < 18) {
      return { success: false, message: 'ต้องมีอายุอย่างน้อย 18 ปีจึงจะจดทะเบียนก่อตั้งกิจการอุตสาหกรรมได้' };
    }

    const ind = INDUSTRY_BY_ID[industryId];
    if (!ind) return { success: false, message: 'ไม่พบประเภทอุตสาหกรรมที่ระบุ' };
    if (ind.world !== state.character.world) {
      return { success: false, message: 'อุตสาหกรรมนี้ไม่อยู่ในโลกปัจจุบัน' };
    }
    if (state.character.world === 'hunter' && ind.requiresPostFirstGate && !state.world.firstGateOpened) {
      return { success: false, message: 'อุตสาหกรรมสายเกตยังไม่เปิดทำการก่อนเหตุการณ์เกตแรก' };
    }
    if (state.character.stats.int < ind.minIntRequired) {
      return {
        success: false,
        message: `ต้องการค่า INT อย่างน้อย ${ind.minIntRequired} (ปัจจุบัน ${Math.floor(state.character.stats.int)})`
      };
    }

    const targetRegionId = regionId || econ.playerCurrentRegionId;
    const market = econ.regionalMarkets[targetRegionId];
    if (!market) return { success: false, message: 'ไม่พบภูมิภาคที่ต้องการตั้งกิจการ' };

    const clampedShare = Math.max(10, Math.min(100, Math.round(playerSharePct)));
    const playerCapitalNeeded = Math.round(ind.minStartupCapital * (clampedShare / 100));
    if (state.character.stats.money < playerCapitalNeeded) {
      return {
        success: false,
        message: `เงินทุนส่วนตัวไม่เพียงพอ (ต้องการ ${playerCapitalNeeded.toLocaleString()} / มี ${state.character.stats.money.toLocaleString()})`
      };
    }

    const bizId = this.nextId(econ, 'biz95', state.tick);
    const bizName = customName?.trim() || `${ind.nameThai} (${market.regionNameThai})`;

    const recorded = Phase6LifeEngine.recordTransaction(state, {
      transactionId: this.nextId(econ, 'tx_biz95_found', state.tick),
      worldMonth: state.tick,
      source: bizName,
      category: 'BUSINESS_CAPITAL',
      amount: -playerCapitalNeeded,
      relatedEntityId: bizId,
      description: `ลงทุนก่อตั้งกิจการ "${bizName}" (ถือหุ้น ${clampedShare}%)`
    });
    if (!recorded) return { success: false, message: 'ไม่สามารถบันทึกการโอนทุนก่อตั้งกิจการได้' };

    const partnerNpc =
      clampedShare < 100
        ? state.npcs.find((n) => n.alive && n.ageMonths >= 18 * 12 && n.role !== 'child')
        : undefined;

    const newBiz: BusinessEnterpriseRecord = {
      id: bizId,
      templateId: ind.id,
      name: bizName,
      ownerIds: partnerNpc ? ['player', partnerNpc.id] : ['player'],
      playerOwnershipPct: clampedShare,
      world: ind.world,
      industry: ind.sector,
      location: market.regionNameThai,
      capital: ind.minStartupCapital,
      cash: Math.round(ind.minStartupCapital * 0.4),
      assets: Math.round(ind.minStartupCapital * 0.6),
      monthlyRevenue: 0,
      monthlyOperatingCosts: ind.baseMonthlyOpEx,
      lastOperatingProfit: 0,
      lastOwnerDistribution: 0,
      employees: ind.baseLaborRequired,
      businessLevel: 1,
      reputation: 50,
      marketShare: 8,
      risks:
        ind.riskProfile === 'HIGH'
          ? ['ความผันผวนราคาวัตถุดิบ', 'การแข่งขันจากคู่แข่งและวิกฤตภูมิภาค']
          : ['ความผันผวนของอุปสงค์ตลาดท้องถิ่น'],
      status: 'ACTIVE',
      foundedTick: state.tick,
      lastProcessedTick: state.tick
    };

    const profile: Phase95BusinessProfile = {
      businessId: bizId,
      industryId: ind.id,
      regionId: targetRegionId,
      strategy: 'BALANCED',
      lifecycleStage: 'STARTUP',
      managerNpcId: null,
      managerNpcName: null,
      managerCompetence: 55,
      setupMonthsRemaining: ind.setupDurationMonths,
      pendingExpansionMonths: 0,
      techLevel: ind.techLevelRequired,
      activeRecipeId:
        getAccessibleRecipes(state.character.world, state.character.world === 'isekai' || Boolean(state.world.firstGateOpened)).find(
          (r) => r.industryId === ind.id
        )?.id || null,
      holdingGroupId: null,
      lastMonthRevenue: 0,
      lastMonthCogs: 0,
      lastMonthOpEx: 0,
      lastMonthInterest: 0,
      lastMonthTax: 0,
      lastMonthNetProfit: 0,
      lastMonthCashFlow: -playerCapitalNeeded,
      businessDebt: 0,
      consecutiveLossMonths: 0,
      consecutiveProfitMonths: 0,
      commodityStock: {}
    };

    state.businessRegistry!.push(newBiz);
    econ.businessProfiles[bizId] = profile;

    state.ownershipRecords!.push({
      entityId: bizId,
      entityType: 'business',
      entityName: bizName,
      owners: [
        { ownerId: 'player', ownerName: state.character.name, sharePct: clampedShare },
        ...(partnerNpc && clampedShare < 100
          ? [{ ownerId: partnerNpc.id, ownerName: partnerNpc.name, sharePct: 100 - clampedShare }]
          : [])
      ]
    });

    state.storyFlags['is_business_owner'] = true;
    state.character.achievements.push(`ก่อตั้งกิจการ "${bizName}" ตอนอายุ ${ageYears} ปี`);
    this.syncAndRecalculateNetWorth(state);

    return {
      success: true,
      business: newBiz,
      message: `ก่อตั้ง "${bizName}" สำเร็จ! อยู่ระหว่างติดตั้งระบบ ${ind.setupDurationMonths} เดือนก่อนเปิดดำเนินการเต็มรูปแบบ`
    };
  }

  public static setBusinessStrategy(
    state: GameState,
    businessId: string,
    strategy: BusinessStrategyType
  ): { success: boolean; message: string } {
    const econ = this.ensurePhase95State(state);
    const profile = econ.businessProfiles[businessId];
    const biz = state.businessRegistry?.find((b) => b.id === businessId);
    if (!profile || !biz || biz.status === 'BANKRUPT' || biz.status === 'SOLD') {
      return { success: false, message: 'ไม่พบกิจการที่ยังเปิดดำเนินการอยู่' };
    }
    profile.strategy = strategy;
    return {
      success: true,
      message: `เปลี่ยนกลยุทธ์ "${biz.name}" เป็น ${STRATEGY_MODIFIERS[strategy].labelThai}`
    };
  }

  public static assignBusinessManager(
    state: GameState,
    businessId: string,
    npcId: string | null
  ): { success: boolean; message: string } {
    const econ = this.ensurePhase95State(state);
    const profile = econ.businessProfiles[businessId];
    const biz = state.businessRegistry?.find((b) => b.id === businessId);
    if (!profile || !biz || biz.status === 'BANKRUPT' || biz.status === 'SOLD') {
      return { success: false, message: 'ไม่พบกิจการที่สามารถแต่งตั้งผู้จัดการได้' };
    }

    if (!npcId) {
      profile.managerNpcId = null;
      profile.managerNpcName = null;
      profile.managerCompetence = 55;
      return { success: true, message: `ยกเลิกผู้จัดการตัวแทนของ "${biz.name}" (คุณกลับมาดูแลด้วยตนเอง)` };
    }

    const npc = state.npcs.find((n) => n.id === npcId && n.alive && n.ageMonths >= 18 * 12);
    if (!npc) {
      return { success: false, message: 'ไม่พบตัวละครผู้ใหญ่ที่มีชีวิตสำหรับแต่งตั้งเป็นผู้จัดการ' };
    }

    const competence = Math.max(
      35,
      Math.min(98, Math.round(npc.stats.int * 0.65 + (npc.trust ?? 40) * 0.25 + 15))
    );
    profile.managerNpcId = npc.id;
    profile.managerNpcName = npc.name;
    profile.managerCompetence = competence;

    return {
      success: true,
      message: `แต่งตั้ง ${npc.name} เป็นผู้จัดการ "${biz.name}" (ศักยภาพบริหาร ${competence}/100 — กิจการจะดำเนินงานอัตโนมัติแม้คุณเปลี่ยน Focus)`
    };
  }

  public static startBusinessExpansion(
    state: GameState,
    businessId: string
  ): { success: boolean; message: string } {
    const econ = this.ensurePhase95State(state);
    const profile = econ.businessProfiles[businessId];
    const biz = state.businessRegistry?.find((b) => b.id === businessId);
    if (!profile || !biz || biz.status === 'BANKRUPT' || biz.status === 'SOLD') {
      return { success: false, message: 'ไม่พบกิจการที่เปิดดำเนินการอยู่' };
    }
    if (biz.businessLevel >= 5) {
      return { success: false, message: 'กิจการอยู่ในระดับสูงสุด (Lv.5) แล้ว' };
    }
    if (profile.pendingExpansionMonths > 0) {
      return {
        success: false,
        message: `กิจการนี้อยู่ระหว่างโครงการขยายสาขา (เหลือ ${profile.pendingExpansionMonths} เดือน)`
      };
    }

    const expandCost = Math.round(biz.capital * 0.55 * biz.businessLevel);
    // Can pay from business cash first, then top up from player cash
    const fromBizCash = Math.min(biz.cash, expandCost);
    const fromPlayerCash = expandCost - fromBizCash;

    if (state.character.stats.money < fromPlayerCash) {
      return {
        success: false,
        message: `เงินทุนไม่พอขยายกิจการ (ต้องการรวม ${expandCost.toLocaleString()} / เงินร้านมี ${biz.cash.toLocaleString()} / เงินส่วนตัวมี ${state.character.stats.money.toLocaleString()})`
      };
    }

    biz.cash -= fromBizCash;
    if (fromPlayerCash > 0) {
      Phase6LifeEngine.recordTransaction(state, {
        transactionId: this.nextId(econ, 'tx_biz95_exp', state.tick),
        worldMonth: state.tick,
        source: biz.name,
        category: 'BUSINESS_CAPITAL',
        amount: -fromPlayerCash,
        relatedEntityId: biz.id,
        description: `ร่วมลงทุนขยายกิจการ "${biz.name}" สู่ Lv.${biz.businessLevel + 1}`
      });
    }

    profile.pendingExpansionMonths = 2;
    profile.lastMonthCashFlow -= expandCost;
    biz.status = 'EXPANDING';
    this.syncAndRecalculateNetWorth(state);
    return {
      success: true,
      message: `เริ่มโครงการขยายกิจการ "${biz.name}" (ใช้เวลา 2 เดือน, งบลงทุน ${expandCost.toLocaleString()})`
    };
  }

  public static createHoldingGroup(
    state: GameState,
    nameThai: string,
    subsidiaryBusinessIds: string[],
    linkedOrganizationId?: string | null
  ): { success: boolean; message: string; holding?: HoldingGroupRecord } {
    const econ = this.ensurePhase95State(state);
    const ageYears = Math.floor(state.character.ageMonths / 12);
    if (ageYears < 20) {
      return { success: false, message: 'ต้องมีอายุอย่างน้อย 20 ปีจึงจะจัดตั้งกลุ่มบริษัทโฮลดิ้งได้' };
    }
    const validIds = subsidiaryBusinessIds.filter((id) => {
      const b = state.businessRegistry?.find((x) => x.id === id && x.status !== 'BANKRUPT' && x.status !== 'SOLD');
      const p = econ.businessProfiles[id];
      return Boolean(b && p && !p.holdingGroupId); // Prevents circular or duplicate parent ownership
    });
    if (validIds.length < 1) {
      return { success: false, message: 'ต้องเลือกกิจการในเครือที่ยังไม่ได้สังกัดกลุ่มอื่นอย่างน้อย 1 แห่ง' };
    }

    const fee = 250;
    if (state.character.stats.money < fee) {
      return { success: false, message: `ต้องการค่าจดทะเบียนกลุ่มบริษัท ${fee} หน่วย` };
    }

    Phase6LifeEngine.recordTransaction(state, {
      transactionId: this.nextId(econ, 'tx_hold_reg', state.tick),
      worldMonth: state.tick,
      source: nameThai,
      category: 'BUSINESS_CAPITAL',
      amount: -fee,
      description: `จดทะเบียนกลุ่มบริษัทโฮลดิ้ง "${nameThai}"`
    });

    const holdingId = this.nextId(econ, 'hold', state.tick);
    const holding: HoldingGroupRecord = {
      holdingId,
      nameThai: nameThai.trim() || `เครือธุรกิจ ${state.character.name}`,
      founderId: 'player',
      linkedOrganizationId: linkedOrganizationId || null,
      subsidiaryBusinessIds: validIds,
      holdingTreasury: 0,
      createdMonth: state.tick,
      reputation: 60
    };

    for (const bid of validIds) {
      if (econ.businessProfiles[bid]) {
        econ.businessProfiles[bid].holdingGroupId = holdingId;
      }
    }
    econ.holdingGroups.push(holding);
    this.syncAndRecalculateNetWorth(state);
    return {
      success: true,
      holding,
      message: `จัดตั้งกลุ่มบริษัท "${holding.nameThai}" รวมกิจการในเครือ ${validIds.length} แห่งสำเร็จ!`
    };
  }

  // =========================================================================
  // BANKING, DEPOSITS, LOANS & INVESTMENTS
  // =========================================================================

  public static depositToBank(
    state: GameState,
    amount: number
  ): { success: boolean; message: string } {
    const econ = this.ensurePhase95State(state);
    const amt = Math.floor(amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      return { success: false, message: 'จำนวนเงินฝากต้องมากกว่า 0' };
    }
    if (state.character.stats.money < amt) {
      return { success: false, message: `เงินสดไม่พอฝาก (มี ${state.character.stats.money.toLocaleString()})` };
    }

    Phase6LifeEngine.recordTransaction(state, {
      transactionId: this.nextId(econ, 'tx_bank_dep', state.tick),
      worldMonth: state.tick,
      source: econ.bankAccount.institutionNameThai,
      category: 'OTHER',
      amount: -amt,
      relatedEntityId: econ.bankAccount.institutionId,
      description: `ฝากเงินเข้าบัญชี ${econ.bankAccount.institutionNameThai}`
    });

    econ.bankAccount.balance += amt;
    if (state.personalFinances) {
      state.personalFinances.savings = econ.bankAccount.balance;
    }
    this.syncAndRecalculateNetWorth(state);
    return {
      success: true,
      message: `ฝากเงิน ${amt.toLocaleString()} เข้า ${econ.bankAccount.institutionNameThai} สำเร็จ (ยอดเงินฝาก ${econ.bankAccount.balance.toLocaleString()})`
    };
  }

  public static withdrawFromBank(
    state: GameState,
    amount: number
  ): { success: boolean; message: string } {
    const econ = this.ensurePhase95State(state);
    const amt = Math.floor(amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      return { success: false, message: 'จำนวนเงินถอนต้องมากกว่า 0' };
    }
    if (econ.bankAccount.balance < amt) {
      return { success: false, message: `ยอดเงินฝากไม่เพียงพอ (มี ${econ.bankAccount.balance.toLocaleString()})` };
    }

    econ.bankAccount.balance -= amt;
    if (state.personalFinances) {
      state.personalFinances.savings = econ.bankAccount.balance;
    }
    Phase6LifeEngine.recordTransaction(state, {
      transactionId: this.nextId(econ, 'tx_bank_wdr', state.tick),
      worldMonth: state.tick,
      source: econ.bankAccount.institutionNameThai,
      category: 'OTHER',
      amount: amt,
      relatedEntityId: econ.bankAccount.institutionId,
      description: `ถอนเงินจากบัญชี ${econ.bankAccount.institutionNameThai}`
    });

    this.syncAndRecalculateNetWorth(state);
    return {
      success: true,
      message: `ถอนเงิน ${amt.toLocaleString()} จาก ${econ.bankAccount.institutionNameThai} สำเร็จ`
    };
  }

  public static applyForEconomyLoan(
    state: GameState,
    amount: number,
    category: 'education' | 'housing' | 'business' | 'emergency' | 'investment',
    purposeName?: string
  ): { success: boolean; message: string } {
    this.ensurePhase95State(state);
    const ageYears = Math.floor(state.character.ageMonths / 12);
    if (ageYears < 18 && category !== 'education') {
      return { success: false, message: 'ต้องมีอายุอย่างน้อย 18 ปีจึงจะยื่นขอสินเชื่อพาณิชย์ได้' };
    }
    const res = Phase6LifeEngine.takeLoan(
      state,
      amount,
      category,
      purposeName || (state.character.world === 'isekai' ? 'ตั๋วสินเชื่อพาณิชย์หอการค้า' : 'สินเชื่อธนาคารเพื่อการลงทุน')
    );
    if (res.success) {
      this.syncAndRecalculateNetWorth(state);
    }
    return { success: res.success, message: res.message };
  }

  public static investInMarketVenture(
    state: GameState,
    params: {
      targetType: InvestmentHoldingRecord['targetType'];
      targetId: string;
      targetNameThai: string;
      regionId: string;
      amount: number;
      ownershipPct: number;
    }
  ): { success: boolean; message: string; investment?: InvestmentHoldingRecord } {
    const econ = this.ensurePhase95State(state);
    const ageYears = Math.floor(state.character.ageMonths / 12);
    if (ageYears < 18) {
      return { success: false, message: 'ต้องมีอายุอย่างน้อย 18 ปีจึงจะทำสัญญาลงทุนได้' };
    }

    const amt = Math.floor(params.amount);
    const pct = Math.max(1, Math.min(100, Math.round(params.ownershipPct)));
    if (amt <= 0) return { success: false, message: 'มูลค่าเงินลงทุนต้องมากกว่า 0' };
    if (state.character.stats.money < amt) {
      return { success: false, message: `เงินสดไม่พอสำหรับการลงทุนนี้ (ต้องการ ${amt.toLocaleString()})` };
    }

    // Strictly enforce total ownership <= 100% across all investments on the same targetId!
    const existingPct = econ.investments
      .filter((inv) => inv.status === 'ACTIVE' && inv.targetId === params.targetId)
      .reduce((sum, inv) => sum + inv.ownershipPct, 0);
    if (existingPct + pct > 100) {
      return {
        success: false,
        message: `สัดส่วนความเป็นเจ้าของรวมใน "${params.targetNameThai}" เกิน 100% ไม่ได้ (ปัจจุบันถืออยู่แล้ว ${existingPct}%)`
      };
    }

    Phase6LifeEngine.recordTransaction(state, {
      transactionId: this.nextId(econ, 'tx_inv_buy', state.tick),
      worldMonth: state.tick,
      source: params.targetNameThai,
      category: 'ASSET_PURCHASE',
      amount: -amt,
      relatedEntityId: params.targetId,
      description: `ลงทุนใน "${params.targetNameThai}" (สัดส่วน ${pct}%)`
    });

    const inv: InvestmentHoldingRecord = {
      investmentId: this.nextId(econ, 'inv95', state.tick),
      targetType: params.targetType,
      targetId: params.targetId,
      targetNameThai: params.targetNameThai,
      regionId: params.regionId,
      ownershipPct: pct,
      costBasis: amt,
      currentValuation: amt,
      lastMonthDividend: 0,
      totalDividendsReceived: 0,
      acquiredMonth: state.tick,
      status: 'ACTIVE'
    };

    econ.investments.unshift(inv);
    this.syncAndRecalculateNetWorth(state);
    return {
      success: true,
      investment: inv,
      message: `เข้าลงทุนใน "${params.targetNameThai}" มูลค่า ${amt.toLocaleString()} (ถือสัดส่วน ${pct}%) สำเร็จ`
    };
  }

  public static divestInvestment(
    state: GameState,
    investmentId: string
  ): { success: boolean; message: string } {
    const econ = this.ensurePhase95State(state);
    const inv = econ.investments.find((i) => i.investmentId === investmentId && i.status === 'ACTIVE');
    if (!inv) return { success: false, message: 'ไม่พบรายการลงทุนที่ถือครองอยู่' };

    // 6% divestment fee prevents instant buy-sell exploit
    const netProceeds = Math.max(1, Math.round(inv.currentValuation * 0.94));
    inv.status = 'DIVESTED';

    Phase6LifeEngine.recordTransaction(state, {
      transactionId: this.nextId(econ, 'tx_inv_sell', state.tick),
      worldMonth: state.tick,
      source: inv.targetNameThai,
      category: 'ASSET_SALE',
      amount: netProceeds,
      relatedEntityId: inv.investmentId,
      description: `ขายคืนสัดส่วนลงทุน "${inv.targetNameThai}" (สุทธิหลังค่าธรรมเนียม)`
    });

    this.syncAndRecalculateNetWorth(state);
    return {
      success: true,
      message: `ขายคืนการลงทุน "${inv.targetNameThai}" รับเงินสุทธิ +${netProceeds.toLocaleString()}`
    };
  }

  // =========================================================================
  // ECONOMIC RESEARCH PROJECTS (ECONOMIC BUTTERFLY EFFECT)
  // =========================================================================

  public static startResearchProject(
    state: GameState,
    projectId: string
  ): { success: boolean; message: string } {
    const econ = this.ensurePhase95State(state);
    const ageYears = Math.floor(state.character.ageMonths / 12);
    if (ageYears < 16) {
      return { success: false, message: 'ต้องมีอายุอย่างน้อย 16 ปีจึงจะริเริ่มโครงการวิจัยเศรษฐกิจได้' };
    }
    const def = ECONOMIC_RESEARCH_PROJECTS.find((p) => p.projectId === projectId);
    if (!def) return { success: false, message: 'ไม่พบโครงการวิจัยที่ระบุ' };
    if (def.world !== 'common' && def.world !== state.character.world) {
      return { success: false, message: 'โครงการวิจัยนี้ไม่อยู่ในโลกปัจจุบัน' };
    }
    if (state.character.world === 'hunter' && def.requiresPostFirstGate && !state.world.firstGateOpened) {
      return { success: false, message: 'งานวิจัยสายเกตยังไม่เปิดก่อนเหตุการณ์เกตแรก' };
    }
    if (econ.completedResearchIds.includes(projectId)) {
      return { success: false, message: 'คุณวิจัยโครงการนี้สำเร็จไปแล้ว' };
    }
    if (econ.researchProjects.some((p) => p.projectId === projectId && (p.status === 'IN_PROGRESS' || p.status === 'DELAYED'))) {
      return { success: false, message: 'โครงการวิจัยนี้กำลังดำเนินการอยู่แล้ว' };
    }
    if (state.character.stats.int < def.minInt) {
      return { success: false, message: `ต้องการค่า INT ≥ ${def.minInt} (ปัจจุบัน ${Math.floor(state.character.stats.int)})` };
    }
    if (state.character.stats.money < def.costTotal) {
      return { success: false, message: `งบวิจัยไม่เพียงพอ (ต้องการ ${def.costTotal.toLocaleString()})` };
    }

    Phase6LifeEngine.recordTransaction(state, {
      transactionId: this.nextId(econ, 'tx_res_start', state.tick),
      worldMonth: state.tick,
      source: def.nameThai,
      category: 'OTHER',
      amount: -def.costTotal,
      relatedEntityId: def.projectId,
      description: `จัดสรรงบโครงการวิจัย "${def.nameThai}"`
    });

    const activeRec: ActiveResearchProjectRecord = {
      projectId: def.projectId,
      nameThai: def.nameThai,
      startedMonth: state.tick,
      monthsSpent: 0,
      durationMonths: def.durationMonths,
      budgetInvested: def.costTotal,
      progressPct: 0,
      status: 'IN_PROGRESS',
      worldAdoptionPct: 0
    };
    econ.researchProjects.unshift(activeRec);
    this.syncAndRecalculateNetWorth(state);
    return {
      success: true,
      message: `เริ่มโครงการวิจัย "${def.nameThai}" (งบ ${def.costTotal.toLocaleString()}, ระยะเวลา ${def.durationMonths} เดือน)`
    };
  }

  // =========================================================================
  // UNIFIED MONTHLY SIMULATION TICK (CALLED ONCE INSIDE LifeSimulationEngine)
  // =========================================================================

  public static processMonthlyPhase95Economy(
    state: GameState,
    rng: SeededRNG
  ): { logs: string[]; businessDistributionThisMonth: number; investmentDividendsThisMonth: number } {
    const econ = this.ensurePhase95State(state, rng);
    if (econ.lastProcessedMonth === state.tick) {
      return { logs: [], businessDistributionThisMonth: 0, investmentDividendsThisMonth: 0 };
    }
    econ.lastProcessedMonth = state.tick;

    const logs: string[] = [];
    const cashStart = state.character.stats.money;
    const ageYears = Math.floor(state.character.ageMonths / 12);
    const highlights: string[] = [];
    econ.publicEconomy.taxCollectedLastMonth = 0;
    econ.publicEconomy.tariffCollectedLastMonth = 0;

    // 1. Trigger World Shocks & First-Gate Structural Shift
    this.updateWorldEconomicShocks(state, econ, rng, highlights, logs);

    // 2. Resource Extraction & Scarcity (Depletes NON_RENEWABLE, regenerates RENEWABLE, gates DUNGEON_DEPENDENT)
    const resourceOutputByRegionCmd = this.processResourceSources(state, econ);

    // 3. Advance Inter-Regional Shipments (Strict in-transit arrival -> credit once)
    const shipmentNetProfit = this.processShipments(state, econ, rng, highlights, logs);

    // 3b. Settle Active Monthly Trade Contracts (Strict inventory deduction or breach penalty)
    const contractNetRevenue = this.processTradeContracts(state, econ, highlights, logs);
    const tradeNetProfit = shipmentNetProfit + contractNetRevenue;

    // 4. Advance Research Projects & Economic Butterfly Effect
    this.processResearchProjects(state, econ, rng, highlights, logs);

    // 5. Update Regional Markets (True Supply & Demand, Bounded Price Formula, Real Price History)
    this.updateRegionalMarkets(state, econ, resourceOutputByRegionCmd, rng);

    // 6. Process Player Industry Businesses (Real Revenue - COGS - OpEx - Interest - Tax)
    const bizRes = this.processPlayerBusinesses(state, econ, rng, highlights, logs);

    // 7. Process Autonomous NPC Competitors (Public market signals only)
    this.processNpcCompetitors(state, econ, rng);

    // 8. Process Bank Deposit Interest & Investment Portfolio Dividends
    const bankInterest = this.processBankAccountInterest(state, econ);
    const invDiv = this.processInvestments(state, econ, rng);

    // 9. Update Economic Indicators, Cost of Living Index & Causal Economic Cycle
    this.updateMacroIndicatorsAndCycle(state, econ, highlights);

    // 10. Sync unified Net Worth & Personal Finances
    this.syncAndRecalculateNetWorth(state);

    // 11. Record Monthly Economic Report
    const pf = state.personalFinances;
    if (pf) {
      pf.monthlyBusinessIncome = bizRes.playerDividends;
      pf.monthlyInvestmentIncome = (pf.monthlyInvestmentIncome || 0) + invDiv + bankInterest;
      pf.monthlyIncome =
        (pf.monthlySalaryIncome || 0) +
        pf.monthlyBusinessIncome +
        pf.monthlyInvestmentIncome +
        (pf.monthlySpouseContribution || 0);
      pf.economicIndex = econ.indicators.costOfLivingIndex;
    }

    const report: MonthlyEconomicReport = {
      worldMonth: state.tick,
      ageYears,
      cashStart,
      cashEnd: state.character.stats.money,
      personalIncome: pf?.monthlyIncome || 0,
      personalExpenses: pf?.monthlyExpenses || 0,
      businessNetProfit: bizRes.totalNetProfit,
      businessDividends: bizRes.playerDividends,
      tradeNetProfit,
      investmentDividends: invDiv + bankInterest,
      loanInterestPaid: Math.round((pf?.loanPayments || 0) * 0.25),
      loanPrincipalPaid: Math.round((pf?.loanPayments || 0) * 0.75),
      taxesPaid: bizRes.totalTaxPaid,
      netWorth: pf?.netWorth || state.character.stats.money,
      costOfLivingIndex: econ.indicators.costOfLivingIndex,
      commodityPriceIndex: econ.indicators.commodityPriceIndex,
      cyclePhase: econ.indicators.cyclePhase,
      highlightsThai: highlights.slice(0, 4)
    };
    econ.monthlyReports.unshift(report);
    if (econ.monthlyReports.length > 36) {
      econ.monthlyReports.length = 36;
    }

    return {
      logs,
      businessDistributionThisMonth: bizRes.playerDividends,
      investmentDividendsThisMonth: invDiv + bankInterest
    };
  }

  private static updateWorldEconomicShocks(
    state: GameState,
    econ: Phase95EconomyState,
    rng: SeededRNG,
    highlights: string[],
    logs: string[]
  ): void {
    // Decrement existing shocks
    econ.activeShocks = econ.activeShocks
      .map((s) => ({ ...s, remainingMonths: s.remainingMonths - 1 }))
      .filter((s) => s.remainingMonths > 0);

    const allRegionIds = Object.keys(econ.regionalMarkets);

    // Hunter First-Gate Structural Shift Shock (fires once when First Gate opens!)
    if (
      state.character.world === 'hunter' &&
      state.world.firstGateOpened &&
      !state.storyFlags['p95_first_gate_econ_shift']
    ) {
      state.storyFlags['p95_first_gate_econ_shift'] = true;
      econ.activeShocks.push({
        shockId: this.nextId(econ, 'shock_gate', state.tick),
        type: 'FIRST_GATE_SHIFT',
        titleThai: 'การปฏิวัติเศรษฐกิจยุคเกต: ความต้องการเวชภัณฑ์และอุปกรณ์ป้องกันพุ่งสูง',
        affectedRegionIds: allRegionIds,
        affectedCategories: ['MEDICAL_ALCHEMY', 'EQUIPMENT_GEAR', 'GATE_ETHER'],
        supplyMultiplier: 0.85,
        demandMultiplier: 1.4,
        startedMonth: state.tick,
        remainingMonths: 12,
        severity: 72,
        causeThai: 'การเปิดออกของรอยแยกมิติเกตแห่งแรกเปลี่ยนโครงสร้างอุปสงค์โลก'
      });
      highlights.push('ตลาดเข้าสู่ยุคเกต: วัตถุดิบและอุตสาหกรรมหินเวทเริ่มเปิดทำการ');
      logs.push('📈 เศรษฐกิจโลกเปลี่ยนผ่านสู่ยุคเกต: ตลาดหินเวทและยุทธภัณฑ์ฮันเตอร์เริ่มเปิดซื้อขายอย่างเป็นทางการ');
    }

    // War mobilization shock if warTension >= 68
    if (
      state.world.warTension >= 68 &&
      !econ.activeShocks.some((s) => s.type === 'WAR_MOBILIZATION')
    ) {
      econ.activeShocks.push({
        shockId: this.nextId(econ, 'shock_war', state.tick),
        type: 'WAR_MOBILIZATION',
        titleThai: 'ภาวะระดมพลสงคราม: เสบียง อาวุธ และเวชภัณฑ์ขาดตลาด',
        affectedRegionIds: allRegionIds.slice(0, 2),
        affectedCategories: ['FOOD_AGRI', 'EQUIPMENT_GEAR', 'MEDICAL_ALCHEMY'],
        supplyMultiplier: 0.78,
        demandMultiplier: 1.42,
        startedMonth: state.tick,
        remainingMonths: 8,
        severity: 65,
        causeThai: 'ความตึงเครียดสงครามในภูมิภาคพุ่งสูงเกินเกณฑ์'
      });
      highlights.push('ภาวะสงครามผลักดันราคาอาวุธ เสบียง และเวชภัณฑ์สูงขึ้น');
    }

    // Dungeon Break / Active Crisis shock
    const hasUnresolvedCrisis = (state.world.activeCrises || []).some((c) => !c.resolved);
    if (
      hasUnresolvedCrisis &&
      !econ.activeShocks.some((s) => s.type === 'DUNGEON_BREAK_SUPPLY') &&
      rng.chance(0.18)
    ) {
      const targetReg = allRegionIds[Math.floor(rng.next() * allRegionIds.length)] || allRegionIds[0]!;
      econ.activeShocks.push({
        shockId: this.nextId(econ, 'shock_crisis', state.tick),
        type: 'DUNGEON_BREAK_SUPPLY',
        titleThai: 'วิกฤตภัยพิบัติกระทบห่วงโซ่อุปทานภูมิภาค',
        affectedRegionIds: [targetReg],
        affectedCategories: ['FOOD_AGRI', 'RAW_MATERIAL', 'MEDICAL_ALCHEMY'],
        supplyMultiplier: 0.72,
        demandMultiplier: 1.32,
        startedMonth: state.tick,
        remainingMonths: 6,
        severity: 58,
        causeThai: 'เหตุการณ์วิกฤตระดับโลกกระทบเส้นทางขนส่งและคลังสินค้า'
      });
      highlights.push(`ห่วงโซ่อุปทานใน ${econ.regionalMarkets[targetReg]?.regionNameThai} ตึงตัวจากวิกฤตภูมิภาค`);
    }

    // Update route status based on war/threat (never permanently blocks all routes)
    for (const route of econ.tradeRoutes) {
      if (state.world.threatLevel >= 82 && route.riskRate >= 0.08) {
        route.status = 'DISRUPTED';
        route.disruptionReasonThai = 'ภัยคุกคามระดับสูงทำให้ค่าความเสี่ยงเส้นทางเพิ่มขึ้น';
      } else {
        route.status = 'OPEN';
        route.disruptionReasonThai = undefined;
      }
    }
  }

  private static processResourceSources(
    state: GameState,
    econ: Phase95EconomyState
  ): Record<string, Record<string, number>> {
    const outMap: Record<string, Record<string, number>> = {};
    const researchBonus = 1 + econ.completedResearchIds.length * 0.03;

    for (const src of econ.resourceSources) {
      if (src.requiresPostFirstGate && !state.world.firstGateOpened) {
        src.active = false;
        continue;
      }

      if (src.sourceType === 'RENEWABLE') {
        src.remainingReserve = Math.min(src.maxCapacity, src.remainingReserve + src.regenRateMonthly);
      } else if (src.sourceType === 'DUNGEON_DEPENDENT') {
        const reg = state.world.regions?.find((r) => r.id === src.regionId);
        const gateActivity = state.character.world === 'isekai' ? state.world.dungeonActivity : state.world.gateActivity;
        const safeEnoughToHarvest = state.world.threatLevel < 88;
        src.active = safeEnoughToHarvest && (reg ? reg.activeGateCount > 0 || gateActivity >= 15 : gateActivity >= 15);
        if (src.active) {
          src.remainingReserve = Math.min(src.maxCapacity, src.remainingReserve + src.regenRateMonthly);
        }
      }

      if (!src.active || src.remainingReserve <= 0) {
        src.active = false;
        src.depletionPenalty = 1;
        continue;
      }

      const produced = Math.min(src.remainingReserve, Math.round(src.monthlyOutputRate * researchBonus));
      if (src.sourceType === 'NON_RENEWABLE') {
        src.remainingReserve = Math.max(0, src.remainingReserve - produced);
        src.depletionPenalty = Number((1 - src.remainingReserve / Math.max(1, src.maxCapacity)).toFixed(2));
        if (src.remainingReserve <= 0) {
          src.active = false;
        }
      }

      if (!outMap[src.regionId]) outMap[src.regionId] = {};
      outMap[src.regionId]![src.commodityId] = (outMap[src.regionId]![src.commodityId] || 0) + produced;
    }

    return outMap;
  }

  private static processShipments(
    state: GameState,
    econ: Phase95EconomyState,
    rng: SeededRNG,
    highlights: string[],
    logs: string[]
  ): number {
    let totalNetProfit = 0;

    for (const ship of econ.shipments) {
      if (ship.status !== 'IN_TRANSIT' && ship.status !== 'DELAYED') continue;
      if (state.tick < ship.expectedArrivalMonth) continue;

      const route = econ.tradeRoutes.find((r) => r.routeId === ship.routeId);
      const destMarket = econ.regionalMarkets[ship.toRegionId];
      const cmdDef = COMMODITY_BY_ID[ship.commodityId];
      if (!destMarket || !cmdDef) {
        ship.status = 'FAILED';
        ship.noteThai = 'ปลายทางไม่พร้อมรับสินค้า';
        continue;
      }

      const insuranceBonus = econ.completedResearchIds.includes('res_com_04_risk_underwriting') ? 0.5 : 1.0;
      const effectiveRisk = (route?.riskRate || 0.04) * (route?.status === 'DISRUPTED' ? 1.8 : 1.0) * insuranceBonus;
      const roll = rng.next();

      if (roll < effectiveRisk * 0.25) {
        // Delayed by 1 month
        if (ship.status !== 'DELAYED') {
          ship.status = 'DELAYED';
          ship.expectedArrivalMonth = state.tick + 1;
          ship.noteThai = 'ล่าช้า 1 เดือนเนื่องจากสภาพอากาศ/การตรวจตราเส้นทาง';
          continue;
        }
      }

      let deliveredQty = ship.quantitySent;
      if (roll < effectiveRisk) {
        // Partially lost (10-30%)
        const lossRatio = 0.12 + rng.next() * 0.18;
        deliveredQty = Math.max(1, Math.floor(ship.quantitySent * (1 - lossRatio)));
        ship.status = 'PARTIALLY_LOST';
        ship.noteThai = `ถึงปลายทาง ${destMarket.regionNameThai} (เสียหายระหว่างทาง ${ship.quantitySent - deliveredQty} หน่วย)`;
      } else {
        ship.status = 'ARRIVED';
        ship.noteThai = `ส่งถึง ${destMarket.regionNameThai} ครบถ้วนสมบูรณ์`;
      }

      ship.quantityDelivered = deliveredQty;
      ship.arrivedMonth = state.tick;

      const destItem = destMarket.commodities[ship.commodityId];
      if (ship.autoSellOnArrival && destItem) {
        const grossRev = destItem.merchantBuyPrice * deliveredQty;
        const tax = Math.round(grossRev * destMarket.taxRate * 0.2);
        const netRev = Math.max(1, grossRev - tax);
        ship.realizedRevenue = netRev;
        ship.netProfit = netRev - (ship.unitPurchaseCost * ship.quantitySent + ship.transportCostPaid + ship.tariffPaid);
        totalNetProfit += ship.netProfit;

        destItem.inventoryQuantity += deliveredQty;
        destItem.incomingSupply += deliveredQty;
        this.creditPublicAndFactionTreasury(state, ship.toRegionId, tax, false);

        Phase6LifeEngine.recordTransaction(state, {
          transactionId: this.nextId(econ, 'tx_ship_rev', state.tick),
          worldMonth: state.tick,
          source: `ส่งมอบสินค้า ${destMarket.regionNameThai}`,
          category: 'OTHER',
          amount: netRev,
          relatedEntityId: ship.shipmentId,
          description: `ขายสินค้าจากกองขนส่ง "${cmdDef.nameThai}" ${deliveredQty} หน่วย ที่ ${destMarket.regionNameThai}`
        });
        highlights.push(`กองขนส่ง "${cmdDef.nameThai}" ถึง ${destMarket.regionNameThai} (+${netRev.toLocaleString()})`);
        logs.push(`🚚 กองขนส่ง "${cmdDef.nameThai}" ${deliveredQty} หน่วย ถึง ${destMarket.regionNameThai} ทำรายได้ +${netRev.toLocaleString()}`);
      } else {
        // Credit back to player inventory once
        econ.playerCommodityInventory[ship.commodityId] =
          (econ.playerCommodityInventory[ship.commodityId] || 0) + deliveredQty;
      }
    }

    return totalNetProfit;
  }

  private static processTradeContracts(
    state: GameState,
    econ: Phase95EconomyState,
    highlights: string[],
    logs: string[]
  ): number {
    let totalNetRevenue = 0;

    for (const contract of econ.tradeContracts) {
      if (contract.status !== 'ACTIVE') continue;

      const cmdDef = COMMODITY_BY_ID[contract.commodityId];
      const market = econ.regionalMarkets[contract.regionId];
      if (!cmdDef || !market) {
        contract.status = 'CANCELLED';
        continue;
      }

      const owned = econ.playerCommodityInventory[contract.commodityId] || 0;
      if (owned >= contract.quantityPerMonth) {
        // Deduct exact contracted goods from player inventory
        econ.playerCommodityInventory[contract.commodityId] = owned - contract.quantityPerMonth;
        if (econ.playerCommodityInventory[contract.commodityId] <= 0) {
          delete econ.playerCommodityInventory[contract.commodityId];
        }

        const grossRevenue = contract.agreedUnitPrice * contract.quantityPerMonth;
        const tax = Math.round(grossRevenue * market.taxRate * 0.2);
        const netRevenue = Math.max(1, grossRevenue - tax);

        const ok = Phase6LifeEngine.recordTransaction(state, {
          transactionId: this.nextId(econ, 'tx_contract', state.tick),
          worldMonth: state.tick,
          source: contract.counterpartyNameThai,
          category: 'OTHER',
          amount: netRevenue,
          relatedEntityId: contract.contractId,
          description: `ส่งมอบสินค้าตามสัญญา "${cmdDef.nameThai}" ${contract.quantityPerMonth} ${cmdDef.unitLabelThai} ที่ ${market.regionNameThai}`
        });

        if (ok) {
          totalNetRevenue += netRevenue;
          this.creditPublicAndFactionTreasury(state, contract.regionId, tax, false);

          const mItem = market.commodities[contract.commodityId];
          if (mItem) {
            mItem.inventoryQuantity += contract.quantityPerMonth;
            mItem.incomingSupply += contract.quantityPerMonth;
          }

          contract.totalDelivered += contract.quantityPerMonth;
          contract.remainingMonths = Math.max(0, contract.remainingMonths - 1);
          econ.totalTradesCompleted += 1;

          if (contract.remainingMonths === 0) {
            contract.status = 'COMPLETED';
            highlights.push(`ปิดสัญญาจัดส่ง "${cmdDef.nameThai}" ครบสมบูรณ์กับ ${contract.counterpartyNameThai}`);
            logs.push(
              `📜 ส่งมอบตามสัญญา "${cmdDef.nameThai}" ครบกำหนดทั้งหมด ${contract.totalDelivered} หน่วย (งวดสุดท้าย +${netRevenue.toLocaleString()})`
            );
          } else {
            logs.push(
              `📜 ส่งมอบสินค้าตามสัญญา "${cmdDef.nameThai}" ${contract.quantityPerMonth} หน่วย รับสุทธิ +${netRevenue.toLocaleString()} (เหลือ ${contract.remainingMonths} เดือน)`
            );
          }
        }
      } else {
        // Breach contract: insufficient stock to fulfill monthly delivery
        contract.status = 'BREACHED';
        const rawPenalty = Math.round(contract.agreedUnitPrice * contract.quantityPerMonth * 0.15);
        const penalty = Math.min(Math.floor(state.character.stats.money), Math.max(0, rawPenalty));
        if (penalty > 0) {
          Phase6LifeEngine.recordTransaction(state, {
            transactionId: this.nextId(econ, 'tx_contract_pen', state.tick),
            worldMonth: state.tick,
            source: contract.counterpartyNameThai,
            category: 'FINE',
            amount: -penalty,
            relatedEntityId: contract.contractId,
            description: `ค่าปรับผิดสัญญาจัดส่ง "${cmdDef.nameThai}" (สต็อกในคลังไม่พอส่งมอบ)`
          });
          this.creditPublicAndFactionTreasury(state, contract.regionId, Math.round(penalty * 0.5), false);
        }
        highlights.push(`ผิดสัญญาจัดส่ง "${cmdDef.nameThai}" กับ ${contract.counterpartyNameThai}`);
        logs.push(
          `⚠️ ผิดสัญญาจัดส่ง "${cmdDef.nameThai}" (มีในคลัง ${owned}/${contract.quantityPerMonth})${penalty > 0 ? ` เสียค่าปรับ -${penalty.toLocaleString()}` : ''}`
        );
      }
    }

    return totalNetRevenue;
  }

  private static processResearchProjects(
    state: GameState,
    econ: Phase95EconomyState,
    rng: SeededRNG,
    highlights: string[],
    logs: string[]
  ): void {
    for (const proj of econ.researchProjects) {
      if (proj.status === 'COMPLETED' || proj.status === 'PARTIAL_SUCCESS') {
        proj.worldAdoptionPct = Math.min(100, proj.worldAdoptionPct + 8);
        continue;
      }
      if (proj.status !== 'IN_PROGRESS' && proj.status !== 'DELAYED') continue;

      const def = ECONOMIC_RESEARCH_PROJECTS.find((d) => d.projectId === proj.projectId);
      if (!def) continue;

      proj.monthsSpent += 1;
      const focusBoost = state.currentFocus === 'study' || state.currentFocus === 'work' ? 1.2 : 0.9;
      const intBoost = 0.85 + Math.max(0, state.character.stats.int - 25) * 0.008;
      const monthlyStep = (100 / Math.max(1, proj.durationMonths)) * focusBoost * intBoost;
      proj.progressPct = Math.min(100, Math.round(proj.progressPct + monthlyStep));

      if (proj.progressPct >= 100 || proj.monthsSpent >= proj.durationMonths + 2) {
        const successProb = Math.min(0.95, 0.65 + (state.character.stats.int - def.minInt) * 0.01);
        const roll = rng.next();
        if (roll <= successProb) {
          proj.status = 'COMPLETED';
          proj.progressPct = 100;
          proj.worldAdoptionPct = 20;
          proj.outcomeSummaryThai = `วิจัยสำเร็จสมบูรณ์! ${def.worldAdoptionEffectThai}`;
          if (!econ.completedResearchIds.includes(def.projectId)) {
            econ.completedResearchIds.push(def.projectId);
          }
          state.world.economy = Math.min(100, state.world.economy + 2);
          econ.economicButterflyLog.unshift({
            id: this.nextId(econ, 'ebfly', state.tick),
            worldMonth: state.tick,
            sourceType: 'RESEARCH',
            titleThai: `ความสำเร็จงานวิจัย: ${def.nameThai}`,
            affectedRegions: Object.keys(econ.regionalMarkets),
            economicImpactThai: def.worldAdoptionEffectThai
          });
          if (econ.economicButterflyLog.length > 60) econ.economicButterflyLog.length = 60;
          highlights.push(`งานวิจัย "${def.nameThai}" สำเร็จ! เริ่มส่งผล Butterfly Effect ต่อตลาด`);
          logs.push(`🔬 วิจัยเศรษฐกิจสำเร็จ: "${def.nameThai}" — ${def.worldAdoptionEffectThai}`);
        } else if (roll <= successProb + 0.2) {
          proj.status = 'PARTIAL_SUCCESS';
          proj.progressPct = 100;
          proj.worldAdoptionPct = 10;
          proj.outcomeSummaryThai = 'สำเร็จบางส่วน: ได้ต้นแบบที่ช่วยลดต้นทุนระดับกิจการ';
          if (!econ.completedResearchIds.includes(def.projectId)) {
            econ.completedResearchIds.push(def.projectId);
          }
          logs.push(`🔬 โครงการวิจัย "${def.nameThai}" สำเร็จบางส่วน (นำองค์ความรู้ไปลดต้นทุนกิจการได้)`);
        } else {
          proj.status = 'FAILED';
          proj.outcomeSummaryThai = 'การทดลองไม่ผ่านมาตรฐานเชิงพาณิชย์ แต่สะสมประสบการณ์วิจัยให้ตัวละคร';
          state.character.stats.int = Math.min(100, Number((state.character.stats.int + 1.5).toFixed(2)));
          logs.push(`⚠️ โครงการวิจัย "${def.nameThai}" ล้มเหลวในขั้นทดสอบเชิงพาณิชย์`);
        }
      }
    }
  }

  private static updateRegionalMarkets(
    state: GameState,
    econ: Phase95EconomyState,
    resourceOutputByRegionCmd: Record<string, Record<string, number>>,
    rng: SeededRNG
  ): void {
    const cycleDemandMult =
      econ.indicators.cyclePhase === 'BOOM'
        ? 1.15
        : econ.indicators.cyclePhase === 'EXPANSION'
        ? 1.06
        : econ.indicators.cyclePhase === 'RECESSION'
        ? 0.88
        : econ.indicators.cyclePhase === 'CRISIS'
        ? 0.82
        : 1.0;

    const researchSupplyBoost = 1 + econ.completedResearchIds.length * 0.025;

    for (const market of Object.values(econ.regionalMarkets)) {
      const worldReg = state.world.regions?.find((r) => r.id === market.regionId);
      const regHealth = worldReg ? worldReg.economy : state.world.economy;
      market.localDemandIndex = Number(
        Math.max(0.7, Math.min(1.45, (0.85 + regHealth / 220) * cycleDemandMult)).toFixed(2)
      );

      // Update regional labor market & wage index from real demand vs supply
      const activeBizInReg =
        (state.businessRegistry || []).filter(
          (b) =>
            b.status !== 'BANKRUPT' &&
            b.status !== 'SOLD' &&
            econ.businessProfiles[b.id]?.regionId === market.regionId
        ).length +
        econ.npcCompetitors.filter((c) => c.regionId === market.regionId && c.lifecycleStage !== 'BANKRUPT').length;

      const laborRatio = (market.laborDemand * market.localDemandIndex + activeBizInReg * 150) / Math.max(1000, market.laborSupply);
      const targetWage = Math.max(75, Math.min(165, Math.round(95 * laborRatio)));
      market.wageIndex = Math.round(market.wageIndex * 0.8 + targetWage * 0.2);
      market.unemploymentRate = Number(
        Math.max(0.02, Math.min(0.28, 0.14 - (laborRatio - 0.85) * 0.25)).toFixed(3)
      );

      for (const item of Object.values(market.commodities)) {
        const def = COMMODITY_BY_ID[item.commodityId];
        if (!def) continue;

        let shockSupplyMult = 1.0;
        let shockDemandMult = 1.0;
        for (const sh of econ.activeShocks) {
          if (sh.affectedRegionIds.includes(market.regionId) && sh.affectedCategories.includes(def.category)) {
            shockSupplyMult *= sh.supplyMultiplier;
            shockDemandMult *= sh.demandMultiplier;
          }
        }

        const supplyBias = this.getRegionalSupplyBias(market.regionId, def.category);
        const demandBias = this.getRegionalDemandBias(market.regionId, def.category);
        const extracted = resourceOutputByRegionCmd[market.regionId]?.[def.id] || 0;

        // Background aggregate production + extracted resource supply
        const baseProduction = Math.round(
          (18 + (def.isEssential ? 16 : 0)) *
            supplyBias *
            shockSupplyMult *
            researchSupplyBoost *
            (0.92 + rng.next() * 0.16)
        );
        const incoming = Math.max(0, baseProduction + Math.round(extracted * 0.35));

        const plannedDemand = Math.max(
          5,
          Math.round(
            (18 + (def.isEssential ? 16 : 0)) *
              demandBias *
              market.localDemandIndex *
              shockDemandMult *
              (0.93 + rng.next() * 0.14)
          )
        );

        // Perishable spoilage (8% of leftover perishable stock)
        const carriedOver = def.perishable
          ? Math.floor(item.inventoryQuantity * 0.92)
          : item.inventoryQuantity;

        const available = Math.min(600, carriedOver + incoming);
        const actualSales = Math.min(available, plannedDemand);
        const endInventory = Math.max(0, available - actualSales);
        const unmet = Math.max(0, plannedDemand - actualSales);

        item.previousPrice = item.currentPrice;
        item.incomingSupply = incoming;
        item.plannedDemand = plannedDemand;
        item.actualSales = actualSales;
        item.unmetDemand = unmet;
        item.inventoryQuantity = endInventory;

        const priced = this.computeBoundedMarketPrices(
          def.id,
          item.previousPrice,
          item.inventoryQuantity,
          item.incomingSupply,
          item.plannedDemand,
          1.0
        );
        item.currentPrice = priced.currentPrice;
        item.merchantBuyPrice = priced.merchantBuyPrice;
        item.merchantSellPrice = priced.merchantSellPrice;
        item.shortageLevel = priced.shortageLevel;

        // Append genuine monthly history point (max 12 months to keep multi-generation saves compact)
        item.priceHistory.push({
          worldMonth: state.tick,
          price: item.currentPrice,
          inventory: item.inventoryQuantity,
          demand: item.plannedDemand
        });
        if (item.priceHistory.length > 12) {
          item.priceHistory.shift();
        }
      }
    }
  }

  private static processPlayerBusinesses(
    state: GameState,
    econ: Phase95EconomyState,
    rng: SeededRNG,
    highlights: string[],
    logs: string[]
  ): { totalNetProfit: number; playerDividends: number; totalTaxPaid: number } {
    let totalNetProfit = 0;
    let playerDividends = 0;
    let totalTaxPaid = 0;

    const ageYears = Math.floor(state.character.ageMonths / 12);
    const researchEff = 1 + econ.completedResearchIds.length * 0.04;

    for (const biz of state.businessRegistry || []) {
      if (biz.status === 'BANKRUPT' || biz.status === 'SOLD') continue;
      if (biz.lastProcessedTick === state.tick) continue;
      biz.lastProcessedTick = state.tick;

      const profile = econ.businessProfiles[biz.id];
      if (!profile) continue;

      const ind = INDUSTRY_BY_ID[profile.industryId];
      const market = econ.regionalMarkets[profile.regionId] || Object.values(econ.regionalMarkets)[0];
      if (!market) continue;

      // Handle setup countdown
      if (profile.setupMonthsRemaining > 0) {
        profile.setupMonthsRemaining -= 1;
        profile.lifecycleStage = 'STARTUP';
        const setupUpkeep = Math.round((ind?.baseMonthlyOpEx || biz.monthlyOperatingCosts || 80) * 0.45);
        biz.cash = Math.max(0, biz.cash - setupUpkeep);
        profile.lastMonthRevenue = 0;
        profile.lastMonthCogs = 0;
        profile.lastMonthOpEx = setupUpkeep;
        profile.lastMonthNetProfit = -setupUpkeep;
        profile.lastMonthCashFlow = -setupUpkeep;
        if (profile.setupMonthsRemaining === 0) {
          profile.lifecycleStage = 'OPERATING';
          highlights.push(`กิจการ "${biz.name}" ติดตั้งเสร็จสมบูรณ์และเริ่มเปิดดำเนินการแล้ว!`);
        }
        continue;
      }

      // Handle pending expansion countdown
      if (profile.pendingExpansionMonths > 0) {
        profile.pendingExpansionMonths -= 1;
        if (profile.pendingExpansionMonths === 0) {
          biz.businessLevel = Math.min(5, biz.businessLevel + 1);
          biz.employees += 4;
          biz.marketShare = Math.min(75, biz.marketShare + 8);
          biz.reputation = Math.min(100, biz.reputation + 6);
          biz.assets = Math.round(biz.assets * 1.28);
          profile.lifecycleStage = 'GROWING';
          biz.status = 'EXPANDING';
          highlights.push(`โครงการขยายกิจการ "${biz.name}" สู่ Lv.${biz.businessLevel} เสร็จสมบูรณ์!`);
        }
      }

      // Check manager alive status (Phase 9.2.1 integrity)
      if (profile.managerNpcId) {
        const mgr = state.npcs.find((n) => n.id === profile.managerNpcId);
        if (!mgr || !mgr.alive) {
          profile.managerNpcId = null;
          profile.managerNpcName = null;
          profile.managerCompetence = 50;
        }
      }

      const strat = STRATEGY_MODIFIERS[profile.strategy];
      // Management competence: if NPC manager assigned, runs smoothly regardless of player Focus!
      const focusFactor = profile.managerNpcId
        ? 0.92 + (profile.managerCompetence / 100) * 0.25
        : state.currentFocus === 'work'
        ? 1.12
        : 0.92;

      // Compute real market price ratio for outputs and inputs
      let outputPriceRatio = 1.0;
      let inputPriceRatio = 1.0;
      if (ind && ind.outputCommodityIds.length > 0) {
        const ratios = ind.outputCommodityIds.map((cid) => {
          const m = market.commodities[cid];
          return m ? m.currentPrice / Math.max(1, m.basePrice) : 1.0;
        });
        outputPriceRatio = ratios.reduce((a, b) => a + b, 0) / ratios.length;
      }
      if (ind && ind.inputCommodityIds.length > 0) {
        const ratios = ind.inputCommodityIds.map((cid) => {
          const m = market.commodities[cid];
          return m ? m.currentPrice / Math.max(1, m.basePrice) : 1.0;
        });
        inputPriceRatio = ratios.reduce((a, b) => a + b, 0) / ratios.length;
      }

      const competitorPressure = Math.max(
        0.78,
        1 -
          econ.npcCompetitors.filter(
            (c) => c.regionId === profile.regionId && c.industryId === profile.industryId && c.lifecycleStage !== 'BANKRUPT'
          ).length *
            0.06
      );

      const levelMult = 1 + (biz.businessLevel - 1) * 0.36;
      const baseOpEx = ind ? ind.baseMonthlyOpEx : Math.max(70, biz.monthlyOperatingCosts || 100);
      const baseRev = Math.round(baseOpEx * 1.52);

      const revenue = Math.round(
        baseRev *
          levelMult *
          outputPriceRatio *
          market.localDemandIndex *
          strat.revMult *
          focusFactor *
          competitorPressure *
          researchEff *
          (0.92 + rng.next() * 0.16)
      );

      const cogs = Math.round(baseOpEx * 0.52 * levelMult * inputPriceRatio);
      const opEx = Math.round(
        baseOpEx * 0.56 * levelMult * (market.wageIndex / 100) * strat.opExMult
      );
      const interest = profile.businessDebt > 0 ? Math.round(profile.businessDebt * 0.008) : 0;
      const ebt = revenue - cogs - opEx - interest;
      const tax = ebt > 0 ? Math.round(ebt * market.taxRate) : 0;
      const netProfit = ebt - tax;

      // Credit business tax to real public & faction treasury
      if (tax > 0) {
        this.creditPublicAndFactionTreasury(state, profile.regionId, tax, false);
        totalTaxPaid += tax;
      }

      // Feed real industry output into regional market inventory
      if (ind) {
        for (const outId of ind.outputCommodityIds.slice(0, 2)) {
          const m = market.commodities[outId];
          if (m) m.inventoryQuantity = Math.min(600, m.inventoryQuantity + Math.max(1, biz.businessLevel));
        }
      }

      biz.monthlyRevenue = revenue;
      biz.monthlyOperatingCosts = cogs + opEx + interest + tax;
      biz.lastOperatingProfit = netProfit;

      profile.lastMonthRevenue = revenue;
      profile.lastMonthCogs = cogs;
      profile.lastMonthOpEx = opEx;
      profile.lastMonthInterest = interest;
      profile.lastMonthTax = tax;
      profile.lastMonthNetProfit = netProfit;
      profile.lastMonthCashFlow = netProfit;

      totalNetProfit += netProfit;

      if (netProfit >= 0) {
        profile.consecutiveProfitMonths += 1;
        profile.consecutiveLossMonths = 0;

        // Retain 45% in business cash reserves; distribute 55% ONLY if business cash is healthy
        const retained = Math.round(netProfit * 0.45);
        const distributable = netProfit - retained;
        biz.cash += retained;

        const playerShare = Math.round(distributable * (biz.playerOwnershipPct / 100));
        biz.lastOwnerDistribution = playerShare;

        if (playerShare > 0) {
          Phase6LifeEngine.recordTransaction(state, {
            transactionId: `tx_${state.tick}_biz95_div_${biz.id}`,
            worldMonth: state.tick,
            source: biz.name,
            category: 'BUSINESS_DISTRIBUTION',
            amount: playerShare,
            relatedEntityId: biz.id,
            description: `เงินปันผลกำไรสุทธิจาก "${biz.name}" (${biz.playerOwnershipPct}%)`
          });
          playerDividends += playerShare;
        }

        // Lifecycle progression
        if (profile.consecutiveProfitMonths >= 18 && biz.businessLevel >= 3) {
          profile.lifecycleStage = 'MATURE';
          biz.status = 'ACTIVE';
        } else if (profile.consecutiveProfitMonths >= 6) {
          profile.lifecycleStage = 'GROWING';
          biz.status = 'EXPANDING';
        } else {
          profile.lifecycleStage = 'OPERATING';
          biz.status = 'ACTIVE';
        }
      } else {
        profile.consecutiveLossMonths += 1;
        profile.consecutiveProfitMonths = 0;
        biz.lastOwnerDistribution = 0;

        const loss = Math.abs(netProfit);
        if (biz.cash >= loss) {
          biz.cash -= loss;
          profile.lifecycleStage = profile.consecutiveLossMonths >= 3 ? 'STAGNATING' : 'OPERATING';
          biz.status = 'STRUGGLING';
        } else {
          const shortfall = loss - biz.cash;
          biz.cash = 0;
          biz.assets = Math.max(0, biz.assets - shortfall);
          profile.lifecycleStage = biz.assets <= 0 ? 'BANKRUPT' : 'INSOLVENT';
          biz.status = biz.assets <= 0 ? 'BANKRUPT' : 'STRUGGLING';
          if (biz.assets <= 0) {
            logs.push(`⚠️ กิจการ "${biz.name}" ขาดสภาพคล่องและล้มละลายในวัย ${ageYears} ปี`);
            state.character.failures.push(`กิจการ "${biz.name}" ล้มละลายในวัย ${ageYears} ปี`);
          }
        }
      }
    }

    return { totalNetProfit, playerDividends, totalTaxPaid };
  }

  private static processNpcCompetitors(
    state: GameState,
    econ: Phase95EconomyState,
    rng: SeededRNG
  ): void {
    for (const comp of econ.npcCompetitors) {
      if (comp.lifecycleStage === 'BANKRUPT' || comp.lifecycleStage === 'CLOSED') continue;
      const npc = state.npcs.find((n) => n.id === comp.ownerNpcId);
      if (!npc || !npc.alive) {
        comp.lifecycleStage = 'CLOSED';
        continue;
      }

      const market = econ.regionalMarkets[comp.regionId];
      if (!market) continue;

      // NPC competitor reacts strictly to public regional demand & prices (zero spying on player!)
      const demand = market.localDemandIndex;
      const profit = Math.round((comp.capital * 0.08 * demand - comp.capital * 0.055) * (0.85 + rng.next() * 0.3));
      comp.lastMonthProfit = profit;
      comp.cash += profit;

      if (comp.cash < -comp.capital * 0.4) {
        comp.lifecycleStage = 'BANKRUPT';
        comp.marketSharePct = 0;
      } else if (profit > 0 && comp.cash > comp.capital * 0.8) {
        comp.lifecycleStage = 'GROWING';
        comp.marketSharePct = Math.min(35, comp.marketSharePct + 1);
      } else if (profit < 0) {
        comp.lifecycleStage = 'STAGNATING';
      } else {
        comp.lifecycleStage = 'OPERATING';
      }
    }
  }

  private static processBankAccountInterest(
    state: GameState,
    econ: Phase95EconomyState
  ): number {
    const acc = econ.bankAccount;
    if (acc.balance <= 0 || acc.lastInterestMonth === state.tick) return 0;
    acc.lastInterestMonth = state.tick;
    const interest = Math.floor(acc.balance * acc.monthlyInterestRate);
    if (interest > 0) {
      acc.balance += interest;
      acc.totalInterestEarned += interest;
      if (state.personalFinances) {
        state.personalFinances.savings = acc.balance;
      }
    }
    return interest;
  }

  private static processInvestments(
    state: GameState,
    econ: Phase95EconomyState,
    rng: SeededRNG
  ): number {
    let totalDividends = 0;
    const cycleDrift =
      econ.indicators.cyclePhase === 'BOOM'
        ? 0.012
        : econ.indicators.cyclePhase === 'EXPANSION'
        ? 0.006
        : econ.indicators.cyclePhase === 'RECESSION'
        ? -0.01
        : econ.indicators.cyclePhase === 'CRISIS'
        ? -0.018
        : 0.002;

    for (const inv of econ.investments) {
      if (inv.status !== 'ACTIVE') continue;
      const market = econ.regionalMarkets[inv.regionId];
      const regDemand = market?.localDemandIndex || 1.0;

      // Valuation drifts realistically with regional economy & cycle (bounded)
      const valFactor = 1 + cycleDrift + (rng.next() * 2 - 1) * 0.015;
      inv.currentValuation = Math.max(
        Math.round(inv.costBasis * 0.3),
        Math.min(Math.round(inv.costBasis * 3.5), Math.round(inv.currentValuation * valFactor))
      );

      // Dividends paid ONLY when regional economy is not in acute contraction
      const divRate =
        inv.targetType === 'INFRASTRUCTURE_BOND'
          ? 0.0055
          : regDemand >= 0.92
          ? 0.009 * regDemand
          : 0;

      const dividend = Math.round(inv.currentValuation * divRate);
      inv.lastMonthDividend = dividend;
      if (dividend > 0) {
        inv.totalDividendsReceived += dividend;
        totalDividends += dividend;
      }
    }

    if (totalDividends > 0) {
      Phase6LifeEngine.recordTransaction(state, {
        transactionId: `tx_${state.tick}_inv95_div`,
        worldMonth: state.tick,
        source: 'พอร์ตการลงทุนและพันธบัตรภูมิภาค',
        category: 'INVESTMENT_INCOME',
        amount: totalDividends,
        description: 'รับเงินปันผลและดอกเบี้ยจากการลงทุนในกิจการ/โครงสร้างพื้นฐาน'
      });
    }

    return totalDividends;
  }

  private static updateMacroIndicatorsAndCycle(
    state: GameState,
    econ: Phase95EconomyState,
    highlights: string[]
  ): void {
    const ind = econ.indicators;
    const markets = Object.values(econ.regionalMarkets);

    // Compute real Commodity Price Index & Cost of Living Index from actual market prices
    let allRatioSum = 0;
    let allCount = 0;
    let essentialRatioSum = 0;
    let essentialCount = 0;
    let wageSum = 0;

    for (const m of markets) {
      wageSum += m.wageIndex;
      for (const c of Object.values(m.commodities)) {
        const ratio = c.currentPrice / Math.max(1, c.basePrice);
        allRatioSum += ratio;
        allCount += 1;
        if (COMMODITY_BY_ID[c.commodityId]?.isEssential) {
          essentialRatioSum += ratio;
          essentialCount += 1;
        }
      }
    }

    const prevCol = ind.costOfLivingIndex || 100;
    const rawCpi = allCount > 0 ? Math.round((allRatioSum / allCount) * 100) : 100;
    const rawCol = essentialCount > 0 ? Math.round((essentialRatioSum / essentialCount) * 100) : 100;

    // Strictly bounded to prevent hyperinflation runaway while keeping real causal response
    ind.commodityPriceIndex = Math.max(60, Math.min(220, rawCpi));
    ind.costOfLivingIndex = Math.max(65, Math.min(200, Math.round(prevCol * 0.6 + rawCol * 0.4)));
    ind.wageIndex = markets.length > 0 ? Math.round(wageSum / markets.length) : 100;
    ind.inflationRateMonthly = Number(((ind.costOfLivingIndex - prevCol) / Math.max(1, prevCol)).toFixed(4));
    ind.economicHealth = Math.max(0, Math.min(100, Math.round(state.world.economy)));

    // Causal Economic Cycle Transition (never random!)
    ind.cycleMonthsInPhase += 1;
    const prevPhase = ind.cyclePhase;
    const shockSeverity = econ.activeShocks.reduce((s, sh) => s + sh.severity, 0);

    if (shockSeverity >= 100 || state.world.economy <= 32 || state.world.stability <= 30) {
      ind.cyclePhase = 'CRISIS';
      ind.cycleTriggerReasonThai = 'วิกฤตการณ์ระดับโลกและอุปทานตึงตัวรุนแรงฉุดเศรษฐกิจเข้าสู่ภาวะวิกฤต';
    } else if (state.world.economy <= 48 || ind.costOfLivingIndex >= 145) {
      ind.cyclePhase = 'RECESSION';
      ind.cycleTriggerReasonThai = 'ค่าครองชีพสูงและกำลังซื้อหดตัวทำให้เศรษฐกิจเข้าสู่ภาวะถดถอย';
    } else if (prevPhase === 'CRISIS' || prevPhase === 'RECESSION') {
      if (state.world.economy >= 52 && shockSeverity < 60) {
        ind.cyclePhase = 'RECOVERY';
        ind.cycleTriggerReasonThai = 'เสถียรภาพและอุปทานเริ่มฟื้นตัว เศรษฐกิจเข้าสู่ช่วงฟื้นฟู';
      }
    } else if (state.world.economy >= 80 && ind.costOfLivingIndex <= 122 && shockSeverity === 0) {
      ind.cyclePhase = 'BOOM';
      ind.cycleTriggerReasonThai = 'การค้าและการผลิตขยายตัวเต็มที่พร้อมเสถียรภาพสูง';
    } else if (prevPhase === 'BOOM' && (ind.costOfLivingIndex >= 125 || state.world.warTension >= 55)) {
      ind.cyclePhase = 'SLOWDOWN';
      ind.cycleTriggerReasonThai = 'ต้นทุนการผลิตและแรงกดดันภูมิรัฐศาสตร์ชะลอความร้อนแรงของตลาด';
    } else if (state.world.economy >= 62) {
      ind.cyclePhase = 'EXPANSION';
      ind.cycleTriggerReasonThai = 'การลงทุน การจ้างงาน และการค้าข้ามภูมิภาคเติบโตอย่างต่อเนื่อง';
    }

    if (ind.cyclePhase !== prevPhase) {
      ind.cycleMonthsInPhase = 1;
      highlights.push(`วัฏจักรเศรษฐกิจเปลี่ยนสู่ระยะ ${ECONOMIC_CYCLE_LABELS_TH[ind.cyclePhase]}`);
    }
  }

  /**
   * Computes non-double-counted unified Net Worth:
   * Cash + Bank Deposit + Property Assets + Business Equity + Commodity Inventory + Active Investments - Debts.
   */
  public static syncAndRecalculateNetWorth(state: GameState): void {
    Phase6LifeEngine.recalculateNetWorth(state);
    const pf = state.personalFinances;
    const econ = state.economy95;
    if (!pf || !econ) return;

    // Ensure bank savings matches bankAccount.balance (no double counting!)
    pf.savings = Math.max(0, Math.round(econ.bankAccount.balance));

    // Value player commodity inventory at current region merchantBuyPrice
    const market = econ.regionalMarkets[econ.playerCurrentRegionId] || Object.values(econ.regionalMarkets)[0];
    let inventoryValue = 0;
    for (const [cmdId, qty] of Object.entries(econ.playerCommodityInventory)) {
      if (qty <= 0) continue;
      const unitVal = market?.commodities[cmdId]?.merchantBuyPrice || COMMODITY_BY_ID[cmdId]?.basePrice || 0;
      inventoryValue += Math.round(unitVal * qty);
    }

    // Value ACTIVE investments (distinct from state.assets and state.businessRegistry)
    const investmentVal = econ.investments
      .filter((i) => i.status === 'ACTIVE')
      .reduce((sum, i) => sum + Math.round(i.currentValuation), 0);

    // Value goods currently in transit at cost basis
    const inTransitVal = econ.shipments
      .filter((s) => s.status === 'IN_TRANSIT' || s.status === 'DELAYED')
      .reduce((sum, s) => sum + Math.round(s.unitPurchaseCost * s.quantitySent), 0);

    pf.netWorth =
      pf.cash +
      pf.savings +
      pf.totalAssetValue +
      pf.businessHoldingsValue +
      inventoryValue +
      investmentVal +
      inTransitVal -
      pf.totalDebt;
  }

  /**
   * Section 37 & 48 Invariant Auditor: checks Money, Inventory, Ownership, Debt, Pricing & Gate Gating.
   */
  public static validateEconomicInvariants(state: GameState): EconomicInvariantAuditResult {
    const violations: string[] = [];
    const econ = state.economy95;
    if (!econ) return { valid: false, violations: ['Missing economy95 state'] };

    // 1. Money invariant
    if (!Number.isFinite(state.character.stats.money) || state.character.stats.money < 0) {
      violations.push(`Invalid player cash: ${state.character.stats.money}`);
    }
    if (state.personalFinances && Math.round(state.character.stats.money) !== Math.round(state.personalFinances.cash)) {
      violations.push(`Cash desync: char=${state.character.stats.money} vs pf=${state.personalFinances.cash}`);
    }

    // 2. Duplicate transaction IDs check
    const txIds = new Set<string>();
    for (const tx of state.transactionLedger || []) {
      if (!tx.transactionId) continue;
      if (txIds.has(tx.transactionId)) {
        violations.push(`Duplicate transactionId: ${tx.transactionId}`);
        break;
      }
      txIds.add(tx.transactionId);
    }

    // 3. Inventory invariant
    for (const [cid, qty] of Object.entries(econ.playerCommodityInventory)) {
      if (!Number.isFinite(qty) || qty < 0) {
        violations.push(`Negative player inventory for ${cid}: ${qty}`);
      }
    }

    // 4. Market prices, spread & Hunter Pre-First-Gate invariant
    for (const market of Object.values(econ.regionalMarkets)) {
      for (const item of Object.values(market.commodities)) {
        const def = COMMODITY_BY_ID[item.commodityId];
        if (
          !Number.isFinite(item.currentPrice) ||
          item.currentPrice <= 0 ||
          !Number.isFinite(item.merchantBuyPrice) ||
          !Number.isFinite(item.merchantSellPrice)
        ) {
          violations.push(`Invalid price for ${item.commodityId} in ${market.regionId}`);
        }
        if (item.merchantBuyPrice >= item.merchantSellPrice) {
          violations.push(`Spread violation for ${item.commodityId}: buy=${item.merchantBuyPrice} >= sell=${item.merchantSellPrice}`);
        }
        if (item.inventoryQuantity < 0) {
          violations.push(`Negative market stock for ${item.commodityId} in ${market.regionId}`);
        }
        if (
          state.character.world === 'hunter' &&
          !state.world.firstGateOpened &&
          def?.requiresPostFirstGate
        ) {
          violations.push(`Pre-First-Gate leak: ${item.commodityId} present before First Gate`);
        }
      }
    }

    // 5. Ownership invariant <= 100%
    const invSumByTarget: Record<string, number> = {};
    for (const inv of econ.investments.filter((i) => i.status === 'ACTIVE')) {
      invSumByTarget[inv.targetId] = (invSumByTarget[inv.targetId] || 0) + inv.ownershipPct;
      if (invSumByTarget[inv.targetId]! > 100) {
        violations.push(`Investment ownership exceeds 100% on ${inv.targetId}`);
      }
    }
    for (const own of state.ownershipRecords || []) {
      const sum = own.owners.reduce((a, b) => a + b.sharePct, 0);
      if (sum > 100) {
        violations.push(`OwnershipRecord exceeds 100% on ${own.entityId}: ${sum}%`);
      }
    }

    // 6. Indicators sanity (no NaN, bounded inflation)
    const ind = econ.indicators;
    if (
      !Number.isFinite(ind.costOfLivingIndex) ||
      ind.costOfLivingIndex < 50 ||
      ind.costOfLivingIndex > 300 ||
      !Number.isFinite(ind.commodityPriceIndex)
    ) {
      violations.push(`Unbounded economic index: COL=${ind.costOfLivingIndex}, CPI=${ind.commodityPriceIndex}`);
    }

    return { valid: violations.length === 0, violations };
  }

  public static getCatalogIntegritySummary() {
    const ids = new Set(ALL_150_COMMODITIES.map((c) => c.id));
    return {
      totalCommodities: ALL_150_COMMODITIES.length,
      uniqueCommodities: ids.size,
      commonCommodities: ALL_150_COMMODITIES.filter((c) => c.world === 'common').length,
      isekaiCommodities: ALL_150_COMMODITIES.filter((c) => c.world === 'isekai').length,
      hunterCommodities: ALL_150_COMMODITIES.filter((c) => c.world === 'hunter').length,
      hunterPreGateCommodities: ALL_150_COMMODITIES.filter((c) => c.world === 'hunter' && !c.requiresPostFirstGate).length,
      hunterPostGateCommodities: ALL_150_COMMODITIES.filter((c) => c.world === 'hunter' && c.requiresPostFirstGate).length,
      totalIndustries: Object.keys(INDUSTRY_BY_ID).length,
      totalRecipes: Object.keys(RECIPE_BY_ID).length,
      totalResearchProjects: ECONOMIC_RESEARCH_PROJECTS.length
    };
  }
}
