import {
  BreakthroughOutcomeCode,
  CharacterPowerArchitectureState,
  CoreTrainableStat,
  EvolutionEffectsAggregate,
  GameState,
  PlayerCharacter,
  PowerBreakthroughAttemptResult,
  PowerBreakthroughRecord,
  PowerEvolutionDefinition,
  PowerEvolutionEligibilityResult,
  PowerExperienceDomain,
  PowerExperienceLedger,
  SeparatedPowerProfileSnapshot
} from '../types/game';
import {
  POWER_EVOLUTION_CATALOG,
  calculateEvolutionEffectsSummary,
  getPowerEvolutionById,
  getPowerMasteryTierInfo
} from '../data/powerEvolutions';
import {
  getAwakeningAbilityById,
  getBlessingById,
  getPowerDefinitionById
} from '../data/rpgCatalog';
import { getSkillById } from '../data/skills';
import { SeededRNG } from '../utils/rng';
import { RPGProgressionEngine } from './RPGProgressionEngine';

const MAX_BREAKTHROUGH_HISTORY = 24;
const MAX_ENVIRONMENTAL_TAGS = 24;
const MAX_DECISION_TAGS = 32;

const STAT_LABELS_TH: Record<CoreTrainableStat, string> = {
  str: 'พละกำลัง (STR)',
  agi: 'ความคล่องตัว (AGI)',
  vit: 'ความทนทาน (VIT)',
  int: 'สติปัญญา (INT)',
  sense: 'ประสาทสัมผัส (SENSE)',
  mana: 'มานา/อีเธอร์ (MANA)'
};

const CAREER_DOMAIN_LABELS_TH: Record<PowerExperienceDomain, string> = {
  combat_training: 'การฝึกฝนการต่อสู้',
  career_industry: 'งานอาชีพอุตสาหกรรม/การผลิต/การค้า',
  field_mission: 'ภารกิจภาคสนาม',
  arcane_research: 'การวิจัยศาสตร์พลังและเวทมนตร์',
  medical_aid: 'งานแพทย์และการเยียวยา',
  defense_command: 'การคุ้มกันและบัญชาการ',
  stealth_recon: 'งานลาดตระเวนและข่าวกรอง',
  mentorship: 'การฝึกสอนและถ่ายทอดวิชา',
  environmental_exposure: 'ประสบการณ์ในสภาพแวดล้อมเฉพาะทาง'
};

export class Phase98APowerEvolutionEngine {
  /**
   * Creates a clean, honest initial experience ledger with ZERO fabricated retroactive history.
   */
  public static createEmptyExperienceLedger(worldMonth = 0): PowerExperienceLedger {
    return {
      trainingMonths: 0,
      missionCount: 0,
      missionSuccessCount: 0,
      missionFailureCount: 0,
      skillSuccessCount: 0,
      skillFailureCount: 0,
      researchMonths: 0,
      mentorMonths: 0,
      careerDomainMonths: {},
      environmentalExposures: [],
      lifeDecisionTags: [],
      lastUpdatedWorldMonth: worldMonth
    };
  }

  /**
   * Resolves the canonical active power ID for either Hunter or Isekai character.
   */
  public static getActivePowerId(character: PlayerCharacter): string | null {
    if (!character.awakened) return null;
    if (character.world === 'isekai') {
      return character.blessingId || character.powerDefinitionId || null;
    }
    return character.awakeningAbilityId || character.powerDefinitionId || null;
  }

  /**
   * Computes honest baseline affinity score from character's real traits & stats (0-100).
   */
  public static computeInitialAffinityScore(character: PlayerCharacter): number {
    if (!character.awakened) {
      return Math.max(20, Math.min(60, Math.round(character.hiddenPotential * 0.5)));
    }
    const baseFromPotential = Math.round(character.hiddenPotential * 0.48);
    const statAvg =
      (character.stats.int + character.stats.sense + character.stats.mana) / 3;
    const statPart = Math.round(Math.min(32, statAvg * 0.45));
    return Math.max(30, Math.min(92, baseFromPotential + statPart + 12));
  }

  /**
   * Computes conservative initial mastery from existing learned skills ONLY (never from age alone).
   */
  public static computeConservativeInitialMastery(character: PlayerCharacter): number {
    if (!character.awakened) return 0;
    const skillCount = (character.skills || []).length;
    if (skillCount === 0) return 5;
    const avgSkillMastery =
      character.skills.reduce((sum, s) => sum + (s.mastery ?? s.level * 12), 0) / skillCount;
    return Math.max(5, Math.min(45, Math.round(avgSkillMastery * 0.55)));
  }

  /**
   * Creates a brand-new per-character Power Architecture state.
   * Guaranteed isolated per characterId (zero leakage across generations).
   */
  public static createInitialCharacterPowerState(
    character: PlayerCharacter,
    worldMonth: number
  ): CharacterPowerArchitectureState {
    const ownerId = character.characterId || 'player_gen1';
    const baseMastery = this.computeConservativeInitialMastery(character);
    const baseControl = character.awakened
      ? Math.max(10, Math.min(50, Math.round(baseMastery * 0.8 + character.stats.int * 0.25)))
      : 0;

    return {
      ownerCharacterId: ownerId,
      innatePotential: Math.max(40, Math.min(100, Math.round(character.hiddenPotential || 55))),
      powerMastery: baseMastery,
      powerControl: baseControl,
      powerAffinityScore: this.computeInitialAffinityScore(character),
      unlockedEvolutionIds: [],
      activeEvolutionBranchIds: [],
      discoveredEvolutionIds: [],
      experienceLedger: this.createEmptyExperienceLedger(worldMonth),
      breakthroughHistory: [],
      lastBreakthroughAttemptWorldMonth: -999,
      lastMonthlyExperienceWorldMonth: -1,
      customSkillIds: [],
      customSkillMasteryById: {},
      activeCustomSkillIds: [],
      researchInsightPoints: 0,
      lastSkillCreationWorldMonth: -999,
      discoveredFusionRecipeIds: []
    };
  }

