import {
  CustomSkillBalanceBudget,
  CustomSkillCreationAttemptResult,
  CustomSkillCreationDraft,
  CustomSkillCreationOutcome,
  CustomSkillDefinition,
  CustomSkillEffectSelection,
  CustomSkillLimitationId,
  CustomSkillTier,
  CustomSkillValidationResult,
  GameState,
  Phase98BCustomSkillOverview,
  SkillFusionEligibilityView
} from '../types/game';
import {
  CUSTOM_SKILL_EFFECT_HANDLERS,
  CUSTOM_SKILL_LIMITATIONS,
  MAX_ACTIVE_CUSTOM_SKILLS,
  MAX_CUSTOM_SKILL_REFINEMENT_LEVEL,
  MAX_LIMITATION_REBATE_POINTS,
  SKILL_FUSION_RECIPES,
  calculateActiveCustomSkillsEffectsSummary,
  calculateSingleCustomSkillAggregateEffects,
  getSkillFusionRecipeById,
  sanitizeAndValidateTechniqueName
} from '../data/customSkillCatalog';
import { getSkillById } from '../data/skills';
import { getPowerEvolutionById } from '../data/powerEvolutions';
import { SeededRNG } from '../utils/rng';
import { Phase98APowerEvolutionEngine } from './Phase98APowerEvolutionEngine';

const CREATION_COOLDOWN_MONTHS = 3;
const MAX_RESEARCH_INSIGHT_POINTS = 30;
const MAX_CUSTOM_SKILLS_PER_CHARACTER = 12;

export class Phase98BCustomSkillEngine {
  /**
   * Initializes world-level customSkillsRegistry and per-character Phase 9.8B fields.
   * Safe for legacy save migration (zero fabricated skills or insights).
   */
  public static ensurePhase98BState(state: GameState): void {
    const pState = Phase98APowerEvolutionEngine.ensurePhase98AState(state);

    if (!state.customSkillsRegistry || typeof state.customSkillsRegistry !== 'object') {
      state.customSkillsRegistry = {};
    }

    if (!pState.customSkillMasteryById || typeof pState.customSkillMasteryById !== 'object') {
      pState.customSkillMasteryById = {};
    }
    if (!Array.isArray(pState.activeCustomSkillIds)) {
      pState.activeCustomSkillIds = [];
    }
    if (typeof pState.researchInsightPoints !== 'number') {
      pState.researchInsightPoints = 0;
    }
    if (typeof pState.lastSkillCreationWorldMonth !== 'number') {
      pState.lastSkillCreationWorldMonth = -999;
    }
    if (!Array.isArray(pState.discoveredFusionRecipeIds)) {
      pState.discoveredFusionRecipeIds = [];
    }

    // Prune any broken IDs not present in world registry
    pState.customSkillIds = Array.from(
      new Set(pState.customSkillIds.filter((id) => Boolean(state.customSkillsRegistry![id])))
    );
    pState.activeCustomSkillIds = Array.from(
      new Set(
        pState.activeCustomSkillIds.filter(
          (id) => pState.customSkillIds.includes(id) && Boolean(state.customSkillsRegistry![id])
        )
      )
    ).slice(0, MAX_ACTIVE_CUSTOM_SKILLS);

    this.syncCachedActiveEffects(state);
  }

  /**
   * Authoritatively recomputes and caches strictly-capped active custom skill effects
   * directly from state.customSkillsRegistry (anti-tamper & zero circular imports).
   */
  public static syncCachedActiveEffects(state: GameState): void {
    const pState = state.character.powerEvolutionState;
    if (!pState) return;
    pState.cachedActiveCustomSkillEffects = calculateActiveCustomSkillsEffectsSummary(
      pState.activeCustomSkillIds,
      state.customSkillsRegistry,
      state.character.powerUsageStatus
    );
  }

