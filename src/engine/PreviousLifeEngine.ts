import {
  BETWEEN_WORLDS_TEMPLATES,
  DEATH_SCENARIO_CATALOG,
  PREVIOUS_LIFE_DREAMS_BY_TAG,
  PREVIOUS_LIFE_LIVING_SITUATIONS,
  PREVIOUS_LIFE_MODERN_NAMES_FEMALE,
  PREVIOUS_LIFE_MODERN_NAMES_MALE,
  PREVIOUS_LIFE_OCCUPATION_CATALOG,
  PREVIOUS_LIFE_PERSONALITIES,
  PREVIOUS_LIFE_UNRESOLVED_WISHES,
  PreviousLifeLivingSituationEntry,
  PreviousLifeOccupationEntry,
  REINCARNATION_REBIRTH_TEMPLATES
} from '../data/previousLifeCatalog';
import {
  DeathScenarioDefinition,
  GameState,
  PreviousLifeOccupationTag,
  PreviousLifeRecord
} from '../types/game';
import { SeededRNG } from '../utils/rng';

export class PreviousLifeEngine {
  /**
   * Section 3: Death Age Generation (16 - 100 years)
   * Weighted distribution:
   * - 16–24: 15%
   * - 25–39: 25%
   * - 40–59: 25%
   * - 60–74: 15%
   * - 75–100: 20%
   */
  public static generateDeathAge(rng: SeededRNG): {
    ageAtDeathYears: number;
    ageBracketLabel: string;
  } {
    const roll = rng.next() * 100;
    if (roll < 15) {
      return {
        ageAtDeathYears: rng.nextInt(16, 24),
        ageBracketLabel: 'วัยหนุ่มสาวตอนต้น (16–24 ปี)'
      };
    }
    if (roll < 40) {
      return {
        ageAtDeathYears: rng.nextInt(25, 39),
        ageBracketLabel: 'วัยทำงานตอนต้น (25–39 ปี)'
      };
    }
    if (roll < 65) {
      return {
        ageAtDeathYears: rng.nextInt(40, 59),
        ageBracketLabel: 'วัยกลางคน (40–59 ปี)'
      };
    }
    if (roll < 80) {
      return {
        ageAtDeathYears: rng.nextInt(60, 74),
        ageBracketLabel: 'วัยอาวุโส (60–74 ปี)'
      };
    }
    return {
      ageAtDeathYears: rng.nextInt(75, 100),
      ageBracketLabel: 'วัยชรา (75–100 ปี)'
    };
  }

  public static getEligibleOccupationsForAge(age: number): PreviousLifeOccupationEntry[] {
    const matches = PREVIOUS_LIFE_OCCUPATION_CATALOG.filter(
      (occ) => age >= occ.minAge && age <= occ.maxAge
    );
    if (matches.length > 0) return matches;
    return [PREVIOUS_LIFE_OCCUPATION_CATALOG[0]];
  }

  public static getEligibleLivingSituationsForAge(
    age: number
  ): PreviousLifeLivingSituationEntry[] {
    const matches = PREVIOUS_LIFE_LIVING_SITUATIONS.filter(
      (sit) => age >= sit.minAge && age <= sit.maxAge
    );
    if (matches.length > 0) return matches;
    return [PREVIOUS_LIFE_LIVING_SITUATIONS[0]];
  }

  public static getEligibleDeathScenarios(
    age: number,
    occupationTag: PreviousLifeOccupationTag,
    hasFamilyHousehold: boolean
  ): DeathScenarioDefinition[] {
    const matches = DEATH_SCENARIO_CATALOG.filter((sc) => {
      if (age < sc.minAge || age > sc.maxAge) return false;
      if (
        sc.allowedOccupationTags &&
        sc.allowedOccupationTags.length > 0 &&
        !sc.allowedOccupationTags.includes(occupationTag)
      ) {
        return false;
      }
      if (sc.requiresFamilyLivingSituation && !hasFamilyHousehold) {
        return false;
      }
      return true;
    });

    if (matches.length > 0) return matches;

    // Fallback: any scenario matching age without special constraints
    return DEATH_SCENARIO_CATALOG.filter(
      (sc) =>
        age >= sc.minAge &&
        age <= sc.maxAge &&
        !sc.requiresFamilyLivingSituation &&
        (!sc.allowedOccupationTags || sc.allowedOccupationTags.length === 0)
    );
  }