  /**
   * Ensures backward-compatible Phase 9.8A state exists on the current character.
   * - Never fabricates retroactive training or mission history on old saves.
   * - Resets cleanly if `ownerCharacterId` mismatches current `character.characterId`
   *   so predecessor personal mastery/evolutions can never bleed into a successor.
   */
  public static ensurePhase98AState(state: GameState): CharacterPowerArchitectureState {
    const char = state.character;
    const worldMonth = state.worldMonth ?? state.tick ?? 0;
    const currentOwnerId = char.characterId || 'player_gen1';

    if (
      !char.powerEvolutionState ||
      char.powerEvolutionState.ownerCharacterId !== currentOwnerId
    ) {
      char.powerEvolutionState = this.createInitialCharacterPowerState(char, worldMonth);
      return char.powerEvolutionState;
    }

    const pState = char.powerEvolutionState;
    pState.innatePotential = Math.max(
      40,
      Math.min(100, Math.round(char.hiddenPotential || pState.innatePotential || 55))
    );
    pState.powerMastery = Math.max(0, Math.min(100, Math.round(pState.powerMastery || 0)));
    pState.powerControl = Math.max(0, Math.min(100, Math.round(pState.powerControl || 0)));
    pState.powerAffinityScore = Math.max(
      0,
      Math.min(100, Math.round(pState.powerAffinityScore || this.computeInitialAffinityScore(char)))
    );

    if (!Array.isArray(pState.unlockedEvolutionIds)) pState.unlockedEvolutionIds = [];
    if (!Array.isArray(pState.activeEvolutionBranchIds)) pState.activeEvolutionBranchIds = [];
    if (!Array.isArray(pState.discoveredEvolutionIds)) pState.discoveredEvolutionIds = [];
    if (!Array.isArray(pState.breakthroughHistory)) pState.breakthroughHistory = [];
    if (!Array.isArray(pState.customSkillIds)) pState.customSkillIds = [];
    if (!pState.experienceLedger) {
      pState.experienceLedger = this.createEmptyExperienceLedger(worldMonth);
    }
    if (!pState.experienceLedger.careerDomainMonths) {
      pState.experienceLedger.careerDomainMonths = {};
    }
    if (!Array.isArray(pState.experienceLedger.environmentalExposures)) {
      pState.experienceLedger.environmentalExposures = [];
    }
    if (!Array.isArray(pState.experienceLedger.lifeDecisionTags)) {
      pState.experienceLedger.lifeDecisionTags = [];
    }
    if (typeof pState.lastBreakthroughAttemptWorldMonth !== 'number') {
      pState.lastBreakthroughAttemptWorldMonth = -999;
    }
    if (typeof pState.lastMonthlyExperienceWorldMonth !== 'number') {
      pState.lastMonthlyExperienceWorldMonth = -1;
    }

    // Strip any unknown/duplicate evolution IDs cleanly
    pState.unlockedEvolutionIds = Array.from(
      new Set(pState.unlockedEvolutionIds.filter((id) => Boolean(getPowerEvolutionById(id))))
    );
    pState.activeEvolutionBranchIds = Array.from(
      new Set(pState.activeEvolutionBranchIds.filter((id) => pState.unlockedEvolutionIds.includes(id)))
    );

    // If character just awakened and still had 0 baseline mastery/control, seed honest starter values
    if (char.awakened && pState.powerMastery === 0 && pState.powerControl === 0) {
      pState.powerMastery = 5;
      pState.powerControl = 12;
      pState.powerAffinityScore = this.computeInitialAffinityScore(char);
    }

    return pState;
  }

  /**
   * Builds the authoritative 10-pillar Separated Power Profile (Section 3).
   * Explicitly proves separation between Innate Potential, Awakened Power, Blessing,
   * Power Affinity, Power Mastery, Learned Skills, Custom Skills, Combat Rating,
   * Certified Rank, and Power Rarity.
   */
  public static buildSeparatedPowerProfile(state: GameState): SeparatedPowerProfileSnapshot {
    const pState = this.ensurePhase98AState(state);
    const char = state.character;
    const activePowerId = this.getActivePowerId(char);

    const blessingDef = char.world === 'isekai' ? getBlessingById(char.blessingId) : undefined;
    const awkDef =
      char.world === 'hunter' ? getAwakeningAbilityById(char.awakeningAbilityId) : undefined;
    const unifiedDef = getPowerDefinitionById(activePowerId || undefined);

    const innateScore = pState.innatePotential;
    const innateLabelThai =
      innateScore >= 90
        ? 'ศักยภาพเหนือสามัญ (Prodigy)'
        : innateScore >= 75
        ? 'ศักยภาพสูง (High Potential)'
        : innateScore >= 60
        ? 'ศักยภาพมั่นคง (Solid Potential)'
        : 'ศักยภาพพื้นฐาน (Modest Potential)';

    const affinityLabel =
      char.world === 'hunter'
        ? char.powerAffinity || awkDef?.affinity || 'ยังไม่ระบุความเข้ากันได้'
        : char.elementalAffinity || unifiedDef?.powerCategory || 'มานาพื้นฐาน';

    const evoEffects = calculateEvolutionEffectsSummary(
      pState.unlockedEvolutionIds,
      char.powerUsageStatus
    );

    const baseCombatPower = RPGProgressionEngine.calculateBaseCombatPower(char);
    const totalCombatPower = RPGProgressionEngine.calculatePlayerCombatPower(char);

    return {
      characterId: char.characterId || pState.ownerCharacterId,
      world: char.world,
      innatePotential: {
        score: innateScore,
        labelThai: innateLabelThai
      },
      awakenedPower: {
        awakened: Boolean(char.awakened),
        powerId: activePowerId,
        nameThai: char.awakened
          ? awkDef?.name || blessingDef?.name || unifiedDef?.powerName || char.blessingOrPowerName || 'พลังตื่นรู้'
          : 'ยังไม่ตื่นรู้พลัง',
        usageStatus: char.powerUsageStatus || (char.awakened ? 'ACTIVE' : 'DORMANT')
      },
      blessing: {
        hasBlessing: char.world === 'isekai' && Boolean(char.blessingId && char.awakened),
        blessingId: char.world === 'isekai' ? char.blessingId || null : null,
        nameThai:
          char.world === 'isekai' && blessingDef
            ? blessingDef.name
            : char.world === 'isekai' && char.awakened
            ? char.blessingOrPowerName
            : 'ไม่มีพรแห่งเทพ',
        evolved: Boolean(char.blessingEvolved)
      },
      powerAffinity: {
        affinityLabel,
        compatibilityScore: pState.powerAffinityScore
      },
      powerMastery: {
        score: pState.powerMastery,
        tier: getPowerMasteryTierInfo(pState.powerMastery),
        powerControl: pState.powerControl
      },
      learnedSkills: (char.skills || []).map((s) => ({
        id: s.id,
        nameThai: getSkillById(s.id)?.name || s.id,
        level: s.level,
        mastery: s.mastery ?? Math.min(100, s.level * 15)
      })),
      customSkills: [...pState.customSkillIds],
      combatRating: {
        baseCombatPower,
        totalCombatPower,
        evolutionCombatBonus: evoEffects.combatBonus,
        customSkillCombatBonus: pState.cachedActiveCustomSkillEffects?.combatBonus || 0
      },
      certifiedRank: {
        rank: char.rank,
        adventurerRank: char.adventurerRank,
        hunterRegistered: Boolean(char.hunterRegistered),
        isSeparateFromRarity: true
      },
      powerRarity: {
        rarity: char.rarity,
        isSeparateFromCertifiedRank: true
      },
      unlockedEvolutionIds: [...pState.unlockedEvolutionIds],
      activeLimitations: Array.from(
        new Set([
          ...evoEffects.activeLimitations,
          ...(pState.cachedActiveCustomSkillEffects?.activeLimitations || [])
        ])
      )
    };
  }

