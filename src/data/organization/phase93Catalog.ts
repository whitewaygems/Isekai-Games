import {
  DelegationTaskType,
  OrganizationAuthorityPermission,
  OrganizationBudgetAllocation,
  OrganizationGovernanceModel,
  OrganizationPolicyId,
  OrganizationPositionDef,
  OrganizationType,
  RankTier,
  WorldType,
} from '../../types/game';

export interface OrganizationTypeCatalogEntry {
  orgType: OrganizationType;
  world: WorldType;
  nameThai: string;
  shortDescThai: string;
  family: 'GUILD_RAID' | 'MAGIC_ACADEMY' | 'COMMERCE_CORP' | 'CITY_KINGDOM' | 'CIVIC_RESEARCH';
  requiresFirstGate: boolean;
  playerCanFound: boolean;
  defaultGovernance: OrganizationGovernanceModel;
  foundingRequirements: {
    minAgeYears: number;
    minCapital: number;
    minCofounders: number;
    premisesCost: number;
    licenseFee: number;
    minInt?: number;
    minFame?: number;
    minMana?: number;
    minRank?: RankTier;
    requiresAwakened?: boolean;
  };
  baseMonthlyRevenue: number;
  baseMonthlyUpkeep: number;
  defaultPositions: OrganizationPositionDef[];
}

export interface OrganizationPolicyCatalogEntry {
  policyId: OrganizationPolicyId;
  nameThai: string;
  descriptionThai: string;
  applicableFamilies: OrganizationTypeCatalogEntry['family'][];
  applicableWorlds: (WorldType | 'common')[];
  implementationCost: number;
  monthlyUpkeepCost: number;
  reviewPeriodMonths: number;
  affectedSystems: string[];
  positiveEffectThai: string;
  negativeTradeOffThai: string;
  modifiers: {
    missionSafetyBonus?: number;
    revenueMultiplier?: number;
    upkeepMultiplier?: number;
    researchSpeedBonus?: number;
    trainingSpeedBonus?: number;
    recruitmentRateBonus?: number;
    memberSatisfactionDelta?: number;
    publicConfidenceDelta?: number;
    cityWelfareDelta?: number;
    cityEconomyDelta?: number;
    citySecurityDelta?: number;
  };
}

export interface OrganizationProjectTemplate {
  templateId: string;
  world: WorldType | 'common';
  applicableFamilies: OrganizationTypeCatalogEntry['family'][];
  titleThai: string;
  descriptionThai: string;
  category: 'TRAINING' | 'RESEARCH' | 'INFRASTRUCTURE' | 'MEDICAL' | 'EXPANSION' | 'CITY_CIVIC';
  totalBudget: number;
  durationMonths: number;
  minMembersRequired: number;
  minOrgLevel: number;
  milestones: { pct: number; labelThai: string }[];
  completionEffects: {
    orgReputationDelta?: number;
    operatingCapacityDelta?: number;
    researchCapacityDelta?: number;
    worldEconomyDelta?: number;
    worldStabilityDelta?: number;
    worldSafetyDelta?: number;
    worldThreatDelta?: number;
    cityWelfareDelta?: number;
    cityInfrastructureDelta?: number;
    monthlyRevenueBonus?: number;
    summaryThai: string;
  };
}

export interface DelegationTaskTemplate {
  taskType: DelegationTaskType;
  titleThai: string;
  scopeSummaryThai: string;
  defaultDurationMonths: number;
  recommendedBudget: number;
  primaryStat: 'int' | 'power' | 'sense';
  minNpcInt: number;
  minNpcPower: number;
}

export const ALL_AUTHORITY_PERMISSIONS: OrganizationAuthorityPermission[] = [
  'ACCEPT_MISSION',
  'ASSIGN_TEAM',
  'RECRUIT_MEMBER',
  'APPROVE_BUDGET',
  'MANAGE_PROJECT',
  'APPOINT_POSITION',
  'NEGOTIATE_CONTRACT',
  'SET_POLICY',
  'PROPOSE_ALLIANCE',
  'DISSOLVE_ORG',
];

export const PERMISSION_LABELS_TH: Record<OrganizationAuthorityPermission, string> = {
  ACCEPT_MISSION: 'รับสัญญาภารกิจ',
  ASSIGN_TEAM: 'จัดทีมปฏิบัติการ',
  RECRUIT_MEMBER: 'รับสมัครสมาชิก',
  APPROVE_BUDGET: 'อนุมัติงบประมาณ',
  MANAGE_PROJECT: 'บริหารโครงการระยะยาว',
  APPOINT_POSITION: 'แต่งตั้งและเลื่อนตำแหน่ง',
  NEGOTIATE_CONTRACT: 'เจรจาสัญญาและข้อตกลง',
  SET_POLICY: 'กำหนดนโยบายองค์กร',
  PROPOSE_ALLIANCE: 'สร้างพันธมิตรระหว่างองค์กร',
  DISSOLVE_ORG: 'ปรับโครงสร้างหรือยุบองค์กร',
};

export const GOVERNANCE_LABELS_TH: Record<OrganizationGovernanceModel, string> = {
  FOUNDER_LED: 'ผู้ก่อตั้งบริหารโดยตรง',
  COUNCIL_LED: 'บริหารผ่านสภาผู้บริหาร',
  SHAREHOLDER_LED: 'บริหารตามสัดส่วนผู้ถือหุ้น',
  ELECTED_LEADERSHIP: 'เลือกตั้งผู้นำตามวาระ',
  APPOINTED_LEADERSHIP: 'แต่งตั้งโดยหน่วยงานกำกับ',
  HEREDITARY: 'สืบทอดตามสายตระกูลหรือราชวงศ์',
};

export const LIFECYCLE_LABELS_TH: Record<string, string> = {
  FOUNDING: 'กำลังก่อตั้ง',
  ACTIVE: 'ดำเนินงานปกติ',
  GROWING: 'กำลังเติบโต',
  STAGNANT: 'ทรงตัว',
  DISTRESSED: 'ประสบปัญหาสภาพคล่อง',
  CRISIS: 'วิกฤตภายใน',
  RESTRUCTURING: 'กำลังปรับโครงสร้าง',
  MERGED: 'ควบรวมกิจการ',
  DISSOLVED: 'ยุติการดำเนินงาน',
};

export const DEFAULT_BUDGET_ALLOCATION: OrganizationBudgetAllocation = {
  trainingPct: 14,
  recruitmentPct: 10,
  researchPct: 12,
  medicalPct: 10,
  equipmentSafetyPct: 14,
  administrationPct: 16,
  expansionPct: 10,
  emergencyReservePct: 14,
};

// =====================================================
// POSITION HIERARCHIES BY ORGANIZATION FAMILY
// =====================================================
const GUILD_POSITIONS: OrganizationPositionDef[] = [
  {
    positionId: 'pos_guild_trainee',
    titleThai: 'สมาชิกฝึกหัด',
    tierLevel: 1,
    isExecutive: false,
    isLeader: false,
    maxSlots: 30,
    baseSalary: 140,
    permissions: [],
    dutiesThai: 'ฝึกฝนพื้นฐานและร่วมภารกิจระดับต้นภายใต้การดูแลของรุ่นพี่',
    requirements: { minAgeYears: 15 },
  },
  {
    positionId: 'pos_guild_member',
    titleThai: 'สมาชิกภาคสนาม',
    tierLevel: 2,
    isExecutive: false,
    isLeader: false,
    maxSlots: 40,
    baseSalary: 260,
    permissions: [],
    dutiesThai: 'ปฏิบัติภารกิจภาคสนาม สนับสนุนทีม และส่งรายงานหลังภารกิจ',
    requirements: { minAgeYears: 16, minPower: 18 },
  },
  {
    positionId: 'pos_guild_specialist',
    titleThai: 'เจ้าหน้าที่เฉพาะทาง (สายสนับสนุน/วิจัย)',
    tierLevel: 3,
    isExecutive: false,
    isLeader: false,
    maxSlots: 12,
    baseSalary: 380,
    permissions: ['ACCEPT_MISSION'],
    dutiesThai: 'ดูแลการรักษา การประเมินภัยคุกคาม อุปกรณ์ และข้อมูลภาคสนาม',
    requirements: { minAgeYears: 18, minInt: 24, minMonthsInOrg: 3 },
  },
  {
    positionId: 'pos_guild_team_lead',
    titleThai: 'หัวหน้าทีมปฏิบัติการ',
    tierLevel: 4,
    isExecutive: false,
    isLeader: false,
    maxSlots: 8,
    baseSalary: 520,
    permissions: ['ACCEPT_MISSION', 'ASSIGN_TEAM'],
    dutiesThai: 'ควบคุมทีมภาคสนามในภารกิจจริงและประเมินความปลอดภัยของลูกทีม',
    requirements: { minAgeYears: 18, minPower: 35, minInt: 20, minMonthsInOrg: 6, minPerformanceScore: 55 },
  },
  {
    positionId: 'pos_guild_ops_manager',
    titleThai: 'ผู้จัดการฝ่ายภารกิจและการเงิน',
    tierLevel: 5,
    isExecutive: true,
    isLeader: false,
    maxSlots: 4,
    baseSalary: 740,
    permissions: ['ACCEPT_MISSION', 'ASSIGN_TEAM', 'RECRUIT_MEMBER', 'MANAGE_PROJECT', 'NEGOTIATE_CONTRACT'],
    dutiesThai: 'บริหารสัญญาภารกิจ การรับสมัคร และโครงการพัฒนาภายในกิลด์',
    requirements: { minAgeYears: 20, minInt: 30, minFame: 20, minMonthsInOrg: 10, minPerformanceScore: 65 },
  },
  {
    positionId: 'pos_guild_vice',
    titleThai: 'รองหัวหน้ากิลด์',
    tierLevel: 6,
    isExecutive: true,
    isLeader: false,
    maxSlots: 2,
    baseSalary: 1050,
    permissions: [
      'ACCEPT_MISSION',
      'ASSIGN_TEAM',
      'RECRUIT_MEMBER',
      'APPROVE_BUDGET',
      'MANAGE_PROJECT',
      'APPOINT_POSITION',
      'NEGOTIATE_CONTRACT',
      'PROPOSE_ALLIANCE',
    ],
    dutiesThai: 'กำกับดูแลคณะผู้บริหาร อนุมัติงบประมาณ และรักษาการแทนหัวหน้ากิลด์',
    requirements: { minAgeYears: 21, minInt: 32, minFame: 30, minMonthsInOrg: 12, minPerformanceScore: 72 },
  },
  {
    positionId: 'pos_guild_leader',
    titleThai: 'หัวหน้ากิลด์',
    tierLevel: 7,
    isExecutive: true,
    isLeader: true,
    maxSlots: 1,
    baseSalary: 1450,
    permissions: [...ALL_AUTHORITY_PERMISSIONS],
    dutiesThai: 'กำหนดทิศทาง นโยบาย งบประมาณ และการตัดสินใจสูงสุดของกิลด์',
    requirements: { minAgeYears: 18, minFame: 20 },
  },
];

