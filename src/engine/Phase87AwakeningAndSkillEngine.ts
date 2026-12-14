import {
  AwakeningStageStatus,
  EventChoiceDefinition,
  GameEventDefinition,
  GameState,
  NPCEntity,
  PlayerCharacter,
  PlayerSkill,
  PowerDefinition,
  PowerUsageStatus,
  SkillAcquisitionMethod,
  SkillDefinition,
  SkillStatusCode,
  SkillUICategoryFilter,
} from '../types/game';
import {
  getAwakeningAbilityById,
  getBlessingById,
  getPowerDefinitionById,
  POWER_DEFINITIONS_CATALOG,
} from '../data/rpgCatalog';
import { getSkillById, SKILLS_DATA } from '../data/skills';
import { PHASE87_ALL_180_SKILLS } from '../data/skills/phase87Skills';
import { Phase91EventIntelligenceEngine } from './Phase91EventIntelligenceEngine';

import { CharacterEngine } from './CharacterEngine';

/**
 * PHASE 8.7 & PHASE 10.1.1: AWAKENING FIX, AGE 12 MILESTONE & MASSIVE SKILL EXPANSION ENGINE
 * - Root-cause Awakening State Machine & Unified PowerDefinition synchronization
 * - Age 12 Blessing Ceremony & Talent Discovery + CASE 01-05 Save Migration (Phase 10.1.1)
 * - Hunter Registration vs Awakening separation & strict Hunter Career validation (Section 6)
 * - Skill Mastery (0-100), Skill Status evaluation, Skill Evolution without circular prerequisites
 * - Skill Effect Handlers, Skill-Based Dynamic Event Choices, Priority Skill Training, and NPC Skill Simulation
 */
export class Phase87AwakeningAndSkillEngine {
  /**
   * 1. Returns the unified PowerDefinition for a character (Hunter or Isekai).
   */
  static getCharacterPowerDefinition(char: PlayerCharacter): PowerDefinition | undefined {
    const id =
      char.powerDefinitionId ||
      (char.world === 'hunter' ? char.awakeningAbilityId : char.blessingId) ||
      char.latentPowerDefinitionId ||
      (char.world === 'hunter' ? char.latentAwakeningAbilityId : char.latentBlessingId);
    return getPowerDefinitionById(id);
  }

  /**
   * 2. Returns safe, non-supernatural innate talent description for unawakened characters
   * so supernatural descriptions like "ส่งคลื่นสั่นสะเทือนความถี่สูงลงในอาวุธมีคม..." NEVER leak before awakening!
   */
  static getSafeInnateAptitudeForCreation(
    world: 'hunter' | 'isekai',
    primaryFocusLabel: string
  ): { innateTalentName: string; innateTalentDesc: string } {
    if (world === 'hunter') {
      return {
        innateTalentName: `พรสวรรค์พื้นฐานด้าน${primaryFocusLabel}`,
        innateTalentDesc: `ร่างกายและประสาทสัมผัสมีแนวโน้มพัฒนาด้าน${primaryFocusLabel}ได้ดีเยี่ยม (ยังไม่ทราบประเภทพลังเหนือธรรมชาติจนกว่าจะผ่านการตื่นพลัง)`,
      };
    }
    return {
      innateTalentName: `พรสวรรค์ติดตัวด้าน${primaryFocusLabel}`,
      innateTalentDesc: `จิตวิญญาณและร่างกายมีความถนัดธรรมชาติทางด้าน${primaryFocusLabel} (รอกำหนดพรศักดิ์สิทธิ์ในพิธีอายุ 12 ปี)`,
    };
  }

  /**
   * 3. Atomically transitions a character to AWAKENED status, synchronizes blessingOrPowerName,
   * powerClassification, awakeningStage, powerUsageStatus, promotes latent Blessing/Awakening IDs,
   * discovers Talent Domain & Grade, and grants the PowerDefinition's starter skills!
   */
  static activateAwakening(
    state: GameState,
    sourceReason: string = 'ตื่นพลังสำเร็จ'
  ): {
    awakenedNow: boolean;
    powerDef?: PowerDefinition;
    grantedSkillNames: string[];
  } {
    const char = state.character;
    // Promote latent blessing / awakening IDs if present
    if (char.world === 'isekai') {
      if (!char.blessingId && char.latentBlessingId) {
        char.blessingId = char.latentBlessingId;
      }
      if (!char.powerDefinitionId && (char.latentPowerDefinitionId || char.blessingId)) {
        char.powerDefinitionId = char.latentPowerDefinitionId || char.blessingId;
      }
    } else {
      if (!char.awakeningAbilityId && char.latentAwakeningAbilityId) {
        char.awakeningAbilityId = char.latentAwakeningAbilityId;
      }
      if (!char.powerDefinitionId && (char.latentPowerDefinitionId || char.awakeningAbilityId)) {
        char.powerDefinitionId = char.latentPowerDefinitionId || char.awakeningAbilityId;
      }
    }

    const powerDef = this.getCharacterPowerDefinition(char);

    char.awakened = true;
    char.everAwakened = true;
    char.awakeningStage = 'AWAKENED';
    char.age12MilestoneEvaluated = true;
    char.blessingEvaluated = true;
    if (!state.powerStatusOverride) {
      char.powerUsageStatus = 'ACTIVE';
    } else if (state.powerStatusOverride === 'POWER_SEALED') {
      char.powerUsageStatus = 'SEALED';
    } else if (state.powerStatusOverride === 'POWER_LOST') {
      char.powerUsageStatus = 'LOST';
    } else {
      char.powerUsageStatus = 'DORMANT';
    }

    if (powerDef) {
      char.powerDefinitionId = powerDef.powerId;
      char.blessingOrPowerName = powerDef.powerName;
      if (char.world === 'hunter') {
        char.awakeningAbilityId = char.awakeningAbilityId || powerDef.powerId;
        const awk = getAwakeningAbilityById(powerDef.powerId);
        char.powerClassification = `${powerDef.powerCategory} (${powerDef.powerName})`;
        if (awk) {
          char.awakeningType = awk.type;
          char.powerAffinity = awk.affinity;
          char.innateTalentName = awk.name;
          char.innateTalentDesc = awk.description;
          if (!char.learnedSpellIds) char.learnedSpellIds = [];
          for (const spId of awk.unlockedSpells || []) {
            if (!char.learnedSpellIds.includes(spId)) {
              char.learnedSpellIds.push(spId);
            }
          }
        }
      } else {
        char.blessingId = char.blessingId || powerDef.powerId;
        const bls = getBlessingById(powerDef.powerId);
        char.powerClassification = `ผู้ถือครอง${powerDef.powerName} (ธาตุ${char.elementalAffinity || 'Fire'})`;
        if (bls) {
          char.innateTalentName = bls.name;
          char.innateTalentDesc = bls.description;
          if (!char.learnedSpellIds) char.learnedSpellIds = [];
          for (const spId of bls.unlockedSpells || []) {
            if (!char.learnedSpellIds.includes(spId)) {
              char.learnedSpellIds.push(spId);
            }
          }
          if (char.secondAwakened && bls.evolutionPaths.length > 0) {
            char.blessingOrPowerName = bls.evolutionPaths[0].targetName;
          }
        }
      }
    }

    // Phase 10.1.1: Discover Age 12 Special Talent Domain & Grade if not yet set
    if (!char.talentDomain || !char.talentGrade) {
      const talentRes = CharacterEngine.resolveAge12TalentDiscovery(
        char,
        state.seed || 1,
        Boolean(char.blessingId || char.awakened)
      );
      char.talentDomain = talentRes.talentDomain;
      char.talentGrade = talentRes.talentGrade;
    }

    if (char.world === 'hunter') {
      state.storyFlags['hunter_awakened'] = true;
      state.storyFlags['awakened_hunter'] = true;
      state.storyFlags['age12_awakening_evaluated'] = true;
      delete state.storyFlags['hunter_unawakened'];
      delete state.storyFlags['hunter_non_awakened'];
      if (state.world) {
        state.world.firstGateOpened = true;
        if (!state.world.firstGateWorldMonth) {
          state.world.firstGateWorldMonth = state.tick || 144;
        }
      }
    } else {
      state.storyFlags['isekai_blessing_awakened'] = true;
      state.storyFlags['age12_awakening_evaluated'] = true;
    }

    // Grant starter skills for this PowerDefinition
    const grantedSkillNames: string[] = [];
    if (powerDef && powerDef.starterSkillIds.length > 0) {
      for (const skillId of powerDef.starterSkillIds) {
        const res = this.grantOrAdvanceSkill(state, skillId, 20, 'AWAKENING_STARTER');
        if (res.newlyLearned && res.skillName) {
          grantedSkillNames.push(res.skillName);
        }
      }
    }

    // Ensure minimum mana upon awakening
    if (char.stats.mana < 20) {
      char.stats.mana = Math.min(100, char.stats.mana + 18);
    }

    // Update Phase 10.1.1 BlessingMilestoneRecord
    const charId = char.characterId || state.activeCharacterId || 'player_gen_1';
    char.blessingMilestoneState = {
      characterId: charId,
      worldType: char.world,
      status: 'BLESSING_RESOLVED',
      resolvedAtWorldMonth: char.blessingMilestoneState?.resolvedAtWorldMonth ?? state.tick,
      resolvedAtAgeMonths: char.blessingMilestoneState?.resolvedAtAgeMonths ?? char.ageMonths,
      isekaiOutcome: char.world === 'isekai' ? 'BLESSING_GRANTED' : undefined,
      hunterOutcome: char.world === 'hunter' ? 'AWAKENED' : undefined,
      blessingId: char.blessingId,
      awakeningAbilityId: char.awakeningAbilityId,
      talentDomain: char.talentDomain,
      talentGrade: char.talentGrade,
      starterSkillIds: powerDef?.starterSkillIds ? [...powerDef.starterSkillIds] : [],
    };
    if (!state.blessingMilestonesByCharacterId) {
      state.blessingMilestonesByCharacterId = {};
    }
    state.blessingMilestonesByCharacterId[charId] = { ...char.blessingMilestoneState };

    // Record in powerHistory if available
    if (state.lifePathMemory) {
      const ageYears = Math.floor(char.ageMonths / 12);
      const ageRemMonths = char.ageMonths % 12;
      state.lifePathMemory.powerHistory.unshift({
        id: `pwr_awk_${state.tick}_${char.ageMonths}`,
        tick: state.tick,
        ageYears,
        ageMonths: ageRemMonths,
        title: `ตื่นพลัง: ${char.blessingOrPowerName}`,
        detail: `${sourceReason}${grantedSkillNames.length > 0 ? ` • ได้รับทักษะเริ่มต้น: ${grantedSkillNames.join(', ')}` : ''}`,
        newStatus: 'AWAKENED',
      });
    }

    return {
      awakenedNow: true,
      powerDef,
      grantedSkillNames,
    };
  }

