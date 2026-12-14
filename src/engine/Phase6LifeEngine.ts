import {
  BusinessEnterpriseRecord,
  DebtRecord,
  EducationRecord,
  FamilyRelationshipRecord,
  FinancialTransactionRecord,
  GameState,
  HunterSocialClassTier,
  InheritancePlanState,
  IsekaiSocialClassTier,
  LifeGoalState,
  LifestyleTier,
  NPCEntity,
  OwnershipRecord,
  PropertyAssetRecord,
  SocialConnectionCategory,
  SocialConnectionRecord
} from '../types/game';
import { SeededRNG } from '../utils/rng';
import { CAREERS_DATA, getCareerById } from '../data/careers';
import { getRankIndex, generateDeterministicNpcThaiName } from '../data/common';
import { RelationshipEngine } from './RelationshipEngine';
import {
  BUSINESS_TEMPLATES,
  EDUCATION_INSTITUTIONS,
  HUNTER_SOCIAL_CLASSES,
  ISEKAI_SOCIAL_CLASSES,
  LIFE_GOAL_CATALOG,
  LIFE_STAGE_INFO,
  LIFESTYLE_CONFIG,
  PROPERTY_ASSET_TEMPLATES,
  getEducationInstitutionById,
  getLifeStageForAgeYears
} from '../data/phase6Catalog';
import { CharacterEngine } from './CharacterEngine';
import { CulturalNamingEngine } from './CulturalNamingEngine';
import { NPCSimulationEngine } from './NPCSimulationEngine';
import { Phase94RelationshipStoryEngine } from './Phase94RelationshipStoryEngine';
import { Phase97CInheritanceEngine } from './Phase97CInheritanceEngine';
import { Phase97DKnowledgeEngine } from './Phase97DKnowledgeEngine';

export class Phase6LifeEngine {
  /**
   * Ensures all Phase 6 state structures are initialized and backward-compatible
   * when creating a new life or migrating an existing save from Phase 1-5.
   */
  public static ensurePhase6State(state: GameState): void {
    const { character, world } = state;
    const ageYears = Math.floor(character.ageMonths / 12);
    const isIsekai = character.world === 'isekai';

    state.lifeStage = getLifeStageForAgeYears(ageYears);

    if (typeof state.enableRomanceAndFamilyContent !== 'boolean') {
      state.enableRomanceAndFamilyContent = true;
    }

    if (!Array.isArray(state.educationHistory)) {
      state.educationHistory = [];
    }
    if (state.activeEducation === undefined) {
      state.activeEducation = null;
    }

    const currentCareer = getCareerById(character.careerId) || CAREERS_DATA[0];
    const defaultLevelTitle =
      currentCareer.careerLevels?.[0]?.title || currentCareer.name;

    if (!state.careerProgress) {
      state.careerProgress = {
        careerId: character.careerId,
        currentLevelIndex: 0,
        currentLevelTitle: defaultLevelTitle,
        careerExperience: character.careerMonthsServed * 8,
        performanceScore: 55,
        monthsAtCurrentLevel: character.careerMonthsServed,
        totalWorkingMonths: character.careerMonthsServed,
        specializationTrack:
          currentCareer.specializationTracks?.[0] || 'General',
        isUnemployed: character.careerId === 'career_unemployed',
        unemployedMonths: 0,
        isRetired: false,
        isAdvisor: false,
        pensionPerMonth: 0,
        lastPayrollTick: -1
      };
    } else if (state.careerProgress.careerId !== character.careerId) {
      state.careerProgress.careerId = character.careerId;
      state.careerProgress.currentLevelIndex = 0;
      state.careerProgress.currentLevelTitle = defaultLevelTitle;
      state.careerProgress.monthsAtCurrentLevel = 0;
      state.careerProgress.isUnemployed = character.careerId === 'career_unemployed';
    }

    if (typeof state.careerPerformance !== 'number') {
      state.careerPerformance = state.careerProgress.performanceScore;
    }

    const initialLifestyle: LifestyleTier =
      character.wealthTier === 'aristocrat'
        ? 'LUXURY'
        : character.wealthTier === 'wealthy'
        ? 'WEALTHY'
        : character.wealthTier === 'middle'
        ? 'COMFORTABLE'
        : character.wealthTier === 'poor'
        ? 'MODEST'
        : 'POOR';

    if (!state.personalFinances) {
      state.personalFinances = {
        cash: Math.max(0, Math.round(character.stats.money)),
        monthlyIncome: 0,
        monthlySalaryIncome: 0,
        monthlyBusinessIncome: 0,
        monthlyInvestmentIncome: 0,
        monthlySpouseContribution: 0,
        monthlyExpenses: 0,
        livingExpenses: 0,
        familyExpenses: 0,
        educationExpenses: 0,
        loanPayments: 0,
        maintenanceExpenses: 0,
        savings: 0,
        totalDebt: 0,
        totalAssetValue: 0,
        businessHoldingsValue: 0,
        netWorth: Math.max(0, Math.round(character.stats.money)),
        lifestyle: initialLifestyle,
        currencyName: isIsekai ? 'เหรียญทองเอลโดรา (EG)' : 'นีโอ-เครดิต (NC)',
        economicIndex: 100,
        missedPaymentsCount: 0,
        creditScore: 72,
        isBankrupt: false,
        bankruptcyCount: 0,
        lastEconomyTick: -1
      };
    }

    // Keep money and cash strictly synchronized
    character.stats.money = Math.max(0, Math.round(character.stats.money));
    state.personalFinances.cash = character.stats.money;

    if (!Array.isArray(state.transactionLedger)) {
      state.transactionLedger = [];
    }
    if (!Array.isArray(state.assets)) {
      state.assets = [];
    }
    if (!Array.isArray(state.debts)) {
      state.debts = [];
    }
    if (!Array.isArray(state.businessRegistry)) {
      state.businessRegistry = [];
    }
    if (!Array.isArray(state.ownershipRecords)) {
      state.ownershipRecords = [];
    }
    if (!Array.isArray(state.childrenIds)) {
      state.childrenIds = state.npcs
        .filter((n) => n.role === 'child')
        .map((n) => n.id);
    }

    // Multi-dimensional NPC fields
    for (const npc of state.npcs) {
      if (typeof npc.respect !== 'number') {
        npc.respect = Math.max(
          0,
          Math.min(100, Math.round(45 + npc.affection * 0.3 + getRankIndex(npc.rank) * 5))
        );
      }
      if (typeof npc.conflict !== 'number') {
        npc.conflict = Math.max(
          0,
          Math.min(100, npc.affection < 0 ? Math.abs(npc.affection) : npc.isRival ? 28 : 5)
        );
      }
      if (typeof npc.familiarity !== 'number') {
        npc.familiarity =
          npc.role === 'parent' || npc.role === 'sibling' || npc.role === 'spouse' || npc.role === 'child'
            ? 85
            : 45;
      }
      if (!Array.isArray(npc.sharedHistory)) {
        npc.sharedHistory = (npc.relationshipMemories || []).map((m) => m.summary);
      }
      if (typeof npc.monthlyIncome !== 'number') {
        const npcAdult = npc.ageMonths >= 18 * 12;
        npc.monthlyIncome =
          npc.alive && npcAdult && !npc.retired
            ? Math.max(30, Math.round(npc.stats.wealth * 1.4 + npc.stats.int * 0.8))
            : 0;
      }
      if (!npc.educationLevel) {
        npc.educationLevel =
          npc.stats.int >= 65
            ? 'การศึกษาชั้นสูง'
            : npc.stats.int >= 40
            ? 'การศึกษาสามัญ/วิชาชีพ'
            : 'การศึกษาพื้นฐาน';
      }
    }

    // Family Relationships & Household
    this.syncFamilyAndHousehold(state);

    // Social Connections
    this.syncSocialConnections(state);

    // Reputation Breakdowns
    if (!state.reputationBreakdowns) {
      state.reputationBreakdowns = {
        personal: Math.min(100, Math.max(10, Math.round(30 + character.stats.fame * 0.6))),
        professional: Math.min(100, Math.max(5, Math.round(15 + character.stats.fame * 0.7))),
        faction: Math.min(100, Math.max(0, Math.round(character.guildReputation || 20))),
        publicRecognition: Math.min(100, Math.max(0, Math.round(character.stats.fame)))
      };
    }

    // Social Class
    if (!state.socialClass) {
      const initScore = this.computeSocialClassScore(state);
      const cls = this.resolveSocialClassFromScore(character.world, initScore);
      state.socialClass = {
        tier: cls.tier,
        labelThai: cls.labelThai,
        rankIndex: cls.rankIndex,
        score: initScore,
        mobilityHistory: []
      };
      character.socialClass = cls.labelThai;
    }

    // Political Influence
    if (!state.politicalInfluence) {
      const mainFaction = world.factions[0];
      state.politicalInfluence = {
        score: Math.min(100, Math.round(character.stats.fame * 0.35 + (state.socialClass?.score || 20) * 0.25)),
        officeTitle: 'พลเมืองทั่วไป',
        affiliatedInstitution: isIsekai ? 'สภาเมืองเอลโดรา' : 'สภาบริหารมหานครนีโอ-แบงค็อก',
        factionId: character.factionId || mainFaction?.id || null,
        supportedPolicy: isIsekai
          ? 'ส่งเสริมการค้าและเสถียรภาพชายแดน'
          : 'พัฒนาระบบเตือนภัยเกตและสวัสดิการเมือง',
        publicSupport: 35,
        policyHistory: []
      };
    }

    // Life Goals
    if (!Array.isArray(state.lifeGoals) || state.lifeGoals.length === 0) {
      const worldGoals = LIFE_GOAL_CATALOG.filter((g) => g.world === character.world);
      state.lifeGoals = worldGoals.map((g, idx) => ({
        ...g,
        currentTier: 0,
        progressPct: 0,
        status: idx < 2 ? 'ACTIVE' : 'ABANDONED',
        switchedCount: 0
      }));
    }

    // Inheritance Plan
    if (!state.inheritancePlan) {
      const defaultHeir =
        state.npcs.find((n) => n.alive && (n.role === 'child' || n.role === 'spouse')) ||
        state.npcs.find((n) => n.alive && n.role === 'sibling');
      state.inheritancePlan = {
        primaryHeirNpcId: defaultHeir?.id || null,
        primaryHeirName: defaultHeir?.name || 'กองทุนสาธารณประโยชน์แห่งเมือง',
        distributionRule: 'EQUAL_FAMILY'
      };
    }

    this.recalculateNetWorth(state);
  }

  /**
   * Strict Transaction Ledger Recorder with Duplicate Prevention.
   * Returns false if transactionId has already been processed.
   */
  public static recordTransaction(
    state: GameState,
    tx: FinancialTransactionRecord
  ): boolean {
    this.ensurePhase6State(state);
    const ledger = state.transactionLedger!;
    if (ledger.some((item) => item.transactionId === tx.transactionId)) {
      return false;
    }

    const pf = state.personalFinances!;
    const currentCash = Math.max(0, Math.round(state.character.stats.money));

    if (tx.amount >= 0) {
      const newCash = currentCash + Math.round(tx.amount);
      state.character.stats.money = newCash;
      pf.cash = newCash;
    } else {
      const outflow = Math.abs(Math.round(tx.amount));
      if (currentCash >= outflow) {
        const newCash = currentCash - outflow;
        state.character.stats.money = newCash;
        pf.cash = newCash;
      } else {
        // Use remaining cash down to 0, then draw from savings or convert shortfall to emergency debt
        const shortfall = outflow - currentCash;
        state.character.stats.money = 0;
        pf.cash = 0;

        if (pf.savings >= shortfall) {
          pf.savings -= shortfall;
          if (state.economy95?.bankAccount) {
            state.economy95.bankAccount.balance = Math.max(0, Math.round(pf.savings));
          }
        } else {
          const debtNeeded = shortfall - pf.savings;
          pf.savings = 0;
          if (state.economy95?.bankAccount) {
            state.economy95.bankAccount.balance = 0;
          }
          this.addOrIncreaseArrearsDebt(state, debtNeeded, tx.description || tx.note || tx.category);
        }
      }
    }

    ledger.unshift({
      ...tx,
      amount: Math.round(tx.amount)
    });

    if (ledger.length > 600) {
      ledger.length = 600;
    }

    this.recalculateNetWorth(state);
    return true;
  }

  private static addOrIncreaseArrearsDebt(
    state: GameState,
    shortfallAmount: number,
    reason: string
  ): void {
    if (shortfallAmount <= 0) return;
    const debts = state.debts!;
    const existingArrears = debts.find(
      (d) => d.category === 'emergency' && d.status !== 'PAID_OFF'
    );
    if (existingArrears) {
      existingArrears.remainingBalance += shortfallAmount;
      existingArrears.principal += shortfallAmount;
      existingArrears.monthlyPayment = Math.max(
        15,
        Math.round(existingArrears.remainingBalance * 0.08)
      );
      existingArrears.status = 'ARREARS';
    } else {
      debts.push({
        id: `debt_arrears_${state.tick}`,
        name: 'หนี้ค้างชำระค่าครองชีพและภาระฉุกเฉิน',
        category: 'emergency',
        principal: shortfallAmount,
        interestRateMonthly: 0.01,
        remainingBalance: shortfallAmount,
        monthlyPayment: Math.max(12, Math.round(shortfallAmount * 0.08)),
        creditorId: 'creditor_city_bank',
        creditorName:
          state.character.world === 'isekai'
            ? 'หอการเงินหลวงเอลโดรา'
            : 'ธนาคารกลางนีโอ-แบงค็อก',
        status: 'ARREARS',
        createdTick: state.tick,
        lastInterestTick: state.tick,
        missedMonths: 1
      });
    }
    state.personalFinances!.missedPaymentsCount += 1;
    state.personalFinances!.creditScore = Math.max(
      10,
      state.personalFinances!.creditScore - 4
    );
    if (reason) {
      state.character.stats.stress = Math.min(100, (state.character.stats.stress || 0) + 2);
    }
  }

