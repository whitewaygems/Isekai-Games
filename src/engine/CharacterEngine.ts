import {
  ActiveInjuryRecord,
  AttributeBreakdownRecord,
  CharacterAttributeBreakdown,
  CharacterStats,
  CoreTrainableStat,
  ElementalAffinityType,
  Gender,
  InjurySeverity,
  LifeRarity,
  MonthlyFocusType,
  PlayerCharacter,
  TalentDiscoveryDomainType,
  TalentDiscoveryGradeType,
  TrainingProgressState,
  WorldType
} from '../types/game';
import { SeededRNG } from '../utils/rng';
import {
  MONTHLY_FOCUS_DEFINITIONS
} from '../data/common';
import {
  ISEKAI_ORIGINS,
  ISEKAI_RACES,
  IsekaiRaceDef
} from '../data/isekai';
import { HUNTER_ORIGINS } from '../data/hunter';
import { TRAITS_DATA, getTraitById } from '../data/traits';
import {
  getAwakeningAbilityById,
  getBlessingById,
  rollHunterAwakeningAbility,
  rollIsekaiBlessingForRarity
} from '../data/rpgCatalog';
import { CulturalNamingEngine } from './CulturalNamingEngine';
import { getNamingCultureProfile } from '../data/culturalNamingCatalog';
import { getActiveBalanceConfig } from '../data/balanceConfig';

const ELEMENTAL_AFFINITIES: ElementalAffinityType[] = [
  'Fire',
  'Water',
  'Wind',
  'Earth',
  'Light',
  'Dark'
];

export const ALL_TALENT_DISCOVERY_DOMAINS: TalentDiscoveryDomainType[] = [
  'เวทมนตร์',
  'กระบี่',
  'ธนู',
  'การรักษา',
  'การเรียนรู้',
  'การวิจัย',
  'การค้า',
  'การสร้างอุปกรณ์',
  'การเกษตร',
  'การบริหาร',
  'การตรวจจับ',
  'การป้องกัน'
];

export const TALENT_DOMAIN_LABELS_THAI: Record<string, string> = {
  เวทมนตร์: 'เวทมนตร์',
  กระบี่: 'กระบี่',
  ธนู: 'ธนู',
  การรักษา: 'การรักษา',
  การเรียนรู้: 'การเรียนรู้',
  การวิจัย: 'การวิจัย',
  การค้า: 'การค้า',
  การสร้างอุปกรณ์: 'การสร้างอุปกรณ์',
  การเกษตร: 'การเกษตร',
  การบริหาร: 'การบริหาร',
  การตรวจจับ: 'การตรวจจับ',
  การป้องกัน: 'การป้องกัน',
  MAGIC: 'เวทมนตร์',
  SWORDSMANSHIP: 'กระบี่',
  ARCHERY: 'ธนู',
  HEALING: 'การรักษา',
  SCHOLARSHIP: 'การเรียนรู้',
  RESEARCH: 'การวิจัย',
  COMMERCE: 'การค้า',
  CRAFTING: 'การสร้างอุปกรณ์',
  AGRICULTURE: 'การเกษตร',
  ADMINISTRATION: 'การบริหาร',
  DETECTION: 'การตรวจจับ',
  DEFENSE: 'การป้องกัน'
};

export const TALENT_GRADE_LABELS_THAI: Record<string, string> = {
  BASIC_APTITUDE: 'ความถนัดพื้นฐาน (Common)',
  CLEAR_TALENT: 'พรสวรรค์เด่นชัด (Uncommon)',
  HIGH_TALENT: 'พรสวรรค์ระดับสูง (Rare)',
  RARE_TALENT: 'พรสวรรค์หายาก (Epic)',
  LEGENDARY_BLESSING: 'พรระดับตำนาน (Mythic)',
  Common: 'ความถนัดพื้นฐาน (Common)',
  Uncommon: 'พรสวรรค์เด่นชัด (Uncommon)',
  Rare: 'พรสวรรค์ระดับสูง (Rare)',
  Epic: 'พรสวรรค์หายาก (Epic)',
  Mythic: 'พรระดับตำนาน (Mythic)'
};

export class CharacterEngine {
  public static rollRarity(rng: SeededRNG): LifeRarity {
    const dist = getActiveBalanceConfig().rarityDistribution;
    const roll = rng.next() * 100;
    const tCommon = dist.commonWeight;
    const tUncommon = tCommon + dist.uncommonWeight;
    const tRare = tUncommon + dist.rareWeight;
    const tEpic = tRare + dist.epicWeight;
    if (roll < tCommon) return 'Common';
    if (roll < tUncommon) return 'Uncommon';
    if (roll < tRare) return 'Rare';
    if (roll < tEpic) return 'Epic';
    return 'Legendary';
  }

