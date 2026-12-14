import {
  BusinessTemplateDefinition,
  EducationInstitutionDefinition,
  HunterSocialClassTier,
  IsekaiSocialClassTier,
  LifeGoalState,
  LifeStageType,
  LifestyleTier,
  PropertyAssetTemplate,
  WorldType
} from '../types/game';

export const LIFE_STAGE_INFO: Record<
  LifeStageType,
  { labelThai: string; ageRangeText: string; summary: string }
> = {
  EARLY_CHILDHOOD: {
    labelThai: 'วัยทารกและปฐมวัย (Early Childhood)',
    ageRangeText: '0–5 ปี',
    summary: 'เติบโตในครอบครัว ได้รับอิทธิพลจากพ่อแม่และพัฒนาบุคลิกภาพแรกเริ่ม'
  },
  CHILDHOOD_EDUCATION: {
    labelThai: 'วัยเรียนและค้นพบความสนใจ (Childhood Education)',
    ageRangeText: '6–11 ปี',
    summary: 'เข้าเรียนขั้นพื้นฐาน สร้างมิตรภาพ และพัฒนาความรู้ก่อนวัยตื่นพลัง'
  },
  ADOLESCENCE: {
    labelThai: 'วัยรุ่นและการตื่นรู้ (Adolescence)',
    ageRangeText: '12–14 ปี',
    summary: 'รับพรแห่งทวยเทพหรือเผชิญเหตุการณ์เกตแรก เริ่มฝึกทักษะและวางเป้าหมายชีวิต'
  },
  EARLY_CAREER_PATH: {
    labelThai: 'วัยเริ่มต้นเส้นทางอาชีพ (Early Career Path)',
    ageRangeText: '15–17 ปี',
    summary: 'เลือกเส้นทางชีวิตแรก ศึกษาต่อระดับสูง ฝึกงาน หรือเป็นลูกศิษย์สำนัก'
  },
  ADULT_LIFE: {
    labelThai: 'วัยผู้ใหญ่และสร้างเนื้อสร้างตัว (Adult Life)',
    ageRangeText: '18–30 ปี',
    summary: 'ประกอบอาชีพเต็มตัว ลงทุน เริ่มต้นธุรกิจ และสร้างครอบครัว'
  },
  ESTABLISHED_LIFE: {
    labelThai: 'วัยมั่นคงและขยายอิทธิพล (Established Life)',
    ageRangeText: '31–50 ปี',
    summary: 'ก้าวหน้าสู่ระดับผู้บริหาร สร้างความมั่งคั่ง เลี้ยงดูลูกหลาน และมีบทบาทในสังคม'
  },
  LATE_LIFE: {
    labelThai: 'วัยอาวุโสและการสืบทอดมรดก (Late Life)',
    ageRangeText: '51 ปีขึ้นไป',
    summary: 'เป็นที่ปรึกษา เกษียณอายุ ถ่ายทอดวิชาความรู้ และเตรียมมรดกให้คนรุ่นหลัง'
  }
};

export function getLifeStageForAgeYears(ageYears: number): LifeStageType {
  if (ageYears <= 5) return 'EARLY_CHILDHOOD';
  if (ageYears <= 11) return 'CHILDHOOD_EDUCATION';
  if (ageYears <= 14) return 'ADOLESCENCE';
  if (ageYears <= 17) return 'EARLY_CAREER_PATH';
  if (ageYears <= 30) return 'ADULT_LIFE';
  if (ageYears <= 50) return 'ESTABLISHED_LIFE';
  return 'LATE_LIFE';
}

export const LIFESTYLE_CONFIG: Record<
  LifestyleTier,
  {
    labelThai: string;
    baseMonthlyCostIsekai: number;
    baseMonthlyCostHunter: number;
    moodBonus: number;
    healthBonus: number;
    reputationMod: number;
    minRecommendedIncome: number;
  }
> = {
  POOR: {
    labelThai: 'อัตคัดประหยัดสุดขีด (Poor)',
    baseMonthlyCostIsekai: 12,
    baseMonthlyCostHunter: 18,
    moodBonus: -1.2,
    healthBonus: -0.6,
    reputationMod: -4,
    minRecommendedIncome: 0
  },
  MODEST: {
    labelThai: 'พอเพียงเรียบง่าย (Modest)',
    baseMonthlyCostIsekai: 26,
    baseMonthlyCostHunter: 36,
    moodBonus: 0,
    healthBonus: 0,
    reputationMod: 0,
    minRecommendedIncome: 35
  },
  COMFORTABLE: {
    labelThai: 'สะดวกสบายมั่นคง (Comfortable)',
    baseMonthlyCostIsekai: 68,
    baseMonthlyCostHunter: 88,
    moodBonus: 0.8,
    healthBonus: 0.4,
    reputationMod: 5,
    minRecommendedIncome: 110
  },
  WEALTHY: {
    labelThai: 'มั่งคั่งหรูหรา (Wealthy)',
    baseMonthlyCostIsekai: 190,
    baseMonthlyCostHunter: 230,
    moodBonus: 1.6,
    healthBonus: 0.8,
    reputationMod: 12,
    minRecommendedIncome: 350
  },
  LUXURY: {
    labelThai: 'ชนชั้นสูงระดับอภิสิทธิ์ชน (Luxury)',
    baseMonthlyCostIsekai: 520,
    baseMonthlyCostHunter: 640,
    moodBonus: 2.5,
    healthBonus: 1.2,
    reputationMod: 22,
    minRecommendedIncome: 950
  }
};

