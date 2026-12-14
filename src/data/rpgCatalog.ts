import {
  AwakeningAbilityDefinition,
  BlessingDefinition,
  IsekaiMagicSpellDefinition,
  LifeRarity,
  MagicMasteryRank,
  PowerDefinition
} from '../types/game';
import { SeededRNG } from '../utils/rng';

// ============================================================================
// 1. ISEKAI BLESSINGS (14 DISTINCT BLESSINGS WITH EVOLUTION PATHS & LIMITATIONS)
// ============================================================================
export const ISEKAI_BLESSINGS_CATALOG: BlessingDefinition[] = [
  {
    id: 'blessing_strength',
    name: 'พรแห่งความแข็งแกร่ง (Blessing of Might)',
    rarity: 'Common',
    description: 'เทพแห่งการศึกประทานพละกำลังกล้ามเนื้อให้หนักแน่นดั่งหินผา',
    passiveEffects: {
      statGrowthBonus: { str: 0.18, vit: 0.08 },
      flatPowerBonus: 4
    },
    unlockConditions: 'ได้รับจากพิธีรับพรอายุ 12 ปีในวิหารเอลโดรา',
    limitations: 'เพิ่มการเติบโตด้าน STR สูงสุดไม่เกิน +18% และสิ้นเปลืองพลังงานเมื่อร่ายเวทซับซ้อน',
    evolutionPaths: [
      {
        targetBlessingId: 'blessing_strength_evo',
        targetName: 'ตราประทับราชันย์พละกำลัง (Sovereign Might Crest)',
        requiredSkillLevel: 6,
        requiredFlag: 'cleared_rank_a_dungeon',
        bonusPower: 8,
        description: 'ทะลวงขีดจำกัดกล้ามเนื้อจนสามารถปัดป้องศัสตราวุธด้วยมือเปล่า'
      }
    ]
  },
  {
    id: 'blessing_wisdom',
    name: 'พรแห่งความรู้ (Blessing of Wisdom)',
    rarity: 'Common',
    description: 'เปิดโลกทัศน์การจดจำอักขระโบราณและตำราวิชาการได้เร็วกว่าคนทั่วไป',
    passiveEffects: {
      statGrowthBonus: { int: 0.2, mana: 0.08 },
      flatPowerBonus: 3,
      manaEfficiencyPct: 10
    },
    unlockConditions: 'ได้รับจากพิธีรับพรอายุ 12 ปีในวิหารเอลโดรา',
    limitations: 'ไม่ได้เพิ่มความทนทานทางกายภาพโดยตรง ต้องพึ่งพากลยุทธ์หรือเวทมนตร์',
    evolutionPaths: [
      {
        targetBlessingId: 'blessing_wisdom_evo',
        targetName: 'เนตรปราชญ์คลังดารา (Archive of Astral Sage)',
        requiredSkillLevel: 6,
        requiredAchievementCount: 2,
        bonusPower: 7,
        description: 'วิเคราะห์โครงสร้างเวทศัตรูและลดการใช้มานาลงอย่างมาก'
      }
    ]
  },
  {
    id: 'blessing_healing',
    name: 'พรแห่งการรักษา (Blessing of Restoration)',
    rarity: 'Uncommon',
    description: 'คลื่นพลังชีวิตอบอุ่นช่วยสมานบาดแผลและฟื้นฟูความเหนื่อยล้าอย่างรวดเร็ว',
    passiveEffects: {
      statGrowthBonus: { vit: 0.14, mana: 0.12 },
      flatPowerBonus: 4,
      healingEfficiencyPct: 28,
      injuryReductionPct: 18
    },
    unlockConditions: 'ได้รับจากพิธีรับพรอายุ 12 ปีในวิหารเอลโดรา',
    limitations: 'พลังโจมตีโดยตรงต่ำกว่าพรสายต่อสู้',
    evolutionPaths: [
      {
        targetBlessingId: 'blessing_healing_evo',
        targetName: 'หัตถ์ศักดิ์สิทธิ์นิรันดร์ (Miracle of Saint Lotus)',
        requiredSkillLevel: 6,
        requiredAchievementCount: 2,
        bonusPower: 8,
        description: 'สลายคำสาปและฟื้นฟูอาการบาดเจ็บรุนแรงของทั้งปาร์ตี้'
      }
    ]
  },
  {
    id: 'blessing_elemental',
    name: 'พรแห่งการควบคุมธาตุ (Blessing of Elements)',
    rarity: 'Rare',
    description: 'สื่อสารกับวิญญาณธาตุดิน น้ำ ลม ไฟ ได้อย่างเป็นธรรมชาติ',
    passiveEffects: {
      statGrowthBonus: { mana: 0.22, int: 0.12 },
      flatPowerBonus: 7,
      manaEfficiencyPct: 18
    },
    unlockConditions: 'ผู้มีสายใยมานาบริสุทธิ์เมื่ออายุ 12 ปี',
    limitations: 'หากมานาปั่นป่วนหรือความเครียดสูงเกิน 80 ประสิทธิภาพเวทจะลดลง',
    evolutionPaths: [
      {
        targetBlessingId: 'blessing_elemental_evo',
        targetName: 'พันธสัญญาจตุรธาตุบรรพกาล (Primordial Tetrad)',
        requiredSkillLevel: 7,
        requiredFlag: 'cleared_rank_a_dungeon',
        bonusPower: 11,
        description: 'หลอมรวมสองธาตุเข้าด้วยกันเพื่อสร้างเวทมนตร์ระดับมหาภัยพิบัติ'
      }
    ]
  },
  {
    id: 'blessing_destiny',
    name: 'พรแห่งโชคชะตา (Blessing of Destiny)',
    rarity: 'Rare',
    description: 'เส้นด้ายแห่งโชคชะตานำพาโอกาสพบสมบัติและรอดพ้นจากวิกฤตเฉียดตาย',
    passiveEffects: {
      statGrowthBonus: { sense: 0.15, agi: 0.12 },
      flatPowerBonus: 6,
      injuryReductionPct: 15,
      trapDetectionBonus: 20
    },
    unlockConditions: 'ผู้เกิดภายใต้ดาวหางคู่แห่งเอลโดรา',
    limitations: 'มักดึงดูดเหตุการณ์ไม่คาดฝันและการทดสอบชะตาชีวิตที่รุนแรง',
    evolutionPaths: [
      {
        targetBlessingId: 'blessing_destiny_evo',
        targetName: 'วงล้อชะตาดาราจักร (Wheel of Sovereign Fate)',
        requiredSkillLevel: 7,
        requiredAchievementCount: 3,
        bonusPower: 10,
        description: 'บิดเบือนโอกาสล้มเหลวในยามวิกฤตให้กลายเป็นปาฏิหาริย์'
      }
    ]
  },
  {
    id: 'blessing_learning',
    name: 'พรแห่งการเรียนรู้ (Blessing of Mastery)',
    rarity: 'Uncommon',
    description: 'ดูดซับประสบการณ์จากการฝึกซ้อมและการปฏิบัติงานจริงได้รวดเร็ว',
    passiveEffects: {
      statGrowthBonus: { int: 0.15, sense: 0.12, agi: 0.1 },
      flatPowerBonus: 5
    },
    unlockConditions: 'ได้รับจากพิธีรับพรอายุ 12 ปี',
    limitations: 'เพดานพลังยังถูกจำกัดด้วย Hidden Potential จนกว่าจะผ่าน Breakthrough',
    evolutionPaths: [
      {
        targetBlessingId: 'blessing_learning_evo',
        targetName: 'จิตไร้ขอบเขตแห่งปราชญ์ยุทธ์ (Omni-Mastery Mind)',
        requiredSkillLevel: 7,
        requiredAchievementCount: 2,
        bonusPower: 9,
        description: 'เข้าใจแก่นแท้ของทุกศาสตร์ทั้งอาวุธและเวทมนตร์'
      }
    ]
  },
  {
    id: 'blessing_protection',
    name: 'พรแห่งการปกป้อง (Blessing of Aegis)',
    rarity: 'Uncommon',
    description: 'สร้างม่านออร่าคุ้มกันรอบกาย ลดแรงกระแทกและปกป้องเพื่อนร่วมทีม',
    passiveEffects: {
      statGrowthBonus: { vit: 0.22, str: 0.08 },
      flatPowerBonus: 5,
      injuryReductionPct: 25
    },
    unlockConditions: 'ได้รับจากพิธีรับพรอายุ 12 ปี',
    limitations: 'ลดความคล่องตัวในการไล่ล่าศัตรูที่เคลื่อนที่เร็ว',
    evolutionPaths: [
      {
        targetBlessingId: 'blessing_protection_evo',
        targetName: 'ปราการศักดิ์สิทธิ์ไร้พ่าย (Immortal Bastion)',
        requiredSkillLevel: 6,
        requiredFlag: 'cleared_rank_a_dungeon',
        bonusPower: 9,
        description: 'สะท้อนการโจมตีของบอสและปกป้องปาร์ตี้จากอันตรายถึงชีวิต'
      }
    ]
  },
  {
    id: 'blessing_perception',
    name: 'พรแห่งการรับรู้ (Blessing of True Sight)',
    rarity: 'Uncommon',
    description: 'ประสาทสัมผัสทั้งห้าเฉียบคม มองเห็นกับดักและเจตนาสังหารล่วงหน้า',
    passiveEffects: {
      statGrowthBonus: { sense: 0.22, agi: 0.12 },
      flatPowerBonus: 5,
      trapDetectionBonus: 30
    },
    unlockConditions: 'ได้รับจากพิธีรับพรอายุ 12 ปี',
    limitations: 'รับข้อมูลมากเกินไปอาจทำให้เกิดความเครียดสะสมในพื้นที่มานาปั่นป่วน',
    evolutionPaths: [
      {
        targetBlessingId: 'blessing_perception_evo',
        targetName: 'เนตรสวรรค์ส่องมิติ (All-Seeing Astral Eye)',
        requiredSkillLevel: 6,
        requiredAchievementCount: 2,
        bonusPower: 8,
        description: 'อ่านการเคลื่อนไหวล่วงหน้าและค้นพบห้องลับในเขาวงกต'
      }
    ]
  },
  {
    id: 'blessing_nature',
    name: 'พรแห่งธรรมชาติ (Blessing of Sylvan Grace)',
    rarity: 'Common',
    description: 'เป็นที่รักของผืนป่าและสายลม เดินทางในป่ารกทึบและเขาวงกตธรรมชาติได้ปลอดภัย',
    passiveEffects: {
      statGrowthBonus: { agi: 0.15, vit: 0.1, sense: 0.1 },
      flatPowerBonus: 4,
      healingEfficiencyPct: 15
    },
    unlockConditions: 'ได้รับจากพิธีรับพรอายุ 12 ปี',
    limitations: 'อานุภาพลดลงเมื่ออยู่ในพื้นที่เครื่องจักรหรือเขาวงกตเพลิงลาวา',
    evolutionPaths: []
  },
  {
    id: 'blessing_creation',
    name: 'พรแห่งการสร้างสรรค์ (Blessing of Forge & Craft)',
    rarity: 'Rare',
    description: 'หัตถ์แห่งเทพช่างฝีมือ เสริมความเข้าใจในการแปรธาตุและหลอมศัสตราเวท',
    passiveEffects: {
      statGrowthBonus: { int: 0.18, sense: 0.14, str: 0.08 },
      flatPowerBonus: 6
    },
    unlockConditions: 'ได้รับจากพิธีรับพรอายุ 12 ปี',
    limitations: 'ต้องอาศัยวัตถุดิบและอุปกรณ์จึงจะแสดงอานุภาพสูงสุด',
    evolutionPaths: [
      {
        targetBlessingId: 'blessing_creation_evo',
        targetName: 'ผู้รังสรรค์ศัสตราเทวะ (Divine Artificer)',
        requiredSkillLevel: 7,
        requiredAchievementCount: 2,
        bonusPower: 9,
        description: 'รีดประสิทธิภาพยุทธภัณฑ์ที่สวมใส่เพิ่มขึ้นถึงขีดสุด'
      }
    ]
  },
  {
    id: 'blessing_command',
    name: 'พรแห่งการบัญชาการ (Blessing of Sovereign Command)',
    rarity: 'Epic',
    description: 'รัศมีผู้นำที่ปลุกขวัญกำลังใจและประสานพลังของสมาชิกปาร์ตี้ให้เป็นหนึ่งเดียว',
    passiveEffects: {
      statGrowthBonus: { int: 0.18, str: 0.14, mana: 0.14 },
      flatPowerBonus: 9,
      potentialCapBonus: 4
    },
    unlockConditions: 'ดวงจิตแห่งผู้นำที่ตื่นขึ้นในพิธีรับพรอายุ 12 ปี (โอกาสระดับ Epic)',
    limitations: 'แสดงพลังเต็มที่เมื่อมีสมาชิกปาร์ตี้หรือกองกำลังร่วมรบ',
    evolutionPaths: [
      {
        targetBlessingId: 'blessing_command_evo',
        targetName: 'บัลลังก์จอมทัพดาราจักร (Emperor of Astral Host)',
        requiredSkillLevel: 8,
        requiredFlag: 'cleared_rank_s_dungeon',
        bonusPower: 13,
        description: 'ยกระดับพลังรบและความอยู่รอดของพันธมิตรทุกคนในสนามรบ'
      }
    ]
  },
  {
    id: 'blessing_adaptation',
    name: 'พรแห่งการปรับตัว (Blessing of Endless Adaptation)',
    rarity: 'Common',
    description: 'ร่างกายและจิตใจปรับตัวเข้ากับสภาพแวดล้อมเลวร้ายและเรียนรู้จากความพ่ายแพ้',
    passiveEffects: {
      statGrowthBonus: { vit: 0.14, agi: 0.12 },
      flatPowerBonus: 4,
      injuryReductionPct: 12
    },
    unlockConditions: 'ได้รับจากพิธีรับพรอายุ 12 ปี',
    limitations: 'เริ่มต้นด้วยโบนัสพื้นฐานต่ำ ต้องผ่านประสบการณ์จริงจึงจะแข็งแกร่ง',
    evolutionPaths: [
      {
        targetBlessingId: 'blessing_adaptation_evo',
        targetName: 'กายาวิวัฒน์ไร้ขีดจำกัด (Transcendent Evolution)',
        requiredSkillLevel: 7,
        requiredAchievementCount: 3,
        bonusPower: 10,
        description: 'เปลี่ยนทุกบาดแผลและวิกฤตให้กลายเป็นเกราะป้องกันที่แข็งแกร่งขึ้น'
      }
    ]
  },
  {
    id: 'blessing_starlight_covenant',
    name: 'พันธสัญญาเทพดาราจักร (Astral Covenant)',
    rarity: 'Epic',
    description: 'เชื่อมโยงวงจรเวทเข้ากับแสงดาวบริสุทธิ์ ร่ายมนตราระดับสูงด้วยความเสถียรเหนือมนุษย์',
    passiveEffects: {
      statGrowthBonus: { mana: 0.25, int: 0.18, sense: 0.12 },
      flatPowerBonus: 10,
      manaEfficiencyPct: 30,
      potentialCapBonus: 5
    },
    unlockConditions: 'พรระดับ Epic จากมหาวิหารดารา',
    limitations: 'ใช้สมาธิสูง หากจิตใจสั่นคลอนจะเกิดแรงสะท้อนกลับทางมานา',
    evolutionPaths: [
      {
        targetBlessingId: 'blessing_starlight_evo',
        targetName: 'มหาปราชญ์ผู้ถือครองดาราจักร (Sovereign of the Starlight Throne)',
        requiredSkillLevel: 8,
        requiredFlag: 'cleared_rank_s_dungeon',
        bonusPower: 14,
        description: 'ก้าวข้ามขีดจำกัดมานามนุษย์และควบคุมเวทมนตร์ระดับตำนาน'
      }
    ]
  },
  {
    id: 'blessing_primordial_genesis',
    name: 'ผู้ถือครองศิลาปฐมกาลแห่งเอลโดรา (Primordial Genesis Blessing)',
    rarity: 'Legendary',
    description: 'พรระดับตำนานในรอบพันปีที่ผสานทั้งปราณนักรบและวงจรมนตราปฐมกาลเข้าด้วยกัน',
    passiveEffects: {
      statGrowthBonus: {
        str: 0.24,
        agi: 0.2,
        vit: 0.22,
        int: 0.2,
        sense: 0.22,
        mana: 0.25
      },
      flatPowerBonus: 14,
      healingEfficiencyPct: 20,
      injuryReductionPct: 20,
      manaEfficiencyPct: 25,
      potentialCapBonus: 8
    },
    unlockConditions: 'โอกาสระดับ Legendary (1%) สำหรับผู้ถูกเลือกแห่งยุคสมัย',
    limitations: 'แม้มีพรสวรรค์สูงสุด แต่ยังต้องผ่านการฝึกฝนและบททดสอบจริงจึงจะปลดปล่อยพลังได้',
    evolutionPaths: [
      {
        targetBlessingId: 'blessing_primordial_evo',
        targetName: 'เทวะจุติผู้พิทักษ์สองพิภพ (Avatar of Eternal Eldora)',
        requiredSkillLevel: 9,
        requiredFlag: 'cleared_rank_s_dungeon',
        bonusPower: 15,
        description: 'สภาวะสมบูรณ์สูงสุดของพรแห่งปฐมกาล'
      }
    ]
  }
];