  /**
   * 4. Synchronizes character awakening fields & repairs any discrepancy between
   * storyFlags, career, blessingOrPowerName, innateTalentDesc, and skills.
   * Called after event choices, milestone checks, and save loading (Section 7).
   */
  static syncAndRepairAwakeningConsistency(state: GameState): string[] {
    const repairs: string[] = [];
    const char = state.character;
    if (!char) return repairs;

    const charId = char.characterId || state.activeCharacterId || 'player_gen_1';
    if (!state.blessingMilestonesByCharacterId) {
      state.blessingMilestonesByCharacterId = {};
    }

    // =========================================================================
    // PHASE 10.1.1 SECTION 12 & SECTION 22: CASE 01 — PRE-AGE-12 ENFORCEMENT
    // Before ageMonths >= 144 (12 years), characters MUST NOT have active
    // Divine Blessings, Awakened Powers, Special Talent domains, or supernatural skills!
    // =========================================================================
    if (char.ageMonths < 144) {
      if (char.blessingId) {
        char.latentBlessingId = char.blessingId;
        char.blessingId = undefined;
        repairs.push('ซ่อนพรศักดิ์สิทธิ์ไว้ใน latentBlessingId จนกว่าจะถึงพิธีอายุ 12 ปี (CASE 01)');
      }
      if (char.awakeningAbilityId) {
        char.latentAwakeningAbilityId = char.awakeningAbilityId;
        char.awakeningAbilityId = undefined;
        repairs.push('ซ่อนพลังฮันเตอร์ไว้ใน latentAwakeningAbilityId จนกว่าจะถึงอายุ 12 ปี (CASE 01)');
      }
      if (char.powerDefinitionId) {
        char.latentPowerDefinitionId = char.powerDefinitionId;
        char.powerDefinitionId = undefined;
      }
      if (char.awakened || char.everAwakened) {
        char.awakened = false;
        char.everAwakened = false;
        repairs.push('ปรับสถานะการตื่นพลังก่อนอายุ 12 ปีเป็นยังไม่ตื่นพลัง (CASE 01)');
      }
      char.awakeningStage = 'NOT_ELIGIBLE';
      char.powerUsageStatus = 'DORMANT';
      char.age12MilestoneEvaluated = false;
      char.awakeningEvaluated = false;
      char.blessingEvaluated = false;
      char.talentDomain = undefined;
      char.talentGrade = undefined;
      char.rank = 'NONE';
      char.hunterRegistered = false;
      if (Array.isArray(state.completedUniqueEvents)) {
        state.completedUniqueEvents = state.completedUniqueEvents.filter(
          (id) => id !== 'isekai_milestone_age12' && id !== 'hunter_milestone_age12'
        );
      }
      if (state.storyMemory && Array.isArray(state.storyMemory.eventHistory)) {
        state.storyMemory.eventHistory = state.storyMemory.eventHistory.filter(
          (id) => id !== 'isekai_milestone_age12' && id !== 'hunter_milestone_age12'
        );
      }
      if (Array.isArray(char.learnedSpellIds) && char.learnedSpellIds.length > 0) {
        char.learnedSpellIds = [];
        repairs.push('ล้างคาถา/สกิลเวทมนตร์ที่ได้รับก่อนอายุ 12 ปี (CASE 01)');
      }
      if (Array.isArray(char.skills)) {
        const beforeLen = char.skills.length;
        char.skills = char.skills.filter((s) => {
          const d = getSkillById(s.id);
          return !d?.requiresAwakened;
        });
        if (char.skills.length < beforeLen) {
          repairs.push('ซ่อนสกิลเหนือธรรมชาติก่อนอายุ 12 ปี (CASE 01)');
        }
      }
      if (state.storyFlags) {
        delete state.storyFlags['isekai_blessing_awakened'];
        delete state.storyFlags['hunter_awakened'];
        delete state.storyFlags['awakened_hunter'];
        delete state.storyFlags['age12_awakening_evaluated'];
      }
      char.blessingOrPowerName =
        char.world === 'isekai' ? 'รอพิธีรับพรอายุ 12 ปี' : 'พลเรือนทั่วไป (ยังไม่ตื่นพลัง)';
      char.powerClassification =
        char.world === 'isekai' ? 'รอพิธีรับพรศักดิ์สิทธิ์เมื่ออายุครบ 12 ปี' : 'พลเรือน (ยังไม่ตื่นพลัง)';
      const safeAptitude = this.getSafeInnateAptitudeForCreation(
        char.world,
        char.talentFocus === 'combat'
          ? 'การต่อสู้และพละกำลัง'
          : char.talentFocus === 'magic_intell'
          ? 'สติปัญญาและการเรียนรู้'
          : char.talentFocus === 'social_wealth'
          ? 'การเจรจาและการค้า'
          : 'ความสมดุลและการเอาตัวรอด'
      );
      char.innateTalentName = safeAptitude.innateTalentName;
      char.innateTalentDesc = safeAptitude.innateTalentDesc;

      char.blessingMilestoneState = {
        characterId: charId,
        worldType: char.world,
        status: 'NOT_ELIGIBLE',
        starterSkillIds: [],
      };
      state.blessingMilestonesByCharacterId[charId] = { ...char.blessingMilestoneState };

      if (!Array.isArray(char.discoveredSkillIds)) char.discoveredSkillIds = [];
      if (!Array.isArray(char.activeSummons)) char.activeSummons = [];
      return repairs;
    }

    // Character is age >= 12 (ageMonths >= 144)
    // Ensure powerDefinitionId is populated if awakened or if blessingId/awakeningAbilityId exists
    if (!char.powerDefinitionId && (char.awakeningAbilityId || char.blessingId)) {
      char.powerDefinitionId = char.world === 'hunter' ? char.awakeningAbilityId : char.blessingId;
    }
    const powerDef = this.getCharacterPowerDefinition(char);

    // Check if storyFlags, learned supernatural skills, or career imply awakening (only valid at ageMonths >= 144)
    const flagAwakened =
      char.world === 'hunter'
        ? Boolean(state.storyFlags?.['hunter_awakened'] || state.storyFlags?.['awakened_hunter'])
        : Boolean(state.storyFlags?.['isekai_blessing_awakened']);

    const explicitlyFailedAwakening = Boolean(
      state.storyFlags?.['hunter_non_awakened'] || state.storyFlags?.['hunter_unawakened']
    );

    const hasLearnedSupernaturalSkill = (char.skills || []).some((s) => {
      const d = getSkillById(s.id);
      return Boolean(d?.requiresAwakened);
    });

    const isHunterCombatCareer =
      char.world === 'hunter' &&
      (char.careerId.startsWith('hunter_licensed') ||
        char.careerId === 'hunter_guild_striker' ||
        char.careerId === 'hunter_raid_commander' ||
        char.careerId === 'hunter_national_special');

    // Section 7 Case A vs Case C (for ageMonths >= 144):
    if (!char.awakened) {
      const hasGenuineAwakeningEvidence =
        flagAwakened ||
        Boolean(char.everAwakened) ||
        hasLearnedSupernaturalSkill ||
        (isHunterCombatCareer && Boolean(powerDef) && !explicitlyFailedAwakening) ||
        (char.world === 'isekai' && Boolean(char.blessingId) && !explicitlyFailedAwakening);

      if (hasGenuineAwakeningEvidence) {
        // Case A / CASE 03: Genuine evidence of awakening exists at age >= 12 -> restore awakened state
        char.awakened = true;
        char.everAwakened = true;
        if (char.world === 'isekai' && !char.blessingId && char.latentBlessingId) {
          char.blessingId = char.latentBlessingId;
        }
        if (char.world === 'hunter' && !char.awakeningAbilityId && char.latentAwakeningAbilityId) {
          char.awakeningAbilityId = char.latentAwakeningAbilityId;
        }
        if (!char.powerDefinitionId) {
          char.powerDefinitionId =
            char.world === 'hunter' ? char.awakeningAbilityId : char.blessingId;
        }
        repairs.push('กู้คืนสถานะ awakened = true จากหลักฐานการตื่นพลัง (Case A)');
      } else if (isHunterCombatCareer) {
        // Case C: Has Hunter combat career but NO awakening evidence or explicitly failed awakening -> suspend invalid Hunter career without fabricating awakening!
        if (!char.careerHistory.includes(char.careerName) && char.careerName) {
          char.careerHistory.push(char.careerName);
        }
        char.careerId = 'hunter_support_porter';
        char.careerName = 'เจ้าหน้าที่สนับสนุนและขนส่งเกต (Porter)';
        char.hunterRegistered = false;
        char.rank = 'NONE';
        state.storyFlags['hunter_career_suspended_unawakened_audit'] = true;
        repairs.push('ระงับสิทธิ์อาชีพฮันเตอร์สายต่อสู้เนื่องจากไม่มีหลักฐานการตื่นพลัง (Case C)');
      }
    }

    // Sync powerStatusOverride and storyFlags with powerUsageStatus
    if (
      state.powerStatusOverride === 'POWER_LOST' ||
      state.storyFlags?.['power_lost']
    ) {
      char.powerUsageStatus = 'LOST';
    } else if (
      state.powerStatusOverride === 'POWER_SEALED' ||
      state.storyFlags?.['power_sealed']
    ) {
      char.powerUsageStatus = 'SEALED';
    } else if (
      state.powerStatusOverride === 'POWER_DORMANT' ||
      state.storyFlags?.['power_dormant']
    ) {
      char.powerUsageStatus = 'DORMANT';
    }

    if (char.awakened) {
      char.everAwakened = true;
      char.awakeningStage = 'AWAKENED';
      char.age12MilestoneEvaluated = true;
      char.blessingEvaluated = true;
      if (!char.powerUsageStatus || char.powerUsageStatus === 'DORMANT') {
        if (
          !state.powerStatusOverride &&
          !state.storyFlags?.['power_dormant'] &&
          !state.storyFlags?.['power_sealed'] &&
          !state.storyFlags?.['power_lost']
        ) {
          char.powerUsageStatus = 'ACTIVE';
        }
      }

      // Section 43 Test G: If an awakened Hunter loses power (LOST), preserve everAwakened & careerHistory, and adjust active frontline Hunter combat career
      if (char.powerUsageStatus === 'LOST' && isHunterCombatCareer) {
        if (!char.careerHistory.includes(char.careerName) && char.careerName) {
          char.careerHistory.push(char.careerName);
        }
        char.careerId = 'hunter_support_analyst';
        char.careerName = 'เจ้าหน้าที่วิเคราะห์ข้อมูลเกต (อดีตฮันเตอร์ผู้ตื่นพลัง)';
        repairs.push('ปรับตำแหน่งจากฮันเตอร์แนวหน้าเป็นที่ปรึกษาวิเคราะห์ข้อมูลเกตหลังสูญเสียพลัง โดยรักษาประวัติการตื่นพลังเดิม');
      }

      // Fix Bug: Awakened character still showing "พลเรือนทั่วไป (ยังไม่ตื่นพลัง)" or "รอพิธีรับพรเมื่ออายุ 12 ปี"
      if (
        powerDef &&
        (!char.blessingOrPowerName ||
          char.blessingOrPowerName.includes('ยังไม่ตื่นพลัง') ||
          char.blessingOrPowerName.includes('รอพิธีรับพร'))
      ) {
        char.blessingOrPowerName = powerDef.powerName;
        repairs.push(`อัปเดตชื่อพลังเป็น "${powerDef.powerName}" ให้ตรงกับสถานะตื่นพลัง`);
      }

      if (powerDef && (!char.powerClassification || char.powerClassification.includes('ยังไม่ตื่นพลัง') || char.powerClassification.includes('รอพิธีรับพร'))) {
        char.powerClassification =
          char.world === 'hunter'
            ? `${powerDef.powerCategory} (${powerDef.powerName})`
            : `ผู้ถือครอง${powerDef.powerName} (ธาตุ${char.elementalAffinity || 'Fire'})`;
      }

      // Ensure talentDomain & talentGrade are populated for CASE 03
      if (!char.talentDomain || !char.talentGrade) {
        const talentRes = CharacterEngine.resolveAge12TalentDiscovery(
          char,
          state.seed || 1,
          true
        );
        char.talentDomain = talentRes.talentDomain;
        char.talentGrade = talentRes.talentGrade;
      }

      // Ensure starter skills are granted for awakened characters
      if (powerDef && powerDef.starterSkillIds.length > 0) {
        for (const starterId of powerDef.starterSkillIds) {
          const hasStarter = char.skills.some((s) => s.id === starterId);
          if (!hasStarter) {
            this.grantOrAdvanceSkill(state, starterId, 18, 'AWAKENING_STARTER');
            repairs.push(`มอบทักษะเริ่มต้น "${starterId}" ตามสายพลังที่ตื่นแล้ว`);
          }
        }
      }

      // Hunter registration check
      if (char.world === 'hunter') {
        if (
          isHunterCombatCareer ||
          state.storyFlags?.['registered_hunter'] ||
          (char.ageMonths >= 180 && char.rank !== 'NONE')
        ) {
          char.hunterRegistered = true;
        }
      }

      // Sync blessingMilestoneState (CASE 03)
      if (!char.blessingMilestoneState || char.blessingMilestoneState.status === 'NOT_ELIGIBLE') {
        char.blessingMilestoneState = {
          characterId: charId,
          worldType: char.world,
          status: 'BLESSING_RESOLVED',
          resolvedAtWorldMonth: state.tick,
          resolvedAtAgeMonths: Math.max(144, char.ageMonths),
          isekaiOutcome: char.world === 'isekai' ? 'BLESSING_GRANTED' : undefined,
          hunterOutcome: char.world === 'hunter' ? 'AWAKENED' : undefined,
          blessingId: char.blessingId,
          awakeningAbilityId: char.awakeningAbilityId,
          talentDomain: char.talentDomain,
          talentGrade: char.talentGrade,
          starterSkillIds: powerDef?.starterSkillIds ? [...powerDef.starterSkillIds] : [],
        };
      }
      state.blessingMilestonesByCharacterId[charId] = { ...char.blessingMilestoneState };
    } else {
      // Character is NOT awakened at age >= 12 (ageMonths >= 144)
      const evaluatedAlready = Boolean(
        char.age12MilestoneEvaluated ||
          char.blessingEvaluated ||
          state.storyFlags?.['age12_awakening_evaluated'] ||
          char.blessingMilestoneState?.status === 'BLESSING_RESOLVED'
      );

      if (!evaluatedAlready && char.ageMonths === 144) {
        // CASE 02: Exactly age 12 (144 months) and ceremony not yet resolved -> CEREMONY_PENDING
        char.awakeningStage = 'AWAKENING_PENDING';
        char.blessingMilestoneState = {
          characterId: charId,
          worldType: char.world,
          status:
            state.pendingEvent?.eventId === 'isekai_milestone_age12' ||
            state.pendingEvent?.eventId === 'hunter_milestone_age12'
              ? 'CEREMONY_IN_PROGRESS'
              : 'CEREMONY_PENDING',
          starterSkillIds: [],
        };
        state.blessingMilestonesByCharacterId[charId] = { ...char.blessingMilestoneState };
      } else {
        // CASE 04 / Evaluated unawakened: Ensure talentDomain & talentGrade are discovered even if NO_BLESSING / UNAWAKENED
        char.awakeningStage = 'UNAWAKENED';
        char.age12MilestoneEvaluated = true;
        char.blessingEvaluated = true;
        if (!char.talentDomain || !char.talentGrade) {
          const talentRes = CharacterEngine.resolveAge12TalentDiscovery(
            char,
            state.seed || 1,
            false
          );
          char.talentDomain = talentRes.talentDomain;
          char.talentGrade = talentRes.talentGrade;
        }
        char.blessingMilestoneState = {
          characterId: charId,
          worldType: char.world,
          status: 'BLESSING_RESOLVED',
          resolvedAtWorldMonth: char.blessingMilestoneState?.resolvedAtWorldMonth ?? state.tick,
          resolvedAtAgeMonths: char.blessingMilestoneState?.resolvedAtAgeMonths ?? 144,
          isekaiOutcome: char.world === 'isekai' ? 'NO_BLESSING' : undefined,
          hunterOutcome: char.world === 'hunter' ? 'UNAWAKENED' : undefined,
          talentDomain: char.talentDomain,
          talentGrade: char.talentGrade,
          starterSkillIds: [],
        };
        state.blessingMilestonesByCharacterId[charId] = { ...char.blessingMilestoneState };
      }

      char.powerUsageStatus = char.everAwakened ? (char.powerUsageStatus || 'LOST') : 'DORMANT';

      // CRITICAL BUG FIX: If character is unawakened, NEVER display supernatural power name or description!
      if (char.world === 'hunter') {
        char.blessingOrPowerName = 'พลเรือนทั่วไป (ยังไม่ตื่นพลัง)';
        char.powerClassification = 'พลเรือน (ยังไม่ตื่นพลัง)';
      } else {
        char.blessingOrPowerName =
          char.blessingMilestoneState?.status === 'CEREMONY_PENDING' ||
          char.blessingMilestoneState?.status === 'CEREMONY_IN_PROGRESS'
            ? 'รอพิธีรับพรอายุ 12 ปี'
            : 'ไร้พรเทพ (พัฒนาด้วยทักษะและพรสวรรค์ตนเอง)';
      }

      // Scrub any leaked supernatural description from innateTalentDesc
      if (powerDef && char.innateTalentDesc === powerDef.description) {
        char.innateTalentDesc =
          char.world === 'hunter'
            ? 'สมรรถนะร่างกายและสมาธิอยู่ในเกณฑ์ดี (ยังไม่พบคลื่นพลังเหนือธรรมชาติ)'
            : 'มีความสามารถพื้นฐานตามธรรมชาติของมนุษย์ (ยังไม่ได้รับพรศักดิ์สิทธิ์)';
        repairs.push('ซ่อนคำอธิบายพลังเหนือธรรมชาติก่อนการตื่นพลังจริง');
      }

      // Unawakened character cannot have certified Hunter Rank before awakening
      if (char.world === 'hunter' && !char.everAwakened && char.rank !== 'NONE') {
        char.rank = 'NONE';
        char.hunterRegistered = false;
        repairs.push('รีเซ็ตแรงก์ฮันเตอร์เป็น NONE สำหรับผู้ที่ยังไม่เคยตื่นพลัง');
      }
    }

    // Ensure all existing PlayerSkills have mastery (0-100) and status initialized
    if (!Array.isArray(char.skills)) {
      char.skills = [];
    }
    for (const sk of char.skills) {
      if (typeof sk.mastery !== 'number') {
        sk.mastery = Math.min(100, Math.max(10, sk.level * 18));
      }
      if (!sk.status) {
        sk.status = 'LEARNED';
      }
    }

    if (!Array.isArray(char.discoveredSkillIds)) {
      char.discoveredSkillIds = [];
    }
    if (!Array.isArray(char.activeSummons)) {
      char.activeSummons = [];
    }

    return repairs;
  }