  public static resolveAge12TalentDiscovery(
    character: {
      characterId?: string;
      name?: string;
      stats?: Partial<CharacterStats>;
      talentAffinity?: Partial<Record<CoreTrainableStat, number>>;
      rarity?: LifeRarity;
    },
    rngOrSeed: SeededRNG | number,
    _hasBlessingOrAwakening?: boolean
  ): {
    talentDomain: TalentDiscoveryDomainType;
    talentGrade: TalentDiscoveryGradeType;
    domainLabelThai: string;
    gradeLabelThai: string;
    talentGradeLabelThai: string;
    grantDivineBlessing: boolean;
  } {
    const rng =
      typeof rngOrSeed === 'number'
        ? new SeededRNG(
            SeededRNG.hashString(
              `${rngOrSeed}::${character.characterId || character.name || 'char'}::age12_talent`
            )
          )
        : rngOrSeed;

    const gw = getActiveBalanceConfig().talentModifiers.gradeWeights;
    const tCommon = gw.COMMON;
    const tUncommon = tCommon + gw.UNCOMMON;
    const tRare = tUncommon + gw.RARE;
    const tEpic = tRare + gw.EPIC;

    const roll = rng.next() * 100;
    let talentGrade: TalentDiscoveryGradeType = 'BASIC_APTITUDE';
    let talentGradeLabelThai = 'ความถนัดพื้นฐาน (ไม่ปรากฏตราพรเทพ แต่มีความถนัดเฉพาะด้าน)';
    let grantDivineBlessing = false;

    if (roll >= tEpic) {
      talentGrade = 'LEGENDARY_BLESSING';
      talentGradeLabelThai = 'พรระดับตำนาน (Legendary Blessing)';
      grantDivineBlessing = true;
    } else if (roll >= tRare) {
      talentGrade = 'RARE_TALENT';
      talentGradeLabelThai = 'พรสวรรค์หายาก (Rare Talent)';
      grantDivineBlessing = true;
    } else if (roll >= tUncommon) {
      talentGrade = 'HIGH_TALENT';
      talentGradeLabelThai = 'พรสวรรค์ระดับสูง (High Talent)';
      grantDivineBlessing = true;
    } else if (roll >= tCommon) {
      talentGrade = 'CLEAR_TALENT';
      talentGradeLabelThai = 'พรสวรรค์เด่นชัด (Clear Talent)';
      grantDivineBlessing = true;
    } else {
      talentGrade = 'BASIC_APTITUDE';
      talentGradeLabelThai = 'ความถนัดพื้นฐานตามธรรมชาติ (Basic Aptitude)';
      grantDivineBlessing = false;
    }

    const domain = rng.pick(ALL_TALENT_DISCOVERY_DOMAINS);
    const domainLabelThai = TALENT_DOMAIN_LABELS_THAI[domain] || String(domain);
    return {
      talentDomain: domain,
      talentGrade,
      domainLabelThai,
      gradeLabelThai: talentGradeLabelThai,
      talentGradeLabelThai,
      grantDivineBlessing
    };
  }

  public static createDefaultTrainingProgress(): TrainingProgressState {
    return {
      str: 0,
      agi: 0,
      vit: 0,
      int: 0,
      sense: 0,
      mana: 0
    };
  }

