import { EquipmentItem, LifeRarity, RankTier } from '../../types/game';
import { PHASE92_EQUIPMENT_ITEMS } from '../adventure/phase92Catalog';

export interface IsekaiRaceDef {
  name: string;
  weight: number;
  baseLifespanYears: number;
  statBonuses: {
    str?: number;
    agi?: number;
    vit?: number;
    int?: number;
    sense?: number;
    mana?: number;
  };
  description: string;
}

export const ISEKAI_RACES: IsekaiRaceDef[] = [
  {
    name: 'มนุษย์แห่งทวีปเอลโดรา',
    weight: 50,
    baseLifespanYears: 78,
    statBonuses: { int: 2, str: 2 },
    description: 'เผ่าพันธุ์ที่มีจำนวนมากที่สุด ปรับตัวเก่งและเรียนรู้ศาสตร์หลากหลายได้อย่างรวดเร็ว'
  },
  {
    name: 'เอลฟ์ป่าจันทราสีเงิน',
    weight: 18,
    baseLifespanYears: 135,
    statBonuses: { mana: 6, sense: 5, agi: 3, vit: -2 },
    description: 'เผ่าพันธุ์อายุยืนผู้เป็นที่รักของวิญญาณธรรมชาติ มีความเชี่ยวชาญเวทมนตร์และธนู'
  },
  {
    name: 'คนแคระขุนเขาอัคคี',
    weight: 15,
    baseLifespanYears: 105,
    statBonuses: { vit: 7, str: 5, agi: -2 },
    description: 'ช่างตีเหล็กและนักรบผู้แข็งแกร่ง ทนทานต่อพิษและเวทมนตร์ทำลายล้าง'
  },
  {
    name: 'เผ่าสมิงเขี้ยวพยัคฆ์',
    weight: 13,
    baseLifespanYears: 75,
    statBonuses: { agi: 7, sense: 5, str: 4, int: -2 },
    description: 'นักล่าผู้มีสัญชาตญาณสัตว์ป่าและประสาทสัมผัสเฉียบคมเหนือมนุษย์'
  },
  {
    name: 'ครึ่งมังกรสายเลือดดารา',
    weight: 4,
    baseLifespanYears: 150,
    statBonuses: { str: 6, vit: 6, mana: 8 },
    description: 'สายเลือดหายากผู้สืบทอดเกล็ดและหัวใจแห่งมังกรโบราณ'
  }
];

export interface BackgroundOriginDef {
  familyBackground: string;
  socialClass: string;
  wealthTier: 'destitute' | 'poor' | 'middle' | 'wealthy' | 'aristocrat';
  weight: number;
  startingMoney: number;
  statModifiers: {
    str?: number;
    int?: number;
    mana?: number;
    fame?: number;
    vit?: number;
  };
}

export const ISEKAI_ORIGINS: BackgroundOriginDef[] = [
  {
    familyBackground: 'บุตรชาวนาในหมู่บ้านชายแดนวินด์เมียร์',
    socialClass: 'สามัญชนเกษตรกร',
    wealthTier: 'poor',
    weight: 30,
    startingMoney: 20,
    statModifiers: { vit: 3, str: 2 }
  },
  {
    familyBackground: 'ครอบครัวพ่อค้าเร่แห่งเมืองท่าคาซาน',
    socialClass: 'ชนชั้นพาณิชย์',
    wealthTier: 'middle',
    weight: 25,
    startingMoney: 140,
    statModifiers: { int: 3 }
  },
  {
    familyBackground: 'เด็กกำพร้าในตรอกสลัมนครหลวงโซลาริส',
    socialClass: 'ชนชั้นรากหญ้าไร้สังกัด',
    wealthTier: 'destitute',
    weight: 15,
    startingMoney: 5,
    statModifiers: { vit: -1, str: 1 }
  },
  {
    familyBackground: 'ครอบครัวอดีตนายทหารรักษาการณ์ป้อมปราการเหนือ',
    socialClass: 'ตระกูลนักรบสามัญ',
    wealthTier: 'middle',
    weight: 16,
    startingMoney: 90,
    statModifiers: { str: 4, vit: 2 }
  },
  {
    familyBackground: 'ทายาทตระกูลจอมเวทสายรองแห่งหอคอยศิลา',
    socialClass: 'ชนชั้นปัญญาชนเวท',
    wealthTier: 'wealthy',
    weight: 9,
    startingMoney: 380,
    statModifiers: { int: 4, mana: 6, fame: 4 }
  },
  {
    familyBackground: 'บุตรขุนนางระดับบารอนผู้ครองที่ดินหุบเขาทองคำ',
    socialClass: 'ขุนนางศักดินา',
    wealthTier: 'aristocrat',
    weight: 5,
    startingMoney: 900,
    statModifiers: { int: 5, fame: 10, mana: 3 }
  }
];

