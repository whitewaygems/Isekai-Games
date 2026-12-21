import { WorldType } from '../../types/game';
import {
  AdaptiveStoryLengthTier,
  CompositionGrammarElementType,
  NarrativePriorityTier,
  NarrativeStoryletArchetype2,
  StoryArcHorizon,
  StoryArcScope,
  StoryArcStateDef,
  StoryArcTemplate2
} from '../types';
import { NarrativeContentRegistry2 } from './InfiniteNarrativeContentPack';

// =========================================================================
// 1. 24 LONG-TERM SOCIAL STORY ARCS (Section 40 — 8 Common, 8 Isekai, 8 Hunter)
// =========================================================================
interface SocialArcSeed {
  id: string;
  worldScope: WorldType | 'common';
  eraScope: 'any' | 'pre_first_gate' | 'post_first_gate';
  horizon: StoryArcHorizon;
  defaultScope: StoryArcScope;
  titleTh: string;
  summaryTh: string;
  minAgeMonths: number;
  maxAgeMonths: number;
  entryRequirements: string[];
  approaches: [string, string, string];
  approachLabelsTh: [string, string, string];
  resolutions: [string, string, string];
  stageLabelsTh: [string, string, string, string, string, string];
  terminationConditions: string[];
}

function buildSocialArcTemplate(seed: SocialArcSeed): StoryArcTemplate2 {
  const [a1, a2, a3] = seed.approaches;
  const [al1, al2, al3] = seed.approachLabelsTh;
  const [r1, r2, r3] = seed.resolutions;
  const [l0, l1, l2, l3, l4, l5] = seed.stageLabelsTh;

  const states: StoryArcStateDef[] = [
    {
      stateId: `${seed.id}_s1_intro`,
      stage: 'INTRODUCTION',
      labelTh: l0,
      descriptionTh: seed.summaryTh,
      allowedTransitions: [
        { toStateId: `${seed.id}_s2_commit`, approachId: a1, approachLabelTh: al1, requiredCondition: 'eligibility_met', outcomeTag: 'COMMIT_PRIMARY' },
        { toStateId: `${seed.id}_s2_commit`, approachId: a2, approachLabelTh: al2, requiredCondition: 'social_network_or_resource_met', outcomeTag: 'COMMIT_COLLAB' },
        { toStateId: `${seed.id}_s6_alt_end`, approachId: a3, approachLabelTh: al3, requiredCondition: 'always_valid', outcomeTag: 'DECLINE_OR_DEFER' }
      ]
    },
    {
      stateId: `${seed.id}_s2_commit`,
      stage: 'COMMITMENT',
      labelTh: l1,
      descriptionTh: `วางแผนและเริ่มต้นขั้นตอนจริงของเรื่องราว "${seed.titleTh}"`,
      allowedTransitions: [
        { toStateId: `${seed.id}_s3_develop`, approachId: a1, approachLabelTh: al1, requiredCondition: 'action_completed', outcomeTag: 'STEADY_PROGRESS' },
        { toStateId: `${seed.id}_s4_turning`, approachId: a2, approachLabelTh: al2, requiredCondition: 'institution_or_ally_support', outcomeTag: 'ACCELERATED_PROGRESS' },
        { toStateId: `${seed.id}_s6_alt_end`, approachId: a3, approachLabelTh: al3, requiredCondition: 'plan_changed', outcomeTag: 'WITHDRAW_SAFELY' }
      ]
    },
    {
      stateId: `${seed.id}_s3_develop`,
      stage: 'DEVELOPMENT',
      labelTh: l2,
      descriptionTh: `รับมือข้อจำกัดด้านทรัพยากร โอกาส และการปรับตัวในสังคมจริง`,
      allowedTransitions: [
        { toStateId: `${seed.id}_s4_turning`, approachId: a1, approachLabelTh: al1, requiredCondition: 'obstacle_addressed', outcomeTag: 'ENTER_TURNING_POINT' },
        { toStateId: `${seed.id}_s4_turning`, approachId: a2, approachLabelTh: al2, requiredCondition: 'community_support', outcomeTag: 'SHARED_TURNING_POINT' },
        { toStateId: `${seed.id}_s6_alt_end`, approachId: a3, approachLabelTh: al3, requiredCondition: 'resource_constraint', outcomeTag: 'SCOPE_PIVOT' }
      ]
    },
    {
      stateId: `${seed.id}_s4_turning`,
      stage: 'TURNING_POINT',
      labelTh: l3,
      descriptionTh: `จุดเปลี่ยนสำคัญที่กำหนดผลลัพธ์ระยะยาวต่อตนเองและชุมชน`,
      allowedTransitions: [
        { toStateId: `${seed.id}_s5_resolve`, approachId: a1, approachLabelTh: al1, requiredCondition: 'qualification_verified', outcomeTag: 'RESOLVE_SUCCESS' },
        { toStateId: `${seed.id}_s5_resolve`, approachId: a2, approachLabelTh: al2, requiredCondition: 'collaborative_outcome', outcomeTag: 'RESOLVE_SHARED' },
        { toStateId: `${seed.id}_s6_alt_end`, approachId: a3, approachLabelTh: al3, requiredCondition: 'alternative_route', outcomeTag: 'RESOLVE_ALTERNATIVE' }
      ]
    },
    {
      stateId: `${seed.id}_s5_resolve`,
      stage: 'RESOLUTION',
      labelTh: l4,
      descriptionTh: `สรุปผลลัพธ์จากการกระทำจริงและบันทึกประวัติศาสตร์สังคม`,
      allowedTransitions: [
        { toStateId: `${seed.id}_s6_aftermath`, approachId: a1, approachLabelTh: al1, requiredCondition: 'completed', outcomeTag: 'ENTER_AFTERMATH' }
      ]
    },
    {
      stateId: `${seed.id}_s6_aftermath`,
      stage: 'AFTERMATH',
      labelTh: l5,
      descriptionTh: `ผลสืบเนื่องในระยะยาวที่ส่งต่อสู่ชุมชนและคนรุ่นต่อไป`,
      allowedTransitions: [],
      isTerminal: true,
      resolutionType: 'RESOLVED'
    },
    {
      stateId: `${seed.id}_s6_alt_end`,
      stage: 'AFTERMATH',
      labelTh: 'ทางเลือกอื่นและการปรับเส้นทางชีวิต',
      descriptionTh: `เปลี่ยนแนวทางตามสภาพความเป็นจริงโดยยังคงความต่อเนื่องของเรื่องราว`,
      allowedTransitions: [],
      isTerminal: true,
      resolutionType: 'ABANDONED'
    }
  ];

  return {
    arcTemplateId: seed.id,
    worldScope: seed.worldScope,
    eraScope: seed.eraScope,
    horizon: seed.horizon,
    defaultScope: seed.defaultScope,
    titleTh: seed.titleTh,
    summaryTh: seed.summaryTh,
    minAgeMonths: seed.minAgeMonths,
    maxAgeMonths: seed.maxAgeMonths,
    entryRequirements: seed.entryRequirements,
    approaches: [a1, a2, a3],
    resolutions: [r1, r2, r3],
    states,
    terminationConditions: seed.terminationConditions
  };
}