  public static generateCharacter(
    rng: SeededRNG,
    world: WorldType,
    customName?: string,
    preferredGender?: Gender
  ): PlayerCharacter {
    const gender: Gender =
      preferredGender ||
      rng.weightedPick([
        { item: 'male' as Gender, weight: 48 },
        { item: 'female' as Gender, weight: 48 },
        { item: 'nonbinary' as Gender, weight: 4 }
      ]);

    const rarity = this.rollRarity(rng);

    // Race (resolved before name so Isekai Elf/Dwarf/Beastkin/Human gets matching cultural naming profile)
    const raceDef: IsekaiRaceDef =
      world === 'isekai'
        ? rng.weightedPick(ISEKAI_RACES.map((r) => ({ item: r, weight: r.weight })))
        : {
            name: 'มนุษย์โลกยุคปัจจุบัน',
            weight: 100,
            baseLifespanYears: 82,
            statBonuses: { int: 2, vit: 2 },
            description: 'มนุษย์ที่เกิดในโลกยุคปัจจุบันก่อนการเปิดออกของเกตแห่งแรก'
          };

    // Origin / Family
    const originPool = world === 'isekai' ? ISEKAI_ORIGINS : HUNTER_ORIGINS;
    const origin = rng.weightedPick(
      originPool.map((o) => ({ item: o, weight: o.weight }))
    );

    const birthRegionId =
      world === 'isekai' ? 'reg_isekai_royal_capital' : 'reg_hunter_neo_bangkok';
    const isCustom = Boolean(customName && customName.trim().length > 0);
    const seedSnapshot = rng.getState();

    let generatedCulturalName = CulturalNamingEngine.generateCulturalName({
      worldType: world,
      gender,
      worldSeed: seedSnapshot,
      characterId: 'char_founder',
      sequenceIndex: 0,
      race: raceDef.name,
      birthRegionId
    });

    if (isCustom && customName) {
      const parsed = CulturalNamingEngine.parseExistingFullName(
        customName.trim(),
        world,
        generatedCulturalName.namingCultureId,
        raceDef.name
      );
      const prof = getNamingCultureProfile(parsed.inferredCultureId);
      generatedCulturalName = {
        givenName: parsed.givenName,
        familyName: parsed.familyName,
        displayName: customName.trim(),
        namingCultureId: parsed.inferredCultureId,
        cultureId: prof.compatibleCultureIds[0] || parsed.inferredCultureId,
        nationalityId: prof.nationalityLabelTh,
        birthRegionId,
        currentResidenceId: birthRegionId,
        nameOrder: prof.nameOrder,
        surnameInheritanceRule: prof.surnameInheritanceRule,
        parentCultureIds: [parsed.inferredCultureId],
        namingOriginNote: 'ชื่อที่ผู้เล่นกำหนดเอง'
      };
    }

    const name = generatedCulturalName.displayName;

    // Phase 3 Latent Blessing (Isekai) or Latent Awakening Ability (Hunter) — STRICTLY INTERNAL UNTIL AGE 12 (144 MONTHS)!
    const isekaiBlessing = rollIsekaiBlessingForRarity(rng, rarity);
    const hunterAbility = rollHunterAwakeningAbility(rng, rarity);

    // Traits (1 to 2 traits matching world/common)
    const availableTraits = TRAITS_DATA.filter(
      (t) => t.world === 'common' || t.world === world
    );
    const firstTrait = rng.pick(availableTraits);
    const secondCandidates = availableTraits.filter((t) => t.id !== firstTrait.id);
    const traits = [firstTrait.id];
    if (secondCandidates.length > 0 && rng.chance(0.65)) {
      traits.push(rng.pick(secondCandidates).id);
    }

    // Hidden Potential based on Rarity
    const rarityBasePotential: Record<LifeRarity, [number, number]> = {
      Common: [50, 72],
      Uncommon: [60, 80],
      Rare: [70, 88],
      Epic: [80, 95],
      Legendary: [90, 100]
    };
    const [minPot, maxPot] = rarityBasePotential[rarity];
    const hiddenPotential = rng.nextInt(minPot, maxPot);

    // Talent Affinity per stat (0.75 to 1.25)
    const talentAffinity: Record<CoreTrainableStat, number> = {
      str: Number(rng.nextFloat(0.8, 1.2).toFixed(2)),
      agi: Number(rng.nextFloat(0.8, 1.2).toFixed(2)),
      vit: Number(rng.nextFloat(0.8, 1.2).toFixed(2)),
      int: Number(rng.nextFloat(0.8, 1.2).toFixed(2)),
      sense: Number(rng.nextFloat(0.8, 1.2).toFixed(2)),
      mana: Number(rng.nextFloat(0.8, 1.25).toFixed(2))
    };

    // Lifespan in months
    const lifespanVarianceYears = rng.nextInt(-10, 14);
    const maxLifespanMonths =
      Math.max(55, raceDef.baseLifespanYears + lifespanVarianceYears) * 12;

    // Childhood Infant Starting Stats (Age 0 years 0 months)
    const baseStats: CharacterStats = {
      hp: 85,
      mood: 75,
      stress: 5,
      str: rng.nextInt(2, 5) + (raceDef.statBonuses.str || 0),
      agi: rng.nextInt(2, 5) + (raceDef.statBonuses.agi || 0),
      vit:
        rng.nextInt(4, 8) +
        (raceDef.statBonuses.vit || 0) +
        (origin.statModifiers.vit || 0),
      int:
        rng.nextInt(3, 7) +
        (raceDef.statBonuses.int || 0) +
        (origin.statModifiers.int || 0),
      sense: rng.nextInt(3, 7) + (raceDef.statBonuses.sense || 0),
      mana:
        rng.nextInt(2, 6) +
        (raceDef.statBonuses.mana || 0) +
        (origin.statModifiers.mana || 0),
      luck: rng.nextInt(15, 55),
      fame: origin.statModifiers.fame || 0,
      money: origin.startingMoney
    };

    for (const tId of traits) {
      const tDef = getTraitById(tId);
      if (tDef?.statModifiers) {
        for (const [k, v] of Object.entries(tDef.statModifiers)) {
          const key = k as keyof CharacterStats;
          if (typeof v === 'number') {
            if (key === 'money' || key === 'luck') {
              baseStats[key] += v;
            } else {
              baseStats[key] += Math.round(v * 0.4);
            }
          }
        }
      }
    }

    this.clampStats(baseStats, 0, false, hiddenPotential);
    const elementalAffinity = rng.pick(ELEMENTAL_AFFINITIES);

    // Determine primary natural human aptitude label without leaking supernatural power before awakening
    const highestAffinityEntry = (Object.entries(talentAffinity) as [CoreTrainableStat, number][]).sort(
      (a, b) => b[1] - a[1]
    )[0];
    const aptitudeLabelMap: Record<CoreTrainableStat, string> = {
      str: 'พละกำลังและโครงสร้างกล้ามเนื้อ',
      agi: 'ความคล่องตัวและปฏิกิริยาตอบสนอง',
      vit: 'ความอึดและความทนทานของร่างกาย',
      int: 'สติปัญญาและการคิดวิเคราะห์',
      sense: 'ประสาทสัมผัสและการสังเกตการณ์',
      mana: 'สมาธิและการรับรู้พลังงานรอบตัว',
    };
    const naturalAptitudeLabel = aptitudeLabelMap[highestAffinityEntry?.[0] || 'sense'];

    const playerChar: PlayerCharacter = {
      name,
      gender,
      world,
      race: raceDef.name,
      familyBackground: origin.familyBackground,
      socialClass: origin.socialClass,
      wealthTier: origin.wealthTier,
      innateTalentName: `ความถนัดพื้นฐานด้าน${naturalAptitudeLabel}`,
      innateTalentDesc:
        world === 'hunter'
          ? `ความถนัดพื้นฐานตามธรรมชาติทางด้าน${naturalAptitudeLabel} (ยังไม่เปิดเผยพรสวรรค์พิเศษหรือการตื่นพลังจนกว่าจะอายุครบ 12 ปี)`
          : `ความถนัดพื้นฐานตามธรรมชาติทางด้าน${naturalAptitudeLabel} (ยังไม่เปิดเผยพรศักดิ์สิทธิ์หรือพรสวรรค์พิเศษจนกว่าจะเข้าพิธีรับพรเมื่ออายุครบ 12 ปี)`,
      rarity,
      traits,
      stats: baseStats,
      hiddenPotential,
      maxLifespanMonths,
      ageMonths: 0,
      careerId: 'career_child',
      careerName: 'วัยเยาว์ในครอบครัว',
      careerMonthsServed: 0,
      careerHistory: ['วัยเยาว์ในครอบครัว'],
      lockedCareers: [],
      rank: 'NONE',
      rankMerit: 0,
      awakened: false,
      blessingOrPowerName:
        world === 'isekai'
          ? 'รอพิธีรับพรอายุ 12 ปี'
          : 'ยังไม่ถึงเกณฑ์ประเมินการตื่นพลัง (รออายุ 12 ปี)',
      skills: [],
      equipment: [],
      injuries: [],
      achievements: [],
      failures: [],
      turningPoints: [],
      alive: true,

      // Phase 3 fields (Pre-Age-12: active blessingId/awakeningAbilityId/learnedSpellIds are strictly empty!)
      trainingProgress: this.createDefaultTrainingProgress(),
      talentAffinity,
      powerClassification:
        world === 'isekai' ? 'รอพิธีรับพรอายุ 12 ปี' : 'ยังไม่ถึงเกณฑ์ประเมิน (รออายุ 12 ปี)',
      trainingHistoryCount: 0,
      combatExperience: 0,
      blessingId: undefined,
      blessingEvolved: false,
      awakeningAbilityId: undefined,
      awakeningType: undefined,
      powerAffinity:
        world === 'hunter' ? hunterAbility.affinity : `ธาตุ${elementalAffinity}`,
      latentPotential: hiddenPotential,
      powerStability: rng.nextInt(72, 96),
      secondAwakened: false,
      elementalAffinity: world === 'isekai' ? elementalAffinity : undefined,
      magicMasteryRank: world === 'isekai' ? 'Novice' : undefined,
      magicTrainingProgress: 0,
      learnedSpellIds: [],
      adventurerRank: 'NONE',
      isGuildMember: false,
      guildReputation: 0,
      rankExamCooldownUntilTick: 0,
      activeInjuries: [],

      // Phase 8.7 Awakening State Machine & Unified PowerDefinition fields
      awakeningStage: 'NOT_ELIGIBLE',
      powerUsageStatus: 'DORMANT',
      everAwakened: false,
      powerDefinitionId: undefined,
      hunterRegistered: false,
      skillTrainingPriorityId: null,
      discoveredSkillIds: [],
      activeSummons: [],

      // Phase 10.1.1 Latent Milestone & Cultural Identity fields
      latentBlessingId: world === 'isekai' ? isekaiBlessing.id : undefined,
      latentAwakeningAbilityId: world === 'hunter' ? hunterAbility.id : undefined,
      latentPowerDefinitionId: world === 'hunter' ? hunterAbility.id : isekaiBlessing.id,
      age12MilestoneEvaluated: false,
      blessingMilestoneState: {
        blessingMilestoneId: 'bm_char_founder_0',
        characterId: 'char_founder',
        worldType: world,
        status: 'NOT_ELIGIBLE',
        eligibleWorldMonth: 144
      },

      // Phase 10.2 Attribute Breakdown & Monthly Training Exploit Guard
      baseStatsAtCreation: { ...baseStats },
      lastTrainedMonthByStat: {},
      lastFocusProcessedWorldMonth: -1
    };

    CulturalNamingEngine.applyCulturalIdentityToPlayer(
      playerChar,
      generatedCulturalName,
      undefined,
      'fam_player_origin',
      isCustom
    );

    return playerChar;
  }

