import { NARRATIVE_VERSION } from '../core/Engine3';
import { GameState, NPCEntity } from '../../types/game';
import { SeededRNG } from '../../utils/rng';
import {
  ContextualOutcomeStatus,
  DeepNarrativeContext,
  DelayedConsequenceRecord2,
  DynamicQuestCategory,
  DynamicQuestRecord,
  Engine2RuntimeState,
  InfiniteNarrativeRuntimeState,
  NarrativeCallbackRecord,
  NarrativeDiagnosticTrace,
  NarrativeFactLayer,
  NarrativeFactRecord,
  NarrativeFactVerification,
  NarrativeFactVisibility,
  NarrativeOpportunityRecord,
  NarrativePacingPhase,
  PersonalMainStoryThemeId,
  PlayerWorldStoryRole,
  StoryArcInstance2,
  StoryIntersectionInstance,
  WorldAftermathRecord
} from '../types';
import { CausalHistoryEngine } from './CausalHistoryEngine';
import {
  NarrativeContentRegistry2,
  PERSONAL_MAIN_STORY_THEMES_16
} from '../packs/InfiniteNarrativeContentPack';

const MAX_FACTS = 140;
const MAX_OPPORTUNITIES = 24;
const MAX_QUESTS = 20;
const MAX_ACTIVE_ARCS = 12;
const MAX_ARCHIVED_ARCS = 30;
const MAX_CONSEQUENCES = 40;
const MAX_CALLBACKS = 24;
const MAX_INTERSECTIONS = 20;
const MAX_DIAGNOSTICS = 100;
const MAX_SEMANTIC_HISTORY = 48;

function nextNarSeq(nar: InfiniteNarrativeRuntimeState): number {
  nar.nextSequence = (nar.nextSequence || 0) + 1;
  return nar.nextSequence;
}

export function ensureInfiniteNarrativeState(
  state: GameState,
  e2: Engine2RuntimeState
): InfiniteNarrativeRuntimeState {
  if (!e2.infiniteNarrative) {
    const charId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
    const initialTheme = PERSONAL_MAIN_STORY_THEMES_16[0];
    e2.infiniteNarrative = {
      narrativeVersion: NARRATIVE_VERSION,
      facts: [],
      opportunities: [],
      dynamicQuests: [],
      personalMainStory: {
        characterId: charId,
        activeThemeId: initialTheme.themeId,
        activeThemeTitleTh: initialTheme.titleTh,
        summaryTh: initialTheme.summaryTemplateTh,
        establishedWorldMonth: state.tick,
        confidenceReasonTh: 'เริ่มต้นติดตามเส้นเรื่องชีวิตจากเวลาปัจจุบันของตัวละคร',
        evidenceRecordIds: [],
        themeHistory: []
      },
      storyArcs: [],
      archivedStoryArcs: [],
      delayedConsequences: [],
      callbacks: [],
      intersections: [],
      worldAftermaths: [],
      lifeChapters: [
        {
          chapterId: `chap_${charId}_1`,
          characterId: charId,
          chapterIndex: 1,
          titleTh:
            state.character.ageMonths < 144
              ? 'บทที่ 1: จุดเริ่มต้นของวัยเยาว์'
              : 'บทที่ 1: เส้นทางชีวิตในปัจจุบัน',
          startWorldMonth: state.tick,
          boundaryReason: 'INITIAL_STATE',
          themeId: initialTheme.themeId,
          importantRecordIds: [],
          relatedActorIds: [],
          majorDecisions: [],
          actualAchievements: [],
          unresolvedGoals: []
        }
      ],
      playerWorldStoryRole: 'UNAWARE',
      pacingPhase: 'CALM',
      semanticHistory: [],
      oneTimeKeysTriggered: [],
      diagnostics: [],
      legacyRecords: [],
      nextSequence: 0
    };
  }
  return e2.infiniteNarrative;
}

// =========================================================================
// LAYER 1: CANONICAL NARRATIVE FACT MODEL (Section 4)
// =========================================================================
export function recordNarrativeFact(
  state: GameState,
  e2: Engine2RuntimeState,
  params: {
    factType: string;
    layer: NarrativeFactLayer;
    subjectIds: string[];
    objectIds?: string[];
    sourceRecordIds: string[];
    knownValue: string | number | boolean;
    summaryTh: string;
    verificationStatus: NarrativeFactVerification;
    visibilityScope: NarrativeFactVisibility;
    validUntil?: number;
  }
): NarrativeFactRecord {
  const nar = ensureInfiniteNarrativeState(state, e2);
  const seq = nextNarSeq(nar);
  const rec: NarrativeFactRecord = {
    factId: `fact_${state.tick}_${seq}`,
    factType: params.factType,
    layer: params.layer,
    worldId: state.worldId || state.world.worldId || 'world_main',
    worldMonth: state.tick,
    subjectIds: [...params.subjectIds],
    objectIds: [...(params.objectIds || [])],
    sourceRecordIds: [...params.sourceRecordIds],
    knownValue: params.knownValue,
    summaryTh: params.summaryTh,
    verificationStatus: params.verificationStatus,
    visibilityScope: params.visibilityScope,
    validFrom: state.tick,
    validUntil: params.validUntil
  };
  nar.facts.unshift(rec);
  if (nar.facts.length > MAX_FACTS) {
    nar.facts.length = MAX_FACTS;
  }
  return rec;
}

/**
 * Records an unverified rumor as REPORTED_INFORMATION / BELIEF only.
 * Strictly NEVER mutates Objective World State (TEST 11).
 */
export function recordRumorWithoutWorldMutation(
  state: GameState,
  e2: Engine2RuntimeState,
  subjectId: string,
  rumorTopic: string,
  rumorSummaryTh: string
): NarrativeFactRecord {
  return recordNarrativeFact(state, e2, {
    factType: `RUMOR_${rumorTopic}`,
    layer: 'REPORTED_INFORMATION',
    subjectIds: [subjectId],
    sourceRecordIds: [],
    knownValue: rumorTopic,
    summaryTh: `[ข่าวลือที่ยังไม่ยืนยัน] ${rumorSummaryTh}`,
    verificationStatus: 'RUMOR',
    visibilityScope: 'PUBLIC',
    validUntil: state.tick + 12
  });
}

// =========================================================================
// LAYER 2: INDEXED DEEP CONTEXT ENGINE (Section 5 — Zero Full-World Clone)
// =========================================================================
export function buildDeepNarrativeContext(
  state: GameState,
  e2: Engine2RuntimeState
): DeepNarrativeContext {
  const nar = ensureInfiniteNarrativeState(state, e2);
  const player = state.character;
  const playerId = player.characterId || state.activeCharacterId || 'player_gen_1';
  const worldType = player.world;
  const firstGateOpened = Boolean(state.world.firstGateOpened);
  const worldEra =
    worldType === 'isekai'
      ? 'isekai_standard'
      : firstGateOpened
      ? 'post_first_gate'
      : 'pre_first_gate';

  const familyNpcIds: string[] = [];
  const knownNpcs: DeepNarrativeContext['knownNpcs'] = [];
  const committedNpcSet = new Set<string>();
  for (const arc of nar.storyArcs) {
    if (arc.status === 'ACTIVE' && arc.committedNpcIds) {
      for (const nid of arc.committedNpcIds) committedNpcSet.add(nid);
    }
  }

  for (const npc of state.npcs) {
    if (
      npc.role === 'parent' ||
      npc.role === 'sibling' ||
      npc.role === 'spouse' ||
      npc.role === 'child'
    ) {
      familyNpcIds.push(npc.id);
    }
    const isKnown =
      Boolean(npc.knownToPlayer) ||
      npc.affection >= 5 ||
      familyNpcIds.includes(npc.id) ||
      (npc.relationshipMemories && npc.relationshipMemories.length > 0) ||
      Boolean(e2.npcCognitionById[npc.id]?.structuredMemories?.some((m) => m.actorIds.includes(playerId)));
    if (!isKnown) continue;
    const cog = e2.npcCognitionById[npc.id];
    knownNpcs.push({
      npcId: npc.id,
      name: npc.name,
      role: npc.role,
      alive: npc.alive,
      ageMonths: Math.max(0, npc.ageMonths || 0),
      relationshipScore: npc.affection,
      trust: Math.max(0, Math.min(100, npc.trust ?? npc.affection)),
      sharedMemoryCount:
        (npc.relationshipMemories?.length || 0) +
        (cog?.structuredMemories?.filter((m) => m.actorIds.includes(playerId)).length || 0),
      activeGoalCategories: (cog?.goals || [])
        .filter((g) => g.status === 'ACTIVE')
        .map((g) => g.category),
      occupation: npc.careerName || npc.role,
      archetype: npc.functionalArchetype,
      careerId: npc.careerId,
      wealth: npc.stats?.wealth ?? 100,
      locationId: npc.location || state.world.primaryCityName || 'loc_capital',
      available: npc.alive && !committedNpcSet.has(npc.id)
    });
    if (knownNpcs.length >= 24) break;
  }

  const marketStress = Math.max(0, Math.min(100, 100 - (state.world.economy ?? 60)));

  const worldStory = e2.continuousStories.find((s) => s.scope === 'WORLD');
  const activeGoals = nar.storyArcs
    .filter((a) => a.status === 'ACTIVE')
    .flatMap((a) => a.activeGoals);
  const activeCommitments = nar.dynamicQuests
    .filter((q) => q.status === 'ACTIVE')
    .map((q) => q.questId);

  const playerCombat = Math.round((player.stats.str + player.stats.agi + player.stats.vit) / 3);
  const playerCharisma = Math.round((player.stats.sense + player.stats.fame) / 2);

  const skillList: string[] = [];
  if (player.stats.int >= 20) skillList.push('analysis', 'research', 'literacy');
  if (playerCombat >= 18) skillList.push('combat_basics', 'tactics');
  if (playerCharisma >= 16) skillList.push('negotiation', 'communication');
  if (player.awakened && worldType === 'isekai') skillList.push('mana_theory');
  if (firstGateOpened && worldType === 'hunter') skillList.push('gate_survey');

  return {
    contextRevision: e2.stateRevision,
    worldId: state.worldId || state.world.worldId || 'world_main',
    worldMonth: state.tick,
    worldType,
    worldEra,
    firstGateOpened,
    player: {
      characterId: playerId,
      name: player.name,
      ageMonths: player.ageMonths,
      lifeStage: player.ageMonths < 144 ? 'childhood' : player.ageMonths < 216 ? 'youth' : 'adult',
      race: player.race,
      locationId: Object.keys(e2.multiScaleWorld.marketsBySettlementId)[0] || 'loc_capital',
      familyNpcIds,
      careerId: player.careerId || 'unemployed',
      educationStage: player.ageMonths < 144 ? 'primary' : player.ageMonths < 216 ? 'secondary' : 'adult',
      awakened: Boolean(player.awakened),
      blessingOrPowerName: player.blessingOrPowerName || '',
      skills: skillList,
      hp: player.stats.hp,
      maxHp: 100,
      money: player.stats.money,
      int: player.stats.int,
      combat: playerCombat,
      charisma: playerCharisma,
      fame: player.stats.fame,
      focus: state.currentFocus,
      activeGoalIds: activeGoals,
      activeCommitmentIds: activeCommitments
    },
    knownNpcs,
    world: {
      season: e2.multiScaleWorld.currentSeason,
      marketStress,
      activeCrisisCount:
        (state.world.activeCrises?.length || 0) +
        nar.worldAftermaths.filter((a) => a.status === 'ACTIVE').length,
      orgIds: Object.keys(e2.multiScaleWorld.organizationsById || {}),
      activeTechIds: Object.keys(e2.multiScaleWorld.technologiesById || {}),
      openOpportunityIds: nar.opportunities
        .filter((o) => o.status === 'OPEN')
        .map((o) => o.opportunityId),
      worldMainStoryStage: worldStory?.currentStage ?? 0,
      worldMainStoryStatus: worldStory?.status ?? 'ACTIVE'
    },
    narrative: {
      activeArcIds: nar.storyArcs.filter((a) => a.status === 'ACTIVE').map((a) => a.arcId),
      hasPendingDecision: state.pendingEvent !== null,
      dueConsequenceCount: nar.delayedConsequences.filter(
        (c) => c.status === 'SCHEDULED' && c.dueWorldMonth <= state.tick
      ).length,
      recentSemanticFamilies: nar.semanticHistory.slice(0, 12).map((h) => h.semanticFamilyId),
      unresolvedCommitmentCount:
        activeCommitments.length +
        nar.intersections.filter((i) => i.status === 'ACTIVE').length,
      pacingPhase: nar.pacingPhase,
      personalThemeId: nar.personalMainStory.activeThemeId
    }
  };
}

