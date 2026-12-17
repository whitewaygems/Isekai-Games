import { GameEventDefinition } from '../../types/game';

/**
 * PHASE 2 — DYNAMIC NARRATIVE & MULTI-BRANCHING EVENT CHAINS
 * Contains the 12 Named Multi-Step Event Chains (6 Isekai + 6 Hunter)
 * Each chain has >= 3 main steps, >= 2 branching paths, and >= 2 distinct endings.
 */
export const PHASE2_CHAIN_EVENTS: GameEventDefinition[] = [
  // ============================================================================
  // ISEKAI NAMED CHAIN 1: ทายาทที่ถูกทอดทิ้ง (chain_isekai_forsaken_heir)
  // ============================================================================
  {
    id: 'p2_isekai_heir_1',
    title: 'ทายาทที่ถูกทอดทิ้ง: ตราประจำตระกูลที่แตกหัก',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_forsaken_heir',
    chainStep: 1,
    priority: 85,
    descriptionTemplate:
      'ในวัย {playerAge} {playerName} ค้นพบจี้ตราประจำตระกูลโบราณที่ซ่อนอยู่ในหีบเก่า พร้อมจดหมายที่เปิดเผยว่าสายเลือดของคุณเคยถูกใส่ร้ายและถูกขับไล่ออกจากตระกูลขุนนางใหญ่แห่ง {kingdomName}',
    descriptionVariants: [
      {
        condition: { requiredTraitIds: ['trait_noble_aura'] },
        text: 'ด้วยกลิ่นอายชนชั้นสูงที่ติดตัวมาแต่กำเนิด {playerName} สัมผัสได้ทันทีว่าจี้ตราประจำตระกูลโบราณในหีบเก่าคือหลักฐานว่าสายเลือดของคุณถูกช่วงชิงตำแหน่งขุนนางแห่ง {kingdomName} ไปอย่างไม่เป็นธรรม!'
      }
    ],
    requirements: { minAgeYears: 14, maxAgeYears: 25 },
    weight: 55,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_heir1_vengeance_path',
        text: 'เก็บตราประทับไว้และสาบานจะทวงคืนเกียรติยศของสายเลือดด้วยพลัง',
        difficulty: 35,
        primaryStat: 'str',
        secondaryStat: 'vit',
        shortTermPreview: 'ปลุกไฟแค้นและความมุ่งมั่น (+STR, +VIT)',
        longTermPreview: 'เข้าสู่เส้นทางทวงคืนตระกูล (Path A)',
        successOutcome: {
          statChanges: { str: 4, vit: 4, mood: 5 },
          setFlags: ['heir_path_reclaim'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'ตัวแทนจากตระกูลสายหลักเริ่มระแคะระคายการมีอยู่ของคุณ',
            forcedEventId: 'p2_isekai_heir_2'
          },
          narrativeText: 'คุณกำจี้ตราประจำตระกูลแน่น ดวงตาฉายแววเด็ดเดี่ยวที่จะทวงคืนทุกสิ่งที่เคยเป็นของครอบครัว'
        }
      },
      {
        id: 'c_heir1_independent_path',
        text: 'ค้นคว้าเอกสารลับเพื่อใช้ข้อกฎหมายและเครือข่ายการค้ากดดันตระกูลสายหลัก',
        difficulty: 35,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'วิเคราะห์หลักฐานทางประวัติศาสตร์ (+INT, +SENSE)',
        longTermPreview: 'เข้าสู่เส้นทางหักเหลี่ยมการเมืองและสร้างตระกูลใหม่ (Path B)',
        successOutcome: {
          statChanges: { int: 5, sense: 4, money: 120 },
          setFlags: ['heir_path_independent'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'หลักฐานการทุจริตของตระกูลสายหลักเริ่มปรากฏชัด',
            forcedEventId: 'p2_isekai_heir_2'
          },
          narrativeText: 'คุณรวบรวมเอกสารบัญชีลับและตราประทับโบราณ เตรียมใช้ปัญญาโค่นล้มผู้ที่เคยทรยศสายเลือดของคุณ'
        }
      }
    ]
  },
  {
    id: 'p2_isekai_heir_2',
    title: 'ทายาทที่ถูกทอดทิ้ง: การเผชิญหน้ากับผู้สืบทอดสายหลัก',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_forsaken_heir',
    chainStep: 2,
    priority: 90,
    descriptionTemplate:
      'ขุนนางผู้หยิ่งยโสจากตระกูลสายหลักส่งคนมาดักพบ {playerName} ในเมือง {locationName} พร้อมยื่นคำขาดให้คุณส่งมอบตราประจำตระกูลคืน มิฉะนั้นจะต้องถูกกำจัด!',
    requirements: { minAgeYears: 16, prerequisiteEvents: ['p2_isekai_heir_1'] },
    weight: 90,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_heir2_duel_enforcers',
        text: 'ชักอาวุธ {itemName} เข้าประลองสยบยอดฝีมือของตระกูลสายหลักต่อหน้าฝูงชน',
        difficulty: 52,
        primaryStat: 'str',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'ต่อสู้แตกหักกลางเมืองหลวง',
        longTermPreview: 'มุ่งสู่ฉากจบ: ผู้นำตระกูลคนใหม่ด้วยคมดาบ',
        successOutcome: {
          statChanges: { str: 5, fame: 15, mood: 10 },
          setFlags: ['heir_defeated_main_branch'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'สภาขุนนางเรียกประชุมตัดสินสิทธิ์ผู้ครองตระกูล',
            forcedEventId: 'p2_isekai_heir_3'
          },
          narrativeText: 'คุณใช้ {itemName} ฟาดฟันจนองครักษ์ตระกูลสายหลักพ่ายแพ้หมดรูป ผู้คนใน {locationName} ต่างโจษจันถึงทายาทที่แท้จริง!'
        },
        failureOutcome: {
          statChanges: { hp: -22, vit: 3, fame: 6 },
          setFlags: ['heir_defeated_main_branch'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'การตัดสินชี้ขาดของสภาขุนนาง',
            forcedEventId: 'p2_isekai_heir_3'
          },
          narrativeText: 'แม้จะได้รับบาดแผลจากคมดาบศัตรู แต่คุณก็ยืนหยัดไม่ยอมจำนนจนฝ่ายตรงข้ามต้องล่าถอยไปเอง'
        }
      },
      {
        id: 'c_heir2_expose_corruption',
        text: 'เปิดเผยหลักฐานการยักยอกภาษีหลวงของตระกูลสายหลักต่อผู้ตรวจการแผ่นดิน',
        difficulty: 48,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'ใช้กฎหมายราชสำนักเล่นงานศัตรู',
        longTermPreview: 'มุ่งสู่ฉากจบ: ก่อตั้งตระกูลขุนนางอิสระผู้มั่งคั่ง',
        successOutcome: {
          statChanges: { int: 5, fame: 14, money: 350 },
          setFlags: ['heir_exposed_main_branch'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'ราชสำนักประกาศคำพิพากษาคดีตระกูลขุนนาง',
            forcedEventId: 'p2_isekai_heir_3'
          },
          narrativeText: 'หลักฐานของคุณรัดกุมจนผู้ตรวจการหลวงสั่งอายัดทรัพย์สินของตระกูลสายหลักทันที!'
        }
      }
    ]
  },
  {
    id: 'p2_isekai_heir_3',
    title: 'ทายาทที่ถูกทอดทิ้ง: คำพิพากษาแห่งสายเลือด',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_forsaken_heir',
    chainStep: 3,
    priority: 95,
    descriptionTemplate:
      'สภาขุนนางแห่ง {kingdomName} เปิดประชุมชี้ชะตาตระกูลเก่าแก่ {playerName} ยืนอยู่กลางโถงสภาเพื่อเลือกบทสรุปของมรดกสายเลือดที่รอคอยมานาน',
    requirements: { minAgeYears: 18, prerequisiteEvents: ['p2_isekai_heir_2'] },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_heir3_ending_reclaim',
        text: '[ฉากจบ A] ขึ้นดำรงตำแหน่งประมุขตระกูลสายหลักและยึดคฤหาสน์บรรพชนคืน',
        requirements: { requiredFlags: ['heir_defeated_main_branch'] },
        difficulty: 0,
        shortTermPreview: 'ได้รับมรดก 1,000 เหรียญ และชื่อเสียงขุนนางชั้นสูง',
        longTermPreview: 'จบสายเนื้อเรื่องทายาทที่ถูกทอดทิ้งอย่างยิ่งใหญ่',
        successOutcome: {
          statChanges: { money: 1000, fame: 25, str: 4, mood: 20, stress: 8 },
          setFlags: ['ending_heir_reclaimed_throne'],
          narrativeText: 'ธงประจำตระกูลถูกชักขึ้นเหนือคฤหาสน์อีกครั้ง บัดนี้ {playerName} คือประมุขผู้กอบกู้เกียรติยศของสายเลือดพร้อมแบกรับภาระตระกูลใหญ่!'
        }
      },
      {
        id: 'c_heir3_ending_new_dynasty',
        text: '[ฉากจบ B] ปฏิเสธชื่อตระกูลเก่าและรับพระราชทานนามตระกูลใหม่ที่เป็นอิสระ',
        difficulty: 0,
        shortTermPreview: 'ได้รับทุนพระราชทาน 850 เหรียญ และค่า INT/LUCK เพิ่มขึ้น',
        longTermPreview: 'จบสายเนื้อเรื่องด้วยการเป็นผู้ก่อตั้งตระกูลใหม่แห่งเอลโดรา',
        successOutcome: {
          statChanges: { money: 850, int: 6, luck: 8, fame: 20, mood: 20, stress: 6 },
          setFlags: ['ending_heir_new_dynasty'],
          narrativeText: 'คุณโยนตราประทับเก่าทิ้งต่อหน้าสภาขุนนาง และเริ่มต้นตำนานบทใหม่ในฐานะผู้ก่อตั้งตระกูลอิสระที่รุ่งเรืองกว่าเดิม!'
        }
      }
    ]
  },

  // ============================================================================
  // ISEKAI NAMED CHAIN 2: ความลับของตระกูลเวท (chain_isekai_magic_clan_secret)
  // ============================================================================
  {
    id: 'p2_isekai_magic_clan_1',
    title: 'ความลับของตระกูลเวท: ห้องสมุดใต้ดินที่ถูกปิดตาย',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_magic_clan_secret',
    chainStep: 1,
    priority: 82,
    descriptionTemplate:
      'ขณะค้นคว้าเวทมนตร์ใน {locationName} {playerName} บังเอิญพบรอยแยกเวทมนตร์ที่นำไปสู่ห้องนิรภัยลับของตระกูลจอมเวทโบราณ ซึ่งบันทึกความจริงว่าพลังเวทของพวกเขาแลกมาด้วยการสูบมานาจากชีพจรแผ่นดิน',
    requirements: { minAgeYears: 15, minStats: { mana: 18 } },
    weight: 50,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_mclan1_study_forbidden',
        text: 'คัดลอกสมการเวทสูบชีพจรธรณีมาดัดแปลงเป็นวิชาเฉพาะตัว',
        difficulty: 45,
        primaryStat: 'mana',
        secondaryStat: 'int',
        shortTermPreview: 'เพิ่มพูนพลังเวทอย่างรวดเร็ว (+MANA, +INT)',
        longTermPreview: 'เข้าสู่เส้นทางผู้ครอบครองศาสตร์เร้นลับ (Path A)',
        successOutcome: {
          statChanges: { mana: 9, int: 6, stress: 5 },
          setFlags: ['magic_clan_learned_secret'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'ผู้พิทักษ์ตระกูลเวทตรวจพบคลื่นมานาโบราณจากตัวคุณ',
            forcedEventId: 'p2_isekai_magic_clan_2'
          },
          narrativeText: 'คุณถอดรหัสอักขระโบราณจนเข้าใจหลักการดึงมานาจากธรรมชาติโดยตรง พลังเวทในกายพุ่งทะยานขึ้น!'
        }
      },
      {
        id: 'c_mclan1_investigate_seal',
        text: 'ตรวจสอบผลกระทบต่อชีพจรแผ่นดินและหาทางซ่อมแซมวงเวท',
        difficulty: 40,
        primaryStat: 'sense',
        secondaryStat: 'int',
        shortTermPreview: 'เข้าใจโครงสร้างวงเวทโบราณ (+SENSE, +MANA)',
        longTermPreview: 'เข้าสู่เส้นทางผู้พิทักษ์สมดุลเวทมนตร์ (Path B)',
        successOutcome: {
          statChanges: { sense: 6, mana: 6, fame: 5 },
          setFlags: ['magic_clan_protector_path'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'รอยรั่วของชีพจรเวทใต้เมืองเริ่มปะทุขึ้น',
            forcedEventId: 'p2_isekai_magic_clan_2'
          },
          narrativeText: 'คุณพบว่าผนึกใต้ดินกำลังเสื่อมสภาพและวางแผนแก้ไขก่อนที่เมือง {locationName} จะได้รับอันตราย'
        }
      }
    ]
  },
  {
    id: 'p2_isekai_magic_clan_2',
    title: 'ความลับของตระกูลเวท: การปะทุของชีพจรมานาใต้พิภพ',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_magic_clan_secret',
    chainStep: 2,
    priority: 88,
    descriptionTemplate:
      'วงเวทโบราณใต้เมือง {locationName} เกิดการคลุ้มคลั่ง ผู้อาวุโสตระกูลเวทพยายามปกปิดความผิดพลาดและส่งจอมเวทคุมกฎมาขัดขวาง {playerName}!',
    requirements: { minAgeYears: 17, prerequisiteEvents: ['p2_isekai_magic_clan_1'] },
    weight: 88,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_mclan2_absorb_core',
        text: 'ดูดซับแก่นมานาที่คลุ้มคลั่งเข้าสู่วงจรเวทของตนเองโดยตรง',
        difficulty: 58,
        primaryStat: 'mana',
        secondaryStat: 'vit',
        shortTermPreview: 'เสี่ยงธาตุไฟเข้าแทรก แต่ได้พลังเวทมหาศาล',
        longTermPreview: 'มุ่งสู่ฉากจบ: จอมเวทผู้กลืนกินชีพจรดารา',
        successOutcome: {
          statChanges: { mana: 12, int: 6, fame: 10 },
          setFlags: ['magic_clan_core_absorbed'],
          grantSkillId: 'skill_elemental_magic',
          grantSkillExp: 70,
          scheduleConsequence: {
            delayMonths: 24,
            description: 'การตัดสินตำแหน่งจอมเวทสูงสุดแห่งตระกูลเวท',
            forcedEventId: 'p2_isekai_magic_clan_3'
          },
          narrativeText: 'คุณควบแน่นกระแสมานาที่บ้าคลั่งให้สยบอยู่ใต้อาณัติ จนจอมเวทคุมกฎต้องคุกเข่าด้วยความยำเกรง!'
        },
        failureOutcome: {
          statChanges: { hp: -25, mana: 6 },
          setFlags: ['magic_clan_core_absorbed'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'การเผชิญหน้าครั้งสุดท้ายกับสภาตระกูลเวท',
            forcedEventId: 'p2_isekai_magic_clan_3'
          },
          narrativeText: 'กระแสมานาระเบิดสะท้อนกลับจนคุณบาดเจ็บ แต่แก่นเวทส่วนใหญ่ก็หลอมรวมเข้ากับร่างของคุณแล้ว'
        }
      },
      {
        id: 'c_mclan2_reconstruct_array',
        text: 'เขียนอักขระรูนบทใหม่เพื่อคืนพลังงานกลับสู่ผืนแผ่นดิน',
        difficulty: 52,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'หยุดยั้งภัยพิบัติเวทมนตร์และได้รับความศรัทธา',
        longTermPreview: 'มุ่งสู่ฉากจบ: มหาปราชญ์ผู้ปฏิรูปศาสตร์เวท',
        successOutcome: {
          statChanges: { int: 8, sense: 6, fame: 16 },
          setFlags: ['magic_clan_array_restored'],
          grantSkillId: 'skill_ancient_runes',
          grantSkillExp: 70,
          worldChanges: { stability: 6, publicSafety: 8 },
          scheduleConsequence: {
            delayMonths: 24,
            description: 'หอคอยศิลาดาราเชิญคุณขึ้นรับตำแหน่งผู้นำการปฏิรูป',
            forcedEventId: 'p2_isekai_magic_clan_3'
          },
          narrativeText: 'วงเวทสีครามของคุณส่องสว่างสยบแรงสั่นสะเทือนใต้พิภพ ช่วยชีวิตผู้คนใน {locationName} ไว้ได้นับหมื่น!'
        }
      }
    ]
  },
  {
    id: 'p2_isekai_magic_clan_3',
    title: 'ความลับของตระกูลเวท: รุ่งอรุณแห่งศาสตร์เวทบทใหม่',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_magic_clan_secret',
    chainStep: 3,
    priority: 94,
    descriptionTemplate:
      'หลังวิกฤตชีพจรเวทสิ้นสุดลง สภาจอมเวทแห่ง {kingdomName} ต้องยอมรับในอำนาจและภูมิปัญญาของ {playerName} คุณสามารถกำหนดอนาคตของตระกูลเวทได้ด้วยตัวเอง',
    requirements: { minAgeYears: 19, prerequisiteEvents: ['p2_isekai_magic_clan_2'] },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_mclan3_ending_overlord',
        text: '[ฉากจบ A] ผนวกตระกูลเวทไว้ใต้อำนาจและครองคัมภีร์ต้นกำเนิดแต่เพียงผู้เดียว',
        difficulty: 0,
        shortTermPreview: 'ได้รับคทาเวทระดับ A และ MANA +15',
        longTermPreview: 'จบสายเนื้อเรื่องในฐานะจ้าวแห่งเวทเร้นลับ',
        successOutcome: {
          statChanges: { mana: 15, int: 8, fame: 18, money: 700, stress: 7 },
          setFlags: ['ending_magic_clan_overlord'],
          grantEquipment: {
            id: 'eq_leyline_scepter',
            name: 'คทาชีพจรดาราบรรพกาล',
            description: 'ศัสตราเวทสูงสุดของตระกูลเวทที่ดึงพลังมานาจากผืนพิภพ',
            slot: 'weapon',
            rank: 'A',
            powerBonus: 105,
            statBonuses: { mana: 18, int: 12 },
            value: 3900
          },
          worldChanges: { stability: -4 },
          narrativeText: 'ไม่มีจอมเวทคนใดกล้าทัดทานอำนาจของ {playerName} คุณก้าวขึ้นเป็นผู้ถือครองความลับสูงสุดแห่งวงการเวทมนตร์!'
        }
      },
      {
        id: 'c_mclan3_ending_reformer',
        text: '[ฉากจบ B] เปิดเผยความรู้เวทสู่สาธารณะและก่อตั้งสถาบันวิจัยเวทสมัยใหม่',
        difficulty: 0,
        shortTermPreview: 'ได้รับชื่อเสียงสูงสุด (+28 FAME) เงินสนับสนุน 900 เหรียญ และบ้านเมืองมั่นคง',
        longTermPreview: 'จบสายเนื้อเรื่องในฐานะมหาปราชญ์ผู้เปลี่ยนยุคสมัย',
        successOutcome: {
          statChanges: { int: 10, sense: 8, fame: 28, money: 900, mood: 20, stress: 8 },
          setFlags: ['ending_magic_clan_reformer'],
          worldChanges: { economy: 10, stability: 10 },
          narrativeText: 'การตัดสินใจของ {playerName} ได้ทำลายการผูกขาดเวทมนตร์ที่มีมาหลายร้อยปี เปิดยุคทองแห่งวิทยาการเวทให้ {kingdomName}!'
        }
      }
    ]
  },

  // ============================================================================
  // ISEKAI NAMED CHAIN 3: สงครามชายแดน (chain_isekai_border_war)
  // ============================================================================
  {
    id: 'p2_isekai_war_1',
    title: 'สงครามชายแดน: เปลวไฟแห่งป้อมปราการทิศอุดร',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_border_war',
    chainStep: 1,
    priority: 84,
    descriptionTemplate:
      'กองทัพจักรวรรดิเพื่อนบ้านและฝูงอสูรสงครามเคลื่อนพลประชิดชายแดน {kingdomName} คำสั่งระดมพลฉุกเฉินมาถึงเมือง {locationName} และ {playerName} ต้องเลือกบทบาทในศึกใหญ่ครั้งนี้',
    requirements: { minAgeYears: 16 },
    weight: 52,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_war1_vanguard',
        text: 'อาสาเข้าร่วมทัพหน้าเข้าประจำการ ณ ป้อมปราการเหล็กแนวหน้า',
        difficulty: 42,
        primaryStat: 'str',
        secondaryStat: 'vit',
        combatCheck: true,
        shortTermPreview: 'ปะทะทัพลาดตระเวนข้าศึก (+STR, +FAME)',
        longTermPreview: 'เข้าสู่เส้นทางวีรบุรุษสมรภูมิแนวหน้า (Path A)',
        successOutcome: {
          statChanges: { str: 5, vit: 5, fame: 10, money: 200 },
          setFlags: ['border_war_vanguard'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'ทัพหลวงข้าศึกเปิดฉากบุกใหญ่ที่ช่องเขาพยัคฆ์',
            forcedEventId: 'p2_isekai_war_2'
          },
          narrativeText: 'คุณนำหน่วยย่อยต้านทานการบุกระลอกแรกของข้าศึกไว้ได้ สร้างขวัญกำลังใจให้ทหารทั้งป้อมปราการ!'
        },
        failureOutcome: {
          statChanges: { hp: -20, vit: 3, fame: 5 },
          setFlags: ['border_war_vanguard'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'ศึกตัดสินที่ช่องเขาพยัคฆ์กำลังจะเริ่มขึ้น',
            forcedEventId: 'p2_isekai_war_2'
          },
          narrativeText: 'การปะทะดุเดือดทำให้คุณได้รับบาดเจ็บ แต่แนวป้องกันของป้อมปราการยังคงยืนหยัดอยู่ได้'
        }
      },
      {
        id: 'c_war1_tactician',
        text: 'เสนอแผนลอบตัดเส้นทางเสบียงและวางค่ายกลเวทสกัดทัพข้าศึก',
        difficulty: 42,
        primaryStat: 'int',
        secondaryStat: 'agi',
        shortTermPreview: 'ใช้กลยุทธ์ตัดกำลังข้าศึก (+INT, +AGI)',
        longTermPreview: 'เข้าสู่เส้นทางเสนาธิการสงคราม (Path B)',
        successOutcome: {
          statChanges: { int: 6, agi: 4, fame: 10, money: 220 },
          setFlags: ['border_war_strategist'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'แม่ทัพข้าศึกทุ่มกำลังครั้งสุดท้ายเพื่อฝ่าวงล้อม',
            forcedEventId: 'p2_isekai_war_2'
          },
          narrativeText: 'หน่วยจู่โจมพิเศษภายใต้แผนของคุณเผาทำลายคลังเสบียงข้าศึกจนกองทัพศัตรูต้องชะงักการเดินทัพ!'
        }
      }
    ]
  },
  {
    id: 'p2_isekai_war_2',
    title: 'สงครามชายแดน: สมรภูมิช่องเขาพยัคฆ์เปื้อนเลือด',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_border_war',
    chainStep: 2,
    priority: 89,
    descriptionTemplate:
      'แม่ทัพเกราะทมิฬของฝ่ายข้าศึกนำกองทัพหลักบุกทะลวงช่องเขาพยัคฆ์ หากแนวรับนี้แตก เมือง {locationName} จะตกอยู่ในอันตรายทันที!',
    requirements: { minAgeYears: 18, prerequisiteEvents: ['p2_isekai_war_1'] },
    weight: 90,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_war2_slay_general',
        text: 'ควบม้าฝ่าแนวรบเข้าดวลเดี่ยวตัดศีรษะแม่ทัพข้าศึกกลางสมรภูมิ',
        difficulty: 60,
        primaryStat: 'str',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'ศึกดวลเดี่ยวเดิมพันด้วยชีวิต',
        longTermPreview: 'มุ่งสู่ฉากจบ: จอมทัพไร้พ่ายแห่งเอลโดรา',
        successOutcome: {
          statChanges: { str: 7, vit: 6, fame: 20, money: 500 },
          setFlags: ['border_war_general_slain'],
          worldChanges: { warTension: -12, stability: 8 },
          scheduleConsequence: {
            delayMonths: 18,
            description: 'การเจรจาสงบศึกและพิธีปูนบำเหน็จแม่ทัพชายแดน',
            forcedEventId: 'p2_isekai_war_3'
          },
          narrativeText: 'คมอาวุธ {itemName} ของคุณฟาดฟันธงแม่ทัพข้าศึกหักสะบั้น กองทัพศัตรูเสียขวัญและแตกพ่ายไม่เป็นขบวน!'
        },
        failureOutcome: {
          statChanges: { hp: -30, str: 3, fame: 10 },
          setFlags: ['border_war_general_slain'],
          scheduleConsequence: {
            delayMonths: 18,
            description: 'การประชุมลงนามสนธิสัญญาชายแดน',
            forcedEventId: 'p2_isekai_war_3'
          },
          narrativeText: 'คุณแลกเพลงดาบกับแม่ทัพข้าศึกจนบาดเจ็บหนักทั้งคู่ บีบให้กองทัพข้าศึกต้องสั่งถอนกำลังกลับไป'
        }
      },
      {
        id: 'c_war2_grand_trap',
        text: 'จุดชนวนค่ายกลถล่มหุบเขาปิดล้อมกองทัพข้าศึกให้ยอมจำนนโดยไม่เสียเลือดเนื้อ',
        difficulty: 56,
        primaryStat: 'int',
        secondaryStat: 'mana',
        shortTermPreview: 'จับเชลยศึกนับพันและยึดยุทโธปกรณ์',
        longTermPreview: 'มุ่งสู่ฉากจบ: มหาเสนาบดีผู้สร้างสันติภาพ',
        successOutcome: {
          statChanges: { int: 8, mana: 5, fame: 18, money: 600 },
          setFlags: ['border_war_bloodless_victory'],
          worldChanges: { warTension: -15, economy: 8 },
          scheduleConsequence: {
            delayMonths: 18,
            description: 'พิธีลงนามสนธิสัญญาสันติภาพชายแดน',
            forcedEventId: 'p2_isekai_war_3'
          },
          narrativeText: 'หินผาถล่มปิดทางหนีตามแผนการคำนวณอันแม่นยำ กองทัพข้าศึกต้องวางอาวุธยอมจำนนต่อ {playerName}!'
        }
      }
    ]
  },
  {
    id: 'p2_isekai_war_3',
    title: 'สงครามชายแดน: สนธิสัญญาและเกียรติยศแห่งผู้พิทักษ์',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_border_war',
    chainStep: 3,
    priority: 95,
    descriptionTemplate:
      'สงครามชายแดนสิ้นสุดลงด้วยชัยชนะของ {kingdomName} ราชสำนักจัดพิธีฉลองชัยและให้ {playerName} เลือกรางวัลเกียรติยศสูงสุดจากผลงานในสมรภูมิ',
    requirements: { minAgeYears: 19, prerequisiteEvents: ['p2_isekai_war_2'] },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_war3_ending_warlord',
        text: '[ฉากจบ A] รับตำแหน่งผู้บัญชาการป้อมปราการชายแดนและชุดเกราะแม่ทัพ',
        difficulty: 0,
        shortTermPreview: 'ได้รับเกราะระดับ A พลังป้องกันสูง และ FAME +22',
        longTermPreview: 'จบสายเนื้อเรื่องสงครามชายแดนในฐานะแม่ทัพผู้เกรียงไกร',
        successOutcome: {
          statChanges: { str: 6, vit: 8, fame: 22, money: 800, mood: 15, hp: -6, stress: 7 },
          setFlags: ['ending_border_war_commander'],
          grantEquipment: {
            id: 'eq_northern_fortress_plate',
            name: 'เกราะราชสีห์ป้อมปราการอุดร',
            description: 'เกราะศึกของผู้บัญชาการสูงสุดแห่งชายแดนเอลโดรา',
            slot: 'armor',
            rank: 'A',
            powerBonus: 100,
            statBonuses: { vit: 16, str: 12 },
            value: 3600
          },
          narrativeText: 'ทหารนับหมื่นชูดาบโห่ร้องต้อนรับแม่ทัพคนใหม่ นามของ {playerName} กลายเป็นกำแพงเหล็กที่ไม่มีอริราชศัตรูใดกล้าล่วงล้ำ!'
        }
      },
      {
        id: 'c_war3_ending_peacemaker',
        text: '[ฉากจบ B] เปิดเขตการค้าเสรีชายแดนและรับส่วนแบ่งภาษีการค้าถาวร',
        difficulty: 0,
        shortTermPreview: 'ได้รับเงิน 1,500 เหรียญ และเศรษฐกิจอาณาจักรพุ่งทะยาน',
        longTermPreview: 'จบสายเนื้อเรื่องสงครามชายแดนในฐานะผู้สถาปนาสันติภาพ',
        successOutcome: {
          statChanges: { money: 1500, int: 6, fame: 20, mood: 20, stress: 7 },
          setFlags: ['ending_border_war_peacemaker'],
          worldChanges: { economy: 14, stability: 12, warTension: -15 },
          narrativeText: 'สมรภูมิเลือดแปรเปลี่ยนเป็นเมืองท่าการค้าที่คึกคัก {playerName} ได้รับการยกย่องเป็นวีรชนผู้มอบความมั่งคั่งและสันติสุขแก่อาณาจักร!'
        }
      }
    ]
  },

  // ============================================================================
  // ISEKAI NAMED CHAIN 4: การพบอาจารย์ลึกลับ (chain_isekai_hermit_master)
  // ============================================================================
  {
    id: 'p2_isekai_hermit_1',
    title: 'การพบอาจารย์ลึกลับ: ชายชราผู้ตกปลาด้วยกิ่งไม้ไร้สายเบ็ด',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_hermit_master',
    chainStep: 1,
    priority: 80,
    descriptionTemplate:
      'ริมลำธารลึกนอกเมือง {locationName} {playerName} พบปรมาจารย์พเนจรผู้เร้นกายที่เพียงสะบัดกิ่งไม้เบาๆ ก็สามารถผ่าคลื่นน้ำและสยบอสูรระดับสูงได้ในพริบตา',
    requirements: { minAgeYears: 13, maxAgeYears: 24 },
    weight: 48,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_hermit1_beg_sword_art',
        text: 'คุกเข่าคารวะขอฝากตัวเป็นศิษย์สืบทอดเคล็ดวิชาดาบผ่ามิติ',
        difficulty: 38,
        primaryStat: 'str',
        secondaryStat: 'agi',
        shortTermPreview: 'รับการฝึกพื้นฐานสุดโหด (+STR, +AGI)',
        longTermPreview: 'เข้าสู่สายสืบทอดเพลงดาบไร้ลักษณ์ (Path A)',
        successOutcome: {
          statChanges: { str: 5, agi: 5, stress: 5 },
          setFlags: ['hermit_disciple_sword'],
          grantSkillId: 'skill_swordsmanship',
          grantSkillExp: 50,
          scheduleConsequence: {
            delayMonths: 24,
            description: 'อาจารย์ลึกลับเรียกคุณไปรับบททดสอบกลางหุบเขาอัสนี',
            forcedEventId: 'p2_isekai_hermit_2'
          },
          narrativeText: 'ชายชราหัวเราะชอบใจในความมุ่งมั่นของคุณ และโยนดาบไม้หนักอึ้งให้คุณฝึกกวัดแกว่งวันละหมื่นครั้ง!'
        }
      },
      {
        id: 'c_hermit1_beg_mana_art',
        text: 'สนทนาธรรมและขอศึกษาเคล็ดวิชาโคจรปราณดาราและเวทไร้ร่าย',
        difficulty: 38,
        primaryStat: 'mana',
        secondaryStat: 'sense',
        shortTermPreview: 'เปิดจุดชีพจรเวท (+MANA, +SENSE)',
        longTermPreview: 'เข้าสู่สายสืบทอดปราณเวทดารา (Path B)',
        successOutcome: {
          statChanges: { mana: 7, sense: 5, int: 3 },
          setFlags: ['hermit_disciple_star'],
          grantSkillId: 'skill_aura_reinforcement',
          grantSkillExp: 50,
          scheduleConsequence: {
            delayMonths: 24,
            description: 'อาจารย์ลึกลับนัดหมายถ่ายทอดเคล็ดวิชาขั้นที่สอง',
            forcedEventId: 'p2_isekai_hermit_2'
          },
          narrativeText: 'ปรมาจารย์พเนจรชี้ปลายนิ้วแตะหน้าผากของคุณ เปิดมุมมองใหม่ในการหลอมรวมมานาเข้ากับลมหายใจธรรมชาติ'
        }
      }
    ]
  },
  {
    id: 'p2_isekai_hermit_2',
    title: 'การพบอาจารย์ลึกลับ: บททดสอบท่ามกลางพายุอัสนี',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_hermit_master',
    chainStep: 2,
    priority: 86,
    descriptionTemplate:
      'อาจารย์ลึกลับพา {playerName} ขึ้นไปยังยอดผาอัสนี และสั่งให้คุณรับมือกับสายฟ้าธรรมชาติและศิษย์พี่ผู้ทรยศที่แอบสะกดรอยตามมาชิงคัมภีร์ของสำนัก!',
    requirements: { minAgeYears: 15, prerequisiteEvents: ['p2_isekai_hermit_1'] },
    weight: 88,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_hermit2_repel_traitor',
        text: 'ใช้วิชาที่ร่ำเรียนมาเข้าดวลสยบศิษย์พี่ผู้ทรยศเพื่อปกป้องอาจารย์',
        difficulty: 55,
        primaryStat: 'agi',
        secondaryStat: 'str',
        combatCheck: true,
        shortTermPreview: 'ดวลวิชากับศิษย์พี่ผู้คลุ้มคลั่ง',
        longTermPreview: 'ได้รับการยอมรับเป็นผู้สืบทอดเอกของสำนักเร้นลับ',
        successOutcome: {
          statChanges: { str: 6, agi: 6, sense: 5, fame: 10 },
          setFlags: ['hermit_trial_mastered'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'พิธีมอบมรดกวิชาขั้นสูงสุดของปรมาจารย์เร้นกาย',
            forcedEventId: 'p2_isekai_hermit_3'
          },
          narrativeText: 'กระบวนท่าของคุณเฉียบคมดุจสายฟ้าฟาด สยบศิษย์พี่ผู้ทรยศลงได้ในดาบเดียวต่อหน้าอาจารย์!'
        },
        failureOutcome: {
          statChanges: { hp: -24, vit: 4 },
          setFlags: ['hermit_trial_mastered'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'อาจารย์ลึกลับเตรียมถ่ายทอดวิชาสุดท้ายก่อนออกเดินทางไกล',
            forcedEventId: 'p2_isekai_hermit_3'
          },
          narrativeText: 'คุณรับการโจมตีแทนอาจารย์จนบาดเจ็บ ทำให้อาจารย์ซาบซึ้งและลงมือขับไล่ศิษย์ทรยศออกไปด้วยตนเอง'
        }
      }
    ]
  },
  {
    id: 'p2_isekai_hermit_3',
    title: 'การพบอาจารย์ลึกลับ: การสืบทอดเคล็ดวิชาไร้เทียมทาน',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_hermit_master',
    chainStep: 3,
    priority: 94,
    descriptionTemplate:
      'ก่อนที่อาจารย์ลึกลับจะออกเดินทางข้ามมิติ ท่านได้เรียก {playerName} มารับการถ่ายทอดแก่นแท้ขั้นสุดท้ายของสำนักเร้นลับ',
    requirements: { minAgeYears: 17, prerequisiteEvents: ['p2_isekai_hermit_2'] },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_hermit3_ending_sword_saint',
        text: '[ฉากจบ A] รับสืบทอด "เคล็ดดาบตัดสุญญตา" ก้าวสู่วิถีปราชญ์ดาบ',
        difficulty: 0,
        shortTermPreview: 'STR +12, AGI +10 และยกระดับทักษะดาบสูงสุด',
        longTermPreview: 'จบสายเนื้อเรื่องอาจารย์ลึกลับในฐานะผู้สืบทอดปราชญ์ดาบ',
        successOutcome: {
          statChanges: { str: 12, agi: 10, sense: 6, fame: 18, mood: 15, hp: -8, stress: 5 },
          setFlags: ['ending_hermit_sword_saint'],
          grantSkillId: 'skill_swordsmanship',
          grantSkillExp: 120,
          narrativeText: 'เพียงคุณตวัดดาบเบาๆ ก้อนเมฆบนท้องฟ้าก็แหวกออกเป็นสองซีก บัดนี้ {playerName} ได้บรรลุแก่นแท้แห่งปราชญ์ดาบแล้ว!'
        }
      },
      {
        id: 'c_hermit3_ending_arch_sage',
        text: '[ฉากจบ B] รับสืบทอด "คัมภีร์จักรวาลดารา" ก้าวสู่วิถีจอมปราชญ์เร้นลับ',
        difficulty: 0,
        shortTermPreview: 'MANA +14, INT +10, LUCK +8 และทักษะออร่า/รูนพุ่งทะยาน',
        longTermPreview: 'จบสายเนื้อเรื่องอาจารย์ลึกลับในฐานะผู้สืบทอดจอมปราชญ์',
        successOutcome: {
          statChanges: { mana: 14, int: 10, luck: 8, fame: 18, mood: 15, stress: 8 },
          setFlags: ['ending_hermit_star_sage'],
          grantSkillId: 'skill_ancient_runes',
          grantSkillExp: 120,
          narrativeText: 'ดวงดาวนับพันสะท้อนอยู่ในนัยน์ตาของ {playerName} มอบภูมิปัญญาและพลังเวทอันไร้ขีดจำกัดตามรอยอาจารย์!'
        }
      }
    ]
  },

  // ============================================================================
  // ISEKAI NAMED CHAIN 5: มิตรภาพกับเผ่าพันธุ์อื่น (chain_isekai_other_race_bond)
  // ============================================================================
  {
    id: 'p2_isekai_race_bond_1',
    title: 'มิตรภาพกับเผ่าพันธุ์อื่น: คาราวานเอลฟ์และคนแคระที่ถูกล้อม',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_other_race_bond',
    chainStep: 1,
    priority: 80,
    descriptionTemplate:
      'บนเส้นทางสายหมอกใกล้ {locationName} คาราวานทูตของเผ่าเอลฟ์และช่างตีเหล็กเผ่าคนแคระกำลังถูกกลุ่มทหารรับจ้างนอกกฎหมายดักปล้น {playerName} เข้าไปพบเหตุการณ์พอดี',
    requirements: { minAgeYears: 14 },
    weight: 50,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_rbond1_rescue_combat',
        text: 'กระโจนเข้าช่วยต่อสู้ขับไล่กลุ่มทหารรับจ้างนอกกฎหมาย',
        difficulty: 40,
        primaryStat: 'str',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'ได้มิตรภาพจากทูตเอลฟ์และช่างคนแคระ',
        longTermPreview: 'เปิดเส้นทางพันธมิตรต่างเผ่าพันธุ์ (Path A)',
        successOutcome: {
          statChanges: { str: 4, fame: 8, mood: 10 },
          setFlags: ['saved_nonhuman_caravan'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'คำเชิญจากนครป่าเอลฟ์และเตาหลอมคนแคระส่งมาถึงคุณ',
            forcedEventId: 'p2_isekai_race_bond_2'
          },
          narrativeText: 'คุณช่วยปกป้องขบวนคาราวานไว้ได้ ทูตเอลฟ์และหัวหน้าช่างคนแคระมอบเหรียญตรามิตรภาพให้คุณด้วยความซาบซึ้ง!'
        }
      },
      {
        id: 'c_rbond1_negotiate_passage',
        text: 'ใช้ชื่อเสียงและวาทศิลป์เจรจาข่มขวัญให้กลุ่มโจรยอมถอยไปโดยไม่เสียเลือดเนื้อ',
        difficulty: 38,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'ฝึกฝนทักษะการทูต (+INT, +FAME)',
        longTermPreview: 'เปิดเส้นทางทูตเชื่อมสัมพันธไมตรีสามเผ่าพันธุ์ (Path B)',
        successOutcome: {
          statChanges: { int: 5, fame: 10 },
          setFlags: ['saved_nonhuman_caravan'],
          grantSkillId: 'skill_diplomacy',
          grantSkillExp: 45,
          scheduleConsequence: {
            delayMonths: 24,
            description: 'สภาเผ่าเอลฟ์และคนแคระเชิญคุณเป็นคนกลางเจรจา',
            forcedEventId: 'p2_isekai_race_bond_2'
          },
          narrativeText: 'คำพูดอันเฉียบขาดของคุณทำให้หัวหน้าทหารรับจ้างยอมถอยทัพ ทูตต่างเผ่าพันธุ์ประทับใจในสติปัญญาของคุณอย่างยิ่ง'
        }
      }
    ]
  },
  {
    id: 'p2_isekai_race_bond_2',
    title: 'มิตรภาพกับเผ่าพันธุ์อื่น: ความขัดแย้ง ณ เหมืองแร่มิธริลศักดิ์สิทธิ์',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_other_race_bond',
    chainStep: 2,
    priority: 86,
    descriptionTemplate:
      'ความตึงเครียดปะทุขึ้นระหว่างนครเอลฟ์ผู้พิทักษ์ป่าและสมาพันธ์คนแคระผู้ขุดแร่มิธริล ทั้งสองฝ่ายต่างเชิญ {playerName} ผู้เป็นสหายที่พวกเขาไว้ใจมาช่วยตัดสิน!',
    requirements: { minAgeYears: 16, prerequisiteEvents: ['p2_isekai_race_bond_1'] },
    weight: 88,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_rbond2_joint_forge',
        text: 'เสนอให้สร้างเตาหลอมเวทพฤกษาที่ใช้มานาธรรมชาติแทนการตัดไม้ทำลายป่า',
        difficulty: 48,
        primaryStat: 'int',
        secondaryStat: 'mana',
        shortTermPreview: 'ประสานรอยร้าวของทั้งสองเผ่าพันธุ์อย่างยั่งยืน',
        longTermPreview: 'มุ่งสู่ฉากจบ: สนธิสัญญาพันธมิตรสามเผ่าพันธุ์',
        successOutcome: {
          statChanges: { int: 6, mana: 6, fame: 15 },
          setFlags: ['united_elf_dwarf_accord'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'พิธีหลอมศัสตราแห่งมิตรภาพของสามเผ่าพันธุ์',
            forcedEventId: 'p2_isekai_race_bond_3'
          },
          narrativeText: 'แนวคิดของคุณทำให้ทั้งเอลฟ์และคนแคระจับมือร่วมงานกันเป็นครั้งแรกในรอบศตวรรษ!'
        }
      },
      {
        id: 'c_rbond2_slay_subterranean_beast',
        text: 'นำนักรบทั้งสองเผ่าบุกปราบอสูรใต้พิภพที่เป็นต้นเหตุแท้จริงของความเสื่อมโทรม',
        difficulty: 52,
        primaryStat: 'str',
        secondaryStat: 'vit',
        combatCheck: true,
        shortTermPreview: 'ร่วมรบเคียงบ่าเคียงไหล่กับยอดฝีมือต่างเผ่า',
        longTermPreview: 'มุ่งสู่ฉากจบ: สหายร่วมสาบานแห่งพงไพรและขุนเขา',
        successOutcome: {
          statChanges: { str: 6, vit: 6, fame: 16 },
          setFlags: ['united_elf_dwarf_accord'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'ของขวัญระดับตำนานจากสภาเอลฟ์และคนแคระ',
            forcedEventId: 'p2_isekai_race_bond_3'
          },
          narrativeText: 'เมื่ออสูรใต้พิภพถูกโค่นลง ความเข้าใจผิดทั้งหมดก็มลายหายไป กลายเป็นมิตรภาพร่วมรบที่แน่นแฟ้น!'
        }
      }
    ]
  },
  {
    id: 'p2_isekai_race_bond_3',
    title: 'มิตรภาพกับเผ่าพันธุ์อื่น: พันธสัญญาทองคำแห่งสามเผ่าพันธุ์',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_other_race_bond',
    chainStep: 3,
    priority: 93,
    descriptionTemplate:
      'ผู้นำเผ่าเอลฟ์และกษัตริย์คนแคระเดินทางมายัง {locationName} เพื่อมอบเกียรติยศสูงสุดแก่ {playerName} ผู้เชื่อมสายสัมพันธ์ระหว่างมนุษย์ เอลฟ์ และคนแคระ',
    requirements: { minAgeYears: 18, prerequisiteEvents: ['p2_isekai_race_bond_2'] },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_rbond3_ending_masterwork_weapon',
        text: '[ฉากจบ A] รับศัสตรามิธริลสลักรูนเอลฟ์ที่สองเผ่าพันธุ์ร่วมกันตีขึ้นเพื่อคุณ',
        difficulty: 0,
        shortTermPreview: 'ได้รับอาวุธระดับ A (+110 พลังรบ) และค่าสถานะรอบด้าน',
        longTermPreview: 'จบสายเนื้อเรื่องมิตรภาพต่างเผ่าพันธุ์ด้วยยุทธภัณฑ์ระดับตำนาน',
        successOutcome: {
          statChanges: { str: 8, mana: 8, fame: 20, mood: 20, hp: -6, stress: 5 },
          setFlags: ['ending_race_bond_champion'],
          grantEquipment: {
            id: 'eq_elven_dwarven_blade',
            name: 'ดาบมิธริลประกายพฤกษา',
            description: 'ผลงานชิ้นเอกที่หลอมโดยปรมาจารย์คนแคระและปลุกเสกโดยมหาปราชญ์เอลฟ์',
            slot: 'weapon',
            rank: 'A',
            powerBonus: 110,
            statBonuses: { str: 14, agi: 12, mana: 12 },
            value: 4200
          },
          narrativeText: 'คมดาบสีเงินอมเขียวมรกตเปล่งประกายเจิดจ้า เป็นสัญลักษณ์แห่งมิตรภาพที่ไม่มีวันเสื่อมคลาย!'
        }
      },
      {
        id: 'c_rbond3_ending_grand_ambassador',
        text: '[ฉากจบ B] สถาปนาสภาการค้าและทูตสามเผ่าพันธุ์ในเมืองหลวง',
        difficulty: 0,
        shortTermPreview: 'ได้รับเงิน 1,200 เหรียญ FAME +25 และความมั่นคงของโลกเพิ่มขึ้นสูงมาก',
        longTermPreview: 'จบสายเนื้อเรื่องในฐานะทูตสันติภาพผู้ยิ่งใหญ่',
        successOutcome: {
          statChanges: { money: 1200, int: 8, luck: 8, fame: 25, mood: 20, stress: 8 },
          setFlags: ['ending_race_bond_ambassador'],
          worldChanges: { economy: 12, stability: 12, publicSafety: 10 },
          narrativeText: 'ด้วยบารมีของ {playerName} ทั้งสามเผ่าพันธุ์ได้ลงนามเป็นพันธมิตรถาวร นำความรุ่งเรืองมาสู่ทวีปเอลโดรา!'
        }
      }
    ]
  },

  // ============================================================================
  // ISEKAI NAMED CHAIN 6: จุดเริ่มต้นของภัยจอมมาร (chain_isekai_demon_lord_dawn)
  // ============================================================================
  {
    id: 'p2_isekai_dlord_1',
    title: 'จุดเริ่มต้นของภัยจอมมาร: อุกกาบาตทมิฬและลางร้ายแห่งยุค',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_demon_lord_dawn',
    chainStep: 1,
    priority: 88,
    descriptionTemplate:
      'ดาวตกสีเลือดพุ่งตกลงยังหุบเขาทางใต้ของ {kingdomName} ส่งคลื่นไอมารปลุกมอนสเตอร์ให้คลุ้มคลั่ง {playerName} เดินทางไปตรวจสอบหลุมอุกกาบาตและพบเสาศิลาผนึกจอมมารที่เริ่มแตกร้าว!',
    requirements: { minAgeYears: 17 },
    weight: 46,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_dlord1_shatter_totem',
        text: 'ระดมพลังโจมตีทำลายเสาเหนี่ยวนำไอมารด้วยตัวเองทันที',
        difficulty: 52,
        primaryStat: 'str',
        secondaryStat: 'mana',
        combatCheck: true,
        shortTermPreview: 'ปะทะกับอสูรเฝ้าเสาผนึก (+STR, +MANA)',
        longTermPreview: 'ชะลอการตื่นของจอมมารและเปิดเส้นทางผู้ปราบมาร (Path A)',
        successOutcome: {
          statChanges: { str: 6, mana: 6, fame: 12 },
          setFlags: ['demon_dawn_pillar_crushed'],
          worldChanges: { threatLevel: -5 },
          scheduleConsequence: {
            delayMonths: 30,
            description: 'ทูตแห่งจอมมารเริ่มบุกโจมตีเมืองหน้าด่าน',
            forcedEventId: 'p2_isekai_dlord_2'
          },
          narrativeText: 'คุณฟาดฟันเสาเหนี่ยวนำไอมารจนแตกละเอียด แม้เสียงคำรามจากหุบเหวจะประกาศจดจำชื่อของคุณไว้ก็ตาม!'
        },
        failureOutcome: {
          statChanges: { hp: -25, mana: 4 },
          setFlags: ['demon_dawn_pillar_crushed'],
          scheduleConsequence: {
            delayMonths: 30,
            description: 'กองทัพหน้าของจอมมารเริ่มเคลื่อนพล',
            forcedEventId: 'p2_isekai_dlord_2'
          },
          narrativeText: 'แรงสะท้อนจากไอมารทำให้คุณบาดเจ็บ แต่คุณก็สามารถทำลายแกนกลางของเสามานาทมิฬลงได้'
        }
      },
      {
        id: 'c_dlord1_rally_coalition',
        text: 'รวบรวมหลักฐานไอมารไปแจ้งเตือนหอคอยปราชญ์และสมาคมนักผจญภัยให้เตรียมทัพ',
        difficulty: 45,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'สร้างแนวร่วมป้องกันทวีป (+INT, +FAME)',
        longTermPreview: 'เข้าสู่เส้นทางผู้นำพันธมิตรผู้กล้า (Path B)',
        successOutcome: {
          statChanges: { int: 6, sense: 5, fame: 14 },
          setFlags: ['demon_dawn_coalition_formed'],
          worldChanges: { stability: 6, publicSafety: 5 },
          scheduleConsequence: {
            delayMonths: 30,
            description: 'กองทัพพันธมิตรเผชิญหน้ากับขุนพลแนวหน้าของจอมมาร',
            forcedEventId: 'p2_isekai_dlord_2'
          },
          narrativeText: 'คำเตือนของคุณทำให้ทุกฝ่ายใน {kingdomName} ยุติความขัดแย้งภายในและเริ่มเตรียมแนวป้องกันภัยจอมมารทันที!'
        }
      }
    ]
  },
  {
    id: 'p2_isekai_dlord_2',
    title: 'จุดเริ่มต้นของภัยจอมมาร: การรุกรานของแม่ทัพจันทราสีเลือด',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_demon_lord_dawn',
    chainStep: 2,
    priority: 92,
    descriptionTemplate:
      'แม่ทัพจันทราสีเลือด มือขวาของจอมมาร นำทัพอสูรบุกประชิดกำแพงเมือง {locationName} เพื่อชิงศิลาดาราไปใช้ปลุกจอมมารให้ตื่นขึ้นอย่างสมบูรณ์!',
    requirements: { minAgeYears: 19, prerequisiteEvents: ['p2_isekai_dlord_1'] },
    weight: 92,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_dlord2_solo_commander',
        text: 'พุ่งทะยานขึ้นสู่ท้องฟ้าเข้าดวลเดี่ยวสังหารแม่ทัพจันทราสีเลือด',
        difficulty: 66,
        primaryStat: 'str',
        secondaryStat: 'mana',
        combatCheck: true,
        shortTermPreview: 'การต่อสู้ระดับตำนานเหนือกำแพงเมือง',
        longTermPreview: 'มุ่งสู่ฉากจบ: ผู้กล้าผู้ดับสูญเงาจอมมาร',
        successOutcome: {
          statChanges: { str: 8, mana: 8, fame: 22, money: 600 },
          setFlags: ['demon_dawn_blood_moon_slain'],
          worldChanges: { threatLevel: -12, publicSafety: 10 },
          scheduleConsequence: {
            delayMonths: 24,
            description: 'ศึกสุดท้าย ณ รอยแยกบัลลังก์จอมมาร',
            forcedEventId: 'p2_isekai_dlord_3'
          },
          narrativeText: 'การปะทะของคุณสั่นสะเทือนเมฆา ก่อนที่คมอาวุธของคุณจะผ่าร่างแม่ทัพจันทราสีเลือดสลายเป็นเถ้าถ่าน!'
        },
        failureOutcome: {
          statChanges: { hp: -35, vit: 4, fame: 12 },
          setFlags: ['demon_dawn_blood_moon_slain'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'ศึกตัดสินชะตาโลกกับร่างอวตารจอมมาร',
            forcedEventId: 'p2_isekai_dlord_3'
          },
          narrativeText: 'คุณแลกบาดแผลฉกรรจ์เพื่อแทงทะลุแก่นเวทของแม่ทัพมาร จนมันต้องหนีกลับเข้าสู่รอยแยกมิติ!'
        }
      },
      {
        id: 'c_dlord2_activate_city_barrier',
        text: 'บัญชาการจอมเวททั้งเมืองเชื่อมต่อมหาเวทปราการแสงชำระล้างทัพอสูร',
        difficulty: 60,
        primaryStat: 'mana',
        secondaryStat: 'int',
        shortTermPreview: 'ปกป้องเมืองโดยไร้ผู้เสียชีวิต',
        longTermPreview: 'มุ่งสู่ฉากจบ: มหาผู้พิทักษ์แห่งปราการดารา',
        successOutcome: {
          statChanges: { mana: 10, int: 8, fame: 20, money: 500 },
          setFlags: ['demon_dawn_barrier_triumph'],
          worldChanges: { threatLevel: -10, stability: 12 },
          scheduleConsequence: {
            delayMonths: 24,
            description: 'พิธีผนึกรอยแยกจอมมารอย่างถาวร',
            forcedEventId: 'p2_isekai_dlord_3'
          },
          narrativeText: 'โดมแสงศักดิ์สิทธิ์สาดส่องทั่ว {locationName} ชำระล้างกองทัพอสูรนับพันให้สลายไปในพริบตา!'
        }
      }
    ]
  },
  {
    id: 'p2_isekai_dlord_3',
    title: 'จุดเริ่มต้นของภัยจอมมาร: การพิพากษา ณ รอยแยกบัลลังก์มาร',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_demon_lord_dawn',
    chainStep: 3,
    priority: 98,
    descriptionTemplate:
      'ณ ใจกลางรอยแยกมิติที่ร่างอวตารของจอมมารกำลังจะก้าวออกมาสู่โลก {playerName} ยืนอยู่หน้าประตูมิติในฐานะความหวังสูงสุดของ {kingdomName}!',
    requirements: { minAgeYears: 21, prerequisiteEvents: ['p2_isekai_dlord_2'] },
    weight: 98,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_dlord3_ending_slayer',
        text: '[ฉากจบ A] บุกเข้าไปในรอยแยกและฟาดฟันทำลายร่างอวตารของจอมมารให้สิ้นซาก',
        difficulty: 0,
        shortTermPreview: 'ได้รับเงินรางวัล 2,500 เหรียญ FAME +35 และสมญานามผู้พิชิตจอมมาร',
        longTermPreview: 'จบสายเนื้อเรื่องภัยจอมมารด้วยชัยชนะสมบูรณ์แบบ',
        successOutcome: {
          statChanges: { str: 10, mana: 10, vit: 10, fame: 35, money: 2500, mood: 25, hp: -12, stress: 8 },
          setFlags: ['ending_demon_dawn_slayer'],
          worldChanges: { threatLevel: -30, stability: 25, publicSafety: 25, economy: 15 },
          narrativeText: 'ร่างอวตารของจอมมารพังทลายลงด้วยน้ำมือของ {playerName}! ภัยคุกคามแห่งยุคสมัยถูกดับสูญตั้งแต่วันแรกที่มันเริ่มตื่นขึ้น!'
        }
      },
      {
        id: 'c_dlord3_ending_eternal_seal',
        text: '[ฉากจบ B] หลอมรวมศิลาดาราสร้างมหาผนึกนิรันดร์ปิดตายประตูมิติมารตลอดกาล',
        difficulty: 0,
        shortTermPreview: 'MANA +15, INT +12, LUCK +10 และปกป้องโลกอย่างยั่งยืน',
        longTermPreview: 'จบสายเนื้อเรื่องภัยจอมมารในฐานะผู้สถาปนามหาผนึกดารา',
        successOutcome: {
          statChanges: { mana: 15, int: 12, luck: 10, fame: 32, money: 1800, mood: 25, hp: -6, stress: 10 },
          setFlags: ['ending_demon_dawn_sealer'],
          worldChanges: { threatLevel: -28, stability: 25, manaOrDungeonAnomaly: -20 },
          narrativeText: 'โซ่ตรวนแห่งดวงดาวร้อยรัดรอยแยกมิติจนปิดสนิท ผู้คนทั่วทั้งทวีปเอลโดราต่างคุกเข่าสรรเสริญ {playerName} ในฐานะผู้พิทักษ์แห่งยุค!'
        }
      }
    ]
  },

  // ============================================================================
  // HUNTER NAMED CHAIN 1: Gate แห่งหายนะ (chain_hunter_calamity_gate)
  // ============================================================================
  {
    id: 'p2_hunter_calamity_1',
    title: 'Gate แห่งหายนะ: สัญญาณเตือนภัยระดับสีเลือดเหนืออ่าวไทย',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_calamity_gate',
    chainStep: 1,
    priority: 86,
    descriptionTemplate:
      'รอยแยกมิติขนาดมหึมาปรากฏขึ้นเหนือน่านน้ำใกล้ {locationName} ค่าคลื่นมานาพุ่งทะลุมาตรวัดของสมาคม! {playerName} ({hunterRank}) ถูกเรียกตัวเข้าประชุมฉุกเฉินเพื่อรับมือ Gate แห่งหายนะ',
    requirements: { minAgeYears: 16, prerequisiteFlags: ['hunter_awakened'] },
    weight: 52,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_cal1_strike_team',
        text: 'ลงชื่อเข้าร่วมหน่วยจู่โจมแนวหน้าเพื่อบุกเข้าสำรวจภายในเกตทันที',
        difficulty: 48,
        primaryStat: 'str',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'ปะทะฝูงมอนสเตอร์แนวหน้า (+STR, +AGI, +FAME)',
        longTermPreview: 'เข้าสู่เส้นทางหน่วยพิชิตแกนกลางเกต (Path A)',
        successOutcome: {
          statChanges: { str: 5, agi: 5, fame: 12, money: 300 },
          setFlags: ['calamity_gate_vanguard'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'แกนกลางของ Gate แห่งหายนะเริ่มขยายตัวเข้าสู่ระยะวิกฤต',
            forcedEventId: 'p2_hunter_calamity_2'
          },
          narrativeText: 'คุณบุกทะลวงเข้าสู่ปากทางเกตและสังหารมอนสเตอร์ระดับหัวหน้าฝูง เปิดทางให้กองกำลังหลักตั้งฐานบัญชาการในมิติได้สำเร็จ!'
        },
        failureOutcome: {
          statChanges: { hp: -22, vit: 3, fame: 6 },
          setFlags: ['calamity_gate_vanguard'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'คลื่นมอนสเตอร์ระลอกที่สองจาก Gate แห่งหายนะ',
            forcedEventId: 'p2_hunter_calamity_2'
          },
          narrativeText: 'แรงกดดันมานาภายในเกตทำให้คุณบาดเจ็บ แต่คุณก็สามารถนำข้อมูลโครงสร้างด้านในกลับมาแจ้งศูนย์บัญชาการได้'
        }
      },
      {
        id: 'c_cal1_defense_grid',
        text: 'รับหน้าที่วางโครงข่ายบาเรียป้องกันเมืองและอพยพพลเรือนรอบแนวชายฝั่ง',
        difficulty: 42,
        primaryStat: 'sense',
        secondaryStat: 'int',
        shortTermPreview: 'ลดความสูญเสียของพลเรือน (+SENSE, +INT, +FAME)',
        longTermPreview: 'เข้าสู่เส้นทางผู้บัญชาการแนวป้องกันมหานคร (Path B)',
        successOutcome: {
          statChanges: { sense: 6, int: 5, fame: 12, money: 250 },
          setFlags: ['calamity_gate_defender'],
          worldChanges: { publicSafety: 8, stability: 5 },
          scheduleConsequence: {
            delayMonths: 24,
            description: 'Gate แห่งหายนะเข้าสู่สภาวะใกล้ปะทุ',
            forcedEventId: 'p2_hunter_calamity_2'
          },
          narrativeText: 'แผนการอพยพและแนวป้อมปืนมานาที่คุณวางไว้ช่วยรักษาความปลอดภัยให้เขตเศรษฐกิจของ {locationName} ได้อย่างยอดเยี่ยม!'
        }
      }
    ]
  },
  {
    id: 'p2_hunter_calamity_2',
    title: 'Gate แห่งหายนะ: ราชันย์อสูรสมุทรทมิฬปรากฏกาย',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_calamity_gate',
    chainStep: 2,
    priority: 92,
    descriptionTemplate:
      'ภายใน Gate แห่งหายนะ ราชันย์อสูรสมุทรทมิฬระดับภัยพิบัติได้ตื่นขึ้นและกำลังจะพังทลายกำแพงมิติออกมาถล่ม {locationName}!',
    requirements: { minAgeYears: 18, prerequisiteEvents: ['p2_hunter_calamity_1'] },
    weight: 90,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_cal2_boss_assault',
        text: 'ปลดปล่อยพลัง "{blessingName}" พุ่งเข้าฟาดฟันจุดตายของราชันย์อสูรสมุทร',
        difficulty: 64,
        primaryStat: 'str',
        secondaryStat: 'mana',
        combatCheck: true,
        shortTermPreview: 'ศึกตัดสินกับบอสระดับภัยพิบัติ',
        longTermPreview: 'มุ่งสู่ฉากจบ: วีรบุรุษผู้พิชิตเกตหายนะ',
        successOutcome: {
          statChanges: { str: 8, mana: 8, fame: 22, money: 800 },
          setFlags: ['calamity_boss_crushed'],
          worldChanges: { threatLevel: -15, publicSafety: 12 },
          scheduleConsequence: {
            delayMonths: 18,
            description: 'พิธีมอบเหรียญเกียรติยศสูงสุดจากสมาคมฮันเตอร์โลก',
            forcedEventId: 'p2_hunter_calamity_3'
          },
          narrativeText: 'การโจมตีของคุณเจาะทะลุเกราะเกล็ดทมิฬ ทำลายแกนมานาของราชันย์อสูรลงได้ท่ามกลางการถ่ายทอดสดทั่วประเทศ!'
        },
        failureOutcome: {
          statChanges: { hp: -32, vit: 4, fame: 10 },
          setFlags: ['calamity_boss_crushed'],
          scheduleConsequence: {
            delayMonths: 18,
            description: 'การปิดผนึกแกนกลาง Gate แห่งหายนะขั้นสุดท้าย',
            forcedEventId: 'p2_hunter_calamity_3'
          },
          narrativeText: 'คุณบาดเจ็บหนักจากการปะทะ แต่การโจมตีสละชีพของคุณก็เปิดช่องให้ปืนใหญ่มานาของสมาคมยิงซ้ำจนบอสพ่ายแพ้!'
        }
      },
      {
        id: 'c_cal2_overload_stabilizer',
        text: 'ควบคุมเครื่องกำเนิดคลื่นความถี่ย้อนกลับเพื่อบีบอัดปิดมิติเกตจากภายนอก',
        difficulty: 58,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'ใช้เทคโนโลยีมานาขั้นสูงผนึกเกต',
        longTermPreview: 'มุ่งสู่ฉากจบ: สถาปนิกปราการมิติแห่งชาติ',
        successOutcome: {
          statChanges: { int: 8, sense: 8, fame: 20, money: 750 },
          setFlags: ['calamity_dimension_sealed'],
          worldChanges: { threatLevel: -14, manaOrDungeonAnomaly: -15 },
          scheduleConsequence: {
            delayMonths: 18,
            description: 'การแต่งตั้งที่ปรึกษาความมั่นคงมิติระดับชาติ',
            forcedEventId: 'p2_hunter_calamity_3'
          },
          narrativeText: 'คุณคำนวณคลื่นความถี่มานาได้อย่างแม่นยำ บีบอัดรอยแยกมิติให้ยุบตัวลงพร้อมขังฝูงอสูรไว้ชั่วนิรันดร์!'
        }
      }
    ]
  },
  {
    id: 'p2_hunter_calamity_3',
    title: 'Gate แห่งหายนะ: เกียรติยศของผู้กอบกู้มหานคร',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_calamity_gate',
    chainStep: 3,
    priority: 96,
    descriptionTemplate:
      'หลังวิกฤต Gate แห่งหายนะคลี่คลายลง สมาคมฮันเตอร์แห่งประเทศไทยจัดพิธีมอบรางวัลสูงสุดแก่ {playerName} และเปิดโอกาสให้คุณเลือกรางวัลตอบแทนจากแกนมานาของบอส',
    requirements: { minAgeYears: 19, prerequisiteEvents: ['p2_hunter_calamity_2'] },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_cal3_ending_National_Hunter',
        text: '[ฉากจบ A] นำแกนมานาบอสไปหลอมเป็นศัสตราระดับ S-Class และรับสมญาฮันเตอร์ระดับชาติ',
        difficulty: 0,
        shortTermPreview: 'ได้รับอาวุธระดับ S (+145 พลังรบ) และ FAME +30',
        longTermPreview: 'จบสายเนื้อเรื่อง Gate แห่งหายนะในฐานะฮันเตอร์ผู้ไร้เทียมทาน',
        successOutcome: {
          statChanges: { str: 10, agi: 10, mana: 10, fame: 30, mood: 25, hp: -8, stress: 7 },
          setFlags: ['ending_calamity_national_hero'],
          grantEquipment: {
            id: 'eq_leviathan_abyss_blade',
            name: 'ดาบเขี้ยวสมุทรทมิฬ (S-Class)',
            description: 'ศัสตราระดับสมบัติชาติที่สร้างจากแกนมานาราชันย์อสูรสมุทร',
            slot: 'weapon',
            rank: 'S',
            powerBonus: 145,
            statBonuses: { str: 20, agi: 16, mana: 18 },
            value: 8000
          },
          narrativeText: 'ทันทีที่คุณชักดาบเขี้ยวสมุทรทมิฬออกจากฝัก คลื่นพลังระดับ S-Class ก็แผ่กระจายไปทั่วห้องโถง ชื่อของ {playerName} ก้าวขึ้นสู่จุดสูงสุดของวงการฮันเตอร์!'
        }
      },
      {
        id: 'c_cal3_ending_energy_mogul',
        text: '[ฉากจบ B] จดสิทธิบัตรพลังงานจากแกนมานาและรับเงินกองทุนความมั่นคงมหานคร',
        difficulty: 0,
        shortTermPreview: 'ได้รับเงิน 3,000 เหรียญ INT +10 และเศรษฐกิจเมืองพุ่งสูง',
        longTermPreview: 'จบสายเนื้อเรื่องในฐานะผู้ทรงอิทธิพลสูงสุดแห่งนีโอ-แบงค็อก',
        successOutcome: {
          statChanges: { money: 3000, int: 10, luck: 8, fame: 25, mood: 25, stress: 9 },
          setFlags: ['ending_calamity_energy_mogul'],
          worldChanges: { economy: 18, stability: 15, publicSafety: 15 },
          narrativeText: 'พลังงานสะอาดจากแกนมานาที่คุณพัฒนาขึ้นเปลี่ยนโฉมหน้า {locationName} ไปตลอดกาล พร้อมสร้างความมั่งคั่งมหาศาลแก่คุณ!'
        }
      }
    ]
  },

  // ============================================================================
  // HUNTER NAMED CHAIN 2: เพื่อนวัยเด็กผู้ตื่นพลัง — อาเรน (Section 5 Butterfly Chain)
  // Ages 12 -> 18 -> 26 -> 35 with strict requiresAliveNpcId: 'npc_friend_1'
  // ============================================================================
  {
    id: 'p2_hunter_aren_1',
    title: 'เพื่อนวัยเด็กผู้ตื่นพลัง: มอนสเตอร์หลุดเกตในซอยบ้านเกิด',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_aren_awakening',
    chainStep: 1,
    priority: 92,
    descriptionTemplate:
      'ในวัย {playerAge} ขณะที่คุณเดินกลับบ้านใน {locationName} กับ "{npcName}" เพื่อนสนิทวัยเด็ก จู่ๆ มอนสเตอร์หมาป่าเงาที่หลุดจากเกตระดับ E ก็กระโจนเข้าใส่ {npcName}!',
    requirements: {
      minAgeYears: 12,
      maxAgeYears: 14,
      requiresAliveNpcId: 'npc_friend_1'
    },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_aren1_save_friend',
        text: 'คว้าท่อนเหล็กพุ่งเข้าขวางและเสี่ยงชีวิตช่วยอาเรนจากคมเขี้ยวมอนสเตอร์',
        difficulty: 32,
        primaryStat: 'vit',
        secondaryStat: 'str',
        shortTermPreview: 'เสี่ยงได้รับบาดเจ็บ แต่ช่วยชีวิตอาเรนไว้ได้ (ความสัมพันธ์ +25)',
        longTermPreview: 'บันทึก Flag: saved_childhood_friend_aren — เปลี่ยนชะตาชีวิตของอาเรนในวัย 18, 26 และ 35 ปี',
        successOutcome: {
          statChanges: { str: 3, vit: 4, fame: 5, mood: 10 },
          setFlags: ['saved_childhood_friend_aren'],
          npcEffects: {
            role: 'friend',
            affectionDelta: 25,
            trustDelta: 30,
            addMemoryText: 'รอดชีวิตจากมอนสเตอร์หลุดเกตเพราะคุณเอาตัวเข้าแลก',
            addMemoryTag: 'saved_life'
          },
          scheduleConsequence: {
            delayMonths: 72, // ~Age 18
            description: 'อาเรนตื่นพลังเป็น Hunter และเดินทางมาหาคุณเพื่อชวนเข้าทีม',
            forcedEventId: 'p2_hunter_aren_2',
            requiredAliveNpcId: 'npc_friend_1'
          },
          narrativeText: 'คุณฟาดท่อนเหล็กสกัดหมาป่าเงาจนถอยร่นไปก่อนที่หน่วยฮันเตอร์ลาดตระเวนจะมาถึง {npcName} จับมือคุณแน่นและสาบานว่าจะไม่มีวันลืมบุญคุณครั้งนี้!'
        },
        failureOutcome: {
          statChanges: { hp: -20, vit: 3 },
          setFlags: ['saved_childhood_friend_aren'],
          npcEffects: {
            role: 'friend',
            affectionDelta: 30,
            trustDelta: 35,
            addMemoryText: 'คุณยอมรับบาดแผลฉกรรจ์เพื่อปกป้องชีวิตของเขาในวัย 12 ปี',
            addMemoryTag: 'saved_life'
          },
          scheduleConsequence: {
            delayMonths: 72,
            description: 'อาเรนตื่นพลังเป็น Hunter เพื่อปกป้องคุณตอบแทน',
            forcedEventId: 'p2_hunter_aren_2',
            requiredAliveNpcId: 'npc_friend_1'
          },
          lowHealthVariantText: 'แม้ร่างกายของคุณจะบอบช้ำหนักจนแทบยืนไม่ไหว แต่คุณก็ยังใช้ร่างบัง {npcName} ไว้จนหน่วยกู้ภัยมาถึง!',
          narrativeText: 'กรงเล็บมอนสเตอร์ฝากแผลลึกไว้ที่แขนของคุณ แต่ {npcName} รอดชีวิตมาได้อย่างปลอดภัยและจดจำความเสียสละของคุณไว้ในหัวใจ!'
        }
      },
      {
        id: 'c_aren1_call_patrol',
        text: 'รีบวิ่งไปกดสัญญาณเตือนภัยฉุกเฉินเรียกหน่วยลาดตระเวนสมาคม',
        difficulty: 20,
        primaryStat: 'agi',
        secondaryStat: 'sense',
        shortTermPreview: 'ปลอดภัยทั้งคู่ แต่ความตื่นเต้นทำให้ห่างเหินกันเล็กน้อย',
        longTermPreview: 'อาเรนตัดสินใจฝึกฝนด้วยตนเองเพื่อไม่เป็นภาระ (Path B)',
        successOutcome: {
          statChanges: { agi: 3, sense: 3 },
          setFlags: ['aren_survived_by_alarm'],
          npcEffects: {
            role: 'friend',
            affectionDelta: 8,
            addMemoryText: 'รอดจากมอนสเตอร์เพราะคุณไปเรียกหน่วยลาดตระเวนมาทันเวลา',
            addMemoryTag: 'alarm_rescue'
          },
          scheduleConsequence: {
            delayMonths: 72,
            description: 'อาเรนตื่นพลังเป็น Hunter สายอิสระและกลับมาพบคุณตอนอายุ 18',
            forcedEventId: 'p2_hunter_aren_2',
            requiredAliveNpcId: 'npc_friend_1'
          },
          narrativeText: 'ป้อมปืนอัตโนมัติและหน่วยฮันเตอร์มาถึงทันเวลา ช่วยชีวิต {npcName} ไว้ได้แบบเฉียดฉิว'
        }
      }
    ]
  },
  {
    id: 'p2_hunter_aren_2',
    title: 'เพื่อนวัยเด็กผู้ตื่นพลัง: การตื่นรู้ของอาเรนในวัย 18 ปี',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_aren_awakening',
    chainStep: 2,
    priority: 94,
    descriptionTemplate:
      'เมื่ออายุย่างเข้า 18 ปี "{npcName}" เพื่อนสมัยเด็กของคุณได้ตื่นพลังเป็นฮันเตอร์ระดับสูงอย่างน่าตกตะลึง! เขารีบเดินทางมาพบ {playerName} พร้อมยื่นข้อเสนอสำคัญ',
    requirements: {
      minAgeYears: 17,
      requiresAliveNpcId: 'npc_friend_1',
      prerequisiteEvents: ['p2_hunter_aren_1']
    },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_aren2_join_duo_team',
        text: 'จับมือร่วมทีมจู่โจมคู่หูกับอาเรนและออกลุยเกตสร้างชื่อเสียงด้วยกัน',
        difficulty: 45,
        primaryStat: 'str',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'ได้คู่หูร่วมปาร์ตี้ที่ไว้ใจได้ที่สุด (+STR, +FAME, +MONEY)',
        longTermPreview: 'ปูทางให้อาเรนก่อตั้งกิลด์ใหญ่ในวัย 26 ปีและเชิญคุณเป็นรองหัวหน้ากิลด์',
        successOutcome: {
          statChanges: { str: 6, agi: 5, fame: 14, money: 400 },
          setFlags: ['formed_team_with_aren'],
          npcEffects: {
            role: 'friend',
            affectionDelta: 20,
            trustDelta: 25,
            addMemoryText: 'ร่วมก่อตั้งทีมฮันเตอร์คู่หูออกพิชิตเกตด้วยกันตอนอายุ 18 ปี',
            addMemoryTag: 'hunter_partner'
          },
          scheduleConsequence: {
            delayMonths: 96, // ~Age 26
            description: 'อาเรนก้าวขึ้นเป็นผู้ก่อตั้งกิลด์ระดับแนวหน้าและเชิญคุณรับตำแหน่งรองหัวหน้ากิลด์',
            forcedEventId: 'p2_hunter_aren_3',
            makeNpcLeader: true,
            requiredAliveNpcId: 'npc_friend_1'
          },
          narrativeText: 'คุณและ {npcName} ประสานงานกันได้อย่างไร้ที่ติ กวาดล้างเกตระดับ C หลายแห่งรวดจนกลายเป็นคู่หูดาวรุ่งที่น่าจับตามองที่สุดใน {locationName}!'
        }
      },
      {
        id: 'c_aren2_friendly_rivalry',
        text: 'สนับสนุนอาเรนแต่เลือกเดินเส้นทางของตนเองเพื่อแข่งกันก้าวสู่จุดสูงสุด',
        difficulty: 0,
        shortTermPreview: 'ต่างคนต่างเติบโตในสายของตน (+INT, +SENSE, +MANA)',
        longTermPreview: 'พบกันอีกครั้งในฐานะผู้นำกิลด์พันธมิตรในวัย 26 ปี',
        successOutcome: {
          statChanges: { int: 5, sense: 5, mana: 5, fame: 10, stress: 5 },
          setFlags: ['aren_friendly_rival_path'],
          npcEffects: {
            role: 'friend',
            affectionDelta: 12,
            addMemoryText: 'ให้คำมั่นสัญญาว่าจะแข่งกันก้าวขึ้นเป็นฮันเตอร์แนวหน้าของประเทศ',
            addMemoryTag: 'rival_promise'
          },
          scheduleConsequence: {
            delayMonths: 96,
            description: 'อาเรนก่อตั้งกิลด์ใหญ่สำเร็จในวัย 26 ปีและติดต่อมาหาคุณ',
            forcedEventId: 'p2_hunter_aren_3',
            makeNpcLeader: true,
            requiredAliveNpcId: 'npc_friend_1'
          },
          narrativeText: '{npcName} ยิ้มรับคำท้าของคุณ ทั้งสองชนหมัดสัญญากันว่าจะไปพบกันอีกครั้งบนจุดสูงสุดของทำเนียบฮันเตอร์!'
        }
      }
    ]
  },
  {
    id: 'p2_hunter_aren_3',
    title: 'เพื่อนวัยเด็กผู้ตื่นพลัง: คำเชิญสู่ตำแหน่งรองหัวหน้ากิลด์ในวัย 26 ปี',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_aren_awakening',
    chainStep: 3,
    priority: 96,
    descriptionTemplate:
      'ในวัย 26 ปี "{npcName}" ที่คุณเคยช่วยชีวิตไว้เมื่อตอนอายุ 12 ได้ก้าวขึ้นเป็นหัวหน้ากิลด์ระดับ S แห่ง {locationName} เขาจัดงานแถลงข่าวใหญ่และเชิญ {playerName} ขึ้นรับตำแหน่งสำคัญ!',
    requirements: {
      minAgeYears: 24,
      requiresAliveNpcId: 'npc_friend_1',
      prerequisiteEvents: ['p2_hunter_aren_2']
    },
    weight: 98,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_aren3_accept_vice_master',
        text: 'รับตำแหน่งรองหัวหน้ากิลด์และบริหารกองกำลังจู่โจมร่วมกับอาเรน',
        difficulty: 0,
        shortTermPreview: 'ได้รับเงินปันผล 1,200 เหรียญ FAME +22 และอาเรนช่วยหนุนหลังทุกศึก',
        longTermPreview: 'เตรียมรับมือศึกใหญ่ปกป้องกิลด์ในวัย 35 ปี',
        successOutcome: {
          statChanges: { money: 1200, fame: 22, str: 5, int: 5, mood: 20, stress: 8 },
          setFlags: ['vice_guild_master_with_aren', 'guild_member'],
          npcEffects: {
            role: 'friend',
            affectionDelta: 20,
            trustDelta: 25,
            addMemoryText: 'ขึ้นดำรงตำแหน่งรองหัวหน้ากิลด์เคียงข้างกันในวัย 26 ปี',
            addMemoryTag: 'vice_guild_master'
          },
          scheduleConsequence: {
            delayMonths: 108, // ~Age 35
            description: 'กิลด์ของอาเรนเผชิญวิกฤต Red Gate ระดับ S ตอนอายุ 35 ปี',
            forcedEventId: 'p2_hunter_aren_4',
            requiredAliveNpcId: 'npc_friend_1'
          },
          narrativeText: 'เสียงปรบมือดังกึกก้องทั่วหอประชุม! {npcName} ประกาศต่อสื่อมวลชนว่าหากไม่มี {playerName} ในวันนั้น ก็ไม่มีกิลด์อันดับหนึ่งของเขาในวันนี้!'
        }
      },
      {
        id: 'c_aren3_independent_alliance',
        text: 'ลงนามเป็นพันธมิตรกิตติมศักดิ์โดยคงอิสรภาพในการออกสำรวจของคุณไว้',
        difficulty: 0,
        shortTermPreview: 'ได้รับทุนสนับสนุน 900 เหรียญ และยุทธภัณฑ์พิเศษจากกิลด์ของอาเรน',
        longTermPreview: 'ยังคงสายสัมพันธ์แน่นแฟ้นและพร้อมช่วยกิลด์ในยามวิกฤตวัย 35 ปี',
        successOutcome: {
          statChanges: { money: 900, fame: 18, agi: 6, sense: 6, mood: 15, hp: -5, stress: 4 },
          setFlags: ['allied_with_aren_guild'],
          scheduleConsequence: {
            delayMonths: 108,
            description: 'สัญญาณขอความช่วยเหลือฉุกเฉินจากกิลด์ของอาเรนในวัย 35 ปี',
            forcedEventId: 'p2_hunter_aren_4',
            requiredAliveNpcId: 'npc_friend_1'
          },
          narrativeText: '{npcName} เคารพการตัดสินใจของคุณและมอบบัตรผ่านสิทธิพิเศษระดับสูงสุดของกิลด์ให้คุณใช้ได้ตลอดเวลา!'
        }
      }
    ]
  },
  {
    id: 'p2_hunter_aren_4',
    title: 'เพื่อนวัยเด็กผู้ตื่นพลัง: ศึกกอบกู้กิลด์ของอาเรนในวัย 35 ปี',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_aren_awakening',
    chainStep: 4,
    priority: 99,
    descriptionTemplate:
      'ในวัย 35 ปี ทีมสำรวจหลักของ "{npcName}" ติดอยู่ใน Red Gate ระดับ S ที่เกิดความผิดปกติ! มีเพียง {playerName} เท่านั้นที่รู้รหัสคลื่นมานาของ {npcName} และสามารถบุกเข้าไปช่วยกอบกู้กิลด์ได้ทันเวลา!',
    requirements: {
      minAgeYears: 32,
      requiresAliveNpcId: 'npc_friend_1',
      prerequisiteEvents: ['p2_hunter_aren_3']
    },
    weight: 99,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_aren4_ending_dual_legends',
        text: '[ฉากจบ A] บุกทะลวง Red Gate เข้าไปประสานพลังกับอาเรนสังหารบอสระดับ S',
        difficulty: 62,
        primaryStat: 'str',
        secondaryStat: 'mana',
        combatCheck: true,
        shortTermPreview: 'ศึกประสานพลังครั้งประวัติศาสตร์ของสองเพื่อนรักวัยเด็ก',
        longTermPreview: 'จบสายเนื้อเรื่องอาเรน: ตำนานคู่หูฮันเตอร์ผู้พิทักษ์มหานคร',
        successOutcome: {
          statChanges: { str: 10, mana: 10, fame: 30, money: 2500, mood: 25 },
          setFlags: ['ending_aren_dual_legends'],
          npcEffects: {
            role: 'friend',
            affectionDelta: 30,
            trustDelta: 30,
            addMemoryText: 'บุกทะลวง Red Gate ระดับ S มาช่วยชีวิตเขาไว้เป็นครั้งที่สองในวัย 35 ปี',
            addMemoryTag: 'eternal_brotherhood'
          },
          worldChanges: { threatLevel: -18, publicSafety: 15, stability: 12 },
          narrativeText: 'เหมือนย้อนกลับไปเมื่อตอนอายุ 12 ปี คุณพุ่งเข้าขวางคมดาบของบอสและประสานพลังกับ {npcName} โค่นราชันย์น้ำแข็งลงได้! มิตรภาพของคุณทั้งสองถูกจารึกเป็นตำนานแห่งวงการฮันเตอร์!'
        },
        failureOutcome: {
          statChanges: { hp: -35, fame: 20, money: 1000 },
          setFlags: ['ending_aren_dual_legends'],
          narrativeText: 'แม้จะได้รับบาดเจ็บสาหัสจากการฝ่าม่านพายุหิมะใน Red Gate แต่คุณก็สามารถดึงตัว {npcName} และสมาชิกกิลด์ทั้งหมดออกมาได้อย่างปลอดภัย!'
        }
      },
      {
        id: 'c_aren4_ending_supreme_guild',
        text: '[ฉากจบ B] ทุ่มทรัพยากรเปิดเครื่องเจาะมิติช่วยเหลือทีมและขึ้นเป็นหัวหน้ากิลด์ร่วม',
        difficulty: 0,
        shortTermPreview: 'ช่วยชีวิตทุกคนอย่างปลอดภัย ได้รับเงินปันผล 2,000 เหรียญ และอำนาจบริหารสูงสุด',
        longTermPreview: 'จบสายเนื้อเรื่องอาเรน: ผู้นำร่วมแห่งกิลด์อันดับหนึ่งของเอเชีย',
        successOutcome: {
          statChanges: { money: 2000, int: 10, fame: 28, luck: 8, mood: 25, stress: 9 },
          setFlags: ['ending_aren_co_guild_master'],
          worldChanges: { economy: 15, stability: 15 },
          narrativeText: 'ประตูมิติถูกเจาะเปิดออกรับทีมของ {npcName} กลับสู่โลกอย่างปลอดภัย หลังจากวันนั้นคุณและอาเรนได้ปกครองกิลด์อันดับหนึ่งร่วมกันอย่างยิ่งใหญ่!'
        }
      }
    ]
  },

  // ============================================================================
  // HUNTER NAMED CHAIN 3: ความลับของสมาคม Hunter (chain_hunter_association_secret)
  // ============================================================================
  {
    id: 'p2_hunter_assoc_1',
    title: 'ความลับของสมาคม Hunter: แฟ้มคดีผู้ตื่นพลังที่สาบสูญ',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_association_secret',
    chainStep: 1,
    priority: 83,
    descriptionTemplate:
      'ระหว่างเข้าใช้ฐานข้อมูลของสมาคมใน {locationName} {playerName} พบไฟล์เข้ารหัสลับชื่อ "Project Eclipse" ซึ่งระบุว่าเกตระดับสูงบางแห่งถูกเหนี่ยวนำให้เปิดขึ้นโดยศูนย์วิจัยลับของผู้บริหารสมาคมบางคน!',
    requirements: { minAgeYears: 17, prerequisiteFlags: ['hunter_awakened'] },
    weight: 48,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_assoc1_decrypt_files',
        text: 'แอบคัดลอกไฟล์ลับออกมาถอดรหัสเพื่อเตรียมเปิดโปงความจริง',
        difficulty: 45,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'ได้ข้อมูลพิกัดห้องทดลองลับ (+INT, +SENSE)',
        longTermPreview: 'เข้าสู่เส้นทางผู้เปิดโปงความจริง (Path A)',
        successOutcome: {
          statChanges: { int: 6, sense: 5, stress: 5 },
          setFlags: ['assoc_secret_whistleblower'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'หน่วยเก็บกวาดเงาของกลุ่มผู้บริหารทุจริตเริ่มเคลื่อนไหว',
            forcedEventId: 'p2_hunter_assoc_2'
          },
          narrativeText: 'คุณดึงข้อมูลพิกัดห้องทดลองใต้ดินออกมาได้สำเร็จโดยไม่ทิ้งร่องรอยในระบบเซิร์ฟเวอร์!'
        }
      },
      {
        id: 'c_assoc1_internal_affairs',
        text: 'ส่งหลักฐานให้หน่วยตรวจสอบภายในที่ซื่อสัตย์เพื่อวางแผนจับกุมแบบลับๆ',
        difficulty: 40,
        primaryStat: 'sense',
        secondaryStat: 'agi',
        shortTermPreview: 'สร้างพันธมิตรในหน่วยข่าวกรองสมาคม (+SENSE, +FAME)',
        longTermPreview: 'เข้าสู่เส้นทางสายลับปฏิรูปสมาคม (Path B)',
        successOutcome: {
          statChanges: { sense: 6, agi: 4, fame: 8 },
          setFlags: ['assoc_secret_agent_path'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'ปฏิบัติการบุกทลายศูนย์วิจัยลับ Project Eclipse',
            forcedEventId: 'p2_hunter_assoc_2'
          },
          narrativeText: 'หัวหน้าหน่วยตรวจสอบภายในรับข้อมูลด้วยความตกตะลึง และแต่งตั้งให้คุณเป็นเจ้าหน้าที่พิเศษปฏิบัติการลับ!'
        }
      }
    ]
  },
  {
    id: 'p2_hunter_assoc_2',
    title: 'ความลับของสมาคม Hunter: ห้องทดลองเกตเทียมใต้ดิน',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_association_secret',
    chainStep: 2,
    priority: 89,
    descriptionTemplate:
      '{playerName} บุกเข้าไปถึงศูนย์วิจัยใต้ดินชานเมือง {locationName} และพบว่ากลุ่มผู้บริหารกบฏกำลังเดินเครื่องสร้างเกตเทียมเพื่อผูกขาดพลังงานหินมานา!',
    requirements: { minAgeYears: 19, prerequisiteEvents: ['p2_hunter_assoc_1'] },
    weight: 90,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_assoc2_destroy_reactor',
        text: 'บุกฝ่าหน่วยรบพิเศษเข้าฟันทำลายเตาปฏิกรณ์เกตเทียมโดยตรง',
        difficulty: 60,
        primaryStat: 'str',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'ปะทะกับฮันเตอร์รับจ้างของผู้บริหารกบฏ',
        longTermPreview: 'มุ่งสู่ฉากจบ: ผู้ชำระล้างสมาคมฮันเตอร์',
        successOutcome: {
          statChanges: { str: 7, agi: 6, fame: 18, money: 500 },
          setFlags: ['assoc_reactor_destroyed'],
          worldChanges: { manaOrDungeonAnomaly: -12, publicSafety: 10 },
          scheduleConsequence: {
            delayMonths: 18,
            description: 'การไต่สวนระดับชาติและการเลือกตั้งประธานสมาคมคนใหม่',
            forcedEventId: 'p2_hunter_assoc_3'
          },
          narrativeText: 'คุณโค่นหัวหน้าหน่วยรบเงาและฟันเตาปฏิกรณ์เกตเทียมจนหยุดทำงาน หยุดยั้งแผนการร้ายไว้ได้ทันท่วงที!'
        },
        failureOutcome: {
          statChanges: { hp: -28, vit: 3, fame: 10 },
          setFlags: ['assoc_reactor_destroyed'],
          scheduleConsequence: {
            delayMonths: 18,
            description: 'การปรับโครงสร้างครั้งใหญ่ของสมาคมฮันเตอร์',
            forcedEventId: 'p2_hunter_assoc_3'
          },
          narrativeText: 'แม้จะถูกอาวุธมานาโจมตีจนบาดเจ็บ แต่คุณก็ฝืนกดสวิตช์ตัดพลังงานฉุกเฉินของเตาปฏิกรณ์ได้สำเร็จ'
        }
      },
      {
        id: 'c_assoc2_broadcast_evidence',
        text: 'เจาะระบบถ่ายทอดสดภาพห้องทดลองและรายชื่อผู้บงการออกสู่สายตาสาธารณชน',
        difficulty: 54,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'สั่นสะเทือนวงการฮันเตอร์ทั้งประเทศ',
        longTermPreview: 'มุ่งสู่ฉากจบ: ประธานคณะกรรมการตรวจสอบอิสระ',
        successOutcome: {
          statChanges: { int: 8, sense: 6, fame: 22, money: 450 },
          setFlags: ['assoc_truth_broadcasted'],
          worldChanges: { stability: 8 },
          scheduleConsequence: {
            delayMonths: 18,
            description: 'มติมหาชนเรียกร้องให้คุณขึ้นนำการปฏิรูปสมาคมฮันเตอร์',
            forcedEventId: 'p2_hunter_assoc_3'
          },
          narrativeText: 'หน้าจอบิลบอร์ดทั่ว {locationName} แสดงหลักฐานความผิดของผู้บริหารทุจริต จนพวกเขาถูกจับกุมคาห้องประชุม!'
        }
      }
    ]
  },
  {
    id: 'p2_hunter_assoc_3',
    title: 'ความลับของสมาคม Hunter: การจัดระเบียบอำนาจครั้งใหม่',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_association_secret',
    chainStep: 3,
    priority: 95,
    descriptionTemplate:
      'หลังการกวาดล้างขั้วอำนาจเก่าในสมาคมฮันเตอร์สำเร็จ คณะกรรมการความมั่นคงแห่งชาติเสนอให้ {playerName} เลือกบทบาทใหม่ในการกำหนดทิศทางของสมาคม',
    requirements: { minAgeYears: 20, prerequisiteEvents: ['p2_hunter_assoc_2'] },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_assoc3_ending_chairman',
        text: '[ฉากจบ A] ก้าวขึ้นรับตำแหน่งผู้ตรวจการสูงสุดผู้มีอำนาจสั่งการเหนือทุกกิลด์',
        difficulty: 0,
        shortTermPreview: 'ได้รับเงินเดือนพิเศษ 1,800 เหรียญ FAME +28 และเกราะยุทธวิธีระดับ A',
        longTermPreview: 'จบสายเนื้อเรื่องความลับสมาคมในฐานะผู้กุมอำนาจสูงสุดของสมาคม',
        successOutcome: {
          statChanges: { money: 1800, fame: 28, int: 6, str: 6, mood: 20, stress: 9 },
          setFlags: ['ending_assoc_supreme_inspector'],
          grantEquipment: {
            id: 'eq_aegis_commander_suit',
            name: 'ชุดเกราะบัญชาการเอจิส-ซีโร่',
            description: 'ชุดเกราะนาโนมานาสำหรับผู้ตรวจการสูงสุดของสมาคมฮันเตอร์',
            slot: 'armor',
            rank: 'A',
            powerBonus: 110,
            statBonuses: { vit: 16, agi: 12, sense: 12 },
            value: 4400
          },
          narrativeText: 'ตราผู้ตรวจการสูงสุดประดับอยู่บนอกเสื้อของ {playerName} บัดนี้ไม่มีผู้ใดในสมาคมกล้าใช้อำนาจในทางมิชอบอีกต่อไป!'
        }
      },
      {
        id: 'c_assoc3_ending_shadow_broker',
        text: '[ฉากจบ B] เก็บเทคโนโลยีเกตเทียมไว้พัฒนาเป็นระบบฝึกซ้อมฮันเตอร์รุ่นใหม่',
        difficulty: 0,
        shortTermPreview: 'MANA +12, INT +10, เงิน 1,500 เหรียญ และลดภัยคุกคามโลก',
        longTermPreview: 'จบสายเนื้อเรื่องในฐานะผู้อยู่เบื้องหลังการยกระดับฮันเตอร์ทั้งประเทศ',
        successOutcome: {
          statChanges: { mana: 12, int: 10, money: 1500, fame: 22, mood: 20, hp: -5, stress: 7 },
          setFlags: ['ending_assoc_tech_pioneer'],
          worldChanges: { publicSafety: 15, threatLevel: -12, economy: 10 },
          narrativeText: 'คุณเปลี่ยนงานวิจัยมืดให้กลายเป็นศูนย์จำลองมิติฝึกซ้อม ช่วยให้ฮันเตอร์รุ่นใหม่ของ {locationName} แข็งแกร่งขึ้นอย่างก้าวกระโดด!'
        }
      }
    ]
  },

  // ============================================================================
  // HUNTER NAMED CHAIN 4: การแข่งขันระหว่างกิลด์ (chain_hunter_guild_rivalry)
  // ============================================================================
  {
    id: 'p2_hunter_guildwar_1',
    title: 'การแข่งขันระหว่างกิลด์: ศึกชิงสัมปทานเกตเพชรเม็ดงาม',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_guild_rivalry',
    chainStep: 1,
    priority: 82,
    descriptionTemplate:
      'เกตระดับสูงที่อุดมไปด้วยแร่มานาบริสุทธิ์ปรากฏขึ้นในเขตศูนย์กลางธุรกิจของ {locationName} กิลด์ใหญ่สองแห่งเปิดศึกแย่งชิงสิทธิ์การเข้าเคลียร์ และดึงตัว {playerName} เข้าสู่สมรภูมิชิงอำนาจ!',
    requirements: { minAgeYears: 17, prerequisiteFlags: ['hunter_awakened'] },
    weight: 50,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_gwar1_arena_champion',
        text: 'ลงประลองในฐานะตัวแทนเคลียร์เกตแข่งทำเวลาต่อหน้าสื่อมวลชน',
        difficulty: 46,
        primaryStat: 'agi',
        secondaryStat: 'str',
        combatCheck: true,
        shortTermPreview: 'โชว์ฝีมือการต่อสู้ความเร็วสูง (+AGI, +STR, +FAME)',
        longTermPreview: 'เข้าสู่เส้นทางแชมเปี้ยนศึกชิงเกต (Path A)',
        successOutcome: {
          statChanges: { agi: 6, str: 5, fame: 12, money: 350 },
          setFlags: ['guild_rivalry_arena_star'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'กิลด์คู่แข่งส่งยอดฝีมือมาท้าชิงสิทธิ์ดูแลเขตเศรษฐกิจ',
            forcedEventId: 'p2_hunter_guildwar_2'
          },
          narrativeText: 'คุณทำลายสถิติเวลาเคลียร์เกตลงอย่างราบคาบ เรียกเสียงฮือฮาจากสปอนเซอร์และผู้ชมทั่วประเทศ!'
        }
      },
      {
        id: 'c_gwar1_bidding_strategy',
        text: 'วางกลยุทธ์กว้านซื้อหุ้นและสิทธิ์ประมูลเกตตัดหน้ากิลด์คู่แข่ง',
        difficulty: 44,
        primaryStat: 'int',
        secondaryStat: 'luck',
        shortTermPreview: 'ทำกำไรจากส่วนต่างราคาหินมานา (+INT, +MONEY)',
        longTermPreview: 'เข้าสู่เส้นทางสงครามทุนและกลยุทธ์กิลด์ (Path B)',
        successOutcome: {
          statChanges: { int: 6, money: 550, fame: 8 },
          setFlags: ['guild_rivalry_financier'],
          grantSkillId: 'skill_finance',
          grantSkillExp: 55,
          scheduleConsequence: {
            delayMonths: 24,
            description: 'ศึกตัดสินความเป็นหนึ่งระหว่างกิลด์ใหญ่แห่งมหานคร',
            forcedEventId: 'p2_hunter_guildwar_2'
          },
          narrativeText: 'การอ่านเกมการเงินอันเฉียบขาดของคุณทำให้กิลด์คู่แข่งสูญเสียสัมปทานเหมืองมานาไปต่อหน้าต่อตา!'
        }
      }
    ]
  },
  {
    id: 'p2_hunter_guildwar_2',
    title: 'การแข่งขันระหว่างกิลด์: การปะทะในดันเจี้ยนทับซ้อน (Double Gate)',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_guild_rivalry',
    chainStep: 2,
    priority: 88,
    descriptionTemplate:
      'ระหว่างการแข่งขันเคลียร์เกต จู่ๆ มิติทั้งสองฝั่งก็ยุบรวมกันกลายเป็น Double Gate! ทีมของกิลด์คู่แข่งกำลังพ่ายแพ้และตกอยู่ในวงล้อมมอนสเตอร์ {playerName} ต้องตัดสินใจทันที!',
    requirements: { minAgeYears: 19, prerequisiteEvents: ['p2_hunter_guildwar_1'] },
    weight: 90,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_gwar2_rescue_rivals',
        text: 'บุกฝ่าฝูงมอนสเตอร์เข้าไปช่วยชีวิตทีมของกิลด์คู่แข่งและเคลียร์บอสร่วมกัน',
        difficulty: 58,
        primaryStat: 'str',
        secondaryStat: 'vit',
        combatCheck: true,
        shortTermPreview: 'ชนะใจฮันเตอร์ทั้งสองกิลด์ (+STR, +FAME)',
        longTermPreview: 'มุ่งสู่ฉากจบ: ผู้นำสหพันธ์กิลด์รวมใจ',
        successOutcome: {
          statChanges: { str: 6, vit: 6, fame: 20, money: 600 },
          setFlags: ['guild_rivalry_rescued_rivals'],
          scheduleConsequence: {
            delayMonths: 18,
            description: 'การประชุมควบรวมพันธมิตรกิลด์ใหญ่แห่งนีโอ-แบงค็อก',
            forcedEventId: 'p2_hunter_guildwar_3'
          },
          narrativeText: 'ความกล้าหาญและน้ำใจนักกีฬาของคุณทำให้หัวหน้าทีมกิลด์คู่แข่งยอมก้มศีรษะคารวะด้วยความเคารพจากใจจริง!'
        },
        failureOutcome: {
          statChanges: { hp: -26, fame: 12 },
          setFlags: ['guild_rivalry_rescued_rivals'],
          scheduleConsequence: {
            delayMonths: 18,
            description: 'การเจรจายุติศึกสายเลือดระหว่างกิลด์',
            forcedEventId: 'p2_hunter_guildwar_3'
          },
          narrativeText: 'คุณได้รับบาดเจ็บในการเปิดทางถอย แต่ก็ช่วยชีวิตฮันเตอร์ของกิลด์คู่แข่งออกมาได้ครบทุกคน'
        }
      },
      {
        id: 'c_gwar2_monopolize_boss',
        text: 'ฉวยจังหวะที่กิลด์คู่แข่งถอยร่น บุกเดี่ยวชิงสังหารบอสและยึดแกนมานาทั้งหมด',
        difficulty: 60,
        primaryStat: 'agi',
        secondaryStat: 'mana',
        combatCheck: true,
        shortTermPreview: 'ได้ทรัพยากรทั้งหมดแต่เพียงผู้เดียว (+MONEY 1,000)',
        longTermPreview: 'มุ่งสู่ฉากจบ: จักรพรรดิกิลด์ผู้ผูกขาดตลาดฮันเตอร์',
        successOutcome: {
          statChanges: { money: 1000, agi: 6, mana: 6, fame: 15 },
          setFlags: ['guild_rivalry_total_domination'],
          scheduleConsequence: {
            delayMonths: 18,
            description: 'พิธีเข้าเทคโอเวอร์กิจการของกิลด์คู่แข่งอย่างสมบูรณ์',
            forcedEventId: 'p2_hunter_guildwar_3'
          },
          narrativeText: 'คุณสังหารบอสและคว้าแกนมานาเกรดสูงสุดมาครองได้สำเร็จ ทิ้งให้กิลด์คู่แข่งต้องยอมรับความพ่ายแพ้อย่างสิ้นเชิง!'
        }
      }
    ]
  },
  {
    id: 'p2_hunter_guildwar_3',
    title: 'การแข่งขันระหว่างกิลด์: บัลลังก์แห่งวงการกิลด์ฮันเตอร์',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_guild_rivalry',
    chainStep: 3,
    priority: 94,
    descriptionTemplate:
      'ศึกการแข่งขันระหว่างกิลด์มาถึงบทสรุป {playerName} ก้าวขึ้นสู่จุดศูนย์กลางของอำนาจและสามารถกำหนดรูปแบบการปกครองของเครือข่ายกิลด์ใน {locationName}',
    requirements: { minAgeYears: 20, prerequisiteEvents: ['p2_hunter_guildwar_2'] },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_gwar3_ending_federation',
        text: '[ฉากจบ A] ก่อตั้งสหพันธ์กิลด์พันธมิตรเพื่อแบ่งปันข้อมูลเกตและช่วยเหลือซึ่งกันและกัน',
        difficulty: 0,
        shortTermPreview: 'FAME +28, เงินปันผล 1,400 เหรียญ และความปลอดภัยของเมืองเพิ่มขึ้นสูง',
        longTermPreview: 'จบสายเนื้อเรื่องในฐานะประธานสหพันธ์กิลด์ผู้เป็นที่รักของฮันเตอร์ทุกคน',
        successOutcome: {
          statChanges: { fame: 28, money: 1400, int: 6, vit: 6, mood: 20, stress: 8 },
          setFlags: ['ending_guild_rivalry_federation', 'guild_member'],
          worldChanges: { publicSafety: 15, stability: 12, economy: 10 },
          narrativeText: 'ยุคสมัยแห่งการแก่งแย่งสิ้นสุดลง ด้วยการนำของ {playerName} กิลด์ทั้งหมดใน {locationName} ได้รวมพลังเป็นหนึ่งเดียว!'
        }
      },
      {
        id: 'c_gwar3_ending_monopoly',
        text: '[ฉากจบ B] ควบรวมกิลด์คู่แข่งเข้าเป็นอาณาจักรธุรกิจฮันเตอร์ยักษ์ใหญ่แต่เพียงผู้เดียว',
        difficulty: 0,
        shortTermPreview: 'ได้รับเงินทุน 2,600 เหรียญ STR +8, INT +8 และอิทธิพลทางเศรษฐกิจสูงสุด',
        longTermPreview: 'จบสายเนื้อเรื่องในฐานะเจ้าพ่อกิลด์มหาอำนาจ',
        successOutcome: {
          statChanges: { money: 2600, str: 8, int: 8, fame: 22, mood: 20, stress: 7 },
          setFlags: ['ending_guild_rivalry_monopoly', 'guild_member'],
          worldChanges: { economy: 16, stability: -4 },
          narrativeText: 'ตึกระฟ้าสำนักงานใหญ่ของคุณตั้งตระหง่านเหนือใจกลาง {locationName} ในฐานะกิลด์มหาอำนาจที่ควบคุมสัมปทานเกตทั่วประเทศ!'
        }
      }
    ]
  },

  // ============================================================================
  // HUNTER NAMED CHAIN 5: Hunter ผู้ถูกประเมินพลังผิด (chain_hunter_misjudged_ranker)
  // ============================================================================
  {
    id: 'p2_hunter_misjudged_1',
    title: 'Hunter ผู้ถูกประเมินพลังผิด: ความผิดพลาดของเครื่องวัดมานา',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_misjudged_ranker',
    chainStep: 1,
    priority: 85,
    descriptionTemplate:
      'ระหว่างการตรวจวัดคลื่นพลังประจำปีที่ศูนย์สมาคม {locationName} เครื่องวัดมานารุ่นเก่าไม่สามารถอ่านค่าความถี่พิเศษของพลัง "{blessingName}" ในตัว {playerName} ได้ และแจ้งเตือนความผิดปกติแบบลับๆ!',
    requirements: { minAgeYears: 15, prerequisiteFlags: ['hunter_awakened'] },
    weight: 54,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_mis1_conceal_power',
        text: 'จงใจกดคลื่นพลังไว้ให้เครื่องแสดงผลต่ำกว่าความจริงเพื่อซ่อนคมในเงามืด',
        difficulty: 36,
        primaryStat: 'sense',
        secondaryStat: 'mana',
        shortTermPreview: 'ฝึกการควบคุมคลื่นมานาอย่างละเอียด (+SENSE, +MANA)',
        longTermPreview: 'เข้าสู่เส้นทางผู้เร้นกายนอกสายตา (Path A)',
        successOutcome: {
          statChanges: { sense: 7, mana: 6, agi: 4 },
          setFlags: ['false_ranker_hidden_fang'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'ทีมสำรวจที่คุณร่วมเดินทางเผชิญบอสลับที่ไม่มีใครคาดคิด',
            forcedEventId: 'p2_hunter_misjudged_2'
          },
          narrativeText: 'หน้าจอแสดงผลเพียงระดับพื้นฐาน ไม่มีใครรู้เลยว่าภายใต้ท่าทีธรรมดาของ {playerName} ซ่อนขุมพลังอันน่าสะพรึงกลัวไว้!'
        }
      },
      {
        id: 'c_mis1_push_limit',
        text: 'เร่งคลื่นพลังเต็มพิกัดจนผลึกของเครื่องวัดมานาแตกร้าวต่อหน้าเจ้าหน้าที่',
        difficulty: 40,
        primaryStat: 'mana',
        secondaryStat: 'str',
        shortTermPreview: 'ปลดล็อกขีดจำกัดพลังแฝง (+MANA, +STR, +FAME)',
        longTermPreview: 'เข้าสู่เส้นทางผู้ท้าทายระบบแรงก์ (Path B)',
        successOutcome: {
          statChanges: { mana: 8, str: 6, fame: 12 },
          setFlags: ['false_ranker_shattered_meter'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'กิลด์ใหญ่ส่งคนมาทดสอบพลังที่แท้จริงของคุณในดันเจี้ยนจริง',
            forcedEventId: 'p2_hunter_misjudged_2'
          },
          narrativeText: 'เสียงกระจกผลึกวัดพลังแตกร้าวดังสนั่น! เจ้าหน้าที่สมาคมอ้าปากค้างเมื่อเห็นค่าพลังที่พุ่งทะลุขีดจำกัดของเครื่อง!'
        }
      }
    ]
  },
  {
    id: 'p2_hunter_misjudged_2',
    title: 'Hunter ผู้ถูกประเมินพลังผิด: ห้องบอสลับที่ไม่มีในแผนที่',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_misjudged_ranker',
    chainStep: 2,
    priority: 90,
    descriptionTemplate:
      'ในการลงเกตที่สมาคมประเมินว่าเป็นเพียงระดับ C กลับปรากฏห้องโถงลับที่มีอัศวินอสูรระดับ A เฝ้าอยู่! ฮันเตอร์คนอื่นในทีมถูกกดดันจนขยับไม่ได้ เหลือเพียง {playerName} ที่ยังยืนหยัดอยู่!',
    requirements: { minAgeYears: 17, prerequisiteEvents: ['p2_hunter_misjudged_1'] },
    weight: 92,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_mis2_unleash_true_power',
        text: 'ปลดผนึกพลังที่แท้จริงทั้งหมด เข้าบดขยี้อัศวินอสูรระดับ A แบบตัวต่อตัว!',
        difficulty: 56,
        primaryStat: 'str',
        secondaryStat: 'mana',
        combatCheck: true,
        shortTermPreview: 'แสดงพลังที่แท้จริงช่วยชีวิตทุกคนในปาร์ตี้',
        longTermPreview: 'มุ่งสู่การประเมินแรงก์ใหม่ระดับประเทศ',
        successOutcome: {
          statChanges: { str: 8, mana: 8, agi: 6, fame: 18, money: 550 },
          setFlags: ['false_ranker_awakened_triumph'],
          scheduleConsequence: {
            delayMonths: 18,
            description: 'สมาคมฮันเตอร์เรียกตัวคุณเข้าพิธีประเมินระดับพลังพิเศษ',
            forcedEventId: 'p2_hunter_misjudged_3'
          },
          narrativeText: 'ทุกคนในทีมเบิกตากว้างเมื่อเห็น {playerName} ที่พวกเขาคิดว่าเป็นฮันเตอร์ธรรมดา ฟาดฟันบอสระดับ A ล้มลงในพริบตา!'
        },
        failureOutcome: {
          statChanges: { hp: -25, str: 4, mana: 4, fame: 10 },
          setFlags: ['false_ranker_awakened_triumph'],
          scheduleConsequence: {
            delayMonths: 18,
            description: 'ข่าวลือเรื่องพลังที่แท้จริงของคุณไปถึงหูประธานสมาคม',
            forcedEventId: 'p2_hunter_misjudged_3'
          },
          narrativeText: 'คุณแลกหมัดกับอัศวินอสูรจนเกราะของมันแหลกสลาย เปิดทางให้ทุกคนรอดชีวิตออกจากห้องบอสลับได้สำเร็จ!'
        }
      }
    ]
  },
  {
    id: 'p2_hunter_misjudged_3',
    title: 'Hunter ผู้ถูกประเมินพลังผิด: พิธีประเมินแรงก์ใหม่ต่อหน้าสาธารณชน',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_misjudged_ranker',
    chainStep: 3,
    priority: 95,
    descriptionTemplate:
      'ข่าวการโค่นบอสระดับสูงของคุณแพร่สะพัดไปทั่ว {locationName} สมาคมฮันเตอร์นำเครื่องวัดมานาควอนตัมรุ่นล่าสุดมาจัดพิธีประเมินระดับพลังใหม่ให้ {playerName}!',
    requirements: { minAgeYears: 18, prerequisiteEvents: ['p2_hunter_misjudged_2'] },
    weight: 96,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_mis3_ending_public_s_potential',
        text: '[ฉากจบ A] ปลดปล่อยออร่าเต็มพิกัดต่อหน้าสื่อมวลชนและรับการเลื่อนแรงก์พิเศษ',
        difficulty: 0,
        shortTermPreview: 'เลื่อนแรงก์ขึ้นอย่างน้อย Rank B ทันที, FAME +30 และรับโบนัส 1,600 เหรียญ',
        longTermPreview: 'จบสายเนื้อเรื่องในฐานะฮันเตอร์ผู้ตื่นรู้ซ้อน (Re-Awakened Legend)',
        successOutcome: {
          grantRank: 'B',
          statChanges: { str: 8, mana: 10, fame: 30, money: 1600, mood: 25, stress: 8 },
          setFlags: ['ending_false_ranker_superstar'],
          narrativeText: 'แสงแฟลชกล้องนับร้อยสว่างวาบเมื่อหน้าจอควอนตัมระบุระดับพลังที่แท้จริงของ {playerName}! คุณกลายเป็นซูเปอร์สตาร์คนใหม่ของวงการฮันเตอร์ทันที!'
        }
      },
      {
        id: 'c_mis3_ending_phantom_hunter',
        text: '[ฉากจบ B] ขอให้สมาคมปกปิดข้อมูลแรงก์จริงไว้ในแฟ้มลับระดับดำ (Black File)',
        difficulty: 0,
        shortTermPreview: 'AGI +10, SENSE +10, LUCK +10 และได้รับเครื่องประดับพรางมานาเกรด A',
        longTermPreview: 'จบสายเนื้อเรื่องในฐานะไพ่ตายลับสุดยอดของสมาคม',
        successOutcome: {
          statChanges: { agi: 10, sense: 10, luck: 10, money: 1200, mood: 20, fame: -3, stress: 6 },
          setFlags: ['ending_false_ranker_phantom'],
          grantEquipment: {
            id: 'eq_phantom_cloak_ring',
            name: 'แหวนพรางมิติไร้ลักษณ์',
            description: 'อุปกรณ์พิเศษที่ซ่อนคลื่นมานาและเพิ่มความแม่นยำในการโจมตีจุดตาย',
            slot: 'accessory',
            rank: 'A',
            powerBonus: 105,
            statBonuses: { agi: 16, sense: 16, luck: 10 },
            value: 4100
          },
          narrativeText: 'ในทะเบียนสาธารณะคุณยังคงเป็นฮันเตอร์ธรรมดา แต่ในแฟ้มลับสุดยอดของประธานสมาคม ชื่อของ {playerName} คือไพ่ตายอันดับหนึ่งของประเทศ!'
        }
      }
    ]
  },

  // ============================================================================
  // HUNTER NAMED CHAIN 6: วิกฤต Dungeon Break (chain_hunter_dungeon_break_crisis)
  // ============================================================================
  {
    id: 'p2_hunter_dbreak_1',
    title: 'วิกฤต Dungeon Break: เสียงไซเรนเตือนภัยกลางดึก',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_dungeon_break_crisis',
    chainStep: 1,
    priority: 87,
    descriptionTemplate:
      'เสียงไซเรนเตือนภัย Dungeon Break ดังสนั่นไปทั่ว {locationName}! เกตที่ซ่อนอยู่ใต้สถานีรถไฟใต้ดินเกิดการปะทุฉุกเฉิน ฝูงมอนสเตอร์นับร้อยกำลังทะลักขึ้นสู่ถนนสายหลัก!',
    requirements: { minAgeYears: 16, prerequisiteFlags: ['hunter_awakened'] },
    weight: 52,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_dbr1_hold_station',
        text: 'พุ่งลงไปยังทางเข้าสถานีรถไฟใต้ดินเพื่อตรึงกำลังสกัดฝูงมอนสเตอร์ด้วยตัวคนเดียว',
        difficulty: 50,
        primaryStat: 'str',
        secondaryStat: 'vit',
        combatCheck: true,
        shortTermPreview: 'ศึกตะลุมบอนสกัดคลื่นมอนสเตอร์ (+STR, +VIT, +FAME)',
        longTermPreview: 'เข้าสู่เส้นทางปราการมนุษย์ผู้ไม่ถอย (Path A)',
        successOutcome: {
          statChanges: { str: 6, vit: 6, fame: 15, money: 300 },
          setFlags: ['dbreak_held_frontline'],
          worldChanges: { publicSafety: 6 },
          scheduleConsequence: {
            delayMonths: 24,
            description: 'บอสผู้ควบคุมฝูงมอนสเตอร์ก้าวออกจากรอยแยกใต้ดิน',
            forcedEventId: 'p2_hunter_dbreak_2'
          },
          narrativeText: 'คุณยืนขวางบันไดทางขึ้นสถานีรถไฟใต้ดิน ฟาดฟันมอนสเตอร์ตัวแล้วตัวเล่าจนไม่มีตัวใดหลุดออกไปทำร้ายประชาชนได้เลย!'
        },
        failureOutcome: {
          statChanges: { hp: -25, vit: 4, fame: 8 },
          setFlags: ['dbreak_held_frontline'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'การปะทะระลอกที่สองของวิกฤต Dungeon Break',
            forcedEventId: 'p2_hunter_dbreak_2'
          },
          narrativeText: 'แม้จะถูกฝูงมอนสเตอร์รุมโจมตีจนบาดเจ็บ แต่คุณก็ซื้อเวลาจนหน่วยป้องกันเมืองมาตั้งแนวบาเรียปิดล้อมได้ทัน'
        }
      },
      {
        id: 'c_dbr1_rescue_trapped_train',
        text: 'ลอบเข้าทางอุโมงค์ซ่อมบำรุงเพื่อช่วยผู้โดยสารที่ติดอยู่ในขบวนรถไฟใต้ดิน',
        difficulty: 45,
        primaryStat: 'agi',
        secondaryStat: 'sense',
        shortTermPreview: 'ช่วยชีวิตพลเรือนนับร้อย (+AGI, +SENSE, +FAME)',
        longTermPreview: 'เข้าสู่เส้นทางหน่วยกู้ภัยทะลวงมิติ (Path B)',
        successOutcome: {
          statChanges: { agi: 6, sense: 6, fame: 16, mood: 12 },
          setFlags: ['dbreak_rescued_civilians'],
          worldChanges: { publicSafety: 8, stability: 5 },
          scheduleConsequence: {
            delayMonths: 24,
            description: 'การบุกเข้าปิดผนึกแกนกลางรอยแยกใต้สถานีรถไฟ',
            forcedEventId: 'p2_hunter_dbreak_2'
          },
          narrativeText: 'คุณนำทางผู้โดยสารกว่าสองร้อยคนฝ่าอุโมงค์มืดออกมาสู่พื้นดินได้อย่างปลอดภัย ท่ามกลางเสียงโห่ร้องด้วยความดีใจ!'
        }
      }
    ]
  },
  {
    id: 'p2_hunter_dbreak_2',
    title: 'วิกฤต Dungeon Break: จักรพรรดิแมงมุมเหล็กกล้ากลางสี่แยกมหานคร',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_dungeon_break_crisis',
    chainStep: 2,
    priority: 92,
    descriptionTemplate:
      'พื้นถนนใจกลาง {locationName} ยุบตัวลงพร้อมการปรากฏตัวของบอส Dungeon Break — จักรพรรดิแมงมุมเหล็กกล้า! ใยโลหะของมันกำลังตัดทำลายตึกระฟ้าและระบบไฟฟ้าของเมือง!',
    requirements: { minAgeYears: 18, prerequisiteEvents: ['p2_hunter_dbreak_1'] },
    weight: 92,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_dbr2_sever_core',
        text: 'ไต่ขึ้นไปบนยอดตึกระฟ้าแล้วกระโจนลงมาฟันผ่าแกนกลางของบอสจากกลางอากาศ',
        difficulty: 62,
        primaryStat: 'str',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'การโจมตีเสี่ยงตายจากยอดตึกระฟ้า',
        longTermPreview: 'มุ่งสู่ฉากจบ: อัศวินผู้พิทักษ์รัตติกาลแห่งนีโอ-แบงค็อก',
        successOutcome: {
          statChanges: { str: 8, agi: 8, fame: 24, money: 750 },
          setFlags: ['dbreak_boss_slain'],
          worldChanges: { threatLevel: -14, publicSafety: 12 },
          scheduleConsequence: {
            delayMonths: 18,
            description: 'พิธีสดุดีวีรชนผู้ยุติวิกฤต Dungeon Break กลางกรุง',
            forcedEventId: 'p2_hunter_dbreak_3'
          },
          narrativeText: 'คุณพุ่งดิ่งลงมาดุจดาวตก ฟาดอาวุธ {itemName} ผ่าทะลุเกราะเหล็กกล้าของบอสจนระเบิดเป็นจุณกลางสี่แยก!'
        },
        failureOutcome: {
          statChanges: { hp: -30, vit: 4, fame: 12 },
          setFlags: ['dbreak_boss_slain'],
          scheduleConsequence: {
            delayMonths: 18,
            description: 'การฟื้นฟูมหานครและมอบรางวัลผู้กอบกู้',
            forcedEventId: 'p2_hunter_dbreak_3'
          },
          narrativeText: 'แรงปะทะทำให้คุณกระเด็นกระแทกพื้นถนนจนบาดเจ็บ แต่แกนมานาของบอสก็ถูกทำลายลงอย่างสมบูรณ์!'
        }
      },
      {
        id: 'c_dbr2_mana_pulse_trap',
        text: 'เชื่อมต่อกระแสไฟฟ้าแรงสูงของสถานีรถไฟเข้ากับพลังมานาเพื่อช็อตทำลายบอส',
        difficulty: 56,
        primaryStat: 'int',
        secondaryStat: 'mana',
        shortTermPreview: 'ใช้สภาพแวดล้อมของเมืองเป็นอาวุธสังหารบอส',
        longTermPreview: 'มุ่งสู่ฉากจบ: ผู้บัญชาการระบบป้องกันภัยมหานคร',
        successOutcome: {
          statChanges: { int: 8, mana: 8, fame: 22, money: 700 },
          setFlags: ['dbreak_boss_electrocuted'],
          worldChanges: { threatLevel: -12, economy: 6 },
          scheduleConsequence: {
            delayMonths: 18,
            description: 'สภามหานครจัดพิธีมอบกุญแจเมืองและรางวัลเกียรติยศ',
            forcedEventId: 'p2_hunter_dbreak_3'
          },
          narrativeText: 'กระแสไฟฟ้าผสมมานานับล้านโวลต์แล่นผ่านใยโลหะของบอสเอง เผาผลาญจักรพรรดิแมงมุมเหล็กกล้าจนสิ้นฤทธิ์ในพริบตา!'
        }
      }
    ]
  },
  {
    id: 'p2_hunter_dbreak_3',
    title: 'วิกฤต Dungeon Break: กุญแจสู่มหานครและเกียรติยศนิรันดร์',
    world: 'hunter',
    category: 'chain',
    chainId: 'chain_hunter_dungeon_break_crisis',
    chainStep: 3,
    priority: 96,
    descriptionTemplate:
      'ประชาชนนับแสนมารวมตัวกันที่ลานกลางเมือง {locationName} เพื่อสดุดี {playerName} ผู้หยุดยั้งวิกฤต Dungeon Break ครั้งใหญ่ที่สุดของทศวรรษ!',
    requirements: { minAgeYears: 19, prerequisiteEvents: ['p2_hunter_dbreak_2'] },
    weight: 96,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_dbr3_ending_guardian_hero',
        text: '[ฉากจบ A] รับมอบกุญแจเมือง เกราะเหล็กไหลระดับ A และตำแหน่งผู้พิทักษ์มหานคร',
        difficulty: 0,
        shortTermPreview: 'ได้รับเกราะระดับ A (+115 พลังรบ) FAME +30 และเงินรางวัล 1,500 เหรียญ',
        longTermPreview: 'จบสายเนื้อเรื่องวิกฤต Dungeon Break ในฐานะวีรบุรุษขวัญใจประชาชน',
        successOutcome: {
          statChanges: { str: 8, vit: 10, fame: 30, money: 1500, mood: 25, hp: -6, stress: 7 },
          setFlags: ['ending_dbreak_city_guardian'],
          grantEquipment: {
            id: 'eq_arachnid_titanium_armor',
            name: 'เกราะไทเทเนียมจักรพรรดิแมงมุม',
            description: 'ชุดเกราะที่หลอมจากเปลือกโลหะของบอส Dungeon Break แข็งแกร่งดุจป้อมปราการ',
            slot: 'armor',
            rank: 'A',
            powerBonus: 115,
            statBonuses: { vit: 18, str: 14, agi: 10 },
            value: 4600
          },
          worldChanges: { publicSafety: 18, stability: 15 },
          narrativeText: 'รูปปั้นเกียรติยศของ {playerName} ถูกสร้างขึ้นหน้าสถานีกลางมหานคร ในฐานะฮันเตอร์ผู้ไม่เคยทอดทิ้งประชาชน!'
        }
      },
      {
        id: 'c_dbr3_ending_defense_director',
        text: '[ฉากจบ B] รับงบประมาณก่อตั้งศูนย์เตือนภัยและป้องกัน Dungeon Break อัจฉริยะ',
        difficulty: 0,
        shortTermPreview: 'ได้รับเงินทุน 2,200 เหรียญ INT +10, SENSE +10 และลดความเสี่ยงเกตปะทุทั่วเมือง',
        longTermPreview: 'จบสายเนื้อเรื่องในฐานะผู้อำนวยการศูนย์ป้องกันภัยพิบัติมิติ',
        successOutcome: {
          statChanges: { money: 2200, int: 10, sense: 10, fame: 26, mood: 25, stress: 9 },
          setFlags: ['ending_dbreak_defense_director'],
          worldChanges: { manaOrDungeonAnomaly: -20, publicSafety: 20, economy: 12 },
          narrativeText: 'ระบบเซ็นเซอร์ตรวจจับเกตใต้ดินที่คุณสร้างขึ้นทำให้ {locationName} กลายเป็นมหานครที่ปลอดภัยจาก Dungeon Break ที่สุดในโลก!'
        }
      }
    ]
  }
];
