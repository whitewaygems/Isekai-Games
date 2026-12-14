import { GameState, NPCEntity } from '../../types/game';
import {
  BeliefRecord,
  Engine2RuntimeState,
  KnowledgeRecord,
  MultiActorProposalRecord,
  NpcCognitionProfile,
  NpcPersonalStory2Record,
  NpcSocialInitiativeRecord,
  NpcStructuredMemory,
  StructuredMemoryType
} from '../types';
import {
  PERSONAL_STORY_ARCHETYPES_48,
  SOCIAL_INITIATIVE_ARCHETYPES_40
} from '../packs/NpcBehaviorContentPack';
import {
  appraiseEventEmotion,
  getEffectiveTraits14
} from './NpcPersonalityAndEmotion';
import { CausalHistoryEngine } from '../narrative/CausalHistoryEngine';
import { DomainEventBus } from '../core/DomainEventBus';
import { EntityRegistry2 } from '../core/EntityRegistry';
import { UniversalActionSystem } from '../actions/UniversalActionSystem';
import { SeededRNG } from '../../utils/rng';

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const getPlayerId = (state: GameState): string =>
  state.character.characterId || state.activeCharacterId || 'player_gen_1';
const deterministicUnit = (seedStr: string): number => {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
};

export interface InformationTransferParams {
  sourceNpcId: string;
  receiverNpcId: string;
  subjectId: string;
  factType: string;
  value: string | number | boolean;
  channel: 'DIRECT_TALK' | 'ORGANIZATION' | 'PUBLIC_NEWS' | 'LETTER' | 'RUMOR';
  isRumor?: boolean;
  confidentiality?: 'PRIVATE' | 'ORGANIZATION' | 'PUBLIC';
  reliability?: number; // 0-1
}

export interface MemoryRetrievalQuery {
  actionCategory?: string;
  actorIds?: string[];
  goalCategory?: string;
  location?: string;
  limit?: number;
}

/**
 * Phase 11.1 Social Intelligence, Information Propagation, Structured Memory 2.0,
 * Bounded Experience Learning, Meaningful NPC Initiatives, Multi-Actor Negotiation,
 * Autonomous Personal Stories 2.0, and Death/Legacy Resolution.
 * Extends Living World Engine 2.0 without creating a duplicate simulation kernel.
 */
export class NpcSocialAndInitiativeEngine {
  // =========================================================================
  // 1. INFORMATION PROPAGATION WITH ACCESS RIGHTS & ANTI-LOOP DEDUP (Section 18)
  // =========================================================================
  public static propagateInformation(
    state: GameState,
    e2: Engine2RuntimeState,
    params: InformationTransferParams
  ): { transferred: boolean; reason: string; recordId?: string } {
    if (!e2.informationPropagationDedup) e2.informationPropagationDedup = {};
    const receiver = state.npcs.find((n) => n.id === params.receiverNpcId && n.alive);
    if (!receiver) {
      return { transferred: false, reason: 'RECEIVER_NOT_ALIVE' };
    }

    // Never leak hidden potential or future main story flags through propagation
    if (
      params.factType === 'hidden_potential' ||
      params.factType === 'future_main_story' ||
      params.factType === 'secret_player_plan'
    ) {
      return { transferred: false, reason: 'FORBIDDEN_HIDDEN_FACT' };
    }

    // Access control for confidential / organization facts
    const source = state.npcs.find((n) => n.id === params.sourceNpcId);
    if (params.confidentiality === 'PRIVATE' && params.sourceNpcId !== params.receiverNpcId) {
      const sameFamily =
        source &&
        (source.spouseId === receiver.id ||
          source.childrenIds?.includes(receiver.id) ||
          receiver.childrenIds?.includes(source.id));
      if (!sameFamily) {
        return { transferred: false, reason: 'NO_PRIVATE_ACCESS_RIGHTS' };
      }
    }

    // Location check for direct face-to-face talk
    if (params.channel === 'DIRECT_TALK' && source && source.location !== receiver.location) {
      return { transferred: false, reason: 'DIFFERENT_LOCATION_FOR_DIRECT_TALK' };
    }

    // Anti-loop deduplication: prevent the exact same rumor/fact from being recorded repeatedly every month
    const dedupKey = `${params.receiverNpcId}:${params.subjectId}:${params.factType}:${String(params.value)}`;
    const lastSeenMonth = e2.informationPropagationDedup[dedupKey];
    if (lastSeenMonth !== undefined && state.tick - lastSeenMonth < 12) {
      return { transferred: false, reason: 'DEDUPLICATED_RECENT_PROPAGATION' };
    }
    e2.informationPropagationDedup[dedupKey] = state.tick;

    // Prune dedup table if large
    const dedupKeys = Object.keys(e2.informationPropagationDedup);
    if (dedupKeys.length > 400) {
      for (const k of dedupKeys.slice(0, 150)) {
        delete e2.informationPropagationDedup[k];
      }
    }

    const reliability = clamp(params.reliability ?? (params.isRumor ? 0.35 : 0.85), 0.1, 1.0);
    if (params.isRumor || params.channel === 'RUMOR') {
      // Rumors ONLY update BeliefRecord, NEVER World Truth and NEVER verified KnowledgeRecord
      const list = e2.beliefsByOwnerId[params.receiverNpcId] || [];
      const beliefId = `bel_${state.tick}_${params.receiverNpcId}_${params.factType}`;
      const existing = list.find(
        (b) => b.subjectId === params.subjectId && b.claimType === params.factType
      );
      if (existing) {
        existing.believedValue = params.value;
        existing.confidence = reliability;
        existing.isRumor = true;
        existing.updatedWorldMonth = state.tick;
      } else {
        const belief: BeliefRecord = {
          beliefId,
          ownerId: params.receiverNpcId,
          subjectId: params.subjectId,
          claimType: params.factType,
          believedValue: params.value,
          confidence: reliability,
          isRumor: true,
          updatedWorldMonth: state.tick
        };
        list.unshift(belief);
        if (list.length > 24) list.length = 24;
      }
      e2.beliefsByOwnerId[params.receiverNpcId] = list;
      return { transferred: true, reason: 'BELIEF_RECORDED_AS_RUMOR', recordId: beliefId };
    }

    const kList = e2.knowledgeByOwnerId[params.receiverNpcId] || [];
    const recordId = `know_${state.tick}_${params.receiverNpcId}_${params.factType}`;
    const existingK = kList.find(
      (k) => k.subjectId === params.subjectId && k.factType === params.factType
    );
    if (existingK) {
      existingK.knownValue = params.value;
      existingK.confidence = Math.max(existingK.confidence, reliability);
      existingK.verificationStatus = reliability >= 0.75 ? 'VERIFIED' : 'UNVERIFIED';
      existingK.acquiredWorldMonth = state.tick;
    } else {
      const rec: KnowledgeRecord = {
        recordId,
        ownerId: params.receiverNpcId,
        subjectId: params.subjectId,
        factType: params.factType,
        knownValue: params.value,
        sourceId: params.sourceNpcId,
        sourceType:
          params.channel === 'PUBLIC_NEWS'
            ? 'NEWS'
            : params.channel === 'ORGANIZATION'
              ? 'OFFICIAL_RECORD'
              : 'FRIEND_REPORT',
        acquiredWorldMonth: state.tick,
        confidence: reliability,
        verificationStatus: reliability >= 0.75 ? 'VERIFIED' : 'UNVERIFIED',
        visibilityScope: params.confidentiality === 'ORGANIZATION' ? 'ORGANIZATION' : 'SETTLEMENT'
      };
      kList.unshift(rec);
      if (kList.length > 28) kList.length = 28;
    }
    e2.knowledgeByOwnerId[params.receiverNpcId] = kList;
    return { transferred: true, reason: 'KNOWLEDGE_TRANSFERRED', recordId };
  }