const SOCIAL_ARC_SEEDS_24: SocialArcSeed[] = [
  // COMMON — 8 ARCS
  {
    id: 'arc_soc_com_01_ordinary_edu',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'เด็กจากครอบครัวธรรมดากับโอกาสทางการศึกษา',
    summaryTh: 'เส้นทางการค้นหาความรู้ ทุนการศึกษา และสถาบันเรียนต่อภายใต้ข้อจำกัดของครอบครัว',
    minAgeMonths: 144, maxAgeMonths: 320,
    entryRequirements: ['valid_region_society'],
    approaches: ['apply_scholarship', 'work_and_study', 'self_directed_path'],
    approachLabelsTh: ['สมัครทุนและเตรียมสอบ', 'ทำงานเสริมควบคู่เรียน', 'ฝึกอาชีพและเรียนรู้ด้วยตนเอง'],
    resolutions: ['GRADUATED_WITH_SCHOLARSHIP', 'VOCATIONAL_INDEPENDENCE', 'DEFERRED_STUDY'],
    stageLabelsTh: ['มองหาช่องทางเรียนต่อ', 'เตรียมคุณสมบัติและสมัครทุน', 'ปรับตัวในสถานศึกษา', 'บททดสอบสำคัญของการเรียน', 'สำเร็จการศึกษาตามเส้นทาง', 'ผลลัพธ์ต่ออาชีพและครอบครัว'],
    terminationConditions: ['education_completed', 'age_exceeded', 'path_pivoted']
  },
  {
    id: 'arc_soc_com_02_migration_new_life',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การย้ายถิ่นเพื่อเริ่มชีวิตใหม่',
    summaryTh: 'การตัดสินใจย้ายภูมิภาค การปรับตัวด้านที่อยู่อาศัย ค่าครองชีพ และการสร้างเครือข่ายใหม่โดยไม่ลืมรากเหง้า',
    minAgeMonths: 192, maxAgeMonths: 720,
    entryRequirements: ['multiple_regions_exist'],
    approaches: ['relocate_for_work', 'relocate_for_study', 'stay_and_build_local'],
    approachLabelsTh: ['ย้ายเมืองเพื่อโอกาสอาชีพ', 'ย้ายเมืองเพื่อสถานศึกษา', 'คงอยู่และสร้างโอกาสในถิ่นเดิม'],
    resolutions: ['SETTLED_NEW_REGION', 'BRIDGED_TWO_REGIONS', 'RETURNED_HOME'],
    stageLabelsTh: ['ชั่งใจเรื่องการย้ายถิ่น', 'วางแผนเดินทางและที่พัก', 'เริ่มต้นในเมืองใหม่', 'บททดสอบค่าครองชีพและเครือข่าย', 'ตั้งหลักในถิ่นฐานใหม่', 'สายใยระหว่างบ้านเกิดและเมืองใหม่'],
    terminationConditions: ['migration_settled', 'returned_origin']
  },
  {
    id: 'arc_soc_com_03_finding_community',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การค้นพบชุมชนที่เหมาะกับตนเอง',
    summaryTh: 'การเข้าร่วมกลุ่มคนที่มีความสนใจร่วมกัน สร้างมิตรภาพ และร่วมลงมือทำกิจกรรมที่มีความหมาย',
    minAgeMonths: 144, maxAgeMonths: 780,
    entryRequirements: ['community_exists'],
    approaches: ['join_community_active', 'co_organize_activity', 'remain_independent'],
    approachLabelsTh: ['เข้าร่วมกิจกรรมชุมชนสม่ำเสมอ', 'ร่วมจัดโครงการของชุมชน', 'เลือกเป็นแนวร่วมอิสระ'],
    resolutions: ['CORE_COMMUNITY_MEMBER', 'COMMUNITY_ORGANIZER', 'INDEPENDENT_FRIEND'],
    stageLabelsTh: ['พบชุมชนที่สนใจ', 'เข้าร่วมกิจกรรมครั้งแรก', 'สร้างความไว้วางใจในกลุ่ม', 'ร่วมแก้ปัญหาของชุมชน', 'กลายเป็นส่วนหนึ่งของชุมชน', 'มิตรภาพและเครือข่ายระยะยาว'],
    terminationConditions: ['community_bond_established', 'left_community']
  },
  {
    id: 'arc_soc_com_04_develop_hometown',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'WORLD',
    titleTh: 'การพัฒนาบ้านเกิด',
    summaryTh: 'การผลักดันโครงการสาธารณประโยชน์ โรงเรียน ถนน หรือสถานพยาบาลในภูมิภาคบ้านเกิดร่วมกับชาวเมือง',
    minAgeMonths: 216, maxAgeMonths: 840,
    entryRequirements: ['community_project_available'],
    approaches: ['fund_project', 'coordinate_coalition', 'advise_from_afar'],
    approachLabelsTh: ['ร่วมสมทบทุนโครงการ', 'ประสานความร่วมมือองค์กร', 'ให้คำปรึกษาเชิงวิชาการ'],
    resolutions: ['HOMETOWN_INSTITUTION_OPENED', 'INFRASTRUCTURE_UPGRADED', 'PROJECT_DEFERRED'],
    stageLabelsTh: ['รับรู้ความขาดแคลนในบ้านเกิด', 'เสนอและอนุมัติโครงการ', 'ระดมทุนและกำลังก่อสร้าง', 'ฝ่าฟันอุปสรรคงบประมาณ', 'เปิดใช้งานจริงในชุมชน', 'โอกาสใหม่ของคนรุ่นต่อไปในบ้านเกิด'],
    terminationConditions: ['project_operational', 'project_closed']
  },
  {
    id: 'arc_soc_com_05_family_transformation',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'DYNASTY',
    titleTh: 'ความเปลี่ยนแปลงของครอบครัว',
    summaryTh: 'การประคองและปรับบทบาทภายในครอบครัวเมื่อสมาชิกเติบโต ย้ายเมือง หรือเปลี่ยนอาชีพ',
    minAgeMonths: 156, maxAgeMonths: 840,
    entryRequirements: ['has_family_members'],
    approaches: ['support_household', 'renegotiate_expectations', 'build_independent_home'],
    approachLabelsTh: ['ร่วมแบ่งเบาภาระครัวเรือน', 'พูดคุยปรับความคาดหวังอย่างเข้าใจ', 'แยกออกมาสร้างครอบครัวของตน'],
    resolutions: ['STRONGER_FAMILY_BOND', 'MUTUAL_RESPECT_INDEPENDENCE', 'QUIET_DISTANCE'],
    stageLabelsTh: ['สัญญาณความเปลี่ยนแปลงในบ้าน', 'เปิดใจพูดคุยเรื่องอนาคต', 'ปรับสมดุลหน้าที่และความฝัน', 'เหตุการณ์สำคัญของครอบครัว', 'ข้อตกลงใหม่ของครัวเรือน', 'มรดกทางใจข้ามรุ่น'],
    terminationConditions: ['family_equilibrium_reached']
  },
  {
    id: 'arc_soc_com_06_professional_network',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การสร้างเครือข่ายทางวิชาชีพ',
    summaryTh: 'การสั่งสมชื่อเสียงเชิงวิชาชีพ ความน่าเชื่อถือ และความร่วมมือกับผู้เชี่ยวชาญในสาขาของตน',
    minAgeMonths: 204, maxAgeMonths: 720,
    entryRequirements: ['valid_region_society'],
    approaches: ['deliver_reliable_work', 'collaborate_peers', 'mentor_juniors'],
    approachLabelsTh: ['สร้างมาตรฐานผลงานที่เชื่อถือได้', 'ร่วมโครงการกับเพื่อนร่วมอาชีพ', 'แบ่งปันความรู้ให้รุ่นใหม่'],
    resolutions: ['TRUSTED_SPECIALIST', 'GUILD_ASSOCIATION_LEADER', 'QUIET_CRAFTSMAN'],
    stageLabelsTh: ['ก้าวแรกในวงการวิชาชีพ', 'สร้างชื่อเสียงในองค์กร', 'ขยายความร่วมมือข้ามหน่วยงาน', 'บททดสอบความรับผิดชอบ', 'ได้รับการยอมรับในสาขา', 'เครือข่ายอาชีพที่มั่นคง'],
    terminationConditions: ['network_matured']
  },
  {
    id: 'arc_soc_com_07_intercultural_life',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'ชีวิตท่ามกลางความต่างทางวัฒนธรรม',
    summaryTh: 'การเรียนรู้ภาษา ธรรมเนียม และค่านิยมที่หลากหลายโดยเคารพทั้งรากเหง้าเดิมและสังคมใหม่',
    minAgeMonths: 156, maxAgeMonths: 780,
    entryRequirements: ['multiple_cultures_present'],
    approaches: ['learn_language_customs', 'bridge_communities', 'preserve_own_tradition'],
    approachLabelsTh: ['ศึกษาภาษาและธรรมเนียมท้องถิ่น', 'เป็นสะพานเชื่อมสองวัฒนธรรม', 'รักษาอัตลักษณ์เดิมอย่างให้เกียรติกัน'],
    resolutions: ['CULTURAL_BRIDGE', 'BICULTURAL_FLUENCY', 'RESPECTFUL_COEXISTENCE'],
    stageLabelsTh: ['พบความแตกต่างทางธรรมเนียม', 'ลองเรียนรู้และซักถาม', 'เข้าใจค่านิยมที่ต่างกัน', 'ร่วมกิจกรรมข้ามวัฒนธรรม', 'เกิดความเข้าใจร่วมกัน', 'อัตลักษณ์พหุวัฒนธรรมที่มั่นคง'],
    terminationConditions: ['cultural_understanding_achieved']
  },
  {
    id: 'arc_soc_com_08_pass_experience',
    worldScope: 'common', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'การถ่ายทอดประสบการณ์ให้คนรุ่นใหม่',
    summaryTh: 'การสอนทักษะ บันทึกองค์ความรู้ และเปิดโอกาสให้เยาวชนหรือทายาทเติบโตด้วยตนเอง',
    minAgeMonths: 360, maxAgeMonths: 960,
    entryRequirements: ['has_younger_generation'],
    approaches: ['mentor_directly', 'write_reference_manual', 'sponsor_scholarship'],
    approachLabelsTh: ['สอนและชี้แนะโดยตรง', 'เรียบเรียงตำราและบันทึกประสบการณ์', 'ก่อตั้งทุนสนับสนุนคนรุ่นใหม่'],
    resolutions: ['SUCCESSFUL_MENTEES', 'PRESERVED_MANUAL_LEGACY', 'SCHOLARSHIP_ENDOWMENT'],
    stageLabelsTh: ['เล็งเห็นความสำคัญของการส่งต่อ', 'เริ่มต้นสอนและบันทึกความรู้', 'เฝ้าดูคนรุ่นใหม่ลองผิดลองถูก', 'ช่วงส่งมอบความรับผิดชอบ', 'องค์ความรู้ถูกนำไปใช้จริง', 'รากฐานที่ยังคงอยู่ข้ามรุ่น'],
    terminationConditions: ['legacy_transferred']
  },
  // ISEKAI — 8 ARCS
  {
    id: 'arc_soc_isk_01_rural_mage_path',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'เด็กชนบทกับเส้นทางนักเวท',
    summaryTh: 'การก้าวข้ามข้อจำกัดของหมู่บ้านห่างไกลเพื่อเข้าถึงตำรา อาจารย์ และสำนักเวทมนตร์',
    minAgeMonths: 144, maxAgeMonths: 360,
    entryRequirements: ['world_is_isekai'],
    approaches: ['seek_academy_scholarship', 'apprentice_local_sage', 'self_study_mana'],
    approachLabelsTh: ['สอบชิงทุนสำนักเวท', 'ฝากตัวเป็นศิษย์ปราชญ์ท้องถิ่น', 'ศึกษาตำราและฝึกฝนอย่างมีวินัย'],
    resolutions: ['ACADEMY_SCHOLAR_MAGE', 'PRACTICAL_RURAL_MAGE', 'ALTERNATIVE_CRAFT'],
    stageLabelsTh: ['จุดประกายความสนใจศาสตร์เวท', 'ค้นหาผู้สอนและตำรา', 'เดินทางสู่สถาบันเวทมนตร์', 'บททดสอบความเข้าใจมานา', 'ได้รับการรับรองเป็นนักเวท', 'นำความรู้กลับมารับใช้สังคม'],
    terminationConditions: ['mage_path_resolved']
  },
  {
    id: 'arc_soc_isk_02_interkingdom_study',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'การเดินทางเรียนรู้ต่างอาณาจักร',
    summaryTh: 'การออกเดินทางข้ามดินแดนเพื่อศึกษาศาสตร์สมุนไพรซิลแวน งานหลอมรูน หรือการค้าเมืองท่า',
    minAgeMonths: 180, maxAgeMonths: 600,
    entryRequirements: ['world_is_isekai'],
    approaches: ['study_sylvan_lore', 'study_dwarven_craft', 'join_caravan_exchange'],
    approachLabelsTh: ['ศึกษาพฤกษศาสตร์ซิลแวน', 'เรียนงานช่างขุนเขาเหล็ก', 'เดินทางกับกองคาราวานข้ามแคว้น'],
    resolutions: ['CROSS_REALM_SCHOLAR', 'MASTER_ARTISAN_TRAVELER', 'RETURNED_WITH_WISDOM'],
    stageLabelsTh: ['วางแผนออกเดินทางข้ามแคว้น', 'เผชิญความต่างของภาษาและธรรมเนียม', 'เข้าเรียนและฝึกปฏิบัติจริง', 'แลกเปลี่ยนความรู้สองดินแดน', 'สำเร็จหลักสูตรต่างอาณาจักร', 'การเผยแพร่วัฒนธรรมข้ามภูมิภาค'],
    terminationConditions: ['journey_completed']
  },
  {
    id: 'arc_soc_isk_03_artisan_community',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'WORLD',
    titleTh: 'ช่างฝีมือกับการสร้างชุมชนการผลิต',
    summaryTh: 'การรวมกลุ่มช่างฝีมือ สร้างโรงช่างมาตรฐาน และยกระดับเศรษฐกิจของชุมชนท้องถิ่น',
    minAgeMonths: 192, maxAgeMonths: 720,
    entryRequirements: ['world_is_isekai'],
    approaches: ['found_craft_workshop', 'train_apprentices', 'partner_merchant_league'],
    approachLabelsTh: ['ก่อตั้งโรงช่างมาตรฐาน', 'เปิดรับและฝึกศิษย์ในชุมชน', 'เชื่อมเครือข่ายจัดจำหน่าย'],
    resolutions: ['THRIVING_CRAFT_DISTRICT', 'RESPECTED_MASTER_GUILD', 'MODEST_WORKSHOP'],
    stageLabelsTh: ['เห็นศักยภาพงานช่างท้องถิ่น', 'รวบรวมช่างและเครื่องมือ', 'วางมาตรฐานคุณภาพสินค้า', 'รับมือการแข่งขันตลาด', 'ชุมชนการผลิตเติบโตมั่นคง', 'มาตรฐานงานช่างสืบต่อรุ่นหลัง'],
    terminationConditions: ['craft_community_established']
  },
  {
    id: 'arc_soc_isk_04_found_hometown_school',
    worldScope: 'isekai', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'WORLD',
    titleTh: 'การก่อตั้งสถานศึกษาในบ้านเกิด',
    summaryTh: 'การระดมทุน จัดหาอาจารย์ และสร้างโรงเรียนหรือสำนักวิชาการในพื้นที่ที่เคยขาดแคลน',
    minAgeMonths: 240, maxAgeMonths: 840,
    entryRequirements: ['world_is_isekai'],
    approaches: ['lead_school_project', 'recruit_teachers', 'endow_scholarships'],
    approachLabelsTh: ['นำโครงการสร้างสถานศึกษา', 'เชิญอาจารย์ผู้ทรงคุณวุฒิ', 'ตั้งกองทุนค่าเล่าเรียนให้เด็กในพื้นที่'],
    resolutions: ['OPERATIONAL_HOMETOWN_ACADEMY', 'COMMUNITY_LIBRARY_HALL', 'SEED_FOR_NEXT_GEN'],
    stageLabelsTh: ['ความฝันเรื่องโรงเรียนบ้านเกิด', 'เสนอโครงการต่อสภาท้องถิ่น', 'ก่อสร้างและจัดหาตำรา', 'เปิดรับนักเรียนรุ่นแรก', 'สถานศึกษาเปิดสอนเต็มรูปแบบ', 'สถาบันยืนหยัดข้ามชั่วอายุคน'],
    terminationConditions: ['school_operational', 'project_halted']
  },
  {
    id: 'arc_soc_isk_05_tradition_vs_dream',
    worldScope: 'isekai', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'ชีวิตระหว่างธรรมเนียมและความฝัน',
    summaryTh: 'การหาจุดสมดุลระหว่างความคาดหวังของตระกูลหรือธรรมเนียมท้องถิ่นกับเป้าหมายส่วนตัว',
    minAgeMonths: 156, maxAgeMonths: 480,
    entryRequirements: ['world_is_isekai'],
    approaches: ['honor_and_adapt', 'negotiate_new_path', 'pursue_own_calling'],
    approachLabelsTh: ['ประยุกต์ธรรมเนียมเข้ากับเป้าหมายใหม่', 'เจรจาขอโอกาสพิสูจน์ตนเอง', 'ยืนหยัดเลือกเส้นทางของตนเอง'],
    resolutions: ['HARMONIZED_PATH', 'EARNED_FAMILY_BLESSING', 'INDEPENDENT_PIONEER'],
    stageLabelsTh: ['ความคาดหวังที่สวนทางกับความฝัน', 'ทบทวนค่านิยมของตนเอง', 'พิสูจน์ความตั้งใจด้วยการกระทำ', 'การสนทนาครั้งสำคัญ', 'ได้ข้อสรุปเส้นทางชีวิต', 'ความเคารพซึ่งกันและกัน'],
    terminationConditions: ['personal_stance_resolved']
  },
  {
    id: 'arc_soc_isk_06_status_by_mastery',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'การเปลี่ยนสถานะด้วยความเชี่ยวชาญ',
    summaryTh: 'การพิสูจน์ว่าความสามารถ วินัย และคุณประโยชน์ต่อสังคมสามารถยกระดับฐานะได้โดยไม่ขึ้นกับชาติกำเนิด',
    minAgeMonths: 192, maxAgeMonths: 720,
    entryRequirements: ['world_is_isekai'],
    approaches: ['master_profession', 'serve_public_council', 'earn_legal_appointment'],
    approachLabelsTh: ['สร้างความเชี่ยวชาญระดับสูง', 'รับใช้ส่วนรวมในสภาวิชาชีพ', 'รับการแต่งตั้งตามกฎหมายจากผลงาน'],
    resolutions: ['HONORED_MASTER', 'APPOINTED_COUNCILLOR', 'SELF_MADE_CITIZEN'],
    stageLabelsTh: ['เริ่มต้นจากศูนย์ด้วยฝีมือ', 'ผ่านการรับรองมาตรฐานวิชาชีพ', 'ผลงานเป็นที่ประจักษ์ในเมือง', 'ข้อเสนอตำแหน่งความรับผิดชอบ', 'สถานะทางสังคมเปลี่ยนแปลงจริง', 'แรงบันดาลใจแก่คนรุ่นหลัง'],
    terminationConditions: ['mobility_achieved']
  },
  {
    id: 'arc_soc_isk_07_spread_magic_knowledge',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'WORLD',
    titleTh: 'การเผยแพร่ความรู้เวทมนตร์',
    summaryTh: 'การเปิดกว้างศาสตร์เวทเพื่อการเกษตร การรักษาโรค และการศึกษาของประชาชนทั่วไปอย่างปลอดภัย',
    minAgeMonths: 216, maxAgeMonths: 840,
    entryRequirements: ['world_is_isekai'],
    approaches: ['publish_public_primer', 'teach_civil_applications', 'establish_safety_standards'],
    approachLabelsTh: ['เขียนตำราพื้นฐานที่อ่านเข้าใจง่าย', 'สอนการประยุกต์ใช้ในชีวิตประจำวัน', 'วางมาตรฐานความปลอดภัยทางเวท'],
    resolutions: ['WIDESPREAD_CIVIC_MAGIC', 'SAFE_ACADEMY_CURRICULUM', 'NICHE_SCHOLARLY_TEXT'],
    stageLabelsTh: ['เห็นช่องว่างการเข้าถึงความรู้เวท', 'เรียบเรียงองค์ความรู้เบื้องต้น', 'เปิดอบรมในชุมชน', 'ถกเถียงกับสภาเวทมนตร์เรื่องมาตรฐาน', 'ความรู้แพร่หลายอย่างปลอดภัย', 'ยกระดับคุณภาพชีวิตทั้งภูมิภาค'],
    terminationConditions: ['knowledge_diffused']
  },
  {
    id: 'arc_soc_isk_08_trade_city_generations',
    worldScope: 'isekai', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'WORLD',
    titleTh: 'เมืองการค้าที่เติบโตข้ามรุ่น',
    summaryTh: 'การเปลี่ยนแปลงของชุมชนเล็กๆ สู่ศูนย์กลางการค้าและวัฒนธรรมที่เติบโตต่อเนื่องหลายชั่วอายุคน',
    minAgeMonths: 204, maxAgeMonths: 960,
    entryRequirements: ['world_is_isekai'],
    approaches: ['invest_trade_routes', 'welcome_diverse_guilds', 'balance_growth_welfare'],
    approachLabelsTh: ['พัฒนาโครงสร้างพื้นฐานการค้า', 'เปิดรับสมาคมและวัฒนธรรมหลากหลาย', 'ดูแลสวัสดิการควบคู่การเติบโต'],
    resolutions: ['REGIONAL_TRADE_METROPOLIS', 'BALANCED_PROSPEROUS_CITY', 'STABLE_MARKET_TOWN'],
    stageLabelsTh: ['จุดเริ่มต้นของตลาดท้องถิ่น', 'การขยายเส้นทางคาราวาน', 'ผู้ย้ายถิ่นและช่างฝีมือหลั่งไหล', 'ความท้าทายด้านที่อยู่อาศัยและบริการ', 'เมืองก้าวขึ้นเป็นศูนย์กลางการค้า', 'ความรุ่งเรืองที่สืบทอดสู่รุ่นลูกหลาน'],
    terminationConditions: ['settlement_matured']
  },
  // HUNTER — 8 ARCS
  {
    id: 'arc_soc_hnt_01_childhood_pre_gate',
    worldScope: 'hunter', eraScope: 'pre_first_gate', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'วัยเด็กก่อนโลกเปลี่ยนแปลง',
    summaryTh: 'ชีวิตครอบครัว โรงเรียน เพื่อนสนิท และความฝันในโลกยุคสมัยใหม่ก่อนอุบัติการณ์เกตแรก',
    minAgeMonths: 72, maxAgeMonths: 143,
    entryRequirements: ['world_is_hunter', 'pre_first_gate'],
    approaches: ['focus_school_friends', 'explore_hobbies', 'help_family_home'],
    approachLabelsTh: ['ตั้งใจเรียนและเติบโตพร้อมเพื่อน', 'ค้นหาความถนัดและงานอดิเรก', 'ช่วยงานครอบครัวและเรียนรู้ชีวิต'],
    resolutions: ['FOND_PRE_GATE_MEMORIES', 'STRONG_FOUNDATION_SKILLS', 'CLOSE_CHILDHOOD_NETWORK'],
    stageLabelsTh: ['วันธรรมดาในเมืองสมัยใหม่', 'กิจกรรมโรงเรียนและเพื่อนบ้าน', 'ความฝันแรกในวัยเยาว์', 'ปีสุดท้ายก่อนโลกเปลี่ยน', 'ก้าวสู่วัยรุ่นพร้อมรากฐานที่มั่นคง', 'ความทรงจำที่หล่อหลอมตัวตน'],
    terminationConditions: ['first_gate_opened', 'age_reached_12']
  },
  {
    id: 'arc_soc_hnt_02_family_first_gate',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'MEDIUM', defaultScope: 'DYNASTY',
    titleTh: 'ครอบครัวในช่วง First Gate',
    summaryTh: 'การปรับตัวของครอบครัวต่อข่าวสารความเปลี่ยนแปลง เศรษฐกิจ และแผนความปลอดภัยเมื่อโลกเข้าสู่ยุคเกต',
    minAgeMonths: 144, maxAgeMonths: 720,
    entryRequirements: ['world_is_hunter', 'post_first_gate'],
    approaches: ['prioritize_family_safety', 'adapt_household_income', 'join_civilian_network'],
    approachLabelsTh: ['วางแผนความปลอดภัยของครอบครัว', 'ปรับแผนอาชีพและค่าใช้จ่ายครัวเรือน', 'ร่วมเครือข่ายอาสาสมัครชุมชน'],
    resolutions: ['RESILIENT_FAMILY_UNIT', 'COMMUNITY_SAFETY_LEADER', 'RELOCATED_SAFELY'],
    stageLabelsTh: ['วันที่โลกได้รับรู้ถึง First Gate', 'ตรวจสอบข้อเท็จจริงท่ามกลางข่าวลือ', 'ปรับวิถีชีวิตประจำวันของบ้าน', 'รับมือความผันผวนของเศรษฐกิจ', 'ครอบครัวตั้งหลักในยุคใหม่ได้', 'บทเรียนความเข้มแข็งของครัวเรือน'],
    terminationConditions: ['transition_stabilized']
  },
  {
    id: 'arc_soc_hnt_03_civilian_hunter_era',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'ชีวิตพลเรือนในสังคมยุค Hunter',
    summaryTh: 'การสร้างคุณค่าในฐานะพลเรือน ครู แพทย์ วิศวกร หรือผู้ประกอบการท่ามกลางสังคมที่เปลี่ยนไป',
    minAgeMonths: 180, maxAgeMonths: 780,
    entryRequirements: ['world_is_hunter', 'post_first_gate'],
    approaches: ['excel_civilian_career', 'advocate_civilian_rights', 'bridge_civilian_hunter'],
    approachLabelsTh: ['พัฒนาความเชี่ยวชาญสายพลเรือน', 'ผลักดันสวัสดิการและความเท่าเทียม', 'สร้างความร่วมมือกับหน่วยงานยุคใหม่'],
    resolutions: ['PILLAR_OF_CIVIL_SOCIETY', 'RESPECTED_CIVIC_ADVOCATE', 'FULFILLED_EVERYDAY_LIFE'],
    stageLabelsTh: ['มองหาบทบาทของตนในยุคใหม่', 'ยืนหยัดในคุณค่าของงานพลเรือน', 'ปรับทักษะให้ทันสังคม', 'ร่วมแก้ไขความตึงเครียดทางสังคม', 'ได้รับการยอมรับจากทุกภาคส่วน', 'สังคมที่พลเรือนและผู้ตื่นพลังอยู่ร่วมกันได้'],
    terminationConditions: ['civilian_arc_completed']
  },
  {
    id: 'arc_soc_hnt_04_career_new_industry',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การเปลี่ยนอาชีพตามอุตสาหกรรมใหม่',
    summaryTh: 'การเรียนรู้ทักษะใหม่เพื่อเข้าสู่สายงานเทคโนโลยีอีเธอร์ การผลิตอุปกรณ์ หรือการวิเคราะห์ข้อมูล',
    minAgeMonths: 192, maxAgeMonths: 660,
    entryRequirements: ['world_is_hunter', 'post_first_gate'],
    approaches: ['retrain_vocational', 'join_ether_startup', 'build_supply_service'],
    approachLabelsTh: ['อบรมทักษะเทคนิคใหม่', 'ร่วมงานกับศูนย์นวัตกรรมอีเธอร์', 'เปิดบริการสนับสนุนและโลจิสติกส์'],
    resolutions: ['NEW_INDUSTRY_SPECIALIST', 'INDUSTRIAL_ENTREPRENEUR', 'STEADY_CAREER_TRANSITION'],
    stageLabelsTh: ['ตลาดแรงงานเริ่มเปลี่ยนแปลง', 'ตัดสินใจเรียนรู้ทักษะใหม่', 'ทดลองงานในสายอุตสาหกรรมใหม่', 'พิสูจน์มาตรฐานความปลอดภัยและคุณภาพ', 'ก้าวสู่ตำแหน่งมั่นคงในสายงานใหม่', 'ความมั่นคงทางเศรษฐกิจในยุคใหม่'],
    terminationConditions: ['career_transitioned']
  },
  {
    id: 'arc_soc_hnt_05_local_research_inst',
    worldScope: 'hunter', eraScope: 'any', horizon: 'LONG', defaultScope: 'WORLD',
    titleTh: 'การพัฒนาสถาบันวิจัยท้องถิ่น',
    summaryTh: 'การสร้างและสนับสนุนศูนย์วิจัยในภูมิภาคเพื่อผลิตองค์ความรู้และโอกาสแก่นักวิจัยรุ่นใหม่',
    minAgeMonths: 216, maxAgeMonths: 840,
    entryRequirements: ['world_is_hunter'],
    approaches: ['co_fund_research_lab', 'lead_research_team', 'connect_universities'],
    approachLabelsTh: ['ร่วมระดมทุนสร้างห้องปฏิบัติการ', 'นำทีมวิจัยพัฒนาเทคโนโลยี', 'เชื่อมเครือข่ายมหาวิทยาลัย'],
    resolutions: ['REGIONAL_RESEARCH_HUB', 'BREAKTHROUGH_DISCOVERY', 'OPEN_SCIENCE_NETWORK'],
    stageLabelsTh: ['เห็นความจำเป็นของการวิจัยท้องถิ่น', 'จัดตั้งโครงการและทีมผู้เชี่ยวชาญ', 'ดำเนินงานทดลองและทดสอบภาคสนาม', 'เผยแพร่ผลวิจัยสู่สังคม', 'สถาบันวิจัยได้รับการยอมรับ', 'เทคโนโลยีเปลี่ยนชีวิตผู้คนในภูมิภาค'],
    terminationConditions: ['research_institution_matured']
  },
  {
    id: 'arc_soc_hnt_06_powerless_achiever',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'ผู้เชี่ยวชาญไร้พลังที่สร้างผลงาน',
    summaryTh: 'การพิสูจน์ว่าความรู้ วิศวกรรม การแพทย์ และการบริหารสามารถสร้างผลกระทบระดับสังคมได้โดยไม่ต้องตื่นพลัง',
    minAgeMonths: 192, maxAgeMonths: 780,
    entryRequirements: ['world_is_hunter', 'post_first_gate'],
    approaches: ['innovate_medical_tech', 'lead_logistics_ops', 'shape_public_policy'],
    approachLabelsTh: ['พัฒนานวัตกรรมการแพทย์และอุปกรณ์', 'บริหารระบบส่งกำลังและความปลอดภัย', 'วางนโยบายเพื่อประโยชน์ส่วนรวม'],
    resolutions: ['RENOWNED_NON_AWAKENED_EXPERT', 'EXECUTIVE_INSTITUTION_BUILDER', 'MENTOR_TO_ALL'],
    stageLabelsTh: ['คำถามเรื่องคุณค่าในยุคผู้ตื่นพลัง', 'มุ่งมั่นพัฒนาความเชี่ยวชาญเฉพาะทาง', 'ผลงานแก้ปัญหาที่พลังอย่างเดียวทำไม่ได้', 'ได้รับความเคารพจากทั้งพลเรือนและฮันเตอร์', 'ยืนหยัดในฐานะผู้นำสายวิชาชีพ', 'เปลี่ยนมุมมองของสังคมต่อความสามารถ'],
    terminationConditions: ['expert_recognition_achieved']
  },
  {
    id: 'arc_soc_hnt_07_relocate_opportunity',
    worldScope: 'hunter', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การย้ายเมืองเพื่อโอกาสในชีวิต',
    summaryTh: 'การตัดสินใจย้ายจากชนบทสู่มหานครหรือนิคมวิจัย พร้อมรับมือค่าครองชีพและการดูแลครอบครัวทางไกล',
    minAgeMonths: 192, maxAgeMonths: 660,
    entryRequirements: ['world_is_hunter'],
    approaches: ['move_for_university', 'move_for_industry', 'commute_and_connect'],
    approachLabelsTh: ['ย้ายเข้าเมืองเพื่อเรียนต่อ', 'ย้ายสู่เขตอุตสาหกรรมและงาน', 'เชื่อมโอกาสสองพื้นที่ไปพร้อมกัน'],
    resolutions: ['ESTABLISHED_URBAN_LIFE', 'REGIONAL_CONNECTOR', 'PROSPEROUS_HOMECOMING'],
    stageLabelsTh: ['เปรียบเทียบโอกาสและค่าใช้จ่าย', 'จัดหาที่พักและออกเดินทาง', 'ปรับตัวกับจังหวะชีวิตเมืองใหญ่', 'สร้างเครือข่ายเพื่อนและเพื่อนร่วมงาน', 'มั่นคงทั้งงานและชีวิตส่วนตัว', 'ส่งต่อโอกาสกลับสู่ภูมิภาคเดิม'],
    terminationConditions: ['relocation_completed']
  },
  {
    id: 'arc_soc_hnt_08_society_next_gen',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'DYNASTY', defaultScope: 'WORLD',
    titleTh: 'สังคมที่เปลี่ยนไปในรุ่นลูกหลาน',
    summaryTh: 'การเฝ้ามองและมีส่วนร่วมสร้างโลกที่สถาบัน กฎหมาย และวัฒนธรรมปรับตัวสมบูรณ์สู่ยุคใหม่ข้ามรุ่น',
    minAgeMonths: 360, maxAgeMonths: 960,
    entryRequirements: ['world_is_hunter', 'post_first_gate'],
    approaches: ['build_lasting_institution', 'preserve_historical_truth', 'guide_new_generation'],
    approachLabelsTh: ['วางรากฐานสถาบันที่ยั่งยืน', 'บันทึกประวัติศาสตร์การเปลี่ยนผ่าน', 'เปิดทางให้คนรุ่นใหม่นำสังคม'],
    resolutions: ['INTEGRATED_NEW_ERA_SOCIETY', 'PRESERVED_LIVING_CHRONICLE', 'PROSPEROUS_NEXT_GEN'],
    stageLabelsTh: ['ทบทวนความเปลี่ยนแปลงตลอดหลายทศวรรษ', 'ส่งมอบสถาบันและองค์ความรู้', 'คนรุ่นใหม่เติบโตในโลกที่เปลี่ยนไปแล้ว', 'บททดสอบความยั่งยืนของสังคม', 'สังคมก้าวสู่ความสมดุลยุคใหม่', 'เรื่องราวที่ดำเนินต่อไปไม่รู้จบ'],
    terminationConditions: ['generational_cycle_completed']
  }
];