// =====================================================
// SECTION 4: ADVANCED EDUCATION INSTITUTIONS (14 TOTAL)
// =====================================================
export const EDUCATION_INSTITUTIONS: EducationInstitutionDefinition[] = [
  // ISEKAI (7 Institutions)
  {
    id: 'edu_isekai_family',
    name: 'การเรียนรู้และฝึกวิชาจากครอบครัว',
    world: 'isekai',
    educationType: 'family_learning',
    entryRequirements: { minAgeYears: 6, maxAgeYears: 15 },
    tuitionPerMonth: 0,
    totalTuition: 0,
    durationMonths: 18,
    skillsGranted: ['sk_common_first_aid'],
    careerOpportunities: ['isekai_apprentice_adventurer', 'isekai_merchant_peddler', 'isekai_squire_soldier'],
    reputation: 25,
    description: 'เรียนรู้ทักษะการเอาตัวรอด การอ่านเขียนพื้นฐาน และวิชาชีพประจำตระกูลจากบิดามารดา'
  },
  {
    id: 'edu_isekai_community',
    name: 'โรงเรียนชุมชนวิหารเอลโดรา',
    world: 'isekai',
    educationType: 'general_school',
    entryRequirements: { minAgeYears: 6, maxAgeYears: 16 },
    tuitionPerMonth: 4,
    totalTuition: 96,
    durationMonths: 24,
    skillsGranted: ['sk_common_diplomacy'],
    careerOpportunities: ['isekai_merchant_peddler', 'isekai_squire_soldier', 'isekai_blacksmith_artisan'],
    reputation: 42,
    description: 'ศึกษาการคำนวณ ประวัติศาสตร์ทวีป และมารยาทสังคมร่วมกับเยาวชนในเขตเมือง'
  },
  {
    id: 'edu_isekai_noble_academy',
    name: 'วิทยาลัยขุนนางและการปกครองหลวง',
    world: 'isekai',
    educationType: 'noble_academy',
    entryRequirements: { minAgeYears: 12, maxAgeYears: 24, minInt: 28, minSocialClassScore: 45 },
    tuitionPerMonth: 35,
    totalTuition: 840,
    durationMonths: 24,
    skillsGranted: ['sk_common_diplomacy', 'sk_common_tactics'],
    careerOpportunities: ['isekai_royal_knight', 'isekai_arcane_scholar', 'isekai_noble_lord', 'isekai_royal_chancellor'],
    reputation: 88,
    description: 'สถาบันชั้นสูงสำหรับบุตรหลานขุนนางและผู้มีเกียรติ ศึกษารัฐศาสตร์ การทูต และยุทธศาสตร์'
  },
  {
    id: 'edu_isekai_magic_academy',
    name: 'สถาบันมนตราหลวงแห่งหอคอยศิลาดารา',
    world: 'isekai',
    educationType: 'magic_institute',
    entryRequirements: { minAgeYears: 12, maxAgeYears: 28, minInt: 30, minMana: 25 },
    tuitionPerMonth: 28,
    totalTuition: 840,
    durationMonths: 30,
    skillsGranted: ['sk_isekai_elemental_magic', 'sk_isekai_mana_circulation'],
    careerOpportunities: ['isekai_apprentice_mage', 'isekai_court_mage', 'isekai_temple_healer', 'isekai_magic_professor'],
    reputation: 92,
    description: 'สถาบันเวทมนตร์อันดับหนึ่งของทวีป ฝึกฝนการโคจรมานา ศาสตร์อักขระ และเวทมนตร์ธาตุ'
  },
  {
    id: 'edu_isekai_knight_order',
    name: 'สำนักฝึกอัศวินและยุทธวิธีราชสีห์ทองคำ',
    world: 'isekai',
    educationType: 'knight_academy',
    entryRequirements: { minAgeYears: 12, maxAgeYears: 25, minStr: 25 },
    tuitionPerMonth: 20,
    totalTuition: 480,
    durationMonths: 24,
    skillsGranted: ['sk_isekai_aura_blade', 'sk_common_tactics'],
    careerOpportunities: ['isekai_squire_soldier', 'isekai_royal_knight', 'isekai_vanguard_adventurer'],
    reputation: 84,
    description: 'ฝึกวิชาดาบออร่า การจัดกระบวนทัพ และวินัยอัศวินเพื่อเข้ารับราชการกองทัพหลวง'
  },
  {
    id: 'edu_isekai_craftsman_guild',
    name: 'สำนักช่างฝีมือและเล่นแร่แปรธาตุหลวง',
    world: 'isekai',
    educationType: 'craftsman_guild',
    entryRequirements: { minAgeYears: 12, maxAgeYears: 30, minInt: 20, minStr: 18 },
    tuitionPerMonth: 14,
    totalTuition: 336,
    durationMonths: 24,
    skillsGranted: ['sk_isekai_alchemy_forge'],
    careerOpportunities: ['isekai_blacksmith_artisan', 'isekai_grand_artificer', 'isekai_merchant_peddler'],
    reputation: 75,
    description: 'ฝึกฝนการหลอมโลหะเวท การสกัดสมุนไพรโพชั่น และการสลักรูนยุทธภัณฑ์'
  },
  {
    id: 'edu_isekai_private_master',
    name: 'การฝากตัวเป็นศิษย์เอกของปรมาจารย์เร้นกาย',
    world: 'isekai',
    educationType: 'private_mentor',
    entryRequirements: { minAgeYears: 10, maxAgeYears: 35, minInt: 24 },
    tuitionPerMonth: 22,
    totalTuition: 396,
    durationMonths: 18,
    skillsGranted: ['sk_isekai_mana_circulation', 'sk_common_tactics'],
    careerOpportunities: ['isekai_vanguard_adventurer', 'isekai_court_mage', 'isekai_arcane_scholar'],
    reputation: 80,
    description: 'ได้รับการถ่ายทอดเคล็ดวิชาเฉพาะทางตัวต่อตัวจากยอดฝีมือหรือมหาปราชญ์'
  },

  // HUNTER WORLD (7 Institutions)
  {
    id: 'edu_hunter_general_school',
    name: 'โรงเรียนมัธยมสามัญนีโอ-แบงค็อก',
    world: 'hunter',
    educationType: 'general_school',
    entryRequirements: { minAgeYears: 6, maxAgeYears: 18 },
    tuitionPerMonth: 5,
    totalTuition: 120,
    durationMonths: 24,
    skillsGranted: ['sk_common_first_aid'],
    careerOpportunities: ['hunter_civilian_worker', 'hunter_porter', 'hunter_assoc_officer'],
    reputation: 45,
    description: 'หลักสูตรการศึกษาขั้นพื้นฐานยุคเกต ควบคู่การฝึกซ้อมอพยพภัยพิบัติดันเจี้ยนเบรก'
  },
  {
    id: 'edu_hunter_vocational',
    name: 'วิทยาลัยเทคนิคและสายอาชีพยุคเกต',
    world: 'hunter',
    educationType: 'vocational_school',
    entryRequirements: { minAgeYears: 14, maxAgeYears: 26 },
    tuitionPerMonth: 12,
    totalTuition: 216,
    durationMonths: 18,
    skillsGranted: ['sk_hunter_ether_tech'],
    careerOpportunities: ['hunter_porter', 'hunter_tactical_analyst', 'hunter_civilian_worker', 'hunter_corp_entrepreneur'],
    reputation: 64,
    description: 'ฝึกทักษะช่างเทคนิคหินเวท การซ่อมบำรุงอุปกรณ์เรด และการจัดการโลจิสติกส์หน้าเกต'
  },
  {
    id: 'edu_hunter_university',
    name: 'มหาวิทยาลัยมหานครนีโอ-แบงค็อก',
    world: 'hunter',
    educationType: 'university',
    entryRequirements: { minAgeYears: 17, maxAgeYears: 32, minInt: 32 },
    tuitionPerMonth: 28,
    totalTuition: 840,
    durationMonths: 30,
    skillsGranted: ['sk_common_diplomacy', 'sk_common_tactics'],
    careerOpportunities: ['hunter_assoc_officer', 'hunter_corp_entrepreneur', 'hunter_guild_executive', 'hunter_government_minister'],
    reputation: 85,
    description: 'ศึกษาระดับปริญญาด้านบริหารธุรกิจ กฎหมายฮันเตอร์ และรัฐประศาสนศาสตร์'
  },
  {
    id: 'edu_hunter_gate_institute',
    name: 'สถาบันวิจัยวิทยาศาสตร์เกตและพลังงานอีเธอร์',
    world: 'hunter',
    educationType: 'gate_research_institute',
    entryRequirements: { minAgeYears: 17, maxAgeYears: 38, minInt: 40 },
    tuitionPerMonth: 36,
    totalTuition: 1080,
    durationMonths: 30,
    skillsGranted: ['sk_hunter_ether_tech', 'sk_hunter_radar_perception'],
    careerOpportunities: ['hunter_gate_researcher', 'hunter_tactical_analyst', 'hunter_chief_scientist'],
    reputation: 94,
    description: 'สถาบันวิจัยชั้นนำระดับประเทศ ศึกษาฟิสิกส์รอยแยกมิติและนิเวศวิทยามอนสเตอร์'
  },
  {
    id: 'edu_hunter_combat_academy',
    name: 'สถาบันฝึกยุทธวิธีฮันเตอร์และกองกำลังป้องกันเกต',
    world: 'hunter',
    educationType: 'hunter_academy',
    entryRequirements: { minAgeYears: 14, maxAgeYears: 28, minStr: 22 },
    tuitionPerMonth: 24,
    totalTuition: 576,
    durationMonths: 24,
    skillsGranted: ['sk_hunter_shadow_step', 'sk_common_tactics'],
    careerOpportunities: ['hunter_licensed_e', 'hunter_strike_member', 'hunter_defense_soldier', 'hunter_assoc_inspector'],
    reputation: 88,
    description: 'ฝึกการต่อสู้ในสภาพแวดล้อมจำลองของเกต การทำงานเป็นทีมเรด และการใช้อาวุธหินเวท'
  },
  {
    id: 'edu_hunter_professional_cert',
    name: 'หลักสูตรประกาศนียบัตรผู้ประสานงานเรดและบริหารกิลด์',
    world: 'hunter',
    educationType: 'professional_course',
    entryRequirements: { minAgeYears: 16, maxAgeYears: 45, minInt: 24 },
    tuitionPerMonth: 15,
    totalTuition: 180,
    durationMonths: 12,
    skillsGranted: ['sk_common_diplomacy'],
    careerOpportunities: ['hunter_assoc_officer', 'hunter_tactical_analyst', 'hunter_guild_executive'],
    reputation: 72,
    description: 'หลักสูตรระยะสั้นรับรองโดยสมาคมฮันเตอร์สำหรับการบริหารสัญญาเรดและการวิเคราะห์ความเสี่ยง'
  },
  {
    id: 'edu_hunter_self_study',
    name: 'การศึกษาค้นคว้าด้วยตนเองผ่านเครือข่ายฐานข้อมูลเกต',
    world: 'hunter',
    educationType: 'self_study',
    entryRequirements: { minAgeYears: 8, maxAgeYears: 60 },
    tuitionPerMonth: 3,
    totalTuition: 36,
    durationMonths: 12,
    skillsGranted: ['sk_common_first_aid'],
    careerOpportunities: ['hunter_civilian_worker', 'hunter_porter', 'hunter_corp_entrepreneur'],
    reputation: 38,
    description: 'ศึกษาตำราออนไลน์และฐานข้อมูลสาธารณะของสมาคมฮันเตอร์ด้วยความมุ่งมั่นส่วนตัว'
  }
];

