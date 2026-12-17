import { GameEventDefinition } from '../../types/game';

export const HUNTER_EVENTS: GameEventDefinition[] = [
  // =====================================================
  // MANDATORY MILESTONES: AGE 12 & AGE 15
  // =====================================================
  {
    id: 'hunter_milestone_age12',
    title: 'วันอุบัติการณ์: รอยแยกเกตแรกเปิดออกเหนือฟากฟ้า!',
    world: 'hunter',
    category: 'awakening',
    descriptionTemplate:
      'เมื่อ {playerName} อายุครบ 12 ปี โลกยุคปัจจุบันที่เคยสงบสุขก็เปลี่ยนไปตลอดกาล! ท้องฟ้าเหนือมหานคร {cityName} ฉีกขาดออกเป็น "Gate" สีครามขนาดมหึมา ฝูงมอนสเตอร์ทะลักออกมาพร้อมคลื่นอนุภาคอีเธอร์ที่ปลุกให้มนุษย์บางส่วน "ตื่นพลัง" เป็น Hunter!',
    requirements: { exactAgeYears: 12, exactAgeMonthsMod12: 0 },
    weight: 1000,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_hunter_awaken_resonate',
        text: 'ควบคุมคลื่นพลังงานอีเธอร์ที่เพิ่งตื่นขึ้นและเรียนรู้แก่นพลังของตนเอง!',
        requirements: { requiredFlags: ['hunter_awakened'] },
        difficulty: 0,
        primaryStat: 'mana',
        secondaryStat: 'sense',
        shortTermPreview: 'ยืนยันการตื่นพลัง (Awakening) และปลดล็อกทักษะประจำสายพลังเริ่มต้น',
        longTermPreview: 'เตรียมความพร้อมก่อนขึ้นทะเบียนฮันเตอร์อย่างเป็นทางการเมื่ออายุ 15 ปี',
        successOutcome: {
          statChanges: { mana: 8, str: 4, agi: 4, sense: 5, mood: 15, hp: -4, stress: 5 },
          setFlags: ['hunter_awakened', 'survived_first_gate_day'],
          grantSkillId: 'skill_ether_control',
          grantSkillExp: 45,
          narrativeText: 'ดวงตาของ {playerName} เปล่งแสงสีฟ้าคมกริบ! เครื่องวัดคลื่นอีเธอร์ของศูนย์อพยพส่งเสียงร้องเตือนว่าคุณคือ "ผู้ตื่นพลัง" พร้อมพลัง "{blessingName}"!'
        }
      },
      {
        id: 'c_hunter_force_touch_shard',
        text: 'หลอมรวมเศษคริสตัลเกตที่ตกลงมาใกล้ตัวเพื่อเร่งระดับพลังตื่นรู้!',
        requirements: { requiredFlags: ['hunter_awakened'] },
        difficulty: 35,
        primaryStat: 'vit',
        secondaryStat: 'luck',
        shortTermPreview: 'เสี่ยงบาดเจ็บจากรังสีเกต แต่เพิ่มค่าพลังเริ่มต้นของผู้ตื่นพลัง',
        longTermPreview: 'เริ่มต้นเส้นทางผู้ตื่นพลังด้วยพลังรบและความชำนาญการต่อสู้ที่สูงขึ้น',
        successOutcome: {
          statChanges: { hp: -8, mana: 10, str: 6, sense: 6, fame: 5 },
          setFlags: ['hunter_awakened', 'survived_first_gate_day'],
          grantSkillId: 'skill_cqc_combat',
          grantSkillExp: 50,
          narrativeText: 'พลังงานดิบจากคริสตัลเกตทะลวงเข้าสู่แก่นอีเธอร์ของคุณโดยตรง! พลังตื่นรู้ของคุณควบแน่นและทรงอานุภาพยิ่งกว่าผู้ตื่นพลังทั่วไป!'
        },
        failureOutcome: {
          statChanges: { hp: -16, mana: 5, vit: 3 },
          setFlags: ['hunter_awakened', 'survived_first_gate_day'],
          narrativeText: 'คลื่นพลังงานดิบสะท้อนกลับจนคุณบาดเจ็บเล็กน้อย แต่แก่นพลังตื่นรู้ของคุณยังคงทำงานอย่างสมบูรณ์'
        }
      },
      {
        id: 'c_hunter_evacuate_study',
        text: 'พาครอบครัวอพยพเข้าหลุมหลบภัยและเรียนรู้การเอาชีวิตรอดในยุคสมัยแห่งเกต',
        difficulty: 0,
        shortTermPreview: 'ปลอดภัยไร้บาดแผล เตรียมพร้อมสำหรับโลกยุคใหม่ (เครียดจากภาวะอพยพ)',
        longTermPreview: 'คนธรรมดาสามารถก้าวหน้าในสายนักวิจัย เจ้าหน้าที่สมาคม นักธุรกิจ หรือตื่นพลังภายหลัง (Late Awakening) ได้',
        successOutcome: {
          statChanges: { int: 8, sense: 5, mood: 8, luck: 4, stress: 4, fame: -1 },
          setFlags: ['survived_first_gate_day'],
          grantSkillId: 'skill_scholarship',
          grantSkillExp: 45,
          narrativeText: 'คุณพาครอบครัวหลบภัยได้อย่างปลอดภัย และเฝ้ามองยุคสมัยใหม่ที่แม้แต่คนที่ไม่ใช่ฮันเตอร์ก็สามารถกุมอำนาจผ่านความรู้ เทคโนโลยี และธุรกิจหินเวทได้'
        }
      }
    ]
  },
  {
    id: 'hunter_milestone_age15',
    title: 'ทางแยกอาชีพยุคสมัยแห่งเกตและสมาคมฮันเตอร์',
    world: 'hunter',
    category: 'milestone',
    descriptionTemplate:
      '3 ปีหลังเหตุการณ์เกตแรกเปิด โลกได้จัดตั้งสมาคมฮันเตอร์และอุตสาหกรรมหินเวทขึ้นอย่างสมบูรณ์ บัดนี้ {playerName} อายุครบ 15 ปี ถึงเวลาเลือกเส้นทางชีวิตในโลกยุคใหม่!',
    requirements: { exactAgeYears: 15, exactAgeMonthsMod12: 0 },
    weight: 1000,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_hunter_path_licensed',
        text: 'ขึ้นทะเบียนเป็นฮันเตอร์อิสระอย่างเป็นทางการกับสมาคม',
        requirements: { requiredFlags: ['hunter_awakened'] },
        difficulty: 0,
        shortTermPreview: 'เริ่มต้นอาชีพฮันเตอร์อิสระพร้อมใบอนุญาตลงเกต',
        longTermPreview: 'สามารถเข้าเคลียร์เกต ไต่แรงก์สู่ระดับ S และเป็นมาสเตอร์กิลด์',
        successOutcome: {
          changeCareerId: 'hunter_licensed_e',
          statChanges: { str: 5, agi: 5, fame: 6, mood: 10, hp: -4, stress: 5 },
          setFlags: ['chose_first_career'],
          narrativeText: 'คุณได้รับบัตรประจำตัวฮันเตอร์แม่เหล็กจากสมาคม พร้อมก้าวเข้าสู่สมรภูมิในรอยแยกมิติ!'
        }
      },
      {
        id: 'c_hunter_path_porter',
        text: 'สมัครเป็นพอร์ตเตอร์แบกสัมภาระและเก็บกู้หินเวทในทีมเรด',
        difficulty: 0,
        shortTermPreview: 'เริ่มต้นอาชีพพอร์ตเตอร์ (แม้ไม่ตื่นพลังก็เข้าเกตได้)',
        longTermPreview: 'สะสมเงินทุน ประสบการณ์ดันเจี้ยน และมีโอกาสตื่นพลังภายหลัง',
        successOutcome: {
          changeCareerId: 'hunter_porter',
          statChanges: { vit: 6, str: 4, sense: 4, money: 80, hp: -5, stress: 4 },
          setFlags: ['chose_first_career'],
          grantSkillId: 'skill_gate_cartography',
          grantSkillExp: 40,
          narrativeText: 'คุณแบกเป้สนามขนาดใหญ่ก้าวตามหลังทีมฮันเตอร์เข้าสู่เกต เรียนรู้การเอาชีวิตรอดและเก็บเกี่ยวหินเวทจากแนวหลัง!'
        }
      },
      {
        id: 'c_hunter_path_assoc_research',
        text: 'เข้าฝึกงานกับศูนย์วิจัยเกตและสมาคมฮันเตอร์สายวิชาการ',
        difficulty: 0,
        shortTermPreview: 'เตรียมความพร้อมสู่สายนักวิจัยเกตและเจ้าหน้าที่สมาคม',
        longTermPreview: 'ก้าวหน้าด้วยสติปัญญาและเทคโนโลยีหินเวทโดยไม่ต้องเสี่ยงตายแนวหน้า',
        successOutcome: {
          changeCareerId: 'hunter_porter',
          statChanges: { int: 8, sense: 5, money: 90, stress: 5 },
          setFlags: ['chose_first_career', 'research_intern_track'],
          grantSkillId: 'skill_core_engineering',
          grantSkillExp: 50,
          narrativeText: 'คุณเริ่มต้นทำงานภาคสนามเก็บตัวอย่างแร่อีเธอร์และวิเคราะห์คลื่นเกต ปูทางสู่ตำแหน่งนักวิจัยและผู้บริหารสมาคม!'
        }
      },
      {
        id: 'c_hunter_path_business_civilian',
        text: 'มุ่งเน้นเรียนสายบริหารและทำงานธุรกิจพลเรือนในเมือง',
        difficulty: 0,
        shortTermPreview: 'ได้รับเงินทุนตั้งต้น 120 เหรียญ และพัฒนาทักษะการเงิน',
        longTermPreview: 'มุ่งสู่เส้นทางนักธุรกิจอุตสาหกรรมหินเวทและมหาเศรษฐีกลุ่มทุน',
        successOutcome: {
          changeCareerId: 'hunter_porter',
          statChanges: { money: 120, int: 6, luck: 4, mood: 8, stress: 4, fame: -1 },
          setFlags: ['chose_first_career', 'civilian_business_track'],
          grantSkillId: 'skill_finance',
          grantSkillExp: 50,
          narrativeText: 'คุณเล็งเห็นว่าในยุคที่ฮันเตอร์ต้องการอาวุธและโพชั่น ผู้ที่กุมตลาดการค้าคือผู้ชนะที่แท้จริง!'
        }
      }
    ]
  },

  // =====================================================
  // HUNTER CHAIN 1: วิหารซ้อนมิติและการตื่นพลังซ้ำ (3 Steps)
  // =====================================================
  {
    id: 'hunter_chain_double_1',
    title: 'ประตูลับด้านหลังห้องบอสเกตระดับต่ำ',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_double_dungeon',
    chainStep: 1,
    descriptionTemplate:
      'ระหว่างการสำรวจเกตในเขต {cityName} หลังจากบอสประจำดันเจี้ยนล้มลง {playerName} สังเกตเห็นผนังหินด้านหลังแตกออก เผยให้เห็นทางเดินมืดมิดสู่ "ดันเจี้ยนซ้อนมิติ" ที่เครื่องวัดของสมาคมตรวจไม่พบ!',
    requirements: { minAgeYears: 15, prerequisiteFlags: ['hunter_awakened'] },
    weight: 28,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_double_enter_altar',
        text: 'ก้าวเข้าไปสำรวจโถงวิหารซ้อนมิติด้วยความระมัดระวัง',
        difficulty: 45,
        primaryStat: 'sense',
        secondaryStat: 'int',
        shortTermPreview: 'เสี่ยงชีวิตกับกับดักรูปปั้นศิลาโบราณ',
        longTermPreview: 'เปิดโอกาสตื่นพลังซ้ำ (Re-Awakening) หรือปลุกพลังที่หลับใหล!',
        successOutcome: {
          statChanges: { sense: 6, mana: 8, int: 4 },
          setFlags: ['survived_double_altar'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'ระบบปริศนาจากวิหารซ้อนมิติเริ่มปรับโครงสร้างร่างกายของคุณ',
            forcedEventId: 'hunter_chain_double_2'
          },
          narrativeText: 'คุณไขปริศนาบัญญัติศิลาในห้องโถงลับได้ทันก่อนที่รูปปั้นยักษ์จะสังหารหมู่ และได้รับตราสัญลักษณ์เรืองแสงฝังเข้าสู่ดวงตา!'
        },
        failureOutcome: {
          statChanges: { hp: -28, stress: 12, mana: 5 },
          setFlags: ['survived_double_altar'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'พลังงานปริศนาจากวิหารซ้อนมิติตื่นขึ้นในยามคับขัน',
            forcedEventId: 'hunter_chain_double_2'
          },
          narrativeText: 'ลำแสงจากรูปปั้นศิลาเผาผลาญโถงวิหาร คุณคลานหนีรอดออกมาในสภาพปางตายพร้อมพลังงานประหลาดที่แทรกซึมเข้าสู่หัวใจ!'
        }
      },
      {
        id: 'c_double_report_exit',
        text: 'รีบถอยออกจากเกตทันทีและแจ้งสมาคมฮันเตอร์มาปิดผนึก',
        difficulty: 0,
        shortTermPreview: 'ปลอดภัย 100% และได้รับเงินรางวัลแจ้งเบาะแส 200 เหรียญ',
        longTermPreview: 'ไม่เสี่ยงตายในวิหารลับ',
        successOutcome: {
          statChanges: { money: 200, fame: 6, stress: 3, mood: -2 },
          narrativeText: 'สมาคมฮันเตอร์ส่งทีมผู้ตรวจการระดับสูงมาปิดผนึกเกตวิปริตและสอบปากคำคุณก่อนมอบเงินรางวัล แม้คุณจะอดเสียดายปริศนาที่ทิ้งไว้เบื้องหลังไม่ได้'
        }
      }
    ]
  },
  {
    id: 'hunter_chain_double_2',
    title: 'การตื่นพลังครั้งที่สอง (Re-Awakening Phenomenon)',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_double_dungeon',
    chainStep: 2,
    descriptionTemplate:
      'แก่นพลังงานจากวิหารซ้อนมิติในร่างของ {playerName} ปะทุขึ้นถึงขีดสุด! เส้นเลือดทั่วร่างเรืองแสงสีครามเข้มข้น ทำลายขีดจำกัดเดิมของมนุษย์อย่างสิ้นเชิง!',
    requirements: { minAgeYears: 17, prerequisiteFlags: ['survived_double_altar'] },
    weight: 90,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_reawaken_embrace',
        text: 'หลอมรวมแก่นพลังงานและก้าวข้ามขีดจำกัดสายเลือด!',
        difficulty: 0,
        shortTermPreview: 'ตื่นพลังสมบูรณ์และค่าสถานะทุกด้านพุ่งทะยาน',
        longTermPreview: 'สามารถเติบโตไร้ขีดจำกัดและเข้าสู่วิหารชั้นในสุดได้',
        successOutcome: {
          statChanges: { str: 8, agi: 8, mana: 12, sense: 8, vit: 6, mood: 15, hp: -10, stress: 8 },
          setFlags: ['hunter_awakened', 'reawakened_anomaly'],
          grantSkillId: 'skill_awakened_burst',
          grantSkillExp: 70,
          scheduleConsequence: {
            delayMonths: 36,
            description: 'กุญแจมิติสีดำนำทางคุณกลับไปตัดสินชะตากับผู้สร้างวิหาร',
            forcedEventId: 'hunter_chain_double_3'
          },
          narrativeText: 'เมื่อคุณก้าวเข้าเครื่องวัดพลังของสมาคมอีกครั้ง หน้าจอดิจิทัลถึงกับแตกร้าวด้วยค่าพลังที่พุ่งทะลุเพดานเดิม!'
        }
      }
    ]
  },
  {
    id: 'hunter_chain_double_3',
    title: 'บัลลังก์แห่งผู้คุมกฎวิหารมิติ',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_double_dungeon',
    chainStep: 3,
    descriptionTemplate:
      '{playerName} ใช้กุญแจมิติเปิดประตูกลับเข้าสู่วิหารซ้อนมิติอีกครั้ง เพื่อเผชิญหน้ากับ "สถาปนิกศิลาผู้สร้างระบบ" และชิงอำนาจควบคุมมิติมาเป็นของตน!',
    requirements: { minAgeYears: 20, prerequisiteFlags: ['reawakened_anomaly'] },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_defeat_architect',
        text: 'โค่นสถาปนิกศิลาและยึดครองหัวใจมิติสีดำ',
        difficulty: 70,
        primaryStat: 'str',
        secondaryStat: 'mana',
        combatCheck: true,
        shortTermPreview: 'ศึกตัดสินกับบอสลับระดับ S',
        longTermPreview: 'ได้รับยุทธภัณฑ์ระดับตำนานและพลังระดับยุทธศาสตร์ชาติ',
        successOutcome: {
          statChanges: { str: 10, agi: 10, mana: 14, fame: 28, money: 1500 },
          setFlags: ['sovereign_of_hidden_temple'],
          grantEquipment: {
            id: 'eq_architect_void_blade',
            name: 'คมเขี้ยวสุญญากาศแห่งสถาปนิกมิติ',
            description: 'ศัสตราระดับ S ที่สามารถกรีดเปิดรอยแยกมิติและดูดกลืนพลังอีเธอร์ของศัตรู',
            slot: 'weapon',
            rank: 'S',
            powerBonus: 135,
            statBonuses: { str: 18, agi: 16, mana: 16 },
            value: 6000
          },
          narrativeText: 'รูปปั้นสถาปนิกพังทลายลงแทบเท้าของคุณ หัวใจมิติสีดำหลอมรวมเป็นหนึ่งเดียวกับคุณอย่างสมบูรณ์!'
        },
        failureOutcome: {
          statChanges: { hp: -35, mana: 6, str: 4 },
          narrativeText: 'การปะทะรุนแรงจนวิหารมิติถล่มลงมา คุณหนีออกมาได้ทันพร้อมพลังที่เพิ่มขึ้นแต่พลาดการครอบครองศัสตราหลัก'
        }
      }
    ]
  },

  // =====================================================
  // HUNTER CHAIN 2: พายุหิมะมรณะในเรดเกต (3 Steps)
  // =====================================================
  {
    id: 'hunter_chain_redgate_1',
    title: 'ประตูเกตเปลี่ยนเป็นสีแดงฉาน (Red Gate Incident)',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_red_gate',
    chainStep: 1,
    descriptionTemplate:
      'ทันทีที่ทีมสำรวจซึ่งมี {playerName} ร่วมเดินทางก้าวผ่านประตูเกตปกติ ประตูด้านหลังก็เปลี่ยนเป็นสีแดงเลือดและปิดตาย! พวกคุณถูกขังอยู่ในโลกหิมะเยือกแข็งที่เวลาเดินเร็วกว่าโลกภายนอก!',
    requirements: { minAgeYears: 16 },
    weight: 40,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_redgate_lead_camp',
        text: 'ตั้งสติรวบรวมผู้รอดชีวิต ขุดถ้ำหิมะและก่อไฟสร้างค่ายพักแรม',
        difficulty: 40,
        primaryStat: 'sense',
        secondaryStat: 'int',
        shortTermPreview: 'รักษาชีวิตสมาชิกในทีมจากความหนาวเหน็บ',
        longTermPreview: 'เตรียมพร้อมรับมือฝูงอสูรหิมะในวันที่สอง',
        successOutcome: {
          statChanges: { sense: 5, vit: 4, fame: 8 },
          setFlags: ['trapped_in_red_gate'],
          grantSkillId: 'skill_gate_cartography',
          grantSkillExp: 50,
          scheduleConsequence: {
            delayMonths: 1,
            description: 'ฝูงเยติและเสือขาวเยือกแข็งบุกโจมตีค่ายในเรดเกต',
            forcedEventId: 'hunter_chain_redgate_2'
          },
          narrativeText: 'ภาวะผู้นำที่เยือกเย็นของคุณทำให้ทุกคนในทีมไม่สติแตก และผ่านคืนแรกท่ามกลางพายุหิมะมาได้'
        },
        failureOutcome: {
          statChanges: { hp: -15, stress: 10 },
          setFlags: ['trapped_in_red_gate'],
          scheduleConsequence: {
            delayMonths: 1,
            description: 'การปะทะในเรดเกตวันที่สอง',
            forcedEventId: 'hunter_chain_redgate_2'
          },
          narrativeText: 'ความหนาวเหน็บกัดกินพลังชีวิตของทีมไปบางส่วนก่อนจะหาถ้ำหลบพายุเจอ'
        }
      }
    ]
  },
  {
    id: 'hunter_chain_redgate_2',
    title: 'เสียงคำรามของฝูงอสูรหิมะท่ามกลางพายุ',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_red_gate',
    chainStep: 2,
    descriptionTemplate:
      'เสบียงในเรดเกตใกล้หมดลง และฝูงหมีขาวเกราะน้ำแข็งได้ตามกลิ่นมนุษย์มาล้อมถ้ำที่พักของ {playerName}!',
    requirements: { minAgeYears: 16, prerequisiteFlags: ['trapped_in_red_gate'] },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_redgate_ambush_beasts',
        text: 'วางกับดักถล่มหิมะและนำทีมเข้าสังหารฝูงอสูรเพื่อชิงเนื้อและหินเวท',
        difficulty: 55,
        primaryStat: 'str',
        secondaryStat: 'sense',
        combatCheck: true,
        shortTermPreview: 'เปลี่ยนผู้ล่าให้เป็นเสบียงอาหาร',
        longTermPreview: 'เปิดทางสู่รังบอสเพื่อปลดล็อกทางออกเรดเกต',
        successOutcome: {
          statChanges: { str: 5, agi: 4, vit: 4, mood: 8 },
          setFlags: ['red_gate_boss_located'],
          scheduleConsequence: {
            delayMonths: 1,
            description: 'ศึกตัดสินกับบอสเรดเกตเพื่อเปิดประตูกลับโลกเดิม',
            forcedEventId: 'hunter_chain_redgate_3'
          },
          narrativeText: 'แผนถล่มหิมะของคุณฝังฝูงอสูรไปครึ่งหนึ่ง ก่อนที่คุณจะตามไปเก็บกวาดและได้ตำแหน่งรังของบอสใหญ่!'
        },
        failureOutcome: {
          statChanges: { hp: -25, stress: 10 },
          setFlags: ['red_gate_boss_located'],
          scheduleConsequence: {
            delayMonths: 1,
            description: 'ทางเดียวที่จะรอดคือต้องโค่นบอสเรดเกต',
            forcedEventId: 'hunter_chain_redgate_3'
          },
          narrativeText: 'การปะทะดุเดือดจนคุณบาดเจ็บหลายแห่ง แต่ทีมก็ยังพยุงกันมุ่งหน้าสู่รังบอสซึ่งเป็นทางออกเดียว'
        }
      }
    ]
  },
  {
    id: 'hunter_chain_redgate_3',
    title: 'ทลายกรงขังเยือกแข็ง: โค่นล้มราชันย์เอลฟ์น้ำแข็ง',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_red_gate',
    chainStep: 3,
    descriptionTemplate:
      'เบื้องหน้าของ {playerName} คือบอสผู้คุมเรดเกต "บารูก้า ราชันย์นักรบน้ำแข็ง" หากไม่สังหารมัน ประตูมิติจะไม่มีวันเปิดออก!',
    requirements: { minAgeYears: 16, prerequisiteFlags: ['red_gate_boss_located'] },
    weight: 98,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_redgate_slay_boss',
        text: 'ทุ่มพลังทั้งหมดเข้าดวลเดี่ยวตัดศีรษะบอสเรดเกต!',
        difficulty: 62,
        primaryStat: 'str',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'เคลียร์เรดเกตและพาผู้รอดชีวิตกลับสู่โลกจริง',
        longTermPreview: 'กลายเป็นฮีโร่พาดหัวข่าวหน้าหนึ่งและรับเงินชดเชยก้อนโต',
        successOutcome: {
          statChanges: { money: 900, fame: 25, str: 6, agi: 6, mood: 20 },
          setFlags: ['cleared_red_gate_hero'],
          worldChanges: { gateActivity: -8, publicSafety: 8 },
          narrativeText: 'เมื่อร่างของบอสน้ำแข็งแตกสลาย ประตูมิติสีฟ้าก็เปิดออก! นักข่าวและเจ้าหน้าที่สมาคมที่รออยู่ด้านนอกต่างโห่ร้องต้อนรับการกลับมาของพวกคุณราวกับปาฏิหาริย์!'
        },
        failureOutcome: {
          statChanges: { hp: -35, money: 300, fame: 12 },
          narrativeText: 'คุณและสมาชิกทีมทุกคนรุมโจมตีแลกชีวิตจนบอสล้มลงในวินาทีสุดท้าย พวกคุณถูกหามส่งโรงพยาบาลทันทีที่ก้าวพ้นประตูเกต'
        }
      }
    ]
  },

  // =====================================================
  // HUNTER CHAIN 3: แผนลับองค์กรอีคลิปส์ (3 Steps)
  // =====================================================
  {
    id: 'hunter_chain_eclipse_1',
    title: 'ยาบูสเตอร์หินเวทผิดกฎหมายในตลาดมืด',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_eclipse',
    chainStep: 1,
    descriptionTemplate:
      'ในเขตสลัมของ {cityName} {playerName} พบกลุ่มชายชุดดำของ "องค์กรลับอีคลิปส์" กำลังแจกจ่ายแคปซูลผงหินเวทสีม่วงที่เพิ่มพลังชั่วคราวแต่ทำให้ผู้เสพกลายสภาพเป็นมอนสเตอร์คลั่ง!',
    requirements: { minAgeYears: 17 },
    weight: 38,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_eclipse_seize_samples',
        text: 'เข้าสกัดกั้นและยึดตัวอย่างแคปซูลส่งให้ฝ่ายสืบสวนสมาคมฮันเตอร์',
        difficulty: 45,
        primaryStat: 'agi',
        secondaryStat: 'str',
        combatCheck: true,
        shortTermPreview: 'รับเงินรางวัลสืบสวนและเปิดโปงเครือข่ายยาหินเวท',
        longTermPreview: 'เปิดสายภารกิจกวาดล้างองค์กรอีคลิปส์',
        successOutcome: {
          statChanges: { money: 250, fame: 10, sense: 3 },
          setFlags: ['investigating_eclipse'],
          worldChanges: { publicSafety: 4 },
          scheduleConsequence: {
            delayMonths: 30,
            description: 'พบพิกัดห้องทดลองลับขององค์กรอีคลิปส์',
            forcedEventId: 'hunter_chain_eclipse_2'
          },
          narrativeText: 'คุณรวบตัวผู้ค้ายาและยึดกระเป๋าตัวอย่างแคปซูลส่งให้ผู้ตรวจการสมาคมได้สำเร็จ!'
        },
        failureOutcome: {
          statChanges: { hp: -16, sense: 2 },
          setFlags: ['investigating_eclipse'],
          scheduleConsequence: {
            delayMonths: 30,
            description: 'ร่องรอยขององค์กรอีคลิปส์ปรากฏขึ้นอีกครั้ง',
            forcedEventId: 'hunter_chain_eclipse_2'
          },
          narrativeText: 'คนร้ายจุดระเบิดควันหนีไปได้ แต่ทำหลอดตัวอย่างยาตกไว้ให้คุณนำไปตรวจสอบต่อ'
        }
      }
    ]
  },
  {
    id: 'hunter_chain_eclipse_2',
    title: 'ห้องทดลองใต้ดินและเกตเทียมมนุษย์สร้าง',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_eclipse',
    chainStep: 2,
    descriptionTemplate:
      'จากการแกะรอยแคปซูลหินเวท {playerName} ค้นพบศูนย์วิจัยร้างใต้ดินที่องค์กรอีคลิปส์กำลังทดลองสร้าง "เกตเทียม" เพื่อใช้มอนสเตอร์เป็นอาวุธก่อการร้าย!',
    requirements: { minAgeYears: 19, prerequisiteFlags: ['investigating_eclipse'] },
    weight: 85,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_raid_eclipse_lab',
        text: 'บุกทลายห้องทดลองและดาวน์โหลดข้อมูลผู้บงการสูงสุด',
        difficulty: 56,
        primaryStat: 'int',
        secondaryStat: 'sense',
        combatCheck: true,
        shortTermPreview: 'หยุดยั้งเครื่องกำเนิดเกตเทียมและได้ข้อมูลลับสุดยอด',
        longTermPreview: 'นำไปสู่ศึกสุดท้ายกับหัวหน้าองค์กรอีคลิปส์',
        successOutcome: {
          statChanges: { money: 450, fame: 16, int: 4, sense: 4 },
          setFlags: ['destroyed_eclipse_lab'],
          worldChanges: { threatLevel: -6, publicSafety: 6 },
          scheduleConsequence: {
            delayMonths: 36,
            description: 'ปฏิบัติการขั้นเด็ดขาดถอนรากถอนโคนองค์กรอีคลิปส์',
            forcedEventId: 'hunter_chain_eclipse_3'
          },
          narrativeText: 'คุณทำลายแกนพลังงานของเครื่องสร้างเกตเทียมและกู้ไฟล์รายชื่อฐานบัญชาการหลักออกมาได้ครบถ้วน!'
        }
      }
    ]
  },
  {
    id: 'hunter_chain_eclipse_3',
    title: 'ศึกตัดสินบนยอดตึกระฟ้า: ปิดฉากองค์กรอีคลิปส์',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_eclipse',
    chainStep: 3,
    descriptionTemplate:
      'หัวหน้าใหญ่องค์กรอีคลิปส์พยายามเปิดเกตระดับ A ใจกลางมหานคร {cityName} เพื่อทำลายล้างเมือง {playerName} คือผู้ที่บุกขึ้นไปถึงดาดฟ้าตึกบัญชาการเป็นคนแรก!',
    requirements: { minAgeYears: 21, prerequisiteFlags: ['destroyed_eclipse_lab'] },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_stop_eclipse_leader',
        text: 'เข้าปะทะและทำลายอุปกรณ์เปิดเกตก่อนที่จะเกิดดันเจี้ยนเบรกกลางเมือง!',
        difficulty: 68,
        primaryStat: 'str',
        secondaryStat: 'sense',
        combatCheck: true,
        shortTermPreview: 'ปกป้องประชากรนับล้านในมหานคร',
        longTermPreview: 'ได้รับเหรียญกล้าหาญสูงสุดและเงินรางวัล 1,800 เหรียญ',
        successOutcome: {
          statChanges: { money: 1800, fame: 32, str: 6, sense: 6, mood: 22 },
          setFlags: ['savior_of_metropolis'],
          worldChanges: { stability: 18, publicSafety: 20, threatLevel: -18, economy: 12 },
          narrativeText: 'คุณโค่นหัวหน้าองค์กรอีคลิปส์และหยุดการเปิดเกตสีแดงเหนือตึกระฟ้าได้ทันเวลา เสียงเฮลิคอปเตอร์ถ่ายทอดสดวีรกรรมของคุณไปทั่วโลก!'
        },
        failureOutcome: {
          statChanges: { hp: -35, fame: 14, money: 500 },
          worldChanges: { stability: 5 },
          narrativeText: 'คุณเอาตัวเข้าแลกทำลายเครื่องส่งสัญญาณจนบาดเจ็บสาหัส ก่อนที่หน่วยจู่โจมของสมาคมจะตามมารวบตัวหัวหน้าคนร้าย'
        }
      }
    ]
  },

  // =====================================================
  // HUNTER CHAIN 4: สงครามสัมปทานพลังงานอีเธอร์ (3 Steps)
  // =====================================================
  {
    id: 'hunter_chain_corp_1',
    title: 'การค้นพบแร่อีเธอร์บริสุทธิ์สีทองคำขาว',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_corp_war',
    chainStep: 1,
    descriptionTemplate:
      '{playerName} ได้รับข้อมูลสายแร่อีเธอร์บริสุทธิ์รูปแบบใหม่จากเกตในเขตอุตสาหกรรม ซึ่งสามารถใช้ผลิตแบตเตอรี่พลังงานสะอาดมูลค่ามหาศาล!',
    requirements: { minAgeYears: 18 },
    weight: 40,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_corp_patent_ore',
        text: 'จดสิทธิบัตรกระบวนการสกัดแร่และตั้งบริษัทร่วมทุน (จ่าย 150)',
        requirements: { minMoney: 150 },
        difficulty: 38,
        primaryStat: 'int',
        shortTermPreview: 'ลงทุน 150 เหรียญเพื่อถือครองสิทธิ์เทคโนโลยีพลังงานเกต',
        longTermPreview: 'ก้าวเข้าสู่สมรภูมิธุรกิจหินเวทระดับประเทศ',
        successOutcome: {
          statChanges: { money: 300, int: 4, fame: 8 },
          setFlags: ['holds_ether_patent'],
          grantSkillId: 'skill_core_engineering',
          grantSkillExp: 50,
          scheduleConsequence: {
            delayMonths: 36,
            description: 'กลุ่มทุนใหญ่เริ่มเปิดศึกชิงส่วนแบ่งตลาดพลังงานอีเธอร์',
            forcedEventId: 'hunter_chain_corp_2'
          },
          narrativeText: 'สิทธิบัตรของคุณได้รับการอนุมัติและสร้างผลกำไรก้อนแรกอย่างรวดเร็ว!'
        }
      },
      {
        id: 'c_corp_sell_rights_now',
        text: 'ขายข้อมูลสายแร่ให้กลุ่มทุนโนวาอีเธอร์แลกเงินสดทันที',
        difficulty: 0,
        shortTermPreview: 'รับเงินสด 350 เหรียญโดยไม่ต้องบริหารเอง',
        longTermPreview: 'ยุติบทบาทเจ้าของสิทธิบัตร',
        successOutcome: {
          statChanges: { money: 350, fame: -2 },
          narrativeText: 'คุณรับเช็คเงินสดก้อนงามและปล่อยให้บริษัทยักษ์ใหญ่ไปบริหารความเสี่ยงกันเอง ทิ้งชื่อเสียงในฐานะผู้บุกเบิกให้กลุ่มทุนครอบครอง'
        }
      }
    ]
  },
  {
    id: 'hunter_chain_corp_2',
    title: 'ศึกทุ่มตลาดและแรงกดดันจากกลุ่มทุนยักษ์ใหญ่',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_corp_war',
    chainStep: 2,
    descriptionTemplate:
      'กลุ่มทุนคู่แข่งพยายามบีบซื้อกิจการสิทธิบัตรอีเธอร์ของ {playerName} ด้วยการตัดราคาและบล็อกโควตาสัมปทานเกต!',
    requirements: { minAgeYears: 20, prerequisiteFlags: ['holds_ether_patent'] },
    weight: 85,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_corp_counter_alliance',
        text: 'จับมือกับสมาคมฮันเตอร์และกิลด์อิสระเพื่อเปิดสายส่งหินเวทตรง',
        difficulty: 50,
        primaryStat: 'int',
        secondaryStat: 'fame',
        shortTermPreview: 'พลิกเกมธุรกิจด้วยเครือข่ายพันธมิตร',
        longTermPreview: 'ก้าวขึ้นเป็นผู้ท้าชิงตำแหน่งผู้นำอุตสาหกรรมระดับชาติ',
        successOutcome: {
          statChanges: { money: 650, fame: 15, int: 5 },
          setFlags: ['won_ether_market_war'],
          grantSkillId: 'skill_finance',
          grantSkillExp: 60,
          scheduleConsequence: {
            delayMonths: 36,
            description: 'การประมูลสัมปทานเมกะโปรเจกต์พลังงานแห่งชาติ',
            forcedEventId: 'hunter_chain_corp_3'
          },
          narrativeText: 'กลยุทธ์ตัดตัวกลางของคุณทำให้เหล่าฮันเตอร์อิสระแห่มาขายหินเวทให้คุณจนคู่แข่งต้องยอมถอย!'
        }
      }
    ]
  },
  {
    id: 'hunter_chain_corp_3',
    title: 'เมกะโปรเจกต์เตาปฏิกรณ์อีเธอร์แห่งชาติ',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_corp_war',
    chainStep: 3,
    descriptionTemplate:
      'รัฐบาลและสมาคมฮันเตอร์แห่ง {kingdomName} มอบหมายให้เครือข่ายของ {playerName} เป็นผู้สร้างโครงข่ายพลังงานสะอาดจากหินเวทครอบคลุมทั่วทั้งมหานคร!',
    requirements: { minAgeYears: 23, prerequisiteFlags: ['won_ether_market_war'] },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_launch_ether_grid',
        text: 'เปิดเดินเครื่องโครงข่ายพลังงานอีเธอร์และรับผลตอบแทนมหาศาล',
        difficulty: 0,
        shortTermPreview: 'ได้รับเงินปันผล 2,200 เหรียญ และชื่อเสียงระดับประเทศ',
        longTermPreview: 'ยกระดับเศรษฐกิจและความมั่นคงของโลกยุคเกตอย่างถาวร',
        successOutcome: {
          statChanges: { money: 2200, fame: 30, int: 6, mood: 25, stress: 8 },
          setFlags: ['ether_energy_magnate'],
          worldChanges: { economy: 20, stability: 15, publicSafety: 10 },
          narrativeText: 'แม้ไม่ต้องกวัดแกว่งอาวุธในดันเจี้ยนทุกวัน แต่ปัญญาและวิสัยทัศน์ของ {playerName} ก็ได้เปลี่ยนโฉมหน้าโลกยุคเกตไปตลอดกาล!'
        }
      }
    ]
  },

  // =====================================================
  // 28 STANDALONE HUNTER EVENTS
  // =====================================================
  {
    id: 'hunter_child_pre_gate_peace',
    title: 'วันวานอันแสนสงบก่อนยุคสมัยแห่งเกต',
    world: 'hunter',
    category: 'childhood',
    descriptionTemplate: 'ในวัยเด็กของ {playerName} โลกยังคงเป็นโลกยุคปัจจุบันธรรมดาที่ผู้คนเดินทางด้วยรถไฟฟ้า เรียนหนังสือ และยังไม่มีใครรู้จักคำว่า Gate หรือมอนสเตอร์',
    requirements: { minAgeYears: 5, maxAgeYears: 11 },
    weight: 30,
    cooldownMonths: 36,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_child_computer_science',
        text: 'สนใจศึกษาคอมพิวเตอร์ วิทยาศาสตร์ และการวิเคราะห์ข้อมูล',
        difficulty: 0,
        shortTermPreview: 'เพิ่มความฉลาดและทักษะการวิเคราะห์',
        longTermPreview: 'เป็นพื้นฐานสำคัญในการวิจัยเกตในอนาคต',
        successOutcome: {
          statChanges: { int: 5, sense: 2, mood: 6 },
          narrativeText: 'คุณใช้เวลาว่างเรียนรู้เทคโนโลยีและวิทยาศาสตร์สมัยใหม่อย่างสนุกสนาน'
        }
      },
      {
        id: 'c_child_martial_dojo',
        text: 'เข้าชมรมศิลปะการต่อสู้และกรีฑาหลังเลิกเรียน',
        difficulty: 0,
        shortTermPreview: 'พัฒนาร่างกายและความคล่องตัว',
        longTermPreview: 'เตรียมพร้อมร่างกายรับมือโลกที่กำลังจะเปลี่ยนไป',
        successOutcome: {
          statChanges: { str: 4, agi: 4, vit: 3 },
          narrativeText: 'การฝึกซ้อมในโรงยิมช่วยให้คุณมีพื้นฐานร่างกายและปฏิกิริยาตอบสนองที่ยอดเยี่ยม'
        }
      }
    ]
  },
  {
    id: 'hunter_child_strange_tremor',
    title: 'คลื่นแม่เหล็กแปรปรวนผิดปกติในเมือง',
    world: 'hunter',
    category: 'childhood',
    descriptionTemplate: 'ในวัย {ageYears} ปี สัญญาณโทรศัพท์และเข็มทิศในเมือง {cityName} เกิดรวนพร้อมกันอย่างปริศนา และ {playerName} รู้สึกเหมือนเห็นแสงกระเพื่อมประหลาดกลางอากาศ',
    requirements: { minAgeYears: 10, maxAgeYears: 11 },
    weight: 30,
    cooldownMonths: 36,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_focus_vision_crack',
        text: 'เพ่งมองรอยร้าวกลางอากาศอย่างไม่วางตา',
        difficulty: 0,
        shortTermPreview: 'กระตุ้นประสาทสัมผัสรับรู้มิติและคลื่นอีเธอร์ล่วงหน้า',
        longTermPreview: 'เพิ่มโอกาสตื่นพลังเมื่ออายุ 12 ปี',
        successOutcome: {
          statChanges: { sense: 6, mana: 5 },
          narrativeText: 'คุณสัมผัสได้ถึงพลังงานบางอย่างที่กำลังซึมผ่านม่านมิติเข้ามาสู่โลกใบนี้ก่อนใคร!'
        }
      },
      {
        id: 'c_prepare_emergency_kit',
        text: 'ชวนครอบครัวเตรียมกระเป๋ายังชีพฉุกเฉินและน้ำดื่มสำรองไว้ที่บ้าน',
        difficulty: 0,
        shortTermPreview: 'เพิ่มความพร้อมและความรอบคอบ',
        longTermPreview: 'ครอบครัวปลอดภัยในยามเกิดภัยพิบัติ',
        successOutcome: {
          statChanges: { int: 4, luck: 4, mood: 4 },
          narrativeText: 'สัญชาตญาณการเตรียมพร้อมของคุณทำให้บ้านมีเสบียงสำรองพร้อมรับมือเหตุฉุกเฉิน'
        }
      }
    ]
  },
  {
    id: 'hunter_dungeon_break_siren',
    title: 'เสียงไซเรนเตือนภัยดันเจี้ยนเบรกกลางเมือง!',
    world: 'hunter',
    category: 'world_crisis',
    descriptionTemplate: 'สัญญาณเตือนภัยระดับสีแดงดังสนั่นทั่ว {cityName}! เกตที่ถูกปล่อยทิ้งไว้เกิน 7 วันในเขตการค้าเกิด "Dungeon Break" ฝูงหมาป่าอสูรพุ่งทะลักออกมากลางถนน!',
    requirements: { minAgeYears: 15 },
    weight: 38,
    cooldownMonths: 24,
    choices: [
      {
        id: 'c_engage_break_monsters',
        text: 'คว้าอาวุธเข้าสกัดฝูงมอนสเตอร์เพื่อถ่วงเวลาให้พลเรือนหนี',
        difficulty: 48,
        primaryStat: 'str',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'เสี่ยงปะทะมอนสเตอร์กลางเมือง รับเงินรางวัลฉุกเฉินจากสมาคม',
        longTermPreview: 'สร้างชื่อเสียงและลดความเสียหายของเมือง',
        successOutcome: {
          statChanges: { money: 320, fame: 15, str: 3, mood: 10 },
          worldChanges: { publicSafety: 6, stability: 4 },
          narrativeText: 'คุณสังหารจ่าฝูงหมาป่าอสูรกลางสี่แยกไฟแดง กล้องวงจรปิดบันทึกภาพความกล้าหาญของคุณไว้ได้อย่างชัดเจน!'
        },
        failureOutcome: {
          statChanges: { hp: -22, fame: 5, money: 80 },
          narrativeText: 'คุณถูกกรงเล็บอสูรข่วนได้รับบาดเจ็บระหว่างคุ้มกันผู้คน ก่อนที่หน่วยจู่โจมของกิลด์ใหญ่จะมาถึง'
        }
      },
      {
        id: 'c_direct_shelter_traffic',
        text: 'ประสานงานกับเจ้าหน้าที่เปิดเส้นทางอพยพลงสถานีรถไฟใต้ดินนิรภัย',
        difficulty: 25,
        primaryStat: 'int',
        shortTermPreview: 'ช่วยชีวิตพลเรือนจำนวนมากอย่างเป็นระบบ',
        longTermPreview: 'ได้รับคำชมจากสมาคมฮันเตอร์',
        successOutcome: {
          statChanges: { fame: 9, int: 3, money: 120 },
          worldChanges: { publicSafety: 4 },
          narrativeText: 'การจัดการจราจรและการอพยพที่เฉียบขาดของคุณช่วยให้ประชาชนนับพันลงสู่หลุมหลบภัยโดยไม่มีผู้เสียชีวิต!'
        }
      }
    ]
  },
  {
    id: 'hunter_mana_stone_auction',
    title: 'การประมูลแก่นหินเวทเกรดพรีเมียม',
    world: 'hunter',
    category: 'career',
    descriptionTemplate: 'ศูนย์ค้าหินเวทแห่ง {cityName} เปิดประมูลล็อตหินเวทที่ยังไม่ผ่านการคัดแยก ซึ่งอาจมีแก่นคริสตัลระดับสูงปะปนอยู่ (ราคา 180 เหรียญ)',
    requirements: { minAgeYears: 16, minStats: { money: 180 } },
    weight: 36,
    cooldownMonths: 24,
    choices: [
      {
        id: 'c_scan_and_bid_cores',
        text: 'ใช้ประสาทสัมผัสจับคลื่นอีเธอร์คัดเลือกล็อตที่ดีที่สุด (จ่าย 180)',
        difficulty: 44,
        primaryStat: 'sense',
        secondaryStat: 'int',
        shortTermPreview: 'โอกาสได้กำไรก้อนโตจากการขายต่อแก่นระดับสูง',
        longTermPreview: 'เพิ่มความเชี่ยวชาญด้านวิศวกรรมหินเวท',
        successOutcome: {
          statChanges: { money: 340, sense: 3, int: 2, mood: 10 },
          grantSkillId: 'skill_core_engineering',
          grantSkillExp: 40,
          narrativeText: 'สายตาของคุณไม่พลาด! ภายในกองหินมีแก่นคริสตัลระดับ B ซ่อนอยู่ ทำกำไรให้คุณเกือบสามเท่า!'
        },
        failureOutcome: {
          statChanges: { money: -80, mood: -4 },
          narrativeText: 'หินเวทในล็อตนี้เป็นเกรดต่ำทั้งหมด ทำให้ขายต่อขาดทุนไปบางส่วน'
        }
      },
      {
        id: 'c_skip_core_bid',
        text: 'เฝ้าดูราคาตลาดโดยไม่เข้าร่วมประมูลเสี่ยงดวง',
        difficulty: 0,
        shortTermPreview: 'รักษาเงินทุนไว้ครบถ้วน',
        longTermPreview: 'เรียนรู้กลไกราคาหินเวท',
        successOutcome: {
          statChanges: { int: 1, mood: -1 },
          narrativeText: 'คุณจดบันทึกสถิติราคาประมูลไว้ใช้วิเคราะห์แนวโน้มตลาดในครั้งหน้า แม้จะรู้สึกเสียดายที่ปล่อยผ่านโอกาสทำกำไรไป'
        }
      }
    ]
  },
  {
    id: 'hunter_guild_scouting_offer',
    title: 'แมวมองจากกิลด์ใหญ่ยื่นข้อเสนอดึงตัว',
    world: 'hunter',
    category: 'career',
    descriptionTemplate: 'ผลงานของ {playerName} ไปเข้าตาฝ่ายทรัพยากรบุคคลของกิลด์อีจิสแวนการ์ด พวกเขาจึงส่งตัวแทนมายื่นสัญญาโบนัสร่วมทีมเฉพาะกิจ',
    requirements: { minAgeYears: 18, minStats: { fame: 20 } },
    weight: 36,
    cooldownMonths: 30,
    choices: [
      {
        id: 'c_negotiate_high_bonus',
        text: 'เจรจาต่อรองขอส่วนแบ่งหินเวทและเงินโบนัสเพิ่มพิเศษ',
        difficulty: 42,
        primaryStat: 'fame',
        secondaryStat: 'int',
        shortTermPreview: 'รับเงินโบนัสเซ็นสัญญา 350 เหรียญ',
        longTermPreview: 'สร้างคอนเนคชั่นระดับสูงกับกิลด์ใหญ่',
        successOutcome: {
          statChanges: { money: 350, fame: 10, mood: 10 },
          grantSkillId: 'skill_diplomacy',
          grantSkillExp: 35,
          narrativeText: 'แมวมองยอมอนุมัติสัญญาเกรดพิเศษให้คุณตามที่เรียกร้อง!'
        },
        failureOutcome: {
          statChanges: { money: 150, fame: 4 },
          narrativeText: 'กิลด์ยืนยันจ่ายตามเรตมาตรฐาน แต่คุณก็ยังได้รับโบนัสก้อนหนึ่งจากการร่วมงาน'
        }
      },
      {
        id: 'c_request_combat_gear',
        text: 'ขอรับค่าตอบแทนเป็นคอร์สฝึกซ้อมและอุปกรณ์ยุทธวิธีของกิลด์แทนเงินสด',
        difficulty: 0,
        shortTermPreview: 'เพิ่มค่าพลังการต่อสู้และความคล่องตัว',
        longTermPreview: 'แข็งแกร่งขึ้นสำหรับการลงเกตระดับสูง',
        successOutcome: {
          statChanges: { str: 4, agi: 4, sense: 3, money: 100, hp: -5, stress: 5 },
          grantSkillId: 'skill_cqc_combat',
          grantSkillExp: 45,
          narrativeText: 'การฝึกโหดในศูนย์จำลองสภาพเกตของกิลด์ใหญ่ทำให้ร่างกายระบมไปหมด แต่ก็ช่วยยกระดับทักษะการต่อสู้ของคุณอย่างรวดเร็ว'
        }
      }
    ]
  },
  {
    id: 'hunter_porter_rescue_in_gate',
    title: 'พอร์ตเตอร์รุ่นน้องถูกมอนสเตอร์ดักซุ่มในอุโมงค์เกต',
    world: 'hunter',
    category: 'dungeon',
    descriptionTemplate: 'ระหว่างการลำเลียงแร่ออกจากเกต พอร์ตเตอร์หนุ่มคนหนึ่งสะดุดล้มและกำลังจะถูกแมงมุมถ้ำกระโจนเข้าขย้ำ!',
    requirements: { minAgeYears: 15 },
    weight: 36,
    cooldownMonths: 24,
    choices: [
      {
        id: 'c_save_porter_strike',
        text: 'พุ่งเข้าสังหารแมงมุมถ้ำและดึงตัวพอร์ตเตอร์ออกมา',
        difficulty: 35,
        primaryStat: 'agi',
        secondaryStat: 'str',
        combatCheck: true,
        shortTermPreview: 'ช่วยชีวิตเพื่อนร่วมงานในเกต',
        longTermPreview: 'ได้รับความเคารพและพันธมิตรที่ซื่อสัตย์',
        successOutcome: {
          statChanges: { fame: 8, mood: 10, agi: 2 },
          npcEffects: { role: 'guildmate', affectionDelta: 25, trustDelta: 25 },
          narrativeText: 'คุณฟันขาหน้าของแมงมุมถ้ำขาดสะบั้นและดึงรุ่นน้องออกมาได้อย่างปลอดภัย!'
        },
        failureOutcome: {
          statChanges: { hp: -14, fame: 5 },
          narrativeText: 'คุณเอาไหล่รับคมเขี้ยวแทนรุ่นน้องจนบาดเจ็บ แต่ทีมคุ้มกันก็ยิงสนับสนุนช่วยทั้งคู่ไว้ได้ทัน'
        }
      }
    ]
  },
  {
    id: 'hunter_rank_remeasurement_media',
    title: 'สื่อมวลชนขอถ่ายทำเบื้องหลังการวัดคลื่นพลัง',
    world: 'hunter',
    category: 'career',
    descriptionTemplate: 'รายการโทรทัศน์ยอดนิยมใน {cityName} ติดต่อขอสัมภาษณ์และถ่ายทอดสดการทำงานของ {playerName} ในฐานะ {careerName}',
    requirements: { minAgeYears: 18, minStats: { fame: 25 } },
    weight: 35,
    cooldownMonths: 28,
    choices: [
      {
        id: 'c_media_showcase_power',
        text: 'แสดงความสามารถและตอบคำถามอย่างมั่นใจหน้ากล้อง',
        difficulty: 35,
        primaryStat: 'fame',
        shortTermPreview: 'ได้ค่าตัวออกรายการ 220 เหรียญ และชื่อเสียงพุ่งสูง',
        longTermPreview: 'เป็นที่รู้จักในระดับประเทศ',
        successOutcome: {
          statChanges: { money: 220, fame: 14, mood: 10 },
          narrativeText: 'คลิปสัมภาษณ์ของคุณกลายเป็นไวรัลยอดวิวหลักล้าน สปอนเซอร์ต่างติดต่อเข้ามาไม่ขาดสาย!'
        },
        failureOutcome: {
          statChanges: { money: 100, stress: 6 },
          narrativeText: 'คุณตื่นเต้นหน้ากล้องเล็กน้อยแต่รายการก็ตัดต่อออกมาได้เรียบร้อยดี'
        }
      },
      {
        id: 'c_media_humble_warning',
        text: 'ใช้พื้นที่สื่อรณรงค์เรื่องความปลอดภัยและการเตรียมพร้อมรับมือภัยเกต',
        difficulty: 0,
        shortTermPreview: 'สร้างความตระหนักรู้และเพิ่มความปลอดภัยสาธารณะ',
        longTermPreview: 'ได้รับการยอมรับในความรับผิดชอบต่อสังคม',
        successOutcome: {
          statChanges: { fame: 10, int: 2, mood: 8, stress: 4 },
          worldChanges: { publicSafety: 5, stability: 3 },
          narrativeText: 'แม้การออกสื่อและตอบคำถามสดอย่างจริงจังจะสร้างความกดดันอยู่บ้าง แต่คำแนะนำของคุณช่วยลดอัตราการบาดเจ็บของพลเรือนได้จริง'
        }
      }
    ]
  },
  {
    id: 'hunter_black_market_skill_rune',
    title: 'หินรูนสกิลปริศนาจากการประมูลใต้ดิน',
    world: 'hunter',
    category: 'training',
    descriptionTemplate: 'นายหน้าค้าของหายากนำ "หินรูนสกิล" ที่ดรอปจากบอสเกตระดับสูงมาเสนอขายให้ {playerName} ในราคา 300 เหรียญ',
    requirements: { minAgeYears: 17, minStats: { money: 300 } },
    weight: 34,
    cooldownMonths: 36,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_absorb_skill_rune',
        text: 'จ่าย 300 เหรียญและบดหินรูนเพื่อดูดซับสกิลเข้าสู่ร่างกาย',
        requirements: { minMoney: 300 },
        difficulty: 30,
        primaryStat: 'mana',
        shortTermPreview: 'จ่าย 300 เหรียญ ยกระดับพลังอีเธอร์และทักษะการต่อสู้',
        longTermPreview: 'เพิ่มขีดความสามารถในการลงเกตถาวร',
        successOutcome: {
          statChanges: { money: -300, mana: 10, sense: 6, str: 5 },
          grantSkillId: 'skill_ether_control',
          grantSkillExp: 65,
          narrativeText: 'หินรูนแตกสลายเป็นละอองแสงสีฟ้าซึมเข้าสู่หน้าอกของคุณ มอบเทคนิคการควบแน่นอีเธอร์ขั้นสูง!'
        },
        failureOutcome: {
          statChanges: { money: -300, mana: 4, sense: 2 },
          narrativeText: 'ความเข้ากันได้ของหินรูนอยู่ในระดับปานกลาง แต่ก็ช่วยเพิ่มปริมาณอีเธอร์ในร่างของคุณให้สูงขึ้น'
        }
      },
      {
        id: 'c_pass_skill_rune',
        text: 'ปฏิเสธเพราะราคาสูงเกินไปและเก็บเงินไว้ซื้ออุปกรณ์',
        difficulty: 0,
        shortTermPreview: 'รักษาเงิน 300 เหรียญไว้',
        longTermPreview: 'ไม่เสี่ยงกับของตลาดมืด',
        successOutcome: {
          statChanges: { int: 1, mood: -1 },
          narrativeText: 'คุณเลือกบริหารงบประมาณอย่างรัดกุม แม้จะแอบเสียดายหินรูนหายากชิ้นนั้นอยู่ลึกๆ'
        }
      }
    ]
  },
  {
    id: 'hunter_rogue_awakened_criminal',
    title: 'ผู้ตื่นพลังนอกกฎหมายก่อเหตุปล้นธนาคารหินเวท',
    world: 'hunter',
    category: 'random_life',
    descriptionTemplate: 'ฮันเตอร์นอกรีตที่ใช้พลังพิเศษในทางอาชญากรรมบุกปล้นคลังเก็บหินเวทกลางเมือง {cityName} และจับตัวประกันไว้!',
    requirements: { minAgeYears: 17 },
    weight: 35,
    cooldownMonths: 28,
    choices: [
      {
        id: 'c_takedown_rogue_hunter',
        text: 'ลอบเข้าทางช่องระบายอากาศและจู่โจมสยบคนร้ายชิงตัวประกัน',
        difficulty: 50,
        primaryStat: 'agi',
        secondaryStat: 'str',
        combatCheck: true,
        shortTermPreview: 'ปะทะผู้ตื่นพลังนอกกฎหมาย รับเงินรางวัลนำจับ 320 เหรียญ',
        longTermPreview: 'เพิ่มความปลอดภัยของเมืองและชื่อเสียงกับสมาคม',
        successOutcome: {
          statChanges: { money: 320, fame: 14, agi: 3, mood: 10 },
          worldChanges: { publicSafety: 6 },
          narrativeText: 'คุณซัดคนร้ายสลบเหมือดในเสี้ยววินาทีก่อนที่มันจะทันใช้สกิล ตัวประกันทุกคนปลอดภัย!'
        },
        failureOutcome: {
          statChanges: { hp: -20, stress: 8 },
          narrativeText: 'คลื่นพลังของคนร้ายระเบิดทำลายกำแพงทำให้คุณบาดเจ็บ ก่อนที่หน่วยสวาทของสมาคมจะบุกเข้าควบคุมพื้นที่'
        }
      },
      {
        id: 'c_negotiate_hostage_release',
        text: 'ประสานงานกับผู้ตรวจการสมาคมช่วยเจรจาดึงความสนใจคนร้าย',
        difficulty: 35,
        primaryStat: 'int',
        shortTermPreview: 'ช่วยให้หน่วยซุ่มยิงล็อกเป้าคนร้ายได้โดยไม่เสี่ยงปะทะเอง',
        longTermPreview: 'ได้รับคำชมเชยจากทางการ',
        successOutcome: {
          statChanges: { fame: 8, money: 120, int: 3 },
          narrativeText: 'การพูดโน้มน้าวของคุณดึงคนร้ายมาอยู่ในมุมเปิด ทำให้หน่วยปฏิบัติการพิเศษเข้าชาร์จได้โดยไร้ผู้บาดเจ็บ'
        }
      }
    ]
  },
  {
    id: 'hunter_dimensional_anomaly_lab',
    title: 'การทดลองเครื่องจำลองคลื่นความถี่เกต',
    world: 'hunter',
    category: 'training',
    descriptionTemplate: 'สถาบันวิจัยอีเธอร์แห่งชาติเปิดรับอาสาสมัครเข้าร่วมทดสอบห้องจำลองแรงกดดันมิติระดับสูง',
    requirements: { minAgeYears: 16 },
    weight: 36,
    cooldownMonths: 24,
    choices: [
      {
        id: 'c_endure_gravity_chamber',
        text: 'เข้าทดสอบในห้องแรงกดดันอีเธอร์ระดับสูงสุด',
        difficulty: 45,
        primaryStat: 'vit',
        secondaryStat: 'mana',
        shortTermPreview: 'รับเบี้ยเลี้ยงวิจัย 140 เหรียญ และพัฒนาค่าพลังกาย/อีเธอร์',
        longTermPreview: 'ร่างกายทนทานต่อสภาพแวดล้อมในเกตระดับสูง',
        successOutcome: {
          statChanges: { vit: 4, mana: 5, str: 3, money: 140 },
          narrativeText: 'ร่างกายของคุณปรับตัวเข้ากับความหนาแน่นของอีเธอร์ได้ดีเยี่ยม นักวิจัยต่างทึ่งในผลตรวจร่างกายของคุณ!'
        },
        failureOutcome: {
          statChanges: { hp: -12, money: 80, vit: 1 },
          narrativeText: 'แรงกดดันทำให้คุณหน้ามืดจนต้องกดปุ่มหยุดฉุกเฉิน แต่ก็ยังได้รับค่าตอบแทนผู้เข้าร่วมวิจัย'
        }
      },
      {
        id: 'c_analyze_chamber_data',
        text: 'ขอร่วมทีมวิเคราะห์ข้อมูลคลื่นความถี่ที่หน้าแผงควบคุม',
        difficulty: 30,
        primaryStat: 'int',
        shortTermPreview: 'เพิ่มความฉลาดและทักษะวิศวกรรมหินเวท',
        longTermPreview: 'ปลอดภัยไร้ความเสี่ยงทางกายภาพ',
        successOutcome: {
          statChanges: { int: 4, sense: 2, money: 100 },
          grantSkillId: 'skill_core_engineering',
          grantSkillExp: 35,
          narrativeText: 'คุณช่วยทีมวิจัยปรับสมการควบคุมความเสถียรของคลื่นอีเธอร์ได้อย่างแม่นยำ'
        }
      }
    ]
  },
  {
    id: 'hunter_sea_gate_oil_rig',
    title: 'เกตเปิดกลางแท่นขุดเจาะนอกชายฝั่ง',
    world: 'hunter',
    category: 'dungeon',
    descriptionTemplate: 'เกิดเกตระดับ C เปิดขึ้นเหนือแท่นขุดเจาะพลังงานกลางทะเลใกล้ {cityName} มอนสเตอร์ครึ่งบกครึ่งน้ำกำลังทำลายโครงสร้างแท่น!',
    requirements: { minAgeYears: 18 },
    weight: 35,
    cooldownMonths: 30,
    choices: [
      {
        id: 'c_join_helicopter_raid',
        text: 'ขึ้นเฮลิคอปเตอร์ร่วมทีมจู่โจมลงไปเคลียร์เกตกลางทะเล',
        difficulty: 52,
        primaryStat: 'agi',
        secondaryStat: 'str',
        combatCheck: true,
        shortTermPreview: 'รับค่าจ้างฉุกเฉิน 380 เหรียญและปกป้องโครงสร้างพื้นฐาน',
        longTermPreview: 'ช่วยรักษาเสถียรภาพทางเศรษฐกิจ',
        successOutcome: {
          statChanges: { money: 380, fame: 14, agi: 3 },
          worldChanges: { economy: 5, gateActivity: -5 },
          narrativeText: 'คุณต่อสู้ท่ามกลางเกลียวคลื่นและสังหารบอสพญานาคทะเลได้ก่อนที่แท่นขุดเจาะจะพังทลาย!'
        },
        failureOutcome: {
          statChanges: { hp: -22, money: 90 },
          narrativeText: 'พื้นเหล็กที่ลื่นทำให้คุณพลาดท่าถูกฟาดตกทะเล โชคดีที่เรือลาดตระเวนช่วยขึ้นมาจากน้ำได้ทัน'
        }
      }
    ]
  },
  {
    id: 'hunter_guild_territory_dispute',
    title: 'ศึกชิงสิทธิ์เข้าเคลียร์เกตคาบเกี่ยวเขตกิลด์',
    world: 'hunter',
    category: 'career',
    descriptionTemplate: 'เกตระดับ B เปิดขึ้นตรงเส้นแบ่งเขตรับผิดชอบของสองกิลด์ใหญ่ใน {cityName} จนทั้งสองฝ่ายยกพลมาเผชิญหน้ากันหน้าประตูเกต!',
    requirements: { minAgeYears: 19 },
    weight: 34,
    cooldownMonths: 30,
    choices: [
      {
        id: 'c_propose_joint_raid',
        text: 'เสนอแผนจัดทีมเรดผสมและแบ่งสัดส่วนหินเวทตามดาเมจที่ทำได้จริง',
        difficulty: 44,
        primaryStat: 'int',
        secondaryStat: 'fame',
        shortTermPreview: 'ยุติความขัดแย้งและได้รับส่วนแบ่งค่าประสานงาน 240 เหรียญ',
        longTermPreview: 'ได้รับความเกรงใจจากทั้งสองกิลด์',
        successOutcome: {
          statChanges: { money: 240, fame: 12, int: 3 },
          grantSkillId: 'skill_diplomacy',
          grantSkillExp: 45,
          worldChanges: { stability: 5 },
          narrativeText: 'ข้อตกลงที่วัดผลด้วยระบบบันทึกดาเมจของคุณทำให้ทั้งสองกิลด์ยอมจับมือเคลียร์เกตด้วยกันอย่างราบรื่น'
        },
        failureOutcome: {
          statChanges: { stress: 8 },
          narrativeText: 'ทั้งสองกิลด์ไม่ยอมฟังกันจนสมาคมฮันเตอร์ต้องส่งผู้ตรวจการมายึดสิทธิ์เกตไปจัดการเอง'
        }
      }
    ]
  },
  {
    id: 'hunter_monster_byproduct_startup',
    title: 'นวัตกรรมแปรรูปวัสดุจากซากมอนสเตอร์',
    world: 'hunter',
    category: 'career',
    descriptionTemplate: 'เปลือกแข็งและเส้นใยของมอนสเตอร์ที่เหลือทิ้งจากการเคลียร์เกตสามารถนำมาแปรรูปเป็นวัสดุก่อสร้างนิรภัยและชุดเกราะน้ำหนักเบาได้',
    requirements: { minAgeYears: 18 },
    weight: 36,
    cooldownMonths: 28,
    choices: [
      {
        id: 'c_invest_recycling_plant',
        text: 'ร่วมวางระบบคัดแยกและแปรรูปซากมอนสเตอร์เชิงพาณิชย์',
        difficulty: 38,
        primaryStat: 'int',
        shortTermPreview: 'สร้างรายได้ 260 เหรียญจากสิ่งที่คนอื่นมองข้าม',
        longTermPreview: 'พัฒนาเศรษฐกิจและทักษะวิศวกรรม',
        successOutcome: {
          statChanges: { money: 260, int: 3, fame: 6 },
          grantSkillId: 'skill_core_engineering',
          grantSkillExp: 35,
          worldChanges: { economy: 4 },
          narrativeText: 'วัสดุคอมโพสิตจากซากมอนสเตอร์ของคุณขายดีเป็นเทน้ำเทท่าในอุตสาหกรรมก่อสร้างหลุมหลบภัย!'
        }
      }
    ]
  },
  {
    id: 'hunter_unregistered_mini_gate',
    title: 'รอยแยกเกตขนาดเล็กในลานจอดรถใต้ดิน',
    world: 'hunter',
    category: 'dungeon',
    descriptionTemplate: 'ขณะที่ {playerName} กำลังเดินผ่านลานจอดรถใต้ดิน รอยแยกเกตขนาดเล็กเพิ่งก่อตัวขึ้นและมีอสูรเงาหลุดออกมาก่อนที่เซ็นเซอร์สมาคมจะตรวจพบ!',
    requirements: { minAgeYears: 15 },
    weight: 36,
    cooldownMonths: 24,
    choices: [
      {
        id: 'c_solo_close_mini_gate',
        text: 'บุกเดี่ยวเข้าไปสังหารมอนสเตอร์ต้นกำเนิดเพื่อปิดรอยแยกทันที',
        difficulty: 45,
        primaryStat: 'sense',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'ได้แก่นหินเวททั้งหมดไว้คนเดียวพร้อมเงินรางวัล 200 เหรียญ',
        longTermPreview: 'ฝึกความเฉียบคมในการต่อสู้ระยะประชิด',
        successOutcome: {
          statChanges: { money: 200, sense: 3, agi: 3, fame: 8 },
          grantSkillId: 'skill_cqc_combat',
          grantSkillExp: 40,
          narrativeText: 'คุณจัดการบอสขนาดเล็กในพริบตาเดียว รอยแยกมิติสลายตัวลงก่อนที่จะสร้างความเสียหายให้ตัวอาคาร!'
        },
        failureOutcome: {
          statChanges: { hp: -16, money: 50 },
          narrativeText: 'อสูรเงาว่องไวกว่าที่คิด คุณได้รับบาดแผลที่แขนแต่ก็ยันมันไว้ได้จนทีมลาดตระเวนมาสมทบ'
        }
      }
    ]
  },
  {
    id: 'hunter_combat_simulator_vr',
    title: 'การฝึกซ้อมด้วยระบบจำลองการรบโฮโลแกรม AI',
    world: 'hunter',
    category: 'training',
    descriptionTemplate: 'ศูนย์ฝึกสมาคมฮันเตอร์แห่ง {cityName} เปิดให้ใช้งานห้องโฮโลแกรมที่จำลองรูปแบบการโจมตีของบอสแรงก์ A ในอดีต',
    requirements: { minAgeYears: 16 },
    weight: 36,
    cooldownMonths: 24,
    choices: [
      {
        id: 'c_train_boss_patterns',
        text: 'ฝึกหลบหลีกและสวนกลับบอสโฮโลแกรมความเร็วสูงสุด',
        difficulty: 40,
        primaryStat: 'agi',
        secondaryStat: 'sense',
        shortTermPreview: 'เพิ่มความเร็ว ประสาทสัมผัส และทักษะการต่อสู้โดยไม่เสี่ยงตายจริง',
        longTermPreview: 'พร้อมรับมือบอสดันเจี้ยนจริง',
        successOutcome: {
          statChanges: { agi: 4, sense: 4, str: 2 },
          grantSkillId: 'skill_cqc_combat',
          grantSkillExp: 40,
          narrativeText: 'คุณทำลายสถิติคะแนนสูงสุดของศูนย์ฝึก ปฏิกิริยาตอบสนองของคุณเฉียบคมดั่งใบมีด!'
        }
      }
    ]
  },
  {
    id: 'hunter_international_conference',
    title: 'การประชุมสุดยอดความมั่นคงเกตระดับนานาชาติ',
    world: 'hunter',
    category: 'career',
    descriptionTemplate: 'ตัวแทนฮันเตอร์ นักวิจัย และผู้นำกิลด์จากทั่วเอเชียเดินทางมาร่วมประชุมแลกเปลี่ยนยุทธศาสตร์ที่ {cityName}',
    requirements: { minAgeYears: 20, minStats: { fame: 30 } },
    weight: 34,
    cooldownMonths: 30,
    choices: [
      {
        id: 'c_present_gate_strategy',
        text: 'ขึ้นนำเสนอข้อมูลยุทธวิธีการรับมือดันเจี้ยนเบรกยุคใหม่',
        difficulty: 45,
        primaryStat: 'int',
        secondaryStat: 'fame',
        shortTermPreview: 'สร้างชื่อเสียงระดับนานาชาติและรับทุนสนับสนุน 300 เหรียญ',
        longTermPreview: 'ลดระดับภัยคุกคามด้วยความร่วมมือข้ามพรมแดน',
        successOutcome: {
          statChanges: { fame: 16, int: 4, money: 300, mood: 12 },
          worldChanges: { threatLevel: -5, stability: 5 },
          narrativeText: 'วิสัยทัศน์ของคุณได้รับการยอมรับจากตัวแทนนานาชาติ และถูกนำไปใช้เป็นมาตรฐานการเตือนภัยร่วมกัน!'
        }
      }
    ]
  },
  {
    id: 'hunter_charity_memorial_fund',
    title: 'งานรำลึกและกองทุนช่วยเหลือครอบครัวผู้เสียสละในเกต',
    world: 'hunter',
    category: 'random_life',
    descriptionTemplate: 'ทุกปีเมือง {cityName} จะจัดพิธีรำลึกถึงเหล่าฮันเตอร์ ทหาร และพอร์ตเตอร์ที่เสียชีวิตจากการปกป้องเมือง',
    requirements: { minAgeYears: 18 },
    weight: 34,
    cooldownMonths: 30,
    choices: [
      {
        id: 'c_donate_fallen_families',
        text: 'บริจาคเงิน 200 เหรียญสมทบทุนการศึกษาให้บุตรหลานผู้เสียสละ',
        requirements: { minMoney: 200 },
        difficulty: 0,
        shortTermPreview: 'จ่าย 200 เหรียญ ได้รับความเคารพศรัทธาอย่างสูง',
        longTermPreview: 'สร้างขวัญและกำลังใจให้สังคม',
        successOutcome: {
          statChanges: { money: -200, fame: 14, mood: 15, luck: 4 },
          worldChanges: { stability: 5 },
          narrativeText: 'น้ำใจของคุณช่วยจุดประกายความหวังให้ครอบครัวของผู้เสียสละและสร้างความสามัคคีในหมู่ผู้ปฏิบัติงาน'
        }
      },
      {
        id: 'c_lay_flowers_respect',
        text: 'ร่วมวางดอกไม้ไว้อาลัยและให้กำลังใจครอบครัวผู้สูญเสีย',
        difficulty: 0,
        shortTermPreview: 'จิตใจสงบและรำลึกถึงคุณค่าของชีวิต',
        longTermPreview: 'ลดความเครียด',
        successOutcome: {
          statChanges: { mood: 6, stress: -6, fame: 3, hp: -2 },
          narrativeText: 'คุณยืนสงบนิ่งท่ามกลางสายฝนโปรยหน้าอนุสรณ์สถานจนเหน็บหนาว แต่จิตใจกลับสงบและตั้งมั่นว่าจะใช้พลังของตนอย่างคุ้มค่าที่สุด'
        }
      }
    ]
  },
  {
    id: 'hunter_dungeon_boss_mutation',
    title: 'บอสดันเจี้ยนกลายพันธุ์ฉับพลัน (Boss Mutation)',
    world: 'hunter',
    category: 'dungeon',
    descriptionTemplate: 'ภายในเกตที่ {playerName} เข้าไปปฏิบัติงาน บอสประจำห้องดูดกลืนแร่อีเธอร์รอบห้องจนกลายพันธุ์ข้ามระดับเป็นแรงก์ที่สูงขึ้นต่อหน้าต่อตา!',
    requirements: { minAgeYears: 18 },
    weight: 35,
    cooldownMonths: 30,
    choices: [
      {
        id: 'c_interrupt_mutation_core',
        text: 'พุ่งเข้าโจมตีจุดศูนย์รวมอีเธอร์กลางอกบอสก่อนที่เกราะใหม่จะแข็งตัว!',
        difficulty: 58,
        primaryStat: 'sense',
        secondaryStat: 'str',
        combatCheck: true,
        shortTermPreview: 'เดิมพันด้วยความเร็วและการอ่านจุดตาย รับรางวัลพิเศษ 480 เหรียญ',
        longTermPreview: 'ได้แก่นคริสตัลกลายพันธุ์ที่หายากยิ่ง',
        successOutcome: {
          statChanges: { money: 480, fame: 18, sense: 4, str: 4 },
          narrativeText: 'การตัดสินใจในเสี้ยววินาทีของคุณทะลวงแก่นพลังที่ยังไม่เสถียรจนบอสกลายพันธุ์ระเบิดสลายไปพร้อมดรอปคริสตัลสีทอง!'
        },
        failureOutcome: {
          statChanges: { hp: -28, stress: 10 },
          narrativeText: 'คลื่นกระแทกจากการกลายพันธุ์ซัดคุณกระเด็น คุณต้องสั่งถอนกำลังฉุกเฉินออกจากเกตทันที'
        }
      },
      {
        id: 'c_tactical_retreat_gate',
        text: 'สั่งถอยทัพออกจากประตูเกตทันทีตามคู่มือความปลอดภัย',
        difficulty: 20,
        primaryStat: 'agi',
        shortTermPreview: 'รักษาชีวิตทุกคนในทีมไว้ได้ปลอดภัย',
        longTermPreview: 'แจ้งสมาคมปรับระดับเกตใหม่',
        successOutcome: {
          statChanges: { int: 2, sense: 2, fame: 4 },
          narrativeText: 'การถอยทัพอย่างมีสติทำให้ไม่มีใครเสียชีวิต และสมาคมได้ส่งทีมเรดระดับสูงมาจัดการต่ออย่างปลอดภัย'
        }
      }
    ]
  },
  {
    id: 'hunter_ether_sickness_outbreak',
    title: 'โรคนอนหลับลึกจากพิษอนุภาคอีเธอร์ (Ether Slumber)',
    world: 'hunter',
    category: 'world_crisis',
    descriptionTemplate: 'พลเรือนที่ไม่ตื่นพลังใน {cityName} เริ่มป่วยด้วยภาวะหลับลึกจากความเข้มข้นของอนุภาคเกตในอากาศ โรงพยาบาลต้องการความช่วยเหลือด่วน!',
    requirements: { minAgeYears: 17 },
    weight: 34,
    cooldownMonths: 36,
    choices: [
      {
        id: 'c_fund_elixir_synthesis',
        text: 'สนับสนุนทุนและแก่นหินเวทบริสุทธิ์เพื่อสกัดเซรุ่มรักษา (จ่าย 220)',
        requirements: { minMoney: 220 },
        difficulty: 0,
        shortTermPreview: 'จ่าย 220 เหรียญ ช่วยชีวิตผู้ป่วยและสร้างชื่อเสียงสูง',
        longTermPreview: 'เพิ่มความปลอดภัยและเสถียรภาพของเมือง',
        successOutcome: {
          statChanges: { money: -220, fame: 16, mood: 15 },
          worldChanges: { publicSafety: 7, stability: 5 },
          narrativeText: 'เซรุ่มสกัดจากแก่นเวทบริสุทธิ์ช่วยให้ผู้ป่วยนับร้อยฟื้นคืนสติ ครอบครัวของผู้ป่วยต่างหลั่งน้ำตาขอบคุณคุณ!'
        }
      },
      {
        id: 'c_research_filter_device',
        text: 'ร่วมกับทีมวิศวกรออกแบบเครื่องกรองอนุภาคอีเธอร์สำหรับอาคารบ้านเรือน',
        difficulty: 42,
        primaryStat: 'int',
        shortTermPreview: 'ได้ทั้งรายได้จากสิทธิบัตรและช่วยป้องกันโรคระยะยาว',
        longTermPreview: 'พัฒนาทักษะวิศวกรรมหินเวท',
        successOutcome: {
          statChanges: { int: 4, money: 200, fame: 10 },
          grantSkillId: 'skill_core_engineering',
          grantSkillExp: 45,
          worldChanges: { publicSafety: 6 },
          narrativeText: 'เครื่องกรองอนุภาคอีเธอร์ราคาประหยัดที่คุณร่วมออกแบบถูกนำไปติดตั้งทั่วเมือง ลดอัตราผู้ป่วยรายใหม่ลงอย่างชัดเจน'
        }
      }
    ]
  },
  {
    id: 'hunter_s_rank_raid_call',
    title: 'คำสั่งระดมพลระดับชาติ: วิกฤตเกตสีดำเหนืออ่าวไทย!',
    world: 'hunter',
    category: 'world_crisis',
    descriptionTemplate: 'เกตระดับ S สีดำทะมึนเปิดขึ้นกลางอ่าวใกล้ {cityName} สมาคมฮันเตอร์และกองทัพประกาศระดมกำลังผู้มีความสามารถทุกสายอาชีพเข้าร่วมปฏิบัติการปกป้องแผ่นดิน!',
    requirements: { minAgeYears: 20, minStats: { str: 40 } },
    weight: 35,
    cooldownMonths: 36,
    choices: [
      {
        id: 'c_join_s_gate_vanguard',
        text: 'เข้าร่วมทีมแนวหน้าบุกสกัดกองทัพมอนสเตอร์ระดับภัยพิบัติ!',
        difficulty: 68,
        primaryStat: 'str',
        secondaryStat: 'mana',
        combatCheck: true,
        shortTermPreview: 'ศึกเดิมพันชะตาชาติ รางวัล 900 เหรียญและเกียรติยศสูงสุด',
        longTermPreview: 'ลดระดับภัยคุกคามโลกและสร้างผลงานระดับตำนาน',
        successOutcome: {
          statChanges: { money: 900, fame: 28, str: 5, mana: 5, mood: 20 },
          worldChanges: { threatLevel: -15, gateActivity: -12, stability: 12, publicSafety: 12 },
          narrativeText: 'ท่ามกลางพายุสายฟ้าและคลื่นยักษ์ คุณยืนหยัดฟาดฟันบอสมหาสมุทรจนเกตสีดำสลายตัวลง กลายเป็นวีรบุรุษแห่งชาติ!'
        },
        failureOutcome: {
          statChanges: { hp: -38, fame: 10, money: 200 },
          narrativeText: 'พลังทำลายล้างของบอสระดับ S รุนแรงเกินต้าน คุณบาดเจ็บสาหัสแต่ก็ช่วยถ่วงเวลาจนปืนใหญ่พลังงานอีเธอร์ยิงปิดฉากสำเร็จ'
        }
      },
      {
        id: 'c_command_defense_line',
        text: 'บัญชาการแนวป้องกันชายฝั่งและระบบขีปนาวุธหินเวทสนับสนุน',
        difficulty: 48,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'ใช้สมองและกลยุทธ์ปกป้องแนวชายฝั่ง รับรางวัล 400 เหรียญ',
        longTermPreview: 'เหมาะสำหรับทั้งสายบัญชาการ ทหาร และนักวิจัย',
        successOutcome: {
          statChanges: { money: 400, fame: 16, int: 4, sense: 4 },
          worldChanges: { publicSafety: 8, stability: 6 },
          narrativeText: 'การคำนวณพิกัดยิงปืนใหญ่อีเธอร์ที่แม่นยำของคุณสกัดฝูงมอนสเตอร์ไม่ให้ขึ้นฝั่งได้แม้แต่ตัวเดียว!'
        }
      }
    ]
  },
  {
    id: 'hunter_armory_prototype_test',
    title: 'การทดสอบอาวุธต้นแบบพลังงานพลาสมา-อีเธอร์',
    world: 'hunter',
    category: 'training',
    descriptionTemplate: 'แผนกพัฒนาอาวุธของโนวาอีเธอร์ คอร์ป เชิญ {playerName} มาร่วมทดสอบอาวุธต้นแบบรุ่นใหม่ที่ผสานเทคโนโลยีสมัยใหม่เข้ากับแก่นมอนสเตอร์',
    requirements: { minAgeYears: 17 },
    weight: 35,
    cooldownMonths: 28,
    choices: [
      {
        id: 'c_test_overclock_weapon',
        text: 'ทดสอบเดินเครื่องอาวุธที่กำลังส่งสูงสุด 120%',
        difficulty: 45,
        primaryStat: 'str',
        secondaryStat: 'sense',
        shortTermPreview: 'รับค่าตัวนักทดสอบ 200 เหรียญ และพัฒนาทักษะการใช้อาวุธ',
        longTermPreview: 'เข้าใจการรีดพลังยุทธภัณฑ์ยุคใหม่',
        successOutcome: {
          statChanges: { money: 200, str: 3, sense: 3, mood: 8 },
          grantSkillId: 'skill_cqc_combat',
          grantSkillExp: 45,
          narrativeText: 'คุณควบคุมแรงดีดของอาวุธพลาสมาได้อย่างสมบูรณ์แบบ ทำลายหุ่นทดสอบเกราะเหล็กขาดเป็นสองท่อน!'
        },
        failureOutcome: {
          statChanges: { hp: -12, money: 80 },
          narrativeText: 'อาวุธเกิดความร้อนสูงเกินพิกัดจนลวกมือของคุณเล็กน้อย แต่ทีมวิศวกรก็ได้ข้อมูลสำคัญไปแก้ไข'
        }
      }
    ]
  },
  {
    id: 'hunter_ancient_ruin_inside_gate',
    title: 'ซากอารยธรรมโบราณภายในเกตต่างมิติ',
    world: 'hunter',
    category: 'dungeon',
    descriptionTemplate: 'แทนที่จะเป็นถ้ำธรรมชาติ เกตแห่งนี้กลับเป็นซากเมืองโบราณของโลกต่างมิติที่มีจารึกเกี่ยวกับต้นกำเนิดของรอยแยกเกต!',
    requirements: { minAgeYears: 17 },
    weight: 34,
    cooldownMonths: 32,
    choices: [
      {
        id: 'c_record_gate_origin',
        text: 'บันทึกภาพและถอดรหัสจารึกต้นกำเนิดมิติส่งให้สถาบันวิจัย',
        difficulty: 40,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'รับทุนวิจัยพิเศษ 320 เหรียญ และเพิ่มค่าสติปัญญา',
        longTermPreview: 'ช่วยให้มนุษยชาติเข้าใจธรรมชาติของเกตมากขึ้น',
        successOutcome: {
          statChanges: { money: 320, int: 5, sense: 3, fame: 10 },
          grantSkillId: 'skill_gate_cartography',
          grantSkillExp: 50,
          worldChanges: { threatLevel: -4 },
          narrativeText: 'ข้อมูลจารึกที่คุณค้นพบช่วยให้นักวิทยาศาสตร์พยากรณ์ตำแหน่งการเกิดเกตล่วงหน้าได้แม่นยำขึ้น!'
        }
      }
    ]
  },
  {
    id: 'hunter_poacher_syndicate_clash',
    title: 'แก๊งลักลอบเจาะเกตเถื่อน',
    world: 'hunter',
    category: 'dungeon',
    descriptionTemplate: '{playerName} พบกลุ่มคนร้ายลักลอบเข้าไปขุดหินเวทในเกตที่สมาคมสั่งห้ามเข้า โดยไม่ยอมฆ่าบอสเพื่อเลี้ยงมอนสเตอร์ไว้ฟาร์มแร่ ซึ่งเสี่ยงเกิดดันเจี้ยนเบรกสูงมาก!',
    requirements: { minAgeYears: 17 },
    weight: 35,
    cooldownMonths: 28,
    choices: [
      {
        id: 'c_arrest_gate_poachers',
        text: 'บุกจับกุมแก๊งลักลอบขุดแร่และสังหารบอสเพื่อปิดเกตทันที',
        difficulty: 48,
        primaryStat: 'str',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'รับเงินรางวัลนำจับและส่วนแบ่งหินเวท 290 เหรียญ',
        longTermPreview: 'ป้องกันเหตุการณ์ดันเจี้ยนเบรกล่วงหน้า',
        successOutcome: {
          statChanges: { money: 290, fame: 12, str: 3 },
          worldChanges: { publicSafety: 5, gateActivity: -4 },
          narrativeText: 'คุณรวบตัวแก๊งลักลอบขุดแร่เถื่อนและฟันคอหัวหน้ามอนสเตอร์ปิดเกตลงได้อย่างเด็ดขาด!'
        },
        failureOutcome: {
          statChanges: { hp: -16, stress: 6 },
          narrativeText: 'พวกคนร้ายปล่อยมอนสเตอร์ที่ขังไว้ออกมาถ่วงเวลาแล้วหลบหนีไป คุณต้องออกแรงเคลียร์มอนสเตอร์จนเหนื่อยหอบ'
        }
      }
    ]
  },
  {
    id: 'hunter_awakened_control_clinic',
    title: 'คลินิกฝึกควบคุมพลังสำหรับเด็กที่เพิ่งตื่นพลัง',
    world: 'hunter',
    category: 'random_life',
    descriptionTemplate: 'ศูนย์เยาวชนใน {cityName} ขาดแคลนพี่เลี้ยงที่มีประสบการณ์มาช่วยสอนเด็กวัยรุ่นที่เพิ่งตื่นพลังและยังควบคุมแรงตัวเองไม่ได้จนทำข้าวของพัง',
    requirements: { minAgeYears: 19 },
    weight: 34,
    cooldownMonths: 30,
    choices: [
      {
        id: 'c_volunteer_mentor_youth',
        text: 'สละเวลาไปช่วยสอนพื้นฐานการควบคุมพลังและปรัชญาการใช้ชีวิต',
        difficulty: 0,
        shortTermPreview: 'เพิ่มชื่อเสียง ความสุข และความเข้าใจในพลังของตนเอง',
        longTermPreview: 'สร้างเครือข่ายฮันเตอร์รุ่นใหม่ที่เคารพคุณ',
        successOutcome: {
          statChanges: { fame: 9, mood: 12, sense: 3, stress: -6, hp: -4 },
          worldChanges: { publicSafety: 4 },
          narrativeText: 'แม้จะเหนื่อยล้าจากการช่วยรับมือแรงปะทุพลังของเด็กๆ แต่คำแนะนำของคุณก็ช่วยให้พวกเขาควบคุมพลังได้อย่างปลอดภัยและมองคุณเป็นแบบอย่าง'
        }
      }
    ]
  },
  {
    id: 'hunter_subway_monster_ambush',
    title: 'อสูรพรางตัวหลุดรอดเข้ามาในอุโมงค์รถไฟฟ้า',
    world: 'hunter',
    category: 'random_life',
    descriptionTemplate: 'ขณะโดยสารรถไฟฟ้าใต้ดินใน {cityName} ไฟในขบวนรถดับวูบลงพร้อมเสียงกรงเล็บของมอนสเตอร์กิ้งก่าพรางตัวที่หลุดรอดมาจากเกตใกล้เคียง!',
    requirements: { minAgeYears: 15 },
    weight: 36,
    cooldownMonths: 28,
    choices: [
      {
        id: 'c_detect_invisible_lizard',
        text: 'หลับตาใช้ประสาทสัมผัสจับการสั่นสะเทือนแล้วฟันสกัดมอนสเตอร์พรางตัว',
        difficulty: 45,
        primaryStat: 'sense',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'ช่วยชีวิตผู้โดยสารทั้งขบวนและรับเงินรางวัล 220 เหรียญ',
        longTermPreview: 'เพิ่มค่าประสาทสัมผัสและชื่อเสียง',
        successOutcome: {
          statChanges: { money: 220, fame: 12, sense: 4, mood: 10 },
          narrativeText: 'คุณฟันสวนเข้าใส่ความว่างเปล่าได้อย่างแม่นยำ ร่างของกิ้งก่าอสูรคลายการพรางตัวและล้มตึงลงท่ามกลางเสียงปรบมือของผู้โดยสาร!'
        },
        failureOutcome: {
          statChanges: { hp: -15, stress: 6 },
          narrativeText: 'หางของมอนสเตอร์ฟาดใส่คุณในความมืด แต่คุณก็เปิดประตูฉุกเฉินพาผู้โดยสารหนีออกสู่ชานชาลาได้ทัน'
        }
      }
    ]
  },
  {
    id: 'hunter_corporate_espionage_defense',
    title: 'การจารกรรมข้อมูลแผนที่เกตระดับสูง',
    world: 'hunter',
    category: 'career',
    descriptionTemplate: 'แฮกเกอร์และสายลับธุรกิจพยายามเจาะระบบฐานข้อมูลพิกัดเกตและคลังหินเวทของหน่วยงานที่ {playerName} สังกัดอยู่!',
    requirements: { minAgeYears: 18 },
    weight: 34,
    cooldownMonths: 30,
    choices: [
      {
        id: 'c_trace_and_trap_hacker',
        text: 'วางระบบไฟร์วอลล์ย้อนรอยและส่งทีมรักษาความปลอดภัยเข้าจับกุม',
        difficulty: 42,
        primaryStat: 'int',
        shortTermPreview: 'ปกป้องข้อมูลความลับและรับโบนัส 250 เหรียญ',
        longTermPreview: 'เพิ่มความน่าเชื่อถือในสายอาชีพ',
        successOutcome: {
          statChanges: { money: 250, int: 4, fame: 8 },
          narrativeText: 'คุณแกะรอยสัญญาณย้อนกลับไปถึงรถตู้ของสายลับที่จอดอยู่หน้าตึกและรวบตัวได้คาหนังคาเขา!'
        },
        failureOutcome: {
          statChanges: { stress: 8, money: -40 },
          narrativeText: 'คุณตัดการเชื่อมต่อทันก่อนข้อมูลหลักจะรั่วไหล แต่คนร้ายก็ถอนตัวหนีไปได้ก่อน'
        }
      }
    ]
  },
  {
    id: 'hunter_defense_turret_calibration',
    title: 'การติดตั้งป้อมปืนเรลกันหินเวทรอบกำแพงเมือง',
    world: 'hunter',
    category: 'career',
    descriptionTemplate: 'กองกำลังป้องกันเมือง {cityName} ดำเนินโครงการติดตั้งป้อมปืนอัตโนมัติที่ใช้แก่นคริสตัลมอนสเตอร์เป็นแหล่งพลังงาน',
    requirements: { minAgeYears: 18 },
    weight: 34,
    cooldownMonths: 30,
    choices: [
      {
        id: 'c_calibrate_railgun_cores',
        text: 'เข้าร่วมปรับจูนวงจรพลังงานและทดสอบยิงเป้าจริง',
        difficulty: 38,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'รับค่าตอบแทนโครงการ 210 เหรียญ และเพิ่มความปลอดภัยเมือง',
        longTermPreview: 'พัฒนาทักษะวิศวกรรมหินเวท',
        successOutcome: {
          statChanges: { money: 210, int: 3, sense: 2, fame: 6 },
          grantSkillId: 'skill_core_engineering',
          grantSkillExp: 40,
          worldChanges: { publicSafety: 6, stability: 4 },
          narrativeText: 'ป้อมปืนเรลกันทำงานประสานกันอย่างแม่นยำ สร้างเกราะป้องกันที่แข็งแกร่งให้เขตที่อยู่อาศัยของพลเรือน'
        }
      }
    ]
  },
  {
    id: 'hunter_legacy_documentary',
    title: 'สารคดีบันทึกประวัติศาสตร์ผู้บุกเบิกยุคเกต',
    world: 'hunter',
    category: 'milestone',
    descriptionTemplate: 'หอจดหมายเหตุแห่งชาติติดต่อขอสัมภาษณ์ {playerName} ในฐานะผู้ที่เกิดทันยุคก่อนเกตเปิดและผ่านร้อนผ่านหนาวมาจนถึงยุคปัจจุบัน',
    requirements: { minAgeYears: 32 },
    weight: 40,
    cooldownMonths: 60,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_share_era_chronicle',
        text: 'ถ่ายทอดเรื่องราวการปรับตัวและการต่อสู้ของมนุษยชาติตลอดหลายทศวรรษ',
        difficulty: 0,
        shortTermPreview: 'ได้รับค่าลิขสิทธิ์ 350 เหรียญ และเกียรติยศในฐานะพยานประวัติศาสตร์',
        longTermPreview: 'จารึกชื่อในหอจดหมายเหตุยุคเกต',
        successOutcome: {
          statChanges: { money: 350, fame: 18, mood: 15, stress: -10, hp: -3 },
          setFlags: ['gate_era_chronicler'],
          narrativeText: 'หลังการถ่ายทำและเดินทางลงพื้นที่ย้อนรอยหลายวัน คำบอกเล่าของ {playerName} ก็กลายเป็นเอกสารสำคัญให้คนรุ่นหลังศึกษาเรื่องราวของรุ่นบุกเบิกยุคสองโลก!'
        }
      }
    ]
  },
  {
    id: 'hunter_drone_recon_mapping',
    title: 'การส่งโดรนติดเซ็นเซอร์อีเธอร์สำรวจเกตใหม่',
    world: 'hunter',
    category: 'dungeon',
    descriptionTemplate: 'สมาคมฮันเตอร์ทดสอบส่งฝูงโดรนสอดแนมเข้าไปสแกนแผนที่สามมิติภายในเกตที่เพิ่งเปิดใน {cityName}',
    requirements: { minAgeYears: 16 },
    weight: 35,
    cooldownMonths: 24,
    choices: [
      {
        id: 'c_pilot_ether_drone',
        text: 'บังคับโดรนหลบสิ่งกีดขวางเข้าไปสแกนถึงหน้าห้องบอส',
        difficulty: 35,
        primaryStat: 'sense',
        secondaryStat: 'int',
        shortTermPreview: 'รับค่าจ้างทำแผนที่ 170 เหรียญ และฝึกทักษะการอ่านมิติ',
        longTermPreview: 'ช่วยให้ทีมเรดปลอดภัยขึ้น',
        successOutcome: {
          statChanges: { money: 170, sense: 3, int: 2 },
          grantSkillId: 'skill_gate_cartography',
          grantSkillExp: 40,
          narrativeText: 'แผนที่โฮโลแกรมที่คุณสแกนออกมาแม่นยำ 100% ช่วยให้ทีมเรดเข้าเคลียร์เกตได้โดยไม่ติดกับดักเลย!'
        },
        failureOutcome: {
          statChanges: { money: 50, stress: 4 },
          narrativeText: 'คลื่นรบกวนในเกตทำให้โดรนขาดการติดต่อกลางทาง แต่ก็ได้แผนที่ครึ่งแรกมาใช้งาน'
        }
      }
    ]
  },
  {
    id: 'hunter_guild_charity_match',
    title: 'ศึกประลองกระชับมิตรระหว่างกิลด์ฮันเตอร์',
    world: 'hunter',
    category: 'training',
    descriptionTemplate: 'สนามกีฬาแห่งชาติ {cityName} จัดแมตช์ประลองยุทธวิธีระหว่างตัวแทนสังกัดต่างๆ เพื่อระดมทุนเข้ากองทุนป้องกันเมือง',
    requirements: { minAgeYears: 17 },
    weight: 35,
    cooldownMonths: 24,
    choices: [
      {
        id: 'c_compete_charity_match',
        text: 'ลงสนามประลองโชว์ทักษะการต่อสู้ระยะประชิด',
        difficulty: 45,
        primaryStat: 'agi',
        secondaryStat: 'str',
        combatCheck: true,
        shortTermPreview: 'ชิงเงินรางวัลพิเศษ 230 เหรียญ และชื่อเสียง',
        longTermPreview: 'เพิ่มความคล่องตัวและพละกำลัง',
        successOutcome: {
          statChanges: { money: 230, fame: 11, agi: 3, str: 3, mood: 10 },
          narrativeText: 'ลีลาการหลบหลีกและสวนกลับอันเฉียบขาดของคุณเรียกเสียงเชียร์ลั่นสนามกีฬา!'
        },
        failureOutcome: {
          statChanges: { hp: -10, fame: 3, agi: 1 },
          narrativeText: 'แม้จะแพ้คะแนนไปอย่างฉิวเฉียด แต่ผู้ชมก็ประทับใจในความมุ่งมั่นของคุณ'
        }
      }
    ]
  },
  {
    id: 'hunter_magic_beast_pet_center',
    title: 'ศูนย์วิจัยมอนสเตอร์เชื่องสายพันธุ์พิเศษ',
    world: 'hunter',
    category: 'random_life',
    descriptionTemplate: 'นักชีววิทยาเกตค้นพบว่าลูกหมาป่าคริสตัลบางตัวที่เกิดในเกตระดับต่ำไม่มีสัญชาตญาณดุร้าย และสามารถฝึกเป็นผู้ช่วยตรวจจับคลื่นเกตได้',
    requirements: { minAgeYears: 16 },
    weight: 32,
    cooldownMonths: 36,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_train_crystal_hound',
        text: 'เข้าร่วมโครงการฝึกสุนัขคริสตัลด้วยคลื่นอีเธอร์ของตนเอง',
        difficulty: 38,
        primaryStat: 'sense',
        secondaryStat: 'mana',
        shortTermPreview: 'เพิ่มประสาทสัมผัสและได้คู่หูช่วยเตือนภัย',
        longTermPreview: 'ลดความเครียดและเพิ่มความปลอดภัย',
        successOutcome: {
          statChanges: { sense: 5, mood: 14, stress: -10 },
          setFlags: ['has_crystal_hound'],
          narrativeText: 'เจ้าสุนัขคริสตัลจำคลื่นพลังของคุณได้และกลายเป็นผู้ช่วยเตือนภัยที่ซื่อสัตย์!'
        }
      }
    ]
  },
  {
    id: 'hunter_insurance_actuary_crisis',
    title: 'การประเมินความเสี่ยงประกันภัยอาคารเขตเกต',
    world: 'hunter',
    category: 'career',
    descriptionTemplate: 'บริษัทประกันภัยใน {cityName} ต้องการผู้เชี่ยวชาญช่วยคำนวณความเสี่ยงการเกิดเกตในย่านธุรกิจใหม่เพื่อกำหนดเบี้ยประกันที่เป็นธรรม',
    requirements: { minAgeYears: 18 },
    weight: 35,
    cooldownMonths: 28,
    choices: [
      {
        id: 'c_calculate_gate_risk_model',
        text: 'ใช้ข้อมูลความถี่อีเธอร์และสถิติสร้างโมเดลประเมินความเสี่ยง',
        difficulty: 40,
        primaryStat: 'int',
        shortTermPreview: 'รับค่าที่ปรึกษา 240 เหรียญ',
        longTermPreview: 'พัฒนาทักษะการเงินและการวิเคราะห์',
        successOutcome: {
          statChanges: { money: 240, int: 4, fame: 6 },
          grantSkillId: 'skill_finance',
          grantSkillExp: 40,
          worldChanges: { economy: 4 },
          narrativeText: 'โมเดลคณิตศาสตร์ของคุณแม่นยำจนบริษัทประกันและนักลงทุนกล้ากลับมาลงทุนในย่านธุรกิจอีกครั้ง!'
        }
      }
    ]
  },
  {
    id: 'hunter_ether_weather_storm',
    title: 'พายุฝนฟ้าคะนองปนเปื้อนอนุภาคอีเธอร์',
    world: 'hunter',
    category: 'random_life',
    descriptionTemplate: 'เมฆพายุที่พัดผ่านรอยแยกเกตบนท้องฟ้าก่อให้เกิดสายฟ้าสีครามผ่าลงมาตามเสาส่งไฟฟ้าของ {cityName}',
    requirements: { minAgeYears: 15 },
    weight: 34,
    cooldownMonths: 30,
    choices: [
      {
        id: 'c_ground_ether_surge',
        text: 'ช่วยทีมวิศวกรติดตั้งสายล่อฟ้าหินเวทระบายพลังงานลงดิน',
        difficulty: 40,
        primaryStat: 'vit',
        secondaryStat: 'int',
        shortTermPreview: 'ป้องกันไฟดับทั้งเมืองและรับเบี้ยเลี้ยงฉุกเฉิน 180 เหรียญ',
        longTermPreview: 'ซึมซับพลังงานอีเธอร์บางส่วน',
        successOutcome: {
          statChanges: { money: 180, mana: 4, vit: 2, fame: 6 },
          worldChanges: { stability: 3 },
          narrativeText: 'สายล่อฟ้าหินเวทดูดซับสายฟ้าสีครามลงสู่แบตเตอรี่สำรองของเมืองได้อย่างปลอดภัย!'
        },
        failureOutcome: {
          statChanges: { hp: -12, mana: 2 },
          narrativeText: 'กระแสไฟฟ้าสถิตช็อตคุณชาไปทั้งแขน แต่ระบบตัดไฟอัตโนมัติก็ทำงานทันเวลา'
        }
      }
    ]
  },
  {
    id: 'hunter_retired_veteran_bar',
    title: 'บาร์ลับของเหล่าฮันเตอร์รุ่นเก๋าผู้รอดชีวิต',
    world: 'hunter',
    category: 'random_life',
    descriptionTemplate: '{playerName} ได้รับคำเชิญให้เข้าไปในบาร์เล็กๆ ย่านเมืองเก่า ซึ่งเป็นที่รวมตัวของอดีตฮันเตอร์และพอร์ตเตอร์รุ่นบุกเบิกยุคเกตปีแรก',
    requirements: { minAgeYears: 20 },
    weight: 36,
    cooldownMonths: 30,
    choices: [
      {
        id: 'c_listen_veteran_survival_tips',
        text: 'เลี้ยงเครื่องดื่มรุ่นพี่ (จ่าย 50) เพื่อฟังเคล็ดลับการเอาชีวิตรอดในเกตวิปริต',
        requirements: { minMoney: 50 },
        difficulty: 0,
        shortTermPreview: 'จ่าย 50 เหรียญ ได้รับความรู้และประสาทสัมผัสการระวังภัยล้ำค่า',
        longTermPreview: 'เพิ่มทักษะการอ่านโครงสร้างเกต',
        successOutcome: {
          statChanges: { money: -50, sense: 5, int: 3, mood: 10 },
          grantSkillId: 'skill_gate_cartography',
          grantSkillExp: 45,
          narrativeText: 'เคล็ดลับการสังเกตสีของตะไคร่น้ำและทิศทางลมในเกตจากรุ่นพี่ผู้รอดชีวิต เป็นความรู้ที่ไม่มีสอนในตำราเล่มใด!'
        }
      }
    ]
  }
];

