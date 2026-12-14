import {
  CustomSkillAggregateEffects,
  CustomSkillDefinition,
  CustomSkillEffectHandlerDefinition,
  CustomSkillEffectSelection,
  CustomSkillEffectType,
  CustomSkillEffectsSummary,
  CustomSkillLimitationDefinition,
  CustomSkillLimitationId,
  SkillFusionRecipeDefinition
} from '../types/game';
import { getSkillById } from './skills';
import { getPowerEvolutionById } from './powerEvolutions';

export const MAX_ACTIVE_CUSTOM_SKILLS = 3;
export const MAX_CUSTOM_SKILL_REFINEMENT_LEVEL = 3;
export const MAX_LIMITATION_REBATE_POINTS = 6;

/**
 * Whitelisted Custom Skill Effect Handlers (Zero eval / Zero dynamic code execution).
 * Every custom skill is composed strictly from these bounded deterministic handlers.
 */
export const CUSTOM_SKILL_EFFECT_HANDLERS: Record<
  CustomSkillEffectType,
  CustomSkillEffectHandlerDefinition
> = {
  BURST_STRIKE: {
    effectType: 'BURST_STRIKE',
    nameTh: 'ปลดปล่อยพลังปะทะเข้มข้น',
    descriptionTh: 'เร่งอานุภาพการโจมตีในจังหวะสำคัญด้วยแรงอัดพลังสูง',
    budgetCostPerRank: 3,
    maxRank: 4,
    allowedCategories: ['COMBAT', 'CONTROL'],
    baseManaCostPerRank: 12,
    effectPerRank: { combatBonus: 3 }
  },
  PRECISION_PIERCE: {
    effectType: 'PRECISION_PIERCE',
    nameTh: 'เจาะทะลวงจุดอ่อนเฉพาะจุด',
    descriptionTh: 'บีบอัดพลังลงสู่พื้นที่แคบเพื่อเจาะเกราะและลดการสูญเสียพลังงาน',
    budgetCostPerRank: 3,
    maxRank: 4,
    allowedCategories: ['COMBAT', 'SENSORY'],
    baseManaCostPerRank: 9,
    effectPerRank: { combatBonus: 2, controlBonus: 2 }
  },
  PROTECTIVE_BARRIER: {
    effectType: 'PROTECTIVE_BARRIER',
    nameTh: 'ม่านพลังป้องกันเชิงรับ',
    descriptionTh: 'สร้างโครงสร้างพลังดูดซับหรือเบี่ยงเบนแรงปะทะให้ตนเองและทีม',
    budgetCostPerRank: 3,
    maxRank: 4,
    allowedCategories: ['DEFENSE', 'HEALING', 'CONTROL'],
    baseManaCostPerRank: 10,
    effectPerRank: { defenseBonus: 3, controlBonus: 1 }
  },
  RESTORATION_PULSE: {
    effectType: 'RESTORATION_PULSE',
    nameTh: 'คลื่นฟื้นฟูและประคองชีพ',
    descriptionTh: 'กระตุ้นการสมานเนื้อเยื่อและชะลออาการบาดเจ็บจากภารกิจ',
    budgetCostPerRank: 3,
    maxRank: 4,
    allowedCategories: ['HEALING', 'DEFENSE', 'UTILITY_CRAFT'],
    baseManaCostPerRank: 10,
    effectPerRank: { healingBonus: 3, defenseBonus: 1 }
  },
  SENSORY_SCAN: {
    effectType: 'SENSORY_SCAN',
    nameTh: 'คลื่นตรวจจับและวิเคราะห์โครงสร้าง',
    descriptionTh: 'อ่านกระแสพลังงาน กับดัก และจุดอ่อนของศัตรูในระยะปฏิบัติการ',
    budgetCostPerRank: 2,
    maxRank: 4,
    allowedCategories: ['SENSORY', 'SCHOLARSHIP', 'COMBAT'],
    baseManaCostPerRank: 7,
    effectPerRank: { detectionBonus: 3, controlBonus: 1 }
  },
  AREA_CONTROL: {
    effectType: 'AREA_CONTROL',
    nameTh: 'ควบคุมพื้นที่และจังหวะปะทะ',
    descriptionTh: 'ตรึงพื้นที่ กีดขวางการเคลื่อนที่ หรือจัดระเบียบสนามรบอย่างเป็นระบบ',
    budgetCostPerRank: 3,
    maxRank: 4,
    allowedCategories: ['CONTROL', 'DEFENSE', 'COMBAT'],
    baseManaCostPerRank: 11,
    effectPerRank: { controlBonus: 3, defenseBonus: 1, combatBonus: 1 }
  },
  MANA_EFFICIENCY: {
    effectType: 'MANA_EFFICIENCY',
    nameTh: 'วงจรไหลเวียนประหยัดพลังงาน',
    descriptionTh: 'จัดระเบียบการจ่ายมานา/อีเธอร์ให้คงที่และสูญเสียน้อยที่สุด',
    budgetCostPerRank: 2,
    maxRank: 4,
    allowedCategories: [
      'COMBAT',
      'DEFENSE',
      'HEALING',
      'SENSORY',
      'CONTROL',
      'UTILITY_CRAFT',
      'SCHOLARSHIP'
    ],
    baseManaCostPerRank: 4,
    effectPerRank: { manaEfficiencyPct: 5, controlBonus: 1 }
  },
  CRAFTING_ENHANCE: {
    effectType: 'CRAFTING_ENHANCE',
    nameTh: 'ประยุกต์พลังสู่งานช่างและอุตสาหกรรม',
    descriptionTh: 'ควบคุมความร้อน แรงดัน หรืออักขระอย่างละเอียดสำหรับงานผลิตและเศรษฐกิจ',
    budgetCostPerRank: 2,
    maxRank: 4,
    allowedCategories: ['UTILITY_CRAFT', 'SCHOLARSHIP', 'HEALING'],
    baseManaCostPerRank: 6,
    effectPerRank: { craftingEconomyBonusPct: 6, controlBonus: 1 }
  },
  RESEARCH_INSIGHT: {
    effectType: 'RESEARCH_INSIGHT',
    nameTh: 'แบบแผนวิเคราะห์และวิจัยศาสตร์พลัง',
    descriptionTh: 'วางระบบการทดลองและจดบันทึกโครงสร้างพลังเพื่อเร่งความก้าวหน้าทางวิชาการ',
    budgetCostPerRank: 2,
    maxRank: 4,
    allowedCategories: ['SCHOLARSHIP', 'SENSORY', 'UTILITY_CRAFT'],
    baseManaCostPerRank: 5,
    effectPerRank: { researchSpeedBonusPct: 6, detectionBonus: 1 }
  },
  TACTICAL_COMMAND: {
    effectType: 'TACTICAL_COMMAND',
    nameTh: 'หลักนิยมประสานงานและถ่ายทอดวิชา',
    descriptionTh: 'จัดรูปแบบการใช้พลังให้ผู้อื่นปฏิบัติตามและประสานร่วมกันได้อย่างมีระบบ',
    budgetCostPerRank: 2,
    maxRank: 4,
    allowedCategories: ['SCHOLARSHIP', 'DEFENSE', 'CONTROL'],
    baseManaCostPerRank: 6,
    effectPerRank: { teachingBonusPct: 6, controlBonus: 2 }
  }
};