  /**
   * 5. Checks if a character is eligible for a Hunter combat career (Section 6).
   */
  static checkHunterCareerGate(
    state: GameState,
    careerId: string
  ): { allowed: boolean; reason?: string } {
    const char = state.character;
    const isHunterCombatCareer =
      char.world === 'hunter' &&
      (careerId.startsWith('hunter_licensed') ||
        careerId === 'hunter_guild_striker' ||
        careerId === 'hunter_raid_commander' ||
        careerId === 'hunter_national_special');

    if (!isHunterCombatCareer) {
      return { allowed: true };
    }

    if (!state.world.firstGateOpened && char.ageMonths < 144) {
      return {
        allowed: false,
        reason: 'ยังอยู่ในยุคก่อนการเปิดของ First Gate ระบบอาชีพฮันเตอร์ยังไม่เปิดรับลงทะเบียน',
      };
    }

    if (!char.awakened || char.awakeningStage !== 'AWAKENED') {
      return {
        allowed: false,
        reason: 'ต้องเป็นผู้ตื่นพลังแล้วเท่านั้นจึงจะประกอบอาชีพฮันเตอร์สายต่อสู้ได้ (พลเรือนสามารถเลือกสายสนับสนุน/วิจัย/ธุรกิจแทนได้)',
      };
    }

    if (
      char.powerUsageStatus === 'LOST' ||
      char.powerUsageStatus === 'SEALED' ||
      state.powerStatusOverride === 'POWER_LOST' ||
      state.powerStatusOverride === 'POWER_SEALED'
    ) {
      return {
        allowed: false,
        reason: 'พลังของคุณถูกผนึกหรือสูญเสียไป ไม่สามารถปฏิบัติหน้าที่ฮันเตอร์สายต่อสู้แนวหน้าได้',
      };
    }

    return { allowed: true };
  }

