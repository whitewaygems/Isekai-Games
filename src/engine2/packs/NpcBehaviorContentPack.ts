import { WorldType } from '../../types/game';
import {
  NpcGoalRecord,
  NpcLifestyleType,
  Personality14Scores,
  PersonalValues16,
  UniversalActionDefinition
} from '../types';

export interface PersonalityArchetypeDef {
  id: string;
  nameEn: string;
  nameTh: string;
  defaultLifestyle: NpcLifestyleType;
  traitBiases: Partial<Personality14Scores>;
  valueBiases: Partial<PersonalValues16>;
  preferredInterests: string[];
}

export interface LifeAspirationDef {
  id: string;
  worldScope: WorldType | 'common';
  category: NpcGoalRecord['category'];
  titleTh: string;
  motivationTh: string;
  eligibility: {
    minAgeMonths: number;
    maxAgeMonths?: number;
    requiresAwakened?: boolean;
    requiresFirstGateOpened?: boolean;
    minInt?: number;
    minPower?: number;
    minWealth?: number;
  };
  progressCriteriaTh: string;
  actionPaths: string[];
  requiredResources: { money?: number; minInt?: number; minPower?: number };
  successCriteria: { targetProgress: number; minStat?: { key: 'int' | 'power' | 'wealth' | 'fame'; value: number } };
  revisionConditions: string[];
  valueWeights: Partial<PersonalValues16>;
}

export interface PlanningStrategyDef {
  id: string;
  nameTh: string;
  worldScope: WorldType | 'common';
  goalCategories: NpcGoalRecord['category'][];
  actionSteps: string[];
  fallbackSteps: string[];
  expectedDurationMonths: number;
  requiredMoney: number;
}

export interface SocialInitiativeArchetypeDef {
  id: string;
  worldScope: WorldType | 'common';
  semanticSignature: string;
  titleTh: string;
  objectiveTemplateTh: string;
  motivation: string;
  proposedActionId: string;
  minAgeMonths: number;
  maxAgeMonths?: number;
  minRelationshipScore: number;
  cooldownMonths: number;
  requiredMoney: number;
  canTargetChildPlayer: boolean;
}

export interface PersonalStoryArchetypeDef {
  id: string;
  worldScope: WorldType | 'common';
  category: NpcGoalRecord['category'];
  titleTh: string;
  triggerGoalCategories: NpcGoalRecord['category'][];
  minAgeMonths: number;
  stages: Array<{
    stage: number;
    titleTh: string;
    progressSummaryTh: string;
    setbackSummaryTh: string;
  }>;
}

export interface InterestDefinition {
  id: string;
  labelTh: string;
  worldScope: WorldType | 'common';
  minAgeMonths: number;
  relevantSkills: string[];
  relatedActionCategories: UniversalActionDefinition['category'][];
}

// =========================================================================
// 1. 14 INDIVIDUAL INTERESTS (Section 11)
// =========================================================================
export const NPC_INTEREST_CATALOG: InterestDefinition[] = [
  { id: 'int_reading', labelTh: 'การอ่านและวรรณกรรม', worldScope: 'common', minAgeMonths: 48, relevantSkills: ['literacy', 'lore'], relatedActionCategories: ['study', 'research'] },
  { id: 'int_music', labelTh: 'ดนตรีและการขับร้อง', worldScope: 'common', minAgeMonths: 36, relevantSkills: ['performance', 'art'], relatedActionCategories: ['socialize', 'recover'] },
  { id: 'int_art', labelTh: 'ศิลปะและงานประณีต', worldScope: 'common', minAgeMonths: 36, relevantSkills: ['crafting', 'design'], relatedActionCategories: ['study', 'work'] },
  { id: 'int_sports', labelTh: 'กีฬาและการออกกำลัง', worldScope: 'common', minAgeMonths: 48, relevantSkills: ['athletics', 'stamina'], relatedActionCategories: ['train', 'socialize'] },
  { id: 'int_cooking', labelTh: 'การทำอาหารและโภชนาการ', worldScope: 'common', minAgeMonths: 60, relevantSkills: ['culinary', 'household'], relatedActionCategories: ['work', 'recover'] },
  { id: 'int_travel', labelTh: 'การเดินทางและสำรวจ', worldScope: 'common', minAgeMonths: 96, relevantSkills: ['navigation', 'survival'], relatedActionCategories: ['travel', 'mission'] },
  { id: 'int_nature', labelTh: 'ธรรมชาติและพฤกษศาสตร์', worldScope: 'common', minAgeMonths: 48, relevantSkills: ['herbalism', 'ecology'], relatedActionCategories: ['research', 'recover'] },
  { id: 'int_commerce', labelTh: 'การค้าและการลงทุน', worldScope: 'common', minAgeMonths: 132, relevantSkills: ['negotiation', 'accounting'], relatedActionCategories: ['trade', 'business'] },
  { id: 'int_technology', labelTh: 'เทคโนโลยีและวิศวกรรม', worldScope: 'common', minAgeMonths: 96, relevantSkills: ['engineering', 'analysis'], relatedActionCategories: ['research', 'study'] },
  { id: 'int_research', labelTh: 'การวิจัยและวิทยาศาสตร์', worldScope: 'common', minAgeMonths: 108, relevantSkills: ['methodology', 'theory'], relatedActionCategories: ['research', 'study'] },
  { id: 'int_magic', labelTh: 'เวทมนตร์และศาสตร์ลี้ลับ', worldScope: 'isekai', minAgeMonths: 60, relevantSkills: ['mana_theory', 'alchemy'], relatedActionCategories: ['study', 'train', 'research'] },
  { id: 'int_history', labelTh: 'ประวัติศาสตร์และโบราณคดี', worldScope: 'common', minAgeMonths: 84, relevantSkills: ['archives', 'strategy'], relatedActionCategories: ['study', 'research'] },
  { id: 'int_training', labelTh: 'การฝึกฝนและศิลปะการต่อสู้', worldScope: 'common', minAgeMonths: 72, relevantSkills: ['combat_basics', 'discipline'], relatedActionCategories: ['train', 'mission'] },
  { id: 'int_family_care', labelTh: 'การดูแลครอบครัวและชุมชน', worldScope: 'common', minAgeMonths: 84, relevantSkills: ['caregiving', 'mediation'], relatedActionCategories: ['socialize', 'recover'] }
];

// =========================================================================
// 2. 24 PERSONALITY ARCHETYPES (Section 6)
// =========================================================================
export const PERSONALITY_ARCHETYPES_24: PersonalityArchetypeDef[] = [
  { id: 'arch_ambitious', nameEn: 'The Ambitious', nameTh: 'ผู้ทะเยอทะยาน', defaultLifestyle: 'MERCHANT_BUILDER', traitBiases: { ambition: 24, competitiveness: 18, discipline: 12 }, valueBiases: { achievement: 25, recognition: 18, wealth: 14 }, preferredInterests: ['int_commerce', 'int_training'] },
  { id: 'arch_scholar', nameEn: 'The Scholar', nameTh: 'ผู้รักการเรียนรู้', defaultLifestyle: 'SCHOLAR_RESEARCHER', traitBiases: { curiosity: 26, patience: 16, discipline: 14 }, valueBiases: { knowledge: 28, innovation: 14, tradition: 8 }, preferredInterests: ['int_reading', 'int_research', 'int_history'] },
  { id: 'arch_adventurer', nameEn: 'The Adventurer', nameTh: 'นักผจญภัย', defaultLifestyle: 'ADVENTURER_FIGHTER', traitBiases: { courage: 24, openness: 18, adaptability: 16, caution: -10 }, valueBiases: { adventure: 28, freedom: 20 }, preferredInterests: ['int_travel', 'int_training', 'int_nature'] },
  { id: 'arch_guardian', nameEn: 'The Guardian', nameTh: 'ผู้ปกป้อง', defaultLifestyle: 'FAMILY_CARETAKER', traitBiases: { loyalty: 24, compassion: 20, courage: 16 }, valueBiases: { family: 26, duty: 22, security: 16 }, preferredInterests: ['int_family_care', 'int_training'] },
  { id: 'arch_strategist', nameEn: 'The Strategist', nameTh: 'นักวางแผน', defaultLifestyle: 'SCHOLAR_RESEARCHER', traitBiases: { caution: 20, discipline: 20, patience: 18, ambition: 12 }, valueBiases: { achievement: 20, knowledge: 18, security: 14 }, preferredInterests: ['int_history', 'int_research', 'int_technology'] },
  { id: 'arch_creator', nameEn: 'The Creator', nameTh: 'นักสร้างสรรค์', defaultLifestyle: 'SCHOLAR_RESEARCHER', traitBiases: { openness: 24, curiosity: 20, independence: 16 }, valueBiases: { creativity: 28, innovation: 22, freedom: 14 }, preferredInterests: ['int_art', 'int_music', 'int_technology'] },
  { id: 'arch_entrepreneur', nameEn: 'The Entrepreneur', nameTh: 'ผู้ประกอบการ', defaultLifestyle: 'MERCHANT_BUILDER', traitBiases: { ambition: 22, adaptability: 18, sociability: 14, independence: 16 }, valueBiases: { wealth: 24, innovation: 18, achievement: 18 }, preferredInterests: ['int_commerce', 'int_technology'] },
  { id: 'arch_idealist', nameEn: 'The Idealist', nameTh: 'ผู้มีอุดมการณ์', defaultLifestyle: 'SOCIAL_DIPLOMAT', traitBiases: { compassion: 24, courage: 14, openness: 16 }, valueBiases: { justice: 26, compassion: 24, community: 18 }, preferredInterests: ['int_history', 'int_family_care', 'int_reading'] },
  { id: 'arch_pragmatist', nameEn: 'The Pragmatist', nameTh: 'ผู้เน้นความเป็นจริง', defaultLifestyle: 'BALANCED_CITIZEN', traitBiases: { caution: 18, adaptability: 18, discipline: 14, emotionalResilience: 14 }, valueBiases: { security: 22, wealth: 14, duty: 14 }, preferredInterests: ['int_commerce', 'int_cooking'] },
  { id: 'arch_loyal_companion', nameEn: 'The Loyal Companion', nameTh: 'ผู้ให้ความสำคัญกับมิตรภาพ', defaultLifestyle: 'SOCIAL_DIPLOMAT', traitBiases: { loyalty: 26, sociability: 20, compassion: 16 }, valueBiases: { community: 24, family: 18, honor: 16 }, preferredInterests: ['int_music', 'int_sports', 'int_family_care'] },
  { id: 'arch_independent', nameEn: 'The Independent', nameTh: 'ผู้รักความเป็นอิสระ', defaultLifestyle: 'ADVENTURER_FIGHTER', traitBiases: { independence: 28, adaptability: 16, courage: 12, sociability: -8 }, valueBiases: { freedom: 28, adventure: 16, creativity: 14 }, preferredInterests: ['int_travel', 'int_nature', 'int_art'] },
  { id: 'arch_caregiver', nameEn: 'The Caregiver', nameTh: 'ผู้ชอบดูแลผู้อื่น', defaultLifestyle: 'FAMILY_CARETAKER', traitBiases: { compassion: 26, patience: 22, loyalty: 18 }, valueBiases: { family: 28, compassion: 24, community: 18 }, preferredInterests: ['int_family_care', 'int_cooking', 'int_nature'] },
  { id: 'arch_perfectionist', nameEn: 'The Perfectionist', nameTh: 'ผู้รักความสมบูรณ์แบบ', defaultLifestyle: 'SCHOLAR_RESEARCHER', traitBiases: { discipline: 26, caution: 18, patience: 16, competitiveness: 12 }, valueBiases: { achievement: 24, honor: 18, knowledge: 16 }, preferredInterests: ['int_art', 'int_research', 'int_reading'] },
  { id: 'arch_explorer', nameEn: 'The Explorer', nameTh: 'ผู้ชอบค้นพบสิ่งใหม่', defaultLifestyle: 'ADVENTURER_FIGHTER', traitBiases: { curiosity: 24, openness: 24, adaptability: 18 }, valueBiases: { adventure: 26, knowledge: 20, freedom: 18 }, preferredInterests: ['int_travel', 'int_nature', 'int_magic'] },
  { id: 'arch_diplomat', nameEn: 'The Diplomat', nameTh: 'ผู้ชอบประสานความสัมพันธ์', defaultLifestyle: 'SOCIAL_DIPLOMAT', traitBiases: { sociability: 24, patience: 18, compassion: 16, adaptability: 14 }, valueBiases: { community: 26, justice: 18, honor: 16 }, preferredInterests: ['int_history', 'int_music', 'int_commerce'] },
  { id: 'arch_competitor', nameEn: 'The Competitor', nameTh: 'นักแข่งขัน', defaultLifestyle: 'ADVENTURER_FIGHTER', traitBiases: { competitiveness: 28, ambition: 20, courage: 16, emotionalResilience: 12 }, valueBiases: { achievement: 26, recognition: 24, honor: 16 }, preferredInterests: ['int_sports', 'int_training'] },
  { id: 'arch_traditionalist', nameEn: 'The Traditionalist', nameTh: 'ผู้ให้ความสำคัญกับธรรมเนียม', defaultLifestyle: 'FAMILY_CARETAKER', traitBiases: { loyalty: 22, discipline: 20, caution: 18, openness: -8 }, valueBiases: { tradition: 28, duty: 22, honor: 20, family: 18 }, preferredInterests: ['int_history', 'int_family_care', 'int_cooking'] },
  { id: 'arch_reformer', nameEn: 'The Reformer', nameTh: 'ผู้ต้องการสร้างความเปลี่ยนแปลง', defaultLifestyle: 'SOCIAL_DIPLOMAT', traitBiases: { openness: 22, courage: 18, ambition: 16, independence: 14 }, valueBiases: { innovation: 26, justice: 24, community: 18 }, preferredInterests: ['int_technology', 'int_research', 'int_history'] },
  { id: 'arch_dreamer', nameEn: 'The Dreamer', nameTh: 'ผู้มีความฝัน', defaultLifestyle: 'BALANCED_CITIZEN', traitBiases: { openness: 24, curiosity: 18, compassion: 14, caution: -6 }, valueBiases: { creativity: 24, freedom: 20, adventure: 16 }, preferredInterests: ['int_art', 'int_music', 'int_reading'] },
  { id: 'arch_realist', nameEn: 'The Realist', nameTh: 'ผู้ประเมินสิ่งต่าง ๆ ตามข้อเท็จจริง', defaultLifestyle: 'BALANCED_CITIZEN', traitBiases: { caution: 22, emotionalResilience: 18, discipline: 16 }, valueBiases: { security: 24, knowledge: 16, duty: 14 }, preferredInterests: ['int_reading', 'int_commerce', 'int_technology'] },
  { id: 'arch_mentor', nameEn: 'The Mentor', nameTh: 'ผู้ชอบถ่ายทอดความรู้', defaultLifestyle: 'RETIRED_MENTOR', traitBiases: { patience: 24, compassion: 20, loyalty: 16, curiosity: 14 }, valueBiases: { knowledge: 22, community: 22, duty: 18, compassion: 18 }, preferredInterests: ['int_reading', 'int_history', 'int_family_care'] },
  { id: 'arch_survivor', nameEn: 'The Survivor', nameTh: 'ผู้ให้ความสำคัญกับความมั่นคง', defaultLifestyle: 'BALANCED_CITIZEN', traitBiases: { caution: 24, emotionalResilience: 24, adaptability: 18 }, valueBiases: { security: 28, family: 20, wealth: 16 }, preferredInterests: ['int_cooking', 'int_nature', 'int_commerce'] },
  { id: 'arch_socializer', nameEn: 'The Socializer', nameTh: 'ผู้ชอบสร้างเครือข่าย', defaultLifestyle: 'SOCIAL_DIPLOMAT', traitBiases: { sociability: 28, adaptability: 16, openness: 16 }, valueBiases: { community: 24, recognition: 20, freedom: 14 }, preferredInterests: ['int_music', 'int_sports', 'int_commerce'] },
  { id: 'arch_peace_seeker', nameEn: 'The Peace Seeker', nameTh: 'ผู้แสวงหาชีวิตสงบ', defaultLifestyle: 'BALANCED_CITIZEN', traitBiases: { patience: 24, compassion: 18, emotionalResilience: 16, competitiveness: -12 }, valueBiases: { security: 24, family: 20, freedom: 18 }, preferredInterests: ['int_nature', 'int_cooking', 'int_reading'] }
];

// =========================================================================
// 3. 120 NPC ACTION DEFINITIONS (40 COMMON + 40 ISEKAI + 40 HUNTER) (Section 41)
// All bound to real handlers in UniversalActionSystem!
// =========================================================================
interface ActionSeedSpec {
  id: string;
  worldScope: WorldType | 'common';
  category: UniversalActionDefinition['category'];
  labelTh: string;
  minAgeMonths: number;
  maxAgeMonths?: number;
  requiresAwakened?: boolean;
  requiresFirstGateOpened?: boolean;
  minInt?: number;
  minPower?: number;
  moneyCost: number;
  activityCost: number;
  durationMonths: number;
  baseRisk: number;
  effectHandlerId: string;
}

