import {
  BusinessArchetype2,
  BusinessLegalForm2,
  BusinessStrategyType2,
  CommodityCategory2,
  CommodityDefinition2,
  IndustryDefinition2,
  ProductionRecipe2,
} from '../types';

// =========================================================================
// 1. 240 COMMODITY DEFINITIONS (Section 8 & 47: 80 COMMON + 80 ISEKAI + 80 HUNTER)
// =========================================================================

interface CommoditySeed {
  id: string;
  nameTh: string;
  cat: CommodityCategory2;
  unit: string;
  base: number;
  elast: number;
  origin: CommodityDefinition2['resourceOriginType'];
  storage: CommodityDefinition2['storageRequirements'];
  weight: number;
  shelf?: number;
  hhDemand: number;
  indDemand: number;
  eraMin?: number;
  postGate?: boolean;
  restricted?: boolean;
}

const COMMON_COMMODITY_SEEDS: CommoditySeed[] = [
  // FOOD & AGRICULTURE (18)
  { id: 'com_grain', nameTh: 'ข้าวและธัญพืชหลัก', cat: 'FOOD', unit: 'กระสอบ', base: 18, elast: 0.35, origin: 'AGRICULTURE', storage: 'DRY', weight: 2, shelf: 18, hhDemand: 2.4, indDemand: 1.8 },
  { id: 'com_flour', nameTh: 'แป้งโม่มาตรฐาน', cat: 'FOOD', unit: 'ถุง', base: 26, elast: 0.32, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.5, shelf: 12, hhDemand: 1.6, indDemand: 1.2 },
  { id: 'com_bread', nameTh: 'ขนมปังและอาหารอบ', cat: 'FOOD', unit: 'ชุด', base: 14, elast: 0.28, origin: 'MANUFACTURED', storage: 'DRY', weight: 0.8, shelf: 2, hhDemand: 2.2, indDemand: 0.2 },
  { id: 'com_vegetables', nameTh: 'พืชผักสดตามฤดูกาล', cat: 'FOOD', unit: 'ลัง', base: 16, elast: 0.42, origin: 'AGRICULTURE', storage: 'COLD', weight: 1.4, shelf: 3, hhDemand: 2.0, indDemand: 0.5 },
  { id: 'com_fruit', nameTh: 'ผลไม้สวนและผลไม้ตากแห้ง', cat: 'FOOD', unit: 'ลัง', base: 22, elast: 0.45, origin: 'AGRICULTURE', storage: 'COLD', weight: 1.3, shelf: 4, hhDemand: 1.3, indDemand: 0.4 },
  { id: 'com_meat', nameTh: 'เนื้อสัตว์และปศุสัตว์แปรรูป', cat: 'FOOD', unit: 'กก.', base: 44, elast: 0.48, origin: 'AGRICULTURE', storage: 'COLD', weight: 1.2, shelf: 3, hhDemand: 1.5, indDemand: 0.6 },
  { id: 'com_fish', nameTh: 'ปลาและอาหารทะเล', cat: 'FOOD', unit: 'ลัง', base: 36, elast: 0.46, origin: 'EXTRACTION', storage: 'COLD', weight: 1.3, shelf: 2, hhDemand: 1.2, indDemand: 0.4 },
  { id: 'com_dairy', nameTh: 'นม เนย และผลิตภัณฑ์โคนม', cat: 'FOOD', unit: 'ชุด', base: 28, elast: 0.38, origin: 'AGRICULTURE', storage: 'COLD', weight: 1.1, shelf: 3, hhDemand: 1.4, indDemand: 0.5 },
  { id: 'com_cooking_oil', nameTh: 'น้ำมันพืชปรุงอาหาร', cat: 'FOOD', unit: 'แกลลอน', base: 32, elast: 0.35, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 1.2, shelf: 24, hhDemand: 0.9, indDemand: 0.8 },
  { id: 'com_salt', nameTh: 'เกลือสินเธาว์และเกลือทะเล', cat: 'FOOD', unit: 'กระสอบ', base: 20, elast: 0.25, origin: 'EXTRACTION', storage: 'DRY', weight: 1.8, hhDemand: 0.6, indDemand: 1.1 },
  { id: 'com_spices', nameTh: 'เครื่องเทศและสมุนไพรครัว', cat: 'FOOD', unit: 'หีบ', base: 65, elast: 0.55, origin: 'AGRICULTURE', storage: 'DRY', weight: 0.6, shelf: 24, hhDemand: 0.4, indDemand: 0.5 },
  { id: 'com_preserved_food', nameTh: 'เสบียงถนอมอาหารระยะไกล', cat: 'FOOD', unit: 'ลัง', base: 54, elast: 0.40, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.6, shelf: 36, hhDemand: 0.7, indDemand: 1.4 },
  { id: 'com_beverage', nameTh: 'เครื่องดื่มหมักและชา', cat: 'FOOD', unit: 'ลัง', base: 38, elast: 0.50, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 1.5, shelf: 18, hhDemand: 0.9, indDemand: 0.3 },
  { id: 'com_seeds', nameTh: 'เมล็ดพันธุ์คัดเกรด', cat: 'AGRICULTURE', unit: 'กระสอบ', base: 34, elast: 0.40, origin: 'AGRICULTURE', storage: 'DRY', weight: 1.0, shelf: 18, hhDemand: 0.2, indDemand: 2.0 },
  { id: 'com_fertilizer', nameTh: 'ปุ๋ยอินทรีย์และแร่ธาตุเกษตร', cat: 'AGRICULTURE', unit: 'กระสอบ', base: 42, elast: 0.45, origin: 'MANUFACTURED', storage: 'DRY', weight: 2.2, hhDemand: 0.1, indDemand: 2.2 },
  { id: 'com_livestock_feed', nameTh: 'อาหารสัตว์เลี้ยงและปศุสัตว์', cat: 'AGRICULTURE', unit: 'กระสอบ', base: 24, elast: 0.35, origin: 'AGRICULTURE', storage: 'DRY', weight: 2.0, shelf: 12, hhDemand: 0.2, indDemand: 1.6 },
  { id: 'com_raw_fiber', nameTh: 'เส้นใยฝ้าย ป่าน และขนสัตว์', cat: 'AGRICULTURE', unit: 'มัด', base: 29, elast: 0.42, origin: 'AGRICULTURE', storage: 'DRY', weight: 1.2, hhDemand: 0.1, indDemand: 2.1 },
  { id: 'com_raw_hide', nameTh: 'หนังสัตว์ดิบ', cat: 'AGRICULTURE', unit: 'ผืน', base: 35, elast: 0.44, origin: 'AGRICULTURE', storage: 'GENERAL', weight: 1.4, shelf: 8, hhDemand: 0.1, indDemand: 1.5 },
  // WATER & ENERGY (10)
  { id: 'com_clean_water', nameTh: 'น้ำสะอาดมาตรฐานบริโภค', cat: 'WATER', unit: 'ถัง', base: 10, elast: 0.22, origin: 'EXTRACTION', storage: 'GENERAL', weight: 2.5, hhDemand: 3.0, indDemand: 1.6 },
  { id: 'com_purified_water', nameTh: 'น้ำกรองปลอดเชื้ออุตสาหกรรม', cat: 'WATER', unit: 'ถัง', base: 25, elast: 0.30, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 2.5, hhDemand: 0.6, indDemand: 1.5 },
  { id: 'com_firewood', nameTh: 'ฟืนและชีวมวลเชื้อเพลิง', cat: 'ENERGY', unit: 'มัด', base: 16, elast: 0.38, origin: 'EXTRACTION', storage: 'DRY', weight: 2.4, hhDemand: 1.8, indDemand: 1.4 },
  { id: 'com_charcoal', nameTh: 'ถ่านไม้และถ่านโค้กอุตสาหกรรม', cat: 'ENERGY', unit: 'กระสอบ', base: 34, elast: 0.45, origin: 'MANUFACTURED', storage: 'DRY', weight: 2.0, hhDemand: 0.9, indDemand: 2.4 },
  { id: 'com_coal', nameTh: 'ถ่านหินพลังงาน', cat: 'ENERGY', unit: 'ตัน', base: 52, elast: 0.50, origin: 'EXTRACTION', storage: 'DRY', weight: 3.2, hhDemand: 0.5, indDemand: 2.8 },
  { id: 'com_lamp_oil', nameTh: 'น้ำมันตะเกียงและเชื้อเพลิงเหลว', cat: 'ENERGY', unit: 'ถัง', base: 46, elast: 0.48, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 1.8, hhDemand: 0.8, indDemand: 1.9 },
  { id: 'com_refined_fuel', nameTh: 'เชื้อเพลิงกลั่นสำหรับเครื่องจักร', cat: 'ENERGY', unit: 'ถัง', base: 74, elast: 0.52, origin: 'MANUFACTURED', storage: 'CONTAINMENT', weight: 2.0, hhDemand: 0.5, indDemand: 2.6, eraMin: 2 },
  { id: 'com_grid_power_unit', nameTh: 'หน่วยพลังงานโครงข่ายสาธารณะ', cat: 'ENERGY', unit: 'หน่วย', base: 60, elast: 0.40, origin: 'SERVICE', storage: 'GENERAL', weight: 0.1, hhDemand: 1.0, indDemand: 2.8, eraMin: 2 },
  { id: 'com_ice_block', nameTh: 'น้ำแข็งเก็บรักษาความเย็น', cat: 'WATER', unit: 'ก้อน', base: 20, elast: 0.45, origin: 'MANUFACTURED', storage: 'COLD', weight: 2.0, shelf: 2, hhDemand: 0.5, indDemand: 1.0 },
  { id: 'com_lubricant', nameTh: 'น้ำมันหล่อลื่นเครื่องจักร', cat: 'ENERGY', unit: 'ถัง', base: 55, elast: 0.42, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 1.5, hhDemand: 0.1, indDemand: 1.8 },
  // CONSTRUCTION & MATERIALS (14)
  { id: 'com_timber', nameTh: 'ไม้ซุงและไม้แปรรูป', cat: 'CONSTRUCTION', unit: 'ท่อน', base: 30, elast: 0.44, origin: 'EXTRACTION', storage: 'DRY', weight: 3.0, hhDemand: 0.4, indDemand: 2.6 },
  { id: 'com_stone', nameTh: 'หินก่อสร้างและหินสกัด', cat: 'CONSTRUCTION', unit: 'ตัน', base: 28, elast: 0.36, origin: 'EXTRACTION', storage: 'GENERAL', weight: 4.0, hhDemand: 0.2, indDemand: 2.4 },
  { id: 'com_clay', nameTh: 'ดินเหนียวและทรายก่อสร้าง', cat: 'CONSTRUCTION', unit: 'ตัน', base: 15, elast: 0.30, origin: 'EXTRACTION', storage: 'GENERAL', weight: 3.5, hhDemand: 0.1, indDemand: 2.2 },
  { id: 'com_brick', nameTh: 'อิฐเผาและกระเบื้องมุงหลังคา', cat: 'CONSTRUCTION', unit: 'พาเลต', base: 42, elast: 0.40, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 3.2, hhDemand: 0.3, indDemand: 2.3 },
  { id: 'com_cement', nameTh: 'ปูนซีเมนต์และปูนขาว', cat: 'CONSTRUCTION', unit: 'กระสอบ', base: 48, elast: 0.45, origin: 'MANUFACTURED', storage: 'DRY', weight: 2.8, hhDemand: 0.2, indDemand: 2.5 },
  { id: 'com_iron_ore', nameTh: 'แร่เหล็กดิบ', cat: 'CONSTRUCTION', unit: 'ตัน', base: 40, elast: 0.48, origin: 'EXTRACTION', storage: 'GENERAL', weight: 4.2, hhDemand: 0.0, indDemand: 3.0 },
  { id: 'com_iron_ingot', nameTh: 'เหล็กแท่งหลอม', cat: 'CONSTRUCTION', unit: 'แท่ง', base: 72, elast: 0.50, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 2.8, hhDemand: 0.1, indDemand: 3.0 },
  { id: 'com_steel_bar', nameTh: 'เหล็กกล้ามาตรฐานโครงสร้าง', cat: 'CONSTRUCTION', unit: 'แท่ง', base: 118, elast: 0.54, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 2.8, hhDemand: 0.1, indDemand: 2.8 },
  { id: 'com_copper_ore', nameTh: 'แร่ทองแดงและโลหะนำไฟฟ้า', cat: 'CONSTRUCTION', unit: 'ตัน', base: 58, elast: 0.52, origin: 'EXTRACTION', storage: 'GENERAL', weight: 3.8, hhDemand: 0.0, indDemand: 2.4 },
  { id: 'com_copper_wire', nameTh: 'ลวดทองแดงและชิ้นส่วนโลหะ', cat: 'CONSTRUCTION', unit: 'ม้วน', base: 96, elast: 0.50, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.8, hhDemand: 0.2, indDemand: 2.3 },
  { id: 'com_glass', nameTh: 'กระจกแผ่นและภาชนะแก้ว', cat: 'CONSTRUCTION', unit: 'ลัง', base: 64, elast: 0.46, origin: 'MANUFACTURED', storage: 'DRY', weight: 2.0, hhDemand: 0.4, indDemand: 1.7 },
  { id: 'com_planks', nameTh: 'ไม้กระดานและโครงไม้สำเร็จรูป', cat: 'CONSTRUCTION', unit: 'ชุด', base: 52, elast: 0.42, origin: 'MANUFACTURED', storage: 'DRY', weight: 2.5, hhDemand: 0.4, indDemand: 2.1 },
  { id: 'com_pipes', nameTh: 'ท่อประปาและระบบระบายน้ำ', cat: 'CONSTRUCTION', unit: 'ชุด', base: 86, elast: 0.45, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 2.6, hhDemand: 0.2, indDemand: 2.0 },
  { id: 'com_paint_varnish', nameTh: 'สีเคลือบและน้ำยารักษาเนื้อไม้', cat: 'CONSTRUCTION', unit: 'ถัง', base: 44, elast: 0.40, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 1.4, hhDemand: 0.3, indDemand: 1.3 },
  // TOOLS & MACHINERY (12)
  { id: 'com_hand_tools', nameTh: 'ชุดเครื่องมือช่างพื้นฐาน', cat: 'TOOLS', unit: 'ชุด', base: 78, elast: 0.42, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.6, hhDemand: 0.5, indDemand: 2.2 },
  { id: 'com_farm_tools', nameTh: 'อุปกรณ์การเกษตรและไถพรวน', cat: 'TOOLS', unit: 'ชุด', base: 92, elast: 0.44, origin: 'MANUFACTURED', storage: 'DRY', weight: 2.2, hhDemand: 0.3, indDemand: 2.0 },
  { id: 'com_precision_tools', nameTh: 'เครื่องมือวัดและช่างละเอียด', cat: 'TOOLS', unit: 'ชุด', base: 165, elast: 0.55, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.2, hhDemand: 0.2, indDemand: 1.9 },
  { id: 'com_machine_parts', nameTh: 'ชิ้นส่วนเฟืองและอะไหล่เครื่องจักร', cat: 'TOOLS', unit: 'ลัง', base: 145, elast: 0.52, origin: 'MANUFACTURED', storage: 'DRY', weight: 2.0, hhDemand: 0.1, indDemand: 2.5 },
  { id: 'com_loom_machine', nameTh: 'เครื่องทอผ้าและจักรเย็บอุตสาหกรรม', cat: 'TOOLS', unit: 'เครื่อง', base: 320, elast: 0.50, origin: 'MANUFACTURED', storage: 'DRY', weight: 5.0, hhDemand: 0.05, indDemand: 1.4 },
  { id: 'com_mill_equipment', nameTh: 'เครื่องโม่และสายการผลิตอาหาร', cat: 'TOOLS', unit: 'ชุด', base: 360, elast: 0.48, origin: 'MANUFACTURED', storage: 'DRY', weight: 6.0, hhDemand: 0.05, indDemand: 1.3 },
  { id: 'com_water_pump', nameTh: 'เครื่องสูบน้ำและกังหันชลประทาน', cat: 'TOOLS', unit: 'ชุด', base: 240, elast: 0.46, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 4.0, hhDemand: 0.1, indDemand: 1.7 },
  { id: 'com_cart_wagon', nameTh: 'เกวียนและรถเข็นขนส่งสินค้า', cat: 'TOOLS', unit: 'คัน', base: 280, elast: 0.45, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 6.0, hhDemand: 0.15, indDemand: 1.6 },
  { id: 'com_printing_press', nameTh: 'อุปกรณ์การพิมพ์และจัดทำเอกสาร', cat: 'TOOLS', unit: 'ชุด', base: 420, elast: 0.50, origin: 'MANUFACTURED', storage: 'DRY', weight: 5.5, hhDemand: 0.05, indDemand: 1.2 },
  { id: 'com_medical_kit', nameTh: 'ชุดเวชภัณฑ์และอุปกรณ์ปฐมพยาบาล', cat: 'TOOLS', unit: 'กล่อง', base: 110, elast: 0.36, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.0, shelf: 24, hhDemand: 0.9, indDemand: 1.5 },
  { id: 'com_safety_gear', nameTh: 'อุปกรณ์นิรภัยแรงงานและหมวกกันกระแทก', cat: 'TOOLS', unit: 'ชุด', base: 95, elast: 0.40, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.4, hhDemand: 0.2, indDemand: 1.8 },
  { id: 'com_survey_instruments', nameTh: 'เครื่องมือสำรวจพื้นที่และแผนที่', cat: 'TOOLS', unit: 'ชุด', base: 185, elast: 0.48, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.2, hhDemand: 0.1, indDemand: 1.3 },
  // TEXTILES & HOUSEHOLD (14)
  { id: 'com_cloth', nameTh: 'ผ้าทอมาตรฐาน', cat: 'TEXTILES', unit: 'พับ', base: 45, elast: 0.42, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.0, hhDemand: 0.8, indDemand: 1.9 },
  { id: 'com_fine_fabric', nameTh: 'ผ้าไหมและผ้าเนื้อละเอียด', cat: 'TEXTILES', unit: 'พับ', base: 120, elast: 0.62, origin: 'MANUFACTURED', storage: 'DRY', weight: 0.8, hhDemand: 0.4, indDemand: 1.1 },
  { id: 'com_leather', nameTh: 'หนังฟอกคุณภาพดี', cat: 'TEXTILES', unit: 'ผืน', base: 68, elast: 0.46, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.2, hhDemand: 0.3, indDemand: 1.7 },
  { id: 'com_clothing', nameTh: 'เสื้อผ้าเครื่องนุ่งห่มประจำวัน', cat: 'TEXTILES', unit: 'ชุด', base: 56, elast: 0.44, origin: 'MANUFACTURED', storage: 'DRY', weight: 0.9, hhDemand: 1.4, indDemand: 0.4 },
  { id: 'com_work_uniform', nameTh: 'ชุดทำงานและรองเท้าช่าง', cat: 'TEXTILES', unit: 'ชุด', base: 74, elast: 0.40, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.2, hhDemand: 0.6, indDemand: 1.6 },
  { id: 'com_winter_coat', nameTh: 'เสื้อกันหนาวและผ้าห่มขนสัตว์', cat: 'TEXTILES', unit: 'ชุด', base: 98, elast: 0.50, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.4, hhDemand: 0.7, indDemand: 0.4 },
  { id: 'com_furniture', nameTh: 'เฟอร์นิเจอร์และเครื่องเรือนไม้', cat: 'HOUSEHOLD', unit: 'ชุด', base: 160, elast: 0.52, origin: 'MANUFACTURED', storage: 'DRY', weight: 4.5, hhDemand: 0.5, indDemand: 0.6 },
  { id: 'com_pottery', nameTh: 'เครื่องปั้นดินเผาและภาชนะครัว', cat: 'HOUSEHOLD', unit: 'ลัง', base: 36, elast: 0.38, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 2.0, hhDemand: 0.9, indDemand: 0.7 },
  { id: 'com_soap_hygiene', nameTh: 'สบู่และของใช้สุขอนามัย', cat: 'HOUSEHOLD', unit: 'ลัง', base: 30, elast: 0.32, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.2, hhDemand: 1.5, indDemand: 0.6 },
  { id: 'com_paper', nameTh: 'กระดาษและสมุดบันทึก', cat: 'HOUSEHOLD', unit: 'รีม', base: 34, elast: 0.40, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.1, hhDemand: 0.8, indDemand: 1.8 },
  { id: 'com_books_textbook', nameTh: 'หนังสือเรียนและตำราวิชาชีพ', cat: 'HOUSEHOLD', unit: 'ชุด', base: 85, elast: 0.45, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.0, hhDemand: 0.7, indDemand: 1.3 },
  { id: 'com_household_medicine', nameTh: 'ยาสามัญประจำบ้านและสมุนไพรแห้ง', cat: 'HOUSEHOLD', unit: 'ชุด', base: 58, elast: 0.30, origin: 'MANUFACTURED', storage: 'DRY', weight: 0.6, shelf: 24, hhDemand: 1.3, indDemand: 0.8 },
  { id: 'com_lighting_fixture', nameTh: 'โคมไฟและอุปกรณ์ส่องสว่างครัวเรือน', cat: 'HOUSEHOLD', unit: 'ชุด', base: 64, elast: 0.42, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.2, hhDemand: 0.6, indDemand: 0.9 },
  { id: 'com_rope_packaging', nameTh: 'เชือก ลังไม้ และบรรจุภัณฑ์ขนส่ง', cat: 'HOUSEHOLD', unit: 'มัด', base: 24, elast: 0.36, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.5, hhDemand: 0.3, indDemand: 2.1 },
  // SERVICES (12)
  { id: 'com_srv_housing', nameTh: 'บริการที่อยู่อาศัยและซ่อมแซมบ้าน', cat: 'SERVICES', unit: 'หน่วย', base: 140, elast: 0.38, origin: 'SERVICE', storage: 'GENERAL', weight: 0.1, hhDemand: 1.5, indDemand: 0.5 },
  { id: 'com_srv_healthcare', nameTh: 'บริการสาธารณสุขและคลินิก', cat: 'SERVICES', unit: 'หน่วย', base: 120, elast: 0.32, origin: 'SERVICE', storage: 'GENERAL', weight: 0.1, hhDemand: 1.3, indDemand: 0.6 },
  { id: 'com_srv_education', nameTh: 'บริการการศึกษาและฝึกอบรม', cat: 'SERVICES', unit: 'หน่วย', base: 110, elast: 0.40, origin: 'SERVICE', storage: 'GENERAL', weight: 0.1, hhDemand: 1.1, indDemand: 0.8 },
  { id: 'com_srv_transport', nameTh: 'บริการขนส่งและโลจิสติกส์', cat: 'SERVICES', unit: 'เที่ยว', base: 95, elast: 0.46, origin: 'SERVICE', storage: 'GENERAL', weight: 0.1, hhDemand: 0.7, indDemand: 2.4 },
  { id: 'com_srv_accounting', nameTh: 'บริการบัญชี กฎหมาย และตรวจสอบสัญญา', cat: 'SERVICES', unit: 'หน่วย', base: 150, elast: 0.42, origin: 'SERVICE', storage: 'GENERAL', weight: 0.1, hhDemand: 0.2, indDemand: 1.7 },
  { id: 'com_srv_engineering', nameTh: 'บริการออกแบบวิศวกรรมและบำรุงรักษา', cat: 'SERVICES', unit: 'หน่วย', base: 180, elast: 0.48, origin: 'SERVICE', storage: 'GENERAL', weight: 0.1, hhDemand: 0.1, indDemand: 2.0 },
  { id: 'com_srv_research', nameTh: 'บริการวิจัยและทดสอบคุณภาพสินค้า', cat: 'SERVICES', unit: 'หน่วย', base: 210, elast: 0.50, origin: 'SERVICE', storage: 'GENERAL', weight: 0.1, hhDemand: 0.05, indDemand: 1.6 },
  { id: 'com_srv_warehousing', nameTh: 'บริการคลังสินค้าและการเก็บรักษา', cat: 'SERVICES', unit: 'หน่วย', base: 75, elast: 0.40, origin: 'SERVICE', storage: 'GENERAL', weight: 0.1, hhDemand: 0.1, indDemand: 2.0 },
  { id: 'com_srv_communication', nameTh: 'บริการสื่อสาร ไปรษณีย์ และข่าวสารตลาด', cat: 'SERVICES', unit: 'หน่วย', base: 65, elast: 0.38, origin: 'SERVICE', storage: 'GENERAL', weight: 0.1, hhDemand: 0.7, indDemand: 1.6 },
  { id: 'com_srv_security', nameTh: 'บริการรักษาความปลอดภัยและคุ้มกันสินค้า', cat: 'SERVICES', unit: 'หน่วย', base: 130, elast: 0.44, origin: 'SERVICE', storage: 'GENERAL', weight: 0.1, hhDemand: 0.3, indDemand: 1.5 },
  { id: 'com_srv_hospitality', nameTh: 'บริการอาหาร โรงแรม และที่พักเดินทาง', cat: 'SERVICES', unit: 'หน่วย', base: 85, elast: 0.52, origin: 'SERVICE', storage: 'GENERAL', weight: 0.1, hhDemand: 0.9, indDemand: 0.8 },
  { id: 'com_srv_insurance_admin', nameTh: 'บริการประเมินความเสี่ยงและประกันภัย', cat: 'SERVICES', unit: 'หน่วย', base: 135, elast: 0.40, origin: 'SERVICE', storage: 'GENERAL', weight: 0.1, hhDemand: 0.4, indDemand: 1.4 },
];