  /**
   * 6. Returns the Thai label for a Skill Mastery value (0-100) (Section 27).
   */
  static getMasteryTierLabelThai(mastery: number = 0): string {
    if (mastery >= 95) return 'ระดับสูงสุด (95–100)';
    if (mastery >= 80) return 'ปรมาจารย์ (80–94)';
    if (mastery >= 60) return 'เชี่ยวชาญ (60–79)';
    if (mastery >= 40) return 'ชำนาญ (40–59)';
    if (mastery >= 20) return 'ฝึกหัด (20–39)';
    return 'เริ่มต้น (0–19)';
  }

  /**
   * 7. Evaluates the current SkillStatusCode for any SkillDefinition relative to the player character (Sections 9, 25).
   */
  static evaluateSkillStatusForPlayer(
    state: GameState,
    skillDef: SkillDefinition
  ): { status: SkillStatusCode; reasonThai: string } {
    const char = state.character;
    const learned = char.skills.find((s) => s.id === skillDef.id);

    // Check if world matches
    if (skillDef.world !== 'common' && skillDef.world !== char.world) {
      return { status: 'LOCKED', reasonThai: 'เป็นทักษะเฉพาะของอีกโลกหนึ่ง' };
    }

    if (learned) {
      if (learned.evolvedToSkillId) {
        return { status: 'EVOLVED', reasonThai: 'พัฒนาต่อยอดเป็นทักษะขั้นสูงแล้ว' };
      }
      if (
        skillDef.requiresAwakened &&
        (char.powerUsageStatus === 'SEALED' ||
          char.powerUsageStatus === 'LOST' ||
          state.powerStatusOverride === 'POWER_SEALED' ||
          state.powerStatusOverride === 'POWER_LOST')
      ) {
        return { status: 'SEALED', reasonThai: 'พลังถูกผนึกหรือสูญเสียชั่วคราว' };
      }
      return {
        status: 'LEARNED',
        reasonThai: `เรียนรู้แล้ว (ความชำนาญ ${learned.mastery ?? learned.level * 18}/100)`,
      };
    }

    // Check Awakening requirement
    if (skillDef.requiresAwakened && !char.awakened) {
      return {
        status: 'RESTRICTED',
        reasonThai:
          char.world === 'hunter'
            ? 'ต้องตื่นพลังฮันเตอร์ก่อนจึงจะฝึกทักษะเหนือธรรมชาตินี้ได้'
            : 'ต้องได้รับพรศักดิ์สิทธิ์และเปิดวงจรมานาก่อนจึงจะเรียนเวทนี้ได้',
      };
    }

    // Check Specific Power ID restriction (e.g., Resonance skills require awk_sonic_edge)
    if (skillDef.compatiblePowerIds && skillDef.compatiblePowerIds.length > 0) {
      const playerPowerId = char.powerDefinitionId || char.awakeningAbilityId || char.blessingId || '';
      if (!skillDef.compatiblePowerIds.includes(playerPowerId)) {
        return {
          status: 'RESTRICTED',
          reasonThai: 'จำกัดเฉพาะผู้ตื่นพลังสายคลื่นสั่นสะเทือน (Resonance) เท่านั้น',
        };
      }
    }

    // Check Awakening Type compatibility (Hunter)
    if (
      char.world === 'hunter' &&
      skillDef.compatibleAwakeningTypes &&
      skillDef.compatibleAwakeningTypes.length > 0 &&
      char.awakeningType
    ) {
      if (!skillDef.compatibleAwakeningTypes.includes(char.awakeningType)) {
        return {
          status: 'RESTRICTED',
          reasonThai: `ต้องมีประเภทพลังสาย ${skillDef.compatibleAwakeningTypes.join(' / ')}`,
        };
      }
    }

    // Check Elemental Affinity compatibility (Isekai)
    if (
      char.world === 'isekai' &&
      skillDef.compatibleAffinityIds &&
      skillDef.compatibleAffinityIds.length > 0 &&
      char.elementalAffinity
    ) {
      const blsId = char.powerDefinitionId || char.blessingId;
      const isOmniElemental =
        blsId === 'blessing_elemental' ||
        blsId === 'blessing_learning' ||
        blsId === 'blessing_primordial_genesis';
      if (!isOmniElemental && !skillDef.compatibleAffinityIds.includes(char.elementalAffinity)) {
        return {
          status: 'RESTRICTED',
          reasonThai: `ต้องมีธาตุประจำตัว ${skillDef.compatibleAffinityIds.join(' / ')}`,
        };
      }
    }

    // Check Prerequisite skills
    if (skillDef.prerequisiteSkillIds && skillDef.prerequisiteSkillIds.length > 0) {
      const reqLv = skillDef.minPrerequisiteLevel || 2;
      for (const preId of skillDef.prerequisiteSkillIds) {
        const preLearned = char.skills.find((s) => s.id === preId);
        const preDef = getSkillById(preId);
        if (!preLearned || preLearned.level < reqLv) {
          const isDiscovered = char.discoveredSkillIds?.includes(skillDef.id);
          return {
            status: isDiscovered ? 'DISCOVERED' : 'LOCKED',
            reasonThai: `ต้องมีทักษะ "${preDef?.name || preId}" ระดับ Lv.${reqLv} ก่อน`,
          };
        }
      }
    }

    // If currently targeted by skillTrainingPriorityId
    if (char.skillTrainingPriorityId === skillDef.id) {
      return {
        status: 'LEARNING',
        reasonThai: 'กำลังตั้งเป็นเป้าหมายฝึกฝนประจำเดือน',
      };
    }

    return {
      status: 'AVAILABLE',
      reasonThai: 'พร้อมเรียนรู้และฝึกฝนได้ทันที',
    };
  }