  /**
   * Resolves a rumor/belief when verified evidence or refutation arrives (Counterfactual CASE 5).
   */
  public static resolveBeliefWithEvidence(
    state: GameState,
    e2: Engine2RuntimeState,
    ownerId: string,
    subjectId: string,
    claimType: string,
    confirmed: boolean,
    verifiedValue: string | number | boolean,
    evidenceSourceId: string
  ): void {
    const beliefs = e2.beliefsByOwnerId[ownerId] || [];
    const target = beliefs.find((b) => b.subjectId === subjectId && b.claimType === claimType);
    if (target) {
      target.confidence = confirmed ? 0.95 : 0.05;
      target.isRumor = false;
      target.believedValue = confirmed ? verifiedValue : `REFUTED:${String(verifiedValue)}`;
      target.updatedWorldMonth = state.tick;
    }
    const kList = e2.knowledgeByOwnerId[ownerId] || [];
    const rec: KnowledgeRecord = {
      recordId: `know_ver_${state.tick}_${ownerId}_${claimType}`,
      ownerId,
      subjectId,
      factType: claimType,
      knownValue: verifiedValue,
      sourceId: evidenceSourceId,
      sourceType: 'OFFICIAL_RECORD',
      acquiredWorldMonth: state.tick,
      confidence: confirmed ? 0.95 : 0.9,
      verificationStatus: confirmed ? 'VERIFIED' : 'DISPROVED',
      visibilityScope: 'PRIVATE'
    };
    kList.unshift(rec);
    if (kList.length > 28) kList.length = 28;
    e2.knowledgeByOwnerId[ownerId] = kList;
  }

  // =========================================================================
  // 2. MEMORY ENGINE 2.0 & INDEXED SALIENCE RETRIEVAL (Sections 19 & 20)
  // =========================================================================
  public static recordStructuredMemory(
    state: GameState,
    e2: Engine2RuntimeState,
    npc: NPCEntity,
    profile: NpcCognitionProfile,
    input: {
      memoryType: StructuredMemoryType;
      originRecordId: string;
      actorIds: string[];
      context: string;
      actualOutcome: string;
      importance: number;
      emotionalAssociation?: NpcStructuredMemory['emotionalAssociation'];
      relevanceTags?: string[];
    }
  ): { recorded: boolean; reason?: string; memoryId?: string } {
    // Anti-fake-shared-memory guard (TEST 14):
    // Cannot record a SOCIAL / SHARED_EXPERIENCE memory with an actor who never met / is unknown to this NPC
    const playerId = getPlayerId(state);
    const involvesPlayer = input.actorIds.includes(playerId);
    if (
      involvesPlayer &&
      (input.memoryType === 'SOCIAL' || input.memoryType === 'SHARED_EXPERIENCE') &&
      !npc.knownToPlayer
    ) {
      return { recorded: false, reason: 'FAKE_SHARED_MEMORY_BLOCKED_NEVER_MET_PLAYER' };
    }

    // Validate all non-player actors actually exist in world state (TEST 13)
    const validActorIds = Array.from(
      new Set(
        input.actorIds.filter(
          (aid) => aid === playerId || aid === npc.id || state.npcs.some((other) => other.id === aid)
        )
      )
    );
    if (validActorIds.length === 0) {
      return { recorded: false, reason: 'NO_VALID_ACTORS' };
    }

    const memoryId = `mem_${state.tick}_${npc.id}_${profile.structuredMemories.length + 1}`;
    const mem: NpcStructuredMemory = {
      memoryId,
      memoryType: input.memoryType,
      originRecordId: input.originRecordId,
      actorIds: validActorIds,
      worldMonth: state.tick,
      context: input.context,
      actualOutcome: input.actualOutcome,
      importance: clamp(Math.round(input.importance), 1, 10),
      emotionalAssociation: input.emotionalAssociation,
      relevanceTags: input.relevanceTags || [],
      lastRecalledMonth: state.tick
    };

    profile.structuredMemories.unshift(mem);

    // Bounded retention that NEVER deletes COMMITMENT, IDENTITY, or Story-referenced Origin Records (Section 20)
    if (profile.structuredMemories.length > 30) {
      const protectedOriginIds = new Set<string>();
      for (const st of e2.continuousStories) {
        for (const oid of st.originRecordIds) protectedOriginIds.add(oid);
      }
      for (const st2 of e2.npcPersonalStories2 || []) {
        for (const oid of st2.originRecordIds) protectedOriginIds.add(oid);
      }

      const activeCommitOriginIds = new Set<string>(
        profile.commitments
          .filter((c) => !c.status || c.status === 'ACTIVE')
          .map((c) => c.originRecordId || '')
          .filter(Boolean)
      );

      // Find lowest-importance non-protected memory to evict
      let evictIdx = -1;
      let lowestScore = Infinity;
      for (let i = profile.structuredMemories.length - 1; i >= 0; i--) {
        const m = profile.structuredMemories[i];
        const isProtected =
          m.memoryType === 'COMMITMENT' ||
          m.memoryType === 'IDENTITY' ||
          m.memoryType === 'PROMISE' ||
          protectedOriginIds.has(m.originRecordId) ||
          activeCommitOriginIds.has(m.originRecordId);
        if (isProtected) continue;
        const salience = m.importance * 10 - Math.min(40, (state.tick - m.worldMonth) * 0.25);
        if (salience < lowestScore) {
          lowestScore = salience;
          evictIdx = i;
        }
      }
      if (evictIdx >= 0) {
        profile.structuredMemories.splice(evictIdx, 1);
      }
    }

    return { recorded: true, memoryId };
  }