  public static recalculateNetWorth(state: GameState): void {
    const pf = state.personalFinances;
    if (!pf) return;
    pf.cash = Math.max(0, Math.round(state.character.stats.money));

    const totalAssetVal = (state.assets || []).reduce(
      (sum, a) => sum + Math.round(a.currentValue * (a.ownershipShare / 100)),
      0
    );
    const totalBizVal = (state.businessRegistry || [])
      .filter((b) => b.status !== 'BANKRUPT' && b.status !== 'SOLD')
      .reduce(
        (sum, b) =>
          sum + Math.round((b.capital + b.cash + b.assets) * (b.playerOwnershipPct / 100)),
        0
      );
    const totalDebtVal = (state.debts || [])
      .filter((d) => d.status !== 'PAID_OFF')
      .reduce((sum, d) => sum + Math.round(d.remainingBalance), 0);

    pf.totalAssetValue = totalAssetVal;
    pf.businessHoldingsValue = totalBizVal;
    pf.totalDebt = totalDebtVal;

    let extraEconVal = 0;
    const econ = state.economy95;
    if (econ) {
      pf.savings = Math.max(0, Math.round(econ.bankAccount.balance));
      const market =
        econ.regionalMarkets[econ.playerCurrentRegionId] ||
        Object.values(econ.regionalMarkets)[0];
      for (const [cmdId, qty] of Object.entries(econ.playerCommodityInventory || {})) {
        if (qty <= 0) continue;
        const unitVal = market?.commodities[cmdId]?.merchantBuyPrice || 0;
        extraEconVal += Math.round(unitVal * qty);
      }
      for (const inv of econ.investments || []) {
        if (inv.status === 'ACTIVE') {
          extraEconVal += Math.round(inv.currentValuation);
        }
      }
      for (const sh of econ.shipments || []) {
        if (sh.status === 'IN_TRANSIT' || sh.status === 'DELAYED') {
          extraEconVal += Math.round(sh.unitPurchaseCost * sh.quantitySent);
        }
      }
    }

    pf.netWorth = pf.cash + pf.savings + totalAssetVal + totalBizVal + extraEconVal - totalDebtVal;
  }

  // =====================================================
  // STEP 2: LIFE STAGE & ADVANCED EDUCATION SYSTEM
  // =====================================================
  public static checkEducationEligibility(
    state: GameState,
    institutionId: string
  ): { eligible: boolean; reasons: string[] } {
    this.ensurePhase6State(state);
    const inst = getEducationInstitutionById(institutionId);
    if (!inst) return { eligible: false, reasons: ['ไม่พบสถาบันการศึกษา'] };

    const { character } = state;
    const ageYears = Math.floor(character.ageMonths / 12);
    const reasons: string[] = [];

    if (inst.world !== character.world) {
      reasons.push('สถาบันนี้ไม่ได้อยู่ในโลกปัจจุบัน');
    }
    if (state.activeEducation && state.activeEducation.institutionId === inst.id) {
      reasons.push('กำลังศึกษาอยู่ในสถาบันนี้แล้ว');
    }
    if (state.educationHistory?.some((e) => e.institutionId === inst.id)) {
      reasons.push('สำเร็จการศึกษาหลักสูตรนี้ไปแล้ว');
    }
    if (ageYears < inst.entryRequirements.minAgeYears) {
      reasons.push(`ต้องมีอายุอย่างน้อย ${inst.entryRequirements.minAgeYears} ปี`);
    }
    if (
      inst.entryRequirements.maxAgeYears &&
      ageYears > inst.entryRequirements.maxAgeYears
    ) {
      reasons.push(`อายุเกินเกณฑ์รับสมัคร (${inst.entryRequirements.maxAgeYears} ปี)`);
    }
    if (
      inst.entryRequirements.minInt &&
      character.stats.int < inst.entryRequirements.minInt
    ) {
      reasons.push(
        `ต้องการค่า INT ≥ ${inst.entryRequirements.minInt} (มี ${Math.floor(character.stats.int)})`
      );
    }
    if (
      inst.entryRequirements.minMana &&
      character.stats.mana < inst.entryRequirements.minMana
    ) {
      reasons.push(
        `ต้องการค่า MANA ≥ ${inst.entryRequirements.minMana} (มี ${Math.floor(character.stats.mana)})`
      );
    }
    if (
      inst.entryRequirements.minStr &&
      character.stats.str < inst.entryRequirements.minStr
    ) {
      reasons.push(
        `ต้องการค่า STR ≥ ${inst.entryRequirements.minStr} (มี ${Math.floor(character.stats.str)})`
      );
    }
    if (
      inst.entryRequirements.minSocialClassScore &&
      (state.socialClass?.score || 0) < inst.entryRequirements.minSocialClassScore
    ) {
      reasons.push(
        `ต้องการคะแนนสถานะทางสังคม ≥ ${inst.entryRequirements.minSocialClassScore}`
      );
    }

    return {
      eligible: reasons.length === 0,
      reasons
    };
  }

  public static enrollInEducation(
    state: GameState,
    institutionId: string,
    allowStudentLoan = true
  ): { success: boolean; message: string } {
    this.ensurePhase6State(state);
    const check = this.checkEducationEligibility(state, institutionId);
    if (!check.eligible) {
      return {
        success: false,
        message: `ไม่สามารถเข้าเรียนได้: ${check.reasons.join(' · ')}`
      };
    }

    const inst = getEducationInstitutionById(institutionId)!;
    const firstMonthFee = inst.tuitionPerMonth;

    if (state.character.stats.money < firstMonthFee && !allowStudentLoan) {
      return {
        success: false,
        message: `เงินสดไม่พอจ่ายค่าเล่าเรียน (${firstMonthFee}/เดือน)`
      };
    }

    const mentorNpc = state.npcs.find((n) => n.alive && n.role === 'mentor');
    const teacherQuality = Math.min(
      100,
      Math.round(inst.reputation * 0.7 + (mentorNpc ? mentorNpc.stats.int * 0.3 : 20))
    );

    state.activeEducation = {
      institutionId: inst.id,
      institutionName: inst.name,
      enrolledAtTick: state.tick,
      monthsCompleted: 0,
      durationMonths: inst.durationMonths,
      progressPct: 0,
      gpaScore: Math.min(95, Math.max(50, Math.round(45 + state.character.stats.int * 0.5))),
      tuitionPerMonth: inst.tuitionPerMonth,
      teacherQuality
    };

    return {
      success: true,
      message: `ลงทะเบียนเข้าศึกษาที่ "${inst.name}" (หลักสูตร ${inst.durationMonths} เดือน) สำเร็จ!`
    };
  }

  public static processMonthlyEducation(
    state: GameState,
    rng: SeededRNG
  ): { logs: string[]; graduatedRecord?: EducationRecord } {
    this.ensurePhase6State(state);
    const logs: string[] = [];
    const { character } = state;
    const ageYears = Math.floor(character.ageMonths / 12);
    const ageRemMonths = character.ageMonths % 12;

    // Auto-enroll childhood education at age 6 if not enrolled
    if (
      ageYears === 6 &&
      ageRemMonths === 0 &&
      !state.activeEducation &&
      state.educationHistory!.length === 0
    ) {
      const defaultSchoolId =
        character.world === 'isekai'
          ? character.stats.money >= 20
            ? 'edu_isekai_community'
            : 'edu_isekai_family'
          : 'edu_hunter_general_school';
      this.enrollInEducation(state, defaultSchoolId, true);
      const enrolledEdu = state.activeEducation as GameState['activeEducation'];
      if (enrolledEdu) {
        logs.push(`เข้าสู่วัยเรียน: เริ่มต้นศึกษาที่ "${enrolledEdu.institutionName}"`);
      }
    }

    const active = state.activeEducation;
    if (!active) return { logs };

    const inst = getEducationInstitutionById(active.institutionId);
    if (!inst) {
      state.activeEducation = null;
      return { logs };
    }

    // Pay monthly tuition if age >= 12 (childhood basic education is covered by family unless poor)
    const familyCoversTuition =
      ageYears < 15 &&
      (character.wealthTier === 'middle' ||
        character.wealthTier === 'wealthy' ||
        character.wealthTier === 'aristocrat');

    if (active.tuitionPerMonth > 0 && !familyCoversTuition) {
      this.recordTransaction(state, {
        transactionId: `tx_${state.tick}_edu_${active.institutionId}`,
        worldMonth: state.tick,
        source: active.institutionName,
        category: 'EDUCATION_TUITION',
        amount: -active.tuitionPerMonth,
        relatedEntityId: active.institutionId,
        description: `ค่าเล่าเรียนรายเดือน: ${active.institutionName}`
      });
    }

    // Monthly study progress ( strictly 1 month per tick - never finishes multi-year course in 1 month )
    active.monthsCompleted += 1;
    active.progressPct = Math.min(
      100,
      Math.round((active.monthsCompleted / Math.max(1, active.durationMonths)) * 100)
    );

    const studyFocusBonus = state.currentFocus === 'study' ? 1.8 : 0.7;
    const intFactor = (character.stats.int - 35) * 0.04;
    const teacherFactor = (active.teacherQuality - 50) * 0.02;
    active.gpaScore = Math.max(
      40,
      Math.min(100, Number((active.gpaScore + studyFocusBonus * 0.35 + intFactor + teacherFactor).toFixed(1)))
    );

    // Extra knowledge growth while enrolled
    character.stats.int = Math.min(
      100,
      Number((character.stats.int + (state.currentFocus === 'study' ? 0.32 : 0.14)).toFixed(2))
    );

    if (active.monthsCompleted >= active.durationMonths) {
      const honors = active.gpaScore >= 82;
      const record: EducationRecord = {
        id: `edurec_${state.tick}_${inst.id}`,
        institutionId: inst.id,
        institutionName: inst.name,
        educationType: inst.educationType,
        enrolledTick: active.enrolledAtTick,
        completedTick: state.tick,
        graduatedAgeYears: ageYears,
        finalScore: Math.round(active.gpaScore),
        honors,
        skillsGranted: [...inst.skillsGranted]
      };
      state.educationHistory!.push(record);
      state.activeEducation = null;

      // Grant skills from curriculum
      for (const skId of inst.skillsGranted) {
        const existingSk = character.skills.find((s) => s.id === skId);
        if (existingSk) {
          existingSk.level = Math.min(10, existingSk.level + 1);
        } else {
          character.skills.push({ id: skId, level: 1, exp: 0 });
        }
      }

      // Boost professional reputation
      if (state.reputationBreakdowns) {
        state.reputationBreakdowns.professional = Math.min(
          100,
          state.reputationBreakdowns.professional + (honors ? 14 : 8)
        );
      }
      character.achievements.push(
        `สำเร็จการศึกษาจาก "${inst.name}"${honors ? ' (เกียรตินิยม)' : ''} ตอนอายุ ${ageYears} ปี`
      );
      state.storyFlags[`graduated_${inst.id}`] = true;
      state.storyFlags['has_higher_education'] =
        inst.durationMonths >= 24 && inst.entryRequirements.minAgeYears >= 12;

      logs.push(
        `🎓 สำเร็จการศึกษาจาก "${inst.name}" ด้วยคะแนน ${record.finalScore}/100${
          honors ? ' (เกียรตินิยม!)' : ''
        }`
      );
      return { logs, graduatedRecord: record };
    }

    if (rng.chance(0.01)) {
      // Minor study milestone
    }
    return { logs };
  }