  /**
   * 8. Grants a new skill or advances an existing skill's EXP, Level, and Mastery (0-100),
   * and triggers automatic Skill Evolution or Summon registration when applicable!
   */
  static grantOrAdvanceSkill(
    state: GameState,
    skillId: string,
    masteryDelta: number = 15,
    method: SkillAcquisitionMethod = 'MONTHLY_TRAINING'
  ): {
    newlyLearned: boolean;
    leveledUp: boolean;
    evolvedToSkillName?: string;
    skillName?: string;
    newLevel: number;
    newMastery: number;
  } {
    const char = state.character;
    const def = getSkillById(skillId);
    if (!def) {
      return { newlyLearned: false, leveledUp: false, newLevel: 0, newMastery: 0 };
    }

    // Guard incompatible restricted skills (unless already learned)
    const existing = char.skills.find((s) => s.id === skillId);
    if (!existing) {
      const evalStatus = this.evaluateSkillStatusForPlayer(state, def);
      if (evalStatus.status === 'RESTRICTED') {
        return { newlyLearned: false, leveledUp: false, skillName: def.name, newLevel: 0, newMastery: 0 };
      }
    }

    let newlyLearned = false;
    let leveledUp = false;
    let evolvedToSkillName: string | undefined;

    if (!existing) {
      const initMastery = Math.min(100, Math.max(12, masteryDelta));
      const newSkill: PlayerSkill = {
        id: def.id,
        level: 1,
        exp: initMastery * 2,
        mastery: initMastery,
        status: 'LEARNED',
        acquiredVia: method,
        acquiredAtTick: state.tick,
        timesUsedInEvents: 0,
      };
      char.skills.push(newSkill);
      newlyLearned = true;

      // If this is a Summon skill with a summonTemplate, register active summon!
      this.syncActiveSummonForSkill(char, def, newSkill);

      return {
        newlyLearned: true,
        leveledUp: false,
        skillName: def.name,
        newLevel: 1,
        newMastery: initMastery,
      };
    }

    const oldLevel = existing.level;
    const currentMastery = typeof existing.mastery === 'number' ? existing.mastery : existing.level * 18;
    const updatedMastery = Math.min(100, currentMastery + Math.max(2, masteryDelta));
    existing.mastery = updatedMastery;
    existing.exp += masteryDelta * 3;

    // Calculate level from mastery (1..def.maxLevel)
    const targetLevel = Math.min(
      def.maxLevel,
      Math.max(existing.level, Math.floor((updatedMastery / 100) * def.maxLevel) + 1)
    );
    if (targetLevel > oldLevel) {
      existing.level = targetLevel;
      leveledUp = true;
    }

    this.syncActiveSummonForSkill(char, def, existing);

    // Check Skill Evolution when mastery >= minMasteryToEvolve (Section 28)
    const minEvoMastery = def.minMasteryToEvolve || 65;
    if (
      updatedMastery >= minEvoMastery &&
      def.evolutionSkillIds &&
      def.evolutionSkillIds.length > 0
    ) {
      for (const evoId of def.evolutionSkillIds) {
        if (evoId === def.id) continue; // Prevent self-loop
        const alreadyHasEvo = char.skills.some((s) => s.id === evoId);
        if (!alreadyHasEvo) {
          const evoDef = getSkillById(evoId);
          if (evoDef) {
            const evoEval = this.evaluateSkillStatusForPlayer(state, evoDef);
            if (evoEval.status === 'AVAILABLE' || evoEval.status === 'LEARNING' || evoEval.status === 'DISCOVERED') {
              char.skills.push({
                id: evoDef.id,
                level: 1,
                exp: 20,
                mastery: 20,
                status: 'LEARNED',
                acquiredVia: 'SKILL_EVOLUTION',
                acquiredAtTick: state.tick,
                timesUsedInEvents: 0,
              });
              existing.evolvedToSkillId = evoDef.id;
              evolvedToSkillName = evoDef.name;
              if (evoDef.summonTemplate) {
                this.syncActiveSummonForSkill(char, evoDef, char.skills[char.skills.length - 1]);
              }
              break;
            }
          }
        }
      }
    }

    return {
      newlyLearned,
      leveledUp,
      evolvedToSkillName,
      skillName: def.name,
      newLevel: existing.level,
      newMastery: updatedMastery,
    };
  }

