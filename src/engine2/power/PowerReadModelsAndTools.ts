import { GameState, RankTier, WorldType } from '../../types/game';
import {
  Engine2RuntimeState,
  EvolutionNode2,
  MissionContextType2,
  PHASE_11_5_POWER_VERSION,
  PowerDeveloperDiagnosticsReport2,
  PowerExplorerReadModel2,
  PowerStatus2,
} from '../types';
import {
  EVOLUTION_NODES_160,
  PowerContentRegistry2,
  validatePowerContent,
} from '../packs/PowerContentPack';
import {
  POWER_STORY_ARCS_30,
  POWER_STORYLET_ARCHETYPES_180,
} from '../packs/PowerNarrativePack';
import { UltimatePowerEngine2 } from './UltimatePowerEngine2';

const STATUS_LABEL_TH: Record<PowerStatus2, string> = {
  NOT_ELIGIBLE: 'ยังไม่ถึงเกณฑ์อายุ 12 ปีบริบูรณ์',
  PENDING_DISCOVERY: 'รอการประเมินและค้นพบพลัง',
  UNAWAKENED: 'พลเรือนไม่ตื่นรู้ (สายอาชีพและเทคโนโลยี)',
  NO_BLESSING: 'ผู้ไร้พรศักดิ์สิทธิ์ (สายเวทมนตร์วิชาการและรูน)',
  AVAILABLE: 'พร้อมใช้งาน',
  ACTIVE: 'เปิดใช้งานปกติ',
  DORMANT: 'อยู่ในภาวะสงบนิ่ง',
  RESTRICTED: 'ถูกจำกัดชั่วคราว',
  SEALED: 'ถูกผนึก',
  LOST: 'สูญเสียพลัง',
  UNKNOWN: 'ยังไม่ทราบแน่ชัด',
};

const RARITY_LABEL_TH: Record<string, string> = {
  Common: 'สามัญ (Common)',
  Uncommon: 'ไม่สามัญ (Uncommon)',
  Rare: 'หายาก (Rare)',
  Epic: 'มหากาพย์ (Epic)',
  Legendary: 'ตำนาน (Legendary)',
  Mythic: 'เทวตำนาน (Mythic)',
  Divine: 'ศักดิ์สิทธิ์สูงสุด (Divine)',
  NONE: 'ไม่มีพลังติดตัว',
};

/**
 * STRICTLY READ-ONLY Power Explorer Read Model.
 * - NEVER mutates state, RNG, or mastery.
 * - NEVER leaks hidden potential or undiscovered evolution node names/effects.
 */