export const SOCIAL_STORY_ARCS_24: StoryArcTemplate2[] = SOCIAL_ARC_SEEDS_24.map(buildSocialArcTemplate);

// =========================================================================
// 2. 180 SOCIAL STORYLET ARCHETYPES (Section 39 — 60 Common, 60 Isekai, 60 Hunter)
//    Every single storylet has unique storyletId, semanticFamilyId, scenarioIntent,
//    situation, stake, valid actionBlueprints, valid followUpRules, and Thai text!
// =========================================================================
interface SocialStoryletSpec {
  id: string;
  world: WorldType | 'common';
  era: 'any' | 'pre_first_gate' | 'post_first_gate';
  minAge: number;
  maxAge: number;
  domain: string;
  role: string;
  bpA: string;
  bpB: string;
  fuRule: string;
  arcId?: string;
  titleTh: string;
  bodyTh: string;
  situationTh: string;
  stakeTh: string;
}

const VALID_GRAMMAR: CompositionGrammarElementType[] = [
  'WORLD_CONDITION',
  'ACTIVE_GOAL',
  'KNOWN_NPC',
  'FEASIBLE_ASSISTANCE'
];

function buildSocialStorylet(s: SocialStoryletSpec, idx: number): NarrativeStoryletArchetype2 {
  const priority: NarrativePriorityTier =
    idx % 5 === 0 ? 'P4_ACTIVE_STORY' : idx % 3 === 0 ? 'P5_GOAL_OPPORTUNITY' : 'P6_CONTEXTUAL_OPTIONAL';
  const lengthTier: AdaptiveStoryLengthTier = idx % 4 === 0 ? 'MAJOR_STORY_SCENE' : 'SIGNIFICANT_EVENT';

  return {
    storyletId: s.id,
    semanticFamilyId: `sem_${s.id}`,
    scenarioIntent: `intent_${s.id}`,
    storyFunction: s.domain,
    worldScope: s.world,
    eraScope: s.era,
    ageScope: { minAgeMonths: s.minAge, maxAgeMonths: s.maxAge },
    actorRoles: [s.role],
    requiredFacts: ['valid_society_state'],
    forbiddenFacts: [],
    motivationRequirements: [`intent_${s.id}`],
    locationRequirements: ['valid_settlement'],
    knowledgeRequirements: ['observable_by_player'],
    grammarSignature: VALID_GRAMMAR,
    opportunityType: s.domain,
    actionBlueprintIds: [s.bpA, s.bpB, 'bp_decline_politely'],
    outcomeContract: {
      allowedOutcomes: ['SUCCESS', 'PARTIAL_SUCCESS', 'FAILURE', 'REJECTED', 'DEFERRED'],
      stateDiffDomains: ['society', s.domain],
      producesCausalRecord: true
    },
    followUpRuleIds: [s.fuRule],
    presentationPolicy: {
      channel: 'CHOICE_POPUP',
      priorityTier: priority,
      adaptiveLength: lengthTier
    },
    cooldownPolicy: {
      exactMonths: 36,
      semanticMonths: 24,
      actorPairMonths: 24
    },
    titleTemplateTh: s.titleTh,
    narrativeTemplateTh: s.bodyTh,
    situationTh: s.situationTh,
    stakeTh: s.stakeTh,
    arcTemplateId: s.arcId
  };
}