const RAW_ACTION_SPECS: ActionSeedSpec[] = [
  // ---- COMMON (40) ----
  // Education & Study (4)
  { id: 'nact_c_basic_study', worldScope: 'common', category: 'study', labelTh: 'ทบทวนบทเรียนพื้นฐาน', minAgeMonths: 60, moneyCost: 5, activityCost: 30, durationMonths: 1, baseRisk: 0.01, effectHandlerId: 'handler_study' },
  { id: 'nact_c_academy_prep', worldScope: 'common', category: 'study', labelTh: 'เตรียมตัวสอบเข้าสถานศึกษา', minAgeMonths: 132, moneyCost: 25, activityCost: 40, durationMonths: 1, baseRisk: 0.02, effectHandlerId: 'handler_study' },
  { id: 'nact_c_library_reading', worldScope: 'common', category: 'study', labelTh: 'ค้นคว้าตำราในห้องสมุดเมือง', minAgeMonths: 84, moneyCost: 10, activityCost: 30, durationMonths: 1, baseRisk: 0.01, effectHandlerId: 'handler_study' },
  { id: 'nact_c_vocational_course', worldScope: 'common', category: 'study', labelTh: 'เข้าอบรมวิชาชีพเฉพาะทาง', minAgeMonths: 168, moneyCost: 45, activityCost: 40, durationMonths: 1, baseRisk: 0.02, effectHandlerId: 'handler_study' },
  // Career & Work (5)
  { id: 'nact_c_part_time_work', worldScope: 'common', category: 'work', labelTh: 'ทำงานพิเศษเก็บออมเงิน', minAgeMonths: 156, moneyCost: 0, activityCost: 35, durationMonths: 1, baseRisk: 0.02, effectHandlerId: 'handler_work' },
  { id: 'nact_c_apply_job', worldScope: 'common', category: 'work', labelTh: 'สมัครงานและยื่นประวัติตามคุณสมบัติ', minAgeMonths: 180, moneyCost: 15, activityCost: 30, durationMonths: 1, baseRisk: 0.03, effectHandlerId: 'handler_apply_career' },
  { id: 'nact_c_steady_job', worldScope: 'common', category: 'work', labelTh: 'ปฏิบัติงานประจำอย่างสม่ำเสมอ', minAgeMonths: 180, moneyCost: 0, activityCost: 50, durationMonths: 1, baseRisk: 0.02, effectHandlerId: 'handler_work' },
  { id: 'nact_c_overtime_shift', worldScope: 'common', category: 'work', labelTh: 'รับงานล่วงเวลาเพื่อสร้างผลงาน', minAgeMonths: 192, moneyCost: 0, activityCost: 60, durationMonths: 1, baseRisk: 0.06, effectHandlerId: 'handler_work' },
  { id: 'nact_c_craft_commission', worldScope: 'common', category: 'work', labelTh: 'รับจ้างผลิตชิ้นงานฝีมือตามสั่ง', minAgeMonths: 168, moneyCost: 20, activityCost: 40, durationMonths: 1, baseRisk: 0.04, effectHandlerId: 'handler_work' },
  // Family & Household (4)
  { id: 'nact_c_household_budget', worldScope: 'common', category: 'socialize', labelTh: 'วางแผนค่าใช้จ่ายและดูแลครัวเรือน', minAgeMonths: 180, moneyCost: 10, activityCost: 25, durationMonths: 1, baseRisk: 0.01, effectHandlerId: 'handler_household' },
  { id: 'nact_c_child_care', worldScope: 'common', category: 'socialize', labelTh: 'ดูแลและอบรมสมาชิกเยาวชนในบ้าน', minAgeMonths: 192, moneyCost: 15, activityCost: 30, durationMonths: 1, baseRisk: 0.01, effectHandlerId: 'handler_household' },
  { id: 'nact_c_family_gathering', worldScope: 'common', category: 'socialize', labelTh: 'ใช้เวลาร่วมรับประทานอาหารกับครอบครัว', minAgeMonths: 36, moneyCost: 10, activityCost: 20, durationMonths: 1, baseRisk: 0.01, effectHandlerId: 'handler_household' },
  { id: 'nact_c_support_elder', worldScope: 'common', category: 'socialize', labelTh: 'ดูแลสุขภาพผู้สูงอายุในครอบครัว', minAgeMonths: 144, moneyCost: 15, activityCost: 25, durationMonths: 1, baseRisk: 0.01, effectHandlerId: 'handler_household' },
  // Social & Mentorship (4)
  { id: 'nact_c_make_friends', worldScope: 'common', category: 'socialize', labelTh: 'เข้าร่วมกิจกรรมชุมชนเพื่อรู้จักเพื่อนใหม่', minAgeMonths: 48, moneyCost: 5, activityCost: 20, durationMonths: 1, baseRisk: 0.01, effectHandlerId: 'handler_socialize' },
  { id: 'nact_c_network_peers', worldScope: 'common', category: 'socialize', labelTh: 'พบปะแลกเปลี่ยนกับเพื่อนร่วมสายอาชีพ', minAgeMonths: 180, moneyCost: 25, activityCost: 25, durationMonths: 1, baseRisk: 0.02, effectHandlerId: 'handler_socialize' },
  { id: 'nact_c_mentor_junior', worldScope: 'common', category: 'socialize', labelTh: 'ถ่ายทอดประสบการณ์ให้รุ่นน้องและศิษย์', minAgeMonths: 240, minInt: 24, moneyCost: 0, activityCost: 30, durationMonths: 1, baseRisk: 0.01, effectHandlerId: 'handler_mentor' },
  { id: 'nact_c_community_service', worldScope: 'common', category: 'socialize', labelTh: 'ช่วยเหลือกิจกรรมสาธารณประโยชน์ของเมือง', minAgeMonths: 120, moneyCost: 10, activityCost: 25, durationMonths: 1, baseRisk: 0.02, effectHandlerId: 'handler_socialize' },
  // Training (3)
  { id: 'nact_c_physical_conditioning', worldScope: 'common', category: 'train', labelTh: 'ออกกำลังกายเสริมความแข็งแรงพื้นฐาน', minAgeMonths: 72, moneyCost: 5, activityCost: 30, durationMonths: 1, baseRisk: 0.03, effectHandlerId: 'handler_train' },
  { id: 'nact_c_athletic_sparring', worldScope: 'common', category: 'train', labelTh: 'ฝึกซ้อมทักษะกีฬาและความคล่องตัว', minAgeMonths: 96, moneyCost: 15, activityCost: 35, durationMonths: 1, baseRisk: 0.06, effectHandlerId: 'handler_train' },
  { id: 'nact_c_self_defense_drill', worldScope: 'common', category: 'train', labelTh: 'ฝึกศิลปะป้องกันตัวพื้นฐาน', minAgeMonths: 120, moneyCost: 20, activityCost: 35, durationMonths: 1, baseRisk: 0.07, effectHandlerId: 'handler_train' },
  // Research & Projects (4)
  { id: 'nact_c_independent_research', worldScope: 'common', category: 'research', labelTh: 'ดำเนินโครงการวิจัยอิสระในสาขาที่สนใจ', minAgeMonths: 192, minInt: 26, moneyCost: 60, activityCost: 45, durationMonths: 2, baseRisk: 0.05, effectHandlerId: 'handler_research' },
  { id: 'nact_c_write_treatise', worldScope: 'common', category: 'research', labelTh: 'เรียบเรียงตำราและบันทึกองค์ความรู้', minAgeMonths: 216, minInt: 30, moneyCost: 35, activityCost: 40, durationMonths: 2, baseRisk: 0.03, effectHandlerId: 'handler_research' },
  { id: 'nact_c_joint_project', worldScope: 'common', category: 'research', labelTh: 'ร่วมทำโครงการพัฒนากับสถาบันท้องถิ่น', minAgeMonths: 192, minInt: 24, moneyCost: 45, activityCost: 40, durationMonths: 1, baseRisk: 0.05, effectHandlerId: 'handler_research' },
  { id: 'nact_c_prototype_craft', worldScope: 'common', category: 'research', labelTh: 'ทดลองสร้างต้นแบบเครื่องมือใหม่', minAgeMonths: 180, minInt: 25, moneyCost: 55, activityCost: 40, durationMonths: 1, baseRisk: 0.06, effectHandlerId: 'handler_research' },
  // Travel (3)
  { id: 'nact_c_relocate_city', worldScope: 'common', category: 'travel', labelTh: 'เดินทางย้ายเมืองเพื่อหาโอกาสใหม่', minAgeMonths: 180, moneyCost: 60, activityCost: 45, durationMonths: 1, baseRisk: 0.08, effectHandlerId: 'handler_travel' },
  { id: 'nact_c_regional_trip', worldScope: 'common', category: 'travel', labelTh: 'ออกเดินทางทัศนศึกษาต่างถิ่น', minAgeMonths: 144, moneyCost: 45, activityCost: 35, durationMonths: 1, baseRisk: 0.07, effectHandlerId: 'handler_travel' },
  { id: 'nact_c_visit_relatives', worldScope: 'common', category: 'travel', labelTh: 'เดินทางเยี่ยมเยียนญาติและมิตรสหาย', minAgeMonths: 120, moneyCost: 30, activityCost: 30, durationMonths: 1, baseRisk: 0.04, effectHandlerId: 'handler_travel' },
  // Economy & Business (5)
  { id: 'nact_c_local_trade', worldScope: 'common', category: 'trade', labelTh: 'ซื้อขายสินค้าในตลาดท้องถิ่น', minAgeMonths: 180, moneyCost: 40, activityCost: 35, durationMonths: 1, baseRisk: 0.08, effectHandlerId: 'handler_trade' },
  { id: 'nact_c_savings_plan', worldScope: 'common', category: 'trade', labelTh: 'จัดสรรเงินออมและบริหารสินทรัพย์ส่วนตัว', minAgeMonths: 180, moneyCost: 20, activityCost: 20, durationMonths: 1, baseRisk: 0.02, effectHandlerId: 'handler_trade' },
  { id: 'nact_c_start_small_shop', worldScope: 'common', category: 'business', labelTh: 'บริหารร้านค้าและกิจการขนาดย่อม', minAgeMonths: 204, moneyCost: 90, activityCost: 45, durationMonths: 1, baseRisk: 0.11, effectHandlerId: 'handler_business' },
  { id: 'nact_c_expand_supply', worldScope: 'common', category: 'business', labelTh: 'ขยายเครือข่ายคู่ค้าและห่วงโซ่อุปทาน', minAgeMonths: 216, moneyCost: 110, activityCost: 45, durationMonths: 1, baseRisk: 0.12, effectHandlerId: 'handler_business' },
  { id: 'nact_c_invest_venture', worldScope: 'common', category: 'business', labelTh: 'ร่วมลงทุนในกิจการที่มีศักยภาพ', minAgeMonths: 216, moneyCost: 130, activityCost: 30, durationMonths: 1, baseRisk: 0.14, effectHandlerId: 'handler_business' },
  // Management (3)
  { id: 'nact_c_team_coordination', worldScope: 'common', category: 'manage_org', labelTh: 'ประสานงานทีมและจัดระเบียบโครงการ', minAgeMonths: 216, moneyCost: 0, activityCost: 35, durationMonths: 1, baseRisk: 0.04, effectHandlerId: 'handler_manage_org' },
  { id: 'nact_c_org_policy', worldScope: 'common', category: 'manage_org', labelTh: 'กำหนดนโยบายและทิศทางองค์กร', minAgeMonths: 240, moneyCost: 0, activityCost: 40, durationMonths: 1, baseRisk: 0.05, effectHandlerId: 'handler_manage_org' },
  { id: 'nact_c_civic_council', worldScope: 'common', category: 'manage_org', labelTh: 'เข้าร่วมประชุมสภาชุมชนและดูแลระเบียบ', minAgeMonths: 240, moneyCost: 0, activityCost: 35, durationMonths: 1, baseRisk: 0.04, effectHandlerId: 'handler_manage_org' },
  // Recovery & Replanning (5)
  { id: 'nact_c_rest_recovery', worldScope: 'common', category: 'recover', labelTh: 'พักผ่อนฟื้นฟูร่างกายและจิตใจ', minAgeMonths: 0, moneyCost: 0, activityCost: 25, durationMonths: 1, baseRisk: 0.0, effectHandlerId: 'handler_recover' },
  { id: 'nact_c_medical_checkup', worldScope: 'common', category: 'recover', labelTh: 'เข้าตรวจสุขภาพและรักษาอาการบาดเจ็บ', minAgeMonths: 12, moneyCost: 25, activityCost: 25, durationMonths: 1, baseRisk: 0.0, effectHandlerId: 'handler_recover' },
  { id: 'nact_c_hobby_leisure', worldScope: 'common', category: 'recover', labelTh: 'ทำงานอดิเรกที่ชื่นชอบเพื่อผ่อนคลาย', minAgeMonths: 36, moneyCost: 10, activityCost: 20, durationMonths: 1, baseRisk: 0.0, effectHandlerId: 'handler_recover' },
  { id: 'nact_c_life_reflection', worldScope: 'common', category: 'recover', labelTh: 'ทบทวนเป้าหมายชีวิตและปรับแผนการเดินทาง', minAgeMonths: 144, moneyCost: 0, activityCost: 20, durationMonths: 1, baseRisk: 0.0, effectHandlerId: 'handler_recover' },
  { id: 'nact_c_scholarship_search', worldScope: 'common', category: 'study', labelTh: 'ค้นหาและสมัครทุนการศึกษาเพื่อเปิดโอกาส', minAgeMonths: 144, moneyCost: 5, activityCost: 25, durationMonths: 1, baseRisk: 0.02, effectHandlerId: 'handler_study' },

  // ---- ISEKAI (40) ----
  // Arcane & Academy Education (5)
  { id: 'nact_i_mana_theory', worldScope: 'isekai', category: 'study', labelTh: 'ศึกษาทฤษฎีวงจรเวทและโครงสร้างมานา', minAgeMonths: 144, moneyCost: 25, activityCost: 35, durationMonths: 1, baseRisk: 0.03, effectHandlerId: 'handler_study' },
  { id: 'nact_i_temple_scripture', worldScope: 'isekai', category: 'study', labelTh: 'ศึกษาคัมภีร์โบราณและประวัติศาสตร์พร', minAgeMonths: 96, moneyCost: 15, activityCost: 30, durationMonths: 1, baseRisk: 0.01, effectHandlerId: 'handler_study' },
  { id: 'nact_i_herbology_study', worldScope: 'isekai', category: 'study', labelTh: 'เรียนรู้การจำแนกสมุนไพรและตัวยา', minAgeMonths: 108, moneyCost: 20, activityCost: 30, durationMonths: 1, baseRisk: 0.02, effectHandlerId: 'handler_study' },
  { id: 'nact_i_rune_decipher', worldScope: 'isekai', category: 'study', labelTh: 'ถอดรหัสอักขระรูนและจารึกโบราณ', minAgeMonths: 156, minInt: 24, moneyCost: 35, activityCost: 40, durationMonths: 1, baseRisk: 0.04, effectHandlerId: 'handler_study' },
  { id: 'nact_i_royal_academy_lecture', worldScope: 'isekai', category: 'study', labelTh: 'เข้าฟังบรรยายศาสตร์ชั้นสูงในวิทยาลัยหลวง', minAgeMonths: 168, moneyCost: 50, activityCost: 40, durationMonths: 1, baseRisk: 0.02, effectHandlerId: 'handler_study' },
  // Isekai Career & Craft (5)
  { id: 'nact_i_blacksmith_work', worldScope: 'isekai', category: 'work', labelTh: 'ตีเหล็กและซ่อมบำรุงศาสตราวุธในโรงตีเหล็ก', minAgeMonths: 180, moneyCost: 15, activityCost: 50, durationMonths: 1, baseRisk: 0.05, effectHandlerId: 'handler_work' },
  { id: 'nact_i_apothecary_brew', worldScope: 'isekai', category: 'work', labelTh: 'ปรุงโอสถและยารักษาให้ชาวเมือง', minAgeMonths: 180, moneyCost: 25, activityCost: 45, durationMonths: 1, baseRisk: 0.04, effectHandlerId: 'handler_work' },
  { id: 'nact_i_guild_clerk', worldScope: 'isekai', category: 'work', labelTh: 'ปฏิบัติหน้าที่เสมียนและผู้ประสานงานกิลด์', minAgeMonths: 180, moneyCost: 0, activityCost: 45, durationMonths: 1, baseRisk: 0.02, effectHandlerId: 'handler_work' },
  { id: 'nact_i_apply_knight_order', worldScope: 'isekai', category: 'work', labelTh: 'สมัครเข้ารับการคัดเลือกภาคีอัศวินหรือสถาบันเวท', minAgeMonths: 180, moneyCost: 20, activityCost: 35, durationMonths: 1, baseRisk: 0.05, effectHandlerId: 'handler_apply_career' },
  { id: 'nact_i_farm_harvest', worldScope: 'isekai', category: 'work', labelTh: 'เพาะปลูกและดูแลผลผลิตทางการเกษตร', minAgeMonths: 156, moneyCost: 10, activityCost: 45, durationMonths: 1, baseRisk: 0.03, effectHandlerId: 'handler_work' },
  // Magic & Combat Training (6)
  { id: 'nact_i_mana_meditation', worldScope: 'isekai', category: 'train', labelTh: 'ฝึกสมาธิโคจรกระแสมานาในร่างกาย', minAgeMonths: 144, requiresAwakened: true, moneyCost: 10, activityCost: 35, durationMonths: 1, baseRisk: 0.05, effectHandlerId: 'handler_train' },
  { id: 'nact_i_sword_form', worldScope: 'isekai', category: 'train', labelTh: 'ฝึกเพลงดาบและท่วงท่าการต่อสู้', minAgeMonths: 144, moneyCost: 15, activityCost: 40, durationMonths: 1, baseRisk: 0.08, effectHandlerId: 'handler_train' },
  { id: 'nact_i_elemental_casting', worldScope: 'isekai', category: 'train', labelTh: 'ฝึกควบคุมธาตุและการร่ายเวทระดับสูง', minAgeMonths: 156, requiresAwakened: true, minPower: 18, moneyCost: 30, activityCost: 40, durationMonths: 1, baseRisk: 0.1, effectHandlerId: 'handler_train' },
  { id: 'nact_i_healing_prayer', worldScope: 'isekai', category: 'train', labelTh: 'ฝึกเวทรักษาและฟื้นฟูบาดแผล', minAgeMonths: 156, requiresAwakened: true, moneyCost: 20, activityCost: 35, durationMonths: 1, baseRisk: 0.04, effectHandlerId: 'handler_train' },
  { id: 'nact_i_barrier_practice', worldScope: 'isekai', category: 'train', labelTh: 'ฝึกสร้างม่านพลังป้องกันและเขตอาคม', minAgeMonths: 168, requiresAwakened: true, moneyCost: 25, activityCost: 40, durationMonths: 1, baseRisk: 0.07, effectHandlerId: 'handler_train' },
  { id: 'nact_i_aura_tempering', worldScope: 'isekai', category: 'train', labelTh: 'ขัดเกลาปราณและจิตต่อสู้ในสนามฝึก', minAgeMonths: 168, requiresAwakened: true, minPower: 20, moneyCost: 25, activityCost: 45, durationMonths: 1, baseRisk: 0.11, effectHandlerId: 'handler_train' },
  // Arcane Research & Skill Invention (5)
  { id: 'nact_i_arcane_research', worldScope: 'isekai', category: 'research', labelTh: 'วิจัยโครงสร้างเวทมนตร์และศาสตร์ใหม่', minAgeMonths: 192, minInt: 28, moneyCost: 70, activityCost: 45, durationMonths: 2, baseRisk: 0.07, effectHandlerId: 'handler_research' },
  { id: 'nact_i_alchemy_experiment', worldScope: 'isekai', category: 'research', labelTh: 'ทดลองแปรธาตุและสูตรน้ำยาฟื้นฟู', minAgeMonths: 180, minInt: 24, moneyCost: 60, activityCost: 40, durationMonths: 1, baseRisk: 0.09, effectHandlerId: 'handler_research' },
  { id: 'nact_i_invent_spell', worldScope: 'isekai', category: 'research', labelTh: 'คิดค้นคาถาหรือวิชายุทธ์เฉพาะตัว', minAgeMonths: 204, requiresAwakened: true, minInt: 30, minPower: 22, moneyCost: 90, activityCost: 50, durationMonths: 2, baseRisk: 0.11, effectHandlerId: 'handler_invent_skill' },
  { id: 'nact_i_enchant_relic', worldScope: 'isekai', category: 'research', labelTh: 'วิจัยการสลักอักขระเวทลงในอุปกรณ์', minAgeMonths: 192, minInt: 26, moneyCost: 75, activityCost: 45, durationMonths: 1, baseRisk: 0.08, effectHandlerId: 'handler_research' },
  { id: 'nact_i_agri_botany', worldScope: 'isekai', category: 'research', labelTh: 'วิจัยพันธุ์พืชและสมุนไพรเพื่อเพิ่มผลผลิต', minAgeMonths: 180, minInt: 22, moneyCost: 40, activityCost: 40, durationMonths: 1, baseRisk: 0.03, effectHandlerId: 'handler_research' },
  // Adventurer Missions (5)
  { id: 'nact_i_herb_gathering', worldScope: 'isekai', category: 'mission', labelTh: 'รับคำร้องเก็บสมุนไพรชายป่า', minAgeMonths: 168, moneyCost: 15, activityCost: 40, durationMonths: 1, baseRisk: 0.12, effectHandlerId: 'handler_mission' },
  { id: 'nact_i_caravan_escort', worldScope: 'isekai', category: 'mission', labelTh: 'รับงานคุ้มกันกองคาราวานสินค้า', minAgeMonths: 180, minPower: 18, moneyCost: 25, activityCost: 45, durationMonths: 1, baseRisk: 0.18, effectHandlerId: 'handler_mission' },
  { id: 'nact_i_monster_subjugation', worldScope: 'isekai', category: 'mission', labelTh: 'ปฏิบัติภารกิจปราบสัตว์อสูรรุกราน', minAgeMonths: 180, requiresAwakened: true, minPower: 24, moneyCost: 40, activityCost: 50, durationMonths: 1, baseRisk: 0.24, effectHandlerId: 'handler_mission' },
  { id: 'nact_i_ruins_expedition', worldScope: 'isekai', category: 'mission', labelTh: 'สำรวจซากอารยธรรมโบราณร่วมคณะ', minAgeMonths: 192, minPower: 22, moneyCost: 55, activityCost: 50, durationMonths: 1, baseRisk: 0.22, effectHandlerId: 'handler_mission' },
  { id: 'nact_i_border_patrol', worldScope: 'isekai', category: 'mission', labelTh: 'ลาดตระเวนรักษาความสงบตามแนวชายแดน', minAgeMonths: 180, minPower: 20, moneyCost: 20, activityCost: 45, durationMonths: 1, baseRisk: 0.16, effectHandlerId: 'handler_mission' },
  // Trade, Business & Caravan (4)
  { id: 'nact_i_caravan_trade', worldScope: 'isekai', category: 'trade', labelTh: 'เดินคาราวานแลกเปลี่ยนสินค้าระหว่างเมือง', minAgeMonths: 192, moneyCost: 75, activityCost: 45, durationMonths: 1, baseRisk: 0.14, effectHandlerId: 'handler_trade' },
  { id: 'nact_i_mana_crystal_trade', worldScope: 'isekai', category: 'trade', labelTh: 'ซื้อขายผลึกมานาและวัตถุดิบเวทมนตร์', minAgeMonths: 192, moneyCost: 90, activityCost: 35, durationMonths: 1, baseRisk: 0.12, effectHandlerId: 'handler_trade' },
  { id: 'nact_i_run_workshop', worldScope: 'isekai', category: 'business', labelTh: 'บริหารโรงช่างฝีมือและร้านอุปกรณ์เวท', minAgeMonths: 204, moneyCost: 100, activityCost: 45, durationMonths: 1, baseRisk: 0.11, effectHandlerId: 'handler_business' },
  { id: 'nact_i_merchant_house', worldScope: 'isekai', category: 'business', labelTh: 'บริหารหอการค้าและคลังสินค้าประจำเมือง', minAgeMonths: 228, moneyCost: 120, activityCost: 45, durationMonths: 1, baseRisk: 0.12, effectHandlerId: 'handler_business' },
  // Travel, Social, Management & Recovery (10)
  { id: 'nact_i_pilgrimage', worldScope: 'isekai', category: 'travel', labelTh: 'เดินทางจาริกศึกษาความรู้ยังวิหารต่างเมือง', minAgeMonths: 156, moneyCost: 40, activityCost: 40, durationMonths: 1, baseRisk: 0.08, effectHandlerId: 'handler_travel' },
  { id: 'nact_i_frontier_journey', worldScope: 'isekai', category: 'travel', labelTh: 'เดินทางสู่เมืองชายแดนเพื่อสำรวจโอกาส', minAgeMonths: 180, moneyCost: 55, activityCost: 45, durationMonths: 1, baseRisk: 0.14, effectHandlerId: 'handler_travel' },
  { id: 'nact_i_tavern_info', worldScope: 'isekai', category: 'socialize', labelTh: 'แลกเปลี่ยนข่าวสารกับนักเดินทางในกิลด์', minAgeMonths: 168, moneyCost: 15, activityCost: 20, durationMonths: 1, baseRisk: 0.02, effectHandlerId: 'handler_socialize' },
  { id: 'nact_i_noble_salon', worldScope: 'isekai', category: 'socialize', labelTh: 'ร่วมงานสมาคมและสร้างสายสัมพันธ์กับตระกูลต่าง ๆ', minAgeMonths: 192, moneyCost: 35, activityCost: 25, durationMonths: 1, baseRisk: 0.03, effectHandlerId: 'handler_socialize' },
  { id: 'nact_i_teach_apprentice', worldScope: 'isekai', category: 'socialize', labelTh: 'รับศิษย์และถ่ายทอดศาสตร์เวทหรือวิชาช่าง', minAgeMonths: 240, minInt: 24, moneyCost: 0, activityCost: 30, durationMonths: 1, baseRisk: 0.02, effectHandlerId: 'handler_mentor' },
  { id: 'nact_i_guild_administration', worldScope: 'isekai', category: 'manage_org', labelTh: 'บริหารกิลด์นักผจญภัยและจัดสรรคำร้อง', minAgeMonths: 240, moneyCost: 0, activityCost: 40, durationMonths: 1, baseRisk: 0.05, effectHandlerId: 'handler_manage_org' },
  { id: 'nact_i_magic_school_dean', worldScope: 'isekai', category: 'manage_org', labelTh: 'วางหลักสูตรและดูแลสำนักเวทมนตร์', minAgeMonths: 264, minInt: 30, moneyCost: 0, activityCost: 40, durationMonths: 1, baseRisk: 0.04, effectHandlerId: 'handler_manage_org' },
  { id: 'nact_i_domain_stewardship', worldScope: 'isekai', category: 'manage_org', labelTh: 'ดูแลกิจการบ้านเมืองและความสงบในเขตปกครอง', minAgeMonths: 240, moneyCost: 0, activityCost: 40, durationMonths: 1, baseRisk: 0.06, effectHandlerId: 'handler_manage_org' },
  { id: 'nact_i_sanctuary_rest', worldScope: 'isekai', category: 'recover', labelTh: 'พักฟื้นและบำบัดมานาที่สถานพยาบาลวิหาร', minAgeMonths: 12, moneyCost: 20, activityCost: 25, durationMonths: 1, baseRisk: 0.0, effectHandlerId: 'handler_recover' },
  { id: 'nact_i_household_hearth', worldScope: 'isekai', category: 'socialize', labelTh: 'ดูแลบ้านเรือนและเตรียมเสบียงให้ครอบครัว', minAgeMonths: 168, moneyCost: 15, activityCost: 25, durationMonths: 1, baseRisk: 0.01, effectHandlerId: 'handler_household' },

  // ---- HUNTER (40) ----
  // Modern & Gate Education (5)
  { id: 'nact_h_stem_study', worldScope: 'hunter', category: 'study', labelTh: 'ศึกษาวิทยาศาสตร์และวิศวกรรมสมัยใหม่', minAgeMonths: 120, moneyCost: 25, activityCost: 35, durationMonths: 1, baseRisk: 0.01, effectHandlerId: 'handler_study' },
  { id: 'nact_h_gate_safety_course', worldScope: 'hunter', category: 'study', labelTh: 'อบรมความรู้ความปลอดภัยและระบบเกต', minAgeMonths: 144, requiresFirstGateOpened: true, moneyCost: 20, activityCost: 30, durationMonths: 1, baseRisk: 0.02, effectHandlerId: 'handler_study' },
  { id: 'nact_h_license_prep', worldScope: 'hunter', category: 'study', labelTh: 'ติวสอบใบอนุญาตวิชาชีพหรือใบอนุญาตฮันเตอร์', minAgeMonths: 180, moneyCost: 35, activityCost: 40, durationMonths: 1, baseRisk: 0.02, effectHandlerId: 'handler_study' },
  { id: 'nact_h_mana_physics', worldScope: 'hunter', category: 'study', labelTh: 'ศึกษาฟิสิกส์พลังงานต่างมิติและสเปกตรัมเกต', minAgeMonths: 168, requiresFirstGateOpened: true, minInt: 24, moneyCost: 40, activityCost: 35, durationMonths: 1, baseRisk: 0.03, effectHandlerId: 'handler_study' },
  { id: 'nact_h_tactical_analysis', worldScope: 'hunter', category: 'study', labelTh: 'วิเคราะห์ยุทธวิธีทีมและบันทึกการสำรวจดันเจี้ยน', minAgeMonths: 168, requiresFirstGateOpened: true, moneyCost: 25, activityCost: 35, durationMonths: 1, baseRisk: 0.02, effectHandlerId: 'handler_study' },
  // Modern & Hunter Career (5)
  { id: 'nact_h_corporate_work', worldScope: 'hunter', category: 'work', labelTh: 'ทำงานประจำในบริษัทหรือสำนักงานเอกชน', minAgeMonths: 192, moneyCost: 0, activityCost: 50, durationMonths: 1, baseRisk: 0.02, effectHandlerId: 'handler_work' },
  { id: 'nact_h_civil_service', worldScope: 'hunter', category: 'work', labelTh: 'ปฏิบัติหน้าที่เจ้าหน้าที่ภาครัฐหรือสมาคม', minAgeMonths: 204, moneyCost: 0, activityCost: 45, durationMonths: 1, baseRisk: 0.03, effectHandlerId: 'handler_work' },
  { id: 'nact_h_gate_logistics', worldScope: 'hunter', category: 'work', labelTh: 'ทำงานสนับสนุนโลจิสติกส์และเก็บกู้ทรัพยากรเกต', minAgeMonths: 180, requiresFirstGateOpened: true, moneyCost: 10, activityCost: 45, durationMonths: 1, baseRisk: 0.07, effectHandlerId: 'handler_work' },
  { id: 'nact_h_apply_association', worldScope: 'hunter', category: 'work', labelTh: 'ยื่นสมัครตำแหน่งในสมาคมฮันเตอร์หรือสถาบันวิจัย', minAgeMonths: 192, moneyCost: 20, activityCost: 30, durationMonths: 1, baseRisk: 0.03, effectHandlerId: 'handler_apply_career' },
  { id: 'nact_h_tech_engineering', worldScope: 'hunter', category: 'work', labelTh: 'พัฒนาซอฟต์แวร์และดูแลระบบวิศวกรรมอุตสาหกรรม', minAgeMonths: 192, minInt: 22, moneyCost: 0, activityCost: 50, durationMonths: 1, baseRisk: 0.02, effectHandlerId: 'handler_work' },
  // Hunter & Combat Training (6)
  { id: 'nact_h_gym_conditioning', worldScope: 'hunter', category: 'train', labelTh: 'ฝึกสมรรถภาพร่างกายในศูนย์ฟิตเนส', minAgeMonths: 120, moneyCost: 15, activityCost: 30, durationMonths: 1, baseRisk: 0.03, effectHandlerId: 'handler_train' },
  { id: 'nact_h_awakened_control', worldScope: 'hunter', category: 'train', labelTh: 'ฝึกควบคุมพลังงานตื่นรู้ในห้องจำลอง', minAgeMonths: 144, requiresAwakened: true, requiresFirstGateOpened: true, moneyCost: 35, activityCost: 40, durationMonths: 1, baseRisk: 0.08, effectHandlerId: 'handler_train' },
  { id: 'nact_h_raid_drill', worldScope: 'hunter', category: 'train', labelTh: 'ซ้อมแผนประสานงานทีมจู่โจมเกต', minAgeMonths: 180, requiresAwakened: true, requiresFirstGateOpened: true, minPower: 18, moneyCost: 40, activityCost: 45, durationMonths: 1, baseRisk: 0.1, effectHandlerId: 'handler_train' },
  { id: 'nact_h_weapon_mastery', worldScope: 'hunter', category: 'train', labelTh: 'ฝึกความชำนาญอาวุธเฉพาะทางของฮันเตอร์', minAgeMonths: 168, requiresAwakened: true, requiresFirstGateOpened: true, moneyCost: 30, activityCost: 40, durationMonths: 1, baseRisk: 0.09, effectHandlerId: 'handler_train' },
  { id: 'nact_h_support_ability_drill', worldScope: 'hunter', category: 'train', labelTh: 'ฝึกทักษะสายสนับสนุนและการรักษาภาคสนาม', minAgeMonths: 168, requiresAwakened: true, requiresFirstGateOpened: true, moneyCost: 25, activityCost: 35, durationMonths: 1, baseRisk: 0.05, effectHandlerId: 'handler_train' },
  { id: 'nact_h_survival_simulation', worldScope: 'hunter', category: 'train', labelTh: 'ฝึกจำลองเอาชีวิตรอดในสภาวะเกตวิกฤต', minAgeMonths: 180, requiresFirstGateOpened: true, moneyCost: 30, activityCost: 40, durationMonths: 1, baseRisk: 0.09, effectHandlerId: 'handler_train' },
  // Gate Research & Skill Invention (5)
  { id: 'nact_h_gate_sensor_rnd', worldScope: 'hunter', category: 'research', labelTh: 'วิจัยอุปกรณ์ตรวจวัดและเตือนภัยเกต', minAgeMonths: 192, requiresFirstGateOpened: true, minInt: 28, moneyCost: 80, activityCost: 45, durationMonths: 2, baseRisk: 0.06, effectHandlerId: 'handler_research' },
  { id: 'nact_h_essence_analysis', worldScope: 'hunter', category: 'research', labelTh: 'วิเคราะห์แร่และวัตถุดิบจากต่างมิติ', minAgeMonths: 192, requiresFirstGateOpened: true, minInt: 26, moneyCost: 70, activityCost: 45, durationMonths: 1, baseRisk: 0.07, effectHandlerId: 'handler_research' },
  { id: 'nact_h_invent_hunter_skill', worldScope: 'hunter', category: 'research', labelTh: 'คิดค้นเทคนิคการใช้พลังเฉพาะตัวสำหรับฮันเตอร์', minAgeMonths: 204, requiresAwakened: true, requiresFirstGateOpened: true, minInt: 28, minPower: 22, moneyCost: 95, activityCost: 50, durationMonths: 2, baseRisk: 0.11, effectHandlerId: 'handler_invent_skill' },
  { id: 'nact_h_gear_engineering', worldScope: 'hunter', category: 'research', labelTh: 'ออกแบบและทดสอบอุปกรณ์ป้องกันสำหรับทีมสำรวจ', minAgeMonths: 192, minInt: 25, moneyCost: 75, activityCost: 45, durationMonths: 1, baseRisk: 0.06, effectHandlerId: 'handler_research' },
  { id: 'nact_h_biotech_research', worldScope: 'hunter', category: 'research', labelTh: 'วิจัยชีววิทยาการฟื้นฟูและยาต้านพิษต่างมิติ', minAgeMonths: 204, minInt: 28, moneyCost: 85, activityCost: 45, durationMonths: 2, baseRisk: 0.05, effectHandlerId: 'handler_research' },
  // Hunter Missions (5)
  { id: 'nact_h_low_gate_clear', worldScope: 'hunter', category: 'mission', labelTh: 'ปฏิบัติภารกิจเคลียร์เกตระดับเริ่มต้น', minAgeMonths: 180, requiresAwakened: true, requiresFirstGateOpened: true, minPower: 18, moneyCost: 35, activityCost: 45, durationMonths: 1, baseRisk: 0.18, effectHandlerId: 'handler_mission' },
  { id: 'nact_h_mid_gate_raid', worldScope: 'hunter', category: 'mission', labelTh: 'เข้าร่วมทีมบุกเบิกเกตระดับกลาง', minAgeMonths: 192, requiresAwakened: true, requiresFirstGateOpened: true, minPower: 28, moneyCost: 55, activityCost: 50, durationMonths: 1, baseRisk: 0.24, effectHandlerId: 'handler_mission' },
  { id: 'nact_h_rescue_support', worldScope: 'hunter', category: 'mission', labelTh: 'ปฏิบัติการกู้ภัยและอพยพพลเรือนใกล้พื้นที่เกต', minAgeMonths: 180, requiresFirstGateOpened: true, moneyCost: 25, activityCost: 45, durationMonths: 1, baseRisk: 0.15, effectHandlerId: 'handler_mission' },
  { id: 'nact_h_artifact_recovery', worldScope: 'hunter', category: 'mission', labelTh: 'เก็บกู้ตัวอย่างและแกนพลังงานหลังปิดเกต', minAgeMonths: 180, requiresFirstGateOpened: true, moneyCost: 30, activityCost: 40, durationMonths: 1, baseRisk: 0.14, effectHandlerId: 'handler_mission' },
  { id: 'nact_h_city_defense', worldScope: 'hunter', category: 'mission', labelTh: 'เฝ้าระวังและป้องกันเหตุเกตเบรกในเขตเมือง', minAgeMonths: 192, requiresAwakened: true, requiresFirstGateOpened: true, minPower: 24, moneyCost: 40, activityCost: 50, durationMonths: 1, baseRisk: 0.22, effectHandlerId: 'handler_mission' },
  // Modern Economy & Industry (4)
  { id: 'nact_h_core_trading', worldScope: 'hunter', category: 'trade', labelTh: 'ซื้อขายแกนพลังงานและวัสดุอุตสาหกรรม', minAgeMonths: 192, requiresFirstGateOpened: true, moneyCost: 85, activityCost: 35, durationMonths: 1, baseRisk: 0.12, effectHandlerId: 'handler_trade' },
  { id: 'nact_h_portfolio_manage', worldScope: 'hunter', category: 'trade', labelTh: 'บริหารการออมและกองทุนเพื่อความมั่นคง', minAgeMonths: 192, moneyCost: 50, activityCost: 25, durationMonths: 1, baseRisk: 0.06, effectHandlerId: 'handler_trade' },
  { id: 'nact_h_gear_startup', worldScope: 'hunter', category: 'business', labelTh: 'บริหารกิจการผลิตอุปกรณ์สนับสนุนและเทคโนโลยี', minAgeMonths: 216, moneyCost: 110, activityCost: 45, durationMonths: 1, baseRisk: 0.12, effectHandlerId: 'handler_business' },
  { id: 'nact_h_modern_enterprise', worldScope: 'hunter', category: 'business', labelTh: 'ขยายธุรกิจบริการและอุตสาหกรรมสมัยใหม่', minAgeMonths: 216, moneyCost: 120, activityCost: 45, durationMonths: 1, baseRisk: 0.11, effectHandlerId: 'handler_business' },
  // Travel, Social, Management & Recovery (10)
  { id: 'nact_h_metro_transfer', worldScope: 'hunter', category: 'travel', labelTh: 'ย้ายเขตปฏิบัติงานไปยังมหานครหรือเมืองอื่น', minAgeMonths: 180, moneyCost: 55, activityCost: 40, durationMonths: 1, baseRisk: 0.05, effectHandlerId: 'handler_travel' },
  { id: 'nact_h_branch_visit', worldScope: 'hunter', category: 'travel', labelTh: 'เดินทางประสานงานกับสาขาและศูนย์วิจัยต่างเมือง', minAgeMonths: 192, moneyCost: 45, activityCost: 35, durationMonths: 1, baseRisk: 0.05, effectHandlerId: 'handler_travel' },
  { id: 'nact_h_hunter_forum', worldScope: 'hunter', category: 'socialize', labelTh: 'ร่วมสัมมนาแลกเปลี่ยนข้อมูลกับเครือข่ายผู้เชี่ยวชาญ', minAgeMonths: 180, moneyCost: 20, activityCost: 20, durationMonths: 1, baseRisk: 0.01, effectHandlerId: 'handler_socialize' },
  { id: 'nact_h_family_home_life', worldScope: 'hunter', category: 'socialize', labelTh: 'จัดสรรเวลาพักผ่อนและดูแลความอบอุ่นในครอบครัว', minAgeMonths: 144, moneyCost: 15, activityCost: 25, durationMonths: 1, baseRisk: 0.01, effectHandlerId: 'handler_household' },
  { id: 'nact_h_coach_rookies', worldScope: 'hunter', category: 'socialize', labelTh: 'ฝึกสอนและแนะแนวฮันเตอร์หรือนักศึกษารุ่นใหม่', minAgeMonths: 240, minInt: 22, moneyCost: 0, activityCost: 30, durationMonths: 1, baseRisk: 0.02, effectHandlerId: 'handler_mentor' },
  { id: 'nact_h_guild_operations', worldScope: 'hunter', category: 'manage_org', labelTh: 'บริหารการดำเนินงานของกิลด์ฮันเตอร์', minAgeMonths: 240, requiresFirstGateOpened: true, moneyCost: 0, activityCost: 40, durationMonths: 1, baseRisk: 0.05, effectHandlerId: 'handler_manage_org' },
  { id: 'nact_h_association_board', worldScope: 'hunter', category: 'manage_org', labelTh: 'ประชุมคณะกรรมการสมาคมและวางมาตรฐานความปลอดภัย', minAgeMonths: 264, moneyCost: 0, activityCost: 40, durationMonths: 1, baseRisk: 0.04, effectHandlerId: 'handler_manage_org' },
  { id: 'nact_h_corp_executive', worldScope: 'hunter', category: 'manage_org', labelTh: 'บริหารบริษัทและกำกับดูแลแผนกปฏิบัติการ', minAgeMonths: 252, moneyCost: 0, activityCost: 40, durationMonths: 1, baseRisk: 0.05, effectHandlerId: 'handler_manage_org' },
  { id: 'nact_h_clinic_rehab', worldScope: 'hunter', category: 'recover', labelTh: 'เข้าฟื้นฟูสมรรถภาพร่างกายที่ศูนย์การแพทย์', minAgeMonths: 12, moneyCost: 25, activityCost: 25, durationMonths: 1, baseRisk: 0.0, effectHandlerId: 'handler_recover' },
  { id: 'nact_h_retirement_plan', worldScope: 'hunter', category: 'recover', labelTh: 'วางแผนชีวิตหลังเกษียณจากงานภาคสนาม', minAgeMonths: 360, moneyCost: 0, activityCost: 20, durationMonths: 1, baseRisk: 0.0, effectHandlerId: 'handler_recover' }
];