  /**
   * Returns strictly capped Phase 9.8A aggregate effects for a character.
   */
  public static getEvolutionEffectsSummary(character: PlayerCharacter): EvolutionEffectsAggregate {
    return calculateEvolutionEffectsSummary(
      character.powerEvolutionState?.unlockedEvolutionIds,
      character.powerUsageStatus
    );
  }

  /**
   * Computes diminishing mastery gain so early practice builds foundation quickly
   * while 80-100 mastery requires deep sustained experience.
   */
  private static applyDiminishingMasteryGain(
    pState: CharacterPowerArchitectureState,
    rawDelta: number
  ): number {
    if (rawDelta <= 0) return 0;
    let scale = 1.0;
    if (pState.powerMastery >= 90) scale = 0.28;
    else if (pState.powerMastery >= 75) scale = 0.48;
    else if (pState.powerMastery >= 55) scale = 0.72;

    const effective = Math.max(0.25, rawDelta * scale);
    const prev = pState.powerMastery;
    const next = Math.min(100, Number((prev + effective).toFixed(2)));
    pState.powerMastery = Math.round(next * 100) / 100;
    return pState.powerMastery - prev;
  }

  /**
   * Classifies the character's current career into a real PowerExperienceDomain (if applicable).
   */
  private static inferCareerExperienceDomain(character: PlayerCharacter): PowerExperienceDomain | null {
    const careerStr = `${character.careerId || ''} ${character.careerName || ''}`.toLowerCase();
    if (!careerStr || careerStr.includes('unemployed') || careerStr.includes('student') || careerStr.includes('child')) {
      return null;
    }
    if (
      /smith|craft|alchem|artisan|engineer|merchant|trade|farmer|agri|forge|factory|workshop|business|miner|ช่าง|หลอม|ปรุงยา|วิศว|ค้าขาย|เกษตร|โรงงาน|เหมือง/.test(
        careerStr
      )
    ) {
      return 'career_industry';
    }
    if (/scholar|research|mage|academic|professor|scientist|นักวิจัย|นักปราชญ์|นักเวท|นักวิชาการ/.test(careerStr)) {
      return 'arcane_research';
    }
    if (/heal|medic|doctor|cleric|priest|nurse|แพทย์|หมอ|นักบวช|รักษา/.test(careerStr)) {
      return 'medical_aid';
    }
    if (/guard|knight|soldier|captain|officer|tank|อัศวิน|ทหาร|องครักษ์|ผู้บัญชาการ/.test(careerStr)) {
      return 'defense_command';
    }
    if (/scout|assassin|ranger|spy|cartograph|ลาดตระเวน|นักฆ่า|สอดแนม/.test(careerStr)) {
      return 'stealth_recon';
    }
    if (/hunter|adventurer|mercenary|fighter|นักล่า|นักผจญภัย|ทหารรับจ้าง/.test(careerStr)) {
      return 'field_mission';
    }
    return null;
  }

