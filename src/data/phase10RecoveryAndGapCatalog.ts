import {
  DifficultyBalanceProfile,
  GameDifficultyMode,
  GameEventDefinition,
  RecoveryStoryChainDefinition,
  TutorialGuideStep
} from '../types/game';

/**
 * PHASE 10 — CENTRAL GAME BALANCE PROFILES & DIFFICULTY ARCHITECTURE (Sections 32, 34, 35)
 */
export const DIFFICULTY_BALANCE_PROFILES: Record<GameDifficultyMode, DifficultyBalanceProfile> = {
  RELAXED: {
    mode: 'RELAXED',
    nameTh: 'โหมดผ่อนคลาย (เน้นเนื้อเรื่อง)',
    descriptionTh:
      'ทรัพยากรเริ่มต้นและรายได้สูงขึ้น ค่าครองชีพลดลง การฟื้นฟูร่างกายและความเครียดเร็วขึ้น เหมาะสำหรับผู้เล่นที่ต้องการดื่มด่ำกับเรื่องราวและสายตระกูลระยะยาว',
    startingResourceMultiplier: 1.35,
    incomeMultiplier: 1.25,
    livingExpenseMultiplier: 0.8,
    recoverySpeedMultiplier: 1.35,
    trainingEfficiencyMultiplier: 1.2,
    economicOpportunityBonusPct: 15,
    riskPressureModifier: -8,
    npcCompetitionIntensityMultiplier: 0.85,
    stressGainMultiplier: 0.75
  },
  NORMAL: {
    mode: 'NORMAL',
    nameTh: 'โหมดสมดุลมาตรฐาน (แนะนำ)',
    descriptionTh:
      'สมดุลเศรษฐกิจ การฝึกฝน ความเสี่ยง และความท้าทายตามมาตรฐานของโลกจำลอง ทุกการตัดสินใจมีน้ำหนักและผลลัพธ์ที่สมเหตุสมผล',
    startingResourceMultiplier: 1.0,
    incomeMultiplier: 1.0,
    livingExpenseMultiplier: 1.0,
    recoverySpeedMultiplier: 1.0,
    trainingEfficiencyMultiplier: 1.0,
    economicOpportunityBonusPct: 0,
    riskPressureModifier: 0,
    npcCompetitionIntensityMultiplier: 1.0,
    stressGainMultiplier: 1.0
  },
  CHALLENGING: {
    mode: 'CHALLENGING',
    nameTh: 'โหมดท้าทาย (ชีวิตจริงอันเข้มข้น)',
    descriptionTh:
      'ค่าครองชีพและการแข่งขันจาก NPC สูงขึ้น ความเสี่ยงในภารกิจและธุรกิจเข้มข้นขึ้น ต้องวางแผนการเงิน การฝึกฝน และพันธมิตรอย่างรอบคอบ',
    startingResourceMultiplier: 0.8,
    incomeMultiplier: 0.9,
    livingExpenseMultiplier: 1.22,
    recoverySpeedMultiplier: 0.85,
    trainingEfficiencyMultiplier: 0.92,
    economicOpportunityBonusPct: -8,
    riskPressureModifier: 8,
    npcCompetitionIntensityMultiplier: 1.25,
    stressGainMultiplier: 1.2
  }
};

export const CENTRAL_BALANCE_CONFIG = {
  attributeGrowthCapPerMonth: 4,
  skillMasteryMax: 100,
  rankThresholds: {
    F: 10,
    E: 85,
    D: 165,
    C: 270,
    B: 410,
    A: 590,
    S: 800,
    SS: 930,
    SSS: 985
  },
  diminishingReturnSoftCapStat: 75,
  diminishingReturnHardCapStat: 95,
  bankruptcyDebtRatioThreshold: 2.5,
  recoveryChainCooldownMonths: 4
} as const;

/**
 * PHASE 10 — 12 RECOVERY STORY CHAINS (Section 31: Recovery Gameplay Design)
 * Every failure state opens structured recovery steps instead of dead-ending a character's life.
 */
