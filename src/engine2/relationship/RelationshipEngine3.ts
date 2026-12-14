import { GameState, NPCEntity } from '../../types/game';
import {
  ArchivedMemorySummary3,
  BirthOrAdoptionRecord3,
  CharacterEmotionalState3,
  CommunicationChannel3,
  ConflictIssueType3,
  ConflictRecord3,
  ContextualDialogueFamily3,
  Engine2RuntimeState,
  FamilyBondRecord3,
  FamilyBondType3,
  FriendshipStage3,
  LoyaltyScope3,
  MarriageRecord3,
  MentorshipRecord3,
  MutualRelationshipRecord3,
  ParentingProfile3,
  ParentingStyleId3,
  PersonalBoundaryProfile3,
  PersonalMemoryRecord3,
  PersonalMemoryType3,
  PHASE_11_8_RELATIONSHIP_VERSION,
  ProfessionalPartnershipRecord3,
  ProposalType3,
  ReconciliationRecord3,
  RelationshipAgreement3,
  RelationshipEdge3,
  RelationshipProposalRecord3,
  RelationshipRoleTag3,
  RelationshipRuntimeState3,
  RivalryRecord3,
  RomanticLifecycleStatus3,
  SharedExperienceRecord3,
  SocialCircleRecord3,
  SocialCommitmentRecord3,
  SocialCommitmentType3,
  SocialDecisionTrace3,
  SocialFocusMode3,
  SocialInformationLayer3,
  SocialRumorRecord3,
} from '../types';
import { DomainEventBus } from '../core/DomainEventBus';
import {
  CONTEXTUAL_DIALOGUE_FAMILIES_60,
  RelationshipContentRegistry3,
  SHARED_EXPERIENCE_ARCHETYPES_40,
  SOCIAL_CIRCLE_ARCHETYPES_24,
  SOCIAL_COMMITMENT_TEMPLATES_30,
  SOCIAL_INTERACTION_ARCHETYPES_48,
} from '../packs/RelationshipSocialContentPack';

const ADULT_MIN_AGE_MONTHS = 216; // Strictly 18 years minimum; species threshold can only be >= 216
const MAX_ACTIVE_TRACES = 50;
const MAX_ACTIVE_MEMORIES = 200;

const clamp = (v: number, min: number, max: number): number => {
  if (!Number.isFinite(v)) return min;
  return Math.max(min, Math.min(max, v));
};

const round2 = (v: number): number => Math.round(clamp(v, 0, 100) * 100) / 100;

const deterministicHashUnit = (seed: string): number => {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
};

export const makeDirectedEdgeKey = (subjectId: string, targetId: string): string =>
  `${subjectId}::${targetId}`;

export const makeCanonicalPairKey = (a: string, b: string): [string, string, string] => {
  const sorted: [string, string] = a <= b ? [a, b] : [b, a];
  return [sorted[0], sorted[1], `${sorted[0]}::${sorted[1]}`];
};

export const getPlayerCharacterId = (state: GameState): string =>
  state.character.characterId || state.activeCharacterId || 'player_gen_1';

export const getWorldMonth = (state: GameState): number => state.worldMonth ?? state.tick;

export const getWorldType = (state: GameState): 'isekai' | 'hunter' =>
  state.worldType ?? state.world?.worldType ?? state.character.world ?? 'isekai';

interface ActorLookup {
  id: string;
  name: string;
  ageMonths: number;
  alive: boolean;
  location: string;
  isPlayer: boolean;
  npc?: NPCEntity;
  race?: string;
}

export class RelationshipEngine3 {
  // =========================================================================
  // 1. INITIALIZATION & SAFE IDEMPOTENT SAVE MIGRATION (Section 52)
  // =========================================================================

  public static ensureRelationshipState3(
    state: GameState,
    e2: Engine2RuntimeState
  ): RelationshipRuntimeState3 {
    const wm = getWorldMonth(state);
    if (!e2.relationship3) {
      e2.relationship3 = {
        version: PHASE_11_8_RELATIONSHIP_VERSION,
        initializedWorldMonth: wm,
        lastProcessedWorldMonth: Math.max(-1, wm - 1),
        activeSocialFocus: 'NONE',
        edgesByKey: {},
        mutualByPairKey: {},
        proposalsById: {},
        agreementsById: {},
        boundariesByCharacterId: {},
        emotionsByCharacterId: {},
        memoriesById: {},
        archivedMemoriesById: {},
        sharedExperiencesById: {},
        commitmentsById: {},
        conflictsById: {},
        reconciliationsById: {},
        marriagesById: {},
        familyBondsById: {},
        birthAdoptionRecordsById: {},
        parentingByChildId: {},
        mentorshipsById: {},
        partnershipsById: {},
        rivalriesById: {},
        socialCirclesById: {},
        rumorsById: {},
        familyReputationByFamilyId: {},
        recentDecisionTraces: [],
        totalAutonomousNpcInteractions: 0,
        totalAutonomousNpcMarriages: 0,
        totalAutonomousNpcBirths: 0,
        nextSequence: 1,
      };
    }

    const rel = e2.relationship3;
    // Run idempotent migration from legacy state / Phase 11.7 saves once
    if (rel.migrationCompletedAtWorldMonth === undefined) {
      this.migrateLegacyRelationshipsIdempotent(state, e2, rel);
    }
    return rel;
  }

  /**
   * Explicit, idempotent migration (Section 52):
   * - Never infers high romanticInterest from legacy single affection score.
   * - Never fabricates MarriageRecord3 from friendship/affection alone.
   * - Never fabricates retrospective SharedExperience or Memories.
   * - Preserves real Family Graph links (parentIds, childrenIds, spouseId, siblingIds) strictly by Character ID.
   */
  public static migrateLegacyRelationshipsIdempotent(
    state: GameState,
    e2: Engine2RuntimeState,
    rel: RelationshipRuntimeState3
  ): { migratedEdges: number; migratedFamilyBonds: number; migratedMarriages: number } {
    const wm = getWorldMonth(state);
    const playerId = getPlayerCharacterId(state);
    let migratedEdges = 0;
    let migratedFamilyBonds = 0;
    let migratedMarriages = 0;

    this.ensureBoundaryProfile(rel, playerId, state.character.race);
    this.ensureEmotionalState(rel, playerId, wm);

    for (const npc of state.npcs) {
      if (!npc.id || npc.id === playerId) continue;
      this.ensureBoundaryProfile(rel, npc.id, npc.race);
      this.ensureEmotionalState(rel, npc.id, wm);

      // Migrate real family bonds strictly from IDs & explicit roles (NEVER by matching surname!)
      if (npc.role === 'parent') {
        if (this.addFamilyBondIfMissing(rel, npc.id, playerId, 'BIOLOGICAL_PARENT', 'INITIAL_FAMILY', `init_fam_parent_${npc.id}`, 0, true)) {
          migratedFamilyBonds++;
        }
        if (this.addFamilyBondIfMissing(rel, playerId, npc.id, 'BIOLOGICAL_CHILD', 'INITIAL_FAMILY', `init_fam_child_${npc.id}`, 0, false)) {
          migratedFamilyBonds++;
        }
      } else if (npc.role === 'sibling') {
        if (this.addFamilyBondIfMissing(rel, playerId, npc.id, 'SIBLING', 'INITIAL_FAMILY', `init_fam_sib_${npc.id}`, 0, false)) {
          migratedFamilyBonds++;
        }
        if (this.addFamilyBondIfMissing(rel, npc.id, playerId, 'SIBLING', 'INITIAL_FAMILY', `init_fam_sib_${npc.id}`, 0, false)) {
          migratedFamilyBonds++;
        }
      } else if (npc.role === 'child') {
        const birthId = `birth_mig_${npc.id}`;
        if (!rel.birthAdoptionRecordsById[birthId]) {
          rel.birthAdoptionRecordsById[birthId] = {
            recordId: birthId,
            recordType: 'BIRTH',
            childCharacterId: npc.id,
            parentIds: [playerId],
            jurisdictionId: state.world?.primaryCityName || 'capital',
            worldMonth: Math.max(0, wm - npc.ageMonths),
            consentVerified: true,
            verifiedByRuleTh: 'โอนย้ายบันทึกบุตรเดิมจากเซฟอย่างถูกต้อง',
          };
        }
        if (this.addFamilyBondIfMissing(rel, playerId, npc.id, 'BIOLOGICAL_PARENT', 'BIRTH_RECORD', birthId, Math.max(0, wm - npc.ageMonths), npc.ageMonths < ADULT_MIN_AGE_MONTHS)) {
          migratedFamilyBonds++;
        }
      } else if (npc.role === 'spouse' && npc.ageMonths >= ADULT_MIN_AGE_MONTHS && state.character.ageMonths >= ADULT_MIN_AGE_MONTHS) {
        const [pA, pB, pairKey] = makeCanonicalPairKey(playerId, npc.id);
        if (!rel.mutualByPairKey[pairKey]) {
          const agrId = `agr_mig_${pairKey}`;
          const marId = `mar_mig_${pairKey}`;
          rel.agreementsById[agrId] = {
            agreementId: agrId,
            participantIds: [pA, pB],
            exclusivity: 'MONOGAMOUS',
            cohabitationAgreed: true,
            sharedFinancesPolicy: 'SEPARATE',
            futureGoalsSummaryTh: 'บันทึกข้อตกลงสมรสที่โอนย้ายจากเซฟเดิม',
            personalBoundariesSummaryTh: 'เคารพสิทธิและอาชีพของทั้งสองฝ่าย',
            agreedWorldMonth: wm,
            active: npc.alive,
          };
          rel.marriagesById[marId] = {
            marriageId: marId,
            participantIds: [pA, pB],
            jurisdictionId: state.world?.primaryCityName || 'capital',
            agreementRecordIds: [agrId],
            marriageWorldMonth: wm,
            householdArrangement: 'SHARED_NEW',
            propertyArrangement: 'SEPARATE_PROPERTY',
            surnamePolicy: 'KEEP_OWN',
            legalRights: ['สิทธิร่วมตัดสินใจครัวเรือนตามกฎหมาย'],
            legalObligations: ['ดูแลความรับผิดชอบร่วมตามข้อตกลง'],
            status: npc.alive ? 'ACTIVE' : 'WIDOWED',
            historicalRecordIds: [`mig_spouse_${npc.id}`],
          };
          rel.mutualByPairKey[pairKey] = {
            mutualId: `mut_${pairKey}`,
            participantIds: [pA, pB],
            romanticStatus: npc.alive ? 'MARRIED' : 'WIDOWED',
            agreementId: agrId,
            marriageId: marId,
            establishedWorldMonth: wm,
            updatedWorldMonth: wm,
            historicalStatusTrail: [
              { status: npc.alive ? 'MARRIED' : 'WIDOWED', worldMonth: wm, reasonTh: 'โอนย้ายสถานะคู่สมรสเดิมจากเซฟ' },
            ],
          };
          this.addFamilyBondIfMissing(rel, pA, pB, 'MARRIAGE_SPOUSE', 'MARRIAGE_RECORD', marId, wm, npc.alive);
          this.addFamilyBondIfMissing(rel, pB, pA, 'MARRIAGE_SPOUSE', 'MARRIAGE_RECORD', marId, wm, npc.alive);
          migratedMarriages++;
        }
      }

      // Migrate NPC-to-NPC explicit family links from IDs
      if (npc.parentIds && npc.parentIds.length > 0) {
        const birthId = `birth_npc_${npc.id}`;
        if (!rel.birthAdoptionRecordsById[birthId]) {
          rel.birthAdoptionRecordsById[birthId] = {
            recordId: birthId,
            recordType: 'BIRTH',
            childCharacterId: npc.id,
            parentIds: [...npc.parentIds],
            jurisdictionId: npc.location || 'capital',
            worldMonth: Math.max(0, wm - npc.ageMonths),
            consentVerified: true,
            verifiedByRuleTh: 'บันทึกความสัมพันธ์บิดามารดา-บุตรเดิมของ NPC',
          };
        }
        for (const pid of npc.parentIds) {
          if (pid && pid !== npc.id) {
            if (this.addFamilyBondIfMissing(rel, pid, npc.id, 'BIOLOGICAL_PARENT', 'BIRTH_RECORD', birthId, Math.max(0, wm - npc.ageMonths), npc.ageMonths < ADULT_MIN_AGE_MONTHS)) {
              migratedFamilyBonds++;
            }
          }
        }
      }

      // Migrate directional edges ONLY for NPCs genuinely known to player (explicit neutral defaults, NO romantic inference!)
      if (npc.knownToPlayer !== false) {
        const keyP2N = makeDirectedEdgeKey(playerId, npc.id);
        const keyN2P = makeDirectedEdgeKey(npc.id, playerId);
        const mappedAffection = round2(clamp(((npc.affection ?? 0) + 100) / 2, 0, 100));
        const mappedTrust = round2(clamp(((npc.trust ?? 0) + 100) / 2, 0, 100));
        const mappedFam = round2(clamp(npc.familiarity ?? (npc.role === 'parent' || npc.role === 'sibling' ? 65 : 22), 0, 100));
        const mappedRespect = round2(clamp(npc.respect ?? 45, 0, 100));
        const mappedConflict = round2(clamp(npc.conflict ?? 0, 0, 100));
        const roles = this.mapLegacyRoleToTags(npc);

        if (!rel.edgesByKey[keyP2N]) {
          rel.edgesByKey[keyP2N] = {
            edgeId: `edge_${rel.nextSequence++}`,
            subjectCharacterId: playerId,
            targetCharacterId: npc.id,
            familiarity: mappedFam,
            affection: mappedAffection,
            trust: mappedTrust,
            respect: mappedRespect,
            attachment: npc.role === 'parent' || npc.role === 'sibling' || npc.role === 'child' || npc.role === 'spouse' ? Math.max(45, mappedFam) : round2(mappedFam * 0.45),
            romanticInterest: npc.role === 'spouse' ? 65 : 0, // NEVER infer romanticInterest from legacy affection!
            professionalConfidence: npc.role === 'mentor' || String(npc.role) === 'coworker' || npc.role === 'guildmate' ? mappedRespect : 30,
            unresolvedConflict: mappedConflict,
            friendshipStage: this.deriveFriendshipStage(mappedFam, mappedAffection, mappedTrust, roles),
            roles,
            loyaltyByScope: roles.includes('FAMILY') ? { FAMILY: round2(Math.max(40, mappedTrust)) } : {},
            knownInformationRefs: [],
            relevantMemoryRefs: [],
            interactionHistoryRefs: [],
            activeCommitmentIds: [],
            firstMetWorldMonth: Math.max(0, wm - Math.min(wm, 12)),
            lastInteractionMonth: wm,
            lastContactChannel: 'IN_PERSON',
            contactExpectationMonths: roles.includes('FAMILY') ? 6 : 8,
            recentActionCountsByType: {},
            migratedFromLegacy: true,
            relationshipVersion: PHASE_11_8_RELATIONSHIP_VERSION,
          };
          migratedEdges++;
        }

        if (!rel.edgesByKey[keyN2P]) {
          // Asymmetric initialization: NPC perspective starts with independent cautious offset (not mirror copy)
          const npcOffset = Math.round((deterministicHashUnit(`mig_${npc.id}`) - 0.5) * 10);
          const npcTrust = round2(clamp(mappedTrust + npcOffset, 5, 95));
          const npcAff = round2(clamp(mappedAffection + Math.round(npcOffset * 0.6), 5, 95));
          rel.edgesByKey[keyN2P] = {
            edgeId: `edge_${rel.nextSequence++}`,
            subjectCharacterId: npc.id,
            targetCharacterId: playerId,
            familiarity: mappedFam,
            affection: npcAff,
            trust: npcTrust,
            respect: mappedRespect,
            attachment: npc.role === 'parent' || npc.role === 'child' || npc.role === 'spouse' ? Math.max(50, mappedFam) : round2(mappedFam * 0.4),
            romanticInterest: npc.role === 'spouse' ? 65 : 0,
            professionalConfidence: npc.role === 'mentor' || String(npc.role) === 'coworker' || npc.role === 'guildmate' ? mappedRespect : 30,
            unresolvedConflict: mappedConflict,
            friendshipStage: this.deriveFriendshipStage(mappedFam, npcAff, npcTrust, roles),
            roles: this.invertRoles(roles),
            loyaltyByScope: roles.includes('FAMILY') ? { FAMILY: round2(Math.max(45, npcTrust)) } : {},
            knownInformationRefs: [],
            relevantMemoryRefs: [],
            interactionHistoryRefs: [],
            activeCommitmentIds: [],
            firstMetWorldMonth: Math.max(0, wm - Math.min(wm, 12)),
            lastInteractionMonth: wm,
            lastContactChannel: 'IN_PERSON',
            contactExpectationMonths: roles.includes('FAMILY') ? 6 : 9,
            recentActionCountsByType: {},
            migratedFromLegacy: true,
            relationshipVersion: PHASE_11_8_RELATIONSHIP_VERSION,
          };
          migratedEdges++;
        }
      }
    }

    rel.migratedFromSchemaVersion = e2.schemaVersion || '11.7.0';
    rel.migrationCompletedAtWorldMonth = wm;
    return { migratedEdges, migratedFamilyBonds, migratedMarriages };
  }

  // =========================================================================
  // 2. ACTOR LOOKUP, ELIGIBILITY, CHANNEL & COMPATIBILITY HELPERS
  // =========================================================================

  public static lookupActor(state: GameState, actorId: string): ActorLookup | null {
    const playerId = getPlayerCharacterId(state);
    if (actorId === playerId) {
      return {
        id: playerId,
        name: state.character.name,
        ageMonths: state.character.ageMonths,
        alive: state.character.alive !== false && (state.character.stats?.hp ?? 100) > 0,
        location: state.character.locationId || state.world?.primaryCityName || 'เมืองหลวง',
        isPlayer: true,
        race: state.character.race,
      };
    }
    const npc = state.npcs.find((n) => n.id === actorId);
    if (!npc) return null;
    return {
      id: npc.id,
      name: npc.name,
      ageMonths: npc.ageMonths,
      alive: npc.alive !== false && !npc.isDead,
      location: npc.location || state.world?.primaryCityName || 'เมืองหลวง',
      isPlayer: false,
      npc,
      race: npc.race,
    };
  }

  public static ensureBoundaryProfile(
    rel: RelationshipRuntimeState3,
    characterId: string,
    race?: string
  ): PersonalBoundaryProfile3 {
    let profile = rel.boundariesByCharacterId[characterId];
    if (!profile) {
      const h1 = deterministicHashUnit(`rom_${characterId}`);
      const h2 = deterministicHashUnit(`mar_${characterId}`);
      const h3 = deterministicHashUnit(`par_${characterId}`);
      const h4 = deterministicHashUnit(`com_${characterId}`);
      const speciesMin = this.getSpeciesAdulthoodAgeMonths(race);
      profile = {
        characterId,
        interestInRomance: h1 < 0.16 ? 'NOT_INTERESTED' : h1 < 0.34 ? 'NOT_CURRENTLY_READY' : h1 < 0.7 ? 'SELECTIVE' : 'OPEN',
        interestInMarriage: h2 < 0.22 ? 'NOT_INTERESTED' : h2 < 0.65 ? 'SELECTIVE' : 'OPEN',
        interestInParenthood: h3 < 0.28 ? 'NOT_INTERESTED' : h3 < 0.6 ? 'UNDECIDED' : 'OPEN',
        preferredCommunication: h4 < 0.5 ? 'IN_PERSON' : h4 < 0.8 ? 'LETTER' : 'MESSAGE',
        preferredLifestyleTh: h4 < 0.33 ? 'เรียบง่ายและเป็นส่วนตัว' : h4 < 0.66 ? 'สมดุลระหว่างงานและสังคม' : 'กระตือรือร้นและชอบการเรียนรู้ร่วมกับผู้อื่น',
        commitmentExpectation: h2 < 0.3 ? 'CASUAL' : h2 < 0.72 ? 'STEADY' : 'HIGH_COMMITMENT',
        permanentBoundariesByTargetId: {},
        declinedProposalCooldownUntilByTargetId: {},
        speciesAdulthoodAgeMonths: Math.max(ADULT_MIN_AGE_MONTHS, speciesMin),
      };
      rel.boundariesByCharacterId[characterId] = profile;
    }
    // Always enforce minimum 216 months (18 years) regardless of lore
    if (profile.speciesAdulthoodAgeMonths < ADULT_MIN_AGE_MONTHS) {
      profile.speciesAdulthoodAgeMonths = ADULT_MIN_AGE_MONTHS;
    }
    return profile;
  }

  public static getSpeciesAdulthoodAgeMonths(race?: string): number {
    if (!race) return ADULT_MIN_AGE_MONTHS;
    const lower = race.toLowerCase();
    if (lower.includes('elf') || lower.includes('เอลฟ์')) return 360; // 30y
    if (lower.includes('dwarf') || lower.includes('คนแคระ')) return 264; // 22y
    if (lower.includes('dragon') || lower.includes('มังกร')) return 360;
    return ADULT_MIN_AGE_MONTHS; // Always >= 216
  }

  public static isAdultEligible(
    actor: ActorLookup,
    boundary: PersonalBoundaryProfile3
  ): boolean {
    const required = Math.max(ADULT_MIN_AGE_MONTHS, boundary.speciesAdulthoodAgeMonths || ADULT_MIN_AGE_MONTHS);
    return actor.ageMonths >= required;
  }

  public static ensureEmotionalState(
    rel: RelationshipRuntimeState3,
    characterId: string,
    worldMonth: number
  ): CharacterEmotionalState3 {
    let emo = rel.emotionsByCharacterId[characterId];
    if (!emo) {
      emo = {
        characterId,
        joy: 50,
        pride: 45,
        excitement: 40,
        anxiety: 20,
        disappointment: 15,
        sadness: 15,
        loneliness: 25,
        feelingSupported: 50,
        insecurity: 20,
        lifeSatisfaction: 55,
        dominantEmotionTh: 'สงบและมั่นคง',
        lastUpdatedWorldMonth: worldMonth,
      };
      rel.emotionsByCharacterId[characterId] = emo;
    }
    return emo;
  }