// ============================================================================
// 2. HUNTER AWAKENING ABILITIES (18 DISTINCT ABILITIES ACROSS 9 TYPES)
// ============================================================================
export const HUNTER_AWAKENING_ABILITIES: AwakeningAbilityDefinition[] = [
  // 1. Physical Enhancement
  {
    id: 'awk_titan_muscle',
    name: 'การเสริมสร้างกล้ามเนื้ออีเธอร์ (Ether Muscle Overdrive)',
    type: 'Physical Enhancement',
    rarity: 'Common',
    affinity: 'Kinetic Ether',
    description: 'อัดฉีดอนุภาคอีเธอร์เข้าสู่เส้นใยกล้ามเนื้อ เพิ่มแรงปะทะและความเร็วระยะประชิด',
    effects: {
      flatPowerBonus: 4,
      statGrowthBonus: { str: 0.18, vit: 0.1 }
    },
    secondAwakeningName: 'กายาไททันทำลายล้าง (Overlord Titan Physique)',
    secondAwakeningBonusPower: 11,
    secondAwakeningDesc: 'แรงหมัดสร้างคลื่นกระแทกฉีกมิติและทนทานต่อกรงเล็บบอสแรงก์ S'
  },
  {
    id: 'awk_sonic_edge',
    name: 'คมมีดความถี่เหนือเสียง (Sonic Vibration Edge)',
    type: 'Physical Enhancement',
    rarity: 'Uncommon',
    affinity: 'High-Frequency Blade',
    description: 'ส่งคลื่นสั่นสะเทือนความถี่สูงลงในอาวุธมีคมเพื่อตัดผ่านเกล็ดมอนสเตอร์',
    effects: {
      flatPowerBonus: 6,
      statGrowthBonus: { agi: 0.2, str: 0.12 }
    },
    secondAwakeningName: 'ศัสตราตัดสุญญากาศ (Void Severance Blade)',
    secondAwakeningBonusPower: 12,
    secondAwakeningDesc: 'ฟันตัดทุกสิ่งในระยะพริบตาโดยไม่สนความหนาของเกราะป้องกัน'
  },

  // 2. Magical Energy
  {
    id: 'awk_arcane_pulse',
    name: 'คลื่นกระสุนอีเธอร์บริสุทธิ์ (Pure Ether Pulse)',
    type: 'Magical Energy',
    rarity: 'Common',
    affinity: 'Raw Mana-Ether',
    description: 'ควบแน่นพลังงานจากเกตเป็นกระสุนพลังงานยิงทำลายเป้าหมายระยะไกล',
    effects: {
      flatPowerBonus: 4,
      magicEfficiencyPct: 15,
      statGrowthBonus: { mana: 0.18, int: 0.1 }
    },
    secondAwakeningName: 'ปืนใหญ่อนุภาคดารา (Nova Ether Bombardment)',
    secondAwakeningBonusPower: 11,
    secondAwakeningDesc: 'ปลดปล่อยลำแสงอีเธอร์ความเข้มข้นสูงกวาดล้างฝูงมอนสเตอร์ทั้งโถงถ้ำ'
  },
  {
    id: 'awk_gravity_domain',
    name: 'เขตแดนแรงโน้มถ่วงสัมบูรณ์ (Gravity Crush Zone)',
    type: 'Magical Energy',
    rarity: 'Epic',
    affinity: 'Graviton Field',
    description: 'สร้างสนามแรงโน้มถ่วงกดทับการเคลื่อนไหวของมอนสเตอร์ทุกตัวในรัศมี',
    effects: {
      flatPowerBonus: 11,
      defenseBonus: 12,
      magicEfficiencyPct: 25,
      statGrowthBonus: { mana: 0.24, int: 0.18 }
    },
    secondAwakeningName: 'หลุมดำกลืนกินเอกภพ (Singularity Horizon)',
    secondAwakeningBonusPower: 15,
    secondAwakeningDesc: 'บดขยี้มิติและตรึงบอสระดับภัยพิบัติให้อยู่ภายใต้แรงดึงดูดสัมบูรณ์'
  },

  // 3. Elemental Manipulation
  {
    id: 'awk_azure_plasma',
    name: 'เพลิงพลาสมาสีคราม (Azure Plasma Ignition)',
    type: 'Elemental Manipulation',
    rarity: 'Rare',
    affinity: 'Thermal Plasma',
    description: 'จุดระเบิดเปลวไฟอุณหภูมิสูงที่เผาผลาญเกราะของมอนสเตอร์อย่างต่อเนื่อง',
    effects: {
      flatPowerBonus: 8,
      magicEfficiencyPct: 20,
      statGrowthBonus: { mana: 0.22, sense: 0.12 }
    },
    secondAwakeningName: 'เพลิงสุริยันสีขาวนิรันดร์ (White Star Supernova)',
    secondAwakeningBonusPower: 13,
    secondAwakeningDesc: 'เปลวเพลิงความร้อนระดับแกนดาวฤกษ์ที่แผดเผาแม้แต่เงาของราชันย์อสูร'
  },
  {
    id: 'awk_frost_zero',
    name: 'เยือกแข็งศูนย์องศาสัมบูรณ์ (Absolute Zero Frost)',
    type: 'Elemental Manipulation',
    rarity: 'Rare',
    affinity: 'Cryo Ether',
    description: 'แช่แข็งความชื้นในอากาศเป็นหอกน้ำแข็งและชะลอความเร็วศัตรู',
    effects: {
      flatPowerBonus: 8,
      defenseBonus: 8,
      injuryReductionPct: 12,
      statGrowthBonus: { mana: 0.2, int: 0.14 }
    },
    secondAwakeningName: 'เหมันต์นิรันดร์กาล (Eternal Glacier Domain)',
    secondAwakeningBonusPower: 13,
    secondAwakeningDesc: 'หยุดยั้งการไหลเวียนพลังงานและแช่แข็งพื้นที่เกตทั้งหมดในพริบตา'
  },

  // 4. Healing
  {
    id: 'awk_cellular_regen',
    name: 'คลื่นฟื้นฟูเซลล์ชีวภาพ (Bio-Ether Regeneration)',
    type: 'Healing',
    rarity: 'Uncommon',
    affinity: 'Vital Ether',
    description: 'กระตุ้นการสมานแผลและห้ามเลือดฉุกเฉินในสนามรบด้วยแสงอีเธอร์สีมรกต',
    effects: {
      flatPowerBonus: 5,
      healingEfficiencyPct: 32,
      injuryReductionPct: 22,
      statGrowthBonus: { mana: 0.16, vit: 0.14 }
    },
    secondAwakeningName: 'ปาฏิหาริย์วิหคอมตะ (Phoenix Resurrection Pulse)',
    secondAwakeningBonusPower: 12,
    secondAwakeningDesc: 'ฟื้นฟูบาดแผลสาหัสของทั้งทีมเรดและสกัดกั้นพิษร้ายแรงทุกรูปแบบ'
  },
  {
    id: 'awk_sanctuary_halo',
    name: 'วงแหวนชำระล้างมลทินเกต (Purification Sanctuary)',
    type: 'Healing',
    rarity: 'Rare',
    affinity: 'Radiant Vitae',
    description: 'สลายพิษ คำสาป และความเหนื่อยล้าทางจิตใจของสมาชิกปาร์ตี้',
    effects: {
      flatPowerBonus: 7,
      healingEfficiencyPct: 40,
      injuryReductionPct: 28,
      statGrowthBonus: { mana: 0.2, int: 0.15 }
    },
    secondAwakeningName: 'มหาวิหารแสงนิรันดร์ (Archangel Aegis Sanctuary)',
    secondAwakeningBonusPower: 13,
    secondAwakeningDesc: 'กางเขตแดนศักดิ์สิทธิ์ที่มอบการฟื้นฟูต่อเนื่องและลดความเสียหายทั้งปาร์ตี้'
  },

  // 5. Defense
  {
    id: 'awk_kinetic_barrier',
    name: 'ม่านบาเรียสะท้อนแรงกระแทก (Kinetic Reflector Shield)',
    type: 'Defense',
    rarity: 'Uncommon',
    affinity: 'Bastion Ether',
    description: 'สร้างโล่โปร่งแสงหกเหลี่ยมดูดซับและสะท้อนการโจมตีของมอนสเตอร์',
    effects: {
      flatPowerBonus: 6,
      defenseBonus: 18,
      injuryReductionPct: 28,
      statGrowthBonus: { vit: 0.22, str: 0.1 }
    },
    secondAwakeningName: 'ป้อมปราการควอนตัมไร้พ่าย (Quantum Fortress Aegis)',
    secondAwakeningBonusPower: 12,
    secondAwakeningDesc: 'กางโดมนิรภัยป้องกันการโจมตีระดับทำลายเมืองหลวง'
  },
  {
    id: 'awk_adamant_skin',
    name: 'ผิวหนังเกราะเหล็กกล้าอีเธอร์ (Adamant Core Plating)',
    type: 'Defense',
    rarity: 'Common',
    affinity: 'Hardened Body',
    description: 'เคลือบผิวหนังด้วยชั้นอีเธอร์หนาแน่น ลดบาดแผลจากกรงเล็บและเขี้ยวอสูร',
    effects: {
      flatPowerBonus: 4,
      defenseBonus: 14,
      injuryReductionPct: 22,
      statGrowthBonus: { vit: 0.2 }
    },
    secondAwakeningName: 'กายาเพชรอมตะ (Diamond Juggernaut)',
    secondAwakeningBonusPower: 11,
    secondAwakeningDesc: 'ร่างกายแข็งแกร่งดั่งเพชรกล้า ไม่สะทกสะท้านต่อแรงระเบิดในเรดเกต'
  },

  // 6. Summoning
  {
    id: 'awk_shadow_construct',
    name: 'อัญเชิญทหารเงาอีเธอร์ (Ether Shadow Construct)',
    type: 'Summoning',
    rarity: 'Rare',
    affinity: 'Phantom Pact',
    description: 'หล่อหลอมพลังงานมืดในเกตให้กลายเป็นนักรบเงาช่วยสกัดกั้นศัตรู',
    effects: {
      flatPowerBonus: 8,
      defenseBonus: 10,
      statGrowthBonus: { mana: 0.22, int: 0.14 }
    },
    secondAwakeningName: 'กองทัพอัศวินเงาพันธสัญญา (Legion of Umbral Knights)',
    secondAwakeningBonusPower: 14,
    secondAwakeningDesc: 'บัญชาการกองพันอัศวินเงาเข้าโอบล้อมและบดขยี้กองทัพมอนสเตอร์'
  },
  {
    id: 'awk_spirit_familiar',
    name: 'พันธะภูตอสูรพิทักษ์ (Beast Core Familiar)',
    type: 'Summoning',
    rarity: 'Uncommon',
    affinity: 'Soul Bond',
    description: 'สร้างภูตอสูรจากหินเวทเพื่อช่วยลาดตระเวนและโจมตีประสาน',
    effects: {
      flatPowerBonus: 6,
      trapDetectionBonus: 18,
      statGrowthBonus: { mana: 0.18, sense: 0.14 }
    },
    secondAwakeningName: 'อัญเชิญพยัคฆ์ดาราบรรพกาล (Mythic Astral Chimera)',
    secondAwakeningBonusPower: 12,
    secondAwakeningDesc: 'อัญเชิญอสูรพิทักษ์ระดับตำนานออกร่วมรบเคียงบ่าเคียงไหล่'
  },

  // 7. Sensory Enhancement
  {
    id: 'awk_thermal_radar',
    name: 'เรดาร์ตรวจจับคลื่นความร้อนและมิติ (Dimensional Radar Pulse)',
    type: 'Sensory Enhancement',
    rarity: 'Common',
    affinity: 'Spatial Perception',
    description: 'ตรวจจับตำแหน่งมอนสเตอร์ กับดัก และจุดอ่อนในความมืดของเกต',
    effects: {
      flatPowerBonus: 4,
      trapDetectionBonus: 35,
      injuryReductionPct: 12,
      statGrowthBonus: { sense: 0.24, agi: 0.1 }
    },
    secondAwakeningName: 'เนตรพยากรณ์อนาคตเสี้ยววินาที (Precognitive Tachyon Eye)',
    secondAwakeningBonusPower: 11,
    secondAwakeningDesc: 'มองเห็นวิถีการโจมตีล่วงหน้า 3 วินาทีและนำทีมหลบเลี่ยงกับดักมรณะทั้งหมด'
  },
  {
    id: 'awk_structural_eye',
    name: 'เนตรวิพากษ์โครงสร้างมิติ (Dimensional Anatomy Sight)',
    type: 'Sensory Enhancement',
    rarity: 'Epic',
    affinity: 'True Vector Sight',
    description: 'มองเห็นจุดศูนย์กลางแก่นพลังงานของบอสทุกชนิดและรอยร้าวของเกต',
    effects: {
      flatPowerBonus: 10,
      trapDetectionBonus: 45,
      injuryReductionPct: 18,
      statGrowthBonus: { sense: 0.26, int: 0.18 }
    },
    secondAwakeningName: 'เนตรสัจธรรมผู้บัญชามิติ (Omniscient Gate Architect)',
    secondAwakeningBonusPower: 14,
    secondAwakeningDesc: 'ทำลายจุดตายของบอสได้ในการโจมตีเดียวและปิดผนึกรอยแยกมิติที่คลุ้มคลั่ง'
  },

  // 8. Support
  {
    id: 'awk_tactical_link',
    name: 'โครงข่ายประสานจิตทีมเรด (Tactical Neural Link)',
    type: 'Support',
    rarity: 'Uncommon',
    affinity: 'Mind Resonance',
    description: 'เชื่อมโยงประสาทสัมผัสของสมาชิกทีมเรด เพิ่มความแม่นยำและการตอบสนอง',
    effects: {
      flatPowerBonus: 6,
      trapDetectionBonus: 20,
      injuryReductionPct: 15,
      statGrowthBonus: { int: 0.18, sense: 0.16 }
    },
    secondAwakeningName: 'ศูนย์บัญชาการจิตสัมบูรณ์ (Overmind Raid Command)',
    secondAwakeningBonusPower: 12,
    secondAwakeningDesc: 'ประสานการโจมตีและป้องกันของทั้งปาร์ตี้ให้ไร้ช่องโหว่ดั่งคนคนเดียว'
  },
  {
    id: 'awk_ether_overclock',
    name: 'สนามพลังเร่งปฏิกิริยาอีเธอร์ (Ether Overclock Aura)',
    type: 'Support',
    rarity: 'Rare',
    affinity: 'Harmonic Boost',
    description: 'ขยายขีดความสามารถทางกายภาพและอัตราฟื้นฟูมานาให้พันธมิตรรอบข้าง',
    effects: {
      flatPowerBonus: 7,
      magicEfficiencyPct: 22,
      healingEfficiencyPct: 18,
      statGrowthBonus: { mana: 0.2, int: 0.14 }
    },
    secondAwakeningName: 'บทเพลงปลุกพลังวีรชน (Symphony of Awakening)',
    secondAwakeningBonusPower: 13,
    secondAwakeningDesc: 'เร่งพลังรบของสมาชิกทีมทุกคนขึ้นสู่ขีดสุดโดยไม่เกิดผลข้างเคียง'
  },

  // 9. Special Ability
  {
    id: 'awk_phase_step',
    name: 'ก้าวพริบตาผ่านเงามิติ (Dimensional Phase Step)',
    type: 'Special Ability',
    rarity: 'Rare',
    affinity: 'Spatial Warp',
    description: 'เคลื่อนที่ตัดผ่านช่องว่างมิติระยะสั้นเพื่อลอบโจมตีหรือหลบการโจมตีถึงชีวิต',
    effects: {
      flatPowerBonus: 9,
      injuryReductionPct: 22,
      trapDetectionBonus: 20,
      statGrowthBonus: { agi: 0.24, sense: 0.16 }
    },
    secondAwakeningName: 'จ้าวแห่งการบิดเบือนปริภูมิ (Phantom Space Walker)',
    secondAwakeningBonusPower: 14,
    secondAwakeningDesc: 'ก้าวข้ามระยะทางในพริบตาและโจมตีจากมิติคู่ขนานที่ศัตรูไม่อาจสัมผัส'
  },
  {
    id: 'awk_void_sovereign',
    name: 'ผู้ควบคุมเอกภพมิติมืด (Void Sovereign Authority)',
    type: 'Special Ability',
    rarity: 'Legendary',
    affinity: 'Abyssal Void Core',
    description: 'พลังระดับปรากฏการณ์ที่สามารถดูดกลืนและบัญชาการพลังงานเกตได้โดยตรง',
    effects: {
      flatPowerBonus: 14,
      defenseBonus: 16,
      magicEfficiencyPct: 30,
      injuryReductionPct: 25,
      trapDetectionBonus: 35,
      statGrowthBonus: {
        str: 0.22,
        agi: 0.22,
        vit: 0.2,
        int: 0.2,
        sense: 0.24,
        mana: 0.26
      }
    },
    secondAwakeningName: 'จักรพรรดิเหนือรอยแยกอนันตกาล (Monarch of Eternal Horizon)',
    secondAwakeningBonusPower: 15,
    secondAwakeningDesc: 'สภาวะตื่นรู้ขั้นสูงสุดที่เป็นดั่งกฎเกณฑ์แห่งมิติเหนือราชันย์อสูรทั้งปวง'
  }
];

