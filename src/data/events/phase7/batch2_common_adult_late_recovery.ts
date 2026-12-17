import { ContentPackDefinition, GameEventDefinition } from '../../../types/game';

interface CompactCommonBatch2Spec {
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
    failText?: string;
    npcRole?: 'friend' | 'parent' | 'sibling' | 'spouse' | 'child' | 'mentor';
    npcAff?: number;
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
    failText?: string;
    npcRole?: 'friend' | 'parent' | 'sibling' | 'spouse' | 'child' | 'mentor';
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

function hasBatch2StatCost(stats: Record<string, number>, npcAff?: number): boolean {
  if ((npcAff ?? 0) < 0) return true;
  return Object.entries(stats).some(([k, v]) => (k === 'stress' ? v > 0 : v < 0));
}

function buildBatch2Event(spec: CompactCommonBatch2Spec, packId: string): GameEventDefinition {
  const isChildhoodOnly = spec.category === 'childhood' || spec.maxAge <= 11;
  const c1Diff =
    spec.c1.diff !== undefined
      ? spec.c1.diff === 0 && !isChildhoodOnly && !hasBatch2StatCost(spec.c1.winStats, spec.c1.npcAff)
        ? 18
        : spec.c1.diff
      : isChildhoodOnly
      ? 0
      : 28;
  const c2NeedsCheck =
    !isChildhoodOnly &&
    (spec.c2.diff ?? 0) === 0 &&
    !hasBatch2StatCost(spec.c2.winStats, spec.c2.npcAff);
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
        npcEffects:
          spec.c1.npcRole && spec.c1.npcAff
            ? { role: spec.c1.npcRole, affectionDelta: spec.c1.npcAff }
            : undefined,
        narrativeText: spec.c1.winText
      },
      failureOutcome:
        spec.c1.failText || c1Diff > 0
          ? {
              statChanges: spec.c1.failStats ?? { stress: 6, mood: -4 },
              narrativeText:
                spec.c1.failText ?? `${spec.c1.winText} แม้จะต้องรับมือแรงกดดันมากกว่าที่คาดไว้`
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
        npcEffects:
          spec.c2.npcRole && spec.c2.npcAff
            ? { role: spec.c2.npcRole, affectionDelta: spec.c2.npcAff }
            : undefined,
        narrativeText: spec.c2.winText
      },
      failureOutcome:
        spec.c2.failText || c2Diff > 0
          ? {
              statChanges: spec.c2.failStats ?? { sense: 1, stress: 2 },
              narrativeText:
                spec.c2.failText ?? `${spec.c2.winText} แม้จะต้องปรับแผนและใช้แรงใจเพิ่มขึ้นเล็กน้อย`
            }
          : undefined
    }
  ];

  if (spec.c3) {
    const c3HasCost = hasBatch2StatCost(spec.c3.winStats);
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
    requirements: {
      minAgeYears: spec.minAge,
      maxAgeYears: spec.maxAge,
      ...(spec.req || {})
    },
    weight: spec.weight ?? (spec.rare ? 6 : 22),
    cooldownMonths: spec.cooldown ?? 36,
    uniqueOncePerLife: spec.unique ?? spec.rare ?? false,
    choices
  };
}

