import {
  AdaptiveStoryLengthTier,
  CompositionGrammarElementType,
  NarrativePriorityTier,
  NarrativeStoryletArchetype2,
  StoryArcHorizon,
  StoryArcScope,
  StoryArcStateDef,
  StoryArcTemplate2,
} from '../types';
import { NarrativeContentRegistry2 } from './InfiniteNarrativeContentPack';

// =========================================================================
// 1. 36 LONG-TERM RELATIONSHIP STORY ARCS (Section 46: 12 COMMON + 12 ISEKAI + 12 HUNTER)
// =========================================================================

interface RelArcSeed {
  id: string;
  worldScope: 'common' | 'isekai' | 'hunter';
  eraScope: 'any' | 'pre_first_gate' | 'post_first_gate';
  horizon: StoryArcHorizon;
  defaultScope: StoryArcScope;
  titleTh: string;
  summaryTh: string;
  minAgeMonths: number;
  maxAgeMonths: number;
  entryRequirements: string[];
  approaches: string[];
  approachLabelsTh: string[];
  resolutions: string[];
  stageLabelsTh: string[];
  terminationConditions: string[];
}

const REL_ARC_SEEDS_36: RelArcSeed[] = [
  // COMMON — 12 ARCS (Exact Section 46 titles)
  {
    id: 'arc_rel_com_01_childhood_friendship',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'มิตรภาพที่เติบโตจากวัยเด็ก',
    summaryTh: 'ความสัมพันธ์กับเพื่อนวัยเด็กที่เริ่มจากการพบกันและทำกิจกรรมร่วมกันจริง เติบโตผ่านช่วงวัยเรียนสู่วัยผู้ใหญ่',
    minAgeMonths: 60, maxAgeMonths: 600, entryRequirements: ['known_childhood_peer'],
    approaches: ['keep_shared_activity', 'respect_space', 'deepen_trust'],
    approachLabelsTh: ['ร่วมทำกิจกรรมตามวัยอย่างสม่ำเสมอ', 'เคารพเวลาและความสนใจที่แตกต่างของเพื่อน', 'ช่วยเหลือกันในเรื่องที่ทำได้จริง'],
    resolutions: ['LIFELONG_FRIEND', 'WARM_DISTANT_FRIEND', 'SEPARATE_PATHS'],
    stageLabelsTh: ['ทำความรู้จักในวัยเด็ก', 'ทำกิจกรรมและเรียนรู้ร่วมกัน', 'ผ่านช่วงเปลี่ยนผ่านวัยรุ่น', 'สนับสนุนกันเมื่อเข้าสู่วัยผู้ใหญ่', 'ปรับจังหวะการติดต่อตามภาระชีวิต', 'มิตรภาพที่มั่นคงตามประวัติจริง'],
    terminationConditions: ['childhood_friendship_matured'],
  },
  {
    id: 'arc_rel_com_02_different_life_paths',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'เพื่อนสนิทที่เลือกเส้นทางชีวิตต่างกัน',
    summaryTh: 'เมื่อเพื่อนสนิทเลือกสายงาน เมือง หรือรูปแบบชีวิตต่างกัน ทั้งสองฝ่ายเรียนรู้ที่จะเคารพทางเลือกและปรับรูปแบบการติดต่อ',
    minAgeMonths: 180, maxAgeMonths: 840, entryRequirements: ['close_friend_exists'],
    approaches: ['celebrate_choice', 'long_distance_pact', 'gentle_distance'],
    approachLabelsTh: ['ร่วมแสดงความยินดีกับเส้นทางของอีกฝ่าย', 'ตกลงช่องทางส่งข่าวคราวระยะไกลตามจริง', 'ยอมรับระยะห่างอย่างเข้าใจโดยไม่โกรธเคือง'],
    resolutions: ['RESPECTFUL_LONG_DISTANCE', 'OCCASIONAL_LETTERS', 'NATURAL_DRIFT'],
    stageLabelsTh: ['รับรู้แผนชีวิตที่แตกต่างของเพื่อน', 'พูดคุยแลกเปลี่ยนมุมมองอย่างเปิดเผย', 'ส่งท้ายก่อนแยกย้ายไปตามหน้าที่', 'ปรับตัวกับการติดต่อระยะไกล', 'พบการเปลี่ยนแปลงของชีวิตแต่ละฝ่าย', 'รักษาความเคารพในทางเลือกของกันและกัน'],
    terminationConditions: ['divergent_paths_accepted'],
  },
  {
    id: 'arc_rel_com_03_reunion_old_friend',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การกลับมาพบเพื่อนเก่า',
    summaryTh: 'กลับมาพบเพื่อนคนเดิมที่มีประวัติและรหัสตัวละครจริงหลังจากต่างฝ่ายต่างใช้ชีวิตผ่านไปหลายปี',
    minAgeMonths: 240, maxAgeMonths: 960, entryRequirements: ['existing_historical_friend'],
    approaches: ['honest_catchup', 'rebuild_activity', 'fond_farewell'],
    approachLabelsTh: ['นั่งสนทนาอัปเดตชีวิตจริงตลอดหลายปีที่ผ่านมา', 'ชวนทำกิจกรรมหรือร่วมงานตามความสนใจปัจจุบัน', 'เก็บความทรงจำดี ๆ ไว้และต่างเดินหน้าชีวิตต่อไป'],
    resolutions: ['RECONNECTED_BOND', 'WARM_MEMORY_CLOSURE', 'NEW_COLLABORATION'],
    stageLabelsTh: ['โคจรมาพบกันในพื้นที่เดียวกันจริง', 'ยืนยันความทรงจำและเรื่องราวในอดีต', 'รับฟังการเติบโตและครอบครัวของแต่ละฝ่าย', 'สำรวจว่าความสนใจปัจจุบันยังเชื่อมโยงกันหรือไม่', 'ตัดสินใจระดับการติดต่อในอนาคต', 'บทสรุปของการหวนคืนมิตรภาพ'],
    terminationConditions: ['reunion_resolved'],
  },
  {
    id: 'arc_rel_com_04_understanding_bond',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'ความสัมพันธ์ที่พัฒนาจากความเข้าใจ',
    summaryTh: 'บุคคลที่มีพื้นฐานหรือบุคลิกแตกต่างกันค่อย ๆ สร้างความไว้วางใจผ่านการรับฟัง การรักษาคำสัญญา และการเคารพขอบเขต',
    minAgeMonths: 168, maxAgeMonths: 900, entryRequirements: ['known_npc_real_interaction'],
    approaches: ['patient_listening', 'consistent_reliability', 'clear_boundaries'],
    approachLabelsTh: ['รับฟังมุมมองและค่านิยมที่แตกต่างอย่างตั้งใจ', 'พิสูจน์ความน่าเชื่อถือด้วยการรักษาคำสัญญา', 'สื่อสารขอบเขตส่วนตัวให้ชัดเจนตั้งแต่ต้น'],
    resolutions: ['DEEP_MUTUAL_TRUST', 'RESPECTED_COMPANION', 'POLITE_ACQUAINTANCE'],
    stageLabelsTh: ['เห็นความแตกต่างของมุมมองและวิถีชีวิต', 'ร่วมผ่านสถานการณ์ที่ต้องพึ่งพาความเข้าใจ', 'แลกเปลี่ยนความคิดเห็นอย่างซื่อสัตย์', 'สร้างความไว้วางใจจากหลักฐานจริง', 'เคารพความแตกต่างโดยไม่พยายามเปลี่ยนอีกฝ่าย', 'ความสัมพันธ์ที่มั่นคงบนฐานความเข้าใจ'],
    terminationConditions: ['understanding_bond_established'],
  },
  {
    id: 'arc_rel_com_05_gradual_romance',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'ความรักที่เติบโตอย่างค่อยเป็นค่อยไป',
    summaryTh: 'ความสัมพันธ์ระหว่างผู้ใหญ่สองคนที่เริ่มจากความคุ้นเคย ความไว้วางใจ และความสมัครใจจริง รองรับทั้งการตอบรับ การขอเวลา และการปฏิเสธ',
    minAgeMonths: 216, maxAgeMonths: 900, entryRequirements: ['adult_age_18_plus'],
    approaches: ['shared_time_respect', 'honest_dialogue', 'respect_decision'],
    approachLabelsTh: ['ใช้เวลาเรียนรู้ตัวตนและค่านิยมของกันและกัน', 'เปิดใจสื่อสารความรู้สึกอย่างให้เกียรติ', 'เคารพคำตอบไม่ว่าจะเป็นการตกลงหรือการปฏิเสธ'],
    resolutions: ['MUTUAL_DATING', 'STAY_CLOSE_FRIENDS', 'BOUNDARY_RESPECTED'],
    stageLabelsTh: ['ทำความรู้จักในฐานะผู้ใหญ่ที่มีชีวิตของตนเอง', 'สะสมประสบการณ์ร่วมและความสบายใจ', 'สังเกตความสอดคล้องของเป้าหมายชีวิต', 'สื่อสารความรู้สึกอย่างตรงไปตรงมา', 'รับฟังการตัดสินใจอย่างอิสระของอีกฝ่าย', 'ตกลงสถานะร่วมกันหรือคงมิตรภาพอย่างให้เกียรติ'],
    terminationConditions: ['gradual_romance_resolved'],
  },
  {
    id: 'arc_rel_com_06_shared_life_partnership',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'HOUSEHOLD',
    titleTh: 'การสร้างชีวิตคู่ตามเป้าหมายร่วมกัน',
    summaryTh: 'คู่รักผู้ใหญ่ที่ตกลงใช้ชีวิตร่วมกัน วางแผนที่อยู่อาศัย การงาน การเงิน และข้อตกลงชีวิตคู่โดยไม่ลดทอนความฝันของแต่ละฝ่าย',
    minAgeMonths: 216, maxAgeMonths: 960, entryRequirements: ['adult_mutual_partner'],
    approaches: ['equal_planning', 'career_coordination', 'transparent_agreement'],
    approachLabelsTh: ['วางแผนที่พักและหน้าที่ในบ้านอย่างเท่าเทียม', 'สนับสนุนความก้าวหน้าในอาชีพของทั้งสองฝ่าย', 'จัดทำข้อตกลงชีวิตคู่และการเงินที่โปร่งใส'],
    resolutions: ['BALANCED_PARTNERSHIP', 'REVISED_ARRANGEMENT', 'AMICABLE_SEPARATION'],
    stageLabelsTh: ['หารือความคาดหวังชีวิตคู่ระยะยาว', 'ตกลงรูปแบบที่อยู่อาศัยและบัญชีทรัพย์สิน', 'ปรับตัวเมื่อเส้นทางอาชีพเปลี่ยนแปลง', 'สนับสนุนกันในช่วงความท้าทายของชีวิต', 'ทบทวนข้อตกลงตามช่วงวัยที่เปลี่ยนไป', 'ชีวิตคู่ที่มั่นคงบนความเท่าเทียม'],
    terminationConditions: ['shared_partnership_stabilized'],
  },
  {
    id: 'arc_rel_com_07_family_life_stages',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'HOUSEHOLD',
    titleTh: 'ครอบครัวที่เปลี่ยนผ่านตามช่วงวัย',
    summaryTh: 'สมาชิกครอบครัวต่างเติบโต ปรับบทบาท ดูแลผู้สูงอายุ และสนับสนุนคนรุ่นใหม่ตามความเป็นจริงของแต่ละช่วงชีวิต',
    minAgeMonths: 192, maxAgeMonths: 1020, entryRequirements: ['active_family_bonds'],
    approaches: ['family_dialogue', 'shared_duty_plan', 'respect_autonomy'],
    approachLabelsTh: ['จัดเวลาพูดคุยรับฟังทุกวัยในครอบครัว', 'แบ่งหน้าที่และค่าใช้จ่ายตามกำลังจริง', 'เปิดโอกาสให้สมาชิกแต่ละคนเลือกเส้นทางของตนเอง'],
    resolutions: ['RESILIENT_FAMILY', 'INDEPENDENT_HOUSEHOLDS', 'CAREGIVING_HARMONY'],
    stageLabelsTh: ['รับรู้การเปลี่ยนบทบาทของสมาชิกในบ้าน', 'จัดการสมดุลเวลางานและเวลาครอบครัว', 'ร่วมรับมือภาระความรับผิดชอบสำคัญ', 'ปรับรูปแบบการดูแลเมื่อผู้อาวุโสเกษียณ', 'ต้อนรับการเติบโตเป็นอิสระของคนรุ่นถัดไป', 'ครอบครัวที่เชื่อมโยงกันด้วยความเข้าใจ'],
    terminationConditions: ['family_transition_complete'],
  },
  {
    id: 'arc_rel_com_08_parenting_independent_child',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'HOUSEHOLD',
    titleTh: 'การเลี้ยงดูบุตรที่มีความฝันของตนเอง',
    summaryTh: 'ผู้ปกครองดูแลและสนับสนุนการศึกษาของบุตร ขณะที่บุตรค่อย ๆ ค้นพบความสนใจและเลือกเส้นทางอาชีพของตนเองอย่างอิสระ',
    minAgeMonths: 216, maxAgeMonths: 960, entryRequirements: ['is_parent_or_guardian'],
    approaches: ['nurture_curiosity', 'support_education', 'encourage_autonomy'],
    approachLabelsTh: ['สังเกตและส่งเสริมความสนใจเฉพาะตัวของบุตร', 'จัดสรรโอกาสการเรียนรู้ตามทรัพยากรครอบครัว', 'ยอมรับการตัดสินใจด้านอาชีพของบุตรเมื่อเติบโต'],
    resolutions: ['INDEPENDENT_THRIVING_CHILD', 'MUTUAL_RESPECT_BOND', 'DIFFERENT_CAREER_PRIDE'],
    stageLabelsTh: ['ดูแลพัฒนาการวัยเด็กอย่างอบอุ่น', 'เห็นความสนใจเฉพาะตัวที่บุตรเลือกเอง', 'สนับสนุนการเรียนรู้ตามช่วงวัยจริง', 'ผ่านช่วงหัวเลี้ยวหัวต่อวัยรุ่นและพิธีสำคัญ', 'รับฟังแผนอาชีพที่อาจต่างจากผู้ปกครอง', 'ภาคภูมิใจในตัวตนอิสระของบุตร'],
    terminationConditions: ['child_independence_reached'],
  },
  {
    id: 'arc_rel_com_09_conflict_reconciliation',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'ความขัดแย้งและการปรับความเข้าใจ',
    summaryTh: 'เมื่อเกิดความเห็นต่างหรือการผิดคำสัญญาจากเหตุจริง ทั้งสองฝ่ายต้องเลือกระหว่างการรับฟัง แก้ไข ชดเชย หรือรักษาระยะห่างอย่างเคารพกัน',
    minAgeMonths: 144, maxAgeMonths: 960, entryRequirements: ['recorded_conflict_origin'],
    approaches: ['active_listening', 'concrete_restitution', 'respectful_boundary'],
    approachLabelsTh: ['เปิดใจรับฟังข้อเท็จจริงและการตีความของอีกฝ่าย', 'ยอมรับผิดและแก้ไขความเสียหายตามจริง', 'เคารพการตัดสินใจหากอีกฝ่ายต้องการระยะห่าง'],
    resolutions: ['HEALED_WITH_HISTORY', 'GUARDED_PEACE', 'RESPECTFUL_PARTING'],
    stageLabelsTh: ['ตระหนักถึงต้นเหตุจริงของความขัดแย้ง', 'ทบทวนข้อเท็จจริงและส่วนที่ตนต้องรับผิดชอบ', 'เสนอการพูดคุยหรือปรับข้อตกลง', 'ลงมือแก้ไขอย่างสม่ำเสมอแทนคำพูดลอย ๆ', 'รับฟังคำตอบรับของอีกฝ่ายโดยไม่บังคับ', 'ปิดปมความขัดแย้งโดยยังเก็บบันทึกประวัติจริง'],
    terminationConditions: ['conflict_arc_concluded'],
  },
  {
    id: 'arc_rel_com_10_moving_on_new_chapter',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การเริ่มต้นใหม่หลังความสัมพันธ์สิ้นสุด',
    summaryTh: 'จัดการข้อตกลง ทรัพย์สิน และความรับผิดชอบอย่างเป็นธรรมหลังการแยกทาง รักษาศักดิ์ศรีและก้าวสู่บทใหม่ของชีวิต',
    minAgeMonths: 216, maxAgeMonths: 960, entryRequirements: ['adult_separation_or_loss'],
    approaches: ['fair_settlement', 'personal_recovery', 'healthy_coparenting'],
    approachLabelsTh: ['สะสางข้อตกลงและทรัพย์สินตามกฎหมายอย่างยุติธรรม', 'ให้เวลาดูแลใจ เป้าหมายงาน และชีวิตส่วนตัว', 'คงความรับผิดชอบร่วมต่อบุตรหากมีโดยไม่ลบสายเลือด'],
    resolutions: ['PEACEFUL_INDEPENDENCE', 'CONSTRUCTIVE_COPARENT', 'READY_FOR_NEW_CHAPTER'],
    stageLabelsTh: ['ยอมรับการเปลี่ยนแปลงของสถานะความสัมพันธ์', 'จัดการที่อยู่อาศัยและข้อตกลงค้างคาอย่างโปร่งใส', 'ฟื้นฟูจังหวะชีวิตประจำวันและสังคมรอบตัว', 'ทบทวนบทเรียนโดยไม่จมอยู่กับความโกรธ', 'สร้างเป้าหมายชีวิตใหม่ของตนเอง', 'ก้าวต่ออย่างมั่นคงและสงบใจ'],
    terminationConditions: ['new_chapter_stabilized'],
  },
  {
    id: 'arc_rel_com_11_student_to_mentor',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'จากลูกศิษย์สู่อาจารย์',
    summaryTh: 'เรียนรู้ศาสตร์จากอาจารย์จริง พัฒนาผลงานของตนเอง และเมื่อเชี่ยวชาญจริงจึงก้าวขึ้นถ่ายทอดวิชาแก่ลูกศิษย์รุ่นถัดไป',
    minAgeMonths: 144, maxAgeMonths: 960, entryRequirements: ['mentorship_history'],
    approaches: ['diligent_learning', 'original_contribution', 'patient_teaching'],
    approachLabelsTh: ['ฝึกฝนพื้นฐานและทำตามข้อตกลงการเรียนอย่างมีวินัย', 'ต่อยอดผลงานและพิสูจน์ความเชี่ยวชาญจริง', 'รับถ่ายทอดวิชาให้คนรุ่นใหม่โดยเปิดกว้างให้เขาคิดต่อ'],
    resolutions: ['RESPECTED_MENTOR', 'INDEPENDENT_SCHOLAR', 'CONTINUING_LINEAGE'],
    stageLabelsTh: ['เริ่มต้นเรียนรู้จากผู้เชี่ยวชาญจริง', 'ผ่านการฝึกปฏิบัติและรับคำวิจารณ์ตรงไปตรงมา', 'สร้างผลงานที่ตรวจสอบได้ด้วยตนเอง', 'ยืนเคียงบ่าเคียงไหล่ในฐานะเพื่อนร่วมวิชาชีพ', 'รับลูกศิษย์คนแรกตามเกณฑ์ความพร้อม', 'ส่งต่อจิตวิญญาณการเรียนรู้สู่รุ่นต่อไป'],
    terminationConditions: ['mentor_cycle_completed'],
  },
  {
    id: 'arc_rel_com_12_lifelong_friendship',
    worldScope: 'common', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'CHARACTER',
    titleTh: 'มิตรภาพที่คงอยู่จนถึงวัยชรา',
    summaryTh: 'ความสัมพันธ์อันยาวนานที่ผ่านการเติบโต การงาน ครอบครัว การเปลี่ยนแปลงของยุคสมัย และยังคงเป็นกำลังใจให้กันจนวัยชรา',
    minAgeMonths: 420, maxAgeMonths: 1140, entryRequirements: ['long_term_friend_decade_plus'],
    approaches: ['quiet_companionship', 'record_shared_history', 'introduce_next_gen'],
    approachLabelsTh: ['พบปะถามไถ่สุขภาพและเล่าเรื่องราวชีวิตอย่างเรียบง่าย', 'บันทึกความทรงจำจริงที่ผ่านมาร่วมกันหลายสิบปี', 'แนะนำคนรุ่นหลังให้รู้จักกันอย่างเป็นธรรมชาติ'],
    resolutions: ['ENDURING_LIFE_BOND', 'MEMORIAL_LEGACY', 'PEACEFUL_TWILIGHT'],
    stageLabelsTh: ['มองย้อนความทรงจำที่สะสมมาหลายทศวรรษ', 'ดูแลให้กำลังใจกันในช่วงวัยเกษียณ', 'เห็นลูกหลานและศิษย์เติบโตในเส้นทางของตน', 'แลกเปลี่ยนบทเรียนชีวิตอย่างสงบใจ', 'เก็บรักษาเรื่องราวจริงไว้ในบันทึกชีวิต', 'มิตรภาพอันงดงามตลอดช่วงชีวิต'],
    terminationConditions: ['lifelong_friendship_honored'],
  },

  // ISEKAI — 12 ARCS (Exact Section 46 titles)
  {
    id: 'arc_rel_ise_01_village_different_paths',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'เพื่อนร่วมหมู่บ้านกับเส้นทางต่างกัน',
    summaryTh: 'เพื่อนที่เติบโตมาในหมู่บ้านเดียวกันต่างแยกย้ายไปเป็นชาวนา ช่างฝีมือ พ่อค้า หรือนักเดินทาง และคอยส่งข่าวถึงกันตามยุคสมัย',
    minAgeMonths: 72, maxAgeMonths: 840, entryRequirements: ['isekai_village_peer'],
    approaches: ['help_hometown', 'send_letters', 'respect_calling'],
    approachLabelsTh: ['ช่วยเหลืองานชุมชนก่อนต่างคนต่างออกเดินทาง', 'ฝากจดหมายผ่านคาราวานสินค้าเพื่อถามข่าวคราว', 'เคารพวิถีชีวิตที่เพื่อนแต่ละคนเลือกเดิน'],
    resolutions: ['ROOTED_FRIENDSHIP', 'LETTER_COMPANIONS', 'QUIET_RESPECT'],
    stageLabelsTh: ['เติบโตในหมู่บ้านเดียวกัน', 'ช่วยกันทำงานตามฤดูกาลวัยเยาว์', 'แยกย้ายเลือกอาชีพเมื่อโตขึ้น', 'รับข่าวคราวข้ามเมืองผ่านจดหมาย', 'กลับมาพบความเปลี่ยนแปลงของบ้านเกิด', 'มิตรภาพที่ยังคงเชื่อมโยงรากเหง้า'],
    terminationConditions: ['village_paths_resolved'],
  },
  {
    id: 'arc_rel_ise_02_post_blessing_friendship',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'มิตรภาพที่เปลี่ยนไปหลังพิธีรับพร',
    summaryTh: 'หลังพิธีรับพรอายุ 12 ปี ผลพรและเส้นทางฝึกฝนที่ต่างกันท้าทายมิตรภาพวัยเด็กให้เรียนรู้การยอมรับและปรับตัว',
    minAgeMonths: 144, maxAgeMonths: 600, entryRequirements: ['age_at_least_12_isekai'],
    approaches: ['affirm_equality', 'mutual_support', 'honest_space'],
    approachLabelsTh: ['ยืนยันว่ามิตรภาพไม่ได้วัดจากระดับพรหรือยศศักดิ์', 'สนับสนุนกันตามความถนัดจริงของแต่ละฝ่าย', 'ให้เวลาปรับตัวหากความกดดันสังคมทำให้ห่างเหิน'],
    resolutions: ['STRONGER_BEYOND_BLESSING', 'RESPECTFUL_DISTANCE', 'SHARED_GROWTH'],
    stageLabelsTh: ['ผ่านพิธีรับพรอายุสิบสองปีในรุ่นเดียวกัน', 'เผชิญความคาดหวังรอบตัวที่เปลี่ยนแปลง', 'พูดคุยเปิดใจถึงความกังวลและเป้าหมายใหม่', 'พิสูจน์คุณค่าจากการลงมือทำจริง', 'ปรับจังหวะการคบหาตามเส้นทางเรียนและงาน', 'มิตรภาพที่เติบโตพ้นกรอบระดับพร'],
    terminationConditions: ['post_blessing_bond_settled'],
  },
  {
    id: 'arc_rel_ise_03_magic_academy_peers',
    worldScope: 'isekai', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'ศิษย์ร่วมสำนักเวท',
    summaryTh: 'ร่วมศึกษาทฤษฎีมานา ฝึกปฏิบัติในห้องทดลอง และสร้างเครือข่ายวิชาการกับเพื่อนร่วมสำนักศึกษา',
    minAgeMonths: 144, maxAgeMonths: 600, entryRequirements: ['age_at_least_12_isekai'],
    approaches: ['study_circle', 'safe_experiment', 'friendly_debate'],
    approachLabelsTh: ['ตั้งกลุ่มทบทวนหลักการควบคุมมานาร่วมกัน', 'ร่วมบันทึกผลการทดลองตามเกณฑ์ความปลอดภัย', 'แลกเปลี่ยนมุมมองเชิงทฤษฎีอย่างให้เกียรติ'],
    resolutions: ['ACADEMIC_ALLIES', 'LIFELONG_SCHOLARS', 'SEPARATE_SCHOOLS'],
    stageLabelsTh: ['พบปะในฐานะศิษย์ร่วมสำนักศึกษา', 'ช่วยกันทำความเข้าใจพื้นฐานเวทและตำรา', 'ร่วมแก้โจทย์วิจัยหรือโครงงานภาคปฏิบัติ', 'รับมือความเห็นต่างด้านวิธีการฝึก', 'แยกย้ายหลังจบหลักสูตรพร้อมบันทึกความรู้', 'เครือข่ายศิษย์ร่วมสำนักที่เกื้อกูลกัน'],
    terminationConditions: ['academy_peers_graduated'],
  },
  {
    id: 'arc_rel_ise_04_mage_craftsman_collab',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'นักเวทและช่างฝีมือผู้ร่วมสร้างศาสตร์',
    summaryTh: 'ความร่วมมือระหว่างผู้เชี่ยวชาญมานากับช่างฝีมือในการพัฒนาอุปกรณ์และองค์ความรู้ใหม่ที่มีข้อตกลงสิทธิ์ชัดเจน',
    minAgeMonths: 192, maxAgeMonths: 900, entryRequirements: ['isekai_craft_or_magic_skill'],
    approaches: ['joint_prototype', 'fair_patent_pact', 'shared_workshop'],
    approachLabelsTh: ['ทดสอบต้นแบบอุปกรณ์ทีละขั้นด้วยวัตถุดิบจริง', 'ตกลงสิทธิ์ความเป็นเจ้าของและค่าตอบแทนโปร่งใส', 'ร่วมกันปรับปรุงสายการผลิตเพื่อประโยชน์ชุมชน'],
    resolutions: ['RENOWNED_INVENTION_DUO', 'RESPECTED_CRAFT_LINE', 'COMPLETED_CONTRACT'],
    stageLabelsTh: ['เห็นจุดเชื่อมโยงระหว่างอักขระเวทและงานช่าง', 'ตกลงเงื่อนไขต้นทุนและบทบาทการทำงาน', 'ฝ่าฟันปัญหาความเสถียรของต้นแบบชุดแรก', 'ทดสอบใช้งานจริงและเก็บข้อเสนอแนะ', 'จดบันทึกตำราและสิทธิ์ผลงานอย่างถูกต้อง', 'สร้างศาสตร์ร่วมที่ต่อยอดสู่รุ่นถัดไป'],
    terminationConditions: ['arcane_craft_arc_complete'],
  },
  {
    id: 'arc_rel_ise_05_life_changing_mentor',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'การพบอาจารย์ผู้เปลี่ยนเส้นทางชีวิต',
    summaryTh: 'พบผู้เชี่ยวชาญจริงที่ยอมรับถ่ายทอดวิชาเมื่อเห็นความตั้งใจและวินัย ช่วยเปิดมุมมองชีวิตและวิชาชีพโดยไม่แจกความเชี่ยวชาญฟรี',
    minAgeMonths: 144, maxAgeMonths: 720, entryRequirements: ['age_at_least_12_isekai'],
    approaches: ['prove_discipline', 'follow_curriculum', 'forge_own_style'],
    approachLabelsTh: ['แสดงความสม่ำเสมอและความเคารพต่อศาสตร์จริง', 'ฝึกปฏิบัติตามขั้นตอนที่อาจารย์กำหนดอย่างอดทน', 'พัฒนาแนวทางของตนเองเมื่อพื้นฐานมั่นคงแล้ว'],
    resolutions: ['PROUD_MASTER_DISCIPLE', 'INDEPENDENT_MASTER', 'GRATEFUL_PARTING'],
    stageLabelsTh: ['ได้พบและรับฟังแนวคิดของอาจารย์ผู้เชี่ยวชาญ', 'ตกลงเงื่อนไขการฝึกและขอบเขตความรับผิดชอบ', 'ผ่านบททดสอบความอดทนและพื้นฐานจริง', 'นำความรู้ไปประยุกต์แก้ปัญหาจริงในโลก', 'แลกเปลี่ยนมุมมองอย่างทัดเทียมกับอาจารย์', 'ยืนหยัดในเส้นทางที่งอกงามจากคำสอน'],
    terminationConditions: ['isekai_mentor_arc_done'],
  },
  {
    id: 'arc_rel_ise_06_cross_kingdom_friendship',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'REGION',
    titleTh: 'มิตรภาพระหว่างผู้คนต่างอาณาจักร',
    summaryTh: 'สร้างความเข้าใจและมิตรภาพกับผู้คนต่างวัฒนธรรมและต่างอาณาจักรผ่านการเดินทาง การค้า หรือการแลกเปลี่ยนความรู้จริง',
    minAgeMonths: 180, maxAgeMonths: 900, entryRequirements: ['cross_region_contact'],
    approaches: ['cultural_respect', 'trade_correspondence', 'mutual_hospitality'],
    approachLabelsTh: ['เรียนรู้ธรรมเนียมและภาษาท้องถิ่นด้วยความให้เกียรติ', 'รักษาการติดต่อผ่านจดหมายและขบวนสินค้า', 'ต้อนรับและแลกเปลี่ยนความรู้เมื่อเดินทางมาพบกัน'],
    resolutions: ['BRIDGE_OF_FRIENDSHIP', 'DISTANT_ALLIES', 'MEMORABLE_EXCHANGE'],
    stageLabelsTh: ['พบกันจากการเดินทางหรือการค้าต่างแดน', 'ก้าวข้ามความแตกต่างของธรรมเนียมท้องถิ่น', 'ร่วมมือในกิจการหรือการแลกเปลี่ยนความรู้', 'รักษาการติดต่อแม้อยู่ต่างอาณาจักร', 'เผชิญความท้าทายจากนโยบายหรือระยะทาง', 'มิตรภาพข้ามแดนที่ยืนยาว'],
    terminationConditions: ['cross_kingdom_bond_settled'],
  },
  {
    id: 'arc_rel_ise_07_romance_different_careers',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'HOUSEHOLD',
    titleTh: 'ความรักท่ามกลางเส้นทางอาชีพที่ต่างกัน',
    summaryTh: 'ผู้ใหญ่สองคนที่มีหน้าที่และตารางงานต่างกันในโลกแฟนตาซีเรียนรู้ที่จะเคารพอาชีพของกันและกันและหาข้อตกลงชีวิตคู่ที่ทำได้จริง',
    minAgeMonths: 216, maxAgeMonths: 900, entryRequirements: ['adult_age_18_plus'],
    approaches: ['schedule_harmony', 'respect_career_goals', 'honest_reassessment'],
    approachLabelsTh: ['จัดสรรเวลาร่วมกันและใช้ช่องทางสื่อสารตามยุค', 'สนับสนุนความฝันทางอาชีพของอีกฝ่ายโดยไม่บังคับลาออก', 'ทบทวนความเหมาะสมของความสัมพันธ์อย่างตรงไปตรงมา'],
    resolutions: ['EQUAL_SUPPORTIVE_COUPLE', 'COMPANION_FRIENDS', 'RESPECTFUL_SEPARATION'],
    stageLabelsTh: ['พัฒนาความรู้สึกดีท่ามกลางภาระงานต่างสาย', 'สื่อสารข้อจำกัดด้านเวลาและการเดินทางจริง', 'ตกลงความคาดหวังและขอบเขตความสัมพันธ์', 'ปรับแผนเมื่อฝ่ายหนึ่งได้รับโอกาสสำคัญ', 'ยืนหยัดเคียงข้างหรือตกลงแยกทางอย่างให้เกียรติ', 'บทสรุปชีวิตคู่ที่เคารพตัวตนของทั้งสองฝ่าย'],
    terminationConditions: ['isekai_career_romance_settled'],
  },
  {
    id: 'arc_rel_ise_08_rival_to_companion',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'คู่แข่งผู้กลายเป็นสหาย',
    summaryTh: 'NPC คู่แข่งที่มีเป้าหมายและทักษะจริงแข่งขันกันอย่างยุติธรรมจนค่อย ๆ พัฒนาความเคารพและความร่วมมือในอนาคต',
    minAgeMonths: 156, maxAgeMonths: 840, entryRequirements: ['active_rivalry_record'],
    approaches: ['fair_competition', 'acknowledge_skill', 'joint_challenge'],
    approachLabelsTh: ['ยึดกติกาและพิสูจน์ฝีมือด้วยผลงานจริง', 'ยอมรับความสามารถของคู่แข่งอย่างเปิดเผย', 'ร่วมมือกันเมื่อเผชิญโจทย์ใหญ่ที่ต้องใช้ฝีมือทั้งสองฝ่าย'],
    resolutions: ['TRUSTED_COMRADES', 'RESPECTED_RIVALS', 'SEPARATE_EXCELLENCE'],
    stageLabelsTh: ['พบเป้าหมายที่ทับซ้อนในสนามอาชีพหรือการฝึก', 'ประลองผลงานกันอย่างตรงไปตรงมา', 'เรียนรู้จุดแข็งจากวิธีคิดของอีกฝ่าย', 'ร่วมรับมือความท้าทายร่วมกันในเหตุการณ์จริง', 'เปลี่ยนแรงกดดันเป็นความเคารพซึ่งกันและกัน', 'คู่แข่งที่กลายเป็นสหายร่วมยุค'],
    terminationConditions: ['rival_arc_concluded'],
  },
  {
    id: 'arc_rel_ise_09_multigen_scholar_family',
    worldScope: 'isekai', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'ครอบครัวนักปราชญ์ข้ามรุ่น',
    summaryTh: 'สร้างธรรมเนียมการรักการเรียนรู้และห้องสมุดครอบครัวที่ส่งต่อบันทึกความรู้ โดยยังให้ลูกหลานเลือกอาชีพของตนอย่างเสรี',
    minAgeMonths: 240, maxAgeMonths: 1080, entryRequirements: ['family_and_knowledge_records'],
    approaches: ['build_family_library', 'mentor_willing_heirs', 'welcome_new_fields'],
    approachLabelsTh: ['รวบรวมตำราและบันทึกการค้นคว้าของครอบครัว', 'ถ่ายทอดความรู้ให้ลูกหลานที่สนใจด้วยตนเอง', 'เปิดรับศาสตร์แขนงใหม่ที่คนรุ่นหลังเลือกศึกษา'],
    resolutions: ['FLOURISHING_SCHOLAR_HOUSE', 'DIVERSE_DESCENDANTS', 'ARCHIVED_WISDOM'],
    stageLabelsTh: ['เริ่มเก็บบันทึกความรู้จริงในครัวเรือน', 'แบ่งปันวัฒนธรรมการตั้งคำถามกับสมาชิกครอบครัว', 'รุ่นลูกเลือกต่อยอดหรือผสมผสานศาสตร์ใหม่', 'เปิดคลังความรู้แบ่งปันชุมชนตามเหมาะสม', 'บันทึกผลงานของคนต่างรุ่นอย่างเที่ยงตรง', 'มรดกทางปัญญาที่ยืนยาวข้ามรุ่น'],
    terminationConditions: ['scholar_family_established'],
  },
  {
    id: 'arc_rel_ise_10_return_hometown_years_later',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'REGION',
    titleTh: 'การกลับสู่บ้านเกิดหลังเดินทางหลายปี',
    summaryTh: 'เดินทางกลับเมืองหรือหมู่บ้านเกิดหลังเวลาผ่านไปหลายปี พบครอบครัวและเพื่อนคนเดิมที่มีอายุ อาชีพ และประวัติชีวิตตามจริง',
    minAgeMonths: 288, maxAgeMonths: 960, entryRequirements: ['relocated_years_ago'],
    approaches: ['visit_old_faces', 'contribute_hometown', 'accept_change'],
    approachLabelsTh: ['แวะเยี่ยมเยียนญาติและเพื่อนคนเดิมที่ยังมีชีวิตอยู่', 'แบ่งปันประสบการณ์หรือสนับสนุนโครงการท้องถิ่น', 'ยอมรับความเปลี่ยนแปลงของกาลเวลาด้วยใจสงบ'],
    resolutions: ['WARM_HOMECOMING', 'NEW_ROOTS_OLD_TIES', 'PEACEFUL_VISIT'],
    stageLabelsTh: ['ตัดสินใจออกเดินทางกลับสู่ภูมิภาคบ้านเกิด', 'เห็นความเปลี่ยนแปลงของชุมชนและโครงสร้างเมือง', 'พบหน้าผู้คนที่รู้จักในวัยปัจจุบันของพวกเขาจริง', 'แลกเปลี่ยนเรื่องราวชีวิตช่วงที่ห่างหายกันไป', 'ตัดสินใจว่าจะพำนักต่อหรือออกเดินทางอีกครั้ง', 'ความสงบใจจากการเชื่อมต่ออดีตกับปัจจุบัน'],
    terminationConditions: ['hometown_return_complete'],
  },
  {
    id: 'arc_rel_ise_11_teaching_new_generation',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'การถ่ายทอดวิชาให้ลูกศิษย์รุ่นใหม่',
    summaryTh: 'ผู้เชี่ยวชาญวัยผู้ใหญ่เปิดรับลูกศิษย์ตามคุณสมบัติจริง สอนอย่างมีระบบ และยินดีเมื่อลูกศิษย์พัฒนาผลงานก้าวหน้ายิ่งขึ้น',
    minAgeMonths: 300, maxAgeMonths: 1020, entryRequirements: ['verified_mastery_isekai'],
    approaches: ['structured_training', 'encourage_innovation', 'celebrate_graduation'],
    approachLabelsTh: ['วางหลักสูตรฝึกปฏิบัติที่ตรวจสอบผลได้จริง', 'เปิดพื้นที่ให้ลูกศิษย์ตั้งคำถามและพัฒนาวิธีใหม่', 'ส่งเสริมให้ลูกศิษย์ออกไปสร้างผลงานด้วยตนเอง'],
    resolutions: ['FLOURISHING_DISCIPLES', 'RESPECTED_ELDER_TEACHER', 'EVOLVED_TRADITION'],
    stageLabelsTh: ['ตกลงรับลูกศิษย์รุ่นใหม่ตามเกณฑ์จริง', 'ถ่ายทอดพื้นฐานและวินัยของวิชาอย่างอดทน', 'ติดตามผลงานภาคสนามหรือห้องช่างของศิษย์', 'เห็นลูกศิษย์คิดค้นแนวทางใหม่ที่ต่อยอดได้', 'ส่งมอบการรับรองและอวยพรสู่เส้นทางอิสระ', 'ความภาคภูมิใจในการสืบสานองค์ความรู้'],
    terminationConditions: ['new_gen_mentorship_complete'],
  },
  {
    id: 'arc_rel_ise_12_dynasty_memories_across_eras',
    worldScope: 'isekai', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'ความทรงจำของตระกูลผ่านหลายยุคสมัย',
    summaryTh: 'เรื่องราวจริงของบรรพบุรุษ มิตรสหาย และเครือข่ายสังคมถูกส่งต่อผ่านบันทึกประวัติศาสตร์ ขณะที่ทายาทแต่ละรุ่นสร้างความสัมพันธ์ของตนเอง',
    minAgeMonths: 360, maxAgeMonths: 1140, entryRequirements: ['multigenerational_records'],
    approaches: ['preserve_honest_history', 'honor_old_allies', 'empower_heirs'],
    approachLabelsTh: ['เก็บรักษาบันทึกตระกูลตามข้อเท็จจริงไม่แต่งเติม', 'ทักทายเครือข่ายเก่าด้วยความสุภาพโดยไม่ทวงบุญคุณ', 'เปิดทางให้ทายาทสร้างความไว้วางใจด้วยตัวเอง'],
    resolutions: ['LIVING_CHRONICLE', 'RENEWED_DYNASTY_TIES', 'HUMBLE_HERITAGE'],
    stageLabelsTh: ['รวบรวมบันทึกและเรื่องราวจริงจากรุ่นก่อน', 'ทายาทเรียนรู้ความแตกต่างระหว่างชื่อเสียงตระกูลกับความไว้ใจส่วนตัว', 'พบปะลูกหลานของมิตรสหายเก่าในยุคใหม่', 'ร่วมมือหรือเลือกเส้นทางใหม่ตามบริบทสมัยปัจจุบัน', 'เพิ่มหน้าประวัติศาสตร์รุ่นของตนเองลงในจดหมายเหตุ', 'สายใยความทรงจำที่เชื่อมโยงหลายยุคสมัย'],
    terminationConditions: ['dynasty_memories_preserved'],
  },

  // HUNTER — 12 ARCS (Exact Section 46 titles)
  {
    id: 'arc_rel_hun_01_childhood_pre_first_gate',
    worldScope: 'hunter', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'เพื่อนวัยเด็กก่อน First Gate',
    summaryTh: 'มิตรภาพวัยเรียนในโลกสมัยใหม่ก่อนเหตุการณ์เกตแรก สร้างความทรงจำจริงที่กลายเป็นจุดยึดเหนี่ยวเมื่อโลกเปลี่ยนไป',
    minAgeMonths: 72, maxAgeMonths: 480, entryRequirements: ['hunter_childhood_friend'],
    approaches: ['school_memories', 'stay_connected', 'support_transition'],
    approachLabelsTh: ['เรียนและทำกิจกรรมวัยเยาว์ร่วมกันอย่างเป็นธรรมชาติ', 'รักษาการติดต่อเมื่อโลกเข้าสู่ความเปลี่ยนแปลงใหญ่', 'คอยถามไถ่และดูแลกำลังใจของกันและกัน'],
    resolutions: ['ANCHOR_FRIENDSHIP', 'CHANGED_BY_ERA', 'WARM_YOUTH_MEMORY'],
    stageLabelsTh: ['ทำความรู้จักในโรงเรียนยุคก่อนเกต', 'สร้างความทรงจำร่วมจากกิจกรรมวัยเด็ก', 'เผชิญข่าวใหญ่เมื่อโลกเปลี่ยนเข้าสู่ยุคเกต', 'ติดต่อสอบถามความปลอดภัยของเพื่อนและครอบครัว', 'ปรับตัวเข้ากับเส้นทางชีวิตใหม่ของแต่ละคน', 'มิตรภาพที่ผ่านรอยต่อของยุคสมัย'],
    terminationConditions: ['pre_gate_friendship_matured'],
  },
  {
    id: 'arc_rel_hun_02_post_awakening_gap',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'มิตรภาพหลังผล Awakening แตกต่างกัน',
    summaryTh: 'เมื่อผลการประเมิน Awakening และแรงก์ของเพื่อนรุ่นเดียวกันออกมาแตกต่างกัน ทั้งสองฝ่ายเรียนรู้ที่จะรักษามิตรภาพโดยไม่ตัดสินจากพลัง',
    minAgeMonths: 156, maxAgeMonths: 720, entryRequirements: ['post_first_gate_era'],
    approaches: ['equal_respect', 'understand_limits', 'shared_civilian_time'],
    approachLabelsTh: ['ปฏิบัติต่อกันอย่างเท่าเทียมไม่ว่าแรงก์จะเป็นอย่างไร', 'เข้าใจขอบเขตความเสี่ยงและหน้าที่ของแต่ละฝ่าย', 'หาเวลานอกเหนือเรื่องงานพลังเพื่อคุยกันอย่างเพื่อนธรรมดา'],
    resolutions: ['EQUAL_HEART_FRIENDS', 'DIFFERENT_WORLDS_RESPECT', 'QUIET_PARTING'],
    stageLabelsTh: ['รับทราบผลประเมิน Awakening ของแต่ละฝ่าย', 'เผชิญความเปลี่ยนแปลงด้านโอกาสและสายงาน', 'พูดคุยอย่างตรงไปตรงมาเรื่องระยะห่างที่เกิดขึ้น', 'ยืนยันคุณค่าความเป็นเพื่อนเหนือระดับพลัง', 'สนับสนุนกันตามความถนัดจริงของแต่ละคน', 'มิตรภาพที่มั่นคงข้ามความต่างของพลัง'],
    terminationConditions: ['post_awakening_friendship_resolved'],
  },
  {
    id: 'arc_rel_hun_03_hunter_and_non_awakened',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'Hunter และเพื่อนที่ไม่ตื่นพลัง',
    summaryTh: 'ความสัมพันธ์ระหว่างผู้ปฏิบัติงานสายฮันเตอร์และพลเรือนผู้เชี่ยวชาญ ที่ช่วยเตือนสติเรื่องชีวิตประจำวัน ความปลอดภัย และคุณค่าของทุกอาชีพ',
    minAgeMonths: 180, maxAgeMonths: 840, entryRequirements: ['post_first_gate_era'],
    approaches: ['value_civilian_life', 'safety_promise', 'mutual_perspective'],
    approachLabelsTh: ['ให้ความสำคัญกับชีวิตพลเรือนและเวลาพักผ่อนจริง', 'รักษาคำสัญญาเรื่องความปลอดภัยและไม่เสี่ยงเกินเหตุ', 'แลกเปลี่ยนมุมมองระหว่างภาคสนามกับสังคมเมือง'],
    resolutions: ['GROUNDED_FRIENDSHIP', 'COMPLEMENTARY_PARTNERS', 'DISTANT_WELL_WISHERS'],
    stageLabelsTh: ['เห็นความต่างของวิถีชีวิตระหว่างภาคสนามกับเมืองปกติ', 'รับฟังความกังวลและภาระงานของกันและกัน', 'แลกเปลี่ยนความช่วยเหลือตามขอบเขตที่ปลอดภัย', 'ร่วมมือหรือสนับสนุนกันในบทบาทของแต่ละฝ่าย', 'รักษาสมดุลระหว่างภารกิจกับชีวิตมนุษย์ธรรมดา', 'มิตรภาพที่ช่วยยึดโยงโลกทั้งสองด้านเข้าด้วยกัน'],
    terminationConditions: ['hunter_civilian_bond_settled'],
  },
  {
    id: 'arc_rel_hun_04_trusted_mission_team',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'การสร้างทีมภารกิจที่ไว้ใจกัน',
    summaryTh: 'รวมกลุ่มผู้เชี่ยวชาญที่มีบทบาทเกื้อหนุนกัน ฝึกซ้อมประสานแผน ยึดกติกาความปลอดภัย และสั่งสมความไว้วางใจจากภารกิจจริง',
    minAgeMonths: 216, maxAgeMonths: 840, entryRequirements: ['post_first_gate_era', 'adult_age_18_plus'],
    approaches: ['safety_protocol', 'fair_loot_contract', 'regular_debrief'],
    approachLabelsTh: ['วางขั้นตอนความปลอดภัยและสัญญาณถอยฉุกเฉินชัดเจน', 'แบ่งส่วนแบ่งและสวัสดิการอย่างโปร่งใสตามสัญญา', 'ทบทวนบทเรียนหลังจบภารกิจทุกครั้งโดยไม่โยนความผิด'],
    resolutions: ['ELITE_TRUSTED_SQUAD', 'SOLID_GUILD_UNIT', 'RESPECTFUL_DISBAND'],
    stageLabelsTh: ['คัดเลือกและตกลงบทบาทของสมาชิกทีมตามคุณสมบัติจริง', 'ฝึกซ้อมการประสานงานและการสื่อสารในสนามซ้อม', 'ผ่านภารกิจแรกและปรับปรุงจุดอ่อนร่วมกัน', 'พิสูจน์ความไว้วางใจเมื่อต้องตัดสินใจภายใต้แรงกดดัน', 'ดูแลสวัสดิภาพและการพักฟื้นของสมาชิกทุกคน', 'ทีมภารกิจที่ยืนหยัดด้วยวินัยและความไว้ใจ'],
    terminationConditions: ['mission_team_arc_settled'],
  },
  {
    id: 'arc_rel_hun_05_researcher_hunter_coop',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'ความร่วมมือระหว่างนักวิจัยและ Hunter',
    summaryTh: 'นักวิจัยและผู้ปฏิบัติงานภาคสนามร่วมเก็บข้อมูลจริง พัฒนาอุปกรณ์ป้องกันและเทคโนโลยีพลเรือนภายใต้ข้อตกลงสิทธิ์และจริยธรรม',
    minAgeMonths: 216, maxAgeMonths: 900, entryRequirements: ['post_first_gate_era', 'adult_age_18_plus'],
    approaches: ['data_integrity', 'field_feedback', 'shared_ip_terms'],
    approachLabelsTh: ['เก็บตัวอย่างและบันทึกข้อมูลภาคสนามอย่างเที่ยงตรง', 'ทดสอบอุปกรณ์และรายงานข้อบกพร่องตามความจริง', 'ตกลงสิทธิ์สิทธิบัตรและการนำไปใช้เพื่อสาธารณะชัดเจน'],
    resolutions: ['BREAKTHROUGH_PARTNERSHIP', 'PRACTICAL_SAFETY_GEAR', 'CONTRACT_COMPLETED'],
    stageLabelsTh: ['เห็นโจทย์ความปลอดภัยที่ต้องอาศัยทั้งห้องแล็บและภาคสนาม', 'ตกลงสัญญาความร่วมมือและมาตรฐานข้อมูล', 'ทดสอบเครื่องมือต้นแบบในสภาพแวดล้อมควบคุม', 'ปรับแก้ตามผลใช้งานจริงและข้อจำกัดต้นทุน', 'ส่งมอบอุปกรณ์หรือผลงานวิจัยที่ตรวจสอบได้', 'ความร่วมมือที่ยกระดับความปลอดภัยให้สังคม'],
    terminationConditions: ['research_hunter_coop_done'],
  },
  {
    id: 'arc_rel_hun_06_industry_rivalry',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'คู่แข่งในวงการอาชีพ',
    summaryTh: 'การแข่งขันอย่างมีจรรยาบรรณระหว่างผู้เชี่ยวชาญ กิลด์ หรือนักวิจัยที่มีเป้าหมายทับซ้อนกันในยุคสมัยใหม่',
    minAgeMonths: 216, maxAgeMonths: 840, entryRequirements: ['post_first_gate_era', 'adult_age_18_plus'],
    approaches: ['merit_performance', 'professional_courtesy', 'strategic_alliance'],
    approachLabelsTh: ['แข่งขันด้วยมาตรฐานผลงานและความปลอดภัยจริง', 'รักษามารยาทวิชาชีพและไม่ใช้ข่าวลือทำลายกัน', 'เปิดรับความร่วมมือในโครงการที่เกิดประโยชน์ร่วม'],
    resolutions: ['RESPECTED_BENCHMARK', 'ALLIED_PROFESSIONALS', 'CONCLUDED_RIVALRY'],
    stageLabelsTh: ['แข่งขันในสนามวิชาชีพหรือภารกิจเดียวกัน', 'ประเมินจุดแข็งและมาตรฐานของอีกฝ่ายอย่างยุติธรรม', 'เผชิญแรงกดดันจากชื่อเสียงและตลาดงาน', 'เลือกยึดจรรยาบรรณเหนือชัยชนะระยะสั้น', 'พบจุดร่วมทางวิชาชีพหรือแยกตลาดอย่างให้เกียรติ', 'คู่แข่งที่ช่วยผลักดันมาตรฐานของวงการ'],
    terminationConditions: ['industry_rivalry_settled'],
  },
  {
    id: 'arc_rel_hun_07_leaving_guild_transition',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การเปลี่ยนบทบาทหลังออกจากกิลด์',
    summaryTh: 'เมื่อตัดสินใจลาออกจากกิลด์หรือย้ายสายงาน ความสัมพันธ์กับอดีตเพื่อนร่วมทีมต้องปรับตัวจากเพื่อนร่วมงานสู่เพื่อนส่วนตัวหรือคู่ค้า',
    minAgeMonths: 240, maxAgeMonths: 900, entryRequirements: ['post_first_gate_era', 'adult_age_18_plus'],
    approaches: ['clean_handover', 'maintain_personal_ties', 'new_role_identity'],
    approachLabelsTh: ['ส่งมอบงานและสะสางสัญญาตามกติกาองค์กรอย่างเรียบร้อย', 'รักษาการติดต่อกับเพื่อนร่วมงานที่สนิทในฐานะส่วนตัว', 'สร้างเครือข่ายใหม่ในบทบาทอาชีพถัดไป'],
    resolutions: ['SMOOTH_CAREER_PIVOT', 'LASTING_EX_COLLEAGUES', 'FRESH_INDEPENDENT_PATH'],
    stageLabelsTh: ['ตัดสินใจเปลี่ยนแปลงบทบาทอาชีพของตนเอง', 'สื่อสารเหตุผลกับหัวหน้าและเพื่อนร่วมทีมอย่างตรงไปตรงมา', 'ส่งมอบหน้าที่และเคารพสัญญาเดิมครบถ้วน', 'ปรับความสัมพันธ์จากสายงานสู่มิตรภาพส่วนตัว', 'เริ่มต้นบทบาทใหม่พร้อมบทเรียนจากอดีต', 'ความสัมพันธ์ที่มั่นคงแม้เปลี่ยนสังกัด'],
    terminationConditions: ['guild_transition_complete'],
  },
  {
    id: 'arc_rel_hun_08_changing_society_bonds',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'REGION',
    titleTh: 'ความสัมพันธ์ท่ามกลางยุคสังคมเปลี่ยนแปลง',
    summaryTh: 'เมื่อกฎหมาย เทคโนโลยี และโครงสร้างเศรษฐกิจเปลี่ยนแปลงรวดเร็ว ผู้คนในเครือข่ายต้องปรับความเข้าใจและช่วยเหลือกันปรับตัว',
    minAgeMonths: 192, maxAgeMonths: 960, entryRequirements: ['post_first_gate_era'],
    approaches: ['community_solidarity', 'share_verified_info', 'adapt_together'],
    approachLabelsTh: ['ร่วมกิจกรรมช่วยเหลือและรับฟังคนในชุมชน', 'แบ่งปันข้อมูลที่ตรวจสอบแล้วแทนข่าวลือที่สร้างความตื่นตระหนก', 'สนับสนุนคนรอบข้างปรับทักษะรับยุคใหม่'],
    resolutions: ['RESILIENT_NETWORK', 'CIVIC_TRUST_BUILT', 'QUIET_ADAPTATION'],
    stageLabelsTh: ['รับรู้ความเปลี่ยนแปลงทางสังคมและเศรษฐกิจรอบตัว', 'แยกแยะข้อเท็จจริงออกจากข่าวลือในชุมชน', 'ร่วมมือกับคนรู้จักรับมือผลกระทบเฉพาะหน้า', 'เห็นความเห็นต่างเรื่องนโยบายและจัดการอย่างมีสติ', 'ร่วมกันปรับตัวสู่มาตรฐานชีวิตแบบใหม่', 'เครือข่ายสังคมที่เข้มแข็งผ่านความเปลี่ยนแปลง'],
    terminationConditions: ['social_change_arc_settled'],
  },
  {
    id: 'arc_rel_hun_09_couple_different_careers',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'HOUSEHOLD',
    titleTh: 'ชีวิตคู่ของผู้มีอาชีพแตกต่างกัน',
    summaryTh: 'คู่รักหรือคู่สมรสผู้ใหญ่ที่มีอาชีพและระดับความเสี่ยงต่างกันวางแผนเวลา การสื่อสาร ความปลอดภัย และการเงินอย่างเท่าเทียม',
    minAgeMonths: 216, maxAgeMonths: 960, entryRequirements: ['post_first_gate_era', 'adult_age_18_plus'],
    approaches: ['transparent_risk_talk', 'protected_family_time', 'mutual_career_respect'],
    approachLabelsTh: ['สื่อสารเรื่องความเสี่ยงและประกันภัยอย่างซื่อสัตย์', 'กันเวลาส่วนตัวและวันหยุดครอบครัวไว้อย่างสม่ำเสมอ', 'สนับสนุนความก้าวหน้าในสายงานของทั้งสองฝ่าย'],
    resolutions: ['HARMONIOUS_DUAL_CAREER', 'REBALANCED_LIFE', 'AMICABLE_PARTING'],
    stageLabelsTh: ['ทำความเข้าใจภาระและตารางงานที่แตกต่างของกันและกัน', 'วางข้อตกลงด้านความปลอดภัยและการเงินครอบครัว', 'จัดการความกังวลเมื่อมีงานเร่งด่วนหรือความเสี่ยง', 'ฉลองความสำเร็จในสายงานของทั้งสองฝ่าย', 'ปรับสมดุลชีวิตตามช่วงวัยที่เปลี่ยนไป', 'ชีวิตคู่ที่เติบโตไปพร้อมอาชีพของแต่ละคน'],
    terminationConditions: ['dual_career_couple_settled'],
  },
  {
    id: 'arc_rel_hun_10_family_in_gate_era',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'HOUSEHOLD',
    titleTh: 'การสร้างครอบครัวในยุค Gate',
    summaryTh: 'ครอบครัวสมัยใหม่วางแผนที่อยู่อาศัย การศึกษา การออม และความปลอดภัยของบุตรหลานอย่างรอบคอบในยุคหลังเกต',
    minAgeMonths: 216, maxAgeMonths: 960, entryRequirements: ['post_first_gate_era', 'adult_age_18_plus'],
    approaches: ['safe_home_planning', 'open_child_future', 'steady_household_fund'],
    approachLabelsTh: ['เลือกที่อยู่อาศัยและระบบความปลอดภัยที่เหมาะสม', 'สนับสนุนให้บุตรเรียนรู้รอบด้านโดยไม่กดดันเรื่องพลัง', 'จัดทำงบประมาณและเงินสำรองครอบครัวอย่างมีวินัย'],
    resolutions: ['STABLE_MODERN_FAMILY', 'INDEPENDENT_NEXT_GEN', 'CONSCIOUS_CHILD_FREE'],
    stageLabelsTh: ['หารือความพร้อมและความต้องการเรื่องครอบครัวอย่างจริงใจ', 'วางแผนการเงิน ที่พัก และสวัสดิการสุขภาพ', 'จัดสมดุลงานและการดูแลสมาชิกในบ้าน', 'สนับสนุนการศึกษาและความฝันของคนรุ่นใหม่', 'รับมือเหตุเปลี่ยนแปลงของเมืองอย่างมีสติ', 'ครอบครัวที่มั่นคงและอบอุ่นในยุคสมัยใหม่'],
    terminationConditions: ['gate_era_family_established'],
  },
  {
    id: 'arc_rel_hun_11_post_retirement_reunion',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การกลับมาพบเพื่อนหลังเกษียณ',
    summaryTh: 'หลังวางมือจากงานประจำหรือภารกิจภาคสนาม กลับมาพบอดีตเพื่อนร่วมงานและเพื่อนเก่าเพื่อแลกเปลี่ยนชีวิตและส่งต่อบทเรียน',
    minAgeMonths: 420, maxAgeMonths: 1140, entryRequirements: ['post_first_gate_era', 'senior_or_retired'],
    approaches: ['veteran_gathering', 'record_memoir', 'advisory_circle'],
    approachLabelsTh: ['นัดพบเพื่อนเก่าเพื่อถามไถ่สุขภาพและครอบครัว', 'ร่วมบันทึกบทเรียนจริงจากยุคบุกเบิกให้คนรุ่นหลัง', 'รับบทบาทที่ปรึกษาตามกำลังที่เหมาะสม'],
    resolutions: ['PEACEFUL_FELLOWSHIP', 'SHARED_MEMOIR_LEGACY', 'QUIET_GRATITUDE'],
    stageLabelsTh: ['ก้าวเข้าสู่ช่วงหลังเกษียณและมีเวลาทบทวนชีวิต', 'ติดต่ออดีตเพื่อนร่วมงานที่ยังมีชีวิตอยู่', 'พบปะพูดคุยถึงเส้นทางชีวิตหลังพ้นสายงานหลัก', 'แบ่งปันประสบการณ์ให้คนรุ่นใหม่เมื่อได้รับคำเชิญ', 'ดูแลมิตรภาพอันสงบเรียบง่ายในวัยอาวุโส', 'ความอิ่มเอมใจจากมิตรภาพที่ยืนยาว'],
    terminationConditions: ['retirement_reunion_done'],
  },
  {
    id: 'arc_rel_hun_12_descendants_of_past_squad',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'ลูกหลานของบุคคลจากทีมภารกิจในอดีต',
    summaryTh: 'ทายาทในยุคถัดมาได้พบลูกหลานของอดีตเพื่อนร่วมทีมของบรรพบุรุษ เรียนรู้ประวัติศาสตร์จริงและตัดสินใจสร้างความสัมพันธ์ใหม่ด้วยตนเอง',
    minAgeMonths: 180, maxAgeMonths: 1080, entryRequirements: ['post_first_gate_era', 'multigenerational_records'],
    approaches: ['verify_past_records', 'build_own_trust', 'independent_path'],
    approachLabelsTh: ['ศึกษาบันทึกประวัติภารกิจในอดีตตามข้อเท็จจริง', 'ทำความรู้จักและสร้างความไว้วางใจใหม่ด้วยตัวเอง', 'เคารพประวัติศาสตร์โดยไม่ผูกมัดชีวิตไว้กับรุ่นก่อน'],
    resolutions: ['NEW_GENERATION_ALLIES', 'HISTORICAL_RESPECT', 'SEPARATE_MODERN_LIVES'],
    stageLabelsTh: ['ค้นพบความเชื่อมโยงทางประวัติศาสตร์ของครอบครัวทั้งสอง', 'พบหน้ากันในฐานะบุคคลรุ่นใหม่ที่มีตัวตนของตนเอง', 'แลกเปลี่ยนบันทึกและความทรงจำที่สืบทอดมา', 'ทดสอบความร่วมมือหรือมิตรภาพในบริบทปัจจุบัน', 'ตระหนักว่าความไว้ใจต้องสร้างขึ้นเองในรุ่นนี้', 'สานต่อเรื่องราวรุ่นใหม่อย่างเป็นอิสระ'],
    terminationConditions: ['descendant_squad_arc_done'],
  },
];