  /**
   * Section 5: Monthly Experience-Based Power Development.
   * Called once per monthly tick inside `LifeSimulationEngine.processOneMonthTick`.
   *
   * CRITICAL INVARIANTS:
   * - Idempotent per `worldMonth` (never double-counts in the same month).
   * - NEVER grants mastery or experience from age alone!
   * - Only advances counters when the character actually performs real activities
   *   (training focus, career work, research/study, active mentorship).
   */
  public static recordMonthlyExperience(state: GameState): {
    masteryDelta: number;
    controlDelta: number;
    logLine: string | null;
  } {
    const pState = this.ensurePhase98AState(state);
    const char = state.character;
    const worldMonth = state.worldMonth ?? state.tick ?? 0;

    if (pState.lastMonthlyExperienceWorldMonth === worldMonth) {
      return { masteryDelta: 0, controlDelta: 0, logLine: null };
    }
    pState.lastMonthlyExperienceWorldMonth = worldMonth;

    // Must be alive, awakened, and able to use power to develop power mastery
    if (
      !char.alive ||
      !char.awakened ||
      char.powerUsageStatus === 'LOST' ||
      char.powerUsageStatus === 'SEALED'
    ) {
      return { masteryDelta: 0, controlDelta: 0, logLine: null };
    }

    const ledger = pState.experienceLedger;
    const focus = state.currentFocus;
    let rawMasteryGain = 0;
    let controlGain = 0;

    // 1. Real Training Focus ('power' or 'physical')
    const isTrainingFocus = focus === 'power' || focus === 'physical';
    if (isTrainingFocus) {
      ledger.trainingMonths += 1;
      rawMasteryGain += focus === 'power' ? 1.6 : 1.25;
      controlGain += focus === 'power' ? 1.4 : 1.0;
    } else if (char.skillTrainingPriorityId && focus !== 'rest' && focus !== 'social') {
      // Secondary focused practice while active (smaller than dedicated training)
      ledger.trainingMonths += 1;
      rawMasteryGain += 0.6;
      controlGain += 0.5;
    }

    // 2. Real Study / Research Focus or Arcane Research Career
    const careerDomain = this.inferCareerExperienceDomain(char);
    if (focus === 'study' || careerDomain === 'arcane_research') {
      ledger.researchMonths += 1;
      ledger.careerDomainMonths.arcane_research =
        (ledger.careerDomainMonths.arcane_research || 0) + 1;
      rawMasteryGain += 0.7;
      controlGain += 0.9;
    }

    // 3. Real Career Domain Application (Industry, Medical, Defense, Recon, Field)
    if (careerDomain && careerDomain !== 'arcane_research') {
      ledger.careerDomainMonths[careerDomain] =
        (ledger.careerDomainMonths[careerDomain] || 0) + 1;
      if (focus === 'work' || focus === 'adventure') {
        rawMasteryGain += 0.55;
        controlGain += 0.65;
      }
    } else if (focus === 'work') {
      ledger.careerDomainMonths.career_industry =
        (ledger.careerDomainMonths.career_industry || 0) + 1;
      rawMasteryGain += 0.4;
      controlGain += 0.4;
    }

    // 4. Real Active Mentorship (from Phase 9.7D dynasty mentorship registry)
    const activeMentorships = (state.dynastyOverview?.mentorships || []).filter(
      (m) =>
        m.status === 'ACTIVE' &&
        (m.mentorCharacterId === char.characterId ||
          m.mentorCharacterId === 'player' ||
          m.apprenticeCharacterId === char.characterId ||
          m.apprenticeCharacterId === 'player')
    );
    if (activeMentorships.length > 0) {
      ledger.mentorMonths += 1;
      ledger.careerDomainMonths.mentorship =
        (ledger.careerDomainMonths.mentorship || 0) + 1;
      rawMasteryGain += 0.6;
      controlGain += 0.8;
    }

    // 5. Affinity slight efficiency modifier (never grants free gain when rawMasteryGain === 0!)
    if (rawMasteryGain > 0) {
      const affinityFactor = 0.85 + (pState.powerAffinityScore / 100) * 0.35;
      rawMasteryGain *= affinityFactor;
    }

    const masteryDelta = this.applyDiminishingMasteryGain(pState, rawMasteryGain);
    const prevControl = pState.powerControl;
    if (controlGain > 0) {
      pState.powerControl = Math.min(100, Number((pState.powerControl + controlGain).toFixed(2)));
    }
    const actualControlDelta = Number((pState.powerControl - prevControl).toFixed(2));
    ledger.lastUpdatedWorldMonth = worldMonth;

    // Discover newly visible evolutions when player reaches 80% of required mastery
    const activePowerId = this.getActivePowerId(char);
    if (activePowerId) {
      for (const evo of POWER_EVOLUTION_CATALOG) {
        if (
          (evo.world === 'both' || evo.world === char.world) &&
          evo.parentPowerIds.includes(activePowerId) &&
          pState.powerMastery >= Math.round(evo.requiredMastery * 0.75) &&
          !pState.discoveredEvolutionIds.includes(evo.id)
        ) {
          pState.discoveredEvolutionIds.push(evo.id);
        }
      }
    }

    const prevTier = getPowerMasteryTierInfo(pState.powerMastery - masteryDelta);
    const nextTier = getPowerMasteryTierInfo(pState.powerMastery);
    let logLine: string | null = null;
    if (masteryDelta > 0 && nextTier.code !== prevTier.code) {
      logLine = `ความชำนาญพลังก้าวเข้าสู่ระดับ "${nextTier.labelThai}" (${Math.round(pState.powerMastery)}/100)`;
    }

    return {
      masteryDelta: Number(masteryDelta.toFixed(2)),
      controlDelta: actualControlDelta,
      logLine
    };
  }

  /**
   * Records real mission experience from Phase92AdventureEngine.finalizeMissionResolution.
   */
  public static recordMissionExperience(
    state: GameState,
    succeeded: boolean,
    environmentTag?: string
  ): void {
    const pState = this.ensurePhase98AState(state);
    const char = state.character;
    const worldMonth = state.worldMonth ?? state.tick ?? 0;

    if (!char.alive || !char.awakened || char.powerUsageStatus === 'LOST') {
      return;
    }

    const ledger = pState.experienceLedger;
    ledger.missionCount += 1;
    if (succeeded) {
      ledger.missionSuccessCount += 1;
      this.applyDiminishingMasteryGain(pState, 2.2);
      pState.powerControl = Math.min(100, Number((pState.powerControl + 1.8).toFixed(2)));
    } else {
      ledger.missionFailureCount += 1;
      // Honest failure lessons still build modest understanding & control
      this.applyDiminishingMasteryGain(pState, 0.9);
      pState.powerControl = Math.min(100, Number((pState.powerControl + 1.0).toFixed(2)));
    }

    if (environmentTag) {
      this.recordEnvironmentalExposure(state, environmentTag);
    }
    ledger.lastUpdatedWorldMonth = worldMonth;
  }

  /**
   * Records real skill/power application outcomes from choice events or combat actions.
   */
  public static recordSkillApplicationOutcome(
    state: GameState,
    succeeded: boolean,
    decisionTag?: string
  ): void {
    const pState = this.ensurePhase98AState(state);
    const char = state.character;
    const worldMonth = state.worldMonth ?? state.tick ?? 0;

    if (!char.alive || !char.awakened || char.powerUsageStatus === 'LOST') {
      return;
    }

    const ledger = pState.experienceLedger;
    if (succeeded) {
      ledger.skillSuccessCount += 1;
      this.applyDiminishingMasteryGain(pState, 1.3);
      pState.powerControl = Math.min(100, Number((pState.powerControl + 1.1).toFixed(2)));
    } else {
      ledger.skillFailureCount += 1;
      this.applyDiminishingMasteryGain(pState, 0.5);
      pState.powerControl = Math.min(100, Number((pState.powerControl + 0.7).toFixed(2)));
    }

    if (decisionTag) {
      this.recordLifeDecisionTag(state, decisionTag);
    }
    ledger.lastUpdatedWorldMonth = worldMonth;
  }

