import { WorldType } from '../../types/game';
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

interface PowerArcSeed {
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

function buildPowerArcTemplate(seed: PowerArcSeed): StoryArcTemplate2 {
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
        { toStateId: `${seed.id}_s2_commit`, approachId: a2, approachLabelTh: al2, requiredCondition: 'mentor_or_research_met', outcomeTag: 'COMMIT_METHODICAL' },
        { toStateId: `${seed.id}_s6_alt_end`, approachId: a3, approachLabelTh: al3, requiredCondition: 'always_valid', outcomeTag: 'DEFER_PATH' },
      ],
    },
    {
      stateId: `${seed.id}_s2_commit`,
      stage: 'COMMITMENT',
      labelTh: l1,
      descriptionTh: `เริ่มต้นการฝึกฝน ศึกษาข้อจำกัด และวางโครงสร้างพัฒนาของ "${seed.titleTh}"`,
      allowedTransitions: [
        { toStateId: `${seed.id}_s3_develop`, approachId: a1, approachLabelTh: al1, requiredCondition: 'practice_logged', outcomeTag: 'DISCIPLINED_GROWTH' },
        { toStateId: `${seed.id}_s4_turning`, approachId: a2, approachLabelTh: al2, requiredCondition: 'research_validated', outcomeTag: 'INSIGHT_ADVANCE' },
        { toStateId: `${seed.id}_s6_alt_end`, approachId: a3, approachLabelTh: al3, requiredCondition: 'plan_adjusted', outcomeTag: 'SAFE_PAUSE' },
      ],
    },
    {
      stateId: `${seed.id}_s3_develop`,
      stage: 'DEVELOPMENT',
      labelTh: l2,
      descriptionTh: `สั่งสมความชำนาญ ทดลองในสถานการณ์จริง และแก้จุดอ่อนของศาสตร์พลังอย่างเป็นขั้นตอน`,
      allowedTransitions: [
        { toStateId: `${seed.id}_s4_turning`, approachId: a1, approachLabelTh: al1, requiredCondition: 'threshold_met', outcomeTag: 'APPROACH_BREAKTHROUGH' },
        { toStateId: `${seed.id}_s4_turning`, approachId: a2, approachLabelTh: al2, requiredCondition: 'peer_review_passed', outcomeTag: 'VALIDATED_TURNING' },
        { toStateId: `${seed.id}_s6_alt_end`, approachId: a3, approachLabelTh: al3, requiredCondition: 'resource_limit', outcomeTag: 'CONSOLIDATE_CURRENT' },
      ],
    },
    {
      stateId: `${seed.id}_s4_turning`,
      stage: 'TURNING_POINT',
      labelTh: l3,
      descriptionTh: `บททดสอบสำคัญที่พิสูจน์การควบคุม ประสิทธิภาพ และการประยุกต์ใช้ศาสตร์พลังในชีวิตจริง`,
      allowedTransitions: [
        { toStateId: `${seed.id}_s5_resolve`, approachId: a1, approachLabelTh: al1, requiredCondition: 'mastery_verified', outcomeTag: 'BREAKTHROUGH_CONFIRMED' },
        { toStateId: `${seed.id}_s5_resolve`, approachId: a2, approachLabelTh: al2, requiredCondition: 'collaborative_proof', outcomeTag: 'SHARED_RECOGNITION' },
        { toStateId: `${seed.id}_s6_alt_end`, approachId: a3, approachLabelTh: al3, requiredCondition: 'partial_outcome', outcomeTag: 'LEARN_FROM_TRIAL' },
      ],
    },
    {
      stateId: `${seed.id}_s5_resolve`,
      stage: 'RESOLUTION',
      labelTh: l4,
      descriptionTh: `บันทึกหลักการ ผลลัพธ์ และมาตรฐานการใช้งานที่ผ่านการพิสูจน์จริงลงในประวัติศาสตร์พลัง`,
      allowedTransitions: [
        { toStateId: `${seed.id}_s6_aftermath`, approachId: a1, approachLabelTh: al1, requiredCondition: 'completed', outcomeTag: 'ENTER_AFTERMATH' },
      ],
    },
    {
      stateId: `${seed.id}_s6_aftermath`,
      stage: 'AFTERMATH',
      labelTh: l5,
      descriptionTh: `ผลสืบเนื่องระยะยาวที่สร้างสำนัก ตำรา หรือมาตรฐานศาสตร์วิชาให้คนรุ่นหลังได้เรียนรู้ต่อ`,
      allowedTransitions: [],
      isTerminal: true,
      resolutionType: 'RESOLVED',
    },
    {
      stateId: `${seed.id}_s6_alt_end`,
      stage: 'AFTERMATH',
      labelTh: 'การทบทวนและปรับทิศทางพัฒนาศาสตร์พลัง',
      descriptionTh: `เก็บบทเรียนและบันทึกการฝึกฝนไว้ต่อยอดเมื่อพร้อมโดยไม่สูญเสียพื้นฐานที่สั่งสมไว้`,
      allowedTransitions: [],
      isTerminal: true,
      resolutionType: 'ABANDONED',
    },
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
    terminationConditions: seed.terminationConditions,
  };
}

