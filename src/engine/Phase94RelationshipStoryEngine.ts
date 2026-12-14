import {
  CommitmentAgreementType,
  CommitmentRecord,
  DirectionalRelationshipEdge,
  GameState,
  NPCEntity,
  NPCPersonalGoal,
  NPCPersonalStoryThread,
  NPCPersonalValue,
  NPCPersonalityDimensionKey,
  NPCPersonalityProfile,
  NPCReactionEvaluationResult,
  NPCRelationshipMemoryEntry,
  RankTier,
  RelationshipDimensions,
  SharedRelationshipRecord,
  SharedRelationshipRecordType,
  SocialFilterCategory,
  SocialInteractionActionType,
  SocialInteractionBudgetState,
} from '../types/game';
import { SeededRNG } from '../utils/rng';
import { getRankIndex } from '../data/common';
import { RelationshipEngine } from './RelationshipEngine';
import { CharacterEngine } from './CharacterEngine';
import { RPGProgressionEngine } from './RPGProgressionEngine';

const ALL_PERSONAL_VALUES: NPCPersonalValue[] = [
  'family',
  'wealth',
  'justice',
  'freedom',
  'stability',
  'knowledge',
  'fame',
  'strength',
  'loyalty',
  'altruism',
  'career_success',
  'promise_keeping',
];

export const PERSONAL_VALUE_THAI_LABELS: Record<NPCPersonalValue, string> = {
  family: 'ครอบครัว',
  wealth: 'ความมั่งคั่ง',
  justice: 'ความยุติธรรม',
  freedom: 'อิสรภาพ',
  stability: 'ความมั่นคง',
  knowledge: 'ความรู้และปัญญา',
  fame: 'ชื่อเสียงเกียรติยศ',
  strength: 'ความแข็งแกร่ง',
  loyalty: 'ความภักดี',
  altruism: 'การช่วยเหลือผู้อื่น',
  career_success: 'ความก้าวหน้าในอาชีพ',
  promise_keeping: 'การรักษาคำสัญญา',
};

export const PERSONALITY_DIM_THAI_LABELS: Record<NPCPersonalityDimensionKey, string> = {
  ambition: 'ความทะเยอทะยาน',
  compassion: 'ความเมตตา',
  discipline: 'วินัย',
  courage: 'ความกล้าหาญ',
  sociability: 'การเข้าสังคม',
  loyalty: 'ความภักดี',
  caution: 'ความรอบคอบ',
  patience: 'ความอดทน',
  curiosity: 'ความใฝ่รู้',
  emotionalResilience: 'ความมั่นคงทางอารมณ์',
  openness: 'ความเปิดใจ',
  competitiveness: 'การแข่งขัน',
  adaptability: 'ความยืดหยุ่นในการปรับตัว',
  independence: 'ความเป็นตัวของตัวเอง',
};

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(val)));
}

function deterministicHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function seededNumber(seedKey: string, min: number, max: number): number {
  const h = deterministicHash(seedKey);
  return min + (h % (max - min + 1));
}

export class Phase94RelationshipStoryEngine {
  private static isEnsuringState = false;

  /**
   * Safe, idempotent one-time initialization & migration for Phase 9.4.
   * Preserves all Phase 9.2.1 & 9.3.1 invariants and NEVER fabricates romance, betrayal, or commitments.
   */
  public static ensurePhase94State(state: GameState, _rng?: SeededRNG): void {
    if (this.isEnsuringState) return;
    this.isEnsuringState = true;
    try {
      if (!Array.isArray(state.directionalRelationships)) {
        state.directionalRelationships = [];
      }
      if (!Array.isArray(state.sharedRelationships)) {
        state.sharedRelationships = [];
      }
      if (!Array.isArray(state.commitments)) {
        state.commitments = [];
      }
      if (!Array.isArray(state.resolvedCommitmentIds)) {
        state.resolvedCommitmentIds = [];
      }
      if (!Array.isArray(state.npcPersonalStories)) {
        state.npcPersonalStories = [];
      }
      if (typeof state.nextCommitmentSequence !== 'number') {
        state.nextCommitmentSequence = state.commitments.length + 1;
      }
      if (typeof state.nextPersonalStorySequence !== 'number') {
        state.nextPersonalStorySequence = state.npcPersonalStories.length + 1;
      }

      this.ensureMonthlySocialBudget(state);

      if (state.phase94Migrated && state.directionalRelationships.length > 0) {
        return;
      }

      for (const npc of state.npcs) {
        this.ensureNpcPhase94Profile(state, npc);
      }

      // Ensure baseline shared records & sparse NPC-to-NPC links from existing real relationships
      this.syncBaselineSharedRecords(state);
      this.ensureInitialPersonalStoryThreads(state);
      state.phase94Migrated = true;
    } finally {
      this.isEnsuringState = false;
    }
  }

  public static ensureMonthlySocialBudget(state: GameState): SocialInteractionBudgetState {
    const bonusForFocus = state.currentFocus === 'social' ? 1 : 0;
    const maxActions = 3 + bonusForFocus;
    if (
      !state.socialInteractionBudget ||
      state.socialInteractionBudget.worldMonth !== state.tick
    ) {
      state.socialInteractionBudget = {
        worldMonth: state.tick,
        maxMonthlyActions: maxActions,
        usedMonthlyActions: 0,
        performedKeysThisMonth: [],
        perNpcCountThisMonth: {},
      };
    } else {
      state.socialInteractionBudget.maxMonthlyActions = maxActions;
    }
    return state.socialInteractionBudget;
  }

  public static getSpeciesAdulthoodAge(race?: string): number {
    // Strictly >= 18 for all species; long-lived races retain respectful adulthood floor
    if (!race) return 18;
    const lower = race.toLowerCase();
    if (lower.includes('เอลฟ์') || lower.includes('elf')) return 18;
    if (lower.includes('คนแคระ') || lower.includes('dwarf')) return 18;
    return 18;
  }

  public static buildDeterministicPersonalityProfile(
    npc: NPCEntity,
    worldSeed: number
  ): NPCPersonalityProfile {
    const key = `${worldSeed}:${npc.id}:${npc.role}`;
    const profile: NPCPersonalityProfile = {
      ambition: seededNumber(`${key}:amb`, 30, 75),
      compassion: seededNumber(`${key}:com`, 32, 78),
      discipline: seededNumber(`${key}:dis`, 30, 76),
      courage: seededNumber(`${key}:cou`, 30, 76),
      sociability: seededNumber(`${key}:soc`, 30, 78),
      loyalty: seededNumber(`${key}:loy`, 38, 82),
      caution: seededNumber(`${key}:cau`, 30, 76),
      patience: seededNumber(`${key}:pat`, 32, 76),
      curiosity: seededNumber(`${key}:cur`, 32, 78),
      emotionalResilience: seededNumber(`${key}:res`, 35, 78),
      openness: seededNumber(`${key}:opn`, 30, 76),
      competitiveness: seededNumber(`${key}:cmp`, 28, 76),
    };

    // Modulate deterministically from existing traits & role (no random override)
    const traits = npc.personalityTraits || [];
    if (traits.includes('ทะเยอทะยาน')) {
      profile.ambition = clamp(profile.ambition + 18, 0, 100);
      profile.competitiveness = clamp(profile.competitiveness + 14, 0, 100);
    }
    if (traits.includes('รักครอบครัว')) {
      profile.compassion = clamp(profile.compassion + 16, 0, 100);
      profile.loyalty = clamp(profile.loyalty + 16, 0, 100);
    }
    if (traits.includes('นักวิชาการ')) {
      profile.curiosity = clamp(profile.curiosity + 20, 0, 100);
      profile.discipline = clamp(profile.discipline + 12, 0, 100);
    }
    if (traits.includes('รอบคอบ')) {
      profile.caution = clamp(profile.caution + 18, 0, 100);
      profile.patience = clamp(profile.patience + 12, 0, 100);
    }
    if (traits.includes('แสวงหาความมั่งคั่ง')) {
      profile.ambition = clamp(profile.ambition + 14, 0, 100);
      profile.caution = clamp(profile.caution + 8, 0, 100);
    }
    if (traits.includes('กล้าหาญเสียสละ')) {
      profile.courage = clamp(profile.courage + 20, 0, 100);
      profile.compassion = clamp(profile.compassion + 12, 0, 100);
    }
    if (traits.includes('ภักดีต่อองค์กร')) {
      profile.loyalty = clamp(profile.loyalty + 16, 0, 100);
      profile.discipline = clamp(profile.discipline + 12, 0, 100);
    }
    if (traits.includes('เด็ดขาดไร้ปรานี')) {
      profile.competitiveness = clamp(profile.competitiveness + 16, 0, 100);
      profile.compassion = clamp(profile.compassion - 14, 10, 100);
    }

    if (npc.role === 'parent') {
      profile.compassion = clamp(profile.compassion + 10, 0, 100);
      profile.loyalty = clamp(profile.loyalty + 12, 0, 100);
    } else if (npc.role === 'rival') {
      profile.competitiveness = clamp(profile.competitiveness + 16, 0, 100);
      profile.ambition = clamp(profile.ambition + 12, 0, 100);
    } else if (npc.role === 'mentor') {
      profile.patience = clamp(profile.patience + 12, 0, 100);
      profile.discipline = clamp(profile.discipline + 12, 0, 100);
    }

    return profile;
  }

  public static buildPersonalValues(
    npc: NPCEntity,
    profile: NPCPersonalityProfile,
    worldSeed: number
  ): NPCPersonalValue[] {
    const scored: { value: NPCPersonalValue; score: number }[] = [
      { value: 'family', score: profile.loyalty * 0.6 + profile.compassion * 0.5 + (npc.role === 'parent' || npc.role === 'sibling' ? 25 : 0) },
      { value: 'wealth', score: profile.ambition * 0.5 + profile.caution * 0.4 + ((npc.personalityTraits || []).includes('แสวงหาความมั่งคั่ง') ? 30 : 0) },
      { value: 'justice', score: profile.courage * 0.5 + profile.compassion * 0.5 },
      { value: 'freedom', score: profile.openness * 0.6 + profile.curiosity * 0.4 + (100 - profile.discipline) * 0.2 },
      { value: 'stability', score: profile.caution * 0.6 + profile.patience * 0.5 },
      { value: 'knowledge', score: profile.curiosity * 0.7 + profile.discipline * 0.4 },
      { value: 'fame', score: profile.ambition * 0.6 + profile.sociability * 0.4 },
      { value: 'strength', score: profile.courage * 0.5 + profile.competitiveness * 0.6 },
      { value: 'loyalty', score: profile.loyalty * 0.8 + profile.discipline * 0.2 },
      { value: 'altruism', score: profile.compassion * 0.8 + profile.openness * 0.2 },
      { value: 'career_success', score: profile.ambition * 0.6 + profile.discipline * 0.5 },
      { value: 'promise_keeping', score: profile.loyalty * 0.5 + profile.discipline * 0.5 },
    ];

    // Deterministic tie-breaker using seed + id
    const sorted = scored
      .map((item) => ({
        ...item,
        score: item.score + (seededNumber(`${worldSeed}:${npc.id}:val:${item.value}`, 0, 9)),
      }))
      .sort((a, b) => b.score - a.score);

    const count = 2 + (deterministicHash(`${worldSeed}:${npc.id}:valcount`) % 3); // 2..4 values
    const picked = sorted.slice(0, count).map((s) => s.value);
    return picked.length >= 2 ? picked : [ALL_PERSONAL_VALUES[0], ALL_PERSONAL_VALUES[4]];
  }

  public static ensureNpcPhase94Profile(
    state: GameState,
    npc: NPCEntity,
    knownPlayerEdgeIds?: Set<string>
  ): void {
    if (!npc.personalityProfile) {
      npc.personalityProfile = this.buildDeterministicPersonalityProfile(npc, state.seed);
    }
    if (!Array.isArray(npc.personalityHistory)) {
      npc.personalityHistory = [];
    }
    if (!Array.isArray(npc.personalValues) || npc.personalValues.length < 2) {
      npc.personalValues = this.buildPersonalValues(npc, npc.personalityProfile, state.seed);
    }
    if (!Array.isArray(npc.summarizedMemories)) {
      npc.summarizedMemories = [];
    }
    if (!npc.knowledgeState) {
      npc.knowledgeState = {
        knownEventIds: [],
        knownFactIds: [],
        knownSubjects: {},
        rumors: [],
      };
    }
    if (typeof npc.maturityAgeYears !== 'number') {
      npc.maturityAgeYears = this.getSpeciesAdulthoodAge(npc.race);
    }
    if (typeof npc.lastMetTick !== 'number') {
      npc.lastMetTick = npc.knownToPlayer ? state.tick : 0;
    }
    if (typeof npc.lastContactedTick !== 'number') {
      npc.lastContactedTick = npc.knownToPlayer ? state.tick : 0;
    }
    if (!npc.lastKnownLocation) {
      npc.lastKnownLocation = npc.location || state.world.primaryCityName;
    }
    if (!npc.lastKnownCareerName) {
      npc.lastKnownCareerName = npc.careerName;
    }
    if (!npc.lastKnownRank) {
      npc.lastKnownRank = npc.rank;
    }
    if (!Array.isArray(npc.discipleNpcIds)) {
      npc.discipleNpcIds = [];
    }
    if (!Array.isArray(npc.formerSpouseIds)) {
      npc.formerSpouseIds = [];
    }
    if (!Array.isArray(npc.personalStoryThreadIds)) {
      npc.personalStoryThreadIds = [];
    }

    const hadDims = Boolean(npc.relationshipDimensions);
    // Ensure Multi-Dimensional Relationship (derived neutrally from existing legacy fields)
    this.syncDimensionsFromLegacy(npc);

    // Ensure Directional Edges between Player and Known NPC (O(1) when edge set is provided)
    const hasPlayerEdge = knownPlayerEdgeIds
      ? knownPlayerEdgeIds.has(npc.id)
      : Boolean(state.directionalRelationships?.some((e) => e.fromEntityId === npc.id && e.toEntityId === 'player'));
    if (npc.knownToPlayer && (!hadDims || !hasPlayerEdge)) {
      this.syncDirectionalEdgePairWithPlayer(state, npc);
      if (knownPlayerEdgeIds) knownPlayerEdgeIds.add(npc.id);
    }

    // Ensure Structured Personal Goals
    if (!Array.isArray(npc.personalGoals) || npc.personalGoals.length === 0) {
      npc.personalGoals = this.generateStructuredGoalsForNpc(state, npc);
    }
  }

  /**
   * Maps legacy -100..100 affection/trust + 0..100 familiarity/respect/conflict cleanly to 0..100 RelationshipDimensions.
   */
  public static syncDimensionsFromLegacy(npc: NPCEntity): RelationshipDimensions {
    const legacyAff = typeof npc.affection === 'number' ? npc.affection : 0;
    const legacyTrust = typeof npc.trust === 'number' ? npc.trust : Math.round(legacyAff * 0.8);

    const isFamily =
      npc.role === 'parent' || npc.role === 'sibling' || npc.role === 'child' || npc.role === 'spouse';
    const existing = npc.relationshipDimensions;

    const dims: RelationshipDimensions = {
      familiarity: clamp(
        existing?.familiarity ?? npc.familiarity ?? (isFamily ? 68 : npc.knownToPlayer ? 30 : 5),
        0,
        100
      ),
      affection: clamp(Math.round((legacyAff + 100) / 2), 0, 100),
      trust: clamp(Math.round((legacyTrust + 100) / 2), 0, 100),
      respect: clamp(
        existing?.respect ?? npc.respect ?? (npc.role === 'mentor' || npc.role === 'parent' ? 65 : 50),
        0,
        100
      ),
      attachment: clamp(
        existing?.attachment ??
          npc.attachment ??
          (isFamily ? 62 : npc.role === 'lover' ? 68 : Math.max(10, Math.round((legacyAff + 100) / 3))),
        0,
        100
      ),
      conflict: clamp(
        existing?.conflict ?? npc.conflict ?? (legacyAff < -20 ? Math.min(85, Math.abs(legacyAff)) : 8),
        0,
        100
      ),
    };

    npc.relationshipDimensions = dims;
    npc.familiarity = dims.familiarity;
    npc.respect = dims.respect;
    npc.attachment = dims.attachment;
    npc.conflict = dims.conflict;
    return dims;
  }