  public static ensurePhase3CharacterFields(character: PlayerCharacter): void {
    if (!character.trainingProgress) {
      character.trainingProgress = this.createDefaultTrainingProgress();
    }
    if (!character.baseStatsAtCreation) {
      character.baseStatsAtCreation = {
        hp: 85,
        mood: 75,
        stress: 5,
        str: Math.min(8, Math.max(2, Math.round(character.stats.str || 4))),
        agi: Math.min(8, Math.max(2, Math.round(character.stats.agi || 4))),
        vit: Math.min(10, Math.max(4, Math.round(character.stats.vit || 6))),
        int: Math.min(9, Math.max(3, Math.round(character.stats.int || 5))),
        sense: Math.min(9, Math.max(3, Math.round(character.stats.sense || 5))),
        mana: Math.min(8, Math.max(2, Math.round(character.stats.mana || 4))),
        luck: character.stats.luck || 25,
        fame: 0,
        money: 0
      };
    }
    if (!character.lastTrainedMonthByStat) {
      character.lastTrainedMonthByStat = {};
    }
    if (!character.talentAffinity) {
      character.talentAffinity = {
        str: 1.0,
        agi: 1.0,
        vit: 1.0,
        int: 1.0,
        sense: 1.0,
        mana: 1.0
      };
    }
    if (typeof character.trainingHistoryCount !== 'number') {
      character.trainingHistoryCount = 0;
    }
    if (typeof character.combatExperience !== 'number') {
      character.combatExperience = 0;
    }
    if (!Array.isArray(character.activeInjuries)) {
      character.activeInjuries = character.injuries.map((inj, i) => ({
        id: `legacy_inj_${i}`,
        name: inj,
        severity: 'Permanent Injury',
        monthsRemaining: -1,
        trainingPenaltyPct: 12,
        missionPowerPenalty: 8,
        acquiredAtAgeYears: Math.floor(character.ageMonths / 12),
        source: 'บาดแผลถาวรในอดีต'
      }));
    }
    if (character.world === 'isekai') {
      if (character.blessingId) {
        character.latentBlessingId = character.blessingId;
      } else if (!character.latentBlessingId) {
        character.latentBlessingId = 'blessing_strength';
      }
      if (character.powerDefinitionId) {
        character.latentPowerDefinitionId = character.powerDefinitionId;
      } else if (!character.latentPowerDefinitionId) {
        character.latentPowerDefinitionId = character.latentBlessingId;
      }
      // Phase 10.1.1 Section 12: Before Age 12 (144 months) or before blessing ceremony resolution, blessingId & learnedSpellIds MUST NOT be active!
      if (character.ageMonths < 144 || !character.awakened) {
        character.blessingId = undefined;
        character.learnedSpellIds = [];
      } else {
        if (!character.blessingId) {
          character.blessingId = character.latentBlessingId || 'blessing_strength';
        }
        if (!Array.isArray(character.learnedSpellIds)) {
          character.learnedSpellIds = ['spell_fire_spark'];
        }
      }
      if (!character.elementalAffinity) {
        character.elementalAffinity = 'Fire';
      }
      if (!character.magicMasteryRank) {
        character.magicMasteryRank = 'Novice';
      }
      if (typeof character.magicTrainingProgress !== 'number') {
        character.magicTrainingProgress = 0;
      }
      if (!Array.isArray(character.learnedSpellIds)) {
        character.learnedSpellIds = [];
      }
      if (!character.adventurerRank) {
        character.adventurerRank =
          character.rank === 'SS' || character.rank === 'SSS'
            ? 'S'
            : (character.rank as any) || 'NONE';
      }
    } else {
      if (character.awakeningAbilityId) {
        character.latentAwakeningAbilityId = character.awakeningAbilityId;
      } else if (!character.latentAwakeningAbilityId) {
        character.latentAwakeningAbilityId = 'awk_titan_muscle';
      }
      if (character.powerDefinitionId) {
        character.latentPowerDefinitionId = character.powerDefinitionId;
      } else if (!character.latentPowerDefinitionId) {
        character.latentPowerDefinitionId = character.latentAwakeningAbilityId;
      }
      if (character.ageMonths < 144 || !character.awakened) {
        character.awakeningAbilityId = undefined;
        character.awakeningType = undefined;
      } else {
        if (!character.awakeningAbilityId) {
          character.awakeningAbilityId =
            character.latentAwakeningAbilityId || 'awk_titan_muscle';
        }
        if (!character.awakeningType) {
          const def = getAwakeningAbilityById(character.awakeningAbilityId);
          character.awakeningType = def?.type || 'Physical Enhancement';
        }
      }
    }
  }