export const NPC_ACTION_DEFINITIONS_120: UniversalActionDefinition[] = RAW_ACTION_SPECS.map((s) => ({
  id: s.id,
  version: '2.1',
  category: s.category,
  labelTh: s.labelTh,
  actorRequirements: {
    minAgeMonths: s.minAgeMonths,
    maxAgeMonths: s.maxAgeMonths,
    requiresAwakened: s.requiresAwakened,
    minInt: s.minInt,
    minPower: s.minPower
  },
  worldRequirements:
    s.worldScope === 'common' && !s.requiresFirstGateOpened
      ? undefined
      : {
          worldTypes: s.worldScope === 'common' ? undefined : [s.worldScope],
          requiresFirstGateOpened: s.requiresFirstGateOpened
        },
  resourceCosts: s.moneyCost > 0 ? { money: s.moneyCost } : {},
  activityCost: s.activityCost,
  durationMonths: s.durationMonths,
  baseRisk: s.baseRisk,
  effectHandlerId: s.effectHandlerId
}));

// =========================================================================
// 4. 72 LIFE ASPIRATION DEFINITIONS (24 COMMON + 24 ISEKAI + 24 HUNTER) (Section 13)
// =========================================================================
function makeAsp(
  id: string,
  worldScope: WorldType | 'common',
  category: NpcGoalRecord['category'],
  titleTh: string,
  motivationTh: string,
  minAgeMonths: number,
  actionPaths: string[],
  valueWeights: Partial<PersonalValues16>,
  opts?: {
    maxAgeMonths?: number;
    requiresAwakened?: boolean;
    requiresFirstGateOpened?: boolean;
    minInt?: number;
    minPower?: number;
    minWealth?: number;
    moneyReq?: number;
  }
): LifeAspirationDef {
  return {
    id,
    worldScope,
    category,
    titleTh,
    motivationTh,
    eligibility: {
      minAgeMonths,
      maxAgeMonths: opts?.maxAgeMonths,
      requiresAwakened: opts?.requiresAwakened,
      requiresFirstGateOpened: opts?.requiresFirstGateOpened,
      minInt: opts?.minInt,
      minPower: opts?.minPower,
      minWealth: opts?.minWealth
    },
    progressCriteriaTh: `สะสมความก้าวหน้าจากการปฏิบัติจริง (${actionPaths.length} เส้นทาง)`,
    actionPaths,
    requiredResources: {
      money: opts?.moneyReq ?? 0,
      minInt: opts?.minInt,
      minPower: opts?.minPower
    },
    successCriteria: { targetProgress: 100 },
    revisionConditions: ['INSUFFICIENT_RESOURCES', 'HEALTH_CRISIS', 'OPPORTUNITY_EXPIRED', 'VALUE_SHIFT'],
    valueWeights
  };
}