  /**
   * Applies bounded deltas to RelationshipDimensions and keeps legacy npc.affection/trust & directional edge synced.
   */
  public static applyDimensionDeltas(
    state: GameState,
    npc: NPCEntity,
    deltas: Partial<RelationshipDimensions>,
    options?: { updateMetTick?: boolean }
  ): RelationshipDimensions {
    const dims = this.syncDimensionsFromLegacy(npc);
    dims.familiarity = clamp(dims.familiarity + (deltas.familiarity || 0), 0, 100);
    dims.affection = clamp(dims.affection + (deltas.affection || 0), 0, 100);
    dims.trust = clamp(dims.trust + (deltas.trust || 0), 0, 100);
    dims.respect = clamp(dims.respect + (deltas.respect || 0), 0, 100);
    dims.attachment = clamp(dims.attachment + (deltas.attachment || 0), 0, 100);
    dims.conflict = clamp(dims.conflict + (deltas.conflict || 0), 0, 100);

    npc.relationshipDimensions = dims;
    npc.familiarity = dims.familiarity;
    npc.respect = dims.respect;
    npc.attachment = dims.attachment;
    npc.conflict = dims.conflict;
    // Sync legacy -100..100 values deterministically from 0..100 dims
    npc.affection = clamp(dims.affection * 2 - 100, -100, 100);
    npc.trust = clamp(dims.trust * 2 - 100, -100, 100);

    if (options?.updateMetTick) {
      npc.lastMetTick = state.tick;
      npc.lastContactedTick = state.tick;
      npc.lastKnownLocation = npc.location;
      npc.lastKnownCareerName = npc.careerName;
      npc.lastKnownRank = npc.rank;
    }

    RelationshipEngine.syncRelationshipTags(npc);
    this.syncDirectionalEdgePairWithPlayer(state, npc);
    return dims;
  }

  public static computeOverallCompositeScore(dims: RelationshipDimensions): number {
    const positive =
      dims.affection * 0.32 +
      dims.trust * 0.28 +
      dims.respect * 0.18 +
      dims.attachment * 0.14 +
      dims.familiarity * 0.08;
    const raw = (positive - 50) * 2 - dims.conflict * 0.55;
    return clamp(raw, -100, 100);
  }

  public static getDynamicRoleLabelsThai(state: GameState, npc: NPCEntity): string[] {
    const labels: string[] = [];
    const add = (label: string) => {
      if (!labels.includes(label)) labels.push(label);
    };

    const isBloodFamily =
      npc.role === 'parent' ||
      npc.role === 'sibling' ||
      npc.role === 'child' ||
      npc.id.startsWith('npc_parent_') ||
      npc.id.startsWith('npc_sibling_') ||
      npc.id.startsWith('npc_child_') ||
      npc.functionalArchetype === 'PARENT' ||
      npc.functionalArchetype === 'GUARDIAN' ||
      npc.functionalArchetype === 'SIBLING';

    if (npc.role === 'parent' || npc.functionalArchetype === 'PARENT') add('พ่อแม่');
    else if (npc.functionalArchetype === 'GUARDIAN') add('ผู้ปกครอง');
    else if (npc.role === 'sibling' || npc.functionalArchetype === 'SIBLING') add('พี่น้อง');
    else if (npc.role === 'child') add('บุตร');
    else if (npc.role === 'spouse') add('คู่ชีวิต');
    else if (npc.role === 'lover') add('คนรัก');

    if (npc.isPlayerMentor || npc.role === 'mentor') add('อาจารย์');
    if (npc.isPlayerDisciple) add('ลูกศิษย์');
    if (npc.isRival || npc.role === 'rival') add('คู่แข่ง');
    if (npc.inParty) add('เพื่อนร่วมทีม');

    // Check same organization membership (Phase 9.3)
    if (state.playerPrimaryOrganizationId && Array.isArray(state.organizationMemberships)) {
      const sameOrg = state.organizationMemberships.some(
        (m) =>
          m.organizationId === state.playerPrimaryOrganizationId &&
          m.actorId === npc.id &&
          m.status === 'ACTIVE'
      );
      if (sameOrg) add('สมาชิกองค์กรเดียวกัน');
    }

    // Check coworker (same non-child career)
    if (
      !isBloodFamily &&
      npc.careerId &&
      npc.careerId === state.character.careerId &&
      npc.careerId !== 'career_child' &&
      npc.careerId !== 'career_unemployed'
    ) {
      add('เพื่อนร่วมงาน');
    }

    // Check friendship / acquaintance without auto-forcing spouse/partner/enemy
    const dims = this.syncDimensionsFromLegacy(npc);
    if (!isBloodFamily && npc.role !== 'spouse' && npc.role !== 'lover') {
      if (dims.affection >= 72 && dims.trust >= 65 && dims.conflict < 35) {
        add('เพื่อนสนิท');
      } else if (npc.role === 'friend' || (dims.affection >= 58 && dims.familiarity >= 35)) {
        add('เพื่อน');
      } else if (labels.length === 0) {
        add('บุคคลที่รู้จัก');
      }
    }

    if (
      !isBloodFamily &&
      dims.conflict >= 72 &&
      RelationshipEngine.hasUnforgivenBetrayal(npc)
    ) {
      add('ความสัมพันธ์ร้าวฉาน');
    }

    if (!npc.alive) {
      add('ผู้ล่วงลับ');
    }

    return labels;
  }

  public static syncDirectionalEdgePairWithPlayer(
    state: GameState,
    npc: NPCEntity
  ): { npcToPlayer: DirectionalRelationshipEdge; playerToNpc: DirectionalRelationshipEdge } {
    if (!Array.isArray(state.directionalRelationships)) {
      state.directionalRelationships = [];
    }
    const dims = this.syncDimensionsFromLegacy(npc);
    const labels = this.getDynamicRoleLabelsThai(state, npc);

    // NPC -> Player edge (driven by NPC's real perspective/dimensions)
    const n2pId = `edge_${npc.id}_to_player`;
    let npcToPlayer = state.directionalRelationships.find((e) => e.edgeId === n2pId);
    if (!npcToPlayer) {
      npcToPlayer = {
        edgeId: n2pId,
        fromEntityId: npc.id,
        toEntityId: 'player',
        dimensions: { ...dims },
        overallScore: this.computeOverallCompositeScore(dims),
        roleLabelsThai: labels,
        lastInteractionWorldMonth: npc.lastContactedTick ?? state.tick,
        lastMetWorldMonth: npc.lastMetTick ?? state.tick,
        updatedAtTick: state.tick,
      };
      state.directionalRelationships.push(npcToPlayer);
    } else {
      npcToPlayer.dimensions = { ...dims };
      npcToPlayer.overallScore = this.computeOverallCompositeScore(dims);
      npcToPlayer.roleLabelsThai = labels;
      npcToPlayer.lastInteractionWorldMonth = npc.lastContactedTick ?? npcToPlayer.lastInteractionWorldMonth;
      npcToPlayer.lastMetWorldMonth = npc.lastMetTick ?? npcToPlayer.lastMetWorldMonth;
      npcToPlayer.updatedAtTick = state.tick;
    }

    // Player -> NPC edge (can legitimately differ slightly in familiarity/trust/respect — directional!)
    const p2nId = `edge_player_to_${npc.id}`;
    let playerToNpc = state.directionalRelationships.find((e) => e.edgeId === p2nId);
    if (!playerToNpc) {
      const pDims: RelationshipDimensions = {
        familiarity: dims.familiarity,
        affection: clamp(dims.affection, 0, 100),
        trust: clamp(dims.trust, 0, 100),
        respect: clamp(dims.respect, 0, 100),
        attachment: clamp(dims.attachment, 0, 100),
        conflict: dims.conflict,
      };
      playerToNpc = {
        edgeId: p2nId,
        fromEntityId: 'player',
        toEntityId: npc.id,
        dimensions: pDims,
        overallScore: this.computeOverallCompositeScore(pDims),
        roleLabelsThai: labels,
        lastInteractionWorldMonth: npc.lastContactedTick ?? state.tick,
        lastMetWorldMonth: npc.lastMetTick ?? state.tick,
        updatedAtTick: state.tick,
      };
      state.directionalRelationships.push(playerToNpc);
    } else {
      playerToNpc.roleLabelsThai = labels;
      playerToNpc.updatedAtTick = state.tick;
    }

    return { npcToPlayer, playerToNpc };
  }

  public static upsertDirectionalEdge(
    state: GameState,
    fromEntityId: string,
    toEntityId: string,
    partialDims: Partial<RelationshipDimensions>,
    roleLabelsThai?: string[]
  ): DirectionalRelationshipEdge {
    if (!Array.isArray(state.directionalRelationships)) {
      state.directionalRelationships = [];
    }
    const edgeId = `edge_${fromEntityId}_to_${toEntityId}`;
    let edge = state.directionalRelationships.find((e) => e.edgeId === edgeId);
    if (!edge) {
      const base: RelationshipDimensions = {
        familiarity: clamp(partialDims.familiarity ?? 35, 0, 100),
        affection: clamp(partialDims.affection ?? 50, 0, 100),
        trust: clamp(partialDims.trust ?? 50, 0, 100),
        respect: clamp(partialDims.respect ?? 50, 0, 100),
        attachment: clamp(partialDims.attachment ?? 25, 0, 100),
        conflict: clamp(partialDims.conflict ?? 10, 0, 100),
      };
      edge = {
        edgeId,
        fromEntityId,
        toEntityId,
        dimensions: base,
        overallScore: this.computeOverallCompositeScore(base),
        roleLabelsThai: roleLabelsThai || ['บุคคลที่รู้จัก'],
        lastInteractionWorldMonth: state.tick,
        lastMetWorldMonth: state.tick,
        updatedAtTick: state.tick,
      };
      state.directionalRelationships.push(edge);
    } else {
      edge.dimensions = {
        familiarity: clamp(partialDims.familiarity ?? edge.dimensions.familiarity, 0, 100),
        affection: clamp(partialDims.affection ?? edge.dimensions.affection, 0, 100),
        trust: clamp(partialDims.trust ?? edge.dimensions.trust, 0, 100),
        respect: clamp(partialDims.respect ?? edge.dimensions.respect, 0, 100),
        attachment: clamp(partialDims.attachment ?? edge.dimensions.attachment, 0, 100),
        conflict: clamp(partialDims.conflict ?? edge.dimensions.conflict, 0, 100),
      };
      edge.overallScore = this.computeOverallCompositeScore(edge.dimensions);
      if (roleLabelsThai) edge.roleLabelsThai = roleLabelsThai;
      edge.lastInteractionWorldMonth = state.tick;
      edge.updatedAtTick = state.tick;
    }
    return edge;
  }

  public static upsertSharedRelationshipRecord(
    state: GameState,
    participantA: string,
    participantB: string,
    relationshipType: SharedRelationshipRecordType,
    status: SharedRelationshipRecord['status'] = 'ACTIVE',
    notesThai?: string,
    organizationId?: string
  ): SharedRelationshipRecord {
    if (!Array.isArray(state.sharedRelationships)) {
      state.sharedRelationships = [];
    }
    const sortedPair: [string, string] =
      participantA < participantB ? [participantA, participantB] : [participantB, participantA];
    const recordId = `shrel_${sortedPair[0]}_${sortedPair[1]}_${relationshipType}`;
    let existing = state.sharedRelationships.find((r) => r.recordId === recordId);
    if (!existing) {
      existing = {
        recordId,
        participantIds: sortedPair,
        relationshipType,
        status,
        startedWorldMonth: state.tick,
        notesThai,
        organizationId,
      };
      state.sharedRelationships.push(existing);
    } else {
      existing.status = status;
      if (status !== 'ACTIVE' && typeof existing.endedWorldMonth !== 'number') {
        existing.endedWorldMonth = state.tick;
      }
      if (notesThai) existing.notesThai = notesThai;
      if (organizationId) existing.organizationId = organizationId;
    }
    return existing;
  }

  private static syncBaselineSharedRecords(state: GameState): void {
    for (const npc of state.npcs) {
      if (npc.role === 'parent' || npc.role === 'sibling' || npc.role === 'child') {
        this.upsertSharedRelationshipRecord(state, 'player', npc.id, 'FAMILY', 'ACTIVE');
      } else if (npc.role === 'spouse') {
        this.upsertSharedRelationshipRecord(
          state,
          'player',
          npc.id,
          'SPOUSE',
          npc.alive ? 'ACTIVE' : 'WIDOWED'
        );
      } else if (npc.role === 'lover') {
        this.upsertSharedRelationshipRecord(state, 'player', npc.id, 'PARTNER', 'ACTIVE');
      } else if (npc.isPlayerMentor || npc.role === 'mentor') {
        this.upsertSharedRelationshipRecord(state, 'player', npc.id, 'MENTOR_DISCIPLE', 'ACTIVE');
      } else if (npc.isRival || npc.role === 'rival') {
        this.upsertSharedRelationshipRecord(state, 'player', npc.id, 'RIVALRY', 'ACTIVE');
      }
    }

    // Sparse NPC-to-NPC graph links (parents married to each other, siblings, faction colleagues)
    const parents = state.npcs.filter((n) => n.role === 'parent');
    if (parents.length >= 2) {
      this.upsertSharedRelationshipRecord(
        state,
        parents[0].id,
        parents[1].id,
        'SPOUSE',
        parents[0].alive && parents[1].alive ? 'ACTIVE' : 'WIDOWED'
      );
      this.upsertDirectionalEdge(
        state,
        parents[0].id,
        parents[1].id,
        { familiarity: 88, affection: 78, trust: 82, respect: 75, attachment: 82, conflict: 12 },
        ['คู่ชีวิต']
      );
      this.upsertDirectionalEdge(
        state,
        parents[1].id,
        parents[0].id,
        { familiarity: 88, affection: 76, trust: 80, respect: 76, attachment: 80, conflict: 12 },
        ['คู่ชีวิต']
      );
    }
  }

  // =========================================================================
  // SECTION 4: EXPERIENCE-BASED BOUNDED PERSONALITY EVOLUTION
  // =========================================================================
  public static evolvePersonality(
    npc: NPCEntity,
    dimension: NPCPersonalityDimensionKey,
    rawDelta: number,
    reason: string,
    tick: number,
    sourceEventId?: string
  ): void {
    if (!npc.personalityProfile) return;
    const boundedDelta = Math.max(-6, Math.min(6, Math.round(rawDelta)));
    if (boundedDelta === 0) return;
    const oldValue = npc.personalityProfile[dimension] ?? 50;
    const newValue = clamp(oldValue + boundedDelta, 0, 100);
    if (newValue === oldValue) return;
    npc.personalityProfile[dimension] = newValue;
    if (!Array.isArray(npc.personalityHistory)) npc.personalityHistory = [];
    npc.personalityHistory.unshift({
      tick,
      dimension,
      delta: newValue - oldValue,
      oldValue,
      newValue,
      reason,
      sourceEventId,
    });
    if (npc.personalityHistory.length > 30) {
      npc.personalityHistory.length = 30;
    }
  }