// ============================================================================
// 3. ISEKAI MAGIC SPELLS (18 SPELLS ACROSS 6 AFFINITIES & 6 MASTERY RANKS)
// ============================================================================
export const MAGIC_MASTERY_ORDER: MagicMasteryRank[] = [
  'Novice',
  'Apprentice',
  'Adept',
  'Expert',
  'Master',
  'Grandmaster'
];

export const MAGIC_MASTERY_THRESHOLDS: Record<
  MagicMasteryRank,
  { minProgress: number; minInt: number; minMana: number; labelThai: string }
> = {
  Novice: { minProgress: 0, minInt: 10, minMana: 10, labelThai: 'ขั้นเริ่มต้น (Novice)' },
  Apprentice: { minProgress: 120, minInt: 20, minMana: 22, labelThai: 'ขั้นฝึกหัด (Apprentice)' },
  Adept: { minProgress: 280, minInt: 34, minMana: 36, labelThai: 'ขั้นชำนาญ (Adept)' },
  Expert: { minProgress: 520, minInt: 50, minMana: 52, labelThai: 'ขั้นเชี่ยวชาญ (Expert)' },
  Master: { minProgress: 850, minInt: 68, minMana: 70, labelThai: 'ขั้นปรมาจารย์ (Master)' },
  Grandmaster: {
    minProgress: 1300,
    minInt: 84,
    minMana: 85,
    labelThai: 'ขั้นมหาปราชญ์เวท (Grandmaster)'
  }
};

