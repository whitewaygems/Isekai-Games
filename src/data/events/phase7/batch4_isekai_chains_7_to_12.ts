import { Phase7CompactEventSpec } from './normalizer';

/**
 * PHASE 7 — BATCH 4: ISEKAI STORY CHAINS 7 TO 12 (24 EVENTS — 6 CHAINS × 4 NODES)
 * Chains:
 * 7. THE GUILD RIVALRY (p7_isk_ch07_step1..4) — ความขัดแย้งระหว่างสองกิลด์ใหญ่
 * 8. THE LOST MASTER (p7_isk_ch08_step1..4) — ตามหาอาจารย์ที่หายตัวไป
 * 9. THE ROYAL SUCCESSION (p7_isk_ch09_step1..4) — วิกฤตผู้สืบทอดราชบัลลังก์
 * 10. THE ANCIENT RUINS (p7_isk_ch10_step1..4) — โบราณสถานใต้ดินที่ซ่อนความจริงของโลก
 * 11. THE FAMILY LEGACY (p7_isk_ch11_step1..4) — การสืบทอดเจตนารมณ์และชื่อเสียงของตระกูล
 * 12. THE DEMON TREATY (p7_isk_ch12_step1..4) — ทางเลือกระหว่างสงครามหรือการเจรจาเผ่าพันธุ์
 */