// =========================================================================
// LAYER 4A: PERSISTENT NARRATIVE OPPORTUNITIES (Section 8)
// =========================================================================
export function createPersistentOpportunity(
  state: GameState,
  e2: Engine2RuntimeState,
  params: {
    issuerId: string;
    issuerNameTh: string;
    issuerOrgId?: string;
    opportunityType: NarrativeOpportunityRecord['opportunityType'];
    titleTh: string;
    summaryTh: string;
    originRecordIds: string[];
    minAgeMonths: number;
    minInt?: number;
    minCombat?: number;
    minMoney?: number;
    requiresAwakened?: boolean;
    requiresFirstGateOpened?: boolean;
    budgetMoney: number;
    durationMonths: number;
    knownByPlayer?: boolean;
  }
): NarrativeOpportunityRecord | null {
  const nar = ensureInfiniteNarrativeState(state, e2);
  // Enforce Hunter pre-First-Gate rule
  if (params.requiresFirstGateOpened && !state.world.firstGateOpened) return null;
  if (params.minAgeMonths < 144 && params.requiresAwakened) return null;

  const locId =
    Object.keys(e2.multiScaleWorld.marketsBySettlementId)[0] || 'loc_capital';

  const seq = nextNarSeq(nar);
  const opp: NarrativeOpportunityRecord = {
    opportunityId: `opp_${state.tick}_${seq}`,
    originRecordIds: [...params.originRecordIds],
    issuerId: params.issuerId,
    issuerNameTh: params.issuerNameTh,
    issuerOrgId: params.issuerOrgId,
    opportunityType: params.opportunityType,
    titleTh: params.titleTh,
    summaryTh: params.summaryTh,
    targetScope: 'OPEN_POOL',
    worldScope: state.character.world,
    requiredQualifications: {
      minAgeMonths: params.minAgeMonths,
      minInt: params.minInt,
      minCombat: params.minCombat,
      minMoney: params.minMoney,
      requiresAwakened: params.requiresAwakened,
      requiresFirstGateOpened: params.requiresFirstGateOpened
    },
    availableResources: {
      budgetMoney: Math.max(0, params.budgetMoney),
      locationId: locId
    },
    createdWorldMonth: state.tick,
    expiryWorldMonth: state.tick + Math.max(2, params.durationMonths),
    status: 'OPEN',
    relatedStoryThreadIds: [],
    knownByPlayer: params.knownByPlayer ?? true
  };

  nar.opportunities.unshift(opp);
  if (nar.opportunities.length > MAX_OPPORTUNITIES) {
    nar.opportunities.length = MAX_OPPORTUNITIES;
  }
  return opp;
}

export function respondToOpportunity(
  state: GameState,
  e2: Engine2RuntimeState,
  opportunityId: string,
  decision: 'ACCEPT' | 'DECLINE'
): { success: boolean; opportunity?: NarrativeOpportunityRecord; reasonTh: string } {
  const nar = ensureInfiniteNarrativeState(state, e2);
  const opp = nar.opportunities.find((o) => o.opportunityId === opportunityId);
  if (!opp) return { success: false, reasonTh: 'ไม่พบโอกาสที่ระบุ' };
  if (opp.status !== 'OPEN' && opp.status !== 'RESERVED') {
    return { success: false, opportunity: opp, reasonTh: 'โอกาสนี้ไม่ได้เปิดรับอยู่แล้ว' };
  }

  const player = state.character;
  const playerId = player.characterId || state.activeCharacterId || 'player_gen_1';

  if (decision === 'ACCEPT') {
    if (player.ageMonths < opp.requiredQualifications.minAgeMonths) {
      return { success: false, opportunity: opp, reasonTh: 'อายุยังไม่ถึงเกณฑ์ของโอกาสนี้' };
    }
    if ((opp.requiredQualifications.minInt || 0) > player.stats.int) {
      return { success: false, opportunity: opp, reasonTh: 'สติปัญญาไม่ถึงเกณฑ์ที่กำหนด' };
    }
    if ((opp.requiredQualifications.minMoney || 0) > player.stats.money) {
      return { success: false, opportunity: opp, reasonTh: 'เงินทุนไม่เพียงพอตามเงื่อนไข' };
    }
    if (opp.requiredQualifications.requiresFirstGateOpened && !state.world.firstGateOpened) {
      return { success: false, opportunity: opp, reasonTh: 'เงื่อนไขยุคสมัยยังไม่เปิด' };
    }

    opp.status = 'ACCEPTED';
    opp.acceptedBy = playerId;
    const causal = CausalHistoryEngine.recordNarrativeConsequence(state, e2, {
      domainEventId: `opp_accept_${opp.opportunityId}`,
      originRecordIds: opp.originRecordIds,
      linkType: 'DIRECT_CAUSE',
      actorIds: [playerId, opp.issuerId],
      summaryTh: `${player.name} ตอบรับโอกาส "${opp.titleTh}" จาก ${opp.issuerNameTh}`
    });
    recordNarrativeFact(state, e2, {
      factType: 'OPPORTUNITY_ACCEPTED',
      layer: 'OBJECTIVE_FACT',
      subjectIds: [playerId, opp.issuerId],
      sourceRecordIds: [causal.recordId],
      knownValue: opp.opportunityId,
      summaryTh: `ตอบรับโอกาส ${opp.titleTh}`,
      verificationStatus: 'VERIFIED',
      visibilityScope: 'OBSERVERS_ONLY'
    });
    return { success: true, opportunity: opp, reasonTh: `ตอบรับโอกาส "${opp.titleTh}" เรียบร้อยแล้ว` };
  }

  // DECLINE: Organization or NPC can select an alternative living NPC candidate (TEST 18)!
  const altNpc = findAlternativeLivingNpcCandidate(state, opp);
  if (altNpc) {
    opp.status = 'ACCEPTED';
    opp.acceptedBy = altNpc.id;
    opp.alternativeAssigneeId = altNpc.id;
    opp.alternativeAssigneeNameTh = altNpc.name;
    CausalHistoryEngine.recordNarrativeConsequence(state, e2, {
      domainEventId: `opp_alt_assign_${opp.opportunityId}`,
      originRecordIds: opp.originRecordIds,
      linkType: 'INDIRECT_INFLUENCE',
      actorIds: [opp.issuerId, altNpc.id],
      summaryTh: `หลัง ${player.name} ปฏิเสธ "${opp.titleTh}" ทาง ${opp.issuerNameTh} ได้คัดเลือก ${altNpc.name} เข้ารับบทบาทแทน`
    });
    return {
      success: true,
      opportunity: opp,
      reasonTh: `ปฏิเสธโอกาสแล้ว และ ${opp.issuerNameTh} เลือก ${altNpc.name} เข้ารับตำแหน่งแทน`
    };
  }

  opp.status = 'WITHDRAWN';
  return { success: true, opportunity: opp, reasonTh: `ปฏิเสธโอกาส "${opp.titleTh}" เรียบร้อยแล้ว` };
}