function buildRelArcStates(seed: RelArcSeed): StoryArcStateDef[] {
  const s = seed.stageLabelsTh;
  const ap0 = seed.approaches[0] || 'balanced';
  const ap1 = seed.approaches[1] || 'cautious';
  const ap2 = seed.approaches[2] || 'independent';
  const lbl0 = seed.approachLabelsTh[0] || 'สื่อสารและรับฟังอย่างตรงไปตรงมา';
  const lbl1 = seed.approachLabelsTh[1] || 'ค่อย ๆ ปรับตัวตามบริบทจริง';
  const lbl2 = seed.approachLabelsTh[2] || 'เคารพขอบเขตและเลือกทางอิสระ';

  return [
    {
      stateId: 'st_0_discovery',
      stage: 'INTRODUCTION',
      labelTh: s[0],
      descriptionTh: seed.summaryTh,
      allowedTransitions: [
        { toStateId: 'st_1_development', approachId: ap0, approachLabelTh: lbl0, requiredCondition: 'real_relationship_context', outcomeTag: 'progress' },
        { toStateId: 'st_1_development', approachId: ap1, approachLabelTh: lbl1, requiredCondition: 'real_relationship_context', outcomeTag: 'steady' },
        { toStateId: 'st_6_abandoned', approachId: 'decline_arc', approachLabelTh: 'เลือกไม่ขยายความสัมพันธ์เพิ่มเติมในตอนนี้', requiredCondition: 'player_autonomy', outcomeTag: 'abandoned' },
      ],
    },
    {
      stateId: 'st_1_development',
      stage: 'DEVELOPMENT',
      labelTh: s[1],
      descriptionTh: `${seed.titleTh}: ${s[1]}`,
      allowedTransitions: [
        { toStateId: 'st_2_escalation', approachId: ap0, approachLabelTh: lbl0, requiredCondition: 'shared_experience_exists', outcomeTag: 'deepen' },
        { toStateId: 'st_2_escalation', approachId: ap2, approachLabelTh: lbl2, requiredCondition: 'boundary_checked', outcomeTag: 'measured' },
      ],
    },
    {
      stateId: 'st_2_escalation',
      stage: 'OBSTACLE',
      labelTh: s[2],
      descriptionTh: `${seed.titleTh}: ${s[2]}`,
      allowedTransitions: [
        { toStateId: 'st_3_turning_point', approachId: ap0, approachLabelTh: lbl0, requiredCondition: 'trust_or_history', outcomeTag: 'commit' },
        { toStateId: 'st_3_turning_point', approachId: ap1, approachLabelTh: lbl1, requiredCondition: 'mutual_respect', outcomeTag: 'negotiate' },
      ],
    },
    {
      stateId: 'st_3_turning_point',
      stage: 'TURNING_POINT',
      labelTh: s[3],
      descriptionTh: `${seed.titleTh}: ${s[3]}`,
      allowedTransitions: [
        { toStateId: 'st_4_climax', approachId: ap0, approachLabelTh: lbl0, requiredCondition: 'mutual_consent_checked', outcomeTag: 'primary_path' },
        { toStateId: 'st_4_climax', approachId: ap2, approachLabelTh: lbl2, requiredCondition: 'respectful_alternative', outcomeTag: 'alternative_path' },
      ],
    },
    {
      stateId: 'st_4_climax',
      stage: 'COMMITMENT',
      labelTh: s[4],
      descriptionTh: `${seed.titleTh}: ${s[4]}`,
      allowedTransitions: [
        { toStateId: 'st_5_resolved', approachId: ap0, approachLabelTh: lbl0, requiredCondition: 'outcome_committed', outcomeTag: seed.resolutions[0] || 'RESOLVED' },
        { toStateId: 'st_5_resolved', approachId: ap1, approachLabelTh: lbl1, requiredCondition: 'outcome_committed', outcomeTag: seed.resolutions[1] || 'ALTERNATIVE_RESOLVED' },
      ],
    },
    {
      stateId: 'st_5_resolved',
      stage: 'RESOLUTION',
      labelTh: s[5],
      descriptionTh: `บทสรุปของเรื่องราว ${seed.titleTh} ที่บันทึกไว้ตามความจริงในประวัติชีวิต`,
      isTerminal: true,
      resolutionType: 'RESOLVED',
      allowedTransitions: [],
    },
    {
      stateId: 'st_6_abandoned',
      stage: 'AFTERMATH',
      labelTh: 'สิ้นสุดเรื่องราวตามการเลือกอิสระ',
      descriptionTh: `ตัวละครเลือกยุติหรือเปลี่ยนทิศทางของ ${seed.titleTh} โดยยังคงรักษาประวัติความจริงไว้`,
      isTerminal: true,
      resolutionType: 'ABANDONED',
      allowedTransitions: [],
    },
  ];
}

