import { CareerDefinition, GameState } from '../types/game';
import { CAREERS_DATA, getCareerById } from '../data/careers';
import { isRankAtLeast } from '../data/common';
import { CharacterEngine } from './CharacterEngine';
import { Phase6LifeEngine } from './Phase6LifeEngine';
import { Phase87AwakeningAndSkillEngine } from './Phase87AwakeningAndSkillEngine';
import { getActiveBalanceConfig } from '../data/balanceConfig';

export class CareerEngine {
  /**
   * Phase 10.2 Section 14: Domain-specific career progression calculation.
   * Researchers advance via scholarship/INT, Merchants via commerce/business,
   * Hunters/Adventurers via missions/combat, Craftsmen via craft/study,
   * and Leaders/Nobles via diplomacy/fame.
   */
  public static calculateDomainCareerProgression(
    state: GameState,
    career: CareerDefinition
  ): { expGain: number; perfDelta: number } {
    const cfg = getActiveBalanceConfig();
    const { character, currentFocus } = state;
    const cat = career.category;
    const spec = career.specializationGroup;

    let expGain =
      currentFocus === 'work'
        ? cfg.careerProgression.workFocusExpGain
        : currentFocus === 'study' || currentFocus === 'power' || currentFocus === 'adventure'
        ? cfg.careerProgression.studyOrPowerFocusExpGain
        : cfg.careerProgression.passiveMonthlyExpGain;

    let perfDelta =
      currentFocus === 'work'
        ? 1.8
        : currentFocus === 'rest'
        ? -0.2
        : 0.4;

    if (cat === 'research' || spec === 'SCHOLAR' || spec === 'RESEARCH' || spec === 'MAGIC_PROFESSION') {
      if (currentFocus === 'study' || currentFocus === 'power') {
        expGain += 6;
        perfDelta += 1.1;
      }
      if (character.stats.int >= 45) {
        expGain += Math.min(5, Math.floor((character.stats.int - 35) / 10));
        perfDelta += 0.4;
      }
    } else if (cat === 'commerce' || spec === 'MERCHANT' || spec === 'BUSINESS') {
      if (currentFocus === 'work' || currentFocus === 'social') {
        expGain += 5;
        perfDelta += 0.9;
      }
      const ownedBizCount = (state.businessRegistry || []).filter((b) => b.status === 'ACTIVE').length;
      if (ownedBizCount > 0) {
        expGain += Math.min(6, ownedBizCount * 2);
        perfDelta += 0.5;
      }
    } else if (cat === 'combat' || cat === 'guild' || cat === 'military' || spec === 'HUNTER' || spec === 'ADVENTURER') {
      if (currentFocus === 'adventure' || currentFocus === 'physical' || currentFocus === 'power') {
        expGain += 6;
        perfDelta += 1.2;
      }
      if (character.rankMerit >= 30) {
        expGain += Math.min(5, Math.floor(character.rankMerit / 40));
      }
    } else if (cat === 'craft' || spec === 'CRAFTSMAN') {
      if (currentFocus === 'work' || currentFocus === 'study') {
        expGain += 5;
        perfDelta += 1.0;
      }
      if (character.stats.sense >= 40) {
        expGain += 3;
      }
    } else if (cat === 'noble' || spec === 'NOBILITY' || spec === 'GOVERNMENT') {
      if (currentFocus === 'social' || currentFocus === 'work') {
        expGain += 5;
        perfDelta += 1.0;
      }
      if (character.stats.fame >= 35) {
        expGain += Math.min(4, Math.floor(character.stats.fame / 25));
      }
    } else {
      // Civilian / Hunter Support
      if (currentFocus === 'work' || currentFocus === 'study' || currentFocus === 'social') {
        expGain += 4;
        perfDelta += 0.8;
      }
    }

    return { expGain, perfDelta };
  }

