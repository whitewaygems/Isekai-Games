import {
  DungeonExpeditionReport,
  EquipmentItem,
  GameState,
  NPCEntity,
  RankTier
} from '../types/game';
import { SeededRNG } from '../utils/rng';
import {
  ISEKAI_DUNGEONS,
  ISEKAI_SHOP_EQUIPMENT,
  IsekaiDungeonDef
} from '../data/isekai';
import { HUNTER_GATES, HUNTER_SHOP_EQUIPMENT } from '../data/hunter';
import { getRankIndex } from '../data/common';
import { getSkillById } from '../data/skills';
import { getAwakeningAbilityById, getBlessingById } from '../data/rpgCatalog';
import { RPGProgressionEngine } from './RPGProgressionEngine';
import { CharacterEngine } from './CharacterEngine';
import { ChoiceEngine } from './ChoiceEngine';

export class CombatResolutionEngine {
  /**
   * Assigns or returns a combat role for an NPC based on their stats/career.
   */
  public static getNpcCombatRole(
    npc: NPCEntity
  ): 'Tank' | 'Healer' | 'Fighter' | 'Mage' | 'Support' | 'Ranger' {
    if (npc.combatRole) return npc.combatRole;
    const cName = npc.careerName || '';
    if (cName.includes('อัศวิน') || cName.includes('ป้องกัน') || npc.stats.vit >= 65) {
      return 'Tank';
    }
    if (cName.includes('แพทย์') || cName.includes('นักบวช') || cName.includes('ฟื้นฟู')) {
      return 'Healer';
    }
    if (cName.includes('เวท') || cName.includes('วิจัย') || npc.stats.int >= 65) {
      return 'Mage';
    }
    if (cName.includes('ประสาน') || cName.includes('เจ้าหน้าที่')) {
      return 'Support';
    }
    return 'Fighter';
  }

  /**
   * Phase 3 Section 11: Party & Team System
   * - Dead NPCs (`!npc.alive`) can NEVER join a mission.
   * - Severely injured NPCs (`npc.injuryStatus === 'Severe Injury'` or `injuryRecoveryMonths > 0`)
   *   cannot participate until recovered.
   * - Calculates Team Synergy from Role composition (Tank + Healer + Fighter, Mage + Support),
   *   Affection/Relationship, and Shared History (`sharedRaidsCount`).
   */
  public static calculatePartyPower(state: GameState): {
    teamPower: number;
    compatibilityBonus: number;
    partyMembers: string[];
    activeNpcs: NPCEntity[];
    unavailableMembers: string[];
    synergyNotes: string[];
    hasTankAndHealer: boolean;
    hasMageAndSupport: boolean;
    allAttackerPenalty: boolean;
  } {
    const unavailableMembers: string[] = [];
    const activeNpcs: NPCEntity[] = [];

    for (const npc of state.npcs) {
      if (!npc.inParty) continue;
      if (!npc.alive) {
        // Dead NPCs are automatically removed from active party
        npc.inParty = false;
        unavailableMembers.push(`${npc.name} (เสียชีวิต)`);
        continue;
      }
      if (
        npc.injuryStatus === 'Severe Injury' ||
        (npc.injuryRecoveryMonths && npc.injuryRecoveryMonths > 0)
      ) {
        unavailableMembers.push(
          `${npc.name} (พักฟื้นจากอาการบาดเจ็บ ${npc.injuryRecoveryMonths || 1} เดือน)`
        );
        continue;
      }
      activeNpcs.push(npc);
    }

    if (activeNpcs.length === 0) {
      return {
        teamPower: 0,
        compatibilityBonus: 1.0,
        partyMembers: [],
        activeNpcs: [],
        unavailableMembers,
        synergyNotes: [],
        hasTankAndHealer: false,
        hasMageAndSupport: false,
        allAttackerPenalty: false
      };
    }

    let rawTeamPower = 0;
    let avgAffection = 0;
    let totalSharedRaids = 0;
    const roles = new Set<string>();

    // Include player role in role composition
    const playerSpec =
      state.character.world === 'hunter'
        ? state.character.hunterSpecialization || 'Fighter'
        : state.character.isekaiClass || 'Adventurer';
    if (playerSpec === 'Tank' || playerSpec === 'Knight') roles.add('Tank');
    else if (playerSpec === 'Healer') roles.add('Healer');
    else if (playerSpec === 'Mage') roles.add('Mage');
    else if (playerSpec === 'Support') roles.add('Support');
    else roles.add('Fighter');

    for (const npc of activeNpcs) {
      // Scale NPC power to match Phase 3 Base Power scale
      rawTeamPower += Math.min(28, npc.stats.power * 0.22);
      avgAffection += npc.affection;
      totalSharedRaids += npc.sharedRaidsCount || 0;
      roles.add(this.getNpcCombatRole(npc));
    }
    avgAffection /= activeNpcs.length;

    const synergyNotes: string[] = [];
    let synergyMult = 1 + avgAffection / 450 + Math.min(0.12, totalSharedRaids * 0.015);

    const hasTankAndHealer =
      roles.has('Tank') && roles.has('Healer') && roles.has('Fighter');
    const hasMageAndSupport = roles.has('Mage') && roles.has('Support');
    const allAttackerPenalty =
      activeNpcs.length >= 2 && !roles.has('Tank') && !roles.has('Healer');

    if (hasTankAndHealer) {
      synergyMult += 0.12;
      synergyNotes.push('สมดุลทีม Tank + Healer + Fighter (+12% Survival & Synergy)');
    }
    if (hasMageAndSupport) {
      synergyMult += 0.08;
      synergyNotes.push('ประสานเวท Mage + Support (+8% Magic Efficiency)');
    }
    if (allAttackerPenalty) {
      synergyMult -= 0.06;
      synergyNotes.push('ทีมมีแต่สายโจมตี ขาดแนวป้องกันและผู้รักษา (-6% Defense)');
    }

    const compatibilityBonus = Number(
      Math.max(0.85, Math.min(1.35, synergyMult)).toFixed(2)
    );

    return {
      teamPower: Math.round(rawTeamPower * compatibilityBonus),
      compatibilityBonus,
      partyMembers: activeNpcs.map(
        (n) => `${n.name} (${this.getNpcCombatRole(n)})`
      ),
      activeNpcs,
      unavailableMembers,
      synergyNotes,
      hasTankAndHealer,
      hasMageAndSupport,
      allAttackerPenalty
    };
  }