export const LIFE_ASPIRATIONS_72: LifeAspirationDef[] = [
  // ---- COMMON (24) ----
  makeAsp('asp_c_01', 'common', 'education', 'สำเร็จการศึกษาพื้นฐานด้วยผลการเรียนดี', 'วางรากฐานความรู้เพื่ออนาคต', 72, ['nact_c_basic_study', 'nact_c_library_reading'], { knowledge: 25, achievement: 15 }, { maxAgeMonths: 216 }),
  makeAsp('asp_c_02', 'common', 'education', 'สอบเข้าสถานศึกษาชั้นนำด้วยทุนหรือความสามารถ', 'เปิดประตูสู่โอกาสวิชาการระดับสูง', 132, ['nact_c_academy_prep', 'nact_c_scholarship_search', 'nact_c_library_reading'], { knowledge: 30, achievement: 20 }, { maxAgeMonths: 264 }),
  makeAsp('asp_c_03', 'common', 'education', 'ฝึกฝนวิชาชีพเฉพาะทางจนเชี่ยวชาญ', 'สร้างทักษะที่ใช้เลี้ยงชีพได้อย่างมั่นคง', 168, ['nact_c_vocational_course', 'nact_c_craft_commission'], { security: 20, creativity: 15 }),
  makeAsp('asp_c_04', 'common', 'career', 'มีอาชีพมั่นคงและก้าวหน้าตามสายงาน', 'สร้างความมั่นคงทางการเงินและชีวิตประจำวัน', 180, ['nact_c_apply_job', 'nact_c_steady_job', 'nact_c_overtime_shift'], { security: 28, duty: 18 }),
  makeAsp('asp_c_05', 'common', 'career', 'ก้าวขึ้นเป็นผู้เชี่ยวชาญแถวหน้าในสาขาอาชีพ', 'ได้รับการยอมรับจากฝีมือและความรับผิดชอบ', 216, ['nact_c_steady_job', 'nact_c_overtime_shift', 'nact_c_network_peers'], { achievement: 26, recognition: 22 }),
  makeAsp('asp_c_06', 'common', 'family', 'ดูแลครอบครัวและสร้างบ้านที่อบอุ่นมั่นคง', 'ให้ความสำคัญกับความสุขของคนในครอบครัว', 180, ['nact_c_household_budget', 'nact_c_family_gathering', 'nact_c_steady_job'], { family: 32, compassion: 20 }),
  makeAsp('asp_c_07', 'common', 'family', 'สนับสนุนการศึกษาและอนาคตของสมาชิกเยาวชน', 'ส่งต่อโอกาสที่ดีกว่าให้คนรุ่นต่อไป', 228, ['nact_c_child_care', 'nact_c_household_budget', 'nact_c_steady_job'], { family: 30, duty: 20 }),
  makeAsp('asp_c_08', 'common', 'family', 'ดูแลผู้สูงอายุในครอบครัวอย่างใกล้ชิด', 'ตอบแทนพระคุณและรักษาความผูกพันในบ้าน', 180, ['nact_c_support_elder', 'nact_c_household_budget'], { family: 28, tradition: 20, compassion: 18 }),
  makeAsp('asp_c_09', 'common', 'business', 'ก่อตั้งกิจการขนาดย่อมของตนเอง', 'สร้างอิสระทางอาชีพและรายได้ระยะยาว', 204, ['nact_c_start_small_shop', 'nact_c_local_trade', 'nact_c_savings_plan'], { wealth: 24, freedom: 20, achievement: 18 }, { moneyReq: 90 }),
  makeAsp('asp_c_10', 'common', 'business', 'ขยายเครือข่ายการค้าและห่วงโซ่อุปทาน', 'พัฒนาธุรกิจให้เติบโตข้ามภูมิภาค', 228, ['nact_c_expand_supply', 'nact_c_invest_venture', 'nact_c_network_peers'], { wealth: 28, innovation: 18, achievement: 20 }, { moneyReq: 120 }),
  makeAsp('asp_c_11', 'common', 'wealth', 'สะสมเงินออมเพื่อซื้อที่อยู่อาศัยของตนเอง', 'มีหลักแหล่งที่มั่นคงปลอดภัย', 180, ['nact_c_steady_job', 'nact_c_savings_plan', 'nact_c_part_time_work'], { security: 28, wealth: 20, family: 15 }),
  makeAsp('asp_c_12', 'common', 'wealth', 'สร้างอิสรภาพทางการเงินจากการออมและการลงทุน', 'ลดความกังวลเรื่องรายได้ในระยะยาว', 216, ['nact_c_savings_plan', 'nact_c_invest_venture', 'nact_c_local_trade'], { wealth: 28, freedom: 24, security: 16 }, { moneyReq: 80 }),
  makeAsp('asp_c_13', 'common', 'exploration', 'ออกเดินทางเปิดโลกทัศน์ไปยังเมืองใหม่', 'ค้นพบประสบการณ์และวัฒนธรรมที่แตกต่าง', 168, ['nact_c_regional_trip', 'nact_c_relocate_city'], { adventure: 28, freedom: 24 }, { moneyReq: 45 }),
  makeAsp('asp_c_14', 'common', 'research', 'ค้นคว้าและสร้างผลงานวิจัยที่เป็นประโยชน์', 'ผลักดันพรมแดนความรู้ในสาขาที่สนใจ', 192, ['nact_c_independent_research', 'nact_c_joint_project', 'nact_c_library_reading'], { knowledge: 30, innovation: 24 }, { minInt: 25, moneyReq: 60 }),
  makeAsp('asp_c_15', 'common', 'research', 'เรียบเรียงตำราความรู้ทิ้งไว้ให้คนรุ่นหลัง', 'บันทึกองค์ความรู้ไม่ให้สูญหายตามกาลเวลา', 240, ['nact_c_write_treatise', 'nact_c_independent_research'], { knowledge: 26, community: 20, recognition: 14 }, { minInt: 28 }),
  makeAsp('asp_c_16', 'common', 'craft', 'สร้างสรรค์ผลงานฝีมือและต้นแบบอันประณีต', 'ฝึกฝนฝีมือจนสร้างงานอันเป็นเอกลักษณ์', 168, ['nact_c_craft_commission', 'nact_c_prototype_craft', 'nact_c_vocational_course'], { creativity: 30, achievement: 18 }),
  makeAsp('asp_c_17', 'common', 'mentorship', 'ถ่ายทอดวิชาความรู้และแนะแนวคนรุ่นใหม่', 'สร้างศิษย์และผู้สืบสานแนวทางที่ดี', 264, ['nact_c_mentor_junior', 'nact_c_write_treatise', 'nact_c_community_service'], { community: 26, compassion: 22, duty: 18 }),
  makeAsp('asp_c_18', 'common', 'community', 'พัฒนาชุมชนและช่วยเหลือเพื่อนร่วมเมือง', 'สร้างสภาพแวดล้อมที่น่าอยู่สำหรับทุกคน', 168, ['nact_c_community_service', 'nact_c_civic_council', 'nact_c_make_friends'], { community: 30, justice: 20, compassion: 20 }),
  makeAsp('asp_c_19', 'common', 'governance', 'มีบทบาทบริหารและกำหนดนโยบายองค์กร', 'นำพาทีมและองค์กรไปสู่ความมั่นคง', 240, ['nact_c_team_coordination', 'nact_c_org_policy', 'nact_c_network_peers'], { duty: 24, achievement: 22, recognition: 18 }),
  makeAsp('asp_c_20', 'common', 'survival', 'รักษาสุขภาพและใช้ชีวิตอย่างสงบเรียบง่าย', 'ให้ความสำคัญกับความสมดุลและความสบายใจ', 144, ['nact_c_rest_recovery', 'nact_c_hobby_leisure', 'nact_c_medical_checkup'], { security: 26, freedom: 20 }),
  makeAsp('asp_c_21', 'common', 'power', 'ฝึกฝนร่างกายให้แข็งแรงและมีวินัย', 'พัฒนาความอดทนและสุขภาพกายระยะยาว', 84, ['nact_c_physical_conditioning', 'nact_c_athletic_sparring', 'nact_c_self_defense_drill'], { achievement: 18, security: 16 }),
  makeAsp('asp_c_22', 'common', 'community', 'สร้างเครือข่ายมิตรภาพที่ยั่งยืนข้ามรุ่น', 'รักษาความสัมพันธ์อันดีกับคนรอบตัว', 72, ['nact_c_make_friends', 'nact_c_visit_relatives', 'nact_c_network_peers'], { community: 24, compassion: 18, family: 14 }),
  makeAsp('asp_c_23', 'common', 'survival', 'ฟื้นฟูฐานะและปรับแผนชีวิตหลังเผชิญวิกฤต', 'ตั้งหลักใหม่ด้วยความรอบคอบและอดทน', 180, ['nact_c_life_reflection', 'nact_c_apply_job', 'nact_c_part_time_work'], { security: 30, duty: 14 }),
  makeAsp('asp_c_24', 'common', 'mentorship', 'วางมืออย่างสง่างามและส่งต่อประสบการณ์ชีวิต', 'ใช้ช่วงบั้นปลายอย่างมีคุณค่าและสงบสุข', 540, ['nact_c_mentor_junior', 'nact_c_family_gathering', 'nact_c_hobby_leisure'], { family: 24, tradition: 22, community: 18 }),

  // ---- ISEKAI (24) ----
  makeAsp('asp_i_01', 'isekai', 'power', 'ก้าวสู่เส้นทางนักเวทผู้เชี่ยวชาญการโคจรมานา', 'หลงใหลในโครงสร้างและศิลปะแห่งเวทมนตร์', 144, ['nact_i_mana_theory', 'nact_i_mana_meditation', 'nact_i_elemental_casting'], { knowledge: 24, achievement: 22 }, { requiresAwakened: true }),
  makeAsp('asp_i_02', 'isekai', 'governance', 'ก่อตั้งและบริหารสำนักเวทมนตร์ของตนเอง', 'วางรากฐานหลักสูตรเวทให้คนรุ่นหลัง', 264, ['nact_i_magic_school_dean', 'nact_i_teach_apprentice', 'nact_i_arcane_research'], { knowledge: 26, recognition: 22, duty: 20 }, { requiresAwakened: true, minInt: 30 }),
  makeAsp('asp_i_03', 'isekai', 'research', 'คิดค้นคาถาหรือศาสตร์เวทแขนงใหม่', 'จารึกชื่อไว้ในประวัติศาสตร์ศาสตร์เวทมนตร์', 204, ['nact_i_invent_spell', 'nact_i_arcane_research', 'nact_i_rune_decipher'], { innovation: 30, knowledge: 26, creativity: 20 }, { requiresAwakened: true, minInt: 28, moneyReq: 80 }),
  makeAsp('asp_i_04', 'isekai', 'craft', 'เป็นช่างตีเหล็กและช่างฝีมือชั้นยอดแห่งยุค', 'สร้างศาสตราวุธและอุปกรณ์ที่เลื่องชื่อ', 180, ['nact_i_blacksmith_work', 'nact_i_enchant_relic', 'nact_i_run_workshop'], { creativity: 26, achievement: 22, honor: 18 }),
  makeAsp('asp_i_05', 'isekai', 'exploration', 'สร้างชื่อเสียงในฐานะนักผจญภัยแนวหน้า', 'พิชิตคำร้องสำคัญและสำรวจดินแดนไกลโพ้น', 180, ['nact_i_monster_subjugation', 'nact_i_ruins_expedition', 'nact_i_sword_form'], { adventure: 30, recognition: 22, honor: 16 }, { minPower: 18 }),
  makeAsp('asp_i_06', 'isekai', 'research', 'ค้นคว้าความรู้โบราณและจารึกรูนที่สาบสูญ', 'ไขปริศนาประวัติศาสตร์อารยธรรมเก่าแก่', 168, ['nact_i_rune_decipher', 'nact_i_ruins_expedition', 'nact_i_temple_scripture'], { knowledge: 28, adventure: 20, tradition: 16 }),
  makeAsp('asp_i_07', 'isekai', 'business', 'สร้างเครือข่ายกองคาราวานการค้าข้ามอาณาจักร', 'เชื่อมโยงสินค้าและเศรษฐกิจระหว่างเมืองใหญ่', 192, ['nact_i_caravan_trade', 'nact_i_merchant_house', 'nact_i_mana_crystal_trade'], { wealth: 28, adventure: 16, achievement: 18 }, { moneyReq: 75 }),
  makeAsp('asp_i_08', 'isekai', 'community', 'เป็นผู้รักษาและหมอยาที่พึ่งพาได้ของเมือง', 'บรรเทาความเจ็บป่วยและช่วยเหลือชาวบ้าน', 168, ['nact_i_apothecary_brew', 'nact_i_herbology_study', 'nact_i_healing_prayer'], { compassion: 30, community: 24, duty: 18 }),
  makeAsp('asp_i_09', 'isekai', 'governance', 'มีบทบาทในการดูแลกิจการอาณาจักรและบ้านเมือง', 'รักษาความยุติธรรมและความสงบสุขในแผ่นดิน', 240, ['nact_i_domain_stewardship', 'nact_i_noble_salon', 'nact_i_guild_administration'], { duty: 28, honor: 24, justice: 20 }),
  makeAsp('asp_i_10', 'isekai', 'mentorship', 'ถ่ายทอดวิชาเวทและวิถีช่างให้ศิษย์รุ่นใหม่', 'สืบสานองค์ความรู้ไม่ให้ขาดตอน', 240, ['nact_i_teach_apprentice', 'nact_i_temple_scripture', 'nact_i_sanctuary_rest'], { tradition: 24, community: 22, compassion: 20 }),
  makeAsp('asp_i_11', 'isekai', 'power', 'ฝึกฝนเพลงดาบและปราณจนเป็นยอดอัศวิน', 'ยืนหยัดปกป้องผู้คนด้วยเกียรติยศและความกล้า', 168, ['nact_i_sword_form', 'nact_i_aura_tempering', 'nact_i_border_patrol'], { honor: 28, duty: 22, achievement: 20 }),
  makeAsp('asp_i_12', 'isekai', 'career', 'สอบเข้าสังกัดภาคีอัศวินหรือสถาบันเวทหลวง', 'ได้รับเกียรติและตำแหน่งอันมั่นคง', 180, ['nact_i_apply_knight_order', 'nact_i_royal_academy_lecture', 'nact_i_sword_form'], { honor: 24, security: 20, achievement: 20 }),
  makeAsp('asp_i_13', 'isekai', 'research', 'พัฒนาศาสตร์แปรธาตุและโอสถฟื้นฟูระดับสูง', 'สร้างตัวยาและวัสดุใหม่ที่ช่วยชีวิตผู้คน', 180, ['nact_i_alchemy_experiment', 'nact_i_herbology_study', 'nact_i_apothecary_brew'], { knowledge: 26, innovation: 24, compassion: 14 }, { minInt: 24 }),
  makeAsp('asp_i_14', 'isekai', 'business', 'เปิดโรงช่างฝีมือและร้านอุปกรณ์เวทประจำเมือง', 'สร้างแบรนด์ช่างฝีมือที่นักผจญภัยไว้วางใจ', 204, ['nact_i_run_workshop', 'nact_i_blacksmith_work', 'nact_i_mana_crystal_trade'], { wealth: 24, creativity: 22, security: 16 }, { moneyReq: 100 }),
  makeAsp('asp_i_15', 'isekai', 'career', 'บริหารงานเบื้องหลังในฐานะหัวหน้าเสมียนกิลด์', 'จัดระบบคำร้องและดูแลความปลอดภัยนักผจญภัย', 180, ['nact_i_guild_clerk', 'nact_i_guild_administration', 'nact_i_tavern_info'], { duty: 24, security: 22, community: 18 }),
  makeAsp('asp_i_16', 'isekai', 'community', 'พัฒนาเกษตรกรรมและสมุนไพรเพื่อความมั่นคงทางอาหาร', 'ช่วยให้หมู่บ้านและเมืองอุดมสมบูรณ์', 168, ['nact_i_farm_harvest', 'nact_i_agri_botany', 'nact_i_household_hearth'], { community: 26, family: 22, tradition: 18 }),
  makeAsp('asp_i_17', 'isekai', 'exploration', 'เดินทางจาริกแสวงหาความรู้ทั่วทวีป', 'เรียนรู้ศาสตร์และวัฒนธรรมจากหลายวิหาร', 168, ['nact_i_pilgrimage', 'nact_i_frontier_journey', 'nact_i_tavern_info'], { adventure: 26, knowledge: 22, freedom: 20 }),
  makeAsp('asp_i_18', 'isekai', 'power', 'เชี่ยวชาญม่านพลังและเขตอาคมป้องกันเมือง', 'เป็นปราการปกป้องพลเรือนจากภัยอสูร', 168, ['nact_i_barrier_practice', 'nact_i_mana_meditation', 'nact_i_border_patrol'], { duty: 26, security: 22, compassion: 18 }, { requiresAwakened: true }),
  makeAsp('asp_i_19', 'isekai', 'family', 'สร้างรากฐานครอบครัวอันอบอุ่นในเมืองที่สงบสุข', 'ดูแลบ้านเรือนและสืบสานชื่อเสียงตระกูล', 180, ['nact_i_household_hearth', 'nact_i_farm_harvest', 'nact_c_family_gathering'], { family: 30, security: 24, tradition: 18 }),
  makeAsp('asp_i_20', 'isekai', 'wealth', 'เป็นพ่อค้าผลึกมานาผู้มั่งคั่ง', 'จับจังหวะตลาดวัตถุดิบเวทมนตร์อย่างชาญฉลาด', 192, ['nact_i_mana_crystal_trade', 'nact_i_caravan_trade', 'nact_i_merchant_house'], { wealth: 30, achievement: 18 }, { moneyReq: 90 }),
  makeAsp('asp_i_21', 'isekai', 'career', 'คุ้มกันกองคาราวานและดูแลเส้นทางการค้า', 'สร้างรายได้มั่นคงจากการปกป้องนักเดินทาง', 180, ['nact_i_caravan_escort', 'nact_i_sword_form', 'nact_i_frontier_journey'], { duty: 20, wealth: 18, adventure: 18 }),
  makeAsp('asp_i_22', 'isekai', 'education', 'สำเร็จการศึกษาจากวิทยาลัยหลวง', 'ยกระดับฐานะและองค์ความรู้ในอาณาจักร', 168, ['nact_i_royal_academy_lecture', 'nact_i_mana_theory', 'nact_i_temple_scripture'], { knowledge: 28, recognition: 20, achievement: 18 }, { maxAgeMonths: 288 }),
  makeAsp('asp_i_23', 'isekai', 'community', 'ประสานความสัมพันธ์ระหว่างตระกูลและกิลด์ต่าง ๆ', 'ลดความขัดแย้งด้วยวาทศิลป์และมิตรไมตรี', 192, ['nact_i_noble_salon', 'nact_i_tavern_info', 'nact_i_guild_administration'], { community: 26, honor: 20, justice: 18 }),
  makeAsp('asp_i_24', 'isekai', 'survival', 'วางมือจากสนามรบและใช้ชีวิตสงบในชนบท', 'ฟื้นฟูร่างกายและดูแลคนรอบข้างในวัยผู้ใหญ่', 360, ['nact_i_sanctuary_rest', 'nact_i_household_hearth', 'nact_i_herb_gathering'], { security: 26, family: 22, freedom: 18 }),

  // ---- HUNTER (24) ----
  makeAsp('asp_h_01', 'hunter', 'career', 'สอบผ่านและเป็นฮันเตอร์ที่ได้รับการรับรอง', 'ปฏิบัติภารกิจเกตอย่างถูกกฎหมายและมีเกียรติ', 180, ['nact_h_license_prep', 'nact_h_awakened_control', 'nact_h_low_gate_clear'], { achievement: 26, recognition: 20, adventure: 18 }, { requiresAwakened: true, requiresFirstGateOpened: true }),
  makeAsp('asp_h_02', 'hunter', 'power', 'พัฒนาพลังเฉพาะตัวและเทคนิคการต่อสู้ขั้นสูง', 'ก้าวข้ามขีดจำกัดความสามารถของตนเอง', 180, ['nact_h_awakened_control', 'nact_h_weapon_mastery', 'nact_h_invent_hunter_skill'], { achievement: 28, innovation: 20, recognition: 18 }, { requiresAwakened: true, requiresFirstGateOpened: true }),
  makeAsp('asp_h_03', 'hunter', 'research', 'คิดค้นเทคโนโลยีตรวจวัดและป้องกันเกต', 'ลดความสูญเสียของพลเรือนด้วยวิทยาศาสตร์', 192, ['nact_h_gate_sensor_rnd', 'nact_h_mana_physics', 'nact_h_essence_analysis'], { innovation: 30, knowledge: 26, community: 18 }, { requiresFirstGateOpened: true, minInt: 26 }),
  makeAsp('asp_h_04', 'hunter', 'governance', 'ก่อตั้งและบริหารกิลด์ฮันเตอร์มืออาชีพ', 'สร้างองค์กรที่มีระบบและดูแลสมาชิกอย่างเป็นธรรม', 240, ['nact_h_guild_operations', 'nact_h_raid_drill', 'nact_h_hunter_forum'], { achievement: 26, duty: 24, recognition: 22 }, { requiresFirstGateOpened: true }),
  makeAsp('asp_h_05', 'hunter', 'research', 'เป็นนักวิจัยด้านพลังงานต่างมิติและชีววิทยา', 'ค้นพบองค์ความรู้ใหม่จากทรัพยากรหลังยุคเกต', 192, ['nact_h_essence_analysis', 'nact_h_biotech_research', 'nact_h_stem_study'], { knowledge: 30, innovation: 24 }, { minInt: 26 }),
  makeAsp('asp_h_06', 'hunter', 'business', 'สร้างกิจการผลิตอุปกรณ์สำหรับฮันเตอร์', 'ตอบโจทย์ความปลอดภัยและประสิทธิภาพทีมจู่โจม', 216, ['nact_h_gear_startup', 'nact_h_gear_engineering', 'nact_h_core_trading'], { wealth: 26, innovation: 24, achievement: 18 }, { moneyReq: 110 }),
  makeAsp('asp_h_07', 'hunter', 'power', 'เป็นผู้เชี่ยวชาญด้านภารกิจบุกเบิกเกตระดับกลางขึ้นไป', 'นำทีมผ่านดันเจี้ยนอันตรายอย่างปลอดภัย', 192, ['nact_h_mid_gate_raid', 'nact_h_raid_drill', 'nact_h_tactical_analysis'], { adventure: 26, achievement: 24, duty: 18 }, { requiresAwakened: true, requiresFirstGateOpened: true, minPower: 22 }),
  makeAsp('asp_h_08', 'hunter', 'business', 'พัฒนาอุตสาหกรรมสมัยใหม่และธุรกิจบริการ', 'สร้างงานและขับเคลื่อนเศรษฐกิจเมือง', 216, ['nact_h_modern_enterprise', 'nact_h_corp_executive', 'nact_h_portfolio_manage'], { wealth: 26, achievement: 22, innovation: 16 }, { moneyReq: 110 }),
  makeAsp('asp_h_09', 'hunter', 'career', 'มีชีวิตพลเรือนที่มั่นคงในบริษัทชั้นนำ', 'สร้างรายได้และเวลาครอบครัวโดยไม่เสี่ยงชีวิตในเกต', 192, ['nact_h_corporate_work', 'nact_h_portfolio_manage', 'nact_h_family_home_life'], { security: 30, family: 22 }),
  makeAsp('asp_h_10', 'hunter', 'survival', 'เกษียณจากภารกิจเกตอย่างปลอดภัยและมีหลักประกัน', 'ยุติงานเสี่ยงอันตรายเมื่อสร้างฐานะได้เพียงพอ', 360, ['nact_h_retirement_plan', 'nact_h_portfolio_manage', 'nact_h_clinic_rehab'], { security: 28, family: 24, freedom: 20 }),
  makeAsp('asp_h_11', 'hunter', 'community', 'ปฏิบัติงานกู้ภัยและปกป้องพลเรือนจากเกตเบรก', 'ยืนหยัดช่วยเหลือผู้ประสบภัยในยามวิกฤต', 180, ['nact_h_rescue_support', 'nact_h_city_defense', 'nact_h_gate_safety_course'], { compassion: 28, duty: 26, justice: 22 }, { requiresFirstGateOpened: true }),
  makeAsp('asp_h_12', 'hunter', 'career', 'ทำงานในสมาคมฮันเตอร์และวางมาตรฐานความปลอดภัย', 'ดูแลกฎระเบียบและปกป้องสิทธิ์ของทุกฝ่าย', 204, ['nact_h_apply_association', 'nact_h_civil_service', 'nact_h_association_board'], { duty: 28, justice: 24, security: 20 }),
  makeAsp('asp_h_13', 'hunter', 'career', 'เป็นผู้เชี่ยวชาญวิศวกรรมและเทคโนโลยีข้อมูล', 'ขับเคลื่อนโครงสร้างพื้นฐานดิจิทัลของสังคม', 192, ['nact_h_tech_engineering', 'nact_h_stem_study', 'nact_h_gear_engineering'], { knowledge: 24, innovation: 22, security: 18 }),
  makeAsp('asp_h_14', 'hunter', 'career', 'บริหารสายงานโลจิสติกส์และเก็บกู้ทรัพยากรเกต', 'ทำรายได้มั่นคงในระบบเศรษฐกิจหลังเกตโดยไม่ต้องสู้แนวหน้า', 180, ['nact_h_gate_logistics', 'nact_h_artifact_recovery', 'nact_h_core_trading'], { wealth: 22, security: 22, duty: 16 }, { requiresFirstGateOpened: true }),
  makeAsp('asp_h_15', 'hunter', 'mentorship', 'เป็นครูฝึกและที่ปรึกษาให้ฮันเตอร์หรือนักศึกษารุ่นใหม่', 'ลดอัตราการบาดเจ็บด้วยการถ่ายทอดประสบการณ์จริง', 240, ['nact_h_coach_rookies', 'nact_h_tactical_analysis', 'nact_h_hunter_forum'], { community: 26, compassion: 22, duty: 20 }),
  makeAsp('asp_h_16', 'hunter', 'power', 'เชี่ยวชาญบทบาทสายสนับสนุนและการรักษาในทีมเกต', 'เป็นเสาหลักที่ช่วยให้ทีมรอดชีวิตกลับมาครบทุกคน', 168, ['nact_h_support_ability_drill', 'nact_h_rescue_support', 'nact_h_clinic_rehab'], { compassion: 28, duty: 22, community: 18 }, { requiresAwakened: true, requiresFirstGateOpened: true }),
  makeAsp('asp_h_17', 'hunter', 'wealth', 'เป็นนักค้าและนักลงทุนแกนพลังงานมืออาชีพ', 'สร้างความมั่งคั่งจากการวิเคราะห์ตลาดพลังงาน', 192, ['nact_h_core_trading', 'nact_h_portfolio_manage', 'nact_h_hunter_forum'], { wealth: 30, achievement: 18 }, { requiresFirstGateOpened: true, moneyReq: 85 }),
  makeAsp('asp_h_18', 'hunter', 'governance', 'ก้าวขึ้นเป็นผู้บริหารระดับสูงในองค์กรเอกชน', 'นำพาบริษัทเติบโตท่ามกลางยุคสมัยที่เปลี่ยนแปลง', 252, ['nact_h_corp_executive', 'nact_h_corporate_work', 'nact_h_branch_visit'], { achievement: 26, recognition: 22, wealth: 20 }),
  makeAsp('asp_h_19', 'hunter', 'education', 'สำเร็จการศึกษาสายวิทยาศาสตร์และวิศวกรรมชั้นนำ', 'สร้างพื้นฐานวิชาการที่แข็งแกร่งตั้งแต่เยาว์วัย', 120, ['nact_h_stem_study', 'nact_h_license_prep', 'nact_c_library_reading'], { knowledge: 28, achievement: 20 }, { maxAgeMonths: 264 }),
  makeAsp('asp_h_20', 'hunter', 'family', 'สร้างสมดุลระหว่างงานสมัยใหม่และเวลาครอบครัว', 'รักษาความสุขภายในบ้านท่ามกลางเมืองใหญ่', 180, ['nact_h_family_home_life', 'nact_h_corporate_work', 'nact_c_household_budget'], { family: 30, security: 22 }),
  makeAsp('asp_h_21', 'hunter', 'exploration', 'ย้ายไปทำงานและสร้างเครือข่ายในมหานครใหม่', 'แสวงหาโอกาสและความท้าทายต่างถิ่น', 180, ['nact_h_metro_transfer', 'nact_h_branch_visit', 'nact_h_hunter_forum'], { adventure: 24, freedom: 22, achievement: 16 }),
  makeAsp('asp_h_22', 'hunter', 'research', 'วิจัยชีววิทยาและยาฟื้นฟูอาการบาดเจ็บจากเกต', 'ยกระดับการแพทย์สมัยใหม่ให้รับมือภัยต่างมิติ', 204, ['nact_h_biotech_research', 'nact_h_stem_study', 'nact_h_clinic_rehab'], { compassion: 26, knowledge: 26, innovation: 22 }, { minInt: 26 }),
  makeAsp('asp_h_23', 'hunter', 'craft', 'ออกแบบชุดเกราะและเครื่องมือภาคสนามประสิทธิภาพสูง', 'ผสานวิศวกรรมสมัยใหม่เข้ากับวัสดุต่างมิติ', 192, ['nact_h_gear_engineering', 'nact_h_essence_analysis', 'nact_h_gear_startup'], { creativity: 28, innovation: 24, achievement: 18 }),
  makeAsp('asp_h_24', 'hunter', 'survival', 'ฝึกทักษะเอาชีวิตรอดและรักษาความพร้อมในยุคเกต', 'เตรียมพร้อมปกป้องตนเองและครอบครัวจากเหตุฉุกเฉิน', 156, ['nact_h_gym_conditioning', 'nact_h_survival_simulation', 'nact_h_gate_safety_course'], { security: 28, family: 20 })
];

