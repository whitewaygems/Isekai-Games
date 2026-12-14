import {
  ActiveEventInstance,
  AdventurerRankTier,
  EquipmentItem,
  GameState,
  HunterSpecializationType,
  IsekaiClassType,
  PlayerCharacter,
  RankTier
} from '../types/game';
import { RANK_ORDER, getRankIndex } from '../data/common';
import {
  SKILLS_DATA,
  canUnlockOrTrainSkill,
  getSkillById
} from '../data/skills';
import {
  ISEKAI_MAGIC_SPELLS,
  MAGIC_MASTERY_ORDER,
  MAGIC_MASTERY_THRESHOLDS,
  getAwakeningAbilityById,
  getBlessingById
} from '../data/rpgCatalog';
import { SeededRNG } from '../utils/rng';
import { CharacterEngine } from './CharacterEngine';
import { ContextualRealismEngine } from './ContextualRealismEngine';
import { Phase87AwakeningAndSkillEngine } from './Phase87AwakeningAndSkillEngine';
import { calculateEvolutionEffectsSummary } from '../data/powerEvolutions';
import { getActiveBalanceConfig } from '../data/balanceConfig';

export interface RankExamRequirement {
  targetRank: RankTier;
  minPower: number;
  minMerit: number;
  minFame: number;
  minSkillLevels: number;
  examFee: number;
  specialConditionDesc?: string;
  requiresSpecialFlag?: boolean;
}

/**
 * Phase 3 Section 5 Rating Thresholds:
 * F = 0, E = 20, D = 35, C = 50, B = 65, A = 80, S = 100, SS = 115, SSS = 130
 * Note: Threshold is a minimum Base Power requirement, not automatic promotion.
 */
export const RANK_REQUIREMENTS: Record<RankTier, RankExamRequirement> = {
  NONE: { targetRank: 'NONE', minPower: 0, minMerit: 0, minFame: 0, minSkillLevels: 0, examFee: 0 },
  F: { targetRank: 'F', minPower: 0, minMerit: 0, minFame: 0, minSkillLevels: 0, examFee: 20 },
  E: { targetRank: 'E', minPower: 20, minMerit: 10, minFame: 2, minSkillLevels: 1, examFee: 60 },
  D: { targetRank: 'D', minPower: 35, minMerit: 30, minFame: 6, minSkillLevels: 3, examFee: 140 },
  C: { targetRank: 'C', minPower: 50, minMerit: 65, minFame: 14, minSkillLevels: 5, examFee: 300 },
  B: { targetRank: 'B', minPower: 65, minMerit: 120, minFame: 25, minSkillLevels: 8, examFee: 600 },
  A: { targetRank: 'A', minPower: 80, minMerit: 210, minFame: 42, minSkillLevels: 12, examFee: 1200 },
  S: {
    targetRank: 'S',
    minPower: 100,
    minMerit: 350,
    minFame: 62,
    minSkillLevels: 16,
    examFee: 2500,
    specialConditionDesc: 'ต้องเคยพิชิตดันเจี้ยน/เกตระดับ A ขึ้นไป หรือผ่านเหตุการณ์วิกฤตระดับโลก',
    requiresSpecialFlag: true
  },
  SS: {
    targetRank: 'SS',
    minPower: 115,
    minMerit: 580,
    minFame: 78,
    minSkillLevels: 20,
    examFee: 4500,
    specialConditionDesc: 'ต้องเคยพิชิตดันเจี้ยน/เกตระดับ S และมีผลงานระดับตำนานของแผ่นดิน',
    requiresSpecialFlag: true
  },
  SSS: {
    targetRank: 'SSS',
    minPower: 130,
    minMerit: 900,
    minFame: 90,
    minSkillLevels: 24,
    examFee: 8000,
    specialConditionDesc: 'ตัวตนสูงสุดหนึ่งเดียวแห่งยุคสมัย ผู้กอบกู้โลกจากมหาภัยพิบัติ',
    requiresSpecialFlag: true
  }
};

export const ADVENTURER_RANK_ORDER: AdventurerRankTier[] = [
  'NONE',
  'F',
  'E',
  'D',
  'C',
  'B',
  'A',
  'S'
];