export const RELATIONSHIP_STORY_ARCS_36: StoryArcTemplate2[] = REL_ARC_SEEDS_36.map((seed) => ({
  arcTemplateId: seed.id,
  titleTh: seed.titleTh,
  summaryTh: seed.summaryTh,
  worldScope: seed.worldScope,
  eraScope: seed.eraScope,
  horizon: seed.horizon,
  defaultScope: seed.defaultScope,
  entryConditionSummaryTh: seed.summaryTh,
  approaches: seed.approaches,
  resolutions: seed.resolutions,
  minAgeMonths: seed.minAgeMonths,
  maxAgeMonths: seed.maxAgeMonths,
  entryRequirements: seed.entryRequirements,
  initialStateId: 'st_0_discovery',
  states: buildRelArcStates(seed),
  terminationConditions: seed.terminationConditions,
  storyletIds: [],
}));

// =========================================================================
// 2. 240 RELATIONSHIP STORYLET ARCHETYPES (Section 45: 100 COMMON + 70 ISEKAI + 70 HUNTER)
// Childhood-safe: zero adult romance/marriage/parenthood under 216 months!
// Hunter Gate-era storylets strictly eraScope = 'post_first_gate'!
// =========================================================================

const VALID_GRAMMAR: CompositionGrammarElementType[] = [
  'WORLD_CONDITION',
  'ACTIVE_GOAL',
  'KNOWN_NPC',
  'FEASIBLE_ASSISTANCE',
];

