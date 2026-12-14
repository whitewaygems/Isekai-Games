import { WorldType } from '../../types/game';
import {
  CivilizationProjectTemplate2,
  EnvironmentalResourceProfileDef2,
  EraDefinition2,
  EraTierId2,
  InfrastructureCategory2,
  InfrastructureDefinition2,
  InstitutionalEvolutionPath2,
  ResourceClassification2,
  TechnologyAdoptionPattern2,
  TechnologyDomainTag2,
} from '../types';

// =========================================================================
// 1. 12 DYNAMIC ERA PROFILES (6 ISEKAI + 6 HUNTER — Sections 6, 7, 8)
// =========================================================================

export const ERA_DEFINITIONS_12: EraDefinition2[] = [
  // ---------------- 6 ISEKAI CIVILIZATION ERAS ----------------
  {
    eraId: 'ERA_ISE_01_TRADITIONAL_KINGDOMS',
    order: 1,
    worldScope: 'isekai',
    nameTh: 'ยุคอาณาจักรและเวทมนตร์ดั้งเดิม',
    descriptionTh: 'สังคมเกษตรกรรม ช่างฝีมือ การค้าข้ามเมือง และสถาบันเวทมนตร์แบบดั้งเดิมภายใต้ราชอาณาจักร',
    requiredMilestones: [],
    requiredTechnologies: [],
    minDiscoveredTechCount: 0,
    requiredAdoptionConditions: { minAdoptedTechCount: 0, minAverageAdoptionPct: 0 },
    requiredInstitutionalConditions: { minOperationalInstitutions: 0, requiredInstitutionTypes: [] },
    requiredInfrastructure: { minOperationalAssets: 0, requiredCategories: [] },
    developmentThresholds: {},
    sustainMonths: 1,
    transitionRules: ['ยุคเริ่มต้นของโลกต่างมิติ'],
    regressionRules: { maxDegradedInfraRatio: 1, minDevelopmentFloor: 0, sustainDeclineMonths: 999 },
    availableContentTags: ['isekai_traditional', 'agriculture', 'guild_craft'],
    requiresPostFirstGate: false,
  },
  {
    eraId: 'ERA_ISE_02_ARCANE_SCHOLARSHIP',
    order: 2,
    worldScope: 'isekai',
    nameTh: 'ยุคการศึกษาศาสตร์เวท',
    descriptionTh: 'เกิดสถาบันศึกษาเวทอย่างเป็นระบบ มีการบันทึกตำราและวิจัยโครงสร้างมานาต่อเนื่อง',
    requiredMilestones: [],
    requiredTechnologies: ['tech_ise_01_mana_taxonomy'],
    minDiscoveredTechCount: 2,
    requiredAdoptionConditions: { minAdoptedTechCount: 1, minAverageAdoptionPct: 12 },
    requiredInstitutionalConditions: { minOperationalInstitutions: 1, requiredInstitutionTypes: ['EDUCATION', 'MAGIC_ACADEMY'] },
    requiredInfrastructure: { minOperationalAssets: 1, requiredCategories: ['EDUCATIONAL_FACILITY'] },
    developmentThresholds: { knowledge: 26, education: 24, magic: 22 },
    sustainMonths: 3,
    transitionRules: ['ต้องมีสถาบันการศึกษาหรือสำนักเวทเปิดทำการจริง', 'มีองค์ความรู้และการวิจัยศาสตร์เวทอย่างต่อเนื่อง'],
    regressionRules: { maxDegradedInfraRatio: 0.75, minDevelopmentFloor: 14, sustainDeclineMonths: 6 },
    availableContentTags: ['arcane_scholarship', 'runic_archive', 'mana_research'],
    requiresPostFirstGate: false,
  },
  {
    eraId: 'ERA_ISE_03_MAGICAL_INNOVATION',
    order: 3,
    worldScope: 'isekai',
    nameTh: 'ยุคสิ่งประดิษฐ์เวทมนตร์',
    descriptionTh: 'แบบแปลนอุปกรณ์เวทมนตร์ผ่านการทดสอบและเริ่มนำไปประยุกต์ในเกษตรกรรม การแพทย์ และโรงช่าง',
    requiredMilestones: [],
    requiredTechnologies: ['tech_ise_01_mana_taxonomy', 'tech_ise_05_runic_blueprint_std'],
    minDiscoveredTechCount: 5,
    requiredAdoptionConditions: { minAdoptedTechCount: 3, minAverageAdoptionPct: 22 },
    requiredInstitutionalConditions: { minOperationalInstitutions: 2, requiredInstitutionTypes: ['RESEARCH'] },
    requiredInfrastructure: { minOperationalAssets: 2, requiredCategories: ['RESEARCH_FACILITY', 'PRODUCTION_FACILITY'] },
    developmentThresholds: { knowledge: 40, magic: 36, technology: 32 },
    sustainMonths: 4,
    transitionRules: ['มีแบบแปลนอุปกรณ์เวทที่ผ่านการทดสอบและเริ่มผลิตจริง'],
    regressionRules: { maxDegradedInfraRatio: 0.65, minDevelopmentFloor: 24, sustainDeclineMonths: 6 },
    availableContentTags: ['magical_innovation', 'enchanted_tools', 'arcane_agriculture'],
    requiresPostFirstGate: false,
  },
  {
    eraId: 'ERA_ISE_04_MAGICAL_INDUSTRIALIZATION',
    order: 4,
    worldScope: 'isekai',
    nameTh: 'ยุคอุตสาหกรรมพลังเวท',
    descriptionTh: 'เกิดระบบผลิตอุปกรณ์เวท โครงข่ายมานา แรงงานผู้มีคุณวุฒิ และตลาดรองรับหลายสถาบัน',
    requiredMilestones: [],
    requiredTechnologies: ['tech_ise_05_runic_blueprint_std', 'tech_ise_15_mana_conduit_network'],
    minDiscoveredTechCount: 9,
    requiredAdoptionConditions: { minAdoptedTechCount: 5, minAverageAdoptionPct: 32 },
    requiredInstitutionalConditions: { minOperationalInstitutions: 3, requiredInstitutionTypes: ['GUILD', 'RESEARCH'] },
    requiredInfrastructure: { minOperationalAssets: 4, requiredCategories: ['MAGICAL_INFRASTRUCTURE', 'PRODUCTION_FACILITY'] },
    developmentThresholds: { industry: 46, infrastructure: 44, magic: 48, economy: 42 },
    sustainMonths: 6,
    transitionRules: ['มีระบบผลิตอุปกรณ์เวท โครงข่ายพลังงาน และแรงงานคุณวุฒิจริง'],
    regressionRules: { maxDegradedInfraRatio: 0.55, minDevelopmentFloor: 32, sustainDeclineMonths: 6 },
    availableContentTags: ['magical_industry', 'mana_grid', 'arcane_manufacturing'],
    requiresPostFirstGate: false,
  },
  {
    eraId: 'ERA_ISE_05_ADVANCED_ARCANE',
    order: 5,
    worldScope: 'isekai',
    nameTh: 'ยุคอารยธรรมเวทขั้นสูง',
    descriptionTh: 'ศาสตร์เวทหลายแขนงถูกบูรณาการเข้าสู่โครงสร้างพื้นฐาน บริการสาธารณะ และสถาบันวิจัยขั้นสูง',
    requiredMilestones: [],
    requiredTechnologies: ['tech_ise_15_mana_conduit_network', 'tech_ise_35_unified_arcane_grid'],
    minDiscoveredTechCount: 14,
    requiredAdoptionConditions: { minAdoptedTechCount: 8, minAverageAdoptionPct: 45 },
    requiredInstitutionalConditions: { minOperationalInstitutions: 4, requiredInstitutionTypes: ['MAGIC_ACADEMY', 'HEALTHCARE'] },
    requiredInfrastructure: { minOperationalAssets: 6, requiredCategories: ['MAGICAL_INFRASTRUCTURE', 'COMMUNICATION_SYSTEM'] },
    developmentThresholds: { knowledge: 64, magic: 64, infrastructure: 60, institutions: 58 },
    sustainMonths: 6,
    transitionRules: ['มีการประยุกต์ศาสตร์เวทหลายแขนงและระบบบำรุงรักษาเสถียร'],
    regressionRules: { maxDegradedInfraRatio: 0.5, minDevelopmentFloor: 45, sustainDeclineMonths: 8 },
    availableContentTags: ['advanced_arcane', 'arcane_transit', 'arcane_healthcare'],
    requiresPostFirstGate: false,
  },
  {
    eraId: 'ERA_ISE_06_FUTURE_ARCANE',
    order: 6,
    worldScope: 'isekai',
    nameTh: 'ยุคศาสตร์เวทแห่งอนาคต',
    descriptionTh: 'กรอบอารยธรรมเวทระยะยาวที่ยั่งยืนด้านทรัพยากร ปัญญา และโครงข่ายข้ามภูมิภาค',
    requiredMilestones: [],
    requiredTechnologies: ['tech_ise_35_unified_arcane_grid', 'tech_ise_55_sustainable_leyline_synthesis'],
    minDiscoveredTechCount: 22,
    requiredAdoptionConditions: { minAdoptedTechCount: 12, minAverageAdoptionPct: 58 },
    requiredInstitutionalConditions: { minOperationalInstitutions: 5, requiredInstitutionTypes: ['MAGIC_ACADEMY', 'RESEARCH'] },
    requiredInfrastructure: { minOperationalAssets: 8, requiredCategories: ['MAGICAL_INFRASTRUCTURE', 'RESEARCH_FACILITY'] },
    developmentThresholds: { knowledge: 78, magic: 78, sustainability: 65, infrastructure: 74 },
    sustainMonths: 9,
    transitionRules: ['ปลดล็อกเฉพาะเมื่อระบบวิจัย ทรัพยากร และความยั่งยืนรองรับจริง'],
    regressionRules: { maxDegradedInfraRatio: 0.45, minDevelopmentFloor: 58, sustainDeclineMonths: 9 },
    availableContentTags: ['future_arcane_framework'],
    requiresPostFirstGate: false,
  },

  // ---------------- 6 HUNTER CIVILIZATION ERAS ----------------
  {
    eraId: 'ERA_HUN_01_MODERN_WORLD',
    order: 1,
    worldScope: 'hunter',
    nameTh: 'ยุคโลกสมัยใหม่',
    descriptionTh: 'สังคมสมัยใหม่ก่อนอุบัติการณ์ First Gate ยังไม่มีเกต ไม่มีพลังตื่นรู้ และไม่มีอุตสาหกรรมฮันเตอร์',
    requiredMilestones: [],
    requiredTechnologies: [],
    minDiscoveredTechCount: 0,
    requiredAdoptionConditions: { minAdoptedTechCount: 0, minAverageAdoptionPct: 0 },
    requiredInstitutionalConditions: { minOperationalInstitutions: 0, requiredInstitutionTypes: [] },
    requiredInfrastructure: { minOperationalAssets: 0, requiredCategories: [] },
    developmentThresholds: {},
    sustainMonths: 1,
    transitionRules: ['ยุคเริ่มต้นก่อนอุบัติการณ์ First Gate'],
    regressionRules: { maxDegradedInfraRatio: 1, minDevelopmentFloor: 0, sustainDeclineMonths: 999 },
    availableContentTags: ['modern_civilian', 'pre_first_gate'],
    requiresPostFirstGate: false,
  },
  {
    eraId: 'ERA_HUN_02_FIRST_GATE',
    order: 2,
    worldScope: 'hunter',
    nameTh: 'ยุค First Gate',
    descriptionTh: 'ยุคที่รอยแยกมิติแรกเปิดขึ้นจริงในประวัติศาสตร์โลก (เกิดครั้งเดียวต่อโลก) เริ่มมีการสำรวจและเฝ้าระวัง',
    requiredMilestones: ['FIRST_GATE_OPENED'],
    requiredTechnologies: [],
    minDiscoveredTechCount: 0,
    requiredAdoptionConditions: { minAdoptedTechCount: 0, minAverageAdoptionPct: 0 },
    requiredInstitutionalConditions: { minOperationalInstitutions: 0, requiredInstitutionTypes: [] },
    requiredInfrastructure: { minOperationalAssets: 0, requiredCategories: [] },
    developmentThresholds: {},
    sustainMonths: 1,
    transitionRules: ['เปลี่ยนผ่านเมื่ออุบัติการณ์ First Gate เกิดขึ้นจริงเท่านั้น'],
    regressionRules: { maxDegradedInfraRatio: 1, minDevelopmentFloor: 0, sustainDeclineMonths: 999 },
    availableContentTags: ['first_gate', 'post_first_gate_initial'],
    requiresPostFirstGate: true,
  },
  {
    eraId: 'ERA_HUN_03_HUMAN_ADAPTATION',
    order: 3,
    worldScope: 'hunter',
    nameTh: 'ยุคการปรับตัวของมนุษยชาติ',
    descriptionTh: 'มีการจัดตั้งสถาบันวิจัยเกต ระบบรับรองฮันเตอร์ และมาตรฐานความปลอดภัยพลเรือน',
    requiredMilestones: ['FIRST_GATE_OPENED'],
    requiredTechnologies: ['tech_hun_01_gate_wave_telemetry'],
    minDiscoveredTechCount: 3,
    requiredAdoptionConditions: { minAdoptedTechCount: 1, minAverageAdoptionPct: 15 },
    requiredInstitutionalConditions: { minOperationalInstitutions: 1, requiredInstitutionTypes: ['HUNTER_BUREAU', 'RESEARCH'] },
    requiredInfrastructure: { minOperationalAssets: 2, requiredCategories: ['GATE_MONITORING_FACILITY'] },
    developmentThresholds: { knowledge: 34, science: 32, institutions: 30 },
    sustainMonths: 3,
    transitionRules: ['ต้องมีสถาบันศึกษาเกตและระบบตรวจวัดที่เปิดใช้งานจริง'],
    regressionRules: { maxDegradedInfraRatio: 0.7, minDevelopmentFloor: 20, sustainDeclineMonths: 6 },
    availableContentTags: ['human_adaptation', 'gate_monitoring', 'hunter_certification'],
    requiresPostFirstGate: true,
  },
  {
    eraId: 'ERA_HUN_04_DIMENSIONAL_INDUSTRIALIZATION',
    order: 4,
    worldScope: 'hunter',
    nameTh: 'ยุคอุตสาหกรรมพลังต่างมิติ',
    descriptionTh: 'ห่วงโซ่อุปทานวัสดุจากเกต โรงงานแปรรูปคริสตัล และมาตรฐานอุปกรณ์ฮันเตอร์เติบโตจริง',
    requiredMilestones: ['FIRST_GATE_OPENED'],
    requiredTechnologies: ['tech_hun_01_gate_wave_telemetry', 'tech_hun_12_crystal_refining_line'],
    minDiscoveredTechCount: 7,
    requiredAdoptionConditions: { minAdoptedTechCount: 4, minAverageAdoptionPct: 28 },
    requiredInstitutionalConditions: { minOperationalInstitutions: 3, requiredInstitutionTypes: ['RESEARCH', 'HUNTER_BUREAU'] },
    requiredInfrastructure: { minOperationalAssets: 4, requiredCategories: ['PRODUCTION_FACILITY', 'GATE_MONITORING_FACILITY'] },
    developmentThresholds: { industry: 48, technology: 46, economy: 44 },
    sustainMonths: 5,
    transitionRules: ['ต้องมีวัสดุจากเกต งานวิจัยสำเร็จ และกำลังการผลิตจริง'],
    regressionRules: { maxDegradedInfraRatio: 0.6, minDevelopmentFloor: 32, sustainDeclineMonths: 6 },
    availableContentTags: ['dimensional_industry', 'crystal_supply_chain', 'hunter_equipment'],
    requiresPostFirstGate: true,
  },
  {
    eraId: 'ERA_HUN_05_POWER_TECH_INTEGRATION',
    order: 5,
    worldScope: 'hunter',
    nameTh: 'ยุคบูรณาการเทคโนโลยีและพลัง',
    descriptionTh: 'ผู้ตื่นพลัง นักวิจัยพลเรือน วิศวกร และสถาบันร่วมสร้างระบบพลังงาน การแพทย์ และความปลอดภัยขั้นสูง',
    requiredMilestones: ['FIRST_GATE_OPENED'],
    requiredTechnologies: ['tech_hun_12_crystal_refining_line', 'tech_hun_32_ether_biomed_interface'],
    minDiscoveredTechCount: 13,
    requiredAdoptionConditions: { minAdoptedTechCount: 7, minAverageAdoptionPct: 42 },
    requiredInstitutionalConditions: { minOperationalInstitutions: 4, requiredInstitutionTypes: ['RESEARCH', 'HEALTHCARE'] },
    requiredInfrastructure: { minOperationalAssets: 6, requiredCategories: ['ENERGY_SYSTEM', 'RESEARCH_FACILITY'] },
    developmentThresholds: { science: 62, technology: 64, infrastructure: 58, healthcare: 54 },
    sustainMonths: 6,
    transitionRules: ['เกิดการทำงานร่วมกันจริงระหว่างผู้ตื่นพลัง นักวิจัย และอุตสาหกรรม'],
    regressionRules: { maxDegradedInfraRatio: 0.5, minDevelopmentFloor: 46, sustainDeclineMonths: 8 },
    availableContentTags: ['power_tech_integration', 'civilian_gate_tech', 'ether_medicine'],
    requiresPostFirstGate: true,
  },
  {
    eraId: 'ERA_HUN_06_ADVANCED_DIMENSIONAL',
    order: 6,
    worldScope: 'hunter',
    nameTh: 'ยุคอารยธรรมต่างมิติขั้นสูง',
    descriptionTh: 'กรอบความพร้อมอารยธรรมพลังงานต่างมิติที่ยั่งยืนและปลอดภัย รองรับการขยายระบบในอนาคต',
    requiredMilestones: ['FIRST_GATE_OPENED'],
    requiredTechnologies: ['tech_hun_32_ether_biomed_interface', 'tech_hun_55_closed_loop_ether_grid'],
    minDiscoveredTechCount: 20,
    requiredAdoptionConditions: { minAdoptedTechCount: 11, minAverageAdoptionPct: 55 },
    requiredInstitutionalConditions: { minOperationalInstitutions: 5, requiredInstitutionTypes: ['RESEARCH', 'HUNTER_BUREAU'] },
    requiredInfrastructure: { minOperationalAssets: 8, requiredCategories: ['GATE_MONITORING_FACILITY', 'ENERGY_SYSTEM'] },
    developmentThresholds: { science: 76, technology: 78, sustainability: 64, infrastructure: 72 },
    sustainMonths: 9,
    transitionRules: ['ปลดล็อกเฉพาะเมื่อวิจัย โครงสร้างพื้นฐาน และความยั่งยืนครบเงื่อนไขจริง'],
    regressionRules: { maxDegradedInfraRatio: 0.45, minDevelopmentFloor: 58, sustainDeclineMonths: 9 },
    availableContentTags: ['advanced_dimensional_framework'],
    requiresPostFirstGate: true,
  },
];