  /**
   * Indexed Salience Retrieval (Section 20): returns only the top-K memories relevant
   * to the current decision context instead of scanning unbounded history.
   */
  public static retrieveRelevantMemories(
    profile: NpcCognitionProfile,
    worldMonth: number,
    query: MemoryRetrievalQuery
  ): NpcStructuredMemory[] {
    const limit = query.limit ?? 5;
    if (!profile.structuredMemories || profile.structuredMemories.length === 0) return [];
    const actorSet = new Set(query.actorIds || []);

    const scored = profile.structuredMemories.map((m) => {
      let score = m.importance * 3;
      const age = Math.max(0, worldMonth - m.worldMonth);
      score += Math.max(0, 12 - age * 0.2); // recency bonus
      if (m.memoryType === 'COMMITMENT' || m.memoryType === 'PROMISE') score += 14;
      if (query.actionCategory && m.relevanceTags?.includes(query.actionCategory)) score += 12;
      if (query.goalCategory && m.relevanceTags?.includes(query.goalCategory)) score += 10;
      if (query.location && m.context.includes(query.location)) score += 6;
      if (actorSet.size > 0 && m.actorIds.some((id) => actorSet.has(id))) score += 15;
      return { m, score };
    });

    scored.sort((a, b) => b.score - a.score);
    const top = scored.slice(0, limit).map((x) => {
      x.m.lastRecalledMonth = worldMonth;
      return x.m;
    });
    return top;
  }

  // =========================================================================
  // 3. EXPERIENCE-BASED BOUNDED LEARNING (Section 21, TEST 15)
  // =========================================================================
  public static recordExperienceLearning(
    npc: NPCEntity,
    profile: NpcCognitionProfile,
    worldMonth: number,
    actionId: string,
    actionCategory: string,
    outcome: 'SUCCESS' | 'PARTIAL' | 'FAILED',
    perceivedCause: string
  ): void {
    if (!profile.learningState) {
      profile.learningState = {
        actionSuccessCount: {},
        actionFailureCount: {},
        utilityBiasByCategory: {},
        riskCalibrationDelta: 0,
        lessonsLearned: []
      };
    }
    const ls = profile.learningState;
    const prevBias = ls.utilityBiasByCategory[actionCategory] ?? 0;

    if (outcome === 'SUCCESS') {
      ls.actionSuccessCount[actionCategory] = (ls.actionSuccessCount[actionCategory] ?? 0) + 1;
      // Bounded positive reinforcement [-12, +12]
      ls.utilityBiasByCategory[actionCategory] = clamp(prevBias + 2, -12, 12);
      ls.riskCalibrationDelta = clamp(ls.riskCalibrationDelta - 1, -15, 15);
    } else if (outcome === 'FAILED') {
      ls.actionFailureCount[actionCategory] = (ls.actionFailureCount[actionCategory] ?? 0) + 1;
      // Bounded cautious adjustment: a single failure NEVER permanently bans an action (-3 max, floor -12)
      ls.utilityBiasByCategory[actionCategory] = clamp(prevBias - 3, -12, 12);
      ls.riskCalibrationDelta = clamp(ls.riskCalibrationDelta + 3, -15, 15);
      ls.lessonsLearned.unshift({
        worldMonth,
        actionId,
        perceivedCause,
        adjustmentSummaryTh: `${npc.name} จดจำบทเรียนจาก "${perceivedCause}" เพื่อเตรียมความพร้อมให้รอบคอบขึ้น`
      });
      if (ls.lessonsLearned.length > 12) ls.lessonsLearned.length = 12;
    }

    if (!profile.decisionHistory) profile.decisionHistory = [];
    profile.decisionHistory.unshift({ worldMonth, actionId, outcome });
    if (profile.decisionHistory.length > 20) profile.decisionHistory.length = 20;
  }