// =========================================================================
// 5. 60 BOUNDED GOAP PLANNING STRATEGIES (Section 41)
// =========================================================================
function makeStrat(
  id: string,
  nameTh: string,
  worldScope: WorldType | 'common',
  goalCategories: NpcGoalRecord['category'][],
  actionSteps: string[],
  fallbackSteps: string[],
  expectedDurationMonths: number,
  requiredMoney: number
): PlanningStrategyDef {
  return { id, nameTh, worldScope, goalCategories, actionSteps, fallbackSteps, expectedDurationMonths, requiredMoney };
}

export const PLANNING_STRATEGIES_60: PlanningStrategyDef[] = [
  // Common (24)
  makeStrat('strat_c_01', 'แผนการเรียนพื้นฐานต่อเนื่อง', 'common', ['education'], ['nact_c_basic_study', 'nact_c_library_reading', 'nact_c_basic_study'], ['nact_c_rest_recovery'], 6, 15),
  makeStrat('strat_c_02', 'แผนสอบชิงทุนการศึกษา', 'common', ['education'], ['nact_c_scholarship_search', 'nact_c_academy_prep', 'nact_c_library_reading'], ['nact_c_part_time_work', 'nact_c_basic_study'], 8, 20),
  makeStrat('strat_c_03', 'แผนฝึกวิชาชีพและรับงานอิสระ', 'common', ['education', 'craft'], ['nact_c_vocational_course', 'nact_c_craft_commission', 'nact_c_steady_job'], ['nact_c_part_time_work'], 6, 45),
  makeStrat('strat_c_04', 'แผนสมัครงานและสร้างความมั่นคง', 'common', ['career'], ['nact_c_apply_job', 'nact_c_steady_job', 'nact_c_steady_job'], ['nact_c_part_time_work'], 12, 15),
  makeStrat('strat_c_05', 'แผนเร่งสร้างผลงานเลื่อนตำแหน่ง', 'common', ['career'], ['nact_c_steady_job', 'nact_c_overtime_shift', 'nact_c_network_peers'], ['nact_c_steady_job'], 12, 25),
  makeStrat('strat_c_06', 'แผนทำงานพิเศษเก็บทุนเรียนต่อ', 'common', ['education', 'wealth'], ['nact_c_part_time_work', 'nact_c_savings_plan', 'nact_c_academy_prep'], ['nact_c_basic_study'], 10, 0),
  makeStrat('strat_c_07', 'แผนดูแลครัวเรือนและงบประมาณ', 'common', ['family'], ['nact_c_steady_job', 'nact_c_household_budget', 'nact_c_family_gathering'], ['nact_c_family_gathering'], 12, 20),
  makeStrat('strat_c_08', 'แผนเลี้ยงดูและส่งเสริมเยาวชนในบ้าน', 'common', ['family'], ['nact_c_child_care', 'nact_c_household_budget', 'nact_c_steady_job'], ['nact_c_family_gathering'], 12, 25),
  makeStrat('strat_c_09', 'แผนดูแลผู้สูงอายุอย่างสม่ำเสมอ', 'common', ['family'], ['nact_c_support_elder', 'nact_c_medical_checkup', 'nact_c_household_budget'], ['nact_c_family_gathering'], 12, 30),
  makeStrat('strat_c_10', 'แผนสะสมทุนเปิดร้านค้าขนาดย่อม', 'common', ['business'], ['nact_c_steady_job', 'nact_c_savings_plan', 'nact_c_start_small_shop'], ['nact_c_local_trade'], 14, 90),
  makeStrat('strat_c_11', 'แผนขยายกิจการและเครือข่ายคู่ค้า', 'common', ['business'], ['nact_c_start_small_shop', 'nact_c_expand_supply', 'nact_c_network_peers'], ['nact_c_local_trade'], 14, 110),
  makeStrat('strat_c_12', 'แผนออมและลงทุนเพื่ออิสรภาพทางการเงิน', 'common', ['wealth'], ['nact_c_steady_job', 'nact_c_savings_plan', 'nact_c_invest_venture'], ['nact_c_savings_plan'], 18, 80),
  makeStrat('strat_c_13', 'แผนค้าขายหมุนเวียนในตลาดเมือง', 'common', ['wealth', 'business'], ['nact_c_local_trade', 'nact_c_savings_plan', 'nact_c_local_trade'], ['nact_c_part_time_work'], 10, 40),
  makeStrat('strat_c_14', 'แผนทำวิจัยอิสระและตีพิมพ์ตำรา', 'common', ['research'], ['nact_c_library_reading', 'nact_c_independent_research', 'nact_c_write_treatise'], ['nact_c_steady_job', 'nact_c_library_reading'], 16, 60),
  makeStrat('strat_c_15', 'แผนร่วมโครงการวิจัยสถาบันท้องถิ่น', 'common', ['research'], ['nact_c_joint_project', 'nact_c_prototype_craft', 'nact_c_independent_research'], ['nact_c_library_reading'], 12, 55),
  makeStrat('strat_c_16', 'แผนพัฒนาต้นแบบงานฝีมือชั้นครู', 'common', ['craft'], ['nact_c_craft_commission', 'nact_c_prototype_craft', 'nact_c_network_peers'], ['nact_c_craft_commission'], 12, 55),
  makeStrat('strat_c_17', 'แผนเดินทางย้ายเมืองหาโอกาสใหม่', 'common', ['exploration', 'career'], ['nact_c_savings_plan', 'nact_c_relocate_city', 'nact_c_apply_job'], ['nact_c_regional_trip'], 8, 60),
  makeStrat('strat_c_18', 'แผนทัศนศึกษาและเยี่ยมเยียนเครือข่าย', 'common', ['exploration', 'community'], ['nact_c_regional_trip', 'nact_c_visit_relatives', 'nact_c_make_friends'], ['nact_c_make_friends'], 8, 45),
  makeStrat('strat_c_19', 'แผนถ่ายทอดความรู้และดูแลศิษย์', 'common', ['mentorship'], ['nact_c_mentor_junior', 'nact_c_write_treatise', 'nact_c_community_service'], ['nact_c_mentor_junior'], 12, 10),
  makeStrat('strat_c_20', 'แผนอาสาพัฒนาชุมชนและสภาเมือง', 'common', ['community', 'governance'], ['nact_c_community_service', 'nact_c_civic_council', 'nact_c_network_peers'], ['nact_c_make_friends'], 12, 15),
  makeStrat('strat_c_21', 'แผนบริหารทีมและวางนโยบายองค์กร', 'common', ['governance'], ['nact_c_team_coordination', 'nact_c_org_policy', 'nact_c_network_peers'], ['nact_c_steady_job'], 14, 10),
  makeStrat('strat_c_22', 'แผนฟื้นฟูสุขภาพและสร้างสมดุลชีวิต', 'common', ['survival'], ['nact_c_medical_checkup', 'nact_c_rest_recovery', 'nact_c_hobby_leisure'], ['nact_c_rest_recovery'], 6, 25),
  makeStrat('strat_c_23', 'แผนฝึกสมรรถภาพและศิลปะป้องกันตัว', 'common', ['power'], ['nact_c_physical_conditioning', 'nact_c_athletic_sparring', 'nact_c_self_defense_drill'], ['nact_c_physical_conditioning'], 10, 20),
  makeStrat('strat_c_24', 'แผนทบทวนชีวิตและปรับเส้นทางหลังวิกฤต', 'common', ['survival', 'career'], ['nact_c_life_reflection', 'nact_c_part_time_work', 'nact_c_apply_job'], ['nact_c_rest_recovery'], 8, 10),

  // Isekai (18)
  makeStrat('strat_i_01', 'แผนฝึกโคจรมานาและร่ายเวทธาตุ', 'isekai', ['power'], ['nact_i_mana_theory', 'nact_i_mana_meditation', 'nact_i_elemental_casting'], ['nact_i_mana_theory'], 14, 30),
  makeStrat('strat_i_02', 'แผนฝึกเพลงดาบและปราณอัศวิน', 'isekai', ['power'], ['nact_i_sword_form', 'nact_i_aura_tempering', 'nact_i_border_patrol'], ['nact_i_sword_form'], 14, 25),
  makeStrat('strat_i_03', 'แผนคิดค้นคาถาหรือวิชายุทธ์เฉพาะตัว', 'isekai', ['research', 'power'], ['nact_i_rune_decipher', 'nact_i_arcane_research', 'nact_i_invent_spell'], ['nact_i_mana_theory'], 18, 90),
  makeStrat('strat_i_04', 'แผนสอบเข้าวิทยาลัยหลวงและสถาบันเวท', 'isekai', ['education', 'career'], ['nact_i_mana_theory', 'nact_i_royal_academy_lecture', 'nact_i_apply_knight_order'], ['nact_i_temple_scripture'], 12, 50),
  makeStrat('strat_i_05', 'แผนนักผจญภัยไต่เต้าจากคำร้องพื้นฐาน', 'isekai', ['exploration', 'career'], ['nact_i_herb_gathering', 'nact_i_caravan_escort', 'nact_i_monster_subjugation'], ['nact_i_herb_gathering'], 14, 40),
  makeStrat('strat_i_06', 'แผนสำรวจซากโบราณและถอดรหัสรูน', 'isekai', ['exploration', 'research'], ['nact_i_rune_decipher', 'nact_i_ruins_expedition', 'nact_i_arcane_research'], ['nact_i_temple_scripture'], 14, 55),
  makeStrat('strat_i_07', 'แผนช่างตีเหล็กและสลักอักขระเวท', 'isekai', ['craft', 'business'], ['nact_i_blacksmith_work', 'nact_i_enchant_relic', 'nact_i_run_workshop'], ['nact_i_blacksmith_work'], 14, 75),
  makeStrat('strat_i_08', 'แผนหมอยาและนักแปรธาตุประจำเมือง', 'isekai', ['community', 'research'], ['nact_i_herbology_study', 'nact_i_apothecary_brew', 'nact_i_alchemy_experiment'], ['nact_i_apothecary_brew'], 12, 60),
  makeStrat('strat_i_09', 'แผนผู้รักษาสายเวทและสถานพยาบาลวิหาร', 'isekai', ['community', 'power'], ['nact_i_healing_prayer', 'nact_i_apothecary_brew', 'nact_i_sanctuary_rest'], ['nact_i_herbology_study'], 12, 25),
  makeStrat('strat_i_10', 'แผนคาราวานการค้าและหอการค้า', 'isekai', ['business', 'wealth'], ['nact_i_caravan_trade', 'nact_i_mana_crystal_trade', 'nact_i_merchant_house'], ['nact_i_caravan_trade'], 16, 90),
  makeStrat('strat_i_11', 'แผนบริหารกิลด์และเครือข่ายนักเดินทาง', 'isekai', ['governance', 'career'], ['nact_i_guild_clerk', 'nact_i_tavern_info', 'nact_i_guild_administration'], ['nact_i_guild_clerk'], 14, 15),
  makeStrat('strat_i_12', 'แผนก่อตั้งและบริหารสำนักเวทมนตร์', 'isekai', ['governance', 'mentorship'], ['nact_i_arcane_research', 'nact_i_teach_apprentice', 'nact_i_magic_school_dean'], ['nact_i_mana_theory'], 20, 70),
  makeStrat('strat_i_13', 'แผนบริหารกิจการบ้านเมืองและขุนนาง', 'isekai', ['governance', 'community'], ['nact_i_noble_salon', 'nact_i_domain_stewardship', 'nact_i_guild_administration'], ['nact_i_tavern_info'], 16, 35),
  makeStrat('strat_i_14', 'แผนเกษตรกรรมและวิจัยพันธุ์สมุนไพร', 'isekai', ['community', 'family'], ['nact_i_farm_harvest', 'nact_i_agri_botany', 'nact_i_household_hearth'], ['nact_i_farm_harvest'], 12, 40),
  makeStrat('strat_i_15', 'แผนจาริกแสวงความรู้ต่างเมือง', 'isekai', ['exploration', 'education'], ['nact_i_pilgrimage', 'nact_i_temple_scripture', 'nact_i_frontier_journey'], ['nact_i_tavern_info'], 12, 55),
  makeStrat('strat_i_16', 'แผนผู้ใช้เขตอาคมพิทักษ์ชายแดน', 'isekai', ['power', 'community'], ['nact_i_barrier_practice', 'nact_i_mana_meditation', 'nact_i_border_patrol'], ['nact_i_border_patrol'], 14, 25),
  makeStrat('strat_i_17', 'แผนถ่ายทอดวิชาให้ศิษย์เอก', 'isekai', ['mentorship'], ['nact_i_teach_apprentice', 'nact_i_temple_scripture', 'nact_i_sanctuary_rest'], ['nact_i_teach_apprentice'], 12, 10),
  makeStrat('strat_i_18', 'แผนวางมือและฟื้นฟูชีวิตในชนบท', 'isekai', ['survival', 'family'], ['nact_i_sanctuary_rest', 'nact_i_household_hearth', 'nact_i_farm_harvest'], ['nact_c_rest_recovery'], 10, 20),

  // Hunter (18)
  makeStrat('strat_h_01', 'แผนสอบใบอนุญาตและเริ่มงานฮันเตอร์', 'hunter', ['career', 'power'], ['nact_h_license_prep', 'nact_h_awakened_control', 'nact_h_low_gate_clear'], ['nact_h_gate_safety_course'], 12, 35),
  makeStrat('strat_h_02', 'แผนฝึกจู่โจมเกตระดับกลาง', 'hunter', ['power', 'exploration'], ['nact_h_weapon_mastery', 'nact_h_raid_drill', 'nact_h_mid_gate_raid'], ['nact_h_low_gate_clear'], 14, 55),
  makeStrat('strat_h_03', 'แผนคิดค้นสกิลเฉพาะทางของฮันเตอร์', 'hunter', ['power', 'research'], ['nact_h_awakened_control', 'nact_h_tactical_analysis', 'nact_h_invent_hunter_skill'], ['nact_h_awakened_control'], 18, 95),
  makeStrat('strat_h_04', 'แผนวิจัยเซ็นเซอร์และระบบเตือนภัยเกต', 'hunter', ['research'], ['nact_h_mana_physics', 'nact_h_gate_sensor_rnd', 'nact_h_essence_analysis'], ['nact_h_stem_study'], 16, 80),
  makeStrat('strat_h_05', 'แผนวิจัยชีวการแพทย์และยาฟื้นฟู', 'hunter', ['research', 'community'], ['nact_h_stem_study', 'nact_h_biotech_research', 'nact_h_clinic_rehab'], ['nact_h_stem_study'], 16, 85),
  makeStrat('strat_h_06', 'แผนสตาร์ทอัพผลิตอุปกรณ์ฮันเตอร์', 'hunter', ['business', 'craft'], ['nact_h_gear_engineering', 'nact_h_gear_startup', 'nact_h_core_trading'], ['nact_h_tech_engineering'], 16, 110),
  makeStrat('strat_h_07', 'แผนบริหารกิลด์ฮันเตอร์มืออาชีพ', 'hunter', ['governance'], ['nact_h_hunter_forum', 'nact_h_raid_drill', 'nact_h_guild_operations'], ['nact_h_corporate_work'], 16, 40),
  makeStrat('strat_h_08', 'แผนอาชีพพลเรือนมั่นคงในภาคเอกชน', 'hunter', ['career', 'family'], ['nact_h_corporate_work', 'nact_h_portfolio_manage', 'nact_h_family_home_life'], ['nact_h_corporate_work'], 14, 20),
  makeStrat('strat_h_09', 'แผนรับราชการและดูแลมาตรฐานสมาคม', 'hunter', ['career', 'governance'], ['nact_h_apply_association', 'nact_h_civil_service', 'nact_h_association_board'], ['nact_h_corporate_work'], 14, 20),
  makeStrat('strat_h_10', 'แผนสายงานวิศวกรรมและเทคโนโลยี', 'hunter', ['career', 'education'], ['nact_h_stem_study', 'nact_h_tech_engineering', 'nact_h_gear_engineering'], ['nact_h_corporate_work'], 14, 25),
  makeStrat('strat_h_11', 'แผนโลจิสติกส์และเก็บกู้ทรัพยากรเกต', 'hunter', ['career', 'wealth'], ['nact_h_gate_logistics', 'nact_h_artifact_recovery', 'nact_h_core_trading'], ['nact_h_corporate_work'], 12, 30),
  makeStrat('strat_h_12', 'แผนกู้ภัยและป้องกันเขตเมือง', 'hunter', ['community', 'power'], ['nact_h_gate_safety_course', 'nact_h_rescue_support', 'nact_h_city_defense'], ['nact_h_rescue_support'], 12, 40),
  makeStrat('strat_h_13', 'แผนฮันเตอร์สายสนับสนุนและรักษาทีม', 'hunter', ['power', 'community'], ['nact_h_support_ability_drill', 'nact_h_rescue_support', 'nact_h_clinic_rehab'], ['nact_h_clinic_rehab'], 12, 25),
  makeStrat('strat_h_14', 'แผนลงทุนแกนพลังงานและธุรกิจสมัยใหม่', 'hunter', ['wealth', 'business'], ['nact_h_core_trading', 'nact_h_portfolio_manage', 'nact_h_modern_enterprise'], ['nact_h_portfolio_manage'], 16, 120),
  makeStrat('strat_h_15', 'แผนผู้บริหารองค์กรและขยายสาขา', 'hunter', ['governance', 'exploration'], ['nact_h_corp_executive', 'nact_h_branch_visit', 'nact_h_hunter_forum'], ['nact_h_corporate_work'], 14, 45),
  makeStrat('strat_h_16', 'แผนฝึกสอนรุ่นน้องและวิเคราะห์ยุทธวิธี', 'hunter', ['mentorship'], ['nact_h_tactical_analysis', 'nact_h_coach_rookies', 'nact_h_hunter_forum'], ['nact_h_coach_rookies'], 12, 25),
  makeStrat('strat_h_17', 'แผนย้ายมหานครและสร้างเครือข่ายใหม่', 'hunter', ['exploration'], ['nact_h_metro_transfer', 'nact_h_hunter_forum', 'nact_h_apply_association'], ['nact_h_branch_visit'], 10, 55),
  makeStrat('strat_h_18', 'แผนวางแผนเกษียณและดูแลสุขภาพระยะยาว', 'hunter', ['survival'], ['nact_h_retirement_plan', 'nact_h_portfolio_manage', 'nact_h_clinic_rehab'], ['nact_h_family_home_life'], 12, 25)
];

