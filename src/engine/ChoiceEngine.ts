import {
  EventChoiceDefinition,
  GameState,
  RiskLevel
} from '../types/game';
import { isRankAtLeast } from '../data/common';
import { getTraitById } from '../data/traits';
import { getCareerById } from '../data/careers';
import { ContextualRealismEngine } from './ContextualRealismEngine';
import { Phase93OrganizationEngine } from './Phase93OrganizationEngine';
import { PERMISSION_LABELS_TH } from '../data/organization/phase93Catalog';

export class ChoiceEngine {
  public static checkChoiceAvailability(
    state: GameState,
    choice: EventChoiceDefinition
  ): { available: boolean; reason?: string } {
    const { character, storyFlags } = state;
    const req = choice.requirements;
    if (!req) return { available: true };

    if (typeof req.minMoney === 'number' && character.stats.money < req.minMoney) {
      return {
        available: false,
        reason: `ต้องการเงิน ${req.minMoney} เหรียญ (มี ${character.stats.money})`
      };
    }

    if (req.minStats) {
      for (const [k, minVal] of Object.entries(req.minStats)) {
        const curVal = character.stats[k as keyof typeof character.stats];
        if (typeof minVal === 'number' && curVal < minVal) {
          return {
            available: false,
            reason: `ต้องการ ${k.toUpperCase()} ${minVal}+ (มี ${Math.floor(curVal)})`
          };
        }
      }
    }

    if (req.requiredFlags) {
      for (const flag of req.requiredFlags) {
        const hasFlag =
          Boolean(storyFlags[flag]) ||
          Boolean(state.storyMemory?.flags?.[flag]) ||
          (flag === 'hunter_awakened' && character.awakened) ||
          (flag === 'isekai_blessing_awakened' && character.awakened);
        if (!hasFlag) {
          return {
            available: false,
            reason:
              flag === 'hunter_awakened'
                ? 'เฉพาะผู้ตื่นพลัง (Awakened Hunter)'
                : `ต้องการเงื่อนไขเนื้อเรื่อง (${flag})`
          };
        }
      }
    }

    if (req.forbiddenFlags) {
      for (const flag of req.forbiddenFlags) {
        if (Boolean(storyFlags[flag]) || Boolean(state.storyMemory?.flags?.[flag])) {
          return {
            available: false,
            reason: `ไม่สามารถเลือกได้เนื่องจากประวัติ (${flag})`
          };
        }
      }
    }

    if (req.requiresAliveNpcId) {
      const npc = state.npcs.find((n) => n.id === req.requiresAliveNpcId && n.alive);
      if (!npc) {
        return {
          available: false,
          reason: 'บุคคลที่เกี่ยวข้องไม่ได้มีชีวิตอยู่แล้ว'
        };
      }
    }

    if (req.requiresAliveNpcRole) {
      const npc = state.npcs.find((n) => n.role === req.requiresAliveNpcRole && n.alive);
      if (!npc) {
        return {
          available: false,
          reason: `ไม่มีบุคคลในบทบาท (${req.requiresAliveNpcRole}) ที่มีชีวิตอยู่`
        };
      }
    }

    if (req.requiredRanks && req.requiredRanks.length > 0) {
      const minRequired = req.requiredRanks[0];
      if (!isRankAtLeast(character.rank, minRequired)) {
        return {
          available: false,
          reason: `ต้องการแรงก์อย่างน้อย Rank ${minRequired}`
        };
      }
    }

    if (req.requiredSkillId) {
      const hasSkill = character.skills.some((s) => s.id === req.requiredSkillId && s.level >= 1);
      if (!hasSkill) {
        return {
          available: false,
          reason: 'ต้องการทักษะเฉพาะทางที่เกี่ยวข้อง'
        };
      }
    }

    if (req.requiredEquipmentId) {
      const hasEquip = character.equipment.some((e) => e.id === req.requiredEquipmentId);
      if (!hasEquip) {
        return {
          available: false,
          reason: 'ต้องการยุทธภัณฑ์เฉพาะทาง'
        };
      }
    }

    if (req.requiresEquippedWeapon) {
      const hasWeapon = character.equipment.some((e) => e.slot === 'weapon' && e.equipped);
      if (!hasWeapon) {
        return {
          available: false,
          reason: 'ต้องสวมใส่อาวุธก่อนเลือกตัวเลือกนี้'
        };
      }
    }

    if (req.requiredCareerIds && req.requiredCareerIds.length > 0) {
      if (!req.requiredCareerIds.includes(character.careerId)) {
        const careerNames = req.requiredCareerIds
          .map((id) => getCareerById(id)?.name || id)
          .join(' / ');
        return {
          available: false,
          reason: `เฉพาะสายอาชีพ: ${careerNames}`
        };
      }
    }

    if (req.requiredTraits && req.requiredTraits.length > 0) {
      const hasTrait = req.requiredTraits.some((t) => character.traits.includes(t));
      if (!hasTrait) {
        const traitNames = req.requiredTraits.map((id) => getTraitById(id)?.name || id).join(', ');
        return {
          available: false,
          reason: `ต้องการอุปนิสัย/พรสวรรค์: ${traitNames}`
        };
      }
    }

    if (req.requiresOrganizationMember) {
      const activeMems = Phase93OrganizationEngine.getPlayerActiveMemberships(state);
      if (activeMems.length === 0) {
        return {
          available: false,
          reason: 'เฉพาะสมาชิกที่สังกัดองค์กรในปัจจุบันเท่านั้น'
        };
      }
    }

    if (req.requiredOrgPermission) {
      if (!Phase93OrganizationEngine.hasAnyPlayerAuthority(state, req.requiredOrgPermission)) {
        const permLabel = PERMISSION_LABELS_TH[req.requiredOrgPermission] || req.requiredOrgPermission;
        return {
          available: false,
          reason: `ต้องมีตำแหน่งที่มีสิทธิ์ "${permLabel}" ในองค์กร`
        };
      }
    }

    return { available: true };
  }