  // =========================================================================
  // SECTION 6: STRUCTURED PERSONAL GOALS (STATE-DRIVEN PROGRESS ONLY)
  // =========================================================================
  public static generateStructuredGoalsForNpc(
    state: GameState,
    npc: NPCEntity
  ): NPCPersonalGoal[] {
    const ageYears = Math.floor(npc.ageMonths / 12);
    const goals: NPCPersonalGoal[] = [];
    const world = state.character.world;
    const isGateOpen = world === 'isekai' || Boolean(state.world.firstGateOpened);
    const values = npc.personalValues || ['stability', 'family'];

    // Short-term goal
    if (ageYears < 15) {
      goals.push({
        goalId: `goal_${npc.id}_st_edu`,
        ownerNpcId: npc.id,
        horizon: 'SHORT_TERM',
        goalType: 'EDUCATION',
        titleThai: 'พัฒนาความรู้พื้นฐานและเติบโตอย่างมั่นคง',
        motivation: 'เตรียมความพร้อมสำหรับเส้นทางชีวิตในอนาคต',
        requirements: ['ตั้งใจศึกษาและฝึกฝนทักษะพื้นฐาน'],
        targetState: { metric: 'int', targetValue: Math.min(95, Math.max(30, Math.round(npc.stats.int + 12))), labelThai: 'สติปัญญาพัฒนาขึ้น' },
        progressSource: 'NPC.stats.int',
        progressPct: 0,
        priority: 7,
        status: 'ACTIVE',
        createdWorldMonth: state.tick,
        knownToPlayer: npc.knownToPlayer && (npc.familiarity || 0) >= 40,
      });
    } else if (values.includes('wealth') || npc.role === 'parent') {
      const targetWealth = Math.max(400, Math.round(npc.stats.wealth + 350));
      goals.push({
        goalId: `goal_${npc.id}_st_wealth`,
        ownerNpcId: npc.id,
        horizon: 'SHORT_TERM',
        goalType: 'WEALTH_STABILITY',
        titleThai: `สร้างความมั่นคงทางการเงินให้ถึง ${targetWealth} เหรียญ`,
        motivation: 'ดูแลครอบครัวและวางรากฐานชีวิตที่มั่นคง',
        requirements: ['ทำงานประจำหรือประกอบกิจการอย่างต่อเนื่อง'],
        targetState: { metric: 'wealth', targetValue: targetWealth, labelThai: `ทรัพย์สิน ${targetWealth} เหรียญ` },
        progressSource: 'NPC.stats.wealth',
        progressPct: 0,
        priority: 8,
        status: 'ACTIVE',
        createdWorldMonth: state.tick,
        knownToPlayer: npc.knownToPlayer && (npc.familiarity || 0) >= 45,
      });
    } else {
      const targetPower = Math.min(130, Math.max(35, Math.round(npc.stats.power + 15)));
      goals.push({
        goalId: `goal_${npc.id}_st_power`,
        ownerNpcId: npc.id,
        horizon: 'SHORT_TERM',
        goalType: 'POWER_GROWTH',
        titleThai: `ยกระดับศักยภาพและความเชี่ยวชาญเฉพาะทาง`,
        motivation: 'เพิ่มขีดความสามารถในการพึ่งพาตนเองและรับมือความท้าทาย',
        requirements: ['ฝึกฝนและสะสมประสบการณ์จริง'],
        targetState: { metric: 'power', targetValue: targetPower, labelThai: `ศักยภาพ ${targetPower}` },
        progressSource: 'NPC.stats.power',
        progressPct: 0,
        priority: 7,
        status: 'ACTIVE',
        createdWorldMonth: state.tick,
        knownToPlayer: npc.knownToPlayer && (npc.familiarity || 0) >= 45,
      });
    }

    // Long-term goal (strictly world-appropriate: no Hunter rank goal before First Gate!)
    if (isGateOpen && npc.awakened && (values.includes('strength') || npc.role === 'rival')) {
      const nextRankIdx = Math.min(6, Math.max(2, getRankIndex(npc.rank) + 2));
      goals.push({
        goalId: `goal_${npc.id}_lt_rank`,
        ownerNpcId: npc.id,
        horizon: 'LONG_TERM',
        goalType: 'RANK_ADVANCEMENT',
        titleThai: world === 'isekai' ? 'ไต่เต้าสู่ระดับนักผจญภัย/จอมเวทชั้นแนวหน้า' : 'ก้าวขึ้นสู่ฮันเตอร์ระดับสูงที่ได้รับการยอมรับ',
        motivation: 'พิสูจน์ฝีมือและปกป้องผู้คนที่สำคัญ',
        requirements: ['ผ่านการฝึกฝน ภารกิจจริง และการรับรองระดับแรงก์'],
        targetState: { metric: 'rank_index', targetValue: nextRankIdx, labelThai: `ระดับแรงก์ขั้นที่ ${nextRankIdx}` },
        progressSource: 'NPC.rank',
        progressPct: 0,
        priority: 9,
        status: 'ACTIVE',
        createdWorldMonth: state.tick,
        knownToPlayer: npc.knownToPlayer && (npc.familiarity || 0) >= 60,
      });
    } else {
      const targetFame = Math.min(95, Math.max(45, Math.round((npc.stats.fame || 20) + 25)));
      goals.push({
        goalId: `goal_${npc.id}_lt_career`,
        ownerNpcId: npc.id,
        horizon: 'LONG_TERM',
        goalType: 'CAREER_PROMOTION',
        titleThai: 'สร้างชื่อเสียงและความสำเร็จอันมั่นคงในสายอาชีพ',
        motivation: 'สร้างคุณค่าและได้รับการยอมรับจากสังคมรอบตัว',
        requirements: ['สั่งสมผลงานจริงและความไว้วางใจในสายอาชีพ'],
        targetState: { metric: 'fame', targetValue: targetFame, labelThai: `ชื่อเสียง ${targetFame}` },
        progressSource: 'NPC.stats.fame',
        progressPct: 0,
        priority: 8,
        status: 'ACTIVE',
        createdWorldMonth: state.tick,
        knownToPlayer: npc.knownToPlayer && (npc.familiarity || 0) >= 60,
      });
    }

    for (const g of goals) {
      this.recomputeSingleGoalProgress(state, npc, g);
    }
    return goals;
  }

  public static recomputeSingleGoalProgress(
    state: GameState,
    npc: NPCEntity,
    goal: NPCPersonalGoal
  ): boolean {
    if (goal.status !== 'ACTIVE') return false;
    if (!npc.alive) {
      goal.status = 'ABANDONED';
      return false;
    }

    let currentVal = 0;
    const metric = goal.targetState.metric;
    if (metric === 'age') currentVal = Math.floor(npc.ageMonths / 12);
    else if (metric === 'power') currentVal = npc.stats.power;
    else if (metric === 'int') currentVal = npc.stats.int;
    else if (metric === 'wealth') currentVal = npc.stats.wealth;
    else if (metric === 'fame') currentVal = npc.stats.fame || 15;
    else if (metric === 'rank_index') currentVal = getRankIndex(npc.rank);
    else if (metric === 'children_count') currentVal = (npc.childrenIds || []).length;

    const targetVal = Math.max(1, goal.targetState.targetValue);
    goal.progressPct = clamp((currentVal / targetVal) * 100, 0, 100);

    // Reveal goal to player only once familiarity/trust is sufficient
    if (npc.knownToPlayer && (npc.familiarity || 0) >= 55 && npc.trust >= 35) {
      goal.knownToPlayer = true;
    }

    if (currentVal >= targetVal) {
      goal.status = 'COMPLETED';
      goal.progressPct = 100;
      goal.completedWorldMonth = state.tick;
      return true;
    }
    return false;
  }

  // =========================================================================
  // SECTION 10–12: LONG-TERM MEMORY, SUMMARIZATION & KNOWLEDGE SCOPING
  // =========================================================================
  public static recordStructuredMemory(
    state: GameState,
    npc: NPCEntity,
    params: {
      eventId: string;
      sourceResolutionId?: string;
      tag: NPCRelationshipMemoryEntry['tag'];
      summary: string;
      importance: 'LOW' | 'MEDIUM' | 'HIGH' | 'LIFE_DEFINING';
      affectionDelta?: number;
      trustDelta?: number;
      emotionalImpact?: number;
      actorIds?: string[];
      subjectIds?: string[];
      knownFacts?: string[];
      relatedCommitmentIds?: string[];
    }
  ): NPCRelationshipMemoryEntry {
    this.ensureNpcPhase94Profile(state, npc);
    const ageYears = Math.floor(state.character.ageMonths / 12);
    if (!Array.isArray(npc.relationshipMemories)) npc.relationshipMemories = [];

    const entry: NPCRelationshipMemoryEntry = {
      id: `mem94_${state.tick}_${npc.id}_${npc.relationshipMemories.length + 1}`,
      eventId: params.eventId,
      sourceResolutionId: params.sourceResolutionId || `${params.eventId}_${state.tick}`,
      tick: state.tick,
      ageYears,
      tag: params.tag,
      summary: params.summary,
      affectionDelta: params.affectionDelta || 0,
      trustDelta: params.trustDelta || 0,
      actorIds: params.actorIds || ['player', npc.id],
      subjectIds: params.subjectIds || ['player'],
      importance: params.importance,
      emotionalImpact: params.emotionalImpact ?? (params.affectionDelta || 0) * 3,
      knownFacts: params.knownFacts || [],
      relatedCommitmentIds: params.relatedCommitmentIds || [],
      status: 'ACTIVE',
    };

    npc.relationshipMemories.unshift(entry);

    // Grant NPC knowledge of this event & facts
    this.grantKnowledgeToNpc(npc, params.eventId, params.knownFacts || [], 'player');

    // Compact low/medium memories while strictly retaining HIGH & LIFE_DEFINING memories
    this.compactNpcMemories(npc);

    return entry;
  }

  public static compactNpcMemories(npc: NPCEntity): void {
    if (!Array.isArray(npc.relationshipMemories) || npc.relationshipMemories.length <= 24) {
      return;
    }
    if (!Array.isArray(npc.summarizedMemories)) {
      npc.summarizedMemories = [];
    }

    const retained: NPCRelationshipMemoryEntry[] = [];
    const toSummarize: NPCRelationshipMemoryEntry[] = [];

    npc.relationshipMemories.forEach((m, index) => {
      const imp = m.importance || 'MEDIUM';
      if (index < 16 || imp === 'HIGH' || imp === 'LIFE_DEFINING') {
        retained.push(m);
      } else {
        toSummarize.push(m);
      }
    });

    if (toSummarize.length >= 4) {
      const ticks = toSummarize.map((m) => m.tick);
      const preservedFacts = Array.from(
        new Set(toSummarize.flatMap((m) => m.knownFacts || []))
      ).slice(0, 8);
      npc.summarizedMemories.unshift({
        summaryId: `memsum_${npc.id}_${Math.min(...ticks)}_${Math.max(...ticks)}`,
        fromTick: Math.min(...ticks),
        toTick: Math.max(...ticks),
        memoryCount: toSummarize.length,
        summaryThai: `สรุปเหตุการณ์ทั่วไป ${toSummarize.length} ครั้งในช่วงเดือนที่ ${Math.min(...ticks)}–${Math.max(...ticks)} (รักษาข้อเท็จจริงสำคัญครบถ้วน)`,
        preservedFacts,
      });
      if (npc.summarizedMemories.length > 15) {
        npc.summarizedMemories.length = 15;
      }
      npc.relationshipMemories = retained;
    }
  }

  public static grantKnowledgeToNpc(
    npc: NPCEntity,
    eventId: string,
    factIds: string[] = [],
    subjectId?: string
  ): void {
    if (!npc.knowledgeState) {
      npc.knowledgeState = { knownEventIds: [], knownFactIds: [], knownSubjects: {}, rumors: [] };
    }
    if (eventId && !npc.knowledgeState.knownEventIds.includes(eventId)) {
      npc.knowledgeState.knownEventIds.push(eventId);
    }
    for (const f of factIds) {
      if (f && !npc.knowledgeState.knownFactIds.includes(f)) {
        npc.knowledgeState.knownFactIds.push(f);
      }
      if (subjectId) {
        if (!npc.knowledgeState.knownSubjects[subjectId]) {
          npc.knowledgeState.knownSubjects[subjectId] = [];
        }
        if (!npc.knowledgeState.knownSubjects[subjectId].includes(f)) {
          npc.knowledgeState.knownSubjects[subjectId].push(f);
        }
      }
    }
  }

  public static addRumorToNpc(
    npc: NPCEntity,
    rumor: {
      rumorId: string;
      topicThai: string;
      subjectId?: string;
      believedConfidence: number;
      isTrueFact: boolean;
      sourceNpcId?: string;
      heardAtTick: number;
    }
  ): void {
    if (!npc.knowledgeState) {
      npc.knowledgeState = { knownEventIds: [], knownFactIds: [], knownSubjects: {}, rumors: [] };
    }
    if (!npc.knowledgeState.rumors.some((r) => r.rumorId === rumor.rumorId)) {
      npc.knowledgeState.rumors.unshift(rumor);
      if (npc.knowledgeState.rumors.length > 15) {
        npc.knowledgeState.rumors.length = 15;
      }
    }
  }

  public static doesNpcKnowEvent(npc: NPCEntity, eventId: string): boolean {
    if (!npc.knowledgeState) return false;
    return npc.knowledgeState.knownEventIds.includes(eventId);
  }

  public static propagateFactViaSocialLink(
    state: GameState,
    sourceNpcId: string,
    targetNpcId: string,
    eventId: string,
    factId: string
  ): boolean {
    const src = state.npcs.find((n) => n.id === sourceNpcId && n.alive);
    const dst = state.npcs.find((n) => n.id === targetNpcId && n.alive);
    if (!src || !dst) return false;
    if (!this.doesNpcKnowEvent(src, eventId)) return false;

    const sameCity = src.location === dst.location;
    const sameOrg = src.factionId && src.factionId === dst.factionId;
    const sharedFamily =
      (src.role === 'parent' || src.role === 'sibling' || src.role === 'spouse') &&
      (dst.role === 'parent' || dst.role === 'sibling' || dst.role === 'spouse');
    if (!sameCity && !sameOrg && !sharedFamily) return false;

    this.grantKnowledgeToNpc(dst, eventId, [factId], 'player');
    return true;
  }