const ISEKAI_COMMODITY_SEEDS: CommoditySeed[] = [
  // ARCANE HERBS & AGRICULTURE (12)
  { id: 'ise_moonleaf_herb', nameTh: 'สมุนไพรใบจันทร์รับมานา', cat: 'ARCANE_HERBS', unit: 'มัด', base: 52, elast: 0.50, origin: 'ARCANE_HARVEST', storage: 'DRY', weight: 0.7, shelf: 14, hhDemand: 0.5, indDemand: 2.0 },
  { id: 'ise_sunbloom_petal', nameTh: 'กลีบดอกสุริยันฟื้นฟู', cat: 'ARCANE_HERBS', unit: 'ห่อ', base: 68, elast: 0.54, origin: 'ARCANE_HARVEST', storage: 'DRY', weight: 0.5, shelf: 12, hhDemand: 0.4, indDemand: 1.8 },
  { id: 'ise_frost_moss', nameTh: 'มอสน้ำค้างแข็งรักษาความเย็น', cat: 'ARCANE_HERBS', unit: 'ลัง', base: 58, elast: 0.48, origin: 'ARCANE_HARVEST', storage: 'COLD', weight: 0.9, shelf: 8, hhDemand: 0.3, indDemand: 1.7 },
  { id: 'ise_aether_root', nameTh: 'รากอีเธอร์เข้มข้น', cat: 'ARCANE_HERBS', unit: 'กก.', base: 95, elast: 0.56, origin: 'ARCANE_HARVEST', storage: 'DRY', weight: 0.8, shelf: 18, hhDemand: 0.2, indDemand: 1.9 },
  { id: 'ise_vital_wheat', nameTh: 'ข้าวสาลีพลังชีวิตปลูกด้วยรูน', cat: 'ARCANE_HERBS', unit: 'กระสอบ', base: 44, elast: 0.40, origin: 'AGRICULTURE', storage: 'DRY', weight: 1.8, shelf: 18, hhDemand: 1.2, indDemand: 1.4 },
  { id: 'ise_silver_sap', nameTh: 'ยางไม้เงินบริสุทธิ์', cat: 'ARCANE_HERBS', unit: 'ขวด', base: 76, elast: 0.52, origin: 'ARCANE_HARVEST', storage: 'ARCANE_SEAL', weight: 0.9, shelf: 24, hhDemand: 0.2, indDemand: 1.6 },
  { id: 'ise_whisper_reed', nameTh: 'ต้นกกเสียงกระซิบทำกระดาษรูน', cat: 'ARCANE_HERBS', unit: 'มัด', base: 48, elast: 0.44, origin: 'AGRICULTURE', storage: 'DRY', weight: 1.2, hhDemand: 0.1, indDemand: 2.1 },
  { id: 'ise_ember_pepper', nameTh: 'พริกเพลิงอุ่นร่างกาย', cat: 'ARCANE_HERBS', unit: 'หีบ', base: 62, elast: 0.50, origin: 'AGRICULTURE', storage: 'DRY', weight: 0.8, shelf: 18, hhDemand: 0.5, indDemand: 1.2 },
  { id: 'ise_dew_nectar', nameTh: 'น้ำหวานหยาดน้ำค้างเวท', cat: 'ARCANE_HERBS', unit: 'ขวด', base: 88, elast: 0.58, origin: 'ARCANE_HARVEST', storage: 'COLD', weight: 0.7, shelf: 10, hhDemand: 0.3, indDemand: 1.5 },
  { id: 'ise_shadow_mushroom', nameTh: 'เห็ดเงาสำหรับหมึกเวท', cat: 'ARCANE_HERBS', unit: 'ลัง', base: 72, elast: 0.52, origin: 'ARCANE_HARVEST', storage: 'COLD', weight: 0.8, shelf: 6, hhDemand: 0.1, indDemand: 1.7 },
  { id: 'ise_mana_compost', nameTh: 'ปุ๋ยมานาฟื้นฟูดินเกษตร', cat: 'ARCANE_HERBS', unit: 'กระสอบ', base: 64, elast: 0.46, origin: 'MANUFACTURED', storage: 'DRY', weight: 2.0, hhDemand: 0.1, indDemand: 2.0 },
  { id: 'ise_purifying_moss', nameTh: 'สาหร่ายชำระล้างน้ำเวท', cat: 'ARCANE_HERBS', unit: 'ลัง', base: 54, elast: 0.44, origin: 'AGRICULTURE', storage: 'COLD', weight: 1.0, shelf: 8, hhDemand: 0.4, indDemand: 1.6 },
  // ARCANE ORES & MANA CRYSTALS (16)
  { id: 'ise_mithril_ore', nameTh: 'แร่มิธริลดิบ', cat: 'ARCANE_ORES', unit: 'ตัน', base: 180, elast: 0.60, origin: 'EXTRACTION', storage: 'GENERAL', weight: 3.5, hhDemand: 0.0, indDemand: 2.5 },
  { id: 'ise_mithril_ingot', nameTh: 'แท่งมิธริลบริสุทธิ์', cat: 'ARCANE_ORES', unit: 'แท่ง', base: 340, elast: 0.62, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 2.2, hhDemand: 0.05, indDemand: 2.4 },
  { id: 'ise_orichalcum_ore', nameTh: 'แร่โอริคัลคุมดิบ', cat: 'ARCANE_ORES', unit: 'ตัน', base: 290, elast: 0.65, origin: 'EXTRACTION', storage: 'ARCANE_SEAL', weight: 3.8, hhDemand: 0.0, indDemand: 1.9, eraMin: 2 },
  { id: 'ise_orichalcum_alloy', nameTh: 'โลหะผสมโอริคัลคุมสื่อมานา', cat: 'ARCANE_ORES', unit: 'แท่ง', base: 520, elast: 0.66, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 2.4, hhDemand: 0.02, indDemand: 1.8, eraMin: 2 },
  { id: 'ise_star_iron', nameTh: 'เหล็กดาราหลอมรูน', cat: 'ARCANE_ORES', unit: 'แท่ง', base: 210, elast: 0.56, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 2.6, hhDemand: 0.05, indDemand: 2.1 },
  { id: 'ise_arcane_silver', nameTh: 'เงินเวทนำวงจรอาคม', cat: 'ARCANE_ORES', unit: 'แท่ง', base: 145, elast: 0.52, origin: 'EXTRACTION', storage: 'DRY', weight: 2.0, hhDemand: 0.1, indDemand: 2.3 },
  { id: 'ise_obsidian_shard', nameTh: 'เศษหินออบซิเดียนกักเก็บเวท', cat: 'ARCANE_ORES', unit: 'ลัง', base: 115, elast: 0.50, origin: 'EXTRACTION', storage: 'GENERAL', weight: 2.8, hhDemand: 0.05, indDemand: 1.8 },
  { id: 'ise_runestone_slab', nameTh: 'แผ่นศิลาจารึกรูนดิบ', cat: 'ARCANE_ORES', unit: 'แผ่น', base: 88, elast: 0.48, origin: 'EXTRACTION', storage: 'GENERAL', weight: 3.2, hhDemand: 0.1, indDemand: 2.2 },
  { id: 'ise_raw_mana_crystal', nameTh: 'ผลึกมานาธรรมชาติ', cat: 'MANA_CRYSTALS', unit: 'ก้อน', base: 125, elast: 0.58, origin: 'EXTRACTION', storage: 'ARCANE_SEAL', weight: 1.2, hhDemand: 0.3, indDemand: 3.0 },
  { id: 'ise_refined_mana_crystal', nameTh: 'ผลึกมานาเจียระไนมาตรฐาน', cat: 'MANA_CRYSTALS', unit: 'ก้อน', base: 220, elast: 0.56, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 1.0, hhDemand: 0.4, indDemand: 2.8 },
  { id: 'ise_mana_battery_cell', nameTh: 'เซลล์เก็บประจุมานาหมุนเวียน', cat: 'MANA_CRYSTALS', unit: 'เซลล์', base: 310, elast: 0.55, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 1.3, hhDemand: 0.3, indDemand: 2.5, eraMin: 2 },
  { id: 'ise_crystal_dust', nameTh: 'ผงผลึกมานาละเอียด', cat: 'MANA_CRYSTALS', unit: 'ขวด', base: 82, elast: 0.50, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 0.6, hhDemand: 0.3, indDemand: 2.2 },
  { id: 'ise_resonance_quartz', nameTh: 'ควอตซ์ก้องสะท้อนการสื่อสาร', cat: 'MANA_CRYSTALS', unit: 'ชุด', base: 240, elast: 0.58, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 0.9, hhDemand: 0.1, indDemand: 1.9, eraMin: 2 },
  { id: 'ise_elemental_prism', nameTh: 'ปริซึมแยกธาตุเวทมนตร์', cat: 'MANA_CRYSTALS', unit: 'ชิ้น', base: 295, elast: 0.60, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 0.8, hhDemand: 0.08, indDemand: 1.7, eraMin: 2 },
  { id: 'ise_recycled_crystal', nameTh: 'ผลึกมานาผ่านการฟื้นฟูซ้ำ', cat: 'MANA_CRYSTALS', unit: 'ก้อน', base: 155, elast: 0.46, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 1.0, hhDemand: 0.3, indDemand: 2.1 },
  { id: 'ise_leyline_capacitor', nameTh: 'ตัวเก็บประจุสายธารมานา', cat: 'MANA_CRYSTALS', unit: 'หน่วย', base: 460, elast: 0.60, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 3.0, hhDemand: 0.05, indDemand: 1.6, eraMin: 3 },
  // RUNIC MATERIALS & GRIMOIRES (14)
  { id: 'ise_rune_parchment', nameTh: 'กระดาษหนังอาคมมาตรฐาน', cat: 'RUNIC_MATERIALS', unit: 'ปึก', base: 74, elast: 0.46, origin: 'MANUFACTURED', storage: 'DRY', weight: 0.9, hhDemand: 0.3, indDemand: 2.2 },
  { id: 'ise_mana_ink', nameTh: 'หมึกสื่อมานาเข้มข้น', cat: 'RUNIC_MATERIALS', unit: 'ขวด', base: 84, elast: 0.48, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 0.6, shelf: 24, hhDemand: 0.3, indDemand: 2.2 },
  { id: 'ise_enchanted_thread', nameTh: 'ด้ายถักทออาคม', cat: 'RUNIC_MATERIALS', unit: 'ม้วน', base: 92, elast: 0.50, origin: 'MANUFACTURED', storage: 'DRY', weight: 0.5, hhDemand: 0.2, indDemand: 1.9 },
  { id: 'ise_rune_circuit_plate', nameTh: 'แผ่นวงจรรูนสำเร็จรูป', cat: 'RUNIC_MATERIALS', unit: 'แผ่น', base: 190, elast: 0.54, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 1.1, hhDemand: 0.1, indDemand: 2.3, eraMin: 2 },
  { id: 'ise_ward_anchor', nameTh: 'หมุดยึดเขตแดนป้องกัน', cat: 'RUNIC_MATERIALS', unit: 'ชุด', base: 230, elast: 0.54, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 2.2, hhDemand: 0.1, indDemand: 1.6 },
  { id: 'ise_mana_conduit_pipe', nameTh: 'ท่อส่งกระแสมานาแรงดันต่ำ', cat: 'RUNIC_MATERIALS', unit: 'ท่อน', base: 175, elast: 0.50, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 2.5, hhDemand: 0.1, indDemand: 2.0, eraMin: 2 },
  { id: 'ise_seal_wax', nameTh: 'ขี้ผึ้งผนึกความปลอดภัยเวท', cat: 'RUNIC_MATERIALS', unit: 'กล่อง', base: 46, elast: 0.40, origin: 'MANUFACTURED', storage: 'DRY', weight: 0.7, hhDemand: 0.3, indDemand: 1.5 },
  { id: 'ise_novice_grimoire', nameTh: 'ตำราเวทมนตร์เบื้องต้น', cat: 'GRIMOIRES', unit: 'เล่ม', base: 150, elast: 0.48, origin: 'MANUFACTURED', storage: 'DRY', weight: 0.9, hhDemand: 0.5, indDemand: 1.2 },
  { id: 'ise_artisan_rune_manual', nameTh: 'คู่มือช่างรูนและวงจรเวท', cat: 'GRIMOIRES', unit: 'เล่ม', base: 240, elast: 0.52, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.0, hhDemand: 0.2, indDemand: 1.5 },
  { id: 'ise_alchemy_codex', nameTh: 'ตำราปรุงยาและสารสกัดมาตรฐาน', cat: 'GRIMOIRES', unit: 'เล่ม', base: 260, elast: 0.54, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.0, hhDemand: 0.2, indDemand: 1.4 },
  { id: 'ise_healing_treatise', nameTh: 'คัมภีร์เวชศาสตร์เวทมนตร์', cat: 'GRIMOIRES', unit: 'เล่ม', base: 290, elast: 0.50, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.1, hhDemand: 0.2, indDemand: 1.3 },
  { id: 'ise_scroll_light', nameTh: 'ม้วนคาถาแสงสว่างและนำทาง', cat: 'GRIMOIRES', unit: 'ม้วน', base: 64, elast: 0.44, origin: 'MANUFACTURED', storage: 'DRY', weight: 0.3, hhDemand: 0.7, indDemand: 1.1 },
  { id: 'ise_scroll_barrier', nameTh: 'ม้วนคาถาเกราะป้องกันภัย', cat: 'GRIMOIRES', unit: 'ม้วน', base: 135, elast: 0.52, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 0.3, hhDemand: 0.4, indDemand: 1.3 },
  { id: 'ise_scroll_purify', nameTh: 'ม้วนคาถาชำระล้างพิษและโรค', cat: 'GRIMOIRES', unit: 'ม้วน', base: 145, elast: 0.46, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 0.3, hhDemand: 0.5, indDemand: 1.2 },
  // ALCHEMY PRODUCTS (12)
  { id: 'ise_hp_potion_std', nameTh: 'น้ำยาฟื้นฟูพลังชีวิตมาตรฐาน', cat: 'ALCHEMY_PRODUCTS', unit: 'ขวด', base: 85, elast: 0.42, origin: 'MANUFACTURED', storage: 'COLD', weight: 0.5, shelf: 18, hhDemand: 1.1, indDemand: 1.4 },
  { id: 'ise_hp_potion_fine', nameTh: 'น้ำยาฟื้นฟูเข้มข้นระดับสูง', cat: 'ALCHEMY_PRODUCTS', unit: 'ขวด', base: 210, elast: 0.54, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 0.5, shelf: 24, hhDemand: 0.4, indDemand: 1.2 },
  { id: 'ise_mana_tonic', nameTh: 'ยาฟื้นฟูมานาสมดุล', cat: 'ALCHEMY_PRODUCTS', unit: 'ขวด', base: 115, elast: 0.48, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 0.5, shelf: 18, hhDemand: 0.6, indDemand: 1.6 },
  { id: 'ise_antidote_elixir', nameTh: 'ยาถอนพิษและป้องกันโรคระบาด', cat: 'ALCHEMY_PRODUCTS', unit: 'ขวด', base: 105, elast: 0.36, origin: 'MANUFACTURED', storage: 'DRY', weight: 0.4, shelf: 24, hhDemand: 0.8, indDemand: 1.3 },
  { id: 'ise_stamina_draught', nameTh: 'น้ำยาเสริมความทนทานแรงงาน', cat: 'ALCHEMY_PRODUCTS', unit: 'ขวด', base: 72, elast: 0.44, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 0.5, shelf: 12, hhDemand: 0.7, indDemand: 1.5 },
  { id: 'ise_frost_salve', nameTh: 'ขี้ผึ้งเย็นรักษาแผลไฟไหม้', cat: 'ALCHEMY_PRODUCTS', unit: 'กระปุก', base: 68, elast: 0.40, origin: 'MANUFACTURED', storage: 'COLD', weight: 0.4, shelf: 14, hhDemand: 0.6, indDemand: 1.0 },
  { id: 'ise_alchemical_solvent', nameTh: 'ตัวทำละลายเล่นแร่แปรธาตุ', cat: 'ALCHEMY_PRODUCTS', unit: 'ขวด', base: 94, elast: 0.48, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 0.8, hhDemand: 0.1, indDemand: 2.0 },
  { id: 'ise_transmutation_flux', nameTh: 'ผงเร่งปฏิกิริยาหลอมโลหะเวท', cat: 'ALCHEMY_PRODUCTS', unit: 'กล่อง', base: 130, elast: 0.52, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.0, hhDemand: 0.05, indDemand: 1.9 },
  { id: 'ise_preservation_oil', nameTh: 'น้ำมันอาคมถนอมอาหารและสมุนไพร', cat: 'ALCHEMY_PRODUCTS', unit: 'ขวด', base: 78, elast: 0.42, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 0.7, shelf: 24, hhDemand: 0.6, indDemand: 1.6 },
  { id: 'ise_clarity_incense', nameTh: 'ธูปสมุนไพรช่วยสมาธิการวิจัย', cat: 'ALCHEMY_PRODUCTS', unit: 'กล่อง', base: 66, elast: 0.48, origin: 'MANUFACTURED', storage: 'DRY', weight: 0.5, hhDemand: 0.5, indDemand: 1.1 },
  { id: 'ise_soil_revitalizer', nameTh: 'น้ำยาฟื้นฟูดินเสื่อมโทรม', cat: 'ALCHEMY_PRODUCTS', unit: 'ถัง', base: 112, elast: 0.46, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 1.8, hhDemand: 0.2, indDemand: 1.8 },
  { id: 'ise_healing_poultice', nameTh: 'ผ้าพันแผลชุบสมุนไพรเวท', cat: 'ALCHEMY_PRODUCTS', unit: 'ชุด', base: 56, elast: 0.36, origin: 'MANUFACTURED', storage: 'DRY', weight: 0.4, shelf: 18, hhDemand: 0.9, indDemand: 1.2 },
  // ARCANE EQUIPMENT & WEAPONS (26)
  { id: 'ise_mana_lantern', nameTh: 'โคมไฟมานาประหยัดพลังงาน', cat: 'ARCANE_EQUIPMENT', unit: 'ดวง', base: 125, elast: 0.45, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.0, hhDemand: 0.8, indDemand: 1.5 },
  { id: 'ise_rune_water_filter', nameTh: 'เครื่องกรองน้ำวงจรรูน', cat: 'ARCANE_EQUIPMENT', unit: 'เครื่อง', base: 185, elast: 0.44, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.8, hhDemand: 0.7, indDemand: 1.4 },
  { id: 'ise_cold_storage_box', nameTh: 'หีบแช่เย็นรูนสำหรับครัวเรือนและค้าขาย', cat: 'ARCANE_EQUIPMENT', unit: 'หีบ', base: 240, elast: 0.48, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 3.0, hhDemand: 0.5, indDemand: 1.6 },
  { id: 'ise_rune_plow', nameTh: 'ผาลไถจารึกรูนลดแรงงาน', cat: 'ARCANE_EQUIPMENT', unit: 'ชุด', base: 260, elast: 0.46, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 3.5, hhDemand: 0.2, indDemand: 1.7 },
  { id: 'ise_crystal_telegraph', nameTh: 'เครื่องส่งโทรเลขผลึกมานา', cat: 'ARCANE_EQUIPMENT', unit: 'เครื่อง', base: 420, elast: 0.55, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 2.0, hhDemand: 0.1, indDemand: 1.8, eraMin: 2 },
  { id: 'ise_mana_meter', nameTh: 'มาตรวัดความหนาแน่นมานา', cat: 'ARCANE_EQUIPMENT', unit: 'เครื่อง', base: 210, elast: 0.50, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.0, hhDemand: 0.1, indDemand: 1.9 },
  { id: 'ise_enchanted_robe', nameTh: 'เสื้อคลุมทอเส้นใยต้านเวท', cat: 'ARCANE_EQUIPMENT', unit: 'ชุด', base: 280, elast: 0.56, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.2, hhDemand: 0.4, indDemand: 1.0 },
  { id: 'ise_protective_amulet', nameTh: 'เครื่องรางป้องกันภัยพื้นฐาน', cat: 'ARCANE_EQUIPMENT', unit: 'ชิ้น', base: 165, elast: 0.52, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 0.2, hhDemand: 0.6, indDemand: 0.9 },
  { id: 'ise_levitation_sled', nameTh: 'เลื่อนขนส่งพยุงแรงเวท', cat: 'ARCANE_EQUIPMENT', unit: 'คัน', base: 480, elast: 0.56, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 5.0, hhDemand: 0.08, indDemand: 1.7, eraMin: 2 },
  { id: 'ise_golem_core_basic', nameTh: 'แกนควบคุมโกเลมงานโยธา', cat: 'ARCANE_EQUIPMENT', unit: 'แกน', base: 640, elast: 0.60, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 2.5, hhDemand: 0.02, indDemand: 1.5, eraMin: 3 },
  { id: 'ise_arcane_furnace', nameTh: 'เตาหลอมพลังมานาควบคุมอุณหภูมิ', cat: 'ARCANE_EQUIPMENT', unit: 'ชุด', base: 540, elast: 0.54, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 6.5, hhDemand: 0.02, indDemand: 1.6, eraMin: 2 },
  { id: 'ise_healing_cradle', nameTh: 'เตียงฟื้นฟูวงจรเวทประจำคลินิก', cat: 'ARCANE_EQUIPMENT', unit: 'ชุด', base: 590, elast: 0.52, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 5.5, hhDemand: 0.05, indDemand: 1.4, eraMin: 2 },
  { id: 'ise_spatial_pouch_small', nameTh: 'กระเป๋ามิติขนาดเล็กสำหรับพ่อค้า', cat: 'ARCANE_EQUIPMENT', unit: 'ใบ', base: 490, elast: 0.64, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 0.4, hhDemand: 0.15, indDemand: 1.3, eraMin: 2 },
  { id: 'ise_weather_vane_rune', nameTh: 'เสาพยากรณ์อากาศจารึกรูน', cat: 'ARCANE_EQUIPMENT', unit: 'ชุด', base: 310, elast: 0.48, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 3.0, hhDemand: 0.1, indDemand: 1.3 },
  { id: 'ise_mana_pump', nameTh: 'เครื่องสูบน้ำขับเคลื่อนด้วยผลึกมานา', cat: 'ARCANE_EQUIPMENT', unit: 'ชุด', base: 360, elast: 0.50, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 4.0, hhDemand: 0.1, indDemand: 1.6, eraMin: 2 },
  { id: 'ise_airship_ballast', nameTh: 'ชุดพยุงแรงลอยตัวเรือเหาะเวท', cat: 'ARCANE_EQUIPMENT', unit: 'ชุด', base: 820, elast: 0.62, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 6.0, hhDemand: 0.01, indDemand: 1.2, eraMin: 4 },
  { id: 'ise_iron_rune_sword', nameTh: 'ดาบเหล็กกล้าจารึกรูนพื้นฐาน', cat: 'ARCANE_WEAPONS', unit: 'เล่ม', base: 240, elast: 0.54, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.6, hhDemand: 0.3, indDemand: 1.2 },
  { id: 'ise_mithril_blade', nameTh: 'ดาบมิธริลเสริมกระแสมานา', cat: 'ARCANE_WEAPONS', unit: 'เล่ม', base: 620, elast: 0.64, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 1.3, hhDemand: 0.1, indDemand: 1.1, eraMin: 2 },
  { id: 'ise_apprentice_staff', nameTh: 'คทาเวทไม้แก่นมานาสำหรับนักศึกษา', cat: 'ARCANE_WEAPONS', unit: 'ด้าม', base: 195, elast: 0.50, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.1, hhDemand: 0.4, indDemand: 1.2 },
  { id: 'ise_crystal_staff', nameTh: 'คทาผลึกประสานธาตุระดับสูง', cat: 'ARCANE_WEAPONS', unit: 'ด้าม', base: 540, elast: 0.62, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 1.2, hhDemand: 0.12, indDemand: 1.0, eraMin: 2 },
  { id: 'ise_rune_bow', nameTh: 'คันธนูเสริมแรงดึงรูน', cat: 'ARCANE_WEAPONS', unit: 'คัน', base: 270, elast: 0.54, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.2, hhDemand: 0.25, indDemand: 1.0 },
  { id: 'ise_ward_shield', nameTh: 'โล่โลหะผสมกระจายแรงปะทะเวท', cat: 'ARCANE_WEAPONS', unit: 'อัน', base: 310, elast: 0.54, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 2.4, hhDemand: 0.2, indDemand: 1.1 },
  { id: 'ise_mithril_armor', nameTh: 'ชุดเกราะเบามิธริลสำหรับนักผจญภัย', cat: 'ARCANE_WEAPONS', unit: 'ชุด', base: 690, elast: 0.64, origin: 'MANUFACTURED', storage: 'DRY', weight: 3.2, hhDemand: 0.08, indDemand: 0.9, eraMin: 2 },
  { id: 'ise_beast_repellent_beacon', nameTh: 'เสาแสงไล่มอนสเตอร์สำหรับคาราวาน', cat: 'ARCANE_WEAPONS', unit: 'ชุด', base: 230, elast: 0.48, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 2.0, hhDemand: 0.2, indDemand: 1.6 },
  { id: 'ise_mana_arrow_quiver', nameTh: 'ซองลูกธนูปลายผลึกมานา', cat: 'ARCANE_WEAPONS', unit: 'ชุด', base: 110, elast: 0.48, origin: 'MANUFACTURED', storage: 'DRY', weight: 0.9, hhDemand: 0.3, indDemand: 1.2 },
  { id: 'ise_arcane_focus_ring', nameTh: 'แหวนปรับเสถียรภาพการร่ายเวท', cat: 'ARCANE_WEAPONS', unit: 'วง', base: 340, elast: 0.60, origin: 'MANUFACTURED', storage: 'ARCANE_SEAL', weight: 0.1, hhDemand: 0.2, indDemand: 0.9 },
];