  /**
   * Phase 10.2 Section 8: Structured Attribute Breakdown separating
   * BaseAttribute, DevelopedAttribute, TemporaryModifier, EquipmentModifier,
   * PowerModifier, and EffectiveAttribute without double-counting bonuses.
   */
  public static getAttributeBreakdown(character: PlayerCharacter): CharacterAttributeBreakdown {
    this.ensurePhase3CharacterFields(character);
    const coreStats: CoreTrainableStat[] = ['str', 'agi', 'vit', 'int', 'sense', 'mana'];
    const baseCreation = character.baseStatsAtCreation!;
    const injuryPenaltySum = (character.activeInjuries || []).reduce(
      (sum, inj) => sum + (inj.missionPowerPenalty || 0),
      0
    );
    const stressPenalty = character.stats.stress >= 85 ? -3 : character.stats.stress >= 70 ? -1 : 0;
    const tempModifier = -Math.min(12, Math.round(injuryPenaltySum * 0.35)) + stressPenalty;

    const result = {} as CharacterAttributeBreakdown;
    for (const stat of coreStats) {
      const base = Math.max(1, Number((baseCreation[stat] || 3).toFixed(1)));
      const currentRaw = Number((character.stats[stat] || base).toFixed(1));
      const developed = Math.max(0, Number((currentRaw - base).toFixed(1)));

      const equipment = (character.equipment || [])
        .filter((eq) => eq.equipped)
        .reduce((sum, eq) => sum + (eq.statBonuses?.[stat] || 0), 0);

      let power = 0;
      if (character.ageMonths >= 144 && character.awakened) {
        if (character.world === 'isekai' && character.blessingId) {
          const b = getBlessingById(character.blessingId);
          const growthBonus = b?.passiveEffects.statGrowthBonus?.[stat] || 0;
          power += Math.round(growthBonus * 15);
          if (character.blessingEvolved) power += 2;
        } else if (character.world === 'hunter' && character.awakeningAbilityId) {
          const a = getAwakeningAbilityById(character.awakeningAbilityId);
          const growthBonus = a?.effects.statGrowthBonus?.[stat] || 0;
          power += Math.round(growthBonus * 15);
          if (character.secondAwakened) power += 3;
        }
      }

      const temporary = stat === 'str' || stat === 'agi' || stat === 'vit' ? tempModifier : Math.round(tempModifier * 0.5);
      const effective = Math.max(
        1,
        Math.min(135, Number((base + developed + equipment + power + temporary).toFixed(1)))
      );

      const rec: AttributeBreakdownRecord = {
        base,
        developed,
        temporary,
        equipment,
        power,
        effective
      };
      result[stat] = rec;
    }
    return result;
  }