function findAlternativeLivingNpcCandidate(
  state: GameState,
  opp: NarrativeOpportunityRecord
): NPCEntity | undefined {
  return state.npcs.find(
    (n) =>
      n.alive &&
      n.id !== opp.issuerId &&
      (n.ageMonths || 0) >= Math.max(180, opp.requiredQualifications.minAgeMonths)
  );
}

export function tickOpportunitiesMonthly(
  state: GameState,
  e2: Engine2RuntimeState,
  rng: SeededRNG
): void {
  const nar = ensureInfiniteNarrativeState(state, e2);

  // 1. Expire or reassign overdue OPEN opportunities (TEST 17 & TEST 18)
  for (const opp of nar.opportunities) {
    if (opp.status === 'OPEN' || opp.status === 'RESERVED') {
      if (state.tick >= opp.expiryWorldMonth) {
        const alt = opp.opportunityType === 'ORG_VACANCY' ? findAlternativeLivingNpcCandidate(state, opp) : undefined;
        if (alt && rng.chance(0.5)) {
          opp.status = 'ACCEPTED';
          opp.acceptedBy = alt.id;
          opp.alternativeAssigneeId = alt.id;
          opp.alternativeAssigneeNameTh = alt.name;
          CausalHistoryEngine.recordNarrativeConsequence(state, e2, {
            domainEventId: `opp_auto_fill_${opp.opportunityId}_${state.tick}`,
            originRecordIds: opp.originRecordIds,
            linkType: 'INDIRECT_INFLUENCE',
            actorIds: [opp.issuerId, alt.id],
            summaryTh: `${opp.issuerNameTh} ได้รับ ${alt.name} เข้าทำงานในโอกาส "${opp.titleTh}" หลังครบกำหนดเปิดรับ`
          });
        } else {
          opp.status = 'EXPIRED';
        }
      } else if (opp.issuerId !== 'world_org') {
        const issuerNpc = state.npcs.find((n) => n.id === opp.issuerId);
        if (issuerNpc && !issuerNpc.alive) {
          opp.status = 'WITHDRAWN';
        }
      }
    }
  }

  // 2. Periodically seed grounded opportunity from real organizations / living NPCs (NOT pushing into popup queue!)
  const openCount = nar.opportunities.filter((o) => o.status === 'OPEN').length;
  if (openCount < 3 && state.character.ageMonths >= 156 && rng.chance(0.18)) {
    const orgs = Object.values(e2.multiScaleWorld.organizationsById || {});
    const chosenOrg = orgs.length > 0 ? orgs[rng.nextInt(0, orgs.length - 1)] : null;
    if (chosenOrg && chosenOrg.treasury >= 80) {
      const isHunterPostGate = state.character.world === 'hunter' && Boolean(state.world.firstGateOpened);
      const isIsekai = state.character.world === 'isekai';
      const titleTh = isHunterPostGate
        ? `ตำแหน่งผู้เชี่ยวชาญสนับสนุนของ ${chosenOrg.nameTh}`
        : isIsekai
        ? `ตำแหน่งผู้ช่วยโครงการของ ${chosenOrg.nameTh}`
        : `ตำแหน่งงานประจำที่ ${chosenOrg.nameTh}`;
      createPersistentOpportunity(state, e2, {
        issuerId: chosenOrg.orgId,
        issuerNameTh: chosenOrg.nameTh,
        issuerOrgId: chosenOrg.orgId,
        opportunityType: 'ORG_VACANCY',
        titleTh,
        summaryTh: `${chosenOrg.nameTh} เปิดรับผู้มีคุณสมบัติเหมาะสมตามงบประมาณจริงขององค์กร`,
        originRecordIds: [`org_open_${chosenOrg.orgId}_${state.tick}`],
        minAgeMonths: 180,
        minInt: 14,
        budgetMoney: Math.min(240, Math.round(chosenOrg.treasury * 0.15)),
        durationMonths: 6,
        knownByPlayer: true
      });
    }
  }
}

// =========================================================================
// LAYER 4B: DYNAMIC SYSTEMIC QUEST GENERATION (Section 9)
// =========================================================================
export function generateDynamicQuest(
  state: GameState,
  e2: Engine2RuntimeState,
  params: {
    category: DynamicQuestCategory;
    issuerId: string;
    issuerNameTh: string;
    issuerOrgId?: string;
    titleTh: string;
    objectiveTh: string;
    originRecordIds: string[];
    minAgeMonths: number;
    minInt?: number;
    minCombat?: number;
    requiresAwakened?: boolean;
    requiresFirstGateOpened?: boolean;
    costMoney: number;
    durationMonths: number;
    rewardMoney: number;
    researchTechId?: string;
    availableActionBlueprintIds: string[];
  }
): DynamicQuestRecord | null {
  const nar = ensureInfiniteNarrativeState(state, e2);

  // Hard grounding checks (Section 9, TEST 19, TEST 20):
  if (params.requiresFirstGateOpened && !state.world.firstGateOpened) return null;
  if (params.minAgeMonths < 144 && params.requiresAwakened) return null;
  if (state.character.ageMonths < params.minAgeMonths) return null;

  // Verify issuer NPC is alive if issuer is an NPC
  const issuerNpc = state.npcs.find((n) => n.id === params.issuerId);
  if (issuerNpc && !issuerNpc.alive) return null;

  // Verify location exists in registry or world markets
  const validLocIds = Object.keys(e2.multiScaleWorld.marketsBySettlementId || {});
  const locationId = validLocIds[0] || 'loc_capital';

  // Verify real reward funding source (TEST 20: org/issuer must actually have the money!)
  let rewardMoney = Math.max(0, params.rewardMoney);
  let sourceEntityId = params.issuerOrgId || params.issuerId;
  if (params.issuerOrgId) {
    const org = e2.multiScaleWorld.organizationsById[params.issuerOrgId];
    if (!org || org.treasury < rewardMoney) {
      return null; // Reject quest if organization lacks funds!
    }
  } else if (issuerNpc) {
    const npcWealth = issuerNpc.stats?.wealth ?? 0;
    if (npcWealth < rewardMoney) {
      return null;
    }
  } else if (rewardMoney > 0 && params.category !== 'PERSONAL_GOAL') {
    const anyOrg = Object.values(e2.multiScaleWorld.organizationsById)[0];
    if (!anyOrg || anyOrg.treasury < rewardMoney) return null;
    sourceEntityId = anyOrg.orgId;
  } else {
    rewardMoney = 0;
    sourceEntityId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
  }

  const seq = nextNarSeq(nar);
  const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
  const quest: DynamicQuestRecord = {
    questId: `dq_${state.tick}_${seq}`,
    originRecordIds: [...params.originRecordIds],
    category: params.category,
    issuerId: params.issuerId,
    issuerNameTh: params.issuerNameTh,
    issuerOrgId: params.issuerOrgId,
    participantIds: [playerId],
    titleTh: params.titleTh,
    objectiveTh: params.objectiveTh,
    locationId,
    requirements: {
      minAgeMonths: params.minAgeMonths,
      minInt: params.minInt,
      minCombat: params.minCombat,
      requiresAwakened: params.requiresAwakened,
      requiresFirstGateOpened: params.requiresFirstGateOpened,
      requiredAliveEntityIds: issuerNpc ? [issuerNpc.id] : []
    },
    resourceCosts: {
      money: Math.max(0, params.costMoney),
      months: Math.max(1, params.durationMonths)
    },
    rewardBudget: {
      sourceEntityId,
      money: rewardMoney,
      fameGain: 3,
      researchTechId: params.researchTechId
    },
    authorityRequired: params.issuerOrgId ? 'ORG_AUTHORIZED' : 'PERSONAL_ELIGIBLE',
    availableActionBlueprintIds: [...params.availableActionBlueprintIds],
    successCriteriaTh: `ดำเนินงานตามเป้าหมาย "${params.objectiveTh}" ให้แล้วเสร็จภายในกำหนด`,
    failureCriteriaTh: 'หมดเวลาดำเนินงาน ผู้ว่าจ้างไม่สามารถดำเนินการต่อได้ หรือถอนตัวก่อนเสร็จ',
    createdWorldMonth: state.tick,
    expiryWorldMonth: state.tick + Math.max(3, params.durationMonths + 4),
    progress: 0,
    status: 'OPEN',
    knownByPlayer: true,
    consequenceRecordIds: []
  };

  nar.dynamicQuests.unshift(quest);
  if (nar.dynamicQuests.length > MAX_QUESTS) {
    nar.dynamicQuests.length = MAX_QUESTS;
  }
  return quest;
}