  /**
   * Computes deterministic Balance Budget & Reliability for a custom skill draft.
   * Enforces strict point caps and mandatory limitations on high-output skills.
   */
  public static calculateBalanceBudget(
    state: GameState,
    draft: CustomSkillCreationDraft
  ): CustomSkillBalanceBudget {
    const pState = Phase98APowerEvolutionEngine.ensurePhase98AState(state);

    const masteryPts = Math.floor(pState.powerMastery / 10); // 0..10
    const controlPts = pState.powerControl >= 80 ? 2 : pState.powerControl >= 50 ? 1 : 0;
    const evoPts = Math.min(2, pState.unlockedEvolutionIds.length);
    const verifiedRecipe =
      draft.origin === 'SKILL_FUSION' && draft.fusionRecipeId
        ? getSkillFusionRecipeById(draft.fusionRecipeId)
        : undefined;
    const fusionPts = verifiedRecipe ? 3 : 0;

    // Hard cap prevents runaway budget inflation even at endgame
    let baseMaxPoints = Math.max(
      4,
      Math.min(verifiedRecipe ? 14 : 12, masteryPts + controlPts + evoPts + fusionPts)
    );

    const uniqueLimitations = Array.from(new Set(draft.limitationIds || [])).filter((id) =>
      Boolean(CUSTOM_SKILL_LIMITATIONS[id])
    );
    const rawRebate = uniqueLimitations.reduce(
      (sum, limId) => sum + CUSTOM_SKILL_LIMITATIONS[limId].budgetRebatePoints,
      0
    );
    const limitationRebatePoints = Math.min(MAX_LIMITATION_REBATE_POINTS, rawRebate);

    const seenEffects = new Set<string>();
    let spentPoints = 0;
    for (const sel of draft.effectSelections || []) {
      const handler = CUSTOM_SKILL_EFFECT_HANDLERS[sel.effectType];
      if (!handler || seenEffects.has(sel.effectType)) continue;
      seenEffects.add(sel.effectType);
      const clampedRank = Math.max(1, Math.min(handler.maxRank, Math.round(sel.rank)));
      spentPoints += handler.budgetCostPerRank * clampedRank;
    }

    // Verified curated Skill Fusion recipes gain harmonic synergy efficiency when using their exact curated synergy effects
    if (verifiedRecipe && pState.powerMastery >= verifiedRecipe.requiredPowerMastery) {
      const matchesCuratedEffects =
        (draft.effectSelections || []).length === verifiedRecipe.synergyEffects.length &&
        verifiedRecipe.synergyEffects.every((reqEff) =>
          (draft.effectSelections || []).some(
            (sel) => sel.effectType === reqEff.effectType && sel.rank <= reqEff.rank
          )
        );
      if (matchesCuratedEffects) {
        const recipeFloor = Math.min(15, Math.max(baseMaxPoints, spentPoints - limitationRebatePoints));
        baseMaxPoints = recipeFloor;
      }
    }

    const totalAvailablePoints = baseMaxPoints + limitationRebatePoints;
    const remainingPoints = totalAvailablePoints - spentPoints;
    const requiresLimitation = spentPoints >= 8;

    const limPenalty = uniqueLimitations.reduce(
      (sum, limId) => sum + CUSTOM_SKILL_LIMITATIONS[limId].reliabilityPenaltyPct,
      0
    );
    const complexityScore = Math.max(
      10,
      Math.min(100, Math.round(spentPoints * 6 + (draft.effectSelections?.length || 0) * 8))
    );
    const rawReliability =
      72 +
      Math.round((pState.powerControl - 40) * 0.35) +
      Math.round((pState.powerMastery - 35) * 0.25) -
      Math.round(complexityScore * 0.28) -
      limPenalty;
    const reliabilityPct = Math.max(15, Math.min(95, rawReliability));

    return {
      baseMaxPoints,
      limitationRebatePoints,
      totalAvailablePoints,
      spentPoints,
      remainingPoints,
      requiresLimitation,
      complexityScore,
      reliabilityPct
    };
  }

  /**
   * Computes honest tier classification from creator's mastery, unlocked evolutions, and budget complexity.
   */
  public static determineCustomSkillTier(
    powerMastery: number,
    unlockedEvolutionCount: number,
    spentPoints: number,
    refinementLevel = 0
  ): CustomSkillTier {
    if (
      powerMastery >= 88 &&
      unlockedEvolutionCount >= 1 &&
      spentPoints >= 11 &&
      refinementLevel >= 1
    ) {
      return 'LEGENDARY_TECHNIQUE';
    }
    if (powerMastery >= 68 && spentPoints >= 9) {
      return 'MASTERWORK_TECHNIQUE';
    }
    if (powerMastery >= 45 && spentPoints >= 6) {
      return 'SIGNATURE_TECHNIQUE';
    }
    return 'NOVICE_TECHNIQUE';
  }