  public static recordEnvironmentalExposure(state: GameState, tag: string): void {
    const pState = this.ensurePhase98AState(state);
    const trimmed = tag.trim();
    if (!trimmed) return;
    if (!pState.experienceLedger.environmentalExposures.includes(trimmed)) {
      pState.experienceLedger.environmentalExposures.push(trimmed);
      if (pState.experienceLedger.environmentalExposures.length > MAX_ENVIRONMENTAL_TAGS) {
        pState.experienceLedger.environmentalExposures.shift();
      }
    }
  }

  public static recordLifeDecisionTag(state: GameState, tag: string): void {
    const pState = this.ensurePhase98AState(state);
    const trimmed = tag.trim();
    if (!trimmed) return;
    if (!pState.experienceLedger.lifeDecisionTags.includes(trimmed)) {
      pState.experienceLedger.lifeDecisionTags.push(trimmed);
      if (pState.experienceLedger.lifeDecisionTags.length > MAX_DECISION_TAGS) {
        pState.experienceLedger.lifeDecisionTags.shift();
      }
    }
  }

  /**
   * Checks a world flag against live GameState (e.g., Hunter First Gate).
   */
  private static hasRequiredWorldFlag(state: GameState, flag: string): boolean {
    if (flag === 'firstGateOpened') {
      return Boolean(
        state.world.firstGateOpened ||
          state.worldMilestones?.firstGateTriggered ||
          state.storyFlags['firstGateOpened'] ||
          state.storyFlags['first_gate_opened'] ||
          (state.world.activeGates && state.world.activeGates.length > 0)
      );
    }
    return Boolean(state.storyFlags[flag] || state.storyMemory?.flags?.[flag]);
  }

  /**
   * Evaluates Breakthrough success probability honestly from mastery, control,
   * affinity, real experience surplus, and physical/mental health.
   */
  public static calculateBreakthroughSuccessChance(
    state: GameState,
    def: PowerEvolutionDefinition
  ): number {
    const pState = this.ensurePhase98AState(state);
    const char = state.character;
    const ledger = pState.experienceLedger;

    let chance = 46;
    // Mastery surplus
    chance += Math.min(22, Math.max(-15, (pState.powerMastery - def.requiredMastery) * 0.9));
    // Control & Affinity
    chance += Math.round((pState.powerControl - 40) * 0.35);
    chance += Math.round((pState.powerAffinityScore - 50) * 0.25);

    // Experience depth bonus
    const expDepth =
      ledger.trainingMonths * 0.6 +
      ledger.missionSuccessCount * 2.5 +
      ledger.skillSuccessCount * 1.2 +
      ledger.researchMonths * 0.8 +
      ledger.mentorMonths * 1.0;
    chance += Math.min(14, Math.round(expDepth * 0.35));

    // Physical & mental readiness penalties
    if (char.stats.hp < 60) chance -= 14;
    else if (char.stats.hp >= 85) chance += 4;

    if (char.stats.stress > 70) chance -= 14;
    else if (char.stats.stress < 30) chance += 4;

    if ((char.activeInjuries || []).length > 0) {
      chance -= Math.min(18, (char.activeInjuries || []).length * 8);
    }

    // Clamp to honest realistic range (15% - 92%): never guaranteed 100%, never hopeless if eligible
    return Math.max(15, Math.min(92, Math.round(chance)));
  }

