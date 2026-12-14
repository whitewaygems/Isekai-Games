import {
  CausalFollowUpRule,
  CausalHorizon,
  CausalRelationshipType,
  ContextualOutcomeStatus,
  NarrativeActionBlueprint,
  PersonalMainStoryThemeId,
  StoryIntersectionPattern
} from '../types';
import { PersonalStoryArchetypeDef } from './NpcBehaviorContentPack';
import { WorldType } from '../../types/game';

export interface PersonalMainStoryThemeDef {
  themeId: PersonalMainStoryThemeId;
  titleTh: string;
  summaryTemplateTh: string;
  focusSignals: string[];
}

// =========================================================================
// 1. 16 PERSONAL MAIN STORY THEMES (Section 10)
// =========================================================================
export const PERSONAL_MAIN_STORY_THEMES_16: PersonalMainStoryThemeDef[] = [
  { themeId: 'THEME_01_FINDING_DREAM', titleTh: 'การค้นหาความฝัน', summaryTemplateTh: 'ชีวิตอยู่ในช่วงสำรวจความสนใจและมองหาทิศทางที่สอดคล้องกับตัวตนจริง', focusSignals: ['study', 'social'] },
  { themeId: 'THEME_02_EFFORT_GROWTH', titleTh: 'ความพยายามและการเติบโต', summaryTemplateTh: 'การสั่งสมวินัยและทักษะทีละก้าวกำลังวางรากฐานสำคัญให้อนาคต', focusSignals: ['study', 'train'] },
  { themeId: 'THEME_03_TALENT_DISCOVERY', titleTh: 'การค้นพบพรสวรรค์', summaryTemplateTh: 'ศักยภาพที่ได้รับการยืนยันตามพิธีกรรมและประสบการณ์กำลังเปิดประตูเส้นทางใหม่', focusSignals: ['train', 'magic'] },
  { themeId: 'THEME_04_MASTERY_PATH', titleTh: 'การพัฒนาความเชี่ยวชาญ', summaryTemplateTh: 'การทุ่มเทฝึกฝนและลงมือปฏิบัติจริงกำลังขัดเกลาฝีมือสู่ระดับสูงขึ้น', focusSignals: ['train', 'work'] },
  { themeId: 'THEME_05_BUILDING_STABILITY', titleTh: 'การสร้างความมั่นคง', summaryTemplateTh: 'การจัดการรายได้ สุขภาพ และอาชีพอย่างรอบคอบกำลังสร้างฐานะที่มั่นคง', focusSignals: ['work', 'rest'] },
  { themeId: 'THEME_06_ADVENTURE_DISCOVERY', titleTh: 'การผจญภัยและการค้นพบ', summaryTemplateTh: 'การออกสำรวจภารกิจและดินแดนใหม่กำลังขยายขอบเขตประสบการณ์ของชีวิต', focusSignals: ['mission', 'explore'] },
  { themeId: 'THEME_07_GROWING_FRIENDSHIP', titleTh: 'มิตรภาพที่เติบโตตามเวลา', summaryTemplateTh: 'สายสัมพันธ์และความทรงจำร่วมกับคนใกล้ชิดกลายเป็นแรงสนับสนุนสำคัญในแต่ละช่วงวัย', focusSignals: ['social'] },
  { themeId: 'THEME_08_BUILDING_FAMILY', titleTh: 'การสร้างครอบครัว', summaryTemplateTh: 'ความผูกพันและความรับผิดชอบภายในครัวเรือนกำลังเป็นแกนกลางของการตัดสินใจ', focusSignals: ['family', 'rest'] },
  { themeId: 'THEME_09_NEW_BEGINNING', titleTh: 'การเริ่มต้นใหม่', summaryTemplateTh: 'หลังผ่านอุปสรรคหรือการปรับทิศทาง ชีวิตกำลังค่อยๆ ก่อรูปเส้นทางใหม่ที่มั่นคงขึ้น', focusSignals: ['rest', 'study'] },
  { themeId: 'THEME_10_ENTREPRENEURSHIP', titleTh: 'การสร้างกิจการ', summaryTemplateTh: 'การบริหารทุน ทรัพยากร และความร่วมมือทางการค้ากำลังสร้างกิจการของตนเอง', focusSignals: ['business', 'work'] },
  { themeId: 'THEME_11_RESEARCH_INNOVATION', titleTh: 'การค้นคว้าและนวัตกรรม', summaryTemplateTh: 'การตั้งคำถาม การทดลอง และงานวิจัยอย่างเป็นระบบกำลังสร้างองค์ความรู้ใหม่', focusSignals: ['research', 'study'] },
  { themeId: 'THEME_12_PASSING_KNOWLEDGE', titleTh: 'การถ่ายทอดความรู้', summaryTemplateTh: 'ประสบการณ์และตำราที่สั่งสมไว้กำลังถูกส่งต่อแก่ศิษย์และคนรุ่นถัดไป', focusSignals: ['mentor', 'social'] },
  { themeId: 'THEME_13_SOCIAL_RESPONSIBILITY', titleTh: 'ความรับผิดชอบต่อสังคม', summaryTemplateTh: 'บทบาทต่อชุมชน องค์กร และสถานการณ์ส่วนรวมกำลังกำหนดความหมายของชีวิต', focusSignals: ['community', 'mission'] },
  { themeId: 'THEME_14_OWN_PATH', titleTh: 'การเลือกเส้นทางของตนเอง', summaryTemplateTh: 'การตัดสินใจอย่างอิสระโดยไม่ยึดติดกับความคาดหวังเดิมกำลังสร้างเรื่องราวเฉพาะตัว', focusSignals: ['work', 'explore'] },
  { themeId: 'THEME_15_SHIFTING_GOALS', titleTh: 'การเปลี่ยนแปลงเป้าหมายชีวิต', summaryTemplateTh: 'เมื่อบริบทและประสบการณ์เปลี่ยนไป เป้าหมายชีวิตก็ถูกทบทวนและปรับทิศทางอย่างมีเหตุผล', focusSignals: ['study', 'work'] },
  { themeId: 'THEME_16_LEGACY_FOR_FUTURE', titleTh: 'การสร้างมรดกให้คนรุ่นหลัง', summaryTemplateTh: 'ผลงาน สถาบัน และองค์ความรู้ที่สร้างขึ้นกำลังถูกวางรากฐานให้ยืนยาวข้ามรุ่น', focusSignals: ['legacy', 'family'] }
];

// =========================================================================
// 2. 80 REUSABLE ACTION BLUEPRINTS (Section 14 & 36 — ZERO generic choices)
// =========================================================================
type BlueprintSeed = [
  string, // blueprintId
  string, // intent
  string, // method
  string, // labelTh
  string, // descriptionTh
  NarrativeActionBlueprint['actorScope'],
  NarrativeActionBlueprint['targetScope'],
  NarrativeActionBlueprint['eligibility'],
  NarrativeActionBlueprint['resourceCost'],
  number, // timeCostMonths
  string[], // relevantSkills
  NarrativeActionBlueprint['riskLevel'],
  string, // expectedEffectDomain
  string, // outcomeResolverId
  ContextualOutcomeStatus[]
];

const STD_OUTCOMES: ContextualOutcomeStatus[] = ['SUCCESS', 'PARTIAL_SUCCESS', 'FAILURE'];
const SOC_OUTCOMES: ContextualOutcomeStatus[] = ['SUCCESS', 'PARTIAL_SUCCESS', 'REJECTED'];
const SAFE_OUTCOMES: ContextualOutcomeStatus[] = ['SUCCESS', 'PARTIAL_SUCCESS', 'DEFERRED'];