  /**
   * 9. Synchronizes Summon entities for learned Summoner skills (Section 19).
   */
  static syncActiveSummonForSkill(
    char: PlayerCharacter,
    def: SkillDefinition,
    playerSkill: PlayerSkill
  ): void {
    if (!def.summonTemplate) return;
    if (!Array.isArray(char.activeSummons)) {
      char.activeSummons = [];
    }
    const masteryFactor = 1 + ((playerSkill.mastery || 20) / 100) * 0.8;
    const existingSummon = char.activeSummons.find((s) => s.sourceSkillId === def.id);
    if (existingSummon) {
      existingSummon.power = Math.round(def.summonTemplate.basePower * masteryFactor);
      existingSummon.defense = Math.round(def.summonTemplate.baseDefense * masteryFactor);
      existingSummon.status = char.stats.mana >= def.summonTemplate.manaUpkeep ? 'ACTIVE' : 'RESTING';
    } else {
      char.activeSummons.push({
        summonId: `sum_${def.id}`,
        sourceSkillId: def.id,
        name: def.summonTemplate.summonName,
        role: def.summonTemplate.role,
        power: Math.round(def.summonTemplate.basePower * masteryFactor),
        defense: Math.round(def.summonTemplate.baseDefense * masteryFactor),
        manaCostPerMonth: def.summonTemplate.manaUpkeep,
        durationMonthsRemaining: -1,
        status: 'ACTIVE',
      });
    }
  }

  /**
   * 10. Processes Monthly Skill Priority Training & Active Summons during monthly tick (Section 39).
   */
  static processMonthlySkillTrainingAndSummons(
    state: GameState
  ): {
    trainingLog?: string;
    evolvedLog?: string;
  } {
    const char = state.character;
    let trainingLog: string | undefined;
    let evolvedLog: string | undefined;

    // 1. Update active summons based on current mana
    if (Array.isArray(char.activeSummons) && char.activeSummons.length > 0) {
      for (const sum of char.activeSummons) {
        if (char.stats.mana >= sum.manaCostPerMonth && char.powerUsageStatus === 'ACTIVE') {
          sum.status = 'ACTIVE';
        } else {
          sum.status = 'RESTING';
        }
      }
    }

    // 2. Determine target skill to train this month
    const isTrainingFocus =
      state.currentFocus === 'power' ||
      state.currentFocus === 'physical' ||
      state.currentFocus === 'study' ||
      state.currentFocus === 'adventure';

    if (!isTrainingFocus && !char.skillTrainingPriorityId) {
      return {};
    }

    let targetSkillId = char.skillTrainingPriorityId;

    // Validate priority skill
    if (targetSkillId) {
      const def = getSkillById(targetSkillId);
      if (!def) {
        char.skillTrainingPriorityId = null;
        targetSkillId = null;
      } else {
        const evalRes = this.evaluateSkillStatusForPlayer(state, def);
        if (evalRes.status === 'RESTRICTED' || evalRes.status === 'LOCKED' || evalRes.status === 'SEALED') {
          char.skillTrainingPriorityId = null;
          targetSkillId = null;
        }
      }
    }

    // If no priority skill is set, pick either an existing learned skill (<100 mastery) or an available starter/common skill
    if (!targetSkillId) {
      const trainableLearned = char.skills.find((s) => (s.mastery || 0) < 100);
      if (trainableLearned) {
        targetSkillId = trainableLearned.id;
      } else {
        const availablePool = this.getAvailableSkillsForPlayer(state);
        if (availablePool.length > 0) {
          targetSkillId = availablePool[0].id;
        }
      }
    }

    if (targetSkillId) {
      const baseGain =
        state.currentFocus === 'power'
          ? 7
          : state.currentFocus === 'physical' || state.currentFocus === 'adventure'
          ? 5
          : 4;
      // Phase 9.7D: Passive Dynasty Archive mastery acceleration for matching skill manuals/grimoires
      const playerAgeYears = Math.floor((char.ageMonths || 0) / 12);
      let archiveBonus = 0;
      for (const vol of state.dynastyOverview?.familyArchive || []) {
        if (
          vol.sourceSkillId === targetSkillId &&
          playerAgeYears >= vol.minAgeYears &&
          (!vol.requiresAwakened || char.awakened)
        ) {
          archiveBonus = Math.max(archiveBonus, vol.passiveMonthlyMasteryBonus || 0);
        }
      }
      const gain = baseGain + archiveBonus;
      const res = this.grantOrAdvanceSkill(state, targetSkillId, gain, 'MONTHLY_TRAINING');
      if (res.newlyLearned && res.skillName) {
        trainingLog = `เรียนรู้ทักษะใหม่จากการฝึกฝน: "${res.skillName}" (ความชำนาญ ${res.newMastery}/100)`;
      } else if (res.leveledUp && res.skillName) {
        trainingLog = `ทักษะ "${res.skillName}" พัฒนาขึ้นเป็น Lv.${res.newLevel} (ความชำนาญ ${res.newMastery}/100)`;
      }
      if (res.evolvedToSkillName && res.skillName) {
        evolvedLog = `การทะลวงขีดจำกัดทักษะ! "${res.skillName}" วิวัฒนาการต่อยอดเป็น "${res.evolvedToSkillName}"!`;
      }
    }

    return { trainingLog, evolvedLog };
  }

  /**
   * 11. Lists all skills currently AVAILABLE for the player to learn right now.
   */
  static getAvailableSkillsForPlayer(state: GameState): SkillDefinition[] {
    const char = state.character;
    const worldSkills = SKILLS_DATA.filter((s) => s.world === 'common' || s.world === char.world);
    return worldSkills.filter((def) => {
      const st = this.evaluateSkillStatusForPlayer(state, def).status;
      return st === 'AVAILABLE' || st === 'LEARNING';
    });
  }

