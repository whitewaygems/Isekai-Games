import { GameState } from '../../types/game';
import {
  CivilizationDiagnosticsReport2,
  CivilizationExplorerReadModel2,
  Engine2RuntimeState,
  KnowledgeDepthLevel2,
  PHASE_11_6_CIVILIZATION_VERSION,
} from '../types';
import {
  ENVIRONMENTAL_RESOURCE_PROFILES_30,
  ERA_BY_ID,
  ERA_DEFINITIONS_12,
  INFRASTRUCTURE_DEFINITIONS_60,
  INSTITUTIONAL_EVOLUTION_PATHS_40,
  MEGAPROJECT_TEMPLATES_40,
  TECH_ADOPTION_PATTERNS_60,
} from '../packs/CivilizationCorePack';
import {
  CIV_RESEARCH_TEMPLATES_80,
  CivilizationContentRegistry2,
  TECHNOLOGY_DEFINITIONS_160,
  validateCivilizationContent,
} from '../packs/CivilizationTechnologyPack';
import { CIV_STORY_ARCS_30, CIV_STORYLET_ARCHETYPES_200 } from '../packs/CivilizationNarrativePack';
import { CivilizationEvolutionEngine2 } from './CivilizationEvolutionEngine2';

/**
 * Strictly READ-ONLY World & Civilization Explorer Read Model (Section 39 & 40).
 * Guaranteed ZERO state mutation and ZERO RNG consumption!
 * Never leaks secret/undiscovered research names (exposes only hiddenResearchCount).
 */