  // =====================================================
  // STEP 4 & 5: PERSONAL ECONOMY, COST OF LIVING, BUSINESS, ASSETS, DEBT
  // =====================================================
  public static processMonthlyPersonalEconomy(
    state: GameState,
    rng: SeededRNG,
    salaryEarnedThisMonth: number,
    workBonusEarnedThisMonth: number
  ): { logs: string[] } {
    this.ensurePhase6State(state);
    const pf = state.personalFinances!;
    if (pf.lastEconomyTick === state.tick) {
      return { logs: [] };
    }
    pf.lastEconomyTick = state.tick;

    const logs: string[] = [];
    const { character, world } = state;
    const ageYears = Math.floor(character.ageMonths / 12);

    // 1. Update Regional Economic Index (normal months: 85-130, crisis/war: up to 160)
    const activeCrisisCount = (world.activeCrises || []).filter((c) => !c.resolved).length;
    const targetEconIdx = Math.round(
      100 +
        (65 - world.economy) * 0.35 +
        world.warTension * 0.2 +
        activeCrisisCount * 8
    );
    const deltaIdx = Math.max(-4, Math.min(4, targetEconIdx - pf.economicIndex));
    pf.economicIndex = Math.max(75, Math.min(165, pf.economicIndex + deltaIdx));

    // 2. Process Businesses (Revenue - Operating Costs -> Owner Distribution)
    // Phase 9.5: When economy95 is active, Phase95EconomyEngine executes full realistic accounting
    // (Revenue - COGS - OpEx - Interest - Tax) once per month to guarantee zero double-processing.
    let totalBizDistribution = 0;
    if (!state.economy95) {
    for (const biz of state.businessRegistry!) {
      if (biz.status === 'BANKRUPT' || biz.status === 'SOLD') continue;
      if (biz.lastProcessedTick === state.tick) continue;
      biz.lastProcessedTick = state.tick;

      const worldEconFactor = Math.max(0.55, Math.min(1.45, world.economy / 72));
      const warPenalty = world.warTension >= 65 ? 0.82 : 1.0;
      const levelMult = 1 + (biz.businessLevel - 1) * 0.35;
      const repMult = 0.8 + (biz.reputation / 100) * 0.45;
      const intBonus = 1 + Math.max(0, character.stats.int - 35) * 0.004;
      const noise = 0.92 + rng.next() * 0.18;

      const tpl = BUSINESS_TEMPLATES.find((t) => t.id === biz.templateId);
      const baseRev = tpl ? tpl.baseRevenue : biz.monthlyRevenue || 150;
      const baseCost = tpl ? tpl.baseOperatingCost : biz.monthlyOperatingCosts || 95;

      const monthlyRev = Math.round(
        baseRev * levelMult * worldEconFactor * warPenalty * repMult * intBonus * noise
      );
      const monthlyCost = Math.round(
        baseCost * levelMult * (pf.economicIndex / 100) * (0.95 + biz.employees * 0.015)
      );

      biz.monthlyRevenue = monthlyRev;
      biz.monthlyOperatingCosts = monthlyCost;
      const operatingProfit = monthlyRev - monthlyCost;
      biz.lastOperatingProfit = operatingProfit;

      if (operatingProfit >= 0) {
        // Retain 45% in business cash reserves, distribute 55% to owners
        const retained = Math.round(operatingProfit * 0.45);
        const distributable = operatingProfit - retained;
        biz.cash += retained;
        const playerShare = Math.round(distributable * (biz.playerOwnershipPct / 100));
        biz.lastOwnerDistribution = playerShare;
        biz.status = biz.reputation >= 70 ? 'EXPANDING' : 'ACTIVE';

        if (playerShare > 0) {
          this.recordTransaction(state, {
            transactionId: `tx_${state.tick}_biz_dist_${biz.id}`,
            worldMonth: state.tick,
            source: biz.name,
            category: 'BUSINESS_DISTRIBUTION',
            amount: playerShare,
            relatedEntityId: biz.id,
            description: `เงินปันผลกำไรจากกิจการ "${biz.name}" (${biz.playerOwnershipPct}%)`
          });
          totalBizDistribution += playerShare;
        }
      } else {
        // Operating loss absorbed by business cash reserves first
        const loss = Math.abs(operatingProfit);
        biz.lastOwnerDistribution = 0;
        if (biz.cash >= loss) {
          biz.cash -= loss;
          biz.status = 'STRUGGLING';
        } else {
          const remainingLoss = loss - biz.cash;
          biz.cash = 0;
          biz.assets = Math.max(0, biz.assets - remainingLoss);
          biz.status = 'STRUGGLING';

          if (biz.assets <= 0) {
            biz.status = 'BANKRUPT';
            logs.push(`⚠️ กิจการ "${biz.name}" ประสบภาวะขาดทุนสะสมจนต้องปิดกิจการ (ล้มละลาย)`);
            character.failures.push(`กิจการ "${biz.name}" ล้มละลายในวัย ${ageYears} ปี`);
          }
        }
      }
    }
    }

    // 3. Process Investment & Property Assets
    let totalAssetIncome = 0;
    let totalAssetMaint = 0;
    for (const asset of state.assets!) {
      const tpl = PROPERTY_ASSET_TEMPLATES.find((t) => t.id === asset.templateId);
      const vol = tpl ? tpl.volatility : 0.02;
      const econDrift = (world.economy - 60) * 0.0008;
      const valueChangeFactor = 1 + econDrift + (rng.next() * 2 - 1) * vol * 0.35;
      asset.currentValue = Math.max(
        Math.round(asset.purchasePrice * 0.35),
        Math.round(asset.currentValue * valueChangeFactor)
      );

      const incRate = tpl ? tpl.monthlyIncomeRate : 0.008;
      const maintRate = tpl ? tpl.monthlyMaintenanceRate : 0.002;
      asset.monthlyIncome = Math.round(
        asset.currentValue * incRate * (asset.ownershipShare / 100)
      );
      asset.monthlyMaintenance = Math.round(
        asset.currentValue * maintRate * (asset.ownershipShare / 100)
      );

      if (asset.monthlyIncome > 0) {
        totalAssetIncome += asset.monthlyIncome;
      }
      if (asset.monthlyMaintenance > 0) {
        totalAssetMaint += asset.monthlyMaintenance;
      }
    }

    if (totalAssetIncome > 0) {
      this.recordTransaction(state, {
        transactionId: `tx_${state.tick}_asset_income`,
        worldMonth: state.tick,
        source: 'พอร์ตทรัพย์สินและการลงทุน',
        category: 'INVESTMENT_INCOME',
        amount: totalAssetIncome,
        description: 'ผลตอบแทนค่าเช่าและเงินปันผลจากทรัพย์สิน'
      });
    }

    // 4. Household & Spouse Contribution (Only living adult spouse contributes!)
    this.syncFamilyAndHousehold(state);
    const livingSpouse = state.npcs.find((n) => n.role === 'spouse' && n.alive);
    let spouseContribution = 0;
    if (livingSpouse && livingSpouse.ageMonths >= 18 * 12 && !livingSpouse.retired) {
      const spouseIncome = Math.max(
        35,
        Math.round(livingSpouse.monthlyIncome || livingSpouse.stats.int * 1.4)
      );
      livingSpouse.monthlyIncome = spouseIncome;
      spouseContribution = Math.round(spouseIncome * 0.45);
      if (spouseContribution > 0) {
        this.recordTransaction(state, {
          transactionId: `tx_${state.tick}_spouse_contrib_${livingSpouse.id}`,
          worldMonth: state.tick,
          source: livingSpouse.name,
          category: 'OTHER',
          amount: spouseContribution,
          relatedEntityId: livingSpouse.id,
          description: `เงินสมทบค่าใช้จ่ายครอบครัวจากคู่ครอง (${livingSpouse.name})`
        });
      }
    } else {
      // Ensure dead spouse never has monthlyIncome > 0
      for (const deadSpouse of state.npcs.filter((n) => n.role === 'spouse' && !n.alive)) {
        deadSpouse.monthlyIncome = 0;
      }
    }

    // 5. Cost of Living & Household Expenses (Adult >= 15 pays personal & household expenses)
    let livingCost = 0;
    let familyCost = 0;
    if (ageYears >= 15) {
      // Auto-adjust lifestyle if player cannot sustain luxury/wealthy lifestyle
      this.autoAdjustLifestyleForAffordability(state);

      const lifestyleCfg = LIFESTYLE_CONFIG[pf.lifestyle];
      const baseCost =
        character.world === 'isekai'
          ? lifestyleCfg.baseMonthlyCostIsekai
          : lifestyleCfg.baseMonthlyCostHunter;
      const ownsHome = state.assets!.some((a) => a.category === 'Housing');
      const housingDiscount = ownsHome ? 0.72 : 1.0;

      livingCost = Math.max(
        8,
        Math.round(baseCost * (pf.economicIndex / 100) * housingDiscount)
      );

      const livingDependents = state.npcs.filter(
        (n) =>
          n.alive &&
          ((n.role === 'child' && n.ageMonths < 18 * 12) ||
            (n.role === 'parent' && n.ageMonths >= 62 * 12))
      );
      familyCost = Math.round(
        livingDependents.length * 18 * (pf.economicIndex / 100)
      );

      if (livingCost > 0) {
        this.recordTransaction(state, {
          transactionId: `tx_${state.tick}_living_expense`,
          worldMonth: state.tick,
          source: 'ค่าครองชีพรายเดือน',
          category: 'LIVING_EXPENSE',
          amount: -(livingCost + totalAssetMaint),
          description: `ค่าครองชีพ (${lifestyleCfg.labelThai}) และค่าดูแลทรัพย์สิน`
        });
      }

      if (familyCost > 0) {
        this.recordTransaction(state, {
          transactionId: `tx_${state.tick}_family_expense`,
          worldMonth: state.tick,
          source: 'ค่าใช้จ่ายครัวเรือนและบุตรหลาน',
          category: 'FAMILY_EXPENSE',
          amount: -familyCost,
          description: `ค่าเลี้ยงดูสมาชิกในอุปการะ (${livingDependents.length} คน)`
        });
      }

      character.stats.mood = Math.max(
        0,
        Math.min(100, Number((character.stats.mood + lifestyleCfg.moodBonus * 0.25).toFixed(2)))
      );
    }

    // 6. Process Monthly Debt Interest & Scheduled Repayments (Strictly once per month)
    let totalLoanPaid = 0;
    for (const debt of state.debts!) {
      if (debt.status === 'PAID_OFF' || debt.remainingBalance <= 0) {
        debt.remainingBalance = 0;
        debt.status = 'PAID_OFF';
        continue;
      }
      if (debt.lastInterestTick !== state.tick) {
        debt.lastInterestTick = state.tick;
        const interest = Math.max(
          1,
          Math.round(debt.remainingBalance * debt.interestRateMonthly)
        );
        debt.remainingBalance += interest;
      }

      const paymentDue = Math.min(debt.remainingBalance, debt.monthlyPayment);
      if (state.character.stats.money >= paymentDue) {
        state.character.stats.money -= paymentDue;
        pf.cash = state.character.stats.money;
        debt.remainingBalance -= paymentDue;
        totalLoanPaid += paymentDue;
        if (debt.remainingBalance <= 0) {
          debt.remainingBalance = 0;
          debt.status = 'PAID_OFF';
          pf.creditScore = Math.min(100, pf.creditScore + 5);
          logs.push(`✅ ชำระหนี้ "${debt.name}" ครบถ้วนสมบูรณ์แล้ว!`);
        } else {
          debt.status = 'ACTIVE';
        }
        state.transactionLedger!.unshift({
          transactionId: `tx_${state.tick}_debt_pay_${debt.id}`,
          worldMonth: state.tick,
          source: debt.creditorName,
          category: 'LOAN_PAYMENT',
          amount: -paymentDue,
          relatedEntityId: debt.id,
          description: `ผ่อนชำระหนี้: ${debt.name}`
        });
      } else {
        debt.missedMonths += 1;
        debt.status = 'ARREARS';
        pf.missedPaymentsCount += 1;
        pf.creditScore = Math.max(10, pf.creditScore - 3);
      }
    }

    // Recalculate totalDebt & netWorth before checking Personal Bankruptcy Restructuring
    this.recalculateNetWorth(state);
    const activeArrearsDebts = state.debts!.filter((d) => d.status === 'ARREARS');
    if (
      activeArrearsDebts.length > 0 &&
      pf.totalDebt > Math.max(900, (pf.totalAssetValue + pf.cash) * 1.8) &&
      pf.missedPaymentsCount >= 6
    ) {
      this.executePersonalBankruptcyRestructuring(state, logs);
    }

    // Update monthly summary metrics
    const eduCost = state.activeEducation?.tuitionPerMonth || 0;
    pf.monthlySalaryIncome = salaryEarnedThisMonth + workBonusEarnedThisMonth;
    pf.monthlyBusinessIncome = totalBizDistribution;
    pf.monthlyInvestmentIncome = totalAssetIncome;
    pf.monthlySpouseContribution = spouseContribution;
    pf.monthlyIncome =
      pf.monthlySalaryIncome +
      pf.monthlyBusinessIncome +
      pf.monthlyInvestmentIncome +
      pf.monthlySpouseContribution;

    pf.livingExpenses = livingCost;
    pf.familyExpenses = familyCost;
    pf.educationExpenses = eduCost;
    pf.loanPayments = totalLoanPaid;
    pf.maintenanceExpenses = totalAssetMaint;
    pf.monthlyExpenses =
      livingCost + familyCost + eduCost + totalLoanPaid + totalAssetMaint;

    // Update Household financial stress & stability
    if (state.household) {
      state.household.monthlyExpenses = livingCost + familyCost;
      const netFlow = pf.monthlyIncome - pf.monthlyExpenses;
      if (netFlow < 0 || pf.totalDebt > pf.cash * 2) {
        state.household.financialStress = Math.min(
          100,
          state.household.financialStress + 4
        );
        state.household.familyStability = Math.max(
          15,
          state.household.familyStability - 2
        );
      } else {
        state.household.financialStress = Math.max(
          0,
          state.household.financialStress - 3
        );
        if (state.currentFocus === 'social') {
          state.household.familyStability = Math.min(
            100,
            state.household.familyStability + 3
          );
        }
      }
    }

    // Clamp mood, stress, hp, fame & money so no stat ever dips below 0
    state.character.stats.hp = Math.max(0, Math.min(100, state.character.stats.hp));
    state.character.stats.mood = Math.max(0, Math.min(100, state.character.stats.mood));
    state.character.stats.stress = Math.max(0, Math.min(100, state.character.stats.stress));
    state.character.stats.fame = Math.max(0, Math.min(100, state.character.stats.fame));
    state.character.stats.money = Math.max(0, Math.round(state.character.stats.money));

    // Update Social Class, Politics, Reputation & Life Goals
    this.updateSocialClassAndReputation(state, logs);
    this.evaluateLifeGoals(state, logs);
    this.recalculateNetWorth(state);

    return { logs };
  }

  private static autoAdjustLifestyleForAffordability(state: GameState): void {
    const pf = state.personalFinances!;
    const cash = state.character.stats.money;
    if (pf.lifestyle === 'LUXURY' && cash < 800 && pf.monthlyIncome < 450) {
      pf.lifestyle = 'WEALTHY';
    }
    if (pf.lifestyle === 'WEALTHY' && cash < 300 && pf.monthlyIncome < 180) {
      pf.lifestyle = 'COMFORTABLE';
    }
    if (pf.lifestyle === 'COMFORTABLE' && cash < 80 && pf.monthlyIncome < 65) {
      pf.lifestyle = 'MODEST';
    }
    if (pf.lifestyle === 'MODEST' && cash < 15 && pf.monthlyIncome < 20) {
      pf.lifestyle = 'POOR';
    }
  }