export function getEducationInstitutionsForWorld(world: WorldType): EducationInstitutionDefinition[] {
  return EDUCATION_INSTITUTIONS.filter((e) => e.world === world);
}

export function getEducationInstitutionById(id: string): EducationInstitutionDefinition | undefined {
  return EDUCATION_INSTITUTIONS.find((e) => e.id === id);
}

// =====================================================
// SECTION 10: BUSINESS & ENTREPRENEURSHIP TEMPLATES (14 TOTAL)
// =====================================================
export const BUSINESS_TEMPLATES: BusinessTemplateDefinition[] = [
  // ISEKAI (7 Business Types)
  {
    id: 'biz_isekai_general_shop',
    name: 'ร้านค้าเครื่องใช้และเสบียงนักผจญภัย',
    world: 'isekai',
    industry: 'Retail & Supplies',
    minCapital: 320,
    baseRevenue: 115,
    baseOperatingCost: 68,
    baseEmployees: 3,
    requiredInt: 22,
    riskLevel: 'LOW',
    description: 'จำหน่ายเสบียงเดินทัพ คบเพลิง เชือกเวท และของใช้จำเป็นในย่านการค้า'
  },
  {
    id: 'biz_isekai_tavern_inn',
    name: 'โรงเตี๊ยมและภัตตาคารชุมนุมนักผจญภัย',
    world: 'isekai',
    industry: 'Hospitality & Food',
    minCapital: 480,
    baseRevenue: 170,
    baseOperatingCost: 102,
    baseEmployees: 5,
    requiredInt: 24,
    riskLevel: 'LOW',
    description: 'ให้บริการอาหารเครื่องดื่มและที่พักแก่คาราวานและนักผจญภัยพร้อมแหล่งข่าวสาร'
  },
  {
    id: 'biz_isekai_blacksmith_forge',
    name: 'โรงตีเหล็กและซ่อมบำรุงยุทธภัณฑ์เวท',
    world: 'isekai',
    industry: 'Smithing & Armor',
    minCapital: 680,
    baseRevenue: 245,
    baseOperatingCost: 145,
    baseEmployees: 6,
    requiredInt: 28,
    riskLevel: 'MEDIUM',
    description: 'หลอมศัสตราวุธ ชุดเกราะ และรับซ่อมแซมอาวุธที่เสียหายจากดันเจี้ยน'
  },
  {
    id: 'biz_isekai_magic_emporium',
    name: 'หอการค้าอุปกรณ์เวทและโพชั่นแปรธาตุ',
    world: 'isekai',
    industry: 'Magic & Alchemy',
    minCapital: 950,
    baseRevenue: 350,
    baseOperatingCost: 205,
    baseEmployees: 7,
    requiredInt: 38,
    riskLevel: 'MEDIUM',
    description: 'ค้าขายม้วนคัมภีร์เวท โพชั่นฟื้นฟูระดับสูง และผลึกมานาสกัดบริสุทธิ์'
  },
  {
    id: 'biz_isekai_carriage_logistics',
    name: 'กองคาราวานขนส่งและคุ้มกันสินค้าระหว่างเมือง',
    world: 'isekai',
    industry: 'Logistics & Escort',
    minCapital: 1250,
    baseRevenue: 470,
    baseOperatingCost: 285,
    baseEmployees: 12,
    requiredInt: 35,
    riskLevel: 'HIGH',
    description: 'บริหารขบวนรถม้าขนส่งแร่และเสบียงข้ามเขตแดนพร้อมจ้างนักผจญภัยคุ้มกัน'
  },
  {
    id: 'biz_isekai_intercity_trading',
    name: 'บริษัทการค้าระหว่างสามอาณาจักร',
    world: 'isekai',
    industry: 'International Trade',
    minCapital: 2400,
    baseRevenue: 880,
    baseOperatingCost: 510,
    baseEmployees: 22,
    requiredInt: 48,
    riskLevel: 'HIGH',
    description: 'นำเข้าและส่งออกสินค้าหายาก ผ้าไหมเวท และแร่มิธริลระหว่างเอลโดราและต่างแดน'
  },
  {
    id: 'biz_isekai_manufactory',
    name: 'โรงงานผลิตสิ่งประดิษฐ์ศิลาเวทครบวงจร',
    world: 'isekai',
    industry: 'Arcane Manufacturing',
    minCapital: 3600,
    baseRevenue: 1320,
    baseOperatingCost: 780,
    baseEmployees: 35,
    requiredInt: 55,
    riskLevel: 'HIGH',
    description: 'สายการผลิตตะเกียงเวทมนตร์ อุปกรณ์สื่อสารศิลา และยุทธโธปกรณ์ส่งกองทัพหลวง'
  },

  // HUNTER WORLD (7 Business Types)
  {
    id: 'biz_hunter_service_cafe',
    name: 'กิจการร้านอาหารและบริการครบวงจรเขตฮันเตอร์',
    world: 'hunter',
    industry: 'General Service',
    minCapital: 350,
    baseRevenue: 125,
    baseOperatingCost: 75,
    baseEmployees: 4,
    requiredInt: 22,
    riskLevel: 'LOW',
    description: 'ให้บริการอาหารเสริมพลังงานและพื้นที่พักผ่อนใกล้สถานีสมาคมฮันเตอร์'
  },
  {
    id: 'biz_hunter_gear_shop',
    name: 'ศูนย์จำหน่ายและปรับแต่งอุปกรณ์ฮันเตอร์',
    world: 'hunter',
    industry: 'Hunter Equipment Retail',
    minCapital: 650,
    baseRevenue: 235,
    baseOperatingCost: 138,
    baseEmployees: 5,
    requiredInt: 28,
    riskLevel: 'LOW',
    description: 'จัดจำหน่ายชุดเกราะกันกระแทก อาวุธเสริมแกนเวท และชุดปฐมพยาบาลภาคสนาม'
  },
  {
    id: 'biz_hunter_raid_support_agency',
    name: 'บริษัทตัวแทนสนับสนุนเรดและทีมกู้ภัยหน้าเกต',
    world: 'hunter',
    industry: 'Raid Support Services',
    minCapital: 920,
    baseRevenue: 340,
    baseOperatingCost: 198,
    baseEmployees: 10,
    requiredInt: 34,
    riskLevel: 'MEDIUM',
    description: 'จัดส่งทีมพอร์ตเตอร์มืออาชีพ โดรนสำรวจเกต และหน่วยแพทย์สแตนด์บายให้กิลด์ต่าง ๆ'
  },
  {
    id: 'biz_hunter_gate_logistics',
    name: 'บริษัทขนส่งและชำแหละทรัพยากรจากเกต',
    world: 'hunter',
    industry: 'Gate Resource Logistics',
    minCapital: 1400,
    baseRevenue: 520,
    baseOperatingCost: 310,
    baseEmployees: 16,
    requiredInt: 38,
    riskLevel: 'MEDIUM',
    description: 'รับเหมาคัดแยกแกนเวท ซากมอนสเตอร์ และแร่อีเธอร์จากหน้าเกตส่งโรงงานแปรรูป'
  },
  {
    id: 'biz_hunter_research_lab',
    name: 'บริษัทวิจัยและตรวจสอบคลื่นอนุภาคอีเธอร์เอกชน',
    world: 'hunter',
    industry: 'Biotech & Gate Research',
    minCapital: 2100,
    baseRevenue: 780,
    baseOperatingCost: 455,
    baseEmployees: 18,
    requiredInt: 50,
    riskLevel: 'HIGH',
    description: 'วิจัยเซรุ่มต้านพิษมอนสเตอร์และรับจ้างวิเคราะห์ความเสถียรของรอยแยกให้ภาคเอกชน'
  },
  {
    id: 'biz_hunter_weapon_manufacturing',
    name: 'โรงงานผลิตยุทธโธปกรณ์และเกราะอัลลอยด์หินเวท',
    world: 'hunter',
    industry: 'Defense Manufacturing',
    minCapital: 3200,
    baseRevenue: 1180,
    baseOperatingCost: 690,
    baseEmployees: 30,
    requiredInt: 54,
    riskLevel: 'HIGH',
    description: 'ผลิตอาวุธยุทธภัณฑ์มาตรฐานกิลด์ใหญ่และชิ้นส่วนปืนใหญ่พลังงานมิติ'
  },
  {
    id: 'biz_hunter_ether_energy_corp',
    name: 'กลุ่มบริษัทโรงไฟฟ้าพลังงานสะอาดจากหินเวท',
    world: 'hunter',
    industry: 'Ether Energy Infrastructure',
    minCapital: 4800,
    baseRevenue: 1750,
    baseOperatingCost: 1020,
    baseEmployees: 45,
    requiredInt: 62,
    riskLevel: 'HIGH',
    description: 'แปรรูปแกนเวทเป็นพลังงานไฟฟ้าหล่อเลี้ยงมหานครนีโอ-แบงค็อกภายใต้สัมปทานรัฐ'
  }
];

