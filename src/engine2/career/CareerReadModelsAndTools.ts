import { GameState } from '../../types/game';
import {
  CareerDiagnosticsReport2,
  CareerProfileReadModel2,
  Engine2RuntimeState,
  OccupationFamilyId2,
  PHASE_11_4_CAREER_VERSION,
  ProfessionalOpportunityBoardReadModel2,
} from '../types';
import {
  CareerContentRegistry2,
  LOOP_STAGE_LABELS_TH,
  OCCUPATION_FAMILY_METADATA_33,
} from '../packs/CareerContentPack';

function getPlayerActorId(state: GameState): string {
  return state.character.characterId || state.activeCharacterId || 'char_player';
}

function getWorldTypeReadOnly(state: GameState): 'isekai' | 'hunter' {
  return state.character?.worldType || state.worldType || 'isekai';
}

function isFirstGateOpenedReadOnly(state: GameState, e2?: Engine2RuntimeState): boolean {
  const worldType = getWorldTypeReadOnly(state);
  if (worldType !== 'hunter') return false;
  if (state.world?.firstGateOpened === false && state.firstGateConfronted === false) {
    return false;
  }
  return Boolean(
    state.firstGateConfronted ||
      state.world?.firstGateOpened ||
      (e2?.livingSociety?.hunterTransitionState &&
        e2.livingSociety.hunterTransitionState.stage !== 'PRE_GATE_CIVILIAN') ||
      state.character.ageMonths >= 144
  );
}

function checkVacancyEligibilityReadOnly(
  state: GameState,
  e2: Engine2RuntimeState | undefined,
  actorId: string,
  vacancy: {
    careerId: string;
    status: string;
    filledCount: number;
    availablePositions: number;
    requiresAwakening: boolean;
    requiresHunterLicense: boolean;
    requiredQualificationIds: string[];
    requiredMastery: number;
  }
): { eligible: boolean; blockersTh: string[] } {
  const blockersTh: string[] = [];
  const career = CareerContentRegistry2.getCareerDefinitionById(vacancy.careerId);
  if (!career) {
    return { eligible: false, blockersTh: ['ไม่พบนิยามสายอาชีพ'] };
  }
  if (vacancy.status !== 'OPEN' || vacancy.filledCount >= vacancy.availablePositions) {
    blockersTh.push('อัตราตำแหน่งงานถูกบรรจุเต็มแล้ว');
  }
  const ageMonths = state.character.ageMonths;
  if (ageMonths < Math.max(180, career.minAgeMonths)) {
    blockersTh.push(
      `อายุยังไม่ถึงเกณฑ์ขั้นต่ำ (${Math.floor(Math.max(180, career.minAgeMonths) / 12)} ปี)`
    );
  }
  if (career.requiresPostFirstGate && !isFirstGateOpenedReadOnly(state, e2)) {
    blockersTh.push('เปิดรับเฉพาะหลังเหตุการณ์ First Gate');
  }
  const isAwakened = Boolean(
    state.character.isAwakened || state.character.awakening || state.character.hunterRank
  );
  if (vacancy.requiresAwakening && !isAwakened) {
    blockersTh.push('ต้องการสถานะผู้ตื่นรู้ (Awakened)');
  }

  const rt = e2?.careerSimulation;
  const profile = rt?.profilesByActorId[actorId];
  const activeQualDefIds = new Set<string>();
  if (profile && rt) {
    for (const qRecId of profile.qualificationRecordIds) {
      const qRec = rt.qualificationRecordsById[qRecId];
      if (qRec && qRec.status === 'ACTIVE') {
        activeQualDefIds.add(qRec.qualificationId);
      }
    }
  }
  if (state.character.hunterRank) {
    activeQualDefIds.add('qual_hun_01_hunter_license_e');
  }
  if (vacancy.requiresHunterLicense && !activeQualDefIds.has('qual_hun_01_hunter_license_e')) {
    blockersTh.push('ต้องมีใบอนุญาตฮันเตอร์ภาคสนาม');
  }
  for (const reqQ of vacancy.requiredQualificationIds) {
    if (!activeQualDefIds.has(reqQ)) {
      const qDef = CareerContentRegistry2.getQualificationById(reqQ);
      blockersTh.push(`ขาดคุณวุฒิ: ${qDef?.titleTh || reqQ}`);
    }
  }
  if (vacancy.requiredMastery > 0) {
    const mastery = profile?.masteryByFamily[career.familyId] || 0;
    if (mastery < vacancy.requiredMastery) {
      blockersTh.push(
        `ต้องการความชำนาญ ${vacancy.requiredMastery} (ปัจจุบัน ${Math.round(mastery)})`
      );
    }
  }
  return { eligible: blockersTh.length === 0, blockersTh };
}

