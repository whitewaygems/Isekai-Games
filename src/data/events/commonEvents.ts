import { GameEventDefinition } from '../../types/game';

export const COMMON_EVENTS: GameEventDefinition[] = [
  // =====================================================
  // COMMON CHAIN 1: เด็กหลงทางกับผู้มีพระคุณ (3 Steps)
  // =====================================================
  {
    id: 'com_chain_orphan_1',
    title: 'เสียงร้องขอความช่วยเหลือในตรอกมืด',
    world: 'common',
    category: 'chain',
    chainId: 'chain_saved_youth',
    chainStep: 1,
    descriptionTemplate:
      'ระหว่างที่ {playerName} เดินกลับบ้านในเมือง {cityName} คุณได้ยินเสียงเด็กคนหนึ่งกำลังถูกอันธพาลเจ้าถิ่นล้อมกรอบชิงทรัพย์และทำร้ายร่างกาย',
    requirements: { minAgeYears: 11, maxAgeYears: 16 },
    weight: 45,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_save_child_brave',
        text: 'พุ่งเข้าไปขวางและช่วยพาเด็กหนีออกมา',
        difficulty: 35,
        primaryStat: 'str',
        secondaryStat: 'agi',
        shortTermPreview: 'เสี่ยงบาดเจ็บ แต่มีโอกาสช่วยชีวิตเด็กไว้ได้',
        longTermPreview: 'เด็กคนนี้จะจดจำบุญคุณของคุณไปตลอดชีวิต (Butterfly Effect)',
        successOutcome: {
          statChanges: { hp: -6, fame: 5, mood: 8 },
          setFlags: ['saved_alley_child'],
          npcEffects: {
            spawnNewNpc: {
              name: 'เรย์ เงาพเนจร',
              role: 'friend',
              rank: 'E',
              careerName: 'นักสู้ฝึกหัดผู้รอดชีวิต',
              goals: 'แข็งแกร่งขึ้นเพื่อตอบแทนผู้มีพระคุณ'
            }
          },
          scheduleConsequence: {
            delayMonths: 48,
            description: 'เด็กที่คุณเคยช่วยไว้ในตรอกมืดเติบโตขึ้นและกลับมาพบคุณอีกครั้ง',
            forcedEventId: 'com_chain_orphan_2',
            flagToSet: 'saved_child_grown'
          },
          narrativeText: 'คุณเข้าปะทะกับกลุ่มอันธพาลและคว้าข้อมือเด็กคนนั้นวิ่งฝ่าความมืดออกมาได้สำเร็จ เด็กน้อยมองคุณด้วยแววตาเปี่ยมความเคารพ'
        },
        failureOutcome: {
          statChanges: { hp: -18, stress: 10 },
          setFlags: ['saved_alley_child'],
          scheduleConsequence: {
            delayMonths: 48,
            description: 'เด็กที่คุณเอาตัวเข้าแลกช่วยไว้กลับมาหาคุณ',
            forcedEventId: 'com_chain_orphan_2'
          },
          narrativeText: 'คุณถูกซ้อมจนสะบักสะบอม แต่การถ่วงเวลาของคุณก็ทำให้เด็กคนนั้นหนีรอดไปได้ก่อนเจ้าหน้าที่ลาดตระเวนจะมาถึง'
        }
      },
      {
        id: 'c_call_guards',
        text: 'ไปตามยามรักษาการณ์ในเมืองมาช่วยเหลือ',
        difficulty: 15,
        primaryStat: 'agi',
        shortTermPreview: 'ปลอดภัยกว่า แต่ใช้เวลาตามคน',
        longTermPreview: 'ช่วยเด็กได้ทันเวลาโดยไม่ต้องเสี่ยงเจ็บตัวมาก',
        successOutcome: {
          statChanges: { int: 2, mood: 4 },
          setFlags: ['saved_alley_child'],
          scheduleConsequence: {
            delayMonths: 48,
            description: 'เด็กที่รอดชีวิตจากความช่วยเหลือของคุณออกตามหาคุณ',
            forcedEventId: 'com_chain_orphan_2'
          },
          narrativeText: 'คุณวิ่งไปแจ้งยามรักษาการณ์อย่างรวดเร็วและนำทางพวกเขามาสกัดอันธพาลได้ทันท่วงที'
        }
      },
      {
        id: 'c_ignore_alley',
        text: 'หลบสายตาเดินเลี่ยงไปเพราะไม่อยากหาเรื่องใส่ตัว',
        difficulty: 0,
        shortTermPreview: 'ปลอดภัยไร้รอยขีดข่วน',
        longTermPreview: 'ความรู้สึกผิดติดค้าง และแก๊งอันธพาลเหิมเกริมขึ้นในเมือง',
        successOutcome: {
          statChanges: { mood: -6, stress: 4 },
          setFlags: ['ignored_alley_child'],
          worldChanges: { publicSafety: -3 },
          narrativeText: 'คุณรีบสาวเท้าเดินผ่านตรอกนั้นไป เสียงร้องเงียบลงทิ้งไว้เพียงความอึดอัดในใจ'
        }
      }
    ]
  },
  {
    id: 'com_chain_orphan_2',
    title: 'การกลับมาของสหายผู้ติดหนี้ชีวิต',
    world: 'common',
    category: 'chain',
    chainId: 'chain_saved_youth',
    chainStep: 2,
    descriptionTemplate:
      'หลายปีผ่านไป เด็กที่คุณเคยช่วยไว้ในตรอกมืดของ {cityName} ได้เติบโตขึ้นอย่างแข็งแกร่งและเดินทางมาขอร่วมฝึกฝนเคียงข้าง {playerName}',
    requirements: { minAgeYears: 15, prerequisiteFlags: ['saved_alley_child'] },
    weight: 80,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_accept_partner',
        text: 'ต้อนรับเขาเป็นสหายร่วมสาบานและฝึกซ้อมด้วยกัน',
        difficulty: 0,
        shortTermPreview: 'เพิ่มค่าสถานะการต่อสู้และกำลังใจ',
        longTermPreview: 'สหายคนนี้จะก้าวขึ้นเป็นกำลังสำคัญในอนาคต',
        successOutcome: {
          statChanges: { str: 4, agi: 4, mood: 10, hp: -5, stress: 4 },
          setFlags: ['orphan_sworn_partner'],
          npcEffects: { role: 'friend', affectionDelta: 25, trustDelta: 30, addMemoryTag: 'sworn_partner', addMemoryText: 'สาบานเป็นสหายร่วมเป็นร่วมตาย' },
          scheduleConsequence: {
            delayMonths: 72,
            description: 'สหายร่วมสาบานของคุณก้าวขึ้นสู่ตำแหน่งผู้นำและกลับมาหนุนหลังคุณ',
            forcedEventId: 'com_chain_orphan_3',
            makeNpcLeader: true
          },
          narrativeText: 'คุณทั้งสองแลกเปลี่ยนวิชาและออกฝึกซ้อมร่วมกัน มิตรภาพที่เกิดจากการช่วยชีวิตกลายเป็นสายสัมพันธ์ที่แน่นแฟ้น'
        }
      },
      {
        id: 'c_fund_partner',
        text: 'มอบเงินทุนสนับสนุนให้เขาไปสร้างสังกัดของตัวเอง',
        requirements: { minMoney: 100 },
        difficulty: 0,
        shortTermPreview: 'จ่ายเงิน 100 เหรียญ',
        longTermPreview: 'เขาจะสร้างเครือข่ายที่มีอิทธิพลและตอบแทนคุณหลายเท่า',
        successOutcome: {
          statChanges: { money: -100, fame: 8, mood: 6 },
          setFlags: ['orphan_funded_leader'],
          scheduleConsequence: {
            delayMonths: 60,
            description: 'เครือข่ายของเด็กที่คุณสนับสนุนเติบโตเป็นกองกำลังใหญ่',
            forcedEventId: 'com_chain_orphan_3',
            makeNpcLeader: true
          },
          narrativeText: 'เขารับถุงเงินด้วยมือที่สั่นเทาและให้คำมั่นสัญญาว่าจะนำความสำเร็จกลับมาตอบแทนคุณอย่างแน่นอน'
        }
      }
    ]
  },
  {
    id: 'com_chain_orphan_3',
    title: 'ร่มเงาแห่งพยัคฆ์ผู้กตัญญู',
    world: 'common',
    category: 'chain',
    chainId: 'chain_saved_youth',
    chainStep: 3,
    descriptionTemplate:
      'เด็กในตรอกมืดที่ {playerName} เคยช่วยไว้ในอดีต บัดนี้ได้ก้าวขึ้นเป็นผู้นำระดับสูงใน {factionName} และนำทรัพยากรพร้อมกองกำลังมาประกาศหนุนหลังคุณอย่างเป็นทางการ',
    requirements: { minAgeYears: 20, prerequisiteFlags: ['saved_alley_child'] },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_alliance_accept',
        text: 'จับมือสร้างพันธมิตรถาวรและรับการสนับสนุนเต็มกำลัง',
        difficulty: 0,
        shortTermPreview: 'ได้รับเงินทุน 800 ชื่อเสียงพุ่งสูง และความมั่นคงเพิ่มขึ้น',
        longTermPreview: 'มีพันธมิตรระดับผู้นำคอยหนุนหลังในทุกวิกฤต',
        successOutcome: {
          statChanges: { money: 800, fame: 18, mood: 15, stress: 6 },
          setFlags: ['butterfly_protector_alliance'],
          worldChanges: { stability: 5, publicSafety: 6 },
          narrativeText: 'การตัดสินใจช่วยชีวิตเด็กคนหนึ่งเมื่อหลายปีก่อน ได้แปรเปลี่ยนเป็นขุมกำลังพันธมิตรที่สั่นสะเทือนทั้งเมือง {cityName}'
        }
      },
      {
        id: 'c_ask_public_charity',
        text: 'ขอให้เขานำกำลังไปปกป้องผู้ยากไร้ในเมืองแทนการให้เงินคุณ',
        difficulty: 0,
        shortTermPreview: 'ชื่อเสียงเกียรติยศเพิ่มขึ้นอย่างมาก',
        longTermPreview: 'เมืองมีความปลอดภัยและเสถียรภาพสูงขึ้นอย่างยั่งยืน',
        successOutcome: {
          statChanges: { fame: 28, mood: 20, luck: 5, stress: 4 },
          setFlags: ['butterfly_city_guardian'],
          worldChanges: { stability: 10, publicSafety: 12, economy: 6 },
          narrativeText: 'ผู้คนทั่วทั้ง {cityName} ต่างยกย่องคุณและสหายในฐานะผู้พิทักษ์ที่แท้จริงของสามัญชน'
        }
      }
    ]
  },

  // =====================================================
  // COMMON CHAIN 2: คู่แข่งตลอดกาล (3 Steps)
  // =====================================================
  {
    id: 'com_chain_rival_1',
    title: 'การประลองท้าทายของดาวรุ่งประจำรุ่น',
    world: 'common',
    category: 'chain',
    chainId: 'chain_eternal_rival',
    chainStep: 1,
    descriptionTemplate:
      'ในการทดสอบความสามารถประจำปีของ {cityName} "{npcName}" ดาวรุ่งผู้หยิ่งทะนงได้เดินเข้ามาชี้หน้าท้าประลองกับ {playerName} ต่อหน้าผู้คนนับร้อย',
    requirements: { minAgeYears: 13, maxAgeYears: 19 },
    weight: 40,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_rival_duel',
        text: 'รับคำท้าและเข้าประลองอย่างสุดกำลัง',
        difficulty: 48,
        primaryStat: 'str',
        secondaryStat: 'agi',
        shortTermPreview: 'ทดสอบฝีมือจริงต่อหน้าฝูงชน',
        longTermPreview: 'จุดชนวนความเป็นคู่แข่งที่จะผลักดันกันและกันไปอีกหลายปี',
        successOutcome: {
          statChanges: { str: 3, fame: 8, mood: 10 },
          setFlags: ['rival_defeated_once', 'has_lifelong_rival'],
          npcEffects: { role: 'rival', affectionDelta: 5, trustDelta: 15, addMemoryTag: 'rival_duel_lost', addMemoryText: 'พ่ายแพ้ให้คุณในการประลองวัยเยาว์' },
          scheduleConsequence: {
            delayMonths: 36,
            description: 'คู่แข่งของคุณฝึกหนักเพื่อกลับมาล้างตา',
            forcedEventId: 'com_chain_rival_2'
          },
          narrativeText: 'คุณเอาชนะเขาได้อย่างขาวสะอาด แม้เขาจะกัดฟันด้วยความเจ็บใจแต่ก็ยอมรับในฝีมือของคุณ'
        },
        failureOutcome: {
          statChanges: { hp: -12, str: 2, stress: 8 },
          setFlags: ['rival_lost_once', 'has_lifelong_rival'],
          npcEffects: { role: 'rival', affectionDelta: -5, addMemoryTag: 'rival_duel_won', addMemoryText: 'เอาชนะคุณในการประลองครั้งแรก' },
          scheduleConsequence: {
            delayMonths: 36,
            description: 'ถึงเวลาที่คุณต้องเผชิญหน้ากับคู่แข่งอีกครั้ง',
            forcedEventId: 'com_chain_rival_2'
          },
          narrativeText: 'คุณพ่ายแพ้ไปเพียงก้าวเดียว ความพ่ายแพ้ครั้งนี้จุดไฟในใจให้คุณต้องฝึกฝนหนักขึ้นกว่าเดิม'
        }
      },
      {
        id: 'c_rival_outsmart',
        text: 'ใช้ไหวพริบและกลยุทธ์หลอกล่อให้เขาเสียจังหวะ',
        difficulty: 42,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'ใช้สมองเอาชนะพละกำลัง',
        longTermPreview: 'สร้างชื่อเสียงในฐานะนักวางแผน',
        successOutcome: {
          statChanges: { int: 4, sense: 3, fame: 7 },
          setFlags: ['has_lifelong_rival'],
          scheduleConsequence: {
            delayMonths: 36,
            description: 'คู่แข่งกลับมาท้าทายคุณในสนามจริง',
            forcedEventId: 'com_chain_rival_2'
          },
          narrativeText: 'คุณอ่านทางเขาออกทุกกระบวนท่าและคว้าชัยชนะมาได้โดยแทบไม่ต้องออกแรงปะทะตรงๆ'
        },
        failureOutcome: {
          statChanges: { hp: -10, mood: -5 },
          setFlags: ['has_lifelong_rival'],
          scheduleConsequence: {
            delayMonths: 36,
            description: 'การเผชิญหน้าครั้งที่สองกับคู่แข่ง',
            forcedEventId: 'com_chain_rival_2'
          },
          narrativeText: 'เขาใช้พลังเข้าบดขยี้แผนการของคุณโดยไม่เปิดโอกาสให้ตั้งตัว'
        }
      }
    ]
  },
  {
    id: 'com_chain_rival_2',
    title: 'ศึกตัดสินศักดิ์ศรีกลางวิกฤต',
    world: 'common',
    category: 'chain',
    chainId: 'chain_eternal_rival',
    chainStep: 2,
    descriptionTemplate:
      '{playerName} และคู่แข่ง "{npcName}" ต้องออกปฏิบัติภารกิจสำคัญในพื้นที่เดียวกัน แต่เขากลับพลาดท่าตกอยู่ในวงล้อมอันตราย',
    requirements: { minAgeYears: 16, prerequisiteFlags: ['has_lifelong_rival'] },
    weight: 85,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_save_rival',
        text: 'เสี่ยงอันตรายบุกเข้าไปช่วยคู่แข่งออกมา',
        difficulty: 52,
        primaryStat: 'vit',
        secondaryStat: 'str',
        shortTermPreview: 'เสี่ยงบาดเจ็บหนักเพื่อช่วยคู่ปรับ',
        longTermPreview: 'เปลี่ยนศัตรูคู่แข่งให้กลายเป็นสหายศึกที่ไว้ใจได้ที่สุด',
        successOutcome: {
          statChanges: { hp: -10, fame: 12, str: 3, mood: 10 },
          setFlags: ['rival_saved_in_crisis'],
          npcEffects: { role: 'rival', affectionDelta: 40, trustDelta: 45, addMemoryTag: 'saved_by_rival', addMemoryText: 'ถูกคุณช่วยชีวิตไว้กลางวงล้อม' },
          scheduleConsequence: {
            delayMonths: 48,
            description: 'บทสรุปสายสัมพันธ์ระหว่างคุณกับคู่แข่งตลอดกาล',
            forcedEventId: 'com_chain_rival_3'
          },
          narrativeText: 'คุณคว้าตัวเขาออกจากอันตรายได้สำเร็จ เขาหอบหายใจและพูดเสียงเบาว่า "หนี้ชีวิตครั้งนี้ ฉันจะไม่ลืมเด็ดขาด"'
        },
        failureOutcome: {
          statChanges: { hp: -25, stress: 12 },
          setFlags: ['rival_saved_in_crisis'],
          scheduleConsequence: {
            delayMonths: 48,
            description: 'คู่แข่งที่รอดชีวิตมาพร้อมคุณเตรียมตอบแทน',
            forcedEventId: 'com_chain_rival_3'
          },
          narrativeText: 'คุณทั้งคู่บาดเจ็บสาหัสแต่ก็พยุงกันฝ่าวงล้อมออกมาจนรอดชีวิตได้หวุดหวิด'
        }
      },
      {
        id: 'c_focus_mission_only',
        text: 'มุ่งทำภารกิจหลักให้สำเร็จโดยปล่อยให้เขาเอาตัวรอดเอง',
        difficulty: 30,
        primaryStat: 'sense',
        shortTermPreview: 'รับรางวัลภารกิจเต็มเม็ดเต็มหน่วย',
        longTermPreview: 'คู่แข่งรอดมาได้พร้อมความแค้นฝังลึก',
        successOutcome: {
          statChanges: { money: 300, fame: 6, mood: -4 },
          setFlags: ['rival_betrayed_in_crisis'],
          npcEffects: { role: 'rival', affectionDelta: -50, trustDelta: -50 },
          scheduleConsequence: {
            delayMonths: 48,
            description: 'คู่แข่งที่รอดตายกลับมาชำระแค้น',
            forcedEventId: 'com_chain_rival_3'
          },
          narrativeText: 'คุณชิงตัดหน้าทำภารกิจสำเร็จและรับรางวัลไป ส่วนคู่แข่งของคุณรอดตายมาได้พร้อมบาดแผลฉกรรจ์และสายตาอาฆาต'
        }
      }
    ]
  },
  {
    id: 'com_chain_rival_3',
    title: 'ปลายทางของสองคมดาบ',
    world: 'common',
    category: 'chain',
    chainId: 'chain_eternal_rival',
    chainStep: 3,
    descriptionTemplate:
      'เส้นทางชีวิตของ {playerName} และคู่แข่ง "{npcName}" มาบรรจบกันถึงจุดสูงสุด เขาปรากฏตัวต่อหน้าคุณเพื่อสะสางเรื่องราวทั้งหมดที่ผ่านมา',
    requirements: { minAgeYears: 20, prerequisiteFlags: ['has_lifelong_rival'] },
    weight: 90,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_rival_join_forces',
        text: 'ประสานมือร่วมทัพในฐานะสองเสาหลักแห่งยุคสมัย',
        requirements: { requiredFlags: ['rival_saved_in_crisis'] },
        difficulty: 0,
        shortTermPreview: 'ได้คู่หูระดับยอดฝีมือและเพิ่มพลังทุกด้าน',
        longTermPreview: 'สร้างตำนานคู่หูไร้พ่ายในประวัติศาสตร์',
        successOutcome: {
          statChanges: { str: 6, agi: 6, sense: 6, fame: 20, mood: 18, hp: -8, stress: 6 },
          setFlags: ['legendary_duo_formed'],
          npcEffects: { role: 'rival', affectionDelta: 30, trustDelta: 30 },
          narrativeText: 'จากคู่ปรับวัยเยาว์สู่สหายศึกผู้รู้ใจเพียงมองตา ชื่อของพวกคุณทั้งสองถูกจารึกเคียงคู่กันทั่วทั้งแผ่นดิน'
        }
      },
      {
        id: 'c_rival_final_showdown',
        text: 'เปิดศึกประลองชี้ขาดเพื่อตัดสินว่าใครคืออันดับหนึ่งที่แท้จริง',
        difficulty: 65,
        primaryStat: 'str',
        secondaryStat: 'sense',
        combatCheck: true,
        shortTermPreview: 'การต่อสู้ระดับเดิมพันเกียรติยศสูงสุด',
        longTermPreview: 'ผู้ชนะจะได้รับการยอมรับเป็นยอดฝีมือแห่งยุค',
        successOutcome: {
          statChanges: { fame: 25, str: 5, mana: 5, money: 500 },
          setFlags: ['undisputed_victor'],
          narrativeText: 'หลังการปะทะอันดุเดือด คุณเป็นฝ่ายยืนหยัดอยู่คนสุดท้ายบนสังเวียน ปิดฉากการแข่งขันอันยาวนานด้วยชัยชนะสมบูรณ์แบบ'
        },
        failureOutcome: {
          statChanges: { hp: -30, fame: 5, vit: 3, mood: -8 },
          narrativeText: 'การต่อสู้สูสีจนถึงวินาทีสุดท้าย แม้คุณจะพ่ายแพ้ไปเพียงปลายก้าว แต่ผู้คนก็ยังปรบมือให้เกียรติในความกล้าหาญ'
        }
      }
    ]
  },

  // =====================================================
  // COMMON CHAIN 3: ปรมาจารย์เร้นกาย (3 Steps)
  // =====================================================
  {
    id: 'com_chain_mentor_1',
    title: 'ชายชราลึกลับริมผาหมอก',
    world: 'common',
    category: 'chain',
    chainId: 'chain_hidden_master',
    chainStep: 1,
    descriptionTemplate:
      'ขณะที่ {playerName} กำลังฝึกฝนตามลำพัง ชายชราแต่งกายมอซอคนหนึ่งนั่งมองคุณแล้วหัวเราะเบาๆ พร้อมชี้จุดบกพร่องในการเคลื่อนไหวของคุณได้อย่างแม่นยำน่าตกใจ',
    requirements: { minAgeYears: 12, maxAgeYears: 24 },
    weight: 38,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_mentor_bow',
        text: 'โค้งคำนับอย่างนอบน้อมและขอฝากตัวเป็นศิษย์',
        difficulty: 25,
        primaryStat: 'sense',
        shortTermPreview: 'ต้องผ่านบททดสอบความอดทน',
        longTermPreview: 'เปิดสายเหตุการณ์สืบทอดเคล็ดวิชาลับของปรมาจารย์',
        successOutcome: {
          statChanges: { sense: 4, vit: 3, stress: 5 },
          setFlags: ['met_hidden_mentor'],
          npcEffects: {
            spawnNewNpc: {
              name: 'ปรมาจารย์เกรย์สัน',
              role: 'mentor',
              rank: 'S',
              careerName: 'ยอดฝีมือเร้นกาย',
              goals: 'ค้นหาผู้สืบทอดวิชาคนสุดท้าย'
            }
          },
          scheduleConsequence: {
            delayMonths: 24,
            description: 'ปรมาจารย์เร้นกายเรียกตัวคุณไปรับการฝึกขั้นที่สอง',
            forcedEventId: 'com_chain_mentor_2'
          },
          narrativeText: 'ชายชราพยักหน้าพึงพอใจในความถ่อมตน และสั่งให้คุณแบกหินขึ้นเขาทุกเช้าเพื่อปรับพื้นฐานร่างกายใหม่ทั้งหมด'
        },
        failureOutcome: {
          statChanges: { sense: 2, mood: -3 },
          narrativeText: 'ชายชราส่ายหน้าบอกว่าจิตใจของคุณยังไม่นิ่งพอ แล้วเดินหายลับไปในสายหมอก'
        }
      },
      {
        id: 'c_mentor_retort',
        text: 'เถียงกลับและท้าให้เขาลองแสดงฝีมือให้ดู',
        difficulty: 60,
        primaryStat: 'agi',
        shortTermPreview: 'ถูกสั่งสอนให้รู้ซึ้งถึงความต่างชั้น',
        longTermPreview: 'หากทนรับมือได้ เขาอาจถูกใจในความกล้าบ้าบิ่น',
        successOutcome: {
          statChanges: { agi: 5, str: 3 },
          setFlags: ['met_hidden_mentor'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'ปรมาจารย์เร้นกายกลับมาทดสอบคุณอีกครั้ง',
            forcedEventId: 'com_chain_mentor_2'
          },
          narrativeText: 'เพียงพริบตาเดียวไม้เท้าของเขาก็จ่อที่คอหอยของคุณ แต่เขากลับหัวเราะชอบใจในปฏิกิริยาตอบสนองของคุณและรับคุณเป็นศิษย์'
        },
        failureOutcome: {
          statChanges: { hp: -15, fame: -3 },
          narrativeText: 'คุณถูกเขาสะบัดแขนเสื้อเพียงครั้งเดียวจนกระเด็นตกเนินดิน ก่อนที่เขาจะเดินจากไปโดยไม่หันมามอง'
        }
      }
    ]
  },
  {
    id: 'com_chain_mentor_2',
    title: 'บททดสอบข้ามขีดจำกัดแห่งหุบเหว',
    world: 'common',
    category: 'chain',
    chainId: 'chain_hidden_master',
    chainStep: 2,
    descriptionTemplate:
      'อาจารย์ของคุณพา {playerName} มายังหุบเขาฝึกตนที่สภาพอากาศเลวร้ายสุดขีด เพื่อให้คุณทะลวงคอขวดทางร่างกายและจิตวิญญาณ',
    requirements: { minAgeYears: 14, prerequisiteFlags: ['met_hidden_mentor'] },
    weight: 85,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_mentor_endure',
        text: 'กัดฟันฝึกหนักท่ามกลางพายุจนกว่าจะบรรลุแก่นวิชา',
        difficulty: 55,
        primaryStat: 'vit',
        secondaryStat: 'mana',
        shortTermPreview: 'เหน็ดเหนื่อยเจียนตาย แต่ค่าพลังพุ่งทะยาน',
        longTermPreview: 'ได้รับสิทธิ์สืบทอดมรดกชิ้นสุดท้ายของอาจารย์',
        successOutcome: {
          statChanges: { str: 6, agi: 6, mana: 8, vit: 5, hp: -15, stress: 10 },
          setFlags: ['mastered_hidden_art'],
          scheduleConsequence: {
            delayMonths: 36,
            description: 'วาระสุดท้ายและการส่งมอบมรดกของปรมาจารย์',
            forcedEventId: 'com_chain_mentor_3'
          },
          narrativeText: 'ท่ามกลางสายฝนและลมหนาว คุณสามารถสัมผัสถึงกระแสพลังที่ไหลเวียนเป็นหนึ่งเดียวกับธรรมชาติได้สำเร็จ'
        },
        failureOutcome: {
          statChanges: { hp: -25, vit: 3, str: 2 },
          setFlags: ['mastered_hidden_art'],
          scheduleConsequence: {
            delayMonths: 36,
            description: 'อาจารย์เรียกพบคุณเป็นครั้งสุดท้าย',
            forcedEventId: 'com_chain_mentor_3'
          },
          narrativeText: 'คุณหมดสติไปจากการฝืนร่างกายเกินขีดจำกัด แต่อาจารย์ก็ช่วยเดินพลังรักษาและชื่นชมในความมุ่งมั่นของคุณ'
        }
      },
      {
        id: 'c_mentor_safe_pace',
        text: 'ฝึกฝนอย่างค่อยเป็นค่อยไปตามขีดจำกัดที่ปลอดภัย',
        difficulty: 20,
        primaryStat: 'int',
        shortTermPreview: 'เติบโตอย่างมั่นคงโดยไม่บาดเจ็บ',
        longTermPreview: 'เข้าใจทฤษฎีวิชาอย่างลึกซึ้ง',
        successOutcome: {
          statChanges: { int: 5, sense: 5, mana: 4 },
          setFlags: ['mastered_hidden_art'],
          scheduleConsequence: {
            delayMonths: 36,
            description: 'การสืบทอดเจตนารมณ์ของอาจารย์',
            forcedEventId: 'com_chain_mentor_3'
          },
          narrativeText: 'คุณเลือกใช้วิธีสังเกตและทำความเข้าใจแก่นแท้ของวิชาอย่างสุขุมจนผ่านบททดสอบมาได้'
        }
      }
    ]
  },
  {
    id: 'com_chain_mentor_3',
    title: 'มรดกสุดท้ายของปรมาจารย์ผู้ล่วงลับ',
    world: 'common',
    category: 'chain',
    chainId: 'chain_hidden_master',
    chainStep: 3,
    descriptionTemplate:
      'อาการบาดเจ็บเก่าในอดีตของอาจารย์กำเริบหนักจนถึงวาระสุดท้ายของชีวิต ท่านเรียก {playerName} เข้าพบเพื่อมอบคัมภีร์และตราประจำตัวผู้สืบทอด',
    requirements: { minAgeYears: 17, prerequisiteFlags: ['mastered_hidden_art'] },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_accept_legacy_vow',
        text: 'รับมรดกและให้คำสัตย์ว่าจะใช้วิชานี้ปกป้องโลก',
        difficulty: 0,
        shortTermPreview: 'พลังทุกด้านยกระดับขึ้นอย่างมาก แต่สูญเสียอาจารย์',
        longTermPreview: 'ได้รับการยอมรับในฐานะผู้สืบทอดสายตรงของตำนาน',
        successOutcome: {
          statChanges: { str: 7, mana: 8, sense: 7, fame: 16, mood: -8 },
          setFlags: ['inherited_grandmaster_legacy'],
          npcEffects: { role: 'mentor', killNpc: true, addMemoryTag: 'mentor_passed', addMemoryText: 'ส่งมอบมรดกวิชาทั้งหมดให้คุณก่อนจากไปอย่างสงบ' },
          narrativeText: 'อาจารย์หลับตาลงด้วยรอยยิ้มสงบ ทิ้งไว้เพียงตราประทับและขุมพลังอันยิ่งใหญ่ที่ไหลเวียนอยู่ในตัวคุณ'
        }
      }
    ]
  },

  // =====================================================
  // COMMON CHAIN 4: รักแท้และครอบครัว (3 Steps)
  // =====================================================
  {
    id: 'com_chain_romance_1',
    title: 'การพบพานใต้แสงดาวในเทศกาลประจำปี',
    world: 'common',
    category: 'chain',
    chainId: 'chain_true_love',
    chainStep: 1,
    descriptionTemplate:
      'ในคืนเทศกาลโคมไฟแห่งเมือง {cityName} {playerName} ได้พบกับใครบางคนที่มีความฝันและมุมมองต่อโลกคล้ายคลึงกับคุณอย่างน่าประหลาด',
    requirements: { minAgeYears: 18, maxAgeYears: 35 },
    weight: 42,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_romance_approach',
        text: 'เข้าไปพูดคุยและชวนเดินชมโคมไฟด้วยกัน',
        difficulty: 30,
        primaryStat: 'fame',
        secondaryStat: 'luck',
        shortTermPreview: 'เริ่มต้นความสัมพันธ์โรแมนติก',
        longTermPreview: 'อาจพัฒนาเป็นคนรักและคู่ชีวิตในอนาคต',
        successOutcome: {
          statChanges: { mood: 14, stress: -8 },
          setFlags: ['has_romantic_partner'],
          npcEffects: {
            spawnNewNpc: {
              name: 'เอวารินทร์ คู่ใจ',
              role: 'lover',
              rank: 'D',
              careerName: 'ผู้ร่วมอุดมการณ์',
              goals: 'สร้างครอบครัวที่อบอุ่นและก้าวหน้าไปด้วยกัน'
            }
          },
          scheduleConsequence: {
            delayMonths: 30,
            description: 'ความสัมพันธ์กับคนรักสุกงอมถึงจุดตัดสินใจสำคัญ',
            forcedEventId: 'com_chain_romance_2'
          },
          narrativeText: 'บทสนทนาไหลลื่นราวกับรู้จักกันมานานหลายปี คุณแลกเปลี่ยนช่องทางติดต่อและนัดพบกันอีกครั้ง'
        },
        failureOutcome: {
          statChanges: { mood: -3 },
          narrativeText: 'ความประหม่าทำให้คุณพูดจาติดขัดจนอีกฝ่ายขอตัวกลับไปก่อนอย่างสุภาพ'
        }
      },
      {
        id: 'c_romance_focus_self',
        text: 'เพียงยิ้มทักทายแล้วกลับไปมุ่งมั่นกับเป้าหมายชีวิตของตน',
        difficulty: 0,
        shortTermPreview: 'จิตใจแน่วแน่กับการฝึกฝน',
        longTermPreview: 'ครองตัวเป็นโสดเพื่อทุ่มเทให้สายอาชีพ',
        successOutcome: {
          statChanges: { int: 2, sense: 2, mood: -3 },
          narrativeText: 'คุณเลือกเก็บความประทับใจไว้ในใจแล้วเดินกลับไปสู่เส้นทางแห่งความทะเยอทะยานของตนเอง แม้จะแอบเสียดายอยู่ลึกๆ'
        }
      }
    ]
  },
  {
    id: 'com_chain_romance_2',
    title: 'คำมั่นสัญญาสู่การสร้างครอบครัว',
    world: 'common',
    category: 'chain',
    chainId: 'chain_true_love',
    chainStep: 2,
    descriptionTemplate:
      'หลังจากคบหาดูใจและผ่านร้อนผ่านหนาวร่วมกันมาระยะหนึ่ง คนรักของ {playerName} ได้เอ่ยถามถึงอนาคตและการแต่งงานใช้ชีวิตร่วมกัน',
    requirements: { minAgeYears: 20, prerequisiteFlags: ['has_romantic_partner'] },
    weight: 85,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_marry_lavish',
        text: 'จัดพิธีแต่งงานอย่างสมเกียรติและเริ่มต้นชีวิตคู่ (ใช้เงิน 200)',
        requirements: { minMoney: 200 },
        difficulty: 0,
        shortTermPreview: 'ใช้เงิน 200 เหรียญ ความสุขและชื่อเสียงเพิ่มขึ้นมาก',
        longTermPreview: 'มีคู่ชีวิตคอยสนับสนุนและมีโอกาสให้กำเนิดทายาท',
        successOutcome: {
          statChanges: { money: -200, mood: 22, stress: -15, fame: 8 },
          setFlags: ['is_married'],
          npcEffects: { role: 'lover', affectionDelta: 35, trustDelta: 35, addMemoryTag: 'married', addMemoryText: 'เข้าพิธีวิวาห์กับคุณท่ามกลางคำอวยพร' },
          scheduleConsequence: {
            delayMonths: 24,
            description: 'ข่าวดีเรื่องสมาชิกใหม่ของครอบครัว',
            forcedEventId: 'com_chain_romance_3'
          },
          narrativeText: 'พิธีวิวาห์จัดขึ้นอย่างอบอุ่นท่ามกลางมิตรสหาย คุณมีครอบครัวที่เป็นเสมือนหลักยึดเหนี่ยวจิตใจแล้ว'
        }
      },
      {
        id: 'c_marry_simple',
        text: 'สาบานรักอย่างเรียบง่ายภายในครอบครัว',
        difficulty: 0,
        shortTermPreview: 'ประหยัดค่าใช้จ่ายและอบอุ่นใจ',
        longTermPreview: 'เริ่มต้นชีวิตคู่และมีโอกาสมีบุตรในอนาคต',
        successOutcome: {
          statChanges: { mood: 16, stress: -10, fame: -2 },
          setFlags: ['is_married'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'ครอบครัวของคุณกำลังจะมีทายาท',
            forcedEventId: 'com_chain_romance_3'
          },
          narrativeText: 'แม้ไม่มีงานเลี้ยงหรูหรา แต่คำมั่นสัญญาที่มอบให้กันนั้นจริงใจและมั่นคงยิ่งกว่าสิ่งใด'
        }
      }
    ]
  },
  {
    id: 'com_chain_romance_3',
    title: 'เสียงร้องแรกแห่งทายาทสายเลือดใหม่',
    world: 'common',
    category: 'chain',
    chainId: 'chain_true_love',
    chainStep: 3,
    descriptionTemplate:
      'วันนี้เป็นวันที่ {playerName} จะไม่มีวันลืม เมื่อทายาทของคุณได้ลืมตาดูโลกขึ้นมาพร้อมเสียงร้องอันแข็งแรง',
    requirements: { minAgeYears: 22, prerequisiteFlags: ['is_married'] },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_child_nurture',
        text: 'อุ้มลูกน้อยด้วยความตื้นตันและตั้งปณิธานจะปกป้องอนาคตของลูก',
        difficulty: 0,
        shortTermPreview: 'ความสุขพุ่งถึงขีดสุด ได้รับสมาชิกใหม่ในครอบครัว',
        longTermPreview: 'ลูกของคุณจะเติบโตขึ้นเป็นกำลังสำคัญของตระกูล',
        successOutcome: {
          statChanges: { mood: 25, vit: 3, stress: 6 },
          setFlags: ['has_child_heir'],
          npcEffects: {
            spawnNewNpc: {
              name: 'ทายาทสกุลผู้สืบทอด',
              role: 'child',
              rank: 'F',
              careerName: 'ทายาทวัยเยาว์',
              goals: 'เดินตามรอยเท้าของผู้ให้กำเนิด'
            }
          },
          narrativeText: 'มือน้อยๆ ที่กำนิ้วของคุณไว้แน่นทำให้คุณรู้ว่าชีวิตนี้มีสิ่งล้ำค่าที่ต้องปกป้องยิ่งกว่าชีวิตของตนเอง'
        }
      }
    ]
  },

  // =====================================================
  // 30 STANDALONE COMMON LIFE EVENTS (Ages 1 to 75+)
  // =====================================================
  {
    id: 'com_toddler_curiosity',
    title: 'ก้าวแรกแห่งการสำรวจบ้าน',
    world: 'common',
    category: 'childhood',
    descriptionTemplate: 'ในวัยเตาะแตะ {playerName} เริ่มคลานและเดินสำรวจสิ่งของรอบตัวในบ้านของครอบครัว',
    requirements: { minAgeYears: 1, maxAgeYears: 3 },
    weight: 30,
    cooldownMonths: 24,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_grab_book',
        text: 'คว้าหนังสือภาพและสมุดบันทึกเก่า',
        difficulty: 0,
        shortTermPreview: 'กระตุ้นสติปัญญาตั้งแต่วัยเยาว์',
        longTermPreview: 'พื้นฐานการเรียนรู้เร็วขึ้น',
        successOutcome: {
          statChanges: { int: 2, mood: 4 },
          narrativeText: 'พ่อแม่ของคุณยิ้มอย่างภูมิใจเมื่อเห็นคุณเปิดพลิกหน้ากระดาษด้วยความสนใจ'
        }
      },
      {
        id: 'c_climb_furniture',
        text: 'ปีนป่ายโต๊ะและเก้าอี้ด้วยพลังล้นเหลือ',
        difficulty: 0,
        shortTermPreview: 'พัฒนากล้ามเนื้อและความคล่องตัว',
        longTermPreview: 'ร่างกายแข็งแรงสมวัย',
        successOutcome: {
          statChanges: { agi: 2, vit: 2 },
          narrativeText: 'แม้จะหกล้มก้นจ้ำเบ้าบ้าง แต่คุณก็หัวเราะร่าและลุกขึ้นวิ่งต่ออย่างไม่กลัวเจ็บ'
        }
      }
    ]
  },
  {
    id: 'com_child_fever',
    title: 'ไข้หวัดใหญ่ในฤดูหนาว',
    world: 'common',
    category: 'childhood',
    descriptionTemplate: 'ลมหนาวพัดผ่านเมือง {cityName} ทำให้ {playerName} ล้มป่วยด้วยพิษไข้สูงจนครอบครัวต้องเฝ้าดูแลตลอดคืน',
    requirements: { minAgeYears: 3, maxAgeYears: 9 },
    weight: 25,
    cooldownMonths: 36,
    choices: [
      {
        id: 'c_take_bitter_herb',
        text: 'ฝืนดื่มยาต้มขมปี๋และนอนพักตามคำสั่งพ่อแม่',
        difficulty: 20,
        primaryStat: 'vit',
        shortTermPreview: 'ฟื้นตัวเร็วและสร้างภูมิคุ้มกัน',
        longTermPreview: 'สุขภาพแข็งแรงขึ้นหลังหายป่วย',
        successOutcome: {
          statChanges: { vit: 2, hp: 5, mood: 3 },
          npcEffects: { role: 'parent', affectionDelta: 5 },
          narrativeText: 'ยาขมช่วยให้พิษไข้ลดลงอย่างรวดเร็ว และร่างกายของคุณก็มีภูมิต้านทานโรคดีขึ้นกว่าเดิม'
        },
        failureOutcome: {
          statChanges: { hp: -8, vit: -1 },
          narrativeText: 'พิษไข้กินเวลาหลายวันกว่าจะทุเลาลง ทำให้ร่างกายอ่อนเพลียไปพักใหญ่'
        }
      },
      {
        id: 'c_refuse_medicine',
        text: 'งอแงเทยาทิ้งเพราะทนความขมไม่ไหว',
        difficulty: 0,
        shortTermPreview: 'หายช้าและสุขภาพลดลง',
        longTermPreview: 'พ่อแม่ต้องเหน็ดเหนื่อยดูแลเพิ่ม',
        successOutcome: {
          statChanges: { hp: -10, stress: 4 },
          narrativeText: 'การไม่ยอมกินยาทำให้ไข้ทรุดหนักลงไปอีกหลายวันกว่าจะฟื้นตัว'
        }
      }
    ]
  },
  {
    id: 'com_child_secret_hideout',
    title: 'ฐานทัพลับของเด็กในละแวกบ้าน',
    world: 'common',
    category: 'childhood',
    descriptionTemplate: '{playerName} และเด็กๆ ในละแวกบ้านค้นพบกระท่อมร้างท้ายสวนและตกลงจะสร้างเป็นฐานทัพลับร่วมกัน',
    requirements: { minAgeYears: 6, maxAgeYears: 11 },
    weight: 30,
    cooldownMonths: 36,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_lead_kids',
        text: 'อาสาเป็นหัวหน้ากลุ่มจัดแบ่งหน้าที่ให้เพื่อนๆ',
        difficulty: 25,
        primaryStat: 'int',
        shortTermPreview: 'ฝึกภาวะผู้นำและได้เพื่อนสนิท',
        longTermPreview: 'เพิ่มความมั่นใจในการเข้าสังคม',
        successOutcome: {
          statChanges: { fame: 3, int: 2, mood: 6 },
          npcEffects: { role: 'friend', affectionDelta: 10 },
          narrativeText: 'เพื่อนๆ ยอมรับคุณเป็นหัวหน้าแก๊งตัวน้อย และร่วมกันซ่อมแซมฐานทัพลับจนน่าอยู่'
        },
        failureOutcome: {
          statChanges: { mood: -2 },
          narrativeText: 'เด็กๆ เถียงกันเรื่องแบ่งพื้นที่จนสุดท้ายแยกย้ายกันกลับบ้าน'
        }
      },
      {
        id: 'c_explore_surroundings',
        text: 'ออกสำรวจพุ่มไม้และซอกมุมรอบกระท่อมตามลำพัง',
        difficulty: 20,
        primaryStat: 'sense',
        shortTermPreview: 'ฝึกประสาทสัมผัสและอาจพบของมีค่าที่ถูกซ่อนไว้',
        longTermPreview: 'เพิ่มทักษะการสังเกต',
        successOutcome: {
          statChanges: { sense: 3, money: 25, luck: 2 },
          narrativeText: 'คุณพบกล่องเหล็กเก่าใต้พื้นไม้ที่มีเหรียญสะสมโบราณซ่อนอยู่!'
        }
      }
    ]
  },
  {
    id: 'com_school_exam',
    title: 'การสอบวัดระดับความรู้ประจำปี',
    world: 'common',
    category: 'childhood',
    descriptionTemplate: 'ถึงเวลาสอบวัดระดับความรู้พื้นฐานที่ {playerName} ต้องพิสูจน์ผลลัพธ์จากการศึกษาเล่าเรียน',
    requirements: { minAgeYears: 8, maxAgeYears: 16 },
    weight: 32,
    cooldownMonths: 24,
    choices: [
      {
        id: 'c_cram_all_night',
        text: 'ทุ่มเทอ่านตำราทบทวนจนดึกดื่นก่อนสอบ',
        difficulty: 35,
        primaryStat: 'int',
        shortTermPreview: 'ความเครียดเพิ่ม แต่มีโอกาสสอบได้คะแนนสูงสุด',
        longTermPreview: 'สร้างประวัติการศึกษาที่โดดเด่น',
        successOutcome: {
          statChanges: { int: 4, fame: 4, stress: 5, mood: 6 },
          narrativeText: 'คุณทำข้อสอบได้คะแนนอันดับต้นๆ ของชั้นเรียน ได้รับคำชมจากครูและครอบครัว'
        },
        failureOutcome: {
          statChanges: { int: 1, stress: 8, mood: -4 },
          narrativeText: 'การอดนอนทำให้สมองเบลอในห้องสอบ คะแนนออกมาเพียงระดับปานกลาง'
        }
      },
      {
        id: 'c_steady_test',
        text: 'พักผ่อนให้เพียงพอแล้วใช้ความรู้ที่สะสมมาทำข้อสอบ',
        difficulty: 25,
        primaryStat: 'int',
        shortTermPreview: 'ไม่เครียดและทำคะแนนได้ตามจริง',
        longTermPreview: 'รักษาสมดุลสุขภาพและสติปัญญา',
        successOutcome: {
          statChanges: { int: 2, mood: 4, stress: -2 },
          narrativeText: 'สมองที่ปลอดโปร่งช่วยให้คุณแก้โจทย์ยากๆ ได้อย่างราบรื่น'
        }
      }
    ]
  },
  {
    id: 'com_family_financial_strain',
    title: 'มรสุมค่าครองชีพของครอบครัว',
    world: 'common',
    category: 'relationship',
    descriptionTemplate: 'ปีนี้ค่าครองชีพใน {cityName} พุ่งสูงขึ้นอย่างหนัก ครอบครัวของ {playerName} ต้องเผชิญกับปัญหาค่าใช้จ่ายตึงมือ',
    requirements: { minAgeYears: 10, maxAgeYears: 20 },
    weight: 26,
    cooldownMonths: 48,
    choices: [
      {
        id: 'c_help_family_work',
        text: 'ออกรับจ้างทำงานพิเศษหลังเลิกเรียนเพื่อช่วยแบ่งเบาภาระพ่อแม่',
        difficulty: 20,
        primaryStat: 'vit',
        shortTermPreview: 'ได้เงินช่วยเหลือครอบครัวและเพิ่มความผูกพัน',
        longTermPreview: 'เรียนรู้คุณค่าของเงินและความอดทน',
        successOutcome: {
          statChanges: { money: 45, vit: 2, stress: 4, mood: 5 },
          npcEffects: { role: 'parent', affectionDelta: 15, trustDelta: 15 },
          narrativeText: 'พ่อแม่ซาบซึ้งใจมากที่คุณช่วยหาเงินเข้าบ้าน ทำให้ครอบครัวผ่านพ้นช่วงยากลำบากมาได้'
        }
      },
      {
        id: 'c_cut_expenses',
        text: 'ช่วยวางแผนประหยัดค่าใช้จ่ายในบ้านอย่างรัดกุม',
        difficulty: 25,
        primaryStat: 'int',
        shortTermPreview: 'ฝึกทักษะการจัดการการเงิน',
        longTermPreview: 'เพิ่มความฉลาดทางเศรษฐกิจ',
        successOutcome: {
          statChanges: { int: 3, money: 20 },
          narrativeText: 'การทำบัญชีรายรับรายจ่ายของคุณช่วยอุดรูรั่วทางการเงินของครอบครัวได้สำเร็จ'
        }
      }
    ]
  },
  {
    id: 'com_stray_beast_pet',
    title: 'สัตว์หลงทางบาดเจ็บข้างทาง',
    world: 'common',
    category: 'random_life',
    descriptionTemplate: 'หลังพายุฝนสงบลง {playerName} พบลูกสัตว์ตัวหนึ่งนอนตัวสั่นและมีบาดแผลที่ขาอยู่ริมรั้วบ้าน',
    requirements: { minAgeYears: 7, maxAgeYears: 60 },
    weight: 22,
    cooldownMonths: 60,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_adopt_pet',
        text: 'ทำแผลและรับเลี้ยงมันไว้เป็นเพื่อนคู่ใจ',
        difficulty: 0,
        shortTermPreview: 'เสียค่าอาหารเล็กน้อย แต่ช่วยเยียวยาจิตใจได้ดีเยี่ยม',
        longTermPreview: 'มีสัตว์เลี้ยงแสนรู้คอยเตือนภัยและลดความเครียด',
        successOutcome: {
          statChanges: { money: -20, mood: 12, stress: -10, sense: 3 },
          setFlags: ['has_loyal_companion_pet'],
          narrativeText: 'เจ้าตัวน้อยฟื้นตัวและติดคุณแจ มันคอยต้อนรับคุณกลับบ้านทุกวันด้วยความซื่อสัตย์'
        }
      },
      {
        id: 'c_treat_and_release',
        text: 'ปฐมพยาบาลเบื้องต้นแล้วปล่อยคืนสู่ธรรมชาติ',
        difficulty: 0,
        shortTermPreview: 'รู้สึกอิ่มเอมใจที่ได้ช่วยเหลือ',
        longTermPreview: 'ฝึกทักษะการปฐมพยาบาล',
        successOutcome: {
          statChanges: { mood: 6, int: 1, stress: 2 },
          grantSkillId: 'skill_first_aid',
          grantSkillExp: 25,
          narrativeText: 'เมื่อแผลเริ่มสมาน มันหันมามองคุณเป็นครั้งสุดท้ายก่อนวิ่งเข้าป่าไปอย่างแข็งแรง'
        }
      }
    ]
  },
  {
    id: 'com_street_merchant_bargain',
    title: 'พ่อค้าของเก่าผู้มีดวงตาเจ้าเล่ห์',
    world: 'common',
    category: 'random_life',
    descriptionTemplate: 'ในตลาดนัดกลางเมือง {cityName} พ่อค้าเร่คนหนึ่งนำกล่องไม้โบราณที่ปิดผนึกไว้มาเสนอขายให้ {playerName} ในราคา 80 เหรียญ',
    requirements: { minAgeYears: 15, minStats: { money: 80 } },
    weight: 24,
    cooldownMonths: 48,
    choices: [
      {
        id: 'c_appraise_box',
        text: 'ใช้สายตาและความรู้ประเมินของจริงของปลอมก่อนต่อราคา (จ่าย 50)',
        difficulty: 45,
        primaryStat: 'sense',
        secondaryStat: 'int',
        shortTermPreview: 'หากดูขาดจะได้ของล้ำค่าในราคาถูก',
        longTermPreview: 'อาจได้เครื่องประดับเสริมพลังหรือของขายทำกำไร',
        successOutcome: {
          statChanges: { money: 180, int: 2, sense: 2, mood: 8 },
          narrativeText: 'คุณจับพิรุธพ่อค้าได้และกดราคาลงมา เมื่อเปิดกล่องออกก็พบอัญมณีโบราณที่ขายต่อได้กำไรงาม!'
        },
        failureOutcome: {
          statChanges: { money: -50, mood: -4 },
          narrativeText: 'ข้างในกล่องมีเพียงเศษเหล็กขึ้นสนิมที่แทบไม่มีราคาค่างวด'
        }
      },
      {
        id: 'c_walk_away_merchant',
        text: 'ปฏิเสธอย่างรู้ทันและเก็บเงินไว้ใช้เรื่องจำเป็น',
        difficulty: 0,
        shortTermPreview: 'รักษาเงินในกระเป๋าไว้ได้',
        longTermPreview: 'ไม่ตกเป็นเหยื่อกลโกง',
        successOutcome: {
          statChanges: { int: 1, mood: -1 },
          narrativeText: 'คุณยิ้มมุมปากแล้วเดินจากมาอย่างรอบคอบ แม้จะแอบสงสัยว่าข้างในกล่องมีอะไรซ่อนอยู่'
        }
      }
    ]
  },
  {
    id: 'com_training_breakthrough',
    title: 'สภาวะรู้แจ้งกลางหยาดเหงื่อ',
    world: 'common',
    category: 'training',
    descriptionTemplate: 'หลังจากที่ {playerName} ฝึกฝนซ้ำแล้วซ้ำเล่านับพันครั้ง จู่ๆ ร่างกายและจิตใจของคุณก็เข้าสู่สภาวะสมาธิแน่วแน่ไร้สิ่งรบกวน',
    requirements: { minAgeYears: 12, requiredFocus: ['physical', 'power'] },
    weight: 28,
    cooldownMonths: 36,
    choices: [
      {
        id: 'c_push_physical_limit',
        text: 'รีดเร้นพละกำลังทะลวงขีดจำกัดกล้ามเนื้อ',
        difficulty: 40,
        primaryStat: 'vit',
        shortTermPreview: 'เพิ่มความแข็งแกร่งและความเร็วอย่างก้าวกระโดด',
        longTermPreview: 'ยกระดับฐานพลังกายถาวร',
        successOutcome: {
          statChanges: { str: 5, agi: 4, vit: 3, stress: 5 },
          grantSkillId: 'skill_athletics',
          grantSkillExp: 45,
          narrativeText: 'เส้นเอ็นและกล้ามเนื้อของคุณปรับโครงสร้างใหม่ให้ทรงพลังและปราดเปรียวยิ่งขึ้น!'
        },
        failureOutcome: {
          statChanges: { hp: -12, str: 2 },
          narrativeText: 'กล้ามเนื้อฉีกขาดเล็กน้อยจากการฝืนหักโหม แต่ก็ได้ความแข็งแกร่งเพิ่มขึ้นบางส่วน'
        }
      },
      {
        id: 'c_harmonize_energy',
        text: 'ผสานลมหายใจเข้ากับกระแสพลังภายใน',
        difficulty: 40,
        primaryStat: 'sense',
        shortTermPreview: 'เพิ่มมานาและประสาทสัมผัส',
        longTermPreview: 'ควบคุมพลังได้ละเอียดอ่อนขึ้น',
        successOutcome: {
          statChanges: { mana: 6, sense: 5, mood: 6 },
          narrativeText: 'กระแสพลังในร่างไหลเวียนราบรื่นดั่งสายน้ำ เปิดประสาทสัมผัสของคุณให้กว้างไกลกว่าเดิม'
        }
      }
    ]
  },
  {
    id: 'com_scholar_debate',
    title: 'เวทีอภิปรายวิชาการแห่งนคร',
    world: 'common',
    category: 'career',
    descriptionTemplate: 'หอสมุดกลางแห่ง {cityName} จัดเวทีถกแถลงปัญหาบ้านเมืองและศาสตร์ความรู้ โดยเชิญผู้สนใจขึ้นแสดงทัศนะ',
    requirements: { minAgeYears: 16, minStats: { int: 25 } },
    weight: 24,
    cooldownMonths: 36,
    choices: [
      {
        id: 'c_join_debate',
        text: 'ขึ้นเวทีแสดงวิสัยทัศน์และโต้แย้งด้วยเหตุผลเฉียบคม',
        difficulty: 45,
        primaryStat: 'int',
        shortTermPreview: 'สร้างชื่อเสียงในแวดวงปัญญาชน',
        longTermPreview: 'พัฒนาทักษะวาทศิลป์และปัญญา',
        successOutcome: {
          statChanges: { int: 4, fame: 8, mood: 8 },
          grantSkillId: 'skill_scholarship',
          grantSkillExp: 40,
          narrativeText: 'เหตุผลที่ลุ่มลึกของคุณเรียกเสียงปรบมือกึกก้องทั่วห้องประชุม'
        },
        failureOutcome: {
          statChanges: { int: 2, mood: -4, stress: 4 },
          narrativeText: 'คุณถูกนักวิชาการอาวุโสซักค้านจนตอบไม่ทัน แต่ก็ได้บทเรียนล้ำค่ากลับมา'
        }
      },
      {
        id: 'c_listen_notes',
        text: 'นั่งฟังและจดบันทึกแนวคิดของผู้รู้ทุกท่าน',
        difficulty: 0,
        shortTermPreview: 'เพิ่มพูนความรู้โดยไม่ต้องเสี่ยงหน้าแตก',
        longTermPreview: 'สะสมประสบการณ์ทางปัญญา',
        successOutcome: {
          statChanges: { int: 3, sense: 1, stress: 2 },
          grantSkillId: 'skill_scholarship',
          grantSkillExp: 20,
          narrativeText: 'สมุดบันทึกของคุณเต็มไปด้วยแนวคิดใหม่ๆ ที่สามารถนำไปต่อยอดในสายอาชีพได้'
        }
      }
    ]
  },
  {
    id: 'com_workplace_corruption',
    title: 'เอกสารลับการทุจริตในองค์กร',
    world: 'common',
    category: 'career',
    descriptionTemplate: 'ระหว่างปฏิบัติงานในฐานะ {careerName} {playerName} บังเอิญพบหลักฐานการยักยอกงบประมาณของหัวหน้าสายงานคนหนึ่ง',
    requirements: { minAgeYears: 18 },
    weight: 22,
    cooldownMonths: 60,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_expose_corruption',
        text: 'รวบรวมหลักฐานส่งให้ผู้บริหารสูงสุดตรวจสอบอย่างตรงไปตรงมา',
        difficulty: 45,
        primaryStat: 'int',
        secondaryStat: 'luck',
        shortTermPreview: 'เสี่ยงถูกกลั่นแกล้ง แต่หากสำเร็จจะได้เลื่อนขั้นและรางวัล',
        longTermPreview: 'องค์กรโปร่งใสขึ้นและคุณได้รับความไว้วางใจสูง',
        successOutcome: {
          statChanges: { fame: 12, money: 250, mood: 10 },
          setFlags: ['whistleblower_hero'],
          worldChanges: { stability: 3, economy: 3 },
          narrativeText: 'ผู้กระทำผิดถูกปลดฟ้าผ่า และคุณได้รับเงินรางวัลพิเศษพร้อมเสียงชื่นชมในความซื่อสัตย์'
        },
        failureOutcome: {
          statChanges: { stress: 15, mood: -10, money: -60 },
          narrativeText: 'ผู้มีอิทธิพลช่วยปกปิดเรื่องไว้และบีบให้คุณต้องรับงานหนักขึ้นเพื่อเป็นการลงโทษ'
        }
      },
      {
        id: 'c_blackmail_share',
        text: 'ต่อรองลับๆ เพื่อแลกกับส่วนแบ่งและผลประโยชน์',
        difficulty: 40,
        primaryStat: 'int',
        shortTermPreview: 'ได้เงินก้อนโตอย่างรวดเร็ว',
        longTermPreview: 'มีชนักติดหลังและบั่นทอนเศรษฐกิจส่วนรวม',
        successOutcome: {
          statChanges: { money: 450, stress: 8, mood: -4 },
          setFlags: ['tainted_wealth'],
          worldChanges: { economy: -3 },
          narrativeText: 'หัวหน้าคนนั้นจำใจจ่ายเงินปิดปากก้อนโตให้คุณแลกกับการทำลายเอกสารทิ้ง'
        },
        failureOutcome: {
          statChanges: { hp: -20, fame: -10 },
          narrativeText: 'อีกฝ่ายส่งคนมาดักทำร้ายคุณเพื่อชิงเอกสารคืนในคืนนั้น!'
        }
      }
    ]
  },
  {
    id: 'com_investment_boom',
    title: 'กระแสการเก็งกำไรสินค้าโภคภัณฑ์',
    world: 'common',
    category: 'random_life',
    descriptionTemplate: 'เศรษฐกิจใน {cityName} กำลังคึกคัก มีกลุ่มพ่อค้าชักชวน {playerName} ร่วมลงขันเก็งกำไรสินค้าล็อตใหญ่ (ใช้เงิน 200)',
    requirements: { minAgeYears: 18, minStats: { money: 200 } },
    weight: 24,
    cooldownMonths: 42,
    choices: [
      {
        id: 'c_invest_calculated',
        text: 'วิเคราะห์แนวโน้มตลาดก่อนร่วมลงทุน 200 เหรียญ',
        difficulty: 48,
        primaryStat: 'int',
        secondaryStat: 'luck',
        shortTermPreview: 'โอกาสทำกำไรสองเท่าหรือขาดทุน',
        longTermPreview: 'เพิ่มทักษะการบริหารทุน',
        successOutcome: {
          statChanges: { money: 350, int: 2, mood: 10 },
          grantSkillId: 'skill_finance',
          grantSkillExp: 45,
          narrativeText: 'การอ่านตลาดของคุณแม่นยำ สินค้าขาดตลาดทำให้คุณเทขายทำกำไรได้งดงาม!'
        },
        failureOutcome: {
          statChanges: { money: -200, stress: 10, mood: -8 },
          narrativeText: 'ราคาสินค้าดิ่งเหวจากภาวะสินค้าล้นตลาด ทำให้เงินลงทุนของคุณสูญเปล่า'
        }
      },
      {
        id: 'c_decline_invest',
        text: 'ปฏิเสธและเก็บเงินออมไว้ในที่ปลอดภัย',
        difficulty: 0,
        shortTermPreview: 'เงินต้นปลอดภัย 100%',
        longTermPreview: 'ความเครียดลดลง',
        successOutcome: {
          statChanges: { stress: -2, fame: -1 },
          narrativeText: 'คุณเลือกความมั่นคงและไม่เอาเงินเก็บไปเสี่ยงกับกระแสเก็งกำไรระยะสั้น แม้พ่อค้าบางคนจะมองว่าคุณระวังตัวเกินไป'
        }
      }
    ]
  },
  {
    id: 'com_parent_illness',
    title: 'อาการป่วยหนักของบุพการี',
    world: 'common',
    category: 'relationship',
    descriptionTemplate: 'ผู้ให้กำเนิดของ {playerName} ล้มป่วยลงด้วยโรคเรื้อรังตามวัย และจำเป็นต้องได้รับการรักษาอย่างต่อเนื่อง',
    requirements: { minAgeYears: 20, requiresAliveNpcRole: 'parent' },
    weight: 25,
    cooldownMonths: 60,
    choices: [
      {
        id: 'c_pay_best_healer',
        text: 'จ่ายค่ารักษาชั้นเลิศ 250 เหรียญเพื่อยื้อชีวิตและฟื้นฟูสุขภาพท่าน',
        requirements: { minMoney: 250 },
        difficulty: 0,
        shortTermPreview: 'เสียเงิน 250 เหรียญ แต่บุพการีปลอดภัย',
        longTermPreview: 'ได้รับความกตัญญูและชื่อเสียงที่ดีในสังคม',
        successOutcome: {
          statChanges: { money: -250, mood: 10, fame: 5, stress: -5 },
          npcEffects: { role: 'parent', affectionDelta: 25, addMemoryTag: 'healed_parent', addMemoryText: 'คุณทุ่มเททรัพย์สินรักษาอาการป่วยหนักของท่าน' },
          narrativeText: 'ด้วยการรักษาที่ดีที่สุด อาการของท่านค่อยๆ ดีขึ้นจนกลับมาเดินเหินและยิ้มได้อีกครั้ง'
        }
      },
      {
        id: 'c_care_personally',
        text: 'แบ่งเวลาจากการทำงานมาเฝ้าไข้และหายาสมุนไพรดูแลด้วยตนเอง',
        difficulty: 35,
        primaryStat: 'int',
        secondaryStat: 'vit',
        shortTermPreview: 'เหน็ดเหนื่อยแต่ประหยัดค่าใช้จ่ายก้อนใหญ่',
        longTermPreview: 'พัฒนาทักษะการแพทย์ฉุกเฉิน',
        successOutcome: {
          statChanges: { stress: 8, mood: 6, int: 2 },
          grantSkillId: 'skill_first_aid',
          grantSkillExp: 35,
          npcEffects: { role: 'parent', affectionDelta: 20 },
          narrativeText: 'ความเอาใจใส่ของคุณช่วยประคับประคองอาการของท่านให้พ้นขีดอันตรายมาได้'
        },
        failureOutcome: {
          statChanges: { mood: -18, stress: 15 },
          npcEffects: { role: 'parent', killNpc: true },
          narrativeText: 'แม้คุณจะพยายามอย่างสุดความสามารถ แต่อาการป่วยก็รุนแรงเกินไป ท่านจากไปอย่างสงบในอ้อมแขนของคุณ'
        }
      }
    ]
  },
  {
    id: 'com_friend_betrayal_debt',
    title: 'คำขอกู้ยืมเงินจากเพื่อนเก่า',
    world: 'common',
    category: 'relationship',
    descriptionTemplate: 'คนรู้จักเก่าแก่ของ {playerName} มาเคาะประตูบ้านกลางดึกด้วยสีหน้าตื่นตระหนก ขอยืมเงิน 150 เหรียญไปใช้หนี้ด่วน',
    requirements: { minAgeYears: 19, minStats: { money: 150 } },
    weight: 22,
    cooldownMonths: 48,
    choices: [
      {
        id: 'c_lend_with_contract',
        text: 'ให้ยืม 150 เหรียญพร้อมทำสัญญาและช่วยวางแผนปลดหนี้',
        difficulty: 40,
        primaryStat: 'int',
        secondaryStat: 'luck',
        shortTermPreview: 'เสียเงิน 150 เหรียญชั่วคราว',
        longTermPreview: 'หากเขาตั้งตัวได้จะคืนเงินพร้อมดอกเบี้ยและบุญคุณ',
        successOutcome: {
          statChanges: { money: 80, mood: 8, fame: 4 },
          npcEffects: { role: 'friend', affectionDelta: 20, trustDelta: 25 },
          narrativeText: 'ไม่นานนักเขาก็ตั้งหลักได้และนำเงินต้นพร้อมของกำนัลกลับมาคืนคุณด้วยความซาบซึ้ง'
        },
        failureOutcome: {
          statChanges: { money: -150, mood: -8, stress: 6 },
          narrativeText: 'เขาหอบเงินหนีหายไปจากเมือง ทิ้งให้คุณได้บทเรียนราคาแพงเรื่องความไว้ใจคน'
        }
      },
      {
        id: 'c_give_small_aid',
        text: 'มอบเงินช่วยเหลือให้เปล่า 30 เหรียญโดยไม่ให้ยืมก้อนใหญ่',
        difficulty: 0,
        shortTermPreview: 'เสียเงินเพียง 30 เหรียญโดยไม่ต้องกังวลเรื่องทวงหนี้',
        longTermPreview: 'รักษาระยะห่างอย่างเหมาะสม',
        successOutcome: {
          statChanges: { money: -30, mood: 2 },
          narrativeText: 'เขารับเงินช่วยเหลือเบื้องต้นไปแล้วแยกย้ายไปจัดการปัญหาของตนเอง'
        }
      }
    ]
  },
  {
    id: 'com_tavern_brawl',
    title: 'เหตุวิวาทในโรงเตี๊ยมยามค่ำคืน',
    world: 'common',
    category: 'random_life',
    descriptionTemplate: 'ขณะที่ {playerName} กำลังแวะพักรับประทานอาหารเย็น นักเลงเมาสุรากลุ่มหนึ่งก็คว่ำโต๊ะและหาเรื่องผู้คนไปทั่วร้าน',
    requirements: { minAgeYears: 16 },
    weight: 24,
    cooldownMonths: 36,
    choices: [
      {
        id: 'c_subdue_brawlers',
        text: 'ลุกขึ้นสั่งสอนและจับพวกขี้เมาโยนออกนอกร้าน',
        difficulty: 40,
        primaryStat: 'str',
        secondaryStat: 'agi',
        shortTermPreview: 'ได้ออกแรงและรับคำขอบคุณจากเจ้าของร้าน',
        longTermPreview: 'ชื่อเสียงความกล้าหาญเพิ่มขึ้น',
        successOutcome: {
          statChanges: { str: 2, fame: 5, mood: 8, money: 40 },
          narrativeText: 'คุณจัดการพวกอันธพาลลงไปกองกับพื้นในพริบตา เจ้าของร้านเลี้ยงอาหารคุณฟรีพร้อมมอบสินน้ำใจให้'
        },
        failureOutcome: {
          statChanges: { hp: -14, mood: -5 },
          narrativeText: 'คุณถูกรุมตีด้วยเก้าอี้ไม้จนหัวโน ก่อนที่เจ้าหน้าที่เมืองจะเข้ามาห้ามศึก'
        }
      },
      {
        id: 'c_calm_crowd',
        text: 'ใช้วาทศิลป์และแรงกดดันข่มให้พวกนั้นยอมถอยไปเอง',
        difficulty: 45,
        primaryStat: 'fame',
        secondaryStat: 'int',
        shortTermPreview: 'ยุติความวุ่นวายโดยไม่ต้องเสียเลือดเนื้อ',
        longTermPreview: 'ฝึกทักษะการเจรจา',
        successOutcome: {
          statChanges: { fame: 6, int: 2 },
          grantSkillId: 'skill_diplomacy',
          grantSkillExp: 35,
          narrativeText: 'น้ำเสียงและสายตาอันทรงพลังของคุณทำให้นักเลงพวกนั้นสร่างเมาและรีบจ่ายค่าเสียหายก่อนถอยหนีไป'
        },
        failureOutcome: {
          statChanges: { hp: -8, stress: 4 },
          narrativeText: 'คนเมาไม่ฟังเหตุผลและปาแก้วใส่คุณจนต้องหลบกันพัลวัน'
        }
      }
    ]
  },
  {
    id: 'com_burnout_crisis',
    title: 'สัญญาณเตือนจากร่างกายที่เหนื่อยล้า',
    world: 'common',
    category: 'random_life',
    descriptionTemplate: 'ความเครียดสะสมจากการเคี่ยวกรำทำงานและฝึกฝนทำให้ {playerName} เกิดอาการหน้ามืดและนอนไม่หลับติดต่อกันหลายคืน',
    requirements: { minAgeYears: 15, minStats: { stress: 65 } },
    weight: 50,
    cooldownMonths: 24,
    choices: [
      {
        id: 'c_take_vacation',
        text: 'หยุดพักผ่อนยาวและเดินทางไปแช่น้ำพุร้อนธรรมชาติ (จ่าย 60)',
        requirements: { minMoney: 60 },
        difficulty: 0,
        shortTermPreview: 'ลดความเครียดลงอย่างมากและฟื้นฟูพลังชีวิต',
        longTermPreview: 'ป้องกันการล้มป่วยรุนแรง',
        successOutcome: {
          statChanges: { money: -60, stress: -35, mood: 20, hp: 15 },
          narrativeText: 'ไอน้ำอุ่นและบรรยากาศเงียบสงบช่วยชะล้างความเหนื่อยล้าให้มลายหายไปจนหมดสิ้น'
        }
      },
      {
        id: 'c_meditate_rest',
        text: 'ปรับตารางชีวิตและฝึกสมาธิกำหนดลมหายใจ',
        difficulty: 25,
        primaryStat: 'sense',
        shortTermPreview: 'ฟื้นฟูจิตใจโดยไม่เสียเงิน',
        longTermPreview: 'จิตใจมั่นคงขึ้น',
        successOutcome: {
          statChanges: { stress: -22, mood: 10, sense: 2 },
          narrativeText: 'การปล่อยวางเรื่องกังวลช่วยให้คุณกลับมาหลับสนิทและตื่นขึ้นด้วยความสดชื่น'
        },
        failureOutcome: {
          statChanges: { hp: -12, stress: -5 },
          narrativeText: 'คุณยังสลัดเรื่องงานออกจากหัวไม่ได้ ทำให้ร่างกายทรุดโทรมลงเล็กน้อย'
        }
      }
    ]
  },
  {
    id: 'com_epidemic_outbreak',
    title: 'โรคระบาดแพร่กระจายในเขตเมือง',
    world: 'common',
    category: 'world_crisis',
    descriptionTemplate: 'เกิดไข้ระบาดสายพันธุ์รุนแรงในเมือง {cityName} โรงพยาบาลและสถานพยาบาลเต็มไปด้วยผู้ป่วยล้นหลาม',
    requirements: { minAgeYears: 14 },
    weight: 18,
    cooldownMonths: 72,
    choices: [
      {
        id: 'c_volunteer_aid',
        text: 'อาสาเข้าช่วยแจกจ่ายยาและดูแลผู้ป่วยในพื้นที่เสี่ยง',
        difficulty: 45,
        primaryStat: 'vit',
        secondaryStat: 'int',
        shortTermPreview: 'เสี่ยงติดเชื้อ แต่ช่วยลดความสูญเสียของเมือง',
        longTermPreview: 'ได้รับความเคารพจากชาวเมืองและเพิ่มความปลอดภัยส่วนรวม',
        successOutcome: {
          statChanges: { fame: 14, mood: 10, int: 2 },
          grantSkillId: 'skill_first_aid',
          grantSkillExp: 50,
          worldChanges: { publicSafety: 5, stability: 4 },
          narrativeText: 'ความเสียสละของคุณช่วยชีวิตผู้คนไว้มากมาย และร่างกายที่แข็งแรงทำให้คุณไม่ติดเชื้อเลย'
        },
        failureOutcome: {
          statChanges: { hp: -22, fame: 8, stress: 10 },
          narrativeText: 'คุณติดไข้ระบาดจากการทำงานหนักจนต้องนอนซมไปหลายสัปดาห์ แต่ชาวเมืองก็ซาบซึ้งในน้ำใจของคุณ'
        }
      },
      {
        id: 'c_quarantine_home',
        text: 'กักตัวอยู่ในที่พักและรักษาสุขอนามัยอย่างเคร่งครัด',
        difficulty: 0,
        shortTermPreview: 'ปลอดภัยจากโรคระบาด',
        longTermPreview: 'รักษาสุขภาพไว้ได้ดี',
        successOutcome: {
          statChanges: { hp: 4, stress: 3 },
          narrativeText: 'คุณเก็บตัวและดูแลอาหารการกินอย่างดีจนกระทั่งวิกฤตโรคระบาดผ่านพ้นไป'
        }
      }
    ]
  },
  {
    id: 'com_orphanage_donation',
    title: 'สถานเลี้ยงเด็กกำพร้าขาดแคลนทุนทรัพย์',
    world: 'common',
    category: 'random_life',
    descriptionTemplate: 'สถานสงเคราะห์เด็กใน {cityName} กำลังจะถูกยึดที่ดินเนื่องจากขาดแคลนงบประมาณดูแลเด็กๆ ในฤดูหนาวนี้',
    requirements: { minAgeYears: 20, minStats: { money: 300 } },
    weight: 20,
    cooldownMonths: 60,
    choices: [
      {
        id: 'c_donate_generous',
        text: 'บริจาคเงิน 300 เหรียญเพื่อไถ่ถอนที่ดินและซื้อเสื้อผ้าอาหาร',
        requirements: { minMoney: 300 },
        difficulty: 0,
        shortTermPreview: 'จ่ายเงิน 300 เหรียญ ได้รับเกียรติคุณและโชคชะตาที่ดี',
        longTermPreview: 'เพิ่มความมั่นคงและชื่อเสียงในเมือง',
        successOutcome: {
          statChanges: { money: -300, fame: 15, mood: 18, luck: 4 },
          setFlags: ['patron_of_orphans'],
          worldChanges: { publicSafety: 4, stability: 3 },
          narrativeText: 'รอยยิ้มและคำขอบคุณของเด็กๆ ทำให้ชื่อของ {playerName} กลายเป็นสัญลักษณ์แห่งความเมตตาของเมือง'
        }
      },
      {
        id: 'c_organize_fundraiser',
        text: 'ใช้ชื่อเสียงของคุณจัดงานระดมทุนจากผู้มีอันจะกินในเมือง',
        difficulty: 40,
        primaryStat: 'fame',
        secondaryStat: 'int',
        shortTermPreview: 'ใช้ทักษะการพูดระดมทุนโดยไม่ต้องควักเงินก้อนใหญ่',
        longTermPreview: 'เพิ่มทักษะการทูตและคอนเนคชั่น',
        successOutcome: {
          statChanges: { fame: 10, mood: 10 },
          grantSkillId: 'skill_diplomacy',
          grantSkillExp: 40,
          narrativeText: 'งานระดมทุนประสบความสำเร็จงดงาม ได้ยอดบริจาคเกินเป้าหมายจนสถานสงเคราะห์รอดพ้นวิกฤต'
        },
        failureOutcome: {
          statChanges: { money: -80, stress: 5 },
          narrativeText: 'มีผู้มาร่วมงานน้อยกว่าที่คิด ทำให้คุณต้องควักเงินส่วนตัวช่วยสมทบไปบางส่วน'
        }
      }
    ]
  },
  {
    id: 'com_city_tournament',
    title: 'ศึกประลองยุทธ์ชิงถ้วยเกียรติยศประจำเมือง',
    world: 'common',
    category: 'training',
    descriptionTemplate: 'ลานประลองกลางเมือง {cityName} เปิดรับสมัครผู้กล้าเข้าแข่งขันชิงเงินรางวัลและถ้วยเกียรติยศประจำปี',
    requirements: { minAgeYears: 16, maxAgeYears: 50, minStats: { str: 25 } },
    weight: 25,
    cooldownMonths: 36,
    choices: [
      {
        id: 'c_enter_tournament',
        text: 'ลงทะเบียนเข้าแข่งขันในรุ่นหลัก',
        difficulty: 55,
        primaryStat: 'str',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'ชิงเงินรางวัล 400 เหรียญและชื่อเสียง',
        longTermPreview: 'พิสูจน์ระดับพลังต่อสาธารณชน',
        successOutcome: {
          statChanges: { money: 400, fame: 14, str: 3, mood: 12 },
          narrativeText: 'คุณฝ่าด่านคู่ต่อสู้รอบแล้วรอบเล่าจนคว้าแชมป์ประจำปีมาครองท่ามกลางเสียงโห่ร้องกึกก้อง!'
        },
        failureOutcome: {
          statChanges: { hp: -18, str: 1, fame: 2 },
          narrativeText: 'คุณตกรอบรองชนะเลิศหลังปะทะกับตัวเต็งของรายการ แต่ก็ได้ประสบการณ์การต่อสู้จริงที่มีค่า'
        }
      },
      {
        id: 'c_watch_analyze',
        text: 'นั่งชมบนอัฒจันทร์เพื่อศึกษาเทคนิคการต่อสู้ของยอดฝีมือ',
        difficulty: 0,
        shortTermPreview: 'เพิ่มค่าประสาทสัมผัสและความเข้าใจเชิงยุทธ์',
        longTermPreview: 'ปลอดภัยไร้บาดแผล',
        successOutcome: {
          statChanges: { sense: 3, int: 2, fame: -1 },
          narrativeText: 'การเฝ้าสังเกตจังหวะก้าวเท้าและออกอาวุธของคู่ชิงชนะเลิศช่วยให้คุณเข้าใจหลักการต่อสู้ลึกซึ้งขึ้น แม้จะไม่ได้สร้างชื่อบนสังเวียน'
        }
      }
    ]
  },
  {
    id: 'com_sibling_dispute',
    title: 'ความขัดแย้งกับพี่น้องในครอบครัว',
    world: 'common',
    category: 'relationship',
    descriptionTemplate: 'เกิดความเห็นไม่ลงรอยกันอย่างรุนแรงเรื่องแนวทางการดูแลบ้านและมรดกครอบครัวระหว่าง {playerName} กับพี่น้อง',
    requirements: { minAgeYears: 16, requiresAliveNpcRole: 'sibling' },
    weight: 22,
    cooldownMonths: 48,
    choices: [
      {
        id: 'c_compromise_sibling',
        text: 'เปิดใจรับฟังและแบ่งปันผลประโยชน์อย่างยุติธรรม',
        difficulty: 20,
        primaryStat: 'int',
        shortTermPreview: 'รักษาความสามัคคีในสายเลือด',
        longTermPreview: 'พี่น้องพร้อมช่วยเหลือในยามคับขัน',
        successOutcome: {
          statChanges: { mood: 8, stress: -5 },
          npcEffects: { role: 'sibling', affectionDelta: 20, trustDelta: 20 },
          narrativeText: 'การลดทิฐิและพูดคุยด้วยเหตุผลทำให้พี่น้องเข้าใจกันและกลับมาสนิทสนมดังเดิม'
        }
      },
      {
        id: 'c_assert_authority',
        text: 'ยืนกรานใช้สิทธิ์ขาดตามผลงานและความสามารถของคุณ',
        difficulty: 35,
        primaryStat: 'fame',
        shortTermPreview: 'ได้สิทธิ์จัดการทรัพย์สินเพิ่ม แต่ความสัมพันธ์ร้าวฉาน',
        longTermPreview: 'ความห่างเหินในครอบครัว',
        successOutcome: {
          statChanges: { money: 120, mood: -4 },
          npcEffects: { role: 'sibling', affectionDelta: -25 },
          narrativeText: 'พี่น้องจำต้องยอมถอยให้คุณ แต่บรรยากาศบนโต๊ะอาหารก็ไม่เหมือนเดิมอีกต่อไป'
        }
      }
    ]
  },
  {
    id: 'com_child_talent_discovery',
    title: 'แววพรสวรรค์ของทายาท',
    world: 'common',
    category: 'relationship',
    descriptionTemplate: 'ลูกของ {playerName} เริ่มฉายแววความสามารถที่โดดเด่นและมาขอคำแนะนำจากคุณเกี่ยวกับเส้นทางอนาคต',
    requirements: { minAgeYears: 28, prerequisiteFlags: ['has_child_heir'], requiresAliveNpcRole: 'child' },
    weight: 30,
    cooldownMonths: 48,
    choices: [
      {
        id: 'c_train_child_personally',
        text: 'ถ่ายทอดวิชาและประสบการณ์ชีวิตทั้งหมดของคุณให้ลูกด้วยตนเอง',
        difficulty: 0,
        shortTermPreview: 'ความสัมพันธ์แน่นแฟ้นและทายาทแข็งแกร่งขึ้น',
        longTermPreview: 'สืบทอดเจตนารมณ์ของตระกูล',
        successOutcome: {
          statChanges: { mood: 15, fame: 6, hp: -4, stress: 5 },
          npcEffects: { role: 'child', affectionDelta: 25, trustDelta: 25, addMemoryTag: 'trained_by_parent', addMemoryText: 'ได้รับการถ่ายทอดวิชาโดยตรงจากคุณ' },
          narrativeText: 'แม้จะเหน็ดเหนื่อยกับการเคี่ยวกรำฝึกซ้อม แต่ลูกของคุณก็เรียนรู้ได้อย่างรวดเร็วและมองคุณเป็นแบบอย่างสูงสุดในชีวิต'
        }
      },
      {
        id: 'c_send_elite_academy',
        text: 'ส่งลูกเข้าศึกษาในสถาบันชั้นนำของเมือง (จ่าย 300)',
        requirements: { minMoney: 300 },
        difficulty: 0,
        shortTermPreview: 'จ่ายค่าเล่าเรียน 300 เหรียญ',
        longTermPreview: 'ลูกได้รับการศึกษาและคอนเนคชั่นระดับสูง',
        successOutcome: {
          statChanges: { money: -300, fame: 10, mood: 12 },
          npcEffects: { role: 'child', affectionDelta: 15 },
          narrativeText: 'สถาบันชั้นนำช่วยขัดเกลาความสามารถของลูกคุณจนโดดเด่นเหนือเด็กรุ่นเดียวกัน'
        }
      }
    ]
  },
  {
    id: 'com_midlife_reflection',
    title: 'จุดทบทวนความหมายของครึ่งชีวิต',
    world: 'common',
    category: 'milestone',
    descriptionTemplate: 'ในวัยผู้ใหญ่เต็มตัว {playerName} ยืนมองทิวทัศน์ของเมือง {cityName} ยามอาทิตย์อัสดง พลางทบทวนความสำเร็จและความสูญเสียที่ผ่านมา',
    requirements: { minAgeYears: 35, maxAgeYears: 45 },
    weight: 35,
    cooldownMonths: 120,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_write_memoir',
        text: 'บันทึกประสบการณ์และเคล็ดวิชาลงในตำราเพื่อส่งต่อให้คนรุ่นหลัง',
        difficulty: 30,
        primaryStat: 'int',
        shortTermPreview: 'เพิ่มชื่อเสียงและสติปัญญา',
        longTermPreview: 'สร้างมรดกทางปัญญา',
        successOutcome: {
          statChanges: { int: 5, fame: 12, mood: 10, stress: -10 },
          setFlags: ['authored_life_treatise'],
          narrativeText: 'บันทึกของคุณได้รับการตีพิมพ์และกลายเป็นแรงบันดาลใจให้คนรุ่นใหม่ทั่วทั้งเมือง'
        }
      },
      {
        id: 'c_reignite_ambition',
        text: 'ปลุกไฟความทะเยอทะยานเพื่อก้าวไปสู่จุดสูงสุดที่ยังไม่เคยไปถึง',
        difficulty: 0,
        shortTermPreview: 'ฟื้นฟูพลังใจและความมุ่งมั่น',
        longTermPreview: 'พร้อมลุยภารกิจระดับสูง',
        successOutcome: {
          statChanges: { str: 3, mana: 4, mood: 12, stress: 6 },
          narrativeText: 'อายุเป็นเพียงตัวเลข เปลวไฟในดวงตาของคุณยังคงลุกโชนพร้อมแรงกดดันครั้งใหม่ไม่ต่างจากวันแรกที่ออกเดินทาง'
        }
      }
    ]
  },
  {
    id: 'com_natural_disaster_flood',
    title: 'พายุใหญ่และอุทกภัยถล่มเมือง',
    world: 'common',
    category: 'world_crisis',
    descriptionTemplate: 'ฝนตกหนักติดต่อกันหลายวันทำให้น้ำป่าไหลหลากเข้าท่วมเขตที่อยู่อาศัยของ {cityName} ผู้คนจำนวนมากติดอยู่บนหลังคาบ้าน',
    requirements: { minAgeYears: 15 },
    weight: 20,
    cooldownMonths: 72,
    choices: [
      {
        id: 'c_rescue_flood',
        text: 'ลุยกระแสน้ำเชี่ยวเข้าช่วยอพยพชาวบ้านและเด็ก',
        difficulty: 45,
        primaryStat: 'vit',
        secondaryStat: 'str',
        shortTermPreview: 'เสี่ยงอันตรายจากกระแสน้ำ แต่ได้บุญคุณและชื่อเสียงสูง',
        longTermPreview: 'ลดความเสียหายของเมือง',
        successOutcome: {
          statChanges: { fame: 15, mood: 12, vit: 2 },
          worldChanges: { publicSafety: 5, stability: 4 },
          narrativeText: 'คุณช่วยพาชาวบ้านนับสิบชีวิตขึ้นสู่ที่สูงได้อย่างปลอดภัยท่ามกลางเสียงชื่นชม'
        },
        failureOutcome: {
          statChanges: { hp: -20, money: -40, fame: 5 },
          narrativeText: 'คุณถูกท่อนซุงพัดกระแทกได้รับบาดเจ็บ แต่ทีมกู้ภัยก็เข้ามาช่วยคุณและชาวบ้านไว้ได้ทัน'
        }
      },
      {
        id: 'c_protect_property',
        text: 'เสริมแนวป้องกันน้ำท่วมรอบบ้านและทรัพย์สินของครอบครัว',
        difficulty: 25,
        primaryStat: 'int',
        shortTermPreview: 'รักษาทรัพย์สินในบ้านให้ปลอดภัย',
        longTermPreview: 'ไม่ต้องเสียค่าซ่อมแซมบ้าน',
        successOutcome: {
          statChanges: { int: 2, mood: 4 },
          narrativeText: 'การเตรียมกระสอบทรายและระบายน้ำล่วงหน้าทำให้บ้านของคุณรอดพ้นจากความเสียหาย'
        },
        failureOutcome: {
          statChanges: { money: -90, stress: 8 },
          narrativeText: 'มวลน้ำทะลักเข้าท่วมชั้นล่างของบ้านทำให้ต้องเสียเงินซ่อมแซมพอสมควร'
        }
      }
    ]
  },
  {
    id: 'com_rare_book_auction',
    title: 'การประมูลตำราโบราณไร้ชื่อ',
    world: 'common',
    category: 'random_life',
    descriptionTemplate: 'ในงานประมูลของหายากประจำเมือง มีตำราปกหนังเก่าคร่ำคร่าเล่มหนึ่งที่ไม่มีใครอ่านภาษาบนปกออก ถูกตั้งราคาเริ่มต้นที่ 150 เหรียญ',
    requirements: { minAgeYears: 17, minStats: { money: 150 } },
    weight: 20,
    cooldownMonths: 60,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_bid_ancient_book',
        text: 'ประมูลตำรามาในราคา 150 เหรียญแล้วทุ่มเทถอดรหัส',
        difficulty: 45,
        primaryStat: 'int',
        shortTermPreview: 'จ่าย 150 เหรียญ ลุ้นความรู้ลับระดับสูง',
        longTermPreview: 'เพิ่มค่าสติปัญญาและพลังเวท/อีเธอร์',
        successOutcome: {
          statChanges: { money: -150, int: 7, mana: 6, sense: 4 },
          setFlags: ['decoded_ancient_codex'],
          narrativeText: 'ภายในบันทึกคือศาสตร์การโคจรพลังและปรัชญาโบราณที่ยกระดับความเข้าใจของคุณไปอีกขั้น!'
        },
        failureOutcome: {
          statChanges: { money: -150, int: 2 },
          narrativeText: 'เนื้อหาส่วนใหญ่เสียหายจากกาลเวลา แต่ส่วนที่ยังอ่านได้ก็ช่วยเพิ่มพูนความรู้ให้คุณเล็กน้อย'
        }
      },
      {
        id: 'c_pass_auction',
        text: 'ไม่ร่วมประมูลของที่ไม่ทราบที่มาแน่ชัด',
        difficulty: 0,
        shortTermPreview: 'ประหยัดเงิน 150 เหรียญ',
        longTermPreview: 'ไม่มีความเสี่ยง',
        successOutcome: {
          statChanges: { stress: -2, mood: -1 },
          narrativeText: 'คุณปล่อยให้เศรษฐีนักสะสมคนอื่นประมูลตัดหน้าไป แม้จะแอบเสียดายโอกาสอยู่เล็กน้อย'
        }
      }
    ]
  },
  {
    id: 'com_guild_party_invite',
    title: 'คำเชิญร่วมงานเลี้ยงสโมสรผู้ทรงอิทธิพล',
    world: 'common',
    category: 'career',
    descriptionTemplate: 'ด้วยชื่อเสียงและตำแหน่ง {careerName} ของ {playerName} คุณจึงได้รับบัตรเชิญเข้าร่วมงานเลี้ยงน้ำชาของชนชั้นนำใน {cityName}',
    requirements: { minAgeYears: 20, minStats: { fame: 25 } },
    weight: 25,
    cooldownMonths: 36,
    choices: [
      {
        id: 'c_network_elites',
        text: 'แต่งกายภูมิฐานไปสร้างเส้นสายกับผู้บริหารและผู้นำฝ่ายต่างๆ',
        difficulty: 35,
        primaryStat: 'fame',
        secondaryStat: 'int',
        shortTermPreview: 'เพิ่มชื่อเสียงและโอกาสทางอาชีพ',
        longTermPreview: 'ขยายอิทธิพลในสังคม',
        successOutcome: {
          statChanges: { fame: 9, money: 150, mood: 8 },
          grantSkillId: 'skill_diplomacy',
          grantSkillExp: 35,
          narrativeText: 'มารยาทและวิสัยทัศน์ของคุณเป็นที่ประทับใจของผู้ใหญ่ในงาน นำมาซึ่งข้อเสนอความร่วมมือที่มีมูลค่าสูง'
        },
        failureOutcome: {
          statChanges: { stress: 6, mood: -4 },
          narrativeText: 'บรรยากาศที่เต็มไปด้วยการเมืองและผลประโยชน์ทำให้คุณรู้สึกอึดอัดตลอดทั้งงาน'
        }
      },
      {
        id: 'c_enjoy_banquet',
        text: 'เน้นลิ้มรสอาหารเลิศรสและสังเกตท่าทีของผู้คนอย่างเงียบๆ',
        difficulty: 0,
        shortTermPreview: 'ฟื้นฟูอารมณ์และเก็บข้อมูลข่าวสาร',
        longTermPreview: 'รู้ทันความเคลื่อนไหวของฝ่ายต่างๆ',
        successOutcome: {
          statChanges: { mood: 10, sense: 2, stress: -6, fame: -2 },
          narrativeText: 'คุณได้อิ่มอร่อยกับอาหารชั้นเลิศพร้อมได้ยินข่าวลือวงในที่มีประโยชน์หลายเรื่อง แม้จะไม่ได้สร้างความโดดเด่นในวงสนทนา'
        }
      }
    ]
  },
  {
    id: 'com_False_accusation',
    title: 'แผนใส่ร้ายป้ายสีจากผู้ไม่หวังดี',
    world: 'common',
    category: 'career',
    descriptionTemplate: 'ความก้าวหน้าของ {playerName} ไปขัดแข้งขัดขาคนบางกลุ่ม จนเกิดข่าวลือใส่ร้ายว่าคุณใช้อำนาจหน้าที่ในทางมิชอบ',
    requirements: { minAgeYears: 21, minStats: { fame: 30 } },
    weight: 20,
    cooldownMonths: 60,
    choices: [
      {
        id: 'c_counter_evidence',
        text: 'รวบรวมพยานหลักฐานเปิดแถลงความจริงโต้กลับอย่างเด็ดขาด',
        difficulty: 45,
        primaryStat: 'int',
        secondaryStat: 'fame',
        shortTermPreview: 'กอบกู้ชื่อเสียงและตลบหลังผู้ใส่ร้าย',
        longTermPreview: 'ความน่าเชื่อถือแข็งแกร่งยิ่งกว่าเดิม',
        successOutcome: {
          statChanges: { fame: 12, int: 3, mood: 8 },
          narrativeText: 'หลักฐานของคุณมัดตัวผู้ปล่อยข่าวลือจนดิ้นไม่หลุด เปลี่ยนวิกฤตให้เป็นศรัทธาที่มั่นคงขึ้น!'
        },
        failureOutcome: {
          statChanges: { fame: -10, stress: 12, mood: -8 },
          narrativeText: 'แม้คุณจะพ้นข้อกล่าวหาทางกฎหมาย แต่ข่าวลือก็ยังทำให้ชื่อเสียงของคุณมัวหมองไปบางส่วน'
        }
      },
      {
        id: 'c_prove_by_deeds',
        text: 'ไม่เสียเวลาต่อล้อต่อเถียง แต่ใช้ผลงานจริงพิสูจน์ตัวเอง',
        difficulty: 35,
        primaryStat: 'vit',
        shortTermPreview: 'ต้องทำงานหนักขึ้นเพื่อสยบข่าวลือ',
        longTermPreview: 'รักษาความสงบในจิตใจ',
        successOutcome: {
          statChanges: { fame: 5, vit: 2, stress: 4 },
          narrativeText: 'ผลงานที่ประจักษ์ชัดของคุณทำให้ข่าวลือไร้สาระค่อยๆ จางหายไปเองตามกาลเวลา'
        }
      }
    ]
  },
  {
    id: 'com_apprentice_request',
    title: 'เด็กหนุ่มสาวมาคุกเข่าขอเป็นศิษย์',
    world: 'common',
    category: 'relationship',
    descriptionTemplate: 'กิตติศัพท์ของ {playerName} ขจรขจายไปไกล จนมีเด็กรุ่นใหม่ผู้มีแววตาไฟแรงเดินทางมาขอรับการชี้แนะจากคุณ',
    requirements: { minAgeYears: 28, minStats: { fame: 35 } },
    weight: 24,
    cooldownMonths: 48,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_accept_disciple',
        text: 'รับไว้เป็นศิษย์และถ่ายทอดวิชาความรู้ให้',
        difficulty: 0,
        requirements: { minMoney: 80 },
        shortTermPreview: 'จ่ายค่าอุปกรณ์และทุ่มเวลาดูแลศิษย์ (-80 เหรียญ, เครียด +5) แต่ได้ชื่อเสียงและศิษย์เอก',
        longTermPreview: 'มีลูกศิษย์คอยช่วยเหลือและสืบทอดชื่อเสียง',
        successOutcome: {
          statChanges: { fame: 10, mood: 10, int: 2, money: -80, stress: 5, hp: -3 },
          setFlags: ['has_personal_disciple'],
          npcEffects: {
            spawnNewNpc: {
              name: 'ลีโอ ศิษย์เอก',
              role: 'guildmate',
              rank: 'E',
              careerName: 'ผู้สืบทอดวิชา',
              goals: 'เชิดชูเกียรติของอาจารย์'
            }
          },
          narrativeText: 'แม้จะต้องสละเวลาและค่าใช้จ่ายในการดูแลลูกศิษย์ แต่การได้สอนผู้อื่นทำให้คุณเองก็ค้นพบมุมมองใหม่ๆ ในวิชาของตนเองเช่นกัน'
        }
      },
      {
        id: 'c_give_advice_only',
        text: 'มอบคำแนะนำชี้แนะแนวทางแล้วให้เขาไปฝึกฝนด้วยตนเอง',
        difficulty: 12,
        primaryStat: 'int',
        shortTermPreview: 'ไม่ต้องแบกรับภาระระยะยาวและได้พักใจ (วัดไหวพริบการถ่ายทอด INT)',
        longTermPreview: 'รักษาเวลาส่วนตัวและลดความเหนื่อยล้า',
        successOutcome: {
          statChanges: { fame: 4, sense: 2, mood: 4, stress: -5 },
          narrativeText: 'เด็กคนนั้นก้มกราบขอบคุณในคำชี้แนะอันทรงคุณค่าก่อนออกเดินทางไปตามทางของตน ส่วนคุณยังคงรักษาเวลาส่วนตัวไว้ได้ครบถ้วน'
        },
        failureOutcome: {
          statChanges: { mood: 1, stress: -2 },
          narrativeText: 'คำแนะนำที่สั้นเกินไปอาจยังทำให้เด็กคนนั้นลังเลอยู่บ้าง แต่เขาก็เคารพการตัดสินใจของคุณและออกเดินทางต่อ'
        }
      }
    ]
  },
  {
    id: 'com_old_wound_flare',
    title: 'บาดแผลเก่าในอดีตกำเริบ',
    world: 'common',
    category: 'random_life',
    descriptionTemplate: 'สภาพอากาศที่แปรปรวนทำให้รอยแผลและอาการบาดเจ็บสะสมจากการต่อสู้ในอดีตของ {playerName} ส่งผลให้ปวดร้าวไปทั่วร่าง',
    requirements: { minAgeYears: 38 },
    weight: 22,
    cooldownMonths: 48,
    choices: [
      {
        id: 'c_intensive_therapy',
        text: 'เข้ารับการบำบัดฟื้นฟูอย่างเต็มรูปแบบ (จ่าย 180)',
        requirements: { minMoney: 180 },
        difficulty: 0,
        shortTermPreview: 'จ่าย 180 เหรียญ เพื่อรักษาสุขภาพระยะยาว',
        longTermPreview: 'ยืดอายุขัยและฟื้นฟูค่าพลังกาย',
        successOutcome: {
          statChanges: { money: -180, hp: 18, vit: 3, stress: -8 },
          narrativeText: 'การบำบัดอย่างถูกวิธีช่วยคลายพังผืดและฟื้นฟูความยืดหยุ่นของร่างกายให้กลับมาแข็งแรงอีกครั้ง'
        }
      },
      {
        id: 'c_endure_pain',
        text: 'ใช้ความอดทนและโคจรพลังข่มความเจ็บปวดไว้',
        difficulty: 45,
        primaryStat: 'vit',
        shortTermPreview: 'ไม่เสียเงิน แต่เสี่ยงสุขภาพทรุด',
        longTermPreview: 'ฝึกความอึดของจิตใจ',
        successOutcome: {
          statChanges: { vit: 2, stress: 4 },
          narrativeText: 'คุณปรับลมหายใจและออกกำลังกายเบาๆ จนอาการปวดค่อยๆ ทุเลาลง'
        },
        failureOutcome: {
          statChanges: { hp: -15, vit: -3, mood: -6 },
          narrativeText: 'อาการอักเสบรุนแรงขึ้นจนคุณต้องนอนพักฟื้นอยู่หลายสัปดาห์'
        }
      }
    ]
  },
  {
    id: 'com_elder_council_seat',
    title: 'คำเชิญสู่สภาที่ปรึกษาอาวุโสแห่งเมือง',
    world: 'common',
    category: 'milestone',
    descriptionTemplate: 'ด้วยวัยวุฒิและคุณวุฒิที่สั่งสมมาตลอดชีวิต ผู้นำเมือง {cityName} จึงเชิญ {playerName} เข้ารับตำแหน่งที่ปรึกษาอาวุโส',
    requirements: { minAgeYears: 50, minStats: { fame: 40 } },
    weight: 35,
    cooldownMonths: 120,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_accept_elder_seat',
        text: 'รับตำแหน่งเพื่อใช้ประสบการณ์ชี้นำอนาคตของบ้านเมือง',
        difficulty: 0,
        shortTermPreview: 'ได้รับเบี้ยหวัด 500 เหรียญ และเกียรติยศสูงสุด',
        longTermPreview: 'เพิ่มเสถียรภาพและความมั่งคั่งของโลก',
        successOutcome: {
          statChanges: { money: 500, fame: 20, mood: 15, hp: -4, stress: 8 },
          setFlags: ['city_elder_councilor'],
          worldChanges: { stability: 8, economy: 6, publicSafety: 5 },
          narrativeText: 'คำแนะนำอันสุขุมของคุณช่วยประสานรอยร้าวระหว่างกลุ่มอำนาจและนำพาเมืองสู่ความรุ่งเรือง แม้ภาระงานสภาจะหนักหน่วงไม่น้อย'
        }
      },
      {
        id: 'c_decline_retire_peace',
        text: 'ปฏิเสธอย่างสุภาพเพื่อใช้ชีวิตบั้นปลายอย่างอิสระไร้พันธนาการ',
        difficulty: 0,
        shortTermPreview: 'ความเครียดลดลงอย่างมากและจิตใจสงบสุข แต่ลดบทบาทในสังคม',
        longTermPreview: 'รักษาสุขภาพในวัยชรา',
        successOutcome: {
          statChanges: { stress: -25, mood: 20, hp: 10, fame: -3 },
          narrativeText: 'ผู้คนต่างเคารพในการตัดสินใจของคุณ และปล่อยให้คุณได้พักผ่อนท่ามกลางธรรมชาติอย่างสงบ'
        }
      }
    ]
  },
  {
    id: 'com_twilight_harmony',
    title: 'สายลมสงบแห่งวัยปัจฉิม',
    world: 'common',
    category: 'milestone',
    descriptionTemplate: 'ในวัยชรา {playerName} นั่งจิบชาอุ่นๆ มองดูความเปลี่ยนแปลงของยุคสมัยและลูกหลานที่เติบโตขึ้นในเมือง {cityName}',
    requirements: { minAgeYears: 62 },
    weight: 30,
    cooldownMonths: 60,
    choices: [
      {
        id: 'c_share_tales',
        text: 'เล่าเรื่องราวการผจญภัยในอดีตให้คนรุ่นหลังฟังอย่างอารมณ์ดี',
        difficulty: 0,
        shortTermPreview: 'จิตใจเบิกบานและเป็นแรงบันดาลใจให้คนหนุ่มสาว',
        longTermPreview: 'ชื่อเสียงคงอยู่สืบไป',
        successOutcome: {
          statChanges: { mood: 15, stress: -15, fame: 8, hp: -3 },
          narrativeText: 'เด็กๆ นั่งตาเป็นประกายฟังเรื่องราวชีวิตอันน่าทึ่งของคุณราวกับฟังตำนานที่มีชีวิตจนคุณเล่าเพลินแทบหมดแรง'
        }
      },
      {
        id: 'c_charity_foundation',
        text: 'บริจาคทรัพย์สินตั้งกองทุนช่วยเหลือผู้ด้อยโอกาส (จ่าย 500)',
        requirements: { minMoney: 500 },
        difficulty: 0,
        shortTermPreview: 'สร้างกุศลครั้งใหญ่ในบั้นปลายชีวิต',
        longTermPreview: 'จารึกชื่อในประวัติศาสตร์เมือง',
        successOutcome: {
          statChanges: { money: -500, fame: 25, mood: 25 },
          setFlags: ['founded_legacy_foundation'],
          worldChanges: { publicSafety: 6, stability: 6 },
          narrativeText: 'กองทุนในชื่อของคุณจะคอยเกื้อหนุนผู้คนในเมืองนี้ต่อไปอีกหลายชั่วอายุคน'
        }
      }
    ]
  },
  {
    id: 'com_child_lost_market',
    title: 'พลัดหลงกลางตลาดใหญ่',
    world: 'common',
    category: 'childhood',
    descriptionTemplate: 'เมื่อตอนที่ {playerName} ตามครอบครัวไปเดินตลาดใน {cityName} ผู้คนมากมายเบียดเสียดจนคุณพลัดหลงกับผู้ปกครอง',
    requirements: { minAgeYears: 4, maxAgeYears: 8 },
    weight: 28,
    cooldownMonths: 48,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_remember_landmarks',
        text: 'ตั้งสติจดจำป้ายร้านค้าและเดินย้อนกลับไปจุดนัดพบ',
        difficulty: 20,
        primaryStat: 'int',
        shortTermPreview: 'ฝึกไหวพริบและการสังเกต',
        longTermPreview: 'เพิ่มความฉลาดและประสาทสัมผัส',
        successOutcome: {
          statChanges: { int: 3, sense: 2, mood: 5 },
          narrativeText: 'คุณเดินกลับไปรอที่หน้าร้านขนมปังได้อย่างถูกต้องจนพ่อแม่ตามมาพบด้วยความโล่งอก'
        },
        failureOutcome: {
          statChanges: { stress: 5, mood: -3 },
          narrativeText: 'คุณเดินวนจนหลงทิศไปไกลกว่าเดิม โชคดีที่เจ้าหน้าที่ตรวจการณ์ช่วยพาส่งคืนครอบครัว'
        }
      },
      {
        id: 'c_ask_kind_vendor',
        text: 'เข้าไปขอความช่วยเหลือจากแม่ค้าร้านผลไม้ที่ดูใจดี',
        difficulty: 0,
        shortTermPreview: 'ปลอดภัยและได้รับขนมปลอบใจ',
        longTermPreview: 'เรียนรู้การขอความช่วยเหลืออย่างเหมาะสม',
        successOutcome: {
          statChanges: { mood: 6, luck: 2 },
          narrativeText: 'แม่ค้าใจดีช่วยประกาศตามหาผู้ปกครองและให้ผลไม้หวานฉ่ำแก่คุณระหว่างรอ'
        }
      }
    ]
  },
  {
    id: 'com_child_tree_fall',
    title: 'การปีนต้นไม้ใหญ่ท้ายหมู่บ้าน',
    world: 'common',
    category: 'childhood',
    descriptionTemplate: '{playerName} ปีนขึ้นไปบนยอดไม้สูงเพื่อเก็บผลไม้ป่า แต่กิ่งไม้แห้งใต้เท้ากลับปริร้าวและกำลังจะหัก',
    requirements: { minAgeYears: 6, maxAgeYears: 12 },
    weight: 26,
    cooldownMonths: 36,
    choices: [
      {
        id: 'c_leap_branch',
        text: 'ดีดตัวคว้ากิ่งไม้ใหญ่อีกฝั่งด้วยความว่องไว',
        difficulty: 30,
        primaryStat: 'agi',
        shortTermPreview: 'ฝึกปฏิกิริยาตอบสนองกลางอากาศ',
        longTermPreview: 'เพิ่มความคล่องตัว',
        successOutcome: {
          statChanges: { agi: 3, sense: 2, mood: 5 },
          narrativeText: 'คุณเหวี่ยงตัวจับกิ่งไม้ที่แข็งแรงได้อย่างแม่นยำและไต่ลงมาพร้อมผลไม้เต็มกระเป๋า'
        },
        failureOutcome: {
          statChanges: { hp: -12, mood: -4 },
          narrativeText: 'คุณคว้าพลาดและตกลงมากระแทกพุ่มไม้ด้านล่างจนเคล็ดขัดยอกไปหลายวัน'
        }
      },
      {
        id: 'c_slide_trunk',
        text: 'รีบกอดลำต้นหลักแล้วค่อยๆ ไถลตัวลงมา',
        difficulty: 15,
        primaryStat: 'vit',
        shortTermPreview: 'ถลอกเล็กน้อยแต่ปลอดภัย',
        longTermPreview: 'เพิ่มความระมัดระวัง',
        successOutcome: {
          statChanges: { vit: 2, hp: -2 },
          narrativeText: 'ฝ่ามือของคุณถลอกกับเปลือกไม้เล็กน้อย แต่ก็ลงถึงพื้นดินได้อย่างปลอดภัย'
        }
      }
    ]
  },
  {
    id: 'com_teen_part_time_craft',
    title: 'งานผู้ช่วยช่างฝีมือในเมือง',
    world: 'common',
    category: 'training',
    descriptionTemplate: 'ร้านช่างฝีมือประจำเมือง {cityName} เปิดรับผู้ช่วยชั่วคราว {playerName} จึงมีโอกาสได้เข้าไปเรียนรู้ทักษะงานช่างและค้าขาย',
    requirements: { minAgeYears: 13, maxAgeYears: 19 },
    weight: 26,
    cooldownMonths: 36,
    choices: [
      {
        id: 'c_forge_heavy_work',
        text: 'รับหน้าที่ตีขึ้นรูปโลหะและยกวัตถุดิบหนัก',
        difficulty: 25,
        primaryStat: 'str',
        shortTermPreview: 'ได้ค่าแรงและกล้ามเนื้อแข็งแรงขึ้น',
        longTermPreview: 'พื้นฐานร่างกายแกร่งขึ้น',
        successOutcome: {
          statChanges: { str: 3, vit: 2, money: 55 },
          narrativeText: 'หยาดเหงื่อหน้าเตาหลอมเปลี่ยนเป็นมัดกล้ามเนื้อที่แข็งแกร่งและถุงเงินค่าแรงที่คุ้มค่า'
        }
      },
      {
        id: 'c_manage_shop_front',
        text: 'รับหน้าที่จัดหน้าร้านและต้อนรับลูกค้า',
        difficulty: 20,
        primaryStat: 'int',
        shortTermPreview: 'ได้ค่าแรงและฝึกทักษะการเจรจาค้าขาย',
        longTermPreview: 'เข้าใจจิตวิทยาผู้ซื้อ',
        successOutcome: {
          statChanges: { int: 2, fame: 3, money: 65 },
          grantSkillId: 'skill_finance',
          grantSkillExp: 25,
          narrativeText: 'การพูดจาฉะฉานของคุณช่วยให้ยอดขายของร้านเพิ่มขึ้นจนนายช่างมอบโบนัสพิเศษให้'
        }
      }
    ]
  },
  {
    id: 'com_lost_wallet_found',
    title: 'กระเป๋าเงินปริศนาตกอยู่ริมถนน',
    world: 'common',
    category: 'random_life',
    descriptionTemplate: 'ขณะเดินผ่านจัตุรัสเมือง {cityName} {playerName} พบกระเป๋าหนังชั้นดีตกอยู่ ภายในมีเงินสด 120 เหรียญและตราสัญลักษณ์ประจำตัวเจ้าของ',
    requirements: { minAgeYears: 10 },
    weight: 22,
    cooldownMonths: 60,
    choices: [
      {
        id: 'c_return_wallet_owner',
        text: 'นำกระเป๋าไปส่งคืนเจ้าของตามตราสัญลักษณ์',
        difficulty: 0,
        shortTermPreview: 'ได้สินน้ำใจและชื่อเสียงความซื่อสัตย์',
        longTermPreview: 'เพิ่มค่าโชคชะตาและเกียรติยศ',
        successOutcome: {
          statChanges: { money: 50, fame: 7, luck: 3, mood: 8, stress: 2 },
          narrativeText: 'แม้จะเสียเวลาเดินตามหาเจ้าของกระเป๋าอยู่นาน แต่เขาก็ชื่นชมในความซื่อสัตย์ของคุณอย่างมากและมอบเงินรางวัลตอบแทนให้'
        }
      },
      {
        id: 'c_keep_wallet_secretly',
        text: 'เก็บเงิน 120 เหรียญเข้ากระเป๋าตัวเองเงียบๆ',
        difficulty: 0,
        shortTermPreview: 'ได้เงิน 120 เหรียญทันที',
        longTermPreview: 'รู้สึกตะขิดตะขวงใจและลดโชคชะตาเล็กน้อย',
        successOutcome: {
          statChanges: { money: 120, luck: -3, mood: -2 },
          narrativeText: 'คุณได้เงินมาใช้จ่ายฟรีๆ แต่ลึกๆ ในใจก็ยังกังวลว่าจะมีคนเห็นเหตุการณ์หรือไม่'
        }
      }
    ]
  },
  {
    id: 'com_night_thief_intruder',
    title: 'โจรย่องเบาบุกบ้านยามวิกาล',
    world: 'common',
    category: 'random_life',
    descriptionTemplate: 'กลางดึกสงัดใน {cityName} {playerName} สะดุ้งตื่นขึ้นเพราะได้ยินเสียงฝีเท้าคนแปลกหน้ากำลังงัดแงะเข้ามาในที่พักของคุณ',
    requirements: { minAgeYears: 16 },
    weight: 20,
    cooldownMonths: 60,
    choices: [
      {
        id: 'c_ambush_thief',
        text: 'ซุ่มโจมตีในความมืดเพื่อรวบตัวโจรคาหนังคาเขา',
        difficulty: 40,
        primaryStat: 'agi',
        secondaryStat: 'sense',
        shortTermPreview: 'ปกป้องทรัพย์สินและรับเงินนำจับ',
        longTermPreview: 'เพิ่มความมั่นใจในฝีมือป้องกันตัว',
        successOutcome: {
          statChanges: { money: 80, fame: 5, sense: 2, mood: 6 },
          narrativeText: 'คุณล็อกแขนโจรย่องเบาไว้ได้ก่อนที่มันจะทันชักอาวุธ และส่งตัวให้ทางการรับเงินนำจับไป'
        },
        failureOutcome: {
          statChanges: { hp: -14, money: -60, stress: 8 },
          narrativeText: 'โจรปามีดสั้นสกัดแล้วคว้าถุงเงินของคุณกระโดดหนีออกทางหน้าต่างไปได้'
        }
      },
      {
        id: 'c_shout_scare_thief',
        text: 'ตะโกนปลุกคนในบ้านและเคาะอาวุธให้เกิดเสียงดังไล่โจร',
        difficulty: 15,
        primaryStat: 'vit',
        shortTermPreview: 'โจรตกใจหนีไปโดยไม่ต้องปะทะเสี่ยงคมมีด',
        longTermPreview: 'ทรัพย์สินส่วนใหญ่ปลอดภัย',
        successOutcome: {
          statChanges: { mood: 2, stress: 2 },
          narrativeText: 'เสียงกัมปนาทของคุณทำให้โจรย่องเบาตกใจสุดขีดและรีบเผ่นหนีไปมือเปล่า'
        }
      }
    ]
  },
  {
    id: 'com_culinary_feast',
    title: 'เทศกาลอาหารเลิศรสแห่งฤดูกาล',
    world: 'common',
    category: 'random_life',
    descriptionTemplate: 'ถนนสายหลักของ {cityName} เต็มไปด้วยซุ้มอาหารพิเศษประจำฤดูเก็บเกี่ยว กลิ่นหอมของเนื้อย่างและเครื่องเทศลอยอบอวล',
    requirements: { minAgeYears: 12 },
    weight: 24,
    cooldownMonths: 36,
    choices: [
      {
        id: 'c_feast_with_friends',
        text: 'ชวนครอบครัวและเพื่อนฝูงไปอิ่มหนำสำราญเต็มที่ (จ่าย 40)',
        requirements: { minMoney: 40 },
        difficulty: 0,
        shortTermPreview: 'เสีย 40 เหรียญ ฟื้นฟูสุขภาพและอารมณ์อย่างดี',
        longTermPreview: 'กระชับความสัมพันธ์กับคนรอบข้าง',
        successOutcome: {
          statChanges: { money: -40, hp: 10, mood: 14, stress: -10 },
          npcEffects: { role: 'friend', affectionDelta: 10 },
          narrativeText: 'เสียงหัวเราะและอาหารมื้อพิเศษช่วยเติมเต็มพลังกายและพลังใจให้ทุกคนอย่างยอดเยี่ยม'
        }
      },
      {
        id: 'c_eating_contest',
        text: 'ลงแข่งกินจุชิงรางวัลประจำงานเทศกาล',
        difficulty: 35,
        primaryStat: 'vit',
        shortTermPreview: 'กินฟรีแถมลุ้นเงินรางวัล 90 เหรียญ',
        longTermPreview: 'ทดสอบความอึดของกระเพาะ',
        successOutcome: {
          statChanges: { money: 90, vit: 2, mood: 10 },
          narrativeText: 'คุณกวาดจานอาหารเรียบเป็นอันดับหนึ่ง คว้าเงินรางวัลและเสียงเชียร์ลั่นงาน!'
        },
        failureOutcome: {
          statChanges: { hp: -6, mood: -2 },
          narrativeText: 'คุณจุกจนต้องยอมแพ้กลางคันและต้องเดินกุมท้องกลับบ้าน'
        }
      }
    ]
  },
  {
    id: 'com_chess_strategy_club',
    title: 'ศึกกระดานหมากกลในสโมสรปัญญาชน',
    world: 'common',
    category: 'training',
    descriptionTemplate: 'นักวางแผนอาวุโสใน {cityName} ตั้งกระดานหมากกลท้าผู้สัญจรไปมาให้ลองแก้โจทย์ค่ายกลที่ยังไม่เคยมีใครแก้ได้ในรอบปี',
    requirements: { minAgeYears: 14 },
    weight: 22,
    cooldownMonths: 42,
    choices: [
      {
        id: 'c_solve_endgame',
        text: 'นั่งลงวิเคราะห์และเดินหมากแก้ค่ายกล',
        difficulty: 45,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'ฝึกสมองและชิงเงินเดิมพัน 100 เหรียญ',
        longTermPreview: 'ยกระดับการคิดเชิงกลยุทธ์',
        successOutcome: {
          statChanges: { int: 4, sense: 2, money: 100, fame: 5 },
          grantSkillId: 'skill_scholarship',
          grantSkillExp: 30,
          narrativeText: 'การสละหมากตัวสำคัญเพื่อรุกฆาตในตาที่เจ็ดทำให้ผู้อาวุโสถึงกับลุกขึ้นปรบมือให้เกียรติ!'
        },
        failureOutcome: {
          statChanges: { int: 1, stress: 4 },
          narrativeText: 'คุณเดินหมากติดกับดักในตาสุดท้าย แต่ก็ได้เรียนรู้วิธีคิดที่ลึกซึ้งขึ้น'
        }
      },
      {
        id: 'c_observe_masters',
        text: 'ยืนดูผู้เข้าแข่งขันคนอื่นเดินหมากเพื่อเก็บเกี่ยวแนวคิด',
        difficulty: 0,
        shortTermPreview: 'ได้ความรู้โดยไม่ต้องกดดัน',
        longTermPreview: 'เพิ่มค่าสติปัญญาเล็กน้อย',
        successOutcome: {
          statChanges: { int: 2, fame: -1 },
          narrativeText: 'การมองจากมุมคนดูช่วยให้คุณเห็นภาพรวมของกระดานได้ชัดเจนขึ้น แม้จะไม่ได้ลงสนามแสดงฝีมือ'
        }
      }
    ]
  },
  {
    id: 'com_property_purchase',
    title: 'โอกาสซื้อคฤหาสน์และที่ดินทำเลทอง',
    world: 'common',
    category: 'milestone',
    descriptionTemplate: 'มีผู้ประกาศขายที่ดินและเรือนพักอาศัยขนาดใหญ่ใจกลาง {cityName} ในราคาพิเศษ 600 เหรียญ',
    requirements: { minAgeYears: 22, minStats: { money: 600 }, forbiddenFlags: ['owns_grand_estate'] },
    weight: 30,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_buy_estate',
        text: 'ตัดสินใจซื้อคฤหาสน์เป็นทรัพย์สินมั่นคงของตระกูล (จ่าย 600)',
        requirements: { minMoney: 600 },
        difficulty: 0,
        shortTermPreview: 'จ่าย 600 เหรียญ ชื่อเสียงและความสุขพุ่งสูง',
        longTermPreview: 'ยกระดับสถานะทางสังคมอย่างถาวร',
        successOutcome: {
          statChanges: { money: -600, fame: 18, mood: 20, stress: -12 },
          setFlags: ['owns_grand_estate'],
          narrativeText: 'คฤหาสน์หลังงามกลายเป็นสัญลักษณ์แห่งความสำเร็จที่สั่งสมมาด้วยน้ำพักน้ำแรงของ {playerName}'
        }
      },
      {
        id: 'c_keep_liquid_cash',
        text: 'เก็บเงินสดไว้หมุนเวียนสำหรับยุทธภัณฑ์และการผจญภัย',
        difficulty: 0,
        shortTermPreview: 'รักษาสภาพคล่องทางการเงิน',
        longTermPreview: 'พร้อมใช้จ่ายในยามฉุกเฉิน',
        successOutcome: {
          statChanges: { int: 1, fame: -2 },
          narrativeText: 'คุณเลือกถือครองเงินสดไว้เพื่อความคล่องตัวในการรับมือเหตุการณ์ไม่คาดฝัน แทนการยกระดับหน้าตาในสังคม'
        }
      }
    ]
  },
  {
    id: 'com_public_speech_honor',
    title: 'ได้รับเชิญขึ้นกล่าวปาฐกถาสร้างแรงบันดาลใจ',
    world: 'common',
    category: 'career',
    descriptionTemplate: 'สถาบันเยาวชนแห่ง {cityName} เชิญ {playerName} ในฐานะ {careerName} ผู้ประสบความสำเร็จ ขึ้นกล่าวให้ข้อคิดแก่คนรุ่นใหม่',
    requirements: { minAgeYears: 25, minStats: { fame: 30 } },
    weight: 24,
    cooldownMonths: 48,
    choices: [
      {
        id: 'c_inspire_discipline',
        text: 'เน้นย้ำเรื่องความเพียรพยายามและวินัยที่ไม่ย่อท้อต่อโชคชะตา',
        difficulty: 30,
        primaryStat: 'fame',
        shortTermPreview: 'สร้างแรงบันดาลใจและเพิ่มชื่อเสียง',
        longTermPreview: 'ยกระดับทักษะภาวะผู้นำ',
        successOutcome: {
          statChanges: { fame: 10, mood: 10 },
          grantSkillId: 'skill_diplomacy',
          grantSkillExp: 40,
          narrativeText: 'เรื่องราวชีวิตจริงของคุณปลุกไฟในใจเยาวชนนับร้อยให้ลุกขึ้นมาฝึกฝนตนเอง'
        }
      },
      {
        id: 'c_demonstrate_skill',
        text: 'สาธิตทักษะความสามารถจริงให้เห็นเป็นประจักษ์บนเวที',
        difficulty: 35,
        primaryStat: 'str',
        secondaryStat: 'mana',
        shortTermPreview: 'สร้างความตื่นตาตื่นใจแก่ผู้ชม',
        longTermPreview: 'เกียรติยศเลื่องลือ',
        successOutcome: {
          statChanges: { fame: 12, mood: 12 },
          narrativeText: 'การสาธิตอันทรงพลังและแม่นยำของคุณทำให้ทั้งหอประชุมส่งเสียงปรบมือดังกึกก้องยาวนาน'
        }
      }
    ]
  },
  {
    id: 'com_peaceful_garden_hobby',
    title: 'สวนสมุนไพรและมุมสงบหลังบ้าน',
    world: 'common',
    category: 'random_life',
    descriptionTemplate: 'ในวันว่าง {playerName} เริ่มจัดสวนสมุนไพรและไม้ประดับเล็กๆ เพื่อเป็นพื้นที่พักใจจากความวุ่นวายของโลกภายนอก',
    requirements: { minAgeYears: 20 },
    weight: 20,
    cooldownMonths: 48,
    choices: [
      {
        id: 'c_cultivate_medicinal',
        text: 'คัดเลือกพันธุ์สมุนไพรหายากมาเพาะปลูกอย่างพิถีพิถัน',
        difficulty: 25,
        primaryStat: 'int',
        shortTermPreview: 'ได้สมุนไพรบำรุงสุขภาพและขายได้ราคาดี',
        longTermPreview: 'พัฒนาทักษะการแพทย์และสมุนไพร',
        successOutcome: {
          statChanges: { hp: 8, vit: 2, money: 70, stress: -8 },
          grantSkillId: 'skill_first_aid',
          grantSkillExp: 30,
          narrativeText: 'สมุนไพรในสวนของคุณงอกงามดีเยี่ยม ช่วยบำรุงร่างกายและแบ่งขายสร้างรายได้เสริม'
        }
      },
      {
        id: 'c_relax_under_shade',
        text: 'ใช้เวลาจิบชาและอ่านหนังสือใต้ร่มไม้',
        difficulty: 0,
        shortTermPreview: 'ลดความเครียดและเพิ่มความสุข',
        longTermPreview: 'ฟื้นฟูสมดุลจิตใจ',
        successOutcome: {
          statChanges: { mood: 10, stress: -12, fame: -1 },
          narrativeText: 'สายลมอ่อนและกลิ่นหอมของใบไม้ช่วยให้จิตใจของคุณผ่อนคลายอย่างแท้จริงในวันที่คุณวางมือจากเรื่องวุ่นวายภายนอก'
        }
      }
    ]
  }
];

