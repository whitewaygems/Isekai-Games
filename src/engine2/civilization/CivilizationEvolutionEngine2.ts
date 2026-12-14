import { GameState, WorldType } from '../../types/game';
import {
  CivilizationContributionRole2,
  CivilizationCooperationAgreement2,
  CivilizationCrisisRecord2,
  CivilizationDevelopmentVector2,
  CivilizationDimensionKey2,
  CivilizationProject2,
  CivilizationResearchProject2,
  CivilizationRuntimeState2,
  Engine2RuntimeState,
  EnvironmentalProfile2,
  EraDefinition2,
  EraTierId2,
  EraTransitionRecord2,
  HistoricalContributionEntry2,
  HistoricalFigureLegacyRecord2,
  HistoricalInstitution2,
  HistoricalPeriod2,
  HistoricalRecord2,
  InfrastructureAsset2,
  InfrastructureCategory2,
  KnowledgeAccessRights2,
  KnowledgeDepthLevel2,
  KnowledgeDiffusionTransferRecord2,
  PHASE_11_6_CIVILIZATION_VERSION,
  PoliticalTransitionRecord2,
  RegionalDevelopmentProfile2,
  ResourceReserve2,
  TechnologyAdoptionRecord2,
  TechnologyDefinition2,
  TechnologyKnowledgeRecord2,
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
} from '../packs/CivilizationTechnologyPack';

const ALL_DIMENSIONS: CivilizationDimensionKey2[] = [
  'knowledge',
  'education',
  'science',
  'magic',
  'technology',
  'industry',
  'infrastructure',
  'healthcare',
  'economy',
  'institutions',
  'communication',
  'sustainability',
];

const DEPTH_ORDER: KnowledgeDepthLevel2[] = [
  'AWARENESS',
  'DOCUMENT_ACCESS',
  'THEORY_UNDERSTOOD',
  'APPLIED_CAPABILITY',
  'REPRODUCTION_CAPABLE',
];

const RESOURCE_NAMES_TH: Record<string, string> = {
  res_grain: 'ธัญพืชและเสบียงอาหาร',
  res_timber: 'ไม้แปรรูปและทรัพยากรป่าไม้',
  res_iron: 'แร่เหล็กและโลหะอุตสาหกรรม',
  res_goods: 'วัสดุสำเร็จรูปและชิ้นส่วนทั่วไป',
  res_mana_crystal: 'ผลึกมานาและแร่เวทมนตร์',
  res_microchip: 'ชิ้นส่วนอิเล็กทรอนิกส์และเซนเซอร์',
  res_gate_core: 'แกนอีเธอร์และวัสดุจากเกต',
};

const REGION_SPECIALIZATIONS: Array<{ focus: string; roleTh: string }> = [
  { focus: 'EDUCATION_RESEARCH', roleTh: 'ศูนย์กลางการศึกษาและสถาบันวิจัย' },
  { focus: 'TRADE_LOGISTICS', roleTh: 'มหานครการค้าและชุมทางคมนาคม' },
  { focus: 'INDUSTRY_CRAFT', roleTh: 'เขตอุตสาหกรรมและการผลิตเฉพาะทาง' },
  { focus: 'AGRICULTURE_ECOLOGY', roleTh: 'อู่ข้าวอู่น้ำและเขตเกษตรกรรมยั่งยืน' },
  { focus: 'FRONTIER_EXTRACTION', roleTh: 'เขตทรัพยากรและแนวหน้าการสำรวจ' },
];

