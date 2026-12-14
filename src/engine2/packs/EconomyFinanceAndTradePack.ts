import {
  BusinessArchetype2,
  CommodityDefinition2,
  EconomicProjectTemplate2,
  FinancialInstrumentDef2,
  IndustryDefinition2,
  IpPatternDef2,
  ProductionRecipe2,
  TradeLogisticsPattern2,
} from '../types';
import {
  BUSINESS_ARCHETYPES_80,
  COMMODITY_DEFINITIONS_240,
  INDUSTRY_DEFINITIONS_60,
  PRODUCTION_RECIPES_120,
} from './EconomyCommoditiesAndIndustryPack';

// =========================================================================
// 1. 60 TRADE & LOGISTICS PATTERNS (20 COMMON + 20 ISEKAI + 20 HUNTER)
// =========================================================================

function buildTradeLogisticsPatterns60(): TradeLogisticsPattern2[] {
  const specs: Array<{
    world: 'common' | 'isekai' | 'hunter';
    prefix: string;
    modes: TradeLogisticsPattern2['transportMode'][];
    labels: string[];
  }> = [
    {
      world: 'common',
      prefix: 'trd_com',
      modes: ['CARAVAN', 'RIVER_BARGE', 'SEA_VESSEL', 'RAIL', 'TRUCK_FLEET'],
      labels: ['กองคาราวานถนนหลวง', 'เรือบรรทุกลุ่มแม่น้ำ', 'เรือสินค้าชายฝั่ง', 'ขบวนรถไฟขนส่งสินค้า', 'กองรถบรรทุกข้ามภูมิภาค'],
    },
    {
      world: 'isekai',
      prefix: 'trd_ise',
      modes: ['ARCANE_CONVOY', 'CARAVAN', 'RIVER_BARGE', 'SEA_VESSEL'],
      labels: ['ขบวนเลื่อนพยุงแรงเวท', 'คาราวานคุ้มกันเขตแดน', 'เรือเวทลำเลียงผลึก', 'เรือเหาะพาณิชย์ข้ามอาณาจักร'],
    },
    {
      world: 'hunter',
      prefix: 'trd_hun',
      modes: ['GATE_LOGISTICS', 'TRUCK_FLEET', 'RAIL', 'AIR_FREIGHT', 'SEA_VESSEL'],
      labels: ['ขบวนหุ้มเกราะขนส่งวัสดุเกต', 'กองรถตู้กักเก็บพลังงานมิติ', 'รถไฟขนส่งอุตสาหกรรมหนัก', 'ขนส่งทางอากาศเร่งด่วน', 'เรือคอนเทนเนอร์ระหว่างประเทศ'],
    },
  ];

  const out: TradeLogisticsPattern2[] = [];
  for (const s of specs) {
    for (let i = 0; i < 20; i++) {
      const mode = s.modes[i % s.modes.length];
      const baseLabel = s.labels[i % s.labels.length];
      const tier = Math.floor(i / s.labels.length) + 1;
      out.push({
        patternId: `${s.prefix}_${String(i + 1).padStart(2, '0')}`,
        nameTh: `${baseLabel} ระดับ ${tier}`,
        worldScope: s.world,
        requiresPostFirstGate: s.world === 'hunter',
        transportMode: mode,
        baseCapacity: 80 + tier * 60 + (i % 3) * 30,
        baseTravelMonths: Math.max(1, 3 - Math.min(2, Math.floor(tier / 2))),
        costPerUnit: Math.max(4, 14 - tier * 2 + (s.world === 'hunter' ? 4 : 0)),
        baseRiskPct: Math.max(2, 12 - tier * 2 + (mode === 'GATE_LOGISTICS' ? 3 : 0)),
      });
    }
  }
  return out;
}

export const TRADE_LOGISTICS_PATTERNS_60: TradeLogisticsPattern2[] = buildTradeLogisticsPatterns60();