  private static interpolateTemplate(
    template: string,
    vars: Record<string, string | number>
  ): string {
    let out = template;
    for (const [k, v] of Object.entries(vars)) {
      out = out.split(`{${k}}`).join(String(v));
    }
    return out;
  }

  /**
   * Generates a deterministic PreviousLifeRecord for WORLD A: ISEKAI.
   * For Hunter world, returns null.
   * Supports both 'REINCARNATED' (died in previous life -> reborn as infant) and 'SUMMONED' (summoned alive without death).
   */
  public static generatePreviousLife(
    state: GameState,
    rng: SeededRNG,
    originType: 'REINCARNATED' | 'SUMMONED' = 'REINCARNATED'
  ): PreviousLifeRecord | null {
    if (state.character.world !== 'isekai') {
      return null;
    }

    const { character } = state;
    const { ageAtDeathYears, ageBracketLabel } = this.generateDeathAge(rng);

    const namePool =
      character.gender === 'female'
        ? PREVIOUS_LIFE_MODERN_NAMES_FEMALE
        : PREVIOUS_LIFE_MODERN_NAMES_MALE;
    const previousName = rng.pick(namePool);

    const eligibleOccupations = this.getEligibleOccupationsForAge(ageAtDeathYears);
    const chosenOccupation = rng.pick(eligibleOccupations);

    const eligibleLivingSituations =
      this.getEligibleLivingSituationsForAge(ageAtDeathYears);
    const chosenLiving = rng.pick(eligibleLivingSituations);

    const personality = rng.pick(PREVIOUS_LIFE_PERSONALITIES);
    const dreamPool =
      PREVIOUS_LIFE_DREAMS_BY_TAG[chosenOccupation.tag] || [
        'อยากสร้างชีวิตที่มั่นคงและมีความหมาย'
      ];
    const lifeDream = rng.pick(dreamPool);
    const unresolvedWish = rng.pick(PREVIOUS_LIFE_UNRESOLVED_WISHES);

    // Phase 8 Section 20: If originType === 'SUMMONED', do NOT fabricate a death scenario
    if (originType === 'SUMMONED') {
      const record: PreviousLifeRecord = {
        previousLifeId: `prev_summoned_${state.seed}_${ageAtDeathYears}`,
        originType: 'SUMMONED',
        name: previousName,
        ageAtDeathYears: 0,
        ageBracketLabel: `ถูกอัญเชิญขณะมีชีวิต (วัย ${ageAtDeathYears} ปี)`,
        occupation: chosenOccupation.title,
        occupationTag: chosenOccupation.tag,
        occupationAffinitySummary: chosenOccupation.affinitySummary,
        livingSituation: chosenLiving.label,
        hasFamilyHousehold: chosenLiving.hasFamilyHousehold,
        personality,
        importantRelationships: chosenLiving.relationshipSummary,
        lifeDream,
        unresolvedWish,
        deathScenarioId: 'summoned_alive_no_death',
        deathCategory: 'WORK_UNEXPECTED',
        deathCategoryLabelThai: 'อัญเชิญข้ามมิติโดยยังมีชีวิต',
        deathTitle: 'วงเวทอัญเชิญข้ามมิติโดยไม่ได้เสียชีวิต',
        deathCause: 'ถูกอัญเชิญข้ามมิติโดยไม่ได้เสียชีวิต',
        deathCircumstances: `ในวัย ${ageAtDeathYears} ปี ขณะที่คุณกำลังใช้ชีวิตในฐานะ${chosenOccupation.title} วงเวทโบราณได้ส่องสว่างขึ้นใต้ฝ่าเท้าและดึงร่างของคุณข้ามมิติโดยที่ยังมีชีวิตอยู่`,
        deathNarrative: `คุณถูกอัญเชิญข้ามมิติในวัย ${ageAtDeathYears} ปี โดยไม่ได้เสียชีวิตในโลกเดิม`,
        finalMomentText: 'แสงสีทองของวงเวทอัญเชิญโอบล้อมร่างของคุณก่อนที่ทัศนียภาพของโลกเดิมจะเลือนหายไป',
        finalMemory: `ความทรงจำจากโลกเดิมในฐานะ${chosenOccupation.title}ยังคงชัดเจนทุกรายละเอียด`,
        emotionalTone: 'UNEXPECTED',
        emotionalToneLabelThai: 'ไม่ทันตั้งตัว',
        betweenWorldsNarrative: 'กระแสมานาข้ามมิติพัดพาตัวตนและสติสัมปชัญญะของคุณผ่านรอยแยกแห่งห้วงอวกาศ',
        reincarnationNarrative: `คุณลืมตาตื่นขึ้นในนาม "${character.name}" (${character.race}) ณ ดินแดนเอลโดรา พร้อมความทรงจำจากโลกเดิมอย่างครบถ้วน`,
        rebirthSummaryText: `ผู้ถูกอัญเชิญข้ามมิติโดยยังมีชีวิตจากอดีต${chosenOccupation.title} สู่โลกเอลโดราในนาม "${character.name}"`,
        pastLifeMemoryReflections: [
          `ประสบการณ์จากโลกเดิม: คุณเคยเป็น${chosenOccupation.title}ที่${chosenOccupation.dailyLifeHint}`,
          `ทักษะติดตัว (${chosenOccupation.tag}): ${chosenOccupation.affinitySummary}`,
          `ปณิธานในโลกใหม่: "${unresolvedWish}"`
        ],
        prologueCompleted: false
      };

      state.storyFlags[record.occupationTag] = true;
      state.storyFlags['isekai_summoned'] = true;
      if (state.storyMemory) {
        state.storyMemory.flags[record.occupationTag] = true;
        state.storyMemory.flags['isekai_summoned'] = true;
      }
      return record;
    }

    const eligibleScenarios = this.getEligibleDeathScenarios(
      ageAtDeathYears,
      chosenOccupation.tag,
      chosenLiving.hasFamilyHousehold
    );

    const chosenScenario = rng.weightedPick(
      eligibleScenarios.map((sc) => ({
        item: sc,
        weight: Math.max(1, sc.rarityWeight)
      }))
    );

    const templateVars: Record<string, string | number> = {
      age: ageAtDeathYears,
      occupation: chosenOccupation.title,
      livingSituation: chosenLiving.label,
      dream: lifeDream,
      wish: unresolvedWish,
      deathCause: chosenScenario.causeLabel,
      deathTitle: chosenScenario.title,
      characterName: character.name,
      race: character.race,
      familyBackground: character.familyBackground,
      blessingName: character.blessingOrPowerName || character.innateTalentName
    };

    const chosenSituationTpl = rng.pick(chosenScenario.situationTemplates);
    const chosenFinalMomentTpl = rng.pick(chosenScenario.finalMomentTemplates);
    const chosenFinalMemoryTpl = rng.pick(chosenScenario.finalMemoryTemplates);
    const chosenBetweenWorldsTpl = rng.pick(BETWEEN_WORLDS_TEMPLATES);
    const chosenRebirthTpl = rng.pick(REINCARNATION_REBIRTH_TEMPLATES);

    const deathCircumstances = this.interpolateTemplate(
      chosenSituationTpl,
      templateVars
    );
    const finalMomentText = this.interpolateTemplate(
      chosenFinalMomentTpl,
      templateVars
    );
    const finalMemory = this.interpolateTemplate(
      chosenFinalMemoryTpl,
      templateVars
    );
    const betweenWorldsNarrative = this.interpolateTemplate(
      chosenBetweenWorldsTpl,
      templateVars
    );
    const reincarnationNarrative = this.interpolateTemplate(
      chosenRebirthTpl,
      templateVars
    );

    const deathNarrative = `${deathCircumstances} ${finalMomentText}`;

    const rebirthSummaryText = `จากอดีต${chosenOccupation.title}วัย ${ageAtDeathYears} ปี ผู้เสียชีวิตจาก${chosenScenario.causeLabel} สู่การถือกำเนิดใหม่ในนาม "${character.name}" (${character.race}) วัย 0 ปี เดือนที่ 1 ณ ราชอาณาจักรเอลโดรา`;

    const pastLifeMemoryReflections: string[] = [
      `ความทรงจำจากวัย ${ageAtDeathYears} ปี: คุณเคยเป็น${chosenOccupation.title}ที่${chosenOccupation.dailyLifeHint}`,
      `มรดกทางจิตวิญญาณ (${chosenOccupation.tag}): ${chosenOccupation.affinitySummary}`,
      `วาระสุดท้ายที่ยังจดจำได้: ${chosenScenario.title} (${chosenScenario.causeLabel})`,
      `ปณิธานในโลกใหม่: "${unresolvedWish}"`
    ];

    const record: PreviousLifeRecord = {
      previousLifeId: `prev_${state.seed}_${ageAtDeathYears}_${chosenScenario.codeNumber}`,
      originType: 'REINCARNATED',
      name: previousName,
      ageAtDeathYears,
      ageBracketLabel,
      occupation: chosenOccupation.title,
      occupationTag: chosenOccupation.tag,
      occupationAffinitySummary: chosenOccupation.affinitySummary,
      livingSituation: chosenLiving.label,
      hasFamilyHousehold: chosenLiving.hasFamilyHousehold,
      personality,
      importantRelationships: chosenLiving.relationshipSummary,
      lifeDream,
      unresolvedWish,
      deathScenarioId: chosenScenario.id,
      deathCategory: chosenScenario.category,
      deathCategoryLabelThai: chosenScenario.categoryLabelThai,
      deathTitle: chosenScenario.title,
      deathCause: chosenScenario.causeLabel,
      deathCircumstances,
      deathNarrative,
      finalMomentText,
      finalMemory,
      emotionalTone: chosenScenario.emotionalTone,
      emotionalToneLabelThai: chosenScenario.emotionalToneLabelThai,
      betweenWorldsNarrative,
      reincarnationNarrative,
      rebirthSummaryText,
      pastLifeMemoryReflections,
      prologueCompleted: false
    };

    // Apply subtle story flags & memory tags without boosting infant combat stats
    state.storyFlags[record.occupationTag] = true;
    state.storyFlags['isekai_reincarnated'] = true;
    state.storyFlags[`death_cat_${record.deathCategory.toLowerCase()}`] = true;
    if (state.storyMemory) {
      state.storyMemory.flags[record.occupationTag] = true;
      state.storyMemory.flags['isekai_reincarnated'] = true;
      state.storyMemory.majorLifeEvents.unshift({
        id: `mje_prevlife_${state.seed}`,
        tick: 0,
        ageYears: 0,
        ageMonths: 0,
        eventId: record.deathScenarioId,
        title: `อดีตชาติก่อนเกิดใหม่: ${record.deathTitle}`,
        choiceId: 'prologue_rebirth',
        choiceText: 'เริ่มต้นชีวิตใหม่ในโลกเอลโดรา',
        succeeded: true,
        outcomeText: `อดีตชาติ: ${record.occupation} (เสียชีวิตเมื่ออายุ ${record.ageAtDeathYears} ปี จาก${record.deathCause})`,
        outcomeSummary: `อดีตชาติ: ${record.occupation} (${record.ageAtDeathYears} ปี)`,
        impacts: [record.occupationTag, 'isekai_reincarnated']
      });
    }

    return record;
  }