  public static getAvailableChannels(
    state: GameState,
    actorA: ActorLookup,
    actorB: ActorLookup
  ): CommunicationChannel3[] {
    const worldType = getWorldType(state);
    const channels: CommunicationChannel3[] = [];
    if (actorA.location === actorB.location) {
      channels.push('IN_PERSON');
    }
    channels.push('LETTER');

    if (worldType === 'hunter') {
      channels.push('MESSAGE', 'PHONE');
      if (state.world?.firstGateOpened || getWorldMonth(state) >= 144) {
        channels.push('ERA_NETWORK');
      }
    } else {
      // Isekai: NO phone/modern messaging! Only Arcane Comm when adult or mage/post-12 & unlocked
      const minAge = Math.min(actorA.ageMonths, actorB.ageMonths);
      if (minAge >= 144) {
        channels.push('ARCANE_COMM');
      }
    }
    return channels;
  }

  /**
   * Contextual Compatibility (Section 8):
   * Uses ONLY observable information and actual interaction history.
   * Never peeks at hidden stats; returns unknown/50 if they have never met!
   */
  public static computeContextualCompatibility(
    state: GameState,
    e2: Engine2RuntimeState,
    actorAId: string,
    actorBId: string
  ): { known: boolean; score: number; factorsTh: string[] } {
    const rel = this.ensureRelationshipState3(state, e2);
    const edge = rel.edgesByKey[makeDirectedEdgeKey(actorAId, actorBId)];
    if (!edge || edge.familiarity < 5) {
      return { known: false, score: 50, factorsTh: ['ยังไม่เคยรู้จักกันเพียงพอที่จะประเมินความเข้ากันได้'] };
    }

    const cogA = e2.npcCognitionById[actorAId];
    const cogB = e2.npcCognitionById[actorBId];
    let score = 50;
    const factorsTh: string[] = [];

    // Observable shared interaction & trust history
    if (edge.familiarity >= 30) {
      score += 8;
      factorsTh.push('มีประวัติการพูดคุยและทำกิจกรรมร่วมกันจริง');
    }
    if (edge.trust >= 60) {
      score += 10;
      factorsTh.push('มีความไว้วางใจที่สั่งสมจากความสม่ำเสมอ');
    }
    if (edge.unresolvedConflict >= 30) {
      score -= Math.min(25, Math.round(edge.unresolvedConflict * 0.35));
      factorsTh.push('มีความขัดแย้งที่ยังรอการคลี่คลาย');
    }

    // Observable shared interests (if both have observable profiles)
    const interestsA = cogA?.interests || [];
    const interestsB = cogB?.interests || [];
    if (interestsA.length > 0 && interestsB.length > 0) {
      const overlap = interestsA.filter((i) => interestsB.includes(i));
      if (overlap.length > 0) {
        score += Math.min(15, overlap.length * 6);
        factorsTh.push(`มีความสนใจร่วมกัน (${overlap.slice(0, 2).join(', ')})`);
      }
    }

    // Observable shared career/location context
    const a = this.lookupActor(state, actorAId);
    const b = this.lookupActor(state, actorBId);
    if (a && b && a.location === b.location) {
      score += 5;
      factorsTh.push('อยู่ในภูมิภาคเดียวกันจึงสะดวกต่อการพบปะ');
    }

    return { known: true, score: round2(clamp(score, 5, 95)), factorsTh };
  }

  public static ensureDirectedEdge(
    rel: RelationshipRuntimeState3,
    subjectId: string,
    targetId: string,
    worldMonth: number,
    channel: CommunicationChannel3 = 'IN_PERSON'
  ): RelationshipEdge3 | null {
    if (!subjectId || !targetId || subjectId === targetId) return null; // Strict anti-self-edge guard!
    const key = makeDirectedEdgeKey(subjectId, targetId);
    let edge = rel.edgesByKey[key];
    if (!edge) {
      edge = {
        edgeId: `edge_${rel.nextSequence++}`,
        subjectCharacterId: subjectId,
        targetCharacterId: targetId,
        familiarity: 5,
        affection: 45,
        trust: 45,
        respect: 45,
        attachment: 10,
        romanticInterest: 0,
        professionalConfidence: 35,
        unresolvedConflict: 0,
        friendshipStage: 'ACQUAINTANCE',
        roles: ['ACQUAINTANCE'],
        loyaltyByScope: {},
        knownInformationRefs: [],
        relevantMemoryRefs: [],
        interactionHistoryRefs: [],
        activeCommitmentIds: [],
        firstMetWorldMonth: worldMonth,
        lastInteractionMonth: worldMonth,
        lastContactChannel: channel,
        contactExpectationMonths: 8,
        recentActionCountsByType: {},
        relationshipVersion: PHASE_11_8_RELATIONSHIP_VERSION,
      };
      rel.edgesByKey[key] = edge;
    }
    return edge;
  }

  // =========================================================================
  // 3. PERSONAL MEMORIES & SHARED EXPERIENCES (Sections 9, 10 & 51)
  // =========================================================================

  public static recordPersonalMemory(
    state: GameState,
    rel: RelationshipRuntimeState3,
    params: {
      ownerCharacterId: string;
      subjectCharacterIds: string[];
      sourceEventId: string;
      memoryType: PersonalMemoryType3;
      factualReferences: string[];
      personalInterpretationTh: string;
      emotionalSignificance: number;
      valence: PersonalMemoryRecord3['valence'];
      relevanceTags: string[];
      retentionPolicy?: PersonalMemoryRecord3['retentionPolicy'];
      visibilityScope?: PersonalMemoryRecord3['visibilityScope'];
    }
  ): PersonalMemoryRecord3 | null {
    if (!params.sourceEventId || !params.ownerCharacterId) return null;
    const owner = this.lookupActor(state, params.ownerCharacterId);
    if (!owner) return null;
    const wm = getWorldMonth(state);

    const subjectAges: Record<string, number> = {};
    for (const sid of params.subjectCharacterIds) {
      const sActor = this.lookupActor(state, sid);
      if (sActor) subjectAges[sid] = sActor.ageMonths;
    }

    const memId = `mem3_${rel.nextSequence++}`;
    const isProtectedType =
      params.memoryType === 'FIRST_MEETING' ||
      params.memoryType === 'FAMILY_MILESTONE' ||
      params.memoryType === 'MAJOR_LIFE_EVENT' ||
      params.memoryType === 'CONFLICT' ||
      params.memoryType === 'RECONCILIATION' ||
      params.memoryType === 'REUNION' ||
      params.memoryType === 'FAREWELL';

    const record: PersonalMemoryRecord3 = {
      memoryId: memId,
      ownerCharacterId: params.ownerCharacterId,
      subjectCharacterIds: [...params.subjectCharacterIds],
      sourceEventId: params.sourceEventId,
      worldMonth: wm,
      ownerAgeMonthsAtEvent: owner.ageMonths,
      subjectAgesMonthsAtEvent: subjectAges,
      memoryType: params.memoryType,
      factualReferences: [...params.factualReferences],
      personalInterpretationTh: params.personalInterpretationTh,
      emotionalSignificance: round2(clamp(params.emotionalSignificance, 1, 100)),
      valence: params.valence,
      relevanceTags: [...params.relevanceTags],
      confidence: 0.95,
      lastRecalledMonth: wm,
      retentionPolicy: params.retentionPolicy ?? (isProtectedType ? 'SIGNIFICANT' : 'ROUTINE'),
      visibilityScope: params.visibilityScope ?? 'PRIVATE',
    };

    rel.memoriesById[memId] = record;

    // Link reference on relevant edges without duplicating payload
    for (const sid of params.subjectCharacterIds) {
      if (sid === params.ownerCharacterId) continue;
      const edge = rel.edgesByKey[makeDirectedEdgeKey(params.ownerCharacterId, sid)];
      if (edge) {
        edge.relevantMemoryRefs.unshift(memId);
        if (edge.relevantMemoryRefs.length > 24) edge.relevantMemoryRefs.length = 24;
      }
    }

    return record;
  }