export const ISEKAI_MAGIC_SPELLS: IsekaiMagicSpellDefinition[] = [
  // FIRE (3)
  {
    id: 'spell_fire_spark',
    name: 'ลูกไฟประกายเพลิง (Ember Bolt)',
    affinity: 'Fire',
    masteryRequirement: 'Novice',
    manaRequirement: 12,
    powerBonus: 3,
    effects: 'ยิงลูกไฟพื้นฐานโจมตีอสูรระยะใกล้และให้แสงสว่างในดันเจี้ยน',
    limitations: 'อานุภาพลดลงในสภาพแวดล้อมใต้น้ำหรือฝนตกหนัก'
  },
  {
    id: 'spell_fire_crimson_lance',
    name: 'ทวนอัคคีสีชาด (Crimson Flame Lance)',
    affinity: 'Fire',
    masteryRequirement: 'Adept',
    manaRequirement: 38,
    powerBonus: 7,
    effects: 'ควบแน่นเปลวเพลิงเป็นทวนความร้อนสูงทะลวงเกราะอสูรระดับกลาง',
    limitations: 'ต้องใช้สมาธิในการเล็งเป้าหมายเดี่ยว'
  },
  {
    id: 'spell_fire_solaris_cataclysm',
    name: 'มหาเพลิงสุริยันล้างพิภพ (Solaris Starfall)',
    affinity: 'Fire',
    masteryRequirement: 'Grandmaster',
    manaRequirement: 85,
    powerBonus: 16,
    effects: 'อัญเชิญดวงอาทิตย์จำลองแผดเผากองทัพอสูรทั้งสมรภูมิ',
    limitations: 'สิ้นเปลืองมานามหาศาล ใช้ได้เฉพาะผู้บรรลุขั้น Grandmaster'
  },

  // WATER (3)
  {
    id: 'spell_water_mist_veil',
    name: 'ม่านหมอกวารีพรางตา (Aqua Mist Veil)',
    affinity: 'Water',
    masteryRequirement: 'Novice',
    manaRequirement: 12,
    powerBonus: 3,
    effects: 'สร้างสายหมอกอำพรางตัวและลดความแม่นยำของศัตรู',
    limitations: 'สลายตัวเร็วเมื่อเจอลมแรง'
  },
  {
    id: 'spell_water_frost_prison',
    name: 'คุกศิลาน้ำแข็งพันธนาการ (Glacial Prison)',
    affinity: 'Water',
    masteryRequirement: 'Adept',
    manaRequirement: 36,
    powerBonus: 7,
    effects: 'แช่แข็งขาและการเคลื่อนไหวของมอนสเตอร์ขนาดใหญ่',
    limitations: 'ได้ผลน้อยลงต่อมอนสเตอร์ธาตุไฟระดับสูง'
  },
  {
    id: 'spell_water_leviathan_deluge',
    name: 'คลื่นสมุทรเลวีอาธาน (Leviathan Abyssal Deluge)',
    affinity: 'Water',
    masteryRequirement: 'Master',
    manaRequirement: 72,
    powerBonus: 13,
    effects: 'ปลดปล่อยมวลน้ำแรงดันสูงบดขยี้แนวป้องกันของบอสและดับไฟคำสาป',
    limitations: 'ต้องร่ายเวทต่อเนื่อง 3 วินาที'
  },

  // WIND (3)
  {
    id: 'spell_wind_gale_step',
    name: 'ก้าวสายลมว่องไว (Zephyr Step)',
    affinity: 'Wind',
    masteryRequirement: 'Novice',
    manaRequirement: 10,
    powerBonus: 3,
    effects: 'เพิ่มความเร็วในการเคลื่อนที่และหลบหลีกกับดักลูกธนู',
    limitations: 'มีผลเฉพาะผู้ร่ายในระยะเวลาสั้น'
  },
  {
    id: 'spell_wind_tempest_blades',
    name: 'พายุเคียววายุสังหาร (Tempest Scythe Volley)',
    affinity: 'Wind',
    masteryRequirement: 'Apprentice',
    manaRequirement: 25,
    powerBonus: 5,
    effects: 'สร้างใบมีดสุญญากาศนับสิบพุ่งเฉือนศัตรูเป็นกลุ่ม',
    limitations: 'เจาะเกราะโลหะหนักได้ยาก'
  },
  {
    id: 'spell_wind_sky_sovereign',
    name: 'มหาพายุอัสนีสวรรค์ (heavens Wrath Hurricane)',
    affinity: 'Wind',
    masteryRequirement: 'Master',
    manaRequirement: 70,
    powerBonus: 13,
    effects: 'เรียกพายุหมุนและสายฟ้าฟาดทำลายล้างศัตรูทางอากาศและภาคพื้นดิน',
    limitations: 'ใช้ในอุโมงค์แคบได้ไม่เต็มประสิทธิภาพ'
  },

  // EARTH (3)
  {
    id: 'spell_earth_stone_skin',
    name: 'เกราะศิลาคุ้มกาย (Stonebark Armor)',
    affinity: 'Earth',
    masteryRequirement: 'Novice',
    manaRequirement: 14,
    powerBonus: 3,
    effects: 'เคลือบผิวกายด้วยแร่หินเวท ลดความเสียหายจากการปะทะ',
    limitations: 'ลดความเร็วในการเคลื่อนที่เล็กน้อย'
  },
  {
    id: 'spell_earth_iron_bastion',
    name: 'กำแพงปราการปฐพี (Monolith Rampart)',
    affinity: 'Earth',
    masteryRequirement: 'Apprentice',
    manaRequirement: 26,
    powerBonus: 5,
    effects: 'ยกแผ่นหินยักษ์ขึ้นมาจากพื้นดินเพื่อป้องกันปาร์ตี้จากคลื่นพลังบอส',
    limitations: 'ต้องยืนอยู่บนพื้นดินหรือพื้นหิน'
  },
  {
    id: 'spell_earth_titan_quake',
    name: 'ธรณีพิโรธถล่มปฐพี (Continental Tectonic Crush)',
    affinity: 'Earth',
    masteryRequirement: 'Expert',
    manaRequirement: 55,
    powerBonus: 10,
    effects: 'สั่นสะเทือนชั้นหินและบดขยี้รังอสูรใต้ดินทั้งหมด',
    limitations: 'เสี่ยงทำให้เพดานถ้ำที่ไม่มั่นคงถล่ม'
  },

  // LIGHT (3)
  {
    id: 'spell_light_healing_glow',
    name: 'ประกายแสงสมานแผล (Luminous Mend)',
    affinity: 'Light',
    masteryRequirement: 'Novice',
    manaRequirement: 15,
    powerBonus: 3,
    effects: 'ห้ามเลือดและสมานบาดแผลเบื้องต้นให้ตนเองและเพื่อนร่วมทีม',
    limitations: 'ไม่สามารถรักษาบาดแผลถาวรได้'
  },
  {
    id: 'spell_light_sacred_aegis',
    name: 'ม่านแสงศักดิ์สิทธิ์ชำระมาร (Sacred Halo Barrier)',
    affinity: 'Light',
    masteryRequirement: 'Expert',
    manaRequirement: 54,
    powerBonus: 10,
    effects: 'ขับไล่อันเดด สลายคำสาป และกางโล่แสงปกป้องปาร์ตี้',
    limitations: 'ใช้มานาสูงเมื่อต่อกรกับขุนพลมาร'
  },
  {
    id: 'spell_light_divine_judgment',
    name: 'ทัณฑ์สวรรค์พิพากษา (Celestial Judgment Ray)',
    affinity: 'Light',
    masteryRequirement: 'Grandmaster',
    manaRequirement: 88,
    powerBonus: 16,
    effects: 'ลำแสงศักดิ์สิทธิ์จากฟากฟ้าที่ชำระล้างอสูรแห่งความมืดจนสิ้นซาก',
    limitations: 'ต้องการความเชี่ยวชาญระดับ Grandmaster และจิตใจที่แน่วแน่'
  },

  // DARK (3)
  {
    id: 'spell_dark_shadow_bind',
    name: 'ตรวนเงาพันธนาการ (Umbral Shadow Bind)',
    affinity: 'Dark',
    masteryRequirement: 'Apprentice',
    manaRequirement: 24,
    powerBonus: 5,
    effects: 'ใช้เงาของศัตรูเองตรึงการเคลื่อนไหวชั่วคราว',
    limitations: 'ผลสั้นลงหากศัตรูมีพละกำลังสูงกว่ามาก'
  },
  {
    id: 'spell_dark_soul_drain',
    name: 'คลื่นสูบพลังวิญญาณ (Abyssal Vitality Siphon)',
    affinity: 'Dark',
    masteryRequirement: 'Expert',
    manaRequirement: 52,
    powerBonus: 10,
    effects: 'ดูดซับพลังชีวิตและมานาจากอสูรมาฟื้นฟูผู้ร่าย',
    limitations: 'ไม่ได้ผลกับโกเลมหรือสิ่งปลูกสร้างไร้ชีวิต'
  },
  {
    id: 'spell_dark_eclipse_singularity',
    name: 'สุริยคราสมรณะกลืนมิติ (Eclipse Void Collapse)',
    affinity: 'Dark',
    masteryRequirement: 'Grandmaster',
    manaRequirement: 90,
    powerBonus: 17,
    effects: 'เปิดรอยแยกแห่งความมืดดูดกลืนศัตรูและบดขยี้ด้วยแรงดันมิติ',
    limitations: 'เวทต้องห้ามระดับ Grandmaster ที่ต้องควบคุมสติอย่างเคร่งครัด'
  }
];