// Structured domain-rich tables producing 60 Common + 60 Isekai + 60 Hunter = 180 distinct Social Storylets
const COMMON_SOCIAL_SPECS_60: Array<[string, string, number, number, string, string, string, string, string, string, string]> = [
  // [code, domain, minAge, maxAge, role, bpA, bpB, fuRule, titleTh, situationTh, stakeTh]
  ['01', 'education', 144, 300, 'friend', 'bp_ask_info_direct', 'bp_accept_commitment_std', 'fu_001_study_habit_gain', 'ทุนการศึกษาท้องถิ่นเปิดรับสมัครที่ {cityName}', 'สถาบันการศึกษาประกาศเปิดรับสมัครทุนประจำปีสำหรับผู้มีคุณสมบัติ', 'โอกาสเรียนต่อโดยลดภาระค่าใช้จ่ายครอบครัว'],
  ['02', 'education', 156, 360, 'mentor', 'bp_ask_info_org_records', 'bp_accept_apprenticeship', 'fu_001_study_habit_gain', 'โรงเรียนใหม่ใน {cityName} เปิดรับผู้เรียนรุ่นแรก', 'โครงการสร้างโรงเรียนแล้วเสร็จและเริ่มเปิดสอนอย่างเป็นทางการ', 'การเข้าถึงความรู้และเครือข่ายผู้สอนในพื้นที่'],
  ['03', 'education', 144, 288, 'friend', 'bp_comfort_friend_listening', 'bp_offer_financial_grant', 'fu_041_friend_graduates_and_applies', '{npcName} ปรึกษาแผนสอบชิงทุนต่างเมือง', 'เพื่อนสนิทต้องตัดสินใจระหว่างเรียนต่อต่างภูมิภาคหรือทำงานช่วยบ้าน', 'อนาคตทางการศึกษาของเพื่อนและสายสัมพันธ์ระยะยาว'],
  ['04', 'education', 168, 480, 'mentor', 'bp_ask_info_direct', 'bp_accept_project_role', 'fu_088_hunter_academy_curriculum', 'อาจารย์ผู้เชี่ยวชาญย้ายมาสอนที่ห้องสมุด {cityName}', 'ผู้ทรงคุณวุฒิเปิดกลุ่มสัมมนาขนาดเล็กให้ผู้สนใจเรียนรู้จริง', 'ยกระดับความรู้เฉพาะทางโดยไม่ต้องย้ายเมือง'],
  ['05', 'education', 156, 420, 'parent', 'bp_accept_family_duty', 'bp_negotiate_role_scope', 'fu_091_gen_heir_taught_knowledge', 'การพูดคุยเรื่องค่าเล่าเรียนกับครอบครัว', 'ครอบครัวทบทวนงบประมาณและภาระค่าใช้จ่ายสำหรับการศึกษาปีหน้า', 'สมดุลระหว่างความฝันทางการเรียนกับฐานะครัวเรือน'],
  ['06', 'education', 180, 540, 'friend', 'bp_attend_community_festival', 'bp_ask_info_direct', 'fu_096_gen_community_honor', 'วันเปิดบ้านสถาบันฝึกอาชีพแห่ง {cityName}', 'ศูนย์ฝึกอาชีพเปิดสาธิตหลักสูตรระยะสั้นและรับสมัครผู้ฝึกงาน', 'เส้นทางอาชีพภาคปฏิบัติที่มั่นคง'],
  ['07', 'education', 204, 600, 'mentor', 'bp_investigate_research_data', 'bp_accept_project_role', 'fu_012_research_peer_feedback', 'ห้องสมุดสาธารณะเปิดคลังเอกสารท้องถิ่นใหม่', 'บันทึกประวัติศาสตร์และตำราวิชาชีพชุดใหม่พร้อมให้ศึกษา', 'แหล่งอ้างอิงสำคัญสำหรับงานวิจัยและการพัฒนาทักษะ'],
  ['08', 'education', 192, 540, 'guildmate', 'bp_apply_for_entry_role', 'bp_ask_info_org_records', 'fu_041_friend_graduates_and_applies', 'โควตาที่นั่งเรียนต่อใน {cityName} เหลือจำกัด', 'จำนวนผู้สมัครสูงกว่าความจุของสถาบันในรอบนี้', 'ต้องเตรียมคุณสมบัติและเอกสารอย่างรอบคอบ'],
  ['09', 'education', 240, 720, 'mentor', 'bp_establish_academy_school', 'bp_offer_financial_grant', 'fu_096_gen_community_honor', 'ข้อเสนอจัดตั้งกลุ่มแนะแนวเยาวชนในย่าน', 'ชุมชนขาดผู้แนะแนวเส้นทางการศึกษาและอาชีพให้เด็กวัยรุ่น', 'โอกาสของเยาวชนรุ่นถัดไปในชุมชน'],
  ['10', 'education', 180, 660, 'friend', 'bp_ask_info_direct', 'bp_change_life_plan', 'fu_001_study_habit_gain', 'คอร์สเรียนรู้ภาษาและศัพท์เฉพาะทางภูมิภาค', 'การเรียนภาษาช่วยเปิดช่องทางค้าขายและเข้าถึงตำราต่างแดน', 'ขยายขอบเขตการสื่อสารและโอกาสการทำงาน'],
  ['11', 'community', 168, 720, 'friend', 'bp_attend_community_festival', 'bp_accept_commitment_std', 'fu_096_gen_community_honor', 'ชุมชน {cityName} เสนอโครงการปรับปรุงศูนย์สาธารณะ', 'สมาชิกชุมชนร่วมระดมความคิดและแรงงานปรับปรุงพื้นที่ส่วนรวม', 'คุณภาพชีวิตและความสามัคคีของคนในย่าน'],
  ['12', 'community', 192, 720, 'guildmate', 'bp_offer_financial_grant', 'bp_negotiate_role_scope', 'fu_096_gen_community_honor', 'การประชุมจัดสรรงบโครงการถนนเชื่อมหมู่บ้าน', 'ชุมชนถกเถียงลำดับความสำคัญระหว่างถนนสายหลักกับระบบน้ำ', 'การเข้าถึงตลาดและบริการสาธารณะของภูมิภาค'],
  ['13', 'community', 156, 660, 'friend', 'bp_attend_community_festival', 'bp_comfort_friend_listening', 'fu_096_gen_community_honor', 'เทศกาลเก็บเกี่ยวและตลาดนัดชุมชน {cityName}', 'เกษตรกรและช่างฝีมือมาร่วมแลกเปลี่ยนผลผลิตและเรื่องเล่า', 'การสร้างเครือข่ายท้องถิ่นและชื่อเสียงในชุมชน'],
  ['14', 'community', 204, 780, 'mentor', 'bp_accept_project_role', 'bp_delegate_org_task', 'fu_096_gen_community_honor', 'ชุมชนชวนเป็นกรรมการดูแลกองทุนออมทรัพย์เพื่อนบ้าน', 'สมาชิกไว้วางใจผลงานความซื่อสัตย์ที่ผ่านมาของคุณ', 'ความรับผิดชอบต่อความมั่นคงทางการเงินของเพื่อนบ้าน'],
  ['15', 'community', 180, 720, 'friend', 'bp_investigate_market_prices', 'bp_negotiate_diplomatic_truce', 'fu_100_gen_diplomatic_peace_legacy', 'ความเห็นต่างเรื่องการใช้พื้นที่ตลาดกลาง', 'พ่อค้าและชาวบ้านมีความเห็นไม่ตรงกันเรื่องเวลาเปิดตลาด', 'การหาข้อตกลงที่ทุกฝ่ายยอมรับได้'],
  ['16', 'community', 144, 600, 'parent', 'bp_offer_household_chores', 'bp_attend_community_festival', 'fu_096_gen_community_honor', 'วันลงแรงซ่อมแซมสะพานและทางเดินชุมชน', 'เพื่อนบ้านรวมตัวกันดูแลเส้นทางก่อนฤดูฝนมาถึง', 'ความปลอดภัยในการเดินทางของทุกคนในชุมชน'],
  ['17', 'community', 216, 780, 'guildmate', 'bp_establish_joint_partnership', 'bp_ask_info_org_records', 'fu_096_gen_community_honor', 'โครงการจัดตั้งคลินิกสุขภาพเบื้องต้นในเขต', 'อัตราการเข้าถึงการรักษาพยาบาลในพื้นที่ยังต่ำกว่าค่าเฉลี่ย', 'ลดความเสี่ยงด้านสุขภาพและค่าใช้จ่ายเดินทาง'],
  ['18', 'community', 180, 720, 'friend', 'bp_comfort_friend_listening', 'bp_accept_commitment_std', 'fu_096_gen_community_honor', 'เครือข่ายต้อนรับครอบครัวย้ายถิ่นเข้าสู่ {cityName}', 'ผู้ย้ายถิ่นใหม่กำลังปรับตัวเรื่องที่อยู่อาศัยและโรงเรียนลูก', 'ความเปิดกว้างและมิตรภาพข้ามวัฒนธรรม'],
  ['19', 'community', 228, 840, 'mentor', 'bp_honor_past_callback', 'bp_attend_community_festival', 'fu_098_gen_family_chronicle_read', 'การจัดทำบันทึกประวัติศาสตร์ท้องถิ่นของ {cityName}', 'ชมรมผู้สูงอายุรวบรวมเรื่องราวการเติบโตของเมืองข้ามรุ่น', 'การสืบสานความทรงจำและบทเรียนสังคม'],
  ['20', 'community', 192, 720, 'friend', 'bp_negotiate_diplomatic_truce', 'bp_observe_world_quietly', 'fu_100_gen_diplomatic_peace_legacy', 'ข่าวลือเรื่องงบโครงการชุมชนล่าช้า', 'ข้อมูลที่ไม่ยืนยันสร้างความกังวลในกลุ่มชาวบ้าน', 'ความสำคัญของการตรวจสอบข้อเท็จจริงก่อนตัดสินใจ'],
  ['21', 'migration', 192, 660, 'friend', 'bp_investigate_market_prices', 'bp_change_life_plan', 'fu_041_friend_graduates_and_applies', 'โอกาสงานใหม่ในภูมิภาคใกล้เคียงเปิดรับสมัคร', 'ตลาดแรงงานอีกเมืองหนึ่งกำลังขาดแคลนผู้เชี่ยวชาญสายงานของคุณ', 'เปรียบเทียบรายได้กับต้นทุนการย้ายถิ่นและค่าครองชีพ'],
  ['22', 'migration', 180, 600, 'parent', 'bp_accept_family_duty', 'bp_change_life_plan', 'fu_098_gen_family_chronicle_read', 'ครอบครัวหารือแผนการย้ายที่อยู่อาศัย', 'ค่าเช่าและโอกาสทางการศึกษาทำให้ต้องชั่งใจเรื่องทำเลที่อยู่', 'ความมั่นคงของครอบครัวกับเครือข่ายเพื่อนบ้านเดิม'],
  ['23', 'migration', 204, 660, 'guildmate', 'bp_ask_info_direct', 'bp_negotiate_compensation', 'fu_042_friend_joins_org_project', '{npcName} เตรียมย้ายไปทำงานเมืองอื่น', 'เพื่อนร่วมงานได้รับข้อเสนอและชวนแลกเปลี่ยนข้อมูลเส้นทาง', 'การรักษาสายสัมพันธ์ระยะไกลและเครือข่ายข้ามเมือง'],
  ['24', 'migration', 216, 720, 'friend', 'bp_audit_contract_terms', 'bp_negotiate_compensation', 'fu_089_hunter_market_crystal_shift', 'การเลือกสัญญาเช่าที่พักในย่านใหม่', 'ความต้องการที่อยู่อาศัยเพิ่มขึ้นส่งผลต่อค่าเช่าในเมือง', 'จัดการต้นทุนชีวิตให้อยู่ในขอบเขตที่รับได้'],
  ['25', 'migration', 192, 720, 'mentor', 'bp_ask_info_direct', 'bp_observe_world_quietly', 'fu_096_gen_community_honor', 'เส้นทางคมนาคมใหม่ลดเวลาเดินทางระหว่างเมือง', 'โครงการขนส่งที่สำเร็จจริงเปิดช่องทางไปกลับสะดวกขึ้น', 'โอกาสเข้าถึงตลาดและสถาบันในภูมิภาคใกล้เคียง'],
  ['26', 'migration', 228, 780, 'friend', 'bp_attend_community_festival', 'bp_comfort_friend_listening', 'fu_096_gen_community_honor', 'การรวมตัวของคนบ้านเดียวกันในเมืองใหญ่', 'เครือข่ายผู้ย้ายถิ่นแลกเปลี่ยนข้อมูลงานและการปรับตัว', 'ลดความโดดเดี่ยวและสร้างฐานสนับสนุนในถิ่นใหม่'],
  ['27', 'migration', 240, 780, 'parent', 'bp_offer_financial_grant', 'bp_accept_family_duty', 'fu_098_gen_family_chronicle_read', 'การส่งข่าวและสนับสนุนครอบครัวที่ภูมิภาคเดิม', 'การดูแลคนที่บ้านจากต่างเมืองต้องอาศัยการวางแผนอย่างสม่ำเสมอ', 'รักษาสายใยครอบครัวแม้ห่างไกลระยะทาง'],
  ['28', 'migration', 204, 660, 'guildmate', 'bp_expand_trade_network', 'bp_investigate_market_prices', 'fu_089_hunter_market_crystal_shift', 'ความแตกต่างของค่าครองชีพระหว่างเมืองใหญ่กับชนบท', 'ข้อมูลราคาสินค้าและที่พักสะท้อนทางเลือกวิถีชีวิตที่ต่างกัน', 'วางแผนการเงินและรูปแบบชีวิตที่เหมาะสมกับตนเอง'],
  ['29', 'migration', 252, 840, 'friend', 'bp_change_life_plan', 'bp_observe_world_quietly', 'fu_098_gen_family_chronicle_read', 'การกลับมาเยือนบ้านเกิดหลังจากเวลาผ่านไปหลายปี', 'เมืองเดิมเปลี่ยนแปลงไปตามโครงการและประชากรที่เติบโต', 'เห็นผลลัพธ์ของเวลาและความเปลี่ยนแปลงทางสังคม'],
  ['30', 'migration', 216, 720, 'mentor', 'bp_ask_info_org_records', 'bp_apply_for_specialist_post', 'fu_042_friend_joins_org_project', 'สถาบันต่างเมืองเชิญผู้มีประสบการณ์ร่วมโครงการระยะสั้น', 'ข้อเสนอแลกเปลี่ยนบุคลากรเปิดมุมมองการทำงานข้ามภูมิภาค', 'สร้างชื่อเสียงข้ามขอบเขตพื้นที่เดิม'],
  ['31', 'culture', 156, 720, 'friend', 'bp_attend_community_festival', 'bp_ask_info_direct', 'fu_096_gen_community_honor', 'การเรียนรู้ธรรมเนียมจากเพื่อนต่างวัฒนธรรม', '{npcName} ชวนร่วมกิจกรรมประเพณีของครอบครัวตน', 'เปิดโลกทัศน์และสร้างความเข้าใจข้ามวัฒนธรรม'],
  ['32', 'culture', 168, 660, 'parent', 'bp_negotiate_role_scope', 'bp_accept_family_duty', 'fu_098_gen_family_chronicle_read', 'มุมมองต่างวัยเรื่องธรรมเนียมการเลือกอาชีพ', 'ค่านิยมดั้งเดิมของชุมชนกับความถนัดส่วนตัวอาจไม่ตรงกันเสมอไป', 'หาทางออกที่เคารพทั้งครอบครัวและตนเอง'],
  ['33', 'culture', 192, 720, 'mentor', 'bp_ask_info_direct', 'bp_observe_world_quietly', 'fu_096_gen_community_honor', 'ธรรมเนียมจากต่างภูมิภาคเริ่มแพร่หลายใน {cityName}', 'ผู้ย้ายถิ่นและการค้านำวัฒนธรรมอาหารและงานฝีมือใหม่เข้ามา', 'วิวัฒนาการทางวัฒนธรรมที่เกิดขึ้นอย่างค่อยเป็นค่อยไป'],
  ['34', 'culture', 180, 720, 'friend', 'bp_attend_community_festival', 'bp_craft_prototype_item', 'fu_099_gen_craft_lineage', 'เวิร์กชอปอนุรักษ์งานฝีมือพื้นบ้าน', 'ช่างอาวุโสถ่ายทอดเทคนิคดั้งเดิมให้ผู้สนใจรุ่นใหม่', 'รักษาภูมิปัญญาท้องถิ่นไม่ให้สูญหาย'],
  ['35', 'culture', 204, 780, 'guildmate', 'bp_negotiate_diplomatic_truce', 'bp_ask_info_direct', 'fu_100_gen_diplomatic_peace_legacy', 'การสื่อสารข้ามสไตล์วัฒนธรรมในที่ทำงาน', 'รูปแบบการแสดงความเคารพและเจรจาที่ต่างกันก่อให้เกิดความเข้าใจคลาดเคลื่อน', 'พัฒนาทักษะการสื่อสารอย่างเข้าใจความหลากหลาย'],
  ['36', 'culture', 156, 720, 'friend', 'bp_comfort_friend_listening', 'bp_attend_community_festival', 'fu_096_gen_community_honor', 'งานเลี้ยงรวมวัฒนธรรมอาหารประจำย่าน', 'ครัวเรือนจากหลายภูมิหลังนำอาหารประจำบ้านมาแบ่งปัน', 'สร้างความกลมเกลียวในชุมชนพหุวัฒนธรรม'],
  ['37', 'culture', 216, 780, 'mentor', 'bp_investigate_research_data', 'bp_honor_past_callback', 'fu_098_gen_family_chronicle_read', 'เสวนาปรัชญาชีวิตและจริยธรรมชุมชน', 'ผู้คนที่มีความเชื่อและแนวคิดต่างกันแลกเปลี่ยนมุมมองอย่างสุภาพ', 'การอยู่ร่วมกันอย่างเคารพเสรีภาพทางความคิด'],
  ['38', 'culture', 180, 720, 'friend', 'bp_ask_info_direct', 'bp_change_life_plan', 'fu_096_gen_community_honor', 'การปรับเปลี่ยนธรรมเนียมท้องถิ่นให้เข้ากับยุคสมัย', 'คนรุ่นใหม่เสนอแนวทางจัดเทศกาลที่เปิดกว้างและประหยัดทรัพยากรขึ้น', 'สมดุลระหว่างการอนุรักษ์และการปรับตัว'],
  ['39', 'culture', 240, 840, 'parent', 'bp_honor_past_callback', 'bp_accept_family_duty', 'fu_098_gen_family_chronicle_read', 'การส่งต่อชื่อและเรื่องราวของครอบครัวหลายวัฒนธรรม', 'บันทึกภูมิหลังของทั้งสองสายตระกูลให้ลูกหลานได้รู้จัก', 'ความภาคภูมิใจในรากเหง้าที่หลากหลาย'],
  ['40', 'culture', 192, 720, 'guildmate', 'bp_audit_contract_terms', 'bp_ask_info_org_records', 'fu_096_gen_community_honor', 'ธรรมเนียมการรักษาสัจจะในการทำสัญญา', 'ชื่อเสียงด้านความน่าเชื่อถือในท้องถิ่นส่งผลต่อความร่วมมือระยะยาว', 'สร้างทุนทางสังคมด้วยความโปร่งใส'],
  ['41', 'mobility', 192, 660, 'guildmate', 'bp_apply_for_entry_role', 'bp_ask_info_org_records', 'fu_041_friend_graduates_and_applies', 'เพื่อนแนะนำตำแหน่งงานว่างที่ตรงคุณสมบัติ', 'เครือข่ายช่วยแจ้งข่าวรับสมัครแต่ผู้สมัครยังต้องผ่านการพิจารณาจริง', 'โอกาสก้าวหน้าในสายอาชีพอย่างเป็นธรรม'],
  ['42', 'mobility', 204, 660, 'mentor', 'bp_apply_for_specialist_post', 'bp_negotiate_compensation', 'fu_042_friend_joins_org_project', 'การสอบรับรองมาตรฐานวิชาชีพประจำปี', 'ใบรับรองความเชี่ยวชาญช่วยยกระดับสถานะวิชาชีพโดยไม่ขึ้นกับชาติกำเนิด', 'พิสูจน์ความสามารถและเพิ่มโอกาสทางรายได้'],
  ['43', 'mobility', 216, 720, 'friend', 'bp_establish_small_venture', 'bp_audit_contract_terms', 'fu_094_gen_business_estate_transfer', 'โอกาสเริ่มกิจการร่วมกับเพื่อนร่วมอาชีพ', 'ตลาดใน {cityName} มีความต้องการบริการเฉพาะทางเพิ่มขึ้น', 'วางรากฐานความมั่นคงทางเศรษฐกิจอย่างรอบคอบ'],
  ['44', 'mobility', 228, 780, 'guildmate', 'bp_negotiate_role_scope', 'bp_delegate_org_task', 'fu_042_friend_joins_org_project', 'องค์กรเปิดคัดเลือกหัวหน้าทีมจากผลงานจริง', 'ตำแหน่งความรับผิดชอบพิจารณาจากผลงานและความไว้วางใจของทีม', 'ก้าวสู่บทบาทผู้นำและเพิ่มขอบเขตอิทธิพลเชิงบวก'],
  ['45', 'mobility', 240, 780, 'mentor', 'bp_ask_info_org_records', 'bp_accept_project_role', 'fu_085_hunter_global_accord_impact', 'การเปิดรับสมัครคณะกรรมการบริการสาธารณะ', 'อำนาจหน้าที่ด้านสาธารณะต้องผ่านการแต่งตั้งตามกระบวนการจริง', 'โอกาสมีส่วนร่วมกำหนดทิศทางการพัฒนาเมือง'],
  ['46', 'mobility', 180, 600, 'friend', 'bp_establish_small_venture', 'bp_investigate_market_prices', 'fu_089_hunter_market_crystal_shift', 'ภาวะค่าครองชีพสูงขึ้นใน {cityName}', 'แรงกดดันทางเศรษฐกิจทำให้ครัวเรือนต้องปรับแผนการออมและรายได้', 'วางแผนรับมือความผันผวนอย่างมีสติ'],
  ['47', 'mobility', 216, 720, 'guildmate', 'bp_expand_trade_network', 'bp_negotiate_trade_route', 'fu_094_gen_business_estate_transfer', 'สมาคมวิชาชีพเชิญเข้าร่วมงานพบปะผู้ประกอบการ', 'ขยายเครือข่ายทางธุรกิจและการเข้าถึงข้อมูลตลาดอย่างเป็นระบบ', 'เปิดประตูสู่ความร่วมมือใหม่ในอนาคต'],
  ['48', 'mobility', 252, 840, 'mentor', 'bp_establish_joint_partnership', 'bp_offer_financial_grant', 'fu_096_gen_community_honor', 'การสนับสนุนทุนฝึกอาชีพให้เยาวชนขาดโอกาส', 'ผู้ที่ประสบความสำเร็จแล้วสามารถช่วยเปิดทางให้คนรุ่นหลังได้', 'สร้างชื่อเสียงทางสังคมที่ยั่งยืน'],
  ['49', 'mobility', 204, 720, 'friend', 'bp_investigate_research_data', 'bp_apply_for_specialist_post', 'fu_097_gen_research_foundation', 'โครงการวิจัยประยุกต์เปิดรับผู้ร่วมพัฒนา', 'ผลงานวิจัยที่ผ่านการพิสูจน์ช่วยสร้างเกียรติภูมิทางวิชาการ', 'ยกระดับสถานะทางวิชาชีพและสังคม'],
  ['50', 'mobility', 228, 780, 'guildmate', 'bp_audit_contract_terms', 'bp_observe_world_quietly', 'fu_094_gen_business_estate_transfer', 'การประเมินผลประกอบการและคู่แข่งในตลาดท้องถิ่น', 'การแข่งขันที่เพิ่มขึ้นเรียกร้องให้ปรับปรุงคุณภาพและต้นทุน', 'รักษาความอยู่รอดของกิจการในระยะยาว'],
  ['51', 'public_opinion', 192, 780, 'friend', 'bp_ask_info_direct', 'bp_negotiate_diplomatic_truce', 'fu_085_hunter_global_accord_impact', 'เวทีรับฟังความคิดเห็นเรื่องคุณภาพบริการสาธารณะ', 'ประชาชนใน {cityName} แสดงมุมมองหลากหลายเรื่องโรงเรียนและโรงพยาบาล', 'เสียงสะท้อนที่อาจนำไปสู่โครงการพัฒนาใหม่'],
  ['52', 'public_opinion', 204, 780, 'guildmate', 'bp_investigate_research_data', 'bp_ask_info_org_records', 'fu_085_hunter_global_accord_impact', 'ข่าวลือเกี่ยวกับองค์กรใหญ่ใน {cityName}', 'คำบอกเล่าที่ยังไม่ผ่านการตรวจสอบทำให้ความเชื่อมั่นผันผวน', 'แยกแยะข้อเท็จจริงออกจากข่าวลือก่อนตัดสินใจ'],
  ['53', 'public_opinion', 216, 840, 'mentor', 'bp_accept_project_role', 'bp_negotiate_diplomatic_truce', 'fu_100_gen_diplomatic_peace_legacy', 'ข้อเสนอริเริ่มขยายมาตรฐานสวัสดิการชุมชน', 'กลุ่มพลเมืองรวบรวมรายชื่อและทรัพยากรเสนอแนวทางต่อสภาท้องถิ่น', 'กระบวนการเจรจาความเปลี่ยนแปลงทางสังคมอย่างสันติ'],
  ['54', 'public_opinion', 180, 720, 'friend', 'bp_observe_world_quietly', 'bp_ask_info_direct', 'fu_096_gen_community_honor', 'การอภิปรายเรื่องผลกระทบของเทคโนโลยีใหม่ต่อแรงงาน', 'คนในสังคมมีทั้งผู้สนับสนุนและผู้กังวลต่อการเปลี่ยนแปลงอาชีพ', 'เตรียมความพร้อมรับมือความเปลี่ยนแปลงทางเศรษฐกิจ'],
  ['55', 'public_opinion', 228, 840, 'guildmate', 'bp_negotiate_role_scope', 'bp_accept_commitment_std', 'fu_096_gen_community_honor', 'การประเมินความโปร่งใสของสมาคมท้องถิ่น', 'สมาชิกขอให้เปิดเผยรายงานงบประมาณและผลการดำเนินงาน', 'รักษาระดับความไว้วางใจในสถาบัน'],
  ['56', 'reputation', 192, 780, 'friend', 'bp_honor_past_callback', 'bp_accept_commitment_std', 'fu_096_gen_community_honor', 'ชื่อเสียงของคุณใน {cityName} เป็นที่พูดถึงในย่าน', 'ผลงานและความช่วยเหลือที่ผ่านมาเริ่มสร้างความน่าเชื่อถือในท้องถิ่น', 'โอกาสความร่วมมือใหม่จากคนที่รู้จักผลงานจริง'],
  ['57', 'reputation', 216, 780, 'mentor', 'bp_ask_info_org_records', 'bp_apply_for_specialist_post', 'fu_042_friend_joins_org_project', 'ชื่อเสียงสายวิชาชีพยังไม่เป็นที่รู้จักในต่างภูมิภาค', 'การพิสูจน์ตนเองในเมืองใหม่ต้องอาศัยเอกสารรับรองและผลงานจริง', 'เรียนรู้ว่าการยอมรับต้องสร้างผ่านช่องทางจริง'],
  ['58', 'generational', 360, 960, 'parent', 'bp_honor_past_callback', 'bp_accept_family_duty', 'fu_091_gen_heir_taught_knowledge', 'การถ่ายทอดประสบการณ์ชีวิตให้คนรุ่นถัดไป', 'เยาวชนในครอบครัวถามถึงเส้นทางการตัดสินใจที่ผ่านมาของคุณ', 'ส่งต่อบทเรียนโดยเปิดโอกาสให้รุ่นใหม่เลือกทางของตน'],
  ['59', 'generational', 420, 960, 'mentor', 'bp_establish_academy_school', 'bp_offer_financial_grant', 'fu_092_gen_manual_preserved', 'การวางแผนส่งต่อกิจการหรือสถาบันสู่ผู้ดูแลรุ่นใหม่', 'เตรียมความพร้อมด้านบุคลากรและงบประมาณเพื่อให้สถาบันยืนยาว', 'ความต่อเนื่องของสังคมข้ามชั่วอายุคน'],
  ['60', 'generational', 480, 960, 'friend', 'bp_adapt_post_retirement', 'bp_honor_past_callback', 'fu_098_gen_family_chronicle_read', 'ชีวิตวัยเกษียณกับบทบาทที่ปรึกษาชุมชน', 'ลดภาระงานประจำและหันมาดูแลสุขภาพพร้อมให้คำปรึกษาคนรุ่นหลัง', 'ความสงบสุขและคุณค่าในช่วงปลายชีวิต']
];