  private static executePersonalBankruptcyRestructuring(
    state: GameState,
    logs: string[]
  ): void {
    const pf = state.personalFinances!;
    pf.isBankrupt = true;
    pf.bankruptcyCount += 1;
    pf.lifestyle = 'POOR';
    pf.creditScore = 20;
    pf.missedPaymentsCount = 0;

    // Liquidate non-essential assets to pay creditors
    let liquidatedValue = 0;
    const remainingAssets: PropertyAssetRecord[] = [];
    for (const asset of state.assets!) {
      liquidatedValue += Math.round(asset.currentValue * 0.75 * (asset.ownershipShare / 100));
    }
    state.assets = remainingAssets;

    // Restructure remaining debts to 35% of balance after liquidation
    for (const debt of state.debts!) {
      if (debt.status === 'PAID_OFF') continue;
      const reduced = Math.max(0, debt.remainingBalance - liquidatedValue);
      liquidatedValue = Math.max(0, liquidatedValue - debt.remainingBalance);
      debt.remainingBalance = Math.round(reduced * 0.35);
      debt.monthlyPayment = Math.max(10, Math.round(debt.remainingBalance * 0.05));
      debt.status = debt.remainingBalance > 0 ? 'ACTIVE' : 'PAID_OFF';
      debt.missedMonths = 0;
    }

    if (state.reputationBreakdowns) {
      state.reputationBreakdowns.personal = Math.max(
        10,
        state.reputationBreakdowns.personal - 15
      );
      state.reputationBreakdowns.professional = Math.max(
        10,
        state.reputationBreakdowns.professional - 12
      );
    }

    const ageYears = Math.floor(state.character.ageMonths / 12);
    state.character.failures.push(
      `ประสบภาวะล้มละลายและต้องปรับโครงสร้างหนี้ในวัย ${ageYears} ปี`
    );
    logs.push(
      `⚖️ เข้าสู่กระบวนการปรับโครงสร้างหนี้และฟื้นฟูทางการเงิน (ยึดทรัพย์สินชำระหนี้และปรับ Lifestyle เป็นแบบประหยัดเพื่อให้เริ่มต้นใหม่ได้)`
    );
  }

  // =====================================================
  // PLAYER ACTIONS: BUSINESS, ASSETS, LOANS, LIFESTYLE
  // =====================================================
  public static startNewBusiness(
    state: GameState,
    templateId: string,
    customName?: string,
    playerSharePct = 100
  ): { success: boolean; message: string; business?: BusinessEnterpriseRecord } {
    this.ensurePhase6State(state);
    const ageYears = Math.floor(state.character.ageMonths / 12);
    if (ageYears < 18) {
      return { success: false, message: 'ต้องมีอายุอย่างน้อย 18 ปีจึงจะจดทะเบียนก่อตั้งธุรกิจได้' };
    }

    const tpl = BUSINESS_TEMPLATES.find((b) => b.id === templateId);
    if (!tpl) {
      return { success: false, message: 'ไม่พบประเภทธุรกิจที่เลือก' };
    }
    if (tpl.world !== state.character.world) {
      return { success: false, message: 'ธุรกิจประเภทนี้ไม่มีในโลกปัจจุบัน' };
    }
    if (tpl.requiredInt && state.character.stats.int < tpl.requiredInt) {
      return {
        success: false,
        message: `ต้องการค่าสติปัญญา (INT) อย่างน้อย ${tpl.requiredInt} (มี ${Math.floor(
          state.character.stats.int
        )})`
      };
    }

    const clampedShare = Math.max(10, Math.min(100, Math.round(playerSharePct)));
    const requiredPlayerCapital = Math.round(tpl.minCapital * (clampedShare / 100));

    if (state.character.stats.money < requiredPlayerCapital) {
      return {
        success: false,
        message: `เงินทุนไม่เพียงพอ (ต้องการ ${requiredPlayerCapital} / มี ${state.character.stats.money})`
      };
    }

    const bizId = `biz_${state.tick}_${state.businessRegistry!.length + 1}`;
    const bizName = customName?.trim() || `${tpl.name} ของ ${state.character.name}`;

    const recorded = this.recordTransaction(state, {
      transactionId: `tx_${state.tick}_biz_start_${bizId}`,
      worldMonth: state.tick,
      source: bizName,
      category: 'BUSINESS_CAPITAL',
      amount: -requiredPlayerCapital,
      relatedEntityId: bizId,
      description: `ลงทุนก่อตั้งกิจการ "${bizName}" (ถือหุ้น ${clampedShare}%)`
    });
    if (!recorded) {
      return { success: false, message: 'ธุรกรรมการก่อตั้งกิจการซ้ำซ้อน' };
    }

    const partnerNpc =
      clampedShare < 100
        ? state.npcs.find((n) => n.alive && n.ageMonths >= 18 * 12 && n.role !== 'child')
        : undefined;

    const ownerIds = partnerNpc ? ['player', partnerNpc.id] : ['player'];

    const newBiz: BusinessEnterpriseRecord = {
      id: bizId,
      templateId: tpl.id,
      name: bizName,
      ownerIds,
      playerOwnershipPct: clampedShare,
      world: tpl.world,
      industry: tpl.industry,
      location: state.world.primaryCityName,
      capital: tpl.minCapital,
      cash: Math.round(tpl.minCapital * 0.35),
      assets: Math.round(tpl.minCapital * 0.65),
      monthlyRevenue: tpl.baseRevenue,
      monthlyOperatingCosts: tpl.baseOperatingCost,
      lastOperatingProfit: tpl.baseRevenue - tpl.baseOperatingCost,
      lastOwnerDistribution: Math.round(
        (tpl.baseRevenue - tpl.baseOperatingCost) * 0.55 * (clampedShare / 100)
      ),
      employees: tpl.baseEmployees,
      businessLevel: 1,
      reputation: 50,
      marketShare: 8,
      risks:
        tpl.riskLevel === 'HIGH'
          ? ['ความผันผวนของเศรษฐกิจโลก', 'วิกฤตสงคราม/ดันเจี้ยนเบรก', 'ต้นทุนปฏิบัติการสูง']
          : ['การแข่งขันในตลาดท้องถิ่น'],
      status: 'ACTIVE',
      foundedTick: state.tick,
      lastProcessedTick: state.tick
    };

    state.businessRegistry!.push(newBiz);

    const ownership: OwnershipRecord = {
      entityId: bizId,
      entityType: 'business',
      entityName: bizName,
      owners: [
        {
          ownerId: 'player',
          ownerName: state.character.name,
          sharePct: clampedShare
        },
        ...(partnerNpc && clampedShare < 100
          ? [
              {
                ownerId: partnerNpc.id,
                ownerName: partnerNpc.name,
                sharePct: 100 - clampedShare
              }
            ]
          : [])
      ]
    };
    state.ownershipRecords!.push(ownership);

    state.character.achievements.push(
      `ก่อตั้งกิจการ "${bizName}" ตอนอายุ ${ageYears} ปี`
    );
    state.storyFlags['is_business_owner'] = true;
    this.recalculateNetWorth(state);

    return {
      success: true,
      message: `ก่อตั้งกิจการ "${bizName}" ด้วยเงินทุน ${requiredPlayerCapital} สำเร็จ!`,
      business: newBiz
    };
  }

  public static manageExistingBusiness(
    state: GameState,
    businessId: string,
    action: 'expand' | 'hire' | 'downsize' | 'inject_capital' | 'sell'
  ): { success: boolean; message: string } {
    this.ensurePhase6State(state);
    const biz = state.businessRegistry!.find((b) => b.id === businessId);
    if (!biz || biz.status === 'BANKRUPT' || biz.status === 'SOLD') {
      return { success: false, message: 'ไม่พบกิจการที่ยังเปิดดำเนินการอยู่' };
    }

    if (action === 'expand') {
      if (biz.businessLevel >= 5) {
        return { success: false, message: 'กิจการอยู่ในระดับสูงสุด (Lv.5) แล้ว' };
      }
      const expandCost = Math.round(biz.capital * 0.6 * biz.businessLevel);
      if (state.character.stats.money < expandCost) {
        return {
          success: false,
          message: `เงินสดไม่พอขยายสาขากิจการ (ต้องการ ${expandCost})`
        };
      }
      this.recordTransaction(state, {
        transactionId: `tx_${state.tick}_biz_expand_${biz.id}_${biz.businessLevel + 1}`,
        worldMonth: state.tick,
        source: biz.name,
        category: 'BUSINESS_CAPITAL',
        amount: -expandCost,
        relatedEntityId: biz.id,
        description: `ขยายสาขาและยกระดับกิจการ "${biz.name}" เป็น Lv.${biz.businessLevel + 1}`
      });
      biz.businessLevel += 1;
      biz.assets += Math.round(expandCost * 0.8);
      biz.cash += Math.round(expandCost * 0.2);
      biz.employees += 4;
      biz.marketShare = Math.min(85, biz.marketShare + 10);
      biz.reputation = Math.min(100, biz.reputation + 8);
      biz.status = 'EXPANDING';
      this.recalculateNetWorth(state);
      return {
        success: true,
        message: `ขยายกิจการ "${biz.name}" สู่ระดับ Lv.${biz.businessLevel} สำเร็จ!`
      };
    }

    if (action === 'hire') {
      const hireCost = 60 * biz.businessLevel;
      if (biz.cash < hireCost && state.character.stats.money < hireCost) {
        return { success: false, message: `งบประมาณไม่พอจ้างพนักงานเพิ่ม (${hireCost})` };
      }
      if (biz.cash >= hireCost) {
        biz.cash -= hireCost;
      } else {
        this.recordTransaction(state, {
          transactionId: `tx_${state.tick}_biz_hire_${biz.id}_${biz.employees}`,
          worldMonth: state.tick,
          source: biz.name,
          category: 'BUSINESS_CAPITAL',
          amount: -hireCost,
          relatedEntityId: biz.id,
          description: `อัดฉีดงบจ้างพนักงานเพิ่มใน "${biz.name}"`
        });
      }
      biz.employees += 2;
      biz.reputation = Math.min(100, biz.reputation + 4);
      this.recalculateNetWorth(state);
      return {
        success: true,
        message: `จ้างพนักงานเพิ่มใน "${biz.name}" (รวม ${biz.employees} คน) เพิ่มกำลังการผลิต!`
      };
    }

    if (action === 'downsize') {
      if (biz.employees <= 2) {
        return { success: false, message: 'จำนวนพนักงานอยู่ในระดับต่ำสุดแล้ว' };
      }
      biz.employees = Math.max(2, biz.employees - 2);
      biz.monthlyOperatingCosts = Math.round(biz.monthlyOperatingCosts * 0.85);
      biz.reputation = Math.max(20, biz.reputation - 5);
      return {
        success: true,
        message: `ลดขนาดองค์กรและต้นทุนรายเดือนของ "${biz.name}" เรียบร้อยแล้ว`
      };
    }

    if (action === 'inject_capital') {
      const injectAmt = Math.max(100, Math.round(biz.capital * 0.25));
      if (state.character.stats.money < injectAmt) {
        return { success: false, message: `เงินสดไม่พออัดฉีดสภาพคล่อง (${injectAmt})` };
      }
      this.recordTransaction(state, {
        transactionId: `tx_${state.tick}_biz_inject_${biz.id}_${biz.cash}`,
        worldMonth: state.tick,
        source: biz.name,
        category: 'BUSINESS_CAPITAL',
        amount: -injectAmt,
        relatedEntityId: biz.id,
        description: `เพิ่มทุนสำรองสภาพคล่องให้ "${biz.name}"`
      });
      biz.cash += injectAmt;
      if (biz.status === 'STRUGGLING') biz.status = 'ACTIVE';
      this.recalculateNetWorth(state);
      return {
        success: true,
        message: `เพิ่มทุนสำรองให้ "${biz.name}" +${injectAmt} สำเร็จ!`
      };
    }

    if (action === 'sell') {
      // Sell business with 8% transaction fee to prevent infinite buy-sell exploit
      const grossVal = Math.round(
        (biz.capital * 0.7 + biz.cash + biz.assets * 0.85) * (biz.playerOwnershipPct / 100)
      );
      const netProceeds = Math.max(50, Math.round(grossVal * 0.92));
      biz.status = 'SOLD';
      biz.playerOwnershipPct = 0;
      this.recordTransaction(state, {
        transactionId: `tx_${state.tick}_biz_sell_${biz.id}`,
        worldMonth: state.tick,
        source: biz.name,
        category: 'ASSET_SALE',
        amount: netProceeds,
        relatedEntityId: biz.id,
        description: `ขายกิจการ "${biz.name}" รับเงินสุทธิหลังหักค่าธรรมเนียม`
      });
      this.recalculateNetWorth(state);
      return {
        success: true,
        message: `ขายกิจการ "${biz.name}" ได้รับเงินสดสุทธิ +${netProceeds}!`
      };
    }

    return { success: false, message: 'คำสั่งไม่ถูกต้อง' };
  }