  /**
   * 12. Calculates total Skill Effect Handler bonuses for Combat, Defense, Healing, Detection, Control, Summon, and Social (Section 29).
   */
  static calculateTotalSkillHandlerBonuses(char: PlayerCharacter): {
    combatPowerBonus: number;
    defenseBonus: number;
    healingBonus: number;
    detectionBonus: number;
    controlBonus: number;
    summonPowerBonus: number;
    socialBonus: number;
    hasResonanceSkill: boolean;
    hasHealingSkill: boolean;
    hasDetectionSkill: boolean;
    hasControlSkill: boolean;
    hasSummonSkill: boolean;
    hasDefenseSkill: boolean;
  } {
    let combatPowerBonus = 0;
    let defenseBonus = 0;
    let healingBonus = 0;
    let detectionBonus = 0;
    let controlBonus = 0;
    let summonPowerBonus = 0;
    let socialBonus = 0;

    let hasResonanceSkill = false;
    let hasHealingSkill = false;
    let hasDetectionSkill = false;
    let hasControlSkill = false;
    let hasSummonSkill = false;
    let hasDefenseSkill = false;

    const powerUnavailable =
      char.powerUsageStatus === 'SEALED' ||
      char.powerUsageStatus === 'LOST' ||
      (!char.awakened && char.world === 'hunter');

    for (const sk of char.skills || []) {
      const def = getSkillById(sk.id);
      if (!def) continue;

      if (def.requiresAwakened && powerUnavailable) {
        continue;
      }

      const masteryMult = 0.75 + ((sk.mastery ?? sk.level * 18) / 100) * 0.75;
      const lv = Math.max(1, sk.level);

      combatPowerBonus += Math.round(
        (def.basePowerBonus + (def.effects?.missionPowerBonusPerLevel || 0) * lv) * masteryMult
      );
      defenseBonus += Math.round(((def.effects?.defenseBonusPerLevel || 0) * lv) * masteryMult);
      healingBonus += Math.round(((def.effects?.healingBonusPerLevel || 0) * lv) * masteryMult);
      detectionBonus += Math.round(((def.effects?.trapDetectionPerLevel || 0) * lv) * masteryMult);
      controlBonus += Math.round(((def.effects?.controlBonusPerLevel || 0) * lv) * masteryMult);
      summonPowerBonus += Math.round(((def.effects?.summonPowerPerLevel || 0) * lv) * masteryMult);
      socialBonus += Math.round(((def.effects?.socialNegotiationPerLevel || 0) * lv) * masteryMult);

      if (def.skillType === 'RESONANCE' || def.handlerType === 'RESONANCE_FREQUENCY') {
        hasResonanceSkill = true;
      }
      if (def.skillType === 'HEALING' || def.handlerType === 'HEALING_RESTORATION') {
        hasHealingSkill = true;
      }
      if (def.skillType === 'DETECTION' || def.handlerType === 'DETECTION_ANALYSIS') {
        hasDetectionSkill = true;
      }
      if (def.skillType === 'CONTROL' || def.handlerType === 'CONTROL_FIELD') {
        hasControlSkill = true;
      }
      if (def.skillType === 'SUMMON' || def.handlerType === 'SUMMON_COMPANION') {
        hasSummonSkill = true;
      }
      if (def.skillType === 'DEFENSE' || def.handlerType === 'DEFENSE_SHIELD') {
        hasDefenseSkill = true;
      }
    }

    // Add active summon power
    if (!powerUnavailable && Array.isArray(char.activeSummons)) {
      for (const sum of char.activeSummons) {
        if (sum.status === 'ACTIVE') {
          summonPowerBonus += sum.power;
          defenseBonus += Math.round(sum.defense * 0.5);
        }
      }
    }

    return {
      combatPowerBonus,
      defenseBonus,
      healingBonus,
      detectionBonus,
      controlBonus,
      summonPowerBonus,
      socialBonus,
      hasResonanceSkill,
      hasHealingSkill,
      hasDetectionSkill,
      hasControlSkill,
      hasSummonSkill,
      hasDefenseSkill,
    };
  }

  /**
   * 13. Builds Skill-Based Dynamic Event Choices via Phase 9.1 EventScenarioContract & Situation-Specific Contextual Actions (Sections 5, 11, 12).
   */
  static buildSkillBasedDynamicChoices(
    state: GameState,
    eventDef: GameEventDefinition
  ): EventChoiceDefinition[] {
    const contract = Phase91EventIntelligenceEngine.resolveEventScenarioContract(eventDef);
    return Phase91EventIntelligenceEngine.buildSituationSpecificContextualActions(
      state,
      eventDef,
      contract
    );
  }

  /**
   * 14. Assigns and simulates realistic NPC Skills and Mastery based on NPC archetype, career, and awakening status (Section 36).
   */
  static ensureAndSimulateNpcSkills(state: GameState, simulateTrainingTick = false): void {
    const world = state.character.world;
    const beforeFirstGate =
      world === 'hunter' && !state.world.firstGateOpened && state.character.ageMonths < 144;

    const isTrainingMonth = simulateTrainingTick && state.tick % 6 === 0;

    const npcs = state.npcs || [];
    const tier3SkillStride =
      simulateTrainingTick && npcs.length > 500
        ? Math.min(24, Math.max(12, Math.ceil(npcs.length / 400)))
        : 1;

    for (let idx = 0; idx < npcs.length; idx++) {
      const npc = npcs[idx];
      if (!npc.alive) continue;

      if (
        tier3SkillStride > 1 &&
        npc.tier === 3 &&
        !npc.knownToPlayer &&
        !npc.isRival &&
        npc.ageMonths >= 144 &&
        !npc.awakened &&
        (state.tick + idx) % tier3SkillStride !== 0
      ) {
        continue;
      }

      // Fast path on non-training ticks for adult NPCs (>= 144 months) whose skills & power status are already synchronized
      if (
        simulateTrainingTick &&
        !isTrainingMonth &&
        !beforeFirstGate &&
        npc.ageMonths >= 144 &&
        Array.isArray(npc.learnedSkillIds) &&
        npc.learnedSkillIds.length > 0 &&
        npc.skillMasteryMap &&
        (world !== 'hunter' || npc.rank === 'NONE' || (npc.awakened && Boolean(npc.powerDefinitionId)))
      ) {
        continue;
      }

      if (!Array.isArray(npc.learnedSkillIds)) {
        npc.learnedSkillIds = [];
      }
      if (!npc.skillMasteryMap) {
        npc.skillMasteryMap = {};
      }

      // Section 6, Section 43 Test H & Phase 10.1.1 CASE 05: Enforce NPC Pre-Age-12 & Hunter Pre-Gate rules
      const isNpcUnderAge12 = npc.ageMonths < 144;
      if (beforeFirstGate || isNpcUnderAge12) {
        npc.rank = 'NONE';
        npc.awakened = false;
        npc.powerStatusCode = 'UNAWAKENED';
        if (isNpcUnderAge12) {
          npc.powerDefinitionId = undefined;
          npc.blessingId = undefined;
          npc.talentDomain = undefined;
          npc.talentGrade = undefined;
          npc.age12MilestoneEvaluated = false;
          // Strip any supernatural skills from NPCs under 144 months (CASE 05)
          if (npc.learnedSkillIds.length > 0) {
            npc.learnedSkillIds = npc.learnedSkillIds.filter((sid) => {
              const def = getSkillById(sid);
              return !def?.requiresAwakened && !sid.startsWith('p87_h_') && !sid.startsWith('p87_i_');
            });
          }
        }
      } else if (world === 'hunter') {
        if (npc.rank !== 'NONE') {
          npc.awakened = true;
          npc.powerStatusCode = 'AWAKENED';
          if (!npc.powerDefinitionId) {
            npc.powerDefinitionId =
              npc.combatRole === 'Healer'
                ? 'awk_cellular_regen'
                : npc.combatRole === 'Tank'
                ? 'awk_aegis_barrier'
                : npc.combatRole === 'Mage'
                ? 'awk_ether_manipulation'
                : npc.combatRole === 'Ranger'
                ? 'awk_spatial_radar'
                : 'awk_titan_physique';
          }
        } else if (npc.powerStatusCode === 'UNAWAKENED' && !npc.awakened) {
          npc.rank = 'NONE';
        }
      }

      // Populate initial NPC skills if empty
      if (npc.learnedSkillIds.length === 0) {
        const isAwakened =
          !beforeFirstGate &&
          !isNpcUnderAge12 &&
          (Boolean(npc.awakened) ||
            npc.powerStatusCode === 'AWAKENED' ||
            npc.powerStatusCode === 'POWER_AVAILABLE' ||
            npc.rank !== 'NONE');

        if (!isAwakened) {
          // Common non-supernatural skills for unawakened NPCs
          const commonIds =
            npc.functionalArchetype === 'MERCHANT' || npc.functionalArchetype === 'EMPLOYER'
              ? ['p87_c_soc_08', 'p87_c_soc_09', 'p87_c_soc_10']
              : npc.functionalArchetype === 'RESEARCHER' || npc.functionalArchetype === 'TEACHER'
              ? ['p87_c_soc_07', 'p87_c_soc_12', 'p87_c_surv_06']
              : ['p87_c_surv_03', 'p87_c_surv_04', 'p87_c_surv_05'];

          for (const cid of commonIds) {
            npc.learnedSkillIds.push(cid);
            npc.skillMasteryMap[cid] = Math.min(90, 25 + Math.floor((npc.stats.int || 25) * 0.6));
          }
        } else if (world === 'hunter') {
          // Awakened Hunter NPCs get role-appropriate Hunter skills
          const roleSkills =
            npc.combatRole === 'Healer' || npc.functionalArchetype === 'HEALER'
              ? ['p87_h_heal_01', 'p87_h_heal_02', 'p87_h_heal_06']
              : npc.combatRole === 'Tank'
              ? ['p87_h_def_01', 'p87_h_def_02', 'p87_h_def_06']
              : npc.combatRole === 'Support'
              ? ['p87_h_sup_01', 'p87_h_sup_04', 'p87_h_ctl_01']
              : npc.combatRole === 'Ranger'
              ? ['p87_h_rng_01', 'p87_h_det_01', 'p87_h_det_05']
              : npc.combatRole === 'Mage'
              ? ['p87_h_elm_01', 'p87_h_elm_06', 'p87_h_ctl_02']
              : ['p87_h_phys_01', 'p87_h_phys_03', 'p87_h_ass_01'];

          for (const sid of roleSkills) {
            npc.learnedSkillIds.push(sid);
            npc.skillMasteryMap[sid] = Math.min(95, 30 + Math.floor((npc.stats.power || 30) * 0.65));
          }
        } else {
          // Isekai NPCs get role-appropriate Isekai magic/combat skills
          const isekaiSkills =
            npc.combatRole === 'Healer' || npc.functionalArchetype === 'HEALER'
              ? ['p87_i_hly_01', 'p87_i_hly_03', 'p87_i_hly_05']
              : npc.combatRole === 'Mage' || npc.functionalArchetype === 'RESEARCHER'
              ? ['p87_i_fire_01', 'p87_i_arc_01', 'p87_i_arc_03']
              : npc.combatRole === 'Tank'
              ? ['p87_i_ert_01', 'p87_i_ert_03', 'skill_isekai_shield_wall']
              : ['p87_i_fire_02', 'p87_i_wnd_02', 'p87_c_surv_01'];

          for (const sid of isekaiSkills) {
            npc.learnedSkillIds.push(sid);
            npc.skillMasteryMap[sid] = Math.min(95, 30 + Math.floor((npc.stats.power || 30) * 0.65));
          }
        }

        // Sync legacy npc.skills display array
        npc.skills = npc.learnedSkillIds.map((id) => {
          const def = getSkillById(id);
          const m = npc.skillMasteryMap?.[id] || 30;
          return {
            id,
            name: def?.name || id,
            level: Math.max(1, Math.min(5, Math.floor(m / 20) + 1)),
          };
        });
      } else if (simulateTrainingTick && state.tick % 6 === 0) {
        // Every 6 months, living NPCs train their skills; if NPC just awakened after First Gate, upgrade their skill pool
        const isNowAwakenedHunter =
          world === 'hunter' &&
          !beforeFirstGate &&
          (npc.awakened || npc.rank !== 'NONE') &&
          npc.learnedSkillIds.every((id) => id.startsWith('p87_c_'));
        if (isNowAwakenedHunter) {
          const starterHunterSkill =
            npc.combatRole === 'Healer'
              ? 'p87_h_heal_01'
              : npc.combatRole === 'Tank'
              ? 'p87_h_def_01'
              : npc.combatRole === 'Ranger'
              ? 'p87_h_det_01'
              : 'p87_h_phys_01';
          if (!npc.learnedSkillIds.includes(starterHunterSkill)) {
            npc.learnedSkillIds.push(starterHunterSkill);
            npc.skillMasteryMap[starterHunterSkill] = 35;
          }
        }
        for (const sid of npc.learnedSkillIds) {
          const cur = npc.skillMasteryMap[sid] || 30;
          if (cur < 100) {
            npc.skillMasteryMap[sid] = Math.min(100, cur + 3);
          }
        }
        npc.skills = npc.learnedSkillIds.map((id) => {
          const def = getSkillById(id);
          const m = npc.skillMasteryMap?.[id] || 30;
          return {
            id,
            name: def?.name || id,
            level: Math.max(1, Math.min(5, Math.floor(m / 20) + 1)),
          };
        });
      }
    }
  }