export class RPGProgressionEngine {
  /**
   * Phase 3 Section 5 & Phase 10.2 Section 10-11 Base Power Formula (excluding equipment):
   * Includes Common-power high-mastery scaling bonus and Legendary-power instability cost.
   */
  public static calculateBaseCombatPower(character: PlayerCharacter): number {
    CharacterEngine.ensurePhase3CharacterFields(character);
    const cfg = getActiveBalanceConfig();
    const { str, agi, vit, int, sense, mana } = character.stats;

    const statWeighted =
      str * 0.2 +
      agi * 0.15 +
      vit * 0.15 +
      int * 0.1 +
      sense * 0.15 +
      mana * 0.25;

    // masteryBonus in 0..20 based on learned skill levels and magic mastery
    const totalSkillLevels = character.skills.reduce((acc, s) => acc + s.level, 0);
    const magicRankIdx = character.magicMasteryRank
      ? MAGIC_MASTERY_ORDER.indexOf(character.magicMasteryRank)
      : 0;
    const masteryBonus = Math.min(
      cfg.powerScaling.maxSkillMasteryCombatBonus,
      Number((totalSkillLevels * 0.65 + Math.max(0, magicRankIdx) * 1.5).toFixed(1))
    );

    // awakeningBonus in 0..15 based on Blessing (Isekai) or Awakening (Hunter)
    let rawAwakening = 0;
    let activePowerRarity = character.rarity;
    if (character.awakened) {
      if (character.world === 'isekai') {
        const b = getBlessingById(character.blessingId);
        if (b) activePowerRarity = b.rarity;
        rawAwakening += b?.passiveEffects.flatPowerBonus || 5;
        if (character.blessingEvolved && b?.evolutionPaths?.[0]) {
          rawAwakening += b.evolutionPaths[0].bonusPower * 0.4;
        }
      } else {
        const a = getAwakeningAbilityById(character.awakeningAbilityId);
        if (a) activePowerRarity = a.rarity;
        rawAwakening += a?.effects.flatPowerBonus || 5;
        if (character.secondAwakened && a) {
          rawAwakening += a.secondAwakeningBonusPower * 0.45;
        }
      }
    }
    const awakeningBonus = Math.max(
      0,
      Math.min(cfg.powerScaling.maxAwakeningCombatBonus, Number(rawAwakening.toFixed(1)))
    );

    const injuryPenalty = (character.activeInjuries || []).reduce(
      (sum, inj) => sum + inj.missionPowerPenalty * 0.5,
      0
    );

    const skillHandlerBonus = Phase87AwakeningAndSkillEngine.calculateTotalSkillHandlerBonuses(character);
    const phase87MasteryBonus = Math.min(
      cfg.powerScaling.maxPhase87MasteryBonus,
      Math.round(skillHandlerBonus.combatPowerBonus * 0.45)
    );

    // Phase 9.8A: Bounded Power Evolution & Power Mastery combat effectiveness (never alters Certified Rank)
    const p98aEvoEffects = calculateEvolutionEffectsSummary(
      character.powerEvolutionState?.unlockedEvolutionIds,
      character.powerUsageStatus
    );
    const powerMasteryVal = character.powerEvolutionState?.powerMastery || 0;
    const phase98AMasteryBonus =
      character.awakened &&
      character.powerUsageStatus !== 'LOST' &&
      character.powerUsageStatus !== 'SEALED'
        ? Math.min(10, Math.round(powerMasteryVal * 0.1))
        : 0;
    const phase98BCustomBonus =
      character.awakened &&
      character.powerUsageStatus !== 'LOST' &&
      character.powerUsageStatus !== 'SEALED'
        ? Math.max(
            0,
            Math.min(
              14,
              Math.round(character.powerEvolutionState?.cachedActiveCustomSkillEffects?.combatBonus || 0)
            )
          )
        : 0;
    const phase98ACombatBonus =
      Math.min(20, p98aEvoEffects.combatBonus) + phase98AMasteryBonus + phase98BCustomBonus;

    // Phase 10.2 Section 11: Common power trained to high mastery gains up to +6 scaling bonus;
    // Legendary power suffers control penalty when powerStability < 55 or stress >= 85.
    let rarityBalanceAdjustment = 0;
    if (character.awakened && activePowerRarity === 'Common') {
      const highMasteryRatio = Math.min(1, Math.max(totalSkillLevels / 18, powerMasteryVal / 85));
      if (highMasteryRatio >= 0.45) {
        rarityBalanceAdjustment += Math.round(
          cfg.powerScaling.commonPowerMasteryScalingBonus * highMasteryRatio
        );
      }
    } else if (character.awakened && activePowerRarity === 'Legendary') {
      const stability = character.powerStability ?? 75;
      if (stability < 55 || character.stats.stress >= 85) {
        rarityBalanceAdjustment -= Math.round(
          4 * cfg.powerScaling.legendaryPowerInstabilityCostMultiplier
        );
      }
    }

    return Math.max(
      1,
      Math.round(
        statWeighted +
          masteryBonus +
          awakeningBonus +
          phase87MasteryBonus +
          phase98ACombatBonus +
          rarityBalanceAdjustment -
          injuryPenalty
      )
    );
  }

  /**
   * Equipment Bonus is capped so ordinary gear cannot inflate power infinitely.
   * Equipment adds Mission Power (capped at +35 total), but does NOT replace Base Power in Rank exams.
   */
  public static calculateEquipmentPowerBonus(character: PlayerCharacter): number {
    let rawEquip = 0;
    for (const eq of character.equipment) {
      if (eq.equipped) {
        rawEquip += eq.powerBonus;
      }
    }
    return Math.min(35, rawEquip);
  }

  /**
   * Total Combat / Mission Power (Base Power + capped Equipment Bonus)
   */
  public static calculatePlayerCombatPower(character: PlayerCharacter): number {
    const basePower = this.calculateBaseCombatPower(character);
    const equipBonus = this.calculateEquipmentPowerBonus(character);
    return Math.max(1, Math.round(basePower + equipBonus));
  }