  // =========================================================================
  // SECTION 13: 10-STEP NPC EMOTIONAL REACTION PIPELINE
  // =========================================================================
  public static evaluateNpcEmotionalReaction(
    state: GameState,
    npc: NPCEntity,
    eventContext: {
      eventId: string;
      actionType:
        | 'help_sincere'
        | 'decline_request_politely'
        | 'betray_or_abandon'
        | 'give_gift'
        | 'keep_promise'
        | 'break_promise'
        | 'compete_fairly'
        | 'support_goal'
        | 'reconcile_effort';
      requiresPriorKnowledge?: boolean;
      severity?: number; // 1..3
    }
  ): NPCReactionEvaluationResult {
    this.ensureNpcPhase94Profile(state, npc);
    const p = npc.personalityProfile!;
    const vals = npc.personalValues || [];
    const dims = this.syncDimensionsFromLegacy(npc);
    const sev = eventContext.severity ?? 1;

    // Step 1-2: Knowledge Scoping Check — NPC cannot react to secret events they do not know!
    if (
      eventContext.requiresPriorKnowledge &&
      !this.doesNpcKnowEvent(npc, eventContext.eventId)
    ) {
      return {
        npcId: npc.id,
        npcName: npc.name,
        reactionTone: 'NEUTRAL',
        narrativeThai: `${npc.name} ยังไม่ทราบเรื่องราวดังกล่าว จึงไม่มีปฏิกิริยาเปลี่ยนแปลงต่อคุณ`,
        dimensionDeltas: {},
        legacyAffectionDelta: 0,
        legacyTrustDelta: 0,
        valueAlignmentScore: 0,
      };
    }

    // Step 3-8: Evaluate dimensions + personality + values + goals
    let dAff = 0;
    let dTrust = 0;
    let dResp = 0;
    let dAttach = 0;
    let dConf = 0;
    let dFam = 2;
    let tone: NPCReactionEvaluationResult['reactionTone'] = 'NEUTRAL';
    let narrative = '';
    let valueAlignment = 0;
    let personalityShift: NPCReactionEvaluationResult['personalityShift'] | undefined;

    switch (eventContext.actionType) {
      case 'help_sincere': {
        const compassionBonus = p.compassion >= 65 || vals.includes('altruism') ? 3 : 0;
        const loyaltyBonus = p.loyalty >= 65 || vals.includes('loyalty') ? 3 : 0;
        const cautionDamp = p.caution >= 75 && dims.trust < 40 ? -2 : 0;
        dAff = 5 + compassionBonus + sev;
        dTrust = 5 + loyaltyBonus + cautionDamp + sev;
        dResp = 3 + sev;
        dAttach = 3;
        dConf = -4;
        valueAlignment = compassionBonus + loyaltyBonus;
        tone = dims.trust >= 55 ? 'GRATEFUL' : 'WARM';
        narrative =
          p.caution >= 75 && dims.trust < 45
            ? `${npc.name} ขอบคุณความช่วยเหลือของคุณด้วยท่าทีสุภาพ แต่ยังคงระมัดระวังอยู่บ้างตามนิสัยรอบคอบ`
            : `${npc.name} ซาบซึ้งใจต่อความจริงใจของคุณและจดจำน้ำใจครั้งนี้ไว้ในใจ`;
        if (sev >= 2) {
          personalityShift = { dimension: 'openness', delta: 2, reason: 'ได้รับความช่วยเหลือจริงใจในยามลำบาก' };
        }
        break;
      }

      case 'decline_request_politely': {
        // Section 13: Declining a request does NOT automatically reduce relationship!
        const understanding = p.patience + p.openness + p.emotionalResilience;
        const demanding = p.ambition + p.competitiveness - p.patience;
        if (understanding >= 175 || vals.includes('freedom') || vals.includes('stability')) {
          dAff = 0;
          dTrust = 1; // Respects honest boundary!
          dResp = 2;
          dConf = 0;
          tone = 'RESPECTFUL';
          valueAlignment = 2;
          narrative = `${npc.name} เข้าใจเหตุผลและเคารพขอบเขตของคุณอย่างตรงไปตรงมา โดยไม่ถือโทษโกรธเคือง`;
        } else if (demanding >= 90 && dims.trust < 55) {
          dAff = -3;
          dTrust = -2;
          dConf = 4;
          tone = 'GUARDED';
          valueAlignment = -2;
          narrative = `${npc.name} รู้สึกผิดหวังเล็กน้อยที่คุณปฏิเสธคำขอ และเว้นระยะห่างลงชั่วคราว`;
        } else {
          dAff = -1;
          dTrust = 0;
          dConf = 1;
          tone = 'NEUTRAL';
          narrative = `${npc.name} พยักหน้ารับทราบคำปฏิเสธของคุณ แม้จะเสียดายโอกาสอยู่บ้าง`;
        }
        break;
      }

      case 'give_gift': {
        // Section 13 & 24: Money/gifts have diminishing returns and cannot force romance or erase betrayal
        const recentCount =
          npc.lastGiftTick !== undefined && state.tick - npc.lastGiftTick <= 3
            ? (npc.giftDiminishingCount || 0) + 1
            : 1;
        const appreciatesWealth = vals.includes('wealth') || vals.includes('fame');
        const prefersSincerity = vals.includes('altruism') || vals.includes('knowledge') || vals.includes('justice');
        if (RelationshipEngine.hasUnforgivenBetrayal(npc)) {
          dAff = 1;
          dTrust = 0;
          dConf = 0;
          tone = 'GUARDED';
          narrative = `${npc.name} รับของขวัญไว้ตามมารยาท แต่รอยร้าวจากเรื่องในอดีตไม่อาจลบเลือนได้ด้วยสิ่งของเพียงอย่างเดียว`;
        } else if (recentCount >= 3) {
          dAff = 1;
          dTrust = 0;
          dResp = prefersSincerity ? -1 : 0;
          tone = 'NEUTRAL';
          narrative = `${npc.name} รับของขวัญด้วยรอยยิ้มบางๆ แต่ดูเหมือนการให้ของขวัญถี่เกินไปจะไม่ได้สร้างความประทับใจมากเท่าเดิม`;
        } else {
          dAff = appreciatesWealth ? 6 : prefersSincerity ? 3 : 4;
          dTrust = appreciatesWealth ? 3 : 2;
          dFam = 3;
          tone = 'WARM';
          valueAlignment = appreciatesWealth ? 4 : 1;
          narrative = appreciatesWealth
            ? `${npc.name} ประทับใจในของขวัญที่มีคุณค่าและมองเห็นความตั้งใจของคุณ`
            : `${npc.name} ขอบคุณสำหรับของขวัญ แม้จะให้ความสำคัญกับเวลาที่พูดคุยกันมากกว่ามูลค่าสิ่งของ`;
        }
        break;
      }

      case 'keep_promise': {
        const promiseBonus = vals.includes('promise_keeping') || vals.includes('loyalty') ? 5 : 2;
        dAff = 5 + Math.floor(promiseBonus / 2);
        dTrust = 8 + promiseBonus;
        dResp = 6 + sev * 2;
        dAttach = 4;
        dConf = -6;
        valueAlignment = promiseBonus;
        tone = 'GRATEFUL';
        narrative = `${npc.name} เชื่อมั่นในคำพูดของคุณมากยิ่งขึ้นเมื่อเห็นคุณรักษาคำสัญญาได้สำเร็จตามที่ตกลงไว้`;
        personalityShift = { dimension: 'loyalty', delta: 2, reason: 'เห็นความซื่อสัตย์และการรักษาคำสัญญา' };
        break;
      }

      case 'break_promise': {
        const promisePenalty = vals.includes('promise_keeping') || vals.includes('loyalty') ? 8 : 4;
        dAff = -(5 + Math.floor(promisePenalty / 2)) * sev;
        dTrust = -(10 + promisePenalty) * sev;
        dResp = -(6 + sev * 2);
        dConf = 10 + promisePenalty;
        valueAlignment = -promisePenalty;
        tone = p.emotionalResilience >= 70 ? 'HURT' : 'ANGRY';
        narrative =
          vals.includes('promise_keeping')
            ? `${npc.name} ผิดหวังอย่างรุนแรงต่อการผิดคำสัญญา เพราะสำหรับเขาแล้วคำพูดคือรากฐานของความไว้วางใจ`
            : `${npc.name} รู้สึกเสียความไว้วางใจและต้องทบทวนความสัมพันธ์ระหว่างคุณทั้งสองใหม่`;
        personalityShift = { dimension: 'caution', delta: 3, reason: 'เผชิญเหตุการณ์ผิดคำสัญญา' };
        break;
      }

      case 'betray_or_abandon': {
        dAff = -18 * sev;
        dTrust = -24 * sev;
        dResp = -14 * sev;
        dAttach = -10;
        dConf = 25 * sev;
        valueAlignment = -10;
        tone = 'ANGRY';
        narrative = `${npc.name} จดจำการทรยศครั้งนี้ไว้อย่างฝังใจ ความเชื่อใจที่มีต่อคุณพังทลายลงอย่างหนัก`;
        personalityShift = { dimension: 'caution', delta: 4, reason: 'ได้รับบทเรียนจากการถูกทรยศ' };
        break;
      }

      case 'compete_fairly': {
        const compBonus = p.competitiveness >= 60 || vals.includes('strength') ? 5 : 1;
        dAff = compBonus >= 5 ? 3 : 1;
        dTrust = 3;
        dResp = 5 + compBonus;
        dConf = p.competitiveness >= 80 && p.patience < 45 ? 3 : -2;
        valueAlignment = compBonus;
        tone = 'RESPECTFUL';
        narrative =
          compBonus >= 5
            ? `${npc.name} ยอมรับฝีมือของคุณอย่างเต็มภาคภูมิ การแข่งขันที่ยุติธรรมยิ่งกระตุ้นให้เขาอยากพัฒนาตนเอง`
            : `${npc.name} ชื่นชมน้ำใจนักกีฬาและความสุภาพในการประลองของคุณ`;
        break;
      }

      case 'support_goal': {
        dAff = 6;
        dTrust = 6;
        dResp = 5;
        dAttach = 4;
        dConf = -4;
        valueAlignment = 5;
        tone = 'GRATEFUL';
        narrative = `${npc.name} รู้สึกมีกำลังใจอย่างมากที่คุณสนับสนุนเป้าหมายชีวิตของเขาอย่างจริงจัง`;
        break;
      }

      case 'reconcile_effort': {
        const canSoften = p.patience + p.compassion + p.openness >= 145 || dims.trust >= 40;
        if (canSoften) {
          dAff = 4;
          dTrust = 5;
          dResp = 3;
          dConf = -14;
          tone = 'CONFLICTED';
          narrative = `${npc.name} เปิดใจรับฟังคำอธิบายและความจริงใจของคุณ แม้อดีตจะยังไม่จางหายทั้งหมดแต่ความตึงเครียดเริ่มคลี่คลายลง`;
        } else {
          dAff = 1;
          dTrust = 2;
          dConf = -5;
          tone = 'GUARDED';
          narrative = `${npc.name} ยังคงระมัดระวังตัวอยู่ แต่ยอมรับว่าการที่คุณกล้าเข้ามาพูดคุยตรงๆ ถือเป็นจุดเริ่มต้นที่ดี`;
        }
        break;
      }
    }

    return {
      npcId: npc.id,
      npcName: npc.name,
      reactionTone: tone,
      narrativeThai: narrative,
      dimensionDeltas: {
        familiarity: dFam,
        affection: dAff,
        trust: dTrust,
        respect: dResp,
        attachment: dAttach,
        conflict: dConf,
      },
      legacyAffectionDelta: dAff * 2,
      legacyTrustDelta: dTrust * 2,
      personalityShift,
      valueAlignmentScore: valueAlignment,
    };
  }

  // =========================================================================
  // SECTION 14: PROMISE & COMMITMENT SYSTEM (IDEMPOTENT)
  // =========================================================================
  public static proposeCommitment(
    state: GameState,
    params: {
      counterpartyNpcId: string;
      agreementType: CommitmentAgreementType;
      titleThai: string;
      agreedTerms: string;
      durationMonths: number;
      fulfillmentConditions: string;
      requiredResources?: CommitmentRecord['requiredResources'];
      relatedEventId?: string;
      autoAccept?: boolean;
    }
  ): { success: boolean; message: string; commitment?: CommitmentRecord } {
    this.ensurePhase94State(state);
    const npc = state.npcs.find((n) => n.id === params.counterpartyNpcId && n.alive);
    if (!npc) {
      return { success: false, message: 'ไม่พบบุคคลที่ยังมีชีวิตอยู่สำหรับทำข้อตกลง' };
    }

    const seq = state.nextCommitmentSequence || 1;
    state.nextCommitmentSequence = seq + 1;
    const commitmentId = `cmt_${state.tick}_${seq}`;
    const record: CommitmentRecord = {
      commitmentId,
      participantIds: ['player', npc.id],
      proposerId: 'player',
      counterpartyNpcId: npc.id,
      counterpartyName: npc.name,
      agreementType: params.agreementType,
      titleThai: params.titleThai,
      agreedTerms: params.agreedTerms,
      requiredResources: params.requiredResources,
      createdWorldMonth: state.tick,
      dueWorldMonth: state.tick + Math.max(1, params.durationMonths),
      fulfillmentConditions: params.fulfillmentConditions,
      relatedEventId: params.relatedEventId,
      status: params.autoAccept ? 'IN_PROGRESS' : 'PROPOSED',
      renegotiatedCount: 0,
    };

    state.commitments!.unshift(record);
    this.grantKnowledgeToNpc(npc, `commitment_${commitmentId}`, [`คำสัญญา: ${params.titleThai}`], 'player');
    return {
      success: true,
      message: `บันทึกคำสัญญา "${params.titleThai}" กับ ${npc.name} เรียบร้อยแล้ว (กำหนดครบภายใน ${params.durationMonths} เดือน)`,
      commitment: record,
    };
  }

  public static fulfillCommitment(
    state: GameState,
    commitmentId: string
  ): { success: boolean; message: string; alreadyResolved?: boolean } {
    this.ensurePhase94State(state);
    if (state.resolvedCommitmentIds?.includes(commitmentId)) {
      return {
        success: false,
        alreadyResolved: true,
        message: 'คำสัญญานี้ได้รับการปิดและบันทึกผลเรียบร้อยแล้ว (ป้องกันการรับผลซ้ำ)',
      };
    }

    const record = (state.commitments || []).find((c) => c.commitmentId === commitmentId);
    if (!record) return { success: false, message: 'ไม่พบคำสัญญาที่ระบุ' };
    if (record.status !== 'PROPOSED' && record.status !== 'ACCEPTED' && record.status !== 'IN_PROGRESS' && record.status !== 'RENEGOTIATED') {
      return { success: false, message: `ไม่สามารถปฏิบัติตามคำสัญญาในสถานะ ${record.status} ได้` };
    }

    const npc = state.npcs.find((n) => n.id === record.counterpartyNpcId);
    if (!npc || !npc.alive) {
      record.status = 'CANCELLED';
      record.resolvedWorldMonth = state.tick;
      return { success: false, message: 'อีกฝ่ายเสียชีวิตไปแล้ว คำสัญญาจึงถูกยกเลิกตามธรรมชาติ' };
    }

    // Validate required resources if any
    if (record.requiredResources?.money && state.character.stats.money < record.requiredResources.money) {
      return {
        success: false,
        message: `เงินไม่เพียงพอตามเงื่อนไขคำสัญญา (ต้องการ ${record.requiredResources.money} เหรียญ)`,
      };
    }
    if (record.requiredResources?.minStat) {
      const { stat, value } = record.requiredResources.minStat;
      if ((state.character.stats[stat] || 0) < value) {
        return {
          success: false,
          message: `ค่าสถานะ ${stat.toUpperCase()} ยังไม่ถึงเกณฑ์ตามคำสัญญา (ต้องการ ${value})`,
        };
      }
    }

    if (record.requiredResources?.money) {
      state.character.stats.money -= record.requiredResources.money;
      npc.stats.wealth += record.requiredResources.money;
    }

    // Mark idempotently resolved BEFORE granting relationship/memory rewards
    record.status = 'FULFILLED';
    record.resolvedWorldMonth = state.tick;
    record.resolutionId = `cmt_res_${commitmentId}_${state.tick}`;
    state.resolvedCommitmentIds!.push(commitmentId);

    const reaction = this.evaluateNpcEmotionalReaction(state, npc, {
      eventId: record.commitmentId,
      actionType: 'keep_promise',
      severity: 2,
    });
    this.applyDimensionDeltas(state, npc, reaction.dimensionDeltas, { updateMetTick: true });
    if (reaction.personalityShift) {
      this.evolvePersonality(
        npc,
        reaction.personalityShift.dimension,
        reaction.personalityShift.delta,
        reaction.personalityShift.reason,
        state.tick,
        record.commitmentId
      );
    }

    this.recordStructuredMemory(state, npc, {
      eventId: record.commitmentId,
      sourceResolutionId: record.resolutionId,
      tag: 'promise_kept',
      summary: `${state.character.name} รักษาคำสัญญา "${record.titleThai}" ได้สำเร็จ`,
      importance: 'HIGH',
      affectionDelta: reaction.legacyAffectionDelta,
      trustDelta: reaction.legacyTrustDelta,
      knownFacts: [`รักษาคำสัญญา: ${record.titleThai}`],
      relatedCommitmentIds: [record.commitmentId],
    });

    // Social Butterfly Effect: fulfilling important promises yields future goodwill
    state.butterflyLedger.unshift({
      id: `bf_cmt_kept_${record.commitmentId}`,
      originTick: state.tick,
      originAgeYears: Math.floor(state.character.ageMonths / 12),
      sourceEventId: record.commitmentId,
      actionSummary: `รักษาคำสัญญา "${record.titleThai}" กับ ${npc.name}`,
      flagKey: `commitment_kept_${record.commitmentId}`,
      triggeredConsequences: [
        {
          tick: state.tick,
          ageYears: Math.floor(state.character.ageMonths / 12),
          outcomeText: `${npc.name} และเครือข่ายคนใกล้ชิดจดจำความน่าเชื่อถือของคุณ`,
        },
      ],
    });

    return {
      success: true,
      message: `ปฏิบัติตามคำสัญญา "${record.titleThai}" สำเร็จ! ${reaction.narrativeThai}`,
    };
  }