/**
 * Structured Limitations / Trade-offs required for high-output techniques.
 * Accepting limitations grants strictly capped budget rebates while imposing genuine costs.
 */
export const CUSTOM_SKILL_LIMITATIONS: Record<
  CustomSkillLimitationId,
  CustomSkillLimitationDefinition
> = {
  lim_high_mana_cost: {
    id: 'lim_high_mana_cost',
    nameTh: 'สิ้นเปลืองมานา/อีเธอร์สูง',
    descriptionTh: 'ใช้พลังงานสำรองมากกว่าวิชาปกติอย่างมีนัยสำคัญเมื่อเปิดใช้งานเต็มกำลัง',
    budgetRebatePoints: 2,
    extraManaCost: 16,
    extraStressCost: 2,
    extraCooldownMonths: 0,
    reliabilityPenaltyPct: 3
  },
  lim_charge_windup: {
    id: 'lim_charge_windup',
    nameTh: 'ต้องใช้เวลาเตรียมท่าและรวบรวมพลัง',
    descriptionTh: 'ไม่สามารถปลดปล่อยแบบฉับพลันได้ ต้องจัดสมดุลและรวบรวมพลังก่อนใช้งาน',
    budgetRebatePoints: 2,
    extraManaCost: 4,
    extraStressCost: 2,
    extraCooldownMonths: 1,
    reliabilityPenaltyPct: 4
  },
  lim_physical_strain: {
    id: 'lim_physical_strain',
    nameTh: 'ก่อภาระต่อร่างกายและความล้าสะสม',
    descriptionTh: 'แรงสะท้อนจากวิชาเพิ่มความเครียดและภาระต่อกล้ามเนื้อหลังใช้งานต่อเนื่อง',
    budgetRebatePoints: 2,
    extraManaCost: 2,
    extraStressCost: 6,
    extraCooldownMonths: 0,
    reliabilityPenaltyPct: 4
  },
  lim_range_constraint: {
    id: 'lim_range_constraint',
    nameTh: 'จำกัดระยะหรือสภาพแวดล้อมใช้งาน',
    descriptionTh: 'สำแดงผลเต็มที่เฉพาะระยะประชิดหรือสภาพแวดล้อมที่สอดคล้องกับธาตุของวิชา',
    budgetRebatePoints: 2,
    extraManaCost: 0,
    extraStressCost: 1,
    extraCooldownMonths: 0,
    reliabilityPenaltyPct: 2
  },
  lim_recovery_cooldown: {
    id: 'lim_recovery_cooldown',
    nameTh: 'ต้องเว้นระยะพักฟื้นเส้นทางพลัง',
    descriptionTh: 'หลังใช้งานเต็มกำลังต้องปล่อยให้วงจรพลังปรับสมดุลก่อนใช้ซ้ำได้',
    budgetRebatePoints: 2,
    extraManaCost: 4,
    extraStressCost: 2,
    extraCooldownMonths: 2,
    reliabilityPenaltyPct: 2
  },
  lim_catalyst_required: {
    id: 'lim_catalyst_required',
    nameTh: 'ต้องอาศัยสื่อนำหรืออุปกรณ์เฉพาะทาง',
    descriptionTh: 'ต้องใช้อาวุธ แกนคริสตัล หรือวัตถุดิบเฉพาะเพื่อรักษาเสถียรภาพของวิชา',
    budgetRebatePoints: 1,
    extraManaCost: 2,
    extraStressCost: 1,
    extraCooldownMonths: 0,
    reliabilityPenaltyPct: 3
  },
  lim_reduced_mobility: {
    id: 'lim_reduced_mobility',
    nameTh: 'จำกัดการเคลื่อนที่ระหว่างคงสภาพวิชา',
    descriptionTh: 'ผู้ใช้ต้องรักษารากฐานการยืนและสมาธิ ทำให้หลบหลีกได้ช้าลงขณะเปิดใช้',
    budgetRebatePoints: 2,
    extraManaCost: 2,
    extraStressCost: 2,
    extraCooldownMonths: 0,
    reliabilityPenaltyPct: 3
  }
};

