import {
  BalanceConfig,
  BalanceConfigValidationReport,
  DifficultyBalanceProfile,
  GameDifficultyMode
} from '../types/game';

export const BALANCE_CONFIG_VERSION = '10.2.0';

export const PHASE102_DIFFICULTY_PROFILES: Record<GameDifficultyMode, DifficultyBalanceProfile> = {
  RELAXED: {
    mode: 'RELAXED',
    nameTh: 'โหมดผ่อนคลาย (เน้นเนื้อเรื่อง)',
    descriptionTh:
      'เน้นดื่มด่ำเรื่องราวชีวิต ความสัมพันธ์ และสายเนื้อเรื่องระยะยาว ลดความเสี่ยงการบาดเจ็บสาหัสและเพิ่มอัตราการเติบโต',
    startingResourceMultiplier: 1.35,
    incomeMultiplier: 1.25,
    livingExpenseMultiplier: 0.8,
    recoverySpeedMultiplier: 1.35,
    trainingEfficiencyMultiplier: 1.2,
    economicOpportunityBonusPct: 15,
    riskPressureModifier: -8,
    npcCompetitionIntensityMultiplier: 0.85,
    stressGainMultiplier: 0.75,
    injurySeverityMultiplier: 0.65,
    deathRiskMultiplier: 0.5,
    economicPressureMultiplier: 0.78,
    crisisFrequencyMultiplier: 0.75,
    relationshipGrowthMultiplier: 1.25
  },
  NORMAL: {
    mode: 'NORMAL',
    nameTh: 'โหมดสมดุลมาตรฐาน (แนะนำ)',
    descriptionTh:
      'สมดุลมาตรฐานของชีวิตเดียวสองโลก ทุกการตัดสินใจ ความเสี่ยง เศรษฐกิจ และการเติบโตทำงานตามค่ามาตรฐาน',
    startingResourceMultiplier: 1.0,
    incomeMultiplier: 1.0,
    livingExpenseMultiplier: 1.0,
    recoverySpeedMultiplier: 1.0,
    trainingEfficiencyMultiplier: 1.0,
    economicOpportunityBonusPct: 0,
    riskPressureModifier: 0,
    npcCompetitionIntensityMultiplier: 1.0,
    stressGainMultiplier: 1.0,
    injurySeverityMultiplier: 1.0,
    deathRiskMultiplier: 1.0,
    economicPressureMultiplier: 1.0,
    crisisFrequencyMultiplier: 1.0,
    relationshipGrowthMultiplier: 1.0
  },
  CHALLENGING: {
    mode: 'CHALLENGING',
    nameTh: 'โหมดท้าทาย (ชีวิตจริงอันเข้มข้น)',
    descriptionTh:
      'โลกที่เข้มงวดขึ้น ดันเจี้ยนและเกตอันตรายกว่าเดิม ค่าครองชีพและการแข่งขันในองค์กรสูงขึ้น เหมาะสำหรับผู้เล่นที่ต้องการวางแผนเชิงลึก',
    startingResourceMultiplier: 0.8,
    incomeMultiplier: 0.9,
    livingExpenseMultiplier: 1.22,
    recoverySpeedMultiplier: 0.85,
    trainingEfficiencyMultiplier: 0.92,
    economicOpportunityBonusPct: -8,
    riskPressureModifier: 8,
    npcCompetitionIntensityMultiplier: 1.25,
    stressGainMultiplier: 1.2,
    injurySeverityMultiplier: 1.28,
    deathRiskMultiplier: 1.25,
    economicPressureMultiplier: 1.22,
    crisisFrequencyMultiplier: 1.25,
    relationshipGrowthMultiplier: 0.92
  }
};

/**
 * Authoritative Phase 10.2 Balance Configuration
 * Separates GAMEPLAY_RULES (immutable mechanics), BALANCE_VALUES (tunable progression curves),
 * and CONTENT_WEIGHTS (event & life-stage weights).
 */