export const ERA_BY_ID: Record<EraTierId2, EraDefinition2> = Object.fromEntries(
  ERA_DEFINITIONS_12.map((e) => [e.eraId, e])
) as Record<EraTierId2, EraDefinition2>;

// =========================================================================
// 2. 60 INFRASTRUCTURE DEFINITIONS (20 COMMON + 20 ISEKAI + 20 HUNTER)
// =========================================================================

interface InfraSeed {
  id: string;
  nameTh: string;
  descTh: string;
  cat: InfrastructureCategory2;
  reqTech?: string;
  cost: number;
  months: number;
  cap: number;
  matKey: string;
  matQty: number;
}

const COMMON_INFRA_SEEDS_20: InfraSeed[] = [
  { id: 'inf_com_01_regional_road', nameTh: 'ทางหลวงเชื่อมภูมิภาคมาตรฐาน', descTh: 'ถนนหินและสะพานที่ช่วยลดเวลาขนส่งและค่าเดินทางระหว่างเมือง', cat: 'ROAD_BRIDGE', cost: 450, months: 4, cap: 120, matKey: 'res_timber', matQty: 40 },
  { id: 'inf_com_02_river_port', nameTh: 'ท่าเรือพาณิชย์และคลังถ่ายสินค้า', descTh: 'จุดกระจายเสบียงและสินค้าอุตสาหกรรมผ่านเส้นทางน้ำ', cat: 'PORT_HUB', cost: 620, months: 5, cap: 150, matKey: 'res_timber', matQty: 55 },
  { id: 'inf_com_03_waterworks', nameTh: 'ระบบประปาและอ่างเก็บน้ำสะอาด', descTh: 'จ่ายน้ำสะอาดและลดโรคระบาดในเขตชุมชนหนาแน่น', cat: 'WATER_SYSTEM', cost: 520, months: 4, cap: 140, matKey: 'res_iron', matQty: 30 },
  { id: 'inf_com_04_grain_silo', nameTh: 'คลังเสบียงและระบบเก็บรักษาอาหาร', descTh: 'ลดการสูญเสียธัญพืชและรองรับภาวะขาดแคลนตามฤดูกาล', cat: 'WAREHOUSE', cost: 380, months: 3, cap: 130, matKey: 'res_timber', matQty: 35 },
  { id: 'inf_com_05_primary_school', nameTh: 'โรงเรียนประถมและมัธยมประจำเขต', descTh: 'ขยายการเข้าถึงการศึกษาขั้นพื้นฐานให้เยาวชนในภูมิภาค', cat: 'EDUCATIONAL_FACILITY', cost: 420, months: 4, cap: 120, matKey: 'res_timber', matQty: 35 },
  { id: 'inf_com_06_vocational_college', nameTh: 'วิทยาลัยเทคนิคและฝึกอาชีพ', descTh: 'ฝึกอบรมแรงงานฝีมือ ช่าง และผู้เชี่ยวชาญสายอาชีพใหม่', cat: 'EDUCATIONAL_FACILITY', reqTech: 'tech_com_04_vocational_standards', cost: 680, months: 5, cap: 140, matKey: 'res_iron', matQty: 35 },
  { id: 'inf_com_07_university_hall', nameTh: 'มหาวิทยาลัยและหอสมุดวิจัยกลาง', descTh: 'ศูนย์กลางผลิตองค์ความรู้ บุคลากรวิจัย และตำราอ้างอิง', cat: 'RESEARCH_FACILITY', reqTech: 'tech_com_01_empirical_archiving', cost: 980, months: 8, cap: 160, matKey: 'res_timber', matQty: 60 },
  { id: 'inf_com_08_district_clinic', nameTh: 'ศูนย์สาธารณสุขและคลินิกชุมชน', descTh: 'ให้บริการรักษาเบื้องต้น วัคซีน และดูแลมารดา-ทารก', cat: 'HEALTHCARE_FACILITY', cost: 480, months: 4, cap: 110, matKey: 'res_timber', matQty: 30 },
  { id: 'inf_com_09_regional_hospital', nameTh: 'โรงพยาบาลภูมิภาคมาตรฐานสูง', descTh: 'รองรับการผ่าตัด วิจัยการแพทย์ และการควบคุมโรคระบาด', cat: 'HEALTHCARE_FACILITY', reqTech: 'tech_com_08_sanitation_epidemiology', cost: 920, months: 7, cap: 180, matKey: 'res_iron', matQty: 50 },
  { id: 'inf_com_10_craft_manufactory', nameTh: 'โรงงานผลิตเครื่องมือและอะไหล่มาตรฐาน', descTh: 'เพิ่มกำลังการผลิตสินค้าอุตสาหกรรมและเครื่องมือช่าง', cat: 'PRODUCTION_FACILITY', reqTech: 'tech_com_11_interchangeable_parts', cost: 760, months: 6, cap: 150, matKey: 'res_iron', matQty: 60 },
  { id: 'inf_com_11_postal_network', nameTh: 'สถานีไปรษณีย์และโครงข่ายสื่อสารภูมิภาค', descTh: 'เร่งความเร็วในการส่งเอกสาร ตำรา และข้อมูลตลาดข้ามเมือง', cat: 'COMMUNICATION_SYSTEM', cost: 410, months: 3, cap: 130, matKey: 'res_timber', matQty: 25 },
  { id: 'inf_com_12_hydro_mill', nameTh: 'สถานีพลังงานน้ำและกังหันอุตสาหกรรม', descTh: 'ให้พลังงานกลและไฟฟ้าเบื้องต้นแก่โรงงานโดยใช้ทรัพยากรหมุนเวียน', cat: 'ENERGY_SYSTEM', reqTech: 'tech_com_14_hydraulic_mechanics', cost: 740, months: 6, cap: 140, matKey: 'res_iron', matQty: 50 },
  { id: 'inf_com_13_public_transit', nameTh: 'โครงข่ายขนส่งสาธารณะประจำเมือง', descTh: 'ช่วยให้แรงงานและนักเรียนเดินทางเข้าถึงสถานศึกษาและที่ทำงานสะดวกขึ้น', cat: 'PUBLIC_TRANSIT', reqTech: 'tech_com_16_rail_logistics', cost: 890, months: 7, cap: 180, matKey: 'res_iron', matQty: 70 },
  { id: 'inf_com_14_trade_corridor', nameTh: 'ระเบียงขนส่งสินค้าข้ามภูมิภาค', descTh: 'เชื่อมโยงตลาดของสองภูมิภาค ลดต้นทุนขนส่งอย่างเป็นระบบ', cat: 'TRANSPORTATION_ROUTE', cost: 850, months: 7, cap: 170, matKey: 'res_iron', matQty: 55 },
  { id: 'inf_com_15_recycling_yard', nameTh: 'ศูนย์คัดแยกและรีไซเคิลโลหะ-วัสดุ', descTh: 'นำวัสดุที่ใช้แล้วกลับมาแปรรูป ลดการพึ่งพาแหล่งทรัพยากรจำกัด', cat: 'PRODUCTION_FACILITY', reqTech: 'tech_com_24_material_recycling', cost: 640, months: 5, cap: 130, matKey: 'res_iron', matQty: 40 },
  { id: 'inf_com_16_irrigation_canal', nameTh: 'คลองชลประทานและประตูระบายน้ำ', descTh: 'เพิ่มเสถียรภาพเกษตรกรรมและป้องกันน้ำท่วม-ภัยแล้ง', cat: 'WATER_SYSTEM', reqTech: 'tech_com_05_crop_rotation_irrigation', cost: 580, months: 5, cap: 160, matKey: 'res_timber', matQty: 45 },
  { id: 'inf_com_17_print_press_house', nameTh: 'โรงพิมพ์ตำราและวารสารวิชาการ', descTh: 'ผลิตเอกสารความรู้จำนวนมากเพื่อแพร่กระจายสู่สถาบันและชุมชน', cat: 'COMMUNICATION_SYSTEM', reqTech: 'tech_com_02_movable_publishing', cost: 540, months: 4, cap: 140, matKey: 'res_iron', matQty: 30 },
  { id: 'inf_com_18_metrology_lab', nameTh: 'ห้องปฏิบัติการมาตรวิทยาและตรวจสอบคุณภาพ', descTh: 'ควบคุมมาตรฐานการผลิตและความปลอดภัยของสิ่งประดิษฐ์ใหม่', cat: 'RESEARCH_FACILITY', reqTech: 'tech_com_18_precision_metrology', cost: 720, months: 5, cap: 130, matKey: 'res_iron', matQty: 45 },
  { id: 'inf_com_19_bridge_viaduct', nameTh: 'สะพานโครงเหล็กข้ามแม่น้ำสายหลัก', descTh: 'เปิดเส้นทางคมนาคมตลอดปีแม้ในช่วงฤดูน้ำหลาก', cat: 'ROAD_BRIDGE', reqTech: 'tech_com_12_structural_metallurgy', cost: 810, months: 6, cap: 160, matKey: 'res_iron', matQty: 65 },
  { id: 'inf_com_20_civic_archive', nameTh: 'หอจดหมายเหตุประวัติศาสตร์และคลังมรดกความรู้', descTh: 'อนุรักษ์ตำรา เอกสารสิทธิ์ และประวัติศาสตร์อารยธรรมข้ามชั่วอายุคน', cat: 'EDUCATIONAL_FACILITY', cost: 560, months: 5, cap: 150, matKey: 'res_timber', matQty: 40 },
];