/**
 * 18 Curated Multi-Domain Skill Fusion Recipes (Hunter + Isekai + Shared).
 * All requiredSkillIds and requiredEvolutionIds reference verified catalog IDs.
 */
export const SKILL_FUSION_RECIPES: SkillFusionRecipeDefinition[] = [
  // =========================================================================
  // HUNTER WORLD SKILL FUSIONS (9 Recipes)
  // =========================================================================
  {
    id: 'fusion_h_ether_vital_needle',
    defaultNameTh: 'ปลายเข็มอีเธอร์ทะลวงจุดตาย',
    descriptionTh: 'ผสานการควบคุมอีเธอร์ละเอียดเข้ากับวิชาแทงจุดอ่อน สร้างแรงเจาะเกราะแม่นยำในระยะสั้น',
    world: 'hunter',
    category: 'COMBAT',
    requiredSkillIds: ['skill_ether_control', 'skill_assassin_vital_pierce'],
    minRequiredSkillLevel: 2,
    requiredPowerMastery: 40,
    synergyEffects: [
      { effectType: 'PRECISION_PIERCE', rank: 3 },
      { effectType: 'MANA_EFFICIENCY', rank: 2 }
    ],
    mandatoryLimitations: ['lim_range_constraint'],
    creationCurrencyCost: 2400,
    creationStressCost: 10,
    synergyBonusNoteTh: 'ประหยัดอีเธอร์พร้อมแรงเจาะทะลวงเป้าหมายเดี่ยว'
  },
  {
    id: 'fusion_h_plasma_core_smelting',
    defaultNameTh: 'วิชาหลอมอัดแกนเกตด้วยพลาสมา',
    descriptionTh: 'หลอมรวมการควบคุมอีเธอร์กับวิศวกรรมแกนเกต เพื่อแปรรูปคริสตัลมอนสเตอร์คุณภาพสูงอย่างปลอดภัย',
    world: 'hunter',
    category: 'UTILITY_CRAFT',
    requiredSkillIds: ['skill_ether_control', 'skill_core_engineering'],
    minRequiredSkillLevel: 2,
    requiredPowerMastery: 35,
    synergyEffects: [
      { effectType: 'CRAFTING_ENHANCE', rank: 3 },
      { effectType: 'RESEARCH_INSIGHT', rank: 2 }
    ],
    mandatoryLimitations: ['lim_catalyst_required'],
    creationCurrencyCost: 2000,
    creationStressCost: 8,
    synergyBonusNoteTh: 'ยกระดับงานผลิตและรายได้ภาคอุตสาหกรรมฮันเตอร์'
  },
  {
    id: 'fusion_h_aegis_pulse_bastion',
    defaultNameTh: 'ปราการเหล็กสะท้อนแรงจลน์',
    descriptionTh: 'ผสานการป้องกันขั้นสูงเข้ากับม่านคุ้มกันทีม เพื่อดูดซับแรงกระแทกและปกป้องแนวหลังในเกตระดับสูง',
    world: 'hunter',
    category: 'DEFENSE',
    requiredSkillIds: ['skill_tank_defense_mastery', 'skill_support_protective_field'],
    minRequiredSkillLevel: 2,
    requiredPowerMastery: 40,
    synergyEffects: [
      { effectType: 'PROTECTIVE_BARRIER', rank: 3 },
      { effectType: 'AREA_CONTROL', rank: 2 }
    ],
    mandatoryLimitations: ['lim_reduced_mobility'],
    creationCurrencyCost: 2500,
    creationStressCost: 10,
    synergyBonusNoteTh: 'ตรึงแนวรบและลดความเสียหายของเพื่อนร่วมทีมได้อย่างมั่นคง'
  },
  {
    id: 'fusion_h_triage_sanctuary_pulse',
    defaultNameTh: 'คลื่นเยียวยาประคองชีพสนามรบ',
    descriptionTh: 'ผสานเวทฟื้นฟูกับประสิทธิภาพการรักษา สร้างจังหวะฟื้นสภาพฉุกเฉินโดยไม่สูญเสียอีเธอร์เกินจำเป็น',
    world: 'hunter',
    category: 'HEALING',
    requiredSkillIds: ['skill_healer_recovery_magic', 'skill_healer_efficiency'],
    minRequiredSkillLevel: 2,
    requiredPowerMastery: 38,
    synergyEffects: [
      { effectType: 'RESTORATION_PULSE', rank: 3 },
      { effectType: 'MANA_EFFICIENCY', rank: 2 }
    ],
    mandatoryLimitations: ['lim_charge_windup'],
    creationCurrencyCost: 2200,
    creationStressCost: 9,
    synergyBonusNoteTh: 'เพิ่มประสิทธิภาพการรักษาต่อเนื่องในภารกิจระยะยาว'
  },
  {
    id: 'fusion_h_ballistic_telemetry_shot',
    defaultNameTh: 'วิถีกระสุนนำวิถีแผนที่เกต',
    descriptionTh: 'ผสานแผนที่โครงสร้างเกตกับการยิงระยะไกล คำนวณมุมสะท้อนและจุดอับสายตาอย่างแม่นยำ',
    world: 'hunter',
    category: 'SENSORY',
    requiredSkillIds: ['skill_gate_cartography', 'skill_ranger_ballistic_sniping'],
    minRequiredSkillLevel: 2,
    requiredPowerMastery: 38,
    synergyEffects: [
      { effectType: 'SENSORY_SCAN', rank: 3 },
      { effectType: 'PRECISION_PIERCE', rank: 2 }
    ],
    mandatoryLimitations: ['lim_charge_windup'],
    creationCurrencyCost: 2300,
    creationStressCost: 9,
    synergyBonusNoteTh: 'จับตำแหน่งเป้าหมายและโจมตีจุดอ่อนระยะไกลอย่างแม่นยำ'
  },
  {
    id: 'fusion_h_cataclysm_resonance_lance',
    defaultNameTh: 'หอกอีเธอร์เร่งปฏิกิริยาพลาสมา',
    descriptionTh: 'หลอมรวมการขยายพลังเวทเข้ากับอีเธอร์ความหนาแน่นสูงเพื่อปิดฉากบอสระดับสูงในหนึ่งจังหวะ',
    world: 'hunter',
    category: 'COMBAT',
    requiredSkillIds: ['skill_ether_control', 'skill_mage_spell_amplification'],
    minRequiredSkillLevel: 3,
    requiredEvolutionIds: ['evo_h_thermal_precision', 'evo_h_thermal_plasma_core'],
    requiredPowerMastery: 55,
    synergyEffects: [
      { effectType: 'BURST_STRIKE', rank: 3 },
      { effectType: 'PRECISION_PIERCE', rank: 2 }
    ],
    mandatoryLimitations: ['lim_high_mana_cost', 'lim_recovery_cooldown'],
    creationCurrencyCost: 4200,
    creationStressCost: 14,
    synergyBonusNoteTh: 'อานุภาพทำลายล้างสูงพร้อมเงื่อนไขพักฟื้นวงจรพลัง'
  },
  {
    id: 'fusion_h_kinetic_cqc_burst',
    defaultNameTh: 'หมัดอัดแรงจลน์ทลายแนวรับ',
    descriptionTh: 'ผสานการต่อสู้ประชิดเข้ากับแรงปะทะตื่นรู้ ถ่ายทอดแรงสั่นสะเทือนทะลุเกราะในระยะประชิด',
    world: 'hunter',
    category: 'COMBAT',
    requiredSkillIds: ['skill_cqc_combat', 'skill_fighter_power_strike'],
    minRequiredSkillLevel: 2,
    requiredPowerMastery: 38,
    synergyEffects: [
      { effectType: 'BURST_STRIKE', rank: 3 },
      { effectType: 'AREA_CONTROL', rank: 1 }
    ],
    mandatoryLimitations: ['lim_physical_strain'],
    creationCurrencyCost: 2200,
    creationStressCost: 10,
    synergyBonusNoteTh: 'เหมาะกับฮันเตอร์สายประชิดที่เน้นการเปิดช่องให้ทีม'
  },
  {
    id: 'fusion_h_tactical_formation_grid',
    defaultNameTh: 'ข่ายบัญชาการยุทธวิธีประสานทีม',
    descriptionTh: 'รวมการประสานงานทีมเข้ากับการเสริมพลังสนับสนุน ยกระดับระเบียบการรบและการฝึกสอนรุ่นน้อง',
    world: 'hunter',
    category: 'SCHOLARSHIP',
    requiredSkillIds: ['skill_support_team_coordination', 'skill_support_enhancement'],
    minRequiredSkillLevel: 2,
    requiredPowerMastery: 36,
    synergyEffects: [
      { effectType: 'TACTICAL_COMMAND', rank: 3 },
      { effectType: 'PROTECTIVE_BARRIER', rank: 1 }
    ],
    mandatoryLimitations: ['lim_range_constraint'],
    creationCurrencyCost: 2100,
    creationStressCost: 8,
    synergyBonusNoteTh: 'สร้างหลักนิยมการปฏิบัติงานเป็นทีมที่ถ่ายทอดต่อได้'
  },
  {
    id: 'fusion_h_gate_anomaly_archive',
    defaultNameTh: 'แบบแผนถอดรหัสรอยแยกมิติ',
    descriptionTh: 'รวมแผนที่เกตเข้ากับวิศวกรรมแกนเกต เพื่อวิเคราะห์ความเสถียรของดันเจี้ยนและคาดการณ์ภัยพิบัติ',
    world: 'hunter',
    category: 'SCHOLARSHIP',
    requiredSkillIds: ['skill_gate_cartography', 'skill_core_engineering'],
    minRequiredSkillLevel: 2,
    requiredPowerMastery: 36,
    synergyEffects: [
      { effectType: 'RESEARCH_INSIGHT', rank: 3 },
      { effectType: 'SENSORY_SCAN', rank: 2 }
    ],
    mandatoryLimitations: ['lim_catalyst_required'],
    creationCurrencyCost: 2100,
    creationStressCost: 8,
    synergyBonusNoteTh: 'เร่งความก้าวหน้าการวิจัยและลดความเสี่ยงขณะสำรวจเกต'
  },

  // =========================================================================
  // ISEKAI WORLD SKILL FUSIONS (9 Recipes)
  // =========================================================================
  {
    id: 'fusion_i_runic_elemental_matrix',
    defaultNameTh: 'วงแหวนอักขระประสานธาตุ',
    descriptionTh: 'จารึกอักขระโบราณกำกับการไหลเวียนเวทธาตุ ช่วยควบคุมความแม่นยำและลดการสูญเสียมานาอย่างมหาศาล',
    world: 'isekai',
    category: 'SCHOLARSHIP',
    requiredSkillIds: ['skill_elemental_magic', 'skill_ancient_runes'],
    minRequiredSkillLevel: 2,
    requiredPowerMastery: 38,
    synergyEffects: [
      { effectType: 'MANA_EFFICIENCY', rank: 3 },
      { effectType: 'RESEARCH_INSIGHT', rank: 2 },
      { effectType: 'PRECISION_PIERCE', rank: 1 }
    ],
    mandatoryLimitations: ['lim_charge_windup'],
    creationCurrencyCost: 1600,
    creationStressCost: 9,
    synergyBonusNoteTh: 'รากฐานของศาสตร์เวทอักขระที่พัฒนาต่อยอดได้หลายรุ่น'
  },
  {
    id: 'fusion_i_aura_sundering_slash',
    defaultNameTh: 'เพลงดาบปราณผ่าปราการ',
    descriptionTh: 'ผสานวิชาดาบกับปราณเสริมกาย อัดแน่นคมปราณลงบนสันดาบเพื่อฟันทะลวงเกราะหนัก',
    world: 'isekai',
    category: 'COMBAT',
    requiredSkillIds: ['skill_swordsmanship', 'skill_aura_reinforcement'],
    minRequiredSkillLevel: 2,
    requiredPowerMastery: 38,
    synergyEffects: [
      { effectType: 'BURST_STRIKE', rank: 3 },
      { effectType: 'PRECISION_PIERCE', rank: 2 }
    ],
    mandatoryLimitations: ['lim_physical_strain'],
    creationCurrencyCost: 1700,
    creationStressCost: 10,
    synergyBonusNoteTh: 'กระบวนท่าคมดาบเฉพาะตัวที่มีสมดุลทั้งพลังและจังหวะ'
  },
  {
    id: 'fusion_i_vow_bastion_wall',
    defaultNameTh: 'ปราการสัตย์ปฏิญาณอัศวิน',
    descriptionTh: 'หลอมรวมกำแพงโล่กับคำสัตย์อัศวิน ตั้งแนวรับที่ไม่สั่นคลอนแม้เผชิญคลื่นอสูร',
    world: 'isekai',
    category: 'DEFENSE',
    requiredSkillIds: ['skill_isekai_shield_wall', 'skill_isekai_chivalric_vow'],
    minRequiredSkillLevel: 2,
    requiredPowerMastery: 40,
    synergyEffects: [
      { effectType: 'PROTECTIVE_BARRIER', rank: 3 },
      { effectType: 'TACTICAL_COMMAND', rank: 2 }
    ],
    mandatoryLimitations: ['lim_reduced_mobility'],
    creationCurrencyCost: 1700,
    creationStressCost: 9,
    synergyBonusNoteTh: 'เสริมขวัญกำลังใจแนวรบและป้องกันการบุกทะลวง'
  },
  {
    id: 'fusion_i_sacred_elixir_distillation',
    defaultNameTh: 'โอสถทิพย์สกัดปราณบริสุทธิ์',
    descriptionTh: 'ผสานคำอธิษฐานศักดิ์สิทธิ์เข้ากับศาสตร์ปรุงยา สร้างตำรับโอสถรักษาโรคระบาดและแผลลึกที่มีมูลค่าสูง',
    world: 'isekai',
    category: 'HEALING',
    requiredSkillIds: ['skill_isekai_holy_prayer', 'skill_alchemy_craft'],
    minRequiredSkillLevel: 2,
    requiredPowerMastery: 35,
    synergyEffects: [
      { effectType: 'RESTORATION_PULSE', rank: 3 },
      { effectType: 'CRAFTING_ENHANCE', rank: 2 }
    ],
    mandatoryLimitations: ['lim_catalyst_required'],
    creationCurrencyCost: 1500,
    creationStressCost: 8,
    synergyBonusNoteTh: 'สร้างคุณค่าทั้งทางการแพทย์และการค้าในเมือง'
  },
  {
    id: 'fusion_i_mythic_rune_forging',
    defaultNameTh: 'ศาสตร์หลอมศาสตราจารึกอักขระ',
    descriptionTh: 'ประสานการตีเหล็กขั้นสูงกับอักขระโบราณ สร้างอาวุธและเครื่องมือเวทมนตร์ที่คงทนเหนือช่างทั่วไป',
    world: 'isekai',
    category: 'UTILITY_CRAFT',
    requiredSkillIds: ['skill_isekai_mythic_forging', 'skill_ancient_runes'],
    minRequiredSkillLevel: 2,
    requiredPowerMastery: 40,
    synergyEffects: [
      { effectType: 'CRAFTING_ENHANCE', rank: 3 },
      { effectType: 'MANA_EFFICIENCY', rank: 2 }
    ],
    mandatoryLimitations: ['lim_catalyst_required', 'lim_charge_windup'],
    creationCurrencyCost: 2200,
    creationStressCost: 10,
    synergyBonusNoteTh: 'สร้างเอกลักษณ์ของโรงหลอมประจำตระกูลและเพิ่มรายได้ระยะยาว'
  },
  {
    id: 'fusion_i_sanctuary_choir_ward',
    defaultNameTh: 'บทสวดเขตแดนพิทักษ์ปวงชน',
    descriptionTh: 'รวมคำอธิษฐานศักดิ์สิทธิ์เข้ากับบทเพลงวิหาร กางเขตแดนคุ้มครองและฟื้นฟูผู้คนเป็นวงกว้าง',
    world: 'isekai',
    category: 'HEALING',
    requiredSkillIds: ['skill_isekai_holy_prayer', 'skill_isekai_sanctuary_hymn'],
    minRequiredSkillLevel: 2,
    requiredPowerMastery: 42,
    synergyEffects: [
      { effectType: 'RESTORATION_PULSE', rank: 3 },
      { effectType: 'PROTECTIVE_BARRIER', rank: 2 }
    ],
    mandatoryLimitations: ['lim_high_mana_cost'],
    creationCurrencyCost: 1900,
    creationStressCost: 10,
    synergyBonusNoteTh: 'ปกป้องชุมชนและคณะเดินทางจากมลทินและพิษร้าย'
  },
  {
    id: 'fusion_i_sylvan_wind_tracker',
    defaultNameTh: 'ศรสายลมอ่านวิถีธรรมชาติ',
    descriptionTh: 'ผสานวิชายิงธนูแห่งพงไพรเข้ากับเวทธาตุ อ่านทิศลมและตรวจจับศัตรูที่ซ่อนตัวในภูมิประเทศซับซ้อน',
    world: 'isekai',
    category: 'SENSORY',
    requiredSkillIds: ['skill_isekai_sylvan_archery', 'skill_elemental_magic'],
    minRequiredSkillLevel: 2,
    requiredPowerMastery: 36,
    synergyEffects: [
      { effectType: 'SENSORY_SCAN', rank: 3 },
      { effectType: 'PRECISION_PIERCE', rank: 2 }
    ],
    mandatoryLimitations: ['lim_range_constraint'],
    creationCurrencyCost: 1500,
    creationStressCost: 8,
    synergyBonusNoteTh: 'เพิ่มความแม่นยำในการสำรวจและคุ้มกันขบวนสินค้า'
  },
  {
    id: 'fusion_i_archmage_harmonic_sigil',
    defaultNameTh: 'ตรามหาเวทสมดุลธาตุประสาน',
    descriptionTh: 'หลอมรวมการร่ายมหาเวทกับอักขระโบราณ สร้างบทเวทขั้นสูงที่ควบคุมได้มั่นคงกว่าการร่ายดิบ',
    world: 'isekai',
    category: 'COMBAT',
    requiredSkillIds: ['skill_isekai_archmage_chant', 'skill_ancient_runes'],
    minRequiredSkillLevel: 3,
    requiredEvolutionIds: ['evo_i_elem_flame_precision', 'evo_i_elem_cataclysm_flare', 'evo_i_wis_rune_codification'],
    requiredPowerMastery: 55,
    synergyEffects: [
      { effectType: 'BURST_STRIKE', rank: 3 },
      { effectType: 'AREA_CONTROL', rank: 2 }
    ],
    mandatoryLimitations: ['lim_high_mana_cost', 'lim_charge_windup'],
    creationCurrencyCost: 3400,
    creationStressCost: 13,
    synergyBonusNoteTh: 'วิชาเอกระดับมหาจอมเวทที่สร้างชื่อเสียงไปทั่วอาณาจักร'
  },
  {
    id: 'fusion_i_scholar_doctrine_codex',
    defaultNameTh: 'คัมภีร์หลักสูตรปราชญ์และยุทธศิลป์',
    descriptionTh: 'ประสานความรู้วิชาการเข้ากับการทูตและการวางแผน เพื่อถ่ายทอดศาสตร์พลังอย่างเป็นระบบ',
    world: 'isekai',
    category: 'SCHOLARSHIP',
    requiredSkillIds: ['skill_scholarship', 'skill_diplomacy'],
    minRequiredSkillLevel: 2,
    requiredPowerMastery: 35,
    synergyEffects: [
      { effectType: 'TACTICAL_COMMAND', rank: 3 },
      { effectType: 'RESEARCH_INSIGHT', rank: 2 }
    ],
    mandatoryLimitations: ['lim_charge_windup'],
    creationCurrencyCost: 1400,
    creationStressCost: 7,
    synergyBonusNoteTh: 'วางรากฐานสำหรับการถ่ายทอดวิชาและก่อตั้งสำนักในอนาคต'
  }
];

