import { SkillDefinition } from '../../types/game';
import { PHASE87_ALL_180_SKILLS } from './phase87Skills';

export const BASE_SKILLS_DATA: SkillDefinition[] = [
  // ==========================================================
  // COMMON SKILLS (preserved IDs + prerequisites)
  // ==========================================================
  {
    id: 'skill_athletics',
    name: 'สมรรถนะกายภาพขั้นสูง',
    description: 'พื้นฐานการเคลื่อนไหว การวิ่ง และการทรงตัวในทุกสภาพแวดล้อม',
    world: 'common',
    category: 'combat',
    tier: 1,
    maxLevel: 10,
    basePowerBonus: 4,
    effects: { missionPowerBonusPerLevel: 2, defenseBonusPerLevel: 1 }
  },
  {
    id: 'skill_scholarship',
    name: 'ศาสตร์แห่งปัญญาชน',
    description: 'ความรู้ด้านประวัติศาสตร์ คณิตศาสตร์ และการวิเคราะห์ข้อมูล',
    world: 'common',
    category: 'intellectual',
    specialization: 'Scholar',
    tier: 1,
    maxLevel: 10,
    basePowerBonus: 3,
    effects: { manaEfficiencyPerLevel: 2, trapDetectionPerLevel: 1 }
  },
  {
    id: 'skill_diplomacy',
    name: 'ศิลปะการเจรจาและผู้นำ',
    description: 'การบริหารคน การพูดในที่สาธารณะ และการต่อรองผลประโยชน์',
    world: 'common',
    category: 'social',
    specialization: 'Merchant',
    tier: 1,
    maxLevel: 10,
    basePowerBonus: 3,
    effects: { missionPowerBonusPerLevel: 1 }
  },
  {
    id: 'skill_first_aid',
    name: 'เวชศาสตร์ฉุกเฉินและสมุนไพร',
    description: 'การปฐมพยาบาลและรักษาบาดแผลเบื้องต้นในยามวิกฤต',
    world: 'common',
    category: 'survival',
    specialization: 'Healer',
    tier: 1,
    maxLevel: 10,
    basePowerBonus: 4,
    effects: { healingBonusPerLevel: 3 }
  },
  {
    id: 'skill_finance',
    name: 'การบริหารทุนและพาณิชย์',
    description: 'เข้าใจกลไกตลาด การเก็งกำไร และการจัดการทรัพย์สิน',
    world: 'common',
    category: 'intellectual',
    specialization: 'Merchant',
    tier: 2,
    prerequisiteSkillIds: ['skill_diplomacy'],
    minPrerequisiteLevel: 2,
    maxLevel: 10,
    basePowerBonus: 3
  },

  // ==========================================================
  // ISEKAI SKILLS & CLASS SKILL TREES (Warrior, Knight, Mage, Healer, Ranger, Craftsman)
  // ==========================================================
  {
    id: 'skill_swordsmanship',
    name: 'วิชาดาบภาคีอัศวิน (Sword Mastery)',
    description: 'เพลงดาบมาตรฐานแห่งราชอาณาจักรที่ผสานความเร็วและพลังฟัน',
    world: 'isekai',
    category: 'combat',
    specialization: 'Warrior',
    tier: 1,
    maxLevel: 10,
    basePowerBonus: 6,
    effects: { missionPowerBonusPerLevel: 3 }
  },
  {
    id: 'skill_aura_reinforcement',
    name: 'ปราณออร่าห่อหุ้มกายา (Aura Reinforcement)',
    description: 'หลอมรวมมานาเข้ากับกล้ามเนื้อและศัสตราวุธเพื่อทะลวงเกราะอสูร',
    world: 'isekai',
    category: 'combat',
    specialization: 'Warrior',
    tier: 2,
    prerequisiteSkillIds: ['skill_swordsmanship'],
    minPrerequisiteLevel: 3,
    maxLevel: 10,
    basePowerBonus: 8,
    effects: { missionPowerBonusPerLevel: 4, defenseBonusPerLevel: 2 }
  },
  {
    id: 'skill_isekai_sundering_cleave',
    name: 'เพลงดาบผ่าปฐพี (Sundering Aura Cleave)',
    description: 'ปลดปล่อยคลื่นดาบปราณออร่าบดขยี้แนวหน้าศัตรู',
    world: 'isekai',
    category: 'combat',
    specialization: 'Warrior',
    tier: 3,
    prerequisiteSkillIds: ['skill_aura_reinforcement'],
    minPrerequisiteLevel: 4,
    maxLevel: 10,
    basePowerBonus: 10,
    effects: { missionPowerBonusPerLevel: 5 }
  },
  {
    id: 'skill_isekai_shield_wall',
    name: 'วิชาโล่ปราการศักดิ์สิทธิ์ (Royal Shield Wall)',
    description: 'ตั้งรับแรงกระแทกของอสูรขนาดยักษ์และคุ้มกันแนวหลัง',
    world: 'isekai',
    category: 'combat',
    specialization: 'Knight',
    tier: 1,
    maxLevel: 10,
    basePowerBonus: 5,
    effects: { defenseBonusPerLevel: 4 }
  },
  {
    id: 'skill_isekai_chivalric_vow',
    name: 'สัตย์ปฏิญาณอัศวินผู้พิทักษ์ (Chivalric Aegis Vow)',
    description: 'เพิ่มพลังป้องกันและความต้านทานคำสาปเมื่อต่อสู้ร่วมกับปาร์ตี้',
    world: 'isekai',
    category: 'combat',
    specialization: 'Knight',
    tier: 2,
    prerequisiteSkillIds: ['skill_isekai_shield_wall'],
    minPrerequisiteLevel: 3,
    maxLevel: 10,
    basePowerBonus: 7,
    effects: { defenseBonusPerLevel: 5, healingBonusPerLevel: 1 }
  },
  {
    id: 'skill_elemental_magic',
    name: 'มนตราธาตุทั้งสี่ (Elemental Magic)',
    description: 'การควบแน่นมานาเป็นเปลวเพลิง วารี วายุ และปฐพี',
    world: 'isekai',
    category: 'magic',
    specialization: 'Mage',
    tier: 1,
    maxLevel: 10,
    basePowerBonus: 6,
    effects: { missionPowerBonusPerLevel: 3, manaEfficiencyPerLevel: 2 }
  },
  {
    id: 'skill_ancient_runes',
    name: 'อักขระรูนบรรพกาล (Ancient Runes)',
    description: 'ภาษาเวทโบราณที่สามารถเขียนทับกฎธรรมชาติในเขาวงกต',
    world: 'isekai',
    category: 'magic',
    specialization: 'Mage',
    tier: 2,
    prerequisiteSkillIds: ['skill_elemental_magic'],
    minPrerequisiteLevel: 3,
    maxLevel: 10,
    basePowerBonus: 9,
    effects: { missionPowerBonusPerLevel: 4, manaEfficiencyPerLevel: 3 }
  },
  {
    id: 'skill_isekai_archmage_chant',
    name: 'การร่ายเวทไร้เสียงซ้อนทับ (Dual Silent Incantation)',
    description: 'ศาสตร์สูงสุดของหอคอยศิลา ร่ายเวทสองบทพร้อมกันโดยไม่ต้องเอ่ยคำร่าย',
    world: 'isekai',
    category: 'magic',
    specialization: 'Mage',
    tier: 3,
    prerequisiteSkillIds: ['skill_ancient_runes'],
    minPrerequisiteLevel: 5,
    maxLevel: 10,
    basePowerBonus: 11,
    effects: { missionPowerBonusPerLevel: 5, manaEfficiencyPerLevel: 4 }
  },
  {
    id: 'skill_isekai_holy_prayer',
    name: 'มนตราแห่งแสงและการเยียวยา (Divine Restoration)',
    description: 'อัญเชิญพรแห่งวิหารเพื่อสมานบาดแผลและชำระล้างพิษ',
    world: 'isekai',
    category: 'magic',
    specialization: 'Healer',
    tier: 1,
    maxLevel: 10,
    basePowerBonus: 5,
    effects: { healingBonusPerLevel: 4 }
  },
  {
    id: 'skill_isekai_sanctuary_hymn',
    name: 'บทสวดเขตแดนนิรันดร์ (Sanctuary Hymn)',
    description: 'กางม่านพลังศักดิ์สิทธิ์ลดความเสี่ยงบาดเจ็บสาหัสให้ทั้งปาร์ตี้',
    world: 'isekai',
    category: 'magic',
    specialization: 'Healer',
    tier: 2,
    prerequisiteSkillIds: ['skill_isekai_holy_prayer'],
    minPrerequisiteLevel: 3,
    maxLevel: 10,
    basePowerBonus: 7,
    effects: { healingBonusPerLevel: 5, defenseBonusPerLevel: 2 }
  },
  {
    id: 'skill_isekai_sylvan_archery',
    name: 'ธนูสายลมและการแกะรอยป่า (Sylvan Archery)',
    description: 'ยิงธนูเวทแม่นยำและตรวจจับกับดักในเขาวงกตธรรมชาติ',
    world: 'isekai',
    category: 'survival',
    specialization: 'Ranger',
    tier: 1,
    maxLevel: 10,
    basePowerBonus: 5,
    effects: { missionPowerBonusPerLevel: 2, trapDetectionPerLevel: 4 }
  },
  {
    id: 'skill_alchemy_craft',
    name: 'การแปรธาตุและปรุงยาเวท (Alchemy & Runecraft)',
    description: 'สกัดแก่นเวทจากอสูรและสมุนไพรเป็นโพชั่นและยุทธภัณฑ์ล้ำค่า',
    world: 'isekai',
    category: 'craft',
    specialization: 'Craftsman',
    tier: 1,
    maxLevel: 10,
    basePowerBonus: 4,
    effects: { healingBonusPerLevel: 2, manaEfficiencyPerLevel: 2 }
  },
  {
    id: 'skill_isekai_mythic_forging',
    name: 'การตีหลอมศัสตรามิธริล (Mithril & Core Forging)',
    description: 'เสริมความทนทานและพลังแฝงของอาวุธและชุดเกราะ',
    world: 'isekai',
    category: 'craft',
    specialization: 'Craftsman',
    tier: 2,
    prerequisiteSkillIds: ['skill_alchemy_craft'],
    minPrerequisiteLevel: 3,
    maxLevel: 10,
    basePowerBonus: 7,
    effects: { missionPowerBonusPerLevel: 3, defenseBonusPerLevel: 3 }
  },

  // ==========================================================
  // HUNTER SPECIALIZATION SKILL TREES (8 SPECIALIZATIONS, 3-4 SKILLS EACH WITH PREREQUISITES)
  // ==========================================================

  // 1. FIGHTER TREE
  {
    id: 'skill_cqc_combat',
    name: 'Weapon Mastery (ความชำนาญศัสตราต่อต้านมอนสเตอร์)',
    description: 'ทักษะการใช้อาวุธระยะประชิดในพื้นที่แคบของเกต',
    world: 'hunter',
    category: 'combat',
    specialization: 'Fighter',
    tier: 1,
    maxLevel: 10,
    basePowerBonus: 6,
    effects: { missionPowerBonusPerLevel: 3 }
  },
  {
    id: 'skill_fighter_battle_instinct',
    name: 'Battle Instinct (สัญชาตญาณสมรภูมิเดือด)',
    description: 'อ่านจังหวะโจมตีของมอนสเตอร์และสวนกลับในเสี้ยววินาที',
    world: 'hunter',
    category: 'combat',
    specialization: 'Fighter',
    tier: 2,
    prerequisiteSkillIds: ['skill_cqc_combat'],
    minPrerequisiteLevel: 2,
    maxLevel: 10,
    basePowerBonus: 7,
    effects: { missionPowerBonusPerLevel: 3, defenseBonusPerLevel: 1 }
  },
  {
    id: 'skill_fighter_power_strike',
    name: 'Power Strike (คมดาบทะลวงแก่นอสูร)',
    description: 'รวบรวมอีเธอร์ไว้ที่ปลายอาวุธเพื่อเจาะเกราะบอสโดยตรง',
    world: 'hunter',
    category: 'combat',
    specialization: 'Fighter',
    tier: 3,
    prerequisiteSkillIds: ['skill_fighter_battle_instinct'],
    minPrerequisiteLevel: 4,
    maxLevel: 10,
    basePowerBonus: 9,
    effects: { missionPowerBonusPerLevel: 4 }
  },
  {
    id: 'skill_awakened_burst',
    name: 'Combat Discipline & Limit Burst (ระเบิดขีดจำกัดสายเลือดฮันเตอร์)',
    description: 'เร่งการทำงานของแก่นพลังในหัวใจเพื่อต่อกรกับบอสระดับสูง',
    world: 'hunter',
    category: 'combat',
    specialization: 'Fighter',
    tier: 4,
    prerequisiteSkillIds: ['skill_fighter_power_strike'],
    minPrerequisiteLevel: 5,
    maxLevel: 10,
    basePowerBonus: 11,
    effects: { missionPowerBonusPerLevel: 5 }
  },

  // 2. TANK TREE
  {
    id: 'skill_tank_defense_mastery',
    name: 'Defense Mastery (พื้นฐานการตั้งรับแนวหน้า)',
    description: 'จัดระเบียบร่างกายและโล่เพื่อรับแรงปะทะแทนสมาชิกทีม',
    world: 'hunter',
    category: 'combat',
    specialization: 'Tank',
    tier: 1,
    maxLevel: 10,
    basePowerBonus: 5,
    effects: { defenseBonusPerLevel: 4 }
  },
  {
    id: 'skill_tank_iron_body',
    name: 'Iron Body (กายาเหล็กกล้าอีเธอร์)',
    description: 'เสริมความหนาแน่นของกล้ามเนื้อและกระดูก ลดโอกาสบาดเจ็บหนัก',
    world: 'hunter',
    category: 'combat',
    specialization: 'Tank',
    tier: 2,
    prerequisiteSkillIds: ['skill_tank_defense_mastery'],
    minPrerequisiteLevel: 2,
    maxLevel: 10,
    basePowerBonus: 7,
    effects: { defenseBonusPerLevel: 5 }
  },
  {
    id: 'skill_tank_aegis_guard',
    name: 'Aegis Guard & Damage Reduction (ปราการพิทักษ์ทีมเรด)',
    description: 'ดูดซับแรงระเบิดในห้องบอสและลดความเสียหายของปาร์ตี้ทั้งหมด',
    world: 'hunter',
    category: 'combat',
    specialization: 'Tank',
    tier: 3,
    prerequisiteSkillIds: ['skill_tank_iron_body'],
    minPrerequisiteLevel: 4,
    maxLevel: 10,
    basePowerBonus: 9,
    effects: { defenseBonusPerLevel: 6, missionPowerBonusPerLevel: 2 }
  },

  // 3. ASSASSIN TREE
  {
    id: 'skill_assassin_shadow_step',
    name: 'Shadow Footwork (ก้าวเงาไร้เสียง)',
    description: 'เคลื่อนที่ในจุดบอดของมอนสเตอร์โดยไม่ปล่อยคลื่นอีเธอร์',
    world: 'hunter',
    category: 'combat',
    specialization: 'Assassin',
    tier: 1,
    maxLevel: 10,
    basePowerBonus: 6,
    effects: { missionPowerBonusPerLevel: 3, trapDetectionPerLevel: 2 }
  },
  {
    id: 'skill_assassin_vital_pierce',
    name: 'Vital Point Pierce (แทงทะลุจุดตาย)',
    description: 'เล็งโจมตีข้อต่อและจุดศูนย์รวมประสาทของมอนสเตอร์',
    world: 'hunter',
    category: 'combat',
    specialization: 'Assassin',
    tier: 2,
    prerequisiteSkillIds: ['skill_assassin_shadow_step'],
    minPrerequisiteLevel: 3,
    maxLevel: 10,
    basePowerBonus: 8,
    effects: { missionPowerBonusPerLevel: 4 }
  },
  {
    id: 'skill_assassin_phantom_execution',
    name: 'Phantom Execution (สังหารพริบตามิติมืด)',
    description: 'ปลิดชีพเป้าหมายสำคัญก่อนที่ศัตรูจะทันตั้งตัว',
    world: 'hunter',
    category: 'combat',
    specialization: 'Assassin',
    tier: 3,
    prerequisiteSkillIds: ['skill_assassin_vital_pierce'],
    minPrerequisiteLevel: 5,
    maxLevel: 10,
    basePowerBonus: 10,
    effects: { missionPowerBonusPerLevel: 5 }
  },

  // 4. MAGE TREE
  {
    id: 'skill_ether_control',
    name: 'Ether Control (การควบคุมคลื่นพลังอีเธอร์)',
    description: 'ระเบิดพลังของผู้ตื่นพลังเพื่อเสริมความรุนแรงของสกิลเวท',
    world: 'hunter',
    category: 'magic',
    specialization: 'Mage',
    tier: 1,
    maxLevel: 10,
    basePowerBonus: 6,
    effects: { missionPowerBonusPerLevel: 3, manaEfficiencyPerLevel: 2 }
  },
  {
    id: 'skill_mage_spell_amplification',
    name: 'Spell Amplification (การบีบอัดอนุภาคเวททำลายล้าง)',
    description: 'เพิ่มความหนาแน่นของกระสุนและคลื่นอีเธอร์ก่อนปล่อยโจมตี',
    world: 'hunter',
    category: 'magic',
    specialization: 'Mage',
    tier: 2,
    prerequisiteSkillIds: ['skill_ether_control'],
    minPrerequisiteLevel: 3,
    maxLevel: 10,
    basePowerBonus: 8,
    effects: { missionPowerBonusPerLevel: 4, manaEfficiencyPerLevel: 2 }
  },
  {
    id: 'skill_mage_cataclysm_convergence',
    name: 'Cataclysm Convergence (มหาเวทถล่มรังอสูร)',
    description: 'กวาดล้างมอนสเตอร์ทั้งโถงดันเจี้ยนด้วยการโจมตีวงกว้าง',
    world: 'hunter',
    category: 'magic',
    specialization: 'Mage',
    tier: 3,
    prerequisiteSkillIds: ['skill_mage_spell_amplification'],
    minPrerequisiteLevel: 5,
    maxLevel: 10,
    basePowerBonus: 11,
    effects: { missionPowerBonusPerLevel: 5, manaEfficiencyPerLevel: 3 }
  },

  // 5. HEALER TREE
  {
    id: 'skill_healer_recovery_magic',
    name: 'Recovery Magic (เวทฟื้นฟูชีวภาพขั้นต้น)',
    description: 'ใช้คลื่นอีเธอร์สมานบาดแผลสดและห้ามเลือดในเกต',
    world: 'hunter',
    category: 'magic',
    specialization: 'Healer',
    tier: 1,
    maxLevel: 10,
    basePowerBonus: 5,
    effects: { healingBonusPerLevel: 4 }
  },
  {
    id: 'skill_healer_efficiency',
    name: 'Healing Efficiency & Emergency Treatment (การแพทย์ฉุกเฉินสนามรบ)',
    description: 'ฟื้นฟูผู้บาดเจ็บหนักอย่างรวดเร็วโดยใช้มานาน้อยลง',
    world: 'hunter',
    category: 'magic',
    specialization: 'Healer',
    tier: 2,
    prerequisiteSkillIds: ['skill_healer_recovery_magic'],
    minPrerequisiteLevel: 2,
    maxLevel: 10,
    basePowerBonus: 7,
    effects: { healingBonusPerLevel: 5, manaEfficiencyPerLevel: 2 }
  },
  {
    id: 'skill_healer_purification',
    name: 'Purification Halo (ชำระล้างพิษและคำสาปมิติ)',
    description: 'สลายพิษมอนสเตอร์และป้องกันอาการบาดเจ็บถาวรให้ทีมเรด',
    world: 'hunter',
    category: 'magic',
    specialization: 'Healer',
    tier: 3,
    prerequisiteSkillIds: ['skill_healer_efficiency'],
    minPrerequisiteLevel: 4,
    maxLevel: 10,
    basePowerBonus: 9,
    effects: { healingBonusPerLevel: 6, defenseBonusPerLevel: 2 }
  },

  // 6. SUPPORT TREE
  {
    id: 'skill_support_enhancement',
    name: 'Tactical Enhancement (เสริมสมรรถนะทีมเรด)',
    description: 'บัฟเพิ่มพลังโจมตีและความเร็วให้สมาชิกปาร์ตี้',
    world: 'hunter',
    category: 'magic',
    specialization: 'Support',
    tier: 1,
    maxLevel: 10,
    basePowerBonus: 5,
    effects: { missionPowerBonusPerLevel: 2, defenseBonusPerLevel: 2 }
  },
  {
    id: 'skill_support_team_coordination',
    name: 'Team Coordination & Mana Recovery (ประสานงานและฟื้นฟูมานา)',
    description: 'จัดจังหวะการเข้าทำของทีมและกระจายคลื่นฟื้นฟูมานา',
    world: 'hunter',
    category: 'social',
    specialization: 'Support',
    tier: 2,
    prerequisiteSkillIds: ['skill_support_enhancement'],
    minPrerequisiteLevel: 2,
    maxLevel: 10,
    basePowerBonus: 7,
    effects: { missionPowerBonusPerLevel: 3, manaEfficiencyPerLevel: 3 }
  },
  {
    id: 'skill_support_protective_field',
    name: 'Protective Field (สนามพลังคุ้มกันรอบทิศ)',
    description: 'กางม่านลดความเสี่ยงจากสภาพแวดล้อมวิปริตใน Red Gate',
    world: 'hunter',
    category: 'magic',
    specialization: 'Support',
    tier: 3,
    prerequisiteSkillIds: ['skill_support_team_coordination'],
    minPrerequisiteLevel: 4,
    maxLevel: 10,
    basePowerBonus: 9,
    effects: { defenseBonusPerLevel: 4, healingBonusPerLevel: 2 }
  },

  // 7. SUMMONER TREE
  {
    id: 'skill_summoner_pact_basics',
    name: 'Core Familiar Pact (พันธะอัญเชิญภูตหินเวท)',
    description: 'สร้างร่างอัญเชิญพื้นฐานช่วยลาดตระเวนและรับดาเมจ',
    world: 'hunter',
    category: 'magic',
    specialization: 'Summoner',
    tier: 1,
    maxLevel: 10,
    basePowerBonus: 6,
    effects: { missionPowerBonusPerLevel: 2, trapDetectionPerLevel: 2 }
  },
  {
    id: 'skill_summoner_legion_command',
    name: 'Legion Command (การควบคุมกองกำลังอัญเชิญ)',
    description: 'สั่งการร่างอัญเชิญหลายตัวพร้อมกันอย่างเป็นระบบ',
    world: 'hunter',
    category: 'magic',
    specialization: 'Summoner',
    tier: 2,
    prerequisiteSkillIds: ['skill_summoner_pact_basics'],
    minPrerequisiteLevel: 3,
    maxLevel: 10,
    basePowerBonus: 8,
    effects: { missionPowerBonusPerLevel: 4, defenseBonusPerLevel: 2 }
  },
  {
    id: 'skill_summoner_sovereign_avatar',
    name: 'Sovereign Avatar Link (ประสานร่างราชันย์อัญเชิญ)',
    description: 'หลอมรวมพลังกับอสูรอัญเชิญระดับสูงเพื่อเผด็จศึกบอส',
    world: 'hunter',
    category: 'magic',
    specialization: 'Summoner',
    tier: 3,
    prerequisiteSkillIds: ['skill_summoner_legion_command'],
    minPrerequisiteLevel: 5,
    maxLevel: 10,
    basePowerBonus: 10,
    effects: { missionPowerBonusPerLevel: 5 }
  },

  // 8. RANGER / SCOUT TREE
  {
    id: 'skill_gate_cartography',
    name: 'Gate Cartography & Trap Detection (การอ่านโครงสร้างมิติและกับดัก)',
    description: 'ตรวจจับกับดัก รอยแยกมิติ และห้องบอสในดันเจี้ยนล่วงหน้า',
    world: 'hunter',
    category: 'survival',
    specialization: 'Ranger',
    tier: 1,
    maxLevel: 10,
    basePowerBonus: 5,
    effects: { trapDetectionPerLevel: 5 }
  },
  {
    id: 'skill_ranger_ballistic_sniping',
    name: 'Ether Ballistic Sniping (การซุ่มยิงกระสุนอีเธอร์ระยะไกล)',
    description: 'ยิงสกัดจุดอ่อนมอนสเตอร์จากระยะปลอดภัยก่อนเริ่มปะทะ',
    world: 'hunter',
    category: 'combat',
    specialization: 'Ranger',
    tier: 2,
    prerequisiteSkillIds: ['skill_gate_cartography'],
    minPrerequisiteLevel: 2,
    maxLevel: 10,
    basePowerBonus: 7,
    effects: { missionPowerBonusPerLevel: 3, trapDetectionPerLevel: 3 }
  },
  {
    id: 'skill_core_engineering',
    name: 'วิศวกรรมหินเวทและพลังงานเกต (Core Engineering)',
    description: 'วิจัยและสกัดพลังงานสะอาดจากแก่นคริสตัลมอนสเตอร์',
    world: 'hunter',
    category: 'intellectual',
    specialization: 'Ranger',
    tier: 2,
    maxLevel: 10,
    basePowerBonus: 5,
    effects: { manaEfficiencyPerLevel: 3 }
  }
];