const BLUEPRINT_SEEDS: BlueprintSeed[] = [
  // Information & Investigation (1-10)
  ['bp_ask_info_direct', 'ASK_INFORMATION', 'direct_conversation', 'สอบถามรายละเอียดและเงื่อนไขโดยตรง', 'ขอข้อมูลที่ผู้เกี่ยวข้องสามารถเปิดเผยได้ตามสิทธิ์จริง', 'EITHER', 'NPC', { minAgeMonths: 48, requiresKnownActor: true }, {}, 0, ['communication'], 'VERY_LOW', 'knowledge', 'resolve_info_query', SAFE_OUTCOMES],
  ['bp_ask_info_org_records', 'ASK_INFORMATION', 'public_registry', 'ตรวจสอบประกาศและบันทึกสาธารณะขององค์กร', 'ตรวจข้อมูลที่เปิดเผยอย่างเป็นทางการโดยไม่ละเมิดความลับ', 'PLAYER', 'ORGANIZATION', { minAgeMonths: 108, minInt: 14 }, {}, 1, ['literacy', 'analysis'], 'VERY_LOW', 'knowledge', 'resolve_info_query', SAFE_OUTCOMES],
  ['bp_investigate_market_prices', 'INVESTIGATE', 'market_ledger_audit', 'สำรวจราคาตลาดและปริมาณสินค้าคงคลังจริง', 'ประเมินอุปสงค์และอุปทานก่อนตัดสินใจลงทุน', 'PLAYER', 'WORLD', { minAgeMonths: 144, minInt: 18 }, { money: 15 }, 1, ['accounting', 'commerce'], 'LOW', 'economy', 'resolve_investigate', STD_OUTCOMES],
  ['bp_investigate_research_data', 'INVESTIGATE', 'data_verification', 'ใช้ทักษะวิเคราะห์ข้อมูลเพื่อตรวจสอบข้อผิดพลาดของงานวิจัย', 'ตรวจสมมติฐานและบันทึกการทดลองที่ได้รับอนุญาตให้เข้าถึง', 'PLAYER', 'PROJECT', { minAgeMonths: 144, minInt: 26 }, {}, 1, ['analysis', 'research'], 'LOW', 'research', 'resolve_investigate', STD_OUTCOMES],
  ['bp_investigate_gate_telemetry', 'INVESTIGATE', 'rift_readings_check', 'ตรวจสอบรายงานค่าพลังงานรอยแยกจากศูนย์สังเกตการณ์', 'อ่านข้อมูลทางกายภาพของเกตที่เปิดเผยแก่ผู้มีสิทธิ์เข้าถึง', 'PLAYER', 'WORLD', { minAgeMonths: 156, minInt: 22, requiresFirstGateOpened: true }, { money: 25 }, 1, ['analysis', 'gate_survey'], 'MODERATE', 'research', 'resolve_investigate', STD_OUTCOMES],
  ['bp_investigate_mana_anomaly', 'INVESTIGATE', 'mana_measurement', 'ตรวจวัดความเสถียรของกระแสมานาในพื้นที่', 'บันทึกความผันผวนของมานาด้วยเครื่องมือวัดมาตรฐาน', 'PLAYER', 'WORLD', { minAgeMonths: 144, minInt: 20, requiresAwakened: true }, { money: 20 }, 1, ['mana_theory'], 'MODERATE', 'magic', 'resolve_investigate', STD_OUTCOMES],
  ['bp_verify_rumor_source', 'INVESTIGATE', 'cross_check_source', 'ตรวจสอบข้อเท็จจริงของข่าวลือกับแหล่งข้อมูลที่น่าเชื่อถือ', 'แยกแยะข่าวลือออกจากข้อเท็จจริงที่ยืนยันได้', 'PLAYER', 'NPC', { minAgeMonths: 96, minInt: 15 }, {}, 1, ['analysis', 'communication'], 'VERY_LOW', 'knowledge', 'resolve_info_query', SAFE_OUTCOMES],
  ['bp_study_local_archives', 'INVESTIGATE', 'archive_reading', 'ค้นคว้าบันทึกประวัติศาสตร์และเอกสารท้องถิ่น', 'ศึกษาข้อมูลพื้นฐานจากหอจดหมายเหตุหรือห้องสมุด', 'PLAYER', 'ORGANIZATION', { minAgeMonths: 84, minInt: 12 }, {}, 1, ['literacy', 'history'], 'VERY_LOW', 'education', 'resolve_study_assist', SAFE_OUTCOMES],
  ['bp_scout_route_safety', 'INVESTIGATE', 'field_recon', 'สำรวจความปลอดภัยของเส้นทางเดินทางล่วงหน้า', 'ประเมินสภาพภูมิประเทศและจุดพักก่อนออกเดินทางจริง', 'PLAYER', 'WORLD', { minAgeMonths: 168, minCombat: 16 }, { hp: 3 }, 1, ['navigation', 'survival'], 'MODERATE', 'exploration', 'resolve_mission_step', STD_OUTCOMES],
  ['bp_audit_contract_terms', 'INVESTIGATE', 'contract_review', 'ตรวจสอบเงื่อนไขสัญญาและภาระผูกพันทีละข้อ', 'ทบทวนข้อตกลงเรื่องงบประมาณ ระยะเวลา และสิทธิ์ความรับผิดชอบ', 'PLAYER', 'ORGANIZATION', { minAgeMonths: 180, minInt: 22 }, {}, 0, ['accounting', 'law'], 'VERY_LOW', 'career', 'resolve_info_query', SAFE_OUTCOMES],

  // Assistance & Social Support (11-22)
  ['bp_offer_study_tutoring', 'OFFER_ASSISTANCE', 'peer_study_help', 'แบ่งเวลาช่วยทบทวนบทเรียนและจัดทำสรุปให้เพื่อน', 'ช่วยเหลือด้วยการสอนและฝึกทำโจทย์ร่วมกันโดยไม่ใช้เงิน', 'PLAYER', 'NPC', { minAgeMonths: 60, minInt: 12, requiresKnownActor: true }, {}, 1, ['literacy', 'teaching'], 'VERY_LOW', 'relationship', 'resolve_assist_npc', STD_OUTCOMES],
  ['bp_offer_financial_grant', 'OFFER_ASSISTANCE', 'direct_funding', 'สมทบทุนสนับสนุนค่าใช้จ่ายจากเงินออมส่วนตัว', 'มอบเงินสนับสนุนตามกำลังทรัพย์จริงโดยหักออกจากยอดเงินทันที', 'PLAYER', 'NPC', { minAgeMonths: 168, minMoney: 120, requiresKnownActor: true }, { money: 120 }, 0, ['finance'], 'LOW', 'economy', 'resolve_financial_support', SOC_OUTCOMES],
  ['bp_offer_scholarship_prep', 'OFFER_ASSISTANCE', 'document_preparation', 'ช่วยตรวจเอกสารและเตรียมความพร้อมในการสมัครทุน', 'ใช้เวลาและความรู้ช่วยจัดทำเอกสารโดยรอผลการพิจารณาตามกำหนดจริง', 'PLAYER', 'NPC', { minAgeMonths: 132, minInt: 18, requiresKnownActor: true }, {}, 1, ['literacy', 'analysis'], 'VERY_LOW', 'education', 'resolve_delayed_application', STD_OUTCOMES],
  ['bp_offer_household_chores', 'OFFER_ASSISTANCE', 'family_labor', 'ช่วยแบ่งเบาภาระงานบ้านและดูแลคนในครอบครัว', 'ลงมือช่วยงานประจำวันตามวัยและกำลังกายจริง', 'PLAYER', 'NPC', { minAgeMonths: 48, requiresKnownActor: true }, {}, 1, ['household'], 'VERY_LOW', 'family', 'resolve_family_support', SAFE_OUTCOMES],
  ['bp_offer_equipment_repair', 'OFFER_ASSISTANCE', 'craft_repair', 'ช่วยซ่อมบำรุงอุปกรณ์และเครื่องมือที่ชำรุด', 'ลงมือปรับแต่งและซ่อมแซมด้วยวัสดุที่จัดหาได้', 'PLAYER', 'NPC', { minAgeMonths: 144, minInt: 16, minMoney: 30 }, { money: 30 }, 1, ['crafting', 'engineering'], 'LOW', 'craft', 'resolve_assist_npc', STD_OUTCOMES],
  ['bp_offer_medical_care', 'OFFER_ASSISTANCE', 'first_aid_support', 'ดูแลอาการบาดเจ็บและช่วยจัดหาเวชภัณฑ์พื้นฐาน', 'ช่วยฟื้นฟูสุขภาพของคนใกล้ชิดตามความรู้ทางการแพทย์ที่มี', 'PLAYER', 'NPC', { minAgeMonths: 144, minInt: 18, minMoney: 40 }, { money: 40 }, 1, ['medicine', 'herbalism'], 'LOW', 'health', 'resolve_assist_npc', STD_OUTCOMES],
  ['bp_request_mentor_guidance', 'REQUEST_ASSISTANCE', 'ask_mentorship', 'ขอคำแนะนำเชิงโครงสร้างจากผู้มีประสบการณ์', 'เสนอความตั้งใจและขอรับคำชี้แนะตามตารางเวลาที่อีกฝ่ายสะดวก', 'PLAYER', 'NPC', { minAgeMonths: 72, requiresKnownActor: true }, {}, 1, ['communication'], 'LOW', 'education', 'resolve_social_request', SOC_OUTCOMES],
  ['bp_request_career_referral', 'REQUEST_ASSISTANCE', 'ask_recommendation', 'ขอให้คนรู้จักช่วยแนะนำช่องทางสมัครงานตามคุณสมบัติจริง', 'ขอคำรับรองบนพื้นฐานของความสัมพันธ์และผลงานที่ผ่านมา', 'PLAYER', 'NPC', { minAgeMonths: 180, requiresKnownActor: true }, {}, 1, ['communication'], 'LOW', 'career', 'resolve_social_request', SOC_OUTCOMES],
  ['bp_request_family_loan', 'REQUEST_ASSISTANCE', 'family_capital', 'ปรึกษาครอบครัวเพื่อขอยืมทุนตั้งต้นพร้อมแผนคืนเงิน', 'เจรจาเรื่องเงินทุนอย่างโปร่งใสโดยขึ้นกับฐานะจริงของครอบครัว', 'PLAYER', 'NPC', { minAgeMonths: 180, requiresKnownActor: true }, {}, 1, ['finance', 'communication'], 'LOW', 'economy', 'resolve_social_request', SOC_OUTCOMES],
  ['bp_request_research_review', 'REQUEST_ASSISTANCE', 'peer_review', 'ส่งร่างงานวิจัยให้ผู้เชี่ยวชาญช่วยตรวจทานข้อบกพร่อง', 'ขอข้อเสนอแนะทางวิชาการจากนักวิจัยที่รู้จักกัน', 'PLAYER', 'NPC', { minAgeMonths: 168, minInt: 24, requiresKnownActor: true }, {}, 1, ['research'], 'LOW', 'research', 'resolve_social_request', SOC_OUTCOMES],
  ['bp_request_team_backup', 'REQUEST_ASSISTANCE', 'squad_support', 'ประสานงานขอทีมสนับสนุนสำหรับภารกิจภาคสนาม', 'จัดแบ่งหน้าที่รับผิดชอบและค่าตอบแทนตามความเสี่ยงจริง', 'PLAYER', 'NPC', { minAgeMonths: 180, minMoney: 60, requiresKnownActor: true }, { money: 60 }, 1, ['tactics', 'leadership'], 'MODERATE', 'mission', 'resolve_social_request', SOC_OUTCOMES],
  ['bp_comfort_friend_listening', 'OFFER_ASSISTANCE', 'empathetic_listening', 'รับฟังปัญหาของอีกฝ่ายอย่างตั้งใจโดยไม่เร่งตัดสิน', 'เปิดพื้นที่สนทนาและเคารพการตัดสินใจของอีกฝ่าย', 'PLAYER', 'NPC', { minAgeMonths: 60, requiresKnownActor: true }, {}, 0, ['empathy'], 'VERY_LOW', 'relationship', 'resolve_family_support', SAFE_OUTCOMES],

  // Negotiation, Commitment, Decline & Deferral (23-36)
  ['bp_negotiate_role_scope', 'NEGOTIATE', 'scope_bargaining', 'เจรจาปรับขอบเขตหน้าที่และเงื่อนไขความรับผิดชอบ', 'เสนอเงื่อนไขการทำงานที่สอดคล้องกับเวลาและความเชี่ยวชาญจริง', 'PLAYER', 'ORGANIZATION', { minAgeMonths: 168, minCharisma: 16 }, {}, 1, ['negotiation'], 'LOW', 'career', 'resolve_negotiation', SOC_OUTCOMES],
  ['bp_negotiate_compensation', 'NEGOTIATE', 'salary_terms', 'เจรจาค่าตอบแทนและส่วนแบ่งทรัพยากรอย่างเป็นทางการ', 'ยื่นข้อเสนอปรับค่าตอบแทนตามมูลค่างานและงบขององค์กร', 'PLAYER', 'ORGANIZATION', { minAgeMonths: 180, minCharisma: 18 }, {}, 1, ['negotiation', 'finance'], 'LOW', 'economy', 'resolve_negotiation', SOC_OUTCOMES],
  ['bp_negotiate_trade_route', 'NEGOTIATE', 'merchant_terms', 'เจรจาเงื่อนไขขนส่งและส่วนแบ่งกำไรกับคู่ค้า', 'ตกลงเรื่องต้นทุน ความรับผิดชอบความเสี่ยง และรอบการชำระเงิน', 'PLAYER', 'NPC', { minAgeMonths: 180, minCharisma: 16, minMoney: 80 }, { money: 80 }, 1, ['commerce', 'negotiation'], 'MODERATE', 'economy', 'resolve_negotiation', SOC_OUTCOMES],
  ['bp_negotiate_diplomatic_truce', 'NEGOTIATE', 'faction_mediation', 'เสนอแนวทางเจรจาลดความขัดแย้งระหว่างฝ่ายที่เกี่ยวข้อง', 'ใช้ข้อมูลและสถานะความน่าเชื่อถือเป็นตัวกลางหาข้อตกลงร่วม', 'PLAYER', 'WORLD', { minAgeMonths: 216, minCharisma: 28, minInt: 24 }, {}, 2, ['diplomacy', 'negotiation'], 'MODERATE', 'politics', 'resolve_world_diplomacy', SOC_OUTCOMES],
  ['bp_accept_commitment_std', 'ACCEPT_COMMITMENT', 'formal_accept', 'ตอบรับข้อเสนอและบันทึกภาระผูกพันตามเงื่อนไขจริง', 'ตกลงเข้าร่วมโดยยอมรับต้นทุนเวลาและหน้าที่ที่กำหนดไว้', 'PLAYER', 'ORGANIZATION', { minAgeMonths: 108 }, {}, 1, ['discipline'], 'LOW', 'story_arc', 'resolve_accept_commitment', SAFE_OUTCOMES],
  ['bp_accept_apprenticeship', 'ACCEPT_COMMITMENT', 'mentor_bond', 'ตอบรับการฝากตัวเป็นศิษย์และจัดตารางฝึกฝนต่อเนื่อง', 'เข้าร่วมฝึกฝนกับอาจารย์อย่างเป็นระบบตามเงื่อนไขที่ตกลง', 'PLAYER', 'NPC', { minAgeMonths: 120, requiresKnownActor: true }, { money: 30 }, 1, ['discipline'], 'LOW', 'education', 'resolve_accept_commitment', SAFE_OUTCOMES],
  ['bp_accept_project_role', 'ACCEPT_COMMITMENT', 'project_join', 'ตกลงเข้าร่วมโครงการตามบทบาทที่ผ่านคุณสมบัติ', 'ลงชื่อรับผิดชอบงานในโครงการและจัดสรรเวลาในเดือนนี้', 'PLAYER', 'PROJECT', { minAgeMonths: 168 }, {}, 1, ['teamwork'], 'LOW', 'research', 'resolve_accept_commitment', STD_OUTCOMES],
  ['bp_accept_family_duty', 'ACCEPT_COMMITMENT', 'family_promise', 'รับปากดูแลธุระสำคัญของครอบครัวตามกำหนดเวลา', 'จัดลำดับความสำคัญให้ครอบครัวและบันทึกคำสัญญาไว้จริง', 'PLAYER', 'NPC', { minAgeMonths: 84, requiresKnownActor: true }, {}, 1, ['household'], 'VERY_LOW', 'family', 'resolve_accept_commitment', SAFE_OUTCOMES],
  ['bp_decline_politely', 'DECLINE', 'polite_refusal', 'ปฏิเสธอย่างสุภาพโดยให้เหตุผลตามตารางชีวิตปัจจุบัน', 'รักษาความสัมพันธ์ไว้โดยไม่สร้างภาระผูกพันเกินกำลัง', 'PLAYER', 'NPC', { minAgeMonths: 48 }, {}, 0, ['communication'], 'VERY_LOW', 'story_arc', 'resolve_decline', ['SUCCESS']],
  ['bp_decline_and_refer_other', 'DECLINE', 'refer_alternative', 'ปฏิเสธและแนะนำบุคคลอื่นที่มีความเหมาะสมแทน', 'เปิดทางให้องค์กรหรือผู้เสนอพิจารณาผู้สมัครรายอื่นแทนตน', 'PLAYER', 'ORGANIZATION', { minAgeMonths: 156 }, {}, 0, ['communication', 'leadership'], 'VERY_LOW', 'organization', 'resolve_decline_refer', ['SUCCESS']],
  ['bp_delay_decision_briefly', 'DELAY', 'request_review_time', 'ขอเวลาทบทวนเงื่อนไขและตอบกลับก่อนหมดเขต', 'เลื่อนการตัดสินใจออกไปชั่วคราวโดยยังอยู่ภายใต้กำหนดหมดอายุจริง', 'PLAYER', 'ORGANIZATION', { minAgeMonths: 96 }, {}, 0, ['planning'], 'VERY_LOW', 'story_arc', 'resolve_defer', ['DEFERRED']],
  ['bp_delay_plan_reschedule', 'DELAY', 'adjust_schedule', 'ปรับกำหนดการเพื่อลดการชนกันของภาระผูกพัน', 'เลื่อนลำดับงานรองออกไปเพื่อไม่ให้ทรัพยากรชนกัน', 'PLAYER', 'SELF', { minAgeMonths: 120 }, {}, 0, ['planning'], 'VERY_LOW', 'story_arc', 'resolve_defer', ['DEFERRED']],
  ['bp_withdraw_from_commitment', 'WITHDRAW', 'formal_withdrawal', 'ขอถอนตัวจากภาระผูกพันอย่างเป็นทางการ', 'ยุติบทบาทในโครงการหรือข้อตกลงพร้อมรับผลกระทบด้านความน่าเชื่อถือตามจริง', 'PLAYER', 'ORGANIZATION', { minAgeMonths: 132 }, {}, 0, ['communication'], 'LOW', 'story_arc', 'resolve_withdraw', ['CANCELLED', 'SUCCESS']],
  ['bp_change_life_plan', 'CHANGE_PLAN', 'strategic_pivot', 'ทบทวนเป้าหมายและปรับทิศทางแผนชีวิตใหม่', 'ปรับเป้าหมายหลักให้สอดคล้องกับสถานะและโอกาสปัจจุบัน', 'PLAYER', 'SELF', { minAgeMonths: 144 }, {}, 1, ['planning'], 'VERY_LOW', 'personal_story', 'resolve_change_plan', ['SUCCESS']],

  // Training, Education & Mastery (37-50)
  ['bp_train_with_mentor_basics', 'TRAIN_WITH_MENTOR', 'guided_drill', 'ฝึกพื้นฐานอย่างใกล้ชิดภายใต้การดูแลของอาจารย์', 'ฝึกทักษะตามลำดับขั้นเพื่อสร้างความชำนาญอย่างปลอดภัย', 'PLAYER', 'NPC', { minAgeMonths: 84, requiresKnownActor: true }, { hp: 3 }, 1, ['discipline'], 'LOW', 'training', 'resolve_training', STD_OUTCOMES],
  ['bp_train_combat_sparring', 'TRAIN_WITH_MENTOR', 'controlled_sparring', 'ฝึกประลองเชิงยุทธ์แบบควบคุมความเสี่ยง', 'ฝึกปฏิกิริยาและจังหวะการป้องกันตัวพร้อมดูแลอาการบาดเจ็บ', 'PLAYER', 'NPC', { minAgeMonths: 144, minCombat: 12 }, { hp: 6 }, 1, ['combat_basics'], 'MODERATE', 'training', 'resolve_training', STD_OUTCOMES],
  ['bp_train_mana_control', 'TRAIN_WITH_MENTOR', 'mana_circulation', 'ฝึกควบคุมการไหลเวียนมานาและเสถียรภาพของวงเวท', 'ปรับจังหวะการร่ายเวทเพื่อลดความสูญเปล่าของพลัง', 'PLAYER', 'SELF', { minAgeMonths: 144, requiresAwakened: true }, { hp: 4 }, 1, ['mana_theory'], 'LOW', 'magic', 'resolve_training', STD_OUTCOMES],
  ['bp_train_gate_tactics', 'TRAIN_WITH_MENTOR', 'squad_formation_drill', 'ฝึกการจัดรูปขบวนและการรับมือสถานการณ์ในเกต', 'ซ้อมการสื่อสารและแผนถอยฉุกเฉินร่วมกับทีมภาคสนาม', 'PLAYER', 'ORGANIZATION', { minAgeMonths: 168, requiresFirstGateOpened: true }, { hp: 5, money: 25 }, 1, ['tactics'], 'MODERATE', 'mission', 'resolve_training', STD_OUTCOMES],
  ['bp_study_exam_preparation', 'PREPARE_RESOURCES', 'focused_exam_prep', 'จัดตารางทบทวนเนื้อหาและทำแบบฝึกหัดเตรียมสอบ', 'เตรียมความพร้อมอย่างเป็นระบบเพื่อรอผลสอบตามรอบจริง', 'PLAYER', 'SELF', { minAgeMonths: 84 }, {}, 1, ['literacy'], 'VERY_LOW', 'education', 'resolve_delayed_application', STD_OUTCOMES],
  ['bp_study_foreign_doctrine', 'TRAIN_WITH_MENTOR', 'comparative_study', 'ศึกษาตำราศาสตร์วิชาจากต่างแดนเพื่อเทียบเคียงทฤษฎี', 'ขยายกรอบความรู้ผ่านเอกสารและคำอธิบายของผู้เชี่ยวชาญ', 'PLAYER', 'SELF', { minAgeMonths: 156, minInt: 20, minMoney: 35 }, { money: 35 }, 1, ['research', 'lore'], 'LOW', 'education', 'resolve_study_assist', STD_OUTCOMES],
  ['bp_develop_custom_technique', 'PROPOSE_RESEARCH', 'technique_iteration', 'ทดลองปรับปรุงกระบวนท่าหรือรูปแบบการใช้ทักษะเฉพาะตัว', 'บันทึกผลทดลองซ้ำเพื่อพัฒนาความชำนาญอย่างเป็นขั้นตอน', 'PLAYER', 'SELF', { minAgeMonths: 168, minInt: 20, minCombat: 18 }, { hp: 5, money: 40 }, 2, ['discipline', 'analysis'], 'MODERATE', 'mastery', 'resolve_research_progress', STD_OUTCOMES],
  ['bp_craft_prototype_item', 'PREPARE_RESOURCES', 'workshop_prototype', 'ลงมือสร้างชิ้นงานต้นแบบจากวัตถุดิบที่มีอยู่จริง', 'ทดลองประกอบและทดสอบคุณภาพชิ้นงานในโรงช่าง', 'PLAYER', 'PROJECT', { minAgeMonths: 156, minInt: 18, minMoney: 60 }, { money: 60 }, 1, ['crafting'], 'LOW', 'craft', 'resolve_craft_work', STD_OUTCOMES],
  ['bp_write_teaching_manual', 'SHARE_KNOWLEDGE', 'author_treatise', 'เรียบเรียงประสบการณ์และหลักการเป็นตำราบันทึกถาวร', 'จัดทำเอกสารวิชาการเพื่อให้ศิษย์หรือลูกหลานศึกษาต่อได้จริง', 'PLAYER', 'SELF', { minAgeMonths: 240, minInt: 28, minMoney: 50 }, { money: 50 }, 2, ['literacy', 'teaching'], 'VERY_LOW', 'legacy', 'resolve_create_legacy_manual', STD_OUTCOMES],
  ['bp_teach_junior_class', 'SHARE_KNOWLEDGE', 'group_instruction', 'เปิดชั่วโมงถ่ายทอดความรู้และตรวจแบบฝึกหัดให้ผู้เรียนรุ่นใหม่', 'แบ่งปันทักษะผ่านการสอนจริงโดยไม่คัดลอกความทรงจำ', 'PLAYER', 'NPC', { minAgeMonths: 204, minInt: 22 }, {}, 1, ['teaching'], 'VERY_LOW', 'education', 'resolve_share_knowledge', STD_OUTCOMES],
  ['bp_teach_heir_directly', 'SHARE_KNOWLEDGE', 'generational_mentoring', 'สอนหลักการและประสบการณ์ให้ลูกหลานทีละขั้นตอน', 'ส่งต่อความรู้ผ่านการเรียนรู้จริงเพื่อให้ผู้สืบทอดพัฒนาทักษะได้เอง', 'PLAYER', 'NPC', { minAgeMonths: 240, requiresKnownActor: true }, {}, 1, ['teaching', 'family'], 'VERY_LOW', 'legacy', 'resolve_teach_heir', STD_OUTCOMES],
  ['bp_rehabilitate_after_injury', 'PREPARE_RESOURCES', 'structured_recovery', 'เข้าโปรแกรมฟื้นฟูร่างกายและปรับแผนอาชีพหลังบาดเจ็บ', 'ดูแลสุขภาพตามขั้นตอนและประเมินบทบาทงานที่ปลอดภัยกว่า', 'PLAYER', 'SELF', { minAgeMonths: 144, minMoney: 40 }, { money: 40 }, 1, ['medicine', 'discipline'], 'VERY_LOW', 'health', 'resolve_recovery', SAFE_OUTCOMES],
  ['bp_practice_childhood_hobby', 'PREPARE_RESOURCES', 'early_interest_activity', 'ลองทำกิจกรรมตามความสนใจเพื่อค้นหาสิ่งที่ถนัด', 'ใช้เวลาว่างอย่างสร้างสรรค์ตามช่วงวัยโดยไม่เร่งรัดพลังพิเศษ', 'PLAYER', 'SELF', { minAgeMonths: 48, maxAgeMonths: 143 }, {}, 1, ['curiosity'], 'VERY_LOW', 'childhood', 'resolve_childhood_growth', SAFE_OUTCOMES],
  ['bp_attend_community_festival', 'SHARE_KNOWLEDGE', 'local_participation', 'เข้าร่วมกิจกรรมชุมชนเพื่อสร้างความคุ้นเคยกับผู้คนในพื้นที่', 'ร่วมกิจกรรมท้องถิ่นตามบริบทวัฒนธรรมและช่วงวัย', 'PLAYER', 'WORLD', { minAgeMonths: 48 }, {}, 0, ['communication'], 'VERY_LOW', 'relationship', 'resolve_community_action', SAFE_OUTCOMES],

  // Career, Business, Research & Organizations (51-68)
  ['bp_apply_for_entry_role', 'APPLY_FOR_POSITION', 'formal_application', 'ยื่นใบสมัครงานพร้อมหลักฐานการศึกษาและประสบการณ์', 'เข้าสู่กระบวนการคัดเลือกขององค์กรและรอผลตามกำหนดจริง', 'PLAYER', 'ORGANIZATION', { minAgeMonths: 180 }, {}, 1, ['communication'], 'LOW', 'career', 'resolve_delayed_application', SOC_OUTCOMES],
  ['bp_apply_for_specialist_post', 'APPLY_FOR_POSITION', 'credential_review', 'สมัครตำแหน่งผู้เชี่ยวชาญโดยอ้างอิงผลงานและทักษะจริง', 'ส่งแฟ้มผลงานให้คณะกรรมการขององค์กรพิจารณา', 'PLAYER', 'ORGANIZATION', { minAgeMonths: 204, minInt: 24 }, {}, 1, ['analysis', 'leadership'], 'LOW', 'career', 'resolve_delayed_application', SOC_OUTCOMES],
  ['bp_apply_guild_registration', 'APPLY_FOR_POSITION', 'guild_license', 'ยื่นคำร้องขึ้นทะเบียนและรับการประเมินมาตรฐานกิลด์', 'ผ่านการตรวจคุณสมบัติตามระเบียบของกิลด์อย่างเป็นทางการ', 'PLAYER', 'ORGANIZATION', { minAgeMonths: 168, minMoney: 30 }, { money: 30 }, 1, ['discipline'], 'LOW', 'organization', 'resolve_delayed_application', SOC_OUTCOMES],
  ['bp_propose_research_grant', 'PROPOSE_RESEARCH', 'grant_proposal', 'เขียนข้อเสนอโครงการวิจัยเพื่อขอรับการสนับสนุนงบประมาณ', 'ระบุวัตถุประสงค์ ต้นทุน และผลที่คาดว่าจะเข้าสู่ระบบวิจัยจริง', 'PLAYER', 'ORGANIZATION', { minAgeMonths: 180, minInt: 26 }, { money: 30 }, 1, ['research', 'analysis'], 'LOW', 'research', 'resolve_research_progress', SOC_OUTCOMES],
  ['bp_propose_gate_device_rnd', 'PROPOSE_RESEARCH', 'equipment_engineering', 'เสนอโครงการพัฒนาอุปกรณ์สนับสนุนการทำงานในยุคเกต', 'ออกแบบและทดสอบต้นแบบอุปกรณ์จากวัสดุที่หาได้จริง', 'PLAYER', 'PROJECT', { minAgeMonths: 180, minInt: 26, minMoney: 100, requiresFirstGateOpened: true }, { money: 100 }, 2, ['engineering', 'research'], 'MODERATE', 'research', 'resolve_research_progress', STD_OUTCOMES],
  ['bp_propose_magic_theory_paper', 'PROPOSE_RESEARCH', 'arcane_publication', 'นำเสนอสมมติฐานศาสตร์เวทต่อสภาวิชาการเพื่อรับการตรวจสอบ', 'ส่งผลทดลองให้สถาบันเวทมนตร์ประเมินความถูกต้อง', 'PLAYER', 'ORGANIZATION', { minAgeMonths: 168, minInt: 26, requiresAwakened: true }, { money: 40 }, 1, ['mana_theory', 'research'], 'LOW', 'magic', 'resolve_research_progress', SOC_OUTCOMES],
  ['bp_establish_small_venture', 'ESTABLISH_PARTNERSHIP', 'business_founding', 'ระดมทุนส่วนตัวจัดตั้งกิจการขนาดเล็กอย่างเป็นระบบ', 'จดทะเบียนกิจการและจัดหาวัตถุดิบเริ่มต้นจากทุนที่มีอยู่จริง', 'PLAYER', 'ORGANIZATION', { minAgeMonths: 204, minMoney: 300 }, { money: 300 }, 2, ['commerce', 'accounting'], 'MODERATE', 'economy', 'resolve_business_step', STD_OUTCOMES],
  ['bp_establish_joint_partnership', 'ESTABLISH_PARTNERSHIP', 'co_founder_agreement', 'ลงนามร่วมทุนและแบ่งความรับผิดชอบกับพันธมิตรที่รู้จัก', 'ผูกข้อตกลงหุ้นส่วนโดยตรวจความพร้อมและงบของทั้งสองฝ่าย', 'PLAYER', 'NPC', { minAgeMonths: 192, minMoney: 150, requiresKnownActor: true }, { money: 150 }, 1, ['commerce', 'negotiation'], 'MODERATE', 'economy', 'resolve_business_step', SOC_OUTCOMES],
  ['bp_establish_academy_school', 'ESTABLISH_PARTNERSHIP', 'institution_founding', 'ก่อตั้งสำนักหรือสถาบันถ่ายทอดความรู้ด้วยทุนและชื่อเสียงจริง', 'จัดตั้งสถาบันที่สามารถดำเนินกิจการต่อเนื่องข้ามรุ่นได้', 'PLAYER', 'ORGANIZATION', { minAgeMonths: 264, minMoney: 500, minInt: 28 }, { money: 500 }, 2, ['leadership', 'teaching'], 'MODERATE', 'legacy', 'resolve_found_institution', STD_OUTCOMES],
  ['bp_establish_hunter_guild', 'ESTABLISH_PARTNERSHIP', 'guild_charter', 'ยื่นจัดตั้งกิลด์ภาคสนามพร้อมทุนสำรองและสมาชิกเริ่มต้น', 'ตั้งองค์กรตามกฎหมายยุคเกตพร้อมระบบบริหารสัญญา', 'PLAYER', 'ORGANIZATION', { minAgeMonths: 216, minMoney: 450, requiresFirstGateOpened: true }, { money: 450 }, 2, ['leadership', 'tactics'], 'HIGH', 'organization', 'resolve_found_institution', STD_OUTCOMES],
  ['bp_delegate_org_task', 'PREPARE_RESOURCES', 'delegation', 'มอบหมายงานรองให้ผู้ร่วมงานที่มีความเชี่ยวชาญดูแลแทน', 'ลดภาระงานชนกันโดยจัดสรรหน้าที่ตามความถนัดของทีม', 'PLAYER', 'NPC', { minAgeMonths: 192, minMoney: 40, requiresKnownActor: true }, { money: 40 }, 0, ['leadership'], 'LOW', 'organization', 'resolve_org_management', STD_OUTCOMES],
  ['bp_reduce_project_scope', 'CHANGE_PLAN', 'scope_trim', 'ปรับลดขอบเขตโครงการให้เหมาะสมกับงบประมาณและเวลาที่มี', 'รักษาเป้าหมายแกนหลักไว้เพื่อหลีกเลี่ยงความล้มเหลวจากการเกินกำลัง', 'PLAYER', 'PROJECT', { minAgeMonths: 168 }, {}, 0, ['planning'], 'VERY_LOW', 'research', 'resolve_org_management', SAFE_OUTCOMES],
  ['bp_prepare_venture_capital', 'PREPARE_RESOURCES', 'capital_reserve', 'กันเงินสำรองและจัดซื้อวัตถุดิบล่วงหน้าเพื่อลดความเสี่ยง', 'เตรียมสภาพคล่องให้พร้อมก่อนขยายการผลิตหรือการค้า', 'PLAYER', 'SELF', { minAgeMonths: 180, minMoney: 100 }, { money: 100 }, 1, ['accounting'], 'LOW', 'economy', 'resolve_business_step', SAFE_OUTCOMES],
  ['bp_expand_trade_network', 'ESTABLISH_PARTNERSHIP', 'inter_region_trade', 'เชื่อมเส้นทางค้าขายข้ามเมืองผ่านตัวแทนที่เชื่อถือได้', 'ขยายช่องทางจำหน่ายโดยคำนึงถึงต้นทุนขนส่งและความเสี่ยงเส้นทาง', 'PLAYER', 'WORLD', { minAgeMonths: 204, minMoney: 180, minCharisma: 18 }, { money: 180 }, 2, ['commerce'], 'MODERATE', 'economy', 'resolve_business_step', STD_OUTCOMES],
  ['bp_share_research_openly', 'SHARE_KNOWLEDGE', 'open_publication', 'เผยแพร่ผลวิจัยให้สาธารณะและองค์กรพันธมิตรนำไปต่อยอด', 'เร่งการนำความรู้ไปใช้จริงในสังคมและเพิ่มความน่าเชื่อถือทางวิชาการ', 'PLAYER', 'WORLD', { minAgeMonths: 180, minInt: 24 }, {}, 1, ['research'], 'VERY_LOW', 'research', 'resolve_share_knowledge', SAFE_OUTCOMES],
  ['bp_seek_mediation_council', 'SEEK_MEDIATION', 'neutral_arbitration', 'ขอให้คนกลางหรือสภาวิชาชีพช่วยไกล่เกลี่ยข้อพิพาท', 'แก้ปัญหาความขัดแย้งด้วยกติกาแทนการปะทะโดยตรง', 'PLAYER', 'ORGANIZATION', { minAgeMonths: 168, minCharisma: 14 }, { money: 20 }, 1, ['diplomacy', 'communication'], 'LOW', 'relationship', 'resolve_mediation', SOC_OUTCOMES],
  ['bp_seek_family_council', 'SEEK_MEDIATION', 'household_discussion', 'เปิดวงสนทนาภายในครอบครัวเพื่อจัดสรรหน้าที่ร่วมกัน', 'หาทางออกที่เคารพข้อจำกัดและเป้าหมายของสมาชิกทุกคน', 'PLAYER', 'NPC', { minAgeMonths: 120, requiresKnownActor: true }, {}, 0, ['empathy', 'communication'], 'VERY_LOW', 'family', 'resolve_mediation', SAFE_OUTCOMES],
  ['bp_support_civilian_relief', 'OFFER_ASSISTANCE', 'community_aid', 'ร่วมจัดส่งเสบียงและช่วยเหลือพลเรือนในพื้นที่ได้รับผลกระทบ', 'มีส่วนร่วมในบทบาทพลเรือนหรือผู้สนับสนุนโดยไม่จำเป็นต้องออกรบ', 'PLAYER', 'WORLD', { minAgeMonths: 156, minMoney: 60 }, { money: 60 }, 1, ['logistics', 'empathy'], 'LOW', 'world_story', 'resolve_world_contribution', STD_OUTCOMES],

  // Adventure, Missions, World Main Story & Aftermath (69-80)
  ['bp_join_escort_expedition', 'ACCEPT_COMMITMENT', 'caravan_escort', 'รับงานคุ้มกันขบวนเดินทางและสำรวจเส้นทางต่างเมือง', 'ปฏิบัติภารกิจภาคสนามตามระดับความเสี่ยงและรับค่าจ้างจากผู้ว่าจ้างจริง', 'PLAYER', 'WORLD', { minAgeMonths: 180, minCombat: 18 }, { hp: 8 }, 1, ['combat_basics', 'navigation'], 'MODERATE', 'mission', 'resolve_mission_step', STD_OUTCOMES],
  ['bp_join_gate_survey_team', 'ACCEPT_COMMITMENT', 'gate_expedition', 'เข้าร่วมทีมสำรวจเกตตามบทบาทและระดับพลังที่ผ่านเกณฑ์', 'เก็บข้อมูลและทรัพยากรจากเกตภายใต้ระเบียบความปลอดภัยขององค์กร', 'PLAYER', 'PROJECT', { minAgeMonths: 180, minCombat: 20, requiresAwakened: true, requiresFirstGateOpened: true }, { hp: 10 }, 1, ['tactics', 'gate_survey'], 'HIGH', 'mission', 'resolve_mission_step', STD_OUTCOMES],
  ['bp_join_support_logistics', 'ACCEPT_COMMITMENT', 'non_combat_support', 'รับหน้าที่ด้านข้อมูล การแพทย์ หรือเสบียงให้ทีมภาคสนาม', 'สนับสนุนภารกิจด้วยทักษะเฉพาะทางโดยเหมาะกับผู้ไม่ตื่นพลังหรือพลเรือน', 'PLAYER', 'ORGANIZATION', { minAgeMonths: 168, minInt: 18 }, { money: 20 }, 1, ['logistics', 'analysis'], 'LOW', 'mission', 'resolve_mission_step', STD_OUTCOMES],
  ['bp_form_mission_squad', 'ESTABLISH_PARTNERSHIP', 'team_assembly', 'รวบรวมสมาชิกที่ไว้ใจได้เพื่อจัดตั้งทีมภารกิจร่วมกัน', 'คัดเลือกเพื่อนร่วมทีมจาก NPC ที่มีชีวิตและเป้าหมายสอดคล้องกัน', 'PLAYER', 'NPC', { minAgeMonths: 180, minCharisma: 16, requiresKnownActor: true }, { money: 50 }, 1, ['leadership', 'tactics'], 'MODERATE', 'mission', 'resolve_org_management', SOC_OUTCOMES],
  ['bp_contribute_world_research', 'PROPOSE_RESEARCH', 'crisis_solution_study', 'ส่งข้อมูลและผลวิเคราะห์เพื่อช่วยคลี่คลายวิกฤตระดับโลก', 'มีส่วนร่วมในฐานะผู้เชี่ยวชาญหรือผู้สนับสนุนทางวิชาการ', 'PLAYER', 'WORLD', { minAgeMonths: 180, minInt: 26 }, { money: 50 }, 1, ['research', 'analysis'], 'LOW', 'world_story', 'resolve_world_contribution', STD_OUTCOMES],
  ['bp_contribute_world_defense', 'ACCEPT_COMMITMENT', 'frontline_defense', 'เข้าร่วมแนวป้องกันพื้นที่สำคัญตามกำลังความสามารถจริง', 'ปฏิบัติหน้าที่ภาคสนามเพื่อลดความเสียหายต่อเมืองและประชากร', 'PLAYER', 'WORLD', { minAgeMonths: 180, minCombat: 28 }, { hp: 14 }, 1, ['combat_basics', 'tactics'], 'VERY_HIGH', 'world_story', 'resolve_world_contribution', STD_OUTCOMES],
  ['bp_observe_world_quietly', 'DECLINE', 'civilian_observer', 'ติดตามข่าวสารจากระยะห่างและมุ่งดูแลชีวิตประจำวันต่อไป', 'เลือกบทบาทผู้สังเกตการณ์โดยปล่อยให้ฝ่ายต่างๆ ในโลกดำเนินเรื่องต่อเอง', 'PLAYER', 'SELF', { minAgeMonths: 48 }, {}, 0, ['planning'], 'VERY_LOW', 'world_story', 'resolve_observer_stance', ['SUCCESS']],
  ['bp_rebuild_aftermath_district', 'OFFER_ASSISTANCE', 'reconstruction_effort', 'เข้าร่วมโครงการฟื้นฟูเศรษฐกิจและโครงสร้างหลังวิกฤตคลี่คลาย', 'ลงแรงหรือสมทบทุนช่วยฟื้นฟูชุมชนในช่วงเวลา Aftermath จริง', 'PLAYER', 'WORLD', { minAgeMonths: 180, minMoney: 80 }, { money: 80 }, 1, ['logistics', 'commerce'], 'LOW', 'aftermath', 'resolve_aftermath_action', STD_OUTCOMES],
  ['bp_adapt_post_retirement', 'CHANGE_PLAN', 'retirement_transition', 'วางแผนถ่ายโอนงานภาคสนามและก้าวสู่บทบาทที่ปรึกษา', 'ปรับจังหวะชีวิตหลังเกษียณจากการต่อสู้ไปสู่งานสอนหรือบริหาร', 'PLAYER', 'SELF', { minAgeMonths: 360 }, {}, 1, ['leadership', 'planning'], 'VERY_LOW', 'personal_story', 'resolve_change_plan', SAFE_OUTCOMES],
  ['bp_resolve_resource_conflict', 'NEGOTIATE', 'priority_rebalance', 'จัดสรรเวลาและงบประมาณใหม่เพื่อไม่ให้โครงการชนกัน', 'เลือกเป้าหมายหลักและเลื่อนโครงการรองออกไปอย่างชัดเจน', 'PLAYER', 'SELF', { minAgeMonths: 144 }, {}, 0, ['planning'], 'VERY_LOW', 'intersection', 'resolve_conflict_rebalance', SAFE_OUTCOMES],
  ['bp_honor_past_callback', 'SHARE_KNOWLEDGE', 'shared_memory_reunion', 'รื้อฟื้นความทรงจำร่วมและต่อยอดความร่วมมือจากความสัมพันธ์เดิม', 'เชื่อมประสบการณ์ในอดีตเข้ากับโอกาสและทักษะจริงในปัจจุบัน', 'PLAYER', 'NPC', { minAgeMonths: 144, requiresKnownActor: true }, {}, 0, ['communication', 'empathy'], 'VERY_LOW', 'callback', 'resolve_callback_bond', SAFE_OUTCOMES],
  ['bp_record_family_chronicle', 'SHARE_KNOWLEDGE', 'dynasty_archive', 'บันทึกประวัติครอบครัวและข้อคิดจากประสบการณ์จริงไว้ให้รุ่นหลัง', 'จัดเก็บบันทึกมรดกทางปัญญาโดยไม่ปลอมแปลงความสำเร็จย้อนหลัง', 'PLAYER', 'SELF', { minAgeMonths: 216 }, { money: 20 }, 1, ['literacy', 'history'], 'VERY_LOW', 'legacy', 'resolve_create_legacy_manual', SAFE_OUTCOMES]
];