const ISEKAI_INFRA_SEEDS_20: InfraSeed[] = [
  { id: 'inf_ise_01_arcane_academy', nameTh: 'สถาบันศึกษาศาสตร์เวทประจำภูมิภาค', descTh: 'สอนหลักการควบคุมมานา อักขระรูน และจรรยาบรรณการใช้เวท', cat: 'EDUCATIONAL_FACILITY', cost: 650, months: 5, cap: 130, matKey: 'res_mana_crystal', matQty: 25 },
  { id: 'inf_ise_02_mana_observatory', nameTh: 'หอดูดาวและสถานีวัดกระแสมานา', descTh: 'ตรวจวัดความหนาแน่นและความผันผวนของกระแสมานาประจำฤดูกาล', cat: 'RESEARCH_FACILITY', reqTech: 'tech_ise_01_mana_taxonomy', cost: 720, months: 5, cap: 120, matKey: 'res_mana_crystal', matQty: 30 },
  { id: 'inf_ise_03_runic_workshop', nameTh: 'โรงช่างจารึกรูนและประกอบอุปกรณ์เวท', descTh: 'ผลิตเครื่องมือเวทมาตรฐานภายใต้ข้อจำกัดวัตถุดิบจริง', cat: 'PRODUCTION_FACILITY', reqTech: 'tech_ise_05_runic_blueprint_std', cost: 790, months: 6, cap: 145, matKey: 'res_mana_crystal', matQty: 35 },
  { id: 'inf_ise_04_mana_conduit_hub', nameTh: 'สถานีโครงข่ายสื่อนำมานาสาธารณะ', descTh: 'กระจายพลังงานมานาที่ควบคุมแล้วไปยังสถานพยาบาลและโรงช่าง', cat: 'MAGICAL_INFRASTRUCTURE', reqTech: 'tech_ise_15_mana_conduit_network', cost: 1120, months: 8, cap: 180, matKey: 'res_mana_crystal', matQty: 55 },
  { id: 'inf_ise_05_healing_sanctuary', nameTh: 'วิหารเวชเวทมนตร์และสถานพักฟื้น', descTh: 'ผสานเวทเยียวยากับการแพทย์มาตรฐานเพื่อดูแลผู้ป่วยอย่างปลอดภัย', cat: 'HEALTHCARE_FACILITY', reqTech: 'tech_ise_06_clinical_healing_wards', cost: 760, months: 6, cap: 150, matKey: 'res_mana_crystal', matQty: 30 },
  { id: 'inf_ise_06_arcane_greenhouse', nameTh: 'เรือนเพาะปลูกควบคุมธาตุและสมุนไพรเวท', descTh: 'เพาะปลูกพืชยาและพันธุ์พืชทนแล้งตามกำลังการผลิตจริง', cat: 'MAGICAL_INFRASTRUCTURE', reqTech: 'tech_ise_04_arcane_soil_enrichment', cost: 690, months: 5, cap: 135, matKey: 'res_mana_crystal', matQty: 28 },
  { id: 'inf_ise_07_alchemical_refinery', nameTh: 'หอกลั่นแปรธาตุและสกัดสารบริสุทธิ์', descTh: 'แปรรูปสมุนไพรและแร่ธาตุเวทเป็นวัตถุดิบคุณภาพสูง', cat: 'PRODUCTION_FACILITY', reqTech: 'tech_ise_08_alchemical_standardization', cost: 840, months: 6, cap: 150, matKey: 'res_mana_crystal', matQty: 40 },
  { id: 'inf_ise_08_crystal_relay_tower', nameTh: 'หอส่งสัญญาณผลึกสื่อสารข้ามอาณาจักร', descTh: 'ส่งข้อความและข้อมูลสำคัญข้ามภูมิภาคอย่างรวดเร็วและปลอดภัย', cat: 'COMMUNICATION_SYSTEM', reqTech: 'tech_ise_12_crystal_telegraphy', cost: 880, months: 6, cap: 160, matKey: 'res_mana_crystal', matQty: 42 },
  { id: 'inf_ise_09_warded_aqueduct', nameTh: 'ท่อส่งน้ำชำระพิษด้วยวงจรรูน', descTh: 'กรองน้ำดื่มและป้องกันการปนเปื้อนในเมืองขนาดใหญ่', cat: 'WATER_SYSTEM', reqTech: 'tech_ise_09_purification_aqueducts', cost: 750, months: 6, cap: 165, matKey: 'res_mana_crystal', matQty: 32 },
  { id: 'inf_ise_10_levitation_dock', nameTh: 'ท่าเทียบเรือขนส่งพยุงแรงเวท', descTh: 'ช่วยขนถ่ายสินค้าน้ำหนักมากและลดต้นทุนโลจิสติกส์ข้ามเมือง', cat: 'PORT_HUB', reqTech: 'tech_ise_18_buoyant_freight_runes', cost: 980, months: 7, cap: 170, matKey: 'res_mana_crystal', matQty: 48 },
  { id: 'inf_ise_11_arcane_transit_line', nameTh: 'เส้นทางรถรางพลังมานาประจำภูมิภาค', descTh: 'ขนส่งผู้โดยสารและสินค้าบนรางรูนควบคุมเสถียรภาพ', cat: 'PUBLIC_TRANSIT', reqTech: 'tech_ise_24_arcane_rail_traction', cost: 1240, months: 9, cap: 200, matKey: 'res_mana_crystal', matQty: 60 },
  { id: 'inf_ise_12_mana_vault', nameTh: 'คลังกักเก็บผลึกมานาและควบคุมแรงดัน', descTh: 'สำรองพลังงานเวทสำหรับฤดูหนาวและเหตุฉุกเฉินอย่างปลอดภัย', cat: 'WAREHOUSE', reqTech: 'tech_ise_10_crystal_stabilization', cost: 780, months: 6, cap: 155, matKey: 'res_mana_crystal', matQty: 38 },
  { id: 'inf_ise_13_spell_safety_arena', nameTh: 'สนามทดสอบความปลอดภัยวงจรเวทใหม่', descTh: 'พื้นที่ปิดสำหรับทดสอบสิ่งประดิษฐ์เวทก่อนนำไปผลิตใช้งานจริง', cat: 'RESEARCH_FACILITY', reqTech: 'tech_ise_03_circuit_safety_protocol', cost: 680, months: 5, cap: 125, matKey: 'res_mana_crystal', matQty: 26 },
  { id: 'inf_ise_14_enchanted_foundry', nameTh: 'โรงหลอมโลหะผสมรองรับมานา', descTh: 'ผลิตโลหะผสมเกรดสูงที่ไม่แตกร้าวเมื่อจารึกวงจรรูน', cat: 'PRODUCTION_FACILITY', reqTech: 'tech_ise_14_mana_conductive_alloys', cost: 950, months: 7, cap: 165, matKey: 'res_iron', matQty: 65 },
  { id: 'inf_ise_15_arcane_lantern_grid', nameTh: 'โครงข่ายโคมไฟเวทและเตือนภัยเมือง', descTh: 'เพิ่มความปลอดภัยยามค่ำคืนและช่วยประสานงานหน่วยกู้ภัย', cat: 'MAGICAL_INFRASTRUCTURE', reqTech: 'tech_ise_11_luminous_ward_lamps', cost: 590, months: 4, cap: 145, matKey: 'res_mana_crystal', matQty: 24 },
  { id: 'inf_ise_16_leyline_stabilizer', nameTh: 'เสารักษาสมดุลสายแร่มานาธรรมชาติ', descTh: 'ป้องกันการเสื่อมโทรมของระบบนิเวศมานาจากการใช้งานหนัก', cat: 'ENERGY_SYSTEM', reqTech: 'tech_ise_30_leyline_conservation', cost: 1180, months: 8, cap: 175, matKey: 'res_mana_crystal', matQty: 55 },
  { id: 'inf_ise_17_grand_grimoire_library', nameTh: 'หอคัมภีร์กลางและสำนักแปลจารึกโบราณ', descTh: 'เก็บรักษาและเปิดให้ศึกษาความรู้ศาสตร์เวทอย่างเป็นระบบ', cat: 'EDUCATIONAL_FACILITY', reqTech: 'tech_ise_02_grimoire_cataloging', cost: 860, months: 7, cap: 160, matKey: 'res_timber', matQty: 50 },
  { id: 'inf_ise_18_climate_ward_pylon', nameTh: 'หอกำบังพายุและปรับสภาพอากาศเกษตร', descTh: 'ลดความเสียหายจากพายุลูกเห็บและภัยแล้งในเขตเพาะปลูก', cat: 'MAGICAL_INFRASTRUCTURE', reqTech: 'tech_ise_38_weather_moderation_wards', cost: 1260, months: 9, cap: 185, matKey: 'res_mana_crystal', matQty: 62 },
  { id: 'inf_ise_19_arcane_industrial_park', nameTh: 'นิคมหัตถอุตสาหกรรมเวทมนตร์ครบวงจร', descTh: 'รวมโรงช่าง หอวิจัย และระบบบำบัดของเสียเวทไว้ในเขตเดียว', cat: 'PRODUCTION_FACILITY', reqTech: 'tech_ise_35_unified_arcane_grid', cost: 1450, months: 10, cap: 220, matKey: 'res_mana_crystal', matQty: 75 },
  { id: 'inf_ise_20_interkingdom_conduit', nameTh: 'โครงข่ายคมนาคมและสื่อสารเวทข้ามอาณาจักร', descTh: 'เชื่อมโยงสถาบันและศูนย์การค้าของหลายภูมิภาคเข้าด้วยกัน', cat: 'TRANSPORTATION_ROUTE', reqTech: 'tech_ise_45_cross_border_mana_transit', cost: 1580, months: 11, cap: 230, matKey: 'res_mana_crystal', matQty: 80 },
];