  /**
   * Standard Phase 2 Section 4 + Phase 6.5 Contextual Injury & Limitation Formula:
   * effectivePower =
   *   relevantStat * 0.45 +
   *   skillLevel * 0.30 +
   *   supportBonus +
   *   equipmentBonus +
   *   traitBonus +
   *   envModifier
   *
   * successChance =
   *   clamp(50 + (effectivePower - difficulty) * 1.5 - injuryPenalty, 1, 99)
   */
  public static calculateSuccessProbability(
    state: GameState,
    choice: EventChoiceDefinition,
    isAvailable = true
  ): number {
    if (!isAvailable) {
      return 0;
    }

    if (choice.difficulty <= 0 || !choice.failureOutcome) {
      return 100;
    }

    const { character, npcs, world } = state;
    const primaryVal = choice.primaryStat ? character.stats[choice.primaryStat] : 30;
    const secondaryVal = choice.secondaryStat
      ? character.stats[choice.secondaryStat]
      : primaryVal;

    // Combine primary & secondary into relevantStat
    const relevantStat = primaryVal * 0.7 + secondaryVal * 0.3;

    // Skill level contribution (scaled so levels 1..10 provide meaningful 10..100 skill metric)
    const totalSkillLevels = character.skills.reduce((acc, s) => acc + s.level * 12, 0);
    const skillLevel = Math.min(100, totalSkillLevels);

    // NPC Party / Relationship support bonus
    const partyCount = npcs.filter((n) => n.alive && n.inParty).length;
    const highAffectionAllies = npcs.filter((n) => n.alive && n.affection >= 60).length;
    const supportBonus = Math.min(18, partyCount * 4 + highAffectionAllies * 1.5);

    // Equipment bonus
    let equipmentBonus = 0;
    for (const eq of character.equipment) {
      if (eq.equipped) {
        equipmentBonus += eq.powerBonus * 0.16;
      }
    }

    // Trait & Luck bonus
    let traitBonus = (character.stats.luck - 35) * 0.18;
    for (const tId of character.traits) {
      const tDef = getTraitById(tId);
      if (tDef && choice.primaryStat && tDef.statModifiers?.[choice.primaryStat]) {
        traitBonus += (tDef.statModifiers[choice.primaryStat] || 0) * 0.8;
      }
    }

    // Environment / World condition modifier
    const envModifier = (world.stability - 50) * 0.05;

    const effectivePower =
      relevantStat * 0.45 +
      skillLevel * 0.3 +
      supportBonus +
      equipmentBonus +
      traitBonus +
      envModifier;

    // Scale difficulty slightly so difficulty 40-70 maps naturally against effectivePower
    const normalizedDifficulty = choice.difficulty * 0.58;
    const ctxMod = ContextualRealismEngine.getChoiceContextualModifiers(state, choice);
    if (ctxMod.probabilityPenalty > 0 && state.realismMetrics) {
      state.realismMetrics.injuryPenaltiesApplied += 1;
    }

    const rawChance =
      50 + (effectivePower - normalizedDifficulty) * 1.5 - ctxMod.probabilityPenalty;

    return Math.max(1, Math.min(99, Math.round(rawChance)));
  }

  /**
   * 6 Risk Levels required by Phase 2 Section 4:
   * 1. แน่นอน — 98% - 100%
   * 2. น่าจะสำเร็จ — 75% - 97%
   * 3. เสี่ยง — 40% - 74%
   * 4. เสี่ยงสูง — 15% - 39%
   * 5. แทบเป็นไปไม่ได้ — 1% - 14%
   * 6. เป็นไปไม่ได้เลย — 0% หรือไม่ผ่านเงื่อนไข
   */
  public static getRiskLevelFromProbability(chance: number, isAvailable = true): RiskLevel {
    if (!isAvailable || chance <= 0) return 'IMPOSSIBLE'; // 6. เป็นไปไม่ได้เลย
    if (chance >= 98) return 'CERTAIN';                   // 1. แน่นอน
    if (chance >= 75) return 'LIKELY';                    // 2. น่าจะสำเร็จ
    if (chance >= 40) return 'RISKY';                     // 3. เสี่ยง
    if (chance >= 15) return 'HIGH_RISK';                 // 4. เสี่ยงสูง
    return 'NEAR_IMPOSSIBLE';                             // 5. แทบเป็นไปไม่ได้ (1% - 14%)
  }
}