export function getSkillFusionRecipeById(id: string): SkillFusionRecipeDefinition | undefined {
  return SKILL_FUSION_RECIPES.find((r) => r.id === id);
}

/**
 * Sanitizes and validates player-authored or NPC-authored technique names.
 * Enforces security & copy hygiene: zero HTML/script chars, zero placeholders, zero Chinese chars.
 */
export function sanitizeAndValidateTechniqueName(rawName: string): {
  valid: boolean;
  sanitized: string;
  errorThai?: string;
} {
  const sanitized = String(rawName || '')
    .replace(/\s+/g, ' ')
    .trim();

  if (sanitized.length < 2) {
    return {
      valid: false,
      sanitized,
      errorThai: 'ชื่อวิชาต้องมีความยาวอย่างน้อย 2 ตัวอักษร'
    };
  }
  if (sanitized.length > 48) {
    return {
      valid: false,
      sanitized: sanitized.slice(0, 48),
      errorThai: 'ชื่อวิชาต้องมีความยาวไม่เกิน 48 ตัวอักษร'
    };
  }
  if (/[<>{}`$\\]/.test(sanitized)) {
    return {
      valid: false,
      sanitized,
      errorThai: 'ชื่อวิชาต้องไม่มีอักขระพิเศษต้องห้าม (<, >, {, }, `, $, \\)'
    };
  }
  if (/[\u4e00-\u9fff]/.test(sanitized)) {
    return {
      valid: false,
      sanitized,
      errorThai: 'ชื่อวิชาต้องไม่ใช้ตัวอักษรภาษาจีน'
    };
  }
  if (/TODO|PLACEHOLDER|UNDEFINED|NULL/i.test(sanitized)) {
    return {
      valid: false,
      sanitized,
      errorThai: 'กรุณาตั้งชื่อวิชาที่สมบูรณ์โดยไม่มีข้อความชั่วคราว'
    };
  }

  return { valid: true, sanitized };
}

