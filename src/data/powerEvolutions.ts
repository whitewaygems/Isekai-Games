import {
  PowerEvolutionDefinition,
  PowerMasteryTierInfo
} from '../types/game';

/**
 * Phase 9.8A Section 6 — Authoritative Power Mastery Scale (0 - 100)
 */
export const POWER_MASTERY_TIERS: PowerMasteryTierInfo[] = [
  {
    code: 'BEGINNER',
    minScore: 0,
    maxScore: 19,
    labelThai: 'เริ่มเรียนรู้',
    descriptionThai: 'เพิ่งเริ่มสัมผัสและทำความเข้าใจธรรมชาติพื้นฐานของพลังในร่างกาย'
  },
  {
    code: 'FOUNDATION',
    minScore: 20,
    maxScore: 39,
    labelThai: 'พื้นฐาน',
    descriptionThai: 'สามารถเรียกใช้พลังได้ตามหลักพื้นฐาน แต่ยังสิ้นเปลืองและขาดความละเอียด'
  },
  {
    code: 'PROFICIENT',
    minScore: 40,
    maxScore: 59,
    labelThai: 'ชำนาญ',
    descriptionThai: 'ควบคุมพลังได้อย่างมั่นคงในสถานการณ์จริงและเริ่มประยุกต์เข้ากับสายงาน'
  },
  {
    code: 'EXPERT',
    minScore: 60,
    maxScore: 79,
    labelThai: 'เชี่ยวชาญ',
    descriptionThai: 'ปรับแต่งรูปแบบและกำลังของพลังได้อย่างประณีต พร้อมต่อยอดสู่แนวทางเฉพาะตัว'
  },
  {
    code: 'MASTER',
    minScore: 80,
    maxScore: 94,
    labelThai: 'ระดับปรมาจารย์',
    descriptionThai: 'เข้าใจโครงสร้างพลังลึกซึ้งจนสามารถบัญญัติหลักการและถ่ายทอดแก่รุ่นหลังได้'
  },
  {
    code: 'ESSENCE',
    minScore: 95,
    maxScore: 100,
    labelThai: 'เข้าใจแก่นแท้ของวิชา',
    descriptionThai: 'หลอมรวมประสบการณ์ การควบคุม และความเข้าใจพลังจนถึงจุดสูงสุดของศาสตร์นี้'
  }
];

export function getPowerMasteryTierInfo(masteryScore: number): PowerMasteryTierInfo {
  const clamped = Math.max(0, Math.min(100, Math.round(masteryScore)));
  for (const tier of POWER_MASTERY_TIERS) {
    if (clamped >= tier.minScore && clamped <= tier.maxScore) {
      return tier;
    }
  }
  return POWER_MASTERY_TIERS[0]!;
}

/**
 * Phase 9.8A Section 4 — Multi-Branch Acyclic Power Evolution Graph (DAG)
 *
 * Covers all 32 existing Hunter Awakening Abilities & Isekai Blessings with
 * branching combat, defense, healing, detection, industrial/crafting, research,
 * and mentorship paths. Strictly acyclic and non-repeatable.
 */
