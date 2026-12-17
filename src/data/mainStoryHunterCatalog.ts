import {
  MainStoryEndingDefinition,
  StoryNodeDefinition
} from '../types/game';

export const HUNTER_ACT_TITLES: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: 'ACT 1 — อุบัติการณ์เกตแรกและการตื่นรู้ (First Gate)',
  2: 'ACT 2 — รุ่งอรุณแห่งยุคฮันเตอร์และสงครามกิลด์ (The Hunter Age)',
  3: 'ACT 3 — ปริศนาโครงสร้างรอยแยกและเสียงจากต่างมิติ (The Gate Mystery)',
  4: 'ACT 4 — มหาวิกฤตดันเจี้ยนเบรกและรอยแยกดับสูญ (The World Crisis)',
  5: 'ACT 5 — อนาคตของมนุษยชาติเหนือรอยแยกมิติ (The Future of Humanity)'
};

export const HUNTER_MAIN_STORY_ENDINGS: MainStoryEndingDefinition[] = [
  {
    id: 'ending_hunter_gate_control',
    worldId: 'hunter',
    title: 'มนุษยชาติควบคุมโครงข่ายเกตได้อย่างสมบูรณ์ (Total Gate Stabilization Grid)',
    subtitle: 'เทคโนโลยีคลื่นความถี่อีเธอร์ควบคุมการเปิด-ปิดของเกตได้สำเร็จ',
    description:
      'ความร่วมมือระหว่างศูนย์วิจัย นักลงทุน และเหล่าฮันเตอร์ทำให้มนุษยชาติสร้างโครงข่ายเสาควบคุมความถี่มิติทั่วประเทศ ป้องกันการเกิดดันเจี้ยนเบรกได้อย่างถาวร',
    historicalEpilogue:
      'ยุคแห่งความหวาดกลัวสิ้นสุดลง มนุษยชาติเปลี่ยนวิกฤตรอยแยกให้กลายเป็นพลังงานสะอาดที่ควบคุมได้',
    worldChanges: { stability: 25, economy: 22, threatLevel: -35, warTension: -25, publicSafety: 25 },
    setFlags: ['main_story_ended', 'ending_hunter_gate_control']
  },
  {
    id: 'ending_hunter_gates_sealed',
    worldId: 'hunter',
    title: 'การปิดผนึกรอยแยกมิติหลักอย่างถาวร (The Great Rift Closure)',
    subtitle: 'เกตส่วนใหญ่ปิดตัวลงหลังการทำลายแกนแม่ข่ายต่างมิติ',
    description:
      'กองกำลังผสมตัดสินใจบุกทำลายแกนกลางรอยแยกต้นกำเนิด ส่งผลให้เกตกว่าเก้าสิบเปอร์เซ็นต์ทั่วโลกสลายตัวไปและโลกกลับคืนสู่ความสงบดังเดิม',
    historicalEpilogue:
      'ยุคแห่งรอยแยกกลายเป็นตำนานในหน้าประวัติศาสตร์เมื่อท้องฟ้ากลับมาปลอดโปร่งอีกครั้ง',
    worldChanges: { stability: 24, economy: 10, threatLevel: -40, warTension: -30, publicSafety: 28 },
    setFlags: ['main_story_ended', 'ending_hunter_gates_sealed']
  },
  {
    id: 'ending_hunter_permanent_gate_society',
    worldId: 'hunter',
    title: 'เกตกลายเป็นส่วนหนึ่งของสังคมและเศรษฐกิจถาวร (Permanent Gate Civilization)',
    subtitle: 'มนุษยชาติปรับตัวใช้ชีวิตและขับเคลื่อนเศรษฐกิจร่วมกับระบบเกต',
    description:
      'เกตยังคงเปิดออกตามวัฏจักรธรรมชาติ แต่มนุษยชาติได้วางระบบกิลด์ ประกันภัย และอุตสาหกรรมแปรรูปแกนเวทจนกลายเป็นเสาหลักทางเศรษฐกิจใหม่ของโลก',
    historicalEpilogue:
      'อาชีพฮันเตอร์ นักวิจัยเกต และผู้สนับสนุนกลายเป็นฟันเฟืองถาวรของอารยธรรมยุคใหม่',
    worldChanges: { stability: 16, economy: 28, threatLevel: -15, warTension: -15, publicSafety: 15 },
    setFlags: ['main_story_ended', 'ending_hunter_permanent_gate_society']
  },
  {
    id: 'ending_hunter_supremacy_regime',
    worldId: 'hunter',
    title: 'สภากิลด์ฮันเตอร์ก้าวขึ้นเป็นอำนาจปกครองสูงสุด (Hunter Supremacy Council)',
    subtitle: 'สังคมฮันเตอร์กลายเป็นผู้กุมอำนาจหลักเหนือรัฐบาลพลเรือน',
    description:
      'หลังวิกฤตการณ์ระดับประเทศ กิลด์ฮันเตอร์ยักษ์ใหญ่และผู้ตื่นพลังระดับสูงเข้าควบคุมอำนาจบริหารและความมั่นคง สถาปนาระบอบที่จัดลำดับชนชั้นตามระดับแรงก์',
    historicalEpilogue:
      'โลกก้าวเข้าสู่ยุคที่พลังตื่นรู้คือตัวกำหนดสิทธิและอำนาจทางการเมืองอย่างสมบูรณ์',
    worldChanges: { stability: 12, economy: 14, threatLevel: -25, warTension: 10, publicSafety: 16 },
    setFlags: ['main_story_ended', 'ending_hunter_supremacy_regime']
  },
  {
    id: 'ending_hunter_divided_zones',
    worldId: 'hunter',
    title: 'โลกแบ่งแยกเป็นมหานครปราการและเขตรอยแยกอันตราย (Divided Safe & Red Zones)',
    subtitle: 'มนุษยชาติสูญเสียพื้นที่รอบนอกและถอยร่นเข้าสู่มหานครกำแพงเหล็ก',
    description:
      'การปะทุของเกตระดับ S หลายแห่งทำให้พื้นที่นอกเมืองกลายเป็นเขตมลพิษอีเธอร์ มนุษยชาติต้องสร้างกำแพงยักษ์ล้อมรอบเขตปลอดภัยและทิ้งพื้นที่บางส่วนไว้เบื้องหลัง',
    historicalEpilogue:
      'ชีวิตภายในกำแพงมหานครดำเนินต่อไปภายใต้การเฝ้าระวังภัยคุกคามจากเขตรอยแยกภายนอก',
    worldChanges: { stability: -10, economy: -12, threatLevel: 15, warTension: 12, publicSafety: -10 },
    setFlags: ['main_story_ended', 'ending_hunter_divided_zones']
  },
  {
    id: 'ending_hunter_dimensional_coexistence',
    worldId: 'hunter',
    title: 'พันธสัญญาอยู่ร่วมกับอารยธรรมผู้ทรงภูมิจากรอยแยก (Dimensional Coexistence Pact)',
    subtitle: 'ค้นพบวิธีสื่อสารและอยู่ร่วมกับสิ่งมีชีวิตทรงสติปัญญาจากต่างมิติ',
    description:
      'การถอดรหัสภาษาคลื่นอีเธอร์พิสูจน์ว่าสิ่งมีชีวิตระดับสูงในเกตไม่ได้ต้องการทำลายโลกแต่กำลังหนีจากการล่มสลายของมิติเดิม นำไปสู่ข้อตกลงแลกเปลี่ยนวิทยาการและพื้นที่ปลอดภัย',
    historicalEpilogue:
      'มนุษยชาติเปิดประตูสู่การทูตข้ามมิติเป็นครั้งแรกในประวัติศาสตร์',
    worldChanges: { stability: 22, economy: 24, threatLevel: -32, warTension: -25, publicSafety: 22 },
    setFlags: ['main_story_ended', 'ending_hunter_dimensional_coexistence']
  },
  {
    id: 'ending_hunter_cataclysmic_fallout',
    worldId: 'hunter',
    title: 'การล่มสลายของแนวป้องกันมหานคร (The Crimson Rift Fallout)',
    subtitle: 'ความแตกแยกของกิลด์และสมาคมทำให้ดันเจี้ยนเบรกลุกลามระดับประเทศ',
    description:
      'ความล้มเหลวในการประสานงานและการแย่งชิงผลประโยชน์ระหว่างกิลด์ทำให้มหาวิกฤตเกตระดับ S ถล่มศูนย์กลางเมือง มนุษยชาติสูญเสียพื้นที่หลักและต้องเริ่มต้นฟื้นฟูจากศูนย์',
    historicalEpilogue:
      'โศกนาฏกรรมรอยแยกสีเลือดกลายเป็นบทเรียนราคาแพงที่สุดของยุคฮันเตอร์',
    worldChanges: { stability: -28, economy: -26, threatLevel: 35, warTension: 22, publicSafety: -30 },
    setFlags: ['main_story_ended', 'ending_hunter_cataclysmic_fallout']
  }
];

/**
 * PHASE 5 SECTION 4 & 14: HUNTER MAIN STORY GRAPH
 * "ยุคแห่งรอยแยก" (18 Story Nodes across 5 Acts)
 */