const MAGIC_ACADEMY_POSITIONS: OrganizationPositionDef[] = [
  {
    positionId: 'pos_acad_disciple',
    titleThai: 'ศิษย์ประจำสำนัก',
    tierLevel: 1,
    isExecutive: false,
    isLeader: false,
    maxSlots: 40,
    baseSalary: 60,
    permissions: [],
    dutiesThai: 'ศึกษาหลักสูตร ฝึกควบคุมพลัง และผ่านการประเมินประจำภาค',
    requirements: { minAgeYears: 15 },
  },
  {
    positionId: 'pos_acad_researcher',
    titleThai: 'นักวิจัยและผู้ดูแลหอสมุด',
    tierLevel: 3,
    isExecutive: false,
    isLeader: false,
    maxSlots: 14,
    baseSalary: 320,
    permissions: ['MANAGE_PROJECT'],
    dutiesThai: 'ค้นคว้าศาสตร์เวทมนตร์ บันทึกตำรา และสนับสนุนโครงการวิจัย',
    requirements: { minAgeYears: 18, minInt: 28 },
  },
  {
    positionId: 'pos_acad_instructor',
    titleThai: 'อาจารย์ผู้สอน',
    tierLevel: 4,
    isExecutive: false,
    isLeader: false,
    maxSlots: 10,
    baseSalary: 480,
    permissions: ['RECRUIT_MEMBER'],
    dutiesThai: 'ถ่ายทอดวิชาเวทมนตร์และประเมินผลความก้าวหน้าของศิษย์',
    requirements: { minAgeYears: 20, minInt: 32, minMana: 25, minPerformanceScore: 55 },
  },
  {
    positionId: 'pos_acad_dean',
    titleThai: 'คณบดีฝ่ายวิชาการและทรัพยากร',
    tierLevel: 5,
    isExecutive: true,
    isLeader: false,
    maxSlots: 3,
    baseSalary: 720,
    permissions: ['RECRUIT_MEMBER', 'APPROVE_BUDGET', 'MANAGE_PROJECT', 'APPOINT_POSITION', 'NEGOTIATE_CONTRACT'],
    dutiesThai: 'บริหารหลักสูตร คลังตำรา งบวิจัย และความร่วมมือกับองค์กรภายนอก',
    requirements: { minAgeYears: 22, minInt: 38, minFame: 25, minPerformanceScore: 68 },
  },
  {
    positionId: 'pos_acad_headmaster',
    titleThai: 'เจ้าสำนัก / ผู้อำนวยการสถาบัน',
    tierLevel: 7,
    isExecutive: true,
    isLeader: true,
    maxSlots: 1,
    baseSalary: 1200,
    permissions: [...ALL_AUTHORITY_PERMISSIONS],
    dutiesThai: 'กำหนดปรัชญาการสอน นโยบายสถาบัน และการสืบทอดองค์ความรู้',
    requirements: { minAgeYears: 20, minInt: 30 },
  },
];

const COMMERCE_CORP_POSITIONS: OrganizationPositionDef[] = [
  {
    positionId: 'pos_corp_staff',
    titleThai: 'พนักงานปฏิบัติการ',
    tierLevel: 1,
    isExecutive: false,
    isLeader: false,
    maxSlots: 40,
    baseSalary: 190,
    permissions: [],
    dutiesThai: 'ดูแลงานผลิต คลังสินค้า บริการลูกค้า และงานประจำวัน',
    requirements: { minAgeYears: 16 },
  },
  {
    positionId: 'pos_corp_specialist',
    titleThai: 'เจ้าหน้าที่บัญชีและสัญญา',
    tierLevel: 3,
    isExecutive: false,
    isLeader: false,
    maxSlots: 12,
    baseSalary: 360,
    permissions: ['NEGOTIATE_CONTRACT'],
    dutiesThai: 'ตรวจบัญชี จัดการสัญญาการค้า และประสานงานคู่ค้า',
    requirements: { minAgeYears: 18, minInt: 24 },
  },
  {
    positionId: 'pos_corp_manager',
    titleThai: 'ผู้จัดการฝ่ายปฏิบัติการ',
    tierLevel: 5,
    isExecutive: true,
    isLeader: false,
    maxSlots: 5,
    baseSalary: 640,
    permissions: ['RECRUIT_MEMBER', 'MANAGE_PROJECT', 'NEGOTIATE_CONTRACT', 'APPROVE_BUDGET'],
    dutiesThai: 'บริหารสาขา กำกับพนักงาน และดูแลเป้าหมายรายได้ของกิจการ',
    requirements: { minAgeYears: 20, minInt: 28, minPerformanceScore: 60 },
  },
  {
    positionId: 'pos_corp_director',
    titleThai: 'กรรมการผู้จัดการ / ประธานบริษัท',
    tierLevel: 7,
    isExecutive: true,
    isLeader: true,
    maxSlots: 1,
    baseSalary: 1300,
    permissions: [...ALL_AUTHORITY_PERMISSIONS],
    dutiesThai: 'กำหนดแผนธุรกิจ การลงทุน การแบ่งปันผล และพันธมิตรการค้า',
    requirements: { minAgeYears: 18, minInt: 22 },
  },
];

const CITY_KINGDOM_POSITIONS: OrganizationPositionDef[] = [
  {
    positionId: 'pos_gov_clerk',
    titleThai: 'ข้าราชการชั้นต้น',
    tierLevel: 1,
    isExecutive: false,
    isLeader: false,
    maxSlots: 40,
    baseSalary: 210,
    permissions: [],
    dutiesThai: 'งานทะเบียน งานเอกสารราชการ และบริการประชาชน',
    requirements: { minAgeYears: 18, minInt: 18 },
  },
  {
    positionId: 'pos_gov_officer',
    titleThai: 'เจ้าหน้าที่ฝ่ายการคลังและโครงสร้างพื้นฐาน',
    tierLevel: 3,
    isExecutive: false,
    isLeader: false,
    maxSlots: 16,
    baseSalary: 420,
    permissions: ['MANAGE_PROJECT'],
    dutiesThai: 'ตรวจสอบโครงการสาธารณะ จัดเก็บข้อมูลเศรษฐกิจ และดูแลความเป็นอยู่ของประชาชน',
    requirements: { minAgeYears: 20, minInt: 28, minMonthsInOrg: 6 },
  },
  {
    positionId: 'pos_gov_advisor',
    titleThai: 'ที่ปรึกษาสภา / ขุนนางฝ่ายบริหาร',
    tierLevel: 5,
    isExecutive: true,
    isLeader: false,
    maxSlots: 6,
    baseSalary: 780,
    permissions: ['RECRUIT_MEMBER', 'MANAGE_PROJECT', 'NEGOTIATE_CONTRACT', 'PROPOSE_ALLIANCE'],
    dutiesThai: 'เสนอแนะนโยบาย เจรจาระหว่างเมือง และตรวจสอบการใช้งบประมาณ',
    requirements: { minAgeYears: 22, minInt: 34, minFame: 28, minPerformanceScore: 65 },
  },
  {
    positionId: 'pos_gov_minister',
    titleThai: 'เสนาบดี / ผู้บริหารเมือง',
    tierLevel: 6,
    isExecutive: true,
    isLeader: false,
    maxSlots: 3,
    baseSalary: 1180,
    permissions: [
      'RECRUIT_MEMBER',
      'APPROVE_BUDGET',
      'MANAGE_PROJECT',
      'APPOINT_POSITION',
      'NEGOTIATE_CONTRACT',
      'SET_POLICY',
      'PROPOSE_ALLIANCE',
    ],
    dutiesThai: 'บริหารกิจการเมือง การคลัง ความปลอดภัย และสวัสดิการประชาชน',
    requirements: { minAgeYears: 25, minInt: 38, minFame: 42, minMonthsInOrg: 12, minPerformanceScore: 72 },
  },
  {
    positionId: 'pos_gov_sovereign',
    titleThai: 'ผู้ปกครองสูงสุด / ประมุข',
    tierLevel: 8,
    isExecutive: true,
    isLeader: true,
    maxSlots: 1,
    baseSalary: 1800,
    permissions: [...ALL_AUTHORITY_PERMISSIONS],
    dutiesThai: 'รับผิดชอบความมั่นคง เสถียรภาพ เศรษฐกิจ และความชอบธรรมของดินแดน',
    requirements: { minAgeYears: 25, minInt: 35, minFame: 55 },
  },
];