  /**
   * Potential Rank is the estimated ceiling rank the character can reach based on Hidden Potential
   * and Awakening/Blessing status (distinct from Certified Rank and current Combat Power).
   */
  public static calculatePotentialRank(character: PlayerCharacter): RankTier {
    const potCap = CharacterEngine.getEffectivePotentialCap(character);
    const maxTheoreticalBase =
      potCap + (character.awakened ? (character.secondAwakened || character.blessingEvolved ? 32 : 24) : 12);

    if (character.world === 'isekai') {
      if (maxTheoreticalBase >= 100) return 'S';
      if (maxTheoreticalBase >= 82) return 'A';
      if (maxTheoreticalBase >= 66) return 'B';
      if (maxTheoreticalBase >= 52) return 'C';
      if (maxTheoreticalBase >= 38) return 'D';
      return 'E';
    }

    if (maxTheoreticalBase >= 128) return 'SSS';
    if (maxTheoreticalBase >= 114) return 'SS';
    if (maxTheoreticalBase >= 98) return 'S';
    if (maxTheoreticalBase >= 80) return 'A';
    if (maxTheoreticalBase >= 65) return 'B';
    if (maxTheoreticalBase >= 50) return 'C';
    if (maxTheoreticalBase >= 35) return 'D';
    return 'E';
  }

  /**
   * Phase 3 Section 4: First Awakening Probability in Hunter World
   * Base 25% before adjusting by Trait, Talent/Rarity, and Childhood Story Flags.
   * Strictly clamped within 5% - 50%.
   */
  public static calculateHunterAwakeningProbability(state: GameState): number {
    const { character, storyFlags } = state;
    let chance = 25;

    // Rarity modifier
    const rarityMod: Record<PlayerCharacter['rarity'], number> = {
      Common: -4,
      Uncommon: 2,
      Rare: 7,
      Epic: 13,
      Legendary: 20
    };
    chance += rarityMod[character.rarity] || 0;

    // Hidden potential & mana modifier
    if (character.hiddenPotential >= 80) chance += 5;
    if (character.stats.mana >= 18) chance += 3;

    // Childhood event flags
    if (storyFlags['childhood_ether_exposure'] || storyFlags['helped_wounded_hunter']) {
      chance += 6;
    }

    // Clamp strictly within 5% - 50% as required by Phase 3 Section 4
    return Math.max(5, Math.min(50, Math.round(chance)));
  }

  /**
   * Phase 3 Section 4: Second Awakening Eligibility
   * Very rare; requires existing Awakening, crisis/severe injury or breakthrough,
   * high potential (>= 75), story flags, and never Second Awakened before.
   */
  public static canTriggerSecondAwakening(state: GameState): {
    eligible: boolean;
    reason?: string;
  } {
    const { character, storyFlags } = state;
    if (character.world !== 'hunter') {
      return { eligible: false, reason: 'เฉพาะโลก Hunter' };
    }
    if (!character.awakened) {
      return { eligible: false, reason: 'ต้องเป็นผู้ตื่นพลัง (First Awakening) ก่อน' };
    }
    if (character.secondAwakened || storyFlags['second_awakening_completed']) {
      return { eligible: false, reason: 'ตื่นพลังครั้งที่สองไปแล้ว' };
    }
    if (character.hiddenPotential < 75) {
      return { eligible: false, reason: 'ต้องการศักยภาพแฝง (Hidden Potential) 75+' };
    }
    const passedCrisisOrBreakthrough =
      Boolean(storyFlags['survived_gate_catastrophe']) ||
      Boolean(storyFlags['cleared_rank_a_dungeon']) ||
      Boolean(storyFlags['first_severe_injury_survived']) ||
      character.failures.length >= 1 ||
      (character.combatExperience || 0) >= 5;

    if (!passedCrisisOrBreakthrough) {
      return {
        eligible: false,
        reason: 'ต้องผ่านวิกฤตเฉียดตายในเกตหรือศึกใหญ่ระดับสูงมาก่อน'
      };
    }

    return { eligible: true };
  }

  public static executeSecondAwakening(state: GameState): {
    triggered: boolean;
    newPowerName: string;
    summary: string;
  } {
    const check = this.canTriggerSecondAwakening(state);
    if (!check.eligible) {
      return { triggered: false, newPowerName: '', summary: check.reason || '' };
    }

    const { character, storyFlags } = state;
    const ability = getAwakeningAbilityById(character.awakeningAbilityId);
    const evoName =
      ability?.secondAwakeningName || `${character.blessingOrPowerName} (ตื่นรู้ขั้นที่สอง)`;

    character.secondAwakened = true;
    character.blessingOrPowerName = evoName;
    character.hiddenPotential = Math.min(100, character.hiddenPotential + 10);
    character.stats.mana = Math.min(100, character.stats.mana + 12);
    character.stats.sense = Math.min(100, character.stats.sense + 8);
    storyFlags['second_awakening_completed'] = true;
    state.storyMemory.flags['second_awakening_completed'] = true;

    const summary = `ปาฏิหาริย์การตื่นพลังครั้งที่สอง (Second Awakening)! พลังยกระดับสู่ "${evoName}"`;
    if (!character.turningPoints.includes(summary)) {
      character.turningPoints.push(summary);
    }
    if (!character.achievements.includes(`Second Awakening: ${evoName}`)) {
      character.achievements.push(`Second Awakening: ${evoName}`);
    }

    return { triggered: true, newPowerName: evoName, summary };
  }