  public static buyPropertyAsset(
    state: GameState,
    templateId: string,
    ownershipShare = 100
  ): { success: boolean; message: string; asset?: PropertyAssetRecord } {
    this.ensurePhase6State(state);
    const tpl = PROPERTY_ASSET_TEMPLATES.find((a) => a.id === templateId);
    if (!tpl) return { success: false, message: 'ไม่พบรายการทรัพย์สิน' };

    if (tpl.world !== 'common' && tpl.world !== state.character.world) {
      return { success: false, message: 'ทรัพย์สินนี้ไม่มีในโลกปัจจุบัน' };
    }
    if (
      tpl.minSocialClassScore &&
      (state.socialClass?.score || 0) < tpl.minSocialClassScore
    ) {
      return {
        success: false,
        message: `ต้องการสถานะทางสังคมอย่างน้อย ${tpl.minSocialClassScore} จึงจะครอบครองทรัพย์สินระดับนี้ได้`
      };
    }

    const share = Math.max(10, Math.min(100, Math.round(ownershipShare)));
    const econFactor = (state.personalFinances?.economicIndex || 100) / 100;
    const fullPrice = Math.round(tpl.basePrice * econFactor);
    const playerCost = Math.round(fullPrice * (share / 100));

    if (state.character.stats.money < playerCost) {
      return {
        success: false,
        message: `เงินสดไม่พอซื้อทรัพย์สิน (ต้องการ ${playerCost} / มี ${state.character.stats.money})`
      };
    }

    const assetId = `asset_${state.tick}_${state.assets!.length + 1}_${tpl.id}`;
    const ok = this.recordTransaction(state, {
      transactionId: `tx_${state.tick}_buy_asset_${assetId}`,
      worldMonth: state.tick,
      source: tpl.name,
      category: 'ASSET_PURCHASE',
      amount: -playerCost,
      relatedEntityId: assetId,
      description: `ซื้อทรัพย์สิน "${tpl.name}" (สัดส่วน ${share}%)`
    });
    if (!ok) {
      return { success: false, message: 'รายการซื้อทรัพย์สินซ้ำซ้อน' };
    }

    const newAsset: PropertyAssetRecord = {
      id: assetId,
      templateId: tpl.id,
      name: tpl.name,
      category: tpl.category,
      purchasePrice: fullPrice,
      currentValue: fullPrice,
      ownershipShare: share,
      monthlyIncome: Math.round(fullPrice * tpl.monthlyIncomeRate * (share / 100)),
      monthlyMaintenance: Math.round(fullPrice * tpl.monthlyMaintenanceRate * (share / 100)),
      liquidity: tpl.liquidity,
      acquiredTick: state.tick
    };

    state.assets!.push(newAsset);
    state.ownershipRecords!.push({
      entityId: assetId,
      entityType: 'asset',
      entityName: tpl.name,
      owners: [
        {
          ownerId: 'player',
          ownerName: state.character.name,
          sharePct: share
        }
      ]
    });

    if (tpl.category === 'Housing' && state.household) {
      state.household.homeId = assetId;
      state.household.homeName = tpl.name;
    }

    this.recalculateNetWorth(state);
    return {
      success: true,
      message: `ซื้อ "${tpl.name}" มูลค่า ${playerCost} สำเร็จ!`,
      asset: newAsset
    };
  }

  public static sellPropertyAsset(
    state: GameState,
    assetId: string
  ): { success: boolean; message: string } {
    this.ensurePhase6State(state);
    const idx = state.assets!.findIndex((a) => a.id === assetId);
    if (idx === -1) return { success: false, message: 'ไม่พบทรัพย์สินที่ต้องการขาย' };

    const asset = state.assets![idx];
    // Apply liquidity transaction fee (HIGH=4%, MEDIUM=7%, LOW=12%) to prevent infinite buy-sell cycling exploit
    const feeRate =
      asset.liquidity === 'HIGH' ? 0.04 : asset.liquidity === 'MEDIUM' ? 0.07 : 0.12;
    const grossShareVal = Math.round(
      asset.currentValue * (asset.ownershipShare / 100)
    );
    const netProceeds = Math.max(10, Math.round(grossShareVal * (1 - feeRate)));

    state.assets!.splice(idx, 1);
    state.ownershipRecords = state.ownershipRecords!.filter(
      (o) => o.entityId !== assetId
    );

    this.recordTransaction(state, {
      transactionId: `tx_${state.tick}_sell_asset_${assetId}`,
      worldMonth: state.tick,
      source: asset.name,
      category: 'ASSET_SALE',
      amount: netProceeds,
      relatedEntityId: assetId,
      description: `ขายทรัพย์สิน "${asset.name}" รับเงินสุทธิหลังหักค่าธรรมเนียมสภาพคล่อง`
    });

    this.recalculateNetWorth(state);
    return {
      success: true,
      message: `ขาย "${asset.name}" ได้รับเงินสดสุทธิ +${netProceeds}!`
    };
  }

  public static takeLoan(
    state: GameState,
    amount: number,
    category: DebtRecord['category'],
    purposeName: string
  ): { success: boolean; message: string; debt?: DebtRecord } {
    this.ensurePhase6State(state);
    const pf = state.personalFinances!;
    if (pf.creditScore < 25) {
      return {
        success: false,
        message: 'คะแนนเครดิตต่ำเกินเกณฑ์อนุมัติสินเชื่อ กรุณาชำระหนี้ค้างชำระก่อน'
      };
    }

    const loanAmt = Math.max(50, Math.min(5000, Math.round(amount)));
    const debtId = `debt_${state.tick}_${state.debts!.length + 1}`;
    const rate =
      category === 'education'
        ? 0.004
        : category === 'housing'
        ? 0.005
        : category === 'business'
        ? 0.007
        : 0.01;

    const newDebt: DebtRecord = {
      id: debtId,
      name: purposeName,
      category,
      principal: loanAmt,
      interestRateMonthly: rate,
      remainingBalance: loanAmt,
      monthlyPayment: Math.max(15, Math.round(loanAmt * 0.045)),
      creditorId: 'creditor_primary_institution',
      creditorName:
        state.character.world === 'isekai'
          ? 'บรรษัทการเงินหอการค้าเอลโดรา'
          : 'สถาบันสินเชื่อรวมมหานครนีโอ-แบงค็อก',
      status: 'ACTIVE',
      createdTick: state.tick,
      lastInterestTick: state.tick,
      missedMonths: 0
    };

    state.debts!.push(newDebt);
    this.recordTransaction(state, {
      transactionId: `tx_${state.tick}_loan_draw_${debtId}`,
      worldMonth: state.tick,
      source: newDebt.creditorName,
      category: 'OTHER',
      amount: loanAmt,
      relatedEntityId: debtId,
      description: `เบิกเงินกู้สินเชื่อ: ${purposeName}`
    });

    this.recalculateNetWorth(state);
    return {
      success: true,
      message: `ได้รับอนุมัติสินเชื่อ "${purposeName}" จำนวน +${loanAmt} (ผ่อนชำระ ${newDebt.monthlyPayment}/เดือน)`,
      debt: newDebt
    };
  }

  public static repayDebtManual(
    state: GameState,
    debtId: string,
    amount?: number
  ): { success: boolean; message: string } {
    this.ensurePhase6State(state);
    const debt = state.debts!.find((d) => d.id === debtId && d.status !== 'PAID_OFF');
    if (!debt) return { success: false, message: 'ไม่พบรายการหนี้สินที่ค้างชำระ' };

    const payAmt = Math.min(
      debt.remainingBalance,
      amount ? Math.round(amount) : debt.remainingBalance
    );
    if (state.character.stats.money < payAmt) {
      return {
        success: false,
        message: `เงินสดไม่พอชำระหนี้ (ต้องการ ${payAmt} / มี ${state.character.stats.money})`
      };
    }

    state.character.stats.money -= payAmt;
    state.personalFinances!.cash = state.character.stats.money;
    debt.remainingBalance -= payAmt;
    if (debt.remainingBalance <= 0) {
      debt.remainingBalance = 0;
      debt.status = 'PAID_OFF';
      state.personalFinances!.creditScore = Math.min(
        100,
        state.personalFinances!.creditScore + 6
      );
    }

    state.transactionLedger!.unshift({
      transactionId: `tx_${state.tick}_manual_debt_${debt.id}_${debt.remainingBalance}`,
      worldMonth: state.tick,
      source: debt.creditorName,
      category: 'LOAN_PAYMENT',
      amount: -payAmt,
      relatedEntityId: debt.id,
      description: `ชำระคืนเงินต้นหนี้ "${debt.name}"`
    });

    this.recalculateNetWorth(state);
    return {
      success: true,
      message:
        debt.status === 'PAID_OFF'
          ? `ปิดบัญชีหนี้ "${debt.name}" ครบถ้วนแล้ว!`
          : `ชำระหนี้ "${debt.name}" จำนวน ${payAmt} (คงเหลือ ${debt.remainingBalance})`
    };
  }

  public static changeLifestyle(
    state: GameState,
    newLifestyle: LifestyleTier
  ): { success: boolean; message: string } {
    this.ensurePhase6State(state);
    const cfg = LIFESTYLE_CONFIG[newLifestyle];
    const pf = state.personalFinances!;

    if (
      (newLifestyle === 'WEALTHY' || newLifestyle === 'LUXURY') &&
      state.character.stats.money < cfg.minRecommendedIncome * 2 &&
      pf.monthlyIncome < cfg.minRecommendedIncome
    ) {
      return {
        success: false,
        message: `รายได้หรือเงินสำรองยังไม่เพียงพอสำหรับระดับชีวิต "${cfg.labelThai}" (แนะนำรายได้ ≥ ${cfg.minRecommendedIncome}/เดือน)`
      };
    }

    pf.lifestyle = newLifestyle;
    return {
      success: true,
      message: `ปรับระดับการใช้ชีวิต (Lifestyle) เป็น "${cfg.labelThai}" เรียบร้อยแล้ว`
    };
  }

  // =====================================================
  // STEP 6 & 9: SOCIAL CLASS, MOBILITY, POLITICS & REPUTATION
  // =====================================================
  public static computeSocialClassScore(state: GameState): number {
    const { character } = state;
    const pf = state.personalFinances;
    const cp = state.careerProgress;
    const eduCount = state.educationHistory?.length || 0;

    const birthBase =
      character.wealthTier === 'aristocrat'
        ? 52
        : character.wealthTier === 'wealthy'
        ? 38
        : character.wealthTier === 'middle'
        ? 24
        : character.wealthTier === 'poor'
        ? 12
        : 5;

    const netWorth = pf ? pf.netWorth : character.stats.money;
    const wealthScore = Math.max(0, Math.min(28, Math.round(Math.sqrt(Math.max(0, netWorth)) * 0.35)));
    const careerScore = Math.min(22, (cp?.currentLevelIndex || 0) * 4 + (getCareerById(character.careerId)?.tier || 0) * 3);
    const eduScore = Math.min(12, eduCount * 5);
    const repScore = Math.min(18, Math.round(character.stats.fame * 0.18));
    const polScore = Math.min(14, Math.round((state.politicalInfluence?.score || 0) * 0.14));

    return Math.max(0, Math.min(100, Math.round(birthBase * 0.55 + wealthScore + careerScore + eduScore + repScore + polScore)));
  }

  public static resolveSocialClassFromScore(
    world: 'isekai' | 'hunter',
    score: number
  ): {
    tier: IsekaiSocialClassTier | HunterSocialClassTier;
    labelThai: string;
    rankIndex: number;
  } {
    if (world === 'isekai') {
      let chosen = ISEKAI_SOCIAL_CLASSES[0];
      let rankIdx = 0;
      for (let i = 0; i < ISEKAI_SOCIAL_CLASSES.length; i++) {
        if (score >= ISEKAI_SOCIAL_CLASSES[i].minScore) {
          chosen = ISEKAI_SOCIAL_CLASSES[i];
          rankIdx = i;
        }
      }
      return { tier: chosen.tier, labelThai: chosen.labelThai, rankIndex: rankIdx };
    } else {
      let chosen = HUNTER_SOCIAL_CLASSES[0];
      let rankIdx = 0;
      for (let i = 0; i < HUNTER_SOCIAL_CLASSES.length; i++) {
        if (score >= HUNTER_SOCIAL_CLASSES[i].minScore) {
          chosen = HUNTER_SOCIAL_CLASSES[i];
          rankIdx = i;
        }
      }
      return { tier: chosen.tier, labelThai: chosen.labelThai, rankIndex: rankIdx };
    }
  }

  public static updateSocialClassAndReputation(
    state: GameState,
    logs: string[] = []
  ): void {
    const { character } = state;
    const ageYears = Math.floor(character.ageMonths / 12);
    const newScore = this.computeSocialClassScore(state);
    const nextClass = this.resolveSocialClassFromScore(character.world, newScore);
    const sc = state.socialClass!;

    const oldTier = sc.tier;
    const oldRankIdx = sc.rankIndex;
    sc.score = newScore;

    if (nextClass.tier !== oldTier) {
      const direction = nextClass.rankIndex > oldRankIdx ? 'เลื่อนฐานะทางสังคมขึ้นสู่' : 'สถานะทางสังคมเปลี่ยนเป็น';
      sc.tier = nextClass.tier;
      sc.labelThai = nextClass.labelThai;
      sc.rankIndex = nextClass.rankIndex;
      character.socialClass = nextClass.labelThai;

      sc.mobilityHistory.unshift({
        tick: state.tick,
        ageYears,
        fromTier: oldTier,
        toTier: nextClass.tier,
        reason:
          nextClass.rankIndex > oldRankIdx
            ? `ความก้าวหน้าในอาชีพ (${character.careerName}) และทรัพย์สินสุทธิ`
            : 'การเปลี่ยนแปลงของทรัพย์สินและสถานะเศรษฐกิจ'
      });

      logs.push(`🏛️ ${direction} "${nextClass.labelThai}" (คะแนนสังคม ${newScore}/100)`);
    }

    // Update Reputation Breakdowns (Section 20: Never passively inflate Fame without activity!)
    if (state.reputationBreakdowns) {
      const rb = state.reputationBreakdowns;
      if (state.currentFocus === 'work') {
        rb.professional = Math.min(100, Number((rb.professional + 0.35).toFixed(1)));
      }
      if (state.currentFocus === 'social') {
        rb.personal = Math.min(100, Number((rb.personal + 0.35).toFixed(1)));
      }
      rb.publicRecognition = Math.round(character.stats.fame);
    }

    // Update Political Influence score
    if (state.politicalInfluence) {
      const pi = state.politicalInfluence;
      const connectionBonus = Math.min(
        20,
        (state.socialConnections || []).filter(
          (c) => c.category === 'Political Connections' || c.category === 'Guild Connections'
        ).length * 4
      );
      pi.score = Math.min(
        100,
        Math.round(
          sc.score * 0.35 +
            (state.reputationBreakdowns?.professional || 20) * 0.25 +
            character.stats.fame * 0.25 +
            connectionBonus
        )
      );
    }
  }