  public static renegotiateCommitment(
    state: GameState,
    commitmentId: string,
    extraMonths = 6,
    reasonThai = 'ขอเลื่อนกำหนดเวลาอย่างตรงไปตรงมาเนื่องจากติดภารกิจจำเป็น'
  ): { success: boolean; message: string } {
    this.ensurePhase94State(state);
    const record = (state.commitments || []).find((c) => c.commitmentId === commitmentId);
    if (!record) return { success: false, message: 'ไม่พบคำสัญญาที่ระบุ' };
    if (record.status !== 'PROPOSED' && record.status !== 'ACCEPTED' && record.status !== 'IN_PROGRESS' && record.status !== 'RENEGOTIATED') {
      return { success: false, message: 'ไม่สามารถเจรจาขยายเวลาคำสัญญาที่ปิดไปแล้วได้' };
    }
    if (record.renegotiatedCount >= 2) {
      return { success: false, message: 'คำสัญญานี้ถูกขอเลื่อนครบ 2 ครั้งแล้ว ไม่สามารถเจรจาเพิ่มได้อีก' };
    }

    const npc = state.npcs.find((n) => n.id === record.counterpartyNpcId && n.alive);
    if (!npc) return { success: false, message: 'อีกฝ่ายไม่อยู่ในสถานะที่สามารถเจรจาได้' };

    record.status = 'RENEGOTIATED';
    record.dueWorldMonth += Math.max(1, extraMonths);
    record.renegotiatedCount += 1;
    record.notesThai = reasonThai;

    // Explaining honestly costs much less trust than silently breaking a promise
    this.applyDimensionDeltas(state, npc, { trust: -2, respect: 1, conflict: 1 }, { updateMetTick: true });
    this.recordStructuredMemory(state, npc, {
      eventId: `${record.commitmentId}_reneg_${record.renegotiatedCount}`,
      tag: 'talk',
      summary: `${state.character.name} เข้ามาชี้แจงและขอเจรจาขยายเวลาคำสัญญา "${record.titleThai}" อย่างตรงไปตรงมา`,
      importance: 'MEDIUM',
      affectionDelta: 0,
      trustDelta: -2,
      relatedCommitmentIds: [record.commitmentId],
    });

    return {
      success: true,
      message: `${npc.name} รับฟังเหตุผลและยอมขยายเวลาคำสัญญา "${record.titleThai}" ออกไปอีก ${extraMonths} เดือน`,
    };
  }

  public static breakCommitment(
    state: GameState,
    commitmentId: string,
    reasonThai = 'ไม่สามารถทำตามข้อตกลงได้ตามกำหนด'
  ): { success: boolean; message: string } {
    this.ensurePhase94State(state);
    if (state.resolvedCommitmentIds?.includes(commitmentId)) {
      return { success: false, message: 'คำสัญญานี้ถูกปิดไปแล้ว' };
    }
    const record = (state.commitments || []).find((c) => c.commitmentId === commitmentId);
    if (!record) return { success: false, message: 'ไม่พบคำสัญญาที่ระบุ' };

    record.status = 'BROKEN';
    record.resolvedWorldMonth = state.tick;
    record.notesThai = reasonThai;
    state.resolvedCommitmentIds!.push(commitmentId);

    const npc = state.npcs.find((n) => n.id === record.counterpartyNpcId && n.alive);
    if (npc) {
      const reaction = this.evaluateNpcEmotionalReaction(state, npc, {
        eventId: record.commitmentId,
        actionType: 'break_promise',
        severity: 1,
      });
      this.applyDimensionDeltas(state, npc, reaction.dimensionDeltas);
      if (reaction.personalityShift) {
        this.evolvePersonality(
          npc,
          reaction.personalityShift.dimension,
          reaction.personalityShift.delta,
          reaction.personalityShift.reason,
          state.tick,
          record.commitmentId
        );
      }
      this.recordStructuredMemory(state, npc, {
        eventId: record.commitmentId,
        tag: 'promise_broken',
        summary: `${state.character.name} ผิดคำสัญญา "${record.titleThai}" (${reasonThai})`,
        importance: 'HIGH',
        affectionDelta: reaction.legacyAffectionDelta,
        trustDelta: reaction.legacyTrustDelta,
        knownFacts: [`ผิดคำสัญญา: ${record.titleThai}`],
        relatedCommitmentIds: [record.commitmentId],
      });
      return {
        success: true,
        message: `คำสัญญา "${record.titleThai}" ถูกบันทึกว่าไม่สำเร็จ — ${reaction.narrativeThai}`,
      };
    }

    return { success: true, message: `คำสัญญา "${record.titleThai}" สิ้นสุดลง` };
  }

  // =========================================================================
  // SECTION 17: MENTOR & DISCIPLE SYSTEM (REAL ELIGIBILITY RULES)
  // =========================================================================
  public static requestMentorship(
    state: GameState,
    npcId: string,
    mode: 'become_student' | 'take_disciple'
  ): { success: boolean; message: string } {
    this.ensurePhase94State(state);
    const npc = state.npcs.find((n) => n.id === npcId && n.alive);
    if (!npc) return { success: false, message: 'ไม่พบตัวละครที่ยังมีชีวิตอยู่' };

    const playerAge = Math.floor(state.character.ageMonths / 12);
    const npcAge = Math.floor(npc.ageMonths / 12);
    const playerPower = RPGProgressionEngine.calculatePlayerCombatPower(state.character);
    const dims = this.syncDimensionsFromLegacy(npc);

    if (mode === 'become_student') {
      if (playerAge < 10) {
        return { success: false, message: 'ต้องมีอายุอย่างน้อย 10 ปีจึงจะฝากตัวเป็นศิษย์อย่างเป็นทางการได้' };
      }
      if (npc.isPlayerMentor) {
        return { success: false, message: `${npc.name} เป็นอาจารย์ของคุณอยู่แล้ว` };
      }
      // Mentor must actually possess superior expertise/mastery or seniority
      const hasSuperiorSkill =
        npc.stats.power >= playerPower * 1.1 ||
        npc.stats.int >= state.character.stats.int + 8 ||
        getRankIndex(npc.rank) > getRankIndex(state.character.rank) ||
        npc.role === 'mentor';
      if (!hasSuperiorSkill || npcAge < 18) {
        return {
          success: false,
          message: `${npc.name} ยังไม่มีความเชี่ยวชาญหรือประสบการณ์สูงพอที่จะรับคุณเป็นศิษย์ได้`,
        };
      }
      if (dims.respect < 45 || dims.trust < 42 || dims.conflict >= 45) {
        return {
          success: false,
          message: `${npc.name} ปฏิเสธการรับเป็นศิษย์ (ต้องการความไว้วางใจ ความเคารพ และความขัดแย้งต่ำ)`,
        };
      }

      npc.isPlayerMentor = true;
      if (!npc.discipleNpcIds) npc.discipleNpcIds = [];
      if (!npc.discipleNpcIds.includes('player')) npc.discipleNpcIds.push('player');
      if (!npc.relationshipTags?.includes('Mentor')) {
        npc.relationshipTags = [...(npc.relationshipTags || []), 'Mentor'];
      }
      this.upsertSharedRelationshipRecord(
        state,
        'player',
        npc.id,
        'MENTOR_DISCIPLE',
        'ACTIVE',
        `${state.character.name} ฝากตัวเป็นศิษย์ของ ${npc.name}`
      );
      this.applyDimensionDeltas(state, npc, { respect: 6, trust: 5, familiarity: 8 }, { updateMetTick: true });
      this.recordStructuredMemory(state, npc, {
        eventId: `mentor_accept_${npc.id}_${state.tick}`,
        tag: 'mentor',
        summary: `รับ ${state.character.name} เป็นศิษย์และถ่ายทอดแนวทางการฝึกฝน`,
        importance: 'HIGH',
        affectionDelta: 6,
        trustDelta: 6,
        knownFacts: [`สถานะอาจารย์-ศิษย์กับ ${state.character.name}`],
      });
      return {
        success: true,
        message: `${npc.name} ยอมรับคุณเป็นศิษย์อย่างเป็นทางการ! การฝึกฝนและการขอคำชี้แนะจะมีประสิทธิภาพยิ่งขึ้น`,
      };
    }

    // mode === 'take_disciple'
    if (playerAge < 18) {
      return { success: false, message: 'ต้องมีอายุอย่างน้อย 18 ปีจึงจะรับศิษย์ได้' };
    }
    if (npc.isPlayerDisciple) {
      return { success: false, message: `${npc.name} เป็นศิษย์ของคุณอยู่แล้ว` };
    }
    const playerQualifiesAsMentor =
      playerPower >= npc.stats.power * 1.15 ||
      state.character.stats.int >= npc.stats.int + 10 ||
      getRankIndex(state.character.rank) > getRankIndex(npc.rank) ||
      state.character.skills.some((s) => s.level >= 5);
    if (!playerQualifiesAsMentor) {
      return {
        success: false,
        message: 'คุณยังต้องพัฒนาทักษะหรือระดับความเชี่ยวชาญให้เหนือกว่าอีกฝ่ายก่อนจึงจะรับเป็นศิษย์ได้',
      };
    }
    if (dims.respect < 50 || dims.trust < 45 || dims.conflict >= 40) {
      return {
        success: false,
        message: `${npc.name} ยังไม่มั่นใจพอที่จะฝากตัวเป็นศิษย์ของคุณ (ต้องการความเคารพและความไว้วางใจสูงกว่านี้)`,
      };
    }

    npc.isPlayerDisciple = true;
    npc.mentorNpcId = 'player';
    if (!npc.relationshipTags?.includes('Student')) {
      npc.relationshipTags = [...(npc.relationshipTags || []), 'Student'];
    }
    this.upsertSharedRelationshipRecord(
      state,
      'player',
      npc.id,
      'MENTOR_DISCIPLE',
      'ACTIVE',
      `${state.character.name} รับ ${npc.name} เป็นศิษย์`
    );
    this.applyDimensionDeltas(state, npc, { respect: 8, trust: 6, loyalty: 0 } as Partial<RelationshipDimensions>, {
      updateMetTick: true,
    });
    this.recordStructuredMemory(state, npc, {
      eventId: `disciple_accept_${npc.id}_${state.tick}`,
      tag: 'mentor',
      summary: `ฝากตัวเป็นศิษย์ของ ${state.character.name}`,
      importance: 'HIGH',
      affectionDelta: 6,
      trustDelta: 8,
      knownFacts: [`เป็นศิษย์ของ ${state.character.name}`],
    });
    return {
      success: true,
      message: `${npc.name} คารวะและฝากตัวเป็นศิษย์ของคุณอย่างเป็นทางการ!`,
    };
  }

  // =========================================================================
  // SECTION 18–19: STRICT ADULT ROMANCE (18+) & SEPARATION HANDLING
  // =========================================================================
  public static canEngageInAdultRomance(
    state: GameState,
    npc: NPCEntity
  ): { allowed: boolean; reasonThai?: string; mutualConsent: boolean } {
    this.ensureNpcPhase94Profile(state, npc);
    if (state.enableRomanceAndFamilyContent === false) {
      return {
        allowed: false,
        mutualConsent: false,
        reasonThai: 'เนื้อหาความรักและครอบครัวถูกปิดไว้ในการตั้งค่า',
      };
    }
    if (!npc.alive) {
      return { allowed: false, mutualConsent: false, reasonThai: `${npc.name} เสียชีวิตไปแล้ว` };
    }
    const playerAge = Math.floor(state.character.ageMonths / 12);
    const npcAge = Math.floor(npc.ageMonths / 12);
    const requiredNpcAge = Math.max(18, npc.maturityAgeYears || 18);

    if (playerAge < 18) {
      return {
        allowed: false,
        mutualConsent: false,
        reasonThai: 'ต้องมีอายุอย่างน้อย 18 ปีบริบูรณ์จึงจะพัฒนาความสัมพันธ์เชิงคนรักได้',
      };
    }
    if (npcAge < requiredNpcAge) {
      return {
        allowed: false,
        mutualConsent: false,
        reasonThai: `${npc.name} ยังไม่บรรลุนิติภาวะ (ต้องมีอายุอย่างน้อย ${requiredNpcAge} ปี)`,
      };
    }

    const isBloodOrGuardian =
      npc.role === 'parent' ||
      npc.role === 'sibling' ||
      npc.role === 'child' ||
      npc.functionalArchetype === 'PARENT' ||
      npc.functionalArchetype === 'GUARDIAN' ||
      npc.functionalArchetype === 'SIBLING';
    if (isBloodOrGuardian) {
      return {
        allowed: false,
        mutualConsent: false,
        reasonThai: 'ไม่สามารถพัฒนาความสัมพันธ์เชิงคนรักกับสมาชิกในครอบครัวหรือผู้ปกครองได้',
      };
    }

    if (
      typeof npc.romanceDeclinedCooldownTick === 'number' &&
      state.tick < npc.romanceDeclinedCooldownTick
    ) {
      return {
        allowed: false,
        mutualConsent: false,
        reasonThai: `${npc.name} เพิ่งปฏิเสธความสัมพันธ์เชิงคนรักไปไม่นาน ควรเคารพการตัดสินใจและเว้นระยะก่อน`,
      };
    }

    // Mutual consent evaluation: based ONLY on real relationship dimensions, trust, respect, low conflict, no unforgiven betrayal (NEVER forced by money/power/rank!)
    const dims = this.syncDimensionsFromLegacy(npc);
    if (RelationshipEngine.hasUnforgivenBetrayal(npc)) {
      return {
        allowed: false,
        mutualConsent: false,
        reasonThai: `${npc.name} ยังไม่ลืมการทรยศในอดีต จึงไม่ยินยอมพัฒนาความสัมพันธ์เชิงคนรัก`,
      };
    }
    if (dims.conflict >= 45 || dims.trust < 55 || dims.respect < 45 || dims.affection < 58) {
      npc.romanceDeclinedCooldownTick = state.tick + 6;
      return {
        allowed: false,
        mutualConsent: false,
        reasonThai: `${npc.name} ปฏิเสธด้วยความสุภาพ เพราะความไว้วางใจ ความเคารพ หรือความผูกพันยังไม่ลึกซึ้งพอ (เงินตราหรืออำนาจไม่สามารถบังคับใจได้)`,
      };
    }

    return { allowed: true, mutualConsent: true };
  }

