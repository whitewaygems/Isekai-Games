import {
  MainStoryEndingDefinition,
  StoryNodeDefinition
} from '../types/game';

export const ISEKAI_ACT_TITLES: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: 'ACT 1 — ยุคแห่งการตื่นรู้และรอยร้าวผลึกโบราณ (The Awakening Era)',
  2: 'ACT 2 — อาณาจักรที่แตกร้าวและศึกชิงมงกุฎผลึก (The Fractured Kingdoms)',
  3: 'ACT 3 — เงามืดแห่งหุบเหวที่หวนคืน (The Rising Threat)',
  4: 'ACT 4 — มหาสงครามตัดสินชะตาทวีป (The Great Conflict)',
  5: 'ACT 5 — รุ่งอรุณแห่งศักราชใหม่ (The New Era)'
};

export const ISEKAI_MAIN_STORY_ENDINGS: MainStoryEndingDefinition[] = [
  {
    id: 'ending_isekai_unified_crown',
    worldId: 'isekai',
    title: 'อาณาจักรรวมเป็นหนึ่งภายใต้มงกุฎผลึก (Unified Crystal Empire)',
    subtitle: 'ทวีปเอลโดรารวมศูนย์อำนาจยุติสงครามแบ่งแยก',
    description:
      'อาณาจักรหลักในทวีปเอลโดราถูกรวมเข้าภายใต้ราชบัลลังก์มงกุฎผลึกเดียวกัน สงครามระหว่างมนุษย์ยุติลงและระบบบริหารจัดการมานาถูกจัดระเบียบใหม่ทั่วทั้งแผ่นดิน',
    historicalEpilogue:
      'หน้าประวัติศาสตร์จารึกว่าสงครามแห่งมงกุฎผลึกสิ้นสุดลงด้วยการสถาปนาจักรวรรดิรวมศูนย์ที่เข้มแข็ง',
    worldChanges: { stability: 22, economy: 16, threatLevel: -25, warTension: -40, publicSafety: 20 },
    setFlags: ['main_story_ended', 'ending_isekai_unified_crown']
  },
  {
    id: 'ending_isekai_peaceful_accord',
    worldId: 'isekai',
    title: 'สนธิสัญญาสันติภาพสามอาณาจักร (The Tri-Kingdom Peaceful Accord)',
    subtitle: 'หลายอาณาจักรอยู่ร่วมกันอย่างสงบและแบ่งปันผลึกพลัง',
    description:
      'ผ่านการทูตและการถ่วงดุลอำนาจ อาณาจักรทั้งสามและภาคีจอมเวทลงนามในสนธิสัญญาแบ่งปันผลึกดาราโดยไม่ต้องทำลายล้างกันเอง',
    historicalEpilogue:
      'ทวีปเอลโดราก้าวเข้าสู่ยุคทองแห่งการค้าและการทูตที่ทุกอาณาจักรเคารพอธิปไตยซึ่งกันและกัน',
    worldChanges: { stability: 25, economy: 24, threatLevel: -20, warTension: -35, publicSafety: 18 },
    setFlags: ['main_story_ended', 'ending_isekai_peaceful_accord']
  },
  {
    id: 'ending_isekai_abyss_triumph',
    worldId: 'isekai',
    title: 'รัตติกาลแห่งหุบเหวครองทวีป (Triumph of the Abyssal Sovereign)',
    subtitle: 'ฝ่ายอสูรและลัทธิเงามืดได้รับชัยชนะเหนืออาณาจักรมนุษย์',
    description:
      'ความแตกแยกของอาณาจักรมนุษย์และการสูญเสียแม่ทัพสำคัญทำให้กองทัพหุบเหวบุกยึดครองมงกุฎผลึกสำเร็จ เมืองหลวงหลายแห่งตกอยู่ใต้หมอกทมิฬ',
    historicalEpilogue:
      'ศักราชแห่งแสงสว่างดับสูญ มนุษยชาติต้องถอยร่นไปตั้งป้อมปราการตามชายขอบทวีปเพื่อรอวันกอบกู้',
    worldChanges: { stability: -28, economy: -25, threatLevel: 35, warTension: 20, publicSafety: -30 },
    setFlags: ['main_story_ended', 'ending_isekai_abyss_triumph']
  },
  {
    id: 'ending_isekai_endless_war',
    worldId: 'isekai',
    title: 'ยุคสมัยแห่งสงครามยืดเยื้อ (Era of the Shattered Frontlines)',
    subtitle: 'ไม่มีฝ่ายใดคว้าชัยเด็ดขาด โลกเข้าสู่ยุคสงครามยืดเยื้อ',
    description:
      'มงกุฎผลึกแตกออกเป็นเสี่ยงในสนามรบ ไม่มีอาณาจักรหรือกองทัพอสูรใดสามารถเผด็จศึกได้ ทวีปเอลโดราเข้าสู่ภาวะสงครามตัวแทนที่ยืดเยื้อยาวนาน',
    historicalEpilogue:
      'ทหารรับจ้างและกิลด์นักผจญภัยกลายเป็นอาชีพหลักในโลกที่แนวรบไม่เคยสงบนิ่ง',
    worldChanges: { stability: -12, economy: -10, threatLevel: 12, warTension: 25, publicSafety: -12 },
    setFlags: ['main_story_ended', 'ending_isekai_endless_war']
  },
  {
    id: 'ending_isekai_mana_equilibrium',
    worldId: 'isekai',
    title: 'การฟื้นฟูสมดุลชีพจรมานาโลก (Restoration of Mana Equilibrium)',
    subtitle: 'สมดุลพลังเวทถูกฟื้นฟูและรอยแยกหุบเหวถูกปิดผนึก',
    description:
      'ด้วยการผสานความรู้ของหอคอยจอมเวทและผู้พิทักษ์ พลังของมงกุฎผลึกถูกส่งคืนสู่ชีพจรโลก ชำระล้างการปนเปื้อนของหุบเหวให้สงบลงอย่างสมบูรณ์',
    historicalEpilogue:
      'ผืนแผ่นดินเอลโดรากลับมาอุดมสมบูรณ์ด้วยพลังเวทบริสุทธิ์อีกครั้ง',
    worldChanges: { stability: 28, economy: 18, threatLevel: -35, warTension: -25, publicSafety: 25 },
    setFlags: ['main_story_ended', 'ending_isekai_mana_equilibrium']
  },
  {
    id: 'ending_isekai_fading_magic',
    worldId: 'isekai',
    title: 'การสลายระบบเวทมนตร์โบราณ (The Twilight of High Magic)',
    subtitle: 'โลกสูญเสียระบบเวทมนตร์ระดับสูงเพื่อแลกกับการทำลายแกนหุบเหว',
    description:
      'เพื่อหยุดยั้งการปะทุของมงกุฎผลึกและจอมมาร แกนกลางเวทมนตร์โบราณถูกทำลายลง ส่งผลให้เวทมนตร์ระดับสูงเสื่อมสลายและโลกก้าวสู่ยุคเครื่องจักรและวิทยาการ',
    historicalEpilogue:
      'ยุคแห่งจอมเวทและจอมมารปิดฉากลง เปิดทางสู่ยุคแห่งช่างฝีมือและวิทยาการของมนุษย์ธรรมดา',
    worldChanges: { stability: 14, economy: 15, threatLevel: -40, warTension: -20, publicSafety: 16 },
    setFlags: ['main_story_ended', 'ending_isekai_fading_magic']
  },
  {
    id: 'ending_isekai_early_prevention',
    worldId: 'isekai',
    title: 'การยุติภัยคุกคามก่อนมหาสงคราม (Preemptive Seal of the Crown)',
    subtitle: 'ภัยคุกคามถูกยุติตั้งแต่ต้นก่อนลุกลามเป็นสงครามใหญ่',
    description:
      'แผนการปลุกชีพจอมมารและการลักลอบชิงผลึกโบราณถูกสกัดกั้นตั้งแต่ระยะเริ่มต้น ทำให้ทวีปเอลโดรารอดพ้นจากมหาสงครามล้างเผ่าพันธุ์',
    historicalEpilogue:
      'ประชาชนส่วนใหญ่ใช้ชีวิตต่อไปอย่างสงบสุขโดยแทบไม่ล่วงรู้เลยว่าโลกเฉียดใกล้หายนะเพียงใด',
    worldChanges: { stability: 20, economy: 20, threatLevel: -30, warTension: -30, publicSafety: 22 },
    setFlags: ['main_story_ended', 'ending_isekai_early_prevention']
  }
];

/**
 * PHASE 5 SECTION 3 & 14: ISEKAI MAIN STORY GRAPH
 * "สงครามแห่งมงกุฎผลึก" (18 Story Nodes across 5 Acts)
 */