const HUNTER_COMMODITY_SEEDS: CommoditySeed[] = [
  // GATE MATERIALS (16 — ALL STRICTLY requiresPostFirstGate: true!)
  { id: 'hun_raw_gate_ore', nameTh: 'แร่ต่างมิติจากเกตระดับต้น', cat: 'GATE_MATERIALS', unit: 'กก.', base: 220, elast: 0.62, origin: 'GATE_DROP', storage: 'CONTAINMENT', weight: 2.2, hhDemand: 0.0, indDemand: 2.8, eraMin: 2, postGate: true },
  { id: 'hun_gate_chitin', nameTh: 'เปลือกแข็งอสูรต่างมิติ', cat: 'GATE_MATERIALS', unit: 'แผ่น', base: 195, elast: 0.58, origin: 'GATE_DROP', storage: 'CONTAINMENT', weight: 1.6, hhDemand: 0.0, indDemand: 2.4, eraMin: 2, postGate: true },
  { id: 'hun_dimensional_alloy', nameTh: 'โลหะผสมต่างมิติทนแรงเฉือนสูง', cat: 'GATE_MATERIALS', unit: 'แท่ง', base: 460, elast: 0.60, origin: 'MANUFACTURED', storage: 'CONTAINMENT', weight: 2.0, hhDemand: 0.0, indDemand: 2.6, eraMin: 2, postGate: true },
  { id: 'hun_rift_fiber', nameTh: 'เส้นใยยืดหยุ่นจากมิติรอยแยก', cat: 'GATE_MATERIALS', unit: 'ม้วน', base: 265, elast: 0.58, origin: 'MANUFACTURED', storage: 'CONTAINMENT', weight: 0.9, hhDemand: 0.0, indDemand: 2.2, eraMin: 2, postGate: true },
  { id: 'hun_monster_sinew', nameTh: 'เอ็นอสูรแรงดึงสูง', cat: 'GATE_MATERIALS', unit: 'ชุด', base: 175, elast: 0.54, origin: 'GATE_DROP', storage: 'COLD', weight: 0.8, shelf: 18, hhDemand: 0.0, indDemand: 1.9, eraMin: 2, postGate: true },
  { id: 'hun_mana_infused_polymer', nameTh: 'พอลิเมอร์ผสานพลังงานต่างมิติ', cat: 'GATE_MATERIALS', unit: 'ลัง', base: 310, elast: 0.56, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.5, hhDemand: 0.05, indDemand: 2.3, eraMin: 3, postGate: true },
  { id: 'hun_rift_ceramic', nameTh: 'เซรามิกกันความร้อนระดับเกต', cat: 'GATE_MATERIALS', unit: 'แผ่น', base: 340, elast: 0.56, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.8, hhDemand: 0.0, indDemand: 2.0, eraMin: 3, postGate: true },
  { id: 'hun_bio_extract', nameTh: 'สารสกัดชีวภาพจากเกต', cat: 'GATE_MATERIALS', unit: 'หลอด', base: 280, elast: 0.58, origin: 'GATE_DROP', storage: 'COLD', weight: 0.4, shelf: 12, hhDemand: 0.0, indDemand: 2.1, eraMin: 2, postGate: true },
  { id: 'hun_gate_mineral_slurry', nameTh: 'สารละลายแร่เกตสำหรับเคลือบผิว', cat: 'GATE_MATERIALS', unit: 'ถัง', base: 240, elast: 0.52, origin: 'MANUFACTURED', storage: 'CONTAINMENT', weight: 2.4, hhDemand: 0.0, indDemand: 1.8, eraMin: 2, postGate: true },
  { id: 'hun_carbon_rift_mesh', nameTh: 'แผ่นตาข่ายคาร์บอน-รอยแยก', cat: 'GATE_MATERIALS', unit: 'แผ่น', base: 420, elast: 0.60, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.2, hhDemand: 0.0, indDemand: 2.0, eraMin: 3, postGate: true },
  { id: 'hun_aether_coolant', nameTh: 'น้ำยาหล่อเย็นระบบพลังงานมิติ', cat: 'GATE_MATERIALS', unit: 'ถัง', base: 260, elast: 0.50, origin: 'MANUFACTURED', storage: 'CONTAINMENT', weight: 2.0, hhDemand: 0.0, indDemand: 2.1, eraMin: 3, postGate: true },
  { id: 'hun_shield_laminate', nameTh: 'แผ่นลามิเนตดูดซับแรงกระแทก', cat: 'GATE_MATERIALS', unit: 'แผ่น', base: 380, elast: 0.56, origin: 'MANUFACTURED', storage: 'DRY', weight: 2.0, hhDemand: 0.0, indDemand: 1.9, eraMin: 3, postGate: true },
  { id: 'hun_neutralizer_foam', nameTh: 'โฟมลดการปนเปื้อนพลังงานเกต', cat: 'GATE_MATERIALS', unit: 'ถัง', base: 190, elast: 0.46, origin: 'MANUFACTURED', storage: 'CONTAINMENT', weight: 1.8, hhDemand: 0.1, indDemand: 2.0, eraMin: 2, postGate: true },
  { id: 'hun_abyssal_catalyst', nameTh: 'ตัวเร่งปฏิกิริยาแร่ลึก', cat: 'GATE_MATERIALS', unit: 'กล่อง', base: 510, elast: 0.64, origin: 'GATE_DROP', storage: 'CONTAINMENT', weight: 0.8, hhDemand: 0.0, indDemand: 1.6, eraMin: 3, postGate: true, restricted: true },
  { id: 'hun_recycled_gate_scrap', nameTh: 'เศษโลหะเกตรีไซเคิล', cat: 'GATE_MATERIALS', unit: 'กก.', base: 145, elast: 0.48, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 2.0, hhDemand: 0.0, indDemand: 2.1, eraMin: 2, postGate: true },
  { id: 'hun_containment_seal', nameTh: 'ซีลกักเก็บสารพลังงานต่างมิติ', cat: 'GATE_MATERIALS', unit: 'ชุด', base: 215, elast: 0.48, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.0, hhDemand: 0.0, indDemand: 2.2, eraMin: 2, postGate: true },
  // DIMENSIONAL CORES (12)
  { id: 'hun_core_e_rank', nameTh: 'ผลึกพลังงานเกตระดับ E', cat: 'DIMENSIONAL_CORES', unit: 'เม็ด', base: 160, elast: 0.55, origin: 'GATE_DROP', storage: 'CONTAINMENT', weight: 0.3, hhDemand: 0.1, indDemand: 3.0, eraMin: 2, postGate: true },
  { id: 'hun_core_d_rank', nameTh: 'ผลึกพลังงานเกตระดับ D', cat: 'DIMENSIONAL_CORES', unit: 'เม็ด', base: 340, elast: 0.58, origin: 'GATE_DROP', storage: 'CONTAINMENT', weight: 0.4, hhDemand: 0.05, indDemand: 2.6, eraMin: 2, postGate: true },
  { id: 'hun_core_c_rank', nameTh: 'ผลึกพลังงานเกตระดับ C', cat: 'DIMENSIONAL_CORES', unit: 'เม็ด', base: 720, elast: 0.62, origin: 'GATE_DROP', storage: 'CONTAINMENT', weight: 0.5, hhDemand: 0.02, indDemand: 2.2, eraMin: 2, postGate: true },
  { id: 'hun_core_b_rank', nameTh: 'ผลึกพลังงานเกตระดับ B', cat: 'DIMENSIONAL_CORES', unit: 'เม็ด', base: 1450, elast: 0.66, origin: 'GATE_DROP', storage: 'CONTAINMENT', weight: 0.6, hhDemand: 0.0, indDemand: 1.6, eraMin: 3, postGate: true, restricted: true },
  { id: 'hun_core_a_rank', nameTh: 'ผลึกพลังงานเกตระดับ A', cat: 'DIMENSIONAL_CORES', unit: 'เม็ด', base: 2900, elast: 0.70, origin: 'GATE_DROP', storage: 'CONTAINMENT', weight: 0.8, hhDemand: 0.0, indDemand: 1.2, eraMin: 4, postGate: true, restricted: true },
  { id: 'hun_stabilized_power_cell', nameTh: 'เซลล์พลังงานมิติเสถียร', cat: 'DIMENSIONAL_CORES', unit: 'เซลล์', base: 480, elast: 0.54, origin: 'MANUFACTURED', storage: 'CONTAINMENT', weight: 1.2, hhDemand: 0.2, indDemand: 2.7, eraMin: 3, postGate: true },
  { id: 'hun_micro_core_battery', nameTh: 'แบตเตอรี่ไมโครคอร์พลเรือน', cat: 'DIMENSIONAL_CORES', unit: 'ก้อน', base: 290, elast: 0.48, origin: 'MANUFACTURED', storage: 'DRY', weight: 0.5, hhDemand: 0.6, indDemand: 2.2, eraMin: 3, postGate: true },
  { id: 'hun_grid_core_module', nameTh: 'โมดูลโรงไฟฟ้าพลังงานต่างมิติ', cat: 'DIMENSIONAL_CORES', unit: 'โมดูล', base: 1650, elast: 0.58, origin: 'MANUFACTURED', storage: 'CONTAINMENT', weight: 6.0, hhDemand: 0.0, indDemand: 1.5, eraMin: 4, postGate: true },
  { id: 'hun_core_capacitor', nameTh: 'ตัวเก็บประจุพลังงานความหนาแน่นสูง', cat: 'DIMENSIONAL_CORES', unit: 'หน่วย', base: 520, elast: 0.56, origin: 'MANUFACTURED', storage: 'CONTAINMENT', weight: 1.5, hhDemand: 0.05, indDemand: 2.0, eraMin: 3, postGate: true },
  { id: 'hun_core_inverter', nameTh: 'อินเวอร์เตอร์แปลงพลังงานมิติสู่ไฟฟ้า', cat: 'DIMENSIONAL_CORES', unit: 'เครื่อง', base: 640, elast: 0.54, origin: 'MANUFACTURED', storage: 'DRY', weight: 2.4, hhDemand: 0.1, indDemand: 1.9, eraMin: 3, postGate: true },
  { id: 'hun_depleted_core_shell', nameTh: 'เปลือกผลึกใช้แล้วสำหรับรีไซเคิล', cat: 'DIMENSIONAL_CORES', unit: 'กล่อง', base: 95, elast: 0.42, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 1.0, hhDemand: 0.0, indDemand: 1.8, eraMin: 2, postGate: true },
  { id: 'hun_harmonic_resonator', nameTh: 'ตัวปรับความถี่พลังงานเกต', cat: 'DIMENSIONAL_CORES', unit: 'ชุด', base: 780, elast: 0.60, origin: 'MANUFACTURED', storage: 'CONTAINMENT', weight: 1.8, hhDemand: 0.0, indDemand: 1.5, eraMin: 4, postGate: true },
  // SENSOR TECH (12)
  { id: 'hun_gate_wave_sensor', nameTh: 'เซนเซอร์ตรวจจับคลื่นเกตเบื้องต้น', cat: 'SENSOR_TECH', unit: 'เครื่อง', base: 420, elast: 0.52, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.4, hhDemand: 0.1, indDemand: 2.3, eraMin: 2, postGate: true },
  { id: 'hun_rank_scanner', nameTh: 'เครื่องวัดระดับพลังงานผู้ตื่นพลัง', cat: 'SENSOR_TECH', unit: 'เครื่อง', base: 560, elast: 0.54, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.6, hhDemand: 0.05, indDemand: 2.0, eraMin: 2, postGate: true },
  { id: 'hun_break_early_warning', nameTh: 'ระบบเตือนภัย Gate Break ล่วงหน้า', cat: 'SENSOR_TECH', unit: 'ชุด', base: 980, elast: 0.56, origin: 'MANUFACTURED', storage: 'DRY', weight: 3.5, hhDemand: 0.05, indDemand: 1.8, eraMin: 3, postGate: true },
  { id: 'hun_tactical_hud_visor', nameTh: 'แว่นแสดงข้อมูลสนามรบฮันเตอร์', cat: 'SENSOR_TECH', unit: 'ชุด', base: 640, elast: 0.58, origin: 'MANUFACTURED', storage: 'DRY', weight: 0.6, hhDemand: 0.1, indDemand: 1.6, eraMin: 3, postGate: true },
  { id: 'hun_bio_telemetry_band', nameTh: 'สายรัดวัดสัญญาณชีพในเกต', cat: 'SENSOR_TECH', unit: 'ชิ้น', base: 240, elast: 0.46, origin: 'MANUFACTURED', storage: 'DRY', weight: 0.2, hhDemand: 0.4, indDemand: 2.0, eraMin: 2, postGate: true },
  { id: 'hun_rift_mapper_drone', nameTh: 'โดรนสำรวจโครงสร้างภายในเกต', cat: 'SENSOR_TECH', unit: 'ลำ', base: 860, elast: 0.60, origin: 'MANUFACTURED', storage: 'DRY', weight: 2.0, hhDemand: 0.02, indDemand: 1.7, eraMin: 3, postGate: true },
  { id: 'hun_comms_relay_beacon', nameTh: 'เสาทวนสัญญาณสื่อสารทะลุมิติ', cat: 'SENSOR_TECH', unit: 'ชุด', base: 720, elast: 0.56, origin: 'MANUFACTURED', storage: 'DRY', weight: 2.5, hhDemand: 0.02, indDemand: 1.8, eraMin: 3, postGate: true },
  { id: 'hun_radiation_dosimeter', nameTh: 'เครื่องวัดปริมาณรังสีพลังงานต่างมิติ', cat: 'SENSOR_TECH', unit: 'เครื่อง', base: 210, elast: 0.44, origin: 'MANUFACTURED', storage: 'DRY', weight: 0.3, hhDemand: 0.4, indDemand: 2.1, eraMin: 2, postGate: true },
  { id: 'hun_monster_acoustic_probe', nameTh: 'โพรบตรวจจับการเคลื่อนไหวอสูร', cat: 'SENSOR_TECH', unit: 'ชุด', base: 390, elast: 0.52, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.0, hhDemand: 0.05, indDemand: 1.6, eraMin: 2, postGate: true },
  { id: 'hun_satellite_rift_link', nameTh: 'ชุดรับสัญญาณดาวเทียมเฝ้าระวังรอยแยก', cat: 'SENSOR_TECH', unit: 'ชุด', base: 1350, elast: 0.60, origin: 'MANUFACTURED', storage: 'DRY', weight: 4.0, hhDemand: 0.0, indDemand: 1.3, eraMin: 4, postGate: true },
  { id: 'hun_lab_spectrometer', nameTh: 'เครื่องวิเคราะห์สเปกตรัมแร่ต่างมิติ', cat: 'SENSOR_TECH', unit: 'เครื่อง', base: 920, elast: 0.56, origin: 'MANUFACTURED', storage: 'DRY', weight: 3.2, hhDemand: 0.0, indDemand: 1.6, eraMin: 3, postGate: true },
  { id: 'hun_evac_siren_node', nameTh: 'โหนดแจ้งเตือนอพยพพลเรือนอัตโนมัติ', cat: 'SENSOR_TECH', unit: 'ชุด', base: 380, elast: 0.44, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 2.5, hhDemand: 0.15, indDemand: 1.7, eraMin: 2, postGate: true },
  // HUNTER GEAR & MISSION SUPPORT (24)
  { id: 'hun_alloy_combat_blade', nameTh: 'ดาบยุทธวิธีโลหะผสมต่างมิติ', cat: 'HUNTER_GEAR', unit: 'เล่ม', base: 520, elast: 0.56, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.5, hhDemand: 0.1, indDemand: 1.8, eraMin: 2, postGate: true },
  { id: 'hun_kinetic_spear', nameTh: 'หอกเสริมพลังงานจลน์สำหรับฮันเตอร์', cat: 'HUNTER_GEAR', unit: 'ด้าม', base: 580, elast: 0.58, origin: 'MANUFACTURED', storage: 'DRY', weight: 2.0, hhDemand: 0.08, indDemand: 1.6, eraMin: 2, postGate: true },
  { id: 'hun_ballistic_rift_vest', nameTh: 'เสื้อเกราะใยรอยแยกกันแรงปะทะ', cat: 'HUNTER_GEAR', unit: 'ตัว', base: 640, elast: 0.56, origin: 'MANUFACTURED', storage: 'DRY', weight: 2.4, hhDemand: 0.12, indDemand: 1.9, eraMin: 2, postGate: true },
  { id: 'hun_heavy_vanguard_suit', nameTh: 'ชุดเกราะแนวหน้าต้านอสูรระดับสูง', cat: 'HUNTER_GEAR', unit: 'ชุด', base: 1280, elast: 0.64, origin: 'MANUFACTURED', storage: 'DRY', weight: 5.5, hhDemand: 0.03, indDemand: 1.3, eraMin: 3, postGate: true },
  { id: 'hun_exo_assist_frame', nameTh: 'โครงช่วยเสริมแรงสำหรับผู้ไม่ตื่นพลัง', cat: 'HUNTER_GEAR', unit: 'ชุด', base: 1120, elast: 0.58, origin: 'MANUFACTURED', storage: 'DRY', weight: 4.8, hhDemand: 0.08, indDemand: 1.6, eraMin: 3, postGate: true },
  { id: 'hun_pulse_carbine', nameTh: 'ปืนพัลส์พลังงานผลึกมิติ', cat: 'HUNTER_GEAR', unit: 'กระบอก', base: 890, elast: 0.62, origin: 'MANUFACTURED', storage: 'CONTAINMENT', weight: 2.5, hhDemand: 0.04, indDemand: 1.4, eraMin: 3, postGate: true, restricted: true },
  { id: 'hun_barrier_projector', nameTh: 'เครื่องสร้างโล่พลังงานพกพา', cat: 'HUNTER_GEAR', unit: 'ชุด', base: 760, elast: 0.58, origin: 'MANUFACTURED', storage: 'CONTAINMENT', weight: 1.8, hhDemand: 0.08, indDemand: 1.6, eraMin: 3, postGate: true },
  { id: 'hun_focus_gauntlet', nameTh: 'ถุงมือนำกระแสพลังสำหรับผู้ตื่นพลัง', cat: 'HUNTER_GEAR', unit: 'คู่', base: 490, elast: 0.54, origin: 'MANUFACTURED', storage: 'DRY', weight: 0.8, hhDemand: 0.1, indDemand: 1.5, eraMin: 2, postGate: true },
  { id: 'hun_hazmat_rift_suit', nameTh: 'ชุดป้องกันสารปนเปื้อนเกตระดับอุตสาหกรรม', cat: 'HUNTER_GEAR', unit: 'ชุด', base: 440, elast: 0.48, origin: 'MANUFACTURED', storage: 'DRY', weight: 2.2, hhDemand: 0.1, indDemand: 2.0, eraMin: 2, postGate: true },
  { id: 'hun_armored_boot_set', nameTh: 'รองเท้าบู๊ตยุทธวิธีเสริมพื้นเซรามิก', cat: 'HUNTER_GEAR', unit: 'คู่', base: 290, elast: 0.46, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.4, hhDemand: 0.2, indDemand: 1.8, eraMin: 2, postGate: true },
  { id: 'hun_grapple_rig', nameTh: 'อุปกรณ์ตะขอยิงเคลื่อนที่เร็วในดันเจี้ยน', cat: 'HUNTER_GEAR', unit: 'ชุด', base: 340, elast: 0.50, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.5, hhDemand: 0.1, indDemand: 1.5, eraMin: 2, postGate: true },
  { id: 'hun_tactical_shield_rig', nameTh: 'โล่ยุทธวิธีพับได้เสริมโลหะเกต', cat: 'HUNTER_GEAR', unit: 'อัน', base: 610, elast: 0.56, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 3.4, hhDemand: 0.06, indDemand: 1.5, eraMin: 2, postGate: true },
  { id: 'hun_trauma_nano_gel', nameTh: 'เจลสมานแผลฉุกเฉินจากสารสกัดเกต', cat: 'MISSION_SUPPORT', unit: 'ชุด', base: 240, elast: 0.40, origin: 'MANUFACTURED', storage: 'COLD', weight: 0.4, shelf: 18, hhDemand: 0.5, indDemand: 2.1, eraMin: 2, postGate: true },
  { id: 'hun_stim_recovery_pack', nameTh: 'ชุดฟื้นฟูร่างกายหลังออกภารกิจเกต', cat: 'MISSION_SUPPORT', unit: 'กล่อง', base: 185, elast: 0.42, origin: 'MANUFACTURED', storage: 'COLD', weight: 0.6, shelf: 18, hhDemand: 0.4, indDemand: 2.0, eraMin: 2, postGate: true },
  { id: 'hun_decon_kit', nameTh: 'ชุดล้างสารปนเปื้อนพลังงานภาคสนาม', cat: 'MISSION_SUPPORT', unit: 'กล่อง', base: 165, elast: 0.40, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.2, shelf: 24, hhDemand: 0.3, indDemand: 1.9, eraMin: 2, postGate: true },
  { id: 'hun_ration_high_cal', nameTh: 'เสบียงสนามพลังงานสูงสำหรับทีมบุกเบิก', cat: 'MISSION_SUPPORT', unit: 'ลัง', base: 120, elast: 0.36, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.5, shelf: 36, hhDemand: 0.5, indDemand: 2.0, eraMin: 2, postGate: true },
  { id: 'hun_portable_shelter', nameTh: 'เต็นท์ฐานปฏิบัติการกันแรงสั่นสะเทือน', cat: 'MISSION_SUPPORT', unit: 'ชุด', base: 460, elast: 0.48, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 4.5, hhDemand: 0.08, indDemand: 1.6, eraMin: 2, postGate: true },
  { id: 'hun_containment_crate', nameTh: 'ตู้คอนเทนเนอร์ขนส่งวัสดุต่างมิติปลอดภัย', cat: 'MISSION_SUPPORT', unit: 'ตู้', base: 520, elast: 0.50, origin: 'MANUFACTURED', storage: 'CONTAINMENT', weight: 5.5, hhDemand: 0.02, indDemand: 2.1, eraMin: 2, postGate: true },
  { id: 'hun_extraction_flare', nameTh: 'พลุสัญญาณขอรับการอพยพฉุกเฉิน', cat: 'MISSION_SUPPORT', unit: 'กล่อง', base: 140, elast: 0.42, origin: 'MANUFACTURED', storage: 'DRY', weight: 0.8, shelf: 24, hhDemand: 0.2, indDemand: 1.8, eraMin: 2, postGate: true },
  { id: 'hun_field_repair_kit', nameTh: 'ชุดซ่อมอุปกรณ์ฮันเตอร์ภาคสนาม', cat: 'MISSION_SUPPORT', unit: 'กล่อง', base: 210, elast: 0.44, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.4, hhDemand: 0.15, indDemand: 1.9, eraMin: 2, postGate: true },
  { id: 'hun_med_cryo_pod', nameTh: 'แคปซูลเคลื่อนย้ายผู้บาดเจ็บสาหัส', cat: 'MISSION_SUPPORT', unit: 'ชุด', base: 940, elast: 0.54, origin: 'MANUFACTURED', storage: 'COLD', weight: 5.0, hhDemand: 0.02, indDemand: 1.4, eraMin: 3, postGate: true },
  { id: 'hun_armored_haul_truck', nameTh: 'รถบรรทุกหุ้มเกราะขนส่งแร่เกต', cat: 'MISSION_SUPPORT', unit: 'คัน', base: 1580, elast: 0.56, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 10.0, hhDemand: 0.0, indDemand: 1.5, eraMin: 3, postGate: true },
  { id: 'hun_gate_barricade_unit', nameTh: 'แนวป้องกันกั้นพื้นที่รอบปากเกต', cat: 'MISSION_SUPPORT', unit: 'ชุด', base: 680, elast: 0.50, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 7.0, hhDemand: 0.0, indDemand: 1.8, eraMin: 2, postGate: true },
  { id: 'hun_training_sim_rig', nameTh: 'เครื่องจำลองฝึกซ้อมรับมืออสูรในร่ม', cat: 'MISSION_SUPPORT', unit: 'ชุด', base: 840, elast: 0.54, origin: 'MANUFACTURED', storage: 'DRY', weight: 4.5, hhDemand: 0.02, indDemand: 1.4, eraMin: 3, postGate: true },
  // ADVANCED INDUSTRIAL (16)
  { id: 'hun_precision_microchip', nameTh: 'ไมโครชิปประมวลผลทนคลื่นมิติ', cat: 'ADVANCED_INDUSTRIAL', unit: 'ถาด', base: 490, elast: 0.58, origin: 'MANUFACTURED', storage: 'DRY', weight: 0.4, hhDemand: 0.2, indDemand: 2.5, eraMin: 3, postGate: true },
  { id: 'hun_superconductor_coil', nameTh: 'ขดลวดตัวนำยิ่งยวดอุณหภูมิห้อง', cat: 'ADVANCED_INDUSTRIAL', unit: 'ชุด', base: 860, elast: 0.62, origin: 'MANUFACTURED', storage: 'CONTAINMENT', weight: 2.0, hhDemand: 0.02, indDemand: 1.9, eraMin: 4, postGate: true },
  { id: 'hun_industrial_robot_arm', nameTh: 'แขนกลประกอบชิ้นส่วนอัตโนมัติ', cat: 'ADVANCED_INDUSTRIAL', unit: 'ชุด', base: 1240, elast: 0.56, origin: 'MANUFACTURED', storage: 'DRY', weight: 6.0, hhDemand: 0.0, indDemand: 1.7, eraMin: 3, postGate: true },
  { id: 'hun_quantum_alloy_plate', nameTh: 'แผ่นโลหะเกรดอากาศยานต่างมิติ', cat: 'ADVANCED_INDUSTRIAL', unit: 'แผ่น', base: 920, elast: 0.60, origin: 'MANUFACTURED', storage: 'DRY', weight: 2.5, hhDemand: 0.0, indDemand: 1.6, eraMin: 4, postGate: true },
  { id: 'hun_bio_regenerator_unit', nameTh: 'เครื่องเร่งการฟื้นฟูเนื้อเยื่อโรงพยาบาล', cat: 'ADVANCED_INDUSTRIAL', unit: 'เครื่อง', base: 1420, elast: 0.56, origin: 'MANUFACTURED', storage: 'COLD', weight: 4.5, hhDemand: 0.05, indDemand: 1.5, eraMin: 4, postGate: true },
  { id: 'hun_clean_water_plant_mod', nameTh: 'โมดูลบำบัดน้ำระดับมหานคร', cat: 'ADVANCED_INDUSTRIAL', unit: 'ชุด', base: 960, elast: 0.48, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 6.5, hhDemand: 0.05, indDemand: 1.6, eraMin: 3, postGate: true },
  { id: 'hun_ev_core_drivetrain', nameTh: 'ชุดขับเคลื่อนยานยนต์ไฟฟ้าพลังงานมิติ', cat: 'ADVANCED_INDUSTRIAL', unit: 'ชุด', base: 1180, elast: 0.54, origin: 'MANUFACTURED', storage: 'DRY', weight: 5.0, hhDemand: 0.15, indDemand: 1.7, eraMin: 4, postGate: true },
  { id: 'hun_smart_grid_switch', nameTh: 'สวิตช์ควบคุมโครงข่ายไฟฟ้าอัจฉริยะ', cat: 'ADVANCED_INDUSTRIAL', unit: 'ชุด', base: 640, elast: 0.50, origin: 'MANUFACTURED', storage: 'DRY', weight: 2.2, hhDemand: 0.05, indDemand: 1.9, eraMin: 3, postGate: true },
  { id: 'hun_composite_beam', nameTh: 'คานโครงสร้างคอมโพสิตต้านแผ่นดินไหว', cat: 'ADVANCED_INDUSTRIAL', unit: 'ท่อน', base: 540, elast: 0.48, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 4.5, hhDemand: 0.05, indDemand: 2.0, eraMin: 3, postGate: true },
  { id: 'hun_laser_cutter_head', nameTh: 'หัวตัดเลเซอร์ความแม่นยำสูงสำหรับแร่เกต', cat: 'ADVANCED_INDUSTRIAL', unit: 'ชุด', base: 880, elast: 0.56, origin: 'MANUFACTURED', storage: 'DRY', weight: 2.5, hhDemand: 0.0, indDemand: 1.7, eraMin: 3, postGate: true },
  { id: 'hun_thermal_shield_tile', nameTh: 'กระเบื้องกันความร้อนเตาปฏิกรณ์มิติ', cat: 'ADVANCED_INDUSTRIAL', unit: 'ลัง', base: 620, elast: 0.54, origin: 'MANUFACTURED', storage: 'DRY', weight: 2.8, hhDemand: 0.0, indDemand: 1.6, eraMin: 4, postGate: true },
  { id: 'hun_autonomous_cargo_pod', nameTh: 'ตู้ขนส่งสินค้าไร้คนขับเชื่อมท่าเรือ', cat: 'ADVANCED_INDUSTRIAL', unit: 'ชุด', base: 1360, elast: 0.56, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 7.5, hhDemand: 0.0, indDemand: 1.5, eraMin: 4, postGate: true },
  { id: 'hun_data_encryption_node', nameTh: 'อุปกรณ์เข้ารหัสข้อมูลสมาคมและการเงิน', cat: 'ADVANCED_INDUSTRIAL', unit: 'เครื่อง', base: 740, elast: 0.52, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.2, hhDemand: 0.05, indDemand: 1.8, eraMin: 3, postGate: true },
  { id: 'hun_hydroponic_tower', nameTh: 'หอปลูกพืชไฮโดรโปนิกส์ประหยัดพื้นที่', cat: 'ADVANCED_INDUSTRIAL', unit: 'ชุด', base: 780, elast: 0.46, origin: 'MANUFACTURED', storage: 'GENERAL', weight: 4.0, hhDemand: 0.15, indDemand: 1.6, eraMin: 3, postGate: true },
  { id: 'hun_air_scrubber_core', nameTh: 'เครื่องฟอกอากาศกำจัดฝุ่นพลังงานเกต', cat: 'ADVANCED_INDUSTRIAL', unit: 'เครื่อง', base: 420, elast: 0.44, origin: 'MANUFACTURED', storage: 'DRY', weight: 1.8, hhDemand: 0.45, indDemand: 1.7, eraMin: 3, postGate: true },
  { id: 'hun_dimensional_stabilizer', nameTh: 'เครื่องควบคุมเสถียรภาพสนามมิติ', cat: 'ADVANCED_INDUSTRIAL', unit: 'ชุด', base: 1950, elast: 0.64, origin: 'MANUFACTURED', storage: 'CONTAINMENT', weight: 6.5, hhDemand: 0.0, indDemand: 1.2, eraMin: 5, postGate: true, restricted: true },
];