/**
 * Pure bounded calculation of a single Custom Skill's aggregate effects
 * from whitelisted handler selections and refinement level (0..3).
 */
export function calculateSingleCustomSkillAggregateEffects(
  selections: CustomSkillEffectSelection[],
  refinementLevel = 0
): CustomSkillAggregateEffects {
  let combatBonus = 0;
  let defenseBonus = 0;
  let healingBonus = 0;
  let detectionBonus = 0;
  let controlBonus = 0;
  let manaEfficiencyPct = 0;
  let craftingEconomyBonusPct = 0;
  let researchSpeedBonusPct = 0;
  let teachingBonusPct = 0;

  const seen = new Set<CustomSkillEffectType>();
  for (const sel of selections) {
    const handler = CUSTOM_SKILL_EFFECT_HANDLERS[sel.effectType];
    if (!handler || seen.has(sel.effectType)) continue;
    seen.add(sel.effectType);
    const clampedRank = Math.max(1, Math.min(handler.maxRank, Math.round(sel.rank)));
    const fx = handler.effectPerRank;
    combatBonus += (fx.combatBonus || 0) * clampedRank;
    defenseBonus += (fx.defenseBonus || 0) * clampedRank;
    healingBonus += (fx.healingBonus || 0) * clampedRank;
    detectionBonus += (fx.detectionBonus || 0) * clampedRank;
    controlBonus += (fx.controlBonus || 0) * clampedRank;
    manaEfficiencyPct += (fx.manaEfficiencyPct || 0) * clampedRank;
    craftingEconomyBonusPct += (fx.craftingEconomyBonusPct || 0) * clampedRank;
    researchSpeedBonusPct += (fx.researchSpeedBonusPct || 0) * clampedRank;
    teachingBonusPct += (fx.teachingBonusPct || 0) * clampedRank;
  }

  // Bounded refinement bonus (max +15% efficiency/polish at refinement level 3 — never runaway!)
  const clampedRefine = Math.max(0, Math.min(MAX_CUSTOM_SKILL_REFINEMENT_LEVEL, Math.round(refinementLevel)));
  const refineScale = 1 + clampedRefine * 0.06;

  return {
    combatBonus: Math.min(10, Math.round(combatBonus * refineScale)),
    defenseBonus: Math.min(11, Math.round(defenseBonus * refineScale)),
    healingBonus: Math.min(11, Math.round(healingBonus * refineScale)),
    detectionBonus: Math.min(11, Math.round(detectionBonus * refineScale)),
    controlBonus: Math.min(12, Math.round(controlBonus * refineScale)),
    manaEfficiencyPct: Math.min(20, Math.round(manaEfficiencyPct * refineScale)),
    craftingEconomyBonusPct: Math.min(20, Math.round(craftingEconomyBonusPct * refineScale)),
    researchSpeedBonusPct: Math.min(20, Math.round(researchSpeedBonusPct * refineScale)),
    teachingBonusPct: Math.min(20, Math.round(teachingBonusPct * refineScale))
  };
}

