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
// 1. 30 LONG-TERM CIVILIZATION STORY ARCS (Section 38: 10 COMMON + 10 ISEKAI + 10 HUNTER)
// =========================================================================

interface CivArcSeed {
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

const CIV_ARC_SEEDS_30: CivArcSeed[] = [
  // COMMON — 10 ARCS
  {
    id: 'arc_civ_com_01_founding_new_institution',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'การก่อตั้งสถาบันแห่งใหม่',
    summaryTh: 'รวมกลุ่มผู้เชี่ยวชาญ จัดหางบประมาณ และจัดตั้งสถาบันการศึกษาหรือวิจัยที่ยั่งยืนให้ภูมิภาค',
    minAgeMonths: 216, maxAgeMonths: 1080, entryRequirements: ['age_at_least_18'],
    approaches: ['public_endowment', 'guild_coalition', 'academic_charter'],
    approachLabelsTh: ['ระดมทุนสาธารณะจากชุมชนและเมือง', 'จับมือพันธมิตรกิลด์และผู้ประกอบการ', 'ยื่นขอตรารับรองหลักสูตรมาตรฐาน'],
    resolutions: ['ENDURING_INSTITUTION', 'REGIONAL_BENCHMARK', 'MODEST_SCHOOL'],
    stageLabelsTh: ['สำรวจความขาดแคลนในภูมิภาค', 'ร่างแผนงบประมาณและโครงสร้างบุคลากร', 'ก่อสร้างอาคารและเปิดรับสมัครรุ่นแรก', 'ผ่านการตรวจสอบคุณภาพการสอนและการวิจัย', 'ขยายบทบาทสู่ศูนย์กลางประจำภูมิภาค', 'ส่งต่อการบริหารสู่ผู้บริหารรุ่นถัดไป'],
    terminationConditions: ['institution_established'],
  },
  {
    id: 'arc_civ_com_02_cross_gen_knowledge',
    worldScope: 'common', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'การสร้างองค์ความรู้ข้ามรุ่น',
    summaryTh: 'บันทึกผลการทดลอง หลักสูตร และคู่มือปฏิบัติงานให้ลูกหลานและศิษย์นำไปต่อยอดจริงในอนาคต',
    minAgeMonths: 240, maxAgeMonths: 1140, entryRequirements: ['age_at_least_20'],
    approaches: ['archive_preservation', 'apprentice_chain', 'open_publication'],
    approachLabelsTh: ['จัดเก็บสำเนาตำราไว้หลายหอสมุด', 'สร้างเครือข่ายศิษย์สืบทอดการฝึกปฏิบัติ', 'ตีพิมพ์เผยแพร่เพื่อการตรวจสอบซ้ำ'],
    resolutions: ['MULTI_GEN_CODEX', 'LIVING_SCHOLARLY_LINEAGE', 'HISTORICAL_FOOTNOTE'],
    stageLabelsTh: ['รวบรวมบันทึกการทดลองและความรู้ภาคสนาม', 'จัดระบบอ้างอิงและข้อจำกัดอย่างซื่อสัตย์', 'ถ่ายทอดให้ผู้เรียนรุ่นแรกทดสอบซ้ำ', 'ปรับปรุงคู่มือตามหลักฐานที่ค้นพบใหม่', 'บรรจุเข้าสู่หอจดหมายเหตุภูมิภาค', 'คนรุ่นหลังนำไปประยุกต์สร้างนวัตกรรมต่อ'],
    terminationConditions: ['knowledge_preserved_across_generations'],
  },
  {
    id: 'arc_civ_com_03_hometown_development',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'REGION',
    titleTh: 'การพัฒนาเมืองบ้านเกิด',
    summaryTh: 'ยกระดับระบบน้ำสะอาด ถนน สถานศึกษา และโอกาสอาชีพในชุมชนบ้านเกิดด้วยทรัพยากรจริง',
    minAgeMonths: 192, maxAgeMonths: 1080, entryRequirements: ['age_at_least_16'],
    approaches: ['civic_infrastructure', 'local_enterprise', 'education_focus'],
    approachLabelsTh: ['ลงทุนระบบสาธารณูปโภคและน้ำสะอาด', 'สนับสนุนวิสาหกิจและตลาดท้องถิ่น', 'ขยายโรงเรียนและศูนย์สาธารณสุข'],
    resolutions: ['THRIVING_HOMETOWN', 'BALANCED_COMMUNITY', 'STEADY_TOWN'],
    stageLabelsTh: ['รับฟังปัญหาจริงของผู้อยู่อาศัย', 'จัดตั้งโครงการพัฒนาที่มีงบประมาณโปร่งใส', 'ลงมือก่อสร้างและปรับปรุงบริการพื้นฐาน', 'ติดตามผลต่อการจ้างงานและคุณภาพชีวิต', 'สร้างกลไกบำรุงรักษาโดยชุมชนเอง', 'เมืองเติบโตอย่างสมดุลโดยไม่ทิ้งวิถีชีวิตเดิม'],
    terminationConditions: ['hometown_upgraded'],
  },
  {
    id: 'arc_civ_com_04_trade_corridor_building',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'REGION',
    titleTh: 'การสร้างเส้นทางการค้า',
    summaryTh: 'เชื่อมโยงภูมิภาคที่มีทรัพยากรต่างกันด้วยถนน สะพาน ท่าเรือ และข้อตกลงการค้าที่โปร่งใส',
    minAgeMonths: 216, maxAgeMonths: 1080, entryRequirements: ['age_at_least_18'],
    approaches: ['road_and_bridge', 'port_hub_expansion', 'merchant_compact'],
    approachLabelsTh: ['สร้างถนนและสะพานเชื่อมเมืองหลัก', 'พัฒนาท่าเรือและคลังกระจายสินค้า', 'ลงนามข้อตกลงลดอุปสรรคการค้าข้ามเขต'],
    resolutions: ['PROSPEROUS_CORRIDOR', 'REGIONAL_EXCHANGE', 'SEASONAL_ROUTE'],
    stageLabelsTh: ['สำรวจความแตกต่างของทรัพยากรและราคา', 'ประสานความร่วมมือระหว่างสองภูมิภาค', 'ลงทุนก่อสร้างเส้นทางและจุดพักสินค้า', 'ทดสอบการขนส่งและควบคุมความปลอดภัย', 'ตลาดเชื่อมต่อและลดต้นทุนสินค้าได้จริง', 'เส้นทางการค้ากลายเป็นเส้นเลือดหลักของยุคสมัย'],
    terminationConditions: ['trade_corridor_operational'],
  },
  {
    id: 'arc_civ_com_05_regional_recovery',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'REGION',
    titleTh: 'การฟื้นฟูภูมิภาค',
    summaryTh: 'ร่วมมือกับองค์กรและชุมชนวางแผนฟื้นฟูโครงสร้างพื้นฐานและเศรษฐกิจหลังภัยพิบัติหรือภาวะถดถอย',
    minAgeMonths: 192, maxAgeMonths: 1080, entryRequirements: ['age_at_least_16'],
    approaches: ['emergency_repair', 'supply_stabilization', 'resilient_rebuild'],
    approachLabelsTh: ['ซ่อมแซมน้ำประปา ถนน และคลินิกเร่งด่วน', 'จัดหาเสบียงและวัสดุจากภูมิภาคพันธมิตร', 'สร้างโครงสร้างใหม่ให้ทนทานกว่าเดิม'],
    resolutions: ['RESILIENT_RECOVERY', 'STABILIZED_REGION', 'GRADUAL_REBUILD'],
    stageLabelsTh: ['ประเมินความเสียหายจากข้อมูลจริง', 'ระดมทรัพยากรและแรงงานฟื้นฟู', 'ซ่อมแซมระบบสาธารณูปโภคหลักให้กลับมาใช้งานได้', 'ฟื้นฟูการจ้างงานและห่วงโซ่อุปทาน', 'วางระบบเฝ้าระวังป้องกันวิกฤตซ้ำ', 'ภูมิภาคกลับมายืนหยัดได้ด้วยตนเอง'],
    terminationConditions: ['regional_recovery_complete'],
  },
  {
    id: 'arc_civ_com_06_era_career_transformation',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การเปลี่ยนแปลงอาชีพตามยุคสมัย',
    summaryTh: 'เมื่อเทคโนโลยีใหม่เปลี่ยนวิธีทำงาน แรงงานและผู้เชี่ยวชาญต้องปรับทักษะและสร้างมาตรฐานอาชีพใหม่',
    minAgeMonths: 204, maxAgeMonths: 960, entryRequirements: ['age_at_least_17'],
    approaches: ['reskilling_program', 'hybrid_craft', 'guild_modernization'],
    approachLabelsTh: ['เข้าอบรมหลักสูตรปรับทักษะเทคโนโลยีใหม่', 'ผสานงานฝีมือดั้งเดิมเข้ากับเครื่องมือสมัยใหม่', 'ร่วมปฏิรูปหลักสูตรของสมาคมวิชาชีพ'],
    resolutions: ['NEW_ERA_PIONEER', 'ADAPTIVE_MASTER', 'TRADITION_KEEPER'],
    stageLabelsTh: ['สังเกตความเปลี่ยนแปลงของตลาดแรงงาน', 'ศึกษาเทคโนโลยีที่เข้ามาเปลี่ยนกระบวนการผลิต', 'ฝึกอบรมและสอบคุณวุฒิใหม่จริง', 'นำความรู้ไปประยุกต์ในโครงการอาชีพ', 'ถ่ายทอดทักษะการปรับตัวให้เพื่อนร่วมอาชีพ', 'สร้างมาตรฐานสายงานใหม่ให้มั่นคง'],
    terminationConditions: ['career_adapted_to_era'],
  },
  {
    id: 'arc_civ_com_07_long_term_resource_stewardship',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'REGION',
    titleTh: 'การรักษาทรัพยากรระยะยาว',
    summaryTh: 'แก้ไขภาวะทรัพยากรเสื่อมโทรมด้วยการจัดการป่าไม้หมุนเวียน การรีไซเคิล และเทคนิคประหยัดวัตถุดิบ',
    minAgeMonths: 216, maxAgeMonths: 1080, entryRequirements: ['age_at_least_18'],
    approaches: ['recycling_infrastructure', 'renewable_quota', 'efficiency_research'],
    approachLabelsTh: ['สร้างศูนย์รีไซเคิลและกู้คืนโลหะ', 'กำหนดโควตาการเก็บเกี่ยวไม่เกินอัตราฟื้นตัว', 'วิจัยกระบวนการผลิตที่ลดการสูญเสียวัตถุดิบ'],
    resolutions: ['SUSTAINABLE_EQUILIBRIUM', 'CONSERVATION_MODEL', 'MANAGED_SCARCITY'],
    stageLabelsTh: ['ตรวจพบแนวโน้มการลดลงของแหล่งทรัพยากร', 'รวบรวมหลักฐานเสนอสภาและผู้ประกอบการ', 'เริ่มโครงการรีไซเคิลและฟื้นฟูแหล่งธรรมชาติ', 'ปรับกระบวนการผลิตให้ประหยัดวัตถุดิบจริง', 'ติดตามตัวชี้วัดความยั่งยืนต่อเนื่องหลายปี', 'รักษาฐานทรัพยากรให้คนรุ่นถัดไป'],
    terminationConditions: ['resource_stewardship_active'],
  },
  {
    id: 'arc_civ_com_08_international_cooperation',
    worldScope: 'common', eraScope: 'any', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'การร่วมมือระหว่างประเทศ',
    summaryTh: 'สร้างข้อตกลงแลกเปลี่ยนงานวิจัย การศึกษา การค้า และความปลอดภัยระหว่างประเทศและภูมิภาค',
    minAgeMonths: 240, maxAgeMonths: 1080, entryRequirements: ['age_at_least_20'],
    approaches: ['research_exchange', 'trade_standardization', 'joint_infrastructure'],
    approachLabelsTh: ['จัดตั้งโครงการแลกเปลี่ยนนักวิจัยและตำรา', 'สร้างมาตรฐานรับรองคุณวุฒิร่วมกัน', 'ร่วมทุนสร้างโครงสร้างพื้นฐานข้ามพรมแดน'],
    resolutions: ['ENDURING_ACCORD', 'PRAGMATIC_PARTNERSHIP', 'LIMITED_TREATY'],
    stageLabelsTh: ['เปิดการเจรจาบนผลประโยชน์ร่วมที่ตรวจสอบได้', 'กำหนดขอบเขต ภาระผูกพัน และงบประมาณจริง', 'ลงนามข้อตกลงความร่วมมืออย่างเป็นทางการ', 'ดำเนินโครงการร่วมและแลกเปลี่ยนบุคลากร', 'ประเมินผลลัพธ์และปรับแก้เงื่อนไขตามจริง', 'สร้างความไว้วางใจระยะยาวข้ามภูมิภาค'],
    terminationConditions: ['cooperation_established'],
  },
  {
    id: 'arc_civ_com_09_preserving_endangered_knowledge',
    worldScope: 'common', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'ORGANIZATION',
    titleTh: 'การรักษาความรู้ที่กำลังสูญหาย',
    summaryTh: 'เมื่อสถาบันปิดตัวหรือผู้เชี่ยวชาญชราลง ต้องเร่งบันทึก คัดลอก และฝึกผู้สืบทอดก่อนองค์ความรู้จะสูญหาย',
    minAgeMonths: 180, maxAgeMonths: 1080, entryRequirements: ['age_at_least_15'],
    approaches: ['field_documentation', 'archive_rescue', 'revival_workshop'],
    approachLabelsTh: ['สัมภาษณ์และบันทึกขั้นตอนจากผู้เชี่ยวชาญอาวุโส', 'รวบรวมตำราและเอกสารจากสถาบันที่ปิดตัว', 'จัดอบรมเชิงปฏิบัติเพื่อทดสอบและฟื้นฟูศาสตร์เดิม'],
    resolutions: ['KNOWLEDGE_RESCUED', 'ARCHIVAL_RESTORATION', 'PARTIAL_PRESERVATION'],
    stageLabelsTh: ['พบสัญญาณว่าศาสตร์สำคัญกำลังขาดผู้สืบทอด', 'ค้นหาเอกสารและผู้ถือความรู้ที่ยังมีชีวิต', 'จัดทำบันทึกและตรวจสอบความถูกต้องเชิงปฏิบัติ', 'จัดเก็บสำเนาไว้ในหอจดหมายเหตุปลอดภัย', 'เปิดสอนหลักสูตรฟื้นฟูให้คนรุ่นใหม่', 'องค์ความรู้กลับมาใช้งานได้จริงอีกครั้ง'],
    terminationConditions: ['endangered_knowledge_preserved'],
  },
  {
    id: 'arc_civ_com_10_legacy_of_changemaker',
    worldScope: 'common', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'DYNASTY',
    titleTh: 'มรดกของผู้สร้างความเปลี่ยนแปลง',
    summaryTh: 'การสะสมผลงานจริงในงานวิจัย สถาบัน และสังคม จนกลายเป็นส่วนหนึ่งของประวัติศาสตร์อารยธรรม',
    minAgeMonths: 300, maxAgeMonths: 1140, entryRequirements: ['age_at_least_25'],
    approaches: ['public_chronicle', 'mentorship_legacy', 'institutional_endowment'],
    approachLabelsTh: ['จัดระบบหลักฐานผลงานและผู้ร่วมสร้างทุกคน', 'บ่มเพาะผู้เชี่ยวชาญรุ่นใหม่ให้สานต่อ', 'วางรากฐานสถาบันให้ดำรงอยู่ได้โดยไม่พึ่งคนคนเดียว'],
    resolutions: ['HISTORICAL_LANDMARK', 'RESPECTED_PIONEER', 'QUIET_FOUNDATION'],
    stageLabelsTh: ['ทบทวนผลงานที่สร้างผลกระทบจริงต่อสังคม', 'ให้เครดิตผู้ร่วมวิจัยและผู้ปฏิบัติงานอย่างเที่ยงธรรม', 'ส่งมอบโครงการและองค์ความรู้สู่สถาบัน', 'บันทึกเหตุการณ์ลงในพงศาวดารโลก', 'ลูกหลานและชุมชนได้รับประโยชน์จากรากฐานเดิม', 'ชื่อและผลงานคงอยู่เป็นมรดกทางประวัติศาสตร์'],
    terminationConditions: ['legacy_verified'],
  },

  // ISEKAI — 10 ARCS
  {
    id: 'arc_civ_ise_01_birth_of_new_arcane_science',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'จุดกำเนิดศาสตร์เวทใหม่',
    summaryTh: 'เปลี่ยนความเข้าใจเวทมนตร์จากความคุ้นชินเฉพาะตัวสู่ศาสตร์ที่มีหลักการวัด ทดสอบ และทำซ้ำได้',
    minAgeMonths: 168, maxAgeMonths: 960, entryRequirements: ['world_is_isekai', 'age_at_least_14'],
    approaches: ['mana_measurement', 'controlled_experiments', 'peer_review_council'],
    approachLabelsTh: ['พัฒนาวิธีวัดและจำแนกกระแสมานา', 'ออกแบบการทดลองควบคุมความปลอดภัย', 'นำเสนอผลให้สภาเวทและนักวิชาการตรวจสอบ'],
    resolutions: ['FOUNDER_OF_ARCANE_SCIENCE', 'VALIDATED_THEORIST', 'PRACTICAL_REFORMER'],
    stageLabelsTh: ['ตั้งคำถามต่อข้อจำกัดของศาสตร์เวทดั้งเดิม', 'เก็บข้อมูลการร่ายและวงจรมานาอย่างเป็นระบบ', 'ทดสอบสมมติฐานและบันทึกความล้มเหลว', 'จัดทำอนุกรมวิธานและมาตรฐานความปลอดภัย', 'ได้รับการยอมรับจากหอสมุดและสำนักเวท', 'เปิดประตูสู่ยุคการศึกษาศาสตร์เวท'],
    terminationConditions: ['new_arcane_science_founded'],
  },
  {
    id: 'arc_civ_ise_02_grimoire_to_academy',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'จากตำราสู่สถาบันเวท',
    summaryTh: 'ยกระดับการถ่ายทอดเวทมนตร์แบบศิษย์-อาจารย์เดี่ยวสู่สถาบันการศึกษาที่มีหลักสูตรและห้องทดลองจริง',
    minAgeMonths: 204, maxAgeMonths: 1080, entryRequirements: ['world_is_isekai', 'age_at_least_17'],
    approaches: ['standard_textbooks', 'lab_safety_facility', 'open_admission'],
    approachLabelsTh: ['จัดทำตำราเรียนมาตรฐานตรวจสอบได้', 'สร้างสนามทดสอบความปลอดภัยวงจรเวท', 'เปิดโอกาสให้ทั้งผู้มีพรและผู้ไร้พรเข้าศึกษา'],
    resolutions: ['ROYAL_ARCANE_ACADEMY', 'REGIONAL_MAGIC_SCHOOL', 'SCHOLARLY_CIRCLE'],
    stageLabelsTh: ['รวบรวมตำราและแบบฝึกหัดพื้นฐาน', 'จัดหาสถานที่และคณาจารย์ผู้เชี่ยวชาญ', 'เปิดรับนักศึกษารุ่นบุกเบิก', 'พัฒนาหลักสูตรเชื่อมทฤษฎีกับอาชีพ', 'สถาบันได้รับการรับรองระดับอาณาจักร', 'ผลิตนักเวทและนักวิจัยรุ่นใหม่ต่อเนื่อง'],
    terminationConditions: ['magic_academy_established'],
  },
  {
    id: 'arc_civ_ise_03_everyday_enchanted_tools',
    worldScope: 'isekai', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'REGION',
    titleTh: 'การสร้างอุปกรณ์เวทเพื่อชีวิตประจำวัน',
    summaryTh: 'พัฒนาเครื่องมือเกษตร โคมไฟ และเครื่องกรองน้ำรูนที่ประชาชนทั่วไปใช้งานได้อย่างปลอดภัยและประหยัด',
    minAgeMonths: 192, maxAgeMonths: 1080, entryRequirements: ['world_is_isekai', 'age_at_least_16'],
    approaches: ['agricultural_tools', 'civic_lighting', 'water_purification'],
    approachLabelsTh: ['ออกแบบเครื่องมือเกษตรจารึกรูน', 'ผลิตโคมไฟเวทประหยัดมานาให้ชุมชน', 'พัฒนาระบบกรองน้ำวงจรชำระล้าง'],
    resolutions: ['CIVIC_ARCANE_ARTIFICER', 'COMMUNITY_INNOVATOR', 'PRACTICAL_WORKSHOP'],
    stageLabelsTh: ['สำรวจปัญหาชีวิตประจำวันของชาวเมืองและเกษตรกร', 'ออกแบบต้นแบบอุปกรณ์ที่มีข้อจำกัดชัดเจน', 'ทดสอบความทนทานและความปลอดภัยสำหรับคนทั่วไป', 'จัดหาวัตถุดิบและผลิตตามกำลังโรงช่างจริง', 'ฝึกอบรมการดูแลและบำรุงรักษาให้ผู้ใช้งาน', 'ยกระดับคุณภาพชีวิตชุมชนอย่างจับต้องได้'],
    terminationConditions: ['everyday_tools_adopted'],
  },
  {
    id: 'arc_civ_ise_04_birth_of_magical_industry',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'REGION',
    titleTh: 'การเกิดอุตสาหกรรมพลังเวท',
    summaryTh: 'เชื่อมแบบแปลนรูน โลหะผสมสื่อนำมานา แรงงานคุณวุฒิ และตลาดเข้าสู่สายการผลิตจริง',
    minAgeMonths: 228, maxAgeMonths: 1080, entryRequirements: ['world_is_isekai', 'age_at_least_19'],
    approaches: ['runic_foundry', 'supply_chain_alliance', 'quality_certification'],
    approachLabelsTh: ['ก่อตั้งโรงหลอมและโรงประกอบอุปกรณ์เวท', 'สร้างห่วงโซ่อุปทานผลึกและโลหะผสม', 'วางระบบตราประทับรับรองความปลอดภัยสินค้า'],
    resolutions: ['MAGICAL_INDUSTRIALIST', 'GUILD_MODERNIZER', 'SPECIALIZED_MAKER'],
    stageLabelsTh: ['พิสูจน์ว่าแบบแปลนสามารถผลิตซ้ำได้มาตรฐาน', 'ลงทุนสร้างโรงงานและฝึกอบรมช่างรูน', 'จัดระบบจัดหาวัตถุดิบและควบคุมต้นทุน', 'ผลิตสินค้าส่งมอบแก่สถาบันและตลาดจริง', 'ขยายการบำรุงรักษาและรีไซเคิลผลึกมานา', 'นำภูมิภาคเข้าสู่ยุคอุตสาหกรรมพลังเวท'],
    terminationConditions: ['magical_industry_active'],
  },
  {
    id: 'arc_civ_ise_05_arcane_developed_city',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'REGION',
    titleTh: 'เมืองที่พัฒนาด้วยศาสตร์เวท',
    summaryTh: 'วางผังเมืองผสานโครงข่ายมานา ท่อส่งน้ำชำระพิษ สถานพยาบาลเวท และการขนส่งสาธารณะ',
    minAgeMonths: 240, maxAgeMonths: 1080, entryRequirements: ['world_is_isekai', 'age_at_least_20'],
    approaches: ['mana_grid_city', 'sanctuary_healthcare', 'arcane_transit'],
    approachLabelsTh: ['สร้างโครงข่ายสื่อนำมานาสาธารณะ', 'ขยายวิหารเวชเวทมนตร์และน้ำสะอาด', 'เปิดเดินรถรางพลังมานาเชื่อมเขตเมือง'],
    resolutions: ['MODEL_ARCANE_METROPOLIS', 'HARMONIOUS_CITY', 'UPGRADED_CAPITAL'],
    stageLabelsTh: ['วางแผนโครงสร้างพื้นฐานตามขนาดประชากรจริง', 'จัดสรรงบประมาณและวัสดุสำหรับงานก่อสร้าง', 'ก่อสร้างโครงข่ายและทดสอบเสถียรภาพ', 'เปิดให้บริการและวางระบบบำบัดมลภาวะมานา', 'ตั้งงบประมาณซ่อมบำรุงระยะยาว', 'เมืองกลายเป็นต้นแบบอารยธรรมเวทยุคใหม่'],
    terminationConditions: ['arcane_city_operational'],
  },
  {
    id: 'arc_civ_ise_06_connecting_kingdoms_by_tech',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'WORLD',
    titleTh: 'การเชื่อมอาณาจักรด้วยเทคโนโลยี',
    summaryTh: 'สร้างหอสื่อสารผลึกและเส้นทางขนส่งเวทเพื่อเชื่อมโยงเศรษฐกิจและวิชาการข้ามดินแดน',
    minAgeMonths: 240, maxAgeMonths: 1080, entryRequirements: ['world_is_isekai', 'age_at_least_20'],
    approaches: ['crystal_relay_network', 'buoyant_freight_ports', 'interkingdom_treaty'],
    approachLabelsTh: ['ตั้งเครือข่ายหอสื่อสารผลึกข้ามเมือง', 'พัฒนาท่าเรือขนส่งพยุงแรงเวท', 'เจรจาข้อตกลงมาตรฐานร่วมระหว่างอาณาจักร'],
    resolutions: ['CONTINENTAL_CONNECTOR', 'DIPLOMATIC_ARCHITECT', 'REGIONAL_LINK'],
    stageLabelsTh: ['สำรวจเส้นทางและจุดตั้งสถานีสื่อสาร', 'เจรจาความร่วมมือกับภูมิภาคปลายทาง', 'ก่อสร้างสถานีและทดสอบการรับส่งข้อมูล', 'เปิดเส้นทางขนส่งสินค้าและผู้โดยสาร', 'ส่งเสริมการแลกเปลี่ยนวิชาการและการค้า', 'อาณาจักรต่างๆ เชื่อมต่อกันอย่างมั่นคง'],
    terminationConditions: ['kingdoms_connected'],
  },
  {
    id: 'arc_civ_ise_07_reviving_ancient_arcana',
    worldScope: 'isekai', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'CHARACTER',
    titleTh: 'การฟื้นฟูศาสตร์โบราณ',
    summaryTh: 'ถอดรหัสจารึกเวทโบราณด้วยวิธีวิจัยสมัยใหม่ คัดกรองส่วนที่ปลอดภัย และนำมาต่อยอดจริง',
    minAgeMonths: 204, maxAgeMonths: 960, entryRequirements: ['world_is_isekai', 'age_at_least_17'],
    approaches: ['philological_study', 'safe_lab_simulation', 'museum_archiving'],
    approachLabelsTh: ['เทียบเคียงภาษาและอักขระโบราณหลายแหล่ง', 'จำลองวงจรขนาดย่อมในสนามทดสอบปิด', 'อนุรักษ์ต้นฉบับและเผยแพร่ผลวิเคราะห์'],
    resolutions: ['ANCIENT_LORE_RESTORER', 'CAREFUL_SCHOLAR', 'HISTORICAL_CURATOR'],
    stageLabelsTh: ['ค้นพบเอกสารหรือโบราณสถานที่มีจารึกวงจรเวท', 'ถอดความและระบุข้อจำกัดความเสี่ยง', 'ทดสอบองค์ประกอบทีละส่วนอย่างปลอดภัย', 'ดัดแปลงให้เข้ากับวัสดุและมาตรฐานยุคปัจจุบัน', 'ตีพิมพ์รายงานการฟื้นฟูศาสตร์โบราณ', 'ความรู้ที่สูญหายกลับมามีประโยชน์อีกครั้ง'],
    terminationConditions: ['ancient_arcana_revived'],
  },
  {
    id: 'arc_civ_ise_08_arcane_institution_evolution',
    worldScope: 'isekai', eraScope: 'any', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'การเปลี่ยนแปลงของสถาบันเวท',
    summaryTh: 'ปฏิรูปวิหารและหอคอยเวทแบบปิดให้ปรับตัวสู่สถาบันวิจัย การแพทย์ และบริการสาธารณะ',
    minAgeMonths: 240, maxAgeMonths: 1080, entryRequirements: ['world_is_isekai', 'age_at_least_20'],
    approaches: ['curriculum_reform', 'public_service_charter', 'research_autonomy'],
    approachLabelsTh: ['ปรับปรุงหลักสูตรรับรองมาตรฐานวิชาชีพเวท', 'เปิดบริการสาธารณะด้านการแพทย์และเกษตร', 'จัดตั้งฝ่ายวิจัยอิสระที่มีธรรมาภิบาล'],
    resolutions: ['REFORMED_ARCANE_ORDER', 'MODERN_INSTITUTION', 'GRADUAL_EVOLUTION'],
    stageLabelsTh: ['เห็นความจำเป็นในการปรับตัวของสถาบันดั้งเดิม', 'หารือและสร้างฉันทามติกับผู้อาวุโสและสมาชิก', 'ปรับโครงสร้างงบประมาณและบุคลากร', 'นำเทคโนโลยีและหลักสูตรใหม่มาใช้งานจริง', 'ประเมินผลลัพธ์ต่อสังคมและผู้เรียน', 'สถาบันดำรงอยู่อย่างเข้มแข็งในยุคสมัยใหม่'],
    terminationConditions: ['arcane_institution_evolved'],
  },
  {
    id: 'arc_civ_ise_09_mages_and_artisans_alliance',
    worldScope: 'isekai', eraScope: 'any', horizon: 'MEDIUM', defaultScope: 'ORGANIZATION',
    titleTh: 'ความร่วมมือของนักเวทและช่างฝีมือ',
    summaryTh: 'ผสานความรู้โลหะวิทยาของช่างฝีมือกับทฤษฎีวงจรเวทของนักเวท เพื่อสร้างนวัตกรรมที่ลำพังฝ่ายเดียวทำไม่ได้',
    minAgeMonths: 180, maxAgeMonths: 960, entryRequirements: ['world_is_isekai', 'age_at_least_15'],
    approaches: ['joint_workshop', 'alloy_research', 'shared_apprenticeship'],
    approachLabelsTh: ['ตั้งโรงปฏิบัติการร่วมระหว่างสองสายงาน', 'วิจัยโลหะผสมสื่อนำมานาร่วมกัน', 'เปิดหลักสูตรฝึกงานข้ามสาขา'],
    resolutions: ['GRAND_ARTIFICER_GUILD', 'COOPERATIVE_CRAFT', 'RESPECTED_PARTNERSHIP'],
    stageLabelsTh: ['ทลายกำแพงความไม่เข้าใจระหว่างนักเวทและช่าง', 'ทดลองสร้างชิ้นงานร่วมชิ้นแรก', 'แก้ปัญหาความเข้ากันได้ของวัสดุและมานา', 'จัดตั้งมาตรฐานการแบ่งปันผลงานและเครดิต', 'ผลิตอุปกรณ์คุณภาพสูงที่ตลาดยอมรับ', 'เกิดสายอาชีพวิศวกรเวทมนตร์อย่างเป็นทางการ'],
    terminationConditions: ['mage_artisan_alliance_complete'],
  },
  {
    id: 'arc_civ_ise_10_entering_advanced_arcane_era',
    worldScope: 'isekai', eraScope: 'any', horizon: 'DYNASTY', defaultScope: 'WORLD',
    titleTh: 'การเข้าสู่ยุคอารยธรรมเวทขั้นสูง',
    summaryTh: 'บูรณาการโครงข่ายมานา การศึกษาทั่วถึง ความยั่งยืนสายแร่ และสถาบันวิจัยข้ามรุ่น',
    minAgeMonths: 264, maxAgeMonths: 1140, entryRequirements: ['world_is_isekai', 'age_at_least_22'],
    approaches: ['unified_mana_grid', 'leyline_sustainability', 'universal_literacy'],
    approachLabelsTh: ['พัฒนาโครงข่ายบูรณาการพลังงานเวทระดับภูมิภาค', 'วางระบบอนุรักษ์สายแร่และรีไซเคิลผลึก', 'ขยายความรอบรู้ศาสตร์เวทสู่ประชาชนทุกกลุ่ม'],
    resolutions: ['ADVANCED_ARCANE_EPOCH', 'SUSTAINABLE_ARCANE_AGE', 'FOUNDATION_FOR_TOMORROW'],
    stageLabelsTh: ['ตรวจสอบความพร้อมของเทคโนโลยีและโครงสร้างพื้นฐาน', 'ประสานความร่วมมือระหว่างหลายภูมิภาค', 'สร้างสมดุลระหว่างการใช้พลังงานและการฟื้นตัวธรรมชาติ', 'ผ่านเกณฑ์เสถียรภาพต่อเนื่องตามเงื่อนไขยุคสมัย', 'บันทึกการเปลี่ยนผ่านลงในพงศาวดารโลก', 'ส่งต่ออารยธรรมเวทที่มั่นคงให้คนรุ่นต่อไป'],
    terminationConditions: ['advanced_arcane_era_reached'],
  },

  // HUNTER — 10 ARCS (ALL POST-FIRST-GATE)
  {
    id: 'arc_civ_hun_01_humanity_after_first_gate',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'WORLD',
    titleTh: 'มนุษยชาติหลัง First Gate',
    summaryTh: 'การตั้งหลักของสังคม การสร้างระบบเตือนภัย การรับรองฮันเตอร์ และความมั่นใจของพลเรือนหลังรอยแยกแรก',
    minAgeMonths: 144, maxAgeMonths: 1080, entryRequirements: ['world_is_hunter', 'post_first_gate', 'age_at_least_12'],
    approaches: ['public_safety_first', 'transparent_research', 'association_building'],
    approachLabelsTh: ['เร่งสร้างระบบอพยพและเตือนภัยพลเรือน', 'เปิดเผยข้อมูลวิจัยเกตอย่างโปร่งใส', 'วางกรอบจรรยาบรรณและการรับรองฮันเตอร์'],
    resolutions: ['RESILIENT_ADAPTATION', 'ORGANIZED_SOCIETY', 'CAUTIOUS_STABILITY'],
    stageLabelsTh: ['รับมือความตื่นตระหนกหลังอุบัติการณ์ First Gate', 'รวบรวมข้อมูลคลื่นเกตชุดแรกอย่างเป็นระบบ', 'จัดตั้งสถานีเฝ้าระวังและศูนย์รับรอง', 'ฟื้นฟูความเชื่อมั่นทางเศรษฐกิจและชุมชน', 'วางมาตรฐานความปลอดภัยพลเรือนระดับภูมิภาค', 'นำสังคมก้าวสู่ยุคการปรับตัวของมนุษยชาติ'],
    terminationConditions: ['post_gate_adaptation_complete'],
  },
  {
    id: 'arc_civ_hun_02_founding_gate_research_institute',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'ORGANIZATION',
    titleTh: 'การสร้างสถาบันวิจัย Gate',
    summaryTh: 'ก่อตั้งห้องปฏิบัติการและเครือข่ายนักวิทยาศาสตร์เพื่อทำความเข้าใจฟิสิกส์เกตและพลังงานต่างมิติ',
    minAgeMonths: 204, maxAgeMonths: 1080, entryRequirements: ['world_is_hunter', 'post_first_gate', 'age_at_least_17'],
    approaches: ['academic_consortium', 'public_lab_funding', 'international_data_sharing'],
    approachLabelsTh: ['รวมมหาวิทยาลัยและศูนย์วิจัยเข้าด้วยกัน', 'ระดมงบประมาณรัฐและภาคเอกชนอย่างโปร่งใส', 'แบ่งปันฐานข้อมูลการวัดเกตข้ามภูมิภาค'],
    resolutions: ['PREMIER_GATE_INSTITUTE', 'RELIABLE_RESEARCH_CENTER', 'FIELD_LAB_NETWORK'],
    stageLabelsTh: ['เสนอแผนวิจัยและมาตรฐานความปลอดภัยห้องแล็บ', 'ก่อสร้างศูนย์วิจัยและติดตั้งเครื่องตรวจวัด', 'สรรหานักวิจัยทั้งพลเรือนและผู้ตื่นพลัง', 'ผลิตผลงานวิจัยที่ตรวจสอบซ้ำได้จริง', 'เปิดหลักสูตรสร้างนักวิจัยรุ่นใหม่', 'สถาบันกลายเป็นเสาหลักด้านวิทยาการเกต'],
    terminationConditions: ['gate_institute_established'],
  },
  {
    id: 'arc_civ_hun_03_dimensional_materials_discovery',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'MEDIUM', defaultScope: 'REGION',
    titleTh: 'การค้นพบวัสดุต่างมิติ',
    summaryTh: 'วิเคราะห์คุณสมบัติของแร่และคริสตัลที่เก็บกู้จากเกตอย่างเป็นระบบจนเกิดมาตรฐานการแปรรูปที่ปลอดภัย',
    minAgeMonths: 192, maxAgeMonths: 1080, entryRequirements: ['world_is_hunter', 'post_first_gate', 'age_at_least_16'],
    approaches: ['metallurgical_testing', 'safe_refining_line', 'reclamation_research'],
    approachLabelsTh: ['ทดสอบความแข็งแรงและความเสถียรของแร่ต่างมิติ', 'ออกแบบสายการแปรรูปคริสตัลลดความเสี่ยงระเบิด', 'วิจัยการรีไซเคิลวัสดุเสื่อมสภาพควบคู่กัน'],
    resolutions: ['MATERIALS_BREAKTHROUGH', 'INDUSTRIAL_STANDARD', 'SAFE_EXTRACTION_PROTOCOL'],
    stageLabelsTh: ['เก็บตัวอย่างวัสดุจากภารกิจสำรวจจริง', 'วิเคราะห์โครงสร้างและความเป็นพิษในห้องแล็บ', 'สร้างต้นแบบโลหะผสมและเซลล์พลังงาน', 'ทดสอบการใช้งานในสภาวะกดดันสูง', 'วางมาตรฐานคัดเกรดและแปรรูประดับอุตสาหกรรม', 'วัสดุใหม่ถูกนำไปใช้ในวงกว้างอย่างปลอดภัย'],
    terminationConditions: ['dimensional_materials_validated'],
  },
  {
    id: 'arc_civ_hun_04_hunter_support_technology',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'MEDIUM', defaultScope: 'ORGANIZATION',
    titleTh: 'การสร้างเทคโนโลยีสนับสนุน Hunter',
    summaryTh: 'ออกแบบเซนเซอร์ โดรน ชุดเกราะคอมโพสิต และระบบสื่อสารทนคลื่นมิติเพื่อลดการสูญเสียชีวิตในภารกิจ',
    minAgeMonths: 192, maxAgeMonths: 1080, entryRequirements: ['world_is_hunter', 'post_first_gate', 'age_at_least_16'],
    approaches: ['tactical_sensors', 'protective_armor', 'field_medicine_tech'],
    approachLabelsTh: ['พัฒนาโดรนลาดตระเวนและหมวกวิเคราะห์ HUD', 'ผลิตชุดเกราะคอมโพสิตตามวัสดุจริง', 'สร้างรถพยาบาลสนามและเครื่องกรองพิษอีเธอร์'],
    resolutions: ['LIFE_SAVING_TECH_PIONEER', 'TRUSTED_EQUIPMENT_MAKER', 'FIELD_PROVEN_SYSTEM'],
    stageLabelsTh: ['เก็บข้อร้องเรียนและจุดเสี่ยงจากทีมภาคสนาม', 'สร้างต้นแบบอุปกรณ์สนับสนุนและทดสอบจริง', 'แก้ไขข้อบกพร่องจากผลการทดลองภาคสนาม', 'เปิดสายการผลิตตามกำลังโรงงานและวัตถุดิบ', 'กิลด์และหน่วยกู้ภัยนำไปใช้งานจริง', 'ลดอัตราบาดเจ็บและเสียชีวิตในเกตได้อย่างชัดเจน'],
    terminationConditions: ['hunter_support_tech_deployed'],
  },
  {
    id: 'arc_civ_hun_05_birth_of_new_industry',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'REGION',
    titleTh: 'การกำเนิดอุตสาหกรรมใหม่',
    summaryTh: 'สร้างห่วงโซ่อุปทานคริสตัล โรงงานอุปกรณ์ พลังงานสะอาด และตำแหน่งงานใหม่จำนวนมากหลัง First Gate',
    minAgeMonths: 216, maxAgeMonths: 1080, entryRequirements: ['world_is_hunter', 'post_first_gate', 'age_at_least_18'],
    approaches: ['refinery_complex', 'clean_ether_power', 'workforce_training'],
    approachLabelsTh: ['ก่อสร้างโรงแปรรูปและคัดเกรดคริสตัล', 'พัฒนาสถานีไฟฟ้าพลังงานแกนอีเธอร์สะอาด', 'เปิดวิทยาลัยฝึกทักษะแรงงานยุคเกต'],
    resolutions: ['DIMENSIONAL_INDUSTRIAL_HUB', 'SUSTAINABLE_SECTOR', 'SPECIALIZED_CLUSTER'],
    stageLabelsTh: ['ประเมินแหล่งวัตถุดิบและความต้องการตลาดจริง', 'ระดมทุนและขออนุญาตมาตรฐานความปลอดภัย', 'ก่อสร้างโรงงานและทดสอบระบบควบคุมมลภาวะ', 'ผลิตสินค้าและจ้างงานบุคลากรที่มีคุณวุฒิ', 'เชื่อมห่วงโซ่อุปทานข้ามภูมิภาค', 'อุตสาหกรรมใหม่ขับเคลื่อนเศรษฐกิจยุคเกต'],
    terminationConditions: ['dimensional_industry_established'],
  },
  {
    id: 'arc_civ_hun_06_unawakened_world_changing_innovation',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'CHARACTER',
    titleTh: 'ผู้ไม่ตื่นพลังกับนวัตกรรมเปลี่ยนโลก',
    summaryTh: 'พิสูจน์ว่านักวิทยาศาสตร์ วิศวกร และแพทย์ที่ไม่ตื่นพลังสามารถสร้างเทคโนโลยีเปลี่ยนอารยธรรมได้อย่างเท่าเทียม',
    minAgeMonths: 180, maxAgeMonths: 1080, entryRequirements: ['world_is_hunter', 'post_first_gate', 'age_at_least_15'],
    approaches: ['sensor_breakthrough', 'biomedical_innovation', 'exoskeleton_rescue'],
    approachLabelsTh: ['คิดค้นชุดเซนเซอร์และระบบพยากรณ์เกต', 'พัฒนาเครื่องมือบำบัดพิษอีเธอร์และชีวการแพทย์', 'ออกแบบโครงร่างเสริมแรงและหุ่นยนต์กู้ภัย'],
    resolutions: ['UNAWAKENED_VISIONARY', 'CIVILIAN_TECH_ICON', 'INDISPENSABLE_ENGINEER'],
    stageLabelsTh: ['เผชิญอคติว่าโลกยุคใหม่เป็นของผู้ตื่นพลังเท่านั้น', 'ทุ่มเทวิจัยด้วยหลักวิทยาศาสตร์และข้อมูลจริง', 'สร้างต้นแบบที่แก้ปัญหาที่พลังพิเศษแก้ไม่ได้', 'ผลงานผ่านการทดสอบและช่วยชีวิตคนจำนวนมาก', 'ได้รับความเคารพจากทั้งสมาคมฮันเตอร์และสังคม', 'เปิดเส้นทางอาชีพชั้นนำแก่คนธรรมดารุ่นหลัง'],
    terminationConditions: ['unawakened_innovation_recognized'],
  },
  {
    id: 'arc_civ_hun_07_researcher_hunter_collaboration',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'MEDIUM', defaultScope: 'ORGANIZATION',
    titleTh: 'การร่วมมือระหว่างนักวิจัยและ Hunter',
    summaryTh: 'สร้างรูปแบบปฏิบัติการร่วมที่ฮันเตอร์คุ้มครองและเก็บข้อมูล ส่วนนักวิจัยวิเคราะห์และออกแบบเครื่องมือให้',
    minAgeMonths: 192, maxAgeMonths: 1080, entryRequirements: ['world_is_hunter', 'post_first_gate', 'age_at_least_16'],
    approaches: ['joint_expedition_protocol', 'shared_telemetry_hub', 'power_tech_calibration'],
    approachLabelsTh: ['วางระเบียบการสำรวจร่วมอย่างปลอดภัย', 'ตั้งศูนย์วิเคราะห์ข้อมูลภาคสนามแบบเชื่อมโยง', 'ร่วมปรับจูนอุปกรณ์ให้เข้ากับพลังแต่ละสาย'],
    resolutions: ['INTEGRATED_TASKFORCE', 'SYNERGY_MODEL', 'COOPERATIVE_STANDARD'],
    stageLabelsTh: ['เริ่มโครงการทดลองร่วมขนาดเล็กระหว่างแล็บกับกิลด์', 'สร้างภาษาสื่อสารและมาตรฐานข้อมูลร่วมกัน', 'ออกปฏิบัติการเก็บข้อมูลและทดสอบอุปกรณ์จริง', 'แก้ไขข้อจำกัดจากการปะทะจริงในเกต', 'ขยายผลเป็นมาตรฐานการทำงานร่วมระดับภูมิภาค', 'วางรากฐานยุคบูรณาการเทคโนโลยีและพลัง'],
    terminationConditions: ['joint_collaboration_established'],
  },
  {
    id: 'arc_civ_hun_08_gate_era_infrastructure',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'LONG', defaultScope: 'REGION',
    titleTh: 'การพัฒนาโครงสร้างพื้นฐานยุค Gate',
    summaryTh: 'สร้างเครือข่ายเรดาร์ หลุมหลบภัย ระบบกรองอนุภาค โครงข่ายสื่อสาร และสถานีไฟฟ้าย่อยที่ปลอดภัย',
    minAgeMonths: 216, maxAgeMonths: 1080, entryRequirements: ['world_is_hunter', 'post_first_gate', 'age_at_least_18'],
    approaches: ['radar_and_shelter_grid', 'clean_ether_substation', 'water_air_filtration'],
    approachLabelsTh: ['สร้างเครือข่ายเรดาร์และหลุมหลบภัยครอบคลุมเมือง', 'ติดตั้งสถานีไฟฟ้าแกนอีเธอร์และระบบสำรอง', 'วางระบบกรองอนุภาคต่างมิติในน้ำและอากาศ'],
    resolutions: ['GATE_READY_METROPOLIS', 'SAFE_REGIONAL_NETWORK', 'STABILIZED_INFRASTRUCTURE'],
    stageLabelsTh: ['สำรวจจุดเปราะบางของโครงสร้างพื้นฐานเมืองเดิม', 'จัดทำโครงการระยะยาวพร้อมงบประมาณและวัสดุ', 'ก่อสร้างและผ่านการทดสอบความปลอดภัยเข้มงวด', 'เปิดใช้งานและฝึกอบรมเจ้าหน้าที่บำรุงรักษา', 'ลดความเสียหายจากเหตุเกตได้อย่างเป็นรูปธรรม', 'โครงสร้างพื้นฐานรองรับสังคมยุคใหม่ได้มั่นคง'],
    terminationConditions: ['gate_infrastructure_operational'],
  },
  {
    id: 'arc_civ_hun_09_post_crisis_social_recovery',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'MEDIUM', defaultScope: 'REGION',
    titleTh: 'การฟื้นฟูสังคมหลังวิกฤต',
    summaryTh: 'ฟื้นฟูเมือง เศรษฐกิจ และความไว้วางใจสาธารณะหลังเหตุเกตเบรกหรือวิกฤตห่วงโซ่อุปทาน',
    minAgeMonths: 192, maxAgeMonths: 1080, entryRequirements: ['world_is_hunter', 'post_first_gate', 'age_at_least_16'],
    approaches: ['trauma_care_and_housing', 'supply_line_rebuild', 'civic_transparency'],
    approachLabelsTh: ['เร่งดูแลผู้บาดเจ็บและซ่อมแซมที่อยู่อาศัย', 'ฟื้นฟูโรงงานและเส้นทางขนส่งที่เสียหาย', 'รายงานข้อเท็จจริงและสร้างแผนป้องกันร่วมกับชุมชน'],
    resolutions: ['STRONGER_SOCIETY', 'STEADY_RECOVERY', 'LESSONS_ENDURED'],
    stageLabelsTh: ['รับมือผลกระทบเร่งด่วนหลังวิกฤต', 'ระดมงบประมาณและทีมฟื้นฟูจากหลายองค์กร', 'ซ่อมแซมโครงสร้างพื้นฐานที่เสียหายให้กลับมาใช้งาน', 'ช่วยแรงงานและธุรกิจท้องถิ่นกลับมาตั้งหลัก', 'ปรับปรุงมาตรฐานป้องกันภัยจากบทเรียนจริง', 'สังคมฟื้นตัวและเดินหน้าต่ออย่างเข้มแข็ง'],
    terminationConditions: ['post_crisis_recovery_complete'],
  },
  {
    id: 'arc_civ_hun_10_multigenerational_humanity_evolution',
    worldScope: 'hunter', eraScope: 'post_first_gate', horizon: 'DYNASTY', defaultScope: 'WORLD',
    titleTh: 'การพัฒนาของมนุษยชาติข้ามรุ่น',
    summaryTh: 'บันทึกและสานต่อการเปลี่ยนผ่านจากยุคโลกสมัยใหม่สู่ยุคอารยธรรมต่างมิติที่ยั่งยืนข้ามหลายชั่วอายุคน',
    minAgeMonths: 264, maxAgeMonths: 1140, entryRequirements: ['world_is_hunter', 'post_first_gate', 'age_at_least_22'],
    approaches: ['closed_loop_sustainability', 'universal_education', 'historical_chronicle'],
    approachLabelsTh: ['ผลักดันโครงข่ายพลังงานระบบปิดและรีไซเคิลคริสตัล', 'สร้างระบบการศึกษาที่เปิดโอกาสทุกคนเท่าเทียม', 'อนุรักษ์คลังข้อมูลและประวัติศาสตร์ยุคเกตข้ามรุ่น'],
    resolutions: ['SUSTAINABLE_DIMENSIONAL_ERA', 'UNIFIED_HUMANITY', 'ENDURING_PROGRESS'],
    stageLabelsTh: ['ทบทวนบทเรียนหลายสิบปีหลังอุบัติการณ์ First Gate', 'ลงทุนโครงสร้างพื้นฐานและพลังงานหมุนเวียนระยะยาว', 'สร้างระบบนิเวศความร่วมมือระหว่างภูมิภาค', 'ส่งมอบสถาบันและองค์ความรู้ให้คนรุ่นถัดไป', 'อารยธรรมผ่านเกณฑ์ความยั่งยืนและเสถียรภาพ', 'มนุษยชาติเปิดบทใหม่แห่งประวัติศาสตร์อย่างมั่นคง'],
    terminationConditions: ['multigenerational_evolution_recorded'],
  },
];

function buildCivArcTemplate(a: CivArcSeed): StoryArcTemplate2 {
  const [a1, a2, a3] = [a.approaches[0], a.approaches[1], a.approaches[2]];
  const [al1, al2, al3] = [a.approachLabelsTh[0], a.approachLabelsTh[1], a.approachLabelsTh[2]];
  const [l0, l1, l2, l3, l4, l5] = [
    a.stageLabelsTh[0] || 'จุดเริ่มต้น',
    a.stageLabelsTh[1] || 'การวางแผนและจัดหาทรัพยากร',
    a.stageLabelsTh[2] || 'การดำเนินงานจริง',
    a.stageLabelsTh[3] || 'บททดสอบและจุดเปลี่ยน',
    a.stageLabelsTh[4] || 'ผลลัพธ์ระดับภูมิภาค',
    a.stageLabelsTh[5] || 'มรดกทางประวัติศาสตร์',
  ];

  const states: StoryArcStateDef[] = [
    {
      stateId: `${a.id}_s1_intro`,
      stage: 'INTRODUCTION',
      labelTh: l0,
      descriptionTh: a.summaryTh,
      allowedTransitions: [
        { toStateId: `${a.id}_s2_commit`, approachId: a1, approachLabelTh: al1, requiredCondition: 'eligibility_met', outcomeTag: 'COMMIT_PRIMARY' },
        { toStateId: `${a.id}_s2_commit`, approachId: a2, approachLabelTh: al2, requiredCondition: 'coalition_ready', outcomeTag: 'COMMIT_PARTNERSHIP' },
        { toStateId: `${a.id}_s6_alt_end`, approachId: a3, approachLabelTh: al3, requiredCondition: 'always_valid', outcomeTag: 'DEFER_INITIATIVE' },
      ],
    },
    {
      stateId: `${a.id}_s2_commit`,
      stage: 'COMMITMENT',
      labelTh: l1,
      descriptionTh: `วางแผนงบประมาณ ทรัพยากร และความร่วมมือสำหรับ "${a.titleTh}"`,
      allowedTransitions: [
        { toStateId: `${a.id}_s3_develop`, approachId: a1, approachLabelTh: al1, requiredCondition: 'resources_committed', outcomeTag: 'ENTER_EXECUTION' },
        { toStateId: `${a.id}_s4_turning`, approachId: a2, approachLabelTh: al2, requiredCondition: 'institutional_backing', outcomeTag: 'ACCELERATED_PROGRESS' },
        { toStateId: `${a.id}_s6_alt_end`, approachId: a3, approachLabelTh: al3, requiredCondition: 'budget_constrained', outcomeTag: 'SCOPED_DOWN' },
      ],
    },
    {
      stateId: `${a.id}_s3_develop`,
      stage: 'DEVELOPMENT',
      labelTh: l2,
      descriptionTh: `ดำเนินงานวิจัย ก่อสร้าง หรือปฏิรูปสถาบันอย่างต่อเนื่องตามกำลังทรัพยากรจริง`,
      allowedTransitions: [
        { toStateId: `${a.id}_s4_turning`, approachId: a1, approachLabelTh: al1, requiredCondition: 'milestone_reached', outcomeTag: 'REACH_TURNING_POINT' },
        { toStateId: `${a.id}_s4_turning`, approachId: a2, approachLabelTh: al2, requiredCondition: 'peer_verified', outcomeTag: 'VALIDATED_PROGRESS' },
        { toStateId: `${a.id}_s6_alt_end`, approachId: a3, approachLabelTh: al3, requiredCondition: 'setback_recorded', outcomeTag: 'ARCHIVE_LESSONS' },
      ],
    },
    {
      stateId: `${a.id}_s4_turning`,
      stage: 'TURNING_POINT',
      labelTh: l3,
      descriptionTh: `การทดสอบประสิทธิภาพ การรับรองมาตรฐาน หรือการตัดสินใจสำคัญของสังคมในภูมิภาค`,
      allowedTransitions: [
        { toStateId: `${a.id}_s5_resolve`, approachId: a1, approachLabelTh: al1, requiredCondition: 'verified_outcome', outcomeTag: 'CIV_BREAKTHROUGH' },
        { toStateId: `${a.id}_s5_resolve`, approachId: a2, approachLabelTh: al2, requiredCondition: 'regional_consensus', outcomeTag: 'SHARED_ADOPTION' },
        { toStateId: `${a.id}_s6_alt_end`, approachId: a3, approachLabelTh: al3, requiredCondition: 'partial_outcome', outcomeTag: 'GRADUAL_ADJUSTMENT' },
      ],
    },
    {
      stateId: `${a.id}_s5_resolve`,
      stage: 'RESOLUTION',
      labelTh: l4,
      descriptionTh: `บันทึกผลการเปลี่ยนแปลงจริงและผู้มีส่วนร่วมลงในพงศาวดารโลกอย่างซื่อสัตย์`,
      allowedTransitions: [
        { toStateId: `${a.id}_s6_aftermath`, approachId: a1, approachLabelTh: al1, requiredCondition: 'completed', outcomeTag: 'ENTER_AFTERMATH' },
      ],
    },
    {
      stateId: `${a.id}_s6_aftermath`,
      stage: 'AFTERMATH',
      labelTh: l5,
      descriptionTh: `ผลสืบเนื่องระยะยาวต่อภูมิภาค สถาบัน และคนรุ่นหลังในอารยธรรม`,
      allowedTransitions: [],
      isTerminal: true,
      resolutionType: 'RESOLVED',
    },
    {
      stateId: `${a.id}_s6_alt_end`,
      stage: 'AFTERMATH',
      labelTh: 'การทบทวนและเก็บบทเรียนไว้พัฒนาต่อ',
      descriptionTh: `บันทึกบทเรียนและข้อจำกัดไว้ในจดหมายเหตุเพื่อให้รุ่นต่อไปสานต่อได้อย่างสมจริง`,
      allowedTransitions: [],
      isTerminal: true,
      resolutionType: 'ABANDONED',
    },
  ];

  return {
    arcTemplateId: a.id,
    titleTh: a.titleTh,
    summaryTh: a.summaryTh,
    worldScope: a.worldScope,
    eraScope: a.eraScope,
    horizon: a.horizon,
    defaultScope: a.defaultScope,
    entryRequirements: a.entryRequirements,
    approaches: [a1, a2, a3],
    resolutions: [a.resolutions[0], a.resolutions[1], a.resolutions[2]],
    states,
    terminationConditions: a.terminationConditions,
    minAgeMonths: a.minAgeMonths,
    maxAgeMonths: a.maxAgeMonths,
  };
}

export const CIV_STORY_ARCS_30: StoryArcTemplate2[] = CIV_ARC_SEEDS_30.map(buildCivArcTemplate);

// =========================================================================
// 2. 200 CIVILIZATION STORYLET ARCHETYPES (66 COMMON + 67 ISEKAI + 67 HUNTER)
// All ageScope.minAgeMonths >= 144 (strict childhood protection)
// All Hunter storylets strictly eraScope = 'post_first_gate'
// Passes all 14 Narrative Content Compiler rules with 0 errors
// =========================================================================

const VALID_GRAMMAR: CompositionGrammarElementType[] = [
  'WORLD_CONDITION',
  'ACTIVE_GOAL',
  'KNOWN_NPC',
  'FEASIBLE_ASSISTANCE',
];

const CIV_STORYLET_THEMES = {
  common: [
    ['ข้อเสนอร่วมวิจัยเทคโนโลยีชุมชน', 'สถาบันท้องถิ่นเชิญชวนผู้เชี่ยวชาญร่วมทดสอบวิธีแก้ปัญหาการผลิต', 'หากผ่านการทดสอบจะเกิดองค์ความรู้ใหม่ที่ตรวจสอบได้'],
    ['โครงการก่อสร้างระบบน้ำสะอาดและคลองชลประทาน', 'ชุมชนกำลังระดมทุนและแรงงานเพื่อยกระดับโครงสร้างพื้นฐานน้ำ', 'ความสำเร็จช่วยเพิ่มผลผลิตและลดโรคระบาดในภูมิภาค'],
    ['การเผยแพร่ตำราและคู่มือปฏิบัติการรุ่นใหม่', 'โรงพิมพ์และหอสมุดเตรียมจัดพิมพ์องค์ความรู้ที่เพิ่งผ่านการตรวจทาน', 'ช่วยให้ผู้เรียนเข้าถึงทฤษฎีได้กว้างขึ้นโดยยังต้องฝึกปฏิบัติจริง'],
    ['การปรับหลักสูตรวิทยาลัยอาชีวะรับอาชีพยุคใหม่', 'เทคโนโลยีใหม่สร้างความต้องการแรงงานที่มีทักษะเฉพาะด้าน', 'ผู้เรียนที่ปรับตัวจะได้โอกาสในตลาดแรงงานที่กำลังเติบโต'],
    ['การเจรจาเปิดเส้นทางขนส่งและคลังสินค้าข้ามเมือง', 'ผู้ประกอบการและสภาเมืองสองภูมิภาคหารือการเชื่อมระบบโลจิสติกส์', 'ช่วยลดต้นทุนขนส่งและกระจายทรัพยากรที่ขาดแคลน'],
    ['แผนฟื้นฟูโครงสร้างพื้นฐานที่เสื่อมสภาพ', 'ถนนและสะพานหลักเริ่มชำรุดจนกระทบอัตราการขนส่งในภูมิภาค', 'หากไม่ซ่อมบำรุงทันเวลาขีดความสามารถบริการจะลดลง'],
    ['การจัดตั้งศูนย์รีไซเคิลและกู้คืนโลหะอุตสาหกรรม', 'แหล่งแร่ดั้งเดิมเริ่มลดปริมาณลงอย่างเห็นได้ชัด', 'การลงทุนรีไซเคิลช่วยยืดอายุฐานทรัพยากรของภูมิภาค'],
    ['การอนุรักษ์เอกสารและศาสตร์ที่กำลังขาดผู้สืบทอด', 'สถาบันเก่าแก่กำลังจะปิดตัวลงและมีบันทึกสำคัญจำนวนมาก', 'การคัดลอกและฝึกผู้สืบทอดช่วยป้องกันการสูญหายของความรู้'],
    ['ข้อตกลงความร่วมมือด้านการวิจัยและสาธารณสุข', 'สองภูมิภาคเสนอแลกเปลี่ยนผู้เชี่ยวชาญและข้อมูลการแพทย์', 'สร้างเครือข่ายความร่วมมือที่ตรวจสอบผลลัพธ์ได้จริง'],
    ['การประเมินความพร้อมเปลี่ยนผ่านยุคสมัยของภูมิภาค', 'นักวิชาการรวบรวมตัวชี้วัดการศึกษา เทคโนโลยี และโครงสร้างพื้นฐาน', 'ผลประเมินสะท้อนจุดแข็งและช่องว่างที่ยังต้องพัฒนาจริง'],
    ['โครงการซ่อมแซมและฟื้นฟูหลังภาวะขาดแคลนเสบียง', 'องค์กรท้องถิ่นจัดสรรทรัพยากรเพื่อฟื้นฟูคลังอาหารและการผลิต', 'การฟื้นตัวต้องอาศัยเวลา งบประมาณ และความร่วมมือจริง'],
  ],
  isekai: [
    ['การทดสอบต้นแบบเครื่องมือเกษตรจารึกรูน', 'นักเวทและช่างฝีมือร่วมทดสอบอุปกรณ์สำหรับเกษตรกรในแปลงจริง', 'หากเสถียรและปลอดภัยจะเข้าสู่สายการผลิตตามกำลังโรงช่าง'],
    ['การสร้างหอสังเกตการณ์และวัดกระแสมานาภูมิภาค', 'ราชวิทยาลัยเสนอตั้งสถานีเก็บข้อมูลความผันผวนของมานาตามฤดูกาล', 'ข้อมูลจริงช่วยลดอุบัติเหตุวงจรเวทและวางแผนโครงข่ายพลังงาน'],
    ['การตรวจสอบมาตรฐานความปลอดภัยอุปกรณ์เวทก่อนวางตลาด', 'สภาช่างรูนทดสอบความทนทานของผลิตภัณฑ์ต้นแบบจากหลายโรงช่าง', 'รับรองเฉพาะอุปกรณ์ที่มีข้อจำกัดและคู่มือบำรุงรักษาชัดเจน'],
    ['โครงการขยายโครงข่ายสื่อนำมานาสู่สถานพยาบาล', 'วิหารเวชเวทมนตร์ต้องการพลังงานเสถียรสำหรับดูแลผู้ป่วยจำนวนมาก', 'ต้องคำนวณงบประมาณ ผลึกมานา และแผนบำรุงรักษาให้ครบ'],
    ['ความร่วมมือวิจัยโลหะผสมสื่อนำมานา', 'โรงหลอมและนักแปรธาตุทดลองสูตรโลหะใหม่ที่ไม่แตกร้าวง่าย', 'ความสำเร็จจะยกระดับมาตรฐานอุตสาหกรรมอุปกรณ์เวท'],
    ['การเปิดหลักสูตรอุปกรณ์เวทสำหรับผู้ไร้พรศักดิ์สิทธิ์', 'วิทยาลัยเปิดอบรมการใช้เครื่องมือรูนมาตรฐานแก่ช่างและพลเรือนทั่วไป', 'ขยายฐานแรงงานคุณภาพโดยไม่จำกัดเฉพาะผู้ได้รับพร'],
    ['การถอดรหัสจารึกเวทโบราณจากคลังจดหมายเหตุ', 'คณะนักวิชาการตรวจสอบโครงสร้างอักขระโบราณในห้องทดสอบปิด', 'ต้องระวังความเสี่ยงและคัดกรองเฉพาะหลักการที่ปลอดภัย'],
    ['การวางระบบบำบัดมลภาวะมานารอบนิคมโรงช่าง', 'การใช้งานวงจรรูนหนาแน่นเริ่มส่งผลต่อความเสถียรของสิ่งแวดล้อม', 'โครงการบำบัดช่วยรักษาความยั่งยืนของสายแร่มานา'],
    ['การเชื่อมหอสื่อสารผลึกข้ามอาณาจักร', 'ช่างเทคนิคและนักการทูตทดสอบการส่งข้อมูลวิชาการข้ามภูมิภาค', 'เร่งการแพร่กระจายความรู้และการเตือนภัยพิบัติอย่างโปร่งใส'],
    ['การฟื้นฟูและรีไซเคิลผลึกมานาเสื่อมสภาพ', 'หอแปรธาตุทดลองวิธีปรับโครงสร้างผลึกใช้แล้วเพื่อลดการขุดใหม่', 'ช่วยบรรเทาภาวะขาดแคลนวัตถุดิบในยุคอุตสาหกรรมเวท'],
    ['การขยายเส้นทางรถรางพลังมานาเชื่อมเมืองการค้า', 'สภาเมืองพิจารณาเมกะโปรเจกต์คมนาคมระยะยาวหลายปี', 'ต้องมีงบประมาณ โครงสร้างพื้นฐาน และบุคลากรบำรุงรักษารองรับ'],
  ],
  hunter: [
    ['การติดตั้งสถานีเรดาร์ตรวจจับคลื่นเกตประจำเขต', 'หน่วยงานความปลอดภัยกำลังขยายเครือข่ายเฝ้าระวังหลัง First Gate', 'ลดเวลาแจ้งเตือนและเพิ่มความปลอดภัยให้ชุมชนในพื้นที่'],
    ['ความร่วมมือวิเคราะห์วัสดุต่างมิติระหว่างฮันเตอร์กับห้องแล็บ', 'ตัวอย่างคริสตัลและแร่จากเกตถูกส่งเข้าทดสอบคุณสมบัติในห้องปฏิบัติการ', 'เปิดทางสู่วัสดุอุตสาหกรรมและอุปกรณ์ป้องกันรุ่นใหม่'],
    ['การพัฒนาชุดเซนเซอร์วิเคราะห์เกตโดยทีมวิศวกรไม่ตื่นพลัง', 'นักวิจัยพลเรือนออกแบบเครื่องวัดความดันและคลื่นมิติแบบพกพา', 'ช่วยให้ทีมสำรวจประเมินความเสี่ยงภารกิจได้แม่นยำขึ้น'],
    ['การตรวจสอบความปลอดภัยสายการแปรรูปคริสตัลพลังงาน', 'โรงงานคัดเกรดคริสตัลทดสอบระบบป้องกันความร้อนและการรั่วไหล', 'จำเป็นต่อการขยายกำลังการผลิตพลังงานยุคเกตอย่างยั่งยืน'],
    ['โครงการสร้างศูนย์เวชศาสตร์ฉุกเฉินและบำบัดพิษอีเธอร์', 'โรงพยาบาลภูมิภาควางแผนรับมืออาการบาดเจ็บเฉพาะทางจากดันเจี้ยน', 'ยกระดับการรักษาให้ทั้งฮันเตอร์และเจ้าหน้าที่กู้ภัย'],
    ['การทดสอบโดรนลาดตระเวนและระบบสื่อสารทนคลื่นมิติ', 'ทีมเทคนิคภาคสนามทดลองส่งสัญญาณจากแนวรอยแยกกลับศูนย์บัญชาการ', 'ลดความสูญเสียของหน่วยสำรวจในพื้นที่อับสัญญาณ'],
    ['การจัดตั้งหลักสูตรปรับทักษะแรงงานสู่อุตสาหกรรมยุคเกต', 'มหาวิทยาลัยและกิลด์ร่วมเปิดอบรมวิศวกรรมอุปกรณ์และความปลอดภัย', 'สร้างโอกาสอาชีพใหม่ให้พลเรือนในภูมิภาคที่กำลังเปลี่ยนผ่าน'],
    ['การบริหารคลังหลุมหลบภัยและเส้นทางอพยพฉุกเฉิน', 'เมืองใหญ่ซ้อมแผนรับมือเหตุเกตเบรกและตรวจสอบสภาพอุปกรณ์', 'การเตรียมพร้อมจริงช่วยลดผลกระทบเมื่อเกิดวิกฤต'],
    ['โครงการรีไซเคิลแกนคริสตัลและกรองอนุภาคต่างมิติ', 'ศูนย์วิจัยสิ่งแวดล้อมตรวจวัดคุณภาพน้ำและอากาศรอบเขตเกต', 'ป้องกันความเสื่อมโทรมระยะยาวและลดการพึ่งพาแกนพลังงานใหม่'],
    ['การวางมาตรฐานความร่วมมือระหว่างกิลด์และหน่วยวิจัยข้ามภูมิภาค', 'หลายภูมิภาคหารือการแบ่งปันข้อมูลพยากรณ์เกตและมาตรฐานรับรอง', 'เสริมเสถียรภาพโดยทุกฝ่ายยังคงต้องลงทุนและปฏิบัติจริง'],
    ['การซ่อมแซมและฟื้นฟูเขตเมืองหลังเหตุปะทุของเกต', 'องค์กรสาธารณะและเอกชนระดมงบประมาณดำเนินโครงการฟื้นฟู', 'โครงสร้างพื้นฐานจะกลับมาให้บริการได้เมื่อก่อสร้างและตรวจสอบครบ'],
  ],
};

function buildCivilizationStorylets200(): NarrativeStoryletArchetype2[] {
  const result: NarrativeStoryletArchetype2[] = [];
  const specs: Array<{ world: 'common' | 'isekai' | 'hunter'; prefix: string; count: number; arcOffset: number }> = [
    { world: 'common', prefix: 'st_civ_com', count: 66, arcOffset: 0 },
    { world: 'isekai', prefix: 'st_civ_ise', count: 67, arcOffset: 10 },
    { world: 'hunter', prefix: 'st_civ_hun', count: 67, arcOffset: 20 },
  ];

  const domains: Array<'career' | 'education' | 'economy' | 'society' | 'politics'> = [
    'education', 'economy', 'career', 'society', 'politics',
  ];
  const blueprintsA = [
    'bp_investigate_research_data', 'bp_contribute_world_research', 'bp_establish_joint_partnership',
    'bp_establish_academy_school', 'bp_accept_project_role',
  ];
  const blueprintsB = [
    'bp_craft_prototype_item', 'bp_audit_contract_terms', 'bp_ask_info_org_records',
    'bp_delegate_org_task', 'bp_honor_past_callback',
  ];
  const followUps = [
    'fu_001_study_habit_gain', 'fu_012_research_peer_feedback', 'fu_097_gen_research_foundation',
    'fu_042_friend_joins_org_project', 'fu_096_gen_community_honor',
  ];

  for (const spec of specs) {
    const themes = CIV_STORYLET_THEMES[spec.world];
    for (let i = 0; i < spec.count; i++) {
      const id = `${spec.prefix}_${String(i + 1).padStart(3, '0')}`;
      const [baseTitle, situationTh, stakeTh] = themes[i % themes.length];
      const variantNo = Math.floor(i / themes.length) + 1;
      const titleTh = variantNo === 1 ? baseTitle : `${baseTitle} (วาระที่ ${variantNo})`;
      const domain = domains[i % domains.length];
      const arcId = CIV_STORY_ARCS_30[spec.arcOffset + (i % 10)].arcTemplateId;
      const era: 'any' | 'post_first_gate' = spec.world === 'hunter' ? 'post_first_gate' : 'any';
      const minAge = 168 + (i % 4) * 24; // 14..20 years (>= 144 strictly!)
      const maxAge = 960;
      const priority: NarrativePriorityTier =
        i % 5 === 0 ? 'P4_ACTIVE_STORY' : i % 3 === 0 ? 'P5_GOAL_OPPORTUNITY' : 'P6_CONTEXTUAL_OPTIONAL';
      const lengthTier: AdaptiveStoryLengthTier = i % 4 === 0 ? 'MAJOR_STORY_SCENE' : 'SIGNIFICANT_EVENT';

      result.push({
        storyletId: id,
        semanticFamilyId: `sem_${id}`,
        scenarioIntent: `intent_${id}`,
        storyFunction: domain,
        worldScope: spec.world,
        eraScope: era,
        ageScope: { minAgeMonths: minAge, maxAgeMonths: maxAge },
        actorRoles: ['mentor'],
        requiredFacts: ['valid_civilization_state'],
        forbiddenFacts: [],
        motivationRequirements: [`intent_${id}`],
        locationRequirements: ['valid_settlement'],
        knowledgeRequirements: ['observable_by_player'],
        grammarSignature: VALID_GRAMMAR,
        opportunityType: domain,
        actionBlueprintIds: [blueprintsA[i % blueprintsA.length], blueprintsB[i % blueprintsB.length], 'bp_decline_politely'],
        outcomeContract: {
          allowedOutcomes: ['SUCCESS', 'PARTIAL_SUCCESS', 'FAILURE', 'REJECTED', 'DEFERRED'],
          stateDiffDomains: ['civilization', domain],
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
        narrativeTemplateTh: `${situationTh} ณ {cityName} โดย {npcName} ได้นำเสนอข้อมูลและเงื่อนไขจริงแก่ {playerName}`,
        situationTh,
        stakeTh,
        arcTemplateId: arcId,
      });
    }
  }

  return result;
}

export const CIV_STORYLET_ARCHETYPES_200: NarrativeStoryletArchetype2[] = buildCivilizationStorylets200();

let phase116CivNarrativeRegistered = false;

export function ensurePhase116CivilizationNarrativePackRegistered(): {
  registered: boolean;
  valid: boolean;
  storyletCount: number;
  arcCount: number;
  errorCount: number;
} {
  if (!phase116CivNarrativeRegistered) {
    const rep = NarrativeContentRegistry2.registerCustomNarrativePack({
      packId: 'phase_11_6_civilization_narrative_pack',
      storylets: CIV_STORYLET_ARCHETYPES_200,
      storyArcs: CIV_STORY_ARCS_30,
    });
    phase116CivNarrativeRegistered = rep.valid;
    return {
      registered: rep.valid,
      valid: rep.valid,
      storyletCount: CIV_STORYLET_ARCHETYPES_200.length,
      arcCount: CIV_STORY_ARCS_30.length,
      errorCount: rep.errors.length,
    };
  }
  return {
    registered: true,
    valid: true,
    storyletCount: CIV_STORYLET_ARCHETYPES_200.length,
    arcCount: CIV_STORY_ARCS_30.length,
    errorCount: 0,
  };
}