  // =========================================================================
  // 4. SPARSE NPC-TO-NPC SOCIAL INTELLIGENCE (Section 27, TEST 24)
  // =========================================================================
  public static advanceNpcToNpcSocialGraph(
    state: GameState,
    e2: Engine2RuntimeState,
    activeNpcs: NPCEntity[],
    rng?: SeededRNG
  ): number {
    if (activeNpcs.length < 2) return 0;
    // Run sparse pairings (max 4 pairs per month) to keep graph O(N) sparse & fast
    let edgesUpdated = 0;
    const maxPairs = Math.min(4, Math.floor(activeNpcs.length / 2));

    for (let i = 0; i < maxPairs; i++) {
      const r1 = rng ? rng.next() : deterministicUnit(`soc_a_${state.tick}_${i}`);
      const idxA = Math.floor(r1 * activeNpcs.length);
      const npcA = activeNpcs[idxA];
      if (!npcA || !npcA.alive || npcA.ageMonths < 60) continue;

      // Prefer another living NPC in the SAME location (spatial locality)
      const sameLocPeers = activeNpcs.filter(
        (other) => other.alive && other.id !== npcA.id && other.location === npcA.location && other.ageMonths >= 60
      );
      if (sameLocPeers.length === 0) continue;
      const r2 = rng ? rng.next() : deterministicUnit(`soc_b_${state.tick}_${i}_${npcA.id}`);
      const npcB = sameLocPeers[Math.floor(r2 * sameLocPeers.length)];
      if (!npcB) continue;

      const profA = e2.npcCognitionById[npcA.id];
      const profB = e2.npcCognitionById[npcB.id];
      if (!profA || !profB) continue;

      const traitsA = getEffectiveTraits14(profA);
      const traitsB = getEffectiveTraits14(profB);

      // Compute compatibility from values & sociability
      const valA = profA.personalValues16;
      const valB = profB.personalValues16;
      let sharedScore = 0;
      if (valA && valB) {
        const diff =
          Math.abs(valA.knowledge - valB.knowledge) +
          Math.abs(valA.family - valB.family) +
          Math.abs(valA.adventure - valB.adventure) +
          Math.abs(valA.community - valB.community);
        sharedScore = Math.max(-20, 40 - diff / 4);
      }

      const ageDiff = Math.abs(npcA.ageMonths - npcB.ageMonths);
      let relationType: 'friend' | 'mentor_student' | 'colleague' | 'rival' = 'friend';
      let relationLabelThai = 'เพื่อนร่วมทาง';
      if (ageDiff >= 96 && (npcA.stats.int || 0) >= 24 && npcA.ageMonths > npcB.ageMonths) {
        relationType = 'mentor_student';
        relationLabelThai = 'ผู้แนะแนวและศิษย์';
      } else if (
        npcA.careerName &&
        npcA.careerName === npcB.careerName &&
        traitsA.competitiveness >= 65 &&
        traitsB.competitiveness >= 65 &&
        sharedScore < 15
      ) {
        relationType = 'rival';
        relationLabelThai = 'คู่แข่งในสายอาชีพ';
      } else if (npcA.careerName && npcA.careerName === npcB.careerName) {
        relationType = 'colleague';
        relationLabelThai = 'เพื่อนร่วมอาชีพ';
      }

      if (!Array.isArray(npcA.socialLinks)) npcA.socialLinks = [];
      if (!Array.isArray(npcB.socialLinks)) npcB.socialLinks = [];
      const existingA = npcA.socialLinks.find((l) => l.targetNpcId === npcB.id);
      const existingB = npcB.socialLinks.find((l) => l.targetNpcId === npcA.id);

      if (existingA) {
        const delta = relationType === 'rival' ? -2 : 4;
        existingA.strength = clamp(existingA.strength + delta, -100, 100);
        if (existingB) {
          existingB.strength = clamp(existingB.strength + delta, -100, 100);
        }
      } else {
        // Keep sparse cap per NPC (max 8 NPC-to-NPC edges per actor)
        if (npcA.socialLinks.length >= 8 || npcB.socialLinks.length >= 8) continue;

        const initStrength = relationType === 'rival' ? -15 : clamp(Math.round(25 + sharedScore * 0.5), 10, 70);
        npcA.socialLinks.push({
          targetNpcId: npcB.id,
          targetNpcName: npcB.name,
          targetName: npcB.name,
          relationType,
          relationLabelThai,
          strength: initStrength,
          originNote: `รู้จักกันที่ ${npcA.location} เดือนที่ ${state.tick}`
        });
        npcB.socialLinks.push({
          targetNpcId: npcA.id,
          targetNpcName: npcA.name,
          targetName: npcA.name,
          relationType,
          relationLabelThai,
          strength: initStrength,
          originNote: `รู้จักกันที่ ${npcA.location} เดือนที่ ${state.tick}`
        });
        EntityRegistry2.linkRelationship(e2.entityRegistry, npcA.id, npcB.id);

        // Also share public/non-private knowledge between friends in same location
        const aKnowledge = e2.knowledgeByOwnerId[npcA.id]?.[0];
        if (aKnowledge && aKnowledge.visibilityScope !== 'PRIVATE') {
          this.propagateInformation(state, e2, {
            sourceNpcId: npcA.id,
            receiverNpcId: npcB.id,
            subjectId: aKnowledge.subjectId,
            factType: aKnowledge.factType,
            value: aKnowledge.knownValue,
            channel: 'DIRECT_TALK',
            reliability: aKnowledge.confidence * 0.9
          });
        }
      }
      edgesUpdated++;
    }
    return edgesUpdated;
  }

  // =========================================================================
  // 5. MEANINGFUL NPC SOCIAL INITIATIVES & REJECTION HANDLING (Section 28)
  // =========================================================================
  public static generateMeaningfulNpcInitiatives(
    state: GameState,
    e2: Engine2RuntimeState,
    detailedNpcs: NPCEntity[]
  ): NpcSocialInitiativeRecord[] {
    if (!e2.npcInitiatives) e2.npcInitiatives = [];

    // Expire outdated proposals first
    for (const init of e2.npcInitiatives) {
      if ((init.status === 'PROPOSED' || init.status === 'PRESENTED') && state.tick >= init.expiryWorldMonth) {
        init.status = 'EXPIRED';
      }
    }

    // Never flood: at most 1 newly proposed initiative per month across all NPCs
    const createdThisTick: NpcSocialInitiativeRecord[] = [];
    const playerAge = state.character.ageMonths;
    const isChildPlayer = playerAge < 144;
    const world = state.character.world;

    // During infant/toddler years (0-5y), suppress NPC proposal generation to protect Childhood Pacing
    if (playerAge < 60) return createdThisTick;

    // Respect global spacing between initiatives (at least 3 months between proposals for adults, 5 months for children)
    const lastCreatedMonth = e2.npcInitiatives[0]?.createdWorldMonth ?? -999;
    if (state.tick - lastCreatedMonth < (isChildPlayer ? 5 : 3)) {
      return createdThisTick;
    }

    const playerLoc = state.world.primaryCityName || '';
    const candidates = detailedNpcs
      .filter((n) => n.alive && n.knownToPlayer && (!playerLoc || !n.location || n.location === playerLoc) && (n.affection ?? 0) >= 25)
      .sort((a, b) => (b.affection ?? 0) - (a.affection ?? 0));

    for (const npc of candidates.slice(0, 4)) {
      const profile = e2.npcCognitionById[npc.id];
      if (!profile) continue;
      if (!profile.initiativeCooldownByArchetype) profile.initiativeCooldownByArchetype = {};

      const activeGoal = profile.goals.find((g) => g.status === 'ACTIVE');
      const eligibleArchs = SOCIAL_INITIATIVE_ARCHETYPES_40.filter((a) => {
        if (a.worldScope !== 'common' && a.worldScope !== world) return false;
        if (npc.ageMonths < a.minAgeMonths) return false;
        if (isChildPlayer && !a.canTargetChildPlayer) return false;
        if ((npc.affection ?? 0) < a.minRelationshipScore) return false;
        if (a.requiredMoney > 0 && (npc.stats.wealth || 0) < a.requiredMoney) return false;
        // Enforce strict per-archetype AND semantic cooldown (TEST 27)
        const lastUsed = profile.initiativeCooldownByArchetype![a.id] ?? -999;
        if (state.tick - lastUsed < a.cooldownMonths) return false;
        const recentSameSemantic = e2.npcInitiatives!.some(
          (prev) =>
            prev.semanticSignature === a.semanticSignature &&
            state.tick - prev.createdWorldMonth < a.cooldownMonths
        );
        if (recentSameSemantic) return false;
        return true;
      });

      if (eligibleArchs.length === 0) continue;

      // Score by real motivation match (active goal / shared interest / family role)
      let chosen = eligibleArchs[0];
      let bestRelevance = -1;
      for (const a of eligibleArchs) {
        let rel = 10;
        if (activeGoal && a.motivation.includes(activeGoal.category)) rel += 25;
        if (npc.role === 'parent' || npc.role === 'sibling' || npc.role === 'spouse') {
          if (a.semanticSignature === 'init_family_dinner') rel += 20;
        }
        if (profile.interests?.some((intr) => intr.status === 'ACTIVE' && a.proposedActionId.includes('study') && intr.interestId === 'int_reading')) {
          rel += 15;
        }
        if (rel > bestRelevance) {
          bestRelevance = rel;
          chosen = a;
        }
      }

      const initId = `npcinit_${state.tick}_${npc.id}_${chosen.id}`;
      const record: NpcSocialInitiativeRecord = {
        initiativeId: initId,
        proposerNpcId: npc.id,
        targetActorId: getPlayerId(state),
        archetypeId: chosen.id,
        semanticSignature: chosen.semanticSignature,
        objectiveTh: chosen.objectiveTemplateTh.replace('{npc}', npc.name),
        motivation: activeGoal ? `${chosen.motivation}:${activeGoal.goalId}` : chosen.motivation,
        proposedActionId: chosen.proposedActionId,
        requiredMoney: chosen.requiredMoney,
        createdWorldMonth: state.tick,
        expiryWorldMonth: state.tick + 3,
        status: 'PROPOSED'
      };

      profile.initiativeCooldownByArchetype[chosen.id] = state.tick;
      e2.npcInitiatives.unshift(record);
      if (e2.npcInitiatives.length > 40) e2.npcInitiatives.length = 40;
      createdThisTick.push(record);
      break;
    }

    return createdThisTick;
  }

