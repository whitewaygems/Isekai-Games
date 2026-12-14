import { GameState, NPCEntity } from '../../types/game';
import {
  EmotionDimensionKey,
  Engine2RuntimeState,
  Need12Key,
  NpcCognitionProfile,
  NpcEmotionalState,
  NpcInterestRecord,
  NpcLifestyleType,
  NpcNeeds12,
  Personality14Scores,
  PersonalityDimension14Key,
  PersonalValue16Key,
  PersonalValues16
} from '../types';
import {
  NPC_INTEREST_CATALOG,
  PERSONALITY_ARCHETYPES_24,
  PersonalityArchetypeDef
} from '../packs/NpcBehaviorContentPack';
import { SeededRNG } from '../../utils/rng';

export const PERSONALITY_14_KEYS: PersonalityDimension14Key[] = [
  'ambition',
  'compassion',
  'discipline',
  'courage',
  'sociability',
  'loyalty',
  'caution',
  'patience',
  'curiosity',
  'emotionalResilience',
  'openness',
  'competitiveness',
  'independence',
  'adaptability'
];

export const VALUES_16_KEYS: PersonalValue16Key[] = [
  'family',
  'freedom',
  'knowledge',
  'achievement',
  'security',
  'wealth',
  'honor',
  'justice',
  'compassion',
  'duty',
  'adventure',
  'creativity',
  'community',
  'recognition',
  'tradition',
  'innovation'
];

export const NEEDS_12_KEYS: Need12Key[] = [
  'physicalWellbeing',
  'safety',
  'financialStability',
  'belonging',
  'socialConnection',
  'knowledge',
  'competence',
  'recognition',
  'independence',
  'purpose',
  'familyResponsibility',
  'selfFulfillment'
];

export const EMOTION_10_KEYS: EmotionDimensionKey[] = [
  'joy',
  'sadness',
  'anger',
  'fear',
  'hope',
  'confidence',
  'disappointment',
  'concern',
  'gratitude',
  'pride'
];

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

