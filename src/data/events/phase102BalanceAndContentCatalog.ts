import { GameEventDefinition } from '../../types/game';

/**
 * PHASE 10.2 — CONTENT COVERAGE, CHILDHOOD, NON-COMBAT CAREERS & ENDGAME RETIREMENT CATALOG
 * Curated static events filling life-stage and playstyle coverage across:
 * - Early Childhood (Ages 3-5) & School Age (Ages 6-11) with zero pre-Age-12 power leaks
 * - Pre-First Gate Hunter World childhood
 * - Unawakened Hunter specialists & Civilian careers
 * - Common-blessing mastery, Artisan, Craftsman, Healer, Farmer, and Merchant paths
 * - Endgame (Ages 50-85): Mentoring, Founding Schools, Compiling Manuals, and Retirement
 */

export const PHASE102_COMMON_EVENTS: GameEventDefinition[] = [
  {
    id: 'p102_com_child3_wooden_blocks_curiosity',
    title: 'ของเล่นไม้และการสังเกตสิ่งรอบตัว',
    world: 'common',
    category: 'childhood',
    minAgeMonths: 36,
    maxAgeMonths: 71,
    weight: 18,
    cooldownMonths: 24,
    uniqueOncePerLife: true,
    packId: 'phase102_balance_content',
    tags: ['childhood', 'early_learning', 'family'],
    descriptionTemplate:
      'ในช่วงวัยเด็กเล็ก คุณใช้เวลาว่างในบ้านต่อชิ้นไม้และสังเกตสิ่งของเครื่องใช้ที่ผู้ปกครองนำมาวางไว้ ความอยากรู้อยากเห็นทำให้คุณเริ่มตั้งคำถามกับทุกสิ่งที่มองเห็น',
    requirements: {
      minAgeYears: 3,
      maxAgeYears: 5
    },
    choices: [
      {
        id: 'c1',
        text: 'พยายามเรียงชิ้นไม้เป็นรูปทรงต่างๆ ด้วยความตั้งใจ',
        difficulty: 10,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'ฝึกสมาธิและการสังเกตวัยเด็กเล็ก (INT +2, SENSE +1)',
        longTermPreview: 'วางรากฐานความช่างสังเกตสำหรับการเรียนรู้ในวัยเรียน',
        successOutcome: {
          statChanges: { int: 2, sense: 1, mood: 4 },
          setFlags: ['p102_early_curiosity_sparked'],
          narrativeText:
            'คุณต่อชิ้นไม้จนเป็นรูปทรงที่สมบูรณ์ ผู้ปกครองยิ้มด้วยความเอ็นดูและชมเชยความตั้งใจของคุณ'
        }
      },
      {
        id: 'c2',
        text: 'ชวนคนในบ้านมาเล่นทายสิ่งของและหัวเราะด้วยกัน',
        difficulty: 8,
        primaryStat: 'sense',
        shortTermPreview: 'เพิ่มความอบอุ่นในครอบครัวและอารมณ์ดี (MOOD +6, VIT +1)',
        longTermPreview: 'สร้างความทรงจำวัยเด็กที่อบอุ่นร่วมกับครอบครัว',
        successOutcome: {
          statChanges: { mood: 6, vit: 1, stress: -3 },
          npcEffects: {
            role: 'parent',
            affectionDelta: 5,
            trustDelta: 3,
            memoryNote: 'ใช้เวลาเล่นของเล่นวัยเด็กอย่างอบอุ่น'
          },
          narrativeText:
            'เสียงหัวเราะของคุณทำให้บรรยากาศในบ้านสดใสขึ้นมาก ทุกคนในครอบครัวต่างเอ็นดูความร่าเริงของคุณ'
        }
      }
    ]
  },
  {
    id: 'p102_com_child4_backyard_balance_play',
    title: 'การฝึกทรงตัวและวิ่งเล่นรอบบ้าน',
    world: 'common',
    category: 'childhood',
    minAgeMonths: 42,
    maxAgeMonths: 71,
    weight: 17,
    cooldownMonths: 24,
    uniqueOncePerLife: true,
    packId: 'phase102_balance_content',
    tags: ['childhood', 'physical_play'],
    descriptionTemplate:
      'คุณเริ่มวิ่งคล่องขึ้นและชอบออกไปสำรวจลานกว้างข้างบ้าน การปีนป่ายและฝึกทรงตัวบนขอนไม้เล็กๆ กลายเป็นกิจกรรมโปรดประจำวัน',
    requirements: {
      minAgeYears: 3,
      maxAgeYears: 5
    },
    choices: [
      {
        id: 'c1',
        text: 'ฝึกเดินทรงตัวทีละก้าวอย่างระมัดระวังจนสุดปลายทาง',
        difficulty: 10,
        primaryStat: 'agi',
        secondaryStat: 'vit',
        shortTermPreview: 'พัฒนากล้ามเนื้อและการทรงตัว (AGI +2, VIT +2)',
        longTermPreview: 'เสริมสร้างร่างกายวัยเด็กให้แข็งแรงและคล่องแคล่ว',
        successOutcome: {
          statChanges: { agi: 2, vit: 2, mood: 3 },
          narrativeText:
            'คุณทรงตัวเดินไปจนสุดทางได้โดยไม่ล้ม ร่างกายของคุณเริ่มคล่องแคล่วและแข็งแรงขึ้นตามวัย'
        }
      },
      {
        id: 'c2',
        text: 'ช่วยผู้ปกครองเก็บของใช้เล็กๆ น้อยๆ เข้าบ้าน',
        difficulty: 8,
        primaryStat: 'vit',
        shortTermPreview: 'ฝึกความรับผิดชอบเล็กๆ ในบ้าน (VIT +1, STR +1, MOOD +4)',
        longTermPreview: 'ผู้ปกครองภูมิใจในความมีน้ำใจของคุณ',
        successOutcome: {
          statChanges: { vit: 1, str: 1, mood: 4 },
          npcEffects: {
            role: 'parent',
            affectionDelta: 5,
            trustDelta: 4
          },
          narrativeText:
            'แม้จะเป็นงานเล็กน้อย แต่ความตั้งใจช่วยงานบ้านของคุณก็ทำให้ผู้ปกครองยิ้มแก้มปริ'
        }
      }
    ]
  },
  {
    id: 'p102_com_school7_classroom_group_assignment',
    title: 'โครงงานกลุ่มชิ้นแรกในชั้นเรียน',
    world: 'common',
    category: 'childhood',
    minAgeMonths: 78,
    maxAgeMonths: 140,
    weight: 19,
    cooldownMonths: 24,
    uniqueOncePerLife: true,
    packId: 'phase102_balance_content',
    tags: ['childhood', 'school', 'friendship'],
    descriptionTemplate:
      'ครูผู้สอนมอบหมายให้เด็กๆ ในชั้นเรียนจับกลุ่มทำโครงงานสำรวจสิ่งแวดล้อมรอบชุมชน เพื่อนร่วมชั้นหันมาปรึกษาคุณว่าจะแบ่งหน้าที่กันอย่างไร',
    requirements: {
      minAgeYears: 6,
      maxAgeYears: 11
    },
    choices: [
      {
        id: 'c1',
        text: 'อาสาจดบันทึกและรวบรวมข้อมูลจากการสำรวจอย่างเป็นระบบ',
        difficulty: 14,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'พัฒนาทักษะการคิดวิเคราะห์และการเรียน (INT +3, SENSE +1)',
        longTermPreview: 'ครูผู้สอนจดจำความละเอียดรอบคอบของคุณ',
        successOutcome: {
          statChanges: { int: 3, sense: 1, mood: 3 },
          setFlags: ['p102_school_diligent_student'],
          narrativeText:
            'สมุดบันทึกโครงงานของคุณเป็นระเบียบและอ่านเข้าใจง่าย จนครูนำมาเป็นตัวอย่างให้เพื่อนทั้งชั้นชม'
        }
      },
      {
        id: 'c2',
        text: 'ช่วยประสานงานให้เพื่อนทุกคนในกลุ่มได้แสดงความถนัดของตนเอง',
        difficulty: 12,
        primaryStat: 'sense',
        shortTermPreview: 'สร้างมิตรภาพและความไว้วางใจกับเพื่อนวัยเรียน (MOOD +5, FAME +2)',
        longTermPreview: 'เพื่อนวัยเด็กสนิทสนมและพร้อมช่วยเหลือกันในอนาคต',
        successOutcome: {
          statChanges: { mood: 5, fame: 2, int: 1 },
          npcEffects: {
            role: 'friend',
            affectionDelta: 7,
            trustDelta: 6,
            memoryNote: 'ร่วมทำโครงงานชั้นเรียนด้วยกันอย่างราบรื่น'
          },
          narrativeText:
            'ทุกคนในกลุ่มได้ทำงานที่ตนถนัดและสนุกสนาน โครงงานเสร็จสมบูรณ์พร้อมมิตรภาพที่แน่นแฟ้นขึ้น'
        }
      }
    ]
  },
  {
    id: 'p102_com_school10_craft_and_hobby_fair',
    title: 'วันแสดงผลงานชมรมและงานอดิเรกวัยเรียน',
    world: 'common',
    category: 'childhood',
    minAgeMonths: 114,
    maxAgeMonths: 143,
    weight: 18,
    cooldownMonths: 24,
    uniqueOncePerLife: true,
    packId: 'phase102_balance_content',
    tags: ['childhood', 'hobby', 'school'],
    descriptionTemplate:
      'ก่อนจะก้าวสู่วัย 12 ปี สถานศึกษาจัดงานแสดงผลงานสิ่งประดิษฐ์และงานอดิเรกของนักเรียน เพื่อให้เด็กแต่ละคนได้ค้นพบความสนใจของตนเอง',
    requirements: {
      minAgeYears: 9,
      maxAgeYears: 11
    },
    choices: [
      {
        id: 'c1',
        text: 'นำเสนอผลงานสิ่งประดิษฐ์และงานฝีมือที่ตั้งใจทำมาตลอดเทอม',
        difficulty: 16,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'เพิ่มความมั่นใจและทักษะพื้นฐาน (INT +2, SENSE +2, FAME +2)',
        longTermPreview: 'เตรียมความพร้อมก่อนเข้าสู่วัยประเมินความถนัดตอนอายุ 12 ปี',
        successOutcome: {
          statChanges: { int: 2, sense: 2, fame: 2, mood: 4 },
          setFlags: ['p102_hobby_fair_recognized'],
          narrativeText:
            'ผลงานของคุณได้รับคำชมจากทั้งครูและผู้ปกครอง ทำให้คุณเห็นความถนัดของตนเองชัดเจนขึ้น'
        }
      },
      {
        id: 'c2',
        text: 'ร่วมลงแข่งกีฬาและทดสอบสมรรถภาพร่างกายกับเพื่อนร่วมรุ่น',
        difficulty: 16,
        primaryStat: 'str',
        secondaryStat: 'agi',
        shortTermPreview: 'เสริมสร้างพละกำลังและความว่องไว (STR +2, AGI +2, VIT +1)',
        longTermPreview: 'ร่างกายพร้อมเต็มที่สำหรับการก้าวสู่วัยรุ่นตอนอายุ 12 ปี',
        successOutcome: {
          statChanges: { str: 2, agi: 2, vit: 1, mood: 4 },
          narrativeText:
            'คุณทุ่มเทเต็มที่ในการแข่งขัน ร่างกายที่ฝึกฝนมาอย่างสม่ำเสมอทำให้คุณทำผลงานได้อย่างน่าประทับใจ'
        }
      }
    ]
  },
  {
    id: 'p102_com_career_artisan_quality_standard',
    title: 'การยกระดับมาตรฐานงานช่างและฝีมือวิชาชีพ',
    world: 'common',
    category: 'career',
    minAgeMonths: 216,
    maxAgeMonths: 660,
    weight: 17,
    cooldownMonths: 30,
    packId: 'phase102_balance_content',
    tags: ['career', 'craft', 'commerce'],
    descriptionTemplate:
      'ลูกค้าและผู้ร่วมงานเริ่มรู้จักฝีมือของคุณมากขึ้น มีข้อเสนอให้คุณรับงานสั่งทำพิเศษที่ต้องใช้ความประณีตสูง หรือเลือกขยายปริมาณงานทั่วไปเพื่อทำกำไรระยะสั้น',
    requirements: {
      minAgeYears: 18,
      maxAgeYears: 55
    },
    choices: [
      {
        id: 'c1',
        text: 'เลือกรับงานประณีตและรักษามาตรฐานคุณภาพสูงสุดทุกชิ้น',
        difficulty: 28,
        primaryStat: 'sense',
        secondaryStat: 'int',
        shortTermPreview: 'สร้างชื่อเสียงในวิชาชีพและรับค่าตอบแทนพิเศษ (MONEY +180, FAME +5)',
        longTermPreview: 'ยกระดับความน่าเชื่อถือในสายงานระยะยาว',
        successOutcome: {
          statChanges: { money: 180, fame: 5, sense: 2, int: 1 },
          grantSkillId: 'skill_crafting',
          grantSkillExp: 25,
          setFlags: ['p102_artisan_high_standard'],
          narrativeText:
            'ผลงานที่ประณีตไร้ที่ติของคุณกลายเป็นที่กล่าวขาน ลูกค้าระดับสูงต่างยอมจ่ายค่าตอบแทนเต็มราคาเพื่อจองคิวงานของคุณ'
        }
      },
      {
        id: 'c2',
        text: 'จัดระบบแบ่งงานและฝึกผู้ช่วยเพื่อรองรับคำสั่งซื้อที่เพิ่มขึ้น',
        difficulty: 24,
        primaryStat: 'int',
        secondaryStat: 'vit',
        shortTermPreview: 'เพิ่มรายได้สม่ำเสมอและทักษะการบริหาร (MONEY +210, INT +2)',
        longTermPreview: 'วางรากฐานสู่การขยายกิจการของตนเอง',
        successOutcome: {
          statChanges: { money: 210, int: 2, fame: 3 },
          grantSkillId: 'skill_finance',
          grantSkillExp: 20,
          narrativeText:
            'การจัดระบบงานที่เป็นขั้นตอนช่วยให้คุณส่งมอบงานได้ตรงเวลาและมีรายได้หมุนเวียนเพิ่มขึ้นอย่างมั่นคง'
        }
      }
    ]
  },
  {
    id: 'p102_com_career_healer_community_clinic',
    title: 'การดูแลผู้บาดเจ็บและยกระดับการรักษาในชุมชน',
    world: 'common',
    category: 'career',
    minAgeMonths: 228,
    maxAgeMonths: 720,
    weight: 16,
    cooldownMonths: 36,
    packId: 'phase102_balance_content',
    tags: ['career', 'healing', 'community'],
    descriptionTemplate:
      'ในช่วงที่ผู้คนในเขตเมืองต้องเผชิญกับความเหนื่อยล้าและอาการบาดเจ็บจากการทำงาน สถานพยาบาลและหน่วยรักษาต้องการผู้มีความรู้เข้ามาช่วยวางแนวทางดูแลระยะยาว',
    requirements: {
      minAgeYears: 19,
      maxAgeYears: 60
    },
    choices: [
      {
        id: 'c1',
        text: 'ลงมือตรวจรักษาและจัดทำคู่มือปฐมพยาบาลเบื้องต้นให้ชาวเมือง',
        difficulty: 26,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'ได้รับความเคารพและค่าตอบแทนวิชาชีพ (MONEY +150, FAME +6)',
        longTermPreview: 'สร้างชื่อเสียงในฐานะผู้เชี่ยวชาญด้านการรักษาและฟื้นฟู',
        successOutcome: {
          statChanges: { money: 150, fame: 6, int: 2, mood: 5 },
          grantSkillId: 'skill_first_aid',
          grantSkillExp: 25,
          setFlags: ['p102_community_healer_honored'],
          narrativeText:
            'การดูแลอย่างเอาใจใส่และคู่มือที่คุณจัดทำขึ้นช่วยลดอาการบาดเจ็บรุนแรงในชุมชนลงได้มาก ผู้คนต่างยกย่องน้ำใจและความรู้ของคุณ'
        }
      },
      {
        id: 'c2',
        text: 'ประสานงานจัดหาเวชภัณฑ์และสมุนไพรคุณภาพดีในราคายุติธรรม',
        difficulty: 22,
        primaryStat: 'int',
        shortTermPreview: 'บริหารทรัพยากรการรักษาได้คุ้มค่า (MONEY +130, FAME +4)',
        longTermPreview: 'สร้างเครือข่ายความร่วมมือระหว่างผู้รักษากับสมาคมการค้า',
        successOutcome: {
          statChanges: { money: 130, fame: 4, int: 2 },
          narrativeText:
            'การจัดซื้อเวชภัณฑ์อย่างเป็นระบบช่วยให้หน่วยรักษามีทรัพยากรเพียงพอตลอดทั้งฤดูกาล'
        }
      }
    ]
  },
  {
    id: 'p102_com_endgame_mentor_young_successor',
    title: 'การถ่ายทอดประสบการณ์ชีวิตและวิชาชีพสู่คนรุ่นใหม่',
    world: 'common',
    category: 'family',
    minAgeMonths: 540,
    maxAgeMonths: 960,
    weight: 22,
    cooldownMonths: 30,
    packId: 'phase102_balance_content',
    tags: ['endgame', 'mentoring', 'legacy'],
    descriptionTemplate:
      'เมื่อคุณสั่งสมประสบการณ์ผ่านร้อนผ่านหนาวมายาวนาน คนรุ่นใหม่ในครอบครัวและลูกศิษย์ต่างเข้ามาขอคำปรึกษาเพื่อเรียนรู้วิธีรับมือกับโจทย์ยากของชีวิตและวิชาชีพ',
    requirements: {
      minAgeYears: 45
    },
    choices: [
      {
        id: 'c1',
        text: 'เปิดฝึกสอนภาคปฏิบัติและถ่ายทอดเคล็ดลับที่สั่งสมมาทั้งหมด',
        difficulty: 22,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'เพิ่มชื่อเสียงและความผูกพันกับคนรุ่นหลัง (FAME +6, MOOD +8)',
        longTermPreview: 'ยกระดับความพร้อมของทายาทและลูกศิษย์ก่อนรับช่วงต่อ',
        successOutcome: {
          statChanges: { fame: 6, mood: 8, stress: -5, int: 1 },
          npcEffects: {
            role: 'child',
            affectionDelta: 8,
            trustDelta: 9,
            memoryNote: 'ได้รับการถ่ายทอดประสบการณ์และเคล็ดลับวิชาชีพโดยตรง'
          },
          setFlags: ['p102_mentored_next_generation'],
          narrativeText:
            'ลูกหลานและศิษย์ของคุณตั้งใจซึมซับทุกบทเรียนที่คุณถ่ายทอด ความรู้ที่คุณสั่งสมมาตลอดชีวิตกำลังเติบโตต่อไปในมือของคนรุ่นใหม่'
        }
      },
      {
        id: 'c2',
        text: 'เรียบเรียงบันทึกประสบการณ์และหลักการบริหารทรัพย์สินไว้เป็นตำราประจำบ้าน',
        difficulty: 20,
        primaryStat: 'int',
        shortTermPreview: 'สร้างมรดกทางปัญญาให้ตระกูล (FAME +5, INT +2)',
        longTermPreview: 'ตำราประจำตระกูลช่วยให้ทายาทรุ่นถัดไปเริ่มต้นได้อย่างมั่นคง',
        successOutcome: {
          statChanges: { fame: 5, int: 2, mood: 6 },
          setFlags: ['p102_compiled_family_handbook'],
          narrativeText:
            'คุณรวบรวมบทเรียนความสำเร็จและข้อควรระวังตลอดชีวิตเขียนเป็นบันทึกประจำตระกูลที่ชัดเจนและทรงคุณค่า'
        }
      }
    ]
  },
  {
    id: 'p102_com_endgame_found_craft_or_study_institute',
    title: 'การวางรากฐานสำนักฝึกวิชาและกองทุนการศึกษาของตระกูล',
    world: 'common',
    category: 'career',
    minAgeMonths: 600,
    maxAgeMonths: 1020,
    weight: 21,
    cooldownMonths: 36,
    uniqueOncePerLife: true,
    packId: 'phase102_balance_content',
    tags: ['endgame', 'school', 'dynasty'],
    descriptionTemplate:
      'ในวัยอาวุโส คุณมีทั้งชื่อเสียงและประสบการณ์มากพอที่จะก่อตั้งสถาบันฝึกอบรมหรือกองทุนการศึกษา เพื่อวางรากฐานระยะยาวให้ตระกูลและชุมชน',
    requirements: {
      minAgeYears: 50
    },
    choices: [
      {
        id: 'c1',
        text: 'จัดตั้งหลักสูตรฝึกวิชาและมอบทุนสนับสนุนผู้เรียนที่มีความตั้งใจ (ใช้เงิน 300 🪙)',
        requirements: { minMoney: 300 },
        difficulty: 20,
        primaryStat: 'int',
        secondaryStat: 'fame',
        shortTermPreview: 'จ่าย 300 🪙 สร้างเกียรติยศระดับสูงให้ตระกูล (FAME +10, MOOD +8)',
        longTermPreview: 'สร้างสถาบันและเครือข่ายลูกศิษย์ที่ค้ำจุนตระกูลในรุ่นถัดไป',
        successOutcome: {
          statChanges: { money: -300, fame: 10, mood: 8 },
          setFlags: ['p102_founded_legacy_institute'],
          narrativeText:
            'สถาบันฝึกวิชาที่คุณก่อตั้งขึ้นได้รับการตอบรับอย่างอบอุ่น ชื่อเสียงของตระกูลได้รับการยกย่องในฐานะผู้สร้างคนและวางรากฐานความรู้แก่สังคม'
        }
      },
      {
        id: 'c2',
        text: 'เปิดห้องสมุดและคลังบันทึกความรู้ในบ้านให้ทายาทและคนใกล้ชิดเข้ามาศึกษา',
        difficulty: 15,
        primaryStat: 'int',
        shortTermPreview: 'ไม่เสียค่าใช้จ่ายสูง เพิ่มความภูมิใจและชื่อเสียง (FAME +5, MOOD +6)',
        longTermPreview: 'เก็บรักษาองค์ความรู้ของครอบครัวไว้อย่างปลอดภัย',
        successOutcome: {
          statChanges: { fame: 5, mood: 6, stress: -4 },
          setFlags: ['p102_opened_family_archive_room'],
          narrativeText:
            'คลังบันทึกในบ้านกลายเป็นแหล่งเรียนรู้สำคัญของสมาชิกในครอบครัว ช่วยเชื่อมโยงคนทุกรุ่นเข้าด้วยกัน'
        }
      }
    ]
  },
  {
    id: 'p102_com_endgame_senior_advisor_transition',
    title: 'ก้าวสู่บทบาทที่ปรึกษาอาวุโสและการจัดสรรเวลาในวัยเกษียณ',
    world: 'common',
    category: 'milestone',
    minAgeMonths: 660,
    maxAgeMonths: 1080,
    weight: 22,
    cooldownMonths: 36,
    uniqueOncePerLife: true,
    packId: 'phase102_balance_content',
    tags: ['endgame', 'retirement', 'advisor'],
    descriptionTemplate:
      'เมื่อก้าวเข้าสู่วัย 55 ปีขึ้นไป ร่างกายเริ่มต้องการการดูแลที่เหมาะสม ในขณะที่ประสบการณ์และการตัดสินใจของคุณกลับมีคุณค่าสูงยิ่งในสายตาขององค์กรและคนรุ่นหลัง',
    requirements: {
      minAgeYears: 55
    },
    choices: [
      {
        id: 'c1',
        text: 'ลดภาระงานใช้แรงแล้วรับบทที่ปรึกษาอาวุโส คอยชี้แนะทิศทางสำคัญ',
        difficulty: 16,
        primaryStat: 'int',
        secondaryStat: 'fame',
        shortTermPreview: 'รับค่าตอบแทนที่ปรึกษาและลดความตึงเครียด (MONEY +160, STRESS -10, FAME +4)',
        longTermPreview: 'รักษาสุขภาพและมีเวลาดูแลมรดกของครอบครัว',
        successOutcome: {
          statChanges: { money: 160, stress: -10, hp: 6, fame: 4, mood: 6 },
          setFlags: ['p102_senior_advisor_role'],
          narrativeText:
            'คุณเปลี่ยนบทบาทมาเป็นที่ปรึกษาอาวุโสได้อย่างสง่างาม คำแนะนำที่เฉียบคมของคุณยังคงสร้างคุณค่าสูงโดยไม่ต้องฝืนร่างกายเหมือนวัยหนุ่มสาว'
        }
      },
      {
        id: 'c2',
        text: 'วางมือจากงานประจำเพื่อพักผ่อน ดูแลสุขภาพ และใช้เวลากับลูกหลานเต็มที่',
        difficulty: 10,
        primaryStat: 'vit',
        shortTermPreview: 'ฟื้นฟูสุขภาพและความสุขในบั้นปลาย (HP +12, MOOD +10, STRESS -15)',
        longTermPreview: 'ยืดอายุขัยและกระชับสายสัมพันธ์ในตระกูล',
        successOutcome: {
          statChanges: { hp: 12, mood: 10, stress: -15 },
          npcEffects: {
            role: 'child',
            affectionDelta: 7,
            trustDelta: 6
          },
          setFlags: ['p102_peaceful_retirement_chosen'],
          narrativeText:
            'การใช้ชีวิตอย่างสงบและมีเวลาให้คนในครอบครัวทำให้สุขภาพกายและใจของคุณฟื้นฟูขึ้นอย่างเห็นได้ชัด'
        }
      }
    ]
  },
  {
    id: 'p102_com_endgame_estate_and_heirloom_stewardship',
    title: 'การตรวจทานมรดกและเตรียมความพร้อมส่งมอบตระกูล',
    world: 'common',
    category: 'family',
    minAgeMonths: 720,
    maxAgeMonths: 1140,
    weight: 23,
    cooldownMonths: 36,
    uniqueOncePerLife: true,
    packId: 'phase102_balance_content',
    tags: ['endgame', 'inheritance', 'dynasty'],
    descriptionTemplate:
      'ในวัย 60 ปีขึ้นไป คุณตัดสินใจตรวจทานบัญชีทรัพย์สิน กิจการ และของสำคัญประจำตระกูลร่วมกับสมาชิกในบ้าน เพื่อให้การสืบทอดในอนาคตเป็นไปอย่างราบรื่นและปราศจากข้อพิพาท',
    requirements: {
      minAgeYears: 60
    },
    choices: [
      {
        id: 'c1',
        text: 'จัดประชุมครอบครัว ชี้แจงแนวทางสืบทอดและหน้าที่ของแต่ละคนอย่างโปร่งใส',
        difficulty: 18,
        primaryStat: 'int',
        secondaryStat: 'fame',
        shortTermPreview: 'เสริมสร้างความสามัคคีในตระกูล (MOOD +8, STRESS -8, FAME +4)',
        longTermPreview: 'ลดความเสี่ยงข้อพิพาทมรดกและเพิ่มความมั่นคงให้ทายาท',
        successOutcome: {
          statChanges: { mood: 8, stress: -8, fame: 4 },
          npcEffects: {
            role: 'child',
            affectionDelta: 6,
            trustDelta: 8,
            memoryNote: 'ร่วมรับฟังแนวทางการสืบทอดตระกูลอย่างชัดเจนและเป็นธรรม'
          },
          setFlags: ['p102_estate_harmony_prepared'],
          narrativeText:
            'ความชัดเจนและเป็นธรรมของคุณทำให้สมาชิกในครอบครัวเข้าใจบทบาทของตนเองและพร้อมร่วมมือกันดูแลตระกูลต่อไป'
        }
      },
      {
        id: 'c2',
        text: 'กันเงินสำรองฉุกเฉินและเคลียร์ภาระคงค้างเพื่อไม่ให้เป็นภาระแก่ลูกหลาน',
        difficulty: 16,
        primaryStat: 'int',
        shortTermPreview: 'จัดการบัญชีการเงินให้เรียบร้อย (INT +2, MOOD +6, STRESS -6)',
        longTermPreview: 'ส่งต่อฐานะการเงินที่สะอาดและมั่นคงสู่รุ่นถัดไป',
        successOutcome: {
          statChanges: { int: 2, mood: 6, stress: -6 },
          setFlags: ['p102_clean_balance_sheet_legacy'],
          narrativeText:
            'การจัดระเบียบการเงินล่วงหน้าทำให้คุณสบายใจว่าลูกหลานจะได้รับรากฐานที่มั่นคงโดยไม่มีภาระซ่อนเร้น'
        }
      }
    ]
  }
];