// =========================================================================
// 6. 40 SOCIAL INITIATIVE ARCHETYPES (Section 28 & 41)
// =========================================================================
function makeInit(
  id: string,
  worldScope: WorldType | 'common',
  semanticSignature: string,
  titleTh: string,
  objectiveTemplateTh: string,
  motivation: string,
  proposedActionId: string,
  minAgeMonths: number,
  minRelationshipScore: number,
  cooldownMonths: number,
  requiredMoney: number,
  canTargetChildPlayer: boolean
): SocialInitiativeArchetypeDef {
  return {
    id,
    worldScope,
    semanticSignature,
    titleTh,
    objectiveTemplateTh,
    motivation,
    proposedActionId,
    minAgeMonths,
    minRelationshipScore,
    cooldownMonths,
    requiredMoney,
    canTargetChildPlayer
  };
}

export const SOCIAL_INITIATIVE_ARCHETYPES_40: SocialInitiativeArchetypeDef[] = [
  // Common (20)
  makeInit('init_c_01', 'common', 'init_study_group', 'ชวนอ่านหนังสือและติวบทเรียนร่วมกัน', '{npc} ชวนคุณทบทวนบทเรียนและแลกเปลี่ยนสรุปความรู้ด้วยกัน', 'shared_education', 'nact_c_basic_study', 72, 25, 14, 5, true),
  makeInit('init_c_02', 'common', 'init_hobby_club', 'ชวนทำกิจกรรมงานอดิเรกร่วมกัน', '{npc} ชวนคุณใช้เวลาว่างทำงานอดิเรกที่สนใจตรงกัน', 'shared_interest', 'nact_c_hobby_leisure', 72, 20, 14, 10, true),
  makeInit('init_c_03', 'common', 'init_family_dinner', 'ชวนรับประทานอาหารพร้อมหน้าครอบครัว', '{npc} ชวนคุณมาร่วมโต๊ะอาหารเพื่อพูดคุยอัปเดตชีวิตประจำวัน', 'family_bond', 'nact_c_family_gathering', 60, 35, 16, 10, true),
  makeInit('init_c_04', 'common', 'init_ask_advice', 'ขอคำปรึกษาเรื่องการตัดสินใจสำคัญ', '{npc} มาขอฟังมุมมองของคุณก่อนตัดสินใจเรื่องแผนอนาคต', 'seek_counsel', 'nact_c_life_reflection', 144, 40, 18, 0, false),
  makeInit('init_c_05', 'common', 'init_joint_research', 'ชวนเข้าร่วมโครงการวิจัยขนาดย่อม', '{npc} เสนอให้คุณร่วมมือในโครงการค้นคว้าที่กำลังวางแผน', 'research_collaboration', 'nact_c_independent_research', 192, 45, 24, 50, false),
  makeInit('init_c_06', 'common', 'init_business_partner', 'เสนอความร่วมมือก่อตั้งกิจการขนาดย่อม', '{npc} นำเสนอแผนธุรกิจและชวนคุณร่วมลงแรงหรือร่วมทุน', 'business_venture', 'nact_c_start_small_shop', 204, 50, 30, 80, false),
  makeInit('init_c_07', 'common', 'init_job_referral', 'แนะนำตำแหน่งงานว่างในสายอาชีพ', '{npc} แจ้งข่าวตำแหน่งงานที่เปิดรับและเสนอช่วยแนะนำให้', 'career_referral', 'nact_c_apply_job', 180, 35, 24, 0, false),
  makeInit('init_c_08', 'common', 'init_sparring_partner', 'ชวนฝึกฝนร่างกายและทักษะร่วมกัน', '{npc} ชวนคุณไปซ้อมทักษะเพื่อพัฒนาสมรรถภาพควบคู่กัน', 'mutual_training', 'nact_c_physical_conditioning', 108, 25, 16, 5, true),
  makeInit('init_c_09', 'common', 'init_introduce_contact', 'แนะนำบุคคลใหม่ในเครือข่ายให้รู้จัก', '{npc} อยากแนะนำคนรู้จักที่มีความสนใจคล้ายคุณให้ได้พูดคุยกัน', 'network_bridge', 'nact_c_network_peers', 168, 40, 20, 15, false),
  makeInit('init_c_10', 'common', 'init_community_volunteer', 'ชวนร่วมงานอาสาพัฒนาชุมชน', '{npc} ชวนคุณช่วยจัดกิจกรรมสาธารณประโยชน์ในย่านที่พัก', 'community_care', 'nact_c_community_service', 120, 25, 18, 5, true),
  makeInit('init_c_11', 'common', 'init_short_trip', 'ชวนเดินทางทัศนศึกษาต่างเมืองระยะสั้น', '{npc} วางแผนเดินทางระยะสั้นและชวนคุณไปด้วยกัน', 'shared_travel', 'nact_c_regional_trip', 168, 45, 24, 40, false),
  makeInit('init_c_12', 'common', 'init_financial_help', 'ขอความช่วยเหลือชั่วคราวในช่วงขัดสน', '{npc} กำลังเผชิญปัญหาค่าใช้จ่ายและสอบถามว่าคุณพอช่วยแบ่งเบาได้หรือไม่', 'crisis_support', 'nact_c_savings_plan', 192, 55, 30, 40, false),
  makeInit('init_c_13', 'common', 'init_mentorship_offer', 'เสนอถ่ายทอดทักษะและประสบการณ์ให้', '{npc} เห็นความตั้งใจของคุณและเสนอช่วยชี้แนะแนวทางฝึกฝน', 'mentorship_offer', 'nact_c_mentor_junior', 144, 40, 24, 0, false),
  makeInit('init_c_14', 'common', 'init_keep_in_touch', 'ส่งข่าวคราวเพื่อรักษามิตรภาพเดิม', '{npc} ติดต่อมาถามไถ่สารทุกข์สุกดิบหลังจากห่างหายกันไปพักหนึ่ง', 'maintain_friendship', 'nact_c_visit_relatives', 144, 30, 20, 5, false),
  makeInit('init_c_15', 'common', 'init_craft_collab', 'ชวนร่วมออกแบบชิ้นงานฝีมือหรือต้นแบบ', '{npc} ชวนคุณร่วมระดมความคิดและทดลองสร้างชิ้นงานต้นแบบ', 'craft_collaboration', 'nact_c_prototype_craft', 180, 35, 22, 40, false),
  makeInit('init_c_16', 'common', 'init_book_exchange', 'ชวนแลกเปลี่ยนตำราและบันทึกความรู้', '{npc} นำหนังสือหายากมาชวนคุณแลกเปลี่ยนอ่านและถกประเด็น', 'knowledge_exchange', 'nact_c_library_reading', 108, 25, 16, 0, true),
  makeInit('init_c_17', 'common', 'init_trade_bulk', 'ชวนร่วมสั่งซื้อสินค้าต้นทุนต่ำด้วยกัน', '{npc} เสนอรวมคำสั่งซื้อสินค้าเพื่อแบ่งเบาต้นทุนการค้า', 'trade_alliance', 'nact_c_local_trade', 192, 40, 24, 45, false),
  makeInit('init_c_18', 'common', 'init_org_committee', 'ชวนเข้าร่วมคณะทำงานในองค์กรหรือชุมชน', '{npc} เห็นว่าคุณมีมุมมองดีและชวนเข้าช่วยงานคณะกรรมการ', 'civic_leadership', 'nact_c_civic_council', 216, 45, 28, 0, false),
  makeInit('init_c_19', 'common', 'init_health_walk', 'ชวนออกกำลังกายและดูแลสุขภาพด้วยกัน', '{npc} ชวนคุณออกไปเดินเล่นและดูแลสุขภาพเพื่อคลายความเหนื่อยล้า', 'wellness_care', 'nact_c_rest_recovery', 144, 30, 18, 0, false),
  makeInit('init_c_20', 'common', 'init_scholarship_tip', 'แบ่งปันข่าวสารทุนการศึกษาและโอกาสเรียนต่อ', '{npc} นำประกาศรับสมัครทุนการศึกษามาแจ้งให้คุณพิจารณาร่วมสมัคร', 'education_opportunity', 'nact_c_scholarship_search', 144, 30, 24, 0, false),

  // Isekai (10)
  makeInit('init_i_01', 'isekai', 'init_i_mana_drill', 'ชวนฝึกโคจรมานาและแลกเปลี่ยนเคล็ดลับเวท', '{npc} ชวนคุณฝึกควบคุมกระแสมานาร่วมกันในลานฝึก', 'arcane_training', 'nact_i_mana_meditation', 156, 35, 20, 15, false),
  makeInit('init_i_02', 'isekai', 'init_i_herb_party', 'ชวนออกเก็บสมุนไพรชายป่าเป็นกลุ่ม', '{npc} ชวนคุณร่วมคณะเก็บสมุนไพรเพื่อความปลอดภัยและแบ่งผลผลิต', 'herb_expedition', 'nact_i_herb_gathering', 168, 30, 20, 15, false),
  makeInit('init_i_03', 'isekai', 'init_i_caravan_guard', 'ชวนรับงานคุ้มกันคาราวานสินค้าร่วมกัน', '{npc} กำลังรวมทีมคุ้มกันคาราวานและชวนคุณเข้าร่วมด้วย', 'escort_contract', 'nact_i_caravan_escort', 180, 40, 24, 25, false),
  makeInit('init_i_04', 'isekai', 'init_i_ruins_team', 'ชวนตั้งคณะสำรวจซากโบราณสถาน', '{npc} พบเบาะแสซากอารยธรรมและชวนคุณร่วมสำรวจอย่างรอบคอบ', 'ruins_discovery', 'nact_i_ruins_expedition', 192, 45, 30, 50, false),
  makeInit('init_i_05', 'isekai', 'init_i_alchemy_test', 'ชวนร่วมทดลองสูตรโอสถและแปรธาตุ', '{npc} ชวนคุณช่วยตรวจสอบสัดส่วนตัวยาในโครงการแปรธาตุ', 'alchemy_research', 'nact_i_alchemy_experiment', 180, 40, 24, 45, false),
  makeInit('init_i_06', 'isekai', 'init_i_rune_study', 'ชวนถอดรหัสอักขระรูนโบราณ', '{npc} ได้สำเนาจารึกโบราณและชวนคุณช่วยวิเคราะห์ความหมาย', 'rune_scholarship', 'nact_i_rune_decipher', 168, 35, 24, 25, false),
  makeInit('init_i_07', 'isekai', 'init_i_workshop_supply', 'เสนอร่วมค้าวัตถุดิบโรงช่างและผลึกมานา', '{npc} เสนอความร่วมมือจัดหาวัตถุดิบเวทมนตร์ให้โรงช่าง', 'arcane_trade', 'nact_i_mana_crystal_trade', 192, 45, 26, 70, false),
  makeInit('init_i_08', 'isekai', 'init_i_guild_quest', 'ชวนรับคำร้องกิลด์นักผจญภัยเป็นคู่หู', '{npc} ชวนคุณรับคำร้องภาคสนามของกิลด์ร่วมกัน', 'guild_cooperation', 'nact_i_monster_subjugation', 180, 45, 24, 35, false),
  makeInit('init_i_09', 'isekai', 'init_i_sword_spar', 'ชวนประลองเพลงดาบกระชับมิตร', '{npc} ชวนคุณฝึกประลองฝีมือเพื่อขัดเกลาท่วงท่าการต่อสู้', 'martial_sparring', 'nact_i_sword_form', 156, 35, 20, 10, false),
  makeInit('init_i_10', 'isekai', 'init_i_temple_pilgrim', 'ชวนเดินทางเยือนวิหารความรู้ต่างเมือง', '{npc} ชวนคุณร่วมเดินทางไปแลกเปลี่ยนความรู้ยังวิหารเมืองข้างเคียง', 'temple_journey', 'nact_i_pilgrimage', 168, 40, 28, 35, false),

  // Hunter (10)
  makeInit('init_h_01', 'hunter', 'init_h_raid_party', 'ชวนเข้าร่วมทีมจู่โจมเกตระดับเหมาะสม', '{npc} กำลังจัดตั้งทีมเคลียร์เกตและชวนคุณเข้าร่วมตามบทบาท', 'gate_teamwork', 'nact_h_low_gate_clear', 180, 40, 24, 35, false),
  makeInit('init_h_02', 'hunter', 'init_h_sim_training', 'ชวนซ้อมยุทธวิธีในห้องจำลองพลังงาน', '{npc} จองห้องฝึกจำลองไว้และชวนคุณร่วมซ้อมประสานงาน', 'tactical_drill', 'nact_h_raid_drill', 180, 35, 20, 30, false),
  makeInit('init_h_03', 'hunter', 'init_h_sensor_rnd', 'ชวนร่วมโครงการวิจัยอุปกรณ์ตรวจวัดเกต', '{npc} ชวนคุณช่วยวิเคราะห์ข้อมูลในโครงการพัฒนาเซ็นเซอร์เกต', 'tech_research', 'nact_h_gate_sensor_rnd', 192, 45, 28, 60, false),
  makeInit('init_h_04', 'hunter', 'init_h_gear_venture', 'เสนอร่วมลงทุนสตาร์ทอัพอุปกรณ์ฮันเตอร์', '{npc} นำเสนอต้นแบบอุปกรณ์ป้องกันและชวนคุณร่วมพัฒนาเชิงพาณิชย์', 'gear_startup', 'nact_h_gear_startup', 216, 50, 30, 90, false),
  makeInit('init_h_05', 'hunter', 'init_h_logistics_contract', 'ชวนร่วมงานโลจิสติกส์และเก็บกู้หลังปิดเกต', '{npc} แจ้งข่าวสัญญาเก็บกู้ทรัพยากรและชวนคุณร่วมทีมปฏิบัติการ', 'logistics_work', 'nact_h_gate_logistics', 180, 35, 24, 15, false),
  makeInit('init_h_06', 'hunter', 'init_h_hunter_seminar', 'ชวนเข้าฟังสัมมนาความปลอดภัยและเทคโนโลยีเกต', '{npc} ชวนคุณร่วมงานสัมมนาเพื่ออัปเดตความรู้และพบปะผู้เชี่ยวชาญ', 'knowledge_forum', 'nact_h_hunter_forum', 180, 30, 22, 15, false),
  makeInit('init_h_07', 'hunter', 'init_h_rescue_drill', 'ชวนร่วมฝึกกู้ภัยและช่วยเหลือพลเรือน', '{npc} ชวนคุณเข้าร่วมโครงการอาสาฝึกซ้อมอพยพและปฐมพยาบาล', 'civil_rescue', 'nact_h_rescue_support', 180, 35, 24, 15, false),
  makeInit('init_h_08', 'hunter', 'init_h_core_syndicate', 'เสนอร่วมซื้อขายและวิเคราะห์ตลาดแกนพลังงาน', '{npc} ชวนคุณแบ่งปันข้อมูลตลาดและร่วมลงทุนในแกนพลังงานอย่างรอบคอบ', 'core_investment', 'nact_h_core_trading', 192, 45, 26, 70, false),
  makeInit('init_h_09', 'hunter', 'init_h_assoc_recommend', 'แนะนำโอกาสสมัครงานในสมาคมหรือสถาบันวิจัย', '{npc} แจ้งข่าวเปิดรับบุคลากรและเสนอช่วยรับรองประวัติให้คุณ', 'association_referral', 'nact_h_apply_association', 192, 40, 26, 0, false),
  makeInit('init_h_10', 'hunter', 'init_h_biotech_study', 'ชวนร่วมศึกษาชีววิทยาการฟื้นฟูหลังภารกิจ', '{npc} ชวนคุณร่วมทดสอบแนวทางฟื้นฟูสมรรถภาพและบันทึกผลวิจัย', 'biotech_collab', 'nact_h_biotech_research', 204, 40, 28, 50, false)
];