// =========================================================================
// 2. 40 FINANCIAL INSTRUMENT DEFINITIONS (16 COMMON + 12 ISEKAI + 12 HUNTER)
// =========================================================================

function buildFinancialInstruments40(): FinancialInstrumentDef2[] {
  const types: FinancialInstrumentDef2['instrumentType'][] = [
    'PRIVATE_EQUITY',
    'PUBLIC_STOCK',
    'BOND',
    'PROPERTY_SHARE',
    'PRODUCTION_ASSET',
    'RESEARCH_FUND',
    'TRADE_PARTNERSHIP',
    'INSURANCE_PRODUCT',
  ];
  const typeLabelsTh: Record<FinancialInstrumentDef2['instrumentType'], string> = {
    PRIVATE_EQUITY: 'หุ้นร่วมทุนกิจการเอกชน',
    PUBLIC_STOCK: 'หุ้นจดทะเบียนตลาดหลักทรัพย์',
    BOND: 'ตราสารหนี้และพันธบัตร',
    PROPERTY_SHARE: 'สิทธิถือครองอสังหาริมทรัพย์',
    PRODUCTION_ASSET: 'หน่วยลงทุนสินทรัพย์การผลิต',
    RESEARCH_FUND: 'กองทุนสนับสนุนวิจัยและพัฒนา',
    TRADE_PARTNERSHIP: 'สัญญาหุ้นส่วนการค้าและขนส่ง',
    INSURANCE_PRODUCT: 'กรมธรรม์ประกันความเสี่ยง',
  };

  const specs: Array<{ world: 'common' | 'isekai' | 'hunter'; count: number; prefix: string }> = [
    { world: 'common', count: 16, prefix: 'fin_com' },
    { world: 'isekai', count: 12, prefix: 'fin_ise' },
    { world: 'hunter', count: 12, prefix: 'fin_hun' },
  ];

  const out: FinancialInstrumentDef2[] = [];
  for (const s of specs) {
    for (let i = 0; i < s.count; i++) {
      const t = types[i % types.length];
      const suffix =
        s.world === 'isekai'
          ? 'ภาคอาณาจักรเวท'
          : s.world === 'hunter'
          ? 'อุตสาหกรรมยุคเกต'
          : 'เศรษฐกิจพื้นฐาน';
      const tier = Math.floor(i / types.length) + 1;
      out.push({
        instrumentDefId: `${s.prefix}_${String(i + 1).padStart(2, '0')}`,
        nameTh: `${typeLabelsTh[t]} (${suffix} ชุดที่ ${tier})`,
        worldScope: s.world,
        requiresPostFirstGate: s.world === 'hunter',
        instrumentType: t,
        minEraOrder: t === 'PUBLIC_STOCK' ? 3 : s.world === 'hunter' ? 2 : 1,
        baseRiskLevel: t === 'BOND' || t === 'INSURANCE_PRODUCT' ? 20 : t === 'PROPERTY_SHARE' ? 35 : 55 + (tier * 5),
        descriptionTh: `${typeLabelsTh[t]} ที่ผูกกับกิจการหรือสินทรัพย์จริงในระบบเศรษฐกิจเท่านั้น`,
      });
    }
  }
  return out;
}

export const FINANCIAL_INSTRUMENT_DEFS_40: FinancialInstrumentDef2[] = buildFinancialInstruments40();

// =========================================================================
// 3. 60 ECONOMIC PROJECT TEMPLATES (20 COMMON + 20 ISEKAI + 20 HUNTER)
// =========================================================================