  /**
   * Phase 3 Section 9: Gate & Dungeon Entry Rules
   * - Hunter Rank F or non-awakened civilian cannot enter Rank S Gate in normal situations.
   * - Normal entry allows up to current Certified Rank + 1 tier (or forced event / Dungeon Break override).
   */
  public static checkGateEntryEligibility(
    state: GameState,
    dungeon: IsekaiDungeonDef,
    isForcedEmergency = false
  ): {
    allowed: boolean;
    requiresHighRiskConfirmation: boolean;
    reason?: string;
  } {
    const { character } = state;
    if (!character.alive) {
      return {
        allowed: false,
        requiresHighRiskConfirmation: false,
        reason: 'ตัวละครเสียชีวิตแล้ว'
      };
    }

    if (isForcedEmergency || dungeon.type === 'Dungeon Break') {
      // Forced emergency or Dungeon Break allows entry with high-risk warning
      const playerRankIdx = getRankIndex(character.rank);
      const gateRankIdx = getRankIndex(dungeon.rank);
      if (character.world === 'hunter' && !character.awakened) {
        return {
          allowed: false,
          requiresHighRiskConfirmation: false,
          reason: 'พลเรือนที่ยังไม่ตื่นพลัง (Non-Awakened) ไม่ได้รับอนุญาตให้เข้าเกต'
        };
      }
      if (gateRankIdx - playerRankIdx >= 3) {
        return {
          allowed: false,
          requiresHighRiskConfirmation: false,
          reason: `ระดับใบอนุญาตของคุณ (${
            character.rank === 'NONE' ? 'ไร้แรงก์' : `Rank ${character.rank}`
          }) ต่ำกว่าระดับวิกฤตของ ${dungeon.name} (Rank ${
            dungeon.rank
          }) เกินกว่าที่สมาคมจะอนุมัติ`
        };
      }
      return {
        allowed: true,
        requiresHighRiskConfirmation: gateRankIdx > playerRankIdx
      };
    }

    if (character.world === 'hunter' && !character.awakened) {
      return {
        allowed: false,
        requiresHighRiskConfirmation: false,
        reason:
          'เฉพาะผู้ตื่นพลัง (Awakened Hunter) ที่ขึ้นทะเบียนกับสมาคมจึงจะเข้าเกตได้'
      };
    }

    const playerRankIdx = getRankIndex(character.rank);
    const gateRankIdx = getRankIndex(dungeon.rank);

    // Unranked (NONE) can only enter Rank F or Rank E trial dungeons
    if (character.rank === 'NONE' && gateRankIdx > getRankIndex('E')) {
      return {
        allowed: false,
        requiresHighRiskConfirmation: false,
        reason: `ต้องขึ้นทะเบียนและสอบรับรองแรงก์กับสมาคมก่อนเข้าดันเจี้ยนระดับ Rank ${dungeon.rank}`
      };
    }

    // Strict Gate Entry Rule: Cannot enter a Gate more than 1 rank above Certified Rank in normal situations
    if (gateRankIdx > playerRankIdx + 1) {
      return {
        allowed: false,
        requiresHighRiskConfirmation: false,
        reason: `สมาคมไม่อนุญาตให้ ${
          character.rank === 'NONE' ? 'ผู้ไร้แรงก์' : `Rank ${character.rank}`
        } เข้าสู่ "${dungeon.name}" (Rank ${
          dungeon.rank
        }) ต้องเลื่อนระดับ Certified Rank ให้ถึงเกณฑ์ก่อน`
      };
    }

    return {
      allowed: true,
      requiresHighRiskConfirmation: gateRankIdx > playerRankIdx
    };
  }