export function buildPowerExplorerReadModel(
  state: GameState,
  e2?: Engine2RuntimeState
): PowerExplorerReadModel2 {
  const worldType: WorldType = (state.character?.world || state.worldType || 'isekai') as WorldType;
  const worldMonth = state.worldMonth ?? state.tick ?? 0;
  const ageMonths = state.character?.ageMonths ?? 0;
  const actorId = state.character?.characterId || `char_${state.seed}_g${state.generationNumber || 1}`;
  const isFirstGateOpened = !!state.world?.firstGateOpened;
  const up = e2?.ultimatePower;

  const inst = up?.powerInstancesByActorId?.[actorId] || null;
  const def = inst ? PowerContentRegistry2.powerById[inst.definitionId] || null : null;
  const lockKey = `milestone_age12_${actorId}`;
  const lockRec = up?.milestoneResolutionLocksByKey?.[lockKey];

  let powerStatus: PowerStatus2 = 'PENDING_DISCOVERY';
  if (ageMonths < 144) {
    powerStatus = 'NOT_ELIGIBLE';
  } else if (inst) {
    powerStatus = inst.currentStatus;
  } else if (lockRec?.outcome === 'NO_BLESSING') {
    powerStatus = 'NO_BLESSING';
  } else if (lockRec?.outcome === 'UNAWAKENED') {
    powerStatus = 'UNAWAKENED';
  } else if (worldType === 'hunter' && !isFirstGateOpened) {
    powerStatus = 'NOT_ELIGIBLE';
  }

  // Compute derived attributes purely (without mutating state)
  const derivedAttributes =
    inst && e2 ? UltimatePowerEngine2.computeDerivedPowerAttributes(state, e2, actorId) : null;

  // Learned skills with honest availability checks
  const learnedMap = up?.learnedSkillsByActorId?.[actorId] || {};
  const learnedSkills: PowerExplorerReadModel2['learnedSkills'] = [];
  for (const [skId, entry] of Object.entries(learnedMap)) {
    const std = PowerContentRegistry2.skillById[skId];
    const cust = up?.customSkillsById?.[skId];
    const skill = std || cust;
    if (!skill) continue;

    const reasons: string[] = [];
    if (std?.isSupernatural && ageMonths < 144) reasons.push('ต้องมีอายุครบ 12 ปีบริบูรณ์');
    if (std?.requiresPostFirstGate && !isFirstGateOpened) reasons.push('ต้องอยู่ในยุคหลัง First Gate');
    const cost = std ? std.resourceCost : cust!.validatedParameters.resourceCost;
    if (inst && inst.usableResourceCurrent < cost) reasons.push(`ทรัพยากรพลังไม่พอ (ต้องการ ${cost})`);

    learnedSkills.push({
      skill,
      isCustom: !!cust,
      mastery: entry.mastery,
      isUsableNow: reasons.length === 0,
      unavailableReasonsTh: reasons,
    });
  }

  // Discovered evolutions ONLY — strictly hide undiscovered nodes (zero spoilers!)
  const discoveredEvolutions: PowerExplorerReadModel2['discoveredEvolutions'] = [];
  let undiscoveredEvolutionHintCount = 0;
  if (inst && def) {
    const graphNodes: EvolutionNode2[] = EVOLUTION_NODES_160.filter((n) => n.graphId === def.evolutionGraphId);
    const completedResearchCount = Object.values(up?.researchProjectsById || {}).filter(
      (p) => p.leadActorId === actorId && p.status === 'COMPLETED'
    ).length;

    for (const node of graphNodes) {
      const isUnlocked = inst.activeEvolutionNodes.includes(node.nodeId);
      const isDiscovered = isUnlocked || inst.discoveredEvolutionNodes.includes(node.nodeId);
      if (!isDiscovered) {
        undiscoveredEvolutionHintCount += 1;
        continue;
      }
      const missing: string[] = [];
      if (!isUnlocked) {
        if (ageMonths < node.requirements.minAgeMonths) {
          missing.push(`อายุขั้นต่ำ ${Math.floor(node.requirements.minAgeMonths / 12)} ปี`);
        }
        if (inst.masteryOverall < node.requirements.minMastery) {
          missing.push(`ความชำนาญพลัง ${node.requirements.minMastery} (มี ${inst.masteryOverall})`);
        }
        if (completedResearchCount < node.requirements.requiredResearchCount) {
          missing.push(`งานวิจัยสำเร็จ ${node.requirements.requiredResearchCount} โครงการ`);
        }
        for (const reqId of node.requiredNodeIds) {
          if (!inst.activeEvolutionNodes.includes(reqId)) {
            missing.push('ต้องปลดล็อกขั้นก่อนหน้า');
          }
        }
        if (node.tier === 3 && !inst.activeEvolutionNodes.some((id) => id.includes('_t2'))) {
          missing.push('ต้องปลดล็อกแขนงขั้นที่ 2 อย่างน้อย 1 แขนง');
        }
        for (const forb of node.forbiddenNodeIds) {
          if (inst.activeEvolutionNodes.includes(forb)) {
            missing.push('ปิดล็อกถาวรเนื่องจากเลือกแขนงตรงข้ามแล้ว');
          }
        }
      }
      discoveredEvolutions.push({
        node,
        isUnlocked,
        canUnlockNow: !isUnlocked && missing.length === 0,
        missingRequirementsTh: missing,
      });
    }
  }

  // Professional applications
  const activeCareerProjectsCount = Object.values(e2?.careerSimulation?.activeProjectsById || {}).filter(
    (p) => (p.leadActorId === actorId || p.contributorIds?.includes(actorId)) && p.status === 'ACTIVE'
  ).length;
  const professionalApplications = (def?.professionalApplications || []).map((app) => {
    const blockers: string[] = [];
    if (!inst || inst.masteryOverall < app.requiredMastery) blockers.push(`ต้องการความชำนาญ ${app.requiredMastery}`);
    if (!inst || inst.usableResourceCurrent < app.powerResourceCost) blockers.push(`ต้องการทรัพยากรพลัง ${app.powerResourceCost}`);
    if ((state.character?.stats?.money || 0) < app.resourceCostMoney) blockers.push(`ต้องการต้นทุน ${app.resourceCostMoney}`);
    if (activeCareerProjectsCount === 0) blockers.push('ต้องมีโครงการวิชาชีพที่เปิดดำเนินการอยู่');
    return { application: app, isEligible: blockers.length === 0, blockersTh: blockers };
  });

  const actorAssessments = Object.values(up?.assessmentsById || {})
    .filter((a) => a.actorId === actorId)
    .sort((a, b) => b.worldMonth - a.worldMonth);
  const latestAssessment = actorAssessments[0] || null;
  const certifiedRank: RankTier =
    latestAssessment?.certifiedRank ||
    state.character?.hunterRank ||
    (inst ? 'E' : 'Unawakened');

  return {
    actorId,
    worldType,
    worldMonth,
    ageMonths,
    isAge12MilestoneReached: ageMonths >= 144,
    isFirstGateOpened,
    powerStatus,
    powerStatusLabelTh: STATUS_LABEL_TH[powerStatus],
    powerDefinition: def,
    powerInstance: inst,
    originalRarityLabelTh: RARITY_LABEL_TH[inst?.originalRarity || 'NONE'],
    currentClassificationLabelTh: RARITY_LABEL_TH[inst?.currentClassification || 'NONE'],
    derivedAttributes,
    individualIdentitySummaryTh: inst?.individualIdentitySummaryTh || STATUS_LABEL_TH[powerStatus],
    identityTags: inst?.identityTags || [],
    limitationsTh: inst?.limitations || [],
    resourceSummary: inst && def ? {
      labelTh: def.resourceModel.nameTh,
      current: inst.usableResourceCurrent,
      max: inst.usableResourceMax,
      recoveryPerMonth: def.resourceModel.recoveryPerMonth,
    } : null,
    learnedSkills,
    discoveredEvolutions,
    undiscoveredEvolutionHintCount,
    activeResearchProjects: Object.values(up?.researchProjectsById || {}).filter(
      (p) => p.leadActorId === actorId && p.status !== 'CANCELLED'
    ),
    completedCustomSkills: Object.values(up?.customSkillsById || {}).filter(
      (s) => s.creatorIds.includes(actorId)
    ),
    professionalApplications,
    hunterCertificationSummary: {
      isHunterWorld: worldType === 'hunter',
      isAwakened: !!inst && worldType === 'hunter',
      hasHunterLicense: !!latestAssessment?.hasHunterLicense || (worldType === 'hunter' && !!inst && ageMonths >= 144),
      certifiedRank,
      estimatedCombatRating: latestAssessment?.estimatedCombatRating || (derivedAttributes?.output || 12),
      latestAssessment,
    },
    recentBreakthroughs: Object.values(up?.breakthroughRecordsById || {})
      .filter((b) => b.characterId === actorId)
      .slice(-8)
      .reverse(),
    recentEffectTraces: (up?.effectTraces || []).filter((t) => t.actorId === actorId).slice(0, 12),
    activeSummons: Object.values(up?.summonedEntitiesById || {}).filter(
      (s) => s.ownerId === actorId && s.active
    ),
  };
}

