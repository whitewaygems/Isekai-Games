import { WorldType } from '../../types/game';
import {
  InfrastructureCategory2,
  PHASE_11_6_CIVILIZATION_VERSION,
  TechnologyDefinition2,
  TechnologyDomainTag2,
  TechnologyResearchTemplate2,
} from '../types';
import {
  ENVIRONMENTAL_RESOURCE_PROFILES_30,
  ERA_DEFINITIONS_12,
  INFRASTRUCTURE_DEFINITIONS_60,
  INSTITUTIONAL_EVOLUTION_PATHS_40,
  MEGAPROJECT_TEMPLATES_40,
  TECH_ADOPTION_PATTERNS_60,
} from './CivilizationCorePack';

// =========================================================================
// 1. 160 TECHNOLOGY DEFINITIONS (40 COMMON + 60 ISEKAI + 60 HUNTER)
// Supports Linear, Branching, Convergent, Cross-Disciplinary & Alternative Paths
// Strictly Acyclic DAG validated by DFS in validateCivilizationContent()
// =========================================================================

interface TechSeed {
  id: string;
  nameTh: string;
  descTh: string;
  domain: TechnologyDomainTag2;
  eraOrder: number;
  prereqs?: string[];
  altPrereqs?: string[][];
  facility: InfrastructureCategory2;
  matKey: string;
  supersedes?: string;
  careerTag?: string;
}

const COMMON_TECH_SEEDS_40: TechSeed[] = [
  { id: 'tech_com_01_empirical_archiving', nameTh: 'การจัดระบบหอจดหมายเหตุและวิธีบันทึกเชิงประจักษ์', descTh: 'วางมาตรฐานการบันทึกหลักฐานการทดลองและการอ้างอิงข้ามรุ่น', domain: 'KNOWLEDGE', eraOrder: 1, facility: 'EDUCATIONAL_FACILITY', matKey: 'res_timber', careerTag: 'archivist' },
  { id: 'tech_com_02_movable_publishing', nameTh: 'เทคโนโลยีการพิมพ์ตำราและเผยแพร่เอกสารมาตรฐาน', descTh: 'ลดต้นทุนการทำสำเนาตำราเพื่อให้ชุมชนและสถาบันเข้าถึงความรู้ได้กว้างขึ้น', domain: 'COMMUNICATION', eraOrder: 2, prereqs: ['tech_com_01_empirical_archiving'], facility: 'COMMUNICATION_SYSTEM', matKey: 'res_iron' },
  { id: 'tech_com_03_standardized_curriculum', nameTh: 'หลักสูตรการศึกษามาตรฐานและการประเมินทักษะ', descTh: 'จัดโครงสร้างการสอนเป็นลำดับขั้นที่ตรวจสอบผลการเรียนรู้ได้จริง', domain: 'EDUCATION', eraOrder: 2, prereqs: ['tech_com_01_empirical_archiving'], facility: 'EDUCATIONAL_FACILITY', matKey: 'res_timber' },
  { id: 'tech_com_04_vocational_standards', nameTh: 'มาตรฐานฝึกอาชีพและการรับรองฝีมือช่าง', descTh: 'เชื่อมโยงสถาบันฝึกอาชีพกับความต้องการแรงงานจริงในภูมิภาค', domain: 'EDUCATION', eraOrder: 2, prereqs: ['tech_com_03_standardized_curriculum'], facility: 'EDUCATIONAL_FACILITY', matKey: 'res_timber' },
  { id: 'tech_com_05_crop_rotation_irrigation', nameTh: 'เกษตรหมุนเวียนและระบบชลประทานควบคุมระดับน้ำ', descTh: 'รักษาความอุดมสมบูรณ์ของดินและลดความเสี่ยงภัยแล้งอย่างยั่งยืน', domain: 'AGRICULTURE', eraOrder: 1, facility: 'WATER_SYSTEM', matKey: 'res_timber' },
  { id: 'tech_com_06_seed_selection_agronomy', nameTh: 'การคัดเลือกพันธุ์พืชทนโรคและปรับปรุงดิน', descTh: 'เพิ่มเสถียรภาพผลผลิตจากหลักการสังเกตและบันทึกข้ามฤดูกาล', domain: 'AGRICULTURE', eraOrder: 2, prereqs: ['tech_com_05_crop_rotation_irrigation'], facility: 'WATER_SYSTEM', matKey: 'res_grain' },
  { id: 'tech_com_07_cold_storage_logistics', nameTh: 'ระบบถนอมอาหารและคลังสำรองเสบียงระยะยาว', descTh: 'ลดการเน่าเสียของผลผลิตและบรรเทาภาวะขาดแคลนอาหาร', domain: 'AGRICULTURE', eraOrder: 2, prereqs: ['tech_com_05_crop_rotation_irrigation'], facility: 'WAREHOUSE', matKey: 'res_timber' },
  { id: 'tech_com_08_sanitation_epidemiology', nameTh: 'สุขาภิบาลเมืองและระบาดวิทยาเชิงหลักฐาน', descTh: 'ป้องกันโรคติดต่อผ่านระบบน้ำสะอาดและการคัดกรองผู้ป่วย', domain: 'MEDICINE', eraOrder: 2, prereqs: ['tech_com_01_empirical_archiving'], facility: 'HEALTHCARE_FACILITY', matKey: 'res_iron' },
  { id: 'tech_com_09_clinical_antisepsis', nameTh: 'มาตรฐานปลอดเชื้อและเวชศาสตร์ผ่าตัดปลอดภัย', descTh: 'ลดอัตราการติดเชื้อหลังการรักษาและการบาดเจ็บภาคสนาม', domain: 'MEDICINE', eraOrder: 3, prereqs: ['tech_com_08_sanitation_epidemiology'], facility: 'HEALTHCARE_FACILITY', matKey: 'res_goods' },
  { id: 'tech_com_10_preventive_immunology', nameTh: 'การป้องกันโรคด้วยวัคซีนและเภสัชกรรมมาตรฐาน', descTh: 'สร้างภูมิคุ้มกันชุมชนและควบคุมคุณภาพตัวยาอย่างเข้มงวด', domain: 'MEDICINE', eraOrder: 3, prereqs: ['tech_com_09_clinical_antisepsis'], facility: 'HEALTHCARE_FACILITY', matKey: 'res_goods' },
  { id: 'tech_com_11_interchangeable_parts', nameTh: 'การผลิตชิ้นส่วนมาตรฐานถอดเปลี่ยนได้', descTh: 'เพิ่มความแม่นยำและความเร็วในการซ่อมบำรุงเครื่องมือและอุปกรณ์', domain: 'MANUFACTURING', eraOrder: 2, facility: 'PRODUCTION_FACILITY', matKey: 'res_iron' },
  { id: 'tech_com_12_structural_metallurgy', nameTh: 'โลหะวิทยาโครงสร้างและการหลอมเหล็กกล้า', descTh: 'ผลิตโลหะแข็งแรงสูงสำหรับสะพาน อาคาร และเครื่องจักร', domain: 'MATERIALS', eraOrder: 2, facility: 'PRODUCTION_FACILITY', matKey: 'res_iron' },
  { id: 'tech_com_13_precision_machine_tools', nameTh: 'เครื่องกลึงและเครื่องมือผลิตความแม่นยำสูง', descTh: 'ยกระดับคุณภาพชิ้นงานอุตสาหกรรมและลดของเสียการผลิต', domain: 'MANUFACTURING', eraOrder: 3, prereqs: ['tech_com_11_interchangeable_parts', 'tech_com_12_structural_metallurgy'], facility: 'PRODUCTION_FACILITY', matKey: 'res_iron' },
  { id: 'tech_com_14_hydraulic_mechanics', nameTh: 'กลศาสตร์พลังงานน้ำและระบบส่งกำลัง', descTh: 'แปลงพลังงานน้ำและลมมาขับเคลื่อนโรงงานและระบบสูบน้ำ', domain: 'ENERGY', eraOrder: 2, facility: 'ENERGY_SYSTEM', matKey: 'res_iron' },
  { id: 'tech_com_15_thermal_engines', nameTh: 'เครื่องจักรความร้อนและระบบควบคุมแรงดัน', descTh: 'ให้กำลังขับเคลื่อนสูงแก่โรงงานและยานพาหนะขนส่งระยะไกล', domain: 'ENERGY', eraOrder: 3, prereqs: ['tech_com_12_structural_metallurgy', 'tech_com_14_hydraulic_mechanics'], facility: 'ENERGY_SYSTEM', matKey: 'res_iron' },
  { id: 'tech_com_16_rail_logistics', nameTh: 'ระบบรางและเครือข่ายขนส่งมวลชน', descTh: 'ลดต้นทุนการขนส่งวัตถุดิบและเชื่อมต่อตลาดแรงงานระหว่างเมือง', domain: 'TRANSPORT', eraOrder: 3, prereqs: ['tech_com_12_structural_metallurgy'], altPrereqs: [['tech_com_14_hydraulic_mechanics']], facility: 'PUBLIC_TRANSIT', matKey: 'res_iron' },
  { id: 'tech_com_17_maritime_navigation', nameTh: 'การเดินเรือและแผนที่อุทกศาสตร์แม่นยำ', descTh: 'เพิ่มความปลอดภัยและความตรงเวลาของการค้าทางน้ำ', domain: 'TRANSPORT', eraOrder: 2, prereqs: ['tech_com_01_empirical_archiving'], facility: 'PORT_HUB', matKey: 'res_timber' },
  { id: 'tech_com_18_precision_metrology', nameTh: 'มาตรวิทยาและการสอบเทียบเครื่องมือวัด', descTh: 'สร้างมาตรฐานชั่ง ตวง วัด ที่เชื่อถือได้สำหรับการวิจัยและโรงงาน', domain: 'ENGINEERING', eraOrder: 2, prereqs: ['tech_com_01_empirical_archiving'], facility: 'RESEARCH_FACILITY', matKey: 'res_iron' },
  { id: 'tech_com_19_signal_telegraphy', nameTh: 'โครงข่ายส่งสัญญาณสื่อสารทางไกล', descTh: 'ส่งข่าวสาร ราคาตลาด และคำเตือนภัยพิบัติข้ามภูมิภาคได้ทันท่วงที', domain: 'COMMUNICATION', eraOrder: 3, prereqs: ['tech_com_02_movable_publishing', 'tech_com_18_precision_metrology'], facility: 'COMMUNICATION_SYSTEM', matKey: 'res_iron' },
  { id: 'tech_com_20_double_entry_accounting', nameTh: 'ระบบบัญชีคู่และการตรวจสอบงบประมาณสถาบัน', descTh: 'ลดการรั่วไหลทางบัญชีและเพิ่มความโปร่งใสในการลงทุนโครงการใหญ่', domain: 'GOVERNANCE', eraOrder: 1, facility: 'WAREHOUSE', matKey: 'res_timber' },
  { id: 'tech_com_21_civic_urban_planning', nameTh: 'ผังเมืองสาธารณูปโภคและระบบระบายน้ำ', descTh: 'รองรับการเติบโตของเมืองโดยลดความแออัดและมลภาวะ', domain: 'ENGINEERING', eraOrder: 2, prereqs: ['tech_com_08_sanitation_epidemiology'], facility: 'WATER_SYSTEM', matKey: 'res_timber' },
  { id: 'tech_com_22_statistical_census', nameTh: 'สถิติประชากรและการพยากรณ์ความต้องการบริการ', descTh: 'ช่วยให้สถาบันวางแผนโรงเรียน โรงพยาบาล และเสบียงได้ตรงความจริง', domain: 'GOVERNANCE', eraOrder: 2, prereqs: ['tech_com_01_empirical_archiving', 'tech_com_20_double_entry_accounting'], facility: 'EDUCATIONAL_FACILITY', matKey: 'res_timber' },
  { id: 'tech_com_23_forestry_stewardship', nameTh: 'การจัดการป่าไม้หมุนเวียนและฟื้นฟูต้นน้ำ', descTh: 'รักษาอัตราฟื้นตัวของไม้แปรรูปและป้องกันดินถล่มระยะยาว', domain: 'ECOLOGY', eraOrder: 2, prereqs: ['tech_com_05_crop_rotation_irrigation'], facility: 'WATER_SYSTEM', matKey: 'res_timber' },
  { id: 'tech_com_24_material_recycling', nameTh: 'กระบวนการหลอมซ้ำและรีไซเคิลวัสดุอุตสาหกรรม', descTh: 'กู้คืนโลหะและวัสดุใช้แล้วกลับมาผลิตใหม่ ลดการขาดแคลนแร่', domain: 'ECOLOGY', eraOrder: 3, prereqs: ['tech_com_12_structural_metallurgy'], facility: 'PRODUCTION_FACILITY', matKey: 'res_iron' },
  { id: 'tech_com_25_industrial_safety_codes', nameTh: 'มาตรฐานความปลอดภัยโรงงานและวิศวกรรมป้องกันอุบัติเหตุ', descTh: 'ลดอุบัติเหตุแรงงานและความเสียหายของเครื่องจักรในสายการผลิต', domain: 'PUBLIC_SAFETY', eraOrder: 3, prereqs: ['tech_com_11_interchangeable_parts', 'tech_com_08_sanitation_epidemiology'], facility: 'PRODUCTION_FACILITY', matKey: 'res_iron' },
  { id: 'tech_com_26_modular_construction', nameTh: 'วิศวกรรมก่อสร้างแบบชิ้นส่วนสำเร็จรูป', descTh: 'ลดระยะเวลาก่อสร้างและเพิ่มคุณภาพโครงสร้างพื้นฐานสาธารณะ', domain: 'ENGINEERING', eraOrder: 3, prereqs: ['tech_com_11_interchangeable_parts', 'tech_com_21_civic_urban_planning'], facility: 'ROAD_BRIDGE', matKey: 'res_iron' },
  { id: 'tech_com_27_disaster_early_warning', nameTh: 'ระบบเฝ้าระวังอุทกภัยและภัยพิบัติธรรมชาติ', descTh: 'ใช้ข้อมูลอุตุนิยมวิทยาและสถานีสื่อสารแจ้งเตือนชุมชนล่วงหน้า', domain: 'PUBLIC_SAFETY', eraOrder: 3, prereqs: ['tech_com_19_signal_telegraphy'], facility: 'COMMUNICATION_SYSTEM', matKey: 'res_iron' },
  { id: 'tech_com_28_cooperative_supply_chains', nameTh: 'ห่วงโซ่อุปทานสหกรณ์และการกระจายสินค้าข้ามเขต', descTh: 'เชื่อมโยงผู้ผลิตขนาดเล็กเข้ากับตลาดภูมิภาคอย่างเป็นธรรม', domain: 'GOVERNANCE', eraOrder: 3, prereqs: ['tech_com_16_rail_logistics', 'tech_com_20_double_entry_accounting'], facility: 'WAREHOUSE', matKey: 'res_goods' },
  { id: 'tech_com_29_applied_chemistry', nameTh: 'เคมีประยุกต์และกระบวนการแยกสารอุตสาหกรรม', descTh: 'ผลิตปุ๋ย ยา และวัสดุสังเคราะห์ที่มีความบริสุทธิ์สม่ำเสมอ', domain: 'MATERIALS', eraOrder: 3, prereqs: ['tech_com_18_precision_metrology'], facility: 'RESEARCH_FACILITY', matKey: 'res_iron' },
  { id: 'tech_com_30_clean_water_filtration', nameTh: 'ระบบกรองน้ำหลายชั้นและการบำบัดน้ำเสีย', descTh: 'ยกระดับคุณภาพน้ำและลดแรงกดดันต่อระบบนิเวศเมืองใหญ่', domain: 'ECOLOGY', eraOrder: 3, prereqs: ['tech_com_08_sanitation_epidemiology', 'tech_com_29_applied_chemistry'], facility: 'WATER_SYSTEM', matKey: 'res_iron' },
  { id: 'tech_com_31_electrical_distribution', nameTh: 'โครงข่ายผลิตและจ่ายพลังงานไฟฟ้าเบื้องต้น', descTh: 'ส่งพลังงานสะอาดไปยังโรงงาน สถานพยาบาล และสถาบันวิจัย', domain: 'ENERGY', eraOrder: 4, prereqs: ['tech_com_15_thermal_engines', 'tech_com_18_precision_metrology'], facility: 'ENERGY_SYSTEM', matKey: 'res_iron' },
  { id: 'tech_com_32_automated_quality_control', nameTh: 'ระบบควบคุมคุณภาพและบำรุงรักษาเชิงพยากรณ์', descTh: 'ลดการเสื่อมสภาพของโครงสร้างพื้นฐานและยืดอายุอุปกรณ์', domain: 'MANUFACTURING', eraOrder: 4, prereqs: ['tech_com_13_precision_machine_tools', 'tech_com_25_industrial_safety_codes'], facility: 'PRODUCTION_FACILITY', matKey: 'res_iron' },
  { id: 'tech_com_33_higher_research_networks', nameTh: 'เครือข่ายแลกเปลี่ยนงานวิจัยระหว่างมหาวิทยาลัย', descTh: 'เร่งการตรวจสอบซ้ำและการแพร่กระจายความรู้ทางวิชาการอย่างโปร่งใส', domain: 'KNOWLEDGE', eraOrder: 4, prereqs: ['tech_com_03_standardized_curriculum', 'tech_com_19_signal_telegraphy'], facility: 'RESEARCH_FACILITY', matKey: 'res_timber' },
  { id: 'tech_com_34_modern_public_health_grid', nameTh: 'ระบบสาธารณสุขครบวงจรและเวชระเบียนภูมิภาค', descTh: 'เชื่อมโยงคลินิกท้องถิ่นกับโรงพยาบาลศูนย์เพื่อการส่งต่อที่แม่นยำ', domain: 'MEDICINE', eraOrder: 4, prereqs: ['tech_com_10_preventive_immunology', 'tech_com_22_statistical_census'], facility: 'HEALTHCARE_FACILITY', matKey: 'res_goods' },
  { id: 'tech_com_35_renewable_microgrids', nameTh: 'โครงข่ายพลังงานหมุนเวียนระดับภูมิภาค', descTh: 'ผสมผสานพลังน้ำ ลม และระบบกักเก็บเพื่อลดการพึ่งพาเชื้อเพลิงจำกัด', domain: 'ENERGY', eraOrder: 5, prereqs: ['tech_com_31_electrical_distribution', 'tech_com_24_material_recycling'], facility: 'ENERGY_SYSTEM', matKey: 'res_iron', supersedes: 'tech_com_15_thermal_engines' },
  { id: 'tech_com_36_interregional_express_transit', nameTh: 'ระบบขนส่งความเร็วสูงเชื่อมต่อหลายภูมิภาค', descTh: 'ยกระดับการย้ายถิ่นฐาน การศึกษา และการค้าข้ามภูมิภาค', domain: 'TRANSPORT', eraOrder: 5, prereqs: ['tech_com_16_rail_logistics', 'tech_com_31_electrical_distribution'], facility: 'TRANSPORTATION_ROUTE', matKey: 'res_iron', supersedes: 'tech_com_16_rail_logistics' },
  { id: 'tech_com_37_circular_resource_economy', nameTh: 'ระบบเศรษฐกิจหมุนเวียนและจัดการทรัพยากรยั่งยืน', descTh: 'ออกแบบผลิตภัณฑ์ให้ซ่อมแซมและนำวัสดุกลับมาใช้ใหม่ได้สูงสุด', domain: 'ECOLOGY', eraOrder: 5, prereqs: ['tech_com_24_material_recycling', 'tech_com_30_clean_water_filtration'], facility: 'PRODUCTION_FACILITY', matKey: 'res_iron' },
  { id: 'tech_com_38_open_knowledge_federation', nameTh: 'สมาพันธ์คลังความรู้เปิดและการอนุรักษ์ข้ามยุค', descTh: 'ป้องกันการสูญหายขององค์ความรู้แม้สถาบันท้องถิ่นเผชิญวิกฤต', domain: 'KNOWLEDGE', eraOrder: 5, prereqs: ['tech_com_33_higher_research_networks'], facility: 'EDUCATIONAL_FACILITY', matKey: 'res_timber' },
  { id: 'tech_com_39_resilient_civic_infrastructure', nameTh: 'โครงสร้างพื้นฐานทนทานภัยพิบัติและซ่อมแซมรวดเร็ว', descTh: 'ลดความเสียหายจากวิกฤตและเร่งอัตราการฟื้นฟูภูมิภาค', domain: 'PUBLIC_SAFETY', eraOrder: 5, prereqs: ['tech_com_26_modular_construction', 'tech_com_27_disaster_early_warning'], facility: 'ROAD_BRIDGE', matKey: 'res_iron' },
  { id: 'tech_com_40_integrated_civilization_planning', nameTh: 'ระบบวางแผนพัฒนาอารยธรรมแบบบูรณาการยั่งยืน', descTh: 'ประสานการศึกษา สุขภาพ เศรษฐกิจ และสิ่งแวดล้อมในระยะยาว', domain: 'GOVERNANCE', eraOrder: 6, prereqs: ['tech_com_37_circular_resource_economy', 'tech_com_38_open_knowledge_federation'], facility: 'RESEARCH_FACILITY', matKey: 'res_goods' },
];