export const ISEKAI_DIVINE_BLESSINGS: Record<LifeRarity, { name: string; desc: string }[]> = {
  Common: [
    { name: 'พรแห่งสายลมคุ้มภัย', desc: 'เพิ่มความคล่องตัวและการหลบหลีกภัยอันตรายเล็กน้อย' },
    { name: 'พรแห่งผืนดินอุดม', desc: 'ร่างกายอดทนต่อความเหนื่อยล้าและฟื้นตัวได้ดีขึ้น' },
    { name: 'พรแห่งประกายไฟอุ่น', desc: 'สามารถจุดประกายเวทพื้นฐานและทนต่อความหนาวเย็น' }
  ],
  Uncommon: [
    { name: 'ตราประทับเทพธิดาแห่งปัญญา', desc: 'อ่านอักขระเวทและทำความเข้าใจวิชาการต่อสู้ได้รวดเร็ว' },
    { name: 'คมเขี้ยวพยัคฆ์วายุ', desc: 'เสริมพละกำลังและความเร็วในการจู่โจมระยะประชิด' }
  ],
  Rare: [
    { name: 'เนตรส่องสัจธรรมแห่งมานา', desc: 'มองเห็นการไหลเวียนของพลังเวทและจุดอ่อนของสัตว์อสูร' },
    { name: 'หัวใจอัศวินสุริยัน', desc: 'ปราณออร่าแข็งแกร่งและไม่หวาดหวั่นต่อคำสาปมืด' }
  ],
  Epic: [
    { name: 'พันธสัญญาเทพดาราจักร', desc: 'ควบคุมเวทมนตร์ระดับสูงได้โดยใช้มานาน้อยลงครึ่งหนึ่ง' },
    { name: 'กายาศัสตราเทพสงคราม', desc: 'ทุกการโจมตีแฝงคลื่นกระแทกทำลายเกราะป้องกันของศัตรู' }
  ],
  Legendary: [
    { name: 'ผู้ถือครองศิลาปฐมกาลแห่งเอลโดรา', desc: 'พรสูงสุดในรอบพันปีที่เปิดขีดจำกัดทั้งเวทมนตร์และปราณนักรบไร้พ่าย' }
  ]
};

export interface IsekaiDungeonDef {
  id: string;
  name: string;
  rank: RankTier;
  type?: 'Normal Gate' | 'Unstable Gate' | 'Hidden Dungeon' | 'Double Gate' | 'Dungeon Break';
  difficulty?: number; // E=30, D=45, C=60, B=80, A=100, S=125
  recommendedPower: number;
  location?: string;
  timeLimitMonths?: number;
  status?: 'OPEN' | 'UNSTABLE' | 'CRITICAL' | 'CLEARED';
  baseRewardMoney: number;
  baseRewardFame: number;
  baseMerit: number;
  bossName: string;
  environmentDesc: string;
  monsterPool?: string[];
  specialConditions?: string;
  rewardTable?: { itemId: string; weight: number }[];
}