  public static processMonthlyCareer(state: GameState): {
    salaryEarned: number;
    workBonusEarned: number;
    meritEarned: number;
    promotedTo?: string;
    levelPromotedTo?: string;
  } {
    Phase6LifeEngine.ensurePhase6State(state);
    const { character, currentFocus } = state;
    const cp = state.careerProgress!;

    // Prevent duplicate payroll processing in the same monthly tick
    if (cp.lastPayrollTick === state.tick) {
      return { salaryEarned: 0, workBonusEarned: 0, meritEarned: 0 };
    }
    cp.lastPayrollTick = state.tick;

    const ageYears = Math.floor(character.ageMonths / 12);
    let career = getCareerById(character.careerId);

    // Auto-assign entry career at age 15 if still in childhood default
    if (ageYears >= 15 && (!career || career.id === 'career_child')) {
      const defaultEntryId =
        character.world === 'isekai'
          ? character.stats.int >= 26 && character.stats.mana >= 24
            ? 'isekai_apprentice_mage'
            : character.stats.int >= 22
            ? 'isekai_merchant_peddler'
            : 'isekai_apprentice_adventurer'
          : character.awakened
          ? 'hunter_licensed_e'
          : character.stats.int >= 28
          ? 'hunter_assoc_officer'
          : 'hunter_porter';
      this.setCareer(state, defaultEntryId, false);
      career = getCareerById(character.careerId);
    }

    if (!career || career.id === 'career_child' || ageYears < 13) {
      return { salaryEarned: 0, workBonusEarned: 0, meritEarned: 0 };
    }

    // Unemployed state receives 0 regular salary
    if (career.id === 'career_unemployed' || cp.isUnemployed) {
      cp.unemployedMonths += 1;
      return { salaryEarned: 0, workBonusEarned: 0, meritEarned: 0 };
    }

    // Retired / Advisor state receives pension or advisor stipend
    if (cp.isRetired) {
      const pension = Math.max(0, cp.pensionPerMonth);
      if (pension > 0) {
        Phase6LifeEngine.recordTransaction(state, {
          transactionId: `tx_${state.tick}_pension`,
          worldMonth: state.tick,
          source: character.careerName,
          category: 'SALARY',
          amount: pension,
          relatedEntityId: career.id,
          description: cp.isAdvisor
            ? `ค่าตอบแทนที่ปรึกษาอาวุโส: ${character.careerName}`
            : `เงินบำนาญรายเดือน: ${character.careerName}`
        });
      }
      return { salaryEarned: pension, workBonusEarned: 0, meritEarned: 0 };
    }

    // Active Employment: update tenure, experience, and performance using domain-specific formula
    cp.monthsAtCurrentLevel += 1;
    cp.totalWorkingMonths += 1;

    const { expGain, perfDelta } = this.calculateDomainCareerProgression(state, career);
    cp.careerExperience += expGain;

    cp.performanceScore = Math.max(
      20,
      Math.min(100, Number((cp.performanceScore + perfDelta).toFixed(1)))
    );
    state.careerPerformance = cp.performanceScore;

    // Calculate Base Monthly Salary from current Career Level (paid once per month regardless of Focus)
    const levels = career.careerLevels || [];
    const currentStep =
      levels[Math.min(cp.currentLevelIndex, Math.max(0, levels.length - 1))];
    const levelMult = currentStep ? currentStep.salaryMultiplier : 1.0;
    const tenureBonus = 1 + Math.min(0.45, character.careerMonthsServed / 240);
    const salaryEarned = Math.round(career.monthlySalary * levelMult * tenureBonus);

    if (salaryEarned > 0) {
      Phase6LifeEngine.recordTransaction(state, {
        transactionId: `tx_${state.tick}_salary`,
        worldMonth: state.tick,
        source: `${career.name} (${cp.currentLevelTitle})`,
        category: 'SALARY',
        amount: salaryEarned,
        relatedEntityId: career.id,
        description: `เงินเดือนประจำตำแหน่ง "${cp.currentLevelTitle}"`
      });
    }

    // If Focus is WORK: grant extra performance bonus (never double-paying base salary!)
    let workBonusEarned = 0;
    if (currentFocus === 'work') {
      const perfFactor = 0.22 + (cp.performanceScore / 100) * 0.23;
      workBonusEarned = Math.max(10, Math.round(salaryEarned * perfFactor));
      Phase6LifeEngine.recordTransaction(state, {
        transactionId: `tx_${state.tick}_work_bonus`,
        worldMonth: state.tick,
        source: `${career.name} (โบนัสผลงาน)`,
        category: 'WORK_BONUS',
        amount: workBonusEarned,
        relatedEntityId: career.id,
        description: `ค่าตอบแทนพิเศษและโบนัสจากความทุ่มเทในการทำงาน (Focus: ทำงาน)`
      });
    }

    let meritEarned = 0;
    if (
      career.category === 'combat' ||
      career.category === 'guild' ||
      career.category === 'military'
    ) {
      meritEarned = currentFocus === 'adventure' ? 3 : currentFocus === 'work' ? 2 : 1;
      character.rankMerit += meritEarned;
    }

    // 1. Check Multi-Level Promotion within the current career (not automatic every year; requires experience, months, and performance)
    let levelPromotedTo: string | undefined;
    if (levels.length > cp.currentLevelIndex + 1) {
      const nextStep = levels[cp.currentLevelIndex + 1];
      if (
        cp.monthsAtCurrentLevel >= nextStep.minMonthsAtPrevLevel &&
        cp.careerExperience >= nextStep.minCareerExperience &&
        cp.performanceScore >= nextStep.minPerformance
      ) {
        cp.currentLevelIndex += 1;
        cp.currentLevelTitle = nextStep.title;
        cp.monthsAtCurrentLevel = 0;
        levelPromotedTo = nextStep.title;
        if (!character.careerHistory.includes(nextStep.title)) {
          character.careerHistory.push(nextStep.title);
        }
        if (state.reputationBreakdowns) {
          state.reputationBreakdowns.professional = Math.min(
            100,
            state.reputationBreakdowns.professional + 6
          );
        }
      }
    }

    // 2. Check Major Career Track Promotion to higher-tier career when experienced
    let promotedTo: string | undefined;
    if (
      !levelPromotedTo &&
      character.careerMonthsServed >= 24 &&
      cp.currentLevelIndex >= Math.max(1, levels.length - 2) &&
      character.careerMonthsServed % 12 === 0
    ) {
      for (const nextId of career.nextCareers) {
        const nextCareer = getCareerById(nextId);
        if (nextCareer && this.checkCareerEligibility(state, nextCareer, true).eligible) {
          this.setCareer(state, nextCareer.id, false);
          promotedTo = nextCareer.name;
          break;
        }
      }
    }

    CharacterEngine.clampStats(character.stats, ageYears, character.awakened);
    return {
      salaryEarned,
      workBonusEarned,
      meritEarned,
      promotedTo: promotedTo || levelPromotedTo,
      levelPromotedTo
    };
  }