  public static getEffectivePotentialCap(character: PlayerCharacter): number {
    const cfg = getActiveBalanceConfig();
    let cap = character.hiddenPotential || 70;
    // Phase 10.1.1 Section 12 & Phase 10.2 Section 6: Blessing & Talent Grade potentialCapBonus ONLY applies after Age 12 (144 months)!
    if (character.ageMonths >= 144 && character.talentGrade) {
      const normalizedGrade =
        character.talentGrade === 'LEGENDARY_BLESSING' || character.talentGrade === 'MYTHIC'
          ? 'MYTHIC'
          : character.talentGrade === 'RARE_TALENT' || character.talentGrade === 'EPIC'
          ? 'EPIC'
          : character.talentGrade === 'HIGH_TALENT' || character.talentGrade === 'RARE'
          ? 'RARE'
          : character.talentGrade === 'CLEAR_TALENT' || character.talentGrade === 'UNCOMMON'
          ? 'UNCOMMON'
          : 'COMMON';
      cap += cfg.talentModifiers.gradePotentialBonus[normalizedGrade] || 0;
    }
    if (
      character.world === 'isekai' &&
      character.ageMonths >= 144 &&
      character.awakened &&
      character.blessingId
    ) {
      const b = getBlessingById(character.blessingId);
      if (b?.passiveEffects.potentialCapBonus) {
        cap += b.passiveEffects.potentialCapBonus;
      }
      if (character.blessingEvolved) {
        cap += 6;
      }
    }
    if (
      character.world === 'hunter' &&
      character.ageMonths >= 144 &&
      character.awakened &&
      character.secondAwakened
    ) {
      cap += cfg.awakeningRules.secondAwakeningPotentialBonus;
    }
    return Math.min(100, cap);
  }

  public static getAgeNaturalStatCap(
    ageYears: number,
    awakened: boolean,
    potentialCap = 100
  ): number {
    let ageCap = 100;
    if (ageYears <= 3) ageCap = 15;
    else if (ageYears <= 6) ageCap = 24;
    else if (ageYears <= 9) ageCap = 35;
    else if (ageYears <= 11) ageCap = 45;
    else if (ageYears <= 14) ageCap = awakened ? 68 : 55;
    return Math.min(ageCap, potentialCap);
  }

  public static clampStats(
    stats: CharacterStats,
    ageYears = 20,
    awakened = true,
    potentialCap = 100
  ): void {
    const cap = this.getAgeNaturalStatCap(ageYears, awakened, potentialCap);
    stats.hp = Math.max(0, Math.min(100, Math.round(stats.hp * 10) / 10));
    stats.mood = Math.max(0, Math.min(100, Math.round(stats.mood * 10) / 10));
    stats.stress = Math.max(0, Math.min(100, Math.round(stats.stress * 10) / 10));
    stats.str = Math.max(1, Math.min(cap, Math.round(stats.str * 10) / 10));
    stats.agi = Math.max(1, Math.min(cap, Math.round(stats.agi * 10) / 10));
    stats.vit = Math.max(1, Math.min(cap, Math.round(stats.vit * 10) / 10));
    stats.int = Math.max(
      1,
      Math.min(Math.min(potentialCap, Math.max(cap, 45)), Math.round(stats.int * 10) / 10)
    );
    stats.sense = Math.max(
      1,
      Math.min(Math.min(potentialCap, Math.max(cap, 45)), Math.round(stats.sense * 10) / 10)
    );
    stats.mana = Math.max(0, Math.min(cap, Math.round(stats.mana * 10) / 10));
    stats.luck = Math.max(0, Math.min(100, Math.round(stats.luck * 10) / 10));
    stats.fame = Math.max(0, Math.min(100, Math.round(stats.fame * 10) / 10));
    stats.money = Math.max(0, Math.round(stats.money));
  }