  /**
   * Validates the entire DEATH_SCENARIO_CATALOG for automated testing
   */
  public static validateCatalog(): {
    valid: boolean;
    totalScenarios: number;
    byCategory: Record<string, number>;
    duplicateIds: string[];
    invalidAgeRanges: string[];
    insufficientTemplates: string[];
  } {
    const seenIds = new Set<string>();
    const duplicateIds: string[] = [];
    const invalidAgeRanges: string[] = [];
    const insufficientTemplates: string[] = [];
    const byCategory: Record<string, number> = {};

    for (const sc of DEATH_SCENARIO_CATALOG) {
      if (seenIds.has(sc.id)) {
        duplicateIds.push(sc.id);
      }
      seenIds.add(sc.id);

      byCategory[sc.category] = (byCategory[sc.category] || 0) + 1;

      if (sc.minAge < 16 || sc.maxAge > 100 || sc.minAge > sc.maxAge) {
        invalidAgeRanges.push(`${sc.id} (${sc.minAge}-${sc.maxAge})`);
      }

      if (
        !sc.situationTemplates ||
        sc.situationTemplates.length < 2 ||
        !sc.finalMomentTemplates ||
        sc.finalMomentTemplates.length < 2 ||
        !sc.finalMemoryTemplates ||
        sc.finalMemoryTemplates.length < 2
      ) {
        insufficientTemplates.push(sc.id);
      }
    }

    return {
      valid:
        DEATH_SCENARIO_CATALOG.length >= 30 &&
        duplicateIds.length === 0 &&
        invalidAgeRanges.length === 0 &&
        insufficientTemplates.length === 0,
      totalScenarios: DEATH_SCENARIO_CATALOG.length,
      byCategory,
      duplicateIds,
      invalidAgeRanges,
      insufficientTemplates
    };
  }
}
