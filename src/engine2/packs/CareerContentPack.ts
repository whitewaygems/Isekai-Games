import { MonthlyFocusType, RankTier, WorldType } from '../../types/game';
import {
  CareerDefinition2,
  CareerEntryRouteType2,
  CareerGameplayLoopType2,
  CrossProfessionInnovationPath2,
  HunterSocialTransitionStage2,
  OccupationFamilyId2,
  PositionDefinition2,
  ProfessionalActionBlueprint2,
  ProfessionalPerformanceDimension2,
  ProfessionalProjectTemplate2,
  ProfessionalReputationDomain2,
  QualificationDefinition2,
  QualificationType2,
  SpecializationNodeDefinition2
} from '../types';

// =========================================================================
// 1. CAREER FAMILY METADATA & LOOP MAPPING (Section 5 & Section 7)
// =========================================================================
export interface OccupationFamilyMetadata2 {
  familyId: OccupationFamilyId2;
  worldScope: WorldType | 'common';
  nameTh: string;
  defaultLoopType: CareerGameplayLoopType2;
  primaryLoopType?: CareerGameplayLoopType2;
  defaultReputationScope: ProfessionalReputationDomain2;
  reputationDomainKey?: string;
  primaryPerformanceDimension: ProfessionalPerformanceDimension2;
  requiresPostFirstGate?: boolean;
  minHunterStage?: HunterSocialTransitionStage2;
}

export const OCCUPATION_FAMILY_METADATA_33: Record<OccupationFamilyId2, OccupationFamilyMetadata2> = {
  // COMMON (13)
  COMMON_EDUCATION: {
    familyId: 'COMMON_EDUCATION',
    worldScope: 'common',
    nameTh: 'การศึกษาและการถ่ายทอดวิชา',
    defaultLoopType: 'EDUCATION_LOOP',
    defaultReputationScope: 'TEACHING',
    primaryPerformanceDimension: 'serviceQuality'
  },
  COMMON_RESEARCH: {
    familyId: 'COMMON_RESEARCH',
    worldScope: 'common',
    nameTh: 'การวิจัยและวิชาการ',
    defaultLoopType: 'RESEARCH_LOOP',
    defaultReputationScope: 'ACADEMIC',
    primaryPerformanceDimension: 'professionalKnowledge'
  },
  COMMON_HEALTHCARE: {
    familyId: 'COMMON_HEALTHCARE',
    worldScope: 'common',
    nameTh: 'การแพทย์และการดูแลสุขภาพ',
    defaultLoopType: 'HEALTHCARE_LOOP',
    defaultReputationScope: 'MEDICAL',
    primaryPerformanceDimension: 'serviceQuality'
  },
  COMMON_CRAFTSMANSHIP: {
    familyId: 'COMMON_CRAFTSMANSHIP',
    worldScope: 'common',
    nameTh: 'งานช่างฝีมือและการผลิต',
    defaultLoopType: 'CRAFTING_LOOP',
    defaultReputationScope: 'CRAFTSMANSHIP',
    primaryPerformanceDimension: 'workQuality'
  },
  COMMON_COMMERCE: {
    familyId: 'COMMON_COMMERCE',
    worldScope: 'common',
    nameTh: 'พาณิชยกรรมและผู้ประกอบการ',
    defaultLoopType: 'COMMERCE_LOOP',
    defaultReputationScope: 'BUSINESS',
    primaryPerformanceDimension: 'resourceEfficiency'
  },
  COMMON_AGRICULTURE: {
    familyId: 'COMMON_AGRICULTURE',
    worldScope: 'common',
    nameTh: 'เกษตรกรรมและการจัดการทรัพยากรธรรมชาติ',
    defaultLoopType: 'AGRICULTURE_LOOP',
    defaultReputationScope: 'BUSINESS',
    primaryPerformanceDimension: 'reliability'
  },
  COMMON_ENGINEERING: {
    familyId: 'COMMON_ENGINEERING',
    worldScope: 'common',
    nameTh: 'วิศวกรรมและโครงสร้างพื้นฐาน',
    defaultLoopType: 'ENGINEERING_LOOP',
    defaultReputationScope: 'CRAFTSMANSHIP',
    primaryPerformanceDimension: 'workQuality'
  },
  COMMON_ADMINISTRATION: {
    familyId: 'COMMON_ADMINISTRATION',
    worldScope: 'common',
    nameTh: 'การบริหารจัดการและองค์กร',
    defaultLoopType: 'ADMINISTRATION_LOOP',
    defaultReputationScope: 'BUSINESS',
    primaryPerformanceDimension: 'leadership'
  },
  COMMON_ARTS_AND_CULTURE: {
    familyId: 'COMMON_ARTS_AND_CULTURE',
    worldScope: 'common',
    nameTh: 'ศิลปะ วรรณกรรม และวัฒนธรรม',
    defaultLoopType: 'ARTS_CULTURE_LOOP',
    defaultReputationScope: 'ACADEMIC',
    primaryPerformanceDimension: 'innovation'
  },
  COMMON_PUBLIC_SERVICE: {
    familyId: 'COMMON_PUBLIC_SERVICE',
    worldScope: 'common',
    nameTh: 'บริการสาธารณะและกิจการสังคม',
    defaultLoopType: 'ADMINISTRATION_LOOP',
    defaultReputationScope: 'PUBLIC_SERVICE',
    primaryPerformanceDimension: 'reliability'
  },
  COMMON_TRANSPORTATION: {
    familyId: 'COMMON_TRANSPORTATION',
    worldScope: 'common',
    nameTh: 'การขนส่งและโลจิสติกส์',
    defaultLoopType: 'TRANSPORTATION_LOOP',
    defaultReputationScope: 'BUSINESS',
    primaryPerformanceDimension: 'taskCompletion'
  },
  COMMON_HOSPITALITY: {
    familyId: 'COMMON_HOSPITALITY',
    worldScope: 'common',
    nameTh: 'การบริการและสวัสดิการชุมชน',
    defaultLoopType: 'COMMERCE_LOOP',
    defaultReputationScope: 'BUSINESS',
    primaryPerformanceDimension: 'serviceQuality'
  },
  COMMON_INDEPENDENT: {
    familyId: 'COMMON_INDEPENDENT',
    worldScope: 'common',
    nameTh: 'วิชาชีพอิสระและที่ปรึกษา',
    defaultLoopType: 'RESEARCH_LOOP',
    defaultReputationScope: 'BUSINESS',
    primaryPerformanceDimension: 'workQuality'
  },

  // ISEKAI (10)
  ISEKAI_MAGIC: {
    familyId: 'ISEKAI_MAGIC',
    worldScope: 'isekai',
    nameTh: 'ศาสตร์เวทมนตร์และทฤษฎีมานา',
    defaultLoopType: 'RESEARCH_LOOP',
    defaultReputationScope: 'ACADEMIC',
    primaryPerformanceDimension: 'professionalKnowledge'
  },
  ISEKAI_ALCHEMY: {
    familyId: 'ISEKAI_ALCHEMY',
    worldScope: 'isekai',
    nameTh: 'การเล่นแร่แปรธาตุและปรุงโอสถ',
    defaultLoopType: 'CRAFTING_LOOP',
    defaultReputationScope: 'CRAFTSMANSHIP',
    primaryPerformanceDimension: 'workQuality'
  },
  ISEKAI_ADVENTURING: {
    familyId: 'ISEKAI_ADVENTURING',
    worldScope: 'isekai',
    nameTh: 'การผจญภัยและสำรวจดินแดน',
    defaultLoopType: 'HUNTER_LOOP',
    defaultReputationScope: 'HUNTER',
    primaryPerformanceDimension: 'taskCompletion'
  },
  ISEKAI_KNIGHT_DEFENSE: {
    familyId: 'ISEKAI_KNIGHT_DEFENSE',
    worldScope: 'isekai',
    nameTh: 'ภาคีอัศวินและการป้องกันราชอาณาจักร',
    defaultLoopType: 'ADMINISTRATION_LOOP',
    defaultReputationScope: 'PUBLIC_SERVICE',
    primaryPerformanceDimension: 'leadership'
  },
  ISEKAI_MAGICAL_CRAFTSMANSHIP: {
    familyId: 'ISEKAI_MAGICAL_CRAFTSMANSHIP',
    worldScope: 'isekai',
    nameTh: 'การสร้างศาสตราเวทและยุทธภัณฑ์',
    defaultLoopType: 'CRAFTING_LOOP',
    defaultReputationScope: 'CRAFTSMANSHIP',
    primaryPerformanceDimension: 'workQuality'
  },
  ISEKAI_ENCHANTMENT: {
    familyId: 'ISEKAI_ENCHANTMENT',
    worldScope: 'isekai',
    nameTh: 'การจารึกอาคมและวางค่ายกล',
    defaultLoopType: 'ENGINEERING_LOOP',
    defaultReputationScope: 'CRAFTSMANSHIP',
    primaryPerformanceDimension: 'innovation'
  },
  ISEKAI_HEALING_ARTS: {
    familyId: 'ISEKAI_HEALING_ARTS',
    worldScope: 'isekai',
    nameTh: 'เวทมนตร์เยียวยาและโอสถวิหาร',
    defaultLoopType: 'HEALTHCARE_LOOP',
    defaultReputationScope: 'MEDICAL',
    primaryPerformanceDimension: 'serviceQuality'
  },
  ISEKAI_ANCIENT_KNOWLEDGE: {
    familyId: 'ISEKAI_ANCIENT_KNOWLEDGE',
    worldScope: 'isekai',
    nameTh: 'โบราณคดีเวทและหอจดหมายเหตุหลวง',
    defaultLoopType: 'RESEARCH_LOOP',
    defaultReputationScope: 'ACADEMIC',
    primaryPerformanceDimension: 'professionalKnowledge'
  },
  ISEKAI_MERCHANT_NETWORKS: {
    familyId: 'ISEKAI_MERCHANT_NETWORKS',
    worldScope: 'isekai',
    nameTh: 'เครือข่ายคาราวานและหอการค้าต่างแดน',
    defaultLoopType: 'COMMERCE_LOOP',
    defaultReputationScope: 'BUSINESS',
    primaryPerformanceDimension: 'resourceEfficiency'
  },
  ISEKAI_KINGDOM_ADMINISTRATION: {
    familyId: 'ISEKAI_KINGDOM_ADMINISTRATION',
    worldScope: 'isekai',
    nameTh: 'การปกครองศักดินาและบริหารราชสำนัก',
    defaultLoopType: 'ADMINISTRATION_LOOP',
    defaultReputationScope: 'PUBLIC_SERVICE',
    primaryPerformanceDimension: 'leadership'
  },

  // HUNTER (10)
  HUNTER_OPERATIONS: {
    familyId: 'HUNTER_OPERATIONS',
    worldScope: 'hunter',
    nameTh: 'ปฏิบัติการฮันเตอร์และพิชิตเกต',
    defaultLoopType: 'HUNTER_LOOP',
    defaultReputationScope: 'HUNTER',
    primaryPerformanceDimension: 'taskCompletion',
    requiresPostFirstGate: true,
    minHunterStage: 'STAGE_2_EMERGENCY_RESPONSE'
  },
  HUNTER_GATE_RESEARCH: {
    familyId: 'HUNTER_GATE_RESEARCH',
    worldScope: 'hunter',
    nameTh: 'การวิจัยอนุภาคเกตและพลังงานต่างมิติ',
    defaultLoopType: 'RESEARCH_LOOP',
    defaultReputationScope: 'ACADEMIC',
    primaryPerformanceDimension: 'professionalKnowledge',
    requiresPostFirstGate: true,
    minHunterStage: 'STAGE_2_EMERGENCY_RESPONSE'
  },
  HUNTER_SUPPORT: {
    familyId: 'HUNTER_SUPPORT',
    worldScope: 'hunter',
    nameTh: 'การสนับสนุนภาคสนามและวิเคราะห์ยุทธวิธี',
    defaultLoopType: 'TRANSPORTATION_LOOP',
    defaultReputationScope: 'HUNTER',
    primaryPerformanceDimension: 'teamContribution',
    requiresPostFirstGate: true,
    minHunterStage: 'STAGE_2_EMERGENCY_RESPONSE'
  },
  HUNTER_GATE_ENGINEERING: {
    familyId: 'HUNTER_GATE_ENGINEERING',
    worldScope: 'hunter',
    nameTh: 'วิศวกรรมตรวจจับและโครงสร้างพื้นฐานป้องกันเกต',
    defaultLoopType: 'ENGINEERING_LOOP',
    defaultReputationScope: 'CRAFTSMANSHIP',
    primaryPerformanceDimension: 'workQuality',
    requiresPostFirstGate: true,
    minHunterStage: 'STAGE_3_INSTITUTIONALIZATION'
  },
  HUNTER_DIMENSIONAL_MATERIALS: {
    familyId: 'HUNTER_DIMENSIONAL_MATERIALS',
    worldScope: 'hunter',
    nameTh: 'การวิจัยและแปรรูปวัสดุต่างมิติ',
    defaultLoopType: 'CRAFTING_LOOP',
    defaultReputationScope: 'CRAFTSMANSHIP',
    primaryPerformanceDimension: 'resourceEfficiency',
    requiresPostFirstGate: true,
    minHunterStage: 'STAGE_3_INSTITUTIONALIZATION'
  },
  HUNTER_EQUIPMENT: {
    familyId: 'HUNTER_EQUIPMENT',
    worldScope: 'hunter',
    nameTh: 'การออกแบบและผลิตยุทธภัณฑ์ฮันเตอร์',
    defaultLoopType: 'CRAFTING_LOOP',
    defaultReputationScope: 'CRAFTSMANSHIP',
    primaryPerformanceDimension: 'workQuality',
    requiresPostFirstGate: true,
    minHunterStage: 'STAGE_3_INSTITUTIONALIZATION'
  },
  HUNTER_GUILD_ADMINISTRATION: {
    familyId: 'HUNTER_GUILD_ADMINISTRATION',
    worldScope: 'hunter',
    nameTh: 'การบริหารกิลด์และประสานงานสมาคมฮันเตอร์',
    defaultLoopType: 'ADMINISTRATION_LOOP',
    defaultReputationScope: 'PUBLIC_SERVICE',
    primaryPerformanceDimension: 'leadership',
    requiresPostFirstGate: true,
    minHunterStage: 'STAGE_3_INSTITUTIONALIZATION'
  },
  HUNTER_GATE_SAFETY: {
    familyId: 'HUNTER_GATE_SAFETY',
    worldScope: 'hunter',
    nameTh: 'การประเมินความเสี่ยงและการกู้ภัยหน้าเกต',
    defaultLoopType: 'HEALTHCARE_LOOP',
    defaultReputationScope: 'PUBLIC_SERVICE',
    primaryPerformanceDimension: 'reliability',
    requiresPostFirstGate: true,
    minHunterStage: 'STAGE_2_EMERGENCY_RESPONSE'
  },
  HUNTER_AWAKENING_RESEARCH: {
    familyId: 'HUNTER_AWAKENING_RESEARCH',
    worldScope: 'hunter',
    nameTh: 'เวชศาสตร์และงานวิจัยการตื่นพลัง',
    defaultLoopType: 'RESEARCH_LOOP',
    defaultReputationScope: 'MEDICAL',
    primaryPerformanceDimension: 'innovation',
    requiresPostFirstGate: true,
    minHunterStage: 'STAGE_3_INSTITUTIONALIZATION'
  },
  HUNTER_POST_GATE_INDUSTRY: {
    familyId: 'HUNTER_POST_GATE_INDUSTRY',
    worldScope: 'hunter',
    nameTh: 'ธุรกิจและอุตสาหกรรมพลังงานยุคหลังเกต',
    defaultLoopType: 'COMMERCE_LOOP',
    defaultReputationScope: 'BUSINESS',
    primaryPerformanceDimension: 'resourceEfficiency',
    requiresPostFirstGate: true,
    minHunterStage: 'STAGE_4_NEW_SOCIAL_EQUILIBRIUM'
  }
};

export const LOOP_STAGE_LABELS_TH: Record<CareerGameplayLoopType2, string[]> = {
  RESEARCH_LOOP: [
    'กำหนดโจทย์วิจัย (Identify Research Question)',
    'ทบทวนองค์ความรู้ (Acquire Knowledge)',
    'ตั้งสมมติฐาน (Form Hypothesis)',
    'จัดหาทุนและทรัพยากร (Secure Resources)',
    'ดำเนินการทดลอง (Conduct Experiment)',
    'วิเคราะห์ข้อมูล (Analyze Results)',
    'ตรวจสอบความถูกต้อง (Validate Findings)',
    'ตีพิมพ์หรือประยุกต์ใช้ (Publish or Apply)'
  ],
  CRAFTING_LOOP: [
    'คัดสรรวัตถุดิบ (Acquire Materials)',
    'ออกแบบพิมพ์เขียว (Design Blueprint)',
    'เตรียมเครื่องมือและเตาหลอม (Prepare Equipment)',
    'ลงมือผลิตชิ้นงาน (Produce)',
    'ตรวจสอบคุณภาพ (Quality Assessment)',
    'ปรับปรุงเทคนิคการผลิต (Improve Technique)',
    'ส่งมอบหรือจำหน่าย (Sell or Use)'
  ],
  COMMERCE_LOOP: [
    'วิเคราะห์ความต้องการตลาด (Analyze Demand)',
    'จัดหาสินค้าและแหล่งผลิต (Source Products)',
    'เจรจาเงื่อนไขการค้า (Negotiate)',
    'ขนส่งและกระจายสินค้า (Transport)',
    'บริหารคลังสินค้า (Manage Inventory)',
    'จำหน่ายและส่งมอบคุณค่า (Sell)',
    'จัดสรรกำไรและลงทุนต่อ (Reinvest)'
  ],
  HUNTER_LOOP: [
    'ประเมินระดับความเสี่ยงภารกิจ (Evaluate Mission)',
    'เตรียมยุทธภัณฑ์และเสบียง (Prepare Equipment)',
    'จัดทีมและประสานบทบาท (Assemble Team)',
    'ปฏิบัติภารกิจภาคสนาม (Execute Mission)',
    'รับมือเหตุฉุกเฉินและความเสี่ยง (Resolve Risk)',
    'จัดสรรผลตอบแทนและทรัพยากร (Distribute Rewards)',
    'ฟื้นฟูร่างกายและทบทวนยุทธวิธี (Recover and Improve)'
  ],
  EDUCATION_LOOP: [
    'ประเมินพื้นฐานผู้เรียน (Assess Students)',
    'เตรียมเนื้อหาและสื่อการสอน (Prepare Instruction)',
    'ดำเนินการเรียนการสอน (Teach)',
    'วัดผลและประเมินพัฒนาการ (Evaluate Learning)',
    'ปรับปรุงหลักสูตร (Improve Curriculum)',
    'ให้คำปรึกษาและชี้แนะลูกศิษย์ (Mentor)',
    'พัฒนามาตรฐานสถาบัน (Develop Institution)'
  ],
  HEALTHCARE_LOOP: [
    'ประเมินอาการและบริบทผู้ป่วย (Evaluate Patient Context)',
    'เลือกแนวทางการรักษาที่เหมาะสม (Select Supported Treatment)',
    'จัดสรรเวชภัณฑ์และทรัพยากร (Allocate Resources)',
    'ให้การรักษาและดูแล (Provide Care)',
    'ติดตามการฟื้นตัว (Monitor Recovery)',
    'สรุปองค์ความรู้ทางการแพทย์ (Improve Professional Knowledge)'
  ],
  AGRICULTURE_LOOP: [
    'วางแผนผลผลิตตามฤดูกาล (Plan Seasonal Crop)',
    'จัดหาเมล็ดพันธุ์และปัจจัยการผลิต (Acquire Inputs)',
    'เพาะปลูกและเตรียมแปลง (Cultivate)',
    'ดูแลน้ำและระบบนิเวศ (Manage Resources)',
    'เก็บเกี่ยวผลผลิต (Harvest)',
    'คัดเกรดและส่งตลาด (Distribute)',
    'ปรับปรุงพันธุ์และดิน (Improve Method)'
  ],
  ARTS_CULTURE_LOOP: [
    'ฝึกฝนทักษะและค้นหาแรงบันดาลใจ (Practice & Study)',
    'สร้างสรรค์ผลงานต้นฉบับ (Create Work)',
    'รับข้อเสนอและงานว่าจ้าง (Evaluate Commissions)',
    'จัดแสดงหรือตีพิมพ์เผยแพร่ (Exhibit or Publish)',
    'รับค่าตอบแทนตามสัญญา (Receive Royalties)',
    'พัฒนาเอกลักษณ์เฉพาะตัว (Refine Signature Style)'
  ],
  ENGINEERING_LOOP: [
    'สำรวจปัญหาและข้อจำกัดหน้างาน (Study Problem)',
    'คำนวณและออกแบบโครงสร้าง (Design System)',
    'จัดหาวัสดุและงบประมาณ (Procure Resources)',
    'สร้างต้นแบบวิศวกรรม (Build Prototype)',
    'ทดสอบความทนทานและความปลอดภัย (Test Safety)',
    'ปรับแก้ข้อบกพร่อง (Refine Engineering)',
    'ติดตั้งและส่งมอบใช้งานจริง (Deploy)'
  ],
  TRANSPORTATION_LOOP: [
    'ประเมินเส้นทางและความปลอดภัย (Assess Route)',
    'จัดสรรยานพาหนะและขบวนขนส่ง (Allocate Vehicles)',
    'รับสัญญาขนส่งพัสดุและเสบียง (Accept Freight Contract)',
    'บริหารความจุและน้ำหนักบรรทุก (Manage Capacity)',
    'ส่งมอบถึงจุดหมายตามกำหนด (Deliver Cargo)',
    'ตรวจสอบต้นทุนและซ่อมบำรุง (Reconcile Costs)'
  ],
  ADMINISTRATION_LOOP: [
    'สำรวจสภาพปัญหาและข้อมูลจริง (Assess Current Conditions)',
    'พิจารณาข้อเสนอและผลกระทบ (Evaluate Proposals)',
    'จัดสรรงบประมาณตามขอบเขตอำนาจ (Allocate Authorized Resources)',
    'ประสานงานระหว่างหน่วยงาน (Coordinate Departments)',
    'ดำเนินโครงการที่ได้รับอนุมัติ (Implement Approved Projects)',
    'ตรวจสอบผลสัมฤทธิ์และบัญชี (Review Outcomes)',
    'ปรับนโยบายรับมือการเปลี่ยนแปลง (Respond to Changing Conditions)'
  ]
};

// =========================================================================
// 2. 100 CAREER DEFINITIONS (30 COMMON, 35 ISEKAI, 35 HUNTER) — Section 6 & 48
// =========================================================================
interface CareerSeed2 {
  id: string;
  nameTh: string;
  descriptionTh: string;
  worldScope: WorldType | 'common';
  familyId: OccupationFamilyId2;
  minAgeMonths: number;
  baseSalary: number;
  switchCost: number;
  entryRoutes: CareerEntryRouteType2[];
  minInt?: number;
  minStr?: number;
  minVit?: number;
  minSense?: number;
  minMana?: number;
  minFame?: number;
  requiresAwakened?: boolean;
  requiresUsableAbility?: boolean;
  minRank?: RankTier;
  requiresPostFirstGate?: boolean;
  minHunterStage?: HunterSocialTransitionStage2;
  requiresBasicEdu?: boolean;
  requiredInstCat?: 'EDUCATION' | 'MAGIC_ACADEMY' | 'RESEARCH' | 'CRAFT_GUILD';
  riskLevel?: CareerDefinition2['riskProfile']['riskLevel'];
  nonCombatSafe?: boolean;
  legacyCareerId?: string;
}

