import { Phase7CompactEventSpec } from './normalizer';

/**
 * PHASE 7 — BATCH 8: HUNTER STANDALONE EVENTS (62 EVENTS: p7_hnt_001 to p7_hnt_062)
 * Covers:
 * - Pre-Gate & Early Life in Hunter World (0–11): p7_hnt_001 .. p7_hnt_010
 * - School, First Gate Shock & Awakening Testing (12–19): p7_hnt_011 .. p7_hnt_020
 * - Hunter Exam, Rank Evaluation & Raid Operations (17–45): p7_hnt_021 .. p7_hnt_032
 * - Porters, Logistics, Gate Research & Hunter Business (18–55): p7_hnt_033 .. p7_hnt_042
 * - Injuries/Rehab, Rivals, Guild Politics, Inequality & NPC-Initiated (20–60): p7_hnt_043 .. p7_hnt_052
 * - Rare Discoveries, Second Awakening Sparks & Veteran/Retired Hunter Life (50–90+): p7_hnt_053 .. p7_hnt_062
 */
export const PHASE7_BATCH8_HUNTER_STANDALONE: Phase7CompactEventSpec[] = [
  // ============================================================================
  // 1. PRE-GATE & EARLY LIFE IN HUNTER WORLD (0–11 YEARS) — 10 EVENTS
  // Strictly pre-Gate civilian urban childhood (First Gate opens at age 12 / 144m)
  // ============================================================================
  {
    id: 'p7_hnt_001',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การตรวจสุขภาพและพัฒนาการทารกในโรงพยาบาลมหานคร',
    world: 'hunter',
    category: 'childhood',
    rarity: 'common',
    weight: 16,
    intensityLevel: 1,
    minAge: 0,
    maxAge: 2,
    maxTriggersPerLife: 1,
    description: 'โรงพยาบาลศูนย์การแพทย์สมัยใหม่ตรวจวัดอัตราการเต้นของหัวใจและปฏิกิริยาประสาทสัมผัสของเด็กแรกเกิดตามมาตรฐานสาธารณสุขเมืองหลวง',
    choices: [
      {
        id: 'c1',
        text: 'มองตามไฟฉายตรวจสายตาของแพทย์อย่างนิ่งสงบและมีสมาธิ',
        outcomeText: 'แพทย์บันทึกว่าคุณมีการตอบสนองทางสายตาและประสาทสัมผัสที่ไวกว่าเด็กทั่วไป',
        statChanges: { hp: 5, sense: 4, luck: 2 }
      },
      {
        id: 'c2',
        text: 'กำหมัดแน่นและส่งเสียงร้องกังวานจนพยาบาลยิ้ม',
        outcomeText: 'ปอดและกล้ามเนื้อของคุณแข็งแรงสมบูรณ์ตั้งแต่แรกเกิด',
        statChanges: { str: 5, hp: 5 }
      }
    ]
  },
  {
    id: 'p7_hnt_002',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การซ้อมหนีไฟและอพยพฉุกเฉินในโรงเรียนอนุบาล',
    world: 'hunter',
    category: 'education',
    rarity: 'common',
    weight: 16,
    intensityLevel: 1,
    minAge: 3,
    maxAge: 6,
    description: 'เสียงกริ่งซ้อมหนีไฟประจำภาคเรียนดังขึ้นในโรงเรียนอนุบาล คุณครูพาเด็กๆ ฝึกเดินแถวลงบันไดหนีไฟไปยังลานรวมพลอย่างเป็นระเบียบ',
    choices: [
      {
        id: 'c1',
        text: 'จดจำเส้นทางทางออกฉุกเฉินและช่วยจูงมือเพื่อนที่เดินช้าไปลานรวมพล',
        outcomeText: 'คุณครูมอบดาวความดีให้คุณในฐานะเด็กมีน้ำใจและมีสติ',
        statChanges: { int: 4, karma: 5, mood: 5 }
      },
      {
        id: 'c2',
        text: 'ก้าวนำแถวด้วยความว่องไวไปถึงจุดเช็กชื่อเป็นกลุ่มแรก',
        outcomeText: 'ความคล่องตัวของคุณโดดเด่นเกินวัย',
        statChanges: { str: 5, mood: 4 }
      }
    ]
  },
  {
    id: 'p7_hnt_003',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'สะสมการ์ดฮีโร่และหุ่นยนต์กู้ภัยยอดฮิต',
    world: 'hunter',
    category: 'social',
    rarity: 'common',
    weight: 15,
    intensityLevel: 1,
    minAge: 5,
    maxAge: 10,
    description: 'เด็กๆ ในละแวกบ้านกำลังฮิตสะสมการ์ดโฮโลแกรมจากแอนิเมชันหน่วยกู้ภัยอนาคตและนำมาเล่นวางแผนกลยุทธ์กันหลังเลิกเรียน',
    choices: [
      {
        id: 'c1',
        text: 'ศึกษาข้อมูลค่าสถานะและกฎการจัดเด็คที่พิมพ์อยู่หลังการ์ดทุกใบ',
        outcomeText: 'คุณฝึกทักษะการคิดวิเคราะห์และการวางแผนเป็นทีมตั้งแต่ยังเป็นเด็กประถม',
        statChanges: { int: 5, sense: 2, mood: 5 }
      },
      {
        id: 'c2',
        text: 'สุ่มเปิดซองการ์ดรุ่นลิมิเต็ดด้วยเงินค่าขนม (-15 เงิน)',
        costMoney: 15,
        outcomeText: 'คุณเปิดได้การ์ดทองแรร์สุดหายากที่นักสะสมให้ราคาสูง!',
        statChanges: { luck: 6, money: 55, mood: 8 }
      }
    ]
  },
  {
    id: 'p7_hnt_004',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'ขบวนรถหน่วยกู้ภัยพิเศษและเฮลิคอปเตอร์ผ่านหน้าบ้าน',
    world: 'hunter',
    category: 'childhood',
    rarity: 'common',
    weight: 15,
    intensityLevel: 2,
    minAge: 6,
    maxAge: 11,
    description: 'ขบวนรถปฏิบัติการพิเศษของหน่วยบรรเทาสาธารณภัยมหานครแล่นผ่านถนนใหญ่ เจ้าหน้าที่ในชุดปฏิบัติการโบกมือทักทายเด็กๆ ข้างทาง',
    choices: [
      {
        id: 'c1',
        text: 'ตั้งปณิธานในใจว่าสักวันหนึ่งจะต้องแข็งแกร่งและปกป้องผู้อื่นให้ได้',
        outcomeText: 'แรงบันดาลใจผลักดันให้คุณเริ่มออกกำลังกายและฝึกสมาธิทุกเช้า',
        statChanges: { str: 5, vit: 4, mood: 6 }
      },
      {
        id: 'c2',
        text: 'สังเกตอุปกรณ์สื่อสารและโดรนสำรวจที่ติดตั้งบนรถปฏิบัติการ',
        outcomeText: 'คุณเกิดความสนใจในวิศวกรรมและเทคโนโลยีสมัยใหม่',
        statChanges: { int: 6, mood: 4 }
      }
    ]
  },
  {
    id: 'p7_hnt_005',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'พบชิ้นส่วนอิเล็กทรอนิกส์และแร่ควอตซ์ใกล้เขตก่อสร้างรถไฟฟ้า',
    world: 'hunter',
    category: 'childhood',
    rarity: 'uncommon',
    weight: 14,
    intensityLevel: 2,
    minAge: 7,
    maxAge: 11,
    description: 'ระหว่างเดินกลับจากโรงเรียนประถม คุณพบกล่องเครื่องมือวัดสัญญาณและแร่ควอตซ์ใสที่ตกหล่นจากรถวิศวกรโครงการรถไฟฟ้าใต้ดิน',
    choices: [
      {
        id: 'c1',
        text: 'นำไปส่งคืนที่ป้อมเจ้าหน้าที่รักษาความปลอดภัยประจำสถานี',
        outcomeText: 'หัวหน้าวิศวกรชมเชยความซื่อสัตย์และมอบทุนการศึกษาเล็กๆ พร้อมเข็มกลัดเยาวชนดีเด่นให้',
        statChanges: { money: 60, karma: 8, fame: 4 }
      },
      {
        id: 'c2',
        text: 'สังเกตการหักเหของแสงผ่านก้อนแร่ควอตซ์ด้วยความอยากรู้อยากเห็นก่อนนำไปคืน',
        outcomeText: 'ความช่างสังเกตช่วยพัฒนาสมาธิและประสาทสัมผัสของคุณอย่างละเอียดอ่อน',
        statChanges: { sense: 6, int: 4 }
      }
    ]
  },
  {
    id: 'p7_hnt_006',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'รายการสารคดีวิทยาศาสตร์และดาราศาสตร์ยามค่ำ',
    world: 'hunter',
    category: 'childhood',
    rarity: 'common',
    weight: 15,
    intensityLevel: 1,
    minAge: 6,
    maxAge: 11,
    description: 'รายการสารคดีพิเศษทางโทรทัศน์นำเสนอเรื่องราวของคลื่นแม่เหล็กโลกและการสำรวจอวกาศยุคใหม่ที่คุณเปิดดูหลังมื้อค่ำ',
    choices: [
      {
        id: 'c1',
        text: 'นั่งดูสารคดีร่วมกับครอบครัวและซักถามเรื่องปรากฏการณ์ธรรมชาติ',
        outcomeText: 'บทสนทนาอบอุ่นในครอบครัวทำให้คุณรักการค้นคว้าหาความรู้',
        statChanges: { int: 5, mood: 4, karma: 3 }
      },
      {
        id: 'c2',
        text: 'จดบันทึกสรุปความรู้วิทยาศาสตร์ลงในสมุดบันทึกส่วนตัว',
        outcomeText: 'สมุดบันทึกวิทยาศาสตร์เล่มแรกของคุณช่วยให้ผลการเรียนที่โรงเรียนดีขึ้น',
        statChanges: { int: 6, sense: 2 }
      }
    ]
  },
  {
    id: 'p7_hnt_007',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'ค่ายลูกเสือและเยาวชนอาสาสมัครฤดูร้อน',
    world: 'hunter',
    category: 'education',
    rarity: 'common',
    weight: 15,
    intensityLevel: 2,
    minAge: 8,
    maxAge: 11,
    description: 'โรงเรียนประถมจัดค่ายฤดูร้อนสอนทักษะการปฐมพยาบาลเบื้องต้น การดูแผนที่ และศิลปะการป้องกันตัวขั้นพื้นฐานให้เยาวชน',
    choices: [
      {
        id: 'c1',
        text: 'เลือกเข้าฐานฝึกเทควันโดและทักษะการหลบหลีก',
        outcomeText: 'ครูฝึกชมว่าคุณมีปฏิกิริยาตอบสนองไวและร่างกายสมส่วนกว่าเด็กวัยเดียวกัน',
        statChanges: { str: 6, hp: 6, fame: 3 }
      },
      {
        id: 'c2',
        text: 'เลือกเข้าฐานฝึกการปฐมพยาบาลและการใช้วิทยุสื่อสารฉุกเฉิน',
        outcomeText: 'คุณสามารถทำแผลเบื้องต้นและอ่านพิกัดแผนที่ได้อย่างคล่องแคล่ว',
        statChanges: { int: 6, karma: 5 }
      }
    ]
  },
  {
    id: 'p7_hnt_008',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'สุนัขจรจัดตื่นตกใจวิ่งเข้ามาในสวนสาธารณะ',
    world: 'hunter',
    category: 'childhood',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 2,
    minAge: 8,
    maxAge: 11,
    description: 'สุนัขจรจัดตัวใหญ่ที่ตื่นเสียงฟ้าร้องวิ่งเตลิดเข้ามาในสนามเด็กเล่นของสวนสาธารณะที่เด็กๆ กำลังเล่นกันอยู่',
    choices: [
      {
        id: 'c1',
        text: 'กดปุ่มเรียกเจ้าหน้าที่สวนสาธารณะและบอกให้เด็กคนอื่นขึ้นไปอยู่บนเครื่องเล่นสูง',
        outcomeText: 'เจ้าหน้าที่เทศกิจมารับตัวสุนัขไปดูแลอย่างปลอดภัยโดยไม่มีเด็กคนใดได้รับบาดเจ็บ',
        statChanges: { int: 5, fame: 6, karma: 8 }
      },
      {
        id: 'c2',
        text: 'ยืนกางแขนบังเพื่อนตัวเล็กและส่งเสียงปรามด้วยความนิ่งสงบ',
        outcomeText: 'ความกล้าหาญและสติของคุณทำให้สุนัขชะงักและถอยห่างออกไป',
        statChanges: { str: 6, fame: 7, vit: 3 }
      }
    ]
  },
  {
    id: 'p7_hnt_009',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'ทัศนศึกษาพิพิธภัณฑ์วิทยาศาสตร์และประวัติศาสตร์มหานคร',
    world: 'hunter',
    category: 'education',
    rarity: 'common',
    weight: 15,
    intensityLevel: 1,
    minAge: 7,
    maxAge: 11,
    description: 'โรงเรียนประถมพาไปทัศนศึกษาที่พิพิธภัณฑ์วิทยาศาสตร์แห่งชาติ ซึ่งจัดแสดงหุ่นจำลองอวกาศและศาสตราวุธโบราณในประวัติศาสตร์',
    choices: [
      {
        id: 'c1',
        text: 'ยืนพินิจศึกษางานตีเหล็กและสมดุลของดาบโบราณในตู้จัดแสดง',
        outcomeText: 'คุณเข้าใจหลักการถ่ายเทน้ำหนักและการเคลื่อนไหวของนักรบในอดีต',
        statChanges: { sense: 6, mood: 5 }
      },
      {
        id: 'c2',
        text: 'ทดลองทำโจทย์จำลองวิศวกรรมและฟิสิกส์ในโซนนิทรรศการอินเทอร์แอคทีฟ',
        outcomeText: 'คุณทำคะแนนควิซวิทยาศาสตร์ได้สูงสุดในกลุ่มทัศนศึกษา',
        statChanges: { int: 6, mood: 4 }
      }
    ]
  },
  {
    id: 'p7_hnt_010',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'ลางสังหรณ์ประหลาดในคืนก่อนวันเกิดปีที่สิบสอง',
    world: 'hunter',
    category: 'childhood',
    rarity: 'uncommon',
    weight: 14,
    intensityLevel: 2,
    minAge: 10,
    maxAge: 11,
    maxTriggersPerLife: 1,
    description: 'คืนหนึ่งคุณรู้สึกร้อนผ่าวในอกและฝันเห็นท้องฟ้าเหนือมหานครสั่นไหวราวกับกำลังจะเกิดการเปลี่ยนแปลงครั้งใหญ่ในอีกไม่กี่ปีข้างหน้า',
    choices: [
      {
        id: 'c1',
        text: 'ตั้งสติกำหนดลมหายใจลึกๆ จนจิตใจและประสาทสัมผัสสงบนิ่ง',
        outcomeText: 'เมื่อตื่นขึ้นในตอนเช้า สมาธิและประสาทสัมผัสรับรู้ของคุณคมชัดขึ้นอย่างน่าประหลาด',
        statChanges: { sense: 7, int: 4, hp: 5 }
      },
      {
        id: 'c2',
        text: 'ลุกขึ้นมาวิดพื้นและยืดเหยียดกล้ามเนื้อเพื่อเตรียมร่างกายให้พร้อมเสมอ',
        outcomeText: 'โครงสร้างร่างกายของคุณแข็งแรงและอึดทนขึ้นอย่างเห็นได้ชัด',
        statChanges: { str: 7, hp: 8 }
      }
    ]
  },

  // ============================================================================
  // 2. SCHOOL, FIRST GATE SHOCK & AWAKENING TESTING (12–19 YEARS) — 10 EVENTS
  // ============================================================================
  {
    id: 'p7_hnt_011',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'รถวัดระดับการปลุกพลังเคลื่อนที่มาเยือนโรงเรียนมัธยม',
    world: 'hunter',
    category: 'awakening',
    rarity: 'common',
    weight: 16,
    intensityLevel: 3,
    minAge: 12,
    maxAge: 17,
    maxTriggersPerLife: 1,
    description: 'สมาคมฮันเตอร์ส่งรถตรวจวัดศักยภาพเคลื่อนที่มายังโรงเรียนมัธยม เพื่อคัดกรองนักเรียนที่มีแนวโน้มจะปลุกพลังเป็นฮันเตอร์',
    choices: [
      {
        id: 'c1',
        text: 'วางมือลงบนแท่นคริสตัลและเร่งสมาธิปลดปล่อยคลื่นพลังงานเต็มที่',
        outcomeText: 'ตัวเลขบนหน้าจอพุ่งขึ้นสู่โซนผู้มีศักยภาพสูง จนได้รับทุนเรียนหลักสูตรเตรียมฮันเตอร์!',
        statChanges: { mana: 8, fame: 8, money: 100 }
      },
      {
        id: 'c2',
        text: 'เข้าทดสอบสมรรถภาพร่างกายควบคู่กับการวัดค่าปฏิกิริยาตอบสนอง',
        outcomeText: 'คะแนนความแข็งแกร่งและความเร็วของคุณติดท็อปของระดับชั้น',
        statChanges: { str: 8, hp: 6, fame: 6 }
      }
    ]
  },
  {
    id: 'p7_hnt_012',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'ความเหลื่อมล้ำระหว่างห้องเรียนผู้ปลุกพลังและห้องเรียนสามัญ',
    world: 'hunter',
    category: 'social',
    rarity: 'common',
    weight: 15,
    intensityLevel: 2,
    minAge: 13,
    maxAge: 18,
    description: 'ในโรงเรียนมัธยม นักเรียนที่ตรวจพบคลื่นมานาเริ่มแยกกลุ่มและปฏิบัติตัวเหนือกว่านักเรียนทั่วไป จนเกิดการกระทบกระทั่งในโรงอาหาร',
    choices: [
      {
        id: 'c1',
        text: 'ออกหน้าปกป้องเพื่อนนักเรียนสายสามัญและเตือนสติกลุ่มที่หลงระเริงในพลัง',
        outcomeText: 'คุณได้รับความเคารพจากเพื่อนทั้งสองฝั่งในฐานะผู้มีพลังที่ไม่ลืมตัว',
        statChanges: { karma: 10, fame: 8, str: 3 }
      },
      {
        id: 'c2',
        text: 'ชวนเพื่อนทั้งสองกลุ่มตั้งชมรมศึกษากลยุทธ์เกตที่ต้องใช้ทั้งสายบู๊และสายวิเคราะห์',
        outcomeText: 'ชมรมของคุณพิสูจน์ว่าการทำงานร่วมกันระหว่างผู้มีพลังและนักวิเคราะห์ให้ผลลัพธ์ดีที่สุด',
        statChanges: { int: 7, fame: 7, mood: 6 }
      }
    ]
  },
  {
    id: 'p7_hnt_013',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'วิชายุทธวิธีและการใช้อาวุธต่อต้านมอนสเตอร์เบื้องต้น',
    world: 'hunter',
    category: 'education',
    rarity: 'common',
    weight: 15,
    intensityLevel: 2,
    minAge: 13,
    maxAge: 18,
    description: 'ชั่วโมงเรียนภาคปฏิบัติในโดมจำลองของโรงเรียน นักเรียนต้องเลือกฝึกอาวุธมาตรฐานสำหรับรับมือมอนสเตอร์แรงก์ต่ำ',
    choices: [
      {
        id: 'c1',
        text: 'ฝึกใช้อาวุธมีดสั้นคู่และดาบเคลือบมานาเน้นความเร็ว',
        outcomeText: 'คุณฟันหุ่นจำลองมอนสเตอร์เข้าจุดตายครบทุกตัวในเวลาอันสั้น',
        statChanges: { str: 6, mana: 4 }
      },
      {
        id: 'c2',
        text: 'ฝึกการยิงปืนไรเฟิลพลังงานมานาและการวางกับดักสนามแม่เหล็ก',
        outcomeText: 'ความแม่นยำและการคำนวณวิถีกระสุนมานาของคุณได้คะแนนเต็ม',
        statChanges: { int: 6, mana: 4 }
      }
    ]
  },
  {
    id: 'p7_hnt_014',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'งานพาร์ทไทม์คัดแยกแกนเวทหลังเลิกเรียน',
    world: 'hunter',
    category: 'wealth',
    rarity: 'common',
    weight: 15,
    intensityLevel: 1,
    minAge: 14,
    maxAge: 19,
    description: 'โรงงานแปรรูปวัตถุดิบมอนสเตอร์ใกล้โรงเรียนเปิดรับนักเรียนพาร์ทไทม์มาช่วยคัดแยกความบริสุทธิ์ของแกนเวทแรงก์ E และ D',
    choices: [
      {
        id: 'c1',
        text: 'ใช้ประสาทสัมผัสจับคลื่นมานาคัดแยกแกนเวทเกรดพรีเมียมได้อย่างแม่นยำ',
        outcomeText: 'ผู้จัดการโรงงานทึ่งในความแม่นยำและจ่ายโบนัสพิเศษให้คุณ',
        statChanges: { money: 140, mana: 4, int: 3 }
      },
      {
        id: 'c2',
        text: 'รับหน้าที่ขนย้ายลังแร่และชิ้นส่วนเกราะมอนสเตอร์เข้าคลัง',
        outcomeText: 'ได้ทั้งค่าแรงรายวันและกล้ามเนื้อที่แข็งแกร่งขึ้นจากการยกของหนัก',
        statChanges: { money: 120, str: 5 }
      }
    ]
  },
  {
    id: 'p7_hnt_015',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'เกตขนาดเล็กเปิดขึ้นใกล้สนามกีฬาโรงเรียน!',
    world: 'hunter',
    category: 'gate',
    rarity: 'uncommon',
    weight: 14,
    intensityLevel: 3,
    minAge: 14,
    maxAge: 18,
    description: 'ระหว่างคาบพละศึกษา มิติเหนืออัฒจันทร์บิดเบี้ยวกลายเป็นเกตแรงก์ E และก๊อบลินลาดตระเวนสองตัวกระโดดลงมาในสนามก่อนที่หน่วยสมาคมจะมาถึง',
    choices: [
      {
        id: 'c1',
        text: 'คว้าอุปกรณ์ฝึกซ้อมเหล็กเข้าปะทะตรึงก๊อบลินไว้ไม่ให้วิ่งไปทางอาคารเรียน',
        outcomeText: 'คุณโค่นก๊อบลินลงได้ต่อหน้าเพื่อนทั้งโรงเรียน กลายเป็นฮีโร่วัยเรียนในชั่วข้ามคืน!',
        statChanges: { str: 7, mana: 5, fame: 12, karma: 10, hp: -6 }
      },
      {
        id: 'c2',
        text: 'ประสานกับอาจารย์เปิดระบบม่านบังตาและนำนักเรียนทั้งหมดเข้าอาคารนิรภัย',
        outcomeText: 'การอพยพเป็นไปอย่างไร้ที่ติ เจ้าหน้าที่สมาคมชื่นชมในการควบคุมสถานการณ์ของคุณ',
        statChanges: { int: 7, fame: 8, karma: 10 }
      }
    ]
  },
  {
    id: 'p7_hnt_016',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การแข่งขันทัวร์นาเมนต์เยาวชนผู้ปลุกพลังระดับเขต',
    world: 'hunter',
    category: 'awakening',
    rarity: 'uncommon',
    weight: 14,
    intensityLevel: 3,
    minAge: 15,
    maxAge: 19,
    description: 'สมาคมฮันเตอร์จัดศึกประลองเยาวชนอายุต่ำกว่า 19 ปี เพื่อเฟ้นหาดาวรุ่งเข้าโครงการบ่มเพาะพิเศษ',
    choices: [
      {
        id: 'c1',
        text: 'ใช้สไตล์การต่อสู้ดุดันบุกทะลวงคว้าชัยชนะในสนามประลอง',
        outcomeText: 'คุณคว้าถ้วยรางวัลชนะเลิศพร้อมทุนสนับสนุนการฝึกฮันเตอร์',
        statChanges: { str: 7, mana: 6, fame: 12, money: 220, hp: -6 }
      },
      {
        id: 'c2',
        text: 'ใช้การวิเคราะห์จังหวะและทักษะควบคุมมานาเอาชนะคู่ต่อสู้โดยเสียแรงน้อยที่สุด',
        outcomeText: 'แมวมองจากกิลด์ชั้นนำประทับใจในไอคิวการต่อสู้ของคุณอย่างมาก',
        statChanges: { int: 8, mana: 6, fame: 10, money: 180 }
      }
    ]
  },
  {
    id: 'p7_hnt_017',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'เพื่อนสนิทผิดหวังจากการตรวจไม่พบพลังฮันเตอร์',
    world: 'hunter',
    category: 'social',
    rarity: 'common',
    weight: 15,
    intensityLevel: 2,
    minAge: 15,
    maxAge: 19,
    description: 'เพื่อนสนิทของคุณที่ฝันอยากเป็นฮันเตอร์มาด้วยกันได้รับผลตรวจว่ามีค่ามานาเป็นศูนย์ เขานั่งซึมอยู่บนดาดฟ้าโรงเรียน',
    choices: [
      {
        id: 'c1',
        text: 'ให้กำลังใจและชวนเขาศึกษาด้านการเป็นผู้จัดการทีมเรดและนักวิเคราะห์ข้อมูลเกต',
        outcomeText: 'เพื่อนของคุณกลับมามีไฟอีกครั้งและกลายเป็นคู่หูฝ่ายข้อมูลที่คอยสนับสนุนคุณ',
        statChanges: { karma: 10, mood: 8, int: 4 }
      },
      {
        id: 'c2',
        text: 'สัญญาว่าจะแข็งแกร่งขึ้นเพื่อปกป้องส่วนของเขาและแบ่งปันความสำเร็จร่วมกัน',
        outcomeText: 'คำสัญญาของคุณสร้างแรงผลักดันอันยิ่งใหญ่ในการฝึกฝนตัวเอง',
        statChanges: { str: 5, mana: 5, mood: 6, karma: 6 }
      }
    ]
  },
  {
    id: 'p7_hnt_018',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การแอบสำรวจเขตหวงห้ามรอบเกตที่ปิดแล้ว',
    world: 'hunter',
    category: 'gate',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 2,
    minAge: 14,
    maxAge: 19,
    description: 'วัยรุ่นในกลุ่มชวนคุณไปสำรวจอาคารร้างที่เพิ่งผ่านการเคลียร์เกตเมื่อสัปดาห์ก่อน เพราะมีข่าวลือว่ายังมีแร่ตกค้างอยู่',
    choices: [
      {
        id: 'c1',
        text: 'นำเครื่องวัดมานาพกพาไปตรวจสอบความปลอดภัยก่อนและพบผลึกมานาบริสุทธิ์ที่ซ่อนอยู่',
        outcomeText: 'ความรอบคอบทำให้คุณได้ผลึกมานามาขายโดยไม่โดนกับดักตกค้าง',
        statChanges: { int: 5, money: 160, luck: 4 }
      },
      {
        id: 'c2',
        text: 'ห้ามเพื่อนไม่ให้เข้าไปในจุดเสี่ยงและแจ้งเจ้าหน้าที่สมาคมมาเก็บกู้วัตถุอันตราย',
        outcomeText: 'ในตึกมีมอนสเตอร์ตกค้างจริงๆ เจ้าหน้าที่จึงมอบรางวัลพลเมืองดีให้คุณที่ช่วยชีวิตเพื่อนไว้',
        statChanges: { karma: 10, fame: 6, money: 100 }
      }
    ]
  },
  {
    id: 'p7_hnt_019',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'คอร์สติวเข้มสอบใบอนุญาตฮันเตอร์และวิชาการมิติ',
    world: 'hunter',
    category: 'education',
    rarity: 'common',
    weight: 15,
    intensityLevel: 2,
    minAge: 16,
    maxAge: 20,
    description: 'สถาบันกวดวิชาฮันเตอร์เปิดคอร์สติวเข้มทั้งภาคทฤษฎีกฎหมายเกตและภาคปฏิบัติการควบคุมออร่ามานา',
    choices: [
      {
        id: 'c1',
        text: 'ลงเรียนคอร์สควบคุมออร่าและการปะทะจริง (-80 เงิน)',
        costMoney: 80,
        outcomeText: 'คุณเรียนรู้เทคนิคการห่อหุ้มร่างกายด้วยมานาเพื่อลดความเสียหายจากการโจมตี',
        statChanges: { mana: 7, str: 5, hp: 5 }
      },
      {
        id: 'c2',
        text: 'อ่านตำรากฎหมายฮันเตอร์และชีววิทยามอนสเตอร์ด้วยตนเองที่ห้องสมุด',
        outcomeText: 'คุณทำคะแนนสอบภาคทฤษฎีได้เกือบเต็มโดยไม่ต้องเสียเงินเรียนพิเศษ',
        statChanges: { int: 8, mana: 3 }
      }
    ]
  },
  {
    id: 'p7_hnt_020',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'ก้าวแรกสู่ศูนย์สอบใบอนุญาตฮันเตอร์แห่งชาติ',
    world: 'hunter',
    category: 'career',
    rarity: 'common',
    weight: 16,
    intensityLevel: 2,
    minAge: 17,
    maxAge: 21,
    maxTriggersPerLife: 1,
    description: 'เมื่ออายุถึงเกณฑ์ คุณเดินทางไปยังอาคารสมาคมฮันเตอร์เพื่อขึ้นทะเบียนและเลือกสายความเชี่ยวชาญเริ่มต้นของชีวิตวัยผู้ใหญ่',
    choices: [
      {
        id: 'c1',
        text: 'ขึ้นทะเบียนสายจู่โจมแนวหน้า (Combat Hunter Registration)',
        outcomeText: 'คุณได้รับใบอนุญาตปฏิบัติการในเกตพร้อมสิทธิ์รับงานเรดทั่วประเทศ',
        statChanges: { str: 6, mana: 6, fame: 5, mood: 8 }
      },
      {
        id: 'c2',
        text: 'ขึ้นทะเบียนสายยุทธวิธีและบริหารจัดการเกต (Tactical & Operations Specialist)',
        outcomeText: 'คุณได้รับใบอนุญาตผู้เชี่ยวชาญพร้อมข้อเสนองานรายได้มั่นคงจากหลายหน่วยงาน',
        statChanges: { int: 7, money: 200, fame: 5, mood: 8 }
      }
    ]
  },

  // ============================================================================
  // 3. HUNTER EXAM, RANK EVALUATION & RAID OPERATIONS (17–45 YEARS) — 12 EVENTS
  // ============================================================================
  {
    id: 'p7_hnt_021',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การประเมินแรงก์ใหม่ประจำปีที่สำนักงานใหญ่สมาคม',
    world: 'hunter',
    category: 'awakening',
    rarity: 'uncommon',
    weight: 14,
    intensityLevel: 3,
    minAge: 18,
    maxAge: 50,
    description: 'คุณเข้ารับการวัดระดับมานาและสมรรถภาพซ้ำประจำปี เพื่อปรับปรุงข้อมูลแรงก์ในฐานข้อมูลของสมาคมฮันเตอร์',
    choices: [
      {
        id: 'c1',
        text: 'เร่งเร้าพลังมานาและพละกำลังทั้งหมดที่สั่งสมมาตลอดปีให้เครื่องวัดบันทึก',
        outcomeText: 'กราฟพลังงานพุ่งสูงกว่าปีก่อนอย่างชัดเจน อัตราค่าตัวต่อเรดของคุณถูกปรับเพิ่มขึ้น!',
        statChanges: { mana: 7, str: 5, fame: 10, money: 260 }
      },
      {
        id: 'c2',
        text: 'ขอทดสอบความแม่นยำในการควบคุมมานาละเอียดระดับไมโคร',
        outcomeText: 'ผู้ประเมินมอบใบรับรองความเชี่ยวชาญพิเศษด้านการควบคุมพลังให้คุณ',
        statChanges: { int: 6, mana: 8, fame: 8, money: 200 }
      }
    ]
  },
  {
    id: 'p7_hnt_022',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'เรดฉุกเฉินในเกตเหมืองน้ำแข็ง',
    world: 'hunter',
    category: 'gate',
    rarity: 'common',
    weight: 16,
    intensityLevel: 3,
    minAge: 18,
    maxAge: 52,
    description: 'ภายในเกตเป็นทุ่งน้ำแข็งหนาวเหน็บที่ลดความเร็วการเคลื่อนที่ของฮันเตอร์ลงครึ่งหนึ่ง ขณะที่ฝูงเยติเกราะน้ำแข็งกำลังดาหน้าเข้ามา',
    choices: [
      {
        id: 'c1',
        text: 'ใช้ออร่ามานาห่อหุ้มร่างกายต้านความหนาวและบุกทะลวงแนวหน้า',
        outcomeText: 'คุณทลายแนวป้องกันของฝูงเยติและเก็บแกนเวทน้ำแข็งกลับมาได้เป็นกอบเป็นกำ',
        statChanges: { str: 7, mana: 5, money: 300, hp: -8 }
      },
      {
        id: 'c2',
        text: 'สั่งการให้ทีมใช้อาวุธธาตุไฟละลายพื้นน้ำแข็งใต้เท้าฝูงเยติให้ตกลงไปในเหว',
        outcomeText: 'กลยุทธ์ใช้สภาพแวดล้อมทำให้เคลียร์เกตได้อย่างรวดเร็วและปลอดภัย',
        statChanges: { int: 7, money: 280, fame: 7 }
      }
    ]
  },
  {
    id: 'p7_hnt_023',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'ฮันเตอร์สายฮีลเลอร์ของทีมตกเป็นเป้าหมายของมอนสเตอร์นักฆ่า',
    world: 'hunter',
    category: 'gate',
    rarity: 'common',
    weight: 15,
    intensityLevel: 3,
    minAge: 18,
    maxAge: 55,
    description: 'ระหว่างการปะทะในดันเจี้ยน มอนสเตอร์เสือดำเงาพรางตัวอ้อมแนวหน้าพุ่งเข้าใส่ฮีลเลอร์ประจำทีมที่กำลังร่ายเวทฟื้นฟู',
    choices: [
      {
        id: 'c1',
        text: 'พุ่งเข้าขวางและสวนกลับด้วยท่าโจมตีเต็มกำลังในเสี้ยววินาที',
        outcomeText: 'คุณสังหารเสือดำเงากลางอากาศ ฮีลเลอร์รอดชีวิตและร่ายเวทฟื้นฟูตอบแทนคุณทันที',
        statChanges: { str: 6, karma: 10, fame: 8, hp: 5 }
      },
      {
        id: 'c2',
        text: 'วางกับดักโซ่มานาดักทางไว้ล่วงหน้าเพราะอ่านรูปแบบของมอนสเตอร์ออก',
        outcomeText: 'เสือดำเงาติดกับดักของคุณอย่างจัง ทีมรุมจัดการได้โดยไม่มีใครเสียเลือดแม้แต่หยดเดียว',
        statChanges: { int: 7, mana: 5, fame: 9 }
      }
    ]
  },
  {
    id: 'p7_hnt_024',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การประมูลสิทธิ์สัมปทานเกตระดับ B ประจำสัปดาห์',
    world: 'hunter',
    category: 'guild',
    rarity: 'uncommon',
    weight: 14,
    intensityLevel: 2,
    minAge: 20,
    maxAge: 58,
    description: 'สมาคมฮันเตอร์เปิดประมูลสิทธิ์การเข้าเคลียร์และขุดแร่ในเกตระดับ B ที่คาดว่ามีแร่ไทเทเนียมมานาความหนาแน่นสูง',
    choices: [
      {
        id: 'c1',
        text: 'ทุ่มเงินประมูลสิทธิ์เกตมาบริหารจัดการด้วยทีมของตนเอง (-220 เงิน)',
        costMoney: 220,
        outcomeText: 'ภายในเกตมีสายแร่สมบูรณ์ตามคาด ทำกำไรสุทธิหลังหักค่าใช้จ่ายได้อย่างงดงาม!',
        statChanges: { money: 560, int: 5, fame: 8 }
      },
      {
        id: 'c2',
        text: 'รับจ้างเป็นหัวหน้าชุดคุ้มกันให้กิลด์ที่ชนะประมูลโดยรับค่าตัวคงที่ไร้ความเสี่ยง',
        outcomeText: 'คุณได้รับค่าจ้างก้อนโตพร้อมส่วนแบ่งแกนเวทโดยไม่ต้องแบกรับความเสี่ยงทางการเงิน',
        statChanges: { money: 300, str: 5, fame: 6 }
      }
    ]
  },
  {
    id: 'p7_hnt_025',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'บอสดันเจี้ยนกลายพันธุ์ที่มีสติปัญญาพูดภาษามนุษย์ได้',
    world: 'hunter',
    category: 'gate',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 4,
    minAge: 19,
    maxAge: 55,
    description: 'ในห้องบอสของเกตโบราณ อัศวินโครงกระดูกทมิฬเอ่ยพูดภาษามนุษย์และท้าดวลตัวต่อตัวกับผู้ที่แข็งแกร่งที่สุดในทีม โดยสัญญาว่าจะไม่ให้ลูกสมุนรุมหากคุณรับคำท้า',
    choices: [
      {
        id: 'c1',
        text: 'ก้าวออกไปรับคำท้าดวลเดี่ยวอย่างสมศักดิ์ศรีนักล่า',
        outcomeText: 'การดวลดาบและมานาสะท้านโถงถ้ำ คุณบดขยี้บอสลงได้และได้รับดาบต้องสาประดับสูงเป็นรางวัล!',
        statChanges: { str: 10, mana: 8, fame: 16, money: 480, hp: -12 }
      },
      {
        id: 'c2',
        text: 'แสร้งรับคำท้าเพื่อดึงความสนใจแล้วส่งสัญญาณให้ทีมยิงถล่มจุดเชื่อมวิญญาณของบอสพร้อมกัน',
        outcomeText: 'บอสถูกทำลายในพริบตาด้วยกลยุทธ์ไร้ปรานี ทีมปลอดภัยและเก็บกู้แกนเวทได้ครบถ้วน',
        statChanges: { int: 9, money: 520, fame: 10, karma: -4 }
      }
    ]
  },
  {
    id: 'p7_hnt_026',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'สัญญาณ Dungeon Break เตือนภัยสีแดงกลางย่านการค้า!',
    world: 'hunter',
    category: 'gate',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 4,
    minAge: 18,
    maxAge: 58,
    description: 'เกตที่ถูกซ่อนไว้ในโกดังร้างเกิดการปะทุ Dungeon Break! ฝูงหมาป่าเกราะเหล็กทะลักออกสู่ถนนคนเดินที่เต็มไปด้วยประชาชน',
    choices: [
      {
        id: 'c1',
        text: 'พุ่งเข้าสกัดหัวขบวนฝูงมอนสเตอร์กลางสี่แยกเพื่อเปิดเวลาให้ตำรวจอพยพคน',
        outcomeText: 'ภาพคุณยืนต้านฝูงมอนสเตอร์เพียงลำพังถูกแชร์ไปทั่วโซเชียล สมาคมมอบเหรียญกล้าหาญและเงินรางวัลให้',
        statChanges: { str: 9, mana: 7, fame: 18, karma: 16, money: 400, hp: -12 }
      },
      {
        id: 'c2',
        text: 'ใช้ภูมิประเทศตึกสูงและป้ายโฆษณาถล่มปิดกั้นซอยเพื่อบีบมอนสเตอร์เข้าสู่พื้นที่สังหาร',
        outcomeText: 'การควบคุมพื้นที่อันชาญฉลาดทำให้หน่วยจู่โจมที่ตามมาสมทบกวาดล้างมอนสเตอร์ได้หมดจด',
        statChanges: { int: 9, mana: 6, fame: 15, karma: 14, money: 360 }
      }
    ]
  },
  {
    id: 'p7_hnt_027',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การสั่งทำอาวุธเฉพาะตัวจากช่างฝีมือรูนยุคใหม่',
    world: 'hunter',
    category: 'wealth',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 2,
    minAge: 18,
    maxAge: 55,
    description: 'เวิร์กช็อปผลิตอาวุธฮันเตอร์ชั้นนำเสนอหลอมเขี้ยวและแกนเวทมอนสเตอร์ที่คุณสะสมไว้ให้กลายเป็นอาวุธคู่กายที่เข้ากับคลื่นมานาของคุณ 100%',
    choices: [
      {
        id: 'c1',
        text: 'สั่งทำอาวุธสายโจมตีทะลวงเกราะพร้อมฝังแกนเวทระดับสูง (-200 เงิน)',
        costMoney: 200,
        outcomeText: 'อาวุธใหม่เบาเหมือนขนนกแต่คมกริบดุจเลเซอร์ พลังรบของคุณพุ่งทะยาน!',
        statChanges: { str: 9, mana: 6, fame: 5 }
      },
      {
        id: 'c2',
        text: 'สั่งทำโค้ทยุทธวิธีทอจากใยแมงมุมมานาที่ช่วยฟื้นฟูพลังและป้องกันการโจมตี (-200 เงิน)',
        costMoney: 200,
        outcomeText: 'ชุดเกราะยุทธวิธีช่วยลดความเสียหายในดันเจี้ยนและเสริมความจุพลังงานอย่างยอดเยี่ยม',
        statChanges: { hp: 14, mana: 8, int: 3 }
      }
    ]
  },
  {
    id: 'p7_hnt_028',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'รายการทอล์กโชว์และสปอนเซอร์แบรนด์อุปกรณ์ฮันเตอร์',
    world: 'hunter',
    category: 'social',
    rarity: 'common',
    weight: 14,
    intensityLevel: 2,
    minAge: 18,
    maxAge: 50,
    description: 'แบรนด์ชุดเกราะและเครื่องดื่มชูกำลังสำหรับฮันเตอร์ติดต่อขอให้คุณเป็นพรีเซนเตอร์และออกรายการโทรทัศน์เล่าประสบการณ์ในเกต',
    choices: [
      {
        id: 'c1',
        text: 'รับงานพรีเซนเตอร์และถ่ายโฆษณาเพื่อสร้างรายได้และฐานแฟนคลับ',
        outcomeText: 'ใบหน้าของคุณปรากฏบนบิลบอร์ดทั่วเมือง พร้อมค่าตัวก้อนงาม',
        statChanges: { money: 380, fame: 12, mood: 6 }
      },
      {
        id: 'c2',
        text: 'ใช้เวลาออกอากาศรณรงค์เรื่องความปลอดภัยของพลเรือนและจรรยาบรรณฮันเตอร์',
        outcomeText: 'ประชาชนชื่นชมในทัศนคติที่จริงจังและเสียสละของคุณ',
        statChanges: { fame: 10, karma: 12, money: 220 }
      }
    ]
  },
  {
    id: 'p7_hnt_029',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การฝึกซ้อมในห้องจำลองแรงโน้มถ่วงและแรงกดดันมานา',
    world: 'hunter',
    category: 'awakening',
    rarity: 'common',
    weight: 15,
    intensityLevel: 2,
    minAge: 17,
    maxAge: 55,
    description: 'ศูนย์ฝึกสมาคมฮันเตอร์เปิดให้เข้าใช้งานห้องจำลองสภาพแวดล้อมเกตแรงก์ A ที่มีแรงกดดันมานาหนาแน่นกว่าปกติห้าเท่า',
    choices: [
      {
        id: 'c1',
        text: 'ฝึกเคลื่อนไหวและฟาดฟันต่อเนื่องภายใต้แรงกดดันระดับสูงสุด',
        outcomeText: 'เมื่อก้าวออกจากห้องฝึก ร่างกายของคุณเบาหวิวและทรงพลังขึ้นอย่างชัดเจน',
        statChanges: { str: 8, hp: 6, stress: 4 }
      },
      {
        id: 'c2',
        text: 'นั่งสมาธิควบคุมการไหลเวียนมานาต้านแรงกดดันเพื่อขยายวงจรพลัง',
        outcomeText: 'ความจุและการฟื้นฟูมานาของคุณพัฒนาขึ้นไปอีกขั้น',
        statChanges: { mana: 9, int: 4 }
      }
    ]
  },
  {
    id: 'p7_hnt_030',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'ภารกิจกู้ภัยทีมสำรวจที่ขาดการติดต่อในเกตป่าดงดิบ',
    world: 'hunter',
    category: 'gate',
    rarity: 'uncommon',
    weight: 14,
    intensityLevel: 3,
    minAge: 19,
    maxAge: 55,
    description: 'ทีมสำรวจของกิลด์พันธมิตรขาดการติดต่อในเกตป่าดงดิบพิษเกิน 24 ชั่วโมง สมาคมต้องการผู้เชี่ยวชาญนำทีมค้นหาและกู้ภัยด่วน',
    choices: [
      {
        id: 'c1',
        text: 'แกะรอยจากร่องรอยมานาตกค้างและบุกเข้าช่วยทีมที่ติดอยู่ในรังมอนสเตอร์พืช',
        outcomeText: 'คุณช่วยทีมสำรวจออกมาได้ครบทุกคน ได้รับทั้งเงินรางวัลกู้ภัยและคำขอบคุณจากกิลด์พันธมิตร',
        statChanges: { int: 6, str: 6, karma: 14, fame: 11, money: 340 }
      },
      {
        id: 'c2',
        text: 'เผาทำลายต้นไม้พิษแม่ข่ายที่เป็นบอสของเกตเพื่อคลายหมอกพิษทั้งป่าในคราวเดียว',
        outcomeText: 'เมื่อบอสถูกโค่น หมอกพิษสลายไปทันที ช่วยทั้งผู้รอดชีวิตและเคลียร์เกตสำเร็จพร้อมกัน',
        statChanges: { mana: 9, str: 6, money: 400, fame: 12 }
      }
    ]
  },
  {
    id: 'p7_hnt_031',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'ข้อพิพาทเรื่องกรรมสิทธิ์ซากบอสระหว่างสองทีมเรด',
    world: 'hunter',
    category: 'guild',
    rarity: 'common',
    weight: 14,
    intensityLevel: 2,
    minAge: 18,
    maxAge: 55,
    description: 'มอนสเตอร์บอสหนีข้ามเขตโซนรับผิดชอบในเกตขนาดใหญ่ ทำให้ทีมของคุณและอีกทีมหนึ่งโจมตีใส่บอสเกือบพร้อมกัน',
    choices: [
      {
        id: 'c1',
        text: 'เสนอให้ตรวจสอบสัดส่วนดาเมจจากเครื่องบันทึกมานาแล้วแบ่งรายได้ตามจริง',
        outcomeText: 'ข้อมูลยืนยันว่าทีมของคุณทำดาเมจไปถึง 70% อีกฝ่ายจึงยอมรับส่วนแบ่งโดยดุษณี',
        statChanges: { int: 5, money: 320, fame: 6, karma: 5 }
      },
      {
        id: 'c2',
        text: 'แผ่ออร่าพลังข่มขวัญจนอีกทีมไม่กล้าตุกติกและยอมถอยไปเอง',
        outcomeText: 'คุณยึดแกนเวทบอสมาได้ทั้งหมดด้วยบารมีที่เหนือกว่า',
        statChanges: { str: 5, money: 440, fame: 7, karma: -3 }
      }
    ]
  },
  {
    id: 'p7_hnt_032',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การตรวจพบมอนสเตอร์ลักลอบนำเข้าในท่าเรือคอนเทนเนอร์',
    world: 'hunter',
    category: 'military',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 3,
    minAge: 20,
    maxAge: 58,
    description: 'แก๊งอาชญากรข้ามชาติลักลอบขนไข่มอนสเตอร์อันตรายใส่ตู้คอนเทนเนอร์มาขึ้นฝั่งเพื่อขายในตลาดมืด ตำรวจฮันเตอร์ขอความร่วมมือจากคุณในการบุกจับ',
    choices: [
      {
        id: 'c1',
        text: 'ร่วมบุกจู่โจมท่าเรือยามวิกาลและสกัดกั้นฮันเตอร์นอกกฎหมายที่คุ้มกันตู้สินค้า',
        outcomeText: 'คุณรวบตัวหัวหน้าแก๊งและยึดไข่มอนสเตอร์ไว้ได้ก่อนที่มันจะฟักตัวกลางเมือง',
        statChanges: { str: 7, mana: 5, fame: 12, karma: 14, money: 360 }
      },
      {
        id: 'c2',
        text: 'แทรกซึมแกะรอยเส้นทางการเงินของแก๊งลักลอบค้ามอนสเตอร์เพื่อทลายทั้งขบวนการ',
        outcomeText: 'ข้อมูลของคุณนำไปสู่การจับกุมนายทุนใหญ่และคุณได้รับส่วนแบ่งสินบนนำจับก้อนโต',
        statChanges: { int: 8, money: 450, fame: 10, karma: 10 }
      }
    ]
  },

  // ============================================================================
  // 4. PORTERS, LOGISTICS, GATE RESEARCH & HUNTER BUSINESS (18–55 YEARS) — 10 EVENTS
  // ============================================================================
  {
    id: 'p7_hnt_033',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การบริหารทีมลูกหาบ (Porter Crew) และเก็บกู้ทรัพยากรดันเจี้ยน',
    world: 'hunter',
    category: 'career',
    rarity: 'common',
    weight: 15,
    intensityLevel: 2,
    minAge: 18,
    maxAge: 55,
    description: 'หลังจากทีมจู่โจมเคลียร์มอนสเตอร์แนวหน้าแล้ว งานที่ทำกำไรจริงๆ คือการบริหารทีมลูกหาบและเครื่องจักรเข้าสกัดแร่มานาให้ทันก่อนเกตจะปิดตัวใน 12 ชั่วโมง',
    choices: [
      {
        id: 'c1',
        text: 'วางแผนแบ่งโซนขุดเจาะด้วยโดรนสแกนความหนาแน่นแร่',
        outcomeText: 'ทีมของคุณสกัดแร่เกรด A ได้มากกว่าค่าเฉลี่ยถึง 40% ในเวลาเพียงครึ่งวัน',
        statChanges: { int: 6, money: 380, fame: 5 }
      },
      {
        id: 'c2',
        text: 'ลงมือช่วยลูกทีมขุดและขนย้ายก้อนแร่ยักษ์ด้วยตนเองพร้อมจ่ายโบนัสให้ลูกหาบทุกคน',
        outcomeText: 'ลูกทีมทำงานถวายหัวด้วยความประทับใจในตัวหัวหน้าอย่างคุณ',
        statChanges: { str: 5, money: 300, karma: 10, fame: 8, mood: 6 }
      }
    ]
  },
  {
    id: 'p7_hnt_034',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การร่วมทดลองเซรุ่มต้านพิษมอนสเตอร์กับสถาบันวิจัย',
    world: 'hunter',
    category: 'health',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 2,
    minAge: 19,
    maxAge: 55,
    description: 'ศูนย์วิจัยชีวภาพฮันเตอร์กำลังพัฒนาเซรุ่มต้านพิษแมงป่องมิติและต้องการข้อมูลการตอบสนองของเซลล์มานาจากผู้มีประสบการณ์ลงเกต',
    choices: [
      {
        id: 'c1',
        text: 'เข้าร่วมทดสอบและช่วยนักวิจัยปรับสูตรให้ดูดซึมเข้ากับมานาได้เร็วขึ้น',
        outcomeText: 'เซรุ่มรุ่นใหม่ประสบความสำเร็จ คุณได้รับภูมิคุ้มกันพิษและค่าตอบแทนการวิจัย',
        statChanges: { hp: 12, int: 5, money: 260, karma: 6 }
      },
      {
        id: 'c2',
        text: 'รับจ้างเข้าไปเก็บต่อมพิษสดจากแมงป่องมิติในเกตมาส่งให้ห้องแล็บ',
        outcomeText: 'วัตถุดิบสดใหม่ที่คุณนำมาส่งได้รับค่าตอบแทนระดับพรีเมียม',
        statChanges: { str: 5, money: 350, fame: 5 }
      }
    ]
  },
  {
    id: 'p7_hnt_035',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การเปิดบริษัทตัวแทนจัดการทรัพย์สินและประกันภัยฮันเตอร์',
    world: 'hunter',
    category: 'wealth',
    rarity: 'uncommon',
    weight: 14,
    intensityLevel: 2,
    minAge: 22,
    maxAge: 60,
    description: 'คุณเล็งเห็นว่าฮันเตอร์จำนวนมากมีรายได้สูงแต่ขาดการวางแผนการเงินและสวัสดิการยามบาดเจ็บ จึงเป็นโอกาสทางธุรกิจยุคใหม่',
    choices: [
      {
        id: 'c1',
        text: 'ลงทุนเปิดบริษัทที่ปรึกษาการเงินและกองทุนสำรองเลี้ยงชีพสำหรับฮันเตอร์ (-200 เงิน)',
        costMoney: 200,
        outcomeText: 'ฮันเตอร์น้อยใหญ่แห่มาใช้บริการของคุณ สร้างรายได้ค่าธรรมเนียมต่อเนื่องมหาศาล',
        statChanges: { money: 540, int: 7, fame: 8 }
      },
      {
        id: 'c2',
        text: 'เปิดคลินิกเวชศาสตร์ฟื้นฟูและสปาคลายเครียดสำหรับทีมเรด (-180 เงิน)',
        costMoney: 180,
        outcomeText: 'คลินิกของคุณกลายเป็นจุดพักผ่อนยอดฮิตของวงการฮันเตอร์',
        statChanges: { money: 460, karma: 10, mood: 8, fame: 8 }
      }
    ]
  },
  {
    id: 'p7_hnt_036',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'ปรากฏการณ์คลื่นมานารบกวนระบบอิเล็กทรอนิกส์ทั่วเมือง',
    world: 'hunter',
    category: 'world',
    rarity: 'common',
    weight: 15,
    intensityLevel: 2,
    minAge: 18,
    maxAge: 60,
    description: 'พายุคลื่นมานาจากเกตบนชั้นบรรยากาศทำให้สัญญาณอินเทอร์เน็ตและระบบจราจรในเมืองขัดข้องชั่วคราว',
    choices: [
      {
        id: 'c1',
        text: 'อาสาช่วยหน่วยเทศกิจและสมาคมติดตั้งเสาดูดซับคลื่นรบกวนตามจุดสำคัญ',
        outcomeText: 'ระบบสื่อสารของเมืองกลับมาทำงานได้เร็วขึ้น คุณได้รับค่าตอบแทนและคำชมเชย',
        statChanges: { mana: 5, money: 200, karma: 8, fame: 6 }
      },
      {
        id: 'c2',
        text: 'ใช้จังหวะที่คลื่นมานาในอากาศหนาแน่นผิดปกตินั่งสมาธิดูดซับพลังงานบนดาดฟ้า',
        outcomeText: 'คุณซึมซับคลื่นมานาธรรมชาติที่เข้มข้นจนระดับพลังงานในตัวเพิ่มขึ้น',
        statChanges: { mana: 9, int: 3, stress: -6 }
      }
    ]
  },
  {
    id: 'p7_hnt_037',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การประมูลแกนเวทจักรพรรดิเพลิงที่ศูนย์ประชุมแห่งชาติ',
    world: 'hunter',
    category: 'wealth',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 3,
    minAge: 22,
    maxAge: 60,
    description: 'งานประมูลประจำปีของวงการฮันเตอร์นำ "แกนเวทจักรพรรดิเพลิง" ออกมาประมูล ซึ่งสามารถใช้ดูดซับเพิ่มพลังหรือนำไปผลิตเครื่องปฏิกรณ์มานาได้',
    choices: [
      {
        id: 'c1',
        text: 'สู้ราคาประมูลนำแกนเวทมาดูดซับเข้าสู่แกนพลังของตนเอง (-300 เงิน)',
        costMoney: 300,
        outcomeText: 'พลังงานเพลิงบริสุทธิ์หลอมรวมเข้ากับร่างกาย ยกระดับพลังเวทและพละกำลังอย่างมหาศาล!',
        statChanges: { mana: 14, str: 8, fame: 8 }
      },
      {
        id: 'c2',
        text: 'นำคอลเลกชันวัตถุดิบหายากของคุณออกประมูลขายให้นายทุนต่างชาติในงานเดียวกัน',
        outcomeText: 'นายทุนต่างชาติทุ่มเงินซื้อวัตถุดิบของคุณในราคาสูงเป็นประวัติการณ์!',
        statChanges: { money: 720, int: 5, fame: 10 }
      }
    ]
  },
  {
    id: 'p7_hnt_038',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'ภัตตาคารวัตถุดิบมอนสเตอร์ระดับมิชลิน',
    world: 'hunter',
    category: 'social',
    rarity: 'common',
    weight: 15,
    intensityLevel: 1,
    minAge: 20,
    maxAge: 65,
    description: 'เชฟชื่อดังเปิดภัตตาคารที่นำเนื้อวัวเกราะมอนสเตอร์และเห็ดเรืองแสงจากดันเจี้ยนมาปรุงเป็นสเต๊กชั้นเลิศที่ช่วยฟื้นฟูร่างกาย',
    choices: [
      {
        id: 'c1',
        text: 'จองโต๊ะดินเนอร์ฟื้นฟูพลังหลังจบงานเรดหนัก (-80 เงิน)',
        costMoney: 80,
        outcomeText: 'เนื้อสเต๊กอัดแน่นด้วยโปรตีนมานา ช่วยฟื้นฟูพลังชีวิตและคลายความเครียดเป็นปลิดทิ้ง',
        statChanges: { hp: 16, str: 4, mood: 12, stress: -15 }
      },
      {
        id: 'c2',
        text: 'ทำสัญญาส่งวัตถุดิบเนื้อและเห็ดดันเจี้ยนสดใหม่ให้ภัตตาคารเป็นประจำ',
        outcomeText: 'คุณได้ช่องทางระบายวัตถุดิบจากเกตที่ได้ราคางามและมั่นคง',
        statChanges: { money: 290, int: 4, mood: 6 }
      }
    ]
  },
  {
    id: 'p7_hnt_039',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การฝึกบินและต่อสู้กลางอากาศด้วยอุปกรณ์เจ็ตแพ็กมานา',
    world: 'hunter',
    category: 'military',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 2,
    minAge: 19,
    maxAge: 52,
    description: 'เพื่อรับมือเกตที่เปิดกลางอากาศและมอนสเตอร์มีปีก สมาคมเปิดหลักสูตรการรบสามมิติด้วยอุปกรณ์ขับเคลื่อนมานา',
    choices: [
      {
        id: 'c1',
        text: 'ฝึกการพุ่งโฉบฟันกลางเวหาด้วยความเร็วเหนือเสียง',
        outcomeText: 'คุณเชี่ยวชาญการต่อสู้กลางอากาศ พร้อมรับมือมอนสเตอร์บินได้ทุกชนิด',
        statChanges: { str: 7, mana: 5, fame: 6 }
      },
      {
        id: 'c2',
        text: 'ฝึกการยิงสกัดและควบคุมโดรนบาเรียป้องกันภัยทางอากาศ',
        outcomeText: 'ทักษะการควบคุมพื้นที่ทางอากาศของคุณได้รับการรับรองในระดับแนวหน้า',
        statChanges: { int: 7, mana: 6, fame: 6 }
      }
    ]
  },
  {
    id: 'p7_hnt_040',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การเจรจาต่อรองสัญญาลิขสิทธิ์สตรีมสดการลงดันเจี้ยน',
    world: 'hunter',
    category: 'wealth',
    rarity: 'common',
    weight: 14,
    intensityLevel: 2,
    minAge: 18,
    maxAge: 48,
    description: 'แพลตฟอร์มสตรีมมิงยักษ์ใหญ่เสนอติดตั้งโดรนจิ๋วติดตามตัวคุณเพื่อถ่ายทอดสดการเคลียร์เกตให้ผู้ชมทั่วโลกได้ดูแบบเรียลไทม์',
    choices: [
      {
        id: 'c1',
        text: 'ตกลงเซ็นสัญญาและโชว์ลีลาการต่อสู้สุดเร้าใจเรียกยอดโดเนท',
        outcomeText: 'ช่องสตรีมของคุณมียอดผู้ชมถล่มทลาย สร้างรายได้จากโฆษณาและโดเนทก้อนโต',
        statChanges: { money: 420, fame: 14, mood: 8 }
      },
      {
        id: 'c2',
        text: 'อนุญาตให้ถ่ายทำเฉพาะสารคดีสอนเทคนิคการเอาตัวรอดเพื่อไม่ให้เสียสมาธิขณะรบ',
        outcomeText: 'สารคดีของคุณกลายเป็นสื่อการสอนมาตรฐานที่สมาคมซื้อลิขสิทธิ์ไปเผยแพร่',
        statChanges: { money: 280, int: 5, fame: 10, karma: 8 }
      }
    ]
  },
  {
    id: 'p7_hnt_041',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การค้นพบพืชสมุนไพรกลายพันธุ์ในเกตเขตร้อน',
    world: 'hunter',
    category: 'gate',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 2,
    minAge: 18,
    maxAge: 60,
    description: 'ในเกตป่าเขตร้อน คุณพบแปลงสมุนไพรที่ดูดซับมานาจนออกผลสีทองอร่าม ซึ่งบริษัทยากำลังตามหาตัวอยู่',
    choices: [
      {
        id: 'c1',
        text: 'เก็บเกี่ยวผลสีทองพร้อมขุดเหง้ากลับมาเพาะพันธุ์ต่อในเรือนกระจกควบคุมมานา',
        outcomeText: 'คุณเพาะพันธุ์สมุนไพรมานาสำเร็จ สร้างแหล่งวัตถุดิบยาชั้นเลิศระยะยาว',
        statChanges: { int: 7, money: 400, hp: 8 }
      },
      {
        id: 'c2',
        text: 'รับประทานผลสดเพื่อดูดซับพลังงานบริสุทธิ์เข้าสู่ร่างกายทันที',
        outcomeText: 'พลังชีวิตและมานาในร่างฟื้นฟูและขยายตัวขึ้นอย่างรวดเร็ว',
        statChanges: { hp: 16, mana: 10, str: 4 }
      }
    ]
  },
  {
    id: 'p7_hnt_042',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การคุ้มกันขบวนรถไฟความเร็วสูงขนส่งแกนเวทระดับ S',
    world: 'hunter',
    category: 'military',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 3,
    minAge: 20,
    maxAge: 55,
    description: 'รัฐบาลว่าจ้างฮันเตอร์ฝีมือดีขึ้นคุ้มกันรถไฟความเร็วสูงที่บรรทุกแกนเวทระดับ S ข้ามจังหวัด ท่ามกลางข่าวกรองว่าจะมีการดักปล้น',
    choices: [
      {
        id: 'c1',
        text: 'ประจำการบนหลังคาขบวนรถไฟและซัดกลุ่มโจรฮันเตอร์ที่โรยตัวลงมาจากเฮลิคอปเตอร์',
        outcomeText: 'การต่อสู้บนรถไฟความเร็วสูงจบลงด้วยชัยชนะของคุณ ขบวนสินค้าถึงที่หมายปลอดภัย 100%',
        statChanges: { str: 8, mana: 6, money: 420, fame: 12, hp: -6 }
      },
      {
        id: 'c2',
        text: 'วางแผนสับเปลี่ยนตู้คอนเทนเนอร์ล่อกลุ่มโจรเข้าสู่กับดักของหน่วยรบพิเศษ',
        outcomeText: 'กลุ่มโจรติดกับดักยกแก๊งโดยที่ขบวนรถไฟจริงแล่นถึงจุดหมายอย่างราบรื่น',
        statChanges: { int: 9, money: 390, fame: 11 }
      }
    ]
  },

  // ============================================================================
  // 5. INJURIES/REHAB, RIVALS, GUILD POLITICS & NPC-INITIATED (20–60 YEARS) — 10 EVENTS
  // ============================================================================
  {
    id: 'p7_hnt_043',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การฟื้นฟูอาการบาดเจ็บเส้นประสาทมานาหลังศึกหนัก (Failure & Recovery)',
    world: 'hunter',
    category: 'health',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 3,
    minAge: 20,
    maxAge: 58,
    description: 'จากการฝืนใช้สกิลเกินพิกัดในเรดล่าสุด แขนของคุณเกิดอาการชามานาจนออกอาวุธได้ช้าลง แพทย์เตือนว่าต้องพักฟื้นและปรับเทคนิคใหม่',
    choices: [
      {
        id: 'c1',
        text: 'เข้าคอร์สกายภาพบำบัดด้วยคลื่นแสงมานาและฝึกใช้อาวุธด้วยมืออีกข้างควบคู่กัน (-110 เงิน)',
        costMoney: 110,
        outcomeText: 'ไม่เพียงแขนเดิมจะหายดี แต่คุณยังสามารถใช้อาวุธได้คล่องแคล่วทั้งสองมือ!',
        statChanges: { hp: 16, str: 7, int: 5, stress: -12 },
        addFlags: ['p7_hnt_ambidextrous_recovery']
      },
      {
        id: 'c2',
        text: 'เปลี่ยนวิกฤตเป็นโอกาส หันมาฝึกการควบคุมมานาระยะไกลและวางแผนยุทธวิธี',
        outcomeText: 'คุณพัฒนาสไตล์การต่อสู้ใหม่ที่สุขุมและอันตรายกว่าเดิมโดยไม่ต้องพึ่งแรงแขนอย่างเดียว',
        statChanges: { mana: 9, int: 7, hp: 10, stress: -10 }
      }
    ]
  },
  {
    id: 'p7_hnt_044',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การกอบกู้ชื่อเสียงหลังเรดล้มเหลวและถูกโซเชียลโจมตี (Failure & Recovery)',
    world: 'hunter',
    category: 'social',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 3,
    minAge: 20,
    maxAge: 55,
    description: 'คลิปตัดต่อจังหวะที่ทีมของคุณต้องถอยร่นจากเกตถูกปล่อยในโลกออนไลน์จนเกิดกระแสดราม่าวิพากษ์วิจารณ์อย่างหนัก',
    choices: [
      {
        id: 'c1',
        text: 'ไม่ออกไปโต้เถียงรายวัน แต่ลุยเดี่ยวเคลียร์เกตระดับสูงแบบถ่ายทอดสดเต็มรูปแบบให้ดูเป็นขวัญตา',
        outcomeText: 'ผลงานการรบจริงอันไร้ที่ติสยบทุกคอมเมนต์ดราม่าจนชาวเน็ตกลับมาซูฮก!',
        statChanges: { str: 7, mana: 6, fame: 15, mood: 10, stress: -12 }
      },
      {
        id: 'c2',
        text: 'เปิดเผยข้อมูลกล่องดำของสมาคมที่พิสูจน์ว่าการถอยทัพวันนั้นช่วยชีวิตพลเรือนไว้ได้',
        outcomeText: 'ความจริงปรากฏชัด สื่อหลักออกมาร่วมขอโทษและยกย่องการตัดสินใจของคุณ',
        statChanges: { int: 7, fame: 13, karma: 10, stress: -14 }
      }
    ]
  },
  {
    id: 'p7_hnt_045',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'ลูกทีมรุ่นน้องโทรมาขอความช่วยเหลือกลางดึก (NPC-Initiated)',
    world: 'hunter',
    category: 'social',
    rarity: 'common',
    weight: 15,
    intensityLevel: 3,
    minAge: 22,
    maxAge: 60,
    description: 'ฮันเตอร์รุ่นน้องในสังกัดของคุณโทรมาด้วยเสียงสั่นเครือ เขาถูกแก๊งปล่อยกู้นอกระบบของกิลด์มืดข่มขู่จะยึดใบอนุญาตฮันเตอร์เพราะหนี้ค่ารักษาแม่',
    choices: [
      {
        id: 'c1',
        text: 'เดินทางไปเคลียร์หนี้ให้และเจรจาตัดดอกเบี้ยที่ไม่เป็นธรรมด้วยบารมีของคุณ (-140 เงิน)',
        costMoney: 140,
        outcomeText: 'แก๊งกิลด์มืดเกรงใจชื่อเสียงของคุณจึงยอมยกเลิกสัญญาขูดรีด รุ่นน้องซาบซึ้งใจและภักดีต่อคุณสุดชีวิต',
        statChanges: { karma: 15, fame: 10, mood: 10 }
      },
      {
        id: 'c2',
        text: 'รวบรวมหลักฐานการข่มขู่ส่งให้หน่วยตรวจสอบสมาคมบุกทลายแก๊งเงินกู้เถื่อน',
        outcomeText: 'เครือข่ายขูดรีดฮันเตอร์หน้าใหม่ถูกกวาดล้าง และรุ่นน้องของคุณได้รับความคุ้มครอง',
        statChanges: { int: 7, karma: 12, fame: 11 }
      }
    ]
  },
  {
    id: 'p7_hnt_046',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'กิลด์ต่างชาติยื่นข้อเสนอซื้อตัวด้วยค่าเหนื่อยระดับซูเปอร์สตาร์ (NPC-Initiated)',
    world: 'hunter',
    category: 'guild',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 3,
    minAge: 22,
    maxAge: 52,
    description: 'ตัวแทนจากเมกะกิลด์ต่างประเทศบินตรงมาพบคุณ พร้อมยื่นสัญญามูลค่ามหาศาลแลกกับการที่คุณย้ายไปประจำการที่ต่างประเทศ',
    choices: [
      {
        id: 'c1',
        text: 'ปฏิเสธการย้ายประเทศ แต่รับเป็นฮันเตอร์รับเชิญเฉพาะกิจในเรดระดับนานาชาติ',
        outcomeText: 'คุณได้ทั้งค่าตัวระดับอินเตอร์เป็นเงินดอลลาร์และยังคงเป็นฮีโร่ของบ้านเกิด!',
        statChanges: { money: 650, fame: 16, mood: 10 }
      },
      {
        id: 'c2',
        text: 'นำข้อเสนอนี้ไปต่อรองกับสมาคมและกิลด์ในประเทศเพื่อขอเพิ่มงบประมาณและสวัสดิการทีม',
        outcomeText: 'สมาคมรีบอนุมัติงบประมาณพิเศษและสิทธิประโยชน์ระดับสูงสุดเพื่อรั้งตัวคุณไว้',
        statChanges: { money: 520, int: 6, fame: 14, karma: 6 }
      }
    ]
  },
  {
    id: 'p7_hnt_047',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การประท้วงของกลุ่มพลเรือนผู้ได้รับผลกระทบจากเขตเกต',
    world: 'hunter',
    category: 'politics',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 3,
    minAge: 22,
    maxAge: 62,
    description: 'ชาวบ้านที่บ้านเรือนเสียหายจากการปะทะรอบเกตรวมตัวประท้วงหน้าสมาคมฮันเตอร์ เรียกร้องค่าเยียวยาที่เป็นธรรมและรวดเร็วขึ้น',
    choices: [
      {
        id: 'c1',
        text: 'ออกมารับฟังตัวแทนชาวบ้านและบริจาคส่วนแบ่งแกนเวทตั้งกองทุนซ่อมแซมบ้านเรือนด่วน (-150 เงิน)',
        costMoney: 150,
        outcomeText: 'ความจริงใจของคุณช่วยคลี่คลายความตึงเครียดและจุดประกายให้กิลด์อื่นร่วมบริจาคตาม',
        statChanges: { karma: 18, fame: 15, mood: 10 }
      },
      {
        id: 'c2',
        text: 'ผลักดันร่างระเบียบให้หักภาษีสัมปทานเกตของเมกะกิลด์ 5% เข้ากองทุนเยียวยาพลเรือนอัตโนมัติ',
        outcomeText: 'ข้อเสนอเชิงโครงสร้างของคุณผ่านสภาสมาคม แก้ปัญหาความเดือดร้อนของประชาชนได้อย่างยั่งยืน',
        statChanges: { int: 9, karma: 16, fame: 14 }
      }
    ]
  },
  {
    id: 'p7_hnt_048',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'ศึกชิงตำแหน่งในคณะกรรมการบริหารสมาคมฮันเตอร์',
    world: 'hunter',
    category: 'politics',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 3,
    minAge: 26,
    maxAge: 65,
    description: 'เก้าอี้กรรมการบริหารสมาคมฮันเตอร์ว่างลงหนึ่งตำแหน่ง มีการแข่งขันระหว่างตัวแทนกลุ่มทุนกิลด์ใหญ่กับตัวแทนฮันเตอร์สายปฏิบัติการจริง',
    choices: [
      {
        id: 'c1',
        text: 'ลงสมัครหรือหนุนตัวแทนสายปฏิบัติการจริงเพื่อปกป้องสิทธิ์ของคนหน้างาน',
        outcomeText: 'คะแนนโหวตจากฮันเตอร์ภาคสนามท่วมท้น ส่งให้ฝ่ายปฏิบัติการชนะการเลือกตั้ง',
        statChanges: { fame: 14, karma: 10, str: 4 }
      },
      {
        id: 'c2',
        text: 'ทำหน้าที่เป็นตัวกลางประสานผลประโยชน์แลกกับงบสนับสนุนทีมวิจัยและยุทโธปกรณ์',
        outcomeText: 'คุณได้งบประมาณจัดหาอุปกรณ์ระดับสูงมาเสริมความแข็งแกร่งให้หน่วยงานของคุณ',
        statChanges: { int: 7, money: 420, fame: 10 }
      }
    ]
  },
  {
    id: 'p7_hnt_049',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'มอนสเตอร์ทะเลลึกบุกแท่นขุดเจาะพลังงานนอกชายฝั่ง',
    world: 'hunter',
    category: 'gate',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 4,
    minAge: 20,
    maxAge: 58,
    description: 'เกตใต้ทะเลเปิดออกใกล้แท่นขุดเจาะกลางอ่าว อสูรหมึกยักษ์คราเคนกำลังรัดโครงสร้างแท่นขุดเจาะที่มีคนงานกว่าสองร้อยชีวิตติดอยู่',
    choices: [
      {
        id: 'c1',
        text: 'กระโดดจากเฮลิคอปเตอร์ลงสู่ดาดฟ้าแท่นขุดเจาะและฟาดฟันหนวดคราเคนกลางพายุฝน!',
        outcomeText: 'คุณสังหารคราเคนยักษ์ลงได้ท่ามกลางคลื่นลมแรง ช่วยชีวิตคนงานทั้งหมดและได้แกนเวทสมุทร!',
        statChanges: { str: 10, mana: 9, fame: 18, money: 550, karma: 14, hp: -12 }
      },
      {
        id: 'c2',
        text: 'ใช้อาวุธคลื่นไฟฟ้ามานาช็อตผ่านผิวน้ำรอบแท่นขุดเจาะเพื่อสยบคราเคนและอพยพคนงาน',
        outcomeText: 'กลยุทธ์ไฟฟ้ามานาได้ผลชะงัด คราเคนถูกสยบโดยโครงสร้างแท่นขุดเจาะไม่เสียหายเลย',
        statChanges: { int: 9, mana: 10, money: 520, fame: 16, karma: 14 }
      }
    ]
  },
  {
    id: 'p7_hnt_050',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การซื้อเพนต์เฮาส์นิรภัยและห้องฝึกซ้อมส่วนตัวใจกลางมหานคร',
    world: 'hunter',
    category: 'wealth',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 2,
    minAge: 24,
    maxAge: 65,
    maxTriggersPerLife: 1,
    description: 'ด้วยรายได้จากวงการฮันเตอร์ คุณสามารถซื้อเพนต์เฮาส์ระดับไฮเอนด์ที่ติดตั้งผนังกันคลื่นมานาและห้องจำลองการรบส่วนตัวได้',
    choices: [
      {
        id: 'c1',
        text: 'ซื้อเพนต์เฮาส์พร้อมติดตั้งห้องแคปซูลฟื้นฟูและยิมมานาส่วนตัว (-350 เงิน)',
        costMoney: 350,
        outcomeText: 'ที่พักระดับเฟิร์สคลาสช่วยให้การฝึกฝนและการพักผ่อนของคุณมีประสิทธิภาพสูงสุด',
        statChanges: { str: 8, mana: 8, hp: 12, mood: 14, fame: 10 },
        addFlags: ['p7_hnt_bought_penthouse']
      },
      {
        id: 'c2',
        text: 'ลงทุนซื้ออาคารพาณิชย์เปิดเป็นสำนักงานและศูนย์บัญชาการทีมเรดของตนเอง (-350 เงิน)',
        costMoney: 350,
        outcomeText: 'สำนักงานของคุณสร้างรายได้จากค่าเช่าและการบริหารงานเรดอย่างมั่นคง',
        statChanges: { int: 8, fame: 12, mood: 12, money: 150 },
        addFlags: ['p7_hnt_bought_raid_hq']
      }
    ]
  },
  {
    id: 'p7_hnt_051',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การฝึกสอนฮันเตอร์หน้าใหม่ในฐานะครูฝึกพิเศษ (NPC-Initiated)',
    world: 'hunter',
    category: 'mentor',
    rarity: 'common',
    weight: 15,
    intensityLevel: 2,
    minAge: 28,
    maxAge: 70,
    description: 'ศูนย์ฝึกอบรมของสมาคมเชิญคุณไปเป็นครูฝึกพิเศษคุมการลงเกตจริงครั้งแรกของฮันเตอร์ที่เพิ่งได้รับใบอนุญาตในเดือนนี้',
    choices: [
      {
        id: 'c1',
        text: 'เคี่ยวกรำวินัยการระวังภัยและการรักษาขบวนรบอย่างเข้มงวด',
        outcomeText: 'รุ่นน้องทุกคนผ่านเกตแรกได้อย่างปลอดภัยและยกย่องคุณเป็นอาจารย์ต้นแบบ',
        statChanges: { fame: 10, karma: 12, str: 3, mood: 8 }
      },
      {
        id: 'c2',
        text: 'คัดเลือกดาวรุ่งแววดีจากรุ่นนี้เข้ามาเสริมทัพในทีมของคุณ',
        outcomeText: 'คุณได้สมาชิกใหม่ไฟแรงมาช่วยเพิ่มประสิทธิภาพและรายได้ในการลงเรด',
        statChanges: { money: 280, int: 5, fame: 8 }
      }
    ]
  },
  {
    id: 'p7_hnt_052',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'คดีอาชญากรรมไซเบอร์เจาะระบบฐานข้อมูลเกตของสมาคม',
    world: 'hunter',
    category: 'politics',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 3,
    minAge: 20,
    maxAge: 62,
    description: 'แฮกเกอร์นิรนามเจาะระบบสมาคมฮันเตอร์เพื่อขโมยพิกัดเกตที่ยังไม่ประกาศต่อสาธารณะไปขายให้กลุ่มขุดแร่เถื่อน',
    choices: [
      {
        id: 'c1',
        text: 'วางข้อมูลพิกัดเกตลวงเพื่อล่อกลุ่มขุดแร่เถื่อนและแฮกเกอร์ออกมาจับกุมคาหนังคาเขา',
        outcomeText: 'แผนซ้อนแผนของคุณทำให้จับกุมเครือข่ายแฮกเกอร์ได้ยกแก๊ง พร้อมรับเงินรางวัลจากสมาคม',
        statChanges: { int: 9, money: 380, fame: 12, karma: 10 }
      },
      {
        id: 'c2',
        text: 'นำทีมบุกไปยังพิกัดเกตที่รั่วไหลทันทีเพื่อเคลียร์เกตตัดหน้ากลุ่มลักลอบขุดแร่',
        outcomeText: 'คุณกวาดทั้งแร่ในเกตและรวบตัวพวกขุดแร่เถื่อนส่งตำรวจได้ในคราวเดียว',
        statChanges: { str: 7, money: 440, fame: 11 }
      }
    ]
  },

  // ============================================================================
  // 6. RARE DISCOVERIES & VETERAN / RETIRED HUNTER LIFE (50–90+ YEARS) — 10 EVENTS
  // ============================================================================
  {
    id: 'p7_hnt_053',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'เกตมิติเวลาโบราณและคลังศาสตราวุธแห่งผู้สร้าง (Rare Event)',
    world: 'hunter',
    category: 'gate',
    rarity: 'legendary',
    weight: 4,
    intensityLevel: 5,
    isRareEvent: true,
    minAge: 18,
    maxAge: 70,
    maxTriggersPerLife: 1,
    description: 'โอกาสหนึ่งในล้าน! เกตสีแพลตตินัมขนาดเล็กปรากฏขึ้นต่อหน้าคุณเพียงลำพัง ภายในไม่มีมอนสเตอร์แต่เป็นคลังแสงของผู้พิทักษ์มิติยุคบรรพกาล',
    choices: [
      {
        id: 'c1',
        text: 'รับการสืบทอดศาสตราวุธมิติระดับ EX และดูดซับแกนพลังงานต้นกำเนิด',
        outcomeText: 'ศาสตราวุธมิติหลอมรวมเข้ากับวิญญาณของคุณ พลังรบและมานาพุ่งทะยานสู่ระดับตำนาน!',
        statChanges: { str: 18, mana: 20, fame: 22, luck: 8, money: 800 },
        addFlags: ['p7_hnt_platinum_gate_weapon']
      },
      {
        id: 'c2',
        text: 'นำผลึกเทคโนโลยีมิติและพิมพ์เขียวเครื่องปฏิกรณ์มานากลับมาสู่โลกมนุษย์',
        outcomeText: 'วิทยาการจากเกตสีแพลตตินัมสร้างความมั่งคั่งและชื่อเสียงระดับโลกให้แก่คุณ!',
        statChanges: { int: 18, money: 1450, fame: 24, mana: 12 }
      }
    ]
  },
  {
    id: 'p7_hnt_054',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การค้นพบมอนสเตอร์มายา "จิ้งจอกเก้าหางดารา" (Rare Event)',
    world: 'hunter',
    category: 'awakening',
    rarity: 'legendary',
    weight: 4,
    intensityLevel: 5,
    isRareEvent: true,
    minAge: 20,
    maxAge: 75,
    maxTriggersPerLife: 1,
    description: 'ในส่วนลึกของเกตลึกลับ คุณได้พบกับสัตว์มายาระดับตำนานที่ไม่ได้มีความมุ่งร้ายต่อมนุษย์ มันจ้องมองดวงวิญญาณของคุณและยื่นข้อเสนอพันธสัญญา',
    choices: [
      {
        id: 'c1',
        text: 'ทำพันธสัญญาวิญญาณร่วมกัน กลายเป็นฮันเตอร์ผู้มีอสูรมายาระดับ S เคียงข้าง',
        outcomeText: 'พลังของจิ้งจอกเก้าหางดาราหลั่งไหลเข้าเกื้อหนุนคุณ มอบทั้งพลังเวท โชคชะตา และอายุขัย!',
        statChanges: { mana: 22, hp: 20, luck: 12, fame: 20, mood: 18 },
        addFlags: ['p7_hnt_star_fox_contract']
      },
      {
        id: 'c2',
        text: 'ช่วยเปิดทางมิติส่งมันกลับสู่ดวงดาวบ้านเกิดโดยไม่หวังผลตอบแทน',
        outcomeText: 'ก่อนจากไป สัตว์มายามอบมุกดาราบริสุทธิ์และพรแห่งความเจริญรุ่งเรืองชั่วชีวิตให้แก่คุณ',
        statChanges: { karma: 25, money: 1200, luck: 14, hp: 18, mood: 22 }
      }
    ]
  },
  {
    id: 'p7_hnt_055',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'ผู้บัญชาการอาวุโสแห่งศูนย์ควบคุมวิกฤตเกตแห่งชาติ (Late Life)',
    world: 'hunter',
    category: 'career',
    rarity: 'common',
    weight: 16,
    intensityLevel: 2,
    minAge: 50,
    maxAge: 90,
    description: 'เมื่อก้าวสู่วัยอาวุโส สมาคมฮันเตอร์เชิญคุณมานั่งแท่นที่ปรึกษาและผู้บัญชาการศูนย์ควบคุมยุทธศาสตร์ เพื่อใช้ประสบการณ์ชี้นำฮันเตอร์รุ่นหลัง',
    choices: [
      {
        id: 'c1',
        text: 'บัญชาการแผนป้องกันเมืองจากห้องควบคุมหลักและรับเงินประจำตำแหน่งระดับสูง',
        outcomeText: 'การตัดสินใจที่เฉียบขาดจากประสบการณ์นับสิบปีของคุณช่วยรักษาความสงบสุขของเมืองได้อย่างดีเยี่ยม',
        statChanges: { int: 6, money: 420, fame: 12, mood: 10 }
      },
      {
        id: 'c2',
        text: 'เปิดหลักสูตรบรรยายพิเศษถ่ายทอดประสบการณ์เอาชีวิตรอดให้ฮันเตอร์รุ่นหลาน',
        outcomeText: 'ห้องบรรยายของคุณแน่นขนัดทุกครั้ง ฮันเตอร์รุ่นใหม่ต่างให้ความเคารพคุณดั่งบรมครู',
        statChanges: { fame: 14, karma: 14, mood: 12, stress: -10 }
      }
    ]
  },
  {
    id: 'p7_hnt_056',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การตรวจสุขภาพและการปรับสมดุลแกนมานาวัยเกษียณ (Late Life)',
    world: 'hunter',
    category: 'health',
    rarity: 'common',
    weight: 15,
    intensityLevel: 1,
    minAge: 52,
    maxAge: 92,
    description: 'แพทย์เวชศาสตร์ฮันเตอร์แนะนำให้ผู้มีพลังในวัยอาวุโสปรับโหมดการไหลเวียนมานาจาก "โหมดจู่โจม" เป็น "โหมดหล่อเลี้ยงเซลล์และอายุขัย"',
    choices: [
      {
        id: 'c1',
        text: 'เดินมานาหล่อเลี้ยงอวัยวะภายในและกระดูกตามคำแนะนำของแพทย์',
        outcomeText: 'พลังงานมานาที่สั่งสมมาตลอดชีวิตช่วยชะลอความเสื่อมของร่างกาย ทำให้คุณแข็งแรงสดชื่น',
        statChanges: { hp: 18, stress: -14, mood: 10 }
      },
      {
        id: 'c2',
        text: 'เข้าคอร์สธาราบำบัดในสระน้ำแร่คริสตัลของสโมสรฮันเตอร์อาวุโส (-70 เงิน)',
        costMoney: 70,
        outcomeText: 'อาการปวดเมื่อยจากการรบในอดีตคลายตัวลง ได้พบปะพูดคุยกับเพื่อนร่วมรุ่นอย่างมีความสุข',
        statChanges: { hp: 14, mood: 14, stress: -15 }
      }
    ]
  },
  {
    id: 'p7_hnt_057',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การเขียนบันทึกความทรงจำ "จากวันแรกที่เกตเปิด" (Late Life)',
    world: 'hunter',
    category: 'social',
    rarity: 'uncommon',
    weight: 14,
    intensityLevel: 2,
    minAge: 55,
    maxAge: 95,
    maxTriggersPerLife: 1,
    description: 'สำนักพิมพ์ชั้นนำติดต่อขอตีพิมพ์อัตชีวประวัติของคุณ ซึ่งผ่านร้อนผ่านหนาวในโลกยุคฮันเตอร์มาอย่างโชกโชน',
    choices: [
      {
        id: 'c1',
        text: 'ตีพิมพ์เรื่องราวการต่อสู้และมิตรภาพในดันเจี้ยนเพื่อสร้างแรงบันดาลใจให้สังคม',
        outcomeText: 'หนังสือของคุณติดอันดับเบสต์เซลเลอร์ระดับประเทศ ทำรายได้ค่าลิขสิทธิ์และชื่อเสียงงดงาม',
        statChanges: { money: 480, fame: 18, mood: 14 }
      },
      {
        id: 'c2',
        text: 'ตีพิมพ์คู่มือวิเคราะห์มอนสเตอร์และวิธีรับมือวิกฤตเกตแจกจ่ายให้ห้องสมุดทั่วประเทศ',
        outcomeText: 'ผลงานของคุณกลายเป็นตำราอ้างอิงมาตรฐานที่ช่วยรักษาชีวิตผู้คนอีกมากมาย',
        statChanges: { karma: 20, fame: 16, int: 5, mood: 15 }
      }
    ]
  },
  {
    id: 'p7_hnt_058',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'ฮันเตอร์อาวุโสโชว์เก๋าหยุดมอนสเตอร์หลุดแนวป้องกัน (Late Life Action)',
    world: 'hunter',
    category: 'gate',
    rarity: 'rare',
    weight: 11,
    intensityLevel: 4,
    minAge: 58,
    maxAge: 88,
    description: 'ระหว่างที่คุณกำลังเดินเล่นในสวนสาธารณะ มอนสเตอร์หมาป่าเหล็กหลุดจากแนวปิดล้อมของฮันเตอร์วัยรุ่นที่กำลังลนลานพุ่งตรงมาทางรถเข็นเด็ก!',
    choices: [
      {
        id: 'c1',
        text: 'ก้าวไปยืนขวางและตวัดไม้เท้าเคลือบมานาฟาดมอนสเตอร์สลบในพริบตาเดียว!',
        outcomeText: 'คลิป "คุณปู่/คุณย่าฮันเตอร์วันพั้นช์" กลายเป็นไวรัลระดับประเทศ พิสูจน์ว่าเสือเฒ่ายังคงคมเขี้ยวเสมอ!',
        statChanges: { fame: 20, karma: 16, mood: 16, str: 4 }
      },
      {
        id: 'c2',
        text: 'แผ่จิตสังหารและแรงกดดันมานาสะกดให้มอนสเตอร์หยุดชะงักแล้วสั่งสอนจังหวะให้รุ่นน้องเข้าปิดฉาก',
        outcomeText: 'ฮันเตอร์วัยรุ่นก้มหัวขอบคุณในความเก๋าเกมของคุณอย่างสุดซึ้ง',
        statChanges: { mana: 6, int: 6, fame: 16, karma: 14, mood: 14 }
      }
    ]
  },
  {
    id: 'p7_hnt_059',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'งานเลี้ยงรุ่นสมาคมฮันเตอร์ยุคบุกเบิก (Late Life)',
    world: 'hunter',
    category: 'social',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 2,
    minAge: 60,
    maxAge: 95,
    description: 'สมาคมฮันเตอร์จัดงานกาลาดินเนอร์เชิดชูเกียรติฮันเตอร์และบุคลากรผู้ร่วมสร้างรากฐานความปลอดภัยให้แก่เมืองมาตั้งแต่ยุคแรก',
    choices: [
      {
        id: 'c1',
        text: 'ขึ้นเวทีรับโล่เกียรติคุณและร่วมชนแก้วรำลึกความหลังกับสหายร่วมรบที่ยังมีชีวิตอยู่',
        outcomeText: 'ค่ำคืนแห่งเกียรติยศและความทรงจำช่วยเติมเต็มพลังใจในวัยเกษียณอย่างยิ่งใหญ่',
        statChanges: { fame: 16, mood: 18, stress: -15 }
      },
      {
        id: 'c2',
        text: 'มอบอาวุธคู่กายที่ปลดระวางแล้วให้จัดแสดงในหอเกียรติยศของสมาคมพร้อมรับเงินบำเหน็จพิเศษ',
        outcomeText: 'อาวุธของคุณถูกจัดแสดงเป็นสมบัติระดับตำนาน พร้อมเงินบำเหน็จก้อนใหญ่เข้าบัญชี',
        statChanges: { money: 550, fame: 18, mood: 16 }
      }
    ]
  },
  {
    id: 'p7_hnt_060',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'เงินปันผลจากกองทุนเหมืองแร่มานาและสิทธิบัตร (Late Life)',
    world: 'hunter',
    category: 'wealth',
    rarity: 'common',
    weight: 15,
    intensityLevel: 2,
    minAge: 55,
    maxAge: 96,
    description: 'หุ้นสัมปทานพลังงานมานาและกองทุนฮันเตอร์ที่คุณเคยสะสมไว้ในวัยทำงานจ่ายผลตอบแทนก้อนใหญ่ประจำปี',
    choices: [
      {
        id: 'c1',
        text: 'นำเงินปันผลมาจัดทริปท่องเที่ยวพักผ่อนกับครอบครัวและปรับปรุงบ้านให้สะดวกสบาย',
        outcomeText: 'ครอบครัวมีความสุขพร้อมหน้าพร้อมตาในบั้นปลายชีวิตที่มั่งคั่ง',
        statChanges: { money: 380, mood: 16, stress: -14 }
      },
      {
        id: 'c2',
        text: 'แบ่งเงินปันผลครึ่งหนึ่งเข้ามูลนิธิช่วยเหลือลูกหลานของฮันเตอร์ที่เสียชีวิตในหน้าที่',
        outcomeText: 'ความเมตตาของคุณสร้างโอกาสทางการศึกษาให้เด็กๆ นับร้อยคน',
        statChanges: { money: 220, karma: 20, fame: 14, mood: 18 }
      }
    ]
  },
  {
    id: 'p7_hnt_061',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'การเยี่ยมเยียนจากอดีตผู้รอดชีวิตที่คุณเคยช่วยจากเกต (Late Life)',
    world: 'hunter',
    category: 'family',
    rarity: 'uncommon',
    weight: 13,
    intensityLevel: 2,
    minAge: 62,
    maxAge: 98,
    description: 'ชายหนุ่มหญิงสาวกลุ่มหนึ่งนำกระเช้าผลไม้และดอกไม้มาเยี่ยมคุณที่บ้าน พวกเขาคือเด็กๆ ที่เคยรอดชีวิตจากการปกป้องของคุณเมื่อหลายสิบปีก่อน',
    choices: [
      {
        id: 'c1',
        text: 'ต้อนรับอย่างอบอุ่นและฟังเรื่องราวชีวิตที่เติบโตอย่างงดงามของพวกเขา',
        outcomeText: 'การได้เห็นชีวิตที่คุณเคยปกป้องเติบโตเป็นกำลังสำคัญของสังคมทำให้หัวใจพองโต',
        statChanges: { mood: 20, stress: -18, karma: 12, hp: 8 }
      },
      {
        id: 'c2',
        text: 'มอบเข็มกลัดที่ระลึกและคำอวยพรให้พวกเขาส่งต่อความดีงามแก่สังคมต่อไป',
        outcomeText: 'สายใยแห่งความดีงามถูกส่งต่อไปยังคนรุ่นใหม่อย่างสมบูรณ์',
        statChanges: { karma: 16, fame: 12, mood: 18 }
      }
    ]
  },
  {
    id: 'p7_hnt_062',
    packId: 'phase7_batch8_hunter_standalone',
    title: 'ท้องฟ้ายามสนธยาของตำนานยุคเกต (Late Life)',
    world: 'hunter',
    category: 'awakening',
    rarity: 'uncommon',
    weight: 14,
    intensityLevel: 2,
    minAge: 68,
    maxAge: 99,
    maxTriggersPerLife: 1,
    description: 'คุณนั่งมองแสงไฟของมหานครยามค่ำคืนที่ปลอดภัยและสว่างไสว คลื่นมานาในร่างไหลเวียนอย่างสงบนิ่งดุจทะเลสาบไร้คลื่นลม',
    choices: [
      {
        id: 'c1',
        text: 'ทบทวนเส้นทางชีวิตในโลกฮันเตอร์ด้วยความอิ่มเอมใจและไร้สิ่งค้างคา',
        outcomeText: 'จิตวิญญาณของคุณสงบสุขและเปี่ยมด้วยเกียรติยศของชีวิตที่ได้สู้และปกป้องอย่างเต็มที่แล้ว',
        statChanges: { mood: 22, stress: -22, karma: 14, fame: 12 }
      },
      {
        id: 'c2',
        text: 'บันทึกเคล็ดลับการควบคุมจิตและมานาบทสุดท้ายทิ้งไว้เป็นมรดกแก่ลูกหลาน',
        outcomeText: 'มรดกทางปัญญาของคุณจะยังคงส่องสว่างนำทางคนรุ่นต่อไปอีกตราบนานเท่านาน',
        statChanges: { fame: 20, int: 6, mood: 18, karma: 12 }
      }
    ]
  }
];