const POWER_ARC_SEEDS_30: PowerArcSeed[] = [
  // 10 COMMON POWER/DISCIPLINE ARCS
  {
    id: 'arc_pwr_com_01_disciplined_craft',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'วินัยการฝึกฝนสู่ความเป็นเลิศโดยไม่พึ่งพรสวรรค์ฟ้าประทาน',
    summaryTh: 'เส้นทางการฝึกฝนร่างกาย สติปัญญา และเทคนิคมาตรฐานอย่างต่อเนื่องจนก้าวข้ามข้อจำกัดเริ่มต้น',
    minAgeMonths: 144, maxAgeMonths: 960, entryRequirements: ['age_at_least_12'],
    approaches: ['daily_form_mastery', 'analytical_drill', 'balanced_pace'],
    approachLabelsTh: ['ฝึกท่วงท่าและพื้นฐานอย่างสม่ำเสมอ', 'บันทึกสถิติและปรับปรุงจุดอ่อนเชิงวิเคราะห์', 'รักษาจังหวะการฝึกอย่างสมดุล'],
    resolutions: ['SELF_MADE_MASTER', 'DISCIPLINED_EXEMPLAR', 'STEADY_VETERAN'],
    stageLabelsTh: ['ตั้งปณิธานการฝึก', 'วางตารางวินัยประจำเดือน', 'ข้ามผ่านกำแพงความเหนื่อยล้า', 'พิสูจน์ฝีมือในบททดสอบจริง', 'ได้รับการยอมรับจากวงการ', 'ถ่ายทอดวินัยสู่รุ่นน้อง'],
    terminationConditions: ['arc_completed'],
  },
  {
    id: 'arc_pwr_com_02_original_technique_design',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การคิดค้นศาสตร์วิชาเฉพาะตัวผ่านการทดลอง 7 ขั้นตอน',
    summaryTh: 'จากแนวคิดตั้งต้นสู่การออกแบบโครงสร้าง ทดสอบต้นแบบ แก้ไขความผิดพลาด และรับรองเป็นวิชาใช้งานจริง',
    minAgeMonths: 180, maxAgeMonths: 960, entryRequirements: ['age_at_least_15'],
    approaches: ['precision_engineering', 'field_iteration', 'peer_validation'],
    approachLabelsTh: ['เน้นความแม่นยำและลดต้นทุน', 'ทดสอบปรับแก้ในสภาพแวดล้อมจริง', 'ขอรับการประเมินจากผู้เชี่ยวชาญร่วมวงการ'],
    resolutions: ['RECOGNIZED_INNOVATOR', 'STANDARD_TECHNIQUE_AUTHOR', 'PRACTICAL_ARCHITECT'],
    stageLabelsTh: ['ร่างสมมติฐานวิชา', 'ออกแบบองค์ประกอบและข้อจำกัด', 'ทดสอบต้นแบบครั้งแรก', 'แก้ไขข้อบกพร่องจากการทดลอง', 'รับรองเป็นวิชาสมบูรณ์', 'ตีพิมพ์คู่มือและสอนต่อ'],
    terminationConditions: ['custom_skill_validated'],
  },
  {
    id: 'arc_pwr_com_03_skill_fusion_synthesis',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การผสานสองศาสตร์ต่างแขนงให้เกิดผลลัพธ์ใหม่',
    summaryTh: 'การศึกษาจุดเชื่อมโยงระหว่างสองทักษะที่เชี่ยวชาญจนสามารถหลอมรวมเป็นกระบวนท่าและวิธีปฏิบัติเฉพาะทาง',
    minAgeMonths: 192, maxAgeMonths: 960, entryRequirements: ['age_at_least_16'],
    approaches: ['structural_bridge', 'efficiency_merge', 'controlled_pilot'],
    approachLabelsTh: ['วิเคราะห์ความเข้ากันได้ของโครงสร้าง', 'มุ่งลดต้นทุนทรัพยากรรวม', 'ทดสอบผสานในขอบเขตปลอดภัย'],
    resolutions: ['SYNTHESIS_PIONEER', 'DUAL_CRAFT_MASTER', 'METHOD_BRIDGE_BUILDER'],
    stageLabelsTh: ['สังเกตจุดร่วมของสองทักษะ', 'ตรวจสอบข้อจำกัดการผสาน', 'ทดลองเชื่อมจังหวะการใช้งาน', 'ผ่านการทดสอบความเสถียร', 'ขึ้นทะเบียนวิชาผสานสำเร็จ', 'เปิดแนวทางใหม่ให้ผู้เรียนรุ่นหลัง'],
    terminationConditions: ['fusion_completed'],
  },
  {
    id: 'arc_pwr_com_04_overcoming_limitation',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การเปลี่ยนข้อจำกัดให้กลายเป็นจุดแข็งทางยุทธวิธี',
    summaryTh: 'เมื่อเผชิญข้อจำกัดด้านระยะ ทรัพยากร หรือสภาพร่างกาย ผู้ฝึกเรียนรู้ที่จะออกแบบวิธีการทำงานที่เหนือกว่าการใช้กำลัง',
    minAgeMonths: 168, maxAgeMonths: 960, entryRequirements: ['age_at_least_14'],
    approaches: ['tactical_adaptation', 'equipment_compensation', 'team_synergy'],
    approachLabelsTh: ['ปรับกลยุทธ์ให้สอดคล้องข้อจำกัด', 'เสริมด้วยเครื่องมือและอุปกรณ์มาตรฐาน', 'ประสานบทบาทกับสมาชิกทีม'],
    resolutions: ['TACTICAL_ADAPTER', 'PRECISION_SPECIALIST', 'RESILIENT_STRATEGIST'],
    stageLabelsTh: ['ตระหนักถึงข้อจำกัดที่แท้จริง', 'ศึกษาทางเลือกเชิงเทคนิค', 'ทดลองปรับรูปแบบการใช้งาน', 'พิสูจน์ผลในสถานการณ์กดดัน', 'สร้างเอกลักษณ์เฉพาะตัวที่ชัดเจน', 'เป็นแบบอย่างการแก้ปัญหาอย่างมีเหตุผล'],
    terminationConditions: ['limitation_adapted'],
  },
  {
    id: 'arc_pwr_com_05_mentorship_lineage',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'สายสัมพันธ์อาจารย์และศิษย์ในการถ่ายทอดศาสตร์วิชา',
    summaryTh: 'การเรียนรู้จากผู้มีประสบการณ์อย่างถ่อมตน และการส่งต่อหลักการฝึกฝนแก่ศิษย์รุ่นใหม่โดยไม่ลัดขั้นตอน',
    minAgeMonths: 168, maxAgeMonths: 1020, entryRequirements: ['age_at_least_14'],
    approaches: ['deep_apprenticeship', 'codify_curriculum', 'open_workshop'],
    approachLabelsTh: ['ฝึกฝนตามหลักสูตรอย่างเคร่งครัด', 'จัดทำตำราและบทฝึกที่เป็นระบบ', 'เปิดโรงฝึกแบ่งปันความรู้แก่ชุมชน'],
    resolutions: ['RESPECTED_MENTOR', 'LINEAGE_KEEPER', 'ACADEMY_FOUNDER'],
    stageLabelsTh: ['พบอาจารย์หรือศิษย์ผู้มุ่งมั่น', 'วางรากฐานจรรยาบรรณการฝึก', 'ผ่านการฝึกปฏิบัติร่วมกันหลายเดือน', 'ศิษย์พิสูจน์ฝีมือด้วยตนเองได้', 'บันทึกตำราประจำสายวิชา', 'สายวิชาคงอยู่และเติบโตต่อไป'],
    terminationConditions: ['mentorship_completed'],
  },
  {
    id: 'arc_pwr_com_06_founding_school_of_arts',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'การก่อตั้งสำนักและมาตรฐานวิชาชีพด้านศาสตร์พลัง',
    summaryTh: 'การรวบรวมตำรา วิธีการฝึก หลักสูตรความปลอดภัย และเครือข่ายศิษย์เพื่อก่อตั้งสถาบันฝึกฝนที่ยั่งยืน',
    minAgeMonths: 264, maxAgeMonths: 1080, entryRequirements: ['age_at_least_22'],
    approaches: ['formal_charter', 'research_guild', 'regional_outreach'],
    approachLabelsTh: ['จัดตั้งธรรมนูญและมาตรฐานความปลอดภัย', 'ผนวกงานวิจัยเข้ากับการฝึกสอน', 'ขยายโอกาสการเรียนรู้สู่ท้องถิ่น'],
    resolutions: ['GRAND_HEADMASTER', 'INSTITUTION_ARCHITECT', 'KEEPER_OF_STANDARDS'],
    stageLabelsTh: ['กำหนดแนวคิดและอุดมการณ์สำนัก', 'รวบรวมผู้ร่วมก่อตั้งและตำรา', 'เปิดรับศิษย์รุ่นแรกอย่างเป็นระบบ', 'ผ่านการประเมินมาตรฐานจากสังคม', 'สำนักได้รับการยอมรับระดับภูมิภาค', 'วางระบบผู้สืบทอดสถาบัน'],
    terminationConditions: ['school_established'],
  },
  {
    id: 'arc_pwr_com_07_recovery_from_setback',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การฟื้นตัวหลังความล้มเหลวในการทดลองและก้าวข้ามขีดจำกัด',
    summaryTh: 'เมื่อการทดลองหรือการทะลวงขีดจำกัดไม่เป็นไปตามหวัง การวิเคราะห์สาเหตุอย่างซื่อสัตย์คือกุญแจสู่ความสำเร็จครั้งต่อไป',
    minAgeMonths: 180, maxAgeMonths: 960, entryRequirements: ['age_at_least_15'],
    approaches: ['root_cause_audit', 'fundamental_rebuild', 'patient_rehab'],
    approachLabelsTh: ['ตรวจสอบจุดผิดพลาดทีละขั้นตอน', 'ทบทวนพื้นฐานให้มั่นคงก่อนลองใหม่', 'พักฟื้นและฟื้นฟูสมดุลร่างกาย'],
    resolutions: ['WISER_BREAKTHROUGH', 'UNSHAKABLE_SCHOLAR', 'COMEBACK_SPECIALIST'],
    stageLabelsTh: ['เผชิญผลลัพธ์ที่ไม่สมบูรณ์', 'บันทึกบทเรียนความล้มเหลว', 'ปรับแก้สมมติฐานและฝึกควบคุม', 'กลับมาทดสอบด้วยความพร้อมเต็มที่', 'บรรลุผลลัพธ์อย่างมั่นคง', 'แบ่งปันข้อควรระวังแก่วงการ'],
    terminationConditions: ['setback_overcome'],
  },
  {
    id: 'arc_pwr_com_08_applied_power_for_society',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'การประยุกต์ศาสตร์วิชาเพื่อแก้ปัญหาเศรษฐกิจและการผลิต',
    summaryTh: 'การนำความรู้และทักษะเฉพาะทางมาสร้างประโยชน์จริงในงานแพทย์ ช่าง วิศวกรรม และงานสาธารณะ',
    minAgeMonths: 192, maxAgeMonths: 960, entryRequirements: ['age_at_least_16'],
    approaches: ['medical_relief', 'industrial_craft', 'civic_infrastructure'],
    approachLabelsTh: ['ประยุกต์ใช้ในงานรักษาและกู้ภัย', 'ยกระดับงานผลิตและโรงช่าง', 'ปรับปรุงโครงสร้างพื้นฐานชุมชน'],
    resolutions: ['CIVIC_BENEFACTOR', 'APPLIED_ARTS_PIONEER', 'MASTER_PRACTITIONER'],
    stageLabelsTh: ['สำรวจปัญหาจริงในสายอาชีพ', 'ออกแบบวิธีประยุกต์ที่ปลอดภัย', 'ทดสอบในโครงการนำร่อง', 'พิสูจน์ผลผลิตและคุณภาพจริง', 'ขยายผลสู่มาตรฐานวิชาชีพ', 'สร้างคุณค่าแก่สังคมระยะยาว'],
    terminationConditions: ['applied_impact_achieved'],
  },
  {
    id: 'arc_pwr_com_09_cross_team_synergy',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'กลยุทธ์ประสานทีมต่างสายพลังในภารกิจซับซ้อน',
    summaryTh: 'การเรียนรู้ว่าความสำเร็จของภารกิจไม่ได้ขึ้นกับพลังเดี่ยวสูงสุด แต่ขึ้นกับการอุดจุดอ่อนและเสริมจุดแข็งระหว่างสมาชิกทีม',
    minAgeMonths: 180, maxAgeMonths: 960, entryRequirements: ['age_at_least_15'],
    approaches: ['role_optimization', 'signal_coordination', 'shared_defense'],
    approachLabelsTh: ['จัดสรรบทบาทตามความถนัดจริง', 'ฝึกสัญญาณประสานงานภาคสนาม', 'สร้างแผนคุ้มกันและสนับสนุนร่วม'],
    resolutions: ['SYNERGY_TACTICIAN', 'TRUSTED_TEAM_PILLAR', 'MISSION_ORCHESTRATOR'],
    stageLabelsTh: ['รวมตัวทีมต่างความถนัด', 'ซักซ้อมแผนรองรับจุดอ่อน', 'เผชิญสถานการณ์บังคับปรับแผน', 'ประสานจังหวะปิดจุดเสี่ยงได้สำเร็จ', 'สร้างชื่อเสียงในฐานะทีมยอดเยี่ยม', 'จัดทำคู่มือยุทธวิธีร่วมทีม'],
    terminationConditions: ['synergy_mastered'],
  },
  {
    id: 'arc_pwr_com_10_generational_codex',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'DYNASTY',
    titleTh: 'ตำราศาสตร์วิชาและมรดกความรู้ข้ามรุ่น',
    summaryTh: 'การรวบรวมบันทึกการฝึก งานวิจัย และหลักจรรยาบรรณไว้ในคลังความรู้ตระกูลเพื่อให้คนรุ่นหลังศึกษาต่อด้วยความเพียรของตนเอง',
    minAgeMonths: 480, maxAgeMonths: 1140, entryRequirements: ['age_at_least_40'],
    approaches: ['family_codex', 'public_library_grant', 'guild_endowment'],
    approachLabelsTh: ['เรียบเรียงตำราประจำตระกูล', 'มอบสำเนาให้หอสมุดสาธารณะ', 'จัดตั้งทุนสนับสนุนผู้วิจัยรุ่นใหม่'],
    resolutions: ['ETERNAL_ARCHIVIST', 'DYNASTY_OF_WISDOM', 'PATRON_OF_ARTS'],
    stageLabelsTh: ['ทบทวนบันทึกศาสตร์ตลอดชีวิต', 'คัดกรองเฉพาะความรู้ที่ผ่านการพิสูจน์', 'จัดทำคู่มือฝึกฝนอย่างปลอดภัย', 'มอบสิทธิ์เข้าถึงแก่ผู้สืบทอด', 'เห็นคนรุ่นใหม่ต่อยอดองค์ความรู้', 'มรดกทางปัญญาคงอยู่ข้ามกาลเวลา'],
    terminationConditions: ['codex_bequeathed'],
  },

  // 10 ISEKAI POWER ARCS
  {
    id: 'arc_pwr_ise_01_common_blessing_mastery',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'พรสามัญผู้พิสูจน์ศักยภาพเหนือความคาดหมาย',
    summaryTh: 'การพัฒนาพรศักดิ์สิทธิ์ระดับสามัญผ่านวินัย ความรู้ และการเลือกสายวิวัฒนาการจนเทียบเคียงผู้มีพรระดับสูง',
    minAgeMonths: 144, maxAgeMonths: 960, entryRequirements: ['world_is_isekai', 'age_at_least_12'],
    approaches: ['control_refinement', 'arcane_research', 'practical_evolution'],
    approachLabelsTh: ['ขัดเกลาการควบคุมมานาให้ไร้ที่ติ', 'ศึกษาทฤษฎีเวทเสริมจุดแข็งของพร', 'มุ่งสู่สายวิวัฒนาการเฉพาะทาง'],
    resolutions: ['TRIUMPH_OF_MASTERY', 'COMMON_BLESSING_SAGE', 'PROVEN_INNOVATOR'],
    stageLabelsTh: ['รับพรในพิธีอายุ 12 ปีและทำความเข้าใจลักษณะแท้จริง', 'ฝึกฝนควบคุมและลดการสูญเสียมานา', 'ค้นพบแนวทางประยุกต์ที่คนอื่นมองข้าม', 'ปลดล็อกวิวัฒนาการสายแรกสำเร็จ', 'สร้างผลงานที่วิหารและสภาเวทยอมรับ', 'พิสูจน์ว่าความชำนาญสำคัญกว่าความหายาก'],
    terminationConditions: ['common_blessing_evolved'],
  },
  {
    id: 'arc_pwr_ise_02_unblessed_magus_path',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'ผู้ไร้พรศักดิ์สิทธิ์ผู้บุกเบิกศาสตร์เวทมนตร์และรูนด้วยปัญญา',
    summaryTh: 'แม้ไม่ได้รับพรในพิธีอายุ 12 ปี แต่ใช้การศึกษาอักขระ การแปรธาตุ และเวทมนตร์มาตรฐานสร้างเส้นทางยิ่งใหญ่ของตนเอง',
    minAgeMonths: 144, maxAgeMonths: 960, entryRequirements: ['world_is_isekai', 'age_at_least_12'],
    approaches: ['runic_engineering', 'alchemy_mastery', 'academic_sorcery'],
    approachLabelsTh: ['ทุ่มเทให้ศาสตร์จารึกรูนและอุปกรณ์เวท', 'เชี่ยวชาญการแปรธาตุและเภสัชเวท', 'ศึกษาเวทมนตร์วิชาการอย่างเป็นระบบ'],
    resolutions: ['UNBLESSED_ARCHMAGE', 'GRAND_RUNESMITH', 'SCHOLAR_OF_PURE_WILL'],
    stageLabelsTh: ['ยอมรับผลการรับพรด้วยใจมั่นคง', 'เริ่มต้นศึกษาพื้นฐานอักขระและมานา', 'ประดิษฐ์และทดสอบเทคนิคเฉพาะตัว', 'ได้รับการยอมรับจากหอสมุดและกิลด์ช่าง', 'ก้าวสู่จุดสูงสุดของศาสตร์เรียนรู้อิสระ', 'เปิดทางให้ผู้ไร้พรรุ่นหลังเชื่อมั่นในตนเอง'],
    terminationConditions: ['unblessed_mastery_achieved'],
  },
  {
    id: 'arc_pwr_ise_03_elemental_harmony_research',
    worldScope: 'isekai', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การวิจัยความกลมกลืนและการต้านทานของธาตุทั้งสี่',
    summaryTh: 'ศึกษาปฏิสัมพันธ์ระหว่างธาตุไฟ น้ำ ลม ดิน เพื่อสร้างเวทประยุกต์ที่ลดผลข้างเคียงและปรับตัวได้ทุกภูมิประเทศ',
    minAgeMonths: 180, maxAgeMonths: 960, entryRequirements: ['world_is_isekai', 'age_at_least_15'],
    approaches: ['environmental_balance', 'thermal_precision', 'defensive_counter'],
    approachLabelsTh: ['ทดลองความสอดคล้องกับสภาพแวดล้อม', 'ควบคุมอุณหภูมิและความแม่นยำระดับจุลภาค', 'พัฒนาเวทแก้ทางธาตุศัตรู'],
    resolutions: ['ELEMENTAL_HARMONIST', 'MASTER_OF_COUNTERS', 'ARCANE_NATURALIST'],
    stageLabelsTh: ['ตั้งคำถามเรื่องสมดุลธาตุ', 'เก็บข้อมูลภาคสนามในต่างภูมิภาค', 'ทดลองผสานองค์ประกอบธาตุ', 'ผ่านบททดสอบในสภาพแวดล้อมสุดขั้ว', 'ตีพิมพ์ตารางความสัมพันธ์ธาตุ', 'นำศาสตร์ไปใช้ทั้งการป้องกันและการผลิต'],
    terminationConditions: ['elemental_research_done'],
  },
  {
    id: 'arc_pwr_ise_04_healing_sanctuary_reform',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'การปฏิรูปศาสตร์เวชเวทมนตร์และมาตรฐานสถานพยาบาล',
    summaryTh: 'ผสานพรแห่งการเยียวยาเข้ากับความรู้กายวิภาคและสุขอนามัยเพื่อช่วยเหลือประชาชนในวงกว้างอย่างยั่งยืน',
    minAgeMonths: 192, maxAgeMonths: 960, entryRequirements: ['world_is_isekai', 'age_at_least_16'],
    approaches: ['clinical_triage', 'herbal_synergy', 'sanctuary_training'],
    approachLabelsTh: ['วางระบบคัดกรองผู้ป่วยอย่างมีประสิทธิภาพ', 'ผสานสมุนไพรลดการสิ้นเปลืองมานา', 'ฝึกอบรมผู้ช่วยเยียวยาประจำท้องถิ่น'],
    resolutions: ['SAINT_OF_MEDICINE', 'SANCTUARY_REFORMER', 'MASTER_HEALER'],
    stageLabelsTh: ['เห็นข้อจำกัดของการรักษาด้วยมานาเพียงอย่างเดียว', 'ศึกษาการแพทย์และเภสัชกรรมควบคู่', 'ทดลองวิธีรักษาแบบประหยัดพลังงาน', 'ช่วยชีวิตผู้คนจำนวนมากในยามวิกฤต', 'จัดตั้งมาตรฐานสถานพยาบาลประจำเมือง', 'สร้างเครือข่ายแพทย์เวทมนตร์รุ่นใหม่'],
    terminationConditions: ['healing_reform_complete'],
  },
  {
    id: 'arc_pwr_ise_05_runic_craft_renaissance',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'ยุคฟื้นฟูศาสตร์จารึกรูนและหัตถศิลป์เวทมนตร์',
    summaryTh: 'การยกระดับงานตีเหล็กและจารึกรูนจากการลองผิดลองถูกสู่หลักวิศวกรรมเวทที่ตรวจสอบคุณภาพได้จริง',
    minAgeMonths: 192, maxAgeMonths: 960, entryRequirements: ['world_is_isekai', 'age_at_least_16'],
    approaches: ['alloy_testing', 'circuit_miniature', 'guild_certification'],
    approachLabelsTh: ['ทดสอบการรับมานาของโลหะผสม', 'ย่อขนาดวงจรรูนให้ประณีต', 'สร้างตราประทับรับรองความปลอดภัย'],
    resolutions: ['GRAND_ARTIFICER', 'RUNE_ARCHITECT', 'MASTER_OF_THE_FORGE'],
    stageLabelsTh: ['ศึกษาตำรารูนโบราณในโรงช่าง', 'ทดสอบความทนทานวัสดุจริง', 'สร้างต้นแบบอุปกรณ์ที่เสถียร', 'แก้ปัญหาความร้อนสะสมในวงจรรูน', 'ผลงานได้รับการยอมรับทั่วอาณาจักร', 'วางหลักสูตรช่างรูนมาตรฐาน'],
    terminationConditions: ['runic_craft_complete'],
  },
  {
    id: 'arc_pwr_ise_06_spirit_pact_balance',
    worldScope: 'isekai', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'พันธสัญญาแห่งความเคารพกับภูตธรรมชาติและผู้อัญเชิญ',
    summaryTh: 'การสร้างความสัมพันธ์ที่โปร่งใสและมีขอบเขตกับจิตวิญญาณธรรมชาติและหน่วยอัญเชิญโดยไม่ฝืนสมดุลมานา',
    minAgeMonths: 168, maxAgeMonths: 960, entryRequirements: ['world_is_isekai', 'age_at_least_14'],
    approaches: ['ecological_pact', 'precision_control', 'ritual_archive'],
    approachLabelsTh: ['คุ้มครองระบบนิเวศแลกความร่วมมือ', 'ฝึกควบคุมขอบเขตและอายุพันธสัญญา', 'บันทึกหลักจรรยาบรรณการอัญเชิญ'],
    resolutions: ['KEEPER_OF_PACTS', 'SPIRIT_MEDIATOR', 'DISCIPLINED_SUMMONER'],
    stageLabelsTh: ['สัมผัสร่องรอยกระแสภูตในพงไพร', 'เรียนรู้มารยาทและขอบเขตพันธสัญญา', 'ฝึกเรียกหน่วยผู้ช่วยอย่างมีเสถียรภาพ', 'ร่วมกันปกป้องพื้นที่จากความปั่นป่วนมานา', 'ได้รับความไว้วางใจจากชุมชนและธรรมชาติ', 'เขียนคู่มือการอัญเชิญอย่างปลอดภัย'],
    terminationConditions: ['spirit_pact_complete'],
  },
  {
    id: 'arc_pwr_ise_07_branching_evolution_choice',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'ทางแยกแห่งวิวัฒนาการพร: กำลังล้นพ้นหรือการควบคุมสมบูรณ์',
    summaryTh: 'การตัดสินใจครั้งสำคัญบนแผนผังวิวัฒนาการที่แต่ละเส้นทางมีทั้งจุดแข็งและข้อแลกเปลี่ยนถาวร',
    minAgeMonths: 204, maxAgeMonths: 960, entryRequirements: ['world_is_isekai', 'age_at_least_17'],
    approaches: ['output_specialization', 'control_specialization', 'hybrid_synthesis'],
    approachLabelsTh: ['เลือกสายกำลังขับเคลื่อนและขอบเขตสูง', 'เลือกสายควบคุมละเอียดและประหยัดมานา', 'วิจัยเส้นทางผสานขั้นสูงระยะยาว'],
    resolutions: ['ASCENDANT_OUTPUT_PATH', 'PERFECTION_CONTROL_PATH', 'SYNTHESIS_EVOLVER'],
    stageLabelsTh: ['ค้นพบสัญญาณวิวัฒนาการขั้นที่สอง', 'ชั่งน้ำหนักจุดแข็งและข้อแลกเปลี่ยน', 'เตรียมความรู้และประสบการณ์ให้ครบ', 'เข้าสู่พิธีและบททดสอบการวิวัฒนาการ', 'ปรับตัวเข้ากับเอกลักษณ์พลังใหม่', 'ก้าวสู่ระดับปรมาจารย์ในสายที่เลือก'],
    terminationConditions: ['branch_evolution_completed'],
  },
  {
    id: 'arc_pwr_ise_08_ancient_mana_archive',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'การถอดรหัสคลังเวทโบราณและการตรวจสอบความปลอดภัย',
    summaryTh: 'สำรวจบันทึกเวทมนตร์โบราณที่สูญหาย คัดกรองเฉพาะหลักการที่ปลอดภัย และปรับให้เข้ากับยุคปัจจุบัน',
    minAgeMonths: 216, maxAgeMonths: 960, entryRequirements: ['world_is_isekai', 'age_at_least_18'],
    approaches: ['textual_reconstruction', 'controlled_lab_test', 'council_review'],
    approachLabelsTh: ['เทียบเคียงอักขระจากหลายแหล่ง', 'ทดสอบเฉพาะส่วนประกอบในห้องปิด', 'นำเสนอผลการตรวจสอบต่อสภาเวท'],
    resolutions: ['KEEPER_OF_ANCIENT_LORE', 'MODERNIZER_OF_ARCANA', 'SAFEGUARD_SCHOLAR'],
    stageLabelsTh: ['พบเศษจารึกอักขระเวทโบราณ', 'ถอดความและตรวจสอบสมมติฐาน', 'ทดลองจำลองวงจรขนาดเล็ก', 'ป้องกันความเสี่ยงจากวงจรไม่เสถียร', 'ฟื้นฟูศาสตร์ที่มีคุณค่าได้สำเร็จ', 'บรรจุลงหอจดหมายเหตุอาณาจักร'],
    terminationConditions: ['ancient_archive_decoded'],
  },
  {
    id: 'arc_pwr_ise_09_agricultural_mana_flourish',
    worldScope: 'isekai', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'ศาสตร์เวทกสิกรรมและการฟื้นฟูความมั่นคงทางอาหาร',
    summaryTh: 'ใช้พรธรรมชาติ การแปรธาตุดิน และการสำรวจแหล่งน้ำช่วยให้ภูมิภาคผ่านพ้นปีที่อากาศแปรปรวน',
    minAgeMonths: 180, maxAgeMonths: 960, entryRequirements: ['world_is_isekai', 'age_at_least_15'],
    approaches: ['soil_alchemy', 'water_channeling', 'cooperative_training'],
    approachLabelsTh: ['ปรุงสารบำรุงดินจากวัตถุดิบธรรมชาติ', 'ควบคุมความชื้นและแหล่งน้ำอย่างประหยัด', 'สอนเทคนิคให้เกษตรกรในพื้นที่'],
    resolutions: ['GUARDIAN_OF_HARVEST', 'RURAL_INNOVATOR', 'MASTER_AGRONOMIST'],
    stageLabelsTh: ['สำรวจปัญหาดินเสื่อมและภัยแล้ง', 'ทดลองแปลงสาธิตขนาดย่อม', 'ปรับสูตรให้ประหยัดมานาและต้นทุน', 'ผลผลิตจริงช่วยพยุงชุมชนในฤดูยากลำบาก', 'ได้รับการยกย่องจากสภาเมืองและเกษตรกร', 'ระบบเกษตรยั่งยืนดำเนินต่อได้เอง'],
    terminationConditions: ['harvest_restored'],
  },
  {
    id: 'arc_pwr_ise_10_royal_magic_academy_chair',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'การวางรากฐานหลักสูตรศาสตร์เวทและพรศักดิ์สิทธิ์แห่งราชอาณาจักร',
    summaryTh: 'จากการเป็นนักวิจัยและผู้ใช้พลังสู่ผู้กำหนดมาตรฐานการสอนและการรับรองความปลอดภัยของศาสตร์เวท',
    minAgeMonths: 360, maxAgeMonths: 1140, entryRequirements: ['world_is_isekai', 'age_at_least_30'],
    approaches: ['curriculum_overhaul', 'safety_protocol', 'open_scholarship'],
    approachLabelsTh: ['ปรับหลักสูตรให้เชื่อมทฤษฎีกับปฏิบัติ', 'กำหนดมาตรฐานทดสอบความเสถียรเวท', 'เปิดทุนการศึกษาแก่สามัญชนมีฝีมือ'],
    resolutions: ['ARCH_CHANCELLOR_OF_ARCANA', 'ARCHITECT_OF_MAGIC_EDUCATION', 'VENERATED_SAGE'],
    stageLabelsTh: ['ได้รับเชิญร่วมคณะกรรมการวิชาการ', 'รวบรวมข้อบกพร่องของการสอนแบบเดิม', 'ทดลองหลักสูตรใหม่กับนักเรียนรุ่นนำร่อง', 'ผลลัพธ์ลดอุบัติเหตุการใช้มานาได้จริง', 'ประกาศใช้เป็นมาตรฐานทั่วราชอาณาจักร', 'ส่งต่อตำแหน่งแก่ศิษย์ผู้ทรงคุณวุฒิ'],
    terminationConditions: ['academy_chair_legacy'],
  },

  // 10 HUNTER POWER ARCS (ALL POST-FIRST-GATE)
  {
    id: 'arc_pwr_hun_01_post_gate_awakening_adaptation',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การปรับตัวและควบคุมพลังตื่นรู้หลังอุบัติการณ์ First Gate',
    summaryTh: 'ก้าวแรกหลังการตื่นรู้ในการทำความเข้าใจขีดจำกัดของอีเธอร์ สอบใบอนุญาตฮันเตอร์ และฝึกควบคุมอย่างปลอดภัย',
    minAgeMonths: 144, maxAgeMonths: 960, entryRequirements: ['world_is_hunter', 'post_first_gate', 'age_at_least_12'],
    approaches: ['association_training', 'controlled_drills', 'medical_monitoring'],
    approachLabelsTh: ['เข้าหลักสูตรควบคุมอีเธอร์ของสมาคม', 'ฝึกความเสถียรและประหยัดพลังงาน', 'ตรวจวัดสมดุลร่างกายร่วมกับแพทย์'],
    resolutions: ['DISCIPLINED_AWAKENED', 'CERTIFIED_ROOKIE', 'STABLE_SPECIALIST'],
    stageLabelsTh: ['บันทึกผลการประเมินการตื่นรู้ครั้งแรก', 'เรียนรู้ข้อจำกัดและต้นทุนอีเธอร์', 'ผ่านการฝึกควบคุมพื้นฐานอย่างปลอดภัย', 'สอบรับรองใบอนุญาตและแรงก์เริ่มต้น', 'ปฏิบัติภารกิจแรกอย่างมีวินัย', 'วางแผนพัฒนาพลังระยะยาว'],
    terminationConditions: ['adaptation_complete'],
  },
  {
    id: 'arc_pwr_hun_02_unawakened_tech_specialist',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'พลเรือนไม่ตื่นรู้ผู้พัฒนาเทคโนโลยีและยุทธวิธีรับมือเกต',
    summaryTh: 'พิสูจน์ว่าผู้ไม่ตื่นรู้สามารถมีบทบาทสำคัญระดับแนวหน้าของยุคเกตผ่านการวิเคราะห์ เซนเซอร์ และวิศวกรรมคริสตัล',
    minAgeMonths: 168, maxAgeMonths: 960, entryRequirements: ['world_is_hunter', 'post_first_gate', 'age_at_least_14'],
    approaches: ['sensor_innovation', 'tactical_command', 'crystal_engineering'],
    approachLabelsTh: ['พัฒนาเครื่องตรวจวัดสัญญาณเกต', 'วางแผนยุทธวิธีให้ทีมเรด', 'วิจัยอุปกรณ์ป้องกันสำหรับพลเรือน'],
    resolutions: ['UNAWAKENED_ARCHITECT', 'MASTER_GATE_ENGINEER', 'STRATEGIC_PILLAR'],
    stageLabelsTh: ['ยืนหยัดในสายวิชาชีพหลังการตรวจประเมิน', 'ศึกษาข้อมูลคลื่นอีเธอร์และโครงสร้างเกต', 'สร้างต้นแบบเครื่องมือที่ช่วยชีวิตทีมได้จริง', 'ได้รับการยอมรับจากสมาคมฮันเตอร์', 'เป็นผู้นำโครงการเทคโนโลยีระดับชาติ', 'ยกระดับศักยภาพของบุคลากรไม่ตื่นรู้ทั้งระบบ'],
    terminationConditions: ['unawakened_impact_complete'],
  },
  {
    id: 'arc_pwr_hun_03_rank_climb_to_sss',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'เส้นทางพิสูจน์ศักยภาพสู่การรับรองแรงก์ระดับสูงสุด',
    summaryTh: 'การไต่ระดับจากแรงก์เริ่มต้นผ่านผลงานจริง การพัฒนาทักษะ การวิวัฒนาการ และแบบทดสอบรับรองมาตรฐานจนถึงแรงก์ SSS',
    minAgeMonths: 192, maxAgeMonths: 960, entryRequirements: ['world_is_hunter', 'post_first_gate', 'age_at_least_16'],
    approaches: ['mastery_breakthrough', 'tactical_versatility', 'certified_trials'],
    approachLabelsTh: ['ฝึกฝนและทะลวงขีดจำกัดความชำนาญ', 'พัฒนาความยืดหยุ่นรับมือหลายบริบทภารกิจ', 'เข้ารับการประเมินและรับรองตามเกณฑ์สมาคม'],
    resolutions: ['APEX_CERTIFIED_HUNTER', 'LIVING_STANDARD', 'UNMATCHED_VETERAN'],
    stageLabelsTh: ['เริ่มต้นด้วยใบอนุญาตและแรงก์พื้นฐาน', 'สั่งสมผลงานภารกิจและพัฒนาการควบคุม', 'ผ่านการประเมินเลื่อนแรงก์ระดับกลาง', 'ปลดล็อกวิวัฒนาการและวิชาเฉพาะตัว', 'ผ่านการประเมินระดับสูงสุดด้วยผลงานจริง', 'เป็นมาตรฐานความปลอดภัยของวงการฮันเตอร์'],
    terminationConditions: ['high_rank_certified'],
  },
  {
    id: 'arc_pwr_hun_04_second_awakening_mystery',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'ปรากฏการณ์ตื่นรู้ครั้งที่สองและการควบคุมพลังที่เปลี่ยนไป',
    summaryTh: 'การรับมือกับเหตุการณ์ตื่นรู้ครั้งที่สองที่หายากยิ่ง ซึ่งเปลี่ยนแปลงโครงสร้างพลังและต้องผ่านการฝึกควบคุมและประเมินใหม่',
    minAgeMonths: 216, maxAgeMonths: 960, entryRequirements: ['world_is_hunter', 'post_first_gate', 'age_at_least_18'],
    approaches: ['stability_calibration', 'medical_study', 'evolution_integration'],
    approachLabelsTh: ['ปรับจูนความเสถียรของวงจรอีเธอร์ใหม่', 'บันทึกข้อมูลร่วมกับสถาบันวิจัยเกต', 'ผสานโครงสร้างใหม่เข้ากับทักษะเดิม'],
    resolutions: ['REAWAKENED_MASTER', 'TRANSCENDENT_CONTROL', 'PIONEER_OF_REAWAKENING'],
    stageLabelsTh: ['ตรวจพบความเปลี่ยนแปลงของคลื่นอีเธอร์', 'ผ่านเหตุการณ์ตื่นรู้ครั้งที่สองอย่างปลอดภัย', 'รับมือข้อจำกัดและความไม่เสถียรช่วงแรก', 'ฝึกควบคุมโครงสร้างพลังรูปแบบใหม่', 'เข้ารับการประเมินรับรองอย่างเป็นทางการ', 'สร้างความรู้ความเข้าใจใหม่ให้แก่วงการ'],
    terminationConditions: ['second_awakening_stabilized'],
  },
  {
    id: 'arc_pwr_hun_05_non_combat_power_industry',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การประยุกต์พลังตื่นรู้ในอุตสาหกรรม แพทย์ และกู้ภัยเมือง',
    summaryTh: 'การใช้พลังแรงโน้มถ่วง ม่านป้องกัน ตรวจจับ หรือฟื้นฟูเพื่อพัฒนาเศรษฐกิจและคุณภาพชีวิตนอกสนามรบ',
    minAgeMonths: 192, maxAgeMonths: 960, entryRequirements: ['world_is_hunter', 'post_first_gate', 'age_at_least_16'],
    approaches: ['urban_rescue', 'crystal_refinery', 'medical_clinic'],
    approachLabelsTh: ['สนับสนุนหน่วยกู้ภัยและวิศวกรรมโยธา', 'ยกระดับมาตรฐานโรงงานแปรรูปคริสตัล', 'ร่วมพัฒนาศูนย์เวชกรรมฟื้นฟู'],
    resolutions: ['CIVIL_POWER_PIONEER', 'INDUSTRIAL_SPECIALIST', 'SAVIOR_OF_THE_CITY'],
    stageLabelsTh: ['เห็นโอกาสใช้พลังแก้ปัญหาชีวิตประจำวัน', 'ขอใบอนุญาตและมาตรฐานความปลอดภัย', 'เริ่มโครงการนำร่องในภาคพลเรือน', 'พิสูจน์ประสิทธิภาพและความคุ้มค่าจริง', 'ขยายผลเป็นบริการมาตรฐานของเมือง', 'เปลี่ยนมุมมองสังคมต่อคุณค่าของพลังตื่นรู้'],
    terminationConditions: ['civil_power_established'],
  },
  {
    id: 'arc_pwr_hun_06_dimensional_energy_lab',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'ห้องปฏิบัติการวิจัยพลังงานต่างมิติและการวิเคราะห์เกต',
    summaryTh: 'การทดลองอย่างเป็นระบบเพื่อทำความเข้าใจฟิสิกส์ของเกต ลดอุบัติเหตุจากการปะทุ และพัฒนาอุปกรณ์ยุคใหม่',
    minAgeMonths: 204, maxAgeMonths: 960, entryRequirements: ['world_is_hunter', 'post_first_gate', 'age_at_least_17'],
    approaches: ['wave_modeling', 'containment_design', 'open_publication'],
    approachLabelsTh: ['สร้างแบบจำลองคลื่นพลังงานเกต', 'ออกแบบอุปกรณ์กักกันความผันผวน', 'เผยแพร่มาตรฐานความปลอดภัยสากล'],
    resolutions: ['CHIEF_DIMENSIONAL_SCIENTIST', 'GATE_THEORY_FOUNDER', 'SAFETY_ARCHITECT'],
    stageLabelsTh: ['ตั้งสมมติฐานเรื่องพฤติกรรมคลื่นเกต', 'รวบรวมข้อมูลตรวจวัดจากภาคสนาม', 'ทดสอบอุปกรณ์ต้นแบบในห้องควบคุม', 'แก้ความคลาดเคลื่อนและยืนยันผลซ้ำได้', 'ตีพิมพ์ผลงานสู่สถาบันวิจัยนานาชาติ', 'วางรากฐานวิทยาศาสตร์ยุคเกต'],
    terminationConditions: ['dimensional_lab_complete'],
  },
  {
    id: 'arc_pwr_hun_07_counter_tactics_manual',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'ตำราการแก้ทางพลังและยุทธวิธีรับมือภัยคุกคามต่างมิติ',
    summaryTh: 'วิเคราะห์จุดแข็ง จุดอ่อน และความเข้ากันได้ของภารกิจทั้ง 6 รูปแบบเพื่อลดการสูญเสียของทีมฮันเตอร์',
    minAgeMonths: 192, maxAgeMonths: 960, entryRequirements: ['world_is_hunter', 'post_first_gate', 'age_at_least_16'],
    approaches: ['counter_matrix', 'rescue_protocol', 'field_simulation'],
    approachLabelsTh: ['จัดทำตารางความได้เปรียบเชิงบริบท', 'ปรับปรุงแผนกู้ภัยและป้องกันพลเรือน', 'ฝึกจำลองสถานการณ์ร่วมกับหลายทีม'],
    resolutions: ['GRAND_COUNTER_TACTICIAN', 'ARCHITECT_OF_SURVIVAL', 'ASSOCIATION_ADVISOR'],
    stageLabelsTh: ['วิเคราะห์สาเหตุความล้มเหลวของภารกิจในอดีต', 'จำแนกบริบทภารกิจและบทบาทพลัง', 'ทดลองแผนแก้ทางในการฝึกซ้อมจริง', 'พิสูจน์ผลในภารกิจที่มีความเสี่ยงสูง', 'จัดพิมพ์คู่มือยุทธวิธีให้สมาคม', 'ช่วยลดอัตราบาดเจ็บของฮันเตอร์รุ่นใหม่'],
    terminationConditions: ['counter_manual_done'],
  },
  {
    id: 'arc_pwr_hun_08_anomalous_containment',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การควบคุมและอยู่ร่วมกับพลังสายปรากฏการณ์ผิดปกติ',
    summaryTh: 'พลังที่กฎเกณฑ์ซับซ้อนและมีความไม่เสถียรสูงจำเป็นต้องอาศัยวินัย การวิจัย และข้อจำกัดที่รัดกุมเพื่อใช้งานอย่างปลอดภัย',
    minAgeMonths: 192, maxAgeMonths: 960, entryRequirements: ['world_is_hunter', 'post_first_gate', 'age_at_least_16'],
    approaches: ['strict_limiters', 'anomaly_research', 'partner_safeguard'],
    approachLabelsTh: ['กำหนดช่วงพักฟื้นและขอบเขตการใช้งานชัดเจน', 'ศึกษาธรรมชาติความแปรปรวนอย่างเป็นระบบ', 'ทำงานร่วมกับผู้เชี่ยวชาญสายสนับสนุน'],
    resolutions: ['MASTER_OF_ANOMALY', 'CONTAINMENT_SPECIALIST', 'STABLE_VANGUARD'],
    stageLabelsTh: ['เผชิญความซับซ้อนของพลังสายพิเศษ', 'บันทึกเงื่อนไขที่ทำให้พลังแปรปรวน', 'ออกแบบข้อจำกัดควบคุมความเสถียร', 'ทดสอบใช้งานจริงในพื้นที่ควบคุม', 'เปลี่ยนความเสี่ยงเป็นความเชี่ยวชาญเฉพาะทาง', 'ให้คำปรึกษาผู้ตื่นรู้สายพิเศษรุ่นหลัง'],
    terminationConditions: ['anomaly_mastered'],
  },
  {
    id: 'arc_pwr_hun_09_custom_hunter_doctrine',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'การสร้างสำนักยุทธวิธีและเทคนิคเฉพาะตัวของฮันเตอร์',
    summaryTh: 'พัฒนาทักษะเฉพาะตัวที่ผ่านการรับรอง เชื่อมโยงอุปกรณ์คริสตัล และสร้างหลักสูตรถ่ายทอดให้ทีมและศิษย์',
    minAgeMonths: 228, maxAgeMonths: 960, entryRequirements: ['world_is_hunter', 'post_first_gate', 'age_at_least_19'],
    approaches: ['modular_technique', 'equipment_sync', 'academy_curriculum'],
    approachLabelsTh: ['ออกแบบเทคนิคแบบแยกองค์ประกอบที่สอนต่อได้', 'ปรับจูนให้ทำงานร่วมกับอุปกรณ์มาตรฐาน', 'เปิดหลักสูตรฝึกอบรมในศูนย์ฝึกสมาคม'],
    resolutions: ['DOCTRINE_FOUNDER', 'MASTER_HUNTER_INSTRUCTOR', 'TECHNIQUE_PIONEER'],
    stageLabelsTh: ['สังเคราะห์ประสบการณ์ภาคสนามเป็นแนวคิดวิชา', 'ออกแบบและทดลองต้นแบบหลายรอบ', 'ผ่านการทดสอบความเสถียรและต้นทุนอีเธอร์', 'ขึ้นทะเบียนเทคนิคและจัดทำคู่มือ', 'ฝึกสอนศิษย์ให้ใช้งานได้ตามมาตรฐาน', 'สำนักยุทธวิธีได้รับการยอมรับทั่วประเทศ'],
    terminationConditions: ['doctrine_established'],
  },
  {
    id: 'arc_pwr_hun_10_hunter_power_legacy',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'DYNASTY',
    titleTh: 'มรดกตำราและศูนย์ฝึกพลังยุคเกตสู่คนรุ่นถัดไป',
    summaryTh: 'การส่งมอบคลังวิจัย คู่มือการควบคุมอีเธอร์ และสิทธิ์ดูแลสถาบันแก่ผู้สืบทอดโดยรักษาความยุติธรรมของการฝึกฝนด้วยตนเอง',
    minAgeMonths: 504, maxAgeMonths: 1140, entryRequirements: ['world_is_hunter', 'post_first_gate', 'age_at_least_42'],
    approaches: ['training_foundation', 'research_archive', 'emeritus_counsel'],
    approachLabelsTh: ['ก่อตั้งมูลนิธิและศูนย์ฝึกฮันเตอร์รุ่นใหม่', 'รวบรวมบันทึกวิจัยพลังตลอดชีวิต', 'ทำหน้าที่ผู้ประเมินและที่ปรึกษาอาวุโส'],
    resolutions: ['LEGACY_OF_DISCIPLINE', 'FOUNDER_EMERITUS', 'GUARDIAN_OF_THE_NEXT_ERA'],
    stageLabelsTh: ['จัดระบบคู่มือและงานวิจัยที่สั่งสม', 'เตรียมความพร้อมให้ผู้สืบทอดศึกษางานจริง', 'ส่งมอบสิทธิ์ดูแลคลังความรู้และศูนย์ฝึก', 'วางมือจากภารกิจแนวหน้าอย่างสมเกียรติ', 'เฝ้าดูคนรุ่นใหม่สร้างผลงานด้วยฝีมือตนเอง', 'รากฐานความรู้ยังคงปกป้องสังคมต่อไป'],
    terminationConditions: ['hunter_legacy_complete'],
  },
];