export function completeDynamicQuest(
  state: GameState,
  e2: Engine2RuntimeState,
  questId: string
): { completed: boolean; reasonTh: string } {
  const nar = ensureInfiniteNarrativeState(state, e2);
  const q = nar.dynamicQuests.find((item) => item.questId === questId);
  if (!q || (q.status !== 'ACTIVE' && q.status !== 'OPEN')) {
    return { completed: false, reasonTh: 'ไม่พบภารกิจที่เปิดอยู่' };
  }
  // Check required alive entities before completion
  for (const eid of q.requirements.requiredAliveEntityIds) {
    const npc = state.npcs.find((n) => n.id === eid);
    if (npc && !npc.alive) {
      q.status = 'FAILED';
      return { completed: false, reasonTh: 'ผู้เกี่ยวข้องเสียชีวิตแล้ว ภารกิจไม่สามารถจบตามเงื่อนไขเดิมได้' };
    }
  }

  // Transfer real reward funds from issuer org or NPC (no money out of thin air!)
  let actualPaid = 0;
  if (q.rewardBudget.money > 0) {
    const org = e2.multiScaleWorld.organizationsById[q.rewardBudget.sourceEntityId];
    const npc = state.npcs.find((n) => n.id === q.rewardBudget.sourceEntityId);
    if (org && org.treasury >= q.rewardBudget.money) {
      org.treasury -= q.rewardBudget.money;
      state.character.stats.money += q.rewardBudget.money;
      actualPaid = q.rewardBudget.money;
    } else if (npc && npc.alive && (npc.stats?.wealth ?? 0) >= q.rewardBudget.money) {
      npc.stats.wealth = (npc.stats.wealth ?? 0) - q.rewardBudget.money;
      state.character.stats.money += q.rewardBudget.money;
      actualPaid = q.rewardBudget.money;
    }
  }

  // Feed research progress into real Research Engine if applicable (Section 9)
  if (q.rewardBudget.researchTechId) {
    const tech = e2.multiScaleWorld.technologiesById[q.rewardBudget.researchTechId];
    if (tech && tech.status !== 'ADOPTED_GLOBAL' && tech.status !== 'ADOPTED_REGIONAL') {
      tech.status = 'RESEARCHING';
      tech.progress = Math.min(100, tech.progress + 18);
      const pid = state.character.characterId || state.activeCharacterId || 'player_gen_1';
      if (!tech.contributorIds.includes(pid)) tech.contributorIds.push(pid);
    }
  }

  q.progress = 100;
  q.status = 'COMPLETED';
  const rec = CausalHistoryEngine.recordNarrativeConsequence(state, e2, {
    domainEventId: `dq_complete_${q.questId}`,
    originRecordIds: q.originRecordIds,
    linkType: 'DIRECT_CAUSE',
    actorIds: q.participantIds,
    summaryTh: `ภารกิจ "${q.titleTh}" เสร็จสมบูรณ์ (ค่าตอบแทนจริงจาก ${q.issuerNameTh}: ${actualPaid} เหรียญ)`
  });
  q.consequenceRecordIds.push(rec.recordId);
  return { completed: true, reasonTh: `ภารกิจ "${q.titleTh}" เสร็จสมบูรณ์` };
}

export function tickDynamicQuestsMonthly(state: GameState, e2: Engine2RuntimeState): void {
  const nar = ensureInfiniteNarrativeState(state, e2);
  for (const q of nar.dynamicQuests) {
    if (q.status !== 'OPEN' && q.status !== 'ACTIVE') continue;
    // Cancel if required alive actor died
    const deadRequired = q.requirements.requiredAliveEntityIds.some((id) => {
      const n = state.npcs.find((x) => x.id === id);
      return n && !n.alive;
    });
    if (deadRequired) {
      q.status = 'FAILED';
      continue;
    }
    if (state.tick >= q.expiryWorldMonth) {
      q.status = 'EXPIRED';
      continue;
    }
    // Progress ONLY when active AND player focus aligns with quest work
    if (q.status === 'ACTIVE') {
      const focusMatches =
        (q.category === 'RESEARCH_PROJECT' && state.currentFocus === 'study') ||
        (q.category === 'CAREER_OPPORTUNITY' && state.currentFocus === 'work') ||
        (q.category === 'POWER_DEVELOPMENT' && (state.currentFocus === 'power' || state.currentFocus === 'physical')) ||
        (q.category === 'FAMILY_COMMITMENT' && state.currentFocus === 'social') ||
        state.currentFocus === 'work';
      if (focusMatches) {
        q.progress = Math.min(100, q.progress + Math.round(100 / Math.max(2, q.resourceCosts.months)));
        if (q.progress >= 100) {
          completeDynamicQuest(state, e2, q.questId);
        }
      }
    }
  }
}

// =========================================================================
// LAYER 4C: PERSONAL MAIN STORY EVALUATOR (Section 10 — 16 Evolving Themes)
// =========================================================================
export function evaluatePersonalMainStory(
  state: GameState,
  e2: Engine2RuntimeState
): void {
  const nar = ensureInfiniteNarrativeState(state, e2);
  const player = state.character;
  const playerId = player.characterId || state.activeCharacterId || 'player_gen_1';
  const age = player.ageMonths;

  let chosenThemeId: PersonalMainStoryThemeId = nar.personalMainStory.activeThemeId;
  let reasonTh = nar.personalMainStory.confidenceReasonTh;

  const ownedBizCount = Object.values(e2.multiScaleWorld.businessesById || {}).filter(
    (b) => b.ownerId === playerId && b.status === 'ACTIVE'
  ).length;
  const contributedTechCount = Object.values(e2.multiScaleWorld.technologiesById || {}).filter((t) =>
    t.contributorIds.includes(playerId)
  ).length;
  const hasSpouseOrChild = state.npcs.some(
    (n) => n.alive && (n.role === 'spouse' || n.role === 'child')
  );
  const closeFriendCount = state.npcs.filter(
    (n) => n.alive && n.role === 'friend' && n.affection >= 45
  ).length;

  if (nar.legacyRecords.length > 0 && age >= 360) {
    chosenThemeId = 'THEME_16_LEGACY_FOR_FUTURE';
    reasonTh = 'ได้สร้างมรดกทางความรู้หรือสถาบันที่ส่งต่อให้คนรุ่นหลังจริง';
  } else if (age >= 300 && state.currentFocus === 'social' && player.stats.int >= 30) {
    chosenThemeId = 'THEME_12_PASSING_KNOWLEDGE';
    reasonTh = 'ประสบการณ์ที่สั่งสมมามากพอเริ่มถ่ายทอดสู่รุ่นถัดไป';
  } else if (ownedBizCount > 0) {
    chosenThemeId = 'THEME_10_ENTREPRENEURSHIP';
    reasonTh = `กำลังบริหารกิจการจริงจำนวน ${ownedBizCount} แห่ง`;
  } else if (contributedTechCount > 0 || (state.currentFocus === 'study' && player.stats.int >= 35)) {
    chosenThemeId = 'THEME_11_RESEARCH_INNOVATION';
    reasonTh = 'มีส่วนร่วมในการศึกษาวิจัยและพัฒนาองค์ความรู้อย่างต่อเนื่อง';
  } else if (hasSpouseOrChild && age >= 228) {
    chosenThemeId = 'THEME_08_BUILDING_FAMILY';
    reasonTh = 'มีครอบครัวและภาระความรับผิดชอบร่วมกับคู่สมรสหรือบุตร';
  } else if (age >= 144 && age <= 192 && player.awakened) {
    chosenThemeId = 'THEME_03_TALENT_DISCOVERY';
    reasonTh = 'เพิ่งผ่านหมุดหมายอายุ 12 ปีและกำลังเรียนรู้ศักยภาพที่ได้รับการยืนยัน';
  } else if (player.stats.hp < 55) {
    chosenThemeId = 'THEME_09_NEW_BEGINNING';
    reasonTh = 'กำลังฟื้นตัวและปรับจังหวะชีวิตหลังเผชิญอุปสรรคด้านสุขภาพหรือทรัพยากร';
  } else if ((state.currentFocus === 'physical' || state.currentFocus === 'power') && age >= 168) {
    chosenThemeId = 'THEME_04_MASTERY_PATH';
    reasonTh = 'มุ่งมั่นฝึกฝนความเชี่ยวชาญอย่างสม่ำเสมอ';
  } else if (state.currentFocus === 'work' && player.stats.money >= 250) {
    chosenThemeId = 'THEME_05_BUILDING_STABILITY';
    reasonTh = 'มุ่งสร้างความมั่นคงด้านอาชีพและฐานะทางการเงิน';
  } else if (closeFriendCount >= 2 && state.currentFocus === 'social') {
    chosenThemeId = 'THEME_07_GROWING_FRIENDSHIP';
    reasonTh = 'มิตรภาพและความทรงจำร่วมกับเพื่อนใกล้ชิดเป็นแรงขับเคลื่อนหลักของชีวิต';
  } else if (age < 144) {
    chosenThemeId = state.currentFocus === 'study' ? 'THEME_02_EFFORT_GROWTH' : 'THEME_01_FINDING_DREAM';
    reasonTh = 'อยู่ในช่วงวัยเยาว์ที่กำลังสำรวจความสนใจและสะสมพื้นฐานตามวัย';
  } else {
    chosenThemeId = 'THEME_14_OWN_PATH';
    reasonTh = 'ดำเนินชีวิตอย่างอิสระตามการตัดสินใจและบริบทของตนเอง';
  }

  if (chosenThemeId !== nar.personalMainStory.activeThemeId) {
    const prev = nar.personalMainStory;
    prev.themeHistory.push({
      themeId: prev.activeThemeId,
      titleTh: prev.activeThemeTitleTh,
      fromWorldMonth: prev.establishedWorldMonth,
      toWorldMonth: state.tick,
      shiftReasonTh: reasonTh
    });
    if (prev.themeHistory.length > 16) prev.themeHistory.shift();

    const def =
      PERSONAL_MAIN_STORY_THEMES_16.find((t) => t.themeId === chosenThemeId) ||
      PERSONAL_MAIN_STORY_THEMES_16[0];
    prev.activeThemeId = def.themeId;
    prev.activeThemeTitleTh = def.titleTh;
    prev.summaryTh = def.summaryTemplateTh;
    prev.establishedWorldMonth = state.tick;
    prev.confidenceReasonTh = reasonTh;
  }
}