const CAREER_SEEDS_100: CareerSeed2[] = [
  // -------------------------------------------------------------------------
  // COMMON CAREERS (30)
  // -------------------------------------------------------------------------
  {
    id: 'car2_com_01_school_teacher',
    nameTh: 'ครูผู้สอนระดับพื้นฐาน',
    descriptionTh: 'สอนทักษะความรู้พื้นฐานแก่เยาวชนในโรงเรียนชุมชนและประเมินพัฒนาการผู้เรียน',
    worldScope: 'common',
    familyId: 'COMMON_EDUCATION',
    minAgeMonths: 216,
    baseSalary: 120,
    switchCost: 80,
    entryRoutes: ['FORMAL_EDUCATION', 'PROFESSIONAL_EXAMINATION', 'ORGANIZATION_RECRUITMENT'],
    minInt: 30,
    requiresBasicEdu: true,
    requiredInstCat: 'EDUCATION'
  },
  {
    id: 'car2_com_02_academy_lecturer',
    nameTh: 'อาจารย์ประจำสถาบันวิชาการ',
    descriptionTh: 'บรรยายวิชาขั้นสูง พัฒนาหลักสูตร และให้คำปรึกษานักศึกษาในสถาบันระดับภูมิภาค',
    worldScope: 'common',
    familyId: 'COMMON_EDUCATION',
    minAgeMonths: 264,
    baseSalary: 280,
    switchCost: 220,
    entryRoutes: ['FORMAL_EDUCATION', 'QUALIFICATION_RECOGNITION', 'MENTOR_RECOMMENDATION'],
    minInt: 50,
    requiresBasicEdu: true,
    requiredInstCat: 'EDUCATION'
  },
  {
    id: 'car2_com_03_vocational_instructor',
    nameTh: 'ครูฝึกวิชาชีพและหัตถกรรม',
    descriptionTh: 'ถ่ายทอดทักษะปฏิบัติงานจริงให้ผู้ฝึกงานและแรงงานรุ่นใหม่ในศูนย์ฝึกอาชีพ',
    worldScope: 'common',
    familyId: 'COMMON_EDUCATION',
    minAgeMonths: 240,
    baseSalary: 165,
    switchCost: 100,
    entryRoutes: ['WORK_EXPERIENCE', 'QUALIFICATION_RECOGNITION', 'ORGANIZATION_RECRUITMENT'],
    minInt: 32
  },
  {
    id: 'car2_com_04_physician',
    nameTh: 'แพทย์เวชปฏิบัติ',
    descriptionTh: 'ตรวจวินิจฉัยและรักษาอาการเจ็บป่วยของผู้คนในสถานพยาบาลด้วยความรู้ทางการแพทย์',
    worldScope: 'common',
    familyId: 'COMMON_HEALTHCARE',
    minAgeMonths: 264,
    baseSalary: 340,
    switchCost: 300,
    entryRoutes: ['FORMAL_EDUCATION', 'PROFESSIONAL_EXAMINATION', 'QUALIFICATION_RECOGNITION'],
    minInt: 52,
    minSense: 35,
    requiresBasicEdu: true,
    requiredInstCat: 'EDUCATION'
  },
  {
    id: 'car2_com_05_registered_nurse',
    nameTh: 'พยาบาลและผู้ดูแลผู้ป่วย',
    descriptionTh: 'ดูแลฟื้นฟูผู้บาดเจ็บ จัดสรรเวชภัณฑ์ และเฝ้าติดตามอาการในหอผู้ป่วย',
    worldScope: 'common',
    familyId: 'COMMON_HEALTHCARE',
    minAgeMonths: 216,
    baseSalary: 155,
    switchCost: 90,
    entryRoutes: ['FORMAL_EDUCATION', 'APPRENTICESHIP', 'ORGANIZATION_RECRUITMENT'],
    minInt: 30,
    minVit: 24,
    requiresBasicEdu: true
  },
  {
    id: 'car2_com_06_pharmacist_herbalist',
    nameTh: 'เภสัชกรและผู้เชี่ยวชาญเวชภัณฑ์',
    descriptionTh: 'วิเคราะห์ตัวยา ควบคุมมาตรฐานเวชภัณฑ์ และวิจัยการผสมสูตรยารักษาโรค',
    worldScope: 'common',
    familyId: 'COMMON_HEALTHCARE',
    minAgeMonths: 240,
    baseSalary: 230,
    switchCost: 180,
    entryRoutes: ['FORMAL_EDUCATION', 'PROFESSIONAL_EXAMINATION', 'INDEPENDENT_PRACTICE'],
    minInt: 44
  },
  {
    id: 'car2_com_07_academic_researcher',
    nameTh: 'นักวิจัยวิชาการ',
    descriptionTh: 'ตั้งสมมติฐาน ทดลอง และตีพิมพ์องค์ความรู้ใหม่ในศูนย์วิจัยและสถาบันวิชาการ',
    worldScope: 'common',
    familyId: 'COMMON_RESEARCH',
    minAgeMonths: 228,
    baseSalary: 220,
    switchCost: 160,
    entryRoutes: ['FORMAL_EDUCATION', 'MENTOR_RECOMMENDATION', 'ORGANIZATION_RECRUITMENT'],
    minInt: 42,
    requiresBasicEdu: true,
    requiredInstCat: 'EDUCATION'
  },
  {
    id: 'car2_com_08_field_investigator',
    nameTh: 'นักวิจัยและสำรวจข้อมูลภาคสนาม',
    descriptionTh: 'ลงพื้นที่เก็บข้อมูลทรัพยากร สภาพสังคม และนิเวศวิทยาเพื่อใช้ในโครงการวิจัย',
    worldScope: 'common',
    familyId: 'COMMON_RESEARCH',
    minAgeMonths: 216,
    baseSalary: 175,
    switchCost: 110,
    entryRoutes: ['FORMAL_EDUCATION', 'WORK_EXPERIENCE', 'ORGANIZATION_RECRUITMENT'],
    minInt: 35,
    minVit: 26,
    riskLevel: 'LOW'
  },
  {
    id: 'car2_com_09_author_chronicler',
    nameTh: 'นักเขียนและผู้บันทึกจดหมายเหตุ',
    descriptionTh: 'เรียบเรียงหนังสือ ตำรา บทความ และบันทึกเรื่องราวสำคัญเผยแพร่สู่สาธารณะ',
    worldScope: 'common',
    familyId: 'COMMON_ARTS_AND_CULTURE',
    minAgeMonths: 192,
    baseSalary: 115,
    switchCost: 60,
    entryRoutes: ['INDEPENDENT_PRACTICE', 'FORMAL_EDUCATION', 'MENTOR_RECOMMENDATION'],
    minInt: 30
  },
  {
    id: 'car2_com_10_fine_artist',
    nameTh: 'ศิลปินและจิตรกรสร้างสรรค์',
    descriptionTh: 'สร้างสรรค์งานศิลปะและประติมากรรมเพื่อจัดแสดงและส่งมอบตามสัญญาว่าจ้าง',
    worldScope: 'common',
    familyId: 'COMMON_ARTS_AND_CULTURE',
    minAgeMonths: 192,
    baseSalary: 110,
    switchCost: 70,
    entryRoutes: ['APPRENTICESHIP', 'INDEPENDENT_PRACTICE', 'MENTOR_RECOMMENDATION'],
    minSense: 28
  },
  {
    id: 'car2_com_11_musician_performer',
    nameTh: 'นักดนตรีและผู้แสดงศิลปะ',
    descriptionTh: 'ฝึกฝนทักษะดนตรีและการแสดงในเทศกาลและหอศิลป์ประจำเมือง',
    worldScope: 'common',
    familyId: 'COMMON_ARTS_AND_CULTURE',
    minAgeMonths: 180,
    baseSalary: 105,
    switchCost: 50,
    entryRoutes: ['APPRENTICESHIP', 'INDEPENDENT_PRACTICE'],
    minSense: 24
  },
  {
    id: 'car2_com_12_crop_farmer',
    nameTh: 'เกษตรกรและผู้จัดการฟาร์ม',
    descriptionTh: 'วางแผนเพาะปลูกตามฤดูกาล ดูแลดินและน้ำ และส่งผลผลิตหล่อเลี้ยงเมือง',
    worldScope: 'common',
    familyId: 'COMMON_AGRICULTURE',
    minAgeMonths: 180,
    baseSalary: 95,
    switchCost: 40,
    entryRoutes: ['APPRENTICESHIP', 'WORK_EXPERIENCE', 'INDEPENDENT_PRACTICE', 'INHERITANCE_OF_ELIGIBLE_POSITION'],
    minVit: 20
  },
  {
    id: 'car2_com_13_agronomist_breeder',
    nameTh: 'นักวิชาการเกษตรและปรับปรุงพันธุ์',
    descriptionTh: 'พัฒนาสายพันธุ์พืชและระบบจัดการฟาร์มให้ได้ผลผลิตคุณภาพสูงและทนทานต่อสภาพอากาศ',
    worldScope: 'common',
    familyId: 'COMMON_AGRICULTURE',
    minAgeMonths: 228,
    baseSalary: 190,
    switchCost: 130,
    entryRoutes: ['FORMAL_EDUCATION', 'WORK_EXPERIENCE', 'QUALIFICATION_RECOGNITION'],
    minInt: 36
  },
  {
    id: 'car2_com_14_master_craftsman',
    nameTh: 'ช่างฝีมือและผู้ผลิตเครื่องใช้',
    descriptionTh: 'ออกแบบและผลิตเครื่องมือ เครื่องเรือน และชิ้นงานคุณภาพสูงตามคำสั่งซื้อ',
    worldScope: 'common',
    familyId: 'COMMON_CRAFTSMANSHIP',
    minAgeMonths: 180,
    baseSalary: 130,
    switchCost: 85,
    entryRoutes: ['APPRENTICESHIP', 'WORK_EXPERIENCE', 'INDEPENDENT_PRACTICE'],
    minStr: 20,
    minSense: 24
  },
  {
    id: 'car2_com_15_precision_tailor_artisan',
    nameTh: 'ช่างตัดเย็บและหัตถศิลป์ประณีต',
    descriptionTh: 'คัดสรรเส้นใยและวัสดุชั้นดีเพื่อตัดเย็บเครื่องแต่งกายและอุปกรณ์ป้องกันเฉพาะทาง',
    worldScope: 'common',
    familyId: 'COMMON_CRAFTSMANSHIP',
    minAgeMonths: 180,
    baseSalary: 125,
    switchCost: 75,
    entryRoutes: ['APPRENTICESHIP', 'INDEPENDENT_PRACTICE', 'BUSINESS_FOUNDING'],
    minSense: 26
  },
  {
    id: 'car2_com_16_merchant_trader',
    nameTh: 'พ่อค้าและผู้ประกอบการพาณิชย์',
    descriptionTh: 'วิเคราะห์อุปสงค์ตลาด จัดหาสินค้า เจรจาต่อรอง และกระจายสินค้าสร้างผลกำไร',
    worldScope: 'common',
    familyId: 'COMMON_COMMERCE',
    minAgeMonths: 180,
    baseSalary: 140,
    switchCost: 100,
    entryRoutes: ['APPRENTICESHIP', 'INDEPENDENT_PRACTICE', 'BUSINESS_FOUNDING', 'INHERITANCE_OF_ELIGIBLE_POSITION'],
    minInt: 24
  },
  {
    id: 'car2_com_17_business_founder',
    nameTh: 'ผู้ก่อตั้งและบริหารกิจการ',
    descriptionTh: 'จัดสรรเงินทุน จ้างงานพนักงาน บริหารการผลิตและการตลาดของกิจการตนเอง',
    worldScope: 'common',
    familyId: 'COMMON_COMMERCE',
    minAgeMonths: 228,
    baseSalary: 310,
    switchCost: 350,
    entryRoutes: ['BUSINESS_FOUNDING', 'WORK_EXPERIENCE', 'INHERITANCE_OF_ELIGIBLE_POSITION'],
    minInt: 38
  },
  {
    id: 'car2_com_18_accountant_auditor',
    nameTh: 'นักบัญชีและผู้ตรวจสอบการเงิน',
    descriptionTh: 'บริหารงบดุล ตรวจสอบรายการเดินบัญชี และวางแผนสภาพคล่องให้ธุรกิจและองค์กร',
    worldScope: 'common',
    familyId: 'COMMON_ADMINISTRATION',
    minAgeMonths: 216,
    baseSalary: 195,
    switchCost: 120,
    entryRoutes: ['FORMAL_EDUCATION', 'PROFESSIONAL_EXAMINATION', 'ORGANIZATION_RECRUITMENT'],
    minInt: 38,
    requiresBasicEdu: true
  },
  {
    id: 'car2_com_19_operations_manager',
    nameTh: 'นักบริหารจัดการองค์กร',
    descriptionTh: 'วางแผนทรัพยากรบุคคล ประสานงานระหว่างแผนก และกำกับดูแลโครงการขององค์กร',
    worldScope: 'common',
    familyId: 'COMMON_ADMINISTRATION',
    minAgeMonths: 252,
    baseSalary: 295,
    switchCost: 240,
    entryRoutes: ['WORK_EXPERIENCE', 'ORGANIZATION_RECRUITMENT', 'QUALIFICATION_RECOGNITION'],
    minInt: 44
  },
  {
    id: 'car2_com_20_civil_servant',
    nameTh: 'เจ้าหน้าที่รัฐและบริการสาธารณะ',
    descriptionTh: 'ดูแลทะเบียนราษฎร โครงการสาธารณูปโภค และประสานงานบริการประชาชนในท้องถิ่น',
    worldScope: 'common',
    familyId: 'COMMON_PUBLIC_SERVICE',
    minAgeMonths: 216,
    baseSalary: 150,
    switchCost: 90,
    entryRoutes: ['PROFESSIONAL_EXAMINATION', 'FORMAL_EDUCATION', 'ORGANIZATION_RECRUITMENT'],
    minInt: 30,
    requiresBasicEdu: true
  },
  {
    id: 'car2_com_21_legal_counsel',
    nameTh: 'นักกฎหมายและที่ปรึกษาสัญญา',
    descriptionTh: 'ร่างและตรวจสอบสัญญาจ้าง ข้อตกลงการค้า และไกล่เกลี่ยข้อพิพาทตามกฎหมาย',
    worldScope: 'common',
    familyId: 'COMMON_PUBLIC_SERVICE',
    minAgeMonths: 252,
    baseSalary: 290,
    switchCost: 250,
    entryRoutes: ['FORMAL_EDUCATION', 'PROFESSIONAL_EXAMINATION', 'INDEPENDENT_PRACTICE'],
    minInt: 48,
    requiresBasicEdu: true,
    requiredInstCat: 'EDUCATION'
  },
  {
    id: 'car2_com_22_civil_engineer',
    nameTh: 'วิศวกรโยธาและโครงสร้างพื้นฐาน',
    descriptionTh: 'ออกแบบและควบคุมการก่อสร้างอาคาร ถนน สะพาน และระบบสาธารณูปโภคของเมือง',
    worldScope: 'common',
    familyId: 'COMMON_ENGINEERING',
    minAgeMonths: 240,
    baseSalary: 265,
    switchCost: 210,
    entryRoutes: ['FORMAL_EDUCATION', 'PROFESSIONAL_EXAMINATION', 'ORGANIZATION_RECRUITMENT'],
    minInt: 45,
    requiresBasicEdu: true
  },
  {
    id: 'car2_com_23_industrial_designer',
    nameTh: 'นักออกแบบผลิตภัณฑ์และระบบงาน',
    descriptionTh: 'ออกแบบพิมพ์เขียวผลิตภัณฑ์และปรับปรุงกระบวนการผลิตให้ใช้งานได้จริงและคุ้มค่า',
    worldScope: 'common',
    familyId: 'COMMON_ENGINEERING',
    minAgeMonths: 216,
    baseSalary: 210,
    switchCost: 150,
    entryRoutes: ['FORMAL_EDUCATION', 'APPRENTICESHIP', 'INDEPENDENT_PRACTICE'],
    minInt: 36,
    minSense: 32
  },
  {
    id: 'car2_com_24_professional_athlete',
    nameTh: 'นักกีฬาและผู้ฝึกสอนสมรรถภาพ',
    descriptionTh: 'ฝึกซ้อมสมรรถภาพร่างกาย ลงแข่งขัน และถ่ายทอดทักษะการออกกำลังกาย',
    worldScope: 'common',
    familyId: 'COMMON_INDEPENDENT',
    minAgeMonths: 180,
    baseSalary: 145,
    switchCost: 70,
    entryRoutes: ['APPRENTICESHIP', 'WORK_EXPERIENCE', 'ORGANIZATION_RECRUITMENT'],
    minStr: 34,
    minVit: 34,
    riskLevel: 'LOW'
  },
  {
    id: 'car2_com_25_logistics_coordinator',
    nameTh: 'ผู้จัดการขนส่งและห่วงโซ่อุปทาน',
    descriptionTh: 'บริหารเส้นทางขนส่ง จัดสรรขบวนรถและคลังพัสดุเชื่อมโยงระหว่างภูมิภาค',
    worldScope: 'common',
    familyId: 'COMMON_TRANSPORTATION',
    minAgeMonths: 216,
    baseSalary: 185,
    switchCost: 120,
    entryRoutes: ['WORK_EXPERIENCE', 'ORGANIZATION_RECRUITMENT', 'BUSINESS_FOUNDING'],
    minInt: 30
  },
  {
    id: 'car2_com_26_freight_transporter',
    nameTh: 'ผู้ประกอบการเดินรถและขนส่งสินค้า',
    descriptionTh: 'รับงานขนส่งเสบียงและวัตถุดิบข้ามเขตเมืองอย่างปลอดภัยและตรงเวลา',
    worldScope: 'common',
    familyId: 'COMMON_TRANSPORTATION',
    minAgeMonths: 192,
    baseSalary: 135,
    switchCost: 80,
    entryRoutes: ['WORK_EXPERIENCE', 'INDEPENDENT_PRACTICE', 'APPRENTICESHIP'],
    minVit: 24,
    riskLevel: 'LOW'
  },
  {
    id: 'car2_com_27_culinary_innkeeper',
    nameTh: 'หัวหน้าพ่อครัวและผู้ดูแลกิจการที่พัก',
    descriptionTh: 'คัดสรรวัตถุดิบ ปรุงอาหาร และบริหารโรงเตี๊ยมหรือร้านอาหารต้อนรับผู้เดินทาง',
    worldScope: 'common',
    familyId: 'COMMON_HOSPITALITY',
    minAgeMonths: 192,
    baseSalary: 140,
    switchCost: 95,
    entryRoutes: ['APPRENTICESHIP', 'BUSINESS_FOUNDING', 'WORK_EXPERIENCE'],
    minSense: 24
  },
  {
    id: 'car2_com_28_community_service_provider',
    nameTh: 'ผู้ให้บริการและประสานงานสวัสดิการชุมชน',
    descriptionTh: 'ดูแลศูนย์บริการชุมชน จัดกิจกรรมสาธารณะ และช่วยเหลือครัวเรือนในพื้นที่',
    worldScope: 'common',
    familyId: 'COMMON_HOSPITALITY',
    minAgeMonths: 192,
    baseSalary: 115,
    switchCost: 50,
    entryRoutes: ['WORK_EXPERIENCE', 'ORGANIZATION_RECRUITMENT'],
    minInt: 22
  },
  {
    id: 'car2_com_29_family_estate_steward',
    nameTh: 'ผู้ดูแลครอบครัวและจัดการทรัพย์สินครัวเรือน',
    descriptionTh: 'บริหารรายรับรายจ่ายของครอบครัว ดูแลการศึกษาของบุตรหลาน และรักษาทรัพย์สินตระกูล',
    worldScope: 'common',
    familyId: 'COMMON_INDEPENDENT',
    minAgeMonths: 192,
    baseSalary: 90,
    switchCost: 30,
    entryRoutes: ['INDEPENDENT_PRACTICE', 'WORK_EXPERIENCE', 'INHERITANCE_OF_ELIGIBLE_POSITION']
  },
  {
    id: 'car2_com_30_independent_consultant',
    nameTh: 'ที่ปรึกษาวิชาชีพอิสระ',
    descriptionTh: 'รับให้คำปรึกษาเฉพาะทางและวิเคราะห์โครงการให้แก่องค์กรและผู้ประกอบการ',
    worldScope: 'common',
    familyId: 'COMMON_INDEPENDENT',
    minAgeMonths: 264,
    baseSalary: 275,
    switchCost: 180,
    entryRoutes: ['INDEPENDENT_PRACTICE', 'QUALIFICATION_RECOGNITION', 'WORK_EXPERIENCE'],
    minInt: 46
  },

  // -------------------------------------------------------------------------
  // ISEKAI CAREERS (35)
  // -------------------------------------------------------------------------
  {
    id: 'car2_isk_01_apprentice_mage',
    nameTh: 'นักเวทฝึกหัดหอคอยศิลา',
    descriptionTh: 'ศึกษาทฤษฎีวงจรเวทและคัดลอกคัมภีร์มนตราภายใต้การดูแลของอาจารย์หอคอย',
    worldScope: 'isekai',
    familyId: 'ISEKAI_MAGIC',
    minAgeMonths: 180,
    baseSalary: 55,
    switchCost: 80,
    entryRoutes: ['FORMAL_EDUCATION', 'APPRENTICESHIP', 'MENTOR_RECOMMENDATION'],
    minInt: 24,
    minMana: 22,
    legacyCareerId: 'isekai_apprentice_mage'
  },
  {
    id: 'car2_isk_02_elemental_mage',
    nameTh: 'นักเวทธาตุประยุกต์',
    descriptionTh: 'เชี่ยวชาญการควบแน่นมานาธาตุดิน น้ำ ลม ไฟ เพื่อใช้ในภารกิจและงานวิจัย',
    worldScope: 'isekai',
    familyId: 'ISEKAI_MAGIC',
    minAgeMonths: 216,
    baseSalary: 190,
    switchCost: 220,
    entryRoutes: ['FORMAL_EDUCATION', 'PROFESSIONAL_EXAMINATION', 'QUALIFICATION_RECOGNITION'],
    minInt: 40,
    minMana: 42,
    riskLevel: 'MODERATE',
    nonCombatSafe: false
  },
  {
    id: 'car2_isk_03_support_barrier_mage',
    nameTh: 'นักเวทสนับสนุนและม่านพลังป้องกัน',
    descriptionTh: 'กางเขตแดนคุ้มกันขบวนสำรวจและดูแลเสถียรภาพของม่านพลังประจำเมือง',
    worldScope: 'isekai',
    familyId: 'ISEKAI_MAGIC',
    minAgeMonths: 216,
    baseSalary: 215,
    switchCost: 260,
    entryRoutes: ['FORMAL_EDUCATION', 'ORGANIZATION_RECRUITMENT', 'QUALIFICATION_RECOGNITION'],
    minInt: 45,
    minMana: 48,
    legacyCareerId: 'isekai_court_mage'
  },
  {
    id: 'car2_isk_04_summoner_pact_mage',
    nameTh: 'นักอัญเชิญและผู้ทำพันธสัญญาภูต',
    descriptionTh: 'ศึกษาภาษาโบราณเพื่อทำพันธสัญญาร่วมกับภูตธาตุและสัตว์อสูรผู้พิทักษ์',
    worldScope: 'isekai',
    familyId: 'ISEKAI_MAGIC',
    minAgeMonths: 228,
    baseSalary: 240,
    switchCost: 300,
    entryRoutes: ['MENTOR_RECOMMENDATION', 'FORMAL_EDUCATION', 'PROFESSIONAL_EXAMINATION'],
    minInt: 46,
    minMana: 50,
    minSense: 38
  },
  {
    id: 'car2_isk_05_archmage_tower_master',
    nameTh: 'เจ้าหอคอยมหาปราชญ์เวท',
    descriptionTh: 'ผู้นำสูงสุดของหอคอยเวทมนตร์ กำหนดทิศทางการวิจัยศาสตร์เวทระดับทวีป',
    worldScope: 'isekai',
    familyId: 'ISEKAI_MAGIC',
    minAgeMonths: 360,
    baseSalary: 1450,
    switchCost: 2000,
    entryRoutes: ['LEGAL_APPOINTMENT', 'QUALIFICATION_RECOGNITION'],
    minInt: 80,
    minMana: 82,
    minFame: 70,
    minRank: 'S',
    legacyCareerId: 'isekai_archmage_tower'
  },
  {
    id: 'car2_isk_06_alchemist',
    nameTh: 'นักเล่นแร่แปรธาตุ',
    descriptionTh: 'สกัดแร่มานาและสังเคราะห์สารแปรธาตุเพื่อสร้างวัสดุใหม่ในห้องปฏิบัติการ',
    worldScope: 'isekai',
    familyId: 'ISEKAI_ALCHEMY',
    minAgeMonths: 192,
    baseSalary: 135,
    switchCost: 140,
    entryRoutes: ['APPRENTICESHIP', 'FORMAL_EDUCATION', 'INDEPENDENT_PRACTICE'],
    minInt: 34,
    minSense: 28
  },
  {
    id: 'car2_isk_07_potion_apothecary',
    nameTh: 'นักปรุงโอสถและสมุนไพรเวท',
    descriptionTh: 'คัดแยกสมุนไพรหายากและกลั่นโอสถฟื้นฟูพลังชีวิตส่งให้วิหารและสมาคมนักผจญภัย',
    worldScope: 'isekai',
    familyId: 'ISEKAI_ALCHEMY',
    minAgeMonths: 180,
    baseSalary: 120,
    switchCost: 110,
    entryRoutes: ['APPRENTICESHIP', 'INDEPENDENT_PRACTICE', 'BUSINESS_FOUNDING'],
    minInt: 28,
    minSense: 26
  },
  {
    id: 'car2_isk_08_royal_alchemist_director',
    nameTh: 'เจ้ากรมแปรธาตุและโอสถหลวง',
    descriptionTh: 'กำกับดูแลมาตรฐานโอสถและโครงการแปรธาตุยุทธศาสตร์ของราชอาณาจักร',
    worldScope: 'isekai',
    familyId: 'ISEKAI_ALCHEMY',
    minAgeMonths: 312,
    baseSalary: 680,
    switchCost: 900,
    entryRoutes: ['LEGAL_APPOINTMENT', 'QUALIFICATION_RECOGNITION'],
    minInt: 65,
    minSense: 52,
    minFame: 45
  },
  {
    id: 'car2_isk_09_rune_inscriber',
    nameTh: 'นักจารึกอาคมและอักขระโบราณ',
    descriptionTh: 'แกะสลักวงจรอักขระรูนลงบนแผ่นศิลาและอุปกรณ์เพื่อกักเก็บและขยายผลเวทมนตร์',
    worldScope: 'isekai',
    familyId: 'ISEKAI_ENCHANTMENT',
    minAgeMonths: 204,
    baseSalary: 175,
    switchCost: 180,
    entryRoutes: ['APPRENTICESHIP', 'FORMAL_EDUCATION', 'PROFESSIONAL_EXAMINATION'],
    minInt: 38,
    minSense: 34
  },
  {
    id: 'car2_isk_10_formation_architect',
    nameTh: 'นักสร้างค่ายกลและวงจรป้องกัน',
    descriptionTh: 'ออกแบบและวางโครงข่ายค่ายกลป้องกันป้อมปราการ หอคอย และเหมืองแร่เวทมนตร์',
    worldScope: 'isekai',
    familyId: 'ISEKAI_ENCHANTMENT',
    minAgeMonths: 240,
    baseSalary: 290,
    switchCost: 320,
    entryRoutes: ['QUALIFICATION_RECOGNITION', 'ORGANIZATION_RECRUITMENT', 'MENTOR_RECOMMENDATION'],
    minInt: 52,
    minMana: 40
  },
  {
    id: 'car2_isk_11_relic_enchanter',
    nameTh: 'ผู้ประจุอาคมศาสตราชั้นสูง',
    descriptionTh: 'ผสานแก่นอสูรและอักขระเวทเข้ากับอาวุธและเครื่องป้องกันเพื่อปลุกคุณสมบัติพิเศษ',
    worldScope: 'isekai',
    familyId: 'ISEKAI_ENCHANTMENT',
    minAgeMonths: 252,
    baseSalary: 350,
    switchCost: 420,
    entryRoutes: ['QUALIFICATION_RECOGNITION', 'APPRENTICESHIP', 'INDEPENDENT_PRACTICE'],
    minInt: 54,
    minMana: 48,
    minSense: 45
  },
  {
    id: 'car2_isk_12_blacksmith_artisan',
    nameTh: 'ช่างตีเหล็กและหลอมโลหะ',
    descriptionTh: 'ตีขึ้นรูปอาวุธ ชุดเกราะ และเครื่องมือจากแร่เหล็กและโลหะผสมในโรงหลอม',
    worldScope: 'isekai',
    familyId: 'ISEKAI_MAGICAL_CRAFTSMANSHIP',
    minAgeMonths: 180,
    baseSalary: 68,
    switchCost: 90,
    entryRoutes: ['APPRENTICESHIP', 'WORK_EXPERIENCE', 'INDEPENDENT_PRACTICE'],
    minStr: 22,
    minInt: 20,
    legacyCareerId: 'isekai_blacksmith_artisan'
  },
  {
    id: 'car2_isk_13_magic_weaponsmith',
    nameTh: 'ช่างสร้างศาสตราเวท',
    descriptionTh: 'หลอมแร่มิธริลและโอริคัลคุมร่วมกับวงจรมานาเพื่อสร้างศาสตราเวทประจำตัวนักรบ',
    worldScope: 'isekai',
    familyId: 'ISEKAI_MAGICAL_CRAFTSMANSHIP',
    minAgeMonths: 228,
    baseSalary: 260,
    switchCost: 340,
    entryRoutes: ['APPRENTICESHIP', 'QUALIFICATION_RECOGNITION', 'PROFESSIONAL_EXAMINATION'],
    minStr: 35,
    minInt: 42,
    minSense: 36
  },
  {
    id: 'car2_isk_14_grand_artificer',
    nameTh: 'ปรมาจารย์ศาสตราเวทหลวง',
    descriptionTh: 'ผู้สร้างยุทธภัณฑ์ระดับตำนานและรับรองมาตรฐานโรงหลอมทั่วราชอาณาจักร',
    worldScope: 'isekai',
    familyId: 'ISEKAI_MAGICAL_CRAFTSMANSHIP',
    minAgeMonths: 276,
    baseSalary: 540,
    switchCost: 750,
    entryRoutes: ['QUALIFICATION_RECOGNITION', 'LEGAL_APPOINTMENT'],
    minInt: 52,
    minStr: 42,
    minFame: 35,
    legacyCareerId: 'isekai_grand_artificer'
  },
  {
    id: 'car2_isk_15_apprentice_adventurer',
    nameTh: 'นักผจญภัยฝึกหัด',
    descriptionTh: 'รับภารกิจสำรวจเส้นทาง เก็บสมุนไพร และคุ้มกันรอบกำแพงเมือง',
    worldScope: 'isekai',
    familyId: 'ISEKAI_ADVENTURING',
    minAgeMonths: 180,
    baseSalary: 45,
    switchCost: 50,
    entryRoutes: ['ORGANIZATION_RECRUITMENT', 'APPRENTICESHIP', 'WORK_EXPERIENCE'],
    minStr: 18,
    minVit: 15,
    riskLevel: 'MODERATE',
    nonCombatSafe: false,
    legacyCareerId: 'isekai_apprentice_adventurer'
  },
  {
    id: 'car2_isk_16_vanguard_adventurer',
    nameTh: 'นักผจญภัยแนวหน้า',
    descriptionTh: 'บุกเบิกเขาวงกตโบราณและคุ้มกันเส้นทางการค้าระหว่างเมืองจากสัตว์อสูร',
    worldScope: 'isekai',
    familyId: 'ISEKAI_ADVENTURING',
    minAgeMonths: 216,
    baseSalary: 155,
    switchCost: 200,
    entryRoutes: ['WORK_EXPERIENCE', 'PROFESSIONAL_EXAMINATION', 'ORGANIZATION_RECRUITMENT'],
    minStr: 38,
    minVit: 35,
    minRank: 'D',
    riskLevel: 'HIGH',
    nonCombatSafe: false,
    legacyCareerId: 'isekai_vanguard_adventurer'
  },
  {
    id: 'car2_isk_17_frontier_explorer',
    nameTh: 'นักสำรวจดินแดนและทำแผนที่โบราณสถาน',
    descriptionTh: 'สำรวจภูมิประเทศที่ยังไม่มีในแผนที่ บันทึกเส้นทางปลอดภัย และค้นหาแหล่งทรัพยากรใหม่',
    worldScope: 'isekai',
    familyId: 'ISEKAI_ADVENTURING',
    minAgeMonths: 216,
    baseSalary: 180,
    switchCost: 190,
    entryRoutes: ['WORK_EXPERIENCE', 'INDEPENDENT_PRACTICE', 'ORGANIZATION_RECRUITMENT'],
    minSense: 38,
    minVit: 30,
    riskLevel: 'MODERATE'
  },
  {
    id: 'car2_isk_18_labyrinth_party_captain',
    nameTh: 'หัวหน้ากลุ่มสำรวจเขาวงกต',
    descriptionTh: 'วางแผนยุทธวิธีและนำคณะนักผจญภัยสำรวจเขาวงกตระดับลึก',
    worldScope: 'isekai',
    familyId: 'ISEKAI_ADVENTURING',
    minAgeMonths: 264,
    baseSalary: 380,
    switchCost: 600,
    entryRoutes: ['WORK_EXPERIENCE', 'QUALIFICATION_RECOGNITION'],
    minStr: 55,
    minSense: 50,
    minFame: 35,
    minRank: 'B',
    riskLevel: 'VERY_HIGH',
    nonCombatSafe: false,
    legacyCareerId: 'isekai_party_captain'
  },
  {
    id: 'car2_isk_19_adventurer_guild_master',
    nameTh: 'ประมุขสมาคมนักผจญภัยสาขาใหญ่',
    descriptionTh: 'บริหารภารกิจระดับภูมิภาค จัดสรรทรัพยากรสมาคม และประสานความมั่นคงกับราชสำนัก',
    worldScope: 'isekai',
    familyId: 'ISEKAI_ADVENTURING',
    minAgeMonths: 336,
    baseSalary: 950,
    switchCost: 1500,
    entryRoutes: ['LEGAL_APPOINTMENT', 'ORGANIZATION_RECRUITMENT'],
    minInt: 55,
    minFame: 65,
    minStr: 55,
    minRank: 'A',
    legacyCareerId: 'isekai_guild_master'
  },
  {
    id: 'car2_isk_20_mythic_champion',
    nameTh: 'วีรชนผู้พิทักษ์ทวีป',
    descriptionTh: 'เสาหลักผู้พิทักษ์อาณาจักรจากภัยพิบัติระดับทวีปและเป็นแรงบันดาลใจแก่คนรุ่นหลัง',
    worldScope: 'isekai',
    familyId: 'ISEKAI_ADVENTURING',
    minAgeMonths: 300,
    baseSalary: 2200,
    switchCost: 3000,
    entryRoutes: ['QUALIFICATION_RECOGNITION', 'LEGAL_APPOINTMENT'],
    minStr: 75,
    minMana: 70,
    minFame: 80,
    minRank: 'S',
    riskLevel: 'EXTREME',
    nonCombatSafe: false,
    legacyCareerId: 'isekai_mythic_champion'
  },
  {
    id: 'car2_isk_21_garrison_squire',
    nameTh: 'ทหารกองรักษาการณ์',
    descriptionTh: 'ดูแลความสงบเรียบร้อยตามแนวกำแพงเมืองและจุดตรวจชายแดน',
    worldScope: 'isekai',
    familyId: 'ISEKAI_KNIGHT_DEFENSE',
    minAgeMonths: 180,
    baseSalary: 48,
    switchCost: 40,
    entryRoutes: ['ORGANIZATION_RECRUITMENT', 'APPRENTICESHIP'],
    minStr: 20,
    minVit: 20,
    riskLevel: 'LOW',
    legacyCareerId: 'isekai_squire_soldier'
  },
  {
    id: 'car2_isk_22_royal_knight',
    nameTh: 'อัศวินตราพยัคฆ์ทองคำ',
    descriptionTh: 'อัศวินผู้ผ่านพิธีสถาปนา ปกป้องราชอาณาจักรและนำกองร้อยป้องกันป้อมปราการ',
    worldScope: 'isekai',
    familyId: 'ISEKAI_KNIGHT_DEFENSE',
    minAgeMonths: 228,
    baseSalary: 235,
    switchCost: 350,
    entryRoutes: ['PROFESSIONAL_EXAMINATION', 'LEGAL_APPOINTMENT', 'MENTOR_RECOMMENDATION'],
    minStr: 46,
    minVit: 45,
    minFame: 25,
    riskLevel: 'MODERATE',
    legacyCareerId: 'isekai_royal_knight'
  },
  {
    id: 'car2_isk_23_combat_instructor',
    nameTh: 'ผู้ฝึกสอนวิชาดาบและยุทธวิธีอัศวิน',
    descriptionTh: 'ฝึกสอนทักษะการต่อสู้ วินัย และการจัดขบวนทัพแก่ทหารและอัศวินรุ่นใหม่',
    worldScope: 'isekai',
    familyId: 'ISEKAI_KNIGHT_DEFENSE',
    minAgeMonths: 264,
    baseSalary: 270,
    switchCost: 260,
    entryRoutes: ['WORK_EXPERIENCE', 'MENTOR_RECOMMENDATION', 'ORGANIZATION_RECRUITMENT'],
    minStr: 48,
    minInt: 35
  },
  {
    id: 'car2_isk_24_knight_commander',
    nameTh: 'ผู้บัญชาการกองทัพอัศวินหลวง',
    descriptionTh: 'วางแผนยุทธศาสตร์ป้องกันราชอาณาจักรและบังคับบัญชากองพลอัศวินหลวง',
    worldScope: 'isekai',
    familyId: 'ISEKAI_KNIGHT_DEFENSE',
    minAgeMonths: 324,
    baseSalary: 1100,
    switchCost: 1200,
    entryRoutes: ['LEGAL_APPOINTMENT', 'QUALIFICATION_RECOGNITION'],
    minStr: 68,
    minVit: 65,
    minInt: 50,
    minFame: 60,
    legacyCareerId: 'isekai_knight_commander'
  },
  {
    id: 'car2_isk_25_temple_healer',
    nameTh: 'นักรักษาและผู้เยียวยาประจำวิหารแสง',
    descriptionTh: 'ใช้เวทฟื้นฟูและสมุนไพรศักดิ์สิทธิ์รักษาผู้บาดเจ็บและดูแลสุขอนามัยชุมชน',
    worldScope: 'isekai',
    familyId: 'ISEKAI_HEALING_ARTS',
    minAgeMonths: 204,
    baseSalary: 155,
    switchCost: 150,
    entryRoutes: ['FORMAL_EDUCATION', 'APPRENTICESHIP', 'ORGANIZATION_RECRUITMENT'],
    minInt: 32,
    minMana: 34,
    legacyCareerId: 'isekai_temple_healer'
  },
  {
    id: 'car2_isk_26_sanctuary_physician',
    nameTh: 'แพทย์เวทมนตร์และผู้เชี่ยวชาญการชำระล้าง',
    descriptionTh: 'รักษามลทินคำสาป อาการบาดเจ็บจากมานาย้อนกลับ และพัฒนาระบบสาธารณสุขของเมือง',
    worldScope: 'isekai',
    familyId: 'ISEKAI_HEALING_ARTS',
    minAgeMonths: 252,
    baseSalary: 320,
    switchCost: 340,
    entryRoutes: ['QUALIFICATION_RECOGNITION', 'FORMAL_EDUCATION', 'PROFESSIONAL_EXAMINATION'],
    minInt: 52,
    minMana: 50
  },
  {
    id: 'car2_isk_27_arcane_scholar',
    nameTh: 'นักวิชาการเวทและปราชญ์หอจดหมายเหตุหลวง',
    descriptionTh: 'ค้นคว้าประวัติศาสตร์ทวีป กฎหมายโบราณ และทฤษฎีมานาในหอสมุดหลวง',
    worldScope: 'isekai',
    familyId: 'ISEKAI_ANCIENT_KNOWLEDGE',
    minAgeMonths: 216,
    baseSalary: 165,
    switchCost: 160,
    entryRoutes: ['FORMAL_EDUCATION', 'PROFESSIONAL_EXAMINATION', 'ORGANIZATION_RECRUITMENT'],
    minInt: 38,
    requiresBasicEdu: true,
    legacyCareerId: 'isekai_arcane_scholar'
  },
  {
    id: 'car2_isk_28_ancient_archaeologist',
    nameTh: 'นักโบราณคดีอารยธรรมยุคบรรพกาล',
    descriptionTh: 'ถอดรหัสจารึกโบราณสถานและศึกษาวิทยาการที่สาบสูญเพื่อต่อยอดเป็นความรู้ใหม่',
    worldScope: 'isekai',
    familyId: 'ISEKAI_ANCIENT_KNOWLEDGE',
    minAgeMonths: 228,
    baseSalary: 230,
    switchCost: 220,
    entryRoutes: ['FORMAL_EDUCATION', 'WORK_EXPERIENCE', 'MENTOR_RECOMMENDATION'],
    minInt: 46,
    minSense: 36
  },
  {
    id: 'car2_isk_29_magic_academy_professor',
    nameTh: 'อาจารย์ใหญ่สถาบันมนตรา',
    descriptionTh: 'สอนวิชาเวทมนตร์ขั้นสูง วิจัยอักขระโบราณ และบริหารภาควิชาในสถาบันมนตราหลวง',
    worldScope: 'isekai',
    familyId: 'ISEKAI_ANCIENT_KNOWLEDGE',
    minAgeMonths: 288,
    baseSalary: 490,
    switchCost: 800,
    entryRoutes: ['QUALIFICATION_RECOGNITION', 'LEGAL_APPOINTMENT', 'MENTOR_RECOMMENDATION'],
    minInt: 65,
    minMana: 62,
    minFame: 40,
    minRank: 'B',
    legacyCareerId: 'isekai_magic_professor'
  },
  {
    id: 'car2_isk_30_caravan_merchant',
    nameTh: 'พ่อค้าคาราวานต่างแดน',
    descriptionTh: 'เดินขบวนสินค้าแลกเปลี่ยนแร่มานา สมุนไพร และสิ่งทอระหว่างแคว้นและอาณาจักร',
    worldScope: 'isekai',
    familyId: 'ISEKAI_MERCHANT_NETWORKS',
    minAgeMonths: 180,
    baseSalary: 68,
    switchCost: 100,
    entryRoutes: ['APPRENTICESHIP', 'INDEPENDENT_PRACTICE', 'BUSINESS_FOUNDING'],
    minInt: 18,
    legacyCareerId: 'isekai_merchant_peddler'
  },
  {
    id: 'car2_isk_31_chamber_guild_master',
    nameTh: 'ประธานหอการค้าหลวง',
    descriptionTh: 'บริหารเครือข่ายเส้นทางการค้าและคลังเสบียงหลักเชื่อมสามอาณาจักร',
    worldScope: 'isekai',
    familyId: 'ISEKAI_MERCHANT_NETWORKS',
    minAgeMonths: 288,
    baseSalary: 780,
    switchCost: 1500,
    entryRoutes: ['BUSINESS_FOUNDING', 'ORGANIZATION_RECRUITMENT', 'LEGAL_APPOINTMENT'],
    minInt: 58,
    minFame: 45,
    legacyCareerId: 'isekai_chamber_master'
  },
  {
    id: 'car2_isk_32_magic_school_director',
    nameTh: 'ผู้บริหารและเจ้าสำนักเวท',
    descriptionTh: 'ก่อตั้งและบริหารสำนักวิชาเวท จัดหาทุนวิจัย และดูแลลูกศิษย์ในสังกัด',
    worldScope: 'isekai',
    familyId: 'ISEKAI_KINGDOM_ADMINISTRATION',
    minAgeMonths: 288,
    baseSalary: 560,
    switchCost: 850,
    entryRoutes: ['BUSINESS_FOUNDING', 'QUALIFICATION_RECOGNITION', 'LEGAL_APPOINTMENT'],
    minInt: 58,
    minMana: 50,
    minFame: 42
  },
  {
    id: 'car2_isk_33_local_magistrate',
    nameTh: 'เจ้าหน้าที่ปกครองและข้าราชการท้องถิ่น',
    descriptionTh: 'บริหารงานทะเบียน คลังเสบียงสาธารณะ และโครงการพัฒนาเมืองในเขตปกครอง',
    worldScope: 'isekai',
    familyId: 'ISEKAI_KINGDOM_ADMINISTRATION',
    minAgeMonths: 216,
    baseSalary: 95,
    switchCost: 80,
    entryRoutes: ['PROFESSIONAL_EXAMINATION', 'FORMAL_EDUCATION', 'ORGANIZATION_RECRUITMENT'],
    minInt: 28,
    legacyCareerId: 'isekai_local_official'
  },
  {
    id: 'car2_isk_34_royal_diplomat_lord',
    nameTh: 'คณะทูตและขุนนางผู้ครองนครศักดินา',
    descriptionTh: 'เจรจาสนธิสัญญาระหว่างอาณาจักรและปกครองดูแลความสงบสุขของเขตศักดินา',
    worldScope: 'isekai',
    familyId: 'ISEKAI_KINGDOM_ADMINISTRATION',
    minAgeMonths: 264,
    baseSalary: 680,
    switchCost: 1100,
    entryRoutes: ['LEGAL_APPOINTMENT', 'INHERITANCE_OF_ELIGIBLE_POSITION', 'QUALIFICATION_RECOGNITION'],
    minInt: 55,
    minFame: 50,
    legacyCareerId: 'isekai_diplomat'
  },
  {
    id: 'car2_isk_35_royal_chancellor',
    nameTh: 'อัครมหาเสนาบดีและผู้บริหารอาณาจักร',
    descriptionTh: 'กำกับนโยบายการคลัง การทูต และการบริหารราชการแผ่นดินสูงสุดของราชสำนัก',
    worldScope: 'isekai',
    familyId: 'ISEKAI_KINGDOM_ADMINISTRATION',
    minAgeMonths: 360,
    baseSalary: 1950,
    switchCost: 3000,
    entryRoutes: ['LEGAL_APPOINTMENT'],
    minInt: 76,
    minFame: 78,
    legacyCareerId: 'isekai_royal_chancellor'
  },

  // -------------------------------------------------------------------------
  // HUNTER CAREERS (35) — Respecting Pre/Post-First Gate & Awakening Rules
  // -------------------------------------------------------------------------
  {
    id: 'car2_hun_01_licensed_independent_hunter',
    nameTh: 'Hunter ปฏิบัติการอิสระ (Licensed Hunter)',
    descriptionTh: 'ผู้ตื่นพลังที่ผ่านการรับรองใบอนุญาตฮันเตอร์เพื่อเข้าปฏิบัติภารกิจในเกตตามระดับแรงก์',
    worldScope: 'hunter',
    familyId: 'HUNTER_OPERATIONS',
    minAgeMonths: 180,
    baseSalary: 135,
    switchCost: 100,
    entryRoutes: ['PROFESSIONAL_EXAMINATION', 'QUALIFICATION_RECOGNITION'],
    requiresAwakened: true,
    requiresUsableAbility: true,
    requiresPostFirstGate: true,
    minRank: 'E',
    riskLevel: 'HIGH',
    nonCombatSafe: false,
    legacyCareerId: 'hunter_licensed_e'
  },
  {
    id: 'car2_hun_02_assault_vanguard_hunter',
    nameTh: 'Hunter สายจู่โจมแนวหน้า (Assault Specialist)',
    descriptionTh: 'สมาชิกชุดปะทะหลักของทีมเรด ทำหน้าที่ทะลวงแนวป้องกันมอนสเตอร์ในเกต',
    worldScope: 'hunter',
    familyId: 'HUNTER_OPERATIONS',
    minAgeMonths: 216,
    baseSalary: 340,
    switchCost: 300,
    entryRoutes: ['ORGANIZATION_RECRUITMENT', 'QUALIFICATION_RECOGNITION', 'WORK_EXPERIENCE'],
    minStr: 38,
    minSense: 35,
    requiresAwakened: true,
    requiresUsableAbility: true,
    requiresPostFirstGate: true,
    minRank: 'D',
    riskLevel: 'HIGH',
    nonCombatSafe: false,
    legacyCareerId: 'hunter_strike_member'
  },
  {
    id: 'car2_hun_03_defense_shield_hunter',
    nameTh: 'Hunter สายป้องกันและตรึงแนวรบ (Defense Specialist)',
    descriptionTh: 'รับแรงปะทะและสร้างแนวป้องกันคุ้มกันสมาชิกทีมเรดจากบอสดันเจี้ยน',
    worldScope: 'hunter',
    familyId: 'HUNTER_OPERATIONS',
    minAgeMonths: 216,
    baseSalary: 330,
    switchCost: 290,
    entryRoutes: ['ORGANIZATION_RECRUITMENT', 'QUALIFICATION_RECOGNITION'],
    minVit: 42,
    minStr: 34,
    requiresAwakened: true,
    requiresUsableAbility: true,
    requiresPostFirstGate: true,
    minRank: 'D',
    riskLevel: 'HIGH',
    nonCombatSafe: false
  },
  {
    id: 'car2_hun_04_tactical_support_hunter',
    nameTh: 'Hunter สายสนับสนุนและควบคุมสนามรบ (Support Specialist)',
    descriptionTh: 'เสริมสมรรถนะทีมเรด สกัดกั้นการเคลื่อนที่ของมอนสเตอร์ และประสานจังหวะเข้าตี',
    worldScope: 'hunter',
    familyId: 'HUNTER_OPERATIONS',
    minAgeMonths: 216,
    baseSalary: 320,
    switchCost: 280,
    entryRoutes: ['ORGANIZATION_RECRUITMENT', 'QUALIFICATION_RECOGNITION'],
    minInt: 38,
    minMana: 36,
    requiresAwakened: true,
    requiresUsableAbility: true,
    requiresPostFirstGate: true,
    minRank: 'D',
    riskLevel: 'MODERATE',
    nonCombatSafe: false
  },
  {
    id: 'car2_hun_05_recon_scout_hunter',
    nameTh: 'Hunter สายสำรวจและตรวจจับสัญญาณ (Reconnaissance Hunter)',
    descriptionTh: 'ล่วงหน้าสำรวจเส้นทางในเกต ตรวจจับกับดักมิติ และระบุตำแหน่งรังบอส',
    worldScope: 'hunter',
    familyId: 'HUNTER_OPERATIONS',
    minAgeMonths: 204,
    baseSalary: 310,
    switchCost: 260,
    entryRoutes: ['ORGANIZATION_RECRUITMENT', 'QUALIFICATION_RECOGNITION', 'INDEPENDENT_PRACTICE'],
    minSense: 44,
    requiresAwakened: true,
    requiresUsableAbility: true,
    requiresPostFirstGate: true,
    minRank: 'D',
    riskLevel: 'HIGH',
    nonCombatSafe: false
  },
  {
    id: 'car2_hun_06_field_healer_hunter',
    nameTh: 'Hunter สายรักษาและฟื้นฟูภาคสนาม (Healing Hunter)',
    descriptionTh: 'ใช้พลังฟื้นฟูรักษาอาการบาดเจ็บฉุกเฉินของทีมเรดภายในพื้นที่รอยแยกมิติ',
    worldScope: 'hunter',
    familyId: 'HUNTER_OPERATIONS',
    minAgeMonths: 204,
    baseSalary: 390,
    switchCost: 340,
    entryRoutes: ['ORGANIZATION_RECRUITMENT', 'QUALIFICATION_RECOGNITION'],
    minInt: 40,
    minMana: 44,
    requiresAwakened: true,
    requiresUsableAbility: true,
    requiresPostFirstGate: true,
    minRank: 'D',
    riskLevel: 'MODERATE',
    nonCombatSafe: false
  },
  {
    id: 'car2_hun_07_raid_mission_commander',
    nameTh: 'หัวหน้าทีมเรดพิชิตเกตระดับสูง (Raid Commander)',
    descriptionTh: 'วางแผนและสั่งการทีมเรดเข้าเคลียร์เกตระดับอันตรายและป้องกันดันเจี้ยนเบรก',
    worldScope: 'hunter',
    familyId: 'HUNTER_OPERATIONS',
    minAgeMonths: 252,
    baseSalary: 720,
    switchCost: 800,
    entryRoutes: ['QUALIFICATION_RECOGNITION', 'ORGANIZATION_RECRUITMENT', 'WORK_EXPERIENCE'],
    minStr: 56,
    minSense: 55,
    minFame: 40,
    requiresAwakened: true,
    requiresUsableAbility: true,
    requiresPostFirstGate: true,
    minRank: 'B',
    riskLevel: 'VERY_HIGH',
    nonCombatSafe: false,
    legacyCareerId: 'hunter_raid_captain'
  },
  {
    id: 'car2_hun_08_national_strategic_hunter',
    nameTh: 'ฮันเตอร์ระดับยุทธศาสตร์ชาติ (National Strategic Hunter)',
    descriptionTh: 'กำลังหลักระดับสูงสุดในการรับมือวิกฤตรอยแยกมิติระดับชาติและภัยพิบัติระดับ S',
    worldScope: 'hunter',
    familyId: 'HUNTER_OPERATIONS',
    minAgeMonths: 300,
    baseSalary: 2800,
    switchCost: 4000,
    entryRoutes: ['LEGAL_APPOINTMENT', 'QUALIFICATION_RECOGNITION'],
    minStr: 78,
    minMana: 75,
    minSense: 75,
    minFame: 85,
    requiresAwakened: true,
    requiresUsableAbility: true,
    requiresPostFirstGate: true,
    minRank: 'S',
    riskLevel: 'EXTREME',
    nonCombatSafe: false,
    legacyCareerId: 'hunter_national_authority'
  },
  {
    id: 'car2_hun_09_gate_signal_analyst',
    nameTh: 'นักวิเคราะห์ Gate และคลื่นความถี่มิติ (พลเรือน/ผู้ตื่นพลัง)',
    descriptionTh: 'วิเคราะห์ความหนาแน่นของอนุภาคอีเธอร์และประเมินระดับความอันตรายของเกตก่อนส่งทีมเข้าสำรวจ',
    worldScope: 'hunter',
    familyId: 'HUNTER_GATE_RESEARCH',
    minAgeMonths: 216,
    baseSalary: 235,
    switchCost: 180,
    entryRoutes: ['FORMAL_EDUCATION', 'PROFESSIONAL_EXAMINATION', 'ORGANIZATION_RECRUITMENT'],
    minInt: 38,
    minSense: 28,
    requiresPostFirstGate: true,
    legacyCareerId: 'hunter_tactical_analyst'
  },
  {
    id: 'car2_hun_10_dimensional_energy_researcher',
    nameTh: 'นักวิจัยพลังต่างมิติและอนุภาคอีเธอร์',
    descriptionTh: 'วิจัยกลไกการเกิดรอยแยกและพัฒนาวิธีแปลงพลังงานจากหินเวทเป็นพลังงานสะอาด',
    worldScope: 'hunter',
    familyId: 'HUNTER_GATE_RESEARCH',
    minAgeMonths: 228,
    baseSalary: 285,
    switchCost: 250,
    entryRoutes: ['FORMAL_EDUCATION', 'ORGANIZATION_RECRUITMENT', 'MENTOR_RECOMMENDATION'],
    minInt: 46,
    minSense: 30,
    requiresPostFirstGate: true,
    requiresBasicEdu: true,
    legacyCareerId: 'hunter_gate_researcher'
  },
  {
    id: 'car2_hun_11_monster_ecologist',
    nameTh: 'นักวิจัยนิเวศวิทยาและชีววิทยามอนสเตอร์',
    descriptionTh: 'ศึกษาโครงสร้างร่างกาย พฤติกรรม และจุดอ่อนของสิ่งมีชีวิตจากต่างมิติเพื่อลดการสูญเสียของทีมเรด',
    worldScope: 'hunter',
    familyId: 'HUNTER_GATE_RESEARCH',
    minAgeMonths: 228,
    baseSalary: 265,
    switchCost: 220,
    entryRoutes: ['FORMAL_EDUCATION', 'ORGANIZATION_RECRUITMENT'],
    minInt: 44,
    requiresPostFirstGate: true
  },
  {
    id: 'car2_hun_12_aether_institute_director',
    nameTh: 'ผู้อำนวยการสถาบันวิจัยอีเธอร์แห่งชาติ',
    descriptionTh: 'บริหารโครงการวิจัยระดับชาติและกำหนดมาตรฐานเทคโนโลยีเตือนภัยดันเจี้ยนเบรก',
    worldScope: 'hunter',
    familyId: 'HUNTER_GATE_RESEARCH',
    minAgeMonths: 336,
    baseSalary: 1180,
    switchCost: 1500,
    entryRoutes: ['LEGAL_APPOINTMENT', 'QUALIFICATION_RECOGNITION'],
    minInt: 78,
    minSense: 55,
    minFame: 55,
    requiresPostFirstGate: true,
    legacyCareerId: 'hunter_chief_scientist'
  },
  {
    id: 'car2_hun_13_raid_logistics_porter',
    nameTh: 'ผู้ขนส่งทรัพยากรและสนับสนุนทีมเรด (Porter Specialist)',
    descriptionTh: 'ลำเลียงเสบียง อุปกรณ์สื่อสาร และเก็บกู้ผลึกหินเวทในพื้นที่เกตที่เคลียร์แล้ว',
    worldScope: 'hunter',
    familyId: 'HUNTER_SUPPORT',
    minAgeMonths: 180,
    baseSalary: 75,
    switchCost: 50,
    entryRoutes: ['WORK_EXPERIENCE', 'ORGANIZATION_RECRUITMENT', 'APPRENTICESHIP'],
    minVit: 18,
    minStr: 16,
    requiresPostFirstGate: true,
    riskLevel: 'MODERATE',
    legacyCareerId: 'hunter_porter'
  },
  {
    id: 'car2_hun_14_mission_planner_strategist',
    nameTh: 'ผู้วางแผนภารกิจและจำลองยุทธวิธี (Mission Planner)',
    descriptionTh: 'ออกแบบแผนผังการเข้าตี จัดกำลังพลตามความเข้ากันได้ของทักษะ และกำหนดเส้นทางถอนตัว',
    worldScope: 'hunter',
    familyId: 'HUNTER_SUPPORT',
    minAgeMonths: 228,
    baseSalary: 270,
    switchCost: 210,
    entryRoutes: ['FORMAL_EDUCATION', 'WORK_EXPERIENCE', 'ORGANIZATION_RECRUITMENT'],
    minInt: 45,
    minSense: 34,
    requiresPostFirstGate: true
  },
  {
    id: 'car2_hun_15_raid_communications_operator',
    nameTh: 'เจ้าหน้าที่ศูนย์ควบคุมและสื่อสารหน้าเกต',
    descriptionTh: 'ประสานสัญญาณสื่อสารข้ามมิติและส่งข้อมูลแจ้งเตือนแบบเรียลไทม์ให้ทีมปฏิบัติการ',
    worldScope: 'hunter',
    familyId: 'HUNTER_SUPPORT',
    minAgeMonths: 204,
    baseSalary: 195,
    switchCost: 130,
    entryRoutes: ['FORMAL_EDUCATION', 'ORGANIZATION_RECRUITMENT'],
    minInt: 34,
    requiresPostFirstGate: true
  },
  {
    id: 'car2_hun_16_hunter_equipment_engineer',
    nameTh: 'วิศวกรอุปกรณ์ Hunter และเซนเซอร์มิติ',
    descriptionTh: 'ออกแบบและซ่อมบำรุงเครื่องวัดคลื่นมานา เกราะเสริมแรง และอุปกรณ์สื่อสารในเกต',
    worldScope: 'hunter',
    familyId: 'HUNTER_GATE_ENGINEERING',
    minAgeMonths: 228,
    baseSalary: 310,
    switchCost: 260,
    entryRoutes: ['FORMAL_EDUCATION', 'PROFESSIONAL_EXAMINATION', 'ORGANIZATION_RECRUITMENT'],
    minInt: 48,
    minSense: 32,
    requiresPostFirstGate: true,
    minHunterStage: 'STAGE_3_INSTITUTIONALIZATION'
  },
  {
    id: 'car2_hun_17_gate_containment_architect',
    nameTh: 'วิศวกรโครงสร้างกำแพงกั้นและระบบป้องกันเกต',
    descriptionTh: 'สร้างแนวกั้นพลังงานและโครงสร้างนิรภัยรอบจุดเกิดรอยแยกในเขตเมือง',
    worldScope: 'hunter',
    familyId: 'HUNTER_GATE_ENGINEERING',
    minAgeMonths: 252,
    baseSalary: 380,
    switchCost: 340,
    entryRoutes: ['FORMAL_EDUCATION', 'QUALIFICATION_RECOGNITION', 'ORGANIZATION_RECRUITMENT'],
    minInt: 54,
    requiresPostFirstGate: true,
    minHunterStage: 'STAGE_3_INSTITUTIONALIZATION'
  },
  {
    id: 'car2_hun_18_tech_systems_developer',
    nameTh: 'นักพัฒนาเทคโนโลยีและระบบวิเคราะห์ข้อมูลฮันเตอร์',
    descriptionTh: 'พัฒนาระบบฐานข้อมูลภารกิจ แบบจำลองพยากรณ์รอยแยก และซอฟต์แวร์บริหารกิลด์',
    worldScope: 'hunter',
    familyId: 'HUNTER_GATE_ENGINEERING',
    minAgeMonths: 216,
    baseSalary: 295,
    switchCost: 220,
    entryRoutes: ['FORMAL_EDUCATION', 'INDEPENDENT_PRACTICE', 'ORGANIZATION_RECRUITMENT'],
    minInt: 46
  },
  {
    id: 'car2_hun_19_dimensional_materials_scientist',
    nameTh: 'นักวิจัยวัสดุและแร่หินเวท',
    descriptionTh: 'ทดสอบความบริสุทธิ์ของแกนเวทและพัฒนาโลหะผสมจากวัสดุในดันเจี้ยน',
    worldScope: 'hunter',
    familyId: 'HUNTER_DIMENSIONAL_MATERIALS',
    minAgeMonths: 228,
    baseSalary: 290,
    switchCost: 240,
    entryRoutes: ['FORMAL_EDUCATION', 'PROFESSIONAL_EXAMINATION', 'ORGANIZATION_RECRUITMENT'],
    minInt: 46,
    minSense: 34,
    requiresPostFirstGate: true,
    minHunterStage: 'STAGE_3_INSTITUTIONALIZATION'
  },
  {
    id: 'car2_hun_20_mana_core_refiner',
    nameTh: 'ผู้เชี่ยวชาญการสกัดและแปรรูปผลึกอีเธอร์',
    descriptionTh: 'สกัดพลังงานบริสุทธิ์จากผลึกมอนสเตอร์เพื่อส่งเข้าโรงงานผลิตยุทธภัณฑ์และโรงไฟฟ้า',
    worldScope: 'hunter',
    familyId: 'HUNTER_DIMENSIONAL_MATERIALS',
    minAgeMonths: 204,
    baseSalary: 225,
    switchCost: 170,
    entryRoutes: ['APPRENTICESHIP', 'WORK_EXPERIENCE', 'ORGANIZATION_RECRUITMENT'],
    minInt: 34,
    minSense: 30,
    requiresPostFirstGate: true,
    minHunterStage: 'STAGE_3_INSTITUTIONALIZATION'
  },
  {
    id: 'car2_hun_21_tactical_gear_manufacturer',
    nameTh: 'ผู้ผลิตอุปกรณ์และยุทธภัณฑ์ฮันเตอร์',
    descriptionTh: 'ขึ้นรูปอาวุธและชุดเกราะผสมผลึกหินเวทที่มีความทนทานสูงสำหรับทีมเรด',
    worldScope: 'hunter',
    familyId: 'HUNTER_EQUIPMENT',
    minAgeMonths: 216,
    baseSalary: 275,
    switchCost: 230,
    entryRoutes: ['APPRENTICESHIP', 'QUALIFICATION_RECOGNITION', 'BUSINESS_FOUNDING'],
    minInt: 38,
    minSense: 35,
    requiresPostFirstGate: true,
    minHunterStage: 'STAGE_3_INSTITUTIONALIZATION'
  },
  {
    id: 'car2_hun_22_custom_artifact_designer',
    nameTh: 'นักออกแบบยุทธภัณฑ์เฉพาะทางระดับสูง',
    descriptionTh: 'ออกแบบอาวุธสั่งทำพิเศษที่สอดรับกับรูปแบบพลังเฉพาะตัวของฮันเตอร์ระดับสูง',
    worldScope: 'hunter',
    familyId: 'HUNTER_EQUIPMENT',
    minAgeMonths: 264,
    baseSalary: 460,
    switchCost: 520,
    entryRoutes: ['QUALIFICATION_RECOGNITION', 'INDEPENDENT_PRACTICE', 'MENTOR_RECOMMENDATION'],
    minInt: 56,
    minSense: 48,
    requiresPostFirstGate: true,
    minHunterStage: 'STAGE_3_INSTITUTIONALIZATION'
  },
  {
    id: 'car2_hun_23_risk_assessor',
    nameTh: 'ผู้ประเมินความเสี่ยงและมาตรฐานความปลอดภัยเกต',
    descriptionTh: 'ตรวจสอบความพร้อมของทีมเรด ประเมินความเสถียรของรอยแยก และอนุมัติแผนฉุกเฉิน',
    worldScope: 'hunter',
    familyId: 'HUNTER_GATE_SAFETY',
    minAgeMonths: 228,
    baseSalary: 255,
    switchCost: 190,
    entryRoutes: ['PROFESSIONAL_EXAMINATION', 'FORMAL_EDUCATION', 'ORGANIZATION_RECRUITMENT'],
    minInt: 42,
    minSense: 36,
    requiresPostFirstGate: true
  },
  {
    id: 'car2_hun_24_emergency_rescue_specialist',
    nameTh: 'ผู้เชี่ยวชาญการกู้ภัยและอพยพภัยพิบัติเกต',
    descriptionTh: 'นำทีมกู้ภัยอพยพพลเรือนและช่วยเหลือผู้บาดเจ็บในพื้นที่เสี่ยงภัยและเขตเกตปะทุ',
    worldScope: 'hunter',
    familyId: 'HUNTER_GATE_SAFETY',
    minAgeMonths: 204,
    baseSalary: 230,
    switchCost: 150,
    entryRoutes: ['ORGANIZATION_RECRUITMENT', 'WORK_EXPERIENCE', 'PROFESSIONAL_EXAMINATION'],
    minVit: 36,
    minSense: 32,
    requiresPostFirstGate: true,
    riskLevel: 'MODERATE',
    legacyCareerId: 'hunter_defense_soldier'
  },
  {
    id: 'car2_hun_25_gate_defense_commander',
    nameTh: 'ผู้บัญชาการกองกำลังป้องกันภัยเกต',
    descriptionTh: 'บัญชาการหน่วยป้องกันเมืองและระบบยุทโธปกรณ์ต่อต้านมอนสเตอร์เมื่อเกิดเหตุฉุกเฉิน',
    worldScope: 'hunter',
    familyId: 'HUNTER_GATE_SAFETY',
    minAgeMonths: 312,
    baseSalary: 690,
    switchCost: 900,
    entryRoutes: ['LEGAL_APPOINTMENT', 'QUALIFICATION_RECOGNITION'],
    minStr: 50,
    minVit: 52,
    minInt: 50,
    minFame: 45,
    requiresPostFirstGate: true,
    legacyCareerId: 'hunter_special_commander'
  },
  {
    id: 'car2_hun_26_guild_coordinator',
    nameTh: 'ผู้ประสานงานกิลด์และบริหารสัญญาภารกิจ',
    descriptionTh: 'ประสานงานระหว่างฮันเตอร์ สมาคม และผู้ว่าจ้าง พร้อมดูแลสวัสดิการและตารางเรด',
    worldScope: 'hunter',
    familyId: 'HUNTER_GUILD_ADMINISTRATION',
    minAgeMonths: 216,
    baseSalary: 210,
    switchCost: 150,
    entryRoutes: ['ORGANIZATION_RECRUITMENT', 'FORMAL_EDUCATION', 'WORK_EXPERIENCE'],
    minInt: 34,
    requiresPostFirstGate: true,
    minHunterStage: 'STAGE_3_INSTITUTIONALIZATION'
  },
  {
    id: 'car2_hun_27_association_officer',
    nameTh: 'เจ้าหน้าที่สมาคมฮันเตอร์',
    descriptionTh: 'ดูแลการขึ้นทะเบียนผู้ตื่นพลัง ตรวจสอบสิทธิ์สัมปทานเกต และบังคับใช้ระเบียบสมาคม',
    worldScope: 'hunter',
    familyId: 'HUNTER_GUILD_ADMINISTRATION',
    minAgeMonths: 216,
    baseSalary: 155,
    switchCost: 100,
    entryRoutes: ['PROFESSIONAL_EXAMINATION', 'ORGANIZATION_RECRUITMENT'],
    minInt: 28,
    minVit: 22,
    requiresPostFirstGate: true,
    legacyCareerId: 'hunter_assoc_officer'
  },
  {
    id: 'car2_hun_28_association_special_inspector',
    nameTh: 'ผู้ตรวจการพิเศษสมาคมฮันเตอร์',
    descriptionTh: 'ตรวจสอบการทุจริตสัมปทานเกตและระงับข้อพิพาทระหว่างกิลด์ตามอำนาจกฎหมาย',
    worldScope: 'hunter',
    familyId: 'HUNTER_GUILD_ADMINISTRATION',
    minAgeMonths: 288,
    baseSalary: 610,
    switchCost: 600,
    entryRoutes: ['LEGAL_APPOINTMENT', 'PROFESSIONAL_EXAMINATION'],
    minInt: 52,
    minSense: 48,
    minVit: 45,
    requiresPostFirstGate: true,
    legacyCareerId: 'hunter_assoc_inspector'
  },
  {
    id: 'car2_hun_29_guild_executive_director',
    nameTh: 'ผู้บริหารกิลด์และผู้อำนวยการฝ่ายยุทธศาสตร์',
    descriptionTh: 'บริหารงบประมาณกิลด์ การประมูลสิทธิ์เกต และการพัฒนาบุคลากรภายในกิลด์',
    worldScope: 'hunter',
    familyId: 'HUNTER_GUILD_ADMINISTRATION',
    minAgeMonths: 276,
    baseSalary: 680,
    switchCost: 750,
    entryRoutes: ['ORGANIZATION_RECRUITMENT', 'WORK_EXPERIENCE', 'BUSINESS_FOUNDING'],
    minInt: 55,
    minFame: 45,
    requiresPostFirstGate: true,
    minHunterStage: 'STAGE_3_INSTITUTIONALIZATION',
    legacyCareerId: 'hunter_guild_executive'
  },
  {
    id: 'car2_hun_30_top_guild_master',
    nameTh: 'มาสเตอร์กิลด์ระดับแนวหน้า',
    descriptionTh: 'ผู้นำสูงสุดของกิลด์ฮันเตอร์ บริหารองค์กรและกำหนดทิศทางความร่วมมือระดับประเทศ',
    worldScope: 'hunter',
    familyId: 'HUNTER_GUILD_ADMINISTRATION',
    minAgeMonths: 312,
    baseSalary: 1550,
    switchCost: 2000,
    entryRoutes: ['BUSINESS_FOUNDING', 'LEGAL_APPOINTMENT', 'ORGANIZATION_RECRUITMENT'],
    minInt: 60,
    minFame: 70,
    minRank: 'A',
    requiresPostFirstGate: true,
    legacyCareerId: 'hunter_guild_master'
  },
  {
    id: 'car2_hun_31_awakening_researcher',
    nameTh: 'นักวิจัยการตื่นพลังและเวชศาสตร์อีเธอร์',
    descriptionTh: 'ศึกษาปรากฏการณ์การตื่นพลัง ผลกระทบของมานาต่อร่างกายมนุษย์ และวิธีดูแลผู้สัมผัสอีเธอร์',
    worldScope: 'hunter',
    familyId: 'HUNTER_AWAKENING_RESEARCH',
    minAgeMonths: 240,
    baseSalary: 325,
    switchCost: 280,
    entryRoutes: ['FORMAL_EDUCATION', 'PROFESSIONAL_EXAMINATION', 'ORGANIZATION_RECRUITMENT'],
    minInt: 52,
    minSense: 38,
    requiresPostFirstGate: true,
    minHunterStage: 'STAGE_3_INSTITUTIONALIZATION'
  },
  {
    id: 'car2_hun_32_hunter_trauma_physician',
    nameTh: 'แพทย์ผู้เชี่ยวชาญการรักษาผู้บาดเจ็บจากเกต (พลเรือน/ผู้ตื่นพลัง)',
    descriptionTh: 'พัฒนาวิธีรักษาบาดแผลจากพลังงานต่างมิติและฟื้นฟูสุขภาพของฮันเตอร์และประชาชน',
    worldScope: 'hunter',
    familyId: 'HUNTER_AWAKENING_RESEARCH',
    minAgeMonths: 264,
    baseSalary: 370,
    switchCost: 320,
    entryRoutes: ['FORMAL_EDUCATION', 'QUALIFICATION_RECOGNITION'],
    minInt: 54,
    requiresPostFirstGate: true
  },
  {
    id: 'car2_hun_33_modern_corporate_specialist',
    nameTh: 'พนักงานองค์กรเอกชนและวิเคราะห์ธุรกิจสมัยใหม่',
    descriptionTh: 'ดำเนินงานบริหาร วิเคราะห์ข้อมูล และดูแลบริการภาคเอกชนในสังคมสมัยใหม่',
    worldScope: 'hunter',
    familyId: 'COMMON_ADMINISTRATION',
    minAgeMonths: 216,
    baseSalary: 110,
    switchCost: 40,
    entryRoutes: ['FORMAL_EDUCATION', 'ORGANIZATION_RECRUITMENT', 'WORK_EXPERIENCE'],
    minInt: 18,
    legacyCareerId: 'hunter_civilian_worker'
  },
  {
    id: 'car2_hun_34_gate_industry_entrepreneur',
    nameTh: 'ผู้ประกอบการอุตสาหกรรม Gate และโลจิสติกส์หินเวท',
    descriptionTh: 'ก่อตั้งและบริหารธุรกิจแปรรูปวัสดุเกต ห่วงโซ่อุปทาน และบริการสนับสนุนฮันเตอร์',
    worldScope: 'hunter',
    familyId: 'HUNTER_POST_GATE_INDUSTRY',
    minAgeMonths: 252,
    baseSalary: 340,
    switchCost: 400,
    entryRoutes: ['BUSINESS_FOUNDING', 'WORK_EXPERIENCE', 'INDEPENDENT_PRACTICE'],
    minInt: 42,
    requiresPostFirstGate: true,
    minHunterStage: 'STAGE_3_INSTITUTIONALIZATION',
    legacyCareerId: 'hunter_corp_entrepreneur'
  },
  {
    id: 'car2_hun_35_public_policy_minister',
    nameTh: 'นักวิเคราะห์นโยบายและคณะกรรมการบริหารรัฐกิจ',
    descriptionTh: 'วิเคราะห์ผลกระทบทางสังคม-เศรษฐกิจและกำหนดนโยบายสาธารณะของประเทศ',
    worldScope: 'hunter',
    familyId: 'COMMON_PUBLIC_SERVICE',
    minAgeMonths: 240,
    baseSalary: 420,
    switchCost: 350,
    entryRoutes: ['FORMAL_EDUCATION', 'PROFESSIONAL_EXAMINATION', 'LEGAL_APPOINTMENT'],
    minInt: 48,
    minFame: 25,
    legacyCareerId: 'hunter_policy_analyst'
  }
];

