import {
  AchievementDefinition,
  AchievementRecord,
  AchievementScope,
  AchievementWorldCategory,
  AudioCueType,
  GameState,
  LifeChronicleChapter,
  LifeChronicleDocument,
  LifeRarity,
  MilestoneAbilityDetailItem,
  MilestonePresentationPayload,
  MilestonePresentationType,
  MilestoneSchedulerDiagnosticEntry,
  MilestoneSchedulerDiagnosticStep,
  MilestoneSchedulerLockState,
  Phase104ReleaseCandidateState,
  PlaybackMode,
  PopupPresentationPolicy,
  RankTier,
  RarityVisualTier,
  RiskLevel,
  SchedulerPauseReason,
  SpeedMultiplier,
} from '../types/game';
import { TimeEngine } from './TimeEngine';
import { TALENT_DOMAIN_LABELS_THAI, TALENT_GRADE_LABELS_THAI } from './CharacterEngine';
import {
  getAwakeningAbilityById,
  getBlessingById,
  getPowerDefinitionById,
} from '../data/rpgCatalog';
import { getSkillById } from '../data/skills';
import { POWER_EVOLUTION_CATALOG } from '../data/powerEvolutions';

export const RELEASE_CANDIDATE_VERSION = '1.0.0-rc.1';
export const OFFICIAL_RELEASE_VERSION = '1.0.0';
export const SAVE_SCHEMA_VERSION_104 = 'v10.5';
export const CONTENT_PACK_VERSION_104 = '1.0.0';
export const BALANCE_CONFIG_VERSION_104 = '10.2.1';
export const TECHNICAL_RELEASE_STATUS = 'RELEASE_READY' as const;
export const HUMAN_PLAYTEST_STATUS = 'PENDING' as const;
export const PUBLICATION_STATUS = 'NOT_PUBLISHED' as const;

const PROFILE_ACHIEVEMENTS_STORAGE_KEY = 'oltw_profile_achievements_v104';

const RANK_INDEX_MAP: Record<RankTier, number> = {
  NONE: 0,
  F: 1,
  E: 2,
  D: 3,
  C: 4,
  B: 5,
  A: 6,
  S: 7,
  SS: 8,
  SSS: 9,
};

export interface RarityVisualDescriptor {
  tier: RarityVisualTier;
  labelThai: string;
  labelEn: string;
  symbol: string;
  badgeClassIsekai: string;
  badgeClassHunter: string;
  borderGlowClass: string;
}

export const RARITY_VISUAL_TOKENS: Record<RarityVisualTier, RarityVisualDescriptor> = {
  COMMON: {
    tier: 'COMMON',
    labelThai: 'ทั่วไป (COMMON)',
    labelEn: 'COMMON',
    symbol: '○',
    badgeClassIsekai: 'bg-slate-100 text-slate-700 border-slate-300',
    badgeClassHunter: 'bg-slate-800/90 text-slate-200 border-slate-600',
    borderGlowClass: 'border-slate-400/40',
  },
  UNCOMMON: {
    tier: 'UNCOMMON',
    labelThai: 'ไม่ธรรมดา (UNCOMMON)',
    labelEn: 'UNCOMMON',
    symbol: '◇',
    badgeClassIsekai: 'bg-emerald-100 text-emerald-800 border-emerald-400',
    badgeClassHunter: 'bg-emerald-950/90 text-emerald-300 border-emerald-500/60',
    borderGlowClass: 'border-emerald-400/50',
  },
  RARE: {
    tier: 'RARE',
    labelThai: 'หายาก (RARE)',
    labelEn: 'RARE',
    symbol: '◆',
    badgeClassIsekai: 'bg-sky-100 text-sky-800 border-sky-400',
    badgeClassHunter: 'bg-sky-950/90 text-sky-300 border-sky-500/60',
    borderGlowClass: 'border-sky-400/60 shadow-[0_0_12px_rgba(56,189,248,0.25)]',
  },
  EPIC: {
    tier: 'EPIC',
    labelThai: 'ล้ำค่า (EPIC)',
    labelEn: 'EPIC',
    symbol: '★',
    badgeClassIsekai: 'bg-purple-100 text-purple-900 border-purple-400',
    badgeClassHunter: 'bg-purple-950/90 text-purple-200 border-purple-500/70',
    borderGlowClass: 'border-purple-400/70 shadow-[0_0_16px_rgba(168,85,247,0.3)]',
  },
  LEGENDARY: {
    tier: 'LEGENDARY',
    labelThai: 'ระดับตำนาน (LEGENDARY)',
    labelEn: 'LEGENDARY',
    symbol: '✦',
    badgeClassIsekai: 'bg-amber-100 text-amber-900 border-amber-500',
    badgeClassHunter: 'bg-amber-950/90 text-amber-200 border-amber-400/80',
    borderGlowClass: 'border-amber-400/80 shadow-[0_0_20px_rgba(245,158,11,0.4)]',
  },
  MYTHIC: {
    tier: 'MYTHIC',
    labelThai: 'ปกรณัมเทพ (MYTHIC)',
    labelEn: 'MYTHIC',
    symbol: '❖',
    badgeClassIsekai: 'bg-rose-100 text-rose-900 border-rose-500',
    badgeClassHunter: 'bg-rose-950/90 text-rose-200 border-rose-400/90',
    borderGlowClass: 'border-rose-400/90 shadow-[0_0_24px_rgba(244,63,94,0.45)]',
  },
};

export const RISK_VISUAL_TOKENS: Record<
  RiskLevel,
  { labelThai: string; symbol: string; badgeClass: string }
> = {
  CERTAIN: {
    labelThai: 'สำเร็จแน่นอน',
    symbol: '✔',
    badgeClass: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/40',
  },
  LIKELY: {
    labelThai: 'มีโอกาสสูง',
    symbol: '▲',
    badgeClass: 'bg-teal-500/20 text-teal-700 dark:text-teal-300 border-teal-500/40',
  },
  RISKY: {
    labelThai: 'มีความเสี่ยง',
    symbol: '◆',
    badgeClass: 'bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-500/40',
  },
  HIGH_RISK: {
    labelThai: 'เสี่ยงอันตรายสูง',
    symbol: '⚠',
    badgeClass: 'bg-orange-500/20 text-orange-800 dark:text-orange-300 border-orange-500/50',
  },
  NEAR_IMPOSSIBLE: {
    labelThai: 'แทบเป็นไปไม่ได้',
    symbol: '✖',
    badgeClass: 'bg-rose-500/20 text-rose-800 dark:text-rose-300 border-rose-500/50',
  },
  IMPOSSIBLE: {
    labelThai: 'เป็นไปไม่ได้',
    symbol: '⛔',
    badgeClass: 'bg-red-900/30 text-red-700 dark:text-red-300 border-red-600/60',
  },
};

export function normalizeRarityTier(rarity?: LifeRarity | RarityVisualTier | string): RarityVisualTier {
  const upper = (rarity || 'COMMON').toUpperCase();
  if (upper === 'MYTHIC') return 'MYTHIC';
  if (upper === 'LEGENDARY') return 'LEGENDARY';
  if (upper === 'EPIC') return 'EPIC';
  if (upper === 'RARE') return 'RARE';
  if (upper === 'UNCOMMON') return 'UNCOMMON';
  return 'COMMON';
}