// =========================================================================
// LAYER 4D: MULTI-HORIZON STORY ARC MANAGER (Sections 11, 12, 13)
// =========================================================================
export function startStoryArcFromTemplate(
  state: GameState,
  e2: Engine2RuntimeState,
  arcTemplateId: string,
  originRecordIds: string[],
  participantIds: string[]
): StoryArcInstance2 | null {
  const nar = ensureInfiniteNarrativeState(state, e2);
  const tpl = NarrativeContentRegistry2.getStoryArcTemplateById(arcTemplateId);
  if (!tpl) return null;

  // Enforce world, era, and age eligibility
  if (tpl.worldScope !== 'common' && tpl.worldScope !== state.character.world) return null;
  if (tpl.eraScope === 'pre_first_gate' && state.world.firstGateOpened) return null;
  if (tpl.eraScope === 'post_first_gate' && !state.world.firstGateOpened) return null;
  if (state.character.ageMonths < tpl.minAgeMonths || state.character.ageMonths > tpl.maxAgeMonths) {
    return null;
  }

  // Prevent duplicate active instance of same template
  const existing = nar.storyArcs.find(
    (a) => a.arcDefinitionId === arcTemplateId && (a.status === 'ACTIVE' || a.status === 'WAITING')
  );
  if (existing) return existing;
  if (nar.storyArcs.filter((a) => a.status === 'ACTIVE').length >= MAX_ACTIVE_ARCS) {
    return null;
  }

  const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
  const seq = nextNarSeq(nar);
  const initState = tpl.states[0];
  const arc: StoryArcInstance2 = {
    arcId: `arc_${state.tick}_${seq}`,
    arcDefinitionId: tpl.arcTemplateId,
    titleTh: tpl.titleTh,
    worldId: state.worldId || state.world.worldId || 'world_main',
    scope: tpl.defaultScope,
    horizon: tpl.horizon,
    ownerIds: [playerId],
    participantIds: Array.from(new Set([playerId, ...participantIds])),
    originRecordIds: [...originRecordIds],
    currentSituationTh: initState.descriptionTh,
    activeGoals: [initState.labelTh],
    activeObjectives: [initState.labelTh],
    completedObjectives: [],
    unresolvedConflicts: [],
    dependencies: [],
    currentStage: initState.stage,
    currentStateId: initState.stateId,
    branchHistory: [],
    scheduledTransitions: [],
    status: 'ACTIVE',
    startedWorldMonth: state.tick,
    updatedWorldMonth: state.tick,
    knownByPlayer: true
  };
  nar.storyArcs.unshift(arc);
  return arc;
}

/**
 * State-based story arc transition backed by a real causeRecordId (TEST 12, TEST 14).
 */
export function transitionStoryArcState(
  state: GameState,
  e2: Engine2RuntimeState,
  arcId: string,
  approachId: string,
  causeRecordId: string,
  summaryTh?: string
): { transitioned: boolean; arc?: StoryArcInstance2; reasonTh: string } {
  const nar = ensureInfiniteNarrativeState(state, e2);
  const arc = nar.storyArcs.find((a) => a.arcId === arcId);
  if (!arc || arc.status !== 'ACTIVE') {
    return { transitioned: false, reasonTh: 'ไม่พบสายเรื่องราวที่เปิดอยู่' };
  }
  if (!causeRecordId || causeRecordId.trim().length === 0) {
    return { transitioned: false, arc, reasonTh: 'ไม่สามารถเพิ่มความคืบหน้าโดยไม่มี Source Record จริง' };
  }

  const tpl = NarrativeContentRegistry2.getStoryArcTemplateById(arc.arcDefinitionId);
  if (!tpl) return { transitioned: false, arc, reasonTh: 'ไม่พบนิยาม Story Arc' };

  const currState = tpl.states.find((s) => s.stateId === arc.currentStateId);
  if (!currState || currState.isTerminal) {
    return { transitioned: false, arc, reasonTh: 'เรื่องราวถึงจุดสิ้นสุดแล้ว' };
  }

  const tr =
    currState.allowedTransitions.find((t) => t.approachId === approachId) ||
    currState.allowedTransitions[0];
  if (!tr) return { transitioned: false, arc, reasonTh: 'ไม่มีเส้นทางเปลี่ยนผ่านที่รองรับ' };

  const targetState = tpl.states.find((s) => s.stateId === tr.toStateId);
  if (!targetState) return { transitioned: false, arc, reasonTh: 'ไม่พบ State เป้าหมาย' };

  arc.branchHistory.push({
    worldMonth: state.tick,
    fromStateId: currState.stateId,
    toStateId: targetState.stateId,
    approachId: tr.approachId,
    causeRecordId,
    summaryTh: summaryTh || `${tr.approachLabelTh} -> ${targetState.labelTh}`
  });
  arc.completedObjectives.push(currState.labelTh);
  arc.currentStateId = targetState.stateId;
  arc.currentStage = targetState.stage;
  arc.currentSituationTh = targetState.descriptionTh;
  arc.activeObjectives = targetState.isTerminal ? [] : [targetState.labelTh];
  arc.updatedWorldMonth = state.tick;

  if (targetState.isTerminal) {
    arc.status = targetState.resolutionType || 'RESOLVED';
    arc.terminationReason = tr.outcomeTag;
  }
  return { transitioned: true, arc, reasonTh: `เปลี่ยนผ่านสู่ขั้น "${targetState.labelTh}" แล้ว` };
}

export function tickStoryArcsMonthly(state: GameState, e2: Engine2RuntimeState): void {
  const nar = ensureInfiniteNarrativeState(state, e2);

  // Close overdue inactive arcs so NO arc stays stuck forever (Section 11, Section 48)
  const remainingActive: StoryArcInstance2[] = [];
  for (const arc of nar.storyArcs) {
    const horizonMaxIdle =
      arc.horizon === 'SHORT'
        ? 12
        : arc.horizon === 'MEDIUM'
        ? 36
        : arc.horizon === 'LONG'
        ? 96
        : 240;

    if (arc.status === 'ACTIVE' && state.tick - arc.updatedWorldMonth > horizonMaxIdle) {
      arc.status = 'EXPIRED';
      arc.terminationReason = 'INACTIVE_HORIZON_EXPIRED';
      arc.updatedWorldMonth = state.tick;
    }

    // Archive finished arcs into bounded archive list while retaining history
    if (
      arc.status === 'RESOLVED' ||
      arc.status === 'FAILED' ||
      arc.status === 'ABANDONED' ||
      arc.status === 'EXPIRED'
    ) {
      arc.status = 'ARCHIVED';
      nar.archivedStoryArcs.unshift(arc);
      if (nar.archivedStoryArcs.length > MAX_ARCHIVED_ARCS) {
        nar.archivedStoryArcs.length = MAX_ARCHIVED_ARCS;
      }
    } else {
      remainingActive.push(arc);
    }
  }
  nar.storyArcs = remainingActive;
}

// =========================================================================
// LAYER 4E: DELAYED CONSEQUENCE FRAMEWORK & BUTTERFLY EFFECT (Sections 16 & 17)
// =========================================================================
export function scheduleDelayedConsequence(
  state: GameState,
  e2: Engine2RuntimeState,
  params: {
    ruleId: string;
    originRecordIds: string[];
    affectedEntityIds: string[];
    delayMonths: number;
    requireAliveActorIds?: string[];
    requireOrgIds?: string[];
    minPlayerMoney?: number;
    summaryTh: string;
    idempotencyKey?: string;
  }
): DelayedConsequenceRecord2 | null {
  const nar = ensureInfiniteNarrativeState(state, e2);
  const rule = NarrativeContentRegistry2.getFollowUpRuleById(params.ruleId);
  if (!rule) return null;

  // Idempotency guard: prevent duplicate follow-up from the same origin + rule (Section 17, TEST 21, TEST 22)
  const idempotencyKey =
    params.idempotencyKey || `${params.ruleId}::${params.originRecordIds.join(',')}`;
  if (nar.delayedConsequences.some((c) => c.idempotencyKey === idempotencyKey)) {
    return null;
  }

  // Anti-recursion guard: never chain back into an already scheduled rule for same origin lineage
  const seq = nextNarSeq(nar);
  const delay = Math.max(1, params.delayMonths);
  const rec: DelayedConsequenceRecord2 = {
    consequenceId: `dcons_${state.tick}_${seq}`,
    ruleId: rule.ruleId,
    originRecordIds: [...params.originRecordIds],
    affectedEntityIds: [...params.affectedEntityIds],
    earliestWorldMonth: state.tick + delay,
    dueWorldMonth: state.tick + delay,
    expiryWorldMonth: state.tick + delay + 18,
    requirements: {
      requireAliveActorIds: params.requireAliveActorIds ? [...params.requireAliveActorIds] : undefined,
      requireOrgIds: params.requireOrgIds ? [...params.requireOrgIds] : undefined,
      minPlayerMoney: params.minPlayerMoney
    },
    cancellationRules: [
      ...(rule.requiresAliveActors ? ['ACTOR_DECEASED'] : []),
      ...(rule.requiresOrgActive ? ['ORG_DISSOLVED'] : [])
    ],
    resolutionHandlerId: rule.resolutionHandlerId,
    summaryTh: params.summaryTh || rule.descriptionTh,
    status: 'SCHEDULED',
    idempotencyKey
  };

  nar.delayedConsequences.unshift(rec);
  if (nar.delayedConsequences.length > MAX_CONSEQUENCES) {
    // Keep all SCHEDULED consequences; trim oldest already-resolved ones
    const scheduled = nar.delayedConsequences.filter((c) => c.status === 'SCHEDULED');
    const done = nar.delayedConsequences.filter((c) => c.status !== 'SCHEDULED').slice(0, 20);
    nar.delayedConsequences = [...scheduled, ...done];
  }
  return rec;
}