export const ACTION_BLUEPRINTS_80: NarrativeActionBlueprint[] = BLUEPRINT_SEEDS.map((s) => ({
  blueprintId: s[0],
  intent: s[1],
  method: s[2],
  labelTh: s[3],
  descriptionTh: s[4],
  actorScope: s[5],
  targetScope: s[6],
  eligibility: s[7],
  resourceCost: s[8],
  timeCostMonths: s[9],
  relevantSkills: s[10],
  riskLevel: s[11],
  expectedEffectDomain: s[12],
  outcomeResolverId: s[13],
  allowedOutcomes: s[14]
}));

// =========================================================================
// 3. 100 CAUSAL FOLLOW-UP RULES (Section 16, 17, 36 — Non-Recursive DAG)
// =========================================================================
interface FollowUpSpec {
  key: string;
  triggerIntent: string;
  worldScope: WorldType | 'common';
  horizon: CausalHorizon;
  minDelay: number;
  maxDelay: number;
  linkType: CausalRelationshipType;
  requiresAlive: boolean;
  requiresOrg: boolean;
  handler: string;
  descTh: string;
  callbackKey?: string;
}

const FOLLOWUP_SPECS: FollowUpSpec[] = [
  // Immediate & Short-Term (1-30)
  { key: 'fu_001_study_habit_gain', triggerIntent: 'OFFER_ASSISTANCE', worldScope: 'common', horizon: 'SHORT_TERM', minDelay: 2, maxDelay: 4, linkType: 'DIRECT_CAUSE', requiresAlive: true, requiresOrg: false, handler: 'handle_npc_skill_growth', descTh: 'เพื่อนที่ได้รับความช่วยเหลือด้านการเรียนพัฒนาความรู้ขึ้นจริง', callbackKey: 'cb_childhood_study' },
  { key: 'fu_002_exam_result_notice', triggerIntent: 'PREPARE_RESOURCES', worldScope: 'common', horizon: 'SHORT_TERM', minDelay: 2, maxDelay: 3, linkType: 'DIRECT_CAUSE', requiresAlive: false, requiresOrg: false, handler: 'handle_exam_outcome', descTh: 'ประกาศผลสอบตามกำหนดเวลาจริงหลังจากเตรียมตัว' },
  { key: 'fu_003_scholarship_board_decision', triggerIntent: 'OFFER_ASSISTANCE', worldScope: 'common', horizon: 'SHORT_TERM', minDelay: 3, maxDelay: 6, linkType: 'CONTRIBUTING_CAUSE', requiresAlive: true, requiresOrg: true, handler: 'handle_scholarship_result', descTh: 'คณะกรรมการพิจารณาทุนแจ้งผลการสมัครตามคุณสมบัติจริง', callbackKey: 'cb_scholarship_help' },
  { key: 'fu_004_job_application_review', triggerIntent: 'APPLY_FOR_POSITION', worldScope: 'common', horizon: 'SHORT_TERM', minDelay: 1, maxDelay: 3, linkType: 'DIRECT_CAUSE', requiresAlive: false, requiresOrg: true, handler: 'handle_job_offer_result', descTh: 'องค์กรแจ้งผลการพิจารณาใบสมัครงานตามตำแหน่งว่างจริง' },
  { key: 'fu_005_alt_candidate_hired', triggerIntent: 'DECLINE', worldScope: 'common', horizon: 'SHORT_TERM', minDelay: 1, maxDelay: 3, linkType: 'INDIRECT_INFLUENCE', requiresAlive: false, requiresOrg: true, handler: 'handle_alternative_hire', descTh: 'องค์กรพิจารณาคัดเลือกผู้สมัครรายอื่นเข้าทำงานแทน' },
  { key: 'fu_006_mentor_progress_check', triggerIntent: 'TRAIN_WITH_MENTOR', worldScope: 'common', horizon: 'SHORT_TERM', minDelay: 3, maxDelay: 5, linkType: 'DIRECT_CAUSE', requiresAlive: true, requiresOrg: false, handler: 'handle_mentor_evaluation', descTh: 'อาจารย์ประเมินความก้าวหน้าจากการฝึกฝนในช่วงที่ผ่านมา', callbackKey: 'cb_mentor_training' },
  { key: 'fu_007_contract_milestone_due', triggerIntent: 'ACCEPT_COMMITMENT', worldScope: 'common', horizon: 'SHORT_TERM', minDelay: 3, maxDelay: 6, linkType: 'DIRECT_CAUSE', requiresAlive: false, requiresOrg: true, handler: 'handle_contract_audit', descTh: 'ตรวจสอบความคืบหน้าของสัญญาและจ่ายงวดค่าตอบแทนตามผลงานจริง' },
  { key: 'fu_008_family_gratitude_bond', triggerIntent: 'OFFER_ASSISTANCE', worldScope: 'common', horizon: 'SHORT_TERM', minDelay: 2, maxDelay: 4, linkType: 'DIRECT_CAUSE', requiresAlive: true, requiresOrg: false, handler: 'handle_family_bond_shift', descTh: 'ความช่วยเหลือต่อครอบครัวสร้างความไว้วางใจที่แน่นแฟ้นขึ้น' },
  { key: 'fu_009_negotiation_counteroffer', triggerIntent: 'NEGOTIATE', worldScope: 'common', horizon: 'SHORT_TERM', minDelay: 1, maxDelay: 2, linkType: 'DIRECT_CAUSE', requiresAlive: true, requiresOrg: true, handler: 'handle_negotiation_reply', descTh: 'คู่เจรจาส่งคำตอบรับหรือข้อเสนอปรับปรุงกลับตามเงื่อนไขจริง' },
  { key: 'fu_010_rumor_fact_check_result', triggerIntent: 'INVESTIGATE', worldScope: 'common', horizon: 'IMMEDIATE', minDelay: 1, maxDelay: 2, linkType: 'DIRECT_CAUSE', requiresAlive: false, requiresOrg: false, handler: 'handle_fact_verification', descTh: 'ยืนยันความถูกต้องของข้อมูลที่ตรวจสอบจากแหล่งข่าว' },
  { key: 'fu_011_venture_first_quarter', triggerIntent: 'ESTABLISH_PARTNERSHIP', worldScope: 'common', horizon: 'SHORT_TERM', minDelay: 3, maxDelay: 6, linkType: 'DIRECT_CAUSE', requiresAlive: false, requiresOrg: true, handler: 'handle_business_review', descTh: 'สรุปผลประกอบการไตรมาสแรกของกิจการจากยอดขายและต้นทุนจริง' },
  { key: 'fu_012_research_peer_feedback', triggerIntent: 'PROPOSE_RESEARCH', worldScope: 'common', horizon: 'SHORT_TERM', minDelay: 2, maxDelay: 5, linkType: 'CONTRIBUTING_CAUSE', requiresAlive: false, requiresOrg: true, handler: 'handle_research_review', descTh: 'คณะผู้ทรงคุณวุฒิส่งข้อเสนอแนะกลับมายังโครงการวิจัย' },
  { key: 'fu_013_prototype_field_test', triggerIntent: 'PREPARE_RESOURCES', worldScope: 'common', horizon: 'SHORT_TERM', minDelay: 2, maxDelay: 4, linkType: 'DIRECT_CAUSE', requiresAlive: false, requiresOrg: false, handler: 'handle_prototype_result', descTh: 'ผลการทดสอบการใช้งานจริงของชิ้นงานต้นแบบ' },
  { key: 'fu_014_rehab_health_milestone', triggerIntent: 'PREPARE_RESOURCES', worldScope: 'common', horizon: 'SHORT_TERM', minDelay: 2, maxDelay: 4, linkType: 'DIRECT_CAUSE', requiresAlive: false, requiresOrg: false, handler: 'handle_recovery_milestone', descTh: 'ร่างกายฟื้นตัวตามแผนฟื้นฟูและสามารถกลับมาทำกิจกรรมได้อย่างปลอดภัย' },
  { key: 'fu_015_mediation_settlement', triggerIntent: 'SEEK_MEDIATION', worldScope: 'common', horizon: 'SHORT_TERM', minDelay: 1, maxDelay: 3, linkType: 'CONTRIBUTING_CAUSE', requiresAlive: true, requiresOrg: false, handler: 'handle_mediation_outcome', descTh: 'ข้อตกลงไกล่เกลี่ยเริ่มมีผลและช่วยลดแรงตึงเครียดระหว่างฝ่ายต่างๆ' },
  { key: 'fu_016_delegation_efficiency', triggerIntent: 'PREPARE_RESOURCES', worldScope: 'common', horizon: 'SHORT_TERM', minDelay: 1, maxDelay: 3, linkType: 'DIRECT_CAUSE', requiresAlive: true, requiresOrg: true, handler: 'handle_delegation_result', descTh: 'ผู้รับมอบหมายงานรายงานผลความคืบหน้าของภารกิจที่ได้รับ' },
  { key: 'fu_017_withdrawal_reputation_shift', triggerIntent: 'WITHDRAW', worldScope: 'common', horizon: 'SHORT_TERM', minDelay: 1, maxDelay: 2, linkType: 'DIRECT_CAUSE', requiresAlive: false, requiresOrg: true, handler: 'handle_withdrawal_effect', descTh: 'องค์กรปรับแผนงานใหม่หลังจากการถอนตัวและบันทึกประวัติความร่วมมือ' },
  { key: 'fu_018_deferred_deadline_check', triggerIntent: 'DELAY', worldScope: 'common', horizon: 'SHORT_TERM', minDelay: 1, maxDelay: 2, linkType: 'CONTEXT_ONLY', requiresAlive: false, requiresOrg: false, handler: 'handle_deadline_reminder', descTh: 'ตรวจสอบว่าโอกาสที่ขอเลื่อนการตัดสินใจยังเปิดอยู่หรือไม่' },
  { key: 'fu_019_community_goodwill', triggerIntent: 'SHARE_KNOWLEDGE', worldScope: 'common', horizon: 'SHORT_TERM', minDelay: 2, maxDelay: 4, linkType: 'CONTRIBUTING_CAUSE', requiresAlive: false, requiresOrg: false, handler: 'handle_community_standing', descTh: 'การมีส่วนร่วมกับชุมชนสร้างความคุ้นเคยและข่าวสารท้องถิ่นที่เป็นประโยชน์' },
  { key: 'fu_020_childhood_interest_seed', triggerIntent: 'PREPARE_RESOURCES', worldScope: 'common', horizon: 'MEDIUM_TERM', minDelay: 6, maxDelay: 12, linkType: 'CONTRIBUTING_CAUSE', requiresAlive: false, requiresOrg: false, handler: 'handle_interest_growth', descTh: 'ความสนใจในวัยเด็กค่อยๆ ก่อตัวเป็นทักษะพื้นฐานที่จับต้องได้' },
  // Isekai Short & Medium-Term (21-45)
  { key: 'fu_021_mana_stability_gain', triggerIntent: 'TRAIN_WITH_MENTOR', worldScope: 'isekai', horizon: 'SHORT_TERM', minDelay: 2, maxDelay: 4, linkType: 'DIRECT_CAUSE', requiresAlive: false, requiresOrg: false, handler: 'handle_magic_progress', descTh: 'ความเสถียรในการควบคุมมานาพัฒนาขึ้นจากการฝึกต่อเนื่อง' },
  { key: 'fu_022_arcane_council_verdict', triggerIntent: 'PROPOSE_RESEARCH', worldScope: 'isekai', horizon: 'SHORT_TERM', minDelay: 3, maxDelay: 6, linkType: 'CONTRIBUTING_CAUSE', requiresAlive: false, requiresOrg: true, handler: 'handle_research_review', descTh: 'สภาวิชาการเวทมนตร์ประกาศผลการตรวจสอบสมมติฐานที่เสนอ' },
  { key: 'fu_023_caravan_profit_return', triggerIntent: 'ESTABLISH_PARTNERSHIP', worldScope: 'isekai', horizon: 'SHORT_TERM', minDelay: 3, maxDelay: 5, linkType: 'DIRECT_CAUSE', requiresAlive: false, requiresOrg: false, handler: 'handle_business_review', descTh: 'กองคาราวานเดินทางกลับมาพร้อมรายงานยอดขายและกำไรสุทธิ' },
  { key: 'fu_024_craft_commission_demand', triggerIntent: 'PREPARE_RESOURCES', worldScope: 'isekai', horizon: 'MEDIUM_TERM', minDelay: 4, maxDelay: 8, linkType: 'CONTRIBUTING_CAUSE', requiresAlive: false, requiresOrg: false, handler: 'handle_craft_reputation', descTh: 'ผลงานช่างฝีมือที่พิสูจน์คุณภาพแล้วดึงดูดลูกค้าใหม่เข้ามาอย่างเป็นธรรมชาติ' },
  { key: 'fu_025_healer_clinic_trust', triggerIntent: 'OFFER_ASSISTANCE', worldScope: 'isekai', horizon: 'MEDIUM_TERM', minDelay: 4, maxDelay: 8, linkType: 'CONTRIBUTING_CAUSE', requiresAlive: false, requiresOrg: false, handler: 'handle_community_standing', descTh: 'การช่วยเหลือด้านการรักษาสร้างความเชื่อมั่นในหมู่ชาวเมือง' },
  { key: 'fu_026_adventurer_guild_rank_eval', triggerIntent: 'APPLY_FOR_POSITION', worldScope: 'isekai', horizon: 'SHORT_TERM', minDelay: 2, maxDelay: 4, linkType: 'DIRECT_CAUSE', requiresAlive: false, requiresOrg: true, handler: 'handle_guild_eval', descTh: 'กิลด์นักผจญภัยประเมินผลงานภาคสนามตามภารกิจที่สำเร็จจริง' },
  { key: 'fu_027_kingdom_treaty_ripple', triggerIntent: 'NEGOTIATE', worldScope: 'isekai', horizon: 'MEDIUM_TERM', minDelay: 6, maxDelay: 12, linkType: 'INDIRECT_INFLUENCE', requiresAlive: false, requiresOrg: true, handler: 'handle_world_policy_shift', descTh: 'ข้อตกลงทางการทูตส่งผลต่อความมั่นคงและเส้นทางการค้าในภูมิภาค' },
  { key: 'fu_028_academy_student_cohort', triggerIntent: 'ESTABLISH_PARTNERSHIP', worldScope: 'isekai', horizon: 'MEDIUM_TERM', minDelay: 6, maxDelay: 12, linkType: 'DIRECT_CAUSE', requiresAlive: false, requiresOrg: true, handler: 'handle_institution_growth', descTh: 'สำนักเวทที่ก่อตั้งเริ่มมีศิษย์รุ่นแรกเข้าศึกษาอย่างต่อเนื่อง' },
  { key: 'fu_029_border_escort_reputation', triggerIntent: 'ACCEPT_COMMITMENT', worldScope: 'isekai', horizon: 'SHORT_TERM', minDelay: 2, maxDelay: 4, linkType: 'DIRECT_CAUSE', requiresAlive: false, requiresOrg: false, handler: 'handle_mission_reputation', descTh: 'การคุ้มกันเส้นทางชายแดนสำเร็จช่วยเพิ่มความน่าเชื่อถือแก่คณะเดินทาง' },
  { key: 'fu_030_mana_anomaly_mitigation', triggerIntent: 'INVESTIGATE', worldScope: 'isekai', horizon: 'MEDIUM_TERM', minDelay: 4, maxDelay: 9, linkType: 'CONTRIBUTING_CAUSE', requiresAlive: false, requiresOrg: true, handler: 'handle_research_adoption', descTh: 'รายงานความผันผวนของมานาถูกนำไปใช้ปรับปรุงมาตรการป้องกันเมือง' },
  // Hunter Short & Medium-Term (31-55)
  { key: 'fu_031_gate_data_submitted', triggerIntent: 'INVESTIGATE', worldScope: 'hunter', horizon: 'SHORT_TERM', minDelay: 2, maxDelay: 4, linkType: 'DIRECT_CAUSE', requiresAlive: false, requiresOrg: true, handler: 'handle_research_review', descTh: 'สถาบันวิจัยนำข้อมูลรอยแยกเข้าสู่ระบบวิเคราะห์กลาง' },
  { key: 'fu_032_hunter_license_issued', triggerIntent: 'APPLY_FOR_POSITION', worldScope: 'hunter', horizon: 'SHORT_TERM', minDelay: 1, maxDelay: 3, linkType: 'DIRECT_CAUSE', requiresAlive: false, requiresOrg: true, handler: 'handle_guild_eval', descTh: 'สมาคมฮันเตอร์ออกใบอนุญาตปฏิบัติงานตามผลการประเมินจริง' },
  { key: 'fu_033_device_patent_adoption', triggerIntent: 'PROPOSE_RESEARCH', worldScope: 'hunter', horizon: 'MEDIUM_TERM', minDelay: 6, maxDelay: 12, linkType: 'CONTRIBUTING_CAUSE', requiresAlive: false, requiresOrg: true, handler: 'handle_research_adoption', descTh: 'อุปกรณ์ยุคเกตที่ผ่านการทดสอบเริ่มถูกองค์กรนำไปใช้งานจริง' },
  { key: 'fu_034_squad_cohesion_boost', triggerIntent: 'TRAIN_WITH_MENTOR', worldScope: 'hunter', horizon: 'SHORT_TERM', minDelay: 2, maxDelay: 5, linkType: 'DIRECT_CAUSE', requiresAlive: true, requiresOrg: false, handler: 'handle_team_cohesion', descTh: 'การซ้อมรูปขบวนร่วมกันลดความเสี่ยงในการปฏิบัติภารกิจเกตครั้งถัดไป' },
  { key: 'fu_035_support_business_contract', triggerIntent: 'ESTABLISH_PARTNERSHIP', worldScope: 'hunter', horizon: 'MEDIUM_TERM', minDelay: 4, maxDelay: 9, linkType: 'DIRECT_CAUSE', requiresAlive: false, requiresOrg: true, handler: 'handle_business_review', descTh: 'ธุรกิจสนับสนุนฮันเตอร์ได้รับสัญญาจัดหาอุปกรณ์จากกิลด์ท้องถิ่น' },
  { key: 'fu_036_civilian_career_stability', triggerIntent: 'ACCEPT_COMMITMENT', worldScope: 'hunter', horizon: 'MEDIUM_TERM', minDelay: 5, maxDelay: 10, linkType: 'DIRECT_CAUSE', requiresAlive: false, requiresOrg: true, handler: 'handle_career_advancement', descTh: 'การทำงานในสายพลเรือนอย่างสม่ำเสมอสร้างความก้าวหน้าและรายได้ที่มั่นคง' },
  { key: 'fu_037_rift_containment_progress', triggerIntent: 'PROPOSE_RESEARCH', worldScope: 'hunter', horizon: 'MEDIUM_TERM', minDelay: 6, maxDelay: 12, linkType: 'CONTRIBUTING_CAUSE', requiresAlive: false, requiresOrg: true, handler: 'handle_world_policy_shift', descTh: 'ความร่วมมือวิจัยพลังต่างมิติช่วยให้มาตรการควบคุมรอยแยกมีประสิทธิภาพขึ้น' },
  { key: 'fu_038_post_injury_career_pivot', triggerIntent: 'PREPARE_RESOURCES', worldScope: 'hunter', horizon: 'MEDIUM_TERM', minDelay: 4, maxDelay: 8, linkType: 'DIRECT_CAUSE', requiresAlive: false, requiresOrg: false, handler: 'handle_career_advancement', descTh: 'การปรับบทบาทหลังบาดเจ็บเปิดโอกาสงานด้านวิเคราะห์และฝึกสอน' },
  { key: 'fu_039_guild_charter_approval', triggerIntent: 'ESTABLISH_PARTNERSHIP', worldScope: 'hunter', horizon: 'SHORT_TERM', minDelay: 2, maxDelay: 5, linkType: 'DIRECT_CAUSE', requiresAlive: false, requiresOrg: true, handler: 'handle_institution_growth', descTh: 'กิลด์ที่ยื่นจดทะเบียนผ่านการตรวจมาตรฐานและเริ่มรับงานอย่างเป็นทางการ' },
  { key: 'fu_040_pre_gate_friendship_memory', triggerIntent: 'OFFER_ASSISTANCE', worldScope: 'hunter', horizon: 'LONG_TERM', minDelay: 24, maxDelay: 60, linkType: 'CONTRIBUTING_CAUSE', requiresAlive: true, requiresOrg: false, handler: 'handle_memory_callback', descTh: 'ความทรงจำร่วมกันก่อนยุค First Gate ยังคงมีอิทธิพลต่อความไว้วางใจในวัยผู้ใหญ่', callbackKey: 'cb_pre_gate_bond' },
  // Medium-Term & Long-Term Butterfly Chain Rules (41-85)
  { key: 'fu_041_friend_graduates_and_applies', triggerIntent: 'OFFER_ASSISTANCE', worldScope: 'common', horizon: 'MEDIUM_TERM', minDelay: 12, maxDelay: 24, linkType: 'CONTRIBUTING_CAUSE', requiresAlive: true, requiresOrg: false, handler: 'handle_npc_career_step', descTh: 'เพื่อนที่เคยได้รับการสนับสนุนการศึกษาจบหลักสูตรและสมัครเข้าทำงานจริง', callbackKey: 'cb_friend_educated' },
  { key: 'fu_042_friend_joins_org_project', triggerIntent: 'OFFER_ASSISTANCE', worldScope: 'common', horizon: 'LONG_TERM', minDelay: 24, maxDelay: 48, linkType: 'INDIRECT_INFLUENCE', requiresAlive: true, requiresOrg: true, handler: 'handle_npc_project_impact', descTh: 'เพื่อนที่ก้าวหน้าในอาชีพเข้าร่วมโครงการขององค์กรและสร้างผลงานจริง', callbackKey: 'cb_friend_project' },
  { key: 'fu_043_research_enters_economy', triggerIntent: 'PROPOSE_RESEARCH', worldScope: 'common', horizon: 'LONG_TERM', minDelay: 18, maxDelay: 36, linkType: 'INDIRECT_INFLUENCE', requiresAlive: false, requiresOrg: true, handler: 'handle_research_adoption', descTh: 'ผลวิจัยที่สมบูรณ์ถูกนำไปประยุกต์ใช้ในภาคการผลิตและเศรษฐกิจจริง' },
  { key: 'fu_044_long_partnership_dividends', triggerIntent: 'ESTABLISH_PARTNERSHIP', worldScope: 'common', horizon: 'LONG_TERM', minDelay: 18, maxDelay: 36, linkType: 'DIRECT_CAUSE', requiresAlive: true, requiresOrg: true, handler: 'handle_business_review', descTh: 'ความร่วมมือทางธุรกิจระยะยาวสร้างผลตอบแทนและเครือข่ายลูกค้าที่มั่นคง' },
  { key: 'fu_045_mentee_becomes_peer', triggerIntent: 'SHARE_KNOWLEDGE', worldScope: 'common', horizon: 'LONG_TERM', minDelay: 36, maxDelay: 72, linkType: 'CONTRIBUTING_CAUSE', requiresAlive: true, requiresOrg: false, handler: 'handle_memory_callback', descTh: 'ศิษย์ที่เคยได้รับการถ่ายทอดความรู้เติบโตเป็นผู้เชี่ยวชาญในสายงานของตนเอง', callbackKey: 'cb_mentee_grown' },
  { key: 'fu_046_aftermath_economy_recovery', triggerIntent: 'OFFER_ASSISTANCE', worldScope: 'common', horizon: 'MEDIUM_TERM', minDelay: 6, maxDelay: 18, linkType: 'CONTRIBUTING_CAUSE', requiresAlive: false, requiresOrg: true, handler: 'handle_aftermath_progress', descTh: 'การฟื้นฟูหลังวิกฤตช่วยให้ตลาดและโอกาสการจ้างงานค่อยๆ กลับสู่ภาวะสมดุล' },
  { key: 'fu_047_world_policy_adaptation', triggerIntent: 'NEGOTIATE', worldScope: 'common', horizon: 'LONG_TERM', minDelay: 12, maxDelay: 24, linkType: 'INDIRECT_INFLUENCE', requiresAlive: false, requiresOrg: true, handler: 'handle_world_policy_shift', descTh: 'นโยบายใหม่หลังการเจรจาส่งผลต่อระเบียบองค์กรและการค้าในระยะยาว' },
  { key: 'fu_048_childhood_promise_reunion', triggerIntent: 'ACCEPT_COMMITMENT', worldScope: 'common', horizon: 'LONG_TERM', minDelay: 36, maxDelay: 84, linkType: 'CONTRIBUTING_CAUSE', requiresAlive: true, requiresOrg: false, handler: 'handle_memory_callback', descTh: 'คำสัญญาและประสบการณ์ร่วมในวัยเด็กถูกหยิบยกขึ้นอีกครั้งเมื่อเติบโตขึ้น', callbackKey: 'cb_childhood_promise' },
  { key: 'fu_049_skill_mastery_recognition', triggerIntent: 'PROPOSE_RESEARCH', worldScope: 'common', horizon: 'MEDIUM_TERM', minDelay: 10, maxDelay: 20, linkType: 'DIRECT_CAUSE', requiresAlive: false, requiresOrg: false, handler: 'handle_mastery_milestone', descTh: 'การพัฒนาทักษะเฉพาะตัวจนเชี่ยวชาญได้รับการยอมรับจากคนในแวดวง' },
  { key: 'fu_050_open_knowledge_citation', triggerIntent: 'SHARE_KNOWLEDGE', worldScope: 'common', horizon: 'LONG_TERM', minDelay: 12, maxDelay: 30, linkType: 'INDIRECT_INFLUENCE', requiresAlive: false, requiresOrg: true, handler: 'handle_research_adoption', descTh: 'งานวิจัยที่เผยแพร่สู่สาธารณะถูกนักวิชาการรุ่นใหม่นำไปต่อยอด' }
];