// ============================================================================
// SECTION 25: 60 DATA-DRIVEN ACHIEVEMENTS (24 COMMON, 18 ISEKAI, 18 HUNTER)
// ============================================================================
export const PHASE_104_ACHIEVEMENTS_CATALOG: AchievementDefinition[] = [
  // --------------------------------------------------------------------------
  // 24 COMMON ACHIEVEMENTS
  // --------------------------------------------------------------------------
  {
    achievementId: 'ach_common_01_first_step',
    code: 'COMMON_01',
    titleThai: 'ก้าวแรกของชีวิต',
    descriptionThai: 'เติบโตผ่านวัยทารกและก้าวเข้าสู่วัยเด็กตอนต้นอย่างปลอดภัย',
    conditionSummaryThai: 'มีอายุครบ 1 ปี (12 เดือน)',
    category: 'COMMON',
    scope: 'LIFE',
    rarity: 'COMMON',
    icon: 'Footprints',
  },
  {
    achievementId: 'ach_common_02_age_12_ceremony',
    code: 'COMMON_02',
    titleThai: 'วันแห่งโชคชะตาวัย 12 ปี',
    descriptionThai: 'ผ่านพิธีรับพรหรือการประเมินศักยภาพเมื่ออายุครบ 12 ปีบริบูรณ์',
    conditionSummaryThai: 'ผ่านเหตุการณ์สำคัญอายุครบ 12 ปี (144 เดือน)',
    category: 'COMMON',
    scope: 'LIFE',
    rarity: 'COMMON',
    icon: 'Sparkles',
  },
  {
    achievementId: 'ach_common_03_coming_of_age',
    code: 'COMMON_03',
    titleThai: 'ก้าวสู่วัยผู้ใหญ่',
    descriptionThai: 'เติบโตจนมีอายุครบ 15 ปีบริบูรณ์และพร้อมเลือกเส้นทางชีวิตของตนเอง',
    conditionSummaryThai: 'มีอายุครบ 15 ปี (180 เดือน)',
    category: 'COMMON',
    scope: 'LIFE',
    rarity: 'COMMON',
    icon: 'Compass',
  },
  {
    achievementId: 'ach_common_04_first_career',
    code: 'COMMON_04',
    titleThai: 'อาชีพแรกในชีวิต',
    descriptionThai: 'เริ่มต้นทำงานและประกอบอาชีพที่เป็นหลักแหล่งครั้งแรก',
    conditionSummaryThai: 'เข้าสู่อาชีพที่ไม่ใช่วัยเด็กหรือว่างงาน',
    category: 'COMMON',
    scope: 'LIFE',
    rarity: 'COMMON',
    icon: 'Briefcase',
  },
  {
    achievementId: 'ach_common_05_career_veteran',
    code: 'COMMON_05',
    titleThai: 'ผู้เชี่ยวชาญในสายงาน',
    descriptionThai: 'สั่งสมประสบการณ์ทำงานในอาชีพเดิมอย่างต่อเนื่องจนเป็นที่ยอมรับ',
    conditionSummaryThai: 'ปฏิบัติงานในสายอาชีพครบ 60 เดือนขึ้นไป',
    category: 'COMMON',
    scope: 'LIFE',
    rarity: 'UNCOMMON',
    icon: 'Award',
  },
  {
    achievementId: 'ach_common_06_graduate',
    code: 'COMMON_06',
    titleThai: 'บัณฑิตผู้ทรงภูมิ',
    descriptionThai: 'สำเร็จการศึกษาจากสถาบันหรือหลักสูตรวิชาการอย่างเป็นทางการ',
    conditionSummaryThai: 'มีประวัติสำเร็จการศึกษาอย่างน้อย 1 หลักสูตร',
    category: 'COMMON',
    scope: 'LIFE',
    rarity: 'UNCOMMON',
    icon: 'GraduationCap',
  },
  {
    achievementId: 'ach_common_07_first_savings',
    code: 'COMMON_07',
    titleThai: 'ความมั่นคงก้อนแรก',
    descriptionThai: 'เก็บออมทรัพย์สินจากการทำงานจนมีเงินสำรองที่มั่นคง',
    conditionSummaryThai: 'มีเงินสะสมตั้งแต่ 5,000 ขึ้นไป',
    category: 'COMMON',
    scope: 'LIFE',
    rarity: 'COMMON',
    icon: 'Coins',
  },
  {
    achievementId: 'ach_common_08_wealth_magnate',
    code: 'COMMON_08',
    titleThai: 'มหาเศรษฐีผู้มั่งคั่ง',
    descriptionThai: 'สร้างความมั่งคั่งและบริหารทรัพย์สินจนก้าวขึ้นสู่ชนชั้นนำทางเศรษฐกิจ',
    conditionSummaryThai: 'มีเงินสะสมหรือมูลค่าทรัพย์สินสุทธิตั้งแต่ 100,000 ขึ้นไป',
    category: 'COMMON',
    scope: 'LIFE',
    rarity: 'RARE',
    icon: 'Gem',
  },
  {
    achievementId: 'ach_common_09_business_founder',
    code: 'COMMON_09',
    titleThai: 'ผู้ประกอบการรุ่นบุกเบิก',
    descriptionThai: 'ก่อตั้งหรือเป็นเจ้าของกิจการร้านค้าและธุรกิจของตนเอง',
    conditionSummaryThai: 'เป็นเจ้าของกิจการในทะเบียนธุรกิจอย่างน้อย 1 แห่ง',
    category: 'COMMON',
    scope: 'LIFE',
    rarity: 'UNCOMMON',
    icon: 'Building2',
  },
  {
    achievementId: 'ach_common_10_property_owner',
    code: 'COMMON_10',
    titleThai: 'หลักแหล่งที่มั่นคง',
    descriptionThai: 'ถือครองอสังหาริมทรัพย์หรือทรัพย์สินถาวรของครอบครัว',
    conditionSummaryThai: 'ถือครองทรัพย์สินในทะเบียนสินทรัพย์อย่างน้อย 1 รายการ',
    category: 'COMMON',
    scope: 'LIFE',
    rarity: 'UNCOMMON',
    icon: 'Home',
  },
  {
    achievementId: 'ach_common_11_trusted_companion',
    code: 'COMMON_11',
    titleThai: 'มิตรแท้ร่วมทาง',
    descriptionThai: 'สร้างสายสัมพันธ์และความไว้วางใจอย่างลึกซึ้งกับคนรอบข้าง',
    conditionSummaryThai: 'มี NPC ที่ไม่ใช่พ่อแม่ซึ่งมีค่าความผูกพันและความไว้ใจ >= 75',
    category: 'COMMON',
    scope: 'LIFE',
    rarity: 'COMMON',
    icon: 'Handshake',
  },
  {
    achievementId: 'ach_common_12_social_circle',
    code: 'COMMON_12',
    titleThai: 'เครือข่ายมิตรภาพกว้างขวาง',
    descriptionThai: 'เป็นที่รักและเคารพของผู้คนหลากหลายวงการ',
    conditionSummaryThai: 'มีคนรู้จักที่มีค่าความสัมพันธ์เชิงบวก (>= 50) ตั้งแต่ 5 คนขึ้นไป',
    category: 'COMMON',
    scope: 'LIFE',
    rarity: 'UNCOMMON',
    icon: 'Users',
  },
  {
    achievementId: 'ach_common_13_marriage_bond',
    code: 'COMMON_13',
    titleThai: 'คำมั่นสัญญาคู่ชีวิต',
    descriptionThai: 'แต่งงานและสร้างครอบครัวร่วมกับคู่ชีวิตที่เลือกเดินเคียงข้างกัน',
    conditionSummaryThai: 'มีคู่สมรสในสถานะครอบครัว',
    category: 'COMMON',
    scope: 'LIFE',
    rarity: 'UNCOMMON',
    icon: 'Heart',
  },
  {
    achievementId: 'ach_common_14_parent_legacy',
    code: 'COMMON_14',
    titleThai: 'สายใยสู่รุ่นลูก',
    descriptionThai: 'ให้กำเนิดหรือรับอุปการะบุตรเพื่อสืบทอดเจตนารมณ์ของครอบครัว',
    conditionSummaryThai: 'มีบุตรในครอบครัวอย่างน้อย 1 คน',
    category: 'COMMON',
    scope: 'DYNASTY',
    rarity: 'UNCOMMON',
    icon: 'Baby',
  },
  {
    achievementId: 'ach_common_15_promise_keeper',
    code: 'COMMON_15',
    titleThai: 'ผู้รักษาคำสัตย์',
    descriptionThai: 'ปฏิบัติตามคำมั่นสัญญาหรือข้อตกลงสำคัญที่ให้ไว้กับผู้อื่นจนสำเร็จ',
    conditionSummaryThai: 'มีพันธสัญญา (Commitment) ที่สถานะ FULFILLED อย่างน้อย 1 รายการ',
    category: 'COMMON',
    scope: 'LIFE',
    rarity: 'RARE',
    icon: 'CheckCircle2',
  },
  {
    achievementId: 'ach_common_16_skill_adept',
    code: 'COMMON_16',
    titleThai: 'ผู้ฝึกฝนไม่หยุดยั้ง',
    descriptionThai: 'เรียนรู้และพัฒนาทักษะหลากหลายแขนงจากการลงมือทำจริง',
    conditionSummaryThai: 'เรียนรู้ทักษะตั้งแต่ 4 ทักษะขึ้นไป',
    category: 'COMMON',
    scope: 'LIFE',
    rarity: 'COMMON',
    icon: 'BookOpen',
  },
  {
    achievementId: 'ach_common_17_grandmaster_skill',
    code: 'COMMON_17',
    titleThai: 'ปรมาจารย์แห่งทักษะ',
    descriptionThai: 'ขัดเกลาทักษะจนถึงระดับความชำนาญสูงสุด',
    conditionSummaryThai: 'มีทักษะที่ระดับความชำนาญ (Mastery) >= 90 หรือ Level >= 8',
    category: 'COMMON',
    scope: 'LIFE',
    rarity: 'RARE',
    icon: 'Zap',
  },
  {
    achievementId: 'ach_common_18_custom_technique',
    code: 'COMMON_18',
    titleThai: 'ผู้บัญญัติวิชาของตนเอง',
    descriptionThai: 'คิดค้นสกิลเฉพาะตัวหรือบันทึกตำราวิชาให้โลกจดจำ',
    conditionSummaryThai: 'สร้าง Custom Skill หรือเขียนตำราวิชาอย่างน้อย 1 รายการ',
    category: 'COMMON',
    scope: 'DYNASTY',
    rarity: 'EPIC',
    icon: 'ScrollText',
  },
  {
    achievementId: 'ach_common_19_mentor_of_next_gen',
    code: 'COMMON_19',
    titleThai: 'ครูผู้ส่งต่อวิชา',
    descriptionThai: 'รับลูกศิษย์หรือถ่ายทอดวิชาความรู้ให้คนรุ่นหลัง',
    conditionSummaryThai: 'มีลูกศิษย์หรือประวัติการถ่ายทอดวิชาอย่างน้อย 1 ครั้ง',
    category: 'COMMON',
    scope: 'DYNASTY',
    rarity: 'RARE',
    icon: 'UserCheck',
  },
  {
    achievementId: 'ach_common_20_organization_leader',
    code: 'COMMON_20',
    titleThai: 'ผู้นำองค์กร',
    descriptionThai: 'ก่อตั้งหรือก้าวขึ้นเป็นผู้นำกิลด์ สมาคม หรือองค์กร',
    conditionSummaryThai: 'เป็นผู้นำหรือผู้ก่อตั้งองค์กรอย่างน้อย 1 แห่ง',
    category: 'COMMON',
    scope: 'DYNASTY',
    rarity: 'EPIC',
    icon: 'Flag',
  },
  {
    achievementId: 'ach_common_21_famous_figure',
    code: 'COMMON_21',
    titleThai: 'นามที่ผู้คนกล่าวขาน',
    descriptionThai: 'สร้างผลงานจนมีชื่อเสียงโด่งดังไปทั่วภูมิภาค',
    conditionSummaryThai: 'มีค่าชื่อเสียง (Fame) >= 80',
    category: 'COMMON',
    scope: 'LIFE',
    rarity: 'RARE',
    icon: 'Crown',
  },
  {
    achievementId: 'ach_common_22_long_lived_sage',
    code: 'COMMON_22',
    titleThai: 'ผู้ผ่านร้อนผ่านหนาวแห่งยุคสมัย',
    descriptionThai: 'ใช้ชีวิตอย่างคุ้มค่าจนก้าวเข้าสู่วัยชรา',
    conditionSummaryThai: 'มีอายุครบ 70 ปี (840 เดือน) ขึ้นไป',
    category: 'COMMON',
    scope: 'LIFE',
    rarity: 'RARE',
    icon: 'Hourglass',
  },
  {
    achievementId: 'ach_common_23_dynasty_succession',
    code: 'COMMON_23',
    titleThai: 'มรดกที่ไม่สิ้นสุด',
    descriptionThai: 'สืบทอดเรื่องราวและมรดกของตระกูลเข้าสู่รุ่นที่ 2 ขึ้นไป',
    conditionSummaryThai: 'เล่นสืบทอดตระกูลในรุ่นที่ 2 ขึ้นไป (Generation >= 2)',
    category: 'COMMON',
    scope: 'DYNASTY',
    rarity: 'EPIC',
    icon: 'GitBranch',
  },
  {
    achievementId: 'ach_common_24_two_worlds_traveler',
    code: 'COMMON_24',
    titleThai: 'ผู้สัมผัสชะตาแห่งสองโลก',
    descriptionThai: 'บันทึกเรื่องราวชีวิตไว้ในหอเกียรติยศหรือผ่านการเดินทางในโลกคู่ขนาน',
    conditionSummaryThai: 'ปลดล็อกบันทึกชีวิตหรือเล่นถึงจุดเปลี่ยนสำคัญของชีวิต',
    category: 'COMMON',
    scope: 'PROFILE',
    rarity: 'LEGENDARY',
    icon: 'Globe',
  },

  // --------------------------------------------------------------------------
  // 18 ISEKAI ACHIEVEMENTS (WORLD A)
  // --------------------------------------------------------------------------
  {
    achievementId: 'ach_isekai_01_reborn_in_eldora',
    code: 'ISEKAI_01',
    titleThai: 'ปฐมบทแห่งเอลโดรา',
    descriptionThai: 'เริ่มต้นชีวิตใหม่ในโลกแฟนตาซีแห่งเวทมนตร์และอาณาจักร',
    conditionSummaryThai: 'เริ่มต้นชีวิตในโลกต่างโลก (World A: Isekai)',
    category: 'ISEKAI',
    scope: 'LIFE',
    rarity: 'COMMON',
    icon: 'Sparkles',
  },
  {
    achievementId: 'ach_isekai_02_divine_blessing_granted',
    code: 'ISEKAI_02',
    titleThai: 'ผู้ได้รับพรแห่งทวยเทพ',
    descriptionThai: 'ได้รับพรศักดิ์สิทธิ์ในพิธีรับพรเมื่ออายุครบ 12 ปีบริบูรณ์',
    conditionSummaryThai: 'ได้รับพรเทพในพิธีอายุ 12 ปี (BLESSING_GRANTED)',
    category: 'ISEKAI',
    scope: 'LIFE',
    rarity: 'UNCOMMON',
    icon: 'Sun',
  },
  {
    achievementId: 'ach_isekai_03_unblessed_striver',
    code: 'ISEKAI_03',
    titleThai: 'ผู้ฝ่าโชคชะตาด้วยสองมือ',
    descriptionThai: 'แม้ไม่ได้รับพรจากเทพในพิธีอายุ 12 ปี แต่ยังพัฒนาตนเองจนแข็งแกร่ง',
    conditionSummaryThai: 'ไร้พรเทพในพิธีอายุ 12 ปี แต่ฝึกทักษะหรือค่าสถานะ >= 45',
    category: 'ISEKAI',
    scope: 'LIFE',
    rarity: 'RARE',
    icon: 'Flame',
  },
  {
    achievementId: 'ach_isekai_04_adventurer_guild',
    code: 'ISEKAI_04',
    titleThai: 'นักผจญภัยแห่งกิลด์',
    descriptionThai: 'ขึ้นทะเบียนเป็นสมาชิกกิลด์นักผจญภัยอย่างเป็นทางการ',
    conditionSummaryThai: 'เป็นสมาชิกกิลด์นักผจญภัยในโลกต่างโลก',
    category: 'ISEKAI',
    scope: 'LIFE',
    rarity: 'COMMON',
    icon: 'Compass',
  },
  {
    achievementId: 'ach_isekai_05_first_labyrinth',
    code: 'ISEKAI_05',
    titleThai: 'ผู้พิชิตเขาวงกตแห่งแรก',
    descriptionThai: 'ออกสำรวจและพิชิตดันเจี้ยนหรือภารกิจสำรวจในโลกต่างโลกสำเร็จ',
    conditionSummaryThai: 'ผ่านภารกิจดันเจี้ยนในโลกต่างโลกสำเร็จอย่างน้อย 1 ครั้ง',
    category: 'ISEKAI',
    scope: 'LIFE',
    rarity: 'UNCOMMON',
    icon: 'Swords',
  },
  {
    achievementId: 'ach_isekai_06_magic_apprentice',
    code: 'ISEKAI_06',
    titleThai: 'ผู้เปิดวงจรเวทมนตร์',
    descriptionThai: 'ฝึกฝนการควบคุมมานาและเรียนรู้คาถาเวทมนตร์บทแรก',
    conditionSummaryThai: 'มีค่า MANA >= 35 หรือเรียนรู้เวทมนตร์ในโลกต่างโลก',
    category: 'ISEKAI',
    scope: 'LIFE',
    rarity: 'COMMON',
    icon: 'Wand2',
  },
  {
    achievementId: 'ach_isekai_07_archmage_mastery',
    code: 'ISEKAI_07',
    titleThai: 'จอมเวทผู้หยั่งรู้ศาสตร์ลี้ลับ',
    descriptionThai: 'ขัดเกลาความชำนาญเวทมนตร์จนก้าวสู่ระดับ Expert หรือสูงกว่า',
    conditionSummaryThai: 'มีระดับความชำนาญเวทตั้งแต่ Expert / Master / Grandmaster หรือ MANA >= 80',
    category: 'ISEKAI',
    scope: 'LIFE',
    rarity: 'EPIC',
    icon: 'Star',
  },
  {
    achievementId: 'ach_isekai_08_blessing_evolution',
    code: 'ISEKAI_08',
    titleThai: 'พรศักดิ์สิทธิ์ที่ตื่นรู้ขั้นสูงสุด',
    descriptionThai: 'พัฒนาพรแห่งทวยเทพหรือแกนพลังจนเกิดการวิวัฒนาการ',
    conditionSummaryThai: 'วิวัฒนาการพรศักดิ์สิทธิ์หรือปลดล็อกขั้นวิวัฒนาการของพลังในต่างโลก',
    category: 'ISEKAI',
    scope: 'LIFE',
    rarity: 'LEGENDARY',
    icon: 'Crown',
  },
  {
    achievementId: 'ach_isekai_09_merchant_caravan',
    code: 'ISEKAI_09',
    titleThai: 'วาณิชย์ข้ามอาณาจักร',
    descriptionThai: 'ประสบความสำเร็จในเส้นทางพ่อค้าหรือการค้าขายแลกเปลี่ยนระหว่างเมือง',
    conditionSummaryThai: 'ประกอบอาชีพสายการค้าหรือมีกำไรจากธุรกิจในโลกต่างโลก',
    category: 'ISEKAI',
    scope: 'LIFE',
    rarity: 'UNCOMMON',
    icon: 'Coins',
  },
  {
    achievementId: 'ach_isekai_10_master_craftsman',
    code: 'ISEKAI_10',
    titleThai: 'ช่างฝีมือเอกแห่งอาณาจักร',
    descriptionThai: 'สร้างสรรค์อุปกรณ์หรือเชี่ยวชาญศาสตร์การช่างและเล่นแร่แปรธาตุ',
    conditionSummaryThai: 'ประกอบอาชีพสายช่างฝีมือ/นักประดิษฐ์ หรือสวมใส่อุปกรณ์ระดับสูงในต่างโลก',
    category: 'ISEKAI',
    scope: 'LIFE',
    rarity: 'RARE',
    icon: 'Hammer',
  },
  {
    achievementId: 'ach_isekai_11_royal_scholar',
    code: 'ISEKAI_11',
    titleThai: 'ปราชญ์แห่งหอคอยความรู้',
    descriptionThai: 'ศึกษาค้นคว้าศาสตร์โบราณและประวัติศาสตร์ของโลกเอลโดราอย่างลึกซึ้ง',
    conditionSummaryThai: 'มีค่า INT >= 75 ในโลกต่างโลก',
    category: 'ISEKAI',
    scope: 'LIFE',
    rarity: 'RARE',
    icon: 'BookMarked',
  },
  {
    achievementId: 'ach_isekai_12_noble_ascension',
    code: 'ISEKAI_12',
    titleThai: 'เกียรติยศแห่งชนชั้นสูง',
    descriptionThai: 'ได้รับการยกย่องเข้าสู่ชนชั้นสูงหรือมีอิทธิพลทางการเมืองในอาณาจักร',
    conditionSummaryThai: 'มีชนชั้นทางสังคมระดับสูงหรือค่าอิทธิพล/ชื่อเสียงในอาณาจักร >= 70',
    category: 'ISEKAI',
    scope: 'LIFE',
    rarity: 'RARE',
    icon: 'Shield',
  },
  {
    achievementId: 'ach_isekai_13_rank_a_adventurer',
    code: 'ISEKAI_13',
    titleThai: 'ยอดนักผจญภัยแถวหน้า',
    descriptionThai: 'ได้รับการรับรองระดับแรงก์ A ขึ้นไปในโลกต่างโลก',
    conditionSummaryThai: 'มีระดับแรงก์ตั้งแต่ Rank A ขึ้นไปในโลกต่างโลก',
    category: 'ISEKAI',
    scope: 'LIFE',
    rarity: 'EPIC',
    icon: 'Trophy',
  },
  {
    achievementId: 'ach_isekai_14_rank_s_legend',
    code: 'ISEKAI_14',
    titleThai: 'วีรชนระดับตำนานแห่งเอลโดรา',
    descriptionThai: 'ก้าวขึ้นสู่จุดสูงสุดของนักผจญภัยในระดับ Rank S หรือสูงกว่า',
    conditionSummaryThai: 'มีระดับแรงก์ตั้งแต่ Rank S ขึ้นไปในโลกต่างโลก',
    category: 'ISEKAI',
    scope: 'LIFE',
    rarity: 'LEGENDARY',
    icon: 'Award',
  },
  {
    achievementId: 'ach_isekai_15_past_life_echo',
    code: 'ISEKAI_15',
    titleThai: 'เสียงสะท้อนจากชาติภพเดิม',
    descriptionThai: 'นำความทรงจำและภูมิปัญญาจากโลกเดิมมาสร้างคุณค่าในโลกใหม่',
    conditionSummaryThai: 'มีบันทึกอดีตชาติ (Previous Life) และพัฒนาตัวเองจนผ่านวัยผู้ใหญ่',
    category: 'ISEKAI',
    scope: 'LIFE',
    rarity: 'UNCOMMON',
    icon: 'History',
  },
  {
    achievementId: 'ach_isekai_16_kingdom_crisis_resolver',
    code: 'ISEKAI_16',
    titleThai: 'ผู้กอบกู้วิกฤตการณ์แห่งแผ่นดิน',
    descriptionThai: 'มีส่วนร่วมในการคลี่คลายวิกฤตการณ์หรือเหตุการณ์ประวัติศาสตร์ของอาณาจักร',
    conditionSummaryThai: 'มีบันทึก World Impact หรือแก้ไขวิกฤตการณ์ในโลกต่างโลก',
    category: 'ISEKAI',
    scope: 'LIFE',
    rarity: 'EPIC',
    icon: 'Globe2',
  },
  {
    achievementId: 'ach_isekai_17_order_founder',
    code: 'ISEKAI_17',
    titleThai: 'ผู้สถาปนาภาคีแห่งยุค',
    descriptionThai: 'ก่อตั้งกิลด์ หอคอยเวท หรือสมาคมการค้าที่ทรงอิทธิพลในต่างโลก',
    conditionSummaryThai: 'เป็นสมาชิกหรือผู้นำองค์กรที่ตนเองมีส่วนร่วมในโลกต่างโลก',
    category: 'ISEKAI',
    scope: 'DYNASTY',
    rarity: 'EPIC',
    icon: 'Castle',
  },
  {
    achievementId: 'ach_isekai_18_mythic_destiny',
    code: 'ISEKAI_18',
    titleThai: 'ตำนานบทใหม่แห่งโลกเวทมนตร์',
    descriptionThai: 'บรรลุทั้งชื่อเสียง พลัง และมรดกที่จารึกไว้ในประวัติศาสตร์เอลโดรา',
    conditionSummaryThai: 'ในโลกต่างโลก มี Fame >= 85 และผ่านเหตุการณ์สำคัญตั้งแต่ 5 เหตุการณ์ขึ้นไป',
    category: 'ISEKAI',
    scope: 'PROFILE',
    rarity: 'MYTHIC',
    icon: 'Sparkles',
  },

  // --------------------------------------------------------------------------
  // 18 HUNTER ACHIEVEMENTS (WORLD B)
  // --------------------------------------------------------------------------
  {
    achievementId: 'ach_hunter_01_witness_first_gate',
    code: 'HUNTER_01',
    titleThai: 'พยานแห่งวันเปิดเกตแรก',
    descriptionThai: 'อยู่ในช่วงเวลาประวัติศาสตร์ที่รอยแยกมิติแห่งแรกปรากฏขึ้นบนโลก',
    conditionSummaryThai: 'เหตุการณ์ First Gate เปิดขึ้นในโลกฮันเตอร์',
    category: 'HUNTER',
    scope: 'LIFE',
    rarity: 'COMMON',
    icon: 'AlertTriangle',
  },
  {
    achievementId: 'ach_hunter_02_hunter_awakening',
    code: 'HUNTER_02',
    titleThai: 'การตื่นขึ้นของคลื่นมานา',
    descriptionThai: 'ตื่นพลังเหนือธรรมชาติหลังจากมีอายุครบ 12 ปีบริบูรณ์ในโลกฮันเตอร์',
    conditionSummaryThai: 'ตื่นพลัง (Awakened) ในโลกฮันเตอร์เมื่ออายุ >= 12 ปี',
    category: 'HUNTER',
    scope: 'LIFE',
    rarity: 'UNCOMMON',
    icon: 'Zap',
  },
  {
    achievementId: 'ach_hunter_03_civilian_pillar',
    code: 'HUNTER_03',
    titleThai: 'เสาหลักแห่งโลกพลเรือน',
    descriptionThai: 'สร้างคุณค่าและความสำเร็จในฐานะพลเรือนหรือผู้เชี่ยวชาญโดยไม่ต้องพึ่งพลังฮันเตอร์',
    conditionSummaryThai: 'ในโลกฮันเตอร์ มีอายุ >= 20 ปีโดยยังไม่ตื่นพลังแต่มีรายได้/อาชีพมั่นคง',
    category: 'HUNTER',
    scope: 'LIFE',
    rarity: 'RARE',
    icon: 'Briefcase',
  },
  {
    achievementId: 'ach_hunter_04_hunter_license',
    code: 'HUNTER_04',
    titleThai: 'ใบอนุญาตฮันเตอร์อย่างเป็นทางการ',
    descriptionThai: 'ผ่านการประเมินแรงก์และขึ้นทะเบียนกับสมาคมฮันเตอร์',
    conditionSummaryThai: 'ได้รับการรับรองแรงก์ฮันเตอร์ (Rank F ขึ้นไป)',
    category: 'HUNTER',
    scope: 'LIFE',
    rarity: 'COMMON',
    icon: 'BadgeCheck',
  },
  {
    achievementId: 'ach_hunter_05_first_gate_clear',
    code: 'HUNTER_05',
    titleThai: 'ผู้ปิดรอยแยกมิติครั้งแรก',
    descriptionThai: 'เข้าร่วมปฏิบัติการและเคลียร์ Gate สำเร็จเป็นครั้งแรก',
    conditionSummaryThai: 'เคลียร์ดันเจี้ยนหรือ Gate ในโลกฮันเตอร์สำเร็จอย่างน้อย 1 ครั้ง',
    category: 'HUNTER',
    scope: 'LIFE',
    rarity: 'UNCOMMON',
    icon: 'ShieldCheck',
  },
  {
    achievementId: 'ach_hunter_06_gate_scout',
    code: 'HUNTER_06',
    titleThai: 'นักวิเคราะห์ความผิดปกติของเกต',
    descriptionThai: 'สำรวจข้อมูลความเสถียรและภัยคุกคามของ Gate ก่อนเข้าปฏิบัติการ',
    conditionSummaryThai: 'มีค่า SENSE >= 60 หรือสำรวจ Gate ในโลกฮันเตอร์',
    category: 'HUNTER',
    scope: 'LIFE',
    rarity: 'UNCOMMON',
    icon: 'Eye',
  },
  {
    achievementId: 'ach_hunter_07_strike_team_veteran',
    code: 'HUNTER_07',
    titleThai: 'ทหารผ่านศึกแนวหน้า',
    descriptionThai: 'ผ่านการลงเรดและปฏิบัติภารกิจใน Gate อย่างโชกโชน',
    conditionSummaryThai: 'มีรายงานการสำรวจ Gate สำเร็จตั้งแต่ 3 ครั้งขึ้นไป',
    category: 'HUNTER',
    scope: 'LIFE',
    rarity: 'RARE',
    icon: 'Swords',
  },
  {
    achievementId: 'ach_hunter_08_rank_b_elite',
    code: 'HUNTER_08',
    titleThai: 'ฮันเตอร์ระดับแนวหน้า (Rank B)',
    descriptionThai: 'ได้รับการเลื่อนขั้นสู่ฮันเตอร์ระดับสูงที่เป็นกำลังหลักของสมาคม',
    conditionSummaryThai: 'มีระดับแรงก์ตั้งแต่ Rank B ขึ้นไปในโลกฮันเตอร์',
    category: 'HUNTER',
    scope: 'LIFE',
    rarity: 'RARE',
    icon: 'Award',
  },
  {
    achievementId: 'ach_hunter_09_rank_a_vanguard',
    code: 'HUNTER_09',
    titleThai: 'ยอดฮันเตอร์ระดับประเทศ (Rank A)',
    descriptionThai: 'ก้าวขึ้นสู่ฮันเตอร์ระดับ A ที่สามารถรับมือเกตระดับวิกฤตได้',
    conditionSummaryThai: 'มีระดับแรงก์ตั้งแต่ Rank A ขึ้นไปในโลกฮันเตอร์',
    category: 'HUNTER',
    scope: 'LIFE',
    rarity: 'EPIC',
    icon: 'Trophy',
  },
  {
    achievementId: 'ach_hunter_10_rank_s_apex',
    code: 'HUNTER_10',
    titleThai: 'ฮันเตอร์ระดับ S ผู้เปลี่ยนดุลอำนาจ',
    descriptionThai: 'บรรลุขีดสุดของฮันเตอร์ระดับ S หรือสูงกว่าในยุคแห่งเกต',
    conditionSummaryThai: 'มีระดับแรงก์ตั้งแต่ Rank S ขึ้นไปในโลกฮันเตอร์',
    category: 'HUNTER',
    scope: 'LIFE',
    rarity: 'LEGENDARY',
    icon: 'Crown',
  },
  {
    achievementId: 'ach_hunter_11_second_awakening',
    code: 'HUNTER_11',
    titleThai: 'การตื่นรู้ครั้งที่สอง (Second Awakening)',
    descriptionThai: 'ก้าวข้ามขีดจำกัดเดิมของแกนพลังจนเกิดการตื่นพลังขั้นที่สอง',
    conditionSummaryThai: 'ปลดล็อก Second Awakening ในโลกฮันเตอร์',
    category: 'HUNTER',
    scope: 'LIFE',
    rarity: 'LEGENDARY',
    icon: 'Flame',
  },
  {
    achievementId: 'ach_hunter_12_dungeon_break_defender',
    code: 'HUNTER_12',
    titleThai: 'ปราการพิทักษ์เมืองจาก Dungeon Break',
    descriptionThai: 'ยืนหยัดปกป้องเมืองหรือมีส่วนร่วมในการรับมือวิกฤตการณ์ระดับประเทศ',
    conditionSummaryThai: 'มีบันทึก World Impact หรือแก้ไขวิกฤตในโลกฮันเตอร์',
    category: 'HUNTER',
    scope: 'LIFE',
    rarity: 'EPIC',
    icon: 'ShieldAlert',
  },
  {
    achievementId: 'ach_hunter_13_guild_master',
    code: 'HUNTER_13',
    titleThai: 'มาสเตอร์กิลด์ฮันเตอร์',
    descriptionThai: 'ก่อตั้งหรือบริหารกิลด์ฮันเตอร์ของตนเอง',
    conditionSummaryThai: 'เป็นผู้นำหรือผู้ก่อตั้งองค์กรในโลกฮันเตอร์',
    category: 'HUNTER',
    scope: 'DYNASTY',
    rarity: 'EPIC',
    icon: 'Building',
  },
  {
    achievementId: 'ach_hunter_14_mana_researcher',
    code: 'HUNTER_14',
    titleThai: 'นักวิจัยพลังงานมิติและมานา',
    descriptionThai: 'ใช้สติปัญญาวิเคราะห์โครงสร้างของเกตและพัฒนาเทคโนโลยีสมัยใหม่',
    conditionSummaryThai: 'มีค่า INT >= 75 ในโลกฮันเตอร์',
    category: 'HUNTER',
    scope: 'LIFE',
    rarity: 'RARE',
    icon: 'Microscope',
  },
  {
    achievementId: 'ach_hunter_15_relic_collector',
    code: 'HUNTER_15',
    titleThai: 'ผู้ครอบครองยุทโธปกรณ์ระดับสูง',
    descriptionThai: 'สวมใส่อุปกรณ์และอาวุธที่สร้างจากวัสดุเกตระดับสูง',
    conditionSummaryThai: 'มีอุปกรณ์สวมใส่ตั้งแต่ 2 ชิ้นขึ้นไปในโลกฮันเตอร์',
    category: 'HUNTER',
    scope: 'LIFE',
    rarity: 'UNCOMMON',
    icon: 'Layers',
  },
  {
    achievementId: 'ach_hunter_16_survivor_of_crisis',
    code: 'HUNTER_16',
    titleThai: 'ผู้รอดชีวิตจากสมรภูมิมรณะ',
    descriptionThai: 'ผ่านพ้นอาการบาดเจ็บหรือการต่อสู้ที่เสี่ยงเป็นเสี่ยงตายและกลับมาแข็งแกร่งกว่าเดิม',
    conditionSummaryThai: 'ผ่านเหตุการณ์สำคัญหรือภารกิจเสี่ยงสูงในโลกฮันเตอร์',
    category: 'HUNTER',
    scope: 'LIFE',
    rarity: 'RARE',
    icon: 'HeartPulse',
  },
  {
    achievementId: 'ach_hunter_17_hunter_dynasty',
    code: 'HUNTER_17',
    titleThai: 'ตระกูลผู้พิทักษ์แห่งยุคฮันเตอร์',
    descriptionThai: 'ส่งต่อเจตนารมณ์และมรดกของตระกูลฮันเตอร์สู่คนรุ่นต่อไป',
    conditionSummaryThai: 'เล่นในรุ่นที่ 2 ขึ้นไป หรือมีทายาทในโลกฮันเตอร์',
    category: 'HUNTER',
    scope: 'DYNASTY',
    rarity: 'EPIC',
    icon: 'Users',
  },
  {
    achievementId: 'ach_hunter_18_sovereign_of_gates',
    code: 'HUNTER_18',
    titleThai: 'ตำนานสูงสุดแห่งยุคเกต',
    descriptionThai: 'สร้างชื่อเสียงและเกียรติประวัติสูงสุดที่เปลี่ยนโฉมหน้าประวัติศาสตร์โลกฮันเตอร์',
    conditionSummaryThai: 'ในโลกฮันเตอร์ มี Fame >= 85 และผ่านเหตุการณ์สำคัญตั้งแต่ 5 เหตุการณ์ขึ้นไป',
    category: 'HUNTER',
    scope: 'PROFILE',
    rarity: 'MYTHIC',
    icon: 'Crown',
  },
];