  public static executePoliticalAction(
    state: GameState,
    action: 'propose_policy' | 'run_for_office' | 'build_coalition' | 'step_down',
    policyText?: string
  ): { success: boolean; message: string } {
    this.ensurePhase6State(state);
    const pi = state.politicalInfluence!;
    const { character, world } = state;
    const isIsekai = character.world === 'isekai';

    if (action === 'run_for_office') {
      if (pi.score < 38 || character.stats.int < 35) {
        return {
          success: false,
          message: `อิทธิพลทางการเมือง (${pi.score}/38) หรือค่า INT (${Math.floor(
            character.stats.int
          )}/35) ยังไม่ถึงเกณฑ์ดำรงตำแหน่งสภา`
        };
      }
      const newOffice =
        pi.score >= 72
          ? isIsekai
            ? 'องคมนตรีสภาสูงแห่งเอลโดรา'
            : 'กรรมาธิการความมั่นคงเกตแห่งชาติ'
          : isIsekai
          ? 'ผู้แทนสภาการค้าและพลเมืองเอลโดรา'
          : 'สมาชิกสภาบริหารมหานครนีโอ-แบงค็อก';
      pi.officeTitle = newOffice;
      pi.publicSupport = Math.min(100, pi.publicSupport + 12);
      pi.policyHistory.unshift(`ได้รับแต่งตั้งเป็น "${newOffice}"`);
      state.storyFlags['holds_political_office'] = true;
      return {
        success: true,
        message: `ได้รับการรับรองเข้าดำรงตำแหน่ง "${newOffice}" อย่างเป็นทางการ!`
      };
    }

    if (action === 'propose_policy') {
      if (pi.score < 28) {
        return {
          success: false,
          message: `ต้องการคะแนนอิทธิพลทางการเมืองอย่างน้อย 28 (ปัจจุบัน ${pi.score}) เพื่อผลักดันนโยบาย`
        };
      }
      const chosenPolicy =
        policyText ||
        (isIsekai
          ? 'ลดภาษีคาราวานการค้าและเพิ่มงบป้องกันดันเจี้ยน'
          : 'จัดตั้งกองทุนวิจัยเกตและสวัสดิการครอบครัวฮันเตอร์');
      pi.supportedPolicy = chosenPolicy;
      pi.policyHistory.unshift(`ผลักดันนโยบาย: ${chosenPolicy}`);
      world.economy = Math.min(100, world.economy + 3);
      world.stability = Math.min(100, world.stability + 2);
      pi.publicSupport = Math.min(100, pi.publicSupport + 6);
      return {
        success: true,
        message: `ผลักดันนโยบาย "${chosenPolicy}" ผ่านสภาสำเร็จ! (เศรษฐกิจโลก +3%, เสถียรภาพ +2%)`
      };
    }

    if (action === 'build_coalition') {
      if (character.stats.money < 150) {
        return { success: false, message: 'ต้องใช้งบจัดงานเลี้ยงและประสานพันธมิตร 150 เหรียญ' };
      }
      this.recordTransaction(state, {
        transactionId: `tx_${state.tick}_pol_coalition`,
        worldMonth: state.tick,
        source: pi.affiliatedInstitution,
        category: 'OTHER',
        amount: -150,
        description: 'งบประมาณสร้างพันธมิตรทางการเมืองและสภาองค์กร'
      });
      pi.score = Math.min(100, pi.score + 7);
      pi.publicSupport = Math.min(100, pi.publicSupport + 8);
      if (state.reputationBreakdowns) {
        state.reputationBreakdowns.faction = Math.min(
          100,
          state.reputationBreakdowns.faction + 8
        );
      }
      return {
        success: true,
        message: `สร้างเครือข่ายพันธมิตรใน "${pi.affiliatedInstitution}" สำเร็จ! (อิทธิพลการเมือง +7)`
      };
    }

    if (action === 'step_down') {
      pi.officeTitle = 'พลเมืองอาวุโส / ที่ปรึกษาอิสระ';
      pi.policyHistory.unshift('สละตำแหน่งทางการเมืองอย่างสง่าผ่าเผย');
      return {
        success: true,
        message: 'ลงจากตำแหน่งทางการเมืองเพื่อใช้ชีวิตอย่างอิสระเรียบร้อยแล้ว'
      };
    }

    return { success: false, message: 'ไม่พบคำสั่งทางการเมือง' };
  }

  // =====================================================
  // STEP 7 & 8: ROMANCE, MARRIAGE, CHILDREN & HOUSEHOLD
  // =====================================================
  public static syncFamilyAndHousehold(state: GameState): void {
    const familyList: FamilyRelationshipRecord[] = [];
    const householdMembers: string[] = ['player'];

    for (const npc of state.npcs) {
      if (
        npc.role === 'parent' ||
        npc.role === 'sibling' ||
        npc.role === 'spouse' ||
        npc.role === 'child' ||
        npc.role === 'lover'
      ) {
        const isDep =
          npc.alive &&
          ((npc.role === 'child' && npc.ageMonths < 18 * 12) ||
            (npc.role === 'parent' && npc.ageMonths >= 62 * 12));
        familyList.push({
          npcId: npc.id,
          npcName: npc.name,
          relation: npc.role,
          isDependent: isDep,
          alive: npc.alive
        });
        if (
          npc.alive &&
          (npc.role === 'spouse' ||
            (npc.role === 'child' && npc.ageMonths < 20 * 12) ||
            (npc.role === 'parent' && state.character.ageMonths < 18 * 12))
        ) {
          householdMembers.push(npc.id);
        }
      }
    }

    state.familyRelationships = familyList;
    const activeCharId = state.character?.characterId;
    state.childrenIds = state.npcs
      .filter((n) => {
        const pIds = n.parentIds || [];
        if (pIds.includes('player') || (activeCharId && pIds.includes(activeCharId))) {
          return true;
        }
        return n.role === 'child' && pIds.length === 0;
      })
      .map((n) => n.id);

    const homeAsset = (state.assets || []).find((a) => a.category === 'Housing');
    if (!state.household) {
      state.household = {
        id: 'household_player',
        memberIds: householdMembers,
        homeId: homeAsset?.id || null,
        homeName:
          homeAsset?.name ||
          (state.character.world === 'isekai'
            ? 'บ้านพักครอบครัวในเขตเมือง'
            : 'อพาร์ตเมนต์พักอาศัยในเขตปลอดภัย'),
        sharedBudget: state.character.stats.money,
        monthlyExpenses: 0,
        financialStress: 15,
        familyStability: 78,
        majorEvents: [],
        lastUpdatedTick: state.tick
      };
    } else {
      state.household.memberIds = householdMembers;
      state.household.sharedBudget = state.character.stats.money;
      if (homeAsset) {
        state.household.homeId = homeAsset.id;
        state.household.homeName = homeAsset.name;
      }
    }
  }

  public static syncSocialConnections(state: GameState): void {
    const connections: SocialConnectionRecord[] = [];
    for (const npc of state.npcs) {
      const isDirectFamilyOrMentor =
        npc.role === 'parent' ||
        npc.role === 'sibling' ||
        npc.role === 'spouse' ||
        npc.role === 'child' ||
        npc.role === 'mentor';
      if (!npc.knownToPlayer && !isDirectFamilyOrMentor) continue;
      let cat: SocialConnectionCategory = 'Friends';
      if (
        npc.role === 'parent' ||
        npc.role === 'sibling' ||
        npc.role === 'spouse' ||
        npc.role === 'child'
      ) {
        cat = 'Family';
      } else if (npc.role === 'mentor') {
        cat = 'Mentors';
      } else if (npc.role === 'rival' || npc.isRival) {
        cat = 'Rivals';
      } else if (npc.role === 'guildmate') {
        cat = 'Guild Connections';
      } else if (
        state.businessRegistry?.some((b) => b.ownerIds.includes(npc.id))
      ) {
        cat = 'Business Partners';
      } else if (npc.stats.fame && npc.stats.fame >= 65) {
        cat = 'Political Connections';
      } else if (npc.careerId === state.character.careerId) {
        cat = 'Colleagues';
      }

      connections.push({
        npcId: npc.id,
        npcName: npc.name,
        category: cat,
        influenceValue: Math.min(
          100,
          Math.round(npc.stats.power * 0.4 + npc.stats.int * 0.3 + npc.stats.wealth * 0.3)
        ),
        trustLevel: npc.trust,
        lastInteractionTick: state.tick,
        notes: `${npc.careerName} (${npc.alive ? 'มีชีวิต' : 'ล่วงลับ'})`
      });
    }
    state.socialConnections = connections;
  }

  public static courtNpc(
    state: GameState,
    npcId: string
  ): { success: boolean; message: string } {
    this.ensurePhase6State(state);
    Phase94RelationshipStoryEngine.ensurePhase94State(state);
    const npc = state.npcs.find((n) => n.id === npcId && n.alive);
    if (!npc) return { success: false, message: 'ไม่พบตัวละคร' };

    // Phase 9.4 Section 18: Strict Adult Romance Gate (>= 18 both sides, species adulthood, mutual consent, no money/power forcing)
    const gate = Phase94RelationshipStoryEngine.canEngageInAdultRomance(state, npc);
    if (!gate.allowed) {
      return {
        success: false,
        message: gate.reasonThai || 'ไม่สามารถพัฒนาความสัมพันธ์เชิงคนรักได้ในขณะนี้'
      };
    }

    const ageYears = Math.floor(state.character.ageMonths / 12);
    Phase94RelationshipStoryEngine.applyDimensionDeltas(
      state,
      npc,
      { affection: 7, trust: 5, respect: 4, familiarity: 6, attachment: 6, conflict: -3 },
      { updateMetTick: true }
    );
    if (npc.affection >= 55 && npc.role !== 'spouse') {
      npc.role = 'lover';
      if (!npc.relationshipTags?.includes('Partner')) {
        npc.relationshipTags = [...(npc.relationshipTags || []), 'Partner'];
      }
      Phase94RelationshipStoryEngine.upsertSharedRelationshipRecord(
        state,
        'player',
        npc.id,
        'PARTNER',
        'ACTIVE',
        `ตกลงคบหาดูใจกันด้วยความยินยอมของทั้งสองฝ่ายตอนอายุ ${ageYears} ปี`
      );
    }
    npc.sharedHistory = [
      ...(npc.sharedHistory || []),
      `พัฒนาความสัมพันธ์ใกล้ชิดกับ ${state.character.name} ตอนอายุ ${ageYears} ปี`
    ];
    Phase94RelationshipStoryEngine.recordStructuredMemory(state, npc, {
      eventId: `court_${npc.id}_${state.tick}`,
      tag: 'story',
      summary: `พัฒนาความสัมพันธ์เชิงคนรักร่วมกับ ${state.character.name} ด้วยความเข้าใจซึ่งกันและกัน`,
      importance: 'HIGH',
      affectionDelta: 10,
      trustDelta: 8,
      knownFacts: [`ความสัมพันธ์เชิงคนรักกับ ${state.character.name}`],
    });
    this.syncFamilyAndHousehold(state);
    return {
      success: true,
      message: `คุณและ ${npc.name} เปิดใจพัฒนาความสัมพันธ์อย่างอบอุ่นและให้เกียรติกัน (ความผูกพัน ${npc.affection}/100)`
    };
  }