  public static separateFromSpouseOrPartner(
    state: GameState,
    npcId: string
  ): { success: boolean; message: string } {
    this.ensurePhase94State(state);
    const npc = state.npcs.find((n) => n.id === npcId && n.alive);
    if (!npc || (npc.role !== 'spouse' && npc.role !== 'lover')) {
      return { success: false, message: 'ไม่พบคู่ครองหรือคนรักที่ระบุ' };
    }

    const wasSpouse = npc.role === 'spouse';
    npc.role = 'friend';
    if (wasSpouse) {
      if (!npc.formerSpouseIds) npc.formerSpouseIds = [];
      if (!npc.formerSpouseIds.includes('player')) npc.formerSpouseIds.push('player');
      npc.spouseId = undefined;
      npc.spouseName = undefined;
      state.storyFlags['is_married'] = false;
      this.upsertSharedRelationshipRecord(
        state,
        'player',
        npc.id,
        'SPOUSE',
        'SEPARATED',
        'แยกทางกันด้วยความเข้าใจ โดยยังคงบันทึกประวัติครอบครัวและบุตรร่วมกันไว้ครบถ้วน'
      );
      if (state.household) {
        state.household.memberIds = state.household.memberIds.filter((id) => id !== npc.id);
        state.household.majorEvents.unshift(
          `แยกทางกับ ${npc.name} ตอนอายุ ${Math.floor(state.character.ageMonths / 12)} ปี`
        );
      }
    } else {
      this.upsertSharedRelationshipRecord(state, 'player', npc.id, 'PARTNER', 'SEPARATED');
    }

    npc.relationshipTags = (npc.relationshipTags || []).filter(
      (t) => t !== 'Spouse' && t !== 'Partner'
    );
    this.applyDimensionDeltas(state, npc, { affection: -10, attachment: -12, conflict: 8 }, { updateMetTick: true });
    this.recordStructuredMemory(state, npc, {
      eventId: `separate_${npc.id}_${state.tick}`,
      tag: 'story',
      summary: `ตัดสินใจแยกทางจากสถานะ${wasSpouse ? 'คู่สมรส' : 'คนรัก'}กับ ${state.character.name}`,
      importance: 'LIFE_DEFINING',
      affectionDelta: -10,
      trustDelta: -4,
      knownFacts: [`แยกทางกับ ${state.character.name}`],
    });

    return {
      success: true,
      message: `คุณและ ${npc.name} ยุติความสัมพันธ์เชิง${wasSpouse ? 'คู่สมรส' : 'คนรัก'}แล้ว โดยประวัติครอบครัวและบุตรยังคงบันทึกไว้อย่างครบถ้วน`,
    };
  }

  // =========================================================================
  // SECTION 24: MEANINGFUL CONTEXTUAL SOCIAL INTERACTIONS + BUDGET GUARD
  // =========================================================================
  public static performContextualSocialInteraction(
    state: GameState,
    npcId: string,
    action: SocialInteractionActionType
  ): { success: boolean; message: string; budgetRemaining?: number } {
    this.ensurePhase94State(state);
    const npc = state.npcs.find((n) => n.id === npcId);
    if (!npc) return { success: false, message: 'ไม่พบตัวละครนี้' };
    if (!npc.alive) return { success: false, message: `${npc.name} เสียชีวิตไปแล้ว` };

    // Party management toggle does not consume monthly social activity budget
    if (action === 'toggle_party') {
      return RelationshipEngine.interactWithNpc(state, npcId, 'toggle_party');
    }

    if (action === 'separate_spouse') {
      return this.separateFromSpouseOrPartner(state, npcId);
    }

    if (action === 'mentor_request') {
      const playerPower = RPGProgressionEngine.calculatePlayerCombatPower(state.character);
      const mode =
        npc.stats.power >= playerPower || npc.role === 'mentor'
          ? 'become_student'
          : 'take_disciple';
      return this.requestMentorship(state, npcId, mode);
    }

    // Monthly Activity Budget & Duplicate-Interaction Guard (prevents spam / refresh farming!)
    const budget = this.ensureMonthlySocialBudget(state);
    const dedupeKey = `${state.tick}:${npcId}:${action}`;
    if (budget.performedKeysThisMonth.includes(dedupeKey)) {
      return {
        success: false,
        message: `คุณทำกิจกรรมนี้กับ ${npc.name} ไปแล้วในเดือนนี้ กรุณาใช้เวลาทำกิจกรรมอื่นหรือรอเดือนถัดไป`,
        budgetRemaining: Math.max(0, budget.maxMonthlyActions - budget.usedMonthlyActions),
      };
    }
    if (budget.usedMonthlyActions >= budget.maxMonthlyActions) {
      return {
        success: false,
        message: `คุณใช้โควตากิจกรรมสานสัมพันธ์ประจำเดือนครบแล้ว (${budget.usedMonthlyActions}/${budget.maxMonthlyActions} ครั้ง) กรุณาเดินเวลาสู่เดือนถัดไป`,
        budgetRemaining: 0,
      };
    }

    const ageYears = Math.floor(state.character.ageMonths / 12);
    const dims = this.syncDimensionsFromLegacy(npc);
    npc.knownToPlayer = true;

    let resultMsg = '';
    const consumeBudget = () => {
      budget.usedMonthlyActions += 1;
      budget.performedKeysThisMonth.push(dedupeKey);
      budget.perNpcCountThisMonth[npcId] = (budget.perNpcCountThisMonth[npcId] || 0) + 1;
    };

    switch (action) {
      case 'talk': {
        const res = this.evaluateNpcEmotionalReaction(state, npc, {
          eventId: `talk_${npc.id}_${state.tick}`,
          actionType: 'help_sincere',
          severity: 0,
        });
        this.applyDimensionDeltas(
          state,
          npc,
          { familiarity: 5, affection: 3, trust: 2, conflict: dims.conflict > 0 ? -2 : 0 },
          { updateMetTick: true }
        );
        state.character.stats.mood = Math.min(100, state.character.stats.mood + 3);
        this.recordStructuredMemory(state, npc, {
          eventId: `act_talk_${state.tick}`,
          tag: 'talk',
          summary: `พูดคุยแลกเปลี่ยนเรื่องราวชีวิตกับ ${state.character.name}`,
          importance: 'LOW',
          affectionDelta: 4,
          trustDelta: 3,
        });
        consumeBudget();
        resultMsg = `คุณสนทนาแลกเปลี่ยนมุมมองกับ ${npc.name} อย่างเป็นกันเอง (${res.narrativeThai})`;
        break;
      }

      case 'gift': {
        if (state.character.stats.money < 60) {
          return { success: false, message: 'ต้องใช้เงิน 60 เหรียญในการเตรียมของขวัญ' };
        }
        state.character.stats.money -= 60;
        const reaction = this.evaluateNpcEmotionalReaction(state, npc, {
          eventId: `gift_${npc.id}_${state.tick}`,
          actionType: 'give_gift',
        });
        const isConsecutive = npc.lastGiftTick !== undefined && state.tick - npc.lastGiftTick <= 3;
        npc.giftDiminishingCount = isConsecutive ? (npc.giftDiminishingCount || 0) + 1 : 1;
        npc.lastGiftTick = state.tick;
        this.applyDimensionDeltas(state, npc, reaction.dimensionDeltas, { updateMetTick: true });
        this.recordStructuredMemory(state, npc, {
          eventId: `act_gift_${state.tick}`,
          tag: 'gift',
          summary: `ได้รับของขวัญจาก ${state.character.name}`,
          importance: 'LOW',
          affectionDelta: reaction.legacyAffectionDelta,
          trustDelta: reaction.legacyTrustDelta,
        });
        consumeBudget();
        resultMsg = reaction.narrativeThai;
        break;
      }

      case 'spar': {
        if (ageYears < 10) {
          return { success: false, message: 'ต้องมีอายุอย่างน้อย 10 ปีจึงจะฝึกซ้อมร่วมกันได้' };
        }
        const reaction = this.evaluateNpcEmotionalReaction(state, npc, {
          eventId: `spar_${npc.id}_${state.tick}`,
          actionType: 'compete_fairly',
        });
        npc.stats.power = Math.min(135, Math.round((npc.stats.power + 2) * 10) / 10);
        state.character.stats.str += 0.6;
        state.character.stats.agi += 0.6;
        state.character.stats.stress += 3;
        CharacterEngine.clampStats(
          state.character.stats,
          ageYears,
          state.character.awakened,
          CharacterEngine.getEffectivePotentialCap(state.character)
        );
        npc.potentialRevealedToPlayer = true;
        this.applyDimensionDeltas(state, npc, reaction.dimensionDeltas, { updateMetTick: true });
        this.recordStructuredMemory(state, npc, {
          eventId: `act_spar_${state.tick}`,
          tag: 'spar',
          summary: `ฝึกซ้อมประลองฝีมือร่วมกับ ${state.character.name}`,
          importance: 'MEDIUM',
          affectionDelta: reaction.legacyAffectionDelta,
          trustDelta: reaction.legacyTrustDelta,
        });
        consumeBudget();
        resultMsg = `คุณฝึกซ้อมประลองฝีมือกับ ${npc.name} — ${reaction.narrativeThai}`;
        break;
      }

      case 'ask_advice': {
        const mentorBonus = npc.isPlayerMentor || npc.role === 'mentor' || npc.role === 'parent' ? 1.5 : 1;
        state.character.stats.int += Math.round(0.8 * mentorBonus * 10) / 10;
        state.character.stats.sense += Math.round(0.6 * mentorBonus * 10) / 10;
        CharacterEngine.clampStats(
          state.character.stats,
          ageYears,
          state.character.awakened,
          CharacterEngine.getEffectivePotentialCap(state.character)
        );
        this.applyDimensionDeltas(
          state,
          npc,
          { familiarity: 4, respect: 4, trust: 3, affection: 2 },
          { updateMetTick: true }
        );
        this.recordStructuredMemory(state, npc, {
          eventId: `act_ask_advice_${state.tick}`,
          tag: 'mentor',
          summary: `ให้คำปรึกษาและชี้แนะแนวทางชีวิตแก่ ${state.character.name}`,
          importance: 'MEDIUM',
          affectionDelta: 3,
          trustDelta: 4,
        });
        consumeBudget();
        resultMsg = `คุณขอคำปรึกษาจาก ${npc.name} และได้มุมมองสำคัญที่ช่วยพัฒนาสติปัญญาและไหวพริบ`;
        break;
      }

      case 'give_advice': {
        const reaction = this.evaluateNpcEmotionalReaction(state, npc, {
          eventId: `give_advice_${npc.id}_${state.tick}`,
          actionType: 'support_goal',
        });
        npc.stats.int = Math.min(125, Math.round((npc.stats.int + 1.5) * 10) / 10);
        this.applyDimensionDeltas(state, npc, reaction.dimensionDeltas, { updateMetTick: true });
        this.recordStructuredMemory(state, npc, {
          eventId: `act_give_advice_${state.tick}`,
          tag: 'helped',
          summary: `ได้รับคำแนะนำที่เป็นประโยชน์จาก ${state.character.name}`,
          importance: 'MEDIUM',
          affectionDelta: reaction.legacyAffectionDelta,
          trustDelta: reaction.legacyTrustDelta,
        });
        consumeBudget();
        resultMsg = `คุณให้คำแนะนำและสนับสนุนเป้าหมายของ ${npc.name} — ${reaction.narrativeThai}`;
        break;
      }

      case 'study_together': {
        if (ageYears < 6) {
          return { success: false, message: 'ต้องมีอายุอย่างน้อย 6 ปีจึงจะร่วมอ่านหนังสือหรือค้นคว้าได้' };
        }
        state.character.stats.int += 0.9;
        npc.stats.int = Math.min(125, Math.round((npc.stats.int + 1.2) * 10) / 10);
        CharacterEngine.clampStats(
          state.character.stats,
          ageYears,
          state.character.awakened,
          CharacterEngine.getEffectivePotentialCap(state.character)
        );
        this.applyDimensionDeltas(
          state,
          npc,
          { familiarity: 6, respect: 4, trust: 3, affection: 3 },
          { updateMetTick: true }
        );
        this.recordStructuredMemory(state, npc, {
          eventId: `act_study_${state.tick}`,
          tag: 'worked_together',
          summary: `ร่วมศึกษาและแลกเปลี่ยนความรู้กับ ${state.character.name}`,
          importance: 'MEDIUM',
          affectionDelta: 4,
          trustDelta: 4,
        });
        consumeBudget();
        resultMsg = `คุณและ ${npc.name} ใช้เวลาศึกษาหาความรู้ร่วมกันจนทั้งคู่พัฒนาขึ้นอย่างเห็นได้ชัด`;
        break;
      }

      case 'career_help': {
        if (ageYears < 15) {
          return { success: false, message: 'ต้องมีอายุอย่างน้อย 15 ปีจึงจะช่วยเหลือด้านงานหรือธุรกิจได้' };
        }
        npc.stats.wealth += 45;
        state.character.stats.fame = Math.min(100, state.character.stats.fame + 1);
        this.applyDimensionDeltas(
          state,
          npc,
          { familiarity: 4, trust: 6, respect: 6, affection: 4, conflict: -4 },
          { updateMetTick: true }
        );
        this.recordStructuredMemory(state, npc, {
          eventId: `act_career_help_${state.tick}`,
          tag: 'helped',
          summary: `ได้รับความช่วยเหลือด้านอาชีพและงานสำคัญจาก ${state.character.name}`,
          importance: 'HIGH',
          affectionDelta: 6,
          trustDelta: 8,
        });
        consumeBudget();
        resultMsg = `คุณช่วยสนับสนุนงานของ ${npc.name} จนผ่านพ้นไปด้วยดี ความเชื่อใจและความเคารพเพิ่มขึ้นมาก`;
        break;
      }

      case 'visit_injured': {
        const isInjured =
          (typeof npc.injuryRecoveryMonths === 'number' && npc.injuryRecoveryMonths > 0) ||
          (npc.injuryStatus && npc.injuryStatus !== 'NONE');
        if (!isInjured) {
          return { success: false, message: `${npc.name} ไม่ได้อยู่ระหว่างอาการบาดเจ็บหรือพักฟื้นในขณะนี้` };
        }
        if (typeof npc.injuryRecoveryMonths === 'number' && npc.injuryRecoveryMonths > 1) {
          npc.injuryRecoveryMonths -= 1;
        }
        this.applyDimensionDeltas(
          state,
          npc,
          { affection: 8, trust: 7, attachment: 6, conflict: -8 },
          { updateMetTick: true }
        );
        this.recordStructuredMemory(state, npc, {
          eventId: `act_visit_injured_${state.tick}`,
          tag: 'helped',
          summary: `${state.character.name} มาเยี่ยมดูแลอย่างใกล้ชิดระหว่างบาดเจ็บพักฟื้น`,
          importance: 'HIGH',
          affectionDelta: 10,
          trustDelta: 10,
        });
        consumeBudget();
        resultMsg = `คุณเดินทางไปเยี่ยมไข้และดูแล ${npc.name} ทำให้กำลังใจและระยะเวลาพักฟื้นดีขึ้นอย่างมาก`;
        break;
      }

      case 'family_activity': {
        const isFam =
          npc.role === 'parent' || npc.role === 'sibling' || npc.role === 'spouse' || npc.role === 'child';
        if (!isFam) {
          return { success: false, message: 'กิจกรรมครอบครัวใช้ได้เฉพาะกับสมาชิกในครอบครัวหรือคู่ชีวิต' };
        }
        state.character.stats.mood = Math.min(100, state.character.stats.mood + 6);
        state.character.stats.stress = Math.max(0, state.character.stats.stress - 6);
        this.applyDimensionDeltas(
          state,
          npc,
          { familiarity: 5, affection: 6, attachment: 6, trust: 4, conflict: -5 },
          { updateMetTick: true }
        );
        if (state.household) {
          state.household.familyStability = Math.min(100, state.household.familyStability + 4);
        }
        this.recordStructuredMemory(state, npc, {
          eventId: `act_family_${state.tick}`,
          tag: 'story',
          summary: `ใช้เวลาอบอุ่นทำกิจกรรมครอบครัวร่วมกับ ${state.character.name}`,
          importance: 'MEDIUM',
          affectionDelta: 8,
          trustDelta: 5,
        });
        consumeBudget();
        resultMsg = `คุณใช้เวลาทำกิจกรรมครอบครัวอย่างอบอุ่นร่วมกับ ${npc.name} ความผูกพันในบ้านแน่นแฟ้นขึ้น`;
        break;
      }

      case 'resolve_conflict':
      case 'reconcile': {
        if (dims.conflict < 15 && !RelationshipEngine.hasUnforgivenBetrayal(npc)) {
          return { success: false, message: `ความสัมพันธ์กับ ${npc.name} ไม่ได้มีความขัดแย้งรุนแรงในขณะนี้` };
        }
        const reaction = this.evaluateNpcEmotionalReaction(state, npc, {
          eventId: `reconcile_${npc.id}_${state.tick}`,
          actionType: 'reconcile_effort',
        });
        this.applyDimensionDeltas(state, npc, reaction.dimensionDeltas, { updateMetTick: true });
        this.recordStructuredMemory(state, npc, {
          eventId: `act_reconcile_${state.tick}`,
          tag: 'reconciled',
          summary: `${state.character.name} เปิดใจพูดคุยเพื่อปรับความเข้าใจและคลี่คลายความขัดแย้ง`,
          importance: 'HIGH',
          affectionDelta: reaction.legacyAffectionDelta,
          trustDelta: reaction.legacyTrustDelta,
        });
        consumeBudget();
        resultMsg = reaction.narrativeThai;
        break;
      }

      case 'contact_old_friend': {
        const monthsApart = Math.max(0, state.tick - (npc.lastMetTick ?? state.tick));
        const yearsApart = Math.floor(monthsApart / 12);
        this.applyDimensionDeltas(
          state,
          npc,
          { familiarity: 7, affection: 5, attachment: 4, trust: 3 },
          { updateMetTick: true }
        );
        const reunionNote =
          yearsApart >= 2
            ? `กลับมาติดต่อและพบหน้ากับ ${state.character.name} อีกครั้งหลังห่างหายกันไปนาน ${yearsApart} ปี`
            : `ส่งข่าวคราวและนัดพบไถ่ถามสารทุกข์สุกดิบกับ ${state.character.name}`;
        this.recordStructuredMemory(state, npc, {
          eventId: `act_reunion_${npc.id}_${state.tick}`,
          tag: yearsApart >= 2 ? 'reunion' : 'talk',
          summary: reunionNote,
          importance: yearsApart >= 2 ? 'HIGH' : 'MEDIUM',
          affectionDelta: 6,
          trustDelta: 4,
        });
        consumeBudget();
        resultMsg =
          yearsApart >= 2
            ? `คุณติดต่อกลับมาพบกับ ${npc.name} อีกครั้งหลังจากไม่ได้พบกันนาน ${yearsApart} ปี! อัปเดตสถานะล่าสุด (${npc.careerName} · ${npc.location}) เรียบร้อยแล้ว`
            : `คุณส่งข่าวและอัปเดตชีวิตล่าสุดกับ ${npc.name} (${npc.careerName} · ${npc.location}) เรียบร้อยแล้ว`;
        break;
      }

      case 'plan_future': {
        if (npc.role !== 'lover' && npc.role !== 'spouse') {
          return { success: false, message: 'การวางแผนอนาคตร่วมกันใช้ได้กับคนรักหรือคู่ชีวิตเท่านั้น' };
        }
        this.applyDimensionDeltas(
          state,
          npc,
          { attachment: 7, trust: 6, affection: 5, conflict: -4 },
          { updateMetTick: true }
        );
        if (state.household) {
          state.household.familyStability = Math.min(100, state.household.familyStability + 5);
        }
        this.recordStructuredMemory(state, npc, {
          eventId: `act_plan_future_${state.tick}`,
          tag: 'story',
          summary: `พูดคุยและวางแผนอนาคตระยะยาวร่วมกับ ${state.character.name}`,
          importance: 'MEDIUM',
          affectionDelta: 6,
          trustDelta: 8,
        });
        consumeBudget();
        resultMsg = `คุณและ ${npc.name} หารือวางแผนอนาคตและเส้นทางชีวิตร่วมกันอย่างเข้าใจ`;
        break;
      }
    }

    return {
      success: true,
      message: resultMsg,
      budgetRemaining: Math.max(0, budget.maxMonthlyActions - budget.usedMonthlyActions),
    };
  }