// =========================================================================
// 3. 80 QUALIFICATION DEFINITIONS (Section 10 & Section 48)
// =========================================================================
interface QualSeed {
  id: string;
  nameTh: string;
  type: QualificationType2;
  worldScope: WorldType | 'common';
  familyId: OccupationFamilyId2;
  authorityType: QualificationDefinition2['issuingAuthorityType'];
  authorityNameTh: string;
  minAgeMonths: number;
  minInt?: number;
  minMastery?: number;
  minExpMonths?: number;
  requiresAwakened?: boolean;
  requiresPostFirstGate?: boolean;
  minRank?: RankTier;
  fee: number;
  assessmentTh: string;
  activities: string[];
}

const QUALIFICATION_SEEDS_80: QualSeed[] = [
  // COMMON QUALIFICATIONS (26)
  { id: 'qual_com_01_basic_teaching_cert', nameTh: 'ใบประกอบวิชาชีพครูพื้นฐาน', type: 'PROFESSIONAL_CERTIFICATE', worldScope: 'common', familyId: 'COMMON_EDUCATION', authorityType: 'ACADEMY', authorityNameTh: 'สภาการศึกษาและวิชาการ', minAgeMonths: 216, minInt: 30, fee: 60, assessmentTh: 'สอบภาคทฤษฎีการสอนและประเมินการสอนจริง', activities: ['teach_basic_curriculum', 'assess_student_progress'] },
  { id: 'qual_com_02_higher_academic_fellow', nameTh: 'วุฒิบัตรคณาจารย์และนักวิชาการขั้นสูง', type: 'ACADEMIC_DEGREE', worldScope: 'common', familyId: 'COMMON_EDUCATION', authorityType: 'ACADEMY', authorityNameTh: 'สถาบันอุดมศึกษากลาง', minAgeMonths: 252, minInt: 48, minMastery: 35, fee: 140, assessmentTh: 'ประเมินผลงานวิชาการและการออกแบบหลักสูตร', activities: ['design_curriculum', 'mentor_research_students'] },
  { id: 'qual_com_03_vocational_master_cert', nameTh: 'ใบรับรองครูฝึกวิชาชีพมาตรฐาน', type: 'TRADE_CERTIFICATE', worldScope: 'common', familyId: 'COMMON_EDUCATION', authorityType: 'CRAFT_GUILD', authorityNameTh: 'สมาคมพัฒนาฝีมือแรงงาน', minAgeMonths: 228, minExpMonths: 18, fee: 75, assessmentTh: 'ทดสอบทักษะปฏิบัติและการถ่ายทอดงานช่าง', activities: ['supervise_apprentices', 'certify_basic_trade'] },
  { id: 'qual_com_04_research_methodology_deg', nameTh: 'ปริญญาระเบียบวิธีวิจัยและวิเคราะห์ข้อมูล', type: 'ACADEMIC_DEGREE', worldScope: 'common', familyId: 'COMMON_RESEARCH', authorityType: 'RESEARCH_INSTITUTE', authorityNameTh: 'สภาวิจัยและวิทยาการ', minAgeMonths: 216, minInt: 40, fee: 100, assessmentTh: 'สอบปกป้องโครงร่างวิจัยและการวิเคราะห์ผล', activities: ['lead_research_project', 'publish_academic_findings'] },
  { id: 'qual_com_05_senior_research_auth', nameTh: 'สิทธิ์อนุมัติและบริหารโครงการวิจัยขั้นสูง', type: 'RESEARCH_AUTHORIZATION', worldScope: 'common', familyId: 'COMMON_RESEARCH', authorityType: 'RESEARCH_INSTITUTE', authorityNameTh: 'คณะกรรมการกำกับมาตรฐานวิจัย', minAgeMonths: 264, minInt: 55, minMastery: 45, fee: 180, assessmentTh: 'ตรวจแฟ้มผลงานวิจัยที่ผ่านการตีพิมพ์', activities: ['approve_research_grant', 'direct_institute_lab'] },
  { id: 'qual_com_06_medical_practice_license', nameTh: 'ใบอนุญาตประกอบโรคศิลปะและเวชปฏิบัติ', type: 'PROFESSIONAL_CERTIFICATE', worldScope: 'common', familyId: 'COMMON_HEALTHCARE', authorityType: 'MEDICAL_COUNCIL', authorityNameTh: 'แพทยสภาและสถานพยาบาลกลาง', minAgeMonths: 252, minInt: 50, fee: 160, assessmentTh: 'สอบวินิจฉัยโรคและหัตถการคลินิก', activities: ['diagnose_patient', 'prescribe_medical_treatment'] },
  { id: 'qual_com_07_nursing_care_cert', nameTh: 'ประกาศนียบัตรการพยาบาลและการดูแลผู้ป่วย', type: 'PROFESSIONAL_CERTIFICATE', worldScope: 'common', familyId: 'COMMON_HEALTHCARE', authorityType: 'MEDICAL_COUNCIL', authorityNameTh: 'วิทยาลัยพยาบาลและสาธารณสุข', minAgeMonths: 216, minInt: 28, fee: 70, assessmentTh: 'สอบปฏิบัติการดูแลผู้บาดเจ็บและปฐมพยาบาล', activities: ['provide_clinical_care', 'monitor_patient_recovery'] },
  { id: 'qual_com_08_pharmaceutical_license', nameTh: 'ใบรับรองการปรุงยาและควบคุมเวชภัณฑ์', type: 'PROFESSIONAL_CERTIFICATE', worldScope: 'common', familyId: 'COMMON_HEALTHCARE', authorityType: 'MEDICAL_COUNCIL', authorityNameTh: 'สำนักมาตรฐานเภสัชกรรม', minAgeMonths: 228, minInt: 42, fee: 120, assessmentTh: 'ทดสอบความแม่นยำในการสกัดและตรวจสอบตัวยา', activities: ['compound_medicine', 'audit_medical_supplies'] },
  { id: 'qual_com_09_journeyman_craft_cert', nameTh: 'ใบรับรองช่างฝีมือมาตรฐาน (Journeyman Certificate)', type: 'TRADE_CERTIFICATE', worldScope: 'common', familyId: 'COMMON_CRAFTSMANSHIP', authorityType: 'CRAFT_GUILD', authorityNameTh: 'สมาคมช่างฝีมือกลาง', minAgeMonths: 192, minMastery: 20, fee: 65, assessmentTh: 'ส่งชิ้นงานทดสอบความแม่นยำและความทนทาน', activities: ['produce_certified_goods', 'open_craft_workshop'] },
  { id: 'qual_com_10_master_artisan_accred', nameTh: 'เกียรติบัตรนายช่างเอกและผู้ประเมินคุณภาพ', type: 'ORGANIZATION_ACCREDITATION', worldScope: 'common', familyId: 'COMMON_CRAFTSMANSHIP', authorityType: 'CRAFT_GUILD', authorityNameTh: 'สภาหัตถกรรมและมาตรฐานการผลิต', minAgeMonths: 252, minMastery: 55, fee: 180, assessmentTh: 'ตรวจผลงานชิ้นเอกและพิมพ์เขียวต้นฉบับ', activities: ['certify_product_standard', 'register_master_blueprint'] },
  { id: 'qual_com_11_commercial_trade_license', nameTh: 'ทะเบียนพาณิชย์และใบอนุญาตประกอบการค้า', type: 'ORGANIZATION_ACCREDITATION', worldScope: 'common', familyId: 'COMMON_COMMERCE', authorityType: 'CHAMBER_OF_COMMERCE', authorityNameTh: 'หอการค้าและสำนักทะเบียนธุรกิจ', minAgeMonths: 192, minInt: 22, fee: 80, assessmentTh: 'ตรวจสอบแผนธุรกิจและเงินทุนหมุนเวียน', activities: ['operate_commercial_enterprise', 'sign_trade_contracts'] },
  { id: 'qual_com_12_enterprise_governance_cert', nameTh: 'วุฒิบัตรการบริหารกิจการและการลงทุน', type: 'LEADERSHIP_QUALIFICATION', worldScope: 'common', familyId: 'COMMON_COMMERCE', authorityType: 'CHAMBER_OF_COMMERCE', authorityNameTh: 'สมาพันธ์ผู้ประกอบการและหอการค้า', minAgeMonths: 240, minInt: 40, minExpMonths: 24, fee: 160, assessmentTh: 'ประเมินผลประกอบการและธรรมาภิบาลธุรกิจ', activities: ['expand_multi_branch_business', 'issue_supply_contracts'] },
  { id: 'qual_com_13_agricultural_standard_cert', nameTh: 'ใบรับรองมาตรฐานผลผลิตและการจัดการฟาร์ม', type: 'TRADE_CERTIFICATE', worldScope: 'common', familyId: 'COMMON_AGRICULTURE', authorityType: 'CHAMBER_OF_COMMERCE', authorityNameTh: 'สำนักส่งเสริมเกษตรกรรม', minAgeMonths: 192, fee: 45, assessmentTh: 'ตรวจคุณภาพผลผลิตและแผนการเพาะปลูก', activities: ['supply_regional_granary', 'develop_crop_varieties'] },
  { id: 'qual_com_14_agronomy_research_cert', nameTh: 'วุฒิบัตรนักวิชาการเกษตรและปรับปรุงพันธุ์', type: 'ACADEMIC_DEGREE', worldScope: 'common', familyId: 'COMMON_AGRICULTURE', authorityType: 'RESEARCH_INSTITUTE', authorityNameTh: 'สถาบันวิจัยเกษตรและทรัพยากร', minAgeMonths: 228, minInt: 35, fee: 95, assessmentTh: 'สอบวิเคราะห์ดินและพันธุ์พืชเศรษฐกิจ', activities: ['lead_agricultural_project'] },
  { id: 'qual_com_15_civil_engineering_license', nameTh: 'ใบอนุญาตวิศวกรออกแบบและควบคุมโครงสร้าง', type: 'PROFESSIONAL_CERTIFICATE', worldScope: 'common', familyId: 'COMMON_ENGINEERING', authorityType: 'GOVERNMENT', authorityNameTh: 'สภาวิศวกรรมและโยธาธิการ', minAgeMonths: 240, minInt: 44, fee: 150, assessmentTh: 'สอบคำนวณโครงสร้างและมาตรฐานความปลอดภัย', activities: ['approve_engineering_blueprint', 'supervise_infrastructure_build'] },
  { id: 'qual_com_16_industrial_systems_cert', nameTh: 'ใบรับรองการออกแบบผลิตภัณฑ์และระบบการผลิต', type: 'SKILL_EXAMINATION', worldScope: 'common', familyId: 'COMMON_ENGINEERING', authorityType: 'CRAFT_GUILD', authorityNameTh: 'สถาบันออกแบบและมาตรฐานอุตสาหกรรม', minAgeMonths: 216, minInt: 35, fee: 110, assessmentTh: 'ประเมินต้นแบบผลิตภัณฑ์และประสิทธิภาพการผลิต', activities: ['build_engineering_prototype'] },
  { id: 'qual_com_17_chartered_accountant_cert', nameTh: 'ใบอนุญาตผู้สอบบัญชีและบริหารงบประมาณ', type: 'PROFESSIONAL_CERTIFICATE', worldScope: 'common', familyId: 'COMMON_ADMINISTRATION', authorityType: 'CHAMBER_OF_COMMERCE', authorityNameTh: 'สภาวิชาชีพบัญชีและการคลัง', minAgeMonths: 216, minInt: 38, fee: 115, assessmentTh: 'สอบตรวจสอบงบการเงินและกฎหมายภาษี', activities: ['audit_organization_ledger', 'manage_treasury_budget'] },
  { id: 'qual_com_18_executive_leadership_qual', nameTh: 'คุณวุฒิผู้บริหารองค์กรและกำกับนโยบาย', type: 'LEADERSHIP_QUALIFICATION', worldScope: 'common', familyId: 'COMMON_ADMINISTRATION', authorityType: 'CHAMBER_OF_COMMERCE', authorityNameTh: 'สถาบันพัฒนาผู้นำองค์กร', minAgeMonths: 264, minInt: 46, minExpMonths: 24, fee: 190, assessmentTh: 'ประเมินผลงานบริหารโครงการและการจัดการบุคลากร', activities: ['exercise_hiring_authority', 'allocate_department_budget'] },
  { id: 'qual_com_19_cultural_fellowship_accred', nameTh: 'เกียรติบัตรศิลปินและนักสร้างสรรค์แห่งสมาคม', type: 'ORGANIZATION_ACCREDITATION', worldScope: 'common', familyId: 'COMMON_ARTS_AND_CULTURE', authorityType: 'ACADEMY', authorityNameTh: 'สภาศิลปะและวรรณกรรม', minAgeMonths: 192, fee: 60, assessmentTh: 'คัดเลือกจากแฟ้มผลงานศิลปะหรือสิ่งพิมพ์', activities: ['exhibit_in_grand_hall', 'publish_certified_treatise'] },
  { id: 'qual_com_20_civil_service_exam_pass', nameTh: 'คุณวุฒิสอบผ่านข้าราชการพลเรือนสามัญ', type: 'SKILL_EXAMINATION', worldScope: 'common', familyId: 'COMMON_PUBLIC_SERVICE', authorityType: 'GOVERNMENT', authorityNameTh: 'คณะกรรมการข้าราชการพลเรือน', minAgeMonths: 216, minInt: 30, fee: 55, assessmentTh: 'สอบความรู้กฎหมายปกครองและงานบริการสาธารณะ', activities: ['administer_local_services', 'propose_community_project'] },
  { id: 'qual_com_21_bar_legal_license', nameTh: 'ใบอนุญาตว่าความและที่ปรึกษากฎหมาย', type: 'PROFESSIONAL_CERTIFICATE', worldScope: 'common', familyId: 'COMMON_PUBLIC_SERVICE', authorityType: 'GOVERNMENT', authorityNameTh: 'สภานิติศาสตร์และยุติธรรม', minAgeMonths: 252, minInt: 48, fee: 170, assessmentTh: 'สอบประมวลกฎหมายและวิธีพิจารณาความ', activities: ['draft_binding_contracts', 'represent_legal_disputes'] },
  { id: 'qual_com_22_public_appointment_commission', nameTh: 'ตราตั้งผู้บริหารงานสาธารณะและนโยบาย', type: 'LEGAL_APPOINTMENT', worldScope: 'common', familyId: 'COMMON_PUBLIC_SERVICE', authorityType: 'GOVERNMENT', authorityNameTh: 'สภาบริหารส่วนภูมิภาค', minAgeMonths: 288, minInt: 52, minExpMonths: 36, fee: 220, assessmentTh: 'พิจารณาจากประวัติผลงานสาธารณะและความไว้วางใจ', activities: ['authorize_public_budget', 'enact_regional_measure'] },
  { id: 'qual_com_23_logistics_carrier_license', nameTh: 'ใบอนุญาตผู้ประกอบการขนส่งและโลจิสติกส์', type: 'TRADE_CERTIFICATE', worldScope: 'common', familyId: 'COMMON_TRANSPORTATION', authorityType: 'CHAMBER_OF_COMMERCE', authorityNameTh: 'กรมการขนส่งและพาณิชย์', minAgeMonths: 192, fee: 70, assessmentTh: 'ตรวจมาตรฐานความปลอดภัยและความจุขบวนขนส่ง', activities: ['operate_interregional_freight'] },
  { id: 'qual_com_24_hospitality_hygiene_cert', nameTh: 'ใบรับรองมาตรฐานบริการและโภชนาการ', type: 'TRADE_CERTIFICATE', worldScope: 'common', familyId: 'COMMON_HOSPITALITY', authorityType: 'CHAMBER_OF_COMMERCE', authorityNameTh: 'สำนักมาตรฐานบริการและอาหาร', minAgeMonths: 192, fee: 55, assessmentTh: 'ตรวจคุณภาพอาหารและสุขอนามัยสถานที่', activities: ['operate_hospitality_venue'] },
  { id: 'qual_com_25_athletic_coaching_cert', nameTh: 'ใบรับรองผู้ฝึกสอนสมรรถภาพและกีฬา', type: 'SKILL_EXAMINATION', worldScope: 'common', familyId: 'COMMON_INDEPENDENT', authorityType: 'ACADEMY', authorityNameTh: 'สมาคมกีฬาและสมรรถภาพกาย', minAgeMonths: 204, fee: 65, assessmentTh: 'ทดสอบสมรรถภาพกายและวิทยาศาสตร์การฝึกซ้อม', activities: ['coach_physical_training'] },
  { id: 'qual_com_26_independent_advisor_accred', nameTh: 'ใบรับรองที่ปรึกษาวิชาชีพอิสระ', type: 'ORGANIZATION_ACCREDITATION', worldScope: 'common', familyId: 'COMMON_INDEPENDENT', authorityType: 'CHAMBER_OF_COMMERCE', authorityNameTh: 'สมาคมที่ปรึกษาวิชาชีพ', minAgeMonths: 252, minInt: 44, minExpMonths: 24, fee: 140, assessmentTh: 'ตรวจแฟ้มผลงานการให้คำปรึกษา', activities: ['accept_enterprise_advisory'] },

  // ISEKAI QUALIFICATIONS (27)
  { id: 'qual_isk_01_stone_tower_acolyte_sigil', nameTh: 'ตราวิทยฐานะนักเวทหอคอยศิลาชั้นต้น', type: 'ACADEMIC_DEGREE', worldScope: 'isekai', familyId: 'ISEKAI_MAGIC', authorityType: 'ACADEMY', authorityNameTh: 'หอคอยเวทมนตร์ศิลาดารา', minAgeMonths: 180, minInt: 24, fee: 75, assessmentTh: 'สอบควบคุมการไหลเวียนมานาและการร่ายเวทพื้นฐาน', activities: ['cast_certified_spells', 'access_tower_library'] },
  { id: 'qual_isk_02_elemental_magic_cert', nameTh: 'ใบรับรองความเชี่ยวชาญเวทธาตุขั้นสูง', type: 'SKILL_EXAMINATION', worldScope: 'isekai', familyId: 'ISEKAI_MAGIC', authorityType: 'ACADEMY', authorityNameTh: 'สภาเวทมนตร์แห่งเอลโดรา', minAgeMonths: 216, minInt: 40, minMastery: 30, fee: 150, assessmentTh: 'ทดสอบการควบคุมเวทธาตุและเสถียรภาพวงจรเวท', activities: ['conduct_elemental_research', 'deploy_field_magic'] },
  { id: 'qual_isk_03_court_mage_commission', nameTh: 'ตราตั้งนักเวทประจำราชสำนัก', type: 'LEGAL_APPOINTMENT', worldScope: 'isekai', familyId: 'ISEKAI_MAGIC', authorityType: 'GOVERNMENT', authorityNameTh: 'กรมเวทมนตร์หลวงแห่งราชสำนัก', minAgeMonths: 228, minInt: 45, minRank: 'D', fee: 220, assessmentTh: 'ประเมินความสามารถในการรักษาม่านพลังเมืองหลวง', activities: ['maintain_capital_barrier', 'advise_royal_council'] },
  { id: 'qual_isk_04_summoning_pact_license', nameTh: 'ใบอนุญาตพันธสัญญาอัญเชิญภูตและอสูร', type: 'RESEARCH_AUTHORIZATION', worldScope: 'isekai', familyId: 'ISEKAI_MAGIC', authorityType: 'ACADEMY', authorityNameTh: 'ภาคีผู้พิทักษ์พันธสัญญา', minAgeMonths: 228, minInt: 46, fee: 180, assessmentTh: 'ตรวจสอบความปลอดภัยของวงจรพันธสัญญาอัญเชิญ', activities: ['perform_summoning_ritual'] },
  { id: 'qual_isk_05_archmage_star_seal', nameTh: 'ลัญจกรเจ็ดดาราแห่งมหาปราชญ์เวท', type: 'LEADERSHIP_QUALIFICATION', worldScope: 'isekai', familyId: 'ISEKAI_MAGIC', authorityType: 'ACADEMY', authorityNameTh: 'สภาเจ็ดดาราสูงสุด', minAgeMonths: 336, minInt: 75, minMastery: 75, minRank: 'S', fee: 500, assessmentTh: 'ตรวจผลงานการค้นพบทฤษฎีเวทบทใหม่ระดับทวีป', activities: ['govern_magic_tower', 'authorize_forbidden_archive'] },
  { id: 'qual_isk_06_alchemy_guild_license', nameTh: 'ใบรับรองนักเล่นแร่แปรธาตุสามัญ', type: 'TRADE_CERTIFICATE', worldScope: 'isekai', familyId: 'ISEKAI_ALCHEMY', authorityType: 'CRAFT_GUILD', authorityNameTh: 'สมาคมนักเล่นแร่แปรธาตุหลวง', minAgeMonths: 192, minInt: 32, fee: 95, assessmentTh: 'สอบสกัดแร่มานาและการป้องกันปฏิกิริยาย้อนกลับ', activities: ['transmute_mana_materials', 'sell_alchemical_reagents'] },
  { id: 'qual_isk_07_royal_apothecary_seal', nameTh: 'ตรารับรองนักปรุงโอสถวิหารและราชสำนัก', type: 'PROFESSIONAL_CERTIFICATE', worldScope: 'isekai', familyId: 'ISEKAI_ALCHEMY', authorityType: 'MEDICAL_COUNCIL', authorityNameTh: 'สภาโอสถและวิหารแห่งแสง', minAgeMonths: 216, minInt: 38, minMastery: 30, fee: 145, assessmentTh: 'ทดสอบความบริสุทธิ์ของโพชั่นฟื้นฟูระดับสูง', activities: ['brew_high_grade_potions', 'supply_royal_infirmary'] },
  { id: 'qual_isk_08_rune_inscription_cert', nameTh: 'ประกาศนียบัตรนักจารึกอักขระรูน', type: 'SKILL_EXAMINATION', worldScope: 'isekai', familyId: 'ISEKAI_ENCHANTMENT', authorityType: 'CRAFT_GUILD', authorityNameTh: 'หอจารึกอาคมโบราณ', minAgeMonths: 204, minInt: 36, fee: 130, assessmentTh: 'สอบแกะสลักวงจรอาคมลงบนศิลาเวทโดยไม่แตกร้าว', activities: ['inscribe_rune_circuits', 'enchant_equipment'] },
  { id: 'qual_isk_09_grand_formation_auth', nameTh: 'สิทธิ์ออกแบบค่ายกลป้องกันระดับป้อมปราการ', type: 'RESEARCH_AUTHORIZATION', worldScope: 'isekai', familyId: 'ISEKAI_ENCHANTMENT', authorityType: 'GOVERNMENT', authorityNameTh: 'เสนาธิการป้องกันอาณาจักร', minAgeMonths: 240, minInt: 50, minMastery: 45, fee: 240, assessmentTh: 'ทดสอบเสถียรภาพค่ายกลป้องกันภายใต้แรงปะทะจริง', activities: ['construct_fortress_array'] },
  { id: 'qual_isk_10_blacksmith_guild_mark', nameTh: 'ตราช่างตีเหล็กและหลอมโลหะแห่งสมาคม', type: 'TRADE_CERTIFICATE', worldScope: 'isekai', familyId: 'ISEKAI_MAGICAL_CRAFTSMANSHIP', authorityType: 'CRAFT_GUILD', authorityNameTh: 'สมาคมช่างหลอมเอลโดรา', minAgeMonths: 180, fee: 70, assessmentTh: 'ตีขึ้นรูปใบดาบและชุดเกราะผ่านเกณฑ์ความแข็งแกร่ง', activities: ['forge_standard_weapons', 'operate_smithy'] },
  { id: 'qual_isk_11_mythril_weaponsmith_cert', nameTh: 'ใบรับรองช่างสร้างศาสตราเวทแร่มิธริล', type: 'PROFESSIONAL_CERTIFICATE', worldScope: 'isekai', familyId: 'ISEKAI_MAGICAL_CRAFTSMANSHIP', authorityType: 'CRAFT_GUILD', authorityNameTh: 'โรงหลอมศาสตราเวทหลวง', minAgeMonths: 228, minInt: 40, minMastery: 38, fee: 200, assessmentTh: 'หลอมรวมแร่เวทมนตร์เข้ากับแก่นอสูรสำเร็จ', activities: ['craft_magical_arms', 'register_relic_blueprint'] },
  { id: 'qual_isk_12_royal_artificer_charter', nameTh: 'ตราตั้งปรมาจารย์ศาสตราเวทแห่งแผ่นดิน', type: 'LEADERSHIP_QUALIFICATION', worldScope: 'isekai', familyId: 'ISEKAI_MAGICAL_CRAFTSMANSHIP', authorityType: 'GOVERNMENT', authorityNameTh: 'ราชสำนักเอลโดรา', minAgeMonths: 276, minInt: 52, minMastery: 65, fee: 380, assessmentTh: 'สร้างศาสตราเวทระดับเอกอุที่ได้รับการยอมรับทั่วทวีป', activities: ['direct_royal_foundry', 'set_kingdom_craft_standard'] },
  { id: 'qual_isk_13_adventurer_bronze_plate', nameTh: 'ป้ายทะเบียนนักผจญภัยสมาคม (Bronze/Silver Plate)', type: 'ORGANIZATION_ACCREDITATION', worldScope: 'isekai', familyId: 'ISEKAI_ADVENTURING', authorityType: 'HUNTER_ASSOCIATION', authorityNameTh: 'สมาคมนักผจญภัยเสรี', minAgeMonths: 180, fee: 40, assessmentTh: 'ทดสอบพื้นฐานการเอาตัวรอดและกฎระเบียบสมาคม', activities: ['accept_guild_quests', 'enter_outer_labyrinths'] },
  { id: 'qual_isk_14_labyrinth_expedition_clearance', nameTh: 'ใบอนุมัตินำขบวนสำรวจเขาวงกตระดับลึก', type: 'SPECIALIZED_MISSION_CLEARANCE', worldScope: 'isekai', familyId: 'ISEKAI_ADVENTURING', authorityType: 'HUNTER_ASSOCIATION', authorityNameTh: 'สภาสมาคมนักผจญภัยสาขาใหญ่', minAgeMonths: 228, minRank: 'C', fee: 160, assessmentTh: 'ประเมินประวัติภารกิจและทักษะการนำปาร์ตี้', activities: ['command_labyrinth_party', 'claim_ancient_ruin_rights'] },
  { id: 'qual_isk_15_cartography_explorer_cert', nameTh: 'ใบรับรองนักสำรวจและจัดทำแผนที่ทวีป', type: 'SKILL_EXAMINATION', worldScope: 'isekai', familyId: 'ISEKAI_ADVENTURING', authorityType: 'ACADEMY', authorityNameTh: 'หอแผนที่และสำรวจหลวง', minAgeMonths: 204, fee: 90, assessmentTh: 'ตรวจสอบความแม่นยำของแผนที่เส้นทางสำรวจใหม่', activities: ['chart_unexplored_regions'] },
  { id: 'qual_isk_16_guild_master_mandate', nameTh: 'อาณัติประมุขสมาคมนักผจญภัย', type: 'LEADERSHIP_QUALIFICATION', worldScope: 'isekai', familyId: 'ISEKAI_ADVENTURING', authorityType: 'HUNTER_ASSOCIATION', authorityNameTh: 'สหพันธ์สมาคมนักผจญภัยแห่งทวีป', minAgeMonths: 312, minRank: 'A', minMastery: 60, fee: 400, assessmentTh: 'พิจารณาผลงานระดับทวีปและความเชื่อมั่นของสมาชิกสมาคม', activities: ['govern_adventurer_branch', 'authorize_continent_mission'] },
  { id: 'qual_isk_17_garrison_military_oath', nameTh: 'ใบรับรองการฝึกทหารกองรักษาการณ์', type: 'SKILL_EXAMINATION', worldScope: 'isekai', familyId: 'ISEKAI_KNIGHT_DEFENSE', authorityType: 'GOVERNMENT', authorityNameTh: 'กองบัญชาการรักษาการณ์เมือง', minAgeMonths: 180, fee: 35, assessmentTh: 'ทดสอบระเบียบวินัยและการใช้อาวุธประจำกาย', activities: ['patrol_city_walls', 'guard_border_posts'] },
  { id: 'qual_isk_18_golden_tiger_knighthood', nameTh: 'ตราตั้งอัศวินตราพยัคฆ์ทองคำ', type: 'LEGAL_APPOINTMENT', worldScope: 'isekai', familyId: 'ISEKAI_KNIGHT_DEFENSE', authorityType: 'GOVERNMENT', authorityNameTh: 'ภาคีอัศวินหลวงเอลโดรา', minAgeMonths: 228, minMastery: 35, fee: 220, assessmentTh: 'ผ่านการประลองยุทธ์และพิธีถวายสัตย์ต่อหน้าพระพักตร์', activities: ['command_knight_squadron', 'enforce_royal_decree'] },
  { id: 'qual_isk_19_royal_sword_instructor_license', nameTh: 'ใบรับรองครูฝึกยุทธวิธีและวิชาดาบหลวง', type: 'PROFESSIONAL_CERTIFICATE', worldScope: 'isekai', familyId: 'ISEKAI_KNIGHT_DEFENSE', authorityType: 'ACADEMY', authorityNameTh: 'วิทยาลัยการทหารและอัศวิน', minAgeMonths: 252, minMastery: 45, fee: 170, assessmentTh: 'ประเมินทักษะการสอนเชิงยุทธ์และการจัดขบวนรบ', activities: ['train_royal_cadets'] },
  { id: 'qual_isk_20_temple_healing_blessing_cert', nameTh: 'ใบรับรองนักบวชเวทเยียวยาแห่งวิหารแสง', type: 'PROFESSIONAL_CERTIFICATE', worldScope: 'isekai', familyId: 'ISEKAI_HEALING_ARTS', authorityType: 'MEDICAL_COUNCIL', authorityNameTh: 'มหาวิหารแห่งแสงศักดิ์สิทธิ์', minAgeMonths: 204, minInt: 30, fee: 95, assessmentTh: 'ทดสอบการร่ายเวทฟื้นฟูบาดแผลและการดูแลผู้ป่วย', activities: ['cast_sanctuary_healing', 'treat_adventurer_wounds'] },
  { id: 'qual_isk_21_curse_purification_auth', nameTh: 'สิทธิ์การชำระล้างคำสาปและรักษาบาดแผลมานา', type: 'RESEARCH_AUTHORIZATION', worldScope: 'isekai', familyId: 'ISEKAI_HEALING_ARTS', authorityType: 'MEDICAL_COUNCIL', authorityNameTh: 'สภาเวชศาสตร์วิหารหลวง', minAgeMonths: 240, minInt: 48, minMastery: 42, fee: 190, assessmentTh: 'สอบสลายคำสาปและฟื้นฟูเส้นชีพจรมานา', activities: ['purify_curses', 'direct_sanctuary_hospital'] },
  { id: 'qual_isk_22_royal_archivist_degree', nameTh: 'ปริญญาบัณฑิตหอจดหมายเหตุและอักษรโบราณ', type: 'ACADEMIC_DEGREE', worldScope: 'isekai', familyId: 'ISEKAI_ANCIENT_KNOWLEDGE', authorityType: 'ACADEMY', authorityNameTh: 'หอจดหมายเหตุและราชบัณฑิตยสถาน', minAgeMonths: 216, minInt: 38, fee: 120, assessmentTh: 'สอบแปลศิลาจารึกยุคบรรพกาลและประวัติศาสตร์ราชวงศ์', activities: ['decipher_ancient_texts', 'curate_royal_archives'] },
  { id: 'qual_isk_23_magic_professor_tenure', nameTh: 'ตำแหน่งศาสตราจารย์ประจำสถาบันมนตราหลวง', type: 'LEADERSHIP_QUALIFICATION', worldScope: 'isekai', familyId: 'ISEKAI_ANCIENT_KNOWLEDGE', authorityType: 'ACADEMY', authorityNameTh: 'สถาบันมนตราหลวงเอลโดรา', minAgeMonths: 276, minInt: 62, minMastery: 55, fee: 320, assessmentTh: 'ประเมินตำราเวทที่เรียบเรียงและผลสัมฤทธิ์ของลูกศิษย์', activities: ['chair_magic_faculty', 'confer_magic_degrees'] },
  { id: 'qual_isk_24_cross_border_caravan_charter', nameTh: 'ตราสัมปทานเดินคาราวานข้ามอาณาจักร', type: 'ORGANIZATION_ACCREDITATION', worldScope: 'isekai', familyId: 'ISEKAI_MERCHANT_NETWORKS', authorityType: 'CHAMBER_OF_COMMERCE', authorityNameTh: 'หอการค้าหลวงแห่งเอลโดรา', minAgeMonths: 192, fee: 110, assessmentTh: 'ตรวจสอบหลักทรัพย์ค้ำประกันและเส้นทางการค้า', activities: ['operate_interkingdom_caravan', 'trade_mana_ores'] },
  { id: 'qual_isk_25_royal_chamber_presidency', nameTh: 'ตราตั้งกรรมการบริหารหอการค้าหลวง', type: 'LEADERSHIP_QUALIFICATION', worldScope: 'isekai', familyId: 'ISEKAI_MERCHANT_NETWORKS', authorityType: 'CHAMBER_OF_COMMERCE', authorityNameTh: 'สภาพาณิชย์สามอาณาจักร', minAgeMonths: 276, minInt: 55, minExpMonths: 36, fee: 350, assessmentTh: 'ประเมินเครือข่ายการค้าและปริมาณทุนสำรอง', activities: ['regulate_royal_commerce', 'negotiate_trade_treaties'] },
  { id: 'qual_isk_26_magistrate_seal', nameTh: 'ตราตั้งข้าราชการปกครองและผู้แทนการทูต', type: 'LEGAL_APPOINTMENT', worldScope: 'isekai', familyId: 'ISEKAI_KINGDOM_ADMINISTRATION', authorityType: 'GOVERNMENT', authorityNameTh: 'กรมมหาดไทยและสภาขุนนาง', minAgeMonths: 216, minInt: 32, fee: 130, assessmentTh: 'สอบกฎหมายศักดินาและการบริหารคลังเสบียงเมือง', activities: ['govern_municipality', 'negotiate_diplomatic_accords'] },
  { id: 'qual_isk_27_chancellor_grand_seal', nameTh: 'มหาลัญจกรผู้สำเร็จราชการและเสนาบดี', type: 'LEGAL_APPOINTMENT', worldScope: 'isekai', familyId: 'ISEKAI_KINGDOM_ADMINISTRATION', authorityType: 'GOVERNMENT', authorityNameTh: 'ราชบัลลังก์เอลโดรา', minAgeMonths: 348, minInt: 74, minMastery: 70, fee: 600, assessmentTh: 'แต่งตั้งโดยพระราชโองการจากผลงานบริหารแผ่นดิน', activities: ['enact_kingdom_policy', 'allocate_royal_treasury'] },

  // HUNTER QUALIFICATIONS (27) — Strict Post-First Gate & Awakening Rules
  { id: 'qual_hun_01_hunter_license_e', nameTh: 'ใบอนุญาตฮันเตอร์มาตรฐาน (Hunter License Rank E-D)', type: 'HUNTER_LICENSE', worldScope: 'hunter', familyId: 'HUNTER_OPERATIONS', authorityType: 'HUNTER_ASSOCIATION', authorityNameTh: 'สมาคมฮันเตอร์กลาง', minAgeMonths: 180, requiresAwakened: true, requiresPostFirstGate: true, minRank: 'E', fee: 80, assessmentTh: 'วัดระดับคลื่นมานาหลังตื่นพลังและสอบภาคปฏิบัติความปลอดภัยในเกต', activities: ['enter_low_rank_gates', 'claim_mana_crystal_bounties'] },
  { id: 'qual_hun_02_hunter_license_mid', nameTh: 'ใบอนุญาตฮันเตอร์แนวหน้า (Hunter License Rank C-B)', type: 'HUNTER_LICENSE', worldScope: 'hunter', familyId: 'HUNTER_OPERATIONS', authorityType: 'HUNTER_ASSOCIATION', authorityNameTh: 'สมาคมฮันเตอร์กลาง', minAgeMonths: 204, requiresAwakened: true, requiresPostFirstGate: true, minRank: 'C', minMastery: 35, fee: 240, assessmentTh: 'ประเมินสถิติการเคลียร์เกตและทดสอบสมรรถนะการรบจริง', activities: ['enter_mid_rank_gates', 'lead_strike_squad'] },
  { id: 'qual_hun_03_hunter_license_high', nameTh: 'ใบอนุญาตฮันเตอร์ระดับสูง (Hunter License Rank A-S)', type: 'HUNTER_LICENSE', worldScope: 'hunter', familyId: 'HUNTER_OPERATIONS', authorityType: 'HUNTER_ASSOCIATION', authorityNameTh: 'คณะกรรมการความมั่นคงสมาคมฮันเตอร์', minAgeMonths: 240, requiresAwakened: true, requiresPostFirstGate: true, minRank: 'A', minMastery: 65, fee: 600, assessmentTh: 'รับรองจากผลงานการพิชิตเกตระดับสูงและการประเมินระดับชาติ', activities: ['enter_high_rank_gates', 'command_national_raid'] },
  { id: 'qual_hun_04_red_gate_command_clearance', nameTh: 'ใบอนุมัติผู้บัญชาการทีมเรดและปฏิบัติการ Red Gate', type: 'SPECIALIZED_MISSION_CLEARANCE', worldScope: 'hunter', familyId: 'HUNTER_OPERATIONS', authorityType: 'HUNTER_ASSOCIATION', authorityNameTh: 'สำนักยุทธการสมาคมฮันเตอร์', minAgeMonths: 240, requiresAwakened: true, requiresPostFirstGate: true, minRank: 'B', minExpMonths: 24, fee: 320, assessmentTh: 'สอบการบริหารความเสี่ยงของทีมเรดและการตัดสินใจในภาวะวิกฤต', activities: ['command_red_gate_raid', 'authorize_emergency_withdrawal'] },
  { id: 'qual_hun_05_field_medic_hunter_cert', nameTh: 'ใบรับรองฮันเตอร์สายแพทย์และฟื้นฟูภาคสนาม', type: 'PROFESSIONAL_CERTIFICATE', worldScope: 'hunter', familyId: 'HUNTER_OPERATIONS', authorityType: 'MEDICAL_COUNCIL', authorityNameTh: 'ศูนย์การแพทย์ฉุกเฉินสมาคมฮันเตอร์', minAgeMonths: 204, minInt: 38, requiresAwakened: true, requiresPostFirstGate: true, fee: 160, assessmentTh: 'ทดสอบการใช้ทักษะฟื้นฟูร่วมกับหัตถการแพทย์สนาม', activities: ['perform_in_gate_triage'] },
  { id: 'qual_hun_06_gate_spectrum_analyst_cert', nameTh: 'ใบรับรองนักวิเคราะห์คลื่นความถี่และระดับเกต', type: 'PROFESSIONAL_CERTIFICATE', worldScope: 'hunter', familyId: 'HUNTER_GATE_RESEARCH', authorityType: 'RESEARCH_INSTITUTE', authorityNameTh: 'สถาบันวิจัยอนุภาคเกตแห่งชาติ', minAgeMonths: 216, minInt: 38, requiresPostFirstGate: true, fee: 130, assessmentTh: 'สอบอ่านค่าสเปกตรัมอีเธอร์และคำนวณเวลาดันเจี้ยนเบรก', activities: ['classify_gate_rank', 'issue_break_warning'] },
  { id: 'qual_hun_07_aether_physics_degree', nameTh: 'ปริญญาวิทยาศาสตรบัณฑิตสาขาฟิสิกส์ต่างมิติ', type: 'ACADEMIC_DEGREE', worldScope: 'hunter', familyId: 'HUNTER_GATE_RESEARCH', authorityType: 'ACADEMY', authorityNameTh: 'มหาวิทยาลัยและสถาบันวิจัยอีเธอร์', minAgeMonths: 228, minInt: 46, requiresPostFirstGate: true, fee: 180, assessmentTh: 'วิทยานิพนธ์การแปลงพลังงานหินเวทและโครงสร้างรอยแยก', activities: ['conduct_aether_experiments', 'publish_gate_science'] },
  { id: 'qual_hun_08_dimensional_lab_clearance', nameTh: 'สิทธิ์เข้าถึงห้องปฏิบัติการตัวอย่างต่างมิติระดับสูง', type: 'RESEARCH_AUTHORIZATION', worldScope: 'hunter', familyId: 'HUNTER_GATE_RESEARCH', authorityType: 'RESEARCH_INSTITUTE', authorityNameTh: 'สภาวิทยาศาสตร์ความมั่นคงมิติ', minAgeMonths: 264, minInt: 58, minMastery: 50, requiresPostFirstGate: true, fee: 300, assessmentTh: 'ตรวจสอบผลงานวิจัยและมาตรการควบคุมความปลอดภัยชีวภาพ', activities: ['direct_national_aether_lab', 'research_high_rank_cores'] },
  { id: 'qual_hun_09_porter_field_clearance', nameTh: 'ใบอนุญาตปฏิบัติงานสนับสนุนและเก็บกู้ในเกตปลอดภัย', type: 'SPECIALIZED_MISSION_CLEARANCE', worldScope: 'hunter', familyId: 'HUNTER_SUPPORT', authorityType: 'HUNTER_ASSOCIATION', authorityNameTh: 'ฝ่ายสนับสนุนปฏิบัติการสมาคมฮันเตอร์', minAgeMonths: 180, requiresPostFirstGate: true, fee: 50, assessmentTh: 'อบรมขั้นตอนความปลอดภัยและการคัดแยกแกนเวทภาคสนาม', activities: ['enter_cleared_gate_zone', 'harvest_mana_crystals'] },
  { id: 'qual_hun_10_tactical_planner_cert', nameTh: 'วุฒิบัตรนักวางแผนยุทธวิธีและประสานงานเรด', type: 'PROFESSIONAL_CERTIFICATE', worldScope: 'hunter', familyId: 'HUNTER_SUPPORT', authorityType: 'HUNTER_ASSOCIATION', authorityNameTh: 'วิทยาลัยยุทธวิธีฮันเตอร์', minAgeMonths: 228, minInt: 44, requiresPostFirstGate: true, fee: 150, assessmentTh: 'สอบจำลองแผนการรบและการจัดสมดุลบทบาทปาร์ตี้', activities: ['draft_raid_operation_plan', 'coordinate_multi_squad_support'] },
  { id: 'qual_hun_11_aether_sensor_engineer_lic', nameTh: 'ใบอนุญาตวิศวกรเครื่องมือวัดคลื่นมิติและเซนเซอร์เกต', type: 'PROFESSIONAL_CERTIFICATE', worldScope: 'hunter', familyId: 'HUNTER_GATE_ENGINEERING', authorityType: 'RESEARCH_INSTITUTE', authorityNameTh: 'สภาวิศวกรรมเทคโนโลยีเกต', minAgeMonths: 228, minInt: 48, requiresPostFirstGate: true, fee: 190, assessmentTh: 'สอบออกแบบวงจรตรวจจับคลื่นอีเธอร์และการสอบเทียบเครื่องมือ', activities: ['build_gate_detectors', 'maintain_warning_network'] },
  { id: 'qual_hun_12_containment_structure_lic', nameTh: 'ใบรับรองวิศวกรโครงสร้างนิรภัยและกำแพงกั้นเกต', type: 'PROFESSIONAL_CERTIFICATE', worldScope: 'hunter', familyId: 'HUNTER_GATE_ENGINEERING', authorityType: 'GOVERNMENT', authorityNameTh: 'กรมโยธาธิการและป้องกันภัยมิติ', minAgeMonths: 252, minInt: 52, requiresPostFirstGate: true, fee: 230, assessmentTh: 'ทดสอบการคำนวณแรงปะทะจากคลื่นมิติและวัสดุดูดซับมานา', activities: ['approve_gate_shelter_design'] },
  { id: 'qual_hun_13_dimensional_metallurgy_cert', nameTh: 'ใบรับรองนักโลหะวิทยาและแปรรูปวัสดุต่างมิติ', type: 'TRADE_CERTIFICATE', worldScope: 'hunter', familyId: 'HUNTER_DIMENSIONAL_MATERIALS', authorityType: 'CRAFT_GUILD', authorityNameTh: 'สถาบันวัสดุศาสตร์หินเวท', minAgeMonths: 216, minInt: 40, requiresPostFirstGate: true, fee: 160, assessmentTh: 'ทดสอบการสกัดโลหะผสมจากกระดูกมอนสเตอร์และแร่ในเกต', activities: ['refine_dimensional_alloys', 'grade_mana_cores'] },
  { id: 'qual_hun_14_mana_core_safety_auth', nameTh: 'ใบอนุญาตจัดการและสกัดผลึกพลังงานความเข้มข้นสูง', type: 'RESEARCH_AUTHORIZATION', worldScope: 'hunter', familyId: 'HUNTER_DIMENSIONAL_MATERIALS', authorityType: 'GOVERNMENT', authorityNameTh: 'สำนักงานควบคุมพลังงานหินเวท', minAgeMonths: 240, minInt: 48, minMastery: 40, requiresPostFirstGate: true, fee: 220, assessmentTh: 'สอบมาตรการควบคุมความเสถียรของแกนเวทระดับ B ขึ้นไป', activities: ['process_high_density_cores'] },
  { id: 'qual_hun_15_hunter_armory_license', nameTh: 'ใบอนุญาตผลิตและดัดแปลงยุทธภัณฑ์ฮันเตอร์', type: 'TRADE_CERTIFICATE', worldScope: 'hunter', familyId: 'HUNTER_EQUIPMENT', authorityType: 'CRAFT_GUILD', authorityNameTh: 'สมาพันธ์ผู้ผลิตยุทธภัณฑ์ฮันเตอร์', minAgeMonths: 216, minInt: 38, requiresPostFirstGate: true, fee: 175, assessmentTh: 'ตรวจสอบการนำส่งมานาและความทนทานของอาวุธต้นแบบ', activities: ['manufacture_hunter_gear', 'open_tactical_armory'] },
  { id: 'qual_hun_16_master_gear_architect_accred', nameTh: 'เกียรติบัตรนักออกแบบยุทธภัณฑ์เฉพาะทางระดับ S', type: 'ORGANIZATION_ACCREDITATION', worldScope: 'hunter', familyId: 'HUNTER_EQUIPMENT', authorityType: 'HUNTER_ASSOCIATION', authorityNameTh: 'คณะกรรมการรับรองยุทธภัณฑ์สมาคมฮันเตอร์', minAgeMonths: 264, minInt: 55, minMastery: 60, requiresPostFirstGate: true, fee: 350, assessmentTh: 'ตรวจผลงานอาวุธสั่งทำพิเศษที่ผ่านการใช้งานจริงในเกตระดับสูง', activities: ['design_custom_s_rank_gear'] },
  { id: 'qual_hun_17_gate_risk_auditor_cert', nameTh: 'ใบรับรองผู้ประเมินความเสี่ยงและตรวจสอบความปลอดภัยเกต', type: 'PROFESSIONAL_CERTIFICATE', worldScope: 'hunter', familyId: 'HUNTER_GATE_SAFETY', authorityType: 'HUNTER_ASSOCIATION', authorityNameTh: 'สำนักมาตรฐานความปลอดภัยสมาคมฮันเตอร์', minAgeMonths: 228, minInt: 42, requiresPostFirstGate: true, fee: 150, assessmentTh: 'สอบประเมินความเสี่ยงภาคสนามและแผนอพยพฉุกเฉิน', activities: ['audit_raid_safety', 'halt_unsafe_expedition'] },
  { id: 'qual_hun_18_emergency_rescue_cert', nameTh: 'ประกาศนียบัตรผู้เชี่ยวชาญการกู้ภัยและบรรเทาภัยเกต', type: 'SKILL_EXAMINATION', worldScope: 'hunter', familyId: 'HUNTER_GATE_SAFETY', authorityType: 'GOVERNMENT', authorityNameTh: 'ศูนย์ป้องกันและบรรเทาสาธารณภัยมิติ', minAgeMonths: 204, requiresPostFirstGate: true, fee: 110, assessmentTh: 'ทดสอบปฏิบัติการกู้ภัยและปฐมพยาบาลในพื้นที่จำลองเกตปะทุ', activities: ['lead_civilian_evacuation', 'operate_rescue_equipment'] },
  { id: 'qual_hun_19_defense_command_commission', nameTh: 'ตราตั้งผู้บัญชาการกองกำลังป้องกันภัยเกต', type: 'LEGAL_APPOINTMENT', worldScope: 'hunter', familyId: 'HUNTER_GATE_SAFETY', authorityType: 'GOVERNMENT', authorityNameTh: 'กองบัญชาการความมั่นคงแห่งชาติ', minAgeMonths: 300, minInt: 50, minMastery: 55, requiresPostFirstGate: true, fee: 380, assessmentTh: 'พิจารณาจากประวัติการบัญชาการป้องกันเมืองและระงับวิกฤต', activities: ['command_city_gate_defense'] },
  { id: 'qual_hun_20_guild_management_license', nameTh: 'ใบรับรองผู้ประสานงานและบริหารสัญญากิลด์ฮันเตอร์', type: 'ORGANIZATION_ACCREDITATION', worldScope: 'hunter', familyId: 'HUNTER_GUILD_ADMINISTRATION', authorityType: 'HUNTER_ASSOCIATION', authorityNameTh: 'ฝ่ายทะเบียนกิลด์สมาคมฮันเตอร์', minAgeMonths: 216, minInt: 34, requiresPostFirstGate: true, fee: 125, assessmentTh: 'สอบกฎหมายสัญญาเรดและการจัดสรรสิทธิ์สัมปทานเกต', activities: ['manage_guild_contracts', 'bid_gate_concessions'] },
  { id: 'qual_hun_21_association_officer_comm', nameTh: 'บัตรประจำตัวเจ้าหน้าที่สมาคมฮันเตอร์สามัญ', type: 'LEGAL_APPOINTMENT', worldScope: 'hunter', familyId: 'HUNTER_GUILD_ADMINISTRATION', authorityType: 'HUNTER_ASSOCIATION', authorityNameTh: 'สมาคมฮันเตอร์กลาง', minAgeMonths: 216, minInt: 28, requiresPostFirstGate: true, fee: 90, assessmentTh: 'สอบระเบียบสมาคมฮันเตอร์และจริยธรรมการกำกับดูแล', activities: ['register_awakened_hunters', 'inspect_gate_sites'] },
  { id: 'qual_hun_22_special_inspector_warrant', nameTh: 'หมายแต่งตั้งผู้ตรวจการพิเศษสมาคมฮันเตอร์', type: 'LEGAL_APPOINTMENT', worldScope: 'hunter', familyId: 'HUNTER_GUILD_ADMINISTRATION', authorityType: 'HUNTER_ASSOCIATION', authorityNameTh: 'สำนักตรวจสอบและวินัยสมาคมฮันเตอร์', minAgeMonths: 276, minInt: 52, minMastery: 50, requiresPostFirstGate: true, fee: 290, assessmentTh: 'ประเมินประวัติความซื่อสัตย์และทักษะการสืบสวนคดีผู้ตื่นพลัง', activities: ['investigate_guild_violations', 'suspend_hunter_license'] },
  { id: 'qual_hun_23_guild_master_charter', nameTh: 'ใบอนุญาตจัดตั้งและบริหารกิลด์ฮันเตอร์ระดับประเทศ', type: 'LEADERSHIP_QUALIFICATION', worldScope: 'hunter', familyId: 'HUNTER_GUILD_ADMINISTRATION', authorityType: 'HUNTER_ASSOCIATION', authorityNameTh: 'สภาสมาคมฮันเตอร์แห่งชาติ', minAgeMonths: 288, minInt: 58, minMastery: 60, requiresPostFirstGate: true, fee: 450, assessmentTh: 'ตรวจสอบเงินกองทุนสำรองกิลด์และรายชื่อฮันเตอร์หลักในสังกัด', activities: ['found_major_hunter_guild', 'hold_national_gate_concession'] },
  { id: 'qual_hun_24_awakening_medicine_degree', nameTh: 'วุฒิบัตรเวชศาสตร์การตื่นพลังและสรีรวิทยาอีเธอร์', type: 'ACADEMIC_DEGREE', worldScope: 'hunter', familyId: 'HUNTER_AWAKENING_RESEARCH', authorityType: 'MEDICAL_COUNCIL', authorityNameTh: 'สถาบันเวชศาสตร์การตื่นพลัง', minAgeMonths: 240, minInt: 52, requiresPostFirstGate: true, fee: 210, assessmentTh: 'สอบวินิจฉัยภาวะมานาเกินและผลกระทบของการตื่นพลังต่อระบบประสาท', activities: ['treat_mana_overload', 'research_awakening_factors'] },
  { id: 'qual_hun_25_aether_clinical_auth', nameTh: 'สิทธิ์วิจัยทางคลินิกและฟื้นฟูผู้บาดเจ็บจากรอยแยก', type: 'RESEARCH_AUTHORIZATION', worldScope: 'hunter', familyId: 'HUNTER_AWAKENING_RESEARCH', authorityType: 'MEDICAL_COUNCIL', authorityNameTh: 'คณะกรรมการจริยธรรมการวิจัยทางการแพทย์ยุคเกต', minAgeMonths: 264, minInt: 56, minMastery: 45, requiresPostFirstGate: true, fee: 260, assessmentTh: 'ตรวจมาตรฐานห้องปฏิบัติการและโปรโตคอลการรักษาผู้บาดเจ็บจากเกต', activities: ['develop_aether_therapy'] },
  { id: 'qual_hun_26_gate_supply_chain_license', nameTh: 'ใบอนุญาตประกอบธุรกิจแปรรูปและค้าวัสดุจากเกต', type: 'ORGANIZATION_ACCREDITATION', worldScope: 'hunter', familyId: 'HUNTER_POST_GATE_INDUSTRY', authorityType: 'CHAMBER_OF_COMMERCE', authorityNameTh: 'สภาอุตสาหกรรมพลังงานและวัสดุเกต', minAgeMonths: 240, minInt: 40, requiresPostFirstGate: true, fee: 220, assessmentTh: 'ตรวจสอบระบบตรวจสอบย้อนกลับที่มาของหินเวทและซากมอนสเตอร์', activities: ['trade_dimensional_materials', 'operate_mana_refinery_business'] },
  { id: 'qual_hun_27_national_gate_policy_comm', nameTh: 'ตราตั้งที่ปรึกษาและกรรมการนโยบายความมั่นคงยุคเกต', type: 'LEGAL_APPOINTMENT', worldScope: 'hunter', familyId: 'COMMON_PUBLIC_SERVICE', authorityType: 'GOVERNMENT', authorityNameTh: 'สภาความมั่นคงและเศรษฐกิจแห่งชาติ', minAgeMonths: 288, minInt: 60, minMastery: 55, requiresPostFirstGate: true, fee: 380, assessmentTh: 'พิจารณาจากผลงานวิจัยหรือการบริหารนโยบายสาธารณะระดับประเทศ', activities: ['draft_national_gate_law', 'allocate_emergency_defense_fund'] }
];

