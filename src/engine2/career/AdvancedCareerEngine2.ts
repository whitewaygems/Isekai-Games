import { EquipmentItem, GameState, NPCEntity, WorldType } from '../../types/game';
import {
  AdvancedCareerRuntimeState2,
  CareerDefinition2,
  CareerDiagnosticsEntry2,
  CareerGameplayLoopType2,
  CrossProfessionInnovationRecord2,
  EmploymentContractRecord2,
  Engine2RuntimeState,
  JobVacancyRecord2,
  MultidimensionalCareerProfile2,
  OccupationFamilyId2,
  PHASE_11_4_CAREER_VERSION,
  PortfolioContributionScope2,
  PortfolioRecord2,
  ProfessionalKnowledgeTransferRecord2,
  ProfessionalLegacyRecord2,
  ProfessionalPracticeRecord2,
  ProfessionalProjectInstance2,
  QualificationRecord2,
  ResearchHypothesisOutcome2,
  WorkplaceRelationshipRecord2,
  WorkplaceRelationshipType2,
} from '../types';
import {
  CAREER_DEFINITIONS_100,
  CareerContentRegistry2,
  LOOP_STAGE_LABELS_TH,
  OCCUPATION_FAMILY_METADATA_33,
  POSITION_DEFINITIONS_BY_CAREER_ID,
} from '../packs/CareerContentPack';
import { ensurePhase114CareerNarrativePackRegistered } from '../packs/CareerNarrativePack';
import { EntityRegistry2 } from '../core/EntityRegistry';
import { DomainEventBus } from '../core/DomainEventBus';
import { CausalHistoryEngine } from '../narrative/CausalHistoryEngine';

const MAX_CAREER_DIAGNOSTICS = 120;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function nextCareerId(rt: AdvancedCareerRuntimeState2, prefix: string, worldMonth: number): string {
  rt.nextSequence = (rt.nextSequence || 0) + 1;
  return `${prefix}_${worldMonth}_${rt.nextSequence}`;
}

function appendCareerDiagnostic(
  rt: AdvancedCareerRuntimeState2,
  worldMonth: number,
  subsystem: string,
  summaryTh: string,
  entityIds: string[]
): void {
  const entry: CareerDiagnosticsEntry2 = {
    traceId: nextCareerId(rt, 'cardiag', worldMonth),
    worldMonth,
    subsystem,
    summaryTh,
    entityIds,
  };
  rt.diagnostics.unshift(entry);
  if (rt.diagnostics.length > MAX_CAREER_DIAGNOSTICS) {
    rt.diagnostics.length = MAX_CAREER_DIAGNOSTICS;
  }
}

function getPlayerActorId(state: GameState): string {
  if (!state.worldType && state.character?.worldType) {
    (state as GameState & { worldType?: typeof state.character.worldType }).worldType =
      state.character.worldType;
  }
  if (!state.character.characterId) {
    state.character.characterId = state.activeCharacterId || 'char_player';
  }
  return state.character.characterId;
}

function isFirstGateOpened(state: GameState, e2: Engine2RuntimeState): boolean {
  const worldType = state.worldType || state.character?.worldType;
  if (worldType !== 'hunter') return false;
  if (state.world?.firstGateOpened === false && state.firstGateConfronted === false) {
    return false;
  }
  return Boolean(
    state.firstGateConfronted ||
      state.world?.firstGateOpened ||
      (e2.livingSociety?.hunterTransitionState &&
        e2.livingSociety.hunterTransitionState.stage !== 'PRE_GATE_CIVILIAN') ||
      state.character.ageMonths >= 144
  );
}

function getDefaultRegionId(state: GameState, e2: Engine2RuntimeState): string {
  if (e2.livingSociety) {
    const activeReg =
      e2.livingSociety.culturalIdentitiesByActorId?.[getPlayerActorId(state)]
        ?.currentResidenceRegionId;
    if (activeReg && e2.livingSociety.regionalProfilesById?.[activeReg]) {
      return activeReg;
    }
    const firstKey = Object.keys(e2.livingSociety.regionalProfilesById || {})[0];
    if (firstKey) return firstKey;
  }
  return state.character.locationId || 'loc_capital';
}

function resolveEmployerForCareer(
  state: GameState,
  e2: Engine2RuntimeState,
  career: CareerDefinition2,
  regionId: string
): {
  employerId: string;
  employerNameTh: string;
  employerType: 'INSTITUTION' | 'ORGANIZATION' | 'BUSINESS' | 'GUILD' | 'STATE_BUREAU';
} {
  if (e2.livingSociety) {
    const insts = Object.values(e2.livingSociety.institutionsById || {}).filter(
      (i) => i.lifecycleStatus === 'OPERATIONAL' && (i.locationId === regionId || !regionId)
    );
    if (insts.length > 0) {
      const match =
        insts.find((i) => i.institutionTypeId === career.defaultEmployerArchetypeId) || insts[0];
      return {
        employerId: match.institutionId,
        employerNameTh: match.nameTh,
        employerType:
          career.worldScope === 'hunter' && career.familyId.includes('GUILD')
            ? 'GUILD'
            : career.familyId.includes('GOVERNANCE') || career.familyId.includes('LAW')
            ? 'STATE_BUREAU'
            : 'INSTITUTION',
      };
    }
  }
  const orgs = Object.values(e2.multiScaleWorld.organizationsById).filter(
    (o) => o.status === 'ACTIVE'
  );
  if (orgs.length > 0) {
    const org = orgs[0];
    return {
      employerId: org.organizationId || org.orgId,
      employerNameTh: org.nameTh,
      employerType: career.worldScope === 'hunter' ? 'GUILD' : 'ORGANIZATION',
    };
  }
  return {
    employerId: `emp_org_${career.worldScope}_${career.careerId}`,
    employerNameTh: `สำนักงาน${career.titleTh}`,
    employerType: career.worldScope === 'hunter' ? 'GUILD' : 'ORGANIZATION',
  };
}

function createInitialProfileForActor(
  actorId: string,
  ageMonths: number,
  careerDef: CareerDefinition2 | undefined,
  worldMonth: number,
  existingSalary?: number
): MultidimensionalCareerProfile2 {
  const masteryByFamily: Partial<Record<OccupationFamilyId2, number>> = {};
  const experienceMonthsByFamily: Partial<Record<OccupationFamilyId2, number>> = {};
  const loopStageIndexByLoop: Partial<Record<CareerGameplayLoopType2, number>> = {};

  let primaryCareerId: string | undefined;
  let primaryFamilyId: OccupationFamilyId2 | undefined;
  let currentPositionId: string | undefined;
  let currentPositionTitleTh: string | undefined;
  let authorityLevel = 0;
  let authorityScope: MultidimensionalCareerProfile2['authorityScope'] = 'NONE';
  let employmentStatus: MultidimensionalCareerProfile2['employmentStatus'] =
    ageMonths < 180 ? 'STUDENT_OR_YOUTH' : 'UNEMPLOYED';

  if (careerDef && ageMonths >= 180) {
    primaryCareerId = careerDef.careerId;
    primaryFamilyId = careerDef.familyId;
    const positions = CareerContentRegistry2.getPositionsForCareer(careerDef.careerId);
    const entryPos = positions[1] || positions[0];
    currentPositionId = entryPos?.positionId;
    currentPositionTitleTh = entryPos?.titleTh || careerDef.titleTh;
    authorityLevel = entryPos?.authorityLevel || 1;
    authorityScope = entryPos?.authorityScope || 'INDIVIDUAL_TASK';
    employmentStatus = 'EMPLOYED';
    masteryByFamily[careerDef.familyId] = 22;
    experienceMonthsByFamily[careerDef.familyId] = 12;
    loopStageIndexByLoop[careerDef.gameplayLoopType] = 0;
  }

  return {
    actorId,
    employmentStatus,
    primaryCareerId,
    primaryFamilyId,
    currentPositionId,
    currentPositionTitleTh,
    authorityLevel,
    authorityScope,
    masteryByFamily,
    experienceMonthsByFamily,
    unlockedSpecializationIds: [],
    qualificationRecordIds: [],
    activeProjectIds: [],
    completedPortfolioIds: [],
    portfolioScoreTotal: 0,
    scopedReputationByDomain: primaryFamilyId
      ? { [CareerContentRegistry2.getFamilyMetadata(primaryFamilyId)?.reputationDomainKey || 'general']: 15 }
      : {},
    secondaryCareerRoles: [],
    totalActivityAllocation: primaryCareerId ? 70 : 0,
    lastMonthBaseSalaryReceived: existingSalary || 0,
    lastMonthPerformanceBonusReceived: 0,
    lastMonthPracticeNetIncome: 0,
    careerHistory: primaryCareerId
      ? [
          {
            careerId: primaryCareerId,
            positionTitleTh: currentPositionTitleTh || careerDef!.titleTh,
            employerNameTh: `สำนักงาน${careerDef!.titleTh}`,
            startWorldMonth: worldMonth,
            reasonForLeavingTh: undefined,
          },
        ]
      : [],
    failureHistory: [],
    recoveryOptionsAvailable: [],
    inheritedLegacyIds: [],
    loopStageIndexByLoop,
  };
}

export class AdvancedCareerEngine2 {
  /**
   * Idempotent initialization and safe migration for Phase 11.4 Career Simulation.
   * Preserves all existing save state, career IDs, salaries, and NPC careers without fabricating fake portfolios.
   */
  public static ensureCareerSimulationState(
    state: GameState,
    e2: Engine2RuntimeState
  ): AdvancedCareerRuntimeState2 {
    ensurePhase114CareerNarrativePackRegistered();
    const playerId = getPlayerActorId(state);

    if (e2.careerSimulation && e2.careerSimulation.version === PHASE_11_4_CAREER_VERSION) {
      if (
        e2.careerSimulation.profilesByActorId[playerId] &&
        !e2.careerSimulation.profilesByActorId['char_player']
      ) {
        e2.careerSimulation.profilesByActorId['char_player'] =
          e2.careerSimulation.profilesByActorId[playerId];
      }
      return e2.careerSimulation;
    }

    const worldMonth = state.tick || 0;
    const rt: AdvancedCareerRuntimeState2 = e2.careerSimulation || {
      version: PHASE_11_4_CAREER_VERSION,
      initializedWorldMonth: worldMonth,
      lastUpdatedWorldMonth: worldMonth,
      profilesByActorId: {},
      jobVacanciesById: {},
      contractsById: {},
      practicesById: {},
      qualificationRecordsById: {},
      activeProjectsById: {},
      portfolioRecordsById: {},
      innovationRecordsById: {},
      knowledgeTransfersById: {},
      legacyRecordsById: {},
      workplaceRelationshipsByKey: {},
      diagnostics: [],
      nextSequence: 1,
    };
    rt.version = PHASE_11_4_CAREER_VERSION;
    e2.careerSimulation = rt;

    const regionId = getDefaultRegionId(state, e2);

    // 1. Migrate or initialize player career profile
    if (!rt.profilesByActorId[playerId]) {
      const legacyCareerId = state.character.careerId;
      const mappedCareer = legacyCareerId
        ? CareerContentRegistry2.getCareerDefinitionById(legacyCareerId)
        : undefined;

      const existingSalary = state.character.careerSalary || mappedCareer?.baseMonthlySalary || 0;
      const profile = createInitialProfileForActor(
        playerId,
        state.character.ageMonths,
        mappedCareer,
        worldMonth,
        existingSalary
      );

      if (state.character.worldType === 'hunter' && state.character.hunterRank) {
        profile.guildPositionRankTitle = mappedCareer
          ? profile.currentPositionTitleTh
          : 'สมาชิกอิสระ';
      }

      rt.profilesByActorId[playerId] = profile;
      rt.profilesByActorId['char_player'] = profile;

      // If adult and already employed in save, create a matching active EmploymentContractRecord2
      if (mappedCareer && state.character.ageMonths >= 180) {
        const emp = resolveEmployerForCareer(state, e2, mappedCareer, regionId);
        const contractId = EntityRegistry2.allocateStableId(
          e2.entityRegistry,
          'employmentContract',
          worldMonth
        );
        const contract: EmploymentContractRecord2 = {
          contractId,
          employeeId: playerId,
          employerId: emp.employerId,
          employerNameTh: emp.employerNameTh,
          employerType: emp.employerType,
          careerId: mappedCareer.careerId,
          positionId: profile.currentPositionId || `${mappedCareer.careerId}_pos_2`,
          positionTitleTh: profile.currentPositionTitleTh || mappedCareer.titleTh,
          regionId,
          roleType: 'PRIMARY_FULL_TIME',
          baseMonthlySalary: Math.max(mappedCareer.baseMonthlySalary, existingSalary),
          performanceBonusRate: 0.15,
          authorityLevel: profile.authorityLevel,
          authorityScope: profile.authorityScope,
          activityAllocationPercent: 70,
          startWorldMonth: worldMonth,
          lastPaidWorldMonth: worldMonth - 1,
          unpaidArrears: 0,
          performanceScore: 60,
          status: 'ACTIVE',
        };
        rt.contractsById[contractId] = contract;
        profile.activePrimaryContractId = contractId;
        state.character.careerId = mappedCareer.careerId;
        state.character.careerTitle = profile.currentPositionTitleTh || mappedCareer.titleTh;
        state.character.careerSalary = contract.baseMonthlySalary;
      }
    }

    // 2. Migrate or initialize adult NPC career profiles
    const activeWorldType: WorldType = state.character?.worldType || state.worldType || 'isekai';
    const allCareersForWorld = CareerContentRegistry2.getCareersForWorld(activeWorldType).filter(
      (c) => !c.requiresPostFirstGate || isFirstGateOpened(state, e2)
    );
    const npcs = state.npcs || [];
    for (let i = 0; i < npcs.length; i++) {
      const npc = npcs[i];
      if (!npc || npc.isDead || rt.profilesByActorId[npc.id]) continue;
      const npcAgeMonths = (npc.age || 18) * 12;
      let npcCareerDef: CareerDefinition2 | undefined;
      if (npcAgeMonths >= 180 && allCareersForWorld.length > 0) {
        if (npc.occupation) {
          npcCareerDef = CareerContentRegistry2.getCareerDefinitionById(npc.occupation);
        }
        if (!npcCareerDef) {
          npcCareerDef = allCareersForWorld[i % allCareersForWorld.length];
        }
      }
      const npcProfile = createInitialProfileForActor(
        npc.id,
        npcAgeMonths,
        npcCareerDef,
        worldMonth
      );
      if (npcCareerDef && npcAgeMonths >= 180) {
        const masterySeed = clamp(20 + ((i * 11) % 45), 15, 75);
        npcProfile.masteryByFamily[npcCareerDef.familyId] = masterySeed;
        npcProfile.experienceMonthsByFamily[npcCareerDef.familyId] = Math.max(
          12,
          Math.floor((npcAgeMonths - 180) * 0.4)
        );
      }
      rt.profilesByActorId[npc.id] = npcProfile;
    }

    // 3. Seed regional job vacancies if empty
    if (Object.keys(rt.jobVacanciesById).length === 0) {
      this.refreshRegionalJobVacancies(state, e2);
    }

    // 4. Seed initial workplace relationships if player is employed
    const playerProfile = rt.profilesByActorId[playerId];
    if (
      playerProfile?.primaryCareerId &&
      Object.keys(rt.workplaceRelationshipsByKey).length === 0
    ) {
      this.syncWorkplaceRelationshipsForActor(state, e2, playerId);
    }

    return rt;
  }