// Generate remaining 50 distinct domain-specific causal rules (fu_051 .. fu_100) across Common, Isekai, Hunter, and Generational horizons — strictly acyclic DAG!
const EXTRA_FOLLOWUP_SEEDS: Array<[string, string, WorldType | 'common', CausalHorizon, number, number, CausalRelationshipType, boolean, boolean, string, string]> = [
  ['fu_051_family_savings_buffer', 'PREPARE_RESOURCES', 'common', 'MEDIUM_TERM', 6, 12, 'DIRECT_CAUSE', false, false, 'handle_business_review', 'การกันเงินสำรองช่วยให้ครัวเรือนรับมือความผันผวนของราคาตลาดได้'],
  ['fu_052_career_mentor_promotion', 'APPLY_FOR_POSITION', 'common', 'MEDIUM_TERM', 8, 16, 'CONTRIBUTING_CAUSE', true, true, 'handle_career_advancement', 'ผลงานที่สม่ำเสมอเปิดโอกาสให้ได้รับการพิจารณาเลื่อนตำแหน่ง'],
  ['fu_053_failed_venture_lessons', 'CHANGE_PLAN', 'common', 'MEDIUM_TERM', 6, 12, 'CONTRIBUTING_CAUSE', false, false, 'handle_interest_growth', 'บทเรียนจากแผนที่ไม่สำเร็จช่วยลดความผิดพลาดในการเริ่มต้นครั้งใหม่'],
  ['fu_054_inter_city_contact', 'INVESTIGATE', 'common', 'MEDIUM_TERM', 6, 14, 'INDIRECT_INFLUENCE', true, false, 'handle_community_standing', 'เครือข่ายคนรู้จักจากการเดินทางสร้างช่องทางข่าวสารระหว่างเมือง'],
  ['fu_055_org_restructure_role', 'NEGOTIATE', 'common', 'MEDIUM_TERM', 6, 12, 'CONTRIBUTING_CAUSE', false, true, 'handle_org_management', 'องค์กรปรับโครงสร้างทีมตามข้อเสนอที่ผ่านการเห็นชอบ'],
  ['fu_056_shared_project_archive', 'ACCEPT_COMMITMENT', 'common', 'LONG_TERM', 24, 48, 'DIRECT_CAUSE', true, false, 'handle_memory_callback', 'ผลงานที่ทำร่วมกันในอดีตถูกบันทึกเป็นส่วนหนึ่งของประวัติชีวิตจริง'],
  ['fu_057_conflict_resolution_trust', 'SEEK_MEDIATION', 'common', 'MEDIUM_TERM', 6, 12, 'DIRECT_CAUSE', true, false, 'handle_family_bond_shift', 'การแก้ปัญหาด้วยเหตุผลช่วยรักษาความสัมพันธ์ในระยะยาว'],
  ['fu_058_logistics_reliability', 'ACCEPT_COMMITMENT', 'common', 'SHORT_TERM', 3, 6, 'DIRECT_CAUSE', false, true, 'handle_mission_reputation', 'การส่งมอบงานตรงเวลาสร้างความไว้วางใจในระบบงานสนับสนุน'],
  ['fu_059_retirement_advisory_call', 'CHANGE_PLAN', 'common', 'LONG_TERM', 12, 24, 'CONTRIBUTING_CAUSE', false, true, 'handle_career_advancement', 'ประสบการณ์ที่สั่งสมมานานทำให้ได้รับเชิญเป็นที่ปรึกษาตามความเหมาะสม'],
  ['fu_060_resource_rebalance_calm', 'NEGOTIATE', 'common', 'SHORT_TERM', 2, 4, 'DIRECT_CAUSE', false, false, 'handle_org_management', 'การจัดลำดับโครงการใหม่ช่วยลดความตึงเครียดด้านงบประมาณและเวลา'],
  // Isekai Long-Term & Regional (61-75)
  ['fu_061_isekai_blessing_study_depth', 'TRAIN_WITH_MENTOR', 'isekai', 'MEDIUM_TERM', 8, 16, 'DIRECT_CAUSE', false, false, 'handle_magic_progress', 'การประยุกต์ใช้พรธรรมดาอย่างสร้างสรรค์เปิดแนวทางใช้งานที่แตกต่าง'],
  ['fu_062_isekai_spell_treatise_adopted', 'SHARE_KNOWLEDGE', 'isekai', 'LONG_TERM', 18, 36, 'INDIRECT_INFLUENCE', false, true, 'handle_research_adoption', 'ตำราศาสตร์เวทที่บันทึกไว้ถูกนำไปใช้สอนในสำนักเวทท้องถิ่น'],
  ['fu_063_isekai_guild_route_secured', 'ACCEPT_COMMITMENT', 'isekai', 'MEDIUM_TERM', 6, 12, 'CONTRIBUTING_CAUSE', false, true, 'handle_world_policy_shift', 'เส้นทางค้าขายที่ปลอดภัยขึ้นช่วยกระตุ้นการแลกเปลี่ยนสินค้าระหว่างเมือง'],
  ['fu_064_isekai_craft_guild_seal', 'PREPARE_RESOURCES', 'isekai', 'LONG_TERM', 12, 24, 'DIRECT_CAUSE', false, true, 'handle_craft_reputation', 'ผลงานที่ผ่านมาตรฐานได้รับตรารับรองคุณภาพจากสมาคมช่างฝีมือ'],
  ['fu_065_isekai_clinic_apprentices', 'OFFER_ASSISTANCE', 'isekai', 'LONG_TERM', 18, 36, 'CONTRIBUTING_CAUSE', false, false, 'handle_institution_growth', 'แนวทางการดูแลผู้ป่วยในชุมชนดึงดูดผู้สนใจเข้ามาเรียนรู้วิชาการรักษา'],
  ['fu_066_isekai_merchant_charter', 'ESTABLISH_PARTNERSHIP', 'isekai', 'LONG_TERM', 12, 24, 'DIRECT_CAUSE', false, true, 'handle_business_review', 'เครือข่ายพ่อค้าต่างแดนเติบโตจนสามารถทำสัญญาส่งสินค้าระยะยาว'],
  ['fu_067_isekai_border_peace_dividend', 'NEGOTIATE', 'isekai', 'LONG_TERM', 18, 36, 'INDIRECT_INFLUENCE', false, true, 'handle_aftermath_progress', 'ความสงบตามแนวชายแดนเปิดโอกาสให้ชุมชนฟื้นฟูเกษตรกรรมและการค้า'],
  ['fu_068_isekai_arcane_breakthrough', 'PROPOSE_RESEARCH', 'isekai', 'LONG_TERM', 18, 36, 'CONTRIBUTING_CAUSE', false, true, 'handle_research_adoption', 'การไขปริศนาศาสตร์เวทช่วยยกระดับเทคโนโลยีเวทมนตร์ของอาณาจักร'],
  ['fu_069_isekai_traveler_map_record', 'INVESTIGATE', 'isekai', 'MEDIUM_TERM', 6, 14, 'DIRECT_CAUSE', false, false, 'handle_mission_reputation', 'บันทึกเส้นทางข้ามอาณาจักรกลายเป็นข้อมูลอ้างอิงที่มีคุณค่าแก่นักเดินทาง'],
  ['fu_070_isekai_academy_alumni', 'ESTABLISH_PARTNERSHIP', 'isekai', 'LONG_TERM', 36, 72, 'INDIRECT_INFLUENCE', false, true, 'handle_institution_growth', 'ศิษย์เก่าจากสำนักเวทออกไปสร้างผลงานในหลายเมือง'],
  ['fu_071_isekai_crown_war_aftermath', 'OFFER_ASSISTANCE', 'isekai', 'LONG_TERM', 12, 30, 'CONTRIBUTING_CAUSE', false, true, 'handle_aftermath_progress', 'การมีส่วนร่วมช่วงสงครามมงกุฎผลึกส่งผลต่อการฟื้นฟูหลังสงคราม'],
  ['fu_072_isekai_civilian_chronicle', 'DECLINE', 'isekai', 'MEDIUM_TERM', 12, 24, 'CONTEXT_ONLY', false, false, 'handle_community_standing', 'ชีวิตพลเรือนที่สงบมั่นคงยังคงดำเนินต่อไปท่ามกลางความเปลี่ยนแปลงของอาณาจักร'],
  ['fu_073_isekai_mentor_successor_note', 'TRAIN_WITH_MENTOR', 'isekai', 'LONG_TERM', 24, 48, 'CONTRIBUTING_CAUSE', true, false, 'handle_memory_callback', 'คำสอนของอาจารย์เวทมนตร์ยังคงเป็นหลักยึดเมื่อต้องเผชิญการตัดสินใจสำคัญ'],
  ['fu_074_isekai_alchemy_supply_chain', 'ESTABLISH_PARTNERSHIP', 'isekai', 'MEDIUM_TERM', 6, 12, 'DIRECT_CAUSE', false, true, 'handle_business_review', 'ห่วงโซ่สมุนไพรและแร่เวททำงานประสานกันช่วยลดต้นทุนการผลิต'],
  ['fu_075_isekai_civic_council_voice', 'SEEK_MEDIATION', 'isekai', 'LONG_TERM', 12, 24, 'CONTRIBUTING_CAUSE', false, true, 'handle_world_policy_shift', 'บทบาทการประสานงานในเมืองทำให้ข้อเสนอของชุมชนได้รับความสนใจ'],
  // Hunter Long-Term & Post-Gate (76-90)
  ['fu_076_hunter_awakening_counsel', 'REQUEST_ASSISTANCE', 'hunter', 'SHORT_TERM', 2, 5, 'DIRECT_CAUSE', false, true, 'handle_career_advancement', 'การวางแผนหลังการประเมินพลังช่วยให้เลือกเส้นทางอาชีพได้อย่างเหมาะสม'],
  ['fu_077_hunter_unawakened_tech_niche', 'PROPOSE_RESEARCH', 'hunter', 'LONG_TERM', 12, 24, 'DIRECT_CAUSE', false, true, 'handle_research_adoption', 'ผู้ไม่ตื่นพลังสร้างความเชี่ยวชาญด้านเทคโนโลยีและระบบสนับสนุนยุคเกต'],
  ['fu_078_hunter_equipment_standard', 'PROPOSE_RESEARCH', 'hunter', 'LONG_TERM', 18, 36, 'INDIRECT_INFLUENCE', false, true, 'handle_research_adoption', 'อุปกรณ์ตรวจจับและป้องกันยุคเกตกลายเป็นมาตรฐานความปลอดภัยใหม่'],
  ['fu_079_hunter_guild_market_share', 'ESTABLISH_PARTNERSHIP', 'hunter', 'LONG_TERM', 18, 36, 'DIRECT_CAUSE', false, true, 'handle_business_review', 'กิลด์ที่บริหารอย่างโปร่งใสสร้างความมั่นคงทางรายได้และสวัสดิการสมาชิก'],
  ['fu_080_hunter_squad_veteran_bond', 'ACCEPT_COMMITMENT', 'hunter', 'LONG_TERM', 24, 48, 'CONTRIBUTING_CAUSE', true, false, 'handle_memory_callback', 'เพื่อนร่วมทีมภารกิจที่ผ่านงานยากร่วมกันยังคงช่วยเหลือเกื้อกูลกันในอนาคต'],
  ['fu_081_hunter_rift_era_stabilization', 'PROPOSE_RESEARCH', 'hunter', 'LONG_TERM', 18, 36, 'CONTRIBUTING_CAUSE', false, true, 'handle_aftermath_progress', 'ความก้าวหน้าด้านการควบคุมรอยแยกช่วยลดความเสี่ยงต่อเมืองในระยะยาว'],
  ['fu_082_hunter_support_logistics_hub', 'ESTABLISH_PARTNERSHIP', 'hunter', 'MEDIUM_TERM', 8, 16, 'DIRECT_CAUSE', false, true, 'handle_business_review', 'ธุรกิจสนับสนุนฮันเตอร์ขยายบริการครอบคลุมการซ่อมบำรุงและการแพทย์'],
  ['fu_083_hunter_injury_instructor_path', 'CHANGE_PLAN', 'hunter', 'MEDIUM_TERM', 6, 12, 'DIRECT_CAUSE', false, true, 'handle_career_advancement', 'ประสบการณ์ภาคสนามถูกนำมาต่อยอดเป็นหลักสูตรอบรมความปลอดภัย'],
  ['fu_084_hunter_pre_gate_archive', 'INVESTIGATE', 'hunter', 'LONG_TERM', 24, 60, 'CONTEXT_ONLY', false, false, 'handle_community_standing', 'บันทึกชีวิตก่อนยุค First Gate สะท้อนความเปลี่ยนแปลงของสังคมในยุคใหม่'],
  ['fu_085_hunter_global_accord_impact', 'NEGOTIATE', 'hunter', 'LONG_TERM', 18, 36, 'INDIRECT_INFLUENCE', false, true, 'handle_world_policy_shift', 'ข้อตกลงความร่วมมือระหว่างประเทศช่วยแบ่งปันข้อมูลและทรัพยากรรับมือรอยแยก'],
  ['fu_086_hunter_civilian_resilience', 'OFFER_ASSISTANCE', 'hunter', 'MEDIUM_TERM', 6, 12, 'CONTRIBUTING_CAUSE', false, false, 'handle_aftermath_progress', 'เครือข่ายช่วยเหลือพลเรือนช่วยให้ชุมชนปรับตัวได้มั่นคงหลังเกิดเกต'],
  ['fu_087_hunter_retiree_foundation', 'SHARE_KNOWLEDGE', 'hunter', 'LONG_TERM', 18, 36, 'CONTRIBUTING_CAUSE', false, true, 'handle_institution_growth', 'แนวทางดูแลผู้เกษียณจากวงการฮันเตอร์ช่วยเปิดเส้นทางอาชีพรองที่ยั่งยืน'],
  ['fu_088_hunter_academy_curriculum', 'SHARE_KNOWLEDGE', 'hunter', 'LONG_TERM', 18, 36, 'INDIRECT_INFLUENCE', false, true, 'handle_research_adoption', 'หลักสูตรภาคสนามที่เรียบเรียงไว้ถูกนำไปสอนผู้ตื่นพลังรุ่นใหม่'],
  ['fu_089_hunter_market_crystal_shift', 'INVESTIGATE', 'hunter', 'MEDIUM_TERM', 6, 12, 'INDIRECT_INFLUENCE', false, false, 'handle_business_review', 'การวิเคราะห์ตลาดผลึกพลังงานช่วยให้วางแผนธุรกิจได้แม่นยำขึ้น'],
  ['fu_090_hunter_crisis_coalition_bond', 'ACCEPT_COMMITMENT', 'hunter', 'LONG_TERM', 18, 36, 'CONTRIBUTING_CAUSE', true, true, 'handle_aftermath_progress', 'ความร่วมมือข้ามองค์กรในช่วงวิกฤตสร้างพันธมิตรทางวิชาชีพที่ยืนยาว'],
  // Generational Horizon Rules (91-100)
  ['fu_091_gen_heir_taught_knowledge', 'SHARE_KNOWLEDGE', 'common', 'GENERATIONAL', 12, 36, 'DIRECT_CAUSE', true, false, 'handle_generational_teaching', 'ลูกหลานที่ได้รับคำสอนจริงสามารถเข้าถึงองค์ความรู้และฝึกต่อยอดด้วยตนเองได้'],
  ['fu_092_gen_manual_preserved', 'SHARE_KNOWLEDGE', 'common', 'GENERATIONAL', 24, 60, 'DIRECT_CAUSE', false, false, 'handle_legacy_preservation', 'ตำราที่เรียบเรียงไว้ยังคงถูกเก็บรักษาไว้ให้คนรุ่นหลังศึกษาได้จริง'],
  ['fu_093_gen_academy_continuity', 'ESTABLISH_PARTNERSHIP', 'isekai', 'GENERATIONAL', 36, 120, 'CONTRIBUTING_CAUSE', false, true, 'handle_legacy_preservation', 'สำนักเวทที่บรรพบุรุษก่อตั้งยังคงเปิดสอนและรับศิษย์ต่อเนื่องข้ามรุ่น'],
  ['fu_094_gen_business_estate_transfer', 'ESTABLISH_PARTNERSHIP', 'common', 'GENERATIONAL', 24, 120, 'DIRECT_CAUSE', false, true, 'handle_legacy_preservation', 'กิจการที่สร้างไว้อย่างมั่นคงสามารถโอนสิทธิ์ดูแลแก่ทายาทตามกฎมรดกจริง'],
  ['fu_095_gen_guild_reputation_echo', 'ESTABLISH_PARTNERSHIP', 'hunter', 'GENERATIONAL', 24, 120, 'INDIRECT_INFLUENCE', false, true, 'handle_legacy_preservation', 'ชื่อเสียงและมาตรฐานของกิลด์ที่ก่อตั้งยังคงได้รับการกล่าวถึงในรุ่นถัดไป'],
  ['fu_096_gen_community_honor', 'OFFER_ASSISTANCE', 'common', 'GENERATIONAL', 36, 120, 'INDIRECT_INFLUENCE', false, false, 'handle_legacy_preservation', 'คุณูปการที่ทำไว้ต่อชุมชนยังคงอยู่ในความทรงจำของคนในท้องถิ่น'],
  ['fu_097_gen_research_foundation', 'PROPOSE_RESEARCH', 'common', 'GENERATIONAL', 36, 120, 'INDIRECT_INFLUENCE', false, true, 'handle_legacy_preservation', 'ผลงานวิจัยพื้นฐานกลายเป็นรากฐานของเทคโนโลยีในยุคถัดมา'],
  ['fu_098_gen_family_chronicle_read', 'SHARE_KNOWLEDGE', 'common', 'GENERATIONAL', 12, 60, 'CONTEXT_ONLY', false, false, 'handle_legacy_preservation', 'บันทึกประวัติตระกูลช่วยให้ทายาทเข้าใจรากเหง้าของครอบครัวโดยไม่บังคับเส้นทางชีวิต'],
  ['fu_099_gen_craft_lineage', 'PREPARE_RESOURCES', 'isekai', 'GENERATIONAL', 24, 96, 'CONTRIBUTING_CAUSE', false, false, 'handle_legacy_preservation', 'แบบแปลนและเทคนิคงานช่างที่บันทึกไว้ถูกสืบทอดผ่านโรงช่างของตระกูล'],
  ['fu_100_gen_diplomatic_peace_legacy', 'NEGOTIATE', 'common', 'GENERATIONAL', 36, 120, 'INDIRECT_INFLUENCE', false, true, 'handle_legacy_preservation', 'ข้อตกลงสันติภาพและความร่วมมือที่ร่วมวางรากฐานยังคงส่งผลต่อเสถียรภาพในรุ่นลูกหลาน']
];