// Helper functions
export function getBlessingById(id?: string): BlessingDefinition | undefined {
  if (!id) return undefined;
  return ISEKAI_BLESSINGS_CATALOG.find((b) => b.id === id);
}

export function getAwakeningAbilityById(id?: string): AwakeningAbilityDefinition | undefined {
  if (!id) return undefined;
  return HUNTER_AWAKENING_ABILITIES.find((a) => a.id === id);
}

export function getSpellById(id: string): IsekaiMagicSpellDefinition | undefined {
  return ISEKAI_MAGIC_SPELLS.find((s) => s.id === id);
}

export function rollIsekaiBlessingForRarity(
  rng: SeededRNG,
  preferredRarity: LifeRarity
): BlessingDefinition {
  const matching = ISEKAI_BLESSINGS_CATALOG.filter((b) => b.rarity === preferredRarity);
  if (matching.length > 0) {
    return rng.pick(matching);
  }
  return rng.pick(ISEKAI_BLESSINGS_CATALOG);
}

export function rollHunterAwakeningAbility(
  rng: SeededRNG,
  preferredRarity: LifeRarity
): AwakeningAbilityDefinition {
  const matching = HUNTER_AWAKENING_ABILITIES.filter((a) => a.rarity === preferredRarity);
  if (matching.length > 0 && rng.chance(0.75)) {
    return rng.pick(matching);
  }
  return rng.weightedPick(
    HUNTER_AWAKENING_ABILITIES.map((a) => ({
      item: a,
      weight:
        a.rarity === 'Common'
          ? 45
          : a.rarity === 'Uncommon'
          ? 30
          : a.rarity === 'Rare'
          ? 16
          : a.rarity === 'Epic'
          ? 7
          : 2
    }))
  );
}