export const QUALIFICATION_DEFINITIONS_80: QualificationDefinition2[] = QUALIFICATION_SEEDS_80.map((s) => ({
  definitionId: s.id,
  qualificationId: s.id,
  nameTh: s.nameTh,
  titleTh: s.nameTh,
  descriptionTh: `${s.nameTh} ออกโดย${s.authorityNameTh} (${s.assessmentTh})`,
  qualificationType: s.type,
  worldScope: s.worldScope,
  careerFamilyId: s.familyId,
  familyId: s.familyId,
  targetFamilies: [s.familyId],
  prerequisiteQualificationId:
    s.id === 'qual_isk_02_elemental_magic_cert'
      ? 'qual_isk_01_stone_tower_acolyte_sigil'
      : s.id === 'qual_hun_02_hunter_license_mid'
      ? 'qual_hun_01_hunter_license_e'
      : s.id === 'qual_hun_03_hunter_license_high'
      ? 'qual_hun_02_hunter_license_mid'
      : undefined,
  issuingAuthorityType: s.authorityType,
  issuerArchetypeId: s.authorityType,
  issuingAuthorityNameTh: s.authorityNameTh,
  minAgeMonths: s.minAgeMonths,
  requiredMastery: s.minMastery || 0,
  examFee: s.fee,
  validityMonths:
    s.type === 'HUNTER_LICENSE' ||
    s.type === 'TRADE_CERTIFICATE' ||
    s.type === 'SPECIALIZED_MISSION_CLEARANCE'
      ? 60
      : undefined,
  validityDurationMonths:
    s.type === 'HUNTER_LICENSE' ||
    s.type === 'TRADE_CERTIFICATE' ||
    s.type === 'SPECIALIZED_MISSION_CLEARANCE'
      ? 60
      : undefined,
  requiresAwakening: Boolean(s.requiresAwakened),
  requiresPostFirstGate: Boolean(s.requiresPostFirstGate),
  requirements: {
    minAgeMonths: s.minAgeMonths,
    minInt: s.minInt,
    minFamilyMastery: s.minMastery,
    minExperienceMonths: s.minExpMonths,
    requiresAwakened: s.requiresAwakened,
    requiresPostFirstGate: s.requiresPostFirstGate,
    minRank: s.minRank,
    examFeeMoney: s.fee
  },
  assessmentMethodTh: s.assessmentTh,
  relevantSkills: [s.familyId.toLowerCase()],
  authorizedActivities: s.activities
}));

