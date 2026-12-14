import { Phase7CompactEventSpec } from './normalizer';

/**
 * PHASE 7 — BATCH 6: HUNTER STORY CHAINS 1 TO 6 (24 EVENTS — 6 CHAINS × 4 NODES)
 * Chains:
 * 1. THE FIRST AWAKENING (p7_hnt_ch01_step1..4) — การปลุกพลังท่ามกลางวิกฤต
 * 2. THE UNAWAKENED (p7_hnt_ch02_step1..4) — ชีวิตคนธรรมดาในโลกที่มี Hunter
 * 3. THE LOW-RANK HUNTER (p7_hnt_ch03_step1..4) — การเอาตัวรอดของ Hunter แรงก์ต่ำ
 * 4. THE GUILD RECRUIT (p7_hnt_ch04_step1..4) — การเข้ากิลด์ครั้งแรกและการเมืองภายใน
 * 5. THE BROKEN RAID (p7_hnt_ch05_step1..4) — Raid ที่ผิดพลาดและผลกระทบระยะยาว
 * 6. THE RIVAL HUNTER (p7_hnt_ch06_step1..4) — คู่แข่งที่เติบโตควบคู่กับผู้เล่น
 */
export const PHASE7_BATCH6_HUNTER_CHAINS_1_6: Phase7CompactEventSpec[] = [
  // ============================================================================
  // CHAIN 1: THE FIRST AWAKENING (การปลุกพลังท่ามกลางวิกฤต)
  // ============================================================================
  {
    id: 'p7_hnt_ch01_step1',
    packId: 'phase7_batch6_hunter_chains_1_6',
    title: 'รอยแยกสีม่วงเหนือสถานีรถไฟใต้ดิน (บทที่ 1: วินาทีปลุกพลัง)',
    world: 'hunter',
    category: 'gate',
    rarity: 'rare',
    weight: 12,
    intensityLevel: 4,
    minAge: 14,
    maxAge: 45,
    chainId: 'p7_chain_hnt_01_first_awakening',
    chainStep: 1,
    nextChainEventIds: ['p7_hnt_ch01_step2'],
    maxTriggersPerLife: 1,
    description: 'เสียงไซเรนเตือนภัยเกตดังสนั่นหวั่นไหวขณะที่เพดานสถานีรถไฟใต้ดินฉีกขาดออกเป็นรอยแยกมิติสีม่วงเข้ม ฝูงอสูรกรงเล็บเหล็กพุ่งลงมาท่ามกลางฝูงชน และความร้อนแรงดั่งเปลวเพลิงกำลังปะทุขึ้นในอกของคุณ!',
    choices: [
      {
        id: 'c1',
        text: 'ปลดปล่อยคลื่นมานาที่เพิ่งตื่นขึ้นเข้าปะทะอสูรเพื่อเปิดทางหนีให้ประชาชน',
        outcomeText: 'พลังฮันเตอร์ตื่นขึ้นในเสี้ยววินาทีเป็นตาย! คุณซัดอสูรตัวแรกกระเด็นติดกำแพง',
        statChanges: { str: 8, mana: 10, fame: 10, karma: 10, hp: -10 },
        addFlags: ['p7_awakening_combat_burst', 'awakened_hunter'],
        nextEventId: 'p7_hnt_ch01_step2',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'เพ่งประสาทสัมผัสที่ตื่นขึ้นอ่านการเคลื่อนไหวของอสูรและนำทางผู้อพยพ',
        outcomeText: 'ดวงตาของคุณมองเห็นเส้นทางการไหลของมานา ช่วยพาผู้รอดชีวิตหลบออกจากจุดปะทะได้อย่างแม่นยำ',
        statChanges: { int: 8, mana: 9, karma: 12, fame: 8 },
        addFlags: ['p7_awakening_tactical_sense', 'awakened_hunter'],
        nextEventId: 'p7_hnt_ch01_step2',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch01_step2',
    packId: 'phase7_batch6_hunter_chains_1_6',
    title: 'เครื่องวัดมานาที่ศูนย์สมาคมฮันเตอร์ (บทที่ 2: วินาทีปลุกพลัง)',
    world: 'hunter',
    category: 'awakening',
    rarity: 'rare',
    weight: 12,
    intensityLevel: 3,
    minAge: 14,
    maxAge: 48,
    chainId: 'p7_chain_hnt_01_first_awakening',
    chainStep: 2,
    prerequisiteEventIds: ['p7_hnt_ch01_step1'],
    nextChainEventIds: ['p7_hnt_ch01_step3'],
    maxTriggersPerLife: 1,
    description: 'หลังรอดชีวิตจากเหตุการณ์สถานีรถไฟ สมาคมฮันเตอร์เชิญคุณเข้าห้องวัดค่าพลังงาน คริสตัลวัดระดับสั่นสะเทือนอย่างรุนแรงด้วยคลื่นความถี่แปลกประหลาดที่เจ้าหน้าที่ไม่เคยพบมาก่อน',
    choices: [
      {
        id: 'c1',
        text: 'ปล่อยพลังเต็มพิกัดให้เครื่องวัดบันทึกค่าสูงสุดอย่างเปิดเผย',
        outcomeText: 'หน้าจอแสดงค่าพลังงานพุ่งสูงจนแมวมองจากกิลด์ใหญ่รีบติดต่อเข้ามาทันที',
        statChanges: { mana: 8, fame: 14, money: 250 },
        addFlags: ['p7_awakening_public_prodigy'],
        nextEventId: 'p7_hnt_ch01_step3',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'หน่วงคลื่นมานาไว้ครึ่งหนึ่งเพื่อปกปิดไพ่ตายและหลีกเลี่ยงการถูกเพ่งเล็ง',
        outcomeText: 'คุณได้รับการประเมินในระดับกลางๆ ทำให้สามารถฝึกฝนพัฒนาพลังได้อย่างอิสระไร้แรงกดดัน',
        statChanges: { int: 7, mana: 10, stress: -8 },
        addFlags: ['p7_awakening_hidden_potential'],
        nextEventId: 'p7_hnt_ch01_step3',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch01_step3',
    packId: 'phase7_batch6_hunter_chains_1_6',
    title: 'บททดสอบในเกตฝึกหัดที่แปรปรวน (บทที่ 3: วินาทีปลุกพลัง)',
    world: 'hunter',
    category: 'gate',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 4,
    minAge: 15,
    maxAge: 50,
    chainId: 'p7_chain_hnt_01_first_awakening',
    chainStep: 3,
    prerequisiteEventIds: ['p7_hnt_ch01_step2'],
    nextChainEventIds: ['p7_hnt_ch01_step4'],
    maxTriggersPerLife: 1,
    description: 'ระหว่างการสอบรับใบอนุญาตฮันเตอร์ภาคปฏิบัติในเกตแรงก์ D เกตเกิดความผันผวนเลื่อนระดับเป็น Red Gate ชั่วคราว ครูฝึกได้รับบาดเจ็บและผู้เข้าสอบคนอื่นกำลังขวัญเสีย',
    choices: [
      {
        id: 'c1',
        text: 'ก้าวขึ้นนำทีมผู้เข้าสอบและบุกสังหารบอสผู้คุมเกตด้วยพลังเฉพาะตัว',
        outcomeText: 'คุณโค่นบอสลงได้สำเร็จต่อหน้ากล้องบันทึกภาพของสมาคม!',
        statChanges: { str: 9, mana: 8, fame: 16, hp: -12, money: 400 },
        addFlags: ['p7_awakening_red_gate_slayer'],
        nextEventId: 'p7_hnt_ch01_step4',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'ใช้ความสามารถตรวจจับแกนมิติและทำลายเสาค้ำจุนเกตเพื่อเปิดทางออกฉุกเฉิน',
        outcomeText: 'ผู้เข้าสอบและครูฝึกทุกคนรอดชีวิตออกมาได้ครบถ้วนด้วยไหวพริบของคุณ',
        statChanges: { int: 9, mana: 8, karma: 15, fame: 14 },
        addFlags: ['p7_awakening_gate_breaker'],
        nextEventId: 'p7_hnt_ch01_step4',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch01_step4',
    packId: 'phase7_batch6_hunter_chains_1_6',
    title: 'ใบอนุญาตฮันเตอร์และเส้นทางแห่งผู้ตื่นรู้ (บทสรุป: วินาทีปลุกพลัง)',
    world: 'hunter',
    category: 'awakening',
    rarity: 'epic',
    weight: 12,
    intensityLevel: 5,
    minAge: 15,
    maxAge: 55,
    chainId: 'p7_chain_hnt_01_first_awakening',
    chainStep: 4,
    prerequisiteEventIds: ['p7_hnt_ch01_step3'],
    maxTriggersPerLife: 1,
    description: 'ประธานสมาคมฮันเตอร์มอบบัตรประจำตัวฮันเตอร์พิเศษให้คุณด้วยตนเอง พร้อมข้อเสนอสองเส้นทางใหญ่ในวงการฮันเตอร์',
    choices: [
      {
        id: 'c1',
        text: 'รับสัญญาฮันเตอร์ดาวรุ่งระดับแนวหน้าพร้อมทุนสนับสนุนอาวุธยุทโธปกรณ์เต็มรูปแบบ (Ending A: Apex Vanguard)',
        outcomeText: 'คุณก้าวขึ้นเป็นฮันเตอร์แถวหน้าที่มีทั้งชื่อเสียง รายได้ และพลังรบอันน่าเกรงขาม',
        statChanges: { str: 10, mana: 12, money: 950, fame: 22, mood: 15 },
        addFlags: ['p7_awakening_ending_vanguard']
      },
      {
        id: 'c2',
        text: 'สังกัดหน่วยปฏิบัติการอิสระของสมาคมเพื่อคุ้มครองพลเรือนและสืบสวนความลับของเกต (Ending B: Special Association Agent)',
        outcomeText: 'คุณได้รับอำนาจพิเศษจากสมาคมฮันเตอร์และเป็นที่พึ่งของประชาชนทั่วเมือง',
        statChanges: { int: 10, mana: 10, karma: 18, fame: 20, money: 750, mood: 16 },
        addFlags: ['p7_awakening_ending_special_agent']
      }
    ]
  },

  // ============================================================================
  // CHAIN 2: THE UNAWAKENED (ชีวิตคนธรรมดาในโลกที่มี Hunter)
  // ============================================================================
  {
    id: 'p7_hnt_ch02_step1',
    packId: 'phase7_batch6_hunter_chains_1_6',
    title: 'ผลตรวจมานาเป็นศูนย์ในยุคแห่งฮันเตอร์ (บทที่ 1: วิถีคนไร้พลัง)',
    world: 'hunter',
    category: 'career',
    rarity: 'uncommon',
    weight: 12,
    intensityLevel: 2,
    minAge: 16,
    maxAge: 50,
    chainId: 'p7_chain_hnt_02_the_unawakened',
    chainStep: 1,
    nextChainEventIds: ['p7_hnt_ch02_step2'],
    maxTriggersPerLife: 1,
    description: 'ในสังคมที่ฮันเตอร์ได้รับการเชิดชูราวกับซูเปอร์สตาร์ คุณยืนมองป้ายโฆษณากิลด์ใหญ่และตัดสินใจพิสูจน์ว่าแม้ไม่ได้พึ่งพาพลังวิเศษ มนุษย์ธรรมดาก็สามารถยืนหยัดในโลกนี้ได้',
    choices: [
      {
        id: 'c1',
        text: 'เข้าทำงานในบริษัทโลจิสติกส์และแปรรูปชิ้นส่วนมอนสเตอร์ด้วยความรู้ทางธุรกิจ',
        outcomeText: 'สายตาที่เฉียบแหลมในการประเมินมูลค่าแร่มานาทำให้คุณก้าวหน้าในสายงานอย่างรวดเร็ว',
        statChanges: { int: 6, money: 240, mood: 6 },
        addFlags: ['p7_unawakened_mana_industry'],
        nextEventId: 'p7_hnt_ch02_step2',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'สมัครเข้าหน่วยกู้ภัยและฟื้นฟูเมืองหลังเหตุการณ์เกตปะทุ',
        outcomeText: 'คุณได้เรียนรู้โครงสร้างเขตภัยพิบัติและช่วยชีวิตชาวเมืองที่ติดอยู่ในซากอาคาร',
        statChanges: { str: 5, karma: 10, fame: 6, money: 160 },
        addFlags: ['p7_unawakened_rescue_corps'],
        nextEventId: 'p7_hnt_ch02_step2',
        nextEventDelayMonths: 4
      }
    ]
  },
  {
    id: 'p7_hnt_ch02_step2',
    packId: 'phase7_batch6_hunter_chains_1_6',
    title: 'การดูแคลนจากฮันเตอร์ผู้หยิ่งผยอง (บทที่ 2: วิถีคนไร้พลัง)',
    world: 'hunter',
    category: 'social',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 3,
    minAge: 17,
    maxAge: 53,
    chainId: 'p7_chain_hnt_02_the_unawakened',
    chainStep: 2,
    prerequisiteEventIds: ['p7_hnt_ch02_step1'],
    nextChainEventIds: ['p7_hnt_ch02_step3'],
    maxTriggersPerLife: 1,
    description: 'ฮันเตอร์แรงก์ B จอมหยิ่งของกิลด์เอกชนโยนความผิดเรื่องความเสียหายของอุปกรณ์เรดมาให้ทีมงานพลเรือนของคุณ และขู่จะใช้อำนาจกิลด์บีบให้คุณตกงาน',
    choices: [
      {
        id: 'c1',
        text: 'งัดข้อมูลบันทึกกล่องดำของอุปกรณ์เวทมาเปิดโปงความประมาทของฮันเตอร์คนนั้นต่อสื่อ',
        outcomeText: 'หลักฐานทางเทคนิคชัดเจนจนกิลด์ต้องออกแถลงการณ์ขอโทษและจ่ายเงินชดเชยให้ทีมของคุณ',
        statChanges: { int: 8, fame: 12, money: 320 },
        addFlags: ['p7_unawakened_tech_leverage'],
        nextEventId: 'p7_hnt_ch02_step3',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'พัฒนาอุปกรณ์เสริมเกราะต้านมานาสำหรับพลเรือนที่เหนือกว่ารุ่นของกิลด์นั้น',
        outcomeText: 'สมาคมฮันเตอร์สั่งซื้อสิทธิบัตรอุปกรณ์ของคุณไปใช้งานทั่วประเทศ',
        statChanges: { int: 9, money: 480, fame: 10 },
        addFlags: ['p7_unawakened_gear_inventor'],
        nextEventId: 'p7_hnt_ch02_step3',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch02_step3',
    packId: 'phase7_batch6_hunter_chains_1_6',
    title: 'เมื่อฮันเตอร์ล้มลงในเขตอพยพ (บทที่ 3: วิถีคนไร้พลัง)',
    world: 'hunter',
    category: 'gate',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 4,
    minAge: 18,
    maxAge: 56,
    chainId: 'p7_chain_hnt_02_the_unawakened',
    chainStep: 3,
    prerequisiteEventIds: ['p7_hnt_ch02_step2'],
    nextChainEventIds: ['p7_hnt_ch02_step4'],
    maxTriggersPerLife: 1,
    description: 'มอนสเตอร์หลุดออกจากแนวปิดล้อมเข้ามาในอาคารหลบภัย ฮันเตอร์คุ้มกันบาดเจ็บสาหัสหมดสติ คุณมีเพียงอาวุธปืนกระสุนแร่มานาและระบบประตูนิรภัยของอาคาร',
    choices: [
      {
        id: 'c1',
        text: 'ล่อมอนสเตอร์เข้าสู่ช่องลิฟต์นิรภัยแล้วกดระบบบดอัดไฮดรอลิกผสมกระสุนแร่มานา',
        outcomeText: 'กลยุทธ์และอุปกรณ์เทคโนโลยีของคุณสังหารมอนสเตอร์ได้โดยไม่ต้องพึ่งพลังเวท!',
        statChanges: { int: 9, str: 5, fame: 16, karma: 14 },
        addFlags: ['p7_unawakened_tactical_kill'],
        nextEventId: 'p7_hnt_ch02_step4',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'สวมชุดเกราะกลไกฉุกเฉินเข้าตรึงมอนสเตอร์และปฐมพยาบาลฮันเตอร์จนฟื้น',
        outcomeText: 'ความกล้าหาญของคุณช่วยชีวิตทั้งฮันเตอร์และประชาชนกว่าร้อยคนไว้ได้',
        statChanges: { str: 7, karma: 18, fame: 15, hp: -10 },
        addFlags: ['p7_unawakened_heroic_shield'],
        nextEventId: 'p7_hnt_ch02_step4',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch02_step4',
    packId: 'phase7_batch6_hunter_chains_1_6',
    title: 'เสาหลักของผู้ไร้พลังวิเศษ (บทสรุป: วิถีคนไร้พลัง)',
    world: 'hunter',
    category: 'career',
    rarity: 'epic',
    weight: 12,
    intensityLevel: 5,
    minAge: 19,
    maxAge: 62,
    chainId: 'p7_chain_hnt_02_the_unawakened',
    chainStep: 4,
    prerequisiteEventIds: ['p7_hnt_ch02_step3'],
    maxTriggersPerLife: 1,
    description: 'เรื่องราวของคุณพิสูจน์ให้ทั้งโลกเห็นว่าคุณค่าของมนุษย์ไม่ได้วัดกันที่ระดับแรงก์ฮันเตอร์ รัฐบาลและภาคธุรกิจต่างยื่นข้อเสนอสำคัญให้คุณ',
    choices: [
      {
        id: 'c1',
        text: 'ก่อตั้งบรรษัทเทคโนโลยีอุปกรณ์มานาสำหรับปกป้องพลเรือนทั่วโลก (Ending A: Aegis Tech Tycoon)',
        outcomeText: 'บริษัทของคุณเติบโตเป็นยักษ์ใหญ่ที่แม้แต่กิลด์แรงก์ S ยังต้องพึ่งพาอุปกรณ์ของคุณ',
        statChanges: { money: 1400, int: 12, fame: 22, mood: 18 },
        addFlags: ['p7_unawakened_ending_tech_tycoon']
      },
      {
        id: 'c2',
        text: 'ดำรงตำแหน่งกรรมาธิการคุ้มครองสิทธิพลเรือนและกำกับดูแลกิลด์ฮันเตอร์ (Ending B: Civilian High Commissioner)',
        outcomeText: 'คุณกลายเป็นผู้ถ่วงดุลอำนาจฮันเตอร์และปกป้องความยุติธรรมให้คนธรรมดาทั้งประเทศ',
        statChanges: { fame: 24, karma: 22, int: 10, money: 850, mood: 20, stress: -15 },
        addFlags: ['p7_unawakened_ending_commissioner']
      }
    ]
  },

  // ============================================================================
  // CHAIN 3: THE LOW-RANK HUNTER (การเอาตัวรอดของ Hunter แรงก์ต่ำ)
  // ============================================================================
  {
    id: 'p7_hnt_ch03_step1',
    packId: 'phase7_batch6_hunter_chains_1_6',
    title: 'งานขุดแร่และเก็บซากในเกตแรงก์ E (บทที่ 1: นักล่าแรงก์ต่ำผู้ไม่ยอมแพ้)',
    world: 'hunter',
    category: 'gate',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 2,
    minAge: 16,
    maxAge: 48,
    chainId: 'p7_chain_hnt_03_low_rank_hunter',
    chainStep: 1,
    nextChainEventIds: ['p7_hnt_ch03_step2'],
    maxTriggersPerLife: 1,
    description: 'ในฐานะฮันเตอร์ที่เริ่มต้นจากงานระดับล่าง คุณต้องรับงานเป็นลูกหาบ (Porter) และขุดแร่มานาในเกตแรงก์ต่ำที่กิลด์ใหญ่ไม่ชายตามอง',
    choices: [
      {
        id: 'c1',
        text: 'สังเกตและจดจำพฤติกรรมมอนสเตอร์ทุกชนิดในเกตเพื่อหาจุดตายที่ใช้แรงน้อยที่สุด',
        outcomeText: 'คุณค้นพบวิธีใช้มีดสั้นแทงจุดตัดเส้นประสาทมอนสเตอร์ได้ในพริบตาแม้มีมานาน้อย',
        statChanges: { int: 6, str: 5, money: 180 },
        addFlags: ['p7_lowrank_precision_fighter'],
        nextEventId: 'p7_hnt_ch03_step2',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'ฝึกแบกแร่มานาหนักสองเท่าทุกวันเพื่อเคี่ยวกรำกล้ามเนื้อให้เหนือขีดจำกัด',
        outcomeText: 'ร่างกายของคุณอึดถึกทนจนฮันเตอร์รุ่นพี่ในทีมเริ่มทึ่งในความอึดของคุณ',
        statChanges: { str: 7, hp: 10, money: 210 },
        addFlags: ['p7_lowrank_iron_stamina'],
        nextEventId: 'p7_hnt_ch03_step2',
        nextEventDelayMonths: 4
      }
    ]
  },
  {
    id: 'p7_hnt_ch03_step2',
    packId: 'phase7_batch6_hunter_chains_1_6',
    title: 'ดันเจี้ยนซ้อนดันเจี้ยนในเหมืองร้าง (บทที่ 2: นักล่าแรงก์ต่ำผู้ไม่ยอมแพ้)',
    world: 'hunter',
    category: 'gate',
    rarity: 'rare',
    weight: 12,
    intensityLevel: 4,
    minAge: 16,
    maxAge: 51,
    chainId: 'p7_chain_hnt_03_low_rank_hunter',
    chainStep: 2,
    prerequisiteEventIds: ['p7_hnt_ch03_step1'],
    nextChainEventIds: ['p7_hnt_ch03_step3'],
    maxTriggersPerLife: 1,
    description: 'ทีมขุดแร่ของคุณเผลอเจาะทะลุผนังไปพบ "ห้องลับดันเจี้ยนคู่" (Double Lair) กับดักกลไกโบราณเริ่มทำงานและหัวหน้าทีมกำลังจะทิ้งลูกน้องหนีเอาตัวรอด',
    choices: [
      {
        id: 'c1',
        text: 'อ่านรูปแบบอักขระบนพื้นหินและตะโกนบอกจังหวะหลบกับดักให้เพื่อนร่วมทีม',
        outcomeText: 'ความรู้จากการสังเกตดันเจี้ยนนับร้อยครั้งของคุณช่วยชีวิตทีมขุดแร่ไว้ได้เกือบทั้งหมด!',
        statChanges: { int: 8, karma: 14, fame: 10, stress: 8 },
        addFlags: ['p7_lowrank_dungeon_expert'],
        nextEventId: 'p7_hnt_ch03_step3',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'ใช้ระเบิดขุดแร่ดัดแปลงถล่มเสาหลักสังหารอสูรเฝ้าห้องลับด้วยตนเอง',
        outcomeText: 'คุณโค่นมอนสเตอร์ที่ระดับสูงกว่าตัวเองสองแรงก์ลงได้และได้แกนเวทพิเศษมาครอง!',
        statChanges: { str: 8, mana: 8, money: 420, hp: -14 },
        addFlags: ['p7_lowrank_giant_killer'],
        nextEventId: 'p7_hnt_ch03_step3',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch03_step3',
    packId: 'phase7_batch6_hunter_chains_1_6',
    title: 'ฉายา "ผู้เชี่ยวชาญเกตนอกตำรา" (บทที่ 3: นักล่าแรงก์ต่ำผู้ไม่ยอมแพ้)',
    world: 'hunter',
    category: 'guild',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 3,
    minAge: 17,
    maxAge: 54,
    chainId: 'p7_chain_hnt_03_low_rank_hunter',
    chainStep: 3,
    prerequisiteEventIds: ['p7_hnt_ch03_step2'],
    nextChainEventIds: ['p7_hnt_ch03_step4'],
    maxTriggersPerLife: 1,
    description: 'ข่าวการเอาชีวิตรอดและพิชิตห้องลับของคุณแพร่สะพัดในหมู่ฮันเตอร์อิสระ ฮันเตอร์แรงก์ต่ำจำนวนมากมาขอเข้าร่วมทีมกับคุณ ขณะที่กิลด์ใหญ่เสนอซื้อตัวคุณไปเป็นไกด์นำทาง',
    choices: [
      {
        id: 'c1',
        text: 'รวมกลุ่มฮันเตอร์แรงก์ต่ำตั้งทีมจู่โจมยุทธวิธีที่ใช้ไหวพริบและอาวุธประสานกัน',
        outcomeText: 'ทีมของคุณเคลียร์เกตแรงก์ C และ B ได้ด้วยสถิติไร้ผู้เสียชีวิตจนวงการฮันเตอร์สั่นสะเทือน',
        statChanges: { int: 7, str: 7, fame: 15, money: 450, karma: 10 },
        addFlags: ['p7_lowrank_tactical_squad'],
        nextEventId: 'p7_hnt_ch03_step4',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'รับงานที่ปรึกษานำทางเกตอันตรายให้กิลด์ใหญ่ด้วยค่าตัวระดับแรงก์ A',
        outcomeText: 'คุณทำเงินมหาศาลและได้ดูดซับแกนมานาชั้นดีจนพลังในตัวพัฒนาขึ้นอย่างต่อเนื่อง',
        statChanges: { money: 780, mana: 10, int: 6, fame: 12 },
        addFlags: ['p7_lowrank_elite_pathfinder'],
        nextEventId: 'p7_hnt_ch03_step4',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch03_step4',
    packId: 'phase7_batch6_hunter_chains_1_6',
    title: 'ตำนานนักล่าผู้พลิกชะตาจากจุดต่ำสุด (บทสรุป: นักล่าแรงก์ต่ำผู้ไม่ยอมแพ้)',
    world: 'hunter',
    category: 'gate',
    rarity: 'epic',
    weight: 12,
    intensityLevel: 5,
    minAge: 18,
    maxAge: 60,
    chainId: 'p7_chain_hnt_03_low_rank_hunter',
    chainStep: 4,
    prerequisiteEventIds: ['p7_hnt_ch03_step3'],
    maxTriggersPerLife: 1,
    description: 'จากคนที่เคยถูกมองว่าเป็นเพียงลูกหาบแรงก์ต่ำ บัดนี้คุณยืนอยู่บนจุดสูงสุดของทำเนียบนักล่าที่มีผลงานการเคลียร์เกตจริงมากที่สุดในเมือง',
    choices: [
      {
        id: 'c1',
        text: 'ก่อตั้งสหภาพและศูนย์ฝึกยุทธวิธีสำหรับฮันเตอร์แรงก์ต่ำทั่วประเทศ (Ending A: Champion of the Underdogs)',
        outcomeText: 'อัตราการเสียชีวิตของฮันเตอร์หน้าใหม่ลดลงกว่าครึ่ง คุณกลายเป็นวีรบุรุษที่ฮันเตอร์นับหมื่นเคารพรัก',
        statChanges: { fame: 25, karma: 22, money: 850, str: 8, mood: 20 },
        addFlags: ['p7_lowrank_ending_underdog_champion']
      },
      {
        id: 'c2',
        text: 'ปลดล็อกขีดจำกัดร่างกายจากการสั่งสมประสบการณ์จริงจนก้าวขึ้นเทียบชั้นแรงก์ S (Ending B: Limitless Survivor)',
        outcomeText: 'ความเชี่ยวชาญและพลังที่ผ่านสนามรบจริงนับพันครั้งทำให้คุณแข็งแกร่งไร้เทียมทาน',
        statChanges: { str: 16, mana: 14, int: 10, money: 1100, fame: 24, mood: 18 },
        addFlags: ['p7_lowrank_ending_limitless_survivor']
      }
    ]
  },

  // ============================================================================
  // CHAIN 4: THE GUILD RECRUIT (การเข้ากิลด์ครั้งแรกและการเมืองภายใน)
  // ============================================================================
  {
    id: 'p7_hnt_ch04_step1',
    packId: 'phase7_batch6_hunter_chains_1_6',
    title: 'สัญญาจ้างจากกิลด์เอเพ็กซ์ (บทที่ 1: คลื่นใต้น้ำในกิลด์ใหญ่)',
    world: 'hunter',
    category: 'guild',
    rarity: 'uncommon',
    weight: 12,
    intensityLevel: 2,
    minAge: 18,
    maxAge: 48,
    chainId: 'p7_chain_hnt_04_guild_recruit',
    chainStep: 1,
    nextChainEventIds: ['p7_hnt_ch04_step2'],
    maxTriggersPerLife: 1,
    description: 'คุณได้รับเชิญให้เซ็นสัญญาเข้าสังกัดกิลด์ใหญ่ในตึกระฟ้าใจกลางเมือง แต่เมื่อก้าวเข้าไปกลับพบว่าภายในกิลด์แบ่งออกเป็น "สายหัวหน้าทีมจู่โจมที่ 1" และ "สายรองประธานฝ่ายธุรกิจ"',
    choices: [
      {
        id: 'c1',
        text: 'มุ่งเน้นสร้างผลงานในทีมจู่โจมที่ 1 ด้วยฝีมือการรบที่โปร่งใส',
        outcomeText: 'หัวหน้าทีมจู่โจมที่ 1 ชื่นชมในความมุ่งมั่นและส่งคุณลงเรดสำคัญทันที',
        statChanges: { str: 6, mana: 5, money: 260, fame: 6 },
        addFlags: ['p7_recruit_strike_team_ally'],
        nextEventId: 'p7_hnt_ch04_step2',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'ผูกมิตรกับฝ่ายบริหารและเรียนรู้ระบบการจัดสรรสัมปทานเกตของกิลด์',
        outcomeText: 'คุณเข้าใจกลไกการเงินของกิลด์และได้รับโบนัสพิเศษจากโครงการสัมปทาน',
        statChanges: { int: 6, money: 340, fame: 5 },
        addFlags: ['p7_recruit_corporate_ally'],
        nextEventId: 'p7_hnt_ch04_step2',
        nextEventDelayMonths: 4
      }
    ]
  },
  {
    id: 'p7_hnt_ch04_step2',
    packId: 'phase7_batch6_hunter_chains_1_6',
    title: 'การแย่งชิงเครดิตบอสดันเจี้ยน (บทที่ 2: คลื่นใต้น้ำในกิลด์ใหญ่)',
    world: 'hunter',
    category: 'guild',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 3,
    minAge: 18,
    maxAge: 51,
    chainId: 'p7_chain_hnt_04_guild_recruit',
    chainStep: 2,
    prerequisiteEventIds: ['p7_hnt_ch04_step1'],
    nextChainEventIds: ['p7_hnt_ch04_step3'],
    maxTriggersPerLife: 1,
    description: 'หลังจบเรดระดับ B ที่คุณเป็นคนทำดาเมจหลัก หลานชายของรองประธานกิลด์พยายามแก้รายงานเพื่อเคลมผลงานและแกนเวทบอสไปเป็นของตนเอง',
    choices: [
      {
        id: 'c1',
        text: 'เปิดภาพจากโดรนบันทึกการรบกลางที่ประชุมกิลด์เพื่อทวงความเป็นธรรม',
        outcomeText: 'สมาชิกทีมจู่โจมทั้งหมดลุกขึ้นปรบมือสนับสนุนคุณ จนรองประธานไม่กล้าบิดเบือนผลงาน',
        statChanges: { fame: 12, money: 380, str: 4, karma: 6 },
        addFlags: ['p7_recruit_defended_merit'],
        nextEventId: 'p7_hnt_ch04_step3',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'เจรจาลับกับรองประธาน ยอมแบ่งเครดิตสื่อแลกกับสิทธิ์ถือหุ้นในเหมืองคริสตัลของกิลด์',
        outcomeText: 'คุณได้ผลประโยชน์ทางการเงินระยะยาวและอำนาจต่อรองในบอร์ดบริหารโดยไม่ต้องปะทะตรงๆ',
        statChanges: { money: 620, int: 7, fame: 4 },
        addFlags: ['p7_recruit_boardroom_deal'],
        nextEventId: 'p7_hnt_ch04_step3',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch04_step3',
    packId: 'phase7_batch6_hunter_chains_1_6',
    title: 'วิกฤตศรัทธาและการเลือกตั้งหัวหน้ากิลด์ (บทที่ 3: คลื่นใต้น้ำในกิลด์ใหญ่)',
    world: 'hunter',
    category: 'guild',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 4,
    minAge: 19,
    maxAge: 54,
    chainId: 'p7_chain_hnt_04_guild_recruit',
    chainStep: 3,
    prerequisiteEventIds: ['p7_hnt_ch04_step2'],
    nextChainEventIds: ['p7_hnt_ch04_step4'],
    maxTriggersPerLife: 1,
    description: 'กิลด์มาสเตอร์คนเก่าประกาศวางมือกะทันหันจากอาการบาดเจ็บเรื้อรัง ความขัดแย้งระหว่างสายนักรบและสายบริหารรุนแรงจนกิลด์เสี่ยงจะแตกเป็นเสี่ยงๆ',
    choices: [
      {
        id: 'c1',
        text: 'เสนอตัวเป็นตัวแทนคนรุ่นใหม่ที่เชื่อมประสานทั้งฝ่ายรบและฝ่ายบริหารเข้าด้วยกัน',
        outcomeText: 'วิสัยทัศน์และผลงานจริงของคุณชนะใจเสียงส่วนใหญ่ในที่ประชุมผู้ถือหุ้นและฮันเตอร์',
        statChanges: { int: 8, fame: 16, karma: 10 },
        addFlags: ['p7_recruit_unity_candidate'],
        nextEventId: 'p7_hnt_ch04_step4',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'นำทีมจู่โจมออกเคลียร์เกตระดับ A ที่กิลด์คู่แข่งทำพลาด เพื่อสร้างบารมีเด็ดขาด',
        outcomeText: 'ชัยชนะในเกตระดับ A ทำให้ไม่มีใครในกิลด์กล้าตั้งคำถามถึงความเป็นผู้นำของคุณอีก',
        statChanges: { str: 9, mana: 8, fame: 18, money: 500, hp: -10 },
        addFlags: ['p7_recruit_raid_supremacy'],
        nextEventId: 'p7_hnt_ch04_step4',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch04_step4',
    packId: 'phase7_batch6_hunter_chains_1_6',
    title: 'บัลลังก์กิลด์มาสเตอร์ยุคใหม่ (บทสรุป: คลื่นใต้น้ำในกิลด์ใหญ่)',
    world: 'hunter',
    category: 'guild',
    rarity: 'epic',
    weight: 12,
    intensityLevel: 5,
    minAge: 20,
    maxAge: 60,
    chainId: 'p7_chain_hnt_04_guild_recruit',
    chainStep: 4,
    prerequisiteEventIds: ['p7_hnt_ch04_step3'],
    maxTriggersPerLife: 1,
    description: 'จากสมาชิกใหม่ที่เพิ่งก้าวเข้าตึกกิลด์ในวันนั้น บัดนี้คุณยืนอยู่บนชั้นสูงสุดของตึกระฟ้าในฐานะผู้กุมชะตาขององค์กร',
    choices: [
      {
        id: 'c1',
        text: 'ขึ้นดำรงตำแหน่งกิลด์มาสเตอร์และปฏิรูปกิลด์ให้เน้นสวัสดิการและความปลอดภัยของฮันเตอร์ (Ending A: Reformed Guild Master)',
        outcomeText: 'กิลด์ของคุณกลายเป็นองค์กรในฝันที่ฮันเตอร์ฝีมือดีทั่วประเทศอยากเข้าร่วมมากที่สุด',
        statChanges: { fame: 25, money: 1100, karma: 16, mood: 18 },
        addFlags: ['p7_recruit_ending_guild_master']
      },
      {
        id: 'c2',
        text: 'แยกตัวออกมาตั้งกิลด์อิสระระดับพรีเมียมพร้อมดึงยอดฝีมือที่ภักดีตามออกมาด้วย (Ending B: Founder of the Vanguard Guild)',
        outcomeText: 'กิลด์ใหม่ของคุณทะยานขึ้นท็อปชาร์ตด้วยความคล่องตัวและผลกำไรต่อหัวสูงสุดในวงการ',
        statChanges: { money: 1450, str: 10, mana: 8, fame: 22, mood: 16 },
        addFlags: ['p7_recruit_ending_own_guild']
      }
    ]
  },

  // ============================================================================
  // CHAIN 5: THE BROKEN RAID (Raid ที่ผิดพลาดและผลกระทบระยะยาว)
  // ============================================================================
  {
    id: 'p7_hnt_ch05_step1',
    packId: 'phase7_batch6_hunter_chains_1_6',
    title: 'ข้อมูลเกตที่คลาดเคลื่อน (บทที่ 1: รอยแผลจากเรดมรณะ)',
    world: 'hunter',
    category: 'gate',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 4,
    minAge: 18,
    maxAge: 52,
    chainId: 'p7_chain_hnt_05_broken_raid',
    chainStep: 1,
    nextChainEventIds: ['p7_hnt_ch05_step2'],
    maxTriggersPerLife: 1,
    description: 'ทีมเรดของคุณเข้าไปในเกตที่ถูกประเมินว่าเป็นเพียงแรงก์ C แต่เมื่อเข้าสู่โถงในสุด ประตูมิติกลับล็อกตายและบอสระดับแรงก์ A "ราชันย์แมงมุมเงา" ปรากฏตัวขึ้นจากความมืด!',
    choices: [
      {
        id: 'c1',
        text: 'รับหน้าที่เป็นแนวหน้ารับการโจมตีของบอสเพื่อถ่วงเวลาให้ทีมซัพพอร์ตทำลายผนึกประตู',
        outcomeText: 'คุณได้รับบาดเจ็บหนักแต่ช่วยให้สมาชิกส่วนใหญ่หนีรอดออกมาได้ก่อนเกตจะปิดตาย',
        statChanges: { hp: -22, str: 6, karma: 16, fame: 8, stress: 12 },
        addFlags: ['p7_broken_raid_shielded_team'],
        nextEventId: 'p7_hnt_ch05_step2',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'สั่งกระจายกำลังเป็นสองส่วนและใช้ระเบิดมานาถล่มเพดานถ้ำทับร่างบอสเพื่อเปิดทางหนี',
        outcomeText: 'แผนฉุกเฉินของคุณพาทีมรอดออกมาได้หวุดหวิด แม้จะมีผู้บาดเจ็บและอุปกรณ์สูญหายทั้งหมด',
        statChanges: { int: 7, hp: -14, stress: 14, fame: 6 },
        addFlags: ['p7_broken_raid_tactical_retreat'],
        nextEventId: 'p7_hnt_ch05_step2',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch05_step2',
    packId: 'phase7_batch6_hunter_chains_1_6',
    title: 'ฝันร้ายและกระแสวิจารณ์หลังเหตุการณ์ (บทที่ 2: รอยแผลจากเรดมรณะ)',
    world: 'hunter',
    category: 'health',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 3,
    minAge: 18,
    maxAge: 55,
    chainId: 'p7_chain_hnt_05_broken_raid',
    chainStep: 2,
    prerequisiteEventIds: ['p7_hnt_ch05_step1'],
    nextChainEventIds: ['p7_hnt_ch05_step3'],
    maxTriggersPerLife: 1,
    description: 'หลังรอดจากเรดที่ล้มเหลว สื่อมวลชนบางสำนักตั้งคำถามถึงการตัดสินใจของทีมคุณ ขณะที่อาการบาดเจ็บและภาพจำในถ้ำมืดยังคงตามหลอกหลอนทุกคืน',
    choices: [
      {
        id: 'c1',
        text: 'เข้ารับการกายภาพบำบัดและดูแลเพื่อนร่วมทีมที่บาดเจ็บในโรงพยาบาลทุกวัน (-100 เงิน)',
        costMoney: 100,
        outcomeText: 'ความผูกพันของทีมผู้รอดชีวิตกลายเป็นเกราะทางใจที่ช่วยให้คุณก้าวผ่านฝันร้าย',
        statChanges: { hp: 14, stress: -14, karma: 12, mood: 8 },
        addFlags: ['p7_broken_raid_survivor_bond'],
        nextEventId: 'p7_hnt_ch05_step3',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'สืบสวนหาสาเหตุว่าทำไมเครื่องวัดระดับเกตของสมาคมจึงอ่านค่าผิดพลาด',
        outcomeText: 'คุณพบว่ามีบริษัทนายหน้าแอบดัดแปลงตัวเลขระดับเกตเพื่อประหยัดค่าจ้างทีมแรงก์สูง!',
        statChanges: { int: 9, stress: -6, fame: 8 },
        addFlags: ['p7_broken_raid_uncovered_fraud'],
        nextEventId: 'p7_hnt_ch05_step3',
        nextEventDelayMonths: 4
      }
    ]
  },
  {
    id: 'p7_hnt_ch05_step3',
    packId: 'phase7_batch6_hunter_chains_1_6',
    title: 'การหวนคืนของเกตแมงมุมเงา (บทที่ 3: รอยแผลจากเรดมรณะ)',
    world: 'hunter',
    category: 'gate',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 4,
    minAge: 19,
    maxAge: 58,
    chainId: 'p7_chain_hnt_05_broken_raid',
    chainStep: 3,
    prerequisiteEventIds: ['p7_hnt_ch05_step2'],
    nextChainEventIds: ['p7_hnt_ch05_step4'],
    maxTriggersPerLife: 1,
    description: 'เกตประเภทเดียวกันปรากฏขึ้นอีกครั้งที่เขตอุตสาหกรรม และกำลังจะเกิด Dungeon Break ในอีกไม่กี่ชั่วโมง ไม่มีทีมใดรู้รูปแบบการโจมตีของราชันย์แมงมุมเงาดีเท่าคุณอีกแล้ว',
    choices: [
      {
        id: 'c1',
        text: 'รวมทีมผู้รอดชีวิตชุดเดิมพร้อมอุปกรณ์ต้านพิษและแสงเวทบุกกลับไปสะสางบัญชีแค้น',
        outcomeText: 'ด้วยความเข้าใจรูปแบบของบอสอย่างทะลุปรุโปร่ง ทีมของคุณสังหารราชันย์แมงมุมเงาลงได้อย่างสมบูรณ์แบบ!',
        statChanges: { str: 9, mana: 9, fame: 18, money: 550, mood: 16, stress: -15 },
        addFlags: ['p7_broken_raid_redeemed_victory'],
        nextEventId: 'p7_hnt_ch05_step4',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'นำข้อมูลการสืบสวนแฉบริษัทนายหน้าทุจริตพร้อมนำหน่วยเฉพาะกิจของสมาคมเข้าเคลียร์เกต',
        outcomeText: 'ทั้งบอสในเกตและผู้ทุจริตเบื้องหลังถูกจัดการเรียบในวันเดียวกัน',
        statChanges: { int: 9, fame: 18, karma: 16, money: 480 },
        addFlags: ['p7_broken_raid_justice_served'],
        nextEventId: 'p7_hnt_ch05_step4',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch05_step4',
    packId: 'phase7_batch6_hunter_chains_1_6',
    title: 'แผลเป็นแห่งเกียรติยศ (บทสรุป: รอยแผลจากเรดมรณะ)',
    world: 'hunter',
    category: 'gate',
    rarity: 'epic',
    weight: 12,
    intensityLevel: 5,
    minAge: 20,
    maxAge: 62,
    chainId: 'p7_chain_hnt_05_broken_raid',
    chainStep: 4,
    prerequisiteEventIds: ['p7_hnt_ch05_step3'],
    maxTriggersPerLife: 1,
    description: 'ชัยชนะเหนือฝันร้ายในอดีตทำให้คุณได้รับการยกย่องไปทั่ววงการฮันเตอร์ในฐานะผู้นำที่ไม่เคยทอดทิ้งพ้องเพื่อนและไม่เคยยอมจำนนต่อความพ่ายแพ้',
    choices: [
      {
        id: 'c1',
        text: 'รับตำแหน่งผู้บัญชาการหน่วยกู้ภัยดันเจี้ยนฉุกเฉินแห่งสมาคมฮันเตอร์ (Ending A: Raid Rescue Commander)',
        outcomeText: 'ทุกครั้งที่มีทีมเรดติดอยู่ในเกตอันตราย ชื่อของคุณคือความหวังสูงสุดที่จะพาพวกเขากลับบ้าน',
        statChanges: { fame: 24, karma: 22, str: 8, money: 900, mood: 20, stress: -15 },
        addFlags: ['p7_broken_raid_ending_rescue_commander']
      },
      {
        id: 'c2',
        text: 'นำแกนเวทราชันย์แมงมุมเงามาสร้างศาสตราวุธระดับ S และขึ้นเป็นทีมเรดอิสระอันดับหนึ่ง (Ending B: Shadowbane Raider)',
        outcomeText: 'ศาสตราวุธเงาและชื่อเสียงจากการล้างตาทำให้ทีมของคุณรับค่าจ้างเรดในระดับสูงสุดของประเทศ',
        statChanges: { str: 12, mana: 12, money: 1300, fame: 22, mood: 18 },
        addFlags: ['p7_broken_raid_ending_shadowbane']
      }
    ]
  },

  // ============================================================================
  // CHAIN 6: THE RIVAL HUNTER (คู่แข่งที่เติบโตควบคู่กับผู้เล่น)
  // ============================================================================
  {
    id: 'p7_hnt_ch06_step1',
    packId: 'phase7_batch6_hunter_chains_1_6',
    title: 'การเผชิญหน้ากับดาวรุ่งอีกคนของรุ่น (บทที่ 1: คู่ปรับตลอดกาล)',
    world: 'hunter',
    category: 'rival',
    rarity: 'uncommon',
    weight: 12,
    intensityLevel: 3,
    minAge: 16,
    maxAge: 45,
    chainId: 'p7_chain_hnt_06_rival_hunter',
    chainStep: 1,
    nextChainEventIds: ['p7_hnt_ch06_step2'],
    maxTriggersPerLife: 1,
    description: 'ที่หน้าทางเข้าเกตฝึกซ้อม คุณได้พบกับ "คิริน" ฮันเตอร์ดาวรุ่งรุ่นเดียวกันที่มีสไตล์การต่อสู้ดุดันและประกาศต่อหน้าสื่อว่าจะก้าวขึ้นเป็นอันดับหนึ่งของรุ่นเหนือคุณให้ได้',
    choices: [
      {
        id: 'c1',
        text: 'ยิ้มรับคำท้าและแข่งกันทำเวลาเคลียร์เกตแบบตัวต่อตัว',
        outcomeText: 'คุณและคิรินทำสถิติเวลาไล่บี้กันเพียงเสี้ยววินาที กลายเป็นคู่ปรับที่สื่อจับตามองที่สุด',
        statChanges: { str: 6, mana: 5, fame: 10, mood: 6 },
        addFlags: ['p7_rival_friendly_competition'],
        nextEventId: 'p7_hnt_ch06_step2',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'ตอบกลับอย่างเยือกเย็นว่าผลงานในสนามรบจริงคือสิ่งเดียวที่จะตัดสินคุณค่าของฮันเตอร์',
        outcomeText: 'ท่าทีที่สุขุมของคุณยิ่งกระตุ้นให้คิรินฝึกหนักเพื่อเอาชนะคุณให้ได้',
        statChanges: { int: 6, mana: 5, fame: 8 },
        addFlags: ['p7_rival_serious_feud'],
        nextEventId: 'p7_hnt_ch06_step2',
        nextEventDelayMonths: 4
      }
    ]
  },
  {
    id: 'p7_hnt_ch06_step2',
    packId: 'phase7_batch6_hunter_chains_1_6',
    title: 'ศึกชิงบอสในเกตพื้นที่ทับซ้อน (บทที่ 2: คู่ปรับตลอดกาล)',
    world: 'hunter',
    category: 'rival',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 3,
    minAge: 17,
    maxAge: 48,
    chainId: 'p7_chain_hnt_06_rival_hunter',
    chainStep: 2,
    prerequisiteEventIds: ['p7_hnt_ch06_step1'],
    nextChainEventIds: ['p7_hnt_ch06_step3'],
    maxTriggersPerLife: 1,
    description: 'เกตสองแห่งเชื่อมทะลุถึงกันใต้ดินทำให้ทีมของคุณและทีมของคิรินมาบรรจบกันที่หน้าห้องบอส "อัศวินเพลิงทมิฬ" พร้อมกันพอดิบพอดี',
    choices: [
      {
        id: 'c1',
        text: 'พุ่งเข้าดวลกับบอสด้วยความเร็วเหนือชั้นเพื่อชิงจังหวะสังหารตัดหน้าคู่ปรับ',
        outcomeText: 'การโจมตีปิดฉากของคุณเฉือนชนะคิรินไปเพียงก้าวเดียว คุณคว้าแกนเวทบอสมาครองได้อย่างสะใจ',
        statChanges: { str: 8, mana: 6, money: 420, fame: 12, hp: -8 },
        addFlags: ['p7_rival_outpaced_boss_kill'],
        nextEventId: 'p7_hnt_ch06_step3',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'เสนอให้จับมือประสานคอมโบคู่เพื่อโค่นบอสโดยไม่ให้ลูกทีมของทั้งสองฝั่งบาดเจ็บ',
        outcomeText: 'การผสานพลังของคุณและคิรินรุนแรงจนบอสพ่ายแพ้ในพริบตา แม้คิรินจะบ่นอุบแต่ก็ยอมรับในฝีมือคุณ',
        statChanges: { str: 6, int: 6, money: 340, karma: 8, fame: 12 },
        addFlags: ['p7_rival_combo_synergy'],
        nextEventId: 'p7_hnt_ch06_step3',
        nextEventDelayMonths: 4
      }
    ]
  },
  {
    id: 'p7_hnt_ch06_step3',
    packId: 'phase7_batch6_hunter_chains_1_6',
    title: 'เมื่อคู่ปรับตกอยู่ในวงล้อมมรณะ (บทที่ 3: คู่ปรับตลอดกาล)',
    world: 'hunter',
    category: 'rival',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 4,
    minAge: 18,
    maxAge: 52,
    chainId: 'p7_chain_hnt_06_rival_hunter',
    chainStep: 3,
    prerequisiteEventIds: ['p7_hnt_ch06_step2'],
    nextChainEventIds: ['p7_hnt_ch06_step4'],
    maxTriggersPerLife: 1,
    description: 'คิรินบุกเดี่ยวเข้าไปในเกตแรงก์ A เพื่อหวังทำสถิติแซงหน้าคุณ แต่กลับถูกฝูงมอนสเตอร์กลายพันธุ์ล้อมกรอบและสัญญาณชีพกำลังอ่อนแรงลง',
    choices: [
      {
        id: 'c1',
        text: 'บุกทะลวงเข้าเกตไปช่วยคู่ปรับออกมา เพราะคนที่โค่นเขาได้ต้องเป็นคุณเท่านั้น!',
        outcomeText: 'คุณยืนหันหลังชนกับคิรินและกวาดล้างฝูงมอนสเตอร์กลายพันธุ์จนราบคาบ',
        statChanges: { str: 10, mana: 8, fame: 16, karma: 14, hp: -12 },
        addFlags: ['p7_rival_saved_life'],
        nextEventId: 'p7_hnt_ch06_step4',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'นำทีมสนับสนุนเข้าเคลียร์เส้นทางและรับช่วงต่อภารกิจพิชิตเกตแทนคิริน',
        outcomeText: 'คุณช่วยชีวิตคิรินไว้ได้พร้อมเคลียร์เกตสำเร็จ ทำให้เขายอมรับความพ่ายแพ้อย่างหมดหัวใจ',
        statChanges: { int: 8, str: 7, money: 500, fame: 16 },
        addFlags: ['p7_rival_completed_his_raid'],
        nextEventId: 'p7_hnt_ch06_step4',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_hnt_ch06_step4',
    packId: 'phase7_batch6_hunter_chains_1_6',
    title: 'แมตช์ตัดสินบนเวทีประลองฮันเตอร์แห่งชาติ (บทสรุป: คู่ปรับตลอดกาล)',
    world: 'hunter',
    category: 'rival',
    rarity: 'epic',
    weight: 12,
    intensityLevel: 5,
    minAge: 19,
    maxAge: 58,
    chainId: 'p7_chain_hnt_06_rival_hunter',
    chainStep: 4,
    prerequisiteEventIds: ['p7_hnt_ch06_step3'],
    maxTriggersPerLife: 1,
    description: 'ในศึกประลองฮันเตอร์แห่งชาติที่มีผู้ชมถ่ายทอดสดนับล้านคน คุณและคิรินโคจรมาพบกันในรอบชิงชนะเลิศด้วยสภาพร่างกายและพลังที่สมบูรณ์เต็มร้อยทั้งคู่',
    choices: [
      {
        id: 'c1',
        text: 'ทุ่มสุดตัวคว้าชัยชนะเด็ดขาดและก้าวขึ้นเป็นแชมเปี้ยนอันดับหนึ่งแต่เพียงผู้เดียว (Ending A: Undisputed Apex Rival)',
        outcomeText: 'หลังจากการดวลอันดุเดือด คุณเป็นฝ่ายคว้าแชมป์พร้อมเงินรางวัลและเสียงแซ่ซ้องทั่วประเทศ',
        statChanges: { str: 12, mana: 10, fame: 26, money: 1200, mood: 18 },
        addFlags: ['p7_rival_ending_undisputed_champion']
      },
      {
        id: 'c2',
        text: 'หลังจบการประลอง ชวนคิรินจับมือสร้างดูโอ้ทีมจู่โจมระดับตำนานของประเทศ (Ending B: Twin Stars of the Association)',
        outcomeText: 'จากคู่ปรับกลายเป็นคู่หูไร้พ่ายที่ไม่มีเกตระดับ S แห่งใดต้านทานการประสานพลังของพวกคุณได้',
        statChanges: { str: 10, mana: 10, fame: 24, money: 1050, karma: 14, mood: 20, stress: -15 },
        addFlags: ['p7_rival_ending_twin_stars']
      }
    ]
  }
];