  /**
   * Validates a Custom Skill Creation or Skill Fusion draft completely before execution.
   */
  public static validateCustomSkillDraft(
    state: GameState,
    draft: CustomSkillCreationDraft
  ): CustomSkillValidationResult {
    this.ensurePhase98BState(state);
    const pState = state.character.powerEvolutionState!;
    const char = state.character;
    const worldMonth = state.worldMonth ?? state.tick ?? 0;
    const errorsThai: string[] = [];

    // 1. Naming check
    const nameCheck = sanitizeAndValidateTechniqueName(draft.nameTh);
    if (!nameCheck.valid && nameCheck.errorThai) {
      errorsThai.push(nameCheck.errorThai);
    }

    // Check duplicate technique name by same creator
    const normalizedLower = nameCheck.sanitized.toLowerCase();
    const currentCharId = char.characterId || pState.ownerCharacterId;
    const hasDuplicateName = Object.values(state.customSkillsRegistry || {}).some(
      (sk) =>
        sk.creatorCharacterId === currentCharId &&
        sk.nameTh.trim().toLowerCase() === normalizedLower
    );
    if (nameCheck.valid && hasDuplicateName) {
      errorsThai.push(`คุณมีวิชาที่ชื่อ "${nameCheck.sanitized}" อยู่แล้ว กรุณาตั้งชื่ออื่น`);
    }

    // 2. Character power status & capacity
    if (!char.awakened) {
      errorsThai.push('ต้องตื่นรู้พลังหรือได้รับพรก่อนจึงจะคิดค้นวิชาเฉพาะตัวได้');
    } else if (char.powerUsageStatus === 'LOST' || char.powerUsageStatus === 'SEALED') {
      errorsThai.push('พลังอยู่ในสถานะถูกผนึกหรือสูญหาย ไม่สามารถคิดค้นวิชาใหม่ได้');
    }

    if (pState.customSkillIds.length >= MAX_CUSTOM_SKILLS_PER_CHARACTER) {
      errorsThai.push(`จำนวนวิชาเฉพาะตัวเต็มขีดจำกัดสูงสุด (${MAX_CUSTOM_SKILLS_PER_CHARACTER} วิชา)`);
    }

    // 3. Real Mastery & Experience gate
    const recipe =
      draft.origin === 'SKILL_FUSION' && draft.fusionRecipeId
        ? getSkillFusionRecipeById(draft.fusionRecipeId)
        : undefined;

    if (draft.origin === 'SKILL_FUSION' && !recipe) {
      errorsThai.push('ไม่พบสูตรการผสานสกิลที่ระบุ');
    }

    const requiredMastery = recipe ? recipe.requiredPowerMastery : 30;
    if (pState.powerMastery < requiredMastery) {
      errorsThai.push(
        `ต้องการความชำนาญพลังอย่างน้อย ${requiredMastery} (ปัจจุบัน ${Math.round(pState.powerMastery)})`
      );
    }

    const exp = pState.experienceLedger;
    const hasRealExperience =
      exp.trainingMonths >= 4 || exp.researchMonths >= 3 || exp.skillSuccessCount >= 3;
    if (!hasRealExperience) {
      errorsThai.push(
        'ต้องมีประสบการณ์ฝึกฝน วิจัย หรือใช้งานพลังจริงก่อนจึงจะคิดค้นวิชาเฉพาะตัวได้'
      );
    }

    // 4. Source skills & Fusion recipe verification
    const uniqueSourceSkillIds = Array.from(new Set(draft.sourceSkillIds || []));
    if (uniqueSourceSkillIds.length < (draft.origin === 'SKILL_FUSION' ? 2 : 1)) {
      errorsThai.push(
        draft.origin === 'SKILL_FUSION'
          ? 'การผสานสกิลต้องอาศัยสกิลพื้นฐานที่เรียนรู้แล้วอย่างน้อย 2 สกิล'
          : 'การคิดค้นวิชาต้องอ้างอิงสกิลพื้นฐานที่เรียนรู้แล้วอย่างน้อย 1 สกิล'
      );
    }

    const minSourceLevel = recipe ? recipe.minRequiredSkillLevel : 2;
    for (const skId of uniqueSourceSkillIds) {
      const owned = (char.skills || []).find((s) => s.id === skId);
      const skDef = getSkillById(skId);
      if (!skDef) {
        errorsThai.push(`ไม่พบข้อมูลสกิลต้นทาง (${skId})`);
      } else if (!owned || owned.level < minSourceLevel) {
        errorsThai.push(`ต้องเรียนรู้สกิล "${skDef.name}" อย่างน้อยระดับ ${minSourceLevel}`);
      }
    }

    if (recipe) {
      if (recipe.world !== 'both' && recipe.world !== char.world) {
        errorsThai.push('สูตรผสานสกิลนี้ไม่ตรงกับกฎเกณฑ์ของโลกปัจจุบัน');
      }
      const alreadyFused = pState.customSkillIds.some(
        (id) => state.customSkillsRegistry?.[id]?.fusionRecipeId === recipe.id
      );
      if (alreadyFused) {
        errorsThai.push(`คุณได้สร้างวิชาจากสูตรผสาน "${recipe.defaultNameTh}" ไปแล้ว`);
      }
      for (const reqSk of recipe.requiredSkillIds) {
        if (!uniqueSourceSkillIds.includes(reqSk)) {
          const skDef = getSkillById(reqSk);
          errorsThai.push(`สูตรผสานนี้ต้องใช้สกิล "${skDef?.name || reqSk}"`);
        }
      }
      if (recipe.requiredEvolutionIds && recipe.requiredEvolutionIds.length > 0) {
        const hasAnyEvo = recipe.requiredEvolutionIds.some((eId) =>
          pState.unlockedEvolutionIds.includes(eId)
        );
        if (!hasAnyEvo) {
          const evoNames = recipe.requiredEvolutionIds
            .map((eId) => getPowerEvolutionById(eId)?.nameTh || eId)
            .join(' หรือ ');
          errorsThai.push(`ต้องผ่านวิวัฒนาการพลัง (${evoNames}) ก่อน`);
        }
      }
      for (const mandLim of recipe.mandatoryLimitations) {
        if (!(draft.limitationIds || []).includes(mandLim)) {
          errorsThai.push(
            `สูตรผสานนี้มีข้อจำกัดบังคับ: ${CUSTOM_SKILL_LIMITATIONS[mandLim]?.nameTh || mandLim}`
          );
        }
      }
    }

    // 5. Whitelisted effect handlers & bounds check
    const rawSelections = draft.effectSelections || [];
    if (rawSelections.length < 1 || rawSelections.length > 3) {
      errorsThai.push('วิชาเฉพาะตัวต้องเลือกคุณสมบัติหลัก 1 ถึง 3 รายการ');
    }
    const seenEffectTypes = new Set<string>();
    for (const sel of rawSelections) {
      const handler = CUSTOM_SKILL_EFFECT_HANDLERS[sel.effectType];
      if (!handler) {
        errorsThai.push(`ไม่รองรับกลไกเอฟเฟกต์ที่ระบุ (${sel.effectType})`);
        continue;
      }
      if (seenEffectTypes.has(sel.effectType)) {
        errorsThai.push(`ไม่สามารถเลือกเอฟเฟกต์ "${handler.nameTh}" ซ้ำซ้อนในวิชาเดียวได้`);
      }
      seenEffectTypes.add(sel.effectType);
      if (!Number.isInteger(sel.rank) || sel.rank < 1 || sel.rank > handler.maxRank) {
        errorsThai.push(`ระดับของ "${handler.nameTh}" ต้องอยู่ระหว่าง 1 ถึง ${handler.maxRank}`);
      }
      if (!recipe && !handler.allowedCategories.includes(draft.category)) {
        errorsThai.push(`คุณสมบัติ "${handler.nameTh}" ไม่สอดคล้องกับหมวดหมู่ ${draft.category}`);
      }
    }

    // Validate limitations
    const uniqueLimIds = Array.from(new Set(draft.limitationIds || []));
    for (const limId of uniqueLimIds) {
      if (!CUSTOM_SKILL_LIMITATIONS[limId]) {
        errorsThai.push(`ไม่พบข้อจำกัดที่ระบุ (${limId})`);
      }
    }

    // 6. Balance budget & mandatory trade-off enforcement
    const balanceBudget = this.calculateBalanceBudget(state, draft);
    if (balanceBudget.remainingPoints < 0) {
      errorsThai.push(
        `เกินงบสมดุลพลังของวิชา (ใช้ ${balanceBudget.spentPoints} / มี ${balanceBudget.totalAvailablePoints} แต้ม) กรุณาลดระดับเอฟเฟกต์หรือยอมรับข้อจำกัดเพิ่มเติม`
      );
    }
    if (balanceBudget.requiresLimitation && uniqueLimIds.length === 0) {
      errorsThai.push('วิชาที่มีอานุภาพสูงต้องมีข้อจำกัดหรือเงื่อนไขแลกเปลี่ยนอย่างน้อย 1 ข้อ');
    }

    // 7. Cost & Cooldown anti-spam check
    const currencyCost = recipe
      ? recipe.creationCurrencyCost
      : Math.round(900 + balanceBudget.spentPoints * 220);
    const stressCost = recipe
      ? recipe.creationStressCost
      : Math.min(18, 6 + Math.round(balanceBudget.spentPoints * 0.7));

    const availableFunds = state.personalFinances?.cash ?? char.stats.money ?? 0;
    const currencyLabel =
      state.personalFinances?.currencyName || (char.world === 'isekai' ? 'เหรียญทอง' : 'เครดิต');
    if (availableFunds < currencyCost) {
      errorsThai.push(
        `ต้องการทุนทรัพย์สำหรับวิจัยและทดลองวิชาอย่างน้อย ${currencyCost.toLocaleString()} ${currencyLabel}`
      );
    }

    const monthsSinceLastCreation = worldMonth - (pState.lastSkillCreationWorldMonth ?? -999);
    if (monthsSinceLastCreation < CREATION_COOLDOWN_MONTHS) {
      const remain = CREATION_COOLDOWN_MONTHS - monthsSinceLastCreation;
      errorsThai.push(`ต้องเว้นระยะพักฟื้นจากการวิจัยวิชาครั้งก่อนอีก ${remain} เดือน`);
    }

    // 8. Honest success chance calculation
    const insightBoost = Math.min(20, Math.round((pState.researchInsightPoints || 0) * 0.7));
    let chance =
      48 +
      Math.round((pState.powerMastery - requiredMastery) * 0.65) +
      Math.round((pState.powerControl - 40) * 0.35) +
      Math.round((char.stats.int - 25) * 0.3) +
      insightBoost -
      Math.round(balanceBudget.complexityScore * 0.25);

    if (char.stats.hp < 60) chance -= 12;
    if (char.stats.stress > 70) chance -= 12;
    if ((char.activeInjuries || []).length > 0) chance -= 10;

    const estimatedSuccessChancePct = Math.max(15, Math.min(92, Math.round(chance)));
    const previewAggregateEffects = calculateSingleCustomSkillAggregateEffects(
      rawSelections,
      0
    );
    const previewTier = this.determineCustomSkillTier(
      pState.powerMastery,
      pState.unlockedEvolutionIds.length,
      balanceBudget.spentPoints,
      0
    );

    return {
      valid: errorsThai.length === 0,
      sanitizedNameTh: nameCheck.sanitized,
      errorsThai,
      balanceBudget,
      estimatedSuccessChancePct,
      currencyCost,
      stressCost,
      previewTier,
      previewAggregateEffects
    };
  }