export const PHASE7_BATCH4_ISEKAI_CHAINS_7_12: Phase7CompactEventSpec[] = [
  // ============================================================================
  // CHAIN 7: THE GUILD RIVALRY (ความขัดแย้งระหว่างสองกิลด์ใหญ่)
  // ============================================================================
  {
    id: 'p7_isk_ch07_step1',
    packId: 'phase7_batch4_isekai_chains_7_12',
    title: 'ศึกชิงสิทธิ์สำรวจหุบเขามังกรหลับ (บทที่ 1: ศึกสองกิลด์ใหญ่)',
    world: 'isekai',
    category: 'guild',
    rarity: 'uncommon',
    weight: 12,
    intensityLevel: 3,
    minAge: 15,
    maxAge: 50,
    chainId: 'p7_chain_isk_07_guild_rivalry',
    chainStep: 1,
    nextChainEventIds: ['p7_isk_ch07_step2'],
    maxTriggersPerLife: 1,
    description: 'กิลด์นักผจญภัย "คมเขี้ยวสีชาด" และกิลด์ "ปีกแห่งรุ่งอรุณ" เปิดศึกแย่งชิงสัมปทานการสำรวจหุบเขามังกรหลับ ทั้งสองฝ่ายต่างต้องการดึงตัวคุณเข้าเป็นกำลังหลัก',
    choices: [
      {
        id: 'c1',
        text: 'เข้าร่วมฝ่าย "คมเขี้ยวสีชาด" ที่เน้นพลังบุกทะลวงและแบ่งผลประโยชน์สูง',
        outcomeText: 'หัวหน้ากิลด์คมเขี้ยวสีชาดมอบอาวุธเสริมเวทและเงินกินเปล่าให้คุณออกนำทีมสำรวจ',
        statChanges: { str: 6, money: 250, fame: 6 },
        addFlags: ['p7_guild_rivalry_crimson_fang'],
        nextEventId: 'p7_isk_ch07_step2',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'เข้าร่วมฝ่าย "ปีกแห่งรุ่งอรุณ" ที่เน้นการทำงานเป็นทีมและการปกป้องเมือง',
        outcomeText: 'สมาชิกกิลด์ปีกแห่งรุ่งอรุณต้อนรับคุณอย่างอบอุ่นและแบ่งปันแผนที่โบราณให้',
        statChanges: { int: 5, mana: 5, karma: 6, fame: 6 },
        addFlags: ['p7_guild_rivalry_dawn_wing'],
        nextEventId: 'p7_isk_ch07_step2',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_isk_ch07_step2',
    packId: 'phase7_batch4_isekai_chains_7_12',
    title: 'การก่อวินาศกรรมในค่ายพักแรม (บทที่ 2: ศึกสองกิลด์ใหญ่)',
    world: 'isekai',
    category: 'guild',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 3,
    minAge: 15,
    maxAge: 53,
    chainId: 'p7_chain_isk_07_guild_rivalry',
    chainStep: 2,
    prerequisiteEventIds: ['p7_isk_ch07_step1'],
    nextChainEventIds: ['p7_isk_ch07_step3'],
    maxTriggersPerLife: 1,
    description: 'เสบียงและโพชั่นของค่ายสำรวจถูกวางยาพิษในคืนก่อนลงดันเจี้ยน สมาชิกทั้งสองกิลด์ต่างชักอาวุธกล่าวหาซึ่งกันและกันจนเกือบเกิดการนองเลือด',
    choices: [
      {
        id: 'c1',
        text: 'ใช้ทักษะแกะรอยสืบหาตัวคนร้ายตัวจริงก่อนที่ทั้งสองฝ่ายจะปะทะกัน',
        outcomeText: 'คุณจับสายลับของกลุ่มนายหน้าค้าของเถื่อนที่ต้องการให้สองกิลด์ฆ่ากันเองได้คาหนังคาเขา',
        statChanges: { int: 8, fame: 10, karma: 8 },
        addFlags: ['p7_guild_rivalry_exposed_saboteur'],
        nextEventId: 'p7_isk_ch07_step3',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'ท้าดวลตัวต่อตัวกับตัวแทนอีกกิลด์เพื่อตัดสินสิทธิ์การนำสำรวจโดยไม่ให้ลูกทีมบาดเจ็บ',
        outcomeText: 'ชัยชนะอย่างขาวสะอาดของคุณทำให้ทั้งสองกิลด์ยอมสงบศึกและยอมรับฝีมือคุณ',
        statChanges: { str: 7, mana: 5, fame: 12, hp: -10 },
        addFlags: ['p7_guild_rivalry_duel_winner'],
        nextEventId: 'p7_isk_ch07_step3',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_isk_ch07_step3',
    packId: 'phase7_batch4_isekai_chains_7_12',
    title: 'ไวเวิร์นบรรพกาลตื่นจากนิทรา (บทที่ 3: ศึกสองกิลด์ใหญ่)',
    world: 'isekai',
    category: 'adventure',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 4,
    minAge: 16,
    maxAge: 56,
    chainId: 'p7_chain_isk_07_guild_rivalry',
    chainStep: 3,
    prerequisiteEventIds: ['p7_isk_ch07_step2'],
    nextChainEventIds: ['p7_isk_ch07_step4'],
    maxTriggersPerLife: 1,
    description: 'ลึกเข้าไปในหุบเขามังกรหลับ ไวเวิร์นเกราะเหล็กขนาดมหึมาตื่นขึ้นและถล่มทางออก ทีมสำรวจของกิลด์คู่แข่งติดอยู่ในวงล้อมเปลวเพลิง',
    choices: [
      {
        id: 'c1',
        text: 'สั่งระดมพลเข้าช่วยเหลือทีมคู่แข่งและประสานโจมตีจุดอ่อนของไวเวิร์นร่วมกัน',
        outcomeText: 'การผสานพลังของทั้งสองกิลด์โค่นไวเวิร์นบรรพกาลลงได้อย่างยิ่งใหญ่',
        statChanges: { str: 8, mana: 8, fame: 16, karma: 12, money: 450 },
        addFlags: ['p7_guild_rivalry_joint_slayer'],
        nextEventId: 'p7_isk_ch07_step4',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'ใช้ทีมคู่แข่งเป็นตัวล่อแล้วพุ่งเข้าสังหารไวเวิร์นชิงแกนเวทมังกรมาแต่เพียงผู้เดียว',
        outcomeText: 'คุณได้แกนเวทมังกรระดับตำนานมาครอบครองพร้อมส่วนแบ่งสูงสุด',
        statChanges: { str: 9, money: 850, fame: 14, karma: -10 },
        addFlags: ['p7_guild_rivalry_solo_claim'],
        nextEventId: 'p7_isk_ch07_step4',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_isk_ch07_step4',
    packId: 'phase7_batch4_isekai_chains_7_12',
    title: 'ระเบียบใหม่แห่งสมาคมนักผจญภัย (บทสรุป: ศึกสองกิลด์ใหญ่)',
    world: 'isekai',
    category: 'guild',
    rarity: 'epic',
    weight: 12,
    intensityLevel: 5,
    minAge: 17,
    maxAge: 60,
    chainId: 'p7_chain_isk_07_guild_rivalry',
    chainStep: 4,
    prerequisiteEventIds: ['p7_isk_ch07_step3'],
    maxTriggersPerLife: 1,
    description: 'หลังศึกหุบเขามังกรหลับ ชื่อเสียงของคุณโด่งดังเหนือหัวหน้ากิลด์ทั้งสอง สมาชิกนักผจญภัยทั่วเมืองเรียกร้องให้คุณกำหนดทิศทางใหม่ของวงการ',
    choices: [
      {
        id: 'c1',
        text: 'หลอมรวมทั้งสองกิลด์เข้าเป็นสหพันธ์นักผจญภัยที่เป็นหนึ่งเดียว (Ending A: High Guild Arbiter)',
        outcomeText: 'ความขัดแย้งยุติลง คุณได้รับเลือกเป็นประธานสหพันธ์กิลด์ที่มีอิทธิพลสูงสุดในเมืองหลวง',
        statChanges: { fame: 24, money: 900, karma: 14, mood: 16 },
        addFlags: ['p7_guild_ending_united_federation']
      },
      {
        id: 'c2',
        text: 'ผลักดันกิลด์ของคุณขึ้นเป็นอันดับหนึ่งแต่เพียงผู้เดียวและคุมสัมปทานดันเจี้ยนทั้งหมด (Ending B: Apex Guild Champion)',
        outcomeText: 'กิลด์ของคุณผงาดขึ้นเป็นเจ้าแห่งดันเจี้ยนที่สร้างรายได้มหาศาลในทุกฤดูกาล',
        statChanges: { money: 1350, str: 8, fame: 20, mood: 14 },
        addFlags: ['p7_guild_ending_apex_monopoly']
      }
    ]
  },

  // ============================================================================
  // CHAIN 8: THE LOST MASTER (ตามหาอาจารย์ที่หายตัวไป)
  // ============================================================================
  {
    id: 'p7_isk_ch08_step1',
    packId: 'phase7_batch4_isekai_chains_7_12',
    title: 'เข็มทิศเวทที่หยุดหมุน (บทที่ 1: ร่องรอยของปรมาจารย์)',
    world: 'isekai',
    category: 'mentor',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 3,
    minAge: 14,
    maxAge: 48,
    chainId: 'p7_chain_isk_08_lost_master',
    chainStep: 1,
    nextChainEventIds: ['p7_isk_ch08_step2'],
    maxTriggersPerLife: 1,
    description: 'อาจารย์ผู้เคยถ่ายทอดวิชาดาบและเวทให้คุณหายสาบสูญไประหว่างการเดินทางสำรวจ "หุบเหวไร้ดาว" ทิ้งไว้เพียงเข็มทิศวิญญาณที่ชี้ไปยังดินแดนต้องห้ามทางใต้',
    choices: [
      {
        id: 'c1',
        text: 'ออกเดินทางตามเข็มทิศวิญญาณทันทีพร้อมเตรียมเสบียงครบมือ (-100 เงิน)',
        costMoney: 100,
        outcomeText: 'คุณพบร่องรอยการต่อสู้และบันทึกหน้าแรกของอาจารย์ที่ปากทางเข้าป่าโบราณ',
        statChanges: { str: 4, int: 5, mana: 4 },
        addFlags: ['p7_master_search_expedition'],
        nextEventId: 'p7_isk_ch08_step2',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'ถอดรหัสอักขระที่ซ่อนอยู่ในด้ามเข็มทิศก่อนออกเดินทาง',
        outcomeText: 'คุณค้นพบเคล็ดวิชาเดินลมปราณและเวทลับที่อาจารย์ซ่อนไว้ให้ศิษย์ผู้สืบทอด',
        statChanges: { int: 7, mana: 8 },
        addFlags: ['p7_master_decoded_legacy'],
        nextEventId: 'p7_isk_ch08_step2',
        nextEventDelayMonths: 4
      }
    ]
  },
  {
    id: 'p7_isk_ch08_step2',
    packId: 'phase7_batch4_isekai_chains_7_12',
    title: 'ศิษย์พี่ผู้แปรพักตร์ (บทที่ 2: ร่องรอยของปรมาจารย์)',
    world: 'isekai',
    category: 'mentor',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 4,
    minAge: 14,
    maxAge: 51,
    chainId: 'p7_chain_isk_08_lost_master',
    chainStep: 2,
    prerequisiteEventIds: ['p7_isk_ch08_step1'],
    nextChainEventIds: ['p7_isk_ch08_step3'],
    maxTriggersPerLife: 1,
    description: 'ระหว่างแกะรอยในวิหารร้าง คุณพบกับอดีตศิษย์เอกของอาจารย์ที่ถูกขับไล่เมื่อสิบปีก่อน เขากำลังตามหาอาจารย์เพื่อชิงคัมภีร์ต้นกำเนิดเช่นกัน',
    choices: [
      {
        id: 'c1',
        text: 'ประลองวิชาเพื่อหยุดยั้งศิษย์พี่ไม่ให้ไปรบกวนอาจารย์',
        outcomeText: 'กระบวนท่าที่คุณฝึกฝนมาอย่างเที่ยงตรงสามารถต้านทานวิชาต้องห้ามของศิษย์พี่ได้',
        statChanges: { str: 7, mana: 6, hp: -12, fame: 8 },
        addFlags: ['p7_master_defeated_senior_disciple'],
        nextEventId: 'p7_isk_ch08_step3',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'เตือนสติศิษย์พี่ถึงคำสอนเก่าของอาจารย์และชวนร่วมมือกันฝ่ากับดักวิหาร',
        outcomeText: 'ความแค้นในใจศิษย์พี่เริ่มสั่นคลอน เขายอมลดอาวุธและช่วยคุณเปิดประตูลับชั้นใน',
        statChanges: { int: 6, karma: 10, mood: 8 },
        addFlags: ['p7_master_reconciled_senior_disciple'],
        nextEventId: 'p7_isk_ch08_step3',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_isk_ch08_step3',
    packId: 'phase7_batch4_isekai_chains_7_12',
    title: 'ผนึกแห่งหุบเหวไร้ดาว (บทที่ 3: ร่องรอยของปรมาจารย์)',
    world: 'isekai',
    category: 'mentor',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 4,
    minAge: 15,
    maxAge: 54,
    chainId: 'p7_chain_isk_08_lost_master',
    chainStep: 3,
    prerequisiteEventIds: ['p7_isk_ch08_step2'],
    nextChainEventIds: ['p7_isk_ch08_step4'],
    maxTriggersPerLife: 1,
    description: 'คุณพบอาจารย์นั่งสมาธิอยู่ใจกลางหุบเหวไร้ดาว ท่านไม่ได้หายตัวไปเพราะพ่ายแพ้ แต่กำลังใช้พลังชีวิตตนเองค้ำจุนผนึกกักขังอสูรบรรพกาลไม่ให้หลุดออกไปทำลายโลก',
    choices: [
      {
        id: 'c1',
        text: 'ถ่ายทอดมานาและพลังยุทธ์ของคุณช่วยอาจารย์เสริมผนึกใหม่ให้สมบูรณ์',
        outcomeText: 'พลังของศิษย์และอาจารย์หลอมรวมกัน สร้างมหาผนึกถาวรที่แข็งแกร่งกว่าเดิมหลายเท่า',
        statChanges: { mana: 12, str: 6, karma: 15, hp: -10 },
        addFlags: ['p7_master_saved_and_sealed'],
        nextEventId: 'p7_isk_ch08_step4',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'บุกทะลวงเข้าไปในมิติผนึกเพื่อสังหารอสูรบรรพกาลที่ต้นตอ',
        outcomeText: 'คุณเสี่ยงชีวิตฟาดฟันอสูรที่อ่อนแรงในผนึกจนสลายไป ช่วยปลดเปลื้องภาระของอาจารย์ตลอดกาล',
        statChanges: { str: 12, mana: 10, fame: 15, hp: -18 },
        addFlags: ['p7_master_slain_sealed_beast'],
        nextEventId: 'p7_isk_ch08_step4',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_isk_ch08_step4',
    packId: 'phase7_batch4_isekai_chains_7_12',
    title: 'ผู้สืบทอดสำนักไร้พรมแดน (บทสรุป: ร่องรอยของปรมาจารย์)',
    world: 'isekai',
    category: 'mentor',
    rarity: 'epic',
    weight: 12,
    intensityLevel: 5,
    minAge: 16,
    maxAge: 60,
    chainId: 'p7_chain_isk_08_lost_master',
    chainStep: 4,
    prerequisiteEventIds: ['p7_isk_ch08_step3'],
    maxTriggersPerLife: 1,
    description: 'อาจารย์ยิ้มอย่างภาคภูมิใจและมอบคัมภีร์ต้นกำเนิดพร้อมตราเจ้าสำนักให้แก่คุณ โดยประกาศว่าบัดนี้ศิษย์ได้ก้าวข้ามอาจารย์อย่างแท้จริงแล้ว',
    choices: [
      {
        id: 'c1',
        text: 'เปิดสำนักฝึกสอนวิชาดาบและเวทให้แก่คนรุ่นใหม่ทั่วอาณาจักร (Ending A: Grandmaster of the School)',
        outcomeText: 'ลูกศิษย์มากมายเดินทางมาฝากตัวกับสำนักของคุณ สร้างชื่อเสียงและบารมีสืบไป',
        statChanges: { str: 10, mana: 12, fame: 24, karma: 16, mood: 18 },
        addFlags: ['p7_master_ending_grandmaster']
      },
      {
        id: 'c2',
        text: 'ออกพเนจรเคียงข้างอาจารย์เพื่อบัญญัติเคล็ดวิชาขั้นสูงสุดบทใหม่ (Ending B: Transcendent Wanderer)',
        outcomeText: 'พลังยุทธ์และเวทมนตร์ของคุณบรรลุถึงขั้นสุดยอดที่ไร้ผู้เทียมทานในแผ่นดิน',
        statChanges: { str: 16, mana: 18, int: 10, mood: 20, stress: -15 },
        addFlags: ['p7_master_ending_transcendent']
      }
    ]
  },

  // ============================================================================
  // CHAIN 9: THE ROYAL SUCCESSION (วิกฤตผู้สืบทอดราชบัลลังก์)
  // ============================================================================
  {
    id: 'p7_isk_ch09_step1',
    packId: 'phase7_batch4_isekai_chains_7_12',
    title: 'ราชโองการลับในคืนจันทราสีเลือด (บทที่ 1: วิกฤตราชบัลลังก์)',
    world: 'isekai',
    category: 'politics',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 4,
    minAge: 18,
    maxAge: 55,
    chainId: 'p7_chain_isk_09_royal_succession',
    chainStep: 1,
    nextChainEventIds: ['p7_isk_ch09_step2'],
    maxTriggersPerLife: 1,
    description: 'องค์ราชาประชวรหนักกะทันหัน เมืองหลวงแตกออกเป็นสองขั้วอำนาจระหว่าง "เจ้าชายองค์โตสายทหาร" และ "เจ้าหญิงองค์รองสายปฏิรูปการศึกษาและการค้า" ทั้งสองฝ่ายส่งคนมาเชิญคุณเข้าร่วม',
    choices: [
      {
        id: 'c1',
        text: 'สนับสนุนเจ้าชายองค์โตเพื่อสร้างความมั่นคงทางทหารและระเบียบวินัย',
        outcomeText: 'ฝ่ายกองทัพต้อนรับคุณเข้าสู่สภายุทธศาสตร์และมอบอำนาจสั่งการหน่วยข่าวกรอง',
        statChanges: { str: 5, fame: 10, money: 250 },
        addFlags: ['p7_royal_backed_first_prince'],
        nextEventId: 'p7_isk_ch09_step2',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'สนับสนุนเจ้าหญิงองค์รองเพื่อปฏิรูปภาษีและยกระดับคุณภาพชีวิตประชาชน',
        outcomeText: 'หอคอยเวทและสมาคมการค้าขานรับการตัดสินใจของคุณอย่างแข็งขัน',
        statChanges: { int: 6, karma: 8, fame: 10 },
        addFlags: ['p7_royal_backed_second_princess'],
        nextEventId: 'p7_isk_ch09_step2',
        nextEventDelayMonths: 4
      }
    ]
  },
  {
    id: 'p7_isk_ch09_step2',
    packId: 'phase7_batch4_isekai_chains_7_12',
    title: 'แผนลอบปลงพระชนม์ในงานเลี้ยงหลวง (บทที่ 2: วิกฤตราชบัลลังก์)',
    world: 'isekai',
    category: 'politics',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 4,
    minAge: 18,
    maxAge: 58,
    chainId: 'p7_chain_isk_09_royal_succession',
    chainStep: 2,
    prerequisiteEventIds: ['p7_isk_ch09_step1'],
    nextChainEventIds: ['p7_isk_ch09_step3'],
    maxTriggersPerLife: 1,
    description: 'ในงานเลี้ยงต้อนรับทูตต่างแดน มือสังหารในชุดเกราะเงาบุกจู่โจมรัชทายาททั้งสองพร้อมกัน เพื่อสร้างสถานการณ์ให้เกิดสงครามกลางเมือง',
    choices: [
      {
        id: 'c1',
        text: 'พุ่งเข้าสกัดมือสังหารและคุ้มกันรัชทายาทด้วยชีวิต',
        outcomeText: 'คุณสังหารหัวหน้าหน่วยเงาได้สำเร็จและได้รับความไว้วางใจสูงสุดจากราชวงศ์',
        statChanges: { str: 8, mana: 6, fame: 14, hp: -14 },
        addFlags: ['p7_royal_foiled_assassination'],
        nextEventId: 'p7_isk_ch09_step3',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'ใช้เวทสะกดจับเป็นมือสังหารเพื่อเค้นความจริงว่าผู้ใดชักใยอยู่เบื้องหลัง',
        outcomeText: 'มือสังหารสารภาพว่าอัครเสนาบดีฝ่ายขวาคือผู้วางยาพิษองค์ราชาและยุแยงพี่น้อง',
        statChanges: { int: 9, mana: 7, fame: 12 },
        addFlags: ['p7_royal_exposed_chancellor'],
        nextEventId: 'p7_isk_ch09_step3',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_isk_ch09_step3',
    packId: 'phase7_batch4_isekai_chains_7_12',
    title: 'คืนก่อกบฏหน้าพระราชวัง (บทที่ 3: วิกฤตราชบัลลังก์)',
    world: 'isekai',
    category: 'politics',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 5,
    minAge: 19,
    maxAge: 60,
    chainId: 'p7_chain_isk_09_royal_succession',
    chainStep: 3,
    prerequisiteEventIds: ['p7_isk_ch09_step2'],
    nextChainEventIds: ['p7_isk_ch09_step4'],
    maxTriggersPerLife: 1,
    description: 'อัครเสนาบดีผู้ทรยศเมื่อจวนตัวจึงสั่งทหารรับจ้างปิดล้อมพระราชวังเพื่อชิงบัลลังก์ กองกำลังรักษาพระองค์กำลังรอคำสั่งจากคุณ',
    choices: [
      {
        id: 'c1',
        text: 'นำกองอัศวินบุกทะลวงค่ายกบฏและจับกุมอัครเสนาบดีด้วยตนเอง',
        outcomeText: 'กองกำลังกบฏแตกพ่ายภายในคืนเดียว เมืองหลวงรอดพ้นจากไฟสงครามกลางเมือง',
        statChanges: { str: 9, fame: 18, karma: 10, hp: -10 },
        addFlags: ['p7_royal_crushed_rebellion'],
        nextEventId: 'p7_isk_ch09_step4',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'ประสานให้เจ้าชายและเจ้าหญิงออกแถลงการณ์ร่วมกันจนทหารกบฏยอมวางอาวุธ',
        outcomeText: 'ภาพความสามัคคีของราชวงศ์ทำให้ทหารรับจ้างหมดใจสู้และยอมมอบตัว',
        statChanges: { int: 10, fame: 16, karma: 15 },
        addFlags: ['p7_royal_united_siblings'],
        nextEventId: 'p7_isk_ch09_step4',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_isk_ch09_step4',
    packId: 'phase7_batch4_isekai_chains_7_12',
    title: 'พิธีราชาภิเษกแห่งยุคสมัยใหม่ (บทสรุป: วิกฤตราชบัลลังก์)',
    world: 'isekai',
    category: 'politics',
    rarity: 'epic',
    weight: 12,
    intensityLevel: 5,
    minAge: 20,
    maxAge: 65,
    chainId: 'p7_chain_isk_09_royal_succession',
    chainStep: 4,
    prerequisiteEventIds: ['p7_isk_ch09_step3'],
    maxTriggersPerLife: 1,
    description: 'เสียงระฆังแห่งพิธีราชาภิเษกดังกังวานไปทั่วอาณาจักร ผู้ครองบัลลังก์พระองค์ใหม่ทรงเรียกคุณขึ้นสู่หน้าพระที่นั่งเพื่อมอบบำเหน็จสูงสุดแห่งแผ่นดิน',
    choices: [
      {
        id: 'c1',
        text: 'รับตำแหน่งอัครมหาเสนาบดีผู้กุมบังเหียนการบริหารราชการแผ่นดิน (Ending A: Royal Grand Chancellor)',
        outcomeText: 'คุณกลายเป็นผู้ทรงอิทธิพลอันดับสองรองจากกษัตริย์ นำพาอาณาจักรสู่ยุคทอง',
        statChanges: { int: 10, fame: 28, money: 1400, mood: 16 },
        addFlags: ['p7_royal_ending_grand_chancellor']
      },
      {
        id: 'c2',
        text: 'รับตราผู้พิทักษ์ราชบัลลังก์กิตติมศักดิ์และขออิสระในการเดินทางทั่วแผ่นดิน (Ending B: Crown Guardian)',
        outcomeText: 'ทุกเมืองในอาณาจักรเปิดประตูต้อนรับคุณดั่งเชื้อพระวงศ์ พร้อมเบี้ยหวัดตลอดชีพ',
        statChanges: { fame: 24, money: 1100, karma: 14, mood: 20, stress: -15 },
        addFlags: ['p7_royal_ending_crown_guardian']
      }
    ]
  },

  // ============================================================================
  // CHAIN 10: THE ANCIENT RUINS (โบราณสถานใต้ดินที่ซ่อนความจริงของโลก)
  // ============================================================================
  {
    id: 'p7_isk_ch10_step1',
    packId: 'phase7_batch4_isekai_chains_7_12',
    title: 'ประตูโลหะใต้ซากวิหารพันปี (บทที่ 1: ความลับแห่งโบราณสถาน)',
    world: 'isekai',
    category: 'adventure',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 3,
    minAge: 15,
    maxAge: 55,
    chainId: 'p7_chain_isk_10_ancient_ruins',
    chainStep: 1,
    nextChainEventIds: ['p7_isk_ch10_step2'],
    maxTriggersPerLife: 1,
    description: 'แผ่นดินไหวเล็กๆ เปิดทางสู่มหาวิหารใต้ดินที่ไม่เคยปรากฏในแผนที่ใด กำแพงสร้างจากโลหะผสมเวทมนตร์และมีอักษรโบราณจากยุคก่อนกำเนิดอาณาจักร',
    choices: [
      {
        id: 'c1',
        text: 'ใช้วงจรเวทและสติปัญญาไขรหัสเปิดประตูห้องโถงชั้นแรก',
        outcomeText: 'ประตูกลเลื่อนเปิดออก เผยให้เห็นหุ่นยนต์โกเลมคริสตัลที่ยังทำงานอยู่',
        statChanges: { int: 6, mana: 5, fame: 6 },
        addFlags: ['p7_ruins_scholar_entry'],
        nextEventId: 'p7_isk_ch10_step2',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'จัดตั้งทีมสำรวจเฉพาะกิจพร้อมอุปกรณ์ขุดเจาะเต็มรูปแบบ (-120 เงิน)',
        costMoney: 120,
        outcomeText: 'ทีมของคุณเก็บกู้ชิ้นส่วนอารยธรรมโบราณล้ำค่าได้ตั้งแต่ห้องโถงแรก',
        statChanges: { money: 280, str: 4, int: 4 },
        addFlags: ['p7_ruins_expedition_entry'],
        nextEventId: 'p7_isk_ch10_step2',
        nextEventDelayMonths: 4
      }
    ]
  },
  {
    id: 'p7_isk_ch10_step2',
    packId: 'phase7_batch4_isekai_chains_7_12',
    title: 'ผู้พิทักษ์จักรกลเวทมนตร์ (บทที่ 2: ความลับแห่งโบราณสถาน)',
    world: 'isekai',
    category: 'adventure',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 4,
    minAge: 15,
    maxAge: 58,
    chainId: 'p7_chain_isk_10_ancient_ruins',
    chainStep: 2,
    prerequisiteEventIds: ['p7_isk_ch10_step1'],
    nextChainEventIds: ['p7_isk_ch10_step3'],
    maxTriggersPerLife: 1,
    description: 'ที่ชั้นสองของโบราณสถาน โกเลมอัศวินโบราณตื่นขึ้นและตั้งคำถามด้วยภาษาเทพโบราณ เพื่อทดสอบว่าผู้บุกรุกคู่ควรกับมรดกแห่งยุคบรรพกาลหรือไม่',
    choices: [
      {
        id: 'c1',
        text: 'เข้าปะทะและทำลายแกนควบคุมของโกเลมด้วยทักษะการต่อสู้ขั้นสูง',
        outcomeText: 'คุณโค่นโกเลมผู้พิทักษ์ลงได้และได้รับแกนพลังงานบริสุทธิ์มาครอบครอง',
        statChanges: { str: 8, mana: 7, hp: -12, money: 320 },
        addFlags: ['p7_ruins_defeated_guardian'],
        nextEventId: 'p7_isk_ch10_step3',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'แปลความหมายของอักขระบนผนังและตอบคำถามปรัชญาของผู้สร้าง',
        outcomeText: 'โกเลมลดอาวุธลงและโค้งคำนับก่อนจะเปิดลิฟต์เวทมนตร์นำทางสู่ชั้นแกนกลาง',
        statChanges: { int: 9, mana: 8, luck: 4 },
        addFlags: ['p7_ruins_answered_riddle'],
        nextEventId: 'p7_isk_ch10_step3',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_isk_ch10_step3',
    packId: 'phase7_batch4_isekai_chains_7_12',
    title: 'บันทึกความจริงของสองโลก (บทที่ 3: ความลับแห่งโบราณสถาน)',
    world: 'isekai',
    category: 'world',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 4,
    minAge: 16,
    maxAge: 60,
    chainId: 'p7_chain_isk_10_ancient_ruins',
    chainStep: 3,
    prerequisiteEventIds: ['p7_isk_ch10_step2'],
    nextChainEventIds: ['p7_isk_ch10_step4'],
    maxTriggersPerLife: 1,
    description: 'ในห้องโถงแกนกลาง ภาพโฮโลแกรมเวทมนตร์ฉายประวัติศาสตร์ที่ถูกลืม: โลกใบนี้เคยเชื่อมต่อกับมิติอื่นเมื่อหลายพันปีก่อน และวิญญาณผู้ข้ามโลกคือผู้ถูกเรียกมาเพื่อรักษาสมดุลของมิติ',
    choices: [
      {
        id: 'c1',
        text: 'เชื่อมต่อจิตเข้ากับลูกแก้วบันทึกความทรงจำเพื่อซึมซับภูมิปัญญาโบราณทั้งหมด',
        outcomeText: 'ความรู้ด้านเวทมนตร์และโครงสร้างโลกไหลบ่าเข้าสู่จิตใจของคุณอย่างลึกซึ้ง',
        statChanges: { int: 12, mana: 14, stress: 8 },
        addFlags: ['p7_ruins_absorbed_archive'],
        nextEventId: 'p7_isk_ch10_step4',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'คัดลอกพิมพ์เขียวเทคโนโลยีเวทโบราณเพื่อนำไปพัฒนาอาณาจักร',
        outcomeText: 'คุณได้พิมพ์เขียวสิ่งประดิษฐ์เวทมนตร์ที่จะเปลี่ยนยุคสมัยของโลกใบนี้',
        statChanges: { int: 10, money: 500, fame: 12 },
        addFlags: ['p7_ruins_copied_blueprints'],
        nextEventId: 'p7_isk_ch10_step4',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_isk_ch10_step4',
    packId: 'phase7_batch4_isekai_chains_7_12',
    title: 'มรดกแห่งอารยธรรมบรรพกาล (บทสรุป: ความลับแห่งโบราณสถาน)',
    world: 'isekai',
    category: 'adventure',
    rarity: 'epic',
    weight: 12,
    intensityLevel: 5,
    minAge: 17,
    maxAge: 65,
    chainId: 'p7_chain_isk_10_ancient_ruins',
    chainStep: 4,
    prerequisiteEventIds: ['p7_isk_ch10_step3'],
    maxTriggersPerLife: 1,
    description: 'ระบบป้องกันของโบราณสถานถามคำสั่งสุดท้ายจากคุณในฐานะผู้ดูแลคนใหม่ ว่าจะเปิดเผยมรดกนี้ต่อโลกหรือเก็บรักษาไว้เป็นป้อมปราการลับ',
    choices: [
      {
        id: 'c1',
        text: 'เผยแพร่วิทยาการโบราณให้หอคอยเวทและสถาบันการศึกษาเพื่อยกระดับอารยธรรม (Ending A: Luminary of the Ancients)',
        outcomeText: 'คุณได้รับการยกย่องเป็นบิดาแห่งวิทยาการเวทมนตร์ยุคใหม่และได้รับทุนวิจัยมหาศาล',
        statChanges: { int: 12, fame: 26, money: 1000, karma: 14, mood: 16 },
        addFlags: ['p7_ruins_ending_luminary']
      },
      {
        id: 'c2',
        text: 'ยึดโบราณสถานเป็นฐานบัญชาการลับส่วนตัวและครอบครองศาสตราวุธโบราณ (Ending B: Keeper of the Astral Vault)',
        outcomeText: 'คุณครอบครองคลังแสงและโกเลมโบราณที่ไม่มีขุมกำลังใดในโลกกล้าท้าทาย',
        statChanges: { mana: 18, str: 12, money: 1250, mood: 15 },
        addFlags: ['p7_ruins_ending_vault_keeper']
      }
    ]
  },

  // ============================================================================
  // CHAIN 11: THE FAMILY LEGACY (การสืบทอดเจตนารมณ์ของตระกูล)
  // ============================================================================
  {
    id: 'p7_isk_ch11_step1',
    packId: 'phase7_batch4_isekai_chains_7_12',
    title: 'คำสั่งเสียและตราประจำบ้าน (บทที่ 1: มรดกแห่งสายเลือด)',
    world: 'isekai',
    category: 'family',
    rarity: 'uncommon',
    weight: 12,
    intensityLevel: 3,
    minAge: 18,
    maxAge: 55,
    chainId: 'p7_chain_isk_11_family_legacy',
    chainStep: 1,
    nextChainEventIds: ['p7_isk_ch11_step2'],
    maxTriggersPerLife: 1,
    description: 'ผู้อาวุโสของครอบครัวมอบบันทึกประจำตระกูลให้คุณดูแล พร้อมภารกิจในการสร้างชื่อเสียงและรากฐานที่มั่นคงให้ลูกหลานในโลกแฟนตาซีแห่งนี้',
    choices: [
      {
        id: 'c1',
        text: 'ตั้งปณิธานว่าจะสร้างตระกูลให้โด่งดังด้วยเกียรติยศการผจญภัยและวิชาการรบ',
        outcomeText: 'สมาชิกในครอบครัวร่วมแรงร่วมใจสนับสนุนการฝึกฝนของคุณอย่างเต็มที่',
        statChanges: { str: 5, mana: 4, mood: 8, fame: 5 },
        addFlags: ['p7_legacy_martial_path'],
        nextEventId: 'p7_isk_ch11_step2',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'ตั้งปณิธานว่าจะสร้างอาณาจักรธุรกิจและที่ดินมรดกให้มั่งคั่งมั่นคง',
        outcomeText: 'คุณเริ่มวางแผนสะสมที่ดินและกิจการร้านค้าของตระกูลอย่างเป็นระบบ',
        statChanges: { int: 5, money: 220, mood: 8 },
        addFlags: ['p7_legacy_prosperity_path'],
        nextEventId: 'p7_isk_ch11_step2',
        nextEventDelayMonths: 4
      }
    ]
  },
  {
    id: 'p7_isk_ch11_step2',
    packId: 'phase7_batch4_isekai_chains_7_12',
    title: 'บททดสอบของทายาทรุ่นใหม่ (บทที่ 2: มรดกแห่งสายเลือด)',
    world: 'isekai',
    category: 'family',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 3,
    minAge: 20,
    maxAge: 60,
    chainId: 'p7_chain_isk_11_family_legacy',
    chainStep: 2,
    prerequisiteEventIds: ['p7_isk_ch11_step1'],
    nextChainEventIds: ['p7_isk_ch11_step3'],
    maxTriggersPerLife: 1,
    description: 'ญาติรุ่นน้องหรือบุตรหลานในตระกูลเริ่มเติบโตขึ้น แต่กลับมีความคิดเห็นขัดแย้งกันเรื่องทิศทางของครอบครัว บางคนอยากเข้าเมืองหลวง บางคนอยากรักษาบ้านเกิด',
    choices: [
      {
        id: 'c1',
        text: 'จัดตั้งกฎบัตรประจำตระกูลที่เปิดโอกาสให้แต่ละคนพัฒนาพรสวรรค์เฉพาะทาง',
        outcomeText: 'คนรุ่นใหม่ในตระกูลต่างก้าวหน้าในสายงานของตนและส่งรายได้กลับมาจุนเจือบ้านหลัก',
        statChanges: { int: 6, mood: 10, karma: 8, money: 280 },
        addFlags: ['p7_legacy_family_charter'],
        nextEventId: 'p7_isk_ch11_step3',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'ฝึกสอนทายาทด้วยตนเองอย่างเข้มงวดเพื่อให้สืบทอดวิชาประจำตระกูล',
        outcomeText: 'ทายาทของคุณมีฝีมือโดดเด่นจนเป็นที่เลื่องลือในงานประลองเยาวชนของเมือง',
        statChanges: { str: 5, mana: 5, fame: 10 },
        addFlags: ['p7_legacy_strict_heir_training'],
        nextEventId: 'p7_isk_ch11_step3',
        nextEventDelayMonths: 4
      }
    ]
  },
  {
    id: 'p7_isk_ch11_step3',
    packId: 'phase7_batch4_isekai_chains_7_12',
    title: 'วิกฤตคุกคามคฤหาสน์ตระกูล (บทที่ 3: มรดกแห่งสายเลือด)',
    world: 'isekai',
    category: 'family',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 4,
    minAge: 22,
    maxAge: 65,
    chainId: 'p7_chain_isk_11_family_legacy',
    chainStep: 3,
    prerequisiteEventIds: ['p7_isk_ch11_step2'],
    nextChainEventIds: ['p7_isk_ch11_step4'],
    maxTriggersPerLife: 1,
    description: 'ตระกูลคู่แข่งร่วมมือกับขุนนางท้องถิ่นพยายามฟ้องร้องยึดที่ดินและทำลายชื่อเสียงของครอบครัวคุณ',
    choices: [
      {
        id: 'c1',
        text: 'รวมพลังสมาชิกทั้งตระกูลออกปกป้องที่ดินและแสดงแสนยานุภาพให้ประจักษ์',
        outcomeText: 'ความสามัคคีและขุมพลังของตระกูลคุณทำให้ฝ่ายตรงข้ามต้องถอยร่นอย่างเสียหน้า',
        statChanges: { str: 6, fame: 14, mood: 12 },
        addFlags: ['p7_legacy_defended_homestead'],
        nextEventId: 'p7_isk_ch11_step4',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'ใช้เครือข่ายพันธมิตรและทุนทรัพย์ซื้อหนี้ของตระกูลคู่แข่งจนอีกฝ่ายล้มละลายแทน',
        outcomeText: 'คุณพลิกวิกฤตเป็นโอกาส ฮุบกิจการของคู่แข่งมาเป็นทรัพย์สินของตระกูลตนเอง',
        statChanges: { int: 7, money: 650, fame: 12 },
        addFlags: ['p7_legacy_financial_triumph'],
        nextEventId: 'p7_isk_ch11_step4',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_isk_ch11_step4',
    packId: 'phase7_batch4_isekai_chains_7_12',
    title: 'พงศาวดารตระกูลอมตะ (บทสรุป: มรดกแห่งสายเลือด)',
    world: 'isekai',
    category: 'family',
    rarity: 'epic',
    weight: 12,
    intensityLevel: 5,
    minAge: 25,
    maxAge: 75,
    chainId: 'p7_chain_isk_11_family_legacy',
    chainStep: 4,
    prerequisiteEventIds: ['p7_isk_ch11_step3'],
    maxTriggersPerLife: 1,
    description: 'ตระกูลของคุณได้รับการจารึกชื่อในทำเนียบตระกูลสำคัญของอาณาจักร คุณจัดงานฉลองประจำตระกูลท่ามกลางสมาชิกพร้อมหน้าพร้อมตา',
    choices: [
      {
        id: 'c1',
        text: 'ก่อตั้งมูลนิธิและหอสมุดประจำตระกูลเพื่อสืบทอดภูมิปัญญาชั่วลูกชั่วหลาน (Ending A: Patriarch/Matriarch of Wisdom)',
        outcomeText: 'ตระกูลของคุณกลายเป็นเสาหลักทางปัญญาและคุณธรรมที่ผู้คนให้ความเคารพนับถือ',
        statChanges: { int: 8, fame: 22, karma: 18, mood: 20, stress: -15 },
        addFlags: ['p7_legacy_ending_wisdom_house']
      },
      {
        id: 'c2',
        text: 'สถาปนาคฤหาสน์ป้อมปราการและกองทุนมรดกทองคำประจำตระกูล (Ending B: Dynasty Founder)',
        outcomeText: 'ความมั่งคั่งและอำนาจของตระกูลมั่นคงดุจภูผา พร้อมส่งต่อให้คนรุ่นต่อไป',
        statChanges: { money: 1200, fame: 24, str: 6, mood: 18 },
        addFlags: ['p7_legacy_ending_dynasty_founder']
      }
    ]
  },

  // ============================================================================
  // CHAIN 12: THE DEMON TREATY (ทางเลือกระหว่างสงครามหรือการเจรจาเผ่าพันธุ์)
  // ============================================================================
  {
    id: 'p7_isk_ch12_step1',
    packId: 'phase7_batch4_isekai_chains_7_12',
    title: 'ทูตลับจากดินแดนสนธยา (บทที่ 1: สนธิสัญญาเผ่าอสูร)',
    world: 'isekai',
    category: 'world',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 4,
    minAge: 18,
    maxAge: 60,
    chainId: 'p7_chain_isk_12_demon_treaty',
    chainStep: 1,
    nextChainEventIds: ['p7_isk_ch12_step2'],
    maxTriggersPerLife: 1,
    description: 'แม่ทัพเผ่ามารสายสันติส่งสาส์นลับผ่านชายแดน ระบุว่าดินแดนมารกำลังเผชิญภัยแล้งเวทมนตร์และต้องการเจรจาแลกเปลี่ยนทรัพยากรแทนการทำสงครามล้างผลาญ',
    choices: [
      {
        id: 'c1',
        text: 'อาสาเป็นผู้แทนเดินทางไปเปิดโต๊ะเจรจาลับที่หุบเขาไร้พรมแดน',
        outcomeText: 'คุณได้พบกับตัวแทนเผ่ามารและพบว่าพวกเขาเองก็มีครอบครัวที่ต้องการความสงบสุข',
        statChanges: { int: 6, karma: 8, fame: 6 },
        addFlags: ['p7_demon_envoy_diplomacy'],
        nextEventId: 'p7_isk_ch12_step2',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'นำข้อมูลไปแจ้งกองทัพเพื่อวางกำลังเฝ้าระวังพร้อมตรวจสอบความจริงใจของอีกฝ่าย',
        outcomeText: 'คุณตั้งแนวป้องกันที่รัดกุมควบคู่ไปกับการตรวจสอบข้อเท็จจริงเรื่องภัยแล้งในแดนมาร',
        statChanges: { str: 5, int: 5, fame: 8 },
        addFlags: ['p7_demon_cautious_deterrence'],
        nextEventId: 'p7_isk_ch12_step2',
        nextEventDelayMonths: 4
      }
    ]
  },
  {
    id: 'p7_isk_ch12_step2',
    packId: 'phase7_batch4_isekai_chains_7_12',
    title: 'กลุ่มหัวรุนแรงทั้งสองเผ่าพันธุ์ (บทที่ 2: สนธิสัญญาเผ่าอสูร)',
    world: 'isekai',
    category: 'politics',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 4,
    minAge: 18,
    maxAge: 63,
    chainId: 'p7_chain_isk_12_demon_treaty',
    chainStep: 2,
    prerequisiteEventIds: ['p7_isk_ch12_step1'],
    nextChainEventIds: ['p7_isk_ch12_step3'],
    maxTriggersPerLife: 1,
    description: 'ขุนศึกเผ่ามารสายกระหายเลือดและกลุ่มอัศวินคลั่งสงครามของมนุษย์ต่างพยายามลอบโจมตีขบวนทูต เพื่อจุดชนวนสงครามศักดิ์สิทธิ์ขึ้นมาอีกครั้ง',
    choices: [
      {
        id: 'c1',
        text: 'ร่วมมือกับองครักษ์เผ่ามารสกัดกั้นผู้ก่อกวนของทั้งสองฝ่าย',
        outcomeText: 'การต่อสู้เคียงบ่าเคียงไหล่สร้างความเชื่อใจอย่างลึกซึ้งระหว่างคุณและคณะทูตเผ่ามาร',
        statChanges: { str: 8, mana: 7, karma: 10, hp: -12 },
        addFlags: ['p7_demon_forged_trust'],
        nextEventId: 'p7_isk_ch12_step3',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'บุกเดี่ยวเข้าสยบขุนศึกเผ่ามารสายหัวรุนแรงเพื่อแสดงแสนยานุภาพที่เหนือกว่า',
        outcomeText: 'ขุนศึกเผ่ามารยอมสยบต่อพลังของคุณ ทำให้ไม่มีฝ่ายใดกล้าขัดขวางการประชุมอีก',
        statChanges: { str: 10, mana: 8, fame: 14, hp: -14 },
        addFlags: ['p7_demon_subdued_warmonger'],
        nextEventId: 'p7_isk_ch12_step3',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_isk_ch12_step3',
    packId: 'phase7_batch4_isekai_chains_7_12',
    title: 'วิกฤตกระแสมานาวิปริตที่พรมแดน (บทที่ 3: สนธิสัญญาเผ่าอสูร)',
    world: 'isekai',
    category: 'world',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 5,
    minAge: 19,
    maxAge: 65,
    chainId: 'p7_chain_isk_12_demon_treaty',
    chainStep: 3,
    prerequisiteEventIds: ['p7_isk_ch12_step2'],
    nextChainEventIds: ['p7_isk_ch12_step4'],
    maxTriggersPerLife: 1,
    description: 'ต้นตอของภัยแล้งเวทมนตร์คือรอยแยกมิติที่กำลังดูดกลืนมานาของทั้งฝั่งมนุษย์และฝั่งมาร หากไม่แก้ไขภายในเดือนนี้ ทั้งสองดินแดนจะล่มสลาย',
    choices: [
      {
        id: 'c1',
        text: 'เป็นแกนกลางประสานมหาเวทของมนุษย์และเผ่ามารเพื่อเย็บปิดรอยแยกมิติ',
        outcomeText: 'แสงเวทสองขั้วหลอมรวมกันปิดรอยแยกได้สำเร็จ ท่ามกลางสายตาของกองทัพทั้งสองเผ่าพันธุ์',
        statChanges: { mana: 16, int: 8, fame: 18, karma: 15 },
        addFlags: ['p7_demon_joint_ritual_success'],
        nextEventId: 'p7_isk_ch12_step4',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'สร้างเสาหลักแปลงพลังงานรอยแยกให้กลายเป็นแหล่งมานาถาวรสำหรับทั้งสองดินแดน',
        outcomeText: 'วิศวกรรมเวทของคุณเปลี่ยนภัยพิบัติให้กลายเป็นบ่อเกิดพลังงานที่หล่อเลี้ยงทั้งสองอาณาจักร',
        statChanges: { int: 12, mana: 12, money: 600, fame: 16 },
        addFlags: ['p7_demon_mana_conduit_built'],
        nextEventId: 'p7_isk_ch12_step4',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_isk_ch12_step4',
    packId: 'phase7_batch4_isekai_chains_7_12',
    title: 'รุ่งอรุณแห่งพันธสัญญา (บทสรุป: สนธิสัญญาเผ่าอสูร)',
    world: 'isekai',
    category: 'world',
    rarity: 'epic',
    weight: 12,
    intensityLevel: 5,
    minAge: 20,
    maxAge: 70,
    chainId: 'p7_chain_isk_12_demon_treaty',
    chainStep: 4,
    prerequisiteEventIds: ['p7_isk_ch12_step3'],
    maxTriggersPerLife: 1,
    description: 'เป็นครั้งแรกในรอบพันปีที่ผู้นำมนุษย์และจอมมารนั่งลงร่วมโต๊ะลงนามที่พรมแดน โดยมีคุณเป็นผู้กำหนดเงื่อนไขหลักของประวัติศาสตร์หน้าใหม่',
    choices: [
      {
        id: 'c1',
        text: 'ลงนามสนธิสัญญาสันติภาพและการแลกเปลี่ยนวัฒนธรรมอย่างเท่าเทียม (Ending A: Envoy of Two Races)',
        outcomeText: 'ยุคแห่งสงครามเผ่าพันธุ์สิ้นสุดลง คุณได้รับการสดุดีจากทั้งมนุษย์และเผ่ามารในฐานะทูตสันติภาพ',
        statChanges: { fame: 28, karma: 22, mana: 12, mood: 20, money: 850 },
        addFlags: ['p7_demon_ending_peace_treaty']
      },
      {
        id: 'c2',
        text: 'สถาปนานครเสรีที่พรมแดนภายใต้การปกครองของคุณเพื่อเป็นศูนย์กลางการค้าสองเผ่าพันธุ์ (Ending B: Sovereign of the Twilight City)',
        outcomeText: 'นครสนธยาของคุณกลายเป็นมหานครที่มั่งคั่งและทรงอิทธิพลที่สุดในทวีป',
        statChanges: { money: 1500, fame: 26, int: 10, mana: 10, mood: 18 },
        addFlags: ['p7_demon_ending_twilight_city']
      }
    ]
  }
];
