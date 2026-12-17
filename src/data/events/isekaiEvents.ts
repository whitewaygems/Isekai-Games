import { GameEventDefinition } from '../../types/game';

export const ISEKAI_EVENTS: GameEventDefinition[] = [
  // =====================================================
  // MANDATORY MILESTONES: AGE 12 & AGE 15
  // =====================================================
  {
    id: 'isekai_milestone_age12',
    title: 'พิธีรับพรแห่งทวยเทพ ณ วิหารศิลาดารา',
    world: 'isekai',
    category: 'awakening',
    descriptionTemplate:
      'เมื่อ {playerName} อายุครบ 12 ปีบริบูรณ์ ตามธรรมเนียมแห่ง {kingdomName} เด็กทุกคนต้องเข้าทำพิธีวางมือบนศิลาศักดิ์สิทธิ์เพื่อรับพรจากทวยเทพหรือปลุกพรสวรรค์สายเลือด "{blessingName}" ให้ตื่นขึ้นอย่างสมบูรณ์!',
    requirements: { exactAgeYears: 12, exactAgeMonthsMod12: 0 },
    weight: 1000,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_isekai_resonate_mana',
        text: 'เพ่งสมาธิเปิดรับกระแสมานาและพรศักดิ์สิทธิ์เข้าสู่หัวใจ',
        difficulty: 0,
        shortTermPreview: 'ปลุกพลังเวทและพรสวรรค์ประจำตัวให้ตื่นรู้',
        longTermPreview: 'เปิดเส้นทางจอมเวทและนักผจญภัยแห่งทวีปเอลโดรา',
        successOutcome: {
          statChanges: { mana: 14, int: 6, sense: 6, mood: 15, stress: 4 },
          setFlags: ['isekai_blessing_awakened'],
          grantSkillId: 'skill_elemental_magic',
          grantSkillExp: 40,
          narrativeText: 'ลำแสงสีทองพุ่งขึ้นจากแท่นศิลา! วงจรเวทในร่างของ {playerName} เปิดออกพร้อมพลังแห่ง "{blessingName}" ที่สร้างความฮือฮาไปทั่ววิหาร'
        }
      },
      {
        id: 'c_isekai_channel_aura',
        text: 'หลอมรวมพรแห่งเทพเข้ากับเลือดเนื้อและปราณนักรบ',
        difficulty: 0,
        shortTermPreview: 'เสริมพละกำลังกายภาพและปราณออร่าขั้นต้น (เหนื่อยล้าเล็กน้อย)',
        longTermPreview: 'เปิดเส้นทางอัศวินและนักรบแนวหน้า',
        successOutcome: {
          statChanges: { str: 10, agi: 8, vit: 8, mana: 6, mood: 15, hp: -4, stress: 3 },
          setFlags: ['isekai_blessing_awakened'],
          grantSkillId: 'skill_swordsmanship',
          grantSkillExp: 40,
          narrativeText: 'ศิลาศักดิ์สิทธิ์สั่นสะเทือนด้วยคลื่นปราณอันดุดัน ร่างกายของ {playerName} เปี่ยมด้วยพละกำลังแห่งนักรบผู้ได้รับพร'
        }
      },
      {
        id: 'c_isekai_insight_blessing',
        text: 'ตั้งจิตอธิษฐานขอปัญญาและดวงตาแห่งโชคชะตา',
        difficulty: 0,
        shortTermPreview: 'เพิ่มสติปัญญา โชคชะตา และประสาทสัมผัส (รับภาระทางจิตใจเล็กน้อย)',
        longTermPreview: 'ได้เปรียบในการวางกลยุทธ์ การค้า และการเมือง',
        successOutcome: {
          statChanges: { int: 10, luck: 10, sense: 8, fame: 5, stress: 5 },
          setFlags: ['isekai_blessing_awakened'],
          grantSkillId: 'skill_diplomacy',
          grantSkillExp: 40,
          narrativeText: 'ประกายแสงสีเงินโอบล้อมดวงตาของคุณ มอบความเข้าใจในกฎเกณฑ์ของโลกและโชคชะตาที่เฉียบคม'
        }
      }
    ]
  },
  {
    id: 'isekai_milestone_age15',
    title: 'พิธีบรรลุนิติภาวะและการเลือกเส้นทางชีวิตแรก',
    world: 'isekai',
    category: 'milestone',
    descriptionTemplate:
      'บัดนี้ {playerName} อายุครบ 15 ปี ถึงเวลาต้องก้าวออกจากอ้อมอกครอบครัวใน {cityName} เพื่อเลือกสายอาชีพและสังกัดแรกที่จะกำหนดชะตาชีวิตในต่างโลก!',
    requirements: { exactAgeYears: 15, exactAgeMonthsMod12: 0 },
    weight: 1000,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_path_adventurer',
        text: 'ลงทะเบียนที่สมาคมนักผจญภัยเสรีเอลโดรา (รับป้าย Rank F)',
        difficulty: 0,
        shortTermPreview: 'เริ่มต้นอาชีพนักผจญภัยฝึกหัดและได้รับป้าย Rank F',
        longTermPreview: 'สามารถออกสำรวจดันเจี้ยนและไต่เต้าสู่แรงก์ S',
        successOutcome: {
          changeCareerId: 'isekai_apprentice_adventurer',
          grantRank: 'F',
          statChanges: { str: 4, agi: 4, fame: 5, mood: 10, hp: -4, stress: 4 },
          setFlags: ['chose_first_career', 'adventurer_registered'],
          narrativeText: 'คุณได้รับป้ายโลหะสัมฤทธิ์ Rank F จากสมาคมนักผจญภัย ก้าวแรกสู่ตำนานการพิชิตเขาวงกตเริ่มต้นขึ้นแล้ว!'
        }
      },
      {
        id: 'c_path_mage_tower',
        text: 'สมัครเข้าเป็นนักเวทฝึกหัดแห่งหอคอยศิลาดารา',
        requirements: { minStats: { int: 20, mana: 18 } },
        difficulty: 0,
        shortTermPreview: 'เริ่มต้นสายอาชีพนักเวทฝึกหัดและได้รับแรงก์รับรอง F',
        longTermPreview: 'มุ่งสู่เส้นทางจอมเวทราชสำนักและมหาปราชญ์',
        successOutcome: {
          changeCareerId: 'isekai_apprentice_mage',
          grantRank: 'F',
          statChanges: { int: 6, mana: 8, fame: 6, stress: 5 },
          setFlags: ['chose_first_career', 'mage_tower_member'],
          grantSkillId: 'skill_elemental_magic',
          grantSkillExp: 50,
          narrativeText: 'คุณสวมเสื้อคลุมนักเวทฝึกหัดและก้าวเข้าสู่หอคอยศิลาดาราเพื่อศึกษาศาสตร์เวทชั้นสูง'
        }
      },
      {
        id: 'c_path_military_squire',
        text: 'เข้ารับราชการในกองทหารรักษาการณ์แห่งราชอาณาจักร',
        difficulty: 0,
        shortTermPreview: 'เริ่มต้นอาชีพทหารกองรักษาการณ์',
        longTermPreview: 'ไต่เต้าสู่ภาคีอัศวินตราพยัคฆ์ทองคำและแม่ทัพหลวง',
        successOutcome: {
          changeCareerId: 'isekai_squire_soldier',
          grantRank: 'F',
          statChanges: { str: 5, vit: 6, fame: 4, hp: -5, stress: 4 },
          setFlags: ['chose_first_career', 'royal_army_member'],
          grantSkillId: 'skill_swordsmanship',
          grantSkillExp: 45,
          narrativeText: 'คุณกล่าวคำสัตย์ปฏิญาณต่อธงราชสีห์สุริยัน เริ่มต้นเส้นทางนักรบแห่งกองทัพหลวง'
        }
      },
      {
        id: 'c_path_merchant_guild',
        text: 'เข้าร่วมกองคาราวานหอการค้าเพื่อสร้างความมั่งคั่ง',
        difficulty: 0,
        shortTermPreview: 'เริ่มต้นอาชีพพ่อค้าคาราวาน พร้อมทุนตั้งต้น 100 เหรียญ',
        longTermPreview: 'มุ่งสู่ตำแหน่งประธานหอการค้าและขุนนางศักดินา',
        successOutcome: {
          changeCareerId: 'isekai_merchant_peddler',
          statChanges: { money: 100, int: 4, luck: 4, stress: 4, fame: -1 },
          setFlags: ['chose_first_career', 'merchant_guild_member'],
          grantSkillId: 'skill_finance',
          grantSkillExp: 45,
          narrativeText: 'คุณเริ่มต้นเรียนรู้เส้นทางการค้าและราคาแร่เวทมนตร์ พร้อมสร้างอาณาจักรธุรกิจในต่างโลก'
        }
      }
    ]
  },

  // =====================================================
  // ISEKAI CHAIN 1: ผลึกมังกรโบราณ (3 Steps)
  // =====================================================
  {
    id: 'isekai_chain_dragon_1',
    title: 'ศิลาสลักเกล็ดมังกรในซากวิหารร้าง',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_relic',
    chainStep: 1,
    descriptionTemplate:
      'ระหว่างเดินทางสำรวจชานเมือง {cityName} {playerName} ค้นพบห้องใต้ดินที่ถล่มลงมา ภายในมีผลึกสีครามรูปเกล็ดมังกรที่กำลังส่องแสงเต้นเป็นจังหวะราวกับมีหัวใจ',
    requirements: { minAgeYears: 15 },
    weight: 42,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_dragon_touch_relic',
        text: 'หยดเลือดทำพันธสัญญากับผลึกมังกรโบราณโดยตรง',
        difficulty: 45,
        primaryStat: 'mana',
        secondaryStat: 'vit',
        shortTermPreview: 'รับคลื่นพลังมังกรโบราณเข้าสู่ร่างกายโดยตรง',
        longTermPreview: 'เปิดสายเนื้อเรื่องมรดกมังกรดารา',
        successOutcome: {
          statChanges: { mana: 8, vit: 5, sense: 5 },
          setFlags: ['holds_dragon_crest'],
          scheduleConsequence: {
            delayMonths: 36,
            description: 'ผลึกมังกรในตัวคุณส่องแสงนำทางไปยังรังมังกรบรรพกาล',
            forcedEventId: 'isekai_chain_dragon_2'
          },
          narrativeText: 'ผลึกมังกรหลอมละลายซึมเข้าสู่ฝ่ามือของคุณ กลายเป็นปานรูปเกล็ดมังกรที่แผ่ไอมานาบริสุทธิ์!'
        },
        failureOutcome: {
          statChanges: { hp: -18, mana: 4 },
          setFlags: ['holds_dragon_crest'],
          scheduleConsequence: {
            delayMonths: 36,
            description: 'ปานผลึกมังกรเริ่มตื่นขึ้นอีกครั้ง',
            forcedEventId: 'isekai_chain_dragon_2'
          },
          narrativeText: 'คลื่นมานาอันรุนแรงเผาไหม้แขนของคุณจนบาดเจ็บ แต่ตราประทับมังกรก็ได้ฝังแน่นลงในวิญญาณของคุณแล้ว'
        }
      },
      {
        id: 'c_dragon_sell_tower',
        text: 'นำผลึกไปขายให้หอคอยมหาปราชญ์ศิลาดาราแลกเหรียญทอง',
        difficulty: 0,
        shortTermPreview: 'ได้เงิน 350 เหรียญทันทีโดยไม่เสี่ยงอันตราย',
        longTermPreview: 'ยุติความเกี่ยวข้องกับมรดกมังกร',
        successOutcome: {
          statChanges: { money: 350, fame: 5, mood: -2 },
          narrativeText: 'เหล่านักเวทแห่งหอคอยรีบรับซื้อผลึกโบราณไปด้วยราคาสูงลิ่ว แม้ลึกๆ คุณจะแอบเสียดายโอกาสอันลี้ลับที่ปล่อยผ่านไป'
        }
      }
    ]
  },
  {
    id: 'isekai_chain_dragon_2',
    title: 'เสียงเพรียกจากหุบเขามังกรหลับใหล',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_relic',
    chainStep: 2,
    descriptionTemplate:
      'ตราประทับเกล็ดมังกรบนฝ่ามือของ {playerName} ร้อนผ่าวและนำทางคุณมายังยอดเขาเมฆา ที่ซึ่งวิญญาณมังกรดาราบรรพกาลกำลังรอทดสอบผู้ถือครองตรา',
    requirements: { minAgeYears: 17, prerequisiteFlags: ['holds_dragon_crest'] },
    weight: 90,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_dragon_trial_fight',
        text: 'ชักอาวุธเข้าทำศึกทดสอบกับร่างจำแลงวิญญาณมังกร',
        difficulty: 60,
        primaryStat: 'str',
        secondaryStat: 'mana',
        combatCheck: true,
        shortTermPreview: 'การต่อสู้สุดหินกับวิญญาณมังกรโบราณ',
        longTermPreview: 'ปลดล็อกพลังสายเลือดมังกรขั้นสูง',
        successOutcome: {
          statChanges: { str: 8, mana: 10, vit: 6, fame: 12 },
          setFlags: ['passed_dragon_trial'],
          grantSkillId: 'skill_aura_reinforcement',
          grantSkillExp: 60,
          scheduleConsequence: {
            delayMonths: 48,
            description: 'การจุติของศัสตราและพลังมังกรดาราขั้นสมบูรณ์',
            forcedEventId: 'isekai_chain_dragon_3'
          },
          narrativeText: 'คมดาบและเวทของคุณผ่าทะลุลมหายใจมังกรจำแลง จนวิญญาณมังกรก้มศีรษะยอมรับคุณเป็นผู้สืบทอด!'
        },
        failureOutcome: {
          statChanges: { hp: -28, vit: 3, mana: 3 },
          setFlags: ['passed_dragon_trial'],
          scheduleConsequence: {
            delayMonths: 48,
            description: 'โอกาสครั้งสุดท้ายแห่งพันธสัญญามังกรดารา',
            forcedEventId: 'isekai_chain_dragon_3'
          },
          narrativeText: 'แม้คุณจะถูกคลื่นพลังซัดจนกระอักเลือด แต่คุณก็ไม่ยอมคุกเข่าจนวิญญาณมังกรยอมรับในหัวใจอันแกร่งกล้า'
        }
      },
      {
        id: 'c_dragon_trial_rune',
        text: 'ใช้อักขระเวทโบราณสื่อสารและประสานจิตวิญญาณ',
        difficulty: 55,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'ใช้ปัญญาและความเข้าใจเวทมนตร์แทนกำลัง',
        longTermPreview: 'ได้รับความรู้รูนบรรพกาล',
        successOutcome: {
          statChanges: { int: 8, mana: 12, sense: 6 },
          setFlags: ['passed_dragon_trial'],
          grantSkillId: 'skill_ancient_runes',
          grantSkillExp: 60,
          scheduleConsequence: {
            delayMonths: 48,
            description: 'การตื่นรู้สมบูรณ์ของพันธสัญญามังกรดารา',
            forcedEventId: 'isekai_chain_dragon_3'
          },
          narrativeText: 'เสียงร่ายอักขระรูนของคุณสอดประสานกับท่วงทำนองแห่งดวงดาว ทำให้วิญญาณมังกรยอมมอบเศษเสี้ยวปัญญาให้'
        }
      }
    ]
  },
  {
    id: 'isekai_chain_dragon_3',
    title: 'การจุติของผู้ถือครองหัวใจมังกรดารา',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_relic',
    chainStep: 3,
    descriptionTemplate:
      'ณ แท่นบูชาสูงสุดแห่งยอดเขาเมฆา พันธสัญญาวิญญาณมังกรในร่างของ {playerName} ได้หลอมรวมสมบูรณ์ พร้อมมอบศัสตราโบราณและขุมพลังระดับตำนาน',
    requirements: { minAgeYears: 20, prerequisiteFlags: ['passed_dragon_trial'] },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_claim_dragon_blade',
        text: 'รับศัสตรามังกรดาราและปลดปล่อยออร่าสะท้านฟ้า',
        difficulty: 0,
        shortTermPreview: 'ได้รับอาวุธระดับ A และค่าพลังเพิ่มขึ้นมหาศาล',
        longTermPreview: 'กลายเป็นหนึ่งในผู้แข็งแกร่งที่สุดของทวีปเอลโดรา',
        successOutcome: {
          statChanges: { str: 10, mana: 12, vit: 8, fame: 25, mood: 20, hp: -8, stress: 6 },
          setFlags: ['dragon_sovereign_awakened'],
          grantEquipment: {
            id: 'eq_dragon_star_halberd',
            name: 'ทวนมังกรดาราพิโรธ',
            description: 'ศัสตราบรรพกาลที่หลอมจากเขี้ยวและแก่นมานามังกรดารา',
            slot: 'weapon',
            rank: 'A',
            powerBonus: 115,
            statBonuses: { str: 15, mana: 15, vit: 10 },
            value: 4500
          },
          worldChanges: { stability: 6, threatLevel: -8 },
          narrativeText: 'ลำแสงมังกรพุ่งทะยานขึ้นสู่ท้องฟ้าเหนือ {kingdomName} ประกาศการถือกำเนิดของจ้าวแห่งมังกรดาราคนใหม่!'
        }
      }
    ]
  },

  // =====================================================
  // ISEKAI CHAIN 2: แผนกบฏเงาในราชสำนัก (3 Steps)
  // =====================================================
  {
    id: 'isekai_chain_crown_1',
    title: 'สารลับเปื้อนเลือดในตรอกราชวัง',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_noble_plot',
    chainStep: 1,
    descriptionTemplate:
      'คืนหนึ่งใกล้นครหลวง {cityName} อัศวินองครักษ์ที่บาดเจ็บสาหัสได้ยัดม้วนจดหมายลับประทับตราขุนนางกบฏใส่มือของ {playerName} ก่อนจะสิ้นใจ',
    requirements: { minAgeYears: 16 },
    weight: 40,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_crown_deliver_princess',
        text: 'ลอบนำสารลับไปส่งให้ฝ่ายเจ้าหญิงรัชทายาทแห่งราชวงศ์โซลาริส',
        difficulty: 40,
        primaryStat: 'agi',
        secondaryStat: 'sense',
        shortTermPreview: 'เสี่ยงถูกมือสังหารดักสกัด',
        longTermPreview: 'ได้รับความไว้วางใจจากราชวงศ์โซลาริส',
        successOutcome: {
          statChanges: { fame: 10, money: 200, sense: 3 },
          setFlags: ['loyal_to_solaris_crown'],
          scheduleConsequence: {
            delayMonths: 36,
            description: 'แผนกบฏขุนนางเริ่มเคลื่อนไหวในเมืองหลวง',
            forcedEventId: 'isekai_chain_crown_2'
          },
          narrativeText: 'คุณหลบหลีกสายตาของมือสังหารและส่งสารถึงมือแม่ทัพองครักษ์ของเจ้าหญิงได้สำเร็จ!'
        },
        failureOutcome: {
          statChanges: { hp: -20, fame: 5 },
          setFlags: ['loyal_to_solaris_crown'],
          scheduleConsequence: {
            delayMonths: 36,
            description: 'ความขัดแย้งในราชสำนักปะทุขึ้น',
            forcedEventId: 'isekai_chain_crown_2'
          },
          narrativeText: 'คุณถูกธนูอาบยาพิษเฉี่ยวไหล่ระหว่างหลบหนี แต่ก็ยังฝืนนำสารไปส่งถึงหน้าประตูพระราชวังได้ทัน'
        }
      },
      {
        id: 'c_crown_sell_rebels',
        text: 'แอบติดต่อขายสารลับคืนให้กลุ่มขุนนางกบฏเพื่อแลกทองคำ',
        difficulty: 35,
        primaryStat: 'int',
        shortTermPreview: 'ได้เงินก้อนโต 400 เหรียญ',
        longTermPreview: 'บ้านเมืองปั่นป่วนและสงครามกลางเมืองรุนแรงขึ้น',
        successOutcome: {
          statChanges: { money: 400, luck: -4 },
          setFlags: ['aided_noble_rebels'],
          worldChanges: { stability: -10, warTension: 12 },
          scheduleConsequence: {
            delayMonths: 36,
            description: 'กลุ่มขุนนางกบฏก่อการยึดอำนาจในเมืองหลวง',
            forcedEventId: 'isekai_chain_crown_2'
          },
          narrativeText: 'ดยุกฝ่ายกบฏจ่ายทองคำให้คุณถุงใหญ่เพื่อทำลายหลักฐาน ทำให้แผนการโค่นล้มราชบัลลังก์ดำเนินต่อไปในเงามืด'
        }
      }
    ]
  },
  {
    id: 'isekai_chain_crown_2',
    title: 'คืนเพลิงผลาญ ณ พระราชวังโซลาริส',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_noble_plot',
    chainStep: 2,
    descriptionTemplate:
      'กองกำลังกบฏเปิดฉากบุกพระราชวังหลวงแห่ง {cityName} เสียงดาบและเวทมนตร์ปะทะกันสนั่นหวั่นไหว {playerName} ต้องเลือกจุดยืนในคืนชี้ชะตา!',
    requirements: { minAgeYears: 18, prerequisiteFlags: ['loyal_to_solaris_crown'] },
    weight: 88,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_defend_throne_hall',
        text: 'นำกำลังเข้าปกป้องโถงบัลลังก์และคุ้มกันองค์รัชทายาท',
        difficulty: 58,
        primaryStat: 'str',
        secondaryStat: 'vit',
        combatCheck: true,
        shortTermPreview: 'ศึกหนักปะทะยอดฝีมือฝ่ายกบฏ',
        longTermPreview: 'ปูทางสู่บรรดาศักดิ์ขุนนางและผู้กอบกู้อาณาจักร',
        successOutcome: {
          statChanges: { fame: 20, str: 4, money: 500, mood: 12 },
          setFlags: ['saved_royal_heir'],
          worldChanges: { stability: 8, warTension: -10 },
          scheduleConsequence: {
            delayMonths: 24,
            description: 'พิธีปูนบำเหน็จผู้กอบกู้ราชบัลลังก์โซลาริส',
            forcedEventId: 'isekai_chain_crown_3'
          },
          narrativeText: 'คุณยืนหยัดขวางหน้าบัลลังก์และโค่นแม่ทัพกบฏลงได้ต่อหน้าพระพักตร์ กองทัพกบฏแตกพ่ายในรุ่งสาง!'
        },
        failureOutcome: {
          statChanges: { hp: -28, fame: 10 },
          setFlags: ['saved_royal_heir'],
          scheduleConsequence: {
            delayMonths: 24,
            description: 'ราชสำนักจัดพิธีปูนบำเหน็จหลังฟื้นฟูเมืองหลวง',
            forcedEventId: 'isekai_chain_crown_3'
          },
          narrativeText: 'คุณได้รับบาดเจ็บสาหัสในการถ่วงเวลา แต่ก็ซื้อเวลาจนกองทัพอัศวินหลวงมาช่วยกอบกู้พระราชวังไว้ได้'
        }
      }
    ]
  },
  {
    id: 'isekai_chain_crown_3',
    title: 'พระราชทานบรรดาศักดิ์และดินแดนศักดินา',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_noble_plot',
    chainStep: 3,
    descriptionTemplate:
      'ท่ามกลางมหาวิหารหลวงแห่ง {kingdomName} องค์กษัตริย์ทรงเรียกชื่อของ {playerName} เพื่อพระราชทานบำเหน็จสูงสุดในฐานะผู้พิทักษ์ราชบัลลังก์',
    requirements: { minAgeYears: 20, prerequisiteFlags: ['saved_royal_heir'] },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_accept_noble_title',
        text: 'รับพระราชทานบรรดาศักดิ์ขุนนางผู้ครองนครและทองคำหลวง',
        difficulty: 0,
        shortTermPreview: 'ได้รับเงิน 1,200 เหรียญ และก้าวสู่ชนชั้นขุนนางระดับสูง',
        longTermPreview: 'มีอำนาจทางการเมืองและรายได้มหาศาล',
        successOutcome: {
          statChanges: { money: 1200, fame: 25, mood: 20, stress: 7 },
          setFlags: ['royal_champion_noble'],
          worldChanges: { stability: 10, economy: 8 },
          narrativeText: 'ดาบเกียรติยศแตะลงบนบ่าของคุณ บัดนี้ชื่อของ {playerName} ถูกจารึกในทำเนียบขุนนางชั้นผู้ใหญ่แห่งอาณาจักร!'
        }
      }
    ]
  },

  // =====================================================
  // ISEKAI CHAIN 3: เงาแห่งภาคีทมิฬและขุนพลมาร (3 Steps)
  // =====================================================
  {
    id: 'isekai_chain_demon_1',
    title: 'แท่นบูชาเลือดของภาคีทมิฬ',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_demon_cult',
    chainStep: 1,
    descriptionTemplate:
      'ในป่าลึกนอกเมือง {cityName} {playerName} พบวงเวทสีเลือดที่สาวกภาคีทมิฬกำลังใช้สังเวยสัตว์อสูรเพื่อเปิดประตูอัญเชิญทูตแห่งหุบเหวมาร',
    requirements: { minAgeYears: 17 },
    weight: 38,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_destroy_blood_altar',
        text: 'บุกทำลายแท่นบูชาก่อนที่พิธีกรรมจะสมบูรณ์',
        difficulty: 50,
        primaryStat: 'mana',
        secondaryStat: 'str',
        combatCheck: true,
        shortTermPreview: 'ปะทะกับนักบวชภาคีทมิฬ',
        longTermPreview: 'กลายเป็นเป้าหมายของขุนพลมาร แต่ช่วยลดระดับภัยคุกคามโลก',
        successOutcome: {
          statChanges: { fame: 12, mana: 5, money: 220 },
          setFlags: ['foiled_demon_ritual'],
          worldChanges: { threatLevel: -5, publicSafety: 5 },
          scheduleConsequence: {
            delayMonths: 36,
            description: 'ภาคีทมิฬส่งแม่ทัพอสูรมาล้างแค้นคุณ',
            forcedEventId: 'isekai_chain_demon_2'
          },
          narrativeText: 'คุณฟันแท่นศิลาแตกเป็นเสี่ยงๆ และกวาดล้างสาวกภาคีทมิฬได้ก่อนที่รอยแยกมิติมารจะเปิดออก!'
        },
        failureOutcome: {
          statChanges: { hp: -22, stress: 10 },
          setFlags: ['foiled_demon_ritual'],
          scheduleConsequence: {
            delayMonths: 36,
            description: 'กลิ่นอายคำสาปมารดึงดูดแม่ทัพอสูรมาหาคุณ',
            forcedEventId: 'isekai_chain_demon_2'
          },
          narrativeText: 'แรงระเบิดจากวงเวททำให้คุณบาดเจ็บ แต่พิธีอัญเชิญก็ถูกขัดจังหวะลงได้สำเร็จ'
        }
      }
    ]
  },
  {
    id: 'isekai_chain_demon_2',
    title: 'การซุ่มโจมตีของอัศวินทมิฬแห่งหุบเหว',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_demon_cult',
    chainStep: 2,
    descriptionTemplate:
      'ท้องฟ้าเหนือเส้นทางที่ {playerName} เดินทางเปลี่ยนเป็นสีม่วงคล้ำ อัศวินทมิฬระดับขุนพลของภาคีมารปรากฏตัวขึ้นเพื่อสังหารคนที่ขัดขวางพิธีของพวกมัน',
    requirements: { minAgeYears: 19, prerequisiteFlags: ['foiled_demon_ritual'] },
    weight: 85,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_slay_dark_knight',
        text: 'ระเบิดพลังทั้งหมดเข้าห้ำหั่นกับอัศวินทมิฬแบบตัวต่อตัว',
        difficulty: 65,
        primaryStat: 'str',
        secondaryStat: 'mana',
        combatCheck: true,
        shortTermPreview: 'การต่อสู้เสี่ยงเป็นเสี่ยงตาย',
        longTermPreview: 'ยึดแก่นพลังมารและรู้ตำแหน่งป้อมปราการจอมมาร',
        successOutcome: {
          statChanges: { str: 6, mana: 6, fame: 18, money: 450 },
          setFlags: ['slain_abyss_commander'],
          scheduleConsequence: {
            delayMonths: 36,
            description: 'ศึกตัดสินชะตาทวีปกับขุนพลมารสูงสุด',
            forcedEventId: 'isekai_chain_demon_3'
          },
          narrativeText: 'คุณทะลวงเกราะทมิฬและบดขยี้แก่นวิญญาณของขุนพลอสูรลงได้ พร้อมยึดแผนที่ฐานทัพลับของพวกมันมา!'
        },
        failureOutcome: {
          statChanges: { hp: -32, vit: 2 },
          setFlags: ['slain_abyss_commander'],
          scheduleConsequence: {
            delayMonths: 36,
            description: 'การบุกโจมตีครั้งใหญ่ของกองทัพมาร',
            forcedEventId: 'isekai_chain_demon_3'
          },
          narrativeText: 'คุณบาดเจ็บหนักแต่ก็สามารถฝืนใช้กระบวนท่าก้นหีบขับไล่อัศวินทมิฬให้ล่าถอยไปได้'
        }
      }
    ]
  },
  {
    id: 'isekai_chain_demon_3',
    title: 'มหาสงครามปิดผนึกประตูหุบเหวมาร',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_demon_cult',
    chainStep: 3,
    descriptionTemplate:
      'กองทัพพันธมิตรแห่ง {kingdomName} บุกประชิดป้อมปราการทมิฬ {playerName} ได้รับเลือกให้เป็นหัวหอกบุกเข้าทำลายแก่นประตูมิติของจอมมาร!',
    requirements: { minAgeYears: 22, prerequisiteFlags: ['slain_abyss_commander'] },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_seal_abyss_gate',
        text: 'นำทัพหน้าบุกทะลวงและฟันทำลายแก่นประตูมาร',
        difficulty: 72,
        primaryStat: 'str',
        secondaryStat: 'mana',
        combatCheck: true,
        shortTermPreview: 'มหาศึกชี้ชะตาโลกต่างมิติ',
        longTermPreview: 'กอบกู้ทวีปเอลโดราและจารึกนามเป็นวีรชนในตำนาน',
        successOutcome: {
          statChanges: { fame: 35, money: 2000, str: 8, mana: 8, mood: 25 },
          setFlags: ['hero_who_sealed_abyss'],
          worldChanges: { threatLevel: -25, stability: 20, publicSafety: 20, economy: 15 },
          narrativeText: 'แก่นประตูมารแตกสลายพร้อมเสียงคำรามกึกก้อง ท้องฟ้าเหนือทวีปเอลโดรากลับมาสว่างไสว และนามของ {playerName} จะถูกขับขานไปชั่วกัลปาวสาน!'
        },
        failureOutcome: {
          statChanges: { hp: -40, fame: 15, money: 500 },
          worldChanges: { threatLevel: -10, stability: 5 },
          narrativeText: 'แม้คุณจะบาดเจ็บสาหัสจนต้องให้สหายพยุงออกจากสนามรบ แต่การสละเลือดเนื้อของคุณก็ช่วยให้กองทัพปิดผนึกประตูมารลงได้ในที่สุด'
        }
      }
    ]
  },

  // =====================================================
  // ISEKAI CHAIN 4: พันธสัญญาภูตบรรพกาล (3 Steps)
  // =====================================================
  {
    id: 'isekai_chain_spirit_1',
    title: 'ต้นไม้โลกที่เหี่ยวเฉาในป่าจันทรา',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_spirit_pact',
    chainStep: 1,
    descriptionTemplate:
      '{playerName} เดินทางผ่านใจกลางป่าโบราณและพบภูตแห่งพงไพรตัวน้อยที่กำลังร้องไห้ข้างรากไม้ศักดิ์สิทธิ์ที่ปนเปื้อนพิษคำสาป',
    requirements: { minAgeYears: 14 },
    weight: 40,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_purify_tree_root',
        text: 'ถ่ายทอดมานาบริสุทธิ์ของตนเพื่อชำระล้างพิษคำสาปให้รากไม้',
        difficulty: 38,
        primaryStat: 'mana',
        secondaryStat: 'sense',
        shortTermPreview: 'สูญเสียแรงกายเล็กน้อย แต่ได้รับความรักจากภูตธรรมชาติ',
        longTermPreview: 'เริ่มต้นสายพันธสัญญาราชันย์ภูต',
        successOutcome: {
          statChanges: { mana: 5, sense: 5, mood: 10 },
          setFlags: ['befriended_forest_spirit'],
          scheduleConsequence: {
            delayMonths: 30,
            description: 'ภูตพงไพรนำข่าวจากวิหารภูตบรรพกาลมาบอกคุณ',
            forcedEventId: 'isekai_chain_spirit_2'
          },
          narrativeText: 'รากไม้กลับมาผลิใบสีเขียวเรืองแสง ภูตน้อยบินวนรอบตัวคุณและมอบละอองพรแห่งพงไพรให้'
        }
      },
      {
        id: 'c_harvest_cursed_sap',
        text: 'เก็บยางไม้ต้องสาปไปขายให้นักเล่นแร่แปรธาตุในตลาดมืด',
        difficulty: 0,
        shortTermPreview: 'ได้เงิน 180 เหรียญ',
        longTermPreview: 'ภูตธรรมชาติโกรธแค้นและตัดโอกาสพันธสัญญา',
        successOutcome: {
          statChanges: { money: 180, luck: -5 },
          narrativeText: 'คุณเก็บวัตถุดิบหายากไปขายได้เงินก้อนหนึ่ง ท่ามกลางเสียงกรีดร้องของพงไพร'
        }
      }
    ]
  },
  {
    id: 'isekai_chain_spirit_2',
    title: 'บททดสอบแห่งทะเลสาบกระจกจันทรา',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_spirit_pact',
    chainStep: 2,
    descriptionTemplate:
      'ภูตน้อยนำทาง {playerName} มายังทะเลสาบศักดิ์สิทธิ์ที่ซ่อนอยู่ในมิติด้านหลังม่านหมอก ที่ซึ่งจิตวิญญาณแห่งธาตุทั้งสี่ปรากฏกายขึ้น',
    requirements: { minAgeYears: 16, prerequisiteFlags: ['befriended_forest_spirit'] },
    weight: 85,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_commune_elementals',
        text: 'ทำสมาธิเปิดจิตวิญญาณรับฟังเสียงของธาตุทั้งสี่',
        difficulty: 50,
        primaryStat: 'sense',
        secondaryStat: 'mana',
        shortTermPreview: 'ยกระดับการควบคุมเวทธาตุ',
        longTermPreview: 'เตรียมพร้อมสู่การทำพันธสัญญาราชันย์ภูต',
        successOutcome: {
          statChanges: { mana: 10, sense: 8, int: 4 },
          setFlags: ['spirit_lake_blessed'],
          grantSkillId: 'skill_elemental_magic',
          grantSkillExp: 65,
          scheduleConsequence: {
            delayMonths: 36,
            description: 'พิธีสวมมงกุฎผู้พิทักษ์แห่งภูตบรรพกาล',
            forcedEventId: 'isekai_chain_spirit_3'
          },
          narrativeText: 'ผืนน้ำในทะเลสาบส่องประกายสะท้อนดวงดาว มอบความเข้าใจในมนตราธรรมชาติอันลึกซึ้งแก่คุณ'
        }
      }
    ]
  },
  {
    id: 'isekai_chain_spirit_3',
    title: 'พันธสัญญานิรันดร์แห่งราชันย์ภูต',
    world: 'isekai',
    category: 'chain',
    chainId: 'chain_isekai_spirit_pact',
    chainStep: 3,
    descriptionTemplate:
      'ราชันย์ภูตแห่งทวีปเอลโดราได้ตื่นขึ้นจากนิทราพันปี และเลือก {playerName} เป็นผู้ถือครองพันธสัญญาแห่งธรรมชาติสูงสุด!',
    requirements: { minAgeYears: 19, prerequisiteFlags: ['spirit_lake_blessed'] },
    weight: 95,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_accept_spirit_crown',
        text: 'รับตราพันธสัญญาราชันย์ภูตและเครื่องประดับศักดิ์สิทธิ์',
        difficulty: 0,
        shortTermPreview: 'ได้รับเครื่องประดับระดับ A และเพิ่มพลังมานา/อายุขัย',
        longTermPreview: 'ธรรมชาติและวิญญาณธาตุคอยเกื้อหนุนคุณตลอดชีวิต',
        successOutcome: {
          statChanges: { mana: 14, sense: 10, luck: 10, hp: 20, mood: 20, stress: 5 },
          setFlags: ['arch_spirit_contractor'],
          grantEquipment: {
            id: 'eq_spirit_sovereign_ring',
            name: 'แหวนมรกตพฤกษาดารา',
            description: 'ของขวัญจากราชันย์ภูตที่ช่วยฟื้นฟูพลังชีวิตและเพิ่มอานุภาพเวทมนตร์มหาศาล',
            slot: 'accessory',
            rank: 'A',
            powerBonus: 95,
            statBonuses: { mana: 16, sense: 12, vit: 10 },
            value: 3800
          },
          narrativeText: 'สายลมอุ่นและกลีบดอกไม้เรืองแสงพัดโอบล้อมตัวคุณ บัดนี้คุณคือสหายผู้เป็นที่รักยิ่งของจิตวิญญาณแห่งโลก!'
        }
      }
    ]
  },

  // =====================================================
  // 28 STANDALONE ISEKAI EVENTS
  // =====================================================
  {
    id: 'isekai_past_life_dream',
    title: 'ความฝันถึงตึกระฟ้าและแสงไฟนีออน',
    world: 'isekai',
    category: 'childhood',
    descriptionTemplate: 'ในคืนเดือนมืด {playerName} ฝันเห็นภาพความทรงจำจากชาติก่อนในโลกยุคปัจจุบัน ทั้งเทคโนโลยี วิทยาศาสตร์ และความรู้ที่ไม่มีในโลกแฟนตาซีแห่งนี้',
    requirements: { minAgeYears: 4, maxAgeYears: 14 },
    weight: 32,
    cooldownMonths: 48,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_write_modern_knowledge',
        text: 'รีบตื่นขึ้นมาจดบันทึกหลักคณิตศาสตร์และวิทยาศาสตร์จากชาติก่อน',
        difficulty: 0,
        shortTermPreview: 'สติปัญญาพุ่งสูงขึ้นอย่างรวดเร็ว',
        longTermPreview: 'นำความรู้โลกเก่ามาประยุกต์ใช้กับเวทมนตร์และการค้า',
        successOutcome: {
          statChanges: { int: 7, sense: 3, mood: 5 },
          setFlags: ['recalled_modern_science'],
          narrativeText: 'การผสมผสานตรรกะจากโลกเดิมเข้ากับกฎของโลกใหม่ทำให้คุณเข้าใจโครงสร้างเวทมนตร์ได้ลึกซึ้งกว่าเด็กทั่วไปหลายเท่า'
        }
      },
      {
        id: 'c_let_past_go',
        text: 'ปล่อยวางอดีตและตั้งใจใช้ชีวิตใหม่ในฐานะชาว {kingdomName} เต็มตัว',
        difficulty: 0,
        shortTermPreview: 'จิตใจสงบและปรับตัวเข้ากับโลกใหม่ได้ดี',
        longTermPreview: 'ลดความสับสนทางจิตวิญญาณ',
        successOutcome: {
          statChanges: { mood: 10, vit: 3, luck: 3 },
          narrativeText: 'คุณสูดอากาศบริสุทธิ์ยามเช้าของต่างโลกและพร้อมเขียนเรื่องราวบทใหม่ด้วยสองมือของตนเอง'
        }
      }
    ]
  },
  {
    id: 'isekai_wandering_bard',
    title: 'กวีพเนจรผู้ขับขานตำนานผู้กล้า',
    world: 'isekai',
    category: 'childhood',
    descriptionTemplate: 'กวีพเนจรคนหนึ่งเดินทางมาถึง {cityName} และดีดพิณขับขานบทเพลงเรื่องราวของวีรชนผู้พิชิตเขาวงกตและมังกรโบราณ',
    requirements: { minAgeYears: 5, maxAgeYears: 13 },
    weight: 28,
    cooldownMonths: 36,
    choices: [
      {
        id: 'c_ask_bard_lores',
        text: 'เข้าไปซักถามเรื่องจุดอ่อนของสัตว์อสูรและแผนที่ทวีป',
        difficulty: 0,
        shortTermPreview: 'ได้ความรู้เรื่องโลกและดันเจี้ยน',
        longTermPreview: 'เตรียมความพร้อมก่อนเป็นนักผจญภัย',
        successOutcome: {
          statChanges: { int: 3, sense: 2, mood: 6 },
          narrativeText: 'กวีพเนจรเอ็นดูในความใฝ่รู้ของคุณ จึงเล่าเกร็ดความรู้เรื่องอสูรแต่ละสายพันธุ์ให้ฟังอย่างละเอียด'
        }
      },
      {
        id: 'c_dream_of_glory',
        text: 'กำหมัดแน่นตั้งปณิธานว่าสักวันกวีจะต้องแต่งเพลงสรรเสริญชื่อของคุณ',
        difficulty: 0,
        shortTermPreview: 'ปลุกพลังใจและความมุ่งมั่นในการฝึกซ้อม',
        longTermPreview: 'เพิ่มความแข็งแกร่งทางกาย',
        successOutcome: {
          statChanges: { str: 2, vit: 2, mood: 8 },
          narrativeText: 'บทเพลงแห่งวีรชนจุดประกายความฝันอันยิ่งใหญ่ในหัวใจวัยเยาว์ของคุณ'
        }
      }
    ]
  },
  {
    id: 'isekai_goblin_caravan_raid',
    title: 'ฝูงก๊อบลินซุ่มโจมตีขบวนเกวียนชาวบ้าน',
    world: 'isekai',
    category: 'dungeon',
    descriptionTemplate: 'บนถนนสายรอบนอก {cityName} ฝูงก๊อบลินติดอาวุธนับสิบตัวกระโจนออกจากพุ่มไม้เข้าล้อมขบวนเกวียนเสบียงของชาวบ้าน!',
    requirements: { minAgeYears: 14 },
    weight: 30,
    cooldownMonths: 24,
    choices: [
      {
        id: 'c_charge_goblins',
        text: 'ชักอาวุธพุ่งเข้าสังหารจ่าฝูงก๊อบลินเพื่อทำลายขวัญพวกมัน',
        difficulty: 35,
        primaryStat: 'str',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'ปะทะฝูงอสูรระดับต่ำเพื่อรับเงินรางวัลและค่าผลงาน',
        longTermPreview: 'สะสมผลงานนักผจญภัย',
        successOutcome: {
          statChanges: { money: 85, fame: 6, str: 2 },
          narrativeText: 'ทันทีที่คุณฟันจ่าฝูงก๊อบลินล้มลง พวกที่เหลือก็แตกตื่นวิ่งหนีเข้าป่าไป ชาวบ้านมอบสินน้ำใจให้คุณอย่างซาบซึ้ง'
        },
        failureOutcome: {
          statChanges: { hp: -15, money: 20 },
          narrativeText: 'คุณถูกคมลูกธนูของก๊อบลินบาดแขน แต่ทหารลาดตระเวนก็ตามมาสมทบขับไล่พวกมันไปได้'
        }
      },
      {
        id: 'c_cast_fire_scare',
        text: 'ร่ายเวทเพลิงสร้างกำแพงไฟสกัดกั้นไม่ให้พวกมันเข้าใกล้เกวียน',
        difficulty: 35,
        primaryStat: 'mana',
        secondaryStat: 'int',
        shortTermPreview: 'ใช้เวทมนตร์คุ้มกันขบวนเกวียนอย่างปลอดภัย',
        longTermPreview: 'เพิ่มความชำนาญเวทธาตุ',
        successOutcome: {
          statChanges: { mana: 3, fame: 6, money: 80 },
          grantSkillId: 'skill_elemental_magic',
          grantSkillExp: 35,
          narrativeText: 'เปลวเพลิงอันร้อนแรงเผาผลาญแนวหน้าของฝูงก๊อบลินจนพวกมันไม่กล้าบุกเข้ามาอีก!'
        },
        failureOutcome: {
          statChanges: { hp: -10, stress: 5 },
          narrativeText: 'มานาของคุณแปรปรวนทำให้ไฟลุกไหม้เกวียนไปบางส่วนก่อนที่ฝูงก๊อบลินจะหนีไป'
        }
      }
    ]
  },
  {
    id: 'isekai_alchemy_experiment',
    title: 'การทดลองปรุงโพชั่นสูตรดัดแปลง',
    world: 'isekai',
    category: 'training',
    descriptionTemplate: '{playerName} ได้รับสมุนไพรเรืองแสงจากดันเจี้ยนมาจำนวนหนึ่ง จึงทดลองตั้งหม้อต้มสกัดโพชั่นสูตรใหม่',
    requirements: { minAgeYears: 15 },
    weight: 26,
    cooldownMonths: 30,
    choices: [
      {
        id: 'c_brew_high_potion',
        text: 'ควบคุมอุณหภูมิด้วยมานาเพื่อสกัดโพชั่นฟื้นฟูบริสุทธิ์สูง',
        difficulty: 42,
        primaryStat: 'int',
        secondaryStat: 'mana',
        shortTermPreview: 'หากสำเร็จจะได้โพชั่นชั้นเลิศไว้ดื่มและขาย',
        longTermPreview: 'พัฒนาทักษะการแปรธาตุ',
        successOutcome: {
          statChanges: { hp: 15, vit: 2, money: 130, int: 2 },
          grantSkillId: 'skill_alchemy_craft',
          grantSkillExp: 45,
          narrativeText: 'น้ำยาสีทองอำพันส่งกลิ่นหอมสดชื่น คุณดื่มส่วนหนึ่งเพื่อบำรุงร่างกายและนำที่เหลือไปขายได้ราคาดี!'
        },
        failureOutcome: {
          statChanges: { hp: -8, money: -30 },
          narrativeText: 'หม้อต้มระเบิดเป็นควันดำคลุ้งไปทั่วห้อง ทำให้วัตถุดิบสูญเปล่าและหน้าดำไปทั้งวัน'
        }
      },
      {
        id: 'c_sell_raw_herbs',
        text: 'นำสมุนไพรสดไปขายให้ร้านขายยาโดยตรงเพื่อความชัวร์',
        difficulty: 0,
        shortTermPreview: 'ได้เงิน 60 เหรียญแน่นอน',
        longTermPreview: 'ไม่เสี่ยงหม้อต้มระเบิด',
        successOutcome: {
          statChanges: { money: 60, mood: -1 },
          narrativeText: 'ร้านขายยารับซื้อสมุนไพรสดของคุณไปในราคามาตรฐาน แม้จะแอบเสียดายที่ไม่ได้ลองปรุงยาเอง'
        }
      }
    ]
  },
  {
    id: 'isekai_wyvern_sky_terror',
    title: 'เงาปีกไวเวิร์นเหนือท้องฟ้าเมืองท่า',
    world: 'isekai',
    category: 'dungeon',
    descriptionTemplate: 'ไวเวิร์นเกล็ดเพลิงที่หลุดออกมาจากหุบเขาบินโฉบลงมาพ่นไฟใส่หอคอยระวังภัยของ {cityName} เสียงระฆังเตือนภัยดังก้อง!',
    requirements: { minAgeYears: 17 },
    weight: 25,
    cooldownMonths: 36,
    choices: [
      {
        id: 'c_shoot_ballista_magic',
        text: 'ขึ้นประจำปืนฉมวกยักษ์บนกำแพงเมืองแล้วอัดมานายิงสอยมันลงมา',
        difficulty: 55,
        primaryStat: 'sense',
        secondaryStat: 'mana',
        combatCheck: true,
        shortTermPreview: 'ดวลความแม่นยำกับอสูรเวหา',
        longTermPreview: 'ได้รับเงินรางวัลค่าหัวและชื่อเสียงสูง',
        successOutcome: {
          statChanges: { money: 320, fame: 15, sense: 3, mood: 12 },
          worldChanges: { publicSafety: 4 },
          narrativeText: 'ศรเหล็กอาบมานาพุ่งเจาะทะลุปีกไวเวิร์นจนร่วงลงมากระแทกพื้น ก่อนที่คุณจะตามไปเผด็จศึกได้อย่างงดงาม!'
        },
        failureOutcome: {
          statChanges: { hp: -22, stress: 8 },
          narrativeText: 'เปลวไฟของไวเวิร์นเผาทำลายหอคอยจนคุณต้องกระโดดหลบลงมาได้รับบาดเจ็บ'
        }
      },
      {
        id: 'c_evacuate_citizens_wyvern',
        text: 'ช่วยทหารรักษาการณ์พาชาวเมืองหลบเข้าอุโมงค์ใต้ดิน',
        difficulty: 25,
        primaryStat: 'agi',
        shortTermPreview: 'ลดความสูญเสียของพลเรือน',
        longTermPreview: 'ได้รับคำชมจากกองทัพเมือง',
        successOutcome: {
          statChanges: { fame: 7, mood: 6, vit: 2 },
          narrativeText: 'คุณช่วยพาเด็กและคนชราเข้าที่กำบังได้ทันก่อนที่หน่วยอัศวินหลวงจะมาขับไล่ไวเวิร์นไป'
        }
      }
    ]
  },
  {
    id: 'isekai_magic_tower_thesis',
    title: 'การค้นพบวงจรเวทบทใหม่ในหอสมุดศิลา',
    world: 'isekai',
    category: 'career',
    descriptionTemplate: 'ขณะค้นคว้าตำราในหอคอยเวทมนตร์ {playerName} สังเกตเห็นช่องโหว่ของสูตรร่ายเวทแบบดั้งเดิมที่สามารถปรับปรุงให้ร่ายเร็วขึ้นเท่าตัว',
    requirements: { minAgeYears: 16, minStats: { int: 30, mana: 25 } },
    weight: 26,
    cooldownMonths: 42,
    choices: [
      {
        id: 'c_publish_magic_thesis',
        text: 'เขียนงานวิจัยนำเสนอต่อสภามหาปราชญ์แห่งหอคอย',
        difficulty: 48,
        primaryStat: 'int',
        secondaryStat: 'mana',
        shortTermPreview: 'รับทุนวิจัย 280 เหรียญและชื่อเสียงในวงการเวท',
        longTermPreview: 'ยกระดับทักษะอักขระรูนและเวทมนตร์',
        successOutcome: {
          statChanges: { int: 5, mana: 5, fame: 12, money: 280 },
          grantSkillId: 'skill_ancient_runes',
          grantSkillExp: 50,
          narrativeText: 'สภามหาปราชญ์ทึ่งในทฤษฎีลดทอนบทร่ายของคุณ และมอบทุนวิจัยก้อนใหญ่พร้อมจารึกชื่อคุณเป็นผู้คิดค้น!'
        },
        failureOutcome: {
          statChanges: { int: 2, stress: 6 },
          narrativeText: 'การสาธิตเกิดข้อผิดพลาดเล็กน้อยทำให้สภาขอให้คุณกลับไปปรับปรุงข้อมูลเพิ่มเติม'
        }
      },
      {
        id: 'c_keep_secret_spell',
        text: 'เก็บไว้เป็นเคล็ดวิชาลับเฉพาะตัวเพื่อใช้ในการต่อสู้จริง',
        difficulty: 0,
        shortTermPreview: 'เพิ่มพลังมานาและประสาทสัมผัสโดยตรง',
        longTermPreview: 'ศัตรูคาดเดาจังหวะร่ายเวทของคุณไม่ได้',
        successOutcome: {
          statChanges: { mana: 6, sense: 4, fame: -2, stress: 4 },
          grantSkillId: 'skill_elemental_magic',
          grantSkillExp: 45,
          narrativeText: 'คุณฝึกฝนการร่ายเวทฉับไวเงียบๆ จนกลายเป็นไพ่ตายที่ไร้ผู้ใดล่วงรู้ แม้จะห่างเหินจากแวดวงวิชาการของหอคอย'
        }
      }
    ]
  },
  {
    id: 'isekai_dwarven_master_smith',
    title: 'นายช่างคนแคระแห่งขุนเขาอัคคี',
    world: 'isekai',
    category: 'random_life',
    descriptionTemplate: 'ปรมาจารย์ช่างตีเหล็กเผ่าคนแคระเดินทางมาตั้งเตาหลอมชั่วคราวใน {cityName} และเสนอตีอาวุธเสริมแร่มิธริลให้ผู้ที่มีแร่หรือเงินทุนเพียงพอ',
    requirements: { minAgeYears: 16, minStats: { money: 250 } },
    weight: 24,
    cooldownMonths: 48,
    choices: [
      {
        id: 'c_commission_weapon_upgrade',
        text: 'จ่าย 250 เหรียญและช่วยตีเหล็กร่วมกับนายช่างคนแคระ',
        requirements: { minMoney: 250 },
        difficulty: 35,
        primaryStat: 'str',
        shortTermPreview: 'จ่าย 250 เหรียญ เพิ่มพลังกายและได้ยุทธภัณฑ์ชั้นดี',
        longTermPreview: 'เพิ่มพลังรบในการลงดันเจี้ยน',
        successOutcome: {
          statChanges: { money: -250, str: 5, vit: 3, mood: 10 },
          grantEquipment: {
            id: 'eq_dwarven_runed_blade',
            name: 'ศัสตราเหล็กกล้าคนแคระสลักรูนอัคคี',
            description: 'ตีขึ้นด้วยไฟภูเขาไฟและค้อนของปรมาจารย์คนแคระ คมกริบและทนทานเป็นเลิศ',
            slot: 'weapon',
            rank: 'C',
            powerBonus: 55,
            statBonuses: { str: 8, vit: 5 },
            value: 900
          },
          narrativeText: 'นายช่างคนแคระหัวเราะชอบใจในแรงหวดค้อนของคุณ และมอบศัสตราชั้นยอดที่เพิ่งชุบน้ำเสร็จหมาดๆ ให้!'
        },
        failureOutcome: {
          statChanges: { money: -250, str: 3 },
          narrativeText: 'แม้การหลอมรูนจะไม่สมบูรณ์เต็มร้อย แต่คุณก็ได้อาวุธที่แข็งแกร่งกว่าเดิมและได้ฝึกกำลังแขน'
        }
      },
      {
        id: 'c_drink_ale_with_dwarf',
        text: 'ชวนนายช่างคนแคระดื่มสุราข้าวหมักและแลกเปลี่ยนเรื่องเล่า (จ่าย 30)',
        difficulty: 0,
        shortTermPreview: 'ได้มิตรภาพและเคล็ดลับการดูแร่',
        longTermPreview: 'เพิ่มความรู้และอารมณ์ดี',
        successOutcome: {
          statChanges: { money: -30, mood: 10, int: 2, vit: 2 },
          narrativeText: 'คนแคระถูกคอคุณอย่างมากและสอนวิธีสังเกตแร่เวทมนตร์แท้ในดันเจี้ยนให้ตลอดทั้งคืน'
        }
      }
    ]
  },
  {
    id: 'isekai_elven_forest_border',
    title: 'ความตึงเครียดที่แนวพรมแดนป่าเอลฟ์',
    world: 'isekai',
    category: 'world_crisis',
    descriptionTemplate: 'คนตัดไม้ของมนุษย์รุกล้ำเข้าไปในเขตป่าจันทราสีเงิน จนหน่วยลาดตระเวนเผ่าเอลฟ์ยกธนูขึ้นปิดล้อม หวุดหวิดจะเกิดการปะทะนองเลือด',
    requirements: { minAgeYears: 18 },
    weight: 22,
    cooldownMonths: 60,
    choices: [
      {
        id: 'c_mediate_elves_humans',
        text: 'ก้าวออกเป็นคนกลางเจรจาแบ่งแนวเขตและชดเชยด้วยต้นกล้าเวทมนตร์',
        difficulty: 45,
        primaryStat: 'int',
        secondaryStat: 'fame',
        shortTermPreview: 'ยุติความขัดแย้งระหว่างเผ่าพันธุ์',
        longTermPreview: 'ลดความตึงเครียดสงครามและได้รับความเคารพจากทั้งสองเผ่า',
        successOutcome: {
          statChanges: { fame: 14, int: 3, mood: 10 },
          grantSkillId: 'skill_diplomacy',
          grantSkillExp: 45,
          worldChanges: { warTension: -8, stability: 6 },
          narrativeText: 'ข้อตกลงที่ให้เกียรติธรรมชาติของคุณทำให้หัวหน้าหน่วยเอลฟ์ยอมลดคันธนูลง สันติภาพชายแดนกลับคืนมาอีกครั้ง'
        },
        failureOutcome: {
          statChanges: { hp: -10, stress: 8 },
          worldChanges: { warTension: 4 },
          narrativeText: 'การเจรจาล้มเหลวและเกิดการปะทะย่อยๆ ขึ้นก่อนที่ทั้งสองฝ่ายจะถอยทัพแยกย้ายกันไป'
        }
      },
      {
        id: 'c_stand_with_guards',
        text: 'ตั้งแนวโล่คุ้มกันพาคนตัดไม้ถอยกลับเข้าเขตเมืองอย่างปลอดภัย',
        difficulty: 35,
        primaryStat: 'vit',
        shortTermPreview: 'ช่วยชีวิตชาวบ้านออกมาได้ครบทุกคน',
        longTermPreview: 'เพิ่มความแข็งแกร่งในการป้องกัน',
        successOutcome: {
          statChanges: { vit: 3, fame: 6 },
          narrativeText: 'คุณคุ้มกันชาวบ้านถอยร่นออกมาโดยไม่มีใครได้รับบาดเจ็บ'
        }
      }
    ]
  },
  {
    id: 'isekai_labyrinth_stampede',
    title: 'คลื่นอสูรทะลักจากเขาวงกตใต้ดิน (Monster Stampede)',
    world: 'isekai',
    category: 'world_crisis',
    descriptionTemplate: 'จำนวนสัตว์อสูรในเขาวงกตใต้เมือง {cityName} เพิ่มสูงเกินขีดจำกัดจนพวกมันกรูกันขึ้นมาสู่พื้นผิว! สมาคมนักผจญภัยประกาศระดมพลฉุกเฉิน!',
    requirements: { minAgeYears: 16 },
    weight: 26,
    cooldownMonths: 48,
    choices: [
      {
        id: 'c_hold_frontline_gate',
        text: 'เข้าร่วมแนวหน้าสกัดคลื่นอสูรที่หน้าประตูดันเจี้ยน',
        difficulty: 58,
        primaryStat: 'str',
        secondaryStat: 'vit',
        combatCheck: true,
        shortTermPreview: 'ศึกใหญ่ที่ได้ทั้งเงินรางวัล ชื่อเสียง และผลงานเลื่อนแรงก์',
        longTermPreview: 'ปกป้องเมืองจากการล่มสลาย',
        successOutcome: {
          statChanges: { money: 450, fame: 20, str: 4, vit: 4 },
          worldChanges: { dungeonActivity: -12, publicSafety: 10, stability: 6 },
          narrativeText: 'คุณยืนหยัดฟาดฟันฝูงอสูรตั้งแต่พลบค่ำจนรุ่งสาง ซากอสูรกองพะเนินเบื้องหน้าคือเครื่องพิสูจน์ความแข็งแกร่งของคุณ!'
        },
        failureOutcome: {
          statChanges: { hp: -30, money: 100, fame: 6 },
          worldChanges: { publicSafety: -5 },
          narrativeText: 'คลื่นอสูรโถมเข้าใส่จนแนวป้องกันแตกพ่าย คุณได้รับบาดเจ็บหนักแต่ก็รอดชีวิตมาได้จนกองทัพหลวงเข้าควบคุมสถานการณ์'
        }
      },
      {
        id: 'c_supply_potions_rear',
        text: 'ทำหน้าที่แนวหลังคอยส่งเสบียงและปฐมพยาบาลผู้บาดเจ็บ',
        difficulty: 30,
        primaryStat: 'int',
        shortTermPreview: 'ปลอดภัยกว่าและได้รับค่าตอบแทนจากสมาคม',
        longTermPreview: 'ช่วยรักษาชีวิตนักผจญภัยจำนวนมาก',
        successOutcome: {
          statChanges: { money: 160, fame: 8, int: 2 },
          grantSkillId: 'skill_first_aid',
          grantSkillExp: 40,
          narrativeText: 'การจัดการเสบียงและการปฐมพยาบาลที่รวดเร็วของคุณช่วยให้แนวหน้ายืนหยัดต้านทานอสูรได้จนจบศึก'
        }
      }
    ]
  },
  {
    id: 'isekai_noble_duel_honor',
    title: 'การท้าดวลดาบศักดิ์ศรีของขุนนางหนุ่ม',
    world: 'isekai',
    category: 'random_life',
    descriptionTemplate: 'บุตรชายขุนนางผู้หยิ่งยโสใน {cityName} ไม่พอใจที่ {playerName} ได้รับความชื่นชมเกินหน้า จึงโยนถุงมือท้าดวลดาบด้วยเกียรติแห่งอัศวิน',
    requirements: { minAgeYears: 16, maxAgeYears: 35 },
    weight: 24,
    cooldownMonths: 48,
    choices: [
      {
        id: 'c_duel_disarm_noble',
        text: 'รับคำท้าและใช้เพลงดาบปลดอาวุธเขาอย่างสง่างามโดยไม่ทำร้ายถึงชีวิต',
        difficulty: 48,
        primaryStat: 'agi',
        secondaryStat: 'str',
        combatCheck: true,
        shortTermPreview: 'ชนะใจฝูงชนโดยไม่สร้างความแค้นถึงตายกับตระกูลขุนนาง',
        longTermPreview: 'เพิ่มชื่อเสียงและทักษะวิชาดาบ',
        successOutcome: {
          statChanges: { fame: 12, agi: 3, money: 150, mood: 10 },
          grantSkillId: 'skill_swordsmanship',
          grantSkillExp: 45,
          narrativeText: 'เพียงสามกระบวนท่า ดาบของขุนนางหนุ่มก็ปลิวปักพื้น! ความเมตตาและฝีมืออันเหนือชั้นของคุณทำให้บิดาของเขายอมมอบรางวัลขอขมา'
        },
        failureOutcome: {
          statChanges: { hp: -15, fame: -5, mood: -6 },
          narrativeText: 'ดาบเวทมนตร์ราคาแพงของอีกฝ่ายสร้างบาดแผลให้คุณจนกรรมการต้องยุติการประลอง'
        }
      },
      {
        id: 'c_decline_tactfully',
        text: 'ใช้วาทศิลป์ยกย่องตระกูลของเขาเพื่อหลีกเลี่ยงการปะทะที่ไม่จำเป็น',
        difficulty: 35,
        primaryStat: 'int',
        shortTermPreview: 'รักษาความสงบโดยไม่ต้องเสี่ยงเจ็บตัว',
        longTermPreview: 'ฝึกการทูตในสังคมชนชั้นสูง',
        successOutcome: {
          statChanges: { int: 3, mood: 4 },
          grantSkillId: 'skill_diplomacy',
          grantSkillExp: 30,
          narrativeText: 'คำพูดอันชาญฉลาดของคุณทำให้อีกฝ่ายได้หน้าและยอมเก็บถุงมือกลับไปอย่างพึงพอใจ'
        }
      }
    ]
  },
  {
    id: 'isekai_cursed_grimoire',
    title: 'คัมภีร์เวทต้องห้ามในตลาดมืด',
    world: 'isekai',
    category: 'training',
    descriptionTemplate: 'พ่อค้าในตรอกเงามืดของ {cityName} กระซิบเสนอขายคัมภีร์ปกหนังสีดำที่บันทึกเวทมนตร์โบราณอันทรงพลังแต่แฝงกลิ่นอายคำสาป',
    requirements: { minAgeYears: 17, minStats: { money: 120 } },
    weight: 22,
    cooldownMonths: 60,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_study_grimoire_carefully',
        text: 'ซื้อคัมภีร์ (120 เหรียญ) และกางวงเวทชำระล้างก่อนศึกษาเนื้อหา',
        difficulty: 52,
        primaryStat: 'int',
        secondaryStat: 'mana',
        shortTermPreview: 'แลกเงิน 120 เหรียญกับพลังเวทที่เพิ่มขึ้นอย่างมาก',
        longTermPreview: 'เข้าใจศาสตร์อักขระโบราณ',
        successOutcome: {
          statChanges: { money: -120, mana: 10, int: 6 },
          grantSkillId: 'skill_ancient_runes',
          grantSkillExp: 55,
          narrativeText: 'คุณสลายคำสาปที่ซ่อนอยู่และดูดซับแก่นความรู้เวทโบราณมาเป็นของตนได้อย่างปลอดภัย!'
        },
        failureOutcome: {
          statChanges: { money: -120, hp: -20, stress: 15, mana: 4 },
          narrativeText: 'ไอมืดจากหน้ากระดาษกัดกินพลังชีวิตของคุณก่อนที่คุณจะรีบเผาคัมภีร์ทิ้ง แต่ก็ยังได้ความรู้ติดตัวมาบางส่วน'
        }
      },
      {
        id: 'c_report_inquisition',
        text: 'แจ้งหน่วยผู้ตรวจการหอคอยเวทให้มายึดคัมภีร์ต้องห้าม',
        difficulty: 0,
        shortTermPreview: 'ได้รับเงินรางวัลนำจับ 100 เหรียญและชื่อเสียง',
        longTermPreview: 'เพิ่มความปลอดภัยของเมือง',
        successOutcome: {
          statChanges: { money: 100, fame: 6, stress: 4 },
          worldChanges: { publicSafety: 3 },
          narrativeText: 'หน่วยผู้ตรวจการเวทมนตร์เข้าจับกุมพ่อค้าตลาดมืดและสอบปากคำคุณอย่างละเอียด ก่อนมอบรางวัลนำจับแก่คุณ'
        }
      }
    ]
  },
  {
    id: 'isekai_border_war_draft',
    title: 'กลองศึกกึกก้องที่พรมแดนอาณาจักร',
    world: 'isekai',
    category: 'world_crisis',
    descriptionTemplate: 'จักรวรรดิเพื่อนบ้านเคลื่อนทัพประชิดชายแดน {kingdomName} ราชสำนักประกาศระดมพลนักรบและนักเวทเข้าร่วมศึกป้องกันพรมแดน!',
    requirements: { minAgeYears: 18 },
    weight: 22,
    cooldownMonths: 60,
    choices: [
      {
        id: 'c_join_vanguard_war',
        text: 'อาสาออกศึกในหน่วยจู่โจมแนวหน้าเพื่อเกียรติยศและบำเหน็จศึก',
        difficulty: 60,
        primaryStat: 'str',
        secondaryStat: 'vit',
        combatCheck: true,
        shortTermPreview: 'เสี่ยงอันตรายในสมรภูมิใหญ่ แต่ผลตอบแทนสูงลิ่ว',
        longTermPreview: 'สร้างความดีความชอบทางทหารและลดความตึงเครียดสงคราม',
        successOutcome: {
          statChanges: { money: 550, fame: 22, str: 5, vit: 4 },
          worldChanges: { warTension: -15, stability: 10 },
          narrativeText: 'ผลงานการบุกทะลวงค่ายข้าศึกของคุณช่วยให้กองทัพหลวงคว้าชัยชนะเด็ดขาด!'
        },
        failureOutcome: {
          statChanges: { hp: -35, money: 120, stress: 12 },
          narrativeText: 'สมรภูมิโหดร้ายกว่าที่คิด คุณได้รับบาดเจ็บจากห่าธนูเวทและถูกส่งตัวกลับมารักษาที่แนวหลัง'
        }
      },
      {
        id: 'c_war_logistics_support',
        text: 'ร่วมจัดส่งเสบียงและยุทธปัจจัยสนับสนุนกองทัพจากแนวหลัง',
        difficulty: 30,
        primaryStat: 'int',
        shortTermPreview: 'ทำกำไรจากการค้าเสบียงกองทัพและปลอดภัยกว่า',
        longTermPreview: 'ช่วยพยุงเศรษฐกิจยามสงคราม',
        successOutcome: {
          statChanges: { money: 240, int: 3, fame: 6 },
          worldChanges: { economy: 4 },
          narrativeText: 'การบริหารขบวนเสบียงที่แม่นยำของคุณช่วยให้ทหารแนวหน้ามีอาหารและยารักษาเพียงพอตลอดศึก'
        }
      }
    ]
  },
  {
    id: 'isekai_healing_saint_visit',
    title: 'ขบวนจาริกของนักบุญหญิงแห่งวิหารแสง',
    world: 'isekai',
    category: 'random_life',
    descriptionTemplate: 'นักบุญหญิงผู้มีพลังเวทศักดิ์สิทธิ์เดินทางมาเยือน {cityName} เพื่อประทานพรและรักษาบาดแผลเรื้อรังให้แก่ประชาชน',
    requirements: { minAgeYears: 12 },
    weight: 22,
    cooldownMonths: 60,
    choices: [
      {
        id: 'c_receive_holy_blessing',
        text: 'เข้าแถวรอรับพรชำระล้างความเหนื่อยล้าและบาดแผล',
        difficulty: 0,
        shortTermPreview: 'ฟื้นฟู HP และสภาพจิตใจอย่างมาก',
        longTermPreview: 'เพิ่มโชคชะตาและความแข็งแรง',
        successOutcome: {
          statChanges: { hp: 25, mood: 15, stress: -15, luck: 4, fame: -1 },
          narrativeText: 'หลังยืนต่อแถวร่วมกับชาวบ้านอย่างเรียบง่าย แสงสีขาวอบอุ่นจากฝ่ามือของนักบุญหญิงก็ช่วยสมานบาดแผลและเติมเต็มพลังชีวิตให้คุณ'
        }
      },
      {
        id: 'c_guard_saint_procession',
        text: 'อาสาช่วยอัศวินวิหารคุ้มกันขบวนจาริกจากผู้ไม่หวังดี',
        difficulty: 40,
        primaryStat: 'sense',
        secondaryStat: 'str',
        shortTermPreview: 'ได้รับคำอวยพรพิเศษและชื่อเสียง',
        longTermPreview: 'สร้างสายสัมพันธ์กับวิหารศักดิ์สิทธิ์',
        successOutcome: {
          statChanges: { fame: 10, mana: 4, luck: 5, money: 100 },
          narrativeText: 'คุณสกัดกั้นผู้ลอบก่อกวนได้ทันท่วงที นักบุญหญิงจึงมอบเครื่องรางอวยพรพิเศษให้คุณเป็นการตอบแทน'
        }
      }
    ]
  },
  {
    id: 'isekai_ancient_dungeon_map',
    title: 'แผนที่หนังแกะสู่ห้องลับใต้เขาวงกต',
    world: 'isekai',
    category: 'dungeon',
    descriptionTemplate: 'นักผจญภัยชราที่เกษียณแล้วในโรงเตี๊ยมขายแผนที่ห้องสมบัติลับที่เขาวาดไว้สมัยหนุ่มๆ ให้ {playerName} ในราคา 100 เหรียญ',
    requirements: { minAgeYears: 16, minStats: { money: 100 } },
    weight: 25,
    cooldownMonths: 48,
    choices: [
      {
        id: 'c_buy_map_explore',
        text: 'ซื้อแผนที่ (100 เหรียญ) แล้วออกสำรวจห้องลับในดันเจี้ยนทันที',
        difficulty: 48,
        primaryStat: 'sense',
        secondaryStat: 'agi',
        shortTermPreview: 'ปลดกับดักโบราณเพื่อชิงหีบสมบัติ',
        longTermPreview: 'โอกาสได้ทองคำและชื่อเสียงนักสำรวจ',
        successOutcome: {
          statChanges: { money: 380, sense: 4, fame: 8, mood: 12 },
          narrativeText: 'แผนที่นั้นเป็นของจริง! คุณปลดกลไกประตูกลและพบหีบเหรียญทองโบราณที่ถูกซ่อนไว้นับร้อยปี!'
        },
        failureOutcome: {
          statChanges: { money: -100, hp: -16 },
          narrativeText: 'ห้องลับถล่มลงมาไปนานแล้ว แถมคุณยังเหยียบโดนกับดักลูกดอกพิษระหว่างทางกลับ'
        }
      },
      {
        id: 'c_decline_old_map',
        text: 'ปฏิเสธเพราะเกรงว่าจะเป็นแผนที่ปลอมหลอกเอาค่าเหล้า',
        difficulty: 0,
        shortTermPreview: 'ไม่เสียเงิน 100 เหรียญ',
        longTermPreview: 'ปลอดภัยไว้ก่อน',
        successOutcome: {
          statChanges: { int: 1, mood: -1 },
          narrativeText: 'คุณเลือกเก็บเหรียญทองไว้ในถุงเงินอย่างระมัดระวัง แม้จะอดสงสัยไม่ได้ว่าสมบัติในแผนที่มีอยู่จริงหรือไม่'
        }
      }
    ]
  },
  {
    id: 'isekai_mana_storm_phenomenon',
    title: 'ปรากฏการณ์พายุมานาดาราตก',
    world: 'isekai',
    category: 'training',
    descriptionTemplate: 'ค่ำคืนนี้ท้องฟ้าเหนือ {kingdomName} เกิดปรากฏการณ์พายุละอองมานาเข้มข้นสูงสุดในรอบทศวรรษ!',
    requirements: { minAgeYears: 12 },
    weight: 24,
    cooldownMonths: 60,
    choices: [
      {
        id: 'c_absorb_mana_storm',
        text: 'ขึ้นไปนั่งสมาธิบนยอดหอคอยเพื่อดูดซับมานาจากฟากฟ้าโดยตรง',
        difficulty: 45,
        primaryStat: 'mana',
        secondaryStat: 'vit',
        shortTermPreview: 'ขยายความจุมานาอย่างก้าวกระโดด',
        longTermPreview: 'ยกระดับขีดจำกัดพลังเวท',
        successOutcome: {
          statChanges: { mana: 10, sense: 4, mood: 10 },
          grantSkillId: 'skill_elemental_magic',
          grantSkillExp: 45,
          narrativeText: 'ละอองแสงดาราไหลบ่าเข้าสู่วงจรเวทในร่างของคุณ ขยายขีดจำกัดมานาให้กว้างขวางขึ้นอย่างน่าอัศจรรย์!'
        },
        failureOutcome: {
          statChanges: { hp: -14, mana: 3, stress: 6 },
          narrativeText: 'กระแสมานาที่เชี่ยวกรากเกินไปทำให้เส้นเลือดฝอยของคุณปวดร้าว แต่ก็ยังซึมซับพลังไว้ได้บางส่วน'
        }
      },
      {
        id: 'c_temper_body_in_storm',
        text: 'ฝึกรำดาบและโคจรปราณออร่าท่ามกลางแรงกดดันของพายุมานา',
        difficulty: 40,
        primaryStat: 'str',
        secondaryStat: 'vit',
        shortTermPreview: 'หลอมรวมมานาเข้ากับกล้ามเนื้อและปราณ',
        longTermPreview: 'เพิ่มทักษะปราณออร่า',
        successOutcome: {
          statChanges: { str: 5, vit: 4, mana: 3 },
          grantSkillId: 'skill_aura_reinforcement',
          grantSkillExp: 45,
          narrativeText: 'คมดาบของคุณเปล่งประกายออร่าสีทองตัดผ่านกระแสลมมานาได้อย่างทรงพลัง!'
        }
      }
    ]
  },
  {
    id: 'isekai_monster_taming_cub',
    title: 'ลูกกริฟฟอนพลัดหลงจากรังบนหน้าผา',
    world: 'isekai',
    category: 'random_life',
    descriptionTemplate: 'ระหว่างเดินทางผ่านหุบเขา {playerName} พบลูกกริฟฟอนขนสีเงินที่ปีกบาดเจ็บจากการตกหน้าผาและกำลังขู่ฟ่อด้วยความหวาดกลัว',
    requirements: { minAgeYears: 15 },
    weight: 20,
    cooldownMonths: 72,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_tame_griffon',
        text: 'แบ่งเนื้อแห้งและใช้มานาอ่อนโยนรักษาปีกเพื่อผูกพันธะสัตว์อสูรรับใช้',
        difficulty: 50,
        primaryStat: 'sense',
        secondaryStat: 'luck',
        shortTermPreview: 'เสี่ยงถูกจะงอยปากจิก แต่มีโอกาสได้สัตว์ขี่ในตำนาน',
        longTermPreview: 'เพิ่มความคล่องตัวและชื่อเสียงอย่างมาก',
        successOutcome: {
          statChanges: { agi: 7, fame: 14, mood: 16 },
          setFlags: ['tamed_silver_griffon'],
          narrativeText: 'ลูกกริฟฟอนยอมซบหัวลงกับฝ่ามือของคุณ และเติบโตขึ้นเป็นพาหนะคู่ใจแห่งเวหา!'
        },
        failureOutcome: {
          statChanges: { hp: -12, sense: 2 },
          narrativeText: 'แม่กริฟฟอนบินโฉบลงมาส่งเสียงคำรามขู่แล้วคาบลูกของมันบินกลับขึ้นยอดผาไป'
        }
      },
      {
        id: 'c_leave_griffon_safe',
        text: 'วางอาหารไว้ห่างๆ แล้วถอยออกมาเพื่อไม่ให้แม่กริฟฟอนเข้าใจผิด',
        difficulty: 0,
        shortTermPreview: 'ปลอดภัยและได้ความสบายใจ',
        longTermPreview: 'ไม่เสี่ยงปะทะอสูรระดับสูง',
        successOutcome: {
          statChanges: { mood: 5, sense: 2, fame: -1 },
          narrativeText: 'แม่กริฟฟอนบินลงมารับลูกของมันไปพร้อมหันมามองคุณด้วยสายตาขอบคุณ แม้คุณจะพลาดโอกาสผูกพันธะกับสัตว์อสูรในตำนาน'
        }
      }
    ]
  },
  {
    id: 'isekai_guild_tax_dispute',
    title: 'ข้อพิพาทภาษีหินเวทระหว่างหอการค้ากับสมาคม',
    world: 'isekai',
    category: 'career',
    descriptionTemplate: 'ขุนนางกรมคลังแห่ง {cityName} ประกาศขึ้นภาษีแก่นเวทอสูรอย่างกะทันหัน ทำให้นักผจญภัยและพ่อค้ารวมตัวประท้วงหน้าศาลาว่าการ',
    requirements: { minAgeYears: 18 },
    weight: 22,
    cooldownMonths: 48,
    choices: [
      {
        id: 'c_negotiate_tax_reform',
        text: 'เป็นตัวแทนยื่นข้อเสนอลดภาษีแลกกับการเพิ่มโควตาลาดตระเวนรอบเมือง',
        difficulty: 45,
        primaryStat: 'int',
        secondaryStat: 'fame',
        shortTermPreview: 'สร้างทางออกที่ทุกฝ่ายได้ประโยชน์',
        longTermPreview: 'เศรษฐกิจและเสถียรภาพของเมืองดีขึ้น',
        successOutcome: {
          statChanges: { fame: 12, int: 3, money: 150 },
          grantSkillId: 'skill_diplomacy',
          grantSkillExp: 40,
          worldChanges: { economy: 6, stability: 5 },
          narrativeText: 'ข้อเสนออันชาญฉลาดของคุณได้รับการอนุมัติ ทั้งสมาคมและหอการค้าต่างยกย่องคุณเป็นเสียงเดียวกัน'
        },
        failureOutcome: {
          statChanges: { stress: 8, fame: -3 },
          narrativeText: 'การเจรจาตึงเครียดและยืดเยื้อโดยยังหาข้อสรุปที่พอใจทุกฝ่ายไม่ได้'
        }
      },
      {
        id: 'c_profit_from_shortage',
        text: 'ฉวยจังหวะที่ตลาดชะงักงันกว้านซื้อหินเวทมาเก็งกำไร',
        difficulty: 40,
        primaryStat: 'int',
        secondaryStat: 'luck',
        shortTermPreview: 'ทำกำไรก้อนงามจากส่วนต่างราคา',
        longTermPreview: 'เพิ่มความมั่งคั่งส่วนตัว',
        successOutcome: {
          statChanges: { money: 280, int: 2 },
          grantSkillId: 'skill_finance',
          grantSkillExp: 35,
          narrativeText: 'คุณปล่อยขายหินเวทในจังหวะที่ราคาพุ่งสูงสุด กวาดเหรียญทองเข้ากระเป๋าได้อย่างงดงาม'
        }
      }
    ]
  },
  {
    id: 'isekai_royal_banquet_assassin',
    title: 'คมมีดสังหารกลางงานเลี้ยงฉลองชัย',
    world: 'isekai',
    category: 'random_life',
    descriptionTemplate: 'ในงานเลี้ยงต้อนรับทูตต่างแดน ณ นครหลวง {cityName} คนรินสุราคนหนึ่งชักกริชอาบเวทเงาพุ่งเข้าใส่ขุนนางชั้นผู้ใหญ่!',
    requirements: { minAgeYears: 18 },
    weight: 22,
    cooldownMonths: 60,
    choices: [
      {
        id: 'c_intercept_assassin',
        text: 'พุ่งเข้าสกัดคมกริชและรวบตัวมือสังหารในพริบตา',
        difficulty: 52,
        primaryStat: 'agi',
        secondaryStat: 'sense',
        combatCheck: true,
        shortTermPreview: 'ช่วยชีวิตขุนนางชั้นผู้ใหญ่ต่อหน้าแขกบ้านแขกเมือง',
        longTermPreview: 'ได้รับบำเหน็จและเกียรติยศสูง',
        successOutcome: {
          statChanges: { money: 350, fame: 16, agi: 3, sense: 3 },
          worldChanges: { stability: 4 },
          narrativeText: 'คุณปัดกริชอาบยาพิษกระเด็นและกดตัวมือสังหารลงกับพื้นหินอ่อนท่ามกลางเสียงฮือฮาของทั้งโถงงานเลี้ยง!'
        },
        failureOutcome: {
          statChanges: { hp: -20, fame: 5 },
          narrativeText: 'คุณเอาตัวเข้าขวางจนถูกกริชบาดไหล่ แต่องครักษ์หลวงก็กรูเข้ามาจับกุมคนร้ายไว้ได้ทัน'
        }
      },
      {
        id: 'c_cast_shield_vip',
        text: 'ร่ายม่านพลังเวทคุ้มกันเป้าหมายจากระยะไกล',
        difficulty: 45,
        primaryStat: 'mana',
        secondaryStat: 'sense',
        shortTermPreview: 'ป้องกันการลอบสังหารโดยไม่ต้องเข้าปะทะระยะประชิด',
        longTermPreview: 'แสดงฝีมือเวทมนตร์ต่อหน้าชนชั้นสูง',
        successOutcome: {
          statChanges: { money: 300, fame: 14, mana: 4 },
          narrativeText: 'โล่แสงมานาของคุณสะท้อนคมกริชของมือสังหารจนแตกหัก ช่วยชีวิตขุนนางผู้ใหญ่ไว้ได้อย่างเหนือชั้น!'
        }
      }
    ]
  },
  {
    id: 'isekai_adventurer_rookie_rescue',
    title: 'ปาร์ตี้นักผจญภัยรุ่นน้องติดอยู่ในกับดักดันเจี้ยน',
    world: 'isekai',
    category: 'dungeon',
    descriptionTemplate: 'ระหว่างที่ {playerName} สำรวจดันเจี้ยน คุณได้ยินเสียงระเบิดและพบปาร์ตี้นักผจญภัยหน้าใหม่กำลังถูกล้อมโดยฝูงแมงมุมยักษ์ในห้องกับดัก',
    requirements: { minAgeYears: 17 },
    weight: 26,
    cooldownMonths: 36,
    choices: [
      {
        id: 'c_clear_spider_trap',
        text: 'บุกทะลวงรังแมงมุมยักษ์เข้าไปช่วยเหลือนักผจญภัยรุ่นน้อง',
        difficulty: 45,
        primaryStat: 'str',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'ได้ทั้งแก่นเวทอสูรและคำเคารพยกย่องจากรุ่นน้อง',
        longTermPreview: 'สร้างบารมีในสมาคมนักผจญภัย',
        successOutcome: {
          statChanges: { fame: 10, money: 140, mood: 10, str: 2 },
          npcEffects: { role: 'guildmate', affectionDelta: 20, trustDelta: 20 },
          narrativeText: 'คุณกวาดล้างฝูงแมงมุมยักษ์อย่างเฉียบขาด เหล่ารุ่นน้องมองแผ่นหลังของคุณด้วยความศรัทธาสูงสุด!'
        },
        failureOutcome: {
          statChanges: { hp: -18, fame: 5 },
          narrativeText: 'คุณถูกใยพิษพันแขนได้รับบาดเจ็บ แต่ก็ช่วยเปิดทางให้รุ่นน้องทุกคนหนีออกจากห้องกับดักได้สำเร็จ'
        }
      },
      {
        id: 'c_throw_smoke_escape',
        text: 'โยนระเบิดควันเวทมนตร์เปิดทางให้พวกเขารีบถอยออกมา',
        difficulty: 25,
        primaryStat: 'int',
        shortTermPreview: 'ช่วยชีวิตทุกคนได้อย่างปลอดภัยโดยไม่ฝืนปะทะ',
        longTermPreview: 'ได้รับการยอมรับในความรอบคอบ',
        successOutcome: {
          statChanges: { fame: 6, int: 2, mood: 6 },
          narrativeText: 'ม่านควันตัดการมองเห็นของฝูงอสูร ช่วยให้คุณพารุ่นน้องทั้งหมดถอยออกมาได้อย่างปลอดภัย'
        }
      }
    ]
  },
  {
    id: 'isekai_ancient_golem_core',
    title: 'โกเลมผู้พิทักษ์โบราณสถานตื่นจากการหลับใหล',
    world: 'isekai',
    category: 'dungeon',
    descriptionTemplate: 'ในซากนครโบราณ โกเลมศิลาขนาดมหึมาที่สร้างขึ้นตั้งแต่ยุคทวยเทพได้ลืมตาตื่นขึ้นและขวางทางเข้าคลังสมบัติของ {playerName}',
    requirements: { minAgeYears: 18 },
    weight: 24,
    cooldownMonths: 48,
    choices: [
      {
        id: 'c_strike_golem_core',
        text: 'ใช้ประสาทสัมผัสจับตำแหน่งแก่นเวทแล้วพุ่งเข้าฟันทำลายในดาบเดียว',
        difficulty: 56,
        primaryStat: 'sense',
        secondaryStat: 'str',
        combatCheck: true,
        shortTermPreview: 'หากทำลายแก่นเวทได้จะได้รับสมบัติโบราณมูลค่าสูง',
        longTermPreview: 'เพิ่มพลังรบและเงินทุนก้อนใหญ่',
        successOutcome: {
          statChanges: { money: 480, sense: 4, str: 4, fame: 12 },
          narrativeText: 'คุณหลบหมัดศิลาขนาดยักษ์แล้วทะยานขึ้นแทงทะลุแก่นคริสตัลกลางอกโกเลมจนมันหยุดทำงานทันที!'
        },
        failureOutcome: {
          statChanges: { hp: -26, stress: 8 },
          narrativeText: 'แรงกระแทกจากหมัดโกเลมซัดคุณปลิวกระแทกกำแพงหินจนต้องล่าถอยออกมาตั้งหลัก'
        }
      },
      {
        id: 'c_override_golem_rune',
        text: 'เขียนอักขระรูนควบคุมคำสั่งเพื่อสั่งให้โกเลมกลับสู่โหมดหลับใหล',
        difficulty: 52,
        primaryStat: 'int',
        secondaryStat: 'mana',
        shortTermPreview: 'ผ่านเข้าคลังสมบัติโดยไม่ต้องเสี่ยงปะทะพละกำลัง',
        longTermPreview: 'เชี่ยวชาญศาสตร์อักขระโบราณ',
        successOutcome: {
          statChanges: { money: 480, int: 5, mana: 4, fame: 10 },
          grantSkillId: 'skill_ancient_runes',
          grantSkillExp: 50,
          narrativeText: 'อักขระรูนของคุณเขียนทับชุดคำสั่งโบราณสำเร็จ โกเลมยักษ์คุกเข่าลงและเปิดประตูคลังสมบัติให้คุณ!'
        }
      }
    ]
  },
  {
    id: 'isekai_harvest_goddess_festival',
    title: 'มหาเทศกาลถวายผลผลิตแด่เทพธิดาแห่งฤดูกาล',
    world: 'isekai',
    category: 'random_life',
    descriptionTemplate: 'ทั่วทั้ง {cityName} ประดับประดาด้วยรวงข้าวสีทองและดอกไม้เวทมนตร์ ผู้คนออกมาเต้นรำและขอพรแด่เทพธิดาแห่งความอุดมสมบูรณ์',
    requirements: { minAgeYears: 10 },
    weight: 24,
    cooldownMonths: 36,
    choices: [
      {
        id: 'c_offer_gold_shrine',
        text: 'ถวายเครื่องสักการะและเหรียญทอง 50 เหรียญที่แท่นบูชาหลัก',
        requirements: { minMoney: 50 },
        difficulty: 0,
        shortTermPreview: 'ได้รับพรแห่งโชคลาภและความสุข',
        longTermPreview: 'เพิ่มค่าโชคชะตาถาวร',
        successOutcome: {
          statChanges: { money: -50, luck: 5, mood: 14, stress: -10 },
          narrativeText: 'สายลมอุ่นพัดกลีบดอกไม้สีทองมาแตะหน้าผากของคุณ เป็นนิมิตหมายแห่งโชคลาภที่กำลังจะมาเยือน'
        }
      },
      {
        id: 'c_join_festival_dance',
        text: 'ร่วมร้องรำทำเพลงและฉลองกับชาวเมืองรอบกองไฟ',
        difficulty: 0,
        shortTermPreview: 'ฟื้นฟูอารมณ์และกระชับมิตรไมตรี',
        longTermPreview: 'ลดความเครียดสะสม',
        successOutcome: {
          statChanges: { mood: 12, stress: -12, fame: 3, hp: -3 },
          narrativeText: 'ค่ำคืนแห่งเสียงดนตรีและรอยยิ้มช่วยเติมพลังใจให้คุณอย่างเต็มเปี่ยม แม้จะเหน็ดเหนื่อยจากการเต้นรำจนดึกดื่น'
        }
      }
    ]
  },
  {
    id: 'isekai_phantom_ship_port',
    title: 'เรือสำเภาหลงมิติที่อ่าวหมอก',
    world: 'isekai',
    category: 'dungeon',
    descriptionTemplate: 'เรือสำเภาโบราณที่หายสาบสูญไปในพายุเวทมนตร์เมื่อร้อยปีก่อน จู่ๆ ก็ลอยเข้ามาเกยตื้นใกล้ท่าเรือของ {kingdomName}',
    requirements: { minAgeYears: 17 },
    weight: 20,
    cooldownMonths: 60,
    choices: [
      {
        id: 'c_board_phantom_ship',
        text: 'นำทีมขึ้นสำรวจระวางเรือและปราบวิญญาณอาฆาตบนเรือ',
        difficulty: 50,
        primaryStat: 'mana',
        secondaryStat: 'sense',
        combatCheck: true,
        shortTermPreview: 'ชิงสมบัติโบราณและชำระล้างคำสาป',
        longTermPreview: 'ได้รับเงินและค่าประสบการณ์สูง',
        successOutcome: {
          statChanges: { money: 390, fame: 12, mana: 4, sense: 3 },
          narrativeText: 'คุณปลดปล่อยดวงวิญญาณกัปตันเรือให้ไปสู่สุคติ และได้รับหีบสมบัติโบราณในห้องกัปตันเป็นสิ่งตอบแทน'
        },
        failureOutcome: {
          statChanges: { hp: -20, stress: 12 },
          narrativeText: 'ไอเย็นยะเยือกของวิญญาณพรายน้ำทำให้คุณต้องรีบกระโดดหนีลงจากเรือพร้อมบาดแผลความเย็นกัด'
        }
      },
      {
        id: 'c_study_hull_magic',
        text: 'สำรวจโครงสร้างไม้เวทมนตร์จากภายนอกร่วมกับนักวิชาการ',
        difficulty: 25,
        primaryStat: 'int',
        shortTermPreview: 'ปลอดภัยและได้ความรู้ด้านวิศวกรรมเวท',
        longTermPreview: 'เพิ่มค่าสติปัญญา',
        successOutcome: {
          statChanges: { int: 4, money: 90 },
          narrativeText: 'คุณค้นพบรูปแบบการสลักรูนกันคลื่นลมแบบโบราณซึ่งขายลิขสิทธิ์ให้หอการค้าได้ราคาดี'
        }
      }
    ]
  },
  {
    id: 'isekai_demon_spy_infiltration',
    title: 'สายลับจำแลงกายในนครหลวง',
    world: 'isekai',
    category: 'world_crisis',
    descriptionTemplate: 'มีข่าวลือว่าอสูรจำแลงกายของกองทัพมารแฝงตัวเข้ามาสืบความลับทางทหารใน {cityName} และ {playerName} สังเกตเห็นพิรุธของขุนนางคนหนึ่ง',
    requirements: { minAgeYears: 18, minStats: { sense: 30 } },
    weight: 22,
    cooldownMonths: 48,
    choices: [
      {
        id: 'c_unmask_doppleganger',
        text: 'ใช้ออร่าและเวทตรวจสอบกระชากหน้ากากสายลับอสูรต่อหน้าทหารหลวง',
        difficulty: 52,
        primaryStat: 'sense',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'เปิดโปงและสังหารสายลับอสูร',
        longTermPreview: 'เพิ่มความมั่นคงของอาณาจักรและรับรางวัลใหญ่',
        successOutcome: {
          statChanges: { money: 340, fame: 15, sense: 4 },
          worldChanges: { stability: 6, publicSafety: 5, threatLevel: -4 },
          narrativeText: 'คมดาบของคุณกรีดทำลายมนตร์จำแลง เผยร่างจริงของอสูรสายลับและสังหารมันได้ก่อนที่ความลับของเมืองจะรั่วไหล!'
        },
        failureOutcome: {
          statChanges: { hp: -18, fame: -4 },
          narrativeText: 'สายลับอสูรระเบิดพลังหนีไปได้หลังปะทะกับคุณ ทิ้งร่องรอยความเสียหายไว้กลางถนน'
        }
      },
      {
        id: 'c_feed_false_intel',
        text: 'วางแผนซ้อนกลปล่อยข้อมูลแผนที่ปลอมให้สายลับคาบไปบอกกองทัพมาร',
        difficulty: 48,
        primaryStat: 'int',
        shortTermPreview: 'ใช้กลยุทธ์ล่อกองทัพมารไปติดกับดัก',
        longTermPreview: 'ลดความตึงเครียดสงครามอย่างชาญฉลาด',
        successOutcome: {
          statChanges: { int: 5, fame: 14, money: 300 },
          worldChanges: { warTension: -8, threatLevel: -5 },
          narrativeText: 'แผนซ้อนกลของคุณทำให้หน่วยลาดตระเวนของกองทัพมารเดินเข้าสู่วงล้อมของกองทัพหลวงจนพ่ายแพ้ยับเยิน!'
        }
      }
    ]
  },
  {
    id: 'isekai_colosseum_exhibition',
    title: 'ศึกประลองเชื่อมสัมพันธไมตรีสามเผ่าพันธุ์',
    world: 'isekai',
    category: 'training',
    descriptionTemplate: 'ตัวแทนนักรบจากเผ่าเอลฟ์ คนแคระ และมนุษย์มารวมตัวกันที่ลานประลองแห่ง {cityName} เพื่อแลกเปลี่ยนเชิงยุทธ์',
    requirements: { minAgeYears: 17 },
    weight: 24,
    cooldownMonths: 36,
    choices: [
      {
        id: 'c_spar_champions',
        text: 'ลงสนามประลองแลกเปลี่ยนกระบวนท่ากับตัวแทนต่างเผ่าพันธุ์',
        difficulty: 48,
        primaryStat: 'str',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'เรียนรู้วิชาการต่อสู้หลากหลายแขนง',
        longTermPreview: 'เพิ่มทั้งความแข็งแกร่ง ความเร็ว และชื่อเสียง',
        successOutcome: {
          statChanges: { str: 4, agi: 4, fame: 10, mood: 10 },
          grantSkillId: 'skill_swordsmanship',
          grantSkillExp: 45,
          narrativeText: 'คุณผสมผสานความว่องไวของเอลฟ์และความหนักแน่นของคนแคระเข้ากับวิชาของตนได้อย่างยอดเยี่ยม!'
        },
        failureOutcome: {
          statChanges: { hp: -12, str: 2, agi: 2 },
          narrativeText: 'แม้จะพ่ายแพ้ในการประลอง แต่ตัวแทนต่างเผ่าก็ตบบ่าชื่นชมในสปิริตนักรบของคุณ'
        }
      }
    ]
  },
  {
    id: 'isekai_starfall_meteor_ore',
    title: 'อุกกาบาตแร่ดาราตกในหุบเขาอัสดง',
    world: 'isekai',
    category: 'random_life',
    descriptionTemplate: 'ดาวตกสีทองพุ่งแหวกชั้นบรรยากาศตกลงในหุบเขานอกเมือง {cityName} นักผจญภัยและนักเวทต่างมุ่งหน้าไปแย่งชิงแร่ดารา!',
    requirements: { minAgeYears: 16 },
    weight: 22,
    cooldownMonths: 60,
    choices: [
      {
        id: 'c_race_for_meteor',
        text: 'เร่งความเร็วสูงสุดมุ่งหน้าไปถึงหลุมอุกกาบาตเป็นคนแรก',
        difficulty: 46,
        primaryStat: 'agi',
        secondaryStat: 'sense',
        shortTermPreview: 'ชิงแร่ดารามูลค่าสูงก่อนที่คนอื่นจะมาถึง',
        longTermPreview: 'ได้ทั้งเงินก้อนใหญ่และพลังงานมานาจากแร่',
        successOutcome: {
          statChanges: { money: 420, mana: 5, agi: 2, mood: 12 },
          narrativeText: 'คุณไปถึงปากหลุมเป็นคนแรกและสกัดแก่นแร่ดาราที่ยังอุ่นๆ ออกมาได้ก่อนที่ฝูงชนจะตามมาถึง!'
        },
        failureOutcome: {
          statChanges: { hp: -10, money: 50 },
          narrativeText: 'คุณไปถึงช้าไปก้าวเดียว ได้เพียงเศษแร่รอบนอกหลุมอุกกาบาตติดมือกลับมา'
        }
      }
    ]
  },
  {
    id: 'isekai_merchant_monopoly_break',
    title: 'ศึกชิงเส้นทางการค้าเครื่องเทศเวทมนตร์',
    world: 'isekai',
    category: 'career',
    descriptionTemplate: 'สมาคมพ่อค้าต่างถิ่นพยายามผูกขาดและโก่งราคาสมุนไพรเวทมนตร์ใน {cityName} จนชาวเมืองและนักผจญภัยเดือดร้อน',
    requirements: { minAgeYears: 18 },
    weight: 22,
    cooldownMonths: 48,
    choices: [
      {
        id: 'c_open_new_trade_route',
        text: 'เปิดเส้นทางคาราวานใหม่ตัดผ่านหุบเขาเพื่อนำสินค้าราคาเป็นธรรมเข้ามาจำหน่าย',
        difficulty: 45,
        primaryStat: 'int',
        secondaryStat: 'vit',
        shortTermPreview: 'ทลายการผูกขาดและสร้างกำไรพร้อมชื่อเสียง',
        longTermPreview: 'ฟื้นฟูเศรษฐกิจของเมือง',
        successOutcome: {
          statChanges: { money: 320, fame: 12, int: 3 },
          worldChanges: { economy: 8, stability: 4 },
          narrativeText: 'ขบวนคาราวานของคุณเดินทางถึงเมืองอย่างปลอดภัย ทลายการผูกขาดและทำกำไรได้อย่างงดงาม!'
        },
        failureOutcome: {
          statChanges: { money: -80, hp: -12 },
          narrativeText: 'พายุหิมะในหุบเขาทำให้ขบวนสินค้าล่าช้าและเสียหายไปบางส่วน'
        }
      }
    ]
  },
  {
    id: 'isekai_royal_library_cipher',
    title: 'จารึกโบราณยุคก่อตั้งราชอาณาจักร',
    world: 'isekai',
    category: 'training',
    descriptionTemplate: 'ราชสำนักเปิดให้นักปราชญ์และผู้มีพรสวรรค์ช่วยกันถอดความแผ่นศิลาจารึกยุคปฐมกษัตริย์ที่เพิ่งขุดพบใต้ปราสาทหลวง',
    requirements: { minAgeYears: 17, minStats: { int: 35 } },
    weight: 22,
    cooldownMonths: 60,
    choices: [
      {
        id: 'c_decipher_royal_slate',
        text: 'ใช้ความรู้ประวัติศาสตร์และอักขระรูนแปลความหมายบนศิลา',
        difficulty: 50,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'รับเงินรางวัลหลวงและค้นพบเคล็ดวิชาปฐมกษัตริย์',
        longTermPreview: 'เพิ่มค่าสติปัญญาและมานา',
        successOutcome: {
          statChanges: { int: 6, mana: 6, money: 300, fame: 12 },
          grantSkillId: 'skill_ancient_runes',
          grantSkillExp: 50,
          narrativeText: 'คำแปลของคุณไขปริศนาประวัติศาสตร์ที่หายไปนับพันปี พร้อมทำให้คุณได้เรียนรู้เคล็ดโคจรพลังโบราณ!'
        },
        failureOutcome: {
          statChanges: { int: 2, stress: 5 },
          narrativeText: 'อักขระบางส่วนสึกกร่อนเกินไปจนคุณแปลได้เพียงบางท่อน'
        }
      }
    ]
  },
  {
    id: 'isekai_legendary_bounty_hunt',
    title: 'ใบประกาศจับอสูรภัยพิบัติระดับทวีป',
    world: 'isekai',
    category: 'dungeon',
    descriptionTemplate: 'สมาคมนักผจญภัยติดป้ายประกาศจับสีทองล่าหัว "คิเมร่าสามเศียรเพลิงทมิฬ" ที่ออกอาละวาดทำลายป้อมชายแดน!',
    requirements: { minAgeYears: 20, minStats: { str: 40 } },
    weight: 24,
    cooldownMonths: 48,
    choices: [
      {
        id: 'c_hunt_chimera_bounty',
        text: 'ดึงใบประกาศจับและออกล่าคิเมร่าเพลิงทมิฬเพื่อชิงรางวัลสูงสุด',
        difficulty: 65,
        primaryStat: 'str',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'ศึกเดิมพันชีวิตกับอสูรระดับสูง รางวัล 750 เหรียญ',
        longTermPreview: 'สร้างผลงานชิ้นเอกเพื่อเลื่อนแรงก์ระดับสูง',
        successOutcome: {
          statChanges: { money: 750, fame: 22, str: 5, agi: 4, mood: 15 },
          worldChanges: { threatLevel: -8, publicSafety: 8 },
          narrativeText: 'คุณตัดเศียรทั้งสามของคิเมร่าเพลิงทมิฬและนำแก่นเวทของมันกลับมาขึ้นเงินรางวัลท่ามกลางความตกตะลึงของทั้งสมาคม!'
        },
        failureOutcome: {
          statChanges: { hp: -35, stress: 12 },
          narrativeText: 'พิษและเปลวไฟของคิเมร่าร้ายกาจเกินไป คุณต้องใช้ยันต์เคลื่อนย้ายฉุกเฉินหนีเอาชีวิตรอดกลับมา'
        }
      },
      {
        id: 'c_pass_bounty_prepare',
        text: 'ประเมินว่ายังไม่พร้อมและเลือกฝึกฝนเตรียมยุทธภัณฑ์ให้พร้อมกว่านี้',
        difficulty: 0,
        shortTermPreview: 'รักษาชีวิตไว้รอโอกาสที่มั่นใจกว่า',
        longTermPreview: 'เพิ่มความรอบคอบ',
        successOutcome: {
          statChanges: { sense: 2, vit: 2, fame: -2 },
          narrativeText: 'นักผจญภัยที่แท้จริงย่อมรู้ขีดจำกัดของตน แม้จะมีเสียงซุบซิบในสมาคมอยู่บ้างว่าคุณหลีกเลี่ยงภารกิจใหญ่'
        }
      }
    ]
  },
  {
    id: 'isekai_slime_plague_sewers',
    title: 'ฝูงสไลม์กลายพันธุ์อุดตันท่อระบายน้ำเมือง',
    world: 'isekai',
    category: 'dungeon',
    descriptionTemplate: 'สมาคมนักผจญภัยแห่ง {cityName} ประกาศจ้างวานด่วนให้ลงไปกำจัดฝูงสไลม์กรดที่ขยายพันธุ์อุดตันระบบน้ำใต้เมือง',
    requirements: { minAgeYears: 15 },
    weight: 26,
    cooldownMonths: 36,
    choices: [
      {
        id: 'c_burn_slimes',
        text: 'ใช้ไฟและอาวุธกวาดล้างแก่นสไลม์ในอุโมงค์ใต้ดิน',
        difficulty: 30,
        primaryStat: 'mana',
        secondaryStat: 'agi',
        shortTermPreview: 'รับค่าจ้าง 110 เหรียญและผลงานสมาคม',
        longTermPreview: 'เพิ่มความชำนาญการปราบอสูร',
        successOutcome: {
          statChanges: { money: 110, fame: 4, mana: 2 },
          narrativeText: 'คุณเผาทำลายฝูงสไลม์จนระบบระบายน้ำกลับมาใช้งานได้ตามปกติและรับค่าเหนื่อยจากสมาคม'
        },
        failureOutcome: {
          statChanges: { hp: -8, money: 40 },
          narrativeText: 'กรดของสไลม์กัดเสื้อผ้าและผิวหนังของคุณแสบเล็กน้อย แต่ก็ทำภารกิจเสร็จสิ้น'
        }
      }
    ]
  },
  {
    id: 'isekai_knight_joust_festival',
    title: 'การประลองทวนบนหลังม้าศึกแห่งราชธานี',
    world: 'isekai',
    category: 'training',
    descriptionTemplate: 'กองทัพอัศวินหลวงจัดการแข่งขันประลองทวนบนหลังม้าศึกเพื่อเฟ้นหาผู้มีพละกำลังและการทรงตัวเป็นเลิศ',
    requirements: { minAgeYears: 16 },
    weight: 24,
    cooldownMonths: 42,
    choices: [
      {
        id: 'c_join_joust',
        text: 'ควบม้าศึกถือทวนลงสนามประลอง',
        difficulty: 45,
        primaryStat: 'str',
        secondaryStat: 'vit',
        combatCheck: true,
        shortTermPreview: 'ชิงเงินรางวัล 220 เหรียญและเกียรติยศอัศวิน',
        longTermPreview: 'เพิ่มพละกำลังและความทนทาน',
        successOutcome: {
          statChanges: { money: 220, fame: 10, str: 3, vit: 3 },
          narrativeText: 'แรงปะทะอันหนักหน่วงของคุณกระแทกคู่ต่อสู้ตกจากอานม้าท่ามกลางเสียงเชียร์สนั่นสนาม!'
        },
        failureOutcome: {
          statChanges: { hp: -14, vit: 1 },
          narrativeText: 'คุณถูกทวนของอัศวินรุ่นพี่กระแทกเกราะจนจุกและตกรอบไป'
        }
      }
    ]
  },
  {
    id: 'isekai_fairy_ring_woods',
    title: 'วงแหวนเห็ดเรืองแสงของแฟรี่ซุกซน',
    world: 'isekai',
    category: 'random_life',
    descriptionTemplate: 'ในป่ายามพลบค่ำ {playerName} พบวงแหวนเห็ดเรืองแสงที่มีฝูงแฟรี่ตัวจิ๋วกำลังร่ายรำและทายปริศนาผู้หลงทาง',
    requirements: { minAgeYears: 10 },
    weight: 22,
    cooldownMonths: 48,
    choices: [
      {
        id: 'c_answer_fairy_riddle',
        text: 'ร่วมเล่นทายปริศนาด้วยอารมณ์ขันและไหวพริบ',
        difficulty: 32,
        primaryStat: 'int',
        secondaryStat: 'luck',
        shortTermPreview: 'หากตอบถูกจะได้รับผงธุลีแฟรี่เพิ่มโชคและมานา',
        longTermPreview: 'เพิ่มค่าโชคชะตาและพลังเวท',
        successOutcome: {
          statChanges: { luck: 6, mana: 5, mood: 12 },
          narrativeText: 'ฝูงแฟรี่หัวเราะร่าชอบใจในคำตอบของคุณและโปรยผงแสงสีทองอวยพรให้คุณ!'
        },
        failureOutcome: {
          statChanges: { mood: -3 },
          narrativeText: 'แฟรี่หัวเราะเยาะที่คุณตอบผิดแล้วเสกให้คุณเดินวนในป่าจนรุ่งเช้า'
        }
      }
    ]
  },
  {
    id: 'isekai_alchemy_guild_contract',
    title: 'ใบสั่งซื้อโพชั่นต้านพิษล็อตใหญ่จากกองทัพ',
    world: 'isekai',
    category: 'career',
    descriptionTemplate: 'กองทัพชายแดนต้องการโพชั่นต้านพิษแมงป่องทมิฬจำนวนมากอย่างเร่งด่วน จึงเปิดรับผู้จัดหาในราคาสูง',
    requirements: { minAgeYears: 17 },
    weight: 22,
    cooldownMonths: 48,
    choices: [
      {
        id: 'c_fulfill_potion_order',
        text: 'เร่งมือปรุงและจัดหาโพชั่นส่งมอบให้ทันกำหนด',
        difficulty: 40,
        primaryStat: 'int',
        secondaryStat: 'vit',
        shortTermPreview: 'รับเงินค่าจ้าง 260 เหรียญและผลงานทางทหาร',
        longTermPreview: 'พัฒนาทักษะการแปรธาตุและการค้า',
        successOutcome: {
          statChanges: { money: 260, int: 3, fame: 8 },
          grantSkillId: 'skill_alchemy_craft',
          grantSkillExp: 40,
          narrativeText: 'โพชั่นของคุณมีคุณภาพสูงและส่งทันเวลา ช่วยชีวิตทหารชายแดนไว้ได้นับร้อยนาย'
        },
        failureOutcome: {
          statChanges: { money: 60, stress: 8 },
          narrativeText: 'คุณส่งมอบได้เพียงครึ่งเดียวของยอดสั่งซื้อเนื่องจากวัตถุดิบขาดตลาด'
        }
      }
    ]
  },
  {
    id: 'isekai_dragon_bone_merchant',
    title: 'โครงกระดูกอสูรบรรพกาลในทะเลทราย',
    world: 'isekai',
    category: 'dungeon',
    descriptionTemplate: 'พายุทรายพัดเปิดเนินทรายเผยให้เห็นซากโครงกระดูกอสูรยักษ์โบราณที่ยังมีไอเวทหลงเหลืออยู่',
    requirements: { minAgeYears: 16 },
    weight: 22,
    cooldownMonths: 54,
    choices: [
      {
        id: 'c_excavate_dragon_bone',
        text: 'ขุดสกัดแก่นกระดูกเวทมนตร์ก่อนที่พายุทรายลูกใหม่จะมา',
        difficulty: 42,
        primaryStat: 'vit',
        secondaryStat: 'str',
        shortTermPreview: 'ได้วัตถุดิบหายากมูลค่า 300 เหรียญ',
        longTermPreview: 'เพิ่มความอึดและเงินทุน',
        successOutcome: {
          statChanges: { money: 300, vit: 3, str: 2 },
          narrativeText: 'คุณสกัดแก่นกระดูกอสูรโบราณออกมาได้สำเร็จและนำไปขึ้นเงินกับหอคอยเวทมนตร์ได้ราคาสูง!'
        },
        failureOutcome: {
          statChanges: { hp: -12, stress: 6 },
          narrativeText: 'พายุทรายพัดถล่มลงมาก่อนเวลาทำให้คุณต้องรีบถอยออกมามือเปล่า'
        }
      }
    ]
  },
  {
    id: 'isekai_mage_duel_arena',
    title: 'การประลองเวทมนตร์แห่งหอคอยศิลาดารา',
    world: 'isekai',
    category: 'training',
    descriptionTemplate: 'หอคอยเวทมนตร์จัดศึกประลองมนตราภายใต้บาเรียป้องกัน เพื่อทดสอบการควบคุมเวทและความเร็วในการร่ายของจอมเวทรุ่นใหม่',
    requirements: { minAgeYears: 16, minStats: { mana: 25 } },
    weight: 24,
    cooldownMonths: 36,
    choices: [
      {
        id: 'c_enter_mage_duel',
        text: 'ก้าวขึ้นสังเวียนเวทและดวลมนตราธาตุ',
        difficulty: 48,
        primaryStat: 'mana',
        secondaryStat: 'int',
        combatCheck: true,
        shortTermPreview: 'ชิงทุนการศึกษาเวท 240 เหรียญและพัฒนาทักษะเวท',
        longTermPreview: 'สร้างชื่อเสียงในหมู่จอมเวท',
        successOutcome: {
          statChanges: { money: 240, mana: 5, int: 3, fame: 10 },
          grantSkillId: 'skill_elemental_magic',
          grantSkillExp: 50,
          narrativeText: 'การผสานเวทสองธาตุของคุณทะลวงม่านป้องกันของคู่ต่อสู้ได้อย่างงดงาม!'
        },
        failureOutcome: {
          statChanges: { mana: 2, stress: 6 },
          narrativeText: 'คู่ต่อสู้ร่ายเวทสกัดจังหวะของคุณได้ทัน แต่คุณก็ได้เรียนรู้เทคนิคการตั้งรับเวทที่ดีขึ้น'
        }
      }
    ]
  },
  {
    id: 'isekai_bandit_fortress_raid',
    title: 'ปราบค่ายโจรภูเขาผู้ปล้นสะดมคาราวาน',
    world: 'isekai',
    category: 'dungeon',
    descriptionTemplate: 'กองโจรภูเขาตั้งค่ายดักปล้นพ่อค้าบนเส้นทางหลักเข้าสู่ {cityName} เจ้าเมืองจึงตั้งรางวัลนำจับหัวหน้าโจร',
    requirements: { minAgeYears: 17 },
    weight: 25,
    cooldownMonths: 42,
    choices: [
      {
        id: 'c_storm_bandit_camp',
        text: 'บุกทลายค่ายโจรและจับกุมหัวหน้าโจร',
        difficulty: 46,
        primaryStat: 'str',
        secondaryStat: 'agi',
        combatCheck: true,
        shortTermPreview: 'รับเงินค่าหัว 280 เหรียญและคืนความปลอดภัยให้เส้นทางการค้า',
        longTermPreview: 'เศรษฐกิจและความปลอดภัยของเมืองดีขึ้น',
        successOutcome: {
          statChanges: { money: 280, fame: 12, str: 3 },
          worldChanges: { publicSafety: 5, economy: 4 },
          narrativeText: 'คุณบุกเดี่ยวฝ่าแนวรั้วไม้เข้าไปโค่นหัวหน้าโจรลงได้ ลูกสมุนที่เหลือต่างทิ้งอาวุธยอมจำนน!'
        },
        failureOutcome: {
          statChanges: { hp: -18, stress: 6 },
          narrativeText: 'ค่ายโจรมีหน้าไม้กลดักอยู่ทำให้คุณบาดเจ็บและต้องถอยมาวางแผนใหม่'
        }
      }
    ]
  },
  {
    id: 'isekai_ancient_library_blessing',
    title: 'ห้องสมุดดาราที่เปิดออกในคืนจันทรุปราคา',
    world: 'isekai',
    category: 'training',
    descriptionTemplate: 'ในคืนจันทรุปราคา ประตูมิติของหอสมุดโบราณแห่งปราชญ์ยุคแรกได้ปรากฏขึ้นใจกลาง {cityName} เป็นเวลาหนึ่งชั่วยาม',
    requirements: { minAgeYears: 15 },
    weight: 20,
    cooldownMonths: 72,
    uniqueOncePerLife: true,
    choices: [
      {
        id: 'c_enter_eclipse_library',
        text: 'ก้าวเข้าไปซึมซับศิลาบันทึกความรู้ก่อนที่ประตูมิติจะปิดลง',
        difficulty: 35,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'เพิ่มค่าสติปัญญาและมานาอย่างมาก',
        longTermPreview: 'เปิดโลกทัศน์แห่งศาสตร์เวทโบราณ',
        successOutcome: {
          statChanges: { int: 8, mana: 7, sense: 5, mood: 12 },
          narrativeText: 'แสงจากศิลาความรู้ไหลเข้าสู่ความทรงจำของคุณโดยตรง มอบความเข้าใจในโครงสร้างจักรวาลและเวทมนตร์ชั้นสูง!'
        },
        failureOutcome: {
          statChanges: { int: 3, stress: 5 },
          narrativeText: 'ข้อมูลมหาศาลไหลเข้าสู่สมองเร็วเกินไปจนคุณปวดหัวจี๊ดและต้องรีบถอยออกมาก่อนประตูปิด'
        }
      }
    ]
  }
];