export const CAUSAL_FOLLOWUP_RULES_100: CausalFollowUpRule[] = [
  ...FOLLOWUP_SPECS.map((f) => ({
    ruleId: f.key,
    triggerIntent: f.triggerIntent,
    worldScope: f.worldScope,
    horizon: f.horizon,
    minDelayMonths: f.minDelay,
    maxDelayMonths: f.maxDelay,
    linkType: f.linkType,
    nextRuleIds:
      f.key === 'fu_001_study_habit_gain'
        ? ['fu_041_friend_graduates_and_applies']
        : f.key === 'fu_041_friend_graduates_and_applies'
        ? ['fu_042_friend_joins_org_project']
        : f.key === 'fu_012_research_peer_feedback'
        ? ['fu_043_research_enters_economy']
        : undefined,
    requiresAliveActors: f.requiresAlive,
    requiresOrgActive: f.requiresOrg,
    resolutionHandlerId: f.handler,
    descriptionTh: f.descTh,
    createsCallbackKey: f.callbackKey
  })),
  ...EXTRA_FOLLOWUP_SEEDS.map((e) => ({
    ruleId: e[0],
    triggerIntent: e[1],
    worldScope: e[2],
    horizon: e[3],
    minDelayMonths: e[4],
    maxDelayMonths: e[5],
    linkType: e[6],
    requiresAliveActors: e[7],
    requiresOrgActive: e[8],
    resolutionHandlerId: e[9],
    descriptionTh: e[10]
  }))
];