const HUNTER_INFRA_SEEDS_20: InfraSeed[] = [
  { id: 'inf_hun_01_gate_radar_station', nameTh: 'สถานีเรดาร์ตรวจจับคลื่นเกตประจำเขต', descTh: 'เฝ้าระวังรอยแยกมิติและแจ้งเตือนล่วงหน้าแก่ชุมชนและสมาคมฮันเตอร์', cat: 'GATE_MONITORING_FACILITY', reqTech: 'tech_hun_01_gate_wave_telemetry', cost: 720, months: 5, cap: 140, matKey: 'res_microchip', matQty: 35 },
  { id: 'inf_hun_02_hunter_cert_center', nameTh: 'ศูนย์ประเมินและรับรองใบอนุญาตฮันเตอร์', descTh: 'ทดสอบความสามารถ วัดคลื่นอีเธอร์ และฝึกความปลอดภัยภาคสนาม', cat: 'EDUCATIONAL_FACILITY', reqTech: 'tech_hun_02_ether_diagnostics', cost: 780, months: 6, cap: 150, matKey: 'res_microchip', matQty: 30 },
  { id: 'inf_hun_03_gate_research_lab', nameTh: 'ห้องปฏิบัติการวิจัยฟิสิกส์เกตและวัสดุต่างมิติ', descTh: 'ศึกษาโครงสร้างเกตและทดสอบความปลอดภัยของวัสดุที่เก็บกู้มา', cat: 'RESEARCH_FACILITY', reqTech: 'tech_hun_03_dimensional_sampling', cost: 920, months: 7, cap: 160, matKey: 'res_gate_core', matQty: 25 },
  { id: 'inf_hun_04_crystal_refinery', nameTh: 'โรงงานแปรรูปและคัดเกรดคริสตัลเกต', descTh: 'แปรรูปแร่และแกนอีเธอร์จากเกตเป็นเซลล์พลังงานมาตรฐาน', cat: 'PRODUCTION_FACILITY', reqTech: 'tech_hun_12_crystal_refining_line', cost: 1080, months: 8, cap: 175, matKey: 'res_gate_core', matQty: 40 },
  { id: 'inf_hun_05_hunter_gear_plant', nameTh: 'โรงงานผลิตชุดเกราะและอุปกรณ์สนับสนุนฮันเตอร์', descTh: 'ผลิตชุดป้องกัน เซนเซอร์ และเครื่องมือภาคสนามตามวัตถุดิบจริง', cat: 'PRODUCTION_FACILITY', reqTech: 'tech_hun_14_composite_hunter_armor', cost: 980, months: 7, cap: 165, matKey: 'res_iron', matQty: 60 },
  { id: 'inf_hun_06_civilian_shelter_grid', nameTh: 'เครือข่ายหลุมหลบภัยและแนวกันชนเกตเบรก', descTh: 'ลดการสูญเสียชีวิตพลเรือนเมื่อเกิดเหตุฉุกเฉินรอยแยกมิติ', cat: 'GATE_MONITORING_FACILITY', reqTech: 'tech_hun_05_civilian_evac_protocol', cost: 820, months: 6, cap: 180, matKey: 'res_iron', matQty: 55 },
  { id: 'inf_hun_07_ether_trauma_center', nameTh: 'ศูนย์เวชศาสตร์ฉุกเฉินและบำบัดพิษอีเธอร์', descTh: 'รักษาอาการบาดเจ็บจากดันเจี้ยนและภาวะอีเธอร์เกินพิกัด', cat: 'HEALTHCARE_FACILITY', reqTech: 'tech_hun_08_ether_toxicology_care', cost: 890, months: 6, cap: 160, matKey: 'res_microchip', matQty: 35 },
  { id: 'inf_hun_08_ether_power_substation', nameTh: 'สถานีไฟฟ้าย่อยพลังงานแกนอีเธอร์สะอาด', descTh: 'จ่ายไฟฟ้าเสถียรให้เมืองและโรงงานจากเซลล์อีเธอร์ที่ผ่านการรับรอง', cat: 'ENERGY_SYSTEM', reqTech: 'tech_hun_22_ether_power_conversion', cost: 1220, months: 8, cap: 195, matKey: 'res_gate_core', matQty: 50 },
  { id: 'inf_hun_09_dungeon_logistics_depot', nameTh: 'ศูนย์โลจิสติกส์และคลังเวชภัณฑ์หน้าเกต', descTh: 'จัดเก็บและส่งกำลังบำรุงทีมสำรวจและกู้ภัยอย่างรวดเร็ว', cat: 'WAREHOUSE', reqTech: 'tech_hun_06_rapid_raid_logistics', cost: 690, months: 5, cap: 145, matKey: 'res_iron', matQty: 40 },
  { id: 'inf_hun_10_shielded_comms_array', nameTh: 'โครงข่ายสื่อสารทนสัญญาณรบกวนมิติ', descTh: 'รักษาการสื่อสารระหว่างทีมในเขตเกตกับศูนย์บัญชาการภายนอก', cat: 'COMMUNICATION_SYSTEM', reqTech: 'tech_hun_10_anti_interference_comms', cost: 840, months: 6, cap: 155, matKey: 'res_microchip', matQty: 45 },
  { id: 'inf_hun_11_non_awakened_tech_hub', nameTh: 'สถาบันนวัตกรรมเทคโนโลยีสำหรับผู้เชี่ยวชาญพลเรือน', descTh: 'พัฒนาเครื่องมือเซนเซอร์ โดรน และหุ่นช่วยกู้ภัยโดยนักวิจัยไม่ตื่นพลัง', cat: 'RESEARCH_FACILITY', reqTech: 'tech_hun_16_civilian_sensor_suite', cost: 940, months: 7, cap: 165, matKey: 'res_microchip', matQty: 50 },
  { id: 'inf_hun_12_rapid_response_transit', nameTh: 'เส้นทางคมนาคมด่วนสำหรับหน่วยกู้ภัยและทีมเรด', descTh: 'ลดเวลาการเข้าถึงจุดเปิดเกตและขนส่งผู้บาดเจ็บสู่โรงพยาบาล', cat: 'PUBLIC_TRANSIT', reqTech: 'tech_hun_19_emergency_transit_corridor', cost: 1050, months: 7, cap: 180, matKey: 'res_iron', matQty: 65 },
  { id: 'inf_hun_13_anomaly_containment_bay', nameTh: 'ศูนย์กักกันและทดสอบวัตถุต่างมิติอันตราย', descTh: 'ป้องกันการรั่วไหลของสารปนเปื้อนและคลื่นแปรปรวนระหว่างวิจัย', cat: 'GATE_MONITORING_FACILITY', reqTech: 'tech_hun_25_anomaly_containment_field', cost: 1180, months: 8, cap: 170, matKey: 'res_gate_core', matQty: 45 },
  { id: 'inf_hun_14_crystal_battery_fab', nameTh: 'โรงงานผลิตแบตเตอรี่คริสตัลความหนาแน่นสูง', descTh: 'ผลิตหน่วยเก็บพลังงานสำหรับอุปกรณ์การแพทย์ ขนส่ง และอุตสาหกรรม', cat: 'PRODUCTION_FACILITY', reqTech: 'tech_hun_28_solid_state_ether_cells', cost: 1150, months: 8, cap: 185, matKey: 'res_gate_core', matQty: 48 },
  { id: 'inf_hun_15_water_decontamination', nameTh: 'สถานีบำบัดน้ำและกรองอนุภาคต่างมิติ', descTh: 'ป้องกันผลกระทบสิ่งแวดล้อมจากการเปิดเกตใกล้แหล่งน้ำชุมชน', cat: 'WATER_SYSTEM', reqTech: 'tech_hun_20_dimensional_filtration', cost: 860, months: 6, cap: 160, matKey: 'res_microchip', matQty: 35 },
  { id: 'inf_hun_16_hunter_university_campus', nameTh: 'มหาวิทยาลัยวิทยาการเกตและวิศวกรรมยุคใหม่', descTh: 'ผลิตนักวิจัย วิศวกร แพทย์ และนักวิเคราะห์ข้อมูลรุ่นใหม่', cat: 'EDUCATIONAL_FACILITY', reqTech: 'tech_hun_24_dimensional_curriculum', cost: 1120, months: 8, cap: 185, matKey: 'res_microchip', matQty: 42 },
  { id: 'inf_hun_17_biomed_ether_clinic', nameTh: 'สถาบันชีวการแพทย์บูรณาการพลังงานอีเธอร์', descTh: 'ประยุกต์พลังรักษาและอุปกรณ์การแพทย์แม่นยำเพื่อสาธารณสุข', cat: 'HEALTHCARE_FACILITY', reqTech: 'tech_hun_32_ether_biomed_interface', cost: 1280, months: 9, cap: 195, matKey: 'res_gate_core', matQty: 45 },
  { id: 'inf_hun_18_intercity_mag_freight', nameTh: 'โครงข่ายขนส่งสินค้าความเร็วสูงข้ามมหานคร', descTh: 'เชื่อมโยงนิคมอุตสาหกรรมคริสตัลและศูนย์กระจายสินค้าทั่วประเทศ', cat: 'TRANSPORTATION_ROUTE', reqTech: 'tech_hun_38_ether_assisted_freight', cost: 1420, months: 10, cap: 215, matKey: 'res_iron', matQty: 80 },
  { id: 'inf_hun_19_ether_recycling_complex', nameTh: 'ศูนย์ฟื้นฟูและรีไซเคิลคริสตัลเสื่อมสภาพ', descTh: 'ลดการพึ่งพาการขุดแกนเกตใหม่และลดขยะพลังงานต่างมิติ', cat: 'ENERGY_SYSTEM', reqTech: 'tech_hun_44_crystal_reclamation', cost: 1320, months: 9, cap: 190, matKey: 'res_gate_core', matQty: 50 },
  { id: 'inf_hun_20_national_gate_command', nameTh: 'ศูนย์เครือข่ายพยากรณ์เกตและความปลอดภัยระดับชาติ', descTh: 'บูรณาการข้อมูลเซนเซอร์ทุกภูมิภาคเพื่อลดความเสี่ยงระดับมหภาค', cat: 'GATE_MONITORING_FACILITY', reqTech: 'tech_hun_55_closed_loop_ether_grid', cost: 1620, months: 11, cap: 240, matKey: 'res_gate_core', matQty: 65 },
];