  /**
   * Generates/refreshes real regional JobVacancyRecord2 entries tied to actual institutions/organizations/businesses.
   */
  public static refreshRegionalJobVacancies(state: GameState, e2: Engine2RuntimeState): void {
    const rt = e2.careerSimulation;
    if (!rt) return;

    const worldMonth = state.tick || 0;
    const regionId = getDefaultRegionId(state, e2);
    const firstGate = isFirstGateOpened(state, e2);

    // Expire old filled or expired vacancies
    for (const vac of Object.values(rt.jobVacanciesById)) {
      if (vac.status === 'OPEN' && worldMonth >= vac.expiresWorldMonth) {
        vac.status = 'EXPIRED';
      }
    }

    const openVacancies = Object.values(rt.jobVacanciesById).filter((v) => v.status === 'OPEN');
    if (openVacancies.length >= 14) return;

    const activeWorldType: WorldType = state.character?.worldType || state.worldType || 'isekai';
    const eligibleCareers = CareerContentRegistry2.getCareersForWorld(activeWorldType).filter(
      (c) => !c.requiresPostFirstGate || firstGate
    );

    const regions = e2.livingSociety
      ? Object.keys(e2.livingSociety.regionalProfilesById)
      : [regionId];
    const targetRegions = regions.length > 0 ? regions : [regionId];

    for (let i = 0; i < eligibleCareers.length && Object.values(rt.jobVacanciesById).filter((v) => v.status === 'OPEN').length < 18; i++) {
      const idx = (i + worldMonth) % eligibleCareers.length;
      const career = eligibleCareers[idx];
      const alreadyOpen = Object.values(rt.jobVacanciesById).some(
        (v) => v.status === 'OPEN' && v.careerId === career.careerId
      );
      if (alreadyOpen) continue;

      const vacRegionId = targetRegions[i % targetRegions.length] || regionId;
      const emp = resolveEmployerForCareer(state, e2, career, vacRegionId);
      const positions = CareerContentRegistry2.getPositionsForCareer(career.careerId);
      const tierIndex = i % 4 === 3 ? 1 : 0; // entry/apprentice tier 1 (minMastery 0) and practitioner tier 2
      const pos = positions[tierIndex] || positions[0];

      const vacId = EntityRegistry2.allocateStableId(
        e2.entityRegistry,
        'careerVacancy',
        worldMonth
      );
      const vacancy: JobVacancyRecord2 = {
        vacancyId: vacId,
        careerId: career.careerId,
        positionId: pos.positionId,
        titleTh: `${pos.titleTh} (${career.titleTh})`,
        employerId: emp.employerId,
        employerNameTh: emp.employerNameTh,
        employerType: emp.employerType,
        regionId: vacRegionId,
        monthlySalaryOffered: Math.round(career.baseMonthlySalary * pos.baseSalaryMultiplier),
        availablePositions: tierIndex >= 2 ? 1 : 2,
        filledCount: 0,
        requiredQualificationIds: pos.requiredQualificationIds,
        requiredMastery: pos.requiredMastery,
        requiredSkillMap: career.requiredSkills,
        requiresAwakening: career.requiresAwakening,
        requiresHunterLicense: career.requiresHunterLicense,
        openedWorldMonth: worldMonth,
        expiresWorldMonth: worldMonth + 24,
        status: 'OPEN',
        causalReasonTh: firstGate && career.requiresPostFirstGate
          ? 'เปิดรับสมัครบุคลากรรองรับการขยายตัวของอุตสาหกรรมและปฏิบัติการยุคหลัง First Gate'
          : 'เปิดรับสมัครบุคลากรตามแผนอัตรากำลังและงบประมาณของหน่วยงานในภูมิภาค',
      };

      rt.jobVacanciesById[vacId] = vacancy;
      EntityRegistry2.upsertEntity(e2.entityRegistry, {
        id: vacId,
        namespace: 'careerVacancy',
        status: 'ACTIVE',
        createdWorldMonth: worldMonth,
        updatedWorldMonth: worldMonth,
        locationId: vacRegionId,
        ownerId: emp.employerId,
        displayLabel: vacancy.titleTh,
      });
    }
  }

  /**
   * Evaluates whether an actor satisfies all real requirements for a JobVacancyRecord2.
   */
  public static checkVacancyEligibility(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    vacancy: JobVacancyRecord2
  ): { eligible: boolean; blockersTh: string[] } {
    const rt = this.ensureCareerSimulationState(state, e2);
    const blockersTh: string[] = [];
    const career = CareerContentRegistry2.getCareerDefinitionById(vacancy.careerId);

    if (!career) {
      return { eligible: false, blockersTh: ['ไม่พบนิยามสายอาชีพในระบบ'] };
    }

    if (vacancy.status !== 'OPEN' || vacancy.filledCount >= vacancy.availablePositions) {
      blockersTh.push('อัตราตำแหน่งงานนี้ถูกบรรจุเต็มหรือปิดรับสมัครแล้ว');
    }

    const isPlayer =
      actorId === getPlayerActorId(state) ||
      actorId === 'char_player' ||
      actorId === state.activeCharacterId;
    const ageMonths = isPlayer
      ? state.character.ageMonths
      : ((state.npcs?.find((n) => n.id === actorId)?.age || 18) * 12);

    // 1. Childhood Protection Gate (< 15 years / 180 months cannot enter formal employment; entry/apprentice vacancies with requiredMastery === 0 open at 180 months)
    const minRequiredAge =
      vacancy.requiredMastery === 0 && vacancy.requiredQualificationIds.length === 0
        ? 180
        : Math.max(180, career.minAgeMonths);
    if (ageMonths < minRequiredAge) {
      blockersTh.push(
        `อายุยังไม่ถึงเกณฑ์ขั้นต่ำสำหรับเข้าทำงานวิชาชีพ (${Math.floor(minRequiredAge / 12)} ปี)`
      );
    }

    // 2. World & First Gate Rule
    if (career.requiresPostFirstGate && !isFirstGateOpened(state, e2)) {
      blockersTh.push('สายอาชีพนี้จะเปิดขึ้นหลังเหตุการณ์ First Gate เท่านั้น');
    }

    // 3. Awakening Rule
    const isAwakened = isPlayer
      ? Boolean(state.character.isAwakened || state.character.awakening || state.character.hunterRank)
      : Boolean(state.npcs?.find((n) => n.id === actorId)?.combatPower && (state.npcs?.find((n) => n.id === actorId)?.combatPower || 0) >= 35);

    if (vacancy.requiresAwakening && !isAwakened) {
      blockersTh.push('ต้องเป็นผู้ตื่นรู้ (Awakened) จึงจะสมัครสายปฏิบัติการเรดแนวหน้าได้');
    }

    const profile = rt.profilesByActorId[actorId];
    const activeQualDefIds = new Set<string>();
    if (profile) {
      for (const qRecId of profile.qualificationRecordIds) {
        const qRec = rt.qualificationRecordsById[qRecId];
        if (qRec && qRec.status === 'ACTIVE') {
          activeQualDefIds.add(qRec.qualificationId);
        }
      }
    }

    // 4. Hunter License / Qualification Rule
    if (vacancy.requiresHunterLicense) {
      const hasLicense =
        activeQualDefIds.has('qual_hun_01_hunter_license_e') ||
        (isPlayer && Boolean(state.character.hunterRank));
      if (!hasLicense) {
        blockersTh.push('ต้องมีใบอนุญาตฮันเตอร์ภาคสนามที่ยังไม่หมดอายุ');
      }
    }

    for (const reqQualId of vacancy.requiredQualificationIds) {
      if (reqQualId === 'qual_hun_01_hunter_license_e' && isPlayer && state.character.hunterRank) {
        continue;
      }
      if (!activeQualDefIds.has(reqQualId)) {
        const qDef = CareerContentRegistry2.getQualificationById(reqQualId);
        blockersTh.push(`ขาดคุณวุฒิ/ใบอนุญาต: ${qDef?.titleTh || reqQualId}`);
      }
    }

    // 5. Mastery requirement for mid/senior roles
    if (vacancy.requiredMastery > 0) {
      const currentMastery = profile?.masteryByFamily[career.familyId] || 0;
      if (currentMastery < vacancy.requiredMastery) {
        blockersTh.push(
          `ต้องการความชำนาญสายงานอย่างน้อย ${vacancy.requiredMastery} (ปัจจุบัน ${Math.round(currentMastery)})`
        );
      }
    }

    return {
      eligible: blockersTh.length === 0,
      blockersTh,
    };
  }