export const POWER_STORY_ARCS_30: StoryArcTemplate2[] = POWER_ARC_SEEDS_30.map(buildPowerArcTemplate);

// =========================================================================
// 180 POWER STORYLET ARCHETYPES (60 Common, 60 Isekai, 60 Hunter)
// Strictly compliant with 14-Rule Narrative Compiler:
// - All supernatural storylets require minAgeMonths >= 144 (Age 12+)
// - All Hunter storylets require eraScope: 'post_first_gate'
// - Zero generic choices; uses verified ACTION_BLUEPRINTS_80 & CAUSAL_FOLLOWUP_RULES_100
// =========================================================================

const VALID_GRAMMAR: CompositionGrammarElementType[] = [
  'WORLD_CONDITION',
  'ACTIVE_GOAL',
  'KNOWN_NPC',
  'FEASIBLE_ASSISTANCE',
];

const POWER_DOMAINS = [
  'power_control_and_mastery',
  'power_limitation_and_adaptation',
  'power_research_and_prototype',
  'skill_fusion_and_synthesis',
  'evolution_and_breakthrough',
  'power_professional_application',
  'power_mentorship_and_school',
  'power_assessment_and_certification',
  'team_synergy_and_counter',
  'power_legacy_and_codex',
] as const;

const VALID_BP_PAIRS: Array<[string, string]> = [
  ['bp_investigate_research_data', 'bp_craft_prototype_item'],
  ['bp_accept_project_role', 'bp_audit_contract_terms'],
  ['bp_investigate_research_data', 'bp_contribute_world_research'],
  ['bp_craft_prototype_item', 'bp_establish_joint_partnership'],
  ['bp_apply_for_specialist_post', 'bp_accept_project_role'],
  ['bp_accept_apprenticeship', 'bp_establish_small_venture'],
  ['bp_establish_academy_school', 'bp_honor_past_callback'],
  ['bp_ask_info_org_records', 'bp_audit_contract_terms'],
  ['bp_establish_joint_partnership', 'bp_delegate_org_task'],
  ['bp_honor_past_callback', 'bp_adapt_post_retirement'],
];