function hydrateCommodities(seeds: CommoditySeed[], worldScope: 'common' | 'isekai' | 'hunter'): CommodityDefinition2[] {
  return seeds.map((s) => ({
    commodityId: s.id,
    version: '1.0.0',
    nameTh: s.nameTh,
    worldScope,
    requiresPostFirstGate: worldScope === 'hunter' ? true : Boolean(s.postGate),
    eraMinOrder: s.eraMin ?? (worldScope === 'hunter' ? 2 : 1),
    categoryId: s.cat,
    unitType: s.unit,
    baseValue: s.base,
    elasticity: s.elast,
    qualityGrades: ['STANDARD', 'FINE', 'MASTERWORK'],
    storageRequirements: s.storage,
    transportWeight: s.weight,
    shelfLifeMonths: s.shelf,
    substituteCommodityIds: [],
    productionRecipeIds: [],
    consumptionRules: {
      householdMonthlyPerCapita: s.hhDemand,
      industrialDemandWeight: s.indDemand,
    },
    resourceOriginType: s.origin,
    marketAvailabilityRules: {
      restrictedTrade: s.restricted,
      minEraOrder: s.eraMin ?? (worldScope === 'hunter' ? 2 : 1),
    },
  }));
}

export const COMMODITY_DEFINITIONS_240: CommodityDefinition2[] = [
  ...hydrateCommodities(COMMON_COMMODITY_SEEDS, 'common'),
  ...hydrateCommodities(ISEKAI_COMMODITY_SEEDS, 'isekai'),
  ...hydrateCommodities(HUNTER_COMMODITY_SEEDS, 'hunter'),
];