/**
 * Developer Diagnostics & Inspectors (Read-Only)
 */
export const PowerDeveloperTools2 = {
  buildDiagnosticsReport(
    state: GameState,
    e2?: Engine2RuntimeState
  ): PowerDeveloperDiagnosticsReport2 {
    const contentVal = validatePowerContent();
    const runtimeVal = e2
      ? UltimatePowerEngine2.validatePowerInvariants(state, e2)
      : { valid: true, errors: [] };
    const up = e2?.ultimatePower;

    return {
      version: PHASE_11_5_POWER_VERSION,
      worldMonth: state.worldMonth ?? state.tick ?? 0,
      counts: {
        divineBlessings: contentVal.counts.divineBlessings,
        hunterPowers: contentVal.counts.hunterPowers,
        totalSkills: contentVal.counts.totalSkills,
        commonSkills: contentVal.counts.commonSkills,
        isekaiSkills: contentVal.counts.isekaiSkills,
        hunterSkills: contentVal.counts.hunterSkills,
        evolutionNodes: contentVal.counts.evolutionNodes,
        skillComponents: contentVal.counts.skillComponents,
        fusionPatterns: contentVal.counts.fusionPatterns,
        researchTemplates: contentVal.counts.researchTemplates,
        typedEffectHandlers: contentVal.counts.typedEffectHandlers,
        powerStorylets: POWER_STORYLET_ARCHETYPES_180.length,
        powerStoryArcs: POWER_STORY_ARCS_30.length,
      },
      contentValidation: {
        valid: contentVal.valid,
        errors: contentVal.errors,
      },
      runtimeInvariants: runtimeVal,
      activeInstancesCount: Object.keys(up?.powerInstancesByActorId || {}).length,
      compiledCustomSkillsCount: Object.keys(up?.customSkillsById || {}).length,
      activeResearchCount: Object.values(up?.researchProjectsById || {}).filter((p) => p.status === 'ACTIVE').length,
      activeSummonsCount: Object.values(up?.summonedEntitiesById || {}).filter((s) => s.active).length,
      recentTraces: (up?.effectTraces || []).slice(0, 10),
    };
  },

  simulateMissionCounter(
    state: GameState,
    e2: Engine2RuntimeState,
    missionContext: MissionContextType2,
    missionDifficulty: number,
    enemyTags: string[] = []
  ) {
    const actorId = state.character?.characterId || `char_${state.seed}_g${state.generationNumber || 1}`;
    return UltimatePowerEngine2.evaluateMissionEffectivePower(
      state,
      e2,
      actorId,
      missionContext,
      missionDifficulty,
      enemyTags
    );
  },

  inspectMilestonePauseState(state: GameState) {
    const lock = state.phase104?.schedulerLockState;
    return {
      activeMilestoneId: state.phase104?.activeMilestonePresentation?.milestoneId || null,
      activeMilestoneType: state.phase104?.activeMilestonePresentation?.type || null,
      pendingQueueLength: state.phase104?.pendingMilestoneQueue?.length || 0,
      activePauseReasons: lock?.activePauseReasons || [],
      playbackMode: state.playbackMode || 'MANUAL',
      schedulerGeneration: lock?.schedulerGeneration || 0,
    };
  },
};