// =====================================================
// ALL 26 ORGANIZATION TYPES (13 ISEKAI + 13 HUNTER)
// =====================================================
export const ORGANIZATION_TYPE_CATALOG: Record<OrganizationType, OrganizationTypeCatalogEntry> = {
  // --- ISEKAI (13 TYPES) ---
  adventurer_association: {
    orgType: 'adventurer_association',
    world: 'isekai',
    nameThai: 'สมาคมนักผจญภัย',
    shortDescThai: 'องค์กรกลางรับรองแรงก์ ประกาศภารกิจ และกำกับมาตรฐานนักผจญภัย',
    family: 'GUILD_RAID',
    requiresFirstGate: false,
    playerCanFound: false,
    defaultGovernance: 'COUNCIL_LED',
    foundingRequirements: { minAgeYears: 22, minCapital: 12000, minCofounders: 4, premisesCost: 3000, licenseFee: 1500, minFame: 45 },
    baseMonthlyRevenue: 2400,
    baseMonthlyUpkeep: 1450,
    defaultPositions: GUILD_POSITIONS,
  },
  adventurer_guild: {
    orgType: 'adventurer_guild',
    world: 'isekai',
    nameThai: 'กิลด์นักผจญภัย',
    shortDescThai: 'ภาคีนักผจญภัยที่รวมทีมพิชิตดันเจี้ยน คุ้มกันกองคาราวาน และรับคำร้องจากเมืองต่าง ๆ',
    family: 'GUILD_RAID',
    requiresFirstGate: false,
    playerCanFound: true,
    defaultGovernance: 'FOUNDER_LED',
    foundingRequirements: { minAgeYears: 18, minCapital: 3500, minCofounders: 2, premisesCost: 1200, licenseFee: 600, minFame: 15 },
    baseMonthlyRevenue: 1350,
    baseMonthlyUpkeep: 780,
    defaultPositions: GUILD_POSITIONS,
  },
  magic_school: {
    orgType: 'magic_school',
    world: 'isekai',
    nameThai: 'สำนักเวทมนตร์',
    shortDescThai: 'สำนักถ่ายทอดศาสตร์เวท ค้นคว้าอักขระโบราณ และบ่มเพาะศิษย์รุ่นใหม่',
    family: 'MAGIC_ACADEMY',
    requiresFirstGate: false,
    playerCanFound: true,
    defaultGovernance: 'FOUNDER_LED',
    foundingRequirements: { minAgeYears: 20, minCapital: 4200, minCofounders: 2, premisesCost: 1500, licenseFee: 700, minInt: 28, minMana: 20 },
    baseMonthlyRevenue: 1280,
    baseMonthlyUpkeep: 760,
    defaultPositions: MAGIC_ACADEMY_POSITIONS,
  },
  academy_institute: {
    orgType: 'academy_institute',
    world: 'isekai',
    nameThai: 'สถาบันการศึกษา',
    shortDescThai: 'สถาบันวิชาการและวิชาชีพที่เปิดสอนทั้งสามัญชนและบุตรขุนนาง',
    family: 'MAGIC_ACADEMY',
    requiresFirstGate: false,
    playerCanFound: true,
    defaultGovernance: 'COUNCIL_LED',
    foundingRequirements: { minAgeYears: 22, minCapital: 5200, minCofounders: 3, premisesCost: 1800, licenseFee: 900, minInt: 32 },
    baseMonthlyRevenue: 1480,
    baseMonthlyUpkeep: 920,
    defaultPositions: MAGIC_ACADEMY_POSITIONS,
  },
  merchant_association: {
    orgType: 'merchant_association',
    world: 'isekai',
    nameThai: 'สมาคมพ่อค้า',
    shortDescThai: 'เครือข่ายหอการค้าที่ดูแลเส้นทางคาราวาน สัญญาซื้อขาย และเครดิตพาณิชย์',
    family: 'COMMERCE_CORP',
    requiresFirstGate: false,
    playerCanFound: true,
    defaultGovernance: 'SHAREHOLDER_LED',
    foundingRequirements: { minAgeYears: 18, minCapital: 4800, minCofounders: 2, premisesCost: 1400, licenseFee: 750, minInt: 22 },
    baseMonthlyRevenue: 1850,
    baseMonthlyUpkeep: 1050,
    defaultPositions: COMMERCE_CORP_POSITIONS,
  },
  trade_enterprise: {
    orgType: 'trade_enterprise',
    world: 'isekai',
    nameThai: 'กิจการค้าขาย',
    shortDescThai: 'ห้างร้านและกิจการพาณิชย์ที่ขยายสาขา จ้างพนักงาน และส่งสินค้าข้ามเมือง',
    family: 'COMMERCE_CORP',
    requiresFirstGate: false,
    playerCanFound: true,
    defaultGovernance: 'SHAREHOLDER_LED',
    foundingRequirements: { minAgeYears: 18, minCapital: 2200, minCofounders: 1, premisesCost: 800, licenseFee: 350, minInt: 16 },
    baseMonthlyRevenue: 1120,
    baseMonthlyUpkeep: 620,
    defaultPositions: COMMERCE_CORP_POSITIONS,
  },
  warrior_dojo: {
    orgType: 'warrior_dojo',
    world: 'isekai',
    nameThai: 'สำนักฝึกนักรบ',
    shortDescThai: 'สำนักดาบและศิลปะการต่อสู้ที่ฝึกฝนศิษย์รับใช้เมืองและกองกำลังคุ้มกัน',
    family: 'MAGIC_ACADEMY',
    requiresFirstGate: false,
    playerCanFound: true,
    defaultGovernance: 'FOUNDER_LED',
    foundingRequirements: { minAgeYears: 18, minCapital: 2800, minCofounders: 2, premisesCost: 950, licenseFee: 450 },
    baseMonthlyRevenue: 1050,
    baseMonthlyUpkeep: 610,
    defaultPositions: MAGIC_ACADEMY_POSITIONS,
  },
  knight_order: {
    orgType: 'knight_order',
    world: 'isekai',
    nameThai: 'กองอัศวิน',
    shortDescThai: 'ภาคีอัศวินผู้พิทักษ์เมือง ชายแดน และความสงบเรียบร้อยของราชอาณาจักร',
    family: 'GUILD_RAID',
    requiresFirstGate: false,
    playerCanFound: true,
    defaultGovernance: 'APPOINTED_LEADERSHIP',
    foundingRequirements: { minAgeYears: 22, minCapital: 6500, minCofounders: 3, premisesCost: 2200, licenseFee: 1100, minFame: 32 },
    baseMonthlyRevenue: 1950,
    baseMonthlyUpkeep: 1320,
    defaultPositions: GUILD_POSITIONS,
  },
  noble_house: {
    orgType: 'noble_house',
    world: 'isekai',
    nameThai: 'ตระกูลขุนนาง',
    shortDescThai: 'ตระกูลศักดินาที่ดูแลที่ดิน กองกำลังประจำตระกูล และบทบาทในสภาขุนนาง',
    family: 'CITY_KINGDOM',
    requiresFirstGate: false,
    playerCanFound: false,
    defaultGovernance: 'HEREDITARY',
    foundingRequirements: { minAgeYears: 24, minCapital: 12000, minCofounders: 3, premisesCost: 4000, licenseFee: 2000, minFame: 50 },
    baseMonthlyRevenue: 2400,
    baseMonthlyUpkeep: 1550,
    defaultPositions: CITY_KINGDOM_POSITIONS,
  },
  city_council: {
    orgType: 'city_council',
    world: 'isekai',
    nameThai: 'สภาเมือง',
    shortDescThai: 'คณะผู้บริหารเมืองที่ดูแลงบประมาณ การค้า โครงสร้างพื้นฐาน และความเป็นอยู่ของพลเมือง',
    family: 'CITY_KINGDOM',
    requiresFirstGate: false,
    playerCanFound: false,
    defaultGovernance: 'ELECTED_LEADERSHIP',
    foundingRequirements: { minAgeYears: 24, minCapital: 10000, minCofounders: 3, premisesCost: 3000, licenseFee: 1500, minFame: 40 },
    baseMonthlyRevenue: 2600,
    baseMonthlyUpkeep: 1750,
    defaultPositions: CITY_KINGDOM_POSITIONS,
  },
  royal_bureaucracy: {
    orgType: 'royal_bureaucracy',
    world: 'isekai',
    nameThai: 'หน่วยงานราชการ',
    shortDescThai: 'กรมกองบริหารแผ่นดินด้านการคลัง การศึกษา โยธา และกิจการพลเรือน',
    family: 'CITY_KINGDOM',
    requiresFirstGate: false,
    playerCanFound: false,
    defaultGovernance: 'APPOINTED_LEADERSHIP',
    foundingRequirements: { minAgeYears: 22, minCapital: 9000, minCofounders: 3, premisesCost: 2500, licenseFee: 1200 },
    baseMonthlyRevenue: 2200,
    baseMonthlyUpkeep: 1520,
    defaultPositions: CITY_KINGDOM_POSITIONS,
  },
  royal_court: {
    orgType: 'royal_court',
    world: 'isekai',
    nameThai: 'ราชสำนัก',
    shortDescThai: 'ศูนย์กลางคณะเสนาบดีและที่ปรึกษาราชบัลลังก์แห่งราชอาณาจักร',
    family: 'CITY_KINGDOM',
    requiresFirstGate: false,
    playerCanFound: false,
    defaultGovernance: 'APPOINTED_LEADERSHIP',
    foundingRequirements: { minAgeYears: 26, minCapital: 20000, minCofounders: 4, premisesCost: 5000, licenseFee: 2500, minFame: 60 },
    baseMonthlyRevenue: 3600,
    baseMonthlyUpkeep: 2450,
    defaultPositions: CITY_KINGDOM_POSITIONS,
  },
  kingdom_realm: {
    orgType: 'kingdom_realm',
    world: 'isekai',
    nameThai: 'อาณาจักร',
    shortDescThai: 'สถาบันปกครองสูงสุดของแผ่นดินที่แบกรับความมั่นคง เศรษฐกิจ และการทูตระหว่างแคว้น',
    family: 'CITY_KINGDOM',
    requiresFirstGate: false,
    playerCanFound: false,
    defaultGovernance: 'HEREDITARY',
    foundingRequirements: { minAgeYears: 28, minCapital: 40000, minCofounders: 5, premisesCost: 10000, licenseFee: 5000, minFame: 75 },
    baseMonthlyRevenue: 5400,
    baseMonthlyUpkeep: 3850,
    defaultPositions: CITY_KINGDOM_POSITIONS,
  },

  // --- HUNTER (13 TYPES) ---
  hunter_guild: {
    orgType: 'hunter_guild',
    world: 'hunter',
    nameThai: 'กิลด์ Hunter',
    shortDescThai: 'องค์กรเอกชนระดับมืออาชีพที่รับสัมปทานเคลียร์เกต จัดทีมเรด และพัฒนาฮันเตอร์',
    family: 'GUILD_RAID',
    requiresFirstGate: true,
    playerCanFound: true,
    defaultGovernance: 'FOUNDER_LED',
    foundingRequirements: { minAgeYears: 18, minCapital: 4500, minCofounders: 2, premisesCost: 1500, licenseFee: 900, minFame: 18 },
    baseMonthlyRevenue: 1750,
    baseMonthlyUpkeep: 1020,
    defaultPositions: GUILD_POSITIONS,
  },
  hunter_association: {
    orgType: 'hunter_association',
    world: 'hunter',
    nameThai: 'สมาคม Hunter',
    shortDescThai: 'หน่วยงานกำกับดูแลใบอนุญาตฮันเตอร์ วัดระดับพลัง และจัดสรรสัญญาเกต',
    family: 'CITY_KINGDOM',
    requiresFirstGate: true,
    playerCanFound: false,
    defaultGovernance: 'COUNCIL_LED',
    foundingRequirements: { minAgeYears: 24, minCapital: 18000, minCofounders: 4, premisesCost: 4000, licenseFee: 2000, minFame: 50 },
    baseMonthlyRevenue: 3200,
    baseMonthlyUpkeep: 2100,
    defaultPositions: CITY_KINGDOM_POSITIONS,
  },
  raid_team: {
    orgType: 'raid_team',
    world: 'hunter',
    nameThai: 'ทีม Raid',
    shortDescThai: 'หน่วยปฏิบัติการเกตขนาดกะทัดรัดที่คล่องตัวและสามารถเติบโตเป็นกิลด์เต็มรูปแบบได้',
    family: 'GUILD_RAID',
    requiresFirstGate: true,
    playerCanFound: true,
    defaultGovernance: 'FOUNDER_LED',
    foundingRequirements: { minAgeYears: 18, minCapital: 1800, minCofounders: 2, premisesCost: 500, licenseFee: 350, requiresAwakened: true },
    baseMonthlyRevenue: 1050,
    baseMonthlyUpkeep: 580,
    defaultPositions: GUILD_POSITIONS,
  },
  hunter_academy: {
    orgType: 'hunter_academy',
    world: 'hunter',
    nameThai: 'สถาบันฝึก Hunter',
    shortDescThai: 'ศูนย์ฝึกยุทธวิธี การเอาตัวรอดในเกต และการควบคุมพลังสำหรับผู้ตื่นพลังรุ่นใหม่',
    family: 'MAGIC_ACADEMY',
    requiresFirstGate: true,
    playerCanFound: true,
    defaultGovernance: 'FOUNDER_LED',
    foundingRequirements: { minAgeYears: 20, minCapital: 4200, minCofounders: 2, premisesCost: 1400, licenseFee: 800, minInt: 24 },
    baseMonthlyRevenue: 1420,
    baseMonthlyUpkeep: 860,
    defaultPositions: MAGIC_ACADEMY_POSITIONS,
  },
  gate_research_institute: {
    orgType: 'gate_research_institute',
    world: 'hunter',
    nameThai: 'สถาบันวิจัย Gate',
    shortDescThai: 'ศูนย์วิจัยพลังงานอีเธอร์ ผลึกมานา และระบบเตือนภัยดันเจี้ยนเบรก',
    family: 'CIVIC_RESEARCH',
    requiresFirstGate: true,
    playerCanFound: true,
    defaultGovernance: 'COUNCIL_LED',
    foundingRequirements: { minAgeYears: 21, minCapital: 5500, minCofounders: 2, premisesCost: 1800, licenseFee: 1000, minInt: 34 },
    baseMonthlyRevenue: 1680,
    baseMonthlyUpkeep: 1050,
    defaultPositions: MAGIC_ACADEMY_POSITIONS,
  },
  hunter_equipment_corp: {
    orgType: 'hunter_equipment_corp',
    world: 'hunter',
    nameThai: 'บริษัทผลิตอุปกรณ์ Hunter',
    shortDescThai: 'ผู้พัฒนาชุดเกราะ อาวุธแร่มานา และอุปกรณ์ตรวจวัดความเสถียรของเกต',
    family: 'COMMERCE_CORP',
    requiresFirstGate: true,
    playerCanFound: true,
    defaultGovernance: 'SHAREHOLDER_LED',
    foundingRequirements: { minAgeYears: 19, minCapital: 4800, minCofounders: 2, premisesCost: 1600, licenseFee: 850, minInt: 24 },
    baseMonthlyRevenue: 1950,
    baseMonthlyUpkeep: 1180,
    defaultPositions: COMMERCE_CORP_POSITIONS,
  },
  logistics_support_corp: {
    orgType: 'logistics_support_corp',
    world: 'hunter',
    nameThai: 'บริษัทขนส่งและสนับสนุน',
    shortDescThai: 'ธุรกิจโลจิสติกส์ ขนส่งยุทธภัณฑ์ เสบียง และวัสดุสำคัญทั่วเขตเมือง',
    family: 'COMMERCE_CORP',
    requiresFirstGate: false,
    playerCanFound: true,
    defaultGovernance: 'SHAREHOLDER_LED',
    foundingRequirements: { minAgeYears: 18, minCapital: 2800, minCofounders: 1, premisesCost: 900, licenseFee: 450 },
    baseMonthlyRevenue: 1380,
    baseMonthlyUpkeep: 810,
    defaultPositions: COMMERCE_CORP_POSITIONS,
  },
  emergency_response_unit: {
    orgType: 'emergency_response_unit',
    world: 'hunter',
    nameThai: 'หน่วยช่วยเหลือฉุกเฉิน',
    shortDescThai: 'หน่วยกู้ภัย อพยพประชาชน และปฐมพยาบาลภาคสนามในเขตภัยพิบัติ',
    family: 'CIVIC_RESEARCH',
    requiresFirstGate: false,
    playerCanFound: true,
    defaultGovernance: 'APPOINTED_LEADERSHIP',
    foundingRequirements: { minAgeYears: 20, minCapital: 3200, minCofounders: 2, premisesCost: 1100, licenseFee: 500 },
    baseMonthlyRevenue: 1250,
    baseMonthlyUpkeep: 820,
    defaultPositions: GUILD_POSITIONS,
  },
  government_agency: {
    orgType: 'government_agency',
    world: 'hunter',
    nameThai: 'หน่วยงานรัฐบาลสมมติ',
    shortDescThai: 'สำนักงานบริหารมหานครและกรมความมั่นคงพลเรือนแห่งสหพันธรัฐ',
    family: 'CITY_KINGDOM',
    requiresFirstGate: false,
    playerCanFound: false,
    defaultGovernance: 'ELECTED_LEADERSHIP',
    foundingRequirements: { minAgeYears: 25, minCapital: 15000, minCofounders: 4, premisesCost: 3500, licenseFee: 1800, minFame: 45 },
    baseMonthlyRevenue: 3100,
    baseMonthlyUpkeep: 2150,
    defaultPositions: CITY_KINGDOM_POSITIONS,
  },
  general_corporation: {
    orgType: 'general_corporation',
    world: 'hunter',
    nameThai: 'บริษัททั่วไป',
    shortDescThai: 'องค์กรธุรกิจเอกชนด้านเทคโนโลยี บริการ และพาณิชย์ในเขตมหานคร',
    family: 'COMMERCE_CORP',
    requiresFirstGate: false,
    playerCanFound: true,
    defaultGovernance: 'SHAREHOLDER_LED',
    foundingRequirements: { minAgeYears: 18, minCapital: 2400, minCofounders: 1, premisesCost: 850, licenseFee: 400 },
    baseMonthlyRevenue: 1290,
    baseMonthlyUpkeep: 740,
    defaultPositions: COMMERCE_CORP_POSITIONS,
  },
  educational_institution: {
    orgType: 'educational_institution',
    world: 'hunter',
    nameThai: 'สถานศึกษา',
    shortDescThai: 'วิทยาลัยและศูนย์พัฒนาทักษะอาชีพสำหรับเยาวชนและบุคลากรเมือง',
    family: 'MAGIC_ACADEMY',
    requiresFirstGate: false,
    playerCanFound: true,
    defaultGovernance: 'COUNCIL_LED',
    foundingRequirements: { minAgeYears: 22, minCapital: 4400, minCofounders: 2, premisesCost: 1500, licenseFee: 700, minInt: 30 },
    baseMonthlyRevenue: 1380,
    baseMonthlyUpkeep: 890,
    defaultPositions: MAGIC_ACADEMY_POSITIONS,
  },
  medical_organization: {
    orgType: 'medical_organization',
    world: 'hunter',
    nameThai: 'องค์กรด้านการแพทย์',
    shortDescThai: 'ศูนย์การแพทย์และฟื้นฟูผู้บาดเจ็บทั้งพลเรือนและผู้ปฏิบัติงานภาคสนาม',
    family: 'CIVIC_RESEARCH',
    requiresFirstGate: false,
    playerCanFound: true,
    defaultGovernance: 'COUNCIL_LED',
    foundingRequirements: { minAgeYears: 21, minCapital: 4000, minCofounders: 2, premisesCost: 1400, licenseFee: 750, minInt: 30 },
    baseMonthlyRevenue: 1520,
    baseMonthlyUpkeep: 960,
    defaultPositions: MAGIC_ACADEMY_POSITIONS,
  },
  business_network: {
    orgType: 'business_network',
    world: 'hunter',
    nameThai: 'เครือข่ายธุรกิจ',
    shortDescThai: 'สมาพันธ์ผู้ประกอบการที่ร่วมลงทุน แลกเปลี่ยนข้อมูลตลาด และเจรจาสัญญาระดับภูมิภาค',
    family: 'COMMERCE_CORP',
    requiresFirstGate: false,
    playerCanFound: true,
    defaultGovernance: 'SHAREHOLDER_LED',
    foundingRequirements: { minAgeYears: 20, minCapital: 5000, minCofounders: 3, premisesCost: 1400, licenseFee: 800, minInt: 26 },
    baseMonthlyRevenue: 1920,
    baseMonthlyUpkeep: 1120,
    defaultPositions: COMMERCE_CORP_POSITIONS,
  },
};