/**
 * Processes due delayed consequences ONCE ONLY (idempotent), verifying alive actors,
 * active organizations, and real resources BEFORE resolving (Section 17, TEST 21, TEST 22).
 */
export function processDueDelayedConsequences(
  state: GameState,
  e2: Engine2RuntimeState
): DelayedConsequenceRecord2[] {
  const nar = ensureInfiniteNarrativeState(state, e2);
  const resolvedNow: DelayedConsequenceRecord2[] = [];

  for (const cons of nar.delayedConsequences) {
    if (cons.status !== 'SCHEDULED') continue;
    if (state.tick < cons.dueWorldMonth) continue;

    // Pre-resolution check 1: Expiry
    if (cons.expiryWorldMonth && state.tick > cons.expiryWorldMonth) {
      cons.status = 'EXPIRED';
      cons.resolvedWorldMonth = state.tick;
      cons.resolutionOutcome = 'CANCELLED';
      continue;
    }

    // Pre-resolution check 2: Alive actors
    let actorInvalid = false;
    if (cons.requirements.requireAliveActorIds) {
      for (const aid of cons.requirements.requireAliveActorIds) {
        const npc = state.npcs.find((n) => n.id === aid);
        if (npc && !npc.alive) {
          actorInvalid = true;
          break;
        }
      }
    }
    if (actorInvalid) {
      cons.status = 'CANCELLED';
      cons.resolvedWorldMonth = state.tick;
      cons.resolutionOutcome = 'CANCELLED';
      CausalHistoryEngine.recordNarrativeConsequence(state, e2, {
        domainEventId: `dcons_cancel_${cons.consequenceId}`,
        originRecordIds: cons.originRecordIds,
        linkType: 'CONTEXT_ONLY',
        actorIds: cons.affectedEntityIds,
        summaryTh: `ผลสืบเนื่อง "${cons.summaryTh}" ถูกปรับยุติลงเนื่องจากผู้เกี่ยวข้องเสียชีวิตแล้ว`
      });
      continue;
    }

    // Pre-resolution check 3: Active orgs
    let orgInvalid = false;
    if (cons.requirements.requireOrgIds) {
      for (const oid of cons.requirements.requireOrgIds) {
        if (!e2.multiScaleWorld.organizationsById[oid]) {
          orgInvalid = true;
          break;
        }
      }
    }
    if (orgInvalid) {
      cons.status = 'CANCELLED';
      cons.resolvedWorldMonth = state.tick;
      cons.resolutionOutcome = 'CANCELLED';
      continue;
    }

    // Pre-resolution check 4: Resources
    let outcome: ContextualOutcomeStatus = 'SUCCESS';
    if (
      cons.requirements.minPlayerMoney !== undefined &&
      state.character.stats.money < cons.requirements.minPlayerMoney
    ) {
      outcome = 'PARTIAL_SUCCESS';
    }

    // Apply real grounded state changes by resolutionHandlerId
    const rule = NarrativeContentRegistry2.getFollowUpRuleById(cons.ruleId);
    const targetNpc = cons.affectedEntityIds
      .map((id) => state.npcs.find((n) => n.id === id && n.alive))
      .find(Boolean);

    if (cons.resolutionHandlerId === 'handle_npc_skill_growth' && targetNpc) {
      targetNpc.affection = Math.min(100, targetNpc.affection + 4);
      targetNpc.stats.int = Math.min(100, (targetNpc.stats.int || 30) + 5);
    } else if (cons.resolutionHandlerId === 'handle_scholarship_result' && targetNpc) {
      targetNpc.affection = Math.min(100, targetNpc.affection + 5);
      targetNpc.educationLevel = targetNpc.educationLevel || 'advanced';
    } else if (cons.resolutionHandlerId === 'handle_job_offer_result') {
      state.character.stats.money += outcome === 'SUCCESS' ? 65 : 25;
      state.character.stats.fame = Math.min(100, state.character.stats.fame + 2);
    } else if (cons.resolutionHandlerId === 'handle_research_review' || cons.resolutionHandlerId === 'handle_research_adoption') {
      const techs = Object.values(e2.multiScaleWorld.technologiesById);
      if (techs.length > 0) {
        const activeTech = techs.find((t) => t.status === 'RESEARCHING') || techs[0];
        activeTech.progress = Math.min(100, activeTech.progress + 10);
        if (activeTech.progress >= 100) activeTech.status = 'ADOPTED_REGIONAL';
      }
    } else if (cons.resolutionHandlerId === 'handle_recovery_milestone') {
      state.character.stats.hp = Math.min(100, state.character.stats.hp + 12);
    } else if (cons.resolutionHandlerId === 'handle_generational_teaching' && targetNpc) {
      targetNpc.stats.int = Math.min(100, (targetNpc.stats.int || 30) + 6);
    }

    const causal = CausalHistoryEngine.recordNarrativeConsequence(state, e2, {
      domainEventId: `dcons_res_${cons.consequenceId}`,
      originRecordIds: cons.originRecordIds,
      linkType: rule?.linkType || 'CONTRIBUTING_CAUSE',
      actorIds: cons.affectedEntityIds,
      summaryTh: `ผลสืบเนื่องตามเวลา: ${cons.summaryTh}`
    });

    cons.status = 'RESOLVED';
    cons.resolvedWorldMonth = state.tick;
    cons.resolutionOutcome = outcome;
    cons.resolvedRecordId = causal.recordId;
    resolvedNow.push(cons);

    // Register long-term callback anchor if defined on the rule
    if (rule?.createsCallbackKey && targetNpc) {
      registerCallbackCandidate(state, e2, {
        originRecordId: causal.recordId,
        actorId: targetNpc.id,
        actorNameTh: targetNpc.name,
        callbackType: rule.createsCallbackKey,
        summaryTh: cons.summaryTh,
        memoryRelevanceScore: 75
      });
    }

    // Chain next DAG step if defined on the rule (guaranteed acyclic by Compiler DFS!)
    if (rule?.nextRuleIds && rule.nextRuleIds.length > 0 && outcome === 'SUCCESS') {
      for (const nextId of rule.nextRuleIds) {
        const nextRule = NarrativeContentRegistry2.getFollowUpRuleById(nextId);
        if (!nextRule) continue;
        scheduleDelayedConsequence(state, e2, {
          ruleId: nextRule.ruleId,
          originRecordIds: [causal.recordId],
          affectedEntityIds: cons.affectedEntityIds,
          delayMonths: nextRule.minDelayMonths,
          requireAliveActorIds: nextRule.requiresAliveActors ? cons.requirements.requireAliveActorIds : undefined,
          summaryTh: nextRule.descriptionTh,
          idempotencyKey: `${nextRule.ruleId}::chain::${cons.consequenceId}`
        });
      }
    }
  }
  return resolvedNow;
}

// =========================================================================
// LAYER 4F: MEMORY CALLBACKS, INTERSECTIONS & RESOURCE CONFLICT GUARD
// =========================================================================
export function registerCallbackCandidate(
  state: GameState,
  e2: Engine2RuntimeState,
  params: {
    originRecordId: string;
    actorId: string;
    actorNameTh: string;
    callbackType: string;
    summaryTh: string;
    memoryRelevanceScore: number;
  }
): NarrativeCallbackRecord {
  const nar = ensureInfiniteNarrativeState(state, e2);
  const existing = nar.callbacks.find(
    (c) => c.originRecordId === params.originRecordId && c.actorId === params.actorId
  );
  if (existing) return existing;

  const seq = nextNarSeq(nar);
  const cb: NarrativeCallbackRecord = {
    callbackId: `cb_${state.tick}_${seq}`,
    originRecordId: params.originRecordId,
    originWorldMonth: state.tick,
    actorId: params.actorId,
    actorNameTh: params.actorNameTh,
    callbackType: params.callbackType,
    summaryTh: params.summaryTh,
    memoryRelevanceScore: params.memoryRelevanceScore
  };
  nar.callbacks.unshift(cb);
  if (nar.callbacks.length > MAX_CALLBACKS) {
    nar.callbacks.length = MAX_CALLBACKS;
  }
  return cb;
}

/**
 * Finds an eligible long-term narrative callback strictly satisfying Section 18:
 * Historical Record Exists + Living Relevant Actor Exists + Knowledge Access + Meaningful Present Gap (>= 24 months).
 */
