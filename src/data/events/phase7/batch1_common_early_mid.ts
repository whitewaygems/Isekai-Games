import { ContentPackDefinition, GameEventDefinition } from '../../../types/game';

interface CompactCommonEventSpec {
  id: string;
  title: string;
  category: GameEventDefinition['category'];
  minAge: number;
  maxAge: number;
  intensity: 1 | 2 | 3 | 4;
  rare?: boolean;
  unique?: boolean;
  weight?: number;
  cooldown?: number;
  req?: GameEventDefinition['requirements'];
  desc: string;
  altDesc?: { flag?: string; minStat?: [keyof GameEventDefinition['requirements']['minStats'] & string, number]; text: string };
  c1: {
    id: string;
    text: string;
    stat?: 'str' | 'agi' | 'vit' | 'int' | 'sense' | 'mana' | 'fame' | 'luck';
    diff?: number;
    short: string;
    long: string;
    winStats: Record<string, number>;
    winFlags?: string[];
    winText: string;
    failStats?: Record<string, number>;
    failFlags?: string[];
    failText?: string;
    npcAff?: number;
    followUpId?: string;
    followUpDelay?: number;
  };
  c2: {
    id: string;
    text: string;
    stat?: 'str' | 'agi' | 'vit' | 'int' | 'sense' | 'mana' | 'fame' | 'luck';
    diff?: number;
    short: string;
    long: string;
    winStats: Record<string, number>;
    winFlags?: string[];
    winText: string;
    failStats?: Record<string, number>;
    failFlags?: string[];
    failText?: string;
    npcAff?: number;
  };
  c3?: {
    id: string;
    text: string;
    short: string;
    long: string;
    winStats: Record<string, number>;
    winFlags?: string[];
    winText: string;
  };
}

function hasBatch1StatCost(stats: Record<string, number>, npcAff?: number): boolean {
  if ((npcAff ?? 0) < 0) return true;
  return Object.entries(stats).some(([k, v]) => (k === 'stress' ? v > 0 : v < 0));
}

function buildCommonBatchEvent(spec: CompactCommonEventSpec, packId: string): GameEventDefinition {
  const isChildhoodOnly = spec.category === 'childhood' || spec.maxAge <= 11;
  const c1Diff =
    spec.c1.diff !== undefined
      ? spec.c1.diff === 0 && !isChildhoodOnly && !hasBatch1StatCost(spec.c1.winStats, spec.c1.npcAff)
        ? 18
        : spec.c1.diff
      : isChildhoodOnly
      ? 0
      : 25;
  const c2NeedsCheck =
    !isChildhoodOnly &&
    (spec.c2.diff ?? 0) === 0 &&
    !hasBatch1StatCost(spec.c2.winStats, spec.c2.npcAff);
  const c2Diff = c2NeedsCheck ? Math.max(12, Math.round(c1Diff * 0.5)) : spec.c2.diff ?? 0;

  const choices: GameEventDefinition['choices'] = [
    {
      id: spec.c1.id,
      text: spec.c1.text,
      difficulty: c1Diff,
      primaryStat: spec.c1.stat ?? 'int',
      shortTermPreview: spec.c1.short,
      longTermPreview: spec.c1.long,
      successOutcome: {
        statChanges: spec.c1.winStats,
        setFlags: spec.c1.winFlags,
        npcEffects: spec.c1.npcAff ? { role: 'friend', affectionDelta: spec.c1.npcAff } : undefined,
        scheduleConsequence:
          spec.c1.followUpId
            ? {
                delayMonths: spec.c1.followUpDelay ?? 12,
                forcedEventId: spec.c1.followUpId,
                description: `ผลสืบเนื่องจาก: ${spec.title}`
              }
            : undefined,
        narrativeText: spec.c1.winText
      },
      failureOutcome:
        spec.c1.failText || c1Diff > 0
          ? {
              statChanges: spec.c1.failStats ?? { stress: 5, mood: -4 },
              setFlags: spec.c1.failFlags,
              narrativeText:
                spec.c1.failText ?? `${spec.c1.winText} แม้จะต้องเผชิญอุปสรรคมากกว่าที่คาดไว้`
            }
          : undefined
    },
    {
      id: spec.c2.id,
      text: spec.c2.text,
      difficulty: c2Diff,
      primaryStat: spec.c2.stat ?? (c2Diff > 0 ? 'sense' : undefined),
      shortTermPreview: spec.c2.short,
      longTermPreview: spec.c2.long,
      successOutcome: {
        statChanges: spec.c2.winStats,
        setFlags: spec.c2.winFlags,
        npcEffects: spec.c2.npcAff ? { role: 'parent', affectionDelta: spec.c2.npcAff } : undefined,
        narrativeText: spec.c2.winText
      },
      failureOutcome:
        spec.c2.failText || c2Diff > 0
          ? {
              statChanges: spec.c2.failStats ?? { sense: 1, stress: 2 },
              setFlags: spec.c2.failFlags ?? spec.c2.winFlags,
              narrativeText:
                spec.c2.failText ?? `${spec.c2.winText} แม้จะต้องปรับตัวและใช้ความพยายามเพิ่มเติม`
            }
          : undefined
    }
  ];

  if (spec.c3) {
    const c3HasCost = hasBatch1StatCost(spec.c3.winStats);
    const c3Stats =
      isChildhoodOnly || c3HasCost
        ? spec.c3.winStats
        : {
            ...spec.c3.winStats,
            stress: Math.min(spec.c3.winStats.stress ?? -2, -2),
            fame: -1
          };
    choices.push({
      id: spec.c3.id,
      text: spec.c3.text,
      difficulty: 0,
      shortTermPreview: spec.c3.short,
      longTermPreview: spec.c3.long,
      successOutcome: {
        statChanges: c3Stats,
        setFlags: spec.c3.winFlags,
        narrativeText: spec.c3.winText
      }
    });
  }

  return {
    id: spec.id,
    title: spec.title,
    world: 'common',
    category: spec.category,
    packId,
    intensityLevel: spec.intensity,
    isRareEvent: Boolean(spec.rare),
    descriptionTemplate: spec.desc,
    descriptionVariants: spec.altDesc
      ? [
          {
            condition: {
              requiredFlags: spec.altDesc.flag ? [spec.altDesc.flag] : undefined
            },
            text: spec.altDesc.text
          }
        ]
      : undefined,
    requirements: {
      minAgeYears: spec.minAge,
      maxAgeYears: spec.maxAge,
      ...(spec.req || {})
    },
    weight: spec.weight ?? (spec.rare ? 7 : 22),
    cooldownMonths: spec.cooldown ?? 36,
    uniqueOncePerLife: spec.unique ?? spec.rare ?? false,
    choices
  };
}