  public static proposeMarriage(
    state: GameState,
    npcId: string
  ): { success: boolean; message: string } {
    this.ensurePhase6State(state);
    Phase94RelationshipStoryEngine.ensurePhase94State(state);
    if (state.enableRomanceAndFamilyContent === false) {
      return {
        success: false,
        message: 'เนื้อหาความรักและการแต่งงานถูกปิดไว้ในการตั้งค่า'
      };
    }

    const ageYears = Math.floor(state.character.ageMonths / 12);
    if (ageYears < 18) {
      return {
        success: false,
        message: 'ต้องมีอายุอย่างน้อย 18 ปีบริบูรณ์จึงจะแต่งงานสร้างครอบครัวได้'
      };
    }

    const existingSpouse = state.npcs.find((n) => n.role === 'spouse' && n.alive);
    if (existingSpouse) {
      return {
        success: false,
        message: `คุณสมรสกับ ${existingSpouse.name} อยู่แล้ว`
      };
    }

    const npc = state.npcs.find((n) => n.id === npcId && n.alive);
    if (!npc) return { success: false, message: 'ไม่พบตัวละครที่ต้องการขอแต่งงาน' };
    if (npc.role === 'parent' || npc.role === 'sibling' || npc.role === 'child') {
      return { success: false, message: 'ไม่สามารถแต่งงานกับสมาชิกในสายเลือดได้' };
    }
    const requiredNpcAge = Math.max(18, npc.maturityAgeYears || 18);
    if (Math.floor(npc.ageMonths / 12) < requiredNpcAge) {
      return { success: false, message: `อีกฝ่ายต้องมีอายุอย่างน้อย ${requiredNpcAge} ปีบริบูรณ์` };
    }

    // Autonomous NPC acceptance check: trust, respect, affection, low conflict & no unforgiven betrayal
    if (
      RelationshipEngine.hasUnforgivenBetrayal(npc) ||
      npc.affection < 60 ||
      npc.trust < 45 ||
      (npc.respect || 50) < 40 ||
      (npc.conflict || 0) > 40
    ) {
      return {
        success: false,
        message: `${npc.name} ปฏิเสธคำขอแต่งงาน (ต้องการความรัก ความไว้วางใจ ความเคารพ และความขัดแย้งต่ำ)`
      };
    }

    npc.role = 'spouse';
    npc.spouseId = 'player';
    npc.spouseName = state.character.name;

    // Phase 10.1.1: Apply cultural marriage surname rule on spouse
    const playerCulture =
      state.character.namingCultureId ||
      CulturalNamingEngine.resolveDefaultNamingCulture({
        world: state.character.world,
        race: state.character.race,
        familyBackground: state.character.familyBackground,
      });
    const playerFamilyName =
      state.character.familyName ||
      CulturalNamingEngine.parseDisplayName(state.character.name, playerCulture).familyName;
    if (npc.gender === 'female' || state.character.gender === 'male') {
      const usedMarriageNames = new Set(
        state.npcs.filter((n) => n.id !== npc.id).map((n) => n.name)
      );
      usedMarriageNames.add(state.character.name);
      CulturalNamingEngine.applyMarriageSurnameRule(
        npc,
        playerFamilyName,
        playerCulture,
        usedMarriageNames
      );
    }

    // Spouse preserves own career, personal goals, and autonomous identity!
    Phase94RelationshipStoryEngine.applyDimensionDeltas(
      state,
      npc,
      { affection: 8, trust: 8, attachment: 12, respect: 5, conflict: -5 },
      { updateMetTick: true }
    );
    Phase94RelationshipStoryEngine.upsertSharedRelationshipRecord(
      state,
      'player',
      npc.id,
      'SPOUSE',
      'ACTIVE',
      `เข้าพิธีสมรสกับ ${state.character.name} ตอนอายุ ${ageYears} ปี`
    );
    RelationshipEngine.syncRelationshipTags(npc);
    npc.sharedHistory = [
      ...(npc.sharedHistory || []),
      `เข้าพิธีสมรสกับ ${state.character.name} ตอนอายุ ${ageYears} ปี`
    ];
    Phase94RelationshipStoryEngine.recordStructuredMemory(state, npc, {
      eventId: `marriage_${npc.id}_${state.tick}`,
      tag: 'story',
      summary: `เข้าพิธีสมรสและสร้างครอบครัวร่วมกับ ${state.character.name} ตอนอายุ ${ageYears} ปี`,
      importance: 'LIFE_DEFINING',
      affectionDelta: 15,
      trustDelta: 15,
      knownFacts: [`สมรสกับ ${state.character.name}`],
    });

    state.storyFlags['is_married'] = true;
    state.character.turningPoints.push(
      `เข้าพิธีสมรสกับ ${npc.name} (${npc.careerName}) ตอนอายุ ${ageYears} ปี`
    );
    if (state.household) {
      state.household.familyStability = Math.min(
        100,
        state.household.familyStability + 15
      );
      state.household.majorEvents.unshift(
        `สมรสกับ ${npc.name} ตอนอายุ ${ageYears} ปี`
      );
    }

    this.syncFamilyAndHousehold(state);
    return {
      success: true,
      message: `💍 ${npc.name} ตอบรับคำขอแต่งงาน! คุณทั้งสองเริ่มต้นชีวิตคู่และจัดตั้งครอบครัวร่วมกัน`
    };
  }

  public static haveChildWithSpouse(
    state: GameState,
    rng?: SeededRNG,
    customChildName?: string
  ): { success: boolean; message: string; childNpc?: NPCEntity } {
    this.ensurePhase6State(state);
    if (state.enableRomanceAndFamilyContent === false) {
      return {
        success: false,
        message: 'เนื้อหาครอบครัวถูกปิดไว้ในการตั้งค่า'
      };
    }

    const ageYears = Math.floor(state.character.ageMonths / 12);
    if (ageYears < 18) {
      return {
        success: false,
        message: 'ต้องมีอายุอย่างน้อย 18 ปีบริบูรณ์จึงจะมีบุตรหรือรับบุตรบุญธรรมได้'
      };
    }

    const spouse = state.npcs.find((n) => n.role === 'spouse' && n.alive);
    if (!spouse) {
      return {
        success: false,
        message: 'ต้องมีคู่ครองที่ยังมีชีวิตอยู่จึงจะวางแผนมีบุตรร่วมกันได้'
      };
    }

    const existingChildren = state.npcs.filter((n) => n.role === 'child');
    if (existingChildren.length >= 5) {
      return {
        success: false,
        message: 'ครอบครัวของคุณมีบุตรหลานครบ 5 คนแล้ว'
      };
    }

    const localRng = rng || new SeededRNG(state.seed + state.tick + existingChildren.length * 97);
    const childGender = localRng.chance(0.5) ? 'male' : 'female';
    const isIsekai = state.character.world === 'isekai';
    const childId = RelationshipEngine.allocateNextNpcId(state, 'npc_child');
    const usedFullNames = new Set(state.npcs.map((n) => n.name));
    usedFullNames.add(state.character.name);
    const familyGivenNames = new Set<string>();
    if (state.character.givenName) familyGivenNames.add(state.character.givenName);
    if (spouse.givenName) familyGivenNames.add(spouse.givenName);
    for (const c of existingChildren) {
      if (c.givenName) familyGivenNames.add(c.givenName);
    }

    const fatherEntity = state.character.gender === 'male' ? state.character : spouse.gender === 'male' ? spouse : state.character;
    const motherEntity = fatherEntity === state.character ? spouse : state.character;

    let childNaming = CulturalNamingEngine.resolveChildNamingFromParents({
      world: state.character.world,
      childGender,
      rng: localRng,
      father: {
        familyName: fatherEntity.familyName,
        namingCultureId: fatherEntity.namingCultureId,
        cultureId: fatherEntity.cultureId,
        nationalityId: fatherEntity.nationalityId,
        race: fatherEntity.race,
        name: fatherEntity.name,
      },
      mother: {
        familyName: (motherEntity as NPCEntity).maidenFamilyName || motherEntity.familyName,
        maidenFamilyName: (motherEntity as NPCEntity).maidenFamilyName,
        namingCultureId: motherEntity.namingCultureId,
        cultureId: motherEntity.cultureId,
        nationalityId: motherEntity.nationalityId,
        race: motherEntity.race,
        name: motherEntity.name,
      },
      usedDisplayNames: usedFullNames,
      usedGivenNamesInFamily: familyGivenNames,
    });

    if (customChildName && customChildName.trim().length > 0) {
      const customGiven = customChildName.trim().split(/\s+/)[0] || customChildName.trim();
      const customDisplay = CulturalNamingEngine.formatDisplayName(
        customGiven,
        childNaming.familyName,
        childNaming.namingCultureId
      );
      if (!usedFullNames.has(customDisplay)) {
        usedFullNames.add(customDisplay);
        childNaming = {
          ...childNaming,
          givenName: customGiven,
          displayName: customDisplay,
        };
      }
    }
    const fullName = childNaming.displayName;

    const childPotential = Math.min(
      100,
      Math.max(
        48,
        Math.round(
          (state.character.hiddenPotential + (spouse.hiddenPotential || 65)) / 2 +
            (localRng.next() * 16 - 6)
        )
      )
    );

    const childNpc: NPCEntity = {
      id: childId,
      name: fullName,
      givenName: childNaming.givenName,
      familyName: childNaming.familyName,
      displayName: fullName,
      namingCultureId: childNaming.namingCultureId,
      cultureId: childNaming.cultureId,
      gender: childGender,
      ageMonths: 0,
      birthWorldMonth: state.tick,
      maxLifespanMonths: 85 * 12,
      role: 'child',
      affection: 88,
      trust: 85,
      respect: 75,
      conflict: 0,
      familiarity: 90,
      stats: {
        power: 8,
        int: Math.max(12, Math.round((state.character.stats.int + spouse.stats.int) * 0.25)),
        vit: 20,
        wealth: 10,
        fame: 5,
        health: 100
      },
      traits: [state.character.traits[0] || 'ขยันหมั่นเพียร'],
      careerId: 'career_child',
      careerName: 'บุตรหลานวัยเยาว์',
      rank: 'NONE',
      factionId: state.character.factionId || 'none',
      factionName: isIsekai ? 'ครอบครัวเอลโดรา' : 'ครอบครัวนีโอ-แบงค็อก',
      goals: 'เติบโตและค้นหาเส้นทางชีวิตของตนเอง',
      memory: [
        {
          tick: state.tick,
          ageYears: 0,
          summary: `ถือกำเนิดในครอบครัวของ ${state.character.name} และ ${spouse.name}`,
          tag: 'birth'
        }
      ],
      alive: true,
      location: state.world.primaryCityName,
      inParty: false,
      tier: 1,
      knownToPlayer: true,
      race: state.character.race,
      familyBackground: `บุตรของ ${state.character.name}`,
      hiddenPotential: childPotential,
      awakened: false,
      age12MilestoneEvaluated: false,
      powerStatusCode: 'UNAWAKENED',
      personalityTraits: ['รักครอบครัว', 'ทะเยอทะยาน'],
      careerHistory: ['บุตรหลานวัยเยาว์'],
      relationshipTags: ['Family'],
      relationshipMemories: [],
      parentIds: [state.character.characterId || 'player', spouse.id],
      childrenIds: [],
      lifeHistory: [`ถือกำเนิดเมื่อ ${state.character.name} อายุ ${ageYears} ปี`],
      sharedHistory: [`เป็นบุตรของ ${state.character.name} และ ${spouse.name}`],
      monthlyIncome: 0,
      educationLevel: 'ปฐมวัย'
    };
    CulturalNamingEngine.applyCulturalIdentityToNpc(
      childNpc,
      state.character.world,
      childNaming,
      state.character.birthRegionId || 'reg_capital',
      state.world.primaryCityName,
      state.character.familyId || `fam_player_${state.seed}`
    );

    state.npcs.push(childNpc);
    if (state.npcRegistry) state.npcRegistry[childNpc.id] = childNpc;
    state.childrenIds!.push(childId);
    spouse.childrenIds = [...(spouse.childrenIds || []), childId];

    // Phase 9.7D: Apply probabilistic non-clone trait & talent inheritance profile
    const talentProfile = Phase97DKnowledgeEngine.generateAndApplyChildTalentInheritance(
      state,
      childNpc,
      spouse,
      { isAdopted: false, rng: localRng }
    );

    if (state.inheritancePlan && !state.inheritancePlan.primaryHeirNpcId) {
      state.inheritancePlan.primaryHeirNpcId = childId;
      state.inheritancePlan.primaryHeirName = fullName;
    }

    state.character.turningPoints.push(
      `ให้กำเนิดบุตร "${fullName}" ร่วมกับ ${spouse.name} ตอนอายุ ${ageYears} ปี`
    );
    if (state.household) {
      state.household.majorEvents.unshift(`ต้อนรับสมาชิกใหม่ "${fullName}" สู่ครอบครัว`);
    }

    this.syncFamilyAndHousehold(state);
    return {
      success: true,
      message: `👶 ต้อนรับสมาชิกใหม่ของครอบครัว! "${fullName}" ถือกำเนิดแล้ว (ศักยภาพแฝง ${talentProfile.computedPotential} · ถนัด${talentProfile.dominantAptitudeLabelThai})`,
      childNpc
    };
  }