// =====================================================
// POLICY CATALOG WITH EXPLICIT REALISTIC TRADE-OFFS
// =====================================================
export const ORGANIZATION_POLICY_CATALOG: Record<OrganizationPolicyId, OrganizationPolicyCatalogEntry> = {
  // Hunter & Guild Policies
  SAFETY_FIRST: {
    policyId: 'SAFETY_FIRST',
    nameThai: 'เน้นความปลอดภัยสมาชิก (Safety First)',
    descriptionThai: 'เพิ่มมาตรฐานอุปกรณ์ป้องกัน กำหนดเงื่อนไขถอนตัวเข้มงวด และจัดทีมสนับสนุนครบชุด',
    applicableFamilies: ['GUILD_RAID', 'CIVIC_RESEARCH'],
    applicableWorlds: ['hunter', 'isekai'],
    implementationCost: 450,
    monthlyUpkeepCost: 220,
    reviewPeriodMonths: 6,
    affectedSystems: ['ภารกิจภาคสนาม', 'ความพึงพอใจสมาชิก', 'งบประมาณประจำเดือน'],
    positiveEffectThai: 'ลดโอกาสบาดเจ็บ/ล้มเหลวของภารกิจ +15% และเพิ่มความพึงพอใจสมาชิก',
    negativeTradeOffThai: 'ค่าใช้จ่ายปฏิบัติการเพิ่มขึ้น +14% และรายได้ต่อภารกิจลดลง -8%',
    modifiers: { missionSafetyBonus: 15, revenueMultiplier: 0.92, upkeepMultiplier: 1.14, memberSatisfactionDelta: 4 },
  },
  PROFIT_ORIENTED: {
    policyId: 'PROFIT_ORIENTED',
    nameThai: 'เน้นผลตอบแทนและความคุ้มค่า (Profit Oriented)',
    descriptionThai: 'คัดเลือกสัญญาที่ให้ผลตอบแทนสูง เร่งรอบการปฏิบัติงาน และควบคุมต้นทุนสวัสดิการ',
    applicableFamilies: ['GUILD_RAID', 'COMMERCE_CORP'],
    applicableWorlds: ['hunter', 'isekai'],
    implementationCost: 300,
    monthlyUpkeepCost: 80,
    reviewPeriodMonths: 6,
    affectedSystems: ['คลังองค์กร', 'ภาระงานสมาชิก', 'ความเสี่ยงภาคสนาม'],
    positiveEffectThai: 'รายได้รวมเพิ่มขึ้น +22% และสร้างกระแสเงินสดได้เร็ว',
    negativeTradeOffThai: 'ความพึงพอใจสมาชิก -3/เดือน และความเสี่ยงบาดเจ็บในภารกิจ +8%',
    modifiers: { missionSafetyBonus: -8, revenueMultiplier: 1.22, upkeepMultiplier: 0.96, memberSatisfactionDelta: -3 },
  },
  RESEARCH_FOCUSED: {
    policyId: 'RESEARCH_FOCUSED',
    nameThai: 'เน้นค้นคว้า Gate และพลัง (Research Focused)',
    descriptionThai: 'จัดสรรเวลาและงบเพื่อเก็บตัวอย่างวิจัย วิเคราะห์พลัง และพัฒนาเทคโนโลยีสนับสนุน',
    applicableFamilies: ['GUILD_RAID', 'CIVIC_RESEARCH', 'MAGIC_ACADEMY'],
    applicableWorlds: ['hunter', 'isekai'],
    implementationCost: 520,
    monthlyUpkeepCost: 260,
    reviewPeriodMonths: 9,
    affectedSystems: ['ศักยภาพวิจัย', 'โครงการพัฒนา', 'กระแสเงินสด'],
    positiveEffectThai: 'เร่งความเร็ววิจัย +35% และปลดล็อกโบนัสโครงการเทคโนโลยี/เวทมนตร์',
    negativeTradeOffThai: 'ต้นทุนประจำเดือนสูงขึ้น +16% และรายได้ระยะสั้นลดลง -6%',
    modifiers: { researchSpeedBonus: 35, revenueMultiplier: 0.94, upkeepMultiplier: 1.16 },
  },
  ELITE_DEVELOPMENT: {
    policyId: 'ELITE_DEVELOPMENT',
    nameThai: 'เน้นพัฒนาสมาชิกศักยภาพสูง (Elite Development)',
    descriptionThai: 'คัดเลือกเฉพาะบุคลากรคุณภาพและทุ่มงบฝึกฝนเชิงลึกให้สมาชิกแกนหลัก',
    applicableFamilies: ['GUILD_RAID', 'MAGIC_ACADEMY'],
    applicableWorlds: ['hunter', 'isekai'],
    implementationCost: 500,
    monthlyUpkeepCost: 240,
    reviewPeriodMonths: 6,
    affectedSystems: ['การฝึกฝนสมาชิก', 'อัตราการรับคนใหม่', 'ชื่อเสียงองค์กร'],
    positiveEffectThai: 'เร่งความก้าวหน้าและผลงานสมาชิก +25% พร้อมเพิ่มชื่อเสียงองค์กร',
    negativeTradeOffThai: 'รับสมาชิกใหม่ช้าลง -25% และค่าใช้จ่ายฝึกฝนสูงขึ้น +12%',
    modifiers: { trainingSpeedBonus: 25, recruitmentRateBonus: -25, upkeepMultiplier: 1.12 },
  },
  PUBLIC_SERVICE: {
    policyId: 'PUBLIC_SERVICE',
    nameThai: 'เน้นช่วยเหลือประชาชน (Public Service)',
    descriptionThai: 'รับภารกิจป้องกันภัยพิบัติและช่วยเหลือชุมชนในอัตราค่าตอบแทนพิเศษ',
    applicableFamilies: ['GUILD_RAID', 'CIVIC_RESEARCH', 'CITY_KINGDOM'],
    applicableWorlds: ['hunter', 'isekai'],
    implementationCost: 320,
    monthlyUpkeepCost: 190,
    reviewPeriodMonths: 6,
    affectedSystems: ['ความเชื่อมั่นสาธารณะ', 'ความชอบธรรม', 'คลังองค์กร'],
    positiveEffectThai: 'เพิ่มความเชื่อมั่นประชาชน +4/เดือน และเสริมความชอบธรรมทางการเมือง',
    negativeTradeOffThai: 'รายได้เชิงพาณิชย์ลดลง -12% และภาระงานสมาชิกสูงขึ้น',
    modifiers: { publicConfidenceDelta: 4, revenueMultiplier: 0.88, upkeepMultiplier: 1.08, memberSatisfactionDelta: 1 },
  },
  // Magic School / Academy Policies
  OPEN_EDUCATION: {
    policyId: 'OPEN_EDUCATION',
    nameThai: 'เปิดโอกาสการศึกษาทั่วไป (Open Education)',
    descriptionThai: 'เปิดรับศิษย์จากทุกชนชั้นด้วยค่าเล่าเรียนที่เข้าถึงได้เพื่อขยายฐานความรู้',
    applicableFamilies: ['MAGIC_ACADEMY'],
    applicableWorlds: ['isekai', 'hunter'],
    implementationCost: 350,
    monthlyUpkeepCost: 180,
    reviewPeriodMonths: 9,
    affectedSystems: ['จำนวนศิษย์', 'ความเชื่อมั่นสาธารณะ', 'งบประมาณสำนัก'],
    positiveEffectThai: 'รับศิษย์และสมาชิกใหม่เร็วขึ้น +30% และเพิ่มความเชื่อมั่นสังคม',
    negativeTradeOffThai: 'ค่าดูแลสูงขึ้น +12% และคุณภาพเฉลี่ยต้องใช้เวลาขัดเกลานานขึ้น',
    modifiers: { recruitmentRateBonus: 30, publicConfidenceDelta: 3, upkeepMultiplier: 1.12, trainingSpeedBonus: -5 },
  },
  ELITE_SELECTION: {
    policyId: 'ELITE_SELECTION',
    nameThai: 'คัดเลือกศิษย์ระดับหัวกะทิ (Elite Selection)',
    descriptionThai: 'ตั้งเกณฑ์สอบเข้าเข้มงวดและจัดอาจารย์ประกบดูแลอย่างใกล้ชิด',
    applicableFamilies: ['MAGIC_ACADEMY'],
    applicableWorlds: ['isekai', 'hunter'],
    implementationCost: 420,
    monthlyUpkeepCost: 210,
    reviewPeriodMonths: 9,
    affectedSystems: ['คุณภาพศิษย์', 'ชื่อเสียงสำนัก', 'อัตราการรับสมัคร'],
    positiveEffectThai: 'เร่งการเติบโตของศิษย์ +28% และเพิ่มรายได้ค่าเล่าเรียนระดับสูง +12%',
    negativeTradeOffThai: 'จำนวนผู้สมัครผ่านเกณฑ์ลดลง -30% และสังคมบางส่วนมองว่าเข้าถึงยาก',
    modifiers: { trainingSpeedBonus: 28, revenueMultiplier: 1.12, recruitmentRateBonus: -30, publicConfidenceDelta: -2 },
  },
  ACADEMIC_RESEARCH: {
    policyId: 'ACADEMIC_RESEARCH',
    nameThai: 'ค้นคว้าศาสตร์เวทเชิงลึก (Academic Research)',
    descriptionThai: 'เน้นการวิจัยทฤษฎีเวทมนตร์ ตำราโบราณ และองค์ความรู้ระยะยาว',
    applicableFamilies: ['MAGIC_ACADEMY', 'CIVIC_RESEARCH'],
    applicableWorlds: ['isekai', 'hunter'],
    implementationCost: 480,
    monthlyUpkeepCost: 240,
    reviewPeriodMonths: 12,
    affectedSystems: ['ศักยภาพวิจัย', 'โครงการสำนัก', 'สภาพคล่อง'],
    positiveEffectThai: 'เร่งคะแนนวิจัย +40% และสร้างชื่อเสียงระดับอาณาจักร',
    negativeTradeOffThai: 'ต้นทุนห้องวิจัยสูงขึ้น +18% และรายได้เชิงพาณิชย์ลดลง -8%',
    modifiers: { researchSpeedBonus: 40, upkeepMultiplier: 1.18, revenueMultiplier: 0.92 },
  },
  PRACTICAL_MAGIC: {
    policyId: 'PRACTICAL_MAGIC',
    nameThai: 'เวทมนตร์ประยุกต์ใช้งานจริง (Practical Magic)',
    descriptionThai: 'เน้นการฝึกใช้เวทมนตร์ด้านการรักษา การช่าง และภารกิจภาคสนามที่สร้างรายได้จริง',
    applicableFamilies: ['MAGIC_ACADEMY'],
    applicableWorlds: ['isekai'],
    implementationCost: 360,
    monthlyUpkeepCost: 140,
    reviewPeriodMonths: 6,
    affectedSystems: ['รายได้สำนัก', 'ความพร้อมภาคสนาม', 'งานวิจัยพื้นฐาน'],
    positiveEffectThai: 'เพิ่มรายได้จากงานรับจ้างเวทมนตร์ +18% และฝึกทักษะใช้งานจริงเร็วขึ้น',
    negativeTradeOffThai: 'ความคืบหน้างานวิจัยเชิงทฤษฎีช้าลง -15%',
    modifiers: { revenueMultiplier: 1.18, trainingSpeedBonus: 12, researchSpeedBonus: -15 },
  },
  // City & Kingdom Policies
  ECONOMIC_DEVELOPMENT: {
    policyId: 'ECONOMIC_DEVELOPMENT',
    nameThai: 'ส่งเสริมเศรษฐกิจและการค้า (Economic Development)',
    descriptionThai: 'ลดอุปสรรคการค้า สนับสนุนพ่อค้าและธุรกิจท้องถิ่นเพื่อกระตุ้นการจ้างงาน',
    applicableFamilies: ['CITY_KINGDOM'],
    applicableWorlds: ['isekai', 'hunter'],
    implementationCost: 650,
    monthlyUpkeepCost: 280,
    reviewPeriodMonths: 9,
    affectedSystems: ['เศรษฐกิจเมือง', 'คลังเมือง', 'สวัสดิการระยะสั้น'],
    positiveEffectThai: 'เศรษฐกิจเมืองเติบโตเร็วขึ้นและรายได้ภาษีระยะยาวเพิ่มขึ้น +18%',
    negativeTradeOffThai: 'งบสนับสนุนเบื้องต้นสูงและกลุ่มแรงงานอาจกังวลเรื่องความเหลื่อมล้ำ',
    modifiers: { cityEconomyDelta: 3, revenueMultiplier: 1.18, upkeepMultiplier: 1.1, cityWelfareDelta: -1 },
  },
  PUBLIC_WELFARE: {
    policyId: 'PUBLIC_WELFARE',
    nameThai: 'ยกระดับสวัสดิการประชาชน (Public Welfare)',
    descriptionThai: 'ลงทุนด้านสาธารณสุข ที่พักอาศัย และการช่วยเหลือครัวเรือนรายได้น้อย',
    applicableFamilies: ['CITY_KINGDOM'],
    applicableWorlds: ['isekai', 'hunter'],
    implementationCost: 600,
    monthlyUpkeepCost: 380,
    reviewPeriodMonths: 9,
    affectedSystems: ['คุณภาพชีวิตพลเมือง', 'ความเชื่อมั่นประชาชน', 'งบประมาณเมือง'],
    positiveEffectThai: 'สวัสดิการเมือง +3/รอบ และความเชื่อมั่นประชาชนเพิ่มสูงขึ้นอย่างต่อเนื่อง',
    negativeTradeOffThai: 'รายจ่ายประจำของเมืองเพิ่มขึ้น +22% และเงินสำรองลดลงเร็วขึ้น',
    modifiers: { cityWelfareDelta: 3, publicConfidenceDelta: 4, upkeepMultiplier: 1.22 },
  },
  SECURITY: {
    policyId: 'SECURITY',
    nameThai: 'เสริมความมั่นคงและป้องกันภัย (Security)',
    descriptionThai: 'เพิ่มกำลังลาดตระเวน ป้อมป้องกัน และระบบตอบสนองเหตุฉุกเฉินของเมือง',
    applicableFamilies: ['CITY_KINGDOM'],
    applicableWorlds: ['isekai', 'hunter'],
    implementationCost: 580,
    monthlyUpkeepCost: 340,
    reviewPeriodMonths: 6,
    affectedSystems: ['ความปลอดภัยเมือง', 'เสถียรภาพ', 'งบประมาณเมือง'],
    positiveEffectThai: 'ความปลอดภัยเมือง +3/รอบ และลดผลกระทบจากเกตหรืออสูรบุกรุก',
    negativeTradeOffThai: 'ค่าบำรุงรักษากองกำลังสูงขึ้น +18% และเศรษฐกิจพาณิชย์ชะลอลงเล็กน้อย',
    modifiers: { citySecurityDelta: 3, upkeepMultiplier: 1.18, cityEconomyDelta: -1 },
  },
  EDUCATION: {
    policyId: 'EDUCATION',
    nameThai: 'ลงทุนการศึกษาและบุคลากร (Education)',
    descriptionThai: 'สนับสนุนทุนการศึกษา ห้องสมุด และโรงเรียนฝึกอาชีพของเมือง',
    applicableFamilies: ['CITY_KINGDOM'],
    applicableWorlds: ['isekai', 'hunter'],
    implementationCost: 520,
    monthlyUpkeepCost: 290,
    reviewPeriodMonths: 12,
    affectedSystems: ['การศึกษาเมือง', 'การวิจัย', 'คลังเมือง'],
    positiveEffectThai: 'ยกระดับการศึกษาและศักยภาพวิจัยของเมืองอย่างยั่งยืน',
    negativeTradeOffThai: 'ใช้เวลานานกว่าจะเห็นผลทางเศรษฐกิจและเพิ่มรายจ่ายประจำ +14%',
    modifiers: { researchSpeedBonus: 25, publicConfidenceDelta: 2, upkeepMultiplier: 1.14 },
  },
  INFRASTRUCTURE: {
    policyId: 'INFRASTRUCTURE',
    nameThai: 'พัฒนาโครงสร้างพื้นฐาน (Infrastructure)',
    descriptionThai: 'ซ่อมบำรุงถนน ระบบน้ำ คลังเสบียง และโครงข่ายคมนาคมหลัก',
    applicableFamilies: ['CITY_KINGDOM'],
    applicableWorlds: ['isekai', 'hunter'],
    implementationCost: 720,
    monthlyUpkeepCost: 310,
    reviewPeriodMonths: 12,
    affectedSystems: ['โครงสร้างพื้นฐาน', 'ต้นทุนการค้า', 'งบประมาณ'],
    positiveEffectThai: 'เสริมความแข็งแกร่งเศรษฐกิจเมืองและรองรับโครงการใหญ่ได้ดียิ่งขึ้น',
    negativeTradeOffThai: 'ต้องใช้งบประมาณก้อนใหญ่และกดดันสภาพคล่องในระยะสั้น',
    modifiers: { cityEconomyDelta: 2, cityWelfareDelta: 1, upkeepMultiplier: 1.16 },
  },
  // Business / General Policies
  GROWTH_EXPANSION: {
    policyId: 'GROWTH_EXPANSION',
    nameThai: 'เร่งขยายตลาดและสาขา (Growth Expansion)',
    descriptionThai: 'ลงทุนเปิดตลาดใหม่ เพิ่มยอดขาย และขยายฐานลูกค้าเชิงรุก',
    applicableFamilies: ['COMMERCE_CORP'],
    applicableWorlds: ['isekai', 'hunter'],
    implementationCost: 480,
    monthlyUpkeepCost: 220,
    reviewPeriodMonths: 6,
    affectedSystems: ['ยอดขายกิจการ', 'กระแสเงินสด', 'ภาระงานพนักงาน'],
    positiveEffectThai: 'เพิ่มโอกาสเติบโตของรายได้ +20% และขยายชื่อเสียงทางการค้า',
    negativeTradeOffThai: 'ค่าใช้จ่ายดำเนินงานเพิ่มขึ้น +16% และพนักงานมีภาระงานหนักขึ้น',
    modifiers: { revenueMultiplier: 1.2, upkeepMultiplier: 1.16, memberSatisfactionDelta: -2 },
  },
  COST_DISCIPLINE: {
    policyId: 'COST_DISCIPLINE',
    nameThai: 'รัดเข็มขัดและคุมต้นทุน (Cost Discipline)',
    descriptionThai: 'ตัดรายจ่ายไม่จำเป็น ชะลอการขยายตัว และรักษากระแสเงินสดสำรอง',
    applicableFamilies: ['COMMERCE_CORP', 'GUILD_RAID', 'CIVIC_RESEARCH'],
    applicableWorlds: ['isekai', 'hunter'],
    implementationCost: 150,
    monthlyUpkeepCost: 40,
    reviewPeriodMonths: 6,
    affectedSystems: ['สภาพคล่อง', 'ความพึงพอใจพนักงาน', 'อัตราการเติบโต'],
    positiveEffectThai: 'ลดรายจ่ายประจำ -18% ช่วยประคององค์กรในยามวิกฤต',
    negativeTradeOffThai: 'ความพึงพอใจสมาชิก -2/เดือน และการรับสมัครใหม่ช้าลง',
    modifiers: { upkeepMultiplier: 0.82, memberSatisfactionDelta: -2, recruitmentRateBonus: -15 },
  },
  MEMBER_WELFARE: {
    policyId: 'MEMBER_WELFARE',
    nameThai: 'สวัสดิการและรักษาบุคลากร (Member Welfare)',
    descriptionThai: 'เพิ่มกองทุนรักษาพยาบาล โบนัสผลงาน และความมั่นคงในสายงานของสมาชิก',
    applicableFamilies: ['COMMERCE_CORP', 'GUILD_RAID', 'MAGIC_ACADEMY', 'CIVIC_RESEARCH'],
    applicableWorlds: ['isekai', 'hunter'],
    implementationCost: 380,
    monthlyUpkeepCost: 210,
    reviewPeriodMonths: 6,
    affectedSystems: ['การรักษาบุคลากร', 'ความภักดี', 'ต้นทุนประจำเดือน'],
    positiveEffectThai: 'เพิ่มความพึงพอใจและความภักดีของสมาชิก +5/เดือน ลดอัตราการลาออก',
    negativeTradeOffThai: 'รายจ่ายประจำสูงขึ้น +14% ลดกำไรสุทธิระยะสั้น',
    modifiers: { memberSatisfactionDelta: 5, upkeepMultiplier: 1.14 },
  },
};