export const PHASE102_ISEKAI_EVENTS: GameEventDefinition[] = [
  {
    id: 'p102_isk_child5_village_herb_and_lantern',
    title: 'นิทานดวงดาวและสมุนไพรริมรั้วบ้านในเอลโดรา',
    world: 'isekai',
    category: 'childhood',
    minAgeMonths: 48,
    maxAgeMonths: 83,
    weight: 18,
    cooldownMonths: 24,
    uniqueOncePerLife: true,
    packId: 'phase102_balance_content',
    tags: ['childhood', 'isekai', 'family'],
    descriptionTemplate:
      'ในยามเย็นของโลกเอลโดรา ผู้ปกครองพาคุณไปเดินเก็บสมุนไพรพื้นฐานริมสวนและเล่าเรื่องราวของวิหารแห่งการตื่นรู้ที่เด็กทุกคนจะได้เดินทางไปเมื่ออายุครบ 12 ปี',
    requirements: {
      minAgeYears: 4,
      maxAgeYears: 6
    },
    choices: [
      {
        id: 'c1',
        text: 'ตั้งใจจดจำลักษณะใบสมุนไพรและวิธีแยกพืชที่มีประโยชน์',
        difficulty: 12,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'ฝึกการสังเกตธรรมชาติในโลกแฟนตาซี (INT +2, SENSE +2)',
        longTermPreview: 'ปูพื้นฐานความรู้ด้านสมุนไพรและธรรมชาติวิทยา',
        successOutcome: {
          statChanges: { int: 2, sense: 2, mood: 3 },
          setFlags: ['p102_isk_herb_curiosity'],
          narrativeText:
            'คุณแยกแยะสมุนไพรพื้นฐานได้ถูกต้องตั้งแต่ยังเล็ก ผู้ปกครองชมว่าคุณมีสายตาที่ช่างสังเกตมาก'
        }
      },
      {
        id: 'c2',
        text: 'ซักถามเรื่องราวของเมืองหลวงและนักผจญภัยด้วยความตื่นเต้น',
        difficulty: 10,
        primaryStat: 'sense',
        shortTermPreview: 'สร้างแรงบันดาลใจวัยเยาว์และความอบอุ่นในบ้าน (MOOD +5, VIT +1)',
        longTermPreview: 'จุดประกายความฝันก่อนถึงวัยเข้าพิธีรับพรตอนอายุ 12 ปี',
        successOutcome: {
          statChanges: { mood: 5, vit: 1 },
          npcEffects: {
            role: 'parent',
            affectionDelta: 6,
            trustDelta: 4
          },
          narrativeText:
            'เรื่องเล่าการเดินทางในดินแดนเอลโดราทำให้คุณหลับฝันดี พร้อมความหวังที่จะเติบโตขึ้นอย่างแข็งแกร่ง'
        }
      }
    ]
  },
  {
    id: 'p102_isk_child9_temple_etiquette_preparation',
    title: 'ชั้นเรียนพื้นฐานและการเตรียมตัวก่อนวัยรับพร',
    world: 'isekai',
    category: 'childhood',
    minAgeMonths: 96,
    maxAgeMonths: 142,
    weight: 19,
    cooldownMonths: 24,
    uniqueOncePerLife: true,
    packId: 'phase102_balance_content',
    tags: ['childhood', 'isekai', 'education'],
    descriptionTemplate:
      'ครูผู้สอนในเขตเมืองจัดชั้นเรียนพื้นฐานสอนการอ่านอักษรโบราณ การทำสมาธิ และธรรมเนียมของวิหาร เพื่อให้เด็กวัย 8–11 ปีมีความพร้อมก่อนถึงพิธีรับพรเมื่ออายุครบ 12 ปี',
    requirements: {
      minAgeYears: 8,
      maxAgeYears: 11
    },
    choices: [
      {
        id: 'c1',
        text: 'ฝึกสมาธิกำหนดลมหายใจและคัดลอกอักษรพื้นฐานอย่างประณีต',
        difficulty: 15,
        primaryStat: 'int',
        secondaryStat: 'mana',
        shortTermPreview: 'พัฒนาสมาธิและความเข้าใจพื้นฐาน (INT +2, MANA +2, SENSE +1)',
        longTermPreview: 'เตรียมจิตใจให้สงบพร้อมสำหรับพิธีรับพรเมื่ออายุครบ 12 ปี',
        successOutcome: {
          statChanges: { int: 2, mana: 2, sense: 1, mood: 3 },
          setFlags: ['p102_isk_temple_prep_diligent'],
          narrativeText:
            'การฝึกสมาธิช่วยให้จิตใจของคุณนิ่งและจดจ่อได้ดีขึ้น ครูผู้สอนชื่นชมในความมีวินัยของคุณ'
        }
      },
      {
        id: 'c2',
        text: 'ฝึกซ้อมท่าทางร่างกายพื้นฐานร่วมกับเพื่อนวัยเดียวกันในลานฝึก',
        difficulty: 14,
        primaryStat: 'vit',
        secondaryStat: 'str',
        shortTermPreview: 'เสริมสร้างความแข็งแรงและมิตรภาพ (VIT +2, STR +2)',
        longTermPreview: 'มีพื้นฐานร่างกายที่ดีและเพื่อนร่วมรุ่นที่คุ้นเคยกัน',
        successOutcome: {
          statChanges: { vit: 2, str: 2, mood: 4 },
          npcEffects: {
            role: 'friend',
            affectionDelta: 6,
            trustDelta: 5
          },
          narrativeText:
            'คุณและเพื่อนๆ ฝึกซ้อมพื้นฐานด้วยกันอย่างสนุกสนาน ร่างกายของคุณแข็งแรงขึ้นอย่างต่อเนื่อง'
        }
      }
    ]
  },
  {
    id: 'p102_isk_common_blessing_micro_control',
    title: 'การขัดเกลาการควบคุมมานาระดับละเอียดเหนือกรอบความหายาก',
    world: 'isekai',
    category: 'training',
    minAgeMonths: 156,
    maxAgeMonths: 480,
    weight: 20,
    cooldownMonths: 24,
    packId: 'phase102_balance_content',
    tags: ['isekai', 'common_blessing_mastery', 'training'],
    descriptionTemplate:
      'อาจารย์ผู้เชี่ยวชาญชี้ให้เห็นว่าผู้คนจำนวนมากมัวแต่พึ่งพาพลังดิบของพรหายาก แต่กลับละเลยการควบคุมมานาอย่างประณีต ซึ่งเป็นหัวใจที่ทำให้พรพื้นฐานหรือทักษะทั่วไปก้าวขึ้นสู่ระดับปรมาจารย์ได้',
    requirements: {
      minAgeYears: 13
    },
    choices: [
      {
        id: 'c1',
        text: 'ฝึกจ่ายมานาเป็นเส้นด้ายละเอียดเพื่อลดการสูญเสียพลังงานลงครึ่งหนึ่ง',
        difficulty: 24,
        primaryStat: 'sense',
        secondaryStat: 'mana',
        shortTermPreview: 'ยกระดับการควบคุมมานาและความชำนาญ (MANA +3, SENSE +2)',
        longTermPreview: 'เพิ่มประสิทธิภาพการใช้ทักษะและเสถียรภาพของพลังในระยะยาว',
        successOutcome: {
          statChanges: { mana: 3, sense: 2, int: 1 },
          grantSkillId: 'skill_mana_control',
          grantSkillExp: 30,
          setFlags: ['p102_isk_micro_mana_mastery'],
          narrativeText:
            'คุณฝึกควบคุมการไหลเวียนของมานาจนแม่นยำและแทบไม่มีพลังงานรั่วไหล ทำให้ทักษะพื้นฐานแสดงอานุภาพได้เต็มร้อยเปอร์เซ็นต์'
        }
      },
      {
        id: 'c2',
        text: 'นำการควบคุมพลังไปประยุกต์เข้ากับทักษะการเคลื่อนไหวและการป้องกันตัว',
        difficulty: 22,
        primaryStat: 'agi',
        secondaryStat: 'vit',
        shortTermPreview: 'ผสานพลังเข้ากับการเคลื่อนไหว (AGI +2, VIT +2, STR +1)',
        longTermPreview: 'ลดความเสี่ยงการบาดเจ็บในการต่อสู้และภารกิจจริง',
        successOutcome: {
          statChanges: { agi: 2, vit: 2, str: 1 },
          grantSkillId: 'skill_swordsmanship',
          grantSkillExp: 25,
          narrativeText:
            'การเสริมพลังเฉพาะจุดในจังหวะที่แม่นยำทำให้การเคลื่อนไหวของคุณรวดเร็วและมั่นคงกว่าเดิมมาก'
        }
      }
    ]
  },
  {
    id: 'p102_isk_non_blessing_martial_and_craft_ingenuity',
    title: 'วิถีแห่งฝีมือและปัญญาของผู้ไม่พึ่งพาปาฏิหาริย์',
    world: 'isekai',
    category: 'career',
    minAgeMonths: 168,
    maxAgeMonths: 540,
    weight: 18,
    cooldownMonths: 30,
    packId: 'phase102_balance_content',
    tags: ['isekai', 'non_blessing', 'craft', 'martial'],
    descriptionTemplate:
      'ในโลกเอลโดรา ผู้ที่ฝึกฝนวิชาความรู้ งานช่างอักขระ และกระบวนท่าด้วยตนเองได้รับการยอมรับว่ามีความเข้าใจโครงสร้างของพลังลึกซึ้งไม่แพ้ผู้ถือครองพรระดับสูง',
    requirements: {
      minAgeYears: 14
    },
    choices: [
      {
        id: 'c1',
        text: 'สร้างและปรับแต่งอุปกรณ์เสริมอักขระเพื่อชดเชยและยกระดับศักยภาพการใช้งาน',
        difficulty: 25,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'ได้รับรายได้จากงานช่างและเพิ่มความชำนาญ (MONEY +170, INT +2, SENSE +2)',
        longTermPreview: 'เปิดโอกาสสู่งานสร้างอุปกรณ์ระดับสูงของสมาคม',
        successOutcome: {
          statChanges: { money: 170, int: 2, sense: 2, fame: 3 },
          grantSkillId: 'skill_crafting',
          grantSkillExp: 28,
          setFlags: ['p102_isk_ingenuity_craftsman'],
          narrativeText:
            'อุปกรณ์อักขระที่คุณปรับแต่งทำงานได้อย่างเสถียรและทรงประสิทธิภาพ จนนักผจญภัยในเมืองต่างมาขอสั่งทำ'
        }
      },
      {
        id: 'c2',
        text: 'ขัดเกลากระบวนท่าและการอ่านจังหวะคู่ต่อสู้จากประสบการณ์ภาคสนาม',
        difficulty: 24,
        primaryStat: 'str',
        secondaryStat: 'agi',
        shortTermPreview: 'ยกระดับทักษะการต่อสู้จริง (STR +2, AGI +2, FAME +3)',
        longTermPreview: 'พิสูจน์ฝีมือในภารกิจของสมาคมด้วยทักษะที่ฝึกมาด้วยตนเอง',
        successOutcome: {
          statChanges: { str: 2, agi: 2, fame: 3 },
          grantSkillId: 'skill_swordsmanship',
          grantSkillExp: 28,
          narrativeText:
            'ความแม่นยำในกระบวนท่าของคุณสามารถเอาชนะคู่ซ้อมที่พึ่งพาแต่พลังของพรได้อย่างหมดจด'
        }
      }
    ]
  },
  {
    id: 'p102_isk_alchemy_and_herbal_guild_commission',
    title: 'คำสั่งจ้างปรุงยาและเวชภัณฑ์เวทมนตร์จากสมาคมการค้า',
    world: 'isekai',
    category: 'career',
    minAgeMonths: 192,
    maxAgeMonths: 660,
    weight: 18,
    cooldownMonths: 28,
    packId: 'phase102_balance_content',
    tags: ['isekai', 'alchemy', 'commerce'],
    descriptionTemplate:
      'กองคาราวานและสมาคมนักผจญภัยต้องการยาฟื้นฟูและน้ำยาต้านพิษล็อตใหญ่สำหรับการสำรวจพื้นที่ชายแดน จึงเปิดรับผู้มีความรู้ด้านสมุนไพรและการแปรธาตุเข้าร่วมส่งมอบงาน',
    requirements: {
      minAgeYears: 16
    },
    choices: [
      {
        id: 'c1',
        text: 'สกัดสมุนไพรและควบคุมอุณหภูมิไฟเวทเพื่อผลิตยาคุณภาพสูงส่งมอบให้สมาคม',
        difficulty: 26,
        primaryStat: 'int',
        secondaryStat: 'mana',
        shortTermPreview: 'รับค่าตอบแทนและชื่อเสียงด้านการแปรธาตุ (MONEY +200, FAME +4)',
        longTermPreview: 'สร้างสายสัมพันธ์การค้ากับสมาคมนักผจญภัยและกองคาราวาน',
        successOutcome: {
          statChanges: { money: 200, fame: 4, int: 2, mana: 1 },
          grantSkillId: 'skill_alchemy',
          grantSkillExp: 26,
          setFlags: ['p102_isk_alchemy_supplier'],
          narrativeText:
            'น้ำยาฟื้นฟูที่คุณปรุงมีความบริสุทธิ์สูงกว่าเกณฑ์มาตรฐาน สมาคมจ่ายโบนัสพิเศษและขึ้นบัญชีคุณเป็นคู่ค้าหลัก'
        }
      },
      {
        id: 'c2',
        text: 'เจรจาสัญญาจัดหาวัตถุดิบสมุนไพรร่วมกับเกษตรกรและพ่อค้าท้องถิ่น',
        difficulty: 22,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'สร้างกำไรจากการบริหารห่วงโซ่วัตถุดิบ (MONEY +180, FAME +3)',
        longTermPreview: 'ลดต้นทุนวัตถุดิบสำหรับกิจการในอนาคต',
        successOutcome: {
          statChanges: { money: 180, fame: 3, int: 2 },
          grantSkillId: 'skill_finance',
          grantSkillExp: 22,
          narrativeText:
            'ข้อตกลงที่เป็นธรรมทำให้ทั้งผู้ปลูกสมุนไพรและสมาคมได้รับประโยชน์ร่วมกัน และคุณได้รับส่วนแบ่งการค้าที่มั่นคง'
        }
      }
    ]
  },
  {
    id: 'p102_isk_mana_irrigation_farming_project',
    title: 'โครงการร่องน้ำอักขระและเกษตรกรรมเวทมนตร์แห่งภูมิภาค',
    world: 'isekai',
    category: 'career',
    minAgeMonths: 204,
    maxAgeMonths: 720,
    weight: 16,
    cooldownMonths: 32,
    packId: 'phase102_balance_content',
    tags: ['isekai', 'agriculture', 'community'],
    descriptionTemplate:
      'พื้นที่เพาะปลูกนอกกำแพงเมืองต้องการการปรับปรุงระบบส่งน้ำและดินเพื่อให้ผลผลิตเพียงพอต่อประชากรในเมือง ชาวบ้านและสภาเมืองจึงเปิดรับผู้ร่วมวางแผนและลงมือพัฒนา',
    requirements: {
      minAgeYears: 17
    },
    choices: [
      {
        id: 'c1',
        text: 'ออกแบบร่องน้ำและวางศิลาเก็บความชื้นเพื่อเพิ่มผลผลิตระยะยาว',
        difficulty: 24,
        primaryStat: 'int',
        secondaryStat: 'vit',
        shortTermPreview: 'ได้รับค่าตอบแทนจากสภาเมืองและชื่อเสียง (MONEY +175, FAME +5, VIT +1)',
        longTermPreview: 'เสริมสร้างความมั่นคงทางอาหารและเศรษฐกิจของภูมิภาค',
        successOutcome: {
          statChanges: { money: 175, fame: 5, vit: 1, int: 1 },
          worldChanges: { economy: 2, stability: 2 },
          setFlags: ['p102_isk_regional_agriculture_improved'],
          narrativeText:
            'ระบบร่องน้ำอักขระช่วยให้แปลงเกษตรมีน้ำหล่อเลี้ยงตลอดฤดูแล้ง ผลผลิตที่เพิ่มขึ้นทำให้ราคาอาหารในเมืองมีเสถียรภาพ'
        }
      },
      {
        id: 'c2',
        text: 'ร่วมลงทุนรับซื้อผลผลิตและจัดตั้งจุดกระจายสินค้าเกษตรเข้าสู่ตลาดเมืองหลวง',
        difficulty: 22,
        primaryStat: 'int',
        shortTermPreview: 'รับผลตอบแทนการค้าเกษตร (MONEY +195, FAME +3)',
        longTermPreview: 'สร้างเครือข่ายการค้าเสบียงที่มั่นคง',
        successOutcome: {
          statChanges: { money: 195, fame: 3, int: 2 },
          narrativeText:
            'การเชื่อมโยงแปลงเกษตรเข้ากับตลาดเมืองหลวงช่วยลดการเน่าเสียของผลผลิตและสร้างผลกำไรที่ดีแก่ทุกฝ่าย'
        }
      }
    ]
  },
  {
    id: 'p102_isk_high_rank_expedition_breakthrough',
    title: 'ภารกิจสำรวจโบราณสถานชั้นลึกและการพิสูจน์ฝีมือระดับสูง',
    world: 'isekai',
    category: 'dungeon',
    minAgeMonths: 264,
    maxAgeMonths: 660,
    weight: 18,
    cooldownMonths: 30,
    packId: 'phase102_balance_content',
    tags: ['isekai', 'dungeon', 'rank_qualification'],
    descriptionTemplate:
      'สมาคมนักผจญภัยประกาศระดมผู้มีฝีมือเข้าร่วมตรวจสอบโบราณสถานระดับสูงที่เพิ่งเปิดออก การทำภารกิจนี้ให้สำเร็จเป็นหนึ่งในผลงานสำคัญที่ใช้รับรองการเลื่อนระดับสู่แรงก์ชั้นแนวหน้า',
    requirements: {
      minAgeYears: 22,
      minStats: { vit: 45 }
    },
    choices: [
      {
        id: 'c1',
        text: 'วางแผนยุทธวิธีร่วมกับทีมและบุกเข้าเคลียร์แกนกลางโบราณสถาน',
        difficulty: 52,
        primaryStat: 'str',
        secondaryStat: 'mana',
        combatCheck: true,
        shortTermPreview: 'รับรางวัลภารกิจสูงและบันทึกผลงานระดับ A (MONEY +380, FAME +8)',
        longTermPreview: 'ปลดล็อกประวัติผลงานพิชิตดันเจี้ยนระดับสูงสำหรับการสอบเลื่อนแรงก์',
        successOutcome: {
          statChanges: { money: 380, fame: 8, str: 2, mana: 2 },
          setFlags: ['cleared_rank_a_dungeon'],
          narrativeText:
            'คุณและทีมประสานงานกันฝ่ากับดักและพิชิตผู้พิทักษ์โบราณสถานได้สำเร็จ สมาคมบันทึกผลงานระดับสูงครั้งนี้ไว้ในทะเบียนเกียรติยศของคุณ!'
        },
        failureOutcome: {
          statChanges: { hp: -12, money: 90, fame: 2 },
          narrativeText:
            'ผู้พิทักษ์โบราณสถานแข็งแกร่งเกินคาด คุณตัดสินใจนำทีมถอยร่นอย่างเป็นระบบพร้อมข้อมูลแผนที่บางส่วน'
        }
      },
      {
        id: 'c2',
        text: 'รับหน้าที่วิเคราะห์กับดักอักขระและคุ้มกันเส้นทางส่งกำลังบำรุงของหน่วยสำรวจ',
        difficulty: 34,
        primaryStat: 'sense',
        secondaryStat: 'int',
        shortTermPreview: 'ความเสี่ยงต่ำกว่า รับค่าตอบแทนและแต้มผลงาน (MONEY +220, FAME +4)',
        longTermPreview: 'สะสมประสบการณ์ภาคสนามอย่างปลอดภัย',
        successOutcome: {
          statChanges: { money: 220, fame: 4, sense: 2, int: 1 },
          narrativeText:
            'การอ่านวงจรกับดักที่แม่นยำของคุณช่วยให้หน่วยสำรวจไม่สูญเสียกำลังพลเลยแม้แต่คนเดียว'
        }
      }
    ]
  },
  {
    id: 'p102_isk_endgame_inscribe_ancestral_grimoire',
    title: 'การจารึกคัมภีร์เวทและบันทึกวิชาประจำตระกูลเอลโดรา',
    world: 'isekai',
    category: 'magic',
    minAgeMonths: 564,
    maxAgeMonths: 960,
    weight: 22,
    cooldownMonths: 36,
    uniqueOncePerLife: true,
    packId: 'phase102_balance_content',
    tags: ['isekai', 'endgame', 'grimoire', 'legacy'],
    descriptionTemplate:
      'เมื่อก้าวเข้าสู่วัยอาวุโสในโลกเอลโดรา คุณตัดสินใจนำความเข้าใจเรื่องการไหลเวียนของมานา พรศักดิ์สิทธิ์ และวิชาที่ฝึกฝนมาตลอดชีวิต มาจารึกลงบนคัมภีร์อักขระประจำตระกูล',
    requirements: {
      minAgeYears: 47
    },
    choices: [
      {
        id: 'c1',
        text: 'จารึกทั้งขั้นตอนการฝึกพื้นฐานและเคล็ดวิชาขั้นสูงลงในคัมภีร์อย่างครบถ้วน',
        difficulty: 22,
        primaryStat: 'int',
        secondaryStat: 'mana',
        shortTermPreview: 'สร้างมรดกวิชาเวทและเกียรติยศตระกูล (FAME +8, INT +2, MOOD +7)',
        longTermPreview: 'ทายาทรุ่นถัดไปสามารถศึกษาคัมภีร์ตระกูลเพื่อสืบทอดวิชาได้รวดเร็วขึ้น',
        successOutcome: {
          statChanges: { fame: 8, int: 2, mood: 7 },
          setFlags: ['p102_isk_ancestral_grimoire_inscribed'],
          narrativeText:
            'คัมภีร์อักขระที่คุณจารึกเปล่งประกายมานาอย่างเสถียร กลายเป็นสมบัติทางปัญญาชิ้นเอกที่จะนำทางลูกหลานของตระกูลไปอีกหลายชั่วอายุคน'
        }
      },
      {
        id: 'c2',
        text: 'เชิญทายาทและศิษย์มาร่วมฟังการอธิบายแก่นวิชาควบคู่กับการบันทึกคัมภีร์',
        difficulty: 18,
        primaryStat: 'int',
        shortTermPreview: 'กระชับความสัมพันธ์กับผู้สืบทอด (FAME +5, MOOD +8)',
        longTermPreview: 'ผู้สืบทอดเข้าใจเจตนารมณ์และข้อควรระวังของวิชาอย่างถ่องแท้',
        successOutcome: {
          statChanges: { fame: 5, mood: 8, stress: -5 },
          npcEffects: {
            role: 'child',
            affectionDelta: 8,
            trustDelta: 8,
            memoryNote: 'ร่วมรับการถ่ายทอดคัมภีร์วิชาประจำตระกูล'
          },
          setFlags: ['p102_isk_grimoire_oral_transmission'],
          narrativeText:
            'การอธิบายแบบตัวต่อตัวช่วยให้ทายาทของคุณเข้าใจหลักการควบคุมพลังโดยไม่หลงทาง'
        }
      }
    ]
  },
  {
    id: 'p102_isk_endgame_guild_elder_council_advisor',
    title: 'เทียบเชิญสู่สภาที่ปรึกษาอาวุโสแห่งสมาคมและหอคอย',
    world: 'isekai',
    category: 'faction',
    minAgeMonths: 648,
    maxAgeMonths: 1080,
    weight: 21,
    cooldownMonths: 36,
    uniqueOncePerLife: true,
    packId: 'phase102_balance_content',
    tags: ['isekai', 'endgame', 'advisor', 'guild'],
    descriptionTemplate:
      'ด้วยประวัติการทำงานและประสบการณ์อันยาวนานในเอลโดรา สมาคมและสภาเมืองจึงส่งเทียบเชิญให้คุณดำรงตำแหน่งที่ปรึกษาอาวุโส เพื่อช่วยกลั่นกรองภารกิจและดูแลนักผจญภัยรุ่นเยาว์',
    requirements: {
      minAgeYears: 54
    },
    choices: [
      {
        id: 'c1',
        text: 'ตอบรับตำแหน่งที่ปรึกษาอาวุโส วางมาตรฐานการประเมินภารกิจเพื่อลดการสูญเสียของคนรุ่นใหม่',
        difficulty: 20,
        primaryStat: 'int',
        secondaryStat: 'fame',
        shortTermPreview: 'รับเบี้ยหวัดที่ปรึกษาและเกียรติยศ (MONEY +220, FAME +7, STRESS -6)',
        longTermPreview: 'เพิ่มความมั่นคงให้เมืองและสร้างบารมีให้ตระกูลในเอลโดรา',
        successOutcome: {
          statChanges: { money: 220, fame: 7, stress: -6, mood: 6 },
          worldChanges: { stability: 2, publicSafety: 2 },
          setFlags: ['p102_isk_elder_council_advisor'],
          narrativeText:
            'คำแนะนำที่รอบคอบของคุณช่วยให้สมาคมคัดกรองความเสี่ยงของภารกิจได้ดีขึ้น นักผจญภัยรุ่นใหม่ต่างให้ความเคารพคุณในฐานะผู้อาวุโสผู้ทรงคุณธรรม'
        }
      },
      {
        id: 'c2',
        text: 'รับเป็นที่ปรึกษาพิเศษเฉพาะกิจ เพื่อเก็บเวลาส่วนใหญ่ไว้ดูแลครอบครัวและคฤหาสน์ตระกูล',
        difficulty: 14,
        primaryStat: 'vit',
        shortTermPreview: 'รักษาสุขภาพและรับรายได้เสริมอย่างสงบ (MONEY +130, HP +8, MOOD +7)',
        longTermPreview: 'ใช้ชีวิตวัยเกษียณอย่างสมดุลและอบอุ่น',
        successOutcome: {
          statChanges: { money: 130, hp: 8, mood: 7, stress: -10 },
          narrativeText:
            'คุณรักษาระยะห่างจากความวุ่นวายทางการเมืองได้อย่างพอดี มีทั้งเกียรติยศและเวลาพักผ่อนร่วมกับคนในบ้าน'
        }
      }
    ]
  },
  {
    id: 'p102_isk_endgame_sanctuary_garden_retirement',
    title: 'สวนสมุนไพรและหอจดหมายเหตุแห่งความสงบในบั้นปลาย',
    world: 'isekai',
    category: 'family',
    minAgeMonths: 720,
    maxAgeMonths: 1140,
    weight: 21,
    cooldownMonths: 36,
    uniqueOncePerLife: true,
    packId: 'phase102_balance_content',
    tags: ['isekai', 'endgame', 'retirement'],
    descriptionTemplate:
      'ในวัย 60 ปีขึ้นไป คุณจัดสวนสมุนไพรและห้องบันทึกเรื่องราวการเดินทางในบ้าน เพื่อให้ลูกหลานและสหายเก่าแวะเวียนมาพูดคุยแลกเปลี่ยนเรื่องราวในบรรยากาศที่ผ่อนคลาย',
    requirements: {
      minAgeYears: 60
    },
    choices: [
      {
        id: 'c1',
        text: 'เปิดบ้านต้อนรับสหายเก่าและลูกหลาน พร้อมแบ่งปันชาสมุนไพรและเรื่องราวชีวิต',
        difficulty: 12,
        primaryStat: 'vit',
        shortTermPreview: 'ฟื้นฟูพลังชีวิตและกระชับมิตรภาพวัยเกษียณ (HP +10, MOOD +10, STRESS -12)',
        longTermPreview: 'สร้างความทรงจำอันอบอุ่นที่จารึกอยู่ในพงศาวดารตระกูล',
        successOutcome: {
          statChanges: { hp: 10, mood: 10, stress: -12, fame: 3 },
          npcEffects: {
            role: 'friend',
            affectionDelta: 7,
            trustDelta: 6
          },
          setFlags: ['p102_isk_sanctuary_retirement'],
          narrativeText:
            'บ้านของคุณกลายเป็นศูนย์รวมความอบอุ่นที่ทั้งสหายร่วมยุคและลูกหลานต่างแวะเวียนมาขอคำปรึกษาด้วยความเคารพรัก'
        }
      },
      {
        id: 'c2',
        text: 'ตรวจทานพินัยกรรมและรายชื่อผู้รับสืบทอดสมบัติเวทประจำบ้านให้เรียบร้อย',
        difficulty: 15,
        primaryStat: 'int',
        shortTermPreview: 'เตรียมการส่งมอบมรดกอย่างรัดกุม (INT +2, MOOD +7, STRESS -8)',
        longTermPreview: 'รับประกันการส่งต่อมรดกของตระกูลสู่รุ่นถัดไปอย่างราบรื่น',
        successOutcome: {
          statChanges: { int: 2, mood: 7, stress: -8 },
          setFlags: ['p102_isk_heirloom_succession_ready'],
          narrativeText:
            'การจัดสรรสมบัติและคัมภีร์ประจำบ้านอย่างชัดเจนทำให้ทายาททุกคนพร้อมสานต่อเจตนารมณ์ของตระกูล'
        }
      }
    ]
  }
];

