// =========================================================================
// PHASE 11.9 — DYNASTY NARRATIVE PACK (Sections 38 & 39)
// =========================================================================
// - 36 Long-Term Dynasty Story Arcs (12 Common + 12 Isekai + 12 Hunter)
//   matching exact Section 39 Thai titles.
// - 240 Dynasty Storylet Archetypes (80 Common + 80 Isekai + 80 Hunter)
//   wired into Infinite Narrative Framework (NarrativeContentRegistry2).
// ZERO runtime AI APIs. Respects Game Director pacing & cooldown rules.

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

interface DynArcSeed {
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

const DYN_ARC_SEEDS_36: DynArcSeed[] = [
  // =========================================================================
  // COMMON — 12 ARCS (Exact Section 39 titles)
  // =========================================================================
  {
    id: 'arc_dyn_com_01_family_beginning',
    worldScope: 'common', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'จุดเริ่มต้นของครอบครัว',
    summaryTh: 'ก้าวแรกของการตั้งรากฐานชีวิต การจดบันทึกต้นตระกูล และการกำหนดแนวทางชีวิตของรุ่นบุกเบิก',
    minAgeMonths: 216, maxAgeMonths: 960, entryRequirements: ['active_dynasty_exists'],
    approaches: ['steady_foundation', 'record_chronicle', 'independent_path'],
    approachLabelsTh: ['วางรากฐานการงานและครัวเรือนอย่างมั่นคง', 'เริ่มบันทึกจดหมายเหตุประวัติครอบครัว', 'เปิดกว้างให้ชีวิตดำเนินไปตามธรรมชาติ'],
    resolutions: ['FOUNDATION_LAID', 'QUIET_CHRONICLE', 'SOLITARY_LEGACY'],
    stageLabelsTh: ['ตั้งหลักในภูมิภาคแรก', 'สร้างรายได้และที่พำนักจริง', 'บันทึกจุดเริ่มต้นสายตระกูล', 'ตัดสินใจรูปแบบครอบครัวตามสมัครใจ', 'สรุปบทเรียนรุ่นผู้ก่อตั้ง', 'รากฐานประวัติศาสตร์พร้อมส่งต่อ'],
    terminationConditions: ['family_beginning_documented'],
  },
  {
    id: 'arc_dyn_com_02_cross_gen_stability',
    worldScope: 'common', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'การสร้างความมั่นคงข้ามรุ่น',
    summaryTh: 'การออม การจัดการหนี้สิน และการจัดเตรียมแผนมรดกอย่างโปร่งใสเพื่อให้คนรุ่นหลังเริ่มต้นได้โดยไม่ถูกบีบบังคับ',
    minAgeMonths: 240, maxAgeMonths: 1080, entryRequirements: ['active_dynasty_exists'],
    approaches: ['prudent_reserve', 'formal_will', 'education_first'],
    approachLabelsTh: ['สะสมเงินสำรองและชำระหนี้ให้เรียบร้อย', 'จัดทำพินัยกรรมและแผนทรัพย์สินที่ตรวจสอบได้', 'ลงทุนในการศึกษาและโอกาสของลูกหลาน'],
    resolutions: ['STABLE_ESTATE', 'MODEST_BALANCE', 'REVISED_PLAN'],
    stageLabelsTh: ['ประเมินทรัพย์สินและภาระหนี้จริง', 'วางแผนงบครัวเรือนระยะยาว', 'แยกทรัพย์สินส่วนบุคคลและทรัพย์สินร่วม', 'ทบทวนแผนผู้ดูแลหากมีทายาทผู้เยาว์', 'ส่งมอบสถานะการเงินที่โปร่งใส', 'ความมั่นคงที่วัดผลได้จากบัญชีจริง'],
    terminationConditions: ['stability_plan_verified'],
  },
  {
    id: 'arc_dyn_com_03_different_descendant_dreams',
    worldScope: 'common', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'ความฝันที่แตกต่างของลูกหลาน',
    summaryTh: 'สมาชิกคนรุ่นใหม่เลือกอาชีพ เมือง หรือค่านิยมที่แตกต่างจากบรรพบุรุษ โดยยังคงสายสัมพันธ์และสิทธิ์พื้นฐานในฐานะครอบครัว',
    minAgeMonths: 192, maxAgeMonths: 1080, entryRequirements: ['descendant_exists'],
    approaches: ['encourage_freedom', 'offer_mentorship', 'respectful_distance'],
    approachLabelsTh: ['สนับสนุนให้ลูกหลานเลือกเส้นทางชีวิตของตนเอง', 'แบ่งปันประสบการณ์โดยไม่บังคับให้ทำตาม', 'เคารพการตัดสินใจแม้เส้นทางจะต่างกัน'],
    resolutions: ['DIVERSE_DYNASTY', 'NEW_SPECIALIZATION', 'INDEPENDENT_BRANCH'],
    stageLabelsTh: ['สังเกตความถนัดและความสนใจเฉพาะตัวของลูกหลาน', 'สนทนาอย่างเปิดใจเรื่องความคาดหวัง', 'เปิดโอกาสให้ทดลองสายงานใหม่จริง', 'สนับสนุนทรัพยากรตามกำลังโดยไม่ผูกมัด', 'ลูกหลานสร้างผลงานในแบบของตนเอง', 'ความหลากหลายกลายเป็นจุดแข็งของตระกูล'],
    terminationConditions: ['descendant_autonomy_realized'],
  },
  {
    id: 'arc_dyn_com_04_family_home_building',
    worldScope: 'common', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'HOUSEHOLD',
    titleTh: 'การสร้างบ้านประจำตระกูล',
    summaryTh: 'การจัดหา ก่อสร้าง และบำรุงรักษาบ้านประจำตระกูลให้เป็นศูนย์รวมความทรงจำและพื้นที่เรียนรู้ข้ามชั่วอายุคน',
    minAgeMonths: 240, maxAgeMonths: 1080, entryRequirements: ['sufficient_family_resources'],
    approaches: ['modest_homestead', 'library_wing', 'maintenance_trust'],
    approachLabelsTh: ['สร้างบ้านที่ดูแลค่าบำรุงได้จริงในระยะยาว', 'เพิ่มมุมห้องสมุดและหอบันทึกครอบครัว', 'กันงบสำรองบำรุงรักษาอาคารข้ามรุ่น'],
    resolutions: ['ANCESTRAL_HOME_ESTABLISHED', 'SHARED_MANOR', 'DEFERRED_PROJECT'],
    stageLabelsTh: ['เลือกทำเลและตรวจสอบสิทธิ์ที่ดินจริง', 'จัดสรรงบประมาณการก่อสร้าง', 'ดำเนินโครงการสร้างบ้านทีละขั้น', 'กำหนดกติกาการใช้และดูแลร่วมกัน', 'ต้อนรับสมาชิกครอบครัวรุ่นถัดไป', 'บ้านประจำตระกูลยืนหยัดตามกาลเวลา'],
    terminationConditions: ['family_home_resolved'],
  },
  {
    id: 'arc_dyn_com_05_family_branching',
    worldScope: 'common', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'การแตกแขนงของครอบครัว',
    summaryTh: 'เมื่อบุตรหลานย้ายถิ่นฐาน ตั้งครัวเรือนใหม่ หรือก่อตั้งกิจการอิสระ สายสาขาใหม่ของตระกูลถือกำเนิดขึ้นอย่างเป็นธรรมชาติ',
    minAgeMonths: 240, maxAgeMonths: 1080, entryRequirements: ['descendant_exists'],
    approaches: ['cooperative_branch', 'regional_relocation', 'autonomous_accord'],
    approachLabelsTh: ['จัดตั้งสายสาขาที่ยังคงแลกเปลี่ยนข่าวสารกัน', 'สนับสนุนการตั้งรกรากในภูมิภาคใหม่', 'รับรองความเป็นอิสระของสาขาใหม่ด้วยไมตรี'],
    resolutions: ['COOPERATIVE_BRANCHES', 'REGIONAL_NETWORK', 'INDEPENDENT_LINES'],
    stageLabelsTh: ['สมาชิกตั้งครัวเรือนหรือย้ายเมืองจริง', 'หารือบทบาทและการดูแลทรัพย์ส่วนกลาง', 'จดทะเบียนสายสาขาในบันทึกตระกูล', 'แลกเปลี่ยนความรู้และโอกาสระหว่างเมือง', 'แต่ละสาขาพัฒนาเอกลักษณ์ของตนเอง', 'โครงสร้างสายสาขาที่เติบโตอย่างเป็นธรรมชาติ'],
    terminationConditions: ['branch_formation_recorded'],
  },
  {
    id: 'arc_dyn_com_06_business_succession',
    worldScope: 'common', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'ORGANIZATION',
    titleTh: 'การสืบทอดกิจการ',
    summaryTh: 'การวางระบบผู้จัดการมืออาชีพ การโอนหุ้นตามสิทธิ์มรดก และการให้เสรีภาพลูกหลานเลือกว่าจะบริหาร ถือหุ้น หรือประกอบอาชีพอื่น',
    minAgeMonths: 264, maxAgeMonths: 1080, entryRequirements: ['family_business_exists'],
    approaches: ['appoint_professional_manager', 'train_willing_heir', 'shareholder_transition'],
    approachLabelsTh: ['แต่งตั้งผู้จัดการที่มีคุณสมบัติเพื่อความต่อเนื่อง', 'ถ่ายทอดงานบริหารให้ทายาทที่สมัครใจจริง', 'โอนกรรมสิทธิ์หุ้นโดยแยกจากอำนาจบริหารประจำวัน'],
    resolutions: ['CONTINUOUS_ENTERPRISE', 'PROFESSIONAL_MANAGEMENT', 'ORDERLY_SALE'],
    stageLabelsTh: ['ตรวจสอบบัญชี พนักงาน และสัญญาคงค้าง', 'จัดทำแผนสืบทอดกิจการในพินัยกรรม', 'เตรียมความพร้อมผู้บริหารตัวแทน', 'โอนหุ้นตามกฎมรดกโดยไม่แตะเงินคลังบริษัท', 'ทายาทตัดสินใจบทบาทของตนเองอย่างอิสระ', 'กิจการดำเนินต่อหรือปิดบัญชีอย่างโปร่งใส'],
    terminationConditions: ['business_succession_completed'],
  },
  {
    id: 'arc_dyn_com_07_knowledge_preservation',
    worldScope: 'common', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'การรักษาองค์ความรู้',
    summaryTh: 'การรวบรวมตำรา คู่มือ และผลงานวิจัยของบรรพบุรุษ วางระบบสิทธิ์เข้าถึง และถ่ายทอดผ่านการศึกษาและฝึกฝนจริง',
    minAgeMonths: 216, maxAgeMonths: 1080, entryRequirements: ['ancestral_knowledge_exists'],
    approaches: ['curate_library', 'mentor_study', 'open_institution_share'],
    approachLabelsTh: ['จัดเก็บและคัดลอกตำราป้องกันความเสื่อมสภาพ', 'เปิดสิทธิ์ศึกษาให้ลูกหลานฝึกทีละขั้น', 'แบ่งปันความรู้ส่วนหนึ่งแก่สถาบันสาธารณะ'],
    resolutions: ['PRESERVED_ARCHIVE', 'ACTIVE_SCHOLARSHIP', 'PUBLIC_CONTRIBUTION'],
    stageLabelsTh: ['ตรวจสอบสภาพเอกสารและผู้สร้างเดิม', 'กำหนดสิทธิ์การครอบครองและการเข้าถึงชัดเจน', 'ลูกหลานเริ่มศึกษาและสะสมความเข้าใจจริง', 'ทดสอบความรู้ผ่านกิจกรรมหรือโครงการจริง', 'ต่อยอดปรับปรุงตำราฉบับใหม่', 'องค์ความรู้คงอยู่และเดินทางข้ามรุ่น'],
    terminationConditions: ['knowledge_preserved_verified'],
  },
  {
    id: 'arc_dyn_com_08_return_to_homeland',
    worldScope: 'common', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'การกลับคืนสู่บ้านเกิด',
    summaryTh: 'คนรุ่นหลังที่เติบโตต่างถิ่นเดินทางกลับมาเยือนภูมิภาคต้นกำเนิด เพื่อค้นหาประวัติบรรพบุรุษ บ้านเก่า หรือชุมชนเดิม',
    minAgeMonths: 216, maxAgeMonths: 1080, entryRequirements: ['historical_origin_location'],
    approaches: ['visit_archives', 'restore_old_ties', 'invest_homeland'],
    approachLabelsTh: ['สืบค้นจดหมายเหตุและร่องรอยบรรพบุรุษในเมืองเดิม', 'พบปะผู้คนที่ยังมีชีวิตและจำเรื่องราวครอบครัวได้', 'สนับสนุนโครงการพัฒนาชุมชนบ้านเกิด'],
    resolutions: ['HOMELAND_RECONNECTED', 'ARCHIVE_REDISCOVERED', 'NEW_SETTLEMENT_CHOICE'],
    stageLabelsTh: ['อ่านบันทึกถิ่นฐานเดิมของรุ่นผู้ก่อตั้ง', 'ออกเดินทางสู่เมืองต้นกำเนิดจริง', 'สำรวจสถานที่และสถาบันที่ยังคงอยู่', 'พบการเปลี่ยนแปลงของภูมิภาคตามกาลเวลา', 'เลือกบทบาทความผูกพันกับถิ่นเดิม', 'เชื่อมโยงอดีตและปัจจุบันของตระกูล'],
    terminationConditions: ['homeland_arc_resolved'],
  },
  {
    id: 'arc_dyn_com_09_asset_recovery',
    worldScope: 'common', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'การฟื้นฟูทรัพย์สินครอบครัว',
    summaryTh: 'เมื่อตระกูลเผชิญภาวะถดถอยหรือภาระหนี้จริง คนรุ่นหลังวางแผนลดรายจ่าย พัฒนาอาชีพ และค่อย ๆ ฟื้นฟูฐานะด้วยความสามารถจริง',
    minAgeMonths: 216, maxAgeMonths: 1080, entryRequirements: ['dynasty_decline_or_debt'],
    approaches: ['restructure_expenses', 'new_career_income', 'rebuild_equity'],
    approachLabelsTh: ['ปรับโครงสร้างค่าบำรุงและจำหน่ายทรัพย์ที่เกินกำลัง', 'สร้างรายได้ใหม่จากความเชี่ยวชาญส่วนบุคคล', 'ค่อย ๆ สะสมทุนและชำระภาระคงค้าง'],
    resolutions: ['EARNED_RECOVERY', 'LEAN_STABILITY', 'HONEST_CLOSURE'],
    stageLabelsTh: ['ยอมรับสถานะบัญชีและปัญหาที่แท้จริง', 'หยุดการรั่วไหลของรายจ่ายเกินจำเป็น', 'สร้างกระแสเงินสดจากอาชีพหรือกิจการใหม่', 'เจรจาภาระหนี้และรักษาทรัพย์สำคัญ', 'ฟื้นความน่าเชื่อถือในชุมชนและตลาด', 'ตระกูลกลับมามั่นคงด้วยแรงงานจริง'],
    terminationConditions: ['recovery_cycle_resolved'],
  },
  {
    id: 'arc_dyn_com_10_creating_new_tradition',
    worldScope: 'common', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'การสร้างประเพณีใหม่',
    summaryTh: 'กิจกรรมที่สมาชิกครอบครัวร่วมทำต่อเนื่องเป็นเวลานานจนเกิดเป็นประเพณีตระกูลที่เปิดโอกาสการเรียนรู้และเครือข่ายโดยไม่บังคับ',
    minAgeMonths: 216, maxAgeMonths: 1080, entryRequirements: ['active_dynasty_exists'],
    approaches: ['sustained_practice', 'invite_branches', 'adapt_old_custom'],
    approachLabelsTh: ['ดำเนินกิจกรรมร่วมกันอย่างต่อเนื่องหลายปี', 'ชวนสมาชิกต่างสาขามาร่วมตามความสมัครใจ', 'ปรับปรุงแนวทางเดิมให้เหมาะกับยุคสมัยใหม่'],
    resolutions: ['ESTABLISHED_TRADITION', 'EVOLVED_CUSTOM', 'PERSONAL_HABIT'],
    stageLabelsTh: ['ริเริ่มกิจกรรมที่มีความหมายในครัวเรือน', 'ทำต่อเนื่องและบันทึกผลลัพธ์จริง', 'สมาชิกคนอื่นเห็นคุณค่าและเข้าร่วม', 'สะสมเวลาจนครบเงื่อนไขประเพณีจริง', 'เปิดโอกาสให้คนรุ่นหลังเลือกสืบสานหรือปรับเปลี่ยน', 'ประเพณีประจำตระกูลหยั่งรากอย่างยั่งยืน'],
    terminationConditions: ['tradition_arc_resolved'],
  },
  {
    id: 'arc_dyn_com_11_unfinished_ancestor_work',
    worldScope: 'common', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'ผลงานที่ยังไม่เสร็จของบรรพบุรุษ',
    summaryTh: 'โครงการวิจัย อาคาร หรือตำราที่บรรพบุรุษเริ่มต้นไว้แต่ยังไม่สำเร็จก่อนสิ้นอายุขัย รอให้ผู้สืบทอดตัดสินใจว่าจะสานต่อหรือปิดฉาก',
    minAgeMonths: 216, maxAgeMonths: 1080, entryRequirements: ['active_or_paused_multigen_project'],
    approaches: ['continue_project', 'redesign_modern', 'archive_respectfully'],
    approachLabelsTh: ['ศึกษาบันทึกเดิมและสานต่อโครงการให้สำเร็จ', 'ปรับแบบแผนให้เข้ากับเทคโนโลยีและยุคปัจจุบัน', 'เก็บบันทึกเดิมไว้เป็นประวัติศาสตร์และเลือกเส้นทางอื่น'],
    resolutions: ['LEGACY_COMPLETED', 'EVOLVED_SUCCESSOR_WORK', 'ARCHIVED_WITH_HONOR'],
    stageLabelsTh: ['ค้นพบเอกสารโครงการที่ค้างไว้ของรุ่นก่อน', 'ตรวจสอบงบประมาณและความรู้ที่ยังขาด', 'ตัดสินใจรับช่วงดูแลโครงการหรือไม่', 'ระดมทรัพยากรและผู้ร่วมงานรุ่นปัจจุบัน', 'ฟันฝ่าอุปสรรคทางเทคนิคหรือเศรษฐกิจจริง', 'ปิดฉากผลงานข้ามชั่วอายุคนอย่างสมบูรณ์'],
    terminationConditions: ['unfinished_work_resolved'],
  },
  {
    id: 'arc_dyn_com_12_dynasty_conclusion',
    worldScope: 'common', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'บทสรุปของสายตระกูล',
    summaryTh: 'เมื่อชีวิตหรือสายตระกูลดำเนินมาถึงปลายทางตามธรรมชาติ สิ่งที่สร้างไว้ สถาบัน ความรู้ และประวัติศาสตร์ยังคงบันทึกอยู่ในโลก',
    minAgeMonths: 600, maxAgeMonths: 1440, entryRequirements: ['late_life_or_no_heir'],
    approaches: ['entrust_institution', 'document_final_memoir', 'peaceful_reflection'],
    approachLabelsTh: ['มอบตำราและทรัพย์ส่วนหนึ่งแก่สถาบันสาธารณะ', 'เรียบเรียงบันทึกชีวิตและหลักฐานประวัติศาสตร์', 'ทบทวนความสัมพันธ์และผลงานทั้งหมดด้วยความสงบ'],
    resolutions: ['HONORABLE_DYNASTY_END', 'INSTITUTIONAL_CONTINUATION', 'QUIET_LEGACY'],
    stageLabelsTh: ['ทบทวนเรื่องราวที่ผ่านมาของสายตระกูล', 'จัดระเบียบพินัยกรรมและเอกสารสำคัญ', 'ส่งมอบองค์ความรู้แก่ผู้ที่นำไปใช้ประโยชน์ได้', 'บันทึกความทรงจำสุดท้ายในจดหมายเหตุ', 'ปล่อยวางภาระผูกพันอย่างเป็นระเบียบ', 'ชีวิตสิ้นสุดลงแต่ประวัติศาสตร์ยังคงอยู่ในโลก'],
    terminationConditions: ['dynasty_conclusion_archived'],
  },

  // =========================================================================
  // ISEKAI — 12 ARCS (Exact Section 39 titles)
  // =========================================================================
  {
    id: 'arc_dyn_ise_01_commoner_mage_dynasty',
    worldScope: 'isekai', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'ตระกูลนักเวทผู้เริ่มต้นจากสามัญชน',
    summaryTh: 'จากสามัญชนที่เพียรศึกษาเวทมนตร์ด้วยตนเอง สู่การวางรากฐานตำราและโอกาสการเรียนรู้ให้ลูกหลานรุ่นถัดไป',
    minAgeMonths: 168, maxAgeMonths: 1200, entryRequirements: ['world_isekai'],
    approaches: ['self_study_notes', 'academy_scholarship', 'practical_magic'],
    approachLabelsTh: ['จดบันทึกทฤษฎีเวทจากการฝึกฝนจริงทีละบท', 'สนับสนุนทุนการเรียนในสำนักเวท', 'ประยุกต์เวทมนตร์สร้างอาชีพมั่นคง'],
    resolutions: ['RESPECTED_MAGE_HOUSE', 'SCHOLARLY_LINEAGE', 'HUMBLE_PRACTITIONERS'],
    stageLabelsTh: ['เริ่มต้นเรียนรู้เวทมนตร์โดยไร้ต้นทุนตระกูล', 'ผ่านการฝึกและสอบรับรองด้วยความสามารถจริง', 'รวบรวมโน้ตการฝึกเป็นตำราเล่มแรก', 'เปิดโอกาสการเรียนรู้ให้คนรุ่นหลัง', 'สร้างชื่อเสียงจากผลงานจริงในภูมิภาค', 'รากฐานตระกูลนักเวทจากสามัญชน'],
    terminationConditions: ['commoner_mage_arc_resolved'],
  },
  {
    id: 'arc_dyn_ise_02_arcane_scholarship_legacy',
    worldScope: 'isekai', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'มรดกแห่งศาสตร์เวท',
    summaryTh: 'การค้นคว้า Custom Skill และทฤษฎีเวทที่ถูกบันทึกเป็นตำรา ส่งต่อสิทธิ์ศึกษาให้ลูกหลานที่ต้องฝึกฝนและตรวจสอบความเข้ากันได้ของพลังจริง',
    minAgeMonths: 216, maxAgeMonths: 1200, entryRequirements: ['world_isekai', 'ancestral_knowledge_exists'],
    approaches: ['verify_compatibility', 'refine_theory', 'publish_treatise'],
    approachLabelsTh: ['ตรวจสอบความเข้ากันได้ของพลังก่อนฝึกวิชาบรรพบุรุษ', 'พัฒนาทฤษฎีวงเวทให้ปลอดภัยและมีประสิทธิภาพขึ้น', 'เผยแพร่บทความวิชาการสู่หอสมุดอาณาจักร'],
    resolutions: ['ARCANE_LEGACY_ADVANCED', 'SAFE_PRESERVATION', 'NEW_SCHOOL_OF_THOUGHT'],
    stageLabelsTh: ['เปิดอ่านคัมภีร์เวทของรุ่นก่อนด้วยสิทธิ์จริง', 'วิเคราะห์ข้อจำกัดและโครงสร้างมานา', 'ฝึกปฏิบัติอย่างเป็นขั้นเป็นตอน', 'ค้นพบวิธีประยุกต์ใหม่ที่เหมาะกับตน', 'บันทึกฉบับปรับปรุงลงคลังความรู้ตระกูล', 'ศาสตร์เวทเติบโตข้ามชั่วอายุคน'],
    terminationConditions: ['arcane_legacy_verified'],
  },
  {
    id: 'arc_dyn_ise_03_family_arcane_school',
    worldScope: 'isekai', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'ORGANIZATION',
    titleTh: 'การสร้างสำนักประจำตระกูล',
    summaryTh: 'การจัดตั้งสำนักหรือหอฝึกวิชาที่มีหลักสูตร อาจารย์ งบประมาณ และมาตรฐานความปลอดภัยจริง',
    minAgeMonths: 264, maxAgeMonths: 1200, entryRequirements: ['world_isekai'],
    approaches: ['open_curriculum', 'apprentice_fellowship', 'regional_charter'],
    approachLabelsTh: ['เปิดรับศิษย์ภายนอกตามความสามารถจริง', 'คัดเลือกผู้สอนและพี่เลี้ยงที่มีคุณวุฒิ', 'ขอรับรองมาตรฐานจากสมาคมหรือเมือง'],
    resolutions: ['THRIVING_SCHOOL', 'SPECIALIZED_HALL', 'MERGED_WITH_ACADEMY'],
    stageLabelsTh: ['วางหลักสูตรและเตรียมสถานที่ฝึกจริง', 'จัดสรรงบประมาณและอุปกรณ์ปลอดภัย', 'รับศิษย์รุ่นแรกเข้าศึกษา', 'สร้างผลงานของศิษย์ในชุมชน', 'วางระบบผู้ดูแลสำนักข้ามรุ่น', 'สำนักประจำตระกูลยืนหยัดด้วยมาตรฐาน'],
    terminationConditions: ['family_school_resolved'],
  },
  {
    id: 'arc_dyn_ise_04_generational_craftsmen',
    worldScope: 'isekai', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'ORGANIZATION',
    titleTh: 'ตระกูลช่างฝีมือข้ามรุ่น',
    summaryTh: 'โรงตีเหล็ก โรงจารึกรูน และงานประดิษฐ์เวทมนตร์ที่ส่งต่อแบบแปลน เครื่องมือ และจรรยาบรรณงานช่างจากรุ่นสู่รุ่น',
    minAgeMonths: 216, maxAgeMonths: 1200, entryRequirements: ['world_isekai'],
    approaches: ['master_blueprint', 'rune_innovation', 'guild_standards'],
    approachLabelsTh: ['อนุรักษ์แบบแปลนและมาตรฐานงานฝีมือ', 'ทดลองโลหะผสมและจารึกรูนรุ่นใหม่', 'ร่วมสร้างมาตรฐานคุณภาพกับกิลด์ช่าง'],
    resolutions: ['RENOWNED_WORKSHOP', 'INNOVATIVE_FORGE', 'ARTISAN_COOPERATIVE'],
    stageLabelsTh: ['เริ่มต้นโรงช่างขนาดเล็กด้วยฝีมือจริง', 'สร้างอุปกรณ์ต้นแบบที่เชื่อถือได้', 'ฝึกศิษย์และลูกหลานที่สนใจงานช่าง', 'ส่งต่อเครื่องมือและสัญญาการผลิต', 'พัฒนาเทคนิคใหม่ตามยุคสมัย', 'ชื่อเสียงงานช่างฝีมือที่คงอยู่หลายรุ่น'],
    terminationConditions: ['craft_house_resolved'],
  },
  {
    id: 'arc_dyn_ise_05_merchant_network',
    worldScope: 'isekai', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'ORGANIZATION',
    titleTh: 'การพัฒนาเครือข่ายพ่อค้า',
    summaryTh: 'การเชื่อมโยงเส้นทางคาราวาน คลังสินค้า และสายสาขาในหลายหัวเมืองให้กลายเป็นเครือข่ายการค้าที่โปร่งใส',
    minAgeMonths: 240, maxAgeMonths: 1200, entryRequirements: ['world_isekai'],
    approaches: ['multi_city_routes', 'fair_contracts', 'branch_warehouses'],
    approachLabelsTh: ['เปิดเส้นทางการค้าระหว่างภูมิภาคอย่างปลอดภัย', 'รักษาคำสัญญาและคุณภาพสินค้าทุกเที่ยว', 'ร่วมมือกับสายสาขาต่างเมืองดูแลคลังสินค้า'],
    resolutions: ['CONTINENTAL_NETWORK', 'REGIONAL_GUILD_PARTNER', 'CONSOLIDATED_TRADE'],
    stageLabelsTh: ['สำรวจอุปสงค์และราคาสินค้าระหว่างเมือง', 'จัดตั้งขบวนคาราวานและสัญญาขนส่ง', 'ขยายจุดพักสินค้าและคู่ค้าระยะยาว', 'ปรับตัวต่อความผันผวนของเศรษฐกิจอาณาจักร', 'ส่งมอบโครงข่ายคู่ค้าให้รุ่นถัดไป', 'เครือข่ายพาณิชย์ข้ามรุ่นที่มั่นคง'],
    terminationConditions: ['merchant_network_resolved'],
  },
  {
    id: 'arc_dyn_ise_06_discovering_ancestor_tome',
    worldScope: 'isekai', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'การค้นพบตำราของบรรพบุรุษ',
    summaryTh: 'ลูกหลานค้นพบบันทึกหรือตำราที่บรรพบุรุษเคยเขียนไว้จริงในคลังตระกูล และใช้ความพยายามศึกษาจนเข้าใจความหมายแท้จริง',
    minAgeMonths: 168, maxAgeMonths: 1200, entryRequirements: ['world_isekai', 'ancestral_knowledge_exists'],
    approaches: ['decipher_notes', 'consult_elders', 'verify_experiment'],
    approachLabelsTh: ['ค่อย ๆ แกะความหมายและบันทึกการทดลองเดิม', 'สอบถามผู้รู้หรือสถาบันที่เคยร่วมงานกับบรรพบุรุษ', 'ทดสอบสมมติฐานอย่างปลอดภัยทีละขั้น'],
    resolutions: ['TOME_MASTERED_HONESTLY', 'HISTORICAL_INSIGHT', 'SAFE_ARCHIVE'],
    stageLabelsTh: ['พบตำราที่อ้างอิง Origin Record ของบรรพบุรุษ', 'ตรวจสอบสิทธิ์เข้าถึงและสภาพเอกสาร', 'ใช้เวลาศึกษาและสะสมความเข้าใจจริง', 'ทดสอบความเข้ากันได้กับความสามารถของตน', 'นำความรู้ไปประยุกต์ในชีวิตจริง', 'เชื่อมต่อสติปัญญาข้ามกาลเวลา'],
    terminationConditions: ['tome_discovery_resolved'],
  },
  {
    id: 'arc_dyn_ise_07_arcane_weapon_inheritance',
    worldScope: 'isekai', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'การสืบทอดศาสตราเวท',
    summaryTh: 'การส่งต่ออุปกรณ์หรือศาสตราเวทที่มี Item Instance จริง ซ่อมบำรุงตามสภาพ และปรับปรุงพลังผ่านระบบ Research/Crafting เท่านั้น',
    minAgeMonths: 192, maxAgeMonths: 1200, entryRequirements: ['world_isekai', 'heirloom_exists'],
    approaches: ['maintain_condition', 'craft_upgrade', 'museum_display'],
    approachLabelsTh: ['ซ่อมบำรุงและเก็บรักษาสภาพอุปกรณ์อย่างดี', 'วิจัยและปรับปรุงอุปกรณ์ผ่านระบบ Crafting จริง', 'จัดแสดงเป็นมรดกประวัติศาสตร์ของตระกูล'],
    resolutions: ['CRAFTED_LEGACY_RELIC', 'PRESERVED_HEIRLOOM', 'PASSED_TO_NEXT_GEN'],
    stageLabelsTh: ['ตรวจสอบประวัติผู้สร้างและเจ้าของเดิม', 'ตรวจสภาพความเสียหายจากการใช้งานจริง', 'เลือกระหว่างใช้งาน ซ่อมบำรุง หรือเก็บรักษา', 'ร่วมมือกับช่างเวทหากต้องการปรับปรุง', 'บันทึกเหตุการณ์ใหม่ลงประวัติสิ่งของ', 'ศาสตราเวทยังคงมีเพียงชิ้นเดียวไม่ซ้ำซ้อน'],
    terminationConditions: ['arcane_relic_arc_resolved'],
  },
  {
    id: 'arc_dyn_ise_08_divergent_isekai_path',
    worldScope: 'isekai', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'ลูกหลานผู้เลือกเส้นทางต่างจากตระกูล',
    summaryTh: 'ในตระกูลนักเวทหรือช่างฝีมือ ลูกหลานคนหนึ่งเลือกเป็นแพทย์ พ่อค้า หรือนักสำรวจอย่างอิสระ และพิสูจน์คุณค่าในเส้นทางของตนเอง',
    minAgeMonths: 192, maxAgeMonths: 1200, entryRequirements: ['world_isekai', 'descendant_exists'],
    approaches: ['pursue_calling', 'bridge_disciplines', 'family_reconciliation'],
    approachLabelsTh: ['เดินตามความถนัดและเป้าหมายชีวิตของตนเอง', 'เชื่อมโยงอาชีพใหม่กับเครือข่ายความรู้ของตระกูล', 'พูดคุยสร้างความเข้าใจกับญาติผู้ใหญ่'],
    resolutions: ['CROSS_DISCIPLINE_SUCCESS', 'INDEPENDENT_RESPECT', 'NEW_FAMILY_BRANCH'],
    stageLabelsTh: ['ตระหนักว่าความฝันตนต่างจากสายหลักของตระกูล', 'ฝึกฝนทักษะในสายอาชีพใหม่ด้วยตนเอง', 'รับมือความคาดหวังของครอบครัวอย่างสุภาพ', 'สร้างผลงานจริงในสายงานที่เลือก', 'ได้รับความเคารพในฐานะปัจเจกบุคคล', 'ตระกูลเปิดกว้างรับความหลากหลายมากขึ้น'],
    terminationConditions: ['divergent_isekai_resolved'],
  },
  {
    id: 'arc_dyn_ise_09_inter_branch_cooperation',
    worldScope: 'isekai', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'ความร่วมมือระหว่างสายสาขา',
    summaryTh: 'สายสาขาที่กระจายอยู่ในหลายหัวเมืองร่วมมือกันในโครงการความรู้ การค้า หรือการช่วยเหลือยามวิกฤต',
    minAgeMonths: 240, maxAgeMonths: 1200, entryRequirements: ['world_isekai', 'multiple_branches_exist'],
    approaches: ['joint_project', 'knowledge_exchange', 'mutual_relief'],
    approachLabelsTh: ['ร่วมลงทุนในโครงการขนาดใหญ่ที่เกิดประโยชน์ร่วมกัน', 'แลกเปลี่ยนตำราและศิษย์ระหว่างสายสาขา', 'ส่งความช่วยเหลือเมื่อสาขาหนึ่งประสบปัญหา'],
    resolutions: ['UNITED_NETWORK', 'FEDERAL_BRANCHES', 'PROJECT_PARTNERSHIP'],
    stageLabelsTh: ['ติดต่อสื่อสารระหว่างผู้แทนสายสาขา', 'ค้นหาเป้าหมายร่วมที่สอดคล้องผลประโยชน์จริง', 'แบ่งภาระทรัพยากรอย่างเป็นธรรม', 'ดำเนินโครงการข้ามภูมิภาค', 'บันทึกผลลัพธ์ร่วมในจดหมายเหตุตระกูล', 'เครือข่ายสายสาขาเข้มแข็งโดยไม่เสียอิสระ'],
    terminationConditions: ['inter_branch_resolved'],
  },
  {
    id: 'arc_dyn_ise_10_saving_fading_art',
    worldScope: 'isekai', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'การรักษาศาสตร์ที่กำลังสูญหาย',
    summaryTh: 'เมื่อยุคสมัยเปลี่ยนไป ศาสตร์เวทหรือหัตถกรรมดั้งเดิมเสี่ยงสูญหาย สมาชิกตระกูลจึงเร่งบันทึก ปรับตัว และอนุรักษ์ความรู้ไว้',
    minAgeMonths: 240, maxAgeMonths: 1200, entryRequirements: ['world_isekai'],
    approaches: ['archival_copy', 'modern_adaptation', 'public_teaching'],
    approachLabelsTh: ['คัดลอกและอนุรักษ์ตำราต้นฉบับในหอสมุดปลอดภัย', 'ปรับประยุกต์ศาสตร์เก่าให้ใช้ได้กับยุคสมัยใหม่', 'เปิดสอนแก่ผู้สนใจภายนอกเพื่อให้ศาสตร์อยู่รอด'],
    resolutions: ['ART_PRESERVED', 'MODERNIZED_CRAFT', 'HISTORICAL_RECORD_SAVED'],
    stageLabelsTh: ['พบสัญญาณว่าศาสตร์เดิมมีผู้สืบสานเหลือน้อย', 'รวบรวมตำราและเครื่องมือที่กระจัดกระจาย', 'ตรวจสอบความถูกต้องขององค์ความรู้จริง', 'หาผู้สนใจและสถานที่เก็บรักษาถาวร', 'บันทึกผลงานและบทเรียนให้คนรุ่นหลัง', 'ศาสตร์ล้ำค่าไม่สูญหายไปตามกาลเวลา'],
    terminationConditions: ['fading_art_resolved'],
  },
  {
    id: 'arc_dyn_ise_11_magic_institution_legacy',
    worldScope: 'isekai', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'ORGANIZATION',
    titleTh: 'มรดกแห่งสถาบันเวทมนตร์',
    summaryTh: 'ความสัมพันธ์ระยะยาวระหว่างตระกูลกับสถาบันเวทมนตร์ ตั้งแต่การสนับสนุนทุนการศึกษา การวิจัยร่วม จนถึงศิษย์ที่เปลี่ยนประวัติศาสตร์',
    minAgeMonths: 240, maxAgeMonths: 1200, entryRequirements: ['world_isekai'],
    approaches: ['endowment_support', 'joint_research', 'ethical_governance'],
    approachLabelsTh: ['สนับสนุนทุนการศึกษาและห้องสมุดสถาบัน', 'ร่วมทำโครงการวิจัยกับนักวิชาการรุ่นใหม่', 'ยึดมั่นความเป็นกลางและคุณภาพวิชาการ'],
    resolutions: ['ENDURING_INSTITUTION', 'RESEARCH_BREAKTHROUGH', 'CIVIC_HONOR'],
    stageLabelsTh: ['เริ่มต้นความร่วมมือกับสถาบันเวทมนตร์', 'มีส่วนร่วมพัฒนาหลักสูตรหรือสิ่งอำนวยความสะดวก', 'นักเรียนรุ่นใหม่เติบโตและสร้างงานวิจัยจริง', 'ตระกูลรุ่นถัดมาเห็นผลลัพธ์ของเมล็ดพันธุ์เดิม', 'ปรับบทบาทการสนับสนุนตามยุคสมัย', 'สถาบันกลายเป็นมรดกสาธารณะที่ยั่งยืน'],
    terminationConditions: ['magic_institution_resolved'],
  },
  {
    id: 'arc_dyn_ise_12_dynasty_through_kingdom_change',
    worldScope: 'isekai', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'WORLD',
    titleTh: 'ตระกูลผ่านการเปลี่ยนแปลงของอาณาจักร',
    summaryTh: 'เมื่ออารยธรรมเวทเปลี่ยนผ่านยุค เศรษฐกิจและการเมืองเปลี่ยนแปลง สายตระกูลปรับตัวและบันทึกประวัติศาสตร์เคียงข้างโลก',
    minAgeMonths: 240, maxAgeMonths: 1200, entryRequirements: ['world_isekai'],
    approaches: ['adapt_technology', 'civic_stability', 'chronicler_role'],
    approachLabelsTh: ['ปรับกิจการและทักษะให้ทันเทคโนโลยีเวทยุคใหม่', 'ร่วมรักษาเสถียรภาพของชุมชนในยามเปลี่ยนผ่าน', 'บันทึกข้อเท็จจริงทางประวัติศาสตร์ของยุคสมัย'],
    resolutions: ['ERA_ADAPTED_DYNASTY', 'RESILIENT_COMMUNITY', 'WITNESS_OF_HISTORY'],
    stageLabelsTh: ['รับรู้สัญญาณการเปลี่ยนยุคของอาณาจักร', 'ประเมินผลกระทบต่ออาชีพและทรัพย์สินจริง', 'ตัดสินใจปรับตัวหรือคงแนวทางเดิม', 'ร่วมผ่านช่วงการเปลี่ยนแปลงทางเศรษฐกิจสังคม', 'ส่งต่อบทเรียนให้ลูกหลานในยุคใหม่', 'สายตระกูลก้าวผ่านประวัติศาสตร์อย่างสง่างาม'],
    terminationConditions: ['kingdom_change_resolved'],
  },

  // =========================================================================
  // HUNTER — 12 ARCS (Exact Section 39 titles)
  // =========================================================================
  {
    id: 'arc_dyn_hun_01_before_after_first_gate',
    worldScope: 'hunter', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'WORLD',
    titleTh: 'ครอบครัวก่อนและหลัง First Gate',
    summaryTh: 'ชีวิตครอบครัวธรรมดาที่ต้องปรับตัวครั้งใหญ่เมื่อเกิดเหตุการณ์ First Gate เพียงครั้งเดียวในประวัติศาสตร์โลก',
    minAgeMonths: 144, maxAgeMonths: 1080, entryRequirements: ['world_hunter'],
    approaches: ['protect_household', 'adapt_new_economy', 'document_transition'],
    approachLabelsTh: ['ดูแลความปลอดภัยและที่อยู่อาศัยของครอบครัว', 'ปรับทักษะและอาชีพให้เข้ากับโลกยุคเกต', 'บันทึกประสบการณ์จริงจากยุคก่อนสู่ยุคหลังเกต'],
    resolutions: ['RESILIENT_TRANSITION', 'NEW_ERA_PIONEER', 'COMMUNITY_ANCHOR'],
    stageLabelsTh: ['ชีวิตปกติในโลกสมัยใหม่ก่อน First Gate', 'รับรู้เหตุการณ์ First Gate และการเปลี่ยนแปลงของสังคม', 'ประเมินสถานะการตื่นพลังหรือเส้นทางปกติของสมาชิก', 'วางแผนอาชีพและการเงินในยุคใหม่', 'เล่าประสบการณ์จริงให้คนรุ่นหลังที่เกิดหลังเกต', 'ครอบครัวผ่านรอยต่อประวัติศาสตร์โลก'],
    terminationConditions: ['first_gate_family_arc_resolved'],
  },
  {
    id: 'arc_dyn_hun_02_non_awakened_ancestor',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'บรรพบุรุษผู้ไม่ตื่นพลัง',
    summaryTh: 'เรื่องราวของบรรพบุรุษผู้ไม่ตื่นพลังที่สร้างคุณค่ามหาศาลผ่านวิทยาศาสตร์ การแพทย์ วิศวกรรม หรือธุรกิจ และทิ้งมรดกให้คนรุ่นหลัง',
    minAgeMonths: 192, maxAgeMonths: 1080, entryRequirements: ['world_hunter'],
    approaches: ['scientific_excellence', 'enterprise_building', 'education_legacy'],
    approachLabelsTh: ['ทุ่มเทความเชี่ยวชาญด้านวิทยาศาสตร์และเทคโนโลยี', 'สร้างกิจการและงานที่มั่นคงให้สังคม', 'วางรากฐานการศึกษาให้ลูกหลานทุกเส้นทาง'],
    resolutions: ['NON_AWAKENED_TITAN', 'RESPECTED_SCHOLAR', 'QUIET_BUILDER'],
    stageLabelsTh: ['ยอมรับผลการประเมินว่าไม่ตื่นพลังอย่างมั่นคง', 'เลือกสายอาชีพที่สร้างคุณค่าจริงในยุคเกต', 'พัฒนาความเชี่ยวชาญและเครือข่ายวิชาชีพ', 'สร้างผลงานหรือสถาบันที่พิสูจน์คุณค่า', 'ลูกหลานได้รับโอกาสเรียนรู้จากรากฐานจริง', 'มรดกอันน่าภาคภูมิใจโดยไม่จำเป็นต้องมีพลังพิเศษ'],
    terminationConditions: ['non_awakened_legacy_resolved'],
  },
  {
    id: 'arc_dyn_hun_03_dimensional_research_family',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'ตระกูลนักวิจัยพลังต่างมิติ',
    summaryTh: 'สายตระกูลที่สะสมข้อมูลฟิสิกส์ต่างมิติ เซ็นเซอร์เกต และสิทธิบัตรวิทยาศาสตร์ข้ามรุ่นผ่านโครงการวิจัยจริง',
    minAgeMonths: 216, maxAgeMonths: 1080, entryRequirements: ['world_hunter'],
    approaches: ['sensor_research', 'open_science', 'patent_stewardship'],
    approachLabelsTh: ['พัฒนาเครื่องมือตรวจวัดเสถียรภาพเกต', 'ตีพิมพ์ผลงานร่วมกับมหาวิทยาลัยและสถาบัน', 'จดทะเบียนสิทธิบัตรและบริหารสิทธิ์อย่างโปร่งใส'],
    resolutions: ['RESEARCH_DYNASTY', 'BREAKTHROUGH_DISCOVERY', 'ACADEMIC_NETWORK'],
    stageLabelsTh: ['เริ่มต้นเก็บข้อมูลและสมมติฐานวิจัย', 'จัดหาทุนและห้องปฏิบัติการจริง', 'เผชิญข้อจำกัดทางเทคนิคและบันทึกบทเรียน', 'ส่งต่อฐานข้อมูลให้คนรุ่นถัดไปสานต่อ', 'ผลักดันเทคโนโลยีสู่การใช้งานจริงในสังคม', 'วิทยาศาสตร์ต่างมิติก้าวหน้าด้วยความเพียรข้ามรุ่น'],
    terminationConditions: ['dimensional_research_resolved'],
  },
  {
    id: 'arc_dyn_hun_04_hunter_gear_company',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'DYNASTY', defaultScope: 'ORGANIZATION',
    titleTh: 'การส่งต่อบริษัทอุปกรณ์ Hunter',
    summaryTh: 'การสร้างและสืบทอดบริษัทผลิตชุดป้องกันและอุปกรณ์แร่มิติ โดยรักษาพนักงาน ผู้บริหาร และมาตรฐานความปลอดภัยข้ามรุ่น',
    minAgeMonths: 240, maxAgeMonths: 1080, entryRequirements: ['world_hunter'],
    approaches: ['quality_certification', 'corporate_governance', 'next_gen_choice'],
    approachLabelsTh: ['ยึดมาตรฐานความปลอดภัยของอุปกรณ์ทุกชิ้น', 'วางโครงสร้างผู้บริหารมืออาชีพและบอร์ดชัดเจน', 'เปิดเสรีให้ลูกหลานเลือกถือหุ้นหรือเข้าบริหาร'],
    resolutions: ['INDUSTRY_LEADER', 'STEADY_MANUFACTURER', 'SUCCESSFUL_EXIT'],
    stageLabelsTh: ['ก่อตั้งโรงผลิตอุปกรณ์ต้นแบบจากแร่มิติ', 'สร้างฐานลูกค้ากิลด์และสมาคมฮันเตอร์', 'จัดการห่วงโซ่อุปทานและสินเชื่ออย่างรอบคอบ', 'วางแผนโอนหุ้นและผู้จัดการในพินัยกรรม', 'ผ่านช่วงเปลี่ยนผ่านผู้ก่อตั้งโดยไม่สะดุด', 'บริษัทอุปกรณ์ฮันเตอร์เติบโตข้ามยุค'],
    terminationConditions: ['hunter_gear_company_resolved'],
  },
  {
    id: 'arc_dyn_hun_05_pioneer_hunter_descendants',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'ลูกหลานของ Hunter รุ่นบุกเบิก',
    summaryTh: 'ลูกหลานของฮันเตอร์รุ่นแรกที่เติบโตใต้เงาชื่อเสียงตระกูล แต่ต้องพิสูจน์ตนเองด้วยความสามารถจริงโดยไม่ได้รับ Rank หรือพลังฟรี',
    minAgeMonths: 168, maxAgeMonths: 1080, entryRequirements: ['world_hunter', 'descendant_exists'],
    approaches: ['earn_own_rank', 'forge_own_identity', 'honor_and_evolve'],
    approachLabelsTh: ['ฝึกฝนและสอบใบอนุญาตด้วยฝีมือตนเองตั้งแต่ต้น', 'สร้างตัวตนและอาชีพที่แตกต่างจากบรรพบุรุษ', 'นำบทเรียนของรุ่นบุกเบิกมาปรับใช้ในยุคใหม่'],
    resolutions: ['SELF_MADE_SUCCESSOR', 'NEW_ERA_EXPERT', 'BALANCED_HERITAGE'],
    stageLabelsTh: ['เติบโตพร้อมเรื่องเล่าของบรรพบุรุษรุ่นบุกเบิก', 'รับรู้ว่าชื่อเสียงตระกูลไม่แทนคุณสมบัติจริง', 'ผ่านการประเมินวัยและเลือกเส้นทางของตนเอง', 'พิสูจน์ความสามารถผ่านภารกิจหรือผลงานจริง', 'แยกชื่อเสียงส่วนตัวออกจากชื่อเสียงตระกูล', 'ก้าวเดินอย่างภาคภูมิด้วยตัวตนของตนเอง'],
    terminationConditions: ['pioneer_descendant_resolved'],
  },
  {
    id: 'arc_dyn_hun_06_training_institute_building',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'DYNASTY', defaultScope: 'ORGANIZATION',
    titleTh: 'การสร้างสถาบันฝึกอบรม',
    summaryTh: 'การก่อตั้งศูนย์ฝึกอบรมยุทธวิธี ความปลอดภัย และการช่วยเหลือผู้ประสบภัย ที่เปิดรับทั้งผู้ตื่นพลังและพลเรือน',
    minAgeMonths: 240, maxAgeMonths: 1080, entryRequirements: ['world_hunter'],
    approaches: ['safety_curriculum', 'association_accreditation', 'scholarship_slots'],
    approachLabelsTh: ['เน้นหลักสูตรความปลอดภัยและการทำงานเป็นทีม', 'ขอรับรองหลักสูตรจากสมาคมและเมือง', 'จัดสรรทุนฝึกอบรมแก่เยาวชนที่ขาดแคลน'],
    resolutions: ['ACCREDITED_INSTITUTE', 'COMMUNITY_TRAINING_HUB', 'MERGED_ACADEMY'],
    stageLabelsTh: ['ออกแบบหลักสูตรจากประสบการณ์ภาคสนามจริง', 'จัดหาอาคารฝึกและครูผู้สอนที่มีวุฒิ', 'เปิดรับผู้เข้าอบรมรุ่นแรก', 'ติดตามผลการลดอุบัติเหตุของศิษย์เก่า', 'วางระบบกรรมการบริหารสถาบันระยะยาว', 'สถาบันฝึกอบรมเป็นเสาหลักความปลอดภัยของเมือง'],
    terminationConditions: ['training_institute_resolved'],
  },
  {
    id: 'arc_dyn_hun_07_technological_legacy',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'DYNASTY', defaultScope: 'WORLD',
    titleTh: 'มรดกทางเทคโนโลยี',
    summaryTh: 'สิ่งประดิษฐ์หรือเทคโนโลยีที่บรรพบุรุษมีส่วนพัฒนาถูกนำไปผลิต ปรับปรุง แทนที่ หรือจัดแสดงในรุ่นต่อ ๆ มาตามความจริงของโลก',
    minAgeMonths: 240, maxAgeMonths: 1080, entryRequirements: ['world_hunter'],
    approaches: ['iterate_next_gen', 'license_broadly', 'preserve_prototype'],
    approachLabelsTh: ['ต่อยอดเทคโนโลยีเดิมให้ทันยุคสมัยใหม่', 'เปิดสิทธิ์ใช้งานผ่านสัญญาอนุญาตที่เป็นธรรม', 'เก็บรักษาต้นแบบรุ่นแรกไว้ในพิพิธภัณฑ์'],
    resolutions: ['WIDESPREAD_ADOPTION', 'EVOLVED_PLATFORM', 'HISTORICAL_MILESTONE'],
    stageLabelsTh: ['พัฒนาต้นแบบเทคโนโลยีในรุ่นผู้บุกเบิก', 'เข้าสู่กระบวนการผลิตและการใช้งานในตลาดจริง', 'เผชิญการแข่งขันและเทคโนโลยีใหม่ในยุคถัดมา', 'ลูกหลานประเมินสถานะปัจจุบันของเทคโนโลยีเดิม', 'ตัดสินใจพัฒนาต่อหรือเปลี่ยนผ่านสู่ศาสตร์ใหม่', 'ร่องรอยเทคโนโลยีบันทึกอยู่ในประวัติอารยธรรม'],
    terminationConditions: ['tech_legacy_resolved'],
  },
  {
    id: 'arc_dyn_hun_08_cross_era_entrepreneurs',
    worldScope: 'hunter', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'ORGANIZATION',
    titleTh: 'ตระกูลผู้ประกอบการข้ามยุค',
    summaryTh: 'สายตระกูลนักธุรกิจที่ปรับโมเดลกิจการตั้งแต่ยุคเศรษฐกิจสมัยใหม่ ยุคเกต ไปจนถึงยุคอุตสาหกรรมพลังงานต่างมิติ',
    minAgeMonths: 240, maxAgeMonths: 1080, entryRequirements: ['world_hunter'],
    approaches: ['diversify_holdings', 'prudent_finance', 'professional_boards'],
    approachLabelsTh: ['กระจายการลงทุนข้ามอุตสาหกรรมตามข้อมูลตลาดจริง', 'บริหารหนี้และประกันความเสี่ยงอย่างมีวินัย', 'ใช้ระบบธรรมาภิบาลบริษัทที่ตรวจสอบได้'],
    resolutions: ['MULTI_ERA_GROUP', 'FOCUSED_SPECIALIST', 'GRACEFUL_TRANSITION'],
    stageLabelsTh: ['สร้างกิจการแรกในบริบทเศรษฐกิจของรุ่นตน', 'ปรับกลยุทธ์เมื่อวัฏจักรเศรษฐกิจเปลี่ยน', 'จัดการผลกระทบจากวิกฤตหรือการเปลี่ยนแปลงตลาด', 'ส่งต่อหุ้นและโครงสร้างบริหารอย่างถูกต้อง', 'คนรุ่นใหม่ขยายสู่ภาคเศรษฐกิจยุคถัดไป', 'ความเป็นผู้ประกอบการที่ยืนหยัดหลายชั่วอายุคน'],
    terminationConditions: ['entrepreneur_era_resolved'],
  },
  {
    id: 'arc_dyn_hun_09_power_to_knowledge_shift',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'การเปลี่ยนผ่านจากพลังสู่ความรู้',
    summaryTh: 'จากรุ่นแรกที่อาศัยการลงดันเจี้ยนและพลังส่วนตัว สู่รุ่นหลังที่แปลงประสบการณ์เป็นตำรา วิจัย และสถาบันที่ยั่งยืนกว่าแรงกาย',
    minAgeMonths: 240, maxAgeMonths: 1080, entryRequirements: ['world_hunter'],
    approaches: ['write_field_manual', 'fund_research_lab', 'mentor_new_generation'],
    approachLabelsTh: ['ถอดบทเรียนภาคสนามเป็นคู่มือวิชาการ', 'นำทุนสะสมสนับสนุนห้องทดลองและการศึกษา', 'ผันตัวเป็นที่ปรึกษาและอาจารย์หลังเกษียณ'],
    resolutions: ['KNOWLEDGE_TRANSFORMATION', 'HYBRID_LEGACY', 'ACADEMIC_FOUNDATION'],
    stageLabelsTh: ['ตระหนักถึงข้อจำกัดของวัยและพลังส่วนบุคคล', 'เริ่มบันทึกข้อมูลและบทเรียนภาคสนามอย่างเป็นระบบ', 'เชื่อมต่อประสบการณ์ฮันเตอร์กับนักวิทยาศาสตร์', 'เปิดโอกาสให้ลูกหลานสานต่อด้านความรู้', 'องค์ความรู้ถูกนำไปใช้กว้างกว่าตัวบุคคล', 'พลังชั่วคราวแปรเปลี่ยนเป็นความรู้ถาวร'],
    terminationConditions: ['power_to_knowledge_resolved'],
  },
  {
    id: 'arc_dyn_hun_10_post_crisis_business_recovery',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'DYNASTY', defaultScope: 'ORGANIZATION',
    titleTh: 'การฟื้นฟูกิจการหลังวิกฤต',
    summaryTh: 'เมื่อกิจการครอบครัวได้รับผลกระทบจากวิกฤตเกตหรือเศรษฐกิจถดถอยจริง สมาชิกรุ่นหลังร่วมกันปรับแผนและฟื้นฟูด้วยทรัพยากรจริง',
    minAgeMonths: 240, maxAgeMonths: 1080, entryRequirements: ['world_hunter'],
    approaches: ['transparent_restructure', 'new_product_line', 'strategic_alliance'],
    approachLabelsTh: ['ปรับโครงสร้างหนี้และรักษาพนักงานหลักเท่าที่ทำได้', 'พัฒนาสินค้าและบริการใหม่ที่ตรงความต้องการตลาด', 'จับมือพันธมิตรทางธุรกิจอย่างเป็นธรรม'],
    resolutions: ['RESILIENT_RECOVERY', 'PIVOTED_ENTERPRISE', 'ORDERLY_WIND_DOWN'],
    stageLabelsTh: ['ประเมินความเสียหายจริงหลังวิกฤต', 'ระงับการขาดทุนและจัดลำดับภาระผูกพัน', 'ระดมความคิดและทักษะของทีมบริหาร', 'เปิดตัวแผนฟื้นฟูที่ตรวจสอบได้จริง', 'ค่อย ๆ เรียกคืนความเชื่อมั่นจากคู่ค้า', 'กิจการผ่านพ้นวิกฤตด้วยความพยายามจริง'],
    terminationConditions: ['post_crisis_recovery_resolved'],
  },
  {
    id: 'arc_dyn_hun_11_multi_gen_research_work',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'ผลงานวิจัยที่พัฒนาต่อหลายรุ่น',
    summaryTh: 'โครงการวิจัยขนาดใหญ่ที่ต้องอาศัยการทดลอง การล้มเหลว และการส่งมอบข้อมูลต่อเนื่องข้าม 2-3 รุ่นจนบรรลุผลสำเร็จจริง',
    minAgeMonths: 216, maxAgeMonths: 1080, entryRequirements: ['world_hunter'],
    approaches: ['rigorous_logs', 'inter_gen_handover', 'collaborative_lab'],
    approachLabelsTh: ['บันทึกผลการทดลองทั้งที่สำเร็จและล้มเหลวอย่างละเอียด', 'ส่งมอบโครงการวิจัยให้ผู้ดูแลรุ่นถัดไปอย่างถูกต้อง', 'เปิดความร่วมมือกับนักวิจัยภายนอก'],
    resolutions: ['LANDMARK_DISCOVERY', 'VALUABLE_LIMITATION_FOUND', 'ONGOING_SCIENCE'],
    stageLabelsTh: ['ตั้งคำถามวิจัยและสร้างชุดข้อมูลแรก', 'บันทึกอุปสรรคและสมมติฐานที่ตกไป', 'ส่งต่อบันทึกและอุปกรณ์สู่รุ่นถัดไป', 'รุ่นใหม่นำเทคโนโลยีที่ทันสมัยกว่ามาต่อยอด', 'ผ่านการตรวจสอบซ้ำจากสถาบันวิชาการ', 'ผลงานวิจัยหลายรุ่นสร้างประโยชน์ให้โลกจริง'],
    terminationConditions: ['multi_gen_research_resolved'],
  },
  {
    id: 'arc_dyn_hun_12_future_civilization_legacy',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'DYNASTY', defaultScope: 'WORLD',
    titleTh: 'มรดกของครอบครัวในอารยธรรมอนาคต',
    summaryTh: 'หลังจากผ่านไปหลายชั่วอายุคน โลกพัฒนาสู่ยุคพลังงานต่างมิติขั้นสูง และสายตระกูลมองเห็นรอยเท้าประวัติศาสตร์ที่แท้จริงของบรรพบุรุษ',
    minAgeMonths: 240, maxAgeMonths: 1080, entryRequirements: ['world_hunter'],
    approaches: ['civic_stewardship', 'archive_reflection', 'next_century_vision'],
    approachLabelsTh: ['สานต่อบทบาทพลเมืองที่มีความรับผิดชอบในยุคใหม่', 'ทบทวนหลักฐานประวัติศาสตร์ของบรรพบุรุษทุกชั่วอายุคน', 'วางแนวทางที่เปิดกว้างสำหรับศตวรรษถัดไป'],
    resolutions: ['CIVILIZATION_CONTRIBUTOR', 'LIVING_HISTORY', 'PEACEFUL_FUTURE'],
    stageLabelsTh: ['สังเกตความเปลี่ยนแปลงของโครงสร้างพื้นฐานและเมือง', 'เชื่อมโยงผลงานในอดีตกับชีวิตประจำวันปัจจุบัน', 'ร่วมโครงการพัฒนาสังคมและสิ่งแวดล้อมระยะยาว', 'แยกแยะเครดิตจริงของครอบครัวออกจากผลงานคนอื่น', 'บันทึกเรื่องราวของรุ่นปัจจุบันลงคลังประวัติศาสตร์', 'ประวัติศาสตร์ครอบครัวคงอยู่เคียงข้างอารยธรรม'],
    terminationConditions: ['future_civilization_resolved'],
  },
];

function buildDynastyStoryArcs36(): StoryArcTemplate2[] {
  return DYN_ARC_SEEDS_36.map((seed) => {
    const stageNames: StoryArcStateDef['stage'][] = [
      'INTRODUCTION',
      'DEVELOPMENT',
      'OBSTACLE',
      'TURNING_POINT',
      'RESOLUTION',
      'AFTERMATH',
    ];
    const states: StoryArcStateDef[] = stageNames.map((stage, idx) => ({
      stateId: `${seed.id}_s${idx + 1}`,
      stage,
      labelTh: seed.stageLabelsTh[idx] || seed.titleTh,
      descriptionTh: seed.stageLabelsTh[idx] || seed.summaryTh,
      allowedTransitions:
        idx < stageNames.length - 1
          ? seed.approaches.map((approachId, aIdx) => ({
              toStateId: `${seed.id}_s${idx + 2}`,
              approachId,
              approachLabelTh: seed.approachLabelsTh[aIdx] || approachId,
              requiredCondition: idx === 0 ? seed.entryRequirements[0] || 'always' : `stage_${idx}`,
              outcomeTag: seed.resolutions[aIdx % seed.resolutions.length] || 'RESOLVED',
            }))
          : [],
      isTerminal: idx === stageNames.length - 1,
      resolutionType: idx === stageNames.length - 1 ? 'RESOLVED' : undefined,
    }));

    return {
      arcTemplateId: seed.id,
      titleTh: seed.titleTh,
      summaryTh: seed.summaryTh,
      worldScope: seed.worldScope,
      eraScope: seed.eraScope,
      horizon: seed.horizon,
      defaultScope: seed.defaultScope,
      minAgeMonths: seed.minAgeMonths,
      maxAgeMonths: seed.maxAgeMonths,
      entryRequirements: seed.entryRequirements,
      states,
      approaches: seed.approaches,
      resolutions: seed.resolutions,
      terminationConditions: seed.terminationConditions,
    };
  });
}

export const DYNASTY_STORY_ARCS_36: StoryArcTemplate2[] = buildDynastyStoryArcs36();

// =========================================================================
// 2. 240 DYNASTY STORYLET ARCHETYPES (80 COMMON + 80 ISEKAI + 80 HUNTER)
// =========================================================================

interface DynTheme {
  title: string;
  situation: string;
  stake: string;
  domain: string;
  minAge: number;
  maxAge: number;
  isPostGateHunter?: boolean;
}

const DYN_THEMES: Record<'common' | 'isekai' | 'hunter', DynTheme[]> = {
  common: [
    { title: 'การทบทวนจดหมายเหตุต้นตระกูล', situation: 'ญาติเปิดบันทึกเก่าที่ยืนยันได้จาก Origin Record เพื่อตรวจประวัติบรรพบุรุษ', stake: 'ความถูกต้องของประวัติครอบครัวและการเชื่อมโยงความทรงจำ', domain: 'dynasty', minAge: 144, maxAge: 1080 },
    { title: 'ข้อเสนอจัดตั้งสายสาขาต่างเมือง', situation: 'สมาชิกครอบครัวที่ย้ายถิ่นฐานจริงเสนอจดทะเบียนสายสาขาใหม่', stake: 'โครงสร้างเครือข่ายสายสาขาและความร่วมมือข้ามเมือง', domain: 'dynasty', minAge: 216, maxAge: 1080 },
    { title: 'การวางแผนพินัยกรรมอย่างโปร่งใส', situation: 'ช่วงเวลาทบทวนทรัพย์สินส่วนบุคคล แยกจากทรัพย์สินร่วม และกำหนดสิทธิ์ทายาท', stake: 'ลดข้อพิพาทและรักษาความเป็นธรรมทางบัญชีมรดก', domain: 'economy', minAge: 240, maxAge: 1080 },
    { title: 'การดูแลบ้านประจำตระกูล', situation: 'บ้านประจำตระกูลถึงรอบตรวจสอบโครงสร้างและงบซ่อมบำรุงประจำปี', stake: 'สภาพความมั่นคงของทรัพย์สินส่วนกลางและค่าใช้จ่ายจริง', domain: 'dynasty', minAge: 216, maxAge: 1080 },
    { title: 'การเปิดห้องสมุดครอบครัวให้คนรุ่นใหม่', situation: 'ลูกหลานขอสิทธิ์เข้าศึกษาตำราที่บรรพบุรุษบันทึกไว้จริง', stake: 'การส่งต่อองค์ความรู้ผ่านการเรียนรู้จริงโดยไม่แจก Mastery ฟรี', domain: 'knowledge', minAge: 144, maxAge: 1080 },
    { title: 'การเจรจาแบ่งหน้าที่ผู้จัดการกิจการครอบครัว', situation: 'ผู้ถือหุ้นในครอบครัวหารือการแต่งตั้งผู้จัดการมืออาชีพดูแลกิจการ', stake: 'ความต่อเนื่องของธุรกิจโดยไม่บังคับอาชีพของทายาท', domain: 'career', minAge: 240, maxAge: 1080 },
    { title: 'การบำรุงรักษาสิ่งของสำคัญประจำตระกูล', situation: 'ตรวจสภาพสิ่งของสำคัญที่มีประวัติเจ้าของจริงและพิจารณาการซ่อมบำรุง', stake: 'การอนุรักษ์ Heirloom ชิ้นเดียวไม่ทำซ้ำ', domain: 'dynasty', minAge: 168, maxAge: 1080 },
    { title: 'การสานต่อโครงการระยะยาวของบรรพบุรุษ', situation: 'โครงการหลายรุ่นที่เริ่มต้นไว้ต้องการผู้ดูแลและงบประมาณในขั้นถัดไป', stake: 'ความคืบหน้าของผลงานข้ามชั่วอายุคน', domain: 'civilization', minAge: 216, maxAge: 1080 },
    { title: 'การพบปะญาติต่างสาขาประจำฤดูกาล', situation: 'สมาชิกหลายสาขานัดแลกเปลี่ยนข่าวสารชีวิตและงานโดยสมัครใจ', stake: 'สายสัมพันธ์ระหว่างสาขาและประเพณีตระกูล', domain: 'relationship', minAge: 144, maxAge: 1080 },
    { title: 'การสนับสนุนทุนการศึกษาในสถาบันชุมชน', situation: 'สถาบันท้องถิ่นเชิญตระกูลร่วมสนับสนุนทุนแก่นักเรียนที่ขาดแคลน', stake: 'ชื่อเสียงด้านสาธารณประโยชน์และผลกระทบระยะยาวต่อภูมิภาค', domain: 'society', minAge: 240, maxAge: 1080 },
    { title: 'การเคารพเส้นทางอาชีพใหม่ของลูกหลาน', situation: 'ลูกหลานตัดสินใจเลือกอาชีพที่ต่างจากความถนัดเดิมของบรรพบุรุษ', stake: 'เสรีภาพส่วนบุคคลและความหลากหลายในสายตระกูล', domain: 'career', minAge: 192, maxAge: 1080 },
    { title: 'การตรวจสอบบัญชีทรัพย์สินส่วนกลาง', situation: 'คณะกรรมการครอบครัวตรวจสอบรายรับรายจ่ายกองทุนส่วนกลางประจำปี', stake: 'ความโปร่งใสและธรรมาภิบาลครอบครัว', domain: 'economy', minAge: 240, maxAge: 1080 },
    { title: 'การดูแลผู้เยาว์ภายใต้ผู้ปกครองตามกฎหมาย', situation: 'ทบทวนแผนการศึกษาและผู้ดูแลทรัพย์สินของสมาชิกที่ยังไม่บรรลุนิติภาวะ', stake: 'ความปลอดภัยและสิทธิ์ตามวัยของทายาทผู้เยาว์', domain: 'family', minAge: 144, maxAge: 1080 },
    { title: 'การพบปะมิตรเก่าของบรรพบุรุษ', situation: 'บุคคลที่ยังมีชีวิตและเคยร่วมงานกับบรรพบุรุษจำชื่อสกุลและทักทายด้วยไมตรี', stake: 'ความต่อเนื่องของเครือข่ายโดยไม่สืบทอดความรู้สึกส่วนตัวอัตโนมัติ', domain: 'relationship', minAge: 168, maxAge: 1080 },
    { title: 'การปรับโครงสร้างเมื่อกิจการครอบครัวชะลอตัว', situation: 'รายได้กิจการลดลงตามสภาพตลาดจริง ต้องตัดสินใจลดต้นทุนหรือปรับแนวทาง', stake: 'ความอยู่รอดและการฟื้นฟูด้วยทรัพยากรจริง', domain: 'economy', minAge: 240, maxAge: 1080 },
    { title: 'การบันทึกบทเรียนชีวิตลงหอจดหมายเหตุ', situation: 'รวบรวมเอกสารและข้อเท็จจริงสำคัญของรุ่นปัจจุบันไว้เป็นหลักฐานประวัติศาสตร์', stake: 'ความครบถ้วนของ Life Archive โดยไม่แต่งเติมเกินจริง', domain: 'dynasty', minAge: 300, maxAge: 1080 },
  ],
  isekai: [
    { title: 'การคัดลอกและอนุรักษ์คัมภีร์เวทประจำตระกูล', situation: 'ตำราเวทเก่าที่บรรพบุรุษเรียบเรียงต้องการการซ่อมแซมและคัดลอกรักษา', stake: 'ป้องกันองค์ความรู้เวทสูญหายตามกาลเวลา', domain: 'knowledge', minAge: 168, maxAge: 1200 },
    { title: 'การทดสอบความเข้ากันได้ของวิชาเวทบรรพบุรุษ', situation: 'ลูกหลานศึกษาโครงสร้างวงเวทจากตำราตระกูลเพื่อดูว่าเหมาะกับพรสวรรค์ของตนหรือไม่', stake: 'เรียนรู้วิชาอย่างปลอดภัยโดยไม่คัดลอก Power Instance ฟรี', domain: 'power', minAge: 168, maxAge: 1200 },
    { title: 'การซ่อมบำรุงศาสตราเวทประจำโรงช่าง', situation: 'อุปกรณ์เวทของตระกูลต้องการช่างฝีมือตรวจเช็กอักษรรูนและสภาพจริง', stake: 'รักษาประสิทธิภาพเดิมหรือพัฒนาผ่าน Crafting จริง', domain: 'craft', minAge: 192, maxAge: 1200 },
    { title: 'การเจรจาสิทธิ์คาราวานระหว่างหัวเมือง', situation: 'สายสาขาต่างเมืองเสนอเชื่อมเส้นทางสินค้าและคลังพักคาราวานร่วมกัน', stake: 'ขยายเครือข่ายการค้าข้ามภูมิภาคของตระกูล', domain: 'economy', minAge: 240, maxAge: 1200 },
    { title: 'การสนับสนุนหอสมุดสถาบันเวทมนตร์', situation: 'สถาบันเวทมนตร์ขออนุญาตแลกเปลี่ยนสำเนาตำราวิจัยกับคลังความรู้ครอบครัว', stake: 'การแพร่กระจายความรู้และชื่อเสียงทางวิชาการของตระกูล', domain: 'society', minAge: 216, maxAge: 1200 },
    { title: 'การประชุมสภาผู้อาวุโสเผ่าอายุยืน', situation: 'สมาชิกหลายชั่วอายุคนที่ยังมีชีวิตพร้อมกันหารือบทบาทและพื้นที่ของคนรุ่นใหม่', stake: 'สมดุลระหว่างประสบการณ์บรรพบุรุษกับอิสระของคนรุ่นหลัง', domain: 'dynasty', minAge: 216, maxAge: 1200 },
    { title: 'การบำรุงรักษาเรือนสมุนไพรเวท', situation: 'แปลงสมุนไพรที่บรรพบุรุษปลูกไว้ต้องดูแลดินและคัดเมล็ดพันธุ์ฤดูกาลใหม่', stake: 'ความต่อเนื่องของวัตถุดิบโอสถประจำบ้าน', domain: 'alchemy', minAge: 168, maxAge: 1200 },
    { title: 'การเปิดรับศิษย์ใหม่เข้าสำนักประจำตระกูล', situation: 'ผู้สมัครจากหลายภูมิภาคเดินทางมาขอเข้าเรียนตามหลักสูตรของสำนัก', stake: 'รักษามาตรฐานการสอนและสร้างเครือข่ายศิษย์ข้ามรุ่น', domain: 'career', minAge: 240, maxAge: 1200 },
    { title: 'การปรับโรงช่างรับยุคเวทอุตสาหกรรม', situation: 'เทคโนโลยีแกนมานาใหม่เข้าสู่ตลาด โรงช่างครอบครัวต้องตัดสินใจปรับกระบวนการผลิต', stake: 'ความสามารถแข่งขันในยุคสมัยที่เปลี่ยนไป', domain: 'civilization', minAge: 240, maxAge: 1200 },
    { title: 'การตรวจภาษีที่ดินและคฤหาสน์ประจำภูมิภาค', situation: 'เจ้าหน้าที่เมืองตรวจสอบเอกสารสิทธิ์ที่ดินและค่าบำรุงประจำปีของคฤหาสน์', stake: 'ความถูกต้องตามกฎหมายและบัญชีทรัพย์สินตระกูล', domain: 'economy', minAge: 240, maxAge: 1200 },
    { title: 'การสำรวจเส้นทางชายแดนตามแผนที่บรรพบุรุษ', situation: 'แผนที่เก่าของรุ่นก่อนระบุเส้นทางและแหล่งทรัพยากรที่สภาพภูมิประเทศอาจเปลี่ยนไปแล้ว', stake: 'ตรวจสอบข้อเท็จจริงภาคสนามและอัปเดตบันทึกตระกูล', domain: 'exploration', minAge: 216, maxAge: 1200 },
    { title: 'การบันทึกพิธีรับพรอายุ 12 ปีลงพงศาวดารครอบครัว', situation: 'หลังเยาวชนผ่านพิธีรับพรตามเงื่อนไขจริงแล้ว ครอบครัวบันทึกเหตุการณ์ไว้ในจดหมายเหตุ', stake: 'ความแม่นยำทางประวัติศาสตร์โดยไม่เปิดเผยศักยภาพก่อนวัย', domain: 'dynasty', minAge: 156, maxAge: 1200 },
    { title: 'การไกล่เกลี่ยข้อพิพาททางการค้าระหว่างสาขา', situation: 'สาขาการค้าสองเมืองมีความเห็นต่างเรื่องสัญญาขนส่ง จึงขอให้ผู้แทนตระกูลช่วยประสาน', stake: 'รักษาความร่วมมือโดยไม่ใช้อำนาจบังคับส่วนตัว', domain: 'relationship', minAge: 240, maxAge: 1200 },
    { title: 'การอนุรักษ์ศิลปะอักษรรูนโบราณ', situation: 'งานช่างรูนแบบดั้งเดิมมีผู้ทำได้น้อยลง ครอบครัวพิจารณาเปิดสอนและบันทึกแบบแปลน', stake: 'รักษาภูมิปัญญาช่างให้คงอยู่ในอาณาจักร', domain: 'knowledge', minAge: 216, maxAge: 1200 },
    { title: 'การมอบทุนช่วยเหลือผู้ประสบภัยชายแดน', situation: 'ชุมชนใกล้เคียงได้รับผลกระทบจากฤดูแล้ง กองทุนครอบครัวพิจารณาให้ความช่วยเหลือ', stake: 'ชื่อเสียงระดับภูมิภาคและความสัมพันธ์กับชุมชน', domain: 'society', minAge: 240, maxAge: 1200 },
    { title: 'การประเมินสิ่งประดิษฐ์เวทต้นแบบของรุ่นก่อน', situation: 'ต้นแบบอุปกรณ์เวทที่สร้างไว้เมื่อหลายสิบปีก่อนถูกนำมาเทียบกับเทคโนโลยีปัจจุบัน', stake: 'เรียนรู้วิวัฒนาการของเทคโนโลยีโลก Isekai', domain: 'civilization', minAge: 216, maxAge: 1200 },
  ],
  hunter: [
    { title: 'การสำรองข้อมูลคลังจดหมายเหตุดิจิทัลครอบครัว', situation: 'อัปเดตระบบจัดเก็บเอกสารวิจัย สัญญา และภาพประวัติศาสตร์ข้ามศตวรรษ', stake: 'ป้องกันข้อมูลสำคัญของบรรพบุรุษสูญหายตามยุคเทคโนโลยี', domain: 'knowledge', minAge: 168, maxAge: 1080 },
    { title: 'การทบทวนแผนความปลอดภัยครอบครัวเมื่อเกิดเกต', situation: 'สมาชิกครอบครัวซักซ้อมแผนติดต่อและจุดรวมพลในเมืองหลังยุค First Gate', stake: 'ความปลอดภัยของครอบครัวและผู้เยาว์ในสถานการณ์ฉุกเฉิน', domain: 'society', minAge: 144, maxAge: 1080, isPostGateHunter: true },
    { title: 'การตรวจสอบใบอนุญาตและอุปกรณ์ฮันเตอร์มรดก', situation: 'สมาคมฮันเตอร์ตรวจทะเบียนอุปกรณ์แร่มิติที่ส่งต่อจากรุ่นก่อนตามระเบียบจริง', stake: 'ความถูกต้องตามกฎหมายโดยไม่เพิ่มค่าพลังอุปกรณ์จากอายุ', domain: 'power', minAge: 216, maxAge: 1080, isPostGateHunter: true },
    { title: 'การประชุมผู้ถือหุ้นบริษัทอุปกรณ์ฮันเตอร์ของครอบครัว', situation: 'คณะกรรมการบริษัทนำเสนอผลประกอบการและแผนลงทุนสายการผลิตใหม่', stake: 'แยกสิทธิ์ผู้ถือหุ้นออกจากอำนาจบริหารและรักษาความต่อเนื่องกิจการ', domain: 'economy', minAge: 240, maxAge: 1080, isPostGateHunter: true },
    { title: 'การสานต่อโครงการวิจัยเซ็นเซอร์ตรวจจับเกต', situation: 'ทีมวิจัยรายงานความคืบหน้าโครงการที่บรรพบุรุษวางรากฐานข้อมูลไว้', stake: 'ความก้าวหน้าวิทยาศาสตร์ต่างมิติผ่านการทดลองจริง', domain: 'civilization', minAge: 216, maxAge: 1080, isPostGateHunter: true },
    { title: 'เส้นทางความเชี่ยวชาญของสมาชิกผู้ไม่ตื่นพลัง', situation: 'สมาชิกผู้ไม่ตื่นพลังนำเสนอผลงานด้านวิศวกรรมหรือการแพทย์ที่ช่วยสังคมยุคเกต', stake: 'ยืนยันคุณค่าและเสรีภาพของทุกคนโดยไม่ยึดติดพลังตื่น', domain: 'career', minAge: 216, maxAge: 1080, isPostGateHunter: true },
    { title: 'การจัดการกองทรัสต์สำหรับทายาทผู้เยาว์', situation: 'ผู้ดูแลตามกฎหมายรายงานสถานะบัญชีและงบการศึกษาของทายาทที่ยังไม่บรรลุนิติภาวะ', stake: 'คุ้มครองผลประโยชน์ผู้เยาว์ตามกฎมรดกยุคใหม่', domain: 'economy', minAge: 216, maxAge: 1080 },
    { title: 'การต่ออายุสิทธิบัตรเทคโนโลยีพลังงานต่างมิติ', situation: 'ฝ่ายกฎหมายตรวจสอบสิทธิบัตรที่บรรพบุรุษจดทะเบียนไว้และสัญญาให้สิทธิ์ใช้งาน', stake: 'รายได้ค่าลิขสิทธิ์ตามกฎหมายและการแพร่กระจายเทคโนโลยี', domain: 'economy', minAge: 240, maxAge: 1080, isPostGateHunter: true },
    { title: 'การเยี่ยมชมสถาบันฝึกอบรมที่ตระกูลร่วมก่อตั้ง', situation: 'สถาบันเชิญสมาชิกตระกูลร่วมดูการฝึกอบรมรุ่นใหม่และรับฟังผลการดำเนินงานจริง', stake: 'ติดตามผลกระทบระยะยาวของสถาบันต่อสังคม', domain: 'society', minAge: 192, maxAge: 1080, isPostGateHunter: true },
    { title: 'การพิสูจน์ฝีมือด้วยตนเองของลูกหลานฮันเตอร์', situation: 'สมาคมประเมินระดับฮันเตอร์จากผลงานจริงของบุคคลโดยไม่ใช้แรงก์ของบรรพบุรุษ', stake: 'ความยุติธรรมของระบบ Rank และตัวตนอิสระของผู้สืบทอด', domain: 'power', minAge: 216, maxAge: 1080, isPostGateHunter: true },
    { title: 'การปรับกลยุทธ์กิจการรับวัฏจักรตลาดแร่มิติ', situation: 'ราคาผลึกมานาและอุปกรณ์ผันผวนตามสภาพเศรษฐกิจโลก ต้องบริหารความเสี่ยงจริง', stake: 'เสถียรภาพทางการเงินของกิจการครอบครัว', domain: 'economy', minAge: 240, maxAge: 1080, isPostGateHunter: true },
    { title: 'การร่วมโครงการฟื้นฟูเมืองหลังเหตุการณ์เกต', situation: 'เทศบาลเชิญองค์กรและครอบครัวในพื้นที่ร่วมฟื้นฟูสาธารณูปโภคชุมชน', stake: 'ความมั่นคงของภูมิภาคและชื่อเสียงตระกูลในระดับเมือง', domain: 'civilization', minAge: 216, maxAge: 1080, isPostGateHunter: true },
    { title: 'การเปิดบันทึกยุคก่อน First Gate ให้คนรุ่นใหม่ศึกษา', situation: 'เยาวชนที่เกิดหลังยุคเกตอ่านบันทึกชีวิตประจำวันของบรรพบุรุษสมัยโลกปกติ', stake: 'ความเข้าใจประวัติศาสตร์โลกที่ต่อเนื่องไม่รีเซ็ต', domain: 'dynasty', minAge: 144, maxAge: 1080, isPostGateHunter: true },
    { title: 'การตัดสินใจปรับปรุงหรือจัดแสดงอุปกรณ์ต้นแบบรุ่นแรก', situation: 'ต้นแบบเครื่องมือวิจัยยุคบุกเบิกตกรุ่นแล้ว ต้องเลือกว่าจะเก็บเข้าพิพิธภัณฑ์หรือต่อยอด', stake: 'รับรู้การเปลี่ยนแปลงเทคโนโลยีข้ามชั่วอายุคน', domain: 'knowledge', minAge: 216, maxAge: 1080, isPostGateHunter: true },
    { title: 'การส่งมอบโครงการวิจัยข้ามรุ่นแก่มหาวิทยาลัย', situation: 'หารือร่วมกับภาควิชาวิทยาศาสตร์มิติเพื่อเปิดให้คนรุ่นใหม่ร่วมพัฒนาต่อ', stake: 'ขยายผล Historical Butterfly Effect ผ่านสถาบันจริง', domain: 'civilization', minAge: 240, maxAge: 1080, isPostGateHunter: true },
    { title: 'การทบทวนจริยธรรมการลงทุนและมรดกตระกูล', situation: 'สมาชิกสภาครอบครัวทบทวนนโยบายกองทุนส่วนกลางและเสรีภาพในการเลือกอาชีพของทุกคน', stake: 'รักษาสมดุลระหว่างมรดกส่วนรวมและชีวิตอิสระของปัจเจก', domain: 'dynasty', minAge: 240, maxAge: 1080 },
  ],
};

const VALID_GRAMMAR: CompositionGrammarElementType[] = [
  'KNOWN_NPC',
  'FAMILY_COMMITMENT',
  'HISTORICAL_CALLBACK',
  'ACTIVE_GOAL',
  'REAL_OBSTACLE',
  'PLAYER_RELEVANT_CAPABILITY',
];

function buildDynastyStorylets240(): NarrativeStoryletArchetype2[] {
  const result: NarrativeStoryletArchetype2[] = [];
  const specs: Array<{
    world: 'common' | 'isekai' | 'hunter';
    prefix: string;
    count: number;
    arcOffset: number;
  }> = [
    { world: 'common', prefix: 'st_dyn_com', count: 80, arcOffset: 0 },
    { world: 'isekai', prefix: 'st_dyn_ise', count: 80, arcOffset: 12 },
    { world: 'hunter', prefix: 'st_dyn_hun', count: 80, arcOffset: 24 },
  ];

  const blueprintsA = [
    'bp_invest_personal_study',
    'bp_strengthen_npc_bond',
    'bp_start_small_enterprise',
    'bp_mentor_junior_npc',
    'bp_contribute_world_research',
  ];
  const blueprintsB = [
    'bp_delegate_org_task',
    'bp_craft_prototype_item',
    'bp_establish_academy_school',
    'bp_strengthen_npc_bond',
    'bp_invest_personal_study',
  ];
  const followUps = [
    'fu_096_gen_community_honor',
    'fu_097_gen_research_foundation',
    'fu_042_friend_joins_org_project',
    'fu_012_research_peer_feedback',
    'fu_001_study_habit_gain',
  ];

  for (const spec of specs) {
    const themes = DYN_THEMES[spec.world];
    for (let i = 0; i < spec.count; i++) {
      const id = `${spec.prefix}_${String(i + 1).padStart(3, '0')}`;
      const theme = themes[i % themes.length];
      const variantNo = Math.floor(i / themes.length) + 1;
      const titleTh = variantNo === 1 ? theme.title : `${theme.title} (บริบทที่ ${variantNo})`;
      const arcId = DYNASTY_STORY_ARCS_36[spec.arcOffset + (i % 12)].arcTemplateId;
      const era: 'any' | 'post_first_gate' =
        spec.world === 'hunter' && theme.isPostGateHunter ? 'post_first_gate' : 'any';
      const priority: NarrativePriorityTier =
        i % 8 === 0 ? 'P4_ACTIVE_STORY' : i % 3 === 0 ? 'P5_GOAL_OPPORTUNITY' : 'P6_CONTEXTUAL_OPTIONAL';
      const lengthTier: AdaptiveStoryLengthTier = i % 5 === 0 ? 'MAJOR_STORY_SCENE' : 'SIGNIFICANT_EVENT';

      result.push({
        storyletId: id,
        semanticFamilyId: `sem_${id}`,
        scenarioIntent: `intent_${id}`,
        storyFunction: theme.domain,
        worldScope: spec.world,
        eraScope: era,
        ageScope: { minAgeMonths: theme.minAge, maxAgeMonths: theme.maxAge },
        actorRoles: ['family'],
        requiredFacts: ['active_dynasty_exists'],
        forbiddenFacts: [],
        motivationRequirements: [`intent_${id}`],
        locationRequirements: ['valid_settlement'],
        knowledgeRequirements: ['observable_by_player'],
        grammarSignature: VALID_GRAMMAR,
        opportunityType: theme.domain,
        actionBlueprintIds: [
          blueprintsA[i % blueprintsA.length],
          blueprintsB[i % blueprintsB.length],
          'bp_decline_politely',
        ],
        outcomeContract: {
          allowedOutcomes: ['SUCCESS', 'PARTIAL_SUCCESS', 'FAILURE', 'REJECTED', 'DEFERRED'],
          stateDiffDomains: ['dynasty', theme.domain],
          producesCausalRecord: true,
        },
        followUpRuleIds: [followUps[i % followUps.length]],
        presentationPolicy: {
          channel: 'CHOICE_POPUP',
          priorityTier: priority,
          adaptiveLength: lengthTier,
        },
        cooldownPolicy: {
          exactMonths: 48,
          semanticMonths: 36,
          actorPairMonths: 24,
        },
        titleTemplateTh: titleTh,
        narrativeTemplateTh: `${theme.situation} ณ {cityName} โดย {playerName} พิจารณาร่วมกับ {npcName} ตามประวัติและข้อเท็จจริงของสายตระกูล`,
        situationTh: theme.situation,
        stakeTh: theme.stake,
        arcTemplateId: arcId,
      });
    }
  }
  return result;
}

export const DYNASTY_STORYLET_ARCHETYPES_240: NarrativeStoryletArchetype2[] = buildDynastyStorylets240();

let phase119DynastyNarrativeRegistered = false;

export function ensurePhase119DynastyNarrativePackRegistered(): {
  registered: boolean;
  valid: boolean;
  storyletCount: number;
  arcCount: number;
  errorCount: number;
  errors: string[];
} {
  if (!phase119DynastyNarrativeRegistered) {
    const rep = NarrativeContentRegistry2.registerCustomNarrativePack({
      packId: 'phase_11_9_dynasty_narrative_pack',
      storylets: DYNASTY_STORYLET_ARCHETYPES_240,
      storyArcs: DYNASTY_STORY_ARCS_36,
    });
    phase119DynastyNarrativeRegistered = rep.valid;
    return {
      registered: rep.valid,
      valid: rep.valid,
      storyletCount: DYNASTY_STORYLET_ARCHETYPES_240.length,
      arcCount: DYNASTY_STORY_ARCS_36.length,
      errorCount: rep.errors.length,
      errors: rep.errors.map((e) => e.message),
    };
  }
  return {
    registered: true,
    valid: true,
    storyletCount: DYNASTY_STORYLET_ARCHETYPES_240.length,
    arcCount: DYNASTY_STORY_ARCS_36.length,
    errorCount: 0,
    errors: [],
  };
}
