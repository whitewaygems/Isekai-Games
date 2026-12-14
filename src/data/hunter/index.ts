import { EquipmentItem, LifeRarity, RankTier } from '../../types/game';
import { BackgroundOriginDef, IsekaiDungeonDef } from '../isekai';
import { PHASE92_EQUIPMENT_ITEMS } from '../adventure/phase92Catalog';

export const HUNTER_ORIGINS: BackgroundOriginDef[] = [
  {
    familyBackground: 'ครอบครัวพนักงานออฟฟิศชานเมืองมหานครนีโอ-แบงค็อก',
    socialClass: 'ชนชั้นกลางทั่วไป',
    wealthTier: 'middle',
    weight: 35,
    startingMoney: 120,
    statModifiers: { int: 2, vit: 2 }
  },
  {
    familyBackground: 'เติบโตในแฟลตชุมชนแออัดเขตรอยต่ออุตสาหกรรม',
    socialClass: 'ชนชั้นแรงงาน',
    wealthTier: 'poor',
    weight: 28,
    startingMoney: 30,
    statModifiers: { vit: 3, str: 2 }
  },
  {
    familyBackground: 'เด็กในสถานสงเคราะห์ที่ต้องพึ่งพาตนเองตั้งแต่เล็ก',
    socialClass: 'ผู้ไร้ครอบครัวอุปถัมภ์',
    wealthTier: 'destitute',
    weight: 12,
    startingMoney: 10,
    statModifiers: { str: 2 }
  },
  {
    familyBackground: 'บุตรของนายทหารหน่วยป้องกันภัยฝ่ายพลเรือน',
    socialClass: 'ครอบครัวข้าราชการทหาร',
    wealthTier: 'middle',
    weight: 13,
    startingMoney: 160,
    statModifiers: { str: 4, vit: 3 }
  },
  {
    familyBackground: 'ครอบครัวแพทย์และนักวิจัยศูนย์วิทยาศาสตร์การแพทย์',
    socialClass: 'ชนชั้นวิชาชีพชั้นสูง',
    wealthTier: 'wealthy',
    weight: 8,
    startingMoney: 420,
    statModifiers: { int: 6, fame: 3 }
  },
  {
    familyBackground: 'ทายาทผู้ถือหุ้นกลุ่มบริษัทพลังงานและอสังหาริมทรัพย์ระดับประเทศ',
    socialClass: 'ตระกูลกลุ่มทุนใหญ่',
    wealthTier: 'aristocrat',
    weight: 4,
    startingMoney: 1100,
    statModifiers: { int: 5, fame: 10 }
  }
];

export const HUNTER_AWAKENED_POWERS: Record<LifeRarity, { name: string; desc: string }[]> = {
  Common: [
    { name: 'การเสริมสร้างกล้ามเนื้อด้วยอีเธอร์ขั้นต้น', desc: 'เพิ่มพละกำลังและความทนทานของร่างกายเหนือคนธรรมดา' },
    { name: 'ประสาทสัมผัสจับคลื่นความร้อนมอนสเตอร์', desc: 'ตรวจจับการเคลื่อนไหวในความมืดของดันเจี้ยนได้ดี' }
  ],
  Uncommon: [
    { name: 'สกิลใบมีดคลื่นความถี่สูง (Sonic Edge)', desc: 'อัดคลื่นพลังงานอีเธอร์ลงในอาวุธมีคมเพื่อเจาะเกราะมอนสเตอร์' },
    { name: 'ม่านบาเรียสะท้อนแรงกระแทก', desc: 'สร้างเกราะพลังงานป้องกันตนเองและเพื่อนร่วมทีมระยะสั้น' }
  ],
  Rare: [
    { name: 'ก้าวพริบตาผ่านเงามิติ (Phase Step)', desc: 'เคลื่อนที่ด้วยความเร็วสูงและหลบหลีกการโจมตีถึงชีวิตในเสี้ยววินาที' },
    { name: 'เพลิงพลาสมาสีคราม', desc: 'ควบแน่นพลังงานอีเธอร์ความร้อนสูงเผาผลาญมอนสเตอร์เป็นวงกว้าง' }
  ],
  Epic: [
    { name: 'เขตแดนแรงโน้มถ่วงสัมบูรณ์', desc: 'กดทับการเคลื่อนไหวของมอนสเตอร์ทุกตัวในรัศมีและเพิ่มพลังทำลายมหาศาล' },
    { name: 'เนตรวิพากษ์โครงสร้างมิติ', desc: 'มองเห็นแก่นพลังงานของบอสทุกชนิดและสามารถเติบโตซ้ำ (Re-Awakening) ได้' }
  ],
  Legendary: [
    { name: 'ผู้ควบคุมเอกภพมิติมืด (Void Sovereign)', desc: 'พลังระดับปรากฏการณ์ที่สามารถบัญชาการพลังงานเกตและเติบโตไร้ขีดจำกัด' }
  ]
};