export const ISEKAI_MAIN_STORY_NODES: StoryNodeDefinition[] = [
  // =====================================================
  // ACT 1 — THE AWAKENING ERA (Nodes 1 - 4)
  // =====================================================
  {
    id: 'ms_isekai_a1_n1_mana_tremor',
    arcId: 'main_isekai_crystal_crown',
    actNumber: 1,
    chapterId: 'act1_ch1',
    worldId: 'isekai',
    title: 'การสั่นพ้องของศิลาดาราและคลื่นมานาแปรปรวน',
    narrativeTemplates: {
      direct:
        'ระหว่างพิธีปลุกพรแห่งศิลาดาราใน {cityName} กระแสมานาใต้พิภพเกิดการสั่นพ้องอย่างรุนแรง นักบวชและจอมเวทตรวจพบคลื่นพลังโบราณที่เชื่อมโยงกับตำนาน "มงกุฎผลึก" และขอให้ผู้มีพรสวรรค์อย่าง {playerName} ร่วมตรวจสอบ!',
      supporter:
        'กระแสมานาใน {cityName} แปรปรวนหลังพิธีศิลาดารา หอคอยจอมเวทและกิลด์กำลังระดมทุนและเสบียงเพื่อส่งคณะสำรวจไปตรวจสอบรอยแยกมานา',
      observer:
        'เกิดปรากฏการณ์แสงออโรรามานาเหนือท้องฟ้า {cityName} ชาวเมืองต่างวิพากษ์วิจารณ์ถึงลางบอกเหตุแห่งการตื่นรู้ของขุมพลังโบราณ',
      unaware:
        'บรรยากาศใน {cityName} คึกคักขึ้นเล็กน้อยจากขบวนจอมเวทที่เดินทางผ่านเมือง'
    },
    actors: ['RESEARCH_LEADER', 'HERO_CANDIDATE'],
    locations: ['นครหลวงเอลโดรา'],
    prerequisites: {
      minAgeYears: 12,
      requiredFlags: ['isekai_blessing_awakened']
    },
    priority: 95,
    availableChoices: [
      {
        id: 'c_ms_ise_a1n1_investigate',
        text: 'อาสาเข้าร่วมคณะตรวจสอบรอยแยกชีพจรมานาโดยตรง',
        difficulty: 25,
        primaryStat: 'mana',
        secondaryStat: 'sense',
        shortTermPreview: 'ได้รับประสบการณ์เวทมนตร์และชื่อเสียง',
        longTermPreview: 'ค้นพบเบาะแสซากวิหารมงกุฎผลึกเร็วขึ้น',
        successOutcome: {
          statChanges: { mana: 4, sense: 3, fame: 6 },
          setFlags: ['ms_isekai_a1_investigated_mana', 'ms_player_joined_crystal_quest'],
          worldChanges: { stability: 2 },
          narrativeText:
            'คุณสัมผัสคลื่นความถี่ของศิลาดาราและช่วยหัวหน้านักวิจัยระบุพิกัดของซากวิหารโบราณได้สำเร็จ!'
        },
        failureOutcome: {
          statChanges: { mana: 2, hp: -8, stress: 5 },
          setFlags: ['ms_isekai_a1_investigated_mana'],
          narrativeText:
            'คลื่นมานาย้อนกลับทำให้คุณมึนงงเล็กน้อย แต่คณะสำรวจยังบันทึกข้อมูลเบื้องต้นไว้ได้'
        }
      },
      {
        id: 'c_ms_ise_a1n1_supply',
        text: 'สนับสนุนเวชภัณฑ์และเสบียงให้คณะสำรวจ (40 เหรียญ)',
        requirements: { minMoney: 40 },
        difficulty: 0,
        shortTermPreview: 'จ่าย 40 เหรียญ · ได้รับความเชื่อถือจากหอคอยจอมเวท',
        longTermPreview: 'คณะสำรวจมีความพร้อมสูงขึ้นในการค้นหาซากโบราณ',
        successOutcome: {
          statChanges: { money: -40, fame: 4, mood: 4 },
          setFlags: ['ms_isekai_a1_supplied_expedition'],
          worldChanges: { economy: 2 },
          narrativeText: 'การสนับสนุนของคุณช่วยให้คณะสำรวจออกเดินทางได้อย่างราบรื่น'
        }
      },
      {
        id: 'c_ms_ise_a1n1_observe',
        text: 'เฝ้าดูสถานการณ์และมุ่งมั่นฝึกฝนชีวิตประจำวันของตนเอง',
        difficulty: 0,
        shortTermPreview: 'ปลอดภัย · ไม่เสี่ยงอันตราย',
        longTermPreview: 'ปล่อยให้หอคอยจอมเวทดำเนินการสำรวจตามลำพัง',
        successOutcome: {
          statChanges: { int: 2, mood: 2, fame: -1 },
          narrativeText: 'คุณจดจำข่าวความผิดปกติของมานาไว้ในใจและใช้ชีวิตของตนต่อไป แม้จะพลาดโอกาสสร้างชื่อกับคณะสำรวจ'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_ise_a1n1_tower_survey',
        label: 'หอคอยจอมเวทตรวจพบคลื่นศิลาดารา',
        weight: 100,
        narrativeSummary:
          'หอคอยจอมเวทอาร์เคนตรวจพบความแปรปรวนของชีพจรมานาทั่วทวีปเอลโดราและเริ่มส่งทีมสำรวจออกค้นหาต้นตอ',
        worldChanges: { manaOrDungeonAnomaly: 8 },
        setFlags: ['ms_isekai_a1_mana_anomaly_detected'],
        historicalImpact: 'จุดเริ่มต้นของยุคความแปรปรวนแห่งชีพจรมานาในทวีปเอลโดรา'
      }
    ],
    consequences: {
      setFlags: ['ms_isekai_act1_started']
    },
    nextNodes: ['ms_isekai_a1_n2_ancient_ruins'],
    fallbackNodes: ['ms_isekai_a1_n2_ancient_ruins'],
    historicalImpact: 'คลื่นมานาโบราณตื่นขึ้นทั่วทวีปเอลโดรา'
  },
  {
    id: 'ms_isekai_a1_n2_ancient_ruins',
    arcId: 'main_isekai_crystal_crown',
    actNumber: 1,
    chapterId: 'act1_ch2',
    worldId: 'isekai',
    title: 'การค้นพบซากวิหารมงกุฎผลึกแห่งหุบเขาเวหา',
    narrativeTemplates: {
      direct:
        'ซากวิหารโบราณยุคปฐมกษัตริย์ปรากฏขึ้นกลางหุบเขาเวหา! ภายในมีจารึกกล่าวถึง "มงกุฎผลึก" ที่ควบคุมสมดุลเวทมนตร์ของโลก {playerName} ได้รับเชิญให้เข้าร่วมคุ้มกันการขุดค้น!',
      supporter:
        'กิลด์นักผจญภัยเปิดรับการสนับสนุนด้านยุทธปัจจัยสำหรับการขุดค้นซากวิหารมงกุฎผลึกที่เพิ่งค้นพบ',
      observer:
        'ข่าวการค้นพบซากวิหารโบราณและชิ้นส่วนผลึกเวทมนตร์แพร่สะพัดไปทั่วตลาดและโรงเตี๊ยมใน {cityName}',
      unaware:
        'ราคาแร่เวทมนตร์ในตลาดปรับตัวสูงขึ้นจากการค้นพบซากโบราณทางตอนเหนือ'
    },
    actors: ['RESEARCH_LEADER', 'HERO_CANDIDATE', 'GUILD_LEADER'],
    locations: ['หุบเขาเวหาและซากโบราณ'],
    prerequisites: {
      minAgeYears: 13,
      requiredResolvedNodes: ['ms_isekai_a1_n1_mana_tremor']
    },
    priority: 90,
    availableChoices: [
      {
        id: 'c_ms_ise_a1n2_guard_ruins',
        text: 'เข้าร่วมทีมคุ้มกันนักโบราณคดีและสำรวจห้องจารึกชั้นใน',
        difficulty: 32,
        primaryStat: 'str',
        secondaryStat: 'mana',
        shortTermPreview: 'ปะทะมอนสเตอร์เฝ้าซากโบราณ · รับส่วนแบ่งสมบัติ',
        longTermPreview: 'ได้ล่วงรู้ความลับของชิ้นส่วนมงกุฎผลึกก่อนฝ่ายอื่น',
        successOutcome: {
          statChanges: { money: 95, fame: 8, mana: 3 },
          setFlags: ['ms_isekai_ruins_tablet_decoded', 'ms_player_knows_crown_secret'],
          worldChanges: { economy: 3 },
          narrativeText:
            'คุณขับไล่อสูรศิลาและคุ้มกันการถอดรหัสแผ่นจารึกสำเร็จ ทำให้ทราบว่ามงกุฎผลึกคือผนึกกั้นหุบเหวทมิฬ!'
        },
        failureOutcome: {
          statChanges: { hp: -14, money: 30, fame: 3 },
          setFlags: ['ms_isekai_ruins_partially_explored'],
          narrativeText:
            'กับดักเวทโบราณทำงานจนทีมสำรวจต้องถอยร่น แต่ยังเก็บตัวอย่างผลึกออกมาได้บางส่วน'
        }
      },
      {
        id: 'c_ms_ise_a1n2_trade_relics',
        text: 'ลงทุนค้าขายเสบียงและรับซื้อวัตถุโบราณรอบค่ายสำรวจ (60 เหรียญ)',
        requirements: { minMoney: 60 },
        difficulty: 20,
        primaryStat: 'int',
        shortTermPreview: 'ลงทุน 60 เหรียญ · มีโอกาสทำกำไรการค้า 120 เหรียญหรือขาดทุนบางส่วน',
        longTermPreview: 'กระตุ้นเศรษฐกิจและสร้างเส้นสายกับกิลด์นักผจญภัย',
        successOutcome: {
          statChanges: { money: 60, int: 2, fame: 4 },
          setFlags: ['ms_isekai_merchant_ruins_backer'],
          worldChanges: { economy: 4 },
          narrativeText: 'ขบวนสินค้าของคุณทำกำไรงามจากการส่งเสบียงให้ค่ายสำรวจซากโบราณ!'
        },
        failureOutcome: {
          statChanges: { money: -30, stress: 4 },
          setFlags: ['ms_isekai_merchant_ruins_backer'],
          narrativeText: 'ขบวนเสบียงล่าช้าจากมอนสเตอร์ระหว่างทางจนขาดทุนเล็กน้อย แต่คุณยังสร้างเส้นสายไว้ในค่ายสำรวจได้'
        }
      },
      {
        id: 'c_ms_ise_a1n2_stay_away',
        text: 'หลีกเลี่ยงพื้นที่ซากโบราณที่มีอันตรายและทำงานในเมือง',
        difficulty: 0,
        shortTermPreview: 'ปลอดภัย · ไม่เสี่ยงกับดักโบราณ แต่พลาดโอกาสสร้างชื่อเสียง',
        longTermPreview: 'กิลด์นักผจญภัยและตัวแทนผู้กล้าเป็นผู้รับผิดชอบการสำรวจ',
        successOutcome: {
          statChanges: { vit: 2, fame: -1 },
          narrativeText: 'คุณเลือกทำงานในเมืองอย่างปลอดภัยและติดตามข่าวจากป้ายประกาศกิลด์'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_ise_a1n2_guild_excavation',
        label: 'กิลด์นักผจญภัยค้นพบจารึกมงกุฎผลึก',
        weight: 70,
        narrativeSummary:
          'กิลด์นักผจญภัยและหอคอยจอมเวทขุดพบแผ่นจารึกมงกุฎผลึกในหุบเขาเวหา จุดชนวนความสนใจจากราชสำนักทั้งสามอาณาจักร',
        worldChanges: { economy: 3, politicalTension: 6 },
        setFlags: ['ms_isekai_ruins_tablet_decoded'],
        historicalImpact: 'การค้นพบจารึกมงกุฎผลึกในหุบเขาเวหา'
      },
      {
        id: 'auto_ise_a1n2_cult_ambush',
        label: 'กลุ่มเงามืดลอบชิงชิ้นส่วนผลึกจากซากโบราณ',
        weight: 30,
        narrativeSummary:
          'กลุ่มบุคคลลึกลับบุกโจมตีค่ายสำรวจซากโบราณและชิงชิ้นส่วนผลึกปฐมกาลไปได้บางส่วน',
        worldChanges: { threatLevel: 6, publicSafety: -4 },
        setFlags: ['ms_isekai_cult_stole_first_shard'],
        historicalImpact: 'ชิ้นส่วนผลึกโบราณถูกโจรกรรมจากหุบเขาเวหา'
      }
    ],
    consequences: {},
    nextNodes: ['ms_isekai_a1_n3_resource_clash', 'ms_isekai_a1_n4_hero_emergence'],
    fallbackNodes: ['ms_isekai_a1_n3_resource_clash'],
    historicalImpact: 'ซากวิหารมงกุฎผลึกถูกเปิดเผยต่อโลก'
  },
  {
    id: 'ms_isekai_a1_n3_resource_clash',
    arcId: 'main_isekai_crystal_crown',
    actNumber: 1,
    chapterId: 'act1_ch3',
    worldId: 'isekai',
    title: 'ความขัดแย้งระหว่างชนชั้นและการผูกขาดเหมืองผลึกเวท',
    narrativeTemplates: {
      direct:
        'ขุนนางชั้นสูงสั่งปิดล้อมเหมืองผลึกเวทและรีดภาษีชาวบ้านเพื่อสะสมกำลังพล เกิดการประท้วงใหญ่ใน {cityName} และตัวแทนทั้งสองฝ่ายต่างต้องการให้ {playerName} เลือกข้าง!',
      supporter:
        'ความตึงเครียดเรื่องการผูกขาดผลึกเวททำให้ราคาสินค้าพุ่งสูง คุณสามารถเลือกบริจาคช่วยชาวบ้านหรือร่วมลงทุนกับสภาขุนนาง',
      observer:
        'ขุนนางและสมาคมพ่อค้าปะทะคารมอย่างรุนแรงเรื่องสิทธิ์การถือครองเหมืองผลึกเวทแห่งใหม่',
      unaware:
        'ภาษีผ่านทางและราคาหินเวทในตลาดปรับตัวสูงขึ้นจากคำสั่งของขุนนางท้องถิ่น'
    },
    actors: ['KINGDOM_RULER', 'POLITICAL_MEDIATOR'],
    locations: ['นครหลวงเอลโดรา', 'เมืองท่าการค้าเซฟีเรีย'],
    prerequisites: {
      minAgeYears: 14,
      requiredResolvedNodes: ['ms_isekai_a1_n2_ancient_ruins']
    },
    priority: 86,
    availableChoices: [
      {
        id: 'c_ms_ise_a1n3_mediate',
        text: 'เสนอตัวเป็นคนกลางเจรจาแบ่งปันผลประโยชน์เหมืองผลึกอย่างเป็นธรรม',
        difficulty: 35,
        primaryStat: 'int',
        secondaryStat: 'fame',
        shortTermPreview: 'ลดความตึงเครียดในเมือง · เพิ่มชื่อเสียง',
        longTermPreview: 'เสริมเสถียรภาพของอาณาจักรก่อนเข้าสู่ยุคความขัดแย้ง',
        successOutcome: {
          statChanges: { fame: 9, int: 3, mood: 5 },
          setFlags: ['ms_isekai_mine_compromise'],
          worldChanges: { stability: 6, economy: 5, warTension: -4 },
          narrativeText:
            'ข้อเสนอแบ่งสัดส่วนผลึกเวทของคุณได้รับการยอมรับจากทั้งสภาขุนนางและตัวแทนชาวเมือง!'
        },
        failureOutcome: {
          statChanges: { stress: 8, fame: -2 },
          worldChanges: { stability: -3, warTension: 4 },
          narrativeText: 'การเจรจาล้มเหลว ขุนนางสั่งใช้กำลังสลายการชุมนุมจนความตึงเครียดทวีความรุนแรง'
        }
      },
      {
        id: 'c_ms_ise_a1n3_aid_commoners',
        text: 'บริจาคเงินและเสบียงช่วยเหลือครอบครัวคนงานเหมือง (50 เหรียญ)',
        requirements: { minMoney: 50 },
        difficulty: 0,
        shortTermPreview: 'จ่าย 50 เหรียญ · ขวัญกำลังใจประชาชนเพิ่มขึ้น',
        longTermPreview: 'ได้รับแรงสนับสนุนจากภาคประชาชนในยามวิกฤต',
        successOutcome: {
          statChanges: { money: -50, fame: 7, mood: 6 },
          setFlags: ['ms_isekai_champion_of_commoners'],
          worldChanges: { publicSafety: 4, stability: 3 },
          narrativeText: 'ชาวเมืองยกย่องน้ำใจของคุณที่ยืนหยัดเคียงข้างผู้เดือดร้อน'
        }
      },
      {
        id: 'c_ms_ise_a1n3_side_nobles',
        text: 'ร่วมมือกับสภาขุนนางเพื่อรับสัมปทานขนส่งผลึกเวท',
        difficulty: 0,
        shortTermPreview: 'รับเงินตอบแทน 90 เหรียญ · ความตึงเครียดชนชั้นเพิ่มขึ้น',
        longTermPreview: 'สร้างอิทธิพลในราชสำนักแต่อาจสร้างความไม่พอใจให้ประชาชน',
        successOutcome: {
          statChanges: { money: 90, fame: 3 },
          setFlags: ['ms_isekai_allied_with_nobles'],
          worldChanges: { economy: 3, stability: -4, warTension: 5 },
          narrativeText: 'คุณได้รับสัมปทานขนส่งผลึกเวทที่สร้างกำไรก้อนโตท่ามกลางเสียงวิจารณ์ของชาวบ้าน'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_ise_a1n3_noble_monopoly',
        label: 'ขุนนางผูกขาดเหมืองผลึกและเพิ่มกำลังทหาร',
        weight: 65,
        narrativeSummary:
          'สภาขุนนางเข้าควบคุมเหมืองผลึกเวทหลักและเร่งสะสมอาวุธเวทมนตร์ สร้างความหวาดระแวงให้แก่อาณาจักรข้างเคียง',
        worldChanges: { warTension: 7, stability: -3, economy: 2 },
        setFlags: ['ms_isekai_noble_resource_monopoly'],
        historicalImpact: 'การผูกขาดเหมืองผลึกเวทจุดชนวนการสะสมอาวุธระหว่างอาณาจักร'
      },
      {
        id: 'auto_ise_a1n3_guild_arbitration',
        label: 'สมาคมการค้าและกิลด์ไกล่เกลี่ยข้อพิพาทเหมืองผลึก',
        weight: 35,
        narrativeSummary:
          'สมาคมพ่อค้าและกิลด์นักผจญภัยเข้าไกล่เกลี่ยข้อพิพาทเหมืองผลึก ทำให้การผลิตหินเวทดำเนินต่อไปได้',
        worldChanges: { stability: 3, economy: 4 },
        setFlags: ['ms_isekai_mine_compromise'],
        historicalImpact: 'ข้อตกลงการค้าผลึกเวทช่วยชะลอความขัดแย้งภายใน'
      }
    ],
    consequences: {},
    nextNodes: ['ms_isekai_a1_n4_hero_emergence'],
    fallbackNodes: ['ms_isekai_a1_n4_hero_emergence'],
    historicalImpact: 'ศึกชิงทรัพยากรผลึกเวทระหว่างชนชั้นและอาณาจักรเริ่มต้นขึ้น'
  },
  {
    id: 'ms_isekai_a1_n4_hero_emergence',
    arcId: 'main_isekai_crystal_crown',
    actNumber: 1,
    chapterId: 'act1_ch4',
    worldId: 'isekai',
    title: 'การปรากฏตัวของตัวแทนผู้กล้าและคำพยากรณ์มงกุฎผลึก',
    narrativeTemplates: {
      direct:
        'มหาวิหารหลวงประกาศคำพยากรณ์ถึงวิกฤตมงกุฎผลึกและเปิดคัดเลือก "ตัวแทนผู้กล้าแห่งยุคสมัย" {playerName} และเหล่ายอดฝีมือร่วมรุ่นต่างถูกจับตามองในฐานะผู้มีสิทธิ์แบกรับชะตาของทวีป!',
      supporter:
        'พิธีประกาศตัวแทนผู้กล้าจัดขึ้นอย่างยิ่งใหญ่ในนครหลวง คุณสามารถร่วมสนับสนุนยุทโธปกรณ์ให้แก่ผู้กล้าแห่งยุคสมัยได้',
      observer:
        'มหาวิหารประกาศรายชื่อตัวแทนผู้กล้าแห่งยุคสมัย ท่ามกลางความหวังและความกังวลของประชาชน',
      unaware:
        'เสียงระฆังจากมหาวิหารดังก้องไปทั่วเมืองเพื่อเฉลิมฉลองการแต่งตั้งตัวแทนผู้กล้าคนใหม่'
    },
    actors: ['HERO_CANDIDATE', 'KINGDOM_RULER', 'MILITARY_COMMANDER'],
    locations: ['นครหลวงเอลโดรา'],
    prerequisites: {
      minAgeYears: 15,
      anyOfResolvedNodes: ['ms_isekai_a1_n2_ancient_ruins', 'ms_isekai_a1_n3_resource_clash']
    },
    priority: 94,
    availableChoices: [
      {
        id: 'c_ms_ise_a1n4_claim_hero_mantle',
        text: 'ก้าวขึ้นท้าพิสูจน์พลังต่อหน้าศิลาพยากรณ์เพื่อรับตำแหน่งตัวแทนผู้กล้า!',
        difficulty: 45,
        primaryStat: 'mana',
        secondaryStat: 'str',
        combatCheck: true,
        shortTermPreview: 'หากสำเร็จจะได้รับการแต่งตั้งเป็นตัวแทนผู้กล้าแห่งทวีป',
        longTermPreview: 'มีบทบาทนำโดยตรงในการตัดสินชะตาสงครามมงกุฎผลึก',
        successOutcome: {
          statChanges: { fame: 18, mana: 4, str: 3, mood: 10 },
          setFlags: ['ms_player_is_hero_candidate', 'ms_isekai_act2_unlocked'],
          worldChanges: { stability: 5 },
          narrativeText:
            'แสงจากศิลาพยากรณ์พุ่งสว่างรับกับพลังในตัวคุณ! มหาวิหารและกิลด์ประกาศรับรองคุณเป็นหนึ่งในตัวแทนผู้กล้าแห่งยุคสมัย!'
        },
        failureOutcome: {
          statChanges: { fame: 4, mana: 2 },
          setFlags: ['ms_npc_is_primary_hero', 'ms_isekai_act2_unlocked'],
          narrativeText:
            'แม้พลังของคุณจะโดดเด่น แต่ศิลาพยากรณ์ได้เลือกตัวแทนร่วมรุ่นอีกคนเป็นผู้ถือครองตราผู้กล้าหลัก ส่วนคุณได้รับการยกย่องเป็นผู้พิทักษ์อิสระ'
        }
      },
      {
        id: 'c_ms_ise_a1n4_endorse_npc_hero',
        text: 'สนับสนุนตัวแทนผู้กล้าร่วมรุ่นและสร้างพันธมิตรที่แน่นแฟ้น',
        difficulty: 0,
        shortTermPreview: 'สร้างสายสัมพันธ์กับตัวแทนผู้กล้า · ได้รับความไว้วางใจ',
        longTermPreview: 'ตัวแทนผู้กล้า NPC จะแข็งแกร่งขึ้นในการรับมือวิกฤตยุคถัดไป',
        successOutcome: {
          statChanges: { fame: 6, mood: 6, stress: 4 },
          setFlags: ['ms_npc_is_primary_hero', 'ms_supported_npc_hero', 'ms_isekai_act2_unlocked'],
          npcEffects: {
            role: 'rival',
            affectionDelta: 15,
            trustDelta: 18,
            relationshipTagToAdd: 'Partner',
            addMemoryTag: 'supported_hero',
            addMemoryText: 'สนับสนุนการขึ้นรับตำแหน่งตัวแทนผู้กล้าแห่งยุคสมัย'
          },
          worldChanges: { stability: 4 },
          narrativeText:
            'คุณประกาศสนับสนุนตัวแทนผู้กล้าร่วมรุ่นอย่างเต็มกำลัง สร้างสายสัมพันธ์พันธมิตรที่จะส่งผลต่ออนาคตของทวีป!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_ise_a1n4_npc_hero_chosen',
        label: 'มหาวิหารแต่งตั้งตัวแทนผู้กล้าร่วมรุ่นขึ้นนำทัพ',
        weight: 100,
        narrativeSummary:
          'มหาวิหารหลวงแต่งตั้งตัวแทนผู้กล้าแห่งยุคสมัยอย่างเป็นทางการ ขณะที่ความขัดแย้งระหว่างสามอาณาจักรเริ่มปะทุเข้าสู่ยุคใหม่',
        worldChanges: { stability: 3, politicalTension: 8 },
        setFlags: ['ms_npc_is_primary_hero', 'ms_isekai_act2_unlocked'],
        historicalImpact: 'การแต่งตั้งตัวแทนผู้กล้าแห่งยุคสมัยและการก้าวเข้าสู่ยุคอาณาจักรแตกร้าว'
      }
    ],
    consequences: {
      advanceActTo: 2,
      setFlags: ['ms_isekai_act2_unlocked']
    },
    nextNodes: [
      'ms_isekai_a2_n1_noble_intrigue',
      'ms_isekai_a2_n2_kingdom_alliance_shift'
    ],
    fallbackNodes: ['ms_isekai_a2_n1_noble_intrigue'],
    historicalImpact: 'สิ้นสุดยุคแห่งการตื่นรู้และก้าวเข้าสู่ความขัดแย้งระหว่างอาณาจักร (ACT 2)'
  },

  // =====================================================
  // ACT 2 — THE FRACTURED KINGDOMS (Nodes 5 - 8)
  // =====================================================
  {
    id: 'ms_isekai_a2_n1_noble_intrigue',
    arcId: 'main_isekai_crystal_crown',
    actNumber: 2,
    chapterId: 'act2_ch1',
    worldId: 'isekai',
    title: 'ศึกชิงอำนาจในราชสำนักและแผนลอบสังหารทูตสันติภาพ',
    narrativeTemplates: {
      direct:
        'ขุนนางสายเหยี่ยววางแผนลอบโจมตีคณะทูตระหว่างอาณาจักรเพื่อจุดชนวนสงครามชิงมงกุฎผลึก! {playerName} ล่วงรู้แผนการและต้องตัดสินใจว่าจะเข้าขัดขวางหรือใช้โอกาสนี้เพื่อผลประโยชน์ของฝ่ายตน!',
      supporter:
        'เกิดความวุ่นวายทางการเมืองในนครหลวง คุณสามารถสนับสนุนหน่วยข่าวกรองของกิลด์เพื่อรักษาความสงบเรียบร้อยได้',
      observer:
        'ข่าวลือเรื่องแผนลอบสังหารคณะทูตทำให้บรรยากาศใน {cityName} ตึงเครียด ทหารตรวจตราเข้มงวดทุกประตูเมือง',
      unaware:
        'ทหารยามใน {cityName} เพิ่มกำลังตรวจตราตามถนนสายหลักอย่างเข้มงวด'
    },
    actors: ['KINGDOM_RULER', 'POLITICAL_MEDIATOR', 'ANTAGONIST'],
    locations: ['นครหลวงเอลโดรา'],
    prerequisites: {
      minAgeYears: 16,
      requiredResolvedNodes: ['ms_isekai_a1_n4_hero_emergence']
    },
    priority: 88,
    availableChoices: [
      {
        id: 'c_ms_ise_a2n1_foil_plot',
        text: 'เข้าคุ้มกันคณะทูตและเปิดโปงขุนนางสายเหยี่ยวที่อยู่เบื้องหลัง!',
        difficulty: 40,
        primaryStat: 'sense',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'ปะทะมือสังหาร · ได้รับบำเหน็จและเกียรติยศ',
        longTermPreview: 'ลดความตึงเครียดสงครามและเปิดทางสู่การเจรจาพันธมิตร',
        successOutcome: {
          statChanges: { fame: 12, money: 140, sense: 3 },
          setFlags: ['ms_isekai_envoy_saved'],
          worldChanges: { warTension: -10, stability: 7, publicSafety: 5 },
          narrativeText:
            'คุณสกัดกั้นมือสังหารได้ทันท่วงทีและยึดเอกสารลับที่มัดตัวขุนนางกบฏ ช่วยยับยั้งชนวนสงครามไว้ได้!'
        },
        failureOutcome: {
          statChanges: { hp: -20, stress: 10 },
          setFlags: ['ms_isekai_envoy_attacked'],
          worldChanges: { warTension: 12, stability: -6 },
          narrativeText:
            'คนร้ายจุดระเบิดเวทมนตร์ทำร้ายคณะทูตจนบาดเจ็บสาหัส ความสัมพันธ์ระหว่างอาณาจักรดิ่งลงเหวทันที!'
        }
      },
      {
        id: 'c_ms_ise_a2n1_fund_security',
        text: 'บริจาคเงินว่าจ้างหน่วยคุ้มกันกิลด์นักผจญภัยดูแลความปลอดภัย (80 เหรียญ)',
        requirements: { minMoney: 80 },
        difficulty: 0,
        shortTermPreview: 'จ่าย 80 เหรียญ · ลดความเสี่ยงเหตุรุนแรงในเมือง',
        longTermPreview: 'คณะทูตปลอดภัยและกิลด์มีอิทธิพลทางการเมืองสูงขึ้น',
        successOutcome: {
          statChanges: { money: -80, fame: 8 },
          setFlags: ['ms_isekai_envoy_saved'],
          worldChanges: { warTension: -6, publicSafety: 6 },
          narrativeText: 'กำลังเสริมจากกิลด์นักผจญภัยทำให้มือสังหารไม่กล้าลงมือ คณะทูตเดินทางกลับอย่างปลอดภัย'
        }
      },
      {
        id: 'c_ms_ise_a2n1_exploit_chaos',
        text: 'ฉวยโอกาสเก็งกำไรเสบียงสงครามท่ามกลางวิกฤตการทูต',
        difficulty: 0,
        shortTermPreview: 'รับกำไร 150 เหรียญ · ความตึงเครียดสงครามพุ่งสูง',
        longTermPreview: 'เร่งให้สงครามระหว่างอาณาจักรปะทุเร็วขึ้น',
        successOutcome: {
          statChanges: { money: 150, int: 2 },
          setFlags: ['ms_isekai_envoy_attacked', 'ms_war_profiteer'],
          worldChanges: { warTension: 10, stability: -5 },
          narrativeText: 'คุณกอบโกยกำไรจากการค้ายุทธปัจจัยขณะที่ความขัดแย้งทางการทูตลุกลามบานปลาย'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_ise_a2n1_envoy_ambushed',
        label: 'คณะทูตถูกลอบโจมตีจนการเจรจาล่มสลาย',
        weight: 60,
        narrativeSummary:
          'คณะทูตสันติภาพถูกลอบโจมตีอย่างปริศนาในนครหลวง อาณาจักรทั้งสามต่างกล่าวโทษซึ่งกันและกันและเริ่มเคลื่อนพลประชิดชายแดน',
        worldChanges: { warTension: 12, stability: -6, politicalTension: 12 },
        setFlags: ['ms_isekai_envoy_attacked'],
        historicalImpact: 'คดีลอบโจมตีคณะทูตทำลายความไว้เนื้อเชื่อใจระหว่างอาณาจักร'
      },
      {
        id: 'auto_ise_a2n1_mediator_saves_talks',
        label: 'ผู้ไกล่เกลี่ยทางการเมืองสกัดแผนลอบสังหารคณะทูต',
        weight: 40,
        narrativeSummary:
          'หน่วยข่าวกรองและผู้ไกล่เกลี่ยสามารถสกัดกั้นแผนลอบสังหารคณะทูตไว้ได้หวุดหวิด แม้ความระแวงระหว่างราชสำนักจะยังคงอยู่',
        worldChanges: { stability: 3, warTension: -4 },
        setFlags: ['ms_isekai_envoy_saved'],
        historicalImpact: 'แผนลอบสังหารทูตถูกสกัดกั้นโดยหน่วยข่าวกรองของอาณาจักร'
      }
    ],
    consequences: {},
    nextNodes: ['ms_isekai_a2_n2_kingdom_alliance_shift', 'ms_isekai_a2_n3_guild_politicized'],
    fallbackNodes: ['ms_isekai_a2_n2_kingdom_alliance_shift'],
    historicalImpact: 'ความขัดแย้งทางการเมืองในราชสำนักทวีความรุนแรง'
  },
  {
    id: 'ms_isekai_a2_n2_kingdom_alliance_shift',
    arcId: 'main_isekai_crystal_crown',
    actNumber: 2,
    chapterId: 'act2_ch2',
    worldId: 'isekai',
    title: 'การเคลื่อนทัพชายแดนและการจัดตั้งพันธมิตรชิงผลึก',
    narrativeTemplates: {
      direct:
        'กองทัพแห่งอาณาจักรเอลโดราและจักรวรรดิอัศวินโซลาริสเคลื่อนพลประชิดพรมแดนเพื่อแย่งชิงสิทธิ์เหนือดินแดนผลึกโบราณ แม่ทัพใหญ่ต้องการผู้มีความสามารถอย่าง {playerName} ร่วมกำหนดยุทธศาสตร์!',
      supporter:
        'กองทัพกำลังต้องการเสบียง อาวุธ และเวชภัณฑ์จำนวนมากเพื่อตรึงกำลังตามแนวชายแดน',
      observer:
        'ขบวนทหารม้าและรถศึกเคลื่อนผ่าน {cityName} มุ่งหน้าสู่ชายแดนอย่างต่อเนื่อง',
      unaware:
        'ชายฉกรรจ์และช่างตีเหล็กในเมืองถูกเกณฑ์ไปช่วยงานราชการทหารมากขึ้น'
    },
    actors: ['MILITARY_COMMANDER', 'KINGDOM_RULER'],
    locations: ['ป้อมปราการศิลาทมิฬ', 'นครหลวงเอลโดรา'],
    prerequisites: {
      minAgeYears: 17,
      requiredResolvedNodes: ['ms_isekai_a1_n4_hero_emergence']
    },
    priority: 87,
    availableChoices: [
      {
        id: 'c_ms_ise_a2n2_join_vanguard',
        text: 'เข้าร่วมทัพหน้าในฐานะที่ปรึกษาศึกเพื่อป้องปรามการรุกราน',
        difficulty: 42,
        primaryStat: 'str',
        secondaryStat: 'int',
        combatCheck: true,
        shortTermPreview: 'สร้างผลงานทางการทหาร · รับเบี้ยหวัด 160 เหรียญ',
        longTermPreview: 'รักษาดุลอำนาจชายแดนและได้รับความไว้วางใจจากแม่ทัพ',
        successOutcome: {
          statChanges: { money: 160, fame: 11, str: 3 },
          setFlags: ['ms_isekai_border_stabilized'],
          worldChanges: { publicSafety: 5, warTension: -5, stability: 4 },
          narrativeText:
            'การวางแนวป้องกันที่เฉียบคมของคุณทำให้กองทัพฝ่ายตรงข้ามไม่กล้าเปิดฉากรุกข้ามพรหมแดน!'
        },
        failureOutcome: {
          statChanges: { hp: -18, money: 50, stress: 8 },
          worldChanges: { warTension: 8 },
          narrativeText: 'เกิดการปะทะย่อยที่แนวชายแดนจนทั้งสองฝ่ายได้รับความเสียหายและตรึงกำลังคุมเชิงกันต่อ'
        }
      },
      {
        id: 'c_ms_ise_a2n2_diplomatic_mission',
        text: 'เดินทางไปเจรจาข้อตกลงเขตปลอดทหารร่วมกับผู้แทนสหพันธรัฐซิลวาเนีย',
        difficulty: 38,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'ใช้สติปัญญาเจรจา · ลดโอกาสเกิดสงครามเต็มรูปแบบ',
        longTermPreview: 'ปูทางสู่สนธิสัญญาความร่วมมือสามอาณาจักรในอนาคต',
        successOutcome: {
          statChanges: { fame: 10, int: 4 },
          setFlags: ['ms_isekai_trilateral_seed_planted'],
          worldChanges: { warTension: -10, economy: 5 },
          narrativeText: 'คุณช่วยร่างข้อตกลงเขตกันชนที่ทุกฝ่ายยอมรับได้ ช่วยผ่อนคลายวิกฤตชายแดนลงอย่างมาก!'
        },
        failureOutcome: {
          statChanges: { stress: 6 },
          worldChanges: { warTension: 5 },
          narrativeText: 'แม่ทัพสายเหยี่ยวปฏิเสธข้อตกลงเขตปลอดทหารและยังคงตรึงกำลังต่อไป'
        }
      },
      {
        id: 'c_ms_ise_a2n2_neutral',
        text: 'รักษาความเป็นกลางและดูแลความปลอดภัยของครอบครัวในเมือง',
        difficulty: 0,
        shortTermPreview: 'ปลอดภัย · ไม่เข้าไปพัวพันการเมืองระดับประเทศ',
        longTermPreview: 'แม่ทัพและผู้ปกครองอาณาจักรตัดสินใจตามดุลอำนาจจริง',
        successOutcome: {
          statChanges: { mood: 3, vit: 2, fame: -2 },
          narrativeText: 'คุณดูแลครอบครัวและกิจการของตนอย่างรอบคอบท่ามกลางกระแสข่าวการเคลื่อนทัพ แม้จะลดบทบาทในสายตาชนชั้นนำลง'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_ise_a2n2_border_standoff',
        label: 'กองทัพสามอาณาจักรตั้งค่ายประจันหน้าตามแนวชายแดน',
        weight: 100,
        narrativeSummary:
          'กองทัพของเอลโดราและโซลาริสตรึงกำลังประจันหน้ากันตามแนวป้อมปราการชายแดนเพื่อแย่งชิงแหล่งผลึกเวท',
        worldChanges: { warTension: 8, economy: -3 },
        setFlags: ['ms_isekai_border_standoff_active'],
        historicalImpact: 'วิกฤตการณ์เผชิญหน้าทางทหารตามแนวพรมแดนสามอาณาจักร'
      }
    ],
    consequences: {},
    nextNodes: ['ms_isekai_a2_n3_guild_politicized', 'ms_isekai_a2_n4_crystal_seizure'],
    fallbackNodes: ['ms_isekai_a2_n4_crystal_seizure'],
    historicalImpact: 'กองทัพของอาณาจักรต่างๆ เคลื่อนพลประชิดพรมแดน'
  },
  {
    id: 'ms_isekai_a2_n3_guild_politicized',
    arcId: 'main_isekai_crystal_crown',
    actNumber: 2,
    chapterId: 'act2_ch3',
    worldId: 'isekai',
    title: 'กิลด์นักผจญภัยถูกดึงเข้าสู่เกมการเมืองระดับอาณาจักร',
    narrativeTemplates: {
      direct:
        'ราชสำนักยื่นคำขาดให้กิลด์นักผจญภัยส่งมอบสิทธิ์การสำรวจดันเจี้ยนผลึกและขึ้นตรงต่อกองทัพ หัวหน้ากิลด์เรียกประชุมสมาชิกระดับแนวหน้ารวมถึง {playerName} เพื่อกำหนดจุดยืน!',
      supporter:
        'กิลด์นักผจญภัยกำลังเผชิญแรงกดดันทางการเมืองและต้องการแรงสนับสนุนเพื่อรักษาความเป็นอิสระ',
      observer:
        'เกิดข้อถกเถียงอย่างเผ็ดร้อนในศาลาว่าการกิลด์เรื่องการรักษาความเป็นกลางของนักผจญภัย',
      unaware:
        'ภารกิจในกระดานกิลด์หลายรายการถูกเปลี่ยนเป็นภารกิจราชการทหาร'
    },
    actors: ['GUILD_LEADER', 'KINGDOM_RULER'],
    locations: ['นครหลวงเอลโดรา'],
    prerequisites: {
      minAgeYears: 18,
      anyOfResolvedNodes: ['ms_isekai_a2_n1_noble_intrigue', 'ms_isekai_a2_n2_kingdom_alliance_shift']
    },
    priority: 85,
    availableChoices: [
      {
        id: 'c_ms_ise_a2n3_defend_guild_autonomy',
        text: 'สนับสนุนให้กิลด์รักษาความเป็นอิสระเพื่อปกป้องประชาชนทุกอาณาจักร',
        difficulty: 35,
        primaryStat: 'fame',
        secondaryStat: 'int',
        shortTermPreview: 'กิลด์คงความเป็นกลาง · ได้รับความเคารพจากนักผจญภัย',
        longTermPreview: 'กิลด์สามารถทำหน้าที่ประสานงานข้ามอาณาจักรเมื่อภัยอสูรมาถึง',
        successOutcome: {
          statChanges: { fame: 10, mood: 6 },
          setFlags: ['ms_isekai_guild_independent'],
          worldChanges: { publicSafety: 6, stability: 4 },
          narrativeText:
            'เสียงสนับสนุนของคุณช่วยให้หัวหน้ากิลด์ยืนหยัดรักษาความเป็นอิสระจากเกมการเมืองของขุนนางได้สำเร็จ!'
        },
        failureOutcome: {
          statChanges: { stress: 5 },
          setFlags: ['ms_isekai_guild_conscripted'],
          worldChanges: { warTension: 5 },
          narrativeText: 'แรงกดดันจากราชสำนักทำให้กิลด์จำต้องยอมส่งนักผจญภัยบางส่วนเข้าสังกัดกองทัพ'
        }
      },
      {
        id: 'c_ms_ise_a2n3_align_guild_with_crown',
        text: 'เสนอให้กิลด์จับมือกับราชสำนักเพื่อแลกกับงบประมาณและอาวุธเวท',
        difficulty: 0,
        shortTermPreview: 'รับเงินอุดหนุน 120 เหรียญ · กองทัพแข็งแกร่งขึ้น',
        longTermPreview: 'เพิ่มอำนาจทางทหารของอาณาจักรแต่เพิ่มความระแวงจากต่างแดน',
        successOutcome: {
          statChanges: { money: 120, fame: 5, str: 2 },
          setFlags: ['ms_isekai_guild_conscripted'],
          worldChanges: { warTension: 7, economy: 3 },
          narrativeText: 'กิลด์ลงนามรับงบประมาณจากราชสำนักและเตรียมพร้อมสำหรับการศึกครั้งใหญ่'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_ise_a2n3_guild_stays_neutral',
        label: 'กิลด์นักผจญภัยประกาศจุดยืนเป็นกลาง',
        weight: 60,
        narrativeSummary:
          'หัวหน้ากิลด์นักผจญภัยประกาศรักษาความเป็นกลางทางการเมือง โดยมุ่งเน้นการปราบมอนสเตอร์และคุ้มครองพลเรือนเป็นหลัก',
        worldChanges: { publicSafety: 4, stability: 2 },
        setFlags: ['ms_isekai_guild_independent'],
        historicalImpact: 'กิลด์นักผจญภัยประกาศความเป็นอิสระจากการเมืองของราชสำนัก'
      },
      {
        id: 'auto_ise_a2n3_guild_drafted',
        label: 'กิลด์นักผจญภัยถูกดึงเข้าร่วมแนวรบของอาณาจักร',
        weight: 40,
        narrativeSummary:
          'ราชสำนักออกพระราชกฤษฎีกาเกณฑ์นักผจญภัยระดับสูงเข้าร่วมกองกำลังพิทักษ์ผลึกหลวง',
        worldChanges: { warTension: 6 },
        setFlags: ['ms_isekai_guild_conscripted'],
        historicalImpact: 'กิลด์นักผจญภัยถูกผนวกรวมเข้ากับยุทธศาสตร์ทหารของอาณาจักร'
      }
    ],
    consequences: {},
    nextNodes: ['ms_isekai_a2_n4_crystal_seizure'],
    fallbackNodes: ['ms_isekai_a2_n4_crystal_seizure'],
    historicalImpact: 'บทบาทของกิลด์นักผจญภัยในวิกฤตการเมืองถูกกำหนดขึ้น'
  },
  {
    id: 'ms_isekai_a2_n4_crystal_seizure',
    arcId: 'main_isekai_crystal_crown',
    actNumber: 2,
    chapterId: 'act2_ch4',
    worldId: 'isekai',
    title: 'วิกฤตการชิงผลึกมหาเวทและการปะทุของรอยแยกปฐมกาล',
    narrativeTemplates: {
      direct:
        'ระหว่างที่กองทัพของแต่ละอาณาจักรปะทะกันเพื่อแย่งชิง "ผลึกมหาเวทแกนกลาง" ลัทธิเงามืดแห่งหุบเหวได้ฉวยโอกาสกระตุ้นผลึกจนเกิดรอยแยกทมิฬขึ้นกลางสมรภูมิ! {playerName} ต้องตัดสินใจรับมือ!',
      supporter:
        'เกิดเหตุปะทุของผลึกมหาเวทที่แนวชายแดน กิลด์และมหาวิหารกำลังระดมความช่วยเหลือฉุกเฉินเพื่อสกัดกั้นมอนสเตอร์หุบเหว',
      observer:
        'ท้องฟ้าทางทิศเหนือเปลี่ยนเป็นสีม่วงเข้มจากเหตุปะทุของผลึกมหาเวท ข่าวการปรากฏตัวของกองทัพอสูรสร้างความตื่นตระหนกไปทั่ว {cityName}',
      unaware:
        'แผ่นดินไหวเบาๆ และประกายแสงสีม่วงที่ขอบฟ้าเป็นสัญญาณว่าวิกฤตครั้งใหม่ได้เริ่มขึ้นแล้ว'
    },
    actors: ['HERO_CANDIDATE', 'ANTAGONIST', 'MILITARY_COMMANDER'],
    locations: ['ป้อมปราการศิลาทมิฬ', 'หุบเขาเวหาและซากโบราณ'],
    prerequisites: {
      minAgeYears: 19,
      anyOfResolvedNodes: [
        'ms_isekai_a2_n1_noble_intrigue',
        'ms_isekai_a2_n2_kingdom_alliance_shift',
        'ms_isekai_a2_n3_guild_politicized'
      ]
    },
    priority: 95,
    availableChoices: [
      {
        id: 'c_ms_ise_a2n4_stabilize_core',
        text: 'เสี่ยงชีวิตเข้าผนึกคลื่นพลังของผลึกมหาเวทและสกัดผู้นำลัทธิเงามืด!',
        difficulty: 48,
        primaryStat: 'mana',
        secondaryStat: 'vit',
        combatCheck: true,
        shortTermPreview: 'การต่อสู้เสี่ยงอันตราย · ลดความรุนแรงของรอยแยกหุบเหว',
        longTermPreview: 'ชะลอการตื่นของจอมมารและเปิดโอกาสให้ยุติวิกฤตได้เร็วขึ้น',
        successOutcome: {
          statChanges: { fame: 16, mana: 5, money: 180, hp: -12 },
          setFlags: ['ms_isekai_core_partially_contained', 'ms_isekai_act3_unlocked'],
          worldChanges: { threatLevel: 6, stability: 4 },
          narrativeText:
            'คุณปะทะกับสาวกลัทธิเงามืดและช่วยตรึงผนึกผลึกมหาเวทไว้ได้ครึ่งหนึ่ง แม้รอยแยกหุบเหวจะเริ่มเปิดออกแต่ความเสียหายถูกจำกัดวงไว้ได้!'
        },
        failureOutcome: {
          statChanges: { hp: -28, stress: 12, fame: 6 },
          setFlags: ['ms_isekai_core_shattered', 'ms_isekai_act3_unlocked'],
          worldChanges: { threatLevel: 18, stability: -10, dungeonActivity: 15 },
          narrativeText:
            'แรงระเบิดจากผลึกมหาเวทซัดคุณกระเด็น รอยแยกหุบเหวฉีกออกกว้างและปลดปล่อยกลิ่นอายอสูรโบราณกระจายไปทั่วทวีป!'
        }
      },
      {
        id: 'c_ms_ise_a2n4_evacuate_troops',
        text: 'นำกำลังคุ้มกันการถอนทัพและช่วยเหลือผู้บาดเจ็บออกจากพื้นที่ปะทุ',
        difficulty: 28,
        primaryStat: 'vit',
        secondaryStat: 'agi',
        shortTermPreview: 'รักษาชีวิตทหารและนักผจญภัยจำนวนมาก',
        longTermPreview: 'กองทัพยังคงรักษากำลังพลหลักไว้รับมือภัยคุกคามใน ACT 3',
        successOutcome: {
          statChanges: { fame: 12, vit: 3, mood: 6 },
          setFlags: ['ms_isekai_army_preserved', 'ms_isekai_act3_unlocked'],
          worldChanges: { publicSafety: 5, threatLevel: 12 },
          narrativeText:
            'คุณนำขบวนคุ้มกันผู้บาดเจ็บถอนตัวพ้นรัศมีรอยแยกได้อย่างปลอดภัย รักษากำลังพลสำคัญของอาณาจักรไว้ได้!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_ise_a2n4_rift_eruption',
        label: 'ผลึกมหาเวทปะทุเปิดรอยแยกหุบเหวโบราณ',
        weight: 100,
        narrativeSummary:
          'การแย่งชิงผลึกมหาเวทระหว่างอาณาจักรถูกลัทธิเงามืดแทรกแซงจนผลึกเกิดการปะทุ เปิดรอยแยกหุบเหวและปลุกภัยคุกคามระดับโลกขึ้นอีกครั้ง',
        worldChanges: { threatLevel: 15, dungeonActivity: 14, stability: -8 },
        setFlags: ['ms_isekai_core_shattered', 'ms_isekai_act3_unlocked'],
        crisisDelta: {
          crisisProgressDelta: 25,
          transitionToState: 'EMERGING'
        },
        historicalImpact: 'อุบัติการณ์ผลึกมหาเวทปะทุเปิดฉากยุคภัยคุกคามแห่งหุบเหว (ACT 3)'
      }
    ],
    consequences: {
      advanceActTo: 3,
      spawnCrisisId: 'crisis_isekai_crystal_abyss',
      setFlags: ['ms_isekai_act3_unlocked']
    },
    nextNodes: [
      'ms_isekai_a3_n1_monster_surge',
      'ms_isekai_a3_n2_crystal_truth_revealed'
    ],
    fallbackNodes: ['ms_isekai_a3_n1_monster_surge'],
    historicalImpact: 'รอยแยกหุบเหวเปิดออกและทวีปเอลโดราเข้าสู่ ACT 3 — The Rising Threat'
  },

  // =====================================================
  // ACT 3 — THE RISING THREAT (Nodes 9 - 12)
  // =====================================================
  {
    id: 'ms_isekai_a3_n1_monster_surge',
    arcId: 'main_isekai_crystal_crown',
    actNumber: 3,
    chapterId: 'act3_ch1',
    worldId: 'isekai',
    title: 'คลื่นอสูรหุบเหวทะลักและการขยายตัวของเขตมลพิษมานา',
    narrativeTemplates: {
      direct:
        'ฝูงมอนสเตอร์ที่แปดเปื้อนพลังหุบเหวบุกโจมตีเมืองชายแดนและเส้นทางการค้า กิลด์นักผจญภัยและกองทัพประกาศระดมพลฉุกเฉิน {playerName} ต้องเลือกวิธีรับมือกับคลื่นอสูรครั้งนี้!',
      supporter:
        'แนวป้องกันเมืองกำลังต้องการเสบียง อาวุธ และยาฟื้นฟูจำนวนมากเพื่อต้านทานคลื่นมอนสเตอร์จากหุบเหว',
      observer:
        'ผู้อพยพจากหมู่บ้านรอบนอกหลั่งไหลเข้าสู่ {cityName} พร้อมเรื่องเล่าถึงฝูงอสูรตาแดงที่ดุร้ายกว่าปกติ',
      unaware:
        'กำแพงเมืองถูกเสริมความแข็งแกร่งและมีประกาศห้ามออกนอกเขตกำแพงหลังพระอาทิตย์ตก'
    },
    actors: ['CRISIS_RESPONDER', 'GUILD_LEADER', 'HERO_CANDIDATE'],
    locations: ['ป้อมปราการศิลาทมิฬ', 'นครหลวงเอลโดรา'],
    prerequisites: {
      minAgeYears: 20,
      requiredResolvedNodes: ['ms_isekai_a2_n4_crystal_seizure']
    },
    priority: 90,
    availableChoices: [
      {
        id: 'c_ms_ise_a3n1_frontline_defense',
        text: 'ออกศึกแนวหน้าเพื่อกวาดล้างฝูงอสูรและปิดผนึกรอยแยกย่อย',
        difficulty: 46,
        primaryStat: 'str',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'ต่อสู้ศึกหนัก · รับรางวัลปราบอสูร 200 เหรียญ',
        longTermPreview: 'เพิ่มความคืบหน้าการรับมือวิกฤตโลก (Response Progress)',
        successOutcome: {
          statChanges: { money: 200, fame: 14, str: 3 },
          setFlags: ['ms_isekai_surge_repelled'],
          worldChanges: { threatLevel: -8, publicSafety: 8, stability: 5 },
          narrativeText:
            'คุณสังหารจ่าฝูงอสูรหุบเหวและช่วยหน่วยกิลด์ตั้งค่ายกลป้องกันเมืองชายแดนไว้ได้อย่างมั่นคง!'
        },
        failureOutcome: {
          statChanges: { hp: -24, stress: 10, fame: 4 },
          worldChanges: { threatLevel: 6, publicSafety: -5 },
          narrativeText:
            'ฝูงอสูรมีจำนวนมหาศาลจนแนวหน้าต้องถอยร่นมาตั้งรับที่กำแพงชั้นใน คุณได้รับบาดเจ็บจากการคุ้มกันแนวหลัง'
        }
      },
      {
        id: 'c_ms_ise_a3n1_refugee_relief',
        text: 'จัดตั้งศูนย์พักพิงและส่งเสบียงช่วยเหลือผู้อพยพและหน่วยป้องกัน (100 เหรียญ)',
        requirements: { minMoney: 100 },
        difficulty: 0,
        shortTermPreview: 'จ่าย 100 เหรียญ · รักษาเสถียรภาพเมืองและขวัญกำลังใจ',
        longTermPreview: 'ลดความสูญเสียของพลเรือนและเสริมความแข็งแกร่งให้แนวหลัง',
        successOutcome: {
          statChanges: { money: -100, fame: 11, mood: 8 },
          setFlags: ['ms_isekai_refugee_patron'],
          worldChanges: { stability: 7, publicSafety: 6, economy: 3 },
          narrativeText: 'ความช่วยเหลือของคุณทำให้ผู้อพยพหลายร้อยครอบครัวมีที่พักพิงและอาหารประทังชีวิตในยามวิกฤต'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_ise_a3n1_guilds_hold_line',
        label: 'กิลด์นักผจญภัยและตัวแทนผู้กล้าสกัดคลื่นอสูรระลอกแรก',
        condition: { minFactionPower: 65 },
        weight: 60,
        narrativeSummary:
          'กิลด์นักผจญภัยร่วมกับตัวแทนผู้กล้าระดมกำลังสกัดกั้นคลื่นมอนสเตอร์ที่แนวป้อมปราการศิลาทมิฬไว้ได้',
        worldChanges: { threatLevel: -4, publicSafety: 4 },
        crisisDelta: { responseProgressDelta: 18, crisisProgressDelta: 8, transitionToState: 'ESCALATING' },
        historicalImpact: 'การสกัดกั้นคลื่นอสูรหุบเหวระลอกแรกที่แนวป้อมปราการชายแดน'
      },
      {
        id: 'auto_ise_a3n1_monster_overrun',
        label: 'ฝูงอสูรตีฝ่าแนวป้องกันชายแดนขยายพื้นที่อันตราย',
        weight: 40,
        narrativeSummary:
          'ฝูงอสูรหุบเหวบุกทะลวงป้อมชายแดนหลายแห่ง ทำให้พื้นที่อันตรายขยายตัวเข้าใกล้เขตเมืองหลัก',
        worldChanges: { threatLevel: 10, publicSafety: -8, economy: -6 },
        crisisDelta: { crisisProgressDelta: 22, responseProgressDelta: 6, transitionToState: 'ESCALATING' },
        historicalImpact: 'พื้นที่มลพิษมานาและฝูงอสูรขยายตัวรุกคืบเข้าสู่เขตอาณาจักร'
      }
    ],
    consequences: {},
    nextNodes: ['ms_isekai_a3_n2_crystal_truth_revealed', 'ms_isekai_a3_n3_demon_lord_awakens'],
    fallbackNodes: ['ms_isekai_a3_n2_crystal_truth_revealed'],
    historicalImpact: 'คลื่นมอนสเตอร์จากหุบเหวคุกคามความมั่นคงของทวีปเอลโดรา'
  },
  {
    id: 'ms_isekai_a3_n2_crystal_truth_revealed',
    arcId: 'main_isekai_crystal_crown',
    actNumber: 3,
    chapterId: 'act3_ch2',
    worldId: 'isekai',
    title: 'ความลับของมงกุฎผลึกโบราณและต้นกำเนิดจอมมาร',
    narrativeTemplates: {
      direct:
        'หัวหน้านักวิจัยแห่งหอคอยจอมเวทค้นพบความจริงอันน่าตระหนกว่า "มงกุฎผลึก" ไม่ใช่อาวุธสำหรับครองโลก แต่เป็นกุญแจควบคุมการไหลเวียนมานาที่หากถูกใช้ในสงครามจะทำให้ผนึกจอมมารพังทลาย! {playerName} ได้รับเชิญให้ร่วมตัดสินใจว่าจะใช้ความรู้นี้อย่างไร!',
      supporter:
        'หอคอยจอมเวทต้องการทุนวิจัยและผู้คุ้มกันเพื่อเผยแพร่รายงานความจริงเรื่องมงกุฎผลึกไปยังผู้นำทุกอาณาจักร',
      observer:
        'หอคอยจอมเวทออกแถลงการณ์เตือนทุกอาณาจักรให้หยุดใช้ชิ้นส่วนมงกุฎผลึกเป็นอาวุธสงคราม',
      unaware:
        'เหล่านักปราชญ์และจอมเวทในเมืองต่างจับกลุ่มถกเถียงเรื่องตำนานปฐมกษัตริย์กันอย่างเคร่งเครียด'
    },
    actors: ['RESEARCH_LEADER', 'POLITICAL_MEDIATOR'],
    locations: ['นครหลวงเอลโดรา', 'หุบเขาเวหาและซากโบราณ'],
    prerequisites: {
      minAgeYears: 20,
      requiredResolvedNodes: ['ms_isekai_a2_n4_crystal_seizure']
    },
    priority: 89,
    isSecretUntilDiscovered: false,
    availableChoices: [
      {
        id: 'c_ms_ise_a3n2_research_purification',
        text: 'ร่วมค้นคว้าพิธีกรรม "ฟื้นฟูสมดุลชีพจรมานา" เพื่อปิดผนึกรอยแยกโดยไม่เกิดสงคราม',
        difficulty: 44,
        primaryStat: 'int',
        secondaryStat: 'mana',
        shortTermPreview: 'ค้นพบวิธีแก้ไขวิกฤตที่ต้นเหตุ',
        longTermPreview: 'ปลดล็อกเส้นทางยุติวิกฤตด้วยสมดุลพลังเวทหรือการปิดผนึกก่อนสงครามใหญ่',
        successOutcome: {
          statChanges: { int: 4, mana: 4, fame: 12 },
          setFlags: ['ms_isekai_equilibrium_ritual_known', 'ms_player_knows_crown_secret'],
          worldChanges: { stability: 6, threatLevel: -5 },
          narrativeText:
            'คุณและหัวหน้านักวิจัยถอดรหัสค่ายกลปฐมกษัตริย์สำเร็จ ค้นพบวิธีคืนพลังมงกุฎผลึกสู่ชีพจรโลกโดยไม่ต้องทำสงคราม!'
        },
        failureOutcome: {
          statChanges: { int: 2, stress: 6 },
          setFlags: ['ms_isekai_shard_breaker_known'],
          narrativeText:
            'แม้จะยังไม่สามารถสร้างค่ายกลฟื้นฟูที่สมบูรณ์ได้ แต่คุณค้นพบวิธีทำลายแกนผลึกเพื่อตัดท่อส่งพลังของหุบเหวในยามฉุกเฉิน'
        }
      },
      {
        id: 'c_ms_ise_a3n2_publish_warning',
        text: 'นำหลักฐานไปยื่นต่อผู้นำทั้งสามอาณาจักรเพื่อเรียกร้องให้พักรบ',
        difficulty: 36,
        primaryStat: 'fame',
        secondaryStat: 'int',
        shortTermPreview: 'ลดความตึงเครียดระหว่างอาณาจักร',
        longTermPreview: 'เพิ่มโอกาสที่อาณาจักรจะร่วมมือกันแทนการห้ำหั่นกันเอง',
        successOutcome: {
          statChanges: { fame: 10, mood: 5 },
          setFlags: ['ms_isekai_kingdoms_warned'],
          worldChanges: { warTension: -12, stability: 5 },
          narrativeText: 'ผู้นำอาณาจักรรับฟังคำเตือนและเริ่มชะลอการปะทะตามแนวชายแดนเพื่อเฝ้าระวังภัยหุบเหว'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_ise_a3n2_tower_publishes_truth',
        label: 'หอคอยจอมเวทเปิดเผยความลับของมงกุฎผลึกต่อสภาอาณาจักร',
        weight: 100,
        narrativeSummary:
          'หอคอยจอมเวทอาร์เคนเปิดเผยผลการวิจัยว่าการใช้ผลึกโบราณทำสงครามกำลังเร่งให้จอมมารแห่งหุบเหวตื่นขึ้นอย่างสมบูรณ์',
        worldChanges: { warTension: -5, stability: 2 },
        setFlags: ['ms_isekai_kingdoms_warned'],
        historicalImpact: 'ความจริงเกี่ยวกับมงกุฎผลึกและผนึกหุบเหวถูกเปิดเผยโดยหอคอยจอมเวท'
      }
    ],
    consequences: {},
    nextNodes: ['ms_isekai_a3_n3_demon_lord_awakens', 'ms_isekai_a3_n4_summit_of_crowns'],
    fallbackNodes: ['ms_isekai_a3_n4_summit_of_crowns'],
    historicalImpact: 'ความลับแห่งมงกุฎผลึกโบราณถูกเปิดเผย'
  },
  {
    id: 'ms_isekai_a3_n3_demon_lord_awakens',
    arcId: 'main_isekai_crystal_crown',
    actNumber: 3,
    chapterId: 'act3_ch3',
    worldId: 'isekai',
    title: 'การเคลื่อนไหวของจอมมารอัลซาอร์และแม่ทัพอสูรหุบเหว',
    narrativeTemplates: {
      direct:
        'ณ ส่วนลึกของรอยแยกทมิฬ "จอมมารอัลซาอร์" และขุนพลอสูรเริ่มจัดทัพเตรียมบุกทวีปเอลโดรา! แต่ในขณะเดียวกันก็เกิดรอยร้าวภายในฝ่ายอสูรเอง {playerName} มีโอกาสเข้าร่วมปฏิบัติการสอดแนมหรือลอบตัดกำลังทัพอสูร!',
      supporter:
        'กองกำลังผสมต้องการการสนับสนุนอาวุธเวทและเสบียงสำหรับการส่งหน่วยสอดแนมเข้าไปในเขตรอยแยกหุบเหว',
      observer:
        'มีรายงานว่ากองทัพอสูรภายใต้การนำของจอมมารอัลซาอร์เริ่มตั้งป้อมปราการทมิฬประชิดพรมแดนมนุษย์',
      unaware:
        'ข่าวลือเรื่องจอมมารในตำนานที่ตื่นขึ้นกลายเป็นหัวข้อสนทนาหลักในทุกโรงเตี๊ยม'
    },
    actors: ['ANTAGONIST', 'HERO_CANDIDATE', 'MILITARY_COMMANDER'],
    locations: ['ป้อมปราการศิลาทมิฬ'],
    prerequisites: {
      minAgeYears: 21,
      anyOfResolvedNodes: ['ms_isekai_a3_n1_monster_surge', 'ms_isekai_a3_n2_crystal_truth_revealed']
    },
    priority: 92,
    availableChoices: [
      {
        id: 'c_ms_ise_a3n3_preemptive_strike',
        text: 'ร่วมกับตัวแทนผู้กล้าและหน่วยจู่โจมบุกทำลายเสาส่งพลังหุบเหวตั้งแต่ยังไม่ทันตั้งทัพ!',
        difficulty: 52,
        primaryStat: 'str',
        secondaryStat: 'mana',
        combatCheck: true,
        shortTermPreview: 'ศึกอันตรายระดับสูง · หากสำเร็จจะตัดกำลังทัพอสูรอย่างหนัก',
        longTermPreview: 'หากชนะเด็ดขาดควบคู่กับค่ายกลสมดุลมานา อาจยุติภัยคุกคามได้ก่อนเกิดมหาสงคราม!',
        successOutcome: {
          statChanges: { fame: 20, money: 250, str: 4, mana: 4, hp: -15 },
          setFlags: ['ms_isekai_abyss_vanguard_crushed'],
          worldChanges: { threatLevel: -15, stability: 10, publicSafety: 10 },
          narrativeText:
            'คุณและหน่วยจู่โจมบุกทลายเสาส่งพลังหุบเหวและโค่นแม่ทัพหน้าของจอมมารลงได้สำเร็จ ทำให้ทัพอสูรเสียขบวนอย่างหนัก!'
        },
        failureOutcome: {
          statChanges: { hp: -32, stress: 14, fame: 5 },
          worldChanges: { threatLevel: 10 },
          narrativeText:
            'พลังของจอมมารอัลซาอร์แข็งแกร่งเกินคาด หน่วยจู่โจมถูกตีโต้จนต้องถอนกำลังกลับมาตั้งหลักด้วยความบอบช้ำ'
        }
      },
      {
        id: 'c_ms_ise_a3n3_sow_abyss_discord',
        text: 'ใช้กลยุทธ์ยุยงให้ขุนพลอสูรสายกบฏแตกคอกับจอมมารอัลซาอร์',
        difficulty: 45,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'ใช้สติปัญญาและข่าวกรองแทนการปะทะตรงๆ',
        longTermPreview: 'เปิดโอกาสให้ฝ่ายอสูรเกิดศึกสายเลือดและโค่นล้มจอมมารกันเองใน ACT 4',
        successOutcome: {
          statChanges: { int: 4, sense: 4, fame: 10 },
          setFlags: ['ms_isekai_abyss_internal_schism'],
          worldChanges: { threatLevel: -10 },
          narrativeText:
            'แผนส่งสาส์นลับของคุณได้ผล! ขุนพลอสูรฝ่ายเหนือเกิดความระแวงและแยกทัพออกจากจอมมารอัลซาอร์!'
        },
        failureOutcome: {
          statChanges: { stress: 8 },
          narrativeText: 'สายสืบถูกตรวจพบก่อนส่งสาส์นถึงมือขุนพลอสูร แต่คุณยังถอนตัวออกมาได้ทัน'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_ise_a3n3_demon_army_marches',
        label: 'จอมมารอัลซาอร์เคลื่อนทัพอสูรประชิดแนวปราการมนุษย์',
        weight: 70,
        narrativeSummary:
          'จอมมารอัลซาอร์รวบรวมกองทัพอสูรหุบเหวและประกาศทวงคืนมงกุฎผลึก บีบให้ทุกอาณาจักรมนุษย์ต้องตัดสินใจครั้งประวัติศาสตร์',
        worldChanges: { threatLevel: 14, warTension: 10 },
        crisisDelta: { crisisProgressDelta: 20, transitionToState: 'CRITICAL' },
        historicalImpact: 'การปรากฏตัวอย่างเป็นทางการของกองทัพจอมมารอัลซาอร์'
      },
      {
        id: 'auto_ise_a3n3_abyss_faction_rivalry',
        label: 'เกิดความขัดแย้งภายในระหว่างขุนพลอสูรแห่งหุบเหว',
        weight: 30,
        narrativeSummary:
          'แม้กองทัพหุบเหวจะน่าสะพรึงกลัว แต่ขุนพลอสูรหลายกลุ่มเริ่มแย่งชิงอำนาจการควบคุมรอยแยกกันเอง',
        worldChanges: { threatLevel: 6 },
        setFlags: ['ms_isekai_abyss_internal_schism'],
        historicalImpact: 'ความแตกแยกภายในกองทัพขุนพลอสูรแห่งหุบเหว'
      }
    ],
    consequences: {},
    nextNodes: ['ms_isekai_a3_n4_summit_of_crowns'],
    fallbackNodes: ['ms_isekai_a3_n4_summit_of_crowns'],
    historicalImpact: 'ผู้นำฝ่ายอสูรเริ่มเคลื่อนไหวคุกคามทวีปเอลโดรา'
  },
  {
    id: 'ms_isekai_a3_n4_summit_of_crowns',
    arcId: 'main_isekai_crystal_crown',
    actNumber: 3,
    chapterId: 'act3_ch4',
    worldId: 'isekai',
    title: 'มหาสภาแห่งสามอาณาจักร: ร่วมมือพิทักษ์โลกหรือสงครามชิงความเป็นใหญ่',
    narrativeTemplates: {
      direct:
        'ผู้นำทั้งสามอาณาจักร กิลด์นักผจญภัย และหอคอยจอมเวทเปิดประชุมมหาสภาฉุกเฉิน! หากทุกฝ่ายร่วมมือและใช้ค่ายกลสมดุลมานาได้ทัน วิกฤตอาจยุติลงก่อนเกิดมหาสงคราม แต่หากตกลงกันไม่ได้ สงครามใหญ่จะปะทุทันที! {playerName} ได้รับสิทธิ์ขึ้นกล่าวต่อที่ประชุม!',
      supporter:
        'มหาสภาแห่งสามอาณาจักรกำลังลงมติชี้ชะตาทวีป คุณสามารถส่งสาส์นและทุนสนับสนุนฝ่ายพันธมิตรสันติภาพได้',
      observer:
        'ชาวเมืองใน {cityName} ต่างเฝ้ารอผลการประชุมมหาสภาแห่งสามอาณาจักรด้วยใจระทึกว่าจะเกิดพันธมิตรหรือมหาสงคราม',
      unaware:
        'ธงประจำอาณาจักรทั้งสามถูกชักขึ้นเหนือหอประชุมหลวงในนครเอลโดรา'
    },
    actors: ['KINGDOM_RULER', 'POLITICAL_MEDIATOR', 'HERO_CANDIDATE', 'RESEARCH_LEADER'],
    locations: ['นครหลวงเอลโดรา'],
    prerequisites: {
      minAgeYears: 22,
      anyOfResolvedNodes: ['ms_isekai_a3_n2_crystal_truth_revealed', 'ms_isekai_a3_n3_demon_lord_awakens']
    },
    priority: 96,
    availableChoices: [
      {
        id: 'c_ms_ise_a3n4_preemptive_seal',
        text: 'นำเสนอค่ายกลผนึกมงกุฎผลึกและระดมพลังทุกฝ่ายปิดรอยแยกทันที (ยุติวิกฤตก่อนมหาสงคราม!)',
        requirements: {
          requiredFlags: ['ms_isekai_equilibrium_ritual_known', 'ms_isekai_abyss_vanguard_crushed']
        },
        difficulty: 45,
        primaryStat: 'mana',
        secondaryStat: 'int',
        shortTermPreview: 'ใช้ผลพวงจากการค้นคว้าและชัยชนะก่อนหน้าเพื่อปิดผนึกหุบเหวทันที!',
        longTermPreview: 'บรรลุฉากจบ "การยุติภัยคุกคามก่อนมหาสงคราม" โดยไม่ต้องสูญเสียชีวิตผู้คนในสงครามใหญ่!',
        successOutcome: {
          statChanges: { fame: 30, mana: 6, int: 5, mood: 20 },
          setFlags: ['ms_isekai_early_crisis_resolved', 'ending_isekai_early_prevention'],
          worldChanges: { threatLevel: -35, stability: 25, warTension: -30, publicSafety: 25 },
          narrativeText:
            'ด้วยข้อมูลค่ายกลที่ครบถ้วนและการตัดกำลังทัพหน้าอสูรไว้ก่อนแล้ว ทั้งสามอาณาจักรร่วมมือกันเดินค่ายกลปิดผนึกรอยแยกหุบเหวได้สำเร็จก่อนที่มหาสงครามจะอุบัติขึ้น!'
        }
      },
      {
        id: 'c_ms_ise_a3n4_forge_grand_coalition',
        text: 'ผลักดันสนธิสัญญาพันธมิตรไตรภาคีเพื่อรวมทัพรับมือศึกใหญ่',
        difficulty: 38,
        primaryStat: 'int',
        secondaryStat: 'fame',
        shortTermPreview: 'สามอาณาจักรจับมือเป็นพันธมิตร · ลดความขัดแย้งกันเอง',
        longTermPreview: 'เข้าสู่ ACT 4 ด้วยกองทัพพันธมิตรที่แข็งแกร่ง',
        successOutcome: {
          statChanges: { fame: 15, int: 3, mood: 8 },
          setFlags: ['ms_isekai_grand_coalition_formed', 'ms_isekai_act4_unlocked'],
          worldChanges: { warTension: -15, stability: 10 },
          narrativeText:
            'คำปราศรัยของคุณโน้มน้าวผู้นำทั้งสามอาณาจักรให้วางความบาดหมางและจัดตั้งกองทัพพันธมิตรพิทักษ์ทวีป!'
        },
        failureOutcome: {
          statChanges: { stress: 8 },
          setFlags: ['ms_isekai_coalition_fractured', 'ms_isekai_act4_unlocked'],
          worldChanges: { warTension: 12, stability: -8 },
          narrativeText:
            'ความหวาดระแวงเรื่องสิทธิ์ครอบครองมงกุฎผลึกทำให้การเจรจาล่มสลาย อาณาจักรทั้งสามประกาศเตรียมทำศึกทั้งกับอสูรและกันเอง!'
        }
      },
      {
        id: 'c_ms_ise_a3n4_demand_imperial_supremacy',
        text: 'หนุนให้อาณาจักรหลักรวบอำนาจเบ็ดเสร็จและใช้กำลังบังคับรวมทวีป',
        difficulty: 35,
        primaryStat: 'str',
        secondaryStat: 'fame',
        shortTermPreview: 'มุ่งสู่เส้นทางรวมอาณาจักรเป็นหนึ่งเดียวด้วยกำลังทหาร',
        longTermPreview: 'เข้าสู่ ACT 4 ด้วยสงครามรวมแผ่นดินและศึกปราบอสูร',
        successOutcome: {
          statChanges: { fame: 12, str: 3, money: 150 },
          setFlags: ['ms_isekai_imperial_unification_path', 'ms_isekai_act4_unlocked'],
          worldChanges: { warTension: 15, stability: -4 },
          narrativeText:
            'ราชสำนักประกาศระดมพลสูงสุดเพื่อปราบทั้งกองทัพอสูรและรวบรวมแผ่นดินเอลโดราไว้ใต้มงกุฎเดียว!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_ise_a3n4_early_seal_by_npcs',
        label: 'หอคอยจอมเวทและตัวแทนผู้กล้าผนึกรอยแยกได้ก่อนลุกลามเป็นมหาสงคราม',
        condition: {
          minResponseProgress: 75,
          maxThreatLevel: 25
        },
        weight: 25,
        narrativeSummary:
          'ด้วยการตอบสนองที่รวดเร็วของกิลด์และหอคอยจอมเวท รอยแยกหุบเหวถูกปิดผนึกตั้งแต่ระยะเริ่มต้นก่อนที่จะลุกลามกลายเป็นมหาสงคราม',
        worldChanges: { threatLevel: -25, stability: 18, warTension: -20 },
        setFlags: ['ms_isekai_early_crisis_resolved'],
        crisisDelta: { responseProgressDelta: 35, transitionToState: 'RESOLVED' },
        endingId: 'ending_isekai_early_prevention',
        historicalImpact: 'วิกฤตมงกุฎผลึกถูกยุติลงได้ตั้งแต่ระยะเริ่มต้นโดยไม่ต้องเกิดมหาสงคราม'
      },
      {
        id: 'auto_ise_a3n4_coalition_formed',
        label: 'สามอาณาจักรจัดตั้งแนวร่วมพันธมิตรชั่วคราวรับมือศึกใหญ่',
        condition: { minFactionPower: 60 },
        weight: 45,
        narrativeSummary:
          'ผู้นำสามอาณาจักรบรรลุข้อตกลงจัดตั้งกองทัพพันธมิตรชั่วคราวเพื่อรับมือการรุกรานของกองทัพหุบเหว',
        worldChanges: { warTension: -8, stability: 5 },
        setFlags: ['ms_isekai_grand_coalition_formed', 'ms_isekai_act4_unlocked'],
        historicalImpact: 'การจัดตั้งพันธมิตรสามอาณาจักรเพื่อรับมือมหาสงคราม (ACT 4)'
      },
      {
        id: 'auto_ise_a3n4_summit_collapses_into_war',
        label: 'การประชุมมหาสภาล่มสลาย เปิดฉากมหาสงครามสามฝ่าย',
        weight: 55,
        narrativeSummary:
          'การประชุมมหาสภาล้มเหลวอย่างสิ้นเชิง อาณาจักรต่างๆ ปฏิเสธการวางอาวุธและเข้าสู่มหาสงครามเต็มรูปแบบทั้งกับฝ่ายอสูรและอาณาจักรคู่แข่ง',
        worldChanges: { warTension: 18, stability: -10, threatLevel: 10 },
        setFlags: ['ms_isekai_coalition_fractured', 'ms_isekai_act4_unlocked'],
        historicalImpact: 'มหาสภาล่มสลายและทวีปเอลโดราเข้าสู่มหาสงครามเต็มรูปแบบ (ACT 4)'
      }
    ],
    consequences: {
      advanceActTo: 4,
      setFlags: ['ms_isekai_act4_unlocked']
    },
    nextNodes: [
      'ms_isekai_a4_n1_great_war_front',
      'ms_isekai_a4_n2_kingdom_betrayal_or_fall',
      'ms_isekai_a4_n3_hero_destiny_clash'
    ],
    fallbackNodes: ['ms_isekai_a4_n1_great_war_front'],
    historicalImpact: 'จุดเปลี่ยนจากการเมืองสู่สมรภูมิตัดสินชะตาทวีป (ACT 4)'
  },

  // =====================================================
  // ACT 4 — THE GREAT CONFLICT (Nodes 13 - 15)
  // =====================================================
  {
    id: 'ms_isekai_a4_n1_great_war_front',
    arcId: 'main_isekai_crystal_crown',
    actNumber: 4,
    chapterId: 'act4_ch1',
    worldId: 'isekai',
    title: 'มหาสงครามแห่งสมรภูมิศิลาทมิฬและการปะทะของกองทัพใหญ่',
    narrativeTemplates: {
      direct:
        'มหาสงครามปะทุขึ้นเต็มรูปแบบ ณ สมรภูมิศิลาทมิฬ! กองทัพมนุษย์และขบวนทัพอสูรเข้าห้ำหั่นกันอย่างดุเดือด {playerName} อยู่ท่ามกลางจุดชี้ขาดของแนวรบ!',
      supporter:
        'แนวรบมหาสงครามต้องการการส่งกำลังบำรุง อาวุธ และเวชภัณฑ์อย่างเร่งด่วนเพื่อพยุงกองทัพพันธมิตร',
      observer:
        'ข่าวจากแนวหน้าสมรภูมิศิลาทมิฬถูกรายงานมายัง {cityName} ทุกวัน ท่ามกลางการระดมเสบียงและประกาศภาวะสงคราม',
      unaware:
        'ราคาอาหารและเหล็กในเมืองพุ่งสูงขึ้นจากภาวะมหาสงครามที่แนวหน้า'
    },
    actors: ['MILITARY_COMMANDER', 'HERO_CANDIDATE', 'CRISIS_RESPONDER'],
    locations: ['ป้อมปราการศิลาทมิฬ'],
    prerequisites: {
      minAgeYears: 23,
      requiredResolvedNodes: ['ms_isekai_a3_n4_summit_of_crowns'],
      forbiddenFlags: ['ms_isekai_early_crisis_resolved']
    },
    priority: 94,
    availableChoices: [
      {
        id: 'c_ms_ise_a4n1_lead_charge',
        text: 'นำทัพทะลวงแนวหน้าข้าศึกและยึดป้อมปราการยุทธศาสตร์!',
        difficulty: 55,
        primaryStat: 'str',
        secondaryStat: 'vit',
        combatCheck: true,
        shortTermPreview: 'ศึกชี้เป็นชี้ตาย · รับบำเหน็จศึก 300 เหรียญและเกียรติยศสูงสุด',
        longTermPreview: 'พลิกความได้เปรียบในมหาสงครามให้แก่ฝ่ายมนุษย์',
        successOutcome: {
          statChanges: { money: 300, fame: 22, str: 4, vit: 3, hp: -16 },
          setFlags: ['ms_isekai_frontline_victory'],
          worldChanges: { threatLevel: -14, publicSafety: 10, stability: 8 },
          narrativeText:
            'คุณบุกฝ่าห่าเวทมนตร์และคมดาบเข้ายึดหอคอยบัญชาการแนวหน้าสำเร็จ กองทัพพันธมิตรโห่ร้องกึกก้องด้วยขวัญกำลังใจเต็มเปี่ยม!'
        },
        failureOutcome: {
          statChanges: { hp: -35, stress: 15, fame: 6 },
          setFlags: ['ms_isekai_frontline_setback'],
          worldChanges: { threatLevel: 12, stability: -10 },
          narrativeText:
            'การต้านทานของข้าศึกหนักหน่วงเกินคาด คุณได้รับบาดเจ็บสาหัสขณะคุ้มกันกองทัพถอยร่นลงมาตั้งรับแนวที่สอง'
        }
      },
      {
        id: 'c_ms_ise_a4n1_war_logistics',
        text: 'บริจาคทรัพย์และจัดการขบวนเสบียงเวทมนตร์หนุนแนวหน้า (180 เหรียญ)',
        requirements: { minMoney: 180 },
        difficulty: 0,
        shortTermPreview: 'จ่าย 180 เหรียญ · กองทัพไม่ขาดแคลนเสบียง',
        longTermPreview: 'ช่วยให้แนวรบของฝ่ายมนุษย์ยืนหยัดต้านทานการล้อมศึกได้',
        successOutcome: {
          statChanges: { money: -180, fame: 16, int: 3 },
          setFlags: ['ms_isekai_frontline_supplied'],
          worldChanges: { stability: 8, publicSafety: 6 },
          narrativeText: 'ขบวนเสบียงและยาฟื้นฟูของคุณเดินทางถึงแนวหน้าทันเวลา ช่วยรักษาชีวิตทหารนับพันนาย!'
        }
      },
      {
        id: 'c_ms_ise_a4n1_protect_homeland',
        text: 'อยู่ช่วยป้องกันกำแพงเมืองและดูแลความปลอดภัยของครอบครัวในแนวหลัง',
        difficulty: 25,
        primaryStat: 'vit',
        shortTermPreview: 'ปกป้องเมืองและครอบครัวให้ปลอดภัยจากลูกหลงสงคราม',
        longTermPreview: 'รักษาความสงบเรียบร้อยในเขตเมืองหลวง',
        successOutcome: {
          statChanges: { fame: 6, vit: 2, mood: 4 },
          worldChanges: { publicSafety: 4 },
          narrativeText: 'คุณร่วมกับหน่วยรักษาการณ์ดูแลความปลอดภัยให้ชาวเมืองและครอบครัวตลอดช่วงศึกใหญ่'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_ise_a4n1_allied_breakthrough',
        label: 'กองทัพพันธมิตรและกิลด์ตีโต้ทัพอสูรที่สมรภูมิศิลาทมิฬ',
        condition: { minFactionPower: 65 },
        weight: 55,
        narrativeSummary:
          'แม่ทัพใหญ่และกิลด์นักผจญภัยประสานกำลังตีโต้กองทัพอสูรที่สมรภูมิศิลาทมิฬจนสามารถยึดแนวป้อมปราการคืนได้',
        worldChanges: { threatLevel: -8, stability: 5 },
        setFlags: ['ms_isekai_frontline_victory'],
        crisisDelta: { responseProgressDelta: 22, transitionToState: 'RESOLVING' },
        historicalImpact: 'ชัยชนะของกองทัพผสมที่สมรภูมิศิลาทมิฬ'
      },
      {
        id: 'auto_ise_a4n1_stalemate_attrition',
        label: 'มหาสงครามที่สมรภูมิศิลาทมิฬยืดเยื้อและสูญเสียหนักทั้งสองฝ่าย',
        weight: 45,
        narrativeSummary:
          'การปะทะที่สมรภูมิศิลาทมิฬทวีความรุนแรงจนทั้งสองฝ่ายสูญเสียกำลังพลมหาศาล แนวรบตกอยู่ในภาวะชะงักงันที่นองเลือด',
        worldChanges: { stability: -10, economy: -12, threatLevel: 8 },
        setFlags: ['ms_isekai_frontline_setback'],
        crisisDelta: { crisisProgressDelta: 20 },
        historicalImpact: 'ความสูญเสียครั้งใหญ่ในศึกยืดเยื้อที่สมรภูมิศิลาทมิฬ'
      }
    ],
    consequences: {},
    nextNodes: ['ms_isekai_a4_n2_kingdom_betrayal_or_fall', 'ms_isekai_a4_n3_hero_destiny_clash'],
    fallbackNodes: ['ms_isekai_a4_n3_hero_destiny_clash'],
    historicalImpact: 'มหาสงครามที่สมรภูมิศิลาทมิฬเปลี่ยนโฉมหน้าประวัติศาสตร์ทวีป'
  },
  {
    id: 'ms_isekai_a4_n2_kingdom_betrayal_or_fall',
    arcId: 'main_isekai_crystal_crown',
    actNumber: 4,
    chapterId: 'act4_ch2',
    worldId: 'isekai',
    title: 'วิกฤตการทรยศในแนวร่วมและการเสี่ยงล่มสลายของอาณาจักร',
    narrativeTemplates: {
      direct:
        'ท่ามกลางไฟสงคราม ผู้นำฝ่ายหนึ่งแอบเจรจาลับเพื่อยึดครองมงกุฎผลึกไว้แต่เพียงผู้เดียว เสี่ยงทำให้อาณาจักรพันธมิตรล่มสลายจากภายใน! {playerName} ต้องเข้าแก้ไขสถานการณ์วิกฤตนี้!',
      supporter:
        'เกิดวิกฤตความแตกแยกในแนวร่วมพันธมิตร คุณสามารถใช้ทรัพยากรและเส้นสายช่วยประคองเสถียรภาพของแนวรบได้',
      observer:
        'ข่าวการหักหลังทางการเมืองและการปิดล้อมเมืองท่าสำคัญสร้างความโกลาหลไปทั่วทวีป',
      unaware:
        'การเดินทางข้ามเขตอาณาจักรถูกระงับชั่วคราวจากความขัดแย้งทางการเมืองระดับสูง'
    },
    actors: ['KINGDOM_RULER', 'POLITICAL_MEDIATOR', 'ANTAGONIST'],
    locations: ['นครหลวงเอลโดรา', 'เมืองท่าการค้าเซฟีเรีย'],
    prerequisites: {
      minAgeYears: 24,
      requiredResolvedNodes: ['ms_isekai_a4_n1_great_war_front'],
      forbiddenFlags: ['ms_isekai_early_crisis_resolved']
    },
    priority: 91,
    availableChoices: [
      {
        id: 'c_ms_ise_a4n2_restore_unity',
        text: 'เข้าสกัดกั้นกองกำลังกบฏและรักษาเอกภาพของแนวร่วมพันธมิตร!',
        difficulty: 50,
        primaryStat: 'sense',
        secondaryStat: 'str',
        combatCheck: true,
        shortTermPreview: 'หยุดยั้งแผนทรยศ · รักษาอาณาจักรพันธมิตรไม่ให้ล่มสลาย',
        longTermPreview: 'รักษาโอกาสบรรลุฉากจบสันติภาพหรือชัยชนะเด็ดขาดเหนือหุบเหว',
        successOutcome: {
          statChanges: { fame: 18, money: 200, sense: 3 },
          setFlags: ['ms_isekai_betrayal_foiled'],
          worldChanges: { stability: 10, warTension: -10 },
          narrativeText:
            'คุณเปิดโปงและเข้าจับกุมผู้คิดคดทรยศต่อหน้าสภาศึก รักษาแนวร่วมของอาณาจักรทั้งสามไว้ได้อย่างเหนียวแน่น!'
        },
        failureOutcome: {
          statChanges: { hp: -22, stress: 12 },
          setFlags: ['ms_isekai_kingdom_fell'],
          worldChanges: { stability: -14, warTension: 15 },
          narrativeText:
            'การหักหลังทำให้แนวป้องกันเมืองรองพังทลาย อาณาจักรหนึ่งสูญเสียศูนย์กลางการปกครองและต้องอพยพรวมกับทัพหลัก'
        }
      },
      {
        id: 'c_ms_ise_a4n2_seize_hegemony',
        text: 'ฉวยโอกาสรวบอำนาจการบังคับบัญชาทั้งหมดมาไว้ใต้อาณาจักรหลักเพียงหนึ่งเดียว',
        difficulty: 40,
        primaryStat: 'int',
        secondaryStat: 'fame',
        shortTermPreview: 'รวมศูนย์อำนาจทหารไว้ที่ศูนย์กลาง',
        longTermPreview: 'ผลักดันโลกเข้าสู่ฉากจบ "อาณาจักรรวมเป็นหนึ่งภายใต้มงกุฎผลึก"',
        successOutcome: {
          statChanges: { fame: 15, money: 220, int: 3 },
          setFlags: ['ms_isekai_imperial_unification_path', 'ms_isekai_hegemony_secured'],
          worldChanges: { stability: 6, warTension: -5 },
          narrativeText:
            'คุณช่วยราชสำนักรวบอำนาจการบังคับบัญชากองทัพของทุกแคว้นเข้าเป็นหนึ่งเดียวภายใต้ธงจักรวรรดิผลึก!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_ise_a4n2_kingdom_falls',
        label: 'อาณาจักรแนวหน้าพ่ายแพ้และถูกผนวกรวมท่ามกลางไฟสงคราม',
        weight: 50,
        narrativeSummary:
          'ความขัดแย้งและการทรยศทำให้หนึ่งในอาณาจักรแนวหน้าพ่ายแพ้ กองกำลังที่เหลือต้องถอยร่นมารวมกับนครหลวงเอลโดรา',
        worldChanges: { stability: -12, warTension: 10 },
        setFlags: ['ms_isekai_kingdom_fell'],
        weakenFactionType: 'kingdom',
        historicalImpact: 'การล่มสลายของแนวป้องกันอาณาจักรตะวันออกในมหาสงคราม'
      },
      {
        id: 'auto_ise_a4n2_alliance_holds',
        label: 'ผู้ไกล่เกลี่ยและแม่ทัพรักษาแนวร่วมพันธมิตรไว้ได้',
        weight: 50,
        narrativeSummary:
          'แม้จะมีความพยายามแทรกแซงจากลัทธิเงามืด แต่ผู้นำพันธมิตรยังสามารถประคองความร่วมมือทางทหารไว้ได้',
        worldChanges: { stability: 4 },
        setFlags: ['ms_isekai_betrayal_foiled'],
        historicalImpact: 'พันธมิตรอาณาจักรรอดพ้นจากแผนการยุยงให้แตกแยก'
      }
    ],
    consequences: {},
    nextNodes: ['ms_isekai_a4_n3_hero_destiny_clash'],
    fallbackNodes: ['ms_isekai_a4_n3_hero_destiny_clash'],
    historicalImpact: 'ดุลอำนาจระหว่างอาณาจักรเปลี่ยนแปลงอย่างรุนแรงในช่วงท้ายของมหาสงคราม'
  },
  {
    id: 'ms_isekai_a4_n3_hero_destiny_clash',
    arcId: 'main_isekai_crystal_crown',
    actNumber: 4,
    chapterId: 'act4_ch3',
    worldId: 'isekai',
    title: 'ศึกตัดสินชะตาผู้กล้าและบัลลังก์มงกุฎผลึก',
    narrativeTemplates: {
      direct:
        'ถึงเวลาตัดสินชะตาของทวีปเอลโดรา ณ แท่นพิธีมงกุฎผลึกใจกลางรอยแยก! ตัวแทนผู้กล้า กองทัพพันธมิตร และจอมมารอัลซาอร์เผชิญหน้ากันในศึกสุดท้าย {playerName} ก้าวเข้าสู่จุดชี้ชะตาของประวัติศาสตร์!',
      supporter:
        'ศึกตัดสินครั้งสุดท้ายที่แท่นพิธีมงกุฎผลึกกำลังดำเนินอยู่ การสนับสนุนทั้งหมดของคุณกำลังส่งผลต่อชัยชนะของฝ่ายมนุษย์!',
      observer:
        'แสงเวทมนตร์จากการปะทะครั้งสุดท้ายสว่างวาบเหนือขอบฟ้าทวีปเอลโดรา ผู้คนทั่วทุกเมืองต่างภาวนาขอให้โลกผ่านพ้นวิกฤต',
      unaware:
        'ท้องฟ้าเหนือทวีปสั่นสะเทือนด้วยคลื่นพลังครั้งใหญ่ที่สุดในรอบหลายศตวรรษ'
    },
    actors: ['HERO_CANDIDATE', 'ANTAGONIST', 'RESEARCH_LEADER', 'MILITARY_COMMANDER'],
    locations: ['หุบเขาเวหาและซากโบราณ', 'ป้อมปราการศิลาทมิฬ'],
    prerequisites: {
      minAgeYears: 24,
      anyOfResolvedNodes: ['ms_isekai_a4_n1_great_war_front', 'ms_isekai_a4_n2_kingdom_betrayal_or_fall'],
      forbiddenFlags: ['ms_isekai_early_crisis_resolved']
    },
    priority: 98,
    availableChoices: [
      {
        id: 'c_ms_ise_a4n3_restore_equilibrium',
        text: 'เดินค่ายกลคืนพลังมงกุฎผลึกสู่ชีพจรโลกและชำระล้างหุบเหวอย่างถาวร!',
        difficulty: 52,
        primaryStat: 'mana',
        secondaryStat: 'int',
        combatCheck: true,
        shortTermPreview: 'ผสานพลังเวทและปัญญา · ฟื้นฟูสมดุลพลังเวทของโลก',
        longTermPreview: 'นำโลกเข้าสู่ ACT 5 ด้วยฉากจบ "การฟื้นฟูสมดุลชีพจรมานาโลก"',
        successOutcome: {
          statChanges: { fame: 30, mana: 8, int: 5, money: 400 },
          setFlags: ['ms_isekai_climax_equilibrium', 'ms_isekai_act5_unlocked'],
          worldChanges: { threatLevel: -35, stability: 25, publicSafety: 25 },
          narrativeText:
            'คุณและคณะผู้พิทักษ์ปลดปล่อยพลังมงกุฎผลึกคืนสู่ผืนแผ่นดิน คลื่นแสงสีทองชำระล้างหมอกหุบเหวและโค่นจอมมารลงอย่างสมบูรณ์!'
        },
        failureOutcome: {
          statChanges: { hp: -30, stress: 15, fame: 10 },
          setFlags: ['ms_isekai_climax_shattered_magic', 'ms_isekai_act5_unlocked'],
          worldChanges: { threatLevel: -25, stability: 8 },
          narrativeText:
            'เมื่อค่ายกลใกล้พังทลาย คุณตัดสินใจทำลายแกนกลางมงกุฎผลึกทิ้งไปพร้อมกับจอมมาร หยุดยั้งทัพอสูรได้แต่ทำให้ระบบเวทมนตร์โบราณสลายไป!'
        }
      },
      {
        id: 'c_ms_ise_a4n3_slay_and_claim_crown',
        text: 'เข้าห้ำหั่นสังหารจอมมารและอัญเชิญมงกุฎผลึกขึ้นสถาปนาศักราชใหม่!',
        difficulty: 58,
        primaryStat: 'str',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'การดวลเดือดระดับตำนาน · รับเกียรติยศสูงสุดแห่งทวีป',
        longTermPreview: 'นำโลกสู่ชัยชนะทางการทหารและการจัดระเบียบอาณาจักรใหม่ใน ACT 5',
        successOutcome: {
          statChanges: { fame: 35, str: 6, money: 500, hp: -20 },
          setFlags: ['ms_isekai_climax_martial_victory', 'ms_isekai_act5_unlocked'],
          worldChanges: { threatLevel: -30, stability: 20, warTension: -20 },
          narrativeText:
            'คมอาวุธของคุณฟาดฟันทะลวงเกราะทมิฬของจอมมารอัลซาอร์จนพ่ายแพ้! กองทัพมนุษย์คว้าชัยชนะครั้งประวัติศาสตร์เหนือสมรภูมิมงกุฎผลึก!'
        },
        failureOutcome: {
          statChanges: { hp: -40, stress: 18 },
          setFlags: ['ms_isekai_climax_stalemate', 'ms_isekai_act5_unlocked'],
          worldChanges: { threatLevel: 10, stability: -10 },
          narrativeText:
            'การปะทะรุนแรงจนมงกุฎผลึกแตกร้าวออกเป็นเสี่ยงๆ ทั้งสองฝ่ายบาดเจ็บสาหัสและต้องถอยทัพเข้าสู่สงครามยืดเยื้อ'
        }
      },
      {
        id: 'c_ms_ise_a4n3_destroy_magic_core',
        text: 'ทำลายแกนกลางมงกุฎผลึกเพื่อตัดแหล่งพลังงานของหุบเหวและอาวุธเวททั้งหมด!',
        difficulty: 40,
        primaryStat: 'vit',
        secondaryStat: 'str',
        shortTermPreview: 'ยุติภัยอสูรแน่นอน · แต่โลกจะสูญเสียเวทมนตร์ระดับสูง',
        longTermPreview: 'นำโลกเข้าสู่ฉากจบ "การสลายระบบเวทมนตร์โบราณ"',
        successOutcome: {
          statChanges: { fame: 22, vit: 4 },
          setFlags: ['ms_isekai_climax_shattered_magic', 'ms_isekai_act5_unlocked'],
          worldChanges: { threatLevel: -40, warTension: -25, stability: 12 },
          narrativeText:
            'คุณทุบทำลายแกนกลางมงกุฎผลึกจนแตกสลาย รอยแยกหุบเหวปิดตัวลงทันทีพร้อมกับการจางหายไปของเวทมนตร์โบราณทั่วทวีป!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_ise_a4n3_npc_hero_victory',
        label: 'ตัวแทนผู้กล้าและกองทัพพันธมิตรโค่นจอมมารสำเร็จ',
        condition: { minHeroPower: 70 },
        weight: 45,
        narrativeSummary:
          'ตัวแทนผู้กล้านำกองกำลังผสมเข้าปะทะตัดสินกับจอมมารอัลซาอร์และสามารถปิดผนึกรอยแยกหุบเหวลงได้สำเร็จ',
        worldChanges: { threatLevel: -28, stability: 18, publicSafety: 18 },
        setFlags: ['ms_isekai_climax_martial_victory', 'ms_isekai_act5_unlocked'],
        crisisDelta: { responseProgressDelta: 40, transitionToState: 'RESOLVED' },
        historicalImpact: 'ตัวแทนผู้กล้าและกองทัพพันธมิตรได้รับชัยชนะในศึกตัดสินมงกุฎผลึก'
      },
      {
        id: 'auto_ise_a4n3_abyss_coup_and_accord',
        label: 'ขุนพลอสูรสายกบฏโค่นจอมมารและเจรจาหยุดยิงกับอาณาจักรมนุษย์',
        condition: { requiredFlags: ['ms_isekai_abyss_internal_schism'] },
        weight: 25,
        narrativeSummary:
          'เกิดการกบฏภายในกองทัพหุบเหว ขุนพลอสูรสายปฏิรูปโค่นจอมมารอัลซาอร์ลงและเปิดการเจรจาแบ่งเขตแดนกับอาณาจักรมนุษย์',
        worldChanges: { threatLevel: -20, warTension: -20, stability: 15 },
        setFlags: ['ms_isekai_climax_peace_accord', 'ms_isekai_act5_unlocked'],
        crisisDelta: { responseProgressDelta: 35, transitionToState: 'RESOLVED' },
        historicalImpact: 'จอมมารถูกโค่นล้มจากศึกภายในและนำไปสู่การเจรจาสันติภาพ'
      },
      {
        id: 'auto_ise_a4n3_hero_falls_stalemate',
        label: 'ตัวแทนผู้กล้าพลีชีพในสนามรบ มงกุฎผลึกแตกกระจายสู่สงครามยืดเยื้อ',
        weight: 20,
        narrativeSummary:
          'การปะทะครั้งสุดท้ายทำให้ตัวแทนผู้กล้าสละชีพเพื่อแลกกับการทำลายมงกุฎผลึก กองทัพทั้งสองฝ่ายบอบช้ำหนักและเข้าสู่ภาวะสงครามยืดเยื้อ',
        worldChanges: { stability: -10, warTension: 15 },
        setFlags: ['ms_isekai_climax_stalemate', 'ms_isekai_act5_unlocked'],
        killRoleActor: 'HERO_CANDIDATE',
        historicalImpact: 'การพลีชีพของตัวแทนผู้กล้าและการแตกสลายของมงกุฎผลึก'
      },
      {
        id: 'auto_ise_a4n3_abyss_overwhelms',
        label: 'กองทัพหุบเหวบดขยี้แนวร่วมมนุษย์และยึดครองมงกุฎผลึก',
        weight: 10,
        narrativeSummary:
          'ความแตกแยกของอาณาจักรมนุษย์ทำให้แนวรบสุดท้ายพังทลาย จอมมารอัลซาอร์เข้ายึดครองมงกุฎผลึกและแผ่ขยายหมอกทมิฬปกคลุมทวีป',
        worldChanges: { threatLevel: 30, stability: -25, publicSafety: -25 },
        setFlags: ['ms_isekai_climax_abyss_win', 'ms_isekai_act5_unlocked'],
        crisisDelta: { crisisProgressDelta: 40, transitionToState: 'FAILED' },
        historicalImpact: 'ความพ่ายแพ้ของกองทัพมนุษย์ในศึกชิงมงกุฎผลึก'
      }
    ],
    consequences: {
      advanceActTo: 5,
      setFlags: ['ms_isekai_act5_unlocked']
    },
    nextNodes: [
      'ms_isekai_a5_n1_dawn_of_unity_or_accord',
      'ms_isekai_a5_n2_new_magic_order',
      'ms_isekai_a5_n3_dark_or_fractured_era'
    ],
    fallbackNodes: ['ms_isekai_a5_n1_dawn_of_unity_or_accord'],
    historicalImpact: 'ศึกตัดสินแห่งมหาสงครามมงกุฎผลึกสิ้นสุดลง ก้าวเข้าสู่ ACT 5'
  },

  // =====================================================
  // ACT 5 — THE NEW ERA (Nodes 16 - 18)
  // =====================================================
  {
    id: 'ms_isekai_a5_n1_dawn_of_unity_or_accord',
    arcId: 'main_isekai_crystal_crown',
    actNumber: 5,
    chapterId: 'act5_ch1',
    worldId: 'isekai',
    title: 'การสถาปนาระเบียบการปกครองใหม่แห่งทวีปเอลโดรา',
    narrativeTemplates: {
      direct:
        'หลังไฟสงครามมอดดับลง ผู้นำที่เหลือรอดเปิดสภาสถาปนาศักราชใหม่ใน {cityName} {playerName} ได้รับเชิญให้ร่วมลงนามกำหนดอนาคตของทวีปว่าจะเป็นจักรวรรดิรวมศูนย์หรือสันนิบาตอาณาจักรเสรี!',
      supporter:
        'ทวีปเอลโดรากำลังฟื้นฟูบ้านเมืองหลังมหาสงคราม การสนับสนุนของคุณช่วยกำหนดทิศทางของศักราชใหม่',
      observer:
        'มีพิธีเฉลิมฉลองการสิ้นสุดมหาสงครามและการประกาศกฎบัตรศักราชใหม่ใน {cityName}',
      unaware:
        'บรรยากาศในเมืองกลับคืนสู่ความสงบและขบวนพ่อค้าเริ่มกลับมาเดินทางอีกครั้ง'
    },
    actors: ['KINGDOM_RULER', 'POLITICAL_MEDIATOR', 'HERO_CANDIDATE'],
    locations: ['นครหลวงเอลโดรา'],
    prerequisites: {
      minAgeYears: 25,
      requiredResolvedNodes: ['ms_isekai_a4_n3_hero_destiny_clash'],
      anyOfResolvedNodes: ['ms_isekai_a4_n3_hero_destiny_clash'],
      forbiddenFlags: ['ms_isekai_climax_abyss_win', 'ms_isekai_climax_stalemate']
    },
    priority: 97,
    availableChoices: [
      {
        id: 'c_ms_ise_a5n1_ratify_peace_accord',
        text: 'สนับสนุนการลงนาม "สนธิสัญญาสันติภาพสามอาณาจักร" ที่ทุกฝ่ายอยู่ร่วมกันอย่างสงบ',
        difficulty: 0,
        shortTermPreview: 'สถาปนาสันติภาพและการค้าระหว่างอาณาจักร',
        longTermPreview: 'บรรลุฉากจบหลัก "สนธิสัญญาสันติภาพสามอาณาจักร"',
        successOutcome: {
          statChanges: { fame: 20, mood: 15, money: 250, stress: 8 },
          setFlags: ['ending_isekai_peaceful_accord', 'main_story_ended'],
          worldChanges: { stability: 22, economy: 20, warTension: -35 },
          narrativeText:
            'ธงแห่งสันติภาพโบกสะบัดเหนือสามอาณาจักร ทวีปเอลโดราก้าวเข้าสู่ยุคทองแห่งการอยู่ร่วมกันอย่างสงบสุข!'
        }
      },
      {
        id: 'c_ms_ise_a5n1_proclaim_unified_empire',
        text: 'สนับสนุนการรวมทุกอาณาจักรเข้าเป็นหนึ่งเดียวภายใต้มงกุฎผลึก',
        difficulty: 0,
        shortTermPreview: 'สถาปนาจักรวรรดิรวมศูนย์อันเกรียงไกร',
        longTermPreview: 'บรรลุฉากจบหลัก "อาณาจักรรวมเป็นหนึ่งภายใต้มงกุฎผลึก"',
        successOutcome: {
          statChanges: { fame: 25, str: 3, money: 300, hp: -8, stress: 10 },
          setFlags: ['ending_isekai_unified_crown', 'main_story_ended'],
          worldChanges: { stability: 20, publicSafety: 22, warTension: -40 },
          narrativeText:
            'ทุกแคว้นหลอมรวมเป็นหนึ่งภายใต้จักรวรรดิมงกุฎผลึก ยุติยุคแห่งการแบ่งแยกดินแดนไปตลอดกาล!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_ise_a5n1_unified_empire_formed',
        label: 'สถาปนาจักรวรรดิรวมศูนย์ภายใต้มงกุฎผลึก',
        condition: { requiredFlags: ['ms_isekai_imperial_unification_path'] },
        weight: 50,
        narrativeSummary:
          'อาณาจักรหลักรวบรวมแคว้นทั้งหมดเข้าภายใต้ราชบัลลังก์มงกุฎผลึกเดียวกัน สถาปนาจักรวรรดิรวมศูนย์แห่งเอลโดรา',
        worldChanges: { stability: 20, warTension: -35 },
        endingId: 'ending_isekai_unified_crown',
        historicalImpact: 'การสถาปนาจักรวรรดิรวมศูนย์ภายใต้มงกุฎผลึก'
      },
      {
        id: 'auto_ise_a5n1_peaceful_accord_signed',
        label: 'สามอาณาจักรลงนามสนธิสัญญาสันติภาพถาวร',
        weight: 50,
        narrativeSummary:
          'ผู้นำอาณาจักรทั้งสามและกิลด์นักผจญภัยร่วมลงนามในสนธิสัญญาสันติภาพ แบ่งปันทรัพยากรผลึกและอยู่ร่วมกันอย่างสงบ',
        worldChanges: { stability: 22, economy: 20, warTension: -30 },
        endingId: 'ending_isekai_peaceful_accord',
        historicalImpact: 'การลงนามสนธิสัญญาสันติภาพสามอาณาจักรแห่งทวีปเอลโดรา'
      }
    ],
    consequences: {},
    nextNodes: [],
    fallbackNodes: [],
    historicalImpact: 'การสถาปนาระเบียบการปกครองแห่งยุคสมัยใหม่ในทวีปเอลโดรา'
  },
  {
    id: 'ms_isekai_a5_n2_new_magic_order',
    arcId: 'main_isekai_crystal_crown',
    actNumber: 5,
    chapterId: 'act5_ch2',
    worldId: 'isekai',
    title: 'การเปลี่ยนผ่านของสมดุลเวทมนตร์แห่งโลก',
    narrativeTemplates: {
      direct:
        'ผลลัพธ์จากการจัดการกับแกนกลางมงกุฎผลึกได้เปลี่ยนธรรมชาติของเวทมนตร์ทั่วทั้งโลก {playerName} ร่วมกับหอคอยจอมเวทกำหนดแนวทางการใช้ชีวิตของผู้คนในศักราชใหม่!',
      supporter:
        'หอคอยจอมเวทกำลังปรับปรุงระบบการศึกษาและพลังงานของเมืองให้สอดคล้องกับสมดุลเวทมนตร์ยุคใหม่',
      observer:
        'ชาวเมืองใน {cityName} ต่างสัมผัสได้ถึงการเปลี่ยนแปลงของกระแสมานาในธรรมชาติ',
      unaware:
        'วิถีชีวิตในเมืองค่อยๆ ปรับตัวเข้าสู่ยุคสมัยใหม่หลังสงคราม'
    },
    actors: ['RESEARCH_LEADER', 'GUILD_LEADER'],
    locations: ['นครหลวงเอลโดรา', 'หุบเขาเวหาและซากโบราณ'],
    prerequisites: {
      minAgeYears: 25,
      requiredResolvedNodes: ['ms_isekai_a4_n3_hero_destiny_clash'],
      anyOfResolvedNodes: ['ms_isekai_a4_n3_hero_destiny_clash']
    },
    priority: 95,
    availableChoices: [
      {
        id: 'c_ms_ise_a5n2_embrace_mana_rebirth',
        text: 'สถาปนาสภาผู้พิทักษ์ชีพจรมานาเพื่อรักษาสมดุลพลังเวทชั่วนิรันดร์',
        requirements: {
          forbiddenFlags: ['ms_isekai_climax_shattered_magic']
        },
        difficulty: 0,
        shortTermPreview: 'ฟื้นฟูธรรมชาติและพลังเวทบริสุทธิ์ทั่วทวีป',
        longTermPreview: 'บรรลุฉากจบหลัก "การฟื้นฟูสมดุลชีพจรมานาโลก"',
        successOutcome: {
          statChanges: { mana: 6, int: 4, fame: 20, hp: -8, stress: 8 },
          setFlags: ['ending_isekai_mana_equilibrium', 'main_story_ended'],
          worldChanges: { stability: 25, threatLevel: -30, economy: 18 },
          narrativeText:
            'ชีพจรมานาของโลกได้รับการฟื้นฟูอย่างสมบูรณ์ ผืนแผ่นดินเอลโดรากลับมาอุดมสมบูรณ์และปลอดจากมลพิษหุบเหว!'
        }
      },
      {
        id: 'c_ms_ise_a5n2_pioneer_post_magic_age',
        text: 'บุกเบิกวิทยาการช่างฝีมือและเครื่องจักรกลทดแทนเวทมนตร์โบราณที่สูญสลาย',
        difficulty: 0,
        shortTermPreview: 'เปลี่ยนผ่านสังคมสู่ยุคแห่งวิทยาการและปัญญามนุษย์',
        longTermPreview: 'บรรลุฉากจบหลัก "การสลายระบบเวทมนตร์โบราณ"',
        successOutcome: {
          statChanges: { int: 6, money: 250, fame: 18, mana: -4, stress: 6 },
          setFlags: ['ending_isekai_fading_magic', 'main_story_ended'],
          worldChanges: { economy: 20, threatLevel: -35, stability: 15 },
          narrativeText:
            'แม้เวทมนตร์ระดับสูงจะจางหายไปพร้อมกับหุบเหว แต่วิทยาการและนวัตกรรมของมนุษย์ได้นำพาทวีปเอลโดราสู่อนาคตที่พึ่งพาตนเองได้อย่างแท้จริง!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_ise_a5n2_mana_harmony',
        label: 'สมดุลพลังเวทแห่งทวีปเอลโดราได้รับการฟื้นฟู',
        condition: { requiredFlags: ['ms_isekai_climax_equilibrium'] },
        weight: 60,
        narrativeSummary:
          'หอคอยจอมเวทและมหาวิหารร่วมกันดูแลค่ายกลชีพจรมานา ทำให้สมดุลพลังเวทของโลกกลับคืนสู่ความบริสุทธิ์',
        worldChanges: { stability: 25, threatLevel: -30 },
        endingId: 'ending_isekai_mana_equilibrium',
        historicalImpact: 'การฟื้นฟูสมดุลชีพจรมานาแห่งทวีปเอลโดรา'
      },
      {
        id: 'auto_ise_a5n2_magic_fades',
        label: 'เวทมนตร์โบราณเสื่อมสลาย เปิดฉากยุคแห่งวิทยาการมนุษย์',
        condition: { requiredFlags: ['ms_isekai_climax_shattered_magic'] },
        weight: 40,
        narrativeSummary:
          'การสลายตัวของมงกุฎผลึกทำให้เวทมนตร์ระดับสูงค่อยๆ จางหายไปจากโลก มนุษยชาติเริ่มต้นพัฒนาเครื่องจักรและช่างฝีมือขึ้นมาทดแทน',
        worldChanges: { economy: 15, threatLevel: -35 },
        endingId: 'ending_isekai_fading_magic',
        historicalImpact: 'การสิ้นสุดของยุคเวทมนตร์โบราณและการก้าวสู่ยุควิทยาการ'
      }
    ],
    consequences: {},
    nextNodes: [],
    fallbackNodes: [],
    historicalImpact: 'การเปลี่ยนแปลงของระบบเวทมนตร์แห่งทวีปเอลโดราในยุคใหม่'
  },
  {
    id: 'ms_isekai_a5_n3_dark_or_fractured_era',
    arcId: 'main_isekai_crystal_crown',
    actNumber: 5,
    chapterId: 'act5_ch3',
    worldId: 'isekai',
    title: 'ม่านหมอกเหนือแผ่นดินที่บอบช้ำ: ยุคสงครามยืดเยื้อหรือรัตติกาลหุบเหว',
    narrativeTemplates: {
      direct:
        'ผลจากความสูญเสียในมหาสงครามทำให้ทวีปเอลโดราเข้าสู่ยุคมืด {playerName} ต้องยืนหยัดนำผู้รอดชีวิตสร้างป้อมปราการแห่งความหวังท่ามกลางแผ่นดินที่แตกเป็นเสี่ยง!',
      supporter:
        'ผู้รอดชีวิตและกองกำลังต่อต้านต้องการเสบียงและที่พักพิงเพื่อยืนหยัดในยุคสมัยที่ยากลำบาก',
      observer:
        'ผู้คนใน {cityName} ต้องปรับตัวใช้ชีวิตภายใต้แนวป้องกันที่เข้มงวดและภาวะสงครามที่ยังไม่สิ้นสุด',
      unaware:
        'ชีวิตประจำวันในเมืองเต็มไปด้วยความระมัดระวังและการพึ่งพาอาศัยกันของชุมชน'
    },
    actors: ['CRISIS_RESPONDER', 'MILITARY_COMMANDER', 'ANTAGONIST'],
    locations: ['ป้อมปราการศิลาทมิฬ', 'นครหลวงเอลโดรา'],
    prerequisites: {
      minAgeYears: 25,
      requiredResolvedNodes: ['ms_isekai_a4_n3_hero_destiny_clash'],
      anyOfResolvedNodes: ['ms_isekai_a4_n3_hero_destiny_clash']
    },
    priority: 96,
    availableChoices: [
      {
        id: 'c_ms_ise_a5n3_fortify_free_bastion',
        text: 'ร่วมก่อตั้งป้อมปราการเสรีเพื่อปกป้องผู้รอดชีวิตในยุคสงครามยืดเยื้อ',
        difficulty: 0,
        shortTermPreview: 'สร้างฐานที่มั่นที่ปลอดภัยให้ผู้คน',
        longTermPreview: 'บันทึกฉากจบ "ยุคสมัยแห่งสงครามยืดเยื้อ"',
        successOutcome: {
          statChanges: { fame: 18, str: 3, vit: 3, hp: -10, stress: 8 },
          setFlags: ['ending_isekai_endless_war', 'main_story_ended'],
          worldChanges: { publicSafety: 8, stability: 4 },
          narrativeText:
            'แม้สงครามในทวีปจะยังคงยืดเยื้อต่อไป แต่ป้อมปราการที่คุณร่วมสร้างได้กลายเป็นร่มโพธิ์ร่มไทรให้ผู้คนนับหมื่น!'
        }
      },
      {
        id: 'c_ms_ise_a5n3_underground_resistance',
        text: 'จัดตั้งขบวนการต่อต้านใต้ดินท่ามกลางการยึดครองของกองทัพหุบเหว',
        difficulty: 0,
        shortTermPreview: 'รักษาเปลวไฟแห่งความหวังของมนุษยชาติ',
        longTermPreview: 'บันทึกฉากจบ "รัตติกาลแห่งหุบเหวครองทวีป"',
        successOutcome: {
          statChanges: { fame: 15, sense: 4, mood: 5, hp: -8, stress: 12 },
          setFlags: ['ending_isekai_abyss_triumph', 'main_story_ended'],
          worldChanges: { publicSafety: 4 },
          narrativeText:
            'แม้ฝ่ายอสูรจะได้รับชัยชนะในศึกใหญ่ แต่คุณและขบวนการผู้รอดชีวิตยังคงรักษาเปลวไฟแห่งความหวังไว้รอวันกอบกู้!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_ise_a5n3_abyss_dominion',
        label: 'กองทัพหุบเหวสถาปนาอำนาจเหนือใจกลางทวีป',
        condition: { requiredFlags: ['ms_isekai_climax_abyss_win'] },
        weight: 60,
        narrativeSummary:
          'จอมมารและกองทัพอสูรเข้ายึดครองพื้นที่ใจกลางทวีปเอลโดรา มนุษยชาติต้องถอยร่นไปตั้งมั่นตามหัวเมืองชายฝั่ง',
        worldChanges: { threatLevel: 25, stability: -20 },
        endingId: 'ending_isekai_abyss_triumph',
        historicalImpact: 'ทวีปเอลโดราเข้าสู่ยุครัตติกาลภายใต้การยึดครองของฝ่ายอสูร'
      },
      {
        id: 'auto_ise_a5n3_endless_conflict',
        label: 'ทวีปเอลโดราเข้าสู่ยุคสงครามยืดเยื้อไร้ผู้ชนะเด็ดขาด',
        weight: 40,
        narrativeSummary:
          'ไม่มีฝ่ายใดสามารถรวบรวมมงกุฎผลึกที่แตกสลายได้ ทวีปเอลโดราแบ่งออกเป็นเขตอิทธิพลที่ทำสงครามยืดเยื้อต่อเนื่องยาวนาน',
        worldChanges: { warTension: 18, stability: -8 },
        endingId: 'ending_isekai_endless_war',
        historicalImpact: 'ทวีปเอลโดราเข้าสู่ยุคสมัยแห่งสงครามยืดเยื้อ'
      }
    ],
    consequences: {},
    nextNodes: [],
    fallbackNodes: [],
    historicalImpact: 'บทสรุปแห่งศักราชหลังมหาสงครามมงกุฎผลึก'
  }
];

/**
 * PHASE 5 SECTION 14: 3 ISEKAI SIDE STORY ARCS (3 Nodes each = 9 Nodes)
 */
export const ISEKAI_SIDE_STORY_NODES: StoryNodeDefinition[] = [
  // SIDE ARC 1: คัมภีร์ต้องห้ามแห่งหอคอยดารา (The Forbidden Starlight Grimoire)
  {
    id: 'side_isekai_grimoire_1',
    arcId: 'side_arc_isekai_grimoire',
    actNumber: 1,
    chapterId: 'side_grimoire_1',
    worldId: 'isekai',
    isSideArc: true,
    title: '[เนื้อเรื่องเสริม] คัมภีร์ที่สาบสูญแห่งหอคอยอาร์เคน',
    narrativeTemplates: {
      direct: 'หอสมุดชั้นใต้ดินของหอคอยจอมเวทถูกเปิดออกหลังแผ่นดินไหวมานา มีผู้พบเบาะแสของ "คัมภีร์ดาราต้องห้าม" และเชิญ {playerName} ร่วมตรวจสอบ',
      supporter: 'นักวิชาการกำลังระดมทุนเพื่อบูรณะห้องสมุดโบราณที่เพิ่งถูกค้นพบ',
      observer: 'มีข่าวลือในหมู่จอมเวทเรื่องการค้นพบห้องนิรภัยลับใต้หอคอยอาร์เคน',
      unaware: 'หอคอยจอมเวทประกาศรับซื้อตำราเก่าในราคาสูง'
    },
    actors: ['RESEARCH_LEADER'],
    locations: ['นครหลวงเอลโดรา'],
    prerequisites: { minAgeYears: 15 },
    priority: 70,
    availableChoices: [
      {
        id: 'c_side_ise_grim1_join',
        text: 'เข้าร่วมสำรวจห้องนิรภัยใต้หอคอยเพื่อค้นหาคัมภีร์โบราณ',
        difficulty: 30,
        primaryStat: 'int',
        shortTermPreview: 'ได้รับความรู้เวทมนตร์โบราณ',
        longTermPreview: 'เปิดสายเนื้อเรื่องคัมภีร์ดาราต้องห้าม',
        successOutcome: {
          statChanges: { int: 3, mana: 3 },
          setFlags: ['side_ise_grimoire_found'],
          narrativeText: 'คุณค้นพบคัมภีร์ดาราที่ถูกผนึกไว้ด้วยอักขระโบราณ!'
        }
      },
      {
        id: 'c_side_ise_grim1_pass',
        text: 'มอบหมายให้หอคอยจอมเวทจัดการตรวจสอบตามระเบียบ',
        difficulty: 0,
        shortTermPreview: 'ปลอดภัย · ได้รับค่าตอบแทนเล็กน้อย',
        longTermPreview: 'หัวหน้านักวิจัยเป็นผู้เก็บรักษาคัมภีร์',
        successOutcome: {
          statChanges: { money: 40, fame: -1 },
          setFlags: ['side_ise_grimoire_tower_kept'],
          narrativeText: 'คุณส่งมอบเบาะแสให้หอคอยจอมเวทและได้รับเงินรางวัลนำส่ง โดยสละสิทธิ์การมีชื่อในผลงานวิจัย'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_side_ise_grim1',
        label: 'หอคอยจอมเวทค้นพบคัมภีร์ดาราในห้องนิรภัยใต้ดิน',
        weight: 100,
        narrativeSummary: 'นักวิจัยแห่งหอคอยอาร์เคนค้นพบคัมภีร์ดาราต้องห้ามในห้องนิรภัยชั้นใต้ดิน',
        setFlags: ['side_ise_grimoire_tower_kept'],
        historicalImpact: 'การค้นพบคัมภีร์ดาราต้องห้ามใต้หอคอยอาร์เคน'
      }
    ],
    consequences: {},
    nextNodes: ['side_isekai_grimoire_2'],
    fallbackNodes: ['side_isekai_grimoire_2'],
    historicalImpact: 'คัมภีร์ดาราต้องห้ามปรากฏขึ้นอีกครั้ง'
  },
  {
    id: 'side_isekai_grimoire_2',
    arcId: 'side_arc_isekai_grimoire',
    actNumber: 2,
    chapterId: 'side_grimoire_2',
    worldId: 'isekai',
    isSideArc: true,
    title: '[เนื้อเรื่องเสริม] การลอบโจรกรรมคัมภีร์ดาราในคืนจันทร์มืด',
    narrativeTemplates: {
      direct: 'จอมเวทนอกรีตบุกหอคอยในคืนจันทร์มืดเพื่อชิงคัมภีร์ดารา! {playerName} อยู่ในเหตุการณ์และต้องตัดสินใจสกัดกั้น!',
      supporter: 'หอคอยจอมเวทตั้งรางวัลนำจับกลุ่มจอมเวทนอกรีตที่พยายามโจรกรรมคัมภีร์',
      observer: 'เกิดการปะทะด้วยเวทมนตร์บนยอดหอคอยอาร์เคนในคืนจันทร์มืด',
      unaware: 'มีเสียงระเบิดเวทมนตร์ดังมาจากเขตหอคอยในช่วงดึก'
    },
    actors: ['RESEARCH_LEADER', 'ANTAGONIST'],
    locations: ['นครหลวงเอลโดรา'],
    prerequisites: {
      minAgeYears: 17,
      requiredResolvedNodes: ['side_isekai_grimoire_1']
    },
    priority: 72,
    availableChoices: [
      {
        id: 'c_side_ise_grim2_defend',
        text: 'เข้าปะทะสกัดจอมเวทนอกรีตเพื่อปกป้องคัมภีร์',
        difficulty: 38,
        primaryStat: 'mana',
        combatCheck: true,
        shortTermPreview: 'ปกป้องคัมภีร์สำเร็จ · ได้รับชื่อเสียง',
        longTermPreview: 'นำไปสู่การถอดรหัสเวทมนตร์ชั้นสูงในขั้นสุดท้าย',
        successOutcome: {
          statChanges: { mana: 4, fame: 8, money: 100 },
          setFlags: ['side_ise_grimoire_protected'],
          narrativeText: 'คุณซัดเวทสกัดผู้บุกรุกและรักษาคัมภีร์ดาราไว้ได้สำเร็จ!'
        },
        failureOutcome: {
          statChanges: { hp: -15 },
          setFlags: ['side_ise_grimoire_stolen'],
          narrativeText: 'คนร้ายใช้ม้วนคัมภีร์เคลื่อนย้ายหนีไปพร้อมกับส่วนหนึ่งของตำรา'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_side_ise_grim2',
        label: 'หน่วยพิทักษ์หอคอยปะทะผู้บุกรุกที่หวังชิงคัมภีร์ดารา',
        weight: 100,
        narrativeSummary: 'หน่วยพิทักษ์หอคอยอาร์เคนปะทะกับจอมเวทนอกรีตและรักษาตำราหลักไว้ได้',
        setFlags: ['side_ise_grimoire_protected'],
        historicalImpact: 'เหตุการณ์ชิงคัมภีร์ดาราที่หอคอยอาร์เคน'
      }
    ],
    consequences: {},
    nextNodes: ['side_isekai_grimoire_3'],
    fallbackNodes: ['side_isekai_grimoire_3'],
    historicalImpact: 'ศึกชิงคัมภีร์ดาราในคืนจันทร์มืด'
  },
  {
    id: 'side_isekai_grimoire_3',
    arcId: 'side_arc_isekai_grimoire',
    actNumber: 3,
    chapterId: 'side_grimoire_3',
    worldId: 'isekai',
    isSideArc: true,
    title: '[เนื้อเรื่องเสริม] บทสรุปคัมภีร์ดารา: ผนึกต้องห้ามหรือมรดกปัญญา',
    narrativeTemplates: {
      direct: 'การถอดรหัสคัมภีร์ดารามาถึงบทสุดท้าย {playerName} ต้องตัดสินใจว่าจะเผยแพร่เวทป้องกันให้สาธารณะหรือปิดผนึกส่วนที่เป็นอันตรายไปตลอดกาล',
      supporter: 'หอคอยจอมเวทเปิดรับมติเรื่องการจัดการองค์ความรู้จากคัมภีร์ดารา',
      observer: 'หอคอยจอมเวทประกาศผลสำเร็จในการศึกษามรดกเวทมนตร์จากคัมภีร์ดารา',
      unaware: 'จอมเวทในเมืองเริ่มใช้ค่ายกลคุ้มภัยรูปแบบใหม่'
    },
    actors: ['RESEARCH_LEADER'],
    locations: ['นครหลวงเอลโดรา'],
    prerequisites: {
      minAgeYears: 19,
      requiredResolvedNodes: ['side_isekai_grimoire_2']
    },
    priority: 74,
    availableChoices: [
      {
        id: 'c_side_ise_grim3_publish',
        text: 'ดัดแปลงเป็นค่ายกลคุ้มครองเมืองและเผยแพร่แก่นักผจญภัยทุกคน',
        difficulty: 0,
        shortTermPreview: 'เพิ่มความปลอดภัยสาธารณะและชื่อเสียง',
        longTermPreview: 'จบสายเนื้อเรื่องคัมภีร์ดาราแบบมรดกปัญญาเพื่อส่วนรวม',
        successOutcome: {
          statChanges: { int: 4, fame: 12, mood: 8, stress: 6 },
          setFlags: ['side_arc_isekai_grimoire_good_end'],
          worldChanges: { publicSafety: 6, stability: 4 },
          narrativeText: 'องค์ความรู้จากคัมภีร์ถูกนำมาสร้างม่านพลังคุ้มครองเมืองให้ปลอดภัยยิ่งขึ้น!'
        }
      },
      {
        id: 'c_side_ise_grim3_monopolize',
        text: 'เก็บความลับบทเวทโจมตีขั้นสูงไว้ใช้เฉพาะตนเองและกลุ่มพันธมิตร',
        difficulty: 0,
        shortTermPreview: 'พลังเวทส่วนตัวเพิ่มขึ้นอย่างมาก แต่ถูกหอคอยจอมเวทระแวง',
        longTermPreview: 'จบสายเนื้อเรื่องคัมภีร์ดาราแบบผู้ถือครองศาสตร์ลับ',
        successOutcome: {
          statChanges: { mana: 8, str: 3, fame: -5, stress: 5 },
          setFlags: ['side_arc_isekai_grimoire_secret_end'],
          narrativeText: 'คุณซึมซับแก่นเวทดาราต้องห้ามไว้เป็นไพ่ตายเฉพาะตัว ท่ามกลางสายตาหวาดระแวงจากสภาจอมเวท!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_side_ise_grim3',
        label: 'หอคอยจอมเวทนำความรู้จากคัมภีร์ดารามาเสริมม่านพลังเมือง',
        weight: 100,
        narrativeSummary: 'หอคอยอาร์เคนประยุกต์ค่ายกลจากคัมภีร์ดารามาเสริมความแข็งแกร่งให้กำแพงเมือง',
        worldChanges: { publicSafety: 4 },
        setFlags: ['side_arc_isekai_grimoire_good_end'],
        historicalImpact: 'การประยุกต์คัมภีร์ดาราสู่ค่ายกลพิทักษ์เมือง'
      }
    ],
    consequences: {},
    nextNodes: [],
    fallbackNodes: [],
    historicalImpact: 'บทสรุปแห่งตำนานคัมภีร์ดาราต้องห้าม'
  },

  // SIDE ARC 2: เส้นทางสายไหมทะเลทรายสีเงิน (The Silver Desert Caravan)
  {
    id: 'side_isekai_caravan_1',
    arcId: 'side_arc_isekai_caravan',
    actNumber: 1,
    chapterId: 'side_caravan_1',
    worldId: 'isekai',
    isSideArc: true,
    title: '[เนื้อเรื่องเสริม] การบุกเบิกเส้นทางการค้าเมืองท่าเซฟีเรีย',
    narrativeTemplates: {
      direct: 'สมาคมการค้าเซฟีเรียต้องการเปิดเส้นทางคาราวานใหม่ผ่านหุบเขาสีเงินและชวน {playerName} ร่วมบุกเบิก',
      supporter: 'สมาคมการค้าเปิดรับผู้ร่วมลงทุนในกองคาราวานสายใหม่',
      observer: 'กองคาราวานขนาดใหญ่กำลังรวบรวมผู้คุ้มกันที่เมืองท่าเซฟีเรีย',
      unaware: 'สินค้าแปลกใหม่จากแดนไกลเริ่มวางขายในตลาด'
    },
    actors: ['POLITICAL_MEDIATOR'],
    locations: ['เมืองท่าการค้าเซฟีเรีย'],
    prerequisites: { minAgeYears: 16 },
    priority: 68,
    availableChoices: [
      {
        id: 'c_side_ise_car1_invest',
        text: 'ร่วมเดินทางและลงทุนเปิดเส้นทางคาราวานสายใหม่ (60 เหรียญ)',
        requirements: { minMoney: 60 },
        difficulty: 22,
        primaryStat: 'int',
        shortTermPreview: 'ลงทุน 60 เหรียญ · ลุ้นผลกำไรและโอกาสทางธุรกิจระยะยาว',
        longTermPreview: 'เริ่มต้นสายเนื้อเรื่องเส้นทางการค้าเซฟีเรีย',
        successOutcome: {
          statChanges: { money: 40, fame: 5, int: 2 },
          setFlags: ['side_ise_caravan_started'],
          worldChanges: { economy: 3 },
          narrativeText: 'การเดินทางเที่ยวแรกประสบความสำเร็จและทำกำไรกลับมาอย่างงดงาม!'
        },
        failureOutcome: {
          statChanges: { money: -45, stress: 5 },
          setFlags: ['side_ise_caravan_started'],
          narrativeText: 'พายุทรายทำให้ขบวนสินค้าเที่ยวแรกเสียหายจนขาดทุนบางส่วน แต่ยังเปิดเส้นทางสำรวจได้สำเร็จ'
        }
      },
      {
        id: 'c_side_ise_car1_escort',
        text: 'รับจ้างเป็นหน่วยคุ้มกันกองคาราวานโดยไม่ต้องใช้เงินลงทุน',
        difficulty: 28,
        primaryStat: 'str',
        shortTermPreview: 'รับค่าจ้าง 70 เหรียญ',
        longTermPreview: 'สร้างชื่อเสียงในหมู่พ่อค้าเซฟีเรีย',
        successOutcome: {
          statChanges: { money: 70, str: 2, fame: 4 },
          setFlags: ['side_ise_caravan_started'],
          narrativeText: 'คุณคุ้มกันกองคาราวานผ่านช่องเขาได้อย่างปลอดภัย'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_side_ise_car1',
        label: 'สมาคมการค้าเซฟีเรียเปิดเส้นทางคาราวานสายใหม่',
        weight: 100,
        narrativeSummary: 'สมาคมพ่อค้าเมืองท่าเซฟีเรียเริ่มบุกเบิกเส้นทางการค้าใหม่เชื่อมระหว่างอาณาจักร',
        worldChanges: { economy: 2 },
        setFlags: ['side_ise_caravan_started'],
        historicalImpact: 'การเปิดเส้นทางคาราวานหุบเขาสีเงิน'
      }
    ],
    consequences: {},
    nextNodes: ['side_isekai_caravan_2'],
    fallbackNodes: ['side_isekai_caravan_2'],
    historicalImpact: 'จุดเริ่มต้นเส้นทางคาราวานสายใหม่แห่งเซฟีเรีย'
  },
  {
    id: 'side_isekai_caravan_2',
    arcId: 'side_arc_isekai_caravan',
    actNumber: 2,
    chapterId: 'side_caravan_2',
    worldId: 'isekai',
    isSideArc: true,
    title: '[เนื้อเรื่องเสริม] ศึกปราบกองโจรทะเลทรายและภาษีเถื่อน',
    narrativeTemplates: {
      direct: 'กลุ่มโจรติดอาวุธเข้าตั้งด่านรีดไถกองคาราวานบนเส้นทางสายใหม่ {playerName} ต้องเลือกว่าจะปราบปรามหรือเจรจาแบ่งผลประโยชน์',
      supporter: 'สมาคมพ่อค้ากำลังระดมทุนจ้างนักผจญภัยปราบกองโจรที่คุกคามเส้นทางการค้า',
      observer: 'ราคาสินค้าผันผวนจากการที่กองโจรเข้าปิดกั้นเส้นทางคาราวานหุบเขาสีเงิน',
      unaware: 'พ่อค้าในตลาดบ่นเรื่องความล่าช้าของขบวนสินค้า'
    },
    actors: ['GUILD_LEADER', 'POLITICAL_MEDIATOR'],
    locations: ['เมืองท่าการค้าเซฟีเรีย'],
    prerequisites: {
      minAgeYears: 18,
      requiredResolvedNodes: ['side_isekai_caravan_1']
    },
    priority: 70,
    availableChoices: [
      {
        id: 'c_side_ise_car2_crush_bandits',
        text: 'นำกำลังเข้ากวาดล้างค่ายโจรเพื่อเปิดทางค้าเสรี',
        difficulty: 36,
        primaryStat: 'str',
        combatCheck: true,
        shortTermPreview: 'รับเงินรางวัล 130 เหรียญ · เส้นทางการค้าปลอดภัย',
        longTermPreview: 'นำไปสู่ความรุ่งเรืองของสมาคมการค้าเสรี',
        successOutcome: {
          statChanges: { money: 130, fame: 8, str: 2 },
          setFlags: ['side_ise_bandits_cleared'],
          worldChanges: { publicSafety: 5, economy: 4 },
          narrativeText: 'คุณบุกทลายค่ายโจรและยึดสินค้าที่ถูกปล้นคืนมาให้กองคาราวานได้ทั้งหมด!'
        }
      },
      {
        id: 'c_side_ise_car2_hire_mercs',
        text: 'เจรจาเปลี่ยนกลุ่มโจรให้กลายเป็นหน่วยรับจ้างคุ้มกันเส้นทาง',
        difficulty: 32,
        primaryStat: 'int',
        shortTermPreview: 'เปลี่ยนศัตรูเป็นคนงานคุ้มกันเส้นทาง',
        longTermPreview: 'ได้กองกำลังคุ้มกันคาราวานกึ่งทหารในสังกัด',
        successOutcome: {
          statChanges: { int: 3, fame: 6, money: 80 },
          setFlags: ['side_ise_bandits_recruited'],
          worldChanges: { economy: 4 },
          narrativeText: 'ด้วยข้อเสนอที่ชาญฉลาด หัวหน้าโจรยอมวางอาวุธและมารับจ้างคุ้มกันขบวนสินค้าอย่างถูกกฎหมาย!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_side_ise_car2',
        label: 'กิลด์นักผจญภัยส่งทีมปราบกองโจรเส้นทางคาราวาน',
        weight: 100,
        narrativeSummary: 'กิลด์นักผจญภัยร่วมกับสมาคมพ่อค้าเข้ากวาดล้างกองโจรตามเส้นทางหุบเขาสีเงิน',
        worldChanges: { publicSafety: 3, economy: 2 },
        setFlags: ['side_ise_bandits_cleared'],
        historicalImpact: 'การจัดระเบียบความปลอดภัยเส้นทางคาราวานเซฟีเรีย'
      }
    ],
    consequences: {},
    nextNodes: ['side_isekai_caravan_3'],
    fallbackNodes: ['side_isekai_caravan_3'],
    historicalImpact: 'การปราบปรามภัยคุกคามบนเส้นทางการค้าเซฟีเรีย'
  },
  {
    id: 'side_isekai_caravan_3',
    arcId: 'side_arc_isekai_caravan',
    actNumber: 3,
    chapterId: 'side_caravan_3',
    worldId: 'isekai',
    isSideArc: true,
    title: '[เนื้อเรื่องเสริม] มหานครการค้าเสรีแห่งเซฟีเรีย',
    narrativeTemplates: {
      direct: 'เส้นทางคาราวานหุบเขาสีเงินเติบโตจนกลายเป็นหัวใจเศรษฐกิจของทวีป {playerName} ได้รับเชิญให้กำหนดธรรมนูญการค้าใหม่!',
      supporter: 'ผู้ถือหุ้นกองคาราวานได้รับเงินปันผลก้อนใหญ่จากการเติบโตของเมืองท่าเซฟีเรีย',
      observer: 'เมืองท่าเซฟีเรียประกาศจัดงานมหกรรมการค้าข้ามอาณาจักรอย่างยิ่งใหญ่',
      unaware: 'ตลาดในเมืองคึกคักและมีสินค้าอุดมสมบูรณ์ในราคาย่อมเยา'
    },
    actors: ['POLITICAL_MEDIATOR'],
    locations: ['เมืองท่าการค้าเซฟีเรีย'],
    prerequisites: {
      minAgeYears: 20,
      requiredResolvedNodes: ['side_isekai_caravan_2']
    },
    priority: 73,
    availableChoices: [
      {
        id: 'c_side_ise_car3_free_port',
        text: 'สถาปนาเขตการค้าเสรีที่ช่วยเหลือผู้ประสบภัยสงครามทุกอาณาจักร',
        difficulty: 0,
        shortTermPreview: 'รับเงินปันผล 200 เหรียญและชื่อเสียงระดับทวีป',
        longTermPreview: 'จบสายเนื้อเรื่องคาราวานด้วยการสร้างเมืองท่ามนุษยธรรม',
        successOutcome: {
          statChanges: { money: 200, fame: 14, mood: 10, stress: 6 },
          setFlags: ['side_arc_isekai_caravan_freeport_end'],
          worldChanges: { economy: 8, stability: 6 },
          narrativeText: 'เซฟีเรียกลายเป็นศูนย์กลางการค้าและที่พึ่งพิงทางเศรษฐกิจของผู้คนทั่วทั้งทวีป!'
        }
      },
      {
        id: 'c_side_ise_car3_syndicate',
        text: 'รวมศูนย์สัมปทานการค้าเพื่อสร้างเครือข่ายทุนผู้มั่งคั่ง',
        difficulty: 0,
        shortTermPreview: 'รับผลกำไรมหาศาล 380 เหรียญ · เพิ่มความตึงเครียดทางสังคม',
        longTermPreview: 'จบสายเนื้อเรื่องคาราวานในฐานะเจ้าสัวใหญ่แห่งทวีป',
        successOutcome: {
          statChanges: { money: 380, int: 3, fame: 6, stress: 4 },
          setFlags: ['side_arc_isekai_caravan_tycoon_end'],
          worldChanges: { economy: 6, stability: -4 },
          narrativeText: 'คุณก้าวขึ้นเป็นผู้ถือหุ้นใหญ่ของเครือข่ายการค้าที่ทรงอิทธิพลที่สุดในเอลโดรา!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_side_ise_car3',
        label: 'เมืองท่าเซฟีเรียเติบโตเป็นศูนย์กลางเศรษฐกิจระดับทวีป',
        weight: 100,
        narrativeSummary: 'เครือข่ายคาราวานหุบเขาสีเงินหนุนให้เมืองท่าเซฟีเรียกลายเป็นศูนย์กลางการค้าเสรีแห่งเอลโดรา',
        worldChanges: { economy: 6 },
        setFlags: ['side_arc_isekai_caravan_freeport_end'],
        historicalImpact: 'ความรุ่งเรืองของเขตการค้าเสรีเมืองท่าเซฟีเรีย'
      }
    ],
    consequences: {},
    nextNodes: [],
    fallbackNodes: [],
    historicalImpact: 'บทสรุปการสถาปนาเครือข่ายการค้าแห่งเซฟีเรีย'
  },

  // SIDE ARC 3: พันธสัญญาวิญญาณพงไพรซิลวาเนีย (The Sylvanian Spirit Pact)
  {
    id: 'side_isekai_sylvania_1',
    arcId: 'side_arc_isekai_sylvania',
    actNumber: 1,
    chapterId: 'side_sylvania_1',
    worldId: 'isekai',
    isSideArc: true,
    title: '[เนื้อเรื่องเสริม] เสียงเพรียกจากมหาพฤกษาแห่งซิลวาเนีย',
    narrativeTemplates: {
      direct: 'มหาพฤกษาโบราณในป่าซิลวาเนียเริ่มเหี่ยวเฉาจากการปนเปื้อนของมานา {playerName} ได้รับคำเชิญจากผู้พิทักษ์พงไพรให้ร่วมค้นหาสาเหตุ',
      supporter: 'สหพันธรัฐซิลวาเนียเปิดรับบริจาคสมุนไพรและน้ำบริสุทธิ์เพื่อฟื้นฟูผืนป่า',
      observer: 'มีรายงานว่าสัตว์เวทในป่าซิลวาเนียเริ่มอพยพออกจากป่าลึก',
      unaware: 'สมุนไพรจากป่าซิลวาเนียเริ่มหายากขึ้นในตลาด'
    },
    actors: ['HERO_CANDIDATE', 'RESEARCH_LEADER'],
    locations: ['ป้อมปราการศิลาทมิฬ'],
    prerequisites: { minAgeYears: 15 },
    priority: 69,
    availableChoices: [
      {
        id: 'c_side_ise_syl1_cleanse',
        text: 'เดินทางเข้าสู่ป่าลึกเพื่อช่วยชำระล้างรากมหาพฤกษา',
        difficulty: 32,
        primaryStat: 'mana',
        shortTermPreview: 'เพิ่มความสามารถด้านมานาและประสาทสัมผัส',
        longTermPreview: 'ได้รับความไว้วางใจจากเผ่าเอลฟ์และจิตวิญญาณพงไพร',
        successOutcome: {
          statChanges: { mana: 4, sense: 3, mood: 5 },
          setFlags: ['side_ise_sylvania_aided'],
          narrativeText: 'พลังมานาของคุณช่วยชะลอการแพร่กระจายของพิษทมิฬในรากมหาพฤกษา!'
        }
      },
      {
        id: 'c_side_ise_syl1_harvest',
        text: 'เก็บเกี่ยวแก่นไม้เวทที่ร่วงหล่นมาจำหน่ายในเมือง',
        difficulty: 0,
        shortTermPreview: 'รับเงิน 90 เหรียญ',
        longTermPreview: 'ความสัมพันธ์กับผู้พิทักษ์พงไพรลดลง',
        successOutcome: {
          statChanges: { money: 90, fame: -3 },
          setFlags: ['side_ise_sylvania_exploited'],
          worldChanges: { stability: -2 },
          narrativeText: 'คุณนำแก่นไม้เวทหายากมาขายได้กำไรงาม แต่สร้างความไม่พอใจแก่ผู้พิทักษ์พงไพรอย่างหนัก'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_side_ise_syl1',
        label: 'ผู้พิทักษ์ซิลวาเนียเริ่มพิธีชำระล้างรากมหาพฤกษา',
        weight: 100,
        narrativeSummary: 'เหล่าผู้พิทักษ์แห่งซิลวาเนียระดมพลังเวทธรรมชาติเพื่อสกัดกั้นการปนเปื้อนของรากมหาพฤกษา',
        setFlags: ['side_ise_sylvania_aided'],
        historicalImpact: 'วิกฤตการปนเปื้อนของมหาพฤกษาแห่งซิลวาเนีย'
      }
    ],
    consequences: {},
    nextNodes: ['side_isekai_sylvania_2'],
    fallbackNodes: ['side_isekai_sylvania_2'],
    historicalImpact: 'ความผิดปกติของมหาพฤกษาแห่งป่าซิลวาเนีย'
  },
  {
    id: 'side_isekai_sylvania_2',
    arcId: 'side_arc_isekai_sylvania',
    actNumber: 2,
    chapterId: 'side_sylvania_2',
    worldId: 'isekai',
    isSideArc: true,
    title: '[เนื้อเรื่องเสริม] การตื่นของอสูรพฤกษาคลั่งในป่าลึก',
    narrativeTemplates: {
      direct: 'พิษมานาทำให้ผู้พิทักษ์โบราณกลายสภาพเป็นอสูรพฤกษาคลั่ง! {playerName} ต้องเข้าช่วยเหลือเผ่าเอลฟ์สยบความคลุ้มคลั่งนี้',
      supporter: 'กองกำลังพิทักษ์พงไพรต้องการลูกธนูเวทและยารักษาเพื่อรับมืออสูรพฤกษา',
      observer: 'เกิดการสั่นสะเทือนจากป่าซิลวาเนียจากการปะทะกับอสูรพฤกษาโบราณ',
      unaware: 'นักเดินทางเตือนไม่ให้เข้าใกล้แนวป่าตะวันตกในช่วงนี้'
    },
    actors: ['CRISIS_RESPONDER'],
    locations: ['ป้อมปราการศิลาทมิฬ'],
    prerequisites: {
      minAgeYears: 17,
      requiredResolvedNodes: ['side_isekai_sylvania_1']
    },
    priority: 71,
    availableChoices: [
      {
        id: 'c_side_ise_syl2_pacify',
        text: 'ใช้เวทชำระล้างสยบความคลุ้มคลั่งโดยไม่สังหารจิตวิญญาณผู้พิทักษ์',
        difficulty: 40,
        primaryStat: 'mana',
        secondaryStat: 'sense',
        shortTermPreview: 'ช่วยชีวิตจิตวิญญาณโบราณไว้ได้',
        longTermPreview: 'นำไปสู่การฟื้นฟูพันธสัญญาวิญญาณพงไพรที่สมบูรณ์',
        successOutcome: {
          statChanges: { mana: 5, fame: 10 },
          setFlags: ['side_ise_spirit_purified'],
          narrativeText: 'คุณปลดปล่อยผู้พิทักษ์พงไพรจากคำสาปทมิฬได้โดยไม่ต้องทำลายดวงจิต!'
        },
        failureOutcome: {
          statChanges: { hp: -16, str: 2 },
          setFlags: ['side_ise_spirit_slain'],
          narrativeText: 'ความคลุ้มคลั่งรุนแรงเกินไปจนต้องโค่นร่างอสูรพฤกษาลงเพื่อรักษาชีวิตผู้คน'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_side_ise_syl2',
        label: 'ผู้พิทักษ์พงไพรสยบอสูรพฤกษาคลั่งในป่าซิลวาเนีย',
        weight: 100,
        narrativeSummary: 'นักรบแห่งซิลวาเนียสามารถสยบอสูรพฤกษาที่คลุ้มคลั่งลงได้หลังการต่อสู้อันยาวนาน',
        setFlags: ['side_ise_spirit_purified'],
        historicalImpact: 'การสยบอสูรพฤกษาคลั่งในป่าซิลวาเนีย'
      }
    ],
    consequences: {},
    nextNodes: ['side_isekai_sylvania_3'],
    fallbackNodes: ['side_isekai_sylvania_3'],
    historicalImpact: 'ศึกสยบอสูรพฤกษาแห่งป่าซิลวาเนีย'
  },
  {
    id: 'side_isekai_sylvania_3',
    arcId: 'side_arc_isekai_sylvania',
    actNumber: 3,
    chapterId: 'side_sylvania_3',
    worldId: 'isekai',
    isSideArc: true,
    title: '[เนื้อเรื่องเสริม] บทสรุปพันธสัญญาแห่งมหาพฤกษา',
    narrativeTemplates: {
      direct: 'มหาพฤกษาแห่งซิลวาเนียกลับมาผลิบานอีกครั้ง {playerName} ได้รับเกียรติให้เลือกรับพรแห่งพันธสัญญาพงไพร!',
      supporter: 'สหพันธรัฐซิลวาเนียส่งของขวัญแทนคำขอบคุณแก่ผู้มีส่วนร่วมฟื้นฟูผืนป่า',
      observer: 'ป่าซิลวาเนียกลับมาเขียวขจีและแผ่ม่านพลังธรรมชาติปกป้องแคว้นใกล้เคียง',
      unaware: 'สมุนไพรคุณภาพสูงจากซิลวาเนียกลับมาวางจำหน่ายในตลาดอีกครั้ง'
    },
    actors: ['HERO_CANDIDATE'],
    locations: ['ป้อมปราการศิลาทมิฬ'],
    prerequisites: {
      minAgeYears: 19,
      requiredResolvedNodes: ['side_isekai_sylvania_2']
    },
    priority: 73,
    availableChoices: [
      {
        id: 'c_side_ise_syl3_blessing',
        text: 'รับพรแห่งอายุขัยและผูกพันธสัญญาให้ผืนป่าช่วยคุ้มครองเมืองมนุษย์',
        difficulty: 0,
        shortTermPreview: 'VIT +5 · HP ฟื้นฟู · ความปลอดภัยของโลกเพิ่มขึ้น',
        longTermPreview: 'จบสายเนื้อเรื่องซิลวาเนียด้วยพันธมิตรพงไพรถาวร',
        successOutcome: {
          statChanges: { vit: 5, hp: 20, fame: 12, stress: 5 },
          setFlags: ['side_arc_isekai_sylvania_harmony_end'],
          worldChanges: { publicSafety: 6, threatLevel: -5 },
          narrativeText: 'พรจากมหาพฤกษาเสริมพลังชีวิตให้คุณและกางม่านพลังธรรมชาติคุ้มครองพรมแดน!'
        }
      },
      {
        id: 'c_side_ise_syl3_timber_treaty',
        text: 'ทำข้อตกลงแลกเปลี่ยนทรัพยากรเวทมนตร์และสมุนไพรหายาก',
        difficulty: 0,
        shortTermPreview: 'รับเงิน 220 เหรียญและสมุนไพรล้ำค่า',
        longTermPreview: 'จบสายเนื้อเรื่องซิลวาเนียด้วยข้อตกลงการค้าสมุนไพร',
        successOutcome: {
          statChanges: { money: 220, int: 3, fame: 8, stress: 4, mood: -2 },
          setFlags: ['side_arc_isekai_sylvania_trade_end'],
          worldChanges: { economy: 6 },
          narrativeText: 'ข้อตกลงการค้าสมุนไพรสร้างความมั่งคั่งให้ทั้งสองดินแดนอย่างยั่งยืน!'
        }
      }
    ],
    autonomousOutcomes: [
      {
        id: 'auto_side_ise_syl3',
        label: 'มหาพฤกษาแห่งซิลวาเนียฟื้นคืนพลังและแผ่ม่านคุ้มครองพงไพร',
        weight: 100,
        narrativeSummary: 'มหาพฤกษาแห่งซิลวาเนียฟื้นคืนความสมบูรณ์และช่วยลดการแพร่กระจายของมลพิษมานา',
        worldChanges: { threatLevel: -4, stability: 4 },
        setFlags: ['side_arc_isekai_sylvania_harmony_end'],
        historicalImpact: 'การฟื้นฟูพันธสัญญามหาพฤกษาแห่งซิลวาเนีย'
      }
    ],
    consequences: {},
    nextNodes: [],
    fallbackNodes: [],
    historicalImpact: 'บทสรุปแห่งพันธสัญญาวิญญาณพงไพรซิลวาเนีย'
  }
];