  /**
   * Phase 3 Section 3: Isekai Blessing Evolution
   * Requires Skill Mastery, Major Event / Story Flag, and Achievements (never just time passing).
   */
  public static checkAndEvolveIsekaiBlessing(state: GameState): {
    evolved: boolean;
    newBlessingName?: string;
    description?: string;
  } {
    const { character, storyFlags } = state;
    if (
      character.world !== 'isekai' ||
      !character.awakened ||
      character.blessingEvolved ||
      !character.blessingId
    ) {
      return { evolved: false };
    }

    const blessing = getBlessingById(character.blessingId);
    if (!blessing || blessing.evolutionPaths.length === 0) {
      return { evolved: false };
    }

    const evo = blessing.evolutionPaths[0];
    const maxSkillLevel = character.skills.reduce(
      (max, s) => Math.max(max, s.level),
      0
    );
    if (maxSkillLevel < evo.requiredSkillLevel) {
      return { evolved: false };
    }
    if (evo.requiredFlag && !storyFlags[evo.requiredFlag]) {
      return { evolved: false };
    }
    if (
      typeof evo.requiredAchievementCount === 'number' &&
      character.achievements.length < evo.requiredAchievementCount
    ) {
      return { evolved: false };
    }

    character.blessingEvolved = true;
    character.blessingOrPowerName = evo.targetName;
    character.hiddenPotential = Math.min(100, character.hiddenPotential + 6);
    storyFlags['isekai_blessing_evolved'] = true;
    state.storyMemory.flags['isekai_blessing_evolved'] = true;

    const tp = `พรแห่งทวยเทพวิวัฒนาการสู่ "${evo.targetName}"`;
    if (!character.turningPoints.includes(tp)) {
      character.turningPoints.push(tp);
    }
    if (!character.achievements.includes(tp)) {
      character.achievements.push(tp);
    }

    return {
      evolved: true,
      newBlessingName: evo.targetName,
      description: evo.description
    };
  }

  /**
   * Phase 3 Section 6 & 7: Determine Hunter Specialization or Isekai Class
   * based on Awakening Type, Stat Distribution, Skill Mastery, Training History, and Career.
   */
  public static updateCharacterSpecializationAndClass(character: PlayerCharacter): void {
    CharacterEngine.ensurePhase3CharacterFields(character);
    const { str, agi, vit, int, sense, mana } = character.stats;

    if (character.world === 'hunter') {
      if (!character.awakened) {
        character.powerClassification = 'พลเรือน / ผู้สนับสนุนนอกเกต';
        return;
      }

      let spec: HunterSpecializationType = 'Fighter';
      const awkType = character.awakeningType;

      if (awkType === 'Healing') spec = 'Healer';
      else if (awkType === 'Defense' || (vit >= str + 8 && vit >= agi + 8)) spec = 'Tank';
      else if (awkType === 'Summoning') spec = 'Summoner';
      else if (awkType === 'Support') spec = 'Support';
      else if (awkType === 'Sensory Enhancement' || sense >= Math.max(str, mana) + 6)
        spec = 'Ranger';
      else if (
        awkType === 'Magical Energy' ||
        awkType === 'Elemental Manipulation' ||
        mana >= Math.max(str, agi) + 6
      )
        spec = 'Mage';
      else if (agi >= str + 6) spec = 'Assassin';
      else spec = 'Fighter';

      character.hunterSpecialization = spec;
      character.powerClassification = `Hunter สาย ${spec} (${awkType || 'Awakened'})`;
    } else {
      // Isekai Class
      let cls: IsekaiClassType = 'Adventurer';
      const cId = character.careerId;

      if (cId.includes('merchant') || cId.includes('chamber')) cls = 'Merchant';
      else if (cId.includes('noble')) cls = 'Scholar';
      else if (cId.includes('knight') || cId.includes('squire')) cls = 'Knight';
      else if (cId.includes('mage') || cId.includes('archmage') || mana >= str + 10)
        cls = 'Mage';
      else if (
        character.skills.some((s) => s.id === 'skill_alchemy_craft' && s.level >= 3)
      )
        cls = 'Craftsman';
      else if (
        character.skills.some((s) => s.id === 'skill_isekai_holy_prayer' && s.level >= 2)
      )
        cls = 'Healer';
      else if (int >= Math.max(str, mana) + 8) cls = 'Scholar';
      else if (agi >= str + 8 && sense >= 30) cls = 'Ranger';
      else if (str >= 28) cls = 'Warrior';
      else cls = 'Adventurer';

      if (!character.isekaiClass || character.isekaiClass === 'Adventurer') {
        character.isekaiClass = cls;
      }
      character.powerClassification = `คลาส ${character.isekaiClass} · ธาตุ${
        character.elementalAffinity || 'Fire'
      } (${character.magicMasteryRank || 'Novice'})`;
    }
  }