export function getBusinessTemplatesForWorld(world: WorldType): BusinessTemplateDefinition[] {
  return BUSINESS_TEMPLATES.filter((b) => b.world === world);
}

// =====================================================
// SECTION 11: PROPERTY & INVESTMENT ASSETS (12 TOTAL)
// =====================================================
export const PROPERTY_ASSET_TEMPLATES: PropertyAssetTemplate[] = [
  // HOUSING
  {
    id: 'asset_isekai_townhouse',
    name: 'เรือนไม้สองชั้นในเขตกำแพงเมืองชั้นใน',
    world: 'isekai',
    category: 'Housing',
    basePrice: 420,
    monthlyIncomeRate: 0.008,
    monthlyMaintenanceRate: 0.002,
    liquidity: 'MEDIUM',
    volatility: 0.02,
    description: 'บ้านพักอาศัยที่มั่นคงปลอดภัยในเขตเมืองหลวง สามารถปล่อยเช่าหรือใช้เป็นเรือนหอครอบครัว'
  },
  {
    id: 'asset_isekai_noble_manor',
    name: 'คฤหาสน์ศิลาขาวและสวนสมุนไพรเวท',
    world: 'isekai',
    category: 'Housing',
    basePrice: 2200,
    monthlyIncomeRate: 0.01,
    monthlyMaintenanceRate: 0.003,
    liquidity: 'LOW',
    volatility: 0.025,
    minSocialClassScore: 50,
    description: 'คฤหาสน์หรูหราสะท้อนสถานะชนชั้นสูงในเอลโดรา เสริมบารมีและความมั่นคงให้ตระกูล'
  },
  {
    id: 'asset_hunter_condo',
    name: 'คอนโดมิเนียมนิรภัยใกล้แนวบังเกอร์สมาคม',
    world: 'hunter',
    category: 'Housing',
    basePrice: 480,
    monthlyIncomeRate: 0.009,
    monthlyMaintenanceRate: 0.002,
    liquidity: 'MEDIUM',
    volatility: 0.02,
    description: 'ห้องชุดพร้อมระบบกรองอนุภาคอีเธอร์และทางเชื่อมหลุมหลบภัยใต้ดิน'
  },
  {
    id: 'asset_hunter_penthouse',
    name: 'เพนต์เฮาส์หรูใจกลางเขตปลอดภัยพิเศษนีโอ-แบงค็อก',
    world: 'hunter',
    category: 'Housing',
    basePrice: 2600,
    monthlyIncomeRate: 0.011,
    monthlyMaintenanceRate: 0.003,
    liquidity: 'LOW',
    volatility: 0.03,
    minSocialClassScore: 55,
    description: 'ที่พักอาศัยระดับอภิสิทธิ์ชนในโซนที่มีป้อมปืนพลังงานเวทคุ้มกันสูงสุด'
  },

  // LAND
  {
    id: 'asset_isekai_farmland',
    name: 'ที่ดินเกษตรกรรมและไร่สมุนไพรมานา',
    world: 'isekai',
    category: 'Land',
    basePrice: 750,
    monthlyIncomeRate: 0.012,
    monthlyMaintenanceRate: 0.002,
    liquidity: 'LOW',
    volatility: 0.03,
    description: 'ที่ดินอุดมสมบูรณ์นอกเขตเมืองที่ให้ผลผลิตสมุนไพรส่งร้านแปรธาตุทุกเดือน'
  },
  {
    id: 'asset_hunter_commercial_plot',
    name: 'ที่ดินพาณิชยกรรมรอบเขตสัมปทานเกต',
    world: 'hunter',
    category: 'Land',
    basePrice: 980,
    monthlyIncomeRate: 0.013,
    monthlyMaintenanceRate: 0.002,
    liquidity: 'LOW',
    volatility: 0.04,
    description: 'ที่ดินทำเลทองสำหรับให้กิลด์และบริษัทโลจิสติกส์เช่าตั้งคลังพักสินค้า'
  },

  // BUSINESS SHARES & FINANCIAL INVESTMENTS
  {
    id: 'asset_isekai_caravan_bonds',
    name: 'พันธบัตรและหุ้นสหพันธ์การค้าหลวงเอลโดรา',
    world: 'isekai',
    category: 'Business Shares',
    basePrice: 300,
    monthlyIncomeRate: 0.014,
    monthlyMaintenanceRate: 0.001,
    liquidity: 'HIGH',
    volatility: 0.05,
    description: 'ร่วมถือหุ้นในเครือข่ายคาราวานหลวง รับเงินปันผลตามภาวะเศรษฐกิจของทวีป'
  },
  {
    id: 'asset_hunter_guild_etf',
    name: 'หน่วยลงทุนกองทุนรวมกิลด์ฮันเตอร์และพลังงานอีเธอร์',
    world: 'hunter',
    category: 'Financial Investments',
    basePrice: 320,
    monthlyIncomeRate: 0.015,
    monthlyMaintenanceRate: 0.001,
    liquidity: 'HIGH',
    volatility: 0.06,
    description: 'พอร์ตการลงทุนในหุ้นบริษัทแปรรูปหินเวทและกิลด์ชั้นนำ สภาพคล่องสูงแต่ผันผวนตามวิกฤตเกต'
  },
  {
    id: 'asset_common_savings_bond',
    name: 'ตราสารออมทรัพย์ความมั่นคงสูง',
    world: 'common',
    category: 'Financial Investments',
    basePrice: 180,
    monthlyIncomeRate: 0.007,
    monthlyMaintenanceRate: 0,
    liquidity: 'HIGH',
    volatility: 0.01,
    description: 'สินทรัพย์ทางการเงินความเสี่ยงต่ำที่ให้ผลตอบแทนสม่ำเสมอและไถ่ถอนเป็นเงินสดได้ง่าย'
  },

  // EQUIPMENT ASSETS & VALUABLE ITEMS
  {
    id: 'asset_common_workshop_machinery',
    name: 'ชุดเครื่องมือและแท่นหลอมพลังงานเวทให้เช่า',
    world: 'common',
    category: 'Equipment Assets',
    basePrice: 540,
    monthlyIncomeRate: 0.014,
    monthlyMaintenanceRate: 0.004,
    liquidity: 'MEDIUM',
    volatility: 0.03,
    description: 'เครื่องจักรและอุปกรณ์ช่างเวทให้โรงงานและช่างฝีมือเช่าใช้งานรายเดือน'
  },
  {
    id: 'asset_isekai_royal_heirloom',
    name: 'อัญมณีผลึกดาราและศิลปวัตถุยุคโบราณ',
    world: 'isekai',
    category: 'Valuable Items',
    basePrice: 1100,
    monthlyIncomeRate: 0.004,
    monthlyMaintenanceRate: 0.001,
    liquidity: 'MEDIUM',
    volatility: 0.04,
    description: 'สมบัติล้ำค่าที่รักษามูลค่าในยามสงครามและเสริมเกียรติยศตระกูล'
  },
  {
    id: 'asset_hunter_s_rank_core_vault',
    name: 'ผลึกแกนเวทบริสุทธิ์เกรดยุทธศาสตร์สำรอง',
    world: 'hunter',
    category: 'Valuable Items',
    basePrice: 1250,
    monthlyIncomeRate: 0.005,
    monthlyMaintenanceRate: 0.001,
    liquidity: 'HIGH',
    volatility: 0.045,
    description: 'แกนเวทหายากที่เป็นที่ต้องการของตลาดโลกและสถาบันวิจัยตลอดเวลา'
  }
];