  public static checkCareerEligibility(
    state: GameState,
    targetOrId: CareerDefinition | string,
    isNaturalPromotion = false
  ): { eligible: boolean; reasons: string[] } {
    const target =
      typeof targetOrId === 'string' ? getCareerById(targetOrId) : targetOrId;
    if (!target) {
      return { eligible: false, reasons: ['ไม่พบข้อมูลสายอาชีพ'] };
    }
    const { character, storyFlags } = state;
    const ageYears = Math.floor(character.ageMonths / 12);
    const reasons: string[] = [];

    if (character.careerId === target.id) {
      reasons.push('กำลังประกอบอาชีพนี้อยู่แล้ว');
    }
    if (character.lockedCareers.includes(target.id)) {
      reasons.push('อาชีพนี้ถูกปิดถาวรเนื่องจากคุณเคยสละตำแหน่งไปแล้ว');
    }
    if (target.world !== 'common' && target.world !== character.world) {
      reasons.push('อาชีพนี้ไม่มีในโลกปัจจุบัน');
    }
    if (ageYears < target.minAgeYears) {
      reasons.push(`ต้องมีอายุอย่างน้อย ${target.minAgeYears} ปี`);
    }

    // Prevent switching careers every month for free (must serve at least 12 months unless child or unemployed)
    if (
      !isNaturalPromotion &&
      character.careerId !== 'career_child' &&
      character.careerId !== 'career_unemployed' &&
      character.careerMonthsServed < 12
    ) {
      reasons.push(
        `ต้องทำงานในอาชีพปัจจุบันอย่างน้อย 12 เดือนก่อนย้ายสายงาน (ทำมาแล้ว ${character.careerMonthsServed} เดือน)`
      );
    }

    // Higher education provides a 40% discount on career switch fees
    const hasRelevantEdu = (state.educationHistory || []).some((rec) => {
      const inst = state.educationHistory?.find((e) => e.id === rec.id);
      return Boolean(inst);
    });
    const baseCost = isNaturalPromotion ? 0 : target.switchCostMoney || 0;
    const cost = hasRelevantEdu ? Math.round(baseCost * 0.6) : baseCost;

    if (character.stats.money < cost) {
      reasons.push(`ต้องใช้ค่าธรรมเนียมและทรัพยากรเปลี่ยนสายงาน ${cost} เหรียญ`);
    }

    if (target.rankRequirement && !isRankAtLeast(character.rank, target.rankRequirement)) {
      reasons.push(`ต้องการแรงก์อย่างน้อย Rank ${target.rankRequirement}`);
    }

    if (target.statRequirements) {
      for (const [k, reqVal] of Object.entries(target.statRequirements)) {
        const currentVal = character.stats[k as keyof typeof character.stats];
        if (typeof reqVal === 'number' && currentVal < reqVal) {
          reasons.push(
            `ต้องการค่า ${k.toUpperCase()} อย่างน้อย ${reqVal} (มี ${Math.floor(currentVal)})`
          );
        }
      }
    }

    if (target.requiredFlags) {
      for (const flag of target.requiredFlags) {
        if (!storyFlags[flag] && !(flag === 'hunter_awakened' && character.awakened)) {
          reasons.push(
            flag === 'hunter_awakened'
              ? 'ต้องเป็นผู้ตื่นพลัง (Awakened Hunter)'
              : `ยังไม่ผ่านเงื่อนไขเนื้อเรื่อง (${flag})`
          );
        }
      }
    }

    // Phase 8.7 Section 6: Strict Hunter Career Gate (Post-First Gate, Awakened === true, Active Power, Age >= 15)
    const hunterGate = Phase87AwakeningAndSkillEngine.checkHunterCareerGate(state, target.id);
    if (!hunterGate.allowed && hunterGate.reason) {
      if (!reasons.includes(hunterGate.reason)) {
        reasons.push(hunterGate.reason);
      }
    }

    return {
      eligible: reasons.length === 0,
      reasons
    };
  }