function buildInfraDef(seed: InfraSeed, worldScope: 'common' | WorldType): InfrastructureDefinition2 {
  const isGate = worldScope === 'hunter';
  return {
    definitionId: seed.id,
    nameTh: seed.nameTh,
    descriptionTh: seed.descTh,
    worldScope,
    requiresPostFirstGate: isGate,
    category: seed.cat,
    requiredTechnologyIds: seed.reqTech ? [seed.reqTech] : [],
    constructionCostMoney: seed.cost,
    constructionMaterials: { [seed.matKey]: seed.matQty },
    constructionMonths: seed.months,
    baseCapacity: seed.cap,
    monthlyMaintenanceMoney: Math.max(15, Math.round(seed.cost * 0.04)),
    monthlyMaintenanceResourceKey: seed.matKey,
    monthlyMaintenanceResourceQty: Math.max(2, Math.round(seed.matQty * 0.08)),
    serviceEffects: {
      educationDelta: seed.cat === 'EDUCATIONAL_FACILITY' ? 14 : seed.cat === 'RESEARCH_FACILITY' ? 6 : 1,
      healthcareDelta: seed.cat === 'HEALTHCARE_FACILITY' ? 15 : seed.cat === 'WATER_SYSTEM' ? 7 : 0,
      transportDelta:
        seed.cat === 'ROAD_BRIDGE' || seed.cat === 'TRANSPORTATION_ROUTE' || seed.cat === 'PORT_HUB' || seed.cat === 'PUBLIC_TRANSIT'
          ? 14
          : 1,
      industryDelta: seed.cat === 'PRODUCTION_FACILITY' || seed.cat === 'ENERGY_SYSTEM' ? 14 : seed.cat === 'WAREHOUSE' ? 6 : 1,
      communicationDelta: seed.cat === 'COMMUNICATION_SYSTEM' ? 15 : seed.cat === 'GATE_MONITORING_FACILITY' ? 6 : 1,
      safetyDelta: seed.cat === 'GATE_MONITORING_FACILITY' || seed.cat === 'MAGICAL_INFRASTRUCTURE' ? 12 : seed.cat === 'WATER_SYSTEM' ? 5 : 2,
      sustainabilityDelta: seed.cat === 'WATER_SYSTEM' || seed.cat === 'ENERGY_SYSTEM' ? 10 : 2,
    },
  };
}

export const INFRASTRUCTURE_DEFINITIONS_60: InfrastructureDefinition2[] = [
  ...COMMON_INFRA_SEEDS_20.map((s) => buildInfraDef(s, 'common')),
  ...ISEKAI_INFRA_SEEDS_20.map((s) => buildInfraDef(s, 'isekai')),
  ...HUNTER_INFRA_SEEDS_20.map((s) => buildInfraDef(s, 'hunter')),
];

// =========================================================================
// 3. 40 CIVILIZATION MEGAPROJECT TEMPLATES (14 COMMON + 13 ISEKAI + 13 HUNTER)
// =========================================================================

const MEGAPROJECT_KINDS: CivilizationProjectTemplate2['projectKind'][] = [
  'NEW_SETTLEMENT_EXPANSION',
  'UNIVERSITY_CAMPUS',
  'RESEARCH_CENTER',
  'TRADE_CORRIDOR',
  'TRANSIT_NETWORK',
  'ENERGY_HUB',
  'ARCANE_ACADEMY',
  'COMMUNICATION_GRID',
  'REGIONAL_RECOVERY',
  'NEW_INDUSTRY_COMPLEX',
  'GATE_SAFETY_NETWORK',
];