export function getPropertyTemplatesForWorld(world: WorldType): PropertyAssetTemplate[] {
  return PROPERTY_ASSET_TEMPLATES.filter((p) => p.world === 'common' || p.world === world);
}

// =====================================================
// SECTION 13: SOCIAL CLASS DEFINITIONS
// =====================================================
export const ISEKAI_SOCIAL_CLASSES: {
  tier: IsekaiSocialClassTier;
  labelThai: string;
  minScore: number;
}[] = [
  { tier: 'Commoner', labelThai: 'สามัญชน (Commoner)', minScore: 0 },
  { tier: 'Skilled Citizen', labelThai: 'พลเมืองผู้มีวิชาชีพ (Skilled Citizen)', minScore: 26 },
  { tier: 'Merchant Class', labelThai: 'ชนชั้นวานิชและคหบดี (Merchant Class)', minScore: 44 },
  { tier: 'Upper Class', labelThai: 'ชนชั้นสูงแห่งนครหลวง (Upper Class)', minScore: 62 },
  { tier: 'Nobility', labelThai: 'ขุนนางศักดินา (Nobility)', minScore: 78 },
  { tier: 'Royalty', labelThai: 'เชื้อพระวงศ์และอภิสิทธิ์ชนสูงสุด (Royalty)', minScore: 92 }
];