  /**
   * Calculates Skill Synergy, Defense, Healing, and Trap Detection bonuses from character skills,
   * Blessing/Awakening abilities, and equipment.
   */
  public static calculateCombatModifiers(state: GameState): {
    skillSynergyPower: number;
    defenseBonus: number;
    healingBonus: number;
    trapDetectionBonus: number;
  } {
    const { character } = state;
    let skillSynergyPower = 0;
    let defenseBonus = 0;
    let healingBonus = 0;
    let trapDetectionBonus = 0;

    for (const sk of character.skills) {
      const def = getSkillById(sk.id);
      if (!def?.effects) continue;
      if (def.effects.missionPowerBonusPerLevel) {
        skillSynergyPower += sk.level * def.effects.missionPowerBonusPerLevel * 0.4;
      }
      if (def.effects.defenseBonusPerLevel) {
        defenseBonus += sk.level * def.effects.defenseBonusPerLevel;
      }
      if (def.effects.healingBonusPerLevel) {
        healingBonus += sk.level * def.effects.healingBonusPerLevel;
      }
      if (def.effects.trapDetectionPerLevel) {
        trapDetectionBonus += sk.level * def.effects.trapDetectionPerLevel;
      }
    }

    // Blessing or Awakening effects
    if (character.awakened) {
      if (character.world === 'isekai' && character.blessingId) {
        const b = getBlessingById(character.blessingId);
        if (b) {
          healingBonus += (b.passiveEffects.healingEfficiencyPct || 0) * 0.4;
          defenseBonus += (b.passiveEffects.injuryReductionPct || 0) * 0.4;
          trapDetectionBonus += (b.passiveEffects.trapDetectionBonus || 0) * 0.4;
        }
      } else if (character.world === 'hunter' && character.awakeningAbilityId) {
        const a = getAwakeningAbilityById(character.awakeningAbilityId);
        if (a) {
          healingBonus += (a.effects.healingEfficiencyPct || 0) * 0.4;
          defenseBonus +=
            (a.effects.defenseBonus || 0) +
            (a.effects.injuryReductionPct || 0) * 0.35;
          trapDetectionBonus += (a.effects.trapDetectionBonus || 0) * 0.4;
        }
      }
    }

    // Equipment utility effects (capped)
    for (const eq of character.equipment) {
      if (!eq.equipped) continue;
      defenseBonus += eq.defenseBonus || 0;
      healingBonus += eq.healingBonus || 0;
      trapDetectionBonus += eq.riskReductionBonus || 0;
    }

    return {
      skillSynergyPower: Math.min(18, Math.round(skillSynergyPower)),
      defenseBonus: Math.min(45, Math.round(defenseBonus)),
      healingBonus: Math.min(45, Math.round(healingBonus)),
      trapDetectionBonus: Math.min(45, Math.round(trapDetectionBonus))
    };
  }