// =========================================================================
// 7. 48 PERSONAL STORY ARCHETYPES (16 COMMON + 16 ISEKAI + 16 HUNTER) (Section 34 & 41)
// =========================================================================
function makeStory(
  id: string,
  worldScope: WorldType | 'common',
  category: NpcGoalRecord['category'],
  titleTh: string,
  minAgeMonths: number,
  stageTitles: [string, string, string, string]
): PersonalStoryArchetypeDef {
  return {
    id,
    worldScope,
    category,
    titleTh,
    triggerGoalCategories: [category],
    minAgeMonths,
    stages: stageTitles.map((st, idx) => ({
      stage: idx + 1,
      titleTh: st,
      progressSummaryTh: `ดำเนินเรื่องราว "${titleTh}" ขั้นที่ ${idx + 1}: ${st} สำเร็จตามแผน`,
      setbackSummaryTh: `เผชิญอุปสรรคในเรื่องราว "${titleTh}" ขั้นที่ ${idx + 1} (${st}) และกำลังปรับแผนรับมือ`
    }))
  };
}

export const PERSONAL_STORY_ARCHETYPES_48: PersonalStoryArchetypeDef[] = [
  // Common (16)
  makeStory('story_c_01', 'common', 'education', 'เส้นทางชิงทุนการศึกษาจากครอบครัวสามัญ', 132, ['ตั้งเป้าหมายและสำรวจทุน', 'มุ่งมั่นเตรียมสอบท่ามกลางข้อจำกัด', 'ผ่านการคัดเลือกและเริ่มเรียน', 'สำเร็จการศึกษาอย่างภาคภูมิใจ']),
  makeStory('story_c_02', 'common', 'career', 'การไต่เต้าจากพนักงานฝึกหัดสู่หัวหน้างาน', 180, ['เริ่มต้นเรียนรู้ระบบงานใหม่', 'รับผิดชอบโครงการสำคัญครั้งแรก', 'พิสูจน์ฝีมือท่ามกลางแรงกดดัน', 'ได้รับความไว้วางใจเลื่อนตำแหน่ง']),
  makeStory('story_c_03', 'common', 'business', 'การก่อร่างสร้างกิจการร้านค้าประจำเมือง', 204, ['ออมทุนและสำรวจความต้องการตลาด', 'เปิดร้านและหาลูกค้าประจำกลุ่มแรก', 'ปรับตัวรับการแข่งขันและต้นทุน', 'กิจการมั่นคงและขยายฐานลูกค้าได้สำเร็จ']),
  makeStory('story_c_04', 'common', 'research', 'โครงการวิจัยอิสระที่เปลี่ยนมุมมองวงการ', 192, ['ตั้งสมมติฐานและรวบรวมเอกสาร', 'ทดลองซ้ำและแก้ไขข้อผิดพลาด', 'นำเสนอผลลัพธ์ต่อผู้เชี่ยวชาญ', 'เผยแพร่องค์ความรู้ที่เป็นประโยชน์จริง']),
  makeStory('story_c_05', 'common', 'family', 'การสร้างบ้านและความอบอุ่นให้ครอบครัว', 192, ['วางแผนการเงินและที่อยู่อาศัย', 'แบ่งปันภาระและดูแลกันในยามยาก', 'สนับสนุนการเติบโตของสมาชิกในบ้าน', 'ครอบครัวมั่นคงและเปี่ยมความผูกพัน']),
  makeStory('story_c_06', 'common', 'craft', 'เส้นทางช่างฝีมือผู้แสวงหาความประณีต', 168, ['ฝึกฝนพื้นฐานอย่างอดทน', 'รับงานสั่งทำและปรับปรุงเทคนิค', 'สร้างชิ้นงานต้นแบบอันโดดเด่น', 'ได้รับการยอมรับในฐานะช่างฝีมือชั้นครู']),
  makeStory('story_c_07', 'common', 'exploration', 'การย้ายถิ่นฐานเพื่อเริ่มต้นชีวิตบทใหม่', 180, ['ตัดสินใจออกเดินทางสู่เมืองใหม่', 'ปรับตัวกับสภาพแวดล้อมและผู้คน', 'สร้างอาชีพและเพื่อนใหม่ในต่างถิ่น', 'ตั้งหลักได้อย่างมั่นคงในบ้านหลังใหม่']),
  makeStory('story_c_08', 'common', 'mentorship', 'การส่งต่อองค์ความรู้ให้ศิษย์รุ่นต่อไป', 240, ['พบผู้มีแววและเริ่มชี้แนะแนวทาง', 'ร่วมฝ่าฟันปัญหาการฝึกฝน', 'เห็นศิษย์ยืนหยัดด้วยตนเองได้', 'ฝากมรดกทางปัญญาไว้กับคนรุ่นหลัง']),
  makeStory('story_c_09', 'common', 'community', 'การฟื้นฟูและพัฒนาชุมชนท้องถิ่น', 180, ['รวบรวมความเห็นชาวบ้านในย่าน', 'จัดตั้งโครงการอาสาร่วมแรงร่วมใจ', 'แก้ปัญหาขาดแคลนงบประมาณและแรงงาน', 'ย่านที่อยู่อาศัยเจริญและน่าอยู่ขึ้น']),
  makeStory('story_c_10', 'common', 'wealth', 'วินัยการออมสู่อิสรภาพทางการเงิน', 192, ['จัดทำบัญชีและลดรายจ่ายไม่จำเป็น', 'สะสมทุนสำรองฉุกเฉินจนครบ', 'กระจายการลงทุนอย่างรอบคอบ', 'บรรลุความมั่นคงทางการเงินระยะยาว']),
  makeStory('story_c_11', 'common', 'governance', 'บททดสอบของผู้นำองค์กรยุคเปลี่ยนผ่าน', 240, ['รับตำแหน่งท่ามกลางปัญหาสะสม', 'เจรจาประสานผลประโยชน์ทุกฝ่าย', 'ปฏิรูประบบงานให้โปร่งใสขึ้น', 'นำพาองค์กรผ่านพ้นช่วงเปลี่ยนผ่าน']),
  makeStory('story_c_12', 'common', 'survival', 'การลุกขึ้นยืนใหม่หลังวิกฤตอาชีพ', 192, ['เผชิญการเปลี่ยนแปลงรายได้กะทันหัน', 'ทบทวนทักษะและปรับแผนชีวิตใหม่', 'เริ่มต้นจากงานเล็กและสร้างเครือข่าย', 'กลับมาตั้งหลักได้อย่างแข็งแกร่ง']),
  makeStory('story_c_13', 'common', 'power', 'วินัยการฝึกฝนร่างกายตลอดหลายปี', 120, ['วางตารางออกกำลังกายอย่างสม่ำเสมอ', 'ก้าวข้ามขีดจำกัดความเหนื่อยล้า', 'เข้าร่วมการแข่งขันทดสอบฝีมือ', 'สร้างสมรรถภาพและวินัยที่ยอดเยี่ยม']),
  makeStory('story_c_14', 'common', 'education', 'การกลับไปศึกษาต่อในวัยผู้ใหญ่', 264, ['ตัดสินใจเรียนรู้ทักษะสาขาใหม่', 'จัดสรรเวลาระหว่างงานและการเรียน', 'นำความรู้ใหม่มาประยุกต์ใช้จริง', 'เปิดเส้นทางอาชีพใหม่ได้สำเร็จ']),
  makeStory('story_c_15', 'common', 'family', 'การประสานความเข้าใจระหว่างคนต่างวัยในบ้าน', 216, ['รับฟังความคาดหวังที่แตกต่างกัน', 'ร่วมกันวางแผนดูแลครัวเรือน', 'เปิดพื้นที่ให้อิสระในการเลือกชีวิต', 'สร้างความเคารพและความเข้าใจระยะยาว']),
  makeStory('story_c_16', 'common', 'survival', 'บทชีวิตอันสงบสุขในวัยเกษียณ', 540, ['ส่งมอบภาระงานให้ผู้สืบทอด', 'ดูแลสุขภาพและทำงานอดิเรกที่รัก', 'แบ่งปันเรื่องราวและข้อคิดให้คนรุ่นหลัง', 'ใช้ชีวิตอย่างเปี่ยมความหมายและสงบใจ']),

  // Isekai (16)
  makeStory('story_i_01', 'isekai', 'power', 'จากผู้ฝึกหัดมานาสู่จอมเวทผู้มีชื่อเสียง', 156, ['เรียนรู้การสัมผัสมานาครั้งแรก', 'ฝึกควบคุมธาตุอย่างเป็นระบบ', 'ผ่านการทดสอบความเชี่ยวชาญเวท', 'สร้างชื่อเสียงในวงการจอมเวท']),
  makeStory('story_i_02', 'isekai', 'research', 'การคิดค้นคาถาบทใหม่ด้วยตนเอง', 204, ['พบข้อจำกัดของคาถาแบบดั้งเดิม', 'ทดลองปรับโครงสร้างวงจรเวท', 'แก้ปัญหาการสิ้นเปลืองมานา', 'ขึ้นทะเบียนคาถาต้นตำรับได้สำเร็จ']),
  makeStory('story_i_03', 'isekai', 'exploration', 'เส้นทางนักผจญภัยจากคำร้องเล็กสู่แนวหน้า', 180, ['เริ่มรับคำร้องเก็บสมุนไพรและลาดตระเวน', 'รวมทีมคุ้มกันคาราวานข้ามเขตอันตราย', 'พิชิตภารกิจปราบอสูรสำคัญ', 'ได้รับความเชื่อถือจากกิลด์ทั่วภูมิภาค']),
  makeStory('story_i_04', 'isekai', 'craft', 'โรงตีเหล็กและศาสตราวุธจารึกรูน', 180, ['ฝึกตีเหล็กและคัดสรรแร่คุณภาพ', 'ศึกษาการสลักอักขระเวทลงโลหะ', 'ผลิตผลงานชิ้นเอกให้ลูกค้าสำคัญ', 'โรงช่างกลายเป็นที่เลื่องลือในอาณาจักร']),
  makeStory('story_i_05', 'isekai', 'community', 'หมอยาผู้ยืนหยัดดูแลเมืองยามโรคระบาด', 180, ['ศึกษาสมุนไพรท้องถิ่นอย่างละเอียด', 'ปรุงโอสถช่วยชาวบ้านในยามขาดแคลน', 'พัฒนาสูตรยารักษาที่มีประสิทธิภาพสูง', 'ได้รับความเคารพรักจากผู้คนทั่วเมือง']),
  makeStory('story_i_06', 'isekai', 'business', 'กองคาราวานข้ามเมืองและหอการค้าใหม่', 192, ['เริ่มค้าขายสินค้าระหว่างหมู่บ้าน', 'สร้างเส้นทางคาราวานที่ปลอดภัย', 'ขยายสู่ตลาดผลึกมานาและวัตถุดิบเวท', 'ก่อตั้งหอการค้าที่มั่นคงของตนเอง']),
  makeStory('story_i_07', 'isekai', 'power', 'วิถีดาบและเกียรติยศแห่งภาคีอัศวิน', 180, ['สมัครเข้าฝึกฝนอย่างเข้มงวด', 'ปฏิบัติหน้าที่ลาดตระเวนชายแดน', 'ปกป้องพลเรือนจากเหตุบุกรุก', 'ได้รับการแต่งตั้งเป็นอัศวินเต็มตัว']),
  makeStory('story_i_08', 'isekai', 'research', 'การไขปริศนาจารึกอารยธรรมโบราณ', 180, ['พบเศษจารึกและเริ่มถอดรหัส', 'ออกสำรวจซากโบราณเก็บหลักฐาน', 'เชื่อมโยงข้อมูลประวัติศาสตร์ที่หายไป', 'เผยแพร่องค์ความรู้โบราณสู่ห้องสมุดหลวง']),
  makeStory('story_i_09', 'isekai', 'governance', 'การก่อตั้งสำนักเวทเพื่อเปิดโอกาสสามัญชน', 252, ['รวบรวมตำราและผู้สอนที่มีอุดมการณ์', 'หาทุนสนับสนุนและสถานที่ตั้งสำนัก', 'รับศิษย์รุ่นแรกและปรับปรุงหลักสูตร', 'สำนักเวทเติบโตเป็นสถาบันที่น่าเชื่อถือ']),
  makeStory('story_i_10', 'isekai', 'career', 'เสาหลักเบื้องหลังของกิลด์นักผจญภัย', 180, ['เริ่มต้นจัดระเบียบเอกสารคำร้อง', 'ปรับปรุงระบบประเมินความเสี่ยงภารกิจ', 'ประสานงานช่วยเหลือทีมที่ประสบเหตุ', 'ก้าวขึ้นเป็นผู้บริหารกิลด์ที่ทุกคนไว้ใจ']),
  makeStory('story_i_11', 'isekai', 'community', 'การปฏิรูปเกษตรกรรมและสวนสมุนไพร', 168, ['ทดลองปรับปรุงดินและพันธุ์พืช', 'แก้ปัญหาภัยแล้งและผลผลิตตกต่ำ', 'ถ่ายทอดวิธีเพาะปลูกให้เพื่อนบ้าน', 'หมู่บ้านอุดมสมบูรณ์และมีเสบียงมั่นคง']),
  makeStory('story_i_12', 'isekai', 'power', 'ผู้พิทักษ์เขตอาคมประจำเมืองชายแดน', 180, ['ฝึกสร้างม่านพลังป้องกันพื้นฐาน', 'ร่วมวางระบบเขตอาคมกับวิหารและกิลด์', 'ต้านทานคลื่นอสูรอย่างสุดกำลัง', 'เมืองชายแดนปลอดภัยและสงบสุข']),
  makeStory('story_i_13', 'isekai', 'exploration', 'บันทึกการเดินทางของนักจาริกต่างแดน', 168, ['ออกเดินทางเยือนวิหารและเมืองใหม่', 'จดบันทึกขนบธรรมเนียมและศาสตร์ท้องถิ่น', 'ผูกมิตรกับนักปราชญ์หลายวัฒนธรรม', 'รวบรวมบันทึกเดินทางเป็นตำราล้ำค่า']),
  makeStory('story_i_14', 'isekai', 'governance', 'การบริหารเขตปกครองด้วยความเที่ยงธรรม', 240, ['รับฟังปัญหาภาษีและความเป็นอยู่ชาวบ้าน', 'เจรจาลดความขัดแย้งระหว่างกิลด์กับตระกูล', 'ปรับปรุงโครงสร้างพื้นฐานของเมือง', 'เขตปกครองเจริญรุ่งเรืองอย่างยั่งยืน']),
  makeStory('story_i_15', 'isekai', 'mentorship', 'อาจารย์ผู้ปลุกปั้นศิษย์ต่างพรสวรรค์', 240, ['รับศิษย์ที่มีความมุ่งมั่นแต่ขาดโอกาส', 'ออกแบบวิธีฝึกที่เหมาะกับแต่ละคน', 'เฝ้าดูศิษย์ผ่านบททดสอบชีวิตจริง', 'ศิษย์เติบโตเป็นกำลังสำคัญของยุค']),
  makeStory('story_i_16', 'isekai', 'wealth', 'นักวิเคราะห์ตลาดผลึกมานาผู้สุขุม', 192, ['ศึกษาความผันผวนของราคาผลึกเวท', 'สร้างเครือข่ายผู้จัดหาที่ซื่อสัตย์', 'ฝ่าวิกฤตขาดแคลนวัตถุดิบอย่างรอบคอบ', 'สร้างฐานะมั่นคงและสนับสนุนชุมชน']),

  // Hunter (16)
  makeStory('story_h_01', 'hunter', 'career', 'เส้นทางสู่ใบอนุญาตฮันเตอร์และการลงเกตครั้งแรก', 180, ['ฝึกควบคุมพลังงานและติวสอบใบอนุญาต', 'ผ่านการรับรองจากสมาคมฮันเตอร์', 'ร่วมทีมเคลียร์เกตระดับเริ่มต้นสำเร็จ', 'ยืนหยัดในฐานะฮันเตอร์มืออาชีพ']),
  makeStory('story_h_02', 'hunter', 'power', 'การพัฒนาเทคนิคเฉพาะตัวในห้องจำลองสู่สนามจริง', 192, ['วิเคราะห์จุดอ่อนและข้อจำกัดพลังเดิม', 'ทดลองประยุกต์รูปแบบการโจมตีและป้องกัน', 'ทดสอบประสิทธิภาพในภารกิจจริง', 'ขึ้นทะเบียนเทคนิคเฉพาะตัวของตนเอง']),
  makeStory('story_h_03', 'hunter', 'research', 'การพัฒนาเซ็นเซอร์ตรวจวัดความผันผวนของเกต', 192, ['เก็บข้อมูลสเปกตรัมพลังงานหน้าเกต', 'สร้างต้นแบบเครื่องเตือนภัยรุ่นแรก', 'แก้ไขความคลาดเคลื่อนในการวัดผล', 'ระบบเตือนภัยถูกนำไปใช้จริงในเมือง']),
  makeStory('story_h_04', 'hunter', 'business', 'สตาร์ทอัพอุปกรณ์ป้องกันสำหรับทีมสำรวจ', 216, ['ออกแบบชุดอุปกรณ์จากวัสดุต่างมิติ', 'หาคู่ค้าและทุนวิจัยช่วงเริ่มต้น', 'ผ่านมาตรฐานความปลอดภัยของสมาคม', 'กิจการเติบโตและช่วยลดการบาดเจ็บในเกต']),
  makeStory('story_h_05', 'hunter', 'governance', 'การก่อตั้งกิลด์ฮันเตอร์ระบบโปร่งใส', 240, ['รวมกลุ่มเพื่อนร่วมอุดมการณ์', 'วางระบบแบ่งผลตอบแทนและสวัสดิการ', 'รับภารกิจสำคัญเพื่อสร้างความเชื่อมั่น', 'กิลด์กลายเป็นองค์กรชั้นนำที่มั่นคง']),
  makeStory('story_h_06', 'hunter', 'career', 'ชีวิตพลเรือนที่มั่นคงในมหานครยุคเกต', 192, ['เริ่มต้นงานประจำและเรียนรู้ทักษะยุคใหม่', 'บริหารการออมและวางแผนอนาคตครอบครัว', 'รับมือความเปลี่ยนแปลงทางเศรษฐกิจ', 'สร้างชีวิตที่อบอุ่นและมั่นคงในเมืองใหญ่']),
  makeStory('story_h_07', 'hunter', 'community', 'หน่วยกู้ภัยพลเรือนในพื้นที่เสี่ยงเกตเบรก', 180, ['ผ่านการอบรมกู้ภัยและปฐมพยาบาล', 'ปฏิบัติภารกิจอพยพพลเรือนยามฉุกเฉิน', 'ปรับปรุงแผนรับมือร่วมกับหน่วยงานรัฐ', 'ได้รับความเคารพในฐานะผู้พิทักษ์เมือง']),
  makeStory('story_h_08', 'hunter', 'research', 'งานวิจัยชีววิทยาและยาฟื้นฟูหลังภารกิจเกต', 204, ['ศึกษากลไกการบาดเจ็บจากพลังงานต่างมิติ', 'ทดลองสูตรสารฟื้นฟูในห้องปฏิบัติการ', 'ทดสอบทางคลินิกอย่างเคร่งครัด', 'นำแนวทางรักษาใหม่เข้าสู่ศูนย์การแพทย์']),
  makeStory('story_h_09', 'hunter', 'career', 'ผู้เชี่ยวชาญโลจิสติกส์และเก็บกู้ทรัพยากรเกต', 180, ['เรียนรู้ขั้นตอนความปลอดภัยหลังปิดเกต', 'จัดระบบขนส่งและคัดแยกแกนพลังงาน', 'ขยายสัญญาบริการกับหลายกิลด์', 'กลายเป็นผู้เชี่ยวชาญด้านอุตสาหกรรมเกต']),
  makeStory('story_h_10', 'hunter', 'power', 'หัวใจสายสนับสนุนที่พาทีมรอดกลับบ้าน', 180, ['ฝึกทักษะรักษาและประเมินสนามรบ', 'ตัดสินใจอย่างเยือกเย็นในภารกิจวิกฤต', 'ยกระดับการประสานงานของทั้งทีม', 'เป็นที่ต้องการของทีมสำรวจระดับสูง']),
  makeStory('story_h_11', 'hunter', 'governance', 'การวางมาตรฐานความปลอดภัยในสมาคมฮันเตอร์', 228, ['เข้าทำงานสายนโยบายและตรวจประเมิน', 'เสนอแก้ช่องโหว่การออกใบอนุญาต', 'ผลักดันมาตรการคุ้มครองฮันเตอร์หน้าใหม่', 'ยกระดับมาตรฐานความปลอดภัยทั้งประเทศ']),
  makeStory('story_h_12', 'hunter', 'wealth', 'เส้นทางนักลงทุนตลาดแกนพลังงาน', 192, ['วิเคราะห์อุปสงค์และราคาแกนพลังงาน', 'สะสมทุนด้วยวินัยและความรอบคอบ', 'ปรับพอร์ตผ่านช่วงวิกฤตตลาดผันผวน', 'สร้างความมั่งคั่งและฐานะที่มั่นคง']),
  makeStory('story_h_13', 'hunter', 'mentorship', 'ครูฝึกยุทธวิธีผู้ปั้นฮันเตอร์รุ่นใหม่', 240, ['ถอดบทเรียนจากบันทึกภารกิจจริง', 'เปิดคอร์สฝึกการเอาตัวรอดให้รุ่นน้อง', 'ช่วยลดอุบัติเหตุในเกตระดับเริ่มต้น', 'มีศิษย์กระจายอยู่ตามกิลด์ชั้นนำ']),
  makeStory('story_h_14', 'hunter', 'career', 'วิศวกรโครงสร้างพื้นฐานยุคสมัยใหม่', 192, ['พัฒนาทักษะวิศวกรรมและซอฟต์แวร์', 'ออกแบบระบบสนับสนุนการทำงานในเมือง', 'แก้ปัญหาวิกฤตระบบในโครงการใหญ่', 'ก้าวขึ้นเป็นหัวหน้าทีมวิศวกร']),
  makeStory('story_h_15', 'hunter', 'exploration', 'การย้ายสู่มหานครใหม่เพื่อขยายเครือข่าย', 180, ['ตัดสินใจย้ายเขตทำงานตามโอกาส', 'สร้างมิตรภาพและเครือข่ายผู้เชี่ยวชาญ', 'ประสานความร่วมมือข้ามสาขา', 'เติบโตอย่างมั่นคงในสภาพแวดล้อมใหม่']),
  makeStory('story_h_16', 'hunter', 'survival', 'การวางแผนเกษียณอย่างปลอดภัยหลังยุคภาคสนาม', 360, ['ประเมินสุขภาพและวางแผนการเงินระยะยาว', 'ถ่ายโอนบทบาทนำให้คนรุ่นถัดไป', 'ฟื้นฟูร่างกายและกลับมาดูแลครอบครัว', 'เริ่มต้นบทชีวิตใหม่ที่สงบและมีคุณค่า'])
];