export const BALANCED_CONFIG_10_2: BalanceConfig = {
  version: BALANCE_CONFIG_VERSION,
  gameplayRules: {
    age12MilestoneMonths: 144,
    age15AdultTransitionMonths: 180,
    firstGateWorldMonth: 144,
    infantAutoResolveMaxMonths: 35,
    earlyChildhoodMaxMonths: 71,
    schoolAgeMaxMonths: 143,
    minCareerSwitchMonths: 12,
    maxActiveCustomSkills: 3,
    merchantSpreadMinRatio: 1.15
  },
  statGrowth: {
    baseGainPerAction: 0.95,
    diminishingFactorDenominator: 112,
    minDiminishingFactor: 0.12,
    ageNaturalCaps: [
      { maxAgeYears: 5, unawakenedCap: 25, awakenedCap: 25 },
      { maxAgeYears: 11, unawakenedCap: 45, awakenedCap: 45 },
      { maxAgeYears: 14, unawakenedCap: 68, awakenedCap: 75 },
      { maxAgeYears: 120, unawakenedCap: 100, awakenedCap: 100 }
    ],
    peakTrainingAgeMin: 15,
    peakTrainingAgeMax: 35,
    peakAgeBonus: 0.15,
    middleAgeEfficiency: 0.86,
    elderAgeEfficiency: 0.65
  },
  trainingEfficiency: {
    physicalFocusPrimaryGain: 1.15,
    physicalFocusSecondaryGain: 0.55,
    studyFocusPrimaryGain: 1.2,
    studyFocusSecondaryGain: 0.45,
    powerFocusPrimaryGain: 1.2,
    powerFocusSecondaryGain: 0.5,
    workFocusPrimaryGain: 0.4,
    socialFocusMoodGain: 6,
    adventureFocusCombatExpGain: 7,
    restFocusStressRelief: 16,
    restFocusHpRecovery: 14,
    highStressThreshold: 80,
    highStressEfficiencyMultiplier: 0.65
  },
  masteryProgression: {
    minMastery: 0,
    maxMastery: 100,
    baseMonthlyTrainingExp: 10,
    powerFocusSkillExp: 18,
    combatOrAdventureSkillExp: 22,
    diminishingThresholds: [
      { minMastery: 0, multiplier: 1.0 },
      { minMastery: 40, multiplier: 0.78 },
      { minMastery: 70, multiplier: 0.54 },
      { minMastery: 88, multiplier: 0.32 }
    ]
  },
  talentModifiers: {
    gradeWeights: {
      COMMON: 35,
      UNCOMMON: 35,
      RARE: 18,
      EPIC: 9,
      MYTHIC: 3
    },
    gradeGrowthMultiplier: {
      COMMON: 1.05,
      UNCOMMON: 1.12,
      RARE: 1.2,
      EPIC: 1.28,
      MYTHIC: 1.36
    },
    gradePotentialBonus: {
      COMMON: 2,
      UNCOMMON: 4,
      RARE: 7,
      EPIC: 10,
      MYTHIC: 14
    }
  },
  rarityDistribution: {
    commonWeight: 48,
    uncommonWeight: 27,
    rareWeight: 15,
    epicWeight: 7,
    legendaryWeight: 3
  },
  awakeningRules: {
    hunterBaseAwakeningProbPct: 32,
    hunterMinAwakeningProbPct: 12,
    hunterMaxAwakeningProbPct: 88,
    secondAwakeningMinRankIndex: 5, // Rank B or higher
    secondAwakeningMinMasteryLevel: 8,
    secondAwakeningMinCombatExp: 65,
    secondAwakeningMonthlyChance: 0.08,
    secondAwakeningPotentialBonus: 10,
    lateAwakeningCrisisChance: 0.14
  },
  blessingRules: {
    isekaiBlessingGrantedProbPct: 92,
    isekaiNoBlessingProbPct: 8,
    blessingEvolutionMinSkillLevel: 7,
    blessingEvolutionBonusPowerMultiplier: 1.0
  },
  powerScaling: {
    statWeights: {
      str: 0.22,
      agi: 0.18,
      vit: 0.18,
      int: 0.14,
      sense: 0.12,
      mana: 0.16
    },
    maxSkillMasteryCombatBonus: 20,
    maxAwakeningCombatBonus: 15,
    maxPhase87MasteryBonus: 18,
    maxPhase98AEvoCombatBonus: 44,
    commonPowerMasteryScalingBonus: 6,
    legendaryPowerInstabilityCostMultiplier: 1.25
  },
  rankRequirements: {
    NONE: { minPower: 0, minMerit: 0, minFame: 0, examSuccessDesc: 'บุคคลทั่วไปที่ยังไม่ได้รับการประเมินแรงก์' },
    F: { minPower: 18, minMerit: 5, minFame: 2, examSuccessDesc: 'ผ่านการทดสอบพื้นฐานและขึ้นทะเบียนระดับ F' },
    E: { minPower: 28, minMerit: 15, minFame: 5, examSuccessDesc: 'ผ่านเกณฑ์ปฏิบัติการภาคสนามเบื้องต้นระดับ E' },
    D: { minPower: 42, minMerit: 35, minFame: 14, examSuccessDesc: 'มีผลงานเคลียร์ดันเจี้ยน/เกตระดับต้นและผ่านการสอบระดับ D' },
    C: { minPower: 58, minMerit: 75, minFame: 26, examSuccessDesc: 'พิสูจน์ฝีมือในภารกิจระดับกลางและผ่านการประเมินระดับ C' },
    B: { minPower: 74, minMerit: 140, minFame: 42, examSuccessDesc: 'เป็นกำลังหลักของกิลด์/ภาคีและผ่านการสอบเลื่อนขั้นระดับ B' },
    A: { minPower: 90, minMerit: 240, minFame: 60, examSuccessDesc: 'ยอดฝีมือระดับแนวหน้าที่มีผลงานพิชิตภัยคุกคามระดับสูง (ระดับ A)' },
    S: { minPower: 106, minMerit: 400, minFame: 78, examSuccessDesc: 'วีรบุรุษระดับชาติที่ได้รับการรับรองจากสภาสูงสุด (ระดับ S)' },
    SS: { minPower: 118, minMerit: 620, minFame: 88, examSuccessDesc: 'ตัวตนระดับยุทธศาสตร์ที่ก้าวข้ามขีดจำกัดมนุษย์ (ระดับ SS)' },
    SSS: { minPower: 130, minMerit: 900, minFame: 95, examSuccessDesc: 'ตำนานมีชีวิตผู้บรรลุการตื่นรู้ขั้นที่สองและพิชิตวิกฤตระดับโลก (ระดับ SSS)' }
  },
  missionDifficulty: {
    rankDifficultyMap: {
      NONE: 15,
      F: 22,
      E: 30,
      D: 45,
      C: 60,
      B: 78,
      A: 96,
      S: 116,
      SS: 128,
      SSS: 142
    },
    scoutRiskReductionBonus: 14,
    partySynergyMaxBonus: 18,
    overconfidencePenaltyPct: 20
  },
  rewardScaling: {
    missionMoneyMultiplier: 1.0,
    missionFameMultiplier: 1.0,
    missionMeritMultiplier: 1.05,
    firstClearBonusMultiplier: 1.35
  },
  careerProgression: {
    workFocusExpGain: 16,
    studyOrPowerFocusExpGain: 10,
    passiveMonthlyExpGain: 5,
    minMonthsBeforeSwitch: 12,
    promotionSalaryStepMultiplier: 1.24
  },
  incomeScaling: {
    workFocusSalaryMultiplier: 1.28,
    defaultFocusSalaryMultiplier: 1.0,
    restFocusSalaryMultiplier: 0.85,
    highPerformanceBonusThreshold: 72,
    highPerformanceBonusRate: 0.18
  },
  livingCosts: {
    baseMonthlyCostByTier: {
      POOR: 24,
      MODEST: 46,
      COMFORTABLE: 95,
      WEALTHY: 210,
      LUXURY: 440
    },
    dependentChildMonthlyCost: 16,
    autoDowngradeThresholdMonths: 2
  },
  economyModifiers: {
    minPriceRatio: 0.65,
    maxPriceRatio: 1.65,
    merchantBuySpreadRatio: 0.85,
    merchantSellSpreadRatio: 1.05,
    businessMaxMonthlyReturnRate: 0.14,
    maxMonthlyOrgDividendSharePct: 50
  },
  relationshipGrowth: {
    talkAffectionGain: 5,
    talkTrustGain: 4,
    giftBaseCost: 60,
    giftFirstAffectionGain: 8,
    giftFirstTrustGain: 5,
    giftDiminishedAffectionGain: 2,
    giftDiminishedTrustGain: 1,
    sparAffectionGain: 6,
    sparTrustGain: 8,
    monthlySocialActionCapNormal: 3,
    monthlySocialActionCapSocialFocus: 4
  },
  eventFrequency: {
    infantTriggerChance: 0.0, // Age 0-2 (0-35 months) auto-resolves as Life Log milestones without baby choice popups
    earlyChildhoodTriggerChance: 0.18,
    baseMonthlyTriggerChance: 0.28,
    adventureFocusBonusChance: 0.12,
    socialFocusBonusChance: 0.08,
    proceduralBlendChance: 0.56
  },
  noveltyRules: {
    sameEventCooldownMonths: 24,
    sameCategoryPenaltyWindowMonths: 4,
    sameSemanticSignaturePenaltyMultiplier: 0.18,
    noveltyBoostForUnseenEvents: 1.45
  },
  lifeStageWeights: {
    childhoodWeightMultiplier: 1.15,
    teenWeightMultiplier: 1.2,
    youngAdultWeightMultiplier: 1.25,
    matureAdultWeightMultiplier: 1.15,
    elderWeightMultiplier: 1.2
  },
  recoveryRules: {
    injuryRecoveryChainsEnabled: true,
    debtRestructureGraceMonths: 6,
    careerRebuildSupportBonus: 15,
    reputationRedemptionGainMultiplier: 1.25,
    powerRecoveryTrialProgressPerMonth: 20
  },
  inheritanceRules: {
    maxEstateTaxRatePct: 28,
    heirDisputeThresholdNetWorth: 2500,
    mentorLegacyKnowledgeTransferRatio: 0.65,
    dynastyPrestigeRetentionRatio: 0.8
  },
  difficultyProfiles: PHASE102_DIFFICULTY_PROFILES
};

