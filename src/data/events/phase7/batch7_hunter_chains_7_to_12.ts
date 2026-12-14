import { Phase7CompactEventSpec } from './normalizer';

/**
 * PHASE 7 — BATCH 7: HUNTER STORY CHAINS 7 TO 12 (24 EVENTS — 6 CHAINS × 4 NODES)
 * Chains:
 * 7. THE GATE RESEARCHER (p7_hnt_ch07_step1..4) — การค้นพบความลับของ Gate
 * 8. THE HUNTER FAMILY (p7_hnt_ch08_step1..4) — ภาระครอบครัวในโลกที่อันตราย
 * 9. THE GUILD BETRAYAL (p7_hnt_ch09_step1..4) — การหักหลังในวงการ Hunter
 * 10. THE SECOND AWAKENING (p7_hnt_ch10_step1..4) — การตื่นรู้ครั้งที่สองที่มีความเสี่ยงสูง
 * 11. THE FALLEN S-RANK (p7_hnt_ch11_step1..4) — ตำนาน Hunter ที่ล่มสลาย
 * 12. THE LAST GATE (p7_hnt_ch12_step1..4) — มหาวิกฤต Gate ที่ตัดสินชะตาเมือง
 */
export const PHASE7_BATCH7_HUNTER_CHAINS_7_12: Phase7CompactEventSpec[] = [
  // ============================================================================
  // CHAIN 7: THE GATE RESEARCHER (การค้นพบความลับของ Gate)
  // ============================================================================
  {
    id: 'p7_hnt_ch07_step1',
    packId: 'phase7_batch7_hunter_chains_7_12',
    title: 'คลื่นความถี่ประหลาดจากแกนเกต (บทที่ 1: ปริศนาต้นกำเนิดเกต)',
    world: 'hunter',
    category: 'gate',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 3,
    minAge: 18,
    maxAge: 55,
    chainId: 'p7_chain_hnt_07_gate_researcher',
    chainStep: 1,
    nextChainEventIds: ['p7_hnt_ch07_step2'],
    maxTriggersPerLife: 1,
    description: 'ขณะเก็บกู้คริสตัลในเกตที่เพิ่งเคลียร์เสร็จ คุณสังเกตเห็นว่าคลื่นมานาไม่ได้สลายไปแบบสุ่ม แต่ส่งสัญญาณรหัสคณิตศาสตร์ย้อนกลับไปยังพิกัดหนึ่งในอวกาศและมิติคู่ขนาน',
    choices: [
      {
        id: 'c1',
        text: 'ติดตั้งเครื่องบันทึกคลื่นมานาและร่วมมือกับศูนย์วิจัยเกตแห่งชาติเพื่อถอดรหัส',
        outcomeText: 'นักวิจัยชั้นนำทึ่งในข้อมูลที่คุณเก็บมาได้และเชิญคุณเข้าสู่โครงการวิจัยลับระดับสูง',
        statChanges: { int: 8, mana: 5, money: 250, fame: 6 },
        addFlags: ['p7_research_official_project'],
        nextEventId: 'p7_hnt_ch07_step2',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'ตั้งแล็บวิเคราะห์ส่วนตัวเพื่อศึกษาความเชื่อมโยงระหว่างแกนเกตกับพลังฮันเตอร์ (-140 เงิน)',
        costMoney: 140,
        outcomeText: 'คุณค้นพบวิธีปรับจูนคลื่นมานาในร่างกายให้เข้ากับความถี่ของเกตโดยตรง',
        statChanges: { int: 7, mana: 10 },
        addFlags: ['p7_research_private_lab'],
        nextEventId: 'p7_hnt_ch07_step2',
        nextEventDelayMonths: 4
      }
    ]
  },
  {
    id: 'p7_hnt_ch07_step2',
    packId: 'phase7_batch7_hunter_chains_7_12',
    title: 'ซากอารยธรรมโบราณภายในเกตสีขาว (บทที่ 2: ปริศนาต้นกำเนิดเกต)',
    world: 'hunter',
    category: 'gate',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 4,
    minAge: 18,
    maxAge: 58,
    chainId: 'p7_chain_hnt_07_gate_researcher',
    chainStep: 2,
    prerequisiteEventIds: ['p7_hnt_ch07_step1'],
    nextChainEventIds: ['p7_hnt_ch07_step3'],
    maxTriggersPerLife: 1,
    description: 'สมการคลื่นความถี่นำคุณไปสู่เกตลับที่ภายในไม่มีมอนสเตอร์ทั่วไป แต่เป็นห้องควบคุมมิติโบราณที่แสดงแผนผังการเชื่อมต่อระหว่างโลกยุคปัจจุบันกับโลกแฟนตาซีคู่ขนาน!',
    choices: [
      {
        id: 'c1',
        text: 'ดาวน์โหลดฐานข้อมูลประวัติศาสตร์มิติและสมการพยากรณ์การเกิดเกต',
        outcomeText: 'คุณได้อัลกอริทึมที่สามารถทำนายจุดเกิดเกตล่วงหน้าได้ถึง 72 ชั่วโมง!',
        statChanges: { int: 10, mana: 8, fame: 10 },
        addFlags: ['p7_research_gate_prediction'],
        nextEventId: 'p7_hnt_ch07_step3',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'เก็บกู้อุปกรณ์ควบคุมเสถียรภาพมิติต้นแบบกลับมาดัดแปลง',
        outcomeText: 'คุณได้แกนควบคุมมิติที่สามารถใช้หน่วงเวลาการเกิด Dungeon Break ได้',
        statChanges: { int: 8, mana: 10, money: 350 },
        addFlags: ['p7_research_dimension_stabilizer'],
        nextEventId: 'p7_hnt_ch07_step3',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch07_step3',
    packId: 'phase7_batch7_hunter_chains_7_12',
    title: 'กลุ่มทุนมืดที่ต้องการผูกขาดพลังงานเกต (บทที่ 3: ปริศนาต้นกำเนิดเกต)',
    world: 'hunter',
    category: 'politics',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 4,
    minAge: 19,
    maxAge: 60,
    chainId: 'p7_chain_hnt_07_gate_researcher',
    chainStep: 3,
    prerequisiteEventIds: ['p7_hnt_ch07_step2'],
    nextChainEventIds: ['p7_hnt_ch07_step4'],
    maxTriggersPerLife: 1,
    description: 'กลุ่มทุนพลังงานข้ามชาติส่งหน่วยฮันเตอร์รับจ้างบุกห้องแล็บเพื่อชิงงานวิจัยของคุณ เพราะกลัวว่าเทคโนโลยีปิดเกตและพยากรณ์เกตจะทำลายธุรกิจผูกขาดแร่มานาของพวกเขา',
    choices: [
      {
        id: 'c1',
        text: 'เปิดใช้งานอุปกรณ์สนามพลังมิติในแล็บและต่อสู้ขับไล่หน่วยรับจ้างด้วยตนเอง',
        outcomeText: 'คุณสยบฮันเตอร์รับจ้างทั้งหมดและจับกุมส่งตำรวจความมั่นคงพร้อมหลักฐานมัดตัวผู้จ้างวาน',
        statChanges: { str: 7, mana: 10, int: 6, fame: 15, hp: -10 },
        addFlags: ['p7_research_defended_lab'],
        nextEventId: 'p7_hnt_ch07_step4',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'อัปโหลดงานวิจัยขึ้นเครือข่ายสาธารณะของสมาคมฮันเตอร์ทั่วโลกทันทีเพื่อตัดไฟตั้งแต่ต้นลม',
        outcomeText: 'ข้อมูลกลายเป็นสมบัติของมนุษยชาติในพริบตา กลุ่มทุนมืดไม่อาจปกปิดหรือแย่งชิงได้อีก',
        statChanges: { int: 10, karma: 18, fame: 18 },
        addFlags: ['p7_research_open_source_hero'],
        nextEventId: 'p7_hnt_ch07_step4',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch07_step4',
    packId: 'phase7_batch7_hunter_chains_7_12',
    title: 'การปฏิวัติระบบเตือนภัยเกตระดับโลก (บทสรุป: ปริศนาต้นกำเนิดเกต)',
    world: 'hunter',
    category: 'gate',
    rarity: 'epic',
    weight: 12,
    intensityLevel: 5,
    minAge: 20,
    maxAge: 65,
    chainId: 'p7_chain_hnt_07_gate_researcher',
    chainStep: 4,
    prerequisiteEventIds: ['p7_hnt_ch07_step3'],
    maxTriggersPerLife: 1,
    description: 'การค้นพบของคุณเปลี่ยนประวัติศาสตร์โลกยุคฮันเตอร์ไปตลอดกาล มนุษยชาติสามารถรู้ล่วงหน้าและควบคุมความเสถียรของเกตได้เป็นครั้งแรก',
    choices: [
      {
        id: 'c1',
        text: 'ขึ้นเป็นผู้อำนวยการสถาบันวิจัยมิติและระบบเตือนภัยเกตแห่งชาติ (Ending A: Chief Dimensional Architect)',
        outcomeText: 'ระบบเตือนภัยของคุณช่วยชีวิตผู้คนนับแสนในแต่ละปี คุณได้รับเกียรติยศสูงสุดในวงการวิทยาศาสตร์ฮันเตอร์',
        statChanges: { int: 14, fame: 26, karma: 20, money: 1000, mood: 18 },
        addFlags: ['p7_research_ending_chief_architect']
      },
      {
        id: 'c2',
        text: 'จดสิทธิบัตรเทคโนโลยีแปลงพลังงานเกตเป็นพลังงานสะอาดหล่อเลี้ยงมหานคร (Ending B: Mana Energy Pioneer)',
        outcomeText: 'คุณกลายเป็นมหาเศรษฐีผู้กุมเทคโนโลยีพลังงานแห่งอนาคตของโลก',
        statChanges: { money: 1650, int: 12, mana: 10, fame: 22, mood: 16 },
        addFlags: ['p7_research_ending_energy_pioneer']
      }
    ]
  },

  // ============================================================================
  // CHAIN 8: THE HUNTER FAMILY (ภาระครอบครัวในโลกที่อันตราย)
  // ============================================================================
  {
    id: 'p7_hnt_ch08_step1',
    packId: 'phase7_batch7_hunter_chains_7_12',
    title: 'ค่ารักษาพยาบาลจากพิษมานาของคนในครอบครัว (บทที่ 1: เกราะกำบังของครอบครัว)',
    world: 'hunter',
    category: 'family',
    rarity: 'uncommon',
    weight: 12,
    intensityLevel: 3,
    minAge: 16,
    maxAge: 50,
    chainId: 'p7_chain_hnt_08_hunter_family',
    chainStep: 1,
    nextChainEventIds: ['p7_hnt_ch08_step2'],
    maxTriggersPerLife: 1,
    description: 'ญาติผู้ใหญ่ในครอบครัวของคุณล้มป่วยด้วย "โรคหลับใหลจากฝุ่นละอองมานา" ต้องใช้เซรุ่มสกัดจากแกนเวทบริสุทธิ์ที่มีราคาแพงระยับในการรักษาต่อเนื่องทุกเดือน',
    choices: [
      {
        id: 'c1',
        text: 'ลงชื่อรับงานเรดความเสี่ยงสูงเพื่อให้ได้เงินก้อนและสิทธิ์เบิกเซรุ่มของสมาคม',
        outcomeText: 'คุณเสี่ยงชีวิตในเกตจนได้เซรุ่มโดสแรกมารักษาคนในครอบครัวทันเวลา',
        statChanges: { str: 6, mana: 5, money: 220, karma: 10, stress: 10, hp: -8 },
        addFlags: ['p7_hfamily_high_risk_provider'],
        nextEventId: 'p7_hnt_ch08_step2',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'จ่ายค่ารักษาด้วยเงินเก็บและติดต่อขอร่วมงานวิจัยยารักษากับโรงพยาบาลฮันเตอร์ (-150 เงิน)',
        costMoney: 150,
        outcomeText: 'แพทย์ผู้เชี่ยวชาญรับคนในครอบครัวของคุณเข้าโครงการรักษาพิเศษ',
        statChanges: { int: 5, karma: 10, mood: 6 },
        addFlags: ['p7_hfamily_medical_cooperation'],
        nextEventId: 'p7_hnt_ch08_step2',
        nextEventDelayMonths: 4
      }
    ]
  },
  {
    id: 'p7_hnt_ch08_step2',
    packId: 'phase7_batch7_hunter_chains_7_12',
    title: 'สัญญาณเตือนภัยเกตใกล้บ้านพัก (บทที่ 2: เกราะกำบังของครอบครัว)',
    world: 'hunter',
    category: 'family',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 4,
    minAge: 17,
    maxAge: 53,
    chainId: 'p7_chain_hnt_08_hunter_family',
    chainStep: 2,
    prerequisiteEventIds: ['p7_hnt_ch08_step1'],
    nextChainEventIds: ['p7_hnt_ch08_step3'],
    maxTriggersPerLife: 1,
    description: 'เกตระดับ C เปิดออกห่างจากละแวกบ้านครอบครัวคุณเพียงไม่กี่ช่วงตึก หน่วยจู่โจมของเขตกำลังติดภารกิจอื่นและมอนสเตอร์ชุดแรกเริ่มมุดออกมาจากรอยแยก',
    choices: [
      {
        id: 'c1',
        text: 'พุ่งกลับไปปกป้องหน้าบ้านและสังหารมอนสเตอร์ทุกตัวที่ย่างกรายเข้าซอย',
        outcomeText: 'คุณยืนหยัดปกป้องครอบครัวและเพื่อนบ้านได้ทั้งหมดจนกระทั่งหน่วยเสริมมาถึง',
        statChanges: { str: 8, mana: 6, fame: 12, karma: 14, hp: -10 },
        addFlags: ['p7_hfamily_home_defender'],
        nextEventId: 'p7_hnt_ch08_step3',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'อพยพครอบครัวขึ้นรถหุ้มเกราะแล้วบุกเข้าไปปิดแกนเกตจากด้านในทันที',
        outcomeText: 'คุณตัดไฟตั้งแต่ต้นลมด้วยการสังหารบอสในเกตก่อนที่มันจะทะลักออกมามากกว่านี้',
        statChanges: { str: 7, int: 6, money: 380, fame: 12 },
        addFlags: ['p7_hfamily_gate_closer'],
        nextEventId: 'p7_hnt_ch08_step3',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch08_step3',
    packId: 'phase7_batch7_hunter_chains_7_12',
    title: 'น้ำอมฤตแห่งดันเจี้ยนลึก (บทที่ 3: เกราะกำบังของครอบครัว)',
    world: 'hunter',
    category: 'family',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 4,
    minAge: 18,
    maxAge: 56,
    chainId: 'p7_chain_hnt_08_hunter_family',
    chainStep: 3,
    prerequisiteEventIds: ['p7_hnt_ch08_step2'],
    nextChainEventIds: ['p7_hnt_ch08_step4'],
    maxTriggersPerLife: 1,
    description: 'คุณได้เบาะแสว่าในเกตระดับสูงที่เพิ่งเปิดใหม่ มีมอนสเตอร์พฤกษาเวทที่ดรอป "ผลึกน้ำค้างนิรันดร์" ซึ่งสามารถรักษาโรคหลับใหลจากฝุ่นมานาให้หายขาดได้อย่างถาวร',
    choices: [
      {
        id: 'c1',
        text: 'นำทีมบุกตะลุยเข้าสู่ใจกลางเกตพฤกษาเวทและชิงผลึกน้ำค้างนิรันดร์มาให้ได้',
        outcomeText: 'คุณฝ่าดงหนามเวทมนตร์และโค่นบอสพฤกษาลงได้สำเร็จ ได้ผลึกรักษาโรคมาไว้ในมือ!',
        statChanges: { str: 9, mana: 9, hp: -12, karma: 15, mood: 14 },
        addFlags: ['p7_hfamily_obtained_elixir'],
        nextEventId: 'p7_hnt_ch08_step4',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'ทุ่มเงินและแต้มผลงานสมาคมทั้งหมดเพื่อทำสัญญาแลกเปลี่ยนผลึกกับกิลด์ที่ถือสัมปทาน (-250 เงิน)',
        costMoney: 250,
        outcomeText: 'กิลด์ผู้ถือสัมปทานซาบซึ้งในความกตัญญูของคุณและมอบผลึกน้ำค้างนิรันดร์ให้ในราคามิตรภาพ',
        statChanges: { karma: 14, fame: 10, mood: 14, stress: -10 },
        addFlags: ['p7_hfamily_negotiated_elixir'],
        nextEventId: 'p7_hnt_ch08_step4',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch08_step4',
    packId: 'phase7_batch7_hunter_chains_7_12',
    title: 'บ้านที่ปลอดภัยที่สุดในโลกยุคเกต (บทสรุป: เกราะกำบังของครอบครัว)',
    world: 'hunter',
    category: 'family',
    rarity: 'epic',
    weight: 12,
    intensityLevel: 5,
    minAge: 19,
    maxAge: 62,
    chainId: 'p7_chain_hnt_08_hunter_family',
    chainStep: 4,
    prerequisiteEventIds: ['p7_hnt_ch08_step3'],
    maxTriggersPerLife: 1,
    description: 'คนในครอบครัวของคุณฟื้นตัวกลับมาแข็งแรงสมบูรณ์ 100% รอยยิ้มบนโต๊ะอาหารเย็นทำให้การต่อสู้เสี่ยงตายที่ผ่านมาของคุณมีความหมายอย่างที่สุด',
    choices: [
      {
        id: 'c1',
        text: 'ย้ายครอบครัวเข้าสู่เขตที่พักอาศัยนิรภัยระดับ S พร้อมตั้งกองทุนสวัสดิการครอบครัวฮันเตอร์ (Ending A: Guardian of the Hearth)',
        outcomeText: 'ครอบครัวของคุณอยู่อย่างร่มเย็นเป็นสุขและมั่นคงปลอดภัยตลอดไป',
        statChanges: { mood: 22, stress: -20, karma: 20, fame: 18, money: 750 },
        addFlags: ['p7_hfamily_ending_hearth_guardian']
      },
      {
        id: 'c2',
        text: 'ขยายธุรกิจผลิตยาสกัดจากผลึกน้ำค้างนิรันดร์เพื่อช่วยเหลือครอบครัวผู้ป่วยรายอื่นทั่วประเทศ (Ending B: Elixir Benefactor)',
        outcomeText: 'คุณได้ทั้งความมั่งคั่งและคำขอบคุณจากครอบครัวนับพันที่รอดพ้นจากโรคมานา',
        statChanges: { money: 1150, karma: 22, fame: 22, mood: 20 },
        addFlags: ['p7_hfamily_ending_elixir_benefactor']
      }
    ]
  },

  // ============================================================================
  // CHAIN 9: THE GUILD BETRAYAL (การหักหลังในวงการ Hunter)
  // ============================================================================
  {
    id: 'p7_hnt_ch09_step1',
    packId: 'phase7_batch7_hunter_chains_7_12',
    title: 'กับดักของพวกพ้องในเรดลับ (บทที่ 1: คมมีดข้างหลังในดันเจี้ยน)',
    world: 'hunter',
    category: 'guild',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 4,
    minAge: 18,
    maxAge: 52,
    chainId: 'p7_chain_hnt_09_guild_betrayal',
    chainStep: 1,
    nextChainEventIds: ['p7_hnt_ch09_step2'],
    maxTriggersPerLife: 1,
    description: 'หลังจากค้นพบสายแร่คริสตัลสีเลือดมูลค่ามหาศาลในเกตนอกเขตสำรวจ หัวหน้าทีมเฉพาะกิจกลับยิงเวทถล่มทางเข้าเพื่อขังคุณไว้กับฝูงมอนสเตอร์ หวังฮุบแร่ทั้งหมดและรายงานว่าคุณเสียชีวิตในหน้าที่!',
    choices: [
      {
        id: 'c1',
        text: 'เค้นพลังแฝงสังหารมอนสเตอร์ในถ้ำปิดตายและดูดซับแร่คริสตัลสีเลือดเพื่อทะลวงทางออก',
        outcomeText: 'ความโกรธแค้นและพลังงานจากแร่สีเลือดปลุกพละกำลังของคุณให้พุ่งทะยานจนพังหินถล่มออกมาได้!',
        statChanges: { str: 10, mana: 10, hp: -16, stress: 12 },
        addFlags: ['p7_betrayal_blood_crystal_survivor'],
        nextEventId: 'p7_hnt_ch09_step2',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'ใช้ช่องลมใต้ดินลอบหนีออกมาพร้อมกล่องบันทึกเสียงการสนทนาของกลุ่มผู้ทรยศ',
        outcomeText: 'คุณรอดชีวิตออกมาเงียบๆ ในขณะที่พวกคนทรยศกำลังจัดงานแถลงข่าวไว้อาลัยจอมปลอม',
        statChanges: { int: 9, mana: 6, stress: 8 },
        addFlags: ['p7_betrayal_ghost_witness'],
        nextEventId: 'p7_hnt_ch09_step2',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch09_step2',
    packId: 'phase7_batch7_hunter_chains_7_12',
    title: 'การกลับมาของผู้ที่ถูกระบุว่าตายในเกต (บทที่ 2: คมมีดข้างหลังในดันเจี้ยน)',
    world: 'hunter',
    category: 'guild',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 4,
    minAge: 18,
    maxAge: 55,
    chainId: 'p7_chain_hnt_09_guild_betrayal',
    chainStep: 2,
    prerequisiteEventIds: ['p7_hnt_ch09_step1'],
    nextChainEventIds: ['p7_hnt_ch09_step3'],
    maxTriggersPerLife: 1,
    description: 'กลุ่มคนทรยศกำลังนำแร่คริสตัลสีเลือดไปประมูลขายในตลาดมืดเพื่อฟอกเงิน คุณเตรียมแผนการเอาคืนอย่างสาสม',
    choices: [
      {
        id: 'c1',
        text: 'บุกกลางงานประมูลใต้ดิน จัดการลูกน้องคนทรยศและยึดแร่คริสตัลทั้งหมดกลับคืนมา',
        outcomeText: 'ผู้ร่วมงานประมูลแตกตื่นเมื่อเห็นคนที่คิดว่าตายไปแล้วกลับมาพร้อมพลังที่เหนือกว่าเดิมหลายขุม!',
        statChanges: { str: 8, money: 550, fame: 12 },
        addFlags: ['p7_betrayal_reclaimed_loot'],
        nextEventId: 'p7_hnt_ch09_step3',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'ร่วมมือกับอัยการพิเศษของสมาคมฮันเตอร์ดักอายัดบัญชีและจับกุมเครือข่ายฟอกเงินทั้งหมด',
        outcomeText: 'ทรัพย์สินของกลุ่มคนทรยศถูกอายัดเกลี้ยง สร้างความตื่นตระหนกไปถึงผู้บงการระดับสูง',
        statChanges: { int: 9, fame: 14, karma: 10, money: 350 },
        addFlags: ['p7_betrayal_legal_strike'],
        nextEventId: 'p7_hnt_ch09_step3',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch09_step3',
    packId: 'phase7_batch7_hunter_chains_7_12',
    title: 'การดวลชำระแค้นบนดาดฟ้าตึกกิลด์ (บทที่ 3: คมมีดข้างหลังในดันเจี้ยน)',
    world: 'hunter',
    category: 'guild',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 5,
    minAge: 19,
    maxAge: 58,
    chainId: 'p7_chain_hnt_09_guild_betrayal',
    chainStep: 3,
    prerequisiteEventIds: ['p7_hnt_ch09_step2'],
    nextChainEventIds: ['p7_hnt_ch09_step4'],
    maxTriggersPerLife: 1,
    description: 'อดีตหัวหน้าทีมผู้หักหลังคุณจนตรอกบนดาดฟ้าตึกกิลด์ท่ามกลางสายฝน เขากลืนยาบูสต์มานาต้องห้ามเพื่อหวังสังหารคุณปิดปากเป็นครั้งสุดท้าย',
    choices: [
      {
        id: 'c1',
        text: 'เข้าปะทะและบดขยี้พลังยาต้องห้ามของคนทรยศให้พ่ายแพ้อย่างหมดรูป',
        outcomeText: 'คุณซัดอดีตหัวหน้าทีมล้มคว่ำลงกับพื้นดาดฟ้าก่อนที่เฮลิคอปเตอร์ของสมาคมจะลงจอดจับกุม',
        statChanges: { str: 10, mana: 8, fame: 18, hp: -10, stress: -12 },
        addFlags: ['p7_betrayal_crushed_traitor'],
        nextEventId: 'p7_hnt_ch09_step4',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'สกัดจุดตัดการไหลเวียนมานาของเขาอย่างเยือกเย็นและถ่ายทอดสดคำสารภาพสู่สาธารณะ',
        outcomeText: 'ประชาชนทั้งประเทศได้เห็นธาตุแท้ของคนทรยศและยกย่องคุณเป็นผู้ผดุงความยุติธรรม',
        statChanges: { int: 9, mana: 8, fame: 20, karma: 12, stress: -15 },
        addFlags: ['p7_betrayal_broadcast_confession'],
        nextEventId: 'p7_hnt_ch09_step4',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch09_step4',
    packId: 'phase7_batch7_hunter_chains_7_12',
    title: 'ผู้พิพากษาแห่งวงการฮันเตอร์ (บทสรุป: คมมีดข้างหลังในดันเจี้ยน)',
    world: 'hunter',
    category: 'guild',
    rarity: 'epic',
    weight: 12,
    intensityLevel: 5,
    minAge: 20,
    maxAge: 62,
    chainId: 'p7_chain_hnt_09_guild_betrayal',
    chainStep: 4,
    prerequisiteEventIds: ['p7_hnt_ch09_step3'],
    maxTriggersPerLife: 1,
    description: 'คดีหักหลังในดันเจี้ยนนำไปสู่การกวาดล้างอาชญากรรมในเกตครั้งใหญ่ที่สุดของประเทศ และทรัพย์สินของกิลด์คนทรยศถูกโอนมาเป็นค่าชดเชยให้แก่คุณ',
    choices: [
      {
        id: 'c1',
        text: 'เข้าเทคโอเวอร์ทรัพย์สินกิลด์เดิมทั้งหมดและเปลี่ยนชื่อเป็นกิลด์แห่งใหม่ภายใต้กฎเหล็กของคุณ (Ending A: Sovereign of the Reborn Guild)',
        outcomeText: 'คุณครอบครองตึกกิลด์และสัมปทานเหมืองแร่ทั้งหมด กลายเป็นผู้ทรงอิทธิพลที่ไม่มีใครกล้าหักหลังอีก',
        statChanges: { money: 1500, fame: 24, str: 10, mood: 18 },
        addFlags: ['p7_betrayal_ending_guild_takeover']
      },
      {
        id: 'c2',
        text: 'ขึ้นเป็นหัวหน้าหน่วยปราบปรามอาชญากรรมในดันเจี้ยน (Dungeon Crime Tribunal) (Ending B: High Inquisitor of Hunters)',
        outcomeText: 'คุณได้รับอำนาจสูงสุดในการตรวจสอบและลงทัณฑ์ฮันเตอร์ที่ก่ออาชญากรรมในเกตทั่วประเทศ',
        statChanges: { fame: 26, karma: 20, int: 10, money: 950, mood: 20 },
        addFlags: ['p7_betrayal_ending_high_inquisitor']
      }
    ]
  },

  // ============================================================================
  // CHAIN 10: THE SECOND AWAKENING (การตื่นรู้ครั้งที่สองที่มีความเสี่ยงสูง)
  // ============================================================================
  {
    id: 'p7_hnt_ch10_step1',
    packId: 'phase7_batch7_hunter_chains_7_12',
    title: 'สัญญาณชีพจรมานาเกินขีดจำกัด (บทที่ 1: การตื่นรู้ครั้งที่สอง)',
    world: 'hunter',
    category: 'awakening',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 4,
    minAge: 20,
    maxAge: 55,
    chainId: 'p7_chain_hnt_10_second_awakening',
    chainStep: 1,
    nextChainEventIds: ['p7_hnt_ch10_step2'],
    maxTriggersPerLife: 1,
    description: 'หลังจากผ่านสมรภูมิเกตมานับไม่ถ้วน หัวใจและแกนมานาในร่างของคุณเริ่มเต้นเป็นจังหวะที่สอง แพทย์ผู้เชี่ยวชาญของสมาคมระบุว่าคุณมีโอกาสเกิด "การตื่นรู้ครั้งที่สอง" (Second Awakening) ซึ่งมีโอกาสเกิดเพียงหนึ่งในแสนคน!',
    choices: [
      {
        id: 'c1',
        text: 'เตรียมร่างกายด้วยการลงดันเจี้ยนระดับสูงเพื่อกระตุ้นแรงกดดันมานาตามธรรมชาติ',
        outcomeText: 'แรงกดดันจากการต่อสู้จริงทำให้ผนึกขีดจำกัดแรกในร่างกายของคุณเริ่มปริร้าวออก',
        statChanges: { str: 8, mana: 9, hp: -8 },
        addFlags: ['p7_second_awake_combat_catalyst'],
        nextEventId: 'p7_hnt_ch10_step2',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'เข้าแคปซูลควบคุมความเข้มข้นมานาของศูนย์วิจัยเพื่อเตรียมความพร้อมอย่างปลอดภัย (-160 เงิน)',
        costMoney: 160,
        outcomeText: 'เซลล์ในร่างกายของคุณค่อยๆ ปรับตัวรับความจุพลังงานระดับแรงก์ S ได้อย่างเสถียร',
        statChanges: { mana: 10, int: 6, hp: 6 },
        addFlags: ['p7_second_awake_scientific_prep'],
        nextEventId: 'p7_hnt_ch10_step2',
        nextEventDelayMonths: 4
      }
    ]
  },
  {
    id: 'p7_hnt_ch10_step2',
    packId: 'phase7_batch7_hunter_chains_7_12',
    title: 'พายุพลังงานในห้วงจิต (บทที่ 2: การตื่นรู้ครั้งที่สอง)',
    world: 'hunter',
    category: 'awakening',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 4,
    minAge: 20,
    maxAge: 58,
    chainId: 'p7_chain_hnt_10_second_awakening',
    chainStep: 2,
    prerequisiteEventIds: ['p7_hnt_ch10_step1'],
    nextChainEventIds: ['p7_hnt_ch10_step3'],
    maxTriggersPerLife: 1,
    description: 'กระบวนการตื่นรู้ครั้งที่สองเริ่มต้นขึ้น! พลังงานมหาศาลทะลักเข้าสู่เส้นเลือดและห้วงจิตของคุณจนเกิดภาพนิมิตของขุมพลังสองสายที่ต้องเลือกหลอมรวม',
    choices: [
      {
        id: 'c1',
        text: 'หลอมรวมพลังสาย "กายาเทพอสูร" ที่เปลี่ยนทุกอณูกล้ามเนื้อให้ทรงพลังเหนือขีดจำกัดมนุษย์',
        outcomeText: 'พละกำลังและความเร็วของคุณพุ่งทะลุเพดานการวัดของเครื่องมือทั่วไป!',
        statChanges: { str: 14, hp: 14, mana: 6, stress: 10 },
        addFlags: ['p7_second_awake_physical_overlord'],
        nextEventId: 'p7_hnt_ch10_step3',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'หลอมรวมพลังสาย "จักรพรรดิอาณาเขตมานา" ที่ควบคุมมิติและพลังงานรอบตัวได้ดั่งใจนึก',
        outcomeText: 'คลื่นมานาของคุณแผ่ออกเป็นอาณาเขตทรงกลมที่สะกดทุกสรรพสิ่งในรัศมีร้อยเมตร!',
        statChanges: { mana: 18, int: 10, stress: 10 },
        addFlags: ['p7_second_awake_mana_monarch'],
        nextEventId: 'p7_hnt_ch10_step3',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch10_step3',
    packId: 'phase7_batch7_hunter_chains_7_12',
    title: 'การทดสอบพลังใหม่ในเกตสีแดง (บทที่ 3: การตื่นรู้ครั้งที่สอง)',
    world: 'hunter',
    category: 'gate',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 5,
    minAge: 21,
    maxAge: 60,
    chainId: 'p7_chain_hnt_10_second_awakening',
    chainStep: 3,
    prerequisiteEventIds: ['p7_hnt_ch10_step2'],
    nextChainEventIds: ['p7_hnt_ch10_step4'],
    maxTriggersPerLife: 1,
    description: 'ทันทีที่คุณลืมตาตื่นจากการตื่นรู้ครั้งที่สอง สัญญาณเตือนภัยระดับสูงสุดก็ดังขึ้น เกตสีแดงระดับ A+ กำลังจะแตกออกและทีมจู่โจมหลักยังเดินทางมาไม่ถึง',
    choices: [
      {
        id: 'c1',
        text: 'ก้าวเข้าไปในเกตสีแดงเพียงลำพังเพื่อทดสอบขุมพลังแห่งการตื่นรู้ครั้งที่สอง!',
        outcomeText: 'คุณกวาดล้างกองทัพมอนสเตอร์และสังหารบอสเกตสีแดงด้วยตัวคนเดียวภายในเวลาไม่ถึงครึ่งชั่วโมง!',
        statChanges: { str: 12, mana: 12, fame: 22, money: 700 },
        addFlags: ['p7_second_awake_solo_red_gate'],
        nextEventId: 'p7_hnt_ch10_step4',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'กางอาณาเขตพลังเสริมความแข็งแกร่งให้ทีมป้องกันเมืองทั้งหมดแล้วบุกเคลียร์เกตพร้อมกัน',
        outcomeText: 'พลังของคุณยกระดับฮันเตอร์ทั้งหน่วยให้แข็งแกร่งขึ้นจนบดขยี้เกตสีแดงได้อย่างไร้ความสูญเสีย',
        statChanges: { mana: 12, int: 8, fame: 20, karma: 16, money: 550 },
        addFlags: ['p7_second_awake_commander_aura'],
        nextEventId: 'p7_hnt_ch10_step4',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch10_step4',
    packId: 'phase7_batch7_hunter_chains_7_12',
    title: 'ทำเนียบฮันเตอร์ระดับชาติ (บทสรุป: การตื่นรู้ครั้งที่สอง)',
    world: 'hunter',
    category: 'awakening',
    rarity: 'epic',
    weight: 12,
    intensityLevel: 5,
    minAge: 22,
    maxAge: 65,
    chainId: 'p7_chain_hnt_10_second_awakening',
    chainStep: 4,
    prerequisiteEventIds: ['p7_hnt_ch10_step3'],
    maxTriggersPerLife: 1,
    description: 'คณะกรรมการฮันเตอร์นานาชาติประกาศรับรองการตื่นรู้ครั้งที่สองของคุณอย่างเป็นทางการ พร้อมปรับระดับแรงก์และสถานะของคุณสู่จุดสูงสุดของประเทศ',
    choices: [
      {
        id: 'c1',
        text: 'รับตำแหน่งฮันเตอร์ยุทธศาสตร์ระดับชาติ (National-Level Authority) ผู้มีสิทธิ์เหนือกฎหมายเกต (Ending A: National Apex Hunter)',
        outcomeText: 'คุณก้าวขึ้นเป็นขุมกำลังระดับประเทศที่รัฐบาลและกิลด์ทั่วโลกต้องให้ความเคารพยำเกรง',
        statChanges: { str: 14, mana: 16, fame: 30, money: 1600, mood: 20 },
        addFlags: ['p7_second_awake_ending_national_level']
      },
      {
        id: 'c2',
        text: 'คงสถานะฮันเตอร์อิสระระดับตำนานและถ่ายทอดวิธีปลดล็อกศักยภาพให้ผู้มีพรสวรรค์รุ่นใหม่ (Ending B: Awakened Mentor Legend)',
        outcomeText: 'คุณใช้ชีวิตอย่างอิสระมั่งคั่งและได้รับการเชิดชูในฐานะผู้บุกเบิกขีดจำกัดใหม่ของมนุษยชาติ',
        statChanges: { mana: 14, int: 12, fame: 26, karma: 20, money: 1200, mood: 22, stress: -18 },
        addFlags: ['p7_second_awake_ending_legend_mentor']
      }
    ]
  },

  // ============================================================================
  // CHAIN 11: THE FALLEN S-RANK (ตำนาน Hunter ที่ล่มสลาย)
  // ============================================================================
  {
    id: 'p7_hnt_ch11_step1',
    packId: 'phase7_batch7_hunter_chains_7_12',
    title: 'อดีตฮันเตอร์แรงก์ S ในตรอกสลัม (บทที่ 1: ราชสีห์ผู้บาดเจ็บ)',
    world: 'hunter',
    category: 'mentor',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 3,
    minAge: 16,
    maxAge: 50,
    chainId: 'p7_chain_hnt_11_fallen_s_rank',
    chainStep: 1,
    nextChainEventIds: ['p7_hnt_ch11_step2'],
    maxTriggersPerLife: 1,
    description: 'คุณบังเอิญพบ "กัปตันภาคิน" อดีตฮันเตอร์แรงก์ S รุ่นบุกเบิกที่หายตัวไปหลังเหตุการณ์เกตยักษ์เมื่อสิบปีก่อน ปัจจุบันเขาอาศัยอยู่ในโรงฝึกเก่าๆ ด้วยอาการแกนมานาร้าวเรื้อรัง',
    choices: [
      {
        id: 'c1',
        text: 'นำยารักษาและอาหารไปคารวะ พร้อมขอรับการชี้แนะประสบการณ์รบจริง (-90 เงิน)',
        costMoney: 90,
        outcomeText: 'กัปตันภาคินเห็นความจริงใจของคุณ จึงยอมสอนเทคนิคการอ่านจังหวะสังหารระดับแรงก์ S ให้',
        statChanges: { str: 7, int: 6, karma: 8 },
        addFlags: ['p7_fallen_s_disciple'],
        nextEventId: 'p7_hnt_ch11_step2',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'ช่วยตรวจสอบอาการแกนมานาร้าวของเขาเพื่อหาทางรักษาด้วยเทคโนโลยีสมัยใหม่',
        outcomeText: 'คุณพบว่าอาการของเขาเกิดจากเศษผลึกคำสาปของบอสในอดีตที่ยังฝังอยู่ใกล้หัวใจ',
        statChanges: { int: 8, mana: 5, karma: 10 },
        addFlags: ['p7_fallen_s_healer_ally'],
        nextEventId: 'p7_hnt_ch11_step2',
        nextEventDelayMonths: 4
      }
    ]
  },
  {
    id: 'p7_hnt_ch11_step2',
    packId: 'phase7_batch7_hunter_chains_7_12',
    title: 'ความจริงของโศกนาฏกรรมเมื่อสิบปีก่อน (บทที่ 2: ราชสีห์ผู้บาดเจ็บ)',
    world: 'hunter',
    category: 'mentor',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 4,
    minAge: 17,
    maxAge: 53,
    chainId: 'p7_chain_hnt_11_fallen_s_rank',
    chainStep: 2,
    prerequisiteEventIds: ['p7_hnt_ch11_step1'],
    nextChainEventIds: ['p7_hnt_ch11_step3'],
    maxTriggersPerLife: 1,
    description: 'กัปตันภาคินเล่าความจริงว่าเมื่อสิบปีก่อน เขาไม่ได้หนีทัพอย่างที่ข่าวลือประโคม แต่เขายอมรับคำสาปของบอสแทนทีมเรดรุ่นน้อง ซึ่งปัจจุบันคนเหล่านั้นกลายเป็นผู้บริหารกิลด์ใหญ่ที่ลืมบุญคุณ',
    choices: [
      {
        id: 'c1',
        text: 'ฝึกฝนเคล็ดวิชาลับของกัปตันภาคินจนแตกฉานเพื่อเตรียมทวงคืนเกียรติยศให้ท่าน',
        outcomeText: 'คุณสืบทอดกระบวนท่า "ผ่ามิติอัสนี" ของกัปตันภาคินได้อย่างสมบูรณ์แบบ',
        statChanges: { str: 10, mana: 8, fame: 8 },
        addFlags: ['p7_fallen_s_inherited_style'],
        nextEventId: 'p7_hnt_ch11_step3',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'ตามหาแกนเวทบริสุทธิ์มาผ่าตัดสลายเศษคำสาปออกจากหัวใจของกัปตันภาคิน (-180 เงิน)',
        costMoney: 180,
        outcomeText: 'การสลายคำสาปสำเร็จ! พลังระดับแรงก์ S ของกัปตันภาคินเริ่มฟื้นคืนกลับมาอีกครั้ง',
        statChanges: { mana: 8, int: 7, karma: 16 },
        addFlags: ['p7_fallen_s_restored_power'],
        nextEventId: 'p7_hnt_ch11_step3',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch11_step3',
    packId: 'phase7_batch7_hunter_chains_7_12',
    title: 'การกลับมาของบอสอสูรคู่แค้น (บทที่ 3: ราชสีห์ผู้บาดเจ็บ)',
    world: 'hunter',
    category: 'gate',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 5,
    minAge: 18,
    maxAge: 56,
    chainId: 'p7_chain_hnt_11_fallen_s_rank',
    chainStep: 3,
    prerequisiteEventIds: ['p7_hnt_ch11_step2'],
    nextChainEventIds: ['p7_hnt_ch11_step4'],
    maxTriggersPerLife: 1,
    description: 'เกตระดับ S ประเภทเดียวกับเมื่อสิบปีก่อนเปิดออกกลางอ่าว! เหล่าผู้บริหารกิลด์ที่เคยทิ้งกัปตันภาคินกำลังพ่ายแพ้หมดรูปต่อหน้ากล้องถ่ายทอดสด คุณและกัปตันภาคินก้าวเข้าสู่สนามรบพร้อมกัน',
    choices: [
      {
        id: 'c1',
        text: 'ประสานกระบวนท่าคู่ศิษย์อาจารย์ ผ่าบอสอสูรขาดเป็นสองท่อนกลางสมรภูมิ!',
        outcomeText: 'ภาพศิษย์และอดีตตำนานแรงก์ S ร่วมกันสังหารบอสสะกดสายตาผู้ชมทั้งประเทศ!',
        statChanges: { str: 12, mana: 10, fame: 22, karma: 14, hp: -10 },
        addFlags: ['p7_fallen_s_dual_strike_victory'],
        nextEventId: 'p7_hnt_ch11_step4',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'เข้าช่วยชีวิตเหล่าผู้บริหารกิลด์ที่เคยเนรคุณจนพวกเขาก้มกราบขอขมากัปตันภาคินกลางรายการสด',
        outcomeText: 'ความจริงเมื่อสิบปีก่อนถูกเปิดเผยต่อสาธารณชน เกียรติยศของกัปตันภาคินได้รับคืนมาอย่างบริบูรณ์',
        statChanges: { fame: 20, karma: 20, int: 6, money: 500 },
        addFlags: ['p7_fallen_s_truth_vindicated'],
        nextEventId: 'p7_hnt_ch11_step4',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch11_step4',
    packId: 'phase7_batch7_hunter_chains_7_12',
    title: 'ผู้สืบทอดตำนานแรงก์ S (บทสรุป: ราชสีห์ผู้บาดเจ็บ)',
    world: 'hunter',
    category: 'mentor',
    rarity: 'epic',
    weight: 12,
    intensityLevel: 5,
    minAge: 19,
    maxAge: 62,
    chainId: 'p7_chain_hnt_11_fallen_s_rank',
    chainStep: 4,
    prerequisiteEventIds: ['p7_hnt_ch11_step3'],
    maxTriggersPerLife: 1,
    description: 'สมาคมฮันเตอร์จัดพิธีคืนยศและเหรียญเกียรติยศสูงสุดให้แก่กัปตันภาคิน ท่ามกลางแสงแฟลช ท่านได้ประกาศมอบเสื้อคลุมและตำแหน่งผู้สืบทอดอย่างเป็นทางการให้แก่คุณ',
    choices: [
      {
        id: 'c1',
        text: 'รับสืบทอดฉายาและอาวุธประจำตัวของกัปตันภาคิน ขึ้นเป็นเสาหลักคนใหม่ของวงการ (Ending A: Heir to the S-Rank Legend)',
        outcomeText: 'คุณได้รับศาสตราวุธระดับ S และบารมีของตำนานรุ่นบุกเบิกมาอย่างเต็มภาคภูมิ',
        statChanges: { str: 14, mana: 12, fame: 26, money: 1100, mood: 20 },
        addFlags: ['p7_fallen_s_ending_legend_heir']
      },
      {
        id: 'c2',
        text: 'ร่วมกับกัปตันภาคินก่อตั้งวิทยาลัยฝึกสอนฮันเตอร์สายคุณธรรมและยุทธวิธีจริง (Ending B: Academy of the Unbroken)',
        outcomeText: 'วิทยาลัยของพวกคุณผลิตฮันเตอร์น้ำดีออกปกป้องบ้านเมืองรุ่นแล้วรุ่นเล่า',
        statChanges: { fame: 24, karma: 24, int: 10, money: 850, mood: 22, stress: -18 },
        addFlags: ['p7_fallen_s_ending_academy_founder']
      }
    ]
  },

  // ============================================================================
  // CHAIN 12: THE LAST GATE (มหาวิกฤต Gate ที่ตัดสินชะตาเมือง)
  // ============================================================================
  {
    id: 'p7_hnt_ch12_step1',
    packId: 'phase7_batch7_hunter_chains_7_12',
    title: 'รอยแยกสุริยุปราคาเหนือมหานคร (บทที่ 1: มหาวิกฤตเกตสุดท้าย)',
    world: 'hunter',
    category: 'gate',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 5,
    minAge: 20,
    maxAge: 65,
    chainId: 'p7_chain_hnt_12_last_gate',
    chainStep: 1,
    nextChainEventIds: ['p7_hnt_ch12_step2'],
    maxTriggersPerLife: 1,
    description: 'ท้องฟ้าเหนือมหานครมืดมิดลงเมื่อ "เกตระดับภัยพิบัติสีทองคำดำ" ขนาดความยาวหลายกิโลเมตรเปิดออกเหนือก้อนเมฆ สมาคมฮันเตอร์ประกาศภาวะฉุกเฉินสูงสุดและเรียกตัวคุณเข้าศูนย์บัญชาการร่วม',
    choices: [
      {
        id: 'c1',
        text: 'รับตำแหน่งผู้บัญชาการกองกำลังผสมแนวหน้า เตรียมตั้งรับคลื่นอสูรระลอกแรก',
        outcomeText: 'ฮันเตอร์จากทุกกิลด์ยอมวางความขัดแย้งและจัดทัพตามคำสั่งของคุณอย่างพร้อมเพรียง',
        statChanges: { str: 8, fame: 14, karma: 10 },
        addFlags: ['p7_last_gate_vanguard_commander'],
        nextEventId: 'p7_hnt_ch12_step2',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'วางโครงข่ายเสาบาเรียมานารอบเขตที่อยู่อาศัยเพื่อคุ้มครองพลเรือนหลายล้านคน',
        outcomeText: 'บาเรียป้องกันเมืองถูกติดตั้งเสร็จสมบูรณ์ก่อนที่ฝนอุกกาบาตมานาจะตกลงมา',
        statChanges: { int: 10, mana: 10, karma: 14, fame: 12 },
        addFlags: ['p7_last_gate_city_shield_architect'],
        nextEventId: 'p7_hnt_ch12_step2',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch12_step2',
    packId: 'phase7_batch7_hunter_chains_7_12',
    title: 'ศึกป้องกันมหานครสามวันสามคืน (บทที่ 2: มหาวิกฤตเกตสุดท้าย)',
    world: 'hunter',
    category: 'gate',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 5,
    minAge: 20,
    maxAge: 68,
    chainId: 'p7_chain_hnt_12_last_gate',
    chainStep: 2,
    prerequisiteEventIds: ['p7_hnt_ch12_step1'],
    nextChainEventIds: ['p7_hnt_ch12_step3'],
    maxTriggersPerLife: 1,
    description: 'กองทัพมังกรเงาและขุนพลอสูรทะลักลงมาจากฟากฟ้า เสียงระเบิดและแสงเวทสว่างวาบไปทั่วตึกระฟ้าตลอดสามวันสามคืน แนวป้องกันฝั่งตะวันตกกำลังจะพังทลาย',
    choices: [
      {
        id: 'c1',
        text: 'พุ่งทะยานเข้าสู่จุดปะทะที่หนักที่สุดและสังหารขุนพลมังกรเงาสามตัวรวด!',
        outcomeText: 'วีรกรรมการสังหารขุนพลอสูรของคุณปลุกขวัญและกำลังใจให้ฮันเตอร์ทั้งเมืองลุกขึ้นสู้!',
        statChanges: { str: 12, mana: 10, fame: 20, hp: -16 },
        addFlags: ['p7_last_gate_dragon_slayer'],
        nextEventId: 'p7_hnt_ch12_step3',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'เชื่อมโยงแกนพลังงานของตึกกิลด์ทั้งหมดเข้าด้วยกันเพื่อยิงปืนใหญ่มานาทำลายทัพฟ้าศัตรู',
        outcomeText: 'ลำแสงมานามหึมากวาดล้างฝูงบินอสูรเหนือน่านฟ้าจนเปิดทางเข้าสู่ใจกลางเกตได้สำเร็จ!',
        statChanges: { int: 12, mana: 12, fame: 18, karma: 12 },
        addFlags: ['p7_last_gate_orbital_mana_cannon'],
        nextEventId: 'p7_hnt_ch12_step3',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch12_step3',
    packId: 'phase7_batch7_hunter_chains_7_12',
    title: 'บุกทะลวงสู่บัลลังก์จักรพรรดิมิติ (บทที่ 3: มหาวิกฤตเกตสุดท้าย)',
    world: 'hunter',
    category: 'gate',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 5,
    minAge: 21,
    maxAge: 70,
    chainId: 'p7_chain_hnt_12_last_gate',
    chainStep: 3,
    prerequisiteEventIds: ['p7_hnt_ch12_step2'],
    nextChainEventIds: ['p7_hnt_ch12_step4'],
    maxTriggersPerLife: 1,
    description: 'คุณนำหน่วยจู่โจมหัวกะทิบุกขึ้นไปถึงใจกลางเกตลอยฟ้า และเผชิญหน้ากับ "จักรพรรดิแห่งความว่างเปล่า" ต้นตอที่คอยเปิดเกตคุกคามโลกมนุษย์มาตลอดหลายทศวรรษ',
    choices: [
      {
        id: 'c1',
        text: 'รวมพลังทั้งหมดไว้ที่การโจมตีสุดท้าย พุ่งทะลวงทำลายแกนหัวใจของจักรพรรดิมิติ!',
        outcomeText: 'คมอาวุธและมานาของคุณเจาะทะลุเกราะมิติ สังหารบอสระดับภัยพิบัติลงได้สำเร็จ!',
        statChanges: { str: 14, mana: 14, fame: 25, hp: -18 },
        addFlags: ['p7_last_gate_monarch_slain'],
        nextEventId: 'p7_hnt_ch12_step4',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'ใช้ค่ายกลย้อนรอยมิติ ผนึกจักรพรรดิแห่งความว่างเปล่าและดูดกลืนพลังเกตทั้งหมดมาเสริมบาเรียโลก',
        outcomeText: 'จักรพรรดิมิติถูกผนึกชั่วนิรันดร์ และพลังงานของมันถูกแปรสภาพเป็นเกราะคุ้มครองโลกมนุษย์!',
        statChanges: { int: 14, mana: 16, fame: 24, karma: 18 },
        addFlags: ['p7_last_gate_monarch_sealed'],
        nextEventId: 'p7_hnt_ch12_step4',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch12_step4',
    packId: 'phase7_batch7_hunter_chains_7_12',
    title: 'รุ่งอรุณของโลกที่ปลอดภัยจากวิกฤตเกต (บทสรุป: มหาวิกฤตเกตสุดท้าย)',
    world: 'hunter',
    category: 'gate',
    rarity: 'legendary',
    weight: 12,
    intensityLevel: 5,
    minAge: 22,
    maxAge: 75,
    chainId: 'p7_chain_hnt_12_last_gate',
    chainStep: 4,
    prerequisiteEventIds: ['p7_hnt_ch12_step3'],
    maxTriggersPerLife: 1,
    description: 'รอยแยกสีทองคำดำบนท้องฟ้าค่อยๆ สลายกลายเป็นละอองแสงสีขาวบริสุทธิ์ แสงอาทิตย์ยามเช้าสาดส่องลงสู่มหานครท่ามกลางเสียงโห่ร้องด้วยความยินดีของประชาชนนับล้าน',
    choices: [
      {
        id: 'c1',
        text: 'รับการสดุดีในฐานะวีรบุรุษผู้กอบกู้มหานครและขึ้นเป็นประธานสภาฮันเตอร์สูงสุด (Ending A: Savior of the Metropolis)',
        outcomeText: 'อนุสาวรีย์ของคุณถูกสร้างขึ้นใจกลางเมืองหลวง ชื่อของคุณกลายเป็นตำนานสูงสุดแห่งยุคฮันเตอร์',
        statChanges: { fame: 35, money: 1800, karma: 25, mood: 25, stress: -20 },
        addFlags: ['p7_last_gate_ending_metropolis_savior']
      },
      {
        id: 'c2',
        text: 'วางอาวุธหลังจบศึกใหญ่และกลับไปใช้ชีวิตอย่างสงบสุขพร้อมบำเหน็จเกียรติยศตลอดชีพ (Ending B: Dawn After the Storm)',
        outcomeText: 'คุณได้ใช้ชีวิตที่เหลืออย่างมั่งคั่งและเปี่ยมสุข ภายใต้ท้องฟ้าที่ปลอดโปร่งด้วยฝีมือของคุณเอง',
        statChanges: { money: 1500, hp: 20, mood: 28, stress: -25, fame: 28, karma: 22 },
        addFlags: ['p7_last_gate_ending_peaceful_legend']
      }
    ]
  }
];