  /**
   * Phase 3 Section 2 & Phase 10.2 Section 8 Formula:
   * trainingGain =
   *   baseTraining * talentModifier * ageModifier * healthModifier * diminishingModifier
   *
   * Controlled by centralized BalanceConfig.statGrowth.
   * Every 100 Training Progress -> +1 stat point (stops at Potential Cap until Breakthrough).
   */
  public static calculateSingleStatTrainingGain(
    character: PlayerCharacter,
    statKey: CoreTrainableStat,
    focusWeight = 1.0
  ): number {
    this.ensurePhase3CharacterFields(character);
    const cfg = getActiveBalanceConfig();
    const ageYears = Math.floor(character.ageMonths / 12);
    const currentStat = character.stats[statKey];
    const potentialCap = this.getEffectivePotentialCap(character);
    const ageCap = this.getAgeNaturalStatCap(ageYears, character.awakened, potentialCap);

    // If at or above Potential Cap (or age cap), stop gaining progress until Breakthrough
    if (currentStat >= potentialCap || currentStat >= ageCap) {
      return 0;
    }

    const baseTraining = 8 * cfg.statGrowth.baseGainPerAction * focusWeight;

    // Talent Modifier (0.7 to 1.35) combining character rarity, trait, blessing/awakening, and affinity
    let rawTalent =
      (character.talentAffinity?.[statKey] || 1.0) *
      (0.85 + (character.hiddenPotential / 100) * 0.35);

    for (const tId of character.traits) {
      const t = getTraitById(tId);
      if (t?.growthMultipliers?.[statKey]) {
        rawTalent *= t.growthMultipliers[statKey]!;
      }
    }

    if (
      character.world === 'isekai' &&
      character.ageMonths >= 144 &&
      character.awakened &&
      character.blessingId
    ) {
      const b = getBlessingById(character.blessingId);
      const bonus = b?.passiveEffects.statGrowthBonus?.[statKey] || 0;
      rawTalent *= 1 + Math.min(0.25, bonus);
    } else if (
      character.world === 'hunter' &&
      character.ageMonths >= 144 &&
      character.awakened &&
      character.awakeningAbilityId
    ) {
      const a = getAwakeningAbilityById(character.awakeningAbilityId);
      const bonus = a?.effects.statGrowthBonus?.[statKey] || 0;
      rawTalent *= 1 + Math.min(0.25, bonus);
    }

    const talentModifier = Math.max(0.7, Math.min(1.35, rawTalent));

    // Age Modifier (0.4 to 1.2)
    let ageModifier = 1.0;
    if (ageYears < 6) ageModifier = 0.45;
    else if (ageYears < 12) ageModifier = 0.8;
    else if (ageYears <= cfg.statGrowth.peakTrainingAgeMax) {
      ageModifier = 1.0 + cfg.statGrowth.peakAgeBonus;
    } else if (ageYears <= 45) ageModifier = 1.0;
    else if (ageYears <= 58) ageModifier = cfg.statGrowth.middleAgeEfficiency;
    else ageModifier = cfg.statGrowth.elderAgeEfficiency;

    // Health & Injury Modifier (0.3 to 1.0)
    let rawHealth = 1.0;
    if (character.stats.hp < 35) rawHealth -= 0.35;
    else if (character.stats.hp < 65) rawHealth -= 0.15;
    if (character.stats.stress > cfg.trainingEfficiency.highStressThreshold) {
      rawHealth *= cfg.trainingEfficiency.highStressEfficiencyMultiplier;
    } else if (character.stats.stress > 60) {
      rawHealth -= 0.1;
    }

    const injuryPenaltyPct = (character.activeInjuries || []).reduce(
      (sum, inj) => sum + inj.trainingPenaltyPct,
      0
    );
    rawHealth -= Math.min(0.5, injuryPenaltyPct / 100);
    const healthModifier = Math.max(0.3, Math.min(1.0, rawHealth));

    // Diminishing Returns Modifier: max(minDiminishingFactor, 1 - currentStat / denominator)
    const diminishingModifier = Math.max(
      cfg.statGrowth.minDiminishingFactor,
      1 - currentStat / cfg.statGrowth.diminishingFactorDenominator
    );

    return Number(
      (
        baseTraining *
        talentModifier *
        ageModifier *
        healthModifier *
        diminishingModifier
      ).toFixed(2)
    );
  }

  public static applyMonthlyFocusGrowth(
    character: PlayerCharacter,
    focus: MonthlyFocusType,
    _rng: SeededRNG
  ): {
    appliedFocus: MonthlyFocusType;
    summary: string;
    statUps: string[];
    progressGains: string[];
  } {
    this.ensurePhase3CharacterFields(character);
    const ageYears = Math.floor(character.ageMonths / 12);
    let focusDef = MONTHLY_FOCUS_DEFINITIONS.find((f) => f.id === focus);
    if (
      !focusDef ||
      ageYears < focusDef.minAgeYears ||
      character.stats.hp < 32 ||
      character.stats.stress >= 84
    ) {
      focusDef = MONTHLY_FOCUS_DEFINITIONS.find((f) => f.id === 'rest')!;
    }

    // Phase 10.2 Section 29 Exploit Guard: Prevent duplicate focus/stat training execution in the same character month
    if (
      typeof character.lastFocusProcessedWorldMonth === 'number' &&
      character.lastFocusProcessedWorldMonth === character.ageMonths &&
      character.ageMonths > 0
    ) {
      return {
        appliedFocus: focusDef.id,
        summary: `${focusDef.name} (ดำเนินการฝึกประจำเดือนนี้ไปแล้ว)`,
        statUps: [],
        progressGains: []
      };
    }
    character.lastFocusProcessedWorldMonth = character.ageMonths;

    const potentialCap = this.getEffectivePotentialCap(character);
    const ageCap = this.getAgeNaturalStatCap(
      ageYears,
      character.awakened,
      potentialCap
    );

    const statUps: string[] = [];
    const progressGains: string[] = [];

    // Focus-specific primary and secondary trainable stats
    const focusTrainingWeights: Record<
      MonthlyFocusType,
      Partial<Record<CoreTrainableStat, number>>
    > = {
      physical: { str: 3.2, vit: 2.4, agi: 1.8 },
      power: { mana: 3.4, sense: 2.2, int: 1.4 },
      study: { int: 3.4, mana: 1.8, sense: 1.4 },
      work: { int: 1.5, vit: 1.2 },
      social: { sense: 1.4, int: 1.2 },
      adventure: { agi: 2.4, sense: 2.4, str: 1.8, vit: 1.6 },
      rest: { vit: 1.0 }
    };

    const weights = focusTrainingWeights[focusDef.id] || {};
    character.trainingHistoryCount = (character.trainingHistoryCount || 0) + 1;

    // 1. Apply HP, Mood, Stress, Fame, Luck adjustments from focus definition
    for (const [statKey, rawGain] of Object.entries(focusDef.statGains)) {
      if (typeof rawGain !== 'number') continue;
      const key = statKey as keyof CharacterStats;
      if (key === 'hp' || key === 'mood' || key === 'stress') {
        character.stats[key] += rawGain;
      } else if (key === 'fame' || key === 'luck') {
        character.stats[key] += rawGain * 0.25;
      }
    }

    // 2. Process cumulative Training Progress for Core Trainable Stats (STR, AGI, VIT, INT, SENSE, MANA)
    for (const [k, weight] of Object.entries(weights)) {
      const statKey = k as CoreTrainableStat;
      if (typeof weight !== 'number' || weight <= 0) continue;
      character.lastTrainedMonthByStat![statKey] = character.ageMonths;

      const gain = this.calculateSingleStatTrainingGain(
        character,
        statKey,
        weight
      );
      if (gain <= 0) {
        if (character.stats[statKey] >= potentialCap) {
          progressGains.push(`${statKey.toUpperCase()} (ติดเพดาน Potential ${potentialCap})`);
        }
        continue;
      }

      character.trainingProgress![statKey] = Number(
        ((character.trainingProgress![statKey] || 0) + gain).toFixed(2)
      );

      // Every 100 Training Progress -> +1 stat unit
      let gainedUnits = 0;
      while (
        character.trainingProgress![statKey] >= 100 &&
        character.stats[statKey] < potentialCap &&
        character.stats[statKey] < ageCap
      ) {
        character.trainingProgress![statKey] = Number(
          (character.trainingProgress![statKey] - 100).toFixed(2)
        );
        character.stats[statKey] = Math.min(
          potentialCap,
          Math.min(ageCap, character.stats[statKey] + 1)
        );
        gainedUnits += 1;
      }

      if (gainedUnits > 0) {
        statUps.push(`${statKey.toUpperCase()} +${gainedUnits}`);
      } else {
        progressGains.push(
          `ฝึก ${statKey.toUpperCase()} +${Math.round(gain)}% (${Math.floor(
            character.trainingProgress![statKey]
          )}/100)`
        );
      }
    }

    // 3. Process injury recovery (Rest focus accelerates non-permanent injury recovery)
    this.processMonthlyInjuryRecovery(character, focusDef.id === 'rest');

    // 4. Natural aging after 55
    if (ageYears >= 55 && character.ageMonths % 12 === 0) {
      character.stats.str = Math.max(5, character.stats.str - 0.8);
      character.stats.agi = Math.max(5, character.stats.agi - 0.8);
      character.stats.vit = Math.max(5, character.stats.vit - 0.9);
    }

    // 5. High stress drains HP & Mood
    if (character.stats.stress >= 85) {
      character.stats.hp -= 2.5;
      character.stats.mood -= 3;
    }

    this.clampStats(character.stats, ageYears, character.awakened, potentialCap);

    const summaryDetails =
      statUps.length > 0
        ? statUps.join(', ')
        : progressGains.slice(0, 2).join(', ');

    return {
      appliedFocus: focusDef.id,
      summary: `${focusDef.name}${summaryDetails ? ` (${summaryDetails})` : ''}`,
      statUps,
      progressGains
    };
  }