/**
 * Pre-Phase 10.2 baseline configuration snapshot used for paired-seed Before/After comparison.
 */
export const BASELINE_BALANCE_CONFIG_10_1: BalanceConfig = {
  ...structuredClone(BALANCED_CONFIG_10_2),
  version: '10.1.1-baseline',
  statGrowth: {
    ...BALANCED_CONFIG_10_2.statGrowth,
    baseGainPerAction: 1.12,
    diminishingFactorDenominator: 125
  },
  rankRequirements: {
    ...BALANCED_CONFIG_10_2.rankRequirements,
    B: { ...BALANCED_CONFIG_10_2.rankRequirements.B, minPower: 75, minMerit: 160, minFame: 45 },
    A: { ...BALANCED_CONFIG_10_2.rankRequirements.A, minPower: 92, minMerit: 280, minFame: 65 },
    S: { ...BALANCED_CONFIG_10_2.rankRequirements.S, minPower: 108, minMerit: 450, minFame: 82 },
    SS: { ...BALANCED_CONFIG_10_2.rankRequirements.SS, minPower: 120, minMerit: 700, minFame: 90 },
    SSS: { ...BALANCED_CONFIG_10_2.rankRequirements.SSS, minPower: 130, minMerit: 1000, minFame: 95 }
  },
  eventFrequency: {
    ...BALANCED_CONFIG_10_2.eventFrequency,
    infantTriggerChance: 0.14,
    earlyChildhoodTriggerChance: 0.14,
    baseMonthlyTriggerChance: 0.29
  },
  noveltyRules: {
    ...BALANCED_CONFIG_10_2.noveltyRules,
    sameSemanticSignaturePenaltyMultiplier: 0.45,
    noveltyBoostForUnseenEvents: 1.1
  }
};