const BATCH1_SPECS: CompactCommonEventSpec[] = [
  // ==========================================
  // INFANCY & EARLY CHILDHOOD (AGE 0-5) — 10 EVENTS
  // ==========================================
  {
    id: 'p7_com_001_first_footsteps_curiosity',
    title: 'ก้าวแรกแห่งความอยากรู้อยากเห็น',
    category: 'childhood',
    minAge: 1,
    maxAge: 3,
    intensity: 1,
    unique: true,
    req: { requiresAliveNpcRole: 'parent' },
    desc: 'ในวัยหัดเดิน {playerName} พยายามก้าวข้ามธรณีประตูบ้านใน {cityName} โดยมี {npcName} คอยเฝ้ามองด้วยรอยยิ้ม',
    c1: {
      id: 'c_walk_boldly',
      text: 'ก้าวเดินไปข้างหน้าอย่างมุ่งมั่นไม่กลัวล้ม',
      stat: 'agi',
      diff: 15,
      short: 'ฝึกการทรงตัวและความคล่องตัวตั้งแต่วัยเยาว์',
      long: 'หล่อหลอมบุคลิกกล้าแสดงออก',
      winStats: { agi: 2, vit: 1, mood: 4 },
      winFlags: ['p7_early_bold_walker'],
      winText: 'คุณก้าวเดินได้อย่างมั่นคงเกินวัยจนครอบครัวปรบมือชื่นชม',
      failStats: { vit: 1, mood: 1 },
      failText: 'แม้จะสะดุดล้มลงบนพรมแต่คุณก็หัวเราะและลุกขึ้นยืนใหม่ได้ทันที'
    },
    c2: {
      id: 'c_reach_parent_hand',
      text: 'ยื่นมือไปจับนิ้วของพ่อแม่เพื่อก้าวเดินอย่างปลอดภัย',
      short: 'สร้างความอบอุ่นและความผูกพันในครอบครัว',
      long: 'เติบโตท่ามกลางความไว้วางใจ',
      winStats: { mood: 5, sense: 1 },
      winText: 'สัมผัสอันอบอุ่นของครอบครัวช่วยให้ก้าวแรกของคุณเต็มไปด้วยความมั่นใจ',
      npcAff: 6
    }
  },
  {
    id: 'p7_com_002_lullaby_of_homeland',
    title: 'บทเพลงกล่อมเด็กแห่งบ้านเกิด',
    category: 'childhood',
    minAge: 0,
    maxAge: 4,
    intensity: 1,
    req: { requiresAliveNpcRole: 'parent' },
    desc: 'ค่ำคืนที่ลมหนาวพัดผ่าน {cityName} ผู้ปกครองร้องเพลงพื้นบ้านโบราณกล่อม {playerName} ให้หลับใหล',
    c1: {
      id: 'c_listen_melody',
      text: 'ตั้งใจฟังท่วงทำนองและเสียงดนตรีอย่างสงบ',
      stat: 'sense',
      diff: 10,
      short: 'พัฒนาประสาทสัมผัสการรับฟังและสมาธิ',
      long: 'จดจำตำนานของบ้านเกิดได้แม่นยำ',
      winStats: { sense: 2, int: 1, mood: 4 },
      winFlags: ['p7_childhood_melody_memory'],
      winText: 'ท่วงทำนองอ่อนโยนซึมลึกเข้าสู่ความทรงจำแรกของชีวิตและขัดเกลาประสาทสัมผัสของคุณ'
    },
    c2: {
      id: 'c_sleep_deeply',
      text: 'หลับตาพักผ่อนอย่างอบอุ่นในอ้อมกอดครอบครัว',
      short: 'ฟื้นฟูสุขภาพและร่างกายวัยทารก',
      long: 'ร่างกายเติบโตแข็งแรงสมบูรณ์',
      winStats: { hp: 5, vit: 2, mood: 3 },
      winText: 'การนอนหลับอย่างเต็มอิ่มช่วยให้ร่างกายวัยเยาว์ของคุณเติบโตอย่างแข็งแรง'
    }
  },
  {
    id: 'p7_com_003_wooden_puzzle_box',
    title: 'กล่องไม้ปริศนาของคุณปู่',
    category: 'childhood',
    minAge: 3,
    maxAge: 5,
    intensity: 1,
    unique: true,
    desc: '{playerName} พบกล่องไม้สลักกลไกเก่าแก่ในห้องเก็บของของบ้าน ซึ่งต้องเลื่อนสลักให้ถูกจังหวะจึงจะเปิดออก',
    c1: {
      id: 'c_solve_latch',
      text: 'ค่อยๆ สังเกตและเลื่อนสลักไม้ทีละชิ้น',
      stat: 'int',
      diff: 22,
      short: 'ฝึกทักษะการสังเกตและการคิดวิเคราะห์',
      long: 'เปิดพื้นฐานความถนัดด้านปัญญาและกลไก',
      winStats: { int: 3, sense: 2, mood: 4 },
      winFlags: ['p7_early_puzzle_solver'],
      winText: 'คลิก! กล่องไม้เปิดออกเผยให้เห็นเหรียญที่ระลึกโบราณและสร้างความภูมิใจให้คุณอย่างมาก',
      failStats: { int: 1, stress: 2 },
      failText: 'สลักไม้ยังแน่นเกินไปสำหรับมือน้อยๆ แต่คุณก็ได้เรียนรู้วิธีสังเกตกลไกเบื้องต้น'
    },
    c2: {
      id: 'c_ask_elder_explain',
      text: 'นำกล่องไปให้ผู้ใหญ่ในบ้านช่วยสอนวิธีเปิด',
      short: 'เรียนรู้จากคำแนะนำของผู้ใหญ่',
      long: 'สร้างนิสัยใฝ่รู้และถ่อมตน',
      winStats: { int: 2, mood: 3 },
      winText: 'ผู้ใหญ่ในบ้านยิ้มและค่อยๆ จับมือคุณเลื่อนสลักไม้พร้อมเล่าเรื่องราวในอดีตให้ฟัง',
      npcAff: 5
    }
  },
  {
    id: 'p7_com_004_childhood_high_fever',
    title: 'ไข้พิษตามฤดูกาลในวัยเยาว์',
    category: 'childhood',
    minAge: 2,
    maxAge: 5,
    intensity: 2,
    desc: 'อากาศที่แปรปรวนใน {cityName} ทำให้ {playerName} ล้มป่วยด้วยพิษไข้สูงจนครอบครัวต้องดูแลอย่างใกล้ชิดตลอดสัปดาห์',
    c1: {
      id: 'c_take_bitter_medicine',
      text: 'อดทนดื่มยาสมุนไพรขมและนอนพักตามคำสั่งหมอ',
      stat: 'vit',
      diff: 20,
      short: 'ร่างกายสร้างภูมิคุ้มกันและฟื้นตัวเร็ว',
      long: 'เพิ่มความต้านทานโรคในระยะยาว',
      winStats: { vit: 3, hp: 4, mood: 2 },
      winFlags: ['p7_survived_childhood_fever'],
      winText: 'ความอดทนช่วยให้พิษไข้ลดลงอย่างรวดเร็วและร่างกายของคุณแข็งแกร่งขึ้นกว่าเดิม',
      failStats: { hp: -6, vit: -1, stress: 4 },
      failText: 'พิษไข้กินเวลานานกว่าปกติจนร่างกายซูบผอมลงเล็กน้อยก่อนจะทุเลา'
    },
    c2: {
      id: 'c_cling_to_parents',
      text: 'อ้อนให้พ่อแม่คอยเช็ดตัวและเล่านิทานอยู่ข้างเตียง',
      short: 'ลดความตึงเครียดและเพิ่มความผูกพันครอบครัว',
      long: 'ครอบครัวใกล้ชิดกันมากขึ้น',
      winStats: { mood: 4, stress: -4, hp: 2 },
      winText: 'ความเอาใจใส่ของครอบครัวช่วยให้คุณผ่านพ้นคืนที่ทรมานไปได้อย่างอบอุ่น',
      npcAff: 6
    }
  },
  {
    id: 'p7_com_005_stray_puppy_in_rain',
    title: 'ลูกสุนัขหลงทางท่ามกลางสายฝน',
    category: 'childhood',
    minAge: 4,
    maxAge: 6,
    intensity: 1,
    desc: 'หลังพายุฝนซา {playerName} พบลูกสุนัขตัวเปียกปอนนอนสั่นอยู่ใต้ชายคาบ้านใน {cityName}',
    c1: {
      id: 'c_share_warm_food',
      text: 'นำผ้าแห้งไปเช็ดตัวและแบ่งอาหารอุ่นๆ ให้มัน',
      stat: 'sense',
      diff: 15,
      short: 'ปลูกฝังความเมตตาและสัญชาตญาณสื่อสารกับสัตว์',
      long: 'มีสหายสี่ขาคอยเฝ้าบ้าน',
      winStats: { mood: 6, sense: 2, luck: 1 },
      winFlags: ['p7_childhood_animal_friend'],
      winText: 'ลูกสุนัขกระดิกหางด้วยความไว้ใจและกลายเป็นเพื่อนเล่นที่ซื่อสัตย์ในวัยเด็กของคุณ'
    },
    c2: {
      id: 'c_call_parents_help',
      text: 'วิ่งไปตามผู้ปกครองมาช่วยตรวจดูอาการบาดเจ็บของมัน',
      short: 'แก้ปัญหาอย่างรอบคอบตามกำลังวัยเด็ก',
      long: 'ได้รับคำชมเรื่องความมีน้ำใจ',
      winStats: { int: 1, mood: 4 },
      winText: 'ผู้ปกครองช่วยทำแผลให้ลูกสุนัขและชื่นชมที่คุณรู้จักขอความช่วยเหลืออย่างเหมาะสม',
      npcAff: 4
    }
  },
  {
    id: 'p7_com_006_sibling_toy_dispute',
    title: 'ศึกชิงของเล่นชิ้นโปรดในบ้าน',
    category: 'relationship',
    minAge: 3,
    maxAge: 6,
    intensity: 1,
    req: { requiresAliveNpcRole: 'sibling' },
    desc: 'คุณและพี่น้องในบ้านต่างต้องการเล่นของเล่นไม้ชิ้นเดียวกันจนเกิดการยื้อแย่งและถกเถียงกันเสียงดัง',
    c1: {
      id: 'c_propose_take_turns',
      text: 'เสนอให้ผลัดกันเล่นคนละครึ่งชั่วโมง',
      stat: 'int',
      diff: 18,
      short: 'ฝึกการประนีประนอมและแบ่งปัน',
      long: 'สายสัมพันธ์พี่น้องแน่นแฟ้นตั้งแต่วัยเยาว์',
      winStats: { int: 2, mood: 4, fame: 1 },
      winFlags: ['p7_sibling_harmony_early'],
      winText: 'พี่น้องยอมรับข้อเสนอและเปลี่ยนจากการทะเลาะเป็นการสร้างฐานทัพจำลองร่วมกันอย่างสนุกสนาน'
    },
    c2: {
      id: 'c_wrestle_for_toy',
      text: 'ออกแรงดึงของเล่นมาครองให้ได้',
      stat: 'str',
      diff: 20,
      short: 'ฝึกพละกำลังแต่เสี่ยงถูกผู้ใหญ่ดุ',
      long: 'สร้างนิสัยไม่ยอมแพ้',
      winStats: { str: 2, mood: 1, stress: 2 },
      winText: 'คุณแย่งของเล่นมาได้สำเร็จ แม้จะถูกผู้ปกครองตักเตือนให้รู้จักแบ่งปันในภายหลัง'
    }
  },
  {
    id: 'p7_com_007_neighborhood_hide_and_seek',
    title: 'ซ่อนหาในตรอกซอกซอยยามเย็น',
    category: 'childhood',
    minAge: 4,
    maxAge: 7,
    intensity: 1,
    req: { requiresAliveNpcRole: 'friend' },
    desc: 'ยามอาทิตย์อัสดง {playerName} และ {npcName} เล่นซ่อนหากับเด็กๆ ในละแวกบ้าน {cityName}',
    c1: {
      id: 'c_climb_high_spot',
      text: 'ปีนขึ้นไปซ่อนบนกิ่งไม้ใหญ่เพื่อมองเห็นทุกคนจากมุมสูง',
      stat: 'agi',
      diff: 22,
      short: 'ฝึกความคล่องตัวและการสังเกตมุมกว้าง',
      long: 'เพิ่มทักษะการเคลื่อนไหว',
      winStats: { agi: 3, sense: 2, mood: 4 },
      winText: 'ไม่มีใครหาคุณเจอจนจบเกม และคุณยังค้นพบมุมชมวิวลับของละแวกบ้านอีกด้วย',
      failStats: { hp: -4, agi: 1 },
      failText: 'กิ่งไม้ลื่นทำให้คุณไถลลงมาถลอกเล็กน้อย แต่ก็ยังหัวเราะร่ากับเพื่อนๆ'
    },
    c2: {
      id: 'c_team_hide_with_friend',
      text: 'ชวน {npcName} ไปซ่อนหลังกองลังไม้ด้วยกัน',
      short: 'กระชับมิตรภาพวัยเยาว์',
      long: 'สร้างความทรงจำร่วมกับเพื่อนสนิท',
      winStats: { mood: 5, luck: 1 },
      winText: 'คุณสองคนกลั้นหัวเราะอยู่หลังลังไม้จนกลายเป็นความทรงจำวัยเด็กที่ยากจะลืม',
      npcAff: 6
    }
  },
  {
    id: 'p7_com_008_bedtime_hero_tales',
    title: 'นิทานวีรบุรุษและโลกกว้างก่อนนอน',
    category: 'childhood',
    minAge: 3,
    maxAge: 6,
    intensity: 1,
    desc: 'ก่อนเข้านอน ผู้ใหญ่เล่าเรื่องราวของผู้กล้า นักสำรวจ และผู้สร้างเมือง {cityName} ให้ {playerName} ฟังอย่างออกรส',
    c1: {
      id: 'c_dream_of_power',
      text: 'จินตนาการว่าตนเองเป็นผู้แข็งแกร่งที่ออกเดินทางพิชิตอันตราย',
      short: 'ปลุกไฟแห่งความกล้าหาญและพละกำลัง',
      long: 'ตั้งปณิธานสายนักสู้หรือนักผจญภัย',
      winStats: { str: 1, vit: 1, mood: 4 },
      winFlags: ['p7_childhood_hero_dream'],
      winText: 'หัวใจดวงน้อยพองโตด้วยความฝันที่จะก้าวออกไปเผชิญโลกกว้างเมื่อเติบโตขึ้น'
    },
    c2: {
      id: 'c_dream_of_wisdom_wealth',
      text: 'สนใจเรื่องราวของปราชญ์และวาณิชผู้สร้างความมั่งคั่งให้เมือง',
      short: 'กระตุ้นความสนใจด้านปัญญาและการสร้างฐานะ',
      long: 'ปูรากฐานสายวิชาการหรือพาณิชย์',
      winStats: { int: 2, luck: 1, mood: 3 },
      winFlags: ['p7_childhood_scholar_merchant_dream'],
      winText: 'คุณตั้งคำถามมากมายเกี่ยวกับวิธีบริหารเมืองและการค้นคว้าความรู้จนผู้ใหญ่ทึ่งในความคิดของคุณ'
    }
  },
  {
    id: 'p7_com_009_lost_in_crowded_bazaar',
    title: 'พลัดหลงในตลาดใหญ่กลางเมือง',
    category: 'childhood',
    minAge: 4,
    maxAge: 6,
    intensity: 2,
    unique: true,
    desc: 'ระหว่างเดินตามครอบครัวในตลาดกลาง {cityName} ผู้คนมากมายเบียดเสียดจน {playerName} พลัดหลงจากมือผู้ปกครอง',
    c1: {
      id: 'c_stay_calm_landmark',
      text: 'ตั้งสติไม่ร้องไห้และยืนรอตรงหอนาฬิกาที่นัดหมายไว้',
      stat: 'int',
      diff: 24,
      short: 'ฝึกการควบคุมสติในสถานการณ์ตึงเครียด',
      long: 'เพิ่มความสามารถในการเอาตัวรอด',
      winStats: { int: 3, sense: 2, stress: -3 },
      winFlags: ['p7_calm_under_pressure_early'],
      winText: 'ความเยือกเย็นเกินวัยทำให้พ่อแม่ตามหาคุณพบในเวลาไม่นานและชื่นชมในไหวพริบของคุณ',
      failStats: { stress: 5, mood: -3 },
      failText: 'คุณตกใจจนเดินวนไปมาโชคดีที่เจ้าหน้าที่เฝ้าตลาดช่วยพาคุณไปส่งคืนครอบครัว'
    },
    c2: {
      id: 'c_ask_shopkeeper_help',
      text: 'เข้าไปบอกชื่อครอบครัวกับเจ้าของร้านค้าใจดีใกล้ๆ',
      short: 'ใช้ทักษะการสื่อสารขอความช่วยเหลือ',
      long: 'เรียนรู้การพึ่งพาสังคมรอบข้าง',
      winStats: { mood: 3, fame: 1, int: 1 },
      winText: 'เจ้าของร้านใจดีให้ขนมคุณทานพลางช่วยประกาศตามหาผู้ปกครองจนพบกันอย่างปลอดภัย'
    }
  },
  {
    id: 'p7_com_010_early_drawing_on_wall',
    title: 'จิตรกรรมฝาผนังฉบับวัยเยาว์',
    category: 'childhood',
    minAge: 2,
    maxAge: 5,
    intensity: 1,
    desc: '{playerName} หยิบถ่านไม้มาวาดภาพครอบครัวและสิ่งมีชีวิตในจินตนาการลงบนผนังบ้านอย่างตั้งอกตั้งใจ',
    c1: {
      id: 'c_explain_art_proudly',
      text: 'อธิบายเรื่องราวในภาพวาดให้พ่อแม่ฟังด้วยความภาคภูมิใจ',
      stat: 'int',
      diff: 15,
      short: 'ส่งเสริมจินตนาการและความคิดสร้างสรรค์',
      long: 'ได้รับสมุดวาดเขียนเล่มแรก',
      winStats: { int: 2, mood: 5 },
      winFlags: ['p7_creative_childhood'],
      winText: 'แทนที่จะดุ ผู้ปกครองกลับประทับใจในรายละเอียดของภาพและหาสมุดกระดาษให้คุณวาดต่ออย่างเต็มที่'
    },
    c2: {
      id: 'c_help_clean_wall',
      text: 'รีบช่วยถือผ้าเช็ดทำความสะอาดผนังด้วยความรับผิดชอบ',
      short: 'ฝึกความรับผิดชอบและระเบียบวินัย',
      long: 'ผู้ปกครองเอ็นดูในความมีวินัย',
      winStats: { vit: 1, mood: 3 },
      winText: 'ท่าทางขะมักเขม้นในการเช็ดผนังของคุณทำให้ผู้ใหญ่หลุดขำและสอนวิธีดูแลบ้านให้คุณ',
      npcAff: 5
    }
  },

  // ==========================================
  // CHILDHOOD & SCHOOL YEARS (AGE 6-11) — 12 EVENTS
  // ==========================================
  {
    id: 'p7_com_011_first_day_local_school',
    title: 'วันแรกในชั้นเรียนปฐมวัย',
    category: 'childhood',
    minAge: 6,
    maxAge: 8,
    intensity: 2,
    unique: true,
    desc: 'ถึงเวลาที่ {playerName} ต้องสะพายกระเป๋าก้าวเข้าสู่ห้องเรียนแห่งแรกใน {cityName} ท่ามกลางเพื่อนใหม่นับสิบคน',
    c1: {
      id: 'c_sit_front_row',
      text: 'เลือกนั่งแถวหน้าสุดและตั้งใจตอบคำถามครูผู้สอน',
      stat: 'int',
      diff: 20,
      short: 'เริ่มต้นผลการเรียนอย่างโดดเด่น',
      long: 'ครูผู้สอนจดจำในฐานะเด็กเรียนดี',
      winStats: { int: 4, fame: 2, mood: 3 },
      winFlags: ['p7_school_honor_starter'],
      winText: 'คุณตอบคำถามได้อย่างฉะฉานตั้งแต่วันแรกจนได้รับดาวเกียรติยศประจำชั้นเรียน'
    },
    c2: {
      id: 'c_make_friends_back_row',
      text: 'ชวนเพื่อนโต๊ะข้างๆ พูดคุยและแบ่งขนมกันทานตอนพัก',
      short: 'สร้างกลุ่มเพื่อนสนิทในโรงเรียน',
      long: 'มีเครือข่ายเพื่อนร่วมรุ่นตั้งแต่เด็ก',
      winStats: { mood: 6, luck: 2, fame: 2 },
      winFlags: ['p7_school_popular_peer'],
      winText: 'มิตรภาพเริ่มต้นอย่างรวดเร็ว คุณและเพื่อนใหม่หัวเราะและสัญญาว่าจะเดินกลับบ้านด้วยกันทุกวัน',
      npcAff: 7
    }
  },
  {
    id: 'p7_com_012_schoolyard_bully_confrontation',
    title: 'การเผชิญหน้ากับเด็กเกเรหลังโรงเรียน',
    category: 'relationship',
    minAge: 7,
    maxAge: 11,
    intensity: 2,
    req: { requiresAliveNpcRole: 'friend' },
    desc: 'เด็กเกเรกลุ่มหนึ่งกำลังล้อมกรอบแย่งสมุดของ {npcName} ที่ลานหลังโรงเรียนใน {cityName}',
    c1: {
      id: 'c_stand_and_defend',
      text: 'ก้าวเข้าไปขวางและยืนหยัดปกป้อง {npcName}',
      stat: 'str',
      diff: 28,
      short: 'เสี่ยงเจ็บตัวแต่ได้ใจเพื่อนเต็มเปี่ยม',
      long: '{npcName} จดจำความกล้าหาญของคุณไปอีกนาน',
      winStats: { str: 3, vit: 2, fame: 3, mood: 4 },
      winFlags: ['p7_defended_childhood_friend'],
      winText: 'แววตาเด็ดเดี่ยวและหมัดที่หนักแน่นของคุณทำให้กลุ่มเด็กเกเรยอมถอยหนีไป!',
      failStats: { hp: -7, vit: 2, mood: 2 },
      failText: 'คุณได้รอยฟกช้ำกลับมาเล็กน้อย แต่ {npcName} ก็ซาบซึ้งใจที่คุณไม่ทอดทิ้งกัน',
      npcAff: 12,
      followUpId: 'p7_com_033_childhood_friend_career_aid',
      followUpDelay: 120
    },
    c2: {
      id: 'c_outsmart_with_teacher',
      text: 'ใช้ไหวพริบตะโกนบอกพวกนั้นว่าอาจารย์ฝ่ายปกครองกำลังเดินมา',
      stat: 'int',
      diff: 22,
      short: 'คลี่คลายสถานการณ์โดยไม่ต้องปะทะ',
      long: 'ช่วยเพื่อนได้อย่างปลอดภัย',
      winStats: { int: 3, sense: 2, mood: 4 },
      winText: 'คำพูดและจังหวะที่แนบเนียนทำให้กลุ่มเด็กเกเรตกใจรีบวิ่งหนีไปทันที',
      npcAff: 8
    }
  },
  {
    id: 'p7_com_013_secret_treehouse_project',
    title: 'โครงการฐานทัพลับบนต้นไม้ใหญ่',
    category: 'childhood',
    minAge: 7,
    maxAge: 11,
    intensity: 1,
    req: { requiresAliveNpcRole: 'friend' },
    desc: '{playerName} และ {npcName} รวบรวมเศษไม้และเชือกเก่าเพื่อสร้างฐานทัพลับบนต้นไม้ใหญ่ชายเมือง {cityName}',
    c1: {
      id: 'c_design_sturdy_structure',
      text: 'วางผังคานรับน้ำหนักและมัดเชือกตามหลักช่างเบื้องต้น',
      stat: 'int',
      diff: 25,
      short: 'ฝึกทักษะงานช่างและการวางแผน',
      long: 'ได้ฐานทัพลับที่แข็งแรงไว้พักผ่อน',
      winStats: { int: 3, str: 2, mood: 6 },
      winFlags: ['p7_built_childhood_treehouse'],
      winText: 'ฐานทัพลับบนยอดไม้เสร็จสมบูรณ์และกลายเป็นแหล่งรวมพลสุดโปรดในวัยเด็กของคุณ',
      npcAff: 8
    },
    c2: {
      id: 'c_decorate_treasure_corner',
      text: 'เน้นตกแต่งภายในและนำของสะสมมาจัดแสดงร่วมกัน',
      short: 'เพิ่มความสุขและจินตนาการ',
      long: 'สร้างความทรงจำอันอบอุ่นกับเพื่อน',
      winStats: { mood: 7, luck: 2, stress: -5 },
      winText: 'ภายในฐานทัพเต็มไปด้วยแผนที่วาดมือและสมบัติวัยเยาว์ที่ทำให้ทุกวันหยุดมีชีวิตชีวา'
    }
  },
  {
    id: 'p7_com_014_arithmetic_and_abacus_contest',
    title: 'การแข่งขันคิดเลขเร็วและลูกคิดประจำเขต',
    category: 'training',
    minAge: 8,
    maxAge: 11,
    intensity: 2,
    desc: 'โรงเรียนใน {cityName} จัดการแข่งขันคำนวณและแก้โจทย์ปัญหาชิงทุนการศึกษาสำหรับเยาวชน',
    c1: {
      id: 'c_compete_for_prize',
      text: 'ฝึกซ้อมอย่างหนักและลงแข่งขันชิงรางวัลชนะเลิศ',
      stat: 'int',
      diff: 32,
      short: 'ลุ้นเงินรางวัลทุนการศึกษาและชื่อเสียง',
      long: 'สร้างความได้เปรียบด้านการคำนวณและการเงิน',
      winStats: { int: 4, money: 45, fame: 4, mood: 5 },
      winFlags: ['p7_junior_math_champion'],
      winText: 'คุณคำนวณโจทย์ข้อสุดท้ายเสร็จก่อนหมดเวลาและคว้ารางวัลชนะเลิศพร้อมทุนการศึกษามาครอง!',
      failStats: { int: 2, stress: 4 },
      failText: 'แม้จะพลาดรางวัลชนะเลิศไปเพียงคะแนนเดียว แต่ทักษะการคำนวณของคุณก็พัฒนาขึ้นมาก'
    },
    c2: {
      id: 'c_join_for_experience',
      text: 'เข้าร่วมเพื่อทดสอบความรู้โดยไม่กดดันตัวเอง',
      short: 'ได้ความรู้เพิ่มโดยไม่เครียด',
      long: 'รักษาสมดุลการเรียน',
      winStats: { int: 2, mood: 3, stress: -2 },
      winText: 'คุณสนุกกับการแก้โจทย์ร่วมกับเพื่อนๆ และได้รับเกียรติบัตรผู้เข้าร่วมแข่งขัน'
    }
  },
  {
    id: 'p7_com_015_helping_family_chore_crisis',
    title: 'แบ่งเบาภาระครอบครัวในเดือนที่การเงินฝืดเคือง',
    category: 'random_life',
    minAge: 7,
    maxAge: 11,
    intensity: 2,
    req: { requiresAliveNpcRole: 'parent' },
    desc: 'เดือนนี้ค่าครองชีพใน {cityName} สูงขึ้นจนผู้ปกครองต้องทำงานหนักขึ้นเป็นสองเท่า {playerName} จึงอยากช่วยแบ่งเบาภาระ',
    c1: {
      id: 'c_run_errands_market',
      text: 'รับจ้างส่งของเล็กๆ น้อยๆ ให้ร้านค้าแถวบ้านหลังเลิกเรียน',
      stat: 'vit',
      diff: 22,
      short: 'หารายได้เสริมเล็กน้อยช่วยค่ากับข้าวครอบครัว',
      long: 'เรียนรู้คุณค่าของเงินตั้งแต่เด็ก',
      winStats: { money: 25, vit: 2, int: 1, mood: 3 },
      winFlags: ['p7_hardworking_child'],
      winText: 'เจ้าของร้านเอ็นดูในความขยันของคุณและมอบค่าแรงพิเศษให้คุณนำกลับไปช่วยครอบครัว',
      npcAff: 8
    },
    c2: {
      id: 'c_take_over_housework',
      text: 'ดูแลงานบ้านและเตรียมอาหารเย็นรอผู้ปกครองกลับบ้าน',
      short: 'สร้างขวัญกำลังใจให้ครอบครัว',
      long: 'ความอบอุ่นในบ้านแน่นแฟ้นขึ้น',
      winStats: { mood: 6, stress: -4, vit: 1 },
      winText: 'เมื่อพ่อแม่กลับมาเห็นบ้านสะอาดและอาหารอุ่นๆ ความเหนื่อยล้าตลอดวันก็มลายหายไปทันที',
      npcAff: 10
    }
  },
  {
    id: 'p7_com_016_summer_river_swimming_scare',
    title: 'กระแสน้ำเชี่ยวที่ลำธารฤดูร้อน',
    category: 'childhood',
    minAge: 8,
    maxAge: 11,
    intensity: 2,
    desc: 'ในวันอากาศร้อนอบอ้าว เด็กๆ ชวนกันไปเล่นน้ำที่ลำธารนอกเมือง {cityName} แต่กระแสน้ำกลับเชี่ยวกว่าที่คิด',
    c1: {
      id: 'c_swim_against_current',
      text: 'ตั้งสติแหวกว่ายทวนกระแสน้ำเข้าหาตลิ่งหิน',
      stat: 'vit',
      diff: 30,
      short: 'ทดสอบพละกำลังและความอึดของปอด',
      long: 'ร่างกายแข็งแกร่งและว่ายน้ำชำนาญ',
      winStats: { vit: 4, agi: 2, str: 1 },
      winText: 'คุณพาร่างกายขึ้นสู่ตลิ่งได้อย่างปลอดภัยและยังช่วยดึงมือเพื่อนที่ตามมาขึ้นฝั่งได้ทัน',
      failStats: { hp: -10, stress: 6 },
      failText: 'คุณสำลักน้ำไปหลายอึกก่อนจะเกาะรากไม้ริมตลิ่งขึ้นมาได้ นับเป็นบทเรียนสำคัญเรื่องความประมาท'
    },
    c2: {
      id: 'c_stay_shallow_warn_others',
      text: 'เล่นเฉพาะจุดน้ำตื้นและคอยส่งสัญญาณเตือนเพื่อนๆ',
      short: 'ปลอดภัยและแสดงความรอบคอบ',
      long: 'ได้รับการยอมรับว่าเป็นคนมีสติ',
      winStats: { sense: 2, int: 2, mood: 3 },
      winText: 'คำเตือนของคุณช่วยให้เพื่อนๆ ไม่ไหลไปตามร่องน้ำลึกและทุกคนกลับบ้านอย่างปลอดภัย'
    }
  },
  {
    id: 'p7_com_017_old_bookshop_errand',
    title: 'ผู้ช่วยจัดหมวดหมู่ในร้านหนังสือเก่า',
    category: 'training',
    minAge: 9,
    maxAge: 12,
    intensity: 1,
    desc: 'เจ้าของร้านหนังสือเก่าใน {cityName} เปิดโอกาสให้ {playerName} เข้าไปช่วยปัดฝุ่นและเรียงตำราแลกกับการอ่านหนังสือฟรี',
    c1: {
      id: 'c_read_history_and_geography',
      text: 'เลือกอ่านบันทึกประวัติศาสตร์และแผนที่ภูมิภาคต่างๆ',
      stat: 'int',
      diff: 18,
      short: 'เปิดโลกทัศน์และความรู้รอบตัว',
      long: 'เข้าใจโครงสร้างโลกและภูมิภาคมากขึ้น',
      winStats: { int: 4, sense: 1, mood: 4 },
      winFlags: ['p7_knowledge_world_geography'],
      winText: 'เรื่องราวของดินแดนห่างไกลและประวัติศาสตร์เมืองจุดประกายความใฝ่รู้ในตัวคุณอย่างล้ำลึก'
    },
    c2: {
      id: 'c_organize_fast_for_tip',
      text: 'ตั้งใจจัดเรียงหนังสือให้เสร็จไวเพื่อรับค่าขนมพิเศษ',
      short: 'ได้ค่าขนมและฝึกความคล่องแคล่ว',
      long: 'เจ้าของร้านจำชื่อและเอ็นดู',
      winStats: { money: 20, agi: 1, int: 1, mood: 3 },
      winText: 'ชั้นหนังสือสะอาดเป็นระเบียบจนเจ้าของร้านมอบเหรียญเงินและสมุดบันทึกเล่มเล็กให้คุณเป็นรางวัล'
    }
  },
  {
    id: 'p7_com_018_broken_window_honesty_test',
    title: 'กระจกหน้าต่างที่แตกและบทพิสูจน์ความซื่อสัตย์',
    category: 'childhood',
    minAge: 7,
    maxAge: 11,
    intensity: 2,
    desc: 'ลูกบอลที่ {playerName} เตะเล่นกับเพื่อนพุ่งไปชนกระจกหน้าต่างของช่างฝีมือชราในละแวกบ้านจนแตกร้าว',
    c1: {
      id: 'c_confess_and_offer_work',
      text: 'เดินเข้าไปยกมือไหว้สารภาพผิดและขอช่วยงานชดใช้ค่ากระจก',
      stat: 'vit',
      diff: 20,
      short: 'เสียเวลาช่วยงานแต่ได้ความนับถือและทักษะช่าง',
      long: 'ช่างฝีมือชรากลายเป็นผู้สนับสนุนในอนาคต',
      winStats: { fame: 4, int: 2, vit: 1, mood: 3 },
      winFlags: ['p7_honest_youth_reputation'],
      winText: 'ช่างฝีมือชราประทับใจในความซื่อสัตย์ จึงไม่คิดค่าเสียหายแถมยังสอนพื้นฐานงานช่างให้คุณตลอดสัปดาห์!'
    },
    c2: {
      id: 'c_pool_allowance_to_pay',
      text: 'รวบรวมเงินค่าขนมกับเพื่อนๆ ไปจ่ายค่าซ่อมกระจก',
      short: 'เสียเงินค่าขนมแต่เรื่องจบลงด้วยดี',
      long: 'รักษาชื่อเสียงของกลุ่มเพื่อน',
      winStats: { money: -10, mood: 2, fame: 2 },
      winText: 'คุณและเพื่อนช่วยกันรับผิดชอบค่าซ่อมกระจกอย่างตรงไปตรงมา'
    }
  },
  {
    id: 'p7_com_019_stage_play_school_festival',
    title: 'ละครเวทีงานเทศกาลประจำโรงเรียน',
    category: 'childhood',
    minAge: 8,
    maxAge: 11,
    intensity: 1,
    desc: 'ห้องเรียนของ {playerName} ต้องจัดการแสดงละครเวทีต่อหน้าผู้ปกครองทั้งโรงเรียนใน {cityName}',
    c1: {
      id: 'c_volunteer_lead_actor',
      text: 'อาสารับบทตัวเอกและฝึกซ้อมท่องบทพูดบนเวที',
      stat: 'fame',
      diff: 26,
      short: 'สร้างชื่อเสียงและความมั่นใจต่อหน้าสาธารณชน',
      long: 'โดดเด่นในสายตาเพื่อนและครู',
      winStats: { fame: 5, mood: 6, int: 1 },
      winFlags: ['p7_stage_confidence'],
      winText: 'คุณแสดงได้อย่างสมบทบาทจนเสียงปรบมือดังกึกก้องทั่วหอประชุมโรงเรียน!',
      failStats: { stress: 4, fame: 1, mood: 1 },
      failText: 'คุณลืมบทพูดไปหนึ่งประโยคแต่ก็ด้นสดเอาตัวรอดเรียกเสียงหัวเราะเอ็นดูจากผู้ชมได้'
    },
    c2: {
      id: 'c_manage_backstage_props',
      text: 'รับหน้าที่ออกแบบฉากและควบคุมอุปกรณ์หลังเวที',
      short: 'ฝึกการบริหารจัดการเบื้องหลัง',
      long: 'งานสำเร็จราบรื่นด้วยทีมเวิร์ก',
      winStats: { int: 3, sense: 2, mood: 4 },
      winText: 'ฉากและอุปกรณ์ที่คุณจัดเตรียมช่วยให้การแสดงของห้องเรียนผ่านพ้นไปอย่างสมบูรณ์แบบ'
    }
  },
  {
    id: 'p7_com_020_winter_charity_blanket_drive',
    title: 'โครงการแบ่งปันผ้าห่มรับลมหนาว',
    category: 'random_life',
    minAge: 8,
    maxAge: 12,
    intensity: 1,
    desc: 'ชุมชนใน {cityName} จัดกิจกรรมรวบรวมเสื้อกันหนาวและซ่อมแซมผ้าห่มให้ผู้ยากไร้ในช่วงฤดูหนาว',
    c1: {
      id: 'c_sew_and_distribute',
      text: 'ช่วยซ่อมแซมผ้าห่มและออกเดินแจกจ่ายตามชุมชน',
      stat: 'vit',
      diff: 18,
      short: 'ได้ความอิ่มเอมใจและชื่อเสียงในชุมชน',
      long: 'ผู้คนในละแวกบ้านจดจำในความมีน้ำใจ',
      winStats: { fame: 3, mood: 6, vit: 1 },
      winText: 'รอยยิ้มและคำอวยพรจากผู้สูงอายุในชุมชนทำให้ฤดูหนาวปีนี้อบอุ่นเป็นพิเศษ'
    },
    c2: {
      id: 'c_donate_unused_clothes',
      text: 'คัดแยกเสื้อผ้าที่ไม่ได้ใช้แล้วของตนเองไปร่วมบริจาค',
      short: 'ฝึกการแบ่งปันและจัดระเบียบของใช้',
      long: 'จิตใจแจ่มใส',
      winStats: { mood: 4, luck: 2 },
      winText: 'คุณคัดเสื้อผ้าสภาพดีไปร่วมบริจาคและได้รับเข็มกลัดเยาวชนจิตอาสาเป็นที่ระลึก'
    }
  },
  {
    id: 'p7_com_021_secret_shortcut_discovery',
    title: 'การค้นพบตรอกลัดและสวนร้างโบราณ',
    category: 'random_life',
    minAge: 7,
    maxAge: 11,
    intensity: 1,
    rare: true,
    desc: 'ระหว่างเดินกลับบ้าน {playerName} สังเกตเห็นประตูรั้วเหล็กดัดที่ซ่อนอยู่หลังเถาวัลย์หนาในเขตเก่าของ {cityName}',
    c1: {
      id: 'c_explore_hidden_garden',
      text: 'มุดผ่านซุ้มเถาวัลย์เข้าไปสำรวจสวนโบราณด้านใน',
      stat: 'sense',
      diff: 24,
      short: 'ค้นพบสถานที่สงบและของมีค่าที่ถูกหลงลืม',
      long: 'เปิดเบาะแสสถานที่ลับในเมือง',
      winStats: { sense: 4, luck: 3, money: 35, mood: 6 },
      winFlags: ['p7_discovered_secret_city_garden'],
      winText: 'ภายในสวนร้างมีศาลาหินอ่อนอันเงียบสงบและกล่องเหรียญโบราณที่ซุกอยู่ใต้ฐานรูปปั้น!'
    },
    c2: {
      id: 'c_mark_map_for_later',
      text: 'จดบันทึกตำแหน่งไว้ในสมุดแผนที่ส่วนตัวโดยไม่เข้าไปเสี่ยงคนเดียว',
      short: 'ปลอดภัยและได้ข้อมูลแผนที่เมือง',
      long: 'เพิ่มความรอบคอบ',
      winStats: { int: 3, sense: 2, mood: 3 },
      winText: 'คุณวาดแผนผังตรอกลัดเก็บไว้อย่างละเอียด ซึ่งช่วยให้คุณเดินทางในเมืองได้รวดเร็วขึ้นมาก'
    }
  },
  {
    id: 'p7_com_022_mentor_hobby_workshop',
    title: 'การฝึกงานอดิเรกกับครูช่างประจำชุมชน',
    category: 'training',
    minAge: 9,
    maxAge: 12,
    intensity: 2,
    desc: 'ครูช่างอาวุโสใน {cityName} เปิดสอนทักษะพื้นฐานช่วงวันหยุดให้เด็กๆ ที่สนใจงานประดิษฐ์และการสังเกต',
    c1: {
      id: 'c_craft_precision_compass',
      text: 'เลือกลงมือประกอบเข็มทิศและอุปกรณ์วัดระยะด้วยตัวเอง',
      stat: 'int',
      diff: 26,
      short: 'ฝึกความประณีตและสมาธิขั้นสูง',
      long: 'ได้พื้นฐานทักษะการประดิษฐ์และสำรวจ',
      winStats: { int: 3, sense: 3, mood: 4 },
      winFlags: ['p7_crafted_youth_compass'],
      winText: 'เข็มทิศทองเหลืองฝีมือคุณทำงานได้อย่างเที่ยงตรงจนครูช่างอนุญาตให้คุณเก็บไว้ใช้งาน!'
    },
    c2: {
      id: 'c_assist_heavy_forging',
      text: 'ช่วยงานยกวัสดุและสูบลมเตาเพื่อฝึกกำลังแขน',
      stat: 'str',
      diff: 22,
      short: 'เพิ่มพละกำลังและความอดทน',
      long: 'ร่างกายแข็งแรงพร้อมรับงานหนัก',
      winStats: { str: 3, vit: 2, money: 15 },
      winText: 'งานออกแรงตลอดวันหยุดทำให้กล้ามเนื้อของคุณแข็งแรงขึ้นพร้อมได้ค่าขนมติดกระเป๋า'
    }
  },

  // ==========================================
  // ADOLESCENCE & SCHOOL / YOUTH (AGE 12-17) — 14 EVENTS
  // ==========================================
  {
    id: 'p7_com_023_adolescent_growth_spurt',
    title: 'การเปลี่ยนแปลงของวัยแรกรุ่น',
    category: 'milestone',
    minAge: 12,
    maxAge: 15,
    intensity: 1,
    unique: true,
    desc: 'เมื่อก้าวเข้าสู่วัยรุ่น ร่างกายและมุมมองต่อโลกของ {playerName} เริ่มเปลี่ยนแปลงอย่างรวดเร็ว',
    c1: {
      id: 'c_channel_into_athletics',
      text: 'ทุ่มเทพลังงานวัยรุ่นไปกับการออกกำลังกายและโภชนาการ',
      stat: 'vit',
      diff: 20,
      short: 'ส่วนสูงและสมรรถภาพทางกายพุ่งทะยาน',
      long: 'สร้างโครงสร้างร่างกายที่แข็งแกร่ง',
      winStats: { str: 3, agi: 3, vit: 3, hp: 5 },
      winText: 'การออกกำลังกายอย่างสม่ำเสมอในช่วงวัยกำลังโตทำให้ร่างกายของคุณพัฒนาอย่างก้าวกระโดด'
    },
    c2: {
      id: 'c_channel_into_philosophy_study',
      text: 'ใช้เวลาค้นหาตัวตนผ่านการอ่านหนังสือและเขียนบันทึกเป้าหมายชีวิต',
      short: 'ขัดเกลาสติปัญญาและวุฒิภาวะทางอารมณ์',
      long: 'มีเป้าหมายชีวิตชัดเจนตั้งแต่วัยรุ่น',
      winStats: { int: 4, sense: 2, mood: 4, stress: -4 },
      winText: 'การทบทวนตนเองช่วยให้คุณก้าวผ่านความสับสนของวัยรุ่นและมีสมาธิกับอนาคตมากขึ้น'
    }
  },
  {
    id: 'p7_com_024_exam_week_all_nighter',
    title: 'ศึกหนักสัปดาห์สอบปลายภาค',
    category: 'training',
    minAge: 13,
    maxAge: 17,
    intensity: 2,
    desc: 'การสอบวัดผลปลายภาคครั้งสำคัญใกล้เข้ามา เพื่อนๆ ใน {cityName} ต่างเร่งอ่านหนังสือกันอย่างเคร่งเครียด',
    c1: {
      id: 'c_intensive_cram_session',
      text: 'อัดตารางติวเข้มข้ามคืนเพื่อกวาดคะแนนสูงสุด',
      stat: 'int',
      diff: 35,
      short: 'แลกความเหนื่อยล้ากับคะแนนสอบระดับท็อป',
      long: 'เพิ่มโอกาสรับทุนการศึกษาต่อ',
      winStats: { int: 5, fame: 3, stress: 5, hp: -4 },
      winFlags: ['p7_aced_adolescent_exams'],
      winText: 'ความทุ่มเทไม่สูญเปล่า! ชื่อของคุณติดอันดับต้นๆ บนบอร์ดประกาศผลสอบของสถาบัน',
      failStats: { int: 2, stress: 10, hp: -6, mood: -4 },
      failText: 'การอดนอนทำเอาคุณเบลอในห้องสอบจนทำคะแนนได้เพียงระดับปานกลางพร้อมความอ่อนล้า'
    },
    c2: {
      id: 'c_study_group_with_peers',
      text: 'จัดกลุ่มติวสรุปเนื้อหาร่วมกับเพื่อนสนิทและเข้านอนให้เป็นเวลา',
      short: 'ได้ทั้งความรู้และมิตรภาพโดยไม่เสียสุขภาพ',
      long: 'ผลการเรียนมั่นคงและเพื่อนรักใคร่',
      winStats: { int: 3, mood: 4, stress: -2 },
      winText: 'การผลัดกันติวช่วยให้เข้าใจเนื้อหายากๆ ได้เร็วขึ้นและทุกคนสอบผ่านฉลุยไปด้วยกัน',
      npcAff: 6
    }
  },
  {
    id: 'p7_com_025_first_part_time_wage',
    title: 'เงินค่าแรงก้อนแรกจากงานพาร์ทไทม์',
    category: 'career',
    minAge: 14,
    maxAge: 17,
    intensity: 2,
    unique: true,
    desc: '{playerName} ได้รับซองเงินค่าแรงเดือนแรกจากการทำงานพิเศษหลังเลิกเรียนใน {cityName}',
    c1: {
      id: 'c_save_and_invest_tools',
      text: 'แบ่งครึ่งหนึ่งเก็บออมและนำอีกครึ่งไปซื้อหนังสือ/อุปกรณ์พัฒนาทักษะ',
      short: 'สร้างวินัยทางการเงินและพัฒนาตนเอง',
      long: 'เริ่มต้นวัยผู้ใหญ่ด้วยเงินออมและทักษะ',
      winStats: { money: 60, int: 3, mood: 4 },
      winFlags: ['p7_early_financial_discipline'],
      winText: 'การจัดสรรเงินอย่างมีระบบทำให้คุณมีทั้งเงินสำรองและอุปกรณ์ชั้นดีสำหรับฝึกฝนตนเอง'
    },
    c2: {
      id: 'c_treat_family_dinner',
      text: 'นำเงินก้อนแรกไปซื้ออาหารมื้อพิเศษเลี้ยงฉลองกับครอบครัว',
      short: 'สร้างความปลื้มใจให้พ่อแม่และพี่น้อง',
      long: 'ครอบครัวภูมิใจในความกตัญญู',
      winStats: { money: 25, mood: 8, fame: 2, stress: -6 },
      winText: 'มื้ออาหารที่ซื้อจากน้ำพักน้ำแรงก้อนแรกของคุณสร้างรอยยิ้มและความประทับใจให้ทั้งครอบครัว',
      npcAff: 10
    }
  },
  {
    id: 'p7_com_026_adolescent_first_crush',
    title: 'ความรู้สึกพิเศษในยามเย็นหลังเลิกเรียน',
    category: 'relationship',
    minAge: 14,
    maxAge: 18,
    intensity: 2,
    req: { requiresAliveNpcRole: 'friend' },
    desc: 'ระหว่างเดินกลับบ้านพร้อม {npcName} บรรยากาศยามเย็นใน {cityName} ทำให้หัวใจของ {playerName} เต้นแรงกว่าปกติ',
    c1: {
      id: 'c_give_handmade_charm',
      text: 'มอบของที่ระลึกทำมือให้พร้อมบอกความรู้สึกดีๆ อย่างจริงใจ',
      stat: 'fame',
      diff: 28,
      short: 'ลุ้นเปิดความสัมพันธ์โรแมนติกแรกในวัยเรียน',
      long: 'สร้างความทรงจำความรักวัยเยาว์',
      winStats: { mood: 8, fame: 2, luck: 2 },
      winFlags: ['p7_youth_sweetheart_bond'],
      winText: '{npcName} รับของที่ระลึกไว้ด้วยใบหน้าเปื้อนยิ้มและจับมือคุณเดินเคียงข้างกันไปตลอดทาง',
      failStats: { mood: -3, stress: 4 },
      failText: '{npcName} เขินอายและขอให้เป็นเพื่อนสนิทที่ดีต่อกันไปก่อน แต่บรรยากาศระหว่างกันก็ยังอบอุ่น',
      npcAff: 10
    },
    c2: {
      id: 'c_keep_warm_friendship',
      text: 'เก็บความรู้สึกไว้ในใจและชวนคุยเรื่องความฝันในอนาคตแทน',
      short: 'รักษามิตรภาพที่มั่นคงและปลอดภัย',
      long: 'เป็นเพื่อนคู่คิดที่ไว้ใจกันได้เสมอ',
      winStats: { int: 2, mood: 4, stress: -2 },
      winText: 'บทสนทนาเรื่องความฝันในอนาคตทำให้คุณทั้งสองเข้าใจและสนิทสนมกันยิ่งขึ้น',
      npcAff: 6
    }
  },
  {
    id: 'p7_com_027_peer_pressure_bad_crowd',
    title: 'คำชวนสู่ทางลัดสีเทาของเพื่อนต่างกลุ่ม',
    category: 'random_life',
    minAge: 14,
    maxAge: 18,
    intensity: 3,
    desc: 'รุ่นพี่กลุ่มหนึ่งชวน {playerName} โดดเรียนไปร่วมวงพนันและรับจ้างส่งของผิดกฎหมายในตรอกมืดของ {cityName} โดยอ้างว่าได้เงินง่าย',
    c1: {
      id: 'c_refuse_firmly_and_leave',
      text: 'ปฏิเสธอย่างเด็ดขาดและเลือกเดินกลับไปฝึกซ้อมตามหน้าที่ของตน',
      short: 'รักษาอนาคตและประวัติที่ขาวสะอาด',
      long: 'หลีกเลี่ยงคดีความและได้รับความเชื่อถือ',
      winStats: { int: 2, fame: 3, mood: 2 },
      winFlags: ['p7_resisted_delinquent_path'],
      winText: 'คุณเลือกทางเดินที่ถูกต้อง ซึ่งต่อมากลุ่มรุ่นพี่เหล่านั้นถูกทางการกวาดล้างในสัปดาห์ถัดมา'
    },
    c2: {
      id: 'c_risk_quick_money_errand',
      text: 'ลองรับงานส่งของหนึ่งครั้งเพื่อแลกกับเงินก้อนโต',
      stat: 'agi',
      diff: 42,
      short: 'เสี่ยงได้เงินไวแต่ชื่อเสียงและอนาคตอาจด่างพร้อย',
      long: 'มีประวัติพัวพันกับตลาดมืด',
      winStats: { money: 140, agi: 2, fame: -4, stress: 6 },
      winFlags: ['p7_tainted_youth_record'],
      winText: 'คุณได้เงินก้อนมาจริงแต่ต้องคอยระแวงสายตาของเจ้าหน้าที่ไปอีกหลายเดือน',
      failStats: { money: -40, fame: -10, stress: 12, mood: -8 },
      failFlags: ['p7_tainted_youth_record'],
      failText: 'สายตรวจพบพิรุธจนคุณต้องทิ้งพัสดุและถูกเรียกผู้ปกครองมารับตัวพร้อมเสียค่าปรับ!'
    }
  },
  {
    id: 'p7_com_028_youth_athletic_tournament',
    title: 'การแข่งขันกรีฑาและทักษะกายภาพเยาวชน',
    category: 'training',
    minAge: 13,
    maxAge: 17,
    intensity: 2,
    desc: 'สนามกลางของ {cityName} จัดการแข่งขันวิ่งวิบากและทดสอบสมรรถภาพเยาวชนประจำปี',
    c1: {
      id: 'c_sprint_for_championship',
      text: 'เร่งฝีเท้าเต็มกำลังตั้งแต่โค้งสุดท้ายเพื่อคว้าเหรียญทอง',
      stat: 'agi',
      diff: 34,
      short: 'ลุ้นเหรียญรางวัลและเงินสนับสนุนนักกีฬาเยาวชน',
      long: 'สร้างชื่อเสียงด้านความเร็วและความแข็งแกร่ง',
      winStats: { agi: 4, str: 2, fame: 5, money: 50, mood: 6 },
      winFlags: ['p7_youth_athletic_medalist'],
      winText: 'คุณพุ่งเข้าเส้นชัยเป็นอันดับหนึ่งท่ามกลางเสียงเชียร์และคว้าเหรียญทองเยาวชนมาครอง!',
      failStats: { agi: 2, vit: 1, hp: -5 },
      failText: 'ตะคริวกินขาในช่วงท้ายทำให้คุณจบอันดับที่สี่ แต่ก็ได้พัฒนาความอึดของร่างกาย'
    },
    c2: {
      id: 'c_pace_steady_finish',
      text: 'วิ่งคุมจังหวะลมหายใจเพื่อเข้าเส้นชัยในกลุ่มนำอย่างปลอดภัย',
      short: 'ได้สุขภาพและคะแนนสะสมที่ดี',
      long: 'ไม่เสี่ยงบาดเจ็บกล้ามเนื้อ',
      winStats: { vit: 3, agi: 2, mood: 4 },
      winText: 'การคุมจังหวะอย่างมีวินัยทำให้คุณจบการแข่งขันในกลุ่มผู้นำโดยร่างกายไม่บอบช้ำ'
    }
  },
  {
    id: 'p7_com_029_rainstorm_roof_repair',
    title: 'พายุใหญ่และหลังคาบ้านที่รั่วซึม',
    category: 'random_life',
    minAge: 13,
    maxAge: 18,
    intensity: 2,
    desc: 'พายุฝนโหมกระหน่ำ {cityName} จนกระเบื้องหลังคาบ้านของ {playerName} แตกรั่วและน้ำกำลังจะท่วมห้องเก็บเสบียง',
    c1: {
      id: 'c_climb_and_patch_roof',
      text: 'คว้าเครื่องมือปีนขึ้นไปยึดแผ่นไม้และผ้าใบอุดรอยรั่วทันที',
      stat: 'str',
      diff: 30,
      short: 'ปกป้องทรัพย์สินในบ้านจากการเสียหาย',
      long: 'ฝึกทักษะการแก้ปัญหาเฉพาะหน้ายามวิกฤต',
      winStats: { str: 3, agi: 2, mood: 4 },
      winText: 'คุณซ่อมแซมจุดรั่วได้ทันเวลาก่อนที่เสบียงและของใช้สำคัญในบ้านจะเสียหาย!',
      failStats: { hp: -8, money: -30, stress: 5 },
      failText: 'ลมพายุแรงทำให้คุณลื่นไถลเล็กน้อยและต้องเสียค่าซ่อมแซมเสบียงบางส่วนที่เปียกน้ำ'
    },
    c2: {
      id: 'c_evacuate_supplies_first',
      text: 'รีบขนย้ายเสบียงและของมีค่าลงมาไว้ในจุดปลอดภัยก่อนรอฝนซา',
      short: 'ลดความเสี่ยงอุบัติเหตุและรักษาของสำคัญได้',
      long: 'แก้ปัญหาอย่างปลอดภัย',
      winStats: { int: 2, vit: 2, money: -10, mood: 2 },
      winText: 'การลำดับความสำคัญช่วยให้ของมีค่าทั้งหมดปลอดภัย แม้จะต้องเสียค่าจ้างช่างซ่อมหลังคาเล็กน้อยในวันรุ่งขึ้น'
    }
  },
  {
    id: 'p7_com_030_career_aptitude_counseling',
    title: 'การแนะแนวสายอาชีพและอนาคตก่อนจบการศึกษา',
    category: 'career',
    minAge: 14,
    maxAge: 17,
    intensity: 2,
    unique: true,
    desc: 'อาจารย์แนะแนวใน {cityName} เรียก {playerName} เข้าพบเพื่อประเมินความถนัดและวางแผนเส้นทางชีวิตหลังวัยเรียน',
    c1: {
      id: 'c_focus_practical_trade',
      text: 'ขอคำแนะนำสายอาชีพปฏิบัติการและงานที่สร้างรายได้จริงทันที',
      short: 'เตรียมความพร้อมเข้าสู่ตลาดแรงงานและสายปฏิบัติการ',
      long: 'ได้จดหมายรับรองความประพฤติ',
      winStats: { str: 2, vit: 2, money: 30, mood: 3 },
      winFlags: ['p7_counseling_practical_track'],
      winText: 'อาจารย์มอบจดหมายแนะนำตัวและแนวทางฝึกงานที่ช่วยให้คุณเริ่มต้นอาชีพได้อย่างมั่นใจ'
    },
    c2: {
      id: 'c_focus_higher_academia',
      text: 'ขอแนวทางศึกษาต่อระดับสูงและงานวิจัยเฉพาะทาง',
      short: 'เพิ่มพูนทักษะวิชาการและการคิดวิเคราะห์',
      long: 'เปิดโอกาสสู่สถาบันชั้นนำ',
      winStats: { int: 4, sense: 2, mood: 3 },
      winFlags: ['p7_counseling_academic_track'],
      winText: 'คุณได้รับรายชื่อตำราสำคัญและคำแนะนำในการเตรียมตัวสอบเข้าสถาบันชั้นสูง'
    }
  },
  {
    id: 'p7_com_031_rival_debate_challenge',
    title: 'การโต้วาทีประชันวิสัยทัศน์กับคู่แข่งร่วมรุ่น',
    category: 'relationship',
    minAge: 14,
    maxAge: 18,
    intensity: 2,
    req: { requiresAliveNpcRole: 'rival' },
    desc: 'ในเวทีอภิปรายเยาวชนของ {cityName} คู่แข่งร่วมรุ่นของคุณลุกขึ้นท้าทายแนวคิดของ {playerName} ต่อหน้าผู้ฟังทั้งห้อง',
    c1: {
      id: 'c_counter_with_logic_facts',
      text: 'ยกข้อมูลและเหตุผลเชิงประจักษ์ขึ้นหักล้างอย่างสุขุม',
      stat: 'int',
      diff: 34,
      short: 'ชนะใจผู้ฟังและสร้างบารมีทางปัญญา',
      long: 'คู่แข่งยอมรับในฝีมือของคุณ',
      winStats: { int: 4, fame: 5, mood: 5 },
      winFlags: ['p7_won_youth_debate'],
      winText: 'เหตุผลที่คมคายและไร้ช่องโหว่ของคุณทำให้ทั้งห้องปรบมือยอมรับ แม้แต่คู่แข่งยังต้องพยักหน้าให้!',
      failStats: { int: 2, stress: 5, mood: -3 },
      failText: 'คู่แข่งเตรียมข้อมูลมาแน่นกว่าที่คิด ทำให้การโต้วาทีจบลงอย่างสูสี'
    },
    c2: {
      id: 'c_bridge_ideas_diplomatically',
      text: 'เชื่อมโยงจุดแข็งของทั้งสองแนวคิดเข้าด้วยกันอย่างสร้างสรรค์',
      short: 'ลดความตึงเครียดและแสดงภาวะผู้นำ',
      long: 'เปลี่ยนคู่แข่งให้กลายเป็นพันธมิตรในอนาคต',
      winStats: { fame: 3, int: 2, mood: 4 },
      winText: 'การหาจุดร่วมอย่างชาญฉลาดทำให้กรรมการชื่นชมในวุฒิภาวะและความคิดเชิงสังเคราะห์ของคุณ'
    }
  },
  {
    id: 'p7_com_032_lost_wallet_of_merchant',
    title: 'กระเป๋าเอกสารของวาณิชผู้มั่งคั่ง',
    category: 'random_life',
    minAge: 12,
    maxAge: 18,
    intensity: 2,
    desc: '{playerName} พบกระเป๋าหนังบรรจุตั๋วแลกเงินและสัญญาการค้าตกอยู่ใกล้ท่าขนส่งของ {cityName}',
    c1: {
      id: 'c_return_to_owner_intact',
      text: 'นำส่งคืนเจ้าของตามชื่อที่ระบุในเอกสารโดยไม่แตะต้องเงิน',
      short: 'ได้รับสินน้ำใจและชื่อเสียงความซื่อสัตย์',
      long: 'สร้างสายสัมพันธ์กับกลุ่มการค้าในเมือง',
      winStats: { money: 85, fame: 5, luck: 2, mood: 5 },
      winFlags: ['p7_merchant_trust_favor'],
      winText: 'วาณิชเจ้าของกระเป๋าซาบซึ้งใจอย่างยิ่งที่เอกสารสำคัญไม่สูญหาย จึงมอบเงินรางวัลและนามบัตรติดต่อให้คุณ!'
    },
    c2: {
      id: 'c_hand_to_city_guard',
      text: 'นำไปฝากไว้ที่ป้อมยามรักษาการณ์ของเมืองตามระเบียบ',
      short: 'ปลอดภัยและไม่ต้องเสียเวลาตามหาเอง',
      long: 'ปฏิบัติหน้าที่พลเมืองดี',
      winStats: { fame: 2, mood: 3 },
      winText: 'เจ้าหน้าที่ลงบันทึกความดีความชอบให้คุณและดำเนินการส่งคืนเจ้าของตามขั้นตอน'
    }
  },
  {
    id: 'p7_com_033_childhood_friend_career_aid',
    title: 'คำขอบคุณและโอกาสจากเพื่อนในวัยเด็ก',
    category: 'relationship',
    minAge: 16,
    maxAge: 24,
    intensity: 3,
    unique: true,
    req: { requiresAliveNpcRole: 'friend' },
    desc: '{npcName} ที่เติบโตขึ้นมาด้วยกันใน {cityName} นำข่าวโอกาสงานพิเศษและเครือข่ายฝึกทักษะมาแบ่งปันให้ {playerName}',
    altDesc: {
      flag: 'p7_defended_childhood_friend',
      text: '{npcName} ซึ่งไม่เคยลืมที่คุณเคยออกหน้าปกป้องเขาในวัยเรียน ได้นำโอกาสงานสำคัญและทุนสนับสนุนมามอบให้คุณเป็นคนแรก!'
    },
    c1: {
      id: 'c_accept_joint_project',
      text: 'จับมือร่วมทำภารกิจและโครงการสร้างตัวไปด้วยกัน',
      stat: 'int',
      diff: 24,
      short: 'ได้รับรายได้ก้อนงามและประสบการณ์ทำงานจริง',
      long: 'วางรากฐานพันธมิตรระยะยาวกับเพื่อนสนิท',
      winStats: { money: 160, int: 3, fame: 4, mood: 6 },
      winFlags: ['p7_childhood_ally_partner'],
      winText: 'ความไว้ใจที่มีให้กันตั้งแต่เด็กทำให้การทำงานร่วมกันราบรื่นและสร้างผลตอบแทนงดงาม!',
      npcAff: 10
    },
    c2: {
      id: 'c_share_knowledge_support',
      text: 'ช่วยเป็นที่ปรึกษาและแลกเปลี่ยนทักษะโดยไม่หวังผลกำไรนำหน้า',
      short: 'เพิ่มพูนความรู้และความผูกพัน',
      long: 'มิตรภาพมั่นคงไร้ผลประโยชน์ทับซ้อน',
      winStats: { int: 4, sense: 2, mood: 5 },
      winText: 'คุณทั้งสองแลกเปลี่ยนเคล็ดลับวิชาความรู้กันอย่างเปิดอกจนก้าวหน้าไปพร้อมกัน',
      npcAff: 12
    }
  },
  {
    id: 'p7_com_034_graduation_eve_promise',
    title: 'คำสัญญาก่อนก้าวพ้นรั้ววัยเรียน',
    category: 'milestone',
    minAge: 15,
    maxAge: 18,
    intensity: 2,
    unique: true,
    desc: 'ค่ำคืนสุดท้ายของการศึกษาขั้นพื้นฐานใน {cityName} เพื่อนร่วมรุ่นต่างพูดถึงความฝันก่อนแยกย้ายไปตามเส้นทางของแต่ละคน',
    c1: {
      id: 'c_vow_great_ambition',
      text: 'ประกาศปณิธานว่าจะก้าวขึ้นเป็นบุคคลแนวหน้าของเมืองให้ได้',
      short: 'ปลุกไฟความทะเยอทะยานและชื่อเสียง',
      long: 'เพิ่มแรงผลักดันในการไต่เต้าสายอาชีพ',
      winStats: { fame: 4, str: 2, int: 2, mood: 5 },
      winFlags: ['p7_youth_ambition_vow'],
      winText: 'คำประกาศอันหนักแน่นของคุณประทับอยู่ในความทรงจำของเพื่อนร่วมรุ่นทุกคน'
    },
    c2: {
      id: 'c_vow_prosperous_peace',
      text: 'ตั้งใจสร้างชีวิตที่มั่นคง มั่งคั่ง และดูแลคนสำคัญให้มีความสุข',
      short: 'เสริมสร้างความมั่นคงทางจิตใจและโชคชะตา',
      long: 'วางรากฐานชีวิตครอบครัวและธุรกิจ',
      winStats: { luck: 3, vit: 2, mood: 6, stress: -5 },
      winFlags: ['p7_youth_harmony_vow'],
      winText: 'คุณเลือกเป้าหมายที่จับต้องได้และเปี่ยมความหมาย พร้อมก้าวสู่วัยผู้ใหญ่อย่างมั่นคง'
    }
  },

  // ==========================================
  // YOUNG ADULTHOOD, FIRST JOB & ROMANCE (AGE 18-35) — 16 EVENTS
  // ==========================================
  {
    id: 'p7_com_035_first_rental_room_lease',
    title: 'การทำสัญญาเช่าที่พักและการจัดการค่าครองชีพ',
    category: 'random_life',
    minAge: 18,
    maxAge: 26,
    intensity: 2,
    unique: true,
    desc: 'เมื่อก้าวสู่วัยทำงานเต็มตัว {playerName} ต้องตัดสินใจเลือกทำเลที่พักและวางแผนค่าใช้จ่ายรายเดือนใน {cityName}',
    c1: {
      id: 'c_central_convenient_room',
      text: 'เช่าห้องพักใกล้ย่านเศรษฐกิจเพื่อประหยัดเวลาเดินทางและสร้างคอนเนคชั่น (-80 🪙)',
      stat: 'int',
      diff: 20,
      short: 'จ่ายค่ามัดจำ 80 🪙 แลกกับโอกาสงานและประสิทธิภาพที่สูงขึ้น',
      long: 'สะดวกต่อการเติบโตในสายอาชีพ',
      winStats: { money: -80, int: 3, fame: 3, mood: 5 },
      winFlags: ['p7_central_city_resident'],
      winText: 'ทำเลใจกลางเมืองช่วยให้คุณมีเวลาฝึกฝนและพบปะผู้คนในสายอาชีพมากขึ้นอย่างเห็นได้ชัด'
    },
    c2: {
      id: 'c_modest_suburb_saving',
      text: 'เลือกที่พักเรียบง่ายชานเมืองเพื่อเก็บออมเงินทุนสำรอง',
      short: 'ประหยัดรายจ่ายและมีเงินออมเพิ่มขึ้น',
      long: 'สภาพคล่องทางการเงินแข็งแกร่ง',
      winStats: { money: 40, vit: 2, stress: -3 },
      winText: 'บรรยากาศเงียบสงบชานเมืองและการประหยัดค่าเช่าช่วยให้เงินออมของคุณเพิ่มขึ้นทุกเดือน'
    }
  },
  {
    id: 'p7_com_036_first_paycheck_scam_trap',
    title: 'เล่ห์เหลี่ยมนายหน้าชวนลงทุนกำไรเกินจริง',
    category: 'random_life',
    minAge: 18,
    maxAge: 32,
    intensity: 3,
    desc: 'นายหน้าแต่งกายภูมิฐานใน {cityName} เข้ามาชักชวน {playerName} ให้นำเงินเก็บมาร่วมกองทุนเก็งกำไรระยะสั้นที่อ้างว่าให้ผลตอบแทนถึงสามเท่าในเดือนเดียว',
    c1: {
      id: 'c_audit_contract_expose',
      text: 'ตรวจสอบสัญญาอย่างละเอียดและแจ้งเตือนผู้คนถึงความผิดปกติของกองทุน',
      stat: 'int',
      diff: 30,
      short: 'รอดพ้นกลโกงและได้ชื่อเสียงด้านความรอบคอบ',
      long: 'ไม่ตกเป็นเหยื่อแชร์ลูกโซ่',
      winStats: { int: 4, fame: 4, sense: 2, mood: 4 },
      winFlags: ['p7_exposed_financial_scam'],
      winText: 'คุณจับพิรุธตัวเลขในสัญญาได้คาหนังคาเขา ช่วยให้ตนเองและเพื่อนร่วมงานรอดพ้นจากการสูญเงินเก็บ!',
      failStats: { int: 1, stress: 2 },
      failText: 'แม้นายหน้าจะไหวตัวทันหลบหนีไปก่อน แต่คุณก็รักษาเงินเก็บของตนไว้ได้ครบทุกเหรียญ'
    },
    c2: {
      id: 'c_decline_politely_walk_away',
      text: 'ปฏิเสธทันทีโดยยึดหลักไม่ลงทุนในสิ่งที่ยังไม่เข้าใจถ่องแท้',
      short: 'เงินเก็บปลอดภัย 100%',
      long: 'รักษาวินัยการเงิน',
      winStats: { int: 2, mood: 2 },
      winText: 'ความระมัดระวังช่วยให้เงินออมของคุณปลอดภัย ในขณะที่ข่าวการล่มสลายของกองทุนปลอมปรากฏในเดือนถัดมา'
    }
  },
  {
    id: 'p7_com_037_workplace_project_deadline_crisis',
    title: 'วิกฤตงานด่วนก่อนเส้นตายสำคัญ',
    category: 'career',
    minAge: 18,
    maxAge: 35,
    intensity: 3,
    desc: 'เกิดข้อผิดพลาดกะทันหันในภารกิจประจำสายอาชีพ {careerName} ของ {playerName} ก่อนถึงกำหนดส่งมอบเพียงสองวัน',
    c1: {
      id: 'c_lead_emergency_fix',
      text: 'อาสาเป็นแม่งานวางแผนแก้ไขจุดบกพร่องและลุยงานจนสำเร็จ',
      stat: 'int',
      diff: 35,
      short: 'เหนื่อยหนักแต่ได้โบนัสและผลงานชิ้นโบแดง',
      long: 'สร้างเครดิตสำคัญต่อการเลื่อนขั้น',
      winStats: { money: 180, fame: 6, int: 3, stress: 6 },
      winFlags: ['p7_workplace_crisis_solver'],
      winText: 'คุณกอบกู้สถานการณ์ได้ทันเส้นตายอย่างน่าทึ่ง จนหัวหน้าและผู้ร่วมงานยอมรับในความสามารถของคุณ!',
      failStats: { stress: 12, hp: -6, mood: -5 },
      failText: 'แม้จะอุดช่องโหว่หลักได้แต่การส่งมอบล่าช้ากว่ากำหนดเล็กน้อย ทำให้คุณเหนื่อยล้าสะสม'
    },
    c2: {
      id: 'c_negotiate_realistic_scope',
      text: 'เจรจาขอปรับขอบเขตงานตามความเป็นจริงเพื่อรักษาคุณภาพหลัก',
      stat: 'fame',
      diff: 25,
      short: 'ลดความเสี่ยงงานพังและรักษาสุขภาพ',
      long: 'ประคองผลงานผ่านเกณฑ์มาตรฐาน',
      winStats: { money: 80, int: 2, stress: -2, mood: 2 },
      winText: 'การสื่อสารอย่างตรงไปตรงมาช่วยให้ทุกฝ่ายยอมรับข้อจำกัดและส่งมอบงานส่วนหลักได้สำเร็จ'
    }
  },
  {
    id: 'p7_com_038_senior_craftsman_secret_tip',
    title: 'เคล็ดลับนอกตำราจากรุ่นพี่มากประสบการณ์',
    category: 'career',
    minAge: 19,
    maxAge: 32,
    intensity: 2,
    desc: 'รุ่นพี่อาวุโสในสายงาน {careerName} สังเกตเห็นความตั้งใจของ {playerName} จึงชวนดื่มน้ำชาหลังเลิกงานเพื่อถ่ายทอดเทคนิคเฉพาะตัว',
    c1: {
      id: 'c_absorb_and_practice_technique',
      text: 'จดบันทึกทุกรายละเอียดและนำกลับไปฝึกซ้อมต่อทันที',
      stat: 'int',
      diff: 24,
      short: 'ยกระดับความเชี่ยวชาญในสายอาชีพอย่างรวดเร็ว',
      long: 'ทำงานได้มีประสิทธิภาพสูงขึ้น',
      winStats: { int: 4, sense: 3, fame: 2, mood: 4 },
      winFlags: ['p7_mastered_senior_trade_secret'],
      winText: 'เคล็ดลับการจับจังหวะงานของรุ่นพี่ช่วยลดเวลาทำงานของคุณลงเกือบครึ่งและเพิ่มคุณภาพงานอย่างชัดเจน!'
    },
    c2: {
      id: 'c_build_personal_rapport',
      text: 'ชวนพูดคุยแลกเปลี่ยนเรื่องราวชีวิตเพื่อสร้างสายสัมพันธ์ระยะยาว',
      short: 'ได้ผู้สนับสนุนอาวุโสในที่ทำงาน',
      long: 'มีที่ปรึกษาคอยช่วยเหลือยามมีปัญหา',
      winStats: { fame: 4, mood: 5, luck: 2 },
      winText: 'รุ่นพี่ประทับใจในอัธยาศัยของคุณและพร้อมออกหน้ารับรองผลงานให้คุณในโอกาสสำคัญ'
    }
  },
  {
    id: 'p7_com_039_friend_wedding_toast',
    title: 'คำอวยพรในงานมงคลของสหายร่วมรุ่น',
    category: 'relationship',
    minAge: 21,
    maxAge: 34,
    intensity: 1,
    req: { requiresAliveNpcRole: 'friend' },
    desc: 'เพื่อนร่วมรุ่นใน {cityName} จัดงานฉลองมงคลสมรสและเชิญ {playerName} ขึ้นกล่าวคำอวยพรท่ามกลางแขกเหรื่อมากมาย',
    c1: {
      id: 'c_give_heartfelt_witty_speech',
      text: 'ใส่ซองช่วยงานอย่างเต็มที่และกล่าวสุนทรพจน์ที่อบอุ่นกินใจ (-50 🪙)',
      stat: 'fame',
      diff: 22,
      short: 'เสียเงินใส่ซอง 50 🪙 แต่ได้ใจเพื่อนและคอนเนคชั่นในงาน',
      long: 'เป็นที่รู้จักในแวดวงสังคมคนรุ่นใหม่',
      winStats: { money: -50, fame: 5, mood: 7 },
      winText: 'คำอวยพรของคุณสร้างทั้งรอยยิ้มและเสียงปรบมือ แขกผู้ใหญ่ในงานหลายคนเข้ามาทักทายทำความรู้จักกับคุณ',
      npcAff: 8
    },
    c2: {
      id: 'c_help_organize_reception',
      text: 'ช่วยดูแลความเรียบร้อยของงานและต้อนรับแขกแทนการจ่ายซองหนัก',
      short: 'ประหยัดเงินและแสดงน้ำใจด้วยแรงกาย',
      long: 'เพื่อนซาบซึ้งในความช่วยเหลือ',
      winStats: { money: -15, vit: 2, mood: 5, fame: 2 },
      winText: 'ความขยันขันแข็งในการช่วยจัดงานของคุณทำให้เจ้าภาพประทับใจไม่แพ้ของขวัญราคาแพง',
      npcAff: 6
    }
  },
  {
    id: 'p7_com_040_romantic_moonlight_walk',
    title: 'ค่ำคืนเดินเล่นริมคลองใต้แสงจันทร์',
    category: 'relationship',
    minAge: 19,
    maxAge: 35,
    intensity: 2,
    req: { requiresAliveNpcRole: 'friend' },
    desc: 'หลังเสร็จสิ้นภารกิจประจำสัปดาห์ {playerName} มีโอกาสเดินเล่นริมคลองประดับโคมไฟใน {cityName} ร่วมกับ {npcName}',
    c1: {
      id: 'c_open_heart_about_future',
      text: 'เปิดใจพูดคุยถึงการสร้างอนาคตและชีวิตคู่ร่วมกัน',
      stat: 'fame',
      diff: 26,
      short: 'ยกระดับความสัมพันธ์สู่ความผูกพันลึกซึ้ง',
      long: 'ปูทางสู่การหมั้นหมายหรือสร้างครอบครัว',
      winStats: { mood: 8, stress: -6, fame: 2 },
      winFlags: ['p7_deep_romantic_understanding'],
      winText: 'แสงโคมสะท้อนผิวน้ำเป็นพยานให้คำมั่นสัญญาอันอบอุ่นระหว่างคุณกับ {npcName}',
      npcAff: 12
    },
    c2: {
      id: 'c_enjoy_street_food_relax',
      text: 'แวะชิมอาหารริมทางและปล่อยวางความเหนื่อยล้าจากงาน',
      short: 'ฟื้นฟูอารมณ์และลดความเครียดสะสม',
      long: 'รักษาความสัมพันธ์ที่สบายใจ',
      winStats: { money: -20, mood: 6, stress: -8, hp: 4 },
      winText: 'มื้ออาหารเรียบง่ายและเสียงหัวเราะริมคลองช่วยชะล้างความเหนื่อยล้าตลอดเดือนได้อย่างหมดจด',
      npcAff: 6
    }
  },
  {
    id: 'p7_com_041_unfair_blame_at_work',
    title: 'การถูกโยนความผิดในที่ทำงาน',
    category: 'career',
    minAge: 20,
    maxAge: 35,
    intensity: 3,
    desc: 'เมื่อเกิดความเสียหายในโครงการหนึ่งของสายงาน {careerName} เพื่อนร่วมงานบางคนพยายามปัดความรับผิดชอบมาให้ {playerName}',
    c1: {
      id: 'c_present_documented_proof',
      text: 'นำบันทึกการทำงานและหลักฐานลำดับเวลาขึ้นชี้แจงอย่างเป็นระบบ',
      stat: 'int',
      diff: 32,
      short: 'พิสูจน์ความบริสุทธิ์และพลิกวิกฤตเป็นความน่าเชื่อถือ',
      long: 'ไม่มีใครกล้าเอาเปรียบคุณอีก',
      winStats: { int: 3, fame: 5, mood: 4, stress: -3 },
      winFlags: ['p7_cleared_workplace_blame'],
      winText: 'หลักฐานที่รัดกุมของคุณเปิดเผยความจริงทั้งหมด ทำให้ผู้บริหารชื่นชมในความละเอียดรอบคอบของคุณ!',
      failStats: { fame: -3, stress: 8, mood: -5 },
      failText: 'เอกสารบางส่วนตกหล่นทำให้คุณยังต้องร่วมรับผิดชอบแก้ไขงานบางส่วนอย่างน่าหงุดหงิด'
    },
    c2: {
      id: 'c_focus_on_fixing_damage',
      text: 'ไม่เสียเวลาโต้เถียงแต่ลงมือแก้ไขความเสียหายให้จบเร็วที่สุด',
      stat: 'vit',
      diff: 24,
      short: 'งานเดินหน้าต่อได้แม้ต้องเหนื่อยเพิ่ม',
      long: 'แสดงสปิริตความรับผิดชอบต่อส่วนรวม',
      winStats: { vit: 3, fame: 2, stress: 4 },
      winText: 'ผู้บริหารระดับสูงสังเกตเห็นว่าคุณคือคนที่ลงมือแก้ปัญหาจริงแทนที่จะมัวโทษกันไปมา'
    }
  },
  {
    id: 'p7_com_042_street_artisan_investment',
    title: 'การร่วมทุนกับช่างฝีมืออิสระรุ่นใหม่',
    category: 'career',
    minAge: 21,
    maxAge: 35,
    intensity: 2,
    req: { minStats: { money: 150 } },
    desc: 'ช่างฝีมือหนุ่มสาวใน {cityName} มีฝีมือผลิตสินค้าคุณภาพสูงแต่ขาดเงินทุนหมุนเวียน จึงมาเสนอให้ {playerName} ร่วมเป็นนายทุนรายย่อย',
    c1: {
      id: 'c_invest_seed_capital',
      text: 'ตัดสินใจลงขันเงินทุน 120 🪙 และช่วยวางแผนช่องทางจำหน่าย',
      stat: 'int',
      diff: 34,
      short: 'ลงทุน 120 🪙 เพื่อลุ้นเงินปันผลกำไรก้อนงาม',
      long: 'สร้างแหล่งรายได้เสริมจากธุรกิจรายย่อย',
      winStats: { money: 220, int: 3, fame: 3, mood: 5 },
      winFlags: ['p7_micro_venture_backer'],
      winText: 'สินค้าล็อตแรกขายหมดเกลี้ยงในตลาดกลางเมือง คุณได้รับทั้งเงินต้นคืนพร้อมกำไรปันผลงดงาม!',
      failStats: { money: -80, int: 2, stress: 4 },
      failText: 'ยอดขายช่วงแรกฝืดเคืองกว่าที่คาด ทำให้คุณได้ทุนคืนเพียงบางส่วนแต่ก็ได้บทเรียนธุรกิจจริง'
    },
    c2: {
      id: 'c_offer_advice_only',
      text: 'ให้คำปรึกษาด้านการตลาดโดยไม่นำเงินสดไปเสี่ยง',
      short: 'ไม่เสียเงินทุนและได้มิตรภาพ',
      long: 'รักษาสภาพคล่อง',
      winStats: { int: 2, fame: 2, mood: 2 },
      winText: 'ช่างฝีมือขอบคุณในคำแนะนำของคุณและนำของที่ระลึกทำมือมามอบให้เป็นการตอบแทน'
    }
  },
  {
    id: 'p7_com_043_sudden_sprain_and_rehab',
    title: 'อาการบาดเจ็บกล้ามเนื้อจากการโหมงานหนัก',
    category: 'random_life',
    minAge: 19,
    maxAge: 36,
    intensity: 2,
    desc: 'การฝึกซ้อมและทำงานต่อเนื่องโดยไม่พักทำให้เอ็นข้อเท้าและหลังของ {playerName} อักเสบเฉียบพลัน',
    c1: {
      id: 'c_pay_specialist_physio',
      text: 'เข้ารับการรักษาและกายภาพบำบัดอย่างถูกวิธี (-60 🪙)',
      short: 'จ่ายค่ารักษา 60 🪙 เพื่อฟื้นฟูร่างกายให้สมบูรณ์ 100%',
      long: 'ป้องกันไม่ให้ลุกลามเป็นแผลเรื้อรัง',
      winStats: { money: -60, hp: 14, vit: 3, stress: -5 },
      winText: 'การรักษาอย่างทันท่วงทีช่วยให้อาการอักเสบหายขาดและคุณได้เรียนรู้ท่ายืดเหยียดที่ถูกต้อง'
    },
    c2: {
      id: 'c_home_rest_compress',
      text: 'ประคบสมุนไพรและพักฟื้นด้วยตัวเองที่บ้าน',
      stat: 'vit',
      diff: 25,
      short: 'ประหยัดเงินแต่ต้องใช้เวลาฟื้นตัว',
      long: 'ฝึกการดูแลสุขภาพเบื้องต้น',
      winStats: { hp: 6, vit: 1, stress: -2 },
      winText: 'หลังพักผ่อนและประคบอุ่นอยู่หลายวัน อาการปวดก็ค่อยๆ ทุเลาลงจนกลับไปใช้ชีวิตได้ตามปกติ',
      failStats: { hp: -6, agi: -1, stress: 4 },
      failText: 'การฝืนเดินเร็วเกินไปทำให้อาการอักเสบหายช้ากว่าที่ควร'
    }
  },
  {
    id: 'p7_com_044_community_night_watch',
    title: 'เวรยามอาสารักษาความปลอดภัยชุมชน',
    category: 'random_life',
    minAge: 20,
    maxAge: 38,
    intensity: 2,
    desc: 'ช่วงนี้มีข่าวโจรย่องเบาในเขตที่พักอาศัยของ {cityName} คณะกรรมการชุมชนจึงขอแรงคนหนุ่มสาวช่วยเดินตรวจตรายามค่ำคืน',
    c1: {
      id: 'c_patrol_active_catch_thief',
      text: 'ออกลาดตระเวนกะดึกพร้อมไฟฉายและอาวุธป้องกันตัว',
      stat: 'sense',
      diff: 30,
      short: 'สร้างความปลอดภัยและลุ้นจับกุมหัวขโมย',
      long: 'ได้รับความเคารพสูงในชุมชน',
      winStats: { sense: 3, fame: 5, str: 2, money: 50 },
      winFlags: ['p7_community_watch_hero'],
      winText: 'ประสาทสัมผัสที่ฉับไวทำให้คุณพบหัวขโมยขณะกำลังงัดร้านค้าและช่วยเจ้าหน้าที่สกัดจับได้สำเร็จ!',
      failStats: { vit: 1, stress: 3, hp: -3 },
      failText: 'คืนนี้ผ่านไปอย่างเงียบสงบ แม้จะอดนอนเล็กน้อยแต่ชุมชนก็ปลอดภัยไร้เหตุร้าย'
    },
    c2: {
      id: 'c_contribute_watch_lanterns',
      text: 'สนับสนุนโคมไฟส่องสว่างและเสบียงให้ทีมเวรยาม (-35 🪙)',
      short: 'ช่วยชุมชนด้วยทรัพยากรโดยไม่ต้องอดนอน',
      long: 'เพื่อนบ้านชื่นชมในน้ำใจ',
      winStats: { money: -35, fame: 3, mood: 3 },
      winText: 'แสงสว่างจากโคมไฟที่คุณสนับสนุนช่วยลดจุดอับสายตาในตรอกและทำให้โจรไม่กล้าลงมือ'
    }
  },
  {
    id: 'p7_com_045_sibling_financial_trouble',
    title: 'พี่น้องมาขอคำปรึกษาเรื่องหนี้ฉุกเฉิน',
    category: 'relationship',
    minAge: 21,
    maxAge: 38,
    intensity: 3,
    req: { requiresAliveNpcRole: 'sibling' },
    desc: 'พี่น้องของ {playerName} ประสบปัญหาหมุนเงินไม่ทันจากค่าซ่อมแซมที่อยู่อาศัยและมาขอความช่วยเหลือจากคุณ',
    c1: {
      id: 'c_help_pay_and_plan',
      text: 'มอบเงินช่วยเหลือ 100 🪙 พร้อมช่วยวางแผนจัดระเบียบรายจ่ายใหม่',
      short: 'เสียเงิน 100 🪙 แต่ช่วยให้พี่น้องพ้นวิกฤต',
      long: 'พี่น้องซาบซึ้งและพร้อมช่วยเหลือคุณคืนในอนาคต',
      winStats: { money: -100, mood: 6, fame: 3 },
      winFlags: ['p7_aided_sibling_in_need'],
      winText: 'ความช่วยเหลือทั้งเงินทุนและแผนการเงินของคุณช่วยให้พี่น้องตั้งหลักใหม่ได้สำเร็จ',
      npcAff: 12
    },
    c2: {
      id: 'c_help_negotiate_installments',
      text: 'ไปช่วยเจรจาขอผ่อนผันงวดชำระกับเจ้าหนี้โดยไม่ใช้เงินสดของตน',
      stat: 'int',
      diff: 26,
      short: 'รักษาเงินสดของตนและใช้ความรู้ช่วยพี่น้อง',
      long: 'ช่วยลดภาระดอกเบี้ยให้ครอบครัว',
      winStats: { int: 3, mood: 3 },
      winText: 'วาทศิลป์และความรู้เรื่องสัญญาของคุณช่วยให้เจ้าหนี้ยอมขยายเวลาผ่อนชำระโดยไม่คิดค่าปรับ'
    }
  },
  {
    id: 'p7_com_046_public_speaking_seminar',
    title: 'ได้รับเชิญแบ่งปันประสบการณ์แก่เยาวชนรุ่นน้อง',
    category: 'career',
    minAge: 23,
    maxAge: 35,
    intensity: 2,
    req: { minStats: { fame: 18 } },
    desc: 'โรงเรียนเก่าใน {cityName} เชิญ {playerName} กลับไปบรรยายแนะแนวเส้นทางอาชีพ {careerName} ให้แก่นักเรียนรุ่นน้อง',
    c1: {
      id: 'c_share_honest_lessons',
      text: 'เล่าทั้งความสำเร็จและบทเรียนจากความผิดพลาดอย่างตรงไปตรงมา',
      stat: 'fame',
      diff: 24,
      short: 'สร้างแรงบันดาลใจและยกระดับชื่อเสียงในสังคม',
      long: 'มีรุ่นน้องฝีมือดีอยากมาขอฝึกงานด้วย',
      winStats: { fame: 6, int: 2, mood: 6 },
      winFlags: ['p7_respected_alumni_speaker'],
      winText: 'เรื่องราวที่จริงใจของคุณสร้างแรงบันดาลใจให้รุ่นน้องทั้งหอประชุมและเพิ่มบารมีในวงการให้คุณอย่างมาก'
    },
    c2: {
      id: 'c_demonstrate_practical_skills',
      text: 'เน้นสาธิตทักษะปฏิบัติงานจริงให้รุ่นน้องได้ทดลองทำตาม',
      short: 'ได้ทบทวนพื้นฐานของตนเองให้แม่นยำขึ้น',
      long: 'สร้างเครือข่ายสายอาชีพ',
      winStats: { int: 3, sense: 2, fame: 3, mood: 4 },
      winText: 'การสาธิตที่เข้าใจง่ายทำให้ทั้งครูและนักเรียนประทับใจในความเชี่ยวชาญของคุณ'
    }
  },
  {
    id: 'p7_com_047_unexpected_tax_reassessment',
    title: 'การตรวจสอบภาษีและทะเบียนทรัพย์สินประจำปี',
    category: 'random_life',
    minAge: 22,
    maxAge: 38,
    intensity: 2,
    desc: 'สำนักงานคลังของ {cityName} ส่งหนังสือแจ้งให้พลเมืองวัยทำงานยื่นแสดงรายการรายได้และค่าลดหย่อนประจำปี',
    c1: {
      id: 'c_file_detailed_deductions',
      text: 'รวบรวมใบเสร็จและคำนวณสิทธิลดหย่อนอย่างละเอียดรอบคอบ',
      stat: 'int',
      diff: 28,
      short: 'ลุ้นรับเงินคืนภาษีจากความละเอียดรอบคอบ',
      long: 'เชี่ยวชาญระบบเอกสารทางการเงิน',
      winStats: { money: 75, int: 3, mood: 3 },
      winText: 'การจัดเก็บเอกสารที่เป็นระบบทำให้คุณได้รับเงินคืนภาษีประจำปีกลับมาเป็นกอบเป็นกำ!',
      failStats: { money: -35, stress: 3 },
      failText: 'เอกสารลดหย่อนบางรายการไม่ครบถ้วน ทำให้คุณต้องชำระภาษีเพิ่มเติมตามเกณฑ์ปกติ'
    },
    c2: {
      id: 'c_pay_standard_flat_rate',
      text: 'ชำระตามอัตราประเมินมาตรฐานทันทีเพื่อประหยัดเวลา',
      short: 'เสียเงินเล็กน้อยแต่ไม่ปวดหัวเรื่องเอกสาร',
      long: 'ประวัติผู้เสียภาษีขาวสะอาด',
      winStats: { money: -30, fame: 2, stress: -2 },
      winText: 'คุณจัดการธุรกรรมเสร็จสิ้นภายในครึ่งชั่วโมงและนำเวลาที่เหลือไปพัฒนาสายงานหลัก'
    }
  },
  {
    id: 'p7_com_048_hobby_masterpiece_contest',
    title: 'งานประกวดสิ่งประดิษฐ์และศิลปะประจำเมือง',
    category: 'random_life',
    minAge: 20,
    maxAge: 36,
    intensity: 2,
    desc: 'ศาลาว่าการเมือง {cityName} จัดนิทรรศการประกวดผลงานสร้างสรรค์และงานฝีมือของพลเมืองประจำปี',
    c1: {
      id: 'c_submit_crafted_work',
      text: 'ส่งผลงานที่ตั้งใจทำยามว่างเข้าร่วมประกวดชิงถ้วยเกียรติยศ',
      stat: 'sense',
      diff: 32,
      short: 'ลุ้นเงินรางวัลและชื่อเสียงในวงการศิลปะ/งานช่าง',
      long: 'งานอดิเรกสร้างรายได้เสริม',
      winStats: { money: 130, fame: 5, sense: 3, mood: 7 },
      winFlags: ['p7_city_craft_award_winner'],
      winText: 'ผลงานของคุณคว้ารางวัลดีเด่นประจำปีและมีนักสะสมขอซื้อต่อในราคาสูง!',
      failStats: { sense: 2, mood: 2 },
      failText: 'แม้จะไม่ได้รับรางวัลใหญ่ แต่ผลงานของคุณก็ได้รับคำชมจากผู้เข้าชมนิทรรศการมากมาย'
    },
    c2: {
      id: 'c_attend_as_appreciator',
      text: 'เดินชมงานเพื่อศึกษาเทคนิคและแลกเปลี่ยนมุมมองกับศิลปินในเมือง',
      short: 'ผ่อนคลายความเครียดและได้แรงบันดาลใจใหม่',
      long: 'เพิ่มพูนรสนิยมและสติปัญญา',
      winStats: { int: 2, mood: 5, stress: -5 },
      winText: 'การได้ชมผลงานหลากหลายแขนงช่วยเปิดมุมมองความคิดสร้างสรรค์และทำให้จิตใจปลอดโปร่ง'
    }
  },
  {
    id: 'p7_com_049_crossroads_career_offer_distant',
    title: 'ข้อเสนองานค่าตอบแทนสูงในเขตเศรษฐกิจใหม่',
    category: 'career',
    minAge: 22,
    maxAge: 35,
    intensity: 3,
    desc: 'องค์กรที่กำลังขยายตัวในเขตเศรษฐกิจใหม่ของ {cityName} ยื่นข้อเสนอดึงตัว {playerName} ไปรับผิดชอบโครงการบุกเบิกที่มีความท้าทายสูง',
    c1: {
      id: 'c_take_pioneer_assignment',
      text: 'รับข้อเสนอลุยโครงการบุกเบิกเพื่อก้าวกระโดดในสายอาชีพ',
      stat: 'int',
      diff: 36,
      short: 'รับโบนัสบุกเบิก 200 🪙 พร้อมความกดดันที่สูงขึ้น',
      long: 'สร้างประวัติผู้นำโครงการใหม่',
      winStats: { money: 200, fame: 6, int: 4, stress: 5 },
      winFlags: ['p7_pioneer_project_leader'],
      winText: 'คุณบริหารโครงการบุกเบิกจนตั้งไข่ได้สำเร็จ กลายเป็นผลงานระดับแนวหน้าในประวัติการทำงานของคุณ!',
      failStats: { money: 70, stress: 10, mood: -4 },
      failText: 'โครงการบุกเบิกเต็มไปด้วยอุปสรรคหน้างาน แม้จะได้ค่าตอบแทนแต่ก็แลกมาด้วยความเครียดสะสม'
    },
    c2: {
      id: 'c_leverage_for_current_raise',
      text: 'ใช้ข้อเสนอนี้เป็นหลักฐานเจรจาขอปรับผลตอบแทนในสายงานปัจจุบัน',
      stat: 'fame',
      diff: 26,
      short: 'ได้ผลตอบแทนเพิ่มโดยไม่ต้องเสี่ยงย้ายถิ่น',
      long: 'รักษาความมั่นคงในองค์กรเดิม',
      winStats: { money: 110, fame: 3, mood: 4 },
      winText: 'ต้นสังกัดเห็นคุณค่าของคุณและอนุมัติเงินตอบแทนพิเศษเพื่อรั้งตัวคุณให้อยู่ช่วยงานต่อไป'
    }
  },
  {
    id: 'p7_com_050_age30_milestone_reflection',
    title: 'จุดทบทวนก้าวสำคัญสู่วัยสามสิบ',
    category: 'milestone',
    minAge: 29,
    maxAge: 33,
    intensity: 3,
    unique: true,
    desc: 'เมื่อก้าวเข้าสู่วัยสามสิบปี {playerName} นั่งทบทวนเส้นทางชีวิตที่ผ่านมาใน {cityName} ทั้งความสำเร็จ บาดแผล และเป้าหมายในทศวรรษหน้า',
    c1: {
      id: 'c_double_down_mastery_power',
      text: 'ตั้งเป้าก้าวสู่จุดสูงสุดของความเชี่ยวชาญและบารมีในทศวรรษนี้',
      short: 'ปลุกพลังใจและความมุ่งมั่นสู่ระดับปรมาจารย์',
      long: 'เพิ่มศักยภาพการเติบโตในวัยผู้ใหญ่ตอนกลาง',
      winStats: { str: 3, int: 3, fame: 4, mood: 6, stress: -4 },
      winFlags: ['p7_age30_mastery_resolve'],
      winText: 'ประสบการณ์ตลอดสามสิบปีหลอมรวมเป็นความมั่นใจอันหนักแน่น พร้อมก้าวสู่ช่วงเวลาที่รุ่งโรจน์ที่สุดของชีวิต'
    },
    c2: {
      id: 'c_prioritize_wealth_and_family',
      text: 'มุ่งเน้นการสร้างรากฐานทรัพย์สิน ครอบครัว และสุขภาพที่ยั่งยืน',
      short: 'ฟื้นฟูสุขภาพจิตและเพิ่มโชคลาภความมั่งคั่ง',
      long: 'วางรากฐานความมั่นคงระยะยาว',
      winStats: { money: 120, vit: 4, luck: 3, mood: 7, stress: -8 },
      winFlags: ['p7_age30_prosperity_resolve'],
      winText: 'การจัดระเบียบเป้าหมายชีวิตใหม่ช่วยให้คุณบริหารทั้งการงาน การเงิน และคนสำคัญได้อย่างสมดุล'
    }
  }
];

export const PHASE7_BATCH1_COMMON_EVENTS: GameEventDefinition[] = BATCH1_SPECS.map((spec) =>
  buildCommonBatchEvent(spec, 'p7_pack_batch1_common_early_mid')
);

export const PHASE7_BATCH1_PACK: ContentPackDefinition = {
  packId: 'p7_pack_batch1_common_early_mid',
  version: '7.0.0',
  title: 'Phase 7 Batch 1 — Common Life (Infancy, Childhood, Youth & Early Adulthood)',
  world: 'common',
  batchNumber: 1,
  events: PHASE7_BATCH1_COMMON_EVENTS,
  storyChainIds: []
};
