import {
  EconomicResearchProjectDef,
  IndustryDefinition,
  ProductionRecipe,
  ResourceSourceState,
  TradeRouteState,
  WorldType
} from '../../types/game';

/**
 * 24 Distinct Industries (12 Isekai + 12 Hunter)
 */
export const INDUSTRY_DEFINITIONS: IndustryDefinition[] = [
  // ================= 12 ISEKAI INDUSTRIES =================
  {
    id: 'ind_isk_01_agri_estate',
    nameThai: 'นิคมเกษตรกรรมและโรงสีธัญพืช',
    world: 'isekai',
    sector: 'AGRICULTURE',
    inputCommodityIds: ['cmd_com_06_clean_water', 'cmd_com_19_tools'],
    outputCommodityIds: ['cmd_com_01_grain', 'cmd_com_05_rations', 'cmd_isk_54_aurea_cheese'],
    minStartupCapital: 320,
    baseMonthlyOpEx: 85,
    baseLaborRequired: 6,
    minIntRequired: 15,
    techLevelRequired: 1,
    setupDurationMonths: 2,
    riskProfile: 'LOW',
    descriptionThai: 'ผลิตเสบียงอาหารหลักและผลผลิตการเกษตรส่งเข้าเมืองหลวงและป้อมปราการ'
  },
  {
    id: 'ind_isk_02_mithril_mine',
    nameThai: 'สัมปทานเหมืองแร่เหล็กและมิธริล',
    world: 'isekai',
    sector: 'EXTRACTION',
    inputCommodityIds: ['cmd_com_19_tools', 'cmd_com_11_coal'],
    outputCommodityIds: ['cmd_com_09_iron_ore', 'cmd_isk_03_mithril_ore', 'cmd_isk_35_silver_ore'],
    minStartupCapital: 780,
    baseMonthlyOpEx: 195,
    baseLaborRequired: 12,
    minIntRequired: 24,
    techLevelRequired: 1,
    setupDurationMonths: 3,
    riskProfile: 'HIGH',
    descriptionThai: 'ขุดเจาะแร่โลหะมีค่าและแร่มิธริล มีความเสี่ยงจากภาวะแร่หมดและภัยใต้ดิน'
  },
  {
    id: 'ind_isk_03_arcane_smithy',
    nameThai: 'โรงหลอมศัสตราเวทและยุทธภัณฑ์',
    world: 'isekai',
    sector: 'MANUFACTURING',
    inputCommodityIds: ['cmd_isk_03_mithril_ore', 'cmd_isk_33_dwarven_charcoal', 'cmd_com_15_steel_ingot'],
    outputCommodityIds: ['cmd_isk_04_mithril_ingot', 'cmd_isk_41_mithril_sword', 'cmd_isk_42_runic_armor'],
    minStartupCapital: 680,
    baseMonthlyOpEx: 170,
    baseLaborRequired: 8,
    minIntRequired: 28,
    techLevelRequired: 2,
    setupDurationMonths: 2,
    riskProfile: 'MEDIUM',
    descriptionThai: 'ถลุงมิธริลและตีอาวุธชุดเกราะเวทมนตร์ส่งให้กิลด์และกองอัศวิน'
  },
  {
    id: 'ind_isk_04_alchemy_atelier',
    nameThai: 'หอแปรธาตุและโรงปรุงโพชั่น',
    world: 'isekai',
    sector: 'ALCHEMY_MEDICAL',
    inputCommodityIds: ['cmd_isk_16_moonleaf_herb', 'cmd_com_18_glassware', 'cmd_isk_23_alchemical_solvent'],
    outputCommodityIds: ['cmd_isk_18_healing_potion_low', 'cmd_isk_19_healing_potion_high', 'cmd_isk_20_mana_potion'],
    minStartupCapital: 540,
    baseMonthlyOpEx: 145,
    baseLaborRequired: 6,
    minIntRequired: 32,
    techLevelRequired: 2,
    setupDurationMonths: 2,
    riskProfile: 'MEDIUM',
    descriptionThai: 'ผลิตน้ำยาฟื้นฟู โพชั่นมานา และยาถอนพิษความต้องการสูงตลอดปี'
  },
  {
    id: 'ind_isk_05_rune_press',
    nameThai: 'โรงจารึกอักขระและผลิตม้วนคัมภีร์เวท',
    world: 'isekai',
    sector: 'MAGIC_TECH',
    inputCommodityIds: ['cmd_isk_07_arcane_ink', 'cmd_isk_08_rune_parchment', 'cmd_isk_01_mana_crystal_low'],
    outputCommodityIds: ['cmd_isk_09_spell_scroll_offense', 'cmd_isk_10_spell_scroll_barrier', 'cmd_isk_57_guild_contract_seal'],
    minStartupCapital: 620,
    baseMonthlyOpEx: 155,
    baseLaborRequired: 7,
    minIntRequired: 36,
    techLevelRequired: 2,
    setupDurationMonths: 2,
    riskProfile: 'MEDIUM',
    descriptionThai: 'จารึกคัมภีร์เวทสำเร็จรูปและตราประทับสัญญาการค้าเวทมนตร์'
  },
  {
    id: 'ind_isk_06_caravan_house',
    nameThai: 'ห้างคาราวานและโลจิสติกส์ข้ามอาณาจักร',
    world: 'isekai',
    sector: 'TRADE_LOGISTICS',
    inputCommodityIds: ['cmd_com_05_rations', 'cmd_isk_47_caravan_wagon'],
    outputCommodityIds: ['cmd_com_26_spices', 'cmd_isk_51_elven_silk'],
    minStartupCapital: 580,
    baseMonthlyOpEx: 150,
    baseLaborRequired: 10,
    minIntRequired: 26,
    techLevelRequired: 1,
    setupDurationMonths: 2,
    riskProfile: 'HIGH',
    descriptionThai: 'ขนส่งสินค้าระหว่างนครหลวง เมืองท่า และป้อมชายแดนเพื่อทำกำไรจากส่วนต่างราคา'
  },
  {
    id: 'ind_isk_07_skyship_yard',
    nameThai: 'อู่ต่อและซ่อมบำรุงเรือเหาะเวทมนตร์',
    world: 'isekai',
    sector: 'MAGIC_TECH',
    inputCommodityIds: ['cmd_isk_32_elven_ironwood', 'cmd_isk_02_mana_crystal_high', 'cmd_com_15_steel_ingot'],
    outputCommodityIds: ['cmd_isk_48_skyship_parts', 'cmd_isk_12_airship_crystal'],
    minStartupCapital: 1250,
    baseMonthlyOpEx: 310,
    baseLaborRequired: 16,
    minIntRequired: 44,
    techLevelRequired: 3,
    setupDurationMonths: 4,
    riskProfile: 'HIGH',
    descriptionThai: 'อุตสาหกรรมขั้นสูงแห่งซิลแวน ผลิตชิ้นส่วนและแกนลอยตัวเรือเหาะ'
  },
  {
    id: 'ind_isk_08_crystal_refinery',
    nameThai: 'โรงคัดแยกและกลั่นผลึกมานา',
    world: 'isekai',
    sector: 'MAGIC_TECH',
    inputCommodityIds: ['cmd_isk_01_mana_crystal_low', 'cmd_isk_06_starstone_dust'],
    outputCommodityIds: ['cmd_isk_02_mana_crystal_high', 'cmd_isk_13_enchanted_lamp'],
    minStartupCapital: 720,
    baseMonthlyOpEx: 185,
    baseLaborRequired: 8,
    minIntRequired: 35,
    techLevelRequired: 2,
    setupDurationMonths: 3,
    riskProfile: 'MEDIUM',
    descriptionThai: 'แปรรูปผลึกมานาดิบจากดันเจี้ยนเป็นพลังงานเวทความบริสุทธิ์สูง'
  },
  {
    id: 'ind_isk_09_elven_textile',
    nameThai: 'โรงทอผ้าไหมเวทมนตร์และเครื่องนุ่งห่ม',
    world: 'isekai',
    sector: 'MANUFACTURING',
    inputCommodityIds: ['cmd_com_13_raw_cotton_wool', 'cmd_isk_36_spider_silk'],
    outputCommodityIds: ['cmd_com_16_textiles', 'cmd_isk_51_elven_silk', 'cmd_isk_52_royal_tapestry'],
    minStartupCapital: 460,
    baseMonthlyOpEx: 115,
    baseLaborRequired: 8,
    minIntRequired: 22,
    techLevelRequired: 1,
    setupDurationMonths: 2,
    riskProfile: 'LOW',
    descriptionThai: 'ผลิตสิ่งทอพื้นฐานและผ้าไหมหรูหราสำหรับชนชั้นสูง'
  },
  {
    id: 'ind_isk_10_merchant_guild_bank',
    nameThai: 'หอตั๋วแลกเงินและสินเชื่อพาณิชย์',
    world: 'isekai',
    sector: 'FINANCE_SERVICES',
    inputCommodityIds: ['cmd_com_17_paper_parchment', 'cmd_isk_57_guild_contract_seal'],
    outputCommodityIds: ['cmd_com_29_jewelry_gold'],
    minStartupCapital: 1100,
    baseMonthlyOpEx: 240,
    baseLaborRequired: 8,
    minIntRequired: 42,
    techLevelRequired: 2,
    setupDurationMonths: 3,
    riskProfile: 'MEDIUM',
    descriptionThai: 'ออกตั๋วแลกเงิน รับฝากทองคำ และปล่อยสินเชื่อคาราวานข้ามเมือง'
  },
  {
    id: 'ind_isk_11_adventurer_outfitter',
    nameThai: 'ห้างจัดหาอุปกรณ์และเสบียงนักผจญภัย',
    world: 'isekai',
    sector: 'TRADE_LOGISTICS',
    inputCommodityIds: ['cmd_isk_28_wyvern_leather', 'cmd_com_05_rations', 'cmd_isk_18_healing_potion_low'],
    outputCommodityIds: ['cmd_isk_44_wyvern_cloak', 'cmd_isk_46_enchanted_arrows'],
    minStartupCapital: 440,
    baseMonthlyOpEx: 110,
    baseLaborRequired: 5,
    minIntRequired: 20,
    techLevelRequired: 1,
    setupDurationMonths: 1,
    riskProfile: 'LOW',
    descriptionThai: 'ค้าปลีกและจัดชุดยุทธภัณฑ์ครบวงจรหน้ากิลด์นักผจญภัย'
  },
  {
    id: 'ind_isk_12_golem_workshop',
    nameThai: 'โรงประดิษฐ์โกเลมและเครื่องจักรเวทมนตร์',
    world: 'isekai',
    sector: 'MAGIC_TECH',
    inputCommodityIds: ['cmd_isk_04_mithril_ingot', 'cmd_isk_02_mana_crystal_high', 'cmd_com_08_stone'],
    outputCommodityIds: ['cmd_isk_11_golem_core', 'cmd_isk_49_magic_plow', 'cmd_isk_58_arcane_compass'],
    minStartupCapital: 1180,
    baseMonthlyOpEx: 280,
    baseLaborRequired: 12,
    minIntRequired: 46,
    techLevelRequired: 3,
    setupDurationMonths: 3,
    riskProfile: 'HIGH',
    descriptionThai: 'สร้างเครื่องจักรเวทมนตร์และโกเลมแรงงานปฏิวัติผลิตภาพของอาณาจักร'
  },

  // ================= 12 HUNTER INDUSTRIES =================
  // 5 Pre-First-Gate Modern Industries
  {
    id: 'ind_hnt_01_modern_logistics',
    nameThai: 'บริษัทโลจิสติกส์และขนส่งคอนเทนเนอร์',
    world: 'hunter',
    sector: 'TRADE_LOGISTICS',
    inputCommodityIds: ['cmd_hnt_03_aviation_fuel', 'cmd_hnt_18_logistics_container'],
    outputCommodityIds: ['cmd_hnt_15_cold_chain_food'],
    minStartupCapital: 480,
    baseMonthlyOpEx: 130,
    baseLaborRequired: 8,
    minIntRequired: 22,
    techLevelRequired: 1,
    setupDurationMonths: 2,
    riskProfile: 'LOW',
    requiresPostFirstGate: false,
    descriptionThai: 'บริหารเครือข่ายขนส่งสินค้าและห่วงโซ่ความเย็นระหว่างเขตเศรษฐกิจ'
  },
  {
    id: 'ind_hnt_02_biotech_pharma',
    nameThai: 'ห้องปฏิบัติการชีวเทคโนโลยีและเวชภัณฑ์',
    world: 'hunter',
    sector: 'ALCHEMY_MEDICAL',
    inputCommodityIds: ['cmd_hnt_08_biotech_reagent', 'cmd_com_18_glassware'],
    outputCommodityIds: ['cmd_hnt_09_pharma_pack', 'cmd_com_22_medical_kit'],
    minStartupCapital: 680,
    baseMonthlyOpEx: 175,
    baseLaborRequired: 8,
    minIntRequired: 35,
    techLevelRequired: 2,
    setupDurationMonths: 2,
    riskProfile: 'MEDIUM',
    requiresPostFirstGate: false,
    descriptionThai: 'ผลิตยาปฏิชีวนะ เวชภัณฑ์โรงพยาบาล และชุดปฐมพยาบาลมาตรฐานสูง'
  },
  {
    id: 'ind_hnt_03_electronics_plant',
    nameThai: 'โรงงานอิเล็กทรอนิกส์และเซมิคอนดักเตอร์',
    world: 'hunter',
    sector: 'MANUFACTURING',
    inputCommodityIds: ['cmd_hnt_05_rare_earth', 'cmd_com_10_copper_ore', 'cmd_hnt_04_industrial_polymer'],
    outputCommodityIds: ['cmd_hnt_01_semiconductor', 'cmd_hnt_10_consumer_electronics', 'cmd_hnt_12_industrial_drone'],
    minStartupCapital: 920,
    baseMonthlyOpEx: 230,
    baseLaborRequired: 12,
    minIntRequired: 38,
    techLevelRequired: 2,
    setupDurationMonths: 3,
    riskProfile: 'MEDIUM',
    requiresPostFirstGate: false,
    descriptionThai: 'ผลิตชิปประมวลผล อุปกรณ์อิเล็กทรอนิกส์ และโดรนอุตสาหกรรม'
  },
  {
    id: 'ind_hnt_04_finance_capital',
    nameThai: 'บริษัทหลักทรัพย์และบริหารกองทุนลงทุน',
    world: 'hunter',
    sector: 'FINANCE_SERVICES',
    inputCommodityIds: ['cmd_hnt_11_cloud_server', 'cmd_hnt_07_fiber_optics'],
    outputCommodityIds: ['cmd_com_29_jewelry_gold'],
    minStartupCapital: 1150,
    baseMonthlyOpEx: 260,
    baseLaborRequired: 8,
    minIntRequired: 42,
    techLevelRequired: 2,
    setupDurationMonths: 2,
    riskProfile: 'MEDIUM',
    requiresPostFirstGate: false,
    descriptionThai: 'บริหารสินเชื่อองค์กร พอร์ตลงทุนโครงสร้างพื้นฐาน และพันธบัตรเมือง'
  },
  {
    id: 'ind_hnt_05_urban_construction',
    nameThai: 'บริษัทวิศวกรรมก่อสร้างและพลังงานสะอาด',
    world: 'hunter',
    sector: 'MANUFACTURING',
    inputCommodityIds: ['cmd_com_15_steel_ingot', 'cmd_com_08_stone', 'cmd_hnt_02_lithium_cell'],
    outputCommodityIds: ['cmd_hnt_13_concrete_steel', 'cmd_hnt_14_solar_module'],
    minStartupCapital: 620,
    baseMonthlyOpEx: 160,
    baseLaborRequired: 11,
    minIntRequired: 26,
    techLevelRequired: 1,
    setupDurationMonths: 2,
    riskProfile: 'LOW',
    requiresPostFirstGate: false,
    descriptionThai: 'พัฒนาโครงสร้างพื้นฐาน อาคารพาณิชย์ และระบบพลังงานแสงอาทิตย์'
  },
  // 7 Post-First-Gate Hunter Industries (Strictly gated!)
  {
    id: 'ind_hnt_06_manastone_refinery',
    nameThai: 'โรงกลั่นและสกัดพลังงานหินเวทเกต',
    world: 'hunter',
    sector: 'GATE_INDUSTRY',
    inputCommodityIds: ['cmd_hnt_21_mana_stone_e', 'cmd_hnt_22_mana_stone_c', 'cmd_hnt_54_ether_catalyst_powder'],
    outputCommodityIds: ['cmd_hnt_25_refined_ether_cell', 'cmd_hnt_47_ether_coolant'],
    minStartupCapital: 980,
    baseMonthlyOpEx: 250,
    baseLaborRequired: 12,
    minIntRequired: 36,
    techLevelRequired: 2,
    setupDurationMonths: 3,
    riskProfile: 'HIGH',
    requiresPostFirstGate: true,
    descriptionThai: 'แปรรูปหินเวทดิบจากเกตเป็นเซลล์พลังงานอีเธอร์ป้อนอุตสาหกรรมทั้งประเทศ'
  },
  {
    id: 'ind_hnt_07_ether_power_grid',
    nameThai: 'โรงไฟฟ้าอีเธอร์และระบบส่งกำลังมหานคร',
    world: 'hunter',
    sector: 'GATE_INDUSTRY',
    inputCommodityIds: ['cmd_hnt_25_refined_ether_cell', 'cmd_hnt_47_ether_coolant'],
    outputCommodityIds: ['cmd_hnt_26_ether_grid_capacitor'],
    minStartupCapital: 1350,
    baseMonthlyOpEx: 320,
    baseLaborRequired: 14,
    minIntRequired: 42,
    techLevelRequired: 3,
    setupDurationMonths: 4,
    riskProfile: 'MEDIUM',
    requiresPostFirstGate: true,
    descriptionThai: 'ผลิตและจ่ายไฟฟ้าพลังงานอีเธอร์ความเสถียรสูงให้เขตมหานคร'
  },
  {
    id: 'ind_hnt_08_hunter_gear_factory',
    nameThai: 'โรงงานยุทธภัณฑ์และอาวุธโลหะอีเธอร์',
    world: 'hunter',
    sector: 'GATE_INDUSTRY',
    inputCommodityIds: ['cmd_hnt_27_gate_iron_ore', 'cmd_hnt_29_monster_chitin', 'cmd_hnt_16_ballistic_kevlar'],
    outputCommodityIds: ['cmd_hnt_28_ether_steel_ingot', 'cmd_hnt_37_hunter_alloy_blade', 'cmd_hnt_40_chitin_tactical_suit'],
    minStartupCapital: 1050,
    baseMonthlyOpEx: 265,
    baseLaborRequired: 13,
    minIntRequired: 36,
    techLevelRequired: 2,
    setupDurationMonths: 3,
    riskProfile: 'HIGH',
    requiresPostFirstGate: true,
    descriptionThai: 'ผลิตอาวุธและชุดเกราะเฉพาะทางสำหรับฮันเตอร์และกองกำลังป้องกันภัยเกต'
  },
  {
    id: 'ind_hnt_09_gate_sensor_tech',
    nameThai: 'ศูนย์เทคโนโลยีเรดาร์ตรวจจับรอยแยกและชิปอีเธอร์',
    world: 'hunter',
    sector: 'GATE_INDUSTRY',
    inputCommodityIds: ['cmd_hnt_48_gate_mineral_silica', 'cmd_hnt_01_semiconductor', 'cmd_hnt_20_precision_optics'],
    outputCommodityIds: ['cmd_hnt_35_mana_detector_unit', 'cmd_hnt_49_ether_processor_chip', 'cmd_hnt_36_gate_radar_array'],
    minStartupCapital: 1200,
    baseMonthlyOpEx: 290,
    baseLaborRequired: 11,
    minIntRequired: 45,
    techLevelRequired: 3,
    setupDurationMonths: 3,
    riskProfile: 'HIGH',
    requiresPostFirstGate: true,
    descriptionThai: 'พัฒนาเครื่องวัดแรงก์เกต โดรนทนคลื่นมิติ และชิปประมวลผลอีเธอร์'
  },
  {
    id: 'ind_hnt_10_monster_bioprocessing',
    nameThai: 'ศูนย์แปรรูปชีววัสดุอสูรและเซรั่มฮันเตอร์',
    world: 'hunter',
    sector: 'GATE_INDUSTRY',
    inputCommodityIds: ['cmd_hnt_32_ether_blood_plasma', 'cmd_hnt_31_monster_venom', 'cmd_hnt_55_dungeon_herb_extract'],
    outputCommodityIds: ['cmd_hnt_33_hunter_regen_serum', 'cmd_hnt_34_ether_stabilizer_drug', 'cmd_hnt_51_monster_bone_composite'],
    minStartupCapital: 880,
    baseMonthlyOpEx: 225,
    baseLaborRequired: 10,
    minIntRequired: 38,
    techLevelRequired: 2,
    setupDurationMonths: 2,
    riskProfile: 'MEDIUM',
    requiresPostFirstGate: true,
    descriptionThai: 'สกัดพลาสมามอนสเตอร์เป็นเซรั่มฟื้นฟูและยาต้านอาการพิษอีเธอร์'
  },
  {
    id: 'ind_hnt_11_raid_support_supply',
    nameThai: 'ศูนย์สนับสนุนทีมเรดและอุปกรณ์พอร์ตเตอร์',
    world: 'hunter',
    sector: 'GATE_INDUSTRY',
    inputCommodityIds: ['cmd_hnt_06_titanium_alloy', 'cmd_hnt_15_cold_chain_food', 'cmd_hnt_21_mana_stone_e'],
    outputCommodityIds: ['cmd_hnt_42_porter_exosuit', 'cmd_hnt_43_gate_flare_beacon', 'cmd_hnt_56_hunter_ration_pack'],
    minStartupCapital: 640,
    baseMonthlyOpEx: 165,
    baseLaborRequired: 9,
    minIntRequired: 28,
    techLevelRequired: 1,
    setupDurationMonths: 2,
    riskProfile: 'LOW',
    requiresPostFirstGate: true,
    descriptionThai: 'จัดจำหน่ายโครงเสริมแรงพอร์ตเตอร์ เสบียงเรด และชุดสื่อสารในเกต'
  },
  {
    id: 'ind_hnt_12_containment_eng',
    nameThai: 'วิศวกรรมกักกันรอยแยกและหลุมหลบภัยเมือง',
    world: 'hunter',
    sector: 'GATE_INDUSTRY',
    inputCommodityIds: ['cmd_hnt_28_ether_steel_ingot', 'cmd_hnt_23_mana_stone_a', 'cmd_hnt_13_concrete_steel'],
    outputCommodityIds: ['cmd_hnt_44_ether_shield_module', 'cmd_hnt_45_dimensional_anchor', 'cmd_hnt_52_gate_shelter_kit'],
    minStartupCapital: 1450,
    baseMonthlyOpEx: 345,
    baseLaborRequired: 16,
    minIntRequired: 48,
    techLevelRequired: 3,
    setupDurationMonths: 4,
    riskProfile: 'HIGH',
    requiresPostFirstGate: true,
    descriptionThai: 'สร้างกำแพงพลังงานป้องกันดันเจี้ยนเบรกและสมอตรึงความเสถียรเกต'
  }
];