// =====================================================
// LONG-TERM ORGANIZATION PROJECT TEMPLATES (SECTION 24)
// =====================================================
export const ORGANIZATION_PROJECT_TEMPLATES: OrganizationProjectTemplate[] = [
  // Hunter Projects
  {
    templateId: 'proj_h_training_center',
    world: 'hunter',
    applicableFamilies: ['GUILD_RAID', 'MAGIC_ACADEMY'],
    titleThai: 'สร้างศูนย์ฝึกยุทธวิธี Hunter มาตรฐานสูง',
    descriptionThai: 'ก่อสร้างสนามจำลองสภาพแวดล้อมเกตและห้องฝึกประสานงานทีมเรด',
    category: 'TRAINING',
    totalBudget: 3600,
    durationMonths: 6,
    minMembersRequired: 3,
    minOrgLevel: 1,
    milestones: [
      { pct: 30, labelThai: 'ปรับพื้นที่และติดตั้งโครงสร้างสนามจำลอง' },
      { pct: 65, labelThai: 'ติดตั้งอุปกรณ์วัดพลังและทดสอบความปลอดภัย' },
      { pct: 100, labelThai: 'เปิดใช้งานศูนย์ฝึก Hunter เต็มรูปแบบ' },
    ],
    completionEffects: {
      orgReputationDelta: 8,
      operatingCapacityDelta: 14,
      monthlyRevenueBonus: 260,
      summaryThai: 'กำลังปฏิบัติงาน +14 · ชื่อเสียง +8 · รายได้เสริมจากการฝึก +260/เดือน',
    },
  },
  {
    templateId: 'proj_h_gate_lab',
    world: 'hunter',
    applicableFamilies: ['GUILD_RAID', 'CIVIC_RESEARCH', 'MAGIC_ACADEMY'],
    titleThai: 'เปิดห้องปฏิบัติการวิจัย Gate และคลื่นอีเธอร์',
    descriptionThai: 'จัดตั้งห้องแล็บวิเคราะห์ผลึกมานาและระบบพยากรณ์ความผันผวนของเกต',
    category: 'RESEARCH',
    totalBudget: 4800,
    durationMonths: 8,
    minMembersRequired: 3,
    minOrgLevel: 1,
    milestones: [
      { pct: 25, labelThai: 'จัดหาเครื่องตรวจจับมานาและห้องนิรภัย' },
      { pct: 60, labelThai: 'เริ่มวิเคราะห์ตัวอย่างผลึกจากเกตจริง' },
      { pct: 100, labelThai: 'เปิดห้องปฏิบัติการวิจัย Gate อย่างเป็นทางการ' },
    ],
    completionEffects: {
      orgReputationDelta: 10,
      researchCapacityDelta: 22,
      worldThreatDelta: -4,
      worldSafetyDelta: 4,
      monthlyRevenueBonus: 320,
      summaryThai: 'ศักยภาพวิจัย +22 · ภัยคุกคามโลกลดลง -4 · ความปลอดภัย +4',
    },
  },
  {
    templateId: 'proj_h_sensor_gear',
    world: 'hunter',
    applicableFamilies: ['GUILD_RAID', 'COMMERCE_CORP', 'CIVIC_RESEARCH'],
    titleThai: 'พัฒนาอุปกรณ์ตรวจจับความผิดปกติของเกต',
    descriptionThai: 'วิจัยและผลิตเครื่องสแกนระดับมานาพกพาเพื่อลดความเสี่ยงจากการประเมินแรงก์เกตผิดพลาด',
    category: 'RESEARCH',
    totalBudget: 4200,
    durationMonths: 7,
    minMembersRequired: 2,
    minOrgLevel: 1,
    milestones: [
      { pct: 35, labelThai: 'สร้างต้นแบบเซ็นเซอร์วัดคลื่นอีเธอร์' },
      { pct: 70, labelThai: 'ทดสอบภาคสนามหน้าปากเกตระดับ C–B' },
      { pct: 100, labelThai: 'ผลิตใช้งานจริงและจำหน่ายให้องค์กรพันธมิตร' },
    ],
    completionEffects: {
      orgReputationDelta: 9,
      operatingCapacityDelta: 10,
      researchCapacityDelta: 12,
      worldEconomyDelta: 2,
      monthlyRevenueBonus: 380,
      summaryThai: 'ศักยภาพวิจัย +12 · กำลังปฏิบัติงาน +10 · รายได้ผลิตภัณฑ์ +380/เดือน',
    },
  },
  {
    templateId: 'proj_h_medical_wing',
    world: 'hunter',
    applicableFamilies: ['GUILD_RAID', 'CIVIC_RESEARCH', 'CITY_KINGDOM'],
    titleThai: 'ปรับปรุงศูนย์รักษาพยาบาลและฟื้นฟูสมาชิก',
    descriptionThai: 'ขยายห้องฟื้นฟูผู้บาดเจ็บจากเกตพร้อมอุปกรณ์ประคับประคองมานาฉุกเฉิน',
    category: 'MEDICAL',
    totalBudget: 3200,
    durationMonths: 5,
    minMembersRequired: 2,
    minOrgLevel: 1,
    milestones: [
      { pct: 40, labelThai: 'จัดซื้อเตียงฟื้นฟูและเวชภัณฑ์เฉพาะทาง' },
      { pct: 75, labelThai: 'ฝึกอบรมทีมแพทย์และสายรักษา' },
      { pct: 100, labelThai: 'เปิดศูนย์ฟื้นฟูสมาชิกอย่างสมบูรณ์' },
    ],
    completionEffects: {
      orgReputationDelta: 7,
      operatingCapacityDelta: 10,
      worldSafetyDelta: 3,
      cityWelfareDelta: 5,
      summaryThai: 'สวัสดิการเมือง +5 · ความปลอดภัยโลก +3 · ลดความสูญเสียของสมาชิก',
    },
  },
  {
    templateId: 'proj_h_branch_office',
    world: 'hunter',
    applicableFamilies: ['GUILD_RAID', 'COMMERCE_CORP'],
    titleThai: 'เปิดสำนักงานสาขาประจำเขตเศรษฐกิจใหม่',
    descriptionThai: 'ขยายฐานปฏิบัติการไปยังเขตเมืองใหม่เพื่อรับสัญญาภารกิจและคู่ค้าเพิ่มขึ้น',
    category: 'EXPANSION',
    totalBudget: 5200,
    durationMonths: 8,
    minMembersRequired: 4,
    minOrgLevel: 2,
    milestones: [
      { pct: 30, labelThai: 'ทำสัญญาเช่าอาคารและขออนุญาตเขตพื้นที่' },
      { pct: 65, labelThai: 'จัดตั้งทีมบริหารสาขาและระบบสื่อสาร' },
      { pct: 100, labelThai: 'เปิดสำนักงานสาขาอย่างเป็นทางการ' },
    ],
    completionEffects: {
      orgReputationDelta: 10,
      operatingCapacityDelta: 16,
      worldEconomyDelta: 2,
      monthlyRevenueBonus: 540,
      summaryThai: 'กำลังปฏิบัติงาน +16 · รายได้สาขาใหม่ +540/เดือน · เศรษฐกิจโลก +2',
    },
  },
  // Isekai Projects
  {
    templateId: 'proj_i_magic_library',
    world: 'isekai',
    applicableFamilies: ['MAGIC_ACADEMY', 'CITY_KINGDOM'],
    titleThai: 'ก่อสร้างหอสมุดเวทมนตร์และคลังตำราโบราณ',
    descriptionThai: 'รวบรวมตำราเวทมนตร์ ประวัติศาสตร์ และจัดสร้างห้องบันทึกอักขระเพื่อการศึกษา',
    category: 'RESEARCH',
    totalBudget: 3800,
    durationMonths: 7,
    minMembersRequired: 2,
    minOrgLevel: 1,
    milestones: [
      { pct: 30, labelThai: 'วางรากฐานหอสมุดและระบบกันความชื้นด้วยอักขระ' },
      { pct: 65, labelThai: 'คัดลอกและจัดหมวดหมู่ตำราเวทมนตร์' },
      { pct: 100, labelThai: 'เปิดหอสมุดเวทมนตร์ให้ศิษย์และนักวิจัยใช้งาน' },
    ],
    completionEffects: {
      orgReputationDelta: 11,
      researchCapacityDelta: 22,
      cityWelfareDelta: 4,
      monthlyRevenueBonus: 280,
      summaryThai: 'ศักยภาพวิจัย +22 · ชื่อเสียง +11 · ยกระดับความรู้ของเมือง',
    },
  },
  {
    templateId: 'proj_i_training_grounds',
    world: 'isekai',
    applicableFamilies: ['GUILD_RAID', 'MAGIC_ACADEMY'],
    titleThai: 'ขยายลานฝึกฝนและค่ายจำลองยุทธวิธี',
    descriptionThai: 'สร้างลานฝึกอาวุธ ลานเวทมนตร์ปลอดภัย และโรงเก็บยุทธภัณฑ์ขององค์กร',
    category: 'TRAINING',
    totalBudget: 3000,
    durationMonths: 5,
    minMembersRequired: 2,
    minOrgLevel: 1,
    milestones: [
      { pct: 35, labelThai: 'ปรับพื้นที่ลานฝึกและวางเขตอาคมป้องกัน' },
      { pct: 70, labelThai: 'ติดตั้งหุ่นฝึกและคลังอุปกรณ์ฝึกซ้อม' },
      { pct: 100, labelThai: 'เปิดใช้งานลานฝึกฝนอย่างเต็มรูปแบบ' },
    ],
    completionEffects: {
      orgReputationDelta: 7,
      operatingCapacityDelta: 15,
      monthlyRevenueBonus: 220,
      summaryThai: 'กำลังปฏิบัติงาน +15 · ชื่อเสียง +7 · รายได้จากการฝึก +220/เดือน',
    },
  },
  {
    templateId: 'proj_i_city_waterworks',
    world: 'isekai',
    applicableFamilies: ['CITY_KINGDOM', 'MAGIC_ACADEMY', 'COMMERCE_CORP'],
    titleThai: 'พัฒนาระบบประปาและคลองส่งน้ำของเมือง',
    descriptionThai: 'ก่อสร้างท่อส่งน้ำสะอาดและอ่างเก็บน้ำเพื่อลดโรคระบาดและเพิ่มผลผลิตเกษตร',
    category: 'CITY_CIVIC',
    totalBudget: 4600,
    durationMonths: 8,
    minMembersRequired: 3,
    minOrgLevel: 1,
    milestones: [
      { pct: 30, labelThai: 'สำรวจแหล่งน้ำและขุดวางแนวท่อหลัก' },
      { pct: 65, labelThai: 'ติดตั้งหินกรองเวทมนตร์และประตูระบายน้ำ' },
      { pct: 100, labelThai: 'เปิดจ่ายน้ำสะอาดครอบคลุมเขตชุมชน' },
    ],
    completionEffects: {
      orgReputationDelta: 12,
      worldStabilityDelta: 5,
      cityWelfareDelta: 10,
      cityInfrastructureDelta: 12,
      summaryThai: 'โครงสร้างพื้นฐานเมือง +12 · สวัสดิการเมือง +10 · เสถียรภาพโลก +5',
    },
  },
  {
    templateId: 'proj_i_trade_road',
    world: 'isekai',
    applicableFamilies: ['CITY_KINGDOM', 'COMMERCE_CORP', 'GUILD_RAID'],
    titleThai: 'ฟื้นฟูเส้นทางการค้าและป้อมจุดพักคาราวาน',
    descriptionThai: 'ซ่อมแซมถนนสายหลัก สร้างจุดพักปลอดภัย และวางระบบลาดตระเวนคุ้มกันพ่อค้า',
    category: 'INFRASTRUCTURE',
    totalBudget: 4200,
    durationMonths: 7,
    minMembersRequired: 3,
    minOrgLevel: 1,
    milestones: [
      { pct: 35, labelThai: 'ซ่อมแซมสะพานและผิวถนนช่วงที่ชำรุด' },
      { pct: 70, labelThai: 'ก่อสร้างป้อมจุดพักและคลังเสบียงกลางทาง' },
      { pct: 100, labelThai: 'เปิดเส้นทางคาราวานอย่างปลอดภัยตลอดปี' },
    ],
    completionEffects: {
      orgReputationDelta: 10,
      worldEconomyDelta: 5,
      cityInfrastructureDelta: 10,
      monthlyRevenueBonus: 440,
      summaryThai: 'เศรษฐกิจโลก +5 · โครงสร้างพื้นฐาน +10 · รายได้พาณิชย์ +440/เดือน',
    },
  },
  {
    templateId: 'proj_i_public_clinic',
    world: 'isekai',
    applicableFamilies: ['CITY_KINGDOM', 'MAGIC_ACADEMY', 'GUILD_RAID'],
    titleThai: 'ก่อตั้งศูนย์รักษาพยาบาลและปรุงยาประจำเมือง',
    descriptionThai: 'จัดตั้งโรงหมอและเรือนปรุงสมุนไพรเพื่อดูแลทั้งนักผจญภัยและประชาชนทั่วไป',
    category: 'MEDICAL',
    totalBudget: 3400,
    durationMonths: 6,
    minMembersRequired: 2,
    minOrgLevel: 1,
    milestones: [
      { pct: 35, labelThai: 'สร้างอาคารเรือนรักษาและแปลงสมุนไพร' },
      { pct: 70, labelThai: 'รับแพทย์และนักปรุงยาประจำศูนย์' },
      { pct: 100, labelThai: 'เปิดให้บริการรักษาประชาชนอย่างเต็มรูปแบบ' },
    ],
    completionEffects: {
      orgReputationDelta: 9,
      worldStabilityDelta: 3,
      cityWelfareDelta: 9,
      summaryThai: 'สวัสดิการเมือง +9 · เสถียรภาพโลก +3 · ชื่อเสียงองค์กร +9',
    },
  },
];