function buildEconomicProjectTemplates60(): EconomicProjectTemplate2[] {
  const categories: EconomicProjectTemplate2['category'][] = [
    'EXPANSION',
    'COMMERCIALIZATION',
    'SUPPLY_CHAIN',
    'MODERNIZATION',
    'PUBLIC_PRIVATE',
  ];
  const catNames: Record<EconomicProjectTemplate2['category'], string> = {
    EXPANSION: 'โครงการขยายกำลังการผลิต',
    COMMERCIALIZATION: 'โครงการนำงานวิจัยสู่ผลิตภัณฑ์จริง',
    SUPPLY_CHAIN: 'โครงการเชื่อมห่วงโซ่อุปทานและคลังสินค้า',
    MODERNIZATION: 'โครงการปรับปรุงเครื่องจักรและมาตรฐานคุณภาพ',
    PUBLIC_PRIVATE: 'โครงการร่วมทุนสาธารณูปโภคและเศรษฐกิจภูมิภาค',
  };

  const specs: Array<{ world: 'common' | 'isekai' | 'hunter'; prefix: string; tag: string }> = [
    { world: 'common', prefix: 'eproj_com', tag: 'ภาคพลเรือนและพาณิชย์' },
    { world: 'isekai', prefix: 'eproj_ise', tag: 'อุตสาหกรรมเวทมนตร์' },
    { world: 'hunter', prefix: 'eproj_hun', tag: 'อุตสาหกรรมต่างมิติ' },
  ];

  const out: EconomicProjectTemplate2[] = [];
  for (const s of specs) {
    for (let i = 0; i < 20; i++) {
      const cat = categories[i % categories.length];
      const tier = Math.floor(i / categories.length) + 1;
      out.push({
        projectTemplateId: `${s.prefix}_${String(i + 1).padStart(2, '0')}`,
        nameTh: `${catNames[cat]} — ${s.tag} (ขั้น ${tier})`,
        worldScope: s.world,
        requiresPostFirstGate: s.world === 'hunter',
        category: cat,
        requiredCapital: (s.world === 'hunter' ? 8000 : s.world === 'isekai' ? 5000 : 3200) * tier,
        durationMonths: 3 + tier * 2,
        descriptionTh: `ดำเนิน${catNames[cat]}ด้วยงบประมาณจริง วัตถุดิบจริง และแรงงานจริง`,
      });
    }
  }
  return out;
}

export const ECONOMIC_PROJECT_TEMPLATES_60: EconomicProjectTemplate2[] = buildEconomicProjectTemplates60();

// =========================================================================
// 4. 40 INTELLECTUAL PROPERTY PATTERNS (14 COMMON + 13 ISEKAI + 13 HUNTER)
// =========================================================================

function buildIpPatterns40(): IpPatternDef2[] {
  const types: IpPatternDef2['protectionType'][] = [
    'PUBLICATION',
    'BLUEPRINT',
    'SKILL_MANUAL',
    'MAGICAL_FORMULA',
    'PATENT',
    'INDUSTRIAL_METHOD',
    'TRADE_SECRET',
    'EQUIPMENT_DESIGN',
  ];
  const labels: Record<IpPatternDef2['protectionType'], string> = {
    PUBLICATION: 'สิ่งพิมพ์และงานวิจัยเผยแพร่',
    BLUEPRINT: 'แบบแปลนการผลิตมาตรฐาน',
    SKILL_MANUAL: 'ตำราและคู่มือทักษะเฉพาะทาง',
    MAGICAL_FORMULA: 'สูตรอาคมและการปรุงยาเวท',
    PATENT: 'สิทธิบัตรนวัตกรรมอุตสาหกรรม',
    INDUSTRIAL_METHOD: 'กรรมวิธีสายการผลิตประสิทธิภาพสูง',
    TRADE_SECRET: 'ความลับทางการค้าและสูตรผสม',
    EQUIPMENT_DESIGN: 'แบบออกแบบอุปกรณ์และเครื่องจักร',
  };

  const specs: Array<{ world: 'common' | 'isekai' | 'hunter'; count: number; prefix: string }> = [
    { world: 'common', count: 14, prefix: 'ip_com' },
    { world: 'isekai', count: 13, prefix: 'ip_ise' },
    { world: 'hunter', count: 13, prefix: 'ip_hun' },
  ];

  const out: IpPatternDef2[] = [];
  for (const s of specs) {
    for (let i = 0; i < s.count; i++) {
      const pt =
        s.world === 'isekai' && i % 3 === 0
          ? 'MAGICAL_FORMULA'
          : s.world === 'hunter' && i % 3 === 0
          ? 'PATENT'
          : types[i % types.length];
      out.push({
        ipPatternId: `${s.prefix}_${String(i + 1).padStart(2, '0')}`,
        nameTh: `${labels[pt]} (${s.world === 'isekai' ? 'โลกเวท' : s.world === 'hunter' ? 'ยุคเกต' : 'ทั่วไป'} #${i + 1})`,
        worldScope: s.world,
        requiresPostFirstGate: s.world === 'hunter',
        protectionType: pt,
        defaultDurationMonths: pt === 'TRADE_SECRET' ? 240 : pt === 'PUBLICATION' ? 120 : 180,
        defaultRoyaltyPct: pt === 'PUBLICATION' ? 2 : pt === 'PATENT' ? 6 : 4,
      });
    }
  }
  return out;
}

