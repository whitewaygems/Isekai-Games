import { GameEventDefinition } from '../../types/game';

interface ChainBlueprint {
  chainId: string;
  chainName: string;
  world: 'isekai' | 'hunter';
  minAgeStart: number;
  npcRole: 'friend' | 'mentor' | 'rival' | 'parent' | 'sibling' | 'guildmate';
  step1: {
    id: string;
    title: string;
    desc: string;
    branchAText: string;
    branchAFlag: string;
    branchAOutcome: string;
    branchBText: string;
    branchBFlag: string;
    branchBOutcome: string;
  };
  step2: {
    id: string;
    title: string;
    desc: string;
    branchAText: string;
    branchAFlag: string;
    branchAOutcome: string;
    branchBText: string;
    branchBFlag: string;
    branchBOutcome: string;
  };
  step3: {
    id: string;
    title: string;
    desc: string;
    endingAText: string;
    endingAFlag: string;
    endingAOutcome: string;
    endingAStats: Record<string, number>;
    endingBText: string;
    endingBFlag: string;
    endingBOutcome: string;
    endingBStats: Record<string, number>;
  };
}

function buildThreeStepBranchingChain(bp: ChainBlueprint): GameEventDefinition[] {
  const ev1: GameEventDefinition = {
    id: bp.step1.id,
    title: `${bp.chainName} (บทที่ 1/3): ${bp.step1.title}`,
    world: bp.world,
    category: 'chain',
    chainId: bp.chainId,
    chainName: bp.chainName,
    chainStep: 1,
    minAgeMonths: bp.minAgeStart * 12,
    descriptionTemplate: bp.step1.desc,
    requirements: {
      minAgeYears: bp.minAgeStart,
      requiresAliveNpcRole: bp.npcRole
    },
    weight: 16,
    cooldownMonths: 120,
    uniqueOncePerLife: true,
    choices: [
      {
        id: `${bp.step1.id}_a`,
        text: bp.step1.branchAText,
        difficulty: 32,
        primaryStat: 'int',
        shortTermPreview: 'เปิดเส้นทางสายรุกและสร้างโอกาสก้าวหน้า',
        longTermPreview: `นำไปสู่บทที่ 2 ของ "${bp.chainName}"`,
        followUpEventId: bp.step2.id,
        followUpDelayMonths: 6,
        successOutcome: {
          statChanges: { int: 2, fame: 3, money: 80 },
          setFlags: [bp.step1.branchAFlag],
          npcEffects: {
            role: bp.npcRole,
            affectionDelta: 8,
            trustDelta: 6,
            addMemoryTag: bp.step1.branchAFlag,
            addMemoryText: bp.step1.title
          },
          narrativeText: bp.step1.branchAOutcome
        },
        failureOutcome: {
          statChanges: { int: 1, stress: 5 },
          setFlags: [bp.step1.branchBFlag],
          narrativeText: `${bp.step1.branchAOutcome} (ต้องออกแรงแก้ปัญหาเฉพาะหน้าเพิ่มเติม)`
        }
      },
      {
        id: `${bp.step1.id}_b`,
        text: bp.step1.branchBText,
        difficulty: 16,
        primaryStat: 'sense',
        shortTermPreview: 'เลือกเส้นทางที่รัดกุมและค่อยเป็นค่อยไป (ความเสี่ยงต่ำ)',
        longTermPreview: `นำไปสู่บทที่ 2 ของ "${bp.chainName}"`,
        followUpEventId: bp.step2.id,
        followUpDelayMonths: 6,
        successOutcome: {
          statChanges: { int: 2, mood: 4, money: 50 },
          setFlags: [bp.step1.branchBFlag],
          npcEffects: {
            role: bp.npcRole,
            affectionDelta: 5,
            trustDelta: 8
          },
          narrativeText: bp.step1.branchBOutcome
        },
        failureOutcome: {
          statChanges: { sense: 1, stress: 2 },
          setFlags: [bp.step1.branchBFlag],
          narrativeText: `${bp.step1.branchBOutcome} (ต้องใช้เวลาและแรงใจประคองสถานการณ์เพิ่มเติม)`
        }
      }
    ]
  };

  const ev2: GameEventDefinition = {
    id: bp.step2.id,
    title: `${bp.chainName} (บทที่ 2/3): ${bp.step2.title}`,
    world: bp.world,
    category: 'chain',
    chainId: bp.chainId,
    chainName: bp.chainName,
    chainStep: 2,
    minAgeMonths: (bp.minAgeStart + 1) * 12,
    descriptionTemplate: bp.step2.desc,
    requirements: {
      minAgeYears: bp.minAgeStart + 1,
      prerequisiteEvents: [bp.step1.id]
    },
    weight: 22,
    cooldownMonths: 120,
    uniqueOncePerLife: true,
    choices: [
      {
        id: `${bp.step2.id}_a`,
        text: bp.step2.branchAText,
        difficulty: 40,
        primaryStat: 'int',
        shortTermPreview: 'ตัดสินใจเชิงรุกเพื่อกำหนดบทสรุปของเรื่องราว',
        longTermPreview: `มุ่งสู่บทสรุปของ "${bp.chainName}"`,
        followUpEventId: bp.step3.id,
        followUpDelayMonths: 6,
        successOutcome: {
          statChanges: { int: 3, fame: 5, money: 140 },
          setFlags: [bp.step2.branchAFlag],
          worldChanges: { economy: 2, stability: 1 },
          narrativeText: bp.step2.branchAOutcome
        },
        failureOutcome: {
          statChanges: { stress: 8, money: -30 },
          setFlags: [bp.step2.branchBFlag],
          narrativeText: `เผชิญแรงต้านไม่น้อย แต่คุณยังประคองสถานการณ์ไปสู่บทสรุปได้`
        }
      },
      {
        id: `${bp.step2.id}_b`,
        text: bp.step2.branchBText,
        difficulty: 20,
        primaryStat: 'sense',
        shortTermPreview: 'ประนีประนอมและสร้างพันธมิตรหนุนหลัง (ความเสี่ยงปานกลาง)',
        longTermPreview: `มุ่งสู่บทสรุปของ "${bp.chainName}"`,
        followUpEventId: bp.step3.id,
        followUpDelayMonths: 6,
        successOutcome: {
          statChanges: { fame: 3, mood: 6, money: 90 },
          setFlags: [bp.step2.branchBFlag],
          npcEffects: {
            role: bp.npcRole,
            affectionDelta: 10,
            trustDelta: 10
          },
          narrativeText: bp.step2.branchBOutcome
        },
        failureOutcome: {
          statChanges: { sense: 1, stress: 3 },
          setFlags: [bp.step2.branchBFlag],
          narrativeText: `${bp.step2.branchBOutcome} แม้การประสานงานจะเหนื่อยกว่าที่คาดไว้เล็กน้อย`
        }
      }
    ]
  };

  const ev3: GameEventDefinition = {
    id: bp.step3.id,
    title: `${bp.chainName} (บทสรุป 3/3): ${bp.step3.title}`,
    world: bp.world,
    category: 'chain',
    chainId: bp.chainId,
    chainName: bp.chainName,
    chainStep: 3,
    minAgeMonths: (bp.minAgeStart + 1) * 12,
    descriptionTemplate: bp.step3.desc,
    requirements: {
      minAgeYears: bp.minAgeStart + 1,
      prerequisiteEvents: [bp.step2.id]
    },
    weight: 28,
    cooldownMonths: 240,
    uniqueOncePerLife: true,
    choices: [
      {
        id: `${bp.step3.id}_ending_a`,
        text: bp.step3.endingAText,
        difficulty: 42,
        primaryStat: 'int',
        shortTermPreview: 'ฉากจบสายที่ 1: ความสำเร็จระดับตำนานและอิทธิพลต่อโลก',
        longTermPreview: 'จารึกความสำเร็จและส่งผลระยะยาวต่อสถานะชีวิต',
        successOutcome: {
          statChanges: bp.step3.endingAStats,
          setFlags: [bp.step3.endingAFlag, `chain_completed_${bp.chainId}`],
          worldChanges: { economy: 3, stability: 3 },
          narrativeText: bp.step3.endingAOutcome
        },
        failureOutcome: {
          statChanges: bp.step3.endingBStats,
          setFlags: [bp.step3.endingBFlag, `chain_completed_${bp.chainId}`],
          narrativeText: bp.step3.endingBOutcome
        }
      },
      {
        id: `${bp.step3.id}_ending_b`,
        text: bp.step3.endingBText,
        difficulty: 20,
        primaryStat: 'sense',
        shortTermPreview: 'ฉากจบสายที่ 2: ความมั่นคงยั่งยืนและสายสัมพันธ์ที่อบอุ่น',
        longTermPreview: 'ปิดฉากเรื่องราวอย่างสมบูรณ์และมั่นคง',
        successOutcome: {
          statChanges: bp.step3.endingBStats,
          setFlags: [bp.step3.endingBFlag, `chain_completed_${bp.chainId}`],
          worldChanges: { stability: 2 },
          npcEffects: {
            role: bp.npcRole,
            affectionDelta: 15,
            trustDelta: 15
          },
          narrativeText: bp.step3.endingBOutcome
        },
        failureOutcome: {
          statChanges: { sense: 2, mood: 2, stress: 3 },
          setFlags: [bp.step3.endingBFlag, `chain_completed_${bp.chainId}`],
          npcEffects: {
            role: bp.npcRole,
            affectionDelta: 6,
            trustDelta: 6
          },
          narrativeText: `${bp.step3.endingBOutcome} แม้จะต้องแลกมาด้วยความเหน็ดเหนื่อยในโค้งสุดท้ายก็ตาม`
        }
      }
    ]
  };

  return [ev1, ev2, ev3];
}