export const HUNTER_SOCIAL_CLASSES: {
  tier: HunterSocialClassTier;
  labelThai: string;
  minScore: number;
}[] = [
  { tier: 'Low Income', labelThai: 'ผู้มีรายได้น้อย (Low Income)', minScore: 0 },
  { tier: 'Working Class', labelThai: 'ชนชั้นแรงงานและคนทำงาน (Working Class)', minScore: 25 },
  { tier: 'Middle Class', labelThai: 'ชนชั้นกลางผู้มั่นคง (Middle Class)', minScore: 45 },
  { tier: 'Upper Class', labelThai: 'ชนชั้นนำทางเศรษฐกิจและสังคม (Upper Class)', minScore: 68 },
  { tier: 'Elite Influence', labelThai: 'อภิสิทธิ์ชนผู้ทรงอิทธิพลระดับชาติ (Elite Influence)', minScore: 85 }
];

// =====================================================
// SECTION 21: LIFE GOALS & PERSONAL AMBITIONS (12 TOTAL)
// =====================================================
export const LIFE_GOAL_CATALOG: Omit<
  LifeGoalState,
  'currentTier' | 'progressPct' | 'status' | 'switchedCount'
>[] = [
  // ISEKAI (6 Goals)
  {
    id: 'goal_isekai_archmage',
    title: 'ก้าวขึ้นเป็นจอมเวทและปราชญ์ระดับสูง',
    world: 'isekai',
    category: 'power',
    description: 'ฝึกฝนศาสตร์เวทมนตร์และสติปัญญาจนเป็นที่ยอมรับแห่งหอคอยศิลาดารา',
    tier1Desc: 'Tier 1: ค่า INT ≥ 45 และ MANA ≥ 45 หรือจบสถาบันเวทมนตร์',
    tier2Desc: 'Tier 2: ค่า INT ≥ 68, MANA ≥ 65 และดำรงตำแหน่งสายเวท/วิชาการระดับสูง',
    tier3Desc: 'Tier 3: ค่า INT ≥ 82, MANA ≥ 80 และมีชื่อเสียงทางวิชาการ/เวทมนตร์ระดับตำนาน',
    legacyScoreBonus: 35
  },
  {
    id: 'goal_isekai_merchant_empire',
    title: 'สร้างอาณาจักรการค้าและความมั่งคั่ง',
    world: 'isekai',
    category: 'wealth',
    description: 'ก่อตั้งกิจการการค้า ขยายสาขา และสั่งสมทรัพย์สินจนเป็นคหบดีชั้นนำของทวีป',
    tier1Desc: 'Tier 1: ก่อตั้งธุรกิจของตนเองอย่างน้อย 1 แห่ง หรือมี Net Worth ≥ 800',
    tier2Desc: 'Tier 2: มีธุรกิจระดับ Lv.2+ และมี Net Worth ≥ 2,500',
    tier3Desc: 'Tier 3: บริหารเครือข่ายธุรกิจระดับ Lv.3+ และมี Net Worth ≥ 6,000',
    legacyScoreBonus: 35
  },
  {
    id: 'goal_isekai_prosperous_dynasty',
    title: 'ก่อตั้งตระกูลที่รุ่งเรืองและสืบทอดมรดก',
    world: 'isekai',
    category: 'family',
    description: 'สร้างครอบครัวที่อบอุ่น เลี้ยงดูบุตรหลานให้เติบโต และส่งต่อทรัพย์สินให้คนรุ่นหลัง',
    tier1Desc: 'Tier 1: แต่งงานสร้างครอบครัว หรือมีบ้านพักอาศัยของตนเอง',
    tier2Desc: 'Tier 2: มีบุตรหลานอย่างน้อย 1 คน และความมั่นคงครอบครัว ≥ 65%',
    tier3Desc: 'Tier 3: บุตรหลานเติบโตเข้าสู่วัยผู้ใหญ่ มีทรัพย์สินมรดก Net Worth ≥ 1,800',
    legacyScoreBonus: 30
  },
  {
    id: 'goal_isekai_nobility_ascent',
    title: 'ไต่เต้าสู่ชนชั้นขุนนางและผู้ทรงอิทธิพลทางการเมือง',
    world: 'isekai',
    category: 'social',
    description: 'สร้างชื่อเสียง อิทธิพลทางการเมือง และยกระดับชนชั้นทางสังคมสู่ขุนนางแห่งเอลโดรา',
    tier1Desc: 'Tier 1: เลื่อนชนชั้นสู่ Merchant Class ขึ้นไป และมีอิทธิพลการเมือง ≥ 30',
    tier2Desc: 'Tier 2: เลื่อนชนชั้นสู่ Upper Class ขึ้นไป และมีอิทธิพลการเมือง ≥ 55',
    tier3Desc: 'Tier 3: ก้าวสู่ชนชั้น Nobility / Royalty และมีอิทธิพลการเมือง ≥ 75',
    legacyScoreBonus: 35
  },
  {
    id: 'goal_isekai_master_artisan',
    title: 'สร้างสำนักช่างฝีมือและวิทยาการของตนเอง',
    world: 'isekai',
    category: 'research',
    description: 'เชี่ยวชาญทักษะอาชีพ ก่อตั้งกิจการหัตถกรรมหรือสำนักวิชา และสร้างชื่อเสียงในวงการ',
    tier1Desc: 'Tier 1: มีทักษะอาชีพ Lv.3+ และประสบการณ์ทำงาน ≥ 200',
    tier2Desc: 'Tier 2: ก้าวสู่ตำแหน่งอาวุโส Lv.3+ ในสายงาน และชื่อเสียงวิชาชีพ ≥ 55',
    tier3Desc: 'Tier 3: ก้าวสู่ระดับสูงสุดของสายอาชีพ พร้อมชื่อเสียงวิชาชีพ ≥ 80',
    legacyScoreBonus: 30
  },
  {
    id: 'goal_isekai_peaceful_life',
    title: 'ใช้ชีวิตอย่างสงบสุขและเกษียณอย่างมั่นคง',
    world: 'isekai',
    category: 'peace',
    description: 'รักษาสมดุลสุขภาพ ความสุข และเงินออมเพื่อใช้ชีวิตบั้นปลายอย่างร่มเย็น',
    tier1Desc: 'Tier 1: มีอายุ ≥ 30 ปี, Mood ≥ 60 และไม่มีหนี้ค้างชำระ',
    tier2Desc: 'Tier 2: มีอายุ ≥ 45 ปี, Net Worth ≥ 1,200 และความมั่นคงชีวิตสูง',
    tier3Desc: 'Tier 3: ก้าวสู่วัยอาวุโส (51+ ปี) หรือเกษียณอย่างมีความสุขพร้อม Net Worth ≥ 2,000',
    legacyScoreBonus: 25
  },

  // HUNTER WORLD (6 Goals)
  {
    id: 'goal_hunter_s_rank_legend',
    title: 'ก้าวขึ้นเป็นฮันเตอร์ระดับแนวหน้าของชาติ',
    world: 'hunter',
    category: 'power',
    description: 'ฝ่าฟันสมรภูมิรอยแยกและสอบเลื่อนระดับสู่จุดสูงสุดของวงการฮันเตอร์',
    tier1Desc: 'Tier 1: ได้รับการรับรองเป็น Hunter Rank D ขึ้นไป',
    tier2Desc: 'Tier 2: ก้าวขึ้นสู่ Hunter Rank B ขึ้นไป และมีชื่อเสียง ≥ 50',
    tier3Desc: 'Tier 3: บรรลุระดับ Hunter Rank S (หรือ A+ พร้อมผลงานระดับชาติ)',
    legacyScoreBonus: 35
  },
  {
    id: 'goal_hunter_guild_founder',
    title: 'บริหารกิลด์และเครือข่ายองค์กรชั้นนำ',
    world: 'hunter',
    category: 'social',
    description: 'ก้าวขึ้นเป็นผู้บริหารกิลด์หรือผู้นำองค์กรที่มีอิทธิพลต่อความมั่นคงของมหานคร',
    tier1Desc: 'Tier 1: ก้าวสู่ตำแหน่งระดับ 2+ ในสายงานกิลด์/สมาคม และมีคอนเนกชัน ≥ 4 คน',
    tier2Desc: 'Tier 2: มีอิทธิพลทางการเมือง/องค์กร ≥ 50 และชื่อเสียงวิชาชีพ ≥ 60',
    tier3Desc: 'Tier 3: ดำรงตำแหน่งระดับผู้บริหารสูงสุด หรือมีอิทธิพลการเมือง ≥ 75',
    legacyScoreBonus: 35
  },
  {
    id: 'goal_hunter_renowned_researcher',
    title: 'เป็นนักวิจัยและผู้เชี่ยวชาญผู้ไขความลับของเกต',
    world: 'hunter',
    category: 'research',
    description: 'ใช้สติปัญญาและงานวิจัยพัฒนาเทคโนโลยีที่ช่วยปกป้องมนุษยชาติจากรอยแยก',
    tier1Desc: 'Tier 1: ค่า INT ≥ 45 หรือสำเร็จการศึกษาระดับมหาวิทยาลัย/สถาบันวิจัย',
    tier2Desc: 'Tier 2: ค่า INT ≥ 68 และมีชื่อเสียงในวงวิชาการ (Professional Rep) ≥ 60',
    tier3Desc: 'Tier 3: ค่า INT ≥ 82, ชื่อเสียงวิชาชีพ ≥ 80 และมีส่วนร่วมสนับสนุนการรับมือวิกฤตโลก',
    legacyScoreBonus: 35
  },
  {
    id: 'goal_hunter_business_tycoon',
    title: 'สร้างอาณาจักรธุรกิจมูลค่าสูงในยุคเกต',
    world: 'hunter',
    category: 'wealth',
    description: 'ลงทุนในอุตสาหกรรมหินเวท อสังหาริมทรัพย์ และบริหารบริษัทจนก้าวสู่ชนชั้นนำ',
    tier1Desc: 'Tier 1: ก่อตั้งธุรกิจ 1 แห่ง หรือมี Net Worth ≥ 900',
    tier2Desc: 'Tier 2: มีธุรกิจระดับ Lv.2+ และมี Net Worth ≥ 2,800',
    tier3Desc: 'Tier 3: บริหารธุรกิจระดับ Lv.3+ และมี Net Worth ≥ 6,500',
    legacyScoreBonus: 35
  },
  {
    id: 'goal_hunter_happy_family',
    title: 'สร้างครอบครัวที่อบอุ่นและมั่นคงท่ามกลางยุคเกต',
    world: 'hunter',
    category: 'family',
    description: 'ปกป้องคนที่รัก สร้างรากฐานครอบครัวที่ปลอดภัย และส่งต่ออนาคตที่ดีให้ลูกหลาน',
    tier1Desc: 'Tier 1: แต่งงานมีคู่ครอง หรือมีที่อยู่อาศัยเป็นของตนเอง',
    tier2Desc: 'Tier 2: มีบุตรหลานอย่างน้อย 1 คน และความมั่นคงครอบครัว ≥ 65%',
    tier3Desc: 'Tier 3: บุตรหลานเติบโตอย่างมั่นคง พร้อมทรัพย์สินครอบครัว Net Worth ≥ 2,000',
    legacyScoreBonus: 30
  },
  {
    id: 'goal_hunter_secure_retirement',
    title: 'เกษียณอายุอย่างมั่งคั่งและมีอิสรภาพทางการเงิน',
    world: 'hunter',
    category: 'peace',
    description: 'สร้างพอร์ตสินทรัพย์และเงินออมที่สร้างรายได้ต่อเนื่องจนเกษียณได้อย่างสบาย',
    tier1Desc: 'Tier 1: มีสินทรัพย์ที่สร้างรายได้ประจำ และไม่มีหนี้เสีย',
    tier2Desc: 'Tier 2: มีอายุ ≥ 42 ปี, Net Worth ≥ 1,500 และ Lifestyle ระดับ Comfortable+',
    tier3Desc: 'Tier 3: อายุ ≥ 51 ปี หรือเกษียณอายุพร้อม Net Worth ≥ 2,500',
    legacyScoreBonus: 25
  }
];