  /**
   * Simulates child development milestones as children grow in the same monthly timeline.
   * Children choose independent careers at age 18 based on their own stats & personality.
   */
  public static processMonthlyChildrenAndFamilyGrowth(
    state: GameState,
    rng: SeededRNG
  ): string[] {
    this.ensurePhase6State(state);
    const logs: string[] = [];
    const { character } = state;
    const playerAgeYears = Math.floor(character.ageMonths / 12);

    // 1. Check existing children milestones
    for (const child of state.npcs.filter((n) => n.role === 'child' && n.alive)) {
      const childYears = Math.floor(child.ageMonths / 12);
      const childRemMonths = child.ageMonths % 12;

      // Phase 9.7D: Organic child aptitude nurture
      Phase97DKnowledgeEngine.applyChildAptitudeNurture(state, child);

      // Family Focus nurtures children faster
      if (state.currentFocus === 'social' && childYears < 18) {
        child.stats.int = Math.min(100, Number((child.stats.int + 0.35).toFixed(1)));
        child.stats.power = Math.min(100, Number((child.stats.power + 0.25).toFixed(1)));
        child.affection = Math.min(100, child.affection + 1);
      }

      if (childYears === 6 && childRemMonths === 0) {
        child.educationLevel = 'กำลังศึกษาชั้นต้น';
        child.careerName = 'นักเรียนวัยเยาว์';
        logs.push(`🎒 บุตรของคุณ "${child.name}" อายุครบ 6 ปี เริ่มเข้าเรียนชั้นพื้นฐานแล้ว`);
      } else if (child.ageMonths === 144 || (childYears === 12 && childRemMonths === 0)) {
        const isHunterGateOpen =
          character.world === 'isekai' ||
          Boolean(state.world.firstGateOpened) ||
          playerAgeYears >= 12;
        if (!child.age12MilestoneEvaluated) {
          const milestoneLog = NPCSimulationEngine.evaluateNpcAge12Milestone(
            state,
            child,
            rng,
            isHunterGateOpen
          );
          if (milestoneLog) {
            logs.push(milestoneLog);
          }
        }
      } else if (childYears === 18 && childRemMonths === 0) {
        // Child independently chooses an adult career (never forced to match parent!)
        const worldAdultCareers = CAREERS_DATA.filter(
          (c) =>
            c.world === character.world &&
            c.tier <= 2 &&
            c.id !== 'career_child' &&
            c.id !== 'career_unemployed' &&
            (!c.requiredFlags?.includes('hunter_awakened') || child.awakened)
        );
        // Pick a career different from parent when possible to demonstrate autonomy
        const sortedByFit = worldAdultCareers.slice().sort((a, b) => {
          const aDiff = a.id !== character.careerId ? 10 : 0;
          const bDiff = b.id !== character.careerId ? 10 : 0;
          const aIntFit = a.category === 'research' || a.category === 'commerce' ? child.stats.int : child.stats.power;
          const bIntFit = b.category === 'research' || b.category === 'commerce' ? child.stats.int : child.stats.power;
          return bIntFit + bDiff - (aIntFit + aDiff);
        });
        const chosenCareer = sortedByFit[0] || worldAdultCareers[0];
        if (chosenCareer) {
          child.careerId = chosenCareer.id;
          child.careerName = chosenCareer.name;
          child.careerHistory = [...(child.careerHistory || []), chosenCareer.name];
          child.monthlyIncome = chosenCareer.monthlySalary;
          child.educationLevel = 'สำเร็จการศึกษาและทำงานเต็มตัว';
          child.lifeHistory = [
            ...(child.lifeHistory || []),
            `อายุ 18 ปี: เลือกเส้นทางอาชีพ "${chosenCareer.name}" ด้วยตนเอง`
          ];
          logs.push(
            `🎓 บุตรของคุณ "${child.name}" เติบโตเป็นผู้ใหญ่อายุ 18 ปี และเลือกเส้นทางอาชีพเป็น "${chosenCareer.name}"!`
          );
        }
      }
    }

    // 2. Natural autonomous romance/family milestone during Auto Play if enabled
    if (
      state.enableRomanceAndFamilyContent !== false &&
      playerAgeYears >= 22 &&
      playerAgeYears <= 44 &&
      state.tick % 12 === 0
    ) {
      const livingSpouse = state.npcs.find((n) => n.role === 'spouse' && n.alive);
      if (!livingSpouse) {
        const candidate = state.npcs.find(
          (n) =>
            n.alive &&
            (n.role === 'lover' || n.role === 'friend' || n.role === 'guildmate') &&
            Math.floor(n.ageMonths / 12) >= 18 &&
            n.affection >= 68 &&
            n.trust >= 50
        );
        if (candidate && (state.currentFocus === 'social' || rng.chance(0.25))) {
          const res = this.proposeMarriage(state, candidate.id);
          if (res.success) {
            logs.push(res.message);
          }
        }
      } else {
        const childrenCount = state.npcs.filter((n) => n.role === 'child').length;
        if (
          childrenCount < 2 &&
          playerAgeYears <= 40 &&
          (state.currentFocus === 'social' ? rng.chance(0.35) : rng.chance(0.14))
        ) {
          const childRes = this.haveChildWithSpouse(state, rng);
          if (childRes.success) {
            logs.push(childRes.message);
          }
        }
      }
    }

    this.syncFamilyAndHousehold(state);
    return logs;
  }

  // =====================================================
  // STEP 10: LIFE GOALS & RETIREMENT / LATE LIFE
  // =====================================================
  public static evaluateLifeGoals(state: GameState, logs: string[] = []): void {
    this.ensurePhase6State(state);
    const { character } = state;
    const ageYears = Math.floor(character.ageMonths / 12);
    const pf = state.personalFinances!;
    const cp = state.careerProgress!;
    const sc = state.socialClass!;
    const pi = state.politicalInfluence!;
    const rb = state.reputationBreakdowns!;

    for (const goal of state.lifeGoals!) {
      if (goal.status === 'ABANDONED' || goal.status === 'FAILED') continue;

      let tierReached: 0 | 1 | 2 | 3 = goal.currentTier;
      let prog = goal.progressPct;

      if (goal.category === 'power') {
        if (character.world === 'isekai') {
          const avgMag = (character.stats.int + character.stats.mana) / 2;
          prog = Math.min(100, Math.round((avgMag / 82) * 100));
          if (character.stats.int >= 82 && character.stats.mana >= 80) tierReached = 3;
          else if (character.stats.int >= 65 && character.stats.mana >= 62) tierReached = Math.max(tierReached, 2) as 0 | 1 | 2 | 3;
          else if (character.stats.int >= 45 || state.educationHistory!.length > 0) tierReached = Math.max(tierReached, 1) as 0 | 1 | 2 | 3;
        } else {
          const rIdx = getRankIndex(character.rank);
          prog = Math.min(100, Math.round((rIdx / 7) * 100));
          if (rIdx >= 7) tierReached = 3;
          else if (rIdx >= 5 && character.stats.fame >= 50) tierReached = Math.max(tierReached, 2) as 0 | 1 | 2 | 3;
          else if (rIdx >= 3) tierReached = Math.max(tierReached, 1) as 0 | 1 | 2 | 3;
        }
      } else if (goal.category === 'wealth') {
        const activeBiz = state.businessRegistry!.filter((b) => b.status !== 'BANKRUPT' && b.status !== 'SOLD');
        const maxBizLv = activeBiz.reduce((m, b) => Math.max(m, b.businessLevel), 0);
        prog = Math.min(100, Math.round((Math.max(0, pf.netWorth) / 6000) * 100));
        if (pf.netWorth >= 6000 && maxBizLv >= 3) tierReached = 3;
        else if (pf.netWorth >= 2500 && maxBizLv >= 2) tierReached = Math.max(tierReached, 2) as 0 | 1 | 2 | 3;
        else if (pf.netWorth >= 800 || activeBiz.length >= 1) tierReached = Math.max(tierReached, 1) as 0 | 1 | 2 | 3;
      } else if (goal.category === 'family') {
        const hasSpouse = state.npcs.some((n) => n.role === 'spouse' && n.alive);
        const children = state.npcs.filter((n) => n.role === 'child' && n.alive);
        const adultChildren = children.filter((c) => c.ageMonths >= 18 * 12);
        prog = Math.min(
          100,
          (hasSpouse ? 35 : 0) +
            Math.min(35, children.length * 20) +
            (adultChildren.length > 0 && pf.netWorth >= 1800 ? 30 : 0)
        );
        if (adultChildren.length >= 1 && pf.netWorth >= 1800) tierReached = 3;
        else if (children.length >= 1 && (state.household?.familyStability || 70) >= 60) tierReached = Math.max(tierReached, 2) as 0 | 1 | 2 | 3;
        else if (hasSpouse || state.assets!.some((a) => a.category === 'Housing')) tierReached = Math.max(tierReached, 1) as 0 | 1 | 2 | 3;
      } else if (goal.category === 'social') {
        prog = Math.min(100, Math.round(((sc.score + pi.score) / 155) * 100));
        if (sc.rankIndex >= 4 && pi.score >= 72) tierReached = 3;
        else if (sc.rankIndex >= 3 && pi.score >= 50) tierReached = Math.max(tierReached, 2) as 0 | 1 | 2 | 3;
        else if (sc.rankIndex >= 2 || pi.score >= 30) tierReached = Math.max(tierReached, 1) as 0 | 1 | 2 | 3;
      } else if (goal.category === 'research') {
        prog = Math.min(100, Math.round(((character.stats.int + rb.professional) / 160) * 100));
        if (character.stats.int >= 80 && rb.professional >= 78) tierReached = 3;
        else if (character.stats.int >= 65 && rb.professional >= 55) tierReached = Math.max(tierReached, 2) as 0 | 1 | 2 | 3;
        else if (character.stats.int >= 45 || cp.careerExperience >= 200) tierReached = Math.max(tierReached, 1) as 0 | 1 | 2 | 3;
      } else if (goal.category === 'peace') {
        prog = Math.min(100, Math.round((ageYears / 55) * 60 + (Math.min(2000, Math.max(0, pf.netWorth)) / 2000) * 40));
        if (ageYears >= 51 && pf.netWorth >= 2000) tierReached = 3;
        else if (ageYears >= 42 && pf.netWorth >= 1200) tierReached = Math.max(tierReached, 2) as 0 | 1 | 2 | 3;
        else if (ageYears >= 30 && character.stats.mood >= 55 && pf.missedPaymentsCount === 0) tierReached = Math.max(tierReached, 1) as 0 | 1 | 2 | 3;
      }

      goal.progressPct = Math.max(goal.progressPct, prog);
      if (tierReached > goal.currentTier) {
        goal.currentTier = tierReached;
        goal.status =
          tierReached === 3
            ? 'COMPLETED_TIER_3'
            : tierReached === 2
            ? 'ACHIEVED_TIER_2'
            : 'ACHIEVED_TIER_1';
        const rewardMoney = tierReached * 120;
        this.recordTransaction(state, {
          transactionId: `tx_${state.tick}_goal_${goal.id}_t${tierReached}`,
          worldMonth: state.tick,
          source: 'รางวัลความสำเร็จปณิธานชีวิต',
          category: 'OTHER',
          amount: rewardMoney,
          relatedEntityId: goal.id,
          description: `บรรลุเป้าหมายชีวิต "${goal.title}" (Tier ${tierReached})`
        });
        character.stats.fame = Math.min(100, character.stats.fame + tierReached * 3);
        character.achievements.push(
          `บรรลุปณิธานชีวิต "${goal.title}" ระดับ Tier ${tierReached} ตอนอายุ ${ageYears} ปี`
        );
        logs.push(`🏆 บรรลุเป้าหมายชีวิต "${goal.title}" [ระดับ Tier ${tierReached}/3]!`);
      }
    }
  }

  public static switchActiveLifeGoal(
    state: GameState,
    goalId: string
  ): { success: boolean; message: string } {
    this.ensurePhase6State(state);
    const target = state.lifeGoals!.find((g) => g.id === goalId);
    if (!target) return { success: false, message: 'ไม่พบเป้าหมายชีวิตที่ระบุ' };

    target.status =
      target.currentTier === 3
        ? 'COMPLETED_TIER_3'
        : target.currentTier === 2
        ? 'ACHIEVED_TIER_2'
        : target.currentTier === 1
        ? 'ACHIEVED_TIER_1'
        : 'ACTIVE';
    target.switchedCount += 1;
    // Slight legacy score trade-off when changing ambition frequently
    if (target.switchedCount > 1) {
      target.legacyScoreBonus = Math.max(10, target.legacyScoreBonus - 5);
    }

    return {
      success: true,
      message: `ตั้งปณิธานเป้าหมายชีวิตหลักเป็น "${target.title}" เรียบร้อยแล้ว`
    };
  }

  public static retireOrBecomeAdvisor(
    state: GameState,
    mode: 'retire' | 'advisor'
  ): { success: boolean; message: string } {
    this.ensurePhase6State(state);
    const ageYears = Math.floor(state.character.ageMonths / 12);
    if (ageYears < 50) {
      return {
        success: false,
        message: `ต้องมีอายุอย่างน้อย 50 ปีบริบูรณ์จึงจะเกษียณอายุหรือรับบทบาทที่ปรึกษาอาวุโสได้ (ปัจจุบัน ${ageYears} ปี)`
      };
    }

    const cp = state.careerProgress!;
    const currentCareer = getCareerById(state.character.careerId);
    const baseSalary = currentCareer?.monthlySalary || 100;

    cp.isRetired = true;
    cp.retiredAtAgeYears = ageYears;
    cp.isAdvisor = mode === 'advisor';
    cp.pensionPerMonth =
      mode === 'advisor'
        ? Math.max(45, Math.round(baseSalary * 0.55))
        : Math.max(25, Math.round(baseSalary * 0.3));

    state.character.careerName =
      mode === 'advisor'
        ? `ที่ปรึกษาอาวุโส (${currentCareer?.name || 'ผู้ทรงคุณวุฒิ'})`
        : `ผู้เกษียณอายุ (${currentCareer?.name || 'พลเมืองอาวุโส'})`;
    state.storyFlags['is_retired'] = true;
    state.character.turningPoints.push(
      `${mode === 'advisor' ? 'ผันตัวเป็นที่ปรึกษาอาวุโส' : 'ประกาศเกษียณอายุจากการทำงาน'} ตอนอายุ ${ageYears} ปี`
    );

    return {
      success: true,
      message:
        mode === 'advisor'
          ? `ก้าวสู่บทบาท "${state.character.careerName}" รับเบี้ยที่ปรึกษา ${cp.pensionPerMonth}/เดือน และถ่ายทอดประสบการณ์ให้คนรุ่นหลัง`
          : `เกษียณอายุอย่างสงบ รับบำนาญสะสม ${cp.pensionPerMonth}/เดือน พร้อมรายได้จากทรัพย์สินและธุรกิจ`
    };
  }

  // =====================================================
  // STEP 11: INHERITANCE & GENERATIONAL LEGACY ON DEATH
  // =====================================================
  public static executeInheritanceOnDeath(state: GameState): InheritancePlanState['executedAtDeath'] {
    this.ensurePhase6State(state);
    this.recalculateNetWorth(state);
    Phase97CInheritanceEngine.executeEstateSettlementOnce(state);
    return state.inheritancePlan!.executedAtDeath;
  }
}