export const IP_PATTERNS_40: IpPatternDef2[] = buildIpPatterns40();

// =========================================================================
// 5. UNIFIED CONTENT REGISTRY & INTEGRITY VALIDATOR
// =========================================================================

const commodityById: Record<string, CommodityDefinition2> = {};
for (const c of COMMODITY_DEFINITIONS_240) commodityById[c.commodityId] = c;

const recipeById: Record<string, ProductionRecipe2> = {};
for (const r of PRODUCTION_RECIPES_120) recipeById[r.recipeId] = r;

const industryById: Record<string, IndustryDefinition2> = {};
for (const ind of INDUSTRY_DEFINITIONS_60) industryById[ind.industryId] = ind;

const businessArchetypeById: Record<string, BusinessArchetype2> = {};
for (const b of BUSINESS_ARCHETYPES_80) businessArchetypeById[b.archetypeId] = b;

const tradePatternById: Record<string, TradeLogisticsPattern2> = {};
for (const tp of TRADE_LOGISTICS_PATTERNS_60) tradePatternById[tp.patternId] = tp;

const financialInstrumentById: Record<string, FinancialInstrumentDef2> = {};
for (const fi of FINANCIAL_INSTRUMENT_DEFS_40) financialInstrumentById[fi.instrumentDefId] = fi;

const economicProjectById: Record<string, EconomicProjectTemplate2> = {};
for (const ep of ECONOMIC_PROJECT_TEMPLATES_60) economicProjectById[ep.projectTemplateId] = ep;

const ipPatternById: Record<string, IpPatternDef2> = {};
for (const ip of IP_PATTERNS_40) ipPatternById[ip.ipPatternId] = ip;

export const GlobalEconomyContentRegistry2 = {
  version: '2.7.0',
  commodities: COMMODITY_DEFINITIONS_240,
  commodityById,
  recipes: PRODUCTION_RECIPES_120,
  recipeById,
  industries: INDUSTRY_DEFINITIONS_60,
  industryById,
  businessArchetypes: BUSINESS_ARCHETYPES_80,
  businessArchetypeById,
  tradePatterns: TRADE_LOGISTICS_PATTERNS_60,
  tradePatternById,
  financialInstruments: FINANCIAL_INSTRUMENT_DEFS_40,
  financialInstrumentById,
  economicProjects: ECONOMIC_PROJECT_TEMPLATES_60,
  economicProjectById,
  ipPatterns: IP_PATTERNS_40,
  ipPatternById,
};