  /**
   * Grant Skill Experience with strict Prerequisite verification (Phase 3 Section 6).
   */
  public static grantSkillExperience(
    character: PlayerCharacter,
    skillId: string,
    expAmount: number
  ): {
    leveledUp: boolean;
    newLevel: number;
    skillName: string;
    blockedReason?: string;
  } {
    const def = getSkillById(skillId);
    if (!def) {
      return { leveledUp: false, newLevel: 0, skillName: skillId };
    }

    // Check Skill Prerequisites before unlocking a higher-tier skill
    const prereqCheck = canUnlockOrTrainSkill(character.skills, def);
    if (!prereqCheck.allowed) {
      // Fall back to training the first prerequisite skill if available
      if (def.prerequisiteSkillIds && def.prerequisiteSkillIds.length > 0) {
        return {
          ...this.grantSkillExperience(
            character,
            def.prerequisiteSkillIds[0],
            expAmount
          ),
          blockedReason: prereqCheck.reason
        };
      }
      return {
        leveledUp: false,
        newLevel: 0,
        skillName: def.name,
        blockedReason: prereqCheck.reason
      };
    }

    let existing = character.skills.find((s) => s.id === skillId);
    if (!existing) {
      existing = { id: skillId, level: 1, exp: 0 };
      character.skills.push(existing);
    }

    if (existing.level >= def.maxLevel) {
      return { leveledUp: false, newLevel: existing.level, skillName: def.name };
    }

    // Phase 10.2 Section 9: Apply diminishing returns at higher mastery levels
    const masteryPct = Math.min(100, Math.round((existing.level / Math.max(1, def.maxLevel)) * 100));
    const thresholds = getActiveBalanceConfig().masteryProgression.diminishingThresholds;
    let dimMult = 1.0;
    for (const th of thresholds) {
      if (masteryPct >= th.minMastery) {
        dimMult = th.multiplier;
      }
    }
    const effectiveExp = Math.max(1, Math.round(expAmount * dimMult));

    existing.exp += effectiveExp;
    let leveledUp = false;
    while (
      existing.level < def.maxLevel &&
      existing.exp >= existing.level * 55
    ) {
      existing.exp -= existing.level * 55;
      existing.level += 1;
      leveledUp = true;
    }

    return { leveledUp, newLevel: existing.level, skillName: def.name };
  }

  public static processMonthlySkillTraining(state: GameState): void {
    const { character, currentFocus } = state;
    CharacterEngine.ensurePhase3CharacterFields(character);
    const ageYears = Math.floor(character.ageMonths / 12);
    if (ageYears < 6) return;

    this.updateCharacterSpecializationAndClass(character);

    const worldSkills = SKILLS_DATA.filter(
      (s) => s.world === 'common' || s.world === character.world
    );

    const findTrainableSkillForCategory = (
      cat: 'combat' | 'magic' | 'intellectual' | 'social' | 'craft' | 'survival'
    ) => {
      // Prefer skills matching the character's specialization/class whose prerequisites are met
      const spec =
        character.world === 'hunter'
          ? character.hunterSpecialization
          : character.isekaiClass;

      const candidates = worldSkills.filter((s) => {
        if (s.category !== cat) return false;
        const learned = character.skills.find((ls) => ls.id === s.id);
        if (learned && learned.level >= s.maxLevel) return false;
        return canUnlockOrTrainSkill(character.skills, s).allowed;
      });

      const specMatch = candidates.find((c) => c.specialization === spec);
      return specMatch || candidates[0];
    };

    if (currentFocus === 'physical') {
      const sk = findTrainableSkillForCategory('combat');
      if (sk) this.grantSkillExperience(character, sk.id, 13);
    } else if (currentFocus === 'power') {
      const sk = findTrainableSkillForCategory('magic');
      if (sk) this.grantSkillExperience(character, sk.id, 15);
      // Isekai Magic Mastery progression
      if (character.world === 'isekai') {
        this.advanceIsekaiMagicMastery(character, 14);
      }
    } else if (currentFocus === 'study') {
      const sk = findTrainableSkillForCategory('intellectual');
      if (sk) this.grantSkillExperience(character, sk.id, 14);
      if (character.world === 'isekai') {
        this.advanceIsekaiMagicMastery(character, 8);
      }
    } else if (currentFocus === 'social') {
      this.grantSkillExperience(character, 'skill_diplomacy', 12);
    } else if (currentFocus === 'work') {
      this.grantSkillExperience(character, 'skill_finance', 11);
    } else if (currentFocus === 'adventure') {
      const sk =
        findTrainableSkillForCategory('survival') ||
        findTrainableSkillForCategory('combat');
      if (sk) this.grantSkillExperience(character, sk.id, 16);
      // Safe rank-appropriate patrol merit & guild reputation
      if (ageYears >= 15) {
        if (
          (character.world === 'hunter' && character.awakened) ||
          character.world === 'isekai'
        ) {
          character.rankMerit += 2;
          character.guildReputation = (character.guildReputation || 0) + 1;
          character.isGuildMember = true;
        }
      }
    }

    // Check Isekai Blessing Evolution
    if (character.world === 'isekai') {
      this.checkAndEvolveIsekaiBlessing(state);
    }
  }