  // =========================================================================
  // SECTION 25–30: NPC PERSONAL STORY ENGINE, AUTONOMOUS PROGRESSION & GRIEF
  // =========================================================================
  public static createPersonalStoryThread(
    state: GameState,
    params: {
      ownerNpcId: string;
      titleThai: string;
      themeTag: string;
      originEventId: string;
      totalStages?: number;
      personalGoalId?: string;
      possibleBranches: string[];
      latestKnownUpdateThai: string;
      playerInvolved?: boolean;
      delayMonths?: number;
      skipEnsureState?: boolean;
    }
  ): NPCPersonalStoryThread | null {
    if (!params.skipEnsureState) {
      this.ensurePhase94State(state);
    } else if (!Array.isArray(state.npcPersonalStories)) {
      state.npcPersonalStories = [];
    }
    const npc = state.npcs.find((n) => n.id === params.ownerNpcId && n.alive);
    if (!npc) return null;

    const seq = state.nextPersonalStorySequence || 1;
    state.nextPersonalStorySequence = seq + 1;
    const threadId = `pstory_${npc.id}_${seq}`;

    const thread: NPCPersonalStoryThread = {
      threadId,
      ownerNpcId: npc.id,
      ownerNpcName: npc.name,
      titleThai: params.titleThai,
      themeTag: params.themeTag,
      relatedNpcIds: ['player', npc.id],
      originEventId: params.originEventId,
      currentStage: 1,
      totalStages: Math.max(3, params.totalStages || 5),
      personalGoalId: params.personalGoalId || npc.personalGoals?.[0]?.goalId,
      requiredConditions: [`${npc.name} ยังมีชีวิตอยู่`],
      nextEligibleMonth: state.tick + Math.max(3, params.delayMonths || 12),
      pastDecisionIds: [],
      possibleBranches: params.possibleBranches,
      completionConditions: ['ดำเนินเรื่องราวครบทุกช่วงชีวิตหรือบรรลุเป้าหมาย'],
      cancellationConditions: ['เจ้าของเรื่องราวเสียชีวิต'],
      status: 'ACTIVE',
      playerInvolved: params.playerInvolved ?? false,
      latestKnownUpdateThai: params.latestKnownUpdateThai,
      lastUpdatedWorldMonth: state.tick,
    };

    state.npcPersonalStories!.unshift(thread);
    if (!npc.personalStoryThreadIds) npc.personalStoryThreadIds = [];
    npc.personalStoryThreadIds.push(threadId);
    return thread;
  }

  private static ensureInitialPersonalStoryThreads(state: GameState): void {
    if (!Array.isArray(state.npcPersonalStories)) state.npcPersonalStories = [];
    if (state.npcPersonalStories.length >= 2) return;

    const candidates = state.npcs.filter(
      (n) => n.alive && n.knownToPlayer && (n.role === 'friend' || n.role === 'rival' || n.role === 'sibling')
    );

    for (const npc of candidates.slice(0, 2)) {
      const alreadyHas = state.npcPersonalStories.some((t) => t.ownerNpcId === npc.id);
      if (alreadyHas) continue;
      const isGateEraHunter =
        state.character.world === 'hunter' && Boolean(state.world.firstGateOpened);
      const title =
        npc.role === 'rival'
          ? `เส้นทางพิสูจน์ตนเองของ ${npc.name}`
          : isGateEraHunter
          ? `เส้นทางชีวิตยุคเกตของ ${npc.name}`
          : `ความฝันและทางเดินของ ${npc.name}`;
      this.createPersonalStoryThread(state, {
        ownerNpcId: npc.id,
        titleThai: title,
        themeTag: npc.role === 'rival' ? 'rivalry_growth' : 'personal_journey',
        originEventId: `origin_pstory_${npc.id}`,
        totalStages: 5,
        possibleBranches: ['เดินเคียงข้างร่วมมือกัน', 'ต่างฝ่ายต่างเติบโตตามทางของตน'],
        latestKnownUpdateThai: `${npc.name} กำลังเริ่มต้นวางรากฐานชีวิตในฐานะ ${npc.careerName}`,
        playerInvolved: false,
        delayMonths: 18,
        skipEnsureState: true,
      });
    }
  }

  public static handleNpcDeathConsequences(state: GameState, deadNpc: NPCEntity): string[] {
    this.ensurePhase94State(state);
    const logs: string[] = [];

    // 1. Cancel active commitments cleanly (CANCELLED, not BROKEN)
    for (const cmt of state.commitments || []) {
      if (
        cmt.counterpartyNpcId === deadNpc.id &&
        (cmt.status === 'PROPOSED' ||
          cmt.status === 'ACCEPTED' ||
          cmt.status === 'IN_PROGRESS' ||
          cmt.status === 'RENEGOTIATED')
      ) {
        cmt.status = 'CANCELLED';
        cmt.resolvedWorldMonth = state.tick;
        cmt.notesThai = `ยกเลิกโดยอัตโนมัติเนื่องจากการจากไปของ ${deadNpc.name}`;
        logs.push(`คำสัญญา "${cmt.titleThai}" สิ้นสุดลงพร้อมการจากไปของ ${deadNpc.name}`);
      }
    }

    // 2. Cancel owned Personal Story Threads cleanly
    for (const thread of state.npcPersonalStories || []) {
      if (
        thread.ownerNpcId === deadNpc.id &&
        (thread.status === 'ACTIVE' || thread.status === 'WAITING')
      ) {
        thread.status = 'CANCELLED';
        thread.lastUpdatedWorldMonth = state.tick;
        thread.latestKnownUpdateThai = `เรื่องราวของ ${deadNpc.name} ปิดฉากลงเมื่อเจ้าตัวล่วงลับ (${deadNpc.deathReason || 'สิ้นอายุขัย'})`;
        thread.outcomeSummaryThai = thread.latestKnownUpdateThai;
      }
    }

    // 3. Mark personal goals abandoned
    for (const goal of deadNpc.personalGoals || []) {
      if (goal.status === 'ACTIVE') goal.status = 'ABANDONED';
    }

    // 4. Transition SPOUSE/PARTNER shared relationship record to WIDOWED
    for (const sr of state.sharedRelationships || []) {
      if (sr.participantIds.includes(deadNpc.id) && sr.status === 'ACTIVE') {
        sr.status = sr.relationshipType === 'SPOUSE' ? 'WIDOWED' : 'ENDED';
        sr.endedWorldMonth = state.tick;
      }
    }

    // 5. Grief impact on player & close surviving NPCs (real memory + grief window)
    const dims = this.syncDimensionsFromLegacy(deadNpc);
    const wasClose =
      deadNpc.role === 'parent' ||
      deadNpc.role === 'spouse' ||
      deadNpc.role === 'child' ||
      deadNpc.role === 'sibling' ||
      dims.attachment >= 60 ||
      dims.affection >= 70;
    if (wasClose) {
      state.character.stats.mood = Math.max(0, state.character.stats.mood - 18);
      state.character.stats.stress = Math.min(100, state.character.stats.stress + 15);
      this.recordStructuredMemory(state, deadNpc, {
        eventId: `grief_${deadNpc.id}_${state.tick}`,
        tag: 'grief',
        summary: `การจากไปของ ${deadNpc.name} (${deadNpc.deathReason || 'สิ้นอายุขัย'}) ทิ้งความทรงจำลึกซึ้งไว้ในใจ`,
        importance: 'LIFE_DEFINING',
        affectionDelta: 0,
        trustDelta: 0,
        knownFacts: [`${deadNpc.name} ล่วงลับในเดือนที่ ${state.tick}`],
      });
      logs.push(`การสูญเสีย ${deadNpc.name} สร้างความโศกเศร้าลึกซึ้งและเปลี่ยนมุมมองชีวิตของคุณ`);

      // Also affect surviving family NPCs
      for (const other of state.npcs) {
        if (
          other.alive &&
          other.id !== deadNpc.id &&
          (other.role === 'parent' || other.role === 'sibling' || other.role === 'child')
        ) {
          other.griefUntilTick = state.tick + 6;
          this.evolvePersonality(
            other,
            'emotionalResilience',
            1,
            `ผ่านพ้นความสูญเสียของ ${deadNpc.name}`,
            state.tick,
            `grief_${deadNpc.id}`
          );
        }
      }
    }

    return logs;
  }