// =========================================================================
// 2. 60 INDUSTRY DEFINITIONS (Section 15 & 47: 20 COMMON + 20 ISEKAI + 20 HUNTER)
// =========================================================================

const INDUSTRY_SEEDS: Array<[string, string, 'common' | 'isekai' | 'hunter', IndustryDefinition2['sectorGroup'], string, string]> = [
  // COMMON (20)
  ['ind_com_agriculture', 'เกษตรกรรมและธัญพืช', 'common', 'PRIMARY', 'farm_estate', 'การเพาะปลูกธัญพืช ผัก ผลไม้ และเมล็ดพันธุ์'],
  ['ind_com_livestock', 'ปศุสัตว์และการประมง', 'common', 'PRIMARY', 'ranch_fishery', 'การเลี้ยงสัตว์ โคนม และประมงเพื่ออาหาร'],
  ['ind_com_forestry', 'ป่าไม้และไม้แปรรูป', 'common', 'PRIMARY', 'sawmill', 'การทำไม้ยั่งยืนและแปรรูปไม้ก่อสร้าง'],
  ['ind_com_mining', 'เหมืองแร่และหินก่อสร้าง', 'common', 'PRIMARY', 'mine_quarry', 'การขุดแร่เหล็ก ทองแดง ถ่านหิน และหิน'],
  ['ind_com_food_processing', 'อุตสาหกรรมแปรรูปอาหาร', 'common', 'SECONDARY', 'food_mill', 'โรงสี โรงอบขนมปัง ถนอมอาหาร และเครื่องดื่ม'],
  ['ind_com_textiles', 'อุตสาหกรรมสิ่งทอและเครื่องนุ่งห่ม', 'common', 'SECONDARY', 'textile_mill', 'การทอผ้า ฟอกหนัง และตัดเย็บเครื่องนุ่งห่ม'],
  ['ind_com_metallurgy', 'โรงถลุงและโลหะการพื้นฐาน', 'common', 'SECONDARY', 'foundry', 'การถลุงเหล็ก เหล็กกล้า และทองแดง'],
  ['ind_com_construction', 'อุตสาหกรรมก่อสร้างและวัสดุก่อสร้าง', 'common', 'SECONDARY', 'brick_kiln', 'การผลิตอิฐ ปูน ท่อ และงานก่อสร้างอาคาร'],
  ['ind_com_tools_machinery', 'อุตสาหกรรมเครื่องมือและเครื่องจักร', 'common', 'SECONDARY', 'machine_workshop', 'การผลิตเครื่องมือช่าง อะไหล่ และเครื่องจักร'],
  ['ind_com_household_goods', 'อุตสาหกรรมสินค้าอุปโภคบริโภค', 'common', 'SECONDARY', 'craft_workshop', 'เฟอร์นิเจอร์ เครื่องปั้น สบู่ กระดาษ และโคมไฟ'],
  ['ind_com_energy_utilities', 'พลังงานและสาธารณูปโภคพื้นฐาน', 'common', 'SECONDARY', 'utility_plant', 'น้ำสะอาด เชื้อเพลิง ถ่าน และพลังงานโครงข่าย'],
  ['ind_com_printing_publishing', 'การพิมพ์และสื่อการศึกษา', 'common', 'TERTIARY', 'print_house', 'การพิมพ์หนังสือ ตำราเรียน และเอกสารวิชาชีพ'],
  ['ind_com_transport_logistics', 'การขนส่งและโลจิสติกส์', 'common', 'TERTIARY', 'logistics_depot', 'คาราวาน รถขนส่ง เรือ และคลังสินค้า'],
  ['ind_com_commerce_retail', 'การค้าส่งและค้าปลีก', 'common', 'TERTIARY', 'trade_house', 'ศูนย์กระจายสินค้า ร้านค้า และตลาดภูมิภาค'],
  ['ind_com_healthcare_services', 'สาธารณสุขและเวชภัณฑ์', 'common', 'TERTIARY', 'clinic_pharmacy', 'คลินิก ยาสามัญ และบริการดูแลสุขภาพ'],
  ['ind_com_education_services', 'การศึกษาและฝึกอบรมอาชีพ', 'common', 'TERTIARY', 'training_academy', 'โรงเรียน ศูนย์ฝึกวิชาชีพ และสถาบันอุดมศึกษา'],
  ['ind_com_professional_services', 'บริการวิชาชีพ บัญชี และกฎหมาย', 'common', 'TERTIARY', 'professional_office', 'สำนักงานบัญชี กฎหมาย วิศวกรรม และที่ปรึกษา'],
  ['ind_com_research_testing', 'บริการวิจัยและตรวจสอบมาตรฐาน', 'common', 'TERTIARY', 'research_lab', 'ห้องปฏิบัติการทดสอบคุณภาพและพัฒนาผลิตภัณฑ์'],
  ['ind_com_hospitality', 'บริการอาหารและที่พักเดินทาง', 'common', 'TERTIARY', 'inn_kitchen', 'ร้านอาหาร โรงแรม และที่พักสำหรับนักเดินทาง'],
  ['ind_com_financial_services', 'บริการการเงินและการประกันภัย', 'common', 'TERTIARY', 'finance_office', 'สถาบันรับฝาก สินเชื่อ และการรับประกันความเสี่ยง'],
  // ISEKAI (20)
  ['ind_ise_magical_agriculture', 'เกษตรกรรมพลังเวทและสมุนไพร', 'isekai', 'ARCANE', 'arcane_greenhouse', 'เพาะปลูกพืชรับมานา สมุนไพรใบจันทร์ และข้าวสาลีพลังชีวิต'],
  ['ind_ise_crystal_mining', 'เหมืองแร่มิธริลและผลึกมานา', 'isekai', 'ARCANE', 'crystal_mine', 'ขุดแร่เวท มิธริล โอริคัลคุม และผลึกมานาธรรมชาติ'],
  ['ind_ise_crystal_refining', 'โรงเจียระไนและฟื้นฟูผลึกมานา', 'isekai', 'ARCANE', 'crystal_refinery', 'เจียระไนผลึกมานา เซลล์ประจุ และการรีไซเคิลผลึก'],
  ['ind_ise_alchemy_potions', 'อุตสาหกรรมปรุงยาและเล่นแร่แปรธาตุ', 'isekai', 'ARCANE', 'alchemy_lab', 'ผลิตน้ำยาฟื้นฟู ยาถอนพิษ และตัวทำละลายเวท'],
  ['ind_ise_runic_materials', 'อุตสาหกรรมวัสดุอาคมและกระดาษรูน', 'isekai', 'ARCANE', 'rune_scriptorium', 'ผลิตกระดาษหนัง หมึกมานา และแผ่นวงจรรูน'],
  ['ind_ise_grimoire_publishing', 'สำนักจัดทำตำราเวทและม้วนคาถา', 'isekai', 'ARCANE', 'arcane_press', 'จัดทำตำราเวท คู่มือรูน และม้วนคาถาใช้งานจริง'],
  ['ind_ise_arcane_metallurgy', 'โรงหลอมโลหะเวทมนตร์', 'isekai', 'ARCANE', 'arcane_foundry', 'หลอมแท่งมิธริล โอริคัลคุม และเหล็กดารา'],
  ['ind_ise_everyday_magitech', 'อุตสาหกรรมอุปกรณ์เวทเพื่อชีวิตประจำวัน', 'isekai', 'ARCANE', 'magitech_factory', 'ผลิตโคมไฟมานา เครื่องกรองน้ำรูน และหีบแช่เย็น'],
  ['ind_ise_arcane_weapons', 'สำนักตีศาสตราและเกราะเวทมนตร์', 'isekai', 'ARCANE', 'arcane_smithery', 'ผลิตดาบรูน คทาผลึก โล่ และชุดเกราะมิธริล'],
  ['ind_ise_enchanted_textiles', 'อุตสาหกรรมสิ่งทอและเสื้อคลุมต้านเวท', 'isekai', 'ARCANE', 'arcane_loom', 'ทอด้ายอาคมและตัดเย็บชุดคลุมป้องกันเวท'],
  ['ind_ise_arcane_transport', 'การขนส่งพยุงแรงเวทและเรือเหาะ', 'isekai', 'ARCANE', 'sky_dockyard', 'สร้างเลื่อนพยุงแรงเวทและระบบขนส่งข้ามอาณาจักร'],
  ['ind_ise_mana_infrastructure', 'อุตสาหกรรมโครงข่ายมานาสาธารณะ', 'isekai', 'ARCANE', 'mana_grid_works', 'วางท่อส่งกระแสมานา ตัวเก็บประจุ และปั๊มน้ำเวท'],
  ['ind_ise_golem_engineering', 'วิศวกรรมโกเลมงานโยธาและอุตสาหกรรม', 'isekai', 'ARCANE', 'golem_foundry', 'พัฒนาแกนควบคุมโกเลมสำหรับงานก่อสร้างและขนย้าย'],
  ['ind_ise_arcane_medicine', 'เวชศาสตร์เวทมนตร์และสถานพยาบาล', 'isekai', 'ARCANE', 'healing_sanctuary', 'ผลิตเตียงฟื้นฟูและบริการรักษาบาดแผลด้วยเวท'],
  ['ind_ise_ward_security', 'ระบบเขตแดนและคุ้มกันคาราวาน', 'isekai', 'ARCANE', 'ward_workshop', 'ผลิตหมุดเขตแดนและเสาแสงไล่มอนสเตอร์'],
  ['ind_ise_arcane_research', 'สถาบันวิจัยศาสตร์เวทประยุกต์', 'isekai', 'ARCANE', 'arcane_institute', 'วิจัยมาตรฐานมาตรวัดมานา ปริซึมธาตุ และทฤษฎีใหม่'],
  ['ind_ise_crystal_comms', 'โครงข่ายสื่อสารโทรเลขผลึก', 'isekai', 'ARCANE', 'crystal_relay_lab', 'ผลิตควอตซ์ก้องสะท้อนและเครื่องสื่อสารระยะไกล'],
  ['ind_ise_spatial_storage', 'หัตถกรรมและวิศวกรรมคลังมิติ', 'isekai', 'ARCANE', 'spatial_atelier', 'ผลิตกระเป๋ามิติและหีบเก็บสินค้าควบคุมสภาพ'],
  ['ind_ise_merchant_guild_trade', 'เครือข่ายการค้าต่างอาณาจักร', 'isekai', 'ARCANE', 'royal_trade_guild', 'บริหารเส้นทางการค้า คลังสินค้า และสัญญาระหว่างอาณาจักร'],
  ['ind_ise_arcane_banking', 'สมาคมรับฝากทรัพย์สินและสินเชื่ออาณาจักร', 'isekai', 'ARCANE', 'vault_house', 'บริการรับฝากเหรียญ ตั๋วแลกเงิน และสินเชื่อการค้า'],
  // HUNTER (20 — ALL STRICTLY requiresPostFirstGate: true!)
  ['ind_hun_gate_extraction', 'อุตสาหกรรมจัดเก็บและคัดแยกวัสดุเกต', 'hunter', 'DIMENSIONAL', 'gate_sorting_hub', 'คัดแยกแร่ต่างมิติ เปลือกอสูร และสารสกัดจากเกต'],
  ['ind_hun_core_processing', 'อุตสาหกรรมแปรรูปผลึกพลังงานต่างมิติ', 'hunter', 'DIMENSIONAL', 'core_refinery', 'แปรรูปผลึกเกตเป็นเซลล์พลังงานและแบตเตอรี่เสถียร'],
  ['ind_hun_dimensional_metallurgy', 'โลหะการและวัสดุศาสตร์ต่างมิติ', 'hunter', 'DIMENSIONAL', 'rift_metallurgy_plant', 'หลอมโลหะผสมต่างมิติ เซรามิก และลามิเนตเกราะ'],
  ['ind_hun_hunter_weapons', 'อุตสาหกรรมอาวุธยุทธวิธีฮันเตอร์', 'hunter', 'DIMENSIONAL', 'tactical_armory', 'ผลิตดาบโลหะเกต หอกจลน์ และปืนพัลส์พลังงาน'],
  ['ind_hun_hunter_armor', 'อุตสาหกรรมชุดเกราะและโครงเสริมแรง', 'hunter', 'DIMENSIONAL', 'armor_fabrication', 'ผลิตเสื้อเกราะใยรอยแยก ชุดแนวหน้า และโครงช่วยแรง'],
  ['ind_hun_gate_sensors', 'อุตสาหกรรมเซนเซอร์และระบบเตือนภัยเกต', 'hunter', 'DIMENSIONAL', 'sensor_electronics', 'ผลิตเครื่องวัดคลื่นเกต เครื่องสแกนแรงก์ และระบบเตือนภัย'],
  ['ind_hun_hunter_medical', 'ชีวการแพทย์และเวชภัณฑ์ฮันเตอร์', 'hunter', 'DIMENSIONAL', 'biomed_facility', 'ผลิตเจลสมานแผล ชุดฟื้นฟู และเครื่องเร่งเนื้อเยื่อ'],
  ['ind_hun_gate_logistics', 'โลจิสติกส์และตู้กักเก็บวัสดุต่างมิติ', 'hunter', 'DIMENSIONAL', 'hazmat_logistics', 'ผลิตตู้คอนเทนเนอร์ปลอดภัยและรถบรรทุกหุ้มเกราะ'],
  ['ind_hun_gate_safety', 'บริการนิรภัยและกำจัดการปนเปื้อนเกต', 'hunter', 'DIMENSIONAL', 'decon_operations', 'ผลิตชุดป้องกัน โฟมลดปนเปื้อน และแนวป้องกันปากเกต'],
  ['ind_hun_dimensional_energy', 'อุตสาหกรรมพลังงานไฟฟ้าจากผลึกมิติ', 'hunter', 'DIMENSIONAL', 'dim_power_plant', 'ผลิตโมดูลโรงไฟฟ้า อินเวอร์เตอร์ และสมาร์ตกริด'],
  ['ind_hun_microelectronics', 'ไมโครอิเล็กทรอนิกส์ทนคลื่นมิติ', 'hunter', 'DIMENSIONAL', 'cleanroom_fab', 'ผลิตไมโครชิป อุปกรณ์เข้ารหัส และตัวนำยิ่งยวด'],
  ['ind_hun_robotics_automation', 'หุ่นยนต์และโดรนสำรวจดันเจี้ยน', 'hunter', 'DIMENSIONAL', 'robotics_plant', 'ผลิตโดรนสำรวจเกต แขนกลอุตสาหกรรม และตู้ขนส่งไร้คนขับ'],
  ['ind_hun_power_research', 'ศูนย์วิจัยพลังตื่นและสนามมิติ', 'hunter', 'DIMENSIONAL', 'dimensional_lab', 'วิจัยสเปกตรัมแร่ ตัวปรับความถี่ และเครื่องเสถียรภาพมิติ'],
  ['ind_hun_advanced_construction', 'วัสดุก่อสร้างต้านภัยพิบัติเกต', 'hunter', 'DIMENSIONAL', 'composite_works', 'ผลิตคานคอมโพสิตและกระเบื้องทนความร้อนสูง'],
  ['ind_hun_civilian_adaptation', 'เทคโนโลยีพลเรือนยุคหลัง First Gate', 'hunter', 'DIMENSIONAL', 'civil_tech_plant', 'ผลิตแบตเตอรี่พลเรือน เครื่องฟอกอากาศ และหอปลูกพืช'],
  ['ind_hun_mobility_ev', 'ยานยนต์พลังงานมิติและการขนส่งสมัยใหม่', 'hunter', 'DIMENSIONAL', 'ev_assembly', 'ผลิตชุดขับเคลื่อนไฟฟ้าและยานพาหนะยุทธวิธี'],
  ['ind_hun_guild_procurement', 'การจัดซื้อและสนับสนุนภารกิจกิลด์', 'hunter', 'DIMENSIONAL', 'guild_supply_center', 'จัดหาเสบียงสนาม ชุดซ่อม และอุปกรณ์อพยพให้กิลด์'],
  ['ind_hun_training_simulation', 'ศูนย์ฝึกจำลองยุทธวิธีและความปลอดภัย', 'hunter', 'DIMENSIONAL', 'sim_training_center', 'ผลิตเครื่องจำลองฝึกซ้อมและอบรมบุคลากรสายเกต'],
  ['ind_hun_core_recycling', 'อุตสาหกรรมรีไซเคิลแร่และผลึกเกต', 'hunter', 'DIMENSIONAL', 'core_recycling_plant', 'นำเศษโลหะเกตและเปลือกผลึกกลับมาใช้ใหม่ยั่งยืน'],
  ['ind_hun_dimensional_finance', 'การเงิน การลงทุน และประกันภัยภารกิจเกต', 'hunter', 'DIMENSIONAL', 'hunter_finance_hq', 'ประกันภัยภารกิจ ทุนวิจัย และบริการตลาดทุนยุคเกต'],
];