  public static advanceIsekaiMagicMastery(
    character: PlayerCharacter,
    progressGain: number
  ): { promotedTo?: string; learnedSpell?: string } {
    CharacterEngine.ensurePhase3CharacterFields(character);
    if (character.world !== 'isekai') return {};

    character.magicTrainingProgress =
      (character.magicTrainingProgress || 0) + progressGain;

    const currentRank = character.magicMasteryRank || 'Novice';
    const currentIdx = MAGIC_MASTERY_ORDER.indexOf(currentRank);
    let promotedTo: string | undefined;

    if (currentIdx < MAGIC_MASTERY_ORDER.length - 1) {
      const nextRank = MAGIC_MASTERY_ORDER[currentIdx + 1];
      const req = MAGIC_MASTERY_THRESHOLDS[nextRank];
      if (
        character.magicTrainingProgress >= req.minProgress &&
        character.stats.int >= req.minInt &&
        character.stats.mana >= req.minMana
      ) {
        character.magicMasteryRank = nextRank;
        promotedTo = req.labelThai;
      }
    }

    // Unlock spells matching current mastery and elemental affinity
    const activeRankIdx = MAGIC_MASTERY_ORDER.indexOf(
      character.magicMasteryRank || 'Novice'
    );
    let learnedSpell: string | undefined;
    for (const sp of ISEKAI_MAGIC_SPELLS) {
      const spRankIdx = MAGIC_MASTERY_ORDER.indexOf(sp.masteryRequirement);
      if (
        spRankIdx <= activeRankIdx &&
        character.stats.mana >= sp.manaRequirement &&
        (sp.affinity === character.elementalAffinity ||
          sp.masteryRequirement === 'Novice')
      ) {
        if (!character.learnedSpellIds!.includes(sp.id)) {
          character.learnedSpellIds!.push(sp.id);
          learnedSpell = sp.name;
        }
      }
    }

    return { promotedTo, learnedSpell };
  }

  public static getNextRank(currentRank: RankTier): RankTier | null {
    const idx = getRankIndex(currentRank);
    if (idx < 0 || idx >= RANK_ORDER.length - 1) return null;
    return RANK_ORDER[idx + 1];
  }

  /**
   * Checks Rank Promotion Eligibility (Hunter Rank F..SSS for Hunter World; Adventurer Rank F..S for Isekai World).
   * Equipment does NOT substitute for Base Combat Power in Rank exams.
   */
  public static checkRankPromotionEligibility(state: GameState): {
    nextRank: RankTier | null;
    eligible: boolean;
    qualifiedPendingTrial: boolean;
    requirements: RankExamRequirement | null;
    reasons: string[];
  } {
    const { character, storyFlags, tick } = state;
    CharacterEngine.ensurePhase3CharacterFields(character);
    const nextRank = this.getNextRank(character.rank);

    // Adventurer Rank in Isekai maxes at S (separate from Hunter SS/SSS)
    if (
      !nextRank ||
      (character.world === 'isekai' &&
        (nextRank === 'SS' || nextRank === 'SSS'))
    ) {
      return {
        nextRank: null,
        eligible: false,
        qualifiedPendingTrial: false,
        requirements: null,
        reasons: ['อยู่ระดับสูงสุดของโลกนี้แล้ว']
      };
    }

    const req = RANK_REQUIREMENTS[nextRank];
    const reasons: string[] = [];
    const ageYears = Math.floor(character.ageMonths / 12);

    if (ageYears < 15 && nextRank !== 'F') {
      reasons.push('ต้องมีอายุอย่างน้อย 15 ปีบริบูรณ์ตามระเบียบใบอนุญาตสมาคม');
    }

    if (
      character.rankExamCooldownUntilTick &&
      tick < character.rankExamCooldownUntilTick
    ) {
      const waitMonths = character.rankExamCooldownUntilTick - tick;
      reasons.push(`อยู่ในระยะรอสอบซ่อมอีก ${waitMonths} เดือน`);
    }

    if (
      character.world === 'hunter' &&
      !character.awakened &&
      !storyFlags['hunter_awakened']
    ) {
      reasons.push(
        'ต้องเป็นผู้ตื่นพลัง (Awakened Hunter) จึงจะสอบเลื่อนแรงก์ฮันเตอร์ได้'
      );
    }

    // Use Base Combat Power (excluding equipment inflation) for Rank Certification
    const basePower = this.calculateBaseCombatPower(character);
    if (basePower < req.minPower) {
      reasons.push(`พลังพื้นฐาน (Base Power) ${basePower} / ต้องการ ${req.minPower}`);
    }
    if (character.rankMerit < req.minMerit) {
      reasons.push(`แต้มผลงานภารกิจ ${character.rankMerit} / ต้องการ ${req.minMerit}`);
    }
    if (character.stats.fame < req.minFame) {
      reasons.push(
        `ชื่อเสียง ${Math.floor(character.stats.fame)} / ต้องการ ${req.minFame}`
      );
    }

    const totalSkillLevels = character.skills.reduce((acc, s) => acc + s.level, 0);
    if (totalSkillLevels < req.minSkillLevels) {
      reasons.push(
        `ความชำนาญทักษะรวม Lv.${totalSkillLevels} / ต้องการ Lv.${req.minSkillLevels}`
      );
    }

    if (character.stats.money < req.examFee) {
      reasons.push(
        `ค่าธรรมเนียมการสอบรับรอง ${req.examFee} เหรียญ (มี ${character.stats.money})`
      );
    }

    if (req.requiresSpecialFlag) {
      const hasSQualification =
        Boolean(storyFlags['cleared_rank_a_dungeon']) ||
        Boolean(storyFlags['cleared_rank_s_dungeon']) ||
        Boolean(storyFlags['hero_who_sealed_abyss']) ||
        Boolean(storyFlags['savior_of_metropolis']) ||
        Boolean(storyFlags['dragon_sovereign_awakened']) ||
        Boolean(storyFlags['sovereign_of_hidden_temple']);
      if (!hasSQualification) {
        reasons.push(
          req.specialConditionDesc || 'ต้องการผลงานพิชิตดันเจี้ยนระดับสูง'
        );
      }
      if (
        (nextRank === 'SS' || nextRank === 'SSS') &&
        !storyFlags['cleared_rank_s_dungeon']
      ) {
        reasons.push('ต้องเคยพิชิตเกตระดับ S สำเร็จอย่างน้อย 1 ครั้ง');
      }
      if (nextRank === 'SSS' && !character.secondAwakened) {
        reasons.push('ต้องการสภาวะตื่นพลังขั้นที่สอง (Second Awakening)');
      }
    }

    return {
      nextRank,
      eligible: reasons.length === 0,
      qualifiedPendingTrial: reasons.length === 0,
      requirements: req,
      reasons
    };
  }