// =========================================================================
// 4. 30 MULTI-STORY INTERSECTION PATTERNS (Section 20, 21, 36)
// =========================================================================
type IntersectionSeed = [
  string,
  WorldType | 'common',
  string,
  [string, string],
  string[],
  StoryIntersectionPattern['conflictType'],
  string[],
  string
];

const INTERSECTION_SEEDS: IntersectionSeed[] = [
  ['intx_01_research_x_friend_business', 'common', 'งานวิจัยบรรจบกับธุรกิจของเพื่อน', ['research', 'business'], ['known_npc', 'active_research', 'org_demand'], 'OPPORTUNITY_SYNERGY', ['bp_establish_joint_partnership', 'bp_negotiate_role_scope', 'bp_decline_politely'], 'โครงการวิจัยของคุณสอดคล้องกับความต้องการด้านเทคโนโลยีของกิจการที่เพื่อนร่วมงานดูแลอยู่'],
  ['intx_02_study_x_project_time', 'common', 'เวลาเรียนชนกับโครงการสำคัญ', ['education', 'research'], ['active_study', 'active_project'], 'TIME_CONFLICT', ['bp_delay_plan_reschedule', 'bp_reduce_project_scope', 'bp_resolve_resource_conflict'], 'ตารางการศึกษาและกำหนดส่งงานของโครงการใช้เวลาทับซ้อนกัน จำเป็นต้องจัดลำดับความสำคัญ'],
  ['intx_03_mission_x_family_duty', 'common', 'ภารกิจภาคสนามชนกับหน้าที่ครอบครัว', ['mission', 'family'], ['active_mission', 'family_commitment'], 'TIME_CONFLICT', ['bp_seek_family_council', 'bp_delegate_org_task', 'bp_withdraw_from_commitment'], 'กำหนดเดินทางปฏิบัติภารกิจตรงกับช่วงที่ครอบครัวต้องการคนช่วยดูแลธุระสำคัญ'],
  ['intx_04_business_x_research_budget', 'common', 'กิจการและงานวิจัยแข่งขันใช้งบประมาณเดียวกัน', ['business', 'research'], ['active_business', 'active_research', 'limited_capital'], 'RESOURCE_CONFLICT', ['bp_resolve_resource_conflict', 'bp_reduce_project_scope', 'bp_prepare_venture_capital'], 'เงินทุนที่มีอยู่จำกัดไม่สามารถรองรับทั้งการขยายกิจการและการทดลองวิจัยเต็มรูปแบบพร้อมกันได้'],
  ['intx_05_career_x_friendship_goals', 'common', 'เป้าหมายอาชีพต่างทิศทางกับเพื่อนสนิท', ['career', 'friendship'], ['known_npc', 'divergent_goals'], 'GOAL_DIVERGENCE', ['bp_seek_mediation_council', 'bp_negotiate_role_scope', 'bp_comfort_friend_listening'], 'คุณและเพื่อนสนิทมีลำดับความสำคัญด้านอาชีพที่ต่างกันในโครงการเดียวกัน'],
  ['intx_06_org_policy_x_innovation', 'common', 'ข้อจำกัดนโยบายองค์กรกับแนวทางนวัตกรรม', ['organization', 'research'], ['org_membership', 'active_research'], 'AUTHORITY_CONSTRAINT', ['bp_negotiate_role_scope', 'bp_propose_research_grant', 'bp_change_life_plan'], 'ระเบียบขององค์กรกำหนดขั้นตอนอนุมัติที่เข้มงวดต่อการทดลองรูปแบบใหม่'],
  ['intx_07_family_x_relocation', 'common', 'โอกาสอาชีพต่างเมืองกับความผูกพันครอบครัว', ['career', 'family'], ['org_vacancy', 'family_bond'], 'TIME_CONFLICT', ['bp_seek_family_council', 'bp_negotiate_role_scope', 'bp_decline_politely'], 'โอกาสก้าวหน้าในต่างเมืองต้องชั่งน้ำหนักกับการอยู่ใกล้ชิดครอบครัว'],
  ['intx_08_mentor_x_own_path', 'common', 'คำแนะนำของอาจารย์กับเส้นทางที่เลือกเอง', ['education', 'personal'], ['mentor_bond', 'career_pivot'], 'GOAL_DIVERGENCE', ['bp_request_mentor_guidance', 'bp_change_life_plan', 'bp_negotiate_role_scope'], 'แนวทางที่อาจารย์คาดหวังแตกต่างจากเส้นทางอาชีพที่คุณกำลังสนใจ'],
  ['intx_09_career_x_community_crisis', 'common', 'ภาระงานประจำกับงานช่วยเหลือชุมชน', ['career', 'world'], ['active_career', 'world_crisis'], 'TIME_CONFLICT', ['bp_support_civilian_relief', 'bp_delegate_org_task', 'bp_observe_world_quietly'], 'สถานการณ์ส่วนรวมต้องการแรงสนับสนุนในช่วงที่งานประจำกำลังเร่งด่วน'],
  ['intx_10_legacy_x_heir_independence', 'common', 'มรดกตระกูลกับเสรีภาพของคนรุ่นใหม่', ['legacy', 'family'], ['dynasty_legacy', 'heir_present'], 'GOAL_DIVERGENCE', ['bp_teach_heir_directly', 'bp_record_family_chronicle', 'bp_seek_family_council'], 'การส่งต่อกิจการหรือความรู้ต้องเคารพความสนใจและเส้นทางชีวิตของทายาทด้วย'],
  ['intx_11_two_businesses_supplier', 'common', 'สองโครงการแข่งขันใช้ทรัพยากรคู่ค้ารายเดียวกัน', ['business', 'organization'], ['active_business', 'market_tight'], 'RESOURCE_CONFLICT', ['bp_negotiate_trade_route', 'bp_resolve_resource_conflict', 'bp_delay_plan_reschedule'], 'วัตถุดิบสำคัญในตลาดมีจำกัดทำให้หลายโครงการต้องจัดสรรคิวจัดซื้อร่วมกัน'],
  ['intx_12_friendship_x_mentorship', 'common', 'เพื่อนเก่ากลายเป็นผู้ร่วมงานในโครงการสอน', ['friendship', 'education'], ['known_npc', 'shared_memory'], 'OPPORTUNITY_SYNERGY', ['bp_honor_past_callback', 'bp_teach_junior_class', 'bp_accept_project_role'], 'ความคุ้นเคยที่มีมาแต่เดิมช่วยให้ร่วมมือถ่ายทอดความรู้ได้อย่างราบรื่น'],
  // Isekai Intersections (13-21)
  ['intx_13_magic_research_x_crown_war', 'isekai', 'งานวิจัยเวทมนตร์บรรจบกับสถานการณ์สงครามมงกุฎผลึก', ['magic', 'world'], ['active_research', 'world_main_story'], 'OPPORTUNITY_SYNERGY', ['bp_contribute_world_research', 'bp_share_research_openly', 'bp_observe_world_quietly'], 'ความรู้ด้านมานาที่คุณศึกษามีความเกี่ยวข้องโดยตรงกับปัญหาเสถียรภาพในสงครามแห่งมงกุฎผลึก'],
  ['intx_14_merchant_caravan_x_border_tension', 'isekai', 'เส้นทางคาราวานพ่อค้ากับความตึงเครียดชายแดน', ['business', 'world'], ['active_business', 'border_tension'], 'RESOURCE_CONFLICT', ['bp_scout_route_safety', 'bp_negotiate_trade_route', 'bp_delay_plan_reschedule'], 'ความไม่สงบตามแนวชายแดนส่งผลต่อความปลอดภัยและต้นทุนขนส่งสินค้า'],
  ['intx_15_academy_x_guild_doctrine', 'isekai', 'สำนักเวทกับมาตรฐานของกิลด์นักผจญภัย', ['education', 'organization'], ['academy_founded', 'guild_active'], 'AUTHORITY_CONSTRAINT', ['bp_negotiate_role_scope', 'bp_seek_mediation_council', 'bp_share_research_openly'], 'หลักสูตรภาคสนามของสำนักเวทต้องปรับให้สอดคล้องกับระเบียบของกิลด์ท้องถิ่น'],
  ['intx_16_healer_x_aftermath_recovery', 'isekai', 'งานรักษาพยาบาลกับภารกิจฟื้นฟูหลังสงคราม', ['community', 'aftermath'], ['healing_skill', 'active_aftermath'], 'OPPORTUNITY_SYNERGY', ['bp_rebuild_aftermath_district', 'bp_offer_medical_care', 'bp_delegate_org_task'], 'ทักษะการรักษาและการจัดหายาเป็นกำลังสำคัญในช่วงฟื้นฟูชุมชนหลังวิกฤต'],
  ['intx_17_craftsman_x_adventurer_request', 'isekai', 'โรงช่างฝีมือกับคำสั่งทำอุปกรณ์ของทีมสำรวจ', ['craft', 'mission'], ['crafting_skill', 'known_npc'], 'OPPORTUNITY_SYNERGY', ['bp_craft_prototype_item', 'bp_negotiate_compensation', 'bp_decline_politely'], 'ทีมสำรวจที่รู้จักกันต้องการอุปกรณ์เฉพาะทางที่มีความทนทานสูงสำหรับภารกิจระยะไกล'],
  ['intx_18_blessing_x_family_trade', 'isekai', 'เส้นทางพรสวรรค์กับกิจการดั้งเดิมของครอบครัว', ['magic', 'family'], ['awakened', 'family_bond'], 'GOAL_DIVERGENCE', ['bp_seek_family_council', 'bp_change_life_plan', 'bp_accept_family_duty'], 'การพัฒนาพรสวรรค์ใหม่ต้องหาจุดสมดุลกับบทบาทภายในครอบครัว'],
  ['intx_19_kingdom_travel_x_local_academy', 'isekai', 'การเดินทางข้ามอาณาจักรกับภาระงานสอน', ['exploration', 'education'], ['travel_goal', 'teaching_role'], 'TIME_CONFLICT', ['bp_delegate_org_task', 'bp_delay_plan_reschedule', 'bp_withdraw_from_commitment'], 'แผนออกเดินทางเก็บข้อมูลต่างแดนชนกับรอบเปิดภาคเรียนของศิษย์'],
  ['intx_20_arcane_secret_x_public_safety', 'isekai', 'การคุ้มครองงานวิจัยเวทกับความปลอดภัยสาธารณะ', ['research', 'politics'], ['active_research', 'mana_anomaly'], 'AUTHORITY_CONSTRAINT', ['bp_share_research_openly', 'bp_investigate_mana_anomaly', 'bp_negotiate_role_scope'], 'ข้อมูลความผันผวนของมานาอาจช่วยป้องกันภัยแต่ต้องตรวจสอบให้แน่ชัดก่อนประกาศ'],
  ['intx_21_diplomacy_x_merchant_network', 'isekai', 'เครือข่ายพ่อค้าต่างแดนกับการเจรจาความร่วมมือภูมิภาค', ['business', 'politics'], ['trade_network', 'world_main_story'], 'OPPORTUNITY_SYNERGY', ['bp_negotiate_diplomatic_truce', 'bp_expand_trade_network', 'bp_observe_world_quietly'], 'ความสัมพันธ์ทางการค้าข้ามเมืองเปิดช่องทางสื่อสารสำหรับการเจรจาลดความขัดแย้ง'],
  // Hunter Intersections (22-30)
  ['intx_22_pre_gate_friend_x_post_gate_path', 'hunter', 'มิตรภาพก่อนยุค First Gate กับเส้นทางต่างกันหลังยุคเกต', ['friendship', 'world'], ['known_npc', 'post_first_gate'], 'GOAL_DIVERGENCE', ['bp_honor_past_callback', 'bp_comfort_friend_listening', 'bp_establish_joint_partnership'], 'เพื่อนวัยเด็กและคุณต่างได้รับผลกระทบจากยุคแห่งรอยแยกในบทบาทที่แตกต่างกัน'],
  ['intx_23_gate_research_x_guild_expedition', 'hunter', 'โครงการวิจัยรอยแยกบรรจบกับภารกิจสำรวจของกิลด์', ['research', 'mission'], ['post_first_gate', 'active_research'], 'OPPORTUNITY_SYNERGY', ['bp_join_gate_survey_team', 'bp_join_support_logistics', 'bp_investigate_gate_telemetry'], 'สถาบันวิจัยต้องการข้อมูลภาคสนามจากเกตที่กิลด์กำลังเตรียมเข้าสำรวจพอดี'],
  ['intx_24_unawakened_biz_x_hunter_demand', 'hunter', 'ธุรกิจพลเรือนบรรจบกับความต้องการอุปกรณ์ของฮันเตอร์', ['business', 'mission'], ['post_first_gate', 'active_business'], 'OPPORTUNITY_SYNERGY', ['bp_propose_gate_device_rnd', 'bp_negotiate_compensation', 'bp_prepare_venture_capital'], 'ตลาดอุปกรณ์สนับสนุนฮันเตอร์เติบโตขึ้นและสอดคล้องกับความเชี่ยวชาญของกิจการคุณ'],
  ['intx_25_squad_mission_x_injury_recovery', 'hunter', 'สัญญาภารกิจของทีมชนกับช่วงฟื้นฟูอาการบาดเจ็บ', ['mission', 'health'], ['post_first_gate', 'injured_state'], 'RESOURCE_CONFLICT', ['bp_rehabilitate_after_injury', 'bp_delegate_org_task', 'bp_withdraw_from_commitment'], 'สภาพร่างกายยังไม่พร้อมเต็มที่สำหรับภารกิจเสี่ยงสูง จำเป็นต้องปรับบทบาทหรือเลื่อนกำหนด'],
  ['intx_26_guild_management_x_rift_crisis', 'hunter', 'การบริหารกิลด์ภายใต้แรงกดดันของยุคแห่งรอยแยก', ['organization', 'world'], ['post_first_gate', 'world_main_story'], 'RESOURCE_CONFLICT', ['bp_contribute_world_defense', 'bp_contribute_world_research', 'bp_resolve_resource_conflict'], 'การส่งสมาชิกช่วยงานส่วนรวมต้องจัดสมดุลกับความปลอดภัยและงบประมาณของกิลด์'],
  ['intx_27_retirement_x_mentoring_rookies', 'hunter', 'การวางมือจากแนวหน้าบรรจบกับโครงการฝึกฮันเตอร์รุ่นใหม่', ['personal', 'education'], ['post_first_gate', 'veteran_age'], 'OPPORTUNITY_SYNERGY', ['bp_adapt_post_retirement', 'bp_teach_junior_class', 'bp_write_teaching_manual'], 'ประสบการณ์ภาคสนามหลายปีมีคุณค่าอย่างยิ่งในการช่วยลดความสูญเสียของผู้ตื่นพลังรุ่นใหม่'],
  ['intx_28_device_patent_x_org_regulation', 'hunter', 'การพัฒนาอุปกรณ์ยุคเกตกับมาตรฐานความปลอดภัยของสมาคม', ['research', 'organization'], ['post_first_gate', 'active_research'], 'AUTHORITY_CONSTRAINT', ['bp_audit_contract_terms', 'bp_investigate_research_data', 'bp_negotiate_role_scope'], 'อุปกรณ์รุ่นใหม่ต้องผ่านการรับรองมาตรฐานความปลอดภัยก่อนใช้งานจริงในเกต'],
  ['intx_29_civilian_family_x_gate_evacuation', 'hunter', 'แผนดูแลครอบครัวพลเรือนในช่วงปรับผังเมืองยุคเกต', ['family', 'world'], ['post_first_gate', 'family_bond'], 'TIME_CONFLICT', ['bp_seek_family_council', 'bp_support_civilian_relief', 'bp_accept_family_duty'], 'การปรับพื้นที่ปลอดภัยรอบเขตรอยแยกกระทบต่อที่พักและตารางงานของสมาชิกในครอบครัว'],
  ['intx_30_global_rift_accord_x_research', 'hunter', 'ความร่วมมือวิจัยนานาชาติในช่วงฟื้นฟูหลังวิกฤตรอยแยก', ['research', 'aftermath'], ['post_first_gate', 'active_aftermath'], 'OPPORTUNITY_SYNERGY', ['bp_rebuild_aftermath_district', 'bp_share_research_openly', 'bp_contribute_world_research'], 'ข้อมูลการควบคุมรอยแยกจากหลายองค์กรกำลังถูกหลอมรวมเพื่อสร้างระบบเตือนภัยถาวร']
];