  /**
   * Phase 3 Section 12: Weighted Drop Table Loot System
   * - Low-rank dungeons cannot drop top-tier Legendary items.
   * - Legendary drops are genuinely rare.
   */
  public static rollMissionLoot(
    state: GameState,
    dungeon: IsekaiDungeonDef,
    rng: SeededRNG
  ): Omit<EquipmentItem, 'equipped'> | undefined {
    const catalog =
      state.character.world === 'isekai'
        ? ISEKAI_SHOP_EQUIPMENT
        : HUNTER_SHOP_EQUIPMENT;

    const dropChance =
      dungeon.rank === 'S'
        ? 0.55
        : dungeon.rank === 'A'
        ? 0.45
        : dungeon.rank === 'B'
        ? 0.38
        : 0.28;

    if (!rng.chance(dropChance)) return undefined;

    if (dungeon.rewardTable && dungeon.rewardTable.length > 0) {
      const picked = rng.weightedPick(
        dungeon.rewardTable.map((r) => ({ item: r.itemId, weight: r.weight }))
      );
      const found = catalog.find((it) => it.id === picked);
      if (found) {
        // Prevent Legendary drop in gates below Rank A
        if (
          found.rarity === 'Legendary' &&
          getRankIndex(dungeon.rank) < getRankIndex('A')
        ) {
          return undefined;
        }
        if (found.rarity === 'Legendary' && !rng.chance(0.25)) {
          return undefined;
        }
        return found;
      }
    }

    const rankEligible = catalog.filter(
      (it) => getRankIndex(it.rank) <= getRankIndex(dungeon.rank)
    );
    if (rankEligible.length === 0) return undefined;
    return rng.pick(rankEligible);
  }