/**
 * Pure strictly-capped aggregate of ACTIVE custom skills (max 3 slots).
 * Placed in data layer so RPGProgressionEngine consumes it with zero circular imports.
 */
export function calculateActiveCustomSkillsEffectsSummary(
  activeCustomSkillIds: string[] | undefined,
  registry: Record<string, CustomSkillDefinition> | undefined,
  powerUsageStatus?: string
): CustomSkillEffectsSummary {
  if (
    !Array.isArray(activeCustomSkillIds) ||
    activeCustomSkillIds.length === 0 ||
    !registry ||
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
      activeSkillCount: 0,
      activeLimitations: []
    };
  }

  const uniqueActive = Array.from(new Set(activeCustomSkillIds)).slice(0, MAX_ACTIVE_CUSTOM_SKILLS);
  let combatBonus = 0;
  let defenseBonus = 0;
  let healingBonus = 0;
  let detectionBonus = 0;
  let controlBonus = 0;
  let manaEfficiencyPct = 0;
  let craftingEconomyBonusPct = 0;
  let researchSpeedBonusPct = 0;
  let teachingBonusPct = 0;
  let activeSkillCount = 0;
  const activeLimitations: string[] = [];

  for (const id of uniqueActive) {
    const def = registry[id];
    if (!def) continue;
    activeSkillCount += 1;
    const fx = def.aggregateEffects;
    combatBonus += fx.combatBonus || 0;
    defenseBonus += fx.defenseBonus || 0;
    healingBonus += fx.healingBonus || 0;
    detectionBonus += fx.detectionBonus || 0;
    controlBonus += fx.controlBonus || 0;
    manaEfficiencyPct += fx.manaEfficiencyPct || 0;
    craftingEconomyBonusPct += fx.craftingEconomyBonusPct || 0;
    researchSpeedBonusPct += fx.researchSpeedBonusPct || 0;
    teachingBonusPct += fx.teachingBonusPct || 0;
    for (const lim of def.limitationsTh || []) {
      if (!activeLimitations.includes(lim)) {
        activeLimitations.push(lim);
      }
    }
  }

  // Global hard caps across all active custom skills (prevents stacking exploits)
  return {
    combatBonus: Math.max(0, Math.min(14, Math.round(combatBonus))),
    defenseBonus: Math.max(0, Math.min(16, Math.round(defenseBonus))),
    healingBonus: Math.max(0, Math.min(16, Math.round(healingBonus))),
    detectionBonus: Math.max(0, Math.min(16, Math.round(detectionBonus))),
    controlBonus: Math.max(0, Math.min(16, Math.round(controlBonus))),
    manaEfficiencyPct: Math.max(-10, Math.min(25, Math.round(manaEfficiencyPct))),
    craftingEconomyBonusPct: Math.max(0, Math.min(25, Math.round(craftingEconomyBonusPct))),
    researchSpeedBonusPct: Math.max(0, Math.min(25, Math.round(researchSpeedBonusPct))),
    teachingBonusPct: Math.max(0, Math.min(25, Math.round(teachingBonusPct))),
    activeSkillCount,
    activeLimitations
  };
}