export const ISEKAI_DUNGEONS: IsekaiDungeonDef[] = [
  {
    id: 'isekai_dng_f',
    name: 'ป่าหมอกสไลม์และก๊อบลินลาดตระเวน',
    rank: 'F',
    type: 'Normal Gate',
    difficulty: 20,
    recommendedPower: 22,
    location: 'ชานเมืองทิศใต้แห่งโซลาริส',
    timeLimitMonths: 1,
    status: 'OPEN',
    baseRewardMoney: 45,
    baseRewardFame: 2,
    baseMerit: 10,
    bossName: 'หัวหน้าก๊อบลินเขี้ยวหัก',
    environmentDesc: 'ป่ารกทึบชานเมืองที่มีอสูรระดับต่ำซุ่มโจมตีคนเดินทาง',
    monsterPool: ['สไลม์กรดอ่อน', 'ก๊อบลินลาดตระเวน', 'ค้างคาวถ้ำ'],
    rewardTable: [
      { itemId: 'eq_isekai_herb_pouch', weight: 50 },
      { itemId: 'eq_isekai_slime_core_mat', weight: 35 },
      { itemId: 'eq_isekai_iron_sword', weight: 15 }
    ]
  },
  {
    id: 'isekai_dng_e',
    name: 'เหมืองร้างเขี้ยวหมาป่าทมิฬ',
    rank: 'E',
    type: 'Normal Gate',
    difficulty: 30,
    recommendedPower: 32,
    location: 'หุบเขาเหมืองเก่าเกรย์สโตน',
    timeLimitMonths: 1,
    status: 'OPEN',
    baseRewardMoney: 95,
    baseRewardFame: 4,
    baseMerit: 18,
    bossName: 'จ่าฝูงไดร์วูล์ฟเพลิงมืด',
    environmentDesc: 'อุโมงค์เหมืองแร่เก่าที่เต็มไปด้วยฝูงหมาป่าอสูร',
    monsterPool: ['หมาป่าเงา', 'โคโบลด์นักขุด', 'แมงมุมศิลา'],
    rewardTable: [
      { itemId: 'eq_isekai_iron_sword', weight: 40 },
      { itemId: 'eq_isekai_herb_pouch', weight: 35 },
      { itemId: 'eq_isekai_wolf_cloak', weight: 25 }
    ]
  },
  {
    id: 'isekai_dng_d',
    name: 'ซากวิหารใต้ดินแห่งกอร์กอน',
    rank: 'D',
    type: 'Hidden Dungeon',
    difficulty: 45,
    recommendedPower: 48,
    location: 'ใต้ซากปรักหักพังวิหารจันทรา',
    timeLimitMonths: 2,
    status: 'OPEN',
    baseRewardMoney: 210,
    baseRewardFame: 7,
    baseMerit: 30,
    bossName: 'อสรพิษศิลาสามเศียร',
    environmentDesc: 'โถงศิลาโบราณที่เต็มไปด้วยกับดักคำสาปหินและอสูรเลื้อยคลาน',
    monsterPool: ['งูพิษเกล็ดหิน', 'การ์กอยล์เฝ้าวิหาร', 'โครงกระดูกนักรบโบราณ'],
    specialConditions: 'มีกับดักคำสาปหิน ทักษะตรวจจับช่วยลดความเสี่ยง',
    rewardTable: [
      { itemId: 'eq_isekai_leather_cuirass', weight: 45 },
      { itemId: 'eq_isekai_gorgon_ward_ring', weight: 35 },
      { itemId: 'eq_isekai_mithril_blade', weight: 20 }
    ]
  },
  {
    id: 'isekai_dng_c',
    name: 'หุบผาไวเวิร์นสายฟ้า',
    rank: 'C',
    type: 'Unstable Gate',
    difficulty: 60,
    recommendedPower: 64,
    location: 'เทือกเขาอัสนีตะวันออก',
    timeLimitMonths: 2,
    status: 'UNSTABLE',
    baseRewardMoney: 420,
    baseRewardFame: 12,
    baseMerit: 50,
    bossName: 'ไวเวิร์นเกล็ดอัสนี',
    environmentDesc: 'ยอดเขาสูงชันที่มีพายุฟ้าผ่าและฝูงมังกรบินล่าเหยื่อ',
    monsterPool: ['ฮาร์ปีสายลม', 'ไวเวิร์นหนุ่ม', 'วิญญาณสายฟ้า'],
    specialConditions: 'พายุสายฟ้ารบกวนการร่ายเวทระดับต่ำ',
    rewardTable: [
      { itemId: 'eq_isekai_mithril_blade', weight: 40 },
      { itemId: 'eq_isekai_star_pendant', weight: 40 },
      { itemId: 'eq_isekai_wyvern_core_mat', weight: 20 }
    ]
  },
  {
    id: 'isekai_dng_b',
    name: 'ป้อมปราการอัศวินโครงกระดูกต้องสาป',
    rank: 'B',
    type: 'Double Gate',
    difficulty: 80,
    recommendedPower: 84,
    location: 'สมรภูมิร้างชายแดนเหนือ',
    timeLimitMonths: 3,
    status: 'UNSTABLE',
    baseRewardMoney: 850,
    baseRewardFame: 18,
    baseMerit: 80,
    bossName: 'ดยุกดูลาฮานผู้ไร้เศียร',
    environmentDesc: 'ปราสาทโบราณที่ปกคลุมด้วยไอมรณะและกองทัพอันเดด',
    monsterPool: ['อัศวินเดธไนท์', 'นักเวทลิชฝึกหัด', 'วิญญาณอาฆาต'],
    specialConditions: 'ไอมรณะลดประสิทธิภาพการฟื้นฟูหากไม่มีเวทแสงหรือผู้รักษา',
    rewardTable: [
      { itemId: 'eq_isekai_dullahan_aegis', weight: 45 },
      { itemId: 'eq_isekai_elixir_life', weight: 35 },
      { itemId: 'eq_isekai_dragonscale_plate', weight: 20 }
    ]
  },
  {
    id: 'isekai_dng_a',
    name: 'เขาวงกตเพลิงนรกวาลคานัส',
    rank: 'A',
    type: 'Dungeon Break',
    difficulty: 100,
    recommendedPower: 105,
    location: 'รอยแยกภูเขาไฟวาลคานัส',
    timeLimitMonths: 3,
    status: 'CRITICAL',
    baseRewardMoney: 1800,
    baseRewardFame: 28,
    baseMerit: 130,
    bossName: 'เบเฮมอธลาวาบรรพกาล',
    environmentDesc: 'ชั้นใต้พิภพที่เต็มไปด้วยแม่น้ำแมกมาและอสูรระดับภัยพิบัติ',
    monsterPool: ['โกเลมแมกมา', 'ซาลาแมนเดอร์เพลิงยักษ์', 'ขุนศึกอสูรโลกันตร์'],
    specialConditions: 'ความร้อนสูงเผาผลาญพลังชีวิตอย่างรุนแรง',
    rewardTable: [
      { itemId: 'eq_isekai_solaris_greatsword', weight: 42 },
      { itemId: 'eq_isekai_dragonscale_plate', weight: 43 },
      { itemId: 'eq_isekai_primordial_crown', weight: 15 }
    ]
  },
  {
    id: 'isekai_dng_s',
    name: 'วิหารลอยฟ้าของมังกรดาราจักรและขุนพลมาร',
    rank: 'S',
    type: 'Double Gate',
    difficulty: 125,
    recommendedPower: 130,
    location: 'ชั้นบรรยากาศเหนือหอคอยศิลาดารา',
    timeLimitMonths: 6,
    status: 'CRITICAL',
    baseRewardMoney: 4200,
    baseRewardFame: 45,
    baseMerit: 250,
    bossName: 'ขุนพลมารแอสทารอธผู้กลืนกินดวงดาว',
    environmentDesc: 'มิติรอยต่อแห่งทวยเทพและหุบเหวมารที่น้อยคนในประวัติศาสตร์จะรอดกลับมา',
    monsterPool: ['มังกรดาราพิทักษ์', 'ทูตสวรรค์ตกสวรรค์', 'องครักษ์จอมมาร'],
    specialConditions: 'บททดสอบระดับตำนานแห่งทวีปเอลโดรา',
    rewardTable: [
      { itemId: 'eq_isekai_solaris_greatsword', weight: 35 },
      { itemId: 'eq_isekai_primordial_crown', weight: 40 },
      { itemId: 'eq_isekai_genesis_relic', weight: 25 }
    ]
  },
  {
    id: 'isekai_dng_hidden_library',
    name: 'ห้องสมุดโบราณใต้บาดาลแห่งแอตแลนเทีย',
    rank: 'C',
    type: 'Hidden Dungeon',
    difficulty: 62,
    recommendedPower: 65,
    location: 'เกาะหมอกทะเลใต้',
    timeLimitMonths: 2,
    status: 'OPEN',
    baseRewardMoney: 490,
    baseRewardFame: 14,
    baseMerit: 55,
    bossName: 'ผู้พิทักษ์ไซเรนสมุทรเวท',
    environmentDesc: 'โบราณสถานใต้น้ำที่เก็บรักษาคัมภีร์เวทมนตร์ยุคโบราณ',
    monsterPool: ['นากานักรบ', 'โกเลมปะการังเวท', 'ภูตพรายน้ำ'],
    rewardTable: [
      { itemId: 'eq_isekai_star_pendant', weight: 50 },
      { itemId: 'eq_isekai_mithril_blade', weight: 35 },
      { itemId: 'eq_isekai_elixir_life', weight: 15 }
    ]
  }
];