export interface CivilizationOperationResult2 {
  ok: boolean;
  reason?: string;
  recordId?: string;
  entityId?: string;
  summaryTh: string;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function zeroVector(): CivilizationDevelopmentVector2 {
  return {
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
  };
}

function nextId(civ: CivilizationRuntimeState2, prefix: string): string {
  civ.nextSequence += 1;
  return `${prefix}_${civ.nextSequence}`;
}

function depthIndex(d: KnowledgeDepthLevel2 | undefined): number {
  if (!d) return -1;
  return DEPTH_ORDER.indexOf(d);
}

function getWorldEras(world: WorldType): EraDefinition2[] {
  return ERA_DEFINITIONS_12.filter((e) => e.worldScope === world).sort((a, b) => a.order - b.order);
}

function getSeasonFromMonth(worldMonth: number): EnvironmentalProfile2['currentSeason'] {
  const m = ((worldMonth % 12) + 12) % 12;
  if (m < 3) return 'SPRING';
  if (m < 6) return 'SUMMER';
  if (m < 9) return 'AUTUMN';
  return 'WINTER';
}

function getPlayerActorId(state: GameState): string {
  return state.character.characterId || state.activeCharacterId || 'player';
}

function getActorDisplayName(state: GameState, e2: Engine2RuntimeState, actorId: string): string {
  const playerId = getPlayerActorId(state);
  if (actorId === 'player' || actorId === playerId) {
    return state.character.name || 'ตัวละครหลัก';
  }
  const legacyNpc = state.npcs?.find((n) => n.id === actorId);
  if (legacyNpc) return legacyNpc.name;
  const org = e2.multiScaleWorld?.organizationsById?.[actorId];
  if (org) return org.nameTh;
  return actorId;
}

function getCurrentPlayerRegionId(state: GameState, civ: CivilizationRuntimeState2): string {
  const regionIds = Object.keys(civ.regionalProfilesById);
  if (regionIds.length === 0) return 'reg_capital';
  const cur = state.world.regions?.[0]?.id;
  if (cur && civ.regionalProfilesById[cur]) return cur;
  if (cur && civ.regionalProfilesById[`loc_${cur}`]) return `loc_${cur}`;
  return regionIds[0];
}

function getResourceReserve(
  civ: CivilizationRuntimeState2,
  regionId: string,
  resourceKey: string
): ResourceReserve2 | null {
  const direct = civ.resourceReservesByKey[`${regionId}::${resourceKey}`];
  if (direct) return direct;
  // Fallback to any region's reserve for that key only when explicitly checking global trade
  return null;
}

function checkMaterialAvailability(
  civ: CivilizationRuntimeState2,
  regionId: string,
  requiredMaterials: Record<string, number>
): { ok: boolean; missingKey?: string; needed?: number; available?: number } {
  for (const [key, qty] of Object.entries(requiredMaterials)) {
    if (qty <= 0) continue;
    const reserve = getResourceReserve(civ, regionId, key);
    const available = reserve ? reserve.remainingQuantity : 0;
    if (available < qty) {
      return { ok: false, missingKey: key, needed: qty, available };
    }
  }
  return { ok: true };
}

function consumeRegionalMaterials(
  civ: CivilizationRuntimeState2,
  regionId: string,
  requiredMaterials: Record<string, number>
): boolean {
  const check = checkMaterialAvailability(civ, regionId, requiredMaterials);
  if (!check.ok) return false;
  for (const [key, qty] of Object.entries(requiredMaterials)) {
    if (qty <= 0) continue;
    const reserve = getResourceReserve(civ, regionId, key);
    if (!reserve) return false;
    reserve.remainingQuantity = Math.max(0, reserve.remainingQuantity - qty);
    reserve.extractedTotal += qty;
    reserve.consumedTotal += qty;
  }
  return true;
}

function hasOperationalFacilityInRegion(
  civ: CivilizationRuntimeState2,
  regionId: string,
  category: InfrastructureCategory2
): boolean {
  return Object.values(civ.infrastructureAssetsById).some(
    (asset) =>
      asset.category === category &&
      (asset.locationId === regionId || asset.serviceAreaRegionIds.includes(regionId)) &&
      (asset.operationalStatus === 'OPERATIONAL' || asset.operationalStatus === 'DEGRADED') &&
      asset.operationalCapacity > 0
  );
}

function isTechPrerequisitesSatisfied(
  civ: CivilizationRuntimeState2,
  tech: TechnologyDefinition2,
  regionId?: string
): boolean {
  const isKnown = (tid: string): boolean => {
    const rec = civ.techKnowledgeByTechId[tid];
    if (!rec) return false;
    if (rec.lifecycleStatus === 'LOST_KNOWLEDGE' || rec.lifecycleStatus === 'CONCEPT') return false;
    if (regionId && rec.accessRights === 'PROPRIETARY' && !rec.holderRegionIds.includes(regionId)) {
      return false;
    }
    return true;
  };
  const primaryOk = tech.prerequisiteTechnologyIds.every(isKnown);
  if (primaryOk) return true;
  if (tech.alternativePrerequisiteGroups && tech.alternativePrerequisiteGroups.length > 0) {
    return tech.alternativePrerequisiteGroups.some((group) => group.every(isKnown));
  }
  return false;
}

function appendHistoricalRecord(
  civ: CivilizationRuntimeState2,
  worldMonth: number,
  params: Omit<HistoricalRecord2, 'recordId' | 'worldId' | 'worldMonth' | 'historicalPeriodId'>
): HistoricalRecord2 {
  const rec: HistoricalRecord2 = {
    recordId: nextId(civ, 'hist'),
    worldId: civ.profile.worldId,
    worldMonth,
    historicalPeriodId: civ.profile.currentHistoricalPeriodId,
    ...params,
  };
  civ.historicalRecords.push(rec);
  const period = civ.historicalPeriodsById[civ.profile.currentHistoricalPeriodId];
  if (period) {
    period.definingEventsCount += 1;
  }
  // Keep in-memory historicalRecords bounded for 1,000-year sims without losing milestone/era records
  if (civ.historicalRecords.length > 240) {
    const critical = civ.historicalRecords.filter(
      (r) =>
        r.eventType === 'ERA_TRANSITION' ||
        r.eventType === 'WORLD_CRISIS' ||
        r.eventType === 'RECOVERY' ||
        r.eventType === 'POLITICAL_TRANSITION' ||
        r.eventType === 'HISTORICAL_LEGACY'
    );
    const recent = civ.historicalRecords.slice(-140);
    const seen = new Set<string>();
    const merged: HistoricalRecord2[] = [];
    for (const r of [...critical.slice(-80), ...recent]) {
      if (!seen.has(r.recordId)) {
        seen.add(r.recordId);
        merged.push(r);
      }
    }
    civ.historicalRecords = merged.sort((a, b) => a.worldMonth - b.worldMonth);
  }
  return rec;
}

function upsertHistoricalFigureContribution(
  state: GameState,
  e2: Engine2RuntimeState,
  civ: CivilizationRuntimeState2,
  entry: HistoricalContributionEntry2,
  opts?: {
    discoveredTechId?: string;
    foundedInstitutionId?: string;
    completedMegaprojectId?: string;
  }
): void {
  let fig = civ.historicalFiguresByActorId[entry.actorId];
  if (!fig) {
    const isPlayer = entry.actorId === 'player' || entry.actorId === getPlayerActorId(state);
    fig = {
      actorId: entry.actorId,
      actorNameTh: entry.actorNameTh || getActorDisplayName(state, e2, entry.actorId),
      isAlive: isPlayer ? state.character.alive : true,
      verifiedContributions: [],
      foundedInstitutionIds: [],
      discoveredTechnologyIds: [],
      completedMegaprojectIds: [],
      recognitionLevel: 'LOCAL_RECORD',
      summaryTh: 'บุคคลที่มีส่วนร่วมบันทึกไว้ในประวัติศาสตร์โลกตามหลักฐานจริง',
    };
    civ.historicalFiguresByActorId[entry.actorId] = fig;
  }
  fig.verifiedContributions.push(entry);
  if (fig.verifiedContributions.length > 60) {
    fig.verifiedContributions = fig.verifiedContributions.slice(-60);
  }
  if (opts?.discoveredTechId && !fig.discoveredTechnologyIds.includes(opts.discoveredTechId)) {
    fig.discoveredTechnologyIds.push(opts.discoveredTechId);
  }
  if (opts?.foundedInstitutionId && !fig.foundedInstitutionIds.includes(opts.foundedInstitutionId)) {
    fig.foundedInstitutionIds.push(opts.foundedInstitutionId);
  }
  if (opts?.completedMegaprojectId && !fig.completedMegaprojectIds.includes(opts.completedMegaprojectId)) {
    fig.completedMegaprojectIds.push(opts.completedMegaprojectId);
  }
  const score =
    fig.verifiedContributions.length +
    fig.discoveredTechnologyIds.length * 3 +
    fig.completedMegaprojectIds.length * 4 +
    fig.foundedInstitutionIds.length * 3;
  if (score >= 16) fig.recognitionLevel = 'HISTORICAL_LANDMARK';
  else if (score >= 9) fig.recognitionLevel = 'NATIONAL_PIONEER';
  else if (score >= 4) fig.recognitionLevel = 'REGIONAL_SCHOLAR';
  else fig.recognitionLevel = 'LOCAL_RECORD';

  fig.summaryTh = `มีบันทึกผลงานที่ตรวจสอบได้ ${fig.verifiedContributions.length} รายการ (ค้นพบเทคโนโลยี ${fig.discoveredTechnologyIds.length}, โครงการใหญ่ ${fig.completedMegaprojectIds.length})`;
}

function checkEraEligibilityForRegion(
  state: GameState,
  civ: CivilizationRuntimeState2,
  regionId: string,
  era: EraDefinition2
): { eligible: boolean; missingTh: string[] } {
  const missingTh: string[] = [];
  if (era.requiresPostFirstGate && !state.world.firstGateOpened) {
    missingTh.push('ยังไม่เกิดเหตุการณ์ First Gate ในโลกนี้');
  }
  const region = civ.regionalProfilesById[regionId];
  if (!region) {
    return { eligible: false, missingTh: ['ไม่พบข้อมูลภูมิภาค'] };
  }

  // Required specific technologies known in this region (or globally public)
  for (const reqTechId of era.requiredTechnologies) {
    const k = civ.techKnowledgeByTechId[reqTechId];
    const hasRegionKnowledge =
      k &&
      k.lifecycleStatus !== 'LOST_KNOWLEDGE' &&
      k.lifecycleStatus !== 'CONCEPT' &&
      (k.accessRights === 'PUBLIC' || k.holderRegionIds.includes(regionId));
    if (!hasRegionKnowledge) {
      const def = CivilizationContentRegistry2.techById[reqTechId];
      missingTh.push(`ขาดองค์ความรู้เทคโนโลยี: ${def?.nameTh ?? reqTechId}`);
    }
  }

  // Discovered technologies count visible to this region
  const regionKnownCount = Object.values(civ.techKnowledgeByTechId).filter(
    (k) =>
      k.lifecycleStatus !== 'LOST_KNOWLEDGE' &&
      k.lifecycleStatus !== 'CONCEPT' &&
      (k.accessRights === 'PUBLIC' || k.holderRegionIds.includes(regionId))
  ).length;
  if (regionKnownCount < era.minDiscoveredTechCount) {
    missingTh.push(`เทคโนโลยีที่รับรู้ในภูมิภาค ${regionKnownCount}/${era.minDiscoveredTechCount}`);
  }

  // Adoption conditions
  const regionAdoptions = Object.values(civ.techAdoptionsByKey).filter(
    (a) => a.regionId === regionId && a.activeUsage > 0 && a.lifecycleStatus !== 'OBSOLETE'
  );
  if (regionAdoptions.length < era.requiredAdoptionConditions.minAdoptedTechCount) {
    missingTh.push(
      `เทคโนโลยีที่ใช้งานจริง ${regionAdoptions.length}/${era.requiredAdoptionConditions.minAdoptedTechCount}`
    );
  }
  const avgAdoptionPct =
    regionAdoptions.length > 0
      ? regionAdoptions.reduce((acc, a) => acc + (a.activeUsage / Math.max(1, a.eligibleCapacity)) * 100, 0) /
        regionAdoptions.length
      : 0;
  if (avgAdoptionPct < era.requiredAdoptionConditions.minAverageAdoptionPct) {
    missingTh.push(
      `อัตราการใช้งานเฉลี่ย ${Math.round(avgAdoptionPct)}%/${era.requiredAdoptionConditions.minAverageAdoptionPct}%`
    );
  }

  // Operational institutions
  const activeInsts = Object.values(civ.institutionsById).filter(
    (inst) => inst.regionId === regionId && inst.serviceActive && inst.lifecycleStatus !== 'CLOSED' && inst.lifecycleStatus !== 'SUSPENDED'
  );
  if (activeInsts.length < era.requiredInstitutionalConditions.minOperationalInstitutions) {
    missingTh.push(
      `สถาบันที่เปิดทำการจริง ${activeInsts.length}/${era.requiredInstitutionalConditions.minOperationalInstitutions}`
    );
  }
  for (const reqType of era.requiredInstitutionalConditions.requiredInstitutionTypes) {
    if (!activeInsts.some((i) => i.institutionType === reqType)) {
      missingTh.push(`ขาดสถาบันประเภท ${reqType} ที่เปิดดำเนินการจริง`);
    }
  }

  // Operational infrastructure
  const opInfra = Object.values(civ.infrastructureAssetsById).filter(
    (inf) =>
      (inf.locationId === regionId || inf.serviceAreaRegionIds.includes(regionId)) &&
      (inf.operationalStatus === 'OPERATIONAL' || inf.operationalStatus === 'DEGRADED') &&
      inf.operationalCapacity > 0
  );
  if (opInfra.length < era.requiredInfrastructure.minOperationalAssets) {
    missingTh.push(
      `โครงสร้างพื้นฐานพร้อมใช้งาน ${opInfra.length}/${era.requiredInfrastructure.minOperationalAssets}`
    );
  }
  for (const reqCat of era.requiredInfrastructure.requiredCategories) {
    if (!opInfra.some((inf) => inf.category === reqCat)) {
      missingTh.push(`ขาดโครงสร้างพื้นฐานกลุ่ม ${reqCat} ที่เปิดใช้งานแล้ว`);
    }
  }

  // Development thresholds
  for (const [dim, minVal] of Object.entries(era.developmentThresholds)) {
    const val = region.developmentVector[dim as CivilizationDimensionKey2] ?? 0;
    if (typeof minVal === 'number' && val < minVal) {
      missingTh.push(`ดัชนี ${dim} (${Math.round(val)}/${minVal})`);
    }
  }

  return { eligible: missingTh.length === 0, missingTh };
}

function checkEraEligibilityForWorld(
  state: GameState,
  civ: CivilizationRuntimeState2,
  era: EraDefinition2
): { eligible: boolean; missingTh: string[] } {
  const missingTh: string[] = [];
  if (era.requiresPostFirstGate && !state.world.firstGateOpened) {
    missingTh.push('ยังไม่เกิดเหตุการณ์ First Gate ในโลกนี้');
  }
  // Special case: Hunter Era 2 (First Gate Era) activates immediately once First Gate opens
  if (era.eraId === 'ERA_HUN_02_FIRST_GATE' && state.world.firstGateOpened) {
    return { eligible: true, missingTh: [] };
  }

  const regions = Object.values(civ.regionalProfilesById);
  const readyRegions = regions.filter((r) => {
    const rEra = ERA_BY_ID[r.currentEraId];
    return rEra && rEra.order >= era.order;
  });
  const requiredRegionCount = Math.max(1, Math.ceil(regions.length * 0.5));
  if (readyRegions.length < requiredRegionCount) {
    missingTh.push(
      `ภูมิภาคที่พร้อมสู่ยุคนี้ ${readyRegions.length}/${requiredRegionCount} แห่ง`
    );
  }

  for (const [dim, minVal] of Object.entries(era.developmentThresholds)) {
    const val = civ.profile.aggregateDevelopmentVector[dim as CivilizationDimensionKey2] ?? 0;
    const worldFloor = typeof minVal === 'number' ? Math.max(0, minVal - 4) : 0;
    if (val < worldFloor) {
      missingTh.push(`ค่าเฉลี่ยโลก ${dim} (${Math.round(val)}/${worldFloor})`);
    }
  }

  return { eligible: missingTh.length === 0, missingTh };
}

export const CivilizationEvolutionEngine2 = {
  /**
   * Idempotent initialization and safe 11.5.0 -> 11.6.0 migration.
   * Never resets existing saves, never fabricates fake history, never modifies First Gate month.
   */
  ensureCivilizationState(state: GameState, e2: Engine2RuntimeState): CivilizationRuntimeState2 {
    if (e2.civilization && e2.civilization.version === PHASE_11_6_CIVILIZATION_VERSION) {
      return e2.civilization;
    }

    const worldType: WorldType = state.character.world;
    const worldMonth = state.tick || 0;
    const isLegacyMigration = Boolean(e2.civilization) || worldMonth > 0;
    const initialEraId: EraTierId2 =
      worldType === 'isekai'
        ? 'ERA_ISE_01_TRADITIONAL_KINGDOMS'
        : state.world.firstGateOpened
        ? 'ERA_HUN_02_FIRST_GATE'
        : 'ERA_HUN_01_MODERN_WORLD';

    const initialEra = ERA_BY_ID[initialEraId];
    const worldId = `world_${worldType}_${state.seed || 1}`;
    const periodId = 'period_1';

    const civ: CivilizationRuntimeState2 = {
      version: PHASE_11_6_CIVILIZATION_VERSION,
      profile: {
        worldId,
        worldType,
        worldEraId: initialEraId,
        worldEraSustainMonths: 0,
        aggregateDevelopmentVector: zeroVector(),
        currentHistoricalPeriodId: periodId,
        activeMainStoryEraModTh: initialEra.nameTh,
        lastQuarterlyTickMonth: worldMonth,
        lastYearlyTickMonth: worldMonth,
        lastLongTermTickMonth: worldMonth,
      },
      regionalProfilesById: {},
      eraTransitionHistory: [],
      techKnowledgeByTechId: {},
      techAdoptionsByKey: {},
      researchProjectsById: {},
      knowledgeTransfersById: {},
      infrastructureAssetsById: {},
      megaprojectsById: {},
      institutionsById: {},
      politicalTransitionsById: {},
      cooperationAgreementsById: {},
      environmentsByRegionId: {},
      resourceReservesByKey: {},
      crisesById: {},
      historicalPeriodsById: {
        [periodId]: {
          periodId,
          worldId,
          eraId: initialEraId,
          nameTh: initialEra.nameTh,
          startWorldMonth: worldMonth,
          definingEventsCount: 0,
          summaryTh: initialEra.descriptionTh,
        },
      },
      historicalRecords: [],
      milestones: [],
      historicalFiguresByActorId: {},
      itemVersionSnapshotsById: {},
      nextSequence: 10,
    };

    // Gather canonical regions from existing world state (never duplicate!)
    const sourceRegions: Array<{ id: string; nameTh: string; basePop: number }> = [];
    if (state.world.regions && state.world.regions.length > 0) {
      for (const r of state.world.regions) {
        const settlementPop =
          e2.multiScaleWorld?.aggregatePopulationBySettlement?.[`loc_${r.id}`] ??
          e2.multiScaleWorld?.aggregatePopulationBySettlement?.[r.id] ??
          4200;
        sourceRegions.push({ id: r.id, nameTh: r.name, basePop: Math.max(500, Math.round(settlementPop)) });
      }
    } else if (e2.multiScaleWorld && Object.keys(e2.multiScaleWorld.locationsById).length > 0) {
      for (const loc of Object.values(e2.multiScaleWorld.locationsById)) {
        const pop =
          e2.multiScaleWorld.aggregatePopulationBySettlement?.[loc.locationId] ?? 4200;
        sourceRegions.push({ id: loc.regionKey || loc.locationId, nameTh: loc.nameTh, basePop: Math.max(500, Math.round(pop)) });
      }
    } else {
      sourceRegions.push(
        { id: 'reg_capital', nameTh: worldType === 'isekai' ? 'นครหลวงอาณาจักร' : 'เขตมหานครศูนย์กลาง', basePop: 8500 },
        { id: 'reg_port', nameTh: worldType === 'isekai' ? 'เมืองท่าการค้า' : 'เขตท่าเรือโลจิสติกส์', basePop: 5200 },
        { id: 'reg_highland', nameTh: worldType === 'isekai' ? 'เมืองเหมืองและหอช่าง' : 'นิคมอุตสาหกรรมเทคโนโลยี', basePop: 4100 },
        { id: 'reg_valley', nameTh: worldType === 'isekai' ? 'ที่ราบเกษตรกรรม' : 'เขตเกษตรกรรมและลุ่มน้ำ', basePop: 4800 }
      );
    }

    const matchingEnvProfiles = ENVIRONMENTAL_RESOURCE_PROFILES_30.filter(
      (p) => p.worldScope === worldType || p.worldScope === 'common'
    );

    const commonKeys =
      worldType === 'isekai'
        ? ['res_grain', 'res_timber', 'res_iron', 'res_goods', 'res_mana_crystal']
        : ['res_grain', 'res_timber', 'res_iron', 'res_goods', 'res_microchip', 'res_gate_core'];

    sourceRegions.forEach((reg, idx) => {
      const spec = REGION_SPECIALIZATIONS[idx % REGION_SPECIALIZATIONS.length];
      const envDef = matchingEnvProfiles[idx % matchingEnvProfiles.length];

      civ.regionalProfilesById[reg.id] = {
        regionId: reg.id,
        regionNameTh: reg.nameTh,
        specializationFocus: spec.focus,
        currentEraId: initialEraId,
        eraSustainCounterMonths: 0,
        declineSustainCounterMonths: 0,
        developmentVector: zeroVector(),
        populationVerifiedTotal: reg.basePop,
        populationBirthsTotal: 0,
        populationDeathsTotal: 0,
        populationNetMigrationTotal: 0,
        settlementRoleTh: spec.roleTh,
        nameHistoryTh: [{ worldMonth, nameTh: reg.nameTh, recordId: 'init_origin' }],
        dirty: true,
        lastComputedWorldMonth: worldMonth,
      };

      civ.environmentsByRegionId[reg.id] = {
        regionId: reg.id,
        profileDefId: envDef.profileId,
        climateLabelTh: envDef.nameTh,
        currentSeason: getSeasonFromMonth(worldMonth),
        waterAvailability: envDef.waterBase,
        soilProductivity: envDef.soilBase,
        ecosystemCondition: envDef.ecosystemBase,
        environmentalPressure: 18 + (idx % 3) * 6,
        hazardExposure: envDef.hazardBase,
        agricultureModifier: 1.0,
        transportModifier: 1.0,
        lastUpdatedWorldMonth: worldMonth,
      };

      // Seed 4-class resource reserves per region with real physical caps
      for (const rk of commonKeys) {
        const key = `${reg.id}::${rk}`;
        const isPrimary = rk === envDef.primaryResourceKey;
        const classification =
          rk === 'res_gate_core'
            ? 'GENERATED_BY_WORLD_RULE'
            : rk === 'res_iron'
            ? 'NON_RENEWABLE'
            : rk === 'res_goods' || rk === 'res_microchip'
            ? 'RECOVERABLE'
            : 'RENEWABLE';

        const initQty =
          rk === 'res_gate_core'
            ? state.world.firstGateOpened
              ? 180
              : 0
            : isPrimary
            ? envDef.initialReserveQty
            : rk === 'res_mana_crystal'
            ? 420 + (idx % 3) * 140
            : 520 + (idx % 3) * 120;

        const maxCap = Math.max(initQty, isPrimary ? envDef.maxReserveCap : 1100);
        const monthlyRegen =
          classification === 'RENEWABLE'
            ? isPrimary
              ? envDef.monthlyRegenRate
              : rk === 'res_mana_crystal'
              ? 10
              : 16
            : classification === 'RECOVERABLE'
            ? 6
            : 0;
        const recyclingRate =
          classification === 'RECOVERABLE'
            ? 0.5
            : classification === 'NON_RENEWABLE'
            ? 0.42
            : rk === 'res_gate_core'
            ? 0.48
            : 0.2;

        civ.resourceReservesByKey[key] = {
          reserveId: nextId(civ, 'res'),
          regionId: reg.id,
          resourceKey: rk,
          resourceNameTh: RESOURCE_NAMES_TH[rk] ?? rk,
          classification,
          initialQuantity: initQty,
          remainingQuantity: initQty,
          maxCapacity: maxCap,
          extractedTotal: 0,
          consumedTotal: 0,
          regeneratedTotal: 0,
          recycledTotal: 0,
          transferredOutTotal: 0,
          transferredInTotal: 0,
          lostTotal: 0,
          monthlyRegenRate: monthlyRegen,
          recyclingRate,
        };
      }

      // Baseline operational institutions (distinct per region specialization)
      const instId = nextId(civ, 'inst');
      const instType: HistoricalInstitution2['institutionType'] =
        idx === 0
          ? worldType === 'isekai'
            ? 'MAGIC_ACADEMY'
            : 'EDUCATION'
          : idx === 1
          ? 'FINANCE'
          : idx === 2
          ? 'GUILD'
          : 'HEALTHCARE';
      civ.institutionsById[instId] = {
        institutionId: instId,
        nameTh:
          idx === 0
            ? worldType === 'isekai'
              ? `หอศึกษาและศาสตร์เวทแห่ง${reg.nameTh}`
              : `มหาวิทยาลัยกลางแห่ง${reg.nameTh}`
            : idx === 1
            ? `สมาคมพาณิชย์และการคลัง${reg.nameTh}`
            : idx === 2
            ? `สภาช่างฝีมือและอุตสาหกรรม${reg.nameTh}`
            : `สถานพยาบาลสาธารณะ${reg.nameTh}`,
        regionId: reg.id,
        institutionType: instType,
        founderIds: ['historical_founders'],
        foundedWorldMonth: 0,
        lifecycleStatus: 'OPERATING',
        tier: idx === 0 ? 2 : 1,
        staffCount: idx === 0 ? 32 : 18,
        fundingReserve: idx === 0 ? 45000 : 25000,
        studentOrClientCapacity: idx === 0 ? 260 : 140,
        adoptedCurriculumTechIds: [],
        serviceActive: true,
        achievementHistoryTh: ['เปิดดำเนินการพื้นฐานตามประวัติศาสตร์ภูมิภาค'],
      };

      // Baseline operational infrastructure (2-3 per region, strictly OPERATIONAL, anchored to regional specialization)
      const baseInfraDefs = INFRASTRUCTURE_DEFINITIONS_60.filter(
        (d) => d.worldScope === 'common' && d.requiredTechnologyIds.length === 0
      );
      const eduDef = INFRASTRUCTURE_DEFINITIONS_60.find((d) => d.worldScope === 'common' && d.category === 'EDUCATIONAL_FACILITY');
      const resDef = INFRASTRUCTURE_DEFINITIONS_60.find((d) => d.worldScope === 'common' && d.category === 'RESEARCH_FACILITY');
      const prodDef = INFRASTRUCTURE_DEFINITIONS_60.find((d) => d.worldScope === 'common' && d.category === 'PRODUCTION_FACILITY');
      const chosenDefs = [
        idx === 0 || idx === 1 ? eduDef || baseInfraDefs[0] : baseInfraDefs[idx % baseInfraDefs.length],
        idx === 0 ? resDef || baseInfraDefs[1] : idx === 2 ? prodDef || baseInfraDefs[2] : baseInfraDefs[(idx + 2) % baseInfraDefs.length],
      ];
      for (const def of chosenDefs) {
        if (!def) continue;
        const infId = nextId(civ, 'inf');
        civ.infrastructureAssetsById[infId] = {
          infrastructureId: infId,
          definitionId: def.definitionId,
          category: def.category,
          nameTh: `${def.nameTh} (${reg.nameTh})`,
          locationId: reg.id,
          ownerId: instId,
          operatorId: instId,
          capacity: def.baseCapacity,
          operationalCapacity: def.baseCapacity,
          operationalStatus: 'OPERATIONAL',
          condition: 86,
          maintenanceCostMoney: def.monthlyMaintenanceMoney,
          lastMaintainedWorldMonth: worldMonth,
          serviceAreaRegionIds: [reg.id],
          connectedAssetIds: [],
          builtWorldMonth: 0,
        };
      }
    });

    // Seed baseline Tier-1 Common Knowledge (no prerequisites) as historical public knowledge
    const baselineTechIds =
      worldType === 'hunter'
        ? [
            'tech_com_01_empirical_archiving',
            'tech_com_05_crop_rotation_irrigation',
            'tech_com_20_double_entry_accounting',
          ]
        : ['tech_com_01_empirical_archiving', 'tech_com_05_crop_rotation_irrigation'];

    const firstRegionId = sourceRegions[0]?.id ?? 'reg_capital';
    for (const tid of baselineTechIds) {
      const def = CivilizationContentRegistry2.techById[tid];
      if (!def) continue;
      civ.techKnowledgeByTechId[tid] = {
        knowledgeRecordId: nextId(civ, 'know'),
        technologyId: tid,
        technologyVersion: def.version,
        discovererIds: ['historical_predecessors'],
        originRegionId: firstRegionId,
        discoveredWorldMonth: 0,
        lifecycleStatus: 'ESTABLISHED',
        accessRights: 'PUBLIC',
        holderRegionIds: sourceRegions.map((r) => r.id),
        holderOrganizationIds: [],
        holderActorDepthById: {},
        independentDiscoveryOrigins: [],
        preservationMediums: ['TEXT_ARCHIVE', 'INSTITUTION_CURRICULUM'],
        isLegacyUnknownOrigin: isLegacyMigration,
      };
      // Modest baseline adoption in capital region only (maintains regional asymmetry!)
      const adoptKey = `${firstRegionId}::${tid}`;
      civ.techAdoptionsByKey[adoptKey] = {
        adoptionId: nextId(civ, 'adopt'),
        technologyId: tid,
        technologyVersion: def.version,
        regionId: firstRegionId,
        eligibleCapacity: 100,
        installedCapacity: worldType === 'hunter' ? 35 : 22,
        operationalCapacity: worldType === 'hunter' ? 35 : 22,
        activeUsage: worldType === 'hunter' ? 28 : 18,
        maintenanceState: 'ADEQUATE',
        lifecycleStatus: 'ESTABLISHED',
        productionTransactionsCount: 1,
        lastUpdatedWorldMonth: worldMonth,
        adoptionHistory: [
          {
            worldMonth,
            deltaInstalled: worldType === 'hunter' ? 35 : 22,
            operationalCapacity: worldType === 'hunter' ? 35 : 22,
            reasonTh: 'รากฐานเทคโนโลยีดั้งเดิมของภูมิภาค',
          },
        ],
      };
    }

    e2.civilization = civ;
    this.recomputeRegionalAndWorldDevelopment(state, e2);
    return civ;
  },

  /**
   * Recomputes 12-dimension CivilizationDevelopmentVector2 strictly from real underlying entities.
   */
  recomputeRegionalAndWorldDevelopment(state: GameState, e2: Engine2RuntimeState): void {
    const civ = e2.civilization;
    if (!civ) return;

    const worldMonth = state.tick || 0;
    const isHunter = state.character.world === 'hunter';
    const regions = Object.values(civ.regionalProfilesById);
    const agg = zeroVector();

    for (const reg of regions) {
      const vec = zeroVector();
      const regInsts = Object.values(civ.institutionsById).filter(
        (i) => i.regionId === reg.regionId && i.serviceActive && i.lifecycleStatus !== 'CLOSED' && i.lifecycleStatus !== 'SUSPENDED'
      );
      const regInfra = Object.values(civ.infrastructureAssetsById).filter(
        (a) =>
          (a.locationId === reg.regionId || a.serviceAreaRegionIds.includes(reg.regionId)) &&
          (a.operationalStatus === 'OPERATIONAL' || a.operationalStatus === 'DEGRADED') &&
          a.operationalCapacity > 0
      );
      const regAdoptions = Object.values(civ.techAdoptionsByKey).filter(
        (a) => a.regionId === reg.regionId && a.activeUsage > 0 && a.lifecycleStatus !== 'OBSOLETE'
      );
      const regKnownTechs = Object.values(civ.techKnowledgeByTechId).filter(
        (k) =>
          k.lifecycleStatus !== 'LOST_KNOWLEDGE' &&
          k.lifecycleStatus !== 'CONCEPT' &&
          (k.accessRights === 'PUBLIC' || k.holderRegionIds.includes(reg.regionId))
      );
      const env = civ.environmentsByRegionId[reg.regionId];
      const regReserves = Object.values(civ.resourceReservesByKey).filter((r) => r.regionId === reg.regionId);
      const activeCrises = Object.values(civ.crisesById).filter(
        (c) => c.status !== 'RESOLVED' && c.affectedRegionIds.includes(reg.regionId)
      );

      // Baseline real anchor from world setting (modern Hunter starts higher on modern infra/sci than medieval Isekai)
      const baselineSci = isHunter ? 24 : 8;
      const baselineMagic = isHunter ? (state.world.firstGateOpened ? 10 : 0) : 14;
      const baselineEdu = isHunter ? 22 : 10;
      const baselineHealth = isHunter ? 22 : 10;
      const baselineComm = isHunter ? 24 : 8;

      vec.knowledge = clamp(
        10 + regKnownTechs.length * 4.2 + regInsts.filter((i) => i.institutionType === 'EDUCATION' || i.institutionType === 'RESEARCH' || i.institutionType === 'MAGIC_ACADEMY').length * 6,
        0,
        100
      );
      vec.education = clamp(
        baselineEdu +
          regInsts.filter((i) => i.institutionType === 'EDUCATION' || i.institutionType === 'MAGIC_ACADEMY').reduce((s, i) => s + i.tier * 7, 0) +
          regInfra.filter((a) => a.category === 'EDUCATIONAL_FACILITY').reduce((s, a) => s + Math.min(12, a.operationalCapacity * 0.08), 0),
        0,
        100
      );
      vec.science = clamp(
        baselineSci +
          regKnownTechs.filter((k) => {
            const d = CivilizationContentRegistry2.techById[k.technologyId];
            return d && (d.domainTags.includes('DIMENSIONAL_SCIENCE') || d.domainTags.includes('ENGINEERING') || d.domainTags.includes('MATERIALS') || d.domainTags.includes('KNOWLEDGE'));
          }).length * 5.2 +
          regInfra.filter((a) => a.category === 'RESEARCH_FACILITY').length * 9,
        0,
        100
      );
      vec.magic = clamp(
        baselineMagic +
          regKnownTechs.filter((k) => {
            const d = CivilizationContentRegistry2.techById[k.technologyId];
            return d && (d.domainTags.includes('MAGIC_ARCANE') || d.domainTags.includes('ENCHANTMENT') || d.domainTags.includes('MANA_INFRA') || d.domainTags.includes('DIMENSIONAL_SCIENCE'));
          }).length * 5.5 +
          regInfra.filter((a) => a.category === 'MAGICAL_INFRASTRUCTURE' || a.category === 'GATE_MONITORING_FACILITY').length * 10 +
          regInsts.filter((i) => i.institutionType === 'MAGIC_ACADEMY' || i.institutionType === 'HUNTER_BUREAU').reduce((s, i) => s + i.tier * 6, 0),
        0,
        100
      );
      vec.technology = clamp(
        (isHunter ? 20 : 8) +
          regAdoptions.reduce((s, a) => s + Math.min(9, (a.activeUsage / Math.max(1, a.eligibleCapacity)) * 12), 0),
        0,
        100
      );
      vec.industry = clamp(
        (isHunter ? 18 : 9) +
          regInfra.filter((a) => a.category === 'PRODUCTION_FACILITY' || a.category === 'ENERGY_SYSTEM' || a.category === 'WAREHOUSE').reduce((s, a) => s + Math.min(14, a.operationalCapacity * 0.08), 0) +
          regAdoptions.filter((a) => {
            const d = CivilizationContentRegistry2.techById[a.technologyId];
            return d && (d.domainTags.includes('MANUFACTURING') || d.domainTags.includes('ENERGY') || d.domainTags.includes('MATERIALS'));
          }).length * 7,
        0,
        100
      );
      vec.infrastructure = clamp(
        regInfra.reduce((s, a) => s + (a.condition / 100) * 11, 0),
        0,
        100
      );
      vec.healthcare = clamp(
        baselineHealth +
          regInsts.filter((i) => i.institutionType === 'HEALTHCARE').reduce((s, i) => s + i.tier * 9, 0) +
          regInfra.filter((a) => a.category === 'HEALTHCARE_FACILITY' || a.category === 'WATER_SYSTEM').length * 8 +
          regAdoptions.filter((a) => CivilizationContentRegistry2.techById[a.technologyId]?.domainTags.includes('MEDICINE')).length * 6,
        0,
        100
      );
      vec.economy = clamp(
        (isHunter ? 22 : 14) +
          regInsts.reduce((s, i) => s + Math.min(8, i.fundingReserve / 12000), 0) +
          regAdoptions.length * 4 +
          regInfra.filter((a) => a.category === 'TRANSPORTATION_ROUTE' || a.category === 'PORT_HUB' || a.category === 'ROAD_BRIDGE' || a.category === 'PUBLIC_TRANSIT').length * 7,
        0,
        100
      );
      vec.institutions = clamp(
        regInsts.reduce((s, i) => s + i.tier * 9 + Math.min(5, i.staffCount / 15), 0),
        0,
        100
      );
      vec.communication = clamp(
        baselineComm +
          regInfra.filter((a) => a.category === 'COMMUNICATION_SYSTEM' || a.category === 'PUBLIC_TRANSIT').length * 14 +
          regAdoptions.filter((a) => CivilizationContentRegistry2.techById[a.technologyId]?.domainTags.includes('COMMUNICATION')).length * 9,
        0,
        100
      );

      const reserveHealth =
        regReserves.length > 0
          ? regReserves.reduce((s, r) => s + (r.maxCapacity > 0 ? r.remainingQuantity / r.maxCapacity : 1), 0) / regReserves.length
          : 0.7;
      const envEco = env ? (env.ecosystemCondition + env.waterAvailability) / 2 : 65;
      const ecoTechBonus =
        regAdoptions.filter((a) => CivilizationContentRegistry2.techById[a.technologyId]?.domainTags.includes('ECOLOGY')).length * 7;
      vec.sustainability = clamp(envEco * 0.55 + reserveHealth * 35 + ecoTechBonus, 0, 100);

      // Crisis penalty on affected regions
      if (activeCrises.length > 0) {
        const penalty = Math.min(28, activeCrises.reduce((s, c) => s + c.severity * 0.22, 0));
        vec.economy = clamp(vec.economy - penalty, 0, 100);
        vec.infrastructure = clamp(vec.infrastructure - penalty * 0.6, 0, 100);
        vec.sustainability = clamp(vec.sustainability - penalty * 0.4, 0, 100);
      }

      for (const d of ALL_DIMENSIONS) {
        vec[d] = Math.round(vec[d] * 10) / 10;
        agg[d] += vec[d];
      }

      reg.developmentVector = vec;
      reg.dirty = false;
      reg.lastComputedWorldMonth = worldMonth;
    }

    if (regions.length > 0) {
      for (const d of ALL_DIMENSIONS) {
        agg[d] = Math.round((agg[d] / regions.length) * 10) / 10;
      }
    }
    civ.profile.aggregateDevelopmentVector = agg;
  },

  /**
   * Evaluates each region independently and updates World Era with hysteresis (sustainMonths).
   * NEVER auto-unlocks technologies from Era label; supports decline & recovery.
   */
  evaluateRegionalAndWorldEras(state: GameState, e2: Engine2RuntimeState): EraTransitionRecord2[] {
    const civ = e2.civilization;
    if (!civ) return [];
    const worldMonth = state.tick || 0;
    const eras = getWorldEras(state.character.world);
    const transitions: EraTransitionRecord2[] = [];

    for (const reg of Object.values(civ.regionalProfilesById)) {
      const curEra = ERA_BY_ID[reg.currentEraId] || eras[0];
      const nextEra = eras.find((e) => e.order === curEra.order + 1);
      const prevEra = eras.find((e) => e.order === curEra.order - 1);

      // 1. Check advancement with sustain hysteresis
      if (nextEra) {
        const check = checkEraEligibilityForRegion(state, civ, reg.regionId, nextEra);
        if (check.eligible) {
          if (reg.pendingEraCandidateId === nextEra.eraId) {
            reg.eraSustainCounterMonths += 1;
          } else {
            reg.pendingEraCandidateId = nextEra.eraId;
            reg.eraSustainCounterMonths = 1;
          }
          if (reg.eraSustainCounterMonths >= nextEra.sustainMonths) {
            const rec: EraTransitionRecord2 = {
              transitionId: nextId(civ, 'eratx'),
              scope: 'REGION',
              targetId: reg.regionId,
              fromEraId: curEra.eraId,
              toEraId: nextEra.eraId,
              direction: 'ADVANCE',
              worldMonth,
              sustainMonthsVerified: reg.eraSustainCounterMonths,
              evidenceSummaryTh: `ภูมิภาค ${reg.regionNameTh} ผ่านเกณฑ์พัฒนาต่อเนื่อง ${reg.eraSustainCounterMonths} เดือน เข้าสู่ ${nextEra.nameTh}`,
              supportingTechIds: [...nextEra.requiredTechnologies],
              supportingInfrastructureIds: Object.values(civ.infrastructureAssetsById)
                .filter((a) => a.locationId === reg.regionId && a.operationalStatus === 'OPERATIONAL')
                .slice(0, 4)
                .map((a) => a.infrastructureId),
              originRecordIds: [],
            };
            reg.currentEraId = nextEra.eraId;
            reg.eraSustainCounterMonths = 0;
            reg.pendingEraCandidateId = undefined;
            reg.declineSustainCounterMonths = 0;
            civ.eraTransitionHistory.push(rec);
            transitions.push(rec);
            const hRec = appendHistoricalRecord(civ, worldMonth, {
              eventType: 'ERA_TRANSITION',
              titleTh: `${reg.regionNameTh} ก้าวเข้าสู่${nextEra.nameTh}`,
              summaryTh: rec.evidenceSummaryTh,
              regionIds: [reg.regionId],
              participantIds: [],
              organizationIds: [],
              originRecordIds: [rec.transitionId],
              actualStateChanges: [`region_era:${reg.regionId}:${curEra.eraId}->${nextEra.eraId}`],
              contributionRecords: [],
              visibilityScope: 'REGIONAL',
            });
            civ.milestones.push({
              milestoneId: nextId(civ, 'cmls'),
              worldMonth,
              regionId: reg.regionId,
              category: 'ERA',
              titleTh: hRec.titleTh,
              originRecordId: hRec.recordId,
            });
          }
        } else {
          reg.eraSustainCounterMonths = 0;
          reg.pendingEraCandidateId = undefined;
        }
      }

      // 2. Check genuine decline/regression (never before Era 2; Hunter never regresses below Era 2 once First Gate opened)
      if (prevEra && !(state.character.world === 'hunter' && curEra.eraId === 'ERA_HUN_02_FIRST_GATE' && state.world.firstGateOpened)) {
        const regInfra = Object.values(civ.infrastructureAssetsById).filter((a) => a.locationId === reg.regionId);
        const degradedCount = regInfra.filter(
          (a) => a.operationalStatus === 'DEGRADED' || a.operationalStatus === 'SUSPENDED' || a.operationalStatus === 'DESTROYED'
        ).length;
        const degradedRatio = regInfra.length > 0 ? degradedCount / regInfra.length : 0;
        const avgDev = ALL_DIMENSIONS.reduce((s, d) => s + reg.developmentVector[d], 0) / ALL_DIMENSIONS.length;
        const underFloor =
          avgDev < curEra.regressionRules.minDevelopmentFloor ||
          degradedRatio > curEra.regressionRules.maxDegradedInfraRatio;

        if (underFloor) {
          reg.declineSustainCounterMonths += 1;
          if (reg.declineSustainCounterMonths >= curEra.regressionRules.sustainDeclineMonths) {
            const rec: EraTransitionRecord2 = {
              transitionId: nextId(civ, 'eratx'),
              scope: 'REGION',
              targetId: reg.regionId,
              fromEraId: curEra.eraId,
              toEraId: prevEra.eraId,
              direction: 'REGRESSION',
              worldMonth,
              sustainMonthsVerified: reg.declineSustainCounterMonths,
              evidenceSummaryTh: `โครงสร้างพื้นฐานและขีดความสามารถใน ${reg.regionNameTh} ถดถอยต่อเนื่อง ${reg.declineSustainCounterMonths} เดือน`,
              supportingTechIds: [],
              supportingInfrastructureIds: [],
              originRecordIds: [],
            };
            reg.currentEraId = prevEra.eraId;
            reg.declineSustainCounterMonths = 0;
            civ.eraTransitionHistory.push(rec);
            transitions.push(rec);
            appendHistoricalRecord(civ, worldMonth, {
              eventType: 'ERA_TRANSITION',
              titleTh: `${reg.regionNameTh} ถดถอยสู่${prevEra.nameTh}`,
              summaryTh: rec.evidenceSummaryTh,
              regionIds: [reg.regionId],
              participantIds: [],
              organizationIds: [],
              originRecordIds: [rec.transitionId],
              actualStateChanges: [`region_era_regress:${reg.regionId}:${curEra.eraId}->${prevEra.eraId}`],
              contributionRecords: [],
              visibilityScope: 'REGIONAL',
            });
          }
        } else {
          reg.declineSustainCounterMonths = 0;
        }
      }
    }

    // 3. Evaluate World Era independently (does NOT force unready regions!)
    const curWorldEra = ERA_BY_ID[civ.profile.worldEraId] || eras[0];
    const nextWorldEra = eras.find((e) => e.order === curWorldEra.order + 1);
    if (nextWorldEra) {
      const worldCheck = checkEraEligibilityForWorld(state, civ, nextWorldEra);
      if (worldCheck.eligible) {
        if (civ.profile.pendingWorldEraCandidateId === nextWorldEra.eraId) {
          civ.profile.worldEraSustainMonths += 1;
        } else {
          civ.profile.pendingWorldEraCandidateId = nextWorldEra.eraId;
          civ.profile.worldEraSustainMonths = 1;
        }
        const neededSustain = nextWorldEra.eraId === 'ERA_HUN_02_FIRST_GATE' ? 1 : nextWorldEra.sustainMonths;
        if (civ.profile.worldEraSustainMonths >= neededSustain) {
          const prevPeriod = civ.historicalPeriodsById[civ.profile.currentHistoricalPeriodId];
          if (prevPeriod && prevPeriod.endWorldMonth === undefined) {
            prevPeriod.endWorldMonth = worldMonth;
          }
          const newPeriodId = nextId(civ, 'period');
          civ.historicalPeriodsById[newPeriodId] = {
            periodId: newPeriodId,
            worldId: civ.profile.worldId,
            eraId: nextWorldEra.eraId,
            nameTh: nextWorldEra.nameTh,
            startWorldMonth: worldMonth,
            definingEventsCount: 1,
            summaryTh: nextWorldEra.descriptionTh,
          };
          civ.profile.currentHistoricalPeriodId = newPeriodId;
          civ.profile.worldEraId = nextWorldEra.eraId;
          civ.profile.worldEraSustainMonths = 0;
          civ.profile.pendingWorldEraCandidateId = undefined;
          civ.profile.activeMainStoryEraModTh = nextWorldEra.nameTh;

          const rec: EraTransitionRecord2 = {
            transitionId: nextId(civ, 'eratx'),
            scope: 'WORLD',
            targetId: civ.profile.worldId,
            fromEraId: curWorldEra.eraId,
            toEraId: nextWorldEra.eraId,
            direction: 'ADVANCE',
            worldMonth,
            sustainMonthsVerified: neededSustain,
            evidenceSummaryTh: `โลกก้าวเข้าสู่ ${nextWorldEra.nameTh} จากพัฒนาการจริงของภูมิภาคและสถาบัน`,
            supportingTechIds: [...nextWorldEra.requiredTechnologies],
            supportingInfrastructureIds: [],
            originRecordIds: [],
          };
          civ.eraTransitionHistory.push(rec);
          transitions.push(rec);
          const hRec = appendHistoricalRecord(civ, worldMonth, {
            eventType: 'ERA_TRANSITION',
            titleTh: `โลกเข้าสู่${nextWorldEra.nameTh}`,
            summaryTh: rec.evidenceSummaryTh,
            regionIds: Object.keys(civ.regionalProfilesById),
            participantIds: [],
            organizationIds: [],
            originRecordIds: [rec.transitionId],
            actualStateChanges: [`world_era:${curWorldEra.eraId}->${nextWorldEra.eraId}`],
            contributionRecords: [],
            visibilityScope: 'WORLD',
          });
          civ.milestones.push({
            milestoneId: nextId(civ, 'cmls'),
            worldMonth,
            category: 'ERA',
            titleTh: hRec.titleTh,
            originRecordId: hRec.recordId,
          });
        }
      } else {
        civ.profile.worldEraSustainMonths = 0;
        civ.profile.pendingWorldEraCandidateId = undefined;
      }
    }

    return transitions;
  },

  /**
   * Starts a genuine Civilization Research Project with strict prerequisite, facility, budget, and material checks.
   */
  startCivilizationResearch(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      templateId?: string;
      targetTechnologyId?: string;
      regionId?: string;
      organizationId?: string;
      leadActorId?: string;
      researcherIds?: string[];
    }
  ): CivilizationOperationResult2 {
    const civ = this.ensureCivilizationState(state, e2);
    const worldMonth = state.tick || 0;
    const regionId = params.regionId && civ.regionalProfilesById[params.regionId]
      ? params.regionId
      : getCurrentPlayerRegionId(state, civ);
    const playerActorId = getPlayerActorId(state);
    const leadActorId = params.leadActorId || playerActorId;
    const isPlayerLead = leadActorId === 'player' || leadActorId === playerActorId;

    const template =
      (params.templateId ? CivilizationContentRegistry2.researchById[params.templateId] : undefined) ||
      (params.targetTechnologyId
        ? CIV_RESEARCH_TEMPLATES_80.find((r) => r.targetTechnologyId === params.targetTechnologyId)
        : undefined);
    const tech =
      (params.targetTechnologyId ? CivilizationContentRegistry2.techById[params.targetTechnologyId] : undefined) ||
      (template?.targetTechnologyId ? CivilizationContentRegistry2.techById[template.targetTechnologyId] : undefined);

    if (!template && !tech) {
      return { ok: false, reason: 'UNKNOWN_RESEARCH_TARGET', summaryTh: 'ไม่พบหัวข้อวิจัยหรือเทคโนโลยีเป้าหมาย' };
    }

    const worldScope = tech?.worldScope ?? template!.worldScope;
    if (worldScope !== 'common' && worldScope !== state.character.world) {
      return { ok: false, reason: 'WORLD_SCOPE_MISMATCH', summaryTh: 'เทคโนโลยีนี้ไม่สอดคล้องกับโลกปัจจุบัน' };
    }

    const requiresPostFirstGate = Boolean(tech?.requiresPostFirstGate || template?.requiresPostFirstGate);
    if (requiresPostFirstGate && !state.world.firstGateOpened) {
      return { ok: false, reason: 'REQUIRES_POST_FIRST_GATE', summaryTh: 'ไม่สามารถวิจัยเทคโนโลยีหลัง First Gate ก่อนเหตุการณ์ First Gate เกิดขึ้นได้' };
    }

    if (tech && !isTechPrerequisitesSatisfied(civ, tech, regionId)) {
      return { ok: false, reason: 'MISSING_PREREQUISITES', summaryTh: `ยังขาดเทคโนโลยีพื้นฐานก่อนวิจัย ${tech.nameTh}` };
    }

    // Check required facilities in region
    const reqFacilities = tech?.requiredFacilities ?? template?.requiredFacilities ?? [];
    for (const fac of reqFacilities) {
      if (!hasOperationalFacilityInRegion(civ, regionId, fac)) {
        return {
          ok: false,
          reason: `MISSING_FACILITY:${fac}`,
          summaryTh: `ภูมิภาคยังไม่มีโครงสร้างพื้นฐานกลุ่ม ${fac} ที่เปิดใช้งานจริง`,
        };
      }
    }

    // Check intelligence requirement when player leads
    const minInt = template?.requiredMinInt ?? 10;
    if (isPlayerLead && (state.character.stats.int ?? 0) < minInt) {
      return {
        ok: false,
        reason: 'INSUFFICIENT_INTELLIGENCE',
        summaryTh: `ต้องมีสติปัญญาอย่างน้อย ${minInt} เพื่อนำโครงการวิจัยนี้`,
      };
    }

    const budgetRequired = template?.requiredBudgetMoney ?? Math.max(1200, (tech?.adoptionRequirements.unitProductionCostMoney ?? 800) * 3);
    const initialCommit = Math.round(budgetRequired * 0.35);
    const materialsRequired = template?.requiredMaterials ?? tech?.requiredResources ?? { res_timber: 12 };

    // Deduct real money from player or institution
    if (isPlayerLead) {
      if ((state.character.stats.money ?? 0) < initialCommit) {
        return {
          ok: false,
          reason: 'INSUFFICIENT_FUNDS',
          summaryTh: `งบประมาณเริ่มต้นไม่พอ (ต้องการ ${initialCommit.toLocaleString()} แต่มี ${Math.floor(state.character.stats.money ?? 0).toLocaleString()})`,
        };
      }
    } else if (params.organizationId && civ.institutionsById[params.organizationId]) {
      const inst = civ.institutionsById[params.organizationId];
      if (!inst.serviceActive || inst.fundingReserve < initialCommit) {
        return { ok: false, reason: 'INSTITUTION_INSUFFICIENT_FUNDS', summaryTh: 'สถาบันมีงบประมาณวิจัยไม่เพียงพอ' };
      }
    }

    // Deduct real materials from regional reserves (zero free materials!)
    if (!consumeRegionalMaterials(civ, regionId, materialsRequired)) {
      return { ok: false, reason: 'INSUFFICIENT_MATERIALS', summaryTh: 'ทรัพยากรวัตถุดิบในภูมิภาคไม่พอสำหรับโครงการวิจัยนี้' };
    }

    if (isPlayerLead) {
      state.character.stats.money = Math.max(0, state.character.stats.money - initialCommit);
    } else if (params.organizationId && civ.institutionsById[params.organizationId]) {
      civ.institutionsById[params.organizationId].fundingReserve = Math.max(
        0,
        civ.institutionsById[params.organizationId].fundingReserve - initialCommit
      );
    }

    const projectId = nextId(civ, 'civres');
    const project: CivilizationResearchProject2 = {
      projectId,
      templateId: template?.templateId ?? tech!.researchTemplateId,
      targetTechnologyId: tech?.technologyId,
      regionId,
      organizationId: params.organizationId,
      leadActorId,
      researcherIds: Array.from(new Set([leadActorId, ...(params.researcherIds || [])])),
      titleTh: template?.titleTh ?? `วิจัย${tech!.nameTh}`,
      researchQuestionTh: template?.researchQuestionTh ?? `ตรวจสอบและพัฒนา ${tech!.nameTh} ให้ใช้งานได้จริง`,
      worldScope,
      stage: 'RESEARCHING',
      progressPercent: 10,
      monthsSpent: 0,
      targetMonths: template?.targetMonths ?? 6,
      budgetSpent: initialCommit,
      budgetRequired,
      materialsAllocated: { ...materialsRequired },
      experimentCount: 0,
      failureLessonsTh: [],
      startedWorldMonth: worldMonth,
      status: 'ACTIVE',
      originRecordIds: [projectId],
    };

    civ.researchProjectsById[projectId] = project;
    return {
      ok: true,
      entityId: projectId,
      summaryTh: `เริ่มโครงการวิจัย "${project.titleTh}" ด้วยงบประมาณเริ่มต้น ${initialCommit.toLocaleString()}`,
    };
  },