function makeMegaprojectTemplates(): CivilizationProjectTemplate2[] {
  const list: CivilizationProjectTemplate2[] = [];
  const commonIndices = [0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 19]; // 14
  commonIndices.forEach((idx, i) => {
    const inf = INFRASTRUCTURE_DEFINITIONS_60[idx];
    list.push({
      templateId: `mega_com_${String(i + 1).padStart(2, '0')}`,
      worldScope: 'common',
      requiresPostFirstGate: false,
      nameTh: `โครงการพัฒนาโครงสร้างพื้นฐาน: ${inf.nameTh}`,
      descriptionTh: `โครงการระยะยาวเพื่อก่อสร้างและเปิดให้บริการ ${inf.nameTh} อย่างยั่งยืน`,
      projectKind: MEGAPROJECT_KINDS[i % 9],
      resultingInfrastructureDefId: inf.definitionId,
      requiredTechnologyIds: [...inf.requiredTechnologyIds],
      requiredBudgetMoney: Math.round(inf.constructionCostMoney * 1.4),
      requiredMaterials: { ...inf.constructionMaterials },
      requiredLaborMonths: Math.max(6, inf.constructionMonths * 2),
      requiredSpecialistsCount: 2 + (i % 3),
      minYearsScale: 1 + Math.floor(i / 5),
    });
  });

  const isekaiIndices = [20, 21, 22, 23, 24, 25, 26, 27, 29, 30, 35, 38, 39]; // 13
  isekaiIndices.forEach((idx, i) => {
    const inf = INFRASTRUCTURE_DEFINITIONS_60[idx];
    list.push({
      templateId: `mega_ise_${String(i + 1).padStart(2, '0')}`,
      worldScope: 'isekai',
      requiresPostFirstGate: false,
      nameTh: `เมกะโปรเจกต์เวทมนตร์: ${inf.nameTh}`,
      descriptionTh: `โครงการร่วมระหว่างนักเวท ช่างฝีมือ และสถาบันเพื่อสร้าง ${inf.nameTh}`,
      projectKind: i % 3 === 0 ? 'ARCANE_ACADEMY' : i % 3 === 1 ? 'NEW_INDUSTRY_COMPLEX' : 'ENERGY_HUB',
      resultingInfrastructureDefId: inf.definitionId,
      requiredTechnologyIds: [...inf.requiredTechnologyIds],
      requiredBudgetMoney: Math.round(inf.constructionCostMoney * 1.45),
      requiredMaterials: { ...inf.constructionMaterials },
      requiredLaborMonths: Math.max(8, inf.constructionMonths * 2),
      requiredSpecialistsCount: 3 + (i % 3),
      minYearsScale: 2 + Math.floor(i / 5),
    });
  });

  const hunterIndices = [40, 41, 42, 43, 44, 45, 46, 47, 50, 52, 55, 57, 59]; // 13
  hunterIndices.forEach((idx, i) => {
    const inf = INFRASTRUCTURE_DEFINITIONS_60[idx];
    list.push({
      templateId: `mega_hun_${String(i + 1).padStart(2, '0')}`,
      worldScope: 'hunter',
      requiresPostFirstGate: true,
      nameTh: `เมกะโปรเจกต์ยุคเกต: ${inf.nameTh}`,
      descriptionTh: `โครงการโครงสร้างพื้นฐานระดับภูมิภาคเพื่อก่อสร้าง ${inf.nameTh} หลัง First Gate`,
      projectKind: i % 3 === 0 ? 'GATE_SAFETY_NETWORK' : i % 3 === 1 ? 'RESEARCH_CENTER' : 'NEW_INDUSTRY_COMPLEX',
      resultingInfrastructureDefId: inf.definitionId,
      requiredTechnologyIds: [...inf.requiredTechnologyIds],
      requiredBudgetMoney: Math.round(inf.constructionCostMoney * 1.5),
      requiredMaterials: { ...inf.constructionMaterials },
      requiredLaborMonths: Math.max(8, inf.constructionMonths * 2),
      requiredSpecialistsCount: 3 + (i % 4),
      minYearsScale: 2 + Math.floor(i / 5),
    });
  });

  return list;
}

export const MEGAPROJECT_TEMPLATES_40: CivilizationProjectTemplate2[] = makeMegaprojectTemplates();

// =========================================================================
// 4. 40 INSTITUTIONAL EVOLUTION PATHS (14 COMMON + 13 ISEKAI + 13 HUNTER)
// =========================================================================

const INST_PATH_SEEDS: Array<{
  world: 'common' | WorldType;
  nameTh: string;
  fromTh: string;
  toTh: string;
  cat: InfrastructureCategory2;
}> = [
  // 14 Common
  { world: 'common', nameTh: 'ยกระดับโรงเรียนท้องถิ่นสู่วิทยาลัยอาชีวะ', fromTh: 'โรงเรียนขนาดเล็ก', toTh: 'วิทยาลัยฝึกอาชีพภูมิภาค', cat: 'EDUCATIONAL_FACILITY' },
  { world: 'common', nameTh: 'ขยายวิทยาลัยสู่มหาวิทยาลัยวิจัย', fromTh: 'วิทยาลัยเฉพาะทาง', toTh: 'มหาวิทยาลัยวิจัยมาตรฐาน', cat: 'RESEARCH_FACILITY' },
  { world: 'common', nameTh: 'พัฒนาคลินิกชุมชนสู่โรงพยาบาลภูมิภาค', fromTh: 'คลินิกประจำตำบล', toTh: 'โรงพยาบาลศูนย์ภูมิภาค', cat: 'HEALTHCARE_FACILITY' },
  { world: 'common', nameTh: 'ยกระดับสมาคมช่างสู่สถาบันมาตรฐานอุตสาหกรรม', fromTh: 'กลุ่มช่างท้องถิ่น', toTh: 'สภามาตรฐานหัตถอุตสาหกรรม', cat: 'PRODUCTION_FACILITY' },
  { world: 'common', nameTh: 'ขยายหอสมุดเมืองสู่เครือข่ายคลังความรู้ภูมิภาค', fromTh: 'หอสมุดชุมชน', toTh: 'เครือข่ายหอสมุดและสำนักพิมพ์', cat: 'COMMUNICATION_SYSTEM' },
  { world: 'common', nameTh: 'พัฒนาสหกรณ์เกษตรสู่ศูนย์วิจัยพันธุ์พืช', fromTh: 'สหกรณ์เกษตรกร', toTh: 'สถาบันเกษตรศาสตร์ภูมิภาค', cat: 'WATER_SYSTEM' },
  { world: 'common', nameTh: 'ยกระดับตลาดท้องถิ่นสู่หอการค้าระหว่างเมือง', fromTh: 'ตลาดประจำเมือง', toTh: 'หอการค้าและคลังกระจายสินค้า', cat: 'WAREHOUSE' },
  { world: 'common', nameTh: 'พัฒนาหน่วยดับเพลิงสู่สำนักจัดการภัยพิบัติ', fromTh: 'หน่วยอาสาป้องกันภัย', toTh: 'ศูนย์ป้องกันและฟื้นฟูภัยพิบัติ', cat: 'ROAD_BRIDGE' },
  { world: 'common', nameTh: 'ยกระดับศาลท้องถิ่นสู่สถาบันนิติธรรมภูมิภาค', fromTh: 'คณะผู้ไกล่เกลี่ยชุมชน', toTh: 'สถาบันกฎหมายและธรรมาภิบาล', cat: 'EDUCATIONAL_FACILITY' },
  { world: 'common', nameTh: 'ขยายโรงงานซ่อมบำรุงสู่ศูนย์วิศวกรรมโยธา', fromTh: 'อู่ซ่อมบำรุง', toTh: 'สำนักวิศวกรรมโครงสร้างพื้นฐาน', cat: 'TRANSPORTATION_ROUTE' },
  { world: 'common', nameTh: 'พัฒนาหน่วยไปรษณีย์สู่โครงข่ายสื่อสารสาธารณะ', fromTh: 'หน่วยส่งสารม้าเร็ว', toTh: 'การสื่อสารและโทรคมนาคมภูมิภาค', cat: 'COMMUNICATION_SYSTEM' },
  { world: 'common', nameTh: 'ยกระดับหน่วยสุขาภิบาลสู่สำนักสาธารณสุขและน้ำสะอาด', fromTh: 'คณะกรรมการสุขอนามัย', toTh: 'สำนักสาธารณสุขและสิ่งแวดล้อม', cat: 'WATER_SYSTEM' },
  { world: 'common', nameTh: 'ขยายธนาคารชุมชนสู่สถาบันสินเชื่อเพื่อการพัฒนา', fromTh: 'กองทุนออมทรัพย์', toTh: 'สถาบันการเงินเพื่อโครงสร้างพื้นฐาน', cat: 'WAREHOUSE' },
  { world: 'common', nameTh: 'พัฒนาพิพิธภัณฑ์เมืองสู่หอจดหมายเหตุประวัติศาสตร์', fromTh: 'คลังเอกสารเมือง', toTh: 'สถาบันประวัติศาสตร์และมรดกความรู้', cat: 'EDUCATIONAL_FACILITY' },
  // 13 Isekai
  { world: 'isekai', nameTh: 'ยกระดับสำนักฝึกเวทสู่ราชวิทยาลัยศาสตร์เวท', fromTh: 'สำนักฝึกหัดเวท', toTh: 'ราชวิทยาลัยวิจัยเวทมนตร์', cat: 'EDUCATIONAL_FACILITY' },
  { world: 'isekai', nameTh: 'พัฒนาโรงหลอมรูนสู่สมาคมวิศวกรรมเวทมนตร์', fromTh: 'โรงช่างจารึกรูน', toTh: 'สถาบันวิศวกรรมอุปกรณ์เวท', cat: 'PRODUCTION_FACILITY' },
  { world: 'isekai', nameTh: 'ขยายวิหารรักษาสู่วิทยาลัยเวชเวทมนตร์', fromTh: 'วิหารเยียวยาประจำเมือง', toTh: 'สถาบันเวชศาสตร์เวทและโอสถ', cat: 'HEALTHCARE_FACILITY' },
  { world: 'isekai', nameTh: 'พัฒนาสมาคมนักปรุงยาสู่หอแปรธาตุหลวง', fromTh: 'ชมรมนักปรุงยา', toTh: 'สถาบันวิจัยและมาตรฐานแปรธาตุ', cat: 'RESEARCH_FACILITY' },
  { world: 'isekai', nameTh: 'ยกระดับหอสังเกตการณ์สู่สำนักดูแลโครงข่ายมานา', fromTh: 'สถานีวัดกระแสมานา', toTh: 'การพลังงานและโครงข่ายมานาภูมิภาค', cat: 'MAGICAL_INFRASTRUCTURE' },
  { world: 'isekai', nameTh: 'ขยายกิลด์นักผจญภัยสู่สำนักสำรวจและคุ้มครองเส้นทาง', fromTh: 'สาขากิลด์ท้องถิ่น', toTh: 'สำนักสำรวจภูมิประเทศและความปลอดภัย', cat: 'TRANSPORTATION_ROUTE' },
  { world: 'isekai', nameTh: 'พัฒนาสหกรณ์สมุนไพรสู่สถาบันเกษตรเวทยั่งยืน', fromTh: 'สวนสมุนไพรชุมชน', toTh: 'สถาบันพฤกษศาสตร์และเกษตรเวท', cat: 'MAGICAL_INFRASTRUCTURE' },
  { world: 'isekai', nameTh: 'ยกระดับหอจดหมายเหตุเวทสู่สภาอนุรักษ์ศาสตร์โบราณ', fromTh: 'ห้องเก็บคัมภีร์', toTh: 'สถาบันถอดรหัสและอนุรักษ์คัมภีร์เวท', cat: 'RESEARCH_FACILITY' },
  { world: 'isekai', nameTh: 'พัฒนาโรงงานเครื่องมือเวทสู่นิคมอุตสาหกรรมเวทมนตร์', fromTh: 'โรงประกอบขนาดย่อม', toTh: 'สมาคมผู้ผลิตอุปกรณ์เวทมาตรฐาน', cat: 'PRODUCTION_FACILITY' },
  { world: 'isekai', nameTh: 'ยกระดับสถานีสื่อสารผลึกสู่โครงข่ายสารสนเทศอาณาจักร', fromTh: 'หอส่งสัญญาณเดี่ยว', toTh: 'สำนักสื่อสารผลึกข้ามภูมิภาค', cat: 'COMMUNICATION_SYSTEM' },
  { world: 'isekai', nameTh: 'พัฒนาคณะผู้พิทักษ์สมดุลสู่สำนักอนุรักษ์สายแร่มานา', fromTh: 'ผู้ดูแลป่าเวท', toTh: 'สำนักจัดการความยั่งยืนมานาธรรมชาติ', cat: 'ENERGY_SYSTEM' },
  { world: 'isekai', nameTh: 'ยกระดับสภาช่างสู่คณะกรรมการรับรองความปลอดภัยเวท', fromTh: 'คณะตรวจแบบแปลน', toTh: 'องค์กรรับรองมาตรฐานความปลอดภัยเวท', cat: 'RESEARCH_FACILITY' },
  { world: 'isekai', nameTh: 'ขยายท่าเรือเวทสู่สมาคมโลจิสติกส์ข้ามอาณาจักร', fromTh: 'ท่าเทียบเรือท้องถิ่น', toTh: 'เครือข่ายขนส่งเวทข้ามภูมิภาค', cat: 'PORT_HUB' },
  // 13 Hunter
  { world: 'hunter', nameTh: 'พัฒนาหน่วยเฝ้าระวังเกตสู่สำนักรับรองฮันเตอร์ภูมิภาค', fromTh: 'จุดตรวจรอยแยกฉุกเฉิน', toTh: 'สำนักรับรองและควบคุมความปลอดภัยเกต', cat: 'GATE_MONITORING_FACILITY' },
  { world: 'hunter', nameTh: 'ยกระดับห้องแล็บมหาลัยสู่สถาบันวิจัยฟิสิกส์ต่างมิติ', fromTh: 'ห้องปฏิบัติการขนาดเล็ก', toTh: 'สถาบันวิจัยพลังงานต่างมิติแห่งชาติ', cat: 'RESEARCH_FACILITY' },
  { world: 'hunter', nameTh: 'ขยายโรงงานโลหะสู่อุตสาหกรรมชุดเกราะและอุปกรณ์ฮันเตอร์', fromTh: 'โรงกลึงอุตสาหกรรม', toTh: 'ศูนย์ผลิตยุทธภัณฑ์และเซนเซอร์ยุคเกต', cat: 'PRODUCTION_FACILITY' },
  { world: 'hunter', nameTh: 'พัฒนาคลินิกฉุกเฉินสู่ศูนย์เวชศาสตร์อีเธอร์และฟื้นฟู', fromTh: 'หน่วยแพทย์สนาม', toTh: 'โรงพยาบาลเฉพาะทางเวชศาสตร์อีเธอร์', cat: 'HEALTHCARE_FACILITY' },
  { world: 'hunter', nameTh: 'ยกระดับหน่วยกู้ภัยสู่สำนักอพยพและคุ้มครองพลเรือน', fromTh: 'หน่วยบรรเทาสาธารณภัย', toTh: 'สำนักความปลอดภัยพลเรือนยุคเกต', cat: 'GATE_MONITORING_FACILITY' },
  { world: 'hunter', nameTh: 'ขยายชมรมวิศวกรพลเรือนสู่ศูนย์เทคโนโลยีสนับสนุนฮันเตอร์', fromTh: 'สตาร์ทอัพเซนเซอร์', toTh: 'สถาบันวิศวกรรมสนับสนุนไม่ตื่นพลัง', cat: 'RESEARCH_FACILITY' },
  { world: 'hunter', nameTh: 'พัฒนาโรงแปรรูปแร่สู่เครือข่ายโรงกลั่นคริสตัลมาตรฐาน', fromTh: 'โรงคัดแยกวัสดุ', toTh: 'นิคมแปรรูปและควบคุมคุณภาพคริสตัล', cat: 'PRODUCTION_FACILITY' },
  { world: 'hunter', nameTh: 'ยกระดับสถานีไฟฟ้าสู่การพลังงานอีเธอร์สะอาดประจำมหานคร', fromTh: 'สถานีทดลองพลังงาน', toTh: 'โครงข่ายไฟฟ้าพลังงานอีเธอร์เสถียร', cat: 'ENERGY_SYSTEM' },
  { world: 'hunter', nameTh: 'ขยายสถาบันฝึกอบรมสู่มหาวิทยาลัยวิทยาการเกต', fromTh: 'ศูนย์ฝึกภาคสนาม', toTh: 'มหาวิทยาลัยวิทยาการเกตและเทคโนโลยี', cat: 'EDUCATIONAL_FACILITY' },
  { world: 'hunter', nameTh: 'พัฒนาศูนย์สื่อสารสู่โครงข่ายบัญชาการทนคลื่นมิติ', fromTh: 'สถานีวิทยุฉุกเฉิน', toTh: 'เครือข่ายสื่อสารและพยากรณ์เกตระดับชาติ', cat: 'COMMUNICATION_SYSTEM' },
  { world: 'hunter', nameTh: 'ยกระดับหน่วยขนส่งสู่ระบบโลจิสติกส์ด่วนแนวหน้าเกต', fromTh: 'บริษัทขนส่งท้องถิ่น', toTh: 'องค์กรโลจิสติกส์และกู้ภัยความเร็วสูง', cat: 'PUBLIC_TRANSIT' },
  { world: 'hunter', nameTh: 'พัฒนาห้องทดสอบสู่ศูนย์กักกันปรากฏการณ์เกตผิดปกติ', fromTh: 'ห้องนิรภัยทดลอง', toTh: 'สถาบันควบคุมความผิดปกติต่างมิติ', cat: 'GATE_MONITORING_FACILITY' },
  { world: 'hunter', nameTh: 'ขยายศูนย์รีไซเคิลสู่นิคมฟื้นฟูคริสตัลและสิ่งแวดล้อม', fromTh: 'โรงคัดแยกขยะอุตสาหกรรม', toTh: 'ศูนย์ความยั่งยืนพลังงานต่างมิติ', cat: 'ENERGY_SYSTEM' },
];