// =========================================================================
// 4. 180 SPECIALIZATION NODES (Section 12 & Section 48)
// =========================================================================
const SPECIALIZATION_BRANCHES_BY_FAMILY: Record<
  OccupationFamilyId2,
  Array<{ suffix: string; nameTh: string; descTh: string; isRoot?: boolean; parentSuffix?: string }>
> = {
  COMMON_EDUCATION: [
    { suffix: 'general', nameTh: 'การสอนและศึกษาศาสตร์ทั่วไป', descTh: 'พื้นฐานการวางแผนการสอนและการดูแลผู้เรียน', isRoot: true },
    { suffix: 'curriculum', nameTh: 'การพัฒนาหลักสูตรและสื่อการเรียน', descTh: 'ออกแบบโครงสร้างวิชาและตำราเรียนมาตรฐาน', parentSuffix: 'general' },
    { suffix: 'mentorship', nameTh: 'การแนะแนวและบ่มเพาะลูกศิษย์เฉพาะทาง', descTh: 'ให้คำปรึกษาเชิงลึกและดึงศักยภาพผู้เรียนรายบุคคล', parentSuffix: 'general' },
    { suffix: 'vocational_pedagogy', nameTh: 'การฝึกอบรมทักษะปฏิบัติและวิชาชีพ', descTh: 'เชื่อมโยงการเรียนเข้ากับการฝึกงานจริงในสายอาชีพ', parentSuffix: 'curriculum' },
    { suffix: 'educational_admin', nameTh: 'การบริหารสถาบันการศึกษา', descTh: 'บริหารคุณภาพสถานศึกษา คณาจารย์ และทุนการศึกษา', parentSuffix: 'curriculum' },
    { suffix: 'lifelong_learning', nameTh: 'การถ่ายทอดองค์ความรู้ข้ามรุ่น', descTh: 'รวบรวมประสบการณ์วิชาชีพเป็นหลักสูตรสำหรับคนรุ่นถัดไป', parentSuffix: 'mentorship' }
  ],
  COMMON_RESEARCH: [
    { suffix: 'general', nameTh: 'การวิจัยทั่วไป (General Research)', descTh: 'ระเบียบวิธีวิจัยพื้นฐานและการทบทวนวรรณกรรม', isRoot: true },
    { suffix: 'fundamental', nameTh: 'การวิจัยพื้นฐาน (Fundamental Research)', descTh: 'ศึกษาทฤษฎีรากฐานและกฎธรรมชาติเชิงลึก', parentSuffix: 'general' },
    { suffix: 'applied', nameTh: 'การวิจัยประยุกต์ (Applied Research)', descTh: 'นำทฤษฎีมาแก้ปัญหาจริงและพัฒนาวิธีปฏิบัติใหม่', parentSuffix: 'general' },
    { suffix: 'experimental', nameTh: 'วิทยาศาสตร์การทดลอง (Experimental Science)', descTh: 'ออกแบบการทดลองควบคุมตัวแปรและทดสอบสมมติฐานซ้ำ', parentSuffix: 'fundamental' },
    { suffix: 'research_mgmt', nameTh: 'การบริหารโครงการวิจัย (Research Management)', descTh: 'บริหารทีมนักวิจัย งบประมาณทุน และความร่วมมือข้ามสถาบัน', parentSuffix: 'applied' },
    { suffix: 'independent_res', nameTh: 'การวิจัยอิสระและสหวิทยาการ (Independent Research)', descTh: 'ค้นคว้าหัวข้อบุกเบิกนอกกรอบและเชื่อมโยงความรู้ข้ามศาสตร์', parentSuffix: 'experimental' }
  ],
  COMMON_HEALTHCARE: [
    { suffix: 'general', nameTh: 'การดูแลสุขภาพและเวชปฏิบัติพื้นฐาน', descTh: 'การตรวจประเมินอาการและปฐมพยาบาลมาตรฐาน', isRoot: true },
    { suffix: 'clinical_care', nameTh: 'เวชศาสตร์คลินิกและการรักษาผู้ป่วยใน', descTh: 'การรักษาอาการบาดเจ็บและโรคซับซ้อนในสถานพยาบาล', parentSuffix: 'general' },
    { suffix: 'preventive_health', nameTh: 'เวชศาสตร์ป้องกันและสาธารณสุขชุมชน', descTh: 'ป้องกันการระบาดและยกระดับสุขอนามัยของประชากร', parentSuffix: 'general' },
    { suffix: 'pharmacology', nameTh: 'เภสัชวิทยาและการพัฒนาเวชภัณฑ์', descTh: 'สกัดตัวยาและปรับปรุงสูตรยาให้ปลอดภัยและได้ผลแม่นยำ', parentSuffix: 'clinical_care' },
    { suffix: 'rehabilitation', nameTh: 'เวชศาสตร์ฟื้นฟูสมรรถภาพกาย', descTh: 'ฟื้นฟูร่างกายผู้บาดเจ็บให้กลับมาดำเนินชีวิตและทำงานได้', parentSuffix: 'clinical_care' },
    { suffix: 'hospital_mgmt', nameTh: 'การบริหารสถานพยาบาลและทรัพยากรแพทย์', descTh: 'บริหารคลังเวชภัณฑ์และทีมบุคลากรทางการแพทย์', parentSuffix: 'preventive_health' }
  ],
  COMMON_CRAFTSMANSHIP: [
    { suffix: 'general', nameTh: 'งานช่างพื้นฐาน (General Crafting)', descTh: 'การใช้เครื่องมือพื้นฐานและการคัดเลือกวัตถุดิบ', isRoot: true },
    { suffix: 'precision', nameTh: 'งานช่างความแม่นยำสูง (Precision Crafting)', descTh: 'การขึ้นรูปชิ้นงานละเอียดที่มีค่าความคลาดเคลื่อนต่ำ', parentSuffix: 'general' },
    { suffix: 'material_proc', nameTh: 'การแปรรูปและปรับปรุงคุณสมบัติวัสดุ (Material Processing)', descTh: 'เตรียมและผสมวัสดุให้มีความทนทานและคุณภาพสูงขึ้น', parentSuffix: 'general' },
    { suffix: 'equip_design', nameTh: 'การออกแบบอุปกรณ์และพิมพ์เขียว (Equipment Design)', descTh: 'เขียนแบบแปลนใหม่ที่เพิ่มประสิทธิภาพการใช้งานจริง', parentSuffix: 'precision' },
    { suffix: 'custom_masterwork', nameTh: 'การสร้างสรรค์ผลงานเอกลักษณ์เฉพาะตัว', descTh: 'ผลิตชิ้นงานระดับปรมาจารย์ที่มีชื่อเสียงในวงการ', parentSuffix: 'equip_design' },
    { suffix: 'production_mgmt', nameTh: 'การบริหารสายการผลิตและควบคุมคุณภาพ (Production Management)', descTh: 'กำกับมาตรฐานโรงงานและฝึกสอนช่างรุ่นใหม่', parentSuffix: 'material_proc' }
  ],
  COMMON_COMMERCE: [
    { suffix: 'general', nameTh: 'การค้าและการตลาดพื้นฐาน', descTh: 'การประเมินราคาซื้อขายและการบริการลูกค้า', isRoot: true },
    { suffix: 'sourcing', nameTh: 'การจัดหาสินค้าและเจรจาซัพพลายเออร์', descTh: 'คัดเลือกแหล่งผลิตต้นน้ำและทำสัญญาซื้อขายระยะยาว', parentSuffix: 'general' },
    { suffix: 'retail_ops', nameTh: 'การบริหารหน้าร้านและคลังสินค้า', descTh: 'หมุนเวียนสต็อกสินค้าและรักษาสภาพคล่องรายเดือน', parentSuffix: 'general' },
    { suffix: 'regional_network', nameTh: 'การขยายเครือข่ายการค้าข้ามภูมิภาค', descTh: 'เชื่อมโยงตลาดหลายเมืองและกระจายความเสี่ยงราคา', parentSuffix: 'sourcing' },
    { suffix: 'venture_investment', nameTh: 'การจัดสรรเงินทุนและพัฒนาธุรกิจใหม่', descTh: 'วิเคราะห์ผลตอบแทนและลงทุนขยายกิจการ', parentSuffix: 'regional_network' }
  ],
  COMMON_AGRICULTURE: [
    { suffix: 'general', nameTh: 'การเพาะปลูกและดูแลฟาร์มพื้นฐาน', descTh: 'การเตรียมดิน การให้น้ำ และการเก็บเกี่ยวตามฤดูกาล', isRoot: true },
    { suffix: 'sustainable_soil', nameTh: 'การจัดการดินและระบบนิเวศยั่งยืน', descTh: 'บำรุงความอุดมสมบูรณ์ของดินและลดความสูญเสียจากสภาพอากาศ', parentSuffix: 'general' },
    { suffix: 'crop_breeding', nameTh: 'การคัดเลือกและปรับปรุงสายพันธุ์พืช', descTh: 'พัฒนาเมล็ดพันธุ์ที่ให้ผลผลิตสูงและต้านทานโรค', parentSuffix: 'general' },
    { suffix: 'agro_processing', nameTh: 'การแปรรูปและถนอมผลผลิตทางการเกษตร', descTh: 'เพิ่มมูลค่าผลผลิตและยืดอายุการเก็บรักษาเพื่อส่งออก', parentSuffix: 'crop_breeding' },
    { suffix: 'estate_agribusiness', nameTh: 'การบริหารฟาร์มขนาดใหญ่และสหกรณ์', descTh: 'บริหารแรงงานเกษตรและสัญญาส่งเสบียงระดับเมือง', parentSuffix: 'sustainable_soil' }
  ],
  COMMON_ENGINEERING: [
    { suffix: 'general', nameTh: 'วิศวกรรมพื้นฐานและการเขียนแบบ', descTh: 'การคำนวณโครงสร้างและการอ่านแบบแปลนวิศวกรรม', isRoot: true },
    { suffix: 'structural', nameTh: 'วิศวกรรมโครงสร้างและโยธาธิการ', descTh: 'ออกแบบอาคาร สะพาน และโครงสร้างพื้นฐานที่มั่นคง', parentSuffix: 'general' },
    { suffix: 'mechanical_proto', nameTh: 'วิศวกรรมกลไกและการสร้างต้นแบบ', descTh: 'พัฒนาเครื่องจักรและอุปกรณ์ช่วยทุ่นแรงในการผลิต', parentSuffix: 'general' },
    { suffix: 'safety_testing', nameTh: 'วิศวกรรมความปลอดภัยและการทดสอบมาตรฐาน', descTh: 'ตรวจสอบความทนทานและป้องกันความล้มเหลวของระบบ', parentSuffix: 'structural' },
    { suffix: 'civic_infrastructure', nameTh: 'การวางผังและพัฒนาระบบสาธารณูปโภคเมือง', descTh: 'บริหารโครงการโครงสร้างพื้นฐานระดับภูมิภาค', parentSuffix: 'safety_testing' }
  ],
  COMMON_ADMINISTRATION: [
    { suffix: 'general', nameTh: 'การบริหารงานทั่วไปและประสานงาน', descTh: 'การจัดระเบียบเอกสาร ตารางงาน และการสื่อสารในองค์กร', isRoot: true },
    { suffix: 'financial_ctrl', nameTh: 'การควบคุมงบประมาณและการบัญชีองค์กร', descTh: 'บริหารรายรับรายจ่ายและตรวจสอบความถูกต้องของบัญชี', parentSuffix: 'general' },
    { suffix: 'hr_development', nameTh: 'การบริหารทรัพยากรบุคคลและสรรหาบุคลากร', descTh: 'คัดเลือกผู้สมัครงานและจัดสรรหน้าที่ตามความถนัด', parentSuffix: 'general' },
    { suffix: 'project_governance', nameTh: 'การกำกับดูแลโครงการและประเมินผลงาน', descTh: 'ติดตามความก้าวหน้าโครงการและแก้ปัญหาคอขวด', parentSuffix: 'financial_ctrl' },
    { suffix: 'executive_strategy', nameTh: 'การวางกลยุทธ์และบริหารองค์กรระดับสูง', descTh: 'กำหนดทิศทางองค์กรและบริหารความร่วมมือภายนอก', parentSuffix: 'project_governance' }
  ],
  COMMON_ARTS_AND_CULTURE: [
    { suffix: 'general', nameTh: 'พื้นฐานศิลปะและการเล่าเรื่อง', descTh: 'การฝึกฝนทักษะการแสดงออกและองค์ประกอบศิลป์', isRoot: true },
    { suffix: 'literary_chronicling', nameTh: 'การประพันธ์วรรณกรรมและบันทึกประวัติศาสตร์', descTh: 'เขียนหนังสือ ตำรา และบทบันทึกที่ทรงคุณค่าทางปัญญา', parentSuffix: 'general' },
    { suffix: 'visual_mastery', nameTh: 'จิตรกรรมและหัตถศิลป์ชั้นสูง', descTh: 'สร้างสรรค์ผลงานทัศนศิลป์ที่มีเอกลักษณ์โดดเด่น', parentSuffix: 'general' },
    { suffix: 'performing_arts', nameTh: 'ดุริยางคศิลป์และการแสดงสาธารณะ', descTh: 'ถ่ายทอดอารมณ์และวัฒนธรรมผ่านเสียงดนตรีและการแสดง', parentSuffix: 'general' },
    { suffix: 'cultural_curation', nameTh: 'การอนุรักษ์และบริหารหอศิลป์วัฒนธรรม', descTh: 'รวบรวมและจัดแสดงมรดกทางศิลปะของชุมชนและภูมิภาค', parentSuffix: 'literary_chronicling' }
  ],
  COMMON_PUBLIC_SERVICE: [
    { suffix: 'general', nameTh: 'การบริการสาธารณะและงานทะเบียน', descTh: 'การดูแลสิทธิขั้นพื้นฐานและประสานงานประชาชน', isRoot: true },
    { suffix: 'policy_analysis', nameTh: 'การวิเคราะห์นโยบายและวางแผนภูมิภาค', descTh: 'ประเมินข้อมูลประชากรและเศรษฐกิจเพื่อเสนอแนวทางพัฒนา', parentSuffix: 'general' },
    { suffix: 'legal_arbitration', nameTh: 'กฎหมายสัญญาและการไกล่เกลี่ยข้อพิพาท', descTh: 'คุ้มครองความเป็นธรรมและให้คำปรึกษาทางกฎหมาย', parentSuffix: 'general' },
    { suffix: 'civic_welfare', nameTh: 'การบริหารสวัสดิการและโครงการชุมชน', descTh: 'จัดสรรทรัพยากรสนับสนุนโรงเรียน สถานพยาบาล และครัวเรือน', parentSuffix: 'policy_analysis' },
    { suffix: 'public_governance', nameTh: 'การบริหารรัฐกิจและธรรมาภิบาลสาธารณะ', descTh: 'กำกับดูแลหน่วยงานรัฐและใช้อำนาจหน้าที่ตามกฎหมาย', parentSuffix: 'civic_welfare' }
  ],
  COMMON_TRANSPORTATION: [
    { suffix: 'general', nameTh: 'การขนส่งและการวางแผนเส้นทางพื้นฐาน', descTh: 'การประเมินระยะทาง ต้นทุน และการดูแลพัสดุ', isRoot: true },
    { suffix: 'fleet_dispatch', nameTh: 'การบริหารขบวนยานพาหนะและความจุ', descTh: 'จัดตารางเดินรถและบำรุงรักษาพาหนะให้พร้อมใช้งาน', parentSuffix: 'general' },
    { suffix: 'cold_special_cargo', nameTh: 'การขนส่งสินค้าควบคุมพิเศษและเวชภัณฑ์', descTh: 'ดูแลสินค้าเปราะบางและเสบียงสำคัญให้ถึงที่หมายอย่างปลอดภัย', parentSuffix: 'general' },
    { suffix: 'interregional_supply', nameTh: 'โลจิสติกส์และโครงข่ายกระจายสินค้าระดับภูมิภาค', descTh: 'เชื่อมโยงคลังสินค้าหลายเมืองและลดต้นทุนห่วงโซ่อุปทาน', parentSuffix: 'fleet_dispatch' },
    { suffix: 'transit_operations', nameTh: 'การบริหารศูนย์คมนาคมและเส้นทางหลัก', descTh: 'กำกับดูแลสถานีขนส่งและสัญญาสัมปทานโลจิสติกส์', parentSuffix: 'interregional_supply' }
  ],
  COMMON_HOSPITALITY: [
    { suffix: 'general', nameTh: 'การบริการและต้อนรับพื้นฐาน', descTh: 'การดูแลผู้รับบริการและการจัดการสถานที่', isRoot: true },
    { suffix: 'culinary_craft', nameTh: 'ศิลปะการประกอบอาหารและโภชนาการ', descTh: 'คัดสรรวัตถุดิบและพัฒนาเมนูอาหารคุณภาพสูง', parentSuffix: 'general' },
    { suffix: 'lodging_mgmt', nameTh: 'การบริหารที่พักและโรงเตี๊ยม', descTh: 'ดูแลความสะดวกสบายและความปลอดภัยของผู้เข้าพัก', parentSuffix: 'general' },
    { suffix: 'event_banquet', nameTh: 'การจัดงานเลี้ยงและเทศกาลชุมชน', descTh: 'ประสานงานอาหารและสถานที่สำหรับงานสำคัญของเมือง', parentSuffix: 'culinary_craft' },
    { suffix: 'hospitality_chain', nameTh: 'การพัฒนามาตรฐานบริการและเครือข่ายร้านค้า', descTh: 'สร้างชื่อเสียงด้านบริการและขยายกิจการอย่างยั่งยืน', parentSuffix: 'lodging_mgmt' }
  ],
  COMMON_INDEPENDENT: [
    { suffix: 'general', nameTh: 'การประกอบอาชีพอิสระและบริหารเวลา', descTh: 'การจัดการสัญญาว่าจ้างและการดูแลฐานลูกค้าด้วยตนเอง', isRoot: true },
    { suffix: 'athletic_conditioning', nameTh: 'วิทยาศาสตร์การฝึกซ้อมและสมรรถภาพกาย', descTh: 'พัฒนาความแข็งแกร่งของร่างกายและป้องกันอาการบาดเจ็บ', parentSuffix: 'general' },
    { suffix: 'household_stewardship', nameTh: 'การบริหารทรัพย์สินครัวเรือนและมรดกตระกูล', descTh: 'ดูแลงบประมาณครอบครัวและวางแผนส่งต่อทรัพย์สิน', parentSuffix: 'general' },
    { suffix: 'specialist_consulting', nameTh: 'การให้คำปรึกษาเฉพาะทางแก่ธุรกิจและองค์กร', descTh: 'วิเคราะห์ปัญหาและเสนอทางออกเชิงกลยุทธ์ให้ผู้ว่าจ้าง', parentSuffix: 'general' },
    { suffix: 'master_freelance', nameTh: 'ผู้เชี่ยวชาญอิสระระดับแนวหน้า', descTh: 'สร้างชื่อเสียงจนสามารถเลือกรับโครงการสำคัญระดับภูมิภาค', parentSuffix: 'specialist_consulting' }
  ],

  // ISEKAI (10)
  ISEKAI_MAGIC: [
    { suffix: 'general', nameTh: 'เวทมนตร์ทั่วไป (General Magic)', descTh: 'การสัมผัสมานาและการควบคุมวงจรเวทพื้นฐาน', isRoot: true },
    { suffix: 'elemental', nameTh: 'เวทมนตร์ธาตุ (Elemental Magic)', descTh: 'การแปรเปลี่ยนมานาเป็นพลังงานธาตุไฟ น้ำ ลม ดิน', parentSuffix: 'general' },
    { suffix: 'barrier_ward', nameTh: 'เวทม่านพลังและป้องกัน (Protective Magic)', descTh: 'การสร้างเขตแดนป้องกันและสลายแรงปะทะเวทมนตร์', parentSuffix: 'general' },
    { suffix: 'summoning', nameTh: 'ศาสตร์อัญเชิญและพันธสัญญา (Summoning)', descTh: 'การสื่อสารและทำสัญญาร่วมกับภูตธาตุและสัตว์อสูร', parentSuffix: 'general' },
    { suffix: 'magic_theory', nameTh: 'ทฤษฎีเวทมนตร์ขั้นสูง (Magical Theory)', descTh: 'การวิเคราะห์โครงสร้างสูตรเวทและคิดค้นบทเวทใหม่', parentSuffix: 'elemental' },
    { suffix: 'archmage_synthesis', nameTh: 'การสังเคราะห์มหาเวทระดับหอคอย', descTh: 'การผสานหลายวงจรเวทเข้าด้วยกันอย่างเสถียรและปลอดภัย', parentSuffix: 'magic_theory' }
  ],
  ISEKAI_ALCHEMY: [
    { suffix: 'general', nameTh: 'การเล่นแร่แปรธาตุพื้นฐาน', descTh: 'การบดสกัดสมุนไพรและการแยกแร่มานาเบื้องต้น', isRoot: true },
    { suffix: 'potion_brewing', nameTh: 'การปรุงโอสถฟื้นฟูและยาถอนพิษ', descTh: 'การกลั่นโพชั่นที่มีความบริสุทธิ์สูงและออกฤทธิ์รวดเร็ว', parentSuffix: 'general' },
    { suffix: 'ore_transmutation', nameTh: 'การแปรธาตุโลหะและสังเคราะห์ผลึกมานา', descTh: 'การเปลี่ยนโครงสร้างแร่ด้วยความร้อนและมานาควบคุม', parentSuffix: 'general' },
    { suffix: 'catalyst_research', nameTh: 'การวิจัยตัวเร่งปฏิกิริยาและสารแปรธาตุหายาก', descTh: 'คิดค้นสูตรตัวเร่งที่ช่วยลดต้นทุนวัตถุดิบในการผลิต', parentSuffix: 'ore_transmutation' },
    { suffix: 'royal_pharmacopoeia', nameTh: 'การบัญญัติตำรับโอสถหลวง', descTh: 'รวบรวมและรับรองมาตรฐานตำรับยาระดับราชอาณาจักร', parentSuffix: 'potion_brewing' }
  ],
  ISEKAI_ADVENTURING: [
    { suffix: 'general', nameTh: 'การผจญภัยและเอาตัวรอดพื้นฐาน', descTh: 'การสำรวจพื้นที่นอกเมืองและการปฏิบัติตามกฎสมาคม', isRoot: true },
    { suffix: 'labyrinth_delving', nameTh: 'การสำรวจเขาวงกตและโบราณสถาน', descTh: 'การอ่านแผนผังดันเจี้ยนและปลดกับดักโบราณ', parentSuffix: 'general' },
    { suffix: 'monster_subjugation', nameTh: 'ยุทธวิธีปราบปรามสัตว์อสูร', descTh: 'การวิเคราะห์พฤติกรรมอสูรและการประสานงานโจมตี', parentSuffix: 'general' },
    { suffix: 'frontier_cartography', nameTh: 'การบุกเบิกพรมแดนและทำแผนที่ทวีป', descTh: 'เปิดเส้นทางใหม่และค้นพบแหล่งทรัพยากรธรรมชาติ', parentSuffix: 'labyrinth_delving' },
    { suffix: 'party_command', nameTh: 'การบัญชาการปาร์ตี้และบริหารภารกิจสมาคม', descTh: 'นำทีมสำรวจระดับสูงและดูแลความปลอดภัยของสมาชิก', parentSuffix: 'monster_subjugation' },
    { suffix: 'continental_guardian', nameTh: 'การพิทักษ์ทวีปและรับมือภัยพิบัติระดับตำนาน', descTh: 'ประสานกองกำลังนักผจญภัยปกป้องอาณาจักรในยามวิกฤต', parentSuffix: 'party_command' }
  ],
  ISEKAI_KNIGHT_DEFENSE: [
    { suffix: 'general', nameTh: 'วิชาทหารและการป้องกันป้อมปราการ', descTh: 'การใช้อาวุธมาตรฐานและการรักษาระเบียบวินัยกองทัพ', isRoot: true },
    { suffix: 'royal_chivalry', nameTh: 'วิชาดาบอัศวินและการอารักขา', descTh: 'เพลงดาบชั้นสูงและการคุ้มกันบุคคลและสถานที่สำคัญ', parentSuffix: 'general' },
    { suffix: 'fortress_tactics', nameTh: 'ยุทธวิธีตั้งรับและป้องกันแนวชายแดน', descTh: 'การวางกำลังพลและบริหารเสบียงในป้อมปราการ', parentSuffix: 'general' },
    { suffix: 'military_instruction', nameTh: 'การฝึกสอนและพัฒนาหลักสูตรอัศวิน', descTh: 'ถ่ายทอดประสบการณ์สนามรบให้ทหารและอัศวินรุ่นใหม่', parentSuffix: 'royal_chivalry' },
    { suffix: 'grand_strategy', nameTh: 'ยุทธศาสตร์การทัพและบัญชาการกองพลหลวง', descTh: 'วางแผนป้องกันราชอาณาจักรและประสานงานกับสภาขุนนาง', parentSuffix: 'fortress_tactics' }
  ],
  ISEKAI_MAGICAL_CRAFTSMANSHIP: [
    { suffix: 'general', nameTh: 'การตีเหล็กและขึ้นรูปโลหะพื้นฐาน', descTh: 'การควบคุมอุณหภูมิเตาหลอมและการตีขึ้นรูปอาวุธสามัญ', isRoot: true },
    { suffix: 'mana_alloy_forging', nameTh: 'การหลอมโลหะเวทมิธริลและโอริคัลคุม', descTh: 'การหลอมแร่ที่มีตัวนำมานาสูงโดยไม่สูญเสียคุณสมบัติเวท', parentSuffix: 'general' },
    { suffix: 'armor_articulation', nameTh: 'การสร้างชุดเกราะและโล่ป้องกันพลังงานเวท', descTh: 'ออกแบบชุดเกราะที่แข็งแกร่งและคล่องตัวสำหรับนักรบ', parentSuffix: 'general' },
    { suffix: 'spirit_core_integration', nameTh: 'การผสานแก่นอสูรเข้ากับศาสตราเวท', descTh: 'ติดตั้งแก่นมานาลงในอาวุธอย่างสมดุลและเสถียร', parentSuffix: 'mana_alloy_forging' },
    { suffix: 'royal_foundry_mastery', nameTh: 'การสร้างศาสตราเอกลักษณ์และการบริหารโรงหลอมหลวง', descTh: 'สร้างสรรค์ผลงานระดับตำนานและกำหนดมาตรฐานช่างตีเหล็ก', parentSuffix: 'spirit_core_integration' }
  ],
  ISEKAI_ENCHANTMENT: [
    { suffix: 'general', nameTh: 'การจารึกอักขระรูนพื้นฐาน (Enchantment)', descTh: 'การเขียนเส้นทางไหลเวียนมานาลงบนวัสดุ', isRoot: true },
    { suffix: 'weapon_enchant', nameTh: 'การประจุอาคมเสริมพลังยุทธภัณฑ์', descTh: 'เพิ่มคุณสมบัติธาตุและความทนทานให้แก่อาวุธและเครื่องป้องกัน', parentSuffix: 'general' },
    { suffix: 'defensive_arrays', nameTh: 'การวางค่ายกลป้องกันและเสาศิลาอาคม', descTh: 'สร้างวงจรป้องกันรอบอาคารและเขตเมือง', parentSuffix: 'general' },
    { suffix: 'spatial_storage_runes', nameTh: 'อักขระมิติและอุปกรณ์อำนวยความสะดวกเวท', descTh: 'พัฒนาอุปกรณ์เก็บของและเครื่องมือเวทสำหรับชีวิตประจำวัน', parentSuffix: 'weapon_enchant' },
    { suffix: 'ancient_sigil_synthesis', nameTh: 'การฟื้นฟูและสังเคราะห์มหาอาคมโบราณ', descTh: 'ผสานอักขระยุคบรรพกาลเข้ากับทฤษฎีเวทสมัยใหม่', parentSuffix: 'defensive_arrays' }
  ],
  ISEKAI_HEALING_ARTS: [
    { suffix: 'general', nameTh: 'เวทมนตร์เยียวยาและสมุนไพรวิหารพื้นฐาน (Healing Arts)', descTh: 'การสมานแผลเบื้องต้นและการบรรเทาความเหนื่อยล้า', isRoot: true },
    { suffix: 'restoration_magic', nameTh: 'เวทฟื้นฟูบาดแผลฉุกเฉินขั้นสูง', descTh: 'การรักษากระดูกและเนื้อเยื่อที่บาดเจ็บจากการต่อสู้', parentSuffix: 'general' },
    { suffix: 'curse_detoxification', nameTh: 'การชำระล้างคำสาปและพิษสัตว์อสูร', descTh: 'สลายมลทินเวทและพิษร้ายแรงออกจากเส้นชีพจรมานา', parentSuffix: 'general' },
    { suffix: 'sanctuary_public_health', nameTh: 'การแพทย์วิหารและการป้องกันโรคระบาดในเมือง', descTh: 'ดูแลสถานพยาบาลวิหารและกระจายยารักษาให้ประชาชน', parentSuffix: 'restoration_magic' },
    { suffix: 'sacred_vitality_lore', nameTh: 'ศาสตร์แห่งพลังชีวิตและการฟื้นฟูสมดุลวิญญาณ', descTh: 'วิจัยกลไกการฟื้นฟูพลังชีวิตระดับลึกและเขียนตำราแพทย์วิหาร', parentSuffix: 'curse_detoxification' }
  ],
  ISEKAI_ANCIENT_KNOWLEDGE: [
    { suffix: 'general', nameTh: 'อักษรศาสตร์โบราณและงานจดหมายเหตุ', descTh: 'การอ่านคัดลอกตำราเก่าและการจัดหมวดหมู่หอสมุด', isRoot: true },
    { suffix: 'ruin_epigraphy', nameTh: 'การถอดรหัสศิลาจารึกและอารยธรรมสาบสูญ', descTh: 'แปลภาษาโบราณจากซากโบราณสถานเพื่อค้นหาความรู้เดิม', parentSuffix: 'general' },
    { suffix: 'kingdom_jurisprudence', nameTh: 'ประวัติศาสตร์กฎหมายและสนธิสัญญาอาณาจักร', descTh: 'เชี่ยวชาญจารีตการปกครองและข้อตกลงระหว่างแคว้น', parentSuffix: 'general' },
    { suffix: 'arcane_pedagogy', nameTh: 'การสอนและพัฒนาหลักสูตรสถาบันมนตรา', descTh: 'เรียบเรียงทฤษฎีเวทซับซ้อนให้ผู้เรียนเข้าใจและนำไปฝึกได้จริง', parentSuffix: 'ruin_epigraphy' },
    { suffix: 'grand_chronicler', nameTh: 'การชำระประวัติศาสตร์และคลังปัญญาแห่งทวีป', descTh: 'เก็บรักษาองค์ความรู้สำคัญและให้คำปรึกษาสภาสูง', parentSuffix: 'arcane_pedagogy' }
  ],
  ISEKAI_MERCHANT_NETWORKS: [
    { suffix: 'general', nameTh: 'การค้าคาราวานและการประเมินค่าสินค้าเวท', descTh: 'การดูคุณภาพแร่มานา สมุนไพร และการจัดขบวนค้าขาย', isRoot: true },
    { suffix: 'intercity_caravan', nameTh: 'การบริหารเส้นทางคาราวานข้ามแคว้น', descTh: 'วางแผนจุดพักขบวน การจ้างผู้คุ้มกัน และการกระจายสินค้า', parentSuffix: 'general' },
    { suffix: 'rare_reagent_broker', nameTh: 'การค้าวัตถุดิบเวทมนตร์และแก่นอสูรหายาก', descTh: 'จัดหาวัตถุดิบเฉพาะทางส่งให้หอคอยเวทและโรงหลอมหลวง', parentSuffix: 'general' },
    { suffix: 'merchant_guild_finance', nameTh: 'การเงินหอการค้าและการลงทุนร่วม', descTh: 'ระดมทุนสนับสนุนโครงการผลิตและออกตั๋วแลกเงินระหว่างเมือง', parentSuffix: 'intercity_caravan' },
    { suffix: 'tri_kingdom_trade', nameTh: 'การพาณิชย์ระดับทวีปและสัมปทานหลวง', descTh: 'บริหารเครือข่ายการค้าขนาดใหญ่และรักษาเสถียรภาพเสบียงอาณาจักร', parentSuffix: 'merchant_guild_finance' }
  ],
  ISEKAI_KINGDOM_ADMINISTRATION: [
    { suffix: 'general', nameTh: 'การบริหารงานปกครองท้องถิ่นและคลังเสบียง', descTh: 'การดูแลภาษี เสบียงสำรอง และความเรียบร้อยของเมือง', isRoot: true },
    { suffix: 'feudal_development', nameTh: 'การพัฒนาเขตศักดินาและสาธารณูปโภคแคว้น', descTh: 'ส่งเสริมการเกษตร ถนน และสถานศึกษาในเขตปกครอง', parentSuffix: 'general' },
    { suffix: 'interkingdom_diplomacy', nameTh: 'การทูตและการเจรจาสนธิสัญญาระหว่างอาณาจักร', descTh: 'สร้างพันธมิตรทางการค้าและความมั่นคงโดยหลีกเลี่ยงสงคราม', parentSuffix: 'general' },
    { suffix: 'magic_sect_governance', nameTh: 'การบริหารสำนักเวทและองค์กรวิชาการ', descTh: 'กำกับดูแลงบประมาณและกฎระเบียบของสำนักวิชา', parentSuffix: 'feudal_development' },
    { suffix: 'royal_statecraft', nameTh: 'รัฐประศาสนศาสตร์ชั้นสูงและการบริหารราชสำนัก', descTh: 'ประสานความสมดุลระหว่างราชบัลลังก์ ขุนนาง สมาคม และประชาชน', parentSuffix: 'interkingdom_diplomacy' }
  ],

  // HUNTER (10)
  HUNTER_OPERATIONS: [
    { suffix: 'assault', nameTh: 'สายจู่โจมแนวหน้า (Assault)', descTh: 'การสร้างความเสียหายหลักและการทะลวงแนวป้องกันมอนสเตอร์', isRoot: true },
    { suffix: 'defense', nameTh: 'สายป้องกันและตรึงพื้นที่ (Defense)', descTh: 'การรับแรงปะทะและปกป้องสมาชิกทีมเรดในพื้นที่แคบ', parentSuffix: 'assault' },
    { suffix: 'mobility', nameTh: 'สายความคล่องตัวและโจมตีฉับพลัน (Mobility)', descTh: 'การเคลื่อนที่ความเร็วสูงเพื่อตัดกำลังเป้าหมายสำคัญ', parentSuffix: 'assault' },
    { suffix: 'support', nameTh: 'สายสนับสนุนและเสริมสมรรถนะทีม (Support)', descTh: 'การประสานพลังและเพิ่มประสิทธิภาพให้สมาชิกในปาร์ตี้', parentSuffix: 'defense' },
    { suffix: 'healing', nameTh: 'สายรักษาและฟื้นฟูในเกต (Healing)', descTh: 'การรักษาอาการบาดเจ็บฉุกเฉินระหว่างการปะทะในดันเจี้ยน', parentSuffix: 'support' },
    { suffix: 'reconnaissance', nameTh: 'สายสำรวจและทำแผนที่รอยแยก (Reconnaissance)', descTh: 'การสำรวจภูมิประเทศในเกตและวางเส้นทางเดินทัพ', parentSuffix: 'mobility' },
    { suffix: 'detection', nameTh: 'สายตรวจจับคลื่นมานาและกับดัก (Detection)', descTh: 'การระบุตำแหน่งมอนสเตอร์พรางตัวและความผันผวนของมิติ', parentSuffix: 'reconnaissance' },
    { suffix: 'control', nameTh: 'สายควบคุมสนามรบและสกัดกั้น (Control)', descTh: 'การจำกัดพื้นที่เคลื่อนไหวของฝูงมอนสเตอร์', parentSuffix: 'support' },
    { suffix: 'mission_leadership', nameTh: 'สายบัญชาการภารกิจเรด (Mission Leadership)', descTh: 'การสั่งการทีมเรด การตัดสินใจถอนตัว และการบริหารความเสี่ยง', parentSuffix: 'control' },
    { suffix: 'specialized_gate_ops', nameTh: 'ปฏิบัติการเกตพิเศษและ Red Gate (Specialized Gate Operations)', descTh: 'ความเชี่ยวชาญในการรับมือรอยแยกผิดปกติและภารกิจระดับชาติ', parentSuffix: 'mission_leadership' }
  ],
  HUNTER_GATE_RESEARCH: [
    { suffix: 'general', nameTh: 'การวิเคราะห์คลื่นความถี่เกตพื้นฐาน', descTh: 'การวัดค่าความหนาแน่นอีเธอร์และการจำแนกระดับรอยแยก', isRoot: true },
    { suffix: 'dimensional_physics', nameTh: 'ฟิสิกส์ต่างมิติและกลไกรอยแยก', descTh: 'ศึกษาโครงสร้างปริภูมิ-เวลาและการก่อตัวของเกต', parentSuffix: 'general' },
    { suffix: 'monster_ecology', nameTh: 'ชีววิทยาและนิเวศวิทยาสิ่งมีชีวิตในเกต', descTh: 'วิเคราะห์พฤติกรรมและโครงสร้างกายวิภาคของมอนสเตอร์', parentSuffix: 'general' },
    { suffix: 'aether_clean_energy', nameTh: 'เทคโนโลยีการแปลงพลังงานหินเวทสะอาด', descTh: 'พัฒนาระบบผลิตไฟฟ้าและพลังงานจากผลึกอีเธอร์', parentSuffix: 'dimensional_physics' },
    { suffix: 'break_forecasting', nameTh: 'แบบจำลองพยากรณ์และเตือนภัยดันเจี้ยนเบรก', descTh: 'สร้างอัลกอริทึมคาดการณ์เวลาปะทุของรอยแยกความแม่นยำสูง', parentSuffix: 'dimensional_physics' }
  ],
  HUNTER_SUPPORT: [
    { suffix: 'general', nameTh: 'การสนับสนุนภาคสนามและการลำเลียงพื้นฐาน', descTh: 'การจัดการเสบียงและการปฏิบัติงานในเขตปลอดภัยของเกต', isRoot: true },
    { suffix: 'core_harvesting', nameTh: 'การเก็บกู้และคัดแยกผลึกหินเวทภาคสนาม', descTh: 'สกัดแกนเวทอย่างรวดเร็วและปลอดภัยหลังจบการปะทะ', parentSuffix: 'general' },
    { suffix: 'tactical_planning', nameTh: 'การวางแผนยุทธวิธีและจัดองค์ประกอบทีมเรด', descTh: 'วิเคราะห์ข้อมูลเกตเพื่อจับคู่ทีมฮันเตอร์ที่เหมาะสมที่สุด', parentSuffix: 'general' },
    { suffix: 'gate_comms', nameTh: 'ระบบสื่อสารข้ามมิติและประสานงานศูนย์บัญชาการ', descTh: 'รักษาสัญญาณติดต่อระหว่างทีมในเกตกับหน่วยสนับสนุนภายนอก', parentSuffix: 'tactical_planning' },
    { suffix: 'integrated_raid_ops', nameTh: 'การอำนวยการปฏิบัติการสนับสนุนเรดขนาดใหญ่', descTh: 'บริหารห่วงโซ่เสบียง การแพทย์ และข้อมูลสำหรับภารกิจระดับสูง', parentSuffix: 'gate_comms' }
  ],
  HUNTER_GATE_ENGINEERING: [
    { suffix: 'general', nameTh: 'วิศวกรรมเครื่องมือวัดคลื่นมานาพื้นฐาน', descTh: 'การประกอบและสอบเทียบอุปกรณ์ตรวจจับอนุภาคอีเธอร์', isRoot: true },
    { suffix: 'detection_radar', nameTh: 'เทคโนโลยีเรดาร์และเครือข่ายเซนเซอร์เฝ้าระวังเกต', descTh: 'พัฒนาระบบตรวจจับรอยแยกเปิดใหม่ครอบคลุมพื้นที่เมือง', parentSuffix: 'general' },
    { suffix: 'containment_barriers', nameTh: 'วิศวกรรมโครงสร้างนิรภัยและกำแพงกั้นรอยแยก', descTh: 'ออกแบบกำแพงดูดซับแรงปะทะและหลุมหลบภัยมาตรฐานเกต', parentSuffix: 'general' },
    { suffix: 'raid_data_systems', nameTh: 'วิศวกรรมข้อมูลและซอฟต์แวร์จำลองภารกิจฮันเตอร์', descTh: 'พัฒนาระบบวิเคราะห์บันทึกภารกิจและประเมินประสิทธิภาพทีม', parentSuffix: 'detection_radar' },
    { suffix: 'smart_city_defense', nameTh: 'ระบบโครงสร้างพื้นฐานเมืองอัจฉริยะต้านภัยมิติ', descTh: 'บูรณาการระบบเตือนภัยและแนวกั้นอัตโนมัติทั่วเขตมหานคร', parentSuffix: 'containment_barriers' }
  ],
  HUNTER_DIMENSIONAL_MATERIALS: [
    { suffix: 'general', nameTh: 'การคัดแยกและตรวจสอบความบริสุทธิ์หินเวท', descTh: 'การวัดเกรดผลึกมานาและการจัดเก็บวัตถุดิบจากเกต', isRoot: true },
    { suffix: 'monster_biomaterials', nameTh: 'การแปรรูปหนัง กระดูก และวัสดุชีวภาพมอนสเตอร์', descTh: 'รักษาสภาพความยืดหยุ่นและความทนทานของวัสดุชีวภาพต่างมิติ', parentSuffix: 'general' },
    { suffix: 'aether_metallurgy', nameTh: 'โลหะวิทยาต่างมิติและการหลอมโลหะผสมนำมานา', descTh: 'พัฒนาอัลลอยด์ที่ส่งผ่านพลังของฮันเตอร์ได้โดยไม่เสื่อมสภาพ', parentSuffix: 'general' },
    { suffix: 'high_density_refining', nameTh: 'การสกัดผลึกพลังงานความหนาแน่นสูงระดับ A-S', descTh: 'ควบคุมกระบวนการกลั่นแกนเวทระดับสูงอย่างปลอดภัย', parentSuffix: 'aether_metallurgy' },
    { suffix: 'synthetic_mana_composites', nameTh: 'การสังเคราะห์วัสดุคอมโพสิตอีเธอร์ยุคใหม่', descTh: 'สร้างวัสดุทดแทนคุณภาพสูงสำหรับอุตสาหกรรมยุทธภัณฑ์และพลเรือน', parentSuffix: 'high_density_refining' }
  ],
  HUNTER_EQUIPMENT: [
    { suffix: 'general', nameTh: 'การผลิตและซ่อมบำรุงอุปกรณ์ฮันเตอร์มาตรฐาน', descTh: 'การขึ้นรูปอาวุธและชุดป้องกันสำหรับฮันเตอร์ระดับต้น', isRoot: true },
    { suffix: 'mana_conductive_weapons', nameTh: 'การสร้างอาวุธส่งผ่านคลื่นพลังเฉพาะทาง', descTh: 'ปรับจูนโครงสร้างอาวุธให้เข้ากับความถี่มานาของผู้ใช้', parentSuffix: 'general' },
    { suffix: 'tactical_exo_armor', nameTh: 'การออกแบบชุดเกราะยุทธวิธีและอุปกรณ์พยุงกำลัง', descTh: 'สร้างชุดป้องกันน้ำหนักเบาที่ทนทานต่อกรงเล็บและเวทมอนสเตอร์', parentSuffix: 'general' },
    { suffix: 'support_field_kits', nameTh: 'การพัฒนาอุปกรณ์สนับสนุนและเครื่องมือยังชีพในเกต', descTh: 'ผลิตชุดอุปกรณ์กู้ภัย เครื่องกรองอากาศมิติ และกระเป๋าสัมภาระนิรภัย', parentSuffix: 'tactical_exo_armor' },
    { suffix: 'custom_signature_armory', nameTh: 'การสร้างยุทธภัณฑ์สั่งทำระดับมาสเตอร์พีซ', descTh: 'ออกแบบอาวุธประจำตัวระดับสูงที่ได้รับการยอมรับในวงการกิลด์', parentSuffix: 'mana_conductive_weapons' }
  ],
  HUNTER_GUILD_ADMINISTRATION: [
    { suffix: 'general', nameTh: 'การประสานงานกิลด์และงานทะเบียนฮันเตอร์', descTh: 'การจัดการเอกสารใบอนุญาตและตารางปฏิบัติงานทีมเรด', isRoot: true },
    { suffix: 'concession_bidding', nameTh: 'การบริหารสัมปทานเกตและสัญญาผลประโยชน์', descTh: 'ประเมินความคุ้มค่าในการประมูลสิทธิ์เข้าเคลียร์เกตและแบ่งปันผลตอบแทน', parentSuffix: 'general' },
    { suffix: 'talent_scouting', nameTh: 'การสรรหาและพัฒนาบุคลากรผู้ตื่นพลัง', descTh: 'ดูแลสัญญาจ้างฮันเตอร์และจัดโปรแกรมฝึกซ้อมภายในกิลด์', parentSuffix: 'general' },
    { suffix: 'regulatory_compliance', nameTh: 'การตรวจสอบมาตรฐานและบังคับใช้กฎสมาคมฮันเตอร์', descTh: 'กำกับดูแลความปลอดภัยและป้องกันการใช้อำนาจเกินขอบเขต', parentSuffix: 'concession_bidding' },
    { suffix: 'guild_federation_exec', nameTh: 'การบริหารยุทธศาสตร์กิลด์ใหญ่และความร่วมมือระดับชาติ', descTh: 'บริหารองค์กรฮันเตอร์ขนาดใหญ่และประสานงานกับภาครัฐ', parentSuffix: 'regulatory_compliance' }
  ],
  HUNTER_GATE_SAFETY: [
    { suffix: 'general', nameTh: 'การประเมินความเสี่ยงหน้าเกตและการอพยพพื้นฐาน', descTh: 'การตรวจสอบเขตปลอดภัยและการจัดระเบียบพื้นที่รอบรอยแยก', isRoot: true },
    { suffix: 'raid_safety_audit', nameTh: 'การตรวจสอบมาตรฐานความปลอดภัยก่อนเข้าเกต', descTh: 'ตรวจความพร้อมของทีมและอุปกรณ์เพื่อลดอัตราการบาดเจ็บ', parentSuffix: 'general' },
    { suffix: 'disaster_triage_rescue', nameTh: 'ปฏิบัติการกู้ภัยฉุกเฉินและการแพทย์บรรเทาภัยเกต', descTh: 'เข้าช่วยเหลือผู้ติดค้างและปฐมพยาบาลในพื้นที่เกิดเหตุ', parentSuffix: 'general' },
    { suffix: 'perimeter_defense_ops', nameTh: 'การวางแนวป้องกันและควบคุมพื้นที่เมื่อเกตปะทุ', descTh: 'ประสานหน่วยป้องกันเมืองเพื่อสกัดกั้นมอนสเตอร์ไม่ให้เข้าสู่เขตชุมชน', parentSuffix: 'disaster_triage_rescue' },
    { suffix: 'national_crisis_command', nameTh: 'การบัญชาการศูนย์รับมือวิกฤตดันเจี้ยนเบรก', descTh: 'บริหารแผนฉุกเฉินระดับมหานครและบูรณาการทุกหน่วยงานกู้ภัย', parentSuffix: 'perimeter_defense_ops' }
  ],
  HUNTER_AWAKENING_RESEARCH: [
    { suffix: 'general', nameTh: 'การตรวจวัดและบันทึกข้อมูลการตื่นพลังพื้นฐาน', descTh: 'การประเมินประเภทพลังและระดับความเสถียรของมานาในร่างกาย', isRoot: true },
    { suffix: 'mana_physiology', nameTh: 'สรีรวิทยาอีเธอร์และผลกระทบต่อร่างกายมนุษย์', descTh: 'ศึกษากลไกการปรับตัวของเซลล์และระบบประสาทของผู้ตื่นพลัง', parentSuffix: 'general' },
    { suffix: 'dimensional_trauma_care', nameTh: 'เวชศาสตร์การรักษาบาดแผลและพิษจากพลังงานต่างมิติ', descTh: 'พัฒนาโปรโตคอลการรักษาผู้บาดเจ็บจากการปะทะในเกต', parentSuffix: 'general' },
    { suffix: 'ability_stabilization', nameTh: 'การบำบัดภาวะมานาแปรปรวนและการฝึกควบคุมพลัง', descTh: 'ช่วยให้ผู้ตื่นพลังใหม่ควบคุมความสามารถได้อย่างปลอดภัย', parentSuffix: 'mana_physiology' },
    { suffix: 'advanced_aether_medicine', nameTh: 'นวัตกรรมเวชภัณฑ์และเทคโนโลยีฟื้นฟูยุคหลังเกต', descTh: 'วิจัยยารักษาและวิธีฟื้นฟูสมรรถภาพระดับแนวหน้าของประเทศ', parentSuffix: 'dimensional_trauma_care' }
  ],
  HUNTER_POST_GATE_INDUSTRY: [
    { suffix: 'general', nameTh: 'การค้าวัสดุเกตและบริการสนับสนุนพื้นฐาน', descTh: 'การซื้อขายหินเวทและจัดหาเสบียงให้ทีมปฏิบัติการ', isRoot: true },
    { suffix: 'core_supply_logistics', nameTh: 'การบริหารห่วงโซ่อุปทานและคลังผลึกพลังงาน', descTh: 'เชื่อมโยงการขนส่งหินเวทจากหน้าเกตสู่โรงงานแปรรูป', parentSuffix: 'general' },
    { suffix: 'gate_insurance_finance', nameTh: 'การประเมินมูลค่าสินทรัพย์และกองทุนประกันภัยภารกิจ', descTh: 'บริหารความเสี่ยงทางการเงินสำหรับกิลด์และครอบครัวผู้ปฏิบัติงาน', parentSuffix: 'general' },
    { suffix: 'industrial_byproduct_mfg', nameTh: 'อุตสาหกรรมการผลิตสินค้าพลเรือนจากวัสดุต่างมิติ', descTh: 'แปรรูปวัสดุเกตเป็นเครื่องใช้และวัสดุก่อสร้างในชีวิตประจำวัน', parentSuffix: 'core_supply_logistics' },
    { suffix: 'conglomerate_governance', nameTh: 'การบริหารเครือข่ายกลุ่มทุนพลังงานและอุตสาหกรรมยุคเกต', descTh: 'สร้างงานระดับมหภาคและขับเคลื่อนเศรษฐกิจยุคหลัง First Gate', parentSuffix: 'industrial_byproduct_mfg' }
  ]
};