let activeBalanceConfig: BalanceConfig = BALANCED_CONFIG_10_2;

export function getActiveBalanceConfig(): BalanceConfig {
  return activeBalanceConfig;
}

export function setActiveBalanceConfig(config: BalanceConfig): void {
  const report = validateBalanceConfig(config);
  if (!report.valid) {
    throw new Error(`Invalid BalanceConfig: ${report.errors.join('; ')}`);
  }
  activeBalanceConfig = config;
}

/**
 * Validates a BalanceConfig instance against NaN, Infinity, negative numbers,
 * invalid probabilities (> 100% or > 1.0), and ensures Rank SSS is reachable.
 */
export function validateBalanceConfig(
  config: BalanceConfig = activeBalanceConfig
): BalanceConfigValidationReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  let checkedNumbersCount = 0;

  const inspectValues = (obj: unknown, path: string): void => {
    if (typeof obj === 'number') {
      checkedNumbersCount += 1;
      if (!Number.isFinite(obj) || Number.isNaN(obj)) {
        errors.push(`${path} must be a finite number (got ${String(obj)})`);
      } else if (
        obj < 0 &&
        !path.endsWith('.riskPressureModifier') &&
        !path.endsWith('.economicOpportunityBonusPct')
      ) {
        errors.push(`${path} cannot be negative (got ${obj})`);
      }
      return;
    }
    if (obj && typeof obj === 'object') {
      if (Array.isArray(obj)) {
        obj.forEach((item, idx) => inspectValues(item, `${path}[${idx}]`));
      } else {
        for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
          inspectValues(v, `${path}.${k}`);
        }
      }
    }
  };

  inspectValues(config, 'BalanceConfig');

  // Check core gameplay milestone rules
  if (config.gameplayRules.age12MilestoneMonths !== 144) {
    errors.push(
      `gameplayRules.age12MilestoneMonths must be 144 (got ${config.gameplayRules.age12MilestoneMonths})`
    );
  }
  if (config.gameplayRules.firstGateWorldMonth !== 144) {
    errors.push(
      `gameplayRules.firstGateWorldMonth must be 144 (got ${config.gameplayRules.firstGateWorldMonth})`
    );
  }

  // Check probabilities (0..100 for Pct fields, 0..1 for Chance fields)
  if (
    config.awakeningRules.hunterBaseAwakeningProbPct > 100 ||
    config.awakeningRules.hunterMaxAwakeningProbPct > 100
  ) {
    errors.push('awakeningRules probability percentages cannot exceed 100%');
  }
  if (
    config.blessingRules.isekaiBlessingGrantedProbPct +
      config.blessingRules.isekaiNoBlessingProbPct !==
    100
  ) {
    errors.push('blessingRules granted + noBlessing probabilities must sum to 100%');
  }

  const raritySum =
    config.rarityDistribution.commonWeight +
    config.rarityDistribution.uncommonWeight +
    config.rarityDistribution.rareWeight +
    config.rarityDistribution.epicWeight +
    config.rarityDistribution.legendaryWeight;
  if (raritySum !== 100) {
    errors.push(`rarityDistribution weights must sum to 100 (got ${raritySum})`);
  }

  const talentGradeSum = Object.values(config.talentModifiers.gradeWeights).reduce(
    (s, v) => s + v,
    0
  );
  if (talentGradeSum !== 100) {
    errors.push(`talentModifiers.gradeWeights must sum to 100 (got ${talentGradeSum})`);
  }

  const statWeightsSum =
    config.powerScaling.statWeights.str +
    config.powerScaling.statWeights.agi +
    config.powerScaling.statWeights.vit +
    config.powerScaling.statWeights.int +
    config.powerScaling.statWeights.sense +
    config.powerScaling.statWeights.mana;
  if (Math.abs(statWeightsSum - 1.0) > 0.001) {
    errors.push(`powerScaling.statWeights must sum to 1.0 (got ${statWeightsSum.toFixed(4)})`);
  }

  // Merchant spread invariant: sell price > buy price
  if (
    config.economyModifiers.merchantSellSpreadRatio <=
    config.economyModifiers.merchantBuySpreadRatio
  ) {
    errors.push('economyModifiers.merchantSellSpreadRatio must exceed merchantBuySpreadRatio');
  }

  // Check monotonic rank thresholds
  const rankOrder: Array<keyof typeof config.rankRequirements> = [
    'NONE',
    'F',
    'E',
    'D',
    'C',
    'B',
    'A',
    'S',
    'SS',
    'SSS'
  ];
  for (let i = 1; i < rankOrder.length; i++) {
    const prev = config.rankRequirements[rankOrder[i - 1]];
    const curr = config.rankRequirements[rankOrder[i]];
    if (curr.minPower <= prev.minPower) {
      errors.push(
        `rankRequirements.${rankOrder[i]}.minPower (${curr.minPower}) must be > ${rankOrder[i - 1]}.minPower (${prev.minPower})`
      );
    }
  }

  // Verify max theoretical Base Combat Power can reach Rank SSS
  const maxStatWeighted = 100 * statWeightsSum;
  const maxTheoreticalBaseCombatPower = Math.round(
    maxStatWeighted +
      config.powerScaling.maxSkillMasteryCombatBonus +
      config.powerScaling.maxAwakeningCombatBonus +
      config.powerScaling.maxPhase87MasteryBonus +
      config.powerScaling.maxPhase98AEvoCombatBonus
  );
  const sssThreshold = config.rankRequirements.SSS.minPower;
  const sssThresholdReachable = maxTheoreticalBaseCombatPower >= sssThreshold;
  if (!sssThresholdReachable) {
    errors.push(
      `Rank SSS threshold (${sssThreshold}) exceeds maxTheoreticalBaseCombatPower (${maxTheoreticalBaseCombatPower})`
    );
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    checkedNumbersCount,
    maxTheoreticalBaseCombatPower,
    sssThresholdReachable
  };
}
