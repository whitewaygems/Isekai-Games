import { Phase7CompactEventSpec } from './normalizer';

/**
 * PHASE 7 — BATCH 5: ISEKAI STANDALONE EVENTS (62 EVENTS: p7_isk_001 to p7_isk_062)
 * Covers:
 * - Childhood & Race Heritage (0–11): p7_isk_001 .. p7_isk_010
 * - Magic Academy & Martial Training (12–19): p7_isk_011 .. p7_isk_020
 * - Adventurer Guild & Dungeon Exploration (16–45): p7_isk_021 .. p7_isk_032
 * - Commerce, Craft, Beast Taming & Blessings (18–55): p7_isk_033 .. p7_isk_042
 * - Noble Politics, Factions, NPC-Initiated & Recovery (20–60): p7_isk_043 .. p7_isk_052
 * - Rare Discoveries & Elder / Late-Life Fantasy (50–90+): p7_isk_053 .. p7_isk_062
 */
export const PHASE7_BATCH5_ISEKAI_STANDALONE: Phase7CompactEventSpec[] = [
  // ============================================================================
  // 1. CHILDHOOD & RACE HERITAGE (0–11 YEARS) — 10 EVENTS
  // ============================================================================
  {
    id: 'p7_isk_001',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'พิธีวัดระดับมานาแรกเกิด',
    world: 'isekai',
    category: 'magic',
    rarity: 'common',
    weight: 16,
    intensityLevel: 2,
    minAge: 0,
    maxAge: 2,
    maxTriggersPerLife: 1,
    description: 'นักบวชประจำหมู่บ้านนำลูกแก้ววัดมานามาแตะหน้าผากของคุณ ทันทีที่ปลายนิ้วสัมผัส แสงสีฟ้าอ่อนก็สว่างวาบขึ้นในห้อง',
    choices: [
      {
        id: 'c1',
        text: 'หัวเราะเอิ๊กอ๊ากและเอื้อมมือจับลูกแก้วทั้งสองข้าง',
        outcomeText: 'กระแสมานาไหลเวียนเข้ากับชีพจรของคุณอย่างเป็นธรรมชาติ',
        statChanges: { mana: 6, mood: 5, luck: 2 }
      },
      {
        id: 'c2',
        text: 'จ้องมองแสงในลูกแก้วอย่างนิ่งสงบ',
        outcomeText: 'นักบวชชื่นชมว่าคุณมีสมาธิและการควบคุมจิตที่เกินวัยทารก',
        statChanges: { int: 5, mana: 4 }
      }
    ]
  },
  {
    id: 'p7_isk_002',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'ภูตแสงหิ่งห้อยในสวนหลังบ้าน',
    world: 'isekai',
    category: 'magic',
    rarity: 'common',
    weight: 15,
    intensityLevel: 1,
    minAge: 2,
    maxAge: 5,
    description: 'คืนฤดูร้อนในต่างโลก ฝูงภูตแสงตัวจิ๋วบินเข้ามาวนเวียนรอบเตียงไม้ของคุณและส่งเสียงกังวานใสเหมือนกระดิ่งลม',
    choices: [
      {
        id: 'c1',
        text: 'แบ่งขนมปังน้ำผึ้งชิ้นเล็กให้ภูตแสง',
        outcomeText: 'ภูตแสงดีใจและโปรยละอองอวยพรเพิ่มโชคและพลังเวทให้คุณ',
        statChanges: { mana: 5, luck: 4, karma: 3 }
      },
      {
        id: 'c2',
        text: 'วิ่งไล่จับภูตแสงไปรอบห้องอย่างสนุกสนาน',
        outcomeText: 'ร่างกายของคุณคล่องแคล่วขึ้นและนอนหลับฝันดีตลอดคืน',
        statChanges: { str: 3, hp: 4, mood: 6 }
      }
    ]
  },
  {
    id: 'p7_isk_003',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'นิทานตำนานผู้กล้าและจอมมารก่อนนอน',
    world: 'isekai',
    category: 'family',
    rarity: 'common',
    weight: 16,
    intensityLevel: 1,
    minAge: 3,
    maxAge: 7,
    description: 'ผู้ใหญ่ในบ้านเล่านิทานปรัมปราเกี่ยวกับมหาสงครามเมื่อสามร้อยปีก่อนให้คุณฟังข้างเตาผิง',
    choices: [
      {
        id: 'c1',
        text: 'ซักถามถึงกลยุทธ์และคาถาที่ผู้กล้าใช้ในตำนาน',
        outcomeText: 'คุณจดจำหลักการร่ายเวทพื้นฐานที่ซ่อนอยู่ในบทกวีโบราณได้',
        statChanges: { int: 5, mana: 3 }
      },
      {
        id: 'c2',
        text: 'คว้ากิ่งไม้มาทำท่าฟันดาบเลียนแบบอัศวินในเรื่อง',
        outcomeText: 'ผู้ใหญ่หัวเราะชอบใจและสอนท่ายืนจับดาบพื้นฐานให้คุณ',
        statChanges: { str: 5, mood: 5 }
      }
    ]
  },
  {
    id: 'p7_isk_004',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'ลูกสไลม์หลงทางข้างลำธาร',
    world: 'isekai',
    category: 'adventure',
    rarity: 'common',
    weight: 15,
    intensityLevel: 2,
    minAge: 5,
    maxAge: 10,
    description: 'ขณะไปตักน้ำที่ลำธารท้ายหมู่บ้าน คุณพบลูกสไลม์สีฟ้าใสตัวเล็กกำลังติดอยู่ในพุ่มหนามและตัวสั่นด้วยความกลัว',
    choices: [
      {
        id: 'c1',
        text: 'ช่วยแกะกิ่งหนามออกอย่างระมัดระวังและให้อาหารมัน',
        outcomeText: 'ลูกสไลม์คายผลึกมานาเม็ดเล็กให้คุณแทนคำขอบคุณก่อนกระโดดเข้าป่าไป',
        statChanges: { karma: 5, mana: 4, money: 25 }
      },
      {
        id: 'c2',
        text: 'ใช้ไม้ฝึกซ้อมปราบสไลม์ตามที่ทหารยามเคยสอน',
        outcomeText: 'คุณจัดการสไลม์ตัวแรกในชีวิตได้สำเร็จและเก็บแกนสไลม์ไปแลกค่าขนม',
        statChanges: { str: 5, money: 35, fame: 2 }
      }
    ]
  },
  {
    id: 'p7_isk_005',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'ขบวนอัศวินหลวงเคลื่อนผ่านหมู่บ้าน',
    world: 'isekai',
    category: 'military',
    rarity: 'common',
    weight: 15,
    intensityLevel: 2,
    minAge: 6,
    maxAge: 11,
    description: 'ขบวนอัศวินเกราะเงินบนหลังม้าศึกแวะพักดื่มน้ำที่จัตุรัสหมู่บ้าน เด็กๆ ต่างพากันมุงดูด้วยความตื่นตาตื่นใจ',
    choices: [
      {
        id: 'c1',
        text: 'อาสาช่วยตักน้ำให้ม้าศึกและเช็ดฝุ่นที่โล่ของหัวหน้าหน่วย',
        outcomeText: 'หัวหน้าหน่วยอัศวินประทับใจในความขยัน จึงมอบเหรียญเงินและสอนเคล็ดลับการฝึกลมหายใจให้',
        statChanges: { str: 5, money: 30, fame: 3 }
      },
      {
        id: 'c2',
        text: 'แอบสังเกตอักขระเวทที่สลักอยู่บนชุดเกราะและอาวุธของอัศวิน',
        outcomeText: 'คุณเข้าใจหลักการลงอักขระเสริมความแข็งแกร่งบนโลหะ',
        statChanges: { int: 5, mana: 3 }
      }
    ]
  },
  {
    id: 'p7_isk_006',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'การปลุกพลังสายเลือดเผ่าพันธุ์ในวัยเยาว์',
    world: 'isekai',
    category: 'race',
    rarity: 'uncommon',
    weight: 14,
    intensityLevel: 2,
    minAge: 7,
    maxAge: 12,
    maxTriggersPerLife: 1,
    description: 'ร่างกายของคุณเริ่มแสดงเอกลักษณ์ทางสายเลือดเผ่าพันธุ์ชัดเจนขึ้น ผู้อาวุโสจึงเรียกคุณไปรับการฝึกปรับสมดุลร่างกาย',
    choices: [
      {
        id: 'c1',
        text: 'เน้นฝึกประสาทสัมผัสและการเคลื่อนไหวตามสัญชาตญาณสายเลือด',
        outcomeText: 'ความเร็วและพละกำลังตามสายเลือดของคุณตื่นตัวอย่างเต็มประสิทธิภาพ',
        statChanges: { str: 6, hp: 8, mood: 4 }
      },
      {
        id: 'c2',
        text: 'เน้นฝึกการเชื่อมโยงมานาธรรมชาติเข้ากับสายเลือด',
        outcomeText: 'คุณสามารถดึงมานารอบตัวมาเสริมพลังเวทได้เร็วขึ้นกว่าเดิม',
        statChanges: { mana: 8, int: 4 }
      }
    ]
  },
  {
    id: 'p7_isk_007',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'ร้านสมุนไพรของแม่มดชราท้ายหมู่บ้าน',
    world: 'isekai',
    category: 'magic',
    rarity: 'common',
    weight: 15,
    intensityLevel: 1,
    minAge: 6,
    maxAge: 12,
    description: 'แม่มดชราผู้ปรุงยาประจำถิ่นเปิดรับเด็กผู้ช่วยคัดแยกสมุนไพรเรืองแสงในวันหยุด',
    choices: [
      {
        id: 'c1',
        text: 'ตั้งใจคัดแยกสมุนไพรและจดจำสูตรปรุงโพชั่นฟื้นฟู',
        outcomeText: 'แม่มดชรามอบโพชั่นบำรุงสุขภาพและสอนพื้นฐานวิชาปรุงยาให้คุณ',
        statChanges: { int: 5, hp: 6, money: 25 }
      },
      {
        id: 'c2',
        text: 'ช่วยบดรากไม้แข็งและแบกหม้อต้มยาขนาดใหญ่',
        outcomeText: 'ได้ทั้งแรงกายที่แข็งแรงขึ้นและค่าจ้างกลับบ้าน',
        statChanges: { str: 5, money: 35 }
      }
    ]
  },
  {
    id: 'p7_isk_008',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'เทศกาลเก็บเกี่ยวและตลาดนัดคาราวานต่างแดน',
    world: 'isekai',
    category: 'social',
    rarity: 'common',
    weight: 15,
    intensityLevel: 1,
    minAge: 5,
    maxAge: 11,
    description: 'กองคาราวานจากเมืองหลวงเดินทางมาเปิดตลาดนัดประจำปี มีทั้งนักมายากลเวทมนตร์และสินค้าแปลกตามากมาย',
    choices: [
      {
        id: 'c1',
        text: 'ช่วยพ่อค้าเร่จัดซุ้มขายของเพื่อแลกกับหนังสือแผนที่ทวีป',
        outcomeText: 'คุณได้เรียนรู้ภูมิศาสตร์และเส้นทางการค้าของโลกใบนี้ตั้งแต่เด็ก',
        statChanges: { int: 5, mood: 5, luck: 2 }
      },
      {
        id: 'c2',
        text: 'ลงแข่งมวยปล้ำเด็กชิงรางวัลเนื้อย่างมอนสเตอร์',
        outcomeText: 'คุณคว้าชัยชนะและได้กินเนื้อย่างชั้นดีจนพละกำลังพุ่งพรวด',
        statChanges: { str: 5, hp: 5, fame: 3 }
      }
    ]
  },
  {
    id: 'p7_isk_009',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'ฝูงหมาป่าเงาบุกประชิดรั้วหมู่บ้าน',
    world: 'isekai',
    category: 'adventure',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 3,
    minAge: 8,
    maxAge: 12,
    description: 'คืนเดือนมืด ฝูงหมาป่าเงาออกจากป่ามาคุกคามคอกปศุสัตว์ของหมู่บ้าน ผู้ใหญ่กำลังระดมพลตั้งแนวป้องกัน',
    choices: [
      {
        id: 'c1',
        text: 'ช่วยจุดคบเพลิงเวทและส่งสัญญาณเตือนภัยตามจุดอับสายตา',
        outcomeText: 'แสงไฟเวทของคุณทำให้ฝูงหมาป่าเงาชะงักและถูกยามหมู่บ้านขับไล่ไปได้',
        statChanges: { int: 4, mana: 4, fame: 5, karma: 4 }
      },
      {
        id: 'c2',
        text: 'คว้าหอกไม้ช่วยยามหมู่บ้านปกป้องคอกสัตว์แนวหน้า',
        outcomeText: 'ความกล้าหาญของคุณช่วยชีวิตลูกแกะไว้ได้แม้จะมีรอยข่วนเล็กน้อย',
        statChanges: { str: 6, fame: 6, hp: -5 }
      }
    ]
  },
  {
    id: 'p7_isk_010',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'พิธีรับพรแห่งวิหารประจำเมืองเมื่อย่างเข้าวัยรุ่น',
    world: 'isekai',
    category: 'faith',
    rarity: 'uncommon',
    weight: 14,
    intensityLevel: 2,
    minAge: 12,
    maxAge: 14,
    maxTriggersPerLife: 1,
    description: 'ตามธรรมเนียมของโลกแฟนตาซี เด็กที่อายุครบ 12 ปีบริบูรณ์จะเข้าพิธีรับคำอวยพรต่อหน้ารูปปั้นเทพผู้พิทักษ์เพื่อเปิดเส้นทางอนาคต',
    choices: [
      {
        id: 'c1',
        text: 'อธิษฐานขอพลังแห่งสติปัญญาและเวทมนตร์อันลึกซึ้ง',
        outcomeText: 'ลำแสงสีครามอาบร่างของคุณ เสริมความจุวงจรเวทในร่างกาย',
        statChanges: { mana: 8, int: 6 }
      },
      {
        id: 'c2',
        text: 'อธิษฐานขอพละกำลังและความกล้าหาญในการพิชิตอุปสรรค',
        outcomeText: 'ลำแสงสีทองแดงเสริมสร้างกล้ามเนื้อและพลังชีวิตให้แข็งแกร่ง',
        statChanges: { str: 8, hp: 8 }
      }
    ]
  },

  // ============================================================================
  // 2. MAGIC ACADEMY & MARTIAL TRAINING (12–19 YEARS) — 10 EVENTS
  // ============================================================================
  {
    id: 'p7_isk_011',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'การสอบคัดเลือกเข้าสถาบันเวทและยุทธ์',
    world: 'isekai',
    category: 'education',
    rarity: 'common',
    weight: 16,
    intensityLevel: 3,
    minAge: 12,
    maxAge: 16,
    maxTriggersPerLife: 1,
    description: 'สนามสอบคัดเลือกของสถาบันหลวงคลาคล่ำไปด้วยเยาวชนจากทั่วสารทิศ ทั้งลูกหลานขุนนางและสามัญชนผู้มีพรสวรรค์',
    choices: [
      {
        id: 'c1',
        text: 'แสดงการควบแน่นมานาเป็นศรเวทโจมตีเป้าเคลื่อนที่อย่างแม่นยำ',
        outcomeText: 'กรรมการฝ่ายเวทมนตร์ให้คะแนนสูงสุดและจัดคุณเข้าชั้นเรียนเกียรตินิยม',
        statChanges: { mana: 7, int: 6, fame: 6 }
      },
      {
        id: 'c2',
        text: 'เข้าทดสอบประลองดาบไม้เอาชนะคู่ต่อสู้สามคนรวด',
        outcomeText: 'ครูฝึกฝ่ายอัศวินประทับใจในทักษะการต่อสู้จริงของคุณอย่างมาก',
        statChanges: { str: 8, fame: 6, hp: -4 }
      }
    ]
  },
  {
    id: 'p7_isk_012',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'พิธีอัญเชิญภูตและอสูรรับใช้ประจำตัว (Familiar)',
    world: 'isekai',
    category: 'magic',
    rarity: 'uncommon',
    weight: 14,
    intensityLevel: 2,
    minAge: 13,
    maxAge: 18,
    maxTriggersPerLife: 1,
    description: 'ชั้นเรียนเวทอัญเชิญจัดพิธีให้ศิษย์แต่ละคนสร้างพันธสัญญากับสิ่งมีชีวิตเวทมนตร์ที่จะเป็นคู่หูร่วมเดินทาง',
    choices: [
      {
        id: 'c1',
        text: 'อัญเชิญนกฮูกดาราเวทที่เชี่ยวชาญการตรวจจับมานาและค้นคว้า',
        outcomeText: 'นกฮูกเวทคู่ใจช่วยให้การร่ายเวทและศึกษาตำราของคุณรวดเร็วยิ่งขึ้น',
        statChanges: { int: 6, mana: 7, mood: 6 },
        addFlags: ['p7_familiar_star_owl']
      },
      {
        id: 'c2',
        text: 'อัญเชิญลูกหมาป่าเพลิงที่ว่องไวและพร้อมช่วยต่อสู้ระยะประชิด',
        outcomeText: 'ลูกหมาป่าเพลิงกลายเป็นคู่หูที่คอยระวังหลังให้คุณในทุกการต่อสู้',
        statChanges: { str: 6, mana: 4, mood: 6 },
        addFlags: ['p7_familiar_flame_wolf']
      }
    ]
  },
  {
    id: 'p7_isk_013',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'การหยามเกียรติจากนักเรียนสายเลือดขุนนาง',
    world: 'isekai',
    category: 'social',
    rarity: 'common',
    weight: 15,
    intensityLevel: 2,
    minAge: 12,
    maxAge: 18,
    description: 'บุตรชายขุนนางใหญ่ในสถาบันดูถูกภูมิหลังของคุณต่อหน้าเพื่อนร่วมชั้น และท้าประลองกลางลานฝึกเพื่อหวังเหยียบย่ำศักดิ์ศรี',
    choices: [
      {
        id: 'c1',
        text: 'รับคำท้าและโค่นอีกฝ่ายลงด้วยทักษะที่เหนือกว่าอย่างเด็ดขาด',
        outcomeText: 'คุณปลดอาวุธลูกขุนนางได้ในสามกระบวนท่าจนไม่มีใครกล้าดูถูกคุณอีก',
        statChanges: { str: 5, mana: 4, fame: 8, mood: 6 }
      },
      {
        id: 'c2',
        text: 'โต้กลับด้วยข้อกฎหมายของสถาบันและผลการเรียนที่เหนือกว่าจนอีกฝ่ายหน้าชา',
        outcomeText: 'อาจารย์ใหญ่เข้ามาชมเชยในวุฒิภาวะของคุณและสั่งทำโทษกลุ่มขุนนางเกเร',
        statChanges: { int: 6, fame: 6, karma: 4 }
      }
    ]
  },
  {
    id: 'p7_isk_014',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'การฝึกภาคสนามในเขาวงกตจำลองใต้สถาบัน',
    world: 'isekai',
    category: 'education',
    rarity: 'common',
    weight: 15,
    intensityLevel: 2,
    minAge: 13,
    maxAge: 19,
    description: 'สถาบันส่งนักเรียนลงสำรวจเขาวงกตจำลองเพื่อฝึกการทำงานเป็นปาร์ตี้และการแก้กับดักเวทมนตร์',
    choices: [
      {
        id: 'c1',
        text: 'รับหน้าที่ผู้นำปาร์ตี้ วางแผนแนวรบและปลดกับดักด้วยตนเอง',
        outcomeText: 'ทีมของคุณทำเวลาเคลียร์เขาวงกตได้เป็นอันดับหนึ่งของชั้นปี',
        statChanges: { int: 5, str: 4, fame: 6 }
      },
      {
        id: 'c2',
        text: 'แยกไปสำรวจห้องลับนอกเส้นทางจนพบหีบสมบัติที่อาจารย์ซ่อนไว้',
        outcomeText: 'คุณได้รับรางวัลพิเศษสำหรับผู้ค้นพบห้องลับพร้อมอุปกรณ์เสริมเวท',
        statChanges: { luck: 5, mana: 5, money: 90 }
      }
    ]
  },
  {
    id: 'p7_isk_015',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'ชมรมแปรธาตุและการตีดาบเวทมนตร์',
    world: 'isekai',
    category: 'magic',
    rarity: 'common',
    weight: 15,
    intensityLevel: 1,
    minAge: 13,
    maxAge: 19,
    description: 'โรงหลอมและห้องทดลองแปรธาตุของสถาบันเปิดให้ศิษย์เข้ามาสร้างอุปกรณ์ประจำตัวในช่วงเย็น',
    choices: [
      {
        id: 'c1',
        text: 'หลอมแร่มิธริลผสมเข้ากับอาวุธคู่ใจเพื่อเพิ่มพลังโจมตี',
        outcomeText: 'คุณได้อาวุธชั้นดีที่นำสื่อมานาได้อย่างยอดเยี่ยม',
        statChanges: { str: 5, mana: 3, money: 50 }
      },
      {
        id: 'c2',
        text: 'กลั่นโพชั่นมานาบริสุทธิ์ส่งขายให้สหกรณ์ของสถาบัน',
        outcomeText: 'ผลงานของคุณขายดีจนได้ทั้งทักษะการปรุงยาและเงินค่าขนมก้อนโต',
        statChanges: { int: 5, money: 120 }
      }
    ]
  },
  {
    id: 'p7_isk_016',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'ศึกประลองยุทธ์และเวทมนตร์ระหว่างสถาบัน',
    world: 'isekai',
    category: 'military',
    rarity: 'uncommon',
    weight: 14,
    intensityLevel: 3,
    minAge: 14,
    maxAge: 19,
    description: 'ตัวแทนจากสถาบันทั่วอาณาจักรมารวมตัวกันในการแข่งขันประลองประจำปี โดยมีแมวมองจากกองอัศวินหลวงและกิลด์ใหญ่ร่วมชม',
    choices: [
      {
        id: 'c1',
        text: 'ลงแข่งประเภทเดี่ยวและทุ่มพลังทั้งหมดเพื่อคว้าแชมป์',
        outcomeText: 'การต่อสู้อันดุเดือดส่งให้คุณคว้าเหรียญทองและเงินรางวัลพร้อมชื่อเสียงโด่งดัง',
        statChanges: { str: 6, mana: 6, fame: 12, money: 200, hp: -8 }
      },
      {
        id: 'c2',
        text: 'ลงแข่งประเภททีมกลยุทธ์และโชว์การประสานเวทสนับสนุนอันไร้ที่ติ',
        outcomeText: 'แมวมองจากหอคอยเวทและกิลด์ใหญ่ต่างจดชื่อคุณไว้ในฐานะเสนาธิการดาวรุ่ง',
        statChanges: { int: 7, mana: 5, fame: 10, money: 150 }
      }
    ]
  },
  {
    id: 'p7_isk_017',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'ปริศนาวิญญาณผู้พิทักษ์หอสมุดโบราณ',
    world: 'isekai',
    category: 'magic',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 2,
    minAge: 13,
    maxAge: 19,
    description: 'คืนหนึ่งที่คุณอ่านหนังสือจนดึกดื่น วิญญาณของอดีตบรรณารักษ์เมื่อสองร้อยปีก่อนปรากฏกายขึ้นและถามคำถามเกี่ยวกับแก่นแท้ของเวทมนตร์',
    choices: [
      {
        id: 'c1',
        text: 'ตอบว่าเวทมนตร์คือเครื่องมือในการปกป้องและสร้างสรรค์สิ่งใหม่',
        outcomeText: 'วิญญาณบรรณารักษ์พยักหน้าอย่างพึงพอใจและชี้จุดซ่อนคัมภีร์เวทโบราณให้คุณ',
        statChanges: { mana: 8, int: 6, karma: 5 }
      },
      {
        id: 'c2',
        text: 'ตอบว่าเวทมนตร์คือกฎเกณฑ์ของธรรมชาติที่ผู้มีปัญญาต้องค้นหาความจริง',
        outcomeText: 'วิญญาณบรรณารักษ์ถ่ายทอดเคล็ดลับการคำนวณวงจรเวทไร้ร่ายให้แก่คุณ',
        statChanges: { int: 8, mana: 6 }
      }
    ]
  },
  {
    id: 'p7_isk_018',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'ภารกิจปราบฝูงก๊อบลินลาดตระเวนครั้งแรก',
    world: 'isekai',
    category: 'adventure',
    rarity: 'common',
    weight: 16,
    intensityLevel: 2,
    minAge: 14,
    maxAge: 20,
    description: 'คุณและเพื่อนร่วมรุ่นได้รับมอบหมายให้ออกกวาดล้างรังก๊อบลินขนาดเล็กที่คอยดักปล้นเกวียนชาวบ้านแถบชานเมือง',
    choices: [
      {
        id: 'c1',
        text: 'วางแผนโอบล้อมและตัดทางหนีของหัวหน้าก๊อบลินอย่างรัดกุม',
        outcomeText: 'ภารกิจสำเร็จโดยไม่มีใครในทีมบาดเจ็บ และยึดทรัพย์สินที่ถูกปล้นคืนชาวบ้านได้ครบ',
        statChanges: { int: 5, str: 4, money: 110, karma: 6, fame: 5 }
      },
      {
        id: 'c2',
        text: 'บุกทะลวงเข้ากลางค่ายก๊อบลินเพื่อฝึกการต่อสู้จริงท่ามกลางวงล้อม',
        outcomeText: 'คมดาบและเวทของคุณกวาดล้างฝูงก๊อบลินอย่างรวดเร็ว ได้ประสบการณ์รบเต็มเปี่ยม',
        statChanges: { str: 7, mana: 4, money: 130, hp: -6 }
      }
    ]
  },
  {
    id: 'p7_isk_019',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'งานเต้นรำคืนจันทร์เพ็ญแห่งสถาบันหลวง',
    world: 'isekai',
    category: 'social',
    rarity: 'common',
    weight: 14,
    intensityLevel: 1,
    minAge: 15,
    maxAge: 19,
    description: 'ก่อนสำเร็จการศึกษา สถาบันจัดงานเลี้ยงเต้นรำใต้แสงจันทร์เพื่อให้นักเรียนได้สร้างสายสัมพันธ์กับเพื่อนต่างสายวิชา',
    choices: [
      {
        id: 'c1',
        text: 'ชวนเพื่อนสนิทที่ร่วมฝ่าฟันการฝึกมาด้วยกันออกเต้นรำกลางโถง',
        outcomeText: 'มิตรภาพและความผูกพันแน่นแฟ้นขึ้น กลายเป็นความทรงจำอันงดงามของวัยเยาว์',
        statChanges: { mood: 12, fame: 4, stress: -10 }
      },
      {
        id: 'c2',
        text: 'สนทนากับแขกผู้มีเกียรติจากกิลด์และกองทัพเพื่อปูทางอาชีพ',
        outcomeText: 'คุณได้รับนามบัตรและคำเชิญให้เข้าทดสอบระดับพิเศษทันทีที่เรียนจบ',
        statChanges: { int: 4, fame: 7, money: 80 }
      }
    ]
  },
  {
    id: 'p7_isk_020',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'พิธีสำเร็จการศึกษาและการเลือกเส้นทางชีวิตในต่างโลก',
    world: 'isekai',
    category: 'career',
    rarity: 'common',
    weight: 16,
    intensityLevel: 2,
    minAge: 16,
    maxAge: 20,
    maxTriggersPerLife: 1,
    description: 'ถึงเวลาที่คุณต้องก้าวออกจากรั้วฝึกฝนสู่โลกกว้างของทวีปแฟนตาซี จะมุ่งสู่กิลด์นักผจญภัย กองทัพ หรือหอการค้า',
    choices: [
      {
        id: 'c1',
        text: 'ลงทะเบียนเป็นนักผจญภัยเต็มตัวพร้อมออกสำรวจดินแดนลี้ลับ',
        outcomeText: 'คุณได้รับป้ายนักผจญภัยและอาวุธเริ่มต้น พร้อมมุ่งหน้าสู่การผจญภัยครั้งใหญ่',
        statChanges: { str: 5, mana: 5, mood: 8, fame: 4 }
      },
      {
        id: 'c2',
        text: 'เข้าสังกัดหน่วยงานของอาณาจักรหรือหอการค้าเพื่อสร้างฐานะที่มั่นคง',
        outcomeText: 'คุณได้รับเงินเดือนตั้งต้นและตำแหน่งงานที่มีเกียรติในเมืองหลวง',
        statChanges: { int: 5, money: 200, fame: 5 }
      }
    ]
  },

  // ============================================================================
  // 3. ADVENTURER GUILD & DUNGEON EXPLORATION (16–45 YEARS) — 12 EVENTS
  // ============================================================================
  {
    id: 'p7_isk_021',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'คำร้องด่วนบนกระดานภารกิจกิลด์ยามรุ่งสาง',
    world: 'isekai',
    category: 'guild',
    rarity: 'common',
    weight: 16,
    intensityLevel: 2,
    minAge: 16,
    maxAge: 50,
    description: 'พนักงานต้อนรับของกิลด์นำใบภารกิจประทับตราด่วนสีแดงมาติดบนกระดาน เป็นงานคุ้มกันนักสมุนไพรเข้าไปเก็บดอกบัวจันทราในบึงหมอกพิษ',
    choices: [
      {
        id: 'c1',
        text: 'คว้าใบภารกิจทันทีและเตรียมยาถอนพิษออกเดินทาง',
        outcomeText: 'คุณคุ้มกันนักสมุนไพรสำเร็จและได้รับแบ่งดอกบัวจันทรามาเพิ่มพลังเวท',
        statChanges: { mana: 6, money: 190, fame: 5 }
      },
      {
        id: 'c2',
        text: 'ต่อรองขอค่าตอบแทนเพิ่มเนื่องจากความเสี่ยงของบึงหมอกพิษสูงกว่าปกติ',
        outcomeText: 'ผู้ว่าจ้างยอมเพิ่มเงินรางวัลให้แลกกับการที่คุณรับประกันความปลอดภัย 100%',
        statChanges: { money: 280, int: 4, str: 3 }
      }
    ]
  },
  {
    id: 'p7_isk_022',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'หีบสมบัติต้องสงสัยในชั้นลึกของดันเจี้ยน (Mimic)',
    world: 'isekai',
    category: 'adventure',
    rarity: 'uncommon',
    weight: 14,
    intensityLevel: 2,
    minAge: 16,
    maxAge: 55,
    description: 'ในห้องลับของดันเจี้ยนโบราณ คุณพบหีบไม้ประดับทองคำตั้งอยู่อย่างโดดเดี่ยวโดยไม่มีมอนสเตอร์เฝ้า',
    choices: [
      {
        id: 'c1',
        text: 'ใช้เวทตรวจสอบและแทงหอกเช็กก่อนเปิด',
        outcomeText: 'หีบสมบัติกระโดดอ้าปากเผยเขี้ยวมิมิค! คุณโจมตีสวนกลับได้ทันท่วงทีและได้สมบัติภายใน',
        statChanges: { int: 5, money: 260, luck: 4 }
      },
      {
        id: 'c2',
        text: 'รีบงัดกุญแจเปิดหีบด้วยความตื่นเต้น',
        outcomeText: 'มิมิคกัดแขนคุณก่อนจะถูกคุณฟันทิ้ง แม้จะเจ็บตัวแต่ข้างในมีเหรียญทองโบราณอัดแน่น',
        statChanges: { money: 310, hp: -12, str: 3 }
      }
    ]
  },
  {
    id: 'p7_isk_023',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'ปาร์ตี้นักผจญภัยหน้าใหม่ติดอยู่ในวงล้อมออร์ค',
    world: 'isekai',
    category: 'adventure',
    rarity: 'common',
    weight: 15,
    intensityLevel: 3,
    minAge: 17,
    maxAge: 55,
    description: 'ระหว่างเดินทางกลับจากดันเจี้ยน คุณได้ยินเสียงขอความช่วยเหลือจากปาร์ตี้นักผจญภัยรุ่นน้องที่กำลังถูกฝูงออร์คล้อมกรอบ',
    choices: [
      {
        id: 'c1',
        text: 'พุ่งเข้าตัดแนวหลังของฝูงออร์คเพื่อช่วยรุ่นน้องทั้งหมดออกมา',
        outcomeText: 'นักผจญภัยรุ่นน้องรอดชีวิตและยกย่องคุณเป็นแบบอย่างในกิลด์',
        statChanges: { str: 6, fame: 9, karma: 10, hp: -7 }
      },
      {
        id: 'c2',
        text: 'ยิงเวทสร้างความปั่นป่วนแล้วตะโกนสั่งแผนให้รุ่นน้องตีฝ่าออกมาเอง',
        outcomeText: 'รุ่นน้องได้เรียนรู้การเอาตัวรอดในสนามจริงและแบ่งส่วนแบ่งมอนสเตอร์ให้คุณ',
        statChanges: { int: 6, mana: 4, money: 160, fame: 6 }
      }
    ]
  },
  {
    id: 'p7_isk_024',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'การสอบเลื่อนแรงก์นักผจญภัยประจำฤดูกาล',
    world: 'isekai',
    category: 'guild',
    rarity: 'uncommon',
    weight: 14,
    intensityLevel: 3,
    minAge: 17,
    maxAge: 48,
    description: 'กิลด์นักผจญภัยเปิดสนามประเมินฝีมือเพื่อเลื่อนระดับแรงก์ โดยมีผู้คุมสอบระดับอดีตแรงก์ S เป็นผู้ทดสอบด้วยตนเอง',
    choices: [
      {
        id: 'c1',
        text: 'ปะทะกับผู้คุมสอบอย่างสุดกำลังเพื่อแสดงขีดจำกัดที่แท้จริง',
        outcomeText: 'ผู้คุมสอบยอมรับในจิตวิญญาณนักสู้และอนุมัติการเลื่อนแรงก์พร้อมโบนัสภารกิจ',
        statChanges: { str: 7, mana: 5, fame: 11, money: 220, hp: -8 }
      },
      {
        id: 'c2',
        text: 'แสดงทักษะการเอาตัวรอด การวางกับดัก และการวิเคราะห์จุดอ่อนอย่างรอบคอบ',
        outcomeText: 'ผู้คุมสอบชื่นชมว่าคุณคือนักผจญภัยที่ไว้ใจให้ดูแลภารกิจระดับสูงได้',
        statChanges: { int: 7, fame: 10, money: 200 }
      }
    ]
  },
  {
    id: 'p7_isk_025',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'บ่อน้ำพุแห่งภูตวารีในป่าลึก',
    world: 'isekai',
    category: 'magic',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 2,
    minAge: 16,
    maxAge: 65,
    description: 'คุณหลงเข้าไปพบน้ำพุศักดิ์สิทธิ์กลางป่าโบราณ ภูตวารีปรากฏกายขึ้นเหนือผิวน้ำและเสนอจะชำระล้างความเหนื่อยล้าให้',
    choices: [
      {
        id: 'c1',
        text: 'ดื่มน้ำจากบ่อน้ำพุและทำสมาธิซึมซับมานาธรรมชาติ',
        outcomeText: 'บาดแผลและความอ่อนล้าหายเป็นปลิดทิ้ง พร้อมกับมานาที่บริสุทธิ์ขึ้น',
        statChanges: { hp: 18, mana: 10, stress: -15, mood: 10 }
      },
      {
        id: 'c2',
        text: 'ขอกรอกน้ำพุศักดิ์สิทธิ์ใส่ขวดแก้วไปปรุงยาชั้นสูง',
        outcomeText: 'ภูตวารีอนุญาตให้เก็บน้ำพุไปหนึ่งขวด ซึ่งมีมูลค่ามหาศาลในตลาดเวทมนตร์',
        statChanges: { money: 340, int: 4, luck: 4 }
      }
    ]
  },
  {
    id: 'p7_isk_026',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'การแบ่งสมบัติหลังพิชิตบอสดันเจี้ยน',
    world: 'isekai',
    category: 'guild',
    rarity: 'common',
    weight: 15,
    intensityLevel: 2,
    minAge: 16,
    maxAge: 50,
    description: 'หลังโค่นบอสมอนสเตอร์ลงได้ ไอเทมที่ดรอปออกมามีเพียงชิ้นเดียวคือ "แหวนเพิ่มความเร็วมานา" ซึ่งสมาชิกในปาร์ตี้ต่างก็อยากได้',
    choices: [
      {
        id: 'c1',
        text: 'เสนอให้นำไปประมูลขายแล้วแบ่งเงินทองให้ทุกคนอย่างเท่าเทียม',
        outcomeText: 'ทุกคนในปาร์ตี้พอใจในความยุติธรรมของคุณและพร้อมร่วมงานกันต่อในอนาคต',
        statChanges: { money: 280, karma: 6, fame: 6, mood: 5 }
      },
      {
        id: 'c2',
        text: 'ขอจ่ายเงินชดเชยให้เพื่อนร่วมทีมเพื่อเก็บแหวนเวทไว้ใช้เอง (-100 เงิน)',
        costMoney: 100,
        outcomeText: 'คุณได้แหวนเวทระดับสูงมาสวมใส่ ช่วยเพิ่มพลังเวทอย่างถาวร',
        statChanges: { mana: 11, int: 4 }
      }
    ]
  },
  {
    id: 'p7_isk_027',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'ค่ำคืนแห่งเสียงเพลงและเหล้าเอลในโรงเตี๊ยมกิลด์',
    world: 'isekai',
    category: 'social',
    rarity: 'common',
    weight: 15,
    intensityLevel: 1,
    minAge: 18,
    maxAge: 65,
    description: 'กวีพเนจรบรรเลงเพลงวีรกรรมของเหล่านักผจญภัยในโรงเตี๊ยมกิลด์ บรรยากาศเต็มไปด้วยเสียงหัวเราะและการแลกเปลี่ยนข่าวสาร',
    choices: [
      {
        id: 'c1',
        text: 'เลี้ยงเครื่องดื่มโต๊ะข้างๆ เพื่อฟังข่าวลือเรื่องดันเจี้ยนที่เพิ่งค้นพบ (-40 เงิน)',
        costMoney: 40,
        outcomeText: 'นักผจญภัยรุ่นเก๋าบอกพิกัดทางลัดและจุดฟาร์มแร่เวทมนตร์ให้คุณ',
        statChanges: { int: 5, luck: 5, money: 140, mood: 6 }
      },
      {
        id: 'c2',
        text: 'ขึ้นเล่าเรื่องราวการผจญภัยของคุณให้กวีพเนจรนำไปแต่งเป็นบทเพลง',
        outcomeText: 'บทเพลงเกี่ยวกับวีรกรรมของคุณกลายเป็นเพลงฮิตประจำโรงเตี๊ยม',
        statChanges: { fame: 9, mood: 10, stress: -10 }
      }
    ]
  },
  {
    id: 'p7_isk_028',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'ปรากฏการณ์ Monster Stampede คลื่นอสูรทะลักป่า',
    world: 'isekai',
    category: 'military',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 4,
    minAge: 17,
    maxAge: 55,
    description: 'มานาในป่าใหญ่ปั่นป่วนจนฝูงมอนสเตอร์นับพันตัวแตกตื่นวิ่งมุ่งหน้าเข้าหาเมือง กำแพงเมืองต้องการนักรบและจอมเวทขึ้นประจำการด่วน',
    choices: [
      {
        id: 'c1',
        text: 'ยืนหยัดหน้าประตูเมือง ฟาดฟันมอนสเตอร์แนวหน้าไม่ให้หลุดเข้าเมือง',
        outcomeText: 'คุณสังหารจ่าฝูงมอนสเตอร์ได้ท่ามกลางสมรภูมิเดือด ได้รับเงินรางวัลและเกียรติยศสูงส่ง',
        statChanges: { str: 9, fame: 14, money: 420, hp: -14, karma: 10 }
      },
      {
        id: 'c2',
        text: 'ขึ้นหอคอยกำแพงเมือง ร่ายมหาเวททำลายล้างสกัดกั้นคลื่นอสูรจากระยะไกล',
        outcomeText: 'พายุเวทของคุณกวาดล้างฝูงอสูรเป็นวงกว้าง ช่วยลดความสูญเสียของทหารยามได้มหาศาล',
        statChanges: { mana: 11, int: 5, fame: 13, money: 380 }
      }
    ]
  },
  {
    id: 'p7_isk_029',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'การจ้างวานจากนักสำรวจแผนที่หลวง',
    world: 'isekai',
    category: 'adventure',
    rarity: 'common',
    weight: 15,
    intensityLevel: 2,
    minAge: 16,
    maxAge: 55,
    description: 'กองทำแผนที่แห่งราชสำนักต้องการผู้คุ้มกันที่มีความรู้รอบตัว ร่วมเดินทางไปสำรวจเทือกเขาเมฆาที่ยังไม่มีใครทำแผนที่สำเร็จ',
    choices: [
      {
        id: 'c1',
        text: 'ร่วมเดินทางและช่วยวาดแผนผังจุดอันตรายและแหล่งทรัพยากร',
        outcomeText: 'แผนที่ฉบับสมบูรณ์สร้างคุณูปการใหญ่หลวง คุณได้รับค่าตอบแทนและชื่อเสียงจากราชสำนัก',
        statChanges: { int: 6, money: 250, fame: 7 }
      },
      {
        id: 'c2',
        text: 'เน้นบุกเบิกเส้นทางบนยอดเขาสูงและเก็บแร่หายากตามหน้าผา',
        outcomeText: 'คุณได้แร่คริสตัลลมจากยอดเขามาขายได้ราคาดีเยี่ยม',
        statChanges: { str: 5, money: 300, hp: -5 }
      }
    ]
  },
  {
    id: 'p7_isk_030',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'คำสาปหินสะกดในวิหารเมดูซ่า',
    world: 'isekai',
    category: 'adventure',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 3,
    minAge: 18,
    maxAge: 50,
    description: 'ขณะสำรวจซากวิหารหิน คุณพบรูปปั้นนักผจญภัยจำนวนมากที่ถูกสาปเป็นหิน และเสียงเลื้อยของอสูรตาสาปกำลังใกล้เข้ามา',
    choices: [
      {
        id: 'c1',
        text: 'ใช้โล่ขัดเงาสะท้อนสายตาและพุ่งเข้าฟันอสูรตาสาปด้วยความแม่นยำ',
        outcomeText: 'คุณสังหารอสูรตาสาปลงได้และนำน้ำยาคลายคำสาปมาช่วยเหล่านักผจญภัยที่กลายเป็นหิน',
        statChanges: { str: 7, int: 5, fame: 12, karma: 12, money: 320 }
      },
      {
        id: 'c2',
        text: 'ร่ายเวทหมอกทึบพรางสายตาแล้วโจมตีด้วยเวทมนตร์ระยะไกล',
        outcomeText: 'กลยุทธ์เวทหมอกทำให้คำสาปไร้ผล คุณเก็บแกนเวทอสูรมาได้อย่างปลอดภัย',
        statChanges: { mana: 8, int: 6, money: 300 }
      }
    ]
  },
  {
    id: 'p7_isk_031',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'ตลาดมืดใต้ดินของเมืองท่า',
    world: 'isekai',
    category: 'wealth',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 2,
    minAge: 18,
    maxAge: 60,
    description: 'คุณบังเอิญพบรหัสผ่านเข้าสู่ตลาดประมูลใต้ดินที่มีการซื้อขายวัตถุโบราณและตำราเวทหายากที่ไม่ผ่านการตรวจสอบของทางการ',
    choices: [
      {
        id: 'c1',
        text: 'ประมูลกล่องสมบัติโบราณที่ยังไม่ถูกเปิดผนึก (-180 เงิน)',
        costMoney: 180,
        outcomeText: 'เมื่อปลดผนึกออก คุณพบเครื่องประดับเวทโบราณที่มีมูลค่าสูงกว่าราคาประมูลสามเท่า',
        statChanges: { money: 480, mana: 5, luck: 5 }
      },
      {
        id: 'c2',
        text: 'แจ้งเบาะแสแหล่งค้าอาวุธต้องห้ามให้หน่วยอัศวินรักษาเมืองทราบ',
        outcomeText: 'ทางการทลายแก๊งค้าอาวุธเถื่อนได้และมอบเงินรางวัลนำจับให้คุณ',
        statChanges: { money: 250, karma: 10, fame: 7 }
      }
    ]
  },
  {
    id: 'p7_isk_032',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'การฝึกสมาธิใต้น้ำตกมานาบริสุทธิ์',
    world: 'isekai',
    category: 'magic',
    rarity: 'common',
    weight: 15,
    intensityLevel: 1,
    minAge: 16,
    maxAge: 60,
    description: 'คุณใช้เวลาว่างจากการทำภารกิจ เดินทางไปฝึกควบคุมลมปราณและวงจรเวทใต้น้ำตกที่ไหลมาจากยอดเขาศักดิ์สิทธิ์',
    choices: [
      {
        id: 'c1',
        text: 'ฝึกร่างกายต้านทานแรงกระแทกของสายน้ำ',
        outcomeText: 'กล้ามเนื้อและพลังชีวิตของคุณแข็งแกร่งขึ้นอย่างเห็นได้ชัด',
        statChanges: { str: 6, hp: 10, stress: -8 }
      },
      {
        id: 'c2',
        text: 'ผสานจิตเข้ากับกระแสน้ำเพื่อขยายความจุแกนมานา',
        outcomeText: 'จิตใจสงบนิ่งและมานาในร่างไหลเวียนได้ลื่นไหลดุจสายน้ำ',
        statChanges: { mana: 9, int: 4, stress: -12 }
      }
    ]
  },

  // ============================================================================
  // 4. COMMERCE, CRAFT, BEAST TAMING & BLESSINGS (18–55 YEARS) — 10 EVENTS
  // ============================================================================
  {
    id: 'p7_isk_033',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'ลูกกริฟฟอนบาดเจ็บบนหน้าผาสูง',
    world: 'isekai',
    category: 'adventure',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 3,
    minAge: 18,
    maxAge: 50,
    maxTriggersPerLife: 1,
    description: 'บนยอดเขาหินสูงชัน คุณพบลูกกริฟฟอนปีกหักจากการถูกมอนสเตอร์อื่นโจมตี แม่ของมันหายไปและมันกำลังขู่ฟ่อด้วยความหวาดระแวง',
    choices: [
      {
        id: 'c1',
        text: 'ใช้โพชั่นชั้นดีรักษาปีกให้มันและคอยเฝ้าดูแลจนกว่าจะบินได้',
        outcomeText: 'ลูกกริฟฟอนยอมรับคุณเป็นเจ้านายและทำพันธสัญญาเป็นสัตว์ขี่คู่ใจ',
        statChanges: { str: 6, fame: 12, mood: 12, karma: 10 },
        addFlags: ['p7_tamed_royal_griffon']
      },
      {
        id: 'c2',
        text: 'พามันไปส่งให้ศูนย์อนุรักษ์สัตว์เวทของราชสำนัก',
        outcomeText: 'ราชสำนักมอบเงินรางวัลก้อนโตและตราเกียรติคุณผู้พิทักษ์สัตว์เวทให้คุณ',
        statChanges: { money: 450, fame: 8, karma: 8 }
      }
    ]
  },
  {
    id: 'p7_isk_034',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'คำเชิญจากปรมาจารย์ช่างตีเหล็กคนแคระ',
    world: 'isekai',
    category: 'career',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 2,
    minAge: 18,
    maxAge: 55,
    description: 'ช่างตีเหล็กคนแคระต้องการผู้มีพลังมานาและพละกำลังสูงมาช่วยควบคุมไฟเวทในการตีหลอมศาสตราวุธระดับสูงเป็นเวลาหนึ่งสัปดาห์',
    choices: [
      {
        id: 'c1',
        text: 'ทุ่มเทช่วยควบคุมไฟเวทและเรียนรู้วิชาหลอมโลหะของเผ่าคนแคระ',
        outcomeText: 'การหลอมประสบความสำเร็จ ช่างคนแคระตีเครื่องป้องกันเสริมเวทมอบให้คุณเป็นรางวัล',
        statChanges: { str: 6, mana: 5, hp: 8, fame: 6 }
      },
      {
        id: 'c2',
        text: 'ขอรับส่วนแบ่งจากการขายศาสตราวุธที่ตีเสร็จแล้ว',
        outcomeText: 'ศาสตราวุธถูกประมูลไปในราคาสูงลิ่ว ทำเงินเข้ากระเป๋าคุณอย่างงาม',
        statChanges: { money: 380, str: 3 }
      }
    ]
  },
  {
    id: 'p7_isk_035',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'การสั่นพ้องของพรเทพประจำตัว (Blessing Resonance)',
    world: 'isekai',
    category: 'faith',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 3,
    minAge: 18,
    maxAge: 60,
    maxTriggersPerLife: 1,
    description: 'ในคืนที่ดาวเคราะห์เรียงตัวกัน พรเทพที่คุณได้รับตั้งแต่ถือกำเนิดในโลกนี้เกิดการสั่นพ้องอย่างรุนแรง เปิดโอกาสให้ยกระดับขีดความสามารถ',
    choices: [
      {
        id: 'c1',
        text: 'เพ่งจิตหลอมรวมพรเทพเข้ากับแกนมานาและจิตวิญญาณ',
        outcomeText: 'พลังเวทและสติปัญญาของคุณก้าวข้ามขีดจำกัดเดิมไปอีกขั้น',
        statChanges: { mana: 14, int: 8, luck: 5 }
      },
      {
        id: 'c2',
        text: 'แผ่พลังพรเทพออกสู่ภายนอกเพื่อเสริมความแข็งแกร่งของกายเนื้อและบารมี',
        outcomeText: 'ร่างกายของคุณเปล่งรัศมีแห่งผู้ถูกเลือก พละกำลังและพลังชีวิตพุ่งสูงขึ้น',
        statChanges: { str: 12, hp: 16, fame: 10 }
      }
    ]
  },
  {
    id: 'p7_isk_036',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'นวัตกรรมจากความทรงจำโลกเดิม',
    world: 'isekai',
    category: 'wealth',
    rarity: 'uncommon',
    weight: 14,
    intensityLevel: 2,
    minAge: 18,
    maxAge: 55,
    description: 'เศษเสี้ยวความรู้เรื่องกลไกและอาหารจากความฝันต่างมิติผุดขึ้นมาในหัว คุณสามารถนำมาประยุกต์สร้างสินค้าใหม่ในเมืองแฟนตาซีได้',
    choices: [
      {
        id: 'c1',
        text: 'ประดิษฐ์อุปกรณ์เวทอำนวยความสะดวกในครัวเรือนออกวางจำหน่าย (-100 เงิน)',
        costMoney: 100,
        outcomeText: 'สิ่งประดิษฐ์ของคุณได้รับความนิยมถล่มทลายในหมู่ชนชั้นกลางและขุนนาง',
        statChanges: { money: 460, int: 6, fame: 8 }
      },
      {
        id: 'c2',
        text: 'คิดค้นสูตรอาหารและขนมหวานรูปแบบใหม่ส่งขายให้ภัตตาคารหลวง',
        outcomeText: 'รสชาติแปลกใหม่ถูกปากชาวเมืองจนคุณได้รับส่วนแบ่งลิขสิทธิ์ก้อนโต',
        statChanges: { money: 340, mood: 8, fame: 6 }
      }
    ]
  },
  {
    id: 'p7_isk_037',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'การแลกเปลี่ยนความรู้กับปราชญ์เผ่าเอลฟ์',
    world: 'isekai',
    category: 'magic',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 2,
    minAge: 18,
    maxAge: 65,
    description: 'คณะผู้แทนจากป่าเอลฟ์เดินทางมาเยือนเมือง คุณมีโอกาสได้สนทนาแลกเปลี่ยนศาสตร์เวทมนตร์กับปราชญ์เอลฟ์ผู้มีอายุกว่าสามร้อยปี',
    choices: [
      {
        id: 'c1',
        text: 'ศึกษาศาสตร์เวทพฤกษาและการฟื้นฟูพลังชีวิตของเผ่าเอลฟ์',
        outcomeText: 'คุณได้เรียนรู้คาถาเยียวยาธรรมชาติที่ช่วยฟื้นฟูร่างกายและอายุขัย',
        statChanges: { hp: 14, mana: 8, karma: 6 }
      },
      {
        id: 'c2',
        text: 'แลกเปลี่ยนทฤษฎีการยิงศรเวทระยะไกลและการพรางตัว',
        outcomeText: 'ความแม่นยำและทักษะการควบคุมเวทของคุณเฉียบคมยิ่งขึ้น',
        statChanges: { int: 7, str: 5, mana: 5 }
      }
    ]
  },
  {
    id: 'p7_isk_038',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'วิกฤตโจรสลัดเวหาปล้นเรือเหาะขนส่งสินค้า',
    world: 'isekai',
    category: 'adventure',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 4,
    minAge: 19,
    maxAge: 55,
    description: 'ระหว่างที่คุณโดยสารเรือเหาะเวทมนตร์ข้ามทวีป กองเรือโจรสลัดเวหาบุกเข้าเทียบและยิงสมอเหล็กเตรียมปล้นผู้โดยสาร',
    choices: [
      {
        id: 'c1',
        text: 'กระโดดข้ามไปบนเรือโจรสลัดและดวลกับกัปตันโจรสลัดโดยตรง',
        outcomeText: 'กัปตันโจรสลัดพ่ายแพ้ต่อคมดาบของคุณ ลูกเรือโจรสลัดพากันถอยหนีและทิ้งสมบัติไว้',
        statChanges: { str: 9, fame: 14, money: 480, hp: -10 }
      },
      {
        id: 'c2',
        text: 'เสริมพลังให้ปืนใหญ่เวทมนตร์ของเรือเหาะและยิงสกัดเรือศัตรู',
        outcomeText: 'กระสุนเวทของคุณทำลายใบพัดเรือโจรสลัดจนร่วงลงจอดฉุกเฉิน ผู้โดยสารปลอดภัยทุกคน',
        statChanges: { mana: 10, int: 6, fame: 12, money: 350, karma: 8 }
      }
    ]
  },
  {
    id: 'p7_isk_039',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'การลงทุนในไร่องุ่นมานาและโรงบ่มไวน์เวท',
    world: 'isekai',
    category: 'wealth',
    rarity: 'common',
    weight: 14,
    intensityLevel: 2,
    minAge: 22,
    maxAge: 65,
    description: 'เจ้าของไร่องุ่นมานาแถบเนินเขาแดดอบอุ่นกำลังมองหาผู้ร่วมทุนเพื่อขยายโรงบ่มไวน์ฟื้นฟูมานาส่งออกไปยังเมืองหลวง',
    choices: [
      {
        id: 'c1',
        text: 'ร่วมลงทุนและช่วยวางระบบวงเวทควบคุมอุณหภูมิโรงบ่ม (-200 เงิน)',
        costMoney: 200,
        outcomeText: 'ไวน์มานาปีนี้ได้รสชาติระดับพรีเมียม สร้างผลกำไรปันผลกลับคืนมาอย่างงดงาม',
        statChanges: { money: 520, int: 4, mood: 6 }
      },
      {
        id: 'c2',
        text: 'รับหน้าที่คุ้มกันขบวนขนส่งไวน์แทนการลงเงินสด',
        outcomeText: 'คุณได้รับค่าจ้างและไวน์มานาชั้นดีกลับมาบำรุงพลังเวท',
        statChanges: { money: 220, mana: 6, str: 3 }
      }
    ]
  },
  {
    id: 'p7_isk_040',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'การประมูลศิลาเวทแห่งหอคอยกลาง',
    world: 'isekai',
    category: 'magic',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 2,
    minAge: 20,
    maxAge: 60,
    description: 'หอคอยเวทมนตร์จัดงานประมูลศิลาเวทธาตุบริสุทธิ์ที่ขุดพบจากปล่องภูเขาไฟโบราณ',
    choices: [
      {
        id: 'c1',
        text: 'ประมูลศิลาอัคคีบริสุทธิ์มาดูดซับเสริมพลังโจมตี (-150 เงิน)',
        costMoney: 150,
        outcomeText: 'พลังเวทและพลังทำลายล้างของคุณพุ่งสูงขึ้นอย่างมาก',
        statChanges: { mana: 11, str: 5 }
      },
      {
        id: 'c2',
        text: 'นำแร่และวัตถุดิบที่คุณสะสมไว้ขึ้นประมูลขายในงาน',
        outcomeText: 'เหล่าจอมเวทแย่งกันประมูลวัตถุดิบของคุณจนได้ราคาสูงเกินคาด',
        statChanges: { money: 410, fame: 5 }
      }
    ]
  },
  {
    id: 'p7_isk_041',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'หมู่บ้านบุกเบิกใหม่ต้องการผู้วางค่ายกลป้องกัน',
    world: 'isekai',
    category: 'world',
    rarity: 'common',
    weight: 15,
    intensityLevel: 2,
    minAge: 20,
    maxAge: 65,
    description: 'กลุ่มผู้อพยพกำลังสร้างหมู่บ้านใหม่ริมชายป่าและต้องการผู้เชี่ยวชาญมาช่วยวางเสาอาคมป้องกันมอนสเตอร์',
    choices: [
      {
        id: 'c1',
        text: 'อาสาวางค่ายกลเวทป้องกันให้โดยคิดค่าแรงเพียงเล็กน้อยเพื่อช่วยชาวบ้าน',
        outcomeText: 'หมู่บ้านใหม่ปลอดภัยและชาวบ้านตั้งศาลเพียงตาขอบคุณในความเมตตาของคุณ',
        statChanges: { mana: 6, karma: 12, fame: 8, money: 100 }
      },
      {
        id: 'c2',
        text: 'ทำสัญญาดูแลความปลอดภัยระยะยาวแลกกับส่วนแบ่งผลผลิตของหมู่บ้าน',
        outcomeText: 'คุณได้รับทั้งรายได้ประจำและวัตถุดิบเกษตรคุณภาพดีจากหมู่บ้าน',
        statChanges: { money: 280, int: 4, fame: 5 }
      }
    ]
  },
  {
    id: 'p7_isk_042',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'การดวลดาบกระชับมิตรกับจอมยุทธ์พเนจร',
    world: 'isekai',
    category: 'military',
    rarity: 'common',
    weight: 15,
    intensityLevel: 2,
    minAge: 18,
    maxAge: 55,
    description: 'จอมยุทธ์พเนจรจากทวีปตะวันออกเดินทางผ่านมาและเห็นหน่วยก้านของคุณ จึงเอ่ยปากขอประลองแลกเปลี่ยนวิชายุทธ์',
    choices: [
      {
        id: 'c1',
        text: 'ประลองอย่างเต็มที่และแลกเปลี่ยนเคล็ดวิชาการใช้ปราณดาบ',
        outcomeText: 'การปะทะคมดาบช่วยให้คุณเข้าใจจังหวะการออกอาวุธที่เฉียบคมยิ่งขึ้น',
        statChanges: { str: 8, int: 4, mood: 8, hp: -5 }
      },
      {
        id: 'c2',
        text: 'ผสมผสานเวทมนตร์เข้ากับเพลงดาบเพื่อแสดงเอกลักษณ์การต่อสู้ของคุณ',
        outcomeText: 'จอมยุทธ์พเนจรประทับใจในวิชาดาบเวทของคุณและมอบตำราเคล็ดก้าวพริบตาให้',
        statChanges: { str: 5, mana: 6, fame: 6 }
      }
    ]
  },

  // ============================================================================
  // 5. NOBLE POLITICS, FACTIONS, NPC-INITIATED & RECOVERY (20–60 YEARS) — 10 EVENTS
  // ============================================================================
  {
    id: 'p7_isk_043',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'งานเลี้ยงน้ำชาและการทูตในคฤหาสน์ดยุก',
    world: 'isekai',
    category: 'politics',
    rarity: 'uncommon',
    weight: 14,
    intensityLevel: 2,
    minAge: 20,
    maxAge: 65,
    description: 'ท่านดยุกผู้ทรงอิทธิพลส่งเทียบเชิญคุณเข้าร่วมงานเลี้ยงน้ำชา ซึ่งเบื้องหลังคือการหยั่งเชิงจุดยืนทางการเมืองและเศรษฐกิจในเมืองหลวง',
    choices: [
      {
        id: 'c1',
        text: 'วางตัวเป็นกลางอย่างชาญฉลาดและเสนอโครงการการค้าที่ทุกฝ่ายได้ประโยชน์',
        outcomeText: 'ขุนนางทุกขั้วอำนาจชื่นชมในไหวพริบของคุณและเปิดทางสะดวกให้กิจการของคุณ',
        statChanges: { int: 7, fame: 9, money: 300 }
      },
      {
        id: 'c2',
        text: 'แสดงจุดยืนสนับสนุนการลดภาษีประชาชนและเพิ่มงบป้องกันชายแดนอย่างตรงไปตรงมา',
        outcomeText: 'แม้ขุนนางบางส่วนจะไม่พอใจ แต่ฝ่ายกองทัพและประชาชนต่างยกย่องความกล้าหาญของคุณ',
        statChanges: { fame: 11, karma: 10, str: 3 }
      }
    ]
  },
  {
    id: 'p7_isk_044',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'เพื่อนร่วมปาร์ตี้เก่ามาขอความช่วยเหลือด่วน (NPC-Initiated)',
    world: 'isekai',
    category: 'social',
    rarity: 'common',
    weight: 15,
    intensityLevel: 3,
    minAge: 20,
    maxAge: 60,
    description: 'สหายนักผจญภัยที่เคยร่วมเป็นร่วมตายกับคุณเคาะประตูบ้านในยามดึก น้องสาวของเขาถูกกลุ่มลัทธิมืดลักพาตัวไปเพื่อใช้ในพิธีกรรม',
    choices: [
      {
        id: 'c1',
        text: 'คว้าอาวุธออกเดินทางไปถล่มรังลัทธิมืดร่วมกับสหายทันที',
        outcomeText: 'คุณและสหายบุกชิงตัวน้องสาวกลับมาได้อย่างปลอดภัย สายสัมพันธ์มิตรภาพแน่นแฟ้นชั่วชีวิต',
        statChanges: { str: 6, mana: 5, karma: 14, fame: 8, hp: -8 }
      },
      {
        id: 'c2',
        text: 'ใช้เส้นสายในกองอัศวินและกิลด์ระดมกำลังเข้าปิดล้อมจับกุมลัทธิมืดอย่างเป็นระบบ',
        outcomeText: 'กองกำลังผสมบุกทลายรังลัทธิมืดได้สำเร็จโดยไม่มีตัวประกันได้รับอันตราย',
        statChanges: { int: 7, fame: 10, karma: 10 }
      }
    ]
  },
  {
    id: 'p7_isk_045',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'คู่ปรับในวงการท้าประลองชิงความเป็นหนึ่ง (NPC-Initiated)',
    world: 'isekai',
    category: 'rival',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 3,
    minAge: 18,
    maxAge: 55,
    description: 'นักผจญภัยคู่ปรับที่ฝึกฝนมาอย่างหนักส่งสาส์นท้าประลองอย่างเป็นทางการ ณ ลานประลองเมืองหลวง เพื่อวัดว่าใครก้าวหน้าไปไกลกว่ากัน',
    choices: [
      {
        id: 'c1',
        text: 'รับคำท้าและใช้ทั้งกระบวนท่าดาบและเวทมนตร์ขั้นสุดยอดเข้าห้ำหั่น',
        outcomeText: 'การประลองจบลงด้วยชัยชนะของคุณ ท่ามกลางเสียงปรบมือกึกก้องทั่วสนาม',
        statChanges: { str: 7, mana: 7, fame: 14, money: 320, hp: -8 }
      },
      {
        id: 'c2',
        text: 'เปลี่ยนการประลองเป็นการแข่งล่าบอสมอนสเตอร์ในป่าลึกเพื่อทำประโยชน์ให้เมือง',
        outcomeText: 'คุณตัดหัวบอสมอนสเตอร์กลับมาได้ก่อนคู่ปรับ พร้อมได้วัตถุดิบล้ำค่ามาครอง',
        statChanges: { str: 6, int: 5, money: 400, fame: 12 }
      }
    ]
  },
  {
    id: 'p7_isk_046',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'การฟื้นฟูหลังปาร์ตี้พ่ายแพ้ในดันเจี้ยนลึก (Failure & Recovery)',
    world: 'isekai',
    category: 'adventure',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 3,
    minAge: 18,
    maxAge: 55,
    description: 'การสำรวจดันเจี้ยนครั้งล่าสุดผิดพลาดเมื่อเจอกับดักเคลื่อนย้ายทำให้ต้องถอยร่นออกมาพร้อมอุปกรณ์ที่เสียหาย คุณต้องตั้งหลักใหม่',
    choices: [
      {
        id: 'c1',
        text: 'วิเคราะห์ข้อผิดพลาดจากบันทึกการรบและปรับปรุงค่ายกลของปาร์ตี้ใหม่ทั้งหมด',
        outcomeText: 'บทเรียนจากความพ่ายแพ้ทำให้กลยุทธ์และการระวังภัยของคุณรัดกุมขึ้นเป็นเท่าตัว',
        statChanges: { int: 8, mana: 5, stress: -10, mood: 6 },
        addFlags: ['p7_isk_dungeon_comeback']
      },
      {
        id: 'c2',
        text: 'ซ่อมแซมอาวุธด้วยแร่ชนิดใหม่และกลับไปล้างตาพิชิตห้องบอสให้สำเร็จ',
        outcomeText: 'คุณกลับไปโค่นบอสตัวเดิมลงได้สำเร็จ กู้ชื่อเสียงและได้สมบัติชดเชยคืนมาทบต้นทบดอก',
        statChanges: { str: 8, fame: 10, money: 380, mood: 10 }
      }
    ]
  },
  {
    id: 'p7_isk_047',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'การบำบัดภาวะมานาตีกลับ (Mana Backlash Recovery)',
    world: 'isekai',
    category: 'magic',
    rarity: 'uncommon',
    weight: 12,
    intensityLevel: 3,
    minAge: 18,
    maxAge: 65,
    description: 'การฝืนร่ายเวทระดับสูงติดต่อกันทำให้เส้นชีพจรมานาของคุณเกิดอาการอักเสบและปั่นป่วน หากไม่รีบฟื้นฟูอาจส่งผลเสียระยะยาว',
    choices: [
      {
        id: 'c1',
        text: 'เดินทางไปแช่บ่อน้ำพุร้อนแร่เวทมนตร์และเดินลมปราณจัดระเบียบแกนมานาใหม่ (-90 เงิน)',
        costMoney: 90,
        outcomeText: 'เส้นชีพจรมานาไม่เพียงหายดี แต่ยังขยายกว้างและทนทานกว่าเดิม',
        statChanges: { hp: 16, mana: 10, stress: -15 }
      },
      {
        id: 'c2',
        text: 'ฝึกใช้วิชาดาบและทักษะกายภาพทดแทนระหว่างให้แกนมานาพักฟื้นตามธรรมชาติ',
        outcomeText: 'คุณค้นพบสมดุลใหม่ระหว่างการใช้กำลังกายและเวทมนตร์',
        statChanges: { str: 7, hp: 10, mana: 4, stress: -8 }
      }
    ]
  },
  {
    id: 'p7_isk_048',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'การกอบกู้เกียรติยศหลังถูกใส่ร้ายในราชสำนัก (Failure & Recovery)',
    world: 'isekai',
    category: 'politics',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 3,
    minAge: 20,
    maxAge: 60,
    description: 'ขุนนางขี้อิจฉาปล่อยข่าวลือเท็จว่าคุณยักยอกทรัพยากรจากภารกิจหลวง คุณต้องหาทางพิสูจน์ความบริสุทธิ์และพลิกสถานการณ์',
    choices: [
      {
        id: 'c1',
        text: 'นำสมุดบัญชีรับรองจากสมาคมการค้าและพยานชาวเมืองขึ้นชี้แจงต่อหน้าผู้พิพากษาหลวง',
        outcomeText: 'ความจริงปรากฏชัด ขุนนางผู้ใส่ร้ายถูกสั่งปรับเงินชดเชยให้คุณต่อหน้าสาธารณชน',
        statChanges: { fame: 12, money: 350, int: 6, karma: 6 }
      },
      {
        id: 'c2',
        text: 'ออกทำภารกิจปราบอสูรระดับสูงที่ไม่มีขุนนางคนใดกล้ารับเพื่อพิสูจน์ด้วยผลงาน',
        outcomeText: 'ศีรษะของอสูรร้ายที่คุณนำกลับมาสยบทุกคำครหาในพริบตา',
        statChanges: { str: 8, fame: 15, money: 400 }
      }
    ]
  },
  {
    id: 'p7_isk_049',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'การตัดสินข้อพิพาทเขตแดนระหว่างมนุษย์และเผ่าครึ่งสัตว์',
    world: 'isekai',
    category: 'politics',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 3,
    minAge: 22,
    maxAge: 65,
    description: 'ชาวบ้านมนุษย์และชนเผ่าครึ่งสัตว์ (Beastkin) โต้เถียงกันเรื่องสิทธิ์การล่าสัตว์ในป่าชายแดน และเชิญคุณผู้มีชื่อเสียงมาเป็นคนกลางไกล่เกลี่ย',
    choices: [
      {
        id: 'c1',
        text: 'กำหนดเขตอนุรักษ์และแบ่งฤดูกาลล่าสัตว์พร้อมตั้งตลาดแลกเปลี่ยนผลผลิต',
        outcomeText: 'ทั้งสองเผ่าพันธุ์พึงพอใจในข้อตกลงและมอบของกำนัลประจำเผ่าให้คุณ',
        statChanges: { int: 7, karma: 12, fame: 10, money: 220 }
      },
      {
        id: 'c2',
        text: 'ชวนนักรบทั้งสองเผ่าตั้งหน่วยลาดตระเวนร่วมกันเพื่อปราบมอนสเตอร์ที่คุกคามป่า',
        outcomeText: 'การร่วมรบทำให้ทั้งสองเผ่ากลายเป็นพันธมิตรที่แน่นแฟ้น',
        statChanges: { str: 6, fame: 11, karma: 10 }
      }
    ]
  },
  {
    id: 'p7_isk_050',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'การสร้างคฤหาสน์และฐานที่มั่นประจำตัวในต่างโลก',
    world: 'isekai',
    category: 'wealth',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 2,
    minAge: 24,
    maxAge: 65,
    maxTriggersPerLife: 1,
    description: 'หลังจากสั่งสมชื่อเสียงและทรัพย์สินมาพอสมควร คุณได้รับสิทธิ์ซื้อที่ดินแปลงงามพร้อมสร้างคฤหาสน์และหอฝึกซ้อมส่วนตัว',
    choices: [
      {
        id: 'c1',
        text: 'สร้างคฤหาสน์พร้อมห้องวิจัยเวทมนตร์และสวนสมุนไพรหายาก (-300 เงิน)',
        costMoney: 300,
        outcomeText: 'ห้องวิจัยส่วนตัวช่วยให้พลังเวทและรายได้จากสมุนไพรของคุณเติบโตอย่างมั่นคง',
        statChanges: { mana: 10, int: 7, mood: 12, fame: 10 },
        addFlags: ['p7_isk_built_mage_manor']
      },
      {
        id: 'c2',
        text: 'สร้างป้อมปราการขนาดย่อมพร้อมลานฝึกยุทธ์และโรงเก็บอาวุธ (-300 เงิน)',
        costMoney: 300,
        outcomeText: 'ป้อมปราการของคุณกลายเป็นจุดศูนย์รวมของเหล่านักรบผู้ภักดี',
        statChanges: { str: 10, hp: 10, fame: 12, mood: 10 },
        addFlags: ['p7_isk_built_warrior_keep']
      }
    ]
  },
  {
    id: 'p7_isk_051',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'ศิษย์หนุ่มสาวเดินทางมาขอฝากตัวเรียนวิชา (NPC-Initiated)',
    world: 'isekai',
    category: 'mentor',
    rarity: 'common',
    weight: 15,
    intensityLevel: 2,
    minAge: 28,
    maxAge: 70,
    description: 'เด็กหนุ่มสาวผู้มีความมุ่งมั่นเดินทางมาคุกเข่าหน้าบ้านพักของคุณ ขอร้องให้คุณช่วยรับพวกเขาเป็นศิษย์ถ่ายทอดวิชาการต่อสู้และเวทมนตร์',
    choices: [
      {
        id: 'c1',
        text: 'รับเป็นศิษย์และถ่ายทอดเคล็ดวิชาพร้อมส่งไปทำภารกิจช่วยเหลือผู้คน',
        outcomeText: 'ลูกศิษย์ของคุณสร้างผลงานโดดเด่นจนชื่อเสียงของอาจารย์อย่างคุณขจรขจาย',
        statChanges: { fame: 10, karma: 10, mood: 10, int: 4 }
      },
      {
        id: 'c2',
        text: 'ให้ช่วยงานดูแลกิจการและร่วมทีมสำรวจดันเจี้ยนในฐานะผู้ช่วย',
        outcomeText: 'คุณได้ผู้ช่วยฝีมือดีที่ช่วยแบ่งเบาภาระและเพิ่มรายได้ให้ทีม',
        statChanges: { money: 280, str: 4, stress: -10 }
      }
    ]
  },
  {
    id: 'p7_isk_052',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'ภัยแล้งเวทมนตร์และการขุดคลองส่งน้ำมานา',
    world: 'isekai',
    category: 'world',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 3,
    minAge: 22,
    maxAge: 65,
    description: 'พื้นที่เกษตรกรรมทางตอนกลางประสบภัยแล้งเนื่องจากกระแสมานาใต้ดินเปลี่ยนทิศทาง ทางการกำลังระดมผู้เชี่ยวชาญเข้าแก้ไข',
    choices: [
      {
        id: 'c1',
        text: 'ใช้เวทธรณีและพละกำลังช่วยขุดคลองเชื่อมต่อสายน้ำมานาใหม่',
        outcomeText: 'สายน้ำมานาไหลกลับเข้าสู่ทุ่งนา พืชผลฟื้นคืนชีพและคุณได้รับรางวัลจากราชสำนัก',
        statChanges: { str: 6, mana: 6, money: 320, karma: 14, fame: 10 }
      },
      {
        id: 'c2',
        text: 'ออกแบบกังหันสูบน้ำพลังเวทขายให้แก่สมาคมเกษตรกร',
        outcomeText: 'กังหันเวทของคุณแก้ปัญหาภัยแล้งได้อย่างยั่งยืนและทำกำไรให้คุณอย่างงาม',
        statChanges: { int: 8, money: 440, fame: 8 }
      }
    ]
  },

  // ============================================================================
  // 6. RARE DISCOVERIES & ELDER / LATE-LIFE FANTASY (50–90+ YEARS) — 10 EVENTS
  // ============================================================================
  {
    id: 'p7_isk_053',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'เกาะลอยฟ้าแห่งบรรพกาลปรากฏเหนือม่านเมฆ (Rare Event)',
    world: 'isekai',
    category: 'adventure',
    rarity: 'legendary',
    weight: 4,
    intensityLevel: 5,
    isRareEvent: true,
    minAge: 18,
    maxAge: 70,
    maxTriggersPerLife: 1,
    description: 'ปรากฏการณ์ครั้งเดียวในรอบศตวรรษ! เกาะลอยฟ้าโบราณลอยลดระดับลงมาเหนือยอดเขาสูง เปิดโอกาสให้ผู้กล้าเพียงไม่กี่คนขึ้นไปสำรวจวิหารแห่งสายลม',
    choices: [
      {
        id: 'c1',
        text: 'เหินเวหาขึ้นสู่วิหารลอยฟ้าเพื่อรับมรดกแห่งจ้าวเวหา',
        outcomeText: 'คุณผ่านบททดสอบแห่งสายลม ได้รับศาสตราวุธเวหาและแก่นมานาบริสุทธิ์ระดับตำนาน!',
        statChanges: { mana: 20, str: 14, fame: 22, money: 900, luck: 8 },
        addFlags: ['p7_isk_sky_island_conqueror']
      },
      {
        id: 'c2',
        text: 'เก็บกู้แร่ลอยฟ้าและบันทึกอักขระโบราณรอบวิหารกลับมาศึกษา',
        outcomeText: 'แร่ลอยฟ้าและคัมภีร์โบราณสร้างความมั่งคั่งและภูมิปัญญาอันประเมินค่ามิได้',
        statChanges: { int: 16, money: 1300, fame: 18, mana: 12 }
      }
    ]
  },
  {
    id: 'p7_isk_054',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'การพบพานมังกรบรรพกาลผู้เฝ้ามองกาลเวลา (Rare Event)',
    world: 'isekai',
    category: 'magic',
    rarity: 'legendary',
    weight: 4,
    intensityLevel: 5,
    isRareEvent: true,
    minAge: 20,
    maxAge: 80,
    maxTriggersPerLife: 1,
    description: 'ในหุบเขาที่ถูกตัดขาดจากแผนที่โลก คุณได้พบกับมังกรทองบรรพกาลผู้มีชีวิตอยู่มาตั้งแต่ยุคสร้างโลก มันเอ่ยทักทายดวงวิญญาณผู้มาจากต่างมิติอย่างคุณ',
    choices: [
      {
        id: 'c1',
        text: 'สนทนาแลกเปลี่ยนปรัชญาชีวิตของสองโลกกับมังกรบรรพกาลอย่างนอบน้อม',
        outcomeText: 'มังกรบรรพกาลพึงพอใจยิ่งนัก มอบเกล็ดมังกรทองและพรแห่งอายุขัยไร้โรคภัยให้คุณ',
        statChanges: { hp: 25, mana: 18, int: 12, luck: 10, karma: 15 },
        addFlags: ['p7_isk_elder_dragon_blessing']
      },
      {
        id: 'c2',
        text: 'ขอรับการทดสอบพลังหนึ่งกระบวนท่าจากมังกรบรรพกาล',
        outcomeText: 'คุณยืนหยัดรับแรงกดดันมังกรได้สำเร็จ ได้รับการปลุกพลังกายภาพและเวทมนตร์ขั้นสูงสุด!',
        statChanges: { str: 18, mana: 18, fame: 25, hp: -10 }
      }
    ]
  },
  {
    id: 'p7_isk_055',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'ที่ปรึกษาอาวุโสแห่งสภาหอคอยเวทและกิลด์ (Late Life)',
    world: 'isekai',
    category: 'career',
    rarity: 'common',
    weight: 16,
    intensityLevel: 2,
    minAge: 50,
    maxAge: 90,
    description: 'ด้วยประสบการณ์อันยาวนานในโลกแฟนตาซี สภาเมืองหลวงเชิญคุณขึ้นดำรงตำแหน่งที่ปรึกษาอาวุโสเพื่อชี้แนะนโยบายการป้องกันเมืองและพัฒนาเวทมนตร์',
    choices: [
      {
        id: 'c1',
        text: 'รับตำแหน่งที่ปรึกษาและถ่ายทอดประสบการณ์การบริหารจัดการดันเจี้ยน',
        outcomeText: 'คุณได้รับเบี้ยหวัดระดับสูงและความเคารพจากนักผจญภัยทุกเจเนอเรชัน',
        statChanges: { money: 400, fame: 12, int: 5, mood: 8 }
      },
      {
        id: 'c2',
        text: 'เสนอจัดตั้งกองทุนสนับสนุนนักผจญภัยรุ่นเยาว์ที่ขาดแคลนทุนทรัพย์',
        outcomeText: 'คนรุ่นใหม่ต่างสำนึกในบุญคุณของคุณและคอยแวะเวียนมาดูแลคุณเสมอ',
        statChanges: { karma: 15, fame: 14, mood: 12, stress: -10 }
      }
    ]
  },
  {
    id: 'p7_isk_056',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'การหลอมคัมภีร์เวทและเคล็ดวิชาประจำชีวิต (Late Life)',
    world: 'isekai',
    category: 'magic',
    rarity: 'uncommon',
    weight: 14,
    intensityLevel: 2,
    minAge: 52,
    maxAge: 92,
    maxTriggersPerLife: 1,
    description: 'ในวัยที่ตกผลึกทางความคิด คุณตัดสินใจรวบรวมเคล็ดวิชาเวทมนตร์และทักษะการต่อสู้ที่สั่งสมมาตลอดชีวิตลงในคัมภีร์ศิลาเวท',
    choices: [
      {
        id: 'c1',
        text: 'มอบคัมภีร์ฉบับคัดลอกให้หอสมุดหลวงเพื่อเป็นวิทยาทานแก่แผ่นดิน',
        outcomeText: 'ชื่อของคุณถูกจารึกในฐานะปรมาจารย์ผู้รจนาตำราเอกแห่งยุคสมัย',
        statChanges: { fame: 18, karma: 16, int: 6, mood: 14 }
      },
      {
        id: 'c2',
        text: 'เก็บรักษาคัมภีร์ต้นฉบับไว้เป็นมรดกสูงสุดของตระกูลและศิษย์เอก',
        outcomeText: 'ตระกูลและสำนักของคุณมีรากฐานวิชาที่แข็งแกร่งสืบทอดต่อไป',
        statChanges: { mana: 8, money: 350, mood: 12, fame: 10 }
      }
    ]
  },
  {
    id: 'p7_isk_057',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'การปรุงยาอายุวัฒนะจากสมุนไพรโบราณ (Late Life)',
    world: 'isekai',
    category: 'health',
    rarity: 'uncommon',
    weight: 14,
    intensityLevel: 2,
    minAge: 55,
    maxAge: 95,
    description: 'คุณนำสมุนไพรเวทมนตร์ที่เก็บรักษามาหลายสิบปีมาสกัดเป็นน้ำยาฟื้นฟูเซลล์และแกนมานาสำหรับวัยผู้สูงอายุ',
    choices: [
      {
        id: 'c1',
        text: 'ดื่มน้ำยาอายุวัฒนะและเดินมานาชำระล้างความเสื่อมของร่างกาย',
        outcomeText: 'ความกระปรี้กระเปร่ากลับคืนสู่ร่างกาย สุขภาพแข็งแรงเกินวัย',
        statChanges: { hp: 20, mana: 8, stress: -12, mood: 10 }
      },
      {
        id: 'c2',
        text: 'แบ่งน้ำยาครึ่งหนึ่งให้คู่ชีวิตและสหายเก่าแก่ได้ดื่มบำรุงสุขภาพร่วมกัน',
        outcomeText: 'ทั้งคุณและคนที่คุณรักมีสุขภาพแข็งแรงและเปี่ยมด้วยความสุขใจ',
        statChanges: { hp: 14, karma: 12, mood: 15, stress: -12 }
      }
    ]
  },
  {
    id: 'p7_isk_058',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'การชุมนุมของเหล่าตำนานที่ยังมีลมหายใจ (Late Life)',
    world: 'isekai',
    category: 'social',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 2,
    minAge: 58,
    maxAge: 95,
    description: 'อดีตนักผจญภัย จอมเวท และอัศวินรุ่นเดียวกับคุณที่ยังมีสุขภาพแข็งแรงนัดรวมตัวกันที่ปราสาทริมทะเลสาบเพื่อรำลึกความหลัง',
    choices: [
      {
        id: 'c1',
        text: 'ร่วมดื่มน้ำชาสมุนไพรและแลกเปลี่ยนเรื่องเล่าการผจญภัยในอดีต',
        outcomeText: 'เสียงหัวเราะของเหล่าผู้เฒ่าผู้เคยกอบกู้วิกฤตโลกเติมเต็มหัวใจให้อบอุ่น',
        statChanges: { mood: 16, stress: -15, fame: 8 }
      },
      {
        id: 'c2',
        text: 'ประลองหมากรุกเวทมนตร์และทายอนาคตของอาณาจักรยุคต่อไป',
        outcomeText: 'สติปัญญาของคุณยังคงเฉียบแหลมจนสหายเก่าแก่ทุกคนยอมรับ',
        statChanges: { int: 6, mood: 12, luck: 5 }
      }
    ]
  },
  {
    id: 'p7_isk_059',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'ปรมาจารย์อาวุโสออกโรงปกป้องหมู่บ้าน (Late Life Action)',
    world: 'isekai',
    category: 'military',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 4,
    minAge: 60,
    maxAge: 90,
    description: 'มอนสเตอร์ระดับสูงหลุดแนวป้องกันเข้ามาใกล้เขตที่พักตากอากาศของคุณ ขณะที่ทหารยามรุ่นใหม่กำลังตื่นตระหนก',
    choices: [
      {
        id: 'c1',
        text: 'ก้าวออกไปพร้อมอาวุธคู่ใจ สำแดงกระบวนท่าของตำนานรุ่นเก๋าสยบมอนสเตอร์ในดาบเดียว',
        outcomeText: 'ทหารรุ่นใหม่อ้าปากค้างด้วยความศรัทธา ตำนานที่ยังมีชีวิตพิสูจน์ว่าความเก๋าไม่เคยเสื่อมคลาย',
        statChanges: { fame: 18, karma: 12, mood: 14, hp: -6 }
      },
      {
        id: 'c2',
        text: 'กางม่านพลังเวทคุ้มกันชาวบ้านและบัญชาการให้ทหารรุ่นใหม่โจมตีจุดอ่อน',
        outcomeText: 'การควบคุมเวทอันไร้ที่ติและการสั่งการที่เฉียบขาดช่วยให้ชนะศึกโดยไม่มีใครบาดเจ็บ',
        statChanges: { mana: 8, int: 6, fame: 16, karma: 14 }
      }
    ]
  },
  {
    id: 'p7_isk_060',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'พิธีพระราชทานเหรียญตราเกียรติยศแห่งแผ่นดิน (Late Life)',
    world: 'isekai',
    category: 'politics',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 3,
    minAge: 60,
    maxAge: 98,
    maxTriggersPerLife: 1,
    description: 'ราชสำนักและสมาคมกิลด์ร่วมกันจัดพิธีสดุดีคุณูปการที่คุณได้สร้างไว้ให้แก่โลกใบนี้ตลอดหลายทศวรรษที่ผ่านมา',
    choices: [
      {
        id: 'c1',
        text: 'ขึ้นรับเหรียญตราพร้อมกล่าวสุนทรพจน์ปลุกใจคนรุ่นใหม่ให้รักการผจญภัยและคุณธรรม',
        outcomeText: 'เสียงปรบมือดังกึกก้องไปทั่วจัตุรัสหลวง พร้อมบำนาญเกียรติยศก้อนใหญ่',
        statChanges: { fame: 22, money: 600, mood: 18, karma: 10 }
      },
      {
        id: 'c2',
        text: 'รับเหรียญตราอย่างเรียบง่ายและมอบเงินรางวัลสมทบเข้าสถานเลี้ยงเด็กกำพร้า',
        outcomeText: 'ผู้คนทั่วแผ่นดินยกย่องคุณดั่งนักบุญและวีรบุรุษที่แท้จริง',
        statChanges: { karma: 22, fame: 20, mood: 20, stress: -15 }
      }
    ]
  },
  {
    id: 'p7_isk_061',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'การเยี่ยมเยียนจากภูตและสัตว์เวทที่เคยช่วยเหลือ (Late Life)',
    world: 'isekai',
    category: 'faith',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 2,
    minAge: 62,
    maxAge: 98,
    description: 'ในบ่ายวันหนึ่งที่เงียบสงบ เหล่าภูตธรรมชาติและสัตว์เวทที่คุณเคยผูกมิตรไว้ในวัยหนุ่มสาวเดินทางมาปรากฏตัวในสวนของคุณ',
    choices: [
      {
        id: 'c1',
        text: 'นั่งพักผ่อนท่ามกลางเหล่าภูตและรับละอองพรแห่งธรรมชาติ',
        outcomeText: 'ละอองเวทธรรมชาติช่วยฟื้นฟูพลังชีวิตและมอบความสงบสุขลึกซึ้งแก่ดวงวิญญาณ',
        statChanges: { hp: 16, mood: 18, stress: -18, luck: 6 }
      },
      {
        id: 'c2',
        text: 'ฝากฝังให้เหล่าภูตและสัตว์เวทช่วยคุ้มครองลูกหลานและบ้านเมืองต่อไป',
        outcomeText: 'เหล่าภูตตอบรับคำขอของคุณ สร้างสายสัมพันธ์ผู้พิทักษ์ประจำตระกูล',
        statChanges: { karma: 14, mood: 15, fame: 8 }
      }
    ]
  },
  {
    id: 'p7_isk_062',
    packId: 'phase7_batch5_isekai_standalone',
    title: 'บทบันทึกสุดท้ายของนักเดินทางข้ามภพ (Late Life)',
    world: 'isekai',
    category: 'family',
    rarity: 'uncommon',
    weight: 14,
    intensityLevel: 2,
    minAge: 68,
    maxAge: 99,
    maxTriggersPerLife: 1,
    description: 'คุณมองดูท้องฟ้าสองดวงจันทร์ของโลกแฟนตาซี พลางจรดปากกาขนนกเขียนบทสรุปเรื่องราวชีวิตที่เริ่มต้นจากการเกิดใหม่ในต่างโลก',
    choices: [
      {
        id: 'c1',
        text: 'บันทึกด้วยความภาคภูมิใจว่าโลกใบนี้คือบ้านที่แท้จริงที่คุณได้ใช้ชีวิตอย่างคุ้มค่าที่สุด',
        outcomeText: 'หัวใจของคุณอิ่มเอมและสงบสุข พร้อมส่งต่อตำนานให้คนรุ่นหลัง',
        statChanges: { mood: 22, stress: -20, karma: 12, fame: 12 }
      },
      {
        id: 'c2',
        text: 'ซ่อนปริศนาและพิกัดสมบัติลับไว้ในหน้าสุดท้ายเพื่อท้าทายนักผจญภัยรุ่นต่อไป',
        outcomeText: 'บันทึกของคุณกลายเป็นตำนานที่จุดประกายยุคทองแห่งการผจญภัยครั้งใหม่',
        statChanges: { fame: 20, mood: 18, luck: 8 }
      }
    ]
  }
];