interface StoryletThemeTuple {
  title: string;
  situation: string;
  stake: string;
  minAge: number;
  maxAge: number;
  isPostGateHunter?: boolean;
  domain: 'society' | 'career' | 'education' | 'economy' | 'politics';
}

const REL_STORYLET_THEMES: Record<'common' | 'isekai' | 'hunter', StoryletThemeTuple[]> = {
  common: [
    { title: 'กิจกรรมร่วมกับเพื่อนวัยเรียน', situation: 'เพื่อนร่วมชั้นที่รู้จักกันจริงชวนทบทวนบทเรียนหรือทำกิจกรรมชมรมหลังเลิกเรียน', stake: 'สร้างความคุ้นเคยและประสบการณ์ร่วมตามวัยโดยไม่รบกวนตารางเรียน', minAge: 72, maxAge: 167, domain: 'education' },
    { title: 'การแบ่งปันความสนใจและงานอดิเรก', situation: 'คนรู้จักที่พบกันบ่อยสังเกตเห็นความสนใจร่วมกันและชวนแลกเปลี่ยนหนังสือหรืองานฝีมือ', stake: 'เปิดโอกาสพัฒนาจากคนรู้จักเป็นเพื่อนตามความสมัครใจจริง', minAge: 84, maxAge: 960, domain: 'society' },
    { title: 'คำขอความช่วยเหลือจากเพื่อนเก่า', situation: 'เพื่อนที่มีประวัติรู้จักกันจริงติดต่อมาขอคำปรึกษาหรือความช่วยเหลือในขอบเขตที่ทำได้', stake: 'ทดสอบความน่าเชื่อถือและการรักษาสมดุลเวลาของตนเอง', minAge: 144, maxAge: 960, domain: 'society' },
    { title: 'การวางแผนติดต่อเมื่อเพื่อนย้ายต่างเมือง', situation: 'เพื่อนสนิทได้รับโอกาสศึกษาหรือทำงานต่างเมืองและมาพูดคุยเรื่องการรักษาการติดต่อ', stake: 'เคารพเป้าหมายชีวิตของเพื่อนพร้อมกำหนดความคาดหวังระยะไกลที่ทำได้จริง', minAge: 180, maxAge: 900, domain: 'society' },
    { title: 'การหวนพบเพื่อนเดิมหลังห่างหายหลายปี', situation: 'การเดินทางหรือการกลับภูมิภาคเดิมทำให้พบเพื่อนคนเดิมที่มีประวัติและชีวิตปัจจุบันจริง', stake: 'ต่อยอดความทรงจำในอดีตสู่ความสัมพันธ์ปัจจุบันอย่างเป็นธรรมชาติ', minAge: 240, maxAge: 960, domain: 'society' },
    { title: 'การสื่อสารความรู้สึกอย่างให้เกียรติในวัยผู้ใหญ่', situation: 'หลังจากทำความรู้จักและมีประสบการณ์ร่วมกันมาพอสมควร ถึงจังหวะพูดคุยความรู้สึกอย่างตรงไปตรงมา', stake: 'เคารพทั้งการตอบรับ การขอเวลา และการปฏิเสธโดยไม่บังคับฝ่ายใด', minAge: 216, maxAge: 900, domain: 'society' },
    { title: 'การทบทวนข้อตกลงชีวิตคู่และแผนอาชีพ', situation: 'คู่ชีวิตหรือคู่สมรสได้รับโอกาสงานสำคัญและชวนหารือแผนที่อยู่อาศัยและเวลาครอบครัวร่วมกัน', stake: 'รักษาความเท่าเทียมและความฝันส่วนตัวของทั้งสองฝ่าย', minAge: 216, maxAge: 960, domain: 'society' },
    { title: 'การสนับสนุนความฝันอิสระของบุตรหลาน', situation: 'บุตรหรือเยาวชนในความดูแลเปิดใจเล่าถึงความสนใจและเส้นทางที่อยากลองเรียนรู้ด้วยตนเอง', stake: 'เปิดพื้นที่ให้เติบโตตามตัวตนจริงโดยไม่บังคับอาชีพ', minAge: 240, maxAge: 960, domain: 'education' },
    { title: 'การคลี่คลายความเข้าใจผิดจากข่าวลือหรือคำสัญญา', situation: 'เกิดความตึงเครียดจากความเข้าใจคลาดเคลื่อนหรือข้อตกลงที่ล่าช้าและทั้งสองฝ่ายมีโอกาสพูดคุย', stake: 'แยกข้อเท็จจริงออกจากอารมณ์และแก้ไขอย่างรับผิดชอบโดยไม่ลบอดีต', minAge: 144, maxAge: 960, domain: 'society' },
    { title: 'ข้อเสนอความร่วมมือทางวิชาชีพหรือการถ่ายทอดวิชา', situation: 'เพื่อนร่วมงาน อาจารย์ หรือหุ้นส่วนเสนอร่วมโครงการที่มีเงื่อนไขหน้าที่และทรัพยากรชัดเจน', stake: 'วัดจากคุณสมบัติและข้อตกลงจริงไม่ใช่ความสนิทเพียงอย่างเดียว', minAge: 204, maxAge: 960, domain: 'career' },
  ],
  isekai: [
    { title: 'การช่วยงานชุมชนหมู่บ้านในวัยเยาว์', situation: 'เพื่อนบ้านและเด็กวัยเดียวกันในหมู่บ้านร่วมมือช่วยเตรียมงานเทศกาลและเสบียงตามฤดูกาล', stake: 'สร้างความคุ้นเคยและสายใยชุมชนจริงตั้งแต่ก่อนอายุ 12 ปี', minAge: 60, maxAge: 143, domain: 'society' },
    { title: 'บทสนทนาปรับตัวหลังพิธีรับพร', situation: 'เพื่อนรุ่นเดียวกันที่ผ่านพิธีรับพรอายุ 12 ปีมาพูดคุยแลกเปลี่ยนแผนการฝึกและเส้นทางชีวิต', stake: 'พิสูจน์ว่ามิตรภาพยืนหยัดได้แม้ระดับพรหรือความถนัดแตกต่างกัน', minAge: 144, maxAge: 264, domain: 'society' },
    { title: 'กลุ่มศึกษาอักขระรูนและทฤษฎีมานา', situation: 'ศิษย์ร่วมสำนักชวนตั้งวงทบทวนตำราและบันทึกผลการฝึกควบคุมมานาตามหลักความปลอดภัย', stake: 'พัฒนาความเชื่อมั่นทางวิชาชีพและเครือข่ายนักวิชาการรุ่นใหม่', minAge: 156, maxAge: 600, domain: 'education' },
    { title: 'คำชวนร่วมขบวนคาราวานและดูแลเส้นทาง', situation: 'คนรู้จักสายการค้าหรือนักผจญภัยชวนร่วมเดินทางข้ามเมืองพร้อมข้อตกลงหน้าที่และส่วนแบ่งชัดเจน', stake: 'สร้างประสบการณ์ร่วมจริงและขยายความสัมพันธ์ข้ามอาณาจักร', minAge: 192, maxAge: 840, domain: 'economy' },
    { title: 'การแลกเปลี่ยนฝีมือในโรงช่างและหอปรุงยา', situation: 'ช่างฝีมือหรือนักปรุงยาที่เคยร่วมงานกันชวนทดสอบสูตรและแบ่งปันข้อสังเกตเชิงเทคนิค', stake: 'ต่อยอดความรู้สู่ความร่วมมือระยะยาวโดยเคารพสิทธิ์ผู้คิดค้น', minAge: 180, maxAge: 900, domain: 'career' },
    { title: 'การพบปะอาจารย์ผู้เชี่ยวชาญเพื่อขอคำชี้แนะ', situation: 'อาจารย์ที่มีผลงานและประสบการณ์จริงเปิดโอกาสสอบถามข้อสงสัยและประเมินวินัยการฝึก', stake: 'เรียนรู้ผ่านการฝึกจริงโดยไม่มีทางลัดหรือความเชี่ยวชาญฟรี', minAge: 156, maxAge: 780, domain: 'education' },
    { title: 'จดหมายและศิลาสื่อสารจากมิตรสหายต่างอาณาจักร', situation: 'เพื่อนที่ย้ายไปต่างเมืองส่งข่าวคราวความก้าวหน้าและสอบถามความเป็นอยู่ผ่านช่องทางที่มีจริงในโลก', stake: 'รักษามิตรภาพระยะยาวและเตรียมโอกาสการกลับมาพบกันในอนาคต', minAge: 180, maxAge: 960, domain: 'society' },
  ],
  hunter: [
    { title: 'ชมรมและเพื่อนร่วมชั้นในเมืองสมัยใหม่', situation: 'เพื่อนร่วมโรงเรียนชวนร่วมกิจกรรมชมรม อ่านหนังสือ หรือกีฬาหลังเลิกเรียนอย่างเหมาะสมตามวัย', stake: 'สร้างมิตรภาพวัยเรียนและตัวตนที่มั่นคงก่อนโลกเข้าสู่ความเปลี่ยนแปลง', minAge: 84, maxAge: 179, isPostGateHunter: false, domain: 'education' },
    { title: 'การถามไถ่และให้กำลังใจหลังโลกเข้าสู่ยุคเกต', situation: 'เพื่อนและคนรู้จักติดต่อสอบถามความปลอดภัยและแลกเปลี่ยนข้อมูลที่ตรวจสอบแล้วหลังยุคเกตเปิด', stake: 'ยืนหยัดเคียงข้างกันด้วยข้อเท็จจริงแทนความตื่นตระหนกจากข่าวลือ', minAge: 144, maxAge: 960, isPostGateHunter: true, domain: 'society' },
    { title: 'มิตรภาพระหว่างผู้ตื่นพลังและผู้เชี่ยวชาญพลเรือน', situation: 'เพื่อนที่เดินคนละสายงานหลังผลประเมิน Awakening นัดพบพูดคุยและแลกเปลี่ยนมุมมองชีวิตจริง', stake: 'รักษาความเท่าเทียมและความเข้าใจกันข้ามความต่างของระดับพลัง', minAge: 168, maxAge: 900, isPostGateHunter: true, domain: 'society' },
    { title: 'การวางแผนความปลอดภัยกับสมาชิกทีมภาคสนาม', situation: 'สมาชิกทีมภารกิจนัดทบทวนบทบาท สัญญาณถอย และข้อตกลงสวัสดิการก่อนลงพื้นที่จริง', stake: 'สร้างความไว้วางใจที่พิสูจน์ได้จากวินัยและความรับผิดชอบร่วมกัน', minAge: 216, maxAge: 840, isPostGateHunter: true, domain: 'career' },
    { title: 'ความร่วมมือระหว่างห้องวิจัยและผู้ปฏิบัติงานจริง', situation: 'นักวิจัยวัสดุศาสตร์และผู้มีประสบการณ์ภาคสนามหารือการทดสอบอุปกรณ์เพื่อความปลอดภัยของประชาชน', stake: 'ผสานความรู้สองสายงานภายใต้สัญญาและจริยธรรมที่โปร่งใส', minAge: 216, maxAge: 900, isPostGateHunter: true, domain: 'career' },
    { title: 'การเจรจาสมดุลชีวิตครอบครัวและอาชีพยุคเกต', situation: 'คู่ชีวิตหรือครอบครัวร่วมวางแผนการเงิน ที่พักอาศัย และเวลาพักผ่อนให้เหมาะสมกับความเสี่ยงของงาน', stake: 'สร้างความมั่นคงให้ครอบครัวโดยไม่ตัดสิทธิ์ความก้าวหน้าของฝ่ายใด', minAge: 216, maxAge: 960, isPostGateHunter: true, domain: 'society' },
    { title: 'วงเสวนาอดีตเพื่อนร่วมงานและรุ่นถัดไป', situation: 'ผู้มีประสบการณ์และคนรุ่นใหม่ได้พบปะแลกเปลี่ยนบทเรียนประวัติศาสตร์จริงโดยไม่บังคับทางเดินชีวิต', stake: 'ส่งต่อความทรงจำและสร้างเครือข่ายความเคารพข้ามชั่วอายุคน', minAge: 300, maxAge: 1080, isPostGateHunter: true, domain: 'society' },
  ],
};