export const HUNTER_GATES: IsekaiDungeonDef[] = [
  {
    id: 'hunter_gate_e',
    name: 'เกตสีน้ำเงิน Rank E: สถานีรถไฟใต้ดินร้าง',
    rank: 'E',
    type: 'Normal Gate',
    difficulty: 30,
    recommendedPower: 30,
    location: 'เขตสถานีกลางบางซื่อ-นีโอ',
    timeLimitMonths: 1,
    status: 'OPEN',
    baseRewardMoney: 110,
    baseRewardFame: 3,
    baseMerit: 15,
    bossName: 'ตะขาบเหล็กกลายพันธุ์',
    environmentDesc: 'ดันเจี้ยนจำลองอุโมงค์รถไฟใต้ดินที่เต็มไปด้วยแมลงอสูรเปลือกแข็ง',
    monsterPool: ['หนูท่ออีเธอร์', 'ตะขาบเปลือกเหล็ก', 'ค้างคาวดูดมานา'],
    rewardTable: [
      { itemId: 'eq_hunter_nano_medkit', weight: 45 },
      { itemId: 'eq_hunter_ether_shard_mat', weight: 35 },
      { itemId: 'eq_hunter_alloy_dagger', weight: 20 }
    ]
  },
  {
    id: 'hunter_gate_e_sewer',
    name: 'เกตสีน้ำเงิน Rank E: อุโมงค์ระบายน้ำเขตอุตสาหกรรม',
    rank: 'E',
    type: 'Normal Gate',
    difficulty: 32,
    recommendedPower: 32,
    location: 'นิคมอุตสาหกรรมตะวันออก',
    timeLimitMonths: 1,
    status: 'OPEN',
    baseRewardMoney: 125,
    baseRewardFame: 3,
    baseMerit: 16,
    bossName: 'สไลม์เคมีกรดพิษยักษ์',
    environmentDesc: 'ท่อระบายน้ำใต้ดินที่มีก๊าซพิษอ่อนและอสูรโคลน',
    monsterPool: ['สไลม์กรด', 'ก๊อบลิน scavengers'],
    rewardTable: [
      { itemId: 'eq_hunter_nano_medkit', weight: 50 },
      { itemId: 'eq_hunter_scout_visor', weight: 30 },
      { itemId: 'eq_hunter_alloy_dagger', weight: 20 }
    ]
  },
  {
    id: 'hunter_gate_e_unstable',
    name: 'เกตแปรปรวน Rank E: โกดังท่าเรือคลองเตยใหม่',
    rank: 'E',
    type: 'Unstable Gate',
    difficulty: 35,
    recommendedPower: 35,
    location: 'ท่าเรือน้ำลึกคลองเตย',
    timeLimitMonths: 1,
    status: 'UNSTABLE',
    baseRewardMoney: 145,
    baseRewardFame: 4,
    baseMerit: 20,
    bossName: 'หมาป่าไฮยีน่าเขี้ยวเหล็ก',
    environmentDesc: 'เกตที่คลื่นอีเธอร์แกว่งตัวทำให้มอนสเตอร์ดุร้ายกว่าปกติ',
    monsterPool: ['ไฮยีน่าเงา', 'โคโบลด์ซุ่มโจมตี'],
    specialConditions: 'คลื่นรบกวนทำให้อุปกรณ์สื่อสารขัดข้อง',
    rewardTable: [
      { itemId: 'eq_hunter_alloy_dagger', weight: 40 },
      { itemId: 'eq_hunter_scout_visor', weight: 35 },
      { itemId: 'eq_hunter_ether_shard_mat', weight: 25 }
    ]
  },
  {
    id: 'hunter_gate_d',
    name: 'เกตสีน้ำเงิน Rank D: ป่าหินคริสตัลเรืองแสง',
    rank: 'D',
    type: 'Normal Gate',
    difficulty: 45,
    recommendedPower: 45,
    location: 'ย่านธุรกิจรัชดา-พระราม 9',
    timeLimitMonths: 2,
    status: 'OPEN',
    baseRewardMoney: 240,
    baseRewardFame: 6,
    baseMerit: 28,
    bossName: 'โกเลมควอตซ์คลั่ง',
    environmentDesc: 'ถ้ำหินเวทที่มีรังสีอีเธอร์หนาแน่นและมอนสเตอร์หินขนาดยักษ์',
    monsterPool: ['โกเลมหินย่อย', 'ด้วงคริสตัล', 'อสรพิษแร่เวท'],
    rewardTable: [
      { itemId: 'eq_hunter_tactical_suit', weight: 45 },
      { itemId: 'eq_hunter_ether_shard_mat', weight: 35 },
      { itemId: 'eq_hunter_riot_shield', weight: 20 }
    ]
  },
  {
    id: 'hunter_gate_d_hidden',
    name: 'ดันเจี้ยนซ้อนเร้น Rank D: สุสานใต้ตึกระฟ้า',
    rank: 'D',
    type: 'Hidden Dungeon',
    difficulty: 48,
    recommendedPower: 48,
    location: 'ชั้นใต้ดินอาคารการเงินสาทร',
    timeLimitMonths: 2,
    status: 'OPEN',
    baseRewardMoney: 280,
    baseRewardFame: 8,
    baseMerit: 32,
    bossName: 'นักบวชโครงกระดูกทมิฬ',
    environmentDesc: 'ห้องลับหลังกำแพงถ้ำที่ซ่อนแท่นบูชาโบราณและกับดักเวท',
    monsterPool: ['ทหารโครงกระดูก', 'การ์กอยล์ศิลา'],
    specialConditions: 'มีกับดักอักขระซ่อนอยู่ ทักษะตรวจจับช่วยลดความเสียหาย',
    rewardTable: [
      { itemId: 'eq_hunter_tactical_suit', weight: 40 },
      { itemId: 'eq_hunter_riot_shield', weight: 35 },
      { itemId: 'eq_hunter_ether_ring', weight: 25 }
    ]
  },
  {
    id: 'hunter_gate_d_highway',
    name: 'เกตสีน้ำเงิน Rank D: ทางด่วนยกระดับสายหมอก',
    rank: 'D',
    type: 'Unstable Gate',
    difficulty: 50,
    recommendedPower: 50,
    location: 'ทางด่วนบูรพาวิถี',
    timeLimitMonths: 1,
    status: 'UNSTABLE',
    baseRewardMoney: 295,
    baseRewardFame: 8,
    baseMerit: 34,
    bossName: 'แมนติคอร์ปีกค้างคาว',
    environmentDesc: 'มิติจำลองสะพานหักที่มีหมอกหนาและมอนสเตอร์บินโฉบโจมตี',
    monsterPool: ['ฮาร์ปีกรงเล็บเหล็ก', 'กิ้งก่าพรางตัว'],
    rewardTable: [
      { itemId: 'eq_hunter_scout_visor', weight: 40 },
      { itemId: 'eq_hunter_tactical_suit', weight: 40 },
      { itemId: 'eq_hunter_plasma_katana', weight: 20 }
    ]
  },
  {
    id: 'hunter_gate_c',
    name: 'เกตสีเหลือง Rank C: รังออร์คเกราะทมิฬ',
    rank: 'C',
    type: 'Normal Gate',
    difficulty: 60,
    recommendedPower: 60,
    location: 'สวนสาธารณะจตุจักรกลาง',
    timeLimitMonths: 2,
    status: 'OPEN',
    baseRewardMoney: 480,
    baseRewardFame: 11,
    baseMerit: 48,
    bossName: 'ขุนศึกออร์คขวานคลั่ง',
    environmentDesc: 'ค่ายทหารต่างมิติที่มีฝูงออร์คทำงานเป็นทีมและวางกลยุทธ์ล้อมสังหาร',
    monsterPool: ['ออร์คนักรบเกราะหนัก', 'ออร์คชาแมน', 'หมาป่าวอร์ก'],
    rewardTable: [
      { itemId: 'eq_hunter_plasma_katana', weight: 40 },
      { itemId: 'eq_hunter_ether_ring', weight: 40 },
      { itemId: 'eq_hunter_high_core_mat', weight: 20 }
    ]
  },
  {
    id: 'hunter_gate_c_double',
    name: 'ดับเบิลเกต Rank C: ห้องทดลองชีวภาพต่างมิติ',
    rank: 'C',
    type: 'Double Gate',
    difficulty: 65,
    recommendedPower: 65,
    location: 'เขตศูนย์วิจัยปทุมวัน',
    timeLimitMonths: 2,
    status: 'UNSTABLE',
    baseRewardMoney: 550,
    baseRewardFame: 14,
    baseMerit: 55,
    bossName: 'ไคเมร่าสามหัวกลายพันธุ์',
    environmentDesc: 'เกตสองชั้นที่มีประตูมิติที่สองซ่อนอยู่ด้านหลังห้องบอสแรก',
    monsterPool: ['โฮมุนครูสคลั่ง', 'หุ่นยนต์เวทโบราณ'],
    specialConditions: 'การต่อสู้ต่อเนื่อง 2 ระลอก ต้องการทีมที่มีทั้งสายป้องกันและสายฟื้นฟู',
    rewardTable: [
      { itemId: 'eq_hunter_plasma_katana', weight: 40 },
      { itemId: 'eq_hunter_ether_ring', weight: 35 },
      { itemId: 'eq_hunter_regen_serum', weight: 25 }
    ]
  },
  {
    id: 'hunter_gate_c_break',
    name: 'เกตวิกฤตใกล้ปะทุ Rank C: สะพานแขวนเจ้าพระยา',
    rank: 'C',
    type: 'Dungeon Break',
    difficulty: 68,
    recommendedPower: 68,
    location: 'ริมแม่น้ำเจ้าพระยา',
    timeLimitMonths: 1,
    status: 'CRITICAL',
    baseRewardMoney: 620,
    baseRewardFame: 16,
    baseMerit: 62,
    bossName: 'ไฮดราเกล็ดครามห้าเศียร',
    environmentDesc: 'รอยแยกเหนือแม่น้ำที่มอนสเตอร์เริ่มทะลักออกมาคุกคามเขตที่อยู่อาศัย',
    monsterPool: ['อสูรครึ่งคนครึ่งปลา', 'งูยักษ์วารี'],
    specialConditions: 'ภารกิจป้องกันเมืองหลวง หากสำเร็จได้รับชื่อเสียงและผลงานพิเศษ',
    rewardTable: [
      { itemId: 'eq_hunter_plasma_katana', weight: 45 },
      { itemId: 'eq_hunter_high_core_mat', weight: 35 },
      { itemId: 'eq_hunter_valkyrie_vest', weight: 20 }
    ]
  },
  {
    id: 'hunter_gate_b',
    name: 'เกตสีส้ม Rank B: หุบเขาหิมะสีเลือด (Red Gate)',
    rank: 'B',
    type: 'Unstable Gate',
    difficulty: 80,
    recommendedPower: 80,
    location: 'เขตสนามบินสุวรรณภูมิตะวันออก',
    timeLimitMonths: 2,
    status: 'UNSTABLE',
    baseRewardMoney: 960,
    baseRewardFame: 18,
    baseMerit: 80,
    bossName: 'ราชินีเสือขาวเยือกแข็ง',
    environmentDesc: 'เกตวิปริตที่ตัดขาดการติดต่อจากโลกภายนอกและมีพายุหิมะกัดกร่อนพลังชีวิต',
    monsterPool: ['ไอซ์เอลฟ์นักธนู', 'หมีขาวเกราะน้ำแข็ง', 'เสือสมิงหิมะ'],
    specialConditions: 'Red Gate ปิดตายทางออกจนกว่าจะสังหารบอสสำเร็จ',
    rewardTable: [
      { itemId: 'eq_hunter_valkyrie_vest', weight: 45 },
      { itemId: 'eq_hunter_regen_serum', weight: 35 },
      { itemId: 'eq_hunter_aegis_exo', weight: 20 }
    ]
  },
  {
    id: 'hunter_gate_b_hidden',
    name: 'ดันเจี้ยนลับ Rank B: ป้อมปราการนาคาอัคคี',
    rank: 'B',
    type: 'Hidden Dungeon',
    difficulty: 85,
    recommendedPower: 85,
    location: 'แอ่งกระทะภูเขาไฟเก่าภาคกลาง',
    timeLimitMonths: 3,
    status: 'OPEN',
    baseRewardMoney: 1120,
    baseRewardFame: 22,
    baseMerit: 92,
    bossName: 'พญานาคาเกราะเพลิงโลกันตร์',
    environmentDesc: 'วิหารเพลิงใต้พิภพที่อุดมด้วยแร่หินเวทบริสุทธิ์มูลค่ามหาศาล',
    monsterPool: ['นักรบเกล็ดเพลิง', 'วิญญาณไฟบรรพกาล'],
    rewardTable: [
      { itemId: 'eq_hunter_valkyrie_vest', weight: 40 },
      { itemId: 'eq_hunter_aegis_exo', weight: 35 },
      { itemId: 'eq_hunter_sovereign_fang', weight: 25 }
    ]
  },
  {
    id: 'hunter_gate_a',
    name: 'เกตสีแดง Rank A: นครล่มสลายแห่งยักษ์ไททัน',
    rank: 'A',
    type: 'Normal Gate',
    difficulty: 100,
    recommendedPower: 100,
    location: 'ใจกลางมหานครนีโอ-แบงค็อก',
    timeLimitMonths: 3,
    status: 'CRITICAL',
    baseRewardMoney: 2100,
    baseRewardFame: 30,
    baseMerit: 140,
    bossName: 'จักรพรรดิยักษ์ไซคลอปส์เกราะทมิฬ',
    environmentDesc: 'ซากมหานครต่างมิติที่หากไม่เคลียร์ภายในเวลาที่กำหนดจะเกิดดันเจี้ยนเบรกทำลายเมืองหลวง',
    monsterPool: ['ยักษ์ไททันถือค้อน', 'สุนัขเฝ้านรกสองหัว', 'จอมเวทยักษ์ตาเดียว'],
    specialConditions: 'แรงสั่นสะเทือนสูง ต้องใช้พลังรบและทีมระดับแนวหน้า',
    rewardTable: [
      { itemId: 'eq_hunter_sovereign_fang', weight: 45 },
      { itemId: 'eq_hunter_aegis_exo', weight: 40 },
      { itemId: 'eq_hunter_monarch_core', weight: 15 }
    ]
  },
  {
    id: 'hunter_gate_a_double',
    name: 'ดับเบิลเกต Rank A: วิหารเทวรูปศิลาพิพากษา',
    rank: 'A',
    type: 'Double Gate',
    difficulty: 108,
    recommendedPower: 108,
    location: 'อ่าวไทยตอนบน',
    timeLimitMonths: 3,
    status: 'CRITICAL',
    baseRewardMoney: 2550,
    baseRewardFame: 36,
    baseMerit: 165,
    bossName: 'สถาปนิกเทวรูปหกกรแห่งความมืด',
    environmentDesc: 'โถงวิหารลึกลับที่มีกฎเกณฑ์ปริศนาและรูปปั้นยักษ์มีชีวิต',
    monsterPool: ['อัศวินศิลาศักดิ์สิทธิ์', 'ตุ๊กตากลสังหาร'],
    specialConditions: 'บททดสอบความเข้าใจโครงสร้างมิติและพลังรบขั้นสูง',
    rewardTable: [
      { itemId: 'eq_hunter_sovereign_fang', weight: 40 },
      { itemId: 'eq_hunter_aegis_exo', weight: 35 },
      { itemId: 'eq_hunter_monarch_core', weight: 25 }
    ]
  },
  {
    id: 'hunter_gate_s',
    name: 'เกตสีดำ Rank S: รอยแยกบัลลังก์ราชันย์มดอสูร',
    rank: 'S',
    type: 'Dungeon Break',
    difficulty: 125,
    recommendedPower: 125,
    location: 'หมู่เกาะแนวปะการังภาคใต้',
    timeLimitMonths: 6,
    status: 'CRITICAL',
    baseRewardMoney: 4800,
    baseRewardFame: 50,
    baseMerit: 260,
    bossName: 'ราชันย์อสูรพันธนาการมิติ',
    environmentDesc: 'วิกฤตการณ์ระดับชาติที่ต้องระดมฮันเตอร์แรงก์ S และกองทัพเข้าสกัดกั้น',
    monsterPool: ['องครักษ์มดอสูรติดปีก', 'แม่ทัพแมลงเกราะทมิฬ'],
    specialConditions: 'ความยากระดับภัยพิบัติแห่งชาติ',
    rewardTable: [
      { itemId: 'eq_hunter_sovereign_fang', weight: 35 },
      { itemId: 'eq_hunter_monarch_core', weight: 40 },
      { itemId: 'eq_hunter_void_monarch_blade', weight: 25 }
    ]
  },
  {
    id: 'hunter_gate_s_abyss',
    name: 'เกตอุปราคา Rank S: ห้วงเหวจักรพรรดิมังกรทมิฬ',
    rank: 'S',
    type: 'Double Gate',
    difficulty: 132,
    recommendedPower: 132,
    location: 'ชั้นบรรยากาศเหนืออ่าวไทย',
    timeLimitMonths: 6,
    status: 'CRITICAL',
    baseRewardMoney: 5600,
    baseRewardFame: 60,
    baseMerit: 310,
    bossName: 'จักรพรรดิมังกรสูญญากาศคามิช',
    environmentDesc: 'รอยแยกมิติที่ใหญ่ที่สุดในประวัติศาสตร์มนุษยชาติ',
    monsterPool: ['มังกรเงาโบราณ', 'ขุนพลอสูรแห่งห้วงลึก'],
    specialConditions: 'บททดสอบสูงสุดของฮันเตอร์ระดับยุทธศาสตร์ชาติ',
    rewardTable: [
      { itemId: 'eq_hunter_monarch_core', weight: 45 },
      { itemId: 'eq_hunter_void_monarch_blade', weight: 55 }
    ]
  }
];