const BATCH2_SPECS: CompactCommonBatch2Spec[] = [
  // ==========================================
  // FAMILY, HOUSEHOLD & MIDDLE AGE (AGE 28-50) — 15 EVENTS
  // ==========================================
  {
    id: 'p7_com_051_family_roof_renovation',
    title: 'การต่อเติมบ้านและพื้นที่อยู่อาศัยของครอบครัว',
    category: 'random_life',
    minAge: 28,
    maxAge: 52,
    intensity: 2,
    req: { minStats: { money: 180 } },
    desc: 'บ้านใน {cityName} ที่ {playerName} อาศัยอยู่เริ่มคับแคบตามกาลเวลา จึงถึงจังหวะวางแผนปรับปรุงพื้นที่ใช้สอยใหม่',
    c1: {
      id: 'c_full_quality_renovation',
      text: 'ทุ่มงบ 160 🪙 ปรับปรุงโครงสร้างและสร้างห้องทำงาน/ฝึกฝนส่วนตัว',
      stat: 'int',
      diff: 22,
      short: 'จ่าย 160 🪙 เพื่อยกระดับคุณภาพชีวิตและประสิทธิภาพการฝึก',
      long: 'บ้านมั่นคงและเพิ่มความสุขระยะยาว',
      winStats: { money: -160, mood: 9, vit: 3, int: 2, stress: -8 },
      winFlags: ['p7_renovated_family_home'],
      winText: 'บ้านโฉมใหม่โปร่งโล่งและมีมุมฝึกฝนส่วนตัวที่ช่วยให้ทุกคนในบ้านมีความสุขขึ้นมาก'
    },
    c2: {
      id: 'c_diy_essential_repairs',
      text: 'ลงมือซ่อมแซมเฉพาะจุดสำคัญด้วยตนเองเพื่อประหยัดงบ (-45 🪙)',
      short: 'จ่ายเพียง 45 🪙 และได้ออกแรงฝึกทักษะช่าง',
      long: 'รักษาเงินออมก้อนใหญ่ไว้',
      winStats: { money: -45, str: 2, vit: 2, mood: 4 },
      winText: 'คุณใช้เวลาวันหยุดซ่อมแซมบ้านด้วยตนเองจนแข็งแรงใช้งานได้ดีโดยไม่กระทบเงินสำรอง'
    }
  },
  {
    id: 'p7_com_052_midlife_health_check_warning',
    title: 'สัญญาณเตือนสุขภาพในวัยกลางคน',
    category: 'random_life',
    minAge: 34,
    maxAge: 54,
    intensity: 2,
    desc: 'แพทย์ประจำเมือง {cityName} ตรวจพบว่าความอ่อนล้าและชีพจรของ {playerName} เริ่มแปรปรวนจากการตรากตรำทำงานตลอดหลายปี',
    c1: {
      id: 'c_strict_wellness_regimen',
      text: 'ปรับตารางชีวิตใหม่ ลดงานล่วงเวลาและเข้าคอร์สฟื้นฟูสุขภาพ (-70 🪙)',
      stat: 'vit',
      diff: 20,
      short: 'จ่าย 70 🪙 เพื่อฟื้นฟูพลังชีวิตและความทนทาน',
      long: 'ยืดอายุขัยและลดความเสี่ยงโรคร้าย',
      winStats: { money: -70, hp: 16, vit: 5, stress: -10, mood: 5 },
      winFlags: ['p7_midlife_wellness_habit'],
      winText: 'การปรับโภชนาการและการพักผ่อนอย่างจริงจังทำให้ร่างกายของคุณกลับมากระฉับกระเฉงราวกับหนุ่มสาวอีกครั้ง'
    },
    c2: {
      id: 'c_take_tonics_keep_working',
      text: 'ซื้อยาบำรุงกำลังมารับประทานแล้วลุยงานหลักต่อไปตามเดิม (-25 🪙)',
      short: 'ไม่เสียเวลาทำงานแต่ฟื้นตัวได้เพียงบางส่วน',
      long: 'ประคองสุขภาพขั้นพื้นฐาน',
      winStats: { money: -25, hp: 5, vit: 1, stress: 2 },
      winText: 'ยาบำรุงช่วยบรรเทาอาการอ่อนล้าเฉพาะหน้า ทำให้คุณยังเดินหน้าทำงานตามแผนได้'
    }
  },
  {
    id: 'p7_com_053_old_friend_business_conflict',
    title: 'ความเห็นต่างเรื่องผลประโยชน์กับเพื่อนเก่า',
    category: 'relationship',
    minAge: 28,
    maxAge: 50,
    intensity: 3,
    req: { requiresAliveNpcRole: 'friend' },
    desc: 'ในการทำธุรกรรมร่วมกันใน {cityName} {npcName} และ {playerName} มีมุมมองเรื่องการแบ่งสัดส่วนกำไรและความเสี่ยงไม่ตรงกัน',
    c1: {
      id: 'c_yield_share_preserve_bond',
      text: 'ยอมสละส่วนแบ่งกำไรบางส่วนเพื่อรักษามิตรภาพที่สั่งสมมานาน',
      short: 'ได้เงินน้อยลงแต่เพื่อนซาบซึ้งและไว้ใจเต็มร้อย',
      long: 'รักษาพันธมิตรที่หาซื้อด้วยเงินไม่ได้',
      winStats: { money: 40, mood: 5, fame: 3, stress: -4 },
      winFlags: ['p7_preserved_friend_over_profit'],
      winText: '{npcName} ซาบซึ้งในความใจกว้างของคุณและประกาศว่าจะยืนเคียงข้างคุณในทุกวิกฤต',
      npcRole: 'friend',
      npcAff: 12
    },
    c2: {
      id: 'c_enforce_strict_contract',
      text: 'ยืนกรานแบ่งผลประโยชน์ตามตัวเลขสัญญาอย่างเคร่งครัด',
      stat: 'int',
      diff: 25,
      short: 'ได้รับเงินเต็มเม็ดเต็มหน่วยตามสิทธิ์',
      long: 'ความสัมพันธ์เป็นทางการขึ้น',
      winStats: { money: 160, int: 2, mood: -1 },
      winText: 'คุณได้รับผลตอบแทนครบทุกเหรียญตามสัญญา แม้บรรยากาศระหว่างเพื่อนจะดูห่างเหินลงเล็กน้อย',
      npcRole: 'friend',
      npcAff: -5
    }
  },
  {
    id: 'p7_com_054_neighborhood_fire_emergency',
    title: 'เหตุเพลิงไหม้โกดังข้างเคียงในยามวิกาล',
    category: 'random_life',
    minAge: 24,
    maxAge: 55,
    intensity: 3,
    desc: 'กลางดึกคืนหนึ่งใน {cityName} เปลวเพลิงลุกไหม้จากโกดังเก็บสินค้าใกล้ละแวกที่พักของ {playerName} ท่ามกลางเสียงร้องขอความช่วยเหลือ',
    c1: {
      id: 'c_join_bucket_brigade_rescue',
      text: 'คว้าถังน้ำและผ้าชุบน้ำเข้าช่วยสกัดเพลิงและพาคนชราออกจากพื้นที่',
      stat: 'vit',
      diff: 34,
      short: 'เสี่ยงสำลักควันแต่ช่วยชีวิตเพื่อนบ้านและหยุดไฟลามได้',
      long: 'ได้รับการยกย่องเป็นพลเมืองดีเด่นของเขต',
      winStats: { fame: 8, vit: 3, str: 2, hp: -5, mood: 6 },
      winFlags: ['p7_fire_rescue_citizen_medal'],
      winText: 'ความกล้าหาญของคุณช่วยสกัดเพลิงไม่ให้ลามมาถึงบ้านเรือนและช่วยผู้สูงอายุออกมาได้อย่างปลอดภัย!',
      failStats: { hp: -14, stress: 8, fame: 3 },
      failText: 'คุณสำลักควันไฟจนต้องถอยออกมาพักฟื้น โชคดีที่หน่วยดับเพลิงของเมืองมาสมทบได้ทันเวลา'
    },
    c2: {
      id: 'c_protect_own_home_and_alert',
      text: 'รีบตีระฆังแจ้งเหตุและรดน้ำแนวรั้วบ้านตนเองป้องกันลูกไฟลาม',
      short: 'บ้านและทรัพย์สินปลอดภัยไร้ความเสียหาย',
      long: 'ทำหน้าที่แจ้งเหตุอย่างมีสติ',
      winStats: { int: 2, sense: 2, fame: 2, mood: 2 },
      winText: 'เสียงระฆังแจ้งเหตุของคุณปลุกคนทั้งตรอกให้อพยพทันเวลาและบ้านของคุณปลอดภัยร้อยเปอร์เซ็นต์'
    }
  },
  {
    id: 'p7_com_055_mentoring_troubled_apprentice',
    title: 'ลูกศิษย์รุ่นน้องที่เกือบหลงผิด',
    category: 'career',
    minAge: 30,
    maxAge: 55,
    intensity: 2,
    desc: 'เด็กรุ่นใหม่ในสายงาน {careerName} ของ {playerName} กำลังท้อแท้จากปัญหาครอบครัวและคิดจะทิ้งอนาคตของตนเอง',
    c1: {
      id: 'c_coach_and_sponsor_youth',
      text: 'สละเวลาติวเข้มหลังเลิกงานและมอบทุนช่วยเหลือเบื้องต้น (-40 🪙)',
      stat: 'fame',
      diff: 24,
      short: 'จ่าย 40 🪙 เพื่อสร้างผู้ช่วยฝีมือดีที่จงรักภักดี',
      long: 'มีลูกศิษย์คอยสนับสนุนงานในระยะยาว',
      winStats: { money: -40, fame: 6, int: 2, mood: 7 },
      winFlags: ['p7_loyal_apprentice_protege'],
      winText: 'คำชี้แนะและน้ำใจของคุณฉุดดึงเด็กรุ่นใหม่ขึ้นมาจากหล่มจนเขากลายเป็นผู้ช่วยที่ขยันและภักดีที่สุดของคุณ!'
    },
    c2: {
      id: 'c_give_strict_discipline_warning',
      text: 'ตักเตือนด้วยกฎระเบียบอย่างเข้มงวดเพื่อให้เขารู้จักยืนด้วยลำแข้งตนเอง',
      short: 'รักษามาตรฐานงานโดยไม่เสียเงินส่วนตัว',
      long: 'สร้างภาพลักษณ์หัวหน้าที่เด็ดขาด',
      winStats: { fame: 2, int: 2, stress: -1 },
      winText: 'คำเตือนที่ตรงไปตรงมาทำให้เด็กรุ่นน้องฮึดสู้และกลับมารักษาวินัยในการทำงานอีกครั้ง'
    }
  },
  {
    id: 'p7_com_056_aging_parents_golden_anniversary',
    title: 'งานฉลองครบรอบวัยผู้ใหญ่ของบุพการี',
    category: 'relationship',
    minAge: 28,
    maxAge: 50,
    intensity: 2,
    req: { requiresAliveNpcRole: 'parent' },
    desc: 'บิดามารดาของ {playerName} ก้าวเข้าสู่วัยชรา จึงเป็นโอกาสสำคัญที่จะจัดงานรวมญาติเพื่อแสดงความกตัญญูใน {cityName}',
    c1: {
      id: 'c_host_warm_family_banquet',
      text: 'จัดงานเลี้ยงต้อนรับญาติมิตรและมอบของขวัญบำรุงสุขภาพให้ท่าน (-90 🪙)',
      short: 'ใช้เงิน 90 🪙 สร้างความสุขสูงสุดให้บิดามารดา',
      long: 'ตระกูลอบอุ่นและได้รับคำอวยพรอันประเสริฐ',
      winStats: { money: -90, mood: 10, fame: 4, stress: -8 },
      winFlags: ['p7_honored_aging_parents'],
      winText: 'รอยยิ้มแห่งความภาคภูมิใจของบุพการีท่ามกลางญาติมิตรเติมเต็มพลังใจให้คุณอย่างเปี่ยมล้น',
      npcRole: 'parent',
      npcAff: 15
    },
    c2: {
      id: 'c_cook_personal_home_meal',
      text: 'ลงมือทำอาหารมื้อพิเศษด้วยตัวเองและใช้เวลาพูดคุยกับท่านทั้งวัน (-20 🪙)',
      short: 'ประหยัดงบและได้ความใกล้ชิดอย่างแท้จริง',
      long: 'ความทรงจำครอบครัวแสนอบอุ่น',
      winStats: { money: -20, mood: 8, vit: 1, stress: -6 },
      winText: 'มื้ออาหารฝีมือคุณและบทสนทนาย้อนวันวานทำให้บิดามารดามีความสุขอย่างยิ่ง',
      npcRole: 'parent',
      npcAff: 10
    }
  },
  {
    id: 'p7_com_057_market_inflation_shock',
    title: 'วิกฤตค่าครองชีพและราคาสินค้าพุ่งสูง',
    category: 'random_life',
    minAge: 24,
    maxAge: 60,
    intensity: 2,
    desc: 'ความผันผวนของเศรษฐกิจใน {cityName} ทำให้ราคาอาหารและเชื้อเพลิงพุ่งสูงขึ้นเกือบเท่าตัวในเดือนนี้',
    c1: {
      id: 'c_bulk_stock_and_trade_surplus',
      text: 'ใช้สายตาอ่านตลาด ซื้อเสบียงล็อตใหญ่จากแหล่งผลิตโดยตรงและแบ่งขายเพื่อนบ้าน',
      stat: 'int',
      diff: 32,
      short: 'พลิกวิกฤตเงินเฟ้อเป็นกำไรและช่วยชุมชนได้ของถูกลง',
      long: 'เชี่ยวชาญการบริหารทรัพยากรยามวิกฤต',
      winStats: { money: 130, int: 3, fame: 3, mood: 4 },
      winText: 'การตัดพ่อค้าคนกลางช่วยให้ครัวเรือนของคุณประหยัดรายจ่ายแถมยังได้กำไรส่วนต่างจากการแบ่งปันให้เพื่อนบ้าน!',
      failStats: { money: -50, stress: 5 },
      failText: 'ค่าขนส่งแพงกว่าที่ประเมินไว้ ทำให้คุณต้องควักเนื้อจ่ายค่าเสบียงเพิ่มเล็กน้อย'
    },
    c2: {
      id: 'c_tighten_belt_frugal_month',
      text: 'รัดเข็มขัดลดรายจ่ายฟุ่มเฟือยและเน้นพึ่งพาตนเองตลอดเดือน',
      short: 'ประคองงบประมาณผ่านพ้นช่วงของแพง',
      long: 'ฝึกความสมถะและอดทน',
      winStats: { money: -15, vit: 2, stress: 2 },
      winText: 'การปรับวิถีชีวิตอย่างประหยัดช่วยให้สถานะการเงินของคุณไม่สั่นคลอนจากวิกฤตราคาสินค้า'
    }
  },
  {
    id: 'p7_com_058_professional_guild_board_seat',
    title: 'การรับเชิญเป็นกรรมการสมาคมวิชาชีพประจำเมือง',
    category: 'career',
    minAge: 33,
    maxAge: 58,
    intensity: 3,
    unique: true,
    req: { minStats: { fame: 30, int: 32 } },
    desc: 'ด้วยประสบการณ์ในสายงาน {careerName} สมาคมวิชาชีพแห่ง {cityName} จึงเสนอชื่อ {playerName} เข้าดำรงตำแหน่งกรรมการกำหนดมาตรฐานวิชาชีพ',
    c1: {
      id: 'c_accept_board_leadership',
      text: 'ตอบรับตำแหน่งและผลักดันการยกระดับมาตรฐานค่าตอบแทนในสายอาชีพ',
      stat: 'fame',
      diff: 34,
      short: 'ก้าวขึ้นเป็นผู้มีอิทธิพลในวงการพร้อมเบี้ยประชุม',
      long: 'สร้างบารมีระดับผู้นำวิชาชีพ',
      winStats: { fame: 9, money: 190, int: 3, stress: 4 },
      winFlags: ['p7_professional_board_director'],
      winText: 'ข้อเสนอของคุณได้รับการรับรองจากที่ประชุม จนชื่อของ {playerName} กลายเป็นเสาหลักของวงการ!',
      failStats: { fame: 3, money: 60, stress: 7 },
      failText: 'การเมืองภายในสมาคมทำให้ข้อเสนอบางส่วนถูกชะลอไว้ แต่คุณก็ยังได้รับเบี้ยประชุมและตำแหน่งกรรมการ'
    },
    c2: {
      id: 'c_serve_as_honorary_consultant',
      text: 'ขอรับเพียงตำแหน่งที่ปรึกษากิตติมศักดิ์เพื่อรักษาเวลาส่วนตัว',
      short: 'ได้เกียรติยศโดยไม่ต้องแบกภาระงานบริหาร',
      long: 'รักษาสมดุลชีวิตและสุขภาพ',
      winStats: { fame: 5, money: 80, mood: 4, stress: -3 },
      winText: 'คุณได้รับเกียรติในฐานะที่ปรึกษาอาวุโสโดยยังมีเวลาดูแลครอบครัวและงานหลักอย่างเต็มที่'
    }
  },
  {
    id: 'p7_com_059_midlife_passion_project',
    title: 'การรื้อฟื้นความฝันวัยเยาว์ในวัยผู้ใหญ่',
    category: 'random_life',
    minAge: 35,
    maxAge: 55,
    intensity: 2,
    desc: 'ท่ามกลางกิจวัตรอันคุ้นเคยใน {cityName} {playerName} ค้นพบสมุดบันทึกความฝันสมัยวัยรุ่นและเกิดแรงบันดาลใจอยากสร้างผลงานของตนเองสักชิ้น',
    c1: {
      id: 'c_launch_passion_creation',
      text: 'แบ่งเวลาทุกค่ำคืนลงมือสร้างสรรค์ผลงานตามความฝันวัยเยาว์ให้เป็นจริง',
      stat: 'sense',
      diff: 28,
      short: 'เติมเต็มความหมายของชีวิตและลุ้นรายได้เสริม',
      long: 'ขจัดภาวะหมดไฟในวัยกลางคน',
      winStats: { mood: 10, stress: -10, sense: 3, money: 95, fame: 3 },
      winFlags: ['p7_fulfilled_midlife_passion'],
      winText: 'ผลงานที่กลั่นจากประสบการณ์ครึ่งชีวิตของคุณไม่เพียงเติมเต็มหัวใจ แต่ยังได้รับการตอบรับอย่างงดงามจากผู้คน!'
    },
    c2: {
      id: 'c_share_dream_with_next_gen',
      text: 'นำแนวคิดและบันทึกนั้นไปถ่ายทอดให้คนรุ่นหลังช่วยสานต่อ',
      short: 'สร้างแรงบันดาลใจให้เยาวชน',
      long: 'ส่งต่ออุดมการณ์อย่างอบอุ่น',
      winStats: { mood: 6, fame: 4, int: 2, stress: -5 },
      winText: 'การเห็นคนรุ่นใหม่ตื่นเต้นกับแนวคิดของคุณทำให้ไฟในการใช้ชีวิตกลับมาสว่างไสวอีกครั้ง'
    }
  },
  {
    id: 'p7_com_060_family_heirloom_auction_temptation',
    title: 'นักสะสมขอซื้อของที่ระลึกประจำตระกูลในราคาสูง',
    category: 'random_life',
    minAge: 30,
    maxAge: 60,
    intensity: 2,
    desc: 'นักสะสมวัตถุโบราณใน {cityName} เสนอเงินก้อนโตเพื่อขอซื้อเครื่องประดับเก่าแก่ที่ตกทอดมาในครอบครัวของ {playerName}',
    c1: {
      id: 'c_refuse_and_preserve_heritage',
      text: 'ปฏิเสธคำขอซื้อและนำของชิ้นนั้นไปบูรณะเก็บรักษาเป็นมรดกตระกูล (-30 🪙)',
      short: 'จ่ายค่าบูรณะ 30 🪙 เพื่อรักษาเกียรติยศและมรดกครอบครัว',
      long: 'เพิ่มคุณค่าทางจิตใจและชื่อเสียงวงศ์ตระกูล',
      winStats: { money: -30, fame: 5, mood: 7, luck: 3 },
      winFlags: ['p7_preserved_ancestral_heirloom'],
      winText: 'การตัดสินใจรักษามรดกบรรพบุรุษสร้างความภาคภูมิใจให้สมาชิกในครอบครัวทุกคน'
    },
    c2: {
      id: 'c_sell_for_liquid_capital',
      text: 'ตกลงขายในราคาสูงสุดเพื่อนำเงินสดมาหมุนเวียนสร้างอนาคตปัจจุบัน',
      short: 'ได้รับเงินสดก้อนโต 280 🪙 ทันที',
      long: 'แลกของเก่ากับสภาพคล่องทางการเงิน',
      winStats: { money: 280, mood: -2, int: 1 },
      winText: 'คุณได้รับเงินทุนก้อนใหญ่มาเสริมสภาพคล่อง แม้จะแอบเสียดายความทรงจำที่ผูกพันกับของชิ้นนั้นอยู่บ้าง'
    }
  },

  // ==========================================
  // SECTION 17: FAILURE & RECOVERY STORYLINES — 12 EVENTS
  // ==========================================
  {
    id: 'p7_com_061_recovery_from_permanent_injury_pivot',
    title: 'เส้นทางใหม่ของผู้แบกรับบาดแผลเรื้อรัง',
    category: 'career',
    minAge: 18,
    maxAge: 65,
    intensity: 3,
    desc: 'ความท้าทายทางร่างกายใน {cityName} ทำให้ {playerName} ตระหนักว่าการพึ่งพาแต่แรงกายอย่างเดียวอาจไม่ใช่คำตอบเดียวของชีวิตอีกต่อไป',
    c1: {
      id: 'c_retrain_as_tactical_instructor',
      text: 'เปลี่ยนจุดอ่อนเป็นจุดแข็ง ฝึกฝนการเป็นครูฝึกและนักวางแผนกลยุทธ์',
      stat: 'int',
      diff: 26,
      short: 'พลิกประสบการณ์ภาคสนามสู่สายงานที่ปรึกษาและครูฝึก',
      long: 'สร้างรายได้มั่นคงโดยไม่ต้องเสี่ยงใช้ร่างกายหนัก',
      winStats: { int: 5, sense: 3, fame: 5, money: 140, mood: 6, stress: -6 },
      winFlags: ['p7_injury_recovery_instructor_path'],
      winText: 'ประสบการณ์จริงของคุณมีค่ามหาศาล! ผู้คนต่างยอมรับในวิสัยทัศน์การวางแผนของคุณและพร้อมจ่ายค่าปรึกษางามๆ'
    },
    c2: {
      id: 'c_develop_assistive_technique',
      text: 'คิดค้นเทคนิคการใช้อุปกรณ์เสริมและจังหวะรัดกุมเพื่อชดเชยขีดจำกัดร่างกาย',
      stat: 'sense',
      diff: 24,
      short: 'ฟื้นฟูความมั่นใจและความคล่องตัวเชิงเทคนิค',
      long: 'ก้าวข้ามข้อจำกัดทางกายภาพ',
      winStats: { sense: 4, agi: 3, vit: 2, mood: 5 },
      winFlags: ['p7_injury_adaptive_mastery'],
      winText: 'คุณค้นพบจังหวะการเคลื่อนไหวรูปแบบใหม่ที่ใช้พลังงานน้อยลงแต่แม่นยำกว่าเดิมหลายเท่า!'
    }
  },
  {
    id: 'p7_com_062_recovery_after_business_loss',
    title: 'การลุกขึ้นตั้งหลักใหม่หลังวิกฤตขาดทุน',
    category: 'career',
    minAge: 22,
    maxAge: 60,
    intensity: 3,
    req: { maxStats: { money: 120 } },
    desc: 'ภาวะการเงินที่ตึงตัวใน {cityName} บีบให้ {playerName} ต้องทบทวนแผนการหารายได้และกอบกู้สถานะทางการเงินกลับมา',
    c1: {
      id: 'c_negotiate_debt_and_restart_lean',
      text: 'เจรจาปรับโครงสร้างภาระการเงินและเปิดรับงานเฉพาะทางต้นทุนต่ำ',
      stat: 'int',
      diff: 28,
      short: 'ปลดล็อกสภาพคล่องและรับเงินทุนตั้งตัว 180 🪙',
      long: 'ฟื้นฟูเครดิตทางการเงินอย่างยั่งยืน',
      winStats: { money: 180, int: 4, mood: 6, stress: -8 },
      winFlags: ['p7_financial_comeback_achieved'],
      winText: 'แผนฟื้นฟูที่ตรงไปตรงมาของคุณทำให้คู่ค้าเชื่อมั่นและป้อนงานด่วนให้คุณตั้งหลักกลับมาได้สำเร็จ!',
      failStats: { money: 70, int: 2, stress: 3 },
      failText: 'แม้การฟื้นตัวจะค่อยเป็นค่อยไป แต่คุณก็เริ่มมีกระแสเงินสดเป็นบวกอีกครั้ง'
    },
    c2: {
      id: 'c_work_double_shift_rebuild_savings',
      text: 'ยอมลดทิฐิรับงานหนักสองกะเพื่อสะสมเงินต้นขึ้นมาใหม่ด้วยสองมือ',
      stat: 'vit',
      diff: 22,
      short: 'ได้เงินก้อน 140 🪙 แน่นอนแลกกับความเหนื่อย',
      long: 'พิสูจน์ความอดทนไม่ยอมแพ้ต่อโชคชะตา',
      winStats: { money: 140, vit: 3, str: 2, fame: 2 },
      winText: 'หยาดเหงื่อและความไม่ย่อท้อทำให้กระเป๋าเงินของคุณกลับมามีทุนสำรองที่มั่นคงอีกครั้ง'
    }
  },
  {
    id: 'p7_com_063_recovery_from_career_setback',
    title: 'โอกาสพิสูจน์ตัวเองหลังความผิดหวังในสายงาน',
    category: 'career',
    minAge: 20,
    maxAge: 55,
    intensity: 3,
    desc: 'หลังจากเคยพลาดโอกาสสำคัญในสายงาน {careerName} วันนี้มีภารกิจยากที่ไม่มีใครใน {cityName} กล้ารับเผือกร้อนชิ้นนี้',
    c1: {
      id: 'c_volunteer_turnaround_task',
      text: 'อาสารับภารกิจเผือกร้อนชิ้นนี้เพื่อกอบกู้ชื่อเสียงและพิสูจน์ฝีมือแท้จริง',
      stat: 'int',
      diff: 34,
      short: 'เดิมพันครั้งสำคัญเพื่อพลิกชื่อเสียงและรับโบนัส 210 🪙',
      long: 'ลบคำสบประมาทในอดีตอย่างหมดจด',
      winStats: { money: 210, fame: 9, int: 3, mood: 8, stress: -6 },
      winFlags: ['p7_career_redemption_triumph'],
      winText: 'คุณทำสิ่งที่ทุกคนคิดว่าเป็นไปไม่ได้ให้สำเร็จ! คำครหาในอดีตแปรเปลี่ยนเป็นเสียงชื่นชมทั่วทั้งองค์กร',
      failStats: { money: 50, int: 2, stress: 6 },
      failText: 'คุณประคองงานให้ผ่านพ้นวิกฤตได้บางส่วน แม้จะไม่ใช่ชัยชนะสมบูรณ์แบบแต่ก็แสดงถึงความมุ่งมั่น'
    },
    c2: {
      id: 'c_pivot_to_independent_specialist',
      text: 'ใช้บทเรียนที่ผ่านมาเปิดรับงานอิสระในสาขาที่คุณถนัดที่สุด',
      short: 'สร้างฐานลูกค้าใหม่ด้วยความเชี่ยวชาญเฉพาะทาง',
      long: 'ไม่ต้องพึ่งพาระบบเส้นสายเดิม',
      winStats: { money: 130, sense: 3, int: 2, mood: 5 },
      winText: 'การก้าวออกมาเน้นงานเฉพาะทางช่วยให้คุณค้นพบกลุ่มลูกค้าที่เห็นคุณค่าในฝีมือของคุณอย่างแท้จริง'
    }
  },
  {
    id: 'p7_com_064_recovery_broken_friendship_bridge',
    title: 'โอกาสประสานรอยร้าวกับคนคุ้นเคย',
    category: 'relationship',
    minAge: 20,
    maxAge: 65,
    intensity: 2,
    req: { requiresAliveNpcRole: 'friend' },
    desc: 'คุณบังเอิญพบ {npcName} ที่ร้านน้ำชาเก่าแก่ใน {cityName} หลังจากเคยมีความเข้าใจผิดและห่างเหินกันไปพักใหญ่',
    c1: {
      id: 'c_initiate_sincere_apology',
      text: 'เดินเข้าไปทักทายก่อนและเปิดใจเคลียร์ความเข้าใจผิดอย่างจริงใจ',
      stat: 'fame',
      diff: 24,
      short: 'ปลดล็อกความค้างคาใจและฟื้นฟูมิตรภาพ',
      long: 'ได้สหายเก่ากลับคืนมา',
      winStats: { mood: 8, stress: -8, fame: 3 },
      winFlags: ['p7_reconciled_old_friend'],
      winText: 'คำพูดที่จริงใจทลายกำแพงทิฐิลงได้ในพริบตา คุณทั้งสองนั่งคุยกันยาวราวกับวันวานไม่เคยจางหาย',
      npcRole: 'friend',
      npcAff: 15
    },
    c2: {
      id: 'c_send_tea_gesture_respect',
      text: 'สั่งน้ำชากาโปรดส่งไปให้ที่โต๊ะของเขาพร้อมรอยยิ้มทักทายอย่างสุภาพ',
      short: 'รักษาระยะห่างที่สุภาพและลดความตึงเครียด',
      long: 'เปลี่ยนความขุ่นข้องเป็นความปรารถนาดี',
      winStats: { mood: 4, stress: -4, int: 1 },
      winText: '{npcName} ยกถ้วยชาขึ้นพยักหน้าขอบคุณคุณด้วยแววตาที่ผ่อนคลายลงอย่างเห็นได้ชัด',
      npcRole: 'friend',
      npcAff: 8
    }
  },
  {
    id: 'p7_com_065_recovery_exam_failure_second_wind',
    title: 'การฮึดสู้ใหม่หลังการทดสอบที่ไม่เป็นดังหวัง',
    category: 'training',
    minAge: 15,
    maxAge: 45,
    intensity: 2,
    desc: 'ความผิดพลาดจากการประเมินครั้งก่อนทำให้ {playerName} มองเห็นจุดอ่อนที่แท้จริงในพื้นฐานของตนเอง',
    c1: {
      id: 'c_analyze_weakness_drill',
      text: 'รื้อฟื้นพื้นฐานใหม่ตั้งแต่ต้นและฝึกเจาะจงเฉพาะจุดที่เคยพลาด',
      stat: 'int',
      diff: 24,
      short: 'เปลี่ยนความล้มเหลวเป็นความเข้าใจเชิงลึก',
      long: 'ค่าสถานะพื้นฐานก้าวกระโดดอย่างมั่นคง',
      winStats: { int: 4, sense: 3, vit: 2, mood: 5, stress: -4 },
      winFlags: ['p7_learned_from_failure'],
      winText: 'เมื่อไม่หลอกตัวเอง คุณจึงแก้ไขจุดบอดได้อย่างตรงจุดจนฝีมือรุดหน้ากว่าตอนที่ไม่เคยล้มเหลวเสียอีก!'
    },
    c2: {
      id: 'c_seek_veteran_feedback',
      text: 'นำบันทึกความผิดพลาดไปขอคำชี้แนะจากผู้เชี่ยวชาญใน {cityName}',
      short: 'ได้มุมมองจากผู้มีประสบการณ์ตรง',
      long: 'ย่นเวลาการลองผิดลองถูก',
      winStats: { int: 3, fame: 2, mood: 4 },
      winText: 'ผู้เชี่ยวชาญชี้จุดแก้ไขเพียงไม่กี่ประโยคแต่ช่วยให้คุณกระจ่างแจ้งในสิ่งที่ติดขัดมานาน'
    }
  },
  {
    id: 'p7_com_066_recovery_reputation_scandal_defense',
    title: 'การกอบกู้ชื่อเสียงจากข่าวลือที่ไม่เป็นธรรม',
    category: 'random_life',
    minAge: 21,
    maxAge: 60,
    intensity: 3,
    desc: 'มีข่าวลือคลาดเคลื่อนเกี่ยวกับการทำงานของ {playerName} แพร่สะพัดใน {cityName} จนเริ่มกระทบต่อความเชื่อมั่นของคนรอบข้าง',
    c1: {
      id: 'c_public_demonstration_of_integrity',
      text: 'เปิดเผยผลงานและบัญชีอย่างโปร่งใสต่อหน้าสมาคมเมืองเพื่อสยบข่าวลือ',
      stat: 'fame',
      diff: 30,
      short: 'พลิกข่าวลือให้กลายเป็นกระแสชื่นชมในความโปร่งใส',
      long: 'ชื่อเสียงแข็งแกร่งกว่าเดิม',
      winStats: { fame: 8, int: 2, mood: 6, stress: -5 },
      winFlags: ['p7_triumphed_over_rumors'],
      winText: 'ความจริงที่โปร่งใสทำให้ผู้ปล่อยข่าวลือหน้าหงาย และผู้คนในเมืองยิ่งให้ความเชื่อถือคุณมากขึ้นทวีคูณ!',
      failStats: { fame: -2, stress: 5 },
      failText: 'แม้คนส่วนใหญ่จะเข้าใจความจริง แต่ก็ต้องใช้เวลาอีกสักพักกว่าข่าวลือจะซาลง'
    },
    c2: {
      id: 'c_let_actions_speak_quietly',
      text: 'ไม่เสียเวลาต่อปากต่อคำแต่ตั้งหน้าตั้งตาสร้างผลงานคุณภาพต่อไป',
      short: 'รักษาสมาธิและสุขภาพจิต',
      long: 'กาลเวลาพิสูจน์ความจริง',
      winStats: { vit: 2, int: 2, fame: 2, stress: -3 },
      winText: 'ความนิ่งและผลงานที่สม่ำเสมอของคุณทำให้ข่าวลือไร้สาระจางหายไปเองตามกาลเวลา'
    }
  },
  {
    id: 'p7_com_067_recovery_burnout_sanctuary_retreat',
    title: 'การเยียวยาภาวะหมดไฟที่หุบเขาน้ำพุร้อน',
    category: 'random_life',
    minAge: 24,
    maxAge: 65,
    intensity: 2,
    req: { minStats: { stress: 40 } },
    desc: 'ความเครียดที่สะสมต่อเนื่องทำให้ {playerName} รู้สึกอ่อนล้าทั้งกายและใจ จึงได้รับคำแนะนำให้เดินทางไปพักฟื้นที่บ่อน้ำพุร้อนธรรมชาติชานเมือง {cityName}',
    c1: {
      id: 'c_week_long_hot_spring_retreat',
      text: 'หยุดพักงานชั่วคราวและแช่น้ำแร่ฟื้นฟูร่างกายเต็มรูปแบบ (-55 🪙)',
      short: 'จ่าย 55 🪙 เพื่อล้างความเครียดสะสมและฟื้นฟู HP',
      long: 'กลับมาพร้อมพลังชีวิตเต็มเปี่ยม',
      winStats: { money: -55, hp: 20, mood: 12, stress: -22, vit: 2 },
      winFlags: ['p7_recovered_from_burnout'],
      winText: 'ไอน้ำแร่อุ่นๆ และสายลมภูเขาช่วยชะล้างความตึงเครียดออกไปจนร่างกายและจิตใจของคุณเบาหวิว!'
    },
    c2: {
      id: 'c_meditate_at_local_park',
      text: 'ฝึกสมาธิและเดินรับลมยามเช้าในสวนสาธารณะใกล้บ้านโดยไม่เสียค่าใช้จ่าย',
      short: 'ลดความเครียดและฝึกการกำหนดลมหายใจ',
      long: 'จิตใจสงบขึ้น',
      winStats: { hp: 8, mood: 6, stress: -12, sense: 1 },
      winText: 'การวางภาระลงชั่วคราวและอยู่กับธรรมชาติใกล้ตัวช่วยให้จิตใจของคุณกลับมาตั้งหลักได้อีกครั้ง'
    }
  },
  {
    id: 'p7_com_068_recovery_second_career_reinvention',
    title: 'การเริ่มต้นสายอาชีพที่สองในวัยผู้ใหญ่',
    category: 'career',
    minAge: 32,
    maxAge: 58,
    intensity: 3,
    desc: 'การเปลี่ยนแปลงของยุคสมัยใน {cityName} เปิดโอกาสให้ {playerName} นำทักษะที่สั่งสมมาตลอดชีวิตไปต่อยอดในบทบาทใหม่',
    c1: {
      id: 'c_blend_old_and_new_expertise',
      text: 'ผสานประสบการณ์เดิมเข้ากับศาสตร์ยุคใหม่เพื่อสร้างจุดขายที่ไม่เหมือนใคร',
      stat: 'int',
      diff: 30,
      short: 'สร้างรายได้ก้อนใหม่ 190 🪙 และยกระดับความเชี่ยวชาญ',
      long: 'ประสบความสำเร็จในการปรับตัวข้ามยุคสมัย',
      winStats: { money: 190, int: 4, fame: 5, mood: 7 },
      winFlags: ['p7_reinvented_second_career'],
      winText: 'ความเก๋าประสบการณ์ที่ผสานเข้ากับความรู้ใหม่ทำให้คุณกลายเป็นผู้เชี่ยวชาญที่ตลาดต้องการตัวที่สุด!'
    },
    c2: {
      id: 'c_teach_fundamentals_to_newcomers',
      text: 'เปิดคอร์สถ่ายทอดพื้นฐานวิชาชีพเดิมให้คนรุ่นใหม่',
      short: 'ได้รายได้เสริมมั่นคงและเกียรติยศครูผู้สอน',
      long: 'สร้างลูกศิษย์ในวงการ',
      winStats: { money: 110, fame: 4, mood: 5, stress: -3 },
      winText: 'ผู้เรียนจำนวนมากสมัครเข้าเรียนกับคุณเพราะเชื่อมั่นในประสบการณ์จริงที่คุณสั่งสมมา'
    }
  },

  // ==========================================
  // SECTION 18: RARE COMMON LIFE EVENTS — 7 EVENTS
  // ==========================================
  {
    id: 'p7_com_069_rare_hidden_family_chronicle',
    title: '[เหตุการณ์หายาก] บันทึกลับใต้พื้นไม้ของบรรพบุรุษ',
    category: 'milestone',
    minAge: 18,
    maxAge: 65,
    intensity: 4,
    rare: true,
    unique: true,
    desc: 'ระหว่างจัดเก็บห้องใต้หลังคา {playerName} พบหีบเหล็กโบราณที่ซ่อนบันทึกต้นตระกูลและพันธบัตรทองคำยุคก่อตั้งเมือง {cityName}!',
    c1: {
      id: 'c_redeem_bond_and_study_lineage',
      text: 'ศึกษารากเหง้าความลับของตระกูลและนำพันธบัตรโบราณไปขึ้นเงินกับคลังเมือง',
      stat: 'int',
      diff: 25,
      short: 'รับทรัพย์สมบัติบรรพบุรุษ 380 🪙 และค้นพบประวัติศาสตร์ตระกูล',
      long: 'ปลดล็อกเกียรติยศสายเลือดโบราณ',
      winStats: { money: 380, int: 5, fame: 7, luck: 4, mood: 10 },
      winFlags: ['p7_rare_ancestral_chronicle_found', 'secret_family_lineage_known'],
      winText: 'บันทึกโบราณเผยว่าบรรพบุรุษของคุณเคยเป็นผู้ร่วมวางรากฐานเมือง และพันธบัตรทองคำยังมีมูลค่าสูงลิ่วในปัจจุบัน!'
    },
    c2: {
      id: 'c_donate_chronicle_to_city_museum',
      text: 'มอบบันทึกประวัติศาสตร์ให้หอจดหมายเหตุเมืองและรับเกียรติยศตระกูลผู้ก่อตั้ง',
      short: 'ได้รับชื่อเสียงสูงสุดในสังคมและเงินสมนาคุณ 220 🪙',
      long: 'ชื่อตระกูลถูกจารึกในหอประวัติศาสตร์เมือง',
      winStats: { fame: 14, money: 220, mood: 9 },
      winFlags: ['p7_rare_ancestral_chronicle_found'],
      winText: 'สภาเมืองจัดพิธีรับมอบบันทึกประวัติศาสตร์อย่างสมเกียรติและจารึกชื่อตระกูลของคุณไว้ในหอเกียรติยศ!'
    }
  },
  {
    id: 'p7_com_070_rare_wandering_grandmaster_encounter',
    title: '[เหตุการณ์หายาก] การพบพานปรมาจารย์พเนจรในโรงเตี๊ยม',
    category: 'training',
    minAge: 16,
    maxAge: 50,
    intensity: 4,
    rare: true,
    unique: true,
    desc: 'ชายชราแต่งกายมอซอที่นั่งดื่มชาอยู่โต๊ะข้างๆ ใน {cityName} สังเกตเห็นท่วงท่าของ {playerName} และเอ่ยทักถึงจุดติดขัดในวิชาของคุณได้อย่างแม่นยำราวตาเห็น!',
    c1: {
      id: 'c_pay_respect_and_request_pointer',
      text: 'รินน้ำชาคารวะด้วยความนอบน้อมและขอรับคำชี้แนะเคล็ดวิชาขั้นสูง',
      stat: 'sense',
      diff: 30,
      short: 'โอกาสครั้งเดียวในชีวิตที่จะได้รับการชี้แนะจากปรมาจารย์เร้นกาย',
      long: 'ทะลวงคอขวดความสามารถทุกด้าน',
      winStats: { str: 5, agi: 5, int: 5, sense: 6, mood: 8 },
      winFlags: ['p7_rare_grandmaster_pointer'],
      winText: 'ปรมาจารย์พเนจรหัวเราะชอบใจและใช้นิ้วแตะชี้จุดโคจรพลังและจังหวะร่างกายให้คุณเพียงสามประโยค แต่กลับปลดล็อกคอขวดที่คุณติดขัดมานานนับปี!'
    },
    c2: {
      id: 'c_discuss_world_philosophy',
      text: 'สนทนาแลกเปลี่ยนปรัชญาชีวิตและเลี้ยงอาหารมื้อค่ำแก่ท่าน (-30 🪙)',
      short: 'ได้รับปัญญาอันลึกซึ้งและเครื่องรางนำโชคโบราณ',
      long: 'โชคชะตาและสติปัญญาเพิ่มพูน',
      winStats: { money: -30, int: 7, luck: 6, mood: 9, stress: -10 },
      winFlags: ['p7_rare_grandmaster_blessing'],
      winText: 'ก่อนจากไปในสายหมอก ชายชรามอบเหรียญหยกโบราณให้คุณไว้เป็นเครื่องเตือนใจและคุ้มครองโชคชะตา'
    }
  },
  {
    id: 'p7_com_071_rare_miracle_life_saving_heroism',
    title: '[เหตุการณ์หายาก] นาทีชีวิตช่วยขบวนรถม้าของบุคคลสำคัญ',
    category: 'random_life',
    minAge: 18,
    maxAge: 55,
    intensity: 4,
    rare: true,
    unique: true,
    desc: 'รถขนส่งของคณะผู้แทนระดับสูงเสียหลักพุ่งลงทางลาดกลางเมือง {cityName} และกำลังจะชนเข้ากับกลุ่มแม่ค้าและเด็กๆ!',
    c1: {
      id: 'c_leap_and_halt_runaway_carriage',
      text: 'พุ่งเข้าดึงบังเหียนและใช้กำลังทั้งหมดเบี่ยงวิถีรถให้หยุดลง',
      stat: 'str',
      diff: 38,
      short: 'เสี่ยงอันตรายสูงแต่สร้างวีรกรรมระดับตำนานของเมือง',
      long: 'ได้รับรางวัลเกียรติยศสูงสุดและสายสัมพันธ์ระดับผู้นำ',
      winStats: { fame: 15, money: 350, str: 4, vit: 3, mood: 10 },
      winFlags: ['p7_rare_city_savior_medal'],
      winText: 'คุณหยุดรถไว้ได้ห่างจากกลุ่มเด็กเพียงไม่กี่ก้าว! เสียงโห่ร้องสรรเสริญดังกึกก้องและคณะผู้แทนมอบรางวัลเกียรติยศสูงสุดแก่คุณ!',
      failStats: { hp: -16, fame: 8, money: 150 },
      failText: 'คุณได้รับบาดเจ็บถลอกจากการกระแทกแต่ก็ช่วยเบี่ยงวิถีรถจนไม่มีใครเสียชีวิต และได้รับเงินเยียวยาพร้อมคำขอบคุณ'
    },
    c2: {
      id: 'c_pull_bystanders_out_of_path',
      text: 'ใช้ความว่องไวพุ่งเข้าคว้าตัวเด็กๆ และแม่ค้าหลบออกจากเส้นทางปะทะ',
      stat: 'agi',
      diff: 28,
      short: 'ช่วยชีวิตผู้บริสุทธิ์ได้อย่างปลอดภัยแน่นอน',
      long: 'ได้รับการยกย่องในความว่องไวและมีสติ',
      winStats: { agi: 4, sense: 4, fame: 10, money: 200, mood: 8 },
      winFlags: ['p7_rare_city_savior_medal'],
      winText: 'ความเร็วปานสายฟ้าของคุณช่วยให้ทุกคนรอดพ้นจากรัศมีการชนได้อย่างปาฏิหาริย์!'
    }
  },
  {
    id: 'p7_com_072_rare_angel_investor_windfall',
    title: '[เหตุการณ์หายาก] มหาเศรษฐีต่างแดนขอซื้อสิทธิบัตรแนวคิด',
    category: 'career',
    minAge: 22,
    maxAge: 65,
    intensity: 4,
    rare: true,
    unique: true,
    req: { minStats: { int: 35 } },
    desc: 'กลุ่มทุนการค้าระดับทวีปเดินทางมาเยือน {cityName} และเกิดความสนใจในวิธีการทำงานและสิ่งประดิษฐ์คิดค้นของ {playerName} อย่างมาก',
    c1: {
      id: 'c_license_royalty_partnership',
      text: 'ทำสัญญาอนุญาตให้ใช้สิทธิ์พร้อมรับเงินก้อนและส่วนแบ่งระยะยาว',
      stat: 'int',
      diff: 30,
      short: 'รับเงินก้อนใหญ่ 450 🪙 และชื่อเสียงระดับทวีป',
      long: 'ยกระดับฐานะทางการเงินสู่ชนชั้นมั่งคั่ง',
      winStats: { money: 450, int: 4, fame: 10, luck: 3, mood: 10 },
      winFlags: ['p7_rare_continental_patent_deal'],
      winText: 'ข้อตกลงเสร็จสมบูรณ์! ผลงานของคุณถูกนำไปใช้ในหลายเมืองใหญ่และสร้างความมั่งคั่งให้คุณอย่างก้าวกระโดด'
    },
    c2: {
      id: 'c_retain_ownership_local_expansion',
      text: 'รับเฉพาะทุนสนับสนุน 280 🪙 โดยยังคงกรรมสิทธิ์หลักไว้ขยายกิจการเองในเมือง',
      short: 'รับทุน 280 🪙 และรักษาความเป็นเจ้าของ 100%',
      long: 'มั่นคงและเป็นอิสระ',
      winStats: { money: 280, fame: 7, int: 3, mood: 8 },
      winText: 'คุณได้ทั้งเงินทุนสนับสนุนและยังคงอำนาจตัดสินใจในผลงานของตนเองอย่างเต็มภาคภูมิ'
    }
  },
  {
    id: 'p7_com_073_rare_meteorite_gem_in_courtyard',
    title: '[เหตุการณ์หายาก] อุกกาบาตแร่ประกายดาวตกในสวนหลังบ้าน',
    category: 'random_life',
    minAge: 12,
    maxAge: 75,
    intensity: 3,
    rare: true,
    unique: true,
    desc: 'ในคืนที่มีฝนดาวตกเหนือฟ้า {cityName} หินเรืองแสงขนาดเท่ากำปั้นตกลงมาฝังอยู่ในสวนหลังบ้านของ {playerName}',
    c1: {
      id: 'c_extract_star_core_energy',
      text: 'นำแร่ดาวตกมาศึกษาและดูดซับคลื่นพลังงานบริสุทธิ์ที่แผ่ออกมา',
      stat: 'sense',
      diff: 25,
      short: 'เพิ่มค่าพลังแฝง โชคชะตา และประสาทสัมผัส',
      long: 'ร่างกายได้รับพรจากแร่ดารา',
      winStats: { mana: 6, sense: 5, luck: 6, vit: 3, mood: 8 },
      winFlags: ['p7_rare_starfall_gem_blessed'],
      winText: 'ละอองแสงอุ่นๆ จากแร่ดาวตกซึมเข้าสู่ร่างกาย ทำให้ประสาทสัมผัสและพลังชีวิตของคุณยกระดับขึ้นอย่างน่าอัศจรรย์!'
    },
    c2: {
      id: 'c_auction_to_royal_treasury',
      text: 'นำแร่ดาวตกไปประมูลขายให้หอสมบัติกลางของเมือง',
      short: 'รับเงินสดก้อนโต 420 🪙 ทันที',
      long: 'ร่ำรวยจากลาภลอยแห่งดวงดาว',
      winStats: { money: 420, fame: 5, luck: 3, mood: 9 },
      winText: 'นักแร่วิทยาประมูลแย่งชิงหินดาวตกของคุณจนราคาพุ่งสูงลิ่ว มอบเงินก้อนใหญ่ให้คุณในชั่วข้ามคืน!'
    }
  },
  {
    id: 'p7_com_074_rare_twin_rainbow_festival_jackpot',
    title: '[เหตุการณ์หายาก] รางวัลใหญ่สลากการกุศลประจำทศวรรษ',
    category: 'random_life',
    minAge: 18,
    maxAge: 80,
    intensity: 3,
    rare: true,
    unique: true,
    desc: 'สลากบำรุงเมือง {cityName} ที่ {playerName} ซื้อติดมือไว้ด้วยความเอื้อเฟื้อ กลับถูกรางวัลเอกประจำทศวรรษท่ามกลางสักขีพยานนับพัน!',
    c1: {
      id: 'c_claim_and_share_charity',
      text: 'รับเงินรางวัลและแบ่งส่วนหนึ่งบริจาคสร้างสถานพยาบาลชุมชน',
      short: 'รับเงินสุทธิ 360 🪙 พร้อมเกียรติคุณผู้ใจบุญแห่งปี',
      long: 'ทั้งมั่งคั่งและเป็นที่รักของชาวเมือง',
      winStats: { money: 360, fame: 10, luck: 4, mood: 12, stress: -10 },
      winFlags: ['p7_rare_festival_benefactor'],
      winText: 'ความโชคดีที่ควบคู่กับความมีน้ำใจทำให้คุณได้รับทั้งทรัพย์สินก้อนโตและเสียงชื่นชมทั่วทั้งเมือง!'
    },
    c2: {
      id: 'c_claim_full_quietly_deposit',
      text: 'ขึ้นเงินรางวัลเต็มจำนวน 500 🪙 อย่างเงียบเชียบและเก็บเข้าคลังสำรองส่วนตัว',
      short: 'รับเงินสดเต็มจำนวน 500 🪙',
      long: 'ความมั่งคั่งเพิ่มขึ้นโดยไม่เป็นเป้าสายตา',
      winStats: { money: 500, mood: 10, stress: -8 },
      winText: 'คุณเก็บเงินรางวัลก้อนใหญ่เข้าบัญชีสำรองอย่างรัดกุม สร้างความมั่นคงทางการเงินไปอีกหลายปี'
    }
  },
  {
    id: 'p7_com_075_rare_underground_hot_spring_vein',
    title: '[เหตุการณ์หายาก] ตาน้ำแร่อุ่นธรรมชาติผุดในที่ดิน',
    category: 'random_life',
    minAge: 25,
    maxAge: 75,
    intensity: 3,
    rare: true,
    unique: true,
    desc: 'ระหว่างขุดปรับหน้าดินบริเวณที่พักใน {cityName} {playerName} ค้นพบตาน้ำแร่อุ่นธรรมชาติที่มีแร่ธาตุฟื้นฟูร่างกายบริสุทธิ์!',
    c1: {
      id: 'c_build_private_healing_bath',
      text: 'สร้างบ่อน้ำแร่ส่วนตัวสำหรับฟื้นฟูสุขภาพของตนเองและครอบครัว',
      short: 'ฟื้นฟูสุขภาพและเพิ่มความแข็งแกร่งของร่างกายอย่างถาวร',
      long: 'มีแหล่งฟื้นฟูพลังชีวิตประจำบ้าน',
      winStats: { hp: 22, vit: 6, mood: 10, stress: -12 },
      winFlags: ['p7_rare_home_mineral_spring'],
      winText: 'การได้แช่น้ำแร่บริสุทธิ์ทุกสัปดาห์ทำให้สุขภาพร่างกายของคุณแข็งแรงเหนือกาลเวลา'
    },
    c2: {
      id: 'c_open_boutique_bathhouse_share',
      text: 'เปิดให้ชาวเมืองเข้าใช้บริการเก็บค่าบำรุงรายเดือน',
      short: 'สร้างรายได้ก้อนงาม 320 🪙 และชื่อเสียงในเมือง',
      long: 'มีรายได้เสริมจากตาน้ำแร่',
      winStats: { money: 320, fame: 7, mood: 8 },
      winText: 'โรงอาบน้ำแร่ขนาดย่อมของคุณได้รับความนิยมอย่างล้นหลามและทำเงินเข้ากระเป๋าอย่างต่อเนื่อง!'
    }
  },

  // ==========================================
  // SECTION 22: LATE MIDDLE AGE, RETIREMENT & ELDER LEGACY (AGE 50-90+) — 25 EVENTS
  // ==========================================
  {
    id: 'p7_com_076_age50_golden_jubilee_milestone',
    title: 'ก้าวสู่วัยห้าสิบปีแห่งวุฒิภาวะและบารมี',
    category: 'milestone',
    minAge: 49,
    maxAge: 53,
    intensity: 3,
    unique: true,
    desc: 'ครึ่งศตวรรษแห่งชีวิตใน {cityName} หล่อหลอมให้ {playerName} กลายเป็นผู้อาวุโสที่ผ่านร้อนผ่านหนาวมาอย่างโชกโชน',
    c1: {
      id: 'c_embrace_elder_statesman_role',
      text: 'วางตัวเป็นเสาหลักให้คำปรึกษาแก่คนรุ่นใหม่และสมาคมในเมือง',
      short: 'ยกระดับบารมีและสติปัญญาวัยอาวุโส',
      long: 'ได้รับการเคารพนับถือในฐานะปราชญ์ผู้มากประสบการณ์',
      winStats: { fame: 8, int: 4, mood: 8, stress: -6 },
      winFlags: ['p7_age50_respected_elder'],
      winText: 'ทุกคำแนะนำของคุณมีน้ำหนักและได้รับการรับฟังจากทั้งคนหนุ่มสาวและผู้นำในเมือง'
    },
    c2: {
      id: 'c_focus_longevity_and_peace',
      text: 'หันมาดูแลสุขภาพกายใจเพื่อเตรียมใช้ชีวิตครึ่งหลังอย่างสงบสุขและยืนยาว',
      short: 'ฟื้นฟูสุขภาพและเพิ่มความทนทานวัยห้าสิบ',
      long: 'ชะลอความเสื่อมตามวัย',
      winStats: { hp: 15, vit: 5, mood: 8, stress: -10 },
      winFlags: ['p7_age50_longevity_focus'],
      winText: 'การจัดสมดุลชีวิตในวัยห้าสิบช่วยให้ร่างกายของคุณยังคงแข็งแรงและจิตใจผ่องใส'
    }
  },
  {
    id: 'p7_com_077_writing_personal_memoirs',
    title: 'การเรียบเรียงบันทึกอัตชีวประวัติและบทเรียนชีวิต',
    category: 'random_life',
    minAge: 52,
    maxAge: 85,
    intensity: 2,
    unique: true,
    desc: 'สำนักพิมพ์และหอสมุดแห่ง {cityName} สนใจเรื่องราวชีวิตของ {playerName} จึงติดต่อขอให้คุณเขียนบันทึกประสบการณ์ที่ผ่านมา',
    c1: {
      id: 'c_publish_inspiring_biography',
      text: 'เรียบเรียงเรื่องราวการต่อสู้ชีวิตและเคล็ดวิชาตีพิมพ์เผยแพร่แก่สาธารณะ',
      stat: 'int',
      diff: 26,
      short: 'รับค่าลิขสิทธิ์ 180 🪙 และสร้างชื่อเสียงอมตะ',
      long: 'เรื่องราวชีวิตถูกส่งต่อให้คนรุ่นหลัง',
      winStats: { money: 180, fame: 9, int: 3, mood: 8 },
      winFlags: ['p7_published_life_memoirs'],
      winText: 'หนังสืออัตชีวประวัติของคุณได้รับความนิยมอย่างสูงและกลายเป็นตำราสร้างแรงบันดาลใจให้คนรุ่นใหม่ทั่วเมือง!'
    },
    c2: {
      id: 'c_write_private_family_codex',
      text: 'เขียนเป็นคัมภีร์ประจำตระกูลเพื่อมอบให้ลูกหลานและคนใกล้ชิดเท่านั้น',
      short: 'สร้างมรดกทางปัญญาให้ครอบครัว',
      long: 'ทายาทได้รับประโยชน์จากประสบการณ์ของคุณ',
      winStats: { int: 4, mood: 9, stress: -6, luck: 3 },
      winFlags: ['p7_family_codex_written'],
      winText: 'สมุดปกหนังที่บันทึกทุกเคล็ดลับและบทเรียนชีวิตของคุณกลายเป็นสมบัติล้ำค่าที่สุดของครอบครัว'
    }
  },
  {
    id: 'p7_com_078_adult_child_career_consultation',
    title: 'บุตรหลานในวัยผู้ใหญ่มาขอคำปรึกษาครั้งสำคัญ',
    category: 'relationship',
    minAge: 46,
    maxAge: 78,
    intensity: 2,
    req: { requiresAliveNpcRole: 'child' },
    desc: 'ลูกของคุณที่เติบโตเป็นผู้ใหญ่แล้วกำลังเผชิญทางแยกสำคัญในหน้าที่การงานและเดินทางมาขอคำชี้แนะจาก {playerName}',
    c1: {
      id: 'c_guide_with_wisdom_and_seed_fund',
      text: 'ให้คำแนะนำจากประสบการณ์จริงพร้อมมอบทุนหนุนหลัง 100 🪙',
      short: 'จ่าย 100 🪙 ส่งเสริมให้บุตรหลานก้าวหน้าอย่างมั่นคง',
      long: 'ครอบครัวเจริญรุ่งเรืองสืบต่อกัน',
      winStats: { money: -100, mood: 10, fame: 4, stress: -5 },
      winFlags: ['p7_guided_adult_child_success'],
      winText: 'คำแนะนำที่เฉียบคมและแรงหนุนจากคุณช่วยให้ลูกตัดสินใจได้อย่างถูกต้องและประสบความสำเร็จในก้าวสำคัญ!',
      npcRole: 'child',
      npcAff: 15
    },
    c2: {
      id: 'c_encourage_autonomous_decision',
      text: 'รับฟังและตั้งคำถามชวนคิดเพื่อให้เขาตัดสินใจเลือกทางเดินด้วยความมั่นใจของตนเอง',
      short: 'สร้างความภาคภูมิใจและวุฒิภาวะให้ลูก',
      long: 'ลูกเติบโตเป็นผู้นำที่พึ่งพาตนเองได้',
      winStats: { int: 2, mood: 8, stress: -4 },
      winText: 'ลูกของคุณขอบคุณที่คุณเชื่อมั่นในตัวเขา และก้าวเดินต่อไปด้วยแววตาที่เปี่ยมความมุ่งมั่น',
      npcRole: 'child',
      npcAff: 10
    }
  },
  {
    id: 'p7_com_079_grandchild_first_visit_joy',
    title: 'เสียงหัวเราะของหลานตัวน้อยในบ้าน',
    category: 'relationship',
    minAge: 52,
    maxAge: 88,
    intensity: 2,
    req: { requiresAliveNpcRole: 'child' },
    desc: 'ครอบครัวของลูกพาสมาชิกใหม่ตัวน้อยมาเยี่ยม {playerName} ที่บ้านใน {cityName} สร้างความคึกคักให้บ้านที่เคยเงียบสงบ',
    c1: {
      id: 'c_tell_stories_and_gift_keepsake',
      text: 'เล่านิทานการผจญภัยในอดีตให้หลานฟังและมอบของขวัญรับขวัญ (-60 🪙)',
      short: 'ใช้เงิน 60 🪙 เติมเต็มความสุขและความอบอุ่นข้ามรุ่น',
      long: 'สายใยตระกูลแน่นแฟ้นสามเจเนอเรชัน',
      winStats: { money: -60, mood: 12, stress: -10, hp: 6 },
      winFlags: ['p7_beloved_grandparent'],
      winText: 'เสียงหัวเราะใสซื่อของหลานตัวน้อยที่ตั้งใจฟังเรื่องเล่าของคุณช่วยชุบชูหัวใจให้กลับมามีชีวิตชีวาอย่างน่าอัศจรรย์',
      npcRole: 'child',
      npcAff: 12
    },
    c2: {
      id: 'c_teach_calm_garden_walk',
      text: 'พาเดินชมสวนและสอนให้รู้จักชื่อต้นไม้และธรรมชาติรอบบ้าน',
      short: 'ฟื้นฟูอารมณ์และสุขภาพจิตอย่างอ่อนโยน',
      long: 'สร้างความทรงจำวัยเยาว์ให้หลาน',
      winStats: { mood: 9, stress: -8, sense: 2 },
      winText: 'มือน้อยๆ ที่จูงนิ้วคุณเดินชมสวนกลายเป็นภาพความสุขที่เรียบง่ายแต่งดงามที่สุดในวัยอาวุโส'
    }
  },
  {
    id: 'p7_com_080_former_protege_returns_successful',
    title: 'ลูกศิษย์ที่เคยปั้นมากับมือกลับมาตอบแทนคุณ',
    category: 'relationship',
    minAge: 48,
    maxAge: 82,
    intensity: 3,
    desc: 'คนรุ่นน้องที่ {playerName} เคยช่วยเหลือและชี้แนะในอดีต บัดนี้ก้าวขึ้นเป็นผู้มีตำแหน่งสำคัญใน {cityName} และเดินทางมาเยี่ยมคารวะคุณถึงบ้าน',
    c1: {
      id: 'c_accept_honorary_gift_and_network',
      text: 'รับของกำนัลบำรุงสุขภาพและคำเชิญเป็นที่ปรึกษาพิเศษของเขา',
      short: 'รับเงินสมนาคุณ 220 🪙 และยาบำรุงชั้นเลิศ',
      long: 'มีผู้มีอิทธิพลรุ่นใหม่คอยดูแลหนุนหลัง',
      winStats: { money: 220, hp: 10, fame: 6, mood: 10 },
      winFlags: ['p7_protege_gratitude_reward'],
      winText: 'ความดีที่เคยหว่านไว้ในอดีตออกดอกออกผลอย่างงดงาม ลูกศิษย์ของคุณดูแลและให้เกียรติคุณประดุจญาติผู้ใหญ่!'
    },
    c2: {
      id: 'c_ask_him_to_pay_it_forward',
      text: 'รับไว้เพียงน้ำใจและขอให้เขานำทรัพยากรไปช่วยเหลือเด็กรุ่นใหม่คนอื่นๆ ต่อไป',
      short: 'สร้างชื่อเสียงปูชนียบุคคลและเกียรติยศสูงสุด',
      long: 'กลายเป็นตำนานครูผู้เสียสละของเมือง',
      winStats: { fame: 12, mood: 11, stress: -8, luck: 4 },
      winText: 'คำพูดของคุณทำให้ลูกศิษย์ก้มศีรษะคารวะด้วยความเลื่อมใส และก่อตั้งกองทุนเยาวชนในชื่อของคุณ!'
    }
  },
  {
    id: 'p7_com_081_senior_guild_arbitration_panel',
    title: 'ได้รับเชิญเป็นผู้ชี้ขาดข้อพิพาทสำคัญของเมือง',
    category: 'career',
    minAge: 50,
    maxAge: 80,
    intensity: 3,
    req: { minStats: { fame: 25, int: 30 } },
    desc: 'สองกลุ่มการค้าและสมาคมใน {cityName} เกิดข้อพิพาทที่ตกลงกันไม่ได้ จึงเห็นพ้องต้องกันให้เชิญผู้อาวุโสอย่าง {playerName} มาเป็นผู้ตัดสินชี้ขาด',
    c1: {
      id: 'c_deliver_fair_balanced_verdict',
      text: 'พิจารณาหลักฐานอย่างเที่ยงธรรมและตัดสินแบ่งความรับผิดชอบอย่างยุติธรรม',
      stat: 'int',
      diff: 30,
      short: 'ได้รับค่าตอบแทนผู้ชี้ขาด 170 🪙 และการยอมรับจากทั้งสองฝ่าย',
      long: 'ยกระดับบารมีผู้ทรงคุณวุฒิแห่งเมือง',
      winStats: { money: 170, fame: 8, int: 3, mood: 6 },
      winFlags: ['p7_city_elder_arbiter'],
      winText: 'คำวินิจฉัยที่เฉียบขาดและเป็นธรรมของคุณยุติความขัดแย้งยืดเยื้อได้ในการประชุมครั้งเดียว!'
    },
    c2: {
      id: 'c_mediate_joint_compromise',
      text: 'ไกล่เกลี่ยให้ทั้งสองฝ่ายจับมือทำโครงการร่วมกันแทนการฟ้องร้อง',
      short: 'สร้างความสามัคคีในเมืองและลดความตึงเครียด',
      long: 'เศรษฐกิจเมืองมั่นคงขึ้น',
      winStats: { money: 110, fame: 6, mood: 7, stress: -4 },
      winText: 'ด้วยวาทศิลป์และบารมีของคุณ คู่ขัดแย้งทั้งสองยอมถอยคนละก้าวและหันมาร่วมมือกันพัฒนาเมือง'
    }
  },
  {
    id: 'p7_com_082_autumn_joints_and_winter_chill',
    title: 'อาการปวดข้อตามวัยเมื่อลมหนาวมาเยือน',
    category: 'random_life',
    minAge: 55,
    maxAge: 88,
    intensity: 2,
    desc: 'เมื่อเข้าสู่ฤดูหนาวใน {cityName} ความชื้นและอากาศเย็นทำให้ข้อเข่าและแผ่นหลังของ {playerName} เริ่มปวดตึงตามวัย',
    c1: {
      id: 'c_herbal_moxibustion_and_warm_clothing',
      text: 'จัดหาชุดคลุมกันหนาวขนสัตว์อย่างดีและอบสมุนไพรบำบัด (-65 🪙)',
      short: 'จ่าย 65 🪙 เพื่อบรรเทาอาการปวดและบำรุงกำลังวังชา',
      long: 'ผ่านฤดูหนาวอย่างแข็งแรงไม่ล้มป่วย',
      winStats: { money: -65, hp: 14, vit: 3, mood: 6, stress: -5 },
      winText: 'ความอบอุ่นจากสมุนไพรและเสื้อคลุมชั้นดีช่วยให้การไหลเวียนโลหิตดีขึ้นและอาการปวดข้อทุเลาลงมาก'
    },
    c2: {
      id: 'c_gentle_morning_stretching',
      text: 'ตื่นมาบริหารร่างกายเบาๆ รับแสงแดดอ่อนยามเช้าทุกวัน',
      stat: 'vit',
      diff: 22,
      short: 'รักษากำลังขาโดยไม่เสียค่าใช้จ่าย',
      long: 'คงความคล่องตัวในวัยชรา',
      winStats: { hp: 7, vit: 2, agi: 1, mood: 3 },
      winText: 'การเคลื่อนไหวร่างกายอย่างสม่ำเสมอช่วยให้ข้อต่อไม่ยึดติดและยังเดินเหินได้คล่องแคล่ว'
    }
  },
  {
    id: 'p7_com_083_old_rivals_chess_by_the_park',
    title: 'กระดานหมากกับคู่แข่งเก่าในวัยผมสีดอกเลา',
    category: 'relationship',
    minAge: 52,
    maxAge: 85,
    intensity: 2,
    req: { requiresAliveNpcRole: 'rival' },
    desc: 'ในศาลาสวนสาธารณะของ {cityName} {playerName} ได้พบกับคู่แข่งร่วมรุ่นที่เคยขับเคี่ยวกันมาตั้งแต่หนุ่มสาว บัดนี้ต่างก้าวสู่วัยอาวุโสและนั่งลงตรงข้ามกระดานหมาก',
    c1: {
      id: 'c_play_sharp_and_reminisce',
      text: 'เดินหมากอย่างสุดฝีมือพลางรำลึกถึงการแข่งขันในวันวานด้วยรอยยิ้ม',
      stat: 'int',
      diff: 28,
      short: 'ลับคมสติปัญญาและเปลี่ยนความรู้สึกแข่งขันเป็นมิตรภาพวัยชรา',
      long: 'ได้เพื่อนคู่คิดที่เข้าใจชีวิตคุณดีที่สุดคนหนึ่ง',
      winStats: { int: 4, mood: 9, stress: -8, fame: 2 },
      winFlags: ['p7_elder_rival_chess_companion'],
      winText: 'เมื่อวางภาระแห่งวัยหนุ่มลง คู่แข่งที่เคยขับเคี่ยวกันมาตลอดชีวิตกลับกลายเป็นสหายที่คุยกันถูกคอที่สุด!'
    },
    c2: {
      id: 'c_share_warm_tea_peacefully',
      text: 'รินน้ำชาอุ่นๆ ให้แก่กันโดยไม่สนใจผลแพ้ชนะบนกระดาน',
      short: 'ปล่อยวางการแก่งแย่งและค้นพบความสงบใจ',
      long: 'จิตใจผ่องใสไร้ความแค้นเคือง',
      winStats: { mood: 10, stress: -10, hp: 5 },
      winText: 'เสียงหัวเราะเบาๆ ยามบ่ายระหว่างสหายชราสองคนช่วยเติมเต็มความสงบสุขให้บั้นปลายชีวิต'
    }
  },
  {
    id: 'p7_com_084_pension_and_dividend_review',
    title: 'การจัดพอร์ตทรัพย์สินและเงินบำนาญวัยเกษียณ',
    category: 'random_life',
    minAge: 54,
    maxAge: 85,
    intensity: 2,
    desc: '{playerName} ทบทวนรายการทรัพย์สิน เงินออม และผลตอบแทนรายเดือนใน {cityName} เพื่อให้มั่นใจว่าจะมีชีวิตวัยเกษียณที่มั่นคง',
    c1: {
      id: 'c_shift_to_safe_municipal_bonds',
      text: 'โยกเงินทุนไปไว้ในพันธบัตรเมืองและสินทรัพย์ความเสี่ยงต่ำที่จ่ายปันผลสม่ำเสมอ',
      stat: 'int',
      diff: 22,
      short: 'รับดอกผลปันผล 150 🪙 อย่างปลอดภัยไร้ความเสี่ยง',
      long: 'การเงินวัยเกษียณมั่นคง 100%',
      winStats: { money: 150, int: 2, mood: 6, stress: -7 },
      winFlags: ['p7_secure_retirement_portfolio'],
      winText: 'การจัดพอร์ตอย่างรัดกุมสร้างกระแสเงินสดที่แน่นอนให้คุณใช้ชีวิตได้อย่างสบายใจไปตลอดวัยชรา'
    },
    c2: {
      id: 'c_gift_early_inheritance_stipend',
      text: 'แบ่งเงินบางส่วนตั้งกองทุนการศึกษาและตั้งตัวให้ลูกหลานในครอบครัว (-80 🪙)',
      short: 'จ่าย 80 🪙 สร้างความมั่นคงให้คนรุ่นหลังทันที',
      long: 'ลูกหลานกตัญญูและดูแลใกล้ชิด',
      winStats: { money: -80, fame: 6, mood: 9, stress: -5 },
      winText: 'การได้เห็นคนในครอบครัวนำเงินทุนไปสร้างอนาคตตั้งแต่คุณยังมีชีวิตอยู่สร้างความอิ่มเอมใจอย่างหาที่สุดไม่ได้'
    }
  },
  {
    id: 'p7_com_085_community_library_wing_donation',
    title: 'การบริจาคสร้างมุมเรียนรู้และหอสมุดชุมชน',
    category: 'milestone',
    minAge: 50,
    maxAge: 88,
    intensity: 3,
    req: { minStats: { money: 220 } },
    desc: 'สภาเขตของ {cityName} กำลังระดมทุนขยายหอสมุดและศูนย์ฝึกทักษะเยาวชน จึงมาขอรับการสนับสนุนจากผู้อาวุโสที่มีฐานะมั่นคง',
    c1: {
      id: 'c_fund_named_reading_hall',
      text: 'บริจาค 180 🪙 สร้างห้องสมุดและมอบตำราสะสมให้เป็นสาธารณประโยชน์',
      short: 'บริจาค 180 🪙 แลกกับชื่อเสียงและเกียรติคุณระดับสูงของเมือง',
      long: 'ชื่อของคุณถูกจารึกหน้าห้องสมุดชุมชน',
      winStats: { money: -180, fame: 12, mood: 11, stress: -8 },
      winFlags: ['p7_library_patron_legacy'],
      winText: 'ป้ายชื่อของคุณถูกติดตั้งหน้าห้องสมุดที่เต็มไปด้วยเยาวชนผู้ใฝ่รู้ กลายเป็นมรดกทางปัญญาที่ยั่งยืนของเมือง!'
    },
    c2: {
      id: 'c_volunteer_weekly_storyteller',
      text: 'บริจาคสมทบ 40 🪙 และอาสาไปเป็นวิทยากรเล่าความรู้ให้เด็กๆ ทุกสุดสัปดาห์',
      short: 'จ่ายเพียง 40 🪙 และได้ใช้เวลาว่างอย่างมีคุณค่า',
      long: 'สุขภาพจิตแจ่มใสและเป็นที่รักของเด็กๆ',
      winStats: { money: -40, fame: 6, mood: 9, int: 2 },
      winText: 'การได้พูดคุยและถ่ายทอดความรู้ให้เด็กๆ ทุกสัปดาห์ทำให้คุณไม่เคยเหงาและรู้สึกมีคุณค่าเสมอ'
    }
  },
  {
    id: 'p7_com_086_Farewell_to_departed_peer',
    title: 'การร่วมไว้อาลัยแด่สหายร่วมยุคสมัย',
    category: 'relationship',
    minAge: 56,
    maxAge: 90,
    intensity: 2,
    desc: 'ข่าวการจากไปตามอายุขัยของคนคุ้นเคยร่วมรุ่นใน {cityName} ทำให้ {playerName} ได้หวนรำลึกถึงคุณค่าของทุกช่วงเวลาในชีวิต',
    c1: {
      id: 'c_deliver_eulogy_cherish_life',
      text: 'ขึ้นกล่าวคำรำลึกอย่างสมเกียรติและตั้งใจใช้ทุกวันที่เหลืออยู่อย่างมีความหมาย',
      short: 'เกิดความปลงตกและสงบใจอย่างลึกซึ้ง',
      long: 'ลดความตึงเครียดและเห็นคุณค่าของคนใกล้ตัว',
      winStats: { fame: 4, mood: 4, stress: -10, sense: 2 },
      winFlags: ['p7_cherished_mortal_time'],
      winText: 'การได้ส่งสหายร่วมยุคสมัยเป็นครั้งสุดท้ายทำให้คุณปล่อยวางเรื่องเล็กน้อยและหันมาทะนุถนอมปัจจุบัน'
    },
    c2: {
      id: 'c_comfort_peer_family',
      text: 'มอบเงินช่วยเหลือครอบครัวของสหายและให้กำลังใจทายาทของเขา (-45 🪙)',
      short: 'จ่าย 45 🪙 แสดงความมีน้ำใจต่อครอบครัวเพื่อน',
      long: 'ทายาทของเพื่อนเคารพนับถือคุณเสมือนญาติผู้ใหญ่',
      winStats: { money: -45, fame: 5, mood: 5 },
      winText: 'ความเอื้ออาทรที่คุณมีต่อครอบครัวสหายแม้ในยามที่เขาจากไปแล้วสร้างความซาบซึ้งใจแก่ผู้คนรอบข้าง'
    }
  },
  {
    id: 'p7_com_087_master_artisan_lifetime_award',
    title: 'รางวัลเกียรติยศความสำเร็จตลอดช่วงชีวิต',
    category: 'milestone',
    minAge: 58,
    maxAge: 88,
    intensity: 4,
    unique: true,
    req: { minStats: { fame: 28 } },
    desc: 'ศาลาว่าการเมือง {cityName} จัดพิธีมอบเข็มเชิดชูเกียรติ "ปูชนียบุคคลแห่งยุค" ให้แก่ {playerName} สำหรับคุณูปการและผลงานตลอดหลายทศวรรษที่ผ่านมา',
    c1: {
      id: 'c_accept_with_humble_gratitude',
      text: 'ขึ้นรับรางวัลท่ามกลางครอบครัวและลูกศิษย์ พร้อมกล่าวขอบคุณทุกคนที่ร่วมเดินทางมาด้วยกัน',
      short: 'รับเงินขวัญถุงเกียรติยศ 250 🪙 และชื่อเสียงสูงสุด',
      long: 'จารึกชื่อในฐานะตำนานที่มีชีวิตของเมือง',
      winStats: { money: 250, fame: 14, mood: 14, stress: -10 },
      winFlags: ['p7_lifetime_achievement_laureate'],
      winText: 'เสียงปรบมือดังกึกก้องยาวนานขณะที่ทุกคนในหอประชุมลุกขึ้นยืนให้เกียรติแก่เส้นทางชีวิตอันน่าภาคภูมิใจของคุณ!'
    },
    c2: {
      id: 'c_dedicate_prize_to_public_fund',
      text: 'มอบเงินรางวัลทั้งหมดเข้ากองทุนพัฒนาเมืองเพื่อเป็นอนุสรณ์แห่งความดี',
      short: 'สร้างบารมีและเกียรติคุณระดับสูงสุด',
      long: 'เป็นต้นแบบความเสียสละที่ถูกกล่าวขานไปอีกนาน',
      winStats: { fame: 20, mood: 15, luck: 5, stress: -12 },
      winFlags: ['p7_lifetime_achievement_laureate'],
      winText: 'ความเสียสละของคุณในวินาทีแห่งเกียรติยศสูงสุดทำให้ผู้คนทั้งเมืองศรัทธาในชื่อของ {playerName} อย่างหมดหัวใจ'
    }
  },
  {
    id: 'p7_com_088_serene_tea_garden_cultivation',
    title: 'สวนสมุนไพรและเรือนน้ำชาในวัยเกษียณ',
    category: 'random_life',
    minAge: 55,
    maxAge: 90,
    intensity: 1,
    desc: '{playerName} ใช้เวลาว่างใน {cityName} ดูแลแปลงสมุนไพรและคัดใบชาชั้นดีไว้ชงดื่มยามเช้าและต้อนรับผู้มาเยือน',
    c1: {
      id: 'c_brew_longevity_herbal_tea',
      text: 'คิดค้นสูตรชาสมุนไพรบำรุงกำลังและดื่มเป็นประจำทุกเช้า',
      stat: 'sense',
      diff: 18,
      short: 'ฟื้นฟูพลังชีวิตและเพิ่มความสดชื่นในวัยสูงอายุ',
      long: 'สุขภาพแข็งแรงต่อเนื่อง',
      winStats: { hp: 12, vit: 3, mood: 7, stress: -8 },
      winText: 'กลิ่นหอมละมุนของชาสมุนไพรที่ปลูกเองช่วยให้ลมหายใจปลอดโปร่งและร่างกายอบอุ่นแข็งแรง'
    },
    c2: {
      id: 'c_host_neighborhood_tea_circle',
      text: 'เปิดศาลาสวนต้อนรับเพื่อนบ้านและผู้อาวุโสมานั่งจิบชาสนทนาธรรมและข่าวสาร',
      short: 'คลายความเหงาและเป็นศูนย์กลางชุมชนวัยเก๋า',
      long: 'มีกัลยาณมิตรคอยดูแลกันในวัยชรา',
      winStats: { mood: 9, fame: 3, int: 2, stress: -7 },
      winText: 'เรือนน้ำชาของคุณกลายเป็นจุดนัดพบแสนอบอุ่นที่เต็มไปด้วยเสียงหัวเราะและเรื่องเล่าทรงคุณค่า'
    }
  },
  {
    id: 'p7_com_089_elder_family_dispute_mediation',
    title: 'การยุติความบาดหมางของลูกหลานด้วยบารมีผู้ใหญ่',
    category: 'relationship',
    minAge: 56,
    maxAge: 90,
    intensity: 2,
    desc: 'สมาชิกคนรุ่นหลังในครอบครัวเริ่มมีความเห็นขัดแย้งกันเรื่องการแบ่งหน้าที่ดูแลทรัพย์สินและกิจการใน {cityName}',
    c1: {
      id: 'c_set_clear_charter_rules',
      text: 'เรียกประชุมตระกูลและวางธรรมนูญครอบครัวที่แบ่งหน้าที่ตามความถนัดอย่างชัดเจน',
      stat: 'int',
      diff: 25,
      short: 'ยุติความขัดแย้งและวางระบบสืบทอดที่รัดกุม',
      long: 'ตระกูลไม่แตกแยกหลังรุ่นของคุณ',
      winStats: { int: 3, fame: 4, mood: 8, stress: -6 },
      winFlags: ['p7_established_family_charter'],
      winText: 'ด้วยบารมีและความเที่ยงธรรมของคุณ ลูกหลานทุกคนยอมรับข้อตกลงและกลับมาสามัคคีกันดังเดิม'
    },
    c2: {
      id: 'c_remind_family_unity_dinner',
      text: 'จัดมื้ออาหารค่ำเล่าย้อนถึงความยากลำบากกว่าจะสร้างครอบครัวขึ้นมาได้',
      short: 'ใช้ความรักความผูกพันละลายทิฐิของลูกหลาน',
      long: 'ครอบครัวปรองดองด้วยความเข้าใจ',
      winStats: { mood: 9, stress: -5 },
      winText: 'เรื่องราวการต่อสู้ชีวิตของคุณทำให้ลูกหลานละอายใจในความขัดแย้งเล็กน้อยและจับมือเข้าใจกัน'
    }
  },
  {
    id: 'p7_com_090_age65_silver_years_pilgrimage',
    title: 'การเดินทางทัศนาจรย้อนรอยสถานที่แห่งความทรงจำ',
    category: 'milestone',
    minAge: 62,
    maxAge: 78,
    intensity: 2,
    unique: true,
    desc: 'ในวัยหกสิบกว่าปี {playerName} ออกเดินทางเยี่ยมชมสถานที่สำคัญใน {cityName} และเขตใกล้เคียงที่เคยมีความทรงจำผูกพันตั้งแต่สมัยหนุ่มสาว',
    c1: {
      id: 'c_travel_comfort_with_companion',
      text: 'เช่ารถม้า/พาหนะสะดวกสบายเดินทางย้อนรอยความทรงจำพร้อมคนใกล้ชิด (-75 🪙)',
      short: 'จ่าย 75 🪙 เพื่อเติมเต็มความอิ่มเอมใจและพักผ่อนอย่างเต็มที่',
      long: 'คลายความตึงเครียดและระลึกถึงเส้นทางชีวิตอันทรงคุณค่า',
      winStats: { money: -75, mood: 12, stress: -12, hp: 8 },
      winFlags: ['p7_completed_memory_pilgrimage'],
      winText: 'การได้เห็นต้นไม้ที่เคยปลูกและอาคารที่เคยร่วมสร้างเติบโตงอกงามทำให้หัวใจของคุณอิ่มเอมอย่างยิ่ง'
    },
    c2: {
      id: 'c_sketch_and_record_landmarks',
      text: 'เดินทอดน่องบันทึกภาพและเรื่องราวการเปลี่ยนแปลงของเมืองลงสมุดบันทึก',
      short: 'ได้ออกกำลังกายเบาๆ และสร้างบันทึกประวัติศาสตร์เมือง',
      long: 'สุขภาพแข็งแรงและได้ผลงานทรงคุณค่า',
      winStats: { int: 3, sense: 2, vit: 2, mood: 8 },
      winText: 'บันทึกการเปลี่ยนแปลงของเมืองผ่านสายตาผู้อาวุโสของคุณกลายเป็นเอกสารที่คนรุ่นใหม่ชื่นชอบมาก'
    }
  },
  {
    id: 'p7_com_091_passing_down_secret_craft',
    title: 'การคัดเลือกผู้สืบทอดเคล็ดวิชาประจำตัว',
    category: 'training',
    minAge: 58,
    maxAge: 88,
    intensity: 3,
    unique: true,
    desc: 'เมื่อก้าวสู่วัยอาวุโส {playerName} ต้องการถ่ายทอดเคล็ดลับและทักษะสูงสุดที่สั่งสมมาตลอดชีวิตให้แก่ผู้สืบทอดที่คู่ควรใน {cityName}',
    c1: {
      id: 'c_test_and_choose_worthy_disciple',
      text: 'จัดการทดสอบคุณธรรมและความมุ่งมั่นเพื่อเลือกผู้สืบทอดเพียงคนเดียว',
      stat: 'sense',
      diff: 25,
      short: 'ได้ผู้สืบทอดที่เปี่ยมทั้งฝีมือและคุณธรรม',
      long: 'วิชาและชื่อเสียงของคุณไม่สูญหายไปตามกาลเวลา',
      winStats: { fame: 9, mood: 10, int: 2, stress: -6 },
      winFlags: ['p7_passed_down_master_legacy'],
      winText: 'คุณค้นพบผู้สืบทอดที่มีแววตามุ่งมั่นเหมือนคุณในวัยเยาว์ และถ่ายทอดเคล็ดวิชาทั้งหมดให้เขาอย่างภาคภูมิใจ!'
    },
    c2: {
      id: 'c_compile_open_manual_for_academy',
      text: 'เรียบเรียงเคล็ดวิชาเป็นตำราเปิดเพื่อให้ผู้คนในสถาบันได้ศึกษาอย่างทั่วถึง',
      short: 'ยกระดับมาตรฐานความรู้ของทั้งเมือง',
      long: 'ได้รับการยกย่องเป็นบรมครูแห่งยุค',
      winStats: { fame: 12, int: 4, mood: 9 },
      winFlags: ['p7_passed_down_master_legacy'],
      winText: 'ความใจกว้างที่ไม่หวงวิชาทำให้ตำราของคุณกลายเป็นรากฐานสำคัญของคนรุ่นใหม่ทั่วทั้งเมือง'
    }
  },
  {
    id: 'p7_com_092_winter_pneumonia_scare_elder',
    title: 'การประคองสุขภาพผ่านพ้นไข้หวัดใหญ่ฤดูหนาว',
    category: 'random_life',
    minAge: 64,
    maxAge: 92,
    intensity: 3,
    desc: 'โรคทางเดินหายใจตามฤดูกาลระบาดใน {cityName} และร่างกายในวัยชราของ {playerName} เริ่มมีอาการไอและอ่อนเพลีย',
    c1: {
      id: 'c_immediate_physician_care',
      text: 'ตามหมอประจำเมืองมาตรวจรักษาและพักฟื้นในห้องอบอุ่นทันที (-85 🪙)',
      stat: 'vit',
      diff: 22,
      short: 'จ่าย 85 🪙 เพื่อรักษาอาการป่วยให้หายขาดอย่างปลอดภัย',
      long: 'ปกป้องปอดและสุขภาพในวัยชรา',
      winStats: { money: -85, hp: 16, vit: 3, stress: -5, mood: 4 },
      winText: 'การดูแลทางการแพทย์อย่างใกล้ชิดและยาต้มชั้นดีช่วยให้คุณฟื้นตัวกลับมาแข็งแรงอย่างรวดเร็ว'
    },
    c2: {
      id: 'c_family_care_and_warm_broth',
      text: 'ให้คนในครอบครัวช่วยดูแลต้มซุปบำรุงกำลังและพักผ่อนให้เพียงพอ',
      stat: 'vit',
      diff: 28,
      short: 'ประหยัดค่ารักษาและได้ความอบอุ่นจากครอบครัว',
      long: 'ผ่านพ้นอาการป่วยด้วยกำลังใจ',
      winStats: { hp: 8, mood: 6, stress: -4 },
      winText: 'การดูแลเอาใจใส่ของคนใกล้ชิดช่วยให้คุณค่อยๆ ฟื้นกำลังและผ่านพ้นฤดูหนาวไปได้',
      failStats: { hp: -12, vit: -2, stress: 5 },
      failText: 'อาการไอเรื้อรังกินเวลานานหลายสัปดาห์ทำให้ร่างกายอ่อนแรงลงพอสมควร'
    }
  },
  {
    id: 'p7_com_093_age70_patriarch_matriarch_banquet',
    title: 'งานฉลองอายุครบเจ็ดสิบปีแห่งร่มโพธิ์ร่มไทร',
    category: 'milestone',
    minAge: 69,
    maxAge: 74,
    intensity: 3,
    unique: true,
    desc: 'เมื่อ {playerName} มีอายุครบ 70 ปีบริบูรณ์ ครอบครัว ลูกศิษย์ และเพื่อนบ้านใน {cityName} ร่วมกันจัดงานมุทิตาจิตฉลองวัยเจ็ดรอบให้คุณอย่างอบอุ่น',
    c1: {
      id: 'c_bless_everyone_with_wisdom',
      text: 'มอบคำอวยพรและของที่ระลึกมงคลแก่ผู้มาร่วมงานทุกคน (-50 🪙)',
      short: 'สร้างความปลื้มปีติและบารมีผู้อาวุโสสูงสุด',
      long: 'เป็นศูนย์รวมจิตใจของครอบครัวและชุมชน',
      winStats: { money: -50, fame: 10, mood: 15, hp: 10, stress: -12 },
      winFlags: ['p7_age70_venerable_milestone'],
      winText: 'ผู้คนหลากหลายรุ่นต่างเข้าแถวรับคำอวยพรจากคุณด้วยความเคารพรัก เติมพลังชีวิตให้คุณอย่างเปี่ยมล้น'
    },
    c2: {
      id: 'c_enjoy_quiet_family_toast',
      text: 'รับคำอวยพรอย่างเรียบง่ายอบอุ่นและดื่มชาอายุวัฒนะร่วมกับคนสนิท',
      short: 'ฟื้นฟูพลังชีวิตและความสงบสุขทางใจ',
      long: 'รักษาสุขภาพในวัยเจ็ดสิบ',
      winStats: { hp: 14, vit: 3, mood: 12, stress: -10 },
      winFlags: ['p7_age70_venerable_milestone'],
      winText: 'ความสุขที่เรียบง่ายท่ามกลางคนที่รักคุณอย่างแท้จริงทำให้ค่ำคืนนี้งดงามเกินบรรยาย'
    }
  },
  {
    id: 'p7_com_094_historical_interview_by_young_scholar',
    title: 'นักประวัติศาสตร์รุ่นใหม่มาขอสัมภาษณ์เรื่องราวในอดีต',
    category: 'random_life',
    minAge: 62,
    maxAge: 92,
    intensity: 2,
    desc: 'นักวิชาการหนุ่มสาวจากหอจดหมายเหตุ {cityName} เดินทางมาขอสัมภาษณ์ {playerName} ในฐานะประจักษ์พยานผู้เห็นการเปลี่ยนแปลงของเมืองมากว่าครึ่งศตวรรษ',
    c1: {
      id: 'c_recount_vivid_historical_truths',
      text: 'ถ่ายทอดข้อเท็จจริงและเบื้องหลังเหตุการณ์สำคัญในอดีตอย่างละเอียด',
      stat: 'int',
      diff: 20,
      short: 'ได้รับค่าตอบแทนที่ปรึกษาประวัติศาสตร์ 90 🪙 และเกียรติคุณ',
      long: 'คำบอกเล่าของคุณถูกบันทึกในพงศาวดารเมือง',
      winStats: { money: 90, fame: 7, int: 2, mood: 7 },
      winFlags: ['p7_living_history_witness'],
      winText: 'ความทรงจำอันแม่นยำของคุณช่วยเติมเต็มช่องว่างทางประวัติศาสตร์ของเมืองและได้รับการอ้างอิงอย่างเป็นทางการ!'
    },
    c2: {
      id: 'c_share_moral_lessons_of_eras',
      text: 'เน้นเล่าบทเรียนชีวิตและข้อคิดเพื่อเตือนสติคนรุ่นหลังไม่ให้ซ้ำรอยความผิดพลาดในอดีต',
      short: 'สร้างคุณค่าทางจิตวิญญาณและปัญญาแก่สังคม',
      long: 'ได้รับการยกย่องในฐานะผู้เฒ่าผู้ทรงปัญญา',
      winStats: { fame: 8, mood: 8, stress: -6 },
      winText: 'ข้อคิดอันลุ่มลึกของคุณประทับใจนักวิชาการรุ่นใหม่อย่างยิ่งและถูกนำไปตีพิมพ์ในวารสารประจำเมือง'
    }
  },
  {
    id: 'p7_com_095_planting_century_heritage_tree',
    title: 'การปลูกต้นไม้ใหญ่ไว้เป็นร่มเงาให้ชนรุ่นหลัง',
    category: 'random_life',
    minAge: 60,
    maxAge: 90,
    intensity: 1,
    desc: '{playerName} ได้รับกล้าไม้ยืนต้นพันธุ์หายากและต้องการปลูกไว้ในลานบ้านหรือสวนกลางของ {cityName} เพื่อเป็นอนุสรณ์แห่งชีวิต',
    c1: {
      id: 'c_plant_with_grandchildren',
      text: 'ชวนลูกหลานมาร่วมลงดินและรดน้ำกล้าไม้พร้อมเล่านิทานตระกูล',
      short: 'สร้างสัญลักษณ์ความร่มเย็นของครอบครัว',
      long: 'ความสุขใจและโชคลาภครอบครัวเพิ่มพูน',
      winStats: { mood: 10, luck: 4, hp: 5, stress: -8 },
      winFlags: ['p7_planted_heritage_tree'],
      winText: 'ต้นกล้าที่ปลูกร่วมกับมือเล็กๆ ของลูกหลานหยั่งรากลงดินอย่างแข็งแรง เป็นสัญลักษณ์แห่งสายใยที่จะเติบโตไปอีกนับร้อยปี'
    },
    c2: {
      id: 'c_plant_at_city_square',
      text: 'นำไปปลูกไว้ที่ลานพักผ่อนกลางเมืองเพื่อให้ชาวเมืองได้อาศัยร่มเงา',
      short: 'เพิ่มชื่อเสียงและความร่มรื่นให้เมือง',
      long: 'ชาวเมืองระลึกถึงผู้ปลูกเสมอ',
      winStats: { fame: 6, mood: 8, stress: -6 },
      winText: 'ผู้คนในเมืองต่างชื่นชมในเจตนารมณ์ของผู้อาวุโสที่ปลูกต้นไม้ใหญ่ไว้ให้คนรุ่นหลังได้พักพิง'
    }
  },
  {
    id: 'p7_com_096_settling_old_debts_of_gratitude',
    title: 'การตอบแทนผู้มีพระคุณคนสุดท้ายในความทรงจำ',
    category: 'relationship',
    minAge: 55,
    maxAge: 88,
    intensity: 2,
    desc: '{playerName} นึกถึงครอบครัวของผู้ที่เคยหยิบยื่นน้ำใจให้คุณในยามยากเมื่อหลายสิบปีก่อนใน {cityName} และต้องการส่งมอบสิ่งตอบแทน',
    c1: {
      id: 'c_send_generous_endowment',
      text: 'มอบเงินทุนช่วยเหลือ 110 🪙 แก่ทายาทของผู้มีพระคุณอย่างไม่หวังผลตอบแทน',
      short: 'จ่าย 110 🪙 เพื่อปลดเปลื้องหนี้บุญคุณในใจอย่างสมบูรณ์',
      long: 'จิตใจบริสุทธิ์ผ่องใสและได้รับความเคารพสูงสุด',
      winStats: { money: -110, fame: 8, mood: 12, stress: -10, luck: 3 },
      winFlags: ['p7_repaid_lifelong_gratitude'],
      winText: 'ทายาทของผู้มีพระคุณน้ำตาคลอด้วยความตื้นตัน การได้ตอบแทนน้ำใจในอดีตทำให้หัวใจของคุณปลอดโปร่งไร้สิ่งค้างคา'
    },
    c2: {
      id: 'c_visit_and_offer_mentorship',
      text: 'เดินทางไปเยี่ยมเยียนและใช้บารมีของคุณช่วยฝากฝังงานให้ทายาทของเขา',
      short: 'ช่วยเหลือด้วยบารมีและสายสัมพันธ์',
      long: 'สร้างสายสัมพันธ์อันดีระหว่างสองครอบครัว',
      winStats: { fame: 6, mood: 9, stress: -7 },
      winText: 'จดหมายรับรองจากคุณช่วยให้ทายาทของผู้มีพระคุณได้งานที่มั่นคงในทันที'
    }
  },
  {
    id: 'p7_com_097_age80_octogenarian_wisdom_scroll',
    title: 'ปัจฉิมวัยแปดสิบปีแห่งความสงบและปัญญาญาณ',
    category: 'milestone',
    minAge: 78,
    maxAge: 95,
    intensity: 3,
    unique: true,
    desc: 'การมีอายุยืนยาวถึงวัยแปดสิบปีใน {cityName} นับเป็นบุญวาสนาที่หาได้ยาก {playerName} มองดูโลกที่หมุนเปลี่ยนไปด้วยสายตาที่เปี่ยมด้วยความเข้าใจ',
    c1: {
      id: 'c_impart_final_philosophy',
      text: 'บันทึกปัจฉิมโอวาทและหลักการใช้ชีวิตมอบไว้ให้เป็นมรดกทางจิตวิญญาณ',
      short: 'ความสุขทางใจสูงสุดและเกียรติยศผู้เฒ่าพันปี',
      long: 'เติมเต็มคะแนนตำนานชีวิต (Legacy)',
      winStats: { fame: 12, int: 5, mood: 15, stress: -15, hp: 8 },
      winFlags: ['p7_age80_octogenarian_sage'],
      winText: 'ถ้อยคำที่กลั่นจากชีวิตอันยาวนานแปดทศวรรษของคุณเปี่ยมด้วยพลังและความสงบ จนทุกคนที่อ่านต่างเลื่อมใสศรัทธา'
    },
    c2: {
      id: 'c_bask_in_peaceful_sunlight',
      text: 'นั่งมองดูลูกหลานและเมืองที่เติบโตอย่างสงบสุขบนเก้าอี้ไม้ตัวโปรด',
      short: 'ฟื้นฟูพลังชีวิตและจิตใจที่สงบเย็น',
      long: 'ใช้เวลาบั้นปลายอย่างมีความสุขไร้กังวล',
      winStats: { hp: 14, mood: 15, stress: -15 },
      winFlags: ['p7_age80_octogenarian_sage'],
      winText: 'สายลมอุ่นและแสงแดดอ่อนยามบ่ายโอบอุ้มคุณไว้ท่ามกลางความทรงจำอันงดงามของชีวิตที่ได้ใช้มาอย่างคุ้มค่าที่สุด'
    }
  },
  {
    id: 'p7_com_098_organizing_inheritance_vault',
    title: 'การจัดระเบียบหีบมรดกและพินัยกรรมขั้นสุดท้าย',
    category: 'milestone',
    minAge: 62,
    maxAge: 92,
    intensity: 2,
    unique: true,
    desc: '{playerName} ตรวจทานรายการทรัพย์สิน ของสะสม และเอกสารพินัยกรรมใน {cityName} เพื่อให้การส่งมอบมรดกในอนาคตเป็นไปอย่างราบรื่นที่สุด',
    c1: {
      id: 'c_certify_with_city_notary',
      text: 'รับรองเอกสารพินัยกรรมกับสภาเมืองอย่างเป็นทางการเพื่อป้องกันข้อพิพาท (-40 🪙)',
      short: 'จ่ายค่าธรรมเนียม 40 🪙 เพื่อให้มรดกทุกชิ้นตกถึงมือทายาทอย่างสมบูรณ์',
      long: 'ครอบครัวมั่นคงไร้ศึกชิงมรดก',
      winStats: { money: -40, int: 2, fame: 4, mood: 9, stress: -10 },
      winFlags: ['p7_notarized_final_will'],
      winText: 'เอกสารพินัยกรรมได้รับการประทับตรารับรองอย่างรัดกุม ทำให้คุณวางใจได้ว่าทุกสิ่งที่สร้างมาจะส่งต่อถึงลูกหลานอย่างยุติธรรม'
    },
    c2: {
      id: 'c_entrust_to_eldest_kin',
      text: 'เรียกคนใกล้ชิดที่สุดมาสั่งเสียและมอบกุญแจคลังเก็บของให้ดูแลโดยตรง',
      short: 'สร้างความไว้วางใจสูงสุดในครอบครัว',
      long: 'ส่งมอบภาระหน้าที่อย่างอบอุ่น',
      winStats: { mood: 8, stress: -8 },
      winFlags: ['p7_notarized_final_will'],
      winText: 'ทายาทของคุณรับกุญแจด้วยสองมือและให้คำมั่นสัญญาว่าจะดูแลรักษามรดกและเกียรติยศของวงศ์ตระกูลสืบไป'
    }
  },
  {
    id: 'p7_com_099_twilight_starry_sky_reflection',
    title: 'ค่ำคืนชมดาวและหวนรำลึกเส้นทางชีวิตทั้งหมด',
    category: 'random_life',
    minAge: 65,
    maxAge: 95,
    intensity: 2,
    desc: 'ในค่ำคืนที่ท้องฟ้าเหนือ {cityName} ปลอดโปร่งเต็มไปด้วยดวงดาว {playerName} มองย้อนกลับไปตั้งแต่วัยเยาว์ วัยหนุ่มสาว จนถึงวันนี้',
    c1: {
      id: 'c_smile_at_every_victory_and_scar',
      text: 'ยิ้มรับทั้งความสำเร็จและความผิดพลาดที่ผ่านมาในฐานะบทเพลงของชีวิต',
      short: 'บรรลุความอิ่มเอมใจและความสงบทางจิตวิญญาณ',
      long: 'จิตใจพร้อมและปราศจากความเสียดาย',
      winStats: { mood: 14, stress: -15, sense: 3, luck: 3 },
      winFlags: ['p7_life_without_regrets'],
      winText: 'ทุกบาดแผลและทุกชัยชนะล้วนมีความหมาย คุณสูดลมหายใจลึกใต้แสงดาวด้วยหัวใจที่อิ่มเอมและไร้ความเสียใจ'
    },
    c2: {
      id: 'c_toast_to_the_future_world',
      text: 'ยกถ้วยชาอวยพรให้โลกและคนรุ่นหลังก้าวต่อไปอย่างรุ่งโรจน์',
      short: 'เพิ่มความสุขและบารมีแห่งความเมตตา',
      long: 'ทิ้งรอยยิ้มอันอบอุ่นไว้ให้คนรอบข้าง',
      winStats: { mood: 12, fame: 4, stress: -12 },
      winText: 'ความปรารถนาดีของคุณต่อโลกใบนี้ทำให้บรรยากาศรอบตัวเต็มไปด้วยความอบอุ่นและสงบงาม'
    }
  },
  {
    id: 'p7_com_100_century_legend_city_monument',
    title: 'การจารึกนามในทำเนียบผู้สร้างคุณูปการแห่งเมือง',
    category: 'milestone',
    minAge: 68,
    maxAge: 98,
    intensity: 4,
    unique: true,
    req: { minStats: { fame: 35 } },
    desc: 'สภาเมือง {cityName} มีมติเอกฉันท์ให้สลักนามของ {playerName} ลงบนศิลาเกียรติยศกลางจัตุรัสเมือง ในฐานะพลเมืองผู้สร้างคุณูปการและใช้ชีวิตเป็นแบบอย่างตลอดหลายทศวรรษ',
    c1: {
      id: 'c_attend_unveiling_ceremony',
      text: 'เดินทางไปร่วมพิธีเปิดผ้าคลุมศิลาเกียรติยศท่ามกลางชาวเมืองและครอบครัว',
      short: 'รับเกียรติยศสูงสุดของชีวิตพลเมืองและเงินบำเหน็จพิเศษ 300 🪙',
      long: 'นามของ {playerName} คงอยู่คู่เมืองไปชั่วนิรันดร์',
      winStats: { money: 300, fame: 18, mood: 18, stress: -15 },
      winFlags: ['p7_city_monument_immortalized'],
      winText: 'เมื่อผ้าคลุมถูกเปิดออก นามของ {playerName} เปล่งประกายบนศิลาเกียรติยศท่ามกลางเสียงแซ่ซ้องของคนทั้งเมือง!'
    },
    c2: {
      id: 'c_inscribe_motto_for_posterity',
      text: 'ขอให้สลักคติประจำใจของคุณไว้ใต้ชื่อเพื่อเป็นเข็มทิศให้คนรุ่นหลัง',
      short: 'สร้างมรดกทางความคิดอันทรงพลังและชื่อเสียงอมตะ',
      long: 'เป็นแรงบันดาลใจให้ผู้เกิดใหม่รุ่นต่อไป',
      winStats: { fame: 20, int: 5, mood: 16, stress: -15 },
      winFlags: ['p7_city_monument_immortalized'],
      winText: 'คติประจำใจของคุณที่สลักไว้บนศิลาจัตุรัสเมืองกลายเป็นประโยคทองที่ชาวเมืองท่องจำสืบต่อกันไปอีกหลายชั่วอายุคน!'
    }
  }
];

export const PHASE7_BATCH2_COMMON_EVENTS: GameEventDefinition[] = BATCH2_SPECS.map((spec) =>
  buildBatch2Event(spec, 'p7_pack_batch2_common_adult_late_recovery')
);

export const PHASE7_BATCH2_PACK: ContentPackDefinition = {
  packId: 'p7_pack_batch2_common_adult_late_recovery',
  version: '7.0.0',
  title: 'Phase 7 Batch 2 — Common Life (Middle Age, Failure Recovery, Rare Events & Late Life 50-95+)',
  world: 'common',
  batchNumber: 2,
  events: PHASE7_BATCH2_COMMON_EVENTS,
  storyChainIds: []
};