export const INSTITUTIONAL_EVOLUTION_PATHS_40: InstitutionalEvolutionPath2[] = INST_PATH_SEEDS.map((s, i) => ({
  pathId: `instpath_${s.world.slice(0, 3)}_${String(i + 1).padStart(2, '0')}`,
  worldScope: s.world,
  nameTh: s.nameTh,
  fromStageTh: s.fromTh,
  toStageTh: s.toTh,
  requiredFunding: 500 + (i % 6) * 200,
  requiredStaffCount: 6 + (i % 5) * 4,
  requiredTechIds: [],
  requiredInfraCategory: s.cat,
  educationCapacityGain: s.cat === 'EDUCATIONAL_FACILITY' || s.cat === 'RESEARCH_FACILITY' ? 35 : 10,
  researchCapacityGain: s.cat === 'RESEARCH_FACILITY' ? 40 : 12,
}));

// =========================================================================
// 5. 60 TECHNOLOGY ADOPTION PATTERNS (20 COMMON + 20 ISEKAI + 20 HUNTER)
// =========================================================================

const ADOPTION_DOMAINS: TechnologyDomainTag2[] = [
  'KNOWLEDGE', 'EDUCATION', 'AGRICULTURE', 'MEDICINE', 'ENGINEERING',
  'ENERGY', 'TRANSPORT', 'COMMUNICATION', 'MANUFACTURING', 'MATERIALS',
  'MAGIC_ARCANE', 'ENCHANTMENT', 'ALCHEMY', 'MANA_INFRA', 'DIMENSIONAL_SCIENCE',
  'GATE_DETECTION', 'HUNTER_GEAR', 'PUBLIC_SAFETY', 'ECOLOGY', 'GOVERNANCE',
];

const ADOPTION_INFRA_MAP: Record<TechnologyDomainTag2, InfrastructureCategory2[]> = {
  KNOWLEDGE: ['EDUCATIONAL_FACILITY'],
  EDUCATION: ['EDUCATIONAL_FACILITY'],
  AGRICULTURE: ['WATER_SYSTEM'],
  MEDICINE: ['HEALTHCARE_FACILITY'],
  ENGINEERING: ['PRODUCTION_FACILITY'],
  ENERGY: ['ENERGY_SYSTEM'],
  TRANSPORT: ['ROAD_BRIDGE'],
  COMMUNICATION: ['COMMUNICATION_SYSTEM'],
  MANUFACTURING: ['PRODUCTION_FACILITY'],
  MATERIALS: ['PRODUCTION_FACILITY'],
  MAGIC_ARCANE: ['MAGICAL_INFRASTRUCTURE'],
  ENCHANTMENT: ['PRODUCTION_FACILITY'],
  ALCHEMY: ['PRODUCTION_FACILITY'],
  MANA_INFRA: ['MAGICAL_INFRASTRUCTURE'],
  DIMENSIONAL_SCIENCE: ['RESEARCH_FACILITY'],
  GATE_DETECTION: ['GATE_MONITORING_FACILITY'],
  HUNTER_GEAR: ['PRODUCTION_FACILITY'],
  PUBLIC_SAFETY: ['GATE_MONITORING_FACILITY'],
  ECOLOGY: ['WATER_SYSTEM'],
  GOVERNANCE: ['COMMUNICATION_SYSTEM'],
};

export const TECH_ADOPTION_PATTERNS_60: TechnologyAdoptionPattern2[] = (['common', 'isekai', 'hunter'] as const).flatMap(
  (world) =>
    ADOPTION_DOMAINS.map((dom, idx) => ({
      patternId: `adopt_${world.slice(0, 3)}_${String(idx + 1).padStart(2, '0')}_${dom.toLowerCase()}`,
      worldScope: world,
      nameTh: `รูปแบบการนำเทคโนโลยีด้าน ${dom} ไปใช้ (${world === 'common' ? 'สากล' : world === 'isekai' ? 'ต่างมิติ' : 'ฮันเตอร์'})`,
      domainTag: dom,
      requiredInfraCategories: ADOPTION_INFRA_MAP[dom],
      maxMonthlyAdoptionUnits: 8 + (idx % 5) * 4,
      workforceRatioPerUnit: 1 + (idx % 3),
      maintenanceSensitivity: Number((0.03 + (idx % 4) * 0.015).toFixed(3)),
      obsolescenceGraceMonths: 48 + (idx % 4) * 24,
    }))
);

// =========================================================================
// 6. 30 ENVIRONMENTAL & RESOURCE PROFILES (10 COMMON + 10 ISEKAI + 10 HUNTER)
// =========================================================================