export const HUNTER_SHOP_EQUIPMENT: Omit<EquipmentItem, 'equipped'>[] = [
  {
    id: 'eq_hunter_alloy_dagger',
    name: 'มีดสั้นไทเทเนียมผสมผงหินเวท',
    description: 'อาวุธมาตรฐานสำหรับฮันเตอร์แรงก์ E-D นำพาคลื่นอีเธอร์ได้ดี',
    slot: 'weapon',
    rarity: 'Common',
    world: 'hunter',
    rank: 'E',
    powerBonus: 6,
    statBonuses: { agi: 4, str: 2 },
    durability: 100,
    maxDurability: 100,
    value: 200
  },
  {
    id: 'eq_hunter_scout_visor',
    name: 'แว่นสแกนคลื่นอีเธอร์ยุทธวิธี',
    description: 'ช่วยวิเคราะห์ความหนาแน่นของมานาและตรวจจับกับดักในเกต',
    slot: 'accessory',
    rarity: 'Common',
    world: 'hunter',
    rank: 'E',
    powerBonus: 5,
    riskReductionBonus: 4,
    statBonuses: { sense: 4, int: 2 },
    value: 220
  },
  {
    id: 'eq_hunter_tactical_suit',
    name: 'ชุดเกราะแทคติคอลเส้นใยนาโนอีเธอร์',
    description: 'ชุดปฏิบัติการน้ำหนักเบาในเกต ทนกรดและไฟของมอนสเตอร์',
    slot: 'armor',
    rarity: 'Uncommon',
    world: 'hunter',
    rank: 'D',
    powerBonus: 8,
    defenseBonus: 8,
    riskReductionBonus: 5,
    statBonuses: { vit: 7, agi: 3 },
    value: 380
  },
  {
    id: 'eq_hunter_riot_shield',
    name: 'โล่สนามแม่เหล็กสะท้อนแรงปะทะ',
    description: 'โล่ยุทธวิธีสำหรับฮันเตอร์สาย Tank ลดอาการบาดเจ็บจากการปะทะแนวหน้า',
    slot: 'armor',
    rarity: 'Uncommon',
    world: 'hunter',
    rank: 'D',
    powerBonus: 9,
    defenseBonus: 11,
    riskReductionBonus: 7,
    statBonuses: { vit: 8, str: 3 },
    value: 460
  },
  {
    id: 'eq_hunter_plasma_katana',
    name: 'ดาบคาตานะแก่นอสูรแรงก์ C',
    description: 'ใบดาบสั่นพ้องด้วยความถี่อีเธอร์ ฟันทะลุเกล็ดมอนสเตอร์ระดับกลาง',
    slot: 'weapon',
    rarity: 'Rare',
    world: 'hunter',
    rank: 'C',
    powerBonus: 14,
    statBonuses: { str: 8, agi: 6, sense: 4 },
    requirements: { minRank: 'D' },
    value: 820
  },
  {
    id: 'eq_hunter_ether_ring',
    name: 'แหวนเรโซแนนซ์ตรวจจับมิติ',
    description: 'ขยายประสาทสัมผัสและการไหลเวียนของพลังอีเธอร์ในร่างกาย',
    slot: 'accessory',
    rarity: 'Rare',
    world: 'hunter',
    rank: 'C',
    powerBonus: 11,
    healingBonus: 6,
    riskReductionBonus: 6,
    statBonuses: { sense: 10, mana: 8 },
    value: 680
  },
  {
    id: 'eq_hunter_valkyrie_vest',
    name: 'ชุดเกราะจู่โจมวาลคีรี MK-IV',
    description: 'ชุดเกราะมาตรฐานหัวหน้าทีมเรด เสริมกำลังกล้ามเนื้อและป้องกันพิษไอเย็น',
    slot: 'armor',
    rarity: 'Rare',
    world: 'hunter',
    rank: 'B',
    powerBonus: 16,
    defenseBonus: 15,
    riskReductionBonus: 9,
    statBonuses: { vit: 12, agi: 6 },
    requirements: { minRank: 'C' },
    value: 1450
  },
  {
    id: 'eq_hunter_aegis_exo',
    name: 'เกราะชีวภาพอีจิส-วาลคีรี',
    description: 'เกราะระดับท็อปของกิลด์ใหญ่ที่ช่วยพยุงชีพและเพิ่มพลังป้องกันมหาศาล',
    slot: 'armor',
    rarity: 'Epic',
    world: 'hunter',
    rank: 'A',
    powerBonus: 21,
    defenseBonus: 19,
    riskReductionBonus: 12,
    statBonuses: { vit: 16, str: 8 },
    requirements: { minRank: 'B' },
    value: 3000
  },
  {
    id: 'eq_hunter_sovereign_fang',
    name: 'ศัสตราเขี้ยวจักรพรรดิอสูร (S-Class Core)',
    description: 'สร้างจากแก่นหัวใจบอสแรงก์ A โดยสถาบันวิจัยโนวาอีเธอร์',
    slot: 'weapon',
    rarity: 'Epic',
    world: 'hunter',
    rank: 'A',
    powerBonus: 25,
    statBonuses: { str: 15, agi: 12, mana: 10 },
    requirements: { minRank: 'B' },
    value: 3500
  },
  {
    id: 'eq_hunter_monarch_core',
    name: 'จี้หัวใจราชันย์มิติมืด (Monarch Core Relic)',
    description: 'เครื่องประดับระดับตำนานที่สกัดจากบอสแรงก์ S เพิ่มความเสถียรของพลังตื่นรู้',
    slot: 'accessory',
    rarity: 'Legendary',
    world: 'hunter',
    rank: 'S',
    powerBonus: 23,
    healingBonus: 12,
    riskReductionBonus: 14,
    statBonuses: { mana: 18, sense: 15, int: 12 },
    requirements: { minRank: 'A' },
    value: 5400
  },
  {
    id: 'eq_hunter_void_monarch_blade',
    name: 'ศัสตราคู่เขี้ยวราชันย์มังกรสูญญากาศ (Kamish Wrath)',
    description: 'อาวุธระดับ Legendary ที่ทรงอานุภาพที่สุดในโลกฮันเตอร์',
    slot: 'weapon',
    rarity: 'Legendary',
    world: 'hunter',
    rank: 'S',
    powerBonus: 28,
    riskReductionBonus: 10,
    statBonuses: { str: 20, agi: 18, mana: 16 },
    requirements: { minRank: 'S' },
    value: 7500
  },
  {
    id: 'eq_hunter_nano_medkit',
    name: 'หลอดนาโนเซรั่มฟื้นฟูฉุกเฉิน (Consumable)',
    description: 'เวชภัณฑ์สนามของสมาคมฮันเตอร์ ช่วยสมานแผลทันทีหลังออกจากเกต',
    slot: 'consumable',
    rarity: 'Common',
    world: 'hunter',
    rank: 'E',
    powerBonus: 2,
    healingBonus: 12,
    value: 110
  },
  {
    id: 'eq_hunter_regen_serum',
    name: 'เซรั่มฟื้นฟูเซลล์ระดับสูง (S-Grade Bio Serum)',
    description: 'เซรั่มราคาแพงที่ช่วยลดระยะเวลาพักฟื้นจากอาการบาดเจ็บหนัก',
    slot: 'consumable',
    rarity: 'Epic',
    world: 'hunter',
    rank: 'B',
    powerBonus: 5,
    healingBonus: 26,
    riskReductionBonus: 8,
    value: 1200
  },
  {
    id: 'eq_hunter_ether_shard_mat',
    name: 'ผลึกแก่นหินเวทแรงก์ D (Material)',
    description: 'แร่พลังงานที่ได้จากการสังหารมอนสเตอร์ในเกต',
    slot: 'material',
    rarity: 'Common',
    world: 'hunter',
    rank: 'D',
    powerBonus: 2,
    value: 130
  },
  {
    id: 'eq_hunter_high_core_mat',
    name: 'แก่นคริสตัลอีเธอร์บริสุทธิ์แรงก์ B (Material)',
    description: 'หินเวทความเข้มข้นสูงที่เป็นที่ต้องการของกลุ่มทุนและสถาบันวิจัย',
    slot: 'material',
    rarity: 'Rare',
    world: 'hunter',
    rank: 'B',
    powerBonus: 6,
    value: 600
  },
  ...PHASE92_EQUIPMENT_ITEMS.filter((it) => it.world === 'hunter' || it.world === 'common')
];