export const SPECIALIZATION_NODES_180: SpecializationNodeDefinition2[] = (() => {
  const nodes: SpecializationNodeDefinition2[] = [];
  const allFamilies = Object.keys(SPECIALIZATION_BRANCHES_BY_FAMILY) as OccupationFamilyId2[];

  for (const familyId of allFamilies) {
    const meta = OCCUPATION_FAMILY_METADATA_33[familyId];
    const branches = SPECIALIZATION_BRANCHES_BY_FAMILY[familyId];
    for (let idx = 0; idx < branches.length; idx++) {
      const b = branches[idx];
      const specId = `spec_${familyId.toLowerCase()}_${b.suffix}`;
      const parentId = b.parentSuffix ? `spec_${familyId.toLowerCase()}_${b.parentSuffix}` : undefined;
      const tierDepth = b.isRoot ? 0 : b.parentSuffix === 'general' || b.parentSuffix === 'assault' ? 1 : 2;
      const siblingIds = branches
        .filter((other) => other.suffix !== b.suffix)
        .map((other) => `spec_${familyId.toLowerCase()}_${other.suffix}`);

      const reqMastery = tierDepth === 0 ? 10 : tierDepth === 1 ? 30 : 52;
      const reqExp = tierDepth === 0 ? 3 : tierDepth === 1 ? 12 : 24;
      const costMoney = tierDepth === 0 ? 40 : tierDepth === 1 ? 120 : 240;
      const qualBonus = 8 + tierDepth * 7;
      const effBonus = 6 + tierDepth * 6;
      const authBonus = tierDepth * 5;

      nodes.push({
        specializationId: specId,
        nodeId: specId,
        nameTh: b.nameTh,
        titleTh: b.nameTh,
        descriptionTh: b.descTh,
        careerFamilyId: familyId,
        familyId,
        worldScope: meta.worldScope,
        parentSpecializationId: parentId,
        parentNodeId: parentId,
        tier: (tierDepth + 1) as 1 | 2 | 3,
        requiredMastery: reqMastery,
        requiredExperienceMonths: reqExp,
        requiredQualificationIds: [],
        requiresPostFirstGate: Boolean(meta.requiresPostFirstGate),
        unlockCostMoney: costMoney,
        qualityBonusPct: qualBonus,
        efficiencyBonusPct: effBonus,
        authorityBonus: authBonus,
        requirements: {
          minFamilyMastery: reqMastery,
          minWorkExperienceMonths: reqExp,
          requiresPostFirstGate: meta.requiresPostFirstGate,
          requiresAwakened: familyId === 'HUNTER_OPERATIONS' ? true : undefined,
          resourceCostMoney: costMoney,
          timeCommitmentMonths: tierDepth === 0 ? 2 : tierDepth === 1 ? 4 : 6
        },
        relatedSkillIds: [familyId.toLowerCase(), b.suffix],
        practiceActivitiesTh: [
          `ฝึกปฏิบัติเฉพาะทางด้าน${b.nameTh}`,
          `ดำเนินโครงการในสาย${meta.nameTh}`
        ],
        projectTypes: [`proj_${familyId.toLowerCase()}`],
        progressCriteria: {
          requiredPracticeCycles: tierDepth === 0 ? 2 : tierDepth === 1 ? 4 : 6,
          minProjectCount: tierDepth >= 2 ? 1 : 0
        },
        unlockEffects: {
          qualityBonusPct: qualBonus,
          efficiencyBonusPct: effBonus,
          authorityBonus: authBonus,
          unlockedProjectTemplateIds: [`proj_tpl_${familyId.toLowerCase()}_01`],
          unlockedInnovationDomainTag: `${familyId}::${b.suffix}`
        },
        restrictions: meta.requiresPostFirstGate ? ['ต้องอยู่ในยุคหลังเหตุการณ์ First Gate'] : [],
        relatedSpecializations: siblingIds.slice(0, 3)
      });
    }
  }
  return nodes;
})();