export const INDUSTRY_DEFINITIONS_60: IndustryDefinition2[] = INDUSTRY_SEEDS.map(
  ([id, nameTh, worldScope, sectorGroup, defaultFacilityType, descriptionTh]) => ({
    industryId: id,
    nameTh,
    worldScope,
    requiresPostFirstGate: worldScope === 'hunter',
    sectorGroup,
    defaultFacilityType,
    requiredTechnologyIds: [],
    descriptionTh,
  })
);

// =========================================================================
// 3. 120 PRODUCTION RECIPES (Section 14 & 47: 40 COMMON + 40 ISEKAI + 40 HUNTER)
// =========================================================================

interface RecipeSeed {
  id: string;
  nameTh: string;
  world: 'common' | 'isekai' | 'hunter';
  ind: string;
  fac: string;
  inputs: Record<string, number>;
  outputs: Record<string, number>;
  byproducts?: Record<string, number>;
  labor: number;
  energy: number;
  tech?: string[];
  bonus?: number;
}

const RECIPE_SEEDS_120: RecipeSeed[] = [
  // COMMON (40)
  { id: 'rec_com_01_mill_flour', nameTh: 'โม่ข้าวเป็นแป้งมาตรฐาน', world: 'common', ind: 'ind_com_food_processing', fac: 'food_mill', inputs: { com_grain: 3 }, outputs: { com_flour: 3 }, byproducts: { com_livestock_feed: 1 }, labor: 2, energy: 1 },
  { id: 'rec_com_02_bake_bread', nameTh: 'อบขนมปังประจำวัน', world: 'common', ind: 'ind_com_food_processing', fac: 'food_mill', inputs: { com_flour: 2, com_clean_water: 1 }, outputs: { com_bread: 5 }, labor: 2, energy: 1 },
  { id: 'rec_com_03_press_oil', nameTh: 'สกัดน้ำมันพืชปรุงอาหาร', world: 'common', ind: 'ind_com_food_processing', fac: 'food_mill', inputs: { com_seeds: 3 }, outputs: { com_cooking_oil: 2 }, byproducts: { com_livestock_feed: 1 }, labor: 2, energy: 1 },
  { id: 'rec_com_04_preserve_food', nameTh: 'ถนอมอาหารและเสบียงระยะไกล', world: 'common', ind: 'ind_com_food_processing', fac: 'food_mill', inputs: { com_meat: 1, com_vegetables: 2, com_salt: 1 }, outputs: { com_preserved_food: 3 }, labor: 2, energy: 1 },
  { id: 'rec_com_05_brew_beverage', nameTh: 'ผลิตชาและเครื่องดื่มหมัก', world: 'common', ind: 'ind_com_food_processing', fac: 'food_mill', inputs: { com_grain: 2, com_clean_water: 2 }, outputs: { com_beverage: 3 }, labor: 2, energy: 1 },
  { id: 'rec_com_06_grow_grain', nameTh: 'เพาะปลูกข้าวและธัญพืช', world: 'common', ind: 'ind_com_agriculture', fac: 'farm_estate', inputs: { com_seeds: 1, com_clean_water: 2 }, outputs: { com_grain: 6 }, labor: 3, energy: 1, tech: ['tech_com_03_crop_rotation'], bonus: 1.25 },
  { id: 'rec_com_07_grow_veg', nameTh: 'เพาะปลูกพืชผักสวนครัว', world: 'common', ind: 'ind_com_agriculture', fac: 'farm_estate', inputs: { com_seeds: 1, com_clean_water: 1 }, outputs: { com_vegetables: 5 }, labor: 2, energy: 1 },
  { id: 'rec_com_08_grow_fruit', nameTh: 'ทำสวนผลไม้และคัดพันธุ์', world: 'common', ind: 'ind_com_agriculture', fac: 'farm_estate', inputs: { com_fertilizer: 1, com_clean_water: 2 }, outputs: { com_fruit: 4, com_seeds: 1 }, labor: 2, energy: 1 },
  { id: 'rec_com_09_grow_fiber', nameTh: 'ปลูกฝ้ายและป่านสำหรับสิ่งทอ', world: 'common', ind: 'ind_com_agriculture', fac: 'farm_estate', inputs: { com_seeds: 1, com_clean_water: 2 }, outputs: { com_raw_fiber: 4 }, labor: 2, energy: 1 },
  { id: 'rec_com_10_make_fertilizer', nameTh: 'ผลิตปุ๋ยอินทรีย์มาตรฐาน', world: 'common', ind: 'ind_com_agriculture', fac: 'farm_estate', inputs: { com_clay: 1, com_clean_water: 1 }, outputs: { com_fertilizer: 3 }, labor: 2, energy: 1 },
  { id: 'rec_com_11_raise_livestock', nameTh: 'เลี้ยงปศุสัตว์เพื่อเนื้อและหนัง', world: 'common', ind: 'ind_com_livestock', fac: 'ranch_fishery', inputs: { com_livestock_feed: 2, com_clean_water: 2 }, outputs: { com_meat: 3, com_raw_hide: 1 }, labor: 2, energy: 1 },
  { id: 'rec_com_12_dairy_farm', nameTh: 'ฟาร์มโคนมและผลิตเนย', world: 'common', ind: 'ind_com_livestock', fac: 'ranch_fishery', inputs: { com_livestock_feed: 2, com_clean_water: 2 }, outputs: { com_dairy: 4 }, labor: 2, energy: 1 },
  { id: 'rec_com_13_saw_planks', nameTh: 'แปรรูปไม้ซุงเป็นไม้กระดาน', world: 'common', ind: 'ind_com_forestry', fac: 'sawmill', inputs: { com_timber: 3 }, outputs: { com_planks: 3 }, byproducts: { com_firewood: 1 }, labor: 2, energy: 1 },
  { id: 'rec_com_14_make_charcoal', nameTh: 'เผาถ่านไม้สำหรับอุตสาหกรรม', world: 'common', ind: 'ind_com_energy_utilities', fac: 'utility_plant', inputs: { com_firewood: 3 }, outputs: { com_charcoal: 2 }, labor: 2, energy: 1 },
  { id: 'rec_com_15_purify_water', nameTh: 'กรองน้ำปลอดเชื้อระดับอุตสาหกรรม', world: 'common', ind: 'ind_com_energy_utilities', fac: 'utility_plant', inputs: { com_clean_water: 3, com_charcoal: 1 }, outputs: { com_purified_water: 3 }, labor: 1, energy: 1 },
  { id: 'rec_com_16_make_lamp_oil', nameTh: 'กลั่นน้ำมันตะเกียงและเชื้อเพลิง', world: 'common', ind: 'ind_com_energy_utilities', fac: 'utility_plant', inputs: { com_coal: 2 }, outputs: { com_lamp_oil: 2, com_lubricant: 1 }, labor: 2, energy: 2 },
  { id: 'rec_com_17_refine_fuel', nameTh: 'กลั่นเชื้อเพลิงเครื่องจักรมาตรฐาน', world: 'common', ind: 'ind_com_energy_utilities', fac: 'utility_plant', inputs: { com_coal: 2, com_lamp_oil: 1 }, outputs: { com_refined_fuel: 2 }, labor: 2, energy: 2 },
  { id: 'rec_com_18_make_ice', nameTh: 'ผลิตน้ำแข็งเพื่อห่วงโซ่ความเย็น', world: 'common', ind: 'ind_com_energy_utilities', fac: 'utility_plant', inputs: { com_clean_water: 3, com_salt: 1 }, outputs: { com_ice_block: 4 }, labor: 1, energy: 2 },
  { id: 'rec_com_19_fire_bricks', nameTh: 'เผาอิฐและกระเบื้องก่อสร้าง', world: 'common', ind: 'ind_com_construction', fac: 'brick_kiln', inputs: { com_clay: 3, com_firewood: 1 }, outputs: { com_brick: 3 }, labor: 2, energy: 2 },
  { id: 'rec_com_20_make_cement', nameTh: 'ผลิตปูนซีเมนต์และปูนขาว', world: 'common', ind: 'ind_com_construction', fac: 'brick_kiln', inputs: { com_stone: 2, com_clay: 2, com_coal: 1 }, outputs: { com_cement: 3 }, labor: 2, energy: 2 },
  { id: 'rec_com_21_smelt_iron', nameTh: 'ถลุงแร่เหล็กเป็นเหล็กแท่ง', world: 'common', ind: 'ind_com_metallurgy', fac: 'foundry', inputs: { com_iron_ore: 3, com_charcoal: 2 }, outputs: { com_iron_ingot: 2 }, labor: 3, energy: 2, tech: ['tech_com_05_metallurgy_standard'], bonus: 1.25 },
  { id: 'rec_com_22_forge_steel', nameTh: 'หลอมเหล็กกล้าโครงสร้าง', world: 'common', ind: 'ind_com_metallurgy', fac: 'foundry', inputs: { com_iron_ingot: 2, com_coal: 2 }, outputs: { com_steel_bar: 2 }, labor: 3, energy: 3, tech: ['tech_com_13_steel_bessemer'], bonus: 1.3 },
  { id: 'rec_com_23_draw_copper', nameTh: 'รีดลวดทองแดงและชิ้นส่วนนำไฟฟ้า', world: 'common', ind: 'ind_com_metallurgy', fac: 'foundry', inputs: { com_copper_ore: 2, com_charcoal: 1 }, outputs: { com_copper_wire: 2 }, labor: 2, energy: 2 },
  { id: 'rec_com_24_blow_glass', nameTh: 'หลอมกระจกแผ่นและภาชนะแก้ว', world: 'common', ind: 'ind_com_construction', fac: 'brick_kiln', inputs: { com_clay: 2, com_charcoal: 1 }, outputs: { com_glass: 2 }, labor: 2, energy: 2 },
  { id: 'rec_com_25_cast_pipes', nameTh: 'หล่อท่อประปาและระบบระบายน้ำ', world: 'common', ind: 'ind_com_construction', fac: 'foundry', inputs: { com_iron_ingot: 2, com_clay: 1 }, outputs: { com_pipes: 2 }, labor: 2, energy: 2 },
  { id: 'rec_com_26_mix_paint', nameTh: 'ผลิตสีเคลือบและน้ำยารักษาเนื้อไม้', world: 'common', ind: 'ind_com_construction', fac: 'craft_workshop', inputs: { com_cooking_oil: 1, com_clay: 1 }, outputs: { com_paint_varnish: 2 }, labor: 1, energy: 1 },
  { id: 'rec_com_27_make_hand_tools', nameTh: 'ผลิตชุดเครื่องมือช่างพื้นฐาน', world: 'common', ind: 'ind_com_tools_machinery', fac: 'machine_workshop', inputs: { com_iron_ingot: 1, com_planks: 1 }, outputs: { com_hand_tools: 2 }, labor: 2, energy: 1 },
  { id: 'rec_com_28_make_farm_tools', nameTh: 'ผลิตอุปกรณ์การเกษตร', world: 'common', ind: 'ind_com_tools_machinery', fac: 'machine_workshop', inputs: { com_iron_ingot: 2, com_timber: 1 }, outputs: { com_farm_tools: 2 }, labor: 2, energy: 1 },
  { id: 'rec_com_29_precision_tools', nameTh: 'ผลิตเครื่องมือช่างละเอียดและมาตรวัด', world: 'common', ind: 'ind_com_tools_machinery', fac: 'machine_workshop', inputs: { com_steel_bar: 1, com_copper_wire: 1, com_glass: 1 }, outputs: { com_precision_tools: 2 }, labor: 3, energy: 2 },
  { id: 'rec_com_30_machine_parts', nameTh: 'กลึงเฟืองและอะไหล่เครื่องจักร', world: 'common', ind: 'ind_com_tools_machinery', fac: 'machine_workshop', inputs: { com_steel_bar: 2, com_lubricant: 1 }, outputs: { com_machine_parts: 2 }, labor: 3, energy: 2 },
  { id: 'rec_com_31_build_loom', nameTh: 'ประกอบเครื่องทอผ้าอุตสาหกรรม', world: 'common', ind: 'ind_com_tools_machinery', fac: 'machine_workshop', inputs: { com_planks: 2, com_machine_parts: 1 }, outputs: { com_loom_machine: 1 }, labor: 3, energy: 2 },
  { id: 'rec_com_32_build_wagon', nameTh: 'ต่อเกวียนและรถขนส่งสินค้า', world: 'common', ind: 'ind_com_tools_machinery', fac: 'machine_workshop', inputs: { com_planks: 3, com_iron_ingot: 1 }, outputs: { com_cart_wagon: 1 }, labor: 3, energy: 1 },
  { id: 'rec_com_33_weave_cloth', nameTh: 'ทอผ้ามาตรฐาน', world: 'common', ind: 'ind_com_textiles', fac: 'textile_mill', inputs: { com_raw_fiber: 3 }, outputs: { com_cloth: 3 }, labor: 2, energy: 1 },
  { id: 'rec_com_34_tan_leather', nameTh: 'ฟอกหนังสัตว์คุณภาพดี', world: 'common', ind: 'ind_com_textiles', fac: 'textile_mill', inputs: { com_raw_hide: 2, com_salt: 1 }, outputs: { com_leather: 2 }, labor: 2, energy: 1 },
  { id: 'rec_com_35_sew_clothing', nameTh: 'ตัดเย็บเสื้อผ้าประจำวัน', world: 'common', ind: 'ind_com_textiles', fac: 'textile_mill', inputs: { com_cloth: 2 }, outputs: { com_clothing: 3 }, labor: 2, energy: 1 },
  { id: 'rec_com_36_make_uniform', nameTh: 'ตัดเย็บชุดทำงานและรองเท้าช่าง', world: 'common', ind: 'ind_com_textiles', fac: 'textile_mill', inputs: { com_cloth: 1, com_leather: 1 }, outputs: { com_work_uniform: 2 }, labor: 2, energy: 1 },
  { id: 'rec_com_37_craft_furniture', nameTh: 'ผลิตเฟอร์นิเจอร์และเครื่องเรือน', world: 'common', ind: 'ind_com_household_goods', fac: 'craft_workshop', inputs: { com_planks: 2, com_paint_varnish: 1 }, outputs: { com_furniture: 1 }, labor: 2, energy: 1 },
  { id: 'rec_com_38_make_soap', nameTh: 'ผลิตสบู่และของใช้สุขอนามัย', world: 'common', ind: 'ind_com_household_goods', fac: 'craft_workshop', inputs: { com_cooking_oil: 1, com_clean_water: 1 }, outputs: { com_soap_hygiene: 3 }, labor: 1, energy: 1 },
  { id: 'rec_com_39_make_paper', nameTh: 'ผลิตกระดาษและสมุดบันทึก', world: 'common', ind: 'ind_com_printing_publishing', fac: 'print_house', inputs: { com_timber: 2, com_clean_water: 2 }, outputs: { com_paper: 4 }, labor: 2, energy: 1 },
  { id: 'rec_com_40_print_books', nameTh: 'พิมพ์หนังสือเรียนและตำราวิชาชีพ', world: 'common', ind: 'ind_com_printing_publishing', fac: 'print_house', inputs: { com_paper: 2, com_leather: 1 }, outputs: { com_books_textbook: 2 }, labor: 2, energy: 1 },
  // ISEKAI (40)
  { id: 'rec_ise_01_refine_crystal', nameTh: 'เจียระไนผลึกมานาธรรมชาติ', world: 'isekai', ind: 'ind_ise_crystal_refining', fac: 'crystal_refinery', inputs: { ise_raw_mana_crystal: 2 }, outputs: { ise_refined_mana_crystal: 2 }, byproducts: { ise_crystal_dust: 1 }, labor: 2, energy: 2, tech: ['tech_ise_01_mana_taxonomy'], bonus: 1.25 },
  { id: 'rec_ise_02_recycle_crystal', nameTh: 'ฟื้นฟูผลึกมานาที่ใช้แล้ว', world: 'isekai', ind: 'ind_ise_crystal_refining', fac: 'crystal_refinery', inputs: { ise_crystal_dust: 2, com_purified_water: 1 }, outputs: { ise_recycled_crystal: 2 }, labor: 2, energy: 1 },
  { id: 'rec_ise_03_mana_battery', nameTh: 'ประกอบเซลล์เก็บประจุมานา', world: 'isekai', ind: 'ind_ise_crystal_refining', fac: 'crystal_refinery', inputs: { ise_refined_mana_crystal: 1, ise_arcane_silver: 1 }, outputs: { ise_mana_battery_cell: 1 }, labor: 2, energy: 2 },
  { id: 'rec_ise_04_smelt_mithril', nameTh: 'ถลุงแร่มิธริลเป็นแท่งบริสุทธิ์', world: 'isekai', ind: 'ind_ise_arcane_metallurgy', fac: 'arcane_foundry', inputs: { ise_mithril_ore: 2, com_charcoal: 2 }, outputs: { ise_mithril_ingot: 2 }, labor: 3, energy: 3 },
  { id: 'rec_ise_05_smelt_orichalcum', nameTh: 'หลอมโลหะผสมโอริคัลคุม', world: 'isekai', ind: 'ind_ise_arcane_metallurgy', fac: 'arcane_foundry', inputs: { ise_orichalcum_ore: 2, ise_transmutation_flux: 1 }, outputs: { ise_orichalcum_alloy: 1 }, labor: 3, energy: 3 },
  { id: 'rec_ise_06_forge_star_iron', nameTh: 'หลอมเหล็กดาราจารึกรูน', world: 'isekai', ind: 'ind_ise_arcane_metallurgy', fac: 'arcane_foundry', inputs: { com_iron_ingot: 2, ise_crystal_dust: 1 }, outputs: { ise_star_iron: 2 }, labor: 2, energy: 2 },
  { id: 'rec_ise_07_hp_potion_std', nameTh: 'ปรุงน้ำยาฟื้นฟูพลังชีวิตมาตรฐาน', world: 'isekai', ind: 'ind_ise_alchemy_potions', fac: 'alchemy_lab', inputs: { ise_moonleaf_herb: 2, com_purified_water: 1 }, outputs: { ise_hp_potion_std: 3 }, labor: 2, energy: 1 },
  { id: 'rec_ise_08_hp_potion_fine', nameTh: 'สกัดน้ำยาฟื้นฟูเข้มข้นระดับสูง', world: 'isekai', ind: 'ind_ise_alchemy_potions', fac: 'alchemy_lab', inputs: { ise_sunbloom_petal: 2, ise_dew_nectar: 1, ise_alchemical_solvent: 1 }, outputs: { ise_hp_potion_fine: 2 }, labor: 3, energy: 2 },
  { id: 'rec_ise_09_mana_tonic', nameTh: 'ปรุงยาฟื้นฟูมานาสมดุล', world: 'isekai', ind: 'ind_ise_alchemy_potions', fac: 'alchemy_lab', inputs: { ise_aether_root: 1, ise_crystal_dust: 1, com_purified_water: 1 }, outputs: { ise_mana_tonic: 2 }, labor: 2, energy: 1 },
  { id: 'rec_ise_10_antidote', nameTh: 'ปรุงยาถอนพิษมาตรฐาน', world: 'isekai', ind: 'ind_ise_alchemy_potions', fac: 'alchemy_lab', inputs: { ise_moonleaf_herb: 1, ise_silver_sap: 1 }, outputs: { ise_antidote_elixir: 2 }, labor: 2, energy: 1 },
  { id: 'rec_ise_11_stamina_draught', nameTh: 'ปรุงน้ำยาเสริมความทนทานแรงงาน', world: 'isekai', ind: 'ind_ise_alchemy_potions', fac: 'alchemy_lab', inputs: { ise_ember_pepper: 1, ise_vital_wheat: 1 }, outputs: { ise_stamina_draught: 3 }, labor: 2, energy: 1 },
  { id: 'rec_ise_12_solvent', nameTh: 'กลั่นตัวทำละลายเล่นแร่แปรธาตุ', world: 'isekai', ind: 'ind_ise_alchemy_potions', fac: 'alchemy_lab', inputs: { ise_silver_sap: 1, com_salt: 1 }, outputs: { ise_alchemical_solvent: 2 }, labor: 2, energy: 1 },
  { id: 'rec_ise_13_flux', nameTh: 'ผสมผงเร่งปฏิกิริยาหลอมโลหะเวท', world: 'isekai', ind: 'ind_ise_alchemy_potions', fac: 'alchemy_lab', inputs: { ise_crystal_dust: 1, com_coal: 1 }, outputs: { ise_transmutation_flux: 2 }, labor: 2, energy: 2 },
  { id: 'rec_ise_14_preserve_oil', nameTh: 'ปรุงน้ำมันอาคมถนอมอาหาร', world: 'isekai', ind: 'ind_ise_alchemy_potions', fac: 'alchemy_lab', inputs: { ise_frost_moss: 1, com_cooking_oil: 1 }, outputs: { ise_preservation_oil: 2 }, labor: 2, energy: 1 },
  { id: 'rec_ise_15_mana_compost', nameTh: 'หมักปุ๋ยมานาฟื้นฟูดิน', world: 'isekai', ind: 'ind_ise_magical_agriculture', fac: 'arcane_greenhouse', inputs: { com_fertilizer: 2, ise_crystal_dust: 1 }, outputs: { ise_mana_compost: 3 }, labor: 2, energy: 1 },
  { id: 'rec_ise_16_grow_vital_wheat', nameTh: 'ปลูกข้าวสาลีพลังชีวิต', world: 'isekai', ind: 'ind_ise_magical_agriculture', fac: 'arcane_greenhouse', inputs: { com_seeds: 1, ise_mana_compost: 1 }, outputs: { ise_vital_wheat: 4 }, labor: 2, energy: 1 },
  { id: 'rec_ise_17_rune_parchment', nameTh: 'ผลิตกระดาษหนังอาคม', world: 'isekai', ind: 'ind_ise_runic_materials', fac: 'rune_scriptorium', inputs: { ise_whisper_reed: 2, com_leather: 1 }, outputs: { ise_rune_parchment: 3 }, labor: 2, energy: 1 },
  { id: 'rec_ise_18_mana_ink', nameTh: 'ผลิตหมึกสื่อมานาเข้มข้น', world: 'isekai', ind: 'ind_ise_runic_materials', fac: 'rune_scriptorium', inputs: { ise_shadow_mushroom: 1, ise_crystal_dust: 1 }, outputs: { ise_mana_ink: 2 }, labor: 2, energy: 1 },
  { id: 'rec_ise_19_enchant_thread', nameTh: 'ปั่นด้ายถักทออาคม', world: 'isekai', ind: 'ind_ise_enchanted_textiles', fac: 'arcane_loom', inputs: { com_raw_fiber: 2, ise_silver_sap: 1 }, outputs: { ise_enchanted_thread: 2 }, labor: 2, energy: 1 },
  { id: 'rec_ise_20_rune_circuit', nameTh: 'จารึกแผ่นวงจรรูนสำเร็จรูป', world: 'isekai', ind: 'ind_ise_runic_materials', fac: 'rune_scriptorium', inputs: { ise_runestone_slab: 1, ise_mana_ink: 1, ise_arcane_silver: 1 }, outputs: { ise_rune_circuit_plate: 2 }, labor: 3, energy: 2 },
  { id: 'rec_ise_21_novice_grimoire', nameTh: 'จัดทำตำราเวทมนตร์เบื้องต้น', world: 'isekai', ind: 'ind_ise_grimoire_publishing', fac: 'arcane_press', inputs: { ise_rune_parchment: 2, ise_mana_ink: 1 }, outputs: { ise_novice_grimoire: 2 }, labor: 2, energy: 1 },
  { id: 'rec_ise_22_rune_manual', nameTh: 'จัดทำคู่มือช่างรูนและวงจรเวท', world: 'isekai', ind: 'ind_ise_grimoire_publishing', fac: 'arcane_press', inputs: { ise_rune_parchment: 2, ise_mana_ink: 1, com_paper: 1 }, outputs: { ise_artisan_rune_manual: 1 }, labor: 3, energy: 1 },
  { id: 'rec_ise_23_scroll_light', nameTh: 'เขียนม้วนคาถาแสงสว่าง', world: 'isekai', ind: 'ind_ise_grimoire_publishing', fac: 'arcane_press', inputs: { ise_rune_parchment: 1, ise_mana_ink: 1 }, outputs: { ise_scroll_light: 3 }, labor: 1, energy: 1 },
  { id: 'rec_ise_24_scroll_barrier', nameTh: 'เขียนม้วนคาถาเกราะป้องกัน', world: 'isekai', ind: 'ind_ise_grimoire_publishing', fac: 'arcane_press', inputs: { ise_rune_parchment: 1, ise_mana_ink: 1, ise_crystal_dust: 1 }, outputs: { ise_scroll_barrier: 2 }, labor: 2, energy: 1 },
  { id: 'rec_ise_25_mana_lantern', nameTh: 'ประกอบโคมไฟมานาประหยัดพลังงาน', world: 'isekai', ind: 'ind_ise_everyday_magitech', fac: 'magitech_factory', inputs: { com_glass: 1, ise_crystal_dust: 1, com_iron_ingot: 1 }, outputs: { ise_mana_lantern: 2 }, labor: 2, energy: 1 },
  { id: 'rec_ise_26_water_filter', nameTh: 'ประกอบเครื่องกรองน้ำวงจรรูน', world: 'isekai', ind: 'ind_ise_everyday_magitech', fac: 'magitech_factory', inputs: { ise_purifying_moss: 1, ise_rune_circuit_plate: 1, com_pipes: 1 }, outputs: { ise_rune_water_filter: 2 }, labor: 2, energy: 1 },
  { id: 'rec_ise_27_cold_box', nameTh: 'สร้างหีบแช่เย็นรูนสำหรับค้าขาย', world: 'isekai', ind: 'ind_ise_everyday_magitech', fac: 'magitech_factory', inputs: { com_planks: 2, ise_frost_moss: 1, ise_rune_circuit_plate: 1 }, outputs: { ise_cold_storage_box: 1 }, labor: 2, energy: 2 },
  { id: 'rec_ise_28_rune_plow', nameTh: 'ผลิตผาลไถจารึกรูน', world: 'isekai', ind: 'ind_ise_everyday_magitech', fac: 'magitech_factory', inputs: { com_farm_tools: 1, ise_star_iron: 1 }, outputs: { ise_rune_plow: 1 }, labor: 2, energy: 2 },
  { id: 'rec_ise_29_telegraph', nameTh: 'ประกอบเครื่องส่งโทรเลขผลึก', world: 'isekai', ind: 'ind_ise_crystal_comms', fac: 'crystal_relay_lab', inputs: { ise_resonance_quartz: 1, ise_arcane_silver: 1, com_copper_wire: 1 }, outputs: { ise_crystal_telegraph: 1 }, labor: 3, energy: 2 },
  { id: 'rec_ise_30_mana_meter', nameTh: 'ประกอบมาตรวัดความหนาแน่นมานา', world: 'isekai', ind: 'ind_ise_arcane_research', fac: 'arcane_institute', inputs: { com_precision_tools: 1, ise_crystal_dust: 1 }, outputs: { ise_mana_meter: 1 }, labor: 2, energy: 1 },
  { id: 'rec_ise_31_enchanted_robe', nameTh: 'ตัดเย็บเสื้อคลุมต้านเวท', world: 'isekai', ind: 'ind_ise_enchanted_textiles', fac: 'arcane_loom', inputs: { com_cloth: 2, ise_enchanted_thread: 2 }, outputs: { ise_enchanted_robe: 1 }, labor: 2, energy: 1 },
  { id: 'rec_ise_32_levitation_sled', nameTh: 'สร้างเลื่อนขนส่งพยุงแรงเวท', world: 'isekai', ind: 'ind_ise_arcane_transport', fac: 'sky_dockyard', inputs: { com_cart_wagon: 1, ise_mana_battery_cell: 1, ise_rune_circuit_plate: 1 }, outputs: { ise_levitation_sled: 1 }, labor: 3, energy: 2 },
  { id: 'rec_ise_33_golem_core', nameTh: 'ประกอบแกนควบคุมโกเลมงานโยธา', world: 'isekai', ind: 'ind_ise_golem_engineering', fac: 'golem_foundry', inputs: { ise_mana_battery_cell: 1, ise_rune_circuit_plate: 2, ise_obsidian_shard: 1 }, outputs: { ise_golem_core_basic: 1 }, labor: 4, energy: 3 },
  { id: 'rec_ise_34_arcane_furnace', nameTh: 'สร้างเตาหลอมพลังมานา', world: 'isekai', ind: 'ind_ise_mana_infrastructure', fac: 'mana_grid_works', inputs: { com_brick: 2, ise_mana_conduit_pipe: 1, ise_star_iron: 1 }, outputs: { ise_arcane_furnace: 1 }, labor: 3, energy: 2 },
  { id: 'rec_ise_35_healing_cradle', nameTh: 'ประกอบเตียงฟื้นฟูวงจรเวท', world: 'isekai', ind: 'ind_ise_arcane_medicine', fac: 'healing_sanctuary', inputs: { com_furniture: 1, ise_rune_circuit_plate: 1, ise_sunbloom_petal: 2 }, outputs: { ise_healing_cradle: 1 }, labor: 3, energy: 2 },
  { id: 'rec_ise_36_spatial_pouch', nameTh: 'ถักทอกระเป๋ามิติสำหรับพ่อค้า', world: 'isekai', ind: 'ind_ise_spatial_storage', fac: 'spatial_atelier', inputs: { com_leather: 1, ise_enchanted_thread: 2, ise_refined_mana_crystal: 1 }, outputs: { ise_spatial_pouch_small: 1 }, labor: 3, energy: 2 },
  { id: 'rec_ise_37_rune_sword', nameTh: 'ตีดาบเหล็กกล้าจารึกรูน', world: 'isekai', ind: 'ind_ise_arcane_weapons', fac: 'arcane_smithery', inputs: { ise_star_iron: 1, com_leather: 1 }, outputs: { ise_iron_rune_sword: 1 }, labor: 2, energy: 2 },
  { id: 'rec_ise_38_mithril_blade', nameTh: 'ตีดาบมิธริลเสริมกระแสมานา', world: 'isekai', ind: 'ind_ise_arcane_weapons', fac: 'arcane_smithery', inputs: { ise_mithril_ingot: 2, ise_refined_mana_crystal: 1 }, outputs: { ise_mithril_blade: 1 }, labor: 3, energy: 3 },
  { id: 'rec_ise_39_crystal_staff', nameTh: 'ประกอบคทาผลึกประสานธาตุ', world: 'isekai', ind: 'ind_ise_arcane_weapons', fac: 'arcane_smithery', inputs: { com_timber: 1, ise_refined_mana_crystal: 1, ise_arcane_silver: 1 }, outputs: { ise_crystal_staff: 1 }, labor: 3, energy: 2 },
  { id: 'rec_ise_40_ward_beacon', nameTh: 'ประกอบเสาแสงไล่มอนสเตอร์', world: 'isekai', ind: 'ind_ise_ward_security', fac: 'ward_workshop', inputs: { ise_ward_anchor: 1, ise_mana_lantern: 1 }, outputs: { ise_beast_repellent_beacon: 1 }, labor: 2, energy: 1 },
  // HUNTER (40 — ALL STRICTLY requiresPostFirstGate: true!)
  { id: 'rec_hun_01_dim_alloy', nameTh: 'หลอมโลหะผสมต่างมิติ', world: 'hunter', ind: 'ind_hun_dimensional_metallurgy', fac: 'rift_metallurgy_plant', inputs: { hun_raw_gate_ore: 2, com_steel_bar: 1 }, outputs: { hun_dimensional_alloy: 2 }, byproducts: { hun_recycled_gate_scrap: 1 }, labor: 3, energy: 3 },
  { id: 'rec_hun_02_rift_fiber', nameTh: 'สังเคราะห์เส้นใยรอยแยก', world: 'hunter', ind: 'ind_hun_dimensional_metallurgy', fac: 'rift_metallurgy_plant', inputs: { hun_gate_chitin: 2, hun_monster_sinew: 1 }, outputs: { hun_rift_fiber: 2 }, labor: 2, energy: 2 },
  { id: 'rec_hun_03_mana_polymer', nameTh: 'สังเคราะห์พอลิเมอร์พลังงานต่างมิติ', world: 'hunter', ind: 'ind_hun_dimensional_metallurgy', fac: 'rift_metallurgy_plant', inputs: { hun_gate_mineral_slurry: 1, com_refined_fuel: 1 }, outputs: { hun_mana_infused_polymer: 2 }, labor: 2, energy: 2 },
  { id: 'rec_hun_04_rift_ceramic', nameTh: 'เผาเซรามิกกันความร้อนระดับเกต', world: 'hunter', ind: 'ind_hun_dimensional_metallurgy', fac: 'rift_metallurgy_plant', inputs: { hun_raw_gate_ore: 1, com_clay: 2 }, outputs: { hun_rift_ceramic: 2 }, labor: 2, energy: 2 },
  { id: 'rec_hun_05_carbon_mesh', nameTh: 'ทอแผ่นตาข่ายคาร์บอน-รอยแยก', world: 'hunter', ind: 'ind_hun_dimensional_metallurgy', fac: 'rift_metallurgy_plant', inputs: { hun_rift_fiber: 1, hun_mana_infused_polymer: 1 }, outputs: { hun_carbon_rift_mesh: 2 }, labor: 3, energy: 2 },
  { id: 'rec_hun_06_shield_laminate', nameTh: 'อัดแผ่นลามิเนตดูดซับแรงกระแทก', world: 'hunter', ind: 'ind_hun_dimensional_metallurgy', fac: 'rift_metallurgy_plant', inputs: { hun_gate_chitin: 2, hun_rift_ceramic: 1 }, outputs: { hun_shield_laminate: 2 }, labor: 3, energy: 2 },
  { id: 'rec_hun_07_coolant', nameTh: 'ผสมน้ำยาหล่อเย็นพลังงานมิติ', world: 'hunter', ind: 'ind_hun_dimensional_metallurgy', fac: 'rift_metallurgy_plant', inputs: { com_purified_water: 2, hun_gate_mineral_slurry: 1 }, outputs: { hun_aether_coolant: 2 }, labor: 2, energy: 1 },
  { id: 'rec_hun_08_neutralizer_foam', nameTh: 'ผลิตโฟมลดการปนเปื้อนพลังงานเกต', world: 'hunter', ind: 'ind_hun_gate_safety', fac: 'decon_operations', inputs: { com_soap_hygiene: 2, hun_bio_extract: 1 }, outputs: { hun_neutralizer_foam: 3 }, labor: 2, energy: 1 },
  { id: 'rec_hun_09_containment_seal', nameTh: 'ผลิตซีลกักเก็บสารพลังงานต่างมิติ', world: 'hunter', ind: 'ind_hun_gate_logistics', fac: 'hazmat_logistics', inputs: { hun_mana_infused_polymer: 1, com_copper_wire: 1 }, outputs: { hun_containment_seal: 2 }, labor: 2, energy: 1 },
  { id: 'rec_hun_10_recycle_scrap', nameTh: 'หลอมรีไซเคิลเศษโลหะเกต', world: 'hunter', ind: 'ind_hun_core_recycling', fac: 'core_recycling_plant', inputs: { hun_recycled_gate_scrap: 3 }, outputs: { hun_dimensional_alloy: 1 }, labor: 2, energy: 2 },
  { id: 'rec_hun_11_power_cell', nameTh: 'ประกอบเซลล์พลังงานมิติเสถียร', world: 'hunter', ind: 'ind_hun_core_processing', fac: 'core_refinery', inputs: { hun_core_e_rank: 2, hun_containment_seal: 1 }, outputs: { hun_stabilized_power_cell: 2 }, byproducts: { hun_depleted_core_shell: 1 }, labor: 2, energy: 2 },
  { id: 'rec_hun_12_micro_battery', nameTh: 'ผลิตแบตเตอรี่ไมโครคอร์พลเรือน', world: 'hunter', ind: 'ind_hun_civilian_adaptation', fac: 'civil_tech_plant', inputs: { hun_core_e_rank: 1, com_copper_wire: 1 }, outputs: { hun_micro_core_battery: 2 }, labor: 2, energy: 1 },
  { id: 'rec_hun_13_grid_module', nameTh: 'ประกอบโมดูลโรงไฟฟ้าพลังงานต่างมิติ', world: 'hunter', ind: 'ind_hun_dimensional_energy', fac: 'dim_power_plant', inputs: { hun_core_c_rank: 1, hun_core_inverter: 1, hun_aether_coolant: 1 }, outputs: { hun_grid_core_module: 1 }, labor: 4, energy: 3 },
  { id: 'rec_hun_14_capacitor', nameTh: 'ผลิตตัวเก็บประจุความหนาแน่นสูง', world: 'hunter', ind: 'ind_hun_core_processing', fac: 'core_refinery', inputs: { hun_core_d_rank: 1, com_copper_wire: 2 }, outputs: { hun_core_capacitor: 2 }, labor: 3, energy: 2 },
  { id: 'rec_hun_15_inverter', nameTh: 'ประกอบอินเวอร์เตอร์แปลงพลังงานมิติ', world: 'hunter', ind: 'ind_hun_dimensional_energy', fac: 'dim_power_plant', inputs: { hun_precision_microchip: 1, com_copper_wire: 2 }, outputs: { hun_core_inverter: 1 }, labor: 3, energy: 2 },
  { id: 'rec_hun_16_wave_sensor', nameTh: 'ประกอบเซนเซอร์ตรวจจับคลื่นเกต', world: 'hunter', ind: 'ind_hun_gate_sensors', fac: 'sensor_electronics', inputs: { com_precision_tools: 1, hun_core_e_rank: 1, com_copper_wire: 1 }, outputs: { hun_gate_wave_sensor: 1 }, labor: 2, energy: 2, tech: ['tech_hun_01_gate_wave_telemetry'], bonus: 1.25 },
  { id: 'rec_hun_17_rank_scanner', nameTh: 'ประกอบเครื่องวัดระดับพลังงานผู้ตื่นพลัง', world: 'hunter', ind: 'ind_hun_gate_sensors', fac: 'sensor_electronics', inputs: { hun_gate_wave_sensor: 1, com_glass: 1 }, outputs: { hun_rank_scanner: 1 }, labor: 3, energy: 2 },
  { id: 'rec_hun_18_break_warning', nameTh: 'ประกอบระบบเตือนภัย Gate Break', world: 'hunter', ind: 'ind_hun_gate_sensors', fac: 'sensor_electronics', inputs: { hun_gate_wave_sensor: 1, hun_precision_microchip: 1 }, outputs: { hun_break_early_warning: 1 }, labor: 3, energy: 2 },
  { id: 'rec_hun_19_tactical_hud', nameTh: 'ประกอบแว่นแสดงข้อมูลสนามรบ', world: 'hunter', ind: 'ind_hun_gate_sensors', fac: 'sensor_electronics', inputs: { hun_precision_microchip: 1, com_glass: 1 }, outputs: { hun_tactical_hud_visor: 1 }, labor: 3, energy: 2 },
  { id: 'rec_hun_20_bio_band', nameTh: 'ผลิตสายรัดวัดสัญญาณชีพในเกต', world: 'hunter', ind: 'ind_hun_gate_sensors', fac: 'sensor_electronics', inputs: { com_copper_wire: 1, hun_micro_core_battery: 1 }, outputs: { hun_bio_telemetry_band: 2 }, labor: 2, energy: 1 },
  { id: 'rec_hun_21_mapper_drone', nameTh: 'ประกอบโดรนสำรวจภายในเกต', world: 'hunter', ind: 'ind_hun_robotics_automation', fac: 'robotics_plant', inputs: { hun_precision_microchip: 1, hun_micro_core_battery: 1, hun_carbon_rift_mesh: 1 }, outputs: { hun_rift_mapper_drone: 1 }, labor: 3, energy: 2 },
  { id: 'rec_hun_22_comms_relay', nameTh: 'ประกอบเสาทวนสัญญาณสื่อสารทะลุมิติ', world: 'hunter', ind: 'ind_hun_gate_sensors', fac: 'sensor_electronics', inputs: { hun_stabilized_power_cell: 1, com_copper_wire: 2 }, outputs: { hun_comms_relay_beacon: 1 }, labor: 3, energy: 2 },
  { id: 'rec_hun_23_dosimeter', nameTh: 'ผลิตเครื่องวัดรังสีพลังงานต่างมิติ', world: 'hunter', ind: 'ind_hun_gate_sensors', fac: 'sensor_electronics', inputs: { com_precision_tools: 1, com_glass: 1 }, outputs: { hun_radiation_dosimeter: 2 }, labor: 2, energy: 1 },
  { id: 'rec_hun_24_combat_blade', nameTh: 'ผลิตดาบยุทธวิธีโลหะผสมต่างมิติ', world: 'hunter', ind: 'ind_hun_hunter_weapons', fac: 'tactical_armory', inputs: { hun_dimensional_alloy: 1, com_leather: 1 }, outputs: { hun_alloy_combat_blade: 1 }, labor: 2, energy: 2 },
  { id: 'rec_hun_25_kinetic_spear', nameTh: 'ผลิตหอกเสริมพลังงานจลน์', world: 'hunter', ind: 'ind_hun_hunter_weapons', fac: 'tactical_armory', inputs: { hun_dimensional_alloy: 1, hun_core_e_rank: 1 }, outputs: { hun_kinetic_spear: 1 }, labor: 3, energy: 2 },
  { id: 'rec_hun_26_rift_vest', nameTh: 'ผลิตเสื้อเกราะใยรอยแยก', world: 'hunter', ind: 'ind_hun_hunter_armor', fac: 'armor_fabrication', inputs: { hun_rift_fiber: 2, hun_shield_laminate: 1 }, outputs: { hun_ballistic_rift_vest: 1 }, labor: 3, energy: 2 },
  { id: 'rec_hun_27_vanguard_suit', nameTh: 'ผลิตชุดเกราะแนวหน้าต้านอสูรระดับสูง', world: 'hunter', ind: 'ind_hun_hunter_armor', fac: 'armor_fabrication', inputs: { hun_dimensional_alloy: 2, hun_shield_laminate: 2, hun_stabilized_power_cell: 1 }, outputs: { hun_heavy_vanguard_suit: 1 }, labor: 4, energy: 3 },
  { id: 'rec_hun_28_exo_frame', nameTh: 'ประกอบโครงช่วยเสริมแรงสำหรับผู้ไม่ตื่นพลัง', world: 'hunter', ind: 'ind_hun_hunter_armor', fac: 'armor_fabrication', inputs: { hun_dimensional_alloy: 1, hun_stabilized_power_cell: 1, com_machine_parts: 2 }, outputs: { hun_exo_assist_frame: 1 }, labor: 4, energy: 3 },
  { id: 'rec_hun_29_pulse_carbine', nameTh: 'ประกอบปืนพัลส์พลังงานผลึกมิติ', world: 'hunter', ind: 'ind_hun_hunter_weapons', fac: 'tactical_armory', inputs: { hun_dimensional_alloy: 1, hun_core_capacitor: 1 }, outputs: { hun_pulse_carbine: 1 }, labor: 3, energy: 2 },
  { id: 'rec_hun_30_barrier_proj', nameTh: 'ประกอบเครื่องสร้างโล่พลังงานพกพา', world: 'hunter', ind: 'ind_hun_hunter_armor', fac: 'armor_fabrication', inputs: { hun_stabilized_power_cell: 1, hun_core_capacitor: 1 }, outputs: { hun_barrier_projector: 1 }, labor: 3, energy: 2 },
  { id: 'rec_hun_31_hazmat_suit', nameTh: 'ผลิตชุดป้องกันสารปนเปื้อนเกต', world: 'hunter', ind: 'ind_hun_gate_safety', fac: 'decon_operations', inputs: { hun_mana_infused_polymer: 1, com_work_uniform: 1 }, outputs: { hun_hazmat_rift_suit: 1 }, labor: 2, energy: 1 },
  { id: 'rec_hun_32_trauma_gel', nameTh: 'สังเคราะห์เจลสมานแผลฉุกเฉิน', world: 'hunter', ind: 'ind_hun_hunter_medical', fac: 'biomed_facility', inputs: { hun_bio_extract: 1, com_medical_kit: 1 }, outputs: { hun_trauma_nano_gel: 2 }, labor: 2, energy: 1 },
  { id: 'rec_hun_33_stim_pack', nameTh: 'ผลิตชุดฟื้นฟูร่างกายหลังภารกิจ', world: 'hunter', ind: 'ind_hun_hunter_medical', fac: 'biomed_facility', inputs: { hun_bio_extract: 1, com_preserved_food: 1 }, outputs: { hun_stim_recovery_pack: 2 }, labor: 2, energy: 1 },
  { id: 'rec_hun_34_decon_kit', nameTh: 'ประกอบชุดล้างสารปนเปื้อนภาคสนาม', world: 'hunter', ind: 'ind_hun_gate_safety', fac: 'decon_operations', inputs: { hun_neutralizer_foam: 1, com_purified_water: 1 }, outputs: { hun_decon_kit: 2 }, labor: 2, energy: 1 },
  { id: 'rec_hun_35_containment_crate', nameTh: 'สร้างตู้คอนเทนเนอร์ขนส่งวัสดุต่างมิติ', world: 'hunter', ind: 'ind_hun_gate_logistics', fac: 'hazmat_logistics', inputs: { com_steel_bar: 2, hun_containment_seal: 2 }, outputs: { hun_containment_crate: 1 }, labor: 3, energy: 2 },
  { id: 'rec_hun_36_microchip', nameTh: 'ผลิตไมโครชิปทนคลื่นมิติ', world: 'hunter', ind: 'ind_hun_microelectronics', fac: 'cleanroom_fab', inputs: { com_copper_wire: 1, hun_core_e_rank: 1, com_glass: 1 }, outputs: { hun_precision_microchip: 2 }, labor: 3, energy: 3 },
  { id: 'rec_hun_37_robot_arm', nameTh: 'ประกอบแขนกลอุตสาหกรรมอัตโนมัติ', world: 'hunter', ind: 'ind_hun_robotics_automation', fac: 'robotics_plant', inputs: { com_machine_parts: 2, hun_precision_microchip: 1, hun_dimensional_alloy: 1 }, outputs: { hun_industrial_robot_arm: 1 }, labor: 4, energy: 3 },
  { id: 'rec_hun_38_composite_beam', nameTh: 'ผลิตคานโครงสร้างคอมโพสิตต้านภัยเกต', world: 'hunter', ind: 'ind_hun_advanced_construction', fac: 'composite_works', inputs: { com_steel_bar: 2, hun_carbon_rift_mesh: 1 }, outputs: { hun_composite_beam: 2 }, labor: 3, energy: 2 },
  { id: 'rec_hun_39_air_scrubber', nameTh: 'ประกอบเครื่องฟอกอากาศกำจัดฝุ่นเกต', world: 'hunter', ind: 'ind_hun_civilian_adaptation', fac: 'civil_tech_plant', inputs: { com_machine_parts: 1, hun_micro_core_battery: 1 }, outputs: { hun_air_scrubber_core: 2 }, labor: 2, energy: 2 },
  { id: 'rec_hun_40_dim_stabilizer', nameTh: 'ประกอบเครื่องควบคุมเสถียรภาพสนามมิติ', world: 'hunter', ind: 'ind_hun_power_research', fac: 'dimensional_lab', inputs: { hun_core_b_rank: 1, hun_superconductor_coil: 1, hun_precision_microchip: 2 }, outputs: { hun_dimensional_stabilizer: 1 }, labor: 5, energy: 4 },
];