  public static setCareer(
    state: GameState,
    newCareerId: string,
    chargeCost = true
  ): boolean {
    Phase6LifeEngine.ensurePhase6State(state);
    const { character } = state;
    const newCareer = getCareerById(newCareerId);
    if (!newCareer) return false;

    // Phase 8.7 Section 6: Refuse Hunter Combat Career if character has not awakened
    const hunterGate = Phase87AwakeningAndSkillEngine.checkHunterCareerGate(state, newCareerId);
    if (!hunterGate.allowed) {
      return false;
    }

    // If entering an official Hunter combat career, mark Hunter Registration and initial Rank E if NONE
    const isHunterCombatCareer =
      character.world === 'hunter' &&
      (newCareer.id.startsWith('hunter_licensed') ||
        newCareer.id === 'hunter_guild_striker' ||
        newCareer.id === 'hunter_raid_commander' ||
        newCareer.id === 'hunter_national_special');

    if (isHunterCombatCareer && character.awakened) {
      character.hunterRegistered = true;
      character.hunterRegisteredAtTick = character.hunterRegisteredAtTick || state.tick;
      state.storyFlags['registered_hunter'] = true;
      if (character.rank === 'NONE') {
        character.rank = newCareer.rankRequirement && newCareer.rankRequirement !== 'NONE' ? newCareer.rankRequirement : 'E';
        if (state.highestRankAchieved === 'NONE') {
          state.highestRankAchieved = character.rank;
        }
      }
    }

    const currentCareer = getCareerById(character.careerId);
    if (
      currentCareer &&
      currentCareer.permanentLockOnLeave &&
      currentCareer.id !== newCareerId
    ) {
      if (!character.lockedCareers.includes(currentCareer.id)) {
        character.lockedCareers.push(currentCareer.id);
      }
    }

    if (chargeCost && newCareer.switchCostMoney) {
      const hasEdu = (state.educationHistory?.length || 0) > 0;
      const cost = hasEdu
        ? Math.round(newCareer.switchCostMoney * 0.6)
        : newCareer.switchCostMoney;
      Phase6LifeEngine.recordTransaction(state, {
        transactionId: `tx_${state.tick}_career_switch_${newCareer.id}`,
        worldMonth: state.tick,
        source: newCareer.name,
        category: 'OTHER',
        amount: -cost,
        relatedEntityId: newCareer.id,
        description: `ค่าธรรมเนียมและอุปกรณ์เริ่มต้นสายอาชีพ "${newCareer.name}"`
      });
    }

    character.careerId = newCareer.id;
    character.careerName = newCareer.name;
    character.careerMonthsServed = 0;
    if (!character.careerHistory.includes(newCareer.name)) {
      character.careerHistory.push(newCareer.name);
    }

    const firstLevelTitle =
      newCareer.careerLevels?.[0]?.title || newCareer.name;
    state.careerProgress = {
      careerId: newCareer.id,
      currentLevelIndex: 0,
      currentLevelTitle: firstLevelTitle,
      careerExperience: Math.round((state.careerProgress?.careerExperience || 0) * 0.5),
      performanceScore: 58,
      monthsAtCurrentLevel: 0,
      totalWorkingMonths: state.careerProgress?.totalWorkingMonths || 0,
      specializationTrack:
        newCareer.specializationTracks?.[0] || 'General',
      isUnemployed: newCareer.id === 'career_unemployed',
      unemployedMonths: 0,
      isRetired: false,
      isAdvisor: false,
      pensionPerMonth: 0,
      lastPayrollTick: state.careerProgress?.lastPayrollTick ?? -1
    };

    return true;
  }

  public static getAvailableCareersForWorld(state: GameState): {
    career: CareerDefinition;
    eligible: boolean;
    reasons: string[];
  }[] {
    const worldCareers = CAREERS_DATA.filter(
      (c) =>
        c.id !== 'career_child' &&
        (c.world === 'common' || c.world === state.character.world)
    );
    return worldCareers.map((career) => {
      const check = this.checkCareerEligibility(state, career, false);
      return {
        career,
        eligible: check.eligible,
        reasons: check.reasons
      };
    });
  }
}