export const PHASE10_RECOVERY_STORY_CHAINS: RecoveryStoryChainDefinition[] = [
  {
    chainId: 'rec_01_academic_rebound',
    category: 'ACADEMIC_FAILURE',
    world: 'both',
    titleTh: 'ตั้งหลักใหม่หลังพลาดหวังทางการศึกษา',
    triggerDescriptionTh: 'เมื่อผลการเรียนตกต่ำหรือสอบเข้าสถาบันหลักไม่ผ่าน',
    minAgeYears: 6,
    maxAgeYears: 30,
    steps: [
      {
        stepNumber: 1,
        titleTh: 'ทบทวนจุดอ่อนและจัดตารางเรียนเสริม',
        descriptionTh: 'วิเคราะห์หัวข้อที่พลาดและขอคำแนะนำจากครูหรือรุ่นพี่เพื่อปูพื้นฐานใหม่',
        eventId: 'p10_rec_ev_academic_1',
        actionChoiceLabelsTh: ['เข้ากลุ่มติวเข้มนอกเวลา', 'ค้นคว้าด้วยตนเองในหอสมุด', 'ขอคำชี้แนะจากอาจารย์ที่ปรึกษา'],
        statRecoveryBonus: { int: 3, stress: -6 },
        grantsRecoveryFlag: 'recovery_academic_step1'
      },
      {
        stepNumber: 2,
        titleTh: 'สอบเทียบวัดระดับหรือยื่นผลงานภาคปฏิบัติ',
        descriptionTh: 'ใช้ความเข้าใจที่แน่นขึ้นพิสูจน์ความสามารถผ่านการสอบรอบแก้ตัวหรือโครงงานจริง',
        eventId: 'p10_rec_ev_academic_2',
        actionChoiceLabelsTh: ['ยื่นสอบวัดระดับรอบพิเศษ', 'ส่งโครงงานวิจัยภาคปฏิบัติ', 'สมัครหลักสูตรวิชาชีพเฉพาะทาง'],
        statRecoveryBonus: { int: 4, fame: 3, stress: -8 },
        clearsFailureFlag: 'exam_failed_recent',
        grantsRecoveryFlag: 'recovery_academic_completed'
      }
    ]
  },
  {
    chainId: 'rec_02_license_retake',
    category: 'LICENSE_EXAM_FAILURE',
    world: 'both',
    titleTh: 'เส้นทางสอบใบอนุญาตและเลื่อนแรงก์รอบแก้ตัว',
    triggerDescriptionTh: 'เมื่อไม่ผ่านการประเมินใบอนุญาตนักผจญภัยหรือฮันเตอร์',
    minAgeYears: 15,
    maxAgeYears: 65,
    steps: [
      {
        stepNumber: 1,
        titleTh: 'ซ้อมภาคสนามจำลองเพื่อแก้ข้อผิดพลาดในการประเมิน',
        descriptionTh: 'ผู้ประเมินชี้จุดบกพร่องในการควบคุมจังหวะและการประสานงาน คุณจึงเปิดการฝึกจำลองสถานการณ์จริง',
        eventId: 'p10_rec_ev_license_1',
        actionChoiceLabelsTh: ['ฝึกควบคุมพลังและจังหวะเข้าปะทะ', 'ลงซ้อมทีมร่วมกับอดีตผู้สอบผ่าน', 'ปรึกษาครูฝึกประจำสมาคม'],
        statRecoveryBonus: { str: 2, agi: 2, int: 2, stress: -5 },
        grantsRecoveryFlag: 'recovery_license_step1'
      },
      {
        stepNumber: 2,
        titleTh: 'ยื่นสอบประเมินใบอนุญาตรอบพิเศษ',
        descriptionTh: 'กลับเข้าสู่สนามประเมินอีกครั้งด้วยความพร้อมและสติที่มั่นคงกว่าเดิม',
        eventId: 'p10_rec_ev_license_2',
        actionChoiceLabelsTh: ['โชว์ความแม่นยำตามมาตรฐานความปลอดภัย', 'เน้นการตัดสินใจเชิงกลยุทธ์ที่รัดกุม', 'ประสานงานกับผู้ร่วมสอบอย่างมืออาชีพ'],
        statRecoveryBonus: { fame: 5, str: 2, mana: 2, stress: -8 },
        clearsFailureFlag: 'license_exam_failed',
        grantsRecoveryFlag: 'recovery_license_completed'
      }
    ]
  },
  {
    chainId: 'rec_03_career_pivot',
    category: 'CAREER_LOSS_UNEMPLOYMENT',
    world: 'both',
    titleTh: 'พลิกวิกฤตว่างงานสู่อาชีพและทักษะใหม่',
    triggerDescriptionTh: 'เมื่อว่างงานต่อเนื่องหรือสูญเสียตำแหน่งงานเดิม',
    minAgeYears: 16,
    maxAgeYears: 70,
    steps: [
      {
        stepNumber: 1,
        titleTh: 'สำรวจตลาดแรงงานและรับงานสัญญาจ้างระยะสั้น',
        descriptionTh: 'แม้จะสูญเสียงานหลัก แต่ประสบการณ์เดิมยังต่อยอดเป็นงานรับจ้างอิสระและสร้างเครือข่ายใหม่ได้',
        eventId: 'p10_rec_ev_career_1',
        actionChoiceLabelsTh: ['รับงานผู้เชี่ยวชาญอิสระรายชิ้น', 'เข้าอบรมทักษะสายอาชีพที่ตลาดขาดแคลน', 'ติดต่อเพื่อนร่วมวงการเพื่อหาตำแหน่งว่าง'],
        statRecoveryBonus: { money: 280, int: 2, mood: 4, stress: -7 },
        grantsRecoveryFlag: 'recovery_career_step1'
      },
      {
        stepNumber: 2,
        titleTh: 'ก้าวสู่บทบาทใหม่ที่มั่นคงกว่าเดิม',
        descriptionTh: 'ผลงานจากงานเฉพาะกิจทำให้องค์กรและนายจ้างเห็นคุณค่าและยื่นข้อเสนอตำแหน่งหลัก',
        eventId: 'p10_rec_ev_career_2',
        actionChoiceLabelsTh: ['ตอบรับตำแหน่งงานประจำสายเชี่ยวชาญ', 'ผันตัวเป็นที่ปรึกษาอิสระเต็มตัว', 'ร่วมทีมบุกเบิกสายงานใหม่ของสมาคม'],
        statRecoveryBonus: { money: 450, fame: 4, stress: -10 },
        clearsFailureFlag: 'career_fired_recent',
        grantsRecoveryFlag: 'recovery_career_completed'
      }
    ]
  },
  {
    chainId: 'rec_04_business_restructure',
    category: 'BUSINESS_INSOLVENCY',
    world: 'both',
    titleTh: 'ปรับโครงสร้างกิจการและฟื้นฟูสภาพคล่อง',
    triggerDescriptionTh: 'เมื่อกิจการประสบภาวะขาดทุนสะสมหรือขาดสภาพคล่อง',
    minAgeYears: 18,
    maxAgeYears: 80,
    steps: [
      {
        stepNumber: 1,
        titleTh: 'ตัดรายจ่ายที่ไม่จำเป็นและเจรจาคู่ค้าใหม่',
        descriptionTh: 'ตรวจสอบบัญชีรายรับรายจ่ายของกิจการ ปิดสายการผลิตที่ขาดทุน และเจรจายืดระยะเวลาชำระค่าวัตถุดิบ',
        eventId: 'p10_rec_ev_business_1',
        actionChoiceLabelsTh: ['ปรับลดต้นทุนคงที่และเน้นสินค้ากำไรสูง', 'เจรจาพันธมิตรการค้าเพื่อร่วมแชร์คลังสินค้า', 'เปิดรับคำสั่งซื้อล่วงหน้าเพื่อดึงเงินสดหมุนเวียน'],
        statRecoveryBonus: { money: 520, int: 3, stress: -8 },
        grantsRecoveryFlag: 'recovery_business_step1'
      },
      {
        stepNumber: 2,
        titleTh: 'เปิดตัวสายผลิตภัณฑ์ใหม่และพลิกกลับมาทำกำไร',
        descriptionTh: 'หลังควบคุมต้นทุนได้สำเร็จ คุณนำทรัพยากรที่เหลือมาพัฒนาสินค้าและบริการที่ตรงใจตลาดจนกิจการกลับมามีกำไร',
        eventId: 'p10_rec_ev_business_2',
        actionChoiceLabelsTh: ['รุกตลาดลูกค้าองค์กรและกิลด์ด้วยสัญญาระยะยาว', 'ยกระดับคุณภาพสินค้าสร้างแบรนด์พรีเมียม', 'ขยายช่องทางจัดจำหน่ายร่วมกับเครือข่ายพันธมิตร'],
        statRecoveryBonus: { money: 750, fame: 5, int: 2, stress: -10 },
        clearsFailureFlag: 'business_loss_recent',
        grantsRecoveryFlag: 'recovery_business_completed'
      }
    ]
  },
  {
    chainId: 'rec_05_mission_tactical_rebound',
    category: 'MISSION_DEFEAT',
    world: 'both',
    titleTh: 'ถอดบทเรียนหลังภารกิจล้มเหลวสู่ชัยชนะครั้งใหม่',
    triggerDescriptionTh: 'เมื่อภารกิจดันเจี้ยนหรือเกตล้มเหลวและต้องถอนกำลังฉุกเฉิน',
    minAgeYears: 15,
    maxAgeYears: 75,
    steps: [
      {
        stepNumber: 1,
        titleTh: 'วิเคราะห์บันทึกการรบและปรับปรุงอุปกรณ์ป้องกัน',
        descriptionTh: 'นำข้อมูลความล้มเหลวจากสนามจริงมาวิเคราะห์จุดบอดของทีมและปรับปรุงยุทธวิธีรับมือ',
        eventId: 'p10_rec_ev_mission_1',
        actionChoiceLabelsTh: ['จัดทำคู่มือรับมือมอนสเตอร์และซ่อมบำรุงอุปกรณ์', 'ซ้อมแผนถอนกำลังและคุ้มกันแนวหลัง', 'แลกเปลี่ยนข่าวกรองกับทีมสำรวจชุดอื่น'],
        statRecoveryBonus: { int: 3, vit: 2, str: 2, stress: -7 },
        grantsRecoveryFlag: 'recovery_mission_step1'
      },
      {
        stepNumber: 2,
        titleTh: 'กลับลงสนามแก้ตัวและพิชิตภารกิจสำเร็จ',
        descriptionTh: 'ด้วยการเตรียมพร้อมที่รัดกุมและแผนสำรองที่ชัดเจน คุณนำทีมกลับเข้าพิชิตพื้นที่เป้าหมายได้สำเร็จ',
        eventId: 'p10_rec_ev_mission_2',
        actionChoiceLabelsTh: ['ใช้กลยุทธ์ล่อและโจมตีจุดอ่อนอย่างแม่นยำ', 'คุมจังหวะแนวป้องกันและรุกคืบอย่างเป็นระบบ', 'ประสานสกิลร่วมกับสมาชิกทีมเพื่อปิดเกมอย่างรวดเร็ว'],
        statRecoveryBonus: { fame: 6, str: 3, agi: 2, money: 420, stress: -9 },
        clearsFailureFlag: 'mission_failed_recent',
        grantsRecoveryFlag: 'recovery_mission_completed'
      }
    ]
  },
  {
    chainId: 'rec_06_injury_rehabilitation',
    category: 'SEVERE_INJURY_REHAB',
    world: 'both',
    titleTh: 'กายภาพบำบัดและฟื้นฟูสมรรถภาพหลังบาดเจ็บหนัก',
    triggerDescriptionTh: 'เมื่อได้รับบาดเจ็บรุนแรงหรือสุขภาพทรุดโทรมจากการปะทะ',
    minAgeYears: 10,
    maxAgeYears: 90,
    steps: [
      {
        stepNumber: 1,
        titleTh: 'เข้าโปรแกรมฟื้นฟูร่างกายและปรับสมดุลพลังภายใน',
        descriptionTh: 'แม้ร่างกายจะบอบช้ำ แต่การรักษาอย่างถูกวิธีและการปรับท่าทางช่วยคืนความแข็งแกร่งโดยไม่ทิ้งแผลเรื้อรัง',
        eventId: 'p10_rec_ev_injury_1',
        actionChoiceLabelsTh: ['ทำกายภาพบำบัดควบคู่กับการเดินลมปราณ/มานาเบาๆ', 'รับการรักษาจากแพทย์ผู้เชี่ยวชาญประจำเมือง', 'พักฟื้นอย่างเคร่งครัดและศึกษาทฤษฎีการต่อสู้แทน'],
        statRecoveryBonus: { hp: 28, vit: 4, stress: -14 },
        grantsRecoveryFlag: 'recovery_injury_step1'
      },
      {
        stepNumber: 2,
        titleTh: 'ฝึกซ้อมเสริมสร้างกล้ามเนื้อและคืนสู่ความฟิตสมบูรณ์',
        descriptionTh: 'เมื่อบาดแผลสมานตัวดีแล้ว คุณเริ่มโปรแกรมฝึกความทนทานจนร่างกายแข็งแกร่งและยืดหยุ่นกว่าก่อนบาดเจ็บ',
        eventId: 'p10_rec_ev_injury_2',
        actionChoiceLabelsTh: ['ฝึกความทนทานและเสริมเกราะคุ้มกันร่างกาย', 'ปรับท่วงท่าการเคลื่อนไหวให้ลดแรงกระแทก', 'ทดสอบสมรรถภาพเต็มรูปแบบภายใต้การดูแลของแพทย์'],
        statRecoveryBonus: { hp: 30, vit: 5, str: 2, stress: -10 },
        clearsFailureFlag: 'severe_injury_recent',
        grantsRecoveryFlag: 'recovery_injury_completed'
      }
    ]
  },
  {
    chainId: 'rec_07_relationship_reconciliation',
    category: 'RELATIONSHIP_FRACTURE',
    world: 'both',
    titleTh: 'เยียวยารอยร้าวและกอบกู้ความไว้วางใจ',
    triggerDescriptionTh: 'เมื่อเกิดความขัดแย้งรุนแรงกับคนในครอบครัวหรือสหายคนสำคัญ',
    minAgeYears: 10,
    maxAgeYears: 90,
    steps: [
      {
        stepNumber: 1,
        titleTh: 'เปิดใจพูดคุยและพิสูจน์ความจริงใจด้วยการกระทำ',
        descriptionTh: 'ความเข้าใจผิดและความขัดแย้งไม่อาจหายไปเอง การก้าวเข้าไปรับฟังและรับผิดชอบคือจุดเริ่มต้นของการคืนดี',
        eventId: 'p10_rec_ev_relation_1',
        actionChoiceLabelsTh: ['นัดพูดคุยปรับความเข้าใจอย่างตรงไปตรงมา', 'ลงมือช่วยเหลืออีกฝ่ายในเรื่องที่เขากำลังลำบาก', 'ขอให้ผู้ใหญ่หรือเพื่อนที่เคารพช่วยเป็นคนกลางไกล่เกลี่ย'],
        statRecoveryBonus: { mood: 8, fame: 3, stress: -10 },
        grantsRecoveryFlag: 'recovery_relation_step1'
      },
      {
        stepNumber: 2,
        titleTh: 'ร่วมแรงฝ่าฟันอุปสรรคและสร้างสายสัมพันธ์ที่แน่นแฟ้นยิ่งขึ้น',
        descriptionTh: 'หลังจากเปิดใจคุยกัน คุณทั้งสองได้ร่วมมือกันแก้ไขปัญหาสำคัญจนความไว้วางใจกลับคืนมาอย่างสมบูรณ์',
        eventId: 'p10_rec_ev_relation_2',
        actionChoiceLabelsTh: ['ร่วมทำภารกิจหรือกิจกรรมครอบครัวเพื่อกระชับความสัมพันธ์', 'ให้คำมั่นสัญญาและรักษามาตรฐานความซื่อสัตย์', 'จัดงานเลี้ยงขอบคุณและประกาศความปรองดอง'],
        statRecoveryBonus: { mood: 10, fame: 4, sense: 2, stress: -10 },
        clearsFailureFlag: 'relationship_fractured_recent',
        grantsRecoveryFlag: 'recovery_relation_completed'
      }
    ]
  },
  {
    chainId: 'rec_08_research_hypothesis_pivot',
    category: 'RESEARCH_SETBACK',
    world: 'both',
    titleTh: 'เปลี่ยนความล้มเหลวในการทดลองเป็นองค์ความรู้ใหม่',
    triggerDescriptionTh: 'เมื่อการวิจัยเวทมนตร์ การคิดค้นวิชา หรือการทดลองอีเธอร์ล้มเหลว',
    minAgeYears: 14,
    maxAgeYears: 85,
    steps: [
      {
        stepNumber: 1,
        titleTh: 'บันทึกข้อมูลความคลาดเคลื่อนและตั้งสมมติฐานใหม่',
        descriptionTh: 'ผลลัพธ์ที่ผิดพลาดเผยให้เห็นตัวแปรซ่อนเร้นที่ไม่เคยมีใครสังเกตมาก่อนในตำราพื้นฐาน',
        eventId: 'p10_rec_ev_research_1',
        actionChoiceLabelsTh: ['แยกวิเคราะห์ตัวแปรที่ทำให้วงจรพลังไม่เสถียร', 'ปรับลดขอบเขตการทดลองเพื่อคุมความแม่นยำ', 'เชิญนักวิจัยต่างสายมาร่วมตรวจสอบสมการ'],
        statRecoveryBonus: { int: 4, mana: 3, stress: -6 },
        grantsRecoveryFlag: 'recovery_research_step1'
      },
      {
        stepNumber: 2,
        titleTh: 'เดินเครื่องการทดลองชุดใหม่และตีพิมพ์ข้อค้นพบ',
        descriptionTh: 'สมมติฐานใหม่ที่สร้างจากความล้มเหลวครั้งก่อนนำไปสู่การค้นพบหลักการควบคุมพลังที่เสถียรและทรงประสิทธิภาพ',
        eventId: 'p10_rec_ev_research_2',
        actionChoiceLabelsTh: ['ทดสอบต้นแบบใหม่จนสำเร็จและจดบันทึกเป็นตำรา', 'นำผลการวิจัยไปประยุกต์ใช้ยกระดับวิชาเฉพาะตัว', 'เผยแพร่ผลงานวิจัยเพื่อรับทุนสนับสนุนจากสมาคม'],
        statRecoveryBonus: { int: 5, mana: 4, fame: 5, money: 350, stress: -8 },
        clearsFailureFlag: 'research_failed_recent',
        grantsRecoveryFlag: 'recovery_research_completed'
      }
    ]
  },
  {
    chainId: 'rec_09_grassroots_authority',
    category: 'LEADERSHIP_REJECTION',
    world: 'both',
    titleTh: 'สร้างบารมีจากฐานรากหลังพลาดตำแหน่งผู้นำ',
    triggerDescriptionTh: 'เมื่อไม่ได้รับเลือกขึ้นเป็นหัวหน้าทีมหรือผู้บริหารองค์กร',
    minAgeYears: 18,
    maxAgeYears: 80,
    steps: [
      {
        stepNumber: 1,
        titleTh: 'พิสูจน์ภาวะผู้นำผ่านการแก้ปัญหาหน้างานจริง',
        descriptionTh: 'ตำแหน่งทางการอาจยังมาไม่ถึง แต่ความเชื่อมั่นของสมาชิกสร้างได้จากการลงมือปกป้องและสนับสนุนทีมอย่างแท้จริง',
        eventId: 'p10_rec_ev_leadership_1',
        actionChoiceLabelsTh: ['อาสาดูแลภารกิจที่ไม่มีใครอยากรับผิดชอบ', 'ให้คำปรึกษาและปกป้องสมาชิกหน้าใหม่ในสังกัด', 'เสนอแผนปฏิรูปสวัสดิการที่เป็นประโยชน์ต่อส่วนรวม'],
        statRecoveryBonus: { mood: 5, fame: 5, stress: -7 },
        grantsRecoveryFlag: 'recovery_leadership_step1'
      },
      {
        stepNumber: 2,
        titleTh: 'ได้รับการสนับสนุนอย่างท่วมท้นจากสมาชิกสู่ตำแหน่งผู้นำ',
        descriptionTh: 'ผลงานและความทุ่มเทของคุณทำให้สมาชิกในองค์กรพร้อมใจกันเสนอชื่อคุณขึ้นดำรงตำแหน่งสำคัญ',
        eventId: 'p10_rec_ev_leadership_2',
        actionChoiceLabelsTh: ['รับตำแหน่งด้วยความนอบน้อมและวางวิสัยทัศน์ชัดเจน', 'แต่งตั้งคณะทำงานที่เปิดโอกาสให้คนมีความสามารถทุกกลุ่ม', 'ประกาศแนวทางบริหารที่โปร่งใสและตรวจสอบได้'],
        statRecoveryBonus: { fame: 8, mood: 7, int: 2, stress: -9 },
        clearsFailureFlag: 'leadership_rejected_recent',
        grantsRecoveryFlag: 'recovery_leadership_completed'
      }
    ]
  },
  {
    chainId: 'rec_10_debt_workout_plan',
    category: 'DEBT_BANKRUPTCY_RECOVERY',
    world: 'both',
    titleTh: 'แผนปลดหนี้และสร้างวินัยทางการเงินใหม่',
    triggerDescriptionTh: 'เมื่อเผชิญภาระหนี้สินหนักหรือเงินสดสำรองร่อยหรอ',
    minAgeYears: 18,
    maxAgeYears: 85,
    steps: [
      {
        stepNumber: 1,
        titleTh: 'เจรจาปรับโครงสร้างหนี้และสร้างรายได้เสริมเร่งด่วน',
        descriptionTh: 'คุณจัดทำแผนชำระหนี้ที่เป็นไปได้จริงเพื่อหยุดดอกเบี้ยทบต้น และใช้ทักษะที่มีหารายได้เสริมทันที',
        eventId: 'p10_rec_ev_debt_1',
        actionChoiceLabelsTh: ['เจรจาลดดอกเบี้ยและผ่อนชำระเป็นงวดคงที่', 'แปลงสินทรัพย์ไม่จำเป็นเป็นเงินสดสำรอง', 'รับงานพิเศษล่วงเวลาเพื่อเร่งปิดยอดเงินต้น'],
        statRecoveryBonus: { money: 600, int: 2, stress: -12 },
        grantsRecoveryFlag: 'recovery_debt_step1'
      },
      {
        stepNumber: 2,
        titleTh: 'ปิดบัญชีหนี้ก้อนหลักและสร้างกองทุนสำรองฉุกเฉิน',
        descriptionTh: 'ด้วยวินัยทางการเงินและรายได้ที่เพิ่มขึ้นอย่างต่อเนื่อง คุณสามารถปลดภาระหนี้ก้อนสำคัญและกลับมาตั้งหลักได้อย่างมั่นคง',
        eventId: 'p10_rec_ev_debt_2',
        actionChoiceLabelsTh: ['ชำระปิดยอดหนี้และรับหนังสือรับรองเครดิตคืน', 'จัดสรรรายได้ส่วนหนึ่งเข้าบัญชีเงินออมปลอดความเสี่ยง', 'ลงทุนในเครื่องมือทำมาหากินที่สร้างกระแสเงินสดระยะยาว'],
        statRecoveryBonus: { money: 850, mood: 8, fame: 3, stress: -15 },
        clearsFailureFlag: 'debt_crisis_recent',
        grantsRecoveryFlag: 'recovery_debt_completed'
      }
    ]
  },
  {
    chainId: 'rec_11_channel_stabilization',
    category: 'POWER_CONTROL_BACKLASH',
    world: 'both',
    titleTh: 'ปรับสมดุลวงจรพลังหลังเกิดอาการธาตุไฟเข้าแทรก/อีเธอร์ย้อนกลับ',
    triggerDescriptionTh: 'เมื่อฝืนทะลวงขีดจำกัดหรือผสานสกิลแล้วเกิดผลข้างเคียงต่อวงจรพลัง',
    minAgeYears: 12,
    maxAgeYears: 85,
    steps: [
      {
        stepNumber: 1,
        titleTh: 'ชำระล้างกระแสพลังตกค้างและวางรากฐานการควบคุมใหม่',
        descriptionTh: 'แทนที่จะฝืนเร่งปริมาณพลัง คุณหันมาฝึกการหายใจและการควบคุมความละเอียดของกระแสมานา/อีเธอร์ทีละจุด',
        eventId: 'p10_rec_ev_power_1',
        actionChoiceLabelsTh: ['ฝึกสมาธิจัดระเบียบจุดชีพจรพลังอย่างช้าๆ', 'ใช้สมุนไพรหรือผลึกบริสุทธิ์ช่วยดูดซับพลังปั่นป่วน', 'ลดระดับการใช้พลังรุนแรงและเน้นทักษะพื้นฐานให้ไร้ที่ติ'],
        statRecoveryBonus: { mana: 4, vit: 3, hp: 15, stress: -10 },
        grantsRecoveryFlag: 'recovery_power_step1'
      },
      {
        stepNumber: 2,
        titleTh: 'หลอมรวมวงจรพลังใหม่ที่เสถียรและบริสุทธิ์กว่าเดิม',
        descriptionTh: 'หลังจากชำระล้างพลังปั่นป่วนจนหมดสิ้น วงจรพลังของคุณกลับเหนียวแน่นและตอบสนองต่อการควบคุมได้แม่นยำขึ้นกว่าเดิม',
        eventId: 'p10_rec_ev_power_2',
        actionChoiceLabelsTh: ['เดินกระแสพลังเต็มวงรอบด้วยความสงบนิ่ง', 'ปรับปรุงโครงสร้างวิชาให้ใช้พลังงานน้อยลงแต่แม่นยำขึ้น', 'บันทึกเคล็ดวิชาควบคุมพลังป้องกันอาการย้อนกลับ'],
        statRecoveryBonus: { mana: 6, sense: 4, vit: 3, hp: 20, stress: -12 },
        clearsFailureFlag: 'power_backlash_recent',
        grantsRecoveryFlag: 'recovery_power_completed'
      }
    ]
  },
  {
    chainId: 'rec_12_dynasty_honor_revival',
    category: 'GENERATIONAL_SETBACK_COMEBACK',
    world: 'both',
    titleTh: 'กอบกู้เกียรติยศและมรดกตระกูลในรุ่นถัดไป',
    triggerDescriptionTh: 'เมื่อรับช่วงต่อตระกูลท่ามกลางหนี้สินหรือชื่อเสียงที่เสื่อมถอยจากรุ่นก่อน',
    minAgeYears: 12,
    maxAgeYears: 75,
    steps: [
      {
        stepNumber: 1,
        titleTh: 'ประกาศจุดยืนใหม่ของตระกูลและสะสางพันธะเก่า',
        descriptionTh: 'ในฐานะผู้สืบทอดรุ่นปัจจุบัน คุณเลือกเผชิญหน้ากับปัญหาที่ค้างคาอย่างโปร่งใสเพื่อสร้างความเชื่อมั่นใหม่ให้ตระกูล',
        eventId: 'p10_rec_ev_dynasty_1',
        actionChoiceLabelsTh: ['ชำระพันธสัญญาเก่าที่ค้างคาด้วยความซื่อสัตย์', 'นำตำราประจำตระกูลมาปัดฝุ่นและประยุกต์ใช้สร้างผลงานจริง', 'สร้างพันธมิตรกับคนรุ่นใหม่เพื่อเปิดศักราชใหม่ของตระกูล'],
        statRecoveryBonus: { fame: 6, mood: 6, sense: 3, stress: -8 },
        grantsRecoveryFlag: 'recovery_dynasty_step1'
      },
      {
        stepNumber: 2,
        titleTh: 'สร้างผลงานชิ้นเอกและสถาปนาเกียรติยศใหม่ของวงศ์ตระกูล',
        descriptionTh: 'ผู้คนต่างยอมรับในความสามารถและความซื่อตรงของคุณ จนชื่อเสียงของตระกูลกลับมารุ่งโรจน์ยิ่งกว่ายุคก่อน',
        eventId: 'p10_rec_ev_dynasty_2',
        actionChoiceLabelsTh: ['บรรลุภารกิจระดับเมืองในนามของตระกูล', 'เปิดหอจดหมายเหตุและสำนักวิชาเพื่อถ่ายทอดความรู้สู่สังคม', 'จัดพิธีรำลึกบรรพชนและประกาศปณิธานยุคใหม่'],
        statRecoveryBonus: { fame: 10, mood: 8, money: 500, stress: -10 },
        clearsFailureFlag: 'dynasty_setback_recent',
        grantsRecoveryFlag: 'recovery_dynasty_completed'
      }
    ]
  }
];