const ISEKAI_SOCIAL_SPECS_60: Array<[string, string, number, number, string, string, string, string, string, string, string]> = [
  ['01', 'isekai_edu', 144, 320, 'mentor', 'bp_ask_info_direct', 'bp_accept_apprenticeship', 'fu_001_study_habit_gain', 'ปราชญ์เวทพเนจรแวะพักที่ {cityName}', 'ผู้เชี่ยวชาญศาสตร์เวทเปิดสอนพื้นฐานแก่เยาวชนในพื้นที่ที่ไม่มีสำนักใหญ่', 'โอกาสเข้าถึงความรู้เวทมนตร์จากผู้สอนจริง'],
  ['02', 'isekai_edu', 156, 360, 'friend', 'bp_apply_for_entry_role', 'bp_ask_info_org_records', 'fu_041_friend_graduates_and_applies', 'รอบคัดเลือกทุนสำนักเวทศิลาดารา', 'สำนักเวทเปิดรับผู้มีใจรักการเรียนรู้จากทุกฐานะเข้าสอบคัดเลือก', 'เส้นทางนักเวทที่วัดกันด้วยความเข้าใจจริง'],
  ['03', 'isekai_edu', 168, 480, 'mentor', 'bp_investigate_mana_anomaly', 'bp_accept_project_role', 'fu_012_research_peer_feedback', 'หอสมุดเวทมนตร์เปิดห้องตำราโบราณให้ค้นคว้า', 'เอกสารการประยุกต์เวทมนตร์เพื่อการเกษตรได้รับอนุญาตให้ศึกษา', 'องค์ความรู้ที่ช่วยพัฒนาทั้งตนเองและชุมชน'],
  ['04', 'isekai_edu', 144, 300, 'parent', 'bp_accept_family_duty', 'bp_ask_info_direct', 'fu_091_gen_heir_taught_knowledge', 'การเตรียมตัวสู่พิธีรับพรตามธรรมเนียมท้องถิ่น', 'ครอบครัวอธิบายความหมายและขั้นตอนของพิธีรับพรในวัฒนธรรมของตน', 'ความเข้าใจรากเหง้าและธรรมเนียมก่อนก้าวสู่วัย 12 ปีขึ้นไป'],
  ['05', 'isekai_edu', 180, 540, 'mentor', 'bp_develop_custom_technique', 'bp_investigate_research_data', 'fu_093_gen_academy_continuity', 'สภาสำนักเวทเปิดเวทีสอบเทียบวงเวทพื้นฐาน', 'นักศึกษาเวทนำเสนอแนวคิดการควบคุมมานาอย่างประหยัดพลังงาน', 'พัฒนาทักษะและสร้างชื่อเสียงในวงวิชาการ'],
  ['06', 'isekai_edu', 168, 480, 'friend', 'bp_ask_info_direct', 'bp_accept_apprenticeship', 'fu_099_gen_craft_lineage', 'หอสมุนไพรซิลแวนเปิดอบรมการปรุงยารักษาโรค', 'เภสัชกรถ่ายทอดความรู้สมุนไพรเพื่อใช้ดูแลสุขภาพชาวบ้าน', 'ทักษะการแพทย์พื้นบ้านที่มีคุณค่าสูง'],
  ['07', 'isekai_edu', 204, 600, 'mentor', 'bp_establish_academy_school', 'bp_offer_financial_grant', 'fu_093_gen_academy_continuity', 'ข้อเสนอจัดตั้งโรงเรียนสอนอ่านเขียนและเลขในหมู่บ้าน', 'หลายครัวเรือนชนบทยังขาดโอกาสเข้าถึงการเรียนขั้นพื้นฐาน', 'ยกระดับการศึกษาของภูมิภาคในระยะยาว'],
  ['08', 'isekai_edu', 192, 540, 'guildmate', 'bp_ask_info_org_records', 'bp_accept_commitment_std', 'fu_041_friend_graduates_and_applies', 'การแลกเปลี่ยนศิษย์ระหว่างสำนักเวทและสมาคมช่าง', 'ผสานความรู้มานาเข้ากับงานวิศวกรรมโลหะและรูน', 'เกิดความเชี่ยวชาญข้ามสาขาที่หายาก'],
  ['09', 'isekai_edu', 180, 480, 'friend', 'bp_comfort_friend_listening', 'bp_offer_financial_grant', 'fu_041_friend_graduates_and_applies', 'ศิษย์ร่วมสำนักจากชนบทประสบปัญหาค่าตำรา', 'ต้นทุนอุปกรณ์ฝึกเวทและที่พักในนครหลวงสูงกว่าที่คาดไว้', 'น้ำใจที่ช่วยเปิดอนาคตของเพื่อนนักเวท'],
  ['10', 'isekai_edu', 240, 780, 'mentor', 'bp_develop_custom_technique', 'bp_honor_past_callback', 'fu_092_gen_manual_preserved', 'การเรียบเรียงตำราพื้นฐานเวทมนตร์ภาษาสามัญ', 'แปลศัพท์อักษรเวทให้ชาวบ้านและผู้เริ่มต้นศึกษาเข้าใจง่ายขึ้น', 'ลดช่องว่างการเข้าถึงความรู้ในอาณาจักร'],
  ['11', 'isekai_craft', 156, 540, 'mentor', 'bp_accept_apprenticeship', 'bp_craft_prototype_item', 'fu_099_gen_craft_lineage', 'โรงหลอมขุนเขาเหล็กเปิดรับศิษย์ฝึกงานช่างรูน', 'ช่างอาวุโสคัดเลือกผู้มีความอดทนและความละเอียดรอบคอบ', 'เส้นทางช่างฝีมือที่ได้รับการยอมรับทั่วแคว้น'],
  ['12', 'isekai_craft', 180, 660, 'guildmate', 'bp_craft_prototype_item', 'bp_offer_equipment_repair', 'fu_099_gen_craft_lineage', 'การประกวดประทับตราคุณภาพงานช่างประจำปี', 'สมาคมช่างประเมินความทนทานและความปลอดภัยของเครื่องมือจริง', 'ใบรับรองมาตรฐานที่เพิ่มมูลค่าผลงาน'],
  ['13', 'isekai_craft', 192, 660, 'friend', 'bp_investigate_market_prices', 'bp_establish_small_venture', 'fu_094_gen_business_estate_transfer', 'ความต้องการเครื่องมือเกษตรและเกวียนขนส่งพุ่งสูง', 'ชุมชนชนบทขยายพื้นที่เพาะปลูกและต้องการเครื่องมือคุณภาพดี', 'โอกาสทางอาชีพของช่างไม้และช่างเหล็ก'],
  ['14', 'isekai_craft', 204, 720, 'guildmate', 'bp_establish_joint_partnership', 'bp_negotiate_trade_route', 'fu_099_gen_craft_lineage', 'ข้อเสนอร่วมผลิตโคมมานาให้สภาเมือง {cityName}', 'เมืองต้องการระบบส่องสว่างที่ปลอดภัยและบำรุงรักษาง่าย', 'สร้างชื่อเสียงและรายได้ให้ชุมชนช่างฝีมือ'],
  ['15', 'isekai_craft', 168, 600, 'friend', 'bp_offer_equipment_repair', 'bp_ask_info_direct', 'fu_099_gen_craft_lineage', 'การซ่อมแซมเครื่องมือและเกราะให้กองคาราวาน', 'คาราวานที่ผ่านมามีความจำเป็นเร่งด่วนก่อนออกเดินทางต่อ', 'สร้างลูกค้าประจำและข่าวสารจากต่างแดน'],
  ['16', 'isekai_craft', 216, 720, 'mentor', 'bp_audit_contract_terms', 'bp_craft_prototype_item', 'fu_099_gen_craft_lineage', 'การทดสอบสูตรยาสมุนไพรรักษาไข้ฤดูหนาว', 'หอสมุนไพรต้องการผู้ช่วยตรวจสอบสัดส่วนและความปลอดภัยของยา', 'ลดผลกระทบจากโรคระบาดประจำฤดู'],
  ['17', 'isekai_craft', 192, 660, 'guildmate', 'bp_negotiate_compensation', 'bp_investigate_market_prices', 'fu_089_hunter_market_crystal_shift', 'ราคาแร่เหล็กและไม้แปรรูปใน {cityName} ผันผวน', 'อุปทานจากขุนเขาลดลงชั่วคราวส่งผลต่อต้นทุนโรงช่าง', 'บริหารสต็อกและหาคู่ค้าสำรองอย่างรอบคอบ'],
  ['18', 'isekai_craft', 228, 780, 'mentor', 'bp_establish_joint_partnership', 'bp_delegate_org_task', 'fu_099_gen_craft_lineage', 'สมาคมช่างจัดตั้งกองทุนเครื่องมือสำหรับช่างรุ่นใหม่', 'ช่วยให้ช่างจากครอบครัวรายได้น้อยมีอุปกรณ์เริ่มต้นอาชีพ', 'ยกระดับฐานะชุมชนช่างโดยรวม'],
  ['19', 'isekai_craft', 180, 600, 'friend', 'bp_attend_community_festival', 'bp_craft_prototype_item', 'fu_096_gen_community_honor', 'งานแสดงสินค้าหัตถกรรมและรูนแห่ง {cityName}', 'ผู้ซื้อจากหลายแคว้นเดินทางมาชมผลงานของช่างท้องถิ่น', 'โอกาสขยายชื่อเสียงข้ามภูมิภาค'],
  ['20', 'isekai_craft', 240, 780, 'guildmate', 'bp_develop_custom_technique', 'bp_audit_contract_terms', 'fu_099_gen_craft_lineage', 'การจดทะเบียนแบบแปลนกลไกชลประทานในสมาคมช่าง', 'บันทึกผลงานเพื่อป้องกันการคัดลอกและส่งเสริมการนำไปใช้อย่างเป็นธรรม', 'สร้างมรดกทางวิศวกรรมของชุมชน'],
  ['21', 'isekai_trade', 180, 660, 'guildmate', 'bp_negotiate_trade_route', 'bp_investigate_market_prices', 'fu_094_gen_business_estate_transfer', 'กองคาราวานเมืองท่าอาซูร์เดินทางมาถึง {cityName}', 'สินค้านำเข้าและข่าวสารจากเมืองชายฝั่งเปิดโอกาสการค้าใหม่', 'กำไรจากการแลกเปลี่ยนและการเรียนรู้วัฒนธรรม'],
  ['22', 'isekai_trade', 192, 660, 'friend', 'bp_join_escort_expedition', 'bp_negotiate_compensation', 'fu_042_friend_joins_org_project', 'สมาพันธ์พ่อค้าประกาศรับผู้คุ้มกันและผู้ช่วยบัญชีคาราวาน', 'การเดินทางข้ามทุ่งต้องอาศัยทั้งความระมัดระวังและการจัดการเสบียง', 'รายได้และประสบการณ์เดินทางข้ามแคว้น'],
  ['23', 'isekai_trade', 204, 720, 'guildmate', 'bp_expand_trade_network', 'bp_audit_contract_terms', 'fu_094_gen_business_estate_transfer', 'ข้อตกลงแลกเปลี่ยนธัญพืชกับแร่เหล็กระหว่างสองเมือง', 'ความแตกต่างของทรัพยากรธรรมชาติสร้างโอกาสการค้าที่ยั่งยืน', 'สร้างความมั่งคั่งและลดภาวะขาดแคลน'],
  ['24', 'isekai_trade', 216, 780, 'mentor', 'bp_negotiate_diplomatic_truce', 'bp_ask_info_org_records', 'fu_100_gen_diplomatic_peace_legacy', 'สภาเมืองหารือภาษีผ่านทางและค่าบำรุงถนนคาราวาน', 'พ่อค้าและเจ้าหน้าที่ท้องถิ่นต้องหาอัตราที่เป็นธรรมต่อทั้งสองฝ่าย', 'ความสมดุลระหว่างรายได้เมืองกับราคาสินค้า'],
  ['25', 'isekai_trade', 180, 600, 'parent', 'bp_accept_family_duty', 'bp_change_life_plan', 'fu_094_gen_business_estate_transfer', 'ร้านค้าประจำครอบครัวชวนเรียนรู้การทำบัญชีและคู่ค้า', 'การเรียนรู้ธุรกิจครอบครัวไม่ได้บังคับให้ต้องสืบทอดทันทีแต่เป็นทักษะสำคัญ', 'เข้าใจเศรษฐกิจจริงตั้งแต่พื้นฐาน'],
  ['26', 'isekai_trade', 228, 780, 'guildmate', 'bp_establish_joint_partnership', 'bp_expand_trade_network', 'fu_094_gen_business_estate_transfer', 'การก่อตั้งคลังสินค้าร่วมของสมาคมพ่อค้า', 'ลดความเสียหายของเสบียงและรักษาเสถียรภาพราคาในฤดูหนาว', 'เสริมความแข็งแกร่งให้ตลาดท้องถิ่น'],
  ['27', 'isekai_trade', 192, 660, 'friend', 'bp_investigate_market_prices', 'bp_observe_world_quietly', 'fu_089_hunter_market_crystal_shift', 'ข่าวลือเรื่องเส้นทางภูเขาถูกหิมะปิดกั้น', 'พ่อค้าบางกลุ่มรีบปรับราคาสินค้าโดยยังไม่ตรวจสอบเส้นทางจริง', 'ตรวจสอบข้อเท็จจริงเพื่อไม่ตกเป็นเหยื่อความตื่นตระหนก'],
  ['28', 'isekai_trade', 240, 840, 'guildmate', 'bp_delegate_org_task', 'bp_negotiate_trade_route', 'fu_094_gen_business_estate_transfer', 'การคัดเลือกตัวแทนสมาพันธ์พ่อค้าประจำเมือง', 'ตำแหน่งนี้ใช้ความน่าเชื่อถือและผลงานทางการค้าเป็นเกณฑ์', 'เพิ่มอิทธิพลในเครือข่ายเศรษฐกิจภูมิภาค'],
  ['29', 'isekai_trade', 204, 720, 'friend', 'bp_attend_community_festival', 'bp_expand_trade_network', 'fu_096_gen_community_honor', 'เทศกาลเรือใบและตลาดนัดต่างวัฒนธรรมเมืองอาซูร์', 'พ่อค้าเอลฟ์ คนแคระ และมนุษย์ร่วมแลกเปลี่ยนสินค้าหายาก', 'สร้างมิตรภาพและเครือข่ายข้ามอาณาจักร'],
  ['30', 'isekai_trade', 216, 720, 'mentor', 'bp_audit_contract_terms', 'bp_negotiate_compensation', 'fu_094_gen_business_estate_transfer', 'การไกล่เกลี่ยข้อพิพาทสัญญาขนส่งสินค้าระหว่างเมือง', 'ความยุติธรรมในการตัดสินข้อตกลงช่วยรักษาความเชื่อมั่นของตลาด', 'สร้างชื่อเสียงด้านความซื่อสัตย์'],
  ['31', 'isekai_social', 180, 720, 'mentor', 'bp_ask_info_org_records', 'bp_negotiate_role_scope', 'fu_100_gen_diplomatic_peace_legacy', 'ขุนนางท้องถิ่นรับฟังข้อเสนอพัฒนาโครงสร้างพื้นฐาน', 'อำนาจตามกฎหมายและหน้าที่ดูแลพื้นที่ต้องสอดคล้องกับความต้องการจริง', 'โอกาสผลักดันโครงการที่เป็นประโยชน์ต่อชาวเมือง'],
  ['32', 'isekai_social', 204, 780, 'guildmate', 'bp_apply_guild_registration', 'bp_accept_commitment_std', 'fu_042_friend_joins_org_project', 'สมาคมนักผจญภัยปรับมาตรฐานการดูแลความปลอดภัยหมู่บ้าน', 'ประสานความร่วมมือระหว่างผู้สำรวจกับหัวหน้าหมู่บ้านชายแดน', 'ลดอันตรายและสร้างความไว้วางใจในชุมชน'],
  ['33', 'isekai_social', 168, 720, 'friend', 'bp_attend_community_festival', 'bp_comfort_friend_listening', 'fu_096_gen_community_honor', 'โรงทานและสถานพยาบาลวิหารศิลาดาราเปิดรับอาสาสมัคร', 'ร่วมดูแลผู้เดินทางและผู้เจ็บป่วยในฤดูหนาวโดยไม่แบ่งแยกชนชั้น', 'น้ำใจและคุณค่าทางสังคมที่จับต้องได้'],
  ['34', 'isekai_social', 240, 840, 'mentor', 'bp_negotiate_diplomatic_truce', 'bp_accept_project_role', 'fu_100_gen_diplomatic_peace_legacy', 'สภาเมืองพิจารณาแต่งตั้งผู้เชี่ยวชาญสามัญชนเป็นที่ปรึกษา', 'การแต่งตั้งตำแหน่งทางกฎหมายพิจารณาจากคุณูปการและความโปร่งใส', 'พิสูจน์ว่าสถานะทางสังคมเปลี่ยนแปลงได้ด้วยความสามารถ'],
  ['35', 'isekai_social', 192, 720, 'friend', 'bp_join_escort_expedition', 'bp_join_support_logistics', 'fu_096_gen_community_honor', 'หมู่บ้านชายแดนขอความร่วมมือสร้างยุ้งฉางสำรอง', 'ความร่วมมือระหว่างนักผจญภัยและเกษตรกรช่วยให้ผ่านฤดูแล้งได้', 'ความมั่นคงทางอาหารของเขตชายแดน'],
  ['36', 'isekai_social', 180, 660, 'parent', 'bp_negotiate_role_scope', 'bp_honor_past_callback', 'fu_098_gen_family_chronicle_read', 'ธรรมเนียมการเลือกเส้นทางชีวิตในครอบครัวขุนนางหรือสามัญชน', 'ชาติกำเนิดกำหนดจุดเริ่มต้นแต่ไม่ได้ผูกขาดความสามารถหรืออนาคต', 'ตัดสินใจอย่างมีศักดิ์ศรีและรับผิดชอบ'],
  ['37', 'isekai_social', 216, 780, 'guildmate', 'bp_form_mission_squad', 'bp_join_support_logistics', 'fu_042_friend_joins_org_project', 'ภารกิจสำรวจเส้นทางปลอดภัยเชื่อมป้อมวาเลเรียกับซิลแวน', 'เส้นทางใหม่ช่วยลดเวลาเดินทางและเพิ่มการแลกเปลี่ยนสมุนไพร', 'ประโยชน์ร่วมกันของสองภูมิภาค'],
  ['38', 'isekai_social', 204, 720, 'friend', 'bp_attend_community_festival', 'bp_ask_info_direct', 'fu_096_gen_community_honor', 'คณะกวีและนักเล่าเรื่องเปิดการแสดงประวัติศาสตร์อาณาจักร', 'ศิลปะและดนตรีช่วยเชื่อมผู้คนจากต่างภูมิหลังเข้าด้วยกัน', 'ความผ่อนคลายและมุมมองใหม่ต่อประวัติศาสตร์'],
  ['39', 'isekai_social', 228, 780, 'mentor', 'bp_investigate_mana_anomaly', 'bp_negotiate_diplomatic_truce', 'fu_100_gen_diplomatic_peace_legacy', 'ข้อถกเถียงเรื่องขอบเขตการใช้เวทมนตร์ในเขตเกษตร', 'ชาวบ้านและนักเวทช่วยกันกำหนดกฎเกณฑ์ที่ปลอดภัยและเป็นธรรม', 'ความร่วมมือระหว่างศาสตร์เวทกับวิถีชีวิตดั้งเดิม'],
  ['40', 'isekai_social', 192, 720, 'friend', 'bp_comfort_friend_listening', 'bp_offer_financial_grant', 'fu_096_gen_community_honor', 'ครอบครัวผู้ย้ายถิ่นจากแดนเหนือมาตั้งรกรากใน {cityName}', 'พวกเขาพกพาความรู้ช่างและภาษาถิ่นติดตัวมาพร้อมความหวังใหม่', 'เสริมความหลากหลายทางวัฒนธรรมของเมือง'],
  ['41', 'isekai_culture', 156, 720, 'friend', 'bp_ask_info_direct', 'bp_attend_community_festival', 'fu_096_gen_community_honor', 'เรียนรู้ภาษาโบราณซิลแวนกับเพื่อนชาวเอลฟ์', 'การเข้าใจภาษาเปิดประตูสู่ตำราพฤกษศาสตร์และมิตรภาพที่ลึกซึ้งขึ้น', 'เพิ่มทักษะการสื่อสารข้ามเผ่าพันธุ์'],
  ['42', 'isekai_culture', 180, 720, 'guildmate', 'bp_ask_info_direct', 'bp_craft_prototype_item', 'fu_099_gen_craft_lineage', 'ธรรมเนียมการดื่มและแลกเปลี่ยนสัจจะของช่างขุนเขา', 'ความซื่อสัตย์ต่อคำพูดสำคัญกว่าตำแหน่งหรือทรัพย์สิน', 'สร้างมิตรภาพที่ยั่งยืนกับชุมชนช่าง'],
  ['43', 'isekai_culture', 168, 720, 'friend', 'bp_attend_community_festival', 'bp_comfort_friend_listening', 'fu_096_gen_community_honor', 'คืนเล่าตำนานข้างกองไฟของชาวทุ่งกว้าง', 'เรียนรู้เรื่องราวการอพยพและการอยู่ร่วมกับธรรมชาติอย่างเคารพ', 'เข้าใจคุณค่าของวัฒนธรรมชนเผ่า'],
  ['44', 'isekai_culture', 204, 780, 'mentor', 'bp_investigate_research_data', 'bp_honor_past_callback', 'fu_098_gen_family_chronicle_read', 'การเปรียบเทียบพงศาวดารระหว่างโซลาริสกับดราโกเนีย', 'เหตุการณ์ประวัติศาสตร์เดียวกันถูกบันทึกจากมุมมองต่างวัฒนธรรม', 'พัฒนาวิจารณญาณและความเข้าใจประวัติศาสตร์'],
  ['45', 'isekai_culture', 192, 720, 'friend', 'bp_attend_community_festival', 'bp_ask_info_direct', 'fu_096_gen_community_honor', 'พิธีขอบคุณฤดูเก็บเกี่ยวร่วมกันของหลายหมู่บ้าน', 'ชุมชนที่เคยต่างคนต่างอยู่หันมาร่วมจัดงานและแลกเปลี่ยนอาหาร', 'ลดช่องว่างและความหวาดระแวงระหว่างพื้นที่'],
  ['46', 'isekai_culture', 216, 780, 'mentor', 'bp_negotiate_diplomatic_truce', 'bp_ask_info_org_records', 'fu_100_gen_diplomatic_peace_legacy', 'แนวคิดความเชื่อที่ต่างกันในสภาเมือง {cityName}', 'ผู้ศรัทธาวิหารและนักปรัชญาอิสระร่วมกันทำงานสาธารณะได้โดยไม่บังคับความเชื่อ', 'เสรีภาพทางความเชื่อและความร่วมมือเพื่อส่วนรวม'],
  ['47', 'isekai_culture', 180, 720, 'friend', 'bp_craft_prototype_item', 'bp_attend_community_festival', 'fu_099_gen_craft_lineage', 'การผสมผสานสูตรชาสมุนไพรซิลแวนเข้ากับวัฒนธรรมเมืองท่า', 'วัฒนธรรมอาหารใหม่เกิดจากการแลกเปลี่ยนอย่างเป็นธรรมชาติ', 'การแพร่กระจายวัฒนธรรมที่มีชีวิต'],
  ['48', 'isekai_culture', 204, 720, 'guildmate', 'bp_ask_info_direct', 'bp_negotiate_role_scope', 'fu_096_gen_community_honor', 'มารยาทการเจรจาในราชสำนักกับตลาดการค้า', 'ปรับวิธีการสื่อสารให้เหมาะสมกับบริบทโดยไม่สูญเสียความเป็นตัวเอง', 'เพิ่มประสิทธิภาพการประสานงานกับทุกกลุ่ม'],
  ['49', 'isekai_culture', 228, 780, 'parent', 'bp_honor_past_callback', 'bp_accept_family_duty', 'fu_098_gen_family_chronicle_read', 'การสืบทอดนามสกุลและตราประจำตระกูลตามธรรมเนียม', 'ครอบครัวบันทึกประวัติการตั้งชื่อและการแต่งงานข้ามวัฒนธรรมอย่างถูกต้อง', 'รักษาอัตลักษณ์และสายใยตระกูล'],
  ['50', 'isekai_culture', 240, 840, 'mentor', 'bp_establish_academy_school', 'bp_honor_past_callback', 'fu_093_gen_academy_continuity', 'หอจดหมายเหตุอาณาจักรเชิญบันทึกเรื่องราววิถีชีวิตยุคนี้', 'เรื่องราวของคนธรรมดาและช่างฝีมือมีคุณค่าไม่แพ้เรื่องราวของราชวงศ์', 'ส่งต่อความจริงของยุคสมัยสู่คนรุ่นหลัง'],
  ['51', 'isekai_world', 216, 840, 'mentor', 'bp_contribute_world_research', 'bp_investigate_mana_anomaly', 'fu_097_gen_research_foundation', 'โครงการโครงข่ายสื่อนำมานาเพื่อชุมชนเริ่มทดลองใช้งาน', 'นักวิจัยและช่างร่วมมือกันนำเทคโนโลยีเวทมาช่วยด้านชลประทาน', 'ความก้าวหน้าทางอารยธรรมที่เกิดจากการวิจัยจริง'],
  ['52', 'isekai_world', 204, 780, 'guildmate', 'bp_join_support_logistics', 'bp_offer_financial_grant', 'fu_096_gen_community_honor', 'ภาวะภัยแล้งในแคว้นใกล้เคียงทำให้เกิดการย้ายถิ่นชั่วคราว', 'ชุมชน {cityName} ร่วมกันจัดสรรเสบียงและที่พักชั่วคราวอย่างเป็นระบบ', 'บททดสอบน้ำใจและการบริหารทรัพยากร'],
  ['53', 'isekai_world', 228, 840, 'mentor', 'bp_negotiate_diplomatic_truce', 'bp_contribute_world_defense', 'fu_100_gen_diplomatic_peace_legacy', 'ข้อตกลงแลกเปลี่ยนนักวิชาการระหว่างอาณาจักร', 'การเปิดพรมแดนความรู้ช่วยลดความขัดแย้งและเพิ่มนวัตกรรม', 'สันติภาพและการพัฒนาที่ยั่งยืน'],
  ['54', 'isekai_world', 240, 840, 'guildmate', 'bp_establish_joint_partnership', 'bp_expand_trade_network', 'fu_094_gen_business_estate_transfer', 'เมือง {cityName} ขยับสถานะสู่ศูนย์กลางการค้าภูมิภาค', 'การลงทุนและโครงสร้างพื้นฐานตลอดหลายปีเริ่มออกดอกออกผล', 'โอกาสใหม่พร้อมความท้าทายเรื่องค่าครองชีพ'],
  ['55', 'isekai_world', 216, 780, 'friend', 'bp_observe_world_quietly', 'bp_ask_info_org_records', 'fu_096_gen_community_honor', 'การเปลี่ยนผู้นำสมาคมและองค์กรตามกฎสืบทอด', 'องค์กรในโลกยังคงเดินหน้าและเปลี่ยนผ่านผู้นำอย่างเป็นระบบ', 'ปรับความสัมพันธ์กับผู้นำรุ่นใหม่'],
  ['56', 'isekai_world', 252, 900, 'mentor', 'bp_establish_academy_school', 'bp_accept_project_role', 'fu_093_gen_academy_continuity', 'รุ่นศิษย์จากโรงเรียนที่คุณเคยสนับสนุนเริ่มรับใช้ชุมชน', 'การลงทุนด้านการศึกษาเมื่อหลายปีก่อนเปลี่ยนแปลงภูมิภาคอย่างแท้จริง', 'ผลลัพธ์ระยะยาวข้ามชั่วอายุคน'],
  ['57', 'isekai_world', 192, 780, 'friend', 'bp_investigate_market_prices', 'bp_change_life_plan', 'fu_089_hunter_market_crystal_shift', 'ชุมชนบางแห่งชะลอตัวเมื่อเส้นทางค้าขายเปลี่ยนทิศ', 'เมืองไม่ได้เติบโตทุกแห่งเสมอไป ต้องปรับตัวตามสภาพเศรษฐกิจจริง', 'ตัดสินใจระหว่างฟื้นฟูพื้นที่หรือย้ายถิ่น'],
  ['58', 'isekai_world', 264, 900, 'mentor', 'bp_contribute_world_research', 'bp_honor_past_callback', 'fu_092_gen_manual_preserved', 'การก่อตั้งทุนวิจัยเพื่อความมั่นคงทางอาหารของอาณาจักร', 'เชื่อมโยงนักพฤกษศาสตร์ซิลแวนกับเกษตรกรทุ่งกว้าง', 'ลดความเสี่ยงภาวะขาดแคลนในรุ่นลูกหลาน'],
  ['59', 'isekai_world', 360, 960, 'parent', 'bp_honor_past_callback', 'bp_accept_family_duty', 'fu_091_gen_heir_taught_knowledge', 'การพาทายาทเยี่ยมชมสถานที่ที่เคยร่วมสร้างในอดีต', 'ให้คนรุ่นหลังเห็นร่องรอยการทำงานและความเปลี่ยนแปลงของสังคมจริง', 'แรงบันดาลใจที่ไม่บังคับเส้นทางชีวิต'],
  ['60', 'isekai_world', 420, 960, 'mentor', 'bp_adapt_post_retirement', 'bp_honor_past_callback', 'fu_098_gen_family_chronicle_read', 'การสรุปบทเรียนชีวิตในโลกต่างมิติให้สภาชุมชน', 'แบ่งปันมุมมองการสร้างสังคมที่เปิดกว้างและเป็นธรรม', 'มรดกทางปัญญาที่ยังคงอยู่ต่อไป']
];