// =====================================================
// DELEGATION TASK TEMPLATES (SECTION 21)
// =====================================================
export const DELEGATION_TASK_CATALOG: Record<DelegationTaskType, DelegationTaskTemplate> = {
  RECRUITMENT_DRIVE: {
    taskType: 'RECRUITMENT_DRIVE',
    titleThai: 'ดูแลการคัดเลือกและรับสมัครสมาชิกใหม่',
    scopeSummaryThai: 'ประเมินผู้สมัคร ตรวจสอบคุณสมบัติ และเจรจาข้อตกลงเข้าร่วมองค์กร',
    defaultDurationMonths: 4,
    recommendedBudget: 500,
    primaryStat: 'sense',
    minNpcInt: 18,
    minNpcPower: 10,
  },
  MISSION_COORDINATION: {
    taskType: 'MISSION_COORDINATION',
    titleThai: 'ประสานงานทีมภารกิจและจัดสรรสัญญา',
    scopeSummaryThai: 'คัดกรองภารกิจที่เหมาะสม วางแผนกำลังพล และติดตามผลปฏิบัติการ',
    defaultDurationMonths: 4,
    recommendedBudget: 650,
    primaryStat: 'power',
    minNpcInt: 20,
    minNpcPower: 24,
  },
  FINANCE_AUDIT: {
    taskType: 'FINANCE_AUDIT',
    titleThai: 'ตรวจสอบบัญชีและบริหารสภาพคล่องการเงิน',
    scopeSummaryThai: 'ลดรายจ่ายรั่วไหล วางแผนสำรองเงินสด และตรวจสอบสัญญาการเงิน',
    defaultDurationMonths: 4,
    recommendedBudget: 350,
    primaryStat: 'int',
    minNpcInt: 26,
    minNpcPower: 5,
  },
  RESEARCH_SUPERVISION: {
    taskType: 'RESEARCH_SUPERVISION',
    titleThai: 'กำกับดูแลโครงการวิจัยและพัฒนาองค์ความรู้',
    scopeSummaryThai: 'เร่งความคืบหน้างานวิจัย ตรวจสอบข้อมูล และรายงานผลการทดลอง',
    defaultDurationMonths: 6,
    recommendedBudget: 700,
    primaryStat: 'int',
    minNpcInt: 28,
    minNpcPower: 8,
  },
  MEMBER_TRAINING: {
    taskType: 'MEMBER_TRAINING',
    titleThai: 'ฝึกอบรมและพัฒนาศักยภาพสมาชิก',
    scopeSummaryThai: 'จัดตารางฝึกซ้อม ยกระดับผลงานสมาชิก และลดความเสี่ยงในภาคสนาม',
    defaultDurationMonths: 4,
    recommendedBudget: 480,
    primaryStat: 'power',
    minNpcInt: 18,
    minNpcPower: 22,
  },
  DIPLOMACY_RELATIONS: {
    taskType: 'DIPLOMACY_RELATIONS',
    titleThai: 'สานสัมพันธ์และเจรจาความร่วมมือระหว่างองค์กร',
    scopeSummaryThai: 'สร้างพันธมิตร เจรจาข้อตกลงการค้า และลดความขัดแย้งกับฝ่ายอื่น',
    defaultDurationMonths: 4,
    recommendedBudget: 450,
    primaryStat: 'int',
    minNpcInt: 24,
    minNpcPower: 8,
  },
  CITY_ADMINISTRATION: {
    taskType: 'CITY_ADMINISTRATION',
    titleThai: 'กำกับดูแลบริการสาธารณะและสวัสดิการเมือง',
    scopeSummaryThai: 'ประสานงานเจ้าหน้าที่ท้องถิ่น ดูแลโครงการสาธารณะ และรับฟังปัญหาประชาชน',
    defaultDurationMonths: 6,
    recommendedBudget: 800,
    primaryStat: 'int',
    minNpcInt: 26,
    minNpcPower: 10,
  },
  BUSINESS_OPERATIONS: {
    taskType: 'BUSINESS_OPERATIONS',
    titleThai: 'บริหารกิจการและดูแลยอดขายประจำเดือน',
    scopeSummaryThai: 'กำกับพนักงาน รักษาคุณภาพสินค้า และดำเนินกิจการอย่างต่อเนื่องแทนเจ้าของ',
    defaultDurationMonths: 6,
    recommendedBudget: 500,
    primaryStat: 'int',
    minNpcInt: 22,
    minNpcPower: 5,
  },
};