  /**
   * Command handler: ApplyForJobVacancy
   */
  public static applyForJobVacancy(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    vacancyId: string,
    asSecondaryRole = false
  ): {
    success: boolean;
    message: string;
    contract?: EmploymentContractRecord2;
    vacancy?: JobVacancyRecord2;
  } {
    const rt = this.ensureCareerSimulationState(state, e2);
    const vacancy = rt.jobVacanciesById[vacancyId];
    if (!vacancy) {
      return { success: false, message: 'ไม่พบประกาศรับสมัครงานที่ระบุ' };
    }

    const check = this.checkVacancyEligibility(state, e2, actorId, vacancy);
    if (!check.eligible) {
      return {
        success: false,
        message: `คุณสมบัติยังไม่ครบถ้วน: ${check.blockersTh.join(', ')}`,
      };
    }

    const career = CareerContentRegistry2.getCareerDefinitionById(vacancy.careerId)!;
    const pos =
      CareerContentRegistry2.getPositionsForCareer(career.careerId).find(
        (p) => p.positionId === vacancy.positionId
      ) || CareerContentRegistry2.getPositionsForCareer(career.careerId)[1];

    const worldMonth = state.tick || 0;
    let profile = rt.profilesByActorId[actorId];
    if (!profile) {
      const ageMonths =
        actorId === getPlayerActorId(state) ? state.character.ageMonths : 240;
      profile = createInitialProfileForActor(actorId, ageMonths, career, worldMonth);
      rt.profilesByActorId[actorId] = profile;
    }

    if (asSecondaryRole) {
      const allocationNeeded = 25;
      if (profile.totalActivityAllocation + allocationNeeded > 100) {
        return {
          success: false,
          message: `สัดส่วนเวลาทำงานรวมเกิน 100% (ปัจจุบันใช้ไป ${profile.totalActivityAllocation}%)`,
        };
      }
    }

    // Check employer budget if organization or institution exists
    const org = e2.multiScaleWorld.organizationsById[vacancy.employerId];
    if (org && org.treasury < vacancy.monthlySalaryOffered) {
      return {
        success: false,
        message: 'หน่วยงานผู้ว่าจ้างมีงบประมาณคงเหลือไม่เพียงพอสำหรับการบรรจุอัตราใหม่',
      };
    }

    // If replacing primary role, terminate old primary contract cleanly without resetting activity budget
    if (!asSecondaryRole && profile.activePrimaryContractId) {
      const prevContract = rt.contractsById[profile.activePrimaryContractId];
      if (prevContract && prevContract.status === 'ACTIVE') {
        prevContract.status = 'RESIGNED';
        prevContract.endWorldMonth = worldMonth;
        prevContract.terminationReasonTh = 'เปลี่ยนสัญญาจ้างงานหลักสู่องค์กร/ตำแหน่งใหม่';
        const histEntry = profile.careerHistory.find(
          (h) => h.careerId === prevContract.careerId && !h.endWorldMonth
        );
        if (histEntry) {
          histEntry.endWorldMonth = worldMonth;
          histEntry.reasonForLeavingTh = 'ย้ายงานสู่ตำแหน่งใหม่';
        }
      }
    }

    // Fill vacancy slot
    vacancy.filledCount += 1;
    if (vacancy.filledCount >= vacancy.availablePositions) {
      vacancy.status = 'FILLED';
    }

    const contractId = EntityRegistry2.allocateStableId(
      e2.entityRegistry,
      'employmentContract',
      worldMonth
    );
    const allocationPercent = asSecondaryRole ? 25 : 70;
    const contract: EmploymentContractRecord2 = {
      contractId,
      employeeId: actorId,
      employerId: vacancy.employerId,
      employerNameTh: vacancy.employerNameTh,
      employerType: vacancy.employerType,
      careerId: career.careerId,
      positionId: pos.positionId,
      positionTitleTh: pos.titleTh,
      regionId: vacancy.regionId,
      roleType: asSecondaryRole ? 'SECONDARY_PART_TIME' : 'PRIMARY_FULL_TIME',
      baseMonthlySalary: vacancy.monthlySalaryOffered,
      performanceBonusRate: 0.15,
      authorityLevel: pos.authorityLevel,
      authorityScope: pos.authorityScope,
      activityAllocationPercent: allocationPercent,
      startWorldMonth: worldMonth,
      lastPaidWorldMonth: worldMonth - 1,
      unpaidArrears: 0,
      performanceScore: 65,
      status: 'ACTIVE',
    };

    rt.contractsById[contractId] = contract;
    EntityRegistry2.upsertEntity(e2.entityRegistry, {
      id: contractId,
      namespace: 'employmentContract',
      status: 'ACTIVE',
      createdWorldMonth: worldMonth,
      updatedWorldMonth: worldMonth,
      locationId: vacancy.regionId,
      ownerId: actorId,
      displayLabel: `${contract.positionTitleTh} @ ${contract.employerNameTh}`,
    });

    if (asSecondaryRole) {
      profile.secondaryCareerRoles.push({
        careerId: career.careerId,
        familyId: career.familyId,
        contractId,
        activityAllocationPercent: allocationPercent,
        titleTh: pos.titleTh,
      });
    } else {
      profile.activePrimaryContractId = contractId;
      profile.primaryCareerId = career.careerId;
      profile.primaryFamilyId = career.familyId;
      profile.currentPositionId = pos.positionId;
      profile.currentPositionTitleTh = pos.titleTh;
      profile.authorityLevel = pos.authorityLevel;
      profile.authorityScope = pos.authorityScope;
      profile.employmentStatus = profile.activePracticeId
        ? 'HYBRID_EMPLOYED_AND_PRACTICE'
        : 'EMPLOYED';
      if (state.worldType === 'hunter') {
        profile.guildPositionRankTitle = pos.titleTh;
      }
      profile.careerHistory.unshift({
        careerId: career.careerId,
        positionTitleTh: pos.titleTh,
        employerNameTh: vacancy.employerNameTh,
        startWorldMonth: worldMonth,
      });
    }

    if (profile.masteryByFamily[career.familyId] === undefined) {
      profile.masteryByFamily[career.familyId] = Math.max(15, vacancy.requiredMastery);
    }
    if (profile.experienceMonthsByFamily[career.familyId] === undefined) {
      profile.experienceMonthsByFamily[career.familyId] = 0;
    }
    if (profile.loopStageIndexByLoop[career.gameplayLoopType] === undefined) {
      profile.loopStageIndexByLoop[career.gameplayLoopType] = 0;
    }

    this.recomputeTotalAllocation(profile, rt);

    // Sync legacy player fields if actor is player
    if (actorId === getPlayerActorId(state) && !asSecondaryRole) {
      state.character.careerId = career.careerId;
      state.character.careerTitle = pos.titleTh;
      state.character.careerSalary = contract.baseMonthlySalary;
      this.syncWorkplaceRelationshipsForActor(state, e2, actorId);
    }

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'EmploymentContractSigned',
      causalOriginId: contractId,
      worldMonth,
      affectedEntityIds: [actorId, vacancy.employerId, contractId],
      payload: {
        careerId: career.careerId,
        positionId: pos.positionId,
        salary: contract.baseMonthlySalary,
        asSecondaryRole,
      },
    });

    CausalHistoryEngine.recordCausalEvent(e2, {
      worldMonth,
      actorIds: [actorId],
      locationId: vacancy.regionId,
      actionType: 'EmploymentContractSigned',
      causeIds: [vacancyId],
      summaryTh: `ลงนามสัญญาจ้างงานตำแหน่ง "${pos.titleTh}" (${career.titleTh}) กับ ${vacancy.employerNameTh} อัตราเงินเดือน ${contract.baseMonthlySalary.toLocaleString()}`,
      stateDiffSummary: [`contract=${contractId}`, `career=${career.careerId}`],
    });

    appendCareerDiagnostic(
      rt,
      worldMonth,
      'EMPLOYMENT_CONTRACT',
      `${actorId} เข้ารับตำแหน่ง ${pos.titleTh} ที่ ${vacancy.employerNameTh}`,
      [actorId, contractId, vacancyId]
    );

    return {
      success: true,
      message: `บรรจุเข้าทำงานตำแหน่ง "${pos.titleTh}" ที่ ${vacancy.employerNameTh} สำเร็จ`,
      contract,
      vacancy,
    };
  }

  public static recomputeTotalAllocation(
    profile: MultidimensionalCareerProfile2,
    rt: AdvancedCareerRuntimeState2
  ): number {
    let total = 0;
    if (profile.activePrimaryContractId) {
      const c = rt.contractsById[profile.activePrimaryContractId];
      if (c && c.status === 'ACTIVE') {
        total += c.activityAllocationPercent;
      }
    }
    for (const sec of profile.secondaryCareerRoles) {
      total += sec.activityAllocationPercent;
    }
    if (profile.activePracticeId) {
      const pr = rt.practicesById[profile.activePracticeId];
      if (pr && pr.status === 'ACTIVE') {
        total += 25;
      }
    }
    profile.totalActivityAllocation = clamp(total, 0, 100);
    return profile.totalActivityAllocation;
  }

  /**
   * Command handler: TakeQualificationExam
   */
  public static takeQualificationExam(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    qualificationId: string
  ): {
    success: boolean;
    message: string;
    qualificationRecord?: QualificationRecord2;
  } {
    const rt = this.ensureCareerSimulationState(state, e2);
    const qDef = CareerContentRegistry2.getQualificationById(qualificationId);
    if (!qDef) {
      return { success: false, message: 'ไม่พบรายการสอบคุณวุฒิหรือใบอนุญาตที่ระบุ' };
    }

    const isPlayer = actorId === getPlayerActorId(state);
    const ageMonths = isPlayer ? state.character.ageMonths : 240;
    if (ageMonths < Math.max(180, qDef.minAgeMonths)) {
      return {
        success: false,
        message: `อายุยังไม่ถึงเกณฑ์สอบคุณวุฒินี้ (ขั้นต่ำ ${Math.floor(Math.max(180, qDef.minAgeMonths) / 12)} ปี)`,
      };
    }

    let profile = rt.profilesByActorId[actorId];
    if (!profile) {
      profile = createInitialProfileForActor(actorId, ageMonths, undefined, state.tick || 0);
      rt.profilesByActorId[actorId] = profile;
    }

    // Prevent duplicate active qualification bonus stacking
    const existingActive = profile.qualificationRecordIds
      .map((id) => rt.qualificationRecordsById[id])
      .find((r) => r && r.qualificationId === qualificationId && r.status === 'ACTIVE');
    if (existingActive) {
      return {
        success: false,
        message: `คุณมีคุณวุฒิ "${qDef.titleTh}" ที่ยังมีผลบังคับใช้อยู่แล้ว (ไม่ซ้อนทับโบนัสซ้ำ)`,
      };
    }

    // Check prerequisite qualification
    if (qDef.prerequisiteQualificationId) {
      const prereqCanonical = CareerContentRegistry2.getQualificationById(
        qDef.prerequisiteQualificationId
      );
      const hasPrereq = profile.qualificationRecordIds
        .map((id) => rt.qualificationRecordsById[id])
        .some((r) => {
          if (!r || r.status !== 'ACTIVE') return false;
          if (r.qualificationId === qDef.prerequisiteQualificationId) return true;
          const rCanonical = CareerContentRegistry2.getQualificationById(r.qualificationId);
          return Boolean(
            prereqCanonical &&
              rCanonical &&
              rCanonical.issuingAuthorityNameTh === prereqCanonical.issuingAuthorityNameTh &&
              rCanonical.titleTh === prereqCanonical.titleTh
          );
        });
      if (!hasPrereq) {
        return {
          success: false,
          message: `ต้องมีคุณวุฒิขั้นต้นก่อน: ${prereqCanonical?.titleTh || qDef.prerequisiteQualificationId}`,
        };
      }
    }

    // Check mastery requirement across target families
    const maxFamilyMastery = Math.max(
      0,
      ...qDef.targetFamilies.map((f) => profile!.masteryByFamily[f] || 0)
    );
    if (qDef.requiredMastery > 0 && maxFamilyMastery < qDef.requiredMastery) {
      return {
        success: false,
        message: `ความชำนาญในสายวิชาชีพยังไม่ถึงเกณฑ์สอบ (ต้องการ ${qDef.requiredMastery}, ปัจจุบัน ${Math.round(maxFamilyMastery)})`,
      };
    }

    // Deduct exam fee
    if (isPlayer) {
      if (state.character.stats.money < qDef.examFee) {
        return {
          success: false,
          message: `เงินไม่เพียงพอชำระค่าธรรมเนียมการสอบและประเมิน (${qDef.examFee.toLocaleString()})`,
        };
      }
      state.character.stats.money -= qDef.examFee;
    }

    const worldMonth = state.tick || 0;
    const regionId = getDefaultRegionId(state, e2);

    // Resolve real issuing authority
    let issuerId = `issuer_${qDef.issuerArchetypeId}`;
    let issuerNameTh = 'สภาวิชาชีพและสถาบันรับรองมาตรฐาน';
    if (e2.livingSociety) {
      const inst = Object.values(e2.livingSociety.institutionsById || {}).find(
        (i) =>
          i.institutionTypeId === qDef.issuerArchetypeId || i.lifecycleStatus === 'OPERATIONAL'
      );
      if (inst) {
        issuerId = inst.institutionId;
        issuerNameTh = inst.nameTh;
      }
    }

    const recId = EntityRegistry2.allocateStableId(
      e2.entityRegistry,
      'qualificationRecord',
      worldMonth
    );
    const score = clamp(Math.round(72 + maxFamilyMastery * 0.25), 70, 100);
    const qRec: QualificationRecord2 = {
      recordId: recId,
      qualificationId: qDef.qualificationId,
      holderId: actorId,
      titleTh: qDef.titleTh,
      issuerId,
      issuerNameTh,
      issuedWorldMonth: worldMonth,
      expirationWorldMonth: qDef.validityMonths
        ? worldMonth + qDef.validityMonths
        : undefined,
      status: 'ACTIVE',
      scoreAchieved: score,
    };

    rt.qualificationRecordsById[recId] = qRec;
    profile.qualificationRecordIds.push(recId);

    // Grant modest mastery & reputation boost on first issuance
    for (const fam of qDef.targetFamilies) {
      profile.masteryByFamily[fam] = clamp((profile.masteryByFamily[fam] || 10) + 5, 0, 100);
    }
    this.addCareerScopedReputation(state, e2, actorId, qDef.targetFamilies[0], 6, worldMonth);

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'QualificationIssued',
      causalOriginId: recId,
      worldMonth,
      affectedEntityIds: [actorId, issuerId, recId],
      payload: {
        qualificationId: qDef.qualificationId,
        titleTh: qDef.titleTh,
        score,
      },
    });

    CausalHistoryEngine.recordCausalEvent(e2, {
      worldMonth,
      actorIds: [actorId],
      locationId: regionId,
      actionType: 'QualificationIssued',
      causeIds: [issuerId],
      summaryTh: `สอบผ่านและได้รับการรับรองคุณวุฒิ "${qDef.titleTh}" จาก ${issuerNameTh} (คะแนนประเมิน ${score}/100)`,
      stateDiffSummary: [`qualification=${qDef.qualificationId}`],
    });

    return {
      success: true,
      message: `สอบผ่านคุณวุฒิ "${qDef.titleTh}" สำเร็จ! รับรองโดย ${issuerNameTh}`,
      qualificationRecord: qRec,
    };
  }

  /**
   * Command handler: UnlockSpecialization
   */
  public static unlockSpecialization(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    nodeId: string
  ): {
    success: boolean;
    message: string;
    nodeId?: string;
  } {
    const rt = this.ensureCareerSimulationState(state, e2);
    const node = CareerContentRegistry2.getSpecializationById(nodeId);
    if (!node) {
      return { success: false, message: 'ไม่พบโหนดความเชี่ยวชาญเฉพาะทางที่ระบุ' };
    }

    const profile = rt.profilesByActorId[actorId];
    if (!profile) {
      return { success: false, message: 'ไม่พบโปรไฟล์วิชาชีพของตัวละคร' };
    }

    if (profile.unlockedSpecializationIds.includes(nodeId)) {
      return { success: false, message: `ปลดล็อกความเชี่ยวชาญ "${node.titleTh}" ไปแล้ว` };
    }

    if (node.parentNodeId && !profile.unlockedSpecializationIds.includes(node.parentNodeId)) {
      const parentDef = CareerContentRegistry2.getSpecializationById(node.parentNodeId);
      return {
        success: false,
        message: `ต้องปลดล็อกความเชี่ยวชาญขั้นก่อนหน้าก่อน: ${parentDef?.titleTh || node.parentNodeId}`,
      };
    }

    const famMastery = profile.masteryByFamily[node.familyId] || 0;
    if (famMastery < node.requiredMastery) {
      return {
        success: false,
        message: `ความชำนาญสายงานยังไม่ถึงเกณฑ์ (${Math.round(famMastery)}/${node.requiredMastery})`,
      };
    }

    const famExp = profile.experienceMonthsByFamily[node.familyId] || 0;
    if (famExp < node.requiredExperienceMonths) {
      return {
        success: false,
        message: `ประสบการณ์ทำงานในสายนี้ยังไม่ถึงเกณฑ์ (${famExp}/${node.requiredExperienceMonths} เดือน)`,
      };
    }

    if (node.requiredQualificationId) {
      const hasQual = profile.qualificationRecordIds
        .map((id) => rt.qualificationRecordsById[id])
        .some(
          (r) => r && r.qualificationId === node.requiredQualificationId && r.status === 'ACTIVE'
        );
      if (!hasQual) {
        const qDef = CareerContentRegistry2.getQualificationById(node.requiredQualificationId);
        return {
          success: false,
          message: `ต้องมีคุณวุฒิ "${qDef?.titleTh || node.requiredQualificationId}" ก่อนปลดล็อก`,
        };
      }
    }

    const isPlayer = actorId === getPlayerActorId(state);
    const specCost = node.resourceCost ?? node.unlockCostMoney ?? 0;
    if (isPlayer) {
      if (state.character.stats.money < specCost) {
        return {
          success: false,
          message: `งบประมาณฝึกอบรม/อุปกรณ์ไม่เพียงพอ (${specCost.toLocaleString()})`,
        };
      }
      state.character.stats.money -= specCost;
    }

    profile.unlockedSpecializationIds.push(nodeId);
    profile.masteryByFamily[node.familyId] = clamp(famMastery + 6, 0, 100);

    const worldMonth = state.tick || 0;
    this.addCareerScopedReputation(state, e2, actorId, node.familyId, 5, worldMonth);

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'SpecializationUnlocked',
      causalOriginId: nodeId,
      worldMonth,
      affectedEntityIds: [actorId],
      payload: { nodeId, titleTh: node.titleTh, familyId: node.familyId },
    });

    CausalHistoryEngine.recordCausalEvent(e2, {
      worldMonth,
      actorIds: [actorId],
      locationId: getDefaultRegionId(state, e2),
      actionType: 'SpecializationUnlocked',
      causeIds: node.parentNodeId ? [node.parentNodeId] : [],
      summaryTh: `พัฒนาความเชี่ยวชาญเฉพาะทาง "${node.titleTh}" สำเร็จ`,
      stateDiffSummary: [`specialization=${nodeId}`],
    });

    return {
      success: true,
      message: `ปลดล็อกความเชี่ยวชาญเฉพาะทาง "${node.titleTh}" สำเร็จ!`,
      nodeId,
    };
  }

  /**
   * Command handler: StartProfessionalProject
   */
  public static startProfessionalProject(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    templateId: string,
    collaboratorIds: string[] = []
  ): {
    success: boolean;
    message: string;
    project?: ProfessionalProjectInstance2;
  } {
    const rt = this.ensureCareerSimulationState(state, e2);
    const tpl = CareerContentRegistry2.getProjectTemplateById(templateId);
    if (!tpl) {
      return { success: false, message: 'ไม่พบแม่แบบโครงการวิชาชีพที่ระบุ' };
    }

    const profile = rt.profilesByActorId[actorId];
    if (!profile) {
      return { success: false, message: 'ไม่พบข้อมูลโปรไฟล์วิชาชีพ' };
    }

    const famMastery = profile.masteryByFamily[tpl.familyId] || 0;
    if (famMastery < tpl.requiredMastery) {
      return {
        success: false,
        message: `ต้องมีความชำนาญในสายงานอย่างน้อย ${tpl.requiredMastery} จึงจะเริ่มโครงการนี้ได้ (ปัจจุบัน ${Math.round(famMastery)})`,
      };
    }

    const isPlayer = actorId === getPlayerActorId(state);
    if (isPlayer) {
      if (state.character.stats.money < tpl.budgetRequired) {
        return {
          success: false,
          message: `เงินทุนเริ่มต้นโครงการไม่เพียงพอ (${tpl.budgetRequired.toLocaleString()})`,
        };
      }
      state.character.stats.money -= tpl.budgetRequired;
    }

    const worldMonth = state.tick || 0;
    const projectId = EntityRegistry2.allocateStableId(
      e2.entityRegistry,
      'professionalProject',
      worldMonth
    );
    const allContribs = Array.from(new Set([actorId, ...collaboratorIds]));
    const contributions: Record<string, number> = {};
    for (const cid of allContribs) {
      contributions[cid] = cid === actorId ? 15 : 5;
    }

    const contract = profile.activePrimaryContractId
      ? rt.contractsById[profile.activePrimaryContractId]
      : undefined;

    const proj: ProfessionalProjectInstance2 = {
      projectId,
      templateId: tpl.templateId,
      titleTh: tpl.titleTh,
      familyId: tpl.familyId,
      loopType: tpl.loopType,
      leadActorId: actorId,
      contributorIds: allContribs,
      contributionScoreByActorId: contributions,
      organizationId: contract?.employerId,
      progressPercent: 10,
      qualityScore: clamp(45 + famMastery * 0.4, 35, 95),
      budgetSpent: tpl.budgetRequired,
      budgetRequired: tpl.budgetRequired,
      monthsInvested: 1,
      expectedDurationMonths: tpl.expectedDurationMonths,
      startedWorldMonth: worldMonth,
      status: 'ACTIVE',
      hypothesisTextTh:
        tpl.loopType === 'RESEARCH_LOOP'
          ? `สมมติฐานวิจัย: ${tpl.titleTh} สามารถยกระดับประสิทธิภาพในทางปฏิบัติได้จริง`
          : undefined,
    };

    rt.activeProjectsById[projectId] = proj;
    if (!profile.activeProjectIds.includes(projectId)) {
      profile.activeProjectIds.push(projectId);
    }

    EntityRegistry2.upsertEntity(e2.entityRegistry, {
      id: projectId,
      namespace: 'professionalProject',
      status: 'ACTIVE',
      createdWorldMonth: worldMonth,
      updatedWorldMonth: worldMonth,
      locationId: getDefaultRegionId(state, e2),
      ownerId: actorId,
      displayLabel: proj.titleTh,
    });

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'ProfessionalProjectProgressed',
      causalOriginId: projectId,
      worldMonth,
      affectedEntityIds: allContribs,
      payload: { projectId, progressPercent: proj.progressPercent, status: proj.status },
    });

    return {
      success: true,
      message: `เริ่มโครงการวิชาชีพ "${proj.titleTh}" สำเร็จ`,
      project: proj,
    };
  }

  /**
   * Command handler: AdvanceProfessionalProject
   * Projects ONLY advance through explicit contributor actions & resource/effort investment.
   */
  public static advanceProfessionalProject(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    projectId: string,
    actionBlueprintId?: string,
    extraFunding = 0
  ): {
    success: boolean;
    message: string;
    project?: ProfessionalProjectInstance2;
    portfolioRecord?: PortfolioRecord2;
    craftedItem?: EquipmentItem;
  } {
    const rt = this.ensureCareerSimulationState(state, e2);
    const proj = rt.activeProjectsById[projectId];
    if (!proj) {
      return { success: false, message: 'ไม่พบโครงการวิชาชีพที่ระบุ' };
    }
    if (proj.status !== 'ACTIVE') {
      return { success: false, message: 'โครงการนี้ไม่ได้อยู่ในสถานะกำลังดำเนินการ' };
    }

    const profile = rt.profilesByActorId[actorId];
    const isPlayer = actorId === getPlayerActorId(state);
    const blueprint = actionBlueprintId
      ? CareerContentRegistry2.getActionBlueprintById(actionBlueprintId)
      : undefined;

    const moneyCost = Math.max(0, extraFunding) + (blueprint?.moneyCost || 0);
    if (isPlayer && moneyCost > 0) {
      if (state.character.stats.money < moneyCost) {
        return {
          success: false,
          message: `งบประมาณไม่เพียงพอสำหรับดำเนินการขั้นตอนโครงการ (${moneyCost.toLocaleString()})`,
        };
      }
      state.character.stats.money -= moneyCost;
    }

    const famMastery = profile?.masteryByFamily[proj.familyId] || 30;
    const specCount = (profile?.unlockedSpecializationIds || []).filter((sid) => {
      const s = CareerContentRegistry2.getSpecializationById(sid);
      return s && s.familyId === proj.familyId;
    }).length;

    // Contributor progress calculation
    if (!proj.contributorIds.includes(actorId)) {
      proj.contributorIds.push(actorId);
    }

    const baseProgressGain = Math.max(
      20,
      Math.round(100 / Math.max(2, proj.expectedDurationMonths)) + (blueprint ? 12 : 6)
    );
    const collabBonus = Math.min(15, (proj.contributorIds.length - 1) * 5);
    const progressDelta = clamp(baseProgressGain + collabBonus, 15, 55);

    proj.progressPercent = clamp(proj.progressPercent + progressDelta, 0, 100);
    proj.monthsInvested += 1;
    proj.budgetSpent += moneyCost;
    proj.contributionScoreByActorId[actorId] =
      (proj.contributionScoreByActorId[actorId] || 0) + progressDelta;

    // Quality scales with mastery, specializations, and extra funding
    const qualityBoost =
      famMastery * 0.15 + specCount * 4 + (extraFunding > 0 ? Math.min(10, extraFunding / 100) : 0);
    proj.qualityScore = clamp(Math.round(proj.qualityScore + qualityBoost * 0.35), 35, 100);

    const worldMonth = state.tick || 0;
    if (profile) {
      profile.masteryByFamily[proj.familyId] = clamp(famMastery + 2.5, 0, 100);
      profile.experienceMonthsByFamily[proj.familyId] =
        (profile.experienceMonthsByFamily[proj.familyId] || 0) + 1;
      const curStage = profile.loopStageIndexByLoop[proj.loopType] || 0;
      profile.loopStageIndexByLoop[proj.loopType] = (curStage + 1) % 5;
    }

    let portfolioRecord: PortfolioRecord2 | undefined;
    let craftedItem: EquipmentItem | undefined;

    if (proj.progressPercent >= 100) {
      const completion = this.completeProfessionalProject(state, e2, proj, worldMonth);
      portfolioRecord = completion.portfolioRecord;
      craftedItem = completion.craftedItem;
    } else {
      DomainEventBus.publish(e2.eventBus, {
        eventType: 'ProfessionalProjectProgressed',
        causalOriginId: proj.projectId,
        worldMonth,
        affectedEntityIds: proj.contributorIds,
        payload: {
          projectId: proj.projectId,
          progressPercent: proj.progressPercent,
          qualityScore: proj.qualityScore,
        },
      });
    }

    return {
      success: true,
      message:
        (proj.status as string) === 'COMPLETED'
          ? `โครงการ "${proj.titleTh}" เสร็จสมบูรณ์! (คุณภาพ ${proj.qualityScore}/100) บันทึกลงพอร์ตโฟลิโอแล้ว`
          : `คืบหน้าโครงการ "${proj.titleTh}" เป็น ${proj.progressPercent}% (คุณภาพประเมิน ${proj.qualityScore}/100)`,
      project: proj,
      portfolioRecord,
      craftedItem,
    };
  }

  /**
   * Finalizes a completed ProfessionalProjectInstance2:
   * - Evaluates Research Hypothesis outcomes & unlocks tech/knowledge
   * - Forges real EquipmentItem for Crafting/Smithing/Alchemy/Armament loops
   * - Transfers real knowledge/skill to student NPCs for Education loops
   * - Creates a single non-duplicate PortfolioRecord2 with accurate SOLO vs TEAM attribution
   */
  private static completeProfessionalProject(
    state: GameState,
    e2: Engine2RuntimeState,
    proj: ProfessionalProjectInstance2,
    worldMonth: number
  ): {
    portfolioRecord: PortfolioRecord2;
    craftedItem?: EquipmentItem;
  } {
    const rt = e2.careerSimulation!;
    proj.status = 'COMPLETED';
    proj.completedWorldMonth = worldMonth;

    const tpl = CareerContentRegistry2.getProjectTemplateById(proj.templateId);
    const artifactType = tpl?.portfolioArtifactType || 'OPERATIONAL_RECORD';

    // 1. Research Loop outcome
    if (proj.loopType === 'RESEARCH_LOOP' || artifactType === 'RESEARCH_PUBLICATION') {
      const outcomes: ResearchHypothesisOutcome2[] = [
        'SUPPORTED',
        'SPARKED_NEW_QUESTION',
        'NEEDS_FURTHER_EXPERIMENT',
        'UNSUPPORTED',
        'INCONCLUSIVE',
      ];
      proj.hypothesisOutcome =
        proj.qualityScore >= 70
          ? 'SUPPORTED'
          : proj.qualityScore >= 55
          ? 'SPARKED_NEW_QUESTION'
          : outcomes[worldMonth % outcomes.length];

      // Advance or unlock technology in Engine 2.0 multiScaleWorld
      const techs = Object.values(e2.multiScaleWorld.technologiesById);
      if (techs.length > 0) {
        const targetTech = techs.find((t) => t.status !== 'ADOPTED') || techs[0];
        targetTech.progress = Math.min(100, targetTech.progress + 35);
        if (targetTech.progress >= 100) {
          targetTech.status = 'UNLOCKED';
        }
        if (!targetTech.contributorIds.includes(proj.leadActorId)) {
          targetTech.contributorIds.push(proj.leadActorId);
        }
      }
      if (!state.character.knowledge) state.character.knowledge = [];
      const knowKey = `research_${proj.templateId}`;
      if (!state.character.knowledge.includes(knowKey)) {
        state.character.knowledge.push(knowKey);
      }
    }

    // 2. Crafting / Alchemy / Runesmithing / Hunter Armament Loop -> create real EquipmentItem
    let craftedItem: EquipmentItem | undefined;
    if (
      proj.loopType === 'CRAFTING_LOOP' ||
      artifactType === 'CRAFTED_MASTERWORK' ||
      proj.familyId.includes('SMITHING') ||
      proj.familyId.includes('ALCHEMY') ||
      proj.familyId.includes('CRAFTING')
    ) {
      proj.craftedProductQualityScore = proj.qualityScore;
      const itemId = `item_craft_${proj.projectId}`;
      proj.craftedItemId = itemId;
      const rarity: EquipmentItem['rarity'] =
        proj.qualityScore >= 85
          ? 'Legendary'
          : proj.qualityScore >= 70
          ? 'Epic'
          : proj.qualityScore >= 55
          ? 'Rare'
          : proj.qualityScore >= 40
          ? 'Uncommon'
          : 'Common';
      const itemRank: EquipmentItem['rank'] =
        proj.qualityScore >= 85
          ? 'S'
          : proj.qualityScore >= 72
          ? 'A'
          : proj.qualityScore >= 58
          ? 'B'
          : proj.qualityScore >= 44
          ? 'C'
          : 'D';
      const powerBonus = Math.max(8, Math.round(proj.qualityScore * 1.4));
      const newCraftedItem: EquipmentItem = {
        id: itemId,
        name: `${proj.titleTh} (ความประณีต ${proj.qualityScore})`,
        slot: proj.familyId.includes('ALCHEMY') ? 'accessory' : 'weapon',
        rarity,
        rank: itemRank,
        powerBonus,
        value: Math.max(150, proj.qualityScore * 12),
        equipped: false,
        description: `ผลงานสร้างจริงจากโครงการวิชาชีพ "${proj.titleTh}" โดยมีความแรงและคุณสมบัติด้านการใช้งานแปรผันตามระดับความประณีต (${proj.qualityScore}/100)`,
      };
      craftedItem = newCraftedItem;
      if (proj.leadActorId === getPlayerActorId(state)) {
        if (!Array.isArray(state.character.equipment)) state.character.equipment = [];
        if (!state.character.inventory) state.character.inventory = [];
        if (!state.character.inventory.includes(itemId)) {
          state.character.inventory.push(itemId);
        }
        // Equip if stronger than current equipped item in the same slot
        const currentEquipped = state.character.equipment.find(
          (eq) => eq.equipped && eq.slot === newCraftedItem.slot
        );
        if (!currentEquipped || currentEquipped.powerBonus < newCraftedItem.powerBonus) {
          if (currentEquipped) currentEquipped.equipped = false;
          newCraftedItem.equipped = true;
        }
        if (!state.character.equipment.some((eq) => eq.id === itemId)) {
          state.character.equipment.push(newCraftedItem);
        }
      }
    }

    // 3. Education / Training Loop -> transfer real skill/knowledge to student NPCs
    if (
      proj.loopType === 'EDUCATION_LOOP' ||
      artifactType === 'EDUCATIONAL_CURRICULUM' ||
      proj.familyId.includes('EDUCATION')
    ) {
      const npcs = state.npcs || [];
      const students = npcs.filter((n) => !n.isDead && (n.age || 18) <= 28).slice(0, 3);
      for (const stu of students) {
        stu.combatPower = (stu.combatPower || 10) + Math.round(proj.qualityScore * 0.15);
        if (!stu.knowledge) stu.knowledge = [];
        const kTag = `taught_${proj.templateId}`;
        if (!stu.knowledge.includes(kTag)) stu.knowledge.push(kTag);

        const stuProf = rt.profilesByActorId[stu.id];
        if (stuProf) {
          stuProf.masteryByFamily[proj.familyId] = clamp(
            (stuProf.masteryByFamily[proj.familyId] || 10) + 8,
            0,
            100
          );
        }
      }
    }

    // 4. Create verified PortfolioRecord2 (guaranteeing no duplicate for the same projectId)
    const existingPort = Object.values(rt.portfolioRecordsById).find(
      (p) => p.projectId === proj.projectId
    );
    if (existingPort) {
      return { portfolioRecord: existingPort, craftedItem };
    }

    const portfolioId = EntityRegistry2.allocateStableId(
      e2.entityRegistry,
      'portfolioRecord',
      worldMonth
    );
    const isTeam = proj.contributorIds.length > 1;
    const leadScope: PortfolioContributionScope2 = isTeam ? 'LEAD_CREATOR' : 'SOLO_CREATOR';
    const impactScore = clamp(
      Math.round((proj.qualityScore * 0.65) + (tpl?.baseImpactScore || 50) * 0.35),
      25,
      100
    );
    const famMeta = CareerContentRegistry2.getFamilyMetadata(proj.familyId);
    const repDomain = famMeta?.reputationDomainKey || 'professional_general';

    const portRec: PortfolioRecord2 = {
      portfolioId,
      projectId: proj.projectId,
      titleTh: proj.titleTh,
      artifactType,
      familyId: proj.familyId,
      worldScope: state.character?.worldType || state.worldType || 'isekai',
      creatorIds: [...proj.contributorIds],
      leadOwnerId: proj.leadActorId,
      contributionScope: leadScope,
      contributionShareByActorId: { ...proj.contributionScoreByActorId },
      qualityScore: proj.qualityScore,
      impactScore,
      reputationDomainUnlocked: repDomain,
      reputationDeltaGranted: Math.max(6, Math.round(impactScore * 0.18)),
      verifiableEntityRefId: proj.craftedItemId || proj.organizationId || proj.projectId,
      createdWorldMonth: worldMonth,
      summaryTh: isTeam
        ? `ผลงานร่วมของทีม (${proj.contributorIds.length} คน) นำโดย ${proj.leadActorId} คุณภาพ ${proj.qualityScore}/100`
        : `ผลงานเดี่ยวโดย ${proj.leadActorId} คุณภาพ ${proj.qualityScore}/100`,
    };

    rt.portfolioRecordsById[portfolioId] = portRec;
    EntityRegistry2.upsertEntity(e2.entityRegistry, {
      id: portfolioId,
      namespace: 'portfolioRecord',
      status: 'ACTIVE',
      createdWorldMonth: worldMonth,
      updatedWorldMonth: worldMonth,
      locationId: getDefaultRegionId(state, e2),
      ownerId: proj.leadActorId,
      displayLabel: portRec.titleTh,
    });

    // Attach portfolio record to every contributor's profile with proportional score
    for (const cid of proj.contributorIds) {
      const cProf = rt.profilesByActorId[cid];
      if (!cProf) continue;
      cProf.activeProjectIds = cProf.activeProjectIds.filter((id) => id !== proj.projectId);
      if (!cProf.completedPortfolioIds.includes(portfolioId)) {
        cProf.completedPortfolioIds.push(portfolioId);
        const shareFactor = cid === proj.leadActorId ? 1.0 : 0.65;
        cProf.portfolioScoreTotal += Math.round(impactScore * shareFactor);
      }
      this.addCareerScopedReputation(
        state,
        e2,
        cid,
        proj.familyId,
        Math.round(portRec.reputationDeltaGranted * (cid === proj.leadActorId ? 1 : 0.6)),
        worldMonth
      );
    }

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'ProfessionalProjectCompleted',
      causalOriginId: proj.projectId,
      worldMonth,
      affectedEntityIds: proj.contributorIds,
      payload: {
        projectId: proj.projectId,
        portfolioId,
        qualityScore: proj.qualityScore,
        impactScore,
      },
    });

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'PortfolioRecordCreated',
      causalOriginId: portfolioId,
      worldMonth,
      affectedEntityIds: proj.contributorIds,
      payload: {
        portfolioId,
        contributionScope: leadScope,
        artifactType,
      },
    });

    CausalHistoryEngine.recordCausalEvent(e2, {
      worldMonth,
      actorIds: proj.contributorIds,
      locationId: getDefaultRegionId(state, e2),
      actionType: 'PortfolioRecordCreated',
      causeIds: [proj.projectId],
      summaryTh: `สร้างผลงานวิชาชีพ "${proj.titleTh}" สำเร็จและบันทึกในพอร์ตโฟลิโอ (${leadScope}, คะแนนผลกระทบ ${impactScore})`,
      stateDiffSummary: [`portfolio=${portfolioId}`, `quality=${proj.qualityScore}`],
    });

    return { portfolioRecord: portRec, craftedItem };
  }

  /**
   * Updates domain-specific professional reputation without inflating unrelated domains.
   */
  public static addCareerScopedReputation(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    familyId: OccupationFamilyId2,
    delta: number,
    worldMonth: number
  ): void {
    const rt = e2.careerSimulation;
    if (!rt) return;
    const profile = rt.profilesByActorId[actorId];
    const famMeta = CareerContentRegistry2.getFamilyMetadata(familyId);
    const domainKey = famMeta?.reputationDomainKey || 'professional_general';

    if (profile) {
      const cur = profile.scopedReputationByDomain[domainKey] || 10;
      const nextVal = clamp(cur + delta, 0, 100);
      profile.scopedReputationByDomain[domainKey] = nextVal;
      profile.scopedReputationByDomain[familyId.toLowerCase()] = nextVal;
    }

    // Also record in Phase 11.3 LivingSociety scopedReputationsByKey under PROFESSION_DOMAIN
    if (e2.livingSociety) {
      const repKey = `${actorId}::PROFESSION_DOMAIN::${domainKey}`;
      const existing = e2.livingSociety.scopedReputationsByKey[repKey];
      if (existing) {
        existing.dimensions.professionalCompetence = clamp(
          existing.dimensions.professionalCompetence + delta,
          0,
          100
        );
        existing.dimensions.publicRecognition = clamp(
          existing.dimensions.publicRecognition + Math.round(delta * 0.6),
          0,
          100
        );
        existing.lastUpdatedMonth = worldMonth;
      } else {
        e2.livingSociety.scopedReputationsByKey[repKey] = {
          reputationKey: repKey,
          subjectId: actorId,
          scope: 'PROFESSION_DOMAIN',
          scopeEntityId: domainKey,
          scopeLabelTh: famMeta?.nameTh || domainKey,
          dimensions: {
            reliability: clamp(20 + Math.round(delta * 0.5), 0, 100),
            professionalCompetence: clamp(25 + delta, 0, 100),
            communityContribution: 20,
            leadership: 15,
            trustworthiness: 25,
            publicRecognition: clamp(15 + Math.round(delta * 0.6), 0, 100),
          },
          knownAchievementsTh: [famMeta?.nameTh || familyId],
          knownIncidentsTh: [],
          sourceRecordIds: profile ? [...profile.completedPortfolioIds] : [],
          lastUpdatedMonth: worldMonth,
        };
      }
    }
  }

  /**
   * Evaluates and executes promotion to the next position tier ONLY when all real requirements are met:
   * - Mastery >= requiredMastery
   * - Experience >= requiredExperienceMonths
   * - Qualifications met
   * - Portfolio count >= requiredPortfolioCount
   * - Mastery alone NEVER auto-promotes without qualification & portfolio.
   */
  public static evaluateAndApplyPromotion(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string
  ): {
    promoted: boolean;
    message: string;
    newPositionId?: string;
    newPositionTitleTh?: string;
  } {
    const rt = this.ensureCareerSimulationState(state, e2);
    const profile = rt.profilesByActorId[actorId];
    if (!profile || !profile.primaryCareerId || !profile.activePrimaryContractId) {
      return { promoted: false, message: 'ไม่มีสัญญาจ้างงานหลักที่เปิดให้พิจารณาเลื่อนตำแหน่ง' };
    }

    const contract = rt.contractsById[profile.activePrimaryContractId];
    if (!contract || contract.status !== 'ACTIVE') {
      return { promoted: false, message: 'สัญญาจ้างงานหลักไม่ได้อยู่ในสถานะปกติ' };
    }

    const positions = CareerContentRegistry2.getPositionsForCareer(profile.primaryCareerId);
    const currentIdx = positions.findIndex((p) => p.positionId === profile.currentPositionId);
    const nextPos = positions[currentIdx >= 0 ? currentIdx + 1 : 2];
    if (!nextPos) {
      return { promoted: false, message: 'ดำรงตำแหน่งระดับสูงสุดของสายอาชีพนี้แล้ว' };
    }

    const famMastery = profile.masteryByFamily[profile.primaryFamilyId!] || 0;
    const famExp = profile.experienceMonthsByFamily[profile.primaryFamilyId!] || 0;
    const portfolioCount = profile.completedPortfolioIds.length;

    if (famMastery < nextPos.requiredMastery) {
      return {
        promoted: false,
        message: `ต้องการความชำนาญ ${nextPos.requiredMastery} สำหรับตำแหน่ง "${nextPos.titleTh}"`,
      };
    }
    if (famExp < nextPos.requiredExperienceMonths) {
      return {
        promoted: false,
        message: `ต้องการอายุงานในสายอาชีพ ${nextPos.requiredExperienceMonths} เดือน`,
      };
    }
    if (portfolioCount < nextPos.requiredPortfolioCount) {
      return {
        promoted: false,
        message: `ต้องการผลงานในพอร์ตโฟลิโออย่างน้อย ${nextPos.requiredPortfolioCount} ชิ้น (ปัจจุบันมี ${portfolioCount} ชิ้น)`,
      };
    }

    // Check required qualifications
    const activeQualIds = new Set(
      profile.qualificationRecordIds
        .map((id) => rt.qualificationRecordsById[id])
        .filter((r) => r && r.status === 'ACTIVE')
        .map((r) => r!.qualificationId)
    );
    if (actorId === getPlayerActorId(state) && state.character.hunterRank) {
      activeQualIds.add('qual_hun_01_hunter_license_e');
    }
    const activeQualTitles = new Set(
      Array.from(activeQualIds)
        .map((qId) => CareerContentRegistry2.getQualificationById(qId)?.titleTh)
        .filter(Boolean)
    );
    for (const reqQ of nextPos.requiredQualificationIds) {
      const qDef = CareerContentRegistry2.getQualificationById(reqQ);
      const hasQual = activeQualIds.has(reqQ) || (qDef?.titleTh && activeQualTitles.has(qDef.titleTh));
      if (!hasQual) {
        return {
          promoted: false,
          message: `ต้องการคุณวุฒิ "${qDef?.titleTh || reqQ}" ก่อนเลื่อนสู่ตำแหน่ง ${nextPos.titleTh}`,
        };
      }
    }

    const careerDef = CareerContentRegistry2.getCareerDefinitionById(profile.primaryCareerId)!;
    const newSalary = Math.round(careerDef.baseMonthlySalary * nextPos.baseSalaryMultiplier);

    profile.currentPositionId = nextPos.positionId;
    profile.currentPositionTitleTh = nextPos.titleTh;
    profile.authorityLevel = nextPos.authorityLevel;
    profile.authorityScope = nextPos.authorityScope;
    if (state.worldType === 'hunter') {
      profile.guildPositionRankTitle = nextPos.titleTh;
    }

    contract.positionId = nextPos.positionId;
    contract.positionTitleTh = nextPos.titleTh;
    contract.baseMonthlySalary = newSalary;
    contract.authorityLevel = nextPos.authorityLevel;
    contract.authorityScope = nextPos.authorityScope;

    if (actorId === getPlayerActorId(state)) {
      state.character.careerTitle = nextPos.titleTh;
      state.character.careerSalary = newSalary;
    }

    const worldMonth = state.tick || 0;
    CausalHistoryEngine.recordCausalEvent(e2, {
      worldMonth,
      actorIds: [actorId],
      locationId: contract.regionId,
      actionType: 'CareerPromotion',
      causeIds: [...profile.completedPortfolioIds],
      summaryTh: `ได้รับการเลื่อนตำแหน่งเป็น "${nextPos.titleTh}" ที่ ${contract.employerNameTh} (ขอบเขตอำนาจ: ${nextPos.authorityScope}, เงินเดือนใหม่ ${newSalary.toLocaleString()})`,
      stateDiffSummary: [`position=${nextPos.positionId}`, `salary=${newSalary}`],
    });

    return {
      promoted: true,
      message: `เลื่อนตำแหน่งสู่ "${nextPos.titleTh}" สำเร็จ! เงินเดือนปรับเป็น ${newSalary.toLocaleString()}`,
      newPositionId: nextPos.positionId,
      newPositionTitleTh: nextPos.titleTh,
    };
  }

  /**
   * Command handler: ProposeCrossProfessionInnovation
   */
  public static proposeCrossProfessionInnovation(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    innovationPathId: string
  ): {
    success: boolean;
    message: string;
    innovationRecord?: CrossProfessionInnovationRecord2;
    portfolioRecord?: PortfolioRecord2;
  } {
    const rt = this.ensureCareerSimulationState(state, e2);
    const path = CareerContentRegistry2.getInnovationPathById(innovationPathId);
    if (!path) {
      return { success: false, message: 'ไม่พบเส้นทางนวัตกรรมข้ามสายอาชีพที่ระบุ' };
    }

    const profile = rt.profilesByActorId[actorId];
    if (!profile) {
      return { success: false, message: 'ไม่พบข้อมูลโปรไฟล์วิชาชีพ' };
    }

    const primaryMastery = profile.masteryByFamily[path.primaryFamilyId] || 0;
    const secondaryMastery = profile.masteryByFamily[path.secondaryFamilyId] || 0;

    if (
      primaryMastery < path.requiredPrimaryMastery ||
      secondaryMastery < path.requiredSecondaryMastery
    ) {
      const f1 = CareerContentRegistry2.getFamilyMetadata(path.primaryFamilyId)?.nameTh || path.primaryFamilyId;
      const f2 = CareerContentRegistry2.getFamilyMetadata(path.secondaryFamilyId)?.nameTh || path.secondaryFamilyId;
      return {
        success: false,
        message: `ต้องมีความชำนาญทั้ง 2 สายอาชีพถึงเกณฑ์: ${f1} (${Math.round(primaryMastery)}/${path.requiredPrimaryMastery}) และ ${f2} (${Math.round(secondaryMastery)}/${path.requiredSecondaryMastery})`,
      };
    }

    const isPlayer = actorId === getPlayerActorId(state);
    const matCost = path.materialCost ?? path.materialCostMoney ?? 0;
    if (isPlayer) {
      if (state.character.stats.money < matCost) {
        return {
          success: false,
          message: `งบประมาณวิจัยและสร้างต้นแบบนวัตกรรมไม่เพียงพอ (${matCost.toLocaleString()})`,
        };
      }
      state.character.stats.money -= matCost;
    }

    const worldMonth = state.tick || 0;
    const innovationId = EntityRegistry2.allocateStableId(
      e2.entityRegistry,
      'innovationRecord',
      worldMonth
    );
    const portfolioId = EntityRegistry2.allocateStableId(
      e2.entityRegistry,
      'portfolioRecord',
      worldMonth
    );

    const qualityScore = clamp(
      Math.round((primaryMastery + secondaryMastery) * 0.55 + 22),
      60,
      100
    );

    const portRec: PortfolioRecord2 = {
      portfolioId,
      projectId: innovationId,
      titleTh: `นวัตกรรมข้ามสายอาชีพ: ${path.titleTh}`,
      artifactType: 'CROSS_PROFESSION_INNOVATION',
      familyId: path.primaryFamilyId,
      worldScope: path.worldScope,
      creatorIds: [actorId],
      leadOwnerId: actorId,
      contributionScope: 'SOLO_CREATOR',
      contributionShareByActorId: { [actorId]: 100 },
      qualityScore,
      impactScore: clamp(qualityScore + 8, 65, 100),
      reputationDomainUnlocked:
        CareerContentRegistry2.getFamilyMetadata(path.primaryFamilyId)?.reputationDomainKey ||
        'innovation',
      reputationDeltaGranted: 16,
      verifiableEntityRefId: innovationId,
      createdWorldMonth: worldMonth,
      summaryTh: `ผสานความเชี่ยวชาญ 2 สายอาชีพสร้าง "${path.titleTh}" สำเร็จ`,
    };

    rt.portfolioRecordsById[portfolioId] = portRec;
    if (!profile.completedPortfolioIds.includes(portfolioId)) {
      profile.completedPortfolioIds.push(portfolioId);
      profile.portfolioScoreTotal += portRec.impactScore;
    }

    const resolvedPathId = path.pathId || path.innovationPathId;
    const resolvedUnlockId =
      path.unlocksBlueprintOrKnowledgeId || `unlock_${resolvedPathId}`;

    const innoRec: CrossProfessionInnovationRecord2 = {
      innovationId,
      pathId: resolvedPathId,
      creatorId: actorId,
      titleTh: path.titleTh,
      primaryFamilyId: path.primaryFamilyId,
      secondaryFamilyId: path.secondaryFamilyId,
      createdWorldMonth: worldMonth,
      portfolioRecordId: portfolioId,
      unlockedBlueprintOrTechId: resolvedUnlockId,
    };

    rt.innovationRecordsById[innovationId] = innoRec;

    if (isPlayer) {
      if (!state.character.knowledge) state.character.knowledge = [];
      if (!state.character.knowledge.includes(resolvedUnlockId)) {
        state.character.knowledge.push(resolvedUnlockId);
      }
    }

    this.addCareerScopedReputation(state, e2, actorId, path.primaryFamilyId, 12, worldMonth);
    this.addCareerScopedReputation(state, e2, actorId, path.secondaryFamilyId, 12, worldMonth);

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'CrossProfessionInnovationCreated',
      causalOriginId: innovationId,
      worldMonth,
      affectedEntityIds: [actorId, innovationId, portfolioId],
      payload: {
        innovationId,
        pathId: path.pathId,
        titleTh: path.titleTh,
      },
    });

    CausalHistoryEngine.recordCausalEvent(e2, {
      worldMonth,
      actorIds: [actorId],
      locationId: getDefaultRegionId(state, e2),
      actionType: 'CrossProfessionInnovationCreated',
      causeIds: [path.primaryFamilyId, path.secondaryFamilyId],
      summaryTh: `คิดค้นนวัตกรรมข้ามสายวิชาชีพ "${path.titleTh}" สำเร็จ และปลดล็อกองค์ความรู้ ${path.unlocksBlueprintOrKnowledgeId}`,
      stateDiffSummary: [`innovation=${innovationId}`, `portfolio=${portfolioId}`],
    });

    return {
      success: true,
      message: `สร้างนวัตกรรมข้ามสายอาชีพ "${path.titleTh}" สำเร็จ!`,
      innovationRecord: innoRec,
      portfolioRecord: portRec,
    };
  }

  /**
   * Command handler: TransferProfessionalKnowledge
   * Can either author a manual/curriculum or study an existing transfer record.
   * NEVER grants 100% free mastery immediately — requires real study months and caps transferable mastery <= 65.
   */
  public static transferProfessionalKnowledge(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    payload: {
      mode: 'CREATE_MANUAL' | 'MENTOR_STUDENT' | 'STUDY_MANUAL';
      familyId?: OccupationFamilyId2;
      recipientId?: string;
      transferId?: string;
      titleTh?: string;
    }
  ): {
    success: boolean;
    message: string;
    transferRecord?: ProfessionalKnowledgeTransferRecord2;
  } {
    const rt = this.ensureCareerSimulationState(state, e2);
    const worldMonth = state.tick || 0;
    const profile = rt.profilesByActorId[actorId];
    if (!profile) {
      return { success: false, message: 'ไม่พบโปรไฟล์วิชาชีพ' };
    }

    if (payload.mode === 'STUDY_MANUAL' && payload.transferId) {
      const tr = rt.knowledgeTransfersById[payload.transferId];
      if (!tr) {
        return { success: false, message: 'ไม่พบตำราหรือบันทึกการถ่ายทอดความรู้ที่ระบุ' };
      }

      tr.recipientId = actorId;
      tr.monthsStudied += 1;
      const gainPerMonth = Math.max(
        4,
        Math.round(tr.maxTransferableMastery / Math.max(1, tr.studyMonthsRequired))
      );
      const prevTransferred = tr.masteryTransferred;
      tr.masteryTransferred = Math.min(
        tr.maxTransferableMastery,
        tr.masteryTransferred + gainPerMonth
      );
      const actualGain = Math.max(0, tr.masteryTransferred - prevTransferred);

      const currentMastery = profile.masteryByFamily[tr.familyId] || 0;
      // Never exceed maxTransferableMastery via passive manual study alone if already higher, or add bounded progress
      profile.masteryByFamily[tr.familyId] = clamp(
        Math.max(currentMastery, Math.min(tr.maxTransferableMastery, currentMastery + actualGain)),
        0,
        100
      );

      if (tr.monthsStudied >= tr.studyMonthsRequired) {
        tr.status = 'COMPLETED';
      }

      CausalHistoryEngine.recordCausalEvent(e2, {
        worldMonth,
        actorIds: [actorId, tr.mentorOrAuthorId],
        locationId: getDefaultRegionId(state, e2),
        actionType: 'KnowledgeTransferred',
        causeIds: [tr.transferId],
        summaryTh: `ศึกษาตำราวิชาชีพ "${tr.titleTh}" เดือนที่ ${tr.monthsStudied}/${tr.studyMonthsRequired} (ได้รับความชำนาญสะสม ${tr.masteryTransferred}/${tr.maxTransferableMastery})`,
        stateDiffSummary: [`transferId=${tr.transferId}`, `monthsStudied=${tr.monthsStudied}`],
      });

      return {
        success: true,
        message: `ศึกษา "${tr.titleTh}" คืบหน้า (${tr.monthsStudied}/${tr.studyMonthsRequired} เดือน) ความชำนาญที่ถ่ายทอด ${tr.masteryTransferred}/${tr.maxTransferableMastery}`,
        transferRecord: tr,
      };
    }

    // Mode: CREATE_MANUAL or MENTOR_STUDENT
    const famId = payload.familyId || profile.primaryFamilyId;
    if (!famId) {
      return { success: false, message: 'กรุณาระบุสายวิชาชีพที่ต้องการถ่ายทอดความรู้' };
    }

    const authorMastery = profile.masteryByFamily[famId] || 0;
    if (authorMastery < 35) {
      return {
        success: false,
        message: `ต้องมีความชำนาญในสายวิชาชีพอย่างน้อย 35 จึงจะเรียบเรียงคู่มือหรือถ่ายทอดวิชาได้ (ปัจจุบัน ${Math.round(authorMastery)})`,
      };
    }

    const transferId = nextCareerId(rt, 'knowtr', worldMonth);
    const famMeta = CareerContentRegistry2.getFamilyMetadata(famId);
    // Max transferable mastery is strictly capped at 60% of author's mastery (and never > 65), never 100% free copy!
    const maxTransferable = clamp(Math.round(authorMastery * 0.6), 18, 65);
    const studyMonthsReq = 4;

    const tr: ProfessionalKnowledgeTransferRecord2 = {
      transferId,
      sourceType: payload.mode === 'MENTOR_STUDENT' ? 'DIRECT_MENTORSHIP' : 'WRITTEN_MANUAL',
      mentorOrAuthorId: actorId,
      recipientId: payload.recipientId,
      familyId: famId,
      titleTh:
        payload.titleTh ||
        `คู่มือปฏิบัติการและเคล็ดวิชา: ${famMeta?.nameTh || famId}`,
      authorMasteryAtCreation: authorMastery,
      maxTransferableMastery: maxTransferable,
      studyMonthsRequired: studyMonthsReq,
      monthsStudied: payload.mode === 'MENTOR_STUDENT' ? 1 : 0,
      masteryTransferred: payload.mode === 'MENTOR_STUDENT' ? Math.round(maxTransferable / studyMonthsReq) : 0,
      createdWorldMonth: worldMonth,
      status: 'IN_PROGRESS',
    };

    rt.knowledgeTransfersById[transferId] = tr;

    // If mentoring a specific recipient NPC, apply 1 month of real progress to that recipient
    if (payload.mode === 'MENTOR_STUDENT' && payload.recipientId) {
      const recProf = rt.profilesByActorId[payload.recipientId];
      if (recProf) {
        recProf.masteryByFamily[famId] = clamp(
          (recProf.masteryByFamily[famId] || 10) + tr.masteryTransferred,
          0,
          100
        );
      }
      this.upsertWorkplaceRelationship(
        rt,
        actorId,
        payload.recipientId,
        'STUDENT',
        profile.activePrimaryContractId
          ? rt.contractsById[profile.activePrimaryContractId]?.employerId || 'org_mentor'
          : 'org_mentor',
        worldMonth,
        12
      );
    }

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'KnowledgeTransferred',
      causalOriginId: transferId,
      worldMonth,
      affectedEntityIds: payload.recipientId ? [actorId, payload.recipientId] : [actorId],
      payload: {
        transferId,
        familyId: famId,
        maxTransferableMastery: maxTransferable,
      },
    });

    return {
      success: true,
      message: `สร้างบันทึกถ่ายทอดความรู้ "${tr.titleTh}" สำเร็จ (เพดานการส่งต่อความชำนาญสูงสุด ${maxTransferable} เมื่อศึกษาครบ ${studyMonthsReq} เดือน)`,
      transferRecord: tr,
    };
  }

  /**
   * Command handler: ManageIndependentPractice
   * Ensures business/practice cashBalance, revenue, and expenses are strictly separated from personal money!
   */
  public static manageIndependentPractice(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    payload: {
      action: 'FOUND_PRACTICE' | 'INVEST_CAPITAL' | 'DRAW_OWNER_DIVIDEND' | 'UPGRADE_SERVICE' | 'CLOSE_PRACTICE';
      nameTh?: string;
      familyId?: OccupationFamilyId2;
      amount?: number;
    }
  ): {
    success: boolean;
    message: string;
    practice?: ProfessionalPracticeRecord2;
  } {
    const rt = this.ensureCareerSimulationState(state, e2);
    const worldMonth = state.tick || 0;
    const isPlayer = actorId === getPlayerActorId(state);
    let profile = rt.profilesByActorId[actorId];
    if (!profile) {
      profile = createInitialProfileForActor(
        actorId,
        isPlayer ? state.character.ageMonths : 240,
        undefined,
        worldMonth
      );
      rt.profilesByActorId[actorId] = profile;
    }

    if (payload.action === 'FOUND_PRACTICE') {
      if (isPlayer && state.character.ageMonths < 180) {
        return { success: false, message: 'ต้องมีอายุอย่างน้อย 15 ปีจึงจะเปิดกิจการวิชาชีพอิสระได้' };
      }
      if (profile.activePracticeId && rt.practicesById[profile.activePracticeId]?.status === 'ACTIVE') {
        return { success: false, message: 'คุณมีกิจการวิชาชีพอิสระที่เปิดดำเนินการอยู่แล้ว' };
      }

      const initialCapital = Math.max(300, payload.amount || 600);
      if (isPlayer) {
        if (state.character.stats.money < initialCapital) {
          return {
            success: false,
            message: `เงินส่วนตัวไม่เพียงพอสำหรับแยกเป็นทุนจดทะเบียนกิจการ (${initialCapital.toLocaleString()})`,
          };
        }
        state.character.stats.money -= initialCapital;
      }

      const activeWorldType: WorldType = state.character?.worldType || state.worldType || 'isekai';
      const famId =
        payload.familyId ||
        profile.primaryFamilyId ||
        CareerContentRegistry2.getCareersForWorld(activeWorldType)[0].familyId;
      const famMeta = CareerContentRegistry2.getFamilyMetadata(famId);
      const practiceId = nextCareerId(rt, 'prac', worldMonth);
      const regionId = getDefaultRegionId(state, e2);

      // Also register a corresponding business in multiScaleWorld so world economy recognizes it
      const bizId = EntityRegistry2.allocateStableId(e2.entityRegistry, 'business', worldMonth);
      const practiceName =
        payload.nameTh || `สำนักงาน/กิจการ${famMeta?.nameTh || 'วิชาชีพอิสระ'}`;

      e2.multiScaleWorld.businessesById[bizId] = {
        businessId: bizId,
        nameTh: practiceName,
        ownerId: actorId,
        managerId: actorId,
        settlementId: regionId,
        employeeIds: [],
        inputResourceId: 'res_iron',
        outputResourceId: 'res_goods',
        inventoryInput: 5,
        inventoryOutput: 5,
        cashBalance: initialCapital,
        monthlyCapacity: 10,
        competitionPressure: 20,
        foundedWorldMonth: worldMonth,
        status: 'ACTIVE',
      };

      const practice: ProfessionalPracticeRecord2 = {
        practiceId,
        linkedBusinessId: bizId,
        ownerId: actorId,
        nameTh: practiceName,
        familyId: famId,
        regionId,
        cashBalance: initialCapital,
        monthlyRevenue: 320,
        monthlyExpenses: 180,
        ownerEquityShare: 1.0,
        clientBaseCount: 12,
        serviceQualityScore: clamp(45 + (profile.masteryByFamily[famId] || 20) * 0.4, 40, 95),
        employeeIds: [],
        reputationScore: 25,
        status: 'ACTIVE',
        foundedWorldMonth: worldMonth,
      };

      rt.practicesById[practiceId] = practice;
      profile.activePracticeId = practiceId;
      profile.employmentStatus = profile.activePrimaryContractId
        ? 'HYBRID_EMPLOYED_AND_PRACTICE'
        : 'SELF_EMPLOYED_PRACTICE';
      this.recomputeTotalAllocation(profile, rt);

      return {
        success: true,
        message: `เปิดกิจการวิชาชีพ "${practiceName}" สำเร็จ (ทุนสำรองในบัญชีกิจการ ${initialCapital.toLocaleString()} แยกจากเงินส่วนตัว)`,
        practice,
      };
    }

    const practice = profile.activePracticeId
      ? rt.practicesById[profile.activePracticeId]
      : undefined;
    if (!practice || practice.status !== 'ACTIVE') {
      return { success: false, message: 'ไม่พบกิจการวิชาชีพอิสระที่เปิดดำเนินการอยู่' };
    }

    if (payload.action === 'INVEST_CAPITAL') {
      const amount = Math.max(100, payload.amount || 300);
      if (isPlayer) {
        if (state.character.stats.money < amount) {
          return { success: false, message: 'เงินส่วนตัวไม่เพียงพอสำหรับเพิ่มทุนเข้าบัญชีกิจการ' };
        }
        state.character.stats.money -= amount;
      }
      practice.cashBalance += amount;
      if (practice.linkedBusinessId && e2.multiScaleWorld.businessesById[practice.linkedBusinessId]) {
        e2.multiScaleWorld.businessesById[practice.linkedBusinessId].cashBalance = practice.cashBalance;
      }
      return {
        success: true,
        message: `โอนเงินส่วนตัว ${amount.toLocaleString()} เข้าเป็นทุนสำรองของกิจการ "${practice.nameTh}" สำเร็จ`,
        practice,
      };
    }

    if (payload.action === 'DRAW_OWNER_DIVIDEND') {
      const amount = Math.max(50, payload.amount || 200);
      if (practice.cashBalance < amount) {
        return {
          success: false,
          message: `เงินสดในบัญชีกิจการไม่เพียงพอให้เบิกปันผล (${practice.cashBalance.toLocaleString()})`,
        };
      }
      practice.cashBalance -= amount;
      if (practice.linkedBusinessId && e2.multiScaleWorld.businessesById[practice.linkedBusinessId]) {
        e2.multiScaleWorld.businessesById[practice.linkedBusinessId].cashBalance = practice.cashBalance;
      }
      if (isPlayer) {
        state.character.stats.money += amount;
      }
      profile.lastMonthPracticeNetIncome += amount;
      return {
        success: true,
        message: `เบิกเงินปันผลจากบัญชีกิจการ "${practice.nameTh}" จำนวน ${amount.toLocaleString()} เข้ากระเป๋าเงินส่วนตัวสำเร็จ`,
        practice,
      };
    }

    if (payload.action === 'UPGRADE_SERVICE') {
      const cost = Math.max(200, payload.amount || 250);
      if (practice.cashBalance < cost) {
        return {
          success: false,
          message: `เงินทุนในบัญชีกิจการไม่เพียงพอสำหรับยกระดับบริการ (${cost.toLocaleString()})`,
        };
      }
      practice.cashBalance -= cost;
      practice.serviceQualityScore = clamp(practice.serviceQualityScore + 8, 0, 100);
      practice.clientBaseCount += 6;
      practice.monthlyRevenue = Math.round(
        practice.clientBaseCount * (18 + practice.serviceQualityScore * 0.25)
      );
      return {
        success: true,
        message: `ยกระดับคุณภาพบริการของ "${practice.nameTh}" สำเร็จ (ฐานลูกค้าเพิ่มเป็น ${practice.clientBaseCount} ราย)`,
        practice,
      };
    }

    if (payload.action === 'CLOSE_PRACTICE') {
      const remainingCash = Math.max(0, practice.cashBalance);
      practice.cashBalance = 0;
      practice.status = 'CLOSED';
      if (practice.linkedBusinessId && e2.multiScaleWorld.businessesById[practice.linkedBusinessId]) {
        e2.multiScaleWorld.businessesById[practice.linkedBusinessId].status = 'CLOSED';
        e2.multiScaleWorld.businessesById[practice.linkedBusinessId].cashBalance = 0;
      }
      if (isPlayer && remainingCash > 0) {
        state.character.stats.money += remainingCash;
      }
      profile.activePracticeId = undefined;
      profile.employmentStatus = profile.activePrimaryContractId ? 'EMPLOYED' : 'UNEMPLOYED';
      this.recomputeTotalAllocation(profile, rt);
      return {
        success: true,
        message: `ปิดกิจการ "${practice.nameTh}" และชำระบัญชีคืนเงินคงเหลือ ${remainingCash.toLocaleString()} สำเร็จ`,
        practice,
      };
    }

    return { success: false, message: 'ไม่รู้จักคำสั่งจัดการกิจการวิชาชีพ' };
  }

  /**
   * Command handler: AssignSecondaryCareerRole
   * Allows multi-career / side professions while strictly enforcing totalActivityAllocation <= 100.
   */
  public static assignSecondaryCareerRole(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    payload: {
      action: 'ADD_ROLE' | 'REMOVE_ROLE' | 'UPDATE_ALLOCATION';
      careerId: string;
      allocationPercent?: number;
    }
  ): {
    success: boolean;
    message: string;
    totalAllocation?: number;
  } {
    const rt = this.ensureCareerSimulationState(state, e2);
    const profile = rt.profilesByActorId[actorId];
    if (!profile) {
      return { success: false, message: 'ไม่พบโปรไฟล์วิชาชีพ' };
    }

    const careerDef = CareerContentRegistry2.getCareerDefinitionById(payload.careerId);
    if (!careerDef) {
      return { success: false, message: 'ไม่พบนิยามสายอาชีพรองที่ระบุ' };
    }

    if (payload.action === 'REMOVE_ROLE') {
      profile.secondaryCareerRoles = profile.secondaryCareerRoles.filter(
        (r) => r.careerId !== payload.careerId
      );
      const total = this.recomputeTotalAllocation(profile, rt);
      return {
        success: true,
        message: `ยกเลิกบทบาทอาชีพรอง "${careerDef.titleTh}" แล้ว (ภาระเวลาทำงานรวม ${total}%)`,
        totalAllocation: total,
      };
    }

    const desiredAlloc = clamp(payload.allocationPercent || 20, 10, 40);
    const existingIdx = profile.secondaryCareerRoles.findIndex(
      (r) => r.careerId === payload.careerId
    );

    const currentOtherTotal =
      profile.totalActivityAllocation -
      (existingIdx >= 0 ? profile.secondaryCareerRoles[existingIdx].activityAllocationPercent : 0);

    if (currentOtherTotal + desiredAlloc > 100) {
      return {
        success: false,
        message: `ไม่สามารถจัดสรรเวลาเพิ่มได้: สัดส่วนเวลาทำงานรวมจะเกิน 100% (${currentOtherTotal + desiredAlloc}%)`,
        totalAllocation: profile.totalActivityAllocation,
      };
    }

    if (existingIdx >= 0) {
      profile.secondaryCareerRoles[existingIdx].activityAllocationPercent = desiredAlloc;
    } else {
      profile.secondaryCareerRoles.push({
        careerId: careerDef.careerId,
        familyId: careerDef.familyId,
        activityAllocationPercent: desiredAlloc,
        titleTh: `${careerDef.titleTh} (อาชีพรอง/งานเสริม)`,
      });
      if (profile.masteryByFamily[careerDef.familyId] === undefined) {
        profile.masteryByFamily[careerDef.familyId] = 15;
      }
      if (profile.experienceMonthsByFamily[careerDef.familyId] === undefined) {
        profile.experienceMonthsByFamily[careerDef.familyId] = 0;
      }
    }

    const total = this.recomputeTotalAllocation(profile, rt);
    return {
      success: true,
      message: `กำหนดบทบาทอาชีพรอง "${careerDef.titleTh}" (${desiredAlloc}%) สำเร็จ (เวลาทำงานรวม ${total}%)`,
      totalAllocation: total,
    };
  }

  /**
   * Command handler: TransitionCareerPath
   * Preserves all previous skills, qualifications, portfolios, and career history.
   * Transfers a realistic fraction of compatible mastery while starting new domain mastery at reskilling baseline.
   * NEVER resets monthly activity budget for free.
   */
  public static transitionCareerPath(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    targetCareerId: string,
    reasonTh = 'เปลี่ยนสายอาชีพและพัฒนาทักษะใหม่ (Reskilling)'
  ): {
    success: boolean;
    message: string;
    newCareerId?: string;
    transferredMastery?: number;
  } {
    const rt = this.ensureCareerSimulationState(state, e2);
    const targetCareer = CareerContentRegistry2.getCareerDefinitionById(targetCareerId);
    if (!targetCareer) {
      return { success: false, message: 'ไม่พบสายอาชีพเป้าหมายที่ต้องการเปลี่ยนผ่าน' };
    }

    const isPlayer = actorId === getPlayerActorId(state);
    const ageMonths = isPlayer ? state.character.ageMonths : 240;
    if (ageMonths < Math.max(180, targetCareer.minAgeMonths)) {
      return {
        success: false,
        message: 'อายุยังไม่ถึงเกณฑ์ขั้นต่ำของสายอาชีพเป้าหมาย',
      };
    }

    if (targetCareer.requiresPostFirstGate && !isFirstGateOpened(state, e2)) {
      return {
        success: false,
        message: 'สายอาชีพนี้เปิดให้เข้าทำเฉพาะหลังเหตุการณ์ First Gate เท่านั้น',
      };
    }

    if (
      targetCareer.requiresAwakening &&
      isPlayer &&
      !(state.character.isAwakened || state.character.awakening || state.character.hunterRank)
    ) {
      return {
        success: false,
        message: 'สายอาชีพปฏิบัติการแนวหน้านี้ต้องการสถานะผู้ตื่นรู้ (Awakened)',
      };
    }

    const worldMonth = state.tick || 0;
    let profile = rt.profilesByActorId[actorId];
    if (!profile) {
      profile = createInitialProfileForActor(actorId, ageMonths, undefined, worldMonth);
      rt.profilesByActorId[actorId] = profile;
    }

    const oldCareerId = profile.primaryCareerId;
    const oldFamilyId = profile.primaryFamilyId;
    const oldMastery = oldFamilyId ? profile.masteryByFamily[oldFamilyId] || 0 : 0;

    // Terminate existing primary contract cleanly while keeping activity allocation intact
    let preservedAllocation = 70;
    if (profile.activePrimaryContractId) {
      const oldContract = rt.contractsById[profile.activePrimaryContractId];
      if (oldContract && oldContract.status === 'ACTIVE') {
        preservedAllocation = oldContract.activityAllocationPercent;
        oldContract.status = 'RESIGNED';
        oldContract.endWorldMonth = worldMonth;
        oldContract.terminationReasonTh = reasonTh;
      }
    }

    for (const h of profile.careerHistory) {
      if (!h.endWorldMonth) {
        h.endWorldMonth = worldMonth;
        h.reasonForLeavingTh = reasonTh;
      }
    }

    // Compatible mastery transfer: if switching to a new family, transfer 25% of prior mastery as general professional maturity (capped at 25),
    // never copying 100% of old family mastery into the new family!
    const existingNewFamMastery = profile.masteryByFamily[targetCareer.familyId] || 0;
    const compatibleTransfer =
      oldFamilyId === targetCareer.familyId
        ? oldMastery
        : clamp(Math.round(oldMastery * 0.25), 10, 25);
    const newFamMastery = Math.max(existingNewFamMastery, compatibleTransfer);
    profile.masteryByFamily[targetCareer.familyId] = newFamMastery;
    if (profile.experienceMonthsByFamily[targetCareer.familyId] === undefined) {
      profile.experienceMonthsByFamily[targetCareer.familyId] = 0;
    }

    const positions = CareerContentRegistry2.getPositionsForCareer(targetCareer.careerId);
    const entryPos = positions[1] || positions[0];
    const regionId = getDefaultRegionId(state, e2);
    const emp = resolveEmployerForCareer(state, e2, targetCareer, regionId);

    const newContractId = EntityRegistry2.allocateStableId(
      e2.entityRegistry,
      'employmentContract',
      worldMonth
    );
    const newContract: EmploymentContractRecord2 = {
      contractId: newContractId,
      employeeId: actorId,
      employerId: emp.employerId,
      employerNameTh: emp.employerNameTh,
      employerType: emp.employerType,
      careerId: targetCareer.careerId,
      positionId: entryPos.positionId,
      positionTitleTh: entryPos.titleTh,
      regionId,
      roleType: 'PRIMARY_FULL_TIME',
      baseMonthlySalary: Math.round(
        targetCareer.baseMonthlySalary * entryPos.baseSalaryMultiplier
      ),
      performanceBonusRate: 0.15,
      authorityLevel: entryPos.authorityLevel,
      authorityScope: entryPos.authorityScope,
      activityAllocationPercent: preservedAllocation,
      startWorldMonth: worldMonth,
      lastPaidWorldMonth: worldMonth - 1,
      unpaidArrears: 0,
      performanceScore: 60,
      status: 'ACTIVE',
    };

    rt.contractsById[newContractId] = newContract;
    profile.activePrimaryContractId = newContractId;
    profile.primaryCareerId = targetCareer.careerId;
    profile.primaryFamilyId = targetCareer.familyId;
    profile.currentPositionId = entryPos.positionId;
    profile.currentPositionTitleTh = entryPos.titleTh;
    profile.authorityLevel = entryPos.authorityLevel;
    profile.authorityScope = entryPos.authorityScope;
    profile.employmentStatus = profile.activePracticeId
      ? 'HYBRID_EMPLOYED_AND_PRACTICE'
      : 'EMPLOYED';
    if (state.worldType === 'hunter') {
      profile.guildPositionRankTitle = entryPos.titleTh;
    }

    profile.careerHistory.unshift({
      careerId: targetCareer.careerId,
      positionTitleTh: entryPos.titleTh,
      employerNameTh: emp.employerNameTh,
      startWorldMonth: worldMonth,
    });

    this.recomputeTotalAllocation(profile, rt);

    if (isPlayer) {
      state.character.careerId = targetCareer.careerId;
      state.character.careerTitle = entryPos.titleTh;
      state.character.careerSalary = newContract.baseMonthlySalary;
    }

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'CareerTransitioned',
      causalOriginId: newContractId,
      worldMonth,
      affectedEntityIds: [actorId, newContractId],
      payload: {
        oldCareerId,
        newCareerId: targetCareer.careerId,
        newFamilyMastery: newFamMastery,
      },
    });

    CausalHistoryEngine.recordCausalEvent(e2, {
      worldMonth,
      actorIds: [actorId],
      locationId: regionId,
      actionType: 'CareerTransitioned',
      causeIds: oldCareerId ? [oldCareerId] : [],
      summaryTh: `เปลี่ยนสายอาชีพสู่ "${targetCareer.titleTh}" (${entryPos.titleTh}) โดยคงพอร์ตโฟลิโอและคุณวุฒิเดิมไว้ครบถ้วน และเริ่มความชำนาญสายงานใหม่ที่ระดับ ${Math.round(newFamMastery)}`,
      stateDiffSummary: [`newCareer=${targetCareer.careerId}`, `mastery=${Math.round(newFamMastery)}`],
    });

    return {
      success: true,
      message: `เปลี่ยนสายอาชีพสู่ "${targetCareer.titleTh}" (${entryPos.titleTh}) สำเร็จ!`,
      newCareerId: targetCareer.careerId,
      transferredMastery: newFamMastery,
    };
  }

  /**
   * Records a professional failure (layoff, failed venture, contract termination, etc.)
   * and populates concrete recovery options without ending the character's life.
   */
  public static recordCareerFailureAndRecoveryOptions(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    failureType:
      | 'PROJECT_FAILURE'
      | 'LAYOFF'
      | 'BUSINESS_INSOLVENCY'
      | 'LICENSE_SUSPENSION'
      | 'INJURY_LEAVE',
    descriptionTh: string
  ): void {
    const rt = this.ensureCareerSimulationState(state, e2);
    const profile = rt.profilesByActorId[actorId];
    if (!profile) return;

    const worldMonth = state.tick || 0;
    profile.failureHistory.unshift({
      worldMonth,
      failureType,
      descriptionTh,
      recovered: false,
    });

    const recoveryOptions: string[] = [
      'สมัครงานตำแหน่งใหม่ในกระดานโอกาสวิชาชีพด้วยพอร์ตโฟลิโอที่สั่งสมไว้',
      'ลงทะเบียนฝึกอบรมเปลี่ยนสายอาชีพ (Reskilling) เพื่อเปิดเส้นทางใหม่',
      'รับงานที่ปรึกษาหรือเปิดกิจการอิสระขนาดเล็กเพื่อฟื้นฟูฐานะทีละก้าว',
    ];
    if (failureType === 'LICENSE_SUSPENSION') {
      recoveryOptions.unshift('เข้าสอบทบทวนมาตรฐานจรรยาบรรณและต่ออายุใบอนุญาตวิชาชีพ');
    }
    profile.recoveryOptionsAvailable = recoveryOptions;
  }

  /**
   * Command handler: RetireFromCareer & ResumePostRetirementAdvisory
   * Calculates pension strictly from real tenure and employer/state rules; never grants unearned pension.
   */
  public static retireFromCareer(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    asAdvisor = false
  ): {
    success: boolean;
    message: string;
    pensionMonthlyAmount?: number;
  } {
    const rt = this.ensureCareerSimulationState(state, e2);
    const profile = rt.profilesByActorId[actorId];
    if (!profile) {
      return { success: false, message: 'ไม่พบโปรไฟล์วิชาชีพ' };
    }

    const worldMonth = state.tick || 0;
    const totalExperienceMonths = Object.values(profile.experienceMonthsByFamily).reduce(
      (acc, v) => acc + (v || 0),
      0
    );

    let lastBaseSalary = profile.lastMonthBaseSalaryReceived || 1200;
    if (profile.activePrimaryContractId) {
      const c = rt.contractsById[profile.activePrimaryContractId];
      if (c) {
        lastBaseSalary = c.baseMonthlySalary;
        c.status = 'COMPLETED';
        c.endWorldMonth = worldMonth;
        c.terminationReasonTh = asAdvisor
          ? 'เกษียณอายุและเปลี่ยนบทบาทเป็นที่ปรึกษาอาวุโส'
          : 'เกษียณอายุงานตามเกณฑ์';
      }
    }

    // Pension requires at least 24 months of documented professional experience
    const eligibleForPension = totalExperienceMonths >= 24 || profile.completedPortfolioIds.length >= 1;
    const tenureRatio = clamp(totalExperienceMonths / 180, 0.25, 0.65);
    const pensionMonthly = eligibleForPension ? Math.round(lastBaseSalary * tenureRatio) : 0;

    profile.activePrimaryContractId = undefined;
    profile.employmentStatus = asAdvisor ? 'POST_RETIREMENT_ADVISOR' : 'RETIRED';
    profile.pensionMonthlyAmount = pensionMonthly;
    profile.advisoryStipendMonthly = asAdvisor ? Math.round(lastBaseSalary * 0.25) : 0;
    this.recomputeTotalAllocation(profile, rt);

    if (actorId === getPlayerActorId(state)) {
      state.character.careerTitle = asAdvisor
        ? `ที่ปรึกษาอาวุโส (${profile.currentPositionTitleTh || 'ผู้ทรงคุณวุฒิ'})`
        : `ผู้เกษียณวิชาชีพ (${profile.currentPositionTitleTh || 'อดีตบุคลากร'})`;
      state.character.careerSalary =
        (profile.pensionMonthlyAmount || 0) + (profile.advisoryStipendMonthly || 0);
    }

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'CareerRetired',
      causalOriginId: actorId,
      worldMonth,
      affectedEntityIds: [actorId],
      payload: {
        asAdvisor,
        pensionMonthlyAmount: pensionMonthly,
        advisoryStipendMonthly: profile.advisoryStipendMonthly,
      },
    });

    CausalHistoryEngine.recordCausalEvent(e2, {
      worldMonth,
      actorIds: [actorId],
      locationId: getDefaultRegionId(state, e2),
      actionType: 'CareerRetired',
      causeIds: [...profile.completedPortfolioIds],
      summaryTh: asAdvisor
        ? `เกษียณจากงานประจำและรับบทบาทที่ปรึกษาอาวุโส (บำนาญ ${pensionMonthly.toLocaleString()}/เดือน + ค่าตอบแทนที่ปรึกษา ${(profile.advisoryStipendMonthly || 0).toLocaleString()}/เดือน)`
        : `เกษียณอายุวิชาชีพอย่างสมเกียรติ (รับสวัสดิการบำนาญ ${pensionMonthly.toLocaleString()}/เดือน)`,
      stateDiffSummary: [`status=${profile.employmentStatus}`, `pension=${pensionMonthly}`],
    });

    return {
      success: true,
      message: asAdvisor
        ? `เข้าสู่บทบาทที่ปรึกษาอาวุโสหลังเกษียณสำเร็จ (บำนาญ ${pensionMonthly.toLocaleString()} + ค่าที่ปรึกษา ${(profile.advisoryStipendMonthly || 0).toLocaleString()}/เดือน)`
        : `เกษียณอายุวิชาชีพสำเร็จ (บำนาญรายเดือน ${pensionMonthly.toLocaleString()})`,
      pensionMonthlyAmount: pensionMonthly,
    };
  }

  /**
   * Generational Career Legacy Transfer (called on SelectSuccessor).
   * - Creates a ProfessionalLegacyRecord2 for the ancestor's career, manuals, portfolio, and practice/business.
   * - Grants the successor access rights to manuals (`inheritedManualTransferIds`) and practice/business ownership.
   * - NEVER grants free 100% mastery, personal memories, or ancestor Hunter Rank to the successor!
   */
  public static handleGenerationalCareerTransfer(
    state: GameState,
    e2: Engine2RuntimeState,
    ancestorActorId: string,
    ancestorNameTh: string,
    successorActorId: string
  ): ProfessionalLegacyRecord2 | undefined {
    const rt = this.ensureCareerSimulationState(state, e2);
    const worldMonth = state.tick || 0;
    const ancestorProfile = rt.profilesByActorId[ancestorActorId];

    // Terminate ancestor's active employment contracts upon succession/death
    for (const c of Object.values(rt.contractsById)) {
      if (c.employeeId === ancestorActorId && c.status === 'ACTIVE') {
        c.status = 'TERMINATED';
        c.endWorldMonth = worldMonth;
        c.terminationReasonTh = 'สิ้นสุดสัญญาเนื่องจากส่งมอบยุคสมัยสู่ทายาท';
      }
    }

    // Create a written manual from ancestor's highest-mastery or primary family
    const manualIds: string[] = [];
    let primaryFam = ancestorProfile?.primaryFamilyId;
    let ancestorMastery = primaryFam ? ancestorProfile?.masteryByFamily[primaryFam] || 0 : 0;
    if (ancestorProfile?.masteryByFamily) {
      for (const [famKey, val] of Object.entries(ancestorProfile.masteryByFamily)) {
        if ((val || 0) > ancestorMastery) {
          ancestorMastery = val || 0;
          primaryFam = famKey as OccupationFamilyId2;
        }
      }
    }
    if (!primaryFam) {
      const activeWorldType: WorldType = state.character?.worldType || state.worldType || 'isekai';
      primaryFam = CareerContentRegistry2.getCareersForWorld(activeWorldType)[0].familyId;
    }
    ancestorMastery = Math.max(40, ancestorMastery);

    const manualTrId = nextCareerId(rt, 'legmanual', worldMonth);
    const maxTransferable = clamp(Math.round(ancestorMastery * 0.55), 18, 60);
    const manualRecord: ProfessionalKnowledgeTransferRecord2 = {
      transferId: manualTrId,
      sourceType: 'INHERITED_GRIMOIRE_ARCHIVE',
      mentorOrAuthorId: ancestorActorId,
      recipientId: successorActorId,
      familyId: primaryFam,
      titleTh: `บันทึกคัมภีร์และคู่มือวิชาชีพของ ${ancestorNameTh}`,
      authorMasteryAtCreation: ancestorMastery,
      maxTransferableMastery: maxTransferable,
      studyMonthsRequired: 4,
      monthsStudied: 0,
      masteryTransferred: 0,
      createdWorldMonth: worldMonth,
      status: 'IN_PROGRESS',
    };
    rt.knowledgeTransfersById[manualTrId] = manualRecord;
    manualIds.push(manualTrId);

    // Also include any manuals authored by the ancestor
    for (const tr of Object.values(rt.knowledgeTransfersById)) {
      if (tr.mentorOrAuthorId === ancestorActorId && !manualIds.includes(tr.transferId)) {
        manualIds.push(tr.transferId);
      }
    }

    // Transfer independent practice ownership if ancestor owned one
    let inheritedPracticeId: string | undefined;
    for (const pr of Object.values(rt.practicesById)) {
      if (pr.ownerId === ancestorActorId && pr.status === 'ACTIVE') {
        pr.ownerId = successorActorId;
        inheritedPracticeId = pr.practiceId;
      }
    }

    const legacyId = nextCareerId(rt, 'prolegacy', worldMonth);
    const legacyRec: ProfessionalLegacyRecord2 = {
      legacyId,
      ancestorId: ancestorActorId,
      ancestorNameTh,
      heirId: successorActorId,
      inheritedManualTransferIds: manualIds,
      inheritedPracticeOrBusinessId: inheritedPracticeId,
      inheritedPortfolioArchiveIds: ancestorProfile
        ? [...ancestorProfile.completedPortfolioIds]
        : [],
      networkIntroductionBoost: 15,
      createdWorldMonth: worldMonth,
      summaryTh: `ทายาทได้รับสิทธิ์เข้าถึงคลังคู่มือวิชาชีพ (${manualIds.length} เล่ม) และเครือข่ายของ ${ancestorNameTh} โดยทายาทต้องศึกษาฝึกฝนความชำนาญและสอบใบอนุญาตด้วยตนเอง`,
    };
    rt.legacyRecordsById[legacyId] = legacyRec;

    // Ensure successor has their own distinct career profile without overwriting their existing mastery or granting free mastery!
    let successorProfile = rt.profilesByActorId[successorActorId];
    if (!successorProfile) {
      const isAlreadySwitchedToSuccessor =
        (state.character.characterId || state.activeCharacterId) === successorActorId;
      const succCareer =
        isAlreadySwitchedToSuccessor && state.character.careerId
          ? CareerContentRegistry2.getCareerDefinitionById(state.character.careerId)
          : undefined;
      successorProfile = createInitialProfileForActor(
        successorActorId,
        isAlreadySwitchedToSuccessor ? state.character.ageMonths : 144,
        succCareer,
        worldMonth
      );
      rt.profilesByActorId[successorActorId] = successorProfile;
    }

    if (!successorProfile.inheritedLegacyIds.includes(legacyId)) {
      successorProfile.inheritedLegacyIds.push(legacyId);
    }
    if (inheritedPracticeId && !successorProfile.activePracticeId) {
      successorProfile.activePracticeId = inheritedPracticeId;
    }

    return legacyRec;
  }

  /**
   * Synchronizes workplace relationships (COLLEAGUE, MENTOR, SUPERVISOR, PROFESSIONAL_RIVAL, etc.)
   */
  public static syncWorkplaceRelationshipsForActor(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string
  ): void {
    const rt = e2.careerSimulation;
    if (!rt) return;

    const profile = rt.profilesByActorId[actorId];
    if (!profile || !profile.activePrimaryContractId) return;

    const contract = rt.contractsById[profile.activePrimaryContractId];
    if (!contract) return;

    const npcs = (state.npcs || []).filter((n) => !n.isDead && (n.age || 18) >= 15);
    if (npcs.length === 0) return;

    const worldMonth = state.tick || 0;
    const roles: WorkplaceRelationshipType2[] = [
      'MENTOR',
      'COLLEAGUE',
      'RESEARCH_PARTNER',
      'PROFESSIONAL_RIVAL',
    ];

    for (let i = 0; i < Math.min(4, npcs.length); i++) {
      const npc = npcs[i];
      const relType = roles[i % roles.length];
      this.upsertWorkplaceRelationship(
        rt,
        actorId,
        npc.id,
        relType,
        contract.employerId,
        worldMonth,
        5
      );
    }
  }

  public static upsertWorkplaceRelationship(
    rt: AdvancedCareerRuntimeState2,
    actorAId: string,
    actorBId: string,
    relationshipType: WorkplaceRelationshipType2,
    organizationId: string,
    worldMonth: number,
    trustDelta = 4
  ): WorkplaceRelationshipRecord2 {
    const key = `${actorAId}::${actorBId}::${relationshipType}`;
    const existing = rt.workplaceRelationshipsByKey[key];
    if (existing) {
      existing.trustScore = clamp(existing.trustScore + trustDelta, 0, 100);
      existing.professionalRespectScore = clamp(
        (existing.professionalRespectScore ?? 55) + trustDelta,
        0,
        100
      );
      existing.sharedProjectCount += 1;
      existing.lastInteractionWorldMonth = worldMonth;
      return existing;
    }
    const created: WorkplaceRelationshipRecord2 = {
      relationshipKey: key,
      actorAId,
      actorBId,
      relationshipType,
      organizationId,
      trustScore: clamp(50 + trustDelta, 0, 100),
      professionalRespectScore: clamp(55 + trustDelta, 0, 100),
      sharedProjectCount: 1,
      lastInteractionWorldMonth: worldMonth,
    };
    rt.workplaceRelationshipsByKey[key] = created;
    return created;
  }

  /**
   * Monthly deterministic pipeline tick for Phase 11.4 Advanced Career Simulation.
   * Executes:
   * 1. Qualification expiration check
   * 2. Contract payroll (with single monthly payment guard `lastPaidWorldMonth === worldMonth`), employer budget check, and automatic termination on org closure
   * 3. Career Gameplay Loop stage progression & mastery/experience gain based on currentFocus
   * 4. Independent practice monthly accounting (strictly inside practice.cashBalance)
   * 5. Bounded autonomous NPC career progression & fair competition
   * 6. Labor market vacancy refresh
   */
  public static processMonthlyCareerSimulationTick(
    state: GameState,
    e2: Engine2RuntimeState
  ): void {
    const rt = this.ensureCareerSimulationState(state, e2);
    const worldMonth = state.tick || 0;
    rt.lastUpdatedWorldMonth = worldMonth;

    const playerId = getPlayerActorId(state);
    const playerProfile = rt.profilesByActorId[playerId];

    // 1. Expire time-limited qualifications if past expirationWorldMonth
    for (const qRec of Object.values(rt.qualificationRecordsById)) {
      if (
        qRec.status === 'ACTIVE' &&
        qRec.expirationWorldMonth !== undefined &&
        worldMonth > qRec.expirationWorldMonth
      ) {
        qRec.status = 'EXPIRED';
      }
    }

    // 2. Process Player Contracts & Single-Payment-Per-Month Payroll Guard
    if (playerProfile) {
      playerProfile.lastMonthBaseSalaryReceived = 0;
      playerProfile.lastMonthPerformanceBonusReceived = 0;
      playerProfile.lastMonthPracticeNetIncome = 0;

      // Check all active contracts belonging to player
      const playerContracts = Object.values(rt.contractsById).filter(
        (c) => c.employeeId === playerId && c.status === 'ACTIVE'
      );

      for (const contract of playerContracts) {
        // Check if employer organization closed
        const org = e2.multiScaleWorld.organizationsById[contract.employerId];
        const inst = e2.livingSociety?.institutionsById?.[contract.employerId];
        if ((org && org.status !== 'ACTIVE') || (inst && inst.lifecycleStatus === 'CLOSED')) {
          contract.status = 'TERMINATED';
          contract.endWorldMonth = worldMonth;
          contract.terminationReasonTh = 'หน่วยงานผู้ว่าจ้างปิดตัวหรือยุติการดำเนินงาน';
          if (playerProfile.activePrimaryContractId === contract.contractId) {
            playerProfile.activePrimaryContractId = undefined;
            playerProfile.employmentStatus = playerProfile.activePracticeId
              ? 'SELF_EMPLOYED_PRACTICE'
              : 'UNEMPLOYED';
          }
          this.recordCareerFailureAndRecoveryOptions(
            state,
            e2,
            playerId,
            'LAYOFF',
            `สัญญาจ้างกับ ${contract.employerNameTh} สิ้นสุดลงเนื่องจากหน่วยงานปิดตัว`
          );
          continue;
        }

        // Single monthly payroll guard: never pay twice in the same worldMonth!
        if (contract.lastPaidWorldMonth >= worldMonth) {
          continue;
        }

        const careerDef = CareerContentRegistry2.getCareerDefinitionById(contract.careerId);
        const famId = careerDef?.familyId || playerProfile.primaryFamilyId;
        const famMastery = famId ? playerProfile.masteryByFamily[famId] || 20 : 20;

        // Calculate base salary and performance bonus separately
        const allocFactor =
          contract.roleType === 'PRIMARY_FULL_TIME'
            ? 1.0
            : clamp(contract.activityAllocationPercent / 40, 0.25, 0.75);
        const basePay = Math.round(contract.baseMonthlySalary * allocFactor);
        const focusKey = state.currentFocus as string;
        const focusBonusApplies =
          focusKey === 'work' ||
          focusKey === 'study' ||
          focusKey === 'career' ||
          focusKey === 'research' ||
          focusKey === 'hunter';
        const perfBonus = focusBonusApplies
          ? Math.round(basePay * contract.performanceBonusRate * (famMastery / 100))
          : 0;
        const totalPay = basePay + perfBonus;

        // Check employer treasury if backed by multiScaleWorld organization
        if (org) {
          if (org.treasury >= totalPay) {
            org.treasury -= totalPay;
          } else {
            // Employer lacks funds -> record arrears instead of creating money out of nowhere
            contract.unpaidArrears += totalPay;
            contract.lastPaidWorldMonth = worldMonth;
            continue;
          }
        }

        contract.lastPaidWorldMonth = worldMonth;
        state.character.stats.money += totalPay;
        playerProfile.lastMonthBaseSalaryReceived += basePay;
        playerProfile.lastMonthPerformanceBonusReceived += perfBonus;

        // Advance career loop stage and mastery/experience
        if (famId) {
          const focusGain = focusBonusApplies ? 1.8 : 0.8;
          playerProfile.masteryByFamily[famId] = clamp(
            (playerProfile.masteryByFamily[famId] || 15) + focusGain,
            0,
            100
          );
          playerProfile.experienceMonthsByFamily[famId] =
            (playerProfile.experienceMonthsByFamily[famId] || 0) + 1;
        }
        if (careerDef) {
          const curStage = playerProfile.loopStageIndexByLoop[careerDef.gameplayLoopType] || 0;
          playerProfile.loopStageIndexByLoop[careerDef.gameplayLoopType] = (curStage + 1) % 5;
        }
      }

      // Pay retirement pension / advisory stipend if retired
      if (
        playerProfile.employmentStatus === 'RETIRED' ||
        playerProfile.employmentStatus === 'POST_RETIREMENT_ADVISOR'
      ) {
        const pension =
          (playerProfile.pensionMonthlyAmount || 0) +
          (playerProfile.advisoryStipendMonthly || 0);
        if (pension > 0) {
          state.character.stats.money += pension;
          playerProfile.lastMonthBaseSalaryReceived += pension;
        }
      }

      // 3. Process Independent Practice monthly accounting (strictly inside practice.cashBalance)
      if (playerProfile.activePracticeId) {
        const practice = rt.practicesById[playerProfile.activePracticeId];
        if (practice && practice.status === 'ACTIVE') {
          const famMastery = playerProfile.masteryByFamily[practice.familyId] || 25;
          practice.serviceQualityScore = clamp(
            Math.round(practice.serviceQualityScore * 0.8 + (40 + famMastery * 0.55) * 0.2),
            25,
            100
          );
          practice.monthlyRevenue = Math.round(
            practice.clientBaseCount * (20 + practice.serviceQualityScore * 0.3)
          );
          practice.monthlyExpenses = Math.round(
            140 + (practice.employeeIds?.length || 0) * 180 + practice.clientBaseCount * 6
          );
          const netPracticeFlow = practice.monthlyRevenue - practice.monthlyExpenses;
          practice.cashBalance += netPracticeFlow;

          if (
            practice.linkedBusinessId &&
            e2.multiScaleWorld.businessesById[practice.linkedBusinessId]
          ) {
            e2.multiScaleWorld.businessesById[practice.linkedBusinessId].cashBalance =
              practice.cashBalance;
          }

          if (practice.cashBalance < -500) {
            practice.status = 'INSOLVENT';
            this.recordCareerFailureAndRecoveryOptions(
              state,
              e2,
              playerId,
              'BUSINESS_INSOLVENCY',
              `กิจการ "${practice.nameTh}" ขาดสภาพคล่องสะสมและต้องปรับโครงสร้างหนี้`
            );
          }
        }
      }
    }

    // 4. Bounded Autonomous NPC Career Simulation (process up to 6 adult NPCs per tick)
    this.processMonthlyNpcCareers(state, e2, worldMonth);

    // 5. Refresh regional job vacancies every 3 months or if low
    if (worldMonth % 3 === 0 || Object.keys(rt.jobVacanciesById).length < 8) {
      this.refreshRegionalJobVacancies(state, e2);
    }
  }

  /**
   * Bounded autonomous NPC career progression:
   * - Unemployed adult NPCs apply for open vacancies using the exact same eligibility & competition rules
   * - Employed NPCs gain mastery/experience and retire at elder age
   */
  private static processMonthlyNpcCareers(
    state: GameState,
    e2: Engine2RuntimeState,
    worldMonth: number
  ): void {
    const rt = e2.careerSimulation!;
    const npcs = (state.npcs || []).filter((n) => !n.isDead && (n.age || 18) >= 15);
    if (npcs.length === 0) return;

    const batchSize = Math.min(6, npcs.length);
    const startIdx = (worldMonth * 3) % npcs.length;

    for (let k = 0; k < batchSize; k++) {
      const npc = npcs[(startIdx + k) % npcs.length];
      let prof = rt.profilesByActorId[npc.id];
      const npcAgeMonths = (npc.age || 18) * 12;
      if (!prof) {
        prof = createInitialProfileForActor(npc.id, npcAgeMonths, undefined, worldMonth);
        rt.profilesByActorId[npc.id] = prof;
      }

      if (npcAgeMonths >= 744 && prof.employmentStatus === 'EMPLOYED') {
        this.retireFromCareer(state, e2, npc.id, true);
        continue;
      }

      if (prof.employmentStatus === 'EMPLOYED' && prof.primaryFamilyId) {
        prof.masteryByFamily[prof.primaryFamilyId] = clamp(
          (prof.masteryByFamily[prof.primaryFamilyId] || 20) + 1.2,
          0,
          100
        );
        prof.experienceMonthsByFamily[prof.primaryFamilyId] =
          (prof.experienceMonthsByFamily[prof.primaryFamilyId] || 0) + 1;
      } else if (prof.employmentStatus === 'UNEMPLOYED' && npcAgeMonths >= 180) {
        const openVacs = Object.values(rt.jobVacanciesById).filter(
          (v) => v.status === 'OPEN' && v.filledCount < v.availablePositions
        );
        for (const vac of openVacs) {
          const elig = this.checkVacancyEligibility(state, e2, npc.id, vac);
          if (elig.eligible) {
            this.applyForJobVacancy(state, e2, npc.id, vac.vacancyId, false);
            break;
          }
        }
      }
    }
  }

  /**
   * Fair candidate competition check between two actors for a limited vacancy or project grant.
   * Uses real qualifications, mastery, and portfolio scores with zero hidden NPC cheating.
   */
  public static compareCandidatesFairly(
    state: GameState,
    e2: Engine2RuntimeState,
    candidateAId: string,
    candidateBId: string,
    familyId: OccupationFamilyId2
  ): {
    winnerId: string;
    scoreA: number;
    scoreB: number;
    breakdownA: { mastery: number; portfolio: number; qualifications: number };
    breakdownB: { mastery: number; portfolio: number; qualifications: number };
  } {
    const rt = this.ensureCareerSimulationState(state, e2);
    const computeScore = (actorId: string) => {
      const prof = rt.profilesByActorId[actorId];
      const mastery = prof?.masteryByFamily[familyId] || 0;
      const portfolio = prof?.portfolioScoreTotal || 0;
      const qualifications = (prof?.qualificationRecordIds || []).filter(
        (id) => rt.qualificationRecordsById[id]?.status === 'ACTIVE'
      ).length * 18;
      return {
        total: Math.round(mastery * 1.2 + portfolio * 0.5 + qualifications),
        breakdown: { mastery, portfolio, qualifications },
      };
    };

    const resA = computeScore(candidateAId);
    const resB = computeScore(candidateBId);

    return {
      winnerId: resA.total >= resB.total ? candidateAId : candidateBId,
      scoreA: resA.total,
      scoreB: resB.total,
      breakdownA: resA.breakdown,
      breakdownB: resB.breakdown,
    };
  }

  /**
   * Validates all Phase 11.4 Advanced Career Invariants.
   */
  public static validateCareerInvariants(
    state: GameState,
    e2: Engine2RuntimeState
  ): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const rt = e2.careerSimulation;
    if (!rt) {
      return { valid: true, errors: [] };
    }

    const playerId = getPlayerActorId(state);
    const firstGate = isFirstGateOpened(state, e2);

    // 1. Validate active contracts
    for (const c of Object.values(rt.contractsById)) {
      if (c.status !== 'ACTIVE') continue;
      if (c.employeeId === playerId && state.character.ageMonths < 180) {
        errors.push(`Childhood protection violation: active contract ${c.contractId} on child (< 180 months)`);
      }
      const cDef = CareerContentRegistry2.getCareerDefinitionById(c.careerId);
      if (cDef && cDef.requiresPostFirstGate && !firstGate) {
        errors.push(`Pre-First-Gate violation: post-gate career ${c.careerId} active before First Gate`);
      }
    }

    // 2. Validate profile activity allocations <= 100
    for (const prof of Object.values(rt.profilesByActorId)) {
      if (prof.totalActivityAllocation < 0 || prof.totalActivityAllocation > 100) {
        errors.push(
          `Activity allocation out of bounds for ${prof.actorId}: ${prof.totalActivityAllocation}%`
        );
      }
    }

    // 3. Validate portfolio records have non-empty creators and unique project refs
    const seenProjectIds = new Set<string>();
    for (const port of Object.values(rt.portfolioRecordsById)) {
      if (!port.creatorIds || port.creatorIds.length === 0) {
        errors.push(`Portfolio ${port.portfolioId} has empty creatorIds`);
      }
      if (seenProjectIds.has(port.projectId)) {
        errors.push(`Duplicate portfolio record for projectId ${port.projectId}`);
      }
      seenProjectIds.add(port.projectId);
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}