/**
 * Concrete GameEventDefinitions for Recovery Chains + Content Coverage Gap Fillers
 */
export const PHASE10_RECOVERY_AND_GAP_EVENTS: GameEventDefinition[] = [
  ...PHASE10_RECOVERY_STORY_CHAINS.flatMap((chain) =>
    chain.steps.map((step): GameEventDefinition => ({
      id: step.eventId,
      title: `${chain.titleTh}: ${step.titleTh}`,
      world: chain.world === 'both' ? 'common' : chain.world,
      category: 'chain',
      chainId: chain.chainId,
      chainName: chain.titleTh,
      chainStep: step.stepNumber,
      minAgeMonths: chain.minAgeYears * 12,
      maxAgeMonths: chain.maxAgeYears * 12,
      descriptionTemplate: `${step.descriptionTh} (${chain.triggerDescriptionTh})`,
      requirements: {
        minAgeYears: chain.minAgeYears,
        maxAgeYears: chain.maxAgeYears
      },
      weight: 32,
      cooldownMonths: 6,
      uniqueOncePerLife: false,
      intensityLevel: 3,
      tags: ['phase10_recovery', chain.category.toLowerCase()],
      choices: step.actionChoiceLabelsTh.map((label, idx) => {
        const baseBonus = step.statRecoveryBonus || {};
        const scaledForIdx = (): Record<string, number> => {
          const out: Record<string, number> = {};
          if (idx === 0) {
            // Proactive high-effort breakthrough: highest recovery reward + fame, higher difficulty & exertion
            for (const [k, v] of Object.entries(baseBonus)) {
              if (typeof v !== 'number') continue;
              if (k === 'stress') {
                out[k] = Math.round(v * 0.6); // less stress relief due to intense effort
              } else if (k === 'money') {
                out[k] = Math.round(v * 1.25);
              } else {
                out[k] = v > 0 ? Math.max(v + 1, Math.round(v * 1.25)) : v;
              }
            }
            out.fame = (out.fame || 0) + 3;
            out.hp = (out.hp || 0) - 3;
          } else if (idx === 1) {
            // Steady durable foundation: balanced stats + stronger vitality & stress relief, modest material investment
            for (const [k, v] of Object.entries(baseBonus)) {
              if (typeof v !== 'number') continue;
              out[k] = k === 'stress' ? v - 4 : v;
            }
            out.vit = (out.vit || 0) + 2;
            if (!baseBonus.money) {
              out.money = (out.money || 0) - 35;
            } else {
              out.mood = (out.mood || 0) - 2;
            }
          } else {
            // Guided lower-risk coordination: easier check, gentler ~65% stat recovery + sense/mood support
            for (const [k, v] of Object.entries(baseBonus)) {
              if (typeof v !== 'number') continue;
              out[k] = k === 'stress' ? Math.min(-3, Math.round(v * 0.85)) : Math.max(1, Math.round(v * 0.65));
            }
            out.sense = (out.sense || 0) + 2;
            out.mood = (out.mood || 0) + 4;
          }
          return out;
        };

        const approachFlag =
          idx === 0
            ? `${step.eventId}_proactive`
            : idx === 1
            ? `${step.eventId}_foundation`
            : `${step.eventId}_guided`;

        return {
          id: `${step.eventId}_c${idx + 1}`,
          text: label,
          difficulty: idx === 0 ? 26 : idx === 1 ? 18 : 12,
          primaryStat: (idx === 0 ? 'int' : idx === 1 ? 'vit' : 'sense') as 'int' | 'vit' | 'sense',
          actionBadgeThai: idx === 0 ? 'แก้ไขเชิงรุก' : idx === 1 ? 'วางรากฐานใหม่' : 'ขอคำปรึกษาและประสานงาน',
          shortTermPreview:
            idx === 0
              ? `ทุ่มสุดตัวเพื่อผลฟื้นตัวสูงสุดและชื่อเสียง แต่เหนื่อยล้าและเสี่ยงกว่า (${step.titleTh})`
              : idx === 1
              ? `วางระบบฟื้นตัวระยะยาวอย่างมั่นคงและคลายเครียดได้ดี (อาจมีต้นทุนลงแรง/ทรัพยากรเล็กน้อย)`
              : `เลือกแนวทางประสานงานที่เสี่ยงต่ำและได้มุมมองเพิ่ม แต่ผลฟื้นตัวหลักค่อยเป็นค่อยไป`,
          longTermPreview: `เปลี่ยนความล้มเหลวเป็นประสบการณ์ที่มีค่าและเปิดเส้นทางก้าวหน้าต่อไป`,
          successOutcome: {
            statChanges: scaledForIdx(),
            setFlags: [step.grantsRecoveryFlag, approachFlag],
            removeFlags: step.clearsFailureFlag ? [step.clearsFailureFlag] : undefined,
            narrativeText: `คุณตัดสินใจเลือก "${label}" อย่างมุ่งมั่น สามารถพลิกสถานการณ์จากความล้มเหลวกลับมาตั้งหลักได้อย่างแข็งแกร่ง`
          },
          failureOutcome: {
            statChanges: idx === 0 ? { int: 1, hp: -4, stress: 3 } : idx === 1 ? { vit: 1, stress: 1 } : { sense: 1, stress: -2 },
            setFlags: [step.grantsRecoveryFlag],
            narrativeText: `แม้การเลือก "${label}" จะต้องใช้เวลาและความอดทนมากกว่าที่คิด แต่คุณก็ได้บทเรียนสำคัญที่ช่วยให้ไม่ทำผิดซ้ำรอยเดิม`
          }
        };
      })
    }))
  ),
  // Targeted Content Gap Events ensuring 100% non-zero coverage across all World x LifeStage x Power x Career cells
  {
    id: 'p10_gap_isekai_unawakened_scholar_governance',
    title: 'การวางระบบทะเบียนและภาษีอากรแห่งสภาเมือง',
    world: 'isekai',
    category: 'career',
    minAgeMonths: 180,
    maxAgeMonths: 960,
    descriptionTemplate:
      'แม้ผู้ที่ไม่ได้ใช้เวทสายโจมตีโดยตรง แต่ความรู้ด้านกฎหมาย การบัญชี และการบริหารเสบียงของคุณกลับเป็นที่ต้องการอย่างยิ่งในสภาบริหารเมือง',
    requirements: {
      minAgeYears: 15
    },
    weight: 22,
    cooldownMonths: 14,
    intensityLevel: 2,
    tags: ['phase10_gap_coverage', 'isekai', 'governance', 'scholar'],
    choices: [
      {
        id: 'p10_gap_isekai_gov_c1',
        text: 'จัดทำระบบบัญชีเสบียงและคลังสำรองฤดูหนาวให้โปร่งใส',
        difficulty: 28,
        primaryStat: 'int',
        actionBadgeThai: 'บริหารราชการ',
        shortTermPreview: 'ได้รับค่าตอบแทนและชื่อเสียงด้านความซื่อสัตย์',
        longTermPreview: 'เพิ่มอิทธิพลในสภาเมืองและความมั่นคงของแคว้น',
        successOutcome: {
          statChanges: { int: 3, fame: 4, money: 320, stress: -4 },
          setFlags: ['isekai_civil_reform_contributor'],
          narrativeText: 'ระบบบัญชีคลังเสบียงที่คุณออกแบบช่วยลดการสูญเสียได้มากกว่าสองเท่า จนสภาเมืองมอบหนังสือยกย่องอย่างเป็นทางการ'
        }
      },
      {
        id: 'p10_gap_isekai_gov_c2',
        text: 'ไกล่เกลี่ยข้อพิพาททางการค้าระหว่างสมาคมช่างฝีมือและกองคาราวาน',
        difficulty: 24,
        primaryStat: 'sense',
        actionBadgeThai: 'เจรจาการทูต',
        shortTermPreview: 'สร้างเครือข่ายพันธมิตรทั้งสองฝ่าย',
        longTermPreview: 'เปิดโอกาสทางธุรกิจและที่ปรึกษากฎหมาย',
        successOutcome: {
          statChanges: { sense: 3, fame: 3, money: 260 },
          setFlags: ['isekai_trade_mediator'],
          narrativeText: 'ข้อตกลงร่วมที่คุณร่างขึ้นทำให้ทั้งสมาคมช่างและกองคาราวานพอใจและส่งงานที่ปรึกษาให้คุณอย่างต่อเนื่อง'
        }
      },
      {
        id: 'p10_gap_isekai_gov_c3',
        text: 'รวบรวมสถิติราคาสินค้าและแนวโน้มผลผลิตเพื่อวางแผนระยะยาว',
        difficulty: 15,
        primaryStat: 'int',
        actionBadgeThai: 'วิจัยข้อมูล',
        shortTermPreview: 'เพิ่มความเชี่ยวชาญด้านเศรษฐศาสตร์เมือง',
        longTermPreview: 'เป็นรากฐานสำหรับการลงทุนในอนาคต',
        successOutcome: {
          statChanges: { int: 2, money: 180, stress: -3 },
          narrativeText: 'บันทึกสถิติของคุณกลายเป็นเอกสารอ้างอิงสำคัญที่พ่อค้าและขุนนางท้องถิ่นต่างขอคัดลอกไปใช้งาน'
        }
      }
    ]
  },
  {
    id: 'p10_gap_hunter_unawakened_logistics_specialist',
    title: 'ศูนย์บัญชาการพลาธิการและวิเคราะห์ข้อมูลเกตภาคพลเรือน',
    world: 'hunter',
    category: 'career',
    minAgeMonths: 180,
    maxAgeMonths: 960,
    descriptionTemplate:
      'เบื้องหลังความสำเร็จของทีมฮันเตอร์ระดับสูงคือทีมสนับสนุนภาคพลเรือนที่ดูแลแผนที่โครงสร้างเกต อุปกรณ์สื่อสาร และการลำเลียงผู้ประสบภัย',
    requirements: {
      minAgeYears: 15
    },
    weight: 22,
    cooldownMonths: 14,
    intensityLevel: 2,
    tags: ['phase10_gap_coverage', 'hunter', 'civilian', 'research'],
    choices: [
      {
        id: 'p10_gap_hunter_civ_c1',
        text: 'พัฒนาระบบแจ้งเตือนเส้นทางอพยพพลเรือนอัตโนมัติรอบเขตเกต',
        difficulty: 26,
        primaryStat: 'int',
        actionBadgeThai: 'วิศวกรรมข้อมูล',
        shortTermPreview: 'ได้รับเงินรางวัลวิจัยและชื่อเสียงในสมาคม',
        longTermPreview: 'ยกระดับความปลอดภัยสาธารณะของมหานคร',
        successOutcome: {
          statChanges: { int: 3, fame: 4, money: 360, mood: 4 },
          setFlags: ['hunter_civil_safety_innovator'],
          narrativeText: 'ระบบแจ้งเตือนของคุณช่วยลดเวลาการอพยพพลเรือนลงได้ถึง 40% และถูกนำไปติดตั้งในเขตเฝ้าระวังทั่วเมือง'
        }
      },
      {
        id: 'p10_gap_hunter_civ_c2',
        text: 'บริหารสัญญาจัดส่งยุทโธปกรณ์และเวชภัณฑ์ฉุกเฉินให้ทีมสำรวจ',
        difficulty: 22,
        primaryStat: 'sense',
        actionBadgeThai: 'บริหารพลาธิการ',
        shortTermPreview: 'สร้างรายได้มั่นคงและความไว้วางใจจากกิลด์ต่างๆ',
        longTermPreview: 'ขยายเครือข่ายคู่ค้าในอุตสาหกรรมฮันเตอร์',
        successOutcome: {
          statChanges: { money: 410, sense: 3, int: 2 },
          setFlags: ['hunter_logistics_partner'],
          narrativeText: 'การจัดส่งเวชภัณฑ์ที่ตรงเวลาและไร้ข้อผิดพลาดทำให้กิลด์แนวหน้าต่อสัญญาความร่วมมือระยะยาวกับคุณ'
        }
      },
      {
        id: 'p10_gap_hunter_civ_c3',
        text: 'ตรวจสอบและคัดแยกแร่อีเธอร์ดิบในห้องปฏิบัติการกลาง',
        difficulty: 14,
        primaryStat: 'int',
        actionBadgeThai: 'ปฏิบัติการมาตรฐาน',
        shortTermPreview: 'ได้รับค่าตอบแทนแน่นอนและปลอดภัย',
        longTermPreview: 'สะสมความเข้าใจโครงสร้างแร่อีเธอร์',
        successOutcome: {
          statChanges: { money: 240, int: 2, stress: -3 },
          narrativeText: 'ความละเอียดรอบคอบในการคัดแยกแร่อีเธอร์ทำให้คุณได้รับโบนัสพิเศษจากห้องปฏิบัติการกลาง'
        }
      }
    ]
  }
];