  /**
   * Executes a deterministic Custom Skill Creation or Skill Fusion attempt using SeededRNG.
   * Outcomes: SUCCESS, PARTIAL_INSIGHT, FAILED (safe), BACKLASH (only when risk elevated).
   * NEVER auto-promotes Certified Rank.
   */
  public static attemptCreateCustomSkill(
    state: GameState,
    draft: CustomSkillCreationDraft,
    rng: SeededRNG
  ): CustomSkillCreationAttemptResult {
    const validation = this.validateCustomSkillDraft(state, draft);
    if (!validation.valid) {
      return {
        attempted: false,
        messageThai: validation.errorsThai[0] || 'ยังไม่ผ่านเงื่อนไขการคิดค้นวิชาเฉพาะตัว',
        insightBonusGained: 0,
        certifiedRankUnchanged: true
      };
    }

    const pState = state.character.powerEvolutionState!;
    const char = state.character;
    const worldMonth = state.worldMonth ?? state.tick ?? 0;
    const ageYears = Math.floor(char.ageMonths / 12);
    const ageMonths = char.ageMonths % 12;

    // Deduct cost & stamp anti-spam cooldown
    char.stats.money = Math.max(0, (char.stats.money ?? 0) - validation.currencyCost);
    if (state.personalFinances) {
      state.personalFinances.cash = Math.max(
        0,
        state.personalFinances.cash - validation.currencyCost
      );
    }
    char.stats.stress = Math.min(100, char.stats.stress + validation.stressCost);
    pState.lastSkillCreationWorldMonth = worldMonth;

    // Risk-proportional backlash band (0% when healthy, calm, and controlled)
    const elevatedRisk =
      char.stats.hp < 55 ||
      char.stats.stress > 70 ||
      (char.activeInjuries || []).length > 0 ||
      pState.powerControl < 35;
    const backlashBandPct = elevatedRisk ? 12 : 0;
    const partialBandPct = Math.min(
      30,
      Math.max(14, Math.round((100 - validation.estimatedSuccessChancePct) * 0.5))
    );

    const roll = rng.nextInt(1, 100);
    let outcome: CustomSkillCreationOutcome;
    if (roll <= validation.estimatedSuccessChancePct) {
      outcome = 'SUCCESS';
    } else if (roll <= validation.estimatedSuccessChancePct + partialBandPct) {
      outcome = 'PARTIAL_INSIGHT';
    } else if (roll > 100 - backlashBandPct) {
      outcome = 'BACKLASH';
    } else {
      outcome = 'FAILED';
    }

    if (outcome === 'SUCCESS') {
      const currentCharId = char.characterId || pState.ownerCharacterId;
      const existingCount = Object.keys(state.customSkillsRegistry || {}).length;
      const skillId = `csk_${char.world}_${worldMonth}_${existingCount + 1}`;
      const uniqueLimIds = Array.from(new Set(draft.limitationIds || [])) as CustomSkillLimitationId[];
      const limitationsTh = uniqueLimIds
        .map((id) => CUSTOM_SKILL_LIMITATIONS[id]?.nameTh)
        .filter((x): x is string => Boolean(x));

      const baseMana = (draft.effectSelections || []).reduce((sum, sel) => {
        const h = CUSTOM_SKILL_EFFECT_HANDLERS[sel.effectType];
        return sum + (h ? h.baseManaCostPerRank * sel.rank : 0);
      }, 0);
      const extraMana = uniqueLimIds.reduce(
        (sum, id) => sum + (CUSTOM_SKILL_LIMITATIONS[id]?.extraManaCost || 0),
        0
      );
      const extraStress = uniqueLimIds.reduce(
        (sum, id) => sum + (CUSTOM_SKILL_LIMITATIONS[id]?.extraStressCost || 0),
        0
      );
      const extraCooldown = uniqueLimIds.reduce(
        (sum, id) => sum + (CUSTOM_SKILL_LIMITATIONS[id]?.extraCooldownMonths || 0),
        0
      );

      const recipe = draft.fusionRecipeId ? getSkillFusionRecipeById(draft.fusionRecipeId) : undefined;
      const defaultDesc = recipe
        ? recipe.descriptionTh
        : `วิชาเฉพาะตัวสาย ${draft.category} ที่คิดค้นโดย ${char.name} จากการหลอมรวมประสบการณ์และการควบคุมพลังจริง`;

      const customSkill: CustomSkillDefinition = {
        id: skillId,
        nameTh: validation.sanitizedNameTh,
        descriptionTh: (draft.descriptionTh || '').trim() || defaultDesc,
        world: char.world,
        origin: draft.origin,
        category: draft.category,
        tier: validation.previewTier,
        creatorCharacterId: currentCharId,
        creatorName: char.name,
        createdWorldMonth: worldMonth,
        createdGenerationNumber: state.generationNumber ?? char.generationNumber ?? 1,
        sourcePowerId: Phase98APowerEvolutionEngine.getActivePowerId(char),
        sourceSkillIds: Array.from(new Set(draft.sourceSkillIds)),
        sourceEvolutionIds: [...pState.unlockedEvolutionIds],
        fusionRecipeId: recipe?.id,
        effectSelections: draft.effectSelections.map((s) => ({
          effectType: s.effectType,
          rank: s.rank
        })),
        aggregateEffects: validation.previewAggregateEffects,
        limitationIds: uniqueLimIds,
        limitationsTh,
        balanceBudget: validation.balanceBudget,
        manaCost: Math.max(5, baseMana + extraMana),
        stressCost: Math.max(2, 3 + extraStress),
        cooldownMonths: Math.max(0, extraCooldown),
        usageCount: 0,
        refinementLevel: 0,
        isSignatureTechnique: validation.previewTier !== 'NOVICE_TECHNIQUE',
        worldFameScore:
          validation.previewTier === 'MASTERWORK_TECHNIQUE'
            ? 20
            : validation.previewTier === 'SIGNATURE_TECHNIQUE'
            ? 10
            : 4,
        knownByCharacterIds: [currentCharId]
      };

      state.customSkillsRegistry![skillId] = customSkill;
      pState.customSkillIds.push(skillId);
      pState.customSkillMasteryById![skillId] = 15;
      if (pState.activeCustomSkillIds!.length < MAX_ACTIVE_CUSTOM_SKILLS) {
        pState.activeCustomSkillIds!.push(skillId);
      }
      if (recipe && !pState.discoveredFusionRecipeIds!.includes(recipe.id)) {
        pState.discoveredFusionRecipeIds!.push(recipe.id);
      }
      pState.researchInsightPoints = 0;
      pState.powerControl = Math.min(100, Number((pState.powerControl + 3).toFixed(2)));
      this.syncCachedActiveEffects(state);

      const messageThai =
        draft.origin === 'SKILL_FUSION'
          ? `ผสานสกิลสำเร็จ! บัญญัติวิชาใหม่ "${customSkill.nameTh}" (${customSkill.tier}) โดยระดับแรงก์รับรองยังคงตามระเบียบเดิม`
          : `คิดค้นวิชาเฉพาะตัวสำเร็จ! บัญญัติวิชา "${customSkill.nameTh}" (${customSkill.tier}) เข้าสู่บันทึกศาสตร์พลังของโลก`;

      state.lifeLog.unshift({
        id: `log_p98b_create_${worldMonth}_${skillId}`,
        tick: state.tick,
        ageYears,
        ageMonths,
        category: 'milestone',
        eventTypeTag:
          draft.origin === 'SKILL_FUSION' ? 'การผสานสกิลเฉพาะตัว' : 'การคิดค้นวิชาเฉพาะตัว',
        title: `บัญญัติวิชาใหม่: ${customSkill.nameTh}`,
        outcomeText: messageThai,
        impactList: [
          `ผู้คิดค้น: ${char.name}`,
          `งบสมดุลพลัง: ${customSkill.balanceBudget.spentPoints}/${customSkill.balanceBudget.totalAvailablePoints}`,
          ...(limitationsTh.length > 0 ? [`ข้อจำกัดวิชา: ${limitationsTh.join(', ')}`] : [])
        ],
        detail: messageThai
      });

      return {
        attempted: true,
        outcome: 'SUCCESS',
        customSkill,
        messageThai,
        insightBonusGained: 0,
        certifiedRankUnchanged: true
      };
    }

    if (outcome === 'PARTIAL_INSIGHT') {
      const gained = 10;
      pState.researchInsightPoints = Math.min(
        MAX_RESEARCH_INSIGHT_POINTS,
        (pState.researchInsightPoints || 0) + gained
      );
      pState.powerControl = Math.min(100, Number((pState.powerControl + 1.5).toFixed(2)));
      const messageThai = `การทดลองสร้างวิชา "${validation.sanitizedNameTh}" ยังไม่สมบูรณ์ แต่ได้องค์ความรู้ใหม่ (+${gained} แต้มวิจัย) ช่วยเพิ่มโอกาสสำเร็จในครั้งถัดไป`;
      return {
        attempted: true,
        outcome: 'PARTIAL_INSIGHT',
        messageThai,
        insightBonusGained: gained,
        certifiedRankUnchanged: true
      };
    }

    if (outcome === 'FAILED') {
      const messageThai = `การทดลองสร้างวิชา "${validation.sanitizedNameTh}" ยังไม่ลงตัวในครั้งนี้ แต่สามารถยุติการทดสอบได้อย่างปลอดภัยโดยไม่บาดเจ็บ`;
      return {
        attempted: true,
        outcome: 'FAILED',
        messageThai,
        insightBonusGained: 0,
        certifiedRankUnchanged: true
      };
    }

    // BACKLASH (only under elevated risk)
    char.stats.hp = Math.max(20, char.stats.hp - 10);
    char.stats.stress = Math.min(100, char.stats.stress + 8);
    if (!Array.isArray(char.activeInjuries)) char.activeInjuries = [];
    char.activeInjuries.push({
      id: `inj_csk_${worldMonth}_${Object.keys(state.customSkillsRegistry || {}).length + 1}`,
      name: 'อาการพลังตีกลับจากการทดลองวิชา (Technique Backlash)',
      severity: 'Minor Injury',
      monthsRemaining: 2,
      trainingPenaltyPct: 10,
      missionPowerPenalty: 5,
      acquiredAtAgeYears: ageYears,
      source: `การทดลองคิดค้นวิชา: ${validation.sanitizedNameTh}`
    });
    const messageThai = `เกิดภาวะพลังตีกลับระหว่างทดลองสร้างวิชา "${validation.sanitizedNameTh}" เนื่องจากสภาพร่างกายหรือความเครียดสูง ทำให้ต้องพักฟื้น 2 เดือน`;
    return {
      attempted: true,
      outcome: 'BACKLASH',
      messageThai,
      insightBonusGained: 0,
      certifiedRankUnchanged: true
    };
  }