/**
 * Production Recipes with real input deduction and real output creation
 */
export const PRODUCTION_RECIPES: ProductionRecipe[] = [
  // Common Recipes (6)
  {
    id: 'rec_com_01_smelt_steel',
    nameThai: 'ถลุงเหล็กกล้ามาตรฐาน',
    world: 'common',
    inputs: [
      { commodityId: 'cmd_com_09_iron_ore', quantity: 2 },
      { commodityId: 'cmd_com_11_coal', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_com_15_steel_ingot', quantity: 2 }],
    laborCost: 14,
    energyOrManaCost: 6,
    requiredTechLevel: 1,
    durationMonths: 1,
    descriptionThai: 'หลอมแร่เหล็กดิบกับถ่านหินเป็นเหล็กกล้าแท่งคุณภาพมาตรฐาน'
  },
  {
    id: 'rec_com_02_pack_rations',
    nameThai: 'แปรรูปเสบียงแห้งเดินทางไกล',
    world: 'common',
    inputs: [
      { commodityId: 'cmd_com_01_grain', quantity: 2 },
      { commodityId: 'cmd_com_04_salt', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_com_05_rations', quantity: 2 }],
    laborCost: 10,
    energyOrManaCost: 4,
    requiredTechLevel: 1,
    durationMonths: 1,
    descriptionThai: 'ถนอมอาหารเป็นเสบียงแห้งเก็บได้นานสำหรับคาราวานและภารกิจ'
  },
  {
    id: 'rec_com_03_weave_textiles',
    nameThai: 'ทอผ้าและสิ่งทอสำเร็จรูป',
    world: 'common',
    inputs: [{ commodityId: 'cmd_com_13_raw_cotton_wool', quantity: 2 }],
    outputs: [{ commodityId: 'cmd_com_16_textiles', quantity: 2 }],
    laborCost: 12,
    energyOrManaCost: 4,
    requiredTechLevel: 1,
    durationMonths: 1,
    descriptionThai: 'แปรรูปเส้นใยดิบเป็นผ้าทอสำหรับตลาดเมือง'
  },
  {
    id: 'rec_com_04_craft_tools',
    nameThai: 'ผลิตเครื่องมือช่างมาตรฐาน',
    world: 'common',
    inputs: [
      { commodityId: 'cmd_com_15_steel_ingot', quantity: 1 },
      { commodityId: 'cmd_com_07_timber', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_com_19_tools', quantity: 2 }],
    laborCost: 16,
    energyOrManaCost: 6,
    requiredTechLevel: 1,
    durationMonths: 1,
    descriptionThai: 'ประกอบเครื่องมือช่างคุณภาพสูงป้อนภาคก่อสร้างและเหมือง'
  },
  {
    id: 'rec_com_05_assemble_medkit',
    nameThai: 'จัดชุดปฐมพยาบาลมาตรฐาน',
    world: 'common',
    inputs: [
      { commodityId: 'cmd_com_21_basic_herbs', quantity: 2 },
      { commodityId: 'cmd_com_16_textiles', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_com_22_medical_kit', quantity: 2 }],
    laborCost: 12,
    energyOrManaCost: 4,
    requiredTechLevel: 1,
    durationMonths: 1,
    descriptionThai: 'รวมสมุนไพรและผ้าพันแผลเป็นชุดปฐมพยาบาลพร้อมใช้งาน'
  },
  {
    id: 'rec_com_06_forge_standard_gear',
    nameThai: 'ผลิตยุทธภัณฑ์และเกราะพื้นฐาน',
    world: 'common',
    inputs: [
      { commodityId: 'cmd_com_15_steel_ingot', quantity: 2 },
      { commodityId: 'cmd_com_14_raw_hide', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_com_25_protective_vest', quantity: 2 }],
    laborCost: 22,
    energyOrManaCost: 8,
    requiredTechLevel: 1,
    durationMonths: 1,
    descriptionThai: 'ขึ้นรูปชุดเกราะป้องกันพื้นฐานสำหรับหน่วยรักษาความปลอดภัย'
  },

  // Isekai Recipes (10)
  {
    id: 'rec_isk_01_smelt_mithril',
    nameThai: 'ถลุงแท่งโลหะมิธริลบริสุทธิ์',
    world: 'isekai',
    industryId: 'ind_isk_03_arcane_smithy',
    inputs: [
      { commodityId: 'cmd_isk_03_mithril_ore', quantity: 2 },
      { commodityId: 'cmd_isk_33_dwarven_charcoal', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_isk_04_mithril_ingot', quantity: 2 }],
    laborCost: 35,
    energyOrManaCost: 18,
    minInt: 24,
    requiredTechLevel: 1,
    durationMonths: 1,
    descriptionThai: 'ถลุงแร่มิธริลด้วยเตาไฟอุณหภูมิสูงเป็นแท่งมิธริลบริสุทธิ์'
  },
  {
    id: 'rec_isk_02_forge_mithril_sword',
    nameThai: 'ตีดาบมิธริลสลักอักขระ',
    world: 'isekai',
    industryId: 'ind_isk_03_arcane_smithy',
    inputs: [
      { commodityId: 'cmd_isk_04_mithril_ingot', quantity: 1 },
      { commodityId: 'cmd_isk_01_mana_crystal_low', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_isk_41_mithril_sword', quantity: 1 }],
    laborCost: 42,
    energyOrManaCost: 22,
    minInt: 28,
    requiredTechLevel: 2,
    durationMonths: 1,
    descriptionThai: 'หลอมดาบมิธริลประสานวงจรผลึกมานาเพื่อส่งมอบแก่กิลด์และอัศวิน'
  },
  {
    id: 'rec_isk_03_brew_healing_potion',
    nameThai: 'ปรุงโพชั่นฟื้นฟูระดับต้น',
    world: 'isekai',
    industryId: 'ind_isk_04_alchemy_atelier',
    inputs: [
      { commodityId: 'cmd_isk_16_moonleaf_herb', quantity: 2 },
      { commodityId: 'cmd_com_18_glassware', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_isk_18_healing_potion_low', quantity: 2 }],
    laborCost: 18,
    energyOrManaCost: 10,
    minInt: 22,
    requiredTechLevel: 1,
    durationMonths: 1,
    descriptionThai: 'สกัดสมุนไพรใบจันทราบรรจุขวดแก้วเป็นโพชั่นฟื้นฟูมาตรฐาน'
  },
  {
    id: 'rec_isk_04_brew_high_potion',
    nameThai: 'กลั่นมหาโพชั่นฟื้นฟูระดับสูง',
    world: 'isekai',
    industryId: 'ind_isk_04_alchemy_atelier',
    inputs: [
      { commodityId: 'cmd_isk_18_healing_potion_low', quantity: 1 },
      { commodityId: 'cmd_isk_25_mandrake_root', quantity: 1 },
      { commodityId: 'cmd_isk_23_alchemical_solvent', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_isk_19_healing_potion_high', quantity: 2 }],
    laborCost: 34,
    energyOrManaCost: 20,
    minInt: 34,
    requiredTechLevel: 2,
    durationMonths: 1,
    descriptionThai: 'ตำรับแปรธาตุชั้นสูงสำหรับนักผจญภัยแนวหน้า'
  },
  {
    id: 'rec_isk_05_scribe_offense_scroll',
    nameThai: 'จารึกม้วนคัมภีร์เวทโจมตี',
    world: 'isekai',
    industryId: 'ind_isk_05_rune_press',
    inputs: [
      { commodityId: 'cmd_isk_07_arcane_ink', quantity: 1 },
      { commodityId: 'cmd_isk_08_rune_parchment', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_isk_09_spell_scroll_offense', quantity: 2 }],
    laborCost: 28,
    energyOrManaCost: 18,
    minInt: 32,
    requiredTechLevel: 1,
    durationMonths: 1,
    descriptionThai: 'ลงอักขระเวทโจมตีบนหนังมอนสเตอร์พร้อมใช้งานทันที'
  },
  {
    id: 'rec_isk_06_refine_mana_crystal',
    nameThai: 'กลั่นผลึกมานาบริสุทธิ์ระดับสูง',
    world: 'isekai',
    industryId: 'ind_isk_08_crystal_refinery',
    inputs: [
      { commodityId: 'cmd_isk_01_mana_crystal_low', quantity: 3 },
      { commodityId: 'cmd_isk_06_starstone_dust', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_isk_02_mana_crystal_high', quantity: 2 }],
    laborCost: 32,
    energyOrManaCost: 24,
    minInt: 34,
    requiredTechLevel: 2,
    durationMonths: 1,
    descriptionThai: 'ควบรวมผลึกมานาขนาดเล็กให้เป็นผลึกความบริสุทธิ์สูง'
  },
  {
    id: 'rec_isk_07_weave_elven_silk',
    nameThai: 'ทอผ้าไหมแสงจันทร์เอลฟ์',
    world: 'isekai',
    industryId: 'ind_isk_09_elven_textile',
    inputs: [
      { commodityId: 'cmd_isk_36_spider_silk', quantity: 2 },
      { commodityId: 'cmd_isk_06_starstone_dust', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_isk_51_elven_silk', quantity: 2 }],
    laborCost: 26,
    energyOrManaCost: 12,
    minInt: 24,
    requiredTechLevel: 1,
    durationMonths: 1,
    descriptionThai: 'ผสมใยแมงมุมดันเจี้ยนกับผงศิลาดาราเป็นผ้าไหมหรูหรา'
  },
  {
    id: 'rec_isk_08_build_skyship_parts',
    nameThai: 'ประกอบชิ้นส่วนเรือเหาะเวทมนตร์',
    world: 'isekai',
    industryId: 'ind_isk_07_skyship_yard',
    inputs: [
      { commodityId: 'cmd_isk_32_elven_ironwood', quantity: 2 },
      { commodityId: 'cmd_isk_02_mana_crystal_high', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_isk_48_skyship_parts', quantity: 2 }],
    laborCost: 52,
    energyOrManaCost: 28,
    minInt: 40,
    requiredTechLevel: 2,
    durationMonths: 1,
    descriptionThai: 'สร้างชิ้นส่วนควบคุมการลอยตัวและใบเรือเวทมนตร์'
  },
  {
    id: 'rec_isk_09_craft_wyvern_cloak',
    nameThai: 'ตัดเย็บผ้าคลุมหนังไวเวิร์นกันเวท',
    world: 'isekai',
    industryId: 'ind_isk_11_adventurer_outfitter',
    inputs: [
      { commodityId: 'cmd_isk_28_wyvern_leather', quantity: 1 },
      { commodityId: 'cmd_isk_36_spider_silk', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_isk_44_wyvern_cloak', quantity: 1 }],
    laborCost: 28,
    energyOrManaCost: 10,
    minInt: 22,
    requiredTechLevel: 1,
    durationMonths: 1,
    descriptionThai: 'เย็บเกราะคลุมกันไฟและพิษสำหรับนักผจญภัย'
  },
  {
    id: 'rec_isk_10_build_golem_core',
    nameThai: 'ประกอบแกนควบคุมโกเลมเวทมนตร์',
    world: 'isekai',
    industryId: 'ind_isk_12_golem_workshop',
    inputs: [
      { commodityId: 'cmd_isk_04_mithril_ingot', quantity: 1 },
      { commodityId: 'cmd_isk_02_mana_crystal_high', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_isk_11_golem_core', quantity: 2 }],
    laborCost: 56,
    energyOrManaCost: 30,
    minInt: 44,
    requiredTechLevel: 3,
    durationMonths: 1,
    descriptionThai: 'หัวใจควบคุมโกเลมแรงงานและโกเลมป้องกันป้อมปราการ'
  },

  // Hunter Pre-Gate Recipes (4)
  {
    id: 'rec_hnt_01_fab_semiconductor',
    nameThai: 'ผลิตชิปเซมิคอนดักเตอร์ความแม่นยำสูง',
    world: 'hunter',
    industryId: 'ind_hnt_03_electronics_plant',
    inputs: [
      { commodityId: 'cmd_hnt_05_rare_earth', quantity: 1 },
      { commodityId: 'cmd_com_10_copper_ore', quantity: 2 }
    ],
    outputs: [{ commodityId: 'cmd_hnt_01_semiconductor', quantity: 2 }],
    laborCost: 34,
    energyOrManaCost: 16,
    minInt: 30,
    requiredTechLevel: 1,
    requiresPostFirstGate: false,
    durationMonths: 1,
    descriptionThai: 'แปรรูปแร่หายากและทองแดงเป็นแผงวงจรความแม่นยำสูง'
  },
  {
    id: 'rec_hnt_02_produce_pharma',
    nameThai: 'ผลิตเวชภัณฑ์โรงพยาบาลและยาปฏิชีวนะ',
    world: 'hunter',
    industryId: 'ind_hnt_02_biotech_pharma',
    inputs: [
      { commodityId: 'cmd_hnt_08_biotech_reagent', quantity: 1 },
      { commodityId: 'cmd_com_18_glassware', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_hnt_09_pharma_pack', quantity: 2 }],
    laborCost: 26,
    energyOrManaCost: 12,
    minInt: 30,
    requiredTechLevel: 1,
    requiresPostFirstGate: false,
    durationMonths: 1,
    descriptionThai: 'ผลิตเวชภัณฑ์มาตรฐานโรงพยาบาลป้อนระบบสาธารณสุข'
  },
  {
    id: 'rec_hnt_03_assemble_drone',
    nameThai: 'ประกอบโดรนสำรวจและขนส่งอัตโนมัติ',
    world: 'hunter',
    industryId: 'ind_hnt_03_electronics_plant',
    inputs: [
      { commodityId: 'cmd_hnt_01_semiconductor', quantity: 1 },
      { commodityId: 'cmd_hnt_04_industrial_polymer', quantity: 1 },
      { commodityId: 'cmd_hnt_02_lithium_cell', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_hnt_12_industrial_drone', quantity: 2 }],
    laborCost: 38,
    energyOrManaCost: 14,
    minInt: 32,
    requiredTechLevel: 1,
    requiresPostFirstGate: false,
    durationMonths: 1,
    descriptionThai: 'ประกอบโดรนพาณิชย์สำหรับโลจิสติกส์และงานสำรวจ'
  },
  {
    id: 'rec_hnt_04_build_solar',
    nameThai: 'ประกอบแผงพลังงานแสงอาทิตย์',
    world: 'hunter',
    industryId: 'ind_hnt_05_urban_construction',
    inputs: [
      { commodityId: 'cmd_hnt_04_industrial_polymer', quantity: 1 },
      { commodityId: 'cmd_hnt_02_lithium_cell', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_hnt_14_solar_module', quantity: 2 }],
    laborCost: 22,
    energyOrManaCost: 10,
    minInt: 24,
    requiredTechLevel: 1,
    requiresPostFirstGate: false,
    durationMonths: 1,
    descriptionThai: 'ผลิตชุดพลังงานสะอาดสำหรับนิคมอุตสาหกรรมและชุมชน'
  },

  // Hunter Post-First-Gate Recipes (8 - strictly gated!)
  {
    id: 'rec_hnt_05_refine_ether_cell',
    nameThai: 'กลั่นเซลล์พลังงานอีเธอร์บริสุทธิ์',
    world: 'hunter',
    industryId: 'ind_hnt_06_manastone_refinery',
    inputs: [
      { commodityId: 'cmd_hnt_21_mana_stone_e', quantity: 2 },
      { commodityId: 'cmd_hnt_22_mana_stone_c', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_hnt_25_refined_ether_cell', quantity: 2 }],
    laborCost: 42,
    energyOrManaCost: 20,
    minInt: 34,
    requiredTechLevel: 2,
    requiresPostFirstGate: true,
    durationMonths: 1,
    descriptionThai: 'สกัดพลังงานจากหินเวทเกตเป็นเซลล์ไฟฟ้าอีเธอร์มาตรฐานอุตสาหกรรม'
  },
  {
    id: 'rec_hnt_06_smelt_ether_steel',
    nameThai: 'หลอมเหล็กกล้าอีเธอร์บริสุทธิ์',
    world: 'hunter',
    industryId: 'ind_hnt_08_hunter_gear_factory',
    inputs: [
      { commodityId: 'cmd_hnt_27_gate_iron_ore', quantity: 2 },
      { commodityId: 'cmd_hnt_21_mana_stone_e', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_hnt_28_ether_steel_ingot', quantity: 2 }],
    laborCost: 44,
    energyOrManaCost: 22,
    minInt: 32,
    requiredTechLevel: 2,
    requiresPostFirstGate: true,
    durationMonths: 1,
    descriptionThai: 'หลอมแร่โลหะมิติผสานพลังงานหินเวทเป็นเหล็กกล้าอีเธอร์'
  },
  {
    id: 'rec_hnt_07_forge_hunter_suit',
    nameThai: 'ผลิตชุดเกราะยุทธวิธีเปลือกอสูร',
    world: 'hunter',
    industryId: 'ind_hnt_08_hunter_gear_factory',
    inputs: [
      { commodityId: 'cmd_hnt_29_monster_chitin', quantity: 2 },
      { commodityId: 'cmd_hnt_16_ballistic_kevlar', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_hnt_40_chitin_tactical_suit', quantity: 1 }],
    laborCost: 45,
    energyOrManaCost: 16,
    minInt: 34,
    requiredTechLevel: 2,
    requiresPostFirstGate: true,
    durationMonths: 1,
    descriptionThai: 'ประกอบชุดเกราะป้องกันสูงสำหรับฮันเตอร์หน่วยจู่โจม'
  },
  {
    id: 'rec_hnt_08_synth_regen_serum',
    nameThai: 'สังเคราะห์เซรั่มฟื้นฟูฉุกเฉินทีมเรด',
    world: 'hunter',
    industryId: 'ind_hnt_10_monster_bioprocessing',
    inputs: [
      { commodityId: 'cmd_hnt_32_ether_blood_plasma', quantity: 1 },
      { commodityId: 'cmd_hnt_09_pharma_pack', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_hnt_33_hunter_regen_serum', quantity: 2 }],
    laborCost: 38,
    energyOrManaCost: 16,
    minInt: 36,
    requiredTechLevel: 2,
    requiresPostFirstGate: true,
    durationMonths: 1,
    descriptionThai: 'สกัดพลาสมาชีวภาพอีเธอร์เป็นเซรั่มฟื้นฟูบาดแผลความเร็วสูง'
  },
  {
    id: 'rec_hnt_09_build_mana_detector',
    nameThai: 'ผลิตเครื่องตรวจวัดคลื่นรังสีเกต',
    world: 'hunter',
    industryId: 'ind_hnt_09_gate_sensor_tech',
    inputs: [
      { commodityId: 'cmd_hnt_01_semiconductor', quantity: 1 },
      { commodityId: 'cmd_hnt_21_mana_stone_e', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_hnt_35_mana_detector_unit', quantity: 2 }],
    laborCost: 36,
    energyOrManaCost: 14,
    minInt: 36,
    requiredTechLevel: 2,
    requiresPostFirstGate: true,
    durationMonths: 1,
    descriptionThai: 'ประกอบอุปกรณ์วัดระดับเกตสำหรับสมาคมฮันเตอร์และกิลด์'
  },
  {
    id: 'rec_hnt_10_fab_ether_cpu',
    nameThai: 'ผลิตชิปประมวลผลคลื่นอีเธอร์ (Ether-CPU)',
    world: 'hunter',
    industryId: 'ind_hnt_09_gate_sensor_tech',
    inputs: [
      { commodityId: 'cmd_hnt_48_gate_mineral_silica', quantity: 2 },
      { commodityId: 'cmd_hnt_01_semiconductor', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_hnt_49_ether_processor_chip', quantity: 2 }],
    laborCost: 52,
    energyOrManaCost: 24,
    minInt: 42,
    requiredTechLevel: 3,
    requiresPostFirstGate: true,
    durationMonths: 1,
    descriptionThai: 'ชิปรุ่นใหม่ที่ประมวลผลข้อมูลมิติได้เร็วกว่าซิลิคอนหลายเท่า'
  },
  {
    id: 'rec_hnt_11_build_exosuit',
    nameThai: 'ประกอบโครงเสริมแรงพอร์ตเตอร์',
    world: 'hunter',
    industryId: 'ind_hnt_11_raid_support_supply',
    inputs: [
      { commodityId: 'cmd_hnt_06_titanium_alloy', quantity: 1 },
      { commodityId: 'cmd_hnt_25_refined_ether_cell', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_hnt_42_porter_exosuit', quantity: 2 }],
    laborCost: 42,
    energyOrManaCost: 16,
    minInt: 30,
    requiredTechLevel: 2,
    requiresPostFirstGate: true,
    durationMonths: 1,
    descriptionThai: 'ชุดช่วยยกน้ำหนักสำหรับทีมลำเลียงทรัพยากรในดันเจี้ยน'
  },
  {
    id: 'rec_hnt_12_build_shield_module',
    nameThai: 'สร้างโมดูลกำแพงพลังงานป้องกันเกตเบรก',
    world: 'hunter',
    industryId: 'ind_hnt_12_containment_eng',
    inputs: [
      { commodityId: 'cmd_hnt_28_ether_steel_ingot', quantity: 1 },
      { commodityId: 'cmd_hnt_23_mana_stone_a', quantity: 1 }
    ],
    outputs: [{ commodityId: 'cmd_hnt_44_ether_shield_module', quantity: 2 }],
    laborCost: 62,
    energyOrManaCost: 30,
    minInt: 46,
    requiredTechLevel: 3,
    requiresPostFirstGate: true,
    durationMonths: 1,
    descriptionThai: 'แนวป้องกันพลังงานระดับยุทธศาสตร์สำหรับมหานครยุคเกต'
  }
];

/**
 * Initial Resource Sources per World (RENEWABLE, NON_RENEWABLE, DUNGEON_DEPENDENT)
 */
export function buildInitialResourceSources(world: WorldType, firstGateOpened: boolean): ResourceSourceState[] {
  if (world === 'isekai') {
    return [
      {
        sourceId: 'res_isk_aurea_grain',
        regionId: 'reg_isekai_aurea_plains',
        nameThai: 'ทุ่งธัญพืชหลวงออร์เรีย',
        commodityId: 'cmd_com_01_grain',
        sourceType: 'RENEWABLE',
        maxCapacity: 5000,
        remainingReserve: 5000,
        monthlyOutputRate: 180,
        regenRateMonthly: 185,
        depletionPenalty: 0,
        active: true
      },
      {
        sourceId: 'res_isk_aurea_herbs',
        regionId: 'reg_isekai_aurea_plains',
        nameThai: 'สวนสมุนไพรดอกสุริยันออร์เรีย',
        commodityId: 'cmd_isk_17_sunbloom_petal',
        sourceType: 'RENEWABLE',
        maxCapacity: 2400,
        remainingReserve: 2400,
        monthlyOutputRate: 85,
        regenRateMonthly: 90,
        depletionPenalty: 0,
        active: true
      },
      {
        sourceId: 'res_isk_valeria_mithril',
        regionId: 'reg_isekai_valeria_fortress',
        nameThai: 'เหมืองแร่มิธริลเทือกเขาวาเลเรีย',
        commodityId: 'cmd_isk_03_mithril_ore',
        sourceType: 'NON_RENEWABLE',
        maxCapacity: 3600,
        remainingReserve: 3600,
        monthlyOutputRate: 55,
        regenRateMonthly: 0,
        depletionPenalty: 0,
        active: true
      },
      {
        sourceId: 'res_isk_valeria_iron',
        regionId: 'reg_isekai_valeria_fortress',
        nameThai: 'เหมืองเหล็กและถ่านอัคคีวาเลเรีย',
        commodityId: 'cmd_com_09_iron_ore',
        sourceType: 'NON_RENEWABLE',
        maxCapacity: 6000,
        remainingReserve: 6000,
        monthlyOutputRate: 110,
        regenRateMonthly: 0,
        depletionPenalty: 0,
        active: true
      },
      {
        sourceId: 'res_isk_sylvan_ironwood',
        regionId: 'reg_isekai_sylvan_port',
        nameThai: 'ป่าไม้เหล็กโบราณซิลแวน',
        commodityId: 'cmd_isk_32_elven_ironwood',
        sourceType: 'RENEWABLE',
        maxCapacity: 3200,
        remainingReserve: 3200,
        monthlyOutputRate: 70,
        regenRateMonthly: 72,
        depletionPenalty: 0,
        active: true
      },
      {
        sourceId: 'res_isk_solaris_dungeon_crystal',
        regionId: 'reg_isekai_solaris',
        nameThai: 'เขาวงกตผลึกมานารอบนครโซลาริส',
        commodityId: 'cmd_isk_01_mana_crystal_low',
        sourceType: 'DUNGEON_DEPENDENT',
        maxCapacity: 4000,
        remainingReserve: 4000,
        monthlyOutputRate: 95,
        regenRateMonthly: 95,
        depletionPenalty: 0,
        active: true
      },
      {
        sourceId: 'res_isk_valeria_wyvern',
        regionId: 'reg_isekai_valeria_fortress',
        nameThai: 'รังอสูรไวเวิร์นหุบเขาหิมะ',
        commodityId: 'cmd_isk_28_wyvern_leather',
        sourceType: 'DUNGEON_DEPENDENT',
        maxCapacity: 2000,
        remainingReserve: 2000,
        monthlyOutputRate: 42,
        regenRateMonthly: 42,
        depletionPenalty: 0,
        active: true
      }
    ];
  }

  return [
    {
      sourceId: 'res_hnt_west_rare_earth',
      regionId: 'reg_hunter_west_ether_valley',
      nameThai: 'เหมืองแร่หายากหุบเขาตะวันตก',
      commodityId: 'cmd_hnt_05_rare_earth',
      sourceType: 'NON_RENEWABLE',
      maxCapacity: 4800,
      remainingReserve: 4800,
      monthlyOutputRate: 80,
      regenRateMonthly: 0,
      depletionPenalty: 0,
      active: true,
      requiresPostFirstGate: false
    },
    {
      sourceId: 'res_hnt_east_fuel_port',
      regionId: 'reg_hunter_east_bay',
      nameThai: 'คลังเชื้อเพลิงและท่าเรืออ่าวตะวันออก',
      commodityId: 'cmd_hnt_03_aviation_fuel',
      sourceType: 'RENEWABLE',
      maxCapacity: 5000,
      remainingReserve: 5000,
      monthlyOutputRate: 140,
      regenRateMonthly: 145,
      depletionPenalty: 0,
      active: true,
      requiresPostFirstGate: false
    },
    {
      sourceId: 'res_hnt_bkk_agri_supply',
      regionId: 'reg_hunter_neo_bangkok',
      nameThai: 'ศูนย์อาหารและเกษตรกรรมรอบมหานคร',
      commodityId: 'cmd_com_01_grain',
      sourceType: 'RENEWABLE',
      maxCapacity: 6000,
      remainingReserve: 6000,
      monthlyOutputRate: 210,
      regenRateMonthly: 215,
      depletionPenalty: 0,
      active: true,
      requiresPostFirstGate: false
    },
    {
      sourceId: 'res_hnt_north_semicon',
      regionId: 'reg_hunter_cyber_north',
      nameThai: 'นิคมผลิตชิปและพอลิเมอร์ไซเบอร์เหนือ',
      commodityId: 'cmd_hnt_01_semiconductor',
      sourceType: 'RENEWABLE',
      maxCapacity: 4000,
      remainingReserve: 4000,
      monthlyOutputRate: 95,
      regenRateMonthly: 100,
      depletionPenalty: 0,
      active: true,
      requiresPostFirstGate: false
    },
    {
      sourceId: 'res_hnt_gate_manastone_e',
      regionId: 'reg_hunter_west_ether_valley',
      nameThai: 'พื้นที่เก็บกู้หินเวทเกตหุบเขาอีเธอร์',
      commodityId: 'cmd_hnt_21_mana_stone_e',
      sourceType: 'DUNGEON_DEPENDENT',
      maxCapacity: 4500,
      remainingReserve: 4500,
      monthlyOutputRate: 110,
      regenRateMonthly: 110,
      depletionPenalty: 0,
      active: firstGateOpened,
      requiresPostFirstGate: true
    },
    {
      sourceId: 'res_hnt_gate_iron',
      regionId: 'reg_hunter_west_ether_valley',
      nameThai: 'แหล่งแร่โลหะมิติรอยแยกตะวันตก',
      commodityId: 'cmd_hnt_27_gate_iron_ore',
      sourceType: 'DUNGEON_DEPENDENT',
      maxCapacity: 3200,
      remainingReserve: 3200,
      monthlyOutputRate: 65,
      regenRateMonthly: 65,
      depletionPenalty: 0,
      active: firstGateOpened,
      requiresPostFirstGate: true
    },
    {
      sourceId: 'res_hnt_gate_chitin',
      regionId: 'reg_hunter_neo_bangkok',
      nameThai: 'ศูนย์รับซื้อซากมอนสเตอร์สมาคมฮันเตอร์',
      commodityId: 'cmd_hnt_29_monster_chitin',
      sourceType: 'DUNGEON_DEPENDENT',
      maxCapacity: 3000,
      remainingReserve: 3000,
      monthlyOutputRate: 60,
      regenRateMonthly: 60,
      depletionPenalty: 0,
      active: firstGateOpened,
      requiresPostFirstGate: true
    }
  ];
}

/**
 * Inter-Regional Trade Routes with real transit times (1-3 months), costs, and risks
 */
export function buildInitialTradeRoutes(world: WorldType): TradeRouteState[] {
  if (world === 'isekai') {
    return [
      {
        routeId: 'rt_isk_solaris_aurea',
        nameThai: 'ทางหลวงเสบียง โซลาริส ↔ ที่ราบออร์เรีย',
        fromRegionId: 'reg_isekai_solaris',
        toRegionId: 'reg_isekai_aurea_plains',
        distanceMonths: 1,
        baseTransportCostPerUnit: 3,
        riskRate: 0.03,
        status: 'OPEN'
      },
      {
        routeId: 'rt_isk_solaris_valeria',
        nameThai: 'เส้นทางเหมืองเหนือ โซลาริส ↔ ป้อมวาเลเรีย',
        fromRegionId: 'reg_isekai_solaris',
        toRegionId: 'reg_isekai_valeria_fortress',
        distanceMonths: 2,
        baseTransportCostPerUnit: 7,
        riskRate: 0.08,
        status: 'OPEN'
      },
      {
        routeId: 'rt_isk_solaris_sylvan',
        nameThai: 'เส้นทางพาณิชย์ตะวันตก โซลาริส ↔ เมืองท่าซิลแวน',
        fromRegionId: 'reg_isekai_solaris',
        toRegionId: 'reg_isekai_sylvan_port',
        distanceMonths: 2,
        baseTransportCostPerUnit: 6,
        riskRate: 0.05,
        status: 'OPEN'
      },
      {
        routeId: 'rt_isk_aurea_sylvan',
        nameThai: 'เส้นทางแม่น้ำออร์เรีย ↔ เมืองท่าซิลแวน',
        fromRegionId: 'reg_isekai_aurea_plains',
        toRegionId: 'reg_isekai_sylvan_port',
        distanceMonths: 1,
        baseTransportCostPerUnit: 4,
        riskRate: 0.04,
        status: 'OPEN'
      },
      {
        routeId: 'rt_isk_valeria_sylvan',
        nameThai: 'เส้นทางเรือเหาะวาเลเรีย ↔ เมืองท่าซิลแวน',
        fromRegionId: 'reg_isekai_valeria_fortress',
        toRegionId: 'reg_isekai_sylvan_port',
        distanceMonths: 3,
        baseTransportCostPerUnit: 10,
        riskRate: 0.09,
        status: 'OPEN'
      }
    ];
  }

  return [
    {
      routeId: 'rt_hnt_bkk_north',
      nameThai: 'รถไฟขนส่งความเร็วสูง นีโอ-แบงค็อก ↔ ไซเบอร์เหนือ',
      fromRegionId: 'reg_hunter_neo_bangkok',
      toRegionId: 'reg_hunter_cyber_north',
      distanceMonths: 1,
      baseTransportCostPerUnit: 3,
      riskRate: 0.02,
      status: 'OPEN'
    },
    {
      routeId: 'rt_hnt_bkk_east',
      nameThai: 'ทางด่วนขนส่งท่าเรือ นีโอ-แบงค็อก ↔ อ่าวตะวันออก',
      fromRegionId: 'reg_hunter_neo_bangkok',
      toRegionId: 'reg_hunter_east_bay',
      distanceMonths: 1,
      baseTransportCostPerUnit: 3,
      riskRate: 0.02,
      status: 'OPEN'
    },
    {
      routeId: 'rt_hnt_bkk_west',
      nameThai: 'เส้นทางลำเลียงทรัพยากร นีโอ-แบงค็อก ↔ หุบเขาอีเธอร์ตะวันตก',
      fromRegionId: 'reg_hunter_neo_bangkok',
      toRegionId: 'reg_hunter_west_ether_valley',
      distanceMonths: 2,
      baseTransportCostPerUnit: 7,
      riskRate: 0.07,
      status: 'OPEN'
    },
    {
      routeId: 'rt_hnt_north_east',
      nameThai: 'สายส่งอุตสาหกรรม ไซเบอร์เหนือ ↔ ท่าเรืออ่าวตะวันออก',
      fromRegionId: 'reg_hunter_cyber_north',
      toRegionId: 'reg_hunter_east_bay',
      distanceMonths: 1,
      baseTransportCostPerUnit: 4,
      riskRate: 0.03,
      status: 'OPEN'
    },
    {
      routeId: 'rt_hnt_north_west',
      nameThai: 'เส้นทางขนส่งวัตถุดิบ ไซเบอร์เหนือ ↔ หุบเขาอีเธอร์ตะวันตก',
      fromRegionId: 'reg_hunter_cyber_north',
      toRegionId: 'reg_hunter_west_ether_valley',
      distanceMonths: 2,
      baseTransportCostPerUnit: 8,
      riskRate: 0.08,
      status: 'OPEN'
    }
  ];
}

/**
 * 16 Economic Research Projects with real Economic Butterfly Effects
 */
export const ECONOMIC_RESEARCH_PROJECTS: EconomicResearchProjectDef[] = [
  {
    projectId: 'res_com_01_accounting',
    world: 'common',
    nameThai: 'ระบบบัญชีคู่และการควบคุมต้นทุนสมัยใหม่',
    category: 'FINANCE_MANAGEMENT',
    costTotal: 280,
    durationMonths: 4,
    minInt: 28,
    productionEfficiencyBonusPct: 8,
    worldAdoptionEffectThai: 'ลดต้นทุนดำเนินการธุรกิจในเครือและลดอัตราการสูญเสียทางการเงินทั้งภูมิภาค',
    descriptionThai: 'ยกระดับการตรวจสอบบัญชีและบริหารกระแสเงินสดของกิจการทุกประเภท'
  },
  {
    projectId: 'res_com_02_cold_storage',
    world: 'common',
    nameThai: 'มาตรฐานคลังสินค้าและการถนอมเสบียงระยะยาว',
    category: 'LOGISTICS',
    costTotal: 340,
    durationMonths: 5,
    minInt: 30,
    productionEfficiencyBonusPct: 10,
    worldAdoptionEffectThai: 'ลดความผันผวนของราคาอาหารและลดการเน่าเสียระหว่างขนส่งข้ามเมือง',
    descriptionThai: 'พัฒนาเทคนิคเก็บรักษาเสบียงและสมุนไพรเพื่อรองรับวิกฤตขาดแคลน'
  },
  {
    projectId: 'res_com_03_modular_workshop',
    world: 'common',
    nameThai: 'สายการผลิตแบบแบ่งงานเฉพาะทาง',
    category: 'PRODUCTION',
    costTotal: 420,
    durationMonths: 6,
    minInt: 34,
    productionEfficiencyBonusPct: 14,
    worldAdoptionEffectThai: 'เพิ่มกำลังการผลิตสินค้าอุตสาหกรรมและสร้างงานทักษะสูงเพิ่มขึ้น',
    descriptionThai: 'จัดระบบการผลิตเป็นขั้นตอนมาตรฐานเพื่อลดต้นทุนต่อหน่วย'
  },
  {
    projectId: 'res_com_04_risk_underwriting',
    world: 'common',
    nameThai: 'แบบจำลองประกันภัยขนส่งและประเมินความเสี่ยงสินเชื่อ',
    category: 'FINANCE_MANAGEMENT',
    costTotal: 480,
    durationMonths: 6,
    minInt: 38,
    productionEfficiencyBonusPct: 10,
    worldAdoptionEffectThai: 'ลดอัตราความเสียหายจากการขนส่งและขยายวงเงินการค้าระหว่างเมือง',
    descriptionThai: 'คำนวณความเสี่ยงเส้นทางค้าขายอย่างเป็นระบบเพื่อลดการขาดทุนจากเหตุสุดวิสัย'
  },
  // Isekai Research (6)
  {
    projectId: 'res_isk_01_mithril_furnace',
    world: 'isekai',
    nameThai: 'เตาหลอมแรงดันเวทประหยัดถ่านอัคคี',
    category: 'PRODUCTION',
    costTotal: 560,
    durationMonths: 6,
    minInt: 36,
    productionEfficiencyBonusPct: 16,
    worldAdoptionEffectThai: 'ลดต้นทุนการถลุงมิธริลและเพิ่มผลผลิตอาวุธเวทมนตร์ทั่วอาณาจักร',
    descriptionThai: 'ปรับปรุงการหมุนเวียนลมร้อนเวทมนตร์ในโรงหลอมศัสตรา'
  },
  {
    projectId: 'res_isk_02_mass_potion',
    world: 'isekai',
    nameThai: 'กระบวนการสกัดโพชั่นฟื้นฟูแบบต่อเนื่อง',
    category: 'MEDICAL_ALCHEMY',
    costTotal: 520,
    durationMonths: 5,
    minInt: 38,
    productionEfficiencyBonusPct: 15,
    worldAdoptionEffectThai: 'ทำให้โพชั่นฟื้นฟูมีราคาถูกลงและช่วยลดอัตราการเสียชีวิตของนักผจญภัย',
    descriptionThai: 'ออกแบบชุดกลั่นแก้วหลายชั้นลดการสูญเสียสมุนไพรใบจันทรา'
  },
  {
    projectId: 'res_isk_03_mana_irrigation',
    world: 'isekai',
    nameThai: 'ระบบชลประทานศิลาเวทต้านภัยแล้ง',
    category: 'ENERGY_MANA',
    costTotal: 640,
    durationMonths: 7,
    minInt: 40,
    productionEfficiencyBonusPct: 14,
    worldAdoptionEffectThai: 'ยกระดับผลผลิตธัญพืชในที่ราบออร์เรียและลดผลกระทบจากวิกฤตภัยแล้ง',
    descriptionThai: 'ใช้ผลึกมานาขับเคลื่อนปั๊มน้ำเข้าสู่พื้นที่เกษตรกรรม'
  },
  {
    projectId: 'res_isk_04_rune_printing',
    world: 'isekai',
    nameThai: 'แท่นพิมพ์อักขระเวทมนตร์มาตรฐาน',
    category: 'PRODUCTION',
    costTotal: 680,
    durationMonths: 7,
    minInt: 44,
    productionEfficiencyBonusPct: 18,
    worldAdoptionEffectThai: 'เพิ่มปริมาณม้วนคัมภีร์เวทในตลาดและลดต้นทุนด้านการศึกษาของสถาบันเวท',
    descriptionThai: 'ประดิษฐ์แม่พิมพ์อักขระที่ลดเวลาการเขียนม้วนคัมภีร์ลงครึ่งหนึ่ง'
  },
  {
    projectId: 'res_isk_05_skyship_freight',
    world: 'isekai',
    nameThai: 'เรือเหาะขนส่งสินค้าพิสัยไกล',
    category: 'LOGISTICS',
    costTotal: 920,
    durationMonths: 8,
    minInt: 48,
    productionEfficiencyBonusPct: 20,
    worldAdoptionEffectThai: 'ปฏิวัติการค้าข้ามภูเขาหิมะวาเลเรีย ลดต้นทุนขนส่งและเชื่อมตลาดทั้งทวีป',
    descriptionThai: 'เพิ่มความเสถียรของแกนลอยตัวเรือเหาะเพื่อบรรทุกสินค้าหนักข้ามภูมิภาค'
  },
  {
    projectId: 'res_isk_06_golem_automation',
    world: 'isekai',
    nameThai: 'โกเลมแรงงานเหมืองและโรงงานอัตโนมัติ',
    category: 'PRODUCTION',
    costTotal: 980,
    durationMonths: 9,
    minInt: 52,
    productionEfficiencyBonusPct: 22,
    worldAdoptionEffectThai: 'เพิ่มกำลังการขุดเหมืองและการผลิตอย่างก้าวกระโดด (Butterfly Effect ระดับอาณาจักร)',
    descriptionThai: 'สร้างโกเลมทำงานหนักลดอุบัติเหตุและต้นทุนแรงงานในเหมืองลึก'
  },
  // Hunter Research (6: 2 pre-Gate, 4 post-Gate)
  {
    projectId: 'res_hnt_01_smart_logistics',
    world: 'hunter',
    nameThai: 'ระบบจัดเส้นทางโลจิสติกส์และคลังสินค้าอัจฉริยะ',
    category: 'LOGISTICS',
    costTotal: 460,
    durationMonths: 5,
    minInt: 34,
    requiresPostFirstGate: false,
    productionEfficiencyBonusPct: 12,
    worldAdoptionEffectThai: 'ลดต้นทุนการขนส่งสินค้าทั่วเขตมหานครและท่าเรืออ่าวตะวันออก',
    descriptionThai: 'เพิ่มประสิทธิภาพการบริหารตู้คอนเทนเนอร์และโดรนส่งสินค้า'
  },
  {
    projectId: 'res_hnt_02_microchip_yield',
    world: 'hunter',
    nameThai: 'กระบวนการพิมพ์ชิปความแม่นยำสูงลดของเสีย',
    category: 'PRODUCTION',
    costTotal: 620,
    durationMonths: 6,
    minInt: 40,
    requiresPostFirstGate: false,
    productionEfficiencyBonusPct: 16,
    worldAdoptionEffectThai: 'เพิ่มกำลังผลิตเซมิคอนดักเตอร์และลดราคาสินค้าอิเล็กทรอนิกส์',
    descriptionThai: 'ยกระดับอัตราผลผลิตดีในสายการผลิตชิปของนิคมไซเบอร์เหนือ'
  },
  {
    projectId: 'res_hnt_03_ether_refining_v2',
    world: 'hunter',
    nameThai: 'เทคโนโลยีกลั่นหินเวทประสิทธิภาพสูงรุ่นที่ 2',
    category: 'ENERGY_MANA',
    costTotal: 780,
    durationMonths: 7,
    minInt: 44,
    requiresPostFirstGate: true,
    productionEfficiencyBonusPct: 18,
    worldAdoptionEffectThai: 'ลดต้นทุนไฟฟ้าอีเธอร์ทั้งประเทศและกระตุ้นการเปลี่ยนผ่านพลังงานยุคเกต',
    descriptionThai: 'เพิ่มปริมาณพลังงานที่สกัดได้จากหินเวทเกตระดับ E และ C'
  },
  {
    projectId: 'res_hnt_04_synthetic_serum',
    world: 'hunter',
    nameThai: 'เซรั่มฟื้นฟูอีเธอร์แบบสังเคราะห์ลดการพึ่งพามอนสเตอร์',
    category: 'MEDICAL_ALCHEMY',
    costTotal: 840,
    durationMonths: 7,
    minInt: 46,
    requiresPostFirstGate: true,
    productionEfficiencyBonusPct: 18,
    worldAdoptionEffectThai: 'สร้างความมั่นคงทางยาในยามเกิดวิกฤตเกตและลดการสูญเสียของฮันเตอร์',
    descriptionThai: 'สังเคราะห์โปรตีนอีเธอร์ในห้องแล็บช่วยเพิ่มปริมาณเซรั่มฟื้นฟูในตลาด'
  },
  {
    projectId: 'res_hnt_05_gate_early_warning',
    world: 'hunter',
    nameThai: 'เครือข่ายเรดาร์พยากรณ์เกตเบรกล่วงหน้า',
    category: 'LOGISTICS',
    costTotal: 960,
    durationMonths: 8,
    minInt: 50,
    requiresPostFirstGate: true,
    productionEfficiencyBonusPct: 15,
    worldAdoptionEffectThai: 'ลดความเสียหายทางเศรษฐกิจจากดันเจี้ยนเบรกและเพิ่มความเชื่อมั่นนักลงทุน',
    descriptionThai: 'ประมวลผลคลื่นมิติเพื่อเตือนภัยและอพยพสินค้าได้ก่อนเกตแตกตัว'
  },
  {
    projectId: 'res_hnt_06_ether_alloy_automation',
    world: 'hunter',
    nameThai: 'สายการผลิตหุ่นยนต์หลอมโลหะอีเธอร์อัตโนมัติ',
    category: 'PRODUCTION',
    costTotal: 1120,
    durationMonths: 9,
    minInt: 54,
    requiresPostFirstGate: true,
    productionEfficiencyBonusPct: 24,
    worldAdoptionEffectThai: 'ปฏิวัติอุตสาหกรรมยุทธภัณฑ์ฮันเตอร์และยกระดับมาตรฐานป้องกันภัยระดับชาติ',
    descriptionThai: 'ใช้แขนกลควบคุมด้วย Ether-CPU หลอมและขึ้นรูปเกราะอีเธอร์อย่างแม่นยำ'
  }
];