  /**
   * Handles player acceptance or rejection of an NPC social initiative (TEST 25, TEST 26, CASE 2).
   * On rejection, the NPC does NOT repeat the same proposal; it appraises emotion, sets cooldown,
   * and autonomously replans an alternative path or partner.
   */
  public static resolveNpcInitiativeResponse(
    state: GameState,
    e2: Engine2RuntimeState,
    initiativeId: string,
    decision: 'ACCEPT' | 'REJECT'
  ): { resolved: boolean; summaryTh: string; replanned?: boolean } {
    if (!e2.npcInitiatives) return { resolved: false, summaryTh: 'ไม่พบข้อเสนอที่ระบุ' };
    const init = e2.npcInitiatives.find((x) => x.initiativeId === initiativeId);
    if (!init || (init.status !== 'PROPOSED' && init.status !== 'PRESENTED')) {
      return { resolved: false, summaryTh: 'ข้อเสนอนี้สิ้นสุดหรือถูกตอบรับไปแล้ว' };
    }
    const npc = state.npcs.find((n) => n.id === init.proposerNpcId);
    const profile = npc ? e2.npcCognitionById[npc.id] : undefined;
    if (!npc || !profile) {
      init.status = 'EXPIRED';
      return { resolved: false, summaryTh: 'ไม่พบข้อมูลตัวละครผู้เสนอ' };
    }

    const playerId = getPlayerId(state);
    if (decision === 'ACCEPT') {
      init.status = 'ACCEPTED';
      const cost = init.requiredMoney || 0;
      if (cost > 0 && state.character.stats.money >= cost) {
        state.character.stats.money -= cost;
      }
      npc.affection = clamp((npc.affection ?? 30) + 6, -100, 100);
      const causal = CausalHistoryEngine.recordConsequence(e2, {
        worldId: state.worldId || state.world.worldId || 'world_main',
        worldMonth: state.tick,
        actorIds: [playerId, npc.id],
        affectedEntityIds: [playerId, npc.id],
        sourceActionId: init.initiativeId,
        effectType: 'NPC_INITIATIVE_ACCEPTED',
        beforeValues: { money: state.character.stats.money + cost },
        afterValues: { money: state.character.stats.money },
        causalRelationship: 'DIRECT_CAUSE',
        summaryTh: `คุณตอบรับข้อเสนอของ ${npc.name}: ${init.objectiveTh}`
      });
      init.originRecordId = causal.recordId;
      profile.commitments.push({
        commitmentId: `comm_${init.initiativeId}`,
        label: init.objectiveTh,
        counterpartyId: playerId,
        dueMonth: state.tick + 6,
        monthlyCapacityCost: 15,
        status: 'ACTIVE',
        originRecordId: causal.recordId
      });
      this.recordStructuredMemory(state, e2, npc, profile, {
        memoryType: 'COMMITMENT',
        originRecordId: causal.recordId,
        actorIds: [npc.id, playerId],
        context: init.objectiveTh,
        actualOutcome: 'ผู้เล่นตอบรับความร่วมมือ',
        importance: 7,
        emotionalAssociation: 'gratitude',
        relevanceTags: ['social', 'initiative', init.semanticSignature]
      });
      appraiseEventEmotion(npc, profile, {
        worldMonth: state.tick,
        originRecordId: causal.recordId,
        eventPolarity: 'SUPPORT',
        magnitude: 14,
        reasonTh: 'ได้รับความร่วมมือตามที่เสนอ'
      });
      return { resolved: true, summaryTh: `${npc.name} ยินดีและเริ่มดำเนินการร่วมกันตามข้อตกลง` };
    }

    // REJECTED: NPC accepts rejection gracefully, applies cooldown, and autonomously replans!
    init.status = 'REJECTED';
    init.responseReason = 'PLAYER_DECLINED';
    if (!profile.initiativeCooldownByArchetype) profile.initiativeCooldownByArchetype = {};
    profile.initiativeCooldownByArchetype[init.archetypeId] = state.tick + 12; // extra cooldown

    const causal = CausalHistoryEngine.recordConsequence(e2, {
      worldId: state.worldId || state.world.worldId || 'world_main',
      worldMonth: state.tick,
      actorIds: [playerId, npc.id],
      affectedEntityIds: [npc.id],
      sourceActionId: init.initiativeId,
      effectType: 'NPC_INITIATIVE_REJECTED',
      beforeValues: { planAction: profile.currentPlanActionId },
      afterValues: { status: 'REPLANNED_ALTERNATIVE' },
      causalRelationship: 'DIRECT_CAUSE',
      summaryTh: `${npc.name} รับทราบการปฏิเสธข้อเสนอและปรับแผนไปดำเนินการทางเลือกอื่น`
    });
    init.originRecordId = causal.recordId;

    appraiseEventEmotion(npc, profile, {
      worldMonth: state.tick,
      originRecordId: causal.recordId,
      eventPolarity: 'REJECTION',
      magnitude: 10,
      reasonTh: 'ข้อเสนอถูกปฏิเสธ จึงปรับแผนใหม่ด้วยตนเอง'
    });

    // Autonomously replan active plan to an alternative step
    const activePlan = profile.activePlans?.find((p) => p.status === 'ACTIVE');
    if (activePlan) {
      activePlan.replanReason = 'PARTNER_DECLINED_PROPOSAL';
      activePlan.lastEvaluatedMonth = state.tick;
      const altAction = state.character.world === 'isekai' ? 'nact_c_savings_plan' : 'nact_c_steady_job';
      activePlan.actionSteps = [altAction, ...activePlan.actionSteps.slice(1)];
      profile.currentPlanActionId = altAction;
    }

    this.recordStructuredMemory(state, e2, npc, profile, {
      memoryType: 'SOCIAL',
      originRecordId: causal.recordId,
      actorIds: [npc.id, playerId],
      context: init.objectiveTh,
      actualOutcome: 'ผู้เล่นปฏิเสธ — ปรับแผนหาแนวทางอื่นแทน',
      importance: 5,
      emotionalAssociation: 'disappointment',
      relevanceTags: ['rejection', init.semanticSignature]
    });

    return {
      resolved: true,
      summaryTh: `${npc.name} เคารพการตัดสินใจของคุณและปรับไปใช้แผนสำรองด้วยตนเอง`,
      replanned: true
    };
  }