/**
 * Validates all custom skill handlers, limitations, and fusion recipes for referential integrity and clean Thai copy.
 */
export function validateCustomSkillCatalog(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const recipeIds = new Set<string>();

  for (const handler of Object.values(CUSTOM_SKILL_EFFECT_HANDLERS)) {
    const txt = `${handler.nameTh} ${handler.descriptionTh}`;
    if (/[\u4e00-\u9fff]/.test(txt)) errors.push(`Chinese text in handler ${handler.effectType}`);
    if (/TODO|PLACEHOLDER|\{\{/.test(txt)) errors.push(`Placeholder in handler ${handler.effectType}`);
  }

  for (const lim of Object.values(CUSTOM_SKILL_LIMITATIONS)) {
    const txt = `${lim.nameTh} ${lim.descriptionTh}`;
    if (/[\u4e00-\u9fff]/.test(txt)) errors.push(`Chinese text in limitation ${lim.id}`);
    if (/TODO|PLACEHOLDER|\{\{/.test(txt)) errors.push(`Placeholder in limitation ${lim.id}`);
  }

  for (const rec of SKILL_FUSION_RECIPES) {
    if (recipeIds.has(rec.id)) {
      errors.push(`Duplicate fusion recipe ID: ${rec.id}`);
    }
    recipeIds.add(rec.id);

    const txt = `${rec.defaultNameTh} ${rec.descriptionTh} ${rec.synergyBonusNoteTh}`;
    if (/[\u4e00-\u9fff]/.test(txt)) errors.push(`Chinese text in fusion recipe ${rec.id}`);
    if (/TODO|PLACEHOLDER|\{\{/.test(txt)) errors.push(`Placeholder in fusion recipe ${rec.id}`);

    if (rec.requiredSkillIds.length < 2) {
      errors.push(`Fusion recipe ${rec.id} must require at least 2 real skills`);
    }
    for (const skId of rec.requiredSkillIds) {
      if (!getSkillById(skId)) {
        errors.push(`Fusion recipe ${rec.id} references unknown skillId: ${skId}`);
      }
    }
    for (const evoId of rec.requiredEvolutionIds || []) {
      if (!getPowerEvolutionById(evoId)) {
        errors.push(`Fusion recipe ${rec.id} references unknown evolutionId: ${evoId}`);
      }
    }
    for (const eff of rec.synergyEffects) {
      if (!CUSTOM_SKILL_EFFECT_HANDLERS[eff.effectType]) {
        errors.push(`Fusion recipe ${rec.id} references unknown effectType: ${eff.effectType}`);
      }
    }
    for (const limId of rec.mandatoryLimitations) {
      if (!CUSTOM_SKILL_LIMITATIONS[limId]) {
        errors.push(`Fusion recipe ${rec.id} references unknown limitationId: ${limId}`);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}