export function buildCivilizationExplorerReadModel(state: GameState): CivilizationExplorerReadModel2 {
  const e2 = state.engine2 as Engine2RuntimeState | undefined;
  const civ = e2?.civilization;
  const worldMonth = state.tick || 0;
  const worldYear = Math.floor(worldMonth / 12) + 1;
  const worldType = state.character.world;

  if (!civ || !e2) {
    const fallbackEra =
      ERA_BY_ID[
        worldType === 'isekai' ? 'ERA_ISE_01_TRADITIONAL_KINGDOMS' : 'ERA_HUN_01_MODERN_WORLD'
      ];
    return {
      worldMonth,
      worldYear,
      worldType,
      worldEra: {
        eraId: fallbackEra.eraId,
        nameTh: fallbackEra.nameTh,
        descriptionTh: fallbackEra.descriptionTh,
        order: fallbackEra.order,
        sustainMonthsProgress: 0,
        nextEraNameTh: null,
        nextEraMissingRequirementsTh: [],
      },
      worldDevelopmentVector: {
        knowledge: 0,
        education: 0,
        science: 0,
        magic: 0,
        technology: 0,
        industry: 0,
        infrastructure: 0,
        healthcare: 0,
        economy: 0,
        institutions: 0,
        communication: 0,
        sustainability: 0,
      },
      currentRegionId: state.world.regions?.[0]?.id || 'reg_capital',
      regions: [],
      knownTechnologies: [],
      hiddenResearchCount: 0,
      activeResearchProjects: [],
      megaprojects: [],
      institutions: [],
      politicalTransitions: [],
      cooperations: [],
      infrastructureAssets: [],
      activeCrises: [],
      worldChronicle: [],
      historicalPeriods: [],
      historicalFigures: [],
      playerLegacy: null,
    };
  }

  const playerActorId = state.character.characterId || state.activeCharacterId || 'player';
  const regionIds = Object.keys(civ.regionalProfilesById);
  const currentRegionId = regionIds[0] || 'reg_capital';

  // Read-only world era inspection (does not mutate civ!)
  const eras = ERA_DEFINITIONS_12.filter((e) => e.worldScope === worldType).sort((a, b) => a.order - b.order);
  const curEra = ERA_BY_ID[civ.profile.worldEraId] || eras[0];
  const nextEra = eras.find((e) => e.order === curEra.order + 1) || null;
  const eligibility = CivilizationEvolutionEngine2.inspectEraEligibility(state, e2);

  const regions = Object.values(civ.regionalProfilesById).map((profile) => {
    const rEra = ERA_BY_ID[profile.currentEraId] || curEra;
    const environment = civ.environmentsByRegionId[profile.regionId] || null;
    const reserves = Object.values(civ.resourceReservesByKey).filter((r) => r.regionId === profile.regionId);
    const operationalInfraCount = Object.values(civ.infrastructureAssetsById).filter(
      (a) =>
        (a.locationId === profile.regionId || a.serviceAreaRegionIds.includes(profile.regionId)) &&
        (a.operationalStatus === 'OPERATIONAL' || a.operationalStatus === 'DEGRADED') &&
        a.operationalCapacity > 0
    ).length;
    const adoptedTechCount = Object.values(civ.techAdoptionsByKey).filter(
      (a) => a.regionId === profile.regionId && a.activeUsage > 0 && a.lifecycleStatus !== 'OBSOLETE'
    ).length;

    return {
      profile: { ...profile, developmentVector: { ...profile.developmentVector } },
      eraNameTh: rEra.nameTh,
      environment: environment ? { ...environment } : null,
      reserves: reserves.map((r) => ({ ...r })),
      operationalInfraCount,
      adoptedTechCount,
    };
  });

  // Only reveal technologies the player/world genuinely knows (strictly hide private/proprietary foreign secrets!)
  const knownTechnologies: CivilizationExplorerReadModel2['knownTechnologies'] = [];
  for (const knowledge of Object.values(civ.techKnowledgeByTechId)) {
    const def = CivilizationContentRegistry2.techById[knowledge.technologyId];
    if (!def) continue;
    const actorDepth: KnowledgeDepthLevel2 | undefined = knowledge.holderActorDepthById[playerActorId];
    const visibleToPlayer =
      knowledge.accessRights === 'PUBLIC' ||
      knowledge.holderRegionIds.includes(currentRegionId) ||
      Boolean(actorDepth) ||
      knowledge.discovererIds.includes(playerActorId);
    if (!visibleToPlayer) continue;

    const regionalAdoption = civ.techAdoptionsByKey[`${currentRegionId}::${knowledge.technologyId}`] || null;
    const adoptionBlockersTh: string[] = [];
    if (def.requiresPostFirstGate && !state.world.firstGateOpened) {
      adoptionBlockersTh.push('ต้องรอเหตุการณ์ First Gate ก่อน');
    }
    if ((state.character.stats.money ?? 0) < def.adoptionRequirements.unitProductionCostMoney) {
      adoptionBlockersTh.push(`ต้องใช้งบอย่างน้อย ${def.adoptionRequirements.unitProductionCostMoney.toLocaleString()}`);
    }
    const reserve = civ.resourceReservesByKey[`${currentRegionId}::${def.adoptionRequirements.unitMaterialKey}`];
    if (!reserve || reserve.remainingQuantity < def.adoptionRequirements.unitMaterialAmount) {
      adoptionBlockersTh.push('วัตถุดิบในภูมิภาคไม่เพียงพอ');
    }

    knownTechnologies.push({
      definition: def,
      knowledge: { ...knowledge },
      regionalAdoption: regionalAdoption ? { ...regionalAdoption } : null,
      actorDepth: actorDepth || 'AWARENESS',
      canAdoptInCurrentRegion: adoptionBlockersTh.length === 0,
      adoptionBlockersTh,
    });
  }

  // Hide proprietary/unobserved NPC secret research projects (show only count, never leak names!)
  const allActiveResearch = Object.values(civ.researchProjectsById).filter((r) => r.status === 'ACTIVE');
  const visibleResearch = allActiveResearch.filter(
    (r) =>
      r.leadActorId === playerActorId ||
      r.leadActorId === 'player' ||
      r.researcherIds.includes(playerActorId) ||
      r.regionId === currentRegionId
  );
  const hiddenResearchCount = Math.max(0, allActiveResearch.length - visibleResearch.length);

  const playerLegacy =
    civ.historicalFiguresByActorId[playerActorId] || civ.historicalFiguresByActorId['player'] || null;

  return {
    worldMonth,
    worldYear,
    worldType,
    worldEra: {
      eraId: curEra.eraId,
      nameTh: curEra.nameTh,
      descriptionTh: curEra.descriptionTh,
      order: curEra.order,
      sustainMonthsProgress: civ.profile.worldEraSustainMonths,
      nextEraNameTh: nextEra ? nextEra.nameTh : null,
      nextEraMissingRequirementsTh: eligibility.missingRequirementsTh,
    },
    worldDevelopmentVector: { ...civ.profile.aggregateDevelopmentVector },
    currentRegionId,
    regions,
    knownTechnologies,
    hiddenResearchCount,
    activeResearchProjects: visibleResearch.map((r) => ({ ...r })),
    megaprojects: Object.values(civ.megaprojectsById).map((m) => ({ ...m })),
    institutions: Object.values(civ.institutionsById).map((i) => ({ ...i })),
    politicalTransitions: Object.values(civ.politicalTransitionsById).sort((a, b) => b.worldMonth - a.worldMonth),
    cooperations: Object.values(civ.cooperationAgreementsById).sort((a, b) => b.signedWorldMonth - a.signedWorldMonth),
    infrastructureAssets: Object.values(civ.infrastructureAssetsById).map((a) => ({ ...a })),
    activeCrises: Object.values(civ.crisesById).filter((c) => c.status !== 'RESOLVED'),
    worldChronicle: [...civ.historicalRecords].sort((a, b) => b.worldMonth - a.worldMonth).slice(0, 60),
    historicalPeriods: Object.values(civ.historicalPeriodsById).sort((a, b) => a.startWorldMonth - b.startWorldMonth),
    historicalFigures: Object.values(civ.historicalFiguresByActorId),
    playerLegacy: playerLegacy ? { ...playerLegacy } : null,
  };
}

