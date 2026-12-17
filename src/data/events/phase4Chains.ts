import { GameEventDefinition } from '../../types/game';

/**
 * PHASE 4 SECTION 17: 8 Advanced Butterfly Effect Event Chains linked to NPCs & Factions
 * Each chain has 3 steps and at least 2 distinct branching outcomes.
 * Includes Section 17 Porter -> Hunter -> Guild Founder -> City Defense example!
 */
export const PHASE4_CHAIN_EVENTS: GameEventDefinition[] = [
  // =====================================================
  // CHAIN 1 (HUNTER): ชะตากรรมของลูกหาบเกต (Porter -> Hunter -> Guild Founder)
  // =====================================================
  {
    id: 'p4_hunter_porter_1',
    title: 'ลูกหาบหนุ่มผู้ติดอยู่ในรอยแยกดันเจี้ยนเบรก',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_p4_porter_destiny',
    chainStep: 1,
    descriptionTemplate:
      'ระหว่างเหตุฉุกเฉินใกล้เขตเกตใน {cityName} ลูกหาบหนุ่มผู้ไร้พลังตื่นรู้คนหนึ่งถูกมอนสเตอร์ไล่ต้อนจนบาดเจ็บที่ขา ขณะที่ทีมอื่นกำลังถอนตัว {playerName} ต้องตัดสินใจในเสี้ยววินาที!',
    requirements: { minAgeYears: 14, prerequisiteFlags: ['survived_first_gate_day'] },
    weight: 34,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_p4_porter_rescue',
        text: 'เสี่ยงเข้าขวางมอนสเตอร์และแบกลูกหาบหนีออกมา!',
        difficulty: 30,
        primaryStat: 'agi',
        secondaryStat: 'vit',
        shortTermPreview: 'เสี่ยงบาดเจ็บ แต่ช่วยชีวิตลูกหาบไว้ได้',
        longTermPreview: 'ลูกหาบอาจตื่นพลังและก่อตั้งกิลด์พันธมิตรในอนาคต (Butterfly Effect)',
        successOutcome: {
          statChanges: { fame: 6, mood: 8, hp: -6 },
          setFlags: ['p4_saved_porter'],
          npcEffects: {
            role: 'friend',
            affectionDelta: 18,
            trustDelta: 20,
            relationshipTagToAdd: 'Benefactor',
            addMemoryTag: 'helped',
            addMemoryText: 'ช่วยชีวิตไว้จากเหตุการณ์เกตปะทุเมื่อวัยเยาว์'
          },
          scheduleConsequence: {
            delayMonths: 48,
            description: 'ลูกหาบที่คุณเคยช่วยชีวิตตื่นพลังขึ้นเป็นฮันเตอร์ดาวรุ่ง',
            forcedEventId: 'p4_hunter_porter_2',
            requiredAliveNpcRole: 'friend',
            fallbackConsequenceText: 'ลูกหาบที่คุณเคยช่วยเสียชีวิตไปก่อนวัยอันควร แต่ครอบครัวของเขาส่งเงินตอบแทนคุณ',
            fallbackFlagToSet: 'p4_porter_legacy_honored'
          },
          narrativeText: 'คุณเข้าสกัดคมเขี้ยวมอนสเตอร์และพยุงลูกหาบหนุ่มออกมาได้สำเร็จ เขาจดจำชื่อของคุณไว้ในใจด้วยความซาบซึ้ง!'
        },
        failureOutcome: {
          statChanges: { hp: -18, stress: 10, fame: 3 },
          setFlags: ['p4_saved_porter'],
          scheduleConsequence: {
            delayMonths: 48,
            description: 'ลูกหาบที่คุณบาดเจ็บเพื่อช่วยชีวิตกลับมาหาคุณหลังตื่นพลัง',
            forcedEventId: 'p4_hunter_porter_2',
            requiredAliveNpcRole: 'friend'
          },
          narrativeText: 'คุณได้รับบาดแผลฉกรรจ์ที่ไหล่แต่ยังลากลูกหาบหนีพ้นปากเกตมาได้หวุดหวิด!'
        }
      },
      {
        id: 'c_p4_porter_ignore',
        text: 'รักษาระยะห่างและแจ้งหน่วยกู้ภัยสมาคมเข้าช่วยเหลือแทน',
        difficulty: 0,
        shortTermPreview: 'ปลอดภัย ไม่เสี่ยงบาดเจ็บ',
        longTermPreview: 'ลูกหาบรอดชีวิตแต่กลายเป็นคู่แข่งที่เย็นชา',
        successOutcome: {
          statChanges: { int: 2, stress: -2 },
          setFlags: ['p4_abandoned_porter'],
          npcEffects: {
            role: 'rival',
            affectionDelta: -15,
            trustDelta: -15,
            relationshipTagToAdd: 'Rival',
            addMemoryTag: 'betrayed',
            addMemoryText: 'เพิกเฉยต่อการช่วยเหลือในวันเกตปะทุ'
          },
          scheduleConsequence: {
            delayMonths: 48,
            description: 'ลูกหาบที่รอดชีวิตด้วยตนเองตื่นพลังด้วยความแค้นใจ',
            forcedEventId: 'p4_hunter_porter_2',
            requiredAliveNpcRole: 'rival'
          },
          narrativeText: 'คุณเลือกความปลอดภัยและถอนตัวตามระเบียบ หน่วยกู้ภัยช่วยเขาออกมาได้ในภายหลังแต่สายตาที่เขามองคุณเต็มไปด้วยความเย็นชา'
        }
      }
    ]
  },
  {
    id: 'p4_hunter_porter_2',
    title: 'การกลับมาของอดีตลูกหาบในฐานะฮันเตอร์ผู้ก่อตั้งกิลด์',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_p4_porter_destiny',
    chainStep: 2,
    descriptionTemplate:
      'หลายปีผ่านไป อดีตลูกหาบในวันนั้นได้ตื่นพลังเป็นฮันเตอร์ระดับสูงและกำลังระดมทุนก่อตั้งกิลด์ใหม่ใน {cityName} เขาเดินทางมาพบ {playerName} อีกครั้ง!',
    requirements: { minAgeYears: 18 },
    weight: 90,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_p4_porter_ally_guild',
        text: 'ร่วมสนับสนุนการก่อตั้งกิลด์และผูกพันธมิตรระยะยาว (150 เหรียญ)',
        requirements: { minMoney: 150 },
        difficulty: 0,
        shortTermPreview: 'จ่าย 150 เหรียญ · ได้รับตำแหน่งที่ปรึกษากิตติมศักดิ์และชื่อเสียง',
        longTermPreview: 'กิลด์ใหม่จะกลายเป็นปราการสำคัญช่วยปกป้องเมืองในอนาคต',
        successOutcome: {
          statChanges: { money: -150, fame: 12, mood: 10 },
          setFlags: ['p4_porter_guild_founded'],
          npcEffects: {
            role: 'friend',
            affectionDelta: 22,
            trustDelta: 25,
            relationshipTagToAdd: 'Partner',
            addMemoryTag: 'worked_together',
            addMemoryText: 'ร่วมทุนก่อตั้งกิลด์ใหม่ด้วยกัน'
          },
          worldChanges: { stability: 6, publicSafety: 6 },
          scheduleConsequence: {
            delayMonths: 60,
            description: 'กิลด์พันธมิตรที่คุณร่วมก่อตั้งเข้าสกัดกั้นมหันตภัยเกตระดับสูง',
            forcedEventId: 'p4_hunter_porter_3',
            makeNpcLeader: true,
            foundNewGuildName: 'กิลด์ดาราพิทักษ์ (Starlight Guardians)',
            requiredAliveNpcRole: 'friend',
            fallbackConsequenceText: 'แม้ผู้ก่อตั้งจะล่วงลับ แต่รองหัวหน้ากิลด์ได้สืบทอดเจตนารมณ์ปกป้องเมืองต่อไป'
          },
          narrativeText: 'การสนับสนุนของคุณทำให้กิลด์ใหม่ถือกำเนิดขึ้นอย่างมั่นคง และพร้อมเคียงข้างคุณในทุกสมรภูมิ!'
        }
      },
      {
        id: 'c_p4_porter_compete_guild',
        text: 'ปฏิเสธการร่วมทุนและประกาศแข่งขันในฐานะคู่แข่งทางสายอาชีพ',
        difficulty: 25,
        primaryStat: 'sense',
        shortTermPreview: 'ไม่เสียเงิน · กระตุ้นการแข่งขันระหว่างกิลด์',
        longTermPreview: 'เกิดศึกชิงสิทธิ์เกตสำคัญในอีก 5 ปีข้างหน้า',
        successOutcome: {
          statChanges: { str: 3, sense: 3, fame: 6 },
          setFlags: ['p4_porter_guild_rival'],
          npcEffects: {
            role: 'rival',
            affectionDelta: -10,
            trustDelta: 5,
            relationshipTagToAdd: 'Rival',
            addMemoryTag: 'competed',
            addMemoryText: 'ประกาศตัวเป็นคู่แข่งในการชิงความเป็นหนึ่งของกิลด์'
          },
          scheduleConsequence: {
            delayMonths: 60,
            description: 'การเผชิญหน้าตัดสินชะตากับกิลด์ของอดีตลูกหาบในศึกดันเจี้ยนเบรก',
            forcedEventId: 'p4_hunter_porter_3'
          },
          narrativeText: 'คุณเลือกเดินบนเส้นทางของตนเอง การแข่งขันอย่างดุเดือดทำให้ทั้งคุณและเขาต่างเร่งพัฒนาฝีมือ!'
        }
      }
    ]
  },
  {
    id: 'p4_hunter_porter_3',
    title: 'ศึกตัดสินปราการเมือง: ผลพวงแห่งการช่วยเหลือในอดีต',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_p4_porter_destiny',
    chainStep: 3,
    descriptionTemplate:
      'เกตระดับสูงเกิดความไม่เสถียรเหนือ {cityName}! กิลด์ของอดีตลูกหาบที่คุณเคยเกี่ยวข้องตั้งแต่ยังเป็นวัยรุ่นได้นำทัพฮันเตอร์เข้าสู่สมรภูมิร่วมกับ {playerName}!',
    requirements: { minAgeYears: 23 },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_p4_porter_joint_victory',
        text: 'ประสานงานกับกิลด์พันธมิตรเข้าปิดผนึกแกนกลางเกต!',
        difficulty: 35,
        primaryStat: 'mana',
        secondaryStat: 'sense',
        shortTermPreview: 'รับเงินรางวัล 500 เหรียญ และชื่อเสียงระดับประเทศ',
        longTermPreview: 'จารึกชื่อในประวัติศาสตร์โลกและลดภัยคุกคามครั้งใหญ่',
        successOutcome: {
          statChanges: { money: 500, fame: 18, mood: 15 },
          setFlags: ['p4_porter_city_savior'],
          worldChanges: { threatLevel: -12, publicSafety: 12, stability: 8 },
          narrativeText: 'ด้วยความเชื่อใจที่สั่งสมมาตั้งแต่เขายังเป็นเพียงลูกหาบ ทีมของคุณและกิลด์พันธมิตรโค่นบอสมิติลงได้อย่างสมบูรณ์แบบ!'
        },
        failureOutcome: {
          statChanges: { money: 200, fame: 8, hp: -22 },
          worldChanges: { threatLevel: -5, publicSafety: 4 },
          narrativeText: 'การปะทะดุเดือดจนคุณบาดเจ็บ แต่กองกำลังกิลด์พันธมิตรเข้าคุ้มกันและปิดผนึกเกตได้ทันเวลา!'
        }
      },
      {
        id: 'c_p4_porter_solo_claim',
        text: 'ชิงบุกเดี่ยวตัดหน้าเพื่อกวาดแกนเวทบอสทั้งหมดไว้แต่เพียงผู้เดียว!',
        difficulty: 55,
        primaryStat: 'str',
        secondaryStat: 'agi',
        shortTermPreview: 'หากสำเร็จได้เงิน 800 เหรียญ แต่ทำลายความสัมพันธ์',
        longTermPreview: 'กลายเป็นตำนานผู้เด็ดเดี่ยวแต่สูญเสียพันธมิตร',
        successOutcome: {
          statChanges: { money: 800, fame: 14, str: 4 },
          setFlags: ['p4_porter_betrayed_loot'],
          npcEffects: {
            role: 'rival',
            affectionDelta: -35,
            trustDelta: -40,
            relationshipTagToAdd: 'Enemy',
            addMemoryTag: 'betrayed',
            addMemoryText: 'ชิงแกนเวทบอสตัดหน้าในศึกป้องกันเมือง'
          },
          worldChanges: { threatLevel: -8, warTension: 8 },
          narrativeText: 'คุณสังหารบอสและคว้าแกนเวทมูลค่ามหาศาลมาครอง ท่ามกลางสายตาโกรธแค้นของอดีตสหาย!'
        },
        failureOutcome: {
          statChanges: { hp: -30, stress: 15, fame: -5 },
          narrativeText: 'ความมุทะลุทำให้คุณพลาดท่าถูกบอสโจมตีสาหัส ต้องให้ทีมกิลด์อื่นเข้าช่วยชีวิตอย่างน่าอับอาย'
        }
      }
    ]
  },

  // =====================================================
  // CHAIN 2 (HUNTER): วิกฤตผู้สืบทอดกิลด์ใหญ่ (Guild Succession Crisis)
  // =====================================================
  {
    id: 'p4_hunter_guild_succ_1',
    title: 'รอยร้าวในสภาบริหารกิลด์แนวหน้า',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_p4_guild_succession',
    chainStep: 1,
    descriptionTemplate:
      'ผู้นำอาวุโสของกิลด์ใหญ่ใน {cityName} ล้มป่วยจากการปนเปื้อนคลื่นอีเธอร์ เกิดศึกชิงตำแหน่งผู้สืบทอดระหว่าง "สายพิทักษ์ประชาชน" และ "สายทุนนิยมล่ากำไร" ซึ่งทั้งสองฝ่ายต่างทาบทาม {playerName}!',
    requirements: { minAgeYears: 18, prerequisiteFlags: ['survived_first_gate_day'] },
    weight: 32,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_p4_succ_support_guardian',
        text: 'หนุนหลังฝ่ายพิทักษ์ประชาชนของเพื่อนร่วมรุ่น',
        difficulty: 0,
        shortTermPreview: 'เพิ่มความเชื่อใจกับเพื่อนและสมาคมฮันเตอร์',
        longTermPreview: 'นำไปสู่การปฏิรูปกิลด์เพื่อความปลอดภัยของเมือง',
        successOutcome: {
          statChanges: { fame: 7, mood: 5, stress: 5 },
          setFlags: ['p4_guild_backed_guardian'],
          npcEffects: {
            role: 'friend',
            affectionDelta: 15,
            trustDelta: 18,
            relationshipTagToAdd: 'Partner',
            addMemoryTag: 'helped',
            addMemoryText: 'สนับสนุนในศึกชิงตำแหน่งผู้สืบทอดกิลด์'
          },
          scheduleConsequence: {
            delayMonths: 36,
            description: 'การลงมติเลือกตั้งหัวหน้ากิลด์คนใหม่มาถึงจุดชี้ขาด',
            forcedEventId: 'p4_hunter_guild_succ_2'
          },
          narrativeText: 'คุณประกาศจุดยืนสนับสนุนฝ่ายพิทักษ์ประชาชน สร้างขวัญกำลังใจให้ฮันเตอร์สายอุดมการณ์!'
        }
      },
      {
        id: 'c_p4_succ_support_corporate',
        text: 'จับมือกับฝ่ายทุนนิยมของคู่แข่งเพื่อแลกกับผลตอบแทนก้อนโต',
        difficulty: 0,
        shortTermPreview: 'รับเงินทุนสนับสนุนทันที 250 เหรียญ',
        longTermPreview: 'กิลด์มุ่งเน้นกำไรและความมั่งคั่งแต่ความตึงเครียดเพิ่มขึ้น',
        successOutcome: {
          statChanges: { money: 250, int: 3, stress: 4 },
          setFlags: ['p4_guild_backed_corporate'],
          worldChanges: { warTension: 3, stability: -3 },
          npcEffects: {
            role: 'rival',
            affectionDelta: 12,
            trustDelta: 10,
            relationshipTagToAdd: 'Partner',
            addMemoryTag: 'worked_together',
            addMemoryText: 'จับมือทางธุรกิจในศึกชิงอำนาจกิลด์'
          },
          scheduleConsequence: {
            delayMonths: 36,
            description: 'กลุ่มทุนเตรียมยึดอำนาจบริหารกิลด์อย่างสมบูรณ์',
            forcedEventId: 'p4_hunter_guild_succ_2'
          },
          narrativeText: 'คุณรับเงินสนับสนุนจากกลุ่มทุนและช่วยล็อบบี้สมาชิกกิลด์ให้มุ่งเน้นผลประกอบการ!'
        }
      }
    ]
  },
  {
    id: 'p4_hunter_guild_succ_2',
    title: 'ศึกประลองชี้ขาดตำแหน่งหัวหน้ากิลด์',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_p4_guild_succession',
    chainStep: 2,
    descriptionTemplate:
      'การเจรจาในสภากิลด์ถึงทางตัน ทั้งสองขั้วอำนาจตกลงใช้ธรรมเนียมฮันเตอร์ "ตัดสินด้วยการเคลียร์เกตจำลองและประลองตัวแทน" โดยขอให้ {playerName} ลงสนามเป็นตัวแทนหลัก!',
    requirements: { minAgeYears: 20 },
    weight: 90,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_p4_succ_fight_champion',
        text: 'ก้าวขึ้นสังเวียนในฐานะตัวแทนชี้ขาดและคว้าชัยชนะ!',
        difficulty: 42,
        primaryStat: 'str',
        secondaryStat: 'sense',
        shortTermPreview: 'ประลองฝีมือเพื่อส่งฝ่ายที่คุณหนุนขึ้นครองกิลด์',
        longTermPreview: 'กำหนดทิศทางของกิลด์ใหญ่ในอีก 3 ปีข้างหน้า',
        successOutcome: {
          statChanges: { fame: 14, money: 300, str: 3 },
          setFlags: ['p4_guild_champion_won'],
          scheduleConsequence: {
            delayMonths: 36,
            description: 'ผู้นำกิลด์คนใหม่เชิญคุณรับตำแหน่งสูงสุดหลังปฏิรูปองค์กรสำเร็จ',
            forcedEventId: 'p4_hunter_guild_succ_3'
          },
          narrativeText: 'คุณเอาชนะตัวแทนฝ่ายตรงข้ามได้อย่างเด็ดขาด ส่งผลให้ฝ่ายที่คุณสนับสนุนก้าวขึ้นกุมบังเหียนกิลด์!'
        },
        failureOutcome: {
          statChanges: { hp: -20, stress: 12, fame: 4 },
          setFlags: ['p4_guild_champion_lost'],
          scheduleConsequence: {
            delayMonths: 36,
            description: 'ความขัดแย้งหลังการประลองทำให้กิลด์เผชิญวิกฤตแตกแยก',
            forcedEventId: 'p4_hunter_guild_succ_3'
          },
          narrativeText: 'คุณพ่ายแพ้ไปอย่างฉิวเฉียด ทำให้ขั้วอำนาจในกิลด์เกิดการแบ่งแยกอย่างรุนแรง'
        }
      },
      {
        id: 'c_p4_succ_broker_compromise',
        text: 'ใช้สติปัญญาและบารมีเจรจาแบ่งอำนาจบริหารร่วมกัน',
        difficulty: 38,
        primaryStat: 'int',
        secondaryStat: 'fame',
        shortTermPreview: 'หลีกเลี่ยงการปะทะและรักษาเสถียรภาพกิลด์',
        longTermPreview: 'คุณได้รับการยอมรับในฐานะผู้ประสานงานระดับสูง',
        successOutcome: {
          statChanges: { int: 5, fame: 10, money: 200 },
          setFlags: ['p4_guild_compromise_achieved'],
          worldChanges: { stability: 6, warTension: -6 },
          scheduleConsequence: {
            delayMonths: 36,
            description: 'สภากิลด์ร่วมเชิดชูบทบาทผู้สร้างสันติภาพของคุณ',
            forcedEventId: 'p4_hunter_guild_succ_3'
          },
          narrativeText: 'ข้อเสนอแบ่งฝ่ายปฏิบัติการและฝ่ายการค้าของคุณได้รับการยอมรับจากทั้งสองขั้ว กิลด์รอดพ้นจากการแตกแยก!'
        }
      }
    ]
  },
  {
    id: 'p4_hunter_guild_succ_3',
    title: 'บทสรุปการผลัดเปลี่ยนยุคสมัยของกิลด์',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_p4_guild_succession',
    chainStep: 3,
    descriptionTemplate:
      'ผลพวงจากการตัดสินใจในศึกชิงตำแหน่งผู้สืบทอดกิลด์เมื่อหลายปีก่อนได้ออกผลอย่างชัดเจนในวันนี้ สภากิลด์แห่ง {cityName} เรียกประชุมใหญ่เพื่อประกาศทิศทางระดับประเทศ!',
    requirements: { minAgeYears: 23 },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_p4_succ_take_leadership_dividend',
        text: 'รับตำแหน่งกรรมการบริหารกิตติมศักดิ์และเงินปันผลประจำปี',
        difficulty: 0,
        shortTermPreview: 'รับเงินปันผล 600 เหรียญ และอิทธิพลในวงการฮันเตอร์',
        longTermPreview: 'เพิ่มความมั่นคงและเศรษฐกิจของมหานคร',
        successOutcome: {
          statChanges: { money: 600, fame: 12, mood: 10, stress: 6 },
          setFlags: ['p4_guild_executive_honored'],
          worldChanges: { economy: 7, stability: 6 },
          narrativeText: 'กิลด์เติบโตอย่างแข็งแกร่งภายใต้โครงสร้างใหม่ และมอบส่วนแบ่งผลตอบแทนมหาศาลให้แก่คุณ!'
        }
      },
      {
        id: 'c_p4_succ_redirect_to_defense',
        text: 'ผลักดันให้งบประมาณกิลด์ถูกนำไปสร้างเครือข่ายป้องกันดันเจี้ยนเบรก',
        difficulty: 0,
        shortTermPreview: 'รับชื่อเสียง +18 และลดภัยคุกคามระดับโลก',
        longTermPreview: 'ประชาชนปลอดภัยจากเกตปะทุมากขึ้น',
        successOutcome: {
          statChanges: { fame: 18, money: 200, mood: 12, hp: -4, stress: 5 },
          setFlags: ['p4_guild_defense_patron'],
          worldChanges: { threatLevel: -10, publicSafety: 12, stability: 8 },
          narrativeText: 'การตัดสินใจของคุณช่วยปกป้องชีวิตพลเรือนนับหมื่นจากการตั้งป้อมเรดาร์สกัดเกตทั่วเมือง!'
        }
      }
    ]
  },

  // =====================================================
  // CHAIN 3 (HUNTER): เดิมพันแห่งคู่แข่งร่วมรุ่น (Rival's Reckless Red Gate)
  // =====================================================
  {
    id: 'p4_hunter_rival_1',
    title: 'คำท้าทายของเพื่อนร่วมรุ่นหน้าศูนย์วัดพลัง',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_p4_rival_red_gate',
    chainStep: 1,
    descriptionTemplate:
      'คู่แข่งร่วมรุ่นที่เติบโตมาพร้อมกับ {playerName} ใน {cityName} ประกาศท้าแข่งขันสร้างผลงานพิชิตเกตประจำปี เพื่อพิสูจน์ว่าใครคือดาวรุ่งอันดับหนึ่งของรุ่น!',
    requirements: { minAgeYears: 16, requiresAliveNpcRole: 'rival', prerequisiteFlags: ['survived_first_gate_day'] },
    weight: 35,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_p4_rival_accept_duel',
        text: 'รับคำท้าอย่างสมศักดิ์ศรีและนัดประลองความเร็วในการเคลียร์เกต',
        difficulty: 30,
        primaryStat: 'agi',
        secondaryStat: 'sense',
        shortTermPreview: 'กระตุ้นการเติบโตของทั้งสองฝ่าย',
        longTermPreview: 'สร้างสายสัมพันธ์คู่แข่งที่ยอมรับในฝีมือกัน',
        successOutcome: {
          statChanges: { agi: 4, sense: 3, fame: 6 },
          setFlags: ['p4_rival_honorable_duel'],
          npcEffects: {
            role: 'rival',
            affectionDelta: 12,
            trustDelta: 15,
            relationshipTagToAdd: 'Rival',
            addMemoryTag: 'competed',
            addMemoryText: 'แข่งขันสร้างผลงานอย่างสมศักดิ์ศรีตั้งแต่ยังเป็นดาวรุ่ง'
          },
          scheduleConsequence: {
            delayMonths: 42,
            description: 'คู่แข่งร่วมรุ่นของคุณติดอยู่ในเกตสีแดงที่แปรปรวน',
            forcedEventId: 'p4_hunter_rival_2',
            requiredAliveNpcRole: 'rival'
          },
          narrativeText: 'คุณทำสถิติเคลียร์เกตได้เฉียบคมจนคู่แข่งยอมรับในฝีมือ และสัญญาว่าจะกลับมาวัดฝีมือกันใหม่!'
        }
      },
      {
        id: 'c_p4_rival_humiliate',
        text: 'ตอกกลับต่อหน้าสื่อมวลชนเพื่อกดดันให้คู่แข่งเสียหน้า',
        difficulty: 0,
        shortTermPreview: 'ชื่อเสียง +5 แต่คู่แข่งโกรธแค้นและมุทะลุขึ้น',
        longTermPreview: 'คู่แข่งอาจฝืนเข้าเกตอันตรายเกินตัวเพื่อกู้ชื่อเสียง',
        successOutcome: {
          statChanges: { fame: 5, mood: 3 },
          setFlags: ['p4_rival_provoked'],
          npcEffects: {
            role: 'rival',
            affectionDelta: -18,
            trustDelta: -12,
            relationshipTagToAdd: 'Rival',
            addMemoryTag: 'competed',
            addMemoryText: 'ถูกหยามศักดิ์ศรีต่อหน้าสื่อมวลชน'
          },
          scheduleConsequence: {
            delayMonths: 36,
            description: 'คู่แข่งร่วมรุ่นฝืนนำทีมเข้าเกตสีแดงอันตรายเพื่อลบคำสบประมาท',
            forcedEventId: 'p4_hunter_rival_2',
            requiredAliveNpcRole: 'rival'
          },
          narrativeText: 'คำพูดของคุณทำให้คู่แข่งกำหมัดแน่นด้วยความอับอาย และเร่งรับภารกิจเสี่ยงตายเพื่อเอาชนะคุณ!'
        }
      }
    ]
  },
  {
    id: 'p4_hunter_rival_2',
    title: 'สัญญาณขอความช่วยเหลือจากเกตสีแดงของคู่แข่ง',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_p4_rival_red_gate',
    chainStep: 2,
    descriptionTemplate:
      'เกตที่คู่แข่งร่วมรุ่นของ {playerName} นำทีมเข้าไปสำรวจเกิดการแปรสภาพเป็น Red Gate ระดับสูง! สมาคมกำลังเตรียมหน่วยกู้ภัย แต่ทุกนาทีที่ผ่านไปหมายถึงชีวิตของคนในทีม!',
    requirements: { minAgeYears: 19, requiresAliveNpcRole: 'rival' },
    weight: 92,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_p4_rival_break_in_save',
        text: 'นำทีมบุกทะลวงรอยแยกเกตสีแดงเข้าไปช่วยคู่แข่งด้วยตนเอง!',
        difficulty: 45,
        primaryStat: 'str',
        secondaryStat: 'vit',
        shortTermPreview: 'เสี่ยงอันตรายสูง แต่เปลี่ยนคู่แข่งเป็นสหายร่วมเป็นร่วมตาย',
        longTermPreview: 'คู่แข่งรอดชีวิตและกลายเป็นพันธมิตรระดับสูงในอนาคต',
        successOutcome: {
          statChanges: { fame: 15, str: 3, vit: 3, hp: -12 },
          setFlags: ['p4_rival_rescued_from_red_gate'],
          npcEffects: {
            role: 'rival',
            affectionDelta: 38,
            trustDelta: 40,
            relationshipTagToAdd: 'Friend',
            addMemoryTag: 'helped',
            addMemoryText: 'บุกฝ่าเกตสีแดงเข้ามาช่วยชีวิตไว้ในยามคับขัน'
          },
          scheduleConsequence: {
            delayMonths: 48,
            description: 'คู่แข่งที่คุณช่วยชีวิตก้าวขึ้นเป็นยอดฝีมือและมาตอบแทนคุณ',
            forcedEventId: 'p4_hunter_rival_3',
            requiredAliveNpcRole: 'rival'
          },
          narrativeText: 'คุณทะลวงเข้ากลางวงล้อมอสูรน้ำแข็งและดึงร่างคู่แข่งออกมาได้สำเร็จ ความบาดหมางในอดีตมลายหายไปสิ้น!'
        },
        failureOutcome: {
          statChanges: { hp: -28, stress: 15, fame: 6 },
          setFlags: ['p4_rival_rescued_from_red_gate'],
          npcEffects: {
            role: 'rival',
            affectionDelta: 25,
            trustDelta: 25,
            addMemoryTag: 'helped',
            addMemoryText: 'ยอมเสี่ยงชีวิตบุกเข้ามาช่วยในเกตสีแดงจนบาดเจ็บไปด้วยกัน'
          },
          scheduleConsequence: {
            delayMonths: 48,
            description: 'คู่แข่งที่คุณร่วมเสี่ยงตายฟื้นตัวและกลับมาผสานพลังกับคุณ',
            forcedEventId: 'p4_hunter_rival_3',
            requiredAliveNpcRole: 'rival'
          },
          narrativeText: 'ทั้งคุณและคู่แข่งต่างบาดเจ็บสาหัส แต่การช่วยกันต้านทานจนหน่วยกู้ภัยมาถึงทำให้เกิดมิตรภาพที่แน่นแฟ้น!'
        }
      },
      {
        id: 'c_p4_rival_let_assoc_handle',
        text: 'ปล่อยให้เป็นหน้าที่ของหน่วยกู้ภัยสมาคมตามขั้นตอน',
        difficulty: 0,
        shortTermPreview: 'คุณปลอดภัย 100% แต่คู่แข่งอาจเสียชีวิตหรือพิการ',
        longTermPreview: 'เปลี่ยนโฉมหน้าการแข่งขันของรุ่นคุณไปตลอดกาล',
        successOutcome: {
          statChanges: { stress: 5 },
          setFlags: ['p4_rival_left_to_fate'],
          npcEffects: {
            role: 'rival',
            killNpc: true,
            addMemoryTag: 'caused_loss',
            addMemoryText: 'เสียชีวิตในเกตสีแดงโดยไม่มีใครเข้าช่วยทันเวลา'
          },
          scheduleConsequence: {
            delayMonths: 36,
            description: 'มรดกและบันทึกการต่อสู้สุดท้ายของคู่แข่งถูกส่งมอบให้คุณ',
            forcedEventId: 'p4_hunter_rival_3'
          },
          narrativeText: 'กว่าหน่วยกู้ภัยสมาคมจะเจาะเกตสีแดงเข้าไปได้ก็สายเกินไป ข่าวการเสียชีวิตของคู่แข่งร่วมรุ่นสร้างความสะเทือนใจไปทั่ววงการ...'
        }
      }
    ]
  },
  {
    id: 'p4_hunter_rival_3',
    title: 'ปลายทางแห่งสายสัมพันธ์คู่แข่งร่วมรุ่น',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_p4_rival_red_gate',
    chainStep: 3,
    descriptionTemplate:
      'เวลาผ่านไปหลายปีหลังเหตุการณ์เกตสีแดง ชะตาชีวิตของ {playerName} และคู่แข่งร่วมรุ่นได้เดินทางมาถึงจุดหมายสำคัญในประวัติศาสตร์ฮันเตอร์แห่ง {cityName}!',
    requirements: { minAgeYears: 22 },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_p4_rival_twin_legends',
        text: 'ออกปฏิบัติการเรดระดับประเทศเคียงบ่าเคียงไหล่ในฐานะคู่หูระดับตำนาน!',
        requirements: { requiredFlags: ['p4_rival_rescued_from_red_gate'] },
        difficulty: 0,
        shortTermPreview: 'รับเงินรางวัล 550 เหรียญ · ชื่อเสียง +16 · พลังทีมพุ่งทะยาน',
        longTermPreview: 'ลดภัยคุกคามโลกและสร้างตำนานคู่หูฮันเตอร์',
        successOutcome: {
          statChanges: { money: 550, fame: 16, str: 3, mana: 4, mood: 15, hp: -10, stress: 6 },
          setFlags: ['p4_twin_hunter_legends'],
          worldChanges: { threatLevel: -10, stability: 7 },
          narrativeText: 'การผสานพลังของคุณและเพื่อนร่วมรุ่นที่รอดตายมาด้วยกัน กลายเป็นตำนานบทใหม่ที่ไม่มีเกตใดต้านทานได้!'
        }
      },
      {
        id: 'c_p4_rival_inherit_will',
        text: 'สืบทอดเจตนารมณ์และศัสตราประจำตัวของคู่แข่งเพื่อก้าวต่อไป',
        difficulty: 0,
        shortTermPreview: 'ได้รับแรงบันดาลใจฝึกฝนพลังและเงินมรดกสมทบ 300 เหรียญ',
        longTermPreview: 'แบกรับความหวังของรุ่นไว้บนบ่า',
        successOutcome: {
          statChanges: { money: 300, sense: 5, mana: 5, fame: 8, stress: 6, mood: -3 },
          setFlags: ['p4_inherited_rival_will'],
          narrativeText: 'บันทึกยุทธวิธีที่คู่แข่งทิ้งไว้ช่วยให้คุณก้าวข้ามขีดจำกัดของตนเอง และก้าวเดินต่อไปในฐานะตัวแทนของคนทั้งรุ่น!'
        }
      }
    ]
  },

  // =====================================================
  // CHAIN 4 (HUNTER): เงาขององค์กรอีคลิปส์ (Eclipse Syndicate Infiltration)
  // =====================================================
  {
    id: 'p4_hunter_eclipse_1',
    title: 'ข้อเสนอลับจากตลาดมืดหินเวทอีคลิปส์',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_p4_eclipse_shadow',
    chainStep: 1,
    descriptionTemplate:
      'นายหน้าลึกลับของ "องค์กรลับอีคลิปส์" ติดต่อ {playerName} เป็นการส่วนตัวใน {cityName} เสนอรับซื้อแกนเวทจากเกตในราคาสูงกว่าตลาด 3 เท่าแลกกับการไม่แจ้งพิกัดเกตให้สมาคมทราบ!',
    requirements: { minAgeYears: 17, prerequisiteFlags: ['survived_first_gate_day'] },
    weight: 30,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_p4_eclipse_sting_op',
        text: 'แสร้งทำเป็นตกลงแล้วส่งข้อมูลให้หน่วยข่าวกรองสมาคมซ้อนแผนจับกุม!',
        difficulty: 35,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'ได้รับรางวัลนำจับ 250 เหรียญ และชื่อเสียงในสมาคม',
        longTermPreview: 'เปิดฉากปฏิบัติการกวาดล้างองค์กรอีคลิปส์',
        successOutcome: {
          statChanges: { money: 250, fame: 10, int: 3 },
          setFlags: ['p4_eclipse_informant'],
          worldChanges: { publicSafety: 5, threatLevel: -4 },
          scheduleConsequence: {
            delayMonths: 36,
            description: 'องค์กรอีคลิปส์เตรียมเคลื่อนไหวครั้งใหญ่เพื่อตอบโต้การถูกเปิดโปง',
            forcedEventId: 'p4_hunter_eclipse_2'
          },
          narrativeText: 'ข้อมูลของคุณช่วยให้สมาคมยึดคลังหินเวทเถื่อนได้สำเร็จ และคุณได้รับความไว้วางใจจากผู้ตรวจการระดับสูง!'
        },
        failureOutcome: {
          statChanges: { hp: -15, stress: 10 },
          setFlags: ['p4_eclipse_informant'],
          scheduleConsequence: {
            delayMonths: 36,
            description: 'สายลับอีคลิปส์ไหวตัวทันและเตรียมแผนล้างแค้น',
            forcedEventId: 'p4_hunter_eclipse_2'
          },
          narrativeText: 'คนของอีคลิปส์ไหวตัวทันและจุดชนวนระเบิดควันหนีไปได้ แต่คุณยังเก็บหลักฐานสำคัญส่งสมาคมได้ทัน'
        }
      },
      {
        id: 'c_p4_eclipse_trade_secret',
        text: 'รับข้อเสนอค้าขายลับๆ เพื่อกอบโกยเงินทุนก้อนโตเข้ากระเป๋า',
        difficulty: 0,
        shortTermPreview: 'รับเงินสด 450 เหรียญทันที',
        longTermPreview: 'องค์กรอีคลิปส์ขยายอิทธิพลและอาจดึงคุณเข้าสู่วิกฤตเกตเถื่อน',
        successOutcome: {
          statChanges: { money: 450, stress: 6 },
          setFlags: ['p4_eclipse_partner'],
          worldChanges: { threatLevel: 6, publicSafety: -5 },
          scheduleConsequence: {
            delayMonths: 36,
            description: 'แกนเวทที่คุณขายให้ถูกนำไปใช้ในการทดลองเปิดเกตเทียมของอีคลิปส์',
            forcedEventId: 'p4_hunter_eclipse_2'
          },
          narrativeText: 'เงินสดก้อนโตถูกโอนเข้าบัญชีนิรนามของคุณ ขณะที่แกนเวทถูกขนย้ายเข้าสู่ห้องทดลองใต้ดิน...'
        }
      }
    ]
  },
  {
    id: 'p4_hunter_eclipse_2',
    title: 'ห้องทดลองเกตเทียมใต้ดินแห่งเขตไซเบอร์เหนือ',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_p4_eclipse_shadow',
    chainStep: 2,
    descriptionTemplate:
      'คลื่นอีเธอร์ผิดปกติปะทุขึ้นจากห้องทดลองลับขององค์กรอีคลิปส์! {playerName} พบว่าพวกเขากำลังทดลองบังคับเปิดเกตระดับสูงใจกลางเขตอุตสาหกรรมของ {cityName}!',
    requirements: { minAgeYears: 20 },
    weight: 90,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_p4_eclipse_destroy_reactor',
        text: 'บุกทำลายเครื่องกำเนิดคลื่นมิติเพื่อหยุดการเปิดเกตเทียม!',
        difficulty: 45,
        primaryStat: 'mana',
        secondaryStat: 'agi',
        shortTermPreview: 'ปะทะกับหน่วยรบเงาของอีคลิปส์',
        longTermPreview: 'ตัดทอนกำลังขององค์กรลับและปกป้องเขตเมือง',
        successOutcome: {
          statChanges: { fame: 14, mana: 4, money: 300 },
          setFlags: ['p4_eclipse_reactor_destroyed'],
          worldChanges: { threatLevel: -8, publicSafety: 8, stability: 5 },
          scheduleConsequence: {
            delayMonths: 36,
            description: 'หัวหน้าองค์กรอีคลิปส์ปรากฏตัวในศึกตัดสินครั้งสุดท้าย',
            forcedEventId: 'p4_hunter_eclipse_3'
          },
          narrativeText: 'คุณทำลายแกนเครื่องกำเนิดมิติลงได้ก่อนที่เกตเทียมจะขยายตัว ช่วยชีวิตคนในนิคมอุตสาหกรรมไว้ได้ทั้งหมด!'
        },
        failureOutcome: {
          statChanges: { hp: -25, stress: 12 },
          worldChanges: { threatLevel: 5 },
          scheduleConsequence: {
            delayMonths: 36,
            description: 'องค์กรอีคลิปส์รวบรวมพลังงานที่เหลือเพื่อเปิดศึกสุดท้าย',
            forcedEventId: 'p4_hunter_eclipse_3'
          },
          narrativeText: 'เครื่องกำเนิดระเบิดออกบางส่วนทำให้คุณบาดเจ็บ แม้จะหยุดเกตใหญ่ได้แต่ผู้นำอีคลิปส์ยังหลบหนีไปได้'
        }
      },
      {
        id: 'c_p4_eclipse_seize_research',
        text: 'ฉวยโอกาสยึดข้อมูลวิจัยการตื่นพลังเทียมมาศึกษาด้วยตนเอง',
        difficulty: 35,
        primaryStat: 'int',
        shortTermPreview: 'เพิ่มค่าสติปัญญาและพลังอีเธอร์อย่างรวดเร็ว',
        longTermPreview: 'ครอบครองความลับต้องห้ามของมิติ',
        successOutcome: {
          statChanges: { int: 6, mana: 8, sense: 4 },
          setFlags: ['p4_eclipse_research_seized'],
          scheduleConsequence: {
            delayMonths: 36,
            description: 'ความลับในข้อมูลวิจัยนำทางคุณไปสู่ฐานบัญชาการสูงสุดของอีคลิปส์',
            forcedEventId: 'p4_hunter_eclipse_3'
          },
          narrativeText: 'คุณดาวน์โหลดพิมพ์เขียวการควบแน่นอีเธอร์ทั้งหมดมาไว้ในครอบครอง ทำให้เข้าใจโครงสร้างพลังลึกซึ้งยิ่งขึ้น!'
        }
      }
    ]
  },
  {
    id: 'p4_hunter_eclipse_3',
    title: 'จุดจบของแผนการคราสทมิฬ (Eclipse Finale)',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_p4_eclipse_shadow',
    chainStep: 3,
    descriptionTemplate:
      'กองกำลังผสมของสมาคมฮันเตอร์และกิลด์หลักปิดล้อมฐานบัญชาการสุดท้ายขององค์กรอีคลิปส์ โดยมี {playerName} เป็นผู้กุมกุญแจสำคัญในการตัดสินชะตาขององค์กรใต้ดินแห่งนี้!',
    requirements: { minAgeYears: 23 },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_p4_eclipse_eradicate',
        text: 'นำทัพบุกทลายฐานบัญชาการและส่งตัวผู้นำอีคลิปส์ขึ้นศาลสมาคม!',
        difficulty: 48,
        primaryStat: 'str',
        secondaryStat: 'mana',
        shortTermPreview: 'เงินรางวัล 650 เหรียญ · ชื่อเสียง +20',
        longTermPreview: 'องค์กรอีคลิปส์ล่มสลาย ความปลอดภัยของโลกพุ่งสูงขึ้น',
        successOutcome: {
          statChanges: { money: 650, fame: 20, mood: 15 },
          setFlags: ['p4_eclipse_syndicate_crushed'],
          worldChanges: { threatLevel: -14, publicSafety: 14, stability: 10 },
          narrativeText: 'คุณโค่นผู้นำสูงสุดของอีคลิปส์ลงได้สำเร็จ ปิดฉากเครือข่ายอาชญากรรมเกตที่คุกคามประเทศมายาวนาน!'
        },
        failureOutcome: {
          statChanges: { money: 250, fame: 10, hp: -22 },
          worldChanges: { threatLevel: -6, publicSafety: 6 },
          narrativeText: 'ฐานทัพของอีคลิปส์ถูกทำลายลงแม้แกนนำบางส่วนจะหลบหนีไปได้ แต่เครือข่ายของพวกเขาก็อ่อนแอลงอย่างมาก'
        }
      },
      {
        id: 'c_p4_eclipse_absorb_network',
        text: 'ลับๆ ฮุบเครือข่ายข่าวกรองและทรัพย์สินของอีคลิปส์มาอยู่ใต้บังคับบัญชา',
        difficulty: 45,
        primaryStat: 'int',
        secondaryStat: 'luck',
        shortTermPreview: 'รับทรัพย์สินลับ 900 เหรียญ และเครือข่ายข้อมูลใต้ดิน',
        longTermPreview: 'ก้าวขึ้นเป็นผู้ทรงอิทธิพลในเงามืด',
        successOutcome: {
          statChanges: { money: 900, int: 5, sense: 4 },
          setFlags: ['p4_shadow_broker_ascended'],
          worldChanges: { economy: 6, warTension: 5 },
          narrativeText: 'คุณยึดครองคลังทรัพย์สินและเครือข่ายข่าวกรองทั้งหมดไว้ในเงามืด กลายเป็นผู้ชักใยเบื้องหลังวงการฮันเตอร์!'
        }
      }
    ]
  },

  // =====================================================
  // CHAIN 5 (ISEKAI): มหาสงครามชายแดนเอลโดรา-วาเลเรีย (Kingdom War & Diplomacy)
  // =====================================================
  {
    id: 'p4_isekai_war_1',
    title: 'วิกฤตการณ์พิพาทเหมืองมิธริลชายแดนวาเลเรีย',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_p4_kingdom_war',
    chainStep: 1,
    descriptionTemplate:
      'ความตึงเครียดระหว่างราชอาณาจักรเอลโดราและจักรวรรดิวาเลเรียเหนือปะทุขึ้นบริเวณเหมืองแร่มิธริลชายแดน! ราชสำนักโซลาริสเปิดรับอาสาสมัครและพ่อค้าเสบียง ขณะที่ทูตสันติภาพพยายามหาทางยับยั้งสงคราม {playerName} จะเลือกบทบาทใด?',
    requirements: { minAgeYears: 16 },
    weight: 35,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_p4_war_enlist_vanguard',
        text: 'อาสาเข้าร่วมกองทัพแนวหน้าเพื่อปกป้องอธิปไตยของอาณาจักรเอลโดรา',
        difficulty: 35,
        primaryStat: 'str',
        secondaryStat: 'vit',
        shortTermPreview: 'ได้รับเบี้ยหวัดทหาร 180 เหรียญ และเกียรติยศ',
        longTermPreview: 'สร้างผลงานในกองทัพและอาจก้าวขึ้นเป็นแม่ทัพในศึกใหญ่',
        successOutcome: {
          statChanges: { money: 180, fame: 8, str: 3, vit: 3 },
          setFlags: ['p4_war_royal_soldier'],
          worldChanges: { stability: 4, warTension: 6 },
          scheduleConsequence: {
            delayMonths: 36,
            description: 'ศึกตัดสินที่ป้อมปราการเหล็กวาเลเรียปะทุขึ้น',
            forcedEventId: 'p4_isekai_war_2'
          },
          narrativeText: 'คุณสร้างผลงานป้องกันด่านหน้าได้อย่างกล้าหาญจนแม่ทัพหลวงจดจำชื่อของคุณได้!'
        }
      },
      {
        id: 'c_p4_war_supply_merchant',
        text: 'จัดตั้งกองคาราวานส่งเสบียงและโพชั่นขายให้กองทัพทั้งสองฝั่ง',
        difficulty: 25,
        primaryStat: 'int',
        secondaryStat: 'luck',
        shortTermPreview: 'ทำกำไรการค้าสงคราม 320 เหรียญ โดยไม่ต้องเสี่ยงคมดาบแนวหน้า',
        longTermPreview: 'สะสมทุนรอนมหาศาลและมีอิทธิพลต่อคลังเสบียงของอาณาจักร',
        successOutcome: {
          statChanges: { money: 320, int: 4, luck: 2 },
          setFlags: ['p4_war_supply_magnate'],
          worldChanges: { economy: 6 },
          scheduleConsequence: {
            delayMonths: 36,
            description: 'สงครามยืดเยื้อทำให้ทุกฝ่ายต้องพึ่งพากองคาราวานเสบียงของคุณ',
            forcedEventId: 'p4_isekai_war_2'
          },
          narrativeText: 'คาราวานโพชั่นและเสบียงของคุณทำกำไรมหาศาล ท่ามกลางความต้องการยุทธปัจจัยที่พุ่งสูงขึ้นทุกวัน!'
        }
      }
    ]
  },
  {
    id: 'p4_isekai_war_2',
    title: 'ศึกปิดล้อมป้อมปราการเหล็กวาเลเรีย',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_p4_kingdom_war',
    chainStep: 2,
    descriptionTemplate:
      'กองทัพใหญ่ของทั้งสองอาณาจักรเผชิญหน้ากันที่สมรภูมิป้อมปราการเหล็ก! การตัดสินใจของ {playerName} ในจังหวะวิกฤตนี้จะเปลี่ยนดุลอำนาจของทวีปเอลโดรา!',
    requirements: { minAgeYears: 19 },
    weight: 90,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_p4_war_break_siege',
        text: 'นำหน่วยกล้าตายบุกทะลวงค่ายบัญชาการข้าศึกเพื่อยุติสงคราม!',
        difficulty: 48,
        primaryStat: 'str',
        secondaryStat: 'mana',
        shortTermPreview: 'เสี่ยงอันตรายสูง แต่หากสำเร็จจะกลายเป็นวีรบุรุษสงคราม',
        longTermPreview: 'ราชอาณาจักรเอลโดราได้รับชัยชนะและปูนบำเหน็จตำแหน่งขุนนาง',
        successOutcome: {
          statChanges: { fame: 18, money: 400, str: 4, mana: 3 },
          setFlags: ['p4_war_hero_of_eldora'],
          worldChanges: { warTension: -14, stability: 10 },
          scheduleConsequence: {
            delayMonths: 36,
            description: 'พิธีลงนามสนธิสัญญาสันติภาพและพระราชทานบรรดาศักดิ์ ณ นครหลวงโซลาริส',
            forcedEventId: 'p4_isekai_war_3'
          },
          narrativeText: 'การบุกทะลวงของคุณทำให้แม่ทัพวาเลเรียยอมจำนน สงครามชายแดนยุติลงด้วยชัยชนะอันเกรียงไกร!'
        },
        failureOutcome: {
          statChanges: { hp: -26, stress: 14, fame: 6 },
          scheduleConsequence: {
            delayMonths: 36,
            description: 'ทั้งสองอาณาจักรที่บอบช้ำเข้าสู่โต๊ะเจรจาสงบศึก',
            forcedEventId: 'p4_isekai_war_3'
          },
          narrativeText: 'แนวป้องกันของวาเลเรียแข็งแกร่งเกินคาด คุณได้รับบาดเจ็บแต่ช่วยให้กองทัพหลักถอยร่นกลับมาตั้งหลักได้อย่างปลอดภัย'
        }
      },
      {
        id: 'c_p4_war_broker_truce',
        text: 'ใช้เครือข่ายการค้าและสหพันธรัฐซิลแวนบีบให้ทั้งสองฝ่ายเจรจาหยุดยิง',
        difficulty: 40,
        primaryStat: 'int',
        secondaryStat: 'fame',
        shortTermPreview: 'หยุดการนองเลือดและเปิดเขตการค้าเสรีชายแดน',
        longTermPreview: 'ได้รับสัมปทานเหมืองแร่มิธริลร่วมระหว่างประเทศ',
        successOutcome: {
          statChanges: { money: 450, int: 5, fame: 12 },
          setFlags: ['p4_war_peacemaker'],
          worldChanges: { warTension: -16, economy: 10, stability: 8 },
          scheduleConsequence: {
            delayMonths: 36,
            description: 'การเปิดเขตเศรษฐกิจพิเศษชายแดนสร้างผลตอบแทนระยะยาวให้คุณ',
            forcedEventId: 'p4_isekai_war_3'
          },
          narrativeText: 'ด้วยอิทธิพลทางเศรษฐกิจและการทูตของคุณ ทั้งสองอาณาจักรยอมวางอาวุธและแบ่งปันผลประโยชน์จากเหมืองมิธริล!'
        }
      }
    ]
  },
  {
    id: 'p4_isekai_war_3',
    title: 'ระเบียบโลกใหม่แห่งทวีปเอลโดรา',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_p4_kingdom_war',
    chainStep: 3,
    descriptionTemplate:
      'สามปีหลังศึกป้อมปราการเหล็ก ประวัติศาสตร์หน้าใหม่ของทวีปเอลโดราได้ถูกจารึกขึ้นโดยมีชื่อของ {playerName} เป็นหนึ่งในผู้กำหนดชะตากรรมของอาณาจักร!',
    requirements: { minAgeYears: 22 },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_p4_war_accept_earldom',
        text: 'รับพระราชทานศักดินาและที่ดินปกครองเขตชายแดนโซลาริส',
        difficulty: 0,
        shortTermPreview: 'รับเงินภาษีศักดินา 650 เหรียญ และชื่อเสียงสูงสุดในราชสำนัก',
        longTermPreview: 'อาณาจักรมั่นคงและตระกูลของคุณรุ่งเรืองสืบไป',
        successOutcome: {
          statChanges: { money: 650, fame: 18, mood: 15, hp: -5, stress: 7 },
          setFlags: ['p4_isekai_frontier_lord'],
          worldChanges: { stability: 8, publicSafety: 8 },
          narrativeText: 'คุณได้รับการแต่งตั้งเป็นผู้พิทักษ์เขตชายแดน มีกองกำลังและรายได้จากศักดินาหลั่งไหลเข้ามาอย่างมั่นคง!'
        }
      },
      {
        id: 'c_p4_war_mithril_consortium',
        text: 'ก่อตั้งบรรษัทการค้าแร่มิธริลข้ามอาณาจักรร่วมกับพันธมิตร',
        difficulty: 0,
        shortTermPreview: 'รับผลกำไรการค้า 800 เหรียญ และกระตุ้นเศรษฐกิจทั่วทวีป',
        longTermPreview: 'เศรษฐกิจทวีปเอลโดราเฟื่องฟูถึงขีดสุด',
        successOutcome: {
          statChanges: { money: 800, int: 4, fame: 12, stress: 8, mood: -2 },
          setFlags: ['p4_isekai_mithril_tycoon'],
          worldChanges: { economy: 12, warTension: -8 },
          narrativeText: 'เครือข่ายการค้าแร่มิธริลของคุณเชื่อมโยงทั้งสามอาณาจักรเข้าด้วยกัน สร้างความมั่งคั่งที่ไม่มีสงครามใดทำลายได้!'
        }
      }
    ]
  },

  // =====================================================
  // CHAIN 6 (ISEKAI): มรดกตระกูลและทายาทผู้สืบทอด (Noble Lineage & Succession)
  // =====================================================
  {
    id: 'p4_isekai_noble_1',
    title: 'วิกฤตหนี้สินและเกียรติยศของตระกูลเก่าแก่',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_p4_noble_lineage',
    chainStep: 1,
    descriptionTemplate:
      'สหายร่วมรุ่นจากตระกูลขุนนางเก่าแก่ใน {cityName} มาขอคำปรึกษาจาก {playerName} หลังหัวหน้าตระกูลล้มป่วยและถูกขุนนางคู่แข่งบีบให้ขายคฤหาสน์ประจำตระกูล!',
    requirements: { minAgeYears: 16, requiresAliveNpcRole: 'friend' },
    weight: 33,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_p4_noble_help_debt',
        text: 'มอบเงินช่วยเหลือ 150 เหรียญและช่วยวางแผนฟื้นฟูกิจการตระกูล',
        requirements: { minMoney: 150 },
        difficulty: 0,
        shortTermPreview: 'จ่าย 150 เหรียญ · สหายซาบซึ้งและจดจำคุณเป็นผู้มีพระคุณ',
        longTermPreview: 'เมื่อสหายขึ้นเป็นผู้นำตระกูลจะตอบแทนคุณอย่างงาม',
        successOutcome: {
          statChanges: { money: -150, fame: 6, mood: 8 },
          setFlags: ['p4_helped_noble_friend'],
          npcEffects: {
            role: 'friend',
            affectionDelta: 24,
            trustDelta: 25,
            relationshipTagToAdd: 'Benefactor',
            addMemoryTag: 'helped',
            addMemoryText: 'ยื่นมือช่วยกอบกู้ตระกูลในยามวิกฤตล้มละลาย'
          },
          scheduleConsequence: {
            delayMonths: 42,
            description: 'สหายของคุณก้าวขึ้นรับตำแหน่งผู้นำตระกูลคนใหม่',
            forcedEventId: 'p4_isekai_noble_2',
            requiredAliveNpcRole: 'friend',
            fallbackConsequenceText: 'แม้สหายจะล่วงลับ แต่ทายาทของตระกูลได้ส่งมอบมรดกแทนคำขอบคุณให้แก่คุณ'
          },
          narrativeText: 'ความช่วยเหลือของคุณทำให้ตระกูลของสหายรอดพ้นจากการถูกยึดทรัพย์ และสร้างสายสัมพันธ์ที่ไม่มีวันเสื่อมคลาย!'
        }
      },
      {
        id: 'c_p4_noble_buy_estate',
        text: 'ฉวยโอกาสกว้านซื้อที่ดินของตระกูลสหายในราคาถูกมาเป็นของตนเอง',
        requirements: { minMoney: 120 },
        difficulty: 0,
        shortTermPreview: 'จ่าย 120 เหรียญเพื่อได้ทรัพย์สินมูลค่าสูง แต่ทำลายมิตรภาพ',
        longTermPreview: 'สหายกลายเป็นศัตรูที่มุ่งทวงคืนศักดิ์ศรีตระกูล',
        successOutcome: {
          statChanges: { money: 180, fame: 4 },
          setFlags: ['p4_seized_noble_estate'],
          npcEffects: {
            role: 'friend',
            affectionDelta: -40,
            trustDelta: -45,
            relationshipTagToAdd: 'Enemy',
            addMemoryTag: 'betrayed',
            addMemoryText: 'ฉวยโอกาสฮุบที่ดินประจำตระกูลในยามวิกฤต'
          },
          scheduleConsequence: {
            delayMonths: 42,
            description: 'อดีตสหายที่สร้างตัวขึ้นมาใหม่เตรียมทวงคืนเกียรติยศของตระกูล',
            forcedEventId: 'p4_isekai_noble_2'
          },
          narrativeText: 'คุณทำกำไรจากการเก็งกำไรที่ดินขุนนางได้อย่างงดงาม แต่ต้องแลกด้วยสายตาเคียดแค้นของอดีตเพื่อนสนิท!'
        }
      }
    ]
  },
  {
    id: 'p4_isekai_noble_2',
    title: 'พิธีสืบทอดตราประจำตระกูลแห่งโซลาริส',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_p4_noble_lineage',
    chainStep: 2,
    descriptionTemplate:
      'เวลาผ่านไป ตระกูลขุนนางที่คุณเคยเข้าไปพัวพันในอดีตได้ก้าวสู่ยุคของผู้นำรุ่นใหม่ และเชิญ {playerName} เข้าร่วมงานชุมนุมสภาขุนนางแห่ง {cityName}!',
    requirements: { minAgeYears: 19 },
    weight: 90,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_p4_noble_form_house_alliance',
        text: 'ผูกพันธมิตรทางการเมืองและการค้ากับตระกูลขุนนางรุ่นใหม่',
        difficulty: 25,
        primaryStat: 'int',
        shortTermPreview: 'ได้รับเงินปันผล 280 เหรียญ และอิทธิพลในราชสำนัก',
        longTermPreview: 'ปูทางสู่การเป็นตระกูลมหาอำนาจของอาณาจักร',
        successOutcome: {
          statChanges: { money: 280, fame: 10, int: 3 },
          setFlags: ['p4_noble_house_allied'],
          worldChanges: { economy: 5, stability: 4 },
          scheduleConsequence: {
            delayMonths: 48,
            description: 'พันธมิตรตระกูลขุนนางเสนอชื่อคุณขึ้นดำรงตำแหน่งในสภาสูงแห่งเอลโดรา',
            forcedEventId: 'p4_isekai_noble_3'
          },
          narrativeText: 'การจับมือระหว่างคุณและผู้นำตระกูลคนใหม่สร้างขั้วอำนาจทางเศรษฐกิจที่ทรงอิทธิพลในนครหลวง!'
        }
      },
      {
        id: 'c_p4_noble_duel_for_honor',
        text: 'รับคำท้าประลองยุทธ์กลางสภาขุนนางเพื่อยุติข้อพิพาทในอดีต',
        difficulty: 42,
        primaryStat: 'str',
        secondaryStat: 'agi',
        shortTermPreview: 'พิสูจน์ความแข็งแกร่งต่อหน้าชนชั้นสูงทั้งนครหลวง',
        longTermPreview: 'สร้างชื่อเสียงด้วยกำลังและยุติความขัดแย้ง',
        successOutcome: {
          statChanges: { fame: 14, str: 4, money: 200 },
          setFlags: ['p4_noble_duel_victor'],
          scheduleConsequence: {
            delayMonths: 48,
            description: 'เกียรติยศจากการประลองทำให้ตระกูลขุนนางยอมจำนนต่อบารมีของคุณ',
            forcedEventId: 'p4_isekai_noble_3'
          },
          narrativeText: 'เพลงดาบและพลังของคุณสยบผู้ท้าชิงลงอย่างราบคาบ ไม่มีขุนนางคนใดกล้าตั้งคำถามต่อสิทธิ์ของคุณอีก!'
        },
        failureOutcome: {
          statChanges: { hp: -20, fame: -4, money: -100 },
          scheduleConsequence: {
            delayMonths: 48,
            description: 'การเจรจายุติข้อพิพาทตระกูลขุนนางครั้งสุดท้าย',
            forcedEventId: 'p4_isekai_noble_3'
          },
          narrativeText: 'คุณเสียจังหวะในการประลองและต้องจ่ายค่าชดเชยบางส่วนเพื่อยุติข้อพิพาท'
        }
      }
    ]
  },
  {
    id: 'p4_isekai_noble_3',
    title: 'รุ่งอรุณแห่งตระกูลผู้ทรงอิทธิพล',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_p4_noble_lineage',
    chainStep: 3,
    descriptionTemplate:
      'สายสัมพันธ์และข้อตกลงกับตระกูลขุนนางที่สั่งสมมาหลายปี ส่งผลให้ชื่อของ {playerName} ได้รับการเสนอขึ้นสู่ทำเนียบผู้ทรงอิทธิพลสูงสุดแห่ง {cityName}!',
    requirements: { minAgeYears: 23 },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_p4_noble_patron_academy',
        text: 'ใช้ทรัพย์สินและบารมีก่อตั้งสถาบันฝึกอบรมนักผจญภัยและนักปราชญ์รุ่นใหม่',
        difficulty: 0,
        shortTermPreview: 'ชื่อเสียง +20 · เงินสนับสนุนจากราชสำนัก +400 เหรียญ',
        longTermPreview: 'ยกระดับความมั่นคงและการศึกษาของอาณาจักรอย่างยั่งยืน',
        successOutcome: {
          statChanges: { money: 400, fame: 20, int: 4, mood: 15, stress: 7 },
          setFlags: ['p4_isekai_grand_patron'],
          worldChanges: { stability: 9, economy: 7, threatLevel: -5 },
          narrativeText: 'สถาบันที่คุณก่อตั้งผลิตยอดฝีมือรุ่นใหม่มากมาย และชื่อของคุณได้รับการยกย่องในฐานะผู้สร้างอนาคตของอาณาจักร!'
        }
      },
      {
        id: 'c_p4_noble_expand_dynasty',
        text: 'รวบรวมกิจการการค้าและที่ดินทั้งหมดเพื่อสร้างมรดกความมั่งคั่งสูงสุด',
        difficulty: 0,
        shortTermPreview: 'รับรายได้รวม 750 เหรียญ และความมั่งคั่งระดับมหาเศรษฐี',
        longTermPreview: 'กระตุ้นเศรษฐกิจนครหลวงให้คึกคัก',
        successOutcome: {
          statChanges: { money: 750, fame: 10, mood: 10, stress: 5 },
          setFlags: ['p4_isekai_wealth_dynasty'],
          worldChanges: { economy: 10, stability: -3 },
          narrativeText: 'อาณาจักรการค้าและที่ดินของคุณสร้างรายได้มหาศาล กลายเป็นหนึ่งในตระกูลที่มั่งคั่งที่สุดของทวีป!'
        }
      }
    ]
  },

  // =====================================================
  // CHAIN 7 (ISEKAI): แผนการปลุกจอมอสูรของภาคีทมิฬ (Shadow Abyss Awakening)
  // =====================================================
  {
    id: 'p4_isekai_abyss_1',
    title: 'ร่องรอยพิธีกรรมมืดของภาคีทมิฬแห่งหุบเหวอสูร',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_p4_shadow_abyss',
    chainStep: 1,
    descriptionTemplate:
      'ระหว่างเดินทางใกล้เขตเขาวงกตโบราณ {playerName} พบแท่นบูชาศิลาสีดำของ "ภาคีทมิฬแห่งหุบเหวอสูร" ที่กำลังดูดซับมานาจากผืนดินเพื่อคลายผนึกอสูรบรรพกาล!',
    requirements: { minAgeYears: 17 },
    weight: 32,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_p4_abyss_purify_altar',
        text: 'ทำลายแท่นบูชาและแจ้งหอคอยมหาปราชญ์เข้าตรวจสอบทันที',
        difficulty: 32,
        primaryStat: 'mana',
        secondaryStat: 'sense',
        shortTermPreview: 'ได้รับเงินรางวัลจากหอคอยมหาปราชญ์ 200 เหรียญ',
        longTermPreview: 'ภาคีทมิฬหมายหัวคุณแต่หอคอยมหาปราชญ์พร้อมหนุนหลัง',
        successOutcome: {
          statChanges: { money: 200, fame: 8, mana: 4 },
          setFlags: ['p4_abyss_altar_purified'],
          worldChanges: { threatLevel: -5, dungeonActivity: -4 },
          scheduleConsequence: {
            delayMonths: 36,
            description: 'ภาคีทมิฬรวบรวมสาวกเข้าบุกชิงศิลาผนึกหลัก',
            forcedEventId: 'p4_isekai_abyss_2'
          },
          narrativeText: 'คุณฟันแท่นบูชาทมิฬจนแตกละเอียดและส่งชิ้นส่วนศิลาให้หอคอยมหาปราชญ์วิเคราะห์แผนการของศัตรู!'
        }
      },
      {
        id: 'c_p4_abyss_absorb_forbidden',
        text: 'ลอบดูดซับพลังงานเวทมืดจากแท่นบูชาเพื่อเสริมพลังเวทของตนเอง',
        difficulty: 38,
        primaryStat: 'mana',
        secondaryStat: 'vit',
        shortTermPreview: 'MANA +10 แต่เสี่ยงถูกพลังมืดกัดกร่อน',
        longTermPreview: 'ครอบครองพลังต้องห้ามที่ใช้ต่อกรหรือควบคุมอสูรได้',
        successOutcome: {
          statChanges: { mana: 10, sense: 4, stress: 6 },
          setFlags: ['p4_abyss_dark_mana_absorbed'],
          worldChanges: { threatLevel: 4 },
          scheduleConsequence: {
            delayMonths: 36,
            description: 'พลังมืดในร่างของคุณสั่นพ้องกับการเคลื่อนไหวใหญ่ของภาคีทมิฬ',
            forcedEventId: 'p4_isekai_abyss_2'
          },
          narrativeText: 'กระแสมานาสีนิลไหลบ่าเข้าสู่วงจรเวทของคุณ เพิ่มอานุภาพเวทมนตร์ขึ้นอย่างก้าวกระโดด!'
        },
        failureOutcome: {
          statChanges: { hp: -22, mana: 4, stress: 12 },
          scheduleConsequence: {
            delayMonths: 36,
            description: 'ภาคีทมิฬเริ่มพิธีกรรมขั้นที่สองในหุบเหวลึก',
            forcedEventId: 'p4_isekai_abyss_2'
          },
          narrativeText: 'คลื่นพลังมืดย้อนกลับเข้าทำร้ายร่างกายของคุณจนกระอักเลือด ก่อนที่คุณจะรีบถอนตัวออกมา'
        }
      }
    ]
  },
  {
    id: 'p4_isekai_abyss_2',
    title: 'ศึกป้องกันมหาวิหารศิลาผนึก',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_p4_shadow_abyss',
    chainStep: 2,
    descriptionTemplate:
      'กองกำลังสาวกภาคีทมิฬและฝูงอสูรบุกโจมตีมหาวิหารศิลาผนึก! สมาคมนักผจญภัยและหอคอยมหาปราชญ์ส่ง {playerName} เข้าสู่แนวหน้าเพื่อยับยั้งการคลายผนึก!',
    requirements: { minAgeYears: 20 },
    weight: 90,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_p4_abyss_defend_seal',
        text: 'ผนึกกำลังกับจอมเวทหอคอยกางบาเรียและสังหารแม่ทัพภาคีทมิฬ!',
        difficulty: 45,
        primaryStat: 'mana',
        secondaryStat: 'str',
        shortTermPreview: 'รับรางวัล 350 เหรียญ · ชื่อเสียง +14',
        longTermPreview: 'รักษาผนึกหลักไว้ได้และเตรียมบุกทลายรังใหญ่ของภาคีทมิฬ',
        successOutcome: {
          statChanges: { money: 350, fame: 14, mana: 4, str: 3 },
          setFlags: ['p4_abyss_seal_defended'],
          worldChanges: { threatLevel: -8, publicSafety: 7 },
          scheduleConsequence: {
            delayMonths: 36,
            description: 'ทัพพันธมิตรเปิดศึกบุกหุบเหวอสูรเพื่อถอนรากถอนโคนภาคีทมิฬ',
            forcedEventId: 'p4_isekai_abyss_3'
          },
          narrativeText: 'คุณโค่นแม่ทัพภาคีทมิฬลงหน้าแท่นศิลา รักษาผนึกโบราณไว้ได้ท่ามกลางเสียงโห่ร้องยินดีของกองทัพ!'
        },
        failureOutcome: {
          statChanges: { hp: -25, stress: 12, fame: 4 },
          worldChanges: { threatLevel: 6, dungeonActivity: 8 },
          scheduleConsequence: {
            delayMonths: 36,
            description: 'อสูรบรรพกาลเริ่มตื่นขึ้นจากรอยร้าวของศิลาผนึก',
            forcedEventId: 'p4_isekai_abyss_3'
          },
          narrativeText: 'ศิลาผนึกเกิดรอยร้าวบางส่วนก่อนที่ทัพเสริมจะมาถึง ทำให้ไอเวทอสูรรั่วไหลออกมาคุกคามทวีป!'
        }
      },
      {
        id: 'c_p4_abyss_capture_bishop',
        text: 'ลอบอ้อมแนวรบไปจับกุมสังฆราชมืดเพื่อเค้นความลับขุมทรัพย์โบราณ',
        difficulty: 40,
        primaryStat: 'agi',
        secondaryStat: 'sense',
        shortTermPreview: 'ยึดทรัพย์สินลับของภาคี 420 เหรียญ',
        longTermPreview: 'ได้แผนที่สู่ห้องโถงใจกลางหุบเหวอสูร',
        successOutcome: {
          statChanges: { money: 420, agi: 4, sense: 4 },
          setFlags: ['p4_abyss_bishop_captured'],
          scheduleConsequence: {
            delayMonths: 36,
            description: 'แผนที่ลับนำคุณสู่ใจกลางหุบเหวอสูรในศึกชี้ชะตา',
            forcedEventId: 'p4_isekai_abyss_3'
          },
          narrativeText: 'คุณจับตัวสังฆราชมืดได้แบบคาหนังคาเขา พร้อมยึดหีบศิลาเวทและแผนที่ลับของภาคีทมิฬ!'
        }
      }
    ]
  },
  {
    id: 'p4_isekai_abyss_3',
    title: 'ศึกตัดสิน ณ ก้นบึ้งหุบเหวอสูร',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_p4_shadow_abyss',
    chainStep: 3,
    descriptionTemplate:
      '{playerName} ก้าวเข้าสู่โถงลึกสุดของหุบเหวอสูร เพื่อเผชิญหน้ากับประมุขภาคีทมิฬและร่างอวตารของอสูรบรรพกาลที่กำลังจะลืมตาตื่น!',
    requirements: { minAgeYears: 23 },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_p4_abyss_slay_avatar',
        text: 'ปลดปล่อยพลังสูงสุดโค่นร่างอวตารอสูรและปิดผนึกหุบเหวตลอดกาล!',
        difficulty: 52,
        primaryStat: 'mana',
        secondaryStat: 'str',
        shortTermPreview: 'รางวัล 700 เหรียญ · ชื่อเสียง +22 · กอบกู้ทวีปเอลโดรา',
        longTermPreview: 'ภาคีทมิฬล่มสลายและโลกกลับคืนสู่ความสงบสุข',
        successOutcome: {
          statChanges: { money: 700, fame: 22, mana: 5, str: 4, mood: 18 },
          setFlags: ['p4_abyss_cult_destroyed'],
          worldChanges: { threatLevel: -16, dungeonActivity: -12, stability: 12, publicSafety: 12 },
          narrativeText: 'การโจมตีตัดสินของคุณสลายร่างอวตารอสูรลงอย่างสมบูรณ์ ชื่อของคุณถูกจารึกในฐานะผู้กอบกู้ทวีปเอลโดรา!'
        },
        failureOutcome: {
          statChanges: { money: 250, fame: 10, hp: -28 },
          worldChanges: { threatLevel: -6 },
          narrativeText: 'คุณบาดเจ็บสาหัสในการปะทะ แต่ยังสามารถถล่มเพดานถ้ำฝังร่างอวตารอสูรไว้ใต้หุบเหวได้สำเร็จ!'
        }
      },
      {
        id: 'c_p4_abyss_bind_core',
        text: 'สะกดแกนพลังอสูรบรรพกาลมาหลอมรวมเป็นแหล่งพลังงานเวทส่วนตัว',
        difficulty: 55,
        primaryStat: 'mana',
        secondaryStat: 'int',
        shortTermPreview: 'MANA +12 · INT +6 · เงิน 500 เหรียญ',
        longTermPreview: 'ก้าวขึ้นเป็นจอมเวทผู้ครอบครองพลังระดับตำนาน',
        successOutcome: {
          statChanges: { mana: 12, int: 6, money: 500, fame: 14 },
          setFlags: ['p4_abyss_core_master'],
          worldChanges: { threatLevel: -10, stability: 6 },
          narrativeText: 'คุณผนึกแกนพลังอสูรไว้ในศิลาดาราประจำตัวสำเร็จ ได้รับขุมพลังเวทอันไร้ขีดจำกัดมาครอบครอง!'
        }
      }
    ]
  },

  // =====================================================
  // CHAIN 8 (COMMON): การปฏิรูปสมาคมและมรดกสู่คนรุ่นหลัง (Guild Reform & Mentorship)
  // =====================================================
  {
    id: 'p4_common_mentor_1',
    title: 'เด็กหนุ่มสาวรุ่นใหม่ผู้มาขอฝากตัวเป็นศิษย์',
    world: 'common',
    category: 'chain',
    chainId: 'chain_p4_mentor_legacy',
    chainStep: 1,
    descriptionTemplate:
      'เมื่อชื่อเสียงและประสบการณ์ของ {playerName} เป็นที่ประจักษ์ใน {cityName} เด็กหนุ่มสาวผู้มีแววตาเป็นประกายแต่ยากไร้ได้เดินทางมาขอฝากตัวเป็นศิษย์เพื่อเรียนรู้วิชาจากคุณ!',
    requirements: { minAgeYears: 24 },
    weight: 34,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_p4_mentor_accept_free',
        text: 'รับเป็นศิษย์ด้วยความเมตตาและถ่ายทอดวิชาให้อย่างเต็มกำลัง',
        difficulty: 0,
        shortTermPreview: 'สร้างสายสัมพันธ์อาจารย์-ศิษย์ และเพิ่มความสุขใจ',
        longTermPreview: 'ศิษย์จะเติบโตเป็นกำลังสำคัญและสร้างชื่อเสียงให้คุณในอนาคต',
        successOutcome: {
          statChanges: { mood: 10, fame: 6, int: 2, hp: -4, stress: 5 },
          setFlags: ['p4_took_apprentice'],
          npcEffects: {
            spawnNewNpc: {
              name: 'ศิษย์เอกผู้มุ่งมั่น',
              role: 'guildmate',
              rank: 'E',
              careerName: 'ศิษย์ผู้สืบทอดวิชา',
              goals: 'สืบทอดวิชาของอาจารย์และก้าวขึ้นเป็นยอดฝีมือ'
            },
            affectionDelta: 30,
            trustDelta: 35,
            relationshipTagToAdd: 'Student',
            addMemoryTag: 'helped',
            addMemoryText: 'รับเข้าเป็นศิษย์และถ่ายทอดวิชาให้โดยไม่หวังสิ่งตอบแทน'
          },
          scheduleConsequence: {
            delayMonths: 48,
            description: 'ศิษย์เอกของคุณลงสนามทดสอบเลื่อนระดับครั้งสำคัญ',
            forcedEventId: 'p4_common_mentor_2'
          },
          narrativeText: 'คุณรับเด็กคนนั้นเป็นศิษย์และเริ่มต้นถ่ายทอดประสบการณ์ชีวิตและวิชาทั้งหมดให้ด้วยความภาคภูมิใจ!'
        }
      },
      {
        id: 'c_p4_mentor_strict_contract',
        text: 'รับเข้าฝึกภายใต้สัญญาแบ่งรายได้ภารกิจในอนาคต 30%',
        difficulty: 0,
        shortTermPreview: 'รับค่าธรรมเนียมแรกเข้า 100 เหรียญ',
        longTermPreview: 'สร้างรายได้ระยะยาวจากผลงานของศิษย์',
        successOutcome: {
          statChanges: { money: 100, int: 3, fame: -2, stress: 3 },
          setFlags: ['p4_contract_apprentice'],
          scheduleConsequence: {
            delayMonths: 48,
            description: 'ผู้รับการฝึกของคุณเริ่มออกปฏิบัติภารกิจระดับสูงและส่งส่วนแบ่งกลับมา',
            forcedEventId: 'p4_common_mentor_2'
          },
          narrativeText: 'คุณวางระบบการฝึกอย่างมืออาชีพพร้อมสัญญาแบ่งผลตอบแทนที่ชัดเจน!'
        }
      }
    ]
  },
  {
    id: 'p4_common_mentor_2',
    title: 'บทพิสูจน์ของศิษย์ในภารกิจวิกฤต',
    world: 'common',
    category: 'chain',
    chainId: 'chain_p4_mentor_legacy',
    chainStep: 2,
    descriptionTemplate:
      'สี่ปีผ่านไป ศิษย์ที่ได้รับการฝึกฝนจาก {playerName} ต้องเผชิญกับภารกิจสอบเลื่อนระดับที่มีความอันตรายสูงผิดปกติใน {cityName}!',
    requirements: { minAgeYears: 27 },
    weight: 90,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_p4_mentor_guide_tactics',
        text: 'ติวเข้มยุทธวิธีรับมือจุดอ่อนบอสและมอบยุทธภัณฑ์สำรองให้ศิษย์',
        difficulty: 25,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'ศิษย์ผ่านการทดสอบอย่างงดงามและสร้างชื่อเสียงให้อาจารย์',
        longTermPreview: 'ศิษย์ก้าวขึ้นเป็นผู้นำรุ่นใหม่ที่คอยหนุนหลังคุณ',
        successOutcome: {
          statChanges: { fame: 12, mood: 10, money: 220 },
          setFlags: ['p4_apprentice_triumphed'],
          scheduleConsequence: {
            delayMonths: 48,
            description: 'ศิษย์เอกของคุณก้าวขึ้นเป็นยอดฝีมือระดับแนวหน้าและจัดงานเชิดชูเกียรติอาจารย์',
            forcedEventId: 'p4_common_mentor_3'
          },
          narrativeText: 'คำแนะนำอันเฉียบคมของคุณช่วยให้ศิษย์พลิกสถานการณ์เอาชนะภารกิจสุดหินได้ท่ามกลางเสียงชื่นชม!'
        }
      },
      {
        id: 'c_p4_mentor_let_stand_alone',
        text: 'ปล่อยให้ศิษย์เผชิญบททดสอบด้วยตนเองเพื่อขัดเกลาจิตใจให้แกร่งกล้า',
        difficulty: 35,
        primaryStat: 'luck',
        shortTermPreview: 'ศิษย์ต้องพึ่งพาตนเองอย่างเต็มที่',
        longTermPreview: 'หากรอดมาได้จะกลายเป็นผู้เชี่ยวชาญที่พึ่งพาตนเองได้ 100%',
        successOutcome: {
          statChanges: { fame: 8, money: 300 },
          setFlags: ['p4_apprentice_self_reliant'],
          scheduleConsequence: {
            delayMonths: 48,
            description: 'ศิษย์ที่ผ่านบททดสอบสุดโหดกลับมาตอบแทนคุณในฐานะยอดฝีมือ',
            forcedEventId: 'p4_common_mentor_3'
          },
          narrativeText: 'แม้จะได้รับบาดแผลกลับมา แต่ศิษย์ของคุณก็ผ่านบททดสอบด้วยลำแข้งของตนเองและเติบโตขึ้นอย่างก้าวกระโดด!'
        }
      }
    ]
  },
  {
    id: 'p4_common_mentor_3',
    title: 'มรดกแห่งปรมาจารย์ผู้สร้างคนรุ่นใหม่',
    world: 'common',
    category: 'chain',
    chainId: 'chain_p4_mentor_legacy',
    chainStep: 3,
    descriptionTemplate:
      'บัดนี้ศิษย์ของ {playerName} ได้ก้าวขึ้นเป็นหนึ่งในเสาหลักขององค์กรใหญ่ใน {cityName} และได้จัดพิธีเชิดชูเกียรติพร้อมมอบผลตอบแทนแห่งความสำเร็จแด่คุณผู้เป็นอาจารย์!',
    requirements: { minAgeYears: 31 },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_p4_mentor_found_school',
        text: 'ร่วมกับศิษย์ขยายสำนักฝึกอบรมให้เป็นสถาบันหลักของเมือง',
        difficulty: 0,
        shortTermPreview: 'รับเงินสนับสนุน 550 เหรียญ · ชื่อเสียง +18',
        longTermPreview: 'ยกระดับความมั่นคงและกำลังพลของโลกอย่างยั่งยืน',
        successOutcome: {
          statChanges: { money: 550, fame: 18, mood: 15, hp: -5, stress: 7 },
          setFlags: ['p4_grandmaster_lineage'],
          worldChanges: { stability: 8, publicSafety: 8, threatLevel: -6 },
          narrativeText: 'สำนักของคุณและศิษย์เอกกลายเป็นสถาบันอันดับหนึ่งที่สร้างผู้พิทักษ์รุ่นใหม่ให้แก่โลกอย่างไม่ขาดสาย!'
        }
      },
      {
        id: 'c_p4_mentor_retire_dividend',
        text: 'รับเงินกตัญญูและส่วนแบ่งรายได้ก้อนใหญ่เพื่อใช้ชีวิตอย่างมั่งคั่ง',
        difficulty: 0,
        shortTermPreview: 'รับเงิน 750 เหรียญ และลดความเครียดสะสม',
        longTermPreview: 'มีหลักประกันความมั่งคั่งตลอดช่วงชีวิตที่เหลือ',
        successOutcome: {
          statChanges: { money: 750, mood: 15, stress: -20, fame: -2 },
          setFlags: ['p4_wealthy_mentor_retired'],
          worldChanges: { economy: 5 },
          narrativeText: 'ศิษย์เอกมอบส่วนแบ่งความสำเร็จก้อนงามให้คุณ ทำให้คุณวางมือจากวงการและใช้ชีวิตได้อย่างมั่งคั่งและภาคภูมิใจ!'
        }
      }
    ]
  }
];