const VALID_FOLLOWUPS: string[] = [
  'fu_001_study_habit_gain',
  'fu_012_research_peer_feedback',
  'fu_097_gen_research_foundation',
  'fu_042_friend_joins_org_project',
  'fu_095_gen_guild_reputation_echo',
  'fu_096_gen_community_honor',
  'fu_091_gen_heir_taught_knowledge',
  'fu_085_hunter_global_accord_impact',
  'fu_041_friend_graduates_and_applies',
  'fu_087_hunter_retiree_foundation',
];

const COMMON_POWER_THEMES_20: Array<[string, string, string]> = [
  ['บทฝึกควบคุมจังหวะและความเสถียรของศาสตร์วิชา', 'การทบทวนพื้นฐานการหายใจ ท่วงท่า และการประหยัดพลังงานช่วยลดความผิดพลาดระหว่างใช้งาน', 'ยกระดับความชำนาญและความสม่ำเสมอ'],
  ['การวิเคราะห์ข้อจำกัดของเทคนิคที่ใช้เป็นประจำ', 'พบจุดคอขวดด้านระยะเวลาและต้นทุนทรัพยากรที่ต้องแก้ไขด้วยการปรับโครงสร้าง', 'เข้าใจข้อจำกัดจริงเพื่อพัฒนาต่ออย่างปลอดภัย'],
  ['การทดลองต้นแบบวิชาใหม่ในห้องปฏิบัติการ', 'ทดสอบองค์ประกอบทักษะที่ออกแบบไว้ภายใต้สภาพแวดล้อมควบคุมเพื่อวัดความเสถียร', 'ความก้าวหน้าของโครงการวิจัยวิชาเฉพาะตัว'],
  ['การแก้ไขข้อผิดพลาดหลังการทดลองต้นแบบไม่ผ่านเกณฑ์', 'ต้นแบบแสดงความแปรปรวนเกินค่าที่ยอมรับได้ จำเป็นต้องปรับเงื่อนไขและข้อจำกัด', 'เปลี่ยนความล้มเหลวเป็นบทเรียนที่ทำให้วิชาสมบูรณ์'],
  ['การตรวจสอบความเข้ากันได้ก่อนผสานสองทักษะ', 'เปรียบเทียบโครงสร้าง แหล่งพลังงาน และต้นทุนของสองศาสตร์เพื่อหาจุดเชื่อมที่สมดุล', 'โอกาสสร้างวิชาผสานที่ปลอดภัยและทรงประสิทธิภาพ'],
  ['การซักซ้อมประสานงานกับเพื่อนร่วมทีมต่างความถนัด', 'จัดจังหวะบทบาทป้องกัน ตรวจจับ และสนับสนุนเพื่อลดความซ้ำซ้อนและเพิ่มความปลอดภัย', 'ความเข้าใจเรื่อง Team Synergy ในภารกิจจริง'],
  ['การนำทักษะเฉพาะทางมาแก้ปัญหางานอาชีพ', 'มีผู้มาขอคำปรึกษาให้นำความเชี่ยวชาญไปช่วยปรับปรุงคุณภาพงานในโครงการจริง', 'เชื่อมโยงการพัฒนาศาสตร์วิชาเข้ากับผลงานวิชาชีพ'],
  ['การเข้าพบอาจารย์เพื่อขอคำชี้แนะเรื่องการควบคุม', 'อาจารย์ตรวจสอบวิธีการฝึกและชี้ให้เห็นรายละเอียดเล็กน้อยที่ช่วยลดการใช้พลังงาน', 'ก้าวข้ามจุดติดขัดจากการฝึกด้วยตนเอง'],
  ['การรับศิษย์รุ่นใหม่เข้ามาฝึกฝนพื้นฐาน', 'ถ่ายทอดหลักการและข้อควรระวังอย่างเป็นขั้นตอนโดยไม่เร่งรัดข้ามพื้นฐาน', 'สร้างสายสัมพันธ์อาจารย์-ศิษย์ที่มั่นคง'],
  ['การบันทึกคู่มือและตารางทดสอบความเสถียรของวิชา', 'จัดทำเอกสารอ้างอิงที่ระบุทั้งจุดแข็ง ข้อจำกัด และเงื่อนไขการใช้งานอย่างซื่อสัตย์', 'วางรากฐานตำราวิชาที่ตรวจสอบซ้ำได้'],
  ['การเตรียมความพร้อมก่อนเข้าสู่การทดสอบทะลวงขีดจำกัด', 'ทบทวนความพร้อมด้านสติปัญญา ความชำนาญ และสภาพร่างกายก่อนตัดสินใจ', 'ประเมินความเสี่ยงตามจริงเพื่อป้องกันความเสียหาย'],
  ['การฟื้นฟูร่างกายและทบทวนวินัยหลังการฝึกหนัก', 'จัดสมดุลระหว่างการฝึกและเวลาพักฟื้นเพื่อรักษาประสิทธิภาพระยะยาว', 'หลีกเลี่ยงภาวะล้าสะสมและอุบัติเหตุ'],
  ['การแลกเปลี่ยนความรู้กับผู้เชี่ยวชาญต่างสำนัก', 'เปรียบเทียบแนวคิดการแก้ปัญหาเดียวกันจากมุมมองสองสายวิชา', 'ขยายวิสัยทัศน์และค้นพบองค์ประกอบทักษะใหม่'],
  ['การตรวจสอบมาตรฐานความปลอดภัยของอุปกรณ์สื่อนำ', 'ตรวจสภาพเครื่องมือและวัสดุประกอบเพื่อให้รองรับการใช้งานอย่างแม่นยำ', 'ลดโอกาสอุปกรณ์ขัดข้องในยามสำคัญ'],
  ['การประเมินจุดแข็งและจุดอ่อนของคู่ทดสอบในการซ้อม', 'เรียนรู้หลักการแก้ทางเชิงบริบทแทนการใช้กำลังเข้าชนตรงๆ', 'พัฒนาทักษะการวิเคราะห์และการปรับตัว'],
  ['การปรับแต่งข้อจำกัดเพื่อลดต้นทุนทรัพยากร', 'ยอมแลกระยะหรือเวลาเตรียมตัวเพื่อเพิ่มความเสถียรและประหยัดพลังงาน', 'ออกแบบวิชาที่ใช้งานได้จริงในระยะยาว'],
  ['การสาธิตหลักการฝึกต่อหน้าสมาชิกสมาคมวิชาชีพ', 'แสดงผลลัพธ์ที่ตรวจสอบได้จริงเพื่อสร้างความเชื่อมั่นในมาตรฐานวิชา', 'ขยายการยอมรับและชื่อเสียงในวงการ'],
  ['การรวบรวมประสบการณ์ก่อตั้งหลักสูตรฝึกอบรม', 'วางโครงสร้างบทเรียนตั้งแต่ระดับพื้นฐานจนถึงขั้นประยุกต์', 'ก้าวสู่การวางรากฐานสถาบันฝึกสอน'],
  ['การทบทวนเอกลักษณ์และเส้นทางพัฒนาของตนเอง', 'มองย้อนกลับไปถึงความถนัดที่สั่งสมจากการฝึกฝนแต่ละด้านตลอดหลายปี', 'กำหนดทิศทางความเชี่ยวชาญระยะยาว'],
  ['การจัดเก็บตำราและบันทึกการทดลองสู่คลังมรดก', 'ส่งมอบเอกสารองค์ความรู้ให้คนรุ่นหลังได้ศึกษาและต่อยอดด้วยฝีมือตนเอง', 'สืบสานองค์ความรู้ข้ามรุ่นอย่างยั่งยืน'],
];