// ============================================================================
// 4. PHASE 8.7: UNIFIED POWER DEFINITIONS (SINGLE SOURCE OF TRUTH)
// ============================================================================
const HUNTER_STARTER_SKILL_MAP: Record<string, { starter: string[]; learnable: string[]; limitations: string[] }> = {
  awk_titan_muscle: {
    starter: ['p87_h_phys_01'],
    learnable: ['p87_h_phys_01', 'p87_h_phys_02', 'p87_h_phys_03', 'p87_h_phys_04', 'p87_h_phys_05', 'p87_h_phys_06', 'p87_h_phys_07', 'p87_h_phys_08', 'p87_h_phys_09', 'p87_h_phys_10'],
    limitations: ['ต้องใช้ระยะประชิดและสร้างภาระต่อกล้ามเนื้อเมื่อใช้ต่อเนื่อง'],
  },
  awk_sonic_edge: {
    starter: ['p87_h_res_01'],
    learnable: ['p87_h_res_01', 'p87_h_res_02', 'p87_h_res_03', 'p87_h_res_04', 'p87_h_res_05', 'p87_h_res_06', 'p87_h_res_07', 'p87_h_res_08', 'p87_h_res_09', 'p87_h_res_10'],
    limitations: ['ต้องใช้อาวุธมีคมเป็นสื่อนำคลื่นความถี่สูง และไม่สามารถใช้ทักษะนี้ได้หากยังไม่ตื่นพลัง'],
  },
  awk_arcane_pulse: {
    starter: ['p87_h_rng_01'],
    learnable: ['p87_h_rng_01', 'p87_h_rng_02', 'p87_h_rng_03', 'p87_h_rng_04', 'p87_h_rng_05', 'p87_h_rng_06', 'p87_h_rng_07', 'p87_h_rng_08', 'p87_h_rng_09', 'p87_h_rng_10'],
    limitations: ['พลังป้องกันระยะประชิดต่ำ ต้องรักษาระยะห่างจากมอนสเตอร์'],
  },
  awk_gravity_domain: {
    starter: ['p87_h_unq_01'],
    learnable: ['p87_h_unq_01', 'p87_h_unq_02', 'p87_h_unq_03', 'p87_h_unq_07', 'p87_h_unq_09', 'p87_h_unq_10', 'p87_h_ctl_02', 'p87_h_ctl_08', 'p87_h_ctl_10'],
    limitations: ['กินมานาสูงมากและต้องควบคุมรัศมีแรงโน้มถ่วงไม่ให้กระทบทีม'],
  },
  awk_azure_plasma: {
    starter: ['p87_h_elm_01'],
    learnable: ['p87_h_elm_01', 'p87_h_elm_02', 'p87_h_elm_04', 'p87_h_elm_05', 'p87_h_elm_06', 'p87_h_elm_07', 'p87_h_elm_09', 'p87_h_elm_10'],
    limitations: ['ความร้อนสะสมสูงและประสิทธิภาพลดลงในพื้นที่อับอากาศหรือใต้น้ำ'],
  },
  awk_frost_zero: {
    starter: ['p87_h_elm_03'],
    learnable: ['p87_h_elm_03', 'p87_h_elm_04', 'p87_h_elm_05', 'p87_h_elm_06', 'p87_h_elm_08', 'p87_h_elm_09', 'p87_h_elm_10'],
    limitations: ['อานุภาพลดลงเมื่อปะทะมอนสเตอร์ธาตุไฟระดับสูงในดันเจี้ยนลาวา'],
  },
  awk_cellular_regen: {
    starter: ['p87_h_heal_01'],
    learnable: ['p87_h_heal_01', 'p87_h_heal_02', 'p87_h_heal_03', 'p87_h_heal_04', 'p87_h_heal_05', 'p87_h_heal_06', 'p87_h_heal_07', 'p87_h_heal_08', 'p87_h_heal_09', 'p87_h_heal_10'],
    limitations: ['พลังโจมตีโดยตรงต่ำ ต้องพึ่งพาแนวหน้าในการคุ้มกันระหว่างร่ายเวทรักษา'],
  },
  awk_sanctuary_halo: {
    starter: ['p87_h_heal_01', 'p87_h_heal_05'],
    learnable: ['p87_h_heal_01', 'p87_h_heal_02', 'p87_h_heal_03', 'p87_h_heal_04', 'p87_h_heal_05', 'p87_h_heal_06', 'p87_h_heal_07', 'p87_h_heal_08', 'p87_h_heal_09', 'p87_h_heal_10'],
    limitations: ['คลื่นแสงสว่างจ้าอาจดึงดูดความสนใจของมอนสเตอร์ในบริเวณใกล้เคียง'],
  },
  awk_kinetic_barrier: {
    starter: ['p87_h_def_01'],
    learnable: ['p87_h_def_01', 'p87_h_def_02', 'p87_h_def_03', 'p87_h_def_04', 'p87_h_def_05', 'p87_h_def_06', 'p87_h_def_07', 'p87_h_def_08', 'p87_h_def_09', 'p87_h_def_10'],
    limitations: ['หากบาเรียรับความเสียหายเกินขีดจำกัดในคราวเดียวจะเกิดแรงสะท้อนกลับ'],
  },
  awk_adamant_skin: {
    starter: ['p87_h_def_02'],
    learnable: ['p87_h_def_01', 'p87_h_def_02', 'p87_h_def_03', 'p87_h_def_05', 'p87_h_def_06', 'p87_h_def_08', 'p87_h_def_10', 'p87_h_phys_04'],
    limitations: ['ความคล่องตัวลดลงขณะเปิดใช้งานผิวหนังเกราะเหล็กกล้าเต็มกำลัง'],
  },
  awk_shadow_construct: {
    starter: ['p87_h_sum_02'],
    learnable: ['p87_h_sum_01', 'p87_h_sum_02', 'p87_h_sum_03', 'p87_h_sum_04', 'p87_h_sum_05', 'p87_h_sum_06', 'p87_h_sum_07', 'p87_h_sum_08', 'p87_h_sum_09', 'p87_h_sum_10'],
    limitations: ['ต้องใช้มานาหล่อเลี้ยงทหารเงาตลอดเวลาที่อัญเชิญ'],
  },
  awk_spirit_familiar: {
    starter: ['p87_h_sum_01'],
    learnable: ['p87_h_sum_01', 'p87_h_sum_02', 'p87_h_sum_03', 'p87_h_sum_04', 'p87_h_sum_05', 'p87_h_sum_06', 'p87_h_sum_07', 'p87_h_sum_08', 'p87_h_sum_09', 'p87_h_sum_10'],
    limitations: ['หากร่างอัญเชิญถูกทำลายกะทันหัน ผู้ร่ายจะได้รับผลกระทบทางจิตใจชั่วคราว'],
  },
  awk_thermal_radar: {
    starter: ['p87_h_det_01'],
    learnable: ['p87_h_det_01', 'p87_h_det_02', 'p87_h_det_03', 'p87_h_det_04', 'p87_h_det_05', 'p87_h_det_06', 'p87_h_det_07', 'p87_h_det_08', 'p87_h_det_09', 'p87_h_det_10'],
    limitations: ['เป็นพลังสายตรวจจับและวิเคราะห์ ไม่ได้เพิ่มพลังทำลายล้างโดยตรง'],
  },
  awk_structural_eye: {
    starter: ['p87_h_det_01', 'p87_h_det_05'],
    learnable: ['p87_h_det_01', 'p87_h_det_02', 'p87_h_det_03', 'p87_h_det_04', 'p87_h_det_05', 'p87_h_det_06', 'p87_h_det_07', 'p87_h_det_08', 'p87_h_det_09', 'p87_h_det_10'],
    limitations: ['การใช้เนตรวิเคราะห์โครงสร้างมิติต่อเนื่องจะทำให้เกิดความล้าทางสายตาและสมอง'],
  },
  awk_tactical_link: {
    starter: ['p87_h_sup_01'],
    learnable: ['p87_h_sup_01', 'p87_h_sup_02', 'p87_h_sup_03', 'p87_h_sup_04', 'p87_h_sup_05', 'p87_h_sup_06', 'p87_h_sup_07', 'p87_h_sup_08', 'p87_h_sup_09', 'p87_h_sup_10'],
    limitations: ['แสดงประสิทธิภาพสูงสุดเมื่อปฏิบัติภารกิจร่วมกับทีมเรด'],
  },
  awk_ether_overclock: {
    starter: ['p87_h_sup_01', 'p87_h_sup_05'],
    learnable: ['p87_h_sup_01', 'p87_h_sup_02', 'p87_h_sup_03', 'p87_h_sup_04', 'p87_h_sup_05', 'p87_h_sup_06', 'p87_h_sup_07', 'p87_h_sup_08', 'p87_h_sup_09', 'p87_h_sup_10'],
    limitations: ['ใช้มานาตามจำนวนพันธมิตรที่อยู่ในรัศมีสนามพลัง'],
  },
  awk_phase_step: {
    starter: ['p87_h_ass_01', 'p87_h_ass_02'],
    learnable: ['p87_h_ass_01', 'p87_h_ass_02', 'p87_h_ass_03', 'p87_h_ass_04', 'p87_h_ass_05', 'p87_h_ass_06', 'p87_h_ass_07', 'p87_h_ass_08', 'p87_h_ass_09', 'p87_h_ass_10', 'p87_h_unq_02', 'p87_h_unq_09'],
    limitations: ['ต้องมองเห็นจุดหมายปลายทางในการก้าวพริบตาผ่านเงามิติ'],
  },
  awk_void_sovereign: {
    starter: ['p87_h_unq_01', 'p87_h_ctl_01'],
    learnable: ['p87_h_unq_01', 'p87_h_unq_02', 'p87_h_unq_03', 'p87_h_unq_04', 'p87_h_unq_05', 'p87_h_unq_06', 'p87_h_unq_07', 'p87_h_unq_08', 'p87_h_unq_09', 'p87_h_unq_10', 'p87_h_ctl_08', 'p87_h_ctl_10'],
    limitations: ['พลังระดับตำนานที่ต้องอาศัยความเสถียรของพลังและมานาสูงมาก'],
  },
};

