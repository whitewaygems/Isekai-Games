import { Phase7CompactEventSpec } from './normalizer';

/**
 * PHASE 7 — BATCH 3: ISEKAI STORY CHAINS 1 TO 6 (24 EVENTS — 6 CHAINS × 4 NODES)
 * Chains:
 * 1. THE FORGOTTEN HEIR (p7_isk_ch01_step1..4) — ทายาทตระกูลเก่าที่ถูกลืม
 * 2. THE MERCHANT'S RISE (p7_isk_ch02_step1..4) — สร้างกองคาราวานจากศูนย์
 * 3. THE MAGIC APPRENTICE (p7_isk_ch03_step1..4) — ศิษย์เวทกับการทดลองต้องห้าม
 * 4. THE CURSED BLESSING (p7_isk_ch04_step1..4) — พรเทพที่มีราคาต้องจ่าย
 * 5. THE FALLEN KNIGHT (p7_isk_ch05_step1..4) — อัศวินผู้เสียเกียรติและการไถ่บาป
 * 6. THE BORDER WAR (p7_isk_ch06_step1..4) — สงครามชายแดนที่เปลี่ยนชะตาชีวิต
 */
export const PHASE7_BATCH3_ISEKAI_CHAINS_1_6: Phase7CompactEventSpec[] = [
  // ============================================================================
  // CHAIN 1: THE FORGOTTEN HEIR (ทายาทตระกูลเก่าที่ถูกลืม)
  // ============================================================================
  {
    id: 'p7_isk_ch01_step1',
    packId: 'phase7_batch3_isekai_chains_1_6',
    title: 'ตราประทับโลหิตในหีบไม้เก่า (บทที่ 1: ทายาทที่ถูกลืม)',
    world: 'isekai',
    category: 'family',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 3,
    minAge: 14,
    maxAge: 45,
    chainId: 'p7_chain_isk_01_forgotten_heir',
    chainStep: 1,
    nextChainEventIds: ['p7_isk_ch01_step2'],
    maxTriggersPerLife: 1,
    description: 'ระหว่างจัดเก็บข้าวของเก่าของครอบครัว คุณค้นพบแหวนตราประจำตระกูลขุนนางโบราณที่สาบสูญไปเมื่อครึ่งศตวรรษก่อน พร้อมจดหมายลับที่ระบุว่าสายเลือดของคุณคือผู้สืบทอดที่แท้จริงของดินแดนแถบหุบเขาหมอก',
    choices: [
      {
        id: 'c1',
        text: 'นำแหวนไปให้ปราชญ์ประวัติศาสตร์ตรวจสอบอย่างลับๆ (-80 เงิน)',
        costMoney: 80,
        outcomeText: 'ปราชญ์ยืนยันว่าตรานี้เป็นของตระกูลวาลอเรียที่ถูกใส่ร้ายและยึดทรัพย์ในอดีต',
        statChanges: { int: 4, karma: 2 },
        addFlags: ['p7_heir_investigating_claim'],
        nextEventId: 'p7_isk_ch01_step2',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'ประกาศตัวต่อสมาคมขุนนางท้องถิ่นเพื่อทวงถามสิทธิ์โดยตรง',
        outcomeText: 'ขุนนางปัจจุบันที่ครองที่ดินเริ่มส่งคนมาจับตาดูความเคลื่อนไหวของคุณทันที',
        statChanges: { fame: 8, stress: 10 },
        addFlags: ['p7_heir_public_claim'],
        nextEventId: 'p7_isk_ch01_step2',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_isk_ch01_step2',
    packId: 'phase7_batch3_isekai_chains_1_6',
    title: 'เงาของตระกูลผู้แย่งชิง (บทที่ 2: ทายาทที่ถูกลืม)',
    world: 'isekai',
    category: 'politics',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 4,
    minAge: 14,
    maxAge: 48,
    chainId: 'p7_chain_isk_01_forgotten_heir',
    chainStep: 2,
    prerequisiteEventIds: ['p7_isk_ch01_step1'],
    nextChainEventIds: ['p7_isk_ch01_step3'],
    maxTriggersPerLife: 1,
    description: 'ลอร์ดเรนเดล ผู้ครอบครองปราสาทหุบเขาหมอกคนปัจจุบัน ส่งทูตลับมาพบคุณในยามวิกาล เขาเสนอทองคำก้อนโตแลกกับการที่คุณมอบแหวนตราและลงนามสละสิทธิ์ตลอดกาล มิฉะนั้นอาจมีอันตรายถึงชีวิต',
    choices: [
      {
        id: 'c1',
        text: 'ปฏิเสธคำขู่และรวบรวมอดีตข้ารับใช้เก่าที่ยังภักดี',
        outcomeText: 'อดีตอัศวินพิทักษ์ตระกูลมารวมตัวช่วยคุ้มกันคุณและเปิดเผยเส้นทางลับสู่ห้องเก็บหลักฐาน',
        statChanges: { fame: 6, str: 3, stress: 8 },
        addFlags: ['p7_heir_loyalist_route'],
        nextEventId: 'p7_isk_ch01_step3',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'แสร้งทำเป็นเจรจาถ่วงเวลาเพื่อล้วงความลับการทุจริตของลอร์ดเรนเดล',
        outcomeText: 'คุณได้สมุดบัญชีภาษีเถื่อนของลอร์ดเรนเดลมาไว้ในมือโดยที่อีกฝ่ายตายใจ',
        statChanges: { int: 6, luck: 3 },
        addFlags: ['p7_heir_intrigue_route'],
        nextEventId: 'p7_isk_ch01_step3',
        nextEventDelayMonths: 4
      }
    ]
  },
  {
    id: 'p7_isk_ch01_step3',
    packId: 'phase7_batch3_isekai_chains_1_6',
    title: 'การไต่สวนต่อหน้าสภาขุนนาง (บทที่ 3: ทายาทที่ถูกลืม)',
    world: 'isekai',
    category: 'politics',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 4,
    minAge: 14,
    maxAge: 50,
    chainId: 'p7_chain_isk_01_forgotten_heir',
    chainStep: 3,
    prerequisiteEventIds: ['p7_isk_ch01_step2'],
    nextChainEventIds: ['p7_isk_ch01_step4'],
    maxTriggersPerLife: 1,
    description: 'เรื่องราวสายเลือดที่สาบสูญถูกนำขึ้นสู่สภาขุนนางแห่งเมืองหลวง ลอร์ดเรนเดลกล่าวหาว่าคุณเป็นนักต้มตุ๋นและท้าพิสูจน์สิทธิ์ด้วยธรรมเนียมโบราณของอาณาจักร',
    choices: [
      {
        id: 'c1',
        text: 'รับคำท้าประลองเกียรติยศต่อหน้าสภาขุนนาง',
        outcomeText: 'คมดาบและพลังเวทของคุณสะกดสายตาขุนนางทั้งสภาจนตัวแทนของลอร์ดเรนเดลพ่ายแพ้',
        statChanges: { str: 5, mana: 4, fame: 12, hp: -12 },
        addFlags: ['p7_heir_trial_by_combat_won'],
        nextEventId: 'p7_isk_ch01_step4',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'เปิดโปงหลักฐานการกบฏและภาษีเถื่อนของตระกูลเรนเดลกลางสภา',
        outcomeText: 'หลักฐานมัดตัวแน่นหนาจนสภาสั่งอายัดทรัพย์สินของลอร์ดเรนเดลทันที',
        statChanges: { int: 7, fame: 10, karma: 4 },
        addFlags: ['p7_heir_legal_victory'],
        nextEventId: 'p7_isk_ch01_step4',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_isk_ch01_step4',
    packId: 'phase7_batch3_isekai_chains_1_6',
    title: 'ชะตากรรมแห่งหุบเขาหมอก (บทสรุป: ทายาทที่ถูกลืม)',
    world: 'isekai',
    category: 'family',
    rarity: 'epic',
    weight: 12,
    intensityLevel: 5,
    minAge: 15,
    maxAge: 55,
    chainId: 'p7_chain_isk_01_forgotten_heir',
    chainStep: 4,
    prerequisiteEventIds: ['p7_isk_ch01_step3'],
    maxTriggersPerLife: 1,
    description: 'ราชสำนักออกพระราชโองการคืนเกียรติยศให้ตระกูลวาลอเรีย คุณยืนอยู่หน้าประตูคฤหาสน์บรรพบุรุษพร้อมทางเลือกครั้งสำคัญว่าจะกำหนดอนาคตของตระกูลอย่างไร',
    choices: [
      {
        id: 'c1',
        text: 'ขึ้นครองตำแหน่งขุนนางเต็มตัวและฟื้นฟูหุบเขาหมอกให้รุ่งเรือง (Ending A: Noble Restoration)',
        outcomeText: 'คุณกลายเป็นลอร์ดผู้ปกครองหุบเขาหมอก ได้รับเบี้ยหวัดและบารมีในราชสำนักอย่างถาวร',
        statChanges: { money: 950, fame: 22, mood: 15, karma: 6 },
        addFlags: ['p7_heir_ending_noble_lord', 'noble_title_granted']
      },
      {
        id: 'c2',
        text: 'มอบที่ดินให้ชาวบ้านปกครองตนเองและนำทรัพย์สมบัติออกเดินทางอย่างอิสระ (Ending B: Free Scion)',
        outcomeText: 'ชาวเมืองยกย่องคุณเป็นวีรบุรุษผู้ปลดแอก ขณะที่คุณได้รับมรดกทองคำก้อนใหญ่โดยไม่ต้องแบกภาระการเมือง',
        statChanges: { money: 1200, karma: 16, mood: 18, stress: -15, fame: 15 },
        addFlags: ['p7_heir_ending_free_scion']
      }
    ]
  },

  // ============================================================================
  // CHAIN 2: THE MERCHANT'S RISE (สร้างกองคาราวานจากศูนย์)
  // ============================================================================
  {
    id: 'p7_isk_ch02_step1',
    packId: 'phase7_batch3_isekai_chains_1_6',
    title: 'เกวียนไม้คันแรกกับเส้นทางสายเกลือ (บทที่ 1: กำเนิดราชันย์พาณิชย์)',
    world: 'isekai',
    category: 'wealth',
    rarity: 'uncommon',
    weight: 12,
    intensityLevel: 2,
    minAge: 16,
    maxAge: 55,
    chainId: 'p7_chain_isk_02_merchant_rise',
    chainStep: 1,
    nextChainEventIds: ['p7_isk_ch02_step2'],
    maxTriggersPerLife: 1,
    description: 'ราคาสินค้าแร่เกลือและสมุนไพรเวทมนตร์ระหว่างเมืองท่ากับเมืองหน้าด่านต่างกันถึงสามเท่า คุณเห็นโอกาสตั้งกองคาราวานของตัวเองจากเกวียนไม้เพียงคันเดียว',
    choices: [
      {
        id: 'c1',
        text: 'ลงทุนเหมาสมุนไพรเวทมนตร์คุณภาพสูงไปขายเมืองหน้าด่าน (-150 เงิน)',
        costMoney: 150,
        outcomeText: 'สมุนไพรขายหมดเกลี้ยงในวันเดียว ทำให้คุณมีทุนตั้งต้นสำหรับขยายกองเกวียน',
        statChanges: { money: 360, int: 4, mood: 8 },
        addFlags: ['p7_caravan_herb_specialist'],
        nextEventId: 'p7_isk_ch02_step2',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'ร่วมลงขันกับพ่อค้าเร่รายย่อยเพื่อแชร์ความเสี่ยง',
        outcomeText: 'คุณได้เครือข่ายพ่อค้าพันธมิตรที่พร้อมเดินทางฝ่าเส้นทางทุรกันดารไปด้วยกัน',
        statChanges: { money: 190, fame: 5, luck: 3 },
        addFlags: ['p7_caravan_coalition_leader'],
        nextEventId: 'p7_isk_ch02_step2',
        nextEventDelayMonths: 4
      }
    ]
  },
  {
    id: 'p7_isk_ch02_step2',
    packId: 'phase7_batch3_isekai_chains_1_6',
    title: 'ศึกตัดราคาของสมาคมการค้าหลวง (บทที่ 2: กำเนิดราชันย์พาณิชย์)',
    world: 'isekai',
    category: 'career',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 3,
    minAge: 16,
    maxAge: 58,
    chainId: 'p7_chain_isk_02_merchant_rise',
    chainStep: 2,
    prerequisiteEventIds: ['p7_isk_ch02_step1'],
    nextChainEventIds: ['p7_isk_ch02_step3'],
    maxTriggersPerLife: 1,
    description: 'กองคาราวานของคุณเติบโตเร็วเกินไปจนสมาคมการค้าใหญ่เริ่มบีบคลังสินค้าไม่ให้รับฝากของของคุณ และจ้างกองโจรดักปล้นเส้นทางหลัก',
    choices: [
      {
        id: 'c1',
        text: 'ว่าจ้างปาร์ตี้นักผจญภัยฝีมือดีคุ้มกันและเปิดเส้นทางลัดผ่านหุบเขาอสูร (-200 เงิน)',
        costMoney: 200,
        outcomeText: 'กองคาราวานของคุณขนส่งเร็วกว่าคู่แข่งครึ่งหนึ่งและได้วัตถุดิบมอนสเตอร์มาขายเพิ่ม',
        statChanges: { money: 480, fame: 8, str: 2 },
        addFlags: ['p7_caravan_armed_route'],
        nextEventId: 'p7_isk_ch02_step3',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'ทำสัญญาผูกขาดโดยตรงกับโรงหลอมคนแคระและหมู่บ้านเอลฟ์',
        outcomeText: 'สินค้าของคุณเป็นของหายากที่สมาคมการค้าใหญ่ไม่สามารถหาซื้อมาตัดราคาได้',
        statChanges: { money: 420, int: 6, fame: 7 },
        addFlags: ['p7_caravan_exclusive_supply'],
        nextEventId: 'p7_isk_ch02_step3',
        nextEventDelayMonths: 4
      }
    ]
  },
  {
    id: 'p7_isk_ch02_step3',
    packId: 'phase7_batch3_isekai_chains_1_6',
    title: 'วิกฤตขาดแคลนเสบียงชายแดน (บทที่ 3: กำเนิดราชันย์พาณิชย์)',
    world: 'isekai',
    category: 'world',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 4,
    minAge: 17,
    maxAge: 60,
    chainId: 'p7_chain_isk_02_merchant_rise',
    chainStep: 3,
    prerequisiteEventIds: ['p7_isk_ch02_step2'],
    nextChainEventIds: ['p7_isk_ch02_step4'],
    maxTriggersPerLife: 1,
    description: 'พายุหิมะหลงฤดูตัดขาดป้อมปราการทางเหนือ พ่อค้าคนอื่นพากันกักตุนข้าวสารเพื่อโก่งราคาห้าเท่า ขณะที่คลังสินค้าของคุณมีเสบียงเต็มพิกัด',
    choices: [
      {
        id: 'c1',
        text: 'นำขบวนคาราวานฝ่าพายุไปขายในราคายุติธรรมเพื่อช่วยชีวิตชาวเมืองและทหาร',
        outcomeText: 'แม่ทัพชายแดนและชาวเมืองซาบซึ้งใจ มอบตราสิทธิพิเศษทางการค้าปลอดภาษีให้กองคาราวานของคุณ',
        statChanges: { money: 350, karma: 15, fame: 16, mood: 10 },
        addFlags: ['p7_caravan_hero_merchant'],
        nextEventId: 'p7_isk_ch02_step4',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'ขายเสบียงให้กองทัพในราคาพรีเมียมพร้อมทำสัญญาสัมปทานเหมืองแร่แลกเปลี่ยน',
        outcomeText: 'คุณฟันกำไรมหาศาลและได้สิทธิ์สัมปทานเหมืองแร่เวทมนตร์มาครอบครอง',
        statChanges: { money: 900, int: 5, karma: -6, fame: 8 },
        addFlags: ['p7_caravan_ruthless_mogul'],
        nextEventId: 'p7_isk_ch02_step4',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_isk_ch02_step4',
    packId: 'phase7_batch3_isekai_chains_1_6',
    title: 'สภาหอการค้าแห่งทวีป (บทสรุป: กำเนิดราชันย์พาณิชย์)',
    world: 'isekai',
    category: 'wealth',
    rarity: 'epic',
    weight: 12,
    intensityLevel: 5,
    minAge: 18,
    maxAge: 65,
    chainId: 'p7_chain_isk_02_merchant_rise',
    chainStep: 4,
    prerequisiteEventIds: ['p7_isk_ch02_step3'],
    maxTriggersPerLife: 1,
    description: 'จากเกวียนไม้คันเดียว บัดนี้ธงประจำกองคาราวานของคุณโบกสะบัดในทุกเมืองหลัก สภาหอการค้าเชิญคุณขึ้นดำรงตำแหน่งสูงสุด',
    choices: [
      {
        id: 'c1',
        text: 'ก่อตั้งเครือข่ายธนาคารและหอการค้าเสรีช่วยเหลือพ่อค้ารุ่นใหม่ (Ending A: Grand Guildmaster)',
        outcomeText: 'คุณกลายเป็นประธานสภาหอการค้าที่ได้รับความเคารพสูงสุดและมีรายได้ปันผลมั่นคงตลอดชีวิต',
        statChanges: { money: 1100, fame: 20, karma: 12, mood: 15 },
        addFlags: ['p7_caravan_ending_guildmaster']
      },
      {
        id: 'c2',
        text: 'ผูกขาดเส้นทางการค้าข้ามอาณาจักรและกุมอำนาจเศรษฐกิจเบื้องหลังราชบัลลังก์ (Ending B: Trade Sovereign)',
        outcomeText: 'แม้แต่กษัตริย์ยังต้องเกรงใจอำนาจทางการเงินของคุณ ความมั่งคั่งไหลเข้าคลังไม่ขาดสาย',
        statChanges: { money: 1650, int: 8, fame: 18, stress: 6 },
        addFlags: ['p7_caravan_ending_sovereign']
      }
    ]
  },

  // ============================================================================
  // CHAIN 3: THE MAGIC APPRENTICE (ศิษย์เวทกับการทดลองต้องห้าม)
  // ============================================================================
  {
    id: 'p7_isk_ch03_step1',
    packId: 'phase7_batch3_isekai_chains_1_6',
    title: 'ห้องสมุดชั้นใต้ดินของหอคอยเวท (บทที่ 1: ศิษย์เวทกับศาสตร์ต้องห้าม)',
    world: 'isekai',
    category: 'magic',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 3,
    minAge: 12,
    maxAge: 40,
    chainId: 'p7_chain_isk_03_magic_apprentice',
    chainStep: 1,
    nextChainEventIds: ['p7_isk_ch03_step2'],
    maxTriggersPerLife: 1,
    description: 'ขณะช่วยงานจัดเรียงคัมภีร์ในหอคอยเวทมนตร์ คุณพบตำราเวทแปรธาตุวิญญาณที่ถูกผนึกไว้โดยอดีตจอมเวทผู้สาบสูญ วงจรเวทในหน้ากระดาษสั่นพ้องกับมานาในร่างของคุณ',
    choices: [
      {
        id: 'c1',
        text: 'แอบคัดลอกวงจรเวทมาทดลองเดินมานาด้วยตนเองในยามดึก',
        outcomeText: 'มานาในร่างพุ่งทะยานอย่างรวดเร็วพร้อมกับความรู้เวทโบราณที่ไม่มีสอนในหลักสูตร',
        statChanges: { mana: 10, int: 6, stress: 6 },
        addFlags: ['p7_magic_secret_experiment'],
        nextEventId: 'p7_isk_ch03_step2',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'นำตำราไปปรึกษาอาจารย์จอมเวทอาวุโสที่คุณไว้ใจเพื่อร่วมกันศึกษา',
        outcomeText: 'อาจารย์ตกตะลึงแต่ยอมเปิดห้องวิจัยลับให้คุณร่วมศึกษาภายใต้การดูแลอย่างใกล้ชิด',
        statChanges: { mana: 7, int: 7, karma: 3 },
        addFlags: ['p7_magic_mentor_supervised'],
        nextEventId: 'p7_isk_ch03_step2',
        nextEventDelayMonths: 4
      }
    ]
  },
  {
    id: 'p7_isk_ch03_step2',
    packId: 'phase7_batch3_isekai_chains_1_6',
    title: 'รอยร้าวของแกนมานาจำลอง (บทที่ 2: ศิษย์เวทกับศาสตร์ต้องห้าม)',
    world: 'isekai',
    category: 'magic',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 4,
    minAge: 13,
    maxAge: 43,
    chainId: 'p7_chain_isk_03_magic_apprentice',
    chainStep: 2,
    prerequisiteEventIds: ['p7_isk_ch03_step1'],
    nextChainEventIds: ['p7_isk_ch03_step3'],
    maxTriggersPerLife: 1,
    description: 'การทดลองสร้างแกนมานาจำลองเกิดปฏิกิริยาย้อนกลับ พลังงานมืดเริ่มรั่วไหลในห้องวิจัยและดึงดูดหน่วยตรวจสอบวินัยเวทมนตร์ให้มุ่งหน้ามาตรวจสอบ',
    choices: [
      {
        id: 'c1',
        text: 'ดูดซับพลังงานส่วนเกินเข้าสู่ร่างกายตนเองเพื่อหยุดการระเบิด',
        outcomeText: 'คุณรอดพ้นจากการถูกจับได้และได้แกนมานาพิเศษในร่าง แม้ต้องแลกด้วยอาการบาดเจ็บภายใน',
        statChanges: { mana: 14, hp: -18, stress: 10 },
        addFlags: ['p7_magic_absorbed_core'],
        nextEventId: 'p7_isk_ch03_step3',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'ใช้วงจรเวทบริสุทธิ์หักล้างและเปิดเผยงานวิจัยในฐานะทฤษฎีป้องกันภัย',
        outcomeText: 'หน่วยตรวจสอบทึ่งในความสามารถการควบคุมเวทของคุณ แต่สั่งให้ส่งรายงานความคืบหน้าทุกเดือน',
        statChanges: { int: 8, mana: 8, fame: 7 },
        addFlags: ['p7_magic_sanctioned_research'],
        nextEventId: 'p7_isk_ch03_step3',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_isk_ch03_step3',
    packId: 'phase7_batch3_isekai_chains_1_6',
    title: 'ข้อเสนอจากสภาเงาแห่งศาสตร์มืด (บทที่ 3: ศิษย์เวทกับศาสตร์ต้องห้าม)',
    world: 'isekai',
    category: 'magic',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 4,
    minAge: 14,
    maxAge: 46,
    chainId: 'p7_chain_isk_03_magic_apprentice',
    chainStep: 3,
    prerequisiteEventIds: ['p7_isk_ch03_step2'],
    nextChainEventIds: ['p7_isk_ch03_step4'],
    maxTriggersPerLife: 1,
    description: 'จอมเวทลึกลับผู้เป็นเจ้าของตำราตัวจริงปรากฏตัวขึ้น เขาชวนคุณเข้าร่วมภาคีเวทเร้นลับที่จะปลดล็อกขีดจำกัดของมนุษย์ แต่ต้องทรยศต่อหอคอยเวทมนตร์',
    choices: [
      {
        id: 'c1',
        text: 'ปฏิเสธและใช้ความรู้จากตำราของเขาเองเข้าดวลเวทเพื่อปกป้องหอคอย',
        outcomeText: 'คุณเอาชนะจอมเวทนอกรีตด้วยคาถาที่ดัดแปลงให้สมบูรณ์กว่าต้นฉบับ',
        statChanges: { mana: 12, int: 6, fame: 14, karma: 10, hp: -10 },
        addFlags: ['p7_magic_defended_tower'],
        nextEventId: 'p7_isk_ch03_step4',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'แสร้งรับข้อเสนอเพื่อชิงศิลาปราชญ์ต้นกำเนิดมาเป็นของตนเอง',
        outcomeText: 'คุณฉวยจังหวะชิงศิลาปราชญ์และหลบหนีออกมาพร้อมขุมพลังเวทมหาศาล',
        statChanges: { mana: 18, int: 7, karma: -8, luck: 4 },
        addFlags: ['p7_magic_stole_philosopher_stone'],
        nextEventId: 'p7_isk_ch03_step4',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_isk_ch03_step4',
    packId: 'phase7_batch3_isekai_chains_1_6',
    title: 'รุ่งอรุณของมหาจอมเวทบทใหม่ (บทสรุป: ศิษย์เวทกับศาสตร์ต้องห้าม)',
    world: 'isekai',
    category: 'magic',
    rarity: 'epic',
    weight: 12,
    intensityLevel: 5,
    minAge: 15,
    maxAge: 50,
    chainId: 'p7_chain_isk_03_magic_apprentice',
    chainStep: 4,
    prerequisiteEventIds: ['p7_isk_ch03_step3'],
    maxTriggersPerLife: 1,
    description: 'ผลงานการค้นคว้าของคุณเปลี่ยนโฉมหน้าวงการเวทมนตร์ของอาณาจักร ถึงเวลาตัดสินใจว่าจะนำศาสตร์แห่งแกนมานาไปใช้ในเส้นทางใด',
    choices: [
      {
        id: 'c1',
        text: 'ปฏิรูปหลักสูตรหอคอยเวทและขึ้นเป็นอาร์คเมจผู้พิทักษ์อาณาจักร (Ending A: Archmage Reformer)',
        outcomeText: 'คุณได้รับการแต่งตั้งเป็นมหาจอมเวทอายุน้อยที่สุดในประวัติศาสตร์หอคอย',
        statChanges: { mana: 16, int: 10, fame: 22, money: 700, karma: 8 },
        addFlags: ['p7_magic_ending_archmage']
      },
      {
        id: 'c2',
        text: 'สร้างหอคอยเวทอิสระของตนเองเพื่อศึกษาศาสตร์ลี้ลับไร้พันธนาการ (Ending B: Sovereign Magus)',
        outcomeText: 'หอคอยอิสระของคุณกลายเป็นศูนย์กลางความรู้ที่แม้แต่ราชสำนักยังต้องส่งทูตมาขอคำปรึกษา',
        statChanges: { mana: 22, int: 12, money: 850, mood: 15 },
        addFlags: ['p7_magic_ending_sovereign_magus']
      }
    ]
  },

  // ============================================================================
  // CHAIN 4: THE CURSED BLESSING (พรเทพที่มีราคาต้องจ่าย)
  // ============================================================================
  {
    id: 'p7_isk_ch04_step1',
    packId: 'phase7_batch3_isekai_chains_1_6',
    title: 'เสียงกระซิบจากแท่นบูชาโบราณ (บทที่ 1: พรเทพต้องสาป)',
    world: 'isekai',
    category: 'faith',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 3,
    minAge: 14,
    maxAge: 50,
    chainId: 'p7_chain_isk_04_cursed_blessing',
    chainStep: 1,
    nextChainEventIds: ['p7_isk_ch04_step2'],
    maxTriggersPerLife: 1,
    description: 'ในวิหารร้างกลางป่าลึก รูปปั้นทวยเทพไร้ร่องรอยนามเปล่งแสงประทับตราอักขระสีทองปนดำลงบนฝ่ามือของคุณ มอบพลังเหนือมนุษย์ให้พร้อมกับความกระหายพลังชีวิตยามค่ำคืน',
    choices: [
      {
        id: 'c1',
        text: 'ยอมรับพลังแห่งตราประทับและใช้มันปราบมอนสเตอร์ระดับสูง',
        outcomeText: 'พลังของคุณเพิ่มขึ้นอย่างก้าวกระโดด แต่ทุกครั้งที่ใช้พลังความเครียดจะกัดกินจิตใจ',
        statChanges: { str: 8, mana: 10, stress: 10 },
        addFlags: ['p7_blessing_embraced_power'],
        nextEventId: 'p7_isk_ch04_step2',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'เดินทางไปขอคำชี้แนะจากนักบุญหญิงแห่งมหาวิหารหลวง',
        outcomeText: 'นักบุญหญิงช่วยลงอาคมสะกดผลข้างเคียงชั่วคราว และเตือนว่านี่คือเศษเสี้ยวของเทพผู้ล่วงหล่น',
        statChanges: { mana: 6, int: 5, karma: 5 },
        addFlags: ['p7_blessing_sought_purification'],
        nextEventId: 'p7_isk_ch04_step2',
        nextEventDelayMonths: 4
      }
    ]
  },
  {
    id: 'p7_isk_ch04_step2',
    packId: 'phase7_batch3_isekai_chains_1_6',
    title: 'ราคาของปาฏิหาริย์ (บทที่ 2: พรเทพต้องสาป)',
    world: 'isekai',
    category: 'faith',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 4,
    minAge: 14,
    maxAge: 53,
    chainId: 'p7_chain_isk_04_cursed_blessing',
    chainStep: 2,
    prerequisiteEventIds: ['p7_isk_ch04_step1'],
    nextChainEventIds: ['p7_isk_ch04_step3'],
    maxTriggersPerLife: 1,
    description: 'โรคระบาดเวทมนตร์แพร่กระจายในหมู่บ้านใกล้เคียง ตราประทับบนมือของคุณสามารถดูดกลืนคำสาปจากชาวบ้านมาแปรเปลี่ยนเป็นพลังได้ แต่จะทำให้คำสาปสะสมในตัวคุณแทน',
    choices: [
      {
        id: 'c1',
        text: 'ดูดกลืนคำสาปช่วยชีวิตชาวบ้านทั้งหมดโดยไม่หวั่นผลกระทบ',
        outcomeText: 'ชาวบ้านรอดชีวิตและบูชาคุณดั่งผู้โปรดสัตว์ แม้ร่างกายของคุณจะแบกรับไอคำสาปหนักอึ้ง',
        statChanges: { hp: -15, mana: 12, karma: 16, fame: 12 },
        addFlags: ['p7_blessing_martyr_healer'],
        nextEventId: 'p7_isk_ch04_step3',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'สร้างผลึกเวทกักเก็บคำสาปแยกออกมาแทนการรับเข้าสู่ร่างกายโดยตรง',
        outcomeText: 'คุณควบคุมการแพร่ระบาดได้โดยไม่เจ็บหนัก และได้ผลึกพลังงานคำสาปบริสุทธิ์มาวิจัย',
        statChanges: { int: 7, mana: 9, money: 250 },
        addFlags: ['p7_blessing_crystal_channeler'],
        nextEventId: 'p7_isk_ch04_step3',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_isk_ch04_step3',
    packId: 'phase7_batch3_isekai_chains_1_6',
    title: 'ศาลศาสนาและการพิพากษา (บทที่ 3: พรเทพต้องสาป)',
    world: 'isekai',
    category: 'faith',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 4,
    minAge: 15,
    maxAge: 56,
    chainId: 'p7_chain_isk_04_cursed_blessing',
    chainStep: 3,
    prerequisiteEventIds: ['p7_isk_ch04_step2'],
    nextChainEventIds: ['p7_isk_ch04_step4'],
    maxTriggersPerLife: 1,
    description: 'อัศวินศักดิ์สิทธิ์จากศาสนจักรล้อมที่พักของคุณ โดยกล่าวหาว่าตราประทับบนมือคุณคือสัญญาณของเทพมารที่จะนำภัยพิบัติมาสู่อาณาจักร',
    choices: [
      {
        id: 'c1',
        text: 'สำแดงปาฏิหาริย์ชำระล้างมลทินต่อหน้าฝูงชนเพื่อพิสูจน์เจตจำนงอันบริสุทธิ์',
        outcomeText: 'แสงสีทองจากตราประทับรักษาบาดแผลของอัศวินที่บาดเจ็บจนฝูงชนก้มลงคุกเข่าศรัทธา',
        statChanges: { mana: 10, fame: 15, karma: 10 },
        addFlags: ['p7_blessing_miracle_proven'],
        nextEventId: 'p7_isk_ch04_step4',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'ปลดปล่อยคลื่นพลังสยบกองอัศวินโดยไม่ฆ่าใครเพื่อประกาศอิสรภาพจากศาสนจักร',
        outcomeText: 'กองอัศวินพ่ายแพ้ราบคาบ ศาสนจักรไม่กล้าส่งคนมาคุกคามคุณโดยตรงอีก',
        statChanges: { str: 8, mana: 12, fame: 14, stress: 6 },
        addFlags: ['p7_blessing_defied_inquisition'],
        nextEventId: 'p7_isk_ch04_step4',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_isk_ch04_step4',
    packId: 'phase7_batch3_isekai_chains_1_6',
    title: 'พันธสัญญาเหนือกาลเวลา (บทสรุป: พรเทพต้องสาป)',
    world: 'isekai',
    category: 'faith',
    rarity: 'epic',
    weight: 12,
    intensityLevel: 5,
    minAge: 16,
    maxAge: 60,
    chainId: 'p7_chain_isk_04_cursed_blessing',
    chainStep: 4,
    prerequisiteEventIds: ['p7_isk_ch04_step3'],
    maxTriggersPerLife: 1,
    description: 'จิตวิญญาณแห่งเทพโบราณในตราประทับตื่นขึ้นอย่างสมบูรณ์ในห้วงนิมิต มอบทางเลือกสุดท้ายให้คุณในฐานะผู้ถือครองตราที่แข็งแกร่งที่สุด',
    choices: [
      {
        id: 'c1',
        text: 'หลอมรวมแสงและเงาเข้าด้วยกัน กลายเป็นผู้ถือครองพรทวิลักษณ์ที่ไร้ผลข้างเคียง (Ending A: Sovereign of Twilight)',
        outcomeText: 'คำสาปสลายไปเหลือเพียงพลังศักดิ์สิทธิ์และพลังมืดที่เกื้อหนุนกันอย่างสมบูรณ์แบบ',
        statChanges: { mana: 20, str: 10, hp: 20, fame: 18, mood: 15 },
        addFlags: ['p7_blessing_ending_twilight_sovereign']
      },
      {
        id: 'c2',
        text: 'ปลดปล่อยวิญญาณเทพโบราณสู่อิสรภาพและรับพรแห่งชีวิตอันยืนยาวเป็นการตอบแทน (Ending B: Divine Liberation)',
        outcomeText: 'เทพโบราณอวยพรให้ร่างกายของคุณแข็งแกร่งดุจเหล็กกล้าและเปี่ยมด้วยโชคชะตาศักดิ์สิทธิ์',
        statChanges: { hp: 30, luck: 12, karma: 18, mood: 20, stress: -20 },
        addFlags: ['p7_blessing_ending_divine_liberation']
      }
    ]
  },

  // ============================================================================
  // CHAIN 5: THE FALLEN KNIGHT (อัศวินผู้เสียเกียรติและการไถ่บาป)
  // ============================================================================
  {
    id: 'p7_isk_ch05_step1',
    packId: 'phase7_batch3_isekai_chains_1_6',
    title: 'ดาบหักกลางสมรภูมิ (บทที่ 1: เกียรติยศของอัศวินผู้ล่วงหล่น)',
    world: 'isekai',
    category: 'military',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 3,
    minAge: 16,
    maxAge: 50,
    chainId: 'p7_chain_isk_05_fallen_knight',
    chainStep: 1,
    nextChainEventIds: ['p7_isk_ch05_step2'],
    maxTriggersPerLife: 1,
    description: 'ในการลาดตระเวนคุ้มกันเสบียง นายพลผู้บังคับบัญชาสั่งถอยทัพทิ้งชาวบ้านให้เผชิญฝูงอสูร เพื่อรักษาขบวนรถสมบัติของขุนนาง คุณตัดสินใจขัดคำสั่งจนถูกตั้งข้อหาฝ่าฝืนวินัยทัพ',
    choices: [
      {
        id: 'c1',
        text: 'ยืนหยัดปกป้องชาวบ้านจนคนสุดท้ายหนีรอด แม้ต้องถูกลงทัณฑ์',
        outcomeText: 'ชาวบ้านรอดชีวิตทั้งหมด แต่คุณถูกริบตราอัศวินชั่วคราวจากคำให้การเท็จของนายพล',
        statChanges: { str: 6, karma: 14, fame: -5, hp: -12 },
        addFlags: ['p7_knight_protected_villagers'],
        nextEventId: 'p7_isk_ch05_step2',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'รวบรวมบันทึกคำสั่งทัพไว้เป็นหลักฐานพร้อมพาหน่วยย่อยตีฝ่าวงล้อม',
        outcomeText: 'คุณรักษาชีวิตลูกน้องไว้ได้และเก็บหลักฐานความผิดพลาดของนายพลซ่อนไว้',
        statChanges: { int: 5, str: 4, stress: 8 },
        addFlags: ['p7_knight_kept_evidence'],
        nextEventId: 'p7_isk_ch05_step2',
        nextEventDelayMonths: 4
      }
    ]
  },
  {
    id: 'p7_isk_ch05_step2',
    packId: 'phase7_batch3_isekai_chains_1_6',
    title: 'เส้นทางของอัศวินไร้สังกัด (บทที่ 2: เกียรติยศของอัศวินผู้ล่วงหล่น)',
    world: 'isekai',
    category: 'military',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 3,
    minAge: 16,
    maxAge: 53,
    chainId: 'p7_chain_isk_05_fallen_knight',
    chainStep: 2,
    prerequisiteEventIds: ['p7_isk_ch05_step1'],
    nextChainEventIds: ['p7_isk_ch05_step3'],
    maxTriggersPerLife: 1,
    description: 'ในฐานะอัศวินพเนจรไร้ตรา คุณเดินทางมาถึงเมืองชายแดนที่กำลังถูกกองโจรและมอนสเตอร์คุกคาม ขณะที่กองทัพหลวงเพิกเฉยไม่ส่งกำลังบำรุงมาช่วย',
    choices: [
      {
        id: 'c1',
        text: 'ฝึกฝนกองกำลังอาสาสมัครชาวบ้านและนำทัพออกปราบค่ายโจรด้วยตนเอง',
        outcomeText: 'ชื่อเสียงของ "อัศวินเกราะเทาผู้พิทักษ์ชายแดน" เลื่องลือไปทั่วภูมิภาค',
        statChanges: { str: 7, fame: 12, karma: 10, money: 220 },
        addFlags: ['p7_knight_people_champion'],
        nextEventId: 'p7_isk_ch05_step3',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'ลอบสืบสาวเครือข่ายกองโจรจนพบว่านายพลที่ใส่ร้ายคุณเป็นผู้อยู่เบื้องหลัง',
        outcomeText: 'คุณจับตัวหัวหน้าโจรพร้อมจดหมายสั่งการที่มีลายมือของนายพลทุจริต',
        statChanges: { int: 7, str: 5, money: 300 },
        addFlags: ['p7_knight_uncovered_conspiracy'],
        nextEventId: 'p7_isk_ch05_step3',
        nextEventDelayMonths: 4
      }
    ]
  },
  {
    id: 'p7_isk_ch05_step3',
    packId: 'phase7_batch3_isekai_chains_1_6',
    title: 'การเผชิญหน้า ณ ป้อมปราการหลวง (บทที่ 3: เกียรติยศของอัศวินผู้ล่วงหล่น)',
    world: 'isekai',
    category: 'military',
    rarity: 'rare',
    weight: 10,
    intensityLevel: 4,
    minAge: 17,
    maxAge: 56,
    chainId: 'p7_chain_isk_05_fallen_knight',
    chainStep: 3,
    prerequisiteEventIds: ['p7_isk_ch05_step2'],
    nextChainEventIds: ['p7_isk_ch05_step4'],
    maxTriggersPerLife: 1,
    description: 'กองทัพมอนสเตอร์ขนาดใหญ่บุกประชิดป้อมปราการหลวง นายพลผู้เคยใส่ร้ายคุณกำลังเพลี่ยงพล้ำและตกอยู่ในวงล้อมศัตรู',
    choices: [
      {
        id: 'c1',
        text: 'ควบม้านำกองกำลังอาสาเข้ากอบกู้ป้อมปราการและช่วยชีวิตทหารทั้งหมด',
        outcomeText: 'ทหารทั้งกองทัพโห่ร้องสรรเสริญคุณ และนายพลผู้ทุจริตจำต้องคุกเข่าสารภาพความผิดต่อหน้าแม่ทัพใหญ่',
        statChanges: { str: 9, fame: 18, karma: 12, hp: -10 },
        addFlags: ['p7_knight_heroic_rescue'],
        nextEventId: 'p7_isk_ch05_step4',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'เข้ายึดการบัญชาการรบแทนนายพลที่ไร้ความสามารถและบดขยี้แม่ทัพอสูร',
        outcomeText: 'กลยุทธ์และเพลงดาบของคุณพลิกวิกฤตเป็นชัยชนะอย่างเด็ดขาด',
        statChanges: { str: 8, int: 6, fame: 16 },
        addFlags: ['p7_knight_tactical_takeover'],
        nextEventId: 'p7_isk_ch05_step4',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_isk_ch05_step4',
    packId: 'phase7_batch3_isekai_chains_1_6',
    title: 'คำสัตย์ปฏิญาณแห่งคมดาบใหม่ (บทสรุป: เกียรติยศของอัศวินผู้ล่วงหล่น)',
    world: 'isekai',
    category: 'military',
    rarity: 'epic',
    weight: 12,
    intensityLevel: 5,
    minAge: 18,
    maxAge: 60,
    chainId: 'p7_chain_isk_05_fallen_knight',
    chainStep: 4,
    prerequisiteEventIds: ['p7_isk_ch05_step3'],
    maxTriggersPerLife: 1,
    description: 'กษัตริย์เสด็จมาพระราชทานดาบเกียรติยศคืนให้คุณด้วยพระองค์เอง พร้อมเสนอตำแหน่งผู้บัญชาการกองอัศวินหลวง',
    choices: [
      {
        id: 'c1',
        text: 'รับตำแหน่งผู้บัญชาการอัศวินหลวงเพื่อปฏิรูปกองทัพให้เที่ยงธรรม (Ending A: Grand Paladin Commander)',
        outcomeText: 'คุณกลายเป็นแม่ทัพคู่บัลลังก์ที่ทหารและประชาชนศรัทธาอย่างสุดหัวใจ',
        statChanges: { str: 10, fame: 25, money: 850, karma: 14, mood: 15 },
        addFlags: ['p7_knight_ending_grand_commander']
      },
      {
        id: 'c2',
        text: 'ก่อตั้งภาคีอัศวินอิสระที่ขึ้นตรงต่อการปกป้องประชาชนเท่านั้น (Ending B: Order of the Silver Dawn)',
        outcomeText: 'ภาคีอัศวินรุ่งอรุณสีเงินของคุณกลายเป็นตำนานผู้พิทักษ์ที่ไม่ขึ้นกับเกมการเมืองใดๆ',
        statChanges: { str: 12, fame: 22, karma: 20, mood: 18, money: 600 },
        addFlags: ['p7_knight_ending_free_order']
      }
    ]
  },

  // ============================================================================
  // CHAIN 6: THE BORDER WAR (สงครามชายแดนที่เปลี่ยนชะตาชีวิต)
  // ============================================================================
  {
    id: 'p7_isk_ch06_step1',
    packId: 'phase7_batch3_isekai_chains_1_6',
    title: 'เปลวไฟที่แนวป้อมปราการตะวันออก (บทที่ 1: มหาสงครามชายแดน)',
    world: 'isekai',
    category: 'military',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 4,
    minAge: 16,
    maxAge: 55,
    chainId: 'p7_chain_isk_06_border_war',
    chainStep: 1,
    nextChainEventIds: ['p7_isk_ch06_step2'],
    maxTriggersPerLife: 1,
    description: 'ความขัดแย้งเรื่องดินแดนแร่เวทมนตร์ปะทุเป็นสงครามชายแดนเต็มรูปแบบ เสียงแตรศึกดังกึกก้องไปทั่วทุกเมือง และอาณาจักรประกาศระดมพลครั้งใหญ่',
    choices: [
      {
        id: 'c1',
        text: 'อาสาเข้าร่วมหน่วยจู่โจมแนวหน้าเพื่อหยุดยั้งการรุกคืบของข้าศึก',
        outcomeText: 'ผลงานในการรบปะทะแรกทำให้คุณได้รับการเลื่อนขั้นเป็นหัวหน้าหมู่รบพิเศษ',
        statChanges: { str: 7, mana: 5, fame: 10, hp: -10 },
        addFlags: ['p7_war_frontline_vanguard'],
        nextEventId: 'p7_isk_ch06_step2',
        nextEventDelayMonths: 4
      },
      {
        id: 'c2',
        text: 'ทำหน้าที่ฝ่ายเสนาธิการและจัดการขบวนส่งบำรุงกำลัง',
        outcomeText: 'การวางแผนเสบียงและข่าวกรองของคุณช่วยให้กองทัพตั้งรับได้อย่างแข็งแกร่ง',
        statChanges: { int: 8, money: 250, fame: 8 },
        addFlags: ['p7_war_strategist_corps'],
        nextEventId: 'p7_isk_ch06_step2',
        nextEventDelayMonths: 4
      }
    ]
  },
  {
    id: 'p7_isk_ch06_step2',
    packId: 'phase7_batch3_isekai_chains_1_6',
    title: 'ยุทธการช่องเขาหมอกโลหิต (บทที่ 2: มหาสงครามชายแดน)',
    world: 'isekai',
    category: 'military',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 4,
    minAge: 16,
    maxAge: 58,
    chainId: 'p7_chain_isk_06_border_war',
    chainStep: 2,
    prerequisiteEventIds: ['p7_isk_ch06_step1'],
    nextChainEventIds: ['p7_isk_ch06_step3'],
    maxTriggersPerLife: 1,
    description: 'ทัพข้าศึกเตรียมอ้อมผ่านช่องเขาลับเพื่อตลบหลังค่ายหลัก คุณตรวจพบแผนการนี้ก่อนที่กำลังเสริมของทัพหลวงจะเดินทางมาถึง',
    choices: [
      {
        id: 'c1',
        text: 'นำหน่วยกล้าตายเข้าตรึงช่องเขาและใช้วงเวทถล่มผาหินปิดเส้นทาง',
        outcomeText: 'หินถล่มปิดกั้นทัพข้าศึกได้สำเร็จ คุณกลายเป็นวีรบุรุษแห่งช่องเขาหมอก',
        statChanges: { str: 8, mana: 8, fame: 15, hp: -15 },
        addFlags: ['p7_war_held_the_pass'],
        nextEventId: 'p7_isk_ch06_step3',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'วางกับดักลวงทัพข้าศึกให้เข้ามาติดในหุบเขาปิดตายแล้วเจรจาให้ยอมจำนน',
        outcomeText: 'ทหารข้าศึกกว่าพันนายยอมวางอาวุธโดยแทบไม่ต้องเสียเลือดเนื้อ',
        statChanges: { int: 9, karma: 10, fame: 14 },
        addFlags: ['p7_war_bloodless_ambush'],
        nextEventId: 'p7_isk_ch06_step3',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_isk_ch06_step3',
    packId: 'phase7_batch3_isekai_chains_1_6',
    title: 'ความจริงเบื้องหลังไฟสงคราม (บทที่ 3: มหาสงครามชายแดน)',
    world: 'isekai',
    category: 'politics',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 4,
    minAge: 17,
    maxAge: 60,
    chainId: 'p7_chain_isk_06_border_war',
    chainStep: 3,
    prerequisiteEventIds: ['p7_isk_ch06_step2'],
    nextChainEventIds: ['p7_isk_ch06_step4'],
    maxTriggersPerLife: 1,
    description: 'เชลยศึกชั้นสูงเปิดเผยว่าสงครามครั้งนี้ถูกปลุกปั่นโดยกลุ่มพ่อค้าอาวุธและขุนนางกระหายสงครามของทั้งสองอาณาจักรที่ต้องการฮุบเหมืองแร่',
    choices: [
      {
        id: 'c1',
        text: 'ลอบนัดพบแม่ทัพฝ่ายตรงข้ามเพื่อเปิดเผยหลักฐานและหยุดการนองเลือด',
        outcomeText: 'แม่ทัพทั้งสองฝ่ายตกลงพักรบชั่วคราวเพื่อกวาดล้างกลุ่มผู้ชักใยเบื้องหลัง',
        statChanges: { int: 8, karma: 14, fame: 12 },
        addFlags: ['p7_war_peace_negotiator'],
        nextEventId: 'p7_isk_ch06_step4',
        nextEventDelayMonths: 3
      },
      {
        id: 'c2',
        text: 'นำทัพบุกยึดเหมืองแร่ยุทธศาสตร์ไว้ในมือตนเองเพื่อบีบให้ทุกฝ่ายยอมจำนน',
        outcomeText: 'คุณควบคุมจุดยุทธศาสตร์สำคัญไว้ได้ทั้งหมด ทำให้มีอำนาจต่อรองสูงสุดในสนามรบ',
        statChanges: { str: 9, money: 550, fame: 16 },
        addFlags: ['p7_war_conqueror_general'],
        nextEventId: 'p7_isk_ch06_step4',
        nextEventDelayMonths: 3
      }
    ]
  },
  {
    id: 'p7_isk_ch06_step4',
    packId: 'phase7_batch3_isekai_chains_1_6',
    title: 'สนธิสัญญาแห่งชายแดนตะวันออก (บทสรุป: มหาสงครามชายแดน)',
    world: 'isekai',
    category: 'world',
    rarity: 'epic',
    weight: 12,
    intensityLevel: 5,
    minAge: 18,
    maxAge: 65,
    chainId: 'p7_chain_isk_06_border_war',
    chainStep: 4,
    prerequisiteEventIds: ['p7_isk_ch06_step3'],
    maxTriggersPerLife: 1,
    description: 'สงครามชายแดนเดินทางมาถึงจุดสิ้นสุด ตัวแทนทั้งสองอาณาจักรมารวมตัวกันที่ป้อมปราการตะวันออกโดยมีคุณเป็นผู้ชี้ขาดข้อตกลงขั้นสุดท้าย',
    choices: [
      {
        id: 'c1',
        text: 'สถาปนาเขตการค้าเสรีและสันติภาพถาวรระหว่างสองอาณาจักร (Ending A: Architect of Peace)',
        outcomeText: 'ชายแดนตะวันออกกลายเป็นเมืองการค้าที่มั่งคั่งและชื่อของคุณถูกจารึกในฐานะผู้สร้างสันติภาพ',
        statChanges: { fame: 24, karma: 18, money: 800, mood: 18, stress: -15 },
        addFlags: ['p7_war_ending_peacemaker']
      },
      {
        id: 'c2',
        text: 'ผนวกดินแดนเหมืองแร่เข้าสู่อาณาจักรและรับตำแหน่งผู้ว่าการมณฑลชายแดน (Ending B: Iron Warden of the East)',
        outcomeText: 'อาณาจักรขยายพรมแดนออกไปอย่างยิ่งใหญ่ และคุณได้รับแต่งตั้งเป็นผู้ปกครองมณฑลคนใหม่',
        statChanges: { str: 10, money: 1300, fame: 26, mood: 12 },
        addFlags: ['p7_war_ending_iron_warden']
      }
    ]
  }
];