const HUNTER_SOCIAL_SPECS_60: Array<[string, string, number, number, string, string, string, string, string, string, string]> = [
  // Pre-Gate & General Modern Society (30 — era: 'any' or 'pre_first_gate')
  ['01', 'hunter_modern', 144, 240, 'friend', 'bp_ask_info_direct', 'bp_accept_commitment_std', 'fu_001_study_habit_gain', 'ชมรมวิทยาศาสตร์โรงเรียน {cityName} เปิดรับโครงงาน', 'นักเรียนร่วมกันออกแบบโครงงานแก้ปัญหาสิ่งแวดล้อมในย่าน', 'ฝึกการทำงานเป็นทีมและค้นพบความถนัด'],
  ['02', 'hunter_modern', 180, 300, 'mentor', 'bp_apply_for_entry_role', 'bp_ask_info_org_records', 'fu_041_friend_graduates_and_applies', 'งานแนะแนวศึกษาต่อและทุนมหาวิทยาลัย', 'มหาวิทยาลัยและมูลนิธิเปิดให้ข้อมูลหลักสูตรและทุนเรียนดีขาดแคลน', 'วางแผนเส้นทางการศึกษาอย่างมีข้อมูล'],
  ['03', 'hunter_modern', 192, 480, 'guildmate', 'bp_apply_for_specialist_post', 'bp_negotiate_compensation', 'fu_042_friend_joins_org_project', 'ตลาดงานเทคโนโลยีและวิศวกรรมใน {cityName} ขยายตัว', 'บริษัทและนิคมอุตสาหกรรมเปิดรับบุคลากรที่มีทักษะปฏิบัติจริง', 'โอกาสก้าวหน้าทางอาชีพในโลกยุคใหม่'],
  ['04', 'hunter_modern', 168, 420, 'friend', 'bp_attend_community_festival', 'bp_comfort_friend_listening', 'fu_096_gen_community_honor', 'โครงการอาสาสมัครสอนหนังสือเยาวชนวันหยุด', 'นักศึกษาและคนวัยทำงานช่วยลดช่องว่างทางการเรียนรู้ในชุมชน', 'ความภาคภูมิใจและเครือข่ายเพื่อนใหม่'],
  ['05', 'hunter_modern', 204, 600, 'mentor', 'bp_investigate_research_data', 'bp_accept_project_role', 'fu_012_research_peer_feedback', 'โครงการวิทยาศาสตร์พลเมืองตรวจคุณภาพอากาศ {cityName}', 'ประชาชนร่วมเก็บข้อมูลเพื่อเสนอแผนพัฒนาขนส่งสาธารณะ', 'ยกระดับคุณภาพชีวิตเมืองด้วยข้อมูลจริง'],
  ['06', 'hunter_modern', 192, 540, 'parent', 'bp_audit_contract_terms', 'bp_accept_family_duty', 'fu_089_hunter_market_crystal_shift', 'การวางแผนค่าเช่าบ้านและค่าครองชีพในมหานคร', 'ค่าใช้จ่ายในเมืองใหญ่สูงกว่าชานเมืองแต่ใกล้สถานศึกษาและที่ทำงาน', 'จัดการงบประมาณครัวเรือนอย่างสมดุล'],
  ['07', 'hunter_modern', 216, 660, 'guildmate', 'bp_establish_small_venture', 'bp_investigate_market_prices', 'fu_094_gen_business_estate_transfer', 'ตลาดเกษตรอินทรีย์เชื่อมตรงชนบทสู่มหานคร', 'สหกรณ์ท้องถิ่นหาพันธมิตรด้านโลจิสติกส์และการตลาด', 'สร้างรายได้ที่เป็นธรรมให้เกษตรกร'],
  ['08', 'hunter_modern', 180, 600, 'friend', 'bp_attend_community_festival', 'bp_ask_info_direct', 'fu_096_gen_community_honor', 'เทศกาลสงกรานต์และงานรวมญาติประจำปี', 'ผู้คนที่ย้ายไปทำงานต่างเมืองเดินทางกลับมาพบครอบครัว', 'รักษาสายใยครอบครัวและวัฒนธรรมดั้งเดิม'],
  ['09', 'hunter_modern', 204, 660, 'mentor', 'bp_ask_info_direct', 'bp_accept_apprenticeship', 'fu_041_friend_graduates_and_applies', 'ความร่วมมือวิทยาลัยอาชีวะกับท่าเรือบูรพา', 'หลักสูตรฝึกงานแบบมีรายได้ช่วยให้เยาวชนมีอาชีพมั่นคงเร็วขึ้น', 'ทางเลือกการเติบโตที่ไม่ได้มีแค่มหาวิทยาลัย'],
  ['10', 'hunter_modern', 216, 720, 'guildmate', 'bp_establish_joint_partnership', 'bp_audit_contract_terms', 'fu_094_gen_business_estate_transfer', 'การแลกเปลี่ยนมาตรฐานวิศวกรรมกับชุมชนช่างญี่ปุ่น', 'แนวคิดปรับปรุงคุณภาพต่อเนื่องช่วยลดข้อผิดพลาดในการผลิต', 'เรียนรู้วัฒนธรรมการทำงานข้ามชาติ'],
  ['11', 'hunter_modern', 192, 660, 'friend', 'bp_ask_info_direct', 'bp_attend_community_festival', 'fu_096_gen_community_honor', 'กลุ่มติวและแนะแนวของเครือข่ายศิษย์เก่า', 'รุ่นพี่ในสายงานต่าง ๆ แบ่งปันประสบการณ์สมัครงานและทุนวิจัย', 'เข้าถึงข้อมูลเชิงลึกจากผู้มีประสบการณ์จริง'],
  ['12', 'hunter_modern', 228, 780, 'mentor', 'bp_negotiate_trade_route', 'bp_expand_trade_network', 'fu_094_gen_business_estate_transfer', 'สมาคมการค้าจัดเวทีเชื่อมธุรกิจชุมชนกับตลาดส่งออก', 'ผู้ประกอบการรายย่อยได้เรียนรู้มาตรฐานสัญญาและบัญชีสากล', 'ขยายโอกาสเติบโตทางเศรษฐกิจ'],
  ['13', 'hunter_modern', 204, 720, 'friend', 'bp_accept_project_role', 'bp_offer_financial_grant', 'fu_096_gen_community_honor', 'โครงการแพทย์ทางไกลเชื่อมต่อคลินิกชนบทกับโรงพยาบาลใหญ่', 'เทคโนโลยีการสื่อสารช่วยลดข้อจำกัดด้านระยะทางในการรักษา', 'เพิ่มการเข้าถึงบริการสุขภาพของภูมิภาค'],
  ['14', 'hunter_modern', 180, 660, 'parent', 'bp_negotiate_role_scope', 'bp_change_life_plan', 'fu_098_gen_family_chronicle_read', 'การตัดสินใจเลือกสาขาเรียนระหว่างความมั่นคงกับความชอบ', 'ครอบครัวแลกเปลี่ยนมุมมองเรื่องอนาคตอาชีพในสังคมที่เปลี่ยนเร็ว', 'เลือกเส้นทางชีวิตด้วยข้อมูลและความเข้าใจ'],
  ['15', 'hunter_modern', 216, 720, 'guildmate', 'bp_investigate_research_data', 'bp_contribute_world_research', 'fu_097_gen_research_foundation', 'นิคมวิจัยภาคเหนือเปิดรับผู้ช่วยโครงการพลังงานสะอาด', 'การวิจัยโครงข่ายพลังงานช่วยลดต้นทุนไฟฟ้าของทั้งเมือง', 'มีส่วนร่วมในความก้าวหน้าทางวิทยาศาสตร์'],
  ['16', 'hunter_modern', 192, 720, 'friend', 'bp_attend_community_festival', 'bp_comfort_friend_listening', 'fu_096_gen_community_honor', 'ชมรมกีฬาและวิ่งการกุศลประจำเขต {cityName}', 'คนทุกอาชีพมารวมตัวออกกำลังกายและระดมทุนซื้ออุปกรณ์การแพทย์', 'สุขภาพกายใจและมิตรภาพนอกที่ทำงาน'],
  ['17', 'hunter_modern', 228, 780, 'mentor', 'bp_negotiate_diplomatic_truce', 'bp_ask_info_org_records', 'fu_085_hunter_global_accord_impact', 'ประชาพิจารณ์โครงการขยายรถไฟฟ้าเชื่อมต่อชานเมือง', 'ชาวบ้านและผู้ประกอบการร่วมเสนอจุดจอดและค่าโดยสารที่เหมาะสม', 'การมีส่วนร่วมของพลเมืองในการพัฒนาเมือง'],
  ['18', 'hunter_modern', 204, 720, 'friend', 'bp_ask_info_direct', 'bp_change_life_plan', 'fu_041_friend_graduates_and_applies', 'คอร์สอบรมทักษะดิจิทัลสำหรับคนเปลี่ยนสายอาชีพ', 'ศูนย์การเรียนรู้ชุมชนช่วยให้แรงงานปรับตัวทันเทคโนโลยีใหม่', 'เพิ่มความมั่นคงและโอกาสเลื่อนขั้น'],
  ['19', 'hunter_modern', 240, 840, 'guildmate', 'bp_delegate_org_task', 'bp_negotiate_role_scope', 'fu_042_friend_joins_org_project', 'การวางนโยบายความสมดุลระหว่างงานและครอบครัวในองค์กร', 'พนักงานร่วมกันเสนอรูปแบบการทำงานที่ยืดหยุ่นและมีประสิทธิภาพ', 'วัฒนธรรมองค์กรที่ดีต่อสุขภาพระยะยาว'],
  ['20', 'hunter_modern', 192, 720, 'friend', 'bp_observe_world_quietly', 'bp_investigate_research_data', 'fu_084_hunter_pre_gate_archive', 'ข่าววิทยาศาสตร์เรื่องความผันผวนสนามแม่เหล็กโลก', 'นักวิจัยบันทึกสัญญาณผิดปกติเล็กน้อยในชั้นบรรยากาศก่อนยุคเปลี่ยนผ่าน', 'ความช่างสังเกตและบันทึกประวัติศาสตร์'],
  ['21', 'hunter_modern', 216, 780, 'mentor', 'bp_offer_financial_grant', 'bp_accept_project_role', 'fu_096_gen_community_honor', 'มูลนิธิชุมชนจัดตั้งห้องสมุดและอินเทอร์เน็ตฟรีในเขตชนบท', 'เปิดช่องทางเรียนรู้ให้เด็กในพื้นที่ห่างไกลเข้าถึงข้อมูลได้มากขึ้น', 'ลดความเหลื่อมล้ำทางการศึกษา'],
  ['22', 'hunter_modern', 180, 660, 'friend', 'bp_attend_community_festival', 'bp_craft_prototype_item', 'fu_096_gen_community_honor', 'นิทรรศการศิลปะและดนตรีร่วมสมัยของคนรุ่นใหม่', 'พื้นที่สร้างสรรค์ช่วยให้เมืองมีชีวิตชีวาและเชื่อมคนต่างวัย', 'แรงบันดาลใจและเครือข่ายสายสร้างสรรค์'],
  ['23', 'hunter_modern', 228, 780, 'guildmate', 'bp_audit_contract_terms', 'bp_ask_info_org_records', 'fu_085_hunter_global_accord_impact', 'การตรวจสอบมาตรฐานความปลอดภัยแรงงานในเขตอุตสาหกรรม', 'สหภาพและผู้ประกอบการร่วมปรับปรุงอุปกรณ์ป้องกันอุบัติเหตุ', 'คุ้มครองชีวิตและสุขภาพของคนทำงาน'],
  ['24', 'hunter_modern', 204, 720, 'parent', 'bp_accept_family_duty', 'bp_comfort_friend_listening', 'fu_098_gen_family_chronicle_read', 'การดูแลสุขภาพผู้สูงอายุในครอบครัวร่วมกับชุมชน', 'ศูนย์ดูแลกลางวันช่วยให้ผู้สูงอายุมีเพื่อนและกิจกรรมที่มีความหมาย', 'ความอบอุ่นและความรับผิดชอบข้ามวัย'],
  ['25', 'hunter_modern', 240, 840, 'mentor', 'bp_contribute_world_research', 'bp_ask_info_org_records', 'fu_097_gen_research_foundation', 'การประชุมวิชาการนานาชาติเพื่อความยั่งยืนของเมือง', 'ผู้เชี่ยวชาญจากหลายประเทศแลกเปลี่ยนแนวทางจัดการทรัพยากร', 'สร้างเครือข่ายความรู้ระดับสากล'],
  ['26', 'hunter_modern', 192, 720, 'friend', 'bp_investigate_market_prices', 'bp_establish_small_venture', 'fu_094_gen_business_estate_transfer', 'กระแสการบริโภคสินค้าท้องถิ่นคุณภาพสูงเติบโต', 'ผู้บริโภคในเมืองให้ความสำคัญกับที่มาและความเป็นธรรมของสินค้า', 'โอกาสของธุรกิจขนาดกลางและย่อม'],
  ['27', 'hunter_modern', 216, 780, 'guildmate', 'bp_negotiate_compensation', 'bp_apply_for_specialist_post', 'fu_042_friend_joins_org_project', 'การรับรองใบประกอบวิชาชีพเฉพาะทางประจำปี', 'มาตรฐานวิชาชีพช่วยคุ้มครองทั้งผู้ปฏิบัติงานและประชาชนผู้ใช้บริการ', 'ยกระดับความน่าเชื่อถือในสายอาชีพ'],
  ['28', 'hunter_modern', 204, 720, 'friend', 'bp_ask_info_direct', 'bp_attend_community_festival', 'fu_096_gen_community_honor', 'สัปดาห์แลกเปลี่ยนภาษาและวัฒนธรรมเอเชียตะวันออก', 'ชุมชนไทย ญี่ปุ่น เกาหลี และจีนร่วมจัดกิจกรรมเรียนรู้ร่วมกัน', 'เสริมทักษะภาษาและความเข้าใจพหุวัฒนธรรม'],
  ['29', 'hunter_modern', 252, 840, 'mentor', 'bp_honor_past_callback', 'bp_adapt_post_retirement', 'fu_087_hunter_retiree_foundation', 'โครงการที่ปรึกษาอาวุโสช่วยวางแผนธุรกิจให้คนรุ่นใหม่', 'ผู้เกษียณที่มีประสบการณ์ส่งต่อความรู้การบริหารอย่างเป็นระบบ', 'ลดความเสี่ยงล้มเหลวของกิจการใหม่'],
  ['30', 'hunter_modern', 144, 240, 'friend', 'bp_ask_info_direct', 'bp_observe_world_quietly', 'fu_084_hunter_pre_gate_archive', 'การเก็บแคปซูลเวลาของนักเรียนรุ่นก่อนความเปลี่ยนแปลง', 'เพื่อนร่วมชั้นเขียนความฝันและมุมมองต่ออนาคตเก็บไว้เปิดในอีกสิบปี', 'ความทรงจำและความฝันของเพื่อนร่วมชั้นในวันนี้'],
  // Post-First-Gate Hunter Society Transformation (30 — STRICTLY era: 'post_first_gate'!)
  ['31', 'hunter_gate_soc', 144, 720, 'friend', 'bp_investigate_gate_telemetry', 'bp_observe_world_quietly', 'fu_086_hunter_civilian_resilience', 'ชุมชน {cityName} รับมือข่าวสารหลังอุบัติการณ์ First Gate', 'ผู้คนต้องการข้อมูลที่ยืนยันแล้วท่ามกลางข่าวลือจำนวนมาก', 'การตั้งสติและช่วยกันตรวจสอบข้อเท็จจริง'],
  ['32', 'hunter_gate_soc', 168, 720, 'guildmate', 'bp_join_support_logistics', 'bp_accept_commitment_std', 'fu_086_hunter_civilian_resilience', 'การจัดตั้งเครือข่ายอาสาสมัครอพยพพลเรือนในเขต', 'ประชาชนและหน่วยงานท้องถิ่นร่วมซ้อมแผนรับมือเหตุฉุกเฉินอย่างเป็นระบบ', 'ความปลอดภัยของทุกครัวเรือนในย่าน'],
  ['33', 'hunter_gate_soc', 180, 720, 'mentor', 'bp_apply_guild_registration', 'bp_ask_info_org_records', 'fu_042_friend_joins_org_project', 'สำนักงานทะเบียนฮันเตอร์เปิดรับรองมาตรฐานความปลอดภัย', 'การจัดระเบียบหลังยุคเกตช่วยให้การปฏิบัติงานอยู่ภายใต้กฎหมายชัดเจน', 'สร้างความเชื่อมั่นระหว่างพลเรือนและผู้ตื่นพลัง'],
  ['34', 'hunter_gate_soc', 204, 780, 'mentor', 'bp_contribute_world_research', 'bp_investigate_gate_telemetry', 'fu_097_gen_research_foundation', 'ศูนย์วิจัยเปิดโครงการวิเคราะห์พลังงานอีเธอร์เพื่อการแพทย์', 'นักวิจัยไร้พลังและผู้เชี่ยวชาญร่วมมือกันพัฒนาเครื่องมือรักษาผู้ป่วย', 'พิสูจน์คุณค่าของวิทยาศาสตร์ในยุคเกต'],
  ['35', 'hunter_gate_soc', 192, 720, 'guildmate', 'bp_craft_prototype_item', 'bp_establish_small_venture', 'fu_089_hunter_market_crystal_shift', 'อุตสาหกรรมอุปกรณ์ป้องกันและเซนเซอร์เกตเปิดรับช่างเทคนิค', 'เกิดอาชีพใหม่จำนวนมากในสายการผลิตและบำรุงรักษาอุปกรณ์', 'เส้นทางอาชีพมั่นคงโดยไม่จำเป็นต้องลงแนวหน้า'],
  ['36', 'hunter_gate_soc', 180, 720, 'friend', 'bp_negotiate_diplomatic_truce', 'bp_ask_info_direct', 'fu_085_hunter_global_accord_impact', 'เวทีเสวนาเรื่องสิทธิพลเรือนและขอบเขตอำนาจผู้ตื่นพลัง', 'สังคมย้ำหลักการว่าพลังพิเศษไม่เท่ากับอำนาจปกครองโดยอัตโนมัติ', 'รักษาความยุติธรรมและสมดุลของสังคม'],
  ['37', 'hunter_gate_soc', 192, 660, 'parent', 'bp_accept_family_duty', 'bp_change_life_plan', 'fu_086_hunter_civilian_resilience', 'ครอบครัวหารือแผนการเงินหลังตลาดงานยุคเกตเปลี่ยนไป', 'บางอาชีพหดตัวแต่สายงานสนับสนุนและบริการสุขภาพเติบโตสูง', 'ปรับตัวทางเศรษฐกิจอย่างรอบคอบ'],
  ['38', 'hunter_gate_soc', 204, 720, 'guildmate', 'bp_investigate_gate_telemetry', 'bp_apply_for_specialist_post', 'fu_088_hunter_academy_curriculum', 'เปิดรับสมัครนักวิเคราะห์ข้อมูลความเสถียรของเกต', 'งานวิเคราะห์ข้อมูลใช้ความแม่นยำทางคณิตศาสตร์และสถิติเป็นหลัก', 'บทบาทสำคัญของผู้เชี่ยวชาญสายวิชาการ'],
  ['39', 'hunter_gate_soc', 216, 780, 'mentor', 'bp_audit_contract_terms', 'bp_negotiate_compensation', 'fu_089_hunter_market_crystal_shift', 'การวางมาตรฐานสัญญาจ้างและประกันสุขภาพในกิลด์', 'คุ้มครองทั้งฮันเตอร์ภาคสนามและเจ้าหน้าที่สนับสนุนอย่างเป็นธรรม', 'ยกระดับจรรยาบรรณองค์กรยุคเกต'],
  ['40', 'hunter_gate_soc', 180, 660, 'friend', 'bp_comfort_friend_listening', 'bp_ask_info_direct', 'fu_086_hunter_civilian_resilience', 'เพื่อนที่ไม่ได้ตื่นพลังกังวลเรื่องอนาคตในยุคใหม่', 'ความสำเร็จและเกียรติภูมิในสังคมยังเปิดกว้างในด้านการศึกษา ธุรกิจ และวิจัย', 'ให้กำลังใจและแลกเปลี่ยนโอกาสจริง'],
  ['41', 'hunter_gate_soc', 204, 720, 'guildmate', 'bp_join_gate_survey_team', 'bp_join_support_logistics', 'fu_090_hunter_crisis_coalition_bond', 'การประสานงานส่งกำลังบำรุงและหน่วยแพทย์หน้าพื้นที่เฝ้าระวัง', 'ความสำเร็จของภารกิจขึ้นอยู่กับการวางแผนและการสื่อสารของทั้งทีม', 'ลดความสูญเสียและเสริมความร่วมมือ'],
  ['42', 'hunter_gate_soc', 216, 780, 'mentor', 'bp_establish_hunter_guild', 'bp_delegate_org_task', 'fu_095_gen_guild_reputation_echo', 'ข้อเสนอก่อตั้งองค์กรบริหารภารกิจที่เน้นความโปร่งใส', 'บริหารจัดการกิลด์ด้วยระบบงบประมาณตรวจสอบได้และสวัสดิการครบถ้วน', 'สร้างแบบอย่างองค์กรยุคใหม่'],
  ['43', 'hunter_gate_soc', 192, 720, 'friend', 'bp_investigate_market_prices', 'bp_observe_world_quietly', 'fu_089_hunter_market_crystal_shift', 'ความผันผวนของราคาแกนพลังงานอีเธอร์ในตลาดท้องถิ่น', 'การค้นพบเทคโนโลยีใหม่ส่งผลต่ออุปสงค์และราคาอุปกรณ์', 'วิเคราะห์แนวโน้มเศรษฐกิจด้วยข้อเท็จจริง'],
  ['44', 'hunter_gate_soc', 228, 840, 'mentor', 'bp_contribute_world_research', 'bp_negotiate_diplomatic_truce', 'fu_085_hunter_global_accord_impact', 'ความร่วมมือแลกเปลี่ยนข้อมูลเกตระหว่างศูนย์วิจัยนานาชาติ', 'การแบ่งปันข้อมูลเตือนภัยช่วยปกป้องพลเรือนได้กว้างขวางขึ้น', 'ลดความเสี่ยงวิกฤตระดับภูมิภาค'],
  ['45', 'hunter_gate_soc', 180, 720, 'friend', 'bp_attend_community_festival', 'bp_honor_past_callback', 'fu_086_hunter_civilian_resilience', 'งานรำลึกการเปลี่ยนผ่านยุคเกตและอาสาสมัครชุมชน', 'ผู้คนร่วมขอบคุณแพทย์ ครู นักวิจัย และผู้พิทักษ์ที่ร่วมมือกัน', 'สร้างความสมานฉันท์ในสังคม'],
  ['46', 'hunter_gate_soc', 204, 720, 'guildmate', 'bp_offer_equipment_repair', 'bp_craft_prototype_item', 'fu_089_hunter_market_crystal_shift', 'โรงซ่อมอุปกรณ์สำรวจและชุดป้องกันใน {cityName} ขาดช่าง', 'ความชำนาญด้านวัสดุศาสตร์และวิศวกรรมเป็นที่ต้องการสูง', 'รายได้และชื่อเสียงด้านงานเทคนิค'],
  ['47', 'hunter_gate_soc', 216, 780, 'mentor', 'bp_ask_info_org_records', 'bp_accept_project_role', 'fu_088_hunter_academy_curriculum', 'มหาวิทยาลัยปรับหลักสูตรวิศวกรรมและกฎหมายรองรับยุคเกต', 'เปิดสอนสาขากฎหมายความปลอดภัยและเทคโนโลยีอีเธอร์ประยุกต์', 'สร้างบุคลากรยุคใหม่เข้าสู่สังคม'],
  ['48', 'hunter_gate_soc', 228, 780, 'guildmate', 'bp_negotiate_role_scope', 'bp_change_life_plan', 'fu_083_hunter_injury_instructor_path', 'ผู้บาดเจ็บจากภาคสนามเปลี่ยนบทบาทเป็นผู้ฝึกสอนความปลอดภัย', 'ประสบการณ์จริงถูกส่งต่อเป็นหลักสูตรป้องกันอุบัติเหตุให้รุ่นน้อง', 'เส้นทางอาชีพรองที่ยั่งยืนและมีคุณค่า'],
  ['49', 'hunter_gate_soc', 192, 720, 'friend', 'bp_ask_info_direct', 'bp_offer_financial_grant', 'fu_086_hunter_civilian_resilience', 'กองทุนช่วยเหลือที่อยู่อาศัยสำหรับครอบครัวย้ายจากเขตเสี่ยง', 'ชุมชนและองค์กรร่วมกันจัดหาที่พักและโรงเรียนใหม่ให้เด็ก ๆ', 'รักษาความมั่นคงของครอบครัวในยามเปลี่ยนแปลง'],
  ['50', 'hunter_gate_soc', 240, 840, 'mentor', 'bp_contribute_world_research', 'bp_establish_joint_partnership', 'fu_097_gen_research_foundation', 'โครงการเตาปฏิกรณ์อีเธอร์สะอาดเพื่อไฟฟ้าชุมชน', 'หากวิจัยสำเร็จจะลดต้นทุนพลังงานและมลพิษทั่วภูมิภาค', 'ก้าวกระโดดทางโครงสร้างพื้นฐาน'],
  ['51', 'hunter_gate_soc', 204, 780, 'guildmate', 'bp_audit_contract_terms', 'bp_negotiate_diplomatic_truce', 'fu_085_hunter_global_accord_impact', 'การตรวจสอบข้อร้องเรียนเรื่องการผูกขาดทรัพยากรเกต', 'สภาวิชาชีพและหน่วยงานรัฐเข้าตรวจสอบเพื่อรักษาความเป็นธรรมของตลาด', 'ป้องกันความเหลื่อมล้ำเชิงโครงสร้าง'],
  ['52', 'hunter_gate_soc', 216, 780, 'friend', 'bp_attend_community_festival', 'bp_investigate_gate_telemetry', 'fu_088_hunter_academy_curriculum', 'มหกรรมนวัตกรรมอีเธอร์เพื่อพลเรือนประจำปี', 'แสดงเทคโนโลยีกรองน้ำและอุปกรณ์กู้ภัยที่ต่อยอดจากงานวิจัยเกต', 'ให้สังคมเห็นประโยชน์ที่เป็นรูปธรรม'],
  ['53', 'hunter_gate_soc', 192, 720, 'parent', 'bp_accept_family_duty', 'bp_ask_info_direct', 'fu_086_hunter_civilian_resilience', 'การแนะนำแนวทางความปลอดภัยแก่เยาวชนอายุต่ำกว่า 12 ปี', 'ย้ำว่าเด็กต้องเติบโตในสภาพแวดล้อมที่ปลอดภัยและไม่เกี่ยวข้องกับพื้นที่เสี่ยง', 'ปกป้องวัยเด็กตามมาตรฐานสังคม'],
  ['54', 'hunter_gate_soc', 228, 840, 'mentor', 'bp_apply_for_specialist_post', 'bp_delegate_org_task', 'fu_085_hunter_global_accord_impact', 'คณะกรรมการนโยบายเมืองยุคใหม่เปิดรับตัวแทนภาคประชาชน', 'เปิดให้ทั้งพลเรือนและผู้เชี่ยวชาญร่วมวางแผนพัฒนาเมืองระยะยาว', 'สร้างสมดุลอำนาจและการมีส่วนร่วม'],
  ['55', 'hunter_gate_soc', 240, 840, 'guildmate', 'bp_expand_trade_network', 'bp_establish_joint_partnership', 'fu_094_gen_business_estate_transfer', 'เขตท่าเรือบูรพากลายเป็นศูนย์กลางส่งออกอุปกรณ์ความปลอดภัย', 'การปรับตัวทางอุตสาหกรรมสร้างงานใหม่นับพันตำแหน่ง', 'เศรษฐกิจภูมิภาคฟื้นตัวและเติบโต'],
  ['56', 'hunter_gate_soc', 216, 780, 'friend', 'bp_comfort_friend_listening', 'bp_honor_past_callback', 'fu_090_hunter_crisis_coalition_bond', 'การพบปะเพื่อนร่วมรุ่นหลังผ่านช่วงเปลี่ยนผ่านยุคเกต', 'ทุกคนเลือกเส้นทางที่หลากหลายทั้งนักวิจัย ครู พ่อค้า และฮันเตอร์', 'สะท้อนความหลากหลายของชีวิตในโลกเดียวกัน'],
  ['57', 'hunter_gate_soc', 252, 900, 'mentor', 'bp_adapt_post_retirement', 'bp_offer_financial_grant', 'fu_087_hunter_retiree_foundation', 'การจัดตั้งศูนย์ดูแลและเปลี่ยนผ่านอาชีพสำหรับผู้เกษียณภาคสนาม', 'รองรับการปรับตัวสู่ชีวิตพลเรือนอย่างมีศักดิ์ศรี', 'สวัสดิการระยะยาวของสังคมยุคเกต'],
  ['58', 'hunter_gate_soc', 264, 900, 'mentor', 'bp_investigate_research_data', 'bp_honor_past_callback', 'fu_092_gen_manual_preserved', 'พิพิธภัณฑ์ประวัติศาสตร์ร่วมสมัยจัดแสดงเรื่องราวการปรับตัวของมนุษย์', 'บันทึกว่าสังคมผ่านพ้นยุคเปลี่ยนผ่านได้ด้วยความรู้และความร่วมมือ', 'บทเรียนประวัติศาสตร์สำหรับคนรุ่นต่อไป'],
  ['59', 'hunter_gate_soc', 360, 960, 'parent', 'bp_honor_past_callback', 'bp_accept_family_duty', 'fu_091_gen_heir_taught_knowledge', 'การสนทนากับคนรุ่นลูกที่เกิดมาในโลกยุคเกตโดยสมบูรณ์', 'มุมมองของคนรุ่นใหม่แตกต่างจากคนรุ่นที่เคยอยู่ก่อนเกตแรกอย่างน่าสนใจ', 'ความเข้าใจระหว่างรุ่นในสังคมที่เปลี่ยนไป'],
  ['60', 'hunter_gate_soc', 420, 960, 'mentor', 'bp_establish_academy_school', 'bp_honor_past_callback', 'fu_095_gen_guild_reputation_echo', 'การส่งต่อสถาบันวิจัยและมาตรฐานความปลอดภัยสู่ผู้บริหารรุ่นใหม่', 'สถาบันที่ร่วมสร้างยังคงพัฒนาและรับใช้สังคมต่อเนื่องข้ามรุ่น', 'ความสำเร็จของสังคมที่มีชีวิตอย่างแท้จริง']
];