export const PRODUCTION_RECIPES_120: ProductionRecipe2[] = RECIPE_SEEDS_120.map((r) => ({
  recipeId: r.id,
  nameTh: r.nameTh,
  worldScope: r.world,
  requiresPostFirstGate: r.world === 'hunter',
  industryId: r.ind,
  requiredTechnologyIds: r.tech ?? [],
  requiredFacilityType: r.fac,
  inputCommodities: r.inputs,
  requiredSkillKey: r.world === 'isekai' ? 'arcane_craft' : r.world === 'hunter' ? 'tech_engineering' : 'trade_craft',
  laborUnitsRequired: r.labor,
  energyUnitsRequired: r.energy,
  productionDurationMonths: 1,
  outputCommodities: r.outputs,
  byproducts: r.byproducts ?? {},
  wasteRatio: 0.05,
  maintenanceWearPerRun: 1.5,
  techEfficiencyBonusMultiplier: r.bonus ?? 1.15,
}));

// Populate commodity.productionRecipeIds cleanly from recipes
const recipeMapByOutput: Record<string, string[]> = {};
for (const rec of PRODUCTION_RECIPES_120) {
  for (const outId of Object.keys(rec.outputCommodities)) {
    if (!recipeMapByOutput[outId]) recipeMapByOutput[outId] = [];
    recipeMapByOutput[outId].push(rec.recipeId);
  }
}
for (const com of COMMODITY_DEFINITIONS_240) {
  com.productionRecipeIds = recipeMapByOutput[com.commodityId] ?? [];
}