export interface NpcContentPackValidationReport {
  valid: boolean;
  counts: {
    interests: number;
    archetypes: number;
    aspirationsTotal: number;
    aspirationsCommon: number;
    aspirationsIsekai: number;
    aspirationsHunter: number;
    actionsTotal: number;
    actionsCommon: number;
    actionsIsekai: number;
    actionsHunter: number;
    planningStrategies: number;
    socialInitiatives: number;
    personalStoriesTotal: number;
    personalStoriesCommon: number;
    personalStoriesIsekai: number;
    personalStoriesHunter: number;
  };
  duplicateIds: string[];
  brokenReferences: string[];
  missingThaiLabels: string[];
}

const VALID_HANDLER_IDS = new Set([
  'handler_study',
  'handler_train',
  'handler_work',
  'handler_research',
  'handler_travel',
  'handler_trade',
  'handler_business',
  'handler_manage_org',
  'handler_mission',
  'handler_socialize',
  'handler_recover',
  'handler_invent_skill',
  'handler_household',
  'handler_mentor',
  'handler_apply_career'
]);

export function validateNpcBehaviorContentPack(): NpcContentPackValidationReport {
  const seenIds = new Set<string>();
  const duplicateIds: string[] = [];
  const brokenReferences: string[] = [];
  const missingThaiLabels: string[] = [];

  const checkUnique = (id: string) => {
    if (seenIds.has(id)) duplicateIds.push(id);
    seenIds.add(id);
  };

  for (const it of NPC_INTEREST_CATALOG) {
    checkUnique(it.id);
    if (!it.labelTh.trim()) missingThaiLabels.push(it.id);
  }
  for (const a of PERSONALITY_ARCHETYPES_24) {
    checkUnique(a.id);
    if (!a.nameTh.trim()) missingThaiLabels.push(a.id);
  }

  const actionIdSet = new Set<string>();
  for (const act of NPC_ACTION_DEFINITIONS_120) {
    checkUnique(act.id);
    actionIdSet.add(act.id);
    if (!act.labelTh.trim()) missingThaiLabels.push(act.id);
    if (!VALID_HANDLER_IDS.has(act.effectHandlerId)) {
      brokenReferences.push(`action:${act.id}->handler:${act.effectHandlerId}`);
    }
  }

  for (const asp of LIFE_ASPIRATIONS_72) {
    checkUnique(asp.id);
    if (!asp.titleTh.trim()) missingThaiLabels.push(asp.id);
    for (const ap of asp.actionPaths) {
      if (!actionIdSet.has(ap)) brokenReferences.push(`aspiration:${asp.id}->action:${ap}`);
    }
  }

  for (const strat of PLANNING_STRATEGIES_60) {
    checkUnique(strat.id);
    if (!strat.nameTh.trim()) missingThaiLabels.push(strat.id);
    for (const step of [...strat.actionSteps, ...strat.fallbackSteps]) {
      if (!actionIdSet.has(step)) brokenReferences.push(`strategy:${strat.id}->action:${step}`);
    }
  }

  for (const init of SOCIAL_INITIATIVE_ARCHETYPES_40) {
    checkUnique(init.id);
    if (!init.titleTh.trim()) missingThaiLabels.push(init.id);
    if (!actionIdSet.has(init.proposedActionId)) {
      brokenReferences.push(`initiative:${init.id}->action:${init.proposedActionId}`);
    }
  }

  for (const st of PERSONAL_STORY_ARCHETYPES_48) {
    checkUnique(st.id);
    if (!st.titleTh.trim()) missingThaiLabels.push(st.id);
    if (st.stages.length < 3) brokenReferences.push(`story:${st.id}->insufficient_stages`);
  }

  return {
    valid: duplicateIds.length === 0 && brokenReferences.length === 0 && missingThaiLabels.length === 0,
    counts: {
      interests: NPC_INTEREST_CATALOG.length,
      archetypes: PERSONALITY_ARCHETYPES_24.length,
      aspirationsTotal: LIFE_ASPIRATIONS_72.length,
      aspirationsCommon: LIFE_ASPIRATIONS_72.filter((a) => a.worldScope === 'common').length,
      aspirationsIsekai: LIFE_ASPIRATIONS_72.filter((a) => a.worldScope === 'isekai').length,
      aspirationsHunter: LIFE_ASPIRATIONS_72.filter((a) => a.worldScope === 'hunter').length,
      actionsTotal: NPC_ACTION_DEFINITIONS_120.length,
      actionsCommon: RAW_ACTION_SPECS.filter((a) => a.worldScope === 'common').length,
      actionsIsekai: RAW_ACTION_SPECS.filter((a) => a.worldScope === 'isekai').length,
      actionsHunter: RAW_ACTION_SPECS.filter((a) => a.worldScope === 'hunter').length,
      planningStrategies: PLANNING_STRATEGIES_60.length,
      socialInitiatives: SOCIAL_INITIATIVE_ARCHETYPES_40.length,
      personalStoriesTotal: PERSONAL_STORY_ARCHETYPES_48.length,
      personalStoriesCommon: PERSONAL_STORY_ARCHETYPES_48.filter((s) => s.worldScope === 'common').length,
      personalStoriesIsekai: PERSONAL_STORY_ARCHETYPES_48.filter((s) => s.worldScope === 'isekai').length,
      personalStoriesHunter: PERSONAL_STORY_ARCHETYPES_48.filter((s) => s.worldScope === 'hunter').length
    },
    duplicateIds,
    brokenReferences,
    missingThaiLabels
  };
}