export function getOrganizationTypesForWorld(
  world: WorldType,
  firstGateOpened: boolean
): OrganizationTypeCatalogEntry[] {
  return Object.values(ORGANIZATION_TYPE_CATALOG).filter((entry) => {
    if (entry.world !== world) return false;
    if (world === 'hunter' && entry.requiresFirstGate && !firstGateOpened) return false;
    return true;
  });
}

export function getPoliciesForOrganization(
  world: WorldType,
  orgType: OrganizationType
): OrganizationPolicyCatalogEntry[] {
  const cat = ORGANIZATION_TYPE_CATALOG[orgType];
  if (!cat) return [];
  return Object.values(ORGANIZATION_POLICY_CATALOG).filter(
    (p) =>
      p.applicableFamilies.includes(cat.family) &&
      (p.applicableWorlds.includes(world) || p.applicableWorlds.includes('common'))
  );
}

export function getProjectTemplatesForOrganization(
  world: WorldType,
  orgType: OrganizationType
): OrganizationProjectTemplate[] {
  const cat = ORGANIZATION_TYPE_CATALOG[orgType];
  if (!cat) return [];
  return ORGANIZATION_PROJECT_TEMPLATES.filter(
    (t) =>
      (t.world === world || t.world === 'common') &&
      t.applicableFamilies.includes(cat.family)
  );
}