interface EnvSeed {
  world: 'common' | WorldType;
  nameTh: string;
  climate: EnvironmentalResourceProfileDef2['climateType'];
  resKey: string;
  resClass: ResourceClassification2;
  initQty: number;
  regen: number;
  maxCap: number;
  recycle: number;
}

const ENV_SEEDS_30: EnvSeed[] = [
  // 10 Common
  { world: 'common', nameTh: 'ที่ราบลุ่มแม่น้ำเกษตรกรรมอุดมสมบูรณ์', climate: 'MONSOON_TROPICAL', resKey: 'res_grain', resClass: 'RENEWABLE', initQty: 1200, regen: 36, maxCap: 1800, recycle: 0.1 },
  { world: 'common', nameTh: 'ป่าไม้เศรษฐกิจและต้นน้ำบนเนินเขา', climate: 'TEMPERATE', resKey: 'res_timber', resClass: 'RENEWABLE', initQty: 1000, regen: 28, maxCap: 1500, recycle: 0.25 },
  { world: 'common', nameTh: 'เทือกเขาแร่เหล็กและโลหะอุตสาหกรรม', climate: 'HIGHLAND', resKey: 'res_iron', resClass: 'NON_RENEWABLE', initQty: 1400, regen: 0, maxCap: 1400, recycle: 0.45 },
  { world: 'common', nameTh: 'ชายฝั่งพาณิชย์และปากแม่น้ำการค้า', climate: 'COASTAL_METROPOLIS', resKey: 'res_goods', resClass: 'RECOVERABLE', initQty: 900, regen: 10, maxCap: 1400, recycle: 0.5 },
  { world: 'common', nameTh: 'ที่ราบสูงกึ่งแห้งแล้งและทุ่งปศุสัตว์', climate: 'ARID_STEPPE', resKey: 'res_grain', resClass: 'RENEWABLE', initQty: 750, regen: 18, maxCap: 1100, recycle: 0.15 },
  { world: 'common', nameTh: 'หุบเขาพลังงานน้ำและอุตสาหกรรมสะอาด', climate: 'HIGHLAND', resKey: 'res_timber', resClass: 'RENEWABLE', initQty: 950, regen: 26, maxCap: 1400, recycle: 0.3 },
  { world: 'common', nameTh: 'แอ่งดินดำและสวนผลไม้ประจำภูมิภาค', climate: 'TEMPERATE', resKey: 'res_grain', resClass: 'RENEWABLE', initQty: 1100, regen: 32, maxCap: 1650, recycle: 0.12 },
  { world: 'common', nameTh: 'เขตเหมืองแร่รีไซเคิลและโรงหลอมเก่า', climate: 'HIGHLAND', resKey: 'res_iron', resClass: 'RECOVERABLE', initQty: 1100, regen: 0, maxCap: 1300, recycle: 0.55 },
  { world: 'common', nameTh: 'มหานครท่าเรือและศูนย์กระจายสินค้า', climate: 'COASTAL_METROPOLIS', resKey: 'res_goods', resClass: 'RECOVERABLE', initQty: 1050, regen: 12, maxCap: 1600, recycle: 0.48 },
  { world: 'common', nameTh: 'เขตลุ่มน้ำอนุรักษ์และแหล่งน้ำจืด', climate: 'MONSOON_TROPICAL', resKey: 'res_timber', resClass: 'RENEWABLE', initQty: 1150, regen: 30, maxCap: 1700, recycle: 0.2 },
  // 10 Isekai
  { world: 'isekai', nameTh: 'หุบเขาสายแร่มานาบริสุทธิ์', climate: 'MANA_LEYLINE', resKey: 'res_mana_crystal', resClass: 'RENEWABLE', initQty: 850, regen: 16, maxCap: 1300, recycle: 0.35 },
  { world: 'isekai', nameTh: 'พงไพรพฤกษาสมุนไพรเวทมนตร์', climate: 'MONSOON_TROPICAL', resKey: 'res_grain', resClass: 'RENEWABLE', initQty: 1150, regen: 34, maxCap: 1700, recycle: 0.15 },
  { world: 'isekai', nameTh: 'เทือกเขาแร่เงินเวทและหินรูน', climate: 'HIGHLAND', resKey: 'res_iron', resClass: 'NON_RENEWABLE', initQty: 1250, regen: 0, maxCap: 1250, recycle: 0.42 },
  { world: 'isekai', nameTh: 'ที่ราบนครหลวงแห่งจุดตัดกระแสมานา', climate: 'MANA_LEYLINE', resKey: 'res_mana_crystal', resClass: 'RENEWABLE', initQty: 950, regen: 18, maxCap: 1450, recycle: 0.4 },
  { world: 'isekai', nameTh: 'เมืองท่าการค้าข้ามทวีปเวทมนตร์', climate: 'COASTAL_METROPOLIS', resKey: 'res_goods', resClass: 'RECOVERABLE', initQty: 980, regen: 10, maxCap: 1500, recycle: 0.45 },
  { world: 'isekai', nameTh: 'ทุ่งผลึกโบราณและเหมืองมานาจำกัด', climate: 'ARID_STEPPE', resKey: 'res_mana_crystal', resClass: 'NON_RENEWABLE', initQty: 900, regen: 0, maxCap: 900, recycle: 0.5 },
  { world: 'isekai', nameTh: 'ป่าสนโบราณสำหรับงานไม้เวท', climate: 'TEMPERATE', resKey: 'res_timber', resClass: 'RENEWABLE', initQty: 1050, regen: 25, maxCap: 1550, recycle: 0.28 },
  { world: 'isekai', nameTh: 'ที่ราบเกษตรกรรมชลประทานเวท', climate: 'TEMPERATE', resKey: 'res_grain', resClass: 'RENEWABLE', initQty: 1250, regen: 38, maxCap: 1850, recycle: 0.14 },
  { world: 'isekai', nameTh: 'แอ่งน้ำพุแร่ธาตุและศูนย์การแพทย์เวท', climate: 'MANA_LEYLINE', resKey: 'res_mana_crystal', resClass: 'RENEWABLE', initQty: 780, regen: 15, maxCap: 1200, recycle: 0.38 },
  { world: 'isekai', nameTh: 'เขตอุตสาหกรรมรูนและโลหะรีไซเคิล', climate: 'HIGHLAND', resKey: 'res_iron', resClass: 'RECOVERABLE', initQty: 1050, regen: 0, maxCap: 1250, recycle: 0.55 },
  // 10 Hunter
  { world: 'hunter', nameTh: 'เขตมหานครศูนย์กลางเศรษฐกิจและเทคโนโลยี', climate: 'COASTAL_METROPOLIS', resKey: 'res_microchip', resClass: 'RECOVERABLE', initQty: 1100, regen: 14, maxCap: 1700, recycle: 0.55 },
  { world: 'hunter', nameTh: 'แนวรอยแยกเกตและเขตเก็บกู้แกนอีเธอร์', climate: 'GATE_ANOMALY_BELT', resKey: 'res_gate_core', resClass: 'GENERATED_BY_WORLD_RULE', initQty: 0, regen: 0, maxCap: 1400, recycle: 0.48 },
  { world: 'hunter', nameTh: 'นิคมอุตสาหกรรมอิเล็กทรอนิกส์และเซนเซอร์', climate: 'TEMPERATE', resKey: 'res_microchip', resClass: 'RECOVERABLE', initQty: 1200, regen: 16, maxCap: 1800, recycle: 0.6 },
  { world: 'hunter', nameTh: 'เขตท่าเรือโลจิสติกส์และคลังสินค้าอัตโนมัติ', climate: 'COASTAL_METROPOLIS', resKey: 'res_goods', resClass: 'RECOVERABLE', initQty: 1050, regen: 12, maxCap: 1650, recycle: 0.5 },
  { world: 'hunter', nameTh: 'ที่ราบเกษตรกรรมเทคโนโลยีสูงและคลังอาหาร', climate: 'MONSOON_TROPICAL', resKey: 'res_grain', resClass: 'RENEWABLE', initQty: 1300, regen: 40, maxCap: 1950, recycle: 0.18 },
  { world: 'hunter', nameTh: 'เขตภูเขาแร่หายากและวัตถุดิบอุตสาหกรรม', climate: 'HIGHLAND', resKey: 'res_iron', resClass: 'NON_RENEWABLE', initQty: 1350, regen: 0, maxCap: 1350, recycle: 0.52 },
  { world: 'hunter', nameTh: 'เขตรอยแยกความหนาแน่นสูง (หลัง First Gate)', climate: 'GATE_ANOMALY_BELT', resKey: 'res_gate_core', resClass: 'GENERATED_BY_WORLD_RULE', initQty: 0, regen: 0, maxCap: 1600, recycle: 0.5 },
  { world: 'hunter', nameTh: 'ศูนย์พลังงานทดแทนและอนุรักษ์แหล่งน้ำ', climate: 'TEMPERATE', resKey: 'res_timber', resClass: 'RENEWABLE', initQty: 950, regen: 26, maxCap: 1450, recycle: 0.35 },
  { world: 'hunter', nameTh: 'เขตกึ่งแห้งแล้งและสถานีวิจัยพลังงาน', climate: 'ARID_STEPPE', resKey: 'res_iron', resClass: 'NON_RENEWABLE', initQty: 1150, regen: 0, maxCap: 1150, recycle: 0.5 },
  { world: 'hunter', nameTh: 'เขตเมืองมหาวิทยาลัยและศูนย์ชีวการแพทย์', climate: 'TEMPERATE', resKey: 'res_microchip', resClass: 'RECOVERABLE', initQty: 980, regen: 12, maxCap: 1550, recycle: 0.58 },
];

export const ENVIRONMENTAL_RESOURCE_PROFILES_30: EnvironmentalResourceProfileDef2[] = ENV_SEEDS_30.map((e, i) => ({
  profileId: `envprof_${e.world.slice(0, 3)}_${String(i + 1).padStart(2, '0')}`,
  worldScope: e.world,
  nameTh: e.nameTh,
  climateType: e.climate,
  waterBase: e.climate === 'ARID_STEPPE' ? 42 : e.climate === 'MONSOON_TROPICAL' ? 84 : 68,
  soilBase: e.climate === 'ARID_STEPPE' ? 45 : e.climate === 'MONSOON_TROPICAL' ? 82 : 66,
  ecosystemBase: e.climate === 'GATE_ANOMALY_BELT' ? 58 : 74,
  hazardBase: e.climate === 'GATE_ANOMALY_BELT' ? 38 : e.climate === 'MONSOON_TROPICAL' ? 24 : 16,
  primaryResourceKey: e.resKey,
  resourceClass: e.resClass,
  initialReserveQty: e.initQty,
  monthlyRegenRate: e.regen,
  maxReserveCap: e.maxCap,
  recyclingEfficiency: e.recycle,
}));