const ISEKAI_TECH_SEEDS_60: TechSeed[] = [
  { id: 'tech_ise_01_mana_taxonomy', nameTh: 'อนุกรมวิธานกระแสมานาและการจำแนกธาตุ', descTh: 'วางหลักทฤษฎีการวัดและบันทึกคุณสมบัติมานาอย่างเป็นระบบ', domain: 'MAGIC_ARCANE', eraOrder: 2, facility: 'EDUCATIONAL_FACILITY', matKey: 'res_mana_crystal', careerTag: 'arcane_researcher' },
  { id: 'tech_ise_02_grimoire_cataloging', nameTh: 'ระบบจัดหมวดหมู่คัมภีร์เวทและอักขระอ้างอิง', descTh: 'ช่วยให้สถาบันเวทถ่ายทอดและตรวจสอบทฤษฎีเดิมได้อย่างแม่นยำ', domain: 'KNOWLEDGE', eraOrder: 2, prereqs: ['tech_ise_01_mana_taxonomy'], facility: 'EDUCATIONAL_FACILITY', matKey: 'res_timber' },
  { id: 'tech_ise_03_circuit_safety_protocol', nameTh: 'มาตรฐานความปลอดภัยวงจรเวทและป้องกันมานาย้อนกลับ', descTh: 'ลดอุบัติเหตุจากการทดลองเวทและการใช้งานอุปกรณ์เวทมนตร์', domain: 'PUBLIC_SAFETY', eraOrder: 2, prereqs: ['tech_ise_01_mana_taxonomy'], facility: 'RESEARCH_FACILITY', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_04_arcane_soil_enrichment', nameTh: 'ศาสตร์เกษตรเวทฟื้นฟูดินและควบคุมความชื้น', descTh: 'ประยุกต์วงจรธาตุน้ำและดินเพื่อยกระดับผลผลิตตามกำลังอุปกรณ์จริง', domain: 'AGRICULTURE', eraOrder: 2, prereqs: ['tech_ise_01_mana_taxonomy'], facility: 'MAGICAL_INFRASTRUCTURE', matKey: 'res_mana_crystal', careerTag: 'arcane_agronomist' },
  { id: 'tech_ise_05_runic_blueprint_std', nameTh: 'มาตรฐานแบบแปลนจารึกรูนสำหรับอุปกรณ์เวท', descTh: 'แยกขั้นตอนออกแบบจากขั้นตอนผลิตเพื่อให้ช่างฝีมือผลิตซ้ำได้อย่างเสถียร', domain: 'ENCHANTMENT', eraOrder: 3, prereqs: ['tech_ise_01_mana_taxonomy', 'tech_ise_03_circuit_safety_protocol'], facility: 'PRODUCTION_FACILITY', matKey: 'res_mana_crystal', careerTag: 'arcane_tool_engineer' },
  { id: 'tech_ise_06_clinical_healing_wards', nameTh: 'หอเยียวยาเวทมนตร์ผสานกายวิภาคมาตรฐาน', descTh: 'ควบคุมปริมาณมานาเยียวยาอย่างปลอดภัยภายใต้เพดานพลังชีวิต', domain: 'MEDICINE', eraOrder: 2, prereqs: ['tech_ise_03_circuit_safety_protocol'], facility: 'HEALTHCARE_FACILITY', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_07_enchanted_farm_tools', nameTh: 'เครื่องมือเกษตรจารึกรูนสำหรับพลเรือนใช้งานได้', descTh: 'เครื่องมือเวทที่คนไม่มีพรพิเศษสามารถใช้งานได้ภายใต้พลังงานผลึกจำกัด', domain: 'AGRICULTURE', eraOrder: 3, prereqs: ['tech_ise_04_arcane_soil_enrichment', 'tech_ise_05_runic_blueprint_std'], facility: 'PRODUCTION_FACILITY', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_08_alchemical_standardization', nameTh: 'มาตรฐานการกลั่นแปรธาตุและควบคุมความบริสุทธิ์โอสถ', descTh: 'เพิ่มความเสถียรของผลิตภัณฑ์แปรธาตุและลดอัตราการทดลองล้มเหลว', domain: 'ALCHEMY', eraOrder: 2, prereqs: ['tech_ise_01_mana_taxonomy'], facility: 'PRODUCTION_FACILITY', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_09_purification_aqueducts', nameTh: 'ท่อส่งน้ำวงจรชำระพิษและจุลชีพ', descTh: 'ประยุกต์อักขระชำระล้างเข้ากับระบบประปาเมืองใหญ่', domain: 'MEDICINE', eraOrder: 3, prereqs: ['tech_ise_05_runic_blueprint_std', 'tech_ise_06_clinical_healing_wards'], facility: 'WATER_SYSTEM', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_10_crystal_stabilization', nameTh: 'เทคนิคคงสภาพผลึกมานาเพื่อการกักเก็บพลังงาน', descTh: 'ลดการเสื่อมสลายของผลึกมานาในคลังสำรองและอุปกรณ์พกพา', domain: 'ENERGY', eraOrder: 3, prereqs: ['tech_ise_05_runic_blueprint_std'], facility: 'WAREHOUSE', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_11_luminous_ward_lamps', nameTh: 'โคมไฟเวทประหยัดมานาและสัญญาณเตือนภัยชุมชน', descTh: 'ให้แสงสว่างปลอดภัยในถนน โรงช่าง และสถานศึกษา', domain: 'MANA_INFRA', eraOrder: 3, prereqs: ['tech_ise_05_runic_blueprint_std'], facility: 'MAGICAL_INFRASTRUCTURE', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_12_crystal_telegraphy', nameTh: 'ระบบสื่อสารผลึกสั่นพ้องข้ามเมือง', descTh: 'ส่งข้อความและข้อมูลวิชาการระหว่างหอสื่อสารของภูมิภาคต่างๆ', domain: 'COMMUNICATION', eraOrder: 3, prereqs: ['tech_ise_02_grimoire_cataloging', 'tech_ise_10_crystal_stabilization'], facility: 'COMMUNICATION_SYSTEM', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_13_alchemical_fertilizer', nameTh: 'สารบำรุงดินแปรธาตุชีวภาพสมดุล', descTh: 'ฟื้นฟูแร่ธาตุในแปลงเกษตรที่เสื่อมโทรมโดยไม่ทำลายระบบนิเวศ', domain: 'ALCHEMY', eraOrder: 3, prereqs: ['tech_ise_04_arcane_soil_enrichment', 'tech_ise_08_alchemical_standardization'], facility: 'PRODUCTION_FACILITY', matKey: 'res_grain' },
  { id: 'tech_ise_14_mana_conductive_alloys', nameTh: 'โลหะผสมสื่อนำมานาความทนทานสูง', descTh: 'วัสดุโครงสร้างสำหรับเครื่องจักรเวทและอุปกรณ์อุตสาหกรรมหนัก', domain: 'MATERIALS', eraOrder: 3, prereqs: ['tech_ise_05_runic_blueprint_std', 'tech_ise_08_alchemical_standardization'], facility: 'PRODUCTION_FACILITY', matKey: 'res_iron', careerTag: 'arcane_materials_researcher' },
  { id: 'tech_ise_15_mana_conduit_network', nameTh: 'โครงข่ายท่อส่งและกระจายพลังงานมานาสาธารณะ', descTh: 'เชื่อมแหล่งพลังงานเวทเข้ากับโรงงาน สถานพยาบาล และสถาบัน', domain: 'MANA_INFRA', eraOrder: 4, prereqs: ['tech_ise_10_crystal_stabilization', 'tech_ise_14_mana_conductive_alloys'], facility: 'MAGICAL_INFRASTRUCTURE', matKey: 'res_mana_crystal', careerTag: 'mana_infra_maintainer' },
  { id: 'tech_ise_16_runic_weaving_looms', nameTh: 'เครื่องทอผ้าและขึ้นรูปวัสดุเสริมพลังรูน', descTh: 'เพิ่มความประณีตและกำลังผลิตของสินค้าหัตถอุตสาหกรรม', domain: 'MANUFACTURING', eraOrder: 3, prereqs: ['tech_ise_05_runic_blueprint_std'], facility: 'PRODUCTION_FACILITY', matKey: 'res_goods' },
  { id: 'tech_ise_17_protective_masonry', nameTh: 'สถาปัตยกรรมหินผสานอักขระรับแรงสั่นสะเทือน', descTh: 'เสริมความแข็งแรงให้อาคารสาธารณะ สะพาน และเขื่อนกั้นน้ำ', domain: 'ENGINEERING', eraOrder: 3, prereqs: ['tech_ise_03_circuit_safety_protocol', 'tech_ise_14_mana_conductive_alloys'], facility: 'ROAD_BRIDGE', matKey: 'res_iron' },
  { id: 'tech_ise_18_buoyant_freight_runes', nameTh: 'วงจรลดน้ำหนักสัมภาระสำหรับเรือและรถขนส่ง', descTh: 'ลดต้นทุนขนส่งสินค้าหนักและอุปกรณ์ก่อสร้างข้ามเมือง', domain: 'TRANSPORT', eraOrder: 3, prereqs: ['tech_ise_10_crystal_stabilization', 'tech_ise_14_mana_conductive_alloys'], facility: 'PORT_HUB', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_19_non_blessed_spell_focus', nameTh: 'อุปกรณ์โฟกัสมานามาตรฐานสำหรับผู้ไร้พรศักดิ์สิทธิ์', descTh: 'ช่วยให้ผู้เรียนที่ไม่ได้รับพรใช้เครื่องมือเวทพื้นฐานได้อย่างปลอดภัย', domain: 'EDUCATION', eraOrder: 3, prereqs: ['tech_ise_03_circuit_safety_protocol', 'tech_ise_05_runic_blueprint_std'], facility: 'EDUCATIONAL_FACILITY', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_20_potion_batch_quality', nameTh: 'สายการผลิตโอสถเยียวยาควบคุมคุณภาพ', descTh: 'เพิ่มปริมาณยาและเวชภัณฑ์สำหรับสถานพยาบาลและทีมสำรวจ', domain: 'ALCHEMY', eraOrder: 4, prereqs: ['tech_ise_08_alchemical_standardization', 'tech_ise_06_clinical_healing_wards'], facility: 'PRODUCTION_FACILITY', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_21_arcane_cold_vaults', nameTh: 'ห้องเย็นอักขระน้ำแข็งเพื่อการเก็บรักษาเสบียงและยา', descTh: 'รักษาคุณภาพวัคซีน โอสถ และธัญพืชได้ตลอดปี', domain: 'AGRICULTURE', eraOrder: 3, prereqs: ['tech_ise_10_crystal_stabilization'], facility: 'WAREHOUSE', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_22_spirit_ecology_mediation', nameTh: 'หลักวิชาประสานสมดุลภูตธรรมชาติและเกษตรกรรม', descTh: 'ลดผลกระทบสิ่งแวดล้อมและเพิ่มเสถียรภาพระบบนิเวศท้องถิ่น', domain: 'ECOLOGY', eraOrder: 3, prereqs: ['tech_ise_04_arcane_soil_enrichment'], facility: 'WATER_SYSTEM', matKey: 'res_timber' },
  { id: 'tech_ise_23_runic_printing_plates', nameTh: 'แม่พิมพ์อักขระจำลองตำราเวทความละเอียดสูง', descTh: 'ทำสำเนาผังวงจรเวทได้แม่นยำโดยไม่เพี้ยนจนเกิดอันตราย', domain: 'COMMUNICATION', eraOrder: 3, prereqs: ['tech_ise_02_grimoire_cataloging', 'tech_ise_05_runic_blueprint_std'], facility: 'COMMUNICATION_SYSTEM', matKey: 'res_iron' },
  { id: 'tech_ise_24_arcane_rail_traction', nameTh: 'ระบบขับเคลื่อนรถรางพลังมานาควบคุมเสถียรภาพ', descTh: 'ขนส่งผู้คนและสินค้าระหว่างเมืองอย่างสม่ำเสมอด้วยต้นทุนต่ำลง', domain: 'TRANSPORT', eraOrder: 4, prereqs: ['tech_ise_15_mana_conduit_network', 'tech_ise_18_buoyant_freight_runes'], facility: 'PUBLIC_TRANSIT', matKey: 'res_mana_crystal', careerTag: 'arcane_transit_specialist' },
  { id: 'tech_ise_25_industrial_rune_press', nameTh: 'แท่นจารึกรูนกึ่งอัตโนมัติสำหรับโรงงานเวท', descTh: 'เพิ่มกำลังการผลิตอุปกรณ์เวทตามวัตถุดิบและแรงงานที่มีจริง', domain: 'MANUFACTURING', eraOrder: 4, prereqs: ['tech_ise_14_mana_conductive_alloys', 'tech_ise_15_mana_conduit_network'], facility: 'PRODUCTION_FACILITY', matKey: 'res_iron' },
  { id: 'tech_ise_26_mana_filter_scrubbers', nameTh: 'ระบบบำบัดมลภาวะมานาในนิคมอุตสาหกรรม', descTh: 'ป้องกันการสะสมของมานาปั่นป่วนรอบโรงงานและเมืองใหญ่', domain: 'ECOLOGY', eraOrder: 4, prereqs: ['tech_ise_15_mana_conduit_network', 'tech_ise_09_purification_aqueducts'], facility: 'MAGICAL_INFRASTRUCTURE', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_27_arcane_surgical_instruments', nameTh: 'เครื่องมือศัลยกรรมเวทความแม่นยำจุลภาค', descTh: 'ยกระดับการผ่าตัดและฟื้นฟูอวัยวะในโรงพยาบาลภูมิภาค', domain: 'MEDICINE', eraOrder: 4, prereqs: ['tech_ise_06_clinical_healing_wards', 'tech_ise_14_mana_conductive_alloys'], facility: 'HEALTHCARE_FACILITY', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_28_warded_bridge_spans', nameTh: 'สะพานเสริมโครงสร้างอักขระรับน้ำหนักสูง', descTh: 'รองรับขบวนขนส่งสินค้าหนักและเส้นทางคมนาคมยุคอุตสาหกรรมเวท', domain: 'ENGINEERING', eraOrder: 4, prereqs: ['tech_ise_17_protective_masonry'], facility: 'ROAD_BRIDGE', matKey: 'res_iron' },
  { id: 'tech_ise_29_arcane_curriculum_accreditation', nameTh: 'ระบบรับรองวิทยฐานะวิศวกรและช่างเวทมนตร์', descTh: 'กำหนดมาตรฐานความรู้และความปลอดภัยสำหรับสายอาชีพเวทยุคใหม่', domain: 'EDUCATION', eraOrder: 4, prereqs: ['tech_ise_19_non_blessed_spell_focus', 'tech_ise_23_runic_printing_plates'], facility: 'EDUCATIONAL_FACILITY', matKey: 'res_timber', careerTag: 'arcane_curriculum_designer' },
  { id: 'tech_ise_30_leyline_conservation', nameTh: 'วิศวกรรมอนุรักษ์และฟื้นฟูสายแร่มานา', descTh: 'ควบคุมอัตราการใช้มานาไม่ให้เกินขีดความสามารถฟื้นตัวของธรรมชาติ', domain: 'ECOLOGY', eraOrder: 4, prereqs: ['tech_ise_15_mana_conduit_network', 'tech_ise_22_spirit_ecology_mediation'], facility: 'ENERGY_SYSTEM', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_31_crystal_recycling_alchemy', nameTh: 'การฟื้นฟูและหลอมซ้ำผลึกมานาเสื่อมสภาพ', descTh: 'นำผลึกที่ใช้แล้วกลับมาปรับโครงสร้างเพื่อลดการขาดแคลนแร่', domain: 'ALCHEMY', eraOrder: 4, prereqs: ['tech_ise_10_crystal_stabilization', 'tech_ise_08_alchemical_standardization'], facility: 'PRODUCTION_FACILITY', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_32_multi_channel_crystal_net', nameTh: 'โครงข่ายสื่อสารผลึกหลายช่องสัญญาณ', descTh: 'เชื่อมโยงสถาบันวิจัย ตลาด และศูนย์เตือนภัยทั่วอาณาจักร', domain: 'COMMUNICATION', eraOrder: 4, prereqs: ['tech_ise_12_crystal_telegraphy'], facility: 'COMMUNICATION_SYSTEM', matKey: 'res_mana_crystal', supersedes: 'tech_ise_12_crystal_telegraphy' },
  { id: 'tech_ise_33_harmonic_elemental_kilns', nameTh: 'เตาหลอมควบคุมความร้อนหลายธาตุ', descTh: 'ประหยัดพลังงานและผลิตโลหะผสมเวทคุณภาพสูงสม่ำเสมอ', domain: 'MANUFACTURING', eraOrder: 4, prereqs: ['tech_ise_14_mana_conductive_alloys', 'tech_ise_25_industrial_rune_press'], facility: 'PRODUCTION_FACILITY', matKey: 'res_iron' },
  { id: 'tech_ise_34_arcane_epidemic_containment', nameTh: 'ระบบคัดกรองและกักกันโรคระบาดด้วยอักขระตรวจวัด', descTh: 'ตรวจจับการระบาดแต่เนิ่นๆ และปกป้องเมืองขนาดใหญ่', domain: 'MEDICINE', eraOrder: 4, prereqs: ['tech_ise_09_purification_aqueducts', 'tech_ise_20_potion_batch_quality'], facility: 'HEALTHCARE_FACILITY', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_35_unified_arcane_grid', nameTh: 'โครงข่ายบูรณาการพลังงานเวทและอุตสาหกรรมระดับภูมิภาค', descTh: 'บริหารการจ่ายมานาระหว่างภาคการผลิต การขนส่ง และสาธารณูปโภคอย่างสมดุล', domain: 'MANA_INFRA', eraOrder: 5, prereqs: ['tech_ise_15_mana_conduit_network', 'tech_ise_26_mana_filter_scrubbers', 'tech_ise_30_leyline_conservation'], facility: 'MAGICAL_INFRASTRUCTURE', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_36_automated_greenhouse_complex', nameTh: 'ระบบเกษตรกรรมเรือนกระจกควบคุมธาตุครบวงจร', descTh: 'ผลิตอาหารและสมุนไพรคุณภาพสูงได้ต่อเนื่องทุกฤดูกาล', domain: 'AGRICULTURE', eraOrder: 5, prereqs: ['tech_ise_07_enchanted_farm_tools', 'tech_ise_21_arcane_cold_vaults'], facility: 'MAGICAL_INFRASTRUCTURE', matKey: 'res_mana_crystal', supersedes: 'tech_ise_07_enchanted_farm_tools' },
  { id: 'tech_ise_37_precision_enchantment_assembly', nameTh: 'สายการประกอบอุปกรณ์เวทความแม่นยำสูงรุ่นที่สอง', descTh: 'เพิ่มอายุการใช้งานและลดต้นทุนบำรุงรักษาอุปกรณ์เวทในตลาด', domain: 'ENCHANTMENT', eraOrder: 5, prereqs: ['tech_ise_25_industrial_rune_press', 'tech_ise_33_harmonic_elemental_kilns'], facility: 'PRODUCTION_FACILITY', matKey: 'res_mana_crystal', supersedes: 'tech_ise_05_runic_blueprint_std' },
  { id: 'tech_ise_38_weather_moderation_wards', nameTh: 'หอปรับสมดุลสภาพอากาศและลดความรุนแรงพายุ', descTh: 'ปกป้องแปลงเกษตรและโครงสร้างพื้นฐานจากภัยธรรมชาติรุนแรง', domain: 'PUBLIC_SAFETY', eraOrder: 5, prereqs: ['tech_ise_30_leyline_conservation', 'tech_ise_17_protective_masonry'], facility: 'MAGICAL_INFRASTRUCTURE', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_39_arcane_regenerative_therapy', nameTh: 'เวชศาสตร์ฟื้นฟูเนื้อเยื่อด้วยวงจรสมดุลชีวิต', descTh: 'รักษาอาการบาดเจ็บรุนแรงและโรคเรื้อรังอย่างปลอดภัย', domain: 'MEDICINE', eraOrder: 5, prereqs: ['tech_ise_27_arcane_surgical_instruments', 'tech_ise_34_arcane_epidemic_containment'], facility: 'HEALTHCARE_FACILITY', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_40_synthetic_rune_ceramics', nameTh: 'เซรามิกเวทสังเคราะห์ทนความร้อนและแรงดันสูง', descTh: 'ลดการพึ่งพาแร่หายากในงานวิศวกรรมและโครงข่ายมานา', domain: 'MATERIALS', eraOrder: 5, prereqs: ['tech_ise_31_crystal_recycling_alchemy', 'tech_ise_33_harmonic_elemental_kilns'], facility: 'PRODUCTION_FACILITY', matKey: 'res_iron' },
  { id: 'tech_ise_41_interacademy_research_council', nameTh: 'สภาวิจัยเวทมนตร์ร่วมระหว่างราชอาณาจักร', descTh: 'เชื่อมโยงห้องปฏิบัติการหลายภูมิภาคเพื่อตรวจสอบและพัฒนาศาสตร์ใหม่', domain: 'KNOWLEDGE', eraOrder: 5, prereqs: ['tech_ise_29_arcane_curriculum_accreditation', 'tech_ise_32_multi_channel_crystal_net'], facility: 'RESEARCH_FACILITY', matKey: 'res_timber' },
  { id: 'tech_ise_42_civic_mana_metering', nameTh: 'ระบบมาตรวัดและจัดสรรพลังงานเวทอย่างเป็นธรรม', descTh: 'ควบคุมต้นทุนและป้องกันการใช้พลังงานเวทเกินกำลังผลิต', domain: 'GOVERNANCE', eraOrder: 5, prereqs: ['tech_ise_35_unified_arcane_grid'], facility: 'MAGICAL_INFRASTRUCTURE', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_43_skyline_freight_barges', nameTh: 'เรือขนส่งพยุงอากาศระยะกลางสำหรับภูมิประเทศทุรกันดาร', descTh: 'เชื่อมต่อภูมิภาคภูเขาสูงเข้ากับศูนย์กลางการค้าและสาธารณสุข', domain: 'TRANSPORT', eraOrder: 5, prereqs: ['tech_ise_18_buoyant_freight_runes', 'tech_ise_24_arcane_rail_traction'], facility: 'PORT_HUB', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_44_ancient_script_decoder', nameTh: 'ระเบียบวิธีถอดรหัสและตรวจสอบความปลอดภัยจารึกโบราณ', descTh: 'ฟื้นฟูองค์ความรู้โบราณที่ปลอดภัยมาประยุกต์กับยุคปัจจุบัน', domain: 'KNOWLEDGE', eraOrder: 4, prereqs: ['tech_ise_02_grimoire_cataloging', 'tech_ise_03_circuit_safety_protocol'], facility: 'RESEARCH_FACILITY', matKey: 'res_timber' },
  { id: 'tech_ise_45_cross_border_mana_transit', nameTh: 'โครงข่ายคมนาคมและสื่อสารเวทข้ามอาณาจักร', descTh: 'เชื่อมต่อเส้นทางขนส่งและสื่อสารระหว่างหลายภูมิภาคเป็นระบบเดียว', domain: 'TRANSPORT', eraOrder: 5, prereqs: ['tech_ise_24_arcane_rail_traction', 'tech_ise_32_multi_channel_crystal_net'], facility: 'TRANSPORTATION_ROUTE', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_46_modular_warded_housing', nameTh: 'สถาปัตยกรรมที่อยู่อาศัยประหยัดมานาและทนภัยพิบัติ', descTh: 'รองรับการขยายตัวของเมืองโดยรักษาคุณภาพชีวิตและสิ่งแวดล้อม', domain: 'ENGINEERING', eraOrder: 5, prereqs: ['tech_ise_28_warded_bridge_spans', 'tech_ise_40_synthetic_rune_ceramics'], facility: 'ROAD_BRIDGE', matKey: 'res_iron' },
  { id: 'tech_ise_47_alchemical_water_reclamation', nameTh: 'ระบบบำบัดและหมุนเวียนน้ำอุตสาหกรรมแปรธาตุ', descTh: 'ลดการใช้น้ำจืดและป้องกันการปนเปื้อนสารเคมีเวทในแม่น้ำ', domain: 'ECOLOGY', eraOrder: 5, prereqs: ['tech_ise_26_mana_filter_scrubbers', 'tech_ise_31_crystal_recycling_alchemy'], facility: 'WATER_SYSTEM', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_48_cooperative_arcane_guilds', nameTh: 'ระบบมาตรฐานสหกรณ์ช่างเวทและสัญญาอนุญาตแบบแปลน', descTh: 'คุ้มครองผู้คิดค้นพร้อมเปิดช่องทางให้ชุมชนเข้าถึงเทคโนโลยีอย่างโปร่งใส', domain: 'GOVERNANCE', eraOrder: 4, prereqs: ['tech_ise_23_runic_printing_plates', 'tech_ise_29_arcane_curriculum_accreditation'], facility: 'EDUCATIONAL_FACILITY', matKey: 'res_timber' },
  { id: 'tech_ise_49_resonance_disaster_shield', nameTh: 'แนวป้องกันคลื่นกระแทกและแผ่นดินไหวสำหรับเขตเมือง', descTh: 'ลดความเสียหายของโครงสร้างพื้นฐานในภาวะวิกฤตธรรมชาติ', domain: 'PUBLIC_SAFETY', eraOrder: 5, prereqs: ['tech_ise_38_weather_moderation_wards', 'tech_ise_28_warded_bridge_spans'], facility: 'MAGICAL_INFRASTRUCTURE', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_50_universal_arcane_literacy', nameTh: 'หลักสูตรความรอบรู้ศาสตร์เวทและวิทยาศาสตร์พื้นฐานทั่วถึง', descTh: 'ยกระดับทุนมนุษย์ให้ทั้งผู้มีพรและผู้ไร้พรร่วมพัฒนาอารยธรรมได้', domain: 'EDUCATION', eraOrder: 5, prereqs: ['tech_ise_29_arcane_curriculum_accreditation', 'tech_ise_41_interacademy_research_council'], facility: 'EDUCATIONAL_FACILITY', matKey: 'res_timber' },
  { id: 'tech_ise_51_high_efficiency_mana_storage', nameTh: 'คลังพลังงานผลึกความสูญเสียต่ำรุ่นก้าวหน้า', descTh: 'เก็บพลังงานสำรองระยะยาวโดยไม่ละเมิดกฎสมดุลพลังงาน', domain: 'ENERGY', eraOrder: 5, prereqs: ['tech_ise_35_unified_arcane_grid', 'tech_ise_40_synthetic_rune_ceramics'], facility: 'WAREHOUSE', matKey: 'res_mana_crystal', supersedes: 'tech_ise_10_crystal_stabilization' },
  { id: 'tech_ise_52_arcane_precision_botany', nameTh: 'พฤกษศาสตร์เวทอนุรักษ์ความหลากหลายทางชีวภาพ', descTh: 'ฟื้นฟูผืนป่าและพันธุ์พืชหายากควบคู่กับความมั่นคงทางอาหาร', domain: 'ECOLOGY', eraOrder: 5, prereqs: ['tech_ise_36_automated_greenhouse_complex', 'tech_ise_30_leyline_conservation'], facility: 'WATER_SYSTEM', matKey: 'res_grain' },
  { id: 'tech_ise_53_self_diagnostic_runes', nameTh: 'วงจรรูนตรวจจับความเสื่อมสภาพอัตโนมัติ', descTh: 'แจ้งเตือนการซ่อมบำรุงโครงสร้างพื้นฐานก่อนเกิดความเสียหายหนัก', domain: 'ENGINEERING', eraOrder: 5, prereqs: ['tech_ise_37_precision_enchantment_assembly', 'tech_ise_42_civic_mana_metering'], facility: 'MAGICAL_INFRASTRUCTURE', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_54_regional_archive_preservation', nameTh: 'คลังจดหมายเหตุผลึกบันทึกองค์ความรู้ข้ามศตวรรษ', descTh: 'เก็บรักษาตำราและประวัติศาสตร์ให้ปลอดภัยจากการสูญหายระยะยาว', domain: 'KNOWLEDGE', eraOrder: 5, prereqs: ['tech_ise_41_interacademy_research_council', 'tech_ise_44_ancient_script_decoder'], facility: 'RESEARCH_FACILITY', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_55_sustainable_leyline_synthesis', nameTh: 'ระบบสังเคราะห์และสมดุลสายแร่มานายั่งยืน', descTh: 'รากฐานของยุคอารยธรรมเวทแห่งอนาคตที่สมดุลกับระบบนิเวศ', domain: 'ENERGY', eraOrder: 6, prereqs: ['tech_ise_35_unified_arcane_grid', 'tech_ise_51_high_efficiency_mana_storage', 'tech_ise_47_alchemical_water_reclamation'], facility: 'ENERGY_SYSTEM', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_56_continental_arcane_network', nameTh: 'โครงข่ายการสื่อสารและขนส่งเวทระดับทวีป', descTh: 'บูรณาการระบบโลจิสติกส์และคลังความรู้ของทุกภูมิภาคอย่างยั่งยืน', domain: 'COMMUNICATION', eraOrder: 6, prereqs: ['tech_ise_45_cross_border_mana_transit', 'tech_ise_54_regional_archive_preservation'], facility: 'COMMUNICATION_SYSTEM', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_57_holistic_arcane_medicine', nameTh: 'ระบบเวชศาสตร์บูรณาการเวท-วิทยาศาสตร์ครบวงจร', descTh: 'ยกระดับอายุขัยและคุณภาพชีวิตประชากรภายใต้มาตรฐานจรรยาบรรณ', domain: 'MEDICINE', eraOrder: 6, prereqs: ['tech_ise_39_arcane_regenerative_therapy', 'tech_ise_50_universal_arcane_literacy'], facility: 'HEALTHCARE_FACILITY', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_58_zero_waste_arcane_industry', nameTh: 'อุตสาหกรรมเวทมนตร์ระบบปิดไร้ของเสีย', descTh: 'หมุนเวียนวัสดุและผลึกมานาในสายการผลิตอย่างมีประสิทธิภาพสูงสุด', domain: 'MANUFACTURING', eraOrder: 6, prereqs: ['tech_ise_37_precision_enchantment_assembly', 'tech_ise_47_alchemical_water_reclamation'], facility: 'PRODUCTION_FACILITY', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_59_ecological_climate_harmony', nameTh: 'วิศวกรรมนิเวศเวทเพื่อเสถียรภาพภูมิอากาศระยะยาว', descTh: 'ป้องกันภัยแล้งและอุทกภัยระดับภูมิภาคอย่างยั่งยืน', domain: 'ECOLOGY', eraOrder: 6, prereqs: ['tech_ise_49_resonance_disaster_shield', 'tech_ise_52_arcane_precision_botany'], facility: 'MAGICAL_INFRASTRUCTURE', matKey: 'res_mana_crystal' },
  { id: 'tech_ise_60_arcane_civilization_accord', nameTh: 'กรอบธรรมาภิบาลศาสตร์เวทและความร่วมมือข้ามยุค', descTh: 'วางรากฐานสถาบันและมาตรฐานความร่วมมือของอารยธรรมเวทขั้นสูง', domain: 'GOVERNANCE', eraOrder: 6, prereqs: ['tech_ise_55_sustainable_leyline_synthesis', 'tech_ise_56_continental_arcane_network'], facility: 'RESEARCH_FACILITY', matKey: 'res_mana_crystal' },
];

const HUNTER_TECH_SEEDS_60: TechSeed[] = [
  { id: 'tech_hun_01_gate_wave_telemetry', nameTh: 'ระบบตรวจวัดคลื่นรอยแยกมิติและพยากรณ์เกต', descTh: 'ตรวจจับสัญญาณความผิดปกติของเกตและประเมินระดับภัยคุกคามเบื้องต้น', domain: 'GATE_DETECTION', eraOrder: 2, facility: 'GATE_MONITORING_FACILITY', matKey: 'res_microchip', careerTag: 'gate_detection_specialist' },
  { id: 'tech_hun_02_ether_diagnostics', nameTh: 'เครื่องตรวจวัดคลื่นอีเธอร์และการรับรองฮันเตอร์', descTh: 'จำแนกการตื่นรู้และประเมินศักยภาพภาคสนามอย่างเที่ยงธรรม', domain: 'DIMENSIONAL_SCIENCE', eraOrder: 2, prereqs: ['tech_hun_01_gate_wave_telemetry'], facility: 'EDUCATIONAL_FACILITY', matKey: 'res_microchip' },
  { id: 'tech_hun_03_dimensional_sampling', nameTh: 'ระเบียบวิธีเก็บตัวอย่างและวิเคราะห์วัสดุต่างมิติ', descTh: 'ช่วยให้ทั้งนักวิจัยพลเรือนและฮันเตอร์ศึกษาวัสดุจากเกตอย่างปลอดภัย', domain: 'MATERIALS', eraOrder: 2, prereqs: ['tech_hun_01_gate_wave_telemetry'], facility: 'RESEARCH_FACILITY', matKey: 'res_gate_core', careerTag: 'dimensional_materials_dev' },
  { id: 'tech_hun_04_gate_environment_mapping', nameTh: 'ระบบทำแผนที่สภาพแวดล้อมและความดันภายในเกต', descTh: 'ลดความเสี่ยงทีมสำรวจด้วยการประเมินภูมิประเทศและสภาพอากาศในเกต', domain: 'GATE_DETECTION', eraOrder: 3, prereqs: ['tech_hun_01_gate_wave_telemetry'], facility: 'GATE_MONITORING_FACILITY', matKey: 'res_microchip' },
  { id: 'tech_hun_05_civilian_evac_protocol', nameTh: 'ระบบแจ้งเตือนภัยและแผนอพยพพลเรือนเขตเกต', descTh: 'วางเส้นทางปลอดภัยและหลุมหลบภัยรองรับเหตุเกตเบรก', domain: 'PUBLIC_SAFETY', eraOrder: 2, prereqs: ['tech_hun_01_gate_wave_telemetry'], facility: 'GATE_MONITORING_FACILITY', matKey: 'res_iron' },
  { id: 'tech_hun_06_rapid_raid_logistics', nameTh: 'ระบบส่งกำลังบำรุงและคลังเวชภัณฑ์หน้าเกต', descTh: 'จัดสรรอุปกรณ์และเวชภัณฑ์ให้ทีมปฏิบัติการได้ตรงเวลา', domain: 'TRANSPORT', eraOrder: 3, prereqs: ['tech_hun_05_civilian_evac_protocol'], facility: 'WAREHOUSE', matKey: 'res_iron' },
  { id: 'tech_hun_07_basic_crystal_extraction', nameTh: 'เทคนิคสกัดและขนย้ายคริสตัลอีเธอร์อย่างปลอดภัย', descTh: 'ลดการสูญเสียและการระเบิดของแกนพลังงานระหว่างขนส่ง', domain: 'MATERIALS', eraOrder: 3, prereqs: ['tech_hun_03_dimensional_sampling'], facility: 'PRODUCTION_FACILITY', matKey: 'res_gate_core' },
  { id: 'tech_hun_08_ether_toxicology_care', nameTh: 'เวชศาสตร์บำบัดพิษอีเธอร์และการบาดเจ็บจากเกต', descTh: 'พัฒนาแนวทางรักษาและยาต้านผลกระทบจากสภาพแวดล้อมต่างมิติ', domain: 'MEDICINE', eraOrder: 3, prereqs: ['tech_hun_02_ether_diagnostics'], facility: 'HEALTHCARE_FACILITY', matKey: 'res_microchip' },
  { id: 'tech_hun_09_portable_gate_beacons', nameTh: 'บีคอนระบุพิกัดและขอความช่วยเหลือในดันเจี้ยน', descTh: 'ช่วยให้ทีมกู้ภัยค้นหาผู้ประสบภัยและทีมเรดที่ติดค้างได้แม่นยำ', domain: 'COMMUNICATION', eraOrder: 3, prereqs: ['tech_hun_04_gate_environment_mapping'], facility: 'COMMUNICATION_SYSTEM', matKey: 'res_microchip' },
  { id: 'tech_hun_10_anti_interference_comms', nameTh: 'ระบบสื่อสารทนสัญญาณรบกวนพลังงานต่างมิติ', descTh: 'รักษาการเชื่อมต่อข้อมูลระหว่างศูนย์บัญชาการกับภาคสนาม', domain: 'COMMUNICATION', eraOrder: 3, prereqs: ['tech_hun_09_portable_gate_beacons'], facility: 'COMMUNICATION_SYSTEM', matKey: 'res_microchip' },
  { id: 'tech_hun_11_reinforced_tactical_alloy', nameTh: 'โลหะผสมเสริมผงคริสตัลทนแรงกระแทกสูง', descTh: 'วัสดุพื้นฐานสำหรับชุดป้องกันและโครงสร้างกันชนเกต', domain: 'MATERIALS', eraOrder: 3, prereqs: ['tech_hun_07_basic_crystal_extraction'], facility: 'PRODUCTION_FACILITY', matKey: 'res_iron' },
  { id: 'tech_hun_12_crystal_refining_line', nameTh: 'สายการแปรรูปและคัดเกรดคริสตัลพลังงานมาตรฐาน', descTh: 'รากฐานของอุตสาหกรรมพลังงานและอุปกรณ์ยุคเกตภายใต้ทรัพยากรจริง', domain: 'MANUFACTURING', eraOrder: 4, prereqs: ['tech_hun_07_basic_crystal_extraction', 'tech_hun_11_reinforced_tactical_alloy'], facility: 'PRODUCTION_FACILITY', matKey: 'res_gate_core', careerTag: 'dimensional_energy_engineer' },
  { id: 'tech_hun_13_hunter_weapon_calibration', nameTh: 'การปรับเทียบอาวุธและเครื่องมือรองรับคลื่นอีเธอร์', descTh: 'เพิ่มความทนทานและความแม่นยำของอุปกรณ์สำหรับฮันเตอร์', domain: 'HUNTER_GEAR', eraOrder: 4, prereqs: ['tech_hun_11_reinforced_tactical_alloy', 'tech_hun_02_ether_diagnostics'], facility: 'PRODUCTION_FACILITY', matKey: 'res_iron' },
  { id: 'tech_hun_14_composite_hunter_armor', nameTh: 'ชุดเกราะคอมโพสิตทนสภาพแวดล้อมและแรงปะทะเกต', descTh: 'ลดการบาดเจ็บของแนวหน้าและทีมกู้ภัยตามกำลังการผลิตจริง', domain: 'HUNTER_GEAR', eraOrder: 4, prereqs: ['tech_hun_11_reinforced_tactical_alloy', 'tech_hun_04_gate_environment_mapping'], facility: 'PRODUCTION_FACILITY', matKey: 'res_iron', careerTag: 'hunter_support_tech' },
  { id: 'tech_hun_15_hazard_respirator_suits', nameTh: 'ชุดป้องกันแก๊สพิษและสปอร์ต่างมิติสำหรับพลเรือน', descTh: 'ช่วยให้แพทย์และวิศวกรไม่ตื่นพลังปฏิบัติงานใกล้เขตเกตได้ปลอดภัย', domain: 'PUBLIC_SAFETY', eraOrder: 3, prereqs: ['tech_hun_08_ether_toxicology_care'], facility: 'PRODUCTION_FACILITY', matKey: 'res_microchip' },
  { id: 'tech_hun_16_civilian_sensor_suite', nameTh: 'ชุดเซนเซอร์วิเคราะห์เกตสำหรับผู้เชี่ยวชาญไม่ตื่นพลัง', descTh: 'เปิดบทบาทสำคัญให้นักวิเคราะห์พลเรือนช่วยประเมินภารกิจและลดความสูญเสีย', domain: 'GATE_DETECTION', eraOrder: 3, prereqs: ['tech_hun_01_gate_wave_telemetry', 'tech_hun_04_gate_environment_mapping'], facility: 'RESEARCH_FACILITY', matKey: 'res_microchip' },
  { id: 'tech_hun_17_tactical_hud_optics', nameTh: 'แว่นและหมวกแสดงผลยุทธวิธีวิเคราะห์จุดอ่อน', descTh: 'ผสานข้อมูลเซนเซอร์เข้ากับการประสานงานทีมภาคสนาม', domain: 'HUNTER_GEAR', eraOrder: 4, prereqs: ['tech_hun_10_anti_interference_comms', 'tech_hun_16_civilian_sensor_suite'], facility: 'PRODUCTION_FACILITY', matKey: 'res_microchip' },
  { id: 'tech_hun_18_recon_drones_gate', nameTh: 'โดรนลาดตระเวนไร้คนขับทนคลื่นมิติ', descTh: 'สำรวจเส้นทางและตรวจจับกับดักก่อนส่งบุคลากรเข้าสู่เกต', domain: 'GATE_DETECTION', eraOrder: 4, prereqs: ['tech_hun_10_anti_interference_comms', 'tech_hun_16_civilian_sensor_suite'], facility: 'RESEARCH_FACILITY', matKey: 'res_microchip' },
  { id: 'tech_hun_19_emergency_transit_corridor', nameTh: 'ระบบคมนาคมด่วนและลำเลียงผู้บาดเจ็บยุคเกต', descTh: 'ลดเวลาตอบสนองเหตุฉุกเฉินระหว่างศูนย์บัญชาการและเขตเมือง', domain: 'TRANSPORT', eraOrder: 4, prereqs: ['tech_hun_06_rapid_raid_logistics'], facility: 'PUBLIC_TRANSIT', matKey: 'res_iron' },
  { id: 'tech_hun_20_dimensional_filtration', nameTh: 'ระบบกรองอนุภาคต่างมิติในน้ำและอากาศเมือง', descTh: 'รักษาคุณภาพสิ่งแวดล้อมรอบเขตที่มีการเปิดเกตบ่อยครั้ง', domain: 'ECOLOGY', eraOrder: 4, prereqs: ['tech_hun_15_hazard_respirator_suits'], facility: 'WATER_SYSTEM', matKey: 'res_microchip' },
  { id: 'tech_hun_21_gate_insurance_governance', nameTh: 'มาตรฐานกำกับดูแลกิลด์และการประกันภัยความเสี่ยงเกต', descTh: 'สร้างความมั่นคงทางเศรษฐกิจและคุ้มครองแรงงานอุตสาหกรรมเกต', domain: 'GOVERNANCE', eraOrder: 3, prereqs: ['tech_hun_02_ether_diagnostics', 'tech_hun_05_civilian_evac_protocol'], facility: 'EDUCATIONAL_FACILITY', matKey: 'res_goods' },
  { id: 'tech_hun_22_ether_power_conversion', nameTh: 'ระบบแปลงพลังงานแกนอีเธอร์เป็นไฟฟ้าสะอาด', descTh: 'จ่ายพลังงานให้โครงสร้างพื้นฐานและโรงงานภายใต้ข้อจำกัดแกนพลังงานจริง', domain: 'ENERGY', eraOrder: 4, prereqs: ['tech_hun_12_crystal_refining_line'], facility: 'ENERGY_SYSTEM', matKey: 'res_gate_core', careerTag: 'new_energy_researcher' },
  { id: 'tech_hun_23_mobile_field_clinic', nameTh: 'รถพยาบาลสนามและห้องฉุกเฉินเคลื่อนที่หน้าเกต', descTh: 'ลดอัตราเสียชีวิตของทีมกู้ภัยและฮันเตอร์บาดเจ็บหนัก', domain: 'MEDICINE', eraOrder: 4, prereqs: ['tech_hun_08_ether_toxicology_care', 'tech_hun_19_emergency_transit_corridor'], facility: 'HEALTHCARE_FACILITY', matKey: 'res_microchip' },
  { id: 'tech_hun_24_dimensional_curriculum', nameTh: 'หลักสูตรอุดมศึกษาวิทยาการเกตและวิศวกรรมอีเธอร์', descTh: 'ฝึกอบรมนักวิจัย วิศวกร และบุคลากรสาธารณสุขยุคใหม่', domain: 'EDUCATION', eraOrder: 4, prereqs: ['tech_hun_02_ether_diagnostics', 'tech_hun_03_dimensional_sampling'], facility: 'EDUCATIONAL_FACILITY', matKey: 'res_microchip' },
  { id: 'tech_hun_25_anomaly_containment_field', nameTh: 'ระบบกักกันและลดความผันผวนของเกตผิดปกติ', descTh: 'ป้องกันเหตุแทรกซ้อนจากปรากฏการณ์เกตที่ผิดมาตรฐาน', domain: 'PUBLIC_SAFETY', eraOrder: 4, prereqs: ['tech_hun_12_crystal_refining_line', 'tech_hun_16_civilian_sensor_suite'], facility: 'GATE_MONITORING_FACILITY', matKey: 'res_gate_core' },
  { id: 'tech_hun_26_assisted_exoskeletons', nameTh: 'โครงร่างเสริมแรงเชิงกลสำหรับงานกู้ภัยและอุตสาหกรรม', descTh: 'ช่วยให้บุคลากรไม่ตื่นพลังยกโครงสร้างและปฏิบัติงานหนักได้ปลอดภัย', domain: 'ENGINEERING', eraOrder: 4, prereqs: ['tech_hun_14_composite_hunter_armor', 'tech_hun_22_ether_power_conversion'], facility: 'PRODUCTION_FACILITY', matKey: 'res_iron' },
  { id: 'tech_hun_27_gate_forecast_analytics', nameTh: 'แบบจำลองสถิติและพยากรณ์ความหนาแน่นการเปิดเกต', descTh: 'ช่วยหน่วยงานวางแผนจัดสรรบุคลากรและงบประมาณได้แม่นยำขึ้น', domain: 'KNOWLEDGE', eraOrder: 4, prereqs: ['tech_hun_16_civilian_sensor_suite', 'tech_hun_24_dimensional_curriculum'], facility: 'RESEARCH_FACILITY', matKey: 'res_microchip' },
  { id: 'tech_hun_28_solid_state_ether_cells', nameTh: 'เซลล์กักเก็บพลังงานคริสตัลสถานะของแข็ง', descTh: 'ปลอดภัยกว่าและมีอายุการใช้งานยาวนานกว่าแบตเตอรี่รุ่นแรก', domain: 'ENERGY', eraOrder: 4, prereqs: ['tech_hun_12_crystal_refining_line', 'tech_hun_22_ether_power_conversion'], facility: 'PRODUCTION_FACILITY', matKey: 'res_gate_core' },
  { id: 'tech_hun_29_precision_crystal_optics', nameTh: 'เลนส์และตัวนำแสงคริสตัลต่างมิติความละเอียดสูง', descTh: 'ยกระดับความแม่นยำของเครื่องมือแพทย์และเซนเซอร์วิจัย', domain: 'MATERIALS', eraOrder: 4, prereqs: ['tech_hun_12_crystal_refining_line'], facility: 'RESEARCH_FACILITY', matKey: 'res_gate_core' },
  { id: 'tech_hun_30_hunter_civilian_joint_ops', nameTh: 'ระบบบัญชาการร่วมระหว่างฮันเตอร์และหน่วยเทคนิคพลเรือน', descTh: 'ประสานความสามารถของผู้ตื่นพลังกับอุปกรณ์วิเคราะห์ของพลเรือน', domain: 'GOVERNANCE', eraOrder: 4, prereqs: ['tech_hun_17_tactical_hud_optics', 'tech_hun_21_gate_insurance_governance'], facility: 'COMMUNICATION_SYSTEM', matKey: 'res_microchip' },
  { id: 'tech_hun_31_modular_barrier_generators', nameTh: 'เครื่องกำเนิดม่านป้องกันพื้นที่สำหรับจุดอพยพ', descTh: 'สร้างแนวป้องกันชั่วคราวด้วยเซลล์พลังงานโดยไม่พึ่งฮันเตอร์สายป้องกันตลอดเวลา', domain: 'PUBLIC_SAFETY', eraOrder: 5, prereqs: ['tech_hun_25_anomaly_containment_field', 'tech_hun_28_solid_state_ether_cells'], facility: 'GATE_MONITORING_FACILITY', matKey: 'res_gate_core' },
  { id: 'tech_hun_32_ether_biomed_interface', nameTh: 'เทคโนโลยีชีวการแพทย์บูรณาการพลังงานอีเธอร์', descTh: 'ผสานเครื่องมือแพทย์แม่นยำกับพลังงานบำบัดภายใต้มาตรฐานความปลอดภัย', domain: 'MEDICINE', eraOrder: 5, prereqs: ['tech_hun_23_mobile_field_clinic', 'tech_hun_29_precision_crystal_optics'], facility: 'HEALTHCARE_FACILITY', matKey: 'res_gate_core' },
  { id: 'tech_hun_33_smart_power_coupling', nameTh: 'อุปกรณ์ปรับจูนเสถียรภาพคลื่นพลังสำหรับผู้ตื่นรู้', descTh: 'ลดการสูญเสียอีเธอร์และลดความเสี่ยงอาการโอเวอร์โหลดขณะปฏิบัติงาน', domain: 'HUNTER_GEAR', eraOrder: 5, prereqs: ['tech_hun_13_hunter_weapon_calibration', 'tech_hun_28_solid_state_ether_cells'], facility: 'PRODUCTION_FACILITY', matKey: 'res_gate_core', supersedes: 'tech_hun_13_hunter_weapon_calibration' },
  { id: 'tech_hun_34_autonomous_rescue_rovers', nameTh: 'หุ่นยนต์กู้ภัยและขนย้ายผู้บาดเจ็บในเขตอันตราย', descTh: 'ลดการสูญเสียเจ้าหน้าที่กู้ภัยในพื้นที่ความดันหรือพิษสูง', domain: 'ENGINEERING', eraOrder: 5, prereqs: ['tech_hun_18_recon_drones_gate', 'tech_hun_26_assisted_exoskeletons'], facility: 'PRODUCTION_FACILITY', matKey: 'res_microchip' },
  { id: 'tech_hun_35_multi_region_radar_mesh', nameTh: 'โครงข่ายเรดาร์ตรวจจับเกตเชื่อมโยงหลายภูมิภาค', descTh: 'แบ่งปันข้อมูลเตือนภัยแบบเรียลไทม์ระหว่างเมืองและศูนย์วิจัย', domain: 'GATE_DETECTION', eraOrder: 5, prereqs: ['tech_hun_27_gate_forecast_analytics', 'tech_hun_10_anti_interference_comms'], facility: 'GATE_MONITORING_FACILITY', matKey: 'res_microchip', supersedes: 'tech_hun_01_gate_wave_telemetry' },
  { id: 'tech_hun_36_high_grade_ether_composites', nameTh: 'วัสดุคอมโพสิตเกรดอวกาศและเกตระดับสูง', descTh: 'น้ำหนักเบา แข็งแกร่ง และทนทานต่อสภาพอากาศสุดขั้ว', domain: 'MATERIALS', eraOrder: 5, prereqs: ['tech_hun_14_composite_hunter_armor', 'tech_hun_29_precision_crystal_optics'], facility: 'PRODUCTION_FACILITY', matKey: 'res_gate_core', supersedes: 'tech_hun_11_reinforced_tactical_alloy' },
  { id: 'tech_hun_37_precision_ether_manufacturing', nameTh: 'กระบวนการผลิตจุลภาคด้วยลำพลังงานอีเธอร์ควบคุม', descTh: 'ยกระดับคุณภาพเซนเซอร์ ชิป และอุปกรณ์การแพทย์', domain: 'MANUFACTURING', eraOrder: 5, prereqs: ['tech_hun_22_ether_power_conversion', 'tech_hun_29_precision_crystal_optics'], facility: 'PRODUCTION_FACILITY', matKey: 'res_microchip' },
  { id: 'tech_hun_38_ether_assisted_freight', nameTh: 'ระบบขนส่งสินค้าความเร็วสูงพลังงานเซลล์อีเธอร์', descTh: 'ลดต้นทุนโลจิสติกส์และเพิ่มเสถียรภาพห่วงโซ่อุปทานระดับชาติ', domain: 'TRANSPORT', eraOrder: 5, prereqs: ['tech_hun_19_emergency_transit_corridor', 'tech_hun_28_solid_state_ether_cells'], facility: 'TRANSPORTATION_ROUTE', matKey: 'res_iron' },
  { id: 'tech_hun_39_controlled_agri_domes', nameTh: 'โรงเรือนเกษตรควบคุมสภาพอากาศด้วยพลังงานสะอาด', descTh: 'สร้างความมั่นคงทางอาหารในพื้นที่เสี่ยงภัยพิบัติหรือเขตเมืองหนาแน่น', domain: 'AGRICULTURE', eraOrder: 5, prereqs: ['tech_hun_20_dimensional_filtration', 'tech_hun_22_ether_power_conversion'], facility: 'WATER_SYSTEM', matKey: 'res_microchip' },
  { id: 'tech_hun_40_second_awakening_telemetry', nameTh: 'ระบบวิเคราะห์และดูแลความปลอดภัยภาวะตื่นรู้ครั้งที่สอง', descTh: 'สนับสนุนการวิจัยและฟื้นฟูเสถียรภาพแก่ผู้ประสบเหตุตื่นรู้ซ้ำ', domain: 'DIMENSIONAL_SCIENCE', eraOrder: 5, prereqs: ['tech_hun_24_dimensional_curriculum', 'tech_hun_32_ether_biomed_interface'], facility: 'RESEARCH_FACILITY', matKey: 'res_gate_core' },
  { id: 'tech_hun_41_quantum_shielded_networks', nameTh: 'โครงข่ายสื่อสารเข้ารหัสทนสนามพลังงานต่างมิติ', descTh: 'ป้องกันข้อมูลวิจัยและเครือข่ายพลเรือนจากการรบกวนของเกตใหญ่', domain: 'COMMUNICATION', eraOrder: 5, prereqs: ['tech_hun_35_multi_region_radar_mesh'], facility: 'COMMUNICATION_SYSTEM', matKey: 'res_microchip', supersedes: 'tech_hun_10_anti_interference_comms' },
  { id: 'tech_hun_42_civilian_reskilling_academies', nameTh: 'สถาบันปรับทักษะแรงงานสู่อุตสาหกรรมเทคโนโลยีเกต', descTh: 'ช่วยให้แรงงานสายเดิมปรับตัวเข้าสู่อาชีพใหม่ได้อย่างราบรื่น', domain: 'EDUCATION', eraOrder: 5, prereqs: ['tech_hun_24_dimensional_curriculum', 'tech_hun_30_hunter_civilian_joint_ops'], facility: 'EDUCATIONAL_FACILITY', matKey: 'res_microchip' },
  { id: 'tech_hun_43_earthquake_damped_towers', nameTh: 'วิศวกรรมอาคารต้านทานแรงสั่นสะเทือนและคลื่นช็อกเกต', descTh: 'เพิ่มความปลอดภัยและลดความเสียหายของเขตเมืองหนาแน่น', domain: 'ENGINEERING', eraOrder: 5, prereqs: ['tech_hun_36_high_grade_ether_composites', 'tech_hun_31_modular_barrier_generators'], facility: 'ROAD_BRIDGE', matKey: 'res_iron' },
  { id: 'tech_hun_44_crystal_reclamation', nameTh: 'เทคโนโลยีรีไซเคิลและฟื้นฟูแกนคริสตัลเสื่อมสภาพ', descTh: 'นำแกนพลังงานที่ใช้แล้วกลับมาแปรรูป ลดแรงกดดันต่อการสำรวจเกต', domain: 'ECOLOGY', eraOrder: 5, prereqs: ['tech_hun_28_solid_state_ether_cells', 'tech_hun_20_dimensional_filtration'], facility: 'ENERGY_SYSTEM', matKey: 'res_gate_core' },
  { id: 'tech_hun_45_international_gate_standards', nameTh: 'มาตรฐานความร่วมมือข้ามชาติในการรับรองและวิจัยเกต', descTh: 'ส่งเสริมการแลกเปลี่ยนข้อมูลความปลอดภัยและผู้เชี่ยวชาญอย่างโปร่งใส', domain: 'GOVERNANCE', eraOrder: 5, prereqs: ['tech_hun_30_hunter_civilian_joint_ops', 'tech_hun_27_gate_forecast_analytics'], facility: 'RESEARCH_FACILITY', matKey: 'res_microchip' },
  { id: 'tech_hun_46_adaptive_medical_nanofilters', nameTh: 'ระบบกรองพิษชีวภาพระดับจุลภาคในเวชศาสตร์ฉุกเฉิน', descTh: 'รักษาภาวะปนเปื้อนต่างมิติรุนแรงและลดผลข้างเคียงระยะยาว', domain: 'MEDICINE', eraOrder: 5, prereqs: ['tech_hun_32_ether_biomed_interface', 'tech_hun_37_precision_ether_manufacturing'], facility: 'HEALTHCARE_FACILITY', matKey: 'res_microchip' },
  { id: 'tech_hun_47_modular_micro_reactors', nameTh: 'หน่วยผลิตพลังงานอีเธอร์ขนาดกะทัดรัดสำหรับภูมิภาคห่างไกล', descTh: 'จ่ายไฟสะอาดและระบบกรองน้ำให้ชุมชนขนาดเล็กได้อย่างเสถียร', domain: 'ENERGY', eraOrder: 5, prereqs: ['tech_hun_22_ether_power_conversion', 'tech_hun_44_crystal_reclamation'], facility: 'ENERGY_SYSTEM', matKey: 'res_gate_core' },
  { id: 'tech_hun_48_synthetic_crystal_substrates', nameTh: 'วัสดุฐานผลึกสังเคราะห์ลดการพึ่งพาวัสดุเกตธรรมชาติ', descTh: 'ช่วยให้อุตสาหกรรมยังคงเดินหน้าได้แม้จำนวนเกตเปลี่ยนแปลง', domain: 'MATERIALS', eraOrder: 5, prereqs: ['tech_hun_36_high_grade_ether_composites', 'tech_hun_44_crystal_reclamation'], facility: 'PRODUCTION_FACILITY', matKey: 'res_microchip' },
  { id: 'tech_hun_49_predictive_infra_maintenance', nameTh: 'ระบบเซนเซอร์ตรวจวัดความเสื่อมสภาพโครงสร้างพื้นฐาน', descTh: 'ลดค่าใช้จ่ายซ่อมบำรุงและป้องกันอุบัติเหตุระบบสาธารณูปโภค', domain: 'ENGINEERING', eraOrder: 5, prereqs: ['tech_hun_35_multi_region_radar_mesh', 'tech_hun_37_precision_ether_manufacturing'], facility: 'COMMUNICATION_SYSTEM', matKey: 'res_microchip' },
  { id: 'tech_hun_50_open_dimensional_archives', nameTh: 'คลังข้อมูลวิจัยต่างมิติแบบเปิดและมาตรฐานความปลอดภัย', descTh: 'อนุรักษ์องค์ความรู้ยุคเกตและป้องกันการผูกขาดที่ก่อความเสี่ยง', domain: 'KNOWLEDGE', eraOrder: 5, prereqs: ['tech_hun_41_quantum_shielded_networks', 'tech_hun_45_international_gate_standards'], facility: 'RESEARCH_FACILITY', matKey: 'res_microchip' },
  { id: 'tech_hun_51_integrated_raid_command_ai_free', nameTh: 'ระบบจำลองยุทธวิธีเชิงสถิติเพื่อความปลอดภัยทีมสำรวจ', descTh: 'ใช้ข้อมูลภาคสนามจริงช่วยคำนวณความเสี่ยงและเส้นทางถอนกำลัง', domain: 'GATE_DETECTION', eraOrder: 5, prereqs: ['tech_hun_35_multi_region_radar_mesh', 'tech_hun_34_autonomous_rescue_rovers'], facility: 'GATE_MONITORING_FACILITY', matKey: 'res_microchip' },
  { id: 'tech_hun_52_ecological_rift_remediation', nameTh: 'เทคนิคฟื้นฟูระบบนิเวศและดินรอบพื้นที่เกตปิดตัว', descTh: 'คืนสภาพพื้นที่เสื่อมโทรมให้กลับมาใช้ประโยชน์ได้ปลอดภัย', domain: 'ECOLOGY', eraOrder: 5, prereqs: ['tech_hun_20_dimensional_filtration', 'tech_hun_39_controlled_agri_domes'], facility: 'WATER_SYSTEM', matKey: 'res_gate_core' },
  { id: 'tech_hun_53_nextgen_support_rigging', nameTh: 'ชุดอุปกรณ์บูรณาการพลัง-เทคโนโลยีรุ่นสมบูรณ์', descTh: 'เชื่อมโยงความเชี่ยวชาญเฉพาะตัวของผู้ตื่นพลังกับอุปกรณ์มาตรฐานสูง', domain: 'HUNTER_GEAR', eraOrder: 5, prereqs: ['tech_hun_33_smart_power_coupling', 'tech_hun_36_high_grade_ether_composites'], facility: 'PRODUCTION_FACILITY', matKey: 'res_gate_core' },
  { id: 'tech_hun_54_high_speed_medevac_network', nameTh: 'เครือข่ายการแพทย์ฉุกเฉินและลำเลียงด่วนข้ามภูมิภาค', descTh: 'เชื่อมโรงพยาบาลศูนย์ทุกภูมิภาคเพื่อรองรับวิกฤตขนาดใหญ่', domain: 'MEDICINE', eraOrder: 5, prereqs: ['tech_hun_38_ether_assisted_freight', 'tech_hun_46_adaptive_medical_nanofilters'], facility: 'HEALTHCARE_FACILITY', matKey: 'res_microchip' },
  { id: 'tech_hun_55_closed_loop_ether_grid', nameTh: 'โครงข่ายพลังงานต่างมิติระบบปิดยั่งยืน', descTh: 'รากฐานของยุคอารยธรรมต่างมิติขั้นสูงที่รีไซเคิลพลังงานและลดของเสีย', domain: 'ENERGY', eraOrder: 6, prereqs: ['tech_hun_44_crystal_reclamation', 'tech_hun_47_modular_micro_reactors', 'tech_hun_48_synthetic_crystal_substrates'], facility: 'ENERGY_SYSTEM', matKey: 'res_gate_core' },
  { id: 'tech_hun_56_continental_gate_shield_grid', nameTh: 'โครงข่ายพยากรณ์และกักกันเกตระดับทวีป', descTh: 'บูรณาการสถานีตรวจวัดและระบบป้องกันพลเรือนทุกภูมิภาค', domain: 'PUBLIC_SAFETY', eraOrder: 6, prereqs: ['tech_hun_31_modular_barrier_generators', 'tech_hun_51_integrated_raid_command_ai_free'], facility: 'GATE_MONITORING_FACILITY', matKey: 'res_gate_core' },
  { id: 'tech_hun_57_universal_dimensional_literacy', nameTh: 'ระบบการศึกษาและวิจัยข้ามรุ่นแห่งยุคต่างมิติ', descTh: 'สร้างบุคลากรผู้เชี่ยวชาญทั้งสายตื่นพลังและสายพลเรือนอย่างสมดุล', domain: 'EDUCATION', eraOrder: 6, prereqs: ['tech_hun_42_civilian_reskilling_academies', 'tech_hun_50_open_dimensional_archives'], facility: 'EDUCATIONAL_FACILITY', matKey: 'res_microchip' },
  { id: 'tech_hun_58_sustainable_dimensional_industry', nameTh: 'อุตสาหกรรมเทคโนโลยีต่างมิติระบบหมุนเวียนสมบูรณ์', descTh: 'ผลิตอุปกรณ์ขั้นสูงด้วยวัสดุรีไซเคิลและผลึกสังเคราะห์อย่างยั่งยืน', domain: 'MANUFACTURING', eraOrder: 6, prereqs: ['tech_hun_37_precision_ether_manufacturing', 'tech_hun_48_synthetic_crystal_substrates'], facility: 'PRODUCTION_FACILITY', matKey: 'res_microchip' },
  { id: 'tech_hun_59_biosphere_gate_equilibrium', nameTh: 'วิศวกรรมสมดุลชีวมณฑลและระบบนิเวศยุคเกต', descTh: 'รักษาทรัพยากรน้ำ ดิน และอากาศให้ยั่งยืนควบคู่การพัฒนาเมือง', domain: 'ECOLOGY', eraOrder: 6, prereqs: ['tech_hun_52_ecological_rift_remediation', 'tech_hun_55_closed_loop_ether_grid'], facility: 'WATER_SYSTEM', matKey: 'res_gate_core' },
  { id: 'tech_hun_60_global_dimensional_compact', nameTh: 'กรอบความร่วมมืออารยธรรมต่างมิติระยะยาว', descTh: 'วางมาตรฐานความร่วมมือทางวิทยาศาสตร์ การแพทย์ และความปลอดภัยสำหรับอนาคต', domain: 'GOVERNANCE', eraOrder: 6, prereqs: ['tech_hun_55_closed_loop_ether_grid', 'tech_hun_56_continental_gate_shield_grid'], facility: 'RESEARCH_FACILITY', matKey: 'res_microchip' },
];

function buildTechDefinition(seed: TechSeed, worldScope: 'common' | WorldType): TechnologyDefinition2 {
  const isHunter = worldScope === 'hunter';
  return {
    technologyId: seed.id,
    version: PHASE_11_6_CIVILIZATION_VERSION,
    nameTh: seed.nameTh,
    descriptionTh: seed.descTh,
    worldScope,
    requiresPostFirstGate: isHunter,
    minEraOrder: seed.eraOrder,
    domainTags: [seed.domain],
    prerequisiteTechnologyIds: seed.prereqs || [],
    alternativePrerequisiteGroups: seed.altPrereqs,
    requiredKnowledgeIds: [`know_${seed.domain.toLowerCase()}`],
    requiredSkills: [],
    researchTemplateId: `civres_${seed.id}`,
    requiredResources: { [seed.matKey]: 15 + seed.eraOrder * 8 },
    requiredFacilities: [seed.facility],
    requiredCapabilities: [seed.domain.toLowerCase()],
    outputDefinitions: {
      productionEfficiencyDeltaPct: seed.domain === 'MANUFACTURING' || seed.domain === 'AGRICULTURE' ? 6 + seed.eraOrder : 2,
      productQualityDelta: seed.domain === 'MATERIALS' || seed.domain === 'ENCHANTMENT' || seed.domain === 'HUNTER_GEAR' ? 6 + seed.eraOrder : 2,
      transportCostDeltaPct: seed.domain === 'TRANSPORT' ? -(5 + seed.eraOrder) : 0,
      healthcareDelta: seed.domain === 'MEDICINE' ? 8 + seed.eraOrder : 1,
      educationDelta: seed.domain === 'EDUCATION' || seed.domain === 'KNOWLEDGE' ? 8 + seed.eraOrder : 1,
      sustainabilityDelta: seed.domain === 'ECOLOGY' || seed.domain === 'ENERGY' ? 7 + seed.eraOrder : 0,
      unlockedCareerTags: seed.careerTag ? [seed.careerTag] : [],
    },
    adoptionRequirements: {
      minProductionCapacity: 20 + seed.eraOrder * 10,
      requiredWorkforceSkill: seed.domain.toLowerCase(),
      unitProductionCostMoney: 80 + seed.eraOrder * 45,
      unitMaterialKey: seed.matKey,
      unitMaterialAmount: 4 + seed.eraOrder * 2,
      maintenanceCostPerMonth: 12 + seed.eraOrder * 6,
    },
    maintenanceRequirements: {
      monthlyDecayRate: Number((0.02 + seed.eraOrder * 0.005).toFixed(3)),
      requiredResourceKey: seed.matKey,
      requiredResourceAmount: 2 + seed.eraOrder,
    },
    limitations: [
      'ต้องมีการผลิตและติดตั้งจริงตามกำลังการผลิต (ไม่เพิ่มผลผลิตทั่วโลกอัตโนมัติ)',
      'ต้องมีบุคลากรที่มีความรู้และงบประมาณบำรุงรักษาต่อเนื่อง',
    ],
    affectedSystems: ['civilization', 'economy', 'career', 'infrastructure'],
    discoverabilityRules: {
      publiclyDiscoverable: true,
      requiresPowerAlignment: false,
      nonAwakenedAccessible: true,
    },
    supersedesTechId: seed.supersedes,
  };
}

export const TECHNOLOGY_DEFINITIONS_160: TechnologyDefinition2[] = [
  ...COMMON_TECH_SEEDS_40.map((s) => buildTechDefinition(s, 'common')),
  ...ISEKAI_TECH_SEEDS_60.map((s) => buildTechDefinition(s, 'isekai')),
  ...HUNTER_TECH_SEEDS_60.map((s) => buildTechDefinition(s, 'hunter')),
];

// =========================================================================
// 2. 80 RESEARCH PROJECT TEMPLATES (24 COMMON + 28 ISEKAI + 28 HUNTER)
// =========================================================================

function buildResearchTemplates80(): TechnologyResearchTemplate2[] {
  const com = TECHNOLOGY_DEFINITIONS_160.filter((t) => t.worldScope === 'common').slice(0, 24);
  const ise = TECHNOLOGY_DEFINITIONS_160.filter((t) => t.worldScope === 'isekai').slice(0, 28);
  const hun = TECHNOLOGY_DEFINITIONS_160.filter((t) => t.worldScope === 'hunter').slice(0, 28);
  const selected = [...com, ...ise, ...hun]; // 24 + 28 + 28 = 80 exact

  return selected.map((tech, idx) => ({
    templateId: `civres_tpl_${String(idx + 1).padStart(2, '0')}`,
    worldScope: tech.worldScope,
    requiresPostFirstGate: tech.requiresPostFirstGate,
    targetTechnologyId: tech.technologyId,
    titleTh: `โครงการวิจัย: ${tech.nameTh}`,
    researchQuestionTh: `จะออกแบบ ทดสอบ และประยุกต์ "${tech.nameTh}" ให้ทำงานได้อย่างเสถียรภายใต้ทรัพยากรจริงได้อย่างไร`,
    domainTag: tech.domainTags[0],
    requiredKnowledgeIds: [...tech.requiredKnowledgeIds],
    requiredMinInt: 14 + tech.minEraOrder * 3,
    requiredFacilities: [...tech.requiredFacilities],
    requiredBudgetMoney: 220 + tech.minEraOrder * 110,
    requiredMaterials: { ...tech.requiredResources },
    targetMonths: 3 + tech.minEraOrder,
    baseSuccessChance: Number(Math.max(0.45, 0.82 - tech.minEraOrder * 0.05).toFixed(2)),
    outcomeType: idx % 5 === 4 ? 'PROTOTYPE' : 'NEW_TECHNOLOGY',
  }));
}

export const CIV_RESEARCH_TEMPLATES_80: TechnologyResearchTemplate2[] = buildResearchTemplates80();

// =========================================================================
// 3. CIVILIZATION CONTENT REGISTRY & VALIDATOR (DFS DAG CYCLE CHECK)
// =========================================================================

export class CivilizationContentRegistry2 {
  public static readonly version = PHASE_11_6_CIVILIZATION_VERSION;
  public static readonly eras = ERA_DEFINITIONS_12;
  public static readonly technologies = TECHNOLOGY_DEFINITIONS_160;
  public static readonly researchTemplates = CIV_RESEARCH_TEMPLATES_80;
  public static readonly infrastructureDefinitions = INFRASTRUCTURE_DEFINITIONS_60;
  public static readonly megaprojectTemplates = MEGAPROJECT_TEMPLATES_40;
  public static readonly institutionalPaths = INSTITUTIONAL_EVOLUTION_PATHS_40;
  public static readonly adoptionPatterns = TECH_ADOPTION_PATTERNS_60;
  public static readonly environmentalProfiles = ENVIRONMENTAL_RESOURCE_PROFILES_30;

  public static readonly eraById = Object.fromEntries(ERA_DEFINITIONS_12.map((e) => [e.eraId, e]));
  public static readonly techById = Object.fromEntries(
    TECHNOLOGY_DEFINITIONS_160.map((t) => [t.technologyId, t])
  );
  public static readonly researchTemplateById = Object.fromEntries(
    CIV_RESEARCH_TEMPLATES_80.map((r) => [r.templateId, r])
  );
  public static readonly researchById = CivilizationContentRegistry2.researchTemplateById;
  public static readonly infraById = Object.fromEntries(
    INFRASTRUCTURE_DEFINITIONS_60.map((i) => [i.definitionId, i])
  );
  public static readonly megaprojectById = Object.fromEntries(
    MEGAPROJECT_TEMPLATES_40.map((m) => [m.templateId, m])
  );
  public static readonly envProfileById = Object.fromEntries(
    ENVIRONMENTAL_RESOURCE_PROFILES_30.map((e) => [e.profileId, e])
  );

  public static getErasForWorld(world: WorldType) {
    return ERA_DEFINITIONS_12.filter((e) => e.worldScope === world).sort((a, b) => a.order - b.order);
  }

  public static getTechnologiesForWorld(world: WorldType, firstGateOpened: boolean): TechnologyDefinition2[] {
    return TECHNOLOGY_DEFINITIONS_160.filter((t) => {
      if (t.worldScope !== 'common' && t.worldScope !== world) return false;
      if (t.requiresPostFirstGate && !firstGateOpened) return false;
      return true;
    });
  }
}

/**
 * Validates all Phase 11.6 Civilization Content Packs including DFS cycle detection on Technology Graph 2.0.
 */
export function validateCivilizationContent(
  customTechs: TechnologyDefinition2[] = TECHNOLOGY_DEFINITIONS_160
): {
  valid: boolean;
  errors: string[];
  counts: {
    eras: number;
    technologies: number;
    commonTechnologies: number;
    isekaiTechnologies: number;
    hunterTechnologies: number;
    researchTemplates: number;
    infrastructureDefinitions: number;
    megaprojectTemplates: number;
    institutionalPaths: number;
    adoptionPatterns: number;
    environmentalProfiles: number;
  };
} {
  const errors: string[] = [];

  // 1. Unique ID checks
  const checkUnique = (ids: string[], label: string) => {
    const seen = new Set<string>();
    for (const id of ids) {
      if (seen.has(id)) errors.push(`DUPLICATE_${label}_ID:${id}`);
      seen.add(id);
    }
  };
  checkUnique(ERA_DEFINITIONS_12.map((e) => e.eraId), 'ERA');
  checkUnique(customTechs.map((t) => t.technologyId), 'TECH');
  checkUnique(CIV_RESEARCH_TEMPLATES_80.map((r) => r.templateId), 'RESEARCH');
  checkUnique(INFRASTRUCTURE_DEFINITIONS_60.map((i) => i.definitionId), 'INFRA');
  checkUnique(MEGAPROJECT_TEMPLATES_40.map((m) => m.templateId), 'MEGAPROJECT');
  checkUnique(INSTITUTIONAL_EVOLUTION_PATHS_40.map((p) => p.pathId), 'INST_PATH');
  checkUnique(TECH_ADOPTION_PATTERNS_60.map((p) => p.patternId), 'ADOPTION');
  checkUnique(ENVIRONMENTAL_RESOURCE_PROFILES_30.map((e) => e.profileId), 'ENV');

  // 2. Technology Graph prerequisite validity + Hunter post-First-Gate guard + DFS DAG cycle check
  const techMap = new Map(customTechs.map((t) => [t.technologyId, t]));
  for (const t of customTechs) {
    if (t.worldScope === 'hunter' && !t.requiresPostFirstGate) {
      errors.push(`HUNTER_TECH_MISSING_FIRST_GATE_GUARD:${t.technologyId}`);
    }
    for (const pre of t.prerequisiteTechnologyIds) {
      if (!techMap.has(pre)) errors.push(`UNKNOWN_TECH_PREREQ:${t.technologyId}->${pre}`);
      if (pre === t.technologyId) errors.push(`SELF_CYCLE_TECH:${t.technologyId}`);
    }
    if (t.supersedesTechId && !techMap.has(t.supersedesTechId)) {
      errors.push(`UNKNOWN_SUPERSEDES_TECH:${t.technologyId}->${t.supersedesTechId}`);
    }
  }

  // DFS 3-color cycle detector across all technology edges
  const color = new Map<string, 0 | 1 | 2>();
  const dfs = (id: string) => {
    color.set(id, 1);
    const node = techMap.get(id);
    if (node) {
      for (const pre of node.prerequisiteTechnologyIds) {
        const c = color.get(pre) || 0;
        if (c === 1) {
          errors.push(`TECH_GRAPH_CYCLE_DETECTED:${id}->${pre}`);
        } else if (c === 0 && techMap.has(pre)) {
          dfs(pre);
        }
      }
    }
    color.set(id, 2);
  };
  for (const t of customTechs) {
    if ((color.get(t.technologyId) || 0) === 0) dfs(t.technologyId);
  }

  // 3. Era & Infrastructure cross-reference checks
  for (const era of ERA_DEFINITIONS_12) {
    for (const reqT of era.requiredTechnologies) {
      if (!techMap.has(reqT)) errors.push(`ERA_UNKNOWN_TECH:${era.eraId}->${reqT}`);
    }
    if (era.worldScope === 'hunter' && era.order >= 2 && !era.requiresPostFirstGate) {
      errors.push(`HUNTER_ERA_MISSING_FIRST_GATE_GUARD:${era.eraId}`);
    }
  }

  for (const inf of INFRASTRUCTURE_DEFINITIONS_60) {
    if (inf.worldScope === 'hunter' && !inf.requiresPostFirstGate) {
      errors.push(`HUNTER_INFRA_MISSING_FIRST_GATE_GUARD:${inf.definitionId}`);
    }
    for (const reqT of inf.requiredTechnologyIds) {
      if (!techMap.has(reqT)) errors.push(`INFRA_UNKNOWN_TECH:${inf.definitionId}->${reqT}`);
    }
  }

  for (const mp of MEGAPROJECT_TEMPLATES_40) {
    if (!CivilizationContentRegistry2.infraById[mp.resultingInfrastructureDefId]) {
      errors.push(`MEGAPROJECT_UNKNOWN_INFRA:${mp.templateId}->${mp.resultingInfrastructureDefId}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    counts: {
      eras: ERA_DEFINITIONS_12.length,
      technologies: customTechs.length,
      commonTechnologies: customTechs.filter((t) => t.worldScope === 'common').length,
      isekaiTechnologies: customTechs.filter((t) => t.worldScope === 'isekai').length,
      hunterTechnologies: customTechs.filter((t) => t.worldScope === 'hunter').length,
      researchTemplates: CIV_RESEARCH_TEMPLATES_80.length,
      infrastructureDefinitions: INFRASTRUCTURE_DEFINITIONS_60.length,
      megaprojectTemplates: MEGAPROJECT_TEMPLATES_40.length,
      institutionalPaths: INSTITUTIONAL_EVOLUTION_PATHS_40.length,
      adoptionPatterns: TECH_ADOPTION_PATTERNS_60.length,
      environmentalProfiles: ENVIRONMENTAL_RESOURCE_PROFILES_30.length,
    },
  };
}
