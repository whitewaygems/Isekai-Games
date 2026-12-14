import { TraitDefinition } from '../../types/game';

export const TRAITS_DATA: TraitDefinition[] = [
  // Common Traits
  {
    id: 'trait_resilient',
    name: 'จิตใจแกร่งดั่งหินผา',
    description: 'ทนต่อแรงกดดันและความเครียดได้ดีกว่าคนทั่วไป ฟื้นฟูสภาพจิตใจเร็ว',
    world: 'common',
    rarity: 'Common',
    statModifiers: { vit: 4, mood: 5, stress: -5 },
    growthMultipliers: { vit: 1.15 }
  },
  {
    id: 'trait_quick_learner',
    name: 'หัวไวใฝ่รู้',
    description: 'เข้าใจตำราและทักษะใหม่ได้อย่างรวดเร็ว',
    world: 'common',
    rarity: 'Uncommon',
    statModifiers: { int: 6 },
    growthMultipliers: { int: 1.25 }
  },
  {
    id: 'trait_silver_tongue',
    name: 'วาทศิลป์ดึงดูดใจ',
    description: 'พูดจาโน้มน้าวผู้คนเก่ง สร้างมิตรภาพและชื่อเสียงได้ง่าย',
    world: 'common',
    rarity: 'Common',
    statModifiers: { fame: 5, mood: 4 },
    growthMultipliers: { fame: 1.2 }
  },
  {
    id: 'trait_frail_body',
    name: 'ร่างกายบอบบางแต่กำเนิด',
    description: 'เจ็บป่วยง่ายในวัยเด็ก แต่แลกมาด้วยประสาทสัมผัสที่ละเอียดอ่อน',
    world: 'common',
    rarity: 'Common',
    statModifiers: { vit: -5, hp: -5, sense: 7 },
    growthMultipliers: { sense: 1.2, vit: 0.9 }
  },
  {
    id: 'trait_fortune_child',
    name: 'บุตรแห่งโชคชะตา',
    description: 'มักรอดพ้นวิกฤตอย่างน่าอัศจรรย์และพบโอกาสทองเสมอ',
    world: 'common',
    rarity: 'Rare',
    statModifiers: { luck: 14 },
    growthMultipliers: { luck: 1.3 }
  },
  {
    id: 'trait_iron_discipline',
    name: 'วินัยเหล็กกล้า',
    description: 'ฝึกฝนร่างกายโดยไม่ย่อท้อต่อความเหน็ดเหนื่อย',
    world: 'common',
    rarity: 'Uncommon',
    statModifiers: { str: 5, agi: 4 },
    growthMultipliers: { str: 1.2, agi: 1.15 }
  },
  {
    id: 'trait_merchant_blood',
    name: 'สายเลือดวานิช',
    description: 'มองเห็นมูลค่าและช่องทางทำกำไรในทุกสถานการณ์',
    world: 'common',
    rarity: 'Common',
    statModifiers: { int: 3, luck: 4, money: 150 },
    growthMultipliers: { int: 1.1 }
  },
  {
    id: 'trait_sixth_sense',
    name: 'สัญชาตญาณระวังภัย',
    description: 'รับรู้ถึงอันตรายล่วงหน้าเสี้ยววินาที',
    world: 'common',
    rarity: 'Uncommon',
    statModifiers: { sense: 8, agi: 3 },
    growthMultipliers: { sense: 1.25 }
  },

  // Isekai Traits
  {
    id: 'trait_past_life_wisdom',
    name: 'เศษเสี้ยวความทรงจำโลกเก่า',
    description: 'มีความคิดอ่านเป็นผู้ใหญ่ตั้งแต่วัยเยาว์จากประสบการณ์ชาติก่อน',
    world: 'isekai',
    rarity: 'Uncommon',
    statModifiers: { int: 8, sense: 4 },
    growthMultipliers: { int: 1.25 }
  },
  {
    id: 'trait_mana_vessel',
    name: 'ภาชนะมานาไร้ก้นบึ้ง',
    description: 'เส้นวงจรเวทในร่างกายกว้างขวางรองรับพลังเวทมหาศาล',
    world: 'isekai',
    rarity: 'Rare',
    statModifiers: { mana: 12, int: 4 },
    growthMultipliers: { mana: 1.35 }
  },
  {
    id: 'trait_divine_spark',
    name: 'ประกายแสงทวยเทพ',
    description: 'วิญญาณได้รับพรศักดิ์สิทธิ์ตั้งแต่จุติในครรภ์',
    world: 'isekai',
    rarity: 'Epic',
    statModifiers: { mana: 10, luck: 10, vit: 6 },
    growthMultipliers: { mana: 1.3, str: 1.2, int: 1.2 }
  },
  {
    id: 'trait_ancient_sovereign_soul',
    name: 'ดวงจิตจักรพรรดิบรรพกาล',
    description: 'ขีดจำกัดสายเลือดและพลังเวทเหนือกว่าสิ่งมีชีวิตทั่วไปในทวีป',
    world: 'isekai',
    rarity: 'Legendary',
    statModifiers: { str: 8, agi: 8, mana: 15, sense: 10, luck: 10 },
    growthMultipliers: { str: 1.35, mana: 1.4, sense: 1.3 }
  },

  // Hunter Traits
  {
    id: 'trait_ether_resonance',
    name: 'คลื่นวิญญาณสอดประสานเกต',
    description: 'ร่างกายตอบสนองต่ออนุภาคอีเธอร์จากต่างมิติได้รุนแรง',
    world: 'hunter',
    rarity: 'Rare',
    statModifiers: { mana: 10, sense: 8 },
    growthMultipliers: { mana: 1.3, sense: 1.25 }
  },
  {
    id: 'trait_tactical_mind',
    name: 'สมองกลยุทธ์สนามรบ',
    description: 'วิเคราะห์รูปแบบการจู่โจมของมอนสเตอร์และโครงสร้างเกตได้แม่นยำ',
    world: 'hunter',
    rarity: 'Uncommon',
    statModifiers: { int: 7, sense: 6 },
    growthMultipliers: { int: 1.2, sense: 1.2 }
  },
  {
    id: 'trait_overdrive_heart',
    name: 'หัวใจสูบฉีดเกินพิกัด',
    description: 'รีดพละกำลังและความเร็วในสภาวะคับขันได้เหนือขีดจำกัดมนุษย์',
    world: 'hunter',
    rarity: 'Epic',
    statModifiers: { str: 9, agi: 9, vit: 6 },
    growthMultipliers: { str: 1.3, agi: 1.3 }
  },
  {
    id: 'trait_monarch_anomaly',
    name: 'ความผิดปกติระดับเอกเทศ',
    description: 'รหัสพันธุกรรมกลายพันธุ์สมบูรณ์เมื่อสัมผัสพลังงานมิติระดับลึก',
    world: 'hunter',
    rarity: 'Legendary',
    statModifiers: { str: 10, agi: 10, mana: 14, sense: 12, luck: 8 },
    growthMultipliers: { str: 1.4, agi: 1.35, mana: 1.4 }
  }
];

export function getTraitById(id: string): TraitDefinition | undefined {
  return TRAITS_DATA.find((t) => t.id === id);
}