const ISEKAI_STARTER_SKILL_MAP: Record<string, { starter: string[]; learnable: string[] }> = {
  blessing_strength: {
    starter: ['skill_swordsmanship', 'p87_c_surv_01'],
    learnable: ['skill_swordsmanship', 'skill_aura_reinforcement', 'skill_isekai_sundering_cleave', 'p87_i_fire_02', 'p87_i_ert_03'],
  },
  blessing_wisdom: {
    starter: ['p87_i_arc_01'],
    learnable: ['p87_i_arc_01', 'p87_i_arc_02', 'p87_i_arc_03', 'p87_i_arc_04', 'p87_i_arc_05', 'p87_i_arc_06', 'p87_i_arc_07', 'p87_i_arc_08'],
  },
  blessing_healing: {
    starter: ['p87_i_hly_01'],
    learnable: ['p87_i_hly_01', 'p87_i_hly_02', 'p87_i_hly_03', 'p87_i_hly_04', 'p87_i_hly_05', 'p87_i_hly_06', 'p87_i_hly_07', 'p87_i_hly_08'],
  },
  blessing_elemental: {
    starter: ['p87_i_fire_01', 'p87_i_wat_01'],
    learnable: [
      'p87_i_fire_01', 'p87_i_fire_03', 'p87_i_fire_05', 'p87_i_fire_06', 'p87_i_fire_07', 'p87_i_fire_08',
      'p87_i_wat_01', 'p87_i_wat_02', 'p87_i_wat_05', 'p87_i_wat_07', 'p87_i_wat_08',
      'p87_i_wnd_01', 'p87_i_wnd_04', 'p87_i_wnd_05', 'p87_i_wnd_07', 'p87_i_wnd_08',
      'p87_i_ert_01', 'p87_i_ert_02', 'p87_i_ert_05', 'p87_i_ert_07', 'p87_i_ert_08',
    ],
  },
  blessing_destiny: {
    starter: ['p87_i_wnd_01'],
    learnable: ['p87_i_wnd_01', 'p87_i_wnd_02', 'p87_i_wnd_03', 'p87_i_arc_02', 'p87_i_hly_03'],
  },
  blessing_learning: {
    starter: ['p87_i_arc_01'],
    learnable: ['p87_i_arc_01', 'p87_i_arc_02', 'p87_i_arc_03', 'p87_i_arc_04', 'p87_i_arc_05', 'p87_i_arc_06', 'p87_i_fire_01', 'p87_i_wat_01', 'p87_i_wnd_01', 'p87_i_ert_01'],
  },
  blessing_protection: {
    starter: ['p87_i_ert_01'],
    learnable: ['p87_i_ert_01', 'p87_i_ert_03', 'p87_i_ert_07', 'p87_i_ert_08', 'p87_i_hly_03', 'p87_i_hly_04'],
  },
  blessing_perception: {
    starter: ['p87_i_arc_02'],
    learnable: ['p87_i_arc_01', 'p87_i_arc_02', 'p87_i_wnd_01', 'p87_i_wnd_02', 'p87_i_wat_03'],
  },
  blessing_nature: {
    starter: ['p87_i_wat_01'],
    learnable: ['p87_i_wat_01', 'p87_i_wat_02', 'p87_i_wat_03', 'p87_i_wnd_01', 'p87_i_wnd_02', 'p87_i_ert_01', 'p87_i_hly_01'],
  },
  blessing_creation: {
    starter: ['p87_i_arc_04'],
    learnable: ['p87_i_arc_01', 'p87_i_arc_04', 'p87_i_fire_01', 'p87_i_ert_01', 'p87_i_ert_07'],
  },
  blessing_command: {
    starter: ['p87_i_hly_03'],
    learnable: ['p87_i_hly_03', 'p87_i_hly_04', 'p87_i_hly_07', 'p87_i_hly_08', 'p87_i_arc_03', 'p87_i_arc_06'],
  },
  blessing_adaptation: {
    starter: ['p87_i_ert_01'],
    learnable: ['p87_i_ert_01', 'p87_i_ert_03', 'p87_i_wat_01', 'p87_i_wat_04', 'p87_i_wnd_03', 'p87_i_fire_04'],
  },
  blessing_starlight_covenant: {
    starter: ['p87_i_arc_01', 'p87_i_hly_01'],
    learnable: ['p87_i_arc_01', 'p87_i_arc_02', 'p87_i_arc_03', 'p87_i_arc_05', 'p87_i_arc_06', 'p87_i_arc_07', 'p87_i_arc_08', 'p87_i_hly_06', 'p87_i_hly_08'],
  },
  blessing_primordial_genesis: {
    starter: ['p87_i_fire_01', 'p87_i_arc_01', 'p87_i_hly_01'],
    learnable: [
      'p87_i_fire_01', 'p87_i_fire_03', 'p87_i_fire_06', 'p87_i_fire_08',
      'p87_i_wat_01', 'p87_i_wat_05', 'p87_i_wat_08',
      'p87_i_wnd_01', 'p87_i_wnd_05', 'p87_i_wnd_08',
      'p87_i_ert_01', 'p87_i_ert_07', 'p87_i_ert_08',
      'p87_i_hly_01', 'p87_i_hly_05', 'p87_i_hly_08',
      'p87_i_arc_01', 'p87_i_arc_05', 'p87_i_arc_08',
    ],
  },
};