  // =========================================================================
  // 6. MULTI-ACTOR PLANNING & NEGOTIATION (Section 29, TEST 25 & TEST 28)
  // =========================================================================
  public static proposeMultiActorCollaboration(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      proposerId: string;
      targetNpcId: string;
      proposalType: MultiActorProposalRecord['proposalType'];
      titleTh: string;
      proposerMoneyCost: number;
      targetMoneyCost: number;
      resourceKey?: string;
    }
  ): { proposal: MultiActorProposalRecord; accepted: boolean; reasonTh: string } {
    if (!e2.multiActorProposals) e2.multiActorProposals = [];
    const targetNpc = state.npcs.find((n) => n.id === params.targetNpcId && n.alive);
    const proposalId = `mprop_${state.tick}_${params.proposerId}_${params.targetNpcId}_${e2.multiActorProposals.length + 1}`;
    const proposal: MultiActorProposalRecord = {
      proposalId,
      proposerId: params.proposerId,
      targetIds: [params.targetNpcId],
      proposalType: params.proposalType,
      titleTh: params.titleTh,
      requiredMoneyByActor: {
        [params.proposerId]: params.proposerMoneyCost,
        [params.targetNpcId]: params.targetMoneyCost
      },
      status: 'PROPOSED',
      responsesByActor: {},
      createdWorldMonth: state.tick,
      expiryWorldMonth: state.tick + 3
    };

    if (!targetNpc) {
      proposal.status = 'REJECTED';
      proposal.responsesByActor[params.targetNpcId] = {
        decision: 'REJECT',
        reasonTh: 'ไม่พบบุคคลเป้าหมายที่ยังมีชีวิต',
        worldMonth: state.tick
      };
      e2.multiActorProposals.unshift(proposal);
      return { proposal, accepted: false, reasonTh: 'ไม่พบบุคคลเป้าหมาย' };
    }

    const profile = e2.npcCognitionById[targetNpc.id];
    const traits = profile ? getEffectiveTraits14(profile) : undefined;
    const pv = profile?.personalValues16;
    const availableTargetWealth = Math.max(0, (targetNpc.stats.wealth || 0) - (profile?.reservedWealth || 0));

    // Evaluate feasibility + NPC personal autonomy (NPCs CAN reject player proposals!)
    let rejectReason: string | null = null;
    if (params.targetMoneyCost > availableTargetWealth) {
      rejectReason = 'ทรัพยากรทางการเงินที่ว่างอยู่ไม่เพียงพอต่อข้อเสนอ';
    } else if (params.resourceKey && !UniversalActionSystem.tryReserveContestedResource(params.resourceKey)) {
      rejectReason = 'ทรัพยากรหรือช่วงเวลาที่เสนอถูกจองโดยแผนอื่นแล้ว';
    } else if (profile) {
      const usedCommitCap = profile.commitments
        .filter((c) => !c.status || c.status === 'ACTIVE')
        .reduce((s, c) => s + c.monthlyCapacityCost, 0);
      if (usedCommitCap + 25 > 85) {
        rejectReason = 'มีภาระผูกพันเดิมมากเกินกว่าจะรับงานเพิ่มได้';
      } else {
        // Autonomy check: alignment + relationship + caution (NOT automatic yes for famous/powerful player)
        const playerId = getPlayerId(state);
        const rel = params.proposerId === playerId ? targetNpc.affection ?? 0 : 40;
        let alignment = 0;
        if (pv) {
          if (params.proposalType === 'RESEARCH') alignment = pv.knowledge + pv.innovation;
          else if (params.proposalType === 'BUSINESS' || params.proposalType === 'INVESTMENT') alignment = pv.wealth + pv.achievement;
          else if (params.proposalType === 'MISSION') alignment = pv.adventure + pv.duty;
          else alignment = pv.community + pv.duty;
        } else {
          alignment = 100;
        }
        const cautionPenalty = traits ? traits.caution * 0.45 : 22;
        const acceptScore = rel * 0.7 + alignment * 0.45 - cautionPenalty;
        if (acceptScore < 42) {
          rejectReason = 'ข้อเสนอไม่สอดคล้องกับค่านิยม ความไว้ใจ หรือแผนชีวิตในปัจจุบัน';
        }
      }
    }

    if (rejectReason) {
      proposal.status = 'REJECTED';
      proposal.responsesByActor[targetNpc.id] = {
        decision: 'REJECT',
        reasonTh: rejectReason,
        worldMonth: state.tick
      };
      e2.multiActorProposals.unshift(proposal);
      if (e2.multiActorProposals.length > 30) e2.multiActorProposals.length = 30;
      return { proposal, accepted: false, reasonTh: rejectReason };
    }

    const playerId = getPlayerId(state);
    // Check proposer wealth if proposer is player
    if (params.proposerId === playerId && state.character.stats.money < params.proposerMoneyCost) {
      proposal.status = 'REJECTED';
      proposal.responsesByActor[targetNpc.id] = {
        decision: 'REJECT',
        reasonTh: 'งบประมาณของผู้เสนอไม่เพียงพอ',
        worldMonth: state.tick
      };
      e2.multiActorProposals.unshift(proposal);
      return { proposal, accepted: false, reasonTh: 'งบประมาณของผู้เสนอไม่เพียงพอ' };
    }

    // ACCEPTED: Atomically reserve resources & create Commitment Record
    if (params.proposerId === playerId && params.proposerMoneyCost > 0) {
      state.character.stats.money -= params.proposerMoneyCost;
    }
    if (profile && params.targetMoneyCost > 0) {
      profile.reservedWealth = (profile.reservedWealth || 0) + params.targetMoneyCost;
    }
    const commitmentId = `mcomm_${proposalId}`;
    proposal.status = 'ACCEPTED';
    proposal.commitmentId = commitmentId;
    proposal.responsesByActor[targetNpc.id] = {
      decision: 'ACCEPT',
      reasonTh: 'เห็นพ้องกับเป้าหมายและจองทรัพยากรเพื่อดำเนินการร่วมกันแล้ว',
      worldMonth: state.tick
    };

    const causal = CausalHistoryEngine.recordConsequence(e2, {
      worldId: state.worldId || state.world.worldId || 'world_main',
      worldMonth: state.tick,
      actorIds: [params.proposerId, targetNpc.id],
      affectedEntityIds: [params.proposerId, targetNpc.id],
      sourceActionId: proposalId,
      effectType: 'MULTI_ACTOR_COMMITMENT_CREATED',
      beforeValues: { reservedWealth: (profile?.reservedWealth || 0) - params.targetMoneyCost },
      afterValues: { reservedWealth: profile?.reservedWealth || 0, commitmentId },
      causalRelationship: 'DIRECT_CAUSE',
      summaryTh: `ตกลงความร่วมมือ "${params.titleTh}" ระหว่างผู้เสนอกับ ${targetNpc.name}`
    });

    if (profile) {
      profile.commitments.push({
        commitmentId,
        label: params.titleTh,
        counterpartyId: params.proposerId,
        dueMonth: state.tick + 6,
        monthlyCapacityCost: 20,
        status: 'ACTIVE',
        originRecordId: causal.recordId
      });
      this.recordStructuredMemory(state, e2, targetNpc, profile, {
        memoryType: 'COMMITMENT',
        originRecordId: causal.recordId,
        actorIds: [targetNpc.id, params.proposerId],
        context: params.titleTh,
        actualOutcome: 'ตกลงความร่วมมือและจองทรัพยากรร่วมกัน',
        importance: 7,
        emotionalAssociation: 'hope',
        relevanceTags: ['collaboration', params.proposalType.toLowerCase()]
      });
    }

    e2.multiActorProposals.unshift(proposal);
    if (e2.multiActorProposals.length > 30) e2.multiActorProposals.length = 30;
    return {
      proposal,
      accepted: true,
      reasonTh: `${targetNpc.name} ตอบรับข้อตกลง "${params.titleTh}" และสร้างภาระผูกพันร่วมกันแล้ว`
    };
  }

  // =========================================================================
  // 7. AUTONOMOUS PERSONAL STORIES 2.0 (Section 34, TEST 32)
  // =========================================================================
  public static advanceNpcPersonalStories2(
    state: GameState,
    e2: Engine2RuntimeState,
    evaluatedNpcs: NPCEntity[],
    rng?: SeededRNG
  ): number {
    if (!e2.npcPersonalStories2) e2.npcPersonalStories2 = [];
    let advancedCount = 0;
    const world = state.character.world;

    // 1. Advance existing active stories autonomously without needing player involvement
    for (const story of e2.npcPersonalStories2) {
      if (story.status !== 'ACTIVE') continue;
      if (state.tick < story.nextEligibleMonth) continue;
      const owner = state.npcs.find((n) => n.id === story.ownerNpcId);
      if (!owner || !owner.alive) {
        story.status = 'CANCELLED';
        continue;
      }
      const profile = e2.npcCognitionById[owner.id];
      const arch = PERSONAL_STORY_ARCHETYPES_48.find((a) => a.id === story.archetypeId);
      if (!arch || !profile) continue;

      const stageDef = arch.stages[story.currentStage - 1];
      const roll = rng ? rng.next() : deterministicUnit(`story_roll_${state.tick}_${story.storyId}`);
      const successChance = clamp(0.62 + ((owner.stats.int || 15) - 15) * 0.01, 0.45, 0.9);
      const isProgress = roll < successChance;

      if (isProgress) {
        story.stageHistory.push({
          stage: story.currentStage,
          worldMonth: state.tick,
          summaryTh: stageDef ? stageDef.progressSummaryTh : `คืบหน้าขั้นที่ ${story.currentStage}`,
          outcomeType: story.currentStage >= story.totalStages ? 'SUCCESS' : 'PROGRESS'
        });
        if (story.currentStage >= story.totalStages) {
          story.status = 'COMPLETED';
          owner.stats.fame = Math.min(200, (owner.stats.fame || 0) + 4);
          const causal = CausalHistoryEngine.recordConsequence(e2, {
            worldId: state.worldId || state.world.worldId || 'world_main',
            worldMonth: state.tick,
            actorIds: [owner.id],
            affectedEntityIds: [owner.id],
            sourceActionId: story.storyId,
            effectType: 'NPC_PERSONAL_STORY_COMPLETED',
            beforeValues: { stage: story.currentStage },
            afterValues: { status: 'COMPLETED' },
            causalRelationship: 'DIRECT_CAUSE',
            summaryTh: `${owner.name} บรรลุเรื่องราวชีวิต "${story.titleTh}" สำเร็จด้วยตนเอง`
          });
          story.originRecordIds.push(causal.recordId);
          this.recordStructuredMemory(state, e2, owner, profile, {
            memoryType: 'ACHIEVEMENT',
            originRecordId: causal.recordId,
            actorIds: [owner.id],
            context: story.titleTh,
            actualOutcome: 'สำเร็จตามเรื่องราวชีวิตส่วนตัว',
            importance: 8,
            emotionalAssociation: 'pride',
            relevanceTags: ['story', arch.category]
          });
          appraiseEventEmotion(owner, profile, {
            worldMonth: state.tick,
            originRecordId: causal.recordId,
            eventPolarity: 'ACHIEVEMENT',
            magnitude: 18,
            reasonTh: `สำเร็จเรื่องราว "${story.titleTh}"`
          });
        } else {
          story.currentStage += 1;
          story.lastAdvancedMonth = state.tick;
          story.nextEligibleMonth = state.tick + 4;
        }
      } else {
        story.stageHistory.push({
          stage: story.currentStage,
          worldMonth: state.tick,
          summaryTh: stageDef ? stageDef.setbackSummaryTh : `เผชิญอุปสรรคขั้นที่ ${story.currentStage}`,
          outcomeType: 'SETBACK'
        });
        story.lastAdvancedMonth = state.tick;
        story.nextEligibleMonth = state.tick + 4;
        appraiseEventEmotion(owner, profile, {
          worldMonth: state.tick,
          originRecordId: story.originRecordIds[0] || story.storyId,
          eventPolarity: 'FAILURE',
          magnitude: 8,
          reasonTh: `เผชิญอุปสรรคระหว่าง "${story.titleTh}"`
        });
      }
      advancedCount++;
    }

    // 2. Seed new personal stories from real NPC goals (bounded max 12 active stories)
    const activeCount = e2.npcPersonalStories2.filter((s) => s.status === 'ACTIVE').length;
    if (activeCount < 12) {
      for (const npc of evaluatedNpcs) {
        if (!npc.alive || npc.ageMonths < 144) continue;
        if (e2.npcPersonalStories2.some((s) => s.ownerNpcId === npc.id && s.status === 'ACTIVE')) continue;
        const profile = e2.npcCognitionById[npc.id];
        const goal = profile?.goals.find((g) => g.status === 'ACTIVE');
        if (!goal) continue;

        const matchingArchs = PERSONAL_STORY_ARCHETYPES_48.filter(
          (a) =>
            (a.worldScope === 'common' || a.worldScope === world) &&
            npc.ageMonths >= a.minAgeMonths &&
            a.triggerGoalCategories.includes(goal.category) &&
            !e2.npcPersonalStories2!.some((prev) => prev.ownerNpcId === npc.id && prev.archetypeId === a.id)
        );
        if (matchingArchs.length === 0) continue;

        const pickRoll = rng ? rng.next() : deterministicUnit(`story_pick_${state.tick}_${npc.id}`);
        const arch = matchingArchs[Math.floor(pickRoll * matchingArchs.length)];
        const storyId = `npcs2_${state.tick}_${npc.id}_${arch.id}`;
        const originCausal = CausalHistoryEngine.recordConsequence(e2, {
          worldId: state.worldId || state.world.worldId || 'world_main',
          worldMonth: state.tick,
          actorIds: [npc.id],
          affectedEntityIds: [npc.id],
          sourceActionId: goal.goalId,
          effectType: 'NPC_PERSONAL_STORY_STARTED',
          beforeValues: { goal: goal.titleTh },
          afterValues: { storyId, title: arch.titleTh },
          causalRelationship: 'DIRECT_CAUSE',
          summaryTh: `${npc.name} เริ่มต้นเรื่องราวส่วนตัว "${arch.titleTh}" จากเป้าหมาย "${goal.titleTh}"`
        });

        const newStory: NpcPersonalStory2Record = {
          storyId,
          ownerNpcId: npc.id,
          archetypeId: arch.id,
          titleTh: arch.titleTh,
          originRecordIds: [originCausal.recordId],
          currentStage: 1,
          totalStages: arch.stages.length,
          stageHistory: [
            {
              stage: 1,
              worldMonth: state.tick,
              summaryTh: `เริ่มต้น "${arch.titleTh}" จากเป้าหมายจริง: ${goal.titleTh}`,
              outcomeType: 'PROGRESS'
            }
          ],
          status: 'ACTIVE',
          lastAdvancedMonth: state.tick,
          nextEligibleMonth: state.tick + 4,
          playerInvolved: false
        };
        e2.npcPersonalStories2.unshift(newStory);
        if (e2.npcPersonalStories2.length > 40) e2.npcPersonalStories2.length = 40;
        advancedCount++;
        break; // at most 1 new story seeded per month
      }
    }

    return advancedCount;
  }

  // =========================================================================
  // 8. NPC DEATH & LEGACY CLEANUP (Section 36, TEST 31)
  // =========================================================================
  public static resolveNpcDeathAndLegacy(
    state: GameState,
    e2: Engine2RuntimeState,
    npc: NPCEntity,
    causeTh = 'ถึงแก่กรรมตามอายุขัย'
  ): void {
    npc.alive = false;
    const profile = e2.npcCognitionById[npc.id];
    if (profile) {
      profile.lodTier = 'ARCHIVED';
      profile.reservedWealth = 0;
      for (const g of profile.goals) {
        if (g.status === 'ACTIVE' || g.status === 'WAITING' || g.status === 'BLOCKED') {
          g.status = 'ABANDONED';
          g.resolutionReason = 'OWNER_DECEASED';
        }
      }
      for (const p of profile.activePlans || []) {
        if (p.status === 'ACTIVE' || p.status === 'PAUSED') {
          p.status = 'ABANDONED';
          p.replanReason = 'OWNER_DECEASED';
        }
      }
      for (const c of profile.commitments) {
        if (!c.status || c.status === 'ACTIVE') {
          c.status = 'CANCELLED';
        }
      }
    }

    // Cancel pending initiatives & personal stories owned by deceased NPC
    for (const init of e2.npcInitiatives || []) {
      if (init.proposerNpcId === npc.id && (init.status === 'PROPOSED' || init.status === 'PRESENTED')) {
        init.status = 'EXPIRED';
      }
    }
    for (const st of e2.npcPersonalStories2 || []) {
      if (st.ownerNpcId === npc.id && st.status === 'ACTIVE') {
        st.status = 'CANCELLED';
      }
    }

    // Clear organization leadership so succession rules can appoint a living successor
    for (const org of Object.values(e2.multiScaleWorld.organizationsById)) {
      if (org.leaderId === npc.id) {
        org.leaderId = null;
      }
      org.memberIds = org.memberIds.filter((id) => id !== npc.id);
      org.officerIds = org.officerIds.filter((id) => id !== npc.id);
    }

    // Distribute modest wealth inheritance to living children if any (never copying private memories or free mastery!)
    const childrenIds: string[] = npc.childrenIds || [];
    const livingChildren = childrenIds
      .map((cid: string) => state.npcs.find((n) => n.id === cid && n.alive))
      .filter((c): c is NPCEntity => Boolean(c));
    if (livingChildren.length > 0 && (npc.stats.wealth || 0) > 0) {
      const share = Math.floor((npc.stats.wealth || 0) / livingChildren.length);
      for (const child of livingChildren) {
        child.stats.wealth = (child.stats.wealth || 0) + share;
      }
      npc.stats.wealth = 0;
    }

    const deathCausal = CausalHistoryEngine.recordConsequence(e2, {
      worldId: state.worldId || state.world.worldId || 'world_main',
      worldMonth: state.tick,
      actorIds: [npc.id],
      affectedEntityIds: [npc.id, ...livingChildren.map((c: NPCEntity) => c.id)],
      sourceActionId: `death_${npc.id}_${state.tick}`,
      effectType: 'NPC_DEATH_AND_LEGACY',
      beforeValues: { alive: true },
      afterValues: { alive: false, legacyHeirsCount: livingChildren.length },
      causalRelationship: 'DIRECT_CAUSE',
      summaryTh: `${npc.name} ${causeTh} (ฝากประวัติและมรดกไว้ในประวัติศาสตร์โลก)`
    });

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'CharacterDied',
      causalOriginId: deathCausal.recordId,
      worldMonth: state.tick,
      affectedEntityIds: [npc.id],
      payload: { npcId: npc.id, name: npc.name, causeTh }
    });
  }
}