export const SOCIAL_STORYLET_ARCHETYPES_180: NarrativeStoryletArchetype2[] = [
  ...COMMON_SOCIAL_SPECS_60.map((r, i) =>
    buildSocialStorylet(
      {
        id: `stl_soc_com_${r[0]}`,
        world: 'common',
        era: 'any',
        domain: r[1],
        minAge: r[2],
        maxAge: r[3],
        role: r[4],
        bpA: r[5],
        bpB: r[6],
        fuRule: r[7],
        arcId: SOCIAL_STORY_ARCS_24[i % 8].arcTemplateId,
        titleTh: r[8],
        bodyTh: `${r[9]} ในพื้นที่ {cityName} โดย {npcName} ได้แบ่งปันรายละเอียดและข้อเท็จจริงล่าสุดให้ {playerName} พิจารณา`,
        situationTh: r[9],
        stakeTh: r[10]
      },
      i
    )
  ),
  ...ISEKAI_SOCIAL_SPECS_60.map((r, i) =>
    buildSocialStorylet(
      {
        id: `stl_soc_isk_${r[0]}`,
        world: 'isekai',
        era: 'any',
        domain: r[1],
        minAge: r[2],
        maxAge: r[3],
        role: r[4],
        bpA: r[5],
        bpB: r[6],
        fuRule: r[7],
        arcId: SOCIAL_STORY_ARCS_24[8 + (i % 8)].arcTemplateId,
        titleTh: r[8],
        bodyTh: `${r[9]} ณ {cityName} ท่ามกลางบริบทวัฒนธรรมและสังคมท้องถิ่น โดย {npcName} ชวน {playerName} ร่วมประเมินทางเลือก`,
        situationTh: r[9],
        stakeTh: r[10]
      },
      60 + i
    )
  ),
  ...HUNTER_SOCIAL_SPECS_60.map((r, i) =>
    buildSocialStorylet(
      {
        id: `stl_soc_hnt_${r[0]}`,
        world: 'hunter',
        era: i >= 30 ? 'post_first_gate' : i === 19 || i === 29 ? 'pre_first_gate' : 'any',
        domain: r[1],
        minAge: r[2],
        maxAge: r[3],
        role: r[4],
        bpA: r[5],
        bpB: r[6],
        fuRule: r[7],
        arcId: SOCIAL_STORY_ARCS_24[16 + (i % 8)].arcTemplateId,
        titleTh: r[8],
        bodyTh: `${r[9]} ในเขต {cityName} โดย {npcName} นำข้อมูลที่ตรวจสอบได้มาแลกเปลี่ยนกับ {playerName} เพื่อประกอบการตัดสินใจ`,
        situationTh: r[9],
        stakeTh: r[10]
      },
      120 + i
    )
  )
];