  /**
   * Phase 3 Section 10: Text-Based Combat Resolution
   * Computes Mission Power = Base Power + Equipment Bonus + Team Contribution + Skill Synergy + Context Bonus
   * and feeds Power & Gate Difficulty into the Phase 2 Risk Engine architecture.
   * Produces 6 outcomes:
   * 1. Complete Success ('SUCCESS')
   * 2. Success with Injury ('SUCCESS_INJURED')
   * 3. Partial Success ('PARTIAL_SUCCESS')
   * 4. Failed but Escaped ('FAILED_ESCAPED')
   * 5. Severe Injury ('SEVERE_INJURY')
   * 6. Death ('DEATH')
   */
  public static resolveDungeonExpedition(
    state: GameState,
    dungeon: IsekaiDungeonDef,
    rng: SeededRNG
  ): DungeonExpeditionReport {
    const { character } = state;
    CharacterEngine.ensurePhase3CharacterFields(character);
    const ageYears = Math.floor(character.ageMonths / 12);

    const basePower = RPGProgressionEngine.calculateBaseCombatPower(character);
    const equipBonus = RPGProgressionEngine.calculateEquipmentPowerBonus(character);
    const playerPower = basePower + equipBonus;

    const partyInfo = this.calculatePartyPower(state);
    const combatMods = this.calculateCombatModifiers(state);

    // Context Bonus from trap detection & world stability
    const contextBonus = Math.round(
      combatMods.trapDetectionBonus * 0.2 + (character.stats.luck - 40) * 0.08
    );

    const totalMissionPower = Math.max(
      5,
      Math.round(
        basePower +
          equipBonus +
          partyInfo.teamPower +
          combatMods.skillSynergyPower +
          contextBonus
      )
    );

    const gateDifficulty =
      dungeon.difficulty ||
      (dungeon.rank === 'S'
        ? 125
        : dungeon.rank === 'A'
        ? 100
        : dungeon.rank === 'B'
        ? 80
        : dungeon.rank === 'C'
        ? 60
        : dungeon.rank === 'D'
        ? 45
        : 30);

    // Use Phase 2 ChoiceEngine risk probability alignment:
    // clamp(50 + (totalMissionPower - gateDifficulty) * 1.4, 1, 99)
    const playerRankIdx = getRankIndex(character.rank);
    const dungeonRankIdx = getRankIndex(dungeon.rank);
    const rankGap = dungeonRankIdx - playerRankIdx;

    let effectiveDiff = gateDifficulty;
    if (rankGap >= 3 && totalMissionPower < gateDifficulty) {
      effectiveDiff += rankGap * 14;
    }

    const successProbability = Math.max(
      1,
      Math.min(
        99,
        Math.round(50 + (totalMissionPower - effectiveDiff) * 1.35)
      )
    );
    const riskLevel = ChoiceEngine.getRiskLevelFromProbability(
      successProbability,
      true
    );

    const roll100 = rng.nextInt(1, 100);
    const margin = successProbability - roll100;

    const narrativeLog: string[] = [];
    narrativeLog.push(
      `[${dungeon.type || 'Normal Gate'}] ${character.name} (Base ${basePower} + Equip ${equipBonus}) ${
        partyInfo.partyMembers.length > 0
          ? `ร่วมกับทีม [${partyInfo.partyMembers.join(', ')}] (Team +${
              partyInfo.teamPower
            }, Synergy x${partyInfo.compatibilityBonus})`
          : 'ลุยเดี่ยว'
      } เข้าสู่ "${dungeon.name}" (Rank ${
        dungeon.rank
      } · Difficulty ${gateDifficulty} · โอกาสสำเร็จ ${successProbability}% [${riskLevel}])`
    );

    if (partyInfo.synergyNotes.length > 0) {
      narrativeLog.push(`ผลประสานทีม: ${partyInfo.synergyNotes.join(' · ')}`);
    }

    let status: DungeonExpeditionReport['status'] = 'SUCCESS';
    let moneyEarned = 0;
    let fameEarned = 0;
    let meritEarned = 0;
    let itemDropped: string | undefined;
    let injurySustained: string | undefined;

    // Increment combat experience & shared party history
    character.combatExperience = (character.combatExperience || 0) + 1;
    for (const npc of partyInfo.activeNpcs) {
      npc.sharedRaidsCount = (npc.sharedRaidsCount || 0) + 1;
      npc.affection = Math.min(100, npc.affection + 2);
      npc.trust = Math.min(100, npc.trust + 2);
    }

    // Mitigation from Defense, Healing, and Tank+Healer synergy
    const damageMitigationPct = Math.min(
      55,
      combatMods.defenseBonus * 0.6 +
        combatMods.healingBonus * 0.4 +
        (partyInfo.hasTankAndHealer ? 15 : 0) -
        (partyInfo.allAttackerPenalty ? 10 : 0)
    );

    if (margin >= 15) {
      // 1. COMPLETE SUCCESS
      status = 'SUCCESS';
      moneyEarned = Math.round(dungeon.baseRewardMoney * rng.nextFloat(1.0, 1.25));
      fameEarned = dungeon.baseRewardFame;
      meritEarned = dungeon.baseMerit;

      character.stats.money += moneyEarned;
      character.stats.fame += fameEarned;
      character.rankMerit += meritEarned;
      character.guildReputation = (character.guildReputation || 0) + meritEarned;
      character.stats.mood += 8;

      const loot = this.rollMissionLoot(state, dungeon, rng);
      if (loot) {
        itemDropped = loot.name;
        RPGProgressionEngine.grantEquipmentToCharacter(character, loot);
      }

      narrativeLog.push(
        `[Complete Success] การสำรวจสมบูรณ์แบบ! คุณและทีมทะลวงแนวป้องกันและโค่นบอส "${dungeon.bossName}" ลงได้อย่างเด็ดขาด!`
      );
      narrativeLog.push(
        `รางวัล: +${moneyEarned} 🪙 · ชื่อเสียง +${fameEarned} · ผลงานสมาคม +${meritEarned}${
          itemDropped ? ` · ดรอปไอเท็ม: "${itemDropped}"` : ''
        }`
      );
    } else if (margin >= 0) {
      // 2. SUCCESS WITH INJURY
      status = 'SUCCESS_INJURED';
      moneyEarned = Math.round(dungeon.baseRewardMoney * rng.nextFloat(0.8, 1.0));
      fameEarned = Math.max(1, Math.round(dungeon.baseRewardFame * 0.85));
      meritEarned = Math.max(5, Math.round(dungeon.baseMerit * 0.85));

      const rawHpLoss = rng.nextInt(14, 26);
      const hpLoss = Math.max(
        5,
        Math.round(rawHpLoss * (1 - damageMitigationPct / 100))
      );

      character.stats.hp -= hpLoss;
      character.stats.money += moneyEarned;
      character.stats.fame += fameEarned;
      character.rankMerit += meritEarned;
      character.guildReputation = (character.guildReputation || 0) + meritEarned;
      character.stats.stress += 6;

      const inj = CharacterEngine.inflictInjury(
        character,
        'Minor Injury',
        `บาดแผลจากการปะทะ ${dungeon.bossName}`,
        dungeon.name
      );
      injurySustained = `${inj.name} (${inj.severity})`;

      const loot = this.rollMissionLoot(state, dungeon, rng);
      if (loot && rng.chance(0.65)) {
        itemDropped = loot.name;
        RPGProgressionEngine.grantEquipmentToCharacter(character, loot);
      }

      narrativeLog.push(
        `[Success with Injury] การปะทะกับ "${dungeon.bossName}" ดุเดือด คุณได้รับบาดเจ็บเล็กน้อย (HP -${hpLoss}) แต่สามารถสังหารบอสและเคลียร์ภารกิจได้สำเร็จ!`
      );
    } else if (margin >= -15) {
      // 3. PARTIAL SUCCESS
      status = 'PARTIAL_SUCCESS';
      moneyEarned = Math.round(dungeon.baseRewardMoney * 0.45);
      fameEarned = Math.max(1, Math.round(dungeon.baseRewardFame * 0.35));
      meritEarned = Math.max(3, Math.round(dungeon.baseMerit * 0.4));

      const rawHpLoss = rng.nextInt(18, 30);
      const hpLoss = Math.max(
        8,
        Math.round(rawHpLoss * (1 - damageMitigationPct / 100))
      );

      character.stats.hp -= hpLoss;
      character.stats.money += moneyEarned;
      character.stats.fame += fameEarned;
      character.rankMerit += meritEarned;
      character.stats.stress += 10;

      const inj = CharacterEngine.inflictInjury(
        character,
        'Minor Injury',
        'กล้ามเนื้อฉีกขาดจากการถอนกำลัง',
        dungeon.name
      );
      injurySustained = `${inj.name} (${inj.severity})`;

      narrativeLog.push(
        `[Partial Success] คุณเก็บกู้หินเวทและกวาดล้างมอนสเตอร์รอบนอกได้บางส่วน แต่ห้องบอส "${dungeon.bossName}" แข็งแกร่งเกินไป จึงถอนกำลังพร้อมทรัพยากรครึ่งหนึ่ง (HP -${hpLoss})`
      );
    } else if (margin >= -35) {
      // 4. FAILED BUT ESCAPED
      status = 'FAILED_ESCAPED';
      const rawHpLoss = rng.nextInt(25, 42);
      const hpLoss = Math.max(
        12,
        Math.round(rawHpLoss * (1 - damageMitigationPct / 100))
      );

      character.stats.hp -= hpLoss;
      character.stats.stress += 14;
      character.stats.mood -= 10;

      const inj = CharacterEngine.inflictInjury(
        character,
        'Moderate Injury',
        `บาดเจ็บปานกลางจาก ${dungeon.name}`,
        dungeon.name
      );
      injurySustained = `${inj.name} (${inj.severity})`;

      narrativeLog.push(
        `[Failed but Escaped] พลังของ "${dungeon.bossName}" เหนือกว่าที่คาดไว้มาก! คุณตัดสินใจจุดพลุสัญญาณฉุกเฉินและตีฝ่าวงล้อมหนีรอดออกมาได้ (HP -${hpLoss})`
      );
    } else if (
      margin >= -58 ||
      character.stats.luck >= 78 ||
      partyInfo.hasTankAndHealer
    ) {
      // 5. SEVERE INJURY
      status = 'SEVERE_INJURY';
      const rawHpLoss = rng.nextInt(45, 68);
      const hpLoss = Math.max(
        22,
        Math.round(rawHpLoss * (1 - damageMitigationPct / 120))
      );

      character.stats.hp = Math.max(5, character.stats.hp - hpLoss);
      character.stats.stress += 24;
      character.stats.mood -= 20;
      character.failures.push(
        `บาดเจ็บสาหัสใน ${dungeon.name} ตอนอายุ ${ageYears} ปี`
      );
      state.storyFlags['first_severe_injury_survived'] = true;
      state.storyFlags['survived_gate_catastrophe'] = true;

      const isPermanent = rng.chance(0.35);
      const sev = isPermanent ? 'Permanent Injury' : 'Severe Injury';
      const injuryName = isPermanent
        ? character.world === 'isekai'
          ? 'รอยแผลคำสาปเรื้อรังจากเขาวงกต'
          : 'เส้นวงจรอีเธอร์เสียหายถาวรจากการปะทะบอส'
        : `บาดเจ็บสาหัสต้องพักฟื้นจาก ${dungeon.name}`;

      const inj = CharacterEngine.inflictInjury(
        character,
        sev,
        injuryName,
        dungeon.name
      );
      injurySustained = `${inj.name} (${inj.severity})`;

      // Party member might also get injured
      if (partyInfo.activeNpcs.length > 0 && rng.chance(0.5)) {
        const hitNpc = rng.pick(partyInfo.activeNpcs);
        hitNpc.injuryStatus = 'Severe Injury';
        hitNpc.injuryRecoveryMonths = 4;
        narrativeLog.push(
          `สมาชิกทีม "${hitNpc.name}" ได้รับบาดเจ็บหนักขณะเข้าคุ้มกันคุณและต้องพักรักษาตัว 4 เดือน`
        );
      }

      narrativeLog.push(
        `[Severe Injury] ความต่างชั้นของพลังรุนแรงเกินไป! "${dungeon.bossName}" โจมตีคุณจนบาดเจ็บสาหัส (HP -${hpLoss} · ${injurySustained}) โชคดีที่ทีมกู้ภัยดึงตัวคุณพ้นปากเกตได้ทันเวลา!`
      );
    } else {
      // 6. DEATH
      status = 'DEATH';
      character.stats.hp = 0;
      character.alive = false;
      character.deathCause = `เสียชีวิตในการต่อสู้กับ "${dungeon.bossName}" ภายใน ${dungeon.name}`;
      character.deathTick = state.tick;
      state.status = 'DEAD';
      state.playbackMode = 'ENDED';
      state.wasAutoRunning = false;

      narrativeLog.push(
        `[Death] โศกนาฏกรรมในมิติมืด! พลังทำลายล้างของ "${dungeon.bossName}" ปิดกั้นทางหนีทั้งหมด ${character.name} จบชีวิตลงภายใน ${dungeon.name}`
      );
    }

    // Grant skill experience after surviving a mission
    if (character.alive) {
      const primarySkill =
        character.skills[0]?.id ||
        (character.world === 'isekai' ? 'skill_swordsmanship' : 'skill_cqc_combat');
      RPGProgressionEngine.grantSkillExperience(character, primarySkill, 28);
    }

    // Track special flags for Rank S/SS/SSS promotion qualifications
    if (status === 'SUCCESS' || status === 'SUCCESS_INJURED') {
      if (! state.storyFlags['first_dungeon_cleared']) {
        state.storyFlags['first_dungeon_cleared'] = true;
      }
      if (dungeon.rank === 'A') {
        state.storyFlags['cleared_rank_a_dungeon'] = true;
      } else if (dungeon.rank === 'S') {
        state.storyFlags['cleared_rank_a_dungeon'] = true;
        state.storyFlags['cleared_rank_s_dungeon'] = true;
        if (!character.achievements.includes(`พิชิต ${dungeon.name} (Rank S)`)) {
          character.achievements.push(`พิชิต ${dungeon.name} (Rank S)`);
        }
      }
    }

    const potCap = CharacterEngine.getEffectivePotentialCap(character);
    CharacterEngine.clampStats(
      character.stats,
      ageYears,
      character.awakened,
      potCap
    );

    const report: DungeonExpeditionReport = {
      id: `dng_rep_${state.tick}_${rng.nextInt(1000, 9999)}`,
      tick: state.tick,
      ageYears,
      dungeonName: dungeon.name,
      dungeonRank: dungeon.rank,
      gateType: dungeon.type || 'Normal Gate',
      difficulty: gateDifficulty,
      playerPower: totalMissionPower,
      teamPower: partyInfo.teamPower,
      compatibilityBonus: partyInfo.compatibilityBonus,
      requiredPower: gateDifficulty,
      status,
      narrativeLog,
      moneyEarned,
      fameEarned,
      meritEarned,
      itemDropped,
      injurySustained
    };

    state.dungeonReports.unshift(report);
    if (state.dungeonReports.length > 35) {
      state.dungeonReports.pop();
    }

    return report;
  }

  public static getAllDungeonsForWorld(world: 'isekai' | 'hunter'): IsekaiDungeonDef[] {
    return world === 'isekai' ? ISEKAI_DUNGEONS : HUNTER_GATES;
  }
}