/**
 * Strictly read-only builder for the Professional Opportunity Board Read Model.
 * Never mutates GameState or advances RNG.
 */
export function buildProfessionalOpportunityBoardReadModel(
  state: GameState
): ProfessionalOpportunityBoardReadModel2 {
  const e2 = (state as GameState & { engine2?: Engine2RuntimeState }).engine2;
  const rt = e2?.careerSimulation;
  const playerId = getPlayerActorId(state);
  const profile = rt?.profilesByActorId[playerId];
  const firstGate = isFirstGateOpenedReadOnly(state, e2);

  let regionId = state.character.locationId || 'loc_capital';
  let regionNameTh = 'เขตมหานครกลาง';
  if (e2?.livingSociety) {
    const activeReg =
      e2.livingSociety.culturalIdentitiesByActorId?.[playerId]?.currentResidenceRegionId;
    const regObj =
      (activeReg && e2.livingSociety.regionalProfilesById?.[activeReg]) ||
      Object.values(e2.livingSociety.regionalProfilesById || {})[0];
    if (regObj) {
      regionId = regObj.regionId;
      regionNameTh = regObj.regionNameTh;
    }
  }

  // 1. Open Vacancies
  const openVacancies: ProfessionalOpportunityBoardReadModel2['openVacancies'] = [];
  if (rt) {
    for (const vac of Object.values(rt.jobVacanciesById)) {
      if (vac.status !== 'OPEN') continue;
      const check = checkVacancyEligibilityReadOnly(state, e2, playerId, vac);
      openVacancies.push({
        vacancy: vac,
        isEligible: check.eligible,
        missingRequirementsTh: check.blockersTh,
      });
    }
  }

  // 2. Available Qualifications for Current World
  const heldQualSet = new Set<string>();
  if (profile && rt) {
    for (const qId of profile.qualificationRecordIds) {
      const qRec = rt.qualificationRecordsById[qId];
      if (qRec && qRec.status === 'ACTIVE') {
        heldQualSet.add(qRec.qualificationId);
      }
    }
  }
  const availableQualifications: ProfessionalOpportunityBoardReadModel2['availableQualifications'] =
    CareerContentRegistry2.getQualificationsForWorld(getWorldTypeReadOnly(state)).map((qDef) => {
      const alreadyHeld = heldQualSet.has(qDef.qualificationId);
      const blockers: string[] = [];
      const minAge = qDef.minAgeMonths ?? qDef.requirements?.minAgeMonths ?? 180;
      if (state.character.ageMonths < Math.max(180, minAge)) {
        blockers.push(`ต้องมีอายุ ${Math.floor(Math.max(180, minAge) / 12)} ปีขึ้นไป`);
      }
      const prereqId = qDef.prerequisiteQualificationId ?? qDef.requirements?.requiredQualificationIds?.[0];
      if (prereqId && !heldQualSet.has(prereqId)) {
        const pDef = CareerContentRegistry2.getQualificationById(prereqId);
        blockers.push(`ต้องมีคุณวุฒิ "${pDef?.titleTh || prereqId}" ก่อน`);
      }
      const targetFams = qDef.targetFamilies || [qDef.careerFamilyId];
      const maxMastery = Math.max(
        0,
        ...targetFams.map((f) => profile?.masteryByFamily[f] || 0)
      );
      const reqMas = qDef.requiredMastery ?? qDef.requirements?.minMastery ?? 0;
      if (reqMas > 0 && maxMastery < reqMas) {
        blockers.push(`ต้องการความชำนาญ ${reqMas} (ปัจจุบัน ${Math.round(maxMastery)})`);
      }
      const fee = qDef.examFee ?? qDef.examFeeMoney ?? 0;
      if (state.character.stats.money < fee) {
        blockers.push(`ค่าธรรมเนียมสอบ ${fee.toLocaleString()}`);
      }
      return {
        definition: qDef,
        alreadyHeld,
        isEligible: !alreadyHeld && blockers.length === 0,
        blockersTh: blockers,
      };
    });

  // 3. Available Project Templates for Current World / Primary Family
  const activeWorldType = getWorldTypeReadOnly(state);
  const availableProjectTemplates: ProfessionalOpportunityBoardReadModel2['availableProjectTemplates'] =
    CareerContentRegistry2.getProjectTemplatesForWorld(activeWorldType).map((tpl) => {
      const blockers: string[] = [];
      const mastery = profile?.masteryByFamily[tpl.familyId] || 0;
      if (mastery < tpl.requiredMastery) {
        blockers.push(`ต้องการความชำนาญ ${tpl.requiredMastery} (ปัจจุบัน ${Math.round(mastery)})`);
      }
      if (state.character.stats.money < tpl.budgetRequired) {
        blockers.push(`ต้องการงบประมาณเริ่มต้น ${tpl.budgetRequired.toLocaleString()}`);
      }
      return {
        template: tpl,
        isEligible: blockers.length === 0,
        blockersTh: blockers,
      };
    });

  // 4. Available Specializations (focusing on player's active or unlocked families, or default world families)
  const unlockedSpecs = new Set(profile?.unlockedSpecializationIds || []);
  const relevantFamilies = new Set<OccupationFamilyId2>();
  if (profile?.primaryFamilyId) relevantFamilies.add(profile.primaryFamilyId);
  for (const sRole of profile?.secondaryCareerRoles || []) {
    relevantFamilies.add(sRole.familyId);
  }
  if (relevantFamilies.size === 0) {
    for (const c of CareerContentRegistry2.getCareersForWorld(activeWorldType).slice(0, 4)) {
      relevantFamilies.add(c.familyId);
    }
  }

  const availableSpecializations: ProfessionalOpportunityBoardReadModel2['availableSpecializations'] =
    [];
  for (const famId of relevantFamilies) {
    const nodes = CareerContentRegistry2.getSpecializationsForFamily(famId);
    for (const node of nodes) {
      const isUnlocked = unlockedSpecs.has(node.nodeId);
      const blockers: string[] = [];
      if (node.parentNodeId && !unlockedSpecs.has(node.parentNodeId)) {
        const pNode = CareerContentRegistry2.getSpecializationById(node.parentNodeId);
        blockers.push(`ต้องปลดล็อก "${pNode?.titleTh || node.parentNodeId}" ก่อน`);
      }
      const mastery = profile?.masteryByFamily[node.familyId] || 0;
      const reqMas = node.requiredMastery ?? node.minMastery ?? 0;
      if (mastery < reqMas) {
        blockers.push(`ต้องการความชำนาญ ${reqMas} (ปัจจุบัน ${Math.round(mastery)})`);
      }
      const exp = profile?.experienceMonthsByFamily[node.familyId] || 0;
      const reqExp = node.requiredExperienceMonths ?? node.minExperienceMonths ?? 0;
      if (exp < reqExp) {
        blockers.push(`ต้องการอายุงาน ${reqExp} เดือน (ปัจจุบัน ${exp} เดือน)`);
      }
      const resCost = node.resourceCost ?? node.trainingCostMoney ?? 0;
      if (state.character.stats.money < resCost) {
        blockers.push(`ค่าฝึกอบรม ${resCost.toLocaleString()}`);
      }
      availableSpecializations.push({
        node,
        isUnlocked,
        isEligible: !isUnlocked && blockers.length === 0,
        blockersTh: blockers,
      });
    }
  }

  // 5. Available Cross-Profession Innovations
  const availableInnovations: ProfessionalOpportunityBoardReadModel2['availableInnovations'] =
    CareerContentRegistry2.getInnovationPathsForWorld(activeWorldType).map((path) => {
      const blockers: string[] = [];
      const m1 = profile?.masteryByFamily[path.primaryFamilyId] || 0;
      const m2 = profile?.masteryByFamily[path.secondaryFamilyId] || 0;
      if (m1 < path.requiredPrimaryMastery) {
        const f1 = CareerContentRegistry2.getFamilyMetadata(path.primaryFamilyId)?.nameTh || path.primaryFamilyId;
        blockers.push(`${f1}: ${Math.round(m1)}/${path.requiredPrimaryMastery}`);
      }
      if (m2 < path.requiredSecondaryMastery) {
        const f2 = CareerContentRegistry2.getFamilyMetadata(path.secondaryFamilyId)?.nameTh || path.secondaryFamilyId;
        blockers.push(`${f2}: ${Math.round(m2)}/${path.requiredSecondaryMastery}`);
      }
      const matCost = path.materialCost ?? path.materialCostMoney ?? 0;
      if (state.character.stats.money < matCost) {
        blockers.push(`ต้นทุนวัสดุ ${matCost.toLocaleString()}`);
      }
      return {
        path,
        isEligible: blockers.length === 0,
        blockersTh: blockers,
      };
    });

  // 6. Regional Labor Demand Summary
  const worldType = getWorldTypeReadOnly(state);
  const regionalFamilies = Object.values(OCCUPATION_FAMILY_METADATA_33).filter(
    (f) => f.worldScope === 'common' || f.worldScope === worldType
  ).slice(0, 6);
  const regionalLaborDemandSummary = regionalFamilies.map((f, idx) => ({
    familyId: f.familyId,
    familyNameTh: f.nameTh,
    demandLevelTh: (idx % 3 === 0 ? 'HIGH' : idx % 3 === 1 ? 'BALANCED' : 'COMPETITIVE') as
      | 'HIGH'
      | 'BALANCED'
      | 'COMPETITIVE',
    averageMonthlySalary:
      worldType === 'hunter' && firstGate ? 3200 + idx * 350 : 2100 + idx * 250,
  }));

  return {
    regionId,
    regionNameTh,
    worldType,
    isPostFirstGate: firstGate,
    openVacancies,
    availableQualifications,
    availableProjectTemplates,
    availableSpecializations,
    availableInnovations,
    regionalLaborDemandSummary,
  };
}