const ISEKAI_POWER_THEMES_20: Array<[string, string, string]> = [
  ['การทบทวนธรรมชาติของพรศักดิ์สิทธิ์หลังพิธีอายุ 12 ปี', 'สังเกตการตอบสนองของมานาและจดบันทึกข้อจำกัดเฉพาะของพรที่ได้รับ', 'เข้าใจรากฐานพรศักดิ์สิทธิ์อย่างแท้จริง'],
  ['การฝึกหมุนเวียนมานาให้ประหยัดและเสถียรในหอฝึก', 'ฝึกจัดระเบียบกระแสมานาเพื่อลดการสูญเสียเมื่อร่ายเวทต่อเนื่อง', 'เพิ่มความชำนาญด้านการควบคุมและประสิทธิภาพ'],
  ['การศึกษาอักขระเวทและคัมภีร์พื้นฐานในหอสมุด', 'ค้นคว้าทฤษฎีวงจรเวทเพื่อเปิดโอกาสพัฒนาศาสตร์ใหม่แม้ไม่ได้พึ่งพรหายาก', 'เพิ่มคลังความรู้สำหรับการวิจัยและการวิวัฒนาการ'],
  ['การทดสอบความเข้ากันได้ของธาตุในสภาพแวดล้อมต่างถิ่น', 'วัดการเปลี่ยนแปลงของเวทธาตุเมื่อสภาพอากาศและความชื้นเปลี่ยนไป', 'เข้าใจปัจจัยบริบทและข้อจำกัดธรรมชาติ'],
  ['การประยุกต์พรเยียวยาร่วมกับความรู้สมุนไพรและกายวิภาค', 'ลดภาระมานาในการรักษาด้วยการเตรียมยาและประเมินอาการอย่างเป็นระบบ', 'ยกระดับความสามารถเวชเวทมนตร์'],
  ['การทดลองจารึกรูนลงบนโลหะผสมในโรงช่างเวท', 'ทดสอบความทนทานของอักขระและป้องกันวงจรเวทแตกสลายระหว่างใช้งาน', 'พัฒนาทักษะหัตถศิลป์เวทมนตร์และวัสดุ'],
  ['การตรวจสอบความบริสุทธิ์สารตั้งต้นในห้องแปรธาตุ', 'ปรับสัดส่วนและควบคุมอุณหภูมิเพื่อลดโอกาสการแปรธาตุล้มเหลว', 'เพิ่มคุณภาพผลผลิตและองค์ความรู้แปรธาตุ'],
  ['การสื่อสารและทำความเข้าใจจังหวะของภูตธรรมชาติ', 'รักษาสมดุลระบบนิเวศเพื่อสร้างความร่วมมืออย่างสุภาพและมีขอบเขต', 'เสริมความเสถียรของศาสตร์ธรรมชาติและอัญเชิญ'],
  ['การควบคุมขอบเขตและอายุพันธสัญญาของผู้อัญเชิญ', 'ฝึกเรียกและสลายหน่วยผู้ช่วยอย่างมีวินัยไม่ให้เกินขีดจำกัดมานา', 'ป้องกันภาระมานาเกินพิกัดในการอัญเชิญ'],
  ['การชั่งน้ำหนักทางแยกวิวัฒนาการสายกำลังกับสายควบคุม', 'เปรียบเทียบจุดแข็งและข้อแลกเปลี่ยนของสองแขนงก่อนตัดสินใจปลดล็อก', 'กำหนดเอกลักษณ์พลังระยะยาว'],
  ['การทดสอบความเสถียรของวงจรมิติในระยะสั้น', 'คำนวณพิกัดและขีดจำกัดมวลอย่างละเอียดก่อนทดลองเคลื่อนย้ายวัตถุ', 'ลดความเสี่ยงจากการคลาดเคลื่อนของมิติ'],
  ['การกางปราการศักดิ์สิทธิ์ฝึกคุ้มกันทีมในพื้นที่จำลอง', 'เรียนรู้การจัดวางตำแหน่งและการรักษาสมาธิเมื่อรับแรงกระแทก', 'เพิ่มความสามารถด้านการป้องกันและการกู้ภัย'],
  ['การนำพรกสิกรรมช่วยปรับปรุงดินในแปลงสาธิตชุมชน', 'ใช้มานาควบคู่กับหลักเกษตรกรรมจริงเพื่อเพิ่มคุณภาพผลผลิต', 'สร้างผลงานที่เป็นประโยชน์ต่อชุมชน'],
  ['การออกแบบต้นแบบคาถาเฉพาะตัวที่หอวิจัยเวท', 'คัดเลือกแหล่งมานา วิธีส่งผล และข้อจำกัดให้สอดคล้องกันทั้งระบบ', 'ขับเคลื่อนงานวิจัยคาถาใหม่ทีละขั้น'],
  ['การแลกเปลี่ยนทฤษฎีเวทกับนักปราชญ์ต่างอาณาจักร', 'ตรวจสอบสมมติฐานการผสานเวทกับผู้เชี่ยวชาญเพื่อลดจุดเสี่ยง', 'เปิดมุมมองใหม่และได้แนวทางแก้ข้อบกพร่อง'],
  ['การประเมินความพร้อมก่อนการทะลวงขีดจำกัดระดับพร', 'ตรวจสอบความชำนาญ ความรู้ และงบประมาณวิจัยก่อนเริ่มพิธีทดสอบ', 'ควบคุมความเสี่ยงของการทะลวงขีดจำกัด'],
  ['การฝึกประสานเวทสนับสนุนกับปาร์ตี้สำรวจดันเจี้ยน', 'วางแผนตำแหน่งและการฟื้นฟูให้เหมาะกับบริบทการสำรวจและป้องกัน', 'เพิ่มประสิทธิภาพรวมของทีม'],
  ['การเรียบเรียงตำราเวทและจรรยาบรรณการใช้พรศักดิ์สิทธิ์', 'บันทึกวิธีฝึกที่ปลอดภัยสำหรับทั้งผู้มีพรและผู้ไร้พร', 'สร้างมาตรฐานการถ่ายทอดศาสตร์เวท'],
  ['การเปิดสำนักฝึกฝนศาสตร์เวทและหัตถศิลป์ประจำเมือง', 'รับศิษย์เข้ามาศึกษาและทดลองปฏิบัติจริงตามหลักสูตร', 'ขยายอิทธิพลทางวิชาการและมรดกความรู้'],
  ['การส่งมอบคลังตำราและบันทึกการวิวัฒนาการแก่ทายาท', 'มอบสิทธิ์เข้าถึงเอกสารวิจัยโดยย้ำว่าความชำนาญต้องเกิดจากการฝึกด้วยตนเอง', 'สืบทอดมรดกศาสตร์เวทอย่างสมจริง'],
];