export const POWER_EVOLUTION_CATALOG: PowerEvolutionDefinition[] = [
  // =========================================================================
  // HUNTER WORLD — THERMAL / PLASMA / ARCANE PULSE (4 Mutually Exclusive Branches + Tier 2)
  // =========================================================================
  {
    id: 'evo_h_thermal_precision',
    nameTh: 'การควบคุมอุณหภูมิความแม่นยำสูง',
    descriptionTh:
      'บีบอัดและปรับระดับความร้อนอย่างละเอียดระดับจุดสัมผัส ลดการสูญเสียพลังงานอีเธอร์และประยุกต์ใช้ได้ทั้งการต่อสู้และงานช่าง',
    world: 'hunter',
    tier: 1,
    branchCategory: 'COMBAT_PRECISION',
    parentPowerIds: ['awk_azure_plasma', 'awk_arcane_pulse'],
    compatibleAffinities: ['พลาสมา / ความร้อน', 'พลังงานอีเธอร์', 'Fire', 'Arcane'],
    requiredMastery: 35,
    requiredSkills: [{ skillId: 'skill_ether_control', minLevel: 2 }],
    requiredAttributes: { int: 24, sense: 22, mana: 26 },
    requiredExperience: {
      minTrainingMonths: 6,
      minSkillSuccessCount: 3
    },
    requiredWorldFlags: ['firstGateOpened'],
    evolutionEffects: {
      combatBonus: 6,
      controlBonus: 8,
      manaEfficiencyPct: 16,
      craftingEconomyBonusPct: 10
    },
    unlockedSkills: ['skill_mage_spell_amplification'],
    limitations: ['ลดขอบเขตการทำลายล้างแบบวงกว้าง แลกกับความแม่นยำและประหยัดพลังงาน'],
    mutuallyExclusiveBranches: [
      'evo_h_thermal_plasma_core',
      'evo_h_thermal_industrial_forge',
      'evo_h_thermal_barrier_veil'
    ],
    evolutionCost: {
      currencyCost: 2200,
      stressCost: 10,
      cooldownMonths: 4
    }
  },
  {
    id: 'evo_h_thermal_plasma_core',
    nameTh: 'เพลิงพลาสมาความหนาแน่นสูง',
    descriptionTh:
      'เร่งความหนาแน่นของกระแสความร้อนจนแปรสภาพเป็นพลาสมาเจาะเกราะ เหมาะกับการปิดฉากเป้าหมายระดับสูงในเกตอันตราย',
    world: 'hunter',
    tier: 1,
    branchCategory: 'DENSITY_OUTPUT',
    parentPowerIds: ['awk_azure_plasma', 'awk_arcane_pulse'],
    compatibleAffinities: ['พลาสมา / ความร้อน', 'พลังงานอีเธอร์', 'Fire'],
    requiredMastery: 42,
    requiredSkills: [{ skillId: 'skill_ether_control', minLevel: 2 }],
    requiredAttributes: { mana: 34, vit: 22 },
    requiredExperience: {
      minTrainingMonths: 8,
      minMissionCount: 2
    },
    requiredWorldFlags: ['firstGateOpened'],
    evolutionEffects: {
      combatBonus: 11,
      controlBonus: 3,
      manaEfficiencyPct: -6
    },
    unlockedSkills: ['skill_mage_spell_amplification'],
    limitations: [
      'สิ้นเปลืองพลังงานอีเธอร์สูงขึ้นและเพิ่มความร้อนสะสมในร่างกายเมื่อใช้ต่อเนื่อง'
    ],
    mutuallyExclusiveBranches: [
      'evo_h_thermal_precision',
      'evo_h_thermal_industrial_forge',
      'evo_h_thermal_barrier_veil'
    ],
    evolutionCost: {
      currencyCost: 2800,
      stressCost: 14,
      cooldownMonths: 5
    }
  },
  {
    id: 'evo_h_thermal_industrial_forge',
    nameTh: 'เตาหลอมความร้อนอุตสาหกรรมและแกนเกต',
    descriptionTh:
      'ประยุกต์พลังความร้อนเข้ากับงานวิศวกรรมโลหะและแปรรูปคริสตัลเกต สร้างรายได้และมูลค่าทางอุตสาหกรรมโดยไม่พึ่งพาการรบแนวหน้า',
    world: 'hunter',
    tier: 1,
    branchCategory: 'UTILITY_INDUSTRIAL',
    parentPowerIds: ['awk_azure_plasma', 'awk_arcane_pulse'],
    compatibleAffinities: ['พลาสมา / ความร้อน', 'พลังงานอีเธอร์', 'Fire'],
    requiredMastery: 32,
    requiredSkills: [],
    requiredAttributes: { int: 24, mana: 22 },
    requiredExperience: {
      minTrainingMonths: 4,
      requiredCareerDomain: 'career_industry',
      minCareerDomainMonths: 6
    },
    requiredWorldFlags: ['firstGateOpened'],
    evolutionEffects: {
      combatBonus: 2,
      controlBonus: 6,
      manaEfficiencyPct: 12,
      craftingEconomyBonusPct: 24,
      researchSpeedBonusPct: 12
    },
    unlockedSkills: ['skill_core_engineering'],
    limitations: ['รูปแบบพลังปรับแต่งเพื่อเสถียรภาพในโรงหลอม ทำให้พลังปะทะระยะประชิดเพิ่มขึ้นจำกัด'],
    mutuallyExclusiveBranches: [
      'evo_h_thermal_precision',
      'evo_h_thermal_plasma_core',
      'evo_h_thermal_barrier_veil'
    ],
    evolutionCost: {
      currencyCost: 1800,
      stressCost: 8,
      cooldownMonths: 4
    }
  },
  {
    id: 'evo_h_thermal_barrier_veil',
    nameTh: 'ม่านเกราะระบายความร้อนเชิงรับ',
    descriptionTh:
      'แผ่ชั้นกระแสความร้อนเบี่ยงเบนแรงปะทะและสลายละอองพิษรอบตัว ปกป้องตนเองและเพื่อนร่วมทีมในแนวหน้า',
    world: 'hunter',
    tier: 1,
    branchCategory: 'DEFENSIVE_BARRIER',
    parentPowerIds: ['awk_azure_plasma', 'awk_arcane_pulse'],
    compatibleAffinities: ['พลาสมา / ความร้อน', 'พลังงานอีเธอร์', 'Fire'],
    requiredMastery: 36,
    requiredSkills: [],
    requiredAttributes: { vit: 26, mana: 26 },
    requiredExperience: {
      minTrainingMonths: 6,
      minMissionCount: 1
    },
    requiredWorldFlags: ['firstGateOpened'],
    evolutionEffects: {
      combatBonus: 4,
      defenseBonus: 12,
      controlBonus: 7,
      manaEfficiencyPct: 8
    },
    unlockedSkills: ['skill_support_protective_field'],
    limitations: ['ต้องรักษาระยะควบคุมม่านพลังอย่างต่อเนื่อง ไม่เหมาะกับการโจมตีฉับพลันระยะไกล'],
    mutuallyExclusiveBranches: [
      'evo_h_thermal_precision',
      'evo_h_thermal_plasma_core',
      'evo_h_thermal_industrial_forge'
    ],
    evolutionCost: {
      currencyCost: 2200,
      stressCost: 10,
      cooldownMonths: 4
    }
  },
  {
    id: 'evo_h_thermal_micro_calorimetry',
    nameTh: 'ดุลยภาพความร้อนระดับจุลภาค',
    descriptionTh:
      'ขั้นต่อยอดของสายควบคุมอุณหภูมิ สามารถผสานการตัดเฉือนความร้อนละเอียดกับการวิเคราะห์พลังงานได้พร้อมกัน',
    world: 'hunter',
    tier: 2,
    branchCategory: 'ARCANE_SCHOLARSHIP',
    parentPowerIds: ['awk_azure_plasma', 'awk_arcane_pulse'],
    parentEvolutionIds: ['evo_h_thermal_precision'],
    compatibleAffinities: ['พลาสมา / ความร้อน', 'พลังงานอีเธอร์', 'Fire'],
    requiredMastery: 68,
    requiredSkills: [{ skillId: 'skill_ether_control', minLevel: 4 }],
    requiredAttributes: { int: 42, sense: 38, mana: 44 },
    requiredExperience: {
      minTrainingMonths: 14,
      minResearchMonths: 6,
      minSkillSuccessCount: 8
    },
    requiredWorldFlags: ['firstGateOpened'],
    evolutionEffects: {
      combatBonus: 8,
      controlBonus: 12,
      manaEfficiencyPct: 18,
      researchSpeedBonusPct: 16,
      craftingEconomyBonusPct: 12
    },
    unlockedSkills: ['skill_core_engineering'],
    limitations: ['ต้องใช้สมาธิขั้นสูง หากได้รับบาดเจ็บรุนแรงประสิทธิภาพการคุมอุณหภูมิจะลดลง'],
    mutuallyExclusiveBranches: ['evo_h_thermal_star_lance'],
    evolutionCost: {
      currencyCost: 6500,
      stressCost: 16,
      cooldownMonths: 6
    }
  },
  {
    id: 'evo_h_thermal_star_lance',
    nameTh: 'หอกพลาสมาบีบอัดสุริยะ',
    descriptionTh:
      'ขั้นต่อยอดของสายเพลิงพลาสมาความหนาแน่นสูง รวมกระแสพลาสมาเป็นเส้นลำแสงเจาะทะลวงแนวป้องกันมอนสเตอร์ระดับสูง',
    world: 'hunter',
    tier: 2,
    branchCategory: 'DENSITY_OUTPUT',
    parentPowerIds: ['awk_azure_plasma', 'awk_arcane_pulse'],
    parentEvolutionIds: ['evo_h_thermal_plasma_core'],
    compatibleAffinities: ['พลาสมา / ความร้อน', 'พลังงานอีเธอร์', 'Fire'],
    requiredMastery: 72,
    requiredSkills: [{ skillId: 'skill_mage_spell_amplification', minLevel: 3 }],
    requiredAttributes: { mana: 52, vit: 36 },
    requiredExperience: {
      minTrainingMonths: 16,
      minMissionSuccessCount: 4
    },
    requiredWorldFlags: ['firstGateOpened'],
    evolutionEffects: {
      combatBonus: 14,
      controlBonus: 6,
      manaEfficiencyPct: -4
    },
    unlockedSkills: ['skill_mage_cataclysm_convergence'],
    limitations: ['ต้องใช้เวลาหน่วงชาร์จพลังงานและก่อภาระต่อระบบหมุนเวียนอีเธอร์อย่างมาก'],
    mutuallyExclusiveBranches: ['evo_h_thermal_micro_calorimetry'],
    evolutionCost: {
      currencyCost: 7500,
      stressCost: 18,
      cooldownMonths: 6
    }
  },

  // =========================================================================
  // HUNTER WORLD — FROST / CRYO (3 Mutually Exclusive Branches)
  // =========================================================================
  {
    id: 'evo_h_frost_cryo_medical',
    nameTh: 'แช่แข็งชะลอชีพและเวชศาสตร์ฉุกเฉิน',
    descriptionTh:
      'ควบคุมความเย็นในระดับปลอดภัยเพื่อห้ามเลือด ชะลอพิษ และเก็บรักษาเนื้อเยื่อผู้บาดเจ็บในเขตภัยพิบัติ',
    world: 'hunter',
    tier: 1,
    branchCategory: 'SUPPORT_RESTORATION',
    parentPowerIds: ['awk_frost_zero'],
    compatibleAffinities: ['น้ำแข็ง / ควบคุมพื้นที่', 'Water', 'Ice'],
    requiredMastery: 34,
    requiredSkills: [],
    requiredAttributes: { int: 24, mana: 24 },
    requiredExperience: {
      minTrainingMonths: 5,
      minSkillSuccessCount: 2
    },
    requiredWorldFlags: ['firstGateOpened'],
    evolutionEffects: {
      healingBonus: 12,
      defenseBonus: 6,
      controlBonus: 8,
      manaEfficiencyPct: 12
    },
    unlockedSkills: ['skill_first_aid'],
    limitations: ['ลดความรุนแรงในการแช่แข็งเชิงทำลายลงเพื่อความแม่นยำทางการแพทย์'],
    mutuallyExclusiveBranches: ['evo_h_frost_shatter_lance', 'evo_h_frost_glacial_wall'],
    evolutionCost: {
      currencyCost: 2000,
      stressCost: 9,
      cooldownMonths: 4
    }
  },
  {
    id: 'evo_h_frost_shatter_lance',
    nameTh: 'หอกผลึกเยือกแข็งแรงดันสูง',
    descriptionTh:
      'ควบแน่นไอน้ำและอีเธอร์เย็นจัดเป็นผลึกความหนาแน่นสูงสำหรับเจาะเกราะและตรึงเป้าหมายเคลื่อนที่เร็ว',
    world: 'hunter',
    tier: 1,
    branchCategory: 'COMBAT_PRECISION',
    parentPowerIds: ['awk_frost_zero'],
    compatibleAffinities: ['น้ำแข็ง / ควบคุมพื้นที่', 'Water', 'Ice'],
    requiredMastery: 38,
    requiredSkills: [],
    requiredAttributes: { mana: 30, sense: 24 },
    requiredExperience: {
      minTrainingMonths: 7,
      minMissionCount: 2
    },
    requiredWorldFlags: ['firstGateOpened'],
    evolutionEffects: {
      combatBonus: 9,
      controlBonus: 7,
      manaEfficiencyPct: 4
    },
    unlockedSkills: ['skill_mage_spell_amplification'],
    limitations: ['ประสิทธิภาพลดลงในพื้นที่แห้งแล้งหรืออุณหภูมิสูงจัด'],
    mutuallyExclusiveBranches: ['evo_h_frost_cryo_medical', 'evo_h_frost_glacial_wall'],
    evolutionCost: {
      currencyCost: 2500,
      stressCost: 11,
      cooldownMonths: 4
    }
  },
  {
    id: 'evo_h_frost_glacial_wall',
    nameTh: 'กำแพงธารน้ำแข็งคุมแนวปะทะ',
    descriptionTh:
      'ก่อรูปแนวกำแพงน้ำแข็งหนาแน่นเพื่อแบ่งแยกฝูงมอนสเตอร์และชะลอการรุกคืบในพื้นที่ปิด',
    world: 'hunter',
    tier: 1,
    branchCategory: 'DEFENSIVE_BARRIER',
    parentPowerIds: ['awk_frost_zero'],
    compatibleAffinities: ['น้ำแข็ง / ควบคุมพื้นที่', 'Water', 'Ice'],
    requiredMastery: 36,
    requiredSkills: [],
    requiredAttributes: { vit: 24, mana: 28 },
    requiredExperience: {
      minTrainingMonths: 6,
      minMissionCount: 1
    },
    requiredWorldFlags: ['firstGateOpened'],
    evolutionEffects: {
      combatBonus: 4,
      defenseBonus: 11,
      controlBonus: 10
    },
    unlockedSkills: ['skill_support_protective_field'],
    limitations: ['โครงสร้างน้ำแข็งขนาดใหญ่ต้องใช้อีเธอร์รักษาสภาพต่อเนื่อง'],
    mutuallyExclusiveBranches: ['evo_h_frost_cryo_medical', 'evo_h_frost_shatter_lance'],
    evolutionCost: {
      currencyCost: 2300,
      stressCost: 10,
      cooldownMonths: 4
    }
  },

  // =========================================================================
  // HUNTER WORLD — SONIC VIBRATION (3 Mutually Exclusive Branches)
  // =========================================================================
  {
    id: 'evo_h_sonic_resonance_blade',
    nameTh: 'คลื่นสั่นพ้องความถี่ตัดเกราะ',
    descriptionTh:
      'ปรับความถี่แรงสั่นสะเทือนให้สอดคล้องกับโครงสร้างวัตถุและเปลือกแข็งของมอนสเตอร์ เพิ่มอำนาจการเจาะทะลวงอย่างแม่นยำ',
    world: 'hunter',
    tier: 1,
    branchCategory: 'COMBAT_PRECISION',
    parentPowerIds: ['awk_sonic_edge'],
    compatibleAffinities: ['คลื่นความถี่ / ความเร็ว', 'Wind', 'Lightning'],
    requiredMastery: 36,
    requiredSkills: [],
    requiredAttributes: { agi: 26, sense: 26 },
    requiredExperience: {
      minTrainingMonths: 6,
      minMissionCount: 2
    },
    requiredWorldFlags: ['firstGateOpened'],
    evolutionEffects: {
      combatBonus: 9,
      controlBonus: 6,
      manaEfficiencyPct: 8
    },
    unlockedSkills: ['skill_fighter_power_strike'],
    limitations: ['ต้องจับจังหวะความถี่เป้าหมายก่อนปะทะ หากเป้าหมายเปลี่ยนโครงสร้างกะทันหันจะเสียจังหวะ'],
    mutuallyExclusiveBranches: ['evo_h_sonic_echo_mapping', 'evo_h_sonic_kinetic_repulse'],
    evolutionCost: {
      currencyCost: 2300,
      stressCost: 10,
      cooldownMonths: 4
    }
  },
  {
    id: 'evo_h_sonic_echo_mapping',
    nameTh: 'โซนาร์สะท้อนตรวจจับโครงสร้างดันเจี้ยน',
    descriptionTh:
      'ส่งคลื่นเสียงความถี่ต่ำสำรวจเส้นทาง กับดัก และรอยร้าวของโพรงดันเจี้ยนล่วงหน้า เหมาะกับงานสำรวจและวิศวกรรมโครงสร้าง',
    world: 'hunter',
    tier: 1,
    branchCategory: 'SENSORY_ANALYSIS',
    parentPowerIds: ['awk_sonic_edge'],
    compatibleAffinities: ['คลื่นความถี่ / ความเร็ว', 'Sense'],
    requiredMastery: 32,
    requiredSkills: [],
    requiredAttributes: { sense: 28, int: 22 },
    requiredExperience: {
      minTrainingMonths: 5,
      minSkillSuccessCount: 3
    },
    requiredWorldFlags: ['firstGateOpened'],
    evolutionEffects: {
      detectionBonus: 14,
      controlBonus: 7,
      researchSpeedBonusPct: 14,
      craftingEconomyBonusPct: 8
    },
    unlockedSkills: ['skill_gate_cartography'],
    limitations: ['คลื่นสะท้อนอาจเผยตำแหน่งผู้ใช้ต่อมอนสเตอร์ที่ไวต่อเสียงในระยะใกล้'],
    mutuallyExclusiveBranches: ['evo_h_sonic_resonance_blade', 'evo_h_sonic_kinetic_repulse'],
    evolutionCost: {
      currencyCost: 1900,
      stressCost: 8,
      cooldownMonths: 4
    }
  },
  {
    id: 'evo_h_sonic_kinetic_repulse',
    nameTh: 'ม่านคลื่นเสียงหักเหแรงปะทะ',
    descriptionTh:
      'สร้างชั้นแรงสั่นสะเทือนต้านกลับเพื่อเบี่ยงวิถีกระสุน เศษหิน และแรงกระแทก ลดความเสียหายต่อร่างกายและแนวหลัง',
    world: 'hunter',
    tier: 1,
    branchCategory: 'DEFENSIVE_BARRIER',
    parentPowerIds: ['awk_sonic_edge'],
    compatibleAffinities: ['คลื่นความถี่ / ความเร็ว'],
    requiredMastery: 35,
    requiredSkills: [],
    requiredAttributes: { agi: 24, vit: 24 },
    requiredExperience: {
      minTrainingMonths: 6,
      minMissionCount: 1
    },
    requiredWorldFlags: ['firstGateOpened'],
    evolutionEffects: {
      combatBonus: 4,
      defenseBonus: 11,
      controlBonus: 8
    },
    unlockedSkills: ['skill_tank_defense_mastery'],
    limitations: ['ไม่สามารถหักเหการโจมตีทางจิตหรือคำสาปที่ไร้แรงกายภาพ'],
    mutuallyExclusiveBranches: ['evo_h_sonic_resonance_blade', 'evo_h_sonic_echo_mapping'],
    evolutionCost: {
      currencyCost: 2100,
      stressCost: 9,
      cooldownMonths: 4
    }
  },

  // =========================================================================
  // HUNTER WORLD — PHYSICAL & DEFENSIVE AWAKENINGS (3 Mutually Exclusive Branches)
  // =========================================================================
  {
    id: 'evo_h_phys_kinetic_focus',
    nameTh: 'การถ่ายทอดแรงจลน์เฉพาะจุด',
    descriptionTh:
      'รวบรวมแรงกล้ามเนื้อและอีเธอร์เข้าสู่จุดกระทบเดียว เพิ่มพลังทะลุทะลวงโดยไม่สูญเสียสมดุลร่างกาย',
    world: 'hunter',
    tier: 1,
    branchCategory: 'COMBAT_PRECISION',
    parentPowerIds: ['awk_titan_muscle', 'awk_kinetic_barrier', 'awk_adamant_skin'],
    compatibleAffinities: ['กายภาพ / พละกำลัง', 'แรงจลน์ / โล่ป้องกัน', 'ความอึด / กายภาพ'],
    requiredMastery: 35,
    requiredSkills: [],
    requiredAttributes: { str: 28, agi: 22 },
    requiredExperience: {
      minTrainingMonths: 6,
      minMissionCount: 2
    },
    requiredWorldFlags: ['firstGateOpened'],
    evolutionEffects: {
      combatBonus: 9,
      controlBonus: 6,
      manaEfficiencyPct: 10
    },
    unlockedSkills: ['skill_fighter_power_strike'],
    limitations: ['เน้นการปะทะระยะประชิดและต้องอาศัยการยืนระยะที่มั่นคง'],
    mutuallyExclusiveBranches: ['evo_h_phys_bastion_stance', 'evo_h_phys_rescue_strength'],
    evolutionCost: {
      currencyCost: 2100,
      stressCost: 10,
      cooldownMonths: 4
    }
  },
  {
    id: 'evo_h_phys_bastion_stance',
    nameTh: 'โครงสร้างกายาปราการเหล็ก',
    descriptionTh:
      'ปรับสมดุลกระดูก กล้ามเนื้อ และการกระจายแรงกระแทกเพื่อตรึงแนวหน้าและรับการโจมตีหนักแทนเพื่อนร่วมทีม',
    world: 'hunter',
    tier: 1,
    branchCategory: 'DEFENSIVE_BARRIER',
    parentPowerIds: ['awk_titan_muscle', 'awk_kinetic_barrier', 'awk_adamant_skin'],
    compatibleAffinities: ['กายภาพ / พละกำลัง', 'แรงจลน์ / โล่ป้องกัน', 'ความอึด / กายภาพ'],
    requiredMastery: 35,
    requiredSkills: [],
    requiredAttributes: { vit: 30, str: 24 },
    requiredExperience: {
      minTrainingMonths: 6,
      minMissionCount: 1
    },
    requiredWorldFlags: ['firstGateOpened'],
    evolutionEffects: {
      combatBonus: 4,
      defenseBonus: 13,
      controlBonus: 6
    },
    unlockedSkills: ['skill_tank_aegis_guard'],
    limitations: ['ลดความคล่องตัวในการไล่ติดตามเป้าหมายความเร็วสูง'],
    mutuallyExclusiveBranches: ['evo_h_phys_kinetic_focus', 'evo_h_phys_rescue_strength'],
    evolutionCost: {
      currencyCost: 2200,
      stressCost: 10,
      cooldownMonths: 4
    }
  },
  {
    id: 'evo_h_phys_rescue_strength',
    nameTh: 'พละกำลังกู้ภัยและงานโครงสร้างหนัก',
    descriptionTh:
      'ประยุกต์พละกำลังตื่นรู้เข้ากับงานกู้ภัยภัยพิบัติ ขนย้ายยุทโธปกรณ์ และงานก่อสร้างอุตสาหกรรมขนาดใหญ่',
    world: 'hunter',
    tier: 1,
    branchCategory: 'UTILITY_INDUSTRIAL',
    parentPowerIds: ['awk_titan_muscle', 'awk_kinetic_barrier', 'awk_adamant_skin'],
    compatibleAffinities: ['กายภาพ / พละกำลัง', 'แรงจลน์ / โล่ป้องกัน', 'ความอึด / กายภาพ'],
    requiredMastery: 30,
    requiredSkills: [],
    requiredAttributes: { str: 24, vit: 24 },
    requiredExperience: {
      minTrainingMonths: 4,
      requiredCareerDomain: 'career_industry',
      minCareerDomainMonths: 5
    },
    requiredWorldFlags: ['firstGateOpened'],
    evolutionEffects: {
      defenseBonus: 8,
      controlBonus: 6,
      craftingEconomyBonusPct: 22
    },
    unlockedSkills: ['skill_athletics'],
    limitations: ['ทักษะการต่อสู้แนวรุกเติบโตช้ากว่าสายจู่โจมโดยตรง'],
    mutuallyExclusiveBranches: ['evo_h_phys_kinetic_focus', 'evo_h_phys_bastion_stance'],
    evolutionCost: {
      currencyCost: 1600,
      stressCost: 8,
      cooldownMonths: 4
    }
  },

  // =========================================================================
  // HUNTER WORLD — HEALING & SUPPORT AWAKENINGS (2 Mutually Exclusive Branches)
  // =========================================================================
  {
    id: 'evo_h_heal_trauma_triage',
    nameTh: 'เวชศาสตร์ฟื้นฟูเนื้อเยื่อฉุกเฉิน',
    descriptionTh:
      'ผสานพลังฟื้นฟูเข้ากับความรู้กายวิภาค ลดการสูญเสียอีเธอร์ในการรักษาแผลฉกรรจ์และฟื้นสภาพร่างกายหลังภารกิจ',
    world: 'hunter',
    tier: 1,
    branchCategory: 'SUPPORT_RESTORATION',
    parentPowerIds: ['awk_cellular_regen', 'awk_sanctuary_halo', 'awk_tactical_link'],
    compatibleAffinities: ['ชีวภาพ / ฟื้นฟู', 'แสง / เยียวยา', 'จิตสื่อสาร / ยุทธวิธี'],
    requiredMastery: 34,
    requiredSkills: [],
    requiredAttributes: { int: 26, mana: 26 },
    requiredExperience: {
      minTrainingMonths: 5,
      minSkillSuccessCount: 2
    },
    requiredWorldFlags: ['firstGateOpened'],
    evolutionEffects: {
      healingBonus: 14,
      manaEfficiencyPct: 16,
      researchSpeedBonusPct: 10
    },
    unlockedSkills: ['skill_healer_efficiency'],
    limitations: ['พลังโจมตีโดยตรงไม่เพิ่มขึ้นและต้องพึ่งพาสมาธิในการประเมินอาการ'],
    mutuallyExclusiveBranches: ['evo_h_heal_vital_shield'],
    evolutionCost: {
      currencyCost: 2000,
      stressCost: 9,
      cooldownMonths: 4
    }
  },
  {
    id: 'evo_h_heal_vital_shield',
    nameTh: 'เกราะชีพจรคุ้มกันแนวรบ',
    descriptionTh:
      'แปลงกระแสพลังเยียวยาและการเชื่อมโยงยุทธวิธีเป็นชั้นเกราะประคองชีวิตให้ทีมในระหว่างปะทะ',
    world: 'hunter',
    tier: 1,
    branchCategory: 'DEFENSIVE_BARRIER',
    parentPowerIds: ['awk_cellular_regen', 'awk_sanctuary_halo', 'awk_tactical_link'],
    compatibleAffinities: ['ชีวภาพ / ฟื้นฟู', 'แสง / เยียวยา', 'จิตสื่อสาร / ยุทธวิธี'],
    requiredMastery: 36,
    requiredSkills: [],
    requiredAttributes: { vit: 24, mana: 28 },
    requiredExperience: {
      minTrainingMonths: 6,
      minMissionCount: 2
    },
    requiredWorldFlags: ['firstGateOpened'],
    evolutionEffects: {
      defenseBonus: 11,
      healingBonus: 8,
      controlBonus: 7
    },
    unlockedSkills: ['skill_support_protective_field'],
    limitations: ['ต้องยืนอยู่ในระยะสื่อสารของทีมและกินพลังงานสูงเมื่อคุ้มกันหลายคนพร้อมกัน'],
    mutuallyExclusiveBranches: ['evo_h_heal_trauma_triage'],
    evolutionCost: {
      currencyCost: 2300,
      stressCost: 10,
      cooldownMonths: 4
    }
  },

  // =========================================================================
  // HUNTER WORLD — SENSORY / STEALTH / SUMMON / GRAVITY / ETHER / VOID (3 Branches)
  // =========================================================================
  {
    id: 'evo_h_sense_weakpoint_lens',
    nameTh: 'เลนส์วิเคราะห์จุดอ่อนโครงสร้าง',
    descriptionTh:
      'อ่านจังหวะการไหลเวียนพลังงานและรอยต่อเกราะของศัตรูได้อย่างแม่นยำ ยกระดับการจู่โจมเฉพาะจุดและการหลบหลีก',
    world: 'hunter',
    tier: 1,
    branchCategory: 'SENSORY_ANALYSIS',
    parentPowerIds: [
      'awk_thermal_radar',
      'awk_structural_eye',
      'awk_phase_step',
      'awk_shadow_construct',
      'awk_spirit_familiar',
      'awk_gravity_domain',
      'awk_ether_overclock',
      'awk_void_sovereign'
    ],
    compatibleAffinities: ['ตรวจจับ / ความร้อน', 'วิเคราะห์ / จุดอ่อน', 'มิติ / เคลื่อนย้าย', 'เงา / อัญเชิญ', 'วิญญาณ / อัญเชิญ', 'แรงโน้มถ่วง / มิติ', 'เร่งอีเธอร์ / พิเศษ', 'มิติความว่างเปล่า'],
    requiredMastery: 36,
    requiredSkills: [],
    requiredAttributes: { sense: 28, int: 24 },
    requiredExperience: {
      minTrainingMonths: 6,
      minMissionCount: 2
    },
    requiredWorldFlags: ['firstGateOpened'],
    evolutionEffects: {
      combatBonus: 8,
      detectionBonus: 12,
      controlBonus: 6
    },
    unlockedSkills: ['skill_assassin_vital_pierce'],
    limitations: ['ใช้ภาระทางประสาทสัมผัสสูง หากอยู่ในภาวะเครียดจัดความแม่นยำจะลดลง'],
    mutuallyExclusiveBranches: ['evo_h_sense_gate_telemetry', 'evo_h_ether_precision_circuit'],
    evolutionCost: {
      currencyCost: 2300,
      stressCost: 10,
      cooldownMonths: 4
    }
  },
  {
    id: 'evo_h_sense_gate_telemetry',
    nameTh: 'การอ่านกระแสอีเธอร์และแผนที่เกต',
    descriptionTh:
      'ถอดรหัสความแปรปรวนของรอยแยกมิติและทรัพยากรภายในเกต สนับสนุนงานวิจัยทางวิทยาศาสตร์และการวางแผนระดับองค์กร',
    world: 'hunter',
    tier: 1,
    branchCategory: 'ARCANE_SCHOLARSHIP',
    parentPowerIds: [
      'awk_thermal_radar',
      'awk_structural_eye',
      'awk_phase_step',
      'awk_shadow_construct',
      'awk_spirit_familiar',
      'awk_gravity_domain',
      'awk_ether_overclock',
      'awk_void_sovereign'
    ],
    compatibleAffinities: ['ตรวจจับ / ความร้อน', 'วิเคราะห์ / จุดอ่อน', 'มิติ / เคลื่อนย้าย', 'เงา / อัญเชิญ', 'วิญญาณ / อัญเชิญ', 'แรงโน้มถ่วง / มิติ', 'เร่งอีเธอร์ / พิเศษ', 'มิติความว่างเปล่า'],
    requiredMastery: 34,
    requiredSkills: [],
    requiredAttributes: { int: 28, sense: 26 },
    requiredExperience: {
      minTrainingMonths: 5,
      minResearchMonths: 4
    },
    requiredWorldFlags: ['firstGateOpened'],
    evolutionEffects: {
      detectionBonus: 13,
      researchSpeedBonusPct: 22,
      craftingEconomyBonusPct: 12,
      teachingBonusPct: 10
    },
    unlockedSkills: ['skill_gate_cartography'],
    limitations: ['เน้นการวิเคราะห์และการพยากรณ์ ไม่ได้เพิ่มพลังโจมตีระยะประชิดโดยตรง'],
    mutuallyExclusiveBranches: ['evo_h_sense_weakpoint_lens', 'evo_h_ether_precision_circuit'],
    evolutionCost: {
      currencyCost: 2100,
      stressCost: 9,
      cooldownMonths: 4
    }
  },
  {
    id: 'evo_h_ether_precision_circuit',
    nameTh: 'วงจรอีเธอร์ประหยัดพลังงาน',
    descriptionTh:
      'จัดระเบียบการหมุนเวียนอีเธอร์ภายในร่างกายให้มีประสิทธิภาพสูงสุด ลดภาระต่อร่างกายและเพิ่มเสถียรภาพของการใช้พลังขั้นสูง',
    world: 'hunter',
    tier: 1,
    branchCategory: 'COMBAT_PRECISION',
    parentPowerIds: [
      'awk_gravity_domain',
      'awk_ether_overclock',
      'awk_void_sovereign',
      'awk_shadow_construct',
      'awk_spirit_familiar',
      'awk_phase_step'
    ],
    compatibleAffinities: ['แรงโน้มถ่วง / มิติ', 'เร่งอีเธอร์ / พิเศษ', 'มิติความว่างเปล่า', 'เงา / อัญเชิญ', 'วิญญาณ / อัญเชิญ', 'มิติ / เคลื่อนย้าย'],
    requiredMastery: 40,
    requiredSkills: [{ skillId: 'skill_ether_control', minLevel: 2 }],
    requiredAttributes: { mana: 32, int: 26 },
    requiredExperience: {
      minTrainingMonths: 8,
      minSkillSuccessCount: 4
    },
    requiredWorldFlags: ['firstGateOpened'],
    evolutionEffects: {
      combatBonus: 7,
      controlBonus: 11,
      manaEfficiencyPct: 20
    },
    unlockedSkills: ['skill_ether_control'],
    limitations: ['ต้องรักษาวินัยการฝึกควบคุมลมหายใจและสมาธิอย่างสม่ำเสมอ'],
    mutuallyExclusiveBranches: ['evo_h_sense_weakpoint_lens', 'evo_h_sense_gate_telemetry'],
    evolutionCost: {
      currencyCost: 2600,
      stressCost: 11,
      cooldownMonths: 5
    }
  },

  // =========================================================================
  // ISEKAI WORLD — ELEMENTAL BLESSING (4 Mutually Exclusive Branches + Tier 2)
  // =========================================================================
  {
    id: 'evo_i_elem_flame_precision',
    nameTh: 'ศิลป์ควบคุมอัคคีและธาตุละเอียดอ่อน',
    descriptionTh:
      'ปรับแต่งอุณหภูมิและรูปทรงของเวทธาตุอย่างประณีต ประหยัดมานาและประยุกต์ใช้ได้ทั้งการดวลเวทและงานหลอมศาสตรา',
    world: 'isekai',
    tier: 1,
    branchCategory: 'COMBAT_PRECISION',
    parentPowerIds: ['blessing_elemental'],
    compatibleAffinities: ['Fire', 'Water', 'Wind', 'Earth', 'Light', 'Dark', 'Arcane'],
    requiredMastery: 34,
    requiredSkills: [{ skillId: 'skill_elemental_magic', minLevel: 2 }],
    requiredAttributes: { int: 24, mana: 26 },
    requiredExperience: {
      minTrainingMonths: 6,
      minSkillSuccessCount: 3
    },
    requiredWorldFlags: [],
    evolutionEffects: {
      combatBonus: 6,
      controlBonus: 9,
      manaEfficiencyPct: 16,
      craftingEconomyBonusPct: 12
    },
    unlockedSkills: ['skill_ancient_runes'],
    limitations: ['ลดขอบเขตเวททำลายล้างวงกว้างเพื่อแลกกับความแม่นยำและเสถียรภาพ'],
    mutuallyExclusiveBranches: [
      'evo_i_elem_cataclysm_flare',
      'evo_i_elem_aqua_agriculture',
      'evo_i_elem_ward_barrier'
    ],
    evolutionCost: {
      currencyCost: 1400,
      stressCost: 9,
      cooldownMonths: 4
    }
  },
  {
    id: 'evo_i_elem_cataclysm_flare',
    nameTh: 'เปลวธาตุความหนาแน่นสูงถล่มแนวรบ',
    descriptionTh:
      'อัดแน่นมานาธาตุในวงแหวนเวทเพื่อปลดปล่อยอานุภาพรุนแรงในครั้งเดียว เหมาะกับการทำลายแนวป้องกันและอสูรขนาดใหญ่',
    world: 'isekai',
    tier: 1,
    branchCategory: 'DENSITY_OUTPUT',
    parentPowerIds: ['blessing_elemental'],
    compatibleAffinities: ['Fire', 'Wind', 'Earth', 'Dark', 'Arcane'],
    requiredMastery: 42,
    requiredSkills: [{ skillId: 'skill_elemental_magic', minLevel: 2 }],
    requiredAttributes: { mana: 34, int: 26 },
    requiredExperience: {
      minTrainingMonths: 8,
      minMissionCount: 2
    },
    requiredWorldFlags: [],
    evolutionEffects: {
      combatBonus: 11,
      controlBonus: 4,
      manaEfficiencyPct: -6
    },
    unlockedSkills: ['skill_isekai_archmage_chant'],
    limitations: ['สิ้นเปลืองมานาสูงและต้องใช้เวลาร่ายวงแหวนเวทมากกว่าปกติ'],
    mutuallyExclusiveBranches: [
      'evo_i_elem_flame_precision',
      'evo_i_elem_aqua_agriculture',
      'evo_i_elem_ward_barrier'
    ],
    evolutionCost: {
      currencyCost: 1800,
      stressCost: 13,
      cooldownMonths: 5
    }
  },
  {
    id: 'evo_i_elem_aqua_agriculture',
    nameTh: 'ชลประทานเวทและธาตุบำรุงผืนดิน',
    descriptionTh:
      'ประยุกต์เวทธาตุน้ำและดินเข้ากับการชลประทาน เกษตรกรรม และการกรองน้ำสะอาด สร้างความมั่งคั่งและชื่อเสียงให้ชุมชน',
    world: 'isekai',
    tier: 1,
    branchCategory: 'UTILITY_INDUSTRIAL',
    parentPowerIds: ['blessing_elemental', 'blessing_nature'],
    compatibleAffinities: ['Water', 'Earth', 'Nature', 'Light'],
    requiredMastery: 30,
    requiredSkills: [],
    requiredAttributes: { int: 22, mana: 24 },
    requiredExperience: {
      minTrainingMonths: 4,
      requiredCareerDomain: 'career_industry',
      minCareerDomainMonths: 5
    },
    requiredWorldFlags: [],
    evolutionEffects: {
      healingBonus: 6,
      controlBonus: 7,
      manaEfficiencyPct: 14,
      craftingEconomyBonusPct: 24
    },
    unlockedSkills: ['skill_alchemy_craft'],
    limitations: ['รูปแบบเวทเน้นความต่อเนื่องและสันติ ไม่ได้เพิ่มอานุภาพการต่อสู้โดยตรง'],
    mutuallyExclusiveBranches: [
      'evo_i_elem_flame_precision',
      'evo_i_elem_cataclysm_flare',
      'evo_i_elem_ward_barrier'
    ],
    evolutionCost: {
      currencyCost: 1200,
      stressCost: 8,
      cooldownMonths: 4
    }
  },
  {
    id: 'evo_i_elem_ward_barrier',
    nameTh: 'ม่านธาตุพิทักษ์ปราการ',
    descriptionTh:
      'ถักทอเกราะธาตุสลับชั้นเพื่อดูดซับเวทศัตรูและปกป้องขบวนเดินทางหรือแนวรบจากภัยธรรมชาติ',
    world: 'isekai',
    tier: 1,
    branchCategory: 'DEFENSIVE_BARRIER',
    parentPowerIds: ['blessing_elemental'],
    compatibleAffinities: ['Earth', 'Water', 'Fire', 'Wind', 'Light'],
    requiredMastery: 36,
    requiredSkills: [],
    requiredAttributes: { vit: 24, mana: 28 },
    requiredExperience: {
      minTrainingMonths: 6,
      minMissionCount: 1
    },
    requiredWorldFlags: [],
    evolutionEffects: {
      combatBonus: 4,
      defenseBonus: 12,
      controlBonus: 8
    },
    unlockedSkills: ['skill_isekai_shield_wall'],
    limitations: ['ต้องคงสมาธิรักษารูปแบบม่านเวท ทำให้เคลื่อนที่เร็วระหว่างร่ายได้ยาก'],
    mutuallyExclusiveBranches: [
      'evo_i_elem_flame_precision',
      'evo_i_elem_cataclysm_flare',
      'evo_i_elem_aqua_agriculture'
    ],
    evolutionCost: {
      currencyCost: 1500,
      stressCost: 10,
      cooldownMonths: 4
    }
  },
  {
    id: 'evo_i_elem_harmonic_weaver',
    nameTh: 'นักถักทอสมดุลธาตุประสาน',
    descriptionTh:
      'ขั้นต่อยอดของสายควบคุมธาตุละเอียดและสายชลประทานเวท สามารถปรับเปลี่ยนคุณสมบัติของธาตุอย่างราบรื่นไร้แรงต้าน',
    world: 'isekai',
    tier: 2,
    branchCategory: 'ARCANE_SCHOLARSHIP',
    parentPowerIds: ['blessing_elemental', 'blessing_nature'],
    parentEvolutionIds: ['evo_i_elem_flame_precision', 'evo_i_elem_aqua_agriculture'],
    compatibleAffinities: ['Fire', 'Water', 'Wind', 'Earth', 'Light', 'Arcane'],
    requiredMastery: 68,
    requiredSkills: [{ skillId: 'skill_elemental_magic', minLevel: 4 }],
    requiredAttributes: { int: 42, mana: 44 },
    requiredExperience: {
      minTrainingMonths: 14,
      minResearchMonths: 6,
      minSkillSuccessCount: 8
    },
    requiredWorldFlags: [],
    evolutionEffects: {
      combatBonus: 8,
      controlBonus: 12,
      manaEfficiencyPct: 20,
      researchSpeedBonusPct: 16,
      teachingBonusPct: 14
    },
    unlockedSkills: ['skill_isekai_archmage_chant'],
    limitations: ['ต้องใช้เวลาปรับจูนมานาตามสภาพภูมิประเทศก่อนสำแดงผลเต็มกำลัง'],
    mutuallyExclusiveBranches: [],
    evolutionCost: {
      currencyCost: 4800,
      stressCost: 15,
      cooldownMonths: 6
    }
  },

  // =========================================================================
  // ISEKAI WORLD — HEALING / NATURE / PROTECTION (3 Branches)
  // =========================================================================
  {
    id: 'evo_i_heal_apothecary_art',
    nameTh: 'หัตถ์โอสถและการสกัดตัวยาบริสุทธิ์',
    descriptionTh:
      'ผสานพรแห่งการเยียวยาเข้ากับศาสตร์ปรุงยาและพฤกษศาสตร์ เพื่อผลิตโอสถคุณภาพสูงและรักษาโรคระบาดได้อย่างยั่งยืน',
    world: 'isekai',
    tier: 1,
    branchCategory: 'SUPPORT_RESTORATION',
    parentPowerIds: ['blessing_healing', 'blessing_nature'],
    compatibleAffinities: ['Light', 'Water', 'Nature'],
    requiredMastery: 32,
    requiredSkills: [],
    requiredAttributes: { int: 24, mana: 24 },
    requiredExperience: {
      minTrainingMonths: 5,
      minSkillSuccessCount: 2
    },
    requiredWorldFlags: [],
    evolutionEffects: {
      healingBonus: 13,
      manaEfficiencyPct: 14,
      craftingEconomyBonusPct: 18
    },
    unlockedSkills: ['skill_alchemy_craft'],
    limitations: ['ต้องอาศัยวัตถุดิบสมุนไพรแท้จริงในการสกัดโอสถระดับสูง'],
    mutuallyExclusiveBranches: ['evo_i_heal_purify_sanctuary'],
    evolutionCost: {
      currencyCost: 1300,
      stressCost: 8,
      cooldownMonths: 4
    }
  },
  {
    id: 'evo_i_heal_purify_sanctuary',
    nameTh: 'เขตแดนชำระมลทินและคำสาป',
    descriptionTh:
      'แผ่รัศมีศักดิ์สิทธิ์ลบล้างพิษร้ายและมนตร์ดำในพื้นที่ พร้อมฟื้นฟูขวัญกำลังใจของผู้คนรอบข้าง',
    world: 'isekai',
    tier: 1,
    branchCategory: 'DEFENSIVE_BARRIER',
    parentPowerIds: ['blessing_healing', 'blessing_protection'],
    compatibleAffinities: ['Light', 'Holy', 'Earth'],
    requiredMastery: 38,
    requiredSkills: [],
    requiredAttributes: { mana: 30, vit: 22 },
    requiredExperience: {
      minTrainingMonths: 7,
      minMissionCount: 2
    },
    requiredWorldFlags: [],
    evolutionEffects: {
      healingBonus: 10,
      defenseBonus: 10,
      controlBonus: 7
    },
    unlockedSkills: ['skill_isekai_sanctuary_hymn'],
    limitations: ['กินมานาสูงเมื่อกางเขตแดนในพื้นที่ที่มีไออสูรหนาแน่น'],
    mutuallyExclusiveBranches: ['evo_i_heal_apothecary_art', 'evo_i_prot_citadel_oath'],
    evolutionCost: {
      currencyCost: 1600,
      stressCost: 10,
      cooldownMonths: 4
    }
  },
  {
    id: 'evo_i_prot_citadel_oath',
    nameTh: 'สัตย์ปฏิญาณปราการพิทักษ์',
    descriptionTh:
      'เสริมความแกร่งของโล่ปราณและม่านคุ้มกันเพื่อยืนหยัดต้านทานการบุกทะลวงในสนามรบและปกป้องประชาชน',
    world: 'isekai',
    tier: 1,
    branchCategory: 'DEFENSIVE_BARRIER',
    parentPowerIds: ['blessing_protection', 'blessing_strength'],
    compatibleAffinities: ['Earth', 'Light', 'Iron'],
    requiredMastery: 36,
    requiredSkills: [],
    requiredAttributes: { vit: 28, str: 24 },
    requiredExperience: {
      minTrainingMonths: 6,
      minMissionCount: 2
    },
    requiredWorldFlags: [],
    evolutionEffects: {
      combatBonus: 4,
      defenseBonus: 13,
      controlBonus: 7
    },
    unlockedSkills: ['skill_isekai_chivalric_vow'],
    limitations: ['จำกัดความเร็วในการถอยร่นหรือการรบแบบกองโจร'],
    mutuallyExclusiveBranches: ['evo_i_heal_purify_sanctuary', 'evo_i_str_aura_blade_form'],
    evolutionCost: {
      currencyCost: 1500,
      stressCost: 10,
      cooldownMonths: 4
    }
  },

  // =========================================================================
  // ISEKAI WORLD — WISDOM / LEARNING / CREATION / PERCEPTION (3 Branches)
  // =========================================================================
  {
    id: 'evo_i_wis_rune_codification',
    nameTh: 'การบัญญัติอักขระและตำราศาสตร์เวท',
    descriptionTh:
      'จัดระบบองค์ความรู้เวทมนตร์และอักขระโบราณให้เป็นแบบแผนชัดเจน เพิ่มความเร็วในการวิจัยและการถ่ายทอดแก่ศิษย์',
    world: 'isekai',
    tier: 1,
    branchCategory: 'ARCANE_SCHOLARSHIP',
    parentPowerIds: ['blessing_wisdom', 'blessing_learning', 'blessing_starlight_covenant'],
    compatibleAffinities: ['Arcane', 'Light', 'Starlight'],
    requiredMastery: 34,
    requiredSkills: [],
    requiredAttributes: { int: 28, mana: 24 },
    requiredExperience: {
      minTrainingMonths: 5,
      minResearchMonths: 4
    },
    requiredWorldFlags: [],
    evolutionEffects: {
      controlBonus: 8,
      manaEfficiencyPct: 14,
      researchSpeedBonusPct: 24,
      teachingBonusPct: 18
    },
    unlockedSkills: ['skill_ancient_runes'],
    limitations: ['มุ่งเน้นความลึกซึ้งทางวิชาการและการประยุกต์ระยะยาว ไม่ได้เพิ่มพลังรบฉับพลัน'],
    mutuallyExclusiveBranches: ['evo_i_cre_masterwork_foundry'],
    evolutionCost: {
      currencyCost: 1400,
      stressCost: 9,
      cooldownMonths: 4
    }
  },
  {
    id: 'evo_i_cre_masterwork_foundry',
    nameTh: 'เตาหลอมวิจิตรศิลป์และเครื่องกลเวท',
    descriptionTh:
      'หลอมรวมพรแห่งการสร้างสรรค์กับอักขระเวทเพื่อประดิษฐ์ศาสตราและอุปกรณ์เวทมนตร์คุณภาพสูงสู่ตลาดและกองทัพ',
    world: 'isekai',
    tier: 1,
    branchCategory: 'UTILITY_INDUSTRIAL',
    parentPowerIds: ['blessing_creation', 'blessing_wisdom', 'blessing_learning'],
    compatibleAffinities: ['Fire', 'Earth', 'Arcane'],
    requiredMastery: 34,
    requiredSkills: [],
    requiredAttributes: { int: 26, str: 20 },
    requiredExperience: {
      minTrainingMonths: 5,
      requiredCareerDomain: 'career_industry',
      minCareerDomainMonths: 5
    },
    requiredWorldFlags: [],
    evolutionEffects: {
      controlBonus: 6,
      craftingEconomyBonusPct: 26,
      researchSpeedBonusPct: 12
    },
    unlockedSkills: ['skill_isekai_mythic_forging'],
    limitations: ['ต้องมีทุนทรัพย์และเวลาในโรงช่างจึงจะสร้างชิ้นงานระดับสูงได้'],
    mutuallyExclusiveBranches: ['evo_i_wis_rune_codification'],
    evolutionCost: {
      currencyCost: 1600,
      stressCost: 9,
      cooldownMonths: 4
    }
  },
  {
    id: 'evo_i_per_mana_cartography',
    nameTh: 'การอ่านสายธารมานาและจุดอ่อนศัตรู',
    descriptionTh:
      'มองเห็นความหนาแน่นของสายแร่มานา กับดักเวทมนตร์ และช่องโหว่ในท่วงท่าของคู่ต่อสู้ได้อย่างเฉียบคม',
    world: 'isekai',
    tier: 1,
    branchCategory: 'SENSORY_ANALYSIS',
    parentPowerIds: ['blessing_perception', 'blessing_destiny', 'blessing_adaptation'],
    compatibleAffinities: ['Wind', 'Light', 'Arcane'],
    requiredMastery: 34,
    requiredSkills: [],
    requiredAttributes: { sense: 28, int: 22 },
    requiredExperience: {
      minTrainingMonths: 5,
      minSkillSuccessCount: 3
    },
    requiredWorldFlags: [],
    evolutionEffects: {
      combatBonus: 6,
      detectionBonus: 14,
      controlBonus: 8
    },
    unlockedSkills: ['skill_isekai_sylvan_archery'],
    limitations: ['สภาพแวดล้อมที่มีพายุมานาปั่นป่วนอาจบดบังความแม่นยำในการอ่านกระแส'],
    mutuallyExclusiveBranches: [],
    evolutionCost: {
      currencyCost: 1400,
      stressCost: 9,
      cooldownMonths: 4
    }
  },

  // =========================================================================
  // ISEKAI WORLD — STRENGTH / COMMAND / ADAPTATION / DESTINY / STARLIGHT / PRIMORDIAL (2 Branches)
  // =========================================================================
  {
    id: 'evo_i_str_aura_blade_form',
    nameTh: 'ปราณคมดาบอัดแน่นเฉพาะจุด',
    descriptionTh:
      'บีบอัดปราณรบเคลือบอาวุธอย่างละเอียดเพื่อตัดผ่านเกราะเหล็กและม่านเวทโดยไม่สิ้นเปลืองกำลังกายเกินจำเป็น',
    world: 'isekai',
    tier: 1,
    branchCategory: 'COMBAT_PRECISION',
    parentPowerIds: [
      'blessing_strength',
      'blessing_adaptation',
      'blessing_destiny',
      'blessing_starlight_covenant',
      'blessing_primordial_genesis'
    ],
    compatibleAffinities: ['Fire', 'Wind', 'Light', 'Dark', 'Arcane'],
    requiredMastery: 36,
    requiredSkills: [],
    requiredAttributes: { str: 28, agi: 24 },
    requiredExperience: {
      minTrainingMonths: 6,
      minMissionCount: 2
    },
    requiredWorldFlags: [],
    evolutionEffects: {
      combatBonus: 10,
      controlBonus: 7,
      manaEfficiencyPct: 8
    },
    unlockedSkills: ['skill_isekai_sundering_cleave'],
    limitations: ['ต้องใช้อาวุธคุณภาพเหมาะสม มิฉะนั้นคมอาวุธจะสึกหรอเร็วจากแรงอัดปราณ'],
    mutuallyExclusiveBranches: ['evo_i_prot_citadel_oath', 'evo_i_cmd_doctrine_mentorship'],
    evolutionCost: {
      currencyCost: 1600,
      stressCost: 10,
      cooldownMonths: 4
    }
  },
  {
    id: 'evo_i_cmd_doctrine_mentorship',
    nameTh: 'ยุทธศาสตร์บัญชาการและถ่ายทอดวิชา',
    descriptionTh:
      'กลั่นกรองประสบการณ์ภาคสนามเป็นหลักนิยมทางยุทธวิธีและแบบแผนฝึกสอน ยกระดับพลังร่วมของศิษย์และผู้ใต้บังคับบัญชา',
    world: 'isekai',
    tier: 1,
    branchCategory: 'ARCANE_SCHOLARSHIP',
    parentPowerIds: [
      'blessing_command',
      'blessing_strength',
      'blessing_destiny',
      'blessing_primordial_genesis'
    ],
    compatibleAffinities: ['Light', 'Earth', 'Arcane'],
    requiredMastery: 36,
    requiredSkills: [],
    requiredAttributes: { int: 24, sense: 24 },
    requiredExperience: {
      minTrainingMonths: 5,
      minMentorMonths: 3
    },
    requiredWorldFlags: [],
    evolutionEffects: {
      combatBonus: 4,
      defenseBonus: 8,
      controlBonus: 8,
      teachingBonusPct: 24
    },
    unlockedSkills: ['skill_diplomacy'],
    limitations: ['ต้องอาศัยการสั่งสมบารมีและการฝึกสอนร่วมกับผู้อื่นจึงจะเห็นผลสูงสุด'],
    mutuallyExclusiveBranches: ['evo_i_str_aura_blade_form'],
    evolutionCost: {
      currencyCost: 1500,
      stressCost: 9,
      cooldownMonths: 4
    }
  }
];