/**
 * Developer & Debugging Diagnostics Tools for Phase 11.6 (Section 42).
 * Strictly read-only inspection.
 */
export const CivilizationDeveloperTools2 = {
  buildDiagnosticsReport(state: GameState): CivilizationDiagnosticsReport2 {
    const e2 = state.engine2 as Engine2RuntimeState | undefined;
    const civ = e2?.civilization;
    const contentCheck = validateCivilizationContent();
    const invariantCheck =
      e2 && civ
        ? CivilizationEvolutionEngine2.validateCivilizationInvariants(state, e2)
        : { valid: false, errors: ['CIVILIZATION_NOT_INITIALIZED'] };

    return {
      version: PHASE_11_6_CIVILIZATION_VERSION,
      worldMonth: state.tick || 0,
      counts: {
        eraDefinitions: ERA_DEFINITIONS_12.length,
        technologyDefinitions: TECHNOLOGY_DEFINITIONS_160.length,
        commonTechnologies: TECHNOLOGY_DEFINITIONS_160.filter((t) => t.worldScope === 'common').length,
        isekaiTechnologies: TECHNOLOGY_DEFINITIONS_160.filter((t) => t.worldScope === 'isekai').length,
        hunterTechnologies: TECHNOLOGY_DEFINITIONS_160.filter((t) => t.worldScope === 'hunter').length,
        researchTemplates: CIV_RESEARCH_TEMPLATES_80.length,
        infrastructureDefinitions: INFRASTRUCTURE_DEFINITIONS_60.length,
        megaprojectTemplates: MEGAPROJECT_TEMPLATES_40.length,
        institutionalPaths: INSTITUTIONAL_EVOLUTION_PATHS_40.length,
        adoptionPatterns: TECH_ADOPTION_PATTERNS_60.length,
        environmentalProfiles: ENVIRONMENTAL_RESOURCE_PROFILES_30.length,
        civilizationStorylets: CIV_STORYLET_ARCHETYPES_200.length,
        civilizationStoryArcs: CIV_STORY_ARCS_30.length,
      },
      contentValidation: {
        valid: contentCheck.valid,
        errors: contentCheck.errors,
      },
      runtimeInvariants: invariantCheck,
      discoveredTechCount: civ ? Object.keys(civ.techKnowledgeByTechId).length : 0,
      activeAdoptionsCount: civ
        ? Object.values(civ.techAdoptionsByKey).filter((a) => a.activeUsage > 0).length
        : 0,
      operationalInfraCount: civ
        ? Object.values(civ.infrastructureAssetsById).filter((a) => a.operationalStatus === 'OPERATIONAL').length
        : 0,
      activeMegaprojectsCount: civ
        ? Object.values(civ.megaprojectsById).filter((m) => m.status !== 'COMPLETED' && m.status !== 'TERMINATED').length
        : 0,
      historicalRecordsCount: civ ? civ.historicalRecords.length : 0,
      eraTransitionsCount: civ ? civ.eraTransitionHistory.length : 0,
    };
  },

  inspectTechnologyCausalChain(state: GameState, technologyId: string) {
    const e2 = state.engine2 as Engine2RuntimeState | undefined;
    const civ = e2?.civilization;
    const def = CivilizationContentRegistry2.techById[technologyId] || null;
    const knowledge = civ?.techKnowledgeByTechId[technologyId] || null;
    const adoptions = civ
      ? Object.values(civ.techAdoptionsByKey).filter((a) => a.technologyId === technologyId)
      : [];
    const transfers = civ
      ? Object.values(civ.knowledgeTransfersById).filter((t) => t.technologyId === technologyId)
      : [];
    return {
      technologyId,
      definition: def,
      knowledge,
      adoptions,
      transfers,
    };
  },

  inspectEraEligibility(state: GameState, regionId?: string) {
    const e2 = state.engine2 as Engine2RuntimeState | undefined;
    if (!e2?.civilization) return null;
    return CivilizationEvolutionEngine2.inspectEraEligibility(state, e2, regionId);
  },
};