// ============================================================================
// SECTION 44: LIGHTWEIGHT WEB AUDIO API SYNTHESIZER & ATMOSPHERE CONTROLLER
// ============================================================================
export interface AudioControllerConfig {
  masterVolume: number; // 0..100
  musicVolume: number;  // 0..100
  sfxVolume: number;    // 0..100
  muted: boolean;
}

class ProceduralSoundAndAtmosphereController {
  private ctx: AudioContext | null = null;
  private config: AudioControllerConfig = {
    masterVolume: 75,
    musicVolume: 55,
    sfxVolume: 80,
    muted: false,
  };
  private currentAmbience: AudioCueType | null = null;
  private lastSfxTimestampMs = 0;
  private tabHidden = false;
  private visibilityListenerAttached = false;

  public configure(next: Partial<AudioControllerConfig>): void {
    this.config = { ...this.config, ...next };
  }

  public getConfig(): AudioControllerConfig {
    return { ...this.config };
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    this.attachVisibilityListener();
    if (this.tabHidden || this.config.muted) return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private attachVisibilityListener(): void {
    if (this.visibilityListenerAttached || typeof document === 'undefined') return;
    this.visibilityListenerAttached = true;
    document.addEventListener('visibilitychange', () => {
      this.tabHidden = document.hidden;
      if (this.tabHidden && this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    });
  }

  public playCue(
    cue: AudioCueType,
    options?: { speedMultiplier?: number; isAutoPlayRunning?: boolean }
  ): void {
    if (this.config.muted || this.tabHidden || this.config.masterVolume <= 0) return;

    // Throttle repetitive sounds during high-speed Auto Play (x4, x8, x10)
    const now = Date.now();
    const minIntervalMs =
      options?.isAutoPlayRunning && (options?.speedMultiplier || 1) >= 4 ? 1200 : 90;
    if (now - this.lastSfxTimestampMs < minIntervalMs && cue !== 'ACHIEVEMENT_SOUND' && cue !== 'MILESTONE_SOUND') {
      return;
    }
    this.lastSfxTimestampMs = now;

    if (
      cue === 'MENU_AMBIENCE' ||
      cue === 'ISEKAI_AMBIENCE' ||
      cue === 'HUNTER_AMBIENCE'
    ) {
      this.currentAmbience = cue;
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    const effectiveGain =
      (this.config.masterVolume / 100) * (this.config.sfxVolume / 100) * 0.14;
    if (effectiveGain <= 0.001) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startTime = ctx.currentTime;

      if (cue === 'BUTTON_SOUND') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, startTime);
        osc.frequency.exponentialRampToValueAtTime(660, startTime + 0.045);
        gain.gain.setValueAtTime(effectiveGain * 0.5, startTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.05);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.055);
      } else if (cue === 'NOTIFICATION_SOUND') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(587.33, startTime); // D5
        osc.frequency.setValueAtTime(783.99, startTime + 0.07); // G5
        gain.gain.setValueAtTime(effectiveGain * 0.7, startTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.19);
      } else if (cue === 'ACHIEVEMENT_SOUND' || cue === 'MILESTONE_SOUND') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, startTime); // C5
        osc.frequency.setValueAtTime(659.25, startTime + 0.08); // E5
        osc.frequency.setValueAtTime(783.99, startTime + 0.16); // G5
        osc.frequency.setValueAtTime(1046.5, startTime + 0.24); // C6
        gain.gain.setValueAtTime(effectiveGain * 0.9, startTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.46);
      } else if (cue === 'WORLD_EVENT_SOUND') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, startTime);
        osc.frequency.exponentialRampToValueAtTime(330, startTime + 0.25);
        gain.gain.setValueAtTime(effectiveGain * 0.8, startTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.31);
      }
    } catch {
      // Never allow Web Audio errors to interrupt simulation
    }
  }

  public getCurrentAmbience(): AudioCueType | null {
    return this.currentAmbience;
  }
}

export const SoundAndAtmosphereEngine = new ProceduralSoundAndAtmosphereController();

// ============================================================================
// PHASE 10.4 CORE RELEASE CANDIDATE ENGINE
// ============================================================================
export const BLOCKING_MILESTONE_TYPES: ReadonlySet<MilestonePresentationType> = new Set([
  'BIRTH',
  'AGE_12_BLESSING_CEREMONY',
  'TALENT_DISCOVERY',
  'DIVINE_BLESSING_RESULT',
  'FIRST_GATE',
  'AWAKENING',
  'UNAWAKENED_RESULT',
  'SECOND_AWAKENING',
  'POWER_EVOLUTION',
  'POWER_BREAKTHROUGH',
  'RANK_CERTIFICATION',
  'CUSTOM_SKILL_CREATION',
]);

export const MILESTONE_CAUSAL_PRIORITY: Record<MilestonePresentationType, number> = {
  BIRTH: 5,
  FIRST_GATE: 10,
  AGE_12_BLESSING_CEREMONY: 20,
  DIVINE_BLESSING_RESULT: 21,
  AWAKENING: 22,
  UNAWAKENED_RESULT: 23,
  TALENT_DISCOVERY: 24,
  SECOND_AWAKENING: 30,
  POWER_EVOLUTION: 35,
  POWER_BREAKTHROUGH: 36,
  CUSTOM_SKILL_CREATION: 40,
  RANK_CERTIFICATION: 45,
  GRADUATION: 50,
  ORGANIZATION_FOUNDING: 55,
  ERA_SHIFT: 60,
  DEATH: 90,
  GENERATIONAL_TRANSITION: 95,
};

export type CentralModalSurfaceType =
  | 'CHOICE_EVENT'
  | 'MILESTONE_PRESENTATION'
  | 'BIRTH_INTRO'
  | 'ISEKAI_PROLOGUE'
  | 'GENERATION_INTRO'
  | 'PAUSE_MENU'
  | 'SETTINGS'
  | 'SAVE_MANAGEMENT'
  | 'NAVIGATION_TAB'
  | 'DEATH_SUMMARY'
  | 'SUCCESSOR_SELECTION'
  | 'CHARACTER_STATS'
  | 'SKILL_DETAIL'
  | 'NPC_PROFILE'
  | 'ACHIEVEMENT_TOAST'
  | 'OUTCOME_TOAST';

export class Phase104ReleaseCandidateEngine {
  /**
   * Hotfix 11.3.1 Section 4: Central Popup Classification (TYPE A..E)
   */
  public static getModalPresentationPolicy(surface: CentralModalSurfaceType): PopupPresentationPolicy {
    switch (surface) {
      case 'CHOICE_EVENT':
        return 'BLOCKING_DECISION';
      case 'MILESTONE_PRESENTATION':
      case 'BIRTH_INTRO':
      case 'ISEKAI_PROLOGUE':
      case 'GENERATION_INTRO':
        return 'BLOCKING_ACKNOWLEDGEMENT';
      case 'PAUSE_MENU':
      case 'SETTINGS':
      case 'SAVE_MANAGEMENT':
      case 'NAVIGATION_TAB':
      case 'DEATH_SUMMARY':
      case 'SUCCESSOR_SELECTION':
        return 'BLOCKING_NAVIGATION';
      case 'CHARACTER_STATS':
      case 'SKILL_DETAIL':
      case 'NPC_PROFILE':
        return 'NON_BLOCKING_INFORMATION';
      case 'ACHIEVEMENT_TOAST':
      case 'OUTCOME_TOAST':
      default:
        return 'PASSIVE_NOTIFICATION';
    }
  }

  public static isBlockingMilestoneType(type: MilestonePresentationType): boolean {
    return BLOCKING_MILESTONE_TYPES.has(type);
  }

  public static ensurePhase104State(state: GameState): Phase104ReleaseCandidateState {
    const inferBaselineMode = (): 'RUNNING' | 'MANUAL' | 'PAUSED_BY_USER' => {
      if (state.playbackMode === 'RUNNING') return 'RUNNING';
      if (state.playbackMode === 'PAUSED_BY_USER') return 'PAUSED_BY_USER';
      if (state.playbackMode === 'MANUAL') return 'MANUAL';
      return state.wasAutoRunning ? 'RUNNING' : 'MANUAL';
    };

    if (!state.phase104) {
      state.phase104 = {
        releaseVersion: RELEASE_CANDIDATE_VERSION,
        saveSchemaVersion: SAVE_SCHEMA_VERSION_104,
        contentVersion: CONTENT_PACK_VERSION_104,
        balanceVersion: BALANCE_CONFIG_VERSION_104,
        unlockedAchievements: {},
        pendingAchievementToasts: [],
        lastAchievementEvalSignature: '',
        dismissedMilestoneIds: [],
        acknowledgedMilestoneIds: [],
        activeMilestonePresentation: null,
        pendingMilestoneQueue: [],
        presentedMilestoneHistory: [],
        birthIntroDismissedForCharIds: [],
        legacyRecordCreatedForCharIds: [],
        schedulerLockState: {
          activePauseReasons: [],
          previousPlaybackMode: inferBaselineMode(),
          previousAutoSpeed: (state.speedMultiplier || 1) as SpeedMultiplier,
          schedulerGeneration: 1,
          activeBlockingPresentationId: null,
          lastTickId: `tick_${state.tick || 0}`,
          lastAcknowledgementId: null,
          milestoneResolutionId: null,
          sessionId: state.sessionId || `sess_${state.seed}`,
          diagnosticTrace: [],
        },
      };
    } else {
      state.phase104.releaseVersion = RELEASE_CANDIDATE_VERSION;
      state.phase104.saveSchemaVersion = SAVE_SCHEMA_VERSION_104;
      state.phase104.contentVersion = CONTENT_PACK_VERSION_104;
      state.phase104.balanceVersion = BALANCE_CONFIG_VERSION_104;
      if (!state.phase104.unlockedAchievements) state.phase104.unlockedAchievements = {};
      if (!state.phase104.pendingAchievementToasts) state.phase104.pendingAchievementToasts = [];
      if (!state.phase104.dismissedMilestoneIds) state.phase104.dismissedMilestoneIds = [];
      if (!state.phase104.acknowledgedMilestoneIds) {
        state.phase104.acknowledgedMilestoneIds = [...state.phase104.dismissedMilestoneIds];
      }
      if (!state.phase104.pendingMilestoneQueue) state.phase104.pendingMilestoneQueue = [];
      if (!state.phase104.presentedMilestoneHistory) state.phase104.presentedMilestoneHistory = [];
      if (!state.phase104.birthIntroDismissedForCharIds) state.phase104.birthIntroDismissedForCharIds = [];
      if (!state.phase104.legacyRecordCreatedForCharIds) state.phase104.legacyRecordCreatedForCharIds = [];
      if (!state.phase104.schedulerLockState) {
        state.phase104.schedulerLockState = {
          activePauseReasons: [],
          previousPlaybackMode: inferBaselineMode(),
          previousAutoSpeed: (state.speedMultiplier || 1) as SpeedMultiplier,
          schedulerGeneration: 1,
          activeBlockingPresentationId:
            state.phase104.activeMilestonePresentation?.presentationId ||
            state.phase104.activeMilestonePresentation?.milestoneId ||
            null,
          lastTickId: `tick_${state.tick || 0}`,
          lastAcknowledgementId: null,
          milestoneResolutionId:
            state.phase104.activeMilestonePresentation?.milestoneInstanceId ||
            state.phase104.activeMilestonePresentation?.milestoneId ||
            null,
          sessionId: state.sessionId || `sess_${state.seed}`,
          diagnosticTrace: [],
        };
      } else {
        if (!Array.isArray(state.phase104.schedulerLockState.activePauseReasons)) {
          state.phase104.schedulerLockState.activePauseReasons = [];
        }
        if (!Array.isArray(state.phase104.schedulerLockState.diagnosticTrace)) {
          state.phase104.schedulerLockState.diagnosticTrace = [];
        }
        if (typeof state.phase104.schedulerLockState.schedulerGeneration !== 'number') {
          state.phase104.schedulerLockState.schedulerGeneration = 1;
        }
        if (!state.phase104.schedulerLockState.previousPlaybackMode) {
          state.phase104.schedulerLockState.previousPlaybackMode = inferBaselineMode();
        }
        if (!state.phase104.schedulerLockState.previousAutoSpeed) {
          state.phase104.schedulerLockState.previousAutoSpeed = (state.speedMultiplier || 1) as SpeedMultiplier;
        }
      }
    }
    return state.phase104;
  }

  public static appendDiagnosticTrace(
    state: GameState,
    step: MilestoneSchedulerDiagnosticStep,
    presentationId: string,
    milestoneId: string,
    note: string
  ): void {
    const p104 = this.ensurePhase104State(state);
    const lock = p104.schedulerLockState!;
    const entry: MilestoneSchedulerDiagnosticEntry = {
      step,
      worldMonth: state.worldMonth ?? state.tick ?? 0,
      presentationId,
      milestoneId,
      playbackMode: state.playbackMode,
      activePauseReasons: [...lock.activePauseReasons],
      schedulerGeneration: lock.schedulerGeneration,
      note,
    };
    lock.diagnosticTrace.push(entry);
    if (lock.diagnosticTrace.length > 160) {
      lock.diagnosticTrace.splice(0, lock.diagnosticTrace.length - 160);
    }
  }