const HUNTER_POWER_THEMES_20: Array<[string, string, string]> = [
  ['การตรวจวัดเสถียรภาพคลื่นอีเธอร์หลังอุบัติการณ์ First Gate', 'เข้ารับการบันทึกค่าพื้นฐานและทำความเข้าใจลักษณะเฉพาะของพลังตื่นรู้', 'วางรากฐานการควบคุมพลังอย่างปลอดภัย'],
  ['การฝึกควบคุมอีเธอร์ไม่ให้รั่วไหลในศูนย์ฝึกสมาคมฮันเตอร์', 'ปรับจังหวะการจ่ายพลังงานเพื่อลดความเหนื่อยล้าและเพิ่มความแม่นยำ', 'ยกระดับความชำนาญด้านการควบคุมและประสิทธิภาพ'],
  ['การเตรียมความพร้อมสอบรับรองใบอนุญาตและประเมินแรงก์', 'ทบทวนข้อบังคับความปลอดภัยและทดสอบผลงานภาคสนามตามเกณฑ์สมาคม', 'แยกแยะความหายากกับแรงก์ที่รับรองจริง'],
  ['การวิเคราะห์คลื่นพลังงานเกตด้วยเครื่องมือตรวจวัดสมัยใหม่', 'ผสานพลังรับรู้หรือความรู้วิทยาศาสตร์เพื่อประเมินความเสี่ยงก่อนเข้าภารกิจ', 'เพิ่มความแม่นยำในการสำรวจและวางแผน'],
  ['การออกแบบเทคนิคฮันเตอร์เฉพาะตัวสำหรับสถานการณ์กู้ภัย', 'เลือกองค์ประกอบและข้อจำกัดที่ปลอดภัยต่อพลเรือนและสิ่งปลูกสร้าง', 'พัฒนาทักษะเฉพาะทางที่ใช้งานได้จริง'],
  ['การทดสอบผสานพลังตื่นรู้กับอุปกรณ์แปรรูปคริสตัลเกต', 'ปรับจูนการถ่ายโอนอีเธอร์ผ่านอุปกรณ์สื่อนำเพื่อเพิ่มความเสถียร', 'เชื่อมโยงพลังเข้ากับวิศวกรรมและอุปกรณ์'],
  ['การประยุกต์พลังแรงโน้มถ่วงและโครงสร้างในงานวิศวกรรมเมือง', 'ช่วยลดน้ำหนักชิ้นส่วนและค้ำยันโครงสร้างเสียหายภายใต้ขีดจำกัดมวล', 'สร้างคุณค่าทางเศรษฐกิจและงานกู้ภัยนอกสนามรบ'],
  ['การฝึกมาตรฐานเวชกรรมสนามสำหรับผู้มีพลังฟื้นฟู', 'ใช้พลังฟื้นฟูร่วมกับอุปกรณ์การแพทย์โดยเคารพเพดานความปลอดภัยของร่างกาย', 'เพิ่มอัตราการรอดชีวิตของทีมปฏิบัติการ'],
  ['การรับมือและปรับจูนความเสถียรของพลังสายปรากฏการณ์ผิดปกติ', 'กำหนดช่วงพักฟื้นและเงื่อนไขการใช้งานเพื่อลดผลข้างเคียงที่ไม่คาดคิด', 'เปลี่ยนความเสี่ยงเป็นจุดแข็งเชิงยุทธวิธี'],
  ['การวิจัยฟิสิกส์ต่างมิติในห้องแล็บหลังยุค First Gate', 'ทดลองเก็บข้อมูลพฤติกรรมอีเธอร์และตรวจสอบสมมติฐานซ้ำอย่างเคร่งครัด', 'สร้างองค์ความรู้ใหม่แก่วงการวิจัยเกต'],
  ['การพัฒนาเครื่องมือสนับสนุนสำหรับบุคลากรไม่ตื่นรู้', 'ออกแบบเซนเซอร์และอุปกรณ์ป้องกันที่ช่วยให้ผู้เชี่ยวชาญทั่วไปทำงานร่วมกับฮันเตอร์ได้', 'ยืนยันคุณค่าของสายไม่ตื่นรู้ในยุคเกต'],
  ['การซ้อมยุทธวิธีแก้ทางศัตรูในบริบทภารกิจทั้ง 6 รูปแบบ', 'ฝึกสลับแผนระหว่างสำรวจ ป้องกัน กู้ภัย วิจัย สนับสนุน และปะทะ', 'เพิ่มประสิทธิผลในการปฏิบัติการจริง'],
  ['การพิจารณาเส้นทางวิวัฒนาการพลังตื่นรู้ขั้นสูง', 'ประเมินข้อแลกเปลี่ยนระหว่างแรงขับเคลื่อนสูงกับการควบคุมละเอียด', 'วางแผนพัฒนาอัตลักษณ์ฮันเตอร์ระยะยาว'],
  ['การตรวจสอบสัญญาณความเปลี่ยนแปลงก่อนการตื่นรู้ครั้งที่สอง', 'บันทึกความผันผวนของอีเธอร์ร่วมกับทีมแพทย์และนักวิจัยอย่างใกล้ชิด', 'เตรียมรับมือการเปลี่ยนแปลงโครงสร้างพลังอย่างปลอดภัย'],
  ['การทดสอบควบคุมหน่วยอัญเชิญและโครงสร้างพลังงานในสนามปิด', 'ตรวจสอบจำนวนสูงสุด อายุการทำงาน และต้นทุนอีเธอร์ตามข้อกำหนด', 'รักษาวินัยและป้องกันการใช้เกินพิกัด'],
  ['การประสานม่านป้องกันและทีมสนับสนุนในการอพยพพลเรือน', 'จัดลำดับม่านป้องกันและแบ่งปันภาระงานเพื่อลดความซ้ำซ้อนในทีม', 'ฝึกการทำงานเป็นทีมภายใต้แรงกดดัน'],
  ['การเข้ารับการประเมินเลื่อนแรงก์ระดับสูงด้วยผลงานจริง', 'นำเสนอบันทึกภารกิจ ความชำนาญ และผ่านการทดสอบภาคสนามของคณะกรรมการ', 'พิสูจน์ศักยภาพเพื่อก้าวสู่แรงก์ที่สูงขึ้น'],
  ['การถ่ายทอดยุทธวิธีเอาชีวิตรอดแก่ฮันเตอร์และเจ้าหน้าที่รุ่นใหม่', 'สอนการประเมินความเสี่ยง การควบคุมพลังงาน และการถอนกำลังอย่างปลอดภัย', 'สร้างมาตรฐานความปลอดภัยของวงการ'],
  ['การก่อตั้งศูนย์วิจัยและสำนักฝึกเทคนิคฮันเตอร์มาตรฐาน', 'จัดระบบคู่มือและอุปกรณ์ฝึกให้ผู้เรียนทุกสายเข้าถึงได้', 'สร้างสถาบันที่ยั่งยืนในยุคเกต'],
  ['การส่งมอบคลังข้อมูลยุทธวิธีและบันทึกการฝึกแก่ผู้สืบทอด', 'เปิดสิทธิ์เข้าถึงตำราและองค์กรโดยไม่ส่งต่อแรงก์หรือความชำนาญฟรี', 'สืบทอดมรดกความรู้ยุคเกตอย่างยุติธรรม'],
];