function enrichLegacyBaseSkill(sk: SkillDefinition): SkillDefinition {
  if (sk.handlerType && sk.skillType && sk.uiFilterGroup !== undefined) {
    return sk;
  }
  const isCommon = sk.world === 'common' || sk.id === 'skill_core_engineering';
  const handlerType =
    sk.handlerType ||
    (isCommon
      ? 'COMMON_UTILITY'
      : sk.specialization === 'Tank' || sk.specialization === 'Knight'
      ? 'DEFENSE_SHIELD'
      : sk.specialization === 'Healer'
      ? 'HEALING_RESTORATION'
      : sk.specialization === 'Support'
      ? 'SUPPORT_AURA'
      : sk.specialization === 'Summoner'
      ? 'SUMMON_COMPANION'
      : sk.specialization === 'Assassin'
      ? 'SPEED_ASSASSIN'
      : sk.specialization === 'Ranger'
      ? sk.category === 'combat'
        ? 'RANGED_BARRAGE'
        : 'DETECTION_ANALYSIS'
      : sk.world === 'isekai' && sk.category === 'magic'
      ? 'ISEKAI_MAGIC_SPELL'
      : sk.category === 'magic'
      ? 'ELEMENTAL_BURST'
      : 'PHYSICAL_STRIKE');

  const skillType =
    sk.skillType ||
    (handlerType === 'DEFENSE_SHIELD'
      ? 'DEFENSE'
      : handlerType === 'HEALING_RESTORATION'
      ? 'HEALING'
      : handlerType === 'SUPPORT_AURA'
      ? 'SUPPORT'
      : handlerType === 'SUMMON_COMPANION'
      ? 'SUMMON'
      : handlerType === 'SPEED_ASSASSIN'
      ? 'ASSASSIN'
      : handlerType === 'RANGED_BARRAGE'
      ? 'RANGED'
      : handlerType === 'DETECTION_ANALYSIS'
      ? 'DETECTION'
      : handlerType === 'ISEKAI_MAGIC_SPELL' || handlerType === 'ELEMENTAL_BURST'
      ? 'ELEMENTAL'
      : isCommon
      ? 'CRAFT_UTILITY'
      : 'COMBAT');

  const uiFilterGroup =
    sk.uiFilterGroup ||
    (sk.world === 'common'
      ? 'COMMON'
      : skillType === 'DEFENSE'
      ? 'DEFENSE'
      : skillType === 'HEALING'
      ? 'HEALING'
      : skillType === 'SUPPORT' || skillType === 'SUMMON'
      ? 'SUPPORT'
      : skillType === 'DETECTION'
      ? 'DETECTION'
      : sk.category === 'magic'
      ? 'MAGIC'
      : 'COMBAT');

  return {
    ...sk,
    handlerType,
    skillType,
    uiFilterGroup,
    requiresAwakened: sk.requiresAwakened ?? !isCommon,
  };
}