/**
 * PHASE 10 — 8-STEP INTERACTIVE FIRST-TIME PLAYER TUTORIAL (Section 36)
 * Skippable, re-openable anytime, and strictly NEVER advances game time while open.
 */
export const PHASE10_TUTORIAL_STEPS: TutorialGuideStep[] = [
  {
    stepNumber: 1,
    stepId: 'tut_01_life_log_and_time',
    titleTh: '1. บันทึกชีวิตและระบบเวลา (1 Tick = 1 เดือน)',
    subtitleTh: 'เวลาเดินทีละ 1 เดือน (แสดงเดือนที่ 1 ถึง 12) และบันทึกทุกเหตุการณ์สำคัญ',
    explanationTh:
      'พื้นที่ตรงกลางคือ "บันทึกชีวิต (Life Log)" ที่รวบรวมเหตุการณ์ประจำเดือน ข่าวสารโลก และผลลัพธ์จากการตัดสินใจของคุณ เมื่อครบเดือนที่ 12 อายุของตัวละครจะเพิ่มขึ้น 1 ปีบริบูรณ์',
    uiZoneBadgeTh: 'พื้นที่กลางหน้าจอ (Life Log & Event Center)',
    actionableTipTh: 'คุณสามารถกรองดูเฉพาะเหตุการณ์สำคัญ ข่าวโลก หรือเรื่องราวส่วนตัวได้จากแถบตัวกรองด้านบนของบันทึกชีวิต'
  },
  {
    stepNumber: 2,
    stepId: 'tut_02_monthly_focus',
    titleTh: '2. การเลือกโฟกัสประจำเดือน (Monthly Focus)',
    subtitleTh: 'กำหนดกิจกรรมหลักที่ตัวละครทุ่มเทในแต่ละเดือน',
    explanationTh:
      'ในแต่ละเดือนคุณสามารถเลือกโฟกัส เช่น เรียนรู้ ฝึกฝนร่างกาย ฝึกพลังเวท/อีเธอร์ ทำงานหาเงิน ออกผจญภัย เข้าสังคม หรือพักผ่อน ซึ่งจะส่งผลโดยตรงต่อการเติบโตของค่าสถานะและประเภทเหตุการณ์ที่จะพบ',
    uiZoneBadgeTh: 'แถบควบคุมด้านล่าง (Bottom Control Dock)',
    actionableTipTh: 'ควรสลับมาเลือก "พักผ่อน" เมื่อความเครียดสูงหรือบาดเจ็บ เพื่อป้องกันอาการป่วยหนัก'
  },
  {
    stepNumber: 3,
    stepId: 'tut_03_autoplay_and_speed',
    titleTh: '3. ระบบเล่นอัตโนมัติ (Auto Play x1 ถึง x10)',
    subtitleTh: 'รองรับความเร็ว x1 • x2 • x4 • x6 • x8 • x10 ด้วยตรรกะเดียวกัน 100%',
    explanationTh:
      'เมื่อเปิด Auto Play เกมจะจำลองชีวิตทีละเดือนอย่างต่อเนื่องตามความเร็วที่เลือก และจะหยุดให้อัตโนมัติทันทีเมื่อมีเหตุการณ์สำคัญที่ต้องตัดสินใจ เมื่อคุณเลือกคำตอบแล้ว ระบบจะเดินหน้าต่อให้อัตโนมัติ',
    uiZoneBadgeTh: 'ปุ่ม Auto Play และตัวเลือกความเร็ว x1–x10',
    actionableTipTh: 'การเปิดหน้าต่างข้อมูลหรือเมนูใดๆ จะพัก Auto Play ชั่วคราวให้อัตโนมัติเพื่อความปลอดภัย'
  },
  {
    stepNumber: 4,
    stepId: 'tut_04_stats_and_power',
    titleTh: '4. ค่าสถานะ พลังเฉพาะตัว และการคิดค้นวิชา',
    subtitleTh: 'แยกศักยภาพติดตัว พลังที่ตื่นรู้ ความชำนาญ และสกิลที่คิดค้นเอง',
    explanationTh:
      'ตัวละครมีค่าสถานะหลัก (STR, AGI, VIT, INT, MANA, CHARM, LUCK) รวมถึงระบบวิวัฒนาการพลัง การทะลวงขีดจำกัด (Breakthrough) และการคิดค้นสกิลเฉพาะตัวที่สามารถตั้งชื่อและถ่ายทอดเป็นตำราให้ลูกหลานได้',
    uiZoneBadgeTh: 'แถบสถานะด้านบน (Top Status Header) และแท็บ "พลัง/สกิล"',
    actionableTipTh: 'แม้เป็นตัวละครที่ยังไม่ตื่นพลังหรือแรงก์ต่ำ ก็สามารถประสบความสำเร็จได้ด้วยทักษะ อาชีพ การวิจัย และเครือข่ายธุรกิจ'
  },
  {
    stepNumber: 5,
    stepId: 'tut_05_event_choices',
    titleTh: '5. การตัดสินใจในเหตุการณ์และผลกระทบต่อเนื่อง',
    subtitleTh: 'ทุกทางเลือกเชื่อมโยงกับบริบทจริงและสร้างผลลัพธ์ระยะยาว (Butterfly Effect)',
    explanationTh:
      'แต่ละตัวเลือกจะระบุแนวทาง การใช้ค่าสถานะหรือสกิล ตลอดจนผลลัพธ์ระยะสั้นและระยะยาว การตัดสินใจของคุณจะถูกจดจำโดย NPC และอาจส่งผลตามมาในอีกหลายเดือนหรือหลายปีข้างหน้า',
    uiZoneBadgeTh: 'หน้าต่างตัดสินใจเหตุการณ์ (Choice Event Modal)',
    actionableTipTh: 'หากประสบความสำเร็จหรือล้มเหลว ระบบมีเส้นทางฟื้นฟูและตั้งหลักใหม่ให้เสมอ ไม่มีการตันกลางคัน'
  },
  {
    stepNumber: 6,
    stepId: 'tut_06_risk_levels',
    titleTh: '6. ระดับความเสี่ยงทั้ง 6 ระดับ (6 Risk Levels)',
    subtitleTh: 'ประเมินโอกาสสำเร็จและความเสี่ยงก่อนตัดสินใจ',
    explanationTh:
      'ตัวเลือกในเกมแสดงระดับความเสี่ยง 6 ระดับ ได้แก่ ปลอดภัย (SAFE), ความเสี่ยงต่ำ (LOW), ความเสี่ยงปานกลาง (MEDIUM), ความเสี่ยงสูง (HIGH), อันตรายมาก (EXTREME) และเดิมพันชีวิต (LETHAL)',
    uiZoneBadgeTh: 'ป้ายระบุความเสี่ยงและเปอร์เซ็นต์โอกาสสำเร็จบนปุ่มตัวเลือก',
    actionableTipTh: 'การฝึกฝนค่าสถานะที่เกี่ยวข้องหรือมีอุปกรณ์และพรรคพวกที่เหมาะสมจะช่วยเพิ่มโอกาสสำเร็จและลดความเสี่ยงลง'
  },
  {
    stepNumber: 7,
    stepId: 'tut_07_save_system',
    titleTh: '7. ระบบบันทึกข้อมูล 3 ช่อง (3-Slot Save System)',
    subtitleTh: 'บันทึกอัตโนมัติ ป้องกันเซฟทับข้ามชีวิต และรองรับการส่งออก/นำเข้า JSON',
    explanationTh:
      'เกมแยกช่องบันทึกออกเป็น 3 ช่องอิสระ (Slot 01–03) พร้อมระบบสำรองข้อมูลอัตโนมัติ (Backup) และป้องกันการเขียนทับจากเซสชันเก่า คุณสามารถส่งออกไฟล์เซฟเก็บไว้หรือกู้คืนได้ทุกเมื่อ',
    uiZoneBadgeTh: 'เมนูหยุดเกม (Pause Menu) และหน้าจัดการช่องบันทึก',
    actionableTipTh: 'คุณสามารถปรับระดับความยาก (ผ่อนคลาย / มาตรฐาน / ท้าทาย) ได้ตลอดเวลาในหน้าตั้งค่า'
  },
  {
    stepNumber: 8,
    stepId: 'tut_08_story_journal_and_dynasty',
    titleTh: '8. บันทึกเรื่องราวและสายตระกูลหลายรุ่น (Story Journal & Dynasty)',
    subtitleTh: 'ติดตามภารกิจหลัก สายเรื่องราวส่วนตัว และสืบทอดมรดกสู่ลูกหลาน',
    explanationTh:
      'คุณสามารถตรวจสอบสายเรื่องราวที่กำลังดำเนินอยู่ คำมั่นสัญญา แผนผังวงศ์ตระกูล พินัยกรรม หอจดหมายเหตุ และสำนักวิชาของตระกูลได้จากแท็บด้านล่าง เมื่อตัวละครสิ้นอายุขัย คุณสามารถเลือกทายาทเพื่อเล่นต่อในโลกเดิมได้ทันที',
    uiZoneBadgeTh: 'แท็บ "เรื่องราว", "ตระกูล/ทายาท" และ "สังคม/องค์กร"',
    actionableTipTh: 'เปิดอ่านคู่มือนี้ซ้ำได้ทุกเมื่อผ่านปุ่ม "คู่มือผู้เล่นใหม่" ในเมนูหลักหรือเมนูตั้งค่า'
  }
];