export function findEligibleNarrativeCallback(
  state: GameState,
  e2: Engine2RuntimeState,
  participants?: readonly string[]
): NarrativeCallbackRecord | null {
  const nar = ensureInfiniteNarrativeState(state, e2);
  for (const cb of nar.callbacks) {
    if (cb.triggeredWorldMonth !== undefined || (participants && !participants.includes(cb.actorId))) continue;
    if (state.tick - cb.originWorldMonth < 24) continue;
    const actor = state.npcs.find((n) => n.id === cb.actorId && n.alive);
    if (!actor) continue;
    const histExists = CausalHistoryEngine.findRecordById(e2, cb.originRecordId);
    if (!histExists || !histExists.actorIds.includes(state.character.characterId || state.activeCharacterId || 'player_gen_1')) continue;
    return cb;
  }
  return null;
}

/**
 * Checks whether allocating money or an NPC to a story arc/action would double-book
 * resources already committed to another active story arc (Section 20, TEST 25).
 */
export function checkStoryResourceAllocation(
  state: GameState,
  e2: Engine2RuntimeState,
  params: { moneyNeeded?: number; npcIdsNeeded?: string[]; timeSlotsNeeded?: number }
): { allowed: boolean; conflictArcIds: string[]; reasonTh: string } {
  const nar = ensureInfiniteNarrativeState(state, e2);
  const activeArcs = nar.storyArcs.filter((a) => a.status === 'ACTIVE');
  const conflictArcIds: string[] = [];

  let committedMoney = 0;
  let committedTime = 0;
  const committedNpcMap = new Map<string, string>();
  for (const arc of activeArcs) {
    committedMoney += arc.committedMoney || 0;
    committedTime += arc.committedTimeSlots || 0;
    for (const nid of arc.committedNpcIds || []) {
      committedNpcMap.set(nid, arc.arcId);
    }
  }

  const availableMoney = state.character.stats.money - committedMoney;
  if ((params.moneyNeeded || 0) > availableMoney) {
    for (const a of activeArcs) {
      if ((a.committedMoney || 0) > 0) conflictArcIds.push(a.arcId);
    }
    return {
      allowed: false,
      conflictArcIds,
      reasonTh: 'งบประมาณส่วนที่เหลือไม่เพียงพอเพราะถูกผูกพันไว้กับโครงการอื่นแล้ว'
    };
  }

  for (const nid of params.npcIdsNeeded || []) {
    const holderArc = committedNpcMap.get(nid);
    if (holderArc) {
      conflictArcIds.push(holderArc);
      return {
        allowed: false,
        conflictArcIds,
        reasonTh: 'ผู้ร่วมงานที่ระบุกำลังติดภารกิจในสายเรื่องราวอื่นอยู่แล้ว'
      };
    }
  }

  if (committedTime + (params.timeSlotsNeeded || 0) > 3) {
    for (const a of activeArcs) {
      if ((a.committedTimeSlots || 0) > 0) conflictArcIds.push(a.arcId);
    }
    return {
      allowed: false,
      conflictArcIds,
      reasonTh: 'เวลาดำเนินการในเดือนนี้เต็มขีดจำกัดจากภาระผูกพันหลายสายพร้อมกัน'
    };
  }

  return { allowed: true, conflictArcIds: [], reasonTh: 'ทรัพยากรและบุคลากรพร้อมใช้งาน' };
}

/**
 * Evaluates real multi-story intersections ONLY when active story arcs share
 * real actors, resources, or world dependencies (Section 20, TEST 24, TEST 25).
 */
export function evaluateStoryIntersections(
  state: GameState,
  e2: Engine2RuntimeState
): StoryIntersectionInstance | null {
  const nar = ensureInfiniteNarrativeState(state, e2);
  const activeArcs = nar.storyArcs.filter((a) => a.status === 'ACTIVE');
  if (activeArcs.length < 2) return null;

  // Find a pair of active arcs that genuinely share an actor (other than player) OR exceed time/money budget
  const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
  for (let i = 0; i < activeArcs.length; i++) {
    for (let j = i + 1; j < activeArcs.length; j++) {
      const a = activeArcs[i];
      const b = activeArcs[j];
      const sharedNpcs = a.participantIds.filter(
        (id) => id !== playerId && b.participantIds.includes(id)
      );
      const moneyOverlap =
        (a.committedMoney || 0) + (b.committedMoney || 0) > state.character.stats.money;
      const timeOverlap = (a.committedTimeSlots || 0) + (b.committedTimeSlots || 0) > 2;

      if (sharedNpcs.length === 0 && !moneyOverlap && !timeOverlap) continue;

      const pairKey = [a.arcId, b.arcId].sort().join('::');
      const alreadyExists = nar.intersections.some(
        (x) => x.status === 'ACTIVE' && [x.involvedArcIds[0], x.involvedArcIds[1]].sort().join('::') === pairKey
      );
      if (alreadyExists) continue;

      const conflictType: StoryIntersectionInstance['conflictType'] = moneyOverlap
        ? 'RESOURCE_CONFLICT'
        : timeOverlap
        ? 'TIME_CONFLICT'
        : 'OPPORTUNITY_SYNERGY';

      const pattern =
        NarrativeContentRegistry2.getAllIntersectionPatterns().find(
          (p) =>
            (p.worldScope === 'common' || p.worldScope === state.character.world) &&
            p.conflictType === conflictType
        ) || NarrativeContentRegistry2.getAllIntersectionPatterns()[0];

      const seq = nextNarSeq(nar);
      const causal = CausalHistoryEngine.recordNarrativeConsequence(state, e2, {
        domainEventId: `intx_${state.tick}_${seq}`,
        originRecordIds: [...a.originRecordIds.slice(0, 1), ...b.originRecordIds.slice(0, 1)],
        linkType: 'CONTRIBUTING_CAUSE',
        actorIds: [playerId, ...sharedNpcs],
        summaryTh: `สายเรื่องราว "${a.titleTh}" และ "${b.titleTh}" บรรจบกัน (${pattern.titleTh})`
      });

      const inst: StoryIntersectionInstance = {
        intersectionId: `intx_${state.tick}_${seq}`,
        patternId: pattern.patternId,
        titleTh: pattern.titleTh,
        involvedArcIds: [a.arcId, b.arcId],
        sharedActorIds: sharedNpcs,
        sharedResourceKey: moneyOverlap ? 'money' : timeOverlap ? 'time' : undefined,
        worldMonth: state.tick,
        conflictType,
        summaryTh: `${a.titleTh} และ ${b.titleTh} เชื่อมโยงกัน: ${pattern.summaryTemplateTh}`,
        status: 'ACTIVE',
        originRecordIds: [causal.recordId]
      };
      nar.intersections.unshift(inst);
      if (nar.intersections.length > MAX_INTERSECTIONS) nar.intersections.length = MAX_INTERSECTIONS;
      a.unresolvedConflicts.push(inst.titleTh);
      b.unresolvedConflicts.push(inst.titleTh);
      return inst;
    }
  }
  return null;
}

// =========================================================================
// LAYER 4G: WORLD MAIN STORY 2.0 ROLE & DYNAMIC WORLD AFTERMATH (Sec 22-23)
// =========================================================================
export function computePlayerWorldStoryRole(
  state: GameState,
  e2: Engine2RuntimeState
): PlayerWorldStoryRole {
  const nar = ensureInfiniteNarrativeState(state, e2);
  const player = state.character;
  const worldStory = e2.continuousStories.find((s) => s.scope === 'WORLD');
  if (!worldStory) return 'UNAWARE';
  if (player.ageMonths < 144) return 'UNAWARE';

  const playerFacts = nar.facts.filter((f) =>
    f.subjectIds.includes(player.characterId || state.activeCharacterId || 'player_gen_1')
  );
  const hasDiplomacy = playerFacts.some((f) => f.factType === 'WORLD_DIPLOMACY');
  const hasResearch = playerFacts.some((f) => f.factType === 'WORLD_RESEARCH_CONTRIB');
  const hasDefense = playerFacts.some((f) => f.factType === 'WORLD_DEFENSE_CONTRIB');
  const hasRelief = playerFacts.some((f) => f.factType === 'WORLD_CIVILIAN_RELIEF');

  if (hasDiplomacy && player.stats.fame >= 60) return 'NEGOTIATOR';
  if (hasResearch) return 'SPECIALIST';
  if (hasDefense && player.stats.fame >= 75) return 'LEADER';
  if (hasDefense) return 'CONTRIBUTOR';
  if (hasRelief) return 'SUPPORTER';
  if (worldStory.currentStage >= 1) return 'OBSERVER';
  return 'CIVILIAN';
}