export const SKILLS_DATA: SkillDefinition[] = [
  ...BASE_SKILLS_DATA.map(enrichLegacyBaseSkill),
  ...PHASE87_ALL_180_SKILLS,
];

export { PHASE87_ALL_180_SKILLS } from './phase87Skills';

export function getSkillById(id: string): SkillDefinition | undefined {
  return SKILLS_DATA.find((s) => s.id === id);
}

export function getSkillsForWorld(world: 'isekai' | 'hunter'): SkillDefinition[] {
  return SKILLS_DATA.filter((s) => s.world === 'common' || s.world === world);
}

/**
 * Checks whether a character meets all prerequisite skills and levels to unlock/train a skill.
 */
export function canUnlockOrTrainSkill(
  learnedSkills: { id: string; level: number }[],
  skillDef: SkillDefinition
): { allowed: boolean; reason?: string } {
  if (!skillDef.prerequisiteSkillIds || skillDef.prerequisiteSkillIds.length === 0) {
    return { allowed: true };
  }
  const reqLv = skillDef.minPrerequisiteLevel || 2;
  for (const preId of skillDef.prerequisiteSkillIds) {
    const found = learnedSkills.find((s) => s.id === preId);
    if (!found || found.level < reqLv) {
      const preDef = getSkillById(preId);
      return {
        allowed: false,
        reason: `ต้องมีทักษะพื้นฐาน "${preDef?.name || preId}" Lv.${reqLv} ก่อน`
      };
    }
  }
  return { allowed: true };
}