  /**
   * Configures active equipped custom skills (strictly capped at MAX_ACTIVE_CUSTOM_SKILLS = 3).
   */
  public static setActiveCustomSkills(
    state: GameState,
    skillIds: string[]
  ): { success: boolean; messageThai: string; activeCustomSkillIds: string[] } {
    this.ensurePhase98BState(state);
    const pState = state.character.powerEvolutionState!;
    const uniqueRequested = Array.from(new Set(skillIds || []));

    if (uniqueRequested.length > MAX_ACTIVE_CUSTOM_SKILLS) {
      return {
        success: false,
        messageThai: `สามารถติดตั้งวิชาเฉพาะตัวพร้อมกันได้สูงสุด ${MAX_ACTIVE_CUSTOM_SKILLS} วิชา`,
        activeCustomSkillIds: [...(pState.activeCustomSkillIds || [])]
      };
    }

    for (const id of uniqueRequested) {
      if (!pState.customSkillIds.includes(id) || !state.customSkillsRegistry?.[id]) {
        return {
          success: false,
          messageThai: 'พบวิชาที่ตัวละครนี้ยังไม่ได้เรียนรู้หรือไม่ถูกต้อง',
          activeCustomSkillIds: [...(pState.activeCustomSkillIds || [])]
        };
      }
    }

    pState.activeCustomSkillIds = uniqueRequested;
    this.syncCachedActiveEffects(state);
    return {
      success: true,
      messageThai: `อัปเดตวิชาเฉพาะตัวที่ใช้งาน (${uniqueRequested.length}/${MAX_ACTIVE_CUSTOM_SKILLS} ช่อง)`,
      activeCustomSkillIds: [...uniqueRequested]
    };
  }