  /**
   * Monthly Phase 9.4 Social & Personal Story Simulation.
   * Called once per tick inside LifeSimulationEngine.processOneMonthTick() (NO duplicate tick loop!).
   */
  public static processMonthlyPhase94SocialSimulation(
    state: GameState,
    rng: SeededRNG
  ): { logs: string[]; reunionNpcIds: string[] } {
    this.ensurePhase94State(state);
    const logs: string[] = [];
    const reunionNpcIds: string[] = [];

    // 1. Check overdue commitments (expire or break automatically if past deadline)
    for (const cmt of state.commitments || []) {
      if (
        (cmt.status === 'ACCEPTED' || cmt.status === 'IN_PROGRESS' || cmt.status === 'RENEGOTIATED') &&
        state.tick > cmt.dueWorldMonth
      ) {
        const res = this.breakCommitment(state, cmt.commitmentId, 'เลยกำหนดเวลาที่ตกลงกันไว้');
        if (res.success) logs.push(res.message);
      } else if (cmt.status === 'PROPOSED' && state.tick > cmt.dueWorldMonth) {
        cmt.status = 'EXPIRED';
        cmt.resolvedWorldMonth = state.tick;
      }
    }

    // 2. Process each NPC: handle newly deceased, update real goals, nuanced relationship maintenance, & real reunions
    const isSocialOrFamilyFocus = state.currentFocus === 'social';
    const knownPlayerEdgeIds = new Set<string>();
    for (const edge of state.directionalRelationships || []) {
      if (edge.toEntityId === 'player') knownPlayerEdgeIds.add(edge.fromEntityId);
    }
    const tier3Stride = state.npcs.length > 500 ? Math.min(24, Math.max(12, Math.ceil(state.npcs.length / 400))) : 3;

    for (let idx = 0; idx < state.npcs.length; idx++) {
      const npc = state.npcs[idx];

      // Fast O(1) skip for deceased NPCs whose Phase 9.4 death consequences are already resolved
      if (!npc.alive) {
        if (npc.deathConsequencesResolved) continue;
        this.ensureNpcPhase94Profile(state, npc, knownPlayerEdgeIds);
        const hasGriefOrHandled = (state.commitments || []).some(
          (c) =>
            c.counterpartyNpcId === npc.id &&
            (c.status === 'IN_PROGRESS' || c.status === 'ACCEPTED' || c.status === 'PROPOSED')
        ) || (state.npcPersonalStories || []).some(
          (t) => t.ownerNpcId === npc.id && (t.status === 'ACTIVE' || t.status === 'WAITING')
        );
        if (hasGriefOrHandled || npc.deathTick === state.tick) {
          const deathLogs = this.handleNpcDeathConsequences(state, npc);
          logs.push(...deathLogs);
        }
        npc.deathConsequencesResolved = true;
        continue;
      }

      // Phase 11 Adaptive LOD: Distant unmet Tier 3 background NPCs only evaluate social profiles on their LOD slice
      const isTier3Unmet = npc.tier === 3 && !npc.knownToPlayer && !npc.isRival;
      if (isTier3Unmet && (state.tick + idx) % tier3Stride !== 0) {
        continue;
      }

      this.ensureNpcPhase94Profile(state, npc, knownPlayerEdgeIds);

      // 2a. Update Structured Personal Goals strictly from REAL NPC state
      for (const goal of npc.personalGoals || []) {
        const justCompleted = this.recomputeSingleGoalProgress(state, npc, goal);
        if (justCompleted && npc.knownToPlayer && (npc.familiarity || 0) >= 45) {
          logs.push(`${npc.name} บรรลุเป้าหมายส่วนตัว "${goal.titleThai}" สำเร็จแล้ว!`);
          this.evolvePersonality(npc, 'emotionalResilience', 2, `บรรลุเป้าหมาย ${goal.titleThai}`, state.tick);
        }
      }

      // 2b. Nuanced Relationship Maintenance (Section 23 & 33 Focus Integration)
      if (npc.knownToPlayer) {
        const dims = this.syncDimensionsFromLegacy(npc);
        const monthsSinceContact = Math.max(0, state.tick - (npc.lastContactedTick ?? state.tick));
        const isCloseBond =
          npc.role === 'parent' ||
          npc.role === 'spouse' ||
          npc.role === 'child' ||
          npc.role === 'sibling' ||
          dims.attachment >= 60;

        // Focus 'social' or 'family' maintains relationships automatically
        if (isSocialOrFamilyFocus && (isCloseBond || dims.familiarity >= 40)) {
          if (state.tick % 2 === 0) {
            this.applyDimensionDeltas(
              state,
              npc,
              { familiarity: 1, affection: 1, conflict: dims.conflict > 5 ? -1 : 0 },
              { updateMetTick: npc.location === (state.playerLocation || state.world.primaryCityName) }
            );
          }
        } else if (monthsSinceContact >= 12 && state.tick % 6 === 0) {
          // Close bonds endure very long; casual acquaintances fade faster in familiarity (never randomly turning hostile!)
          const famDecay = isCloseBond ? 0 : 2;
          const affDecay = isCloseBond ? (monthsSinceContact >= 36 ? 1 : 0) : 1;
          if (famDecay > 0 || affDecay > 0) {
            this.applyDimensionDeltas(state, npc, {
              familiarity: -famDecay,
              affection: -affDecay,
            });
          }
        }

        // 2c. Real-ID Reunion Check (Section 28)
        const monthsSinceMet = state.tick - (npc.lastMetTick ?? state.tick);
        const playerLoc = state.playerLocation || state.world.primaryCityName;
        if (
          monthsSinceMet >= 24 &&
          npc.location === playerLoc &&
          dims.familiarity >= 35 &&
          rng.chance(0.08)
        ) {
          const exactYears = Math.floor(monthsSinceMet / 12);
          reunionNpcIds.push(npc.id);
          this.applyDimensionDeltas(
            state,
            npc,
            { familiarity: 6, affection: 4, attachment: 3 },
            { updateMetTick: true }
          );
          const msg = `บังเอิญกลับมาพบ ${npc.name} (${npc.careerName}) ที่ ${playerLoc} หลังห่างหายกันไปนาน ${exactYears} ปีเต็ม!`;
          this.recordStructuredMemory(state, npc, {
            eventId: `reunion_${npc.id}_${state.tick}`,
            tag: 'reunion',
            summary: msg,
            importance: 'HIGH',
            affectionDelta: 6,
            trustDelta: 4,
            knownFacts: [`กลับมาพบกันอีกครั้งหลังผ่านไป ${exactYears} ปี`],
          });
          logs.push(msg);
        }
      }
    }

    // 3. Autonomous Progression of NPC Personal Story Threads (Section 25 & 26)
    for (const thread of state.npcPersonalStories || []) {
      if (thread.status !== 'ACTIVE' && thread.status !== 'WAITING') continue;
      const owner = state.npcs.find((n) => n.id === thread.ownerNpcId);
      if (!owner || !owner.alive) {
        thread.status = 'CANCELLED';
        thread.lastUpdatedWorldMonth = state.tick;
        thread.latestKnownUpdateThai = `เส้นเรื่องของ ${thread.ownerNpcName} ยุติลงหลังเจ้าตัวล่วงลับ`;
        continue;
      }

      if (state.tick >= thread.nextEligibleMonth) {
        thread.currentStage += 1;
        thread.lastUpdatedWorldMonth = state.tick;
        const ownerAge = Math.floor(owner.ageMonths / 12);

        if (thread.currentStage >= thread.totalStages) {
          thread.status = thread.playerInvolved ? 'COMPLETED' : 'AUTONOMOUSLY_RESOLVED';
          thread.selectedBranch =
            thread.selectedBranch ||
            (thread.playerInvolved ? thread.possibleBranches[0] : thread.possibleBranches[1] || 'ดำเนินชีวิตตามเส้นทางของตนเอง');
          thread.outcomeSummaryThai = `${owner.name} (อายุ ${ownerAge} ปี) ปิดฉากเรื่องราว "${thread.titleThai}" ด้วยตนเองในบทบาท ${owner.careerName}`;
          thread.latestKnownUpdateThai = thread.outcomeSummaryThai;
          if (owner.knownToPlayer && (owner.familiarity || 0) >= 30) {
            logs.push(`[เรื่องราวของ ${owner.name}] ${thread.outcomeSummaryThai}`);
          }
        } else {
          thread.nextEligibleMonth = state.tick + rng.nextInt(12, 24);
          thread.latestKnownUpdateThai = `${owner.name} (อายุ ${ownerAge} ปี) ก้าวเข้าสู่ช่วงที่ ${thread.currentStage}/${thread.totalStages} ของ "${thread.titleThai}" ขณะทำงานเป็น ${owner.careerName} ณ ${owner.location}`;
          if (owner.knownToPlayer && (owner.familiarity || 0) >= 40) {
            logs.push(`[ความคืบหน้าของ ${owner.name}] ${thread.latestKnownUpdateThai}`);
          }
        }
      }
    }

    return { logs: logs.slice(0, 4), reunionNpcIds };
  }

  // =========================================================================
  // SECTION 38–41: UI VIEW MODELS (NO SPOILERS, NO HIDDEN INFO LEAK)
  // =========================================================================
  public static getQualitativeTrustLabel(trustDim: number): string {
    if (trustDim >= 82) return 'ไว้วางใจอย่างลึกซึ้ง';
    if (trustDim >= 65) return 'เชื่อใจได้ดี';
    if (trustDim >= 48) return 'เป็นมิตรและเปิดใจระดับหนึ่ง';
    if (trustDim >= 32) return 'ระมัดระวังตัวอยู่บ้าง';
    return 'หวาดระแวง / ไม่ไว้วางใจ';
  }

  public static getQualitativeAffectionLabel(affDim: number): string {
    if (affDim >= 82) return 'ผูกพันแน่นแฟ้นมาก';
    if (affDim >= 65) return 'สนิทสนมอบอุ่น';
    if (affDim >= 48) return 'คุ้นเคยเป็นมิตร';
    if (affDim >= 32) return 'ห่างเหิน';
    return 'เย็นชา / บาดหมาง';
  }

  public static classifyNpcSocialCategories(
    state: GameState,
    npc: NPCEntity
  ): SocialFilterCategory[] {
    const cats: SocialFilterCategory[] = [];
    if (!npc.alive) {
      cats.push('DECEASED');
    }
    if (
      npc.role === 'parent' ||
      npc.role === 'sibling' ||
      npc.role === 'child' ||
      npc.functionalArchetype === 'PARENT' ||
      npc.functionalArchetype === 'GUARDIAN' ||
      npc.functionalArchetype === 'SIBLING'
    ) {
      cats.push('FAMILY');
    }
    if (npc.role === 'spouse' || npc.role === 'lover') {
      cats.push('PARTNER');
      if (npc.role === 'spouse') cats.push('FAMILY');
    }
    if (npc.isPlayerMentor || npc.role === 'mentor') cats.push('MENTOR');
    if (npc.isPlayerDisciple) cats.push('DISCIPLE');
    if (npc.isRival || npc.role === 'rival') cats.push('RIVAL');
    if (
      npc.role === 'friend' ||
      (npc.affection >= 40 && !cats.includes('FAMILY') && !cats.includes('RIVAL'))
    ) {
      cats.push('FRIEND');
    }
    if (
      npc.careerId &&
      npc.careerId === state.character.careerId &&
      npc.careerId !== 'career_child' &&
      npc.careerId !== 'career_unemployed'
    ) {
      cats.push('COWORKER');
    }
    if (
      state.playerPrimaryOrganizationId &&
      (state.organizationMemberships || []).some(
        (m) =>
          m.organizationId === state.playerPrimaryOrganizationId &&
          m.actorId === npc.id &&
          m.status === 'ACTIVE'
      )
    ) {
      cats.push('ORG_MEMBER');
    }
    if (cats.length === 0 || (cats.length === 1 && cats[0] === 'DECEASED')) {
      cats.push('ACQUAINTANCE');
    }
    return cats;
  }

  /**
   * Builds a strictly cycle-free Family Tree view model linked to real NPC IDs (Section 40).
   */
  public static buildFamilyTreeViewModel(state: GameState): {
    grandparents: NPCEntity[];
    parentsAndGuardians: NPCEntity[];
    siblings: NPCEntity[];
    spouse: NPCEntity | null;
    formerSpouses: NPCEntity[];
    children: NPCEntity[];
    grandchildren: NPCEntity[];
    hasCircularReference: boolean;
  } {
    const visited = new Set<string>(['player']);
    let hasCircularReference = false;

    const linkedParentIds = [
      state.playerFamily?.fatherId,
      state.playerFamily?.motherId,
      state.playerFamily?.guardianId,
    ].filter((id): id is string => Boolean(id));
    const parentsAndGuardians = state.npcs.filter(
      (n) =>
        n.role === 'parent' ||
        n.functionalArchetype === 'PARENT' ||
        n.functionalArchetype === 'GUARDIAN' ||
        linkedParentIds.includes(n.id)
    );
    parentsAndGuardians.forEach((p) => visited.add(p.id));

    const grandparentIds = new Set<string>();
    for (const p of parentsAndGuardians) {
      for (const gpId of p.parentIds || []) {
        if (visited.has(gpId)) {
          hasCircularReference = true;
        } else {
          grandparentIds.add(gpId);
        }
      }
    }
    const grandparents = state.npcs.filter((n) => grandparentIds.has(n.id));
    grandparents.forEach((g) => visited.add(g.id));

    const siblings = state.npcs.filter(
      (n) =>
        !visited.has(n.id) &&
        (n.role === 'sibling' ||
          n.functionalArchetype === 'SIBLING' ||
          (state.playerFamily?.siblingIds || []).includes(n.id))
    );
    siblings.forEach((s) => visited.add(s.id));

    const spouse =
      state.npcs.find((n) => n.role === 'spouse' && n.alive) ||
      state.npcs.find((n) => n.role === 'spouse') ||
      null;
    if (spouse) visited.add(spouse.id);

    const formerSpouses = state.npcs.filter(
      (n) => !visited.has(n.id) && (n.formerSpouseIds || []).includes('player')
    );

    const children = state.npcs.filter(
      (n) =>
        !visited.has(n.id) &&
        (n.role === 'child' || (state.childrenIds || []).includes(n.id))
    );
    children.forEach((c) => visited.add(c.id));

    const grandchildIds = new Set<string>();
    for (const c of children) {
      for (const gcId of c.childrenIds || []) {
        if (visited.has(gcId)) {
          hasCircularReference = true;
        } else {
          grandchildIds.add(gcId);
        }
      }
    }
    const grandchildren = state.npcs.filter((n) => grandchildIds.has(n.id));

    return {
      grandparents,
      parentsAndGuardians,
      siblings,
      spouse,
      formerSpouses,
      children,
      grandchildren,
      hasCircularReference,
    };
  }

  /**
   * Section 23 — Organization Relationship Boundary:
   * Personal closeness/friendship NEVER overrides organizational authority limits or qualification rules.
   */
  public static evaluateOrgFavorRequest(
    state: GameState,
    npc: NPCEntity,
    request: {
      withinNpcAuthority: boolean;
      playerMeetsRequirements: boolean;
      requestSummary: string;
    }
  ): { approved: boolean; reasonThai: string } {
    this.ensureNpcPhase94Profile(state, npc);
    if (!npc.alive) {
      return { approved: false, reasonThai: `${npc.name} ล่วงลับไปแล้ว จึงไม่สามารถดำเนินการใดๆ ได้` };
    }
    if (!request.withinNpcAuthority) {
      return {
        approved: false,
        reasonThai: `${npc.name} ไม่มีอำนาจตามระเบียบองค์กรในการอนุมัติ "${request.requestSummary}" แม้จะสนิทสนมกันเป็นส่วนตัว`,
      };
    }
    if (!request.playerMeetsRequirements) {
      return {
        approved: false,
        reasonThai: `${npc.name} ปฏิเสธคำขอ "${request.requestSummary}" อย่างสุภาพ เนื่องจากคุณสมบัติและเกณฑ์องค์กรของคุณยังไม่ครบถ้วน`,
      };
    }
    const dims = this.syncDimensionsFromLegacy(npc);
    if (dims.trust < 40 || dims.conflict >= 65) {
      return {
        approved: false,
        reasonThai: `${npc.name} ยังไม่มั่นใจเพียงพอที่จะรับรองคำขอ "${request.requestSummary}" ในตอนนี้`,
      };
    }
    return {
      approved: true,
      reasonThai: `${npc.name} อนุมัติคำขอ "${request.requestSummary}" ภายใต้ขอบเขตอำนาจและเกณฑ์ที่ถูกต้องขององค์กร`,
    };
  }
}