  /**
   * Phase 10.2 Section 21: Honest Progression Feedback for Rank eligibility.
   * When Base Power meets the next Rank requirement, clearly states what remaining
   * requirements (Merit, Fame, Skill levels, or Exam Fee) are still needed.
   */
  public static getRankProgressFeedbackLine(state: GameState): string | null {
    const { character } = state;
    if (character.ageMonths < 180) return null;
    if (character.world === 'hunter' && !character.awakened) return null;
    const check = this.checkRankPromotionEligibility(state);
    if (!check.nextRank || !check.requirements) return null;
    const basePower = this.calculateBaseCombatPower(character);
    if (basePower < check.requirements.minPower) return null;
    if (check.eligible) {
      return `ความก้าวหน้าแรงก์: พลังพื้นฐาน (${basePower}) และผลงานครบตามเกณฑ์ Rank ${check.nextRank} แล้ว พร้อมเข้ารับการประเมินเลื่อนระดับ`;
    }
    return `ความก้าวหน้าแรงก์: พลังพื้นฐานถึงเกณฑ์ Rank ${check.nextRank} แล้ว (${basePower}/${check.requirements.minPower}) แต่ยังขาด: ${check.reasons.slice(0, 2).join(' · ')}`;
  }

  /**
   * Builds an interactive Choice Event Popup when the player qualifies for a Rank Evaluation Trial.
   */
  public static buildRankEvaluationPopupEvent(
    state: GameState,
    _rng: SeededRNG
  ): ActiveEventInstance | null {
    const check = this.checkRankPromotionEligibility(state);
    if (!check.eligible || !check.nextRank || !check.requirements) {
      return null;
    }

    const { character } = state;
    const isIsekai = character.world === 'isekai';
    const nextRank = check.nextRank;
    const req = check.requirements;
    const basePower = this.calculateBaseCombatPower(character);

    const title = isIsekai
      ? `พิธีประเมินเลื่อนระดับสมาคมนักผจญภัย: Rank ${nextRank}`
      : `การประเมินรับรองระดับสมาคมฮันเตอร์: Rank ${nextRank}`;

    const desc = isIsekai
      ? `ผลงานภารกิจและพลังพื้นฐานของคุณ (Base Power ${basePower}) ผ่านเกณฑ์การรับรองระดับ Rank ${nextRank} ของสมาคมนักผจญภัยแห่งเอลโดราแล้ว คณะกรรมการสมาคมได้ส่งเทียบเชิญให้คุณเข้าทดสอบฝีมืออย่างเป็นทางการ (ค่าธรรมเนียม ${req.examFee} เหรียญ)`
      : `ศูนย์ประเมินสมาคมฮันเตอร์ตรวจสอบคลื่นพลังพื้นฐาน (Base Power ${basePower}) และประวัติการเคลียร์เกตของคุณพบว่าผ่านเกณฑ์ขั้นต่ำของระดับ Rank ${nextRank} แล้ว คุณต้องการเข้ารับการทดสอบประเมินแรงก์อย่างเป็นทางการหรือไม่? (ค่าธรรมเนียม ${req.examFee} เหรียญ)`;

    const contextSnapshot = ContextualRealismEngine.buildContextSnapshot(
      state,
      undefined,
      undefined,
      `ผ่านเกณฑ์ประเมินเลื่อนระดับเป็น Rank ${nextRank} (Base Power ${basePower})`
    );
    contextSnapshot.eventId = `rpg_rank_evaluation_${nextRank.toLowerCase()}`;

    return {
      instanceId: `rank_eval_${nextRank}_${state.tick}`,
      eventId: `rpg_rank_evaluation_${nextRank.toLowerCase()}`,
      title,
      category: 'career',
      renderedDescription: desc,
      contextSnapshot,
      situationSummary: `📍 สถานที่: ${contextSnapshot.locationId} · 💼 สถานะปัจจุบัน: ${contextSnapshot.currentFacts.careerName} (Rank ${contextSnapshot.currentFacts.rank}) · 💰 เงินสด ${contextSnapshot.currentFacts.cash.toLocaleString()} 🪙`,
      priorityTier: 3,
      choices: [
        {
          choice: {
            id: `take_rank_trial_${nextRank}`,
            text: `เข้ารับการทดสอบเลื่อนระดับเป็น Rank ${nextRank} (-${req.examFee} 🪙)`,
            difficulty: Math.min(85, Math.max(20, req.minPower * 0.65)),
            primaryStat: 'str',
            secondaryStat: 'mana',
            shortTermPreview: `ชำระ ${req.examFee} 🪙 เพื่อสอบรับรอง Rank ${nextRank}`,
            longTermPreview: `หากผ่านจะได้รับการรับรองเป็น Rank ${nextRank} อย่างเป็นทางการ หากไม่ผ่านต้องรอสอบซ่อม 6 เดือน`,
            successOutcome: {
              statChanges: { money: -req.examFee, fame: 6, mood: 10 },
              grantRank: nextRank,
              setFlags: [`certified_rank_${nextRank.toLowerCase()}`],
              narrativeText: `คุณแสดงศักยภาพที่แท้จริงในการทดสอบจนกรรมการสมาคมยอมรับเป็นเอกฉันท์! ได้รับการรับรองเลื่อนระดับขึ้นเป็น Rank ${nextRank} อย่างเป็นทางการ!`
            },
            failureOutcome: {
              statChanges: { money: -req.examFee, stress: 8, mood: -5 },
              setFlags: ['rank_trial_cooldown_active'],
              narrativeText: `แม้พลังของคุณจะใกล้เคียงเกณฑ์ แต่เกิดข้อผิดพลาดทางเทคนิคในการทดสอบภาคสนาม คณะกรรมการกำหนดให้คุณรอสอบประเมินใหม่อีกครั้งในอีก 6 เดือนข้างหน้า`
            }
          },
          isAvailable: true,
          calculatedSuccessChance: Math.min(
            98,
            Math.max(60, Math.round(72 + (basePower - req.minPower) * 1.4))
          ),
          riskLevel: basePower >= req.minPower + 10 ? 'CERTAIN' : 'LIKELY'
        },
        {
          choice: {
            id: 'postpone_rank_trial',
            text: 'ชะลอการสอบไว้ก่อนเพื่อฝึกฝนให้มั่นใจกว่านี้',
            difficulty: 0,
            shortTermPreview: 'ไม่เสียค่าธรรมเนียม เลื่อนการสอบไปอีก 6 เดือน',
            longTermPreview: 'ยังคงสถานะ Certified Rank เดิมไว้ก่อน',
            successOutcome: {
              setFlags: ['rank_trial_cooldown_active'],
              narrativeText:
                'คุณตัดสินใจแจ้งสมาคมขอชะลอการประเมินออกไปก่อนเพื่อสั่งสมความชำนาญให้สมบูรณ์พร้อมที่สุด'
            }
          },
          isAvailable: true,
          calculatedSuccessChance: 100,
          riskLevel: 'CERTAIN'
        }
      ]
    };
  }