  /**
   * Checks full eligibility for a Power Evolution node, enforcing:
   * - World & awakened power match
   * - Acyclic parent evolution requirements
   * - Mutually exclusive branches
   * - Non-repeatable unlocking (prevents infinite bonus loops)
   * - Mastery, skills, attributes, real experience ledger, world flags, cost, cooldown
   */
  public static evaluateEvolutionEligibility(
    state: GameState,
    evolutionId: string
  ): PowerEvolutionEligibilityResult {
    const pState = this.ensurePhase98AState(state);
    const char = state.character;
    const def = getPowerEvolutionById(evolutionId);
    const worldMonth = state.worldMonth ?? state.tick ?? 0;

    if (!def) {
      return {
        evolutionId,
        eligible: false,
        alreadyUnlocked: false,
        blockedByExclusiveBranch: false,
        exclusiveConflictIds: [],
        missingReasonsThai: ['ไม่พบข้อมูลเส้นทางวิวัฒนาการพลังนี้'],
        estimatedSuccessChancePct: 0
      };
    }

    const alreadyUnlocked = pState.unlockedEvolutionIds.includes(def.id);
    const exclusiveConflictIds = def.mutuallyExclusiveBranches.filter((bId) =>
      pState.unlockedEvolutionIds.includes(bId)
    );
    const blockedByExclusiveBranch = exclusiveConflictIds.length > 0;
    const missingReasonsThai: string[] = [];

    if (alreadyUnlocked) {
      missingReasonsThai.push('วิวัฒนาการแนวทางนี้สำเร็จแล้ว ไม่สามารถทำซ้ำได้');
    }

    if (blockedByExclusiveBranch) {
      const conflictNames = exclusiveConflictIds
        .map((id) => getPowerEvolutionById(id)?.nameTh || id)
        .join(', ');
      missingReasonsThai.push(`ขัดแย้งกับแนวทางเฉพาะที่เลือกไปแล้ว (${conflictNames})`);
    }

    if (def.world !== 'both' && def.world !== char.world) {
      missingReasonsThai.push('ไม่ตรงกับกฎเกณฑ์ของโลกปัจจุบัน');
    }

    const activePowerId = this.getActivePowerId(char);
    if (!char.awakened || !activePowerId) {
      missingReasonsThai.push('ตัวละครยังไม่ตื่นรู้พลังหรือยังไม่ได้รับพร');
    } else if (char.powerUsageStatus === 'LOST' || char.powerUsageStatus === 'SEALED') {
      missingReasonsThai.push('พลังอยู่ในสถานะถูกผนึกหรือสูญหาย');
    } else if (!def.parentPowerIds.includes(activePowerId)) {
      missingReasonsThai.push('ไม่สอดคล้องกับพลังตั้งต้นของตัวละคร');
    }

    // Parent Evolution Prerequisite (DAG Tier 2+)
    if (def.parentEvolutionIds && def.parentEvolutionIds.length > 0) {
      const hasAnyParent = def.parentEvolutionIds.some((pid) =>
        pState.unlockedEvolutionIds.includes(pid)
      );
      if (!hasAnyParent) {
        const parentNames = def.parentEvolutionIds
          .map((pid) => getPowerEvolutionById(pid)?.nameTh || pid)
          .join(' หรือ ');
        missingReasonsThai.push(`ต้องผ่านวิวัฒนาการขั้นก่อนหน้า (${parentNames})`);
      }
    }

    // World flags
    for (const flag of def.requiredWorldFlags) {
      if (!this.hasRequiredWorldFlag(state, flag)) {
        if (flag === 'firstGateOpened') {
          missingReasonsThai.push('เหตุการณ์ First Gate ของโลกยังไม่เกิดขึ้น');
        } else {
          missingReasonsThai.push(`เงื่อนไขของโลกยังไม่ครบ (${flag})`);
        }
      }
    }

    // Mastery
    if (pState.powerMastery < def.requiredMastery) {
      missingReasonsThai.push(
        `ต้องการความชำนาญพลังอย่างน้อย ${def.requiredMastery} (ปัจจุบัน ${Math.round(pState.powerMastery)})`
      );
    }

    // Required Skills
    for (const reqSkill of def.requiredSkills) {
      const owned = (char.skills || []).find((s) => s.id === reqSkill.skillId);
      if (!owned || owned.level < reqSkill.minLevel) {
        const skillDef = getSkillById(reqSkill.skillId);
        missingReasonsThai.push(
          `ต้องการสกิล ${skillDef?.name || reqSkill.skillId} ระดับ ${reqSkill.minLevel} ขึ้นไป`
        );
      }
    }

    // Required Attributes
    for (const [statKey, minVal] of Object.entries(def.requiredAttributes) as Array<
      [CoreTrainableStat, number]
    >) {
      if (typeof minVal === 'number' && char.stats[statKey] < minVal) {
        missingReasonsThai.push(
          `ต้องการ ${STAT_LABELS_TH[statKey]} อย่างน้อย ${minVal} (ปัจจุบัน ${Math.round(char.stats[statKey])})`
        );
      }
    }

    // Required Real Experience (Section 5 — NEVER bypassed by age!)
    const exp = pState.experienceLedger;
    const reqExp = def.requiredExperience;
    if (reqExp.minTrainingMonths && exp.trainingMonths < reqExp.minTrainingMonths) {
      missingReasonsThai.push(
        `ต้องการประสบการณ์ฝึกฝนจริงอย่างน้อย ${reqExp.minTrainingMonths} เดือน (ปัจจุบัน ${exp.trainingMonths} เดือน)`
      );
    }
    if (reqExp.minMissionCount && exp.missionCount < reqExp.minMissionCount) {
      missingReasonsThai.push(
        `ต้องการประสบการณ์ภารกิจจริงอย่างน้อย ${reqExp.minMissionCount} ครั้ง (ปัจจุบัน ${exp.missionCount} ครั้ง)`
      );
    }
    if (
      reqExp.minMissionSuccessCount &&
      exp.missionSuccessCount < reqExp.minMissionSuccessCount
    ) {
      missingReasonsThai.push(
        `ต้องการภารกิจที่สำเร็จจริงอย่างน้อย ${reqExp.minMissionSuccessCount} ครั้ง (ปัจจุบัน ${exp.missionSuccessCount} ครั้ง)`
      );
    }
    if (reqExp.minSkillSuccessCount && exp.skillSuccessCount < reqExp.minSkillSuccessCount) {
      missingReasonsThai.push(
        `ต้องการการใช้พลังสำเร็จในสถานการณ์จริงอย่างน้อย ${reqExp.minSkillSuccessCount} ครั้ง (ปัจจุบัน ${exp.skillSuccessCount} ครั้ง)`
      );
    }
    if (reqExp.minSkillFailureCount && exp.skillFailureCount < reqExp.minSkillFailureCount) {
      missingReasonsThai.push(
        `ต้องการบทเรียนจากความล้มเหลวอย่างน้อย ${reqExp.minSkillFailureCount} ครั้ง`
      );
    }
    if (reqExp.minResearchMonths && exp.researchMonths < reqExp.minResearchMonths) {
      missingReasonsThai.push(
        `ต้องการประสบการณ์วิจัยศาสตร์พลังอย่างน้อย ${reqExp.minResearchMonths} เดือน (ปัจจุบัน ${exp.researchMonths} เดือน)`
      );
    }
    if (reqExp.minMentorMonths && exp.mentorMonths < reqExp.minMentorMonths) {
      missingReasonsThai.push(
        `ต้องการประสบการณ์ฝึกสอน/ถ่ายทอดวิชาอย่างน้อย ${reqExp.minMentorMonths} เดือน (ปัจจุบัน ${exp.mentorMonths} เดือน)`
      );
    }
    if (reqExp.requiredCareerDomain && reqExp.minCareerDomainMonths) {
      const actualMonths = exp.careerDomainMonths[reqExp.requiredCareerDomain] || 0;
      if (actualMonths < reqExp.minCareerDomainMonths) {
        missingReasonsThai.push(
          `ต้องการประสบการณ์${CAREER_DOMAIN_LABELS_TH[reqExp.requiredCareerDomain]}อย่างน้อย ${reqExp.minCareerDomainMonths} เดือน (ปัจจุบัน ${actualMonths} เดือน)`
        );
      }
    }
    if (
      reqExp.requiredEnvironmentTag &&
      !exp.environmentalExposures.includes(reqExp.requiredEnvironmentTag)
    ) {
      missingReasonsThai.push(
        `ยังไม่มีประสบการณ์ในสภาพแวดล้อมเฉพาะทาง (${reqExp.requiredEnvironmentTag})`
      );
    }
    if (
      reqExp.requiredLifeDecisionTag &&
      !exp.lifeDecisionTags.includes(reqExp.requiredLifeDecisionTag)
    ) {
      missingReasonsThai.push(
        `ยังไม่มีการตัดสินใจชีวิตที่สอดคล้องกับแนวทางนี้`
      );
    }

    // Cost & Cooldown
    const availableFunds = state.personalFinances?.cash ?? char.stats.money ?? 0;
    const currencyLabel =
      state.personalFinances?.currencyName || (char.world === 'isekai' ? 'เหรียญทอง' : 'เครดิต');
    if (availableFunds < def.evolutionCost.currencyCost) {
      missingReasonsThai.push(
        `ต้องการทรัพยากร/ทุนทรัพย์อย่างน้อย ${def.evolutionCost.currencyCost.toLocaleString()} ${currencyLabel}`
      );
    }
    const monthsSinceLastAttempt = worldMonth - pState.lastBreakthroughAttemptWorldMonth;
    if (monthsSinceLastAttempt < def.evolutionCost.cooldownMonths) {
      const remaining = def.evolutionCost.cooldownMonths - monthsSinceLastAttempt;
      missingReasonsThai.push(
        `ร่างกายและพลังยังต้องพักฟื้นจากการก้าวข้ามครั้งก่อนอีก ${remaining} เดือน`
      );
    }

    const eligible = missingReasonsThai.length === 0;
    const estimatedSuccessChancePct = alreadyUnlocked || blockedByExclusiveBranch
      ? 0
      : this.calculateBreakthroughSuccessChance(state, def);

    return {
      evolutionId: def.id,
      eligible,
      alreadyUnlocked,
      blockedByExclusiveBranch,
      exclusiveConflictIds,
      missingReasonsThai,
      estimatedSuccessChancePct
    };
  }