const hashString = (input: string): number => {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

/**
 * Deterministic per-NPC jitter in [-span, +span] based strictly on (npcId + salt).
 * Guarantees that two NPCs with the same archetype still differ individually (TEST 02)
 * while remaining 100% deterministic without mutating global RNG when reading.
 */
function deterministicNpcNoise(npcId: string, salt: string, span: number): number {
  const h = hashString(`${npcId}:${salt}`);
  const norm = (h % 10001) / 10000; // 0..1
  return Math.round((norm * 2 - 1) * span);
}

export function getArchetypeById(id?: string): PersonalityArchetypeDef {
  return PERSONALITY_ARCHETYPES_24.find((a) => a.id === id) || PERSONALITY_ARCHETYPES_24[0];
}

export function selectInitialArchetype(npc: NPCEntity): PersonalityArchetypeDef {
  const idx = hashString(`${npc.id}:${npc.name}:${npc.role}`) % PERSONALITY_ARCHETYPES_24.length;
  return PERSONALITY_ARCHETYPES_24[idx];
}

export function getEffectiveTraits14(profile: NpcCognitionProfile): Personality14Scores {
  const base = profile.baseTraits || createDefaultTraits14();
  const dev = profile.developedTraits || {};
  const result = {} as Personality14Scores;
  for (const key of PERSONALITY_14_KEYS) {
    result[key] = clamp(Math.round((base[key] ?? 50) + (dev[key] ?? 0)), 0, 100);
  }
  return result;
}

export function createDefaultTraits14(): Personality14Scores {
  return {
    ambition: 50,
    compassion: 50,
    discipline: 50,
    courage: 50,
    sociability: 50,
    loyalty: 50,
    caution: 50,
    patience: 50,
    curiosity: 50,
    emotionalResilience: 50,
    openness: 50,
    competitiveness: 50,
    independence: 50,
    adaptability: 50
  };
}

export function createDefaultEmotionalState(worldMonth: number): NpcEmotionalState {
  return {
    scores: {
      joy: 28,
      sadness: 8,
      anger: 5,
      fear: 6,
      hope: 32,
      confidence: 30,
      disappointment: 6,
      concern: 10,
      gratitude: 20,
      pride: 18
    },
    dominantEmotion: 'hope',
    lastUpdatedMonth: worldMonth,
    recentAppraisals: []
  };
}

/**
 * Initializes or safely upgrades Phase 11.1 Personality 2.0, Values 16, Needs 12,
 * Emotions 10, Interests, and Lifestyle for an NPC.
 * Preserves existing canonical `npc.personalityProfile` scores and never fabricates past history.
 */
export function ensureNpcPersonalityAndEmotion(
  npc: NPCEntity,
  profile: NpcCognitionProfile,
  state: GameState,
  e2: Engine2RuntimeState
): void {
  const archetype = profile.archetypeId ? getArchetypeById(profile.archetypeId) : selectInitialArchetype(npc);
  profile.archetypeId = archetype.id;

  // 1. Canonical 14-trait Base Personality mapped from existing npc.personalityProfile
  if (!profile.baseTraits) {
    const existing = npc.personalityProfile;
    const base = {} as Personality14Scores;
    for (const key of PERSONALITY_14_KEYS) {
      const existingVal = existing ? (existing as unknown as Record<string, number | undefined>)[key] : undefined;
      if (typeof existingVal === 'number' && !Number.isNaN(existingVal)) {
        base[key] = clamp(Math.round(existingVal), 0, 100);
      } else {
        const bias = archetype.traitBiases[key] ?? 0;
        const jitter = deterministicNpcNoise(npc.id, `trait_${key}`, 16);
        base[key] = clamp(50 + bias + jitter, 8, 95);
      }
    }
    profile.baseTraits = base;
    profile.developedTraits = profile.developedTraits || {};
    profile.personalityDevelopmentLog = profile.personalityDevelopmentLog || [];
  }

  // Sync canonical traits back into npc.personalityProfile (single source of truth)
  const effective = getEffectiveTraits14(profile);
  if (!npc.personalityProfile) {
    npc.personalityProfile = { ...effective };
  } else {
    npc.personalityProfile.independence = effective.independence;
    npc.personalityProfile.adaptability = effective.adaptability;
  }

  // Sync legacy 5-value summary from effective traits/values
  profile.values.ambition = effective.ambition;
  profile.values.caution = effective.caution;
  profile.values.altruism = effective.compassion;
  profile.values.curiosity = effective.curiosity;
  profile.values.loyalty = effective.loyalty;

  // 2. 16 Personal Values (separated from personality, influenced by archetype + individual variance)
  if (!profile.personalValues16) {
    const pv = {} as PersonalValues16;
    for (const vk of VALUES_16_KEYS) {
      const bias = archetype.valueBiases[vk] ?? 0;
      const jitter = deterministicNpcNoise(npc.id, `val_${vk}`, 18);
      pv[vk] = clamp(44 + bias + jitter, 5, 98);
    }
    // Slight contextual alignment from verified current role (not fabricating past)
    if (npc.role === 'parent' || npc.role === 'spouse') {
      pv.family = clamp(pv.family + 12, 0, 100);
    }
    if (npc.role === 'mentor') {
      pv.knowledge = clamp(pv.knowledge + 10, 0, 100);
      pv.community = clamp(pv.community + 8, 0, 100);
    }
    profile.personalValues16 = pv;
  }

  // 3. 12 Dynamic Needs
  if (!profile.needs12) {
    profile.needs12 = computeNeeds12(npc, profile, state);
  }

  // 4. 10 Contextual Emotions
  if (!profile.emotionalState) {
    profile.emotionalState = createDefaultEmotionalState(state.tick);
  }

  // 5. Individual Interests (distinct from Talent)
  if (!profile.interests || profile.interests.length === 0) {
    profile.interests = initializeInterests(npc, archetype, state);
  }

  // 6. Lifestyle
  if (!profile.lifestyle) {
    profile.lifestyle = deriveLifestyle(npc, profile, archetype);
  }

  // 7. Learning State
  if (!profile.learningState) {
    profile.learningState = {
      actionSuccessCount: {},
      actionFailureCount: {},
      utilityBiasByCategory: {},
      riskCalibrationDelta: 0,
      lessonsLearned: []
    };
  }

  if (!profile.activePlans) {
    profile.activePlans = [];
  }
  if (!profile.decisionHistory) {
    profile.decisionHistory = [];
  }
  if (!profile.initiativeCooldownByArchetype) {
    profile.initiativeCooldownByArchetype = {};
  }

  // Ensure Engine2RuntimeState Phase 11.1 registries exist
  if (!e2.npcInitiatives) e2.npcInitiatives = [];
  if (!e2.multiActorProposals) e2.multiActorProposals = [];
  if (!e2.npcPersonalStories2) e2.npcPersonalStories2 = [];
  if (!e2.informationPropagationDedup) e2.informationPropagationDedup = {};
  if (!e2.npcInventedSkills) e2.npcInventedSkills = [];
}

function initializeInterests(
  npc: NPCEntity,
  archetype: PersonalityArchetypeDef,
  state: GameState
): NpcInterestRecord[] {
  const world = state.character.world;
  const eligible = NPC_INTEREST_CATALOG.filter(
    (item) => (item.worldScope === 'common' || item.worldScope === world) && npc.ageMonths >= Math.min(item.minAgeMonths, 36)
  );
  const picked: NpcInterestRecord[] = [];
  const usedIds = new Set<string>();

  // 1-2 from archetype preferred interests
  for (const prefId of archetype.preferredInterests) {
    const def = eligible.find((e) => e.id === prefId);
    if (def && !usedIds.has(def.id) && picked.length < 2) {
      usedIds.add(def.id);
      const baseInt = clamp(56 + deterministicNpcNoise(npc.id, `int_${def.id}`, 18), 30, 92);
      picked.push({
        interestId: def.id,
        labelTh: def.labelTh,
        intensity: baseInt,
        firstDiscoveredMonth: state.tick,
        relatedExperiences: 1,
        relevantSkills: [...def.relevantSkills],
        status: npc.ageMonths >= def.minAgeMonths ? 'ACTIVE' : 'EMERGING',
        disclosedToPlayer: npc.knownToPlayer && (npc.affection ?? 0) >= 35
      });
    }
  }

  // 1 individual interest from deterministic hash
  if (eligible.length > 0 && picked.length < 3) {
    const idx = hashString(`${npc.id}:extra_interest`) % eligible.length;
    const def = eligible[idx];
    if (def && !usedIds.has(def.id)) {
      usedIds.add(def.id);
      picked.push({
        interestId: def.id,
        labelTh: def.labelTh,
        intensity: clamp(45 + deterministicNpcNoise(npc.id, `int2_${def.id}`, 20), 25, 85),
        firstDiscoveredMonth: state.tick,
        relatedExperiences: 0,
        relevantSkills: [...def.relevantSkills],
        status: npc.ageMonths >= def.minAgeMonths ? 'ACTIVE' : 'EMERGING',
        disclosedToPlayer: false
      });
    }
  }

  return picked;
}

export function evolveInterestsForLifeStage(
  npc: NPCEntity,
  profile: NpcCognitionProfile,
  state: GameState,
  _e2: Engine2RuntimeState,
  rng?: SeededRNG
): void {
  if (!profile.interests) profile.interests = [];
  // Activate emerging interests once age reaches threshold
  for (const intr of profile.interests) {
    const def = NPC_INTEREST_CATALOG.find((d) => d.id === intr.interestId);
    if (def && intr.status === 'EMERGING' && npc.ageMonths >= def.minAgeMonths) {
      intr.status = 'ACTIVE';
    }
  }
  // Occasionally discover a new age-appropriate interest (e.g. at age 6, 12, 18)
  if ((npc.ageMonths === 72 || npc.ageMonths === 144 || npc.ageMonths === 216) && profile.interests.length < 4) {
    const world = state.character.world;
    const candidates = NPC_INTEREST_CATALOG.filter(
      (d) =>
        (d.worldScope === 'common' || d.worldScope === world) &&
        npc.ageMonths >= d.minAgeMonths &&
        !profile.interests!.some((x) => x.interestId === d.id)
    );
    if (candidates.length > 0) {
      const idx = rng
        ? Math.floor(rng.next() * candidates.length)
        : hashString(`${npc.id}:interest_stage:${npc.ageMonths}`) % candidates.length;
      const chosen = candidates[idx];
      profile.interests.push({
        interestId: chosen.id,
        labelTh: chosen.labelTh,
        intensity: 48,
        firstDiscoveredMonth: state.tick,
        relatedExperiences: 1,
        relevantSkills: [...chosen.relevantSkills],
        status: 'ACTIVE',
        disclosedToPlayer: false
      });
    }
  }
}

export function computeNeeds12(
  npc: NPCEntity,
  profile: NpcCognitionProfile,
  state: GameState
): NpcNeeds12 {
  const health = npc.stats.health ?? 85;
  const wealth = npc.stats.wealth ?? 100;
  const intStat = npc.stats.int ?? 15;
  const powerStat = npc.stats.power ?? 10;
  const fame = npc.stats.fame ?? 5;
  const isUnemployedAdult =
    npc.ageMonths >= 216 &&
    npc.ageMonths < 720 &&
    (!npc.careerName || npc.careerName.includes('ว่างงาน') || npc.careerName.includes('ไม่มี'));
  const hasFamilyDuty =
    npc.role === 'parent' ||
    npc.role === 'spouse' ||
    (npc.childrenIds?.length || 0) > 0;
  const pv = profile.personalValues16;
  const activeGoalsCount = profile.goals.filter((g) => g.status === 'ACTIVE').length;
  const loc = e2LocationSafety(npc, state);

  const financialStability = clamp(
    Math.round((wealth < 120 ? 82 : wealth < 300 ? 52 : 24) + (isUnemployedAdult ? 18 : 0)),
    5,
    100
  );
  const physicalWellbeing = clamp(Math.round(100 - health + (npc.ageMonths > 660 ? 15 : 0)), 5, 100);
  const safety = clamp(Math.round(100 - loc + (physicalWellbeing > 55 ? 15 : 0)), 5, 100);
  const familyResponsibility = clamp(Math.round(hasFamilyDuty ? 68 + (pv ? (pv.family - 50) * 0.3 : 0) : 24), 5, 100);
  const knowledge = clamp(Math.round(52 - intStat * 0.4 + (pv ? (pv.knowledge - 50) * 0.45 : 0)), 10, 95);
  const competence = clamp(Math.round(58 - (intStat + powerStat) * 0.25 + (pv ? (pv.achievement - 50) * 0.35 : 0)), 10, 95);
  const recognition = clamp(Math.round(42 - fame * 0.35 + (pv ? (pv.recognition - 50) * 0.5 : 0)), 5, 95);
  const belonging = clamp(Math.round(48 - (npc.affection ?? 20) * 0.25 + (pv ? (pv.community - 50) * 0.3 : 0)), 10, 95);
  const socialConnection = clamp(Math.round(45 + (profile.values.altruism - 50) * 0.25), 10, 95);
  const independence = clamp(Math.round(npc.ageMonths >= 180 && npc.ageMonths <= 360 ? 64 : 38), 10, 95);
  const purpose = clamp(Math.round(activeGoalsCount === 0 ? 78 : 36), 10, 95);
  const selfFulfillment = clamp(
    Math.round(wealth >= 300 && health >= 75 ? 66 : 32),
    10,
    95
  );

  // Sync legacy 4 needs
  profile.needs.financialSecurity = financialStability;
  profile.needs.healthSafety = Math.max(physicalWellbeing, safety);
  profile.needs.socialBelonging = Math.round((belonging + socialConnection) / 2);
  profile.needs.masteryGrowth = Math.round((knowledge + competence) / 2);

  return {
    physicalWellbeing,
    safety,
    financialStability,
    belonging,
    socialConnection,
    knowledge,
    competence,
    recognition,
    independence,
    purpose,
    familyResponsibility,
    selfFulfillment
  };
}

function e2LocationSafety(npc: NPCEntity, state: GameState): number {
  const e2 = state.engine2;
  if (!e2) return 75;
  const locNode = Object.values(e2.multiScaleWorld.locationsById).find(
    (l) => l.nameTh === npc.location || l.locationId === npc.location
  );
  return locNode?.safetyRating ?? 75;
}

/**
 * Gradual bounded personality development (Section 7, TEST 06).
 * Single event change is strictly capped at [-2, +2], total lifetime shift from baseTraits capped at [-15, +15].
 * Never mutates randomly every month — requires a real originRecordId and reason.
 */
export function applyPersonalityDevelopment(
  npc: NPCEntity,
  profile: NpcCognitionProfile,
  dimension: PersonalityDimension14Key,
  rawDelta: number,
  worldMonth: number,
  originRecordId: string,
  reasonTh: string
): boolean {
  if (!profile.baseTraits) return false;
  if (!profile.developedTraits) profile.developedTraits = {};
  if (!profile.personalityDevelopmentLog) profile.personalityDevelopmentLog = [];

  const boundedStep = clamp(Math.round(rawDelta), -2, 2);
  if (boundedStep === 0) return false;

  const currentDev = profile.developedTraits[dimension] ?? 0;
  const nextDev = clamp(currentDev + boundedStep, -15, 15);
  if (nextDev === currentDev) return false;

  profile.developedTraits[dimension] = nextDev;
  profile.personalityDevelopmentLog.unshift({
    worldMonth,
    dimension,
    delta: nextDev - currentDev,
    originRecordId,
    reasonTh
  });
  if (profile.personalityDevelopmentLog.length > 24) {
    profile.personalityDevelopmentLog.length = 24;
  }

  // Sync effective traits to canonical npc.personalityProfile
  const effective = getEffectiveTraits14(profile);
  if (npc.personalityProfile) {
    (npc.personalityProfile as unknown as Record<string, number>)[dimension] = effective[dimension];
  }
  return true;
}

export interface EmotionAppraisalInput {
  worldMonth: number;
  originRecordId: string;
  eventPolarity: 'SUCCESS' | 'FAILURE' | 'LOSS' | 'SUPPORT' | 'THREAT' | 'ACHIEVEMENT' | 'REJECTION';
  magnitude: number; // 1-30
  reasonTh: string;
}

/**
 * Contextual Emotional Appraisal (Section 10, TEST 04).
 * Modulates emotional response by personality (resilience, caution, ambition, compassion)
 * so two NPCs do NOT react identically to the same event. Never mutates World Truth.
 */
export function appraiseEventEmotion(
  npc: NPCEntity,
  profile: NpcCognitionProfile,
  input: EmotionAppraisalInput
): void {
  if (!profile.emotionalState) {
    profile.emotionalState = createDefaultEmotionalState(input.worldMonth);
  }
  const traits = getEffectiveTraits14(profile);
  const resilienceFactor = 1.25 - traits.emotionalResilience / 140; // resilient NPCs swing less negatively
  const ambitionFactor = 0.75 + traits.ambition / 160;
  const cautionFactor = 0.75 + traits.caution / 150;
  const scores = profile.emotionalState.scores;

  let primaryEmotion: EmotionDimensionKey = 'hope';
  let primaryDelta = 0;

  switch (input.eventPolarity) {
    case 'SUCCESS': {
      const dJoy = Math.round(input.magnitude * 0.8);
      const dConf = Math.round(input.magnitude * 0.7 * ambitionFactor);
      scores.joy = clamp(scores.joy + dJoy, 0, 100);
      scores.confidence = clamp(scores.confidence + dConf, 0, 100);
      scores.hope = clamp(scores.hope + Math.round(input.magnitude * 0.5), 0, 100);
      scores.disappointment = clamp(scores.disappointment - Math.round(input.magnitude * 0.4), 0, 100);
      primaryEmotion = 'confidence';
      primaryDelta = dConf;
      break;
    }
    case 'ACHIEVEMENT': {
      const dPride = Math.round(input.magnitude * 0.9 * ambitionFactor);
      scores.pride = clamp(scores.pride + dPride, 0, 100);
      scores.joy = clamp(scores.joy + Math.round(input.magnitude * 0.7), 0, 100);
      scores.confidence = clamp(scores.confidence + Math.round(input.magnitude * 0.6), 0, 100);
      primaryEmotion = 'pride';
      primaryDelta = dPride;
      break;
    }
    case 'FAILURE': {
      const dDis = Math.round(input.magnitude * 0.85 * resilienceFactor);
      const dConcern = Math.round(input.magnitude * 0.6 * cautionFactor);
      scores.disappointment = clamp(scores.disappointment + dDis, 0, 100);
      scores.concern = clamp(scores.concern + dConcern, 0, 100);
      scores.confidence = clamp(scores.confidence - Math.round(input.magnitude * 0.4 * resilienceFactor), 0, 100);
      // Resilient NPCs retain hope rather than collapsing into pure negativity
      if (traits.emotionalResilience >= 60) {
        scores.hope = clamp(scores.hope + 4, 0, 100);
      }
      primaryEmotion = 'disappointment';
      primaryDelta = dDis;
      break;
    }
    case 'REJECTION': {
      const dDis = Math.round(input.magnitude * 0.7 * resilienceFactor);
      scores.disappointment = clamp(scores.disappointment + dDis, 0, 100);
      scores.concern = clamp(scores.concern + Math.round(input.magnitude * 0.35), 0, 100);
      primaryEmotion = 'disappointment';
      primaryDelta = dDis;
      break;
    }
    case 'LOSS': {
      const dSad = Math.round(input.magnitude * 0.95 * resilienceFactor);
      scores.sadness = clamp(scores.sadness + dSad, 0, 100);
      scores.joy = clamp(scores.joy - Math.round(input.magnitude * 0.5), 0, 100);
      primaryEmotion = 'sadness';
      primaryDelta = dSad;
      break;
    }
    case 'THREAT': {
      const dFear = Math.round(input.magnitude * 0.8 * cautionFactor * (1.2 - traits.courage / 150));
      scores.fear = clamp(scores.fear + Math.max(2, dFear), 0, 100);
      scores.concern = clamp(scores.concern + Math.round(input.magnitude * 0.7), 0, 100);
      primaryEmotion = 'fear';
      primaryDelta = Math.max(2, dFear);
      break;
    }
    case 'SUPPORT': {
      const dGrat = Math.round(input.magnitude * 0.85 * (0.75 + traits.compassion / 160));
      scores.gratitude = clamp(scores.gratitude + dGrat, 0, 100);
      scores.joy = clamp(scores.joy + Math.round(input.magnitude * 0.45), 0, 100);
      scores.concern = clamp(scores.concern - Math.round(input.magnitude * 0.35), 0, 100);
      primaryEmotion = 'gratitude';
      primaryDelta = dGrat;
      break;
    }
  }

  profile.emotionalState.dominantEmotion = computeDominantEmotion(scores);
  profile.emotionalState.lastUpdatedMonth = input.worldMonth;
  profile.emotionalState.recentAppraisals.unshift({
    worldMonth: input.worldMonth,
    originRecordId: input.originRecordId,
    emotion: primaryEmotion,
    delta: primaryDelta,
    reasonTh: input.reasonTh
  });
  if (profile.emotionalState.recentAppraisals.length > 10) {
    profile.emotionalState.recentAppraisals.length = 10;
  }
}

/**
 * Monthly decay of temporary emotional states toward neutral baseline (Section 10, TEST 05).
 */
export function decayEmotionsMonthly(profile: NpcCognitionProfile, worldMonth: number): void {
  const emo = profile.emotionalState;
  if (!emo) return;
  const baselines: Record<EmotionDimensionKey, number> = {
    joy: 26,
    sadness: 6,
    anger: 4,
    fear: 5,
    hope: 30,
    confidence: 28,
    disappointment: 5,
    concern: 8,
    gratitude: 18,
    pride: 16
  };
  for (const key of EMOTION_10_KEYS) {
    const cur = emo.scores[key];
    const base = baselines[key];
    if (cur > base) {
      emo.scores[key] = Math.max(base, Math.round(cur - Math.max(2, (cur - base) * 0.22)));
    } else if (cur < base) {
      emo.scores[key] = Math.min(base, Math.round(cur + Math.max(1, (base - cur) * 0.18)));
    }
  }
  emo.dominantEmotion = computeDominantEmotion(emo.scores);
  emo.lastUpdatedMonth = worldMonth;
}

function computeDominantEmotion(scores: Record<EmotionDimensionKey, number>): EmotionDimensionKey {
  let best: EmotionDimensionKey = 'hope';
  let bestVal = -1;
  for (const key of EMOTION_10_KEYS) {
    if (scores[key] > bestVal) {
      bestVal = scores[key];
      best = key;
    }
  }
  return best;
}

export function deriveLifestyle(
  npc: NPCEntity,
  profile: NpcCognitionProfile,
  archetype?: PersonalityArchetypeDef
): NpcLifestyleType {
  if (npc.ageMonths < 144) return 'YOUTH_LEARNER';
  if (npc.ageMonths >= 660) return 'RETIRED_MENTOR';
  const pv = profile.personalValues16;
  if (!pv) return archetype?.defaultLifestyle || 'BALANCED_CITIZEN';
  if (pv.knowledge >= 72 || pv.innovation >= 72) return 'SCHOLAR_RESEARCHER';
  if (pv.adventure >= 72 || (npc.awakened && pv.achievement >= 72)) return 'ADVENTURER_FIGHTER';
  if (pv.wealth >= 72) return 'MERCHANT_BUILDER';
  if (pv.family >= 74) return 'FAMILY_CARETAKER';
  if (pv.community >= 72) return 'SOCIAL_DIPLOMAT';
  return archetype?.defaultLifestyle || 'BALANCED_CITIZEN';
}

export function describeObservablePersonalityTh(profile: NpcCognitionProfile): string[] {
  const t = getEffectiveTraits14(profile);
  const impressions: string[] = [];
  if (t.ambition >= 68) impressions.push('ดูมีความมุ่งมั่นและตั้งเป้าหมายสูง');
  if (t.compassion >= 68) impressions.push('มีน้ำใจและใส่ใจความรู้สึกของผู้อื่น');
  if (t.discipline >= 68) impressions.push('มีระเบียบวินัยและรับผิดชอบต่อหน้าที่');
  if (t.courage >= 68) impressions.push('กล้าตัดสินใจเมื่อเผชิญเรื่องท้าทาย');
  if (t.sociability >= 68) impressions.push('เข้ากับผู้คนง่ายและชอบแลกเปลี่ยนความคิด');
  if (t.caution >= 68) impressions.push('รอบคอบและคิดไตร่ตรองก่อนลงมือ');
  if (t.curiosity >= 68) impressions.push('ช่างสังเกตและใฝ่เรียนรู้สิ่งใหม่');
  if (t.patience >= 68) impressions.push('ใจเย็นและอดทนต่อเรื่องจุกจิกได้ดี');
  if (t.loyalty >= 68) impressions.push('รักษาคำพูดและให้ความสำคัญกับมิตรภาพ');
  if (t.independence >= 68) impressions.push('พึ่งพาตนเองได้และรักความเป็นอิสระ');
  if (impressions.length === 0) {
    impressions.push('บุคลิกสมดุลและปรับตัวเข้ากับสถานการณ์ได้ดี');
  }
  return impressions.slice(0, 3);
}

export function describeObservableMoodTh(profile: NpcCognitionProfile): string {
  const dom = profile.emotionalState?.dominantEmotion || 'hope';
  const map: Record<EmotionDimensionKey, string> = {
    joy: 'อารมณ์แจ่มใสและผ่อนคลาย',
    sadness: 'ดูซึมและเงียบขรึมกว่าปกติ',
    anger: 'ดูหงุดหงิดและตึงเครียดเล็กน้อย',
    fear: 'ดูระแวดระวังและไม่ค่อยสบายใจ',
    hope: 'มีกำลังใจและมองไปข้างหน้า',
    confidence: 'ดูมั่นใจและพร้อมรับมือเรื่องต่าง ๆ',
    disappointment: 'ดูผิดหวังกับบางเรื่องที่ผ่านมา',
    concern: 'ดูมีเรื่องกังวลใจให้ต้องครุ่นคิด',
    gratitude: 'ดูอบอุ่นและซาบซึ้งใจต่อคนรอบข้าง',
    pride: 'ดูภูมิใจกับความก้าวหน้าของตนเอง'
  };
  return map[dom] || 'อารมณ์สงบเป็นปกติ';
}

export function describeLifestyleTh(lifestyle?: NpcLifestyleType): string {
  const map: Record<NpcLifestyleType, string> = {
    SCHOLAR_RESEARCHER: 'เน้นการศึกษาค้นคว้าและงานวิจัย',
    ADVENTURER_FIGHTER: 'เน้นการฝึกฝนและภารกิจภาคสนาม',
    MERCHANT_BUILDER: 'เน้นการค้า การออม และการสร้างกิจการ',
    FAMILY_CARETAKER: 'ให้ความสำคัญกับครอบครัวและบ้านเรือน',
    SOCIAL_DIPLOMAT: 'ชอบพบปะผู้คนและงานส่วนรวม',
    BALANCED_CITIZEN: 'ดำเนินชีวิตประจำวันอย่างเรียบง่ายและสมดุล',
    RETIRED_MENTOR: 'ใช้ชีวิตสงบและถ่ายทอดประสบการณ์ให้รุ่นหลัง',
    YOUTH_LEARNER: 'กำลังเติบโต เรียนรู้ และค้นหาความสนใจของตนเอง'
  };
  return map[lifestyle || 'BALANCED_CITIZEN'];
}