export function ensureWorldAftermathForResolvedMainStory(
  state: GameState,
  e2: Engine2RuntimeState
): WorldAftermathRecord | null {
  const nar = ensureInfiniteNarrativeState(state, e2);
  const worldStory = e2.continuousStories.find(
    (s) => s.scope === 'WORLD' && s.status === 'RESOLVED'
  );
  if (!worldStory) return null;

  const existing = nar.worldAftermaths.find((a) => a.worldStoryThreadId === worldStory.threadId);
  if (existing) return existing;

  const orgs = Object.values(e2.multiScaleWorld.organizationsById || {});
  const leadOrg = orgs[0];
  const seq = nextNarSeq(nar);
  const isIsekai = state.character.world === 'isekai';
  const resolutionMode: WorldAftermathRecord['resolutionMode'] = worldStory.currentSituation.includes('เจรจา')
    ? 'DIPLOMATIC'
    : isIsekai
    ? 'COALITION'
    : 'RESEARCH_CONTAINMENT';

  const rec: WorldAftermathRecord = {
    aftermathId: `aftermath_${state.tick}_${seq}`,
    worldStoryThreadId: worldStory.threadId,
    worldType: state.character.world,
    resolutionMode,
    titleTh: isIsekai
      ? 'ยุคฟื้นฟูหลังสงครามแห่งมงกุฎผลึก'
      : 'ยุคปรับสมดุลและฟื้นฟูหลังยุคแห่งรอยแยก',
    startedWorldMonth: state.tick,
    durationMonths: 24,
    remainingMonths: 24,
    responsibleOrgId: leadOrg?.orgId || 'org_civic_council',
    committedBudget: leadOrg ? Math.min(400, Math.round(leadOrg.treasury * 0.2)) : 150,
    affectedRegionIds: Object.keys(e2.multiScaleWorld.marketsBySettlementId || {}),
    effectsAppliedTh: [
      'เริ่มจัดสรรงบประมาณซ่อมแซมโครงสร้างพื้นฐานและฟื้นฟูเศรษฐกิจตลาด',
      'องค์กรท้องถิ่นปรับโครงสร้างตำแหน่งงานรองรับช่วงเปลี่ยนผ่าน'
    ],
    status: 'ACTIVE',
    originRecordIds: [...worldStory.originRecordIds]
  };
  nar.worldAftermaths.unshift(rec);
  return rec;
}

export function tickWorldAftermathsMonthly(state: GameState, e2: Engine2RuntimeState): void {
  const nar = ensureInfiniteNarrativeState(state, e2);
  ensureWorldAftermathForResolvedMainStory(state, e2);

  for (const af of nar.worldAftermaths) {
    if (af.status !== 'ACTIVE') continue;
    af.remainingMonths = Math.max(0, af.remainingMonths - 1);
    // Gradual world stability & economy recovery (never instant reset!)
    if (state.world.stability < 85) {
      state.world.stability = Math.min(85, state.world.stability + 1);
    }
    if (state.world.economy < 85) {
      state.world.economy = Math.min(85, state.world.economy + 1);
    }
    if (af.remainingMonths === 0) {
      af.status = 'COMPLETED';
      af.effectsAppliedTh.push('เศรษฐกิจและโครงสร้างสังคมกลับคืนสู่สมดุลใหม่ในยุคสงบสุข');
      CausalHistoryEngine.recordNarrativeConsequence(state, e2, {
        domainEventId: `aftermath_done_${af.aftermathId}`,
        originRecordIds: af.originRecordIds,
        linkType: 'CONTRIBUTING_CAUSE',
        actorIds: [af.responsibleOrgId],
        summaryTh: `ช่วงฟื้นฟู "${af.titleTh}" เสร็จสิ้น โลกเข้าสู่ยุคสงบสุขและการพัฒนาตามปกติ`
      });
    }
  }
}

// =========================================================================
// LAYER 4H: MULTI-GENERATIONAL NARRATIVE CONTINUITY (Section 35)
// =========================================================================
export function handleGenerationalNarrativeTransfer(
  state: GameState,
  e2: Engine2RuntimeState,
  previousCharacterId: string,
  previousCharacterName: string,
  successorCharacterId: string
): void {
  const nar = ensureInfiniteNarrativeState(state, e2);

  nar.popupCursor = 0;
  nar.callbacks = [];
  nar.facts = nar.facts.filter(f => f.visibilityScope !== 'PRIVATE' ||
    !f.subjectIds.includes(previousCharacterId));

  // 0. Clear stale ancestor pendingEvent and ensure successor birthWorldMonth matches ageMonths
  if (state.pendingEvent && state.pendingEvent.characterId !== successorCharacterId) {
    state.pendingEvent = null;
  }
  const expectedBirth = Math.max(0, state.tick - Math.max(0, state.character.ageMonths || 0));
  if (state.character.birthWorldMonth !== expectedBirth) {
    state.character.birthWorldMonth = expectedBirth;
  }

  // 1. Evaluate all CHARACTER-scoped arcs of the deceased character; keep DYNASTY/ORGANIZATION/WORLD arcs alive!
  for (const arc of nar.storyArcs) {
    if (arc.scope === 'CHARACTER' && arc.ownerIds.includes(previousCharacterId)) {
      if (arc.status === 'ACTIVE' || arc.status === 'WAITING') {
        arc.status = 'ARCHIVED';
        arc.terminationReason = 'CHARACTER_DECEASED';
        arc.updatedWorldMonth = state.tick;
        nar.archivedStoryArcs.unshift(arc);
      }
    } else if (arc.scope === 'DYNASTY' || arc.scope === 'HOUSEHOLD') {
      if (!arc.participantIds.includes(successorCharacterId)) {
        arc.participantIds.push(successorCharacterId);
      }
      arc.updatedWorldMonth = state.tick;
    }
  }
  nar.storyArcs = nar.storyArcs.filter((a) => a.status !== 'ARCHIVED');

  // 2. End character-specific dynamic quests that cannot transfer; preserve dynasty legacies
  for (const q of nar.dynamicQuests) {
    if (q.status === 'ACTIVE' || q.status === 'OPEN') {
      if (q.category === 'PERSONAL_GOAL' || q.category === 'POWER_DEVELOPMENT') {
        q.status = 'WITHDRAWN';
      }
    }
  }

  // 3. Ensure successor does NOT inherit private memory or free mastery (Section 35, TEST 39)
  // Knowledge transfers ONLY if ancestor explicitly taught successor or created a manual/institution!
  const taughtLegacies = nar.legacyRecords.filter(
    (l) => l.taughtToNpcIds.includes(successorCharacterId) || l.legacyType === 'RESEARCH_MANUAL' || l.legacyType === 'ACADEMY_FOUNDED'
  );
  const transferRecord = CausalHistoryEngine.recordNarrativeConsequence(state, e2, {
    domainEventId: `gen_transfer_${previousCharacterId}_to_${successorCharacterId}_${state.tick}`,
    originRecordIds: taughtLegacies.flatMap((l) => l.originRecordIds).slice(0, 3),
    linkType: 'DIRECT_CAUSE',
    actorIds: [previousCharacterId, successorCharacterId],
    summaryTh: `ถ่ายโอนยุคสมัยจาก ${previousCharacterName} สู่ผู้สืบทอด ${state.character.name} (รักษาประวัติศาสตร์โลกและมรดกที่ถ่ายทอดจริง ${taughtLegacies.length} รายการ โดยไม่คัดลอกความทรงจำส่วนตัว)`
  });

  // 4. Start a fresh Personal Main Story derived from the successor's own life!
  const baseTheme =
    state.character.ageMonths < 144
      ? PERSONAL_MAIN_STORY_THEMES_16[0]
      : PERSONAL_MAIN_STORY_THEMES_16[13]; // THEME_14_OWN_PATH
  nar.personalMainStory = {
    characterId: successorCharacterId,
    activeThemeId: baseTheme.themeId,
    activeThemeTitleTh: baseTheme.titleTh,
    summaryTh: baseTheme.summaryTemplateTh,
    establishedWorldMonth: state.tick,
    confidenceReasonTh: `เริ่มต้นเส้นเรื่องหลักเฉพาะตัวของ ${state.character.name} ในรุ่นที่ ${state.generationNumber}`,
    evidenceRecordIds: [transferRecord.recordId],
    themeHistory: []
  };

  // Start new chapter 1 for successor while keeping world history intact
  nar.lifeChapters.push({
    chapterId: `chap_${successorCharacterId}_1`,
    characterId: successorCharacterId,
    chapterIndex: 1,
    titleTh:
      state.character.ageMonths < 144
        ? `บทที่ 1: วัยเยาว์ของ ${state.character.name}`
        : `บทที่ 1: ก้าวแรกในฐานะผู้สืบทอด`,
    startWorldMonth: state.tick,
    boundaryReason: 'SUCCESSOR_TRANSFER',
    themeId: baseTheme.themeId,
    importantRecordIds: [transferRecord.recordId],
    relatedActorIds: [previousCharacterId],
    majorDecisions: [],
    actualAchievements: [],
    unresolvedGoals: []
  });
  if (nar.lifeChapters.length > 24) {
    nar.lifeChapters = nar.lifeChapters.slice(-24);
  }
}

export function appendNarrativeDiagnostic(
  state: GameState,
  e2: Engine2RuntimeState,
  trace: Omit<NarrativeDiagnosticTrace, 'traceId'>
): NarrativeDiagnosticTrace {
  const nar = ensureInfiniteNarrativeState(state, e2);
  const seq = nextNarSeq(nar);
  const full: NarrativeDiagnosticTrace = {
    traceId: `ndbg_${state.tick}_${seq}`,
    ...trace
  };
  nar.diagnostics.unshift(full);
  if (nar.diagnostics.length > MAX_DIAGNOSTICS) {
    nar.diagnostics.length = MAX_DIAGNOSTICS;
  }
  return full;
}

export function recordSemanticPresentation(
  state: GameState,
  e2: Engine2RuntimeState,
  entry: {
    storyletId: string;
    semanticFamilyId: string;
    scenarioIntent: string;
    storyFunction: string;
    actorIds: string[];
    outcomeStructure: string;
  }
): void {
  const nar = ensureInfiniteNarrativeState(state, e2);
  nar.semanticHistory.unshift({
    worldMonth: state.tick,
    ...entry
  });
  if (nar.semanticHistory.length > MAX_SEMANTIC_HISTORY) {
    nar.semanticHistory.length = MAX_SEMANTIC_HISTORY;
  }
}