export const POWER_DEFINITIONS_CATALOG: PowerDefinition[] = [
  ...HUNTER_AWAKENING_ABILITIES.map((a): PowerDefinition => {
    const mapInfo = HUNTER_STARTER_SKILL_MAP[a.id] || {
      starter: ['p87_h_phys_01'],
      learnable: ['p87_h_phys_01'],
      limitations: ['ต้องตื่นพลังและมีมานาเพียงพอในการใช้งาน'],
    };
    return {
      powerId: a.id,
      worldType: 'hunter',
      powerName: a.name,
      powerCategory: a.type,
      awakeningType: a.type,
      rarity: a.rarity,
      requiresAwakening: true,
      description: a.description,
      starterSkillIds: mapInfo.starter,
      learnableSkillIds: mapInfo.learnable,
      statModifiers: a.effects.statGrowthBonus || {},
      flatPowerBonus: a.effects.flatPowerBonus,
      limitations: mapInfo.limitations,
      evolutionRoutes: [
        {
          targetPowerName: a.secondAwakeningName,
          requiredSkillId: mapInfo.starter[0],
          requiredMastery: 75,
          bonusPower: a.secondAwakeningBonusPower,
          description: a.secondAwakeningDesc,
        },
      ],
    };
  }),
  ...ISEKAI_BLESSINGS_CATALOG.map((b): PowerDefinition => {
    const mapInfo = ISEKAI_STARTER_SKILL_MAP[b.id] || {
      starter: ['p87_i_arc_01'],
      learnable: ['p87_i_arc_01'],
    };
    return {
      powerId: b.id,
      worldType: 'isekai',
      powerName: b.name,
      powerCategory: 'Divine Blessing',
      rarity: b.rarity,
      requiresAwakening: true,
      description: b.description,
      starterSkillIds: mapInfo.starter,
      learnableSkillIds: mapInfo.learnable,
      statModifiers: b.passiveEffects.statGrowthBonus || {},
      flatPowerBonus: b.passiveEffects.flatPowerBonus || 4,
      limitations: [b.limitations],
      evolutionRoutes: b.evolutionPaths.map((ev) => ({
        targetPowerName: ev.targetName,
        requiredSkillId: mapInfo.starter[0],
        requiredMastery: 70,
        bonusPower: ev.bonusPower,
        description: ev.description,
      })),
    };
  }),
];

export function getPowerDefinitionById(powerId?: string): PowerDefinition | undefined {
  if (!powerId) return undefined;
  return POWER_DEFINITIONS_CATALOG.find((p) => p.powerId === powerId);
}