export function getPowerEvolutionById(id: string): PowerEvolutionDefinition | undefined {
  return POWER_EVOLUTION_CATALOG.find((e) => e.id === id);
}

/**
 * Validates that POWER_EVOLUTION_CATALOG forms a strict Directed Acyclic Graph (DAG),
 * has unique IDs, valid parentEvolutionIds, valid mutuallyExclusiveBranches,
 * and zero placeholder or Chinese characters.
 */
export function validatePowerEvolutionGraph(): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  const byId = new Map<string, PowerEvolutionDefinition>();

  for (const node of POWER_EVOLUTION_CATALOG) {
    if (byId.has(node.id)) {
      errors.push(`Duplicate evolution id: ${node.id}`);
    }
    byId.set(node.id, node);

    const combinedText = `${node.nameTh} ${node.descriptionTh} ${node.limitations.join(' ')}`;
    if (/[\u4e00-\u9fff]/.test(combinedText)) {
      errors.push(`Chinese characters detected in evolution ${node.id}`);
    }
    if (/TODO|PLACEHOLDER|\{\{/.test(combinedText)) {
      errors.push(`Placeholder detected in evolution ${node.id}`);
    }
  }

  // Referential integrity checks
  for (const node of POWER_EVOLUTION_CATALOG) {
    for (const parentEvoId of node.parentEvolutionIds || []) {
      if (!byId.has(parentEvoId)) {
        errors.push(`Evolution ${node.id} references unknown parentEvolutionId: ${parentEvoId}`);
      }
      if (parentEvoId === node.id) {
        errors.push(`Evolution ${node.id} cannot reference itself as parent`);
      }
    }
    for (const exclId of node.mutuallyExclusiveBranches || []) {
      if (!byId.has(exclId)) {
        errors.push(`Evolution ${node.id} references unknown mutuallyExclusiveBranch: ${exclId}`);
      }
      if (exclId === node.id) {
        errors.push(`Evolution ${node.id} cannot exclude itself`);
      }
    }
  }

  // 3-color DFS cycle detection (0 = unvisited, 1 = visiting, 2 = visited)
  const color = new Map<string, number>();
  const dfs = (nodeId: string, path: string[]): void => {
    color.set(nodeId, 1);
    const node = byId.get(nodeId);
    for (const parentId of node?.parentEvolutionIds || []) {
      const c = color.get(parentId) || 0;
      if (c === 1) {
        errors.push(`Cycle detected in Power Evolution DAG: ${[...path, parentId].join(' -> ')}`);
      } else if (c === 0) {
        dfs(parentId, [...path, parentId]);
      }
    }
    color.set(nodeId, 2);
  };

  for (const node of POWER_EVOLUTION_CATALOG) {
    if ((color.get(node.id) || 0) === 0) {
      dfs(node.id, [node.id]);
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Pure, strictly bounded aggregate of all unlocked Phase 9.8A Power Evolution effects
 * for a character. Placed in data module to avoid circular imports with RPGProgressionEngine.
 */
export function calculateEvolutionEffectsSummary(
  unlockedEvolutionIds: string[] | undefined,
  powerUsageStatus?: string
): {
  combatBonus: number;
  defenseBonus: number;
  healingBonus: number;
  detectionBonus: number;
  controlBonus: number;
  manaEfficiencyPct: number;
  craftingEconomyBonusPct: number;
  researchSpeedBonusPct: number;
  teachingBonusPct: number;
  activeLimitations: string[];
} {
  if (
    !Array.isArray(unlockedEvolutionIds) ||
    unlockedEvolutionIds.length === 0 ||
    powerUsageStatus === 'LOST' ||
    powerUsageStatus === 'SEALED'
  ) {
    return {
      combatBonus: 0,
      defenseBonus: 0,
      healingBonus: 0,
      detectionBonus: 0,
      controlBonus: 0,
      manaEfficiencyPct: 0,
      craftingEconomyBonusPct: 0,
      researchSpeedBonusPct: 0,
      teachingBonusPct: 0,
      activeLimitations: []
    };
  }

  let combatBonus = 0;
  let defenseBonus = 0;
  let healingBonus = 0;
  let detectionBonus = 0;
  let controlBonus = 0;
  let manaEfficiencyPct = 0;
  let craftingEconomyBonusPct = 0;
  let researchSpeedBonusPct = 0;
  let teachingBonusPct = 0;
  const activeLimitations: string[] = [];

  // Deduplicate unlocked IDs so even corrupted saves can never stack the same evolution twice
  const uniqueIds = Array.from(new Set(unlockedEvolutionIds));
  for (const evoId of uniqueIds) {
    const def = getPowerEvolutionById(evoId);
    if (!def) continue;
    const fx = def.evolutionEffects;
    combatBonus += fx.combatBonus || 0;
    defenseBonus += fx.defenseBonus || 0;
    healingBonus += fx.healingBonus || 0;
    detectionBonus += fx.detectionBonus || 0;
    controlBonus += fx.controlBonus || 0;
    manaEfficiencyPct += fx.manaEfficiencyPct || 0;
    craftingEconomyBonusPct += fx.craftingEconomyBonusPct || 0;
    researchSpeedBonusPct += fx.researchSpeedBonusPct || 0;
    teachingBonusPct += fx.teachingBonusPct || 0;
    for (const lim of def.limitations) {
      if (!activeLimitations.includes(lim)) {
        activeLimitations.push(lim);
      }
    }
  }

  // Strict hard caps to prevent infinite scaling or power inflation exploits
  return {
    combatBonus: Math.max(0, Math.min(20, Math.round(combatBonus))),
    defenseBonus: Math.max(0, Math.min(22, Math.round(defenseBonus))),
    healingBonus: Math.max(0, Math.min(22, Math.round(healingBonus))),
    detectionBonus: Math.max(0, Math.min(22, Math.round(detectionBonus))),
    controlBonus: Math.max(0, Math.min(24, Math.round(controlBonus))),
    manaEfficiencyPct: Math.max(-15, Math.min(35, Math.round(manaEfficiencyPct))),
    craftingEconomyBonusPct: Math.max(0, Math.min(35, Math.round(craftingEconomyBonusPct))),
    researchSpeedBonusPct: Math.max(0, Math.min(35, Math.round(researchSpeedBonusPct))),
    teachingBonusPct: Math.max(0, Math.min(35, Math.round(teachingBonusPct))),
    activeLimitations
  };
}