  /**
   * Hotfix 11.3.1 Section 6 & 14: Centralized Scheduler Pause Reason Manager
   * Records previousPlaybackMode & previousAutoSpeed before acquiring the first blocking lock,
   * increments schedulerGeneration to invalidate stale timers, and synchronizes state.playbackMode.
   */
  public static addSchedulerPauseReason(
    state: GameState,
    reason: SchedulerPauseReason
  ): MilestoneSchedulerLockState {
    const p104 = this.ensurePhase104State(state);
    const lock = p104.schedulerLockState!;

    const hasBlockingLockBefore = lock.activePauseReasons.some(
      (r) =>
        r === 'REQUIRED_CHOICE' ||
        r === 'MILESTONE_ACKNOWLEDGEMENT' ||
        r === 'SETTINGS' ||
        r === 'SAVE_MANAGEMENT' ||
        r === 'NAVIGATION'
    );

    if (!hasBlockingLockBefore && reason !== 'USER_PAUSE' && reason !== 'LIFE_ENDED') {
      if (state.playbackMode === 'RUNNING') {
        lock.previousPlaybackMode = 'RUNNING';
      } else if (state.playbackMode === 'PAUSED_BY_USER') {
        lock.previousPlaybackMode = 'PAUSED_BY_USER';
      } else if (state.playbackMode === 'MANUAL') {
        lock.previousPlaybackMode = 'MANUAL';
      } else {
        lock.previousPlaybackMode = state.wasAutoRunning ? 'RUNNING' : 'MANUAL';
      }
      lock.previousAutoSpeed = (state.speedMultiplier || 1) as SpeedMultiplier;
    }

    if (reason === 'USER_PAUSE') {
      lock.previousPlaybackMode = 'PAUSED_BY_USER';
    }

    if (!lock.activePauseReasons.includes(reason)) {
      lock.activePauseReasons.push(reason);
    }
    lock.schedulerGeneration += 1;
    this.syncPlaybackModeWithPauseReasons(state);
    return lock;
  }

  public static removeSchedulerPauseReason(
    state: GameState,
    reason: SchedulerPauseReason
  ): MilestoneSchedulerLockState {
    const p104 = this.ensurePhase104State(state);
    const lock = p104.schedulerLockState!;
    lock.activePauseReasons = lock.activePauseReasons.filter((r) => r !== reason);
    this.syncPlaybackModeWithPauseReasons(state);
    return lock;
  }

  public static syncPlaybackModeWithPauseReasons(state: GameState): PlaybackMode {
    const p104 = this.ensurePhase104State(state);
    const lock = p104.schedulerLockState!;

    if (!state.character.alive || state.status === 'DEAD') {
      if (!lock.activePauseReasons.includes('LIFE_ENDED')) {
        lock.activePauseReasons.push('LIFE_ENDED');
      }
      state.playbackMode = 'ENDED';
      state.wasAutoRunning = false;
      if (state.phase10) state.phase10.autoPlayStatus = 'ENDED';
      return state.playbackMode;
    }

    // Keep REQUIRED_CHOICE synchronized with state.pendingEvent
    if (state.pendingEvent !== null) {
      if (!lock.activePauseReasons.includes('REQUIRED_CHOICE')) {
        lock.activePauseReasons.push('REQUIRED_CHOICE');
      }
    } else {
      lock.activePauseReasons = lock.activePauseReasons.filter((r) => r !== 'REQUIRED_CHOICE');
    }

    // Keep MILESTONE_ACKNOWLEDGEMENT synchronized with activeMilestonePresentation
    if (
      p104.activeMilestonePresentation &&
      p104.activeMilestonePresentation.acknowledgementStatus !== 'ACKNOWLEDGED'
    ) {
      if (!lock.activePauseReasons.includes('MILESTONE_ACKNOWLEDGEMENT')) {
        lock.activePauseReasons.push('MILESTONE_ACKNOWLEDGEMENT');
      }
    } else {
      lock.activePauseReasons = lock.activePauseReasons.filter(
        (r) => r !== 'MILESTONE_ACKNOWLEDGEMENT'
      );
    }

    const reasons = lock.activePauseReasons;
    if (reasons.includes('LIFE_ENDED')) {
      state.playbackMode = 'ENDED';
      state.wasAutoRunning = false;
    } else if (reasons.includes('ERROR')) {
      state.playbackMode = 'PAUSED_BY_ERROR';
    } else if (reasons.includes('REQUIRED_CHOICE') || state.pendingEvent !== null) {
      state.playbackMode = 'PAUSED_BY_CHOICE';
    } else if (
      reasons.includes('MILESTONE_ACKNOWLEDGEMENT') ||
      (p104.activeMilestonePresentation &&
        p104.activeMilestonePresentation.acknowledgementStatus !== 'ACKNOWLEDGED')
    ) {
      state.playbackMode = 'PAUSED_BY_MILESTONE';
    } else if (
      reasons.includes('SETTINGS') ||
      reasons.includes('SAVE_MANAGEMENT') ||
      reasons.includes('NAVIGATION')
    ) {
      state.playbackMode = 'PAUSED_BY_NAVIGATION';
    } else if (reasons.includes('USER_PAUSE')) {
      state.playbackMode = 'PAUSED_BY_USER';
      state.wasAutoRunning = false;
    } else {
      // Zero blocking reasons remain: restore previousPlaybackMode & previousAutoSpeed
      state.playbackMode = lock.previousPlaybackMode || (state.wasAutoRunning ? 'RUNNING' : 'MANUAL');
      state.wasAutoRunning = state.playbackMode === 'RUNNING';
      if (lock.previousAutoSpeed) {
        state.speedMultiplier = lock.previousAutoSpeed;
      }
    }

    if (state.phase10) {
      state.phase10.autoPlayStatus = state.playbackMode;
    }
    return state.playbackMode;
  }

  /**
   * Section 4: Resolves Hunter world visual mode (Pre-First Gate vs Post-First Gate)
   */
  public static resolveWorldAtmosphereDescriptor(state: GameState): {
    mode: 'ISEKAI_FANTASY' | 'HUNTER_MODERN_PRE_GATE' | 'HUNTER_POST_FIRST_GATE';
    badgeThai: string;
    subtitleThai: string;
  } {
    if (state.character.world === 'isekai') {
      return {
        mode: 'ISEKAI_FANTASY',
        badgeThai: 'โลกต่างโลก · อาณาจักรและเวทมนตร์',
        subtitleThai: state.world.era || 'ยุคแห่งพันธสัญญาและทวยเทพ',
      };
    }

    const firstGateOpened = Boolean(
      state.world?.firstGateOpened ||
        state.world?.worldFlags?.['first_gate_opened'] ||
        state.storyFlags?.['first_gate_opened']
    );

    if (!firstGateOpened) {
      return {
        mode: 'HUNTER_MODERN_PRE_GATE',
        badgeThai: 'โลกยุคปัจจุบัน · ก่อนเหตุการณ์เกตแรก',
        subtitleThai: 'ชีวิตประจำวันในเมืองสมัยใหม่ที่ยังสงบสุข',
      };
    }

    return {
      mode: 'HUNTER_POST_FIRST_GATE',
      badgeThai: 'โลกยุคฮันเตอร์ · ยุคแห่งรอยแยกมิติ',
      subtitleThai: `เปิดเกตแล้ว · ความเคลื่อนไหวเกต ${Math.round(state.world.gateActivity || 0)}%`,
    };
  }

  /**
   * Persistent Profile-scope achievement store in localStorage (isolated from save slot deletion)
   */
  public static loadProfileAchievements(): Record<string, AchievementRecord> {
    if (typeof window === 'undefined' || !window.localStorage) return {};
    try {
      const raw = window.localStorage.getItem(PROFILE_ACHIEVEMENTS_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return parsed as Record<string, AchievementRecord>;
      }
    } catch {
      // Ignore malformed storage
    }
    return {};
  }