function buildPowerStorylets180(): NarrativeStoryletArchetype2[] {
  const result: NarrativeStoryletArchetype2[] = [];

  const buildBatch = (
    world: WorldType | 'common',
    prefix: string,
    themes: Array<[string, string, string]>,
    arcOffset: number
  ) => {
    for (let i = 0; i < 60; i++) {
      const idxStr = String(i + 1).padStart(3, '0');
      const id = `${prefix}_${idxStr}`;
      const domIdx = i % POWER_DOMAINS.length;
      const domain = POWER_DOMAINS[domIdx];
      const [bpA, bpB] = VALID_BP_PAIRS[domIdx];
      const fuRule = VALID_FOLLOWUPS[domIdx];
      const [baseTitle, situationTh, stakeTh] = themes[i % themes.length];
      const phaseSuffix = i < 20 ? '' : i < 40 ? ' (ขั้นประยุกต์)' : ' (ขั้นเชี่ยวชาญ)';
      const titleTh = `${baseTitle}${phaseSuffix}`;
      const arcId = POWER_STORY_ARCS_30[arcOffset + (i % 10)].arcTemplateId;
      // Strict childhood protection: all power storylets start at Age 12+ (144m), advanced at 180m+
      const minAge = i >= 40 ? 216 : i >= 20 ? 180 : 144;
      const maxAge = 1140;
      const era: 'any' | 'pre_first_gate' | 'post_first_gate' =
        world === 'hunter' ? 'post_first_gate' : 'any';
      const priority: NarrativePriorityTier =
        i % 5 === 0 ? 'P4_ACTIVE_STORY' : i % 3 === 0 ? 'P5_GOAL_OPPORTUNITY' : 'P6_CONTEXTUAL_OPTIONAL';
      const lengthTier: AdaptiveStoryLengthTier =
        i % 4 === 0 ? 'MAJOR_STORY_SCENE' : 'SIGNIFICANT_EVENT';

      result.push({
        storyletId: id,
        semanticFamilyId: `sem_${id}`,
        scenarioIntent: `intent_${id}`,
        storyFunction: domain,
        worldScope: world,
        eraScope: era,
        ageScope: { minAgeMonths: minAge, maxAgeMonths: maxAge },
        actorRoles: ['mentor'],
        requiredFacts: ['valid_power_state'],
        forbiddenFacts: [],
        motivationRequirements: [`intent_${id}`],
        locationRequirements: ['valid_settlement'],
        knowledgeRequirements: ['observable_by_player'],
        grammarSignature: VALID_GRAMMAR,
        opportunityType: domain,
        actionBlueprintIds: [bpA, bpB, 'bp_decline_politely'],
        outcomeContract: {
          allowedOutcomes: ['SUCCESS', 'PARTIAL_SUCCESS', 'FAILURE', 'REJECTED', 'DEFERRED'],
          stateDiffDomains: ['power', domain],
          producesCausalRecord: true,
        },
        followUpRuleIds: [fuRule],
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
        narrativeTemplateTh: `${situationTh} ณ {cityName} โดย {npcName} ได้ร่วมแลกเปลี่ยนข้อเท็จจริงและแนวทางปฏิบัติกับ {playerName}`,
        situationTh,
        stakeTh,
        arcTemplateId: arcId,
      });
    }
  };

  buildBatch('common', 'st_pwr_com', COMMON_POWER_THEMES_20, 0);
  buildBatch('isekai', 'st_pwr_ise', ISEKAI_POWER_THEMES_20, 10);
  buildBatch('hunter', 'st_pwr_hun', HUNTER_POWER_THEMES_20, 20);

  return result;
}

export const POWER_STORYLET_ARCHETYPES_180: NarrativeStoryletArchetype2[] = buildPowerStorylets180();

let phase115PowerNarrativeRegistered = false;

export function ensurePhase115PowerNarrativePackRegistered(): {
  registered: boolean;
  valid: boolean;
  storyletCount: number;
  arcCount: number;
  errorCount: number;
} {
  if (!phase115PowerNarrativeRegistered) {
    const rep = NarrativeContentRegistry2.registerCustomNarrativePack({
      packId: 'phase_11_5_power_narrative_pack',
      storylets: POWER_STORYLET_ARCHETYPES_180,
      storyArcs: POWER_STORY_ARCS_30,
    });
    phase115PowerNarrativeRegistered = rep.valid;
    return {
      registered: rep.valid,
      valid: rep.valid,
      storyletCount: POWER_STORYLET_ARCHETYPES_180.length,
      arcCount: POWER_STORY_ARCS_30.length,
      errorCount: rep.errors.length,
    };
  }
  return {
    registered: true,
    valid: true,
    storyletCount: POWER_STORYLET_ARCHETYPES_180.length,
    arcCount: POWER_STORY_ARCS_30.length,
    errorCount: 0,
  };
}