// =========================================================================
// 5. 90 PROFESSIONAL PROJECT TEMPLATES (30 Common, 30 Isekai, 30 Hunter)
// =========================================================================
export const PROFESSIONAL_PROJECT_TEMPLATES_90: ProfessionalProjectTemplate2[] = (() => {
  const templates: ProfessionalProjectTemplate2[] = [];
  const allFamilies = Object.keys(OCCUPATION_FAMILY_METADATA_33) as OccupationFamilyId2[];

  // Create comprehensive project templates across all 33 families reaching exactly 90 templates (30 Common, 30 Isekai, 30 Hunter)
  const commonFamilies = allFamilies.filter((f) => OCCUPATION_FAMILY_METADATA_33[f].worldScope === 'common');
  const isekaiFamilies = allFamilies.filter((f) => OCCUPATION_FAMILY_METADATA_33[f].worldScope === 'isekai');
  const hunterFamilies = allFamilies.filter((f) => OCCUPATION_FAMILY_METADATA_33[f].worldScope === 'hunter');

  const buildTemplateForFamily = (
    familyId: OccupationFamilyId2,
    seqInWorld: number,
    variantIdx: number
  ): ProfessionalProjectTemplate2 => {
    const meta = OCCUPATION_FAMILY_METADATA_33[familyId];
    const worldTag = meta.worldScope === 'common' ? 'com' : meta.worldScope === 'isekai' ? 'isk' : 'hun';
    const projectTypeId = `proj_tpl_${worldTag}_${String(seqInWorld).padStart(2, '0')}_${familyId.toLowerCase()}_v${variantIdx + 1}`;

    const variantThemes = [
      {
        titlePrefix: 'โครงการพัฒนาและวิจัยมาตรฐาน',
        category: (meta.defaultLoopType === 'RESEARCH_LOOP'
          ? 'RESEARCH_PAPER'
          : meta.defaultLoopType === 'CRAFTING_LOOP'
          ? 'CRAFTED_PRODUCT'
          : meta.defaultLoopType === 'EDUCATION_LOOP'
          ? 'CURRICULUM_OR_TEACHING'
          : meta.defaultLoopType === 'HUNTER_LOOP'
          ? 'COMPLETED_MISSION'
          : meta.defaultLoopType === 'COMMERCE_LOOP'
          ? 'ENTERPRISE_MILESTONE'
          : 'PUBLIC_PROJECT') as ProfessionalProjectTemplate2['outputDefinitions']['portfolioCategory'],
        minMastery: 15,
        budget: 120,
        months: 4,
        workUnits: 40,
        repGain: 8,
        royalty: 180
      },
      {
        titlePrefix: 'โครงการสร้างสรรค์ผลงานและนวัตกรรมประยุกต์',
        category: (meta.defaultLoopType === 'CRAFTING_LOOP'
          ? 'CRAFTED_PRODUCT'
          : meta.defaultLoopType === 'ARTS_CULTURE_LOOP'
          ? 'ARTISTIC_WORK'
          : meta.defaultLoopType === 'EDUCATION_LOOP'
          ? 'TEXTBOOK_OR_MANUAL'
          : 'INVENTION_OR_TECH') as ProfessionalProjectTemplate2['outputDefinitions']['portfolioCategory'],
        minMastery: 32,
        budget: 240,
        months: 6,
        workUnits: 65,
        repGain: 14,
        royalty: 360
      },
      {
        titlePrefix: 'โครงการบุกเบิกระดับสถาบันและวางรากฐานวงการ',
        category: (meta.defaultLoopType === 'ADMINISTRATION_LOOP'
          ? 'PUBLIC_PROJECT'
          : meta.defaultLoopType === 'COMMERCE_LOOP'
          ? 'ENTERPRISE_MILESTONE'
          : 'INNOVATION_BREAKTHROUGH') as ProfessionalProjectTemplate2['outputDefinitions']['portfolioCategory'],
        minMastery: 50,
        budget: 420,
        months: 8,
        workUnits: 90,
        repGain: 22,
        royalty: 640
      }
    ];
    const vt = variantThemes[variantIdx % variantThemes.length];

    return {
      projectTypeId,
      templateId: projectTypeId,
      titleTh: `${vt.titlePrefix}ด้าน${meta.nameTh}`,
      descriptionTh: `ดำเนินงานตามขั้นตอนของ ${meta.nameTh} เพื่อสร้างผลงานที่ตรวจสอบได้จริงในวงการ`,
      worldScope: meta.worldScope,
      careerFamilyId: familyId,
      familyId,
      gameplayLoopType: meta.defaultLoopType,
      loopType: meta.defaultLoopType,
      requiredMastery: vt.minMastery,
      requiredQualificationIds: [],
      requiresPostFirstGate: Boolean(meta.requiresPostFirstGate),
      requiredBudgetMoney: vt.budget,
      budgetRequired: vt.budget,
      estimatedMonths: vt.months,
      expectedDurationMonths: vt.months,
      requiredWorkUnits: vt.workUnits,
      outputPortfolioCategory: vt.category,
      portfolioArtifactType: vt.category as any,
      baseImpactScore: 55 + variantIdx * 12,
      outputItemNameTh: `ผลงาน${meta.nameTh} ระดับที่ ${variantIdx + 1}`,
      baseRoyaltyOrRewardMoney: vt.royalty,
      reputationGain: vt.repGain,
      producesEquipmentItem: meta.defaultLoopType === 'CRAFTING_LOOP',
      producesKnowledgeRecord:
        meta.defaultLoopType === 'RESEARCH_LOOP' || meta.defaultLoopType === 'EDUCATION_LOOP',
      careerRequirements: {
        minAgeMonths: 180,
        minMastery: vt.minMastery,
        requiresPostFirstGate: meta.requiresPostFirstGate
      },
      skillRequirements: [familyId.toLowerCase()],
      resourceRequirements: {
        budgetMoney: vt.budget,
        materialResourceId:
          meta.defaultLoopType === 'CRAFTING_LOOP'
            ? meta.worldScope === 'isekai'
              ? 'res_mana_ore'
              : 'res_iron'
            : undefined,
        materialQuantity: meta.defaultLoopType === 'CRAFTING_LOOP' ? 2 + variantIdx : undefined
      },
      requiredParticipants: variantIdx >= 2 ? 2 : 1,
      durationModel: {
        targetMonths: vt.months,
        requiredWorkUnits: vt.workUnits
      },
      progressRulesTh: 'ความก้าวหน้าเกิดจากการทำกิจกรรมในสายอาชีพ การใช้ทรัพยากรจริง และเวลาที่จัดสรรเท่านั้น',
      riskModel: {
        riskLevel: meta.defaultLoopType === 'HUNTER_LOOP' ? 'HIGH' : variantIdx === 2 ? 'MODERATE' : 'LOW',
        failureOutcomeTh: 'ผลงานไม่ผ่านเกณฑ์การตรวจสอบหรือต้องปรับปรุงการทดลองเพิ่มเติม'
      },
      outputDefinitions: {
        portfolioCategory: vt.category,
        outputNameTh: `ผลงาน${meta.nameTh} ระดับที่ ${variantIdx + 1}`,
        createsItemOrBlueprint: meta.defaultLoopType === 'CRAFTING_LOOP' || meta.defaultLoopType === 'ENGINEERING_LOOP',
        createsKnowledgeRecord: meta.defaultLoopType === 'RESEARCH_LOOP' || meta.defaultLoopType === 'EDUCATION_LOOP',
        createsCurriculumOrPolicy: meta.defaultLoopType === 'EDUCATION_LOOP' || meta.defaultLoopType === 'ADMINISTRATION_LOOP',
        reputationDomain: meta.defaultReputationScope,
        reputationGain: vt.repGain,
        royaltyOrValueMoney: vt.royalty
      },
      completionConditionsTh: `สะสมหน่วยการทำงานครบ ${vt.workUnits} หน่วย และผ่านการประเมินคุณภาพผลงาน`
    };
  };

  // 30 Common
  for (let i = 0; i < 30; i++) {
    const fam = commonFamilies[i % commonFamilies.length];
    const vIdx = Math.floor(i / commonFamilies.length);
    templates.push(buildTemplateForFamily(fam, i + 1, vIdx));
  }
  // 30 Isekai
  for (let i = 0; i < 30; i++) {
    const fam = isekaiFamilies[i % isekaiFamilies.length];
    const vIdx = Math.floor(i / isekaiFamilies.length);
    templates.push(buildTemplateForFamily(fam, i + 1, vIdx));
  }
  // 30 Hunter
  for (let i = 0; i < 30; i++) {
    const fam = hunterFamilies[i % hunterFamilies.length];
    const vIdx = Math.floor(i / hunterFamilies.length);
    templates.push(buildTemplateForFamily(fam, i + 1, vIdx));
  }

  return templates;
})();

// =========================================================================
// 6. 120 PROFESSIONAL ACTION BLUEPRINTS (Section 7 & Section 48)
// =========================================================================
export const PROFESSIONAL_ACTION_BLUEPRINTS_120: ProfessionalActionBlueprint2[] = (() => {
  const actions: ProfessionalActionBlueprint2[] = [];
  const allFamilies = Object.keys(OCCUPATION_FAMILY_METADATA_33) as OccupationFamilyId2[];

  let seq = 1;
  for (const familyId of allFamilies) {
    const meta = OCCUPATION_FAMILY_METADATA_33[familyId];
    const stages = LOOP_STAGE_LABELS_TH[meta.defaultLoopType];
    // 3 or 4 action blueprints per family across the 33 families -> exactly 120 blueprints
    const countForFamily = seq <= 21 * 4 ? 4 : 3; // 21*4 = 84 + 12*3 = 36 -> 84 + 36 = 120!
    const famIndex = allFamilies.indexOf(familyId);
    const numToCreate = famIndex < 21 ? 4 : 3;

    for (let s = 0; s < numToCreate; s++) {
      const stageIdx = Math.min(stages.length - 1, Math.floor((s * stages.length) / numToCreate));
      const stageLabel = stages[stageIdx];
      const actionId = `prof_act_${String(seq).padStart(3, '0')}_${familyId.toLowerCase()}_s${stageIdx + 1}`;
      const requiredFocuses: MonthlyFocusType[] =
        meta.defaultLoopType === 'RESEARCH_LOOP' || meta.defaultLoopType === 'EDUCATION_LOOP'
          ? ['study', 'work', 'power']
          : meta.defaultLoopType === 'HUNTER_LOOP'
          ? ['adventure', 'work', 'physical', 'power']
          : ['work', 'study', 'social'];

      actions.push({
        actionBlueprintId: actionId,
        actionId,
        careerFamilyId: familyId,
        familyId,
        gameplayLoopType: meta.defaultLoopType,
        loopType: meta.defaultLoopType,
        loopStageIndex: stageIdx,
        stageIndex: stageIdx,
        stageNameTh: stageLabel,
        actionTitleTh: `${stageLabel} — สาย${meta.nameTh}`,
        titleTh: `${stageLabel} — สาย${meta.nameTh}`,
        descriptionTh: `ปฏิบัติกิจกรรมวิชาชีพขั้นตอน "${stageLabel}" ในสาย${meta.nameTh}`,
        worldScope: meta.worldScope,
        requiredFocuses,
        resourceCostMoney: s === 0 ? 0 : s * 15,
        costMoney: s === 0 ? 0 : s * 15,
        moneyCost: s === 0 ? 0 : s * 15,
        masteryGain: 2 + s,
        experienceMonthsGain: 1,
        projectProgressGain: 12 + s * 4,
        projectWorkUnitsGain: 12 + s * 4,
        primaryPerformanceDimension: meta.primaryPerformanceDimension,
        performanceDimension: meta.primaryPerformanceDimension
      });
      seq += 1;
    }
  }
  return actions;
})();

// =========================================================================
// 7. 60 CROSS-PROFESSION INNOVATION PATHS (Section 36 & Section 48)
// =========================================================================
interface InnovationSeed {
  id: string;
  titleTh: string;
  descriptionTh: string;
  worldScope: WorldType | 'common';
  primaryFamilyId: OccupationFamilyId2;
  secondaryFamilyId: OccupationFamilyId2;
  minPrimaryMastery: number;
  minSecondaryMastery: number;
  cost: number;
  months: number;
  requiresPostFirstGate?: boolean;
  outputType: CrossProfessionInnovationPath2['outputType'];
  outputNameTh: string;
  effectTh: string;
}

const CORE_INNOVATION_SEEDS: InnovationSeed[] = [
  // Key canonical combinations from Section 36 + complete 60 paths (20 Common, 20 Isekai, 20 Hunter)
  {
    id: 'innov_com_01_edu_research_curriculum',
    titleTh: 'การบูรณาการงานวิจัยสู่หลักสูตรการเรียนรู้สมัยใหม่',
    descriptionTh: 'ผสานองค์ความรู้จากการวิจัยวิชาการเข้ากับศาสตร์การสอนเพื่อสร้างหลักสูตรต้นแบบ',
    worldScope: 'common',
    primaryFamilyId: 'COMMON_EDUCATION',
    secondaryFamilyId: 'COMMON_RESEARCH',
    minPrimaryMastery: 30,
    minSecondaryMastery: 25,
    cost: 180,
    months: 4,
    outputType: 'CURRICULUM',
    outputNameTh: 'หลักสูตรการสอนฐานวิจัยบูรณาการ (Research-Based Curriculum)',
    effectTh: 'เพิ่มประสิทธิภาพการถ่ายทอดความรู้ให้ลูกศิษย์และสถาบันการศึกษา +18%'
  },
  {
    id: 'innov_com_02_commerce_mfg_supply_chain',
    titleTh: 'การพัฒนาระบบห่วงโซ่อุปทานเชื่อมการผลิตและการค้า',
    descriptionTh: 'ผสานความเชี่ยวชาญด้านงานช่างการผลิตเข้ากับการบริหารพาณิชย์เพื่อลดต้นทุนสูญเปล่า',
    worldScope: 'common',
    primaryFamilyId: 'COMMON_COMMERCE',
    secondaryFamilyId: 'COMMON_CRAFTSMANSHIP',
    minPrimaryMastery: 30,
    minSecondaryMastery: 25,
    cost: 220,
    months: 5,
    outputType: 'IMPROVED_METHOD',
    outputNameTh: 'ระบบจัดการห่วงโซ่อุปทานและการผลิตแบบครบวงจร',
    effectTh: 'ลดต้นทุนการผลิตของกิจการและเพิ่มอัตรากำไรจากการค้า +15%'
  },
  {
    id: 'innov_isk_01_magic_craft_equipment',
    titleTh: 'การวิจัยและพัฒนาอุปกรณ์เวทมนตร์เฉพาะทาง (Magical Equipment Research)',
    descriptionTh: 'ผสานทฤษฎีเวทมนตร์เข้ากับงานช่างฝีมือเพื่อสร้างพิมพ์เขียวศาสตราและเครื่องมือเวท',
    worldScope: 'isekai',
    primaryFamilyId: 'ISEKAI_MAGIC',
    secondaryFamilyId: 'ISEKAI_MAGICAL_CRAFTSMANSHIP',
    minPrimaryMastery: 32,
    minSecondaryMastery: 28,
    cost: 260,
    months: 5,
    outputType: 'BLUEPRINT',
    outputNameTh: 'พิมพ์เขียวอุปกรณ์ส่งผ่านวงจรมานาประสิทธิภาพสูง',
    effectTh: 'ปลดล็อกการสร้างศาสตราเวทคุณภาพสูงและเพิ่มคุณภาพชิ้นงาน +20%'
  },
  {
    id: 'innov_isk_02_herbal_healing_medicine',
    titleTh: 'การพัฒนาตำรับโอสถเวทและเวชภัณฑ์วิหาร (Medicine Development)',
    descriptionTh: 'ผสานความรู้สมุนไพรแปรธาตุเข้ากับเวทมนตร์เยียวยาเพื่อสร้างตำรับยาฟื้นฟูรูปแบบใหม่',
    worldScope: 'isekai',
    primaryFamilyId: 'ISEKAI_ALCHEMY',
    secondaryFamilyId: 'ISEKAI_HEALING_ARTS',
    minPrimaryMastery: 30,
    minSecondaryMastery: 28,
    cost: 240,
    months: 5,
    outputType: 'PRODUCT_DEFINITION',
    outputNameTh: 'ตำรับโอสถฟื้นฟูชีพจรมานาและสมานแผลบริสุทธิ์',
    effectTh: 'สร้างโอสถฟื้นฟูคุณภาพสูงและเพิ่มชื่อเสียงวงการแพทย์/แปรธาตุ'
  },
  {
    id: 'innov_hun_01_gate_eng_detection_tech',
    titleTh: 'การพัฒนาเทคโนโลยีตรวจจับคลื่นรอยแยกมิติ (Detection Technology)',
    descriptionTh: 'ผสานงานวิจัยอนุภาคเกตเข้ากับวิศวกรรมอุปกรณ์เพื่อสร้างเรดาร์เตือนภัยล่วงหน้า',
    worldScope: 'hunter',
    primaryFamilyId: 'HUNTER_GATE_RESEARCH',
    secondaryFamilyId: 'HUNTER_GATE_ENGINEERING',
    minPrimaryMastery: 32,
    minSecondaryMastery: 28,
    cost: 300,
    months: 5,
    requiresPostFirstGate: true,
    outputType: 'TECHNOLOGY_RECORD',
    outputNameTh: 'ระบบเรดาร์ตรวจจับความผันผวนอีเธอร์และเตือนภัยเกต',
    effectTh: 'เพิ่มความปลอดภัยในการปฏิบัติงานหน้าเกตและบันทึกความก้าวหน้าเทคโนโลยีของโลก'
  },
  {
    id: 'innov_hun_02_data_mission_planning',
    titleTh: 'การพัฒนาระเบียบวิธีวางแผนภารกิจจากฐานข้อมูลเรด (Improved Planning Method)',
    descriptionTh: 'ผสานการวิเคราะห์ข้อมูลเข้ากับบันทึกภารกิจฮันเตอร์เพื่อลดความเสี่ยงของทีมสำรวจ',
    worldScope: 'hunter',
    primaryFamilyId: 'HUNTER_SUPPORT',
    secondaryFamilyId: 'HUNTER_OPERATIONS',
    minPrimaryMastery: 28,
    minSecondaryMastery: 25,
    cost: 240,
    months: 4,
    requiresPostFirstGate: true,
    outputType: 'IMPROVED_METHOD',
    outputNameTh: 'โปรโตคอลวิเคราะห์ความเข้ากันได้ของปาร์ตี้และเส้นทางถอนตัว',
    effectTh: 'ลดความเสี่ยงบาดเจ็บของทีมเรดและเพิ่มอัตราความสำเร็จของภารกิจ'
  }
];

export const CROSS_PROFESSION_INNOVATION_PATHS_60: CrossProfessionInnovationPath2[] = (() => {
  const paths: CrossProfessionInnovationPath2[] = CORE_INNOVATION_SEEDS.map((s) => ({
    innovationPathId: s.id,
    titleTh: s.titleTh,
    descriptionTh: s.descriptionTh,
    worldScope: s.worldScope,
    primaryFamilyId: s.primaryFamilyId,
    secondaryFamilyId: s.secondaryFamilyId,
    requiredPrimaryMastery: s.minPrimaryMastery,
    requiredSecondaryMastery: s.minSecondaryMastery,
    requiredSkillIds: [s.primaryFamilyId.toLowerCase(), s.secondaryFamilyId.toLowerCase()],
    requiresPostFirstGate: s.requiresPostFirstGate,
    materialCostMoney: s.cost,
    testingDurationMonths: s.months,
    outputType: s.outputType,
    outputNameTh: s.outputNameTh,
    outputEffectSummaryTh: s.effectTh
  }));

  const commonFams = (Object.keys(OCCUPATION_FAMILY_METADATA_33) as OccupationFamilyId2[]).filter(
    (f) => OCCUPATION_FAMILY_METADATA_33[f].worldScope === 'common'
  );
  const isekaiFams = (Object.keys(OCCUPATION_FAMILY_METADATA_33) as OccupationFamilyId2[]).filter(
    (f) => OCCUPATION_FAMILY_METADATA_33[f].worldScope === 'isekai'
  );
  const hunterFams = (Object.keys(OCCUPATION_FAMILY_METADATA_33) as OccupationFamilyId2[]).filter(
    (f) => OCCUPATION_FAMILY_METADATA_33[f].worldScope === 'hunter'
  );

  const outputTypes: CrossProfessionInnovationPath2['outputType'][] = [
    'NEW_KNOWLEDGE',
    'IMPROVED_METHOD',
    'BLUEPRINT',
    'PRODUCT_DEFINITION',
    'TECHNOLOGY_RECORD',
    'CURRICULUM'
  ];

  // Fill to 20 Common, 20 Isekai, 20 Hunter (total 60)
  for (let i = 3; i <= 20; i++) {
    const f1 = commonFams[(i - 1) % commonFams.length];
    const f2 = commonFams[(i + 2) % commonFams.length];
    const m1 = OCCUPATION_FAMILY_METADATA_33[f1];
    const m2 = OCCUPATION_FAMILY_METADATA_33[f2];
    const outType = outputTypes[i % outputTypes.length];
    paths.push({
      innovationPathId: `innov_com_${String(i).padStart(2, '0')}_${f1.toLowerCase()}_${f2.toLowerCase()}`,
      titleTh: `นวัตกรรมบูรณาการ${m1.nameTh}และ${m2.nameTh}`,
      descriptionTh: `เชื่อมโยงทักษะจากสาย${m1.nameTh}เข้ากับ${m2.nameTh}เพื่อสร้างแนวทางปฏิบัติและผลงานใหม่`,
      worldScope: 'common',
      primaryFamilyId: f1,
      secondaryFamilyId: f2,
      requiredPrimaryMastery: 28 + (i % 4) * 5,
      requiredSecondaryMastery: 22 + (i % 3) * 5,
      requiredSkillIds: [f1.toLowerCase(), f2.toLowerCase()],
      materialCostMoney: 160 + (i % 5) * 30,
      testingDurationMonths: 4 + (i % 3),
      outputType: outType,
      outputNameTh: `ผลงานนวัตกรรม${m1.nameTh}-${m2.nameTh} #${i}`,
      outputEffectSummaryTh: `ยกระดับคุณภาพงานในสาย${m1.nameTh}และ${m2.nameTh}อย่างเป็นรูปธรรม`
    });
  }

  for (let i = 3; i <= 20; i++) {
    const f1 = isekaiFams[(i - 1) % isekaiFams.length];
    const f2 = isekaiFams[(i + 3) % isekaiFams.length];
    const m1 = OCCUPATION_FAMILY_METADATA_33[f1];
    const m2 = OCCUPATION_FAMILY_METADATA_33[f2];
    const outType = outputTypes[(i + 1) % outputTypes.length];
    paths.push({
      innovationPathId: `innov_isk_${String(i).padStart(2, '0')}_${f1.toLowerCase()}_${f2.toLowerCase()}`,
      titleTh: `การค้นคว้าศาสตร์ผสมผสาน${m1.nameTh}และ${m2.nameTh}`,
      descriptionTh: `ประยุกต์องค์ความรู้${m1.nameTh}ร่วมกับ${m2.nameTh}เพื่อสร้างศาสตร์และแบบแปลนใหม่ในโลกต่างมิติ`,
      worldScope: 'isekai',
      primaryFamilyId: f1,
      secondaryFamilyId: f2,
      requiredPrimaryMastery: 30 + (i % 4) * 5,
      requiredSecondaryMastery: 24 + (i % 3) * 5,
      requiredSkillIds: [f1.toLowerCase(), f2.toLowerCase()],
      materialCostMoney: 200 + (i % 5) * 35,
      testingDurationMonths: 4 + (i % 3),
      outputType: outType,
      outputNameTh: `ต้นแบบศาสตร์บูรณาการ${m1.nameTh}-${m2.nameTh} #${i}`,
      outputEffectSummaryTh: `สร้างองค์ความรู้และแบบแปลนที่สามารถถ่ายทอดต่อให้สำนักและลูกศิษย์ได้`
    });
  }

  for (let i = 3; i <= 20; i++) {
    const f1 = hunterFams[(i - 1) % hunterFams.length];
    const f2 = hunterFams[(i + 2) % hunterFams.length];
    const m1 = OCCUPATION_FAMILY_METADATA_33[f1];
    const m2 = OCCUPATION_FAMILY_METADATA_33[f2];
    const outType = outputTypes[(i + 2) % outputTypes.length];
    paths.push({
      innovationPathId: `innov_hun_${String(i).padStart(2, '0')}_${f1.toLowerCase()}_${f2.toLowerCase()}`,
      titleTh: `การวิจัยและพัฒนาเทคโนโลยีข้ามสาย${m1.nameTh}และ${m2.nameTh}`,
      descriptionTh: `บูรณาการความเชี่ยวชาญด้าน${m1.nameTh}กับ${m2.nameTh}เพื่อยกระดับความปลอดภัยและอุตสาหกรรมยุคเกต`,
      worldScope: 'hunter',
      primaryFamilyId: f1,
      secondaryFamilyId: f2,
      requiredPrimaryMastery: 30 + (i % 4) * 5,
      requiredSecondaryMastery: 25 + (i % 3) * 5,
      requiredSkillIds: [f1.toLowerCase(), f2.toLowerCase()],
      requiresPostFirstGate: true,
      materialCostMoney: 220 + (i % 5) * 40,
      testingDurationMonths: 4 + (i % 3),
      outputType: outType,
      outputNameTh: `สิทธิบัตรเทคโนโลยี${m1.nameTh}-${m2.nameTh} #${i}`,
      outputEffectSummaryTh: `เพิ่มประสิทธิภาพการปฏิบัติงานและสร้างคุณค่าทางเศรษฐกิจให้วงการยุคหลังเกต`
    });
  }

  return paths.map((p) => ({
    ...p,
    pathId: p.innovationPathId,
    sourceFamilyA: p.primaryFamilyId,
    sourceFamilyB: p.secondaryFamilyId,
    requiredBudgetMoney: p.materialCostMoney,
    materialCost: p.materialCostMoney,
    unlocksBlueprintOrKnowledgeId: `blueprint_${p.innovationPathId}`,
    requiredWorkUnits: p.testingDurationMonths * 20,
    practicalEffectTh: p.outputEffectSummaryTh
  }));
})();