let societyNarrativePackRegistered = false;

/**
 * Registers the 180 Social Storylets & 24 Long-Term Social Story Arcs into
 * Phase 11.2's NarrativeContentRegistry2 using the existing 14-Rule Compiler.
 */
export function ensurePhase113SocietyNarrativePackRegistered(): {
  registered: boolean;
  valid: boolean;
  storyletCount: number;
  arcCount: number;
  errorCount: number;
} {
  if (!societyNarrativePackRegistered) {
    const rep = NarrativeContentRegistry2.registerCustomNarrativePack({
      packId: 'pack_phase_11_3_living_society_narrative',
      storylets: SOCIAL_STORYLET_ARCHETYPES_180,
      storyArcs: SOCIAL_STORY_ARCS_24
    });
    societyNarrativePackRegistered = rep.valid;
    return {
      registered: rep.valid,
      valid: rep.valid,
      storyletCount: SOCIAL_STORYLET_ARCHETYPES_180.length,
      arcCount: SOCIAL_STORY_ARCS_24.length,
      errorCount: rep.errors.length
    };
  }
  return {
    registered: true,
    valid: true,
    storyletCount: SOCIAL_STORYLET_ARCHETYPES_180.length,
    arcCount: SOCIAL_STORY_ARCS_24.length,
    errorCount: 0
  };
}