/**
 * Strictly read-only builder for the Player's Multidimensional Career Profile Read Model.
 * Never mutates GameState or advances RNG.
 */
export function buildCareerProfileReadModel(state: GameState): CareerProfileReadModel2 {
  const e2 = (state as GameState & { engine2?: Engine2RuntimeState }).engine2;
  const rt = e2?.careerSimulation;
  const playerId = getPlayerActorId(state);

  const fallbackProfile: CareerProfileReadModel2['profile'] = rt?.profilesByActorId[playerId] || {
    actorId: playerId,
    employmentStatus: state.character.ageMonths < 180 ? 'STUDENT_OR_YOUTH' : 'UNEMPLOYED',
    primaryCareerId: state.character.careerId,
    currentPositionTitleTh: state.character.careerTitle,
    authorityLevel: 0,
    authorityScope: 'NONE',
    masteryByFamily: {},
    experienceMonthsByFamily: {},
    unlockedSpecializationIds: [],
    qualificationRecordIds: [],
    activeProjectIds: [],
    completedPortfolioIds: [],
    portfolioScoreTotal: 0,
    scopedReputationByDomain: {},
    secondaryCareerRoles: [],
    totalActivityAllocation: 0,
    lastMonthBaseSalaryReceived: state.character.careerSalary || 0,
    lastMonthPerformanceBonusReceived: 0,
    lastMonthPracticeNetIncome: 0,
    careerHistory: [],
    failureHistory: [],
    recoveryOptionsAvailable: [],
    inheritedLegacyIds: [],
    loopStageIndexByLoop: {},
  };

  const primaryCareerDefinition = fallbackProfile.primaryCareerId
    ? CareerContentRegistry2.getCareerDefinitionById(fallbackProfile.primaryCareerId)
    : undefined;

  const activePrimaryContract =
    fallbackProfile.activePrimaryContractId && rt
      ? rt.contractsById[fallbackProfile.activePrimaryContractId]
      : undefined;

  const activePractice =
    fallbackProfile.activePracticeId && rt
      ? rt.practicesById[fallbackProfile.activePracticeId]
      : undefined;

  const activeQualifications = (fallbackProfile.qualificationRecordIds || [])
    .map((id) => rt?.qualificationRecordsById[id])
    .filter((r): r is NonNullable<typeof r> => Boolean(r));

  const unlockedSpecializations = (fallbackProfile.unlockedSpecializationIds || [])
    .map((id) => CareerContentRegistry2.getSpecializationById(id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const activeProjects = (fallbackProfile.activeProjectIds || [])
    .map((id) => rt?.activeProjectsById[id])
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const portfolioRecords = (fallbackProfile.completedPortfolioIds || [])
    .map((id) => rt?.portfolioRecordsById[id])
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const innovationRecords = rt
    ? Object.values(rt.innovationRecordsById).filter((r) => r.creatorId === playerId)
    : [];

  const knowledgeTransfers = rt
    ? Object.values(rt.knowledgeTransfersById).filter(
        (t) => t.mentorOrAuthorId === playerId || t.recipientId === playerId
      )
    : [];

  const workplaceRelationships = rt
    ? Object.values(rt.workplaceRelationshipsByKey)
        .filter((rel) => rel.actorAId === playerId || rel.actorBId === playerId)
        .map((rel) => {
          const otherId = rel.actorAId === playerId ? rel.actorBId : rel.actorAId;
          const npc = state.npcs?.find((n) => n.id === otherId);
          return {
            record: rel,
            npcNameTh: npc?.name || otherId,
            npcRoleLabelTh: rel.relationshipType,
          };
        })
    : [];

  const loopType = primaryCareerDefinition?.gameplayLoopType || 'ADMINISTRATION_LOOP';
  const stageIdx = fallbackProfile.loopStageIndexByLoop[loopType] || 0;
  const stageLabels = LOOP_STAGE_LABELS_TH[loopType] || LOOP_STAGE_LABELS_TH.ADMINISTRATION_LOOP;

  const availableActions = primaryCareerDefinition
    ? CareerContentRegistry2.getActionsForFamily(primaryCareerDefinition.familyId)
    : [];

  return {
    actorId: playerId,
    actorNameTh: state.character.name || 'ตัวละครหลัก',
    ageYears: Math.floor(state.character.ageMonths / 12),
    profile: fallbackProfile,
    primaryCareerDefinition,
    activePrimaryContract,
    activePractice,
    activeQualifications,
    unlockedSpecializations,
    activeProjects,
    portfolioRecords,
    innovationRecords,
    knowledgeTransfers,
    workplaceRelationships,
    currentLoopDescription: {
      loopType,
      currentStageIndex: stageIdx,
      currentStageLabelTh: stageLabels[stageIdx] || stageLabels[0],
      availableActions,
    },
  };
}

export class CareerDeveloperTools2 {
  /**
   * Read-only diagnostic report for Phase 11.4 Career Simulation.
   */
  public static buildCareerDiagnosticsReport(state: GameState): CareerDiagnosticsReport2 {
    const e2 = (state as GameState & { engine2?: Engine2RuntimeState }).engine2;
    const rt = e2?.careerSimulation;
    const contentValidation = CareerContentRegistry2.validateCareerContent();

    let childhoodCareerGuardActive = true;
    let preFirstGateGuardActive = true;
    const firstGate = isFirstGateOpenedReadOnly(state, e2);
    const playerId = getPlayerActorId(state);

    if (rt) {
      for (const c of Object.values(rt.contractsById)) {
        if (c.status !== 'ACTIVE') continue;
        if (c.employeeId === playerId && state.character.ageMonths < 180) {
          childhoodCareerGuardActive = false;
        }
        const def = CareerContentRegistry2.getCareerDefinitionById(c.careerId);
        if (def && def.requiresPostFirstGate && !firstGate) {
          preFirstGateGuardActive = false;
        }
      }
    }

    return {
      version: rt?.version || PHASE_11_4_CAREER_VERSION,
      worldMonth: state.tick || 0,
      careerDefinitionCount: contentValidation.careerCount,
      specializationNodeCount: contentValidation.specializationCount,
      qualificationDefinitionCount: contentValidation.qualificationCount,
      actionBlueprintCount: contentValidation.actionBlueprintCount,
      projectTemplateCount: contentValidation.projectTemplateCount,
      innovationPathCount: contentValidation.innovationPathCount,
      activeContractsCount: rt
        ? Object.values(rt.contractsById).filter((c) => c.status === 'ACTIVE').length
        : 0,
      openVacanciesCount: rt
        ? Object.values(rt.jobVacanciesById).filter((v) => v.status === 'OPEN').length
        : 0,
      activeProjectsCount: rt
        ? Object.values(rt.activeProjectsById).filter((p) => p.status === 'ACTIVE').length
        : 0,
      portfolioRecordsCount: rt ? Object.keys(rt.portfolioRecordsById).length : 0,
      invariantsValid:
        contentValidation.valid && childhoodCareerGuardActive && preFirstGateGuardActive,
      invariantErrors: contentValidation.errors,
      childhoodCareerGuardActive,
      preFirstGateGuardActive,
      recentDiagnostics: rt ? rt.diagnostics.slice(0, 15) : [],
    };
  }
}