  /**
   * Records real practical usage of an owned custom skill and advances its personal mastery (0-100).
   */
  public static recordCustomSkillUsage(
    state: GameState,
    customSkillId: string,
    succeeded: boolean
  ): { recorded: boolean; newPersonalMastery: number; totalUsageCount: number } {
    this.ensurePhase98BState(state);
    const pState = state.character.powerEvolutionState!;
    const def = state.customSkillsRegistry?.[customSkillId];
    if (!def || !pState.customSkillIds.includes(customSkillId)) {
      return { recorded: false, newPersonalMastery: 0, totalUsageCount: 0 };
    }

    def.usageCount += 1;
    const prevMastery = pState.customSkillMasteryById![customSkillId] ?? 15;
    const delta = succeeded ? 4 : 1.5;
    const nextMastery = Math.min(100, Math.round((prevMastery + delta) * 100) / 100);
    pState.customSkillMasteryById![customSkillId] = nextMastery;

    if (succeeded && def.usageCount % 5 === 0) {
      def.worldFameScore = Math.min(100, def.worldFameScore + 3);
    }

    return {
      recorded: true,
      newPersonalMastery: nextMastery,
      totalUsageCount: def.usageCount
    };
  }

  /**
   * Refines an owned custom skill (up to refinementLevel 3) using real mastery & usage count.
   * Bounded polish — never removes caps or allows infinite scaling.
   */
  public static refineCustomSkill(
    state: GameState,
    customSkillId: string,
    rng: SeededRNG
  ): { success: boolean; messageThai: string; newRefinementLevel: number } {
    this.ensurePhase98BState(state);
    const pState = state.character.powerEvolutionState!;
    const char = state.character;
    const def = state.customSkillsRegistry?.[customSkillId];

    if (!def || !pState.customSkillIds.includes(customSkillId)) {
      return { success: false, messageThai: 'ไม่พบวิชาเฉพาะตัวที่ต้องการขัดเกลา', newRefinementLevel: 0 };
    }
    if (def.refinementLevel >= MAX_CUSTOM_SKILL_REFINEMENT_LEVEL) {
      return {
        success: false,
        messageThai: `วิชา "${def.nameTh}" ถูกขัดเกลาจนถึงระดับสูงสุดแล้ว (${MAX_CUSTOM_SKILL_REFINEMENT_LEVEL}/${MAX_CUSTOM_SKILL_REFINEMENT_LEVEL})`,
        newRefinementLevel: def.refinementLevel
      };
    }

    const nextLevel = def.refinementLevel + 1;
    const requiredSkillMastery = nextLevel * 25;
    const requiredUses = nextLevel * 2;
    const currentSkillMastery = pState.customSkillMasteryById![customSkillId] ?? 15;

    if (currentSkillMastery < requiredSkillMastery) {
      return {
        success: false,
        messageThai: `ต้องชำนาญวิชา "${def.nameTh}" อย่างน้อย ${requiredSkillMastery}/100 (ปัจจุบัน ${Math.round(currentSkillMastery)})`,
        newRefinementLevel: def.refinementLevel
      };
    }
    if (def.usageCount < requiredUses) {
      return {
        success: false,
        messageThai: `ต้องผ่านการใช้งานจริงอย่างน้อย ${requiredUses} ครั้ง (ปัจจุบัน ${def.usageCount} ครั้ง)`,
        newRefinementLevel: def.refinementLevel
      };
    }

    const cost = 1000 * nextLevel;
    const availableFunds = state.personalFinances?.cash ?? char.stats.money ?? 0;
    if (availableFunds < cost) {
      return {
        success: false,
        messageThai: `ต้องการทุนทรัพย์อย่างน้อย ${cost.toLocaleString()} สำหรับการขัดเกลาวิชาระดับ ${nextLevel}`,
        newRefinementLevel: def.refinementLevel
      };
    }

    char.stats.money = Math.max(0, (char.stats.money ?? 0) - cost);
    if (state.personalFinances) {
      state.personalFinances.cash = Math.max(0, state.personalFinances.cash - cost);
    }

    const successChance = Math.max(35, Math.min(92, Math.round(55 + pState.powerControl * 0.35 - nextLevel * 8)));
    if (rng.nextInt(1, 100) <= successChance) {
      def.refinementLevel = nextLevel;
      def.aggregateEffects = calculateSingleCustomSkillAggregateEffects(
        def.effectSelections,
        def.refinementLevel
      );
      def.tier = this.determineCustomSkillTier(
        pState.powerMastery,
        pState.unlockedEvolutionIds.length,
        def.balanceBudget.spentPoints,
        def.refinementLevel
      );
      def.worldFameScore = Math.min(100, def.worldFameScore + 8);
      this.syncCachedActiveEffects(state);
      return {
        success: true,
        messageThai: `ขัดเกลาวิชา "${def.nameTh}" สู่ระดับ ${nextLevel}/${MAX_CUSTOM_SKILL_REFINEMENT_LEVEL} สำเร็จ!`,
        newRefinementLevel: def.refinementLevel
      };
    }

    return {
      success: false,
      messageThai: `การขัดเกลาวิชา "${def.nameTh}" ในครั้งนี้ยังไม่บรรลุผล สามารถลองใหม่ได้เมื่อฝึกฝนเพิ่มเติม`,
      newRefinementLevel: def.refinementLevel
    };
  }