export const PHASE102_HUNTER_EVENTS: GameEventDefinition[] = [
  {
    id: 'p102_hnt_child5_modern_park_and_picture_book',
    title: 'บ่ายวันหยุดในสวนสาธารณะและหนังสือภาพวิทยาศาสตร์',
    world: 'hunter',
    category: 'childhood',
    minAgeMonths: 48,
    maxAgeMonths: 83,
    weight: 18,
    cooldownMonths: 24,
    uniqueOncePerLife: true,
    packId: 'phase102_balance_content',
    tags: ['childhood', 'hunter_pre_gate', 'family'],
    descriptionTemplate:
      'ในโลกยุคสมัยใหม่ที่ยังสงบสุขก่อนการปรากฏของเกต ผู้ปกครองพาคุณไปเดินเล่นที่สวนสาธารณะของเมืองและแวะร้านหนังสือเพื่อเลือกหนังสือภาพที่คุณสนใจ',
    requirements: {
      minAgeYears: 4,
      maxAgeYears: 6,
      requiresBeforeFirstGate: true
    },
    choices: [
      {
        id: 'c1',
        text: 'เลือกหนังสือภาพวิทยาศาสตร์และกลไกสิ่งประดิษฐ์มาเปิดดูกับผู้ปกครอง',
        difficulty: 12,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'กระตุ้นการคิดและการสังเกตวัยเด็ก (INT +2, SENSE +2)',
        longTermPreview: 'สร้างพื้นฐานความสนใจด้านวิชาการและเทคโนโลยีสมัยใหม่',
        successOutcome: {
          statChanges: { int: 2, sense: 2, mood: 4 },
          setFlags: ['p102_hnt_early_science_interest'],
          narrativeText:
            'คุณเปิดดูภาพโครงสร้างเครื่องจักรและธรรมชาติด้วยความตื่นตาตื่นใจ ผู้ปกครองช่วยอธิบายคำศัพท์ใหม่ๆ ให้ฟังอย่างใจเย็น'
        }
      },
      {
        id: 'c2',
        text: 'วิ่งเล่นและฝึกเตะลูกบอลในสนามหญ้าร่วมกับเด็กวัยเดียวกัน',
        difficulty: 10,
        primaryStat: 'agi',
        secondaryStat: 'vit',
        shortTermPreview: 'เสริมสร้างความคล่องตัวและสุขภาพวัยเด็ก (AGI +2, VIT +2)',
        longTermPreview: 'ร่างกายแข็งแรงพร้อมเข้าสู่วัยเรียนประถม',
        successOutcome: {
          statChanges: { agi: 2, vit: 2, mood: 5 },
          narrativeText:
            'การวิ่งเล่นกลางแจ้งทำให้คุณได้ออกกำลังกายอย่างเต็มที่และได้เพื่อนเล่นใหม่ในละแวกบ้าน'
        }
      }
    ]
  },
  {
    id: 'p102_hnt_child10_school_science_and_sports_day',
    title: 'งานสัปดาห์วิทยาศาสตร์และกีฬาสีของโรงเรียน',
    world: 'hunter',
    category: 'childhood',
    minAgeMonths: 108,
    maxAgeMonths: 142,
    weight: 19,
    cooldownMonths: 24,
    uniqueOncePerLife: true,
    packId: 'phase102_balance_content',
    tags: ['childhood', 'school', 'hunter'],
    descriptionTemplate:
      'ในชั้นประถมศึกษาปีปลาย โรงเรียนจัดงานสัปดาห์วิชาการควบคู่กับการแข่งขันกีฬาสี นักเรียนทุกคนได้เลือกแสดงความสามารถในด้านที่ตนเองถนัดก่อนจะก้าวสู่วัย 12 ปี',
    requirements: {
      minAgeYears: 9,
      maxAgeYears: 11
    },
    choices: [
      {
        id: 'c1',
        text: 'ส่งโครงงานทดลองวิทยาศาสตร์และคณิตศาสตร์เข้าประกวดในระดับโรงเรียน',
        difficulty: 16,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'พัฒนาสติปัญญาและได้รับคำชมจากครู (INT +3, SENSE +1, FAME +2)',
        longTermPreview: 'สร้างพื้นฐานวิชาการที่แข็งแกร่งสำหรับอนาคต',
        successOutcome: {
          statChanges: { int: 3, sense: 1, fame: 2, mood: 4 },
          setFlags: ['p102_hnt_science_fair_award'],
          narrativeText:
            'การทดลองและอธิบายผลลัพธ์อย่างชัดเจนทำให้ทีมของคุณได้รับรางวัลชมเชยจากอาจารย์ฝ่ายวิชาการ'
        }
      },
      {
        id: 'c2',
        text: 'ลงแข่งขันวิ่งผลัดและกีฬาประเภททีมร่วมกับเพื่อนสนิทในชั้นเรียน',
        difficulty: 15,
        primaryStat: 'agi',
        secondaryStat: 'str',
        shortTermPreview: 'เพิ่มสมรรถภาพร่างกายและมิตรภาพ (AGI +2, STR +2, VIT +1)',
        longTermPreview: 'กระชับความสัมพันธ์กับเพื่อนวัยเรียนก่อนเข้าสู่วัยรุ่น',
        successOutcome: {
          statChanges: { agi: 2, str: 2, vit: 1, mood: 5 },
          npcEffects: {
            role: 'friend',
            affectionDelta: 7,
            trustDelta: 6
          },
          narrativeText:
            'การส่งไม้ต่อที่แม่นยำระหว่างคุณกับเพื่อนทำให้ทีมเข้าเส้นชัยท่ามกลางเสียงเชียร์กึกก้อง'
        }
      }
    ]
  },
  {
    id: 'p102_hnt_unawakened_tactical_operations_analyst',
    title: 'ปฏิบัติการวิเคราะห์พิกัดเกตและวางแผนส่งกำลังบำรุง',
    world: 'hunter',
    category: 'career',
    minAgeMonths: 192,
    maxAgeMonths: 660,
    weight: 36,
    cooldownMonths: 18,
    packId: 'phase102_balance_content',
    tags: ['hunter', 'unawakened_viable', 'career', 'research'],
    descriptionTemplate:
      'ในยุคเกต ความสำเร็จของทีมสำรวจไม่ได้ขึ้นอยู่กับฮันเตอร์แนวหน้าเพียงอย่างเดียว ศูนย์ประสานงานและฝ่ายวิเคราะห์ข้อมูลคลื่นอีเธอร์ต้องการผู้เชี่ยวชาญที่มีความละเอียดรอบคอบมาช่วยคำนวณเส้นทางปลอดภัยและจุดอพยพ',
    requirements: {
      minAgeYears: 16
    },
    choices: [
      {
        id: 'c1',
        text: 'วิเคราะห์ความผันผวนของคลื่นอีเธอร์และจัดทำแผนที่เส้นทางหลบภัยให้ทีมภาคสนาม',
        difficulty: 24,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'รับค่าตอบแทนวิชาชีพและชื่อเสียงในสมาคม (MONEY +210, FAME +5, INT +2)',
        longTermPreview: 'พิสูจน์คุณค่าของผู้เชี่ยวชาญสายวิเคราะห์และสนับสนุนในยุคเกต',
        successOutcome: {
          statChanges: { money: 210, fame: 5, int: 2, sense: 1 },
          grantSkillId: 'skill_gate_analysis',
          grantSkillExp: 28,
          setFlags: ['p102_hnt_tactical_analyst_acclaimed'],
          narrativeText:
            'ข้อมูลการประเมินความเสถียรของเกตที่คุณคำนวณไว้แม่นยำทุกระยะ ช่วยให้ทีมสำรวจปฏิบัติงานเสร็จสิ้นโดยไม่มีผู้บาดเจ็บเลย'
        }
      },
      {
        id: 'c2',
        text: 'บริหารจัดการคลังยุทโธปกรณ์และสัญญาจัดส่งเวชภัณฑ์ให้หน่วยกู้ภัยของเมือง',
        difficulty: 22,
        primaryStat: 'int',
        shortTermPreview: 'สร้างรายได้และความน่าเชื่อถือทางธุรกิจยุคเกต (MONEY +230, FAME +3)',
        longTermPreview: 'ขยายเครือข่ายความร่วมมือกับกิลด์และหน่วยงานของเมือง',
        successOutcome: {
          statChanges: { money: 230, fame: 3, int: 2 },
          grantSkillId: 'skill_finance',
          grantSkillExp: 24,
          narrativeText:
            'การจัดส่งอุปกรณ์และเวชภัณฑ์ที่ตรงเวลาทุกครั้งทำให้คุณได้รับการยอมรับว่าเป็นฟันเฟืองสำคัญที่วงการฮันเตอร์ขาดไม่ได้'
        }
      }
    ]
  },
  {
    id: 'p102_hnt_ether_material_engineering_patent',
    title: 'การวิจัยแปรรูปผลึกมานาและจดสิทธิบัตรอุปกรณ์ป้องกันยุคเกต',
    world: 'hunter',
    category: 'career',
    minAgeMonths: 216,
    maxAgeMonths: 720,
    weight: 34,
    cooldownMonths: 20,
    packId: 'phase102_balance_content',
    tags: ['hunter', 'research', 'craft', 'unawakened_viable'],
    descriptionTemplate:
      'วัสดุและผลึกที่ได้จากเกตมีคุณสมบัติพิเศษที่อุตสาหกรรมยุคใหม่ต้องการสูง สถาบันวิจัยและบริษัทอุปกรณ์ฮันเตอร์เปิดรับโครงการพัฒนาวัสดุซับแรงกระแทกและเครื่องตรวจจับคลื่นอีเธอร์รุ่นใหม่',
    requirements: {
      minAgeYears: 18
    },
    choices: [
      {
        id: 'c1',
        text: 'ออกแบบโครงสร้างโลหะผสมผลึกอีเธอร์และยื่นจดสิทธิบัตรร่วมกับสถาบันวิจัย',
        difficulty: 28,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'รับเงินค่าสิทธิบัตรและชื่อเสียงด้านวิศวกรรมยุคเกต (MONEY +260, FAME +6)',
        longTermPreview: 'สร้างแหล่งความรู้และรายได้ระยะยาวให้สายงานวิจัยและช่างเทคนิค',
        successOutcome: {
          statChanges: { money: 260, fame: 6, int: 2, sense: 1 },
          grantSkillId: 'skill_crafting',
          grantSkillExp: 28,
          setFlags: ['p102_hnt_ether_patent_registered'],
          narrativeText:
            'แผ่นเกราะซับแรงคลื่นอีเธอร์ที่คุณออกแบบผ่านการทดสอบมาตรฐานระดับสูง บริษัทอุปกรณ์ฮันเตอร์ทำสัญญาจ่ายค่าสิทธิบัตรให้คุณอย่างงาม'
        }
      },
      {
        id: 'c2',
        text: 'เปิดบริการตรวจสอบและซ่อมบำรุงอุปกรณ์ภาคสนามให้ทีมฮันเตอร์อิสระ',
        difficulty: 22,
        primaryStat: 'sense',
        secondaryStat: 'int',
        shortTermPreview: 'รายได้มั่นคงและสร้างพันธมิตรกับทีมฮันเตอร์ (MONEY +200, FAME +4)',
        longTermPreview: 'สร้างฐานลูกค้าประจำในวงการอุปกรณ์ฮันเตอร์',
        successOutcome: {
          statChanges: { money: 200, fame: 4, sense: 2 },
          narrativeText:
            'ความละเอียดในการตรวจสอบรอยร้าวของอุปกรณ์ช่วยรักษาชีวิตฮันเตอร์ภาคสนามไว้ได้หลายครั้ง จนร้านและชื่อของคุณเป็นที่รู้จักทั่วเขตเมือง'
        }
      }
    ]
  },
  {
    id: 'p102_hnt_civilian_emergency_shelter_coordination',
    title: 'การวางระบบเตือนภัยและศูนย์พักพิงพลเรือนยามเกตผันผวน',
    world: 'hunter',
    category: 'world_crisis',
    minAgeMonths: 204,
    maxAgeMonths: 720,
    weight: 34,
    cooldownMonths: 20,
    packId: 'phase102_balance_content',
    tags: ['hunter', 'civilian', 'community', 'public_safety'],
    descriptionTemplate:
      'เมื่อสัญญาณคลื่นอีเธอร์ในเขตเมืองสูงขึ้น หน่วยงานท้องถิ่นและภาคประชาชนต้องร่วมกันซักซ้อมแผนอพยพและจัดการศูนย์พักพิงเพื่อให้พลเรือนปลอดภัยที่สุด',
    requirements: {
      minAgeYears: 17,
      requiresAfterFirstGate: true
    },
    choices: [
      {
        id: 'c1',
        text: 'อาสาจัดระบบเส้นทางอพยพและจุดกระจายเวชภัณฑ์ในเขตชุมชน',
        difficulty: 22,
        primaryStat: 'int',
        secondaryStat: 'vit',
        shortTermPreview: 'เพิ่มความปลอดภัยของเมืองและชื่อเสียงพลเรือน (MONEY +150, FAME +6)',
        longTermPreview: 'ลดความเสียหายของเมืองเมื่อเกิดเหตุฉุกเฉินจากเกต',
        successOutcome: {
          statChanges: { money: 150, fame: 6, int: 2, mood: 4 },
          worldChanges: { publicSafety: 3, stability: 2 },
          setFlags: ['p102_hnt_civil_defense_organizer'],
          narrativeText:
            'แผนการอพยพที่คุณช่วยวางระบบไว้ทำงานได้อย่างรวดเร็วและเป็นระเบียบ สมาคมและเทศบาลเมืองมอบโล่ประกาศเกียรติคุณให้คุณ'
        }
      },
      {
        id: 'c2',
        text: 'ออกตรวจตราแนวป้องกันรอบนอกและช่วยคุ้มกันขบวนอพยพ',
        difficulty: 26,
        primaryStat: 'vit',
        secondaryStat: 'sense',
        shortTermPreview: 'รับเบี้ยปฏิบัติการและแต้มผลงาน (MONEY +180, FAME +5, VIT +2)',
        longTermPreview: 'สร้างความเชื่อมั่นให้ชาวเมืองและหน่วยกู้ภัย',
        successOutcome: {
          statChanges: { money: 180, fame: 5, vit: 2, sense: 1 },
          worldChanges: { publicSafety: 2 },
          narrativeText:
            'การเฝ้าระวังอย่างใกล้ชิดของคุณช่วยให้ขบวนอพยพทั้งหมดเดินทางเข้าสู่เขตปลอดภัยได้โดยไร้ความสูญเสีย'
        }
      }
    ]
  },
  {
    id: 'p102_hnt_awakened_common_power_tactical_drill',
    title: 'การฝึกยุทธวิธีประยุกต์สำหรับผู้ตื่นพลังสายพื้นฐาน',
    world: 'hunter',
    category: 'training',
    minAgeMonths: 180,
    maxAgeMonths: 540,
    weight: 32,
    cooldownMonths: 18,
    packId: 'phase102_balance_content',
    tags: ['hunter', 'awakened', 'common_power_mastery'],
    descriptionTemplate:
      'ครูฝึกอาวุโสของสมาคมฮันเตอร์เปิดหลักสูตรพิเศษที่เน้นย้ำว่า ในเกตจริง ฮันเตอร์ที่เข้าใจจังหวะการใช้อีเธอร์ การอ่านสภาพแวดล้อม และการประสานงานเป็นทีม มักรอดชีวิตและทำผลงานได้ดีกว่าผู้ที่พึ่งพาแต่ระดับความหายากของพลัง',
    requirements: {
      minAgeYears: 15,
      requiresAwakened: true
    },
    choices: [
      {
        id: 'c1',
        text: 'ฝึกการสลับจังหวะเปิด-ปิดคลื่นอีเธอร์เฉพาะจุดเพื่อประหยัดพลังงานในการรบยืดเยื้อ',
        difficulty: 24,
        primaryStat: 'sense',
        secondaryStat: 'mana',
        shortTermPreview: 'เพิ่มความชำนาญพลังและประสาทสัมผัส (MANA +3, SENSE +2)',
        longTermPreview: 'ยกระดับประสิทธิภาพการต่อสู้ของพลังพื้นฐานให้เทียบเท่าแนวหน้า',
        successOutcome: {
          statChanges: { mana: 3, sense: 2, agi: 1 },
          grantSkillId: 'skill_mana_control',
          grantSkillExp: 30,
          setFlags: ['p102_hnt_tactical_ether_mastery'],
          narrativeText:
            'การควบคุมจังหวะคลื่นอีเธอร์ที่เฉียบคมทำให้คุณออกแรงน้อยลงแต่สร้างผลลัพธ์ในสนามฝึกได้สูงขึ้นอย่างชัดเจน'
        }
      },
      {
        id: 'c2',
        text: 'ฝึกการประสานงานในพื้นที่แคบและการอ่านสัญญาณมือร่วมกับสมาชิกปาร์ตี้',
        difficulty: 22,
        primaryStat: 'agi',
        secondaryStat: 'sense',
        shortTermPreview: 'เพิ่มความคล่องตัวและความเชื่อใจกับเพื่อนร่วมทีม (AGI +2, SENSE +2, FAME +2)',
        longTermPreview: 'เพิ่มโบนัสการทำงานเป็นทีมในการลงเกตจริง',
        successOutcome: {
          statChanges: { agi: 2, sense: 2, fame: 2 },
          npcEffects: {
            role: 'guildmate',
            affectionDelta: 6,
            trustDelta: 7
          },
          narrativeText:
            'การซักซ้อมจังหวะเข้าตีและถอยสลับตำแหน่งทำให้ทีมของคุณเคลื่อนไหวราวกับเป็นคนคนเดียวกัน'
        }
      }
    ]
  },
  {
    id: 'p102_hnt_high_rank_gate_suppression_operation',
    title: 'ปฏิบัติการปิดผนึกเกตระดับสูงของสมาคมฮันเตอร์',
    world: 'hunter',
    category: 'dungeon',
    minAgeMonths: 276,
    maxAgeMonths: 660,
    weight: 32,
    cooldownMonths: 22,
    packId: 'phase102_balance_content',
    tags: ['hunter', 'gate', 'rank_qualification'],
    descriptionTemplate:
      'สมาคมฮันเตอร์ประกาศระดมยอดฝีมือเข้าร่วมปฏิบัติการเคลียร์เกตระดับสูงที่มีความผันผวนของคลื่นอีเธอร์รุนแรง การเข้าร่วมและพิชิตภารกิจนี้เป็นหลักฐานสำคัญในการรับรองแรงก์ระดับสูง',
    requirements: {
      minAgeYears: 23,
      requiresAwakened: true,
      minStats: { vit: 48 }
    },
    choices: [
      {
        id: 'c1',
        text: 'เข้าร่วมหน่วยจู่โจมหลัก บุกทะลวงเข้าพิชิตบอสประจำแกนเกต',
        difficulty: 55,
        primaryStat: 'str',
        secondaryStat: 'sense',
        combatCheck: true,
        shortTermPreview: 'รับรางวัลสูงและบันทึกผลงานพิชิตเกตระดับสูง (MONEY +450, FAME +10)',
        longTermPreview: 'ปลดล็อกเงื่อนไขผลงานระดับ A/S สำหรับการประเมินเลื่อนแรงก์',
        successOutcome: {
          statChanges: { money: 450, fame: 10, str: 2, sense: 2 },
          setFlags: ['cleared_rank_a_dungeon', 'cleared_rank_s_dungeon'],
          narrativeText:
            'คุณประสานพลังเข้าโจมตีจุดตายของบอสประจำเกตจนแกนมิติสลายตัวลงอย่างสมบูรณ์ สมาคมบันทึกเกียรติประวัติการพิชิตเกตระดับสูงครั้งนี้ไว้ในแฟ้มประวัติของคุณ!'
        },
        failureOutcome: {
          statChanges: { hp: -14, money: 110, fame: 2 },
          narrativeText:
            'คลื่นพลังของบอสรุนแรงมาก คุณช่วยคุ้มกันทีมถอยร่นออกมาตั้งหลักที่แนวป้องกันด้านนอกได้อย่างปลอดภัย'
        }
      },
      {
        id: 'c2',
        text: 'รับหน้าที่หน่วยตรวจจับคลื่นมิติและสกัดกั้นมอนสเตอร์ที่พยายามหลุดออกจากแนวปะทะ',
        difficulty: 36,
        primaryStat: 'sense',
        secondaryStat: 'agi',
        shortTermPreview: 'รับค่าตอบแทนและชื่อเสียงอย่างรัดกุม (MONEY +250, FAME +5)',
        longTermPreview: 'สะสมผลงานสมาคมโดยไม่เสี่ยงบาดเจ็บหนัก',
        successOutcome: {
          statChanges: { money: 250, fame: 5, sense: 2, agi: 1 },
          setFlags: ['cleared_rank_a_dungeon'],
          narrativeText:
            'การสกัดกั้นที่แม่นยำของคุณทำให้แนวหลังของทีมจู่โจมปลอดภัยร้อยเปอร์เซ็นต์ จนภารกิจปิดเกตสำเร็จลุล่วง'
        }
      }
    ]
  },
  {
    id: 'p102_hnt_endgame_publish_tactical_ether_manual',
    title: 'การเรียบเรียงคู่มือยุทธวิธีอีเธอร์และหลักสูตรฮันเตอร์รุ่นใหม่',
    world: 'hunter',
    category: 'career',
    minAgeMonths: 564,
    maxAgeMonths: 960,
    weight: 38,
    cooldownMonths: 24,
    uniqueOncePerLife: true,
    packId: 'phase102_balance_content',
    tags: ['hunter', 'endgame', 'manual', 'legacy'],
    descriptionTemplate:
      'จากประสบการณ์หลายทศวรรษในยุคเกต คุณตัดสินใจรวบรวมข้อมูลการรับมือสภาพแวดล้อมในเกต การควบคุมคลื่นอีเธอร์ และบทเรียนการเอาชีวิตรอด มาจัดทำเป็นคู่มือมาตรฐานสำหรับคนรุ่นต่อไป',
    requirements: {
      minAgeYears: 47
    },
    choices: [
      {
        id: 'c1',
        text: 'ตีพิมพ์คู่มือยุทธวิธีและบันทึกเทคนิคเฉพาะตัวเก็บไว้ในคลังความรู้ของตระกูลและสมาคม',
        difficulty: 20,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'รับค่าลิขสิทธิ์และเกียรติยศระดับสูง (MONEY +240, FAME +8, MOOD +7)',
        longTermPreview: 'สร้างคู่มือวิชาที่ทายาทและศิษย์รุ่นหลังสามารถนำไปศึกษาต่อยอดได้',
        successOutcome: {
          statChanges: { money: 240, fame: 8, mood: 7, int: 2 },
          setFlags: ['p102_hnt_tactical_manual_published'],
          narrativeText:
            'คู่มือยุทธวิธีของคุณได้รับการบรรจุเป็นเอกสารอ้างอิงหลักของศูนย์ฝึก และสำเนาฉบับสมบูรณ์ถูกเก็บรักษาไว้เป็นมรดกความรู้ของตระกูล'
        }
      },
      {
        id: 'c2',
        text: 'จัดสัมมนาและฝึกอบรมภาคปฏิบัติให้ทายาทและเจ้าหน้าที่รุ่นใหม่โดยตรง',
        difficulty: 18,
        primaryStat: 'int',
        shortTermPreview: 'ถ่ายทอดประสบการณ์ตรงและสร้างสายสัมพันธ์ข้ามรุ่น (FAME +6, MOOD +8)',
        longTermPreview: 'เตรียมความพร้อมให้ผู้สืบทอดก่อนรับช่วงต่อ',
        successOutcome: {
          statChanges: { fame: 6, mood: 8, stress: -5 },
          npcEffects: {
            role: 'child',
            affectionDelta: 8,
            trustDelta: 8,
            memoryNote: 'ได้รับการฝึกอบรมยุทธวิธีและประสบการณ์ยุคเกตโดยตรง'
          },
          setFlags: ['p102_hnt_direct_successor_training'],
          narrativeText:
            'ผู้เรียนรุ่นใหม่และลูกหลานของคุณเข้าใจวิธีประเมินความเสี่ยงและเอาตัวรอดในยุคเกตได้อย่างลึกซึ้ง'
        }
      }
    ]
  },
  {
    id: 'p102_hnt_endgame_association_oversight_commissioner',
    title: 'การดำรงตำแหน่งกรรมการที่ปรึกษาอาวุโสแห่งสมาคมยุคเกต',
    world: 'hunter',
    category: 'faction',
    minAgeMonths: 648,
    maxAgeMonths: 1080,
    weight: 38,
    cooldownMonths: 24,
    uniqueOncePerLife: true,
    packId: 'phase102_balance_content',
    tags: ['hunter', 'endgame', 'advisor', 'guild'],
    descriptionTemplate:
      'เมื่อก้าวเข้าสู่วัย 54 ปีขึ้นไป สมาคมฮันเตอร์และสภาความมั่นคงเมืองเชิญคุณเข้าร่วมคณะกรรมการที่ปรึกษาอาวุโส เพื่อกำกับดูแลมาตรฐานความปลอดภัยของกิลด์และการคุ้มครองพลเรือน',
    requirements: {
      minAgeYears: 54
    },
    choices: [
      {
        id: 'c1',
        text: 'รับตำแหน่งที่ปรึกษาอาวุโส ผลักดันกฎเกณฑ์ความปลอดภัยและสวัสดิการผู้ปฏิบัติงาน',
        difficulty: 20,
        primaryStat: 'int',
        secondaryStat: 'fame',
        shortTermPreview: 'รับค่าตอบแทนที่ปรึกษาและบารมีในวงการ (MONEY +250, FAME +8, STRESS -6)',
        longTermPreview: 'สร้างเสถียรภาพให้วงการฮันเตอร์และเกียรติยศให้ตระกูล',
        successOutcome: {
          statChanges: { money: 250, fame: 8, stress: -6, mood: 6 },
          worldChanges: { publicSafety: 3, stability: 2 },
          setFlags: ['p102_hnt_senior_commissioner'],
          narrativeText:
            'มาตรฐานความปลอดภัยที่คุณผลักดันช่วยลดอัตราการบาดเจ็บของทีมสำรวจรุ่นใหม่ลงอย่างมาก ชื่อของคุณได้รับการยกย่องในฐานะเสาหลักของวงการ'
        }
      },
      {
        id: 'c2',
        text: 'ทำหน้าที่ที่ปรึกษากิตติมศักดิ์และค่อยๆ ส่งมอบงานบริหารให้ทายาทดูแลแทน',
        difficulty: 15,
        primaryStat: 'int',
        shortTermPreview: 'ลดความเหนื่อยล้าและเตรียมการสืบทอด (MONEY +140, HP +8, STRESS -10)',
        longTermPreview: 'ช่วยให้การเปลี่ยนผ่านสู่รุ่นลูกหลานเป็นไปอย่างราบรื่น',
        successOutcome: {
          statChanges: { money: 140, hp: 8, stress: -10, mood: 7 },
          setFlags: ['p102_hnt_honorary_advisor_transition'],
          narrativeText:
            'คุณค่อยๆ ถอยมาอยู่เบื้องหลังพร้อมคอยให้คำปรึกษาแก่ทายาท ทำให้การส่งไม้ต่อของครอบครัวมั่นคงและไร้รอยต่อ'
        }
      }
    ]
  },
  {
    id: 'p102_hnt_endgame_modern_dynasty_trust_and_retirement',
    title: 'การจัดตั้งกองทุนมรดกตระกูลและชีวิตวัยเกษียณในมหานคร',
    world: 'hunter',
    category: 'family',
    minAgeMonths: 720,
    maxAgeMonths: 1140,
    weight: 38,
    cooldownMonths: 24,
    uniqueOncePerLife: true,
    packId: 'phase102_balance_content',
    tags: ['hunter', 'endgame', 'retirement', 'inheritance'],
    descriptionTemplate:
      'ในวัย 60 ปีขึ้นไป คุณตัดสินใจจัดระเบียบทรัพย์สิน หุ้นกิจการ อุปกรณ์สำคัญ และบันทึกความรู้ของครอบครัวให้อยู่ในระบบกองทุนและพินัยกรรมที่ชัดเจน ก่อนใช้เวลาพักผ่อนในบั้นปลายชีวิต',
    requirements: {
      minAgeYears: 60
    },
    choices: [
      {
        id: 'c1',
        text: 'จัดตั้งข้อตกลงสืบทอดทรัพย์สินและกิจการอย่างเป็นธรรมพร้อมพูดคุยกับทายาททุกคน',
        difficulty: 16,
        primaryStat: 'int',
        secondaryStat: 'fame',
        shortTermPreview: 'สร้างความมั่นคงและความปรองดองในบ้าน (MOOD +9, STRESS -10, FAME +4)',
        longTermPreview: 'ส่งต่อทรัพย์สินและชื่อเสียงของตระกูลสู่รุ่นถัดไปอย่างสมบูรณ์',
        successOutcome: {
          statChanges: { mood: 9, stress: -10, fame: 4, hp: 6 },
          npcEffects: {
            role: 'child',
            affectionDelta: 8,
            trustDelta: 8,
            memoryNote: 'รับมอบแนวทางการดูแลกองทุนและมรดกของตระกูลยุคเกต'
          },
          setFlags: ['p102_hnt_dynasty_trust_established'],
          narrativeText:
            'การวางโครงสร้างมรดกที่โปร่งใสและเป็นระบบทำให้ลูกหลานทุกคนมั่นใจในอนาคต และพร้อมร่วมมือกันสืบทอดชื่อเสียงของตระกูลต่อไป'
        }
      },
      {
        id: 'c2',
        text: 'ใช้เวลาพักผ่อนดูแลสุขภาพและบันทึกเรื่องราวการผ่านยุคเกตแรกไว้ให้ลูกหลานอ่าน',
        difficulty: 12,
        primaryStat: 'vit',
        shortTermPreview: 'ฟื้นฟูสุขภาพกายใจในวัยชรา (HP +10, MOOD +10, STRESS -12)',
        longTermPreview: 'ทิ้งบันทึกประวัติศาสตร์ครอบครัวที่มีคุณค่าทางจิตใจสูง',
        successOutcome: {
          statChanges: { hp: 10, mood: 10, stress: -12 },
          setFlags: ['p102_hnt_first_gate_memoir_completed'],
          narrativeText:
            'บันทึกความทรงจำตั้งแต่ยุคก่อนเกตแรกจนถึงปัจจุบันกลายเป็นหนังสือเล่มสำคัญที่ลูกหลานในตระกูลเปิดอ่านด้วยความภาคภูมิใจ'
        }
      }
    ]
  }
];

export const PHASE102_ALL_30_EVENTS: GameEventDefinition[] = [
  ...PHASE102_COMMON_EVENTS,
  ...PHASE102_ISEKAI_EVENTS,
  ...PHASE102_HUNTER_EVENTS
];