function buildRelationshipStorylets240(): NarrativeStoryletArchetype2[] {
  const result: NarrativeStoryletArchetype2[] = [];
  const specs: Array<{ world: 'common' | 'isekai' | 'hunter'; count: number; prefix: string; arcOffset: number }> = [
    { world: 'common', count: 100, prefix: 'st_rel_com', arcOffset: 0 },
    { world: 'isekai', count: 70, prefix: 'st_rel_ise', arcOffset: 12 },
    { world: 'hunter', count: 70, prefix: 'st_rel_hun', arcOffset: 24 },
  ];

  const blueprintsA = [
    'bp_honor_past_callback',
    'bp_establish_joint_partnership',
    'bp_ask_info_org_records',
    'bp_accept_project_role',
    'bp_audit_contract_terms',
  ];
  const blueprintsB = [
    'bp_investigate_research_data',
    'bp_contribute_world_research',
    'bp_delegate_org_task',
    'bp_craft_prototype_item',
    'bp_establish_academy_school',
  ];
  const followUps = [
    'fu_042_friend_joins_org_project',
    'fu_012_research_peer_feedback',
    'fu_001_study_habit_gain',
    'fu_096_gen_community_honor',
    'fu_097_gen_research_foundation',
  ];

  for (const spec of specs) {
    const themes = REL_STORYLET_THEMES[spec.world];
    for (let i = 0; i < spec.count; i++) {
      const id = `${spec.prefix}_${String(i + 1).padStart(3, '0')}`;
      const theme = themes[i % themes.length];
      const variantNo = Math.floor(i / themes.length) + 1;
      const titleTh = variantNo === 1 ? theme.title : `${theme.title} (บริบทที่ ${variantNo})`;
      const arcId = RELATIONSHIP_STORY_ARCS_36[spec.arcOffset + (i % 12)].arcTemplateId;
      const era: 'any' | 'post_first_gate' =
        spec.world === 'hunter' && theme.isPostGateHunter ? 'post_first_gate' : 'any';
      const priority: NarrativePriorityTier =
        i % 7 === 0 ? 'P4_ACTIVE_STORY' : i % 3 === 0 ? 'P5_GOAL_OPPORTUNITY' : 'P6_CONTEXTUAL_OPTIONAL';
      const lengthTier: AdaptiveStoryLengthTier = i % 5 === 0 ? 'MAJOR_STORY_SCENE' : 'SIGNIFICANT_EVENT';

      result.push({
        storyletId: id,
        semanticFamilyId: `sem_${id}`,
        scenarioIntent: `intent_${id}`,
        storyFunction: theme.domain,
        worldScope: spec.world,
        eraScope: era,
        ageScope: { minAgeMonths: theme.minAge, maxAgeMonths: theme.maxAge },
        actorRoles: ['friend'],
        requiredFacts: ['known_real_npc'],
        forbiddenFacts: [],
        motivationRequirements: [`intent_${id}`],
        locationRequirements: ['valid_settlement'],
        knowledgeRequirements: ['observable_by_player'],
        grammarSignature: VALID_GRAMMAR,
        opportunityType: theme.domain,
        actionBlueprintIds: [blueprintsA[i % blueprintsA.length], blueprintsB[i % blueprintsB.length], 'bp_decline_politely'],
        outcomeContract: {
          allowedOutcomes: ['SUCCESS', 'PARTIAL_SUCCESS', 'FAILURE', 'REJECTED', 'DEFERRED'],
          stateDiffDomains: ['relationship', theme.domain],
          producesCausalRecord: true,
        },
        followUpRuleIds: [followUps[i % followUps.length]],
        presentationPolicy: {
          channel: 'CHOICE_POPUP',
          priorityTier: priority,
          adaptiveLength: lengthTier,
        },
        cooldownPolicy: {
          exactMonths: 36,
          semanticMonths: 24,
          actorPairMonths: 24,
        },
        titleTemplateTh: titleTh,
        narrativeTemplateTh: `${theme.situation} ณ {cityName} โดย {npcName} พูดคุยกับ {playerName} ตามความสัมพันธ์และประวัติจริงที่มีร่วมกัน`,
        situationTh: theme.situation,
        stakeTh: theme.stake,
        arcTemplateId: arcId,
      });
    }
  }
  return result;
}