// =========================================================================
// 8. ASSEMBLE 100 CAREER DEFINITIONS & POSITIONS (Sections 4, 6, 11, 14)
// =========================================================================
export const CAREER_DEFINITIONS_100: CareerDefinition2[] = CAREER_SEEDS_100.map((seed) => {
  const canonicalId = seed.id
    .replace(/^car2_com_/, 'car_com_')
    .replace(/^car2_isk_/, 'car_ise_')
    .replace(/^car2_hun_/, 'car_hun_');
  const familyMeta = OCCUPATION_FAMILY_METADATA_33[seed.familyId];
  const familySpecs = SPECIALIZATION_NODES_180.filter((sp) => sp.careerFamilyId === seed.familyId).map(
    (sp) => sp.specializationId
  );
  const familyQuals = QUALIFICATION_DEFINITIONS_80.filter(
    (q) =>
      q.careerFamilyId === seed.familyId &&
      (q.requirements.minAgeMonths <= seed.minAgeMonths + 24)
  ).map((q) => q.definitionId);
  const familyActions = PROFESSIONAL_ACTION_BLUEPRINTS_120.filter(
    (a) => a.careerFamilyId === seed.familyId
  ).map((a) => a.actionBlueprintId);
  const familyProjects = PROFESSIONAL_PROJECT_TEMPLATES_90.filter(
    (p) => p.careerFamilyId === seed.familyId
  ).map((p) => p.projectTypeId);

  const statReqs: CareerDefinition2['statRequirements'] = {};
  if (seed.minInt) statReqs.int = seed.minInt;
  if (seed.minStr) statReqs.str = seed.minStr;
  if (seed.minVit) statReqs.vit = seed.minVit;
  if (seed.minSense) statReqs.sense = seed.minSense;
  if (seed.minMana) statReqs.mana = seed.minMana;
  if (seed.minFame) statReqs.fame = seed.minFame;

  const requiresQualToEnter =
    seed.entryRoutes.includes('PROFESSIONAL_EXAMINATION') ||
    seed.entryRoutes.includes('QUALIFICATION_RECOGNITION') ||
    seed.requiresAwakened;

  const minAge = Math.max(180, seed.minAgeMonths);
  const postGate = Boolean(seed.requiresPostFirstGate ?? familyMeta.requiresPostFirstGate);
  const reqQuals = requiresQualToEnter && familyQuals.length > 0 ? [familyQuals[0]] : [];

  return {
    id: canonicalId,
    careerId: canonicalId,
    version: '11.4.0',
    nameTh: seed.nameTh,
    titleTh: seed.nameTh,
    descriptionTh: seed.descriptionTh,
    worldScope: seed.worldScope,
    familyId: seed.familyId,
    occupationFamilyId: seed.familyId,
    primaryLoopType: familyMeta.defaultLoopType,
    gameplayLoopType: familyMeta.defaultLoopType,
    minAgeMonths: minAge,
    baseMonthlySalary: seed.baseSalary,
    requiresPostFirstGate: postGate,
    requiresAwakening: Boolean(seed.requiresAwakened),
    requiresHunterLicense: Boolean(
      seed.worldScope === 'hunter' &&
        seed.familyId === 'HUNTER_OPERATIONS' &&
        seed.requiresAwakened
    ),
    requiredQualificationIds: reqQuals,
    requiredSkills: {},
    defaultEmployerArchetypeId: seed.requiredInstCat || 'ORGANIZATION',
    eraRequirements: {
      requiresPostFirstGate: postGate,
      minHunterSocialStage: seed.minHunterStage ?? familyMeta.minHunterStage
    },
    ageRequirements: {
      minAgeMonths: minAge, // Strictly >= 15 years (180 months) for adult careers
      allowsYouthPreparationOnly: true
    },
    educationRequirements: {
      requiresBasicEducation: seed.requiresBasicEdu,
      requiredInstitutionCategory: seed.requiredInstCat,
      requiredGraduationOrAlternativeMonths: seed.requiresBasicEdu ? 12 : 0
    },
    qualificationRequirements: reqQuals,
    powerRequirements: {
      requiresAwakened: seed.requiresAwakened,
      requiresUsableAbility: seed.requiresUsableAbility,
      minRank: seed.minRank,
      minMana: seed.minMana
    },
    skillRequirements: [],
    statRequirements: statReqs,
    locationRequirements: [],
    entryRoutes: seed.entryRoutes,
    specializationIds: familySpecs,
    availableActionIds: familyActions,
    progressionGraphId: `prog_graph_${seed.familyId.toLowerCase()}`,
    projectTemplateIds: familyProjects,
    workplaceTypes: seed.entryRoutes.includes('INDEPENDENT_PRACTICE')
      ? ['ORGANIZATION', 'INDEPENDENT', 'BUSINESS']
      : ['ORGANIZATION', 'INSTITUTION', 'GOVERNMENT'],
    incomeModel: {
      baseMonthlySalary: seed.baseSalary,
      performanceBonusWeight: 0.25,
      projectRoyaltyEligible:
        familyMeta.defaultLoopType === 'RESEARCH_LOOP' ||
        familyMeta.defaultLoopType === 'CRAFTING_LOOP' ||
        familyMeta.defaultLoopType === 'ARTS_CULTURE_LOOP' ||
        familyMeta.defaultLoopType === 'ENGINEERING_LOOP',
      independentFeePerCycle: Math.round(seed.baseSalary * 0.85),
      entryOrSwitchCostMoney: seed.switchCost
    },
    riskProfile: {
      riskLevel: seed.riskLevel || 'VERY_LOW',
      primaryHazardTh:
        seed.nonCombatSafe === false
          ? 'ความเสี่ยงจากการปะทะในดันเจี้ยนหรือรอยแยกมิติ'
          : 'ความเสี่ยงด้านภาระงานและผลสัมฤทธิ์ของโครงการ',
      nonCombatSafe: seed.nonCombatSafe ?? true
    },
    reputationScope: familyMeta.defaultReputationScope,
    narrativeTags: [seed.familyId.toLowerCase(), familyMeta.defaultLoopType.toLowerCase()],
    retirementRules: {
      recommendedRetirementAgeMonths: 660, // Age 55
      pensionEligibleAfterMonths: 120, // 10 years tenure
      pensionRatePctOfBase: 45,
      supportsPostRetirementAdvisory: true
    },
    legacyCareerId: seed.legacyCareerId
  };
});

const CAREER_SHORTHAND_ALIAS_MAP: Record<string, string> = {
  car_hun_01_vanguard_striker: 'car_hun_02_assault_vanguard_hunter',
  car_hun_05_raid_control_operator: 'car_hun_15_raid_communications_operator',
  car_hun_06_gate_wave_analyst: 'car_hun_09_gate_signal_analyst',
  car_hun_17_mana_core_physicist: 'car_hun_10_dimensional_energy_researcher',
  car_hun_23_guild_operations_manager: 'car_hun_29_guild_executive_director',
  car_ise_01_spell_theorist: 'car_ise_02_elemental_mage',
  car_ise_05_potion_alchemist: 'car_ise_07_potion_apothecary',
  car_ise_09_runesmith: 'car_ise_13_magic_weaponsmith',
  car_ise_13_field_adventurer: 'car_ise_16_vanguard_adventurer',
  car_com_05_school_teacher: 'car_com_01_school_teacher',
  car_com_08_physician: 'car_com_04_physician',
  car_com_11_civil_engineer: 'car_com_22_civil_engineer',
  car_com_17_business_analyst: 'car_com_19_operations_manager'
};

const QUALIFICATION_SHORTHAND_ALIAS_MAP: Record<string, string> = {
  qual_hun_04_tactical_control_cert: 'qual_hun_10_tactical_planner_cert',
  qual_ise_01_apprentice_mage_seal: 'qual_isk_01_stone_tower_acolyte_sigil',
  qual_ise_02_senior_mage_fellow: 'qual_isk_02_elemental_magic_cert',
  qual_ise_10_adventurer_bronze_tag: 'qual_isk_13_adventurer_bronze_plate',
  qual_com_07_teaching_license: 'qual_com_01_basic_teaching_cert',
  qual_com_09_nursing_care_cert: 'qual_com_07_nursing_care_cert',
  qual_com_10_medical_license: 'qual_com_06_medical_practice_license'
};

export const POSITION_DEFINITIONS_BY_CAREER_ID: Record<string, PositionDefinition2[]> = (() => {
  const map: Record<string, PositionDefinition2[]> = {};
  const tierLabels = [
    { tier: 1 as const, suffixTh: 'ระดับต้น / ผู้ปฏิบัติงาน', mult: 1.0, auth: 15, scope: ['NONE'] as PositionDefinition2['authorityScope'], vac: false, minMas: 0, minExp: 0, minPort: 0 },
    { tier: 2 as const, suffixTh: 'ระดับชำนาญการ', mult: 1.35, auth: 32, scope: ['TEAM_SUPERVISION'] as PositionDefinition2['authorityScope'], vac: false, minMas: 24, minExp: 12, minPort: 0 },
    { tier: 3 as const, suffixTh: 'ระดับอาวุโส / หัวหน้าโครงการ', mult: 1.75, auth: 55, scope: ['TEAM_SUPERVISION', 'PROJECT_APPROVAL'] as PositionDefinition2['authorityScope'], vac: true, minMas: 45, minExp: 24, minPort: 1 },
    { tier: 4 as const, suffixTh: 'ผู้อำนวยการฝ่าย / นายช่างเอก', mult: 2.3, auth: 76, scope: ['TEAM_SUPERVISION', 'PROJECT_APPROVAL', 'BUDGET_ALLOCATION', 'HIRING_AUTHORITY'] as PositionDefinition2['authorityScope'], vac: true, minMas: 65, minExp: 48, minPort: 2 },
    { tier: 5 as const, suffixTh: 'ผู้บริหารสูงสุด / ปรมาจารย์สถาบัน', mult: 3.0, auth: 92, scope: ['TEAM_SUPERVISION', 'PROJECT_APPROVAL', 'BUDGET_ALLOCATION', 'HIRING_AUTHORITY', 'INSTITUTION_GOVERNANCE'] as PositionDefinition2['authorityScope'], vac: true, minMas: 82, minExp: 72, minPort: 3 }
  ];

  const buildPositionsForKey = (c: CareerDefinition2, keyId: string): PositionDefinition2[] =>
    tierLabels.map((t) => {
      const scopes =
        c.occupationFamilyId === 'COMMON_PUBLIC_SERVICE' ||
        c.occupationFamilyId === 'ISEKAI_KINGDOM_ADMINISTRATION'
          ? t.tier >= 4
            ? ([...t.scope, 'PUBLIC_POLICY'] as PositionDefinition2['authorityScope'])
            : t.scope
          : t.scope;
      const reqQuals =
        t.tier >= 3 && c.qualificationRequirements.length > 0 ? c.qualificationRequirements : [];
      return {
        positionId: `pos_${keyId}_t${t.tier}`,
        titleTh: `${c.nameTh} (${t.suffixTh})`,
        careerDefinitionId: keyId,
        careerId: keyId,
        occupationFamilyId: c.occupationFamilyId,
        familyId: c.occupationFamilyId,
        tier: t.tier,
        authorityLevel: t.auth,
        authorityScope: scopes,
        authorityScopes: scopes,
        baseCompensation: Math.round(c.incomeModel.baseMonthlySalary * t.mult),
        baseSalaryMultiplier: t.mult,
        salaryMultiplier: t.mult,
        requiresVacancy: t.vac,
        requiresOpenVacancy: t.vac,
        requiredQualificationIds: reqQuals,
        minMastery: t.minMas,
        requiredMastery: t.minMas,
        minExperienceMonths: t.minExp,
        requiredExperienceMonths: t.minExp,
        minPortfolioCount: t.minPort,
        requiredPortfolioCount: t.minPort
      };
    });

  for (const c of CAREER_DEFINITIONS_100) {
    map[c.id] = buildPositionsForKey(c, c.id);
    const car2Key = c.id
      .replace(/^car_com_/, 'car2_com_')
      .replace(/^car_ise_/, 'car2_isk_')
      .replace(/^car_hun_/, 'car2_hun_');
    map[car2Key] = map[c.id];
  }
  for (const [aliasKey, targetKey] of Object.entries(CAREER_SHORTHAND_ALIAS_MAP)) {
    const targetDef = CAREER_DEFINITIONS_100.find((c) => c.id === targetKey);
    if (targetDef) {
      map[aliasKey] = buildPositionsForKey(targetDef, aliasKey);
    }
  }
  return map;
})();

// =========================================================================
// 9. LEGACY CAREER ID MAPPING & REGISTRY VALIDATOR
// =========================================================================
const LEGACY_TO_PHASE114_CAREER_MAP: Record<string, string> = {
  career_child: 'car_com_29_family_estate_steward',
  career_unemployed: 'car_com_29_family_estate_steward',
  isekai_apprentice_adventurer: 'car_ise_15_apprentice_adventurer',
  isekai_vanguard_adventurer: 'car_ise_16_vanguard_adventurer',
  isekai_party_captain: 'car_ise_18_labyrinth_party_captain',
  isekai_guild_master: 'car_ise_19_adventurer_guild_master',
  isekai_mythic_champion: 'car_ise_20_mythic_champion',
  isekai_apprentice_mage: 'car_ise_01_apprentice_mage',
  isekai_arcane_scholar: 'car_ise_27_arcane_scholar',
  isekai_temple_healer: 'car_ise_25_temple_healer',
  isekai_court_mage: 'car_ise_03_support_barrier_mage',
  isekai_magic_professor: 'car_ise_29_magic_academy_professor',
  isekai_archmage_tower: 'car_ise_05_archmage_tower_master',
  isekai_blacksmith_artisan: 'car_ise_12_blacksmith_artisan',
  isekai_grand_artificer: 'car_ise_14_grand_artificer',
  isekai_squire_soldier: 'car_ise_21_garrison_squire',
  isekai_royal_knight: 'car_ise_22_royal_knight',
  isekai_knight_commander: 'car_ise_24_knight_commander',
  isekai_merchant_peddler: 'car_ise_30_caravan_merchant',
  isekai_chamber_master: 'car_ise_31_chamber_guild_master',
  isekai_noble_lord: 'car_ise_34_royal_diplomat_lord',
  isekai_royal_chancellor: 'car_ise_35_royal_chancellor',
  isekai_local_official: 'car_ise_33_local_magistrate',
  isekai_diplomat: 'car_ise_34_royal_diplomat_lord',
  hunter_porter: 'car_hun_13_raid_logistics_porter',
  hunter_tactical_analyst: 'car_hun_09_gate_signal_analyst',
  hunter_licensed_e: 'car_hun_01_licensed_independent_hunter',
  hunter_strike_member: 'car_hun_02_assault_vanguard_hunter',
  hunter_raid_captain: 'car_hun_07_raid_mission_commander',
  hunter_guild_executive: 'car_hun_29_guild_executive_director',
  hunter_guild_master: 'car_hun_30_top_guild_master',
  hunter_national_authority: 'car_hun_08_national_strategic_hunter',
  hunter_gate_researcher: 'car_hun_10_dimensional_energy_researcher',
  hunter_chief_scientist: 'car_hun_12_aether_institute_director',
  hunter_assoc_officer: 'car_hun_27_association_officer',
  hunter_assoc_inspector: 'car_hun_28_association_special_inspector',
  hunter_defense_soldier: 'car_hun_24_emergency_rescue_specialist',
  hunter_special_commander: 'car_hun_25_gate_defense_commander',
  hunter_government_minister: 'car_hun_35_public_policy_minister',
  hunter_civilian_worker: 'car_hun_33_modern_corporate_specialist',
  hunter_corp_entrepreneur: 'car_hun_34_gate_industry_entrepreneur',
  hunter_corp_tycoon: 'car_hun_34_gate_industry_entrepreneur',
  hunter_policy_analyst: 'car_hun_35_public_policy_minister',
  hunter_diplomat: 'car_hun_35_public_policy_minister'
};

export interface CareerContentValidationReport2 {
  valid: boolean;
  careerCount: number;
  commonCareerCount: number;
  isekaiCareerCount: number;
  hunterCareerCount: number;
  specializationCount: number;
  qualificationCount: number;
  actionBlueprintCount: number;
  projectTemplateCount: number;
  innovationPathCount: number;
  errors: string[];
}

export class CareerContentRegistry2 {
  public static getFamilyMetadata(familyId: OccupationFamilyId2): OccupationFamilyMetadata2 | undefined {
    const m = OCCUPATION_FAMILY_METADATA_33[familyId];
    if (!m) return undefined;
    return {
      ...m,
      primaryLoopType: m.defaultLoopType,
      reputationDomainKey: m.defaultReputationScope
    };
  }

  public static getCareerDefinitionById(idOrLegacyId: string): CareerDefinition2 | undefined {
    const direct = CAREER_DEFINITIONS_100.find((c) => c.id === idOrLegacyId);
    if (direct) return direct;
    const car2Normalized = idOrLegacyId
      .replace(/^car2_com_/, 'car_com_')
      .replace(/^car2_isk_/, 'car_ise_')
      .replace(/^car2_hun_/, 'car_hun_');
    const normFound = CAREER_DEFINITIONS_100.find((c) => c.id === car2Normalized);
    if (normFound) return normFound;
    const aliasTarget = CAREER_SHORTHAND_ALIAS_MAP[idOrLegacyId];
    if (aliasTarget) {
      const targetDef = CAREER_DEFINITIONS_100.find((c) => c.id === aliasTarget);
      if (targetDef) {
        return {
          ...targetDef,
          id: idOrLegacyId,
          careerId: idOrLegacyId
        };
      }
    }
    const mappedId = LEGACY_TO_PHASE114_CAREER_MAP[idOrLegacyId];
    if (mappedId) {
      return CAREER_DEFINITIONS_100.find((c) => c.id === mappedId);
    }
    return CAREER_DEFINITIONS_100.find((c) => c.legacyCareerId === idOrLegacyId);
  }

  public static getCareersForWorld(world: WorldType): CareerDefinition2[] {
    return CAREER_DEFINITIONS_100.filter((c) => c.worldScope === 'common' || c.worldScope === world);
  }

  public static getSpecializationById(specId: string): SpecializationNodeDefinition2 | undefined {
    return SPECIALIZATION_NODES_180.find((s) => s.specializationId === specId || s.nodeId === specId);
  }

  public static getSpecializationsForFamily(familyId: OccupationFamilyId2): SpecializationNodeDefinition2[] {
    return SPECIALIZATION_NODES_180.filter((s) => s.careerFamilyId === familyId);
  }

  public static getQualificationById(qualDefId: string): QualificationDefinition2 | undefined {
    const direct = QUALIFICATION_DEFINITIONS_80.find(
      (q) => q.definitionId === qualDefId || q.qualificationId === qualDefId
    );
    if (direct) return direct;
    const aliasTarget = QUALIFICATION_SHORTHAND_ALIAS_MAP[qualDefId];
    if (aliasTarget) {
      const targetDef = QUALIFICATION_DEFINITIONS_80.find((q) => q.definitionId === aliasTarget);
      if (targetDef) {
        return {
          ...targetDef,
          definitionId: qualDefId,
          qualificationId: qualDefId
        };
      }
    }
    return undefined;
  }

  public static getQualificationsForWorld(world: WorldType): QualificationDefinition2[] {
    return QUALIFICATION_DEFINITIONS_80.filter(
      (q) => q.worldScope === 'common' || q.worldScope === world
    );
  }

  public static getProjectTemplateById(projectTypeId: string): ProfessionalProjectTemplate2 | undefined {
    const direct = PROFESSIONAL_PROJECT_TEMPLATES_90.find(
      (p) => p.projectTypeId === projectTypeId || p.templateId === projectTypeId
    );
    if (direct) return direct;
    const aliasSpecs: Record<string, { familyId: OccupationFamilyId2; index: number }> = {
      prj_ise_01_spell_circle_optimization: { familyId: 'ISEKAI_MAGIC', index: 0 },
      prj_ise_02_elemental_resonance_study: { familyId: 'ISEKAI_MAGIC', index: 1 },
      prj_ise_04_high_purity_mana_elixir: { familyId: 'ISEKAI_ALCHEMY', index: 0 },
      prj_ise_07_runic_blade_forging: { familyId: 'ISEKAI_MAGICAL_CRAFTSMANSHIP', index: 0 },
      prj_ise_10_uncharted_dungeon_mapping: { familyId: 'ISEKAI_ADVENTURING', index: 0 },
      prj_com_07_practical_curriculum_design: { familyId: 'COMMON_EDUCATION', index: 0 },
      prj_hun_01_low_rank_gate_sweep: { familyId: 'HUNTER_OPERATIONS', index: 0 },
      prj_hun_04_gate_frequency_prediction_model: { familyId: 'HUNTER_GATE_RESEARCH', index: 0 },
      prj_hun_13_clean_mana_reactor_trial: { familyId: 'HUNTER_GATE_RESEARCH', index: 1 },
    };
    const spec = aliasSpecs[projectTypeId];
    if (spec) {
      const matches = PROFESSIONAL_PROJECT_TEMPLATES_90.filter(
        (p) => p.careerFamilyId === spec.familyId || p.familyId === spec.familyId
      );
      const picked = matches[spec.index] || matches[0];
      if (picked) {
        return {
          ...picked,
          projectTypeId,
          templateId: projectTypeId,
        };
      }
    }
    return undefined;
  }

  public static getProjectTemplatesForWorld(world: WorldType): ProfessionalProjectTemplate2[] {
    return PROFESSIONAL_PROJECT_TEMPLATES_90.filter(
      (p) => p.worldScope === 'common' || p.worldScope === world
    );
  }

  public static getActionBlueprintById(actionId: string): ProfessionalActionBlueprint2 | undefined {
    return PROFESSIONAL_ACTION_BLUEPRINTS_120.find(
      (a) => a.actionBlueprintId === actionId || a.actionId === actionId
    );
  }

  public static getActionsForFamily(familyId: OccupationFamilyId2): ProfessionalActionBlueprint2[] {
    return PROFESSIONAL_ACTION_BLUEPRINTS_120.filter((a) => a.careerFamilyId === familyId);
  }

  public static getInnovationPathById(pathId: string): CrossProfessionInnovationPath2 | undefined {
    const direct = CROSS_PROFESSION_INNOVATION_PATHS_60.find(
      (p) => p.innovationPathId === pathId || p.pathId === pathId
    );
    if (direct) return direct;
    const aliasSpecs: Record<string, { pair: [OccupationFamilyId2, OccupationFamilyId2]; titleTh: string }> = {
      inno_ise_01_spell_matrix_runeblade: {
        pair: ['ISEKAI_MAGIC', 'ISEKAI_MAGICAL_CRAFTSMANSHIP'],
        titleTh: 'ศาสตรารูนเมทริกซ์ผสานวงจรเวท (Spell Matrix Runeblade)',
      },
      inno_ise_02_alchemical_tempering_alloy: {
        pair: ['ISEKAI_ALCHEMY', 'ISEKAI_MAGICAL_CRAFTSMANSHIP'],
        titleTh: 'โลหะผสมชุบแร่แปรธาตุความบริสุทธิ์สูง (Alchemical Tempering Alloy)',
      },
      inno_hun_04_tactical_hud_helmet: {
        pair: ['HUNTER_GATE_RESEARCH', 'HUNTER_GATE_ENGINEERING'],
        titleTh: 'หมวกวิเคราะห์คลื่นเกตยุทธวิธี HUD (Tactical HUD Helmet)',
      },
      inno_com_01_biomedical_prosthetics: {
        pair: ['COMMON_HEALTHCARE', 'COMMON_ENGINEERING'],
        titleTh: 'อุปกรณ์ชีวการแพทย์และอวัยวะเทียมแม่นยำ (Biomedical Prosthetics)',
      },
    };
    const spec = aliasSpecs[pathId];
    if (spec) {
      const pair = spec.pair;
      const matched = CROSS_PROFESSION_INNOVATION_PATHS_60.find(
        (p) =>
          (p.primaryFamilyId === pair[0] && p.secondaryFamilyId === pair[1]) ||
          (p.primaryFamilyId === pair[1] && p.secondaryFamilyId === pair[0])
      ) || CROSS_PROFESSION_INNOVATION_PATHS_60[0];
      if (matched) {
        return {
          ...matched,
          innovationPathId: pathId,
          pathId,
          titleTh: spec.titleTh,
          primaryFamilyId: pair[0],
          secondaryFamilyId: pair[1],
          sourceFamilyA: pair[0],
          sourceFamilyB: pair[1],
          unlocksBlueprintOrKnowledgeId: `blueprint_${pathId}`,
        };
      }
    }
    return undefined;
  }

  public static getInnovationPathsForWorld(world: WorldType): CrossProfessionInnovationPath2[] {
    return CROSS_PROFESSION_INNOVATION_PATHS_60.filter(
      (p) => p.worldScope === 'common' || p.worldScope === world
    );
  }

  public static getPositionsForCareer(careerDefId: string): PositionDefinition2[] {
    if (POSITION_DEFINITIONS_BY_CAREER_ID[careerDefId]) {
      return POSITION_DEFINITIONS_BY_CAREER_ID[careerDefId];
    }
    const resolved = this.getCareerDefinitionById(careerDefId);
    const key = resolved ? resolved.id : careerDefId;
    return POSITION_DEFINITIONS_BY_CAREER_ID[key] || [];
  }

  public static validateCareerContent(overrides?: {
    careers?: CareerDefinition2[];
    specializations?: SpecializationNodeDefinition2[];
    qualifications?: QualificationDefinition2[];
  }): CareerContentValidationReport2 {
    const careers = overrides?.careers || CAREER_DEFINITIONS_100;
    const specs = overrides?.specializations || SPECIALIZATION_NODES_180;
    const quals = overrides?.qualifications || QUALIFICATION_DEFINITIONS_80;

    const errors: string[] = [];
    const seenCareerIds = new Set<string>();
    const seenCareerNamesByWorld = new Set<string>();

    for (const c of careers) {
      const cid = c.id || c.careerId;
      if (!cid || seenCareerIds.has(cid)) {
        errors.push(`DUPLICATE_OR_EMPTY_CAREER_ID:${cid}`);
      }
      seenCareerIds.add(cid);

      const worldNameKey = `${c.worldScope}::${c.nameTh || c.titleTh}`;
      if (seenCareerNamesByWorld.has(worldNameKey)) {
        errors.push(`DUPLICATE_CAREER_NAME_IN_WORLD:${worldNameKey}`);
      }
      seenCareerNamesByWorld.add(worldNameKey);

      if (!c.entryRoutes || c.entryRoutes.length === 0) {
        errors.push(`MISSING_ENTRY_ROUTES:${cid}`);
      }
      const minAge = c.ageRequirements?.minAgeMonths ?? c.minAgeMonths ?? 0;
      if (minAge < 144) {
        errors.push(`CHILD_ADULT_CAREER_AGE_VIOLATION:${cid}`);
      }
      const famId = c.occupationFamilyId || c.familyId;
      if (!OCCUPATION_FAMILY_METADATA_33[famId]) {
        errors.push(`INVALID_OCCUPATION_FAMILY:${cid}:${famId}`);
      }
      if (!c.specializationIds || c.specializationIds.length === 0) {
        errors.push(`MISSING_SPECIALIZATION_LINKS:${cid}`);
      }
      if (!c.availableActionIds || c.availableActionIds.length === 0) {
        errors.push(`MISSING_ACTION_BLUEPRINTS:${cid}`);
      }
      if (!c.projectTemplateIds || c.projectTemplateIds.length === 0) {
        errors.push(`MISSING_PROJECT_TEMPLATES:${cid}`);
      }
    }

    const seenSpecIds = new Set<string>();
    for (const s of specs) {
      const sid = s.specializationId || s.nodeId;
      const parentId = s.parentNodeId ?? s.parentSpecializationId;
      if (seenSpecIds.has(sid)) {
        errors.push(`DUPLICATE_SPEC_ID:${sid}`);
      }
      seenSpecIds.add(sid);
      if (parentId) {
        if (parentId === sid) {
          errors.push(`SPEC_SELF_CYCLE:${sid}`);
        } else if (!specs.some((p) => (p.specializationId || p.nodeId) === parentId)) {
          errors.push(`BROKEN_SPEC_PARENT:${sid}->${parentId}`);
        } else {
          // Check multi-hop cycle
          const visited = new Set<string>([sid]);
          let cur: string | undefined = parentId;
          while (cur) {
            if (visited.has(cur)) {
              errors.push(`SPEC_GRAPH_CYCLE:${sid}->${cur}`);
              break;
            }
            visited.add(cur);
            const pNode = specs.find((p) => (p.specializationId || p.nodeId) === cur);
            cur = pNode ? pNode.parentNodeId ?? pNode.parentSpecializationId : undefined;
          }
        }
      }
    }

    const seenQualIds = new Set<string>();
    for (const q of quals) {
      const qid = q.definitionId || q.qualificationId;
      if (seenQualIds.has(qid)) {
        errors.push(`DUPLICATE_QUAL_ID:${qid}`);
      }
      seenQualIds.add(qid);
      if (!q.issuingAuthorityNameTh) {
        errors.push(`MISSING_ISSUING_AUTHORITY:${qid}`);
      }
    }

    const commonCareerCount = careers.filter((c) => c.worldScope === 'common').length;
    const isekaiCareerCount = careers.filter((c) => c.worldScope === 'isekai').length;
    const hunterCareerCount = careers.filter((c) => c.worldScope === 'hunter').length;

    return {
      valid: errors.length === 0,
      careerCount: careers.length,
      commonCareerCount,
      isekaiCareerCount,
      hunterCareerCount,
      specializationCount: specs.length,
      qualificationCount: quals.length,
      actionBlueprintCount: PROFESSIONAL_ACTION_BLUEPRINTS_120.length,
      projectTemplateCount: PROFESSIONAL_PROJECT_TEMPLATES_90.length,
      innovationPathCount: CROSS_PROFESSION_INNOVATION_PATHS_60.length,
      errors
    };
  }
}