export const HUNTER_MAIN_STORY_NODES: StoryNodeDefinition[] = [
  // =====================================================
  // ACT 1 — FIRST GATE (Nodes 1 - 4) — Starts at Player Age 12
  // =====================================================
  {
    id: 'ms_hunter_a1_n1_first_gate_shock',
    arcId: 'main_hunter_rift_era',
    actNumber: 1,
    chapterId: 'h_act1_ch1',
    worldId: 'hunter',
    title: 'วันอุบัติการณ์รอยแยกแรกเหนือท้องฟ้ามหานคร',
    narrativeTemplates: {
      direct:
        'ท้องฟ้าเหนือ {cityName} ฉีกออกเป็นรอยแยกสีครามเป็นครั้งแรกในประวัติศาสตร์! คลื่นอนุภาคอีเธอร์แผ่กระจายปลุกพลังให้มนุษย์บางส่วนตื่นรู้ในฐานะ Hunter ขณะที่มอนสเตอร์ชุดแรกหลุดออกมา {playerName} ต้องเอาชีวิตรอดและตัดสินใจท่ามกลางความโกลาหล!',
      supporter:
        'อุบัติการณ์เกตแรกสร้างความโกลาหลไปทั่ว {cityName} คุณสามารถช่วยเจ้าหน้าที่อพยพพลเรือนและปฐมพยาบาลผู้บาดเจ็บในจุดเกิดเหตุได้',
      observer:
        'เสียงไซเรนเตือนภัยดังกึกก้องทั่ว {cityName} ขณะที่รอยแยกมิติแห่งแรกปรากฏขึ้นเหนือย่านใจกลางเมืองผ่านหน้าจอถ่ายทอดสด',
      unaware:
        'ระบบไฟฟ้าและสัญญาณสื่อสารในเมืองขัดข้องชั่วคราวจากปรากฏการณ์ประหลาดบนท้องฟ้า'
    },
    actors: ['CRISIS_RESPONDER', 'HERO_CANDIDATE'],
    locations: ['เขตศูนย์กลางนีโอ-แบงค็อก'],
    prerequisites: {
      minAgeYears: 12,
      requiredFlags: ['survived_first_gate_day']
    },
    priority: 96,
    availableChoices: [
      {
        id: 'c_ms_hun_a1n1_guide_evacuation',
        text: 'ช่วยนำทางผู้คนและนักเรียนที่ติดค้างเข้าสู่สถานีหลบภัยใต้ดิน',
        difficulty: 22,
        primaryStat: 'sense',
        secondaryStat: 'agi',
        shortTermPreview: 'ช่วยชีวิตพลเรือนในวันเกตแรก · เพิ่มชื่อเสียง',
        longTermPreview: 'ได้รับการจดจำโดยหน่วยรับมือฉุกเฉินในฐานะพลเมืองดีเด่น',
        successOutcome: {
          statChanges: { fame: 6, sense: 3, mood: 6 },
          setFlags: ['ms_hunter_a1_evacuation_helper'],
          worldChanges: { publicSafety: 4, stability: 2 },
          narrativeText:
            'ความเยือกเย็นของคุณช่วยให้ผู้คนหลายสิบชีวิตหลบเข้าสู่สถานีรถไฟใต้ดินได้อย่างปลอดภัยก่อนมอนสเตอร์จะบุกมาถึง!'
        },
        failureOutcome: {
          statChanges: { hp: -10, stress: 8, fame: 2 },
          setFlags: ['ms_hunter_a1_evacuation_helper'],
          narrativeText: 'คุณถูกเศษกระจกบาดแขนระหว่างช่วยพยุงคนเจ็บ แต่ทุกคนยังหนีเข้าจุดปลอดภัยได้ทัน'
        }
      },
      {
        id: 'c_ms_hun_a1n1_collect_ether_sample',
        text: 'เก็บเศษผลึกอีเธอร์ที่ร่วงหล่นจากปากเกตแรกไว้ศึกษา',
        difficulty: 25,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'ได้รับตัวอย่างผลึกอีเธอร์ยุคแรกเริ่ม',
        longTermPreview: 'เป็นกุญแจสำคัญในการวิจัยโครงสร้างเกตในอนาคต',
        successOutcome: {
          statChanges: { int: 4, mana: 3, money: 50 },
          setFlags: ['ms_hunter_a1_first_ether_shard'],
          narrativeText:
            'คุณเก็บเศษผลึกเรืองแสงจากรอยแยกแรกไว้ได้ ซึ่งเป็นวัตถุดิบสำคัญในการไขความลับของเกตในเวลาต่อมา!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_hun_a1n1_government_emergency',
        label: 'รัฐบาลประกาศภาวะฉุกเฉินรับมืออุบัติการณ์เกตแรก',
        weight: 100,
        narrativeSummary:
          'รอยแยกมิติแห่งแรกเปิดออกเหนือมหานครนีโอ-แบงค็อก รัฐบาลส่งกองกำลังเฉพาะกิจร่วมกับผู้ตื่นพลังกลุ่มแรกเข้าสกัดกั้นมอนสเตอร์',
        worldChanges: { gateActivity: 12, threatLevel: 10 },
        setFlags: ['ms_hunter_act1_started'],
        historicalImpact: 'อุบัติการณ์เกตแรกจุดชนวนการเข้าสู่ยุคแห่งรอยแยก'
      }
    ],
    consequences: {
      setFlags: ['ms_hunter_act1_started']
    },
    nextNodes: ['ms_hunter_a1_n2_association_founded'],
    fallbackNodes: ['ms_hunter_a1_n2_association_founded'],
    historicalImpact: 'รอยแยกมิติแห่งแรกปรากฏขึ้นบนโลกและการตื่นพลังของมนุษย์เริ่มต้นขึ้น'
  },
  {
    id: 'ms_hunter_a1_n2_association_founded',
    arcId: 'main_hunter_rift_era',
    actNumber: 1,
    chapterId: 'h_act1_ch2',
    worldId: 'hunter',
    title: 'การก่อตั้งสมาคมฮันเตอร์และศูนย์วัดระดับคลื่นอีเธอร์',
    narrativeTemplates: {
      direct:
        'รัฐบาลและหน่วยความมั่นคงก่อตั้ง "สมาคมฮันเตอร์" อย่างเป็นทางการ พร้อมเปิดศูนย์ลงทะเบียนผู้ตื่นพลังและบุคลากรสนับสนุนใน {cityName} {playerName} สามารถเลือกบทบาทของตนในโครงสร้างยุคใหม่นี้!',
      supporter:
        'สมาคมฮันเตอร์เปิดรับสมัครเจ้าหน้าที่วิเคราะห์ข้อมูล นักวิจัย และผู้จัดหาเวชภัณฑ์เพื่อรองรับระบบเกต',
      observer:
        'อาคารสำนักงานใหญ่สมาคมฮันเตอร์เปิดตัวขึ้นใจกลาง {cityName} พร้อมประกาศกฎหมายควบคุมเกตฉบับแรก',
      unaware:
        'มีป้ายประชาสัมพันธ์เรื่องการลงทะเบียนวัดระดับคลื่นอีเธอร์ติดอยู่ตามสถานีขนส่งสาธารณะ'
    },
    actors: ['POLITICAL_MEDIATOR', 'RESEARCH_LEADER'],
    locations: ['เขตศูนย์กลางนีโอ-แบงค็อก'],
    prerequisites: {
      minAgeYears: 13,
      requiredResolvedNodes: ['ms_hunter_a1_n1_first_gate_shock']
    },
    priority: 90,
    availableChoices: [
      {
        id: 'c_ms_hun_a1n2_register_combat',
        text: 'ลงทะเบียนเข้าร่วมโปรแกรมทดสอบภาคสนามของสมาคมฮันเตอร์',
        difficulty: 28,
        primaryStat: 'str',
        secondaryStat: 'agi',
        shortTermPreview: 'เพิ่มทักษะการต่อสู้และชื่อเสียงในสมาคม',
        longTermPreview: 'สร้างประวัติปฏิบัติการในฐานข้อมูลสมาคมฮันเตอร์',
        successOutcome: {
          statChanges: { str: 3, agi: 3, fame: 6, money: 60 },
          setFlags: ['ms_hunter_registered_association'],
          worldChanges: { publicSafety: 3 },
          narrativeText: 'คุณผ่านการทดสอบมาตรฐานภาคสนามรุ่นบุกเบิกของสมาคมฮันเตอร์ได้อย่างยอดเยี่ยม!'
        }
      },
      {
        id: 'c_ms_hun_a1n2_join_support_division',
        text: 'เข้าร่วมฝ่ายวิเคราะห์ข้อมูลเกตและโลจิสติกส์ (เหมาะสำหรับทุกสายอาชีพ/พลเรือน)',
        difficulty: 16,
        primaryStat: 'int',
        shortTermPreview: 'INT +3 · รับค่าตอบแทน 70 เหรียญ',
        longTermPreview: 'เข้าถึงข้อมูลโครงสร้างเกตและเครือข่ายเจ้าหน้าที่สมาคม',
        successOutcome: {
          statChanges: { int: 3, sense: 2, money: 70 },
          setFlags: ['ms_hunter_support_analyst'],
          worldChanges: { stability: 3, economy: 2 },
          narrativeText:
            'ความสามารถด้านการวิเคราะห์และจัดการของคุณเป็นที่ยอมรับในฝ่ายสนับสนุนยุทธศาสตร์ของสมาคม!'
        },
        failureOutcome: {
          statChanges: { int: 1, money: 30, stress: 5 },
          setFlags: ['ms_hunter_support_analyst'],
          narrativeText:
            'ปริมาณข้อมูลรอยแยกมหาศาลทำให้คุณล้าหนัก แต่ยังช่วยจัดระบบเอกสารเบื้องต้นให้สมาคมได้สำเร็จ'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_hun_a1n2_assoc_charter',
        label: 'สมาคมฮันเตอร์ประกาศใช้กฎหมายจัดระเบียบผู้ตื่นพลัง',
        weight: 100,
        narrativeSummary:
          'สมาคมฮันเตอร์แห่งประเทศไทยก่อตั้งขึ้นอย่างเป็นทางการเพื่อบริหารจัดการสิทธิ์การเข้าเคลียร์เกตและคุ้มครองความปลอดภัยสาธารณะ',
        worldChanges: { stability: 5, publicSafety: 4 },
        setFlags: ['ms_hunter_association_active'],
        historicalImpact: 'การก่อตั้งสมาคมฮันเตอร์และการประกาศใช้กฎหมายควบคุมเกต'
      }
    ],
    consequences: {},
    nextNodes: ['ms_hunter_a1_n3_early_containment', 'ms_hunter_a1_n4_rank_system_codified'],
    fallbackNodes: ['ms_hunter_a1_n4_rank_system_codified'],
    historicalImpact: 'สมาคมฮันเตอร์ก่อตั้งขึ้นเพื่อจัดระเบียบสังคมยุคเกต'
  },
  {
    id: 'ms_hunter_a1_n3_early_containment',
    arcId: 'main_hunter_rift_era',
    actNumber: 1,
    chapterId: 'h_act1_ch3',
    worldId: 'hunter',
    title: 'ปฏิบัติการสกัดกั้นรอยแยกย่านอุตสาหกรรมและวิกฤตอาวุธยุคเก่า',
    narrativeTemplates: {
      direct:
        'เกตระดับกลางเปิดขึ้นในนิคมอุตสาหกรรมทางใต้ พิสูจน์ว่าอาวุธปืนทั่วไปแทบไร้ผลต่อเกราะอีเธอร์ของมอนสเตอร์! {playerName} มีโอกาสเข้าร่วมสนับสนุนปฏิบัติการกอบกู้โรงงานพลังงาน!',
      supporter:
        'หน่วยรับมือต้องการทีมลูกหาบ ขนส่งเวชภัณฑ์ และช่างเทคนิคช่วยตัดกระแสไฟฟ้าแรงสูงรอบเขตเกตนิคมอุตสาหกรรม',
      observer:
        'ข่าวการปะทะในนิคมอุตสาหกรรมทำให้สังคมตระหนักว่าโลกไม่สามารถพึ่งพากองทัพแบบเดิมเพียงอย่างเดียวได้อีกต่อไป',
      unaware:
        'ราคาพลังงานและแกนหินเวทในตลาดพุ่งสูงขึ้นหลังเหตุฉุกเฉินที่นิคมอุตสาหกรรม'
    },
    actors: ['MILITARY_COMMANDER', 'CRISIS_RESPONDER'],
    locations: ['นิคมอุตสาหกรรมอ่าวไทย'],
    prerequisites: {
      minAgeYears: 14,
      requiredResolvedNodes: ['ms_hunter_a1_n2_association_founded']
    },
    priority: 86,
    availableChoices: [
      {
        id: 'c_ms_hun_a1n3_combat_breach',
        text: 'เข้าร่วมทีมแนวหน้าใช้อาวุธเสริมอีเธอร์เข้าสกัดมอนสเตอร์!',
        difficulty: 34,
        primaryStat: 'str',
        secondaryStat: 'mana',
        combatCheck: true,
        shortTermPreview: 'รับเงินรางวัล 110 เหรียญ · เพิ่มชื่อเสียง',
        longTermPreview: 'ป้องกันความเสียหายต่อโครงสร้างพื้นฐานด้านพลังงาน',
        successOutcome: {
          statChanges: { money: 110, fame: 8, str: 3 },
          setFlags: ['ms_hunter_industrial_gate_saved'],
          worldChanges: { economy: 4, publicSafety: 5 },
          narrativeText: 'คุณช่วยทีมจู่โจมโค่นมอนสเตอร์เกราะเหล็กก่อนที่มันจะทำลายเตาปฏิกรณ์ของนิคมอุตสาหกรรม!'
        },
        failureOutcome: {
          statChanges: { hp: -16, money: 40 },
          worldChanges: { economy: -3 },
          narrativeText: 'มอนสเตอร์สร้างความเสียหายให้โกดังบางส่วนก่อนจะถูกหน่วยเสริมของสมาคมจัดการ'
        }
      },
      {
        id: 'c_ms_hun_a1n3_civilian_porter_rescue',
        text: 'ทำหน้าที่ฝ่ายสนับสนุนขนส่งอุปกรณ์และช่วยอพยพคนงานโรงงาน',
        difficulty: 20,
        primaryStat: 'vit',
        shortTermPreview: 'ปลอดภัยกว่าแนวหน้า · รับค่าตอบแทน 80 เหรียญ',
        longTermPreview: 'คนงานโรงงานรอดชีวิตครบทุกคนและเศรษฐกิจฟื้นตัวไว',
        successOutcome: {
          statChanges: { money: 80, vit: 3, fame: 6, mood: 5 },
          setFlags: ['ms_hunter_industrial_workers_saved'],
          worldChanges: { publicSafety: 4, economy: 3 },
          narrativeText: 'คุณช่วยลำเลียงชุดปฐมพยาบาลและนำคนงานทั้งหมดออกจากพื้นที่อันตรายได้อย่างปลอดภัย!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_hun_a1n3_ether_weapons_proven',
        label: 'หน่วยฮันเตอร์พิสูจน์ความเหนือกว่าของอาวุธแกนเวทที่นิคมอุตสาหกรรม',
        weight: 100,
        narrativeSummary:
          'ปฏิบัติการที่นิคมอุตสาหกรรมอ่าวไทยพิสูจน์ว่ามีเพียงผู้ตื่นพลังและอาวุธที่แปรรูปจากหินเวทเท่านั้นที่ต่อกรกับมอนสเตอร์ในเกตได้อย่างมีประสิทธิภาพ',
        worldChanges: { economy: 3, gateActivity: 5 },
        setFlags: ['ms_hunter_ether_weapons_standard'],
        historicalImpact: 'การเปลี่ยนผ่านจากอาวุธสมัยใหม่สู่ยุทธโธปกรณ์แกนเวทอีเธอร์'
      }
    ],
    consequences: {},
    nextNodes: ['ms_hunter_a1_n4_rank_system_codified'],
    fallbackNodes: ['ms_hunter_a1_n4_rank_system_codified'],
    historicalImpact: 'อาวุธแกนเวทและหน่วยฮันเตอร์กลายเป็นกำลังหลักในการป้องกันประเทศ'
  },
  {
    id: 'ms_hunter_a1_n4_rank_system_codified',
    arcId: 'main_hunter_rift_era',
    actNumber: 1,
    chapterId: 'h_act1_ch4',
    worldId: 'hunter',
    title: 'การประกาศใช้ระบบจัดระดับแรงก์สากลและการกำเนิดกิลด์เอกชน',
    narrativeTemplates: {
      direct:
        'สมาคมฮันเตอร์ประกาศใช้ระบบจัดระดับแรงก์ E ถึง S อย่างเป็นทางการ พร้อมอนุญาตให้จัดตั้ง "กิลด์ฮันเตอร์เอกชน" เพื่อประมูลสิทธิ์การขุดค้นทรัพยากรในเกต! {playerName} และฮันเตอร์ร่วมรุ่นก้าวเข้าสู่ยุคทองของการแข่งขัน!',
      supporter:
        'การเปิดเสรีจัดตั้งกิลด์เอกชนทำให้เกิดโอกาสทางธุรกิจ การวิจัย และการบริหารจัดการกิลด์อย่างกว้างขวาง',
      observer:
        'กิลด์ฮันเตอร์ขนาดใหญ่ทั้ง 5 แห่งเปิดตัวพร้อมกันใน {cityName} ดึงดูดความสนใจจากสื่อและนักลงทุนทั่วประเทศ',
      unaware:
        'โฆษณารับสมัครสมาชิกกิลด์ฮันเตอร์และหุ้นบริษัทแปรรูปหินเวทปรากฏขึ้นทั่วทุกมุมเมือง'
    },
    actors: ['GUILD_LEADER', 'HERO_CANDIDATE', 'POLITICAL_MEDIATOR'],
    locations: ['เขตศูนย์กลางนีโอ-แบงค็อก'],
    prerequisites: {
      minAgeYears: 15,
      anyOfResolvedNodes: ['ms_hunter_a1_n2_association_founded', 'ms_hunter_a1_n3_early_containment']
    },
    priority: 94,
    availableChoices: [
      {
        id: 'c_ms_hun_a1n4_spotlight_trial',
        text: 'เข้าร่วมงานประเมินศักยภาพดาวรุ่งเพื่อสร้างชื่อในทำเนียบฮันเตอร์รุ่นใหม่!',
        difficulty: 38,
        primaryStat: 'mana',
        secondaryStat: 'sense',
        shortTermPreview: 'สร้างชื่อเสียงในวงการกิลด์ · รับทุนสนับสนุน 100 เหรียญ',
        longTermPreview: 'ถูกจับตามองในฐานะตัวแทนฮันเตอร์แนวหน้าของยุคสมัย',
        successOutcome: {
          statChanges: { fame: 14, money: 100, mana: 3 },
          setFlags: ['ms_player_is_hero_candidate', 'ms_hunter_act2_unlocked'],
          worldChanges: { economy: 4 },
          narrativeText:
            'ค่าคลื่นพลังและทักษะของคุณสร้างความตื่นตะลึงในงานประเมิน! กิลด์ชั้นนำต่างบันทึกชื่อของคุณไว้ในฐานะดาวรุ่งตัวเต็งของประเทศ!'
        },
        failureOutcome: {
          statChanges: { fame: 4, money: 40 },
          setFlags: ['ms_npc_is_primary_hero', 'ms_hunter_act2_unlocked'],
          narrativeText:
            'ฮันเตอร์ร่วมรุ่นอีกคนทำคะแนนสูงสุดในการประเมินครั้งนี้ ส่วนคุณได้รับทุนสนับสนุนและอิสระในการเติบโตตามเส้นทางของตน'
        }
      },
      {
        id: 'c_ms_hun_a1n4_invest_ether_market',
        text: 'ลงทุนในตลาดค้าแกนเวทและเครือข่ายสนับสนุนกิลด์ (50 เหรียญ)',
        requirements: { minMoney: 50 },
        difficulty: 22,
        primaryStat: 'int',
        shortTermPreview: 'ลงทุน 50 เหรียญ · ลุ้นผลตอบแทน 130 เหรียญหรือผันผวนตามตลาด',
        longTermPreview: 'สร้างอิทธิพลทางเศรษฐกิจในยุคเติบโตของกิลด์ฮันเตอร์',
        successOutcome: {
          statChanges: { money: 80, int: 3, fame: 5 },
          setFlags: ['ms_hunter_ether_investor', 'ms_hunter_act2_unlocked'],
          worldChanges: { economy: 6 },
          narrativeText: 'การลงทุนในอุตสาหกรรมแปรรูปแกนเวทตั้งแต่ยุคเริ่มต้นสร้างผลตอบแทนอย่างงดงามให้คุณ!'
        },
        failureOutcome: {
          statChanges: { money: -35, stress: 5 },
          setFlags: ['ms_hunter_ether_investor', 'ms_hunter_act2_unlocked'],
          narrativeText: 'ตลาดแกนเวทช่วงแรกผันผวนรุนแรงจนคุณขาดทุนบางส่วน แต่ยังได้บทเรียนและเครือข่ายธุรกิจสำคัญ'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_hun_a1n4_guild_era_begins',
        label: 'ระบบแรงก์ E-S และการอนุญาตกิลด์เอกชนเปิดฉากยุคฮันเตอร์เต็มรูปแบบ',
        weight: 100,
        narrativeSummary:
          'การประกาศใช้ระบบแรงก์สากลและการเปิดตัวของ 5 กิลด์ใหญ่เปลี่ยนโครงสร้างเศรษฐกิจและสังคมเข้าสู่ยุคฮันเตอร์อย่างเต็มตัว',
        worldChanges: { economy: 6, politicalTension: 6 },
        setFlags: ['ms_hunter_act2_unlocked'],
        historicalImpact: 'การสถาปนาระบบแรงก์สากลและการเข้าสู่ยุคทองของกิลด์ฮันเตอร์ (ACT 2)'
      }
    ],
    consequences: {
      advanceActTo: 2,
      setFlags: ['ms_hunter_act2_unlocked']
    },
    nextNodes: [
      'ms_hunter_a2_n1_guild_resource_boom',
      'ms_hunter_a2_n2_civilian_hunter_divide'
    ],
    fallbackNodes: ['ms_hunter_a2_n1_guild_resource_boom'],
    historicalImpact: 'สิ้นสุดยุคอุบัติการณ์เกตแรก ก้าวเข้าสู่ ACT 2 — The Hunter Age'
  },

  // =====================================================
  // ACT 2 — THE HUNTER AGE (Nodes 5 - 8)
  // =====================================================
  {
    id: 'ms_hunter_a2_n1_guild_resource_boom',
    arcId: 'main_hunter_rift_era',
    actNumber: 2,
    chapterId: 'h_act2_ch1',
    worldId: 'hunter',
    title: 'ศึกประมูลสิทธิ์เกตทรัพยากรและการผงาดของ 5 กิลด์ใหญ่',
    narrativeTemplates: {
      direct:
        'เกตกลายเป็นขุมทรัพย์พลังงานมูลค่ามหาศาล กิลด์ใหญ่ทั้ง 5 แห่งและโนวาคอร์ปเปิดศึกประมูลและแย่งชิงบุคลากรใน {cityName} {playerName} ได้รับข้อเสนอให้เข้าร่วมภารกิจชิงสิทธิ์เกตสำคัญ!',
      supporter:
        'การแข่งขันระหว่างกิลด์ทำให้ความต้องการผู้เชี่ยวชาญด้านข้อมูล นักธุรกิจ และทีมสนับสนุนพุ่งสูงขึ้น',
      observer:
        'ข่าวการประมูลสิทธิ์เคลียร์เกตมูลค่าหลายร้อยล้านกลายเป็นพาดหัวข่าวเศรษฐกิจหลักของ {cityName}',
      unaware:
        'ตึกระฟ้าของกิลด์ฮันเตอร์และบริษัทพลังงานอีเธอร์ผุดขึ้นทั่วใจกลางเมือง'
    },
    actors: ['GUILD_LEADER', 'HERO_CANDIDATE'],
    locations: ['เขตศูนย์กลางนีโอ-แบงค็อก', 'เขตวิจัยและอ่าวตะวันออก'],
    prerequisites: {
      minAgeYears: 16,
      requiredResolvedNodes: ['ms_hunter_a1_n4_rank_system_codified']
    },
    priority: 88,
    availableChoices: [
      {
        id: 'c_ms_hun_a2n1_raid_prime_gate',
        text: 'เข้าร่วมทีมเคลียร์เกตเหมืองผลึกเพื่อทำสถิติเวลาและรับส่วนแบ่งก้อนโต',
        difficulty: 40,
        primaryStat: 'str',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'รับส่วนแบ่งแกนเวท 160 เหรียญ · ชื่อเสียงกิลด์เพิ่มขึ้น',
        longTermPreview: 'เสริมความแข็งแกร่งให้กิลด์ฝ่ายพันธมิตรก่อนวิกฤตใหญ่',
        successOutcome: {
          statChanges: { money: 160, fame: 10, str: 3 },
          setFlags: ['ms_hunter_prime_gate_cleared'],
          worldChanges: { economy: 6, gateActivity: -4 },
          narrativeText: 'ทีมของคุณทำลายสถิติการเคลียร์เกตเหมืองผลึกและนำแร่อีเธอร์บริสุทธิ์กลับมาได้เป็นจำนวนมาก!'
        },
        failureOutcome: {
          statChanges: { hp: -18, money: 50, stress: 8 },
          narrativeText: 'มอนสเตอร์ในเกตเหมืองผลึกดุร้ายกว่าที่ประเมินไว้ แต่ทีมยังถอนตัวพร้อมแร่บางส่วนได้สำเร็จ'
        }
      },
      {
        id: 'c_ms_hun_a2n1_broker_guild_contract',
        text: 'ทำหน้าที่ตัวแทนเจรจาแบ่งสัมปทานแกนเวทระหว่างกิลด์และภาคเอกชน',
        difficulty: 32,
        primaryStat: 'int',
        shortTermPreview: 'รับค่านายหน้า 140 เหรียญ · ลดการปะทะระหว่างกิลด์',
        longTermPreview: 'สร้างเสถียรภาพทางเศรษฐกิจให้ภาคอุตสาหกรรมเกต',
        successOutcome: {
          statChanges: { money: 140, int: 3, fame: 8 },
          setFlags: ['ms_hunter_guild_accord_brokered'],
          worldChanges: { economy: 7, stability: 4, warTension: -4 },
          narrativeText: 'สัญญาแบ่งปันผลประโยชน์ที่คุณร่างขึ้นช่วยยุติศึกแย่งชิงเกตระหว่างสองกิลด์ใหญ่ได้อย่างลงตัว!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_hun_a2n1_ether_economy_boom',
        label: 'อุตสาหกรรมแกนเวทจากเกตกลายเป็นเสาหลักเศรษฐกิจใหม่',
        weight: 100,
        narrativeSummary:
          'กิลด์ฮันเตอร์และบริษัทโนวาคอร์ปขยายการสกัดพลังงานจากแกนเวทในเกต ส่งผลให้เศรษฐกิจเติบโตควบคู่กับการแข่งขันชิงอิทธิพลที่ดุเดือด',
        worldChanges: { economy: 7, politicalTension: 5 },
        setFlags: ['ms_hunter_ether_economy_established'],
        historicalImpact: 'การเติบโตอย่างก้าวกระโดดของอุตสาหกรรมพลังงานแกนเวทจากเกต'
      }
    ],
    consequences: {},
    nextNodes: ['ms_hunter_a2_n2_civilian_hunter_divide', 'ms_hunter_a2_n3_guild_turf_conflict'],
    fallbackNodes: ['ms_hunter_a2_n2_civilian_hunter_divide'],
    historicalImpact: 'เกตกลายเป็นขุมทรัพย์ทางเศรษฐกิจและสมรภูมิชิงอิทธิพลของกิลด์ใหญ่'
  },
  {
    id: 'ms_hunter_a2_n2_civilian_hunter_divide',
    arcId: 'main_hunter_rift_era',
    actNumber: 2,
    chapterId: 'h_act2_ch2',
    worldId: 'hunter',
    title: 'วิกฤตความเหลื่อมล้ำระหว่างผู้ตื่นพลังและพลเรือน',
    narrativeTemplates: {
      direct:
        'อภิสิทธิ์ของผู้ตื่นพลังและการกว้านซื้อพื้นที่ปลอดภัยโดยกิลด์ใหญ่ทำให้เกิดการชุมนุมเรียกร้องความเป็นธรรมของพลเรือนใน {cityName}! {playerName} ต้องเลือกจุดยืนท่ามกลางรอยร้าวทางสังคมนี้!',
      supporter:
        'เกิดการถกเถียงระดับประเทศเรื่องกองทุนสวัสดิการคุ้มครองพลเรือนจากภัยเกต คุณสามารถร่วมผลักดันนโยบายนี้ได้',
      observer:
        'ประชาชนจำนวนมากออกมารวมตัวหน้าอาคารสมาคมฮันเตอร์เพื่อเรียกร้องสิทธิความคุ้มครองที่เท่าเทียม',
      unaware:
        'ค่าเบี้ยประกันภัยเขตที่พักอาศัยใกล้รอยแยกปรับตัวสูงขึ้นจนชาวเมืองต่างบ่นเป็นเสียงเดียวกัน'
    },
    actors: ['POLITICAL_MEDIATOR', 'GUILD_LEADER'],
    locations: ['เขตศูนย์กลางนีโอ-แบงค็อก'],
    prerequisites: {
      minAgeYears: 17,
      requiredResolvedNodes: ['ms_hunter_a1_n4_rank_system_codified']
    },
    priority: 85,
    availableChoices: [
      {
        id: 'c_ms_hun_a2n2_support_civilian_welfare',
        text: 'สนับสนุนการตั้งกองทุนประกันภัยเกตสาธารณะและคุ้มครองสิทธิพลเรือน (70 เหรียญ)',
        requirements: { minMoney: 70 },
        difficulty: 0,
        shortTermPreview: 'จ่าย 70 เหรียญ · ลดความขัดแย้งทางสังคม',
        longTermPreview: 'ป้องกันการเกิดระบอบเผด็จการฮันเตอร์และรักษาความสามัคคีในยามวิกฤต',
        successOutcome: {
          statChanges: { money: -70, fame: 11, mood: 8 },
          setFlags: ['ms_hunter_civilian_rights_protected'],
          worldChanges: { stability: 8, publicSafety: 6, warTension: -6 },
          narrativeText: 'การสนับสนุนของคุณช่วยผลักดันกฎหมายกองทุนคุ้มครองพลเรือนสำเร็จ ลดช่องว่างระหว่างฮันเตอร์และคนธรรมดา!'
        }
      },
      {
        id: 'c_ms_hun_a2n2_advocate_hunter_privilege',
        text: 'หนุนให้มอบอำนาจพิเศษแก่กิลด์ฮันเตอร์ในการปกครองเขตเสี่ยงภัย',
        difficulty: 0,
        shortTermPreview: 'รับเงินสนับสนุนจากกิลด์ 110 เหรียญ · อำนาจกิลด์เพิ่มขึ้น',
        longTermPreview: 'ปูทางสู่การที่สภาฮันเตอร์ก้าวขึ้นเป็นอำนาจหลักเหนือรัฐบาล',
        successOutcome: {
          statChanges: { money: 110, fame: 5 },
          setFlags: ['ms_hunter_elite_privilege_backed'],
          worldChanges: { stability: -5, warTension: 8, economy: 3 },
          narrativeText: 'กิลด์ใหญ่ได้รับอำนาจบริหารเขตเศรษฐกิจพิเศษท่ามกลางความไม่พอใจของภาคพลเรือน'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_hun_a2n2_social_tension_rises',
        label: 'ช่องว่างทางสังคมระหว่างผู้ตื่นพลังและพลเรือนทวีความตึงเครียด',
        weight: 60,
        narrativeSummary:
          'ความมั่งคั่งและอภิสิทธิ์ที่กระจุกตัวอยู่ในกิลด์ฮันเตอร์ระดับสูงสร้างความตึงเครียดทางสังคมกับประชาชนทั่วไป',
        worldChanges: { stability: -4, politicalTension: 8 },
        setFlags: ['ms_hunter_social_divide_deepened'],
        historicalImpact: 'ความเหลื่อมล้ำระหว่างผู้ตื่นพลังและพลเรือนกลายเป็นปัญหาการเมืองระดับชาติ'
      },
      {
        id: 'auto_hun_a2n2_association_welfare_act',
        label: 'สมาคมฮันเตอร์ออกพระราชบัญญัติกองทุนเยียวยาภัยพิบัติเกต',
        weight: 40,
        narrativeSummary:
          'สมาคมฮันเตอร์จัดตั้งกองทุนภาษีแกนเวทเพื่อใช้สร้างหลุมหลบภัยและเยียวยาพลเรือนที่ได้รับผลกระทบจากเกต',
        worldChanges: { stability: 5, publicSafety: 4 },
        setFlags: ['ms_hunter_civilian_rights_protected'],
        historicalImpact: 'การจัดตั้งกองทุนภาษีแกนเวทเพื่อสวัสดิการความปลอดภัยพลเรือน'
      }
    ],
    consequences: {},
    nextNodes: ['ms_hunter_a2_n3_guild_turf_conflict', 'ms_hunter_a2_n4_red_gate_incident'],
    fallbackNodes: ['ms_hunter_a2_n4_red_gate_incident'],
    historicalImpact: 'ข้อถกเถียงเรื่องสถานะทางสังคมของฮันเตอร์และพลเรือนขยายวงกว้าง'
  },
  {
    id: 'ms_hunter_a2_n3_guild_turf_conflict',
    arcId: 'main_hunter_rift_era',
    actNumber: 2,
    chapterId: 'h_act2_ch3',
    worldId: 'hunter',
    title: 'ความขัดแย้งระหว่างกิลด์และการแทรกซึมขององค์กรอีคลิปส์',
    narrativeTemplates: {
      direct:
        'เกิดเหตุปะทะแย่งชิงเกตระดับสูงระหว่างกิลด์ใหญ่ใน {cityName} โดยมีเครือข่ายมืด "อีคลิปส์ซินดิเคท" คอยยุยงอยู่เบื้องหลังเพื่อลักลอบค้าแกนเวทต้องห้าม! {playerName} ล่วงรู้เบาะแสและต้องตัดสินใจ!',
      supporter:
        'สมาคมฮันเตอร์ต้องการเบาะแสและพยานหลักฐานเพื่อระงับศึกสายเลือดระหว่างกิลด์และกวาดล้างตลาดมืด',
      observer:
        'ข่าวการปะทะกันระหว่างสมาชิกกิลด์ใหญ่กลางเมืองทำให้สมาคมฮันเตอร์ต้องออกคำสั่งเตือนขั้นเด็ดขาด',
      unaware:
        'มีการตั้งด่านตรวจค้นการลักลอบขนหินเวทผิดกฎหมายตามถนนสายหลัก'
    },
    actors: ['GUILD_LEADER', 'ANTAGONIST', 'POLITICAL_MEDIATOR'],
    locations: ['เขตสลัมและตลาดมืดรอยแยก', 'เขตศูนย์กลางนีโอ-แบงค็อก'],
    prerequisites: {
      minAgeYears: 18,
      anyOfResolvedNodes: ['ms_hunter_a2_n1_guild_resource_boom', 'ms_hunter_a2_n2_civilian_hunter_divide']
    },
    priority: 87,
    availableChoices: [
      {
        id: 'c_ms_hun_a2n3_expose_syndicate',
        text: 'ร่วมมือกับสมาคมฮันเตอร์เปิดโปงแผนยุยงของอีคลิปส์ซินดิเคทและไกล่เกลี่ยกิลด์',
        difficulty: 42,
        primaryStat: 'sense',
        secondaryStat: 'int',
        combatCheck: true,
        shortTermPreview: 'ทลายแหล่งกบดานตลาดมืด · รับเงินรางวัล 150 เหรียญ',
        longTermPreview: 'รักษาความเป็นปึกแผ่นของกิลด์ใหญ่ก่อนเข้าสู่วิกฤตระดับโลก',
        successOutcome: {
          statChanges: { money: 150, fame: 13, sense: 3 },
          setFlags: ['ms_hunter_guilds_reconciled'],
          worldChanges: { warTension: -10, publicSafety: 7, stability: 6 },
          narrativeText:
            'คุณบุกยึดบัญชีค้าแกนเวทเถื่อนของอีคลิปส์ซินดิเคท ทำให้หัวหน้ากิลด์ทั้งสองฝ่ายรู้ทันแผนยุยงและจับมือสงบศึก!'
        },
        failureOutcome: {
          statChanges: { hp: -20, stress: 10 },
          setFlags: ['ms_hunter_guild_feud_escalated'],
          worldChanges: { warTension: 10, stability: -5 },
          narrativeText: 'สายลับของอีคลิปส์ทำลายหลักฐานหลบหนีไปได้ทัน ทำให้ความบาดหมางระหว่างกิลด์ยังคงคุกรุ่น'
        }
      },
      {
        id: 'c_ms_hun_a2n3_profit_black_market',
        text: 'แอบทำข้อตกลงค้าข่าวและเก็งกำไรแกนเวทผ่านเครือข่ายตลาดมืด',
        difficulty: 0,
        shortTermPreview: 'รับเงินก้อนโต 190 เหรียญ · ความขัดแย้งระหว่างกิลด์รุนแรงขึ้น',
        longTermPreview: 'กิลด์หลักอ่อนแอลงและองค์กรใต้ดินมีอิทธิพลมากขึ้น',
        successOutcome: {
          statChanges: { money: 190, int: 2 },
          setFlags: ['ms_hunter_guild_feud_escalated', 'ms_syndicate_collaborator'],
          worldChanges: { warTension: 12, publicSafety: -6 },
          narrativeText: 'คุณกอบโกยผลกำไรจากความขัดแย้งระหว่างกิลด์อย่างเงียบเชียบ'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_hun_a2n3_association_mediates',
        label: 'สมาคมฮันเตอร์เข้าหย่าศึกและลงโทษผู้ลักลอบค้าแกนเวทเถื่อน',
        weight: 55,
        narrativeSummary:
          'สมาคมฮันเตอร์เข้าแทรกแซงข้อพิพาทระหว่างกิลด์ใหญ่และกวาดล้างเครือข่ายค้าแกนเวทผิดกฎหมายของอีคลิปส์ซินดิเคท',
        worldChanges: { warTension: -5, publicSafety: 4 },
        setFlags: ['ms_hunter_guilds_reconciled'],
        historicalImpact: 'การจัดระเบียบข้อพิพาทระหว่างกิลด์โดยสมาคมฮันเตอร์'
      },
      {
        id: 'auto_hun_a2n3_guild_rivalry_festers',
        label: 'ศึกชิงอิทธิพลระหว่างกิลด์ฮันเตอร์บานปลายจนเกิดการบอยคอตภารกิจร่วม',
        weight: 45,
        narrativeSummary:
          'ความขัดแย้งเรื่องเขตอิทธิพลทำให้กิลด์ใหญ่ปฏิเสธการส่งกำลังสนับสนุนซึ่งกันและกัน สร้างจุดอ่อนด้านความมั่นคงของเมือง',
        worldChanges: { warTension: 10, stability: -5 },
        setFlags: ['ms_hunter_guild_feud_escalated'],
        historicalImpact: 'ความแตกแยกระหว่างกิลด์ฮันเตอร์ชั้นนำของประเทศ'
      }
    ],
    consequences: {},
    nextNodes: ['ms_hunter_a2_n4_red_gate_incident'],
    fallbackNodes: ['ms_hunter_a2_n4_red_gate_incident'],
    historicalImpact: 'การเมืองระหว่างกิลด์และองค์กรใต้ดินส่งผลต่อความมั่นคงของระบบป้องกันเกต'
  },
  {
    id: 'ms_hunter_a2_n4_red_gate_incident',
    arcId: 'main_hunter_rift_era',
    actNumber: 2,
    chapterId: 'h_act2_ch4',
    worldId: 'hunter',
    title: 'อุบัติการณ์เกตกลายพันธุ์สีเลือดและสัญญาณจากอีกฟากของมิติ',
    narrativeTemplates: {
      direct:
        'เกตที่ดูเหมือนระดับปกติใน {cityName} เปลี่ยนเป็นสีแดงฉานทันทีที่ทีมสำรวจก้าวเข้าไป! ภายในพบแท่นศิลาเรขาคณิตและคลื่นสัญญาณที่บ่งชี้ว่าเกตไม่ได้เกิดขึ้นเองตามธรรมชาติ {playerName} ต้องร่วมปฏิบัติการกู้ภัยและเก็บข้อมูลลับนี้!',
      supporter:
        'ศูนย์วิจัยและสมาคมฮันเตอร์ระดมอุปกรณ์ตรวจจับคลื่นความถี่สูงเพื่อช่วยเหลือทีมสำรวจที่ติดอยู่ในเกตสีเลือด',
      observer:
        'ข่าวการปรากฏตัวของเกตสีเลือดที่ตัดขาดการสื่อสารจากโลกภายนอกสร้างความตื่นตระหนกไปทั่ววงการฮันเตอร์',
      unaware:
        'เฮลิคอปเตอร์ของสมาคมฮันเตอร์บินวนเหนือเขตกักกันพิเศษตลอดทั้งคืน'
    },
    actors: ['HERO_CANDIDATE', 'RESEARCH_LEADER', 'CRISIS_RESPONDER'],
    locations: ['เขตวิจัยและอ่าวตะวันออก', 'เขตศูนย์กลางนีโอ-แบงค็อก'],
    prerequisites: {
      minAgeYears: 19,
      anyOfResolvedNodes: [
        'ms_hunter_a2_n1_guild_resource_boom',
        'ms_hunter_a2_n2_civilian_hunter_divide',
        'ms_hunter_a2_n3_guild_turf_conflict'
      ]
    },
    priority: 95,
    availableChoices: [
      {
        id: 'c_ms_hun_a2n4_breach_and_decode',
        text: 'บุกทะลวงเข้าช่วยเหลือทีมที่ติดค้างและบันทึกโครงสร้างแท่นศิลาต่างมิติ!',
        difficulty: 48,
        primaryStat: 'mana',
        secondaryStat: 'sense',
        combatCheck: true,
        shortTermPreview: 'ช่วยชีวิตทีมสำรวจ · ค้นพบหลักฐานว่าเกตมีโครงสร้างควบคุม',
        longTermPreview: 'ปลดล็อกข้อมูลสำคัญสำหรับการไขปริศนาเกตใน ACT 3',
        successOutcome: {
          statChanges: { fame: 18, money: 200, sense: 4, mana: 4, hp: -12 },
          setFlags: ['ms_hunter_monolith_recorded', 'ms_hunter_act3_unlocked'],
          worldChanges: { threatLevel: 8, stability: 4 },
          narrativeText:
            'คุณช่วยทีมสำรวจออกมาได้ทันเวลาพร้อมข้อมูลสแกนแท่นศิลาโบราณที่พิสูจน์ว่าเกตทั้งหมดเชื่อมโยงกับแกนกลางต่างมิติ!'
        },
        failureOutcome: {
          statChanges: { hp: -28, stress: 12, fame: 6 },
          setFlags: ['ms_hunter_red_gate_trauma', 'ms_hunter_act3_unlocked'],
          worldChanges: { threatLevel: 16, stability: -8, gateActivity: 14 },
          narrativeText:
            'การปะทุภายในเกตสีเลือดรุนแรงจนทีมกู้ภัยบาดเจ็บหนัก แม้จะปิดเกตลงได้แต่คลื่นความถี่ประหลาดได้กระจายไปทั่วภูมิภาค!'
        }
      },
      {
        id: 'c_ms_hun_a2n4_analyze_telemetry',
        text: 'ร่วมกับทีมนักวิจัยวิเคราะห์คลื่นความถี่จากภายนอกปากเกตเพื่อเปิดช่องทางหนี',
        difficulty: 32,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'ใช้สติปัญญาช่วยชีวิตทีมสำรวจโดยไม่ต้องปะทะโดยตรง',
        longTermPreview: 'ค้นพบสมการคลื่นความถี่อีเธอร์พื้นฐาน',
        successOutcome: {
          statChanges: { int: 5, fame: 12, money: 140 },
          setFlags: ['ms_hunter_monolith_recorded', 'ms_hunter_act3_unlocked'],
          worldChanges: { publicSafety: 5, threatLevel: 10 },
          narrativeText:
            'การคำนวณคลื่นความถี่ของคุณช่วยเจาะรูหนอนชั่วคราวให้ทีมสำรวจหนีรอดออกมาพร้อมตัวอย่างข้อมูลล้ำค่า!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_hun_a2n4_red_gate_anomaly',
        label: 'อุบัติการณ์เกตสีเลือดเผยให้เห็นโครงสร้างเรขาคณิตปริศนาจากต่างมิติ',
        weight: 100,
        narrativeSummary:
          'ทีมกู้ภัยของสมาคมฮันเตอร์รอดชีวิตจากเกตกลายพันธุ์สีเลือดพร้อมหลักฐานว่าเกตไม่ใช่ปรากฏการณ์ธรรมชาติ แต่มีโครงสร้างเชื่อมโยงกันอย่างมีแบบแผน',
        worldChanges: { threatLevel: 14, gateActivity: 12, stability: -6 },
        setFlags: ['ms_hunter_monolith_recorded', 'ms_hunter_act3_unlocked'],
        crisisDelta: {
          crisisProgressDelta: 24,
          transitionToState: 'EMERGING'
        },
        historicalImpact: 'อุบัติการณ์เกตสีเลือดเปิดฉากยุคปริศนาแห่งรอยแยก (ACT 3)'
      }
    ],
    consequences: {
      advanceActTo: 3,
      spawnCrisisId: 'crisis_hunter_dimensional_convergence',
      setFlags: ['ms_hunter_act3_unlocked']
    },
    nextNodes: [
      'ms_hunter_a3_n1_anomalous_architecture',
      'ms_hunter_a3_n2_sentient_gate_entities'
    ],
    fallbackNodes: ['ms_hunter_a3_n1_anomalous_architecture'],
    historicalImpact: 'มนุษยชาติเริ่มตระหนักว่าเกตมีเจตจำนงและโครงสร้างซ่อนเร้น ก้าวเข้าสู่ ACT 3'
  },

  // =====================================================
  // ACT 3 — THE GATE MYSTERY (Nodes 9 - 12)
  // =====================================================
  {
    id: 'ms_hunter_a3_n1_anomalous_architecture',
    arcId: 'main_hunter_rift_era',
    actNumber: 3,
    chapterId: 'h_act3_ch1',
    worldId: 'hunter',
    title: 'โครงข่ายเขาวงกตต่างมิติและแฟ้มข้อมูลลับของสมาคม',
    narrativeTemplates: {
      direct:
        'เกตที่เปิดขึ้นใหม่ใน {cityName} กลับมีวิหารและร่องรอยอารยธรรมโบราณที่เชื่อมถึงกันข้ามทวีป! ขณะเดียวกันมีข่าวลือว่าผู้บริหารบางส่วนของสมาคมและโนวาคอร์ปปกปิดข้อมูลการหลอมรวมของรอยแยก {playerName} ต้องเลือกแนวทางสืบค้น!',
      supporter:
        'ทีมนักวิจัยอิสระต้องการทุนและข้อมูลภาคสนามเพื่อตรวจสอบความเชื่อมโยงของโครงข่ายเกตทั่วประเทศ',
      observer:
        'สื่อมวลชนเริ่มตั้งคำถามถึงรายงานลับของสมาคมฮันเตอร์เกี่ยวกับอัตราการเกิดเกตที่ถี่ขึ้นอย่างผิดปกติ',
      unaware:
        'สัญญาณเข็มทิศและดาวเทียมนำทางในเมืองเกิดการคลาดเคลื่อนเป็นระยะ'
    },
    actors: ['RESEARCH_LEADER', 'POLITICAL_MEDIATOR', 'ANTAGONIST'],
    locations: ['เขตวิจัยและอ่าวตะวันออก', 'เขตศูนย์กลางนีโอ-แบงค็อก'],
    prerequisites: {
      minAgeYears: 20,
      requiredResolvedNodes: ['ms_hunter_a2_n4_red_gate_incident']
    },
    priority: 90,
    availableChoices: [
      {
        id: 'c_ms_hun_a3n1_decode_nexus_map',
        text: 'ร่วมกับหัวหน้านักวิจัยถอดรหัสแผนผังโครงข่ายรอยแยกและเปิดเผยความจริงให้ทุกกิลด์รับรู้',
        difficulty: 44,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'ค้นพบพิกัดแกนแม่ข่ายของเกต · เพิ่มความพร้อมรับมือระดับชาติ',
        longTermPreview: 'ปลดล็อกทางเลือกสร้างโครงข่ายควบคุมความถี่เกตใน ACT 4-5',
        successOutcome: {
          statChanges: { int: 5, sense: 3, fame: 14 },
          setFlags: ['ms_hunter_nexus_map_decoded', 'ms_hunter_frequency_grid_blueprint'],
          worldChanges: { stability: 6, threatLevel: -6 },
          narrativeText:
            'คุณช่วยทีมวิจัยสร้างแผนผังโครงข่ายคลื่นความถี่ของเกตได้สำเร็จ เปิดทางสู่การสร้างเสาควบคุมเสถียรภาพมิติ!'
        },
        failureOutcome: {
          statChanges: { int: 2, stress: 8 },
          setFlags: ['ms_hunter_partial_nexus_data'],
          narrativeText: 'ข้อมูลบางส่วนถูกเข้ารหัสไว้แน่นหนา แต่คุณยังได้เบาะแสตำแหน่งจุดรวมรอยแยกหลักมาไว้ในมือ'
        }
      },
      {
        id: 'c_ms_hun_a3n1_sell_data_to_corp',
        text: 'ส่งมอบข้อมูลโครงสร้างเกตให้บริษัทโนวาคอร์ปแลกกับทุนวิจัยและหุ้นส่วน (รับ 220 เหรียญ)',
        difficulty: 0,
        shortTermPreview: 'รับเงิน 220 เหรียญ · ภาคเอกชนกุมความได้เปรียบทางเทคโนโลยี',
        longTermPreview: 'หนุนเส้นทางเศรษฐกิจเกตถาวรหรืออำนาจสภากิลด์',
        successOutcome: {
          statChanges: { money: 220, int: 2, fame: 4 },
          setFlags: ['ms_hunter_corp_monopolized_data'],
          worldChanges: { economy: 8, politicalTension: 6 },
          narrativeText: 'โนวาคอร์ปทุ่มจ่ายเงินก้อนโตเพื่อถือครองสิทธิบัตรเทคโนโลยีวิเคราะห์รอยแยก!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_hun_a3n1_research_breakthrough',
        label: 'ศูนย์วิจัยอ่าวตะวันออกค้นพบความเชื่อมโยงของโครงข่ายเกต',
        weight: 100,
        narrativeSummary:
          'ทีมนักวิจัยค้นพบว่าเกตทุกแห่งที่เปิดขึ้นบนโลกกำลังค่อยๆ ปรับความถี่เข้าหากันเพื่อเตรียมเปิดประตูมิติหลักขนาดมหึมา',
        worldChanges: { gateActivity: 8, threatLevel: 6 },
        setFlags: ['ms_hunter_nexus_map_decoded'],
        crisisDelta: { crisisProgressDelta: 15, responseProgressDelta: 12, transitionToState: 'ESCALATING' },
        historicalImpact: 'การค้นพบทฤษฎีการหลอมรวมของโครงข่ายรอยแยกมิติ'
      }
    ],
    consequences: {},
    nextNodes: ['ms_hunter_a3_n2_sentient_gate_entities', 'ms_hunter_a3_n3_irregular_awakening_wave'],
    fallbackNodes: ['ms_hunter_a3_n2_sentient_gate_entities'],
    historicalImpact: 'ความเชื่อมโยงลับของโครงข่ายเกตถูกค้นพบโดยนักวิจัย'
  },
  {
    id: 'ms_hunter_a3_n2_sentient_gate_entities',
    arcId: 'main_hunter_rift_era',
    actNumber: 3,
    chapterId: 'h_act3_ch2',
    worldId: 'hunter',
    title: 'การเผชิญหน้ากับสิ่งมีชีวิตทรงสติปัญญาจากฟากฝั่งรอยแยก',
    narrativeTemplates: {
      direct:
        'ภายในเกตโบราณแห่งหนึ่ง ทีมสำรวจไม่ได้พบมอนสเตอร์ที่บ้าคลั่ง แต่พบ "ทูตอารยธรรมรอยแยก" ที่มีสติปัญญาและพยายามส่งสัญญาณสื่อสารผ่านคลื่นอีเธอร์! {playerName} ต้องตัดสินใจว่าจะเปิดการเจรจาหรือเข้าโจมตีกำจัดทันที!',
      supporter:
        'ศูนย์วิจัยภาษาและคลื่นอีเธอร์ต้องการผู้สนับสนุนเพื่อถอดรหัสข้อความจากสิ่งมีชีวิตทรงสติปัญญาในเกต',
      observer:
        'คลิปวิดีโอที่หลุดออกมาจากเกตเผยให้เห็นสิ่งมีชีวิตสวมเกราะโบราณที่สามารถสื่อสารด้วยภาษามนุษย์ สร้างแรงสั่นสะเทือนไปทั่วโลก',
      unaware:
        'รายการโทรทัศน์และโซเชียลมีเดียถกเถียงกันอย่างหนักว่าสิ่งมีชีวิตในเกตอาจมีอารยธรรมของตนเอง'
    },
    actors: ['RESEARCH_LEADER', 'HERO_CANDIDATE', 'POLITICAL_MEDIATOR'],
    locations: ['เขตวิจัยและอ่าวตะวันออก'],
    prerequisites: {
      minAgeYears: 21,
      requiredResolvedNodes: ['ms_hunter_a2_n4_red_gate_incident']
    },
    priority: 92,
    availableChoices: [
      {
        id: 'c_ms_hun_a3n2_establish_dialogue',
        text: 'ใช้คลื่นอีเธอร์สื่อสารและแลกเปลี่ยนข้อมูลกับทูตจากต่างมิติอย่างสันติ',
        difficulty: 45,
        primaryStat: 'sense',
        secondaryStat: 'int',
        shortTermPreview: 'ล่วงรู้ว่าโลกต่างมิติกำลังพังทลายและมีฝ่ายที่ต้องการอยู่ร่วมกันโดยสันติ',
        longTermPreview: 'ปลดล็อกเส้นทางฉากจบ "พันธสัญญาอยู่ร่วมกับอารยธรรมผู้ทรงภูมิจากรอยแยก"',
        successOutcome: {
          statChanges: { sense: 4, int: 4, fame: 15, mood: 8 },
          setFlags: ['ms_hunter_sentient_contact_peaceful'],
          worldChanges: { threatLevel: -10, stability: 6 },
          narrativeText:
            'คุณสามารถสื่อสารกับผู้แทนอารยธรรมรอยแยกได้สำเร็จ! พวกเขาเปิดเผยว่าฝูงมอนสเตอร์ที่คลุ้มคลั่งเกิดจากการบิดเบือนของ "ราชันรอยแยก" และพร้อมร่วมมือกับมนุษย์เพื่อหยุดยั้งหายนะ!'
        },
        failureOutcome: {
          statChanges: { stress: 8, hp: -12 },
          setFlags: ['ms_hunter_sentient_contact_hostile'],
          worldChanges: { threatLevel: 8 },
          narrativeText: 'ความเข้าใจผิดด้านสัญญาณคลื่นพลังทำให้เกิดการปะทะกันจนอีกฝ่ายถอนตัวกลับเข้าสู่รอยแยก'
        }
      },
      {
        id: 'c_ms_hun_a3n2_eliminate_entity',
        text: 'โจมตีและสังหารทันทีเพื่อไม่ให้เป็นภัยคุกคามต่อมนุษยชาติ!',
        difficulty: 48,
        primaryStat: 'str',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'ได้รับแกนเวทระดับสูง (220 เหรียญ) · ปิดโอกาสเจรจาข้ามมิติ',
        longTermPreview: 'มุ่งสู่เส้นทางทำลายล้างหรือปิดผนึกเกตด้วยกำลังทหาร',
        successOutcome: {
          statChanges: { money: 220, str: 4, fame: 12, hp: -14 },
          setFlags: ['ms_hunter_sentient_contact_hostile'],
          worldChanges: { threatLevel: 6, publicSafety: 4 },
          narrativeText: 'คุณสังหารแม่ทัพต่างมิติลงในการดวลเดือดและยึดแกนเวทโบราณกลับมาให้สมาคม!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_hun_a3n2_tense_encounter',
        label: 'การเผชิญหน้าครั้งแรกกับสิ่งมีชีวิตทรงสติปัญญาในเกตจบลงด้วยการคุมเชิง',
        weight: 60,
        narrativeSummary:
          'ทีมสำรวจของสมาคมพบสิ่งมีชีวิตทรงสติปัญญาภายในเกตระดับสูง ทั้งสองฝ่ายแลกเปลี่ยนสัญญาณเตือนก่อนที่เกตจะปิดตัวลง',
        worldChanges: { threatLevel: 4 },
        setFlags: ['ms_hunter_sentient_discovered'],
        historicalImpact: 'การค้นพบสิ่งมีชีวิตทรงสติปัญญาจากต่างมิติเป็นครั้งแรก'
      },
      {
        id: 'auto_hun_a3n2_researchers_decode_message',
        label: 'ทีมนักวิจัยถอดรหัสสัญญาณขอเจรจาจากผู้ลี้ภัยต่างมิติ',
        weight: 40,
        narrativeSummary:
          'นักวิจัยสามารถถอดรหัสสัญญาณจากสิ่งมีชีวิตทรงภูมิในเกตได้ว่ามีกลุ่มผู้ทรงภูมิที่ต้องการร่วมมือกับมนุษย์เพื่อหยุดการล่มสลายของมิติ',
        worldChanges: { threatLevel: -5, stability: 4 },
        setFlags: ['ms_hunter_sentient_contact_peaceful'],
        historicalImpact: 'การถอดรหัสข้อความสื่อสารข้ามมิติสำเร็จเป็นครั้งแรก'
      }
    ],
    consequences: {},
    nextNodes: ['ms_hunter_a3_n3_irregular_awakening_wave', 'ms_hunter_a3_n4_eclipse_conspiracy_climax'],
    fallbackNodes: ['ms_hunter_a3_n4_eclipse_conspiracy_climax'],
    historicalImpact: 'มนุษยชาติค้นพบว่าภายในเกตมีอารยธรรมและสิ่งมีชีวิตที่มีสติปัญญา'
  },
  {
    id: 'ms_hunter_a3_n3_irregular_awakening_wave',
    arcId: 'main_hunter_rift_era',
    actNumber: 3,
    chapterId: 'h_act3_ch3',
    worldId: 'hunter',
    title: 'คลื่นการตื่นพลังผิดปกติและการทดลองเร่งพลังมนุษย์',
    narrativeTemplates: {
      direct:
        'ความเข้มข้นของอีเธอร์ที่พุ่งสูงทำให้เกิดการตื่นพลังรูปแบบแปลกประหลาด ขณะที่องค์กรอีคลิปส์ลักลอบใช้สารกระตุ้นอีเธอร์สร้างฮันเตอร์คลั่งใน {cityName}! {playerName} ต้องเข้าจัดการกับวิกฤตนี้!',
      supporter:
        'โรงพยาบาลและศูนย์วิจัยสมาคมกำลังต้องการทุนสนับสนุนในการรักษาผู้ได้รับผลกระทบจากคลื่นอีเธอร์ผิดปกติ',
      observer:
        'มีรายงานเหตุผู้ตื่นพลังสูญเสียการควบคุมในหลายเขตของ {cityName} จนสมาคมต้องส่งหน่วยพิเศษเข้าควบคุม',
      unaware:
        'ทางการประกาศเตือนให้ประชาชนหลีกเลี่ยงการสัมผัสฝุ่นละอองเรืองแสงใกล้เขตเกต'
    },
    actors: ['ANTAGONIST', 'CRISIS_RESPONDER', 'RESEARCH_LEADER'],
    locations: ['เขตสลัมและตลาดมืดรอยแยก', 'เขตศูนย์กลางนีโอ-แบงค็อก'],
    prerequisites: {
      minAgeYears: 21,
      anyOfResolvedNodes: ['ms_hunter_a3_n1_anomalous_architecture', 'ms_hunter_a3_n2_sentient_gate_entities']
    },
    priority: 89,
    availableChoices: [
      {
        id: 'c_ms_hun_a3n3_raid_eclipse_lab',
        text: 'บุกทลายห้องทดลองลับของอีคลิปส์ซินดิเคทและยึดเครื่องเร่งความถี่เกต!',
        difficulty: 50,
        primaryStat: 'str',
        secondaryStat: 'sense',
        combatCheck: true,
        shortTermPreview: 'ตัดกำลังองค์กรร้าย · รับเงินรางวัล 220 เหรียญ',
        longTermPreview: 'ลดความรุนแรงของแผนวินาศกรรมเกตใน ACT 4 อย่างมาก',
        successOutcome: {
          statChanges: { money: 220, fame: 16, str: 3, sense: 3 },
          setFlags: ['ms_hunter_eclipse_lab_destroyed'],
          worldChanges: { threatLevel: -12, publicSafety: 10, stability: 6 },
          narrativeText:
            'คุณและหน่วยจู่โจมบุกทลายศูนย์ทดลองใต้ดินของอีคลิปส์สำเร็จ ยึดอุปกรณ์เหนี่ยวนำดันเจี้ยนเบรกได้ก่อนที่พวกมันจะนำไปติดตั้งครบทุกจุด!'
        },
        failureOutcome: {
          statChanges: { hp: -26, stress: 12 },
          worldChanges: { threatLevel: 10 },
          narrativeText: 'แกนนำอีคลิปส์จุดระเบิดทำลายฐานลับและหลบหนีไปพร้อมกับเครื่องเหนี่ยวนำความถี่เกตหลัก'
        }
      },
      {
        id: 'c_ms_hun_a3n3_develop_stabilizer_serum',
        text: 'ร่วมกับทีมแพทย์และนักวิจัยพัฒนาเซรุ่มปรับสมดุลอีเธอร์ช่วยผู้ประสบภัย (90 เหรียญ)',
        requirements: { minMoney: 90 },
        difficulty: 30,
        primaryStat: 'int',
        shortTermPreview: 'จ่าย 90 เหรียญ · ช่วยชีวิตผู้ตื่นพลังและพลเรือนจำนวนมาก',
        longTermPreview: 'เพิ่มขีดความสามารถในการฟื้นฟูของทีมฮันเตอร์ทั่วประเทศ',
        successOutcome: {
          statChanges: { money: -90, int: 4, fame: 14, mood: 8 },
          setFlags: ['ms_hunter_ether_stabilizer_developed'],
          worldChanges: { publicSafety: 8, stability: 7 },
          narrativeText: 'เซรุ่มปรับสมดุลอีเธอร์ที่คุณร่วมสนับสนุนช่วยรักษาผู้ได้รับพิษมานาได้หลายพันคน!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_hun_a3n3_irregular_wave',
        label: 'คลื่นอีเธอร์ความเข้มข้นสูงกระตุ้นการเปิดของเกตระดับสูงทั่วภูมิภาค',
        weight: 100,
        narrativeSummary:
          'ความเข้มข้นของอนุภาคอีเธอร์ในชั้นบรรยากาศพุ่งถึงจุดวิกฤต ขณะที่องค์กรอีคลิปส์เคลื่อนไหวเตรียมปลดล็อกรอยแยกหลัก',
        worldChanges: { gateActivity: 12, threatLevel: 10 },
        crisisDelta: { crisisProgressDelta: 18, transitionToState: 'CRITICAL' },
        historicalImpact: 'คลื่นความเข้มข้นอีเธอร์พุ่งสู่ระดับวิกฤตก่อนมหาภัยพิบัติรอยแยก'
      }
    ],
    consequences: {},
    nextNodes: ['ms_hunter_a3_n4_eclipse_conspiracy_climax'],
    fallbackNodes: ['ms_hunter_a3_n4_eclipse_conspiracy_climax'],
    historicalImpact: 'การปะทุของคลื่นอีเธอร์ผิดปกติและแผนการขององค์กรอีคลิปส์'
  },
  {
    id: 'ms_hunter_a3_n4_eclipse_conspiracy_climax',
    arcId: 'main_hunter_rift_era',
    actNumber: 3,
    chapterId: 'h_act3_ch4',
    worldId: 'hunter',
    title: 'สัญญาณเตือนภัยสีดำ: การเปิดพร้อมกันของรอยแยกระดับ S',
    narrativeTemplates: {
      direct:
        'ระบบเรดาร์ของสมาคมฮันเตอร์ตรวจพบคลื่นความถี่ระดับ S หลายจุดกำลังก่อตัวเหนือมหานครพร้อมกัน! ผู้นำสมาคมและหัวหน้ากิลด์ทั้ง 5 เปิดประชุมฉุกเฉิน {playerName} มีโอกาสเสนอแผนป้องกันหรือลงมือสกัดกั้นตั้งแต่ต้นทาง!',
      supporter:
        'มหานครกำลังเข้าสู่ภาวะฉุกเฉินสูงสุด ทุกภาคส่วนทั้งธุรกิจ นักวิจัย และพลเรือนกำลังระดมทรัพยากรเตรียมรับมือมหาวิกฤต',
      observer:
        'ประกาศเตือนภัยระดับสูงสุดดังขึ้นทุกช่องสถานีใน {cityName} เมื่อท้องฟ้าเริ่มปรากฏวงแหวนรอยแยกขนาดยักษ์',
      unaware:
        'ทางการประกาศปิดการจราจรใจกลางเมืองและเปิดระบบหลุมหลบภัยใต้ดินทุกแห่ง'
    },
    actors: ['GUILD_LEADER', 'HERO_CANDIDATE', 'RESEARCH_LEADER', 'POLITICAL_MEDIATOR'],
    locations: ['เขตศูนย์กลางนีโอ-แบงค็อก'],
    prerequisites: {
      minAgeYears: 22,
      anyOfResolvedNodes: [
        'ms_hunter_a3_n1_anomalous_architecture',
        'ms_hunter_a3_n2_sentient_gate_entities',
        'ms_hunter_a3_n3_irregular_awakening_wave'
      ]
    },
    priority: 96,
    availableChoices: [
      {
        id: 'c_ms_hun_a3n4_early_grid_activation',
        text: 'เดินเครื่องโครงข่ายเสาควบคุมความถี่อีเธอร์สกัดกั้นการเปิดของเกตระดับ S ตั้งแต่ต้นทาง!',
        requirements: {
          requiredFlags: ['ms_hunter_frequency_grid_blueprint', 'ms_hunter_eclipse_lab_destroyed']
        },
        difficulty: 45,
        primaryStat: 'int',
        secondaryStat: 'mana',
        shortTermPreview: 'ใช้พิมพ์เขียวโครงข่ายความถี่และการทำลายฐานอีคลิปส์หยุดวิกฤตก่อนเกตระดับ S ปะทุ!',
        longTermPreview: 'บรรลุฉากจบ "มนุษยชาติควบคุมโครงข่ายเกตได้อย่างสมบูรณ์" โดยไม่ต้องเกิดการสูญเสียระดับประเทศ!',
        successOutcome: {
          statChanges: { fame: 30, int: 6, mana: 5, money: 350, mood: 20 },
          setFlags: ['ms_hunter_early_crisis_resolved', 'ending_hunter_gate_control'],
          worldChanges: { threatLevel: -35, stability: 25, publicSafety: 25, economy: 18 },
          narrativeText:
            'โครงข่ายเสาควบคุมความถี่อีเธอร์ทำงานสอดประสานกันทั่วมหานคร! วงแหวนเกตระดับ S ที่กำลังก่อตัวถูกสลายคลื่นความถี่ลงอย่างสมบูรณ์ก่อนที่จะเกิดดันเจี้ยนเบรก!'
        }
      },
      {
        id: 'c_ms_hun_a3n4_unite_guilds_defense',
        text: 'ประสานงานให้กิลด์ใหญ่ทั้งหมดและสมาคมตั้งกองบัญชาการร่วมรับมือศึกใหญ่',
        difficulty: 36,
        primaryStat: 'fame',
        secondaryStat: 'int',
        shortTermPreview: 'รวมพลังกิลด์ฮันเตอร์ · เตรียมพร้อมเข้าสู่สมรภูมิ ACT 4',
        longTermPreview: 'เพิ่มโอกาสชนะวิกฤตเกตระดับ S ใน ACT 4',
        successOutcome: {
          statChanges: { fame: 15, int: 3, mood: 8 },
          setFlags: ['ms_hunter_joint_command_formed', 'ms_hunter_act4_unlocked'],
          worldChanges: { stability: 8, warTension: -10, publicSafety: 6 },
          narrativeText:
            'ทุกกิลด์ยอมวางความขัดแย้งทางธุรกิจและรวมศูนย์กำลังรบเข้ากับกองบัญชาการร่วมเพื่อปกป้องมหานคร!'
        },
        failureOutcome: {
          statChanges: { stress: 8 },
          setFlags: ['ms_hunter_command_divided', 'ms_hunter_act4_unlocked'],
          worldChanges: { stability: -8, warTension: 10 },
          narrativeText: 'บางกิลด์เลือกถอนกำลังไปปกป้องทรัพย์สินของตนเอง ทำให้แนวป้องกันมหานครเกิดช่องโหว่'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_hun_a3n4_early_containment_by_research',
        label: 'ศูนย์วิจัยและสมาคมเดินเครื่องเสาปรับความถี่หยุดยั้งมหาวิกฤตตั้งแต่ระยะเริ่มต้น',
        condition: {
          minResponseProgress: 75,
          maxThreatLevel: 25
        },
        weight: 20,
        narrativeSummary:
          'ด้วยความก้าวหน้าทางเทคโนโลยีคลื่นอีเธอร์และการสกัดกั้นองค์กรอีคลิปส์ได้ทันเวลา สมาคมฮันเตอร์สามารถสลายการก่อตัวของเกตระดับ S ได้ก่อนเกิดมหาภัยพิบัติ',
        worldChanges: { threatLevel: -25, stability: 20, publicSafety: 20 },
        setFlags: ['ms_hunter_early_crisis_resolved'],
        crisisDelta: { responseProgressDelta: 35, transitionToState: 'RESOLVED' },
        endingId: 'ending_hunter_gate_control',
        historicalImpact: 'การสกัดกั้นมหาวิกฤตเกตระดับ S ตั้งแต่ระยะเริ่มต้นด้วยโครงข่ายความถี่อีเธอร์'
      },
      {
        id: 'auto_hun_a3n4_s_gates_open',
        label: 'เกตระดับ S หลายแห่งเปิดออกพร้อมกันเหนือมหานครนีโอ-แบงค็อก',
        weight: 80,
        narrativeSummary:
          'ท้องฟ้าเหนือมหานครนีโอ-แบงค็อกและอ่าวไทยถูกฉีกออกด้วยเกตระดับ S หลายแห่งพร้อมกัน เปิดฉากมหาวิกฤตการณ์ระดับโลก',
        worldChanges: { threatLevel: 18, gateActivity: 20, stability: -10 },
        setFlags: ['ms_hunter_act4_unlocked'],
        crisisDelta: { crisisProgressDelta: 20, transitionToState: 'CRITICAL' },
        historicalImpact: 'การเปิดออกพร้อมกันของเกตระดับ S นำโลกเข้าสู่ ACT 4 — The World Crisis'
      }
    ],
    consequences: {
      advanceActTo: 4,
      setFlags: ['ms_hunter_act4_unlocked']
    },
    nextNodes: [
      'ms_hunter_a4_n1_mega_dungeon_break',
      'ms_hunter_a4_n2_association_and_guild_schism',
      'ms_hunter_a4_n3_abyssal_nexus_raid'
    ],
    fallbackNodes: ['ms_hunter_a4_n1_mega_dungeon_break'],
    historicalImpact: 'รอยแยกระดับ S เปิดออกพร้อมกัน มนุษยชาติเข้าสู่ ACT 4 — The World Crisis'
  },

  // =====================================================
  // ACT 4 — THE WORLD CRISIS (Nodes 13 - 15)
  // =====================================================
  {
    id: 'ms_hunter_a4_n1_mega_dungeon_break',
    arcId: 'main_hunter_rift_era',
    actNumber: 4,
    chapterId: 'h_act4_ch1',
    worldId: 'hunter',
    title: 'มหาวิกฤตดันเจี้ยนเบรกและการป้องกันมหานคร',
    narrativeTemplates: {
      direct:
        'เกตระดับสูงเกิดดันเจี้ยนเบรกกลาง {cityName}! ฝูงมอนสเตอร์ระดับภัยพิบัติทะลักเข้าสู่เขตเมือง {playerName} ต้องเลือกว่าจะเข้าร่วมแนวหน้าปะทะบอส ปกป้องครอบครัวและช่วยอพยพพลเรือน หรือสนับสนุนหน่วยกู้ภัย!',
      supporter:
        'หน่วยกู้ภัยและโรงพยาบาลสนามต้องการเสบียง ยา และการสนับสนุนด้านโลจิสติกส์อย่างเร่งด่วนเพื่อรับมือดันเจี้ยนเบรก',
      observer:
        'เสียงระเบิดและแสงพลังอีเธอร์สว่างวาบทั่วท้องฟ้า {cityName} ขณะที่ทีมฮันเตอร์เข้าปะทะกับฝูงมอนสเตอร์จากดันเจี้ยนเบรก',
      unaware:
        'ประชาชนในหลุมหลบภัยใต้ดินต่างเฝ้าติดตามประกาศสถานการณ์จากสมาคมฮันเตอร์ด้วยความหวัง'
    },
    actors: ['CRISIS_RESPONDER', 'HERO_CANDIDATE', 'GUILD_LEADER'],
    locations: ['เขตศูนย์กลางนีโอ-แบงค็อก', 'นิคมอุตสาหกรรมอ่าวไทย'],
    prerequisites: {
      minAgeYears: 23,
      requiredResolvedNodes: ['ms_hunter_a3_n4_eclipse_conspiracy_climax'],
      forbiddenFlags: ['ms_hunter_early_crisis_resolved']
    },
    priority: 95,
    availableChoices: [
      {
        id: 'c_ms_hun_a4n1_join_strike_team',
        text: 'เข้าร่วมทีมฮันเตอร์แนวหน้าเข้าสกัดกั้นฝูงบอสดันเจี้ยนเบรก!',
        difficulty: 54,
        primaryStat: 'str',
        secondaryStat: 'mana',
        combatCheck: true,
        shortTermPreview: 'ศึกหนักเสี่ยงชีวิต · รับเงินรางวัลฉุกเฉิน 320 เหรียญและเกียรติยศสูงสุด',
        longTermPreview: 'ปกป้องเขตเมืองหลักไม่ให้ถูกทำลาย',
        successOutcome: {
          statChanges: { money: 320, fame: 24, str: 4, mana: 3, hp: -18 },
          setFlags: ['ms_hunter_metro_defended'],
          worldChanges: { threatLevel: -15, publicSafety: 12, stability: 10 },
          narrativeText:
            'คุณยืนหยัดเคียงข้างทีมฮันเตอร์แนวหน้าและสังหารมอนสเตอร์ระดับหัวหน้าฝูงลงได้สำเร็จ ช่วยรักษาแนวป้องกันใจกลางมหานครไว้ได้!'
        },
        failureOutcome: {
          statChanges: { hp: -35, stress: 16, fame: 8 },
          setFlags: ['ms_hunter_outer_district_lost'],
          worldChanges: { threatLevel: 12, stability: -12, economy: -10 },
          narrativeText:
            'คลื่นมอนสเตอร์รุนแรงจนทีมแนวหน้าต้องถอยร่นลงมาตั้งแนวป้องกันที่เขตรอบใน คุณได้รับบาดเจ็บสาหัสจากการคุ้มกันการถอนกำลัง'
        }
      },
      {
        id: 'c_ms_hun_a4n1_protect_family_and_evacuate',
        text: 'ปกป้องครอบครัวและช่วยหน่วยกู้ภัยอพยพพลเรือนเข้าสู่หลุมหลบภัยนิรภัย',
        difficulty: 25,
        primaryStat: 'vit',
        secondaryStat: 'sense',
        shortTermPreview: 'ครอบครัวปลอดภัย · ช่วยชีวิตพลเรือนจำนวนมาก',
        longTermPreview: 'รักษาความสูญเสียของภาคพลเรือนให้อยู่ในระดับต่ำที่สุด',
        successOutcome: {
          statChanges: { fame: 12, vit: 3, mood: 8 },
          setFlags: ['ms_hunter_civilians_evacuated'],
          worldChanges: { publicSafety: 8, stability: 5 },
          narrativeText:
            'คุณคุ้มครองครอบครัวและช่วยเจ้าหน้าที่นำขบวนพลเรือนหลายร้อยคนเข้าสู่ศูนย์หลบภัยใต้ดินได้อย่างปลอดภัยทุกคน!'
        }
      },
      {
        id: 'c_ms_hun_a4n1_fund_rescue_command',
        text: 'บริจาคทุนและทรัพยากรสนับสนุนหน่วยกู้ภัยและโดรนส่งเวชภัณฑ์ (160 เหรียญ)',
        requirements: { minMoney: 160 },
        difficulty: 0,
        shortTermPreview: 'จ่าย 160 เหรียญ · หน่วยกู้ภัยและทีมฮันเตอร์ได้รับเวชภัณฑ์ทันเวลา',
        longTermPreview: 'เพิ่มอัตราการรอดชีวิตของฮันเตอร์แนวหน้า',
        successOutcome: {
          statChanges: { money: -160, fame: 16, int: 3 },
          setFlags: ['ms_hunter_rescue_funded'],
          worldChanges: { publicSafety: 9, stability: 6 },
          narrativeText: 'ฝูงโดรนส่งเวชภัณฑ์ที่คุณสนับสนุนช่วยต่อลมหายใจให้ทีมฮันเตอร์แนวหน้าในสมรภูมิ!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_hun_a4n1_guilds_hold_metro',
        label: 'กิลด์หลักและสมาคมฮันเตอร์ตรึงแนวป้องกันใจกลางมหานครไว้ได้',
        condition: { minFactionPower: 65 },
        weight: 55,
        narrativeSummary:
          'กิลด์ฮันเตอร์ชั้นนำระดมยอดฝีมือเข้าสกัดกั้นคลื่นดันเจี้ยนเบรก แม้เขตชานเมืองจะได้รับความเสียหายแต่ใจกลางมหานครยังคงปลอดภัย',
        worldChanges: { threatLevel: -8, stability: 4 },
        setFlags: ['ms_hunter_metro_defended'],
        crisisDelta: { responseProgressDelta: 22, transitionToState: 'RESOLVING' },
        historicalImpact: 'การป้องกันมหานครนีโอ-แบงค็อกจากการปะทุของดันเจี้ยนเบรก'
      },
      {
        id: 'auto_hun_a4n1_district_overrun',
        label: 'ดันเจี้ยนเบรกทำลายเขตรอบนอกและทำให้กิลด์ใหญ่แห่งหนึ่งล่มสลาย',
        weight: 45,
        narrativeSummary:
          'ความรุนแรงของดันเจี้ยนเบรกระดับ S ทำให้หนึ่งในกิลด์แนวหน้าสูญเสียกำลังหลักและล่มสลายลง ทางการต้องประกาศตั้งกำแพงกั้นเขตอันตราย',
        worldChanges: { threatLevel: 12, stability: -12, economy: -12, publicSafety: -10 },
        setFlags: ['ms_hunter_outer_district_lost'],
        weakenFactionType: 'guild',
        crisisDelta: { crisisProgressDelta: 22 },
        historicalImpact: 'การล่มสลายของกิลด์แนวหน้าและการสูญเสียเขตรอบนอกในวิกฤตดันเจี้ยนเบรก'
      }
    ],
    consequences: {},
    nextNodes: [
      'ms_hunter_a4_n2_association_and_guild_schism',
      'ms_hunter_a4_n3_abyssal_nexus_raid'
    ],
    fallbackNodes: ['ms_hunter_a4_n3_abyssal_nexus_raid'],
    historicalImpact: 'มหาวิกฤตดันเจี้ยนเบรกทดสอบขีดจำกัดของมนุษยชาติ'
  },
  {
    id: 'ms_hunter_a4_n2_association_and_guild_schism',
    arcId: 'main_hunter_rift_era',
    actNumber: 4,
    chapterId: 'h_act4_ch2',
    worldId: 'hunter',
    title: 'รอยร้าวในสมาคมฮันเตอร์และทางเลือกระหว่างกำแพงเหล็กหรือการรุกกลับ',
    narrativeTemplates: {
      direct:
        'ความเสียหายจากวิกฤตเกตทำให้สมาคมฮันเตอร์และสภากิลด์แตกออกเป็นหลายขั้ว! ฝ่ายหนึ่งต้องการยึดอำนาจรัฐตั้งสภาฮันเตอร์ อีกฝ่ายต้องการสร้างกำแพงแบ่งเขตปลอดภัย ขณะที่ทีมวิจัยเสนอแผนบุกแกนกลางรอยแยก {playerName} ต้องร่วมตัดสินทิศทาง!',
      supporter:
        'การเมืองภายในสมาคมฮันเตอร์กำลังถึงจุดเปลี่ยน คุณสามารถใช้ชื่อเสียงหรือทุนทรัพย์หนุนฝ่ายที่คุณเห็นด้วยได้',
      observer:
        'เกิดการโต้เถียงอย่างรุนแรงในรัฐสภาและสมาคมฮันเตอร์เรื่องการประกาศกฎอัยการศึกฮันเตอร์และการแบ่งเขตเมือง',
      unaware:
        'มีการก่อสร้างแนวกำแพงคอนกรีตเสริมเหล็กขนาดใหญ่ตามแนวรอยต่อของเขตเมือง'
    },
    actors: ['POLITICAL_MEDIATOR', 'GUILD_LEADER', 'RESEARCH_LEADER'],
    locations: ['เขตศูนย์กลางนีโอ-แบงค็อก'],
    prerequisites: {
      minAgeYears: 24,
      requiredResolvedNodes: ['ms_hunter_a4_n1_mega_dungeon_break'],
      forbiddenFlags: ['ms_hunter_early_crisis_resolved']
    },
    priority: 91,
    availableChoices: [
      {
        id: 'c_ms_hun_a4n2_preserve_democratic_alliance',
        text: 'ประสานความร่วมมือระหว่างรัฐบาลพลเรือน สมาคม และกิลด์เพื่อรักษาเอกภาพ',
        difficulty: 42,
        primaryStat: 'int',
        secondaryStat: 'fame',
        shortTermPreview: 'ป้องกันการแตกแยกของสมาคมฮันเตอร์',
        longTermPreview: 'รักษาโอกาสบรรลุฉากจบการควบคุมเกตหรือการอยู่ร่วมกันอย่างสมดุล',
        successOutcome: {
          statChanges: { fame: 16, int: 4, mood: 6 },
          setFlags: ['ms_hunter_association_united'],
          worldChanges: { stability: 10, warTension: -10 },
          narrativeText:
            'คุณช่วยประสานรอยร้าวระหว่างผู้นำกิลด์และรัฐบาลพลเรือน ทำให้กองบัญชาการร่วมยังคงทำงานเป็นหนึ่งเดียว!'
        },
        failureOutcome: {
          statChanges: { stress: 10 },
          setFlags: ['ms_hunter_council_takeover_path'],
          worldChanges: { warTension: 10, stability: -6 },
          narrativeText: 'สภากิลด์ใหญ่ปฏิเสธคำสั่งรัฐบาลพลเรือนและเริ่มใช้อำนาจปกครองตนเองในเขตยุทธศาสตร์'
        }
      },
      {
        id: 'c_ms_hun_a4n2_back_hunter_council',
        text: 'สนับสนุนให้สภากิลด์ฮันเตอร์เข้ารวบอำนาจบริหารความมั่นคงสูงสุดของประเทศ',
        difficulty: 0,
        shortTermPreview: 'สภาฮันเตอร์กุมอำนาจเด็ดขาด · รับทุน 180 เหรียญ',
        longTermPreview: 'ผลักดันโลกสู่ฉากจบ "สภากิลด์ฮันเตอร์ก้าวขึ้นเป็นอำนาจปกครองสูงสุด"',
        successOutcome: {
          statChanges: { money: 180, fame: 12 },
          setFlags: ['ms_hunter_council_takeover_path'],
          worldChanges: { stability: 4, warTension: 12, publicSafety: 6 },
          narrativeText: 'สภากิลด์ฮันเตอร์ประกาศเข้าควบคุมการบริหารสถานการณ์ฉุกเฉินเหนือรัฐบาลพลเรือน!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_hun_a4n2_council_gains_power',
        label: 'สภากิลด์ฮันเตอร์เข้ากุมอำนาจตัดสินใจด้านความมั่นคง',
        weight: 50,
        narrativeSummary:
          'ท่ามกลางภาวะวิกฤต สภากิลด์ฮันเตอร์ได้รับอำนาจพิเศษในการบริหารจัดการเขตเมืองและทรัพยากรความมั่นคง',
        worldChanges: { politicalTension: 10, publicSafety: 4 },
        setFlags: ['ms_hunter_council_takeover_path'],
        historicalImpact: 'การถ่ายโอนอำนาจความมั่นคงเข้าสู่สภากิลด์ฮันเตอร์'
      },
      {
        id: 'auto_hun_a4n2_association_holds_unity',
        label: 'สมาคมฮันเตอร์และรัฐบาลพลเรือนประคองแนวร่วมรับมือวิกฤต',
        weight: 50,
        narrativeSummary:
          'ผู้นำสมาคมฮันเตอร์และตัวแทนรัฐบาลบรรลุข้อตกลงรักษาระบบบังคับบัญชาร่วมเพื่อเตรียมปฏิบัติการขั้นสุดท้าย',
        worldChanges: { stability: 6, warTension: -6 },
        setFlags: ['ms_hunter_association_united'],
        historicalImpact: 'การรักษาเอกภาพของสมาคมฮันเตอร์และรัฐบาลพลเรือนในยามวิกฤต'
      }
    ],
    consequences: {},
    nextNodes: ['ms_hunter_a4_n3_abyssal_nexus_raid'],
    fallbackNodes: ['ms_hunter_a4_n3_abyssal_nexus_raid'],
    historicalImpact: 'การตัดสินใจทางการเมืองเรื่องโครงสร้างอำนาจของสังคมยุคเกต'
  },
  {
    id: 'ms_hunter_a4_n3_abyssal_nexus_raid',
    arcId: 'main_hunter_rift_era',
    actNumber: 4,
    chapterId: 'h_act4_ch3',
    worldId: 'hunter',
    title: 'ปฏิบัติการชี้ชะตา ณ แกนกลางรอยแยกต้นกำเนิด (The Origin Rift)',
    narrativeTemplates: {
      direct:
        'รอยแยกต้นกำเนิดขนาดมหึมาปรากฏขึ้นเหนืออ่าวไทย! มนุษยชาติต้องตัดสินใจครั้งสุดท้ายว่าจะบุกทำลายแกนแม่ข่ายเพื่อปิดเกตทั้งหมด เดินเครื่องโครงข่ายควบคุมความถี่ หรือทำพันธสัญญาสันติภาพข้ามมิติ! {playerName} อยู่ในจุดศูนย์กลางของการตัดสินใจครั้งนี้!',
      supporter:
        'ปฏิบัติการขั้นสุดท้ายที่รอยแยกต้นกำเนิดกำลังเริ่มต้นขึ้น ทรัพยากรและผลงานที่คุณสั่งสมมาตลอดชีวิตกำลังหนุนหลังทีมปฏิบัติการ!',
      observer:
        'ประชาชนทั่วประเทศเฝ้ามองท้องฟ้าเหนืออ่าวไทยขณะที่ปฏิบัติการตัดสินชะตาของมนุษยชาติกับรอยแยกต้นกำเนิดเริ่มต้นขึ้น',
      unaware:
        'คลื่นแสงอีเธอร์สว่างไสวเหนือขอบฟ้าทางทิศใต้ในค่ำคืนที่จะเปลี่ยนประวัติศาสตร์โลกไปตลอดกาล'
    },
    actors: ['HERO_CANDIDATE', 'RESEARCH_LEADER', 'GUILD_LEADER', 'ANTAGONIST'],
    locations: ['เขตวิจัยและอ่าวตะวันออก', 'เขตศูนย์กลางนีโอ-แบงค็อก'],
    prerequisites: {
      minAgeYears: 24,
      anyOfResolvedNodes: [
        'ms_hunter_a4_n1_mega_dungeon_break',
        'ms_hunter_a4_n2_association_and_guild_schism'
      ],
      forbiddenFlags: ['ms_hunter_early_crisis_resolved']
    },
    priority: 98,
    availableChoices: [
      {
        id: 'c_ms_hun_a4n3_destroy_origin_core',
        text: 'บุกทะลวงเข้าทำลายแกนแม่ข่ายต่างมิติเพื่อปิดผนึกเกตส่วนใหญ่บนโลก!',
        difficulty: 56,
        primaryStat: 'str',
        secondaryStat: 'mana',
        combatCheck: true,
        shortTermPreview: 'ศึกดวลบอสต้นกำเนิดระดับตำนาน · รับเกียรติยศสูงสุด',
        longTermPreview: 'นำโลกเข้าสู่ ACT 5 ด้วยฉากจบ "การปิดผนึกรอยแยกมิติหลักอย่างถาวร"',
        successOutcome: {
          statChanges: { fame: 35, money: 450, str: 5, mana: 5, hp: -20 },
          setFlags: ['ms_hunter_climax_core_destroyed', 'ms_hunter_act5_unlocked'],
          worldChanges: { threatLevel: -38, gateActivity: -35, publicSafety: 25, stability: 20 },
          narrativeText:
            'การโจมตีครั้งสุดท้ายของคุณทะลวงแกนแม่ข่ายรอยแยกต้นกำเนิดจนแตกสลาย! รอยแยกสีเลือดบนท้องฟ้าค่อยๆ ปิดตัวลงท่ามกลางเสียงโห่ร้องยินดีของคนทั้งโลก!'
        },
        failureOutcome: {
          statChanges: { hp: -38, stress: 18, fame: 10 },
          setFlags: ['ms_hunter_climax_partial_containment', 'ms_hunter_act5_unlocked'],
          worldChanges: { threatLevel: 10, stability: -10 },
          narrativeText:
            'แกนแม่ข่ายระเบิดคลื่นพลังผลักทีมจู่โจมออกมา มนุษยชาติไม่สามารถปิดรอยแยกต้นกำเนิดได้ทั้งหมดและต้องถอยมาสร้างแนวกำแพงกั้นเขตปลอดภัย'
        }
      },
      {
        id: 'c_ms_hun_a4n3_deploy_control_network',
        text: 'ติดตั้งเสาควบคุมความถี่เข้ากับแกนกลางรอยแยกเพื่อเปลี่ยนเกตเป็นพลังงานที่ควบคุมได้!',
        difficulty: 50,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'ใช้เทคโนโลยีและสติปัญญาควบคุมรอยแยกโดยไม่ทำลายแหล่งพลังงาน',
        longTermPreview: 'นำโลกสู่ฉากจบ "มนุษยชาติควบคุมโครงข่ายเกตได้อย่างสมบูรณ์" หรือ "เกตกลายเป็นส่วนหนึ่งของสังคมถาวร"',
        successOutcome: {
          statChanges: { fame: 28, int: 6, money: 400 },
          setFlags: ['ms_hunter_climax_grid_locked', 'ms_hunter_act5_unlocked'],
          worldChanges: { threatLevel: -30, economy: 22, stability: 22, publicSafety: 20 },
          narrativeText:
            'โครงข่ายควบคุมความถี่ล็อกเข้ากับแกนรอยแยกต้นกำเนิดได้สำเร็จ! นับจากนี้มนุษยชาติสามารถคาดการณ์และควบคุมการเปิดของเกตได้อย่างสมบูรณ์!'
        },
        failureOutcome: {
          statChanges: { stress: 12, int: 2 },
          setFlags: ['ms_hunter_climax_permanent_gates', 'ms_hunter_act5_unlocked'],
          worldChanges: { threatLevel: -12, economy: 12 },
          narrativeText: 'เสาควบคุมช่วยลดความรุนแรงของเกตระดับ S ลงได้ แม้เกตทั่วไปจะยังคงเปิดออกตามวัฏจักรธรรมชาติต่อไป'
        }
      },
      {
        id: 'c_ms_hun_a4n3_dimensional_accord',
        text: 'ร่วมมือกับผู้ทรงภูมิจากต่างมิติโค่นราชันรอยแยกและลงนามพันธสัญญาอยู่ร่วมกัน!',
        requirements: {
          requiredFlags: ['ms_hunter_sentient_contact_peaceful']
        },
        difficulty: 46,
        primaryStat: 'sense',
        secondaryStat: 'mana',
        shortTermPreview: 'สร้างพันธมิตรข้ามมิติครั้งแรกในประวัติศาสตร์',
        longTermPreview: 'นำโลกเข้าสู่ฉากจบ "พันธสัญญาอยู่ร่วมกับอารยธรรมผู้ทรงภูมิจากรอยแยก"',
        successOutcome: {
          statChanges: { fame: 32, sense: 5, mana: 5, mood: 18 },
          setFlags: ['ms_hunter_climax_coexistence', 'ms_hunter_act5_unlocked'],
          worldChanges: { threatLevel: -35, stability: 24, economy: 22, warTension: -25 },
          narrativeText:
            'กองกำลังมนุษย์และพันธมิตรผู้ทรงภูมิต่างมิติร่วมกันสยบคลื่นความคลุ้มคลั่งของรอยแยก และเปิดประตูสู่การแลกเปลี่ยนอารยธรรมอย่างสันติ!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_hun_a4n3_strike_team_seals_rift',
        label: 'ทีมฮันเตอร์ระดับชาติและสมาคมปิดผนึกรอยแยกต้นกำเนิดสำเร็จ',
        condition: { minHeroPower: 70 },
        weight: 40,
        narrativeSummary:
          'ตัวแทนฮันเตอร์แนวหน้าและกิลด์หลักบุกเข้าทำลายแกนแม่ข่ายในรอยแยกต้นกำเนิด ทำให้เกตส่วนใหญ่ทั่วโลกค่อยๆ สลายตัวลง',
        worldChanges: { threatLevel: -30, publicSafety: 20, stability: 18 },
        setFlags: ['ms_hunter_climax_core_destroyed', 'ms_hunter_act5_unlocked'],
        crisisDelta: { responseProgressDelta: 40, transitionToState: 'RESOLVED' },
        historicalImpact: 'ชัยชนะของทีมฮันเตอร์ผสมในการทำลายแกนรอยแยกต้นกำเนิด'
      },
      {
        id: 'auto_hun_a4n3_research_stabilizes_cycle',
        label: 'ศูนย์วิจัยและกิลด์ติดตั้งระบบควบคุมวัฏจักรเกตสำเร็จ',
        condition: { minFactionPower: 60 },
        weight: 35,
        narrativeSummary:
          'ทีมวิจัยและกิลด์ใหญ่สามารถติดตั้งระบบลดทอนความผันผวนของรอยแยกต้นกำเนิด ทำให้เกตระดับมหันตภัยสงบลงและกลายเป็นระบบทรัพยากรที่จัดการได้',
        worldChanges: { threatLevel: -20, economy: 18, stability: 15 },
        setFlags: ['ms_hunter_climax_permanent_gates', 'ms_hunter_act5_unlocked'],
        crisisDelta: { responseProgressDelta: 35, transitionToState: 'RESOLVED' },
        historicalImpact: 'การควบคุมวัฏจักรของรอยแยกต้นกำเนิดด้วยเทคโนโลยีคลื่นความถี่'
      },
      {
        id: 'auto_hun_a4n3_defensive_wall_containment',
        label: 'ทีมจู่โจมสูญเสียผู้นำและต้องถอยร่นมาสร้างแนวกำแพงกั้นเขตรอยแยก',
        weight: 15,
        narrativeSummary:
          'การบุกรอยแยกต้นกำเนิดประสบความสูญเสียอย่างหนักจนตัวแทนฮันเตอร์แนวหน้าพลีชีพ ทางการต้องเปลี่ยนแผนมาสร้างกำแพงยักษ์แบ่งเขตปลอดภัยและเขตอันตราย',
        worldChanges: { stability: -10, threatLevel: 12 },
        setFlags: ['ms_hunter_climax_partial_containment', 'ms_hunter_act5_unlocked'],
        killRoleActor: 'HERO_CANDIDATE',
        historicalImpact: 'การพลีชีพของทีมจู่โจมรอยแยกและการก่อสร้างแนวกำแพงแบ่งเขตแดน'
      },
      {
        id: 'auto_hun_a4n3_rift_cataclysm',
        label: 'ความแตกแยกของกิลด์ทำให้ปฏิบัติการล้มเหลวและรอยแยกขยายตัวถาวร',
        weight: 10,
        narrativeSummary:
          'ความขัดแย้งและการขาดกำลังหนุนทำให้ปฏิบัติการที่รอยแยกต้นกำเนิดล้มเหลว คลื่นดันเจี้ยนเบรกขยายตัวปกคลุมพื้นที่ชายฝั่งอย่างถาวร',
        worldChanges: { threatLevel: 28, stability: -24, economy: -20 },
        setFlags: ['ms_hunter_climax_cataclysm', 'ms_hunter_act5_unlocked'],
        crisisDelta: { crisisProgressDelta: 40, transitionToState: 'FAILED' },
        historicalImpact: 'ความล้มเหลวของปฏิบัติการรอยแยกต้นกำเนิดและการสูญเสียพื้นที่ชายฝั่ง'
      }
    ],
    consequences: {
      advanceActTo: 5,
      setFlags: ['ms_hunter_act5_unlocked']
    },
    nextNodes: [
      'ms_hunter_a5_n1_controlled_or_sealed_future',
      'ms_hunter_a5_n2_hunter_society_or_coexistence',
      'ms_hunter_a5_n3_divided_world_or_fallout'
    ],
    fallbackNodes: ['ms_hunter_a5_n1_controlled_or_sealed_future'],
    historicalImpact: 'ปฏิบัติการชี้ชะตาที่รอยแยกต้นกำเนิดสิ้นสุดลง ก้าวเข้าสู่ ACT 5'
  },

  // =====================================================
  // ACT 5 — THE FUTURE OF HUMANITY (Nodes 16 - 18)
  // =====================================================
  {
    id: 'ms_hunter_a5_n1_controlled_or_sealed_future',
    arcId: 'main_hunter_rift_era',
    actNumber: 5,
    chapterId: 'h_act5_ch1',
    worldId: 'hunter',
    title: 'รุ่งอรุณของโลกที่อยู่เหนือวิกฤตรอยแยก',
    narrativeTemplates: {
      direct:
        'หลังวิกฤตรอยแยกต้นกำเนิดคลี่คลายลง สมาคมฮันเตอร์และรัฐบาลเปิดประชุมกำหนดยุทธศาสตร์อนาคตของประเทศใน {cityName} {playerName} ได้รับเชิญให้ร่วมกำหนดทิศทางของโลกยุคหลังวิกฤต!',
      supporter:
        'ผลงานและการสนับสนุนของคุณมีส่วนสำคัญในการสร้างรากฐานให้แก่สังคมยุคใหม่หลังวิกฤตเกต',
      observer:
        'ชาวเมืองใน {cityName} ออกมาเฉลิมฉลองการสิ้นสุดของภาวะฉุกเฉินระดับชาติ',
      unaware:
        'ชีวิตประจำวันในมหานครกลับคืนสู่ความปกติสุขและปลอดภัยอีกครั้ง'
    },
    actors: ['RESEARCH_LEADER', 'HERO_CANDIDATE', 'POLITICAL_MEDIATOR'],
    locations: ['เขตศูนย์กลางนีโอ-แบงค็อก'],
    prerequisites: {
      minAgeYears: 25,
      requiredResolvedNodes: ['ms_hunter_a4_n3_abyssal_nexus_raid'],
      forbiddenFlags: ['ms_hunter_climax_cataclysm', 'ms_hunter_climax_partial_containment']
    },
    priority: 97,
    availableChoices: [
      {
        id: 'c_ms_hun_a5n1_finalize_gate_control_grid',
        text: 'ประกาศใช้โครงข่ายควบคุมเกตระดับชาติเพื่อนำพลังงานอีเธอร์มาพัฒนาสังคมอย่างปลอดภัย',
        difficulty: 0,
        shortTermPreview: 'โลกปลอดภัยและมั่งคั่งด้วยพลังงานสะอาดจากอีเธอร์',
        longTermPreview: 'บรรลุฉากจบหลัก "มนุษยชาติควบคุมโครงข่ายเกตได้อย่างสมบูรณ์"',
        successOutcome: {
          statChanges: { fame: 22, money: 300, int: 4, mood: 15, stress: 8 },
          setFlags: ['ending_hunter_gate_control', 'main_story_ended'],
          worldChanges: { stability: 24, economy: 22, threatLevel: -35, publicSafety: 25 },
          narrativeText:
            'โครงข่ายควบคุมความถี่มิติทำงานอย่างสมบูรณ์ทั่วประเทศ มนุษยชาติก้าวข้ามความหวาดกลัวและกลายเป็นนายเหนือพลังงานรอยแยก!'
        }
      },
      {
        id: 'c_ms_hun_a5n1_complete_rift_closure',
        text: 'เดินหน้าปิดผนึกรอยแยกที่เหลือทั้งหมดเพื่อคืนโลกสู่ยุคปลอดเกตอย่างถาวร',
        difficulty: 0,
        shortTermPreview: 'ยุติปรากฏการณ์เกตบนโลกอย่างถาวร',
        longTermPreview: 'บรรลุฉากจบหลัก "การปิดผนึกรอยแยกมิติหลักอย่างถาวร"',
        successOutcome: {
          statChanges: { fame: 25, mood: 18, vit: 3, hp: -10, stress: 8 },
          setFlags: ['ending_hunter_gates_sealed', 'main_story_ended'],
          worldChanges: { stability: 25, threatLevel: -40, publicSafety: 28 },
          narrativeText:
            'รอยแยกแห่งสุดท้ายเหนือท้องฟ้าค่อยๆ จางหายไป มนุษยชาติทวงคืนผืนฟ้าที่สงบสุขกลับคืนมาได้สำเร็จ!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_hun_a5n1_gates_sealed_ending',
        label: 'รอยแยกมิติทั่วโลกทยอยปิดตัวลงหลังการสลายตัวของแกนแม่ข่าย',
        condition: { requiredFlags: ['ms_hunter_climax_core_destroyed'] },
        weight: 55,
        narrativeSummary:
          'หลังแกนแม่ข่ายรอยแยกต้นกำเนิดถูกทำลาย เกตทั่วโลกค่อยๆ ปิดตัวลงอย่างถาวร นำพามนุษยชาติกลับคืนสู่โลกที่สงบสุข',
        worldChanges: { threatLevel: -38, publicSafety: 26 },
        endingId: 'ending_hunter_gates_sealed',
        historicalImpact: 'การปิดตัวลงอย่างถาวรของรอยแยกมิติทั่วโลก'
      },
      {
        id: 'auto_hun_a5n1_gate_grid_ending',
        label: 'มนุษยชาติเดินเครื่องโครงข่ายควบคุมเสถียรภาพเกตได้สำเร็จ',
        weight: 45,
        narrativeSummary:
          'สมาคมฮันเตอร์และศูนย์วิจัยติดตั้งโครงข่ายควบคุมความถี่อีเธอร์ทั่วประเทศ ทำให้สามารถป้องกันดันเจี้ยนเบรกและใช้ประโยชน์จากเกตได้อย่างปลอดภัย',
        worldChanges: { stability: 22, economy: 20, threatLevel: -30 },
        endingId: 'ending_hunter_gate_control',
        historicalImpact: 'การสถาปนาโครงข่ายควบคุมเสถียรภาพเกตระดับชาติ'
      }
    ],
    consequences: {},
    nextNodes: [],
    fallbackNodes: [],
    historicalImpact: 'มนุษยชาติก้าวเข้าสู่ศักราชใหม่หลังควบคุมหรือปิดผนึกรอยแยกสำเร็จ'
  },
  {
    id: 'ms_hunter_a5_n2_hunter_society_or_coexistence',
    arcId: 'main_hunter_rift_era',
    actNumber: 5,
    chapterId: 'h_act5_ch2',
    worldId: 'hunter',
    title: 'โครงสร้างอารยธรรมใหม่: สังคมเกตถาวร อำนาจสภาฮันเตอร์ หรือพันธสัญญาข้ามมิติ',
    narrativeTemplates: {
      direct:
        'การดำรงอยู่ของเกตและพลังอีเธอร์ได้เปลี่ยนโครงสร้างสังคมมนุษย์ไปอย่างสิ้นเชิง {playerName} ร่วมกำหนดธรรมนูญสังคมยุคใหม่ของ {cityName}!',
      supporter:
        'บทบาทของคุณในสายอาชีพช่วยหล่อหลอมระเบียบสังคมและเศรษฐกิจยุคใหม่ของโลกฮันเตอร์',
      observer:
        'มีการประกาศใช้รัฐธรรมนูญฉบับใหม่ที่กำหนดบทบาทของกิลด์ฮันเตอร์และการอยู่ร่วมกับมิติรอยแยก',
      unaware:
        'สังคมและเศรษฐกิจในเมืองปรับตัวเข้ากับระเบียบใหม่ของยุคหลังวิกฤต'
    },
    actors: ['GUILD_LEADER', 'POLITICAL_MEDIATOR', 'RESEARCH_LEADER'],
    locations: ['เขตศูนย์กลางนีโอ-แบงค็อก', 'เขตวิจัยและอ่าวตะวันออก'],
    prerequisites: {
      minAgeYears: 25,
      requiredResolvedNodes: ['ms_hunter_a4_n3_abyssal_nexus_raid']
    },
    priority: 95,
    availableChoices: [
      {
        id: 'c_ms_hun_a5n2_ratify_coexistence_pact',
        text: 'ลงนามในพันธสัญญาอยู่ร่วมและแลกเปลี่ยนวิทยาการกับอารยธรรมผู้ทรงภูมิจากรอยแยก',
        requirements: {
          requiredFlags: ['ms_hunter_sentient_contact_peaceful']
        },
        difficulty: 0,
        shortTermPreview: 'เปิดยุคการทูตและวิทยาการข้ามมิติ',
        longTermPreview: 'บรรลุฉากจบหลัก "พันธสัญญาอยู่ร่วมกับอารยธรรมผู้ทรงภูมิจากรอยแยก"',
        successOutcome: {
          statChanges: { fame: 26, int: 5, sense: 4, mood: 16, stress: 8 },
          setFlags: ['ending_hunter_dimensional_coexistence', 'main_story_ended'],
          worldChanges: { stability: 22, economy: 24, threatLevel: -32 },
          narrativeText:
            'มนุษยชาติและผู้ทรงภูมิจากต่างมิติร่วมลงนามในพันธสัญญาประวัติศาสตร์ เปลี่ยนรอยแยกจากสนามรบให้กลายเป็นประตูแลกเปลี่ยนอารยธรรม!'
        }
      },
      {
        id: 'c_ms_hun_a5n2_establish_permanent_gate_economy',
        text: 'วางรากฐานให้ระบบเกตและกิลด์เป็นฟันเฟืองเศรษฐกิจถาวรภายใต้กฎหมายพลเรือน',
        difficulty: 0,
        shortTermPreview: 'เศรษฐกิจรุ่งเรือง · ฮันเตอร์และพลเรือนพึ่งพาอาศัยกัน',
        longTermPreview: 'บรรลุฉากจบหลัก "เกตกลายเป็นส่วนหนึ่งของสังคมและเศรษฐกิจถาวร"',
        successOutcome: {
          statChanges: { money: 320, fame: 18, int: 3, stress: 6, mood: -2 },
          setFlags: ['ending_hunter_permanent_gate_society', 'main_story_ended'],
          worldChanges: { economy: 26, stability: 16, publicSafety: 15 },
          narrativeText:
            'ระบบเกตกลายเป็นอุตสาหกรรมและวิถีชีวิตปกติของสังคมยุคใหม่ที่สร้างงานและความมั่งคั่งให้ทั้งฮันเตอร์และพลเรือน!'
        }
      },
      {
        id: 'c_ms_hun_a5n2_enthrone_hunter_council',
        text: 'สถาปนาสภากิลด์ฮันเตอร์ขึ้นเป็นองค์กรปกครองสูงสุดของประเทศ',
        difficulty: 0,
        shortTermPreview: 'สภาฮันเตอร์กุมอำนาจรัฐเบ็ดเสร็จ',
        longTermPreview: 'บรรลุฉากจบหลัก "สภากิลด์ฮันเตอร์ก้าวขึ้นเป็นอำนาจปกครองสูงสุด"',
        successOutcome: {
          statChanges: { fame: 22, money: 280, str: 3 },
          setFlags: ['ending_hunter_supremacy_regime', 'main_story_ended'],
          worldChanges: { stability: 12, publicSafety: 16, warTension: 8 },
          narrativeText:
            'สภากิลด์ฮันเตอร์ก้าวขึ้นกุมอำนาจบริหารสูงสุดของประเทศ จัดระเบียบสังคมใหม่ภายใต้ลำดับแรงก์ผู้ตื่นพลัง!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_hun_a5n2_coexistence_achieved',
        label: 'มนุษยชาติบรรลุข้อตกลงอยู่ร่วมกับสิ่งมีชีวิตทรงภูมิจากรอยแยก',
        condition: { requiredFlags: ['ms_hunter_climax_coexistence'] },
        weight: 40,
        narrativeSummary:
          'การเจรจาผ่านคลื่นความถี่อีเธอร์ประสบผลสำเร็จ มนุษยชาติและอารยธรรมต่างมิติกำหนดเขตแดนและแลกเปลี่ยนทรัพยากรร่วมกันอย่างสันติ',
        worldChanges: { stability: 22, economy: 22, threatLevel: -30 },
        endingId: 'ending_hunter_dimensional_coexistence',
        historicalImpact: 'การลงนามพันธสัญญาอยู่ร่วมข้ามมิติครั้งแรกของมนุษยชาติ'
      },
      {
        id: 'auto_hun_a5n2_hunter_council_rule',
        label: 'สภากิลด์ฮันเตอร์ก้าวขึ้นเป็นสถาบันอำนาจหลักของประเทศ',
        condition: { requiredFlags: ['ms_hunter_council_takeover_path'] },
        weight: 30,
        narrativeSummary:
          'สภากิลด์ฮันเตอร์รวบอำนาจบริหารความมั่นคงและเศรษฐกิจแกนเวท กลายเป็นผู้ปกครองที่แท้จริงของสังคมยุคใหม่',
        worldChanges: { stability: 12, publicSafety: 14 },
        endingId: 'ending_hunter_supremacy_regime',
        historicalImpact: 'การสถาปนาระบอบสภากิลด์ฮันเตอร์เป็นอำนาจหลักของรัฐ'
      },
      {
        id: 'auto_hun_a5n2_permanent_gate_society',
        label: 'เกตกลายเป็นส่วนหนึ่งของระบบเศรษฐกิจและวิถีชีวิตถาวร',
        weight: 30,
        narrativeSummary:
          'มนุษยชาติปรับตัวอยู่ร่วมกับปรากฏการณ์เกตในฐานะแหล่งพลังงานและอุตสาหกรรมถาวรภายใต้การกำกับดูแลของสมาคม',
        worldChanges: { economy: 24, stability: 15 },
        endingId: 'ending_hunter_permanent_gate_society',
        historicalImpact: 'การผสานระบบเกตเข้าเป็นส่วนหนึ่งของอารยธรรมยุคใหม่'
      }
    ],
    consequences: {},
    nextNodes: [],
    fallbackNodes: [],
    historicalImpact: 'การจัดระเบียบโครงสร้างสังคมและอำนาจในยุคหลังวิกฤตรอยแยก'
  },
  {
    id: 'ms_hunter_a5_n3_divided_world_or_fallout',
    arcId: 'main_hunter_rift_era',
    actNumber: 5,
    chapterId: 'h_act5_ch3',
    worldId: 'hunter',
    title: 'โลกหลังกำแพงปราการเหล็กและพื้นที่รอยแยกสีแดง',
    narrativeTemplates: {
      direct:
        'ผลจากการปะทุของรอยแยกทำให้พื้นที่บางส่วนของประเทศกลายเป็นเขตรอยแยกถาวร {playerName} ต้องร่วมวางระบบป้องกันมหานครปราการเพื่อคุ้มครองผู้รอดชีวิต!',
      supporter:
        'โครงการก่อสร้างกำแพงปราการมหานครและศูนย์พักพิงต้องการการสนับสนุนจากทุกภาคส่วน',
      observer:
        'กำแพงยักษ์ความสูงห้าสิบเมตรสร้างเสร็จสมบูรณ์รอบเขตปลอดภัยของ {cityName} แบ่งแยกโลกออกเป็นสองฝั่ง',
      unaware:
        'ผู้คนในเขตปลอดภัยใช้ชีวิตภายใต้การคุ้มครองของป้อมปืนอีเธอร์บนกำแพงเมือง'
    },
    actors: ['CRISIS_RESPONDER', 'MILITARY_COMMANDER'],
    locations: ['เขตศูนย์กลางนีโอ-แบงค็อก', 'นิคมอุตสาหกรรมอ่าวไทย'],
    prerequisites: {
      minAgeYears: 25,
      requiredResolvedNodes: ['ms_hunter_a4_n3_abyssal_nexus_raid']
    },
    priority: 96,
    availableChoices: [
      {
        id: 'c_ms_hun_a5n3_fortify_safe_zones',
        text: 'ร่วมสถาปนาระบบมหานครปราการเพื่อรักษาพื้นที่ปลอดภัยของมนุษยชาติ',
        difficulty: 0,
        shortTermPreview: 'รักษาความปลอดภัยภายในกำแพงมหานคร',
        longTermPreview: 'บันทึกฉากจบ "โลกแบ่งแยกเป็นมหานครปราการและเขตรอยแยกอันตราย"',
        successOutcome: {
          statChanges: { fame: 18, vit: 4, str: 3, hp: -10, stress: 8 },
          setFlags: ['ending_hunter_divided_zones', 'main_story_ended'],
          worldChanges: { publicSafety: 10, stability: 6 },
          narrativeText:
            'แม้จะต้องเสียพื้นที่รอบนอกไป แต่มหานครปราการที่คุณร่วมปกป้องยังคงเป็นบ้านที่ปลอดภัยสำหรับผู้คนนับล้าน!'
        }
      },
      {
        id: 'c_ms_hun_a5n3_rebuild_from_fallout',
        text: 'นำขบวนผู้รอดชีวิตฟื้นฟูชุมชนขึ้นใหม่ท่ามกลางซากปรักหักพังของวิกฤตรอยแยก',
        difficulty: 0,
        shortTermPreview: 'จุดประกายความหวังท่ามกลางวิกฤต',
        longTermPreview: 'บันทึกฉากจบ "การล่มสลายของแนวป้องกันมหานคร"',
        successOutcome: {
          statChanges: { fame: 16, vit: 3, mood: 6, hp: -8, stress: 10 },
          setFlags: ['ending_hunter_cataclysmic_fallout', 'main_story_ended'],
          worldChanges: { publicSafety: 5 },
          narrativeText:
            'ท่ามกลางเมืองที่บอบช้ำจากรอยแยกสีเลือด คุณและกลุ่มผู้รอดชีวิตยังคงจับมือกันสร้างฐานที่มั่นแห่งใหม่ขึ้นมาอีกครั้ง!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_hun_a5n3_fallout_ending',
        label: 'แนวป้องกันหลักล่มสลาย มนุษยชาติถอยร่นไปตั้งฐานที่มั่นใหม่',
        condition: { requiredFlags: ['ms_hunter_climax_cataclysm'] },
        weight: 55,
        narrativeSummary:
          'การขยายตัวของรอยแยกสีเลือดทำให้ต้องอพยพประชากรออกจากพื้นที่ชายฝั่งและศูนย์กลางเดิมไปตั้งเมืองปราการแห่งใหม่ทางตอนเหนือ',
        worldChanges: { stability: -18, economy: -15 },
        endingId: 'ending_hunter_cataclysmic_fallout',
        historicalImpact: 'การอพยพครั้งใหญ่หลังการล่มสลายของแนวป้องกันชายฝั่ง'
      },
      {
        id: 'auto_hun_a5n3_divided_zones_ending',
        label: 'โลกแบ่งแยกเป็นเขตปลอดภัยในกำแพงและเขตอันตรายนอกกำแพง',
        weight: 45,
        narrativeSummary:
          'ทางการสร้างกำแพงอีเธอร์ขนาดยักษ์ล้อมรอบเขตมหานคร แบ่งแยกพื้นที่โลกออกเป็นเขตปลอดภัยและเขตรอยแยกอันตรายอย่างถาวร',
        worldChanges: { publicSafety: 8, stability: -4 },
        endingId: 'ending_hunter_divided_zones',
        historicalImpact: 'การแบ่งแยกพื้นที่โลกเป็นเขตปลอดภัยและเขตรอยแยกอันตราย'
      }
    ],
    consequences: {},
    nextNodes: [],
    fallbackNodes: [],
    historicalImpact: 'บทสรุปอนาคตของมนุษยชาติในโลกที่ถูกแบ่งแยกด้วยรอยแยกมิติ'
  }
];

/**
 * PHASE 5 SECTION 14: 3 HUNTER SIDE STORY ARCS (3 Nodes each = 9 Nodes)
 */
export const HUNTER_SIDE_STORY_NODES: StoryNodeDefinition[] = [
  // SIDE ARC 1: โครงการเอไอพยากรณ์รอยแยก (Project Oracle Rift AI)
  {
    id: 'side_hunter_oracle_1',
    arcId: 'side_arc_hunter_oracle',
    actNumber: 1,
    chapterId: 'side_oracle_1',
    worldId: 'hunter',
    isSideArc: true,
    title: '[เนื้อเรื่องเสริม] โครงการระบบพยากรณ์เกตล่วงหน้า "ออราเคิล"',
    narrativeTemplates: {
      direct: 'ศูนย์วิจัยอ่าวตะวันออกกำลังพัฒนาระบบคำนวณพิกัดการเกิดเกตล่วงหน้าชื่อ "ออราเคิล" และเชิญ {playerName} ร่วมส่งข้อมูลคลื่นอีเธอร์ภาคสนาม',
      supporter: 'โครงการออราเคิลเปิดรับผู้สนับสนุนทุนวิจัยและอุปกรณ์เซนเซอร์วัดคลื่นมิติ',
      observer: 'นักวิทยาศาสตร์แถลงข่าวเปิดตัวโครงการพัฒนาเรดาร์พยากรณ์เกตล่วงหน้า',
      unaware: 'มีการติดตั้งเสาเซนเซอร์ขนาดเล็กตามดาดฟ้าอาคารทั่วเมือง'
    },
    actors: ['RESEARCH_LEADER'],
    locations: ['เขตวิจัยและอ่าวตะวันออก'],
    prerequisites: { minAgeYears: 15, requiredFlags: ['survived_first_gate_day'] },
    priority: 70,
    availableChoices: [
      {
        id: 'c_side_hun_ora1_contribute',
        text: 'ร่วมติดตั้งเซนเซอร์และส่งข้อมูลคลื่นความถี่เกตให้ทีมวิจัย',
        difficulty: 28,
        primaryStat: 'int',
        shortTermPreview: 'INT +3 · รับค่าตอบแทนวิจัย 70 เหรียญ',
        longTermPreview: 'เริ่มต้นสายเนื้อเรื่องโครงการพยากรณ์เกตออราเคิล',
        successOutcome: {
          statChanges: { int: 3, sense: 2, money: 70 },
          setFlags: ['side_hun_oracle_started'],
          narrativeText: 'ข้อมูลภาคสนามของคุณช่วยให้ระบบออราเคิลมีความแม่นยำเพิ่มขึ้นอย่างก้าวกระโดด!'
        }
      },
      {
        id: 'c_side_hun_ora1_fund',
        text: 'ร่วมลงทุนในสิทธิบัตรระบบเซนเซอร์ออราเคิล (60 เหรียญ)',
        requirements: { minMoney: 60 },
        difficulty: 0,
        shortTermPreview: 'จ่าย 60 เหรียญ · ถือหุ้นโครงการเทคโนโลยีความมั่นคง',
        longTermPreview: 'รับผลตอบแทนเมื่อระบบถูกนำไปใช้งานจริง',
        successOutcome: {
          statChanges: { money: -60, fame: 6, int: 2 },
          setFlags: ['side_hun_oracle_started', 'side_hun_oracle_investor'],
          narrativeText: 'คุณเข้าร่วมเป็นผู้สนับสนุนหลักของโครงการระบบเตือนภัยเกตออราเคิล!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_side_hun_ora1',
        label: 'ศูนย์วิจัยอ่าวตะวันออกเดินหน้าโครงการเรดาร์พยากรณ์เกตออราเคิล',
        weight: 100,
        narrativeSummary: 'ทีมนักวิจัยเริ่มทดสอบระบบตรวจจับคลื่นอีเธอร์ล่วงหน้าเพื่อเตือนภัยก่อนเกตเปิด',
        setFlags: ['side_hun_oracle_started'],
        historicalImpact: 'การเริ่มต้นโครงการระบบเตือนภัยรอยแยกออราเคิล'
      }
    ],
    consequences: {},
    nextNodes: ['side_hunter_oracle_2'],
    fallbackNodes: ['side_hunter_oracle_2'],
    historicalImpact: 'โครงการพัฒนาระบบพยากรณ์รอยแยกเริ่มต้นขึ้น'
  },
  {
    id: 'side_hunter_oracle_2',
    arcId: 'side_arc_hunter_oracle',
    actNumber: 2,
    chapterId: 'side_oracle_2',
    worldId: 'hunter',
    isSideArc: true,
    title: '[เนื้อเรื่องเสริม] การโจรกรรมอัลกอริทึมออราเคิลในห้องแล็บอ่าวตะวันออก',
    narrativeTemplates: {
      direct: 'กลุ่มแฮกเกอร์และสายลับกิลด์มืดบุกเจาะระบบศูนย์วิจัยเพื่อขโมยอัลกอริทึมพยากรณ์เกตไปผูกขาด! {playerName} ต้องเข้าสกัดกั้น!',
      supporter: 'ศูนย์วิจัยต้องการงบฉุกเฉินเพื่ออัปเกรดระบบรักษาความปลอดภัยไซเบอร์และหน่วยรปภ.',
      observer: 'มีข่าวความพยายามโจรกรรมข้อมูลลับจากศูนย์วิจัยอ่าวตะวันออก',
      unaware: 'เครือข่ายอินเทอร์เน็ตในเขตศูนย์วิจัยถูกตัดขาดชั่วคราวเพื่อตรวจสอบความปลอดภัย'
    },
    actors: ['RESEARCH_LEADER', 'ANTAGONIST'],
    locations: ['เขตวิจัยและอ่าวตะวันออก'],
    prerequisites: {
      minAgeYears: 17,
      requiredResolvedNodes: ['side_hunter_oracle_1']
    },
    priority: 72,
    availableChoices: [
      {
        id: 'c_side_hun_ora2_defend_server',
        text: 'เข้าสกัดสายลับและล็อกห้องเซิร์ฟเวอร์หลักของโครงการออราเคิล',
        difficulty: 36,
        primaryStat: 'sense',
        secondaryStat: 'int',
        shortTermPreview: 'ปกป้องข้อมูลสำเร็จ · รับเงินรางวัล 120 เหรียญ',
        longTermPreview: 'ระบบเตือนภัยยังคงเป็นสมบัติสาธารณะ',
        successOutcome: {
          statChanges: { money: 120, fame: 9, int: 3 },
          setFlags: ['side_hun_oracle_secured'],
          worldChanges: { publicSafety: 5 },
          narrativeText: 'คุณจับกุมสายลับและตัดการเชื่อมต่อภายนอกได้ทันก่อนที่ข้อมูลหลักจะรั่วไหล!'
        },
        failureOutcome: {
          statChanges: { stress: 8 },
          setFlags: ['side_hun_oracle_leaked'],
          narrativeText: 'คนร้ายคัดลอกซอร์สโค้ดบางส่วนหนีไปได้ แต่ระบบหลักยังทำงานต่อไปได้'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_side_hun_ora2',
        label: 'หน่วยรักษาความปลอดภัยสมาคมสกัดแผนโจรกรรมข้อมูลออราเคิล',
        weight: 100,
        narrativeSummary: 'ศูนย์วิจัยอ่าวตะวันออกสามารถป้องกันการโจรกรรมฐานข้อมูลพยากรณ์เกตไว้ได้',
        setFlags: ['side_hun_oracle_secured'],
        historicalImpact: 'การปกป้องฐานข้อมูลโครงการพยากรณ์เกตออราเคิล'
      }
    ],
    consequences: {},
    nextNodes: ['side_hunter_oracle_3'],
    fallbackNodes: ['side_hunter_oracle_3'],
    historicalImpact: 'ศึกชิงอัลกอริทึมพยากรณ์รอยแยกออราเคิล'
  },
  {
    id: 'side_hunter_oracle_3',
    arcId: 'side_arc_hunter_oracle',
    actNumber: 3,
    chapterId: 'side_oracle_3',
    worldId: 'hunter',
    isSideArc: true,
    title: '[เนื้อเรื่องเสริม] บทสรุปโครงการออราเคิล: แอปเตือนภัยประชาชนหรือระบบผูกขาดกิลด์',
    narrativeTemplates: {
      direct: 'ระบบพยากรณ์เกตออราเคิลเสร็จสมบูรณ์ สามารถแจ้งเตือนก่อนเกตเปิดได้ล่วงหน้า 48 ชั่วโมง! {playerName} ร่วมตัดสินใจว่าจะเปิดให้ประชาชนใช้ฟรีหรือขายสิทธิ์ให้กิลด์ใหญ่!',
      supporter: 'ผู้ร่วมสนับสนุนโครงการออราเคิลได้รับเชิญให้ลงมติทิศทางการใช้งานระบบ',
      observer: 'สมาคมฮันเตอร์เปิดตัวระบบแจ้งเตือนภัยเกตล่วงหน้าผ่านสมาร์ตโฟนทั่วประเทศ',
      unaware: 'โทรศัพท์มือถือของชาวเมืองทุกคนได้รับการอัปเดตระบบแจ้งเตือนภัยรอยแยกอัตโนมัติ'
    },
    actors: ['RESEARCH_LEADER', 'POLITICAL_MEDIATOR'],
    locations: ['เขตวิจัยและอ่าวตะวันออก'],
    prerequisites: {
      minAgeYears: 19,
      requiredResolvedNodes: ['side_hunter_oracle_2']
    },
    priority: 74,
    availableChoices: [
      {
        id: 'c_side_hun_ora3_public_warning',
        text: 'เปิดให้เป็นระบบเตือนภัยสาธารณะฟรีผ่านสมาร์ตโฟนของประชาชนทุกคน',
        difficulty: 0,
        shortTermPreview: 'ความปลอดภัยสาธารณะพุ่งสูง · ชื่อเสียงระดับประเทศ',
        longTermPreview: 'จบสายเนื้อเรื่องออราเคิลด้วยการลดความสูญเสียของพลเรือนอย่างถาวร',
        successOutcome: {
          statChanges: { fame: 16, int: 4, mood: 10, money: 100, stress: 6 },
          setFlags: ['side_arc_hunter_oracle_public_end'],
          worldChanges: { publicSafety: 10, stability: 6, threatLevel: -5 },
          narrativeText: 'ระบบแจ้งเตือนออราเคิลช่วยชีวิตประชาชนนับแสนคนด้วยการแจ้งให้อพยพก่อนเกตเปิดล่วงหน้า!'
        }
      },
      {
        id: 'c_side_hun_ora3_commercial_license',
        text: 'จำหน่ายสิทธิ์การเข้าถึงพิกัดเกตล่วงหน้าให้แก่กิลด์ชั้นนำ',
        difficulty: 0,
        shortTermPreview: 'รับส่วนแบ่งรายได้มหาศาล 350 เหรียญ · พลเรือนขาดระบบเตือนภัยฟรี',
        longTermPreview: 'จบสายเนื้อเรื่องออราเคิลด้วยความมั่งคั่งทางเทคโนโลยี',
        successOutcome: {
          statChanges: { money: 350, int: 3, fame: 5, stress: 4 },
          setFlags: ['side_arc_hunter_oracle_commercial_end'],
          worldChanges: { economy: 8, publicSafety: -4 },
          narrativeText: 'กิลด์ใหญ่ยอมจ่ายเงินมหาศาลเพื่อซื้อข้อมูลพิกัดเกตล่วงหน้า สร้างรายได้ก้อนโตให้คุณ!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_side_hun_ora3',
        label: 'สมาคมฮันเตอร์เปิดใช้ระบบแจ้งเตือนภัยเกตล่วงหน้าออราเคิลทั่วประเทศ',
        weight: 100,
        narrativeSummary: 'ระบบออราเคิลถูกนำมาใช้แจ้งเตือนประชาชนและหน่วยกู้ภัยก่อนเกตเปิดล่วงหน้า ช่วยลดความสูญเสียได้อย่างมาก',
        worldChanges: { publicSafety: 7, stability: 4 },
        setFlags: ['side_arc_hunter_oracle_public_end'],
        historicalImpact: 'การเปิดใช้งานระบบเตือนภัยเกตล่วงหน้าออราเคิลระดับชาติ'
      }
    ],
    consequences: {},
    nextNodes: [],
    fallbackNodes: [],
    historicalImpact: 'บทสรุปโครงการระบบพยากรณ์เกตออราเคิล'
  },

  // SIDE ARC 2: สหภาพลูกหาบและผู้สนับสนุนแนวหลัง (The Vanguard Support & Porter Union)
  {
    id: 'side_hunter_union_1',
    arcId: 'side_arc_hunter_union',
    actNumber: 1,
    chapterId: 'side_union_1',
    worldId: 'hunter',
    isSideArc: true,
    title: '[เนื้อเรื่องเสริม] การรวมตัวของสหภาพลูกหาบและเจ้าหน้าที่สนับสนุนเกต',
    narrativeTemplates: {
      direct: 'กลุ่มลูกหาบ แพทย์สนาม และช่างเทคนิคที่ทำงานเสี่ยงภัยในเกตแต่ได้รับส่วนแบ่งต่ำรวมตัวกันก่อตั้งสหภาพใน {cityName} และขอให้ {playerName} ร่วมเป็นกระบอกเสียง!',
      supporter: 'สหภาพผู้สนับสนุนแนวหลังเปิดรับบริจาคเพื่อตั้งกองทุนสวัสดิการผู้บาดเจ็บจากการทำงานในเกต',
      observer: 'กลุ่มลูกหาบและทีมสนับสนุนจัดแถลงข่าวเรียกร้องมาตรฐานความปลอดภัยในการลงเกต',
      unaware: 'กิลด์ต่างๆ เริ่มปรับปรุงสัญญาว่าจ้างทีมสนับสนุนภาคสนาม'
    },
    actors: ['POLITICAL_MEDIATOR'],
    locations: ['เขตศูนย์กลางนีโอ-แบงค็อก'],
    prerequisites: { minAgeYears: 16, requiredFlags: ['survived_first_gate_day'] },
    priority: 68,
    availableChoices: [
      {
        id: 'c_side_hun_uni1_support',
        text: 'ร่วมสนับสนุนการจัดตั้งสหภาพและร่างมาตรฐานความปลอดภัยในการลงเกต',
        difficulty: 0,
        shortTermPreview: 'ได้รับความเคารพจากทีมสนับสนุนและลูกหาบทั่วเมือง',
        longTermPreview: 'เริ่มต้นสายเนื้อเรื่องสหภาพผู้สนับสนุนแนวหลัง',
        successOutcome: {
          statChanges: { fame: 7, mood: 6, vit: 2, stress: 5 },
          setFlags: ['side_hun_union_started'],
          worldChanges: { publicSafety: 3, stability: 3 },
          narrativeText: 'สหภาพผู้สนับสนุนแนวหลังก่อตั้งขึ้นสำเร็จพร้อมระบบประกันความปลอดภัยขั้นพื้นฐาน!'
        }
      },
      {
        id: 'c_side_hun_uni1_contractor',
        text: 'ตั้งบริษัทจัดหาทีมลูกหาบมืออาชีพรับงานตรงจากกิลด์ใหญ่',
        difficulty: 20,
        primaryStat: 'int',
        shortTermPreview: 'ลุ้นรับรายได้จากธุรกิจบริการเกต 90 เหรียญ',
        longTermPreview: 'สร้างเครือข่ายธุรกิจโลจิสติกส์ดันเจี้ยน',
        successOutcome: {
          statChanges: { money: 90, int: 2 },
          setFlags: ['side_hun_union_started'],
          worldChanges: { economy: 3 },
          narrativeText: 'บริษัทจัดหาทีมสนับสนุนของคุณได้รับความนิยมจากกิลด์ฮันเตอร์อย่างรวดเร็ว!'
        },
        failureOutcome: {
          statChanges: { money: 25, stress: 6 },
          setFlags: ['side_hun_union_started'],
          narrativeText: 'ช่วงเริ่มต้นธุรกิจเต็มไปด้วยปัญหาสัญญาและการแข่งขัน แต่บริษัทของคุณยังยืนหยัดตั้งหลักได้'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_side_hun_uni1',
        label: 'ลูกหาบและบุคลากรสนับสนุนก่อตั้งสหภาพผู้ปฏิบัติงานเกต',
        weight: 100,
        narrativeSummary: 'กลุ่มผู้ปฏิบัติงานสนับสนุนในเกตรวมตัวกันจัดตั้งสหภาพเพื่อยกระดับความปลอดภัยและสวัสดิการ',
        setFlags: ['side_hun_union_started'],
        historicalImpact: 'การก่อตั้งสหภาพผู้ปฏิบัติงานสนับสนุนเกต'
      }
    ],
    consequences: {},
    nextNodes: ['side_hunter_union_2'],
    fallbackNodes: ['side_hunter_union_2'],
    historicalImpact: 'การรวมตัวของบุคลากรสายสนับสนุนในยุคฮันเตอร์'
  },
  {
    id: 'side_hunter_union_2',
    arcId: 'side_arc_hunter_union',
    actNumber: 2,
    chapterId: 'side_union_2',
    worldId: 'hunter',
    isSideArc: true,
    title: '[เนื้อเรื่องเสริม] วิกฤตทีมลูกหาบถูกทอดทิ้งในเกตเหมืองแร่',
    narrativeTemplates: {
      direct: 'ทีมฮันเตอร์รับจ้างกลุ่มหนึ่งถอนตัวหนีจากเกตเหมืองแร่โดยทิ้งทีมลูกหาบและช่างเทคนิคไว้ข้างใน! {playerName} ต้องตัดสินใจเข้าช่วยเหลือหรือประสานงานกู้ภัยด่วน!',
      supporter: 'สหภาพผู้สนับสนุนกำลังระดมทุนและอุปกรณ์กู้ภัยฉุกเฉินเพื่อช่วยทีมลูกหาบที่ติดอยู่ในเกต',
      observer: 'ข่าวทีมลูกหาบถูกทิ้งในเกตเหมืองแร่สร้างกระแสความโกรธแค้นไปทั่วสังคม',
      unaware: 'สมาคมฮันเตอร์ส่งรถกู้ภัยฉุกเฉินมุ่งหน้าไปยังเขตเหมืองแร่'
    },
    actors: ['CRISIS_RESPONDER', 'GUILD_LEADER'],
    locations: ['นิคมอุตสาหกรรมอ่าวไทย'],
    prerequisites: {
      minAgeYears: 18,
      requiredResolvedNodes: ['side_hunter_union_1']
    },
    priority: 71,
    availableChoices: [
      {
        id: 'c_side_hun_uni2_rescue',
        text: 'นำทีมกู้ภัยเข้าช่วยพาลูกหาบและช่างเทคนิคทั้งหมดออกมา!',
        difficulty: 35,
        primaryStat: 'vit',
        secondaryStat: 'agi',
        shortTermPreview: 'ช่วยชีวิตลูกหาบทั้งหมด · ได้รับความศรัทธาอย่างสูง',
        longTermPreview: 'ผลักดันกฎหมายคุ้มครองทีมสนับสนุนระดับชาติ',
        successOutcome: {
          statChanges: { fame: 12, vit: 3, mood: 8, money: 90 },
          setFlags: ['side_hun_porters_rescued'],
          worldChanges: { publicSafety: 5, stability: 4 },
          narrativeText: 'คุณนำทีมฝ่าวงล้อมมอนสเตอร์และพาลูกหาบทุกคนกลับออกมาได้อย่างปลอดภัย!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_side_hun_uni2',
        label: 'หน่วยกู้ภัยสมาคมเข้าช่วยเหลือทีมลูกหาบที่ติดค้างในเกต',
        weight: 100,
        narrativeSummary: 'หน่วยกู้ภัยของสมาคมเข้าช่วยเหลือทีมลูกหาบออกมาได้ทันเวลา และสั่งเพิกถอนใบอนุญาตหัวหน้าปาร์ตี้ที่ทอดทิ้งลูกทีม',
        setFlags: ['side_hun_porters_rescued'],
        historicalImpact: 'คดีทอดทิ้งทีมลูกหาบนำไปสู่การปฏิรูปกฎระเบียบปาร์ตี้ลงเกต'
      }
    ],
    consequences: {},
    nextNodes: ['side_hunter_union_3'],
    fallbackNodes: ['side_hunter_union_3'],
    historicalImpact: 'เหตุการณ์กู้ภัยทีมลูกหาบในเกตเหมืองแร่'
  },
  {
    id: 'side_hunter_union_3',
    arcId: 'side_arc_hunter_union',
    actNumber: 3,
    chapterId: 'side_union_3',
    worldId: 'hunter',
    isSideArc: true,
    title: '[เนื้อเรื่องเสริม] บทสรุปสหภาพแนวหลัง: กฎบัตรคุ้มครองผู้สนับสนุนแห่งยุคเกต',
    narrativeTemplates: {
      direct: 'สหภาพผู้สนับสนุนแนวหลังเติบโตเป็นองค์กรหลักที่กิลด์ใหญ่ขาดไม่ได้ {playerName} ได้รับเชิญให้ร่วมลงนามในกฎบัตรผู้สนับสนุนแห่งชาติ!',
      supporter: 'ความสำเร็จของสหภาพแนวหลังช่วยยกระดับรายได้และความปลอดภัยของคนทำงานทั่วไปในยุคเกต',
      observer: 'สมาคมฮันเตอร์ประกาศใช้กฎบัตรรับรองสิทธิและสวัสดิการของบุคลากรสายสนับสนุนทุกคน',
      unaware: 'อาชีพสายสนับสนุนและโลจิสติกส์เกตกลายเป็นอาชีพที่มั่นคงและได้รับการยกย่อง'
    },
    actors: ['POLITICAL_MEDIATOR', 'GUILD_LEADER'],
    locations: ['เขตศูนย์กลางนีโอ-แบงค็อก'],
    prerequisites: {
      minAgeYears: 20,
      requiredResolvedNodes: ['side_hunter_union_2']
    },
    priority: 73,
    availableChoices: [
      {
        id: 'c_side_hun_uni3_charter',
        text: 'สถาปนากฎบัตรคุ้มครองและแบ่งปันผลตอบแทนอย่างเป็นธรรมแก่ทุกอาชีพสายสนับสนุน',
        difficulty: 0,
        shortTermPreview: 'เสถียรภาพสังคมและเศรษฐกิจดีขึ้น · รับเงินตอบแทน 160 เหรียญ',
        longTermPreview: 'จบสายเนื้อเรื่องสหภาพแนวหลังด้วยความเท่าเทียมของทุกอาชีพ',
        successOutcome: {
          statChanges: { money: 160, fame: 14, mood: 10, stress: 6 },
          setFlags: ['side_arc_hunter_union_charter_end'],
          worldChanges: { stability: 8, economy: 6, publicSafety: 5 },
          narrativeText: 'กฎบัตรผู้สนับสนุนทำให้คนธรรมดาและบุคลากรแนวหลังมีศักดิ์ศรีและความมั่นคงเทียบเท่าฮันเตอร์!'
        }
      },
      {
        id: 'c_side_hun_uni3_logistics_corp',
        text: 'ยกระดับสหภาพเป็นบรรษัทโลจิสติกส์และกู้ภัยเกตครบวงจร',
        difficulty: 0,
        shortTermPreview: 'รับเงินปันผลธุรกิจ 300 เหรียญ',
        longTermPreview: 'จบสายเนื้อเรื่องสหภาพแนวหลังในฐานะผู้นำธุรกิจโลจิสติกส์เกต',
        successOutcome: {
          statChanges: { money: 300, int: 4, fame: 8, stress: 5, mood: -2 },
          setFlags: ['side_arc_hunter_union_corp_end'],
          worldChanges: { economy: 9 },
          narrativeText: 'บรรษัทโลจิสติกส์เกตที่คุณร่วมบุกเบิกกลายเป็นผู้ให้บริการอันดับหนึ่งของประเทศ!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_side_hun_uni3',
        label: 'สมาคมฮันเตอร์รับรองกฎบัตรสหภาพผู้สนับสนุนแนวหลังอย่างเป็นทางการ',
        weight: 100,
        narrativeSummary: 'สหภาพผู้สนับสนุนแนวหลังได้รับการรับรองตามกฎหมาย ช่วยเพิ่มประสิทธิภาพในการรับมือวิกฤตเกตทั่วประเทศ',
        worldChanges: { stability: 6, economy: 5 },
        setFlags: ['side_arc_hunter_union_charter_end'],
        historicalImpact: 'การประกาศใช้กฎบัตรคุ้มครองบุคลากรสายสนับสนุนเกต'
      }
    ],
    consequences: {},
    nextNodes: [],
    fallbackNodes: [],
    historicalImpact: 'บทสรุปการยกระดับสถานะบุคลากรสายสนับสนุนแห่งยุคฮันเตอร์'
  },

  // SIDE ARC 3: ความลับของตลาดมืดแกนเวทต้องห้าม (The Forbidden Core Syndicate)
  {
    id: 'side_hunter_blackmarket_1',
    arcId: 'side_arc_hunter_blackmarket',
    actNumber: 1,
    chapterId: 'side_bm_1',
    worldId: 'hunter',
    isSideArc: true,
    title: '[เนื้อเรื่องเสริม] ร่องรอยแกนเวทสีดำในตลาดมืดรอยแยก',
    narrativeTemplates: {
      direct: 'มีแกนเวทสีดำที่แฝงคลื่นความคลุ้มคลั่งแพร่ระบาดในเขตตลาดมืดของ {cityName} เจ้าหน้าที่สืบสวนของสมาคมขอให้ {playerName} ช่วยตรวจสอบต้นตอ!',
      supporter: 'สมาคมตั้งรางวัลสำหรับผู้แจ้งเบาะแสแหล่งผลิตแกนเวทสีดำผิดกฎหมาย',
      observer: 'มีข่าวการตรวจยึดแกนเวทดัดแปลงผิดกฎหมายในเขตตลาดมืดรอยแยก',
      unaware: 'เจ้าหน้าที่ตั้งจุดตรวจค้นสินค้าต้องสงสัยบริเวณทางเข้าเขตตลาดเก่า'
    },
    actors: ['ANTAGONIST', 'CRISIS_RESPONDER'],
    locations: ['เขตสลัมและตลาดมืดรอยแยก'],
    prerequisites: { minAgeYears: 16, requiredFlags: ['survived_first_gate_day'] },
    priority: 69,
    availableChoices: [
      {
        id: 'c_side_hun_bm1_investigate',
        text: 'ปลอมตัวเข้าไปสืบหาแหล่งกระจายแกนเวทสีดำในตลาดมืด',
        difficulty: 30,
        primaryStat: 'sense',
        shortTermPreview: 'พบเบาะแสเครือข่ายค้าแกนเวทเถื่อน · รับเงิน 80 เหรียญ',
        longTermPreview: 'เริ่มต้นสายเนื้อเรื่องกวาดล้างแกนเวทสีดำ',
        successOutcome: {
          statChanges: { sense: 3, money: 80, fame: 5 },
          setFlags: ['side_hun_bm_started'],
          narrativeText: 'คุณแกะรอยจนพบว่าแกนเวทสีดำถูกส่งมาจากโกดังร้างริมท่าเรือ!'
        }
      },
      {
        id: 'c_side_hun_bm1_buy_sample',
        text: 'ลอบซื้อแกนเวทสีดำมาแยกส่วนศึกษาด้วยตนเอง (40 เหรียญ)',
        requirements: { minMoney: 40 },
        difficulty: 0,
        shortTermPreview: 'จ่าย 40 เหรียญ · MANA +4',
        longTermPreview: 'เข้าใจโครงสร้างพลังงานด้านมืดของรอยแยก',
        successOutcome: {
          statChanges: { money: -40, mana: 4, int: 2 },
          setFlags: ['side_hun_bm_started'],
          narrativeText: 'คุณสกัดพลังงานบริสุทธิ์ออกจากแกนเวทสีดำและเข้าใจกลไกการปนเปื้อนของมัน!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_side_hun_bm1',
        label: 'หน่วยสืบสวนสมาคมตรวจพบการแพร่ระบาดของแกนเวทสีดำ',
        weight: 100,
        narrativeSummary: 'หน่วยสืบสวนพิเศษเริ่มปฏิบัติการแกะรอยเครือข่ายลักลอบค้าแกนเวทปนเปื้อนในตลาดมืด',
        setFlags: ['side_hun_bm_started'],
        historicalImpact: 'การตรวจพบเครือข่ายแกนเวทสีดำในตลาดมืดรอยแยก'
      }
    ],
    consequences: {},
    nextNodes: ['side_hunter_blackmarket_2'],
    fallbackNodes: ['side_hunter_blackmarket_2'],
    historicalImpact: 'การสืบสวนคดีแกนเวทสีดำเริ่มต้นขึ้น'
  },
  {
    id: 'side_hunter_blackmarket_2',
    arcId: 'side_arc_hunter_blackmarket',
    actNumber: 2,
    chapterId: 'side_bm_2',
    worldId: 'hunter',
    isSideArc: true,
    title: '[เนื้อเรื่องเสริม] ปฏิบัติการบุกโกดังท่าเรือและโรงหลอมแกนเวทเถื่อน',
    narrativeTemplates: {
      direct: 'หน่วยเฉพาะกิจบุกปิดล้อมโกดังท่าเรือที่ใช้หลอมแกนเวทสีดำ {playerName} เข้าร่วมในการปะทะกับกลุ่มนายหน้าค้าอาวุธเถื่อน!',
      supporter: 'หน่วยเฉพาะกิจต้องการข้อมูลเส้นทางหลบหนีบริเวณท่าเรือเพื่อปิดล้อมแก๊งค้าแกนเวท',
      observer: 'เกิดการยิงปะทะด้วยพลังเวทที่โกดังท่าเรือระหว่างหน่วยสมาคมและแก๊งตลาดมืด',
      unaware: 'มีเสียงไซเรนรถสายตรวจวิ่งมุ่งหน้าไปทางท่าเรือในช่วงค่ำ'
    },
    actors: ['CRISIS_RESPONDER', 'ANTAGONIST'],
    locations: ['เขตสลัมและตลาดมืดรอยแยก'],
    prerequisites: {
      minAgeYears: 18,
      requiredResolvedNodes: ['side_hunter_blackmarket_1']
    },
    priority: 71,
    availableChoices: [
      {
        id: 'c_side_hun_bm2_raid',
        text: 'บุกเข้ายึดเตาหลอมแกนเวทสีดำและจับกุมหัวหน้าแก๊ง!',
        difficulty: 38,
        primaryStat: 'str',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'รับเงินรางวัลนำจับ 150 เหรียญ',
        longTermPreview: 'นำไปสู่การกวาดล้างหรือปฏิรูปเขตตลาดมืดในขั้นสุดท้าย',
        successOutcome: {
          statChanges: { money: 150, fame: 10, str: 3 },
          setFlags: ['side_hun_bm_foundry_seized'],
          worldChanges: { publicSafety: 6 },
          narrativeText: 'คุณโค่นบอดี้การ์ดของแก๊งตลาดมืดและยึดเตาหลอมแกนเวทไว้ได้ทั้งหมด!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_side_hun_bm2',
        label: 'หน่วยเฉพาะกิจบุกยึดโรงหลอมแกนเวทเถื่อนริมท่าเรือ',
        weight: 100,
        narrativeSummary: 'เจ้าหน้าที่สมาคมฮันเตอร์บุกทลายโรงหลอมแกนเวทสีดำและยึดของกลางจำนวนมาก',
        setFlags: ['side_hun_bm_foundry_seized'],
        historicalImpact: 'การทลายโรงหลอมแกนเวทเถื่อนริมท่าเรือ'
      }
    ],
    consequences: {},
    nextNodes: ['side_hunter_blackmarket_3'],
    fallbackNodes: ['side_hunter_blackmarket_3'],
    historicalImpact: 'การกวาดล้างแหล่งผลิตแกนเวทสีดำที่ท่าเรือ'
  },
  {
    id: 'side_hunter_blackmarket_3',
    arcId: 'side_arc_hunter_blackmarket',
    actNumber: 3,
    chapterId: 'side_bm_3',
    worldId: 'hunter',
    isSideArc: true,
    title: '[เนื้อเรื่องเสริม] บทสรุปตลาดมืดรอยแยก: การจัดระเบียบใหม่แห่งเขตเงามืด',
    narrativeTemplates: {
      direct: 'หลังเครือข่ายแกนเวทสีดำถูกทลายลง ทางการเตรียมจัดระเบียบเขตตลาดมืดรอยแยกใหม่ {playerName} มีส่วนร่วมตัดสินใจอนาคตของพื้นที่นี้!',
      supporter: 'โครงการฟื้นฟูเขตตลาดเก่าเปิดรับผู้ร่วมพัฒนาพื้นที่เป็นศูนย์การค้าอาวุธเวทถูกกฎหมาย',
      observer: 'เขตตลาดมืดรอยแยกถูกเปลี่ยนโฉมเป็นศูนย์กลางการค้าอุปกรณ์ฮันเตอร์ที่ปลอดภัย',
      unaware: 'ย่านการค้าเก่าได้รับการปรับปรุงไฟส่องสว่างและมีร้านค้าใหม่ๆ เปิดให้บริการ'
    },
    actors: ['POLITICAL_MEDIATOR'],
    locations: ['เขตสลัมและตลาดมืดรอยแยก'],
    prerequisites: {
      minAgeYears: 20,
      requiredResolvedNodes: ['side_hunter_blackmarket_2']
    },
    priority: 73,
    availableChoices: [
      {
        id: 'c_side_hun_bm3_purify_tech',
        text: 'ส่งมอบเตาหลอมให้ศูนย์วิจัยพัฒนาเป็นระบบบำบัดมลพิษอีเธอร์ให้ชุมชน',
        difficulty: 0,
        shortTermPreview: 'ความปลอดภัยและเสถียรภาพเมืองเพิ่มขึ้น · ชื่อเสียง +14',
        longTermPreview: 'จบสายเนื้อเรื่องตลาดมืดด้วยการฟื้นฟูชุมชนสีขาว',
        successOutcome: {
          statChanges: { fame: 14, int: 3, mood: 8, money: 140, stress: 6 },
          setFlags: ['side_arc_hunter_bm_reformed_end'],
          worldChanges: { publicSafety: 8, threatLevel: -5, stability: 5 },
          narrativeText: 'เทคโนโลยีที่ยึดมาได้ถูกดัดแปลงเป็นหอฟอกอากาศอีเธอร์ ช่วยให้เขตสลัมกลายเป็นชุมชนที่สะอาดและปลอดภัย!'
        }
      },
      {
        id: 'c_side_hun_bm3_control_syndicate',
        text: 'เข้าควบคุมเครือข่ายการค้าใต้ดินและเปลี่ยนเป็นตลาดประมูลยุทธภัณฑ์พิเศษ',
        difficulty: 0,
        shortTermPreview: 'รับผลกำไรก้อนใหญ่ 320 เหรียญ · ลดความปลอดภัยสาธารณะ',
        longTermPreview: 'จบสายเนื้อเรื่องตลาดมืดในฐานะผู้กุมเครือข่ายประมูลลับ',
        successOutcome: {
          statChanges: { money: 320, sense: 3, fame: 6, stress: 5 },
          setFlags: ['side_arc_hunter_bm_shadow_broker_end'],
          worldChanges: { economy: 7, publicSafety: -4 },
          narrativeText: 'คุณก้าวขึ้นเป็นผู้ควบคุมตลาดประมูลยุทธภัณฑ์หายากที่ฮันเตอร์ระดับสูงต่างต้องพึ่งพา!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_side_hun_bm3',
        label: 'เขตตลาดมืดรอยแยกถูกจัดระเบียบเป็นศูนย์การค้ายุทธภัณฑ์ถูกกฎหมาย',
        weight: 100,
        narrativeSummary: 'สมาคมฮันเตอร์เปลี่ยนเขตตลาดมืดเดิมให้เป็นศูนย์กลางการค้ายุทธภัณฑ์ที่ผ่านการตรวจสอบความปลอดภัย',
        worldChanges: { publicSafety: 5, economy: 4 },
        setFlags: ['side_arc_hunter_bm_reformed_end'],
        historicalImpact: 'การปฏิรูปเขตตลาดมืดรอยแยกสู่ศูนย์การค้ายุทธภัณฑ์มาตรฐาน'
      }
    ],
    consequences: {},
    nextNodes: [],
    fallbackNodes: [],
    historicalImpact: 'บทสรุปการจัดระเบียบเขตตลาดมืดรอยแยก'
  }
];