// =========================================================================
// 4. 80 BUSINESS ARCHETYPES (Section 18 & 47: 28 COMMON + 26 ISEKAI + 26 HUNTER)
// =========================================================================

const LEGAL_FORMS_ROTATION: BusinessLegalForm2[] = [
  'SOLE_PROPRIETORSHIP',
  'FAMILY_BUSINESS',
  'PARTNERSHIP',
  'PRIVATE_COMPANY',
  'COOPERATIVE',
  'PUBLIC_COMPANY',
];

const STRATEGY_ROTATION: BusinessStrategyType2[] = [
  'COST_EFFICIENCY',
  'PRODUCT_QUALITY',
  'INNOVATION',
  'MARKET_EXPANSION',
  'CUSTOMER_SERVICE',
  'SPECIALIZED_PRODUCTION',
  'LOCAL_COMMUNITY',
  'FINANCIAL_STABILITY',
  'LONG_TERM_GROWTH',
];

function buildBusinessArchetypes80(): BusinessArchetype2[] {
  const result: BusinessArchetype2[] = [];
  const specs: Array<{ world: 'common' | 'isekai' | 'hunter'; count: number; prefix: string }> = [
    { world: 'common', count: 28, prefix: 'biz_com' },
    { world: 'isekai', count: 26, prefix: 'biz_ise' },
    { world: 'hunter', count: 26, prefix: 'biz_hun' },
  ];

  const commonNames = [
    'ฟาร์มธัญพืชครอบครัว', 'โรงสีข้าวและแป้งท้องถิ่น', 'ร้านเบเกอรี่และอาหารอบชุมชน', 'กิจการผักผลไม้สดประจำภูมิภาค',
    'ฟาร์มปศุสัตว์และโคนม', 'โรงแปรรูปและถนอมอาหาร', 'โรงเลื่อยไม้และวัสดุก่อสร้าง', 'เหมืองแร่และหินก่อสร้าง',
    'โรงเผาอิฐและปูนซีเมนต์', 'โรงหลอมโลหะและเหล็กกล้า', 'โรงกลึงเครื่องมือและอะไหล่', 'โรงทอผ้าและสิ่งทอภูมิภาค',
    'ร้านตัดเย็บเครื่องนุ่งห่ม', 'โรงฟอกหนังและเครื่องหนัง', 'โรงงานเฟอร์นิเจอร์และเครื่องเรือน', 'โรงพิมพ์หนังสือและตำรา',
    'กิจการขนส่งและโลจิสติกส์', 'ห้างค้าส่งและตลาดกระจายสินค้า', 'คลินิกและร้านเวชภัณฑ์', 'สถาบันฝึกอบรมวิชาชีพ',
    'สำนักงานบัญชีและที่ปรึกษาธุรกิจ', 'สำนักงานวิศวกรรมและก่อสร้าง', 'ห้องปฏิบัติการตรวจสอบคุณภาพ', 'โรงแรมและร้านอาหารนักเดินทาง',
    'สหกรณ์เกษตรกรท้องถิ่น', 'กิจการพลังงานและน้ำสะอาด', 'บริษัทการค้าระหว่างภูมิภาค', 'กลุ่มธุรกิจครอบครัวและโฮลดิ้ง',
  ];

  const isekaiNames = [
    'สวนสมุนไพรรับมานา', 'ฟาร์มข้าวสาลีพลังชีวิต', 'เหมืองผลึกมานาชายแดน', 'โรงเจียระไนและฟื้นฟูผลึก',
    'ห้องปรุงยาฟื้นฟูประจำเมือง', 'สำนักเล่นแร่แปรธาตุชั้นสูง', 'โรงหลอมมิธริลและเหล็กดารา', 'โรงงานกระดาษหนังและหมึกเวท',
    'สำนักจารึกวงจรรูนมาตรฐาน', 'สำนักพิมพ์ตำราเวทและม้วนคาถา', 'โรงช่างโคมไฟและเครื่องกรองน้ำรูน', 'โรงผลิตหีบแช่เย็นและเครื่องมือเกษตรเวท',
    'สำนักตีดาบและศาสตราเวท', 'ร้านตัดเย็บเสื้อคลุมต้านเวท', 'หอประกอบเครื่องโทรเลขผลึก', 'อู่ต่อเลื่อนขนส่งพยุงแรงเวท',
    'โรงหลอมโกเลมงานโยธา', 'วิหารเวชศาสตร์และเตียงฟื้นฟู', 'ห้องช่างกระเป๋ามิติการค้า', 'กิจการติดตั้งโครงข่ายมานา',
    'สมาคมคุ้มกันคาราวานและเขตแดน', 'สถาบันวิจัยมาตรวัดมานา', 'กองคาราวานค้าขายต่างอาณาจักร', 'หอรับฝากทรัพย์สินและตั๋วแลกเงิน',
    'สหกรณ์ช่างรูนและผู้ผลิตเวท', 'เครือพาณิชย์อารยธรรมเวทมนตร์',
  ];

  const hunterNames = [
    'บริษัทคัดแยกและจัดหาแร่เกต', 'โรงงานแปรรูปผลึกพลังงานต่างมิติ', 'โรงหลอมโลหะผสมต่างมิติ', 'บริษัทเส้นใยรอยแยกและลามิเนต',
    'โรงงานอาวุธยุทธวิธีฮันเตอร์', 'บริษัทชุดเกราะและโครงเสริมแรง', 'บริษัทเซนเซอร์และระบบเตือนภัยเกต', 'ศูนย์ชีวการแพทย์และเจลสมานแผล',
    'บริษัทโลจิสติกส์ตู้กักเก็บวัสดุเกต', 'หน่วยบริการนิรภัยและล้างปนเปื้อน', 'บริษัทผลิตแบตเตอรี่ไมโครคอร์พลเรือน', 'โรงไฟฟ้าพลังงานผลึกต่างมิติ',
    'โรงงานไมโครชิปทนคลื่นมิติ', 'บริษัทโดรนสำรวจและหุ่นยนต์ดันเจี้ยน', 'ศูนย์วิจัยพลังงานและสนามมิติ', 'บริษัทวัสดุก่อสร้างต้านภัยเกต',
    'บริษัทเทคโนโลยีพลเรือนยุคใหม่', 'โรงงานยานยนต์พลังงานต่างมิติ', 'ศูนย์จัดซื้อและเสบียงกิลด์', 'สถาบันฝึกจำลองยุทธวิธีฮันเตอร์',
    'โรงงานรีไซเคิลแร่และผลึกเกต', 'บริษัทพัฒนาซอฟต์แวร์และเข้ารหัสข้อมูล', 'บริษัทเกษตรแนวตั้งไฮโดรโปนิกส์', 'กองทุนร่วมลงทุนเทคโนโลยีเกต',
    'บริษัทประกันภัยภารกิจและทรัพย์สิน', 'กลุ่มบริษัทอุตสาหกรรมต่างมิติข้ามชาติ',
  ];

  for (const spec of specs) {
    const names = spec.world === 'common' ? commonNames : spec.world === 'isekai' ? isekaiNames : hunterNames;
    const worldInds = INDUSTRY_DEFINITIONS_60.filter((ind) => ind.worldScope === spec.world);
    const worldRecs = PRODUCTION_RECIPES_120.filter((rec) => rec.worldScope === spec.world);

    for (let i = 0; i < spec.count; i++) {
      const ind = worldInds[i % worldInds.length];
      const rec = worldRecs[i % worldRecs.length];
      const legalForm: BusinessLegalForm2 =
        spec.world === 'isekai' && i % 5 === 0
          ? 'GUILD_ENTERPRISE'
          : LEGAL_FORMS_ROTATION[i % LEGAL_FORMS_ROTATION.length];
      const capital =
        spec.world === 'hunter'
          ? 6500 + (i % 6) * 2500
          : spec.world === 'isekai'
          ? 3800 + (i % 6) * 1800
          : 2200 + (i % 6) * 1200;

      result.push({
        archetypeId: `${spec.prefix}_${String(i + 1).padStart(2, '0')}`,
        nameTh: names[i],
        worldScope: spec.world,
        requiresPostFirstGate: spec.world === 'hunter',
        industryId: ind.industryId,
        legalForm,
        minStartingCapital: capital,
        minAgeMonths: 216, // 18 years legal business formation minimum!
        defaultRecipeIds: [rec.recipeId],
        defaultStrategy: STRATEGY_ROTATION[i % STRATEGY_ROTATION.length],
        descriptionTh: `${names[i]} ในหมวด${ind.nameTh} — ใช้เงินทุนจริง แรงงานจริง และสินค้าคงคลังจริง`,
      });
    }
  }
  return result;
}

export const BUSINESS_ARCHETYPES_80: BusinessArchetype2[] = buildBusinessArchetypes80();