  /**
   * Lists all Power Evolution definitions relevant to the character's current power & world,
   * paired with live eligibility results.
   */
  public static getAvailablePowerEvolutions(state: GameState): Array<{
    definition: PowerEvolutionDefinition;
    eligibility: PowerEvolutionEligibilityResult;
  }> {
    this.ensurePhase98AState(state);
    const char = state.character;
    const activePowerId = this.getActivePowerId(char);
    if (!activePowerId) return [];

    return POWER_EVOLUTION_CATALOG.filter(
      (evo) =>
        (evo.world === 'both' || evo.world === char.world) &&
        evo.parentPowerIds.includes(activePowerId)
    ).map((definition) => ({
      definition,
      eligibility: this.evaluateEvolutionEligibility(state, definition.id)
    }));
  }

  /**
   * Section 6: Breakthrough System
   * Executes a deterministic Breakthrough attempt with 4 authentic outcomes:
   * - SUCCESS: unlocks evolution, grants unlockedSkills, increases mastery/control, NEVER changes Certified Rank
   * - PARTIAL_PROGRESS: advances mastery/control insight without unlocking or causing injury
   * - FAILED: spends cost without mandatory injury or power loss
   * - SETBACK: only when physical/stress/control risk is elevated; proportional temporary strain
   */
  public static attemptPowerBreakthrough(
    state: GameState,
    evolutionId: string,
    rng: SeededRNG
  ): PowerBreakthroughAttemptResult {
    const pState = this.ensurePhase98AState(state);
    const char = state.character;
    const def = getPowerEvolutionById(evolutionId);

    if (!def) {
      return {
        attempted: false,
        evolutionId,
        evolutionNameTh: evolutionId,
        messageThai: 'ไม่พบแนวทางวิวัฒนาการพลังที่ระบุ',
        unlockedSkills: [],
        certifiedRankUnchanged: true
      };
    }

    const eligibility = this.evaluateEvolutionEligibility(state, evolutionId);
    if (!eligibility.eligible) {
      return {
        attempted: false,
        evolutionId: def.id,
        evolutionNameTh: def.nameTh,
        messageThai: eligibility.missingReasonsThai[0] || 'ยังไม่ผ่านเงื่อนไขในการก้าวข้ามขีดจำกัด',
        unlockedSkills: [],
        certifiedRankUnchanged: true
      };
    }

    const worldMonth = state.worldMonth ?? state.tick ?? 0;
    const ageYears = Math.floor(char.ageMonths / 12);
    const ageMonths = char.ageMonths % 12;

    // Deduct evolution resource & stress cost and stamp cooldown immediately (anti-spam)
    char.stats.money = Math.max(0, (char.stats.money ?? 0) - def.evolutionCost.currencyCost);
    if (state.personalFinances) {
      state.personalFinances.cash = Math.max(
        0,
        state.personalFinances.cash - def.evolutionCost.currencyCost
      );
    }
    char.stats.stress = Math.min(100, char.stats.stress + def.evolutionCost.stressCost);
    pState.lastBreakthroughAttemptWorldMonth = worldMonth;

    const masteryBefore = pState.powerMastery;
    const successChance = eligibility.estimatedSuccessChancePct;

    // Evaluate risk-proportional setback chance (ONLY elevated when stressed, injured, low HP, or low control)
    const elevatedRisk =
      char.stats.hp < 60 ||
      char.stats.stress > 68 ||
      (char.activeInjuries || []).length > 0 ||
      pState.powerControl < 38;
    const setbackBandPct = elevatedRisk ? 14 : 0;
    const partialBandPct = Math.min(28, Math.max(12, Math.round((100 - successChance) * 0.45)));

    const roll = rng.nextInt(1, 100);
    let outcome: BreakthroughOutcomeCode;
    if (roll <= successChance) {
      outcome = 'SUCCESS';
    } else if (roll <= successChance + partialBandPct) {
      outcome = 'PARTIAL_PROGRESS';
    } else if (roll > 100 - setbackBandPct) {
      outcome = 'SETBACK';
    } else {
      outcome = 'FAILED';
    }

    let powerControlDelta = 0;
    let injuryCaused = false;
    const newlyUnlockedSkills: string[] = [];
    let summaryThai = '';

    if (outcome === 'SUCCESS') {
      pState.unlockedEvolutionIds.push(def.id);
      pState.activeEvolutionBranchIds.push(def.id);
      if (!pState.discoveredEvolutionIds.includes(def.id)) {
        pState.discoveredEvolutionIds.push(def.id);
      }

      const masteryGain = Math.min(6, Math.max(3, Math.round(5 - def.tier)));
      pState.powerMastery = Math.min(100, Number((pState.powerMastery + masteryGain).toFixed(2)));
      powerControlDelta = 5;
      pState.powerControl = Math.min(100, Number((pState.powerControl + powerControlDelta).toFixed(2)));

      // Unlock associated skills cleanly if not already learned
      for (const skillId of def.unlockedSkills) {
        const alreadyHas = char.skills.some((s) => s.id === skillId);
        if (!alreadyHas) {
          const skillDef = getSkillById(skillId);
          if (skillDef) {
            char.skills.push({
              id: skillDef.id,
              level: 1,
              exp: 0,
              mastery: 12,
              status: 'LEARNED',
              acquiredVia: 'SKILL_EVENT',
              acquiredAtTick: state.tick
            });
            newlyUnlockedSkills.push(skillDef.id);
          }
        }
      }

      summaryThai = `ก้าวข้ามขีดจำกัดสำเร็จ! วิวัฒนาการพลังสู่แนวทาง "${def.nameTh}" (ความชำนาญ ${Math.round(pState.powerMastery)}/100) — ระดับแรงก์รับรองยังคงต้องผ่านการประเมินตามระเบียบของโลก`;
    } else if (outcome === 'PARTIAL_PROGRESS') {
      const partialMasteryGain = 2.5;
      pState.powerMastery = Math.min(
        100,
        Number((pState.powerMastery + partialMasteryGain).toFixed(2))
      );
      powerControlDelta = 3.5;
      pState.powerControl = Math.min(100, Number((pState.powerControl + powerControlDelta).toFixed(2)));
      summaryThai = `ก้าวข้ามขีดจำกัดสู่ "${def.nameTh}" มีความคืบหน้าบางส่วน — เข้าใจโครงสร้างพลังลึกซึ้งขึ้น (+ความชำนาญและ+การควบคุม) โดยไม่เกิดอาการบาดเจ็บ`;
    } else if (outcome === 'FAILED') {
      powerControlDelta = 0.5;
      pState.powerControl = Math.min(100, Number((pState.powerControl + powerControlDelta).toFixed(2)));
      summaryThai = `ความพยายามก้าวข้ามขีดจำกัดสู่ "${def.nameTh}" ยังไม่บรรลุผลในครั้งนี้ แต่ควบคุมพลังกลับมาได้อย่างปลอดภัยโดยไม่บาดเจ็บ`;
    } else {
      // SETBACK — proportional to elevated risk, never deletes base power
      injuryCaused = true;
      powerControlDelta = -2;
      pState.powerControl = Math.max(5, Number((pState.powerControl + powerControlDelta).toFixed(2)));
      char.stats.hp = Math.max(20, char.stats.hp - 12);
      char.stats.stress = Math.min(100, char.stats.stress + 8);
      if (!Array.isArray(char.activeInjuries)) char.activeInjuries = [];
      char.activeInjuries.push({
        id: `inj_bt_${worldMonth}_${def.id}`,
        name: 'อาการอ่อนล้าของเส้นทางพลัง (Breakthrough Strain)',
        severity: 'Minor Injury',
        monthsRemaining: 2,
        trainingPenaltyPct: 12,
        missionPowerPenalty: 6,
        acquiredAtAgeYears: ageYears,
        source: `ความพยายามก้าวข้ามขีดจำกัด: ${def.nameTh}`
      });
      summaryThai = `เกิดภาวะติดขัดระหว่างก้าวข้ามขีดจำกัดสู่ "${def.nameTh}" เนื่องจากสภาพร่างกายหรือความเครียดสะสม ทำให้เส้นทางพลังอ่อนล้าชั่วคราว 2 เดือน`;
    }

    const record: PowerBreakthroughRecord = {
      id: `bt_${worldMonth}_${pState.breakthroughHistory.length + 1}`,
      worldMonth,
      ageYears,
      targetEvolutionId: def.id,
      targetEvolutionNameTh: def.nameTh,
      outcome,
      masteryBefore: Math.round(masteryBefore * 100) / 100,
      masteryAfter: Math.round(pState.powerMastery * 100) / 100,
      powerControlDelta,
      injuryCaused,
      summaryThai
    };

    pState.breakthroughHistory.unshift(record);
    if (pState.breakthroughHistory.length > MAX_BREAKTHROUGH_HISTORY) {
      pState.breakthroughHistory.length = MAX_BREAKTHROUGH_HISTORY;
    }

    // Record into life log transparently
    state.lifeLog.unshift({
      id: `log_p98a_bt_${worldMonth}_${pState.breakthroughHistory.length}`,
      tick: state.tick,
      ageYears,
      ageMonths,
      category: 'milestone',
      eventTypeTag: 'วิวัฒนาการพลังและก้าวข้ามขีดจำกัด',
      title: `ก้าวข้ามขีดจำกัด: ${def.nameTh}`,
      outcomeText: summaryThai,
      impactList: [
        `ผลลัพธ์: ${outcome}`,
        `ความชำนาญพลัง: ${Math.round(masteryBefore)} -> ${Math.round(pState.powerMastery)}`,
        ...(newlyUnlockedSkills.length > 0
          ? [`ปลดล็อกสกิลใหม่: ${newlyUnlockedSkills.map((id) => getSkillById(id)?.name || id).join(', ')}`]
          : [])
      ],
      detail: summaryThai
    });

    return {
      attempted: true,
      outcome,
      evolutionId: def.id,
      evolutionNameTh: def.nameTh,
      messageThai: summaryThai,
      record,
      unlockedSkills: newlyUnlockedSkills,
      certifiedRankUnchanged: true
    };
  }
}