  /**
   * Advances a research project with genuine experimentation, budget burn, and honest failure possibility.
   */
  advanceCivilizationResearch(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      projectId: string;
      effortUnits?: number;
      forceOutcome?: 'AUTO' | 'FAIL_EXPERIMENT' | 'VALIDATE';
      rngRoll?: number;
    }
  ): CivilizationOperationResult2 {
    const civ = this.ensureCivilizationState(state, e2);
    const worldMonth = state.tick || 0;
    const proj = civ.researchProjectsById[params.projectId];
    if (!proj) return { ok: false, reason: 'PROJECT_NOT_FOUND', summaryTh: 'ไม่พบโครงการวิจัย' };
    if (proj.status !== 'ACTIVE') {
      return { ok: false, reason: 'PROJECT_NOT_ACTIVE', summaryTh: 'โครงการวิจัยนี้ไม่ได้อยู่ในสถานะดำเนินการ' };
    }

    const isPlayerLead = proj.leadActorId === 'player' || proj.leadActorId === getPlayerActorId(state);
    const stepCost = Math.max(150, Math.round((proj.budgetRequired * 0.65) / Math.max(1, proj.targetMonths)));

    if (isPlayerLead) {
      if ((state.character.stats.money ?? 0) < stepCost) {
        return { ok: false, reason: 'INSUFFICIENT_FUNDS', summaryTh: 'งบประมาณไม่เพียงพอสำหรับดำเนินการวิจัยต่อ' };
      }
      state.character.stats.money = Math.max(0, state.character.stats.money - stepCost);
    } else if (proj.organizationId && civ.institutionsById[proj.organizationId]) {
      const inst = civ.institutionsById[proj.organizationId];
      if (inst.fundingReserve < stepCost) {
        proj.status = 'SUSPENDED';
        proj.stage = 'SUSPENDED';
        return { ok: false, reason: 'INSTITUTION_FUNDS_EXHAUSTED', summaryTh: 'สถาบันขาดงบประมาณ โครงการวิจัยถูกพักไว้ชั่วคราว' };
      }
      inst.fundingReserve -= stepCost;
    }

    proj.budgetSpent += stepCost;
    proj.monthsSpent += 1;
    proj.experimentCount += 1;

    const template = CivilizationContentRegistry2.researchById[proj.templateId];
    const baseChance = template?.baseSuccessChance ?? 0.65;
    const roll = params.rngRoll ?? ((worldMonth * 37 + proj.experimentCount * 19 + civ.nextSequence * 13) % 100) / 100;

    // Honest research failure path (grants zero free technology!)
    if (params.forceOutcome === 'FAIL_EXPERIMENT' || (params.forceOutcome !== 'VALIDATE' && roll > baseChance + 0.28)) {
      const lesson = `การทดลองครั้งที่ ${proj.experimentCount}: พบข้อจำกัดเชิงเทคนิคและบันทึกเป็นบทเรียน (ไม่ได้รับเทคโนโลยีฟรี)`;
      proj.failureLessonsTh.push(lesson);
      if (params.forceOutcome === 'FAIL_EXPERIMENT' && proj.monthsSpent >= Math.max(2, proj.targetMonths)) {
        proj.status = 'FAILED';
        proj.stage = 'FAILED';
        proj.completedWorldMonth = worldMonth;
        return { ok: true, entityId: proj.projectId, summaryTh: `โครงการ "${proj.titleTh}" ล้มเหลวอย่างมีเหตุผลและบันทึกบทเรียนไว้แล้ว` };
      }
      proj.progressPercent = clamp(proj.progressPercent + 6, 0, 95);
      return { ok: true, entityId: proj.projectId, summaryTh: lesson };
    }

    const stepGain = Math.max(12, Math.round((100 / Math.max(1, proj.targetMonths)) * (params.effortUnits ?? 1)));
    proj.progressPercent = clamp(proj.progressPercent + stepGain, 0, 100);
    if (proj.progressPercent >= 70 && proj.stage === 'RESEARCHING') {
      proj.stage = 'PROTOTYPE';
    }

    if (proj.progressPercent >= 100 || params.forceOutcome === 'VALIDATE') {
      proj.progressPercent = 100;
      proj.stage = 'VALIDATED';
      proj.status = 'COMPLETED';
      proj.completedWorldMonth = worldMonth;

      const techId = proj.targetTechnologyId;
      let recordId: string | undefined;
      if (techId && CivilizationContentRegistry2.techById[techId]) {
        const def = CivilizationContentRegistry2.techById[techId];
        const existing = civ.techKnowledgeByTechId[techId];
        const leadName = getActorDisplayName(state, e2, proj.leadActorId);

        if (!existing) {
          const knowRec: TechnologyKnowledgeRecord2 = {
            knowledgeRecordId: nextId(civ, 'know'),
            technologyId: techId,
            technologyVersion: def.version,
            discovererIds: [proj.leadActorId],
            discovererOrganizationId: proj.organizationId,
            originRegionId: proj.regionId,
            discoveredWorldMonth: worldMonth,
            lifecycleStatus: 'AVAILABLE_FOR_PRODUCTION',
            accessRights: proj.organizationId ? 'INSTITUTIONAL' : 'PUBLIC',
            holderRegionIds: [proj.regionId],
            holderOrganizationIds: proj.organizationId ? [proj.organizationId] : [],
            holderActorDepthById: {
              [proj.leadActorId]: 'REPRODUCTION_CAPABLE',
            },
            independentDiscoveryOrigins: [
              {
                originId: proj.projectId,
                discovererId: proj.leadActorId,
                regionId: proj.regionId,
                worldMonth,
                rewardClaimed: true,
              },
            ],
            preservationMediums: ['TEXT_ARCHIVE', 'LIVING_SCHOLARS'],
          };
          civ.techKnowledgeByTechId[techId] = knowRec;
          const hRec = appendHistoricalRecord(civ, worldMonth, {
            eventType: 'TECHNOLOGY_DISCOVERY',
            titleTh: `ค้นพบและพิสูจน์เทคโนโลยี: ${def.nameTh}`,
            summaryTh: `${leadName} วิจัย ${def.nameTh} สำเร็จในภูมิภาค ${civ.regionalProfilesById[proj.regionId]?.regionNameTh ?? proj.regionId}`,
            regionIds: [proj.regionId],
            participantIds: [...proj.researcherIds],
            organizationIds: proj.organizationId ? [proj.organizationId] : [],
            originRecordIds: [proj.projectId, knowRec.knowledgeRecordId],
            actualStateChanges: [`tech_discovered:${techId}`],
            contributionRecords: [
              {
                actorId: proj.leadActorId,
                actorNameTh: leadName,
                role: 'RESEARCHER',
                verifiedRecordId: proj.projectId,
                worldMonth,
                detailTh: `นำการวิจัย ${def.nameTh} จนผ่านการพิสูจน์`,
              },
            ],
            visibilityScope: 'REGIONAL',
          });
          recordId = hRec.recordId;
          civ.milestones.push({
            milestoneId: nextId(civ, 'cmls'),
            worldMonth,
            regionId: proj.regionId,
            category: 'TECHNOLOGY',
            titleTh: hRec.titleTh,
            originRecordId: hRec.recordId,
          });
          upsertHistoricalFigureContribution(
            state,
            e2,
            civ,
            {
              actorId: proj.leadActorId,
              actorNameTh: leadName,
              role: 'RESEARCHER',
              verifiedRecordId: proj.projectId,
              worldMonth,
              detailTh: `ค้นพบเทคโนโลยี ${def.nameTh}`,
            },
            { discoveredTechId: techId }
          );
        } else {
          // Independent discovery: tracked separately, NEVER grants duplicate first-discovery reward!
          if (!existing.holderRegionIds.includes(proj.regionId)) {
            existing.holderRegionIds.push(proj.regionId);
          }
          existing.holderActorDepthById[proj.leadActorId] = 'REPRODUCTION_CAPABLE';
          existing.independentDiscoveryOrigins.push({
            originId: proj.projectId,
            discovererId: proj.leadActorId,
            regionId: proj.regionId,
            worldMonth,
            rewardClaimed: false, // Prevents duplicate discovery reward exploit
          });
          const hRec = appendHistoricalRecord(civ, worldMonth, {
            eventType: 'TECHNOLOGY_DISCOVERY',
            titleTh: `การค้นพบอิสระซ้ำ: ${def.nameTh}`,
            summaryTh: `${leadName} พัฒนาและพิสูจน์ ${def.nameTh} ได้เองใน ${civ.regionalProfilesById[proj.regionId]?.regionNameTh ?? proj.regionId} (แยกแหล่งที่มาอิสระ)`,
            regionIds: [proj.regionId],
            participantIds: [...proj.researcherIds],
            organizationIds: proj.organizationId ? [proj.organizationId] : [],
            originRecordIds: [proj.projectId, existing.knowledgeRecordId],
            actualStateChanges: [`tech_independent_discovery:${techId}:${proj.regionId}`],
            contributionRecords: [
              {
                actorId: proj.leadActorId,
                actorNameTh: leadName,
                role: 'CO_RESEARCHER',
                verifiedRecordId: proj.projectId,
                worldMonth,
                detailTh: `พิสูจน์เทคโนโลยี ${def.nameTh} แบบอิสระ`,
              },
            ],
            visibilityScope: 'REGIONAL',
          });
          recordId = hRec.recordId;
          upsertHistoricalFigureContribution(state, e2, civ, {
            actorId: proj.leadActorId,
            actorNameTh: leadName,
            role: 'CO_RESEARCHER',
            verifiedRecordId: proj.projectId,
            worldMonth,
            detailTh: `พิสูจน์เทคโนโลยี ${def.nameTh} แบบอิสระ`,
          });
        }
      }

      if (civ.regionalProfilesById[proj.regionId]) {
        civ.regionalProfilesById[proj.regionId].dirty = true;
      }
      this.recomputeRegionalAndWorldDevelopment(state, e2);
      return {
        ok: true,
        entityId: proj.projectId,
        recordId,
        summaryTh: `โครงการวิจัย "${proj.titleTh}" เสร็จสมบูรณ์และผ่านการตรวจสอบ`,
      };
    }

    return {
      ok: true,
      entityId: proj.projectId,
      summaryTh: `ความคืบหน้าโครงการวิจัย "${proj.titleTh}" อยู่ที่ ${proj.progressPercent}%`,
    };
  },

  /**
   * Knowledge Diffusion & Transfer: enforces accessRights and NEVER grants free mastery (masteryGrantedDirectly === 0).
   */
  transferTechnologyKnowledge(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      technologyId: string;
      sourceOwnerId: string;
      recipientId: string;
      recipientType: 'ACTOR' | 'ORGANIZATION' | 'REGION';
      channelId: KnowledgeDiffusionTransferRecord2['channelId'];
      targetDepth?: KnowledgeDepthLevel2;
      licenseAuthorized?: boolean;
    }
  ): CivilizationOperationResult2 {
    const civ = this.ensureCivilizationState(state, e2);
    const worldMonth = state.tick || 0;
    const knowledge = civ.techKnowledgeByTechId[params.technologyId];
    if (!knowledge) {
      return { ok: false, reason: 'KNOWLEDGE_NOT_FOUND', summaryTh: 'ไม่พบบันทึกความรู้ของเทคโนโลยีนี้' };
    }

    // Enforce access rights strictly
    const isProprietary = knowledge.accessRights === 'PROPRIETARY';
    const isAuthorizedSource =
      knowledge.discovererIds.includes(params.sourceOwnerId) ||
      knowledge.discovererOrganizationId === params.sourceOwnerId;
    if (isProprietary && !isAuthorizedSource && !params.licenseAuthorized) {
      const rejId = nextId(civ, 'kdiff');
      civ.knowledgeTransfersById[rejId] = {
        transferId: rejId,
        knowledgeId: knowledge.knowledgeRecordId,
        technologyId: params.technologyId,
        sourceOwnerId: params.sourceOwnerId,
        recipientId: params.recipientId,
        recipientType: params.recipientType,
        channelId: params.channelId,
        accessRights: knowledge.accessRights,
        grantedDepth: 'AWARENESS',
        masteryGrantedDirectly: 0,
        startWorldMonth: worldMonth,
        completionWorldMonth: worldMonth,
        status: 'REJECTED',
        originRecordIds: [knowledge.knowledgeRecordId],
      };
      return {
        ok: false,
        reason: 'PROPRIETARY_ACCESS_DENIED',
        entityId: rejId,
        summaryTh: 'ถูกปฏิเสธการถ่ายทอดความรู้เนื่องจากเป็นความลับเฉพาะสิทธิ์ที่ไม่ได้รับอนุญาต',
      };
    }

    // Channel determines maximum depth transferred (never free skill mastery!)
    const channelMaxDepth: Record<KnowledgeDiffusionTransferRecord2['channelId'], KnowledgeDepthLevel2> = {
      BOOKS: 'DOCUMENT_ACCESS',
      ACADEMIC_PUBLICATION: 'THEORY_UNDERSTOOD',
      COMMUNICATION_NETWORK: 'DOCUMENT_ACCESS',
      TRADE: 'AWARENESS',
      MIGRATION: 'THEORY_UNDERSTOOD',
      TEACHING: 'THEORY_UNDERSTOOD',
      APPRENTICESHIP: 'APPLIED_CAPABILITY',
      COLLABORATION: 'APPLIED_CAPABILITY',
      RESEARCH_INSTITUTION: 'REPRODUCTION_CAPABLE',
      LICENSING: 'REPRODUCTION_CAPABLE',
    };
    const maxDepth = channelMaxDepth[params.channelId] || 'DOCUMENT_ACCESS';
    const grantedDepth =
      params.targetDepth && depthIndex(params.targetDepth) <= depthIndex(maxDepth)
        ? params.targetDepth
        : maxDepth;

    if (params.recipientType === 'REGION') {
      if (!knowledge.holderRegionIds.includes(params.recipientId)) {
        knowledge.holderRegionIds.push(params.recipientId);
      }
      if (civ.regionalProfilesById[params.recipientId]) {
        civ.regionalProfilesById[params.recipientId].dirty = true;
      }
    } else if (params.recipientType === 'ORGANIZATION') {
      if (!knowledge.holderOrganizationIds.includes(params.recipientId)) {
        knowledge.holderOrganizationIds.push(params.recipientId);
      }
      const inst = civ.institutionsById[params.recipientId];
      if (inst && !inst.adoptedCurriculumTechIds.includes(params.technologyId)) {
        inst.adoptedCurriculumTechIds.push(params.technologyId);
      }
    } else {
      const prevDepth = knowledge.holderActorDepthById[params.recipientId];
      if (depthIndex(grantedDepth) > depthIndex(prevDepth)) {
        knowledge.holderActorDepthById[params.recipientId] = grantedDepth;
      }
    }

    if (params.channelId === 'ACADEMIC_PUBLICATION' || params.channelId === 'BOOKS') {
      if (knowledge.accessRights === 'PROPRIETARY' && isAuthorizedSource) {
        knowledge.accessRights = 'PUBLIC';
      }
      if (!knowledge.preservationMediums.includes('TEXT_ARCHIVE')) {
        knowledge.preservationMediums.push('TEXT_ARCHIVE');
      }
    }

    const transferId = nextId(civ, 'kdiff');
    civ.knowledgeTransfersById[transferId] = {
      transferId,
      knowledgeId: knowledge.knowledgeRecordId,
      technologyId: params.technologyId,
      sourceOwnerId: params.sourceOwnerId,
      recipientId: params.recipientId,
      recipientType: params.recipientType,
      channelId: params.channelId,
      accessRights: knowledge.accessRights,
      grantedDepth,
      masteryGrantedDirectly: 0, // Strictly zero free mastery!
      startWorldMonth: worldMonth,
      completionWorldMonth: worldMonth,
      status: 'COMPLETED',
      originRecordIds: [knowledge.knowledgeRecordId],
    };

    this.recomputeRegionalAndWorldDevelopment(state, e2);
    return {
      ok: true,
      entityId: transferId,
      summaryTh: `ถ่ายทอดความรู้เทคโนโลยีผ่าน ${params.channelId} ระดับ ${grantedDepth} เรียบร้อย (ต้องฝึกและผลิตใช้งานจริงต่อเอง)`,
    };
  },

  /**
   * Real regional Technology Adoption: requires knowledge access, production capacity, real money, and real materials.
   * Never auto-upgrades existing older manufactured items.
   */
  adoptRegionalTechnology(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      technologyId: string;
      regionId?: string;
      organizationId?: string;
      unitsToInstall: number;
      actorId?: string;
      manufactureItemId?: string;
    }
  ): CivilizationOperationResult2 {
    const civ = this.ensureCivilizationState(state, e2);
    const worldMonth = state.tick || 0;
    const regionId = params.regionId && civ.regionalProfilesById[params.regionId]
      ? params.regionId
      : getCurrentPlayerRegionId(state, civ);
    const tech = CivilizationContentRegistry2.techById[params.technologyId];
    if (!tech) return { ok: false, reason: 'UNKNOWN_TECH', summaryTh: 'ไม่พบนิยามเทคโนโลยีนี้' };

    if (tech.requiresPostFirstGate && !state.world.firstGateOpened) {
      return { ok: false, reason: 'REQUIRES_POST_FIRST_GATE', summaryTh: 'ไม่สามารถนำเทคโนโลยีหลัง First Gate มาใช้ก่อนเกิด First Gate ได้' };
    }

    const knowledge = civ.techKnowledgeByTechId[params.technologyId];
    const hasRegionKnowledge =
      knowledge &&
      knowledge.lifecycleStatus !== 'LOST_KNOWLEDGE' &&
      knowledge.lifecycleStatus !== 'CONCEPT' &&
      (knowledge.accessRights === 'PUBLIC' || knowledge.holderRegionIds.includes(regionId));
    if (!hasRegionKnowledge) {
      return {
        ok: false,
        reason: 'KNOWLEDGE_NOT_AVAILABLE_IN_REGION',
        summaryTh: `ภูมิภาคนี้ยังไม่ได้รับถ่ายทอดองค์ความรู้ของ ${tech.nameTh}`,
      };
    }

    const units = Math.max(1, Math.floor(params.unitsToInstall || 1));
    const totalMoneyCost = units * tech.adoptionRequirements.unitProductionCostMoney;
    const matKey = tech.adoptionRequirements.unitMaterialKey;
    const matQty = units * tech.adoptionRequirements.unitMaterialAmount;

    const playerActorId = getPlayerActorId(state);
    const actorId = params.actorId || playerActorId;
    const isPlayer = actorId === 'player' || actorId === playerActorId;

    if (isPlayer) {
      if ((state.character.stats.money ?? 0) < totalMoneyCost) {
        return {
          ok: false,
          reason: 'INSUFFICIENT_FUNDS',
          summaryTh: `งบประมาณไม่พอผลิตและติดตั้งเทคโนโลยี (ต้องการ ${totalMoneyCost.toLocaleString()})`,
        };
      }
    } else if (params.organizationId && civ.institutionsById[params.organizationId]) {
      const inst = civ.institutionsById[params.organizationId];
      if (!inst.serviceActive || inst.fundingReserve < totalMoneyCost) {
        return { ok: false, reason: 'INSTITUTION_INSUFFICIENT_FUNDS', summaryTh: 'สถาบันขาดงบประมาณนำเทคโนโลยีไปใช้งาน' };
      }
    }

    if (!consumeRegionalMaterials(civ, regionId, { [matKey]: matQty })) {
      return {
        ok: false,
        reason: 'INSUFFICIENT_MATERIALS',
        summaryTh: `วัตถุดิบ ${RESOURCE_NAMES_TH[matKey] ?? matKey} ไม่พอผลิตจำนวน ${units} หน่วย`,
      };
    }

    if (isPlayer) {
      state.character.stats.money = Math.max(0, state.character.stats.money - totalMoneyCost);
    } else if (params.organizationId && civ.institutionsById[params.organizationId]) {
      civ.institutionsById[params.organizationId].fundingReserve -= totalMoneyCost;
    }

    const adoptKey = `${regionId}::${tech.technologyId}`;
    let adoption = civ.techAdoptionsByKey[adoptKey];
    if (!adoption) {
      adoption = {
        adoptionId: nextId(civ, 'adopt'),
        technologyId: tech.technologyId,
        technologyVersion: tech.version,
        regionId,
        organizationId: params.organizationId,
        eligibleCapacity: 100,
        installedCapacity: 0,
        operationalCapacity: 0,
        activeUsage: 0,
        maintenanceState: 'OPTIMAL',
        lifecycleStatus: 'EARLY_ADOPTION',
        productionTransactionsCount: 0,
        lastUpdatedWorldMonth: worldMonth,
        adoptionHistory: [],
      };
      civ.techAdoptionsByKey[adoptKey] = adoption;
    }

    const newInstalled = Math.min(adoption.eligibleCapacity, adoption.installedCapacity + units);
    const added = newInstalled - adoption.installedCapacity;
    adoption.installedCapacity = newInstalled;
    adoption.operationalCapacity = Math.min(adoption.installedCapacity, adoption.operationalCapacity + added);
    adoption.activeUsage = Math.min(adoption.operationalCapacity, adoption.activeUsage + Math.max(1, Math.floor(added * 0.85)));
    adoption.productionTransactionsCount += 1;
    adoption.lastUpdatedWorldMonth = worldMonth;
    adoption.lifecycleStatus =
      adoption.activeUsage / Math.max(1, adoption.eligibleCapacity) >= 0.35 ? 'ESTABLISHED' : 'EARLY_ADOPTION';
    adoption.adoptionHistory.push({
      worldMonth,
      deltaInstalled: added,
      operationalCapacity: adoption.operationalCapacity,
      reasonTh: `ผลิตและติดตั้งจริง ${added} หน่วย`,
    });
    if (adoption.adoptionHistory.length > 24) {
      adoption.adoptionHistory = adoption.adoptionHistory.slice(-24);
    }

    // Record manufactured item snapshot (preserves immutable version so future tech never retroactively mutates it)
    const itemId = params.manufactureItemId || nextId(civ, 'citem');
    if (!civ.itemVersionSnapshotsById[itemId]) {
      civ.itemVersionSnapshotsById[itemId] = {
        itemId,
        technologyId: tech.technologyId,
        version: tech.version,
        createdMonth: worldMonth,
      };
    }

    // If this tech supersedes an older tech, mark older adoption OBSOLETE without touching older item snapshots!
    if (tech.supersedesTechId) {
      const oldAdopt = civ.techAdoptionsByKey[`${regionId}::${tech.supersedesTechId}`];
      if (oldAdopt && adoption.activeUsage >= 20) {
        oldAdopt.lifecycleStatus = 'OBSOLETE';
      }
    }

    if (knowledge.lifecycleStatus === 'AVAILABLE_FOR_PRODUCTION') {
      knowledge.lifecycleStatus = 'EARLY_ADOPTION';
    } else if (adoption.lifecycleStatus === 'ESTABLISHED') {
      knowledge.lifecycleStatus = 'ESTABLISHED';
    }

    upsertHistoricalFigureContribution(state, e2, civ, {
      actorId,
      actorNameTh: getActorDisplayName(state, e2, actorId),
      role: 'APPLICATOR',
      verifiedRecordId: adoption.adoptionId,
      worldMonth,
      detailTh: `ผลิตและติดตั้ง ${tech.nameTh} จำนวน ${added} หน่วย`,
    });

    if (civ.regionalProfilesById[regionId]) {
      civ.regionalProfilesById[regionId].dirty = true;
    }
    this.recomputeRegionalAndWorldDevelopment(state, e2);

    return {
      ok: true,
      entityId: adoption.adoptionId,
      summaryTh: `นำเทคโนโลยี "${tech.nameTh}" มาติดตั้งใช้งานจริงในภูมิภาคแล้ว (+${added} หน่วย)`,
    };
  },

  /**
   * Starts a Civilization Megaproject with real funding, materials, and legal authority.
   * Resulting infrastructure has strictly operationalCapacity = 0 until COMPLETED!
   */
  startCivilizationMegaproject(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      templateId: string;
      regionId?: string;
      ownerId?: string;
      leadActorId?: string;
      legalAuthorityId?: string;
    }
  ): CivilizationOperationResult2 {
    const civ = this.ensureCivilizationState(state, e2);
    const worldMonth = state.tick || 0;
    const regionId = params.regionId && civ.regionalProfilesById[params.regionId]
      ? params.regionId
      : getCurrentPlayerRegionId(state, civ);
    const tmpl = CivilizationContentRegistry2.megaprojectById[params.templateId];
    if (!tmpl) return { ok: false, reason: 'UNKNOWN_MEGAPROJECT', summaryTh: 'ไม่พบแม่แบบโครงการขนาดใหญ่' };

    if (tmpl.worldScope !== 'common' && tmpl.worldScope !== state.character.world) {
      return { ok: false, reason: 'WORLD_SCOPE_MISMATCH', summaryTh: 'โครงการนี้ไม่สอดคล้องกับโลกปัจจุบัน' };
    }
    if (tmpl.requiresPostFirstGate && !state.world.firstGateOpened) {
      return { ok: false, reason: 'REQUIRES_POST_FIRST_GATE', summaryTh: 'ไม่สามารถเริ่มโครงการหลัง First Gate ก่อนเหตุการณ์ First Gate ได้' };
    }

    for (const reqT of tmpl.requiredTechnologyIds) {
      const k = civ.techKnowledgeByTechId[reqT];
      if (!k || k.lifecycleStatus === 'LOST_KNOWLEDGE' || k.lifecycleStatus === 'CONCEPT') {
        return { ok: false, reason: `MISSING_TECH:${reqT}`, summaryTh: `ขาดเทคโนโลยีพื้นฐานก่อนก่อสร้างโครงการ ${tmpl.nameTh}` };
      }
    }

    const playerActorId = getPlayerActorId(state);
    const leadActorId = params.leadActorId || playerActorId;
    const isPlayer = leadActorId === 'player' || leadActorId === playerActorId;
    const initialFunding = Math.round(tmpl.requiredBudgetMoney * 0.25);

    const ownerInst =
      (params.ownerId ? civ.institutionsById[params.ownerId] : undefined) ||
      Object.values(civ.institutionsById).find((i) => i.regionId === regionId && i.serviceActive);
    const ownerId = params.ownerId || ownerInst?.institutionId || `civic_authority_${regionId}`;

    if (isPlayer) {
      if ((state.character.stats.money ?? 0) < initialFunding) {
        return {
          ok: false,
          reason: 'INSUFFICIENT_FUNDS',
          summaryTh: `งบประมาณเริ่มต้นโครงการไม่พอ (ต้องการ ${initialFunding.toLocaleString()})`,
        };
      }
    } else if (ownerInst && ownerInst.fundingReserve < initialFunding) {
      return { ok: false, reason: 'INSTITUTION_INSUFFICIENT_FUNDS', summaryTh: 'สถาบันเจ้าของโครงการมีงบเริ่มต้นไม่พอ' };
    }

    if (!consumeRegionalMaterials(civ, regionId, tmpl.requiredMaterials)) {
      return { ok: false, reason: 'INSUFFICIENT_MATERIALS', summaryTh: 'ทรัพยากรก่อสร้างในภูมิภาคไม่พอเริ่มโครงการ' };
    }

    if (isPlayer) {
      state.character.stats.money = Math.max(0, state.character.stats.money - initialFunding);
    } else if (ownerInst) {
      ownerInst.fundingReserve -= initialFunding;
    }

    const infraDef = CivilizationContentRegistry2.infraById[tmpl.resultingInfrastructureDefId];
    const projectId = nextId(civ, 'mega');
    const infraId = nextId(civ, 'inf');

    // Create UNDER_CONSTRUCTION infrastructure asset with strictly 0 operationalCapacity until COMPLETED!
    civ.infrastructureAssetsById[infraId] = {
      infrastructureId: infraId,
      definitionId: infraDef.definitionId,
      category: infraDef.category,
      nameTh: `${infraDef.nameTh} (${civ.regionalProfilesById[regionId]?.regionNameTh ?? regionId})`,
      locationId: regionId,
      ownerId,
      operatorId: ownerId,
      constructionProjectId: projectId,
      capacity: infraDef.baseCapacity,
      operationalCapacity: 0, // Strictly 0 before OPERATIONAL!
      operationalStatus: 'UNDER_CONSTRUCTION',
      condition: 100,
      maintenanceCostMoney: infraDef.monthlyMaintenanceMoney,
      lastMaintainedWorldMonth: worldMonth,
      serviceAreaRegionIds: [regionId],
      connectedAssetIds: [],
    };

    const project: CivilizationProject2 = {
      projectId,
      templateId: tmpl.templateId,
      nameTh: `${tmpl.nameTh} (${civ.regionalProfilesById[regionId]?.regionNameTh ?? regionId})`,
      regionId,
      ownerId,
      leadActorId,
      legalAuthorityId: params.legalAuthorityId || ownerId,
      resultingInfrastructureId: infraId,
      budgetCommitted: initialFunding,
      budgetRequired: tmpl.requiredBudgetMoney,
      materialsCommitted: { ...tmpl.requiredMaterials },
      materialsRequired: { ...tmpl.requiredMaterials },
      laborInvestedMonths: 0,
      laborRequiredMonths: tmpl.requiredLaborMonths,
      progressPercent: 5,
      status: 'CONSTRUCTING',
      startedWorldMonth: worldMonth,
      contributorRolesByActorId: {
        [leadActorId]: ['INITIATOR', 'FUNDER'],
      },
      successionHistory: [],
    };

    civ.megaprojectsById[projectId] = project;
    return {
      ok: true,
      entityId: projectId,
      summaryTh: `เริ่มก่อสร้างโครงการใหญ่ "${project.nameTh}" (ยังไม่เปิดให้บริการจนกว่าจะสร้างเสร็จ)`,
    };
  },

  /**
   * Advances a Megaproject with real funding & labor. Opens infrastructure OPERATIONAL only on completion.
   */
  advanceCivilizationMegaproject(
    state: GameState,
    e2: Engine2RuntimeState,
    params: { projectId: string; fundingAmount?: number; laborMonths?: number; contributorActorId?: string }
  ): CivilizationOperationResult2 {
    const civ = this.ensureCivilizationState(state, e2);
    const worldMonth = state.tick || 0;
    const proj = civ.megaprojectsById[params.projectId];
    if (!proj) return { ok: false, reason: 'PROJECT_NOT_FOUND', summaryTh: 'ไม่พบโครงการขนาดใหญ่' };
    if (proj.status === 'COMPLETED' || proj.status === 'TERMINATED') {
      return { ok: false, reason: 'PROJECT_CLOSED', summaryTh: 'โครงการนี้สิ้นสุดลงแล้ว' };
    }

    const contributorId = params.contributorActorId || proj.leadActorId;
    const isPlayer = contributorId === 'player' || contributorId === getPlayerActorId(state);
    const remainingBudget = Math.max(0, proj.budgetRequired - proj.budgetCommitted);
    const neededStepFunding =
      params.fundingAmount !== undefined
        ? Math.min(remainingBudget, Math.max(0, params.fundingAmount))
        : Math.min(remainingBudget, Math.ceil(proj.budgetRequired / Math.max(1, proj.laborRequiredMonths)));

    if (neededStepFunding > 0) {
      if (isPlayer) {
        if ((state.character.stats.money ?? 0) < neededStepFunding) {
          proj.status = 'DELAYED';
          return { ok: false, reason: 'INSUFFICIENT_FUNDS', summaryTh: 'งบประมาณไม่พอ โครงการล่าช้าชั่วคราว' };
        }
        state.character.stats.money -= neededStepFunding;
      } else {
        const inst = civ.institutionsById[proj.ownerId];
        if (inst) {
          if (inst.fundingReserve < neededStepFunding) {
            proj.status = 'DELAYED';
            return { ok: false, reason: 'INSTITUTION_FUNDS_SHORTAGE', summaryTh: 'งบประมาณสถาบันไม่พอ โครงการชะลอตัว' };
          }
          inst.fundingReserve -= neededStepFunding;
        }
      }
      proj.budgetCommitted += neededStepFunding;
    }

    proj.status = 'CONSTRUCTING';
    proj.laborInvestedMonths += Math.max(1, params.laborMonths ?? 1);
    const budgetRatio = proj.budgetRequired > 0 ? proj.budgetCommitted / proj.budgetRequired : 1;
    const laborRatio = proj.laborRequiredMonths > 0 ? proj.laborInvestedMonths / proj.laborRequiredMonths : 1;
    proj.progressPercent = Math.min(100, Math.round(Math.min(budgetRatio, laborRatio) * 100));

    if (proj.progressPercent >= 85 && proj.progressPercent < 100) {
      proj.status = 'TESTING';
    }

    if (proj.budgetCommitted >= proj.budgetRequired && proj.laborInvestedMonths >= proj.laborRequiredMonths) {
      proj.progressPercent = 100;
      proj.status = 'COMPLETED';
      proj.completedWorldMonth = worldMonth;

      const asset = proj.resultingInfrastructureId ? civ.infrastructureAssetsById[proj.resultingInfrastructureId] : undefined;
      if (asset) {
        asset.operationalStatus = 'OPERATIONAL';
        asset.operationalCapacity = asset.capacity;
        asset.condition = 100;
        asset.builtWorldMonth = worldMonth;
        asset.lastMaintainedWorldMonth = worldMonth;
      }

      const leadName = getActorDisplayName(state, e2, proj.leadActorId);
      const hRec = appendHistoricalRecord(civ, worldMonth, {
        eventType: 'INFRASTRUCTURE_COMPLETION',
        titleTh: `เปิดใช้งานโครงสร้างพื้นฐาน: ${proj.nameTh}`,
        summaryTh: `โครงการ "${proj.nameTh}" ก่อสร้างและทดสอบเสร็จสมบูรณ์ เปิดให้บริการจริงในภูมิภาค`,
        regionIds: [proj.regionId],
        participantIds: Object.keys(proj.contributorRolesByActorId),
        organizationIds: [proj.ownerId],
        originRecordIds: [proj.projectId, ...(asset ? [asset.infrastructureId] : [])],
        actualStateChanges: [`infra_operational:${asset?.infrastructureId ?? proj.projectId}`],
        contributionRecords: [
          {
            actorId: proj.leadActorId,
            actorNameTh: leadName,
            role: 'OPERATOR',
            verifiedRecordId: proj.projectId,
            worldMonth,
            detailTh: `นำโครงการ ${proj.nameTh} จนก่อสร้างเสร็จสมบูรณ์`,
          },
        ],
        visibilityScope: 'REGIONAL',
      });
      civ.milestones.push({
        milestoneId: nextId(civ, 'cmls'),
        worldMonth,
        regionId: proj.regionId,
        category: 'INFRASTRUCTURE',
        titleTh: hRec.titleTh,
        originRecordId: hRec.recordId,
      });
      upsertHistoricalFigureContribution(
        state,
        e2,
        civ,
        {
          actorId: proj.leadActorId,
          actorNameTh: leadName,
          role: 'OPERATOR',
          verifiedRecordId: proj.projectId,
          worldMonth,
          detailTh: `สร้าง ${proj.nameTh} สำเร็จ`,
        },
        { completedMegaprojectId: proj.projectId }
      );

      if (civ.regionalProfilesById[proj.regionId]) {
        civ.regionalProfilesById[proj.regionId].dirty = true;
      }
      this.recomputeRegionalAndWorldDevelopment(state, e2);

      return {
        ok: true,
        entityId: proj.projectId,
        recordId: hRec.recordId,
        summaryTh: `โครงการ "${proj.nameTh}" เสร็จสมบูรณ์และเปิดให้บริการจริงแล้ว!`,
      };
    }

    return {
      ok: true,
      entityId: proj.projectId,
      summaryTh: `ความคืบหน้าโครงการ "${proj.nameTh}" อยู่ที่ ${proj.progressPercent}%`,
    };
  },

  /**
   * Maintains or repairs an infrastructure asset using real money & maintenance resources.
   */
  maintainInfrastructureAsset(
    state: GameState,
    e2: Engine2RuntimeState,
    params: { infrastructureId: string; actorId?: string }
  ): CivilizationOperationResult2 {
    const civ = this.ensureCivilizationState(state, e2);
    const worldMonth = state.tick || 0;
    const asset = civ.infrastructureAssetsById[params.infrastructureId];
    if (!asset) return { ok: false, reason: 'INFRA_NOT_FOUND', summaryTh: 'ไม่พบโครงสร้างพื้นฐาน' };
    if (asset.operationalStatus === 'UNDER_CONSTRUCTION' || asset.operationalStatus === 'PLANNED') {
      return { ok: false, reason: 'NOT_BUILT_YET', summaryTh: 'โครงสร้างพื้นฐานนี้ยังสร้างไม่เสร็จ' };
    }

    const cost = Math.max(100, asset.maintenanceCostMoney);
    const playerActorId = getPlayerActorId(state);
    const actorId = params.actorId || playerActorId;
    const isPlayer = actorId === 'player' || actorId === playerActorId;

    if (isPlayer) {
      if ((state.character.stats.money ?? 0) < cost) {
        return { ok: false, reason: 'INSUFFICIENT_FUNDS', summaryTh: 'งบประมาณไม่พอสำหรับซ่อมบำรุงโครงสร้างพื้นฐาน' };
      }
      state.character.stats.money -= cost;
    } else {
      const inst = civ.institutionsById[asset.operatorId];
      if (inst && inst.fundingReserve >= cost) {
        inst.fundingReserve -= cost;
      } else {
        return { ok: false, reason: 'OPERATOR_INSUFFICIENT_FUNDS', summaryTh: 'หน่วยงานผู้ดูแลมีงบซ่อมบำรุงไม่พอ' };
      }
    }

    asset.condition = clamp(asset.condition + 28, 0, 100);
    asset.lastMaintainedWorldMonth = worldMonth;
    if (asset.operationalStatus === 'DEGRADED' || asset.operationalStatus === 'SUSPENDED') {
      asset.operationalStatus = asset.condition >= 55 ? 'OPERATIONAL' : 'DEGRADED';
    }
    asset.operationalCapacity =
      asset.operationalStatus === 'OPERATIONAL'
        ? asset.capacity
        : asset.operationalStatus === 'DEGRADED'
        ? Math.floor(asset.capacity * (asset.condition / 100))
        : 0;

    if (civ.regionalProfilesById[asset.locationId]) {
      civ.regionalProfilesById[asset.locationId].dirty = true;
    }
    this.recomputeRegionalAndWorldDevelopment(state, e2);

    return {
      ok: true,
      entityId: asset.infrastructureId,
      summaryTh: `ซ่อมบำรุง "${asset.nameTh}" เรียบร้อย (สภาพ ${Math.round(asset.condition)}%)`,
    };
  },

  /**
   * Strict Resource Conservation: EXTRACT subtracts from reserve & credits regional market stock once;
   * RECYCLE strictly uses recyclingRate <= maxCapacity.
   */
  extractOrRecycleResource(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      regionId?: string;
      resourceKey: string;
      mode: 'EXTRACT' | 'RECYCLE';
      quantity: number;
    }
  ): CivilizationOperationResult2 {
    const civ = this.ensureCivilizationState(state, e2);
    const regionId = params.regionId && civ.regionalProfilesById[params.regionId]
      ? params.regionId
      : getCurrentPlayerRegionId(state, civ);
    const reserve = getResourceReserve(civ, regionId, params.resourceKey);
    if (!reserve) {
      return { ok: false, reason: 'RESERVE_NOT_FOUND', summaryTh: 'ไม่พบแหล่งทรัพยากรนี้ในภูมิภาค' };
    }
    const qty = Math.max(1, Math.floor(params.quantity || 1));

    if (params.mode === 'EXTRACT') {
      if (reserve.remainingQuantity < qty) {
        return {
          ok: false,
          reason: 'RESERVE_DEPLETED',
          summaryTh: `แหล่ง ${reserve.resourceNameTh} คงเหลือไม่พอ (${reserve.remainingQuantity}/${qty})`,
        };
      }
      reserve.remainingQuantity -= qty;
      reserve.extractedTotal += qty;
      // Credit regional market inventory ONCE (zero double-counting!)
      const mkt =
        e2.multiScaleWorld?.marketsBySettlementId?.[`loc_${regionId}`] ||
        e2.multiScaleWorld?.marketsBySettlementId?.[regionId];
      if (mkt && mkt.stockByResource) {
        const mappedKey =
          params.resourceKey === 'res_grain'
            ? 'grain'
            : params.resourceKey === 'res_iron'
            ? 'iron'
            : params.resourceKey === 'res_mana_crystal'
            ? 'mana_crystal'
            : params.resourceKey === 'res_timber'
            ? 'timber'
            : 'goods';
        mkt.stockByResource[mappedKey] = (mkt.stockByResource[mappedKey] ?? 0) + qty;
      }
      return {
        ok: true,
        entityId: reserve.reserveId,
        summaryTh: `สกัดทรัพยากร ${reserve.resourceNameTh} จำนวน ${qty} หน่วย (คงเหลือ ${reserve.remainingQuantity})`,
      };
    } else {
      const recovered = Math.max(1, Math.floor(qty * reserve.recyclingRate));
      const allowed = Math.min(recovered, Math.max(0, reserve.maxCapacity - reserve.remainingQuantity));
      reserve.remainingQuantity += allowed;
      reserve.recycledTotal += allowed;
      return {
        ok: true,
        entityId: reserve.reserveId,
        summaryTh: `รีไซเคิล ${reserve.resourceNameTh} กลับคืนคลังได้ ${allowed} หน่วย`,
      };
    }
  },

  /**
   * Enacts a Political Transition with authority basis & treaty preservation.
   */
  enactPoliticalTransition(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      politicalEntityId: string;
      entityNameTh: string;
      transitionType: PoliticalTransitionRecord2['transitionType'];
      authorityBasisTh: string;
      publicSupportPct: number;
      territorialRegionIds: string[];
      participantIds?: string[];
      predecessorEntityId?: string;
      successorEntityId?: string;
    }
  ): CivilizationOperationResult2 {
    const civ = this.ensureCivilizationState(state, e2);
    const worldMonth = state.tick || 0;
    if (!params.authorityBasisTh || params.authorityBasisTh.trim().length < 4) {
      return { ok: false, reason: 'MISSING_AUTHORITY_BASIS', summaryTh: 'ต้องมีฐานอำนาจและหลักฐานรองรับการเปลี่ยนผ่านทางการเมือง' };
    }
    const activeTreatyIds = Object.values(civ.cooperationAgreementsById)
      .filter((a) => a.status === 'ACTIVE' && a.participantEntityIds.includes(params.politicalEntityId))
      .map((a) => a.agreementId);

    const transitionId = nextId(civ, 'poltx');
    const rec: PoliticalTransitionRecord2 = {
      transitionId,
      politicalEntityId: params.politicalEntityId,
      entityNameTh: params.entityNameTh,
      transitionType: params.transitionType,
      worldMonth,
      participantIds: params.participantIds || [getPlayerActorId(state)],
      authorityBasisTh: params.authorityBasisTh,
      publicSupportPct: clamp(params.publicSupportPct, 0, 100),
      originRecordIds: [transitionId],
      territorialRegionIds: params.territorialRegionIds,
      preservedTreatyIds: activeTreatyIds,
      predecessorEntityId: params.predecessorEntityId,
      successorEntityId: params.successorEntityId,
      summaryTh: `${params.entityNameTh}: ${params.transitionType} (${params.authorityBasisTh})`,
    };
    civ.politicalTransitionsById[transitionId] = rec;

    const hRec = appendHistoricalRecord(civ, worldMonth, {
      eventType: 'POLITICAL_TRANSITION',
      titleTh: `การเปลี่ยนผ่านทางการเมือง: ${params.entityNameTh}`,
      summaryTh: rec.summaryTh,
      regionIds: params.territorialRegionIds,
      participantIds: rec.participantIds,
      organizationIds: [params.politicalEntityId],
      originRecordIds: [transitionId],
      actualStateChanges: [`political_transition:${params.transitionType}:${params.politicalEntityId}`],
      contributionRecords: [],
      visibilityScope: 'NATIONAL',
    });

    return {
      ok: true,
      entityId: transitionId,
      recordId: hRec.recordId,
      summaryTh: `บันทึกการเปลี่ยนผ่านทางการเมืองของ ${params.entityNameTh} เรียบร้อย (รักษาสนธิสัญญาเดิม ${activeTreatyIds.length} ฉบับ)`,
    };
  },

  /**
   * Signs an Inter-Regional/Institutional Cooperation Agreement. Strictly grantsFreeTechnology: false!
   */
  signCivilizationCooperation(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      titleTh: string;
      domain: CivilizationCooperationAgreement2['domain'];
      participantEntityIds: string[];
      authorityActorId?: string;
      durationMonths?: number;
      resourceCommitmentMoney: number;
      termsSummaryTh: string;
    }
  ): CivilizationOperationResult2 {
    const civ = this.ensureCivilizationState(state, e2);
    const worldMonth = state.tick || 0;
    const playerActorId = getPlayerActorId(state);
    const authorityActorId = params.authorityActorId || playerActorId;
    if (params.participantEntityIds.length < 2) {
      return { ok: false, reason: 'NEED_TWO_PARTIES', summaryTh: 'ความร่วมมือต้องมีภาคีอย่างน้อย 2 ฝ่าย' };
    }

    const commitment = Math.max(0, Math.floor(params.resourceCommitmentMoney));
    const isPlayer = authorityActorId === 'player' || authorityActorId === playerActorId;
    if (isPlayer && commitment > 0) {
      if ((state.character.stats.money ?? 0) < commitment) {
        return { ok: false, reason: 'INSUFFICIENT_FUNDS', summaryTh: 'งบประมาณไม่พอสำหรับพันธสัญญาความร่วมมือ' };
      }
      state.character.stats.money -= commitment;
    }

    const agreementId = nextId(civ, 'coop');
    civ.cooperationAgreementsById[agreementId] = {
      agreementId,
      titleTh: params.titleTh,
      domain: params.domain,
      participantEntityIds: [...params.participantEntityIds],
      authorityActorId,
      signedWorldMonth: worldMonth,
      durationMonths: Math.max(6, params.durationMonths ?? 24),
      resourceCommitmentMoney: commitment,
      status: 'ACTIVE',
      termsSummaryTh: params.termsSummaryTh,
      grantsFreeTechnology: false, // Hard invariant: treaties NEVER hand out free tech!
    };

    return {
      ok: true,
      entityId: agreementId,
      summaryTh: `ลงนามข้อตกลงความร่วมมือ "${params.titleTh}" เรียบร้อย (ต้องดำเนินโครงการและแลกเปลี่ยนจริงตามเงื่อนไข)`,
    };
  },

  /**
   * Triggers a real-cause Civilization Crisis (never random flavor without cause).
   */
  triggerCivilizationCrisisIfCaused(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      crisisType: CivilizationCrisisRecord2['crisisType'];
      titleTh: string;
      causeSummaryTh: string;
      affectedRegionIds: string[];
      affectedResourceKeys?: string[];
      severity: number;
      originRecordIds: string[];
    }
  ): CivilizationCrisisRecord2 {
    const civ = this.ensureCivilizationState(state, e2);
    const worldMonth = state.tick || 0;
    const crisisId = nextId(civ, 'crisis');
    const rec: CivilizationCrisisRecord2 = {
      crisisId,
      crisisType: params.crisisType,
      titleTh: params.titleTh,
      causeSummaryTh: params.causeSummaryTh,
      originRecordIds: params.originRecordIds.length > 0 ? params.originRecordIds : [crisisId],
      affectedRegionIds: params.affectedRegionIds,
      affectedResourceKeys: params.affectedResourceKeys || [],
      severity: clamp(params.severity, 1, 100),
      startedWorldMonth: worldMonth,
      status: 'ACTIVE',
      recoveryProgressPct: 0,
    };
    civ.crisesById[crisisId] = rec;

    appendHistoricalRecord(civ, worldMonth, {
      eventType: 'WORLD_CRISIS',
      titleTh: `วิกฤตการณ์: ${params.titleTh}`,
      summaryTh: params.causeSummaryTh,
      regionIds: params.affectedRegionIds,
      participantIds: [],
      organizationIds: [],
      originRecordIds: rec.originRecordIds,
      actualStateChanges: [`crisis_started:${params.crisisType}:${crisisId}`],
      contributionRecords: [],
      visibilityScope: params.affectedRegionIds.length > 1 ? 'WORLD' : 'REGIONAL',
    });

    for (const rid of params.affectedRegionIds) {
      if (civ.regionalProfilesById[rid]) civ.regionalProfilesById[rid].dirty = true;
    }
    this.recomputeRegionalAndWorldDevelopment(state, e2);
    return rec;
  },

  /**
   * Launches or advances a funded Crisis Recovery Project. Crises NEVER heal instantly without real funding & work!
   */
  launchCrisisRecoveryProject(
    state: GameState,
    e2: Engine2RuntimeState,
    params: { crisisId: string; fundingAmount: number; actorId?: string }
  ): CivilizationOperationResult2 {
    const civ = this.ensureCivilizationState(state, e2);
    const worldMonth = state.tick || 0;
    const crisis = civ.crisesById[params.crisisId];
    if (!crisis) return { ok: false, reason: 'CRISIS_NOT_FOUND', summaryTh: 'ไม่พบข้อมูลวิกฤตการณ์' };
    if (crisis.status === 'RESOLVED') {
      return { ok: false, reason: 'ALREADY_RESOLVED', summaryTh: 'วิกฤตการณ์นี้ได้รับการฟื้นฟูแล้ว' };
    }

    const funding = Math.max(200, Math.floor(params.fundingAmount || 0));
    const playerActorId = getPlayerActorId(state);
    const actorId = params.actorId || playerActorId;
    const isPlayer = actorId === 'player' || actorId === playerActorId;

    if (isPlayer) {
      if ((state.character.stats.money ?? 0) < funding) {
        return { ok: false, reason: 'INSUFFICIENT_FUNDS', summaryTh: 'งบประมาณไม่พอสำหรับโครงการฟื้นฟูวิกฤต' };
      }
      state.character.stats.money -= funding;
    }

    if (!crisis.recoveryProjectId) {
      crisis.recoveryProjectId = nextId(civ, 'recov');
    }
    crisis.status = 'RECOVERING';
    const requiredTotal = Math.max(1200, crisis.severity * 45);
    const gainPct = Math.max(15, Math.min(55, Math.round((funding / requiredTotal) * 100)));
    crisis.recoveryProgressPct = clamp(crisis.recoveryProgressPct + gainPct, 0, 100);

    if (crisis.recoveryProgressPct >= 100) {
      crisis.status = 'RESOLVED';
      crisis.resolvedWorldMonth = worldMonth;
      crisis.aftermathSummaryTh = `ฟื้นฟูจาก ${crisis.titleTh} สำเร็จผ่านการลงทุนและแรงงานจริง`;
      const hRec = appendHistoricalRecord(civ, worldMonth, {
        eventType: 'RECOVERY',
        titleTh: `ฟื้นฟูวิกฤตสำเร็จ: ${crisis.titleTh}`,
        summaryTh: crisis.aftermathSummaryTh,
        regionIds: crisis.affectedRegionIds,
        participantIds: [actorId],
        organizationIds: [],
        originRecordIds: [crisis.crisisId, crisis.recoveryProjectId],
        actualStateChanges: [`crisis_resolved:${crisis.crisisId}`],
        contributionRecords: [
          {
            actorId,
            actorNameTh: getActorDisplayName(state, e2, actorId),
            role: 'FUNDER',
            verifiedRecordId: crisis.recoveryProjectId,
            worldMonth,
            detailTh: `สนับสนุนการฟื้นฟูวิกฤต ${crisis.titleTh}`,
          },
        ],
        visibilityScope: 'REGIONAL',
      });
      upsertHistoricalFigureContribution(state, e2, civ, {
        actorId,
        actorNameTh: getActorDisplayName(state, e2, actorId),
        role: 'FUNDER',
        verifiedRecordId: crisis.recoveryProjectId,
        worldMonth,
        detailTh: `มีส่วนร่วมฟื้นฟูวิกฤต ${crisis.titleTh}`,
      });
      for (const rid of crisis.affectedRegionIds) {
        if (civ.regionalProfilesById[rid]) civ.regionalProfilesById[rid].dirty = true;
      }
      this.recomputeRegionalAndWorldDevelopment(state, e2);
      return { ok: true, entityId: crisis.crisisId, recordId: hRec.recordId, summaryTh: crisis.aftermathSummaryTh };
    }

    return {
      ok: true,
      entityId: crisis.crisisId,
      summaryTh: `ความคืบหน้าการฟื้นฟู "${crisis.titleTh}" อยู่ที่ ${crisis.recoveryProgressPct}%`,
    };
  },

  /**
   * Explicitly records a verified Civilization Contribution (never credits player for NPC-only deeds).
   */
  recordCivilizationContribution(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      actorId: string;
      role: CivilizationContributionRole2;
      verifiedRecordId: string;
      detailTh: string;
    }
  ): CivilizationOperationResult2 {
    const civ = this.ensureCivilizationState(state, e2);
    const worldMonth = state.tick || 0;
    if (!params.verifiedRecordId) {
      return { ok: false, reason: 'MISSING_VERIFIED_RECORD', summaryTh: 'ต้องมีรหัสหลักฐานอ้างอิงจริงจึงจะบันทึกผลงานได้' };
    }
    upsertHistoricalFigureContribution(state, e2, civ, {
      actorId: params.actorId,
      actorNameTh: getActorDisplayName(state, e2, params.actorId),
      role: params.role,
      verifiedRecordId: params.verifiedRecordId,
      worldMonth,
      detailTh: params.detailTh,
    });
    return { ok: true, entityId: params.actorId, summaryTh: `บันทึกผลงานประวัติศาสตร์ของ ${getActorDisplayName(state, e2, params.actorId)} แล้ว` };
  },

  /**
   * Closes an institution cleanly so it strictly stops serving (serviceActive = false).
   */
  closeInstitution(
    state: GameState,
    e2: Engine2RuntimeState,
    institutionId: string,
    reasonTh: string
  ): CivilizationOperationResult2 {
    const civ = this.ensureCivilizationState(state, e2);
    const inst = civ.institutionsById[institutionId];
    if (!inst) return { ok: false, reason: 'INSTITUTION_NOT_FOUND', summaryTh: 'ไม่พบสถาบัน' };
    inst.lifecycleStatus = 'CLOSED';
    inst.serviceActive = false;
    inst.studentOrClientCapacity = 0;
    inst.achievementHistoryTh.push(`ปิดทำการ: ${reasonTh}`);
    if (civ.regionalProfilesById[inst.regionId]) {
      civ.regionalProfilesById[inst.regionId].dirty = true;
    }
    this.recomputeRegionalAndWorldDevelopment(state, e2);
    return { ok: true, entityId: institutionId, summaryTh: `สถาบัน "${inst.nameTh}" ปิดดำเนินการแล้ว` };
  },

  /**
   * Generational Handoff (Player Death -> Heir Continuation):
   * Preserves full World Timeline, Tech, Infrastructure, Chronicle, and hands off active Megaprojects.
   * Grants heir ZERO free mastery, ZERO free rank, ZERO free power, ZERO copied ancestor memories!
   */
  handleGenerationalCivilizationTransfer(
    state: GameState,
    e2: Engine2RuntimeState,
    params: { ancestorActorId: string; ancestorNameTh: string; heirActorId: string }
  ): void {
    const civ = this.ensureCivilizationState(state, e2);
    const worldMonth = state.tick || 0;

    // 1. Mark ancestor dead in historical figure records
    const existingFig = civ.historicalFiguresByActorId[params.ancestorActorId];
    if (existingFig) {
      existingFig.isAlive = false;
    } else {
      civ.historicalFiguresByActorId[params.ancestorActorId] = {
        actorId: params.ancestorActorId,
        actorNameTh: params.ancestorNameTh,
        isAlive: false,
        verifiedContributions: [],
        foundedInstitutionIds: [],
        discoveredTechnologyIds: [],
        completedMegaprojectIds: [],
        recognitionLevel: 'LOCAL_RECORD',
        summaryTh: `บรรพบุรุษผู้เคยใช้ชีวิตในโลกนี้จนถึงเดือนที่ ${worldMonth}`,
      };
    }

    // 2. Hand off any active megaprojects or research led by the deceased ancestor to institutional successors
    for (const proj of Object.values(civ.megaprojectsById)) {
      if (
        proj.leadActorId === params.ancestorActorId &&
        proj.status !== 'COMPLETED' &&
        proj.status !== 'TERMINATED'
      ) {
        const successorLead = `successor_lead_${proj.ownerId}`;
        proj.successionHistory.push({
          worldMonth,
          previousLeadId: proj.leadActorId,
          newLeadId: successorLead,
          reasonTh: `ส่งต่อหัวหน้าโครงการให้สถาบัน ${proj.ownerId} หลังผู้นำเดิมเสียชีวิต`,
        });
        proj.leadActorId = successorLead;
      }
    }

    for (const res of Object.values(civ.researchProjectsById)) {
      if (res.leadActorId === params.ancestorActorId && res.status === 'ACTIVE') {
        res.leadActorId = res.organizationId ? `lead_${res.organizationId}` : `guild_scholar_${res.regionId}`;
      }
    }

    // 3. Heir explicitly starts with NO copied technology mastery/depth from ancestor
    for (const k of Object.values(civ.techKnowledgeByTechId)) {
      if (k.holderActorDepthById[params.heirActorId]) {
        delete k.holderActorDepthById[params.heirActorId];
      }
    }
  },

  /**
   * Single World Clock Multi-Scale LOD Tick (Stage 11.95 in SimulationKernel2).
   * Monthly / Quarterly / Yearly / Long-Term cadence — zero duplicate timers!
   */
  processMonthlyCivilizationTick(
    state: GameState,
    e2: Engine2RuntimeState,
    rngNext: () => number
  ): void {
    const civ = this.ensureCivilizationState(state, e2);
    const worldMonth = state.tick || 0;
    const worldType = state.character.world;
    const regionIds = Object.keys(civ.regionalProfilesById);

    // -----------------------------------------------------------------------
    // A. MONTHLY CADENCE: Environment, Reserves, Maintenance, Active Projects
    // -----------------------------------------------------------------------
    const season = getSeasonFromMonth(worldMonth);
    for (const env of Object.values(civ.environmentsByRegionId)) {
      env.currentSeason = season;
      env.agricultureModifier =
        season === 'SPRING' ? 1.12 : season === 'SUMMER' ? 1.05 : season === 'AUTUMN' ? 1.1 : 0.84;
      env.transportModifier = season === 'WINTER' ? 0.86 : 1.0;
      env.lastUpdatedWorldMonth = worldMonth;
    }

    // Resource regeneration & post-First-Gate core generation (bounded, strictly conserved)
    for (const res of Object.values(civ.resourceReservesByKey)) {
      if (res.classification === 'RENEWABLE' && res.monthlyRegenRate > 0) {
        const room = Math.max(0, res.maxCapacity - res.remainingQuantity);
        const regen = Math.min(room, res.monthlyRegenRate);
        if (regen > 0) {
          res.remainingQuantity += regen;
          res.regeneratedTotal += regen;
        }
      } else if (res.classification === 'GENERATED_BY_WORLD_RULE' && res.resourceKey === 'res_gate_core') {
        if (worldType === 'hunter' && state.world.firstGateOpened) {
          const room = Math.max(0, res.maxCapacity - res.remainingQuantity);
          const gen = Math.min(room, 14);
          if (gen > 0) {
            res.remainingQuantity += gen;
            res.regeneratedTotal += gen;
          }
        }
      } else if (res.classification === 'RECOVERABLE' && res.monthlyRegenRate > 0) {
        const room = Math.max(0, res.maxCapacity - res.remainingQuantity);
        const rec = Math.min(room, Math.floor(res.monthlyRegenRate * 0.5));
        if (rec > 0) {
          res.remainingQuantity += rec;
          res.recycledTotal += rec;
        }
      }
    }

    // Infrastructure condition decay & autonomous operator maintenance
    for (const asset of Object.values(civ.infrastructureAssetsById)) {
      if (asset.operationalStatus !== 'OPERATIONAL' && asset.operationalStatus !== 'DEGRADED') {
        asset.operationalCapacity = 0;
        continue;
      }
      asset.condition = clamp(asset.condition - 1.2, 0, 100);
      const operator = civ.institutionsById[asset.operatorId];
      if (asset.condition < 72 && operator && operator.serviceActive && operator.fundingReserve >= asset.maintenanceCostMoney) {
        operator.fundingReserve -= asset.maintenanceCostMoney;
        asset.condition = clamp(asset.condition + 16, 0, 100);
        asset.lastMaintainedWorldMonth = worldMonth;
      }
      if (asset.condition < 20) {
        asset.operationalStatus = 'SUSPENDED';
        asset.operationalCapacity = 0;
      } else if (asset.condition < 50) {
        asset.operationalStatus = 'DEGRADED';
        asset.operationalCapacity = Math.max(1, Math.floor(asset.capacity * (asset.condition / 100)));
      } else {
        asset.operationalStatus = 'OPERATIONAL';
        asset.operationalCapacity = asset.capacity;
      }
    }

    // Advance active institutional (non-player) research projects & megaprojects
    const playerActorId = getPlayerActorId(state);
    for (const proj of Object.values(civ.researchProjectsById)) {
      if (proj.status === 'ACTIVE' && proj.leadActorId !== 'player' && proj.leadActorId !== playerActorId) {
        this.advanceCivilizationResearch(state, e2, { projectId: proj.projectId, rngRoll: rngNext() });
      }
    }
    for (const mp of Object.values(civ.megaprojectsById)) {
      if (
        (mp.status === 'CONSTRUCTING' || mp.status === 'TESTING' || mp.status === 'DELAYED') &&
        mp.leadActorId !== 'player' &&
        mp.leadActorId !== playerActorId
      ) {
        // Ensure institutional funding revenue replenishes realistically before paying step
        const inst = civ.institutionsById[mp.ownerId];
        if (inst && inst.serviceActive) {
          inst.fundingReserve += Math.round(inst.tier * 2400 + inst.staffCount * 45);
        }
        this.advanceCivilizationMegaproject(state, e2, { projectId: mp.projectId, contributorActorId: mp.leadActorId });
      }
    }

    // Expire cooperation agreements cleanly
    for (const coop of Object.values(civ.cooperationAgreementsById)) {
      if (coop.status === 'ACTIVE' && worldMonth >= coop.signedWorldMonth + coop.durationMonths) {
        coop.status = 'EXPIRED';
      }
    }

    // -----------------------------------------------------------------------
    // B. QUARTERLY CADENCE (every 3 months): Autonomous NPC & Org Civilization AI
    // Ensures the world develops genuinely even if the player does nothing!
    // -----------------------------------------------------------------------
    if (worldMonth > 0 && worldMonth % 3 === 0) {
      civ.profile.lastQuarterlyTickMonth = worldMonth;
      // Institutional income from real operations
      for (const inst of Object.values(civ.institutionsById)) {
        if (!inst.serviceActive || inst.lifecycleStatus === 'CLOSED' || inst.lifecycleStatus === 'SUSPENDED') continue;
        inst.fundingReserve += Math.round(1800 * inst.tier + inst.studentOrClientCapacity * 12);
      }

      // Autonomous research start (bounded to max 2 concurrent autonomous research projects)
      const activeAutoResearch = Object.values(civ.researchProjectsById).filter(
        (p) => p.status === 'ACTIVE' && p.leadActorId !== 'player' && p.leadActorId !== playerActorId
      );
      if (activeAutoResearch.length < 2 && regionIds.length > 0) {
        const pickRegionId = regionIds[Math.floor(rngNext() * regionIds.length)];
        const inst = Object.values(civ.institutionsById).find(
          (i) => i.regionId === pickRegionId && i.serviceActive && i.fundingReserve >= 3500
        );
        if (inst) {
          const candidateTech = TECHNOLOGY_DEFINITIONS_160.find((t) => {
            if (t.worldScope !== 'common' && t.worldScope !== worldType) return false;
            if (t.requiresPostFirstGate && !state.world.firstGateOpened) return false;
            if (civ.techKnowledgeByTechId[t.technologyId]) return false;
            if (!isTechPrerequisitesSatisfied(civ, t, pickRegionId)) return false;
            return t.requiredFacilities.every((f) => hasOperationalFacilityInRegion(civ, pickRegionId, f));
          });
          if (candidateTech) {
            this.startCivilizationResearch(state, e2, {
              targetTechnologyId: candidateTech.technologyId,
              regionId: pickRegionId,
              organizationId: inst.institutionId,
              leadActorId: `npc_scholar_${inst.institutionId}`,
            });
          }
        }
      }

      // Autonomous knowledge diffusion between regions (only public/institutional known techs)
      const knownList = Object.values(civ.techKnowledgeByTechId).filter(
        (k) => k.accessRights !== 'PROPRIETARY' && k.lifecycleStatus !== 'LOST_KNOWLEDGE'
      );
      if (knownList.length > 0 && regionIds.length > 1) {
        const k = knownList[Math.floor(rngNext() * knownList.length)];
        const missingRegion = regionIds.find((rid) => !k.holderRegionIds.includes(rid));
        if (missingRegion) {
          this.transferTechnologyKnowledge(state, e2, {
            technologyId: k.technologyId,
            sourceOwnerId: k.discovererIds[0] || 'historical_predecessors',
            recipientId: missingRegion,
            recipientType: 'REGION',
            channelId: 'ACADEMIC_PUBLICATION',
          });
        }
      }

      // Autonomous regional technology adoption
      for (const rid of regionIds) {
        const inst = Object.values(civ.institutionsById).find(
          (i) => i.regionId === rid && i.serviceActive && i.fundingReserve >= 2200
        );
        if (!inst) continue;
        const adoptable = knownList.find((k) => {
          const def = CivilizationContentRegistry2.techById[k.technologyId];
          if (!def) return false;
          if (def.worldScope !== 'common' && def.worldScope !== worldType) return false;
          if (def.requiresPostFirstGate && !state.world.firstGateOpened) return false;
          if (!k.holderRegionIds.includes(rid) && k.accessRights !== 'PUBLIC') return false;
          const existing = civ.techAdoptionsByKey[`${rid}::${k.technologyId}`];
          return !existing || existing.installedCapacity < 65;
        });
        if (adoptable) {
          this.adoptRegionalTechnology(state, e2, {
            technologyId: adoptable.technologyId,
            regionId: rid,
            organizationId: inst.institutionId,
            unitsToInstall: 4,
            actorId: `npc_operator_${inst.institutionId}`,
          });
        }
      }

      // Autonomous infrastructure megaprojects (bounded to max 2 concurrent)
      const activeAutoMega = Object.values(civ.megaprojectsById).filter(
        (m) => m.status !== 'COMPLETED' && m.status !== 'TERMINATED' && m.leadActorId !== 'player' && m.leadActorId !== playerActorId
      );
      if (activeAutoMega.length < 2 && regionIds.length > 0) {
        const rid = regionIds[Math.floor(rngNext() * regionIds.length)];
        const inst = Object.values(civ.institutionsById).find(
          (i) => i.regionId === rid && i.serviceActive && i.fundingReserve >= 16000
        );
        if (inst) {
          const existingDefIds = new Set(
            Object.values(civ.infrastructureAssetsById)
              .filter((a) => a.locationId === rid)
              .map((a) => a.definitionId)
          );
          const candidateMp = MEGAPROJECT_TEMPLATES_40.find((mp) => {
            if (mp.worldScope !== 'common' && mp.worldScope !== worldType) return false;
            if (mp.requiresPostFirstGate && !state.world.firstGateOpened) return false;
            if (existingDefIds.has(mp.resultingInfrastructureDefId)) return false;
            return mp.requiredTechnologyIds.every((t) => Boolean(civ.techKnowledgeByTechId[t]));
          });
          if (candidateMp) {
            this.startCivilizationMegaproject(state, e2, {
              templateId: candidateMp.templateId,
              regionId: rid,
              ownerId: inst.institutionId,
              leadActorId: `npc_director_${inst.institutionId}`,
            });
          }
        }
      }

      // Autonomous crisis recovery funding if any crisis is active
      const activeCrises = Object.values(civ.crisesById).filter((c) => c.status !== 'RESOLVED');
      for (const crisis of activeCrises) {
        const rid = crisis.affectedRegionIds[0];
        const inst = Object.values(civ.institutionsById).find(
          (i) => i.regionId === rid && i.serviceActive && i.fundingReserve >= 2500
        );
        if (inst) {
          inst.fundingReserve -= 1500;
          this.launchCrisisRecoveryProject(state, e2, {
            crisisId: crisis.crisisId,
            fundingAmount: 1500,
            actorId: inst.institutionId,
          });
        }
      }
    }

    // -----------------------------------------------------------------------
    // C. YEARLY & LONG-TERM CADENCE: Population Conservation, Institutions, Eras
    // -----------------------------------------------------------------------
    if (worldMonth > 0 && worldMonth % 12 === 0) {
      civ.profile.lastYearlyTickMonth = worldMonth;

      // Strict population conservation: newTotal = prevTotal + births - deaths + netMigration (zero phantom growth!)
      for (const reg of Object.values(civ.regionalProfilesById)) {
        const healthFactor = (reg.developmentVector.healthcare || 20) / 100;
        const births = Math.max(1, Math.round(reg.populationVerifiedTotal * (0.011 + healthFactor * 0.005)));
        const deaths = Math.max(1, Math.round(reg.populationVerifiedTotal * Math.max(0.006, 0.013 - healthFactor * 0.005)));
        const migration = 0; // Balanced unless explicit inter-regional migration occurs
        reg.populationBirthsTotal += births;
        reg.populationDeathsTotal += deaths;
        reg.populationNetMigrationTotal += migration;
        reg.populationVerifiedTotal = Math.max(100, reg.populationVerifiedTotal + births - deaths + migration);
        reg.dirty = true;
      }

      // Institutional evolution based strictly on real funding, staff, and operational infra
      for (const inst of Object.values(civ.institutionsById)) {
        if (!inst.serviceActive || inst.lifecycleStatus === 'CLOSED') continue;
        if (inst.tier < 4 && inst.fundingReserve >= inst.tier * 35000 && inst.staffCount >= inst.tier * 18) {
          inst.tier += 1;
          inst.staffCount += 10;
          inst.studentOrClientCapacity += 90;
          inst.lifecycleStatus = 'GROWING';
          inst.fundingReserve -= 12000;
          inst.achievementHistoryTh.push(`ยกระดับเป็นสถาบันขั้น ${inst.tier} ในเดือนที่ ${worldMonth}`);
        } else {
          inst.staffCount = Math.min(240, inst.staffCount + 2);
        }
      }

      // Real-cause crisis check (resource depletion < 8% of initial quantity)
      const openCrisisCount = Object.values(civ.crisesById).filter((c) => c.status !== 'RESOLVED').length;
      if (openCrisisCount < 2) {
        const depleted = Object.values(civ.resourceReservesByKey).find(
          (r) => r.initialQuantity > 0 && r.remainingQuantity <= Math.floor(r.initialQuantity * 0.08)
        );
        if (depleted) {
          this.triggerCivilizationCrisisIfCaused(state, e2, {
            crisisType: 'RESOURCE_DEPLETION',
            titleTh: `ภาวะขาดแคลน${depleted.resourceNameTh}`,
            causeSummaryTh: `ปริมาณสำรอง ${depleted.resourceNameTh} ในภูมิภาคลดต่ำกว่าเกณฑ์วิกฤต (${depleted.remainingQuantity}/${depleted.initialQuantity})`,
            affectedRegionIds: [depleted.regionId],
            affectedResourceKeys: [depleted.resourceKey],
            severity: 42,
            originRecordIds: [depleted.reserveId],
          });
        }
      }
    }

    // Recompute derived vectors & evaluate Eras every month when First Gate just happened or every 3 months (fast LOD)
    if (
      (worldType === 'hunter' && state.world.firstGateOpened && civ.profile.worldEraId === 'ERA_HUN_01_MODERN_WORLD') ||
      worldMonth % 3 === 0 ||
      Object.values(civ.regionalProfilesById).some((r) => r.dirty)
    ) {
      this.recomputeRegionalAndWorldDevelopment(state, e2);
      this.evaluateRegionalAndWorldEras(state, e2);
    }
  },

  /**
   * Validates all Phase 11.6 Section 44 Civilization Runtime Invariants.
   */
  validateCivilizationInvariants(state: GameState, e2: Engine2RuntimeState): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const civ = e2.civilization;
    if (!civ) {
      return { valid: false, errors: ['MISSING_CIVILIZATION_RUNTIME_STATE'] };
    }

    // 1. No negative resource reserves & no Hunter gate cores before First Gate
    for (const r of Object.values(civ.resourceReservesByKey)) {
      if (r.remainingQuantity < 0) {
        errors.push(`NEGATIVE_RESOURCE_RESERVE:${r.reserveId}:${r.remainingQuantity}`);
      }
      if (
        state.character.world === 'hunter' &&
        !state.world.firstGateOpened &&
        r.resourceKey === 'res_gate_core' &&
        r.remainingQuantity > 0
      ) {
        errors.push(`PRE_FIRST_GATE_CORE_LEAK:${r.reserveId}`);
      }
    }

    // 2. Technology adoption invariants: eligibleCapacity >= 1, activeUsage <= operationalCapacity <= installedCapacity
    for (const a of Object.values(civ.techAdoptionsByKey)) {
      if (a.eligibleCapacity < 1) errors.push(`INVALID_ELIGIBLE_CAPACITY:${a.adoptionId}`);
      if (a.operationalCapacity > a.installedCapacity) {
        errors.push(`OPERATIONAL_EXCEEDS_INSTALLED:${a.adoptionId}`);
      }
      if (a.activeUsage > a.operationalCapacity) {
        errors.push(`ACTIVE_USAGE_EXCEEDS_OPERATIONAL:${a.adoptionId}`);
      }
      const def = CivilizationContentRegistry2.techById[a.technologyId];
      if (def?.requiresPostFirstGate && !state.world.firstGateOpened) {
        errors.push(`PRE_FIRST_GATE_TECH_ADOPTION:${a.adoptionId}`);
      }
    }

    // 3. Infrastructure invariants: no service before OPERATIONAL/DEGRADED, no pre-First-Gate Hunter infra
    for (const inf of Object.values(civ.infrastructureAssetsById)) {
      if (
        (inf.operationalStatus === 'PLANNED' ||
          inf.operationalStatus === 'APPROVED' ||
          inf.operationalStatus === 'UNDER_CONSTRUCTION' ||
          inf.operationalStatus === 'SUSPENDED' ||
          inf.operationalStatus === 'RETIRED' ||
          inf.operationalStatus === 'DESTROYED') &&
        inf.operationalCapacity > 0
      ) {
        errors.push(`INFRA_SERVICE_WHILE_NOT_OPERATIONAL:${inf.infrastructureId}:${inf.operationalStatus}`);
      }
      const def = CivilizationContentRegistry2.infraById[inf.definitionId];
      if (def?.requiresPostFirstGate && !state.world.firstGateOpened) {
        errors.push(`PRE_FIRST_GATE_INFRA:${inf.infrastructureId}`);
      }
    }

    // 4. Era invariants: Hunter Era >= 2 forbidden before First Gate
    if (state.character.world === 'hunter' && !state.world.firstGateOpened) {
      const wEra = ERA_BY_ID[civ.profile.worldEraId];
      if (wEra && wEra.order >= 2) {
        errors.push(`PRE_FIRST_GATE_WORLD_ERA:${civ.profile.worldEraId}`);
      }
      for (const reg of Object.values(civ.regionalProfilesById)) {
        const rEra = ERA_BY_ID[reg.currentEraId];
        if (rEra && rEra.order >= 2) {
          errors.push(`PRE_FIRST_GATE_REGION_ERA:${reg.regionId}:${reg.currentEraId}`);
        }
      }
    }

    // 5. Knowledge transfers never grant direct mastery
    for (const tx of Object.values(civ.knowledgeTransfersById)) {
      if (tx.masteryGrantedDirectly !== 0) {
        errors.push(`KNOWLEDGE_TRANSFER_GRANTED_FREE_MASTERY:${tx.transferId}`);
      }
    }

    // 6. Treaties never grant free tech
    for (const coop of Object.values(civ.cooperationAgreementsById)) {
      if (coop.grantsFreeTechnology !== false) {
        errors.push(`TREATY_GRANTED_FREE_TECH:${coop.agreementId}`);
      }
    }

    // 7. Closed institutions strictly serviceActive === false
    for (const inst of Object.values(civ.institutionsById)) {
      if ((inst.lifecycleStatus === 'CLOSED' || inst.lifecycleStatus === 'SUSPENDED') && inst.serviceActive) {
        errors.push(`CLOSED_INSTITUTION_STILL_SERVING:${inst.institutionId}`);
      }
    }

    // 8. No dead active lead on in-progress megaprojects
    for (const mp of Object.values(civ.megaprojectsById)) {
      if (mp.status !== 'COMPLETED' && mp.status !== 'TERMINATED') {
        const fig = civ.historicalFiguresByActorId[mp.leadActorId];
        if (fig && !fig.isAlive) {
          errors.push(`DEAD_ACTIVE_MEGAPROJECT_LEAD:${mp.projectId}:${mp.leadActorId}`);
        }
      }
    }

    return { valid: errors.length === 0, errors };
  },

  /**
   * Helper for Read Models & Dev Tools to inspect exact Era eligibility for any region or world.
   */
  inspectEraEligibility(
    state: GameState,
    e2: Engine2RuntimeState,
    regionId?: string
  ): {
    currentEra: EraDefinition2;
    nextEra: EraDefinition2 | null;
    eligible: boolean;
    missingRequirementsTh: string[];
  } {
    const civ = this.ensureCivilizationState(state, e2);
    const eras = getWorldEras(state.character.world);
    if (regionId && civ.regionalProfilesById[regionId]) {
      const reg = civ.regionalProfilesById[regionId];
      const currentEra = ERA_BY_ID[reg.currentEraId] || eras[0];
      const nextEra = eras.find((e) => e.order === currentEra.order + 1) || null;
      if (!nextEra) {
        return { currentEra, nextEra: null, eligible: false, missingRequirementsTh: ['บรรลุยุคสมัยสูงสุดของโลกแล้ว'] };
      }
      const res = checkEraEligibilityForRegion(state, civ, regionId, nextEra);
      return { currentEra, nextEra, eligible: res.eligible, missingRequirementsTh: res.missingTh };
    } else {
      const currentEra = ERA_BY_ID[civ.profile.worldEraId] || eras[0];
      const nextEra = eras.find((e) => e.order === currentEra.order + 1) || null;
      if (!nextEra) {
        return { currentEra, nextEra: null, eligible: false, missingRequirementsTh: ['บรรลุยุคสมัยสูงสุดของโลกแล้ว'] };
      }
      const res = checkEraEligibilityForWorld(state, civ, nextEra);
      return { currentEra, nextEra, eligible: res.eligible, missingRequirementsTh: res.missingTh };
    }
  },
};

export { INSTITUTIONAL_EVOLUTION_PATHS_40, TECH_ADOPTION_PATTERNS_60 };