  /**
   * Renames a custom skill (permitted ONLY for its original creator, with strict sanitizer).
   */
  public static renameCustomSkill(
    state: GameState,
    customSkillId: string,
    newNameTh: string
  ): { success: boolean; messageThai: string; sanitizedNameTh?: string } {
    this.ensurePhase98BState(state);
    const pState = state.character.powerEvolutionState!;
    const currentCharId = state.character.characterId || pState.ownerCharacterId;
    const def = state.customSkillsRegistry?.[customSkillId];

    if (!def) {
      return { success: false, messageThai: 'ไม่พบวิชาที่ต้องการเปลี่ยนชื่อ' };
    }
    if (def.creatorCharacterId !== currentCharId) {
      return { success: false, messageThai: 'เฉพาะผู้คิดค้นวิชาต้นฉบับเท่านั้นที่สามารถเปลี่ยนชื่อวิชาได้' };
    }

    const check = sanitizeAndValidateTechniqueName(newNameTh);
    if (!check.valid) {
      return { success: false, messageThai: check.errorThai || 'ชื่อวิชาไม่ถูกต้อง' };
    }

    const dup = Object.values(state.customSkillsRegistry || {}).some(
      (sk) =>
        sk.id !== customSkillId &&
        sk.creatorCharacterId === currentCharId &&
        sk.nameTh.trim().toLowerCase() === check.sanitized.toLowerCase()
    );
    if (dup) {
      return { success: false, messageThai: `คุณมีวิชาที่ชื่อ "${check.sanitized}" อยู่แล้ว` };
    }

    def.nameTh = check.sanitized;
    return {
      success: true,
      messageThai: `เปลี่ยนชื่อวิชาเป็น "${check.sanitized}" เรียบร้อยแล้ว`,
      sanitizedNameTh: check.sanitized
    };
  }