  public static equipItem(character: PlayerCharacter, itemId: string): void {
    const target = character.equipment.find((e) => e.id === itemId);
    if (!target) return;

    // Consumables & materials do not occupy weapon/armor/accessory equip slots
    if (
      target.slot === 'consumable' ||
      target.slot === 'material' ||
      target.slot === 'special'
    ) {
      target.equipped = !target.equipped;
      return;
    }

    for (const eq of character.equipment) {
      if (eq.slot === target.slot) {
        eq.equipped = eq.id === itemId ? !eq.equipped : false;
      }
    }
  }

  public static grantEquipmentToCharacter(
    character: PlayerCharacter,
    item: Omit<EquipmentItem, 'equipped'>
  ): void {
    const exists = character.equipment.find((e) => e.id === item.id);
    if (exists) return;

    const isStandardSlot =
      item.slot === 'weapon' ||
      item.slot === 'armor' ||
      item.slot === 'accessory';

    if (!isStandardSlot) {
      character.equipment.push({
        ...item,
        equipped: item.slot === 'special'
      });
      return;
    }

    const sameSlotEquipped = character.equipment.find(
      (e) => e.slot === item.slot && e.equipped
    );
    const shouldAutoEquip =
      !sameSlotEquipped || item.powerBonus > sameSlotEquipped.powerBonus;
    if (shouldAutoEquip && sameSlotEquipped) {
      sameSlotEquipped.equipped = false;
    }
    character.equipment.push({
      ...item,
      equipped: shouldAutoEquip
    });
  }
}