  public static inflictInjury(
    character: PlayerCharacter,
    severity: InjurySeverity,
    name: string,
    source: string
  ): ActiveInjuryRecord {
    this.ensurePhase3CharacterFields(character);
    const ageYears = Math.floor(character.ageMonths / 12);

    const config: Record<
      InjurySeverity,
      { months: number; trainPen: number; powerPen: number }
    > = {
      'Minor Injury': { months: 2, trainPen: 10, powerPen: 4 },
      'Moderate Injury': { months: 5, trainPen: 22, powerPen: 9 },
      'Severe Injury': { months: 10, trainPen: 40, powerPen: 16 },
      'Permanent Injury': { months: -1, trainPen: 18, powerPen: 12 }
    };

    const cfg = config[severity];
    const record: ActiveInjuryRecord = {
      id: `inj_${character.ageMonths}_${character.activeInjuries!.length + 1}`,
      name,
      severity,
      monthsRemaining: cfg.months,
      trainingPenaltyPct: cfg.trainPen,
      missionPowerPenalty: cfg.powerPen,
      acquiredAtAgeYears: ageYears,
      source
    };

    // Avoid duplicate permanent injury with exact same name
    const alreadyExists = character.activeInjuries!.some(
      (i) => i.name === name && i.severity === severity
    );
    if (!alreadyExists) {
      character.activeInjuries!.push(record);
    }
    if (!character.injuries.includes(name)) {
      character.injuries.push(name);
    }

    return record;
  }

  public static processMonthlyInjuryRecovery(
    character: PlayerCharacter,
    isResting: boolean
  ): string[] {
    this.ensurePhase3CharacterFields(character);
    if (!character.activeInjuries || character.activeInjuries.length === 0) {
      return [];
    }

    const recoveredNames: string[] = [];
    const remaining: ActiveInjuryRecord[] = [];
    const recoveryStep = isResting ? 2 : 1;

    for (const inj of character.activeInjuries) {
      // Permanent Injury never heals on its own without special surgical/miracle treatment
      if (inj.severity === 'Permanent Injury' || inj.monthsRemaining < 0) {
        remaining.push(inj);
        continue;
      }

      inj.monthsRemaining -= recoveryStep;
      if (inj.monthsRemaining <= 0) {
        recoveredNames.push(inj.name);
        character.injuries = character.injuries.filter((n) => n !== inj.name);
      } else {
        remaining.push(inj);
      }
    }

    character.activeInjuries = remaining;
    if (isResting) {
      character.stats.hp = Math.min(100, character.stats.hp + 12);
      character.stats.stress = Math.max(0, character.stats.stress - 10);
    }

    return recoveredNames;
  }
}