export const ISEKAI_SHOP_EQUIPMENT: Omit<EquipmentItem, 'equipped'>[] = [
  {
    id: 'eq_isekai_iron_sword',
    name: 'ดาบเหล็กกล้าสมาคมนักผจญภัย',
    description: 'ดาบมาตรฐานตีขึ้นจากเหล็กบริสุทธิ์ สมดุลดีเหมาะกับมือใหม่',
    slot: 'weapon',
    rarity: 'Common',
    world: 'isekai',
    rank: 'E',
    powerBonus: 6,
    statBonuses: { str: 3 },
    durability: 100,
    maxDurability: 100,
    value: 180
  },
  {
    id: 'eq_isekai_wolf_cloak',
    name: 'ผ้าคลุมขนหมาป่าทมิฬ',
    description: 'ผ้าคลุมเหนียวทนทานช่วยลดรอยขีดข่วนและความหนาวในเหมืองลึก',
    slot: 'armor',
    rarity: 'Common',
    world: 'isekai',
    rank: 'E',
    powerBonus: 5,
    defenseBonus: 4,
    riskReductionBonus: 3,
    statBonuses: { vit: 3, agi: 2 },
    value: 200
  },
  {
    id: 'eq_isekai_leather_cuirass',
    name: 'เกราะหนังไวเวิร์นฟอกแข็ง',
    description: 'ป้องกันกรงเล็บและเขี้ยวอสูรโดยไม่ลดความคล่องตัว',
    slot: 'armor',
    rarity: 'Uncommon',
    world: 'isekai',
    rank: 'D',
    powerBonus: 8,
    defenseBonus: 7,
    riskReductionBonus: 5,
    statBonuses: { vit: 6, agi: 2 },
    value: 340
  },
  {
    id: 'eq_isekai_gorgon_ward_ring',
    name: 'แหวนหยกต้านคำสาปศิลา',
    description: 'เครื่องรางสลักอักขระป้องกันพิษและคำสาปในวิหารใต้ดิน',
    slot: 'accessory',
    rarity: 'Uncommon',
    world: 'isekai',
    rank: 'D',
    powerBonus: 7,
    riskReductionBonus: 6,
    statBonuses: { sense: 5, vit: 3 },
    value: 390
  },
  {
    id: 'eq_isekai_mithril_blade',
    name: 'ดาบมิธริลสลักรูนวายุ',
    description: 'ใบดาบสีเงินเบาหวิวที่นำพาพลังเวทตัดผ่านเกราะอสูร',
    slot: 'weapon',
    rarity: 'Rare',
    world: 'isekai',
    rank: 'C',
    powerBonus: 13,
    statBonuses: { str: 7, agi: 5, mana: 4 },
    requirements: { minRank: 'D' },
    value: 750
  },
  {
    id: 'eq_isekai_star_pendant',
    name: 'จี้มณีมานาแห่งหอคอยศิลา',
    description: 'ช่วยเร่งการฟื้นฟูมานาและเพิ่มสมาธิในการร่ายเวท',
    slot: 'accessory',
    rarity: 'Rare',
    world: 'isekai',
    rank: 'C',
    powerBonus: 10,
    healingBonus: 6,
    statBonuses: { mana: 10, int: 6 },
    value: 620
  },
  {
    id: 'eq_isekai_dullahan_aegis',
    name: 'โล่ปราการอัศวินทมิฬ',
    description: 'โล่เหล็กกล้าอาบมนตราที่ยึดได้จากป้อมปราการดูลาฮาน',
    slot: 'armor',
    rarity: 'Rare',
    world: 'isekai',
    rank: 'B',
    powerBonus: 15,
    defenseBonus: 14,
    riskReductionBonus: 8,
    statBonuses: { vit: 11, str: 5 },
    requirements: { minRank: 'C' },
    value: 1350
  },
  {
    id: 'eq_isekai_dragonscale_plate',
    name: 'เกราะเกล็ดมังกรดารา',
    description: 'สะท้อนเวทมนตร์ทำลายล้างและลดแรงกระแทกถึงขีดสุด',
    slot: 'armor',
    rarity: 'Epic',
    world: 'isekai',
    rank: 'A',
    powerBonus: 20,
    defenseBonus: 18,
    riskReductionBonus: 12,
    statBonuses: { vit: 15, mana: 10 },
    requirements: { minRank: 'B' },
    value: 2800
  },
  {
    id: 'eq_isekai_solaris_greatsword',
    name: 'ศัสตราเทพสุริยันโซลาริส',
    description: 'อาวุธระดับสมบัติชาติที่หลอมจากแก่นดาวตกและเปลวเพลิงศักดิ์สิทธิ์',
    slot: 'weapon',
    rarity: 'Epic',
    world: 'isekai',
    rank: 'A',
    powerBonus: 24,
    statBonuses: { str: 14, mana: 12, vit: 8 },
    requirements: { minRank: 'B' },
    value: 3200
  },
  {
    id: 'eq_isekai_primordial_crown',
    name: 'รัดเกล้าดาราจักรแห่งมหาปราชญ์',
    description: 'เครื่องประดับระดับตำนานที่เพิ่มขีดความสามารถในการควบคุมมานาและป้องกันจิตใจ',
    slot: 'accessory',
    rarity: 'Legendary',
    world: 'isekai',
    rank: 'S',
    powerBonus: 22,
    healingBonus: 12,
    riskReductionBonus: 14,
    statBonuses: { mana: 18, int: 15, sense: 10 },
    requirements: { minRank: 'A' },
    value: 5200
  },
  {
    id: 'eq_isekai_herb_pouch',
    name: 'ถุงยาสมุนไพรวิหารแสง (Consumable)',
    description: 'ยาสมานแผลฉุกเฉินช่วยเพิ่มอัตราการฟื้นฟูหลังจบภารกิจ',
    slot: 'consumable',
    rarity: 'Common',
    world: 'isekai',
    rank: 'F',
    powerBonus: 2,
    healingBonus: 10,
    value: 95
  },
  {
    id: 'eq_isekai_elixir_life',
    name: 'น้ำอมฤตพฤกษาโลกา (Elixir of Yggdrasil)',
    description: 'โอสถทิพย์หายากที่ช่วยบรรเทาอาการบาดเจ็บรุนแรงและฟื้นฟูพลังชีวิต',
    slot: 'consumable',
    rarity: 'Epic',
    world: 'isekai',
    rank: 'B',
    powerBonus: 5,
    healingBonus: 25,
    riskReductionBonus: 8,
    value: 1100
  },
  {
    id: 'eq_isekai_slime_core_mat',
    name: 'ผลึกมานาบริสุทธิ์คัดเกรด (Material)',
    description: 'วัตถุดิบแปรธาตุที่ใช้เสริมพลังงานให้อุปกรณ์เวทมนตร์',
    slot: 'material',
    rarity: 'Common',
    world: 'isekai',
    rank: 'E',
    powerBonus: 2,
    value: 110
  },
  {
    id: 'eq_isekai_wyvern_core_mat',
    name: 'แก่นหัวใจมังกรอัสนี (Material)',
    description: 'วัตถุดิบระดับสูงจากไวเวิร์นสายฟ้า ใช้หลอมศัสตราเวท',
    slot: 'material',
    rarity: 'Rare',
    world: 'isekai',
    rank: 'C',
    powerBonus: 6,
    value: 540
  },
  {
    id: 'eq_isekai_genesis_relic',
    name: 'ศิลาดาราปฐมกาลแห่งเอลโดรา (Special Relic)',
    description: 'วัตถุโบราณยุคทวยเทพที่แผ่รัศมีคุ้มครองผู้ถือครองจากความตาย',
    slot: 'special',
    rarity: 'Legendary',
    world: 'isekai',
    rank: 'S',
    powerBonus: 26,
    defenseBonus: 15,
    riskReductionBonus: 15,
    statBonuses: { luck: 15, mana: 15, vit: 12 },
    value: 6800
  },
  ...PHASE92_EQUIPMENT_ITEMS.filter((it) => it.world === 'isekai' || it.world === 'common')
];