export const STORY_INTERSECTION_PATTERNS_30: StoryIntersectionPattern[] = INTERSECTION_SEEDS.map((s) => ({
  patternId: s[0],
  worldScope: s[1],
  titleTh: s[2],
  storyDomains: s[3],
  requiredSharedContext: s[4],
  conflictType: s[5],
  resolutionBlueprintIds: s[6],
  summaryTemplateTh: s[7]
}));

// =========================================================================
// 5. +12 NPC PERSONAL STORY TEMPLATES (48 from Phase 11.1 + 12 = 60 total)
// =========================================================================
export const NPC_PERSONAL_STORY_EXPANSION_12: PersonalStoryArchetypeDef[] = [
  {
    id: 'ps_49_com_adult_career_pivot',
    worldScope: 'common',
    category: 'career',
    titleTh: 'การเปลี่ยนสายอาชีพกลางวัย',
    triggerGoalCategories: ['career', 'education'],
    minAgeMonths: 264,
    stages: [
      { stage: 1, titleTh: 'ทบทวนเส้นทางเดิม', progressSummaryTh: 'เริ่มลงเรียนเสริมทักษะใหม่ควบคู่กับงานประจำ', setbackSummaryTh: 'ภาระค่าใช้จ่ายทำให้ต้องชะลอแผนชั่วคราว' },
      { stage: 2, titleTh: 'ทดลองงานสายใหม่', progressSummaryTh: 'ได้รับโอกาสทำโครงการทดลองในสายงานใหม่', setbackSummaryTh: 'การปรับตัวกับมาตรฐานใหม่ยังต้องใช้เวลา' },
      { stage: 3, titleTh: 'ตั้งหลักในอาชีพใหม่', progressSummaryTh: 'ย้ายสายงานได้สำเร็จและสร้างรายได้ที่มั่นคงขึ้น', setbackSummaryTh: 'ตัดสินใจกลับไปประยุกต์ทักษะใหม่ในงานเดิมแทน' }
    ]
  },
  {
    id: 'ps_50_com_community_library',
    worldScope: 'common',
    category: 'community',
    titleTh: 'การสร้างห้องสมุดและแหล่งเรียนรู้ชุมชน',
    triggerGoalCategories: ['community', 'education'],
    minAgeMonths: 216,
    stages: [
      { stage: 1, titleTh: 'รวบรวมหนังสือและพื้นที่', progressSummaryTh: 'เชิญชวนเพื่อนบ้านและองค์กรร่วมบริจาคตำรา', setbackSummaryTh: 'งบประมาณจัดหาสถานที่ยังไม่เพียงพอ' },
      { stage: 2, titleTh: 'เปิดให้เยาวชนเข้าใช้', progressSummaryTh: 'เด็กและวัยรุ่นในพื้นที่เริ่มเข้ามาอ่านหนังสือเป็นประจำ', setbackSummaryTh: 'ขาดอาสาสมัครดูแลประจำวันจึงต้องปรับเวลาเปิด' },
      { stage: 3, titleTh: 'แหล่งเรียนรู้ยั่งยืน', progressSummaryTh: 'ชุมชนร่วมกันสนับสนุนให้ห้องสมุดดำเนินต่อได้อย่างมั่นคง', setbackSummaryTh: 'รวมคลังหนังสือเข้ากับโรงเรียนท้องถิ่นเพื่อให้ใช้งานต่อได้' }
    ]
  },
  {
    id: 'ps_51_com_elder_memoir',
    worldScope: 'common',
    category: 'mentorship',
    titleTh: 'การบันทึกความทรงจำและบทเรียนชีวิต',
    triggerGoalCategories: ['mentorship', 'family'],
    minAgeMonths: 480,
    stages: [
      { stage: 1, titleTh: 'รวบรวมเรื่องราวที่ผ่านมา', progressSummaryTh: 'เริ่มจดบันทึกเหตุการณ์สำคัญและรายชื่อผู้ร่วมเดินทางในชีวิต', setbackSummaryTh: 'สุขภาพที่อ่อนล้าทำให้ต้องค่อยๆ เขียนทีละน้อย' },
      { stage: 2, titleTh: 'แบ่งปันแก่คนรุ่นหลัง', progressSummaryTh: 'ลูกหลานและคนรู้จักได้อ่านบันทึกและซักถามประสบการณ์จริง', setbackSummaryTh: 'เอกสารบางส่วนสูญหายจึงบันทึกเฉพาะเรื่องที่ยืนยันได้' },
      { stage: 3, titleTh: 'มรดกทางความคิด', progressSummaryTh: 'บันทึกชีวิตถูกเก็บรักษาไว้ในหอจดหมายเหตุครอบครัว', setbackSummaryTh: 'ส่งต่อฉบับร่างให้ญาติช่วยดูแลต่อไป' }
    ]
  },
  {
    id: 'ps_52_com_artisan_cooperative',
    worldScope: 'common',
    category: 'wealth',
    titleTh: 'การรวมกลุ่มช่างฝีมือท้องถิ่น',
    triggerGoalCategories: ['wealth', 'community'],
    minAgeMonths: 228,
    stages: [
      { stage: 1, titleTh: 'ชักชวนช่างในย่านเดียวกัน', progressSummaryTh: 'เริ่มแบ่งปันแหล่งวัตถุดิบเพื่อลดต้นทุนการผลิต', setbackSummaryTh: 'ความเห็นเรื่องมาตรฐานสินค้ายังไม่ตรงกัน' },
      { stage: 2, titleTh: 'รับงานสั่งทำร่วมกัน', progressSummaryTh: 'กลุ่มช่างส่งมอบงานใหญ่ได้ตรงเวลาและได้ค่าตอบแทนยุติธรรม', setbackSummaryTh: 'คำสั่งซื้อลดลงตามฤดูกาลต้องปรับสายการผลิต' },
      { stage: 3, titleTh: 'สหกรณ์ช่างที่มั่นคง', progressSummaryTh: 'จัดตั้งเครือข่ายช่างท้องถิ่นที่มีลูกค้าประจำต่อเนื่อง', setbackSummaryTh: 'แยกย้ายไปดูแลโรงช่างส่วนตัวโดยยังช่วยเหลือกันเมื่อจำเป็น' }
    ]
  },
  {
    id: 'ps_53_isk_wandering_cartographer',
    worldScope: 'isekai',
    category: 'exploration',
    titleTh: 'นักทำแผนที่เส้นทางข้ามอาณาจักร',
    triggerGoalCategories: ['exploration', 'research'],
    minAgeMonths: 192,
    stages: [
      { stage: 1, titleTh: 'สำรวจเส้นทางชายแดน', progressSummaryTh: 'บันทึกจุดพักน้ำและเส้นทางปลอดภัยสำหรับขบวนพ่อค้า', setbackSummaryTh: 'สภาพอากาศแปรปรวนทำให้ต้องพักการสำรวจ' },
      { stage: 2, titleTh: 'ตรวจสอบแผนที่ร่วมกับกิลด์', progressSummaryTh: 'แผนที่ฉบับปรับปรุงช่วยลดอุบัติเหตุของนักเดินทางได้จริง', setbackSummaryTh: 'งบสนับสนุนจากเมืองปลายทางล่าช้า' },
      { stage: 3, titleTh: 'ตำราแผนที่มาตรฐาน', progressSummaryTh: 'แผนที่ถูกนำไปใช้แพร่หลายในสมาคมพ่อค้าและนักผจญภัย', setbackSummaryTh: 'บันทึกข้อมูลเท่าที่สำรวจได้จริงไว้ในหอจดหมายเหตุ' }
    ]
  },
  {
    id: 'ps_54_isk_ordinary_blessing_craft',
    worldScope: 'isekai',
    category: 'craft',
    titleTh: 'การพลิกแพลงพรธรรมดาสู่งานช่างชั้นยอด',
    triggerGoalCategories: ['craft', 'career'],
    minAgeMonths: 168,
    stages: [
      { stage: 1, titleTh: 'ทดลองประยุกต์พรพื้นฐาน', progressSummaryTh: 'ค้นพบวิธีใช้พรที่ดูเรียบง่ายช่วยควบคุมอุณหภูมิและความละเอียดในโรงช่าง', setbackSummaryTh: 'ผลงานชุดแรกยังไม่ได้มาตรฐานตามที่ตั้งใจ' },
      { stage: 2, titleTh: 'สร้างเอกลักษณ์เฉพาะตัว', progressSummaryTh: 'ชิ้นงานมีความทนทานสูงจนลูกค้าเริ่มบอกต่อ', setbackSummaryTh: 'ต้นทุนวัตถุดิบหายากเพิ่มขึ้นต้องปรับแบบ' },
      { stage: 3, titleTh: 'ช่างฝีมือผู้ได้รับการยอมรับ', progressSummaryTh: 'เปิดโรงช่างและถ่ายทอดเทคนิคให้ลูกศิษย์รุ่นใหม่', setbackSummaryTh: 'รักษาการผลิตขนาดเล็กคุณภาพสูงเพื่อความมั่นคง' }
    ]
  },
  {
    id: 'ps_55_isk_herbal_sanctuary',
    worldScope: 'isekai',
    category: 'community',
    titleTh: 'เรือนสมุนไพรและการดูแลผู้ป่วยชายแดน',
    triggerGoalCategories: ['community', 'research'],
    minAgeMonths: 204,
    stages: [
      { stage: 1, titleTh: 'เพาะปลูกสมุนไพรจำเป็น', progressSummaryTh: 'จัดเตรียมยารักษาโรคพื้นฐานสำหรับหมู่บ้านห่างไกล', setbackSummaryTh: 'ภัยแล้งทำลายแปลงสมุนไพรบางส่วน' },
      { stage: 2, titleTh: 'ขยายเครือข่ายผู้รักษา', progressSummaryTh: 'ร่วมมือกับหมอประจำเมืองแลกเปลี่ยนสูตรยาและเวชภัณฑ์', setbackSummaryTh: 'การขนส่งช่วงความตึงเครียดชายแดนล่าช้า' },
      { stage: 3, titleTh: 'ศูนย์ดูแลสุขภาพประจำถิ่น', progressSummaryTh: 'เรือนสมุนไพรกลายเป็นที่พึ่งสำคัญของคนในภูมิภาค', setbackSummaryTh: 'ดูแลเฉพาะชุมชนใกล้เคียงตามกำลังทรัพยากรที่มี' }
    ]
  },
  {
    id: 'ps_56_isk_magic_archive_keeper',
    worldScope: 'isekai',
    category: 'mentorship',
    titleTh: 'ผู้รวบรวมและอนุรักษ์ตำราเวทโบราณ',
    triggerGoalCategories: ['research', 'mentorship'],
    minAgeMonths: 240,
    stages: [
      { stage: 1, titleTh: 'คัดลอกและจัดหมวดหมู่ตำรา', progressSummaryTh: 'กู้คืนบันทึกเวทพื้นฐานที่กำลังชำรุดเสียหาย', setbackSummaryTh: 'เอกสารบางเล่มภาษาเก่าเกินกว่าจะแปลได้ทันที' },
      { stage: 2, titleTh: 'เปิดหอตำราให้นักเรียนค้นคว้า', progressSummaryTh: 'นักเวทรุ่นใหม่เข้ามาใช้ตำราในการศึกษาและทดลอง', setbackSummaryTh: 'ค่าบำรุงรักษาหอตำราสูงต้องหาผู้สนับสนุนเพิ่ม' },
      { stage: 3, titleTh: 'คลังความรู้ข้ามรุ่น', progressSummaryTh: 'จัดตั้งหอจดหมายเหตุเวทมนตร์ที่มีผู้ดูแลสืบต่อ', setbackSummaryTh: 'มอบตำราที่รวบรวมไว้ให้สถาบันหลวงเก็บรักษา' }
    ]
  },
  {
    id: 'ps_57_hnt_unawakened_analyst',
    worldScope: 'hunter',
    category: 'career',
    titleTh: 'นักวิเคราะห์ข้อมูลเกตผู้ไม่ตื่นพลัง',
    triggerGoalCategories: ['career', 'research'],
    minAgeMonths: 192,
    stages: [
      { stage: 1, titleTh: 'เรียนรู้ระบบอ่านค่าพลังงาน', progressSummaryTh: 'ฝึกวิเคราะห์สถิติความเสถียรของเกตจากข้อมูลสาธารณะ', setbackSummaryTh: 'ถูกมองข้ามในระยะแรกเพราะไม่มีใบอนุญาตฮันเตอร์' },
      { stage: 2, titleTh: 'พิสูจน์ความแม่นยำของแบบจำลอง', progressSummaryTh: 'คำเตือนความผิดปกติของรอยแยกช่วยทีมภาคสนามหลีกเลี่ยงอันตรายได้จริง', setbackSummaryTh: 'อุปกรณ์ประมวลผลล้าสมัยต้องขอรับงบปรับปรุง' },
      { stage: 3, titleTh: 'ผู้เชี่ยวชาญด้านข้อมูลยุคเกต', progressSummaryTh: 'ได้รับตำแหน่งนักวิเคราะห์หลักในศูนย์ควบคุมรอยแยก', setbackSummaryTh: 'เปิดบริการที่ปรึกษาข้อมูลอิสระแก่กิลด์ขนาดกลาง' }
    ]
  },
  {
    id: 'ps_58_hnt_gate_gear_engineer',
    worldScope: 'hunter',
    category: 'research',
    titleTh: 'วิศวกรออกแบบอุปกรณ์ป้องกันยุคเกต',
    triggerGoalCategories: ['research', 'wealth'],
    minAgeMonths: 204,
    stages: [
      { stage: 1, titleTh: 'ออกแบบชุดตรวจจับและป้องกัน', progressSummaryTh: 'สร้างต้นแบบอุปกรณ์ที่ช่วยลดแรงกระแทกในพื้นที่รอยแยก', setbackSummaryTh: 'วัสดุทดสอบมีราคาสูงและจัดหาล่าช้า' },
      { stage: 2, titleTh: 'ทดสอบร่วมกับทีมสำรวจ', progressSummaryTh: 'ได้รับผลตอบรับเชิงบวกจากภาคสนามและปรับปรุงรุ่นที่สอง', setbackSummaryTh: 'ต้องปรับแก้ระบบตามข้อกำหนดความปลอดภัยของสมาคม' },
      { stage: 3, titleTh: 'สายการผลิตอุปกรณ์มาตรฐาน', progressSummaryTh: 'อุปกรณ์ได้รับการรับรองและผลิตส่งมอบให้หลายกิลด์', setbackSummaryTh: 'ขายสิทธิบัตรให้สถาบันวิจัยเพื่อนำไปผลิตต่อ' }
    ]
  },
  {
    id: 'ps_59_hnt_rehab_specialist',
    worldScope: 'hunter',
    category: 'community',
    titleTh: 'ผู้เชี่ยวชาญฟื้นฟูอาการบาดเจ็บของฮันเตอร์',
    triggerGoalCategories: ['community', 'survival'],
    minAgeMonths: 216,
    stages: [
      { stage: 1, titleTh: 'ศึกษาผลกระทบจากการลงเกต', progressSummaryTh: 'รวบรวมแนวทางกายภาพบำบัดและการดูแลผู้บาดเจ็บภาคสนาม', setbackSummaryTh: 'ขาดแคลนอุปกรณ์ทางการแพทย์เฉพาะทาง' },
      { stage: 2, titleTh: 'เปิดคลินิกฟื้นฟูเฉพาะทาง', progressSummaryTh: 'ช่วยให้ฮันเตอร์หลายรายฟื้นตัวหรือปรับเปลี่ยนอาชีพได้อย่างปลอดภัย', setbackSummaryTh: 'จำนวนผู้ป่วยเพิ่มขึ้นมากจนต้องฝึกผู้ช่วยเพิ่ม' },
      { stage: 3, titleTh: 'ศูนย์ฟื้นฟูและปรับตัวหลังแนวหน้า', progressSummaryTh: 'ได้รับการสนับสนุนจากสมาคมให้ขยายบริการทั่วภูมิภาค', setbackSummaryTh: 'เน้นดูแลผู้ป่วยรายบุคคลในคลินิกขนาดกะทัดรัด' }
    ]
  },
  {
    id: 'ps_60_hnt_retired_instructor',
    worldScope: 'hunter',
    category: 'mentorship',
    titleTh: 'อดีตฮันเตอร์ผู้วางรากฐานหลักสูตรความปลอดภัย',
    triggerGoalCategories: ['mentorship', 'power'],
    minAgeMonths: 360,
    stages: [
      { stage: 1, titleTh: 'ถอดบทเรียนจากการลงเกต', progressSummaryTh: 'เรียบเรียงคู่มือการเอาตัวรอดและแผนถอยฉุกเฉินจากประสบการณ์จริง', setbackSummaryTh: 'อาการบาดเจ็บเก่าทำให้ไม่สามารถสาธิตภาคสนามหนักได้' },
      { stage: 2, titleTh: 'อบรมทีมผู้ตื่นพลังหน้าใหม่', progressSummaryTh: 'ทีมที่ผ่านการอบรมปฏิบัติภารกิจได้อย่างมีวินัยและปลอดภัยขึ้น', setbackSummaryTh: 'บางกิลด์ยังให้ความสำคัญกับความเร็วมากกว่าความปลอดภัย' },
      { stage: 3, titleTh: 'มาตรฐานฝึกอบรมรุ่นถัดไป', progressSummaryTh: 'หลักสูตรถูกบรรจุเป็นพื้นฐานก่อนรับใบอนุญาตภาคสนาม', setbackSummaryTh: 'ยังคงให้คำปรึกษาแก่ทีมอิสระที่เข้ามาขอคำแนะนำ' }
    ]
  }
];