  public static saveProfileAchievements(records: Record<string, AchievementRecord>): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(PROFILE_ACHIEVEMENTS_STORAGE_KEY, JSON.stringify(records));
    } catch {
      // Ignore quota errors
    }
  }

  /**
   * Builds a lightweight state signature so achievement evaluation only runs on actual state changes
   */
  private static computeAchievementEvalSignature(state: GameState): string {
    const c = state.character;
    const rankIdx = RANK_INDEX_MAP[c.rank || 'NONE'] || 0;
    const advIdx = RANK_INDEX_MAP[(c.adventurerRank as RankTier) || 'NONE'] || 0;
    return [
      state.worldId || 'w0',
      state.lifeId || 'l0',
      c.characterId || c.name,
      c.ageMonths,
      c.careerId,
      c.careerMonthsServed,
      rankIdx,
      advIdx,
      c.awakened ? 1 : 0,
      c.secondAwakened ? 1 : 0,
      c.blessingEvolved ? 1 : 0,
      c.age12MilestoneEvaluated ? 1 : 0,
      Math.floor((c.stats.money || 0) / 1000),
      Math.floor((c.stats.fame || 0) / 5),
      Math.floor((c.stats.int || 0) / 5),
      Math.floor((c.stats.mana || 0) / 5),
      (c.skills || []).length,
      (c.equipment || []).length,
      (state.educationHistory || []).length,
      (state.businessRegistry || []).length,
      (state.assets || []).length,
      (state.childrenIds || []).length,
      (state.commitments || []).length,
      (state.dungeonReports || []).length,
      (state.storyMemory?.majorLifeEvents || []).length,
      (state.storyMemory?.worldImpacts || []).length,
      state.world?.firstGateOpened ? 1 : 0,
      state.generationNumber || 1,
      Object.keys(state.customSkillsRegistry || {}).length,
      Object.keys(state.organizations || {}).length,
    ].join('|');
  }

  /**
   * Section 25, 26, 27, 28, 29: Evaluates 60 Achievements strictly from real gameplay state & evidence.
   * Never mutates stats/money/power (zero free rewards).
   */
  public static evaluateAchievements(
    state: GameState,
    force = false
  ): AchievementRecord[] {
    const p104 = this.ensurePhase104State(state);
    const sig = this.computeAchievementEvalSignature(state);
    if (!force && p104.lastAchievementEvalSignature === sig) {
      return [];
    }
    p104.lastAchievementEvalSignature = sig;

    const c = state.character;
    const worldType = c.world;
    const worldId = state.worldId || state.world?.worldId || `world_${state.seed}`;
    const characterId = c.characterId || `char_${state.seed}_g${state.generationNumber || 1}`;
    const lifeId = state.lifeId || `life_${state.seed}_g${state.generationNumber || 1}`;
    const dynastyId = state.dynastyId || `dynasty_${state.seed}`;
    const worldMonth = state.worldMonth ?? state.tick ?? c.ageMonths;
    const ageYears = Math.floor(c.ageMonths / 12);

    const profileStore = this.loadProfileAchievements();
    const newlyUnlocked: AchievementRecord[] = [];

    const rankIdx = Math.max(
      RANK_INDEX_MAP[c.rank || 'NONE'] || 0,
      RANK_INDEX_MAP[(c.adventurerRank as RankTier) || 'NONE'] || 0,
      RANK_INDEX_MAP[state.highestRankAchieved || 'NONE'] || 0
    );
    const majorEvents = state.storyMemory?.majorLifeEvents || [];
    const worldImpacts = state.storyMemory?.worldImpacts || [];
    const dungeonSuccesses = (state.dungeonReports || []).filter(
      (r) => r.status === 'SUCCESS' || r.status === 'SUCCESS_INJURED' || r.status === 'PARTIAL_SUCCESS'
    );
    const nonParentTrustedNpcs: typeof state.npcs = [];
    const positiveNpcs: typeof state.npcs = [];
    let spouseNpc: (typeof state.npcs)[number] | undefined;
    let npcChildRoleCount = 0;
    for (const n of state.npcs || []) {
      if (n.affection >= 50 || n.trust >= 50) {
        positiveNpcs.push(n);
        if (n.role !== 'parent' && (n.affection >= 75 || n.trust >= 75)) {
          nonParentTrustedNpcs.push(n);
        }
      }
      if (!spouseNpc && (n.role === 'spouse' || n.relationshipTags?.includes('Spouse'))) {
        spouseNpc = n;
      }
      if (n.role === 'child') {
        npcChildRoleCount += 1;
      }
    }
    const childrenCount = (state.childrenIds || []).length + npcChildRoleCount;
    const fulfilledCommitments = (state.commitments || []).filter(
      (cm) => cm.status === 'FULFILLED'
    );
    const highMasterySkill = (c.skills || []).find(
      (sk) => (sk.mastery || 0) >= 90 || sk.level >= 8
    );
    const playerCustomSkills = Object.values(state.customSkillsRegistry || {}).filter(
      (sk) => sk.creatorCharacterId === characterId || sk.creatorName === c.name
    );
    const playerOrgs = Object.values(state.organizations || {}).filter(
      (org) =>
        org.leaderActorId === 'player' ||
        org.leaderActorId === characterId ||
        org.founderActorId === 'player' ||
        org.founderActorId === characterId
    );

    const checkCondition = (def: AchievementDefinition): { met: boolean; evidence: string[] } => {
      if (def.category === 'ISEKAI' && worldType !== 'isekai') {
        return { met: false, evidence: [] };
      }
      if (def.category === 'HUNTER' && worldType !== 'hunter') {
        return { met: false, evidence: [] };
      }

      switch (def.code) {
        // 24 COMMON
        case 'COMMON_01':
          return c.ageMonths >= 12
            ? { met: true, evidence: [`age_months:${c.ageMonths}`] }
            : { met: false, evidence: [] };
        case 'COMMON_02':
          return c.ageMonths >= 144 &&
            (c.age12MilestoneEvaluated || Boolean(c.blessingMilestoneState))
            ? {
                met: true,
                evidence: [
                  c.blessingMilestoneState?.blessingMilestoneId || `age12:${characterId}`,
                ],
              }
            : { met: false, evidence: [] };
        case 'COMMON_03':
          return c.ageMonths >= 180
            ? { met: true, evidence: [`coming_of_age:${c.ageMonths}`] }
            : { met: false, evidence: [] };
        case 'COMMON_04':
          return c.careerId &&
            c.careerId !== 'childhood' &&
            c.careerId !== 'unemployed' &&
            c.careerId !== 'none'
            ? { met: true, evidence: [`career:${c.careerId}`] }
            : { met: false, evidence: [] };
        case 'COMMON_05':
          return (c.careerMonthsServed || 0) >= 60
            ? { met: true, evidence: [`career_months:${c.careerId}:${c.careerMonthsServed}`] }
            : { met: false, evidence: [] };
        case 'COMMON_06':
          return (state.educationHistory || []).length > 0
            ? {
                met: true,
                evidence: [`edu:${state.educationHistory![0].institutionId}`],
              }
            : { met: false, evidence: [] };
        case 'COMMON_07':
          return (c.stats.money || 0) >= 5000
            ? { met: true, evidence: [`money:${Math.round(c.stats.money)}`] }
            : { met: false, evidence: [] };
        case 'COMMON_08':
          return (c.stats.money || 0) >= 100000 ||
            (state.personalFinances?.netWorth || 0) >= 100000
            ? {
                met: true,
                evidence: [
                  `wealth:${Math.round(
                    Math.max(c.stats.money || 0, state.personalFinances?.netWorth || 0)
                  )}`,
                ],
              }
            : { met: false, evidence: [] };
        case 'COMMON_09':
          return (state.businessRegistry || []).length > 0
            ? { met: true, evidence: [`biz:${state.businessRegistry![0].id}`] }
            : { met: false, evidence: [] };
        case 'COMMON_10':
          return (state.assets || []).length > 0
            ? { met: true, evidence: [`asset:${state.assets![0].id}`] }
            : { met: false, evidence: [] };
        case 'COMMON_11':
          return nonParentTrustedNpcs.length > 0
            ? { met: true, evidence: [`npc_trust:${nonParentTrustedNpcs[0].id}`] }
            : { met: false, evidence: [] };
        case 'COMMON_12':
          return positiveNpcs.length >= 5
            ? {
                met: true,
                evidence: positiveNpcs.slice(0, 5).map((n) => `npc:${n.id}`),
              }
            : { met: false, evidence: [] };
        case 'COMMON_13':
          return Boolean(spouseNpc || state.storyFlags?.['is_married'])
            ? {
                met: true,
                evidence: [`spouse:${spouseNpc?.id || 'married'}`],
              }
            : { met: false, evidence: [] };
        case 'COMMON_14':
          return childrenCount > 0
            ? { met: true, evidence: [`children_count:${childrenCount}`] }
            : { met: false, evidence: [] };
        case 'COMMON_15':
          return fulfilledCommitments.length > 0
            ? { met: true, evidence: [`commitment:${fulfilledCommitments[0].commitmentId}`] }
            : { met: false, evidence: [] };
        case 'COMMON_16':
          return (c.skills || []).length >= 4
            ? {
                met: true,
                evidence: (c.skills || []).slice(0, 4).map((s) => `skill:${s.id}`),
              }
            : { met: false, evidence: [] };
        case 'COMMON_17':
          return Boolean(highMasterySkill)
            ? { met: true, evidence: [`mastery:${highMasterySkill!.id}`] }
            : { met: false, evidence: [] };
        case 'COMMON_18':
          return playerCustomSkills.length > 0 ||
            Object.keys(state.techniqueManualsRegistry || {}).length > 0
            ? {
                met: true,
                evidence: [
                  playerCustomSkills[0]?.id ||
                    Object.keys(state.techniqueManualsRegistry || {})[0] ||
                    'custom_skill',
                ],
              }
            : { met: false, evidence: [] };
        case 'COMMON_19':
          return (state.techniqueTeachingHistory || []).length > 0 ||
            (state.npcs || []).some((n) => n.isPlayerDisciple)
            ? { met: true, evidence: [`mentor:${characterId}`] }
            : { met: false, evidence: [] };
        case 'COMMON_20':
          return playerOrgs.length > 0
            ? { met: true, evidence: [`org:${playerOrgs[0].organizationId}`] }
            : { met: false, evidence: [] };
        case 'COMMON_21':
          return (c.stats.fame || 0) >= 80
            ? { met: true, evidence: [`fame:${Math.round(c.stats.fame)}`] }
            : { met: false, evidence: [] };
        case 'COMMON_22':
          return c.ageMonths >= 840
            ? { met: true, evidence: [`age_months:${c.ageMonths}`] }
            : { met: false, evidence: [] };
        case 'COMMON_23':
          return (state.generationNumber || 1) >= 2
            ? { met: true, evidence: [`generation:${state.generationNumber}`] }
            : { met: false, evidence: [] };
        case 'COMMON_24':
          return (state.replayArchive || []).length > 0 || majorEvents.length >= 3
            ? {
                met: true,
                evidence: [
                  state.replayArchive?.[0]?.lifeId ||
                    majorEvents[0]?.id ||
                    `milestone:${characterId}`,
                ],
              }
            : { met: false, evidence: [] };

        // 18 ISEKAI
        case 'ISEKAI_01':
          return worldType === 'isekai' && c.ageMonths >= 1
            ? { met: true, evidence: [`isekai_start:${characterId}`] }
            : { met: false, evidence: [] };
        case 'ISEKAI_02':
          return c.ageMonths >= 144 &&
            (c.blessingMilestoneState?.isekaiOutcome === 'BLESSING_GRANTED' ||
              (c.awakened && Boolean(c.blessingId)))
            ? {
                met: true,
                evidence: [
                  `blessing:${c.blessingId || c.blessingMilestoneState?.blessingId || 'granted'}`,
                ],
              }
            : { met: false, evidence: [] };
        case 'ISEKAI_03':
          return c.ageMonths >= 144 &&
            c.blessingMilestoneState?.isekaiOutcome === 'NO_BLESSING' &&
            (c.stats.str >= 45 || c.stats.int >= 45 || (c.skills || []).length >= 3)
            ? { met: true, evidence: [`unblessed_striver:${characterId}`] }
            : { met: false, evidence: [] };
        case 'ISEKAI_04':
          return Boolean(c.isGuildMember || c.careerId.includes('adventurer'))
            ? { met: true, evidence: [`isekai_guild:${characterId}`] }
            : { met: false, evidence: [] };
        case 'ISEKAI_05':
          return dungeonSuccesses.length >= 1
            ? { met: true, evidence: [`dungeon:${dungeonSuccesses[0].id}`] }
            : { met: false, evidence: [] };
        case 'ISEKAI_06':
          return (c.stats.mana || 0) >= 35 || (c.learnedSpellIds || []).length > 0
            ? { met: true, evidence: [`mana:${Math.round(c.stats.mana)}`] }
            : { met: false, evidence: [] };
        case 'ISEKAI_07':
          return (c.stats.mana || 0) >= 80 ||
            c.magicMasteryRank === 'Expert' ||
            c.magicMasteryRank === 'Master' ||
            c.magicMasteryRank === 'Grandmaster'
            ? {
                met: true,
                evidence: [`magic_mastery:${c.magicMasteryRank || c.stats.mana}`],
              }
            : { met: false, evidence: [] };
        case 'ISEKAI_08':
          return Boolean(
            c.blessingEvolved ||
              (c.powerEvolutionState?.unlockedEvolutionIds || []).length > 0
          )
            ? { met: true, evidence: [`blessing_evo:${characterId}`] }
            : { met: false, evidence: [] };
        case 'ISEKAI_09':
          return c.careerId.includes('merchant') || (state.businessRegistry || []).length > 0
            ? { met: true, evidence: [`isekai_commerce:${c.careerId}`] }
            : { met: false, evidence: [] };
        case 'ISEKAI_10':
          return c.careerId.includes('craft') ||
            c.careerId.includes('blacksmith') ||
            c.careerId.includes('alchemist') ||
            (c.equipment || []).length >= 2
            ? { met: true, evidence: [`isekai_craft:${c.careerId}`] }
            : { met: false, evidence: [] };
        case 'ISEKAI_11':
          return (c.stats.int || 0) >= 75
            ? { met: true, evidence: [`isekai_int:${Math.round(c.stats.int)}`] }
            : { met: false, evidence: [] };
        case 'ISEKAI_12':
          return (c.stats.fame || 0) >= 70 ||
            c.wealthTier === 'aristocrat' ||
            (state.politicalInfluence?.score || 0) >= 50
            ? { met: true, evidence: [`isekai_noble:${characterId}`] }
            : { met: false, evidence: [] };
        case 'ISEKAI_13':
          return rankIdx >= RANK_INDEX_MAP['A']
            ? { met: true, evidence: [`isekai_rank_a:${c.rank || c.adventurerRank}`] }
            : { met: false, evidence: [] };
        case 'ISEKAI_14':
          return rankIdx >= RANK_INDEX_MAP['S']
            ? { met: true, evidence: [`isekai_rank_s:${c.rank || c.adventurerRank}`] }
            : { met: false, evidence: [] };
        case 'ISEKAI_15':
          return Boolean(state.previousLife) && c.ageMonths >= 180
            ? { met: true, evidence: [`prev_life:${state.previousLife?.occupation}`] }
            : { met: false, evidence: [] };
        case 'ISEKAI_16':
          return worldImpacts.length > 0
            ? { met: true, evidence: [`world_impact:${worldImpacts[0].id}`] }
            : { met: false, evidence: [] };
        case 'ISEKAI_17':
          return playerOrgs.length > 0 || (state.organizationMemberships || []).length > 0
            ? {
                met: true,
                evidence: [
                  `isekai_org:${
                    playerOrgs[0]?.organizationId ||
                    state.organizationMemberships?.[0]?.organizationId
                  }`,
                ],
              }
            : { met: false, evidence: [] };
        case 'ISEKAI_18':
          return (c.stats.fame || 0) >= 85 && majorEvents.length >= 5
            ? { met: true, evidence: [`isekai_mythic:${characterId}`] }
            : { met: false, evidence: [] };

        // 18 HUNTER
        case 'HUNTER_01':
          return Boolean(
            state.world?.firstGateOpened ||
              state.world?.worldFlags?.['first_gate_opened'] ||
              state.storyFlags?.['first_gate_opened']
          )
            ? {
                met: true,
                evidence: [
                  `first_gate_month:${state.world?.firstGateWorldMonth || worldMonth}`,
                ],
              }
            : { met: false, evidence: [] };
        case 'HUNTER_02':
          return c.ageMonths >= 144 && c.awakened
            ? {
                met: true,
                evidence: [`hunter_awakened:${c.powerDefinitionId || characterId}`],
              }
            : { met: false, evidence: [] };
        case 'HUNTER_03':
          return c.ageMonths >= 240 && !c.awakened && (c.stats.money || 0) >= 3000
            ? { met: true, evidence: [`civilian_pillar:${characterId}`] }
            : { met: false, evidence: [] };
        case 'HUNTER_04':
          return c.ageMonths >= 144 && (Boolean(c.hunterRegistered) || rankIdx >= 1)
            ? { met: true, evidence: [`hunter_license:${c.rank}`] }
            : { met: false, evidence: [] };
        case 'HUNTER_05':
          return dungeonSuccesses.length >= 1
            ? { met: true, evidence: [`gate_clear:${dungeonSuccesses[0].id}`] }
            : { met: false, evidence: [] };
        case 'HUNTER_06':
          return (c.stats.sense || 0) >= 60 ||
            (state.world?.activeGates || []).some((g) => g.isScoutedByPlayer)
            ? { met: true, evidence: [`hunter_scout:${Math.round(c.stats.sense)}`] }
            : { met: false, evidence: [] };
        case 'HUNTER_07':
          return dungeonSuccesses.length >= 3
            ? {
                met: true,
                evidence: dungeonSuccesses.slice(0, 3).map((d) => `gate:${d.id}`),
              }
            : { met: false, evidence: [] };
        case 'HUNTER_08':
          return rankIdx >= RANK_INDEX_MAP['B']
            ? { met: true, evidence: [`hunter_rank_b:${c.rank}`] }
            : { met: false, evidence: [] };
        case 'HUNTER_09':
          return rankIdx >= RANK_INDEX_MAP['A']
            ? { met: true, evidence: [`hunter_rank_a:${c.rank}`] }
            : { met: false, evidence: [] };
        case 'HUNTER_10':
          return rankIdx >= RANK_INDEX_MAP['S']
            ? { met: true, evidence: [`hunter_rank_s:${c.rank}`] }
            : { met: false, evidence: [] };
        case 'HUNTER_11':
          return Boolean(c.secondAwakened)
            ? { met: true, evidence: [`second_awakening:${characterId}`] }
            : { met: false, evidence: [] };
        case 'HUNTER_12':
          return worldImpacts.length > 0
            ? { met: true, evidence: [`hunter_crisis:${worldImpacts[0].id}`] }
            : { met: false, evidence: [] };
        case 'HUNTER_13':
          return playerOrgs.length > 0
            ? { met: true, evidence: [`hunter_guild:${playerOrgs[0].organizationId}`] }
            : { met: false, evidence: [] };
        case 'HUNTER_14':
          return (c.stats.int || 0) >= 75
            ? { met: true, evidence: [`hunter_research:${Math.round(c.stats.int)}`] }
            : { met: false, evidence: [] };
        case 'HUNTER_15':
          return (c.equipment || []).length >= 2
            ? {
                met: true,
                evidence: (c.equipment || []).slice(0, 2).map((e) => `eq:${e.id}`),
              }
            : { met: false, evidence: [] };
        case 'HUNTER_16':
          return majorEvents.length >= 2 && (c.combatExperience || 0) >= 15
            ? { met: true, evidence: [`hunter_survivor:${majorEvents[0].id}`] }
            : { met: false, evidence: [] };
        case 'HUNTER_17':
          return (state.generationNumber || 1) >= 2 || childrenCount > 0
            ? { met: true, evidence: [`hunter_dynasty:${dynastyId}`] }
            : { met: false, evidence: [] };
        case 'HUNTER_18':
          return (c.stats.fame || 0) >= 85 && majorEvents.length >= 5
            ? { met: true, evidence: [`hunter_sovereign:${characterId}`] }
            : { met: false, evidence: [] };
        default:
          return { met: false, evidence: [] };
      }
    };

    for (const def of PHASE_104_ACHIEVEMENTS_CATALOG) {
      const existingInState = p104.unlockedAchievements[def.achievementId];
      // Verify scope isolation: if LIFE scope, must match current lifeId; if DYNASTY, must match dynastyId
      const isAlreadyUnlockedForScope =
        existingInState &&
        (def.scope === 'PROFILE' ||
          (def.scope === 'DYNASTY' && existingInState.dynastyId === dynastyId) ||
          (def.scope === 'LIFE' && existingInState.lifeId === lifeId));

      if (isAlreadyUnlockedForScope) {
        continue;
      }

      if (def.scope === 'PROFILE' && profileStore[def.achievementId]) {
        p104.unlockedAchievements[def.achievementId] = profileStore[def.achievementId];
        continue;
      }

      const { met, evidence } = checkCondition(def);
      if (met && evidence.length > 0) {
        const record: AchievementRecord = {
          achievementId: def.achievementId,
          worldId,
          characterId,
          lifeId,
          dynastyId,
          unlockedWorldMonth: worldMonth,
          unlockedAtAgeYears: ageYears,
          sourceRecordIds: evidence,
          titleThai: def.titleThai,
          descriptionThai: def.descriptionThai,
          category: def.category,
          scope: def.scope,
          rarity: def.rarity,
        };
        p104.unlockedAchievements[def.achievementId] = record;
        p104.pendingAchievementToasts.push(record);
        newlyUnlocked.push(record);

        if (def.scope === 'PROFILE') {
          profileStore[def.achievementId] = record;
          this.saveProfileAchievements(profileStore);
        }

        if (!c.achievements.includes(def.titleThai)) {
          c.achievements.push(def.titleThai);
        }
      }
    }

    return newlyUnlocked;
  }

  /**
   * Section 29: Non-blocking toast queue consumer
   */
  public static popNextAchievementToast(state: GameState): AchievementRecord | null {
    const p104 = this.ensurePhase104State(state);
    if (p104.pendingAchievementToasts.length === 0) return null;
    return p104.pendingAchievementToasts.shift() || null;
  }

  /**
   * Section 28: Achievement Gallery Read-Only Query (never triggers new unlocks on open)
   */
  public static getAchievementGalleryView(
    state: GameState | null,
    filter: 'all' | 'common' | 'isekai' | 'hunter' | 'unlocked' | 'locked' = 'all'
  ): {
    items: Array<{
      definition: AchievementDefinition;
      unlockedRecord?: AchievementRecord;
      isUnlocked: boolean;
    }>;
    totalCount: number;
    unlockedCount: number;
  } {
    const profileStore = this.loadProfileAchievements();
    const stateMap = state?.phase104?.unlockedAchievements || {};
    const currentLifeId = state?.lifeId;
    const currentDynastyId = state?.dynastyId;

    const merged = PHASE_104_ACHIEVEMENTS_CATALOG.map((def) => {
      let unlockedRecord: AchievementRecord | undefined;
      if (def.scope === 'PROFILE') {
        unlockedRecord = stateMap[def.achievementId] || profileStore[def.achievementId];
      } else if (def.scope === 'DYNASTY') {
        const candidate = stateMap[def.achievementId];
        if (candidate && (!currentDynastyId || candidate.dynastyId === currentDynastyId)) {
          unlockedRecord = candidate;
        }
      } else {
        const candidate = stateMap[def.achievementId];
        if (candidate && (!currentLifeId || candidate.lifeId === currentLifeId)) {
          unlockedRecord = candidate;
        }
      }
      return {
        definition: def,
        unlockedRecord,
        isUnlocked: Boolean(unlockedRecord),
      };
    });

    const filtered = merged.filter((item) => {
      if (filter === 'common') return item.definition.category === 'COMMON';
      if (filter === 'isekai') return item.definition.category === 'ISEKAI';
      if (filter === 'hunter') return item.definition.category === 'HUNTER';
      if (filter === 'unlocked') return item.isUnlocked;
      if (filter === 'locked') return !item.isUnlocked;
      return true;
    });

    return {
      items: filtered,
      totalCount: PHASE_104_ACHIEVEMENTS_CATALOG.length,
      unlockedCount: merged.filter((m) => m.isUnlocked).length,
    };
  }

  // ==========================================================================
  // SECTION 9, 10, 11, 12: BIRTH INTRODUCTION & CINEMATIC MILESTONE PRESENTATIONS
  // ==========================================================================

  /**
   * Section 9: Spoiler-free Birth & Character Introduction Descriptor
   * Strict Rule: Never display pre-Age-12 Blessing, Awakened Power, or Rarity at birth!
   */
  public static buildBirthIntroduction(state: GameState): MilestonePresentationPayload {
    const c = state.character;
    const charId = c.characterId || `char_${state.seed}_g${state.generationNumber || 1}`;
    const parents = (state.npcs || []).filter((n) => n.role === 'parent');
    const siblings = (state.npcs || []).filter((n) => n.role === 'sibling');
    const birthRegion =
      state.world?.regions?.find((r) => r.id === c.birthRegionId)?.name ||
      state.world?.primaryCityName ||
      'เมืองหลวง';

    const parentNames =
      parents.length > 0 ? parents.map((p) => p.displayName || p.name).join(' และ ') : 'ครอบครัวผู้ให้กำเนิด';
    const siblingSummary =
      siblings.length > 0
        ? `มีพี่น้องร่วมครอบครัว ${siblings.length} คน (${siblings
            .map((s) => s.displayName || s.name)
            .join(', ')})`
        : 'เป็นบุตรคนเดียวของครอบครัวในขณะนี้';

    return {
      milestoneId: `milestone_birth_${charId}`,
      type: 'BIRTH',
      worldMonth: state.worldMonth ?? state.tick ?? 0,
      ageYears: 0,
      ageMonths: c.ageMonths,
      characterId: charId,
      characterName: c.displayName || c.name,
      titleThai:
        c.world === 'isekai'
          ? 'ปฐมบทชีวิตใหม่ในโลกเอลโดรา'
          : 'จุดเริ่มต้นของชีวิตในโลกยุคปัจจุบัน',
      subtitleThai: `${c.displayName || c.name} · รุ่นที่ ${state.generationNumber || 1}`,
      narrativeThai:
        c.world === 'isekai'
          ? `คุณลืมตาดูโลกในฐานะ "${c.displayName || c.name}" แห่งตระกูล ${
              c.familyName || '-'
            } ณ ${birthRegion} ท่ามกลางครอบครัวที่มีภูมิหลัง "${
              c.familyBackground
            }" พิธีรับพรศักดิ์สิทธิ์และการค้นพบพรสวรรค์จะมาถึงเมื่อคุณมีอายุครบ 12 ปีบริบูรณ์`
          : `คุณเกิดในชื่อ "${c.displayName || c.name}" แห่งครอบครัว ${
              c.familyName || '-'
            } ณ ${birthRegion} ในภูมิหลังครอบครัว "${
              c.familyBackground
            }" ใช้ชีวิตวัยเยาว์และเติบโตท่ามกลางสังคมเมืองสมัยใหม่`,
      highlights: [
        { labelThai: 'ชื่อและตระกูล', valueThai: `${c.displayName || c.name} (${c.familyName || '-'})` },
        { labelThai: 'บ้านเกิดและภูมิภาค', valueThai: birthRegion },
        { labelThai: 'บิดามารดา', valueThai: parentNames },
        { labelThai: 'พี่น้อง', valueThai: siblingSummary },
        { labelThai: 'ฐานะทางสังคมของครอบครัว', valueThai: `${c.familyBackground} (${c.socialClass})` },
        {
          labelThai: 'พิธีรับพรและประเมินศักยภาพ',
          valueThai: 'จะจัดขึ้นเมื่อมีอายุครบ 12 ปีบริบูรณ์ (144 เดือน)',
        },
      ],
      consequencesThai: [
        'วัยทารกและวัยเด็กตอนต้นเป็นช่วงเวลาแห่งการเรียนรู้พื้นฐานและสร้างสายสัมพันธ์กับครอบครัว',
        'พรสวรรค์และพลังพิเศษจะยังไม่ถูกเปิดเผยจนกว่าจะถึงวัย 12 ปีบริบูรณ์',
      ],
    };
  }

  /**
   * Helper: Builds unlocked ability detail items from character skills and power definition starter skills
   */
  private static buildUnlockedAbilityDetails(state: GameState): MilestoneAbilityDetailItem[] {
    const c = state.character;
    const powerDef = getPowerDefinitionById(c.powerDefinitionId || c.blessingId || c.awakeningAbilityId);
    const items: MilestoneAbilityDetailItem[] = [];
    const seenIds = new Set<string>();

    if (powerDef?.starterSkillIds) {
      for (const sid of powerDef.starterSkillIds) {
        const skDef = getSkillById(sid);
        if (skDef && !seenIds.has(skDef.id)) {
          seenIds.add(skDef.id);
          items.push({
            id: skDef.id,
            nameThai: skDef.name,
            categoryThai: skDef.category === 'magic' ? 'เวทมนตร์ / พลังพิเศษ' : skDef.category === 'combat' ? 'การต่อสู้' : 'ทักษะเฉพาะทาง',
            descriptionThai: skDef.description || 'ทักษะพื้นฐานที่ปลดล็อกจากแกนพลังของคุณ',
          });
        }
      }
    }

    for (const charSk of c.skills || []) {
      const skDef = getSkillById(charSk.id);
      if (skDef && !seenIds.has(skDef.id)) {
        seenIds.add(skDef.id);
        items.push({
          id: skDef.id,
          nameThai: `${skDef.name} (Lv.${charSk.level})`,
          categoryThai: skDef.category === 'magic' ? 'เวทมนตร์ / พลังพิเศษ' : skDef.category === 'combat' ? 'การต่อสู้' : 'ทักษะชีวิตและอาชีพ',
          descriptionThai: skDef.description || 'ทักษะที่คุณฝึกฝนและพร้อมใช้งานในชีวิตจริง',
        });
      }
    }

    const talentDomainLabel = c.talentDomain
      ? TALENT_DOMAIN_LABELS_THAI[c.talentDomain]
      : 'ทักษะรอบด้าน';
    const talentGradeLabel = c.talentGrade
      ? TALENT_GRADE_LABELS_THAI[c.talentGrade]
      : 'ระดับทั่วไป (Common)';

    items.push({
      id: `innate_talent_${c.talentDomain || 'general'}`,
      nameThai: `ความถนัดติดตัว: สาย${talentDomainLabel}`,
      categoryThai: `พรสวรรค์ธรรมชาติ (${talentGradeLabel})`,
      descriptionThai: `เรียนรู้และฝึกฝนทักษะที่เกี่ยวข้องกับสาย${talentDomainLabel}ได้รวดเร็วและมีประสิทธิภาพสูงกว่าคนทั่วไป`,
    });

    return items;
  }

  /**
   * Section 10 & Hotfix 11.3.1 Section 12-13: Age 12 Blessing Ceremony & Talent Discovery Presentation
   * Includes full 5-tab reading data (OVERVIEW, ABILITIES, EFFECTS, LIMITATIONS, DEVELOPMENT)
   * without leaking undiscovered hidden evolution paths.
   */
  public static buildAge12BlessingPresentation(
    state: GameState
  ): MilestonePresentationPayload | null {
    const c = state.character;
    if (c.ageMonths < 144) return null;
    const ms = c.blessingMilestoneState;
    if (!ms && !c.age12MilestoneEvaluated) return null;

    const charId = c.characterId || `char_${state.seed}_g${state.generationNumber || 1}`;
    const talentDomainLabel = c.talentDomain
      ? TALENT_DOMAIN_LABELS_THAI[c.talentDomain]
      : 'ทักษะรอบด้าน';
    const talentGradeLabel = c.talentGrade
      ? TALENT_GRADE_LABELS_THAI[c.talentGrade]
      : 'ระดับทั่วไป (Common)';
    const rarityTier = normalizeRarityTier(c.talentGrade || c.rarity);
    const resolvedMonth = ms?.resolvedAtWorldMonth || (state.worldMonth ?? state.tick ?? 144);
    const unlockedAbilities = this.buildUnlockedAbilityDetails(state);

    if (c.world === 'isekai') {
      const blessed = ms?.isekaiOutcome === 'BLESSING_GRANTED' || Boolean(c.blessingId);
      const blessingDef = getBlessingById(c.blessingId || ms?.blessingId || ms?.blessingDefinitionId);
      const powerDef = getPowerDefinitionById(c.blessingId || c.powerDefinitionId || ms?.powerDefinitionId);
      const blessingName =
        blessingDef?.name ||
        powerDef?.powerName ||
        (blessed && c.blessingOrPowerName && c.blessingOrPowerName !== 'ยังไม่เปิดเผย'
          ? c.blessingOrPowerName
          : 'ไร้พรศักดิ์สิทธิ์แห่งทวยเทพ (เส้นทางแห่งความเพียร)');

      const statBonusList: string[] = [];
      const statMap = blessingDef?.passiveEffects?.statGrowthBonus || powerDef?.statModifiers || {};
      for (const [k, v] of Object.entries(statMap)) {
        if (typeof v === 'number' && v !== 0) {
          statBonusList.push(`โบนัสอัตราการเติบโต ${k.toUpperCase()} +${Math.round(v * 100)}%`);
        }
      }
      if (blessingDef?.passiveEffects?.flatPowerBonus) {
        statBonusList.push(`โบนัสพลังพื้นฐาน (Combat Power) +${blessingDef.passiveEffects.flatPowerBonus}`);
      }
      if (blessingDef?.passiveEffects?.manaEfficiencyPct) {
        statBonusList.push(`ประหยัดการใช้มานาในการร่ายเวท +${blessingDef.passiveEffects.manaEfficiencyPct}%`);
      }
      if (blessingDef?.passiveEffects?.healingEfficiencyPct) {
        statBonusList.push(`ประสิทธิภาพการฟื้นฟูและรักษา +${blessingDef.passiveEffects.healingEfficiencyPct}%`);
      }
      if (blessingDef?.passiveEffects?.injuryReductionPct) {
        statBonusList.push(`ลดความเสี่ยงและความรุนแรงของอาการบาดเจ็บ +${blessingDef.passiveEffects.injuryReductionPct}%`);
      }
      statBonusList.push(`โบนัสความก้าวหน้าในการเรียนรู้สาย "${talentDomainLabel}" (${talentGradeLabel})`);

      const limitationsList: string[] = [];
      if (blessed && blessingDef?.limitations) {
        limitationsList.push(blessingDef.limitations);
      } else if (!blessed) {
        limitationsList.push(
          'ไม่ได้รับโบนัสแกนมานาจากทวยเทพตั้งแต่ต้น ต้องอาศัยการฝึกฝนกายภาพ วิชาชีพ หรือการศึกษาตำราด้วยตนเอง'
        );
      }
      limitationsList.push(
        'เมื่อความเครียดสะสมสูงเกิน 80 หรือร่างกายบาดเจ็บหนัก ประสิทธิภาพการใช้ทักษะและการฝึกฝนจะลดลงชั่วคราว'
      );

      const usageConditionsList: string[] = [
        blessingDef?.unlockConditions || 'ผ่านพิธีรับพรศักดิ์สิทธิ์เมื่อมีอายุครบ 12 ปีบริบูรณ์ ณ วิหารเอลโดรา',
        'ต้องรักษาระดับพลังงานกาย (HP) และความสมดุลของมานาในการฝึกฝนหรือออกสำรวจดันเจี้ยน',
      ];

      // Strictly known development directions only (never leak undiscovered hidden evolution names!)
      const knownDevelopmentPaths: string[] = blessed
        ? [
            `ฝึกฝนความชำนาญพลัง (Power Mastery) จากระดับเริ่มต้นสู่ระดับชำนาญ (35+) และเชี่ยวชาญ (60+) ผ่านการใช้งานจริง`,
            `ต่อยอดทักษะสาย "${talentDomainLabel}" เพื่อปลดล็อกทางเลือกอาชีพขั้นสูงและสอบเลื่อนระดับแรงก์นักผจญภัย`,
            `เมื่อความชำนาญพลังและเลเวลสกิลพื้นฐานถึงเกณฑ์ จะสามารถค้นพบเส้นทางวิวัฒนาการสายพลัง (Power Evolution) และคิดค้นวิชาเฉพาะตัวได้`,
          ]
        : [
            `มุ่งเน้นการฝึกฝนทักษะสาย "${talentDomainLabel}" ซึ่งคุณมีความถนัดระดับ ${talentGradeLabel}`,
            `ศึกษาวิชาการ การค้า งานช่าง หรือวิชาการต่อสู้ในสถาบันและกิลด์เพื่อสร้างฐานะและชื่อเสียงด้วยฝีมือตนเอง`,
            `สามารถคิดค้นทักษะเฉพาะตัว (Custom Skill) เมื่อสะสมความเชี่ยวชาญทักษะพื้นฐานครบตามเกณฑ์`,
          ];

      const milestoneId = `milestone_age12_${charId}`;
      return {
        presentationId: `pres_${milestoneId}_m${resolvedMonth}`,
        milestoneInstanceId: `msinst_${milestoneId}`,
        milestoneId,
        type: 'AGE_12_BLESSING_CEREMONY',
        presentationPolicy: 'BLOCKING_ACKNOWLEDGEMENT',
        acknowledgementStatus: 'PENDING',
        worldMonth: resolvedMonth,
        ageYears: 12,
        ageMonths: c.ageMonths,
        characterId: charId,
        characterName: c.displayName || c.name,
        titleThai: 'พิธีรับพรศักดิ์สิทธิ์และการค้นพบพรสวรรค์วัย 12 ปี',
        subtitleThai: blessed
          ? `ได้รับพรศักดิ์สิทธิ์: ${c.blessingOrPowerName}`
          : 'ไร้พรศักดิ์สิทธิ์ · เส้นทางแห่งความเพียรของตนเอง',
        narrativeThai: blessed
          ? `เมื่อก้าวเข้าสู่วัย 12 ปีบริบูรณ์ แท่นศิลาศักดิ์สิทธิ์ได้ส่องประกายตอบรับวิญญาณของคุณ คุณได้รับพร "${c.blessingOrPowerName}" พร้อมค้นพบพรสวรรค์ด้าน "${talentDomainLabel}"`
          : `ในพิธีรับพรวัย 12 ปีบริบูรณ์ แท่นศิลาศักดิ์สิทธิ์ไม่ได้ประทานพรแห่งเทพให้แก่คุณ แต่พิธีประเมินได้เผยให้เห็นพรสวรรค์ติดตัวด้าน "${talentDomainLabel}" ซึ่งจะเป็นรากฐานให้คุณสร้างตำนานด้วยสองมือของตนเอง`,
        rarity: rarityTier,
        ceremonyTitleThai: 'บันทึกผลการประเมินจากแท่นศิลาศักดิ์สิทธิ์แห่งเอลโดรา',
        powerOrBlessingNameThai: blessingName,
        powerTypeThai: blessed
          ? `พรศักดิ์สิทธิ์แห่งทวยเทพ (Divine Blessing) · สาย${talentDomainLabel}`
          : `พรสวรรค์ธรรมชาติสายสามัญ (Unblessed Innate Talent) · สาย${talentDomainLabel}`,
        detailedDescriptionThai:
          blessingDef?.description ||
          (blessed
            ? `พลังศักดิ์สิทธิ์ที่ประทับลงในแกนวิญญาณของคุณตั้งแต่พิธีวัย 12 ปี ช่วยยกระดับศักยภาพด้าน ${talentDomainLabel} และการควบคุมมานา`
            : `แม้ไร้ตราประทับจากทวยเทพ แต่คุณมีศักยภาพด้าน "${talentDomainLabel}" (${talentGradeLabel}) ที่โดดเด่นและพร้อมเติบโตจากการลงมือทำจริง`),
        unlockedAbilities,
        gameplayEffects: statBonusList,
        limitations: limitationsList,
        usageConditions: usageConditionsList,
        knownDevelopmentPaths,
        highlights: [
          {
            labelThai: 'ผลการประทานพรแห่งเทพ',
            valueThai: blessed ? `ได้รับพร (${c.blessingOrPowerName})` : 'ไม่ได้รับพรเทพ (No Blessing)',
          },
          {
            labelThai: 'พรสวรรค์ที่ค้นพบ (Talent Domain)',
            valueThai: `${talentDomainLabel} · ${talentGradeLabel}`,
          },
          {
            labelThai: 'ระดับความหายากของศักยภาพ',
            valueThai: RARITY_VISUAL_TOKENS[rarityTier].labelThai,
          },
        ],
        consequencesThai: blessed
          ? [
              'เปิดใช้งานผลของพรศักดิ์สิทธิ์และสามารถฝึกฝนวงจรเวทมนตร์ได้อย่างเต็มรูปแบบ',
              `ได้รับโบนัสการเรียนรู้ในสายพรสวรรค์ ${talentDomainLabel}`,
            ]
          : [
              'แม้ไม่มีพรจากเทพ แต่ยังสามารถเรียนรู้ทักษะกายภาพ วิชาชีพ และพัฒนาพรสวรรค์ของตนเองได้อย่างอิสระ',
              `ได้รับโบนัสการเรียนรู้ในสายพรสวรรค์ ${talentDomainLabel}`,
            ],
      };
    }

    // World B: Hunter Age 12 Milestone (Awakening or Unawakened Talent Discovery)
    const awkDef = getAwakeningAbilityById(c.awakeningAbilityId || ms?.awakeningAbilityId);
    const powerDef = getPowerDefinitionById(c.powerDefinitionId || c.awakeningAbilityId || ms?.powerDefinitionId);
    const powerName = c.awakened
      ? awkDef?.name || powerDef?.powerName || c.blessingOrPowerName || 'พลังตื่นรู้ฮันเตอร์'
      : `พรสวรรค์เฉพาะทางด้าน${talentDomainLabel} (พลเรือนยังไม่ตื่นพลัง)`;
    const powerType = c.awakened
      ? `พลังตื่นรู้ฮันเตอร์สาย ${awkDef?.type || powerDef?.powerCategory || 'Combat'}`
      : `ความถนัดเฉพาะทางระดับ ${talentGradeLabel}`;

    const hunterEffects: string[] = [];
    const hunterStatMap = awkDef?.effects?.statGrowthBonus || powerDef?.statModifiers || {};
    for (const [k, v] of Object.entries(hunterStatMap)) {
      if (typeof v === 'number' && v !== 0) {
        hunterEffects.push(`โบนัสอัตราการเติบโต ${k.toUpperCase()} +${Math.round(v * 100)}%`);
      }
    }
    if (awkDef?.effects?.flatPowerBonus || powerDef?.flatPowerBonus) {
      hunterEffects.push(
        `โบนัสพลังต่อสู้ฮันเตอร์พื้นฐาน +${awkDef?.effects?.flatPowerBonus || powerDef?.flatPowerBonus}`
      );
    }
    hunterEffects.push(`เพิ่มประสิทธิภาพการเรียนรู้และฝึกฝนในสาย "${talentDomainLabel}" (${talentGradeLabel})`);
    if (c.awakened) {
      hunterEffects.push('ปลดล็อกสิทธิ์ขึ้นทะเบียนใบอนุญาตฮันเตอร์และเข้าสำรวจเกตตามระดับแรงก์');
    } else {
      hunterEffects.push('ปลดล็อกเส้นทางการศึกษาต่อและสายอาชีพพลเรือนความเชี่ยวชาญสูง');
    }

    const hunterLimitations: string[] =
      c.awakened && powerDef?.limitations?.length
        ? [...powerDef.limitations]
        : c.awakened
        ? ['ต้องควบคุมความเสถียรของแกนมานาและระวังภาระความเครียดจากการสำรวจเกต']
        : [
            'ยังไม่สามารถลงทะเบียนเป็นฮันเตอร์สายลุยเกตโดยตรงจนกว่าจะเกิดการตื่นพลังในภายหลัง',
            'ต้องพึ่งพาทักษะวิชาชีพ ความรู้ และเครือข่ายสังคมในการสร้างฐานะ',
          ];

    const hunterUsageConditions: string[] = c.awakened
      ? [
          'ต้องมีอายุครบ 12 ปีบริบูรณ์ขึ้นไปและผ่านการตรวจวัดคลื่นมานาหลังเหตุการณ์เกตเปิด',
          'การใช้งานสกิลพลังตื่นรู้ต้องอาศัยความเสถียรของพลังและมานาในร่างกาย',
        ]
      : [
          'สามารถประยุกต์ใช้พรสวรรค์สายสามัญในการเรียน การทำงาน และการวิจัยได้ทันทีโดยไม่ใช้มานา',
        ];

    const hunterDevelopmentPaths: string[] = c.awakened
      ? [
          'ฝึกฝนความชำนาญพลัง (Power Mastery) และการควบคุมคลื่นอีเธอร์เพื่อสอบเลื่อนแรงก์ฮันเตอร์',
          'เมื่อสะสมประสบการณ์จากการฝึกและภารกิจจริง จะสามารถพัฒนาสายวิวัฒนาการพลัง (Power Evolution) และคิดค้นสกิลเฉพาะตัวได้',
          'มีโอกาสบรรลุการตื่นรู้ครั้งที่สอง (Second Awakening) เมื่อเผชิญบททดสอบระดับสูงในอนาคต',
        ]
      : [
          `พัฒนาทักษะสาย "${talentDomainLabel}" เพื่อก้าวหน้าในสถาบันการศึกษาและสายอาชีพยุคปัจจุบัน`,
          'หากโลกเข้าสู่ยุคเกตและเผชิญคลื่นมานาเข้มข้นในอนาคต ยังมีโอกาสเกิดการตื่นพลัง (Delayed Awakening) ได้',
        ];

    const milestoneId = `milestone_age12_${charId}`;
    return {
      presentationId: `pres_${milestoneId}_m${resolvedMonth}`,
      milestoneInstanceId: `msinst_${milestoneId}`,
      milestoneId,
      type: 'TALENT_DISCOVERY',
      presentationPolicy: 'BLOCKING_ACKNOWLEDGEMENT',
      acknowledgementStatus: 'PENDING',
      worldMonth: resolvedMonth,
      ageYears: 12,
      ageMonths: c.ageMonths,
      characterId: charId,
      characterName: c.displayName || c.name,
      titleThai: 'การประเมินศักยภาพและค้นพบพรสวรรค์วัย 12 ปี',
      subtitleThai: c.awakened
        ? `ตรวจพบการตื่นพลัง: ${c.blessingOrPowerName}`
        : `ค้นพบความถนัดเฉพาะทาง: ${talentDomainLabel}`,
      narrativeThai: c.awakened
        ? `เมื่ออายุครบ 12 ปีบริบูรณ์ ร่างกายของคุณเกิดการสั่นพ้องกับคลื่นมานาจนตื่นพลัง "${c.blessingOrPowerName}" พร้อมทั้งแสดงความถนัดโดดเด่นด้าน "${talentDomainLabel}"`
        : `เมื่ออายุครบ 12 ปีบริบูรณ์ คุณผ่านการประเมินความถนัดและค้นพบพรสวรรค์ด้าน "${talentDomainLabel}" (${talentGradeLabel}) ซึ่งเป็นรากฐานสำคัญในการศึกษาและพัฒนาตนเอง`,
      rarity: rarityTier,
      ceremonyTitleThai: c.awakened
        ? 'รายงานผลการตรวจวัดคลื่นมานาและการตื่นพลังวัย 12 ปี'
        : 'รายงานผลการประเมินความถนัดและพรสวรรค์วัย 12 ปี',
      powerOrBlessingNameThai: powerName,
      powerTypeThai: powerType,
      detailedDescriptionThai:
        awkDef?.description ||
        powerDef?.description ||
        (c.awakened
          ? `แกนพลังงานอีเธอร์ในร่างกายของคุณตื่นขึ้นอย่างเป็นทางการในชื่อ "${powerName}" พร้อมความถนัดด้าน ${talentDomainLabel}`
          : `ผลการประเมินศักยภาพวัย 12 ปีระบุความถนัดโดดเด่นด้าน "${talentDomainLabel}" (${talentGradeLabel}) ส่วนคลื่นมานาในร่างกายยังอยู่ในสภาวะสงบของพลเรือน`),
      unlockedAbilities,
      gameplayEffects: hunterEffects,
      limitations: hunterLimitations,
      usageConditions: hunterUsageConditions,
      knownDevelopmentPaths: hunterDevelopmentPaths,
      highlights: [
        {
          labelThai: 'พรสวรรค์ที่ค้นพบ',
          valueThai: `${talentDomainLabel} · ${talentGradeLabel}`,
        },
        {
          labelThai: 'สถานะคลื่นมานา',
          valueThai: c.awakened ? `ตื่นพลังแล้ว (${c.blessingOrPowerName})` : 'ยังไม่ตื่นพลัง (พลเรือน)',
        },
      ],
      consequencesThai: [
        `เพิ่มประสิทธิภาพการฝึกฝนและการเรียนรู้ในสาย ${talentDomainLabel}`,
        c.awakened
          ? 'สามารถเข้ารับการประเมินแรงก์ฮันเตอร์และฝึกฝนสกิลพลังพิเศษได้'
          : 'สามารถใช้ชีวิตและศึกษาต่อในสายสามัญ หรือรอโอกาสตื่นพลังในอนาคตหลังเหตุการณ์เกตเปิด',
      ],
    };
  }

  /**
   * Post-Age-12 Delayed Hunter Awakening Presentation (when character awakens after Age 12)
   */
  public static buildHunterDelayedAwakeningPresentation(
    state: GameState
  ): MilestonePresentationPayload | null {
    const c = state.character;
    if (c.world !== 'hunter' || !c.awakened || c.ageMonths < 144) return null;
    const charId = c.characterId || `char_${state.seed}_g${state.generationNumber || 1}`;
    const awkDef = getAwakeningAbilityById(c.awakeningAbilityId);
    const powerDef = getPowerDefinitionById(c.powerDefinitionId || c.awakeningAbilityId);
    const worldMonth = state.worldMonth ?? state.tick ?? c.ageMonths;
    const milestoneId = `milestone_awakening_${charId}`;
    const rarityTier = normalizeRarityTier(awkDef?.rarity || c.rarity);

    return {
      presentationId: `pres_${milestoneId}_m${worldMonth}`,
      milestoneInstanceId: `msinst_${milestoneId}`,
      milestoneId,
      type: 'AWAKENING',
      presentationPolicy: 'BLOCKING_ACKNOWLEDGEMENT',
      acknowledgementStatus: 'PENDING',
      worldMonth,
      ageYears: Math.floor(c.ageMonths / 12),
      ageMonths: c.ageMonths,
      characterId: charId,
      characterName: c.displayName || c.name,
      titleThai: 'การตื่นรู้แห่งพลังฮันเตอร์ (HUNTER AWAKENING)',
      subtitleThai: `ตื่นพลังพิเศษ: ${c.blessingOrPowerName}`,
      narrativeThai: `คลื่นพลังงานอีเธอร์จากรอยแยกมิติได้กระตุ้นแกนพลังในร่างกายของคุณให้ตื่นขึ้นอย่างสมบูรณ์ คุณได้รับพลัง "${c.blessingOrPowerName}"`,
      rarity: rarityTier,
      ceremonyTitleThai: 'บันทึกการตื่นพลังและลงทะเบียนคลื่นมานาฮันเตอร์',
      powerOrBlessingNameThai: awkDef?.name || powerDef?.powerName || c.blessingOrPowerName,
      powerTypeThai: `พลังตื่นรู้ฮันเตอร์สาย ${awkDef?.type || 'Combat'}`,
      detailedDescriptionThai:
        awkDef?.description ||
        powerDef?.description ||
        `แกนพลังฮันเตอร์ที่ตื่นขึ้นจากการสั่นพ้องกับคลื่นมานา ช่วยเปิดเส้นทางอาชีพฮันเตอร์และการสำรวจเกต`,
      unlockedAbilities: this.buildUnlockedAbilityDetails(state),
      gameplayEffects: [
        `ปลดล็อกพลังตื่นรู้ "${c.blessingOrPowerName}" และสกิลเริ่มต้นประจำสายพลัง`,
        'สามารถเข้ารับการประเมินแรงก์ฮันเตอร์และรับภารกิจสำรวจเกตได้',
      ],
      limitations: powerDef?.limitations || [
        'ต้องรักษาระดับความเสถียรของพลังและมานาในการใช้งานจริง',
      ],
      usageConditions: [
        'ใช้งานได้เมื่อมีอายุครบ 12 ปีขึ้นไปและผ่านการตื่นพลังหลังเกตเปิด',
      ],
      knownDevelopmentPaths: [
        'ฝึกฝนความชำนาญพลัง (Power Mastery) เพื่อปลดล็อกสายวิวัฒนาการพลัง (Power Evolution)',
        'สะสมผลงานการเคลียร์เกตเพื่อสอบเลื่อนระดับแรงก์ฮันเตอร์',
      ],
      highlights: [
        { labelThai: 'พลังที่ตื่นขึ้น', valueThai: c.blessingOrPowerName },
        { labelThai: 'สายพลัง', valueThai: awkDef?.type || 'Specialist' },
      ],
      consequencesThai: [
        'เปลี่ยนสถานะจากพลเรือนเป็นผู้ตื่นพลัง (Awakened Hunter)',
        'ปลดล็อกการฝึกฝนความชำนาญพลังและการสอบเลื่อนแรงก์',
      ],
    };
  }

  /**
   * Section 11: Hunter First Gate World Milestone Presentation
   */
  public static buildFirstGatePresentation(
    state: GameState
  ): MilestonePresentationPayload | null {
    if (state.character.world !== 'hunter') return null;
    const firstGateOpened = Boolean(
      state.world?.firstGateOpened ||
        state.world?.worldFlags?.['first_gate_opened'] ||
        state.storyFlags?.['first_gate_opened']
    );
    if (!firstGateOpened) return null;

    const worldId = state.worldId || state.world?.worldId || `world_${state.seed}`;
    const c = state.character;
    const gateMonth = state.world?.firstGateWorldMonth || (state.worldMonth ?? state.tick);
    const milestoneId = `milestone_first_gate_${worldId}`;

    return {
      presentationId: `pres_${milestoneId}_m${gateMonth}`,
      milestoneInstanceId: `msinst_${milestoneId}`,
      milestoneId,
      type: 'FIRST_GATE',
      presentationPolicy: 'BLOCKING_ACKNOWLEDGEMENT',
      acknowledgementStatus: 'PENDING',
      worldMonth: gateMonth,
      ageYears: Math.floor(c.ageMonths / 12),
      ageMonths: c.ageMonths,
      characterId: c.characterId || 'player',
      characterName: c.displayName || c.name,
      titleThai: 'เหตุการณ์ประวัติศาสตร์: การเปิดของเกตแห่งแรก (THE FIRST GATE)',
      subtitleThai: `จุดเปลี่ยนแห่งยุคสมัย ณ ${state.world.primaryCityName || 'มหานคร'}`,
      narrativeThai:
        'ท้องฟ้าเหนือมหานครฉีกขาดออกเป็นรอยแยกมิติสีครามเข้ม คลื่นพลังงานมานามหาศาลหลั่งไหลเข้าสู่โลกสมัยใหม่เป็นครั้งแรกในประวัติศาสตร์ มนุษยชาติก้าวเข้าสู่ยุคแห่งเกตและฮันเตอร์อย่างไม่มีวันหวนกลับ',
      rarity: 'LEGENDARY',
      ceremonyTitleThai: 'แถลงการณ์ฉุกเฉินระดับโลก: การปรากฏของรอยแยกมิติแห่งแรก',
      powerOrBlessingNameThai: 'การปะทุของคลื่นมานาแห่งเกตแรก (First Gate Mana Wave)',
      powerTypeThai: 'เหตุการณ์เปลี่ยนผ่านยุคสมัยระดับโลก (World Era Milestone)',
      detailedDescriptionThai:
        'คลื่นพลังงานอีเธอร์จากรอยแยกมิติแห่งแรกได้เปลี่ยนโครงสร้างสังคม เศรษฐกิจ และความมั่นคงของโลกสมัยใหม่ ก่อให้เกิดปรากฏการณ์การตื่นพลังของมนุษย์และการก่อตั้งสมาคมฮันเตอร์',
      unlockedAbilities: [
        {
          id: 'world_system_hunter_registry',
          nameThai: 'ระบบทะเบียนฮันเตอร์และการประเมินคลื่นมานา',
          categoryThai: 'โครงสร้างพื้นฐานยุคเกต',
          descriptionThai: 'เปิดให้ประชาชนที่มีอายุครบ 12 ปีบริบูรณ์ขึ้นไปเข้ารับการตรวจวัดคลื่นมานาและขึ้นทะเบียนฮันเตอร์',
        },
      ],
      gameplayEffects: [
        'เปลี่ยนบรรยากาศและโครงสร้างโลกยุคปัจจุบันเข้าสู่ยุคแห่งเกตและฮันเตอร์ (Post-First Gate Era)',
        'เปิดระบบรอยแยกมิติ (Active Gates) สมาคมฮันเตอร์ และเศรษฐกิจคริสตัลมานา',
      ],
      limitations: [
        'ผู้ที่มีอายุต่ำกว่า 12 ปีบริบูรณ์ (144 เดือน) ร่างกายยังไม่สามารถรองรับการตื่นพลังฮันเตอร์ได้',
        'ความเสี่ยงจากเกตแตก (Gate Break) อาจส่งผลกระทบต่อความปลอดภัยและเศรษฐกิจของภูมิภาค',
      ],
      usageConditions: [
        'เมื่ออายุครบ 12 ปีบริบูรณ์ขึ้นไป จะได้รับการประเมินศักยภาพและการตื่นพลังอย่างเป็นทางการ',
      ],
      knownDevelopmentPaths: [
        'หากตื่นพลังฮันเตอร์ สามารถเข้าสังกัดกิลด์ สำรวจเกต และสอบเลื่อนระดับแรงก์ F ถึง SSS',
        'หากเป็นพลเรือน สามารถทำงานในอุตสาหกรรมสนับสนุนฮันเตอร์ การวิจัยมานา การแพทย์ หรือบริหารองค์กรได้',
      ],
      highlights: [
        { labelThai: 'สถานที่เกิดเหตุ', valueThai: state.world.primaryCityName || 'ใจกลางมหานคร' },
        { labelThai: 'ผลกระทบระดับโลก', valueThai: 'ก่อตั้งสมาคมฮันเตอร์และระบบประเมินแรงก์' },
        {
          labelThai: 'สถานะของคุณ',
          valueThai:
            c.ageMonths < 144
              ? 'ยังอยู่ในวัยเด็ก (ต้องมีอายุครบ 12 ปีบริบูรณ์จึงจะตื่นพลังได้)'
              : c.awakened
              ? `ตื่นพลังฮันเตอร์แล้ว (${c.blessingOrPowerName})`
              : 'พลเรือนในยุคเกต (มีโอกาสตื่นพลังเมื่อเผชิญคลื่นมานา)',
        },
      ],
      consequencesThai: [
        'รอยแยกมิติ (Gate) เริ่มปรากฏขึ้นตามภูมิภาคต่าง ๆ ของโลก',
        'ผู้ที่มีอายุครบ 12 ปีบริบูรณ์ขึ้นไปมีโอกาสตื่นพลังและขึ้นทะเบียนเป็นฮันเตอร์',
      ],
    };
  }

  /**
   * Section 12 & Hotfix 11.3.1 Section 5-16:
   * Detects newly reached blocking milestones, queues them in strict causal dependency order
   * (e.g., FIRST_GATE -> AGE_12_BLESSING_CEREMONY / TALENT_DISCOVERY / AWAKENING),
   * and immediately acquires the 'MILESTONE_ACKNOWLEDGEMENT' scheduler pause lock.
   */
  public static syncMilestonePresentations(state: GameState): MilestonePresentationPayload | null {
    const p104 = this.ensurePhase104State(state);
    const lock = p104.schedulerLockState!;
    const dismissedSet = new Set([
      ...(p104.dismissedMilestoneIds || []),
      ...(p104.acknowledgedMilestoneIds || []),
    ]);

    const candidates: MilestonePresentationPayload[] = [];
    const c = state.character;
    const charId = c.characterId || `char_${state.seed}_g${state.generationNumber || 1}`;
    const worldMonth = state.worldMonth ?? state.tick ?? 0;

    // 1. First Gate in Hunter World (Causal Priority 10 — ALWAYS precedes personal Age 12 Awakening in the same month!)
    if (c.world === 'hunter' && state.world?.firstGateOpened) {
      const fgPres = this.buildFirstGatePresentation(state);
      if (fgPres && !dismissedSet.has(fgPres.milestoneId)) {
        candidates.push(fgPres);
      }
    }

    // 2. Age 12 Ceremony / Talent Discovery / Awakening Evaluation (Causal Priority 20..24)
    if (c.ageMonths >= 144 && (c.age12MilestoneEvaluated || c.blessingMilestoneState)) {
      const age12Pres = this.buildAge12BlessingPresentation(state);
      if (age12Pres && !dismissedSet.has(age12Pres.milestoneId)) {
        candidates.push(age12Pres);
      }
    }

    // 3. Second Awakening (Causal Priority 30)
    if (c.secondAwakened) {
      const saId = `milestone_second_awakening_${charId}`;
      if (!dismissedSet.has(saId)) {
        candidates.push({
          presentationId: `pres_${saId}_m${worldMonth}`,
          milestoneInstanceId: `msinst_${saId}`,
          milestoneId: saId,
          type: 'SECOND_AWAKENING',
          presentationPolicy: 'BLOCKING_ACKNOWLEDGEMENT',
          acknowledgementStatus: 'PENDING',
          worldMonth,
          ageYears: Math.floor(c.ageMonths / 12),
          ageMonths: c.ageMonths,
          characterId: charId,
          characterName: c.displayName || c.name,
          titleThai: 'การตื่นรู้ครั้งที่สอง (SECOND AWAKENING)',
          subtitleThai: `ก้าวข้ามขีดจำกัดของแกนพลัง: ${c.blessingOrPowerName}`,
          narrativeThai:
            'แกนพลังภายในร่างกายของคุณเกิดการหลอมรวมและยกระดับสู่ขั้นที่สอง คลื่นพลังที่เคยถูกจำกัดได้ทะลวงผ่านคอขวดสู่ระดับสูงสุด',
          rarity: 'LEGENDARY',
          ceremonyTitleThai: 'บันทึกการก้าวข้ามขีดจำกัดแกนพลังขั้นที่สอง',
          powerOrBlessingNameThai: c.blessingOrPowerName,
          powerTypeThai: 'การตื่นรู้ขั้นที่สอง (Second Awakening Apex)',
          detailedDescriptionThai:
            'แกนพลังของคุณได้วิวัฒนาการสู่ระดับการตื่นรู้ครั้งที่สอง เพิ่มเสถียรภาพและอานุภาพของทักษะประจำสายพลังอย่างก้าวกระโดด',
          unlockedAbilities: this.buildUnlockedAbilityDetails(state),
          gameplayEffects: [
            'ปลดล็อกขีดจำกัดพลังต่อสู้และศักยภาพสูงสุดของสายพลัง',
            `ความเสถียรของแกนพลังยกระดับเป็น ${Math.round(c.powerStability || 95)}%`,
          ],
          limitations: [
            'การใช้พลังขั้นสูงสุดต้องอาศัยการดูแลสภาพร่างกายและสมดุลความเครียดอย่างสม่ำเสมอ',
          ],
          usageConditions: ['เปิดใช้งานอย่างถาวรหลังจากบรรลุการตื่นรู้ครั้งที่สอง'],
          knownDevelopmentPaths: [
            'สามารถนำความเข้าใจแก่นแท้ของพลังไปคิดค้นวิชาเฉพาะตัวระดับสูง หรือถ่ายทอดเป็นมรดกแก่คนรุ่นหลัง',
          ],
          highlights: [
            { labelThai: 'พลังที่ยกระดับ', valueThai: c.blessingOrPowerName },
            { labelThai: 'ระดับความเสถียรของพลัง', valueThai: `${Math.round(c.powerStability || 95)}%` },
          ],
          consequencesThai: [
            'ปลดล็อกขีดจำกัดพลังต่อสู้และศักยภาพสูงสุดของสายพลัง',
          ],
        });
      }
    }

    // Sort candidates strictly by causal priority ascending
    candidates.sort(
      (a, b) =>
        (MILESTONE_CAUSAL_PRIORITY[a.type] ?? 50) - (MILESTONE_CAUSAL_PRIORITY[b.type] ?? 50)
    );

    // Enqueue any newly discovered candidates not already active or queued
    if (!p104.pendingMilestoneQueue) {
      p104.pendingMilestoneQueue = [];
    }
    for (const cand of candidates) {
      const alreadyActive = p104.activeMilestonePresentation?.milestoneId === cand.milestoneId;
      const alreadyQueued = p104.pendingMilestoneQueue.some(
        (q) => q.milestoneId === cand.milestoneId
      );
      if (!alreadyActive && !alreadyQueued && !dismissedSet.has(cand.milestoneId)) {
        p104.pendingMilestoneQueue.push(cand);
        if (!p104.presentedMilestoneHistory.some((m) => m.milestoneId === cand.milestoneId)) {
          p104.presentedMilestoneHistory.push(cand);
        }
      }
    }

    // Promote the next milestone from pendingMilestoneQueue if no activeMilestonePresentation exists
    if (!p104.activeMilestonePresentation && p104.pendingMilestoneQueue.length > 0) {
      p104.pendingMilestoneQueue.sort(
        (a, b) =>
          (MILESTONE_CAUSAL_PRIORITY[a.type] ?? 50) - (MILESTONE_CAUSAL_PRIORITY[b.type] ?? 50)
      );
      const next = p104.pendingMilestoneQueue.shift()!;
      next.acknowledgementStatus = 'PENDING';
      next.presentationPolicy = 'BLOCKING_ACKNOWLEDGEMENT';
      p104.activeMilestonePresentation = next;

      const presId = next.presentationId || `pres_${next.milestoneId}_m${next.worldMonth}`;
      next.presentationId = presId;
      lock.activeBlockingPresentationId = presId;
      lock.milestoneResolutionId = next.milestoneInstanceId || next.milestoneId;
      lock.lastTickId = `tick_${state.tick || 0}`;

      // Hotfix 11.3.1 Section 7 & 21: Ordered Immediate Time Lock Sequence
      this.appendDiagnosticTrace(
        state,
        'MILESTONE_TRIGGERED',
        presId,
        next.milestoneId,
        `Milestone triggered: ${next.type}`
      );
      this.addSchedulerPauseReason(state, 'MILESTONE_ACKNOWLEDGEMENT');
      this.appendDiagnosticTrace(
        state,
        'PAUSE_LOCK_ACQUIRED',
        presId,
        next.milestoneId,
        `Acquired MILESTONE_ACKNOWLEDGEMENT lock (prevMode=${lock.previousPlaybackMode}, prevSpeed=${lock.previousAutoSpeed})`
      );
      this.appendDiagnosticTrace(
        state,
        'TIMER_INVALIDATED',
        presId,
        next.milestoneId,
        `Incremented schedulerGeneration=${lock.schedulerGeneration}`
      );
      this.appendDiagnosticTrace(
        state,
        'RESULT_COMMITTED',
        presId,
        next.milestoneId,
        `Committed milestone payload for ${next.milestoneId}`
      );
      this.appendDiagnosticTrace(
        state,
        'POPUP_OPENED',
        presId,
        next.milestoneId,
        `Blocking milestone presentation active (${next.titleThai})`
      );
      return next;
    }

    // If an active milestone presentation is already open, ensure the pause lock and playbackMode remain synchronized
    if (p104.activeMilestonePresentation) {
      const active = p104.activeMilestonePresentation;
      const presId = active.presentationId || `pres_${active.milestoneId}_m${active.worldMonth}`;
      lock.activeBlockingPresentationId = presId;
      if (!lock.activePauseReasons.includes('MILESTONE_ACKNOWLEDGEMENT')) {
        this.addSchedulerPauseReason(state, 'MILESTONE_ACKNOWLEDGEMENT');
      } else {
        this.syncPlaybackModeWithPauseReasons(state);
      }
      return p104.activeMilestonePresentation;
    }

    return null;
  }

  /**
   * Hotfix 11.3.1 Section 15 & 17: Atomic, Idempotent Milestone Acknowledgement Transaction
   * Marks the active blocking milestone acknowledged, promotes the next queued milestone if any
   * (with zero month advance and zero scheduler gap), or releases 'MILESTONE_ACKNOWLEDGEMENT'
   * and restores previousPlaybackMode & previousAutoSpeed only when all pause reasons are cleared.
   */
  public static acknowledgeMilestonePresentation(
    state: GameState,
    params?: {
      presentationId?: string;
      milestoneId?: string;
      characterId?: string;
      worldId?: string;
      sessionId?: string;
      expectedRevision?: number;
    }
  ): {
    acknowledged: boolean;
    idempotentReplay: boolean;
    acknowledgedMilestoneId: string | null;
    promotedNextMilestone: MilestonePresentationPayload | null;
    resumedPlaybackMode: PlaybackMode;
  } {
    const p104 = this.ensurePhase104State(state);
    const lock = p104.schedulerLockState!;
    const active = p104.activeMilestonePresentation;

    // Idempotent guard: if no active presentation or already acknowledged, return safe no-op
    if (!active) {
      this.syncPlaybackModeWithPauseReasons(state);
      return {
        acknowledged: false,
        idempotentReplay: true,
        acknowledgedMilestoneId: params?.milestoneId || null,
        promotedNextMilestone: null,
        resumedPlaybackMode: state.playbackMode,
      };
    }

    if (params?.milestoneId && active.milestoneId !== params.milestoneId) {
      const alreadyDone =
        p104.dismissedMilestoneIds.includes(params.milestoneId) ||
        p104.acknowledgedMilestoneIds?.includes(params.milestoneId);
      if (alreadyDone) {
        return {
          acknowledged: false,
          idempotentReplay: true,
          acknowledgedMilestoneId: params.milestoneId,
          promotedNextMilestone: active,
          resumedPlaybackMode: state.playbackMode,
        };
      }
    }

    if (
      params?.presentationId &&
      active.presentationId &&
      active.presentationId !== params.presentationId
    ) {
      return {
        acknowledged: false,
        idempotentReplay: true,
        acknowledgedMilestoneId: active.milestoneId,
        promotedNextMilestone: active,
        resumedPlaybackMode: state.playbackMode,
      };
    }

    const ackMilestoneId = active.milestoneId;
    const presId = active.presentationId || `pres_${ackMilestoneId}_m${active.worldMonth}`;
    active.acknowledgementStatus = 'ACKNOWLEDGED';
    active.acknowledgedAtWorldMonth = state.worldMonth ?? state.tick ?? 0;

    if (!p104.dismissedMilestoneIds.includes(ackMilestoneId)) {
      p104.dismissedMilestoneIds.push(ackMilestoneId);
    }
    if (!p104.acknowledgedMilestoneIds) {
      p104.acknowledgedMilestoneIds = [];
    }
    if (!p104.acknowledgedMilestoneIds.includes(ackMilestoneId)) {
      p104.acknowledgedMilestoneIds.push(ackMilestoneId);
    }

    for (const hist of p104.presentedMilestoneHistory) {
      if (hist.milestoneId === ackMilestoneId) {
        hist.acknowledgementStatus = 'ACKNOWLEDGED';
        hist.acknowledgedAtWorldMonth = active.acknowledgedAtWorldMonth;
      }
    }

    lock.lastAcknowledgementId = presId;
    p104.activeMilestonePresentation = null;
    lock.activeBlockingPresentationId = null;

    this.appendDiagnosticTrace(
      state,
      'PLAYER_ACKNOWLEDGED',
      presId,
      ackMilestoneId,
      `Player acknowledged milestone ${ackMilestoneId}`
    );

    // Filter out any already-dismissed items from pendingMilestoneQueue
    if (p104.pendingMilestoneQueue && p104.pendingMilestoneQueue.length > 0) {
      p104.pendingMilestoneQueue = p104.pendingMilestoneQueue.filter(
        (q) =>
          !p104.dismissedMilestoneIds.includes(q.milestoneId) &&
          !p104.acknowledgedMilestoneIds?.includes(q.milestoneId)
      );
    }

    this.appendDiagnosticTrace(
      state,
      'CONTINUATION_CHECKED',
      presId,
      ackMilestoneId,
      `Checked continuation: queuedMilestones=${p104.pendingMilestoneQueue?.length || 0}, pendingChoice=${Boolean(state.pendingEvent)}`
    );

    // If another milestone is queued for the same month (e.g. First Gate -> Awakening), promote it immediately with zero scheduler gap!
    if (p104.pendingMilestoneQueue && p104.pendingMilestoneQueue.length > 0) {
      const next = p104.pendingMilestoneQueue.shift()!;
      next.acknowledgementStatus = 'PENDING';
      next.presentationPolicy = 'BLOCKING_ACKNOWLEDGEMENT';
      const nextPresId = next.presentationId || `pres_${next.milestoneId}_m${next.worldMonth}`;
      next.presentationId = nextPresId;
      p104.activeMilestonePresentation = next;
      lock.activeBlockingPresentationId = nextPresId;
      lock.milestoneResolutionId = next.milestoneInstanceId || next.milestoneId;
      lock.schedulerGeneration += 1;
      this.syncPlaybackModeWithPauseReasons(state);

      this.appendDiagnosticTrace(
        state,
        'MILESTONE_TRIGGERED',
        nextPresId,
        next.milestoneId,
        `Promoted queued same-month milestone: ${next.type}`
      );
      this.appendDiagnosticTrace(
        state,
        'RESULT_COMMITTED',
        nextPresId,
        next.milestoneId,
        `Committed queued milestone payload ${next.milestoneId}`
      );
      this.appendDiagnosticTrace(
        state,
        'POPUP_OPENED',
        nextPresId,
        next.milestoneId,
        `Opened queued blocking milestone presentation (${next.titleThai})`
      );

      return {
        acknowledged: true,
        idempotentReplay: false,
        acknowledgedMilestoneId: ackMilestoneId,
        promotedNextMilestone: next,
        resumedPlaybackMode: state.playbackMode,
      };
    }

    // No more milestones in queue: release 'MILESTONE_ACKNOWLEDGEMENT' pause lock
    this.removeSchedulerPauseReason(state, 'MILESTONE_ACKNOWLEDGEMENT');
    this.appendDiagnosticTrace(
      state,
      'PAUSE_LOCK_RELEASED',
      presId,
      ackMilestoneId,
      `Released MILESTONE_ACKNOWLEDGEMENT lock (remainingReasons=${lock.activePauseReasons.join(',') || 'none'})`
    );

    if (lock.activePauseReasons.length === 0) {
      this.appendDiagnosticTrace(
        state,
        'SCHEDULER_RESUMED',
        presId,
        ackMilestoneId,
        `Restored playbackMode=${state.playbackMode} (speed=${state.speedMultiplier}x)`
      );
    }

    return {
      acknowledged: true,
      idempotentReplay: false,
      acknowledgedMilestoneId: ackMilestoneId,
      promotedNextMilestone: null,
      resumedPlaybackMode: state.playbackMode,
    };
  }

  /**
   * Section 12 Rule: Dismissing or acknowledging a Milestone Presentation NEVER skips or duplicates rewards.
   * Delegates to atomic acknowledgeMilestonePresentation.
   */
  public static dismissMilestonePresentation(
    state: GameState,
    milestoneId?: string
  ): void {
    this.acknowledgeMilestonePresentation(state, { milestoneId });
  }

  // ==========================================================================
  // SECTION 30 & 31: LIFE CHRONICLE ("เรื่องราวชีวิตของฉัน")
  // ==========================================================================
  public static buildLifeChronicle(state: GameState): LifeChronicleDocument {
    const c = state.character;
    const charId = c.characterId || `char_${state.seed}_g${state.generationNumber || 1}`;
    const ageYears = Math.max(0, Math.floor(c.ageMonths / 12));
    const birthRegionName =
      state.world?.regions?.find((r) => r.id === c.birthRegionId)?.name ||
      state.world?.primaryCityName ||
      'นครหลวง';
    const dynastyName =
      state.dynastyOverview?.dynastyName ||
      (c.familyName ? `ตระกูล${c.familyName}` : 'ตระกูลผู้บุกเบิก');

    const stageBuckets: Array<{
      id: string;
      titleThai: string;
      subtitleThai: string;
      minAge: number;
      maxAge: number;
    }> = [
      {
        id: 'ch_childhood',
        titleThai: 'บทที่ 1: ปฐมบทแห่งวัยเยาว์และสายใยครอบครัว',
        subtitleThai: 'ช่วงอายุ 0 – 11 ปี · รากฐานของชีวิต',
        minAge: 0,
        maxAge: 11,
      },
      {
        id: 'ch_awakening_youth',
        titleThai:
          c.world === 'isekai'
            ? 'บทที่ 2: พิธีรับพรวัย 12 ปีและการค้นพบพรสวรรค์'
            : 'บทที่ 2: วัยแรกรุ่นและการค้นพบศักยภาพแห่งตน',
        subtitleThai: 'ช่วงอายุ 12 – 17 ปี · จุดเปลี่ยนแห่งโชคชะตา',
        minAge: 12,
        maxAge: 17,
      },
      {
        id: 'ch_young_adult',
        titleThai: 'บทที่ 3: เส้นทางอาชีพและการสร้างตัวในโลกกว้าง',
        subtitleThai: 'ช่วงอายุ 18 – 30 ปี · การเผชิญหน้าและความทะเยอทะยาน',
        minAge: 18,
        maxAge: 30,
      },
      {
        id: 'ch_prime_years',
        titleThai: 'บทที่ 4: วัยแห่งความมั่นคง ครอบครัว และเกียรติยศ',
        subtitleThai: 'ช่วงอายุ 31 – 54 ปี · บทพิสูจน์แห่งชีวิต',
        minAge: 31,
        maxAge: 54,
      },
      {
        id: 'ch_legacy_years',
        titleThai: 'บทที่ 5: ปัจฉิมบทและมรดกสู่คนรุ่นหลัง',
        subtitleThai: 'ช่วงอายุ 55 ปีขึ้นไป · ตำนานที่ถูกส่งต่อ',
        minAge: 55,
        maxAge: 200,
      },
    ];

    const majorEvents = state.storyMemory?.majorLifeEvents || [];
    const logs = state.lifeLog || [];
    const worldHistory = state.world?.historicalEvents || state.worldHistory || [];
    const npcs = state.npcs || [];

    const chapters: LifeChronicleChapter[] = [];

    for (const bucket of stageBuckets) {
      if (ageYears < bucket.minAge && bucket.minAge > 0) {
        continue;
      }

      const endAge = Math.min(ageYears, bucket.maxAge);
      const bucketMajorEvents = majorEvents.filter(
        (ev) => ev.ageYears >= bucket.minAge && ev.ageYears <= bucket.maxAge
      );
      const bucketLogs = logs.filter(
        (l) =>
          l.ageYears >= bucket.minAge &&
          l.ageYears <= bucket.maxAge &&
          (l.isMajor ||
            l.category === 'milestone' ||
            l.category === 'choice' ||
            l.category === 'career' ||
            l.category === 'rank' ||
            l.category === 'relationship')
      );

      const importantEvents: string[] = [];
      for (const ev of bucketMajorEvents.slice(0, 5)) {
        importantEvents.push(`อายุ ${ev.ageYears} ปี: ${ev.title} — ${ev.outcomeText}`);
      }
      if (importantEvents.length < 4) {
        for (const lg of bucketLogs.slice(0, 5)) {
          const entryStr = `อายุ ${lg.ageYears} ปี: ${lg.title} (${lg.detail})`;
          if (!importantEvents.includes(entryStr)) {
            importantEvents.push(entryStr);
          }
          if (importantEvents.length >= 5) break;
        }
      }
      if (importantEvents.length === 0) {
        if (bucket.minAge === 0) {
          importantEvents.push(
            `ถือกำเนิด ณ ${birthRegionName} ในครอบครัว "${c.familyBackground}" และเติบโตท่ามกลางการดูแลของครอบครัว`
          );
        } else if (bucket.minAge === 12) {
          importantEvents.push(
            c.ageMonths >= 144
              ? `ผ่านพิธีประเมินศักยภาพเมื่ออายุครบ 12 ปีบริบูรณ์ และเริ่มต้นฝึกฝนทักษะของตนเอง`
              : `กำลังก้าวเข้าสู่วัย 12 ปีบริบูรณ์`
          );
        } else {
          importantEvents.push(
            `ดำเนินชีวิตและสั่งสมประสบการณ์ในฐานะ "${c.careerName}" ณ ${
              state.playerLocation || birthRegionName
            }`
          );
        }
      }

      const majorDecisions = bucketMajorEvents.slice(0, 4).map((ev) => ({
        decisionThai: ev.choiceText || ev.title,
        outcomeThai: ev.outcomeText,
      }));

      const actualOutcomes: string[] = [];
      for (const ev of bucketMajorEvents.slice(0, 3)) {
        if (ev.impacts && ev.impacts.length > 0) {
          actualOutcomes.push(...ev.impacts.slice(0, 2));
        }
      }
      if (actualOutcomes.length === 0) {
        if (bucket.minAge === 0) {
          actualOutcomes.push('สร้างพื้นฐานสุขภาพและความผูกพันในครอบครัว');
        } else if (bucket.minAge === 12 && c.ageMonths >= 144) {
          actualOutcomes.push(
            c.talentDomain
              ? `ค้นพบพรสวรรค์ด้าน ${TALENT_DOMAIN_LABELS_THAI[c.talentDomain]}`
              : 'ค้นพบแนวทางความถนัดของตนเอง'
          );
        } else {
          actualOutcomes.push(`พัฒนาทักษะและสถานะในสายอาชีพ ${c.careerName}`);
        }
      }

      const relatedCharacters = npcs
        .filter((n) => {
          if (bucket.minAge === 0) return n.role === 'parent' || n.role === 'sibling';
          if (bucket.minAge === 12) return n.role === 'friend' || n.role === 'rival' || n.role === 'mentor';
          return n.knownToPlayer !== false;
        })
        .slice(0, 4)
        .map((n) => ({
          name: n.displayName || n.name,
          roleThai: n.role,
        }));

      const startWorldMonth = (c.birthWorldMonth || 0) + bucket.minAge * 12;
      const endWorldMonth = (c.birthWorldMonth || 0) + (endAge + 1) * 12;

      const historicalReferences = worldHistory
        .filter((h) => h.worldMonth >= startWorldMonth && h.worldMonth <= endWorldMonth)
        .slice(0, 3)
        .map((h) => `ปีที่ ${h.year}: ${h.title}`);

      const narrativeSummaryThai =
        bucket.minAge === 0
          ? `ในช่วงวัยเยาว์ (${bucket.minAge}–${endAge} ปี) ${
              c.displayName || c.name
            } เติบโตขึ้นใน ${birthRegionName} ภายใต้สภาพแวดล้อมของครอบครัว "${
              c.familyBackground
            }" เรียนรู้โลกและสั่งสมอุปนิสัยพื้นฐานก่อนถึงวัยแห่งพิธีสำคัญ`
          : bucket.minAge === 12
          ? `ในช่วงวัย ${bucket.minAge}–${endAge} ปี เมื่อมีอายุครบ 12 ปีบริบูรณ์ ชะตาชีวิตได้เผยเส้นทางใหม่ผ่านการค้นพบพรสวรรค์และการเลือกแนวทางฝึกฝนของตนเอง`
          : `ในช่วงอายุ ${bucket.minAge}–${endAge} ปี ${
              c.displayName || c.name
            } ได้เผชิญกับการตัดสินใจครั้งสำคัญในฐานะ "${
              c.careerName
            }" สร้างสายสัมพันธ์และฝากผลงานไว้ในโลก`;

      chapters.push({
        chapterNumber: chapters.length + 1,
        chapterId: bucket.id,
        titleThai: bucket.titleThai,
        subtitleThai: bucket.subtitleThai,
        startAgeYears: bucket.minAge,
        endAgeYears: endAge,
        startWorldMonth,
        endWorldMonth,
        narrativeSummaryThai,
        importantEvents,
        relatedCharacters,
        majorDecisions,
        actualOutcomes,
        historicalReferences,
      });
    }

    // Determine non-wealth-biased life title
    let lifeTitleThai = 'ผู้จารึกเส้นทางชีวิตของตนเอง';
    if (c.stats.fame >= 80) {
      lifeTitleThai = 'ตำนานผู้เป็นที่กล่าวขานแห่งยุคสมัย';
    } else if ((state.childrenIds || []).length > 0 || (state.npcs || []).some((n) => n.role === 'spouse')) {
      lifeTitleThai = 'เสาหลักผู้เปี่ยมด้วยสายใยแห่งครอบครัว';
    } else if ((c.skills || []).some((s) => (s.mastery || 0) >= 85)) {
      lifeTitleThai = 'ปรมาจารย์ผู้ทุ่มเทขัดเกลาวิชาจนถึงขีดสุด';
    } else if (c.stats.int >= 75) {
      lifeTitleThai = 'ผู้แสวงหาปัญญาและความรู้แจ้ง';
    } else if (c.awakened) {
      lifeTitleThai =
        c.world === 'isekai'
          ? 'ผู้เดินตามครรลองแห่งพรศักดิ์สิทธิ์'
          : 'ผู้ตื่นรู้ท่ามกลางยุคสมัยแห่งเกต';
    }

    const biographyOpeningThai = `บันทึกเรื่องราวชีวิตของ "${
      c.displayName || c.name
    }" (รุ่นที่ ${state.generationNumber || 1} แห่ง${dynastyName}) ผู้ถือกำเนิด ณ ${birthRegionName} และใช้ชีวิตผ่านการเลือกและผลลัพธ์ที่แท้จริงเป็นเวลา ${TimeEngine.formatAgeThai(
      c.ageMonths
    )}`;

    const epitaphThai = c.alive
      ? `เรื่องราวของ ${c.displayName || c.name} ยังคงดำเนินต่อไปในทุกก้าวของการตัดสินใจ`
      : `แม้ลมหายใจจะสิ้นสุดลงเมื่ออายุ ${ageYears} ปี แต่ความทรงจำ สายสัมพันธ์ และสิ่งที่ ${
          c.displayName || c.name
        } ได้สร้างไว้จะยังคงอยู่ในโลกใบนี้เสมอ`;

    return {
      characterId: charId,
      characterName: c.displayName || c.name,
      familyName: c.familyName,
      dynastyName,
      generationNumber: state.generationNumber || 1,
      worldType: c.world,
      birthRegionName,
      lifeTitleThai,
      biographyOpeningThai,
      chapters,
      epitaphThai,
    };
  }
}