const PHASE6_CHAIN_BLUEPRINTS: ChainBlueprint[] = [
  // =========================================================
  // ISEKAI CHAINS (6 CHAINS = 18 EVENTS)
  // =========================================================
  {
    chainId: 'p6_chain_isk_merchant',
    chainName: 'จากลูกมือพ่อค้าสู่เจ้าของกิจการ',
    world: 'isekai',
    minAgeStart: 16,
    npcRole: 'friend',
    step1: {
      id: 'p6_ch_isk_merch_1',
      title: 'โอกาสจากขบวนสินค้าตกค้าง',
      desc: 'ในตลาดค้าส่งแห่ง {cityName} พ่อค้าต่างแดนจำเป็นต้องเทขายสินค้าเวทมนตร์ล็อตหนึ่งก่อนเดินทางกลับ {npcName} ชวนคุณรวบรวมทุนเข้าเหมาซื้อ',
      branchAText: 'เหมาซื้อสินค้าล็อตใหญ่และนำไปแปรรูปเพิ่มมูลค่า',
      branchAFlag: 'p6_merch_bold_buyer',
      branchAOutcome: 'คุณคัดแยกแร่เวทและสมุนไพรคุณภาพดีออกมาขายได้กำไรงามตั้งแต่ก้าวแรก!',
      branchBText: 'รับเป็นนายหน้าช่วยกระจายสินค้าให้ร้านค้าในเมืองเพื่อกินส่วนต่าง',
      branchBFlag: 'p6_merch_safe_broker',
      branchBOutcome: 'คุณสร้างเครือข่ายร้านค้าพันธมิตรและได้รับค่านายหน้าอย่างปลอดภัย'
    },
    step2: {
      id: 'p6_ch_isk_merch_2',
      title: 'ศึกแย่งชิงทำเลร้านค้าถนนสายหลัก',
      desc: 'เมื่อทุนรอนของคุณเพิ่มขึ้น ห้องแถวทำเลทองกลางย่านการค้าเอลโดราก็เปิดให้ประมูลสิทธิ์เช่าซื้อ โดยมีกลุ่มพ่อค้าเก่าแก่เป็นคู่แข่ง',
      branchAText: 'เสนอแผนพัฒนาตลาดร่วมกับหอการค้าเพื่อคว้าสิทธิ์ทำเลหลัก',
      branchAFlag: 'p6_merch_prime_shop',
      branchAOutcome: 'หอการค้าอนุมัติสิทธิ์ห้องแถวทำเลทองให้คุณเปิดร้านค้าของตนเองอย่างเป็นทางการ!',
      branchBText: 'เลือกเปิดโกดังค้าส่งขนาดใหญ่บริเวณประตูเมืองที่ต้นทุนต่ำกว่า',
      branchBFlag: 'p6_merch_wholesale_hub',
      branchBOutcome: 'โกดังหน้าประตูเมืองกลายเป็นจุดพักสินค้าหลักของคาราวานทุกขบวน!'
    },
    step3: {
      id: 'p6_ch_isk_merch_3',
      title: 'การก่อตั้งเครือข่ายหอการค้าแห่งเอลโดรา',
      desc: 'กิจการของคุณเติบโตจนเป็นที่รู้จักทั่วเมืองหลวง ถึงเวลาตัดสินใจทิศทางสูงสุดของอาณาจักรการค้าที่คุณสร้างมากับมือ',
      endingAText: 'ขยายเครือข่ายคาราวานข้ามสามอาณาจักรและขึ้นเป็นเจ้าสัวแห่งทวีป',
      endingAFlag: 'p6_ending_isk_merchant_magnate',
      endingAOutcome: 'คุณก้าวจากลูกมือพ่อค้าขึ้นเป็นเจ้าสัวผู้กุมเส้นทางการค้าสามอาณาจักร มั่งคั่งและทรงอิทธิพลสูงสุด!',
      endingAStats: { money: 480, fame: 12, int: 4, mood: 10 },
      endingBText: 'ก่อตั้งสหกรณ์พ่อค้าเสรีแห่งเอลโดราที่มั่นคงและเกื้อกูลชุมชน',
      endingBFlag: 'p6_ending_isk_merchant_guild_founder',
      endingBOutcome: 'คุณสร้างเครือข่ายการค้าที่ยุติธรรมและมั่นคง เป็นที่เคารพรักของพ่อค้าและชาวเมืองทั่วเอลโดรา!',
      endingBStats: { money: 320, fame: 9, mood: 12, stress: -10 }
    }
  },
  {
    chainId: 'p6_chain_isk_noble',
    chainName: 'ความลับของตระกูลขุนนาง',
    world: 'isekai',
    minAgeStart: 18,
    npcRole: 'mentor',
    step1: {
      id: 'p6_ch_isk_noble_1',
      title: 'จดหมายตราครั่งในหอสมุดตระกูลเก่า',
      desc: 'ระหว่างช่วย {npcName} จัดเรียงเอกสารเก่าแก่ คุณพบจดหมายลับที่ระบุถึงพันธสัญญาโบราณและสิทธิ์ในที่ดินศักดินาที่ถูกปลอมแปลงเมื่อหลายสิบปีก่อน',
      branchAText: 'สืบสวนร่องรอยผู้ครอบครองที่ดินคนปัจจุบันอย่างลับ ๆ',
      branchAFlag: 'p6_noble_secret_investigator',
      branchAOutcome: 'คุณพบหลักฐานเชื่อมโยงไปถึงขุนนางกังฉินในสภาเมืองหลวง',
      branchBText: 'นำเอกสารไปปรึกษาผู้พิพากษาหลวงที่คุณไว้ใจเพื่อตรวจสอบความถูกต้อง',
      branchBFlag: 'p6_noble_legal_counsel',
      branchBOutcome: 'ผู้พิพากษาหลวงยืนยันว่าตราประทับเป็นของจริงและพร้อมหนุนหลังคุณตามกฎหมาย'
    },
    step2: {
      id: 'p6_ch_isk_noble_2',
      title: 'การเผชิญหน้าในงานเลี้ยงคฤหาสน์ศิลาขาว',
      desc: 'ขุนนางผู้ครอบครองที่ดินเริ่มระแคะระคายและเชิญคุณกับ {npcName} ไปร่วมงานเลี้ยงเพื่อหยั่งเชิงและยื่นข้อเสนอปิดปาก',
      branchAText: 'ปฏิเสธสินบนและประกาศทวงคืนความยุติธรรมต่อหน้าสักขีพยานชนชั้นสูง',
      branchAFlag: 'p6_noble_public_challenge',
      branchAOutcome: 'คำประกาศของคุณสร้างแรงสั่นสะเทือนไปทั้งงานเลี้ยง ขุนนางฝ่ายตรงข้ามเริ่มเสียขวัญ!',
      branchBText: 'แสร้งทำเป็นประนีประนอมเพื่อล้วงหลักฐานชิ้นสุดท้ายจากห้องทำงานของเขา',
      branchBFlag: 'p6_noble_stealth_evidence',
      branchBOutcome: 'คุณได้สมุดบัญชีลับที่เป็นหลักฐานมัดตัวขุนนางกังฉินอย่างสมบูรณ์!'
    },
    step3: {
      id: 'p6_ch_isk_noble_3',
      title: 'คำตัดสินแห่งราชบัลลังก์เอลโดรา',
      desc: 'คดีความลับแห่งตระกูลขุนนางเข้าสู่การพิจารณาของสภาสูงแห่งเอลโดรา โดยคุณเป็นผู้ถือหลักฐานชี้ขาดชะตากรรมของตระกูลใหญ่',
      endingAText: 'เปิดโปงความจริงทั้งหมดในสภาสูงและรับพระราชทานบรรดาศักดิ์แทนที่',
      endingAFlag: 'p6_ending_isk_noble_vindicator',
      endingAOutcome: 'สภาสูงตัดสินคืนความยุติธรรมและพระราชทานบรรดาศักดิ์พร้อมทรัพย์สินศักดินาให้แก่คุณ!',
      endingAStats: { fame: 14, money: 420, int: 3, mood: 10 },
      endingBText: 'เจรจาไกล่เกลี่ยแลกเปลี่ยนกับกรรมสิทธิ์ที่ดินและพันธมิตรทางการเมืองถาวร',
      endingBFlag: 'p6_ending_isk_noble_kingmaker',
      endingBOutcome: 'คุณกลายเป็นผู้กุมอำนาจเบื้องหลังที่ตระกูลขุนนางใหญ่ต้องเกรงใจและส่งส่วยสนับสนุนตลอดชีวิต!',
      endingBStats: { money: 380, fame: 8, int: 4, mood: 9 }
    }
  },
  {
    chainId: 'p6_chain_isk_mage_disciple',
    chainName: 'การเป็นศิษย์ของอาจารย์เวท',
    world: 'isekai',
    minAgeStart: 13,
    npcRole: 'mentor',
    step1: {
      id: 'p6_ch_isk_mage_1',
      title: 'บททดสอบหอคอยมนตราเร้นลับ',
      desc: '{npcName} จอมเวทอาวุโสต้องการทดสอบคุณสมบัติของผู้ที่จะมารับสืบทอดตำราเวทโบราณ จึงตั้งโจทย์ให้คุณไขปริศนาศิลาเวทที่หลับใหล',
      branchAText: 'อัดฉีดมานาบริสุทธิ์ผสานการคำนวณวงจรเวทเพื่อปลุกศิลา',
      branchAFlag: 'p6_mage_awakened_stone',
      branchAOutcome: 'ศิลาเวทเปล่งแสงตอบรับมานาของคุณ {npcName} รับคุณเป็นศิษย์สายตรงทันที!',
      branchBText: 'ถอดรหัสอักขระรอบฐานศิลาอย่างละเอียดก่อนเปิดวงจรอย่างปลอดภัย',
      branchBFlag: 'p6_mage_scholar_approach',
      branchBOutcome: 'ความรอบคอบของคุณทำให้ {npcName} ประทับใจและมอบกุญแจห้องสมุดส่วนตัวให้คุณ'
    },
    step2: {
      id: 'p6_ch_isk_mage_2',
      title: 'การวิจัยคาถาที่สาบสูญแห่งยุคบรรพกาล',
      desc: 'ตลอดหลายเดือนในหอคอย คุณและ {npcName} ค้นพบเศษเสี้ยวของมหาเวทป้องกันโบราณที่ยังไม่มีใครเขียนวงจรได้สมบูรณ์',
      branchAText: 'ทดลองเดินวงจรมานาด้วยตนเองเพื่อพิสูจน์ทฤษฎีบทใหม่',
      branchAFlag: 'p6_mage_caster_breakthrough',
      branchAOutcome: 'คุณสร้างม่านพลังดาราจำลองได้สำเร็จ พลังเวทและความเข้าใจมานาของคุณก้าวกระโดด!',
      branchBText: 'ปรับปรุงสูตรอักขระให้เสถียรเพื่อให้จอมเวททั่วไปสามารถใช้งานได้',
      branchBFlag: 'p6_mage_universal_formula',
      branchBOutcome: 'สูตรอักขระของคุณได้รับการตีพิมพ์ในวารสารหอคอยศิลาดารา!'
    },
    step3: {
      id: 'p6_ch_isk_mage_3',
      title: 'พิธีสืบทอดคทาและตราประจำสำนักเวท',
      desc: 'ถึงเวลาที่ {npcName} จะวางมือจากการค้นคว้าภาคสนาม และส่งมอบมรดกทางปัญญาแห่งสำนักเวทให้แก่ศิษย์เอก',
      endingAText: 'รับสืบทอดตำแหน่งเจ้าสำนักและพัฒนาศาสตร์เวทชั้นสูงแห่งทวีป',
      endingAFlag: 'p6_ending_isk_grand_disciple',
      endingAOutcome: 'คุณได้รับการสถาปนาเป็นผู้สืบทอดสำนักเวทของ {npcName} พร้อมครอบครองคัมภีร์และชื่อเสียงระดับสูง!',
      endingAStats: { mana: 7, int: 6, fame: 11, money: 250 },
      endingBText: 'เปิดสถาบันสอนเวทมนตร์แก่เยาวชนทั่วไปในนามของอาจารย์',
      endingBFlag: 'p6_ending_isk_magic_educator',
      endingBOutcome: 'สถาบันที่คุณก่อตั้งสร้างนักเวทรุ่นใหม่มากมาย และทำรายได้ค่าเล่าเรียนอย่างมั่นคง!',
      endingBStats: { int: 5, mana: 4, money: 310, fame: 9, mood: 10 }
    }
  },
  {
    chainId: 'p6_chain_isk_war_family',
    chainName: 'ครอบครัวท่ามกลางสงคราม',
    world: 'isekai',
    minAgeStart: 20,
    npcRole: 'parent',
    step1: {
      id: 'p6_ch_isk_warfam_1',
      title: 'ข่าวลือศึกชายแดนและการเตรียมเสบียงครอบครัว',
      desc: 'ความตึงเครียดระหว่างอาณาจักรทำให้ราคาข้าวของใน {cityName} พุ่งสูงขึ้น คุณและครอบครัวต้องวางแผนปกป้องบ้านและคนที่รัก',
      branchAText: 'กักตุนเสบียงเวทมนตร์และเสริมความแข็งแกร่งให้บ้านพัก',
      branchAFlag: 'p6_warfam_fortified_home',
      branchAOutcome: 'บ้านของคุณกลายเป็นป้อมปราการขนาดย่อมที่มีเสบียงพร้อมรับมือทุกสถานการณ์',
      branchBText: 'รวมกลุ่มเพื่อนบ้านจัดตั้งเวรยามและกองทุนช่วยเหลือฉุกเฉินในชุมชน',
      branchBFlag: 'p6_warfam_community_watch',
      branchBOutcome: 'ชุมชนของคุณมีความสามัคคีและปลอดภัยจากโจรผู้ร้ายในช่วงบ้านเมืองวุ่นวาย'
    },
    step2: {
      id: 'p6_ch_isk_warfam_2',
      title: 'หมายเกณฑ์ทรัพยากรและคลื่นผู้อพยพ',
      desc: 'กองทัพหลวงขอความร่วมมือสนับสนุนเสบียงจากครัวเรือนในเมือง ขณะที่ญาติมิตรจากแนวชายแดนเดินทางมาขอพึ่งพิงที่บ้านของคุณ',
      branchAText: 'เปิดบ้านต้อนรับญาติมิตรและร่วมผลิตเสบียงส่งขายให้กองทัพหลวง',
      branchAFlag: 'p6_warfam_wartime_enterprise',
      branchAOutcome: 'แรงงานของญาติมิตรช่วยให้คุณผลิตเสบียงส่งกองทัพได้ทันเวลา สร้างรายได้เลี้ยงทุกคนในบ้านอย่างอิ่มหนำ!',
      branchBText: 'บริจาคเสบียงตามกำลังและช่วยประสานงานหาที่พักปลอดภัยให้ครอบครัว',
      branchBFlag: 'p6_warfam_safe_haven',
      branchBOutcome: 'ทุกคนในครอบครัวปลอดภัยและได้รับเกียรติบัตรครัวเรือนตัวอย่างจากสภาเมือง'
    },
    step3: {
      id: 'p6_ch_isk_warfam_3',
      title: 'รุ่งอรุณแห่งความร่มเย็นของตระกูล',
      desc: 'พายุแห่งความวุ่นวายผ่านพ้นไป ครอบครัวของคุณที่จับมือฝ่าฟันวิกฤตมาด้วยกันกลายเป็นที่นับหน้าถือตาไปทั่ว {cityName}',
      endingAText: 'ขยายกิจการเสบียงครอบครัวสู่บริษัทการค้าประจำตระกูล',
      endingAFlag: 'p6_ending_isk_warfam_prosperity',
      endingAOutcome: 'วิกฤตสงครามหล่อหลอมให้ตระกูลของคุณแข็งแกร่งและมั่งคั่งขึ้นเป็นคหบดีชั้นนำ!',
      endingAStats: { money: 360, fame: 9, mood: 12, vit: 3 },
      endingBText: 'จัดงานรวมญาติฉลองสันติภาพและสร้างบ้านสวนที่อบอุ่นให้ครอบครัว',
      endingBFlag: 'p6_ending_isk_warfam_harmony',
      endingBOutcome: 'สายใยครอบครัวของคุณแน่นแฟ้นไร้สิ่งใดทำลายได้ บ้านของคุณเต็มไปด้วยความสุขและรอยยิ้ม!',
      endingBStats: { mood: 16, stress: -16, hp: 10, fame: 7, money: 180 }
    }
  },
  {
    chainId: 'p6_chain_isk_craftsman',
    chainName: 'การก่อตั้งสำนักช่างฝีมือ',
    world: 'isekai',
    minAgeStart: 18,
    npcRole: 'friend',
    step1: {
      id: 'p6_ch_isk_craft_1',
      title: 'เตาหลอมเก่าและตำรับโลหะเวท',
      desc: 'คุณและ {npcName} พบโรงช่างร้างในตรอกช่างตีเหล็กของ {cityName} ที่ยังมีเตาหลอมศิลาโบราณสภาพดีหลงเหลืออยู่',
      branchAText: 'ลงทุนซ่อมแซมเตาหลอมและทดลองตีอาวุธเสริมอักขระเวท',
      branchAFlag: 'p6_craft_rebuilt_forge',
      branchAOutcome: 'เตาหลอมศิลาโบราณให้ความร้อนสม่ำเสมอจนคุณตีใบมีดคุณภาพเยี่ยมออกมาได้!',
      branchBText: 'ดัดแปลงโรงช่างเป็นห้องปรุงโพชั่นและสลักรูนประดับชุดเกราะ',
      branchBFlag: 'p6_craft_alchemy_workshop',
      branchBOutcome: 'โพชั่นและรูนเสริมเกราะของคุณเป็นที่ต้องการของนักผจญภัยอย่างรวดเร็ว'
    },
    step2: {
      id: 'p6_ch_isk_craft_2',
      title: 'การประชันฝีมือช่างหลวงประจำปี',
      desc: 'สมาคมหัตถกรรมแห่งเอลโดราจัดงานประชันสิ่งประดิษฐ์และศัสตราเวท เพื่อคัดเลือกสำนักช่างที่จะได้รับตรารับรองแห่งราชอาณาจักร',
      branchAText: 'ส่งศัสตราเวทที่หลอมจากแร่มานาบริสุทธิ์เข้าประชันรางวัลชนะเลิศ',
      branchAFlag: 'p6_craft_grand_prize',
      branchAOutcome: 'ผลงานของคุณคว้ารางวัลชนะเลิศ! นักผจญภัยระดับสูงต่างมาสั่งจองอาวุธจากสำนักของคุณ',
      branchBText: 'นำเสนอชุดอุปกรณ์มาตรฐานราคาประหยัดที่ทนทานสำหรับกองทหารรักษาการณ์',
      branchBFlag: 'p6_craft_army_contract',
      branchBOutcome: 'กองทัพหลวงสั่งซื้ออุปกรณ์จากสำนักของคุณเป็นล็อตใหญ่ต่อเนื่องตลอดปี!'
    },
    step3: {
      id: 'p6_ch_isk_craft_3',
      title: 'การสถาปนาสำนักช่างฝีมือชั้นครู',
      desc: 'ชื่อเสียงโรงช่างของคุณขจรขจายไปทั่วแผ่นดิน มีลูกศิษย์มากมายเดินทางมาขอฝากตัวเรียนวิชา',
      endingAText: 'ก่อตั้งสำนักช่างฝีมือเอกเทศและรับผลิตยุทธภัณฑ์ระดับตำนาน',
      endingAFlag: 'p6_ending_isk_master_artificer_guild',
      endingAOutcome: 'สำนักช่างของคุณกลายเป็นศูนย์กลางศัสตราเวทที่โด่งดังที่สุดในเอลโดรา สร้างทั้งเกียรติยศและรายได้มหาศาล!',
      endingAStats: { money: 440, fame: 12, int: 4, str: 3 },
      endingBText: 'เข้าร่วมเป็นหัวหน้าสภาช่างหลวงและเปิดโรงเรียนสอนวิชาชีพช่าง',
      endingBFlag: 'p6_ending_isk_royal_artisan_academy',
      endingBOutcome: 'คุณได้เป็นปรมาจารย์ช่างหลวงผู้ถ่ายทอดวิชาให้ช่างฝีมือรุ่นใหม่ทั่วอาณาจักร!',
      endingBStats: { money: 320, fame: 11, int: 5, mood: 10 }
    }
  },
  {
    chainId: 'p6_chain_isk_succession',
    chainName: 'การสืบทอดตำแหน่งของตระกูล',
    world: 'isekai',
    minAgeStart: 25,
    npcRole: 'sibling',
    step1: {
      id: 'p6_ch_isk_succ_1',
      title: 'บททดสอบผู้ดูแลกิจการและมรดกตระกูล',
      desc: 'ผู้อาวุโสในเครือญาติต้องการคัดเลือกผู้ที่จะขึ้นมาเป็นหัวเรือใหญ่ดูแลทรัพย์สินและเกียรติยศของตระกูลในรุ่นของคุณ',
      branchAText: 'เสนอแผนขยายทรัพย์สินและยกระดับฐานะของตระกูลอย่างเป็นระบบ',
      branchAFlag: 'p6_succ_ambitious_heir',
      branchAOutcome: 'แผนงานที่ชัดเจนของคุณทำให้ผู้อาวุโสส่วนใหญ่เทคะแนนสนับสนุนคุณ',
      branchBText: 'เน้นการประสานความสามัคคีในหมู่พี่น้องและเครือญาติทุกคน',
      branchBFlag: 'p6_succ_unifying_heir',
      branchBOutcome: '{npcName} และญาติพี่น้องต่างยอมรับในความยุติธรรมและพร้อมหนุนหลังคุณ'
    },
    step2: {
      id: 'p6_ch_isk_succ_2',
      title: 'การสะสางหนี้สินและข้อพิพาทเก่าของบรรพบุรุษ',
      desc: 'ก่อนพิธีส่งมอบตำแหน่งหัวหน้าตระกูล คุณพบว่ามีสัญญาค้ำประกันเก่าแก่ที่ตระกูลคู่แข่งนำมาใช้เรียกร้องผลประโยชน์',
      branchAText: 'ใช้ความรู้กฎหมายและหลักฐานหักล้างข้อเรียกร้องในสภาเมือง',
      branchAFlag: 'p6_succ_legal_victory',
      branchAOutcome: 'คุณชนะข้อพิพาทอย่างขาดลอย ปกป้องทรัพย์สินของตระกูลไว้ได้ทุกเหรียญ!',
      branchBText: 'เจรจาแลกเปลี่ยนผลประโยชน์ทางการค้าเพื่อเปลี่ยนคู่พิพาทให้เป็นพันธมิตร',
      branchBFlag: 'p6_succ_trade_settlement',
      branchBOutcome: 'ทั้งสองตระกูลยุติความบาดหมางและเปิดเส้นทางการค้าร่วมกัน!'
    },
    step3: {
      id: 'p6_ch_isk_succ_3',
      title: 'พิธีสถาปนาประมุขตระกูลรุ่นใหม่',
      desc: 'สมาชิกในเครือญาติมารวมตัวกันพร้อมหน้าเพื่อส่งมอบตราประจำตระกูลให้แก่คุณในฐานะผู้นำรุ่นใหม่',
      endingAText: 'ประกาศนำตระกูลก้าวสู่ชนชั้นนำแห่งราชสำนักเอลโดรา',
      endingAFlag: 'p6_ending_isk_patriarch_ascendant',
      endingAOutcome: 'คุณก้าวขึ้นเป็นประมุขตระกูลผู้ทรงอำนาจ นำพาครอบครัวสู่ยุคทองที่รุ่งเรืองที่สุดในประวัติศาสตร์ตระกูล!',
      endingAStats: { fame: 13, money: 400, int: 3, mood: 11 },
      endingBText: 'จัดตั้งสภาตระกูลที่แบ่งปันผลประโยชน์ให้ลูกหลานทุกคนอย่างเท่าเทียม',
      endingBFlag: 'p6_ending_isk_harmonious_dynasty',
      endingBOutcome: 'ตระกูลของคุณกลายเป็นต้นแบบของความรักใคร่กลมเกลียวและมั่งคั่งยั่งยืนสืบไป!',
      endingBStats: { mood: 15, fame: 9, money: 300, stress: -12 }
    }
  },

  // =========================================================
  // HUNTER CHAINS (6 CHAINS = 18 EVENTS)
  // =========================================================
  {
    chainId: 'p6_chain_hun_porter_exec',
    chainName: 'จาก Porter สู่ผู้บริหารกิลด์',
    world: 'hunter',
    minAgeStart: 16,
    npcRole: 'guildmate',
    step1: {
      id: 'p6_ch_hun_porter_1',
      title: 'ไหวพริบการจัดการเสบียงหน้าเกต',
      desc: 'ระหว่างปฏิบัติงานสนับสนุนหน้าเกตใน {cityName} ระบบขนส่งของกิลด์เกิดความโกลาหล {npcName} ขอให้คุณช่วยจัดระเบียบคิวเสบียงและแกนเวท',
      branchAText: 'วางระบบคัดแยกแกนเวทและจัดเส้นทางลำเลียงใหม่ทันที',
      branchAFlag: 'p6_porter_logistics_prodigy',
      branchAOutcome: 'การจัดระบบของคุณช่วยลดเวลาเคลียร์หน้าเกตลงครึ่งหนึ่ง หัวหน้าฝ่ายปฏิบัติการเรียกพบคุณทันที!',
      branchBText: 'ช่วยดูแลความปลอดภัยของทีมพอร์ตเตอร์และบันทึกบัญชีพัสดุอย่างรัดกุม',
      branchBFlag: 'p6_porter_trusted_leader',
      branchBOutcome: 'ไม่มีพัสดุสูญหายเลยแม้แต่ชิ้นเดียว และทีมพอร์ตเตอร์ทุกคนยกให้คุณเป็นหัวหน้าชุด'
    },
    step2: {
      id: 'p6_ch_hun_porter_2',
      title: 'การเจรจาสัมปทานเกตระดับกลาง',
      desc: 'กิลด์มอบโอกาสให้คุณเข้าร่วมทีมบริหารเพื่อเจรจาแบ่งสัดส่วนสัมปทานเกตกับสมาคมฮันเตอร์และบริษัทคู่ค้า',
      branchAText: 'ใช้ข้อมูลต้นทุนภาคสนามจริงเจรจาคว้าสัญญาเกตที่คุ้มค่าที่สุด',
      branchAFlag: 'p6_porter_contract_winner',
      branchAOutcome: 'ประสบการณ์ภาคสนามของคุณทำให้กิลด์ทำกำไรจากสัมปทานเกตรอบนี้สูงสุดเป็นประวัติการณ์!',
      branchBText: 'เสนอโมเดลแบ่งปันผลประโยชน์ร่วมกับทีมสนับสนุนเพื่อเพิ่มประสิทธิภาพการเก็บกู้',
      branchBFlag: 'p6_porter_support_reform',
      branchBOutcome: 'อัตราการเก็บกู้หินเวทเพิ่มขึ้น 30% จนผู้บริหารกิลด์แต่งตั้งคุณเป็นหัวหน้าฝ่ายยุทธการ!'
    },
    step3: {
      id: 'p6_ch_hun_porter_3',
      title: 'เก้าอี้คณะกรรมการบริหารกิลด์ใหญ่',
      desc: 'จากจุดเริ่มต้นในฐานะผู้แบกสัมภาระ วันนี้ชื่อของคุณถูกเสนอเข้าสู่บอร์ดผู้บริหารสูงสุดของกิลด์ใน {cityName}',
      endingAText: 'ก้าวขึ้นเป็นผู้อำนวยการฝ่ายยุทธศาสตร์และถือหุ้นกิลด์',
      endingAFlag: 'p6_ending_hun_porter_to_executive',
      endingAOutcome: 'คุณสร้างตำนานจากพอร์ตเตอร์ก้าวขึ้นสู่ผู้บริหารระดับสูงของกิลด์ใหญ่ พร้อมรายได้และบารมีมหาศาล!',
      endingAStats: { money: 460, fame: 12, int: 4, mood: 11 },
      endingBText: 'ก่อตั้งสหพันธ์ผู้ปฏิบัติงานสนับสนุนเรดที่มีอำนาจต่อรองทัดเทียมกิลด์ใหญ่',
      endingBFlag: 'p6_ending_hun_support_union_president',
      endingBOutcome: 'คุณกลายเป็นประธานสหพันธ์ผู้สนับสนุนฮันเตอร์ที่ยกระดับคุณภาพชีวิตคนทำงานทั่วประเทศ!',
      endingBStats: { fame: 11, money: 340, mood: 13, stress: -8 }
    }
  },
  {
    chainId: 'p6_chain_hun_assoc_staff',
    chainName: 'ชีวิตพนักงานสมาคม Hunter',
    world: 'hunter',
    minAgeStart: 18,
    npcRole: 'friend',
    step1: {
      id: 'p6_ch_hun_assoc_1',
      title: 'กะดึกในศูนย์เฝ้าระวังรอยแยกมิติ',
      desc: 'ในห้องควบคุมของสมาคมฮันเตอร์ {cityName} คุณและ {npcName} ตรวจพบคลื่นความถี่ผิดปกติที่ระบบอัตโนมัติมองข้ามไป',
      branchAText: 'ส่งสัญญาณเตือนภัยล่วงหน้าและประสานทีมตรวจการณ์ลงพื้นที่ทันที',
      branchAFlag: 'p6_assoc_early_alert',
      branchAOutcome: 'การตัดสินใจของคุณช่วยป้องกันเหตุเกตปะทุในย่านชุมชนได้ทันเวลา!',
      branchBText: 'รวบรวมข้อมูลยืนยันสามชั้นตามระเบียบก่อนส่งรายงานด่วนถึงผู้อำนวยการ',
      branchBFlag: 'p6_assoc_by_the_book',
      branchBOutcome: 'รายงานที่แม่นยำของคุณช่วยให้สมาคมจัดส่งกิลด์ที่เหมาะสมไปปิดเกตได้อย่างไร้ความสูญเสีย'
    },
    step2: {
      id: 'p6_ch_hun_assoc_2',
      title: 'ข้อพิพาทระหว่างกิลด์ใหญ่กับพลเรือน',
      desc: 'กิลด์ใหญ่แห่งหนึ่งปิดกั้นถนนสาธารณะเกินขอบเขตระหว่างเคลียร์เกต ทำให้ชาวเมืองร้องเรียนมายังสมาคมที่คุณดูแลอยู่',
      branchAText: 'บังคับใช้ระเบียบสมาคมอย่างตรงไปตรงมาและสั่งปรับกิลด์ที่ละเมิดสิทธิ์',
      branchAFlag: 'p6_assoc_strict_regulator',
      branchAOutcome: 'ประชาชนชื่นชมในความเด็ดขาดของสมาคม และกิลด์ใหญ่ต้องยอมปฏิบัติตามกฎ!',
      branchBText: 'เจรจาให้กิลด์จ่ายเงินชดเชยร้านค้าในพื้นที่แลกกับการอำนวยความสะดวกจราจร',
      branchBFlag: 'p6_assoc_pragmatic_mediator',
      branchBOutcome: 'ทั้งร้านค้าพลเรือนและกิลด์ฮันเตอร์ต่างพอใจในทางออกที่คุณประสานให้'
    },
    step3: {
      id: 'p6_ch_hun_assoc_3',
      title: 'การปฏิรูปมาตรฐานสมาคมฮันเตอร์ยุคใหม่',
      desc: 'คณะกรรมการกลางกำลังคัดเลือกหัวหน้าผู้บริหารสายงานคนใหม่เพื่อนำพาสมาคมฮันเตอร์รับมือยุคสมัยที่เกตทวีความซับซ้อน',
      endingAText: 'รับตำแหน่งผู้บริหารระดับสูงของสมาคมและปฏิรูประบบประเมินเกตแห่งชาติ',
      endingAFlag: 'p6_ending_hun_association_director',
      endingAOutcome: 'คุณก้าวขึ้นเป็นผู้บริหารสมาคมฮันเตอร์ผู้วางรากฐานความปลอดภัยให้แก่มหานครนีโอ-แบงค็อก!',
      endingAStats: { fame: 12, money: 410, int: 4, mood: 10 },
      endingBText: 'ดูแลสำนักสวัสดิการและคุ้มครองพลเรือนยุคเกตอย่างมั่นคง',
      endingBFlag: 'p6_ending_hun_civil_ombudsman',
      endingBOutcome: 'คุณเป็นขวัญใจของประชาชนและเจ้าหน้าที่สมาคมทุกคน มีชีวิตการทำงานที่มั่นคงและทรงเกียรติ!',
      endingBStats: { fame: 9, money: 310, mood: 13, stress: -10 }
    }
  },
  {
    chainId: 'p6_chain_hun_gate_business',
    chainName: 'ธุรกิจอุปกรณ์จาก Gate',
    world: 'hunter',
    minAgeStart: 20,
    npcRole: 'friend',
    step1: {
      id: 'p6_ch_hun_gbiz_1',
      title: 'การแปรรูปวัสดุเหลือทิ้งจากมอนสเตอร์',
      desc: 'ซากเกล็ดและกระดูกมอนสเตอร์แรงก์ต่ำจำนวนมากถูกทิ้งไว้หลังการเคลียร์เกต คุณและ {npcName} พบว่าสามารถนำมาสกัดเป็นเส้นใยเสริมเกราะได้',
      branchAText: 'ลงทุนตั้งโรงงานขนาดเล็กแปรรูปเสื้อเกราะน้ำหนักเบาขายให้ฮันเตอร์แรงก์ E-C',
      branchAFlag: 'p6_gbiz_armor_startup',
      branchAOutcome: 'เสื้อเกราะราคาประหยัดของคุณขายดีถล่มทลายในหมู่ฮันเตอร์อิสระและพอร์ตเตอร์!',
      branchBText: 'สกัดเป็นสารเคลือบกันกระแทกส่งขายให้โรงงานอุตสาหกรรมก่อสร้างบังเกอร์',
      branchBFlag: 'p6_gbiz_bunker_material',
      branchBOutcome: 'โครงการก่อสร้างบังเกอร์ของเมืองสั่งซื้อสารเคลือบของคุณไปใช้งานทั่วเขตมหานคร!'
    },
    step2: {
      id: 'p6_ch_hun_gbiz_2',
      title: 'การเจรจาแหล่งวัตถุดิบแกนเวทบริสุทธิ์',
      desc: 'เมื่อยอดสั่งซื้อพุ่งสูงขึ้น กิลด์ใหญ่เริ่มโก่งราคาวัตถุดิบแกนเวท คุณต้องหาทางรักษาต้นทุนและคุณภาพการผลิต',
      branchAText: 'ทำสัญญาสนับสนุนอุปกรณ์ให้ปาร์ตี้ฮันเตอร์อิสระแลกกับสิทธิ์รับซื้อแกนเวทโดยตรง',
      branchAFlag: 'p6_gbiz_direct_hunter_network',
      branchAOutcome: 'เครือข่ายฮันเตอร์อิสระส่งวัตถุดิบให้คุณโดยตรงโดยไม่ต้องง้อกิลด์ผูกขาด!',
      branchBText: 'ร่วมทุนวิจัยกับสถาบันอีเธอร์เพื่อสร้างวัสดุสังเคราะห์ทดแทนแกนเวทธรรมชาติ',
      branchBFlag: 'p6_gbiz_synthetic_ether_core',
      branchBOutcome: 'วัสดุสังเคราะห์ของคุณช่วยลดต้นทุนการผลิตลงถึง 40% พร้อมจดสิทธิบัตรเฉพาะ!'
    },
    step3: {
      id: 'p6_ch_hun_gbiz_3',
      title: 'อาณาจักรอุตสาหกรรมยุทธภัณฑ์ยุคเกต',
      desc: 'แบรนด์อุปกรณ์ของคุณได้รับการยอมรับในระดับประเทศ ถึงเวลากำหนดก้าวต่อไปของบริษัท',
      endingAText: 'นำบริษัทเข้าจดทะเบียนในตลาดหลักทรัพย์และขยายการส่งออกระดับนานาชาติ',
      endingAFlag: 'p6_ending_hun_gate_tech_tycoon',
      endingAOutcome: 'บริษัทของคุณก้าวขึ้นเป็นผู้นำอุตสาหกรรมยุทธภัณฑ์เกตระดับชาติ สร้างความมั่งคั่งระดับมหาเศรษฐี!',
      endingAStats: { money: 520, fame: 13, int: 4, mood: 10 },
      endingBText: 'มุ่งเน้นผลิตอุปกรณ์นิรภัยและเครื่องป้องกันภัยให้พลเรือนและโรงเรียนทั่วเมือง',
      endingBFlag: 'p6_ending_hun_safety_gear_pioneer',
      endingBOutcome: 'อุปกรณ์นิรภัยของคุณช่วยรักษาชีวิตผู้คนนับหมื่นยามเกิดเหตุฉุกเฉิน สร้างทั้งผลกำไรและเกียรติคุณสูงสุด!',
      endingBStats: { money: 360, fame: 12, mood: 14, stress: -10 }
    }
  },
  {
    chainId: 'p6_chain_hun_crisis_romance',
    chainName: 'ความรักท่ามกลางวิกฤต',
    world: 'hunter',
    minAgeStart: 19,
    npcRole: 'friend',
    step1: {
      id: 'p6_ch_hun_rom_1',
      title: 'การติดอยู่ในหลุมหลบภัยระหว่างสัญญาณเตือนเกต',
      desc: 'สัญญาณเตือนภัยรอยแยกฉุกเฉินทำให้คุณและ {npcName} ต้องหลบอยู่ในศูนย์พักพิงใต้ดินด้วยกันตลอดทั้งคืน',
      branchAText: 'คอยดูแลปลอบโยนและช่วยปฐมพยาบาลผู้คนในศูนย์พักพิงเคียงข้าง {npcName}',
      branchAFlag: 'p6_rom_shelter_companion',
      branchAOutcome: 'ท่ามกลางความตื่นตระหนก ความอบอุ่นและพึ่งพาได้ของคุณทำให้ {npcName} ประทับใจอย่างลึกซึ้ง',
      branchBText: 'แบ่งปันเสบียงและเปิดใจเล่าเรื่องราวความฝันหลังวิกฤตผ่านพ้นไป',
      branchBFlag: 'p6_rom_heartfelt_promise',
      branchBOutcome: 'คำมั่นสัญญาในคืนวิกฤตจุดประกายความผูกพันพิเศษระหว่างคุณและ {npcName}'
    },
    step2: {
      id: 'p6_ch_hun_rom_2',
      title: 'บทพิสูจน์ใจท่ามกลางภาระหน้าที่และอันตราย',
      desc: 'เมื่อสถานการณ์ใน {cityName} ตึงเครียดขึ้น ภาระงานของทั้งคุณและ {npcName} ต่างหนักหน่วงจนแทบไม่มีเวลาพบกัน',
      branchAText: 'จัดสรรเวลาไปรับส่งและคอยสนับสนุนอยู่เบื้องหลังเสมอไม่ว่าจะยุ่งเพียงใด',
      branchAFlag: 'p6_rom_unwavering_devotion',
      branchAOutcome: 'ความสม่ำเสมอของคุณพิสูจน์ว่าไม่มีวิกฤตใดมาบั่นทอนความรักของพวกคุณได้!',
      branchBText: 'ร่วมกันวางแผนสร้างบ้านพักในเขตปลอดภัยเพื่ออนาคตที่มั่นคงของทั้งสองคน',
      branchBFlag: 'p6_rom_future_home_plan',
      branchBOutcome: 'การวางแผนอนาคตร่วมกันทำให้ความสัมพันธ์ก้าวสู่ความมั่นคงในระดับชีวิตคู่!'
    },
    step3: {
      id: 'p6_ch_hun_rom_3',
      title: 'คำมั่นสัญญาแห่งชีวิตคู่ใต้ท้องฟ้านีโอ-แบงค็อก',
      desc: 'หลังผ่านพ้นช่วงเวลาที่ยากลำบากมาด้วยกัน คุณและ {npcName} ยืนเคียงข้างกันมองดูแสงไฟของเมืองที่ฟื้นตัวขึ้นอีกครั้ง',
      endingAText: 'จัดพิธีสมรสท่ามกลางคำอวยพรของเพื่อนพ้องและเริ่มต้นสร้างครอบครัวที่อบอุ่น',
      endingAFlag: 'p6_ending_hun_crisis_marriage_bliss',
      endingAOutcome: 'ความรักที่ผ่านบทพิสูจน์แห่งวิกฤตผลิบานเป็นครอบครัวที่อบอุ่นและเป็นพลังใจให้คุณตลอดชีวิต!',
      endingAStats: { mood: 18, stress: -18, hp: 10, fame: 6, money: 150 },
      endingBText: 'จับมือเป็นคู่คิดและหุ้นส่วนชีวิตที่ร่วมสร้างธุรกิจและอนาคตไปด้วยกัน',
      endingBFlag: 'p6_ending_hun_power_couple',
      endingBOutcome: 'คุณและ {npcName} กลายเป็นคู่ชีวิตและคู่คิดที่เกื้อหนุนกันจนประสบความสำเร็จทั้งความรักและการงาน!',
      endingBStats: { mood: 14, money: 290, int: 3, fame: 7 }
    }
  },
  {
    chainId: 'p6_chain_hun_gate_researcher',
    chainName: 'นักวิจัยผู้ค้นพบความลับของ Gate',
    world: 'hunter',
    minAgeStart: 19,
    npcRole: 'mentor',
    step1: {
      id: 'p6_ch_hun_res_1',
      title: 'รูปแบบคลื่นความถี่แฝงในแกนเวทแตกสลาย',
      desc: 'ในห้องแล็บวิเคราะห์อนุภาค คุณและ {npcName} พบว่าแกนเวทที่สลายตัวแล้วมีการปล่อยคลื่นสะท้อนความถี่ต่ำที่ตรงกับจังหวะการเปิดของเกตใหม่',
      branchAText: 'ตั้งสมมติฐานเรื่องโครงข่ายรอยแยกใต้ดินและเดินหน้าเก็บข้อมูลภาคสนาม',
      branchAFlag: 'p6_res_field_hypothesis',
      branchAOutcome: 'ข้อมูลภาคสนามยืนยันสมมติฐานของคุณได้ตรงเผง!',
      branchBText: 'สร้างแบบจำลองคณิตศาสตร์ในซูเปอร์คอมพิวเตอร์ของสถาบันเพื่อพยากรณ์พิกัดเกต',
      branchBFlag: 'p6_res_simulation_model',
      branchBOutcome: 'อัลกอริทึมของคุณสามารถระบุเขตเสี่ยงที่เกตจะเปิดล่วงหน้าได้ถึง 6 ชั่วโมง!'
    },
    step2: {
      id: 'p6_ch_hun_res_2',
      title: 'แรงกดดันจากการปกปิดข้อมูลของกลุ่มทุนกิลด์',
      desc: 'กิลด์ใหญ่บางแห่งไม่ต้องการให้ระบบพยากรณ์เกตเปิดเผยต่อสาธารณะเพราะจะทำให้พวกเขาเก็งกำไรที่ดินและสัมปทานเกตไม่ได้ จึงส่งคนมากดดันห้องแล็บของคุณ',
      branchAText: 'ยืนหยัดปกป้องงานวิจัยและส่งผลการพยากรณ์ให้ศูนย์เตือนภัยสาธารณะโดยตรง',
      branchAFlag: 'p6_res_public_science_hero',
      branchAOutcome: 'ระบบเตือนภัยล่วงหน้าของคุณช่วยชีวิตพลเรือนในเขตลาดพร้าว-บางนาได้นับพันคน!',
      branchBText: 'จดสิทธิบัตรร่วมกับสภาความมั่นคงแห่งชาติเพื่อให้รัฐคุ้มครองงานวิจัยอย่างเป็นทางการ',
      branchBFlag: 'p6_res_state_protected_patent',
      branchBOutcome: 'รัฐบาลประกาศให้งานวิจัยของคุณเป็นโครงสร้างพื้นฐานความมั่นคงแห่งชาติพร้อมมอบทุนวิจัยก้อนใหญ่!'
    },
    step3: {
      id: 'p6_ch_hun_res_3',
      title: 'การปฏิวัติวิทยาการป้องกันภัยรอยแยกมิติ',
      desc: 'แม้คุณจะไม่ได้ถือดาบเข้าฟาดฟันมอนสเตอร์ในเกต แต่งานวิจัยของคุณกำลังจะเปลี่ยนโฉมหน้าการรับมือวิกฤตของมนุษยชาติไปตลอดกาล',
      endingAText: 'เปิดตัวเครือข่ายเรดาร์เตือนภัยเกตแห่งชาติและรับรางวัลนักวิทยาศาสตร์เกียรติยศสูงสุด',
      endingAFlag: 'p6_ending_hun_gate_science_pioneer',
      endingAOutcome: 'งานวิจัยของคุณช่วยลดความสูญเสียจาก Dungeon Break ทั่วประเทศ ชื่อของคุณถูกจารึกในฐานะผู้กอบกู้ด้วยปัญญา!',
      endingAStats: { int: 7, fame: 15, money: 430, mood: 12 },
      endingBText: 'ก่อตั้งสถาบันวิจัยพลังงานอีเธอร์สะอาดเพื่อพัฒนาคุณภาพชีวิตของพลเมือง',
      endingBFlag: 'p6_ending_hun_clean_ether_founder',
      endingBOutcome: 'คุณนำความรู้เรื่องเกตมาสร้างพลังงานสะอาดราคาถูกหล่อเลี้ยงทั้งมหานคร สร้างคุณูปการและรายได้ยั่งยืน!',
      endingBStats: { int: 5, money: 460, fame: 11, mood: 11 }
    }
  },
  {
    chainId: 'p6_chain_hun_two_gen_family',
    chainName: 'ครอบครัว Hunter สองรุ่น',
    world: 'hunter',
    minAgeStart: 28,
    npcRole: 'parent',
    step1: {
      id: 'p6_ch_hun_2gen_1',
      title: 'บันทึกประสบการณ์จากรุ่นสู่รุ่น',
      desc: 'ครอบครัวของคุณใช้ชีวิตผ่านยุคสมัยแห่งการเปลี่ยนแปลงของเกต คุณเริ่มรวบรวมบันทึกประสบการณ์การทำงานและการเอาตัวรอดไว้ให้คนรุ่นหลังในบ้าน',
      branchAText: 'จัดทำคู่มือรับมือวิกฤตเกตและการบริหารทรัพย์สินประจำครอบครัว',
      branchAFlag: 'p6_2gen_family_codex',
      branchAOutcome: 'คู่มือประจำตระกูลกลายเป็นเข็มทิศสำคัญที่ช่วยให้คนในบ้านมีความรู้รอบด้าน',
      branchBText: 'พาคนรุ่นใหม่ในครอบครัวไปเรียนรู้การทำงานจริงในองค์กรและสมาคม',
      branchBFlag: 'p6_2gen_practical_mentoring',
      branchBOutcome: 'สมาชิกคนรุ่นใหม่ในบ้านเข้าใจโลกแห่งความจริงและมีทักษะเอาตัวรอดที่ยอดเยี่ยม'
    },
    step2: {
      id: 'p6_ch_hun_2gen_2',
      title: 'ช่องว่างระหว่างวัยในยุคเกตสมัยใหม่',
      desc: 'คนรุ่นใหม่ในครอบครัวมีแนวคิดการใช้เทคโนโลยีและเส้นทางอาชีพยุคใหม่ที่ต่างจากวิธีดั้งเดิมของคนรุ่นก่อน จนเกิดการถกเถียงกันบนโต๊ะอาหาร',
      branchAText: 'เปิดใจรับฟังและผสานเทคโนโลยีของคนรุ่นใหม่เข้ากับประสบการณ์ของคุณ',
      branchAFlag: 'p6_2gen_synergy_bridge',
      branchAOutcome: 'การผสานภูมิปัญญาสองรุ่นสร้างนวัตกรรมและแนวทางทำมาหากินที่แข็งแกร่งยิ่งกว่าเดิม!',
      branchBText: 'ให้อิสระคนรุ่นใหม่ได้ทดลองทำตามความฝันโดยมีคุณคอยเป็นเกราะป้องกันอยู่เบื้องหลัง',
      branchBFlag: 'p6_2gen_supportive_guardian',
      branchBOutcome: 'ความไว้วางใจที่คุณมอบให้ทำให้คนในบ้านกล้าคิดกล้าทำและประสบความสำเร็จด้วยตนเอง'
    },
    step3: {
      id: 'p6_ch_hun_2gen_3',
      title: 'มรดกแห่งตระกูลผู้ยืนหยัดผ่านสองยุคสมัย',
      desc: 'เวลาผ่านไป ครอบครัวของคุณได้รับการยอมรับในฐานะตระกูลต้นแบบที่สร้างคุณูปการให้แก่มหานครนีโอ-แบงค็อกต่อเนื่องถึงสองเจเนอเรชัน',
      endingAText: 'ก่อตั้งมูลนิธิและบริษัทโฮลดิ้งประจำตระกูลเพื่อสืบทอดความมั่งคั่งสู่ลูกหลาน',
      endingAFlag: 'p6_ending_hun_two_gen_dynasty',
      endingAOutcome: 'ตระกูลของคุณมีรากฐานทางเศรษฐกิจและสังคมที่แข็งแกร่ง พร้อมส่งต่อมรดกสู่คนรุ่นต่อไปอย่างสมบูรณ์!',
      endingAStats: { money: 420, fame: 12, mood: 13, int: 3 },
      endingBText: 'ได้รับการเชิดชูเป็นครอบครัวเกียรติยศแห่งมหานครและใช้ชีวิตอย่างอบอุ่นพร้อมหน้า',
      endingBFlag: 'p6_ending_hun_two_gen_legacy_honor',
      endingBOutcome: 'ครอบครัวสองรุ่นของคุณอบอุ่น มั่นคง และเป็นแรงบันดาลใจให้พลเมืองทั่วทั้งมหานคร!',
      endingBStats: { fame: 13, mood: 16, stress: -15, money: 280 }
    }
  }
];

export const PHASE6_CHAIN_EVENTS: GameEventDefinition[] = PHASE6_CHAIN_BLUEPRINTS.flatMap(
  buildThreeStepBranchingChain
);
