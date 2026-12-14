import { StoryArcHorizon, StoryArcScope, StoryArcStateDef, StoryArcTemplate2 } from '../types';
import { WorldType } from '../../types/game';

interface ArcSeed {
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
  stageDescsTh: [string, string, string, string, string, string];
  terminationConditions: string[];
}

function buildArcTemplate(seed: ArcSeed): StoryArcTemplate2 {
  const [a1, a2, a3] = seed.approaches;
  const [al1, al2, al3] = seed.approachLabelsTh;
  const [r1, r2, r3] = seed.resolutions;
  const [l0, l1, l2, l3, l4, l5] = seed.stageLabelsTh;
  const [d0, d1, d2, d3, d4, d5] = seed.stageDescsTh;

  const states: StoryArcStateDef[] = [
    {
      stateId: `${seed.id}_s1_intro`,
      stage: 'INTRODUCTION',
      labelTh: l0,
      descriptionTh: d0,
      allowedTransitions: [
        { toStateId: `${seed.id}_s2_commit`, approachId: a1, approachLabelTh: al1, requiredCondition: 'eligibility_met', outcomeTag: 'COMMIT_DIRECT' },
        { toStateId: `${seed.id}_s2_commit`, approachId: a2, approachLabelTh: al2, requiredCondition: 'resource_or_skill_met', outcomeTag: 'COMMIT_COLLAB' },
        { toStateId: `${seed.id}_s6_alt_end`, approachId: a3, approachLabelTh: al3, requiredCondition: 'always_valid', outcomeTag: 'DECLINE_OR_PIVOT' }
      ]
    },
    {
      stateId: `${seed.id}_s2_commit`,
      stage: 'COMMITMENT',
      labelTh: l1,
      descriptionTh: d1,
      allowedTransitions: [
        { toStateId: `${seed.id}_s3_develop`, approachId: a1, approachLabelTh: al1, requiredCondition: 'active_action_completed', outcomeTag: 'PROGRESS_STEADY' },
        { toStateId: `${seed.id}_s4_turning`, approachId: a2, approachLabelTh: al2, requiredCondition: 'milestone_or_skill_check', outcomeTag: 'PROGRESS_BREAKTHROUGH' },
        { toStateId: `${seed.id}_s6_alt_end`, approachId: a3, approachLabelTh: al3, requiredCondition: 'plan_revised_or_withdrawn', outcomeTag: 'STEP_BACK' }
      ]
    },
    {
      stateId: `${seed.id}_s3_develop`,
      stage: 'DEVELOPMENT',
      labelTh: l2,
      descriptionTh: d2,
      allowedTransitions: [
        { toStateId: `${seed.id}_s4_turning`, approachId: a1, approachLabelTh: al1, requiredCondition: 'obstacle_addressed', outcomeTag: 'FACE_TURNING_POINT' },
        { toStateId: `${seed.id}_s4_turning`, approachId: a2, approachLabelTh: al2, requiredCondition: 'ally_or_org_support', outcomeTag: 'SHARED_TURNING_POINT' },
        { toStateId: `${seed.id}_s6_alt_end`, approachId: a3, approachLabelTh: al3, requiredCondition: 'scope_reduced_or_expired', outcomeTag: 'CONTROLLED_EXIT' }
      ]
    },
    {
      stateId: `${seed.id}_s4_turning`,
      stage: 'TURNING_POINT',
      labelTh: l3,
      descriptionTh: d3,
      allowedTransitions: [
        { toStateId: `${seed.id}_s5_resolved`, approachId: a1, approachLabelTh: al1, requiredCondition: 'success_criteria_met', outcomeTag: r1 },
        { toStateId: `${seed.id}_s5_resolved`, approachId: a2, approachLabelTh: al2, requiredCondition: 'negotiated_compromise', outcomeTag: r2 },
        { toStateId: `${seed.id}_s6_alt_end`, approachId: a3, approachLabelTh: al3, requiredCondition: 'constraints_exceeded', outcomeTag: r3 }
      ]
    },
    {
      stateId: `${seed.id}_s5_resolved`,
      stage: 'RESOLUTION',
      labelTh: l4,
      descriptionTh: d4,
      allowedTransitions: [],
      isTerminal: true,
      resolutionType: 'RESOLVED'
    },
    {
      stateId: `${seed.id}_s6_alt_end`,
      stage: 'AFTERMATH',
      labelTh: l5,
      descriptionTh: d5,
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
    states,
    approaches: [...seed.approaches],
    resolutions: [...seed.resolutions],
    terminationConditions: seed.terminationConditions
  };
}

const ARC_SEEDS_36: ArcSeed[] = [
  // =========================================================================
  // COMMON — 12 ARCS (Section 37)
  // =========================================================================
  {
    id: 'arc_com_01_growing_friendship',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'มิตรภาพที่เติบโตตามวัย',
    summaryTh: 'สายสัมพันธ์กับเพื่อนที่เริ่มต้นจากประสบการณ์ร่วมกันและเปลี่ยนแปลงไปตามช่วงวัยจริง',
    minAgeMonths: 60, maxAgeMonths: 720, entryRequirements: ['known_living_friend'],
    approaches: ['steady_support', 'shared_project', 'respectful_distance'],
    approachLabelsTh: ['เกื้อกูลกันอย่างสม่ำเสมอ', 'ร่วมมือในเป้าหมายระยะยาว', 'แยกย้ายตามเส้นทางด้วยความเคารพ'],
    resolutions: ['lifelong_confidant', 'trusted_collaborator', 'warm_distant_memory'],
    stageLabelsTh: ['จุดเริ่มต้นความคุ้นเคย', 'ช่วงเวลาที่พึ่งพากัน', 'การเติบโตคนละเส้นทาง', 'บททดสอบของความไว้วางใจ', 'มิตรภาพที่ยั่งยืนข้ามวัย', 'ความทรงจำที่ดีในวันที่ต่างเติบโต'],
    stageDescsTh: ['ได้พบและใช้เวลาร่วมกับเพื่อนจากกิจกรรมประจำวันจริง', 'ต่างฝ่ายต่างเริ่มช่วยเหลือและแบ่งปันประสบการณ์สำคัญ', 'เมื่อวัยและภาระเปลี่ยนไป ทั้งสองต้องปรับวิธีรักษาความสัมพันธ์', 'สถานการณ์สำคัญเปิดโอกาสให้พิสูจน์ความเชื่อใจที่สั่งสมมา', 'มิตรภาพพัฒนาเป็นความผูกพันมั่นคงที่สนับสนุนกันในวัยผู้ใหญ่', 'แม้เส้นทางชีวิตต่างกัน แต่ยังจดจำช่วงเวลาที่ดีร่วมกันไว้'],
    terminationConditions: ['friend_deceased', 'arc_resolved', 'mutual_distance_after_timeout']
  },
  {
    id: 'arc_com_02_childhood_dream',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'ความฝันที่ค้นพบในวัยเด็ก',
    summaryTh: 'ความสนใจแรกเริ่มในวัยเยาว์ที่ค่อยๆ ผ่านการทดสอบความเป็นจริงเมื่อเติบโตขึ้น',
    minAgeMonths: 60, maxAgeMonths: 300, entryRequirements: ['early_interest_recorded'],
    approaches: ['disciplined_study', 'mentor_guidance', 'redefine_dream'],
    approachLabelsTh: ['ฝึกฝนและศึกษาอย่างเป็นระบบ', 'ขอคำชี้แนะจากผู้รู้', 'ปรับความฝันให้เหมาะกับความเป็นจริง'],
    resolutions: ['childhood_dream_realized', 'evolved_vocation', 'fond_early_memory'],
    stageLabelsTh: ['ประกายความสนใจแรก', 'ลองลงมือฝึกพื้นฐาน', 'เทียบความฝันกับข้อจำกัดจริง', 'ทางเลือกสำคัญเมื่อเข้าสู่วัยผู้ใหญ่', 'ก้าวสู่เส้นทางที่ใฝ่ฝัน', 'เปลี่ยนความสนใจวัยเด็กเป็นแรงบันดาลใจใหม่'],
    stageDescsTh: ['กิจกรรมในวัยเด็กจุดประกายความอยากรู้และความมุ่งมั่น', 'ใช้เวลาและวินัยค่อยๆ พัฒนาพื้นฐานที่เกี่ยวข้อง', 'เมื่อโตขึ้นเริ่มมองเห็นต้นทุนและคุณสมบัติที่ต้องใช้จริง', 'ต้องตัดสินใจว่าจะทุ่มเทต่อหรือปรับเป้าหมายให้เหมาะกับสถานการณ์', 'ความพยายามที่สั่งสมมาเปิดทางสู่เส้นทางที่ตั้งใจไว้ได้จริง', 'แม้เลือกเส้นทางใหม่ แต่ทักษะพื้นฐานจากวัยเด็กยังคงเป็นประโยชน์'],
    terminationConditions: ['age_exceeded_without_action', 'arc_resolved', 'plan_pivoted']
  },
  {
    id: 'arc_com_03_inspiring_mentor',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'อาจารย์ผู้สร้างแรงบันดาลใจ',
    summaryTh: 'ความสัมพันธ์ศิษย์และอาจารย์ที่ถ่ายทอดหลักคิด วินัย และการเรียนรู้จริง',
    minAgeMonths: 84, maxAgeMonths: 480, entryRequirements: ['mentor_or_teacher_known'],
    approaches: ['follow_curriculum', 'independent_inquiry', 'part_ways_amicably'],
    approachLabelsTh: ['ฝึกฝนตามหลักสูตรอย่างเคร่งครัด', 'ตั้งคำถามและต่อยอดแนวคิดเอง', 'ยุติการเรียนเมื่อบรรลุพื้นฐานที่ต้องการ'],
    resolutions: ['recognized_protege', 'independent_peer', 'grateful_former_student'],
    stageLabelsTh: ['แรกพบผู้ชี้แนะ', 'รับหลักฝึกพื้นฐาน', 'รับมือบททดสอบฝีมือ', 'ก้าวข้ามเงาของอาจารย์', 'ยืนหยัดในฐานะศิษย์เอก', 'เก็บคำสอนไว้เป็นแนวทางชีวิต'],
    stageDescsTh: ['ได้รับโอกาสเรียนรู้จากผู้มีประสบการณ์ในสายงานจริง', 'ฝึกฝนตามลำดับขั้นอย่างสม่ำเสมอ', 'อาจารย์มอบหมายงานจริงเพื่อวัดความเข้าใจและวินัย', 'ถึงเวลาต้องประยุกต์ความรู้ด้วยดุลยพินิจของตนเอง', 'ได้รับการยอมรับจากอาจารย์และพร้อมสานต่อวิชาความรู้', 'แม้ไม่ได้เดินรอยตามทั้งหมด แต่คำสอนยังคงเป็นรากฐานสำคัญ'],
    terminationConditions: ['mentor_deceased', 'arc_resolved', 'apprenticeship_withdrawn']
  },
  {
    id: 'arc_com_04_self_discovery_journey',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การเดินทางเพื่อค้นหาตัวเอง',
    summaryTh: 'การออกสำรวจสภาพแวดล้อมและบทบาทใหม่เพื่อค้นหาคุณค่าและเส้นทางที่เหมาะสม',
    minAgeMonths: 156, maxAgeMonths: 540, entryRequirements: ['adult_or_late_teen'],
    approaches: ['explore_regions', 'try_new_disciplines', 'return_with_clarity'],
    approachLabelsTh: ['ออกเดินทางเก็บประสบการณ์ต่างถิ่น', 'ทดลองเรียนรู้ศาสตร์หลายแขนง', 'สรุปบทเรียนและกลับสู่หลักแหล่งเดิม'],
    resolutions: ['clear_life_compass', 'broad_worldview', 'settled_contentment'],
    stageLabelsTh: ['คำถามต่อเส้นทางชีวิต', 'ก้าวออกจากความคุ้นเคย', 'เรียนรู้จากผู้คนต่างบริบท', 'ตกผลึกเป้าหมายของตนเอง', 'พบทิศทางชีวิตที่ชัดเจน', 'กลับสู่ชีวิตประจำวันด้วยมุมมองที่นิ่งขึ้น'],
    stageDescsTh: ['เริ่มตั้งคำถามว่าเส้นทางปัจจุบันสอดคล้องกับความต้องการจริงหรือไม่', 'ตัดสินใจเปิดรับประสบการณ์ใหม่ตามทรัพยากรและเวลาที่มี', 'ได้พบมุมมองและวิถีชีวิตที่หลากหลายจากโลกภายนอก', 'นำบทเรียนทั้งหมดมาทบทวนร่วมกับความสามารถและภาระที่มีจริง', 'กำหนดแนวทางชีวิตที่มั่นใจและลงมือเดินหน้าต่ออย่างเป็นระบบ', 'เลือกใช้ชีวิตเรียบง่ายมั่นคงโดยไม่จำเป็นต้องไล่ตามเป้าหมายใหญ่โต'],
    terminationConditions: ['arc_resolved', 'resources_depleted', 'plan_pivoted']
  },
  {
    id: 'arc_com_05_career_beginning',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การเริ่มต้นอาชีพ',
    summaryTh: 'ก้าวแรกเข้าสู่โลกการทำงาน การปรับตัวกับองค์กร และสร้างความน่าเชื่อถือจากผลงานจริง',
    minAgeMonths: 180, maxAgeMonths: 420, entryRequirements: ['working_age'],
    approaches: ['apply_formally', 'negotiate_role', 'seek_alternative_work'],
    approachLabelsTh: ['สมัครและพิสูจน์ฝีมือตามระบบ', 'เจรจาบทบาทที่เหมาะกับความถนัด', 'เปลี่ยนไปหาโอกาสอาชีพอื่น'],
    resolutions: ['established_professional', 'trusted_team_lead', 'career_redirected'],
    stageLabelsTh: ['เตรียมตัวเข้าสู่ตลาดงาน', 'เริ่มต้นบทบาทแรก', 'รับผิดชอบงานสำคัญชิ้นแรก', 'การประเมินผลงานและโอกาสเลื่อนขั้น', 'ยืนหยัดมั่นคงในสายอาชีพ', 'เก็บประสบการณ์ไว้เปลี่ยนสายงานใหม่'],
    stageDescsTh: ['จัดเตรียมคุณสมบัติและมองหาตำแหน่งว่างที่เปิดอยู่จริง', 'เริ่มทำงานภายใต้เงื่อนไขเวลาและระเบียบขององค์กร', 'ได้รับมอบหมายงานที่ทดสอบความรับผิดชอบและทักษะจริง', 'ผลงานที่สะสมมาถูกนำมาพิจารณาเพื่อบทบาทที่สูงขึ้น', 'ได้รับความไว้วางใจและสร้างรายได้ที่มั่นคงในสายงาน', 'ตัดสินใจถอยจากตำแหน่งเดิมเพื่อไปเริ่มต้นในสายงานที่เหมาะกว่า'],
    terminationConditions: ['org_dissolved', 'arc_resolved', 'career_withdrawn']
  },
  {
    id: 'arc_com_06_specialist_path',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'เส้นทางของผู้เชี่ยวชาญ',
    summaryTh: 'การทุ่มเทสั่งสมความชำนาญเชิงลึกจนได้รับการยอมรับจากผลงานที่พิสูจน์ได้จริง',
    minAgeMonths: 204, maxAgeMonths: 720, entryRequirements: ['skill_foundation_met'],
    approaches: ['deep_practice', 'collaborative_review', 'practical_balance'],
    approachLabelsTh: ['ฝึกฝนและทดลองเชิงลึกต่อเนื่อง', 'แลกเปลี่ยนตรวจสอบกับผู้เชี่ยวชาญอื่น', 'รักษาสมดุลระหว่างฝีมือกับชีวิตส่วนตัว'],
    resolutions: ['recognized_specialist', 'published_method', 'steady_craftsman'],
    stageLabelsTh: ['เลือกสาขาที่มุ่งมั่น', 'สั่งสมประสบการณ์ภาคปฏิบัติ', 'เผชิญโจทย์ที่ซับซ้อน', 'สร้างผลงานพิสูจน์ความเชี่ยวชาญ', 'ได้รับการยอมรับในฐานะผู้เชี่ยวชาญ', 'ทำงานอย่างมั่นคงโดยไม่กดดันตนเองเกินไป'],
    stageDescsTh: ['มุ่งความสนใจไปยังสาขาทักษะที่มีพื้นฐานรองรับจริง', 'ลงมือทำงานและปรับปรุงรายละเอียดทีละขั้นตอน', 'พบข้อจำกัดทางเทคนิคที่ต้องอาศัยความรู้และทรัพยากรเพิ่ม', 'นำความเชี่ยวชาญมาแก้โจทย์สำคัญจนเกิดผลลัพธ์ตรวจสอบได้', 'ผลงานสร้างความน่าเชื่อถือและเปิดโอกาสงานระดับสูงขึ้น', 'เลือกคงระดับการทำงานที่มั่นคงและสมดุลกับสุขภาพ'],
    terminationConditions: ['arc_resolved', 'health_limit', 'plan_pivoted']
  },
  {
    id: 'arc_com_07_building_business',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'การสร้างกิจการจากจุดเริ่มต้น',
    summaryTh: 'การบริหารทุน ห่วงโซ่สินค้า ลูกค้า และความเสี่ยงทางเศรษฐกิจเพื่อก่อร่างกิจการจริง',
    minAgeMonths: 204, maxAgeMonths: 780, entryRequirements: ['minimum_capital_available'],
    approaches: ['organic_growth', 'joint_venture', 'controlled_liquidation'],
    approachLabelsTh: ['ขยายกิจการทีละขั้นด้วยทุนสำรอง', 'ร่วมทุนแบ่งหน้าที่กับพันธมิตร', 'ชะลอหรือปิดกิจการเพื่อรักษาทุน'],
    resolutions: ['thriving_enterprise', 'sustainable_local_shop', 'orderly_exit'],
    stageLabelsTh: ['วางแผนและสำรวจตลาด', 'จดทะเบียนและลงทุนเริ่มต้น', 'ประคองกระแสเงินสดช่วงแรก', 'การตัดสินใจขยายกิจการ', 'กิจการมั่นคงสร้างรายได้ต่อเนื่อง', 'ปิดฉากกิจการอย่างมีวินัยพร้อมบทเรียน'],
    stageDescsTh: ['ศึกษาความต้องการตลาดและต้นทุนวัตถุดิบจริงก่อนลงทุน', 'ใช้ทุนส่วนตัวเปิดกิจการและจัดซื้อวัตถุดิบรอบแรก', 'เผชิญแรงกดดันจากการแข่งขันและต้นทุนประจำเดือน', 'เมื่อฐานลูกค้าเริ่มนิ่ง ต้องเลือกว่าจะขยายเครือข่ายหรือรักษาขนาดเดิม', 'กิจการสามารถยืนหยัดสร้างงานและรายได้ได้อย่างมั่นคง', 'เลือกหยุดขยายตัวหรือขายกิจการเพื่อรักษาความมั่นคงทางการเงิน'],
    terminationConditions: ['bankruptcy_or_closure', 'arc_resolved', 'owner_transferred']
  },
  {
    id: 'arc_com_08_evolving_family',
    worldScope: 'common', eraScope: 'any', horizon: 'LIFETIME', defaultScope: 'HOUSEHOLD',
    titleTh: 'ครอบครัวที่เปลี่ยนแปลงตามเวลา',
    summaryTh: 'ความผูกพัน การดูแลกัน และการปรับบทบาทของสมาชิกครอบครัวตลอดหลายทศวรรษ',
    minAgeMonths: 144, maxAgeMonths: 960, entryRequirements: ['family_member_exists'],
    approaches: ['active_caregiving', 'shared_responsibility', 'independent_support'],
    approachLabelsTh: ['ทุ่มเทเวลาดูแลครอบครัวใกล้ชิด', 'จัดสรรหน้าที่ร่วมกันผ่านการพูดคุย', 'สนับสนุนอยู่ห่างๆ ตามกำลัง'],
    resolutions: ['close_knit_household', 'resilient_family_bond', 'peaceful_independence'],
    stageLabelsTh: ['บทบาทใหม่ในครัวเรือน', 'การดูแลซึ่งกันและกัน', 'ช่วงเวลาที่ตารางชีวิตเปลี่ยนไป', 'การตัดสินใจเรื่องสำคัญของครอบครัว', 'ความอบอุ่นที่มั่นคงข้ามช่วงวัย', 'ต่างฝ่ายต่างดำเนินชีวิตด้วยความปรารถนาดี'],
    stageDescsTh: ['เมื่อเติบโตขึ้น บทบาทจากผู้รับการดูแลค่อยๆ เปลี่ยนเป็นผู้ร่วมรับผิดชอบ', 'แบ่งปันเวลาและทรัพยากรช่วยเหลือกันในเรื่องสำคัญ', 'หน้าที่การงานหรือการย้ายถิ่นทำให้ต้องปรับวิธีสื่อสารกัน', 'สมาชิกครอบครัวร่วมกันหาทางออกเมื่อเกิดการเปลี่ยนแปลงสำคัญ', 'ครอบครัวกลายเป็นหลักยึดทางใจที่แข็งแรงในทุกช่วงชีวิต', 'เคารพขอบเขตและอิสระของแต่ละคนโดยยังรักษาความสัมพันธ์ที่ดี'],
    terminationConditions: ['no_living_family', 'arc_resolved', 'character_deceased']
  },
  {
    id: 'arc_com_09_new_beginning',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การเริ่มต้นใหม่หลังความล้มเหลว',
    summaryTh: 'การฟื้นตัว ทบทวนบทเรียน และสร้างหลักชีวิตใหม่หลังเผชิญความผิดพลาดหรือสูญเสีย',
    minAgeMonths: 168, maxAgeMonths: 780, entryRequirements: ['setback_or_loss_recorded'],
    approaches: ['structured_rebuild', 'seek_community_help', 'simplify_life'],
    approachLabelsTh: ['วางแผนฟื้นตัวอย่างเป็นขั้นตอน', 'ขอคำปรึกษาและความร่วมมือจากคนใกล้ชิด', 'ลดภาระและเริ่มต้นอย่างเรียบง่าย'],
    resolutions: ['stronger_comeback', 'new_stable_path', 'quiet_recovery'],
    stageLabelsTh: ['ยอมรับความเปลี่ยนแปลง', 'ประเมินทรัพยากรที่เหลืออยู่', 'ก้าวแรกของการตั้งหลักใหม่', 'พิสูจน์ความพร้อมต่อโอกาสใหม่', 'กลับมายืนหยัดได้อย่างมั่นคง', 'เลือกชีวิตที่สงบและลดความเสี่ยงลง'],
    stageDescsTh: ['หยุดพักเพื่อประเมินผลกระทบที่เกิดขึ้นจริงโดยไม่หลอกตัวเอง', 'จัดระเบียบเงินทุน สุขภาพ และความสัมพันธ์ที่ยังพร้อมสนับสนุน', 'เริ่มต้นจากงานหรือเป้าหมายขนาดพอเหมาะเพื่อสร้างจังหวะชีวิตคืนมา', 'เมื่อมีโอกาสใหม่เข้ามา ต้องนำบทเรียนเดิมมาใช้อย่างรอบคอบ', 'สามารถพลิกฟื้นฐานะและความเชื่อมั่นกลับมาได้ด้วยความพยายามจริง', 'เลือกจังหวะชีวิตที่ไม่เร่งรีบและให้ความสำคัญกับความสบายใจ'],
    terminationConditions: ['arc_resolved', 'character_deceased', 'plan_pivoted']
  },
  {
    id: 'arc_com_10_long_collaboration',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'ความร่วมมือระยะยาว',
    summaryTh: 'การทำงานร่วมกับพันธมิตรหรือองค์กรต่อเนื่องหลายปีเพื่อบรรลุโครงการใหญ่',
    minAgeMonths: 180, maxAgeMonths: 720, entryRequirements: ['trusted_partner_known'],
    approaches: ['formal_alliance', 'flexible_partnership', 'amicable_completion'],
    approachLabelsTh: ['ทำข้อตกลงความร่วมมืออย่างเป็นทางการ', 'ปรับบทบาทตามความถนัดแต่ละช่วง', 'จบความร่วมมือเมื่อโครงการบรรลุเป้าหมาย'],
    resolutions: ['enduring_partnership', 'landmark_joint_work', 'respectful_conclusion'],
    stageLabelsTh: ['ข้อตกลงความร่วมมือแรก', 'แบ่งหน้าที่และทรัพยากร', 'ฝ่าฟันความเห็นต่างระหว่างงาน', 'ช่วงส่งมอบผลงานสำคัญ', 'ความร่วมมือที่สร้างผลงานยืนยาว', 'ปิดโครงการพร้อมรักษาความสัมพันธ์ที่ดี'],
    stageDescsTh: ['ค้นพบเป้าหมายที่สอดคล้องกันและตกลงร่วมงานตามทรัพยากรจริง', 'แต่ละฝ่ายรับผิดชอบส่วนที่ถนัดโดยไม่ซ้ำซ้อน', 'เมื่อเผชิญข้อจำกัดด้านเวลาและงบ ต้องเจรจาปรับแผนร่วมกัน', 'ผลงานเข้าสู่ช่วงตัดสินใจสำคัญเพื่อนำไปใช้งานจริง', 'ทั้งสองฝ่ายสร้างผลงานร่วมที่ได้รับการยอมรับและต่อยอดได้', 'แยกย้ายไปดูแลโครงการของตนเองด้วยความไว้วางใจที่ยังคงอยู่'],
    terminationConditions: ['partner_deceased', 'arc_resolved', 'partnership_dissolved']
  },
  {
    id: 'arc_com_11_shifting_life_goal',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การเปลี่ยนเป้าหมายชีวิต',
    summaryTh: 'การทบทวนและเปลี่ยนทิศทางเป้าหมายเมื่อประสบการณ์ วัย หรือบริบทของโลกเปลี่ยนไป',
    minAgeMonths: 192, maxAgeMonths: 780, entryRequirements: ['previous_goal_history'],
    approaches: ['gradual_transition', 'decisive_pivot', 'hybrid_approach'],
    approachLabelsTh: ['ค่อยๆ ถ่ายโอนเวลาไปสู่เป้าหมายใหม่', 'ตัดสินใจปรับเส้นทางอย่างชัดเจน', 'ผสานเป้าหมายเดิมเข้ากับความสนใจใหม่'],
    resolutions: ['renewed_purpose', 'integrated_path', 'reaffirmed_original_goal'],
    stageLabelsTh: ['สัญญาณแห่งการเปลี่ยนแปลง', 'สำรวจทางเลือกใหม่', 'จัดสมดุลภาระเดิมกับแผนใหม่', 'การตัดสินใจปรับทิศทาง', 'เริ่มต้นบทใหม่ด้วยเป้าหมายที่ชัดเจน', 'ยืนยันคุณค่าของเส้นทางเดิมด้วยมุมมองใหม่'],
    stageDescsTh: ['ตระหนักว่าเป้าหมายที่ตั้งไว้ในอดีตอาจไม่ตอบโจทย์ชีวิตปัจจุบันอีกต่อไป', 'เก็บข้อมูลและทดลองเรียนรู้สาขาใหม่ก่อนตัดสินใจ', 'จัดการภาระผูกพันเดิมให้เรียบร้อยเพื่อไม่ให้กระทบผู้อื่น', 'ตัดสินใจเลือกทิศทางหลักที่สอดคล้องกับตัวตนปัจจุบัน', 'สามารถปรับเปลี่ยนชีวิตเข้าสู่เป้าหมายใหม่ได้อย่างราบรื่น', 'หลังทบทวนอย่างถี่ถ้วน จึงเลือกเดินต่อในเส้นทางเดิมอย่างมั่นใจขึ้น'],
    terminationConditions: ['arc_resolved', 'character_deceased', 'timeout_stabilized']
  },
  {
    id: 'arc_com_12_passing_knowledge',
    worldScope: 'common', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'การถ่ายทอดความรู้สู่คนรุ่นใหม่',
    summaryTh: 'การสอน ศิษย์ และจัดทำตำราเพื่อส่งต่อองค์ความรู้จริงให้ดำรงอยู่ข้ามรุ่น',
    minAgeMonths: 264, maxAgeMonths: 960, entryRequirements: ['high_skill_or_experience'],
    approaches: ['direct_mentoring', 'write_treatise', 'found_study_circle'],
    approachLabelsTh: ['สอนลูกหลานและศิษย์ด้วยตนเอง', 'เรียบเรียงตำราบันทึกไว้ให้ค้นคว้า', 'จัดตั้งวงเรียนรู้ในชุมชน'],
    resolutions: ['living_lineage', 'preserved_treatise', 'inspired_next_generation'],
    stageLabelsTh: ['รวบรวมบทเรียนจากชีวิต', 'พบผู้เรียนที่ตั้งใจจริง', 'ถ่ายทอดหลักคิดและวิธีปฏิบัติ', 'ทดสอบความพร้อมของคนรุ่นใหม่', 'องค์ความรู้ถูกสืบสานต่อไปจริง', 'ทิ้งบันทึกและคำแนะนำไว้ให้ผู้สนใจรุ่นหลัง'],
    stageDescsTh: ['คัดกรองประสบการณ์ที่พิสูจน์แล้วว่าเป็นประโยชน์จริง', 'มีศิษย์หรือทายาทแสดงความสนใจเข้ามาขอเรียนรู้', 'ใช้เวลาอธิบายและฝึกปฏิบัติจริงโดยไม่บังคับเส้นทางชีวิต', 'เปิดโอกาสให้คนรุ่นใหม่นำความรู้ไปประยุกต์แก้โจทย์ด้วยตนเอง', 'ความรู้และมาตรฐานการทำงานยังคงดำเนินต่อในรุ่นถัดไป', 'ตำราที่เรียบเรียงไว้ถูกเก็บรักษาให้คนรุ่นหลังเข้ามาศึกษาได้'],
    terminationConditions: ['arc_resolved', 'character_deceased_with_legacy_saved']
  },

  // =========================================================================
  // ISEKAI — 12 ARCS (Section 37)
  // =========================================================================
  {
    id: 'arc_isk_01_ordinary_blessing',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'พรธรรมดากับเส้นทางที่แตกต่าง',
    summaryTh: 'การค้นหาวิธีประยุกต์ใช้พรที่ดูเรียบง่ายหลังอายุ 12 ปีจนสร้างคุณค่าเฉพาะตัว',
    minAgeMonths: 144, maxAgeMonths: 600, entryRequirements: ['isekai_blessing_received'],
    approaches: ['creative_application', 'technical_refinement', 'non_magic_reliance'],
    approachLabelsTh: ['ทดลองประยุกต์พรในงานชีวิตจริง', 'ฝึกความแม่นยำและประหยัดมานา', 'พึ่งพาทักษะทั่วไปควบคู่กันไป'],
    resolutions: ['unique_blessing_mastery', 'practical_innovation', 'balanced_citizen'],
    stageLabelsTh: ['ทำความเข้าใจขอบเขตของพร', 'ทดลองใช้งานนอกกรอบเดิม', 'เผชิญข้อจำกัดของพลังพื้นฐาน', 'ค้นพบจุดแข็งเฉพาะตัว', 'เปลี่ยนพรธรรมดาเป็นความเชี่ยวชาญโดดเด่น', 'ใช้ชีวิตอย่างมั่นคงโดยไม่ยึดติดกับระดับพร'],
    stageDescsTh: ['หลังพิธีรับพรอายุ 12 ปี เริ่มสังเกตคุณสมบัติที่แท้จริงของพรที่ได้รับ', 'ทดลองนำพรมาช่วยงานประจำวันและการฝึกพื้นฐาน', 'พบว่าพรไม่สามารถแก้ทุกปัญหาได้ ต้องอาศัยความรู้และเครื่องมือเสริม', 'ค้นพบวิธีการใช้พรร่วมกับทักษะอื่นอย่างมีประสิทธิภาพ', 'สร้างชื่อจากแนวทางเฉพาะตัวที่เกิดจากความเข้าใจลึกซึ้ง', 'ยอมรับข้อจำกัดและใช้พรเป็นเพียงส่วนหนึ่งของชีวิตที่สงบสุข'],
    terminationConditions: ['arc_resolved', 'character_deceased', 'plan_pivoted']
  },
  {
    id: 'arc_isk_02_unanswered_magic',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'ศาสตร์เวทที่ยังไม่มีคำตอบ',
    summaryTh: 'การตั้งสมมติฐาน ทดลอง และตรวจสอบปริศนาทางมานาที่ยังไม่มีข้อสรุปในตำรา',
    minAgeMonths: 168, maxAgeMonths: 720, entryRequirements: ['isekai_awakened', 'high_intelligence'],
    approaches: ['empirical_testing', 'council_collaboration', 'document_and_pause'],
    approachLabelsTh: ['ออกแบบการทดลองวัดค่ามานาอย่างเป็นระบบ', 'ขอตรวจสอบร่วมกับสภาวิชาการเวท', 'บันทึกข้อสังเกตไว้รอเครื่องมือรุ่นหน้า'],
    resolutions: ['verified_arcane_theory', 'shared_research_foundation', 'archived_hypothesis'],
    stageLabelsTh: ['พบความผิดปกติของมานา', 'รวบรวมหลักฐานและตำราอ้างอิง', 'การทดลองและข้อผิดพลาด', 'นำเสนอผลต่อแวดวงวิชาการ', 'ทฤษฎีใหม่ได้รับการยืนยัน', 'บันทึกสมมติฐานไว้เป็นฐานข้อมูลวิจัย'],
    stageDescsTh: ['สังเกตปรากฏการณ์มานาที่ไม่ตรงกับคำอธิบายในตำรามาตรฐาน', 'ค้นคว้าหอจดหมายเหตุและเตรียมอุปกรณ์วัดค่า', 'ทำการทดลองซ้ำภายใต้ข้อจำกัดของงบประมาณและความปลอดภัย', 'ส่งผลทดลองให้ผู้เชี่ยวชาญตรวจสอบและโต้แย้งอย่างมีเหตุผล', 'งานวิจัยถูกบรรจุในระบบเทคโนโลยีเวทมนตร์ของอาณาจักร', 'เก็บข้อมูลการทดลองทั้งหมดไว้อย่างโปร่งใสเพื่อให้นักวิจัยรุ่นหลังต่อยอด'],
    terminationConditions: ['arc_resolved', 'funding_exhausted', 'research_paused']
  },
  {
    id: 'arc_isk_03_magic_apprentice',
    worldScope: 'isekai', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'นักเรียนกับอาจารย์เวทมนตร์',
    summaryTh: 'การฝึกควบคุมมานา จริยธรรมการใช้เวท และการสืบทอดหลักวิชาจากอาจารย์เวทมนตร์',
    minAgeMonths: 144, maxAgeMonths: 420, entryRequirements: ['isekai_awakened', 'known_mentor'],
    approaches: ['disciplined_casting', 'theoretical_debate', 'independent_study'],
    approachLabelsTh: ['ฝึกควบคุมวงเวทตามแบบแผน', 'แลกเปลี่ยนทฤษฎีกับอาจารย์อย่างลึกซึ้ง', 'แยกออกมาฝึกฝนด้วยตนเอง'],
    resolutions: ['certified_mage_disciple', 'equal_arcane_colleague', 'self_taught_practitioner'],
    stageLabelsTh: ['รับการประเมินพื้นฐานมานา', 'ฝึกวินัยการร่ายเวท', 'เผชิญบททดสอบภาคสนาม', 'พิสูจน์ความเข้าใจศาสตร์เวท', 'สำเร็จการฝึกภายใต้การรับรองของอาจารย์', 'เดินเส้นทางเวทมนตร์ในแบบของตนเอง'],
    stageDescsTh: ['อาจารย์ตรวจสอบพื้นฐานการควบคุมมานาหลังอายุ 12 ปี', 'ฝึกซ้อมอย่างต่อเนื่องเพื่อลดความเสี่ยงจากการร่ายพลาด', 'นำความรู้เวทมนตร์มาแก้โจทย์จริงในสถานการณ์ที่ควบคุมได้', 'แสดงให้เห็นทั้งความชำนาญและความรับผิดชอบในการใช้พลัง', 'ได้รับการยอมรับจากอาจารย์และเปิดโอกาสสู่งานวิชาการหรือสำนักเวท', 'เลือกนำความรู้พื้นฐานไปปรับใช้ในชีวิตประจำวันอย่างอิสระ'],
    terminationConditions: ['mentor_deceased', 'arc_resolved', 'apprenticeship_ended']
  },
  {
    id: 'arc_isk_04_adventurer_purpose',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'นักผจญภัยผู้ค้นหาเป้าหมาย',
    summaryTh: 'การรับภารกิจภาคสนามของกิลด์ การชั่งน้ำหนักความเสี่ยง และการค้นหาความหมายที่แท้จริงของการผจญภัย',
    minAgeMonths: 168, maxAgeMonths: 540, entryRequirements: ['combat_or_exploration_ready'],
    approaches: ['guild_contracts', 'frontier_exploration', 'settle_down'],
    approachLabelsTh: ['สร้างชื่อจากสัญญากิลด์ที่เชื่อถือได้', 'มุ่งสำรวจดินแดนและบันทึกเส้นทางใหม่', 'วางดาบลงและหันสู่ชีวิตที่มั่นคง'],
    resolutions: ['veteran_pathfinder', 'respected_guild_captain', 'retired_citizen'],
    stageLabelsTh: ['ลงทะเบียนกิลด์นักผจญภัย', 'ภารกิจคุ้มกันและสำรวจแรก', 'เผชิญเหตุไม่คาดฝันภาคสนาม', 'ทบทวนเหตุผลของการออกเดินทาง', 'ก้าวสู่นักผจญภัยผู้มีเป้าหมายชัดเจน', 'เก็บประสบการณ์ภาคสนามกลับไปตั้งหลักในเมือง'],
    stageDescsTh: ['ผ่านการประเมินเบื้องต้นและเริ่มรับงานระดับความเสี่ยงต่ำ', 'สั่งสมประสบการณ์ทำงานร่วมกับเพื่อนร่วมทีมและจัดการเสบียง', 'พบความเสี่ยงจริงที่บังคับให้ต้องตัดสินใจอย่างรอบคอบ', 'ตั้งคำถามว่าต้องการชื่อเสียง ความรู้ หรือความปลอดภัยให้คนรอบข้าง', 'สร้างเส้นทางนักผจญภัยที่มีวินัยและเป็นที่พึ่งของชุมชน', 'เลือกยุติงานเสี่ยงภัยอย่างปลอดภัยและเริ่มต้นบทบาทใหม่ในเมือง'],
    terminationConditions: ['severe_injury_retire', 'arc_resolved', 'guild_withdrawn']
  },
  {
    id: 'arc_isk_05_cross_kingdom_journey',
    worldScope: 'isekai', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'REGION',
    titleTh: 'การเดินทางข้ามอาณาจักร',
    summaryTh: 'การเดินทางระหว่างเมืองและภูมิภาคต่างวัฒนธรรมเพื่อค้าขาย ศึกษา หรือสืบค้นข้อมูล',
    minAgeMonths: 180, maxAgeMonths: 660, entryRequirements: ['travel_resources_ready'],
    approaches: ['join_caravan', 'scholarly_tour', 'turn_back_safely'],
    approachLabelsTh: ['ร่วมเดินทางไปกับกองคาราวาน', 'เดินทางเก็บข้อมูลทางวิชาการและวัฒนธรรม', 'ยุติการเดินทางเมื่อเส้นทางไม่ปลอดภัย'],
    resolutions: ['cross_border_envoy', 'seasoned_traveler', 'safe_homecoming'],
    stageLabelsTh: ['วางแผนเส้นทางและเสบียง', 'ข้ามแดนสู่ภูมิภาคใหม่', 'รับมือสภาพอากาศและด่านตรวจ', 'สร้างเครือข่ายในต่างแดน', 'กลับคืนพร้อมองค์ความรู้และพันธมิตร', 'บันทึกเส้นทางเท่าที่เดินทางได้จริง'],
    stageDescsTh: ['เตรียมเงินทุน เสบียง และตรวจสอบข่าวความปลอดภัยตามเส้นทาง', 'เริ่มสัมผัสกฎหมาย วัฒนธรรม และราคาสินค้าที่แตกต่างกัน', 'แก้ปัญหาการเดินทางด้วยไหวพริบและการเจรจามากกว่ากำลัง', 'สร้างความสัมพันธ์กับพ่อค้าหรือปราชญ์ในเมืองปลายทาง', 'การเดินทางเปิดโอกาสทางอาชีพและความร่วมมือข้ามเมืองจริง', 'เดินทางกลับอย่างปลอดภัยพร้อมข้อมูลที่เป็นประโยชน์ต่อการวางแผนครั้งหน้า'],
    terminationConditions: ['border_closed', 'arc_resolved', 'journey_aborted']
  },
  {
    id: 'arc_isk_06_founding_magic_school',
    worldScope: 'isekai', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'การสร้างสำนักเวท',
    summaryTh: 'การก่อตั้งสถาบันสอนเวทมนตร์ด้วยทุน ชื่อเสียง และหลักสูตรที่สามารถสืบสานข้ามรุ่น',
    minAgeMonths: 264, maxAgeMonths: 960, entryRequirements: ['isekai_awakened', 'high_capital_and_reputation'],
    approaches: ['open_public_academy', 'small_elite_atelier', 'merge_with_guild'],
    approachLabelsTh: ['เปิดสำนักรับศิษย์ทั่วไปอย่างเป็นระบบ', 'ตั้งสำนักขนาดเล็กเน้นคุณภาพเฉพาะทาง', 'ควบรวมหลักสูตรกับสถาบันที่มีอยู่'],
    resolutions: ['enduring_magic_academy', 'renowned_arcane_atelier', 'integrated_department'],
    stageLabelsTh: ['วางแนวคิดและหลักสูตร', 'จัดหาทุนและสถานที่ตั้ง', 'รับศิษย์รุ่นแรกและจัดระบบสอน', 'ฝ่าฟันแรงกดดันด้านงบและมาตรฐาน', 'สำนักเวทยืนหยัดเป็นมรดกข้ามรุ่น', 'ถ่ายโอนหลักสูตรสู่สถาบันพันธมิตร'],
    stageDescsTh: ['กำหนดหลักสูตรที่สอดคล้องกับความรู้เวทมนตร์ที่มีจริง', 'ใช้ทุนส่วนตัวและชื่อเสียงขออนุญาตจัดตั้งสำนัก', 'เริ่มเปิดสอนและดูแลความก้าวหน้าของศิษย์กลุ่มแรก', 'บริหารค่าใช้จ่ายและการรับรองมาตรฐานจากสภาเมือง', 'สำนักสามารถดำเนินกิจการต่อได้แม้ในรุ่นลูกหลานโดยไม่บังคับให้ทายาทเป็นเจ้าสำนัก', 'รวมทรัพยากรเข้ากับสถาบันเดิมเพื่อรักษาองค์ความรู้ไว้'],
    terminationConditions: ['academy_closed', 'arc_resolved', 'transferred_to_trustees']
  },
  {
    id: 'arc_isk_07_inventing_custom_art',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'การคิดค้นวิชาเฉพาะตัว',
    summaryTh: 'การหลอมรวมทักษะเวทหรือยุทธ์ผ่านการทดลองซ้ำจนก่อกำเนิดวิชาที่บันทึกและสอนต่อได้',
    minAgeMonths: 180, maxAgeMonths: 720, entryRequirements: ['mastery_foundation'],
    approaches: ['methodical_iteration', 'field_validation', 'keep_practical_variant'],
    approachLabelsTh: ['ทดลองปรับปรุงทีละขั้นตอนในสนามฝึก', 'ทดสอบประสิทธิภาพในภารกิจจริง', 'ปรับเป็นเทคนิคประยุกต์ที่ปลอดภัยกว่า'],
    resolutions: ['signature_custom_skill', 'recorded_technique_manual', 'practical_refinement'],
    stageLabelsTh: ['จุดประกายแนวคิดวิชาใหม่', 'ทดสอบโครงสร้างและจังหวะ', 'แก้ไขข้อบกพร่องและผลข้างเคียง', 'ยืนยันประสิทธิภาพในการใช้งานจริง', 'ก่อกำเนิดวิชาเฉพาะตัวที่สมบูรณ์', 'เก็บเป็นเทคนิคเสริมเฉพาะตน'],
    stageDescsTh: ['สังเกตช่องว่างของวิชาเดิมและทดลองรวมแนวคิดใหม่เข้าด้วยกัน', 'ฝึกซ้ำและจดบันทึกอัตราการใช้แรงและมานา', 'ปรับแก้จุดอ่อนที่ทำให้เกิดความเสี่ยงหรือสิ้นเปลืองเกินไป', 'นำวิชาที่ปรับปรุงแล้วไปทดสอบในสถานการณ์จริง', 'วิชาเฉพาะตัวถูกบันทึกอย่างเป็นทางการและสามารถสอนผู้อื่นได้', 'นำส่วนที่ปลอดภัยมาใช้พัฒนาการฝึกประจำวัน'],
    terminationConditions: ['arc_resolved', 'injury_halt', 'plan_pivoted']
  },
  {
    id: 'arc_isk_08_master_craftsman',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'ช่างฝีมือผู้สร้างผลงาน',
    summaryTh: 'การพัฒนาฝีมือช่าง หาวัตถุดิบ และสร้างชิ้นงานที่ตอบโจทย์ชุมชนและนักเดินทางจริง',
    minAgeMonths: 168, maxAgeMonths: 780, entryRequirements: ['crafting_interest_or_skill'],
    approaches: ['bespoke_masterworks', 'workshop_production', 'repair_service'],
    approachLabelsTh: ['มุ่งสร้างชิ้นงานสั่งทำคุณภาพสูง', 'ขยายโรงช่างและฝึกผู้ช่วย', 'เน้นงานซ่อมบำรุงที่มั่นคงในชุมชน'],
    resolutions: ['guild_sealed_artisan', 'prosperous_workshop', 'trusted_local_smith'],
    stageLabelsTh: ['เริ่มงานในโรงช่าง', 'ทดสอบวัตถุดิบและแบบแปลน', 'รับคำสั่งทำชิ้นงานสำคัญ', 'ผ่านการตรวจสอบมาตรฐานสมาคม', 'ผลงานได้รับการยอมรับในวงกว้าง', 'ดูแลโรงช่างประจำถิ่นอย่างสงบมั่นคง'],
    stageDescsTh: ['เรียนรู้การเลือกวัสดุและการควบคุมคุณภาพพื้นฐาน', 'ทดลองสร้างชิ้นงานต้นแบบจากทรัพยากรที่หาได้ในตลาด', 'ได้รับคำสั่งทำจากลูกค้าที่ต้องการความทนทานสูง', 'ชิ้นงานผ่านการประเมินและสร้างความเชื่อมั่นแก่ลูกค้าใหม่', 'สร้างชื่อเสียงในฐานะช่างฝีมือที่มีเอกลักษณ์และมีศิษย์สืบทอด', 'ยึดงานซ่อมบำรุงและผลิตของใช้จำเป็นที่สร้างรายได้สม่ำเสมอ'],
    terminationConditions: ['workshop_closed', 'arc_resolved', 'character_retired']
  },
  {
    id: 'arc_isk_09_foreign_merchant_network',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'REGION',
    titleTh: 'เครือข่ายพ่อค้าต่างแดน',
    summaryTh: 'การเชื่อมโยงตลาดต่างเมือง บริหารสินค้าคงคลัง และสร้างความเชื่อถือทางการค้าข้ามภูมิภาค',
    minAgeMonths: 192, maxAgeMonths: 780, entryRequirements: ['commerce_capital_ready'],
    approaches: ['long_term_contracts', 'seasonal_arbitrage', 'local_focus'],
    approachLabelsTh: ['ทำสัญญาส่งสินค้าระยะยาวกับคู่ค้า', 'ปรับชนิดสินค้าตามฤดูกาลและราคาตลาด', 'ลดขนาดมาดูแลตลาดในเมืองหลัก'],
    resolutions: ['regional_trade_house', 'reliable_broker_network', 'stable_local_merchant'],
    stageLabelsTh: ['สำรวจส่วนต่างราคาต่างเมือง', 'ทดลองส่งสินค้ารอบแรก', 'รับมือความผันผวนของเส้นทางและภาษี', 'ขยายคู่ค้าและคลังสินค้า', 'สร้างเครือข่ายการค้าข้ามอาณาจักร', 'รักษากิจการค้าท้องถิ่นที่ปลอดภัยกว่า'],
    stageDescsTh: ['ตรวจสอบข้อมูลราคาสินค้าและต้นทุนขนส่งระหว่างเมืองจริง', 'ร่วมมือกับกองคาราวานจัดส่งสินค้ารอบทดลอง', 'บริหารความเสี่ยงจากสภาพอากาศและการเปลี่ยนแปลงของตลาด', 'ทำข้อตกลงระยะยาวกับตัวแทนการค้าในหลายเมือง', 'เครือข่ายพ่อค้าสร้างรายได้และช่วยกระจายสินค้าในภูมิภาค', 'ถอยจากเส้นทางเสี่ยงสูงมาดูแลลูกค้าประจำในเมืองเกิด'],
    terminationConditions: ['capital_lost', 'arc_resolved', 'trade_withdrawn']
  },
  {
    id: 'arc_isk_10_healer_community',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'REGION',
    titleTh: 'ผู้รักษากับการพัฒนาชุมชน',
    summaryTh: 'การใช้ความรู้ด้านการแพทย์ สมุนไพร หรือเวทรักษาเพื่อยกระดับคุณภาพชีวิตของชาวเมือง',
    minAgeMonths: 168, maxAgeMonths: 840, entryRequirements: ['healing_or_medicine_skill'],
    approaches: ['public_clinic', 'herbal_research', 'mobile_aid'],
    approachLabelsTh: ['เปิดสถานรักษาดูแลชาวบ้านสม่ำเสมอ', 'วิจัยสูตรยาและเพาะปลูกสมุนไพร', 'ออกหน่วยดูแลหมู่บ้านห่างไกล'],
    resolutions: ['community_sanctuary', 'renowned_herbalist', 'beloved_town_healer'],
    stageLabelsTh: ['เริ่มช่วยเหลือผู้ป่วยใกล้ตัว', 'จัดหาเวชภัณฑ์และสมุนไพร', 'รับมือฤดูโรคระบาดหรือผู้บาดเจ็บ', 'ร่วมมือกับชุมชนวางระบบสาธารณสุข', 'ยกระดับสุขภาพของชุมชนได้อย่างยั่งยืน', 'ดูแลผู้ป่วยในขอบเขตที่กำลังกายรองรับ'],
    stageDescsTh: ['ลงมือช่วยดูแลอาการเจ็บป่วยพื้นฐานให้คนรอบข้าง', 'วางแผนจัดหาและเก็บรักษายาตามงบประมาณจริง', 'เผชิญช่วงเวลาที่มีผู้ป่วยเพิ่มขึ้นและต้องการการจัดการอย่างเป็นระบบ', 'ชักชวนผู้ช่วยและคนในชุมชนร่วมดูแลสุขอนามัยพื้นฐาน', 'สร้างสถานพยาบาลหรือเครือข่ายผู้รักษาที่พึ่งพาได้จริง', 'ดูแลผู้ป่วยใกล้เคียงอย่างเรียบง่ายและสม่ำเสมอ'],
    terminationConditions: ['arc_resolved', 'character_deceased', 'clinic_handed_over']
  },
  {
    id: 'arc_isk_11_kingdom_change_role',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'WORLD',
    titleTh: 'บทบาทในความเปลี่ยนแปลงของอาณาจักร',
    summaryTh: 'การเลือกจุดยืนและบทบาทจริงท่ามกลางความเปลี่ยนแปลงทางการเมืองและสงครามมงกุฎผลึก',
    minAgeMonths: 192, maxAgeMonths: 840, entryRequirements: ['world_main_story_active'],
    approaches: ['diplomatic_mediation', 'civilian_logistics', 'detached_observer'],
    approachLabelsTh: ['สนับสนุนการเจรจาและลดความขัดแย้ง', 'ช่วยด้านเสบียง การแพทย์ และงานวิจัย', 'สังเกตการณ์และดูแลครอบครัวตามปกติ'],
    resolutions: ['peacemaker_contributor', 'civic_pillar', 'surviving_witness'],
    stageLabelsTh: ['สัญญาณความตึงเครียดในอาณาจักร', 'ประเมินบทบาทตามสถานะจริง', 'มีส่วนร่วมตามความสามารถ', 'ช่วงคลี่คลายความขัดแย้ง', 'ร่วมวางรากฐานการฟื้นฟูอาณาจักร', 'ผ่านพ้นยุคสมัยในฐานะพลเมืองธรรมดา'],
    stageDescsTh: ['ข่าวสารความเคลื่อนไหวของฝ่ายต่างๆ เริ่มกระทบเศรษฐกิจและความปลอดภัย', 'ตรวจสอบสิทธิ์ ทรัพยากร และผลกระทบต่อคนรอบตัวก่อนเลือกจุดยืน', 'ลงมือช่วยงานตามบทบาทที่เหมาะสมโดยไม่ถูกบังคับเป็นผู้นำ', 'เหตุการณ์ดำเนินสู่บทสรุปจากการตัดสินใจของทุกฝ่ายในโลก', 'มีส่วนร่วมในระยะฟื้นฟูหลังความขัดแย้งคลี่คลาย', 'ยังคงใช้ชีวิตประจำวันได้อย่างสมบูรณ์ในยุคหลังวิกฤต'],
    terminationConditions: ['world_story_resolved', 'arc_resolved', 'character_deceased']
  },
  {
    id: 'arc_isk_12_grimoire_legacy',
    worldScope: 'isekai', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'มรดกแห่งตำราและศาสตร์วิชา',
    summaryTh: 'การรวบรวมความรู้เวทมนตร์และประสบการณ์ชีวิตไว้เป็นตำราถาวรให้รุ่นหลังศึกษาต่อ',
    minAgeMonths: 276, maxAgeMonths: 960, entryRequirements: ['isekai_scholar_or_mage'],
    approaches: ['compile_grimoire', 'donate_to_archive', 'teach_family_heirs'],
    approachLabelsTh: ['เรียบเรียงตำราหลักและตรวจสอบความถูกต้อง', 'มอบสำเนาให้หอจดหมายเหตุสาธารณะ', 'ถ่ายทอดและอธิบายให้ลูกหลานทีละบท'],
    resolutions: ['canonical_grimoire', 'public_arcane_library', 'family_study_heirloom'],
    stageLabelsTh: ['คัดเลือกองค์ความรู้ที่พิสูจน์แล้ว', 'ลงมือเขียนและตรวจทานตำรา', 'ทดสอบให้ศิษย์อ่านทำความเข้าใจ', 'จัดเก็บรักษาให้พ้นความเสียหาย', 'ตำรากลายเป็นมรดกความรู้ข้ามยุค', 'ทิ้งบันทึกฉบับร่างไว้ให้ครอบครัวเก็บรักษา'],
    stageDescsTh: ['แยกแยะทฤษฎีที่พิสูจน์แล้วออกจากข้อสันนิษฐานที่ยังไม่แน่นอน', 'จัดทำบันทึกอย่างเป็นระบบโดยใช้เวลาและงบประมาณจริง', 'ให้ผู้เรียนรุ่นใหม่ลองศึกษาเพื่อให้มั่นใจว่าเข้าใจได้จริงโดยไม่คัดลอกความทรงจำ', 'จัดทำสำเนาและมอบให้สถาบันหรือหอจดหมายเหตุช่วยดูแล', 'องค์ความรู้ยังคงถูกนำไปใช้และต่อยอดในรุ่นลูกหลาน', 'เก็บรักษาไว้ในครอบครัวเพื่อเป็นแหล่งอ้างอิงในอนาคต'],
    terminationConditions: ['arc_resolved', 'character_deceased_with_legacy_saved']
  },

  // =========================================================================
  // HUNTER — 12 ARCS (Section 37)
  // =========================================================================
  {
    id: 'arc_hnt_01_pre_gate_friendship',
    worldScope: 'hunter', eraScope: 'pre_first_gate', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'มิตรภาพก่อนยุค First Gate',
    summaryTh: 'ความสัมพันธ์วัยเยาว์ในโลกสมัยใหม่ก่อนเกิด First Gate ที่ยังคงส่งผลเมื่อโลกเข้าสู่ยุคใหม่',
    minAgeMonths: 60, maxAgeMonths: 240, entryRequirements: ['pre_first_gate_era', 'known_living_friend'],
    approaches: ['school_companionship', 'shared_hobby_club', 'natural_drift'],
    approachLabelsTh: ['เรียนและเติบโตเคียงข้างกันในโรงเรียน', 'ทำกิจกรรมชมรมและความสนใจร่วมกัน', 'แยกย้ายตามแผนการเรียน'],
    resolutions: ['pre_gate_lifelong_bond', 'post_gate_reunion_allies', 'cherished_ordinary_days'],
    stageLabelsTh: ['วันธรรมดาในเมืองสมัยใหม่', 'สร้างความทรงจำร่วมวัยเรียน', 'โลกเข้าสู่จุดเปลี่ยนยุคเกต', 'กลับมาพบกันในบทบาทใหม่', 'มิตรภาพที่ยืนหยัดข้ามการเปลี่ยนยุค', 'เก็บความทรงจำวันก่อนยุคเกตไว้ในใจ'],
    stageDescsTh: ['ใช้ชีวิตเรียนหนังสือและทำกิจกรรมสมัยใหม่ปกติร่วมกับเพื่อน', 'ช่วยเหลือกันในเรื่องการเรียนและครอบครัวโดยยังไม่มีเกตหรือพลังพิเศษ', 'เมื่อยุคสมัยเปลี่ยนไป ชีวิตของแต่ละคนเริ่มได้รับผลกระทบต่างกัน', 'ได้ติดต่อหรือพบเพื่อนเก่าอีกครั้งหลังต่างคนต่างมีเส้นทางของตนเอง', 'สายสัมพันธ์ที่สร้างไว้ตั้งแต่วัยเด็กยังคงเป็นแรงสนับสนุนสำคัญ', 'แม้ต่างฝ่ายต่างมีภาระใหม่ แต่ยังระลึกถึงกันด้วยความปรารถนาดี'],
    terminationConditions: ['friend_deceased', 'arc_resolved', 'long_separation']
  },
  {
    id: 'arc_hnt_02_post_evaluation_life',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'ชีวิตหลังการประเมินพลัง',
    summaryTh: 'การปรับตัวและวางแผนอาชีพอย่างมีเหตุผลหลังทราบผลการประเมินพลังตื่นรู้จริง',
    minAgeMonths: 144, maxAgeMonths: 420, entryRequirements: ['first_gate_opened', 'age_12_plus'],
    approaches: ['hunter_training', 'hybrid_career', 'civilian_focus'],
    approachLabelsTh: ['เข้าหลักสูตรฝึกฝนภาคสนามอย่างเป็นขั้นตอน', 'ทำงานสายวิชาชีพควบคู่การพัฒนาทักษะ', 'เลือกเส้นทางพลเรือนเต็มตัว'],
    resolutions: ['licensed_specialist', 'balanced_modern_life', 'confident_civilian'],
    stageLabelsTh: ['รับทราบผลประเมินอย่างเป็นทางการ', 'ปรึกษาครอบครัวและวางแผน', 'ทดลองเส้นทางที่เลือก', 'ประเมินความเสี่ยงและผลตอบแทน', 'ลงหลักปักฐานในเส้นทางที่เหมาะสม', 'ปรับแผนไปสู่ชีวิตที่ปลอดภัยกว่า'],
    stageDescsTh: ['เผชิญความจริงของระดับพลังหรือสถานะการตื่นรู้โดยไม่หลงภาพลวงตา', 'พิจารณาทางเลือกทางการศึกษา อาชีพ และความปลอดภัยร่วมกับคนใกล้ชิด', 'เริ่มต้นฝึกฝนหรือเข้าทำงานตามคุณสมบัติที่ผ่านเกณฑ์จริง', 'เปรียบเทียบความก้าวหน้ากับความเสี่ยงต่อสุขภาพและเวลา', 'สร้างเส้นทางชีวิตที่สอดคล้องกับศักยภาพจริงของตนเอง', 'เลือกจังหวะชีวิตที่มั่นคงโดยไม่ฝืนความเสี่ยงเกินจำเป็น'],
    terminationConditions: ['arc_resolved', 'character_deceased', 'plan_pivoted']
  },
  {
    id: 'arc_hnt_03_unawakened_path',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'ผู้ไม่ตื่นพลังที่ค้นพบเส้นทางตนเอง',
    summaryTh: 'การสร้างคุณค่า อาชีพ และบทบาทสำคัญในยุคเกตด้วยความรู้ เทคโนโลยี และการบริหารโดยไม่ต้องมีพลังพิเศษ',
    minAgeMonths: 156, maxAgeMonths: 720, entryRequirements: ['first_gate_opened', 'unawakened_or_civilian'],
    approaches: ['tech_and_analysis', 'logistics_management', 'ordinary_craft'],
    approachLabelsTh: ['พัฒนาความเชี่ยวชาญด้านข้อมูลและเทคโนโลยี', 'บริหารงานสนับสนุนและการจัดการองค์กร', 'สร้างความมั่นคงในอาชีพพลเรือนทั่วไป'],
    resolutions: ['indispensable_civilian_expert', 'respected_operations_director', 'fulfilled_ordinary_life'],
    stageLabelsTh: ['ยอมรับโลกยุคเกตในฐานะพลเรือน', 'ค้นหาช่องว่างที่ทักษะธรรมดาจำเป็น', 'พิสูจน์ผลงานท่ามกลางความสงสัย', 'สร้างความเชื่อมั่นร่วมกับองค์กร', 'ยืนหยัดอย่างภาคภูมิในเส้นทางของตนเอง', 'ใช้ชีวิตพลเรือนอย่างสงบมั่นคง'],
    stageDescsTh: ['มองเห็นว่าสังคมยุคเกตยังคงต้องการวิศวกร แพทย์ นักวิเคราะห์ และผู้บริหาร', 'พัฒนาทักษะเฉพาะทางที่ตอบโจทย์เศรษฐกิจและระบบสนับสนุนจริง', 'ส่งมอบผลงานที่วัดผลได้จนลบอคติเรื่องการไม่ตื่นพลัง', 'ได้รับโอกาสทำงานร่วมกับสถาบันหรือกิลด์ในฐานะผู้เชี่ยวชาญ', 'พิสูจน์ว่าคุณค่าของชีวิตไม่ได้ขึ้นอยู่กับระดับพลังตื่นรู้เพียงอย่างเดียว', 'รักษาความสุขและความมั่นคงในอาชีพประจำวัน'],
    terminationConditions: ['arc_resolved', 'character_awakened_late', 'plan_pivoted']
  },
  {
    id: 'arc_hnt_04_hunter_specialist',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'Hunter ผู้พัฒนาความเชี่ยวชาญ',
    summaryTh: 'การฝึกฝนอย่างมีวินัย การประเมินระดับความเสี่ยง และสร้างความเชี่ยวชาญเฉพาะด้านในภารกิจเกต',
    minAgeMonths: 168, maxAgeMonths: 600, entryRequirements: ['first_gate_opened', 'hunter_awakened'],
    approaches: ['tactical_mastery', 'recon_specialist', 'defensive_safety'],
    approachLabelsTh: ['ฝึกฝนยุทธวิธีและการประสานงานทีม', 'เชี่ยวชาญการสำรวจและวิเคราะห์สภาพเกต', 'เน้นการป้องกันและลดความสูญเสีย'],
    resolutions: ['elite_specialist_hunter', 'trusted_field_analyst', 'safe_veteran'],
    stageLabelsTh: ['เข้าสู่ภาคสนามระดับต้น', 'ค้นพบบทบาทที่ถนัดในทีม', 'รับมือเกตที่มีความซับซ้อนสูงขึ้น', 'ผ่านบททดสอบวิกฤตภาคสนาม', 'ได้รับการยอมรับในฐานะผู้เชี่ยวชาญภาคสนาม', 'ปรับลดความถี่ภารกิจเพื่อรักษาสุขภาพ'],
    stageDescsTh: ['เรียนรู้ระเบียบความปลอดภัยและทำภารกิจระดับเริ่มต้นตามสิทธิ์จริง', 'ฝึกทักษะเฉพาะทางที่ช่วยเสริมประสิทธิภาพของทีม', 'พบสภาพแวดล้อมในเกตที่ต้องใช้ทั้งสติปัญญาและการเตรียมอุปกรณ์', 'ตัดสินใจอย่างรอบคอบเพื่อพาทีมผ่านสถานการณ์กดดันได้สำเร็จ', 'สร้างชื่อเสียงจากความแม่นยำและอัตราความปลอดภัยสูง', 'หันมารับงานเฉพาะที่ประเมินความเสี่ยงแล้วว่าคุ้มค่า'],
    terminationConditions: ['severe_injury', 'arc_resolved', 'retired_from_field']
  },
  {
    id: 'arc_hnt_05_mission_squad',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'MEDIUM', defaultScope: 'ORGANIZATION',
    titleTh: 'การสร้างทีมภารกิจ',
    summaryTh: 'การรวมตัวสมาชิกที่ไว้ใจได้ แบ่งหน้าที่ จัดสรรผลตอบแทน และสร้างความสามัคคีในทีม',
    minAgeMonths: 180, maxAgeMonths: 600, entryRequirements: ['first_gate_opened', 'known_allies_available'],
    approaches: ['equal_profit_share', 'role_specialized_squad', 'disband_amicably'],
    approachLabelsTh: ['แบ่งผลตอบแทนและต้นทุนอย่างโปร่งใส', 'ฝึกซ้อมรูปขบวนตามบทบาทเฉพาะทาง', 'แยกย้ายเมื่อสมาชิกมีเป้าหมายใหม่'],
    resolutions: ['veteran_raid_team', 'core_guild_unit', 'friendly_alumni'],
    stageLabelsTh: ['ชักชวนสมาชิกที่มีเป้าหมายตรงกัน', 'ซ้อมแผนและการสื่อสารร่วมกัน', 'ออกปฏิบัติภารกิจจริงครั้งแรก', 'จัดการความขัดแย้งเรื่องความเสี่ยงและงบ', 'ทีมภารกิจที่ไว้วางใจกันได้เต็มที่', 'ปิดฉากทีมด้วยมิตรภาพที่ดีต่อกัน'],
    stageDescsTh: ['คัดเลือกเพื่อนร่วมทีมจาก NPC ที่มีชีวิตและคุณสมบัติเหมาะสม', 'ตกลงกติกาความปลอดภัยและแผนถอยฉุกเฉินก่อนลงพื้นที่', 'ทำภารกิจร่วมกันและปรับจุดบกพร่องจากประสบการณ์จริง', 'เจรจาจัดสรรค่าตอบแทนและวันพักฟื้นอย่างยุติธรรม', 'ทีมกลายเป็นหน่วยที่ทำงานประสานกันได้อย่างมีประสิทธิภาพ', 'แต่ละคนแยกย้ายไปเติบโตในสายงานใหม่โดยยังช่วยเหลือกัน'],
    terminationConditions: ['members_unavailable', 'arc_resolved', 'squad_disbanded']
  },
  {
    id: 'arc_hnt_06_post_injury_pivot',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การเปลี่ยนอาชีพหลังได้รับบาดเจ็บ',
    summaryTh: 'การฟื้นฟูร่างกายและการนำประสบการณ์ภาคสนามมาปรับเปลี่ยนสู่บทบาทอาชีพใหม่ที่ยั่งยืน',
    minAgeMonths: 180, maxAgeMonths: 660, entryRequirements: ['first_gate_opened', 'injury_or_health_setback'],
    approaches: ['instructor_role', 'analyst_transition', 'business_support'],
    approachLabelsTh: ['ผันตัวเป็นครูฝึกความปลอดภัยภาคสนาม', 'ย้ายสู่สายงานวิเคราะห์ข้อมูลและยุทธวิธี', 'เปิดกิจการสนับสนุนอุปกรณ์'],
    resolutions: ['respected_instructor', 'tactical_director', 'healthy_new_career'],
    stageLabelsTh: ['เผชิญข้อจำกัดทางร่างกาย', 'เข้าสู่กระบวนการฟื้นฟู', 'สำรวจอาชีพที่ใช้ประสบการณ์เดิม', 'พิสูจน์คุณค่าในบทบาทใหม่', 'ตั้งหลักมั่นคงในอาชีพใหม่หลังบาดเจ็บ', 'เลือกพักฟื้นและใช้ชีวิตเรียบง่าย'],
    stageDescsTh: ['ยอมรับความจริงเรื่องอาการบาดเจ็บโดยไม่ฝืนลงพื้นที่เสี่ยงอันตราย', 'ปฏิบัติตามแผนฟื้นฟูและจัดสรรเงินออมช่วงพักงาน', 'นำความรู้จากภาคสนามมาปรับใช้ในงานที่ไม่ต้องเสี่ยงชีวิต', 'ได้รับความไว้วางใจจากเพื่อนร่วมงานและองค์กรในหน้าที่ใหม่', 'สร้างความก้าวหน้าและสุขภาพที่มั่นคงในเส้นทางใหม่', 'ให้ความสำคัญกับสุขภาพและครอบครัวเป็นอันดับแรก'],
    terminationConditions: ['arc_resolved', 'character_deceased', 'returned_to_field']
  },
  {
    id: 'arc_hnt_07_dimensional_research',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'งานวิจัยพลังต่างมิติ',
    summaryTh: 'การเก็บข้อมูลรอยแยก วิเคราะห์พลังงาน และส่งมอบผลวิจัยเข้าสู่ระบบเทคโนโลยีจริงของโลก',
    minAgeMonths: 180, maxAgeMonths: 780, entryRequirements: ['first_gate_opened', 'high_intelligence'],
    approaches: ['institute_grant', 'field_data_partnership', 'open_data_sharing'],
    approachLabelsTh: ['ขอทุนและใช้ห้องปฏิบัติการสถาบันวิจัย', 'ร่วมมือกับทีมสำรวจเก็บข้อมูลภาคสนาม', 'เปิดเผยข้อมูลพื้นฐานให้วงการวิจัยช่วยตรวจสอบ'],
    resolutions: ['rift_science_breakthrough', 'adopted_safety_protocol', 'published_baseline_study'],
    stageLabelsTh: ['ตั้งโจทย์วิจัยพลังงานรอยแยก', 'จัดหาทุนและเก็บตัวอย่างข้อมูล', 'วิเคราะห์ผลและตรวจแก้ความคลาดเคลื่อน', 'ทดสอบแบบจำลองกับข้อมูลจริง', 'ผลวิจัยเข้าสู่เทคโนโลยีควบคุมรอยแยก', 'ตีพิมพ์ชุดข้อมูลพื้นฐานไว้ให้รุ่นถัดไป'],
    stageDescsTh: ['กำหนดคำถามวิจัยที่ตอบปัญหาความปลอดภัยหรือพลังงานยุคเกต', 'ประสานงานองค์กรที่มีงบประมาณและสิทธิ์เข้าถึงพื้นที่จริง', 'ใช้ทักษะวิเคราะห์ตรวจสอบความผิดพลาดของข้อมูลอย่างรอบคอบ', 'เทียบผลการคำนวณกับเหตุการณ์เกตที่เกิดขึ้นจริง', 'องค์ความรู้ใหม่ถูกนำไปปรับใช้จริงในระบบวิจัยของโลก', 'สรุปผลเท่าที่พิสูจน์ได้โดยไม่กล่าวอ้างเกินข้อเท็จจริง'],
    terminationConditions: ['arc_resolved', 'funding_ended', 'project_merged']
  },
  {
    id: 'arc_hnt_08_gate_era_equipment',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'การคิดค้นอุปกรณ์ยุค Gate',
    summaryTh: 'การออกแบบ ทดสอบ และรับรองมาตรฐานอุปกรณ์ตรวจจับหรือป้องกันสำหรับผู้ปฏิบัติงานยุคเกต',
    minAgeMonths: 180, maxAgeMonths: 720, entryRequirements: ['first_gate_opened', 'engineering_or_craft_skill'],
    approaches: ['prototype_and_patent', 'guild_co_development', 'license_design'],
    approachLabelsTh: ['สร้างต้นแบบและยื่นจดสิทธิบัตร', 'ร่วมพัฒนากับกิลด์ภาคสนามโดยตรง', 'ขายแบบแปลนให้โรงงานมาตรฐานผลิต'],
    resolutions: ['standard_gate_equipment', 'specialized_gear_brand', 'licensed_innovation'],
    stageLabelsTh: ['ระบุปัญหาอุปกรณ์ภาคสนาม', 'ออกแบบและสร้างชิ้นงานต้นแบบ', 'ทดสอบความทนทานกับทีมภาคสนาม', 'ผ่านการรับรองความปลอดภัยของสมาคม', 'อุปกรณ์ถูกผลิตใช้งานแพร่หลาย', 'ส่งมอบแบบแปลนเพื่อรับค่าตอบแทนอย่างเหมาะสม'],
    stageDescsTh: ['รับฟังข้อจำกัดจริงของเครื่องมือที่ฮันเตอร์และเจ้าหน้าที่ใช้งานอยู่', 'ลงทุนจัดหาวัสดุและประกอบต้นแบบเพื่อทดสอบในห้องปฏิบัติการ', 'ปรับแก้ตามผลตอบรับจากผู้ใช้งานจริงในภาคสนาม', 'ผ่านขั้นตอนตรวจสอบมาตรฐานโดยไม่ลัดขั้นตอนความปลอดภัย', 'อุปกรณ์ช่วยลดความเสี่ยงภาคสนามและสร้างรายได้ให้กิจการ', 'เลือกขายสิทธิ์การผลิตเพื่อลดภาระการบริหารโรงงาน'],
    terminationConditions: ['arc_resolved', 'budget_shortfall', 'design_retired']
  },
  {
    id: 'arc_hnt_09_founding_guild',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'DYNASTY', defaultScope: 'ORGANIZATION',
    titleTh: 'การก่อตั้งกิลด์',
    summaryTh: 'การระดมทุน ขึ้นทะเบียน รับสมาชิก และบริหารองค์กรกิลด์อย่างโปร่งใสภายใต้กฎหมายยุคเกต',
    minAgeMonths: 216, maxAgeMonths: 840, entryRequirements: ['first_gate_opened', 'high_capital_and_leadership'],
    approaches: ['safety_first_guild', 'research_oriented_guild', 'boutique_contractor'],
    approachLabelsTh: ['วางระบบสวัสดิการและความปลอดภัยเข้มงวด', 'เน้นสัญญาสืบค้นและงานวิจัยรอยแยก', 'บริหารกิลด์ขนาดกะทัดรัดเน้นคล่องตัว'],
    resolutions: ['premier_regional_guild', 'specialized_survey_guild', 'orderly_guild_merger'],
    stageLabelsTh: ['เตรียมทุนและเอกสารจัดตั้ง', 'รับรองใบอนุญาตและเปิดรับสมาชิก', 'บริหารสัญญางานและกระแสเงินสด', 'รับมือการแข่งขันและเหตุฉุกเฉิน', 'กิลด์เติบโตเป็นสถาบันที่น่าเชื่อถือ', 'ควบรวมหรือส่งต่อการบริหารอย่างเรียบร้อย'],
    stageDescsTh: ['วางแผนงบสำรองและจัดหาผู้ร่วมก่อตั้งที่มีคุณสมบัติครบถ้วน', 'ยื่นจดทะเบียนตามระเบียบสมาคมและคัดเลือกสมาชิกชุดแรก', 'จัดสมดุลระหว่างรายได้จากภารกิจกับต้นทุนอุปกรณ์และค่ารักษา', 'ตัดสินใจอย่างรอบคอบเมื่อเผชิญแรงกดดันจากตลาดและสถานการณ์เกต', 'กิลด์สร้างชื่อเสียงจากมาตรฐานการทำงานและความโปร่งใส', 'ถ่ายโอนกิจการให้ผู้บริหารที่เหมาะสมดูแลต่ออย่างยั่งยืน'],
    terminationConditions: ['guild_dissolved', 'arc_resolved', 'leadership_transferred']
  },
  {
    id: 'arc_hnt_10_hunter_support_business',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'การเติบโตของธุรกิจสนับสนุน Hunter',
    summaryTh: 'การสร้างธุรกิจเวชภัณฑ์ ขนส่ง ซ่อมบำรุง หรือวิเคราะห์ข้อมูลที่ขับเคลื่อนเศรษฐกิจยุคเกต',
    minAgeMonths: 192, maxAgeMonths: 780, entryRequirements: ['first_gate_opened', 'business_capital_ready'],
    approaches: ['supply_chain_scale', 'premium_service_niche', 'steady_local_vendor'],
    approachLabelsTh: ['ขยายห่วงโซ่อุปทานรองรับหลายกิลด์', 'เน้นบริการเฉพาะทางคุณภาพสูง', 'รักษาฐานลูกค้าประจำในเขตเมือง'],
    resolutions: ['major_support_enterprise', 'trusted_guild_supplier', 'sustainable_service_shop'],
    stageLabelsTh: ['จับความต้องการตลาดยุคเกต', 'เริ่มต้นบริการสนับสนุนรุ่นแรก', 'ทำสัญญาจัดหาวัสดุและคุมคุณภาพ', 'ขยายฐานลูกค้าข้ามองค์กร', 'ธุรกิจสนับสนุนเติบโตมั่นคง', 'คงขนาดกิจการที่บริหารได้สบายมือ'],
    stageDescsTh: ['วิเคราะห์สินค้าและบริการที่กิลด์และพลเรือนต้องการอย่างต่อเนื่อง', 'ลงทุนเปิดบริการขนาดเล็กและพิสูจน์ความตรงต่อเวลา', 'จัดการต้นทุนผลึกและวัตถุดิบที่ราคาผันผวนตามภาวะตลาด', 'สร้างความสัมพันธ์ระยะยาวกับผู้จัดซื้อของหลายองค์กร', 'กิจการกลายเป็นฟันเฟืองสำคัญของเศรษฐกิจยุคเกต', 'เน้นความมั่นคงของกำไรและความสมดุลของเวลา'],
    terminationConditions: ['business_closed', 'arc_resolved', 'owner_retired']
  },
  {
    id: 'arc_hnt_11_global_crisis_coop',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'WORLD',
    titleTh: 'ความร่วมมือเพื่อแก้ปัญหาระดับโลก',
    summaryTh: 'การประสานงานข้ามองค์กรและบทบาทจริงของผู้เล่นในยุคแห่งรอยแยกและช่วงฟื้นฟูโลก',
    minAgeMonths: 192, maxAgeMonths: 840, entryRequirements: ['first_gate_opened', 'world_main_story_active'],
    approaches: ['scientific_coalition', 'frontline_coordination', 'civilian_resilience'],
    approachLabelsTh: ['ร่วมมือทางวิทยาศาสตร์และการควบคุมรอยแยก', 'ประสานแนวป้องกันและงานภาคสนาม', 'ดูแลระบบช่วยเหลือพลเรือนและโครงสร้างพื้นฐาน'],
    resolutions: ['global_accord_partner', 'crisis_stabilization_pillar', 'resilient_citizen_record'],
    stageLabelsTh: ['รับรู้สัญญาณวิกฤตยุคแห่งรอยแยก', 'ประเมินบทบาทที่ทำได้จริง', 'ร่วมปฏิบัติการตามความเชี่ยวชาญ', 'ช่วงหัวเลี้ยวหัวต่อของความร่วมมือ', 'มีส่วนร่วมคลี่คลายและฟื้นฟูยุคสมัย', 'บันทึกประวัติศาสตร์ในฐานะผู้ผ่านยุคสมัย'],
    stageDescsTh: ['ความผันผวนของรอยแยกระดับภูมิภาคส่งผลต่อเศรษฐกิจและสังคมทั่วโลก', 'เลือกบทบาทที่สอดคล้องกับทักษะและสถานะจริงโดยไม่บังคับเป็นผู้นำโลก', 'ทำงานร่วมกับสถาบันวิจัย กิลด์ หรือหน่วยงานพลเรือนตามกำลัง', 'ผลลัพธ์ขึ้นอยู่กับการตัดสินใจของทุกฝ่ายและความพร้อมของทรัพยากรจริง', 'ร่วมผลักดันมาตรการฟื้นฟูระยะยาวหลังวิกฤตคลี่คลาย', 'ดำเนินชีวิตต่ออย่างมั่นคงในโลกที่ปรับตัวเข้าสู่สมดุลใหม่'],
    terminationConditions: ['world_story_resolved', 'arc_resolved', 'character_deceased']
  },
  {
    id: 'arc_hnt_12_hunter_retirement',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LIFETIME', defaultScope: 'CHARACTER',
    titleTh: 'ชีวิตหลังเกษียณจากวงการ Hunter',
    summaryTh: 'การวางมือจากงานเสี่ยงภัย ถ่ายโอนบทบาท และค้นหาความสงบและความหมายใหม่ในวัยผู้ใหญ่ตอนปลาย',
    minAgeMonths: 360, maxAgeMonths: 960, entryRequirements: ['first_gate_opened', 'mature_age'],
    approaches: ['mentoring_rookies', 'advisory_board', 'peaceful_family_life'],
    approachLabelsTh: ['ถ่ายทอดบทเรียนความปลอดภัยให้รุ่นใหม่', 'เป็นที่ปรึกษาวางแผนให้สมาคมหรือกิลด์', 'ทุ่มเทเวลาให้ครอบครัวและสุขภาพ'],
    resolutions: ['revered_mentor_elder', 'wise_guild_advisor', 'serene_retirement'],
    stageLabelsTh: ['ตัดสินใจลดงานภาคสนาม', 'ส่งมอบหน้าที่และจัดการทรัพย์สิน', 'ปรับตัวกับจังหวะชีวิตที่ช้าลง', 'ค้นพบบทบาทใหม่ที่มีคุณค่า', 'บั้นปลายชีวิตที่สงบและน่าภาคภูมิ', 'ปิดฉากยุคภาคสนามอย่างเรียบง่าย'],
    stageDescsTh: ['ประเมินสุขภาพและเป้าหมายชีวิตก่อนวางมือจากงานเสี่ยงสูง', 'จัดระเบียบการเงิน สัญญา และถ่ายโอนงานให้คนรุ่นถัดไป', 'เรียนรู้การใช้ชีวิตประจำวันโดยไม่ต้องเผชิญแรงกดดันจากการลงเกต', 'เลือกแบ่งปันประสบการณ์หรือดูแลคนใกล้ชิดตามความพอใจ', 'สร้างความหมายใหม่ให้ช่วงปลายชีวิตพร้อมทิ้งมรดกทางความรู้ไว้', 'ใช้ชีวิตเรียบง่ายมั่นคงท่ามกลางคนรอบตัว'],
    terminationConditions: ['arc_resolved', 'character_deceased']
  }
];

export const STORY_ARC_TEMPLATES_36: StoryArcTemplate2[] = ARC_SEEDS_36.map(buildArcTemplate);