  /**
   * Lists all Skill Fusion Recipes for the current world with live eligibility status.
   */
  public static getAvailableSkillFusionRecipes(state: GameState): SkillFusionEligibilityView[] {
    this.ensurePhase98BState(state);
    const pState = state.character.powerEvolutionState!;
    const char = state.character;

    return SKILL_FUSION_RECIPES.filter(
      (rec) => rec.world === 'both' || rec.world === char.world
    ).map((recipe) => {
      const missingReasonsThai: string[] = [];
      const alreadyCreatedByCharacter = pState.customSkillIds.some(
        (id) => state.customSkillsRegistry?.[id]?.fusionRecipeId === recipe.id
      );

      if (alreadyCreatedByCharacter) {
        missingReasonsThai.push('สร้างวิชาจากสูตรผสานนี้แล้ว');
      }
      if (!char.awakened) {
        missingReasonsThai.push('ต้องตื่นรู้พลังก่อน');
      }
      if (pState.powerMastery < recipe.requiredPowerMastery) {
        missingReasonsThai.push(
          `ต้องการความชำนาญพลัง ${recipe.requiredPowerMastery} (ปัจจุบัน ${Math.round(pState.powerMastery)})`
        );
      }
      for (const skId of recipe.requiredSkillIds) {
        const owned = (char.skills || []).find((s) => s.id === skId);
        if (!owned || owned.level < recipe.minRequiredSkillLevel) {
          const def = getSkillById(skId);
          missingReasonsThai.push(
            `ต้องการสกิล ${def?.name || skId} ระดับ ${recipe.minRequiredSkillLevel}`
          );
        }
      }
      if (recipe.requiredEvolutionIds && recipe.requiredEvolutionIds.length > 0) {
        const hasAnyEvo = recipe.requiredEvolutionIds.some((eId) =>
          pState.unlockedEvolutionIds.includes(eId)
        );
        if (!hasAnyEvo) {
          const names = recipe.requiredEvolutionIds
            .map((eId) => getPowerEvolutionById(eId)?.nameTh || eId)
            .join(' หรือ ');
          missingReasonsThai.push(`ต้องผ่านวิวัฒนาการ (${names})`);
        }
      }

      return {
        recipe,
        eligible: missingReasonsThai.length === 0,
        alreadyCreatedByCharacter,
        missingReasonsThai
      };
    });
  }

  /**
   * Builds the full Phase 9.8B overview snapshot for GameEngine and UI.
   */
  public static buildCustomSkillOverview(state: GameState): Phase98BCustomSkillOverview {
    this.ensurePhase98BState(state);
    const pState = state.character.powerEvolutionState!;
    const registry = state.customSkillsRegistry || {};

    const ownedCustomSkills = pState.customSkillIds
      .map((id) => registry[id])
      .filter((sk): sk is CustomSkillDefinition => Boolean(sk));

    const activeEffectsSummary = calculateActiveCustomSkillsEffectsSummary(
      pState.activeCustomSkillIds,
      registry,
      state.character.powerUsageStatus
    );

    return {
      ownedCustomSkills,
      activeCustomSkillIds: [...(pState.activeCustomSkillIds || [])],
      maxActiveSlots: MAX_ACTIVE_CUSTOM_SKILLS,
      researchInsightPoints: pState.researchInsightPoints || 0,
      availableFusions: this.getAvailableSkillFusionRecipes(state),
      activeEffectsSummary,
      worldNotableTechniquesCount: Object.keys(registry).length
    };
  }
}