  /**
   * 15. Helper to filter skills by UI category tab (Section 38).
   */
  static filterSkillsByUICategory(
    skills: SkillDefinition[],
    filter: SkillUICategoryFilter
  ): SkillDefinition[] {
    if (filter === 'ALL') return skills;
    return skills.filter((s) => {
      if (s.uiFilterGroup) {
        return s.uiFilterGroup === filter;
      }
      // Fallback mapping for legacy skills
      if (filter === 'COMMON') return s.world === 'common';
      if (filter === 'COMBAT') return s.category === 'combat' && s.specialization !== 'Tank';
      if (filter === 'DEFENSE') return s.specialization === 'Tank';
      if (filter === 'HEALING') return s.specialization === 'Healer';
      if (filter === 'SUPPORT') return s.specialization === 'Support' || s.specialization === 'Summoner';
      if (filter === 'DETECTION') return s.specialization === 'Ranger' || s.category === 'intellectual';
      if (filter === 'MAGIC') return s.category === 'magic';
      return true;
    });
  }

  /**
   * 16. Audits the entire Phase 8.7 Skill Catalog (+180 new skills) for zero duplicate IDs,
   * valid prerequisites, zero circular dependency loops, and 100% handler coverage (Sections 10, 42, 44, 45).
   */
  static auditSkillCatalogIntegrity(): {
    valid: boolean;
    totalSkillsInGame: number;
    phase87NewSkillsCount: number;
    hunterNewSkillsCount: number;
    isekaiNewSkillsCount: number;
    commonNewSkillsCount: number;
    duplicateIds: string[];
    brokenPrerequisites: string[];
    circularDependencyIds: string[];
    skillsWithoutHandlerCount: number;
    powerDefinitionsCount: number;
  } {
    const seen = new Set<string>();
    const duplicateIds: string[] = [];
    for (const sk of SKILLS_DATA) {
      if (seen.has(sk.id)) {
        duplicateIds.push(sk.id);
      }
      seen.add(sk.id);
    }

    const brokenPrerequisites: string[] = [];
    const circularDependencyIds: string[] = [];
    let skillsWithoutHandlerCount = 0;

    for (const sk of SKILLS_DATA) {
      if (!sk.handlerType) {
        skillsWithoutHandlerCount += 1;
      }
      for (const preId of sk.prerequisiteSkillIds || []) {
        if (!seen.has(preId)) {
          brokenPrerequisites.push(`${sk.id} -> missing ${preId}`);
        }
        if (preId === sk.id) {
          circularDependencyIds.push(sk.id);
        }
        const preDef = getSkillById(preId);
        if (preDef?.prerequisiteSkillIds?.includes(sk.id)) {
          circularDependencyIds.push(`${sk.id} <-> ${preId}`);
        }
      }
    }

    const hunterNew = PHASE87_ALL_180_SKILLS.filter((s) => s.world === 'hunter').length;
    const isekaiNew = PHASE87_ALL_180_SKILLS.filter((s) => s.world === 'isekai').length;
    const commonNew = PHASE87_ALL_180_SKILLS.filter((s) => s.world === 'common').length;

    return {
      valid:
        duplicateIds.length === 0 &&
        brokenPrerequisites.length === 0 &&
        circularDependencyIds.length === 0 &&
        skillsWithoutHandlerCount === 0 &&
        PHASE87_ALL_180_SKILLS.length === 180,
      totalSkillsInGame: SKILLS_DATA.length,
      phase87NewSkillsCount: PHASE87_ALL_180_SKILLS.length,
      hunterNewSkillsCount: hunterNew,
      isekaiNewSkillsCount: isekaiNew,
      commonNewSkillsCount: commonNew,
      duplicateIds,
      brokenPrerequisites,
      circularDependencyIds,
      skillsWithoutHandlerCount,
      powerDefinitionsCount: POWER_DEFINITIONS_CATALOG.length,
    };
  }
}