export const RELATIONSHIP_STORYLET_ARCHETYPES_240: NarrativeStoryletArchetype2[] = buildRelationshipStorylets240();

let phase118RelNarrativeRegistered = false;

export function ensurePhase118RelationshipNarrativePackRegistered(): {
  registered: boolean;
  valid: boolean;
  storyletCount: number;
  arcCount: number;
  errorCount: number;
  errors: string[];
} {
  if (!phase118RelNarrativeRegistered) {
    const rep = NarrativeContentRegistry2.registerCustomNarrativePack({
      packId: 'phase_11_8_relationship_narrative_pack',
      storylets: RELATIONSHIP_STORYLET_ARCHETYPES_240,
      storyArcs: RELATIONSHIP_STORY_ARCS_36,
    });
    phase118RelNarrativeRegistered = rep.valid;
    return {
      registered: rep.valid,
      valid: rep.valid,
      storyletCount: RELATIONSHIP_STORYLET_ARCHETYPES_240.length,
      arcCount: RELATIONSHIP_STORY_ARCS_36.length,
      errorCount: rep.errors.length,
      errors: rep.errors.map((e) => e.message),
    };
  }
  return {
    registered: true,
    valid: true,
    storyletCount: RELATIONSHIP_STORYLET_ARCHETYPES_240.length,
    arcCount: RELATIONSHIP_STORY_ARCS_36.length,
    errorCount: 0,
    errors: [],
  };
}