  public static recordSharedExperience(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      archetypeId: string;
      participantIds: string[];
      sourceActivityId: string;
      locationId?: string;
      customTitleTh?: string;
      outcomeRef?: string;
    }
  ): { success: boolean; experience?: SharedExperienceRecord3; message: string } {
    const rel = this.ensureRelationshipState3(state, e2);
    const wm = getWorldMonth(state);
    const uniqueParticipants = Array.from(new Set(params.participantIds));
    if (uniqueParticipants.length < 2) {
      return { success: false, message: 'ประสบการณ์ร่วมต้องมีผู้เข้าร่วมจริงอย่างน้อย 2 คน' };
    }

    const actors: ActorLookup[] = [];
    for (const pid of uniqueParticipants) {
      const a = this.lookupActor(state, pid);
      if (!a || !a.alive) {
        return { success: false, message: `ผู้เข้าร่วม ${pid} ไม่มีตัวตนหรือไม่ได้มีชีวิตอยู่` };
      }
      actors.push(a);
    }

    const archetype =
      SHARED_EXPERIENCE_ARCHETYPES_40.find((x) => x.archetypeId === params.archetypeId) ||
      SHARED_EXPERIENCE_ARCHETYPES_40[0];

    const worldType = getWorldType(state);
    if (archetype.requiresPostFirstGate && worldType === 'hunter' && !state.world?.firstGateOpened && wm < 144) {
      return { success: false, message: 'กิจกรรมยุคเกตยังไม่สามารถเกิดขึ้นก่อนเหตุการณ์ First Gate' };
    }

    const locationId = params.locationId || actors[0].location;
    const expId = `shexp3_${rel.nextSequence++}`;
    const contributions: Record<string, number> = {};
    const effects: SharedExperienceRecord3['relationshipEffects'] = [];

    for (const a of actors) {
      contributions[a.id] = 1;
    }

    // Apply pairwise directional effects ONLY between real participants
    for (let i = 0; i < actors.length; i++) {
      for (let j = 0; j < actors.length; j++) {
        if (i === j) continue;
        const sub = actors[i];
        const tgt = actors[j];
        const edge = this.ensureDirectedEdge(rel, sub.id, tgt.id, wm, 'IN_PERSON');
        if (!edge) continue;

        const isFirstMeet = edge.interactionHistoryRefs.length === 0 && edge.familiarity <= 6;
        if (isFirstMeet) {
          this.recordPersonalMemory(state, rel, {
            ownerCharacterId: sub.id,
            subjectCharacterIds: [tgt.id],
            sourceEventId: expId,
            memoryType: 'FIRST_MEETING',
            factualReferences: [expId, locationId],
            personalInterpretationTh: `ได้พบและทำความรู้จักกับ${tgt.name}ครั้งแรกผ่านกิจกรรม${params.customTitleTh || archetype.titleTh}`,
            emotionalSignificance: 55,
            valence: 'POSITIVE',
            relevanceTags: ['first_meeting', archetype.activityDomain.toLowerCase()],
            retentionPolicy: 'SIGNIFICANT',
          });
        }

        // Different individuals interpret the same experience slightly differently based on personality
        const cog = e2.npcCognitionById[sub.id];
        const openness = cog?.baseTraits?.openness ?? 50;
        const sociability = cog?.baseTraits?.sociability ?? 50;
        const factor = 0.75 + ((openness + sociability) / 400);

        for (const dim of archetype.affectedDimensions) {
          const delta = round2(3.5 * factor);
          edge[dim] = round2(clamp(edge[dim] + delta, 0, 100));
          effects.push({ subjectId: sub.id, targetId: tgt.id, dimension: dim, delta });
        }

        edge.lastInteractionMonth = wm;
        edge.interactionHistoryRefs.unshift(expId);
        if (edge.interactionHistoryRefs.length > 20) edge.interactionHistoryRefs.length = 20;
        edge.friendshipStage = this.deriveFriendshipStage(edge.familiarity, edge.affection, edge.trust, edge.roles);

        // Each participant gets their own personal memory with distinct interpretation
        const interp =
          openness >= 60
            ? `ประทับใจการร่วมกิจกรรม${params.customTitleTh || archetype.titleTh}กับ${tgt.name} และรู้สึกได้เรียนรู้มุมมองใหม่`
            : `จดจำช่วงเวลาที่ทำกิจกรรม${params.customTitleTh || archetype.titleTh}ร่วมกับ${tgt.name} ณ ${locationId}`;

        this.recordPersonalMemory(state, rel, {
          ownerCharacterId: sub.id,
          subjectCharacterIds: [tgt.id],
          sourceEventId: expId,
          memoryType: 'SHARED_ACTIVITY',
          factualReferences: [expId, params.sourceActivityId, locationId],
          personalInterpretationTh: interp,
          emotionalSignificance: round2(40 + factor * 18),
          valence: 'POSITIVE',
          relevanceTags: [archetype.activityDomain.toLowerCase(), archetype.archetypeId],
          retentionPolicy: 'ROUTINE',
        });
      }
    }

    const record: SharedExperienceRecord3 = {
      experienceId: expId,
      archetypeId: archetype.archetypeId,
      titleTh: params.customTitleTh || archetype.titleTh,
      participantIds: uniqueParticipants,
      sourceActivityIds: [params.sourceActivityId],
      locationId,
      startWorldMonth: wm,
      endWorldMonth: wm,
      actualOutcomeRefs: [params.outcomeRef || params.sourceActivityId],
      contributionRecords: contributions,
      relationshipEffects: effects,
    };

    rel.sharedExperiencesById[expId] = record;
    DomainEventBus.publish(e2.eventBus, {
      eventType: 'SharedExperienceRecorded3',
      causalOriginId: params.sourceActivityId,
      worldMonth: wm,
      affectedEntityIds: uniqueParticipants,
      payload: { experienceId: expId, archetypeId: archetype.archetypeId },
    });

    return { success: true, experience: record, message: `บันทึกประสบการณ์ร่วม "${record.titleTh}" เรียบร้อย` };
  }

  // =========================================================================
  // 4. SOCIAL INTERACTION HANDLER WITH ANTI-GRINDING & DIALOGUE (Sections 11, 12, 40)
  // =========================================================================

  public static executeSocialInteraction(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      actorId: string;
      targetId: string;
      archetypeId: string;
      channel?: CommunicationChannel3;
      giftMoneyAmount?: number;
      topicNoteTh?: string;
    }
  ): {
    success: boolean;
    message: string;
    dialogueLineTh?: string;
    npcReplyTh?: string;
    diminishingMultiplier?: number;
    edgeAfter?: RelationshipEdge3;
    traceId?: string;
  } {
    const rel = this.ensureRelationshipState3(state, e2);
    const wm = getWorldMonth(state);

    if (params.actorId === params.targetId) {
      return { success: false, message: 'ไม่สามารถสร้างปฏิสัมพันธ์กับตนเองได้' };
    }

    const actor = this.lookupActor(state, params.actorId);
    const target = this.lookupActor(state, params.targetId);
    if (!actor || !target) {
      return { success: false, message: 'ไม่พบตัวละครที่ระบุในระบบ' };
    }
    if (!actor.alive) {
      return { success: false, message: 'ตัวละครที่เสียชีวิตแล้วไม่สามารถเริ่มปฏิสัมพันธ์ใหม่ได้' };
    }
    if (!target.alive) {
      return { success: false, message: 'ไม่สามารถเริ่มปฏิสัมพันธ์ปัจจุบันกับบุคคลที่เสียชีวิตแล้วได้' };
    }

    const archetype = RelationshipContentRegistry3.getInteractionById(params.archetypeId);
    if (!archetype) {
      return { success: false, message: `ไม่พบรูปแบบปฏิสัมพันธ์ ${params.archetypeId}` };
    }

    const worldType = getWorldType(state);
    if (archetype.worldScope !== 'common' && archetype.worldScope !== worldType) {
      return { success: false, message: 'กิจกรรมนี้ไม่สอดคล้องกับกฎของโลกปัจจุบัน' };
    }

    const actorBoundary = this.ensureBoundaryProfile(rel, actor.id, actor.race);
    const targetBoundary = this.ensureBoundaryProfile(rel, target.id, target.race);

    // Trace record
    const traceSteps: SocialDecisionTrace3['steps'] = [];

    // 1. Age Eligibility & Strict Minor Protection
    const ageOk = actor.ageMonths >= archetype.minAgeMonths && (!archetype.requiresAdultTarget || (this.isAdultEligible(actor, actorBoundary) && this.isAdultEligible(target, targetBoundary)));
    traceSteps.push({
      stepName: 'AGE_ELIGIBILITY',
      passed: ageOk,
      detailTh: ageOk ? 'ผ่านเกณฑ์อายุและวัยผู้ใหญ่ตามกฎของโลก' : 'ไม่ผ่านเกณฑ์อายุหรือเป็นกิจกรรมสำหรับผู้ใหญ่เท่านั้น',
    });
    if (!ageOk) {
      const traceId = this.recordTrace(rel, wm, actor.id, target.id, archetype.archetypeId, traceSteps, 'REJECTED_AGE', []);
      return { success: false, message: 'ไม่ผ่านเกณฑ์อายุสำหรับปฏิสัมพันธ์นี้ (คุ้มครองผู้เยาว์อย่างเคร่งครัด)', traceId };
    }

    // 2. Location & Communication Channel Validation (Section 33)
    const availableChannels = this.getAvailableChannels(state, actor, target);
    const chosenChannel = params.channel || (availableChannels.includes('IN_PERSON') ? 'IN_PERSON' : availableChannels[0]);
    const channelAllowed =
      availableChannels.includes(chosenChannel) && archetype.allowedChannels.includes(chosenChannel);
    traceSteps.push({
      stepName: 'LOCATION_AND_CHANNEL',
      passed: channelAllowed,
      detailTh: channelAllowed
        ? `ใช้ช่องทาง ${chosenChannel} ได้จริงตามสถานที่และเทคโนโลยีของโลก`
        : `ไม่สามารถใช้ช่องทาง ${chosenChannel} ได้ (สถานที่ต่างกันหรือโลกไม่มีเทคโนโลยีนี้)`,
    });
    if (!channelAllowed) {
      const traceId = this.recordTrace(rel, wm, actor.id, target.id, archetype.archetypeId, traceSteps, 'REJECTED_CHANNEL_OR_LOCATION', []);
      return { success: false, message: 'ไม่สามารถติดต่อผ่านช่องทางหรือสถานที่นี้ได้ตามกฎของโลก', traceId };
    }

    // 3. Permanent Boundary Check (Section 16)
    const permBoundary = targetBoundary.permanentBoundariesByTargetId[actor.id];
    const isRomanticInteraction = archetype.primaryDimensions.includes('romanticInterest');
    const boundaryBlocked =
      (permBoundary?.boundaryType === 'NO_CONTACT') ||
      (permBoundary?.boundaryType === 'NO_ROMANCE' && isRomanticInteraction) ||
      (permBoundary?.boundaryType === 'PROFESSIONAL_ONLY' && (isRomanticInteraction || archetype.category === 'ACTIVITY_INVITE'));
    traceSteps.push({
      stepName: 'PERSONAL_BOUNDARY',
      passed: !boundaryBlocked,
      detailTh: boundaryBlocked
        ? `อีกฝ่ายได้ตั้งขอบเขตถาวร (${permBoundary?.boundaryType}) จึงต้องเคารพการตัดสินใจ`
        : 'ไม่ละเมิดขอบเขตส่วนตัวของอีกฝ่าย',
    });
    if (boundaryBlocked) {
      const traceId = this.recordTrace(rel, wm, actor.id, target.id, archetype.archetypeId, traceSteps, 'REJECTED_BOUNDARY', []);
      return { success: false, message: `${target.name} ได้ตั้งขอบเขตไว้อย่างชัดเจนและปฏิเสธปฏิสัมพันธ์นี้`, traceId };
    }

    // 4. Real Resource Cost Check (Gifts/Activities — zero free gift loop!)
    const totalMoneyCost = Math.max(0, archetype.baseMoneyCost + (params.giftMoneyAmount ?? 0));
    if (totalMoneyCost > 0) {
      if (actor.isPlayer) {
        if ((state.character.stats.money ?? 0) < totalMoneyCost) {
          return { success: false, message: `เงินทุนไม่เพียงพอสำหรับกิจกรรมหรือของขวัญนี้ (ต้องการ ${totalMoneyCost})` };
        }
        state.character.stats.money = Math.max(0, (state.character.stats.money ?? 0) - totalMoneyCost);
      } else if (actor.npc) {
        if ((actor.npc.stats.wealth ?? 0) < totalMoneyCost) {
          return { success: false, message: 'ทรัพยากรของ NPC ไม่เพียงพอสำหรับกิจกรรมนี้' };
        }
        actor.npc.stats.wealth = Math.max(0, actor.npc.stats.wealth - totalMoneyCost);
      }
    }

    // Ensure directional edges (A -> B and B -> A)
    const edgeA2B = this.ensureDirectedEdge(rel, actor.id, target.id, wm, chosenChannel)!;
    const edgeB2A = this.ensureDirectedEdge(rel, target.id, actor.id, wm, chosenChannel)!;

    // 5. Anti-Grinding Diminishing Returns (Section 40)
    const repKey = archetype.semanticSignatureTag;
    const prevRep = edgeB2A.recentActionCountsByType[repKey];
    let repeatCount = 1;
    if (prevRep && wm - prevRep.lastWorldMonth <= archetype.diminishingWindowMonths) {
      repeatCount = prevRep.count + 1;
    }
    edgeB2A.recentActionCountsByType[repKey] = { count: repeatCount, lastWorldMonth: wm };

    // Diminishing curve: 1st = 1.0, 2nd = 0.55, 3rd = 0.2, 4th+ = 0 (strict anti-grind!)
    const diminishingMultiplier =
      repeatCount === 1 ? 1.0 : repeatCount === 2 ? 0.55 : repeatCount === 3 ? 0.2 : 0;

    // 6. Consent & Personality-Differentiated NPC Response (Sections 6, 7, 11, 15)
    const targetCog = e2.npcCognitionById[target.id];
    const agreeableness = targetCog?.baseTraits?.compassion ?? (40 + Math.round(deterministicHashUnit(`agr_${target.id}`) * 40));
    const sociability = targetCog?.baseTraits?.sociability ?? (40 + Math.round(deterministicHashUnit(`soc_${target.id}`) * 40));
    const patience = targetCog?.baseTraits?.patience ?? 50;
    const targetEmo = this.ensureEmotionalState(rel, target.id, wm);
    const actorEmo = this.ensureEmotionalState(rel, actor.id, wm);

    // Compute reception tone from personality + existing relationship + conflict (NEVER from player wealth/rank/blessing!)
    let receptionScore =
      (edgeB2A.affection * 0.32) +
      (edgeB2A.trust * 0.28) +
      (agreeableness * 0.2) +
      (sociability * 0.15) -
      (edgeB2A.unresolvedConflict * 0.45);

    if (isRomanticInteraction) {
      if (targetBoundary.interestInRomance === 'NOT_INTERESTED') {
        receptionScore -= 55;
      } else if (targetBoundary.interestInRomance === 'NOT_CURRENTLY_READY') {
        receptionScore -= 30;
      }
      if (edgeB2A.familiarity < 25) receptionScore -= 25;
    }

    // Repeated spamming lowers patience/reception
    if (repeatCount >= 4) receptionScore -= 18;

    const accepted = !archetype.requiresConsent || receptionScore >= 38;
    traceSteps.push({
      stepName: 'NPC_CONSENT_AND_RECEPTION',
      passed: accepted,
      detailTh: accepted
        ? `${target.name} ตอบรับปฏิสัมพันธ์ตามบุคลิกและความสัมพันธ์จริง (คะแนนบริบท ${Math.round(receptionScore)})`
        : `${target.name} ขอปฏิเสธหรือเว้นระยะตามบุคลิกและสถานการณ์ปัจจุบัน`,
    });

    const isReunion =
      edgeA2B.interactionHistoryRefs.length > 0 &&
      wm - edgeA2B.lastInteractionMonth >= 36 &&
      chosenChannel === 'IN_PERSON';

    const interactionId = `sint3_${rel.nextSequence++}`;

    // Select Contextual Dialogue (Section 12 — 100% Thai, zero placeholders)
    const dialogue = this.resolveContextualDialogue(state, rel, actor, target, archetype.category, edgeB2A, receptionScore, isReunion);

    if (!accepted) {
      // Respect refusal: tiny familiarity bump, NO romantic gain, NO bypass!
      edgeA2B.lastInteractionMonth = wm;
      edgeB2A.lastInteractionMonth = wm;
      if (repeatCount >= 4) {
        edgeB2A.affection = round2(edgeB2A.affection - 2);
      }
      const traceId = this.recordTrace(rel, wm, actor.id, target.id, archetype.archetypeId, traceSteps, 'DECLINED_BY_TARGET', [interactionId]);
      return {
        success: true,
        message: `${target.name} ปฏิเสธคำชวนอย่างสุภาพตามเวลาและความพร้อมของตนเอง`,
        dialogueLineTh: dialogue.openingLineTh,
        npcReplyTh: dialogue.replyLineTh,
        diminishingMultiplier,
        edgeAfter: edgeB2A,
        traceId,
      };
    }

    // Apply asymmetric directional state changes (A -> B and B -> A change differently!)
    const baseGain = 4.2 * diminishingMultiplier;
    const npcGainFactor = 0.65 + (agreeableness + patience) / 300;
    const playerGainFactor = 0.9;

    const wasFirstMeeting = edgeA2B.interactionHistoryRefs.length === 0 && edgeA2B.familiarity <= 6;

    for (const dim of archetype.primaryDimensions) {
      if (dim === 'romanticInterest') {
        // Strict adult + interest check
        if (this.isAdultEligible(actor, actorBoundary) && this.isAdultEligible(target, targetBoundary)) {
          edgeA2B.romanticInterest = round2(edgeA2B.romanticInterest + baseGain * 0.9);
          // Target's romantic interest ONLY increases if target is actually open/selective and NOT blocked by gift grinding
          if (
            archetype.category !== 'GIFT_EXCHANGE' &&
            (targetBoundary.interestInRomance === 'OPEN' || targetBoundary.interestInRomance === 'SELECTIVE') &&
            edgeB2A.trust >= 45
          ) {
            const romFactor = targetBoundary.interestInRomance === 'OPEN' ? 0.85 : 0.45;
            edgeB2A.romanticInterest = round2(edgeB2A.romanticInterest + baseGain * romFactor);
          }
        }
      } else {
        edgeA2B[dim] = round2(edgeA2B[dim] + baseGain * playerGainFactor);
        edgeB2A[dim] = round2(edgeB2A[dim] + baseGain * npcGainFactor);
      }
    }

    // Gift exchange never increases romanticInterest or guarantees consent (Section 40)
    if (archetype.category === 'GIFT_EXCHANGE' && diminishingMultiplier === 0) {
      // Zero unlimited grinding on repeated gifts
      edgeB2A.affection = round2(edgeB2A.affection);
    }

    // Mark NPC known to player when interacting
    if (actor.isPlayer && target.npc) {
      target.npc.knownToPlayer = true;
      target.npc.familiarity = Math.round(edgeB2A.familiarity);
      target.npc.affection = Math.round((edgeB2A.affection - 50) * 2);
      target.npc.trust = Math.round((edgeB2A.trust - 50) * 2);
      target.npc.respect = Math.round(edgeB2A.respect);
    }

    // Update emotional states temporarily (NEVER mutates permanent personality!)
    if (diminishingMultiplier > 0) {
      targetEmo.joy = round2(targetEmo.joy + 3 * diminishingMultiplier);
      targetEmo.feelingSupported = round2(targetEmo.feelingSupported + 3 * diminishingMultiplier);
      targetEmo.loneliness = round2(targetEmo.loneliness - 4 * diminishingMultiplier);
      targetEmo.lastEventSourceId = interactionId;
      targetEmo.lastUpdatedWorldMonth = wm;

      actorEmo.joy = round2(actorEmo.joy + 2.5 * diminishingMultiplier);
      actorEmo.loneliness = round2(actorEmo.loneliness - 3.5 * diminishingMultiplier);
      actorEmo.lastEventSourceId = interactionId;
      actorEmo.lastUpdatedWorldMonth = wm;
    }

    edgeA2B.lastInteractionMonth = wm;
    edgeB2A.lastInteractionMonth = wm;
    edgeA2B.lastContactChannel = chosenChannel;
    edgeB2A.lastContactChannel = chosenChannel;
    edgeA2B.interactionHistoryRefs.unshift(interactionId);
    edgeB2A.interactionHistoryRefs.unshift(interactionId);
    if (edgeA2B.interactionHistoryRefs.length > 20) edgeA2B.interactionHistoryRefs.length = 20;
    if (edgeB2A.interactionHistoryRefs.length > 20) edgeB2A.interactionHistoryRefs.length = 20;

    edgeA2B.friendshipStage = this.deriveFriendshipStage(edgeA2B.familiarity, edgeA2B.affection, edgeA2B.trust, edgeA2B.roles, isReunion);
    edgeB2A.friendshipStage = this.deriveFriendshipStage(edgeB2A.familiarity, edgeB2A.affection, edgeB2A.trust, edgeB2A.roles, isReunion);

    // Record traceable memories for First Meeting, Reunion, or meaningful interaction
    // Player-involved milestones stay SIGNIFICANT; background NPC-to-NPC logs use ROUTINE LOD so 1,000-year worlds archive cleanly.
    const involvesPlayer = actor.isPlayer || target.isPlayer;
    const milestoneRetention: PersonalMemoryRecord3['retentionPolicy'] = involvesPlayer ? 'SIGNIFICANT' : 'ROUTINE';
    const committedRecordIds: string[] = [interactionId];
    if (wasFirstMeeting) {
      const m1 = this.recordPersonalMemory(state, rel, {
        ownerCharacterId: actor.id,
        subjectCharacterIds: [target.id],
        sourceEventId: interactionId,
        memoryType: 'FIRST_MEETING',
        factualReferences: [interactionId, actor.location],
        personalInterpretationTh: `พบและทำความรู้จักกับ${target.name}เป็นครั้งแรกผ่าน${archetype.titleTh}`,
        emotionalSignificance: involvesPlayer ? 55 : 28,
        valence: 'POSITIVE',
        relevanceTags: ['first_meeting', chosenChannel.toLowerCase()],
        retentionPolicy: milestoneRetention,
      });
      const m2 = this.recordPersonalMemory(state, rel, {
        ownerCharacterId: target.id,
        subjectCharacterIds: [actor.id],
        sourceEventId: interactionId,
        memoryType: 'FIRST_MEETING',
        factualReferences: [interactionId, target.location],
        personalInterpretationTh: `ได้รู้จัก${actor.name}ครั้งแรก ณ ${target.location}`,
        emotionalSignificance: involvesPlayer ? 50 : 25,
        valence: 'POSITIVE',
        relevanceTags: ['first_meeting'],
        retentionPolicy: milestoneRetention,
      });
      if (m1) committedRecordIds.push(m1.memoryId);
      if (m2) committedRecordIds.push(m2.memoryId);
    } else if (isReunion) {
      const m1 = this.recordPersonalMemory(state, rel, {
        ownerCharacterId: actor.id,
        subjectCharacterIds: [target.id],
        sourceEventId: interactionId,
        memoryType: 'REUNION',
        factualReferences: [interactionId, actor.location],
        personalInterpretationTh: `ได้กลับมาพบ${target.name}อีกครั้ง ณ ${actor.location} หลังจากห่างหายกันไปหลายปี`,
        emotionalSignificance: involvesPlayer ? 72 : 35,
        valence: 'POSITIVE',
        relevanceTags: ['reunion'],
        retentionPolicy: milestoneRetention,
      });
      if (m1) committedRecordIds.push(m1.memoryId);
    } else if (diminishingMultiplier >= 0.5) {
      const m1 = this.recordPersonalMemory(state, rel, {
        ownerCharacterId: actor.id,
        subjectCharacterIds: [target.id],
        sourceEventId: interactionId,
        memoryType: archetype.category === 'CONCERN_SUPPORT' || archetype.category === 'HELP_OFFER' ? 'SUPPORT_RECEIVED' : 'CONVERSATION',
        factualReferences: [interactionId, chosenChannel, actor.location],
        personalInterpretationTh: `${archetype.titleTh}กับ${target.name}${params.topicNoteTh ? ` (${params.topicNoteTh})` : ''}`,
        emotionalSignificance: 35,
        valence: 'POSITIVE',
        relevanceTags: [archetype.category.toLowerCase()],
        retentionPolicy: 'ROUTINE',
      });
      if (m1) committedRecordIds.push(m1.memoryId);
    }

    const traceId = this.recordTrace(rel, wm, actor.id, target.id, archetype.archetypeId, traceSteps, 'COMMITTED', committedRecordIds);
    DomainEventBus.publish(e2.eventBus, {
      eventType: 'RelationshipEdgeUpdated3',
      causalOriginId: interactionId,
      worldMonth: wm,
      affectedEntityIds: [actor.id, target.id],
      payload: { archetypeId: archetype.archetypeId, channel: chosenChannel, diminishingMultiplier },
    });

    return {
      success: true,
      message: `${archetype.titleTh}กับ${target.name}สำเร็จ${diminishingMultiplier === 0 ? ' (การทำซ้ำติดกันไม่เพิ่มความสนิทเพิ่มเติม)' : ''}`,
      dialogueLineTh: dialogue.openingLineTh,
      npcReplyTh: dialogue.replyLineTh,
      diminishingMultiplier,
      edgeAfter: edgeB2A,
      traceId,
    };
  }

  public static resolveContextualDialogue(
    state: GameState,
    rel: RelationshipRuntimeState3,
    speaker: ActorLookup,
    listener: ActorLookup,
    interactionCategory: string,
    listenerEdge: RelationshipEdge3,
    receptionScore: number,
    isReunion: boolean
  ): { familyId: string; openingLineTh: string; replyLineTh: string } {
    const worldType = getWorldType(state);
    const catMap: Record<string, ContextualDialogueFamily3['category']> = {
      INTRODUCE: 'GET_TO_KNOW',
      CONVERSATION: 'DAILY_CHAT',
      SHARED_INTEREST: 'SHARED_INTEREST',
      ADVICE: 'ADVICE_PROBLEM',
      HELP_OFFER: 'ENCOURAGE',
      STUDY_PRACTICE: 'KNOWLEDGE_EXCHANGE',
      ACTIVITY_INVITE: 'SHARED_INTEREST',
      VISIT: isReunion ? 'REMINISCE_PAST' : 'DAILY_CHAT',
      MESSAGE_CONTACT: 'DAILY_CHAT',
      FUTURE_PLANS: 'FUTURE_PLANS',
      APPRECIATION: 'CONGRATULATE',
      CONCERN_SUPPORT: 'ENCOURAGE',
      APOLOGY_REPAIR: 'RECONCILIATION',
      BOUNDARY_SETTING: 'RECONCILIATION',
      COMMITMENT_NEGOTIATION: 'COOPERATION_NEGOTIATION',
      CONFLICT_RESOLUTION: 'RECONCILIATION',
      FAMILY_BONDING: 'DAILY_CHAT',
      MENTORSHIP: 'KNOWLEDGE_EXCHANGE',
      PROFESSIONAL_NETWORK: 'COOPERATION_NEGOTIATION',
      GIFT_EXCHANGE: 'CONGRATULATE',
    };
    const desiredCat = isReunion ? 'REMINISCE_PAST' : (catMap[interactionCategory] || 'DAILY_CHAT');
    const minAge = Math.min(speaker.ageMonths, listener.ageMonths);

    const candidates = CONTEXTUAL_DIALOGUE_FAMILIES_60.filter(
      (f) =>
        f.category === desiredCat &&
        (f.worldScope === 'common' || f.worldScope === worldType) &&
        minAge >= f.minAgeMonths
    );
    const pool = candidates.length > 0 ? candidates : CONTEXTUAL_DIALOGUE_FAMILIES_60.filter((f) => minAge >= f.minAgeMonths);
    const chosen = pool[Math.floor(deterministicHashUnit(`${speaker.id}:${listener.id}:${getWorldMonth(state)}:${desiredCat}`) * pool.length)] || CONTEXTUAL_DIALOGUE_FAMILIES_60[0];

    const hasPriorMemory = listenerEdge.relevantMemoryRefs.some((mid) => rel.memoriesById[mid] !== undefined);
    const replyBase =
      receptionScore >= 60
        ? chosen.responseFriendlyTh
        : receptionScore >= 38
          ? chosen.responseNeutralTh
          : chosen.responseCautiousTh;

    return {
      familyId: chosen.familyId,
      openingLineTh: chosen.openingLineTh,
      replyLineTh: hasPriorMemory && receptionScore >= 48 ? `${replyBase} (${chosen.memoryReferenceLineTh})` : replyBase,
    };
  }

  // =========================================================================
  // 5. CONSENT-FIRST ADULT ROMANCE, PROPOSALS, BOUNDARIES & AGREEMENTS (Sections 14-18)
  // =========================================================================

  public static submitRelationshipProposal(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      initiatorId: string;
      recipientId: string;
      proposalType: ProposalType3;
      proposedTermsTh?: string;
      autoEvaluateNpcRecipient?: boolean;
    }
  ): {
    success: boolean;
    message: string;
    proposal?: RelationshipProposalRecord3;
    mutualAfter?: MutualRelationshipRecord3;
  } {
    const rel = this.ensureRelationshipState3(state, e2);
    const wm = getWorldMonth(state);

    if (params.initiatorId === params.recipientId) {
      return { success: false, message: 'ไม่สามารถยื่นข้อเสนอความสัมพันธ์กับตนเองได้' };
    }
    const initiator = this.lookupActor(state, params.initiatorId);
    const recipient = this.lookupActor(state, params.recipientId);
    if (!initiator || !recipient || !initiator.alive || !recipient.alive) {
      return { success: false, message: 'ตัวละครที่เกี่ยวข้องต้องมีตัวตนและยังมีชีวิตอยู่' };
    }

    const initBound = this.ensureBoundaryProfile(rel, initiator.id, initiator.race);
    const recBound = this.ensureBoundaryProfile(rel, recipient.id, recipient.race);

    const isRomanticProposal =
      params.proposalType === 'ROMANTIC_DATING' ||
      params.proposalType === 'COMMITTED_PARTNERSHIP' ||
      params.proposalType === 'ENGAGEMENT' ||
      params.proposalType === 'MARRIAGE';

    // Strict Adult Eligibility Guard (Sections 14, 15 & 53 — zero minor romance!)
    if (isRomanticProposal) {
      if (!this.isAdultEligible(initiator, initBound) || !this.isAdultEligible(recipient, recBound)) {
        return {
          success: false,
          message: 'ความสัมพันธ์เชิงโรแมนติกและการแต่งงานอนุญาตเฉพาะผู้ใหญ่ (อายุ 18 ปีขึ้นไปและผ่านเกณฑ์เผ่าพันธุ์) เท่านั้น',
        };
      }
      // Block close biological incestuous romance
      if (this.hasDirectFamilyBond(rel, initiator.id, recipient.id)) {
        return { success: false, message: 'ไม่สามารถสร้างความสัมพันธ์เชิงคู่รักระหว่างสมาชิกเครือญาติใกล้ชิดได้' };
      }
    }

    // Check recipient's permanent boundaries & rejection cooldown (Section 16)
    const perm = recBound.permanentBoundariesByTargetId[initiator.id];
    if (perm && (perm.boundaryType === 'NO_CONTACT' || (isRomanticProposal && perm.boundaryType === 'NO_ROMANCE'))) {
      return {
        success: false,
        message: `${recipient.name} ได้ตั้งขอบเขตถาวรไว้แล้ว จึงไม่อนุญาตให้ยื่นข้อเสนอเดิมซ้ำ`,
      };
    }

    const cooldownUntil = recBound.declinedProposalCooldownUntilByTargetId[initiator.id] ?? -1;
    if (wm < cooldownUntil) {
      return {
        success: false,
        message: `${recipient.name} เพิ่งปฏิเสธข้อเสนอก่อนหน้านี้ กรุณาเคารพเวลาและการตัดสินใจของอีกฝ่าย`,
      };
    }

    const propId = `prop3_${rel.nextSequence++}`;
    const proposal: RelationshipProposalRecord3 = {
      proposalId: propId,
      initiatorId: initiator.id,
      recipientId: recipient.id,
      proposalType: params.proposalType,
      originRecordIds: [`cmd_prop_${wm}_${initiator.id}`],
      proposalWorldMonth: wm,
      responseStatus: 'PENDING',
      agreedTermsTh: params.proposedTermsTh,
      decisionReasonTh: 'รอการพิจารณาจากผู้รับข้อเสนอ',
    };
    rel.proposalsById[propId] = proposal;

    // If recipient is NPC and autoEvaluateNpcRecipient !== false, evaluate via authentic NPC decision contract!
    // If recipient is Player, NEVER decide for the player — keep PENDING until player responds!
    if (!recipient.isPlayer && params.autoEvaluateNpcRecipient !== false) {
      return this.evaluateNpcProposalResponse(state, e2, propId);
    }

    return {
      success: true,
      message: `ส่งข้อเสนอไปยัง${recipient.name}แล้ว รอการตอบรับตามความสมัครใจ`,
      proposal,
    };
  }

  public static evaluateNpcProposalResponse(
    state: GameState,
    e2: Engine2RuntimeState,
    proposalId: string
  ): {
    success: boolean;
    message: string;
    proposal?: RelationshipProposalRecord3;
    mutualAfter?: MutualRelationshipRecord3;
  } {
    const rel = this.ensureRelationshipState3(state, e2);
    const wm = getWorldMonth(state);
    const proposal = rel.proposalsById[proposalId];
    if (!proposal || proposal.responseStatus !== 'PENDING') {
      return { success: false, message: 'ไม่พบข้อเสนอที่รอการตอบรับ' };
    }

    const initiator = this.lookupActor(state, proposal.initiatorId);
    const recipient = this.lookupActor(state, proposal.recipientId);
    if (!initiator || !recipient || !recipient.alive) {
      proposal.responseStatus = 'EXPIRED';
      proposal.responseWorldMonth = wm;
      proposal.decisionReasonTh = 'ข้อเสนอหมดอายุเนื่องจากสถานะตัวละครเปลี่ยนแปลง';
      return { success: false, message: proposal.decisionReasonTh, proposal };
    }

    const recBound = this.ensureBoundaryProfile(rel, recipient.id, recipient.race);
    const edgeR2I = this.ensureDirectedEdge(rel, recipient.id, initiator.id, wm)!;
    const compat = this.computeContextualCompatibility(state, e2, recipient.id, initiator.id);
    const traceSteps: SocialDecisionTrace3['steps'] = [];

    const isRomantic =
      proposal.proposalType === 'ROMANTIC_DATING' ||
      proposal.proposalType === 'COMMITTED_PARTNERSHIP' ||
      proposal.proposalType === 'ENGAGEMENT' ||
      proposal.proposalType === 'MARRIAGE';

    let decision: 'ACCEPTED' | 'DECLINED' | 'DEFERRED' = 'DECLINED';
    let reasonTh = `${recipient.name} ยังไม่พร้อมสำหรับข้อเสนอนี้ในปัจจุบัน`;

    if (isRomantic) {
      // NEVER let player wealth, Hunter Rank, power, or Blessing rarity force acceptance!
      if (recBound.interestInRomance === 'NOT_INTERESTED') {
        decision = 'DECLINED';
        reasonTh = `${recipient.name} ไม่มีความประสงค์พัฒนาความสัมพันธ์เชิงโรแมนติก และขอคงขอบเขตความเป็นเพื่อน`;
        recBound.permanentBoundariesByTargetId[initiator.id] = {
          boundaryType: 'NO_ROMANCE',
          setWorldMonth: wm,
          reasonTh,
          reopenEvidenceRequired: true,
        };
      } else if (proposal.proposalType === 'MARRIAGE' && recBound.interestInMarriage === 'NOT_INTERESTED') {
        decision = 'DECLINED';
        reasonTh = `${recipient.name} ไม่มีความประสงค์แต่งงานตามมุมมองชีวิตของตนเอง`;
      } else if (this.hasActiveMonogamousPartner(rel, recipient.id, initiator.id)) {
        decision = 'DECLINED';
        reasonTh = `${recipient.name} มีข้อตกลงความสัมพันธ์แบบคู่เดียวกับบุคคลอื่นอยู่แล้ว`;
      } else if (edgeR2I.unresolvedConflict >= 35) {
        decision = 'DEFERRED';
        reasonTh = `${recipient.name} ต้องการคลี่คลายความขัดแย้งที่ค้างคาให้ชัดเจนก่อน`;
      } else {
        // Real criteria: familiarity, trust, affection, mutual romantic interest, compatibility
        const requiredTrust = proposal.proposalType === 'MARRIAGE' ? 70 : proposal.proposalType === 'ENGAGEMENT' ? 65 : 55;
        const requiredFam = proposal.proposalType === 'MARRIAGE' ? 60 : 35;
        const requiredRom = proposal.proposalType === 'ROMANTIC_DATING' ? 35 : 55;

        const readinessScore =
          edgeR2I.trust * 0.3 +
          edgeR2I.affection * 0.25 +
          edgeR2I.romanticInterest * 0.3 +
          compat.score * 0.15;

        const meetsMinimums =
          edgeR2I.trust >= requiredTrust &&
          edgeR2I.familiarity >= requiredFam &&
          edgeR2I.romanticInterest >= requiredRom &&
          recBound.interestInRomance !== 'NOT_CURRENTLY_READY';

        if (meetsMinimums && readinessScore >= 58) {
          decision = 'ACCEPTED';
          reasonTh = `${recipient.name} พิจารณาความไว้วางใจ ประสบการณ์ร่วม และความสอดคล้องของเป้าหมายแล้วจึงตอบตกลงด้วยความสมัครใจ`;
        } else if (edgeR2I.trust >= 45 && edgeR2I.affection >= 50) {
          decision = 'DEFERRED';
          reasonTh = `${recipient.name} รู้สึกดีต่อคุณแต่ขอเวลาทำความรู้จักและดูความชัดเจนเพิ่มเติมก่อนตัดสินใจ`;
        } else {
          decision = 'DECLINED';
          reasonTh = `${recipient.name} ยังไม่ได้มีความรู้สึกเชิงโรแมนติกหรือความคุ้นเคยเพียงพอ จึงขอปฏิเสธอย่างตรงไปตรงมา`;
        }
      }
    } else {
      // Non-romantic proposals (friendship commitment, mentorship, partnership)
      if (edgeR2I.trust >= 45 && edgeR2I.unresolvedConflict < 35) {
        decision = 'ACCEPTED';
        reasonTh = `${recipient.name} พิจารณาความเหมาะสมและข้อตกลงแล้วจึงตอบตกลง`;
      } else {
        decision = 'DECLINED';
        reasonTh = `${recipient.name} ยังไม่สะดวกตอบรับข้อตกลงในขณะนี้`;
      }
    }

    traceSteps.push({
      stepName: 'EVALUATE_PROPOSAL_CONTRACT',
      passed: decision === 'ACCEPTED',
      detailTh: reasonTh,
      recordId: proposalId,
    });

    return this.respondToProposal(state, e2, {
      proposalId,
      responderId: recipient.id,
      response: decision,
      reasonTh,
      traceSteps,
    });
  }

  public static respondToProposal(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      proposalId: string;
      responderId: string;
      response: 'ACCEPTED' | 'DECLINED' | 'DEFERRED' | 'WITHDRAWN';
      reasonTh?: string;
      traceSteps?: SocialDecisionTrace3['steps'];
    }
  ): {
    success: boolean;
    message: string;
    proposal?: RelationshipProposalRecord3;
    mutualAfter?: MutualRelationshipRecord3;
  } {
    const rel = this.ensureRelationshipState3(state, e2);
    const wm = getWorldMonth(state);
    const proposal = rel.proposalsById[params.proposalId];
    if (!proposal) return { success: false, message: 'ไม่พบข้อเสนอที่ระบุ' };
    if (proposal.responseStatus !== 'PENDING') {
      return { success: false, message: 'ข้อเสนอนี้ได้รับการตัดสินใจไปแล้ว' };
    }
    if (params.response === 'WITHDRAWN' && params.responderId !== proposal.initiatorId) {
      return { success: false, message: 'เฉพาะผู้เสนอเท่านั้นที่สามารถถอนข้อเสนอได้' };
    }
    if (params.response !== 'WITHDRAWN' && params.responderId !== proposal.recipientId) {
      return { success: false, message: 'เฉพาะผู้รับข้อเสนอเท่านั้นที่สามารถตอบรับหรือปฏิเสธได้' };
    }

    proposal.responseStatus = params.response;
    proposal.responseWorldMonth = wm;
    proposal.decisionReasonTh = params.reasonTh || (params.response === 'ACCEPTED' ? 'ตอบตกลงตามความสมัครใจ' : 'ปฏิเสธข้อเสนอ');

    const recBound = this.ensureBoundaryProfile(rel, proposal.recipientId);
    if (params.response === 'DECLINED') {
      recBound.declinedProposalCooldownUntilByTargetId[proposal.initiatorId] = wm + 12;
    } else if (params.response === 'DEFERRED') {
      recBound.declinedProposalCooldownUntilByTargetId[proposal.initiatorId] = wm + 6;
    }

    let mutualAfter: MutualRelationshipRecord3 | undefined;
    const committedIds = [proposal.proposalId];

    if (params.response === 'ACCEPTED') {
      const [pA, pB, pairKey] = makeCanonicalPairKey(proposal.initiatorId, proposal.recipientId);
      const statusMap: Partial<Record<ProposalType3, RomanticLifecycleStatus3>> = {
        ROMANTIC_DATING: 'DATING',
        COMMITTED_PARTNERSHIP: 'COMMITTED_RELATIONSHIP',
        ENGAGEMENT: 'ENGAGED',
      };
      const nextStatus = statusMap[proposal.proposalType];

      if (nextStatus) {
        const agrId = `agr3_${rel.nextSequence++}`;
        rel.agreementsById[agrId] = {
          agreementId: agrId,
          participantIds: [pA, pB],
          exclusivity: 'MONOGAMOUS',
          cohabitationAgreed: nextStatus === 'ENGAGED',
          sharedFinancesPolicy: 'SEPARATE',
          futureGoalsSummaryTh: proposal.agreedTermsTh || 'พัฒนาความสัมพันธ์อย่างให้เกียรติและเคารพเป้าหมายชีวิตของทั้งสองฝ่าย',
          personalBoundariesSummaryTh: 'สื่อสารตรงไปตรงมาและไม่ก้าวล้ำสิทธิ์ส่วนตัวของกันและกัน',
          agreedWorldMonth: wm,
          active: true,
        };
        committedIds.push(agrId);

        const existingMutual = rel.mutualByPairKey[pairKey];
        if (existingMutual) {
          existingMutual.romanticStatus = nextStatus;
          existingMutual.agreementId = agrId;
          existingMutual.originProposalId = proposal.proposalId;
          existingMutual.updatedWorldMonth = wm;
          existingMutual.historicalStatusTrail.push({
            status: nextStatus,
            worldMonth: wm,
            reasonTh: proposal.decisionReasonTh,
          });
          mutualAfter = existingMutual;
        } else {
          mutualAfter = {
            mutualId: `mut3_${rel.nextSequence++}`,
            participantIds: [pA, pB],
            romanticStatus: nextStatus,
            agreementId: agrId,
            originProposalId: proposal.proposalId,
            establishedWorldMonth: wm,
            updatedWorldMonth: wm,
            historicalStatusTrail: [
              { status: nextStatus, worldMonth: wm, reasonTh: proposal.decisionReasonTh },
            ],
          };
          rel.mutualByPairKey[pairKey] = mutualAfter;
        }
        committedIds.push(mutualAfter.mutualId);

        const e1 = this.ensureDirectedEdge(rel, pA, pB, wm)!;
        const e2Edge = this.ensureDirectedEdge(rel, pB, pA, wm)!;
        if (!e1.roles.includes('PARTNER')) e1.roles.push('PARTNER');
        if (!e2Edge.roles.includes('PARTNER')) e2Edge.roles.push('PARTNER');

        this.recordPersonalMemory(state, rel, {
          ownerCharacterId: pA,
          subjectCharacterIds: [pB],
          sourceEventId: proposal.proposalId,
          memoryType: 'MAJOR_LIFE_EVENT',
          factualReferences: [proposal.proposalId, agrId],
          personalInterpretationTh: `ตกลงพัฒนาความสัมพันธ์ร่วมกันตามความสมัครใจ (${nextStatus})`,
          emotionalSignificance: 80,
          valence: 'POSITIVE',
          relevanceTags: ['mutual_agreement', nextStatus.toLowerCase()],
          retentionPolicy: 'SIGNIFICANT',
        });
        this.recordPersonalMemory(state, rel, {
          ownerCharacterId: pB,
          subjectCharacterIds: [pA],
          sourceEventId: proposal.proposalId,
          memoryType: 'MAJOR_LIFE_EVENT',
          factualReferences: [proposal.proposalId, agrId],
          personalInterpretationTh: `ตอบตกลงข้อตกลงความสัมพันธ์ร่วมกันอย่างชัดเจน (${nextStatus})`,
          emotionalSignificance: 80,
          valence: 'POSITIVE',
          relevanceTags: ['mutual_agreement', nextStatus.toLowerCase()],
          retentionPolicy: 'SIGNIFICANT',
        });

        DomainEventBus.publish(e2.eventBus, {
          eventType: 'MutualRelationshipChanged3',
          causalOriginId: proposal.proposalId,
          worldMonth: wm,
          affectedEntityIds: [pA, pB],
          payload: { mutualId: mutualAfter.mutualId, romanticStatus: nextStatus },
        });
      }
    }

    const traceId = this.recordTrace(
      rel,
      wm,
      proposal.initiatorId,
      proposal.recipientId,
      `PROPOSAL_${proposal.proposalType}`,
      params.traceSteps || [{ stepName: 'RESPOND_PROPOSAL', passed: params.response === 'ACCEPTED', detailTh: proposal.decisionReasonTh, recordId: proposal.proposalId }],
      params.response,
      committedIds
    );
    proposal.traceRecordId = traceId;

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'RelationshipProposalResolved3',
      causalOriginId: proposal.proposalId,
      worldMonth: wm,
      affectedEntityIds: [proposal.initiatorId, proposal.recipientId],
      payload: { proposalId: proposal.proposalId, status: params.response },
    });

    return {
      success: true,
      message: proposal.decisionReasonTh,
      proposal,
      mutualAfter,
    };
  }

  public static setPersonalBoundary(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      ownerId: string;
      targetId: string;
      boundaryType: 'NO_ROMANCE' | 'NO_CONTACT' | 'PROFESSIONAL_ONLY' | 'SLOW_PACE';
      reasonTh: string;
    }
  ): { success: boolean; message: string } {
    const rel = this.ensureRelationshipState3(state, e2);
    const wm = getWorldMonth(state);
    const profile = this.ensureBoundaryProfile(rel, params.ownerId);
    profile.permanentBoundariesByTargetId[params.targetId] = {
      boundaryType: params.boundaryType,
      setWorldMonth: wm,
      reasonTh: params.reasonTh,
      reopenEvidenceRequired: true,
    };
    DomainEventBus.publish(e2.eventBus, {
      eventType: 'PersonalBoundarySet3',
      causalOriginId: `bnd_${wm}_${params.ownerId}`,
      worldMonth: wm,
      affectedEntityIds: [params.ownerId, params.targetId],
      payload: { boundaryType: params.boundaryType },
    });
    return { success: true, message: `บันทึกขอบเขตส่วนตัว (${params.boundaryType}) เรียบร้อย` };
  }

  // =========================================================================
  // 6. MARRIAGE, SEPARATION & DIVORCE (Sections 19, 20 & 28)
  // =========================================================================

  public static registerMarriage(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      partnerAId: string;
      partnerBId: string;
      agreementProposalId?: string;
      householdArrangement?: MarriageRecord3['householdArrangement'];
      propertyArrangement?: MarriageRecord3['propertyArrangement'];
      surnamePolicy?: MarriageRecord3['surnamePolicy'];
    }
  ): { success: boolean; message: string; marriage?: MarriageRecord3 } {
    const rel = this.ensureRelationshipState3(state, e2);
    const wm = getWorldMonth(state);

    if (params.partnerAId === params.partnerBId) {
      return { success: false, message: 'ไม่สามารถแต่งงานกับตนเองได้' };
    }
    const actorA = this.lookupActor(state, params.partnerAId);
    const actorB = this.lookupActor(state, params.partnerBId);
    if (!actorA || !actorB || !actorA.alive || !actorB.alive) {
      return { success: false, message: 'คู่สมรสทั้งสองฝ่ายต้องมีตัวตนและยังมีชีวิตอยู่' };
    }

    const boundA = this.ensureBoundaryProfile(rel, actorA.id, actorA.race);
    const boundB = this.ensureBoundaryProfile(rel, actorB.id, actorB.race);

    if (!this.isAdultEligible(actorA, boundA) || !this.isAdultEligible(actorB, boundB)) {
      return { success: false, message: 'การแต่งงานต้องผ่านเกณฑ์วัยผู้ใหญ่ (อายุอย่างน้อย 18 ปีและเกณฑ์เผ่าพันธุ์) ทั้งสองฝ่าย' };
    }

    if (this.hasDirectFamilyBond(rel, actorA.id, actorB.id)) {
      return { success: false, message: 'ขัดต่อกฎเครือญาติของโลก ไม่สามารถจดทะเบียนสมรสได้' };
    }

    if (this.hasActiveMarriage(rel, actorA.id) || this.hasActiveMarriage(rel, actorB.id)) {
      return { success: false, message: 'ฝ่ายใดฝ่ายหนึ่งมีสถานะสมรสที่ยังใช้งานอยู่แล้ว' };
    }

    const [pA, pB, pairKey] = makeCanonicalPairKey(actorA.id, actorB.id);
    const existingMutual = rel.mutualByPairKey[pairKey];
    const proposal = params.agreementProposalId ? rel.proposalsById[params.agreementProposalId] : undefined;

    // Require real Mutual Agreement (either accepted MARRIAGE proposal OR active mutual DATING/COMMITTED/ENGAGED with mutual readiness)
    const hasAcceptedProposal =
      proposal &&
      proposal.responseStatus === 'ACCEPTED' &&
      ((proposal.initiatorId === actorA.id && proposal.recipientId === actorB.id) ||
        (proposal.initiatorId === actorB.id && proposal.recipientId === actorA.id));

    const hasMutualPartnership =
      existingMutual &&
      (existingMutual.romanticStatus === 'ENGAGED' ||
        existingMutual.romanticStatus === 'COMMITTED_RELATIONSHIP' ||
        existingMutual.romanticStatus === 'DATING');

    if (!hasAcceptedProposal && !hasMutualPartnership) {
      return { success: false, message: 'การแต่งงานต้องมีข้อตกลงความยินยอมร่วมกัน (Mutual Agreement) จากทั้งสองฝ่ายก่อน' };
    }

    // If NPC is involved and no explicit accepted marriage proposal yet, check marriage willingness
    if (!hasAcceptedProposal) {
      if ((!actorB.isPlayer && boundB.interestInMarriage === 'NOT_INTERESTED') || (!actorA.isPlayer && boundA.interestInMarriage === 'NOT_INTERESTED')) {
        return { success: false, message: 'อีกฝ่ายไม่มีความประสงค์เข้าสู่การสมรสตามขอบเขตส่วนตัว' };
      }
    }

    // NEVER copy wealth, NEVER force surname change, NEVER auto-create children, NEVER grant free rank/power!
    const agrId = existingMutual?.agreementId || `agr3_mar_${rel.nextSequence++}`;
    if (!rel.agreementsById[agrId]) {
      rel.agreementsById[agrId] = {
        agreementId: agrId,
        participantIds: [pA, pB],
        exclusivity: 'MONOGAMOUS',
        cohabitationAgreed: (params.householdArrangement ?? 'SHARED_NEW') !== 'SEPARATE_RESIDENCES',
        sharedFinancesPolicy: params.propertyArrangement === 'JOINT_HOUSEHOLD_POOL' ? 'SHARED_HOUSEHOLD_POOL' : 'SEPARATE',
        futureGoalsSummaryTh: 'สร้างชีวิตคู่โดยเคารพอาชีพและทรัพย์สินตามข้อตกลงของทั้งสองฝ่าย',
        personalBoundariesSummaryTh: 'ไม่บังคับลาออกจากอาชีพและรักษาสิทธิ์ส่วนตัวตามกฎหมาย',
        agreedWorldMonth: wm,
        active: true,
      };
    }

    const marriageId = `mar3_${rel.nextSequence++}`;
    const marriage: MarriageRecord3 = {
      marriageId,
      participantIds: [pA, pB],
      jurisdictionId: actorA.location || state.world?.primaryCityName || 'capital',
      agreementRecordIds: [agrId, ...(proposal ? [proposal.proposalId] : [])],
      marriageWorldMonth: wm,
      householdArrangement: params.householdArrangement ?? 'SHARED_NEW',
      propertyArrangement: params.propertyArrangement ?? 'SEPARATE_PROPERTY',
      surnamePolicy: params.surnamePolicy ?? 'KEEP_OWN', // NEVER force surname change by default!
      legalRights: ['สิทธิ์คู่สมรสตามกฎหมายภูมิภาค', 'สิทธิ์รับข้อมูลสุขภาพและเหตุฉุกเฉิน'],
      legalObligations: ['ร่วมรับผิดชอบตามข้อตกลงครัวเรือน', 'เคารพสิทธิ์ทรัพย์สินเดิมของแต่ละฝ่าย'],
      status: 'ACTIVE',
      historicalRecordIds: [`mar_hist_${marriageId}`],
    };
    rel.marriagesById[marriageId] = marriage;

    // Update mutual status
    const mutual = existingMutual || {
      mutualId: `mut3_${rel.nextSequence++}`,
      participantIds: [pA, pB],
      romanticStatus: 'MARRIED' as RomanticLifecycleStatus3,
      establishedWorldMonth: wm,
      updatedWorldMonth: wm,
      historicalStatusTrail: [],
    };
    mutual.romanticStatus = 'MARRIED';
    mutual.agreementId = agrId;
    mutual.marriageId = marriageId;
    mutual.updatedWorldMonth = wm;
    mutual.historicalStatusTrail.push({
      status: 'MARRIED',
      worldMonth: wm,
      reasonTh: `จดทะเบียนสมรสตามข้อตกลง (${marriage.propertyArrangement}, ${marriage.surnamePolicy})`,
    });
    rel.mutualByPairKey[pairKey] = mutual;

    // Add Family Bonds for marriage
    this.addFamilyBondIfMissing(rel, pA, pB, 'MARRIAGE_SPOUSE', 'MARRIAGE_RECORD', marriageId, wm, true);
    this.addFamilyBondIfMissing(rel, pB, pA, 'MARRIAGE_SPOUSE', 'MARRIAGE_RECORD', marriageId, wm, true);

    // Sync legacy spouseId references ONLY (never copy wealth, never alter NPC career/personality/name!)
    const eAB = this.ensureDirectedEdge(rel, pA, pB, wm)!;
    const eBA = this.ensureDirectedEdge(rel, pB, pA, wm)!;
    if (!eAB.roles.includes('SPOUSE')) eAB.roles.push('SPOUSE');
    if (!eBA.roles.includes('SPOUSE')) eBA.roles.push('SPOUSE');

    if (actorA.npc && actorB.npc) {
      actorA.npc.spouseId = actorB.npc.id;
      actorA.npc.spouseName = actorB.npc.name;
      actorB.npc.spouseId = actorA.npc.id;
      actorB.npc.spouseName = actorA.npc.name;
      rel.totalAutonomousNpcMarriages++;
    } else if (actorA.isPlayer && actorB.npc) {
      actorB.npc.spouseId = actorA.id;
      actorB.npc.spouseName = actorA.name;
      actorB.npc.role = 'spouse';
    } else if (actorB.isPlayer && actorA.npc) {
      actorA.npc.spouseId = actorB.id;
      actorA.npc.spouseName = actorB.name;
      actorA.npc.role = 'spouse';
    }

    this.recordPersonalMemory(state, rel, {
      ownerCharacterId: pA,
      subjectCharacterIds: [pB],
      sourceEventId: marriageId,
      memoryType: 'FAMILY_MILESTONE',
      factualReferences: [marriageId, agrId],
      personalInterpretationTh: `เข้าพิธีและจดทะเบียนสมรสกับ${pA === actorA.id ? actorB.name : actorA.name}ตามข้อตกลงร่วมกัน`,
      emotionalSignificance: 90,
      valence: 'POSITIVE',
      relevanceTags: ['marriage', 'family_milestone'],
      retentionPolicy: 'SIGNIFICANT',
    });
    this.recordPersonalMemory(state, rel, {
      ownerCharacterId: pB,
      subjectCharacterIds: [pA],
      sourceEventId: marriageId,
      memoryType: 'FAMILY_MILESTONE',
      factualReferences: [marriageId, agrId],
      personalInterpretationTh: `เข้าพิธีและจดทะเบียนสมรสกับ${pB === actorA.id ? actorB.name : actorA.name}ตามข้อตกลงร่วมกัน`,
      emotionalSignificance: 90,
      valence: 'POSITIVE',
      relevanceTags: ['marriage', 'family_milestone'],
      retentionPolicy: 'SIGNIFICANT',
    });

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'MarriageRegistered3',
      causalOriginId: marriageId,
      worldMonth: wm,
      affectedEntityIds: [pA, pB],
      payload: { marriageId, propertyArrangement: marriage.propertyArrangement, surnamePolicy: marriage.surnamePolicy },
    });

    return { success: true, message: `จดทะเบียนสมรสระหว่าง${actorA.name}และ${actorB.name}เรียบร้อย`, marriage };
  }

  public static separateOrDivorce(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      initiatorId: string;
      partnerId: string;
      reasonTh: string;
      keepFriendlyContact?: boolean;
    }
  ): { success: boolean; message: string } {
    const rel = this.ensureRelationshipState3(state, e2);
    const wm = getWorldMonth(state);
    const [pA, pB, pairKey] = makeCanonicalPairKey(params.initiatorId, params.partnerId);
    const mutual = rel.mutualByPairKey[pairKey];
    if (!mutual || (mutual.romanticStatus !== 'DATING' && mutual.romanticStatus !== 'COMMITTED_RELATIONSHIP' && mutual.romanticStatus !== 'ENGAGED' && mutual.romanticStatus !== 'MARRIED' && mutual.romanticStatus !== 'SEPARATED')) {
      return { success: false, message: 'ไม่พบสถานะคู่รักหรือคู่สมรสที่กำลังดำเนินอยู่' };
    }

    const wasMarried = mutual.romanticStatus === 'MARRIED' || Boolean(mutual.marriageId);
    mutual.romanticStatus = 'FORMER_PARTNERS';
    mutual.updatedWorldMonth = wm;
    mutual.historicalStatusTrail.push({
      status: 'FORMER_PARTNERS',
      worldMonth: wm,
      reasonTh: params.reasonTh,
    });

    if (mutual.agreementId && rel.agreementsById[mutual.agreementId]) {
      rel.agreementsById[mutual.agreementId].active = false;
    }

    if (mutual.marriageId && rel.marriagesById[mutual.marriageId]) {
      const m = rel.marriagesById[mutual.marriageId];
      m.status = 'DIVORCED';
      m.dissolvedWorldMonth = wm;
    }

    // Mark ONLY MARRIAGE_SPOUSE bonds as historical — NEVER delete parent-child FamilyBondRecord3!
    for (const bond of Object.values(rel.familyBondsById)) {
      if (
        bond.bondType === 'MARRIAGE_SPOUSE' &&
        ((bond.fromCharacterId === pA && bond.toCharacterId === pB) ||
          (bond.fromCharacterId === pB && bond.toCharacterId === pA))
      ) {
        bond.legalResponsibilityActive = false;
        bond.isHistoricalOnly = true;
      }
    }

    // Resolve open relationship commitments cleanly without erasing history
    for (const cmt of Object.values(rel.commitmentsById)) {
      if (
        cmt.commitmentType === 'RELATIONSHIP_AGREEMENT' &&
        cmt.participantIds.includes(pA) &&
        cmt.participantIds.includes(pB) &&
        (cmt.currentStatus === 'ACCEPTED' || cmt.currentStatus === 'IN_PROGRESS')
      ) {
        cmt.currentStatus = 'CANCELLED';
        cmt.resolvedWorldMonth = wm;
        cmt.resolutionSummaryTh = 'ยุติข้อตกลงชีวิตคู่ตามการแยกทางอย่างเป็นธรรม';
      }
    }

    // Clear spouseId on NPCs without modifying wealth or deleting child links
    const actorA = this.lookupActor(state, pA);
    const actorB = this.lookupActor(state, pB);
    if (actorA?.npc && actorA.npc.spouseId === pB) {
      actorA.npc.spouseId = undefined;
      if (actorA.npc.role === 'spouse') actorA.npc.role = 'friend';
    }
    if (actorB?.npc && actorB.npc.spouseId === pA) {
      actorB.npc.spouseId = undefined;
      if (actorB.npc.role === 'spouse') actorB.npc.role = 'friend';
    }

    // Preserve relationship history & record farewell memory
    const sepId = `sep3_${rel.nextSequence++}`;
    this.recordPersonalMemory(state, rel, {
      ownerCharacterId: pA,
      subjectCharacterIds: [pB],
      sourceEventId: sepId,
      memoryType: 'FAREWELL',
      factualReferences: [sepId, ...(mutual.marriageId ? [mutual.marriageId] : [])],
      personalInterpretationTh: `ยุติความสัมพันธ์คู่รัก${wasMarried ? '/การสมรส' : ''}ด้วยเหตุผล: ${params.reasonTh}`,
      emotionalSignificance: 78,
      valence: 'MIXED',
      relevanceTags: ['separation', 'history_preserved'],
      retentionPolicy: 'SIGNIFICANT',
    });

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'MarriageDissolved3',
      causalOriginId: sepId,
      worldMonth: wm,
      affectedEntityIds: [pA, pB],
      payload: { wasMarried, reasonTh: params.reasonTh },
    });

    return {
      success: true,
      message: `บันทึกการแยกทางเรียบร้อย โดยรักษาประวัติความสัมพันธ์และสายสัมพันธ์เครือญาติของบุตรครบถ้วน`,
    };
  }

  // =========================================================================
  // 7. FAMILY FORMATION, BIRTH / ADOPTION, PARENTING & CYCLE DETECTION (Sections 21-23)
  // =========================================================================

  public static formFamilyChildOrAdopt(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      recordType: 'BIRTH' | 'ADOPTION';
      parentIds: string[];
      childNameTh: string;
      childGender?: 'male' | 'female';
      childInitialAgeMonths?: number;
      existingChildId?: string;
      consentVerified: boolean;
    }
  ): { success: boolean; message: string; childNpc?: NPCEntity; record?: BirthOrAdoptionRecord3 } {
    const rel = this.ensureRelationshipState3(state, e2);
    const wm = getWorldMonth(state);

    if (!params.consentVerified) {
      return { success: false, message: 'การมีบุตรหรือรับบุตรบุญธรรมต้องได้รับความยินยอมจริงจากผู้ปกครองที่เกี่ยวข้อง' };
    }
    const uniqueParents = Array.from(new Set(params.parentIds));
    if (uniqueParents.length === 0 || uniqueParents.length > 2) {
      return { success: false, message: 'ต้องระบุผู้ปกครองจริง 1 หรือ 2 คน' };
    }

    const parentActors: ActorLookup[] = [];
    for (const pid of uniqueParents) {
      const p = this.lookupActor(state, pid);
      if (!p || !p.alive) {
        return { success: false, message: `ไม่พบผู้ปกครองที่ยังมีชีวิต (${pid})` };
      }
      const bound = this.ensureBoundaryProfile(rel, p.id, p.race);
      if (!this.isAdultEligible(p, bound)) {
        return { success: false, message: 'ผู้เยาว์ไม่สามารถมีบุตรหรือรับบุตรบุญธรรมได้' };
      }
      if (!p.isPlayer && bound.interestInParenthood === 'NOT_INTERESTED') {
        return { success: false, message: `${p.name} ไม่มีความประสงค์รับบุตรตามความต้องการส่วนตัว` };
      }
      parentActors.push(p);
    }

    // Resolve existing child first so we validate cycle safety & true age difference
    let childNpc: NPCEntity | undefined;
    if (params.existingChildId) {
      childNpc = state.npcs.find((n) => n.id === params.existingChildId);
      if (!childNpc) return { success: false, message: 'ไม่พบข้อมูลเด็กที่ต้องการรับเป็นบุตรบุญธรรม' };
      if (uniqueParents.includes(childNpc.id)) {
        return { success: false, message: 'ไม่สามารถรับตนเองเป็นบุตรบุญธรรมได้' };
      }
      // Strict Cycle Check before inserting parent -> child bond!
      for (const pid of uniqueParents) {
        if (this.wouldCreateFamilyCycle(rel, pid, childNpc.id)) {
          return { success: false, message: 'ปฏิเสธคำสั่ง: การเชื่อมโยงนี้จะสร้างวงจรผิดกฎใน Family Graph' };
        }
      }
    }

    // Check child age vs parent age realism
    const childAgeMonths = childNpc
      ? childNpc.ageMonths
      : params.recordType === 'BIRTH'
        ? 0
        : Math.max(0, params.childInitialAgeMonths ?? 36);
    for (const p of parentActors) {
      if (p.ageMonths - childAgeMonths < 180) {
        return { success: false, message: 'ช่วงอายุระหว่างผู้ปกครองและบุตรไม่สอดคล้องกับกฎความเป็นจริง' };
      }
    }

    if (!childNpc) {
      const childId = `npc_child3_${wm}_${rel.nextSequence++}`;
      const playerId = getPlayerCharacterId(state);
      const isPlayerChild = uniqueParents.includes(playerId);
      childNpc = {
        id: childId,
        name: params.childNameTh,
        gender: params.childGender ?? (rel.nextSequence % 2 === 0 ? 'female' : 'male'),
        ageMonths: childAgeMonths,
        maxLifespanMonths: 960,
        role: isPlayerChild ? 'child' : 'friend',
        affection: isPlayerChild ? 60 : 0,
        trust: isPlayerChild ? 60 : 0,
        stats: { power: 5, int: 8, vit: 10, wealth: 0, health: 100 },
        traits: ['อยากรู้อยากเห็น'],
        careerId: 'child',
        careerName: 'วัยเด็ก',
        rank: 'NONE',
        factionId: 'none',
        factionName: 'ไม่มีสังกัด',
        goals: 'เติบโตและค้นหาความสนใจของตนเอง',
        memory: [],
        alive: true,
        location: parentActors[0].location,
        inParty: false,
        tier: isPlayerChild ? 1 : 2,
        knownToPlayer: isPlayerChild,
        parentIds: [...uniqueParents],
        birthWorldMonth: wm - childAgeMonths,
        familiarity: isPlayerChild ? 70 : 0,
        respect: isPlayerChild ? 50 : 0,
        conflict: 0,
      };
      state.npcs.push(childNpc);
      if (!isPlayerChild) {
        rel.totalAutonomousNpcBirths++;
      }
    }

    if (!childNpc) {
      return { success: false, message: 'ไม่พบข้อมูลบุตรสำหรับบันทึกความสัมพันธ์ครอบครัว' };
    }

    const recordId = `${params.recordType === 'BIRTH' ? 'birth3' : 'adopt3'}_${rel.nextSequence++}`;
    const record: BirthOrAdoptionRecord3 = {
      recordId,
      recordType: params.recordType,
      childCharacterId: childNpc.id,
      parentIds: [...uniqueParents],
      jurisdictionId: parentActors[0].location,
      worldMonth: wm,
      consentVerified: true,
      verifiedByRuleTh:
        params.recordType === 'BIRTH'
          ? 'ตรวจสอบวัยผู้ใหญ่ ความยินยอม และบันทึกการเกิดจริงครบถ้วน'
          : 'ตรวจสอบเกณฑ์การรับบุตรบุญธรรม อายุ และ Family Graph ครบถ้วน',
    };
    rel.birthAdoptionRecordsById[recordId] = record;

    // Register parent-child & sibling bonds
    const parentBondType: FamilyBondType3 = params.recordType === 'BIRTH' ? 'BIOLOGICAL_PARENT' : 'ADOPTIVE_PARENT';
    const childBondType: FamilyBondType3 = params.recordType === 'BIRTH' ? 'BIOLOGICAL_CHILD' : 'ADOPTIVE_CHILD';
    const originType = params.recordType === 'BIRTH' ? 'BIRTH_RECORD' : 'ADOPTION_RECORD';

    for (const pid of uniqueParents) {
      this.addFamilyBondIfMissing(rel, pid, childNpc.id, parentBondType, originType, recordId, wm, true);
      this.addFamilyBondIfMissing(rel, childNpc.id, pid, childBondType, originType, recordId, wm, false);
      const pActor = this.lookupActor(state, pid);
      if (pActor?.npc) {
        pActor.npc.childrenIds = Array.from(new Set([...(pActor.npc.childrenIds || []), childNpc.id]));
      }
      // Establish initial directional parent-child edges
      const eP2C = this.ensureDirectedEdge(rel, pid, childNpc.id, wm)!;
      const eC2P = this.ensureDirectedEdge(rel, childNpc.id, pid, wm)!;
      eP2C.familiarity = Math.max(eP2C.familiarity, 65);
      eP2C.attachment = Math.max(eP2C.attachment, 70);
      eP2C.affection = Math.max(eP2C.affection, 70);
      if (!eP2C.roles.includes('FAMILY')) eP2C.roles.push('FAMILY');
      eC2P.familiarity = Math.max(eC2P.familiarity, 60);
      eC2P.attachment = Math.max(eC2P.attachment, 65);
      if (!eC2P.roles.includes('FAMILY')) eC2P.roles.push('FAMILY');

      this.recordPersonalMemory(state, rel, {
        ownerCharacterId: pid,
        subjectCharacterIds: [childNpc.id],
        sourceEventId: recordId,
        memoryType: 'FAMILY_MILESTONE',
        factualReferences: [recordId],
        personalInterpretationTh:
          params.recordType === 'BIRTH'
            ? `ต้อนรับบุตรชื่อ${childNpc.name}เข้าสู่ครอบครัว`
            : `จดทะเบียนรับ${childNpc.name}เป็นบุตรบุญธรรมอย่างถูกต้อง`,
        emotionalSignificance: 92,
        valence: 'POSITIVE',
        relevanceTags: ['family_milestone', params.recordType.toLowerCase()],
        retentionPolicy: 'SIGNIFICANT',
      });
    }

    // Initialize default parenting profile (child always develops independent interests!)
    rel.parentingByChildId[childNpc.id] = {
      childCharacterId: childNpc.id,
      guardianIds: [...uniqueParents],
      styleId: 'BALANCED_FAMILY_TIME',
      monthlyHouseholdSupportBudget: 20,
      childDevelopedInterests: this.generateIndependentChildInterests(childNpc.id),
      independentGoalTh: 'สำรวจความถนัดและเลือกเส้นทางชีวิตด้วยตนเองเมื่อเติบโต',
      lastUpdatedWorldMonth: wm,
    };

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'FamilyBondRecorded3',
      causalOriginId: recordId,
      worldMonth: wm,
      affectedEntityIds: [...uniqueParents, childNpc.id],
      payload: { recordId, recordType: params.recordType, childCharacterId: childNpc.id },
    });

    return {
      success: true,
      message: `${params.recordType === 'BIRTH' ? 'บันทึกการเกิด' : 'บันทึกการรับบุตรบุญธรรม'}ของ${childNpc.name}เรียบร้อย`,
      childNpc,
      record,
    };
  }

  public static setParentingStyle(
    state: GameState,
    e2: Engine2RuntimeState,
    params: { guardianId: string; childId: string; styleId: ParentingStyleId3; monthlyBudget?: number }
  ): { success: boolean; message: string; profile?: ParentingProfile3 } {
    const rel = this.ensureRelationshipState3(state, e2);
    const wm = getWorldMonth(state);
    const child = this.lookupActor(state, params.childId);
    if (!child || !child.alive) return { success: false, message: 'ไม่พบข้อมูลบุตรที่ยังมีชีวิต' };

    const isGuardian = Object.values(rel.familyBondsById).some(
      (b) =>
        b.fromCharacterId === params.guardianId &&
        b.toCharacterId === params.childId &&
        (b.bondType === 'BIOLOGICAL_PARENT' || b.bondType === 'ADOPTIVE_PARENT' || b.bondType === 'GUARDIAN')
    );
    if (!isGuardian) {
      return { success: false, message: 'เฉพาะผู้ปกครองตาม Family Graph เท่านั้นที่กำหนดแนวทางเลี้ยงดูได้' };
    }

    const existing = rel.parentingByChildId[params.childId] || {
      childCharacterId: params.childId,
      guardianIds: [params.guardianId],
      styleId: params.styleId,
      monthlyHouseholdSupportBudget: 20,
      childDevelopedInterests: this.generateIndependentChildInterests(params.childId),
      independentGoalTh: 'ค้นหาความถนัดและเส้นทางอาชีพของตนเองอย่างอิสระ',
      lastUpdatedWorldMonth: wm,
    };

    existing.styleId = params.styleId;
    if (params.monthlyBudget !== undefined) {
      existing.monthlyHouseholdSupportBudget = Math.max(0, Math.round(params.monthlyBudget));
    }
    existing.lastUpdatedWorldMonth = wm;
    rel.parentingByChildId[params.childId] = existing;

    // Parenting NEVER grants free Divine Blessing, Awakening, or Mastery!
    return {
      success: true,
      message: `ปรับแนวทางการเลี้ยงดูของ${child.name}เป็น ${params.styleId} แล้ว (บุตรยังคงพัฒนาความสนใจอิสระของตนเอง)`,
      profile: existing,
    };
  }

  public static wouldCreateFamilyCycle(
    rel: RelationshipRuntimeState3,
    proposedParentId: string,
    proposedChildId: string
  ): boolean {
    if (proposedParentId === proposedChildId) return true;
    // Check if proposedParentId is already reachable as a descendant of proposedChildId
    const visited = new Set<string>();
    const stack = [proposedChildId];
    while (stack.length > 0) {
      const curr = stack.pop()!;
      if (curr === proposedParentId) return true;
      if (visited.has(curr)) continue;
      visited.add(curr);
      for (const b of Object.values(rel.familyBondsById)) {
        if (
          b.fromCharacterId === curr &&
          (b.bondType === 'BIOLOGICAL_PARENT' || b.bondType === 'ADOPTIVE_PARENT')
        ) {
          stack.push(b.toCharacterId);
        }
      }
    }
    return false;
  }

  public static validateFamilyGraph3(rel: RelationshipRuntimeState3): {
    valid: boolean;
    cycleDetected: boolean;
    errors: string[];
  } {
    const errors: string[] = [];
    let cycleDetected = false;

    const adj: Record<string, string[]> = {};
    const nodes = new Set<string>();

    for (const b of Object.values(rel.familyBondsById)) {
      if (b.fromCharacterId === b.toCharacterId) {
        errors.push(`Self family bond detected on ${b.fromCharacterId}`);
        cycleDetected = true;
      }
      if (b.bondType === 'BIOLOGICAL_PARENT' || b.bondType === 'ADOPTIVE_PARENT') {
        nodes.add(b.fromCharacterId);
        nodes.add(b.toCharacterId);
        if (!adj[b.fromCharacterId]) adj[b.fromCharacterId] = [];
        adj[b.fromCharacterId].push(b.toCharacterId);
      }
    }

    // 3-color DFS cycle check on parent -> child directed graph
    const color: Record<string, 0 | 1 | 2> = {};
    const dfs = (u: string) => {
      color[u] = 1;
      for (const v of adj[u] || []) {
        if (color[v] === 1) {
          cycleDetected = true;
          errors.push(`Family Graph cycle detected involving ${u} -> ${v}`);
        } else if (!color[v]) {
          dfs(v);
        }
      }
      color[u] = 2;
    };
    for (const n of nodes) {
      if (!color[n]) dfs(n);
    }

    return { valid: errors.length === 0, cycleDetected, errors };
  }

  // =========================================================================
  // 8. SOCIAL COMMITMENTS (Section 24 — Single Resolution Guard!)
  // =========================================================================

  public static createCommitment(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      initiatorId: string;
      counterpartyId: string;
      commitmentType: SocialCommitmentType3;
      titleTh: string;
      templateId?: string;
      originRecordId: string;
      dueInMonths?: number;
      requiredMoney?: number;
      isRoutineAutoAllowed?: boolean;
    }
  ): { success: boolean; message: string; commitment?: SocialCommitmentRecord3 } {
    const rel = this.ensureRelationshipState3(state, e2);
    const wm = getWorldMonth(state);
    if (params.initiatorId === params.counterpartyId) {
      return { success: false, message: 'ไม่สามารถสร้างคำสัญญากับตนเองได้' };
    }
    const a = this.lookupActor(state, params.initiatorId);
    const b = this.lookupActor(state, params.counterpartyId);
    if (!a || !b || !a.alive || !b.alive) {
      return { success: false, message: 'ผู้ทำสัญญาต้องมีตัวตนและยังมีชีวิตอยู่' };
    }

    const template = params.templateId
      ? SOCIAL_COMMITMENT_TEMPLATES_30.find((t) => t.templateId === params.templateId)
      : undefined;

    const cmtId = `cmt3_${rel.nextSequence++}`;
    const cmt: SocialCommitmentRecord3 = {
      commitmentId: cmtId,
      templateId: template?.templateId,
      participantIds: [a.id, b.id],
      initiatorId: a.id,
      commitmentType: params.commitmentType,
      titleTh: params.titleTh || template?.titleTh || 'ข้อตกลงความร่วมมือ',
      originRecordId: params.originRecordId,
      agreedWorldMonth: wm,
      dueWorldMonth: wm + Math.max(1, params.dueInMonths ?? template?.defaultDurationMonths ?? 4),
      requiredResources: { money: params.requiredMoney ?? 0, timeMonths: 1 },
      requiredActions: ['ดำเนินการตามเงื่อนไขที่ตกลงกันจริง'],
      amendmentRulesTh: 'สามารถแจ้งล่วงหน้าเพื่อปรับเวลาหรือยกเลิกด้วยความยินยอมของทั้งสองฝ่าย',
      currentStatus: 'ACCEPTED',
      isRoutineAutoAllowed: params.isRoutineAutoAllowed ?? template?.isRoutineAutoAllowed ?? true,
      resolutionRecordIds: [],
    };
    rel.commitmentsById[cmtId] = cmt;

    const eAB = this.ensureDirectedEdge(rel, a.id, b.id, wm)!;
    const eBA = this.ensureDirectedEdge(rel, b.id, a.id, wm)!;
    eAB.activeCommitmentIds.push(cmtId);
    eBA.activeCommitmentIds.push(cmtId);

    this.recordPersonalMemory(state, rel, {
      ownerCharacterId: b.id,
      subjectCharacterIds: [a.id],
      sourceEventId: cmtId,
      memoryType: 'PROMISE',
      factualReferences: [cmtId, params.originRecordId],
      personalInterpretationTh: `ตกลงคำสัญญา "${cmt.titleTh}" กับ${a.name}`,
      emotionalSignificance: 48,
      valence: 'NEUTRAL',
      relevanceTags: ['commitment', params.commitmentType.toLowerCase()],
      retentionPolicy: 'ACTIVE',
    });

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'SocialCommitmentUpdated3',
      causalOriginId: cmtId,
      worldMonth: wm,
      affectedEntityIds: [a.id, b.id],
      payload: { commitmentId: cmtId, status: cmt.currentStatus },
    });

    return { success: true, message: `บันทึกคำสัญญา "${cmt.titleTh}" เรียบร้อย`, commitment: cmt };
  }

  public static resolveCommitment(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      commitmentId: string;
      outcome: 'FULFILLED' | 'PARTIALLY_FULFILLED' | 'RENEGOTIATED' | 'CANCELLED' | 'BROKEN' | 'EXPIRED';
      advancedNoticeGiven?: boolean;
      summaryTh?: string;
    }
  ): { success: boolean; message: string; commitment?: SocialCommitmentRecord3 } {
    const rel = this.ensureRelationshipState3(state, e2);
    const wm = getWorldMonth(state);
    const cmt = rel.commitmentsById[params.commitmentId];
    if (!cmt) return { success: false, message: 'ไม่พบคำสัญญาที่ระบุ' };

    // Strict Single-Resolution Guard (TEST 46!)
    const terminalStatuses = new Set(['FULFILLED', 'PARTIALLY_FULFILLED', 'CANCELLED', 'BROKEN', 'EXPIRED']);
    if (terminalStatuses.has(cmt.currentStatus)) {
      return { success: false, message: 'คำสัญญานี้ได้รับการปิดผลไปแล้ว ไม่สามารถให้รางวัลหรือลงโทษซ้ำได้' };
    }

    const resId = `cmt_res_${rel.nextSequence++}`;
    cmt.currentStatus = params.outcome;
    cmt.resolvedWorldMonth = wm;
    cmt.resolutionRecordIds.push(resId);
    cmt.resolutionSummaryTh = params.summaryTh || `สรุปสถานะคำสัญญา: ${params.outcome}`;

    const template = cmt.templateId
      ? SOCIAL_COMMITMENT_TEMPLATES_30.find((t) => t.templateId === cmt.templateId)
      : undefined;

    const [pA, pB] = cmt.participantIds;
    const eBA = this.ensureDirectedEdge(rel, pB, pA, wm);
    const eAB = this.ensureDirectedEdge(rel, pA, pB, wm);

    if (eAB) eAB.activeCommitmentIds = eAB.activeCommitmentIds.filter((id) => id !== cmt.commitmentId);
    if (eBA) eBA.activeCommitmentIds = eBA.activeCommitmentIds.filter((id) => id !== cmt.commitmentId);

    if (eBA) {
      const trustGain = template?.trustGainOnFulfill ?? 7;
      const baseTrustLoss = template?.trustLossOnBreak ?? 7;
      if (params.outcome === 'FULFILLED') {
        eBA.trust = round2(eBA.trust + trustGain);
        eBA.respect = round2(eBA.respect + Math.round(trustGain * 0.6));
        this.recordPersonalMemory(state, rel, {
          ownerCharacterId: pB,
          subjectCharacterIds: [pA],
          sourceEventId: resId,
          memoryType: 'FULFILLED_COMMITMENT',
          factualReferences: [cmt.commitmentId, resId],
          personalInterpretationTh: `รักษาคำสัญญา "${cmt.titleTh}" ได้ตามที่ตกลงไว้ จึงยิ่งเพิ่มความไว้วางใจ`,
          emotionalSignificance: 68,
          valence: 'POSITIVE',
          relevanceTags: ['trust', 'fulfilled_commitment'],
          retentionPolicy: 'SIGNIFICANT',
        });
      } else if (params.outcome === 'PARTIALLY_FULFILLED') {
        eBA.trust = round2(eBA.trust + 2);
      } else if (params.outcome === 'BROKEN') {
        // Section 24: Breaking once should be proportional (not instant destroy of lifelong bond!)
        const historyBuffer = eBA.familiarity >= 70 && eBA.trust >= 70 ? 0.65 : 1.0;
        const noticeMitigation = params.advancedNoticeGiven ? 0.5 : 1.0;
        const actualLoss = round2(Math.min(14, baseTrustLoss * historyBuffer * noticeMitigation));
        eBA.trust = round2(eBA.trust - actualLoss);
        eBA.unresolvedConflict = round2(eBA.unresolvedConflict + Math.round(actualLoss * 1.1));

        this.recordPersonalMemory(state, rel, {
          ownerCharacterId: pB,
          subjectCharacterIds: [pA],
          sourceEventId: resId,
          memoryType: 'BROKEN_COMMITMENT',
          factualReferences: [cmt.commitmentId, resId],
          personalInterpretationTh: `ผิดคำสัญญา "${cmt.titleTh}"${params.advancedNoticeGiven ? ' แม้จะแจ้งล่วงหน้าแต่ก็ยังน่าผิดหวัง' : ' โดยไม่มีการแจ้งล่วงหน้า'}`,
          emotionalSignificance: 70,
          valence: 'NEGATIVE',
          relevanceTags: ['broken_commitment', 'trust_loss'],
          retentionPolicy: 'SIGNIFICANT',
        });

        // Open traceable conflict if loss is material and no notice
        if (!params.advancedNoticeGiven && actualLoss >= 5) {
          this.recordConflict(state, e2, {
            actorAId: pA,
            actorBId: pB,
            issueType: 'BROKEN_COMMITMENT',
            originRecordId: resId,
            summaryTh: `ความตึงเครียดจากการผิดคำสัญญา "${cmt.titleTh}"`,
            severity: Math.min(55, Math.round(actualLoss * 4)),
            affectedCommitmentId: cmt.commitmentId,
          });
        }
      }
    }

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'SocialCommitmentUpdated3',
      causalOriginId: resId,
      worldMonth: wm,
      affectedEntityIds: cmt.participantIds,
      payload: { commitmentId: cmt.commitmentId, status: cmt.currentStatus },
    });

    return { success: true, message: cmt.resolutionSummaryTh, commitment: cmt };
  }

  // =========================================================================
  // 9. CONFLICT & RECONCILIATION (Sections 26 & 27 — History Never Erased!)
  // =========================================================================

  public static recordConflict(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      actorAId: string;
      actorBId: string;
      issueType: ConflictIssueType3;
      originRecordId: string;
      summaryTh: string;
      severity: number;
      affectedCommitmentId?: string;
    }
  ): { success: boolean; message: string; conflict?: ConflictRecord3 } {
    const rel = this.ensureRelationshipState3(state, e2);
    const wm = getWorldMonth(state);
    if (!params.originRecordId) {
      return { success: false, message: 'ความขัดแย้งต้องมี Origin Record ที่ตรวจสอบได้จริง' };
    }
    const [pA, pB] = makeCanonicalPairKey(params.actorAId, params.actorBId);
    const a = this.lookupActor(state, pA);
    const b = this.lookupActor(state, pB);
    if (!a || !b) return { success: false, message: 'ไม่พบตัวละครที่เกี่ยวข้องในความขัดแย้ง' };

    const conflictId = `cnf3_${rel.nextSequence++}`;
    const sev = round2(clamp(params.severity, 5, 95));
    const conflict: ConflictRecord3 = {
      conflictId,
      participantIds: [pA, pB],
      originRecordIds: [params.originRecordId],
      issueType: params.issueType,
      summaryTh: params.summaryTh,
      knownFacts: [params.summaryTh],
      personalInterpretations: {
        [pA]: `${a.name} มองว่าสถานการณ์จาก ${params.summaryTh} เกิดจากมุมมองและข้อจำกัดที่ต่างกัน`,
        [pB]: `${b.name} รู้สึกได้รับผลกระทบจาก ${params.summaryTh} และต้องการความชัดเจน`,
      },
      affectedCommitments: params.affectedCommitmentId ? [params.affectedCommitmentId] : [],
      unresolvedIssues: [params.summaryTh],
      severity: sev,
      openedWorldMonth: wm,
      status: 'OPEN',
      resolutionRecordIds: [],
    };
    rel.conflictsById[conflictId] = conflict;

    const eAB = this.ensureDirectedEdge(rel, pA, pB, wm);
    const eBA = this.ensureDirectedEdge(rel, pB, pA, wm);
    if (eAB) eAB.unresolvedConflict = round2(clamp(eAB.unresolvedConflict + sev * 0.45, 0, 100));
    if (eBA) eBA.unresolvedConflict = round2(clamp(eBA.unresolvedConflict + sev * 0.6, 0, 100));

    // Update both participants' emotional states in response to real conflict (never mutates personality traits!)
    for (const cid of [pA, pB]) {
      const emo = this.ensureEmotionalState(rel, cid, wm);
      emo.disappointment = round2(clamp(emo.disappointment + sev * 0.35, 0, 100));
      emo.anxiety = round2(clamp(emo.anxiety + sev * 0.25, 0, 100));
      emo.sadness = round2(clamp(emo.sadness + sev * 0.2, 0, 100));
      emo.feelingSupported = round2(clamp(emo.feelingSupported - sev * 0.2, 0, 100));
      emo.dominantEmotionTh = sev >= 60 ? 'ผิดหวังและตึงเครียด' : 'ไม่สบายใจ';
      emo.lastEventSourceId = conflictId;
      emo.lastUpdatedWorldMonth = wm;
    }

    this.recordPersonalMemory(state, rel, {
      ownerCharacterId: pB,
      subjectCharacterIds: [pA],
      sourceEventId: conflictId,
      memoryType: 'CONFLICT',
      factualReferences: [conflictId, params.originRecordId],
      personalInterpretationTh: params.summaryTh,
      emotionalSignificance: Math.max(45, sev),
      valence: 'NEGATIVE',
      relevanceTags: ['conflict', params.issueType.toLowerCase()],
      retentionPolicy: 'SIGNIFICANT',
    });

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'RelationshipConflictOpened3',
      causalOriginId: params.originRecordId,
      worldMonth: wm,
      affectedEntityIds: [pA, pB],
      payload: { conflictId, issueType: params.issueType, severity: sev },
    });

    return { success: true, message: `บันทึกความขัดแย้ง "${params.summaryTh}" เรียบร้อย`, conflict };
  }

  public static attemptReconciliation(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      conflictId: string;
      initiatorId: string;
      approachType: ReconciliationRecord3['approachType'];
      correctiveActionRecordId?: string;
    }
  ): { success: boolean; message: string; reconciliation?: ReconciliationRecord3; conflict?: ConflictRecord3 } {
    const rel = this.ensureRelationshipState3(state, e2);
    const wm = getWorldMonth(state);
    const conflict = rel.conflictsById[params.conflictId];
    if (!conflict) return { success: false, message: 'ไม่พบประวัติความขัดแย้งที่ระบุ' };
    if (conflict.status === 'RECONCILED' || conflict.status === 'RELATIONSHIP_ENDED') {
      return { success: false, message: 'ความขัดแย้งนี้ได้ข้อสรุปไปแล้ว' };
    }

    const responderId = conflict.participantIds[0] === params.initiatorId
      ? conflict.participantIds[1]
      : conflict.participantIds[0];
    const responder = this.lookupActor(state, responderId);
    if (!responder || !responder.alive) {
      return { success: false, message: 'ไม่สามารถปรับความเข้าใจกับบุคคลที่ไม่ได้มีชีวิตอยู่ได้' };
    }

    const recBound = this.ensureBoundaryProfile(rel, responderId, responder.race);
    const edgeR2I = this.ensureDirectedEdge(rel, responderId, params.initiatorId, wm)!;
    const edgeI2R = this.ensureDirectedEdge(rel, params.initiatorId, responderId, wm)!;

    const recId = `rec3_${rel.nextSequence++}`;
    let outcome: ReconciliationRecord3['outcome'] = 'PARTIAL_PROGRESS';
    let summaryTh = '';

    if (params.approachType === 'END_RELATIONSHIP') {
      outcome = 'RELATIONSHIP_ENDED';
      conflict.status = 'RELATIONSHIP_ENDED';
      edgeI2R.friendshipStage = 'FORMER_FRIEND';
      edgeR2I.friendshipStage = 'FORMER_FRIEND';
      summaryTh = 'ตกลงยุติความสัมพันธ์โดยยังคงรักษาบันทึกประวัติจริงไว้ครบถ้วน';
    } else if (params.approachType === 'MAINTAIN_DISTANCE') {
      outcome = 'DISTANCE_SET';
      conflict.status = 'DISTANCE_MAINTAINED';
      edgeR2I.unresolvedConflict = round2(edgeR2I.unresolvedConflict * 0.7);
      summaryTh = 'เลือกเว้นระยะห่างอย่างให้เกียรติกันเพื่อลดความตึงเครียด';
    } else if (recBound.permanentBoundariesByTargetId[params.initiatorId]?.boundaryType === 'NO_CONTACT') {
      outcome = 'DECLINED_RECONCILIATION';
      summaryTh = `${responder.name} ยังคงยืนยันขอบเขตไม่ต้องการคืนดีในขณะนี้`;
    } else {
      // Section 27: Single apology alone NEVER wipes severe conflict automatically!
      const isSevere = conflict.severity >= 45;
      const hasCorrectiveAction = Boolean(params.correctiveActionRecordId) || params.approachType === 'RESTITUTION' || params.approachType === 'ADJUST_AGREEMENT';
      const cog = e2.npcCognitionById[responderId];
      const agreeableness = cog?.baseTraits?.compassion ?? 55;
      const willingness = edgeR2I.trust * 0.45 + agreeableness * 0.35 + (hasCorrectiveAction ? 20 : 0) - conflict.severity * 0.4;

      if (params.approachType === 'APOLOGIZE' && isSevere && !hasCorrectiveAction) {
        outcome = 'PARTIAL_PROGRESS';
        conflict.status = 'COOLING_OFF';
        conflict.severity = round2(Math.max(15, conflict.severity - 14));
        edgeR2I.unresolvedConflict = round2(Math.max(10, edgeR2I.unresolvedConflict - 12));
        summaryTh = `${responder.name} รับฟังคำขอโทษแล้ว แต่ความขัดแย้งระดับนี้ยังต้องอาศัยการแก้ไขที่เป็นรูปธรรมและเวลา`;
      } else if (willingness >= 36) {
        outcome = 'RECONCILED';
        conflict.status = 'RECONCILED';
        conflict.unresolvedIssues = [];
        edgeR2I.unresolvedConflict = round2(Math.max(0, edgeR2I.unresolvedConflict - 35));
        edgeI2R.unresolvedConflict = round2(Math.max(0, edgeI2R.unresolvedConflict - 35));
        edgeR2I.trust = round2(edgeR2I.trust + 5);
        summaryTh = `${responder.name} ตอบรับการปรับความเข้าใจและกลับมาพูดคุยกันได้ โดยยังคงเก็บบันทึกบทเรียนในอดีตไว้`;
      } else {
        outcome = 'DECLINED_RECONCILIATION';
        conflict.status = 'COOLING_OFF';
        summaryTh = `${responder.name} ยังไม่พร้อมคืนดีในตอนนี้และขอใช้เวลาทบทวนด้วยตนเอง`;
      }
    }

    const reconciliation: ReconciliationRecord3 = {
      reconciliationId: recId,
      conflictId: conflict.conflictId,
      initiatorId: params.initiatorId,
      responderId,
      approachType: params.approachType,
      correctiveActionRecordId: params.correctiveActionRecordId,
      outcome,
      worldMonth: wm,
      summaryTh,
    };
    rel.reconciliationsById[recId] = reconciliation;
    conflict.resolutionRecordIds.push(recId); // Historical ConflictRecord3 is ALWAYS preserved!

    this.recordPersonalMemory(state, rel, {
      ownerCharacterId: responderId,
      subjectCharacterIds: [params.initiatorId],
      sourceEventId: recId,
      memoryType: 'RECONCILIATION',
      factualReferences: [conflict.conflictId, recId],
      personalInterpretationTh: summaryTh,
      emotionalSignificance: 65,
      valence: outcome === 'RECONCILED' ? 'POSITIVE' : 'MIXED',
      relevanceTags: ['reconciliation', outcome.toLowerCase()],
      retentionPolicy: 'SIGNIFICANT',
    });

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'RelationshipReconciled3',
      causalOriginId: recId,
      worldMonth: wm,
      affectedEntityIds: conflict.participantIds,
      payload: { conflictId: conflict.conflictId, outcome },
    });

    return { success: true, message: summaryTh, reconciliation, conflict };
  }

  // =========================================================================
  // 10. MENTORSHIP, PROFESSIONAL PARTNERSHIPS, RIVALRY & SPARSE SOCIAL CIRCLES (Sections 29-32)
  // =========================================================================

  public static establishMentorship(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      mentorId: string;
      studentId: string;
      subjectId: string;
      subjectNameTh: string;
      learningGoalsTh: string;
    }
  ): { success: boolean; message: string; mentorship?: MentorshipRecord3 } {
    const rel = this.ensureRelationshipState3(state, e2);
    const wm = getWorldMonth(state);
    if (params.mentorId === params.studentId) {
      return { success: false, message: 'ไม่สามารถเป็นอาจารย์ของตนเองได้' };
    }
    const mentor = this.lookupActor(state, params.mentorId);
    const student = this.lookupActor(state, params.studentId);
    if (!mentor || !student || !mentor.alive || !student.alive) {
      return { success: false, message: 'อาจารย์และลูกศิษย์ต้องมีตัวตนและยังมีชีวิตอยู่' };
    }

    // Verify Mentor REALLY possesses verifiable knowledge/skill (Section 29, TEST 38!)
    const mentorSkillLevel = this.getVerifiedActorSkillLevel(state, e2, mentor, params.subjectId);
    if (mentorSkillLevel < 25) {
      return {
        success: false,
        message: `${mentor.name} ยังไม่มีความรู้หรือความเชี่ยวชาญจริงเพียงพอในสาขา "${params.subjectNameTh}" (ระดับปัจจุบัน ${mentorSkillLevel})`,
      };
    }

    const mentorshipId = `mnt3_${rel.nextSequence++}`;
    const mentorship: MentorshipRecord3 = {
      mentorshipId,
      mentorId: mentor.id,
      studentId: student.id,
      subjectDefinitionIds: [params.subjectId],
      subjectNameTh: params.subjectNameTh,
      learningGoalsTh: params.learningGoalsTh,
      mentorVerifiedSkillLevel: mentorSkillLevel,
      startWorldMonth: wm,
      agreedActivities: ['ฝึกปฏิบัติพื้นฐานและทบทวนบทเรียนจริงทุกเดือน'],
      knowledgeAccessRulesTh: 'ถ่ายทอดตามความก้าวหน้าจากการฝึกจริง ไม่แจกความเชี่ยวชาญข้ามขั้น',
      progressRecords: [],
      totalSessionsCompleted: 0,
      status: 'ACTIVE',
    };
    rel.mentorshipsById[mentorshipId] = mentorship;

    const eS2M = this.ensureDirectedEdge(rel, student.id, mentor.id, wm)!;
    const eM2S = this.ensureDirectedEdge(rel, mentor.id, student.id, wm)!;
    if (!eS2M.roles.includes('MENTOR')) eS2M.roles.push('MENTOR');
    if (!eM2S.roles.includes('STUDENT')) eM2S.roles.push('STUDENT');
    eS2M.respect = round2(eS2M.respect + 6);

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'MentorshipUpdated3',
      causalOriginId: mentorshipId,
      worldMonth: wm,
      affectedEntityIds: [mentor.id, student.id],
      payload: { mentorshipId, status: 'ACTIVE' },
    });

    return { success: true, message: `ตกลงการเป็นอาจารย์-ลูกศิษย์ในสาขา "${params.subjectNameTh}" เรียบร้อย`, mentorship };
  }

  public static advanceMentorshipSession(
    state: GameState,
    e2: Engine2RuntimeState,
    params: { mentorshipId: string; activityTh: string }
  ): { success: boolean; message: string; skillDelta: number; mentorship?: MentorshipRecord3 } {
    const rel = this.ensureRelationshipState3(state, e2);
    const wm = getWorldMonth(state);
    const m = rel.mentorshipsById[params.mentorshipId];
    if (!m || m.status !== 'ACTIVE') {
      return { success: false, message: 'ไม่พบสัญญาการสอนที่กำลังดำเนินอยู่', skillDelta: 0 };
    }
    const mentor = this.lookupActor(state, m.mentorId);
    const student = this.lookupActor(state, m.studentId);
    if (!mentor || !student || !mentor.alive || !student.alive) {
      m.status = 'ENDED';
      return { success: false, message: 'สถานะตัวละครไม่พร้อมสำหรับการฝึกสอนต่อ', skillDelta: 0 };
    }

    // Gradual bounded skill gain from real practice — NEVER instant mastery!
    const skillDelta = Math.min(4, Math.max(1, Math.round(m.mentorVerifiedSkillLevel / 28)));
    m.totalSessionsCompleted++;
    m.progressRecords.push({
      worldMonth: wm,
      activityTh: params.activityTh,
      skillDelta,
      milestoneReachedTh: m.totalSessionsCompleted >= 6 ? 'ผ่านเกณฑ์พื้นฐานและพร้อมพัฒนาแนวทางของตนเอง' : undefined,
    });
    if (m.progressRecords.length > 20) m.progressRecords.shift();

    if (student.isPlayer) {
      state.character.stats.int = Math.min(999, (state.character.stats.int || 10) + Math.max(1, Math.floor(skillDelta / 2)));
    } else if (student.npc) {
      student.npc.stats.int = Math.min(999, (student.npc.stats.int || 10) + Math.max(1, Math.floor(skillDelta / 2)));
    }

    const eS2M = this.ensureDirectedEdge(rel, student.id, mentor.id, wm)!;
    const eM2S = this.ensureDirectedEdge(rel, mentor.id, student.id, wm)!;
    eS2M.respect = round2(eS2M.respect + 2.5);
    eS2M.professionalConfidence = round2(eS2M.professionalConfidence + 3);
    eM2S.respect = round2(eM2S.respect + 2.5);
    eM2S.professionalConfidence = round2(eM2S.professionalConfidence + 3);

    return {
      success: true,
      message: `${student.name} ฝึกปฏิบัติ "${params.activityTh}" กับ${mentor.name} (+${skillDelta} ความก้าวหน้าจริง)`,
      skillDelta,
      mentorship: m,
    };
  }

  public static formProfessionalPartnership(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      partnerAId: string;
      partnerBId: string;
      sharedObjectiveTh: string;
      roleA: string;
      roleB: string;
      contributionA: number;
      contributionB: number;
      qualificationRecordIds: string[];
      agreementConfirmed: boolean;
    }
  ): { success: boolean; message: string; partnership?: ProfessionalPartnershipRecord3 } {
    const rel = this.ensureRelationshipState3(state, e2);
    const wm = getWorldMonth(state);
    if (!params.agreementConfirmed) {
      return { success: false, message: 'ความร่วมมือทางวิชาชีพต้องมีข้อตกลงที่ยืนยันจากทั้งสองฝ่าย' };
    }
    if (params.partnerAId === params.partnerBId) {
      return { success: false, message: 'ไม่สามารถเป็นหุ้นส่วนกับตนเองได้' };
    }
    const a = this.lookupActor(state, params.partnerAId);
    const b = this.lookupActor(state, params.partnerBId);
    if (!a || !b || !a.alive || !b.alive) {
      return { success: false, message: 'หุ้นส่วนทั้งสองฝ่ายต้องมีตัวตนและยังมีชีวิตอยู่' };
    }
    if (a.ageMonths < 192 || b.ageMonths < 192) {
      return { success: false, message: 'หุ้นส่วนทางวิชาชีพต้องผ่านเกณฑ์อายุตามกฎการทำงาน' };
    }
    if (params.contributionA < 0 || params.contributionB < 0) {
      return { success: false, message: 'เงินลงทุนหรือทรัพยากรร่วมต้องไม่ติดลบ' };
    }

    // Deduct real contributed money if player participates (zero free equity from friendship!)
    if (a.isPlayer && params.contributionA > 0) {
      if ((state.character.stats.money ?? 0) < params.contributionA) {
        return { success: false, message: 'เงินทุนไม่เพียงพอสำหรับสัดส่วนการร่วมทุนตามข้อตกลง' };
      }
      state.character.stats.money -= params.contributionA;
    } else if (b.isPlayer && params.contributionB > 0) {
      if ((state.character.stats.money ?? 0) < params.contributionB) {
        return { success: false, message: 'เงินทุนไม่เพียงพอสำหรับสัดส่วนการร่วมทุนตามข้อตกลง' };
      }
      state.character.stats.money -= params.contributionB;
    }

    const [pA, pB] = makeCanonicalPairKey(a.id, b.id);
    const partnershipId = `ppart3_${rel.nextSequence++}`;
    const agrId = `ppart_agr_${partnershipId}`;
    const partnership: ProfessionalPartnershipRecord3 = {
      partnershipId,
      participantIds: [pA, pB],
      sharedObjectiveTh: params.sharedObjectiveTh,
      qualificationRecordIds: [...params.qualificationRecordIds],
      agreementRecordId: agrId,
      roleAllocationByActorId: { [a.id]: params.roleA, [b.id]: params.roleB },
      contributedResourcesByActorId: { [a.id]: params.contributionA, [b.id]: params.contributionB },
      rightsAndObligationsTh: 'แบ่งสิทธิ์ ผลตอบแทน และความรับผิดชอบตามสัดส่วนข้อตกลงจริง',
      formedWorldMonth: wm,
      status: 'ACTIVE',
      outputPortfolioRecordIds: [],
    };
    rel.partnershipsById[partnershipId] = partnership;

    const eAB = this.ensureDirectedEdge(rel, a.id, b.id, wm)!;
    const eBA = this.ensureDirectedEdge(rel, b.id, a.id, wm)!;
    if (!eAB.roles.includes('PROFESSIONAL_PARTNER')) eAB.roles.push('PROFESSIONAL_PARTNER');
    if (!eBA.roles.includes('PROFESSIONAL_PARTNER')) eBA.roles.push('PROFESSIONAL_PARTNER');
    eAB.professionalConfidence = round2(eAB.professionalConfidence + 8);
    eBA.professionalConfidence = round2(eBA.professionalConfidence + 8);

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'ProfessionalPartnershipFormed3',
      causalOriginId: partnershipId,
      worldMonth: wm,
      affectedEntityIds: [pA, pB],
      payload: { partnershipId, sharedObjectiveTh: params.sharedObjectiveTh },
    });

    return { success: true, message: `ลงนามข้อตกลงหุ้นส่วน "${params.sharedObjectiveTh}" เรียบร้อย`, partnership };
  }

  public static registerContextualRivalry(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      actorAId: string;
      actorBId: string;
      domain: RivalryRecord3['domain'];
      overlappingGoalTh: string;
      originRecordId: string;
    }
  ): { success: boolean; message: string; rivalry?: RivalryRecord3 } {
    const rel = this.ensureRelationshipState3(state, e2);
    const wm = getWorldMonth(state);
    if (params.actorAId === params.actorBId) return { success: false, message: 'ไม่สามารถเป็นคู่แข่งกับตนเองได้' };
    const [pA, pB] = makeCanonicalPairKey(params.actorAId, params.actorBId);

    const rivalryId = `riv3_${rel.nextSequence++}`;
    const rivalry: RivalryRecord3 = {
      rivalryId,
      participantIds: [pA, pB],
      domain: params.domain,
      overlappingGoalTh: params.overlappingGoalTh,
      originRecordId: params.originRecordId,
      startedWorldMonth: wm,
      mutualRespectScore: 55,
      status: 'HEALTHY_COMPETITION',
    };
    rel.rivalriesById[rivalryId] = rivalry;

    // NEVER give free stats to rival NPC!
    const eAB = this.ensureDirectedEdge(rel, pA, pB, wm)!;
    const eBA = this.ensureDirectedEdge(rel, pB, pA, wm)!;
    if (!eAB.roles.includes('RIVAL')) eAB.roles.push('RIVAL');
    if (!eBA.roles.includes('RIVAL')) eBA.roles.push('RIVAL');
    return { success: true, message: `บันทึกการแข่งขันเชิงสร้างสรรค์ด้าน ${params.domain} เรียบร้อย`, rivalry };
  }

  /**
   * Sparse Social Circles (Section 32, TEST 45):
   * Adding members to a circle NEVER auto-creates all-pairs RelationshipEdge3!
   */
  public static createOrJoinSocialCircle(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      circleId?: string;
      archetypeId?: string;
      nameTh?: string;
      actorIds: string[];
      locationId?: string;
    }
  ): { success: boolean; message: string; circle?: SocialCircleRecord3 } {
    const rel = this.ensureRelationshipState3(state, e2);
    const wm = getWorldMonth(state);
    const validIds = Array.from(new Set(params.actorIds)).filter((id) => {
      const a = this.lookupActor(state, id);
      return Boolean(a && a.alive);
    });
    if (validIds.length === 0) return { success: false, message: 'ไม่พบสมาชิกที่ยังมีชีวิต' };

    if (params.circleId && rel.socialCirclesById[params.circleId]) {
      const existing = rel.socialCirclesById[params.circleId];
      for (const id of validIds) {
        if (!existing.memberIds.includes(id)) existing.memberIds.push(id);
      }
      return { success: true, message: `เข้าร่วมกลุ่ม "${existing.nameTh}" เรียบร้อย`, circle: existing };
    }

    const archetype =
      SOCIAL_CIRCLE_ARCHETYPES_24.find((c) => c.archetypeId === params.archetypeId) ||
      SOCIAL_CIRCLE_ARCHETYPES_24[0];

    const worldType = getWorldType(state);
    if (archetype.requiresPostFirstGate && worldType === 'hunter' && !state.world?.firstGateOpened && wm < 144) {
      return { success: false, message: 'กลุ่มยุคเกตยังไม่เปิดก่อนเหตุการณ์ First Gate' };
    }

    const circleId = `circ3_${rel.nextSequence++}`;
    const firstActor = this.lookupActor(state, validIds[0])!;
    const circle: SocialCircleRecord3 = {
      circleId,
      archetypeId: archetype.archetypeId,
      nameTh: params.nameTh || archetype.titleTh,
      circleType: archetype.circleType,
      locationId: params.locationId || firstActor.location,
      memberIds: [...validIds],
      sharedInterests: [...archetype.defaultInterests],
      originRecordIds: [`circ_origin_${wm}`],
      activityHistory: [],
      activeCommitments: [],
      membershipRulesTh: archetype.membershipRulesTh,
      lifecycleStatus: 'ACTIVE',
      createdWorldMonth: wm,
    };
    rel.socialCirclesById[circleId] = circle;

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'SocialCircleUpdated3',
      causalOriginId: circleId,
      worldMonth: wm,
      affectedEntityIds: validIds,
      payload: { circleId, memberCount: validIds.length },
    });

    return { success: true, message: `จัดตั้งกลุ่มสังคม "${circle.nameTh}" เรียบร้อย`, circle };
  }

  // =========================================================================
  // 11. KNOWLEDGE VS RUMORS (Section 34, TEST 21, CASE C)
  // =========================================================================

  public static propagateSocialInfo(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      originSourceId: string;
      receiverId: string;
      subjectCharacterId: string;
      claimType: string;
      claimSummaryTh: string;
      layer: SocialInformationLayer3;
      reliabilityScore?: number;
    }
  ): { success: boolean; message: string; rumor?: SocialRumorRecord3 } {
    const rel = this.ensureRelationshipState3(state, e2);
    const wm = getWorldMonth(state);
    const receiver = this.lookupActor(state, params.receiverId);
    if (!receiver || !receiver.alive) {
      return { success: false, message: 'ผู้รับข้อมูลต้องมีตัวตนและยังมีชีวิตอยู่' };
    }

    // NEVER expose hidden stats or mutate World Truth / Family Graph / Marriage / Ownership!
    if (params.claimType === 'hidden_potential' || params.claimType === 'hidden_thoughts') {
      return { success: false, message: 'ไม่อนุญาตให้ส่งต่อข้อมูลลับภายในที่ไม่มีช่องทางรับรู้จริง' };
    }

    const rumorId = `sinfo3_${rel.nextSequence++}`;
    const isRumor = params.layer === 'UNVERIFIED_RUMOR' || params.layer === 'SECOND_HAND_INFORMATION';
    const reliability = clamp(params.reliabilityScore ?? (isRumor ? 0.35 : 0.92), 0.05, 1);

    const record: SocialRumorRecord3 = {
      rumorId,
      subjectCharacterId: params.subjectCharacterId,
      claimType: params.claimType,
      claimSummaryTh: params.claimSummaryTh,
      layer: params.layer,
      originSourceId: params.originSourceId,
      holderCharacterIds: [params.receiverId],
      reliabilityScore: reliability,
      verifiedAgainstWorldTruth: params.layer === 'CONFIRMED_FACT' ? true : null,
      createdWorldMonth: wm,
    };
    rel.rumorsById[rumorId] = record;

    // Update receiver's edge knownInformationRefs (only for receiver, NEVER broadcast to all NPCs!)
    if (params.receiverId !== params.subjectCharacterId) {
      const edge = this.ensureDirectedEdge(rel, params.receiverId, params.subjectCharacterId, wm);
      if (edge) {
        edge.knownInformationRefs.unshift(rumorId);
        if (edge.knownInformationRefs.length > 20) edge.knownInformationRefs.length = 20;
        // Temporary belief impact scaled by reliability (never alters World Truth!)
        if (isRumor && reliability < 0.5) {
          edge.trust = round2(edge.trust - 1.5);
        }
      }
    }

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'SocialRumorRecorded3',
      causalOriginId: rumorId,
      worldMonth: wm,
      affectedEntityIds: [params.receiverId, params.subjectCharacterId],
      payload: { rumorId, layer: params.layer, isRumor },
    });

    return {
      success: true,
      message: isRumor
        ? `บันทึกข่าวลือ "${params.claimSummaryTh}" เฉพาะผู้รับข้อมูล (ไม่เปลี่ยนแปลงความจริงของโลก)`
        : `บันทึกข้อเท็จจริงที่ยืนยันแล้ว "${params.claimSummaryTh}"`,
      rumor: record,
    };
  }

  // =========================================================================
  // 12. MONTHLY SOCIAL TICK — SINGLE KERNEL, BOUNDED LOD, IDEMPOTENT (Sections 35, 36, 50, 51, 61)
  // =========================================================================

  public static processMonthlyRelationshipTick3(
    state: GameState,
    e2: Engine2RuntimeState
  ): {
    processed: boolean;
    autonomousInteractions: number;
    archivedMemoriesCount: number;
    expiredCommitments: number;
  } {
    const rel = this.ensureRelationshipState3(state, e2);
    const wm = getWorldMonth(state);

    // Strict idempotency guard: NEVER double-tick or run during Blocking Popup pause!
    if (rel.lastProcessedWorldMonth >= wm) {
      return { processed: false, autonomousInteractions: 0, archivedMemoriesCount: 0, expiredCommitments: 0 };
    }
    rel.lastProcessedWorldMonth = wm;

    const playerId = getPlayerCharacterId(state);

    // 1. Synchronize Deceased NPCs (Section 36 — dead NPCs never start actions, close commitments, preserve memories)
    this.reconcileDeceasedCharacters(state, rel, wm);

    // 2. Emotional Decay toward baseline (Section 7 — temporary state decays naturally, never mutates personality!)
    for (const emo of Object.values(rel.emotionsByCharacterId)) {
      if (wm - emo.lastUpdatedWorldMonth >= 1) {
        emo.joy = round2(emo.joy + (50 - emo.joy) * 0.12);
        emo.pride = round2(emo.pride + (45 - emo.pride) * 0.1);
        emo.excitement = round2(emo.excitement + (40 - emo.excitement) * 0.18);
        emo.anxiety = round2(emo.anxiety + (20 - emo.anxiety) * 0.15);
        emo.disappointment = round2(emo.disappointment + (15 - emo.disappointment) * 0.15);
        emo.sadness = round2(emo.sadness + (15 - emo.sadness) * 0.1);
        emo.loneliness = round2(emo.loneliness + (25 - emo.loneliness) * 0.08);
        emo.insecurity = round2(emo.insecurity + (20 - emo.insecurity) * 0.12);
        emo.lastUpdatedWorldMonth = wm;
      }
    }

    // 3. Gentle Non-Grindy Relationship Decay (Section 13 & 40, TEST 50)
    // NEVER penalize severely for 1 month without talking! Only gentle familiarity drift after exceeding contact expectation.
    for (const edge of Object.values(rel.edgesByKey)) {
      const monthsSince = wm - edge.lastInteractionMonth;
      const graceMonths = Math.max(edge.contactExpectationMonths, edge.attachment >= 60 ? 18 : 9);
      if (monthsSince > graceMonths && wm % 3 === 0) {
        const sub = this.lookupActor(state, edge.subjectCharacterId);
        const tgt = this.lookupActor(state, edge.targetCharacterId);
        if (sub?.alive && tgt?.alive) {
          const decayRate = edge.attachment >= 65 ? 0.35 : 0.75;
          edge.familiarity = round2(Math.max(10, edge.familiarity - decayRate));
          if (monthsSince >= 30 && edge.friendshipStage === 'CLOSE_FRIEND') {
            edge.friendshipStage = 'DISTANT_FRIEND';
          }
        }
      }
    }

    // 4. Active Social Focus Routine Automation (Section 41 — NEVER accepts romance/marriage/parenthood for player!)
    this.processSocialFocusRoutine(state, e2, rel, playerId, wm);

    // 5. Commitment Due-Date Check & Routine Auto-Fulfillment (Section 24)
    let expiredCommitments = 0;
    for (const cmt of Object.values(rel.commitmentsById)) {
      if (cmt.currentStatus === 'ACCEPTED' || cmt.currentStatus === 'IN_PROGRESS') {
        if (cmt.dueWorldMonth !== undefined && wm >= cmt.dueWorldMonth) {
          if (cmt.isRoutineAutoAllowed) {
            this.resolveCommitment(state, e2, {
              commitmentId: cmt.commitmentId,
              outcome: 'FULFILLED',
              summaryTh: `ดำเนินข้อตกลงประจำ "${cmt.titleTh}" สำเร็จตามแผนที่อนุมัติไว้`,
            });
          } else {
            this.resolveCommitment(state, e2, {
              commitmentId: cmt.commitmentId,
              outcome: 'EXPIRED',
              summaryTh: `ข้อตกลง "${cmt.titleTh}" สิ้นสุดระยะเวลาตามกำหนด`,
            });
            expiredCommitments++;
          }
        }
      }
    }

    // 6. Bounded Autonomous NPC-to-NPC Social Simulation (Section 35 & 50 — O(1) bounded work budget!)
    const autonomousInteractions = this.runBoundedAutonomousNpcSocialStep(state, e2, rel, wm);

    // 7. Memory Retention & Historical Archiving (Section 51 — keeps 1,000-year save size compact!)
    const archivedMemoriesCount = this.archiveRoutineMemoriesIfNeeded(rel, wm);

    // 8. Prune old expired/completed proposals & cap trace buffer
    this.pruneBoundedBuffers(rel, wm);

    return {
      processed: true,
      autonomousInteractions,
      archivedMemoriesCount,
      expiredCommitments,
    };
  }

  private static processSocialFocusRoutine(
    state: GameState,
    _e2: Engine2RuntimeState,
    rel: RelationshipRuntimeState3,
    playerId: string,
    wm: number
  ): void {
    if (rel.activeSocialFocus === 'NONE' || rel.activeSocialFocus === 'SOLO_PERSONAL_TIME') return;
    if (wm % 2 !== 0) return; // Gentle cadence

    const playerEdges = Object.values(rel.edgesByKey).filter(
      (e) => e.subjectCharacterId === playerId && this.lookupActor(state, e.targetCharacterId)?.alive
    );
    if (playerEdges.length === 0) return;

    let candidates = playerEdges;
    if (rel.activeSocialFocus === 'FAMILY_TIME' || rel.activeSocialFocus === 'PARENTING_ACTIVITIES') {
      candidates = playerEdges.filter((e) => e.roles.includes('FAMILY') || e.roles.includes('SPOUSE'));
    } else if (rel.activeSocialFocus === 'MAINTAIN_FRIENDSHIPS') {
      candidates = playerEdges.filter((e) => e.roles.includes('FRIEND') || e.friendshipStage !== 'STRANGER');
    } else if (rel.activeSocialFocus === 'PROFESSIONAL_NETWORK') {
      candidates = playerEdges.filter((e) => e.roles.includes('COLLEAGUE') || e.roles.includes('PROFESSIONAL_PARTNER'));
    } else if (rel.activeSocialFocus === 'LEARN_FROM_MENTOR') {
      candidates = playerEdges.filter((e) => e.roles.includes('MENTOR'));
    }

    const picked = candidates.slice(0, 2);
    for (const e of picked) {
      e.familiarity = round2(e.familiarity + 1.2);
      e.lastInteractionMonth = wm;
      const rev = rel.edgesByKey[makeDirectedEdgeKey(e.targetCharacterId, playerId)];
      if (rev) {
        rev.familiarity = round2(rev.familiarity + 1.0);
        rev.lastInteractionMonth = wm;
      }
    }
  }

  private static runBoundedAutonomousNpcSocialStep(
    state: GameState,
    e2: Engine2RuntimeState,
    rel: RelationshipRuntimeState3,
    wm: number
  ): number {
    const aliveNpcs = state.npcs.filter((n) => n.alive && !n.isDead);
    if (aliveNpcs.length < 2) return 0;

    // Strictly bounded work budget: at most 2 NPC-to-NPC social pairs per month (never O(N^2)!)
    const budget = Math.min(2, Math.floor(aliveNpcs.length / 2));
    let interactionsDone = 0;

    for (let i = 0; i < budget; i++) {
      const idxA = Math.floor(deterministicHashUnit(`autonpc_a_${wm}_${i}_${aliveNpcs.length}`) * aliveNpcs.length);
      const npcA = aliveNpcs[idxA];
      // Find another alive NPC in the same location with appropriate age peer range
      const sameLocPeers = aliveNpcs.filter(
        (n) =>
          n.id !== npcA.id &&
          n.location === npcA.location &&
          Math.abs(n.ageMonths - npcA.ageMonths) <= 144
      );
      if (sameLocPeers.length === 0) continue;

      const idxB = Math.floor(deterministicHashUnit(`autonpc_b_${wm}_${i}_${npcA.id}`) * sameLocPeers.length);
      const npcB = sameLocPeers[idxB];

      const res = this.executeSocialInteraction(state, e2, {
        actorId: npcA.id,
        targetId: npcB.id,
        archetypeId: npcA.ageMonths < 144 ? 'sact_21_childhood_play_park' : 'sact_02_daily_conversation',
        channel: 'IN_PERSON',
      });
      if (res.success) {
        interactionsDone++;
        rel.totalAutonomousNpcInteractions++;

        // Autonomous adult NPC romance & marriage progression (strictly adult >= 216 months & consensual!)
        const bA = this.ensureBoundaryProfile(rel, npcA.id, npcA.race);
        const bB = this.ensureBoundaryProfile(rel, npcB.id, npcB.race);
        const aLookup = this.lookupActor(state, npcA.id)!;
        const bLookup = this.lookupActor(state, npcB.id)!;

        if (
          this.isAdultEligible(aLookup, bA) &&
          this.isAdultEligible(bLookup, bB) &&
          !this.hasDirectFamilyBond(rel, npcA.id, npcB.id) &&
          !this.hasActiveMarriage(rel, npcA.id) &&
          !this.hasActiveMarriage(rel, npcB.id)
        ) {
          const eAB = rel.edgesByKey[makeDirectedEdgeKey(npcA.id, npcB.id)];
          const eBA = rel.edgesByKey[makeDirectedEdgeKey(npcB.id, npcA.id)];
          const [, , pairKey] = makeCanonicalPairKey(npcA.id, npcB.id);
          const mut = rel.mutualByPairKey[pairKey];

          if (eAB && eBA && bA.interestInRomance !== 'NOT_INTERESTED' && bB.interestInRomance !== 'NOT_INTERESTED') {
            if (!mut && eAB.familiarity >= 22 && eBA.trust >= 50) {
              eAB.romanticInterest = round2(eAB.romanticInterest + 12);
              eBA.romanticInterest = round2(eBA.romanticInterest + 12);
              if (eAB.romanticInterest >= 38 && eBA.romanticInterest >= 38) {
                this.submitRelationshipProposal(state, e2, {
                  initiatorId: npcA.id,
                  recipientId: npcB.id,
                  proposalType: 'ROMANTIC_DATING',
                });
              }
            } else if (
              mut &&
              (mut.romanticStatus === 'DATING' || mut.romanticStatus === 'COMMITTED_RELATIONSHIP' || mut.romanticStatus === 'ENGAGED') &&
              eAB.trust >= 62 &&
              eBA.trust >= 62 &&
              wm - mut.establishedWorldMonth >= 12 &&
              bA.interestInMarriage !== 'NOT_INTERESTED' &&
              bB.interestInMarriage !== 'NOT_INTERESTED'
            ) {
              this.registerMarriage(state, e2, {
                partnerAId: npcA.id,
                partnerBId: npcB.id,
              });
            }
          }
        }
      }
    }

    // Autonomous NPC family formation (strictly capped population, married consenting adults, never every year!)
    if (wm % 18 === 0 && aliveNpcs.length < 48) {
      const activeNpcMarriages = Object.values(rel.marriagesById).filter((m) => {
        if (m.status !== 'ACTIVE') return false;
        const pId = getPlayerCharacterId(state);
        if (m.participantIds.includes(pId)) return false; // NEVER auto-create player children!
        return wm - m.marriageWorldMonth >= 12;
      });

      const candidate = activeNpcMarriages[wm % Math.max(1, activeNpcMarriages.length)];
      if (candidate) {
        const [p1, p2] = candidate.participantIds;
        const a1 = this.lookupActor(state, p1);
        const a2 = this.lookupActor(state, p2);
        const existingChildrenCount = Object.values(rel.birthAdoptionRecordsById).filter(
          (r) => r.parentIds.includes(p1) || r.parentIds.includes(p2)
        ).length;
        if (
          a1?.alive &&
          a2?.alive &&
          a1.ageMonths >= 240 &&
          a1.ageMonths <= 468 &&
          a2.ageMonths >= 240 &&
          a2.ageMonths <= 468 &&
          existingChildrenCount < 2
        ) {
          const b1 = this.ensureBoundaryProfile(rel, p1, a1.race);
          const b2 = this.ensureBoundaryProfile(rel, p2, a2.race);
          if (b1.interestInParenthood === 'OPEN' && b2.interestInParenthood === 'OPEN') {
            const childName = this.generateCulturallySafeChildName(state, a1.name, rel.nextSequence);
            this.formFamilyChildOrAdopt(state, e2, {
              recordType: 'BIRTH',
              parentIds: [p1, p2],
              childNameTh: childName,
              consentVerified: true,
            });
          }
        }
      }
    }

    return interactionsDone;
  }

  private static reconcileDeceasedCharacters(
    state: GameState,
    rel: RelationshipRuntimeState3,
    wm: number
  ): void {
    const deadIds = new Set<string>();
    for (const npc of state.npcs) {
      if (!npc.alive || npc.isDead) deadIds.add(npc.id);
    }
    if (deadIds.size === 0) return;

    // Close pending proposals involving deceased
    for (const prop of Object.values(rel.proposalsById)) {
      if (prop.responseStatus === 'PENDING' && (deadIds.has(prop.initiatorId) || deadIds.has(prop.recipientId))) {
        prop.responseStatus = 'EXPIRED';
        prop.responseWorldMonth = wm;
        prop.decisionReasonTh = 'ข้อเสนอสิ้นสุดลงเนื่องจากคู่กรณีเสียชีวิต';
      }
    }

    // Close active commitments involving deceased cleanly
    for (const cmt of Object.values(rel.commitmentsById)) {
      if (
        (cmt.currentStatus === 'ACCEPTED' || cmt.currentStatus === 'IN_PROGRESS') &&
        cmt.participantIds.some((id) => deadIds.has(id))
      ) {
        cmt.currentStatus = 'CANCELLED';
        cmt.resolvedWorldMonth = wm;
        cmt.resolutionSummaryTh = 'ปิดข้อตกลงตามการเสียชีวิตของคู่สัญญา โดยยังคงรักษาประวัติเดิมไว้';
      }
    }

    // Update active marriages to WIDOWED while preserving marriage & family records
    for (const m of Object.values(rel.marriagesById)) {
      if (m.status === 'ACTIVE' && m.participantIds.some((id) => deadIds.has(id))) {
        m.status = 'WIDOWED';
        m.dissolvedWorldMonth = wm;
        const [, , pairKey] = makeCanonicalPairKey(m.participantIds[0], m.participantIds[1]);
        const mut = rel.mutualByPairKey[pairKey];
        if (mut && mut.romanticStatus !== 'WIDOWED') {
          mut.romanticStatus = 'WIDOWED';
          mut.updatedWorldMonth = wm;
          mut.historicalStatusTrail.push({
            status: 'WIDOWED',
            worldMonth: wm,
            reasonTh: 'คู่สมรสเสียชีวิตตามอายุขัยหรือเหตุการณ์จริง',
          });
        }
      }
    }
  }

  /**
   * Memory Retention & Archiving (Section 51):
   * Summarizes old ROUTINE memories into ArchivedMemorySummary3 while preserving
   * FIRST_MEETING, FAMILY_MILESTONE, MAJOR_LIFE_EVENT, CONFLICT, RECONCILIATION, REUNION, FAREWELL!
   */
  public static archiveRoutineMemoriesIfNeeded(
    rel: RelationshipRuntimeState3,
    wm: number
  ): number {
    const allMemories = Object.values(rel.memoriesById);
    if (allMemories.length <= MAX_ACTIVE_MEMORIES) return 0;

    let archivable = allMemories
      .filter((m) => m.retentionPolicy === 'ROUTINE' && wm - m.worldMonth >= 12)
      .sort((a, b) => a.worldMonth - b.worldMonth);

    // On multi-century worlds, summarize century-old non-family memories if active count still exceeds safety cap
    if (archivable.length === 0 && allMemories.length > MAX_ACTIVE_MEMORIES + 80) {
      archivable = allMemories
        .filter((m) => m.memoryType !== 'FAMILY_MILESTONE' && wm - m.worldMonth >= 120)
        .sort((a, b) => a.worldMonth - b.worldMonth);
    }

    if (archivable.length === 0) return 0;

    const toArchive = archivable.slice(0, Math.min(120, Math.max(40, allMemories.length - Math.floor(MAX_ACTIVE_MEMORIES * 0.7))));
    const grouped: Record<string, PersonalMemoryRecord3[]> = {};
    for (const m of toArchive) {
      const subj = m.subjectCharacterIds[0] || 'general';
      const key = `${m.ownerCharacterId}::${subj}`;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(m);
    }

    let archivedCount = 0;
    for (const [key, list] of Object.entries(grouped)) {
      const [ownerId, subjId] = key.split('::');
      const archiveId = `arch_mem3_${rel.nextSequence++}`;
      const startM = list[0].worldMonth;
      const endM = list[list.length - 1].worldMonth;
      const summary: ArchivedMemorySummary3 = {
        archiveId,
        ownerCharacterId: ownerId,
        subjectCharacterId: subjId,
        periodStartMonth: startM,
        periodEndMonth: endM,
        summarizedCount: list.length,
        sourceMemoryIds: list.map((x) => x.memoryId),
        summaryTh: `สรุปความทรงจำทั่วไปจำนวน ${list.length} รายการ (เดือนโลก ${startM}–${endM}) จากเหตุการณ์จริง`,
        createdWorldMonth: wm,
      };
      rel.archivedMemoriesById[archiveId] = summary;

      for (const m of list) {
        delete rel.memoriesById[m.memoryId];
        archivedCount++;
      }
    }

    // Cap archived summaries on extreme 1,000-year runs while preserving family/major records
    const archKeys = Object.keys(rel.archivedMemoriesById);
    if (archKeys.length > 100) {
      for (const k of archKeys.slice(0, archKeys.length - 80)) {
        delete rel.archivedMemoriesById[k];
      }
    }

    return archivedCount;
  }

  private static pruneBoundedBuffers(rel: RelationshipRuntimeState3, wm: number): void {
    if (rel.recentDecisionTraces.length > MAX_ACTIVE_TRACES) {
      rel.recentDecisionTraces.length = MAX_ACTIVE_TRACES;
    }

    // Prune very old expired/declined proposals (> 60 months)
    const propKeys = Object.keys(rel.proposalsById);
    if (propKeys.length > 80) {
      for (const id of propKeys) {
        const p = rel.proposalsById[id];
        if (p.responseStatus !== 'PENDING' && p.responseStatus !== 'ACCEPTED' && wm - p.proposalWorldMonth > 60) {
          delete rel.proposalsById[id];
        }
      }
    }

    // Cap shared experiences archive at 140 most recent while keeping family/marriage records intact
    const expKeys = Object.keys(rel.sharedExperiencesById);
    if (expKeys.length > 140) {
      const sorted = Object.values(rel.sharedExperiencesById).sort((a, b) => a.startWorldMonth - b.startWorldMonth);
      for (const old of sorted.slice(0, expKeys.length - 100)) {
        delete rel.sharedExperiencesById[old.experienceId];
      }
    }

    // Cap rumors buffer at 60
    const rumKeys = Object.keys(rel.rumorsById);
    if (rumKeys.length > 60) {
      const sorted = Object.values(rel.rumorsById).sort((a, b) => a.createdWorldMonth - b.createdWorldMonth);
      for (const old of sorted.slice(0, rumKeys.length - 45)) {
        delete rel.rumorsById[old.rumorId];
      }
    }

    // Cap dormant non-family background NPC edges on extreme multi-century worlds (> 220 edges)
    const edgeKeys = Object.keys(rel.edgesByKey);
    if (edgeKeys.length > 220) {
      const prunable = Object.entries(rel.edgesByKey)
        .filter(
          ([, e]) =>
            !e.roles.includes('FAMILY') &&
            !e.roles.includes('SPOUSE') &&
            e.activeCommitmentIds.length === 0 &&
            !e.subjectCharacterId.startsWith('player') &&
            !e.targetCharacterId.startsWith('player') &&
            wm - e.lastInteractionMonth > 48
        )
        .sort((a, b) => a[1].lastInteractionMonth - b[1].lastInteractionMonth);
      for (const [k] of prunable.slice(0, Math.min(80, edgeKeys.length - 180))) {
        delete rel.edgesByKey[k];
      }
    }
  }

  // =========================================================================
  // 13. GENERATIONAL CONTINUITY ON SUCCESSION (Section 37, TEST 51-53, CASE H)
  // =========================================================================

  /**
   * When switching playable character to an heir:
   * - Preserves World ID, World Month, Character Registry, Family Graph, Relationship Graph, Marriages, Mentorships, Social Circles.
   * - Records Dynasty/Family Reputation separately.
   * - Heir uses ONLY their own real Character ID relationship state!
   * - NEVER copies ancestor's personal affection, trust, romanticInterest, or personal memories to heir!
   */
  public static transferRelationshipDynastyOnSuccession3(
    state: GameState,
    e2: Engine2RuntimeState,
    ancestorId: string,
    heirId: string
  ): {
    familyReputationCarried: number;
    heirExistingEdgesCount: number;
    familyBondsPreserved: number;
  } {
    const rel = this.ensureRelationshipState3(state, e2);
    const wm = getWorldMonth(state);

    // Compute family reputation from ancestor's verified trust/respect across known contacts
    const ancestorEdges = Object.values(rel.edgesByKey).filter((e) => e.targetCharacterId === ancestorId);
    const avgRespect =
      ancestorEdges.length > 0
        ? ancestorEdges.reduce((sum, e) => sum + e.respect, 0) / ancestorEdges.length
        : 50;
    const familyKey = state.character.familyName || 'primary_dynasty';
    rel.familyReputationByFamilyId[familyKey] = round2(clamp(avgRespect, 10, 95));

    // Ensure heir has own boundary & emotional state
    this.ensureBoundaryProfile(rel, heirId, state.character.race);
    this.ensureEmotionalState(rel, heirId, wm);

    // Ensure parent-child family bond exists between ancestor & heir if not already present
    if (ancestorId !== heirId && !this.wouldCreateFamilyCycle(rel, ancestorId, heirId)) {
      const existingBond = Object.values(rel.familyBondsById).some(
        (b) => b.fromCharacterId === ancestorId && b.toCharacterId === heirId
      );
      if (!existingBond) {
        const birthId = `birth_succ_${heirId}`;
        if (!rel.birthAdoptionRecordsById[birthId]) {
          rel.birthAdoptionRecordsById[birthId] = {
            recordId: birthId,
            recordType: 'BIRTH',
            childCharacterId: heirId,
            parentIds: [ancestorId],
            jurisdictionId: state.world?.primaryCityName || 'capital',
            worldMonth: Math.max(0, wm - state.character.ageMonths),
            consentVerified: true,
            verifiedByRuleTh: 'บันทึกความต่อเนื่องทายาทของตระกูล',
          };
        }
        this.addFamilyBondIfMissing(rel, ancestorId, heirId, 'BIOLOGICAL_PARENT', 'BIRTH_RECORD', birthId, Math.max(0, wm - state.character.ageMonths), false);
        this.addFamilyBondIfMissing(rel, heirId, ancestorId, 'BIOLOGICAL_CHILD', 'BIRTH_RECORD', birthId, Math.max(0, wm - state.character.ageMonths), false);
      }
    }

    // Count heir's OWN pre-existing real edges (NEVER copy ancestor edges or memories!)
    const heirExistingEdges = Object.values(rel.edgesByKey).filter(
      (e) => e.subjectCharacterId === heirId || e.targetCharacterId === heirId
    );

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'GenerationalRelationshipTransferred3',
      causalOriginId: `succ_${wm}_${heirId}`,
      worldMonth: wm,
      affectedEntityIds: [ancestorId, heirId],
      payload: {
        familyReputation: rel.familyReputationByFamilyId[familyKey],
        heirExistingEdgesCount: heirExistingEdges.length,
      },
    });

    return {
      familyReputationCarried: rel.familyReputationByFamilyId[familyKey],
      heirExistingEdgesCount: heirExistingEdges.length,
      familyBondsPreserved: Object.keys(rel.familyBondsById).length,
    };
  }

  // =========================================================================
  // 14. STRICT INVARIANT VALIDATOR (Section 53)
  // =========================================================================

  public static validateRelationshipInvariants3(
    state: GameState,
    e2: Engine2RuntimeState
  ): { valid: boolean; errors: string[] } {
    const rel = this.ensureRelationshipState3(state, e2);
    const errors: string[] = [];

    // 1. Directional Edge Checks (no self-edges, bounded 0-100 finite dimensions, no minor romanticInterest)
    const dims: Array<keyof Pick<RelationshipEdge3, 'familiarity' | 'affection' | 'trust' | 'respect' | 'attachment' | 'romanticInterest' | 'professionalConfidence' | 'unresolvedConflict'>> = [
      'familiarity',
      'affection',
      'trust',
      'respect',
      'attachment',
      'romanticInterest',
      'professionalConfidence',
      'unresolvedConflict',
    ];

    for (const [key, edge] of Object.entries(rel.edgesByKey)) {
      if (edge.subjectCharacterId === edge.targetCharacterId) {
        errors.push(`Self-edge forbidden: ${key}`);
      }
      for (const d of dims) {
        const val = edge[d];
        if (typeof val !== 'number' || !Number.isFinite(val) || val < 0 || val > 100) {
          errors.push(`Out-of-bounds dimension ${d}=${val} on edge ${key}`);
        }
      }
      if (edge.romanticInterest > 0) {
        const sub = this.lookupActor(state, edge.subjectCharacterId);
        const tgt = this.lookupActor(state, edge.targetCharacterId);
        if ((sub && sub.ageMonths < ADULT_MIN_AGE_MONTHS) || (tgt && tgt.ageMonths < ADULT_MIN_AGE_MONTHS)) {
          errors.push(`Minor romanticInterest > 0 detected on edge ${key}`);
        }
      }
    }

    // 2. Mutual Status & Marriage Agreement Checks
    for (const mut of Object.values(rel.mutualByPairKey)) {
      if (
        (mut.romanticStatus === 'DATING' ||
          mut.romanticStatus === 'COMMITTED_RELATIONSHIP' ||
          mut.romanticStatus === 'ENGAGED' ||
          mut.romanticStatus === 'MARRIED') &&
        (!mut.agreementId || !rel.agreementsById[mut.agreementId])
      ) {
        errors.push(`Mutual status ${mut.romanticStatus} on ${mut.mutualId} missing agreement record`);
      }
    }

    for (const m of Object.values(rel.marriagesById)) {
      if (m.agreementRecordIds.length === 0) {
        errors.push(`Marriage ${m.marriageId} missing agreementRecordIds`);
      }
      for (const pid of m.participantIds) {
        const actor = this.lookupActor(state, pid);
        if (actor && actor.ageMonths < ADULT_MIN_AGE_MONTHS && m.status === 'ACTIVE') {
          errors.push(`Minor active marriage detected on ${m.marriageId} (${pid})`);
        }
      }
    }

    // 3. Family Graph Acyclic Check
    const famVal = this.validateFamilyGraph3(rel);
    if (!famVal.valid) {
      errors.push(...famVal.errors);
    }

    // 4. Memory Origin Check
    for (const mem of Object.values(rel.memoriesById)) {
      if (!mem.sourceEventId) {
        errors.push(`Memory ${mem.memoryId} missing sourceEventId`);
      }
    }

    // 5. Commitment Origin Check
    for (const cmt of Object.values(rel.commitmentsById)) {
      if (!cmt.originRecordId) {
        errors.push(`Commitment ${cmt.commitmentId} missing originRecordId`);
      }
    }

    return { valid: errors.length === 0, errors };
  }

  // =========================================================================
  // INTERNAL HELPERS
  // =========================================================================

  private static addFamilyBondIfMissing(
    rel: RelationshipRuntimeState3,
    fromId: string,
    toId: string,
    bondType: FamilyBondType3,
    originType: FamilyBondRecord3['originType'],
    originRecordId: string,
    worldMonth: number,
    legalResponsibilityActive: boolean
  ): boolean {
    if (!fromId || !toId || fromId === toId) return false;
    const exists = Object.values(rel.familyBondsById).some(
      (b) => b.fromCharacterId === fromId && b.toCharacterId === toId && b.bondType === bondType
    );
    if (exists) return false;
    const bondId = `fbond3_${rel.nextSequence++}`;
    rel.familyBondsById[bondId] = {
      bondId,
      fromCharacterId: fromId,
      toCharacterId: toId,
      bondType,
      originType,
      originRecordId,
      establishedWorldMonth: worldMonth,
      legalResponsibilityActive,
    };
    return true;
  }

  private static hasDirectFamilyBond(rel: RelationshipRuntimeState3, a: string, b: string): boolean {
    const closeTypes = new Set<FamilyBondType3>([
      'BIOLOGICAL_PARENT',
      'BIOLOGICAL_CHILD',
      'ADOPTIVE_PARENT',
      'ADOPTIVE_CHILD',
      'SIBLING',
      'GRANDPARENT',
      'GRANDCHILD',
    ]);
    return Object.values(rel.familyBondsById).some(
      (bond) =>
        closeTypes.has(bond.bondType) &&
        ((bond.fromCharacterId === a && bond.toCharacterId === b) ||
          (bond.fromCharacterId === b && bond.toCharacterId === a))
    );
  }

  private static hasActiveMarriage(rel: RelationshipRuntimeState3, actorId: string): boolean {
    return Object.values(rel.marriagesById).some(
      (m) => m.status === 'ACTIVE' && m.participantIds.includes(actorId)
    );
  }

  private static hasActiveMonogamousPartner(
    rel: RelationshipRuntimeState3,
    actorId: string,
    excludePartnerId: string
  ): boolean {
    return Object.values(rel.mutualByPairKey).some((mut) => {
      if (!mut.participantIds.includes(actorId)) return false;
      if (mut.participantIds.includes(excludePartnerId)) return false;
      const active =
        mut.romanticStatus === 'DATING' ||
        mut.romanticStatus === 'COMMITTED_RELATIONSHIP' ||
        mut.romanticStatus === 'ENGAGED' ||
        mut.romanticStatus === 'MARRIED';
      if (!active) return false;
      const agr = mut.agreementId ? rel.agreementsById[mut.agreementId] : undefined;
      return !agr || agr.exclusivity === 'MONOGAMOUS';
    });
  }

  private static deriveFriendshipStage(
    familiarity: number,
    affection: number,
    trust: number,
    roles: RelationshipRoleTag3[],
    isReunion?: boolean
  ): FriendshipStage3 {
    if (isReunion && familiarity >= 25) return 'RECONNECTED_FRIEND';
    if (familiarity >= 75 && trust >= 70 && affection >= 65) return 'LONG_TERM_FRIEND';
    if (familiarity >= 55 && trust >= 58 && affection >= 55) return 'CLOSE_FRIEND';
    if (familiarity >= 25 && affection >= 45) return 'CASUAL_FRIEND';
    if (familiarity >= 5 || roles.length > 0) return 'ACQUAINTANCE';
    return 'STRANGER';
  }

  private static mapLegacyRoleToTags(npc: NPCEntity): RelationshipRoleTag3[] {
    const tags: RelationshipRoleTag3[] = [];
    const r = String(npc.role);
    if (r === 'parent' || r === 'sibling' || r === 'child') tags.push('FAMILY');
    else if (r === 'spouse') tags.push('SPOUSE', 'PARTNER', 'FAMILY');
    else if (r === 'lover') tags.push('PARTNER');
    else if (r === 'friend' || r === 'childhood_friend' || r === 'companion') tags.push('FRIEND');
    else if (r === 'mentor') tags.push('MENTOR');
    else if (r === 'disciple') tags.push('STUDENT');
    else if (r === 'coworker' || r === 'guildmate') tags.push('COLLEAGUE');
    else if (r === 'rival' || npc.isRival) tags.push('RIVAL');
    else tags.push('ACQUAINTANCE');
    return tags;
  }

  private static invertRoles(roles: RelationshipRoleTag3[]): RelationshipRoleTag3[] {
    return roles.map((r) => {
      if (r === 'MENTOR') return 'STUDENT';
      if (r === 'STUDENT') return 'MENTOR';
      return r;
    });
  }

  private static getVerifiedActorSkillLevel(
    state: GameState,
    e2: Engine2RuntimeState,
    actor: ActorLookup,
    subjectId: string
  ): number {
    // Check Phase 11.4 Career mastery first
    const careerProf = e2.careerSimulation?.profilesByActorId?.[actor.id];
    if (careerProf) {
      const famVal = careerProf.masteryByFamily?.[subjectId];
      if (typeof famVal === 'number' && famVal > 0) return famVal;
      const maxMastery = Math.max(0, ...Object.values(careerProf.masteryByFamily || {}).filter((n): n is number => typeof n === 'number'));
      if (maxMastery >= 25) return maxMastery;
    }

    if (actor.isPlayer) {
      const skill = state.character.skills?.find((s) => s.id === subjectId);
      if (skill) return skill.level * 12;
      return Math.max(state.character.stats.int || 0, state.character.stats.str || 0);
    }

    if (actor.npc) {
      const mMap = actor.npc.skillMasteryMap?.[subjectId];
      if (typeof mMap === 'number') return mMap;
      const sk = actor.npc.skills?.find((s) => s.id === subjectId);
      if (sk) return sk.level * 12;
      return Math.max(actor.npc.stats.int || 0, actor.npc.stats.power || 0);
    }
    return 0;
  }

  private static generateIndependentChildInterests(childId: string): string[] {
    const pool = ['วิทยาศาสตร์และการทดลอง', 'งานช่างและสถาปัตยกรรม', 'ดนตรีและศิลปะ', 'ประวัติศาสตร์และวรรณกรรม', 'การแพทย์และสมุนไพร', 'กีฬาและการสำรวจ', 'การค้าและเศรษฐศาสตร์', 'ทฤษฎีเวทและคณิตศาสตร์'];
    const i1 = Math.floor(deterministicHashUnit(`int1_${childId}`) * pool.length);
    const i2 = (i1 + 1 + Math.floor(deterministicHashUnit(`int2_${childId}`) * (pool.length - 1))) % pool.length;
    return [pool[i1], pool[i2]];
  }

  private static generateCulturallySafeChildName(state: GameState, parentName: string, seq: number): string {
    const worldType = getWorldType(state);
    const parts = parentName.trim().split(/\s+/);
    const surname = parts.length > 1 ? parts[parts.length - 1] : '';
    const isekaiFirst = ['อาริออน', 'ลิรา', 'เซดริก', 'เอลาร่า', 'คาลิส', 'มิราเบล', 'โดเรียน', 'ซิลเวีย'];
    const hunterFirst = ['กานต์', 'พิมพ์', 'ณัฐ', 'แพรวา', 'ภูผา', 'มินตรา', 'ต้นกล้า', 'รินรดา'];
    const pool = worldType === 'isekai' ? isekaiFirst : hunterFirst;
    const given = pool[seq % pool.length];
    return surname ? `${given} ${surname}` : given;
  }

  private static recordTrace(
    rel: RelationshipRuntimeState3,
    worldMonth: number,
    actorId: string,
    targetId: string | undefined,
    actionType: string,
    steps: SocialDecisionTrace3['steps'],
    finalDecision: string,
    committedRecordIds: string[]
  ): string {
    const traceId = `rtrace3_${rel.nextSequence++}`;
    rel.recentDecisionTraces.unshift({
      traceId,
      worldMonth,
      actorId,
      targetId,
      actionType,
      steps,
      finalDecision,
      committedRecordIds,
    });
    if (rel.recentDecisionTraces.length > MAX_ACTIVE_TRACES) {
      rel.recentDecisionTraces.length = MAX_ACTIVE_TRACES;
    }
    return traceId;
  }
}