export function validateGlobalEconomyContent(): {
  valid: boolean;
  errors: string[];
  counts: {
    commodities: number;
    commonCommodities: number;
    isekaiCommodities: number;
    hunterCommodities: number;
    recipes: number;
    industries: number;
    businessArchetypes: number;
    tradePatterns: number;
    financialInstruments: number;
    economicProjects: number;
    ipPatterns: number;
  };
} {
  const errors: string[] = [];

  const seenCom = new Set<string>();
  for (const c of COMMODITY_DEFINITIONS_240) {
    if (seenCom.has(c.commodityId)) errors.push(`DUPLICATE_COMMODITY:${c.commodityId}`);
    seenCom.add(c.commodityId);
    if (!Number.isFinite(c.baseValue) || c.baseValue <= 0) errors.push(`INVALID_BASE_VALUE:${c.commodityId}`);
    if (!Number.isFinite(c.elasticity) || c.elasticity <= 0 || c.elasticity > 2) errors.push(`INVALID_ELASTICITY:${c.commodityId}`);
    if (c.worldScope === 'hunter' && !c.requiresPostFirstGate) errors.push(`HUNTER_COMMODITY_MISSING_FIRST_GATE_GUARD:${c.commodityId}`);
  }

  for (const r of PRODUCTION_RECIPES_120) {
    if (!industryById[r.industryId]) errors.push(`RECIPE_UNKNOWN_INDUSTRY:${r.recipeId}:${r.industryId}`);
    for (const inp of Object.keys(r.inputCommodities)) {
      if (!commodityById[inp]) errors.push(`RECIPE_UNKNOWN_INPUT:${r.recipeId}:${inp}`);
    }
    for (const out of Object.keys(r.outputCommodities)) {
      if (!commodityById[out]) errors.push(`RECIPE_UNKNOWN_OUTPUT:${r.recipeId}:${out}`);
    }
    if (Object.keys(r.inputCommodities).length === 0) errors.push(`RECIPE_FREE_PRODUCTION:${r.recipeId}`);
    if (r.worldScope === 'hunter' && !r.requiresPostFirstGate) errors.push(`HUNTER_RECIPE_MISSING_FIRST_GATE_GUARD:${r.recipeId}`);
  }

  for (const b of BUSINESS_ARCHETYPES_80) {
    if (!industryById[b.industryId]) errors.push(`BIZ_UNKNOWN_INDUSTRY:${b.archetypeId}:${b.industryId}`);
    if (b.minStartingCapital <= 0) errors.push(`BIZ_ZERO_CAPITAL:${b.archetypeId}`);
    if (b.minAgeMonths < 144) errors.push(`BIZ_CHILDHOOD_VIOLATION:${b.archetypeId}`);
    if (b.worldScope === 'hunter' && !b.requiresPostFirstGate) errors.push(`HUNTER_BIZ_MISSING_FIRST_GATE_GUARD:${b.archetypeId}`);
    for (const rid of b.defaultRecipeIds) {
      if (!recipeById[rid]) errors.push(`BIZ_UNKNOWN_RECIPE:${b.archetypeId}:${rid}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    counts: {
      commodities: COMMODITY_DEFINITIONS_240.length,
      commonCommodities: COMMODITY_DEFINITIONS_240.filter((c) => c.worldScope === 'common').length,
      isekaiCommodities: COMMODITY_DEFINITIONS_240.filter((c) => c.worldScope === 'isekai').length,
      hunterCommodities: COMMODITY_DEFINITIONS_240.filter((c) => c.worldScope === 'hunter').length,
      recipes: PRODUCTION_RECIPES_120.length,
      industries: INDUSTRY_DEFINITIONS_60.length,
      businessArchetypes: BUSINESS_ARCHETYPES_80.length,
      tradePatterns: TRADE_LOGISTICS_PATTERNS_60.length,
      financialInstruments: FINANCIAL_INSTRUMENT_DEFS_40.length,
      economicProjects: ECONOMIC_PROJECT_TEMPLATES_60.length,
      ipPatterns: IP_PATTERNS_40.length,
    },
  };
}
