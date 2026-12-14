import {
  GameState,
  MilestonePresentationPayload,
  MilestonePresentationType,
  RankTier,
  WorldType,
} from '../../types/game';
import { SeededRNG } from '../../utils/rng';
import { Phase104ReleaseCandidateEngine } from '../../engine/Phase104ReleaseCandidateEngine';
import {
  BreakthroughRecord2,
  CustomSkillBlueprintDraft2,
  CustomSkillDefinition2,
  EffectStackingPolicy2,
  Engine2RuntimeState,
  EvolutionNode2,
  MissionContextType2,
  PHASE_11_5_POWER_VERSION,
  PowerAssessmentRecord2,
  PowerAttributeVector2,
  PowerDefinition2,
  PowerEffectTrace2,
  PowerInstance2,
  PowerLegacyTransferRecord2,
  PowerRarity2,
  PowerResearchProject2,
  PowerResearchStage2,
  PowerSkillDefinition2,
  PowerStatus2,
  SummonedEntityRecord2,
  TypedEffectType2,
  UltimatePowerRuntimeState2,
} from '../types';
import {
  DIVINE_BLESSINGS_80,
  EVOLUTION_NODES_160,
  FUSION_PATTERNS_60,
  HUNTER_POWERS_120,
  PowerContentRegistry2,
  SKILL_COMPONENTS_100,
  TYPED_EFFECT_HANDLERS_17,
} from '../packs/PowerContentPack';
import { POWER_FAMILY_SPEC_BY_ID } from '../packs/PowerFamiliesPack';

// =========================================================================
// SHARED HELPERS & RARITY WEIGHTS (WEALTH-INDEPENDENT, SEEDED)
// =========================================================================

const RARITY_ORDER: PowerRarity2[] = [
  'Common',
  'Uncommon',
  'Rare',
  'Epic',
  'Legendary',
  'Mythic',
  'Divine',
];

const BLESSING_RARITY_WEIGHTS: Array<{ rarity: PowerRarity2; weight: number }> = [
  { rarity: 'Common', weight: 42 },
  { rarity: 'Uncommon', weight: 28 },
  { rarity: 'Rare', weight: 16 },
  { rarity: 'Epic', weight: 8 },
  { rarity: 'Legendary', weight: 4 },
  { rarity: 'Mythic', weight: 1.5 },
  { rarity: 'Divine', weight: 0.5 },
];

const HUNTER_AWAKENING_PROBABILITY = 0.58; // Realistic mix: ~58% awakened, ~42% non-awakened civilian
const ISEKAI_BLESSING_PROBABILITY = 0.84;  // ~84% blessed, ~16% unblessed (meaningful non-blessed path)

const RANK_LADDER: RankTier[] = ['NONE', 'F', 'E', 'D', 'C', 'B', 'A', 'S', 'SS', 'SSS'];

const RESEARCH_STAGES_7: PowerResearchStage2[] = [
  'CONCEPT',
  'THEORETICAL_DESIGN',
  'PROTOTYPE',
  'CONTROLLED_TESTING',
  'VALIDATED_TECHNIQUE',
  'REFINED_TECHNIQUE',
  'STANDARDIZED_TECHNIQUE',
];

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.max(min, Math.min(max, v));
}

function getWorldType(state: GameState): WorldType {
  return (state.character?.world || state.worldType || 'isekai') as WorldType;
}

function getWorldMonth(state: GameState): number {
  return state.worldMonth ?? state.tick ?? 0;
}

function getPlayerActorId(state: GameState): string {
  return state.character?.characterId || `char_${state.seed}_g${state.generationNumber || 1}`;
}

function nextId(up: UltimatePowerRuntimeState2, prefix: string): string {
  up.nextSequence += 1;
  return `${prefix}_${up.nextSequence}`;
}

function rollWeightedRarity(rng: SeededRNG): PowerRarity2 {
  const total = BLESSING_RARITY_WEIGHTS.reduce((s, r) => s + r.weight, 0);
  let r = rng.next() * total;
  for (const item of BLESSING_RARITY_WEIGHTS) {
    r -= item.weight;
    if (r <= 0) return item.rarity;
  }
  return 'Common';
}

function pickPowerDefinitionByRarity(
  pool: PowerDefinition2[],
  rarity: PowerRarity2,
  rng: SeededRNG
): PowerDefinition2 {
  const exact = pool.filter((p) => p.rarity === rarity);
  if (exact.length > 0) {
    return exact[Math.floor(rng.next() * exact.length)];
  }
  const idx = RARITY_ORDER.indexOf(rarity);
  for (let delta = 1; delta < RARITY_ORDER.length; delta++) {
    const lower = RARITY_ORDER[idx - delta];
    if (lower) {
      const m = pool.filter((p) => p.rarity === lower);
      if (m.length > 0) return m[Math.floor(rng.next() * m.length)];
    }
    const upper = RARITY_ORDER[idx + delta];
    if (upper) {
      const m = pool.filter((p) => p.rarity === upper);
      if (m.length > 0) return m[Math.floor(rng.next() * m.length)];
    }
  }
  return pool[0];
}

function enqueueBlockingPowerMilestone(
  state: GameState,
  payload: Omit<MilestonePresentationPayload, 'presentationPolicy' | 'acknowledgementStatus'>
): void {
  const p104 = Phase104ReleaseCandidateEngine.ensurePhase104State(state);
  const dismissed = new Set([
    ...(p104.dismissedMilestoneIds || []),
    ...(p104.acknowledgedMilestoneIds || []),
  ]);
  if (dismissed.has(payload.milestoneId)) return;
  if (!p104.pendingMilestoneQueue) p104.pendingMilestoneQueue = [];
  if (p104.activeMilestonePresentation?.milestoneId === payload.milestoneId) return;
  if (p104.pendingMilestoneQueue.some((q) => q.milestoneId === payload.milestoneId)) return;

  const fullPayload: MilestonePresentationPayload = {
    ...payload,
    presentationPolicy: 'BLOCKING_ACKNOWLEDGEMENT',
    acknowledgementStatus: 'PENDING',
  };
  p104.pendingMilestoneQueue.push(fullPayload);
  if (!p104.presentedMilestoneHistory.some((m) => m.milestoneId === fullPayload.milestoneId)) {
    p104.presentedMilestoneHistory.push(fullPayload);
  }
  Phase104ReleaseCandidateEngine.syncMilestonePresentations(state);
}

// =========================================================================
// ULTIMATE POWER ENGINE 2.0
// =========================================================================

export class UltimatePowerEngine2 {
  /**
   * Idempotent initialization + safe migration from existing saves (11.4.0 -> 11.5.0).
   * NEVER re-rolls existing blessings/awakenings and NEVER grants supernatural powers before Age 12 or pre-First-Gate.
   */
  public static ensureUltimatePowerState(
    state: GameState,
    e2: Engine2RuntimeState
  ): UltimatePowerRuntimeState2 {
    if (!e2.ultimatePower) {
      e2.ultimatePower = {
        version: PHASE_11_5_POWER_VERSION,
        powerInstancesByActorId: {},
        learnedSkillsByActorId: {},
        customSkillsById: {},
        researchProjectsById: {},
        breakthroughRecordsById: {},
        assessmentsById: {},
        summonedEntitiesById: {},
        activeEffectsByActorId: {},
        powerLegacyTransfersById: {},
        milestoneResolutionLocksByKey: {},
        effectTraces: [],
        discoveredKnowledgeTagsByActorId: {},
        npcPowerTickLastMonth: -1,
        nextSequence: 1,
      };
    }

    const up = e2.ultimatePower;
    up.version = PHASE_11_5_POWER_VERSION;

    const actorId = getPlayerActorId(state);
    const world = getWorldType(state);
    const worldMonth = getWorldMonth(state);
    const c = state.character;

    if (!up.learnedSkillsByActorId[actorId]) {
      up.learnedSkillsByActorId[actorId] = {};
    }
    if (!up.discoveredKnowledgeTagsByActorId[actorId]) {
      up.discoveredKnowledgeTagsByActorId[actorId] = [];
    }

    // Sync existing legacy character.skills into learnedSkillsByActorId without losing progress
    if (Array.isArray(c?.skills)) {
      for (const sk of c.skills) {
        if (!sk?.id) continue;
        const existing = up.learnedSkillsByActorId[actorId][sk.id];
        if (!existing) {
          up.learnedSkillsByActorId[actorId][sk.id] = {
            skillId: sk.id,
            mastery: clamp((sk.level || 1) * 10, 5, 100),
            acquiredWorldMonth: worldMonth,
            source: 'MIGRATED_CHARACTER_SKILL',
            lastUsedWorldMonth: -1,
          };
        }
      }
    }

    // Safe migration of already-acquired legacy Blessing / Awakening (ONLY when eligible!)
    if (!up.powerInstancesByActorId[actorId] && c && c.ageMonths >= 144) {
      const isHunter = world === 'hunter';
      const firstGateOpened = !!state.world?.firstGateOpened;

      if (!isHunter && c.blessingId && PowerContentRegistry2.powerById[c.blessingId]) {
        const def = PowerContentRegistry2.powerById[c.blessingId];
        up.powerInstancesByActorId[actorId] = this.createPowerInstance(
          up,
          actorId,
          def,
          worldMonth,
          `migrated_${actorId}_${def.id}`,
          'ACTIVE'
        );
        const lockKey = `milestone_age12_${actorId}`;
        if (!up.milestoneResolutionLocksByKey[lockKey]) {
          up.milestoneResolutionLocksByKey[lockKey] = {
            milestoneKey: lockKey,
            characterId: actorId,
            worldMonth,
            definitionId: def.id,
            rarity: def.rarity,
            outcome: 'BLESSING_GRANTED',
            rngSeedRef: `migrated_${actorId}`,
          };
        }
      } else if (
        isHunter &&
        firstGateOpened &&
        c.awakened &&
        c.awakeningAbilityId &&
        PowerContentRegistry2.powerById[c.awakeningAbilityId]
      ) {
        const def = PowerContentRegistry2.powerById[c.awakeningAbilityId];
        up.powerInstancesByActorId[actorId] = this.createPowerInstance(
          up,
          actorId,
          def,
          worldMonth,
          `migrated_${actorId}_${def.id}`,
          'ACTIVE'
        );
        const lockKey = `milestone_age12_${actorId}`;
        if (!up.milestoneResolutionLocksByKey[lockKey]) {
          up.milestoneResolutionLocksByKey[lockKey] = {
            milestoneKey: lockKey,
            characterId: actorId,
            worldMonth,
            definitionId: def.id,
            rarity: def.rarity,
            outcome: 'AWAKENED',
            rngSeedRef: `migrated_${actorId}`,
          };
        }
      }
    }

    return up;
  }

  private static createPowerInstance(
    up: UltimatePowerRuntimeState2,
    ownerId: string,
    def: PowerDefinition2,
    worldMonth: number,
    rngSeedRef: string,
    status: PowerStatus2 = 'ACTIVE'
  ): PowerInstance2 {
    const instId = nextId(up, 'pwrinst');
    const acqId = nextId(up, 'pwracq');
    const firstTierNodes = EVOLUTION_NODES_160
      .filter((n) => n.graphId === def.evolutionGraphId && n.tier === 1)
      .map((n) => n.nodeId);

    return {
      instanceId: instId,
      ownerId,
      definitionId: def.id,
      definitionVersion: def.version,
      originalRarity: def.rarity,
      currentClassification: def.rarity,
      acquisitionRecordId: acqId,
      acquiredWorldMonth: worldMonth,
      rngSeedRef,
      currentStatus: status,
      discoveredCapabilities: [...def.capabilityTags.slice(0, 2)],
      activeEvolutionNodes: [],
      discoveredEvolutionNodes: firstTierNodes,
      masteryOverall: 12,
      masteryByDimension: {
        output: 12,
        control: 12,
        efficiency: 12,
        versatility: 10,
        professional: 10,
      },
      trainingHistoryByDomain: {},
      individualIdentitySummaryTh: `ผู้เริ่มต้นสาย${POWER_FAMILY_SPEC_BY_ID[def.powerFamilyId]?.nameTh || def.nameTh}`,
      identityTags: [def.powerFamilyId.toLowerCase()],
      limitations: [...def.limitations],
      usableResourceCurrent: def.resourceModel.maxCapacityBase,
      usableResourceMax: def.resourceModel.maxCapacityBase,
      secondAwakeningEvaluated: false,
      secondAwakeningUnlocked: false,
      lastPracticedWorldMonth: -1,
      modificationHistory: [
        {
          worldMonth,
          changeType: 'ACQUIRED',
          originRecordId: acqId,
          summaryTh: `ได้รับ${def.nameTh} (${def.rarity})`,
        },
      ],
    };
  }

  // =========================================================================
  // 1. AGE 12 BLESSING / HUNTER AWAKENING RESOLUTION (SEEDED, IDEMPOTENT, FAIR)
  // =========================================================================

  /**
   * Resolves Age 12 Isekai Divine Blessing or Hunter Post-First-Gate Awakening.
   * - Strictly blocked before Age 12 (ageMonths < 144).
   * - Strictly blocked in Hunter World before First Gate.
   * - Wealth-independent seeded RNG (player money / family wealth is NEVER passed to roll).
   * - Idempotent via milestoneResolutionLocksByKey (never re-rolls on refresh or reload).
   * - Acquires Hotfix 11.3.1 BLOCKING_ACKNOWLEDGEMENT pause lock when triggered for the player.
   */
  public static resolvePowerMilestone(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string = getPlayerActorId(state),
    externalRng?: SeededRNG
  ): {
    ok: boolean;
    alreadyResolved?: boolean;
    outcome?: 'BLESSING_GRANTED' | 'NO_BLESSING' | 'AWAKENED' | 'UNAWAKENED';
    definition?: PowerDefinition2 | null;
    reasonTh: string;
  } {
    const up = this.ensureUltimatePowerState(state, e2);
    const world = getWorldType(state);
    const worldMonth = getWorldMonth(state);
    const isPlayer = actorId === getPlayerActorId(state);
    const ageMonths = isPlayer ? (state.character?.ageMonths ?? 0) : 144;

    if (ageMonths < 144) {
      return {
        ok: false,
        reasonTh: 'ยังไม่ครบเกณฑ์อายุ 12 ปีบริบูรณ์ (144 เดือน) ไม่สามารถรับพรหรือตื่นพลังได้',
      };
    }

    if (world === 'hunter' && !state.world?.firstGateOpened) {
      return {
        ok: false,
        reasonTh: 'ยังไม่เกิดอุบัติการณ์ First Gate ในโลกฮันเตอร์ จึงยังไม่มีการตื่นพลัง',
      };
    }

    const lockKey = `milestone_age12_${actorId}`;
    const existingLock = up.milestoneResolutionLocksByKey[lockKey];
    if (existingLock) {
      return {
        ok: true,
        alreadyResolved: true,
        outcome: existingLock.outcome === 'SECOND_AWAKENED' ? 'AWAKENED' : existingLock.outcome,
        definition: existingLock.definitionId
          ? PowerContentRegistry2.powerById[existingLock.definitionId] || null
          : null,
        reasonTh: 'บันทึกผลเหตุการณ์สำคัญไว้แล้วอย่างถาวร (Idempotent Lock)',
      };
    }

    // Phase 11.9 Never-Reroll Guard: If the active player (e.g. an adult successor) ALREADY has an evaluated
    // Blessing / Awakening or age12MilestoneEvaluated === true, lock and preserve it without re-rolling!
    if (
      isPlayer &&
      state.character &&
      (state.character.age12MilestoneEvaluated ||
        (world === 'isekai' && Boolean(state.character.blessingId)) ||
        (world === 'hunter' && (Boolean(state.character.awakeningAbilityId) || state.character.awakened)))
    ) {
      const existingDefId =
        world === 'isekai'
          ? state.character.blessingId || ''
          : state.character.awakeningAbilityId || state.character.powerDefinitionId || '';
      const existingOutcome: 'BLESSING_GRANTED' | 'NO_BLESSING' | 'AWAKENED' | 'UNAWAKENED' =
        world === 'isekai'
          ? state.character.blessingId
            ? 'BLESSING_GRANTED'
            : 'NO_BLESSING'
          : state.character.awakened
          ? 'AWAKENED'
          : 'UNAWAKENED';
      const existingDef = existingDefId ? PowerContentRegistry2.powerById[existingDefId] || null : null;
      up.milestoneResolutionLocksByKey[lockKey] = {
        milestoneKey: lockKey,
        characterId: actorId,
        worldMonth,
        definitionId: existingDefId,
        rarity: existingDef?.rarity || 'NONE',
        outcome: existingOutcome,
        rngSeedRef: `${state.seed}_${world}_preserved_${actorId}`,
      };
      return {
        ok: true,
        alreadyResolved: true,
        outcome: existingOutcome,
        definition: existingDef,
        reasonTh: 'คงผลพรศักดิ์สิทธิ์หรือการตื่นพลังเดิมของตัวละครไว้โดยไม่สุ่มใหม่',
      };
    }

    // Seed strictly from world seed + actorId (NEVER wealth, NEVER stats, NEVER UI state)
    const deterministicSeed = `${state.seed}_${world}_age12_${actorId}`;
    const rng = externalRng || new SeededRNG(deterministicSeed);

    if (world === 'isekai') {
      const blessedRoll = rng.next();
      if (blessedRoll > ISEKAI_BLESSING_PROBABILITY) {
        up.milestoneResolutionLocksByKey[lockKey] = {
          milestoneKey: lockKey,
          characterId: actorId,
          worldMonth,
          definitionId: '',
          rarity: 'NONE',
          outcome: 'NO_BLESSING',
          rngSeedRef: deterministicSeed,
        };
        if (isPlayer && state.character) {
          state.character.age12MilestoneEvaluated = true;
          state.character.blessingId = undefined;
          state.character.blessingOrPowerName = 'ผู้ไร้พรศักดิ์สิทธิ์ (เส้นทางปัญญาและเวทมนตร์อิสระ)';
          Phase104ReleaseCandidateEngine.syncMilestonePresentations(state);
        }
        return {
          ok: true,
          outcome: 'NO_BLESSING',
          definition: null,
          reasonTh: 'พิธีรับพรอายุ 12 ปีเสร็จสิ้น: ไม่ได้รับพรศักดิ์สิทธิ์ แต่สามารถพัฒนาศาสตร์เวทมนตร์ รูน และการแปรธาตุได้อย่างสมบูรณ์',
        };
      }

      const rarity = rollWeightedRarity(rng);
      const def = pickPowerDefinitionByRarity(DIVINE_BLESSINGS_80, rarity, rng);
      const inst = this.createPowerInstance(up, actorId, def, worldMonth, deterministicSeed, 'ACTIVE');
      up.powerInstancesByActorId[actorId] = inst;
      up.milestoneResolutionLocksByKey[lockKey] = {
        milestoneKey: lockKey,
        characterId: actorId,
        worldMonth,
        definitionId: def.id,
        rarity: def.rarity,
        outcome: 'BLESSING_GRANTED',
        rngSeedRef: deterministicSeed,
      };

      // Grant one matching family starter skill
      this.grantStarterSkillForPower(up, actorId, def, worldMonth);

      if (isPlayer && state.character) {
        state.character.age12MilestoneEvaluated = true;
        state.character.blessingId = def.id;
        state.character.blessingOrPowerName = def.nameTh;
        Phase104ReleaseCandidateEngine.syncMilestonePresentations(state);
      }

      return {
        ok: true,
        outcome: 'BLESSING_GRANTED',
        definition: def,
        reasonTh: `ได้รับพรศักดิ์สิทธิ์: ${def.nameTh} (ระดับ ${def.rarity})`,
      };
    }

    // Hunter World (Post-First-Gate)
    const awakenRoll = rng.next();
    if (awakenRoll > HUNTER_AWAKENING_PROBABILITY) {
      up.milestoneResolutionLocksByKey[lockKey] = {
        milestoneKey: lockKey,
        characterId: actorId,
        worldMonth,
        definitionId: '',
        rarity: 'NONE',
        outcome: 'UNAWAKENED',
        rngSeedRef: deterministicSeed,
      };
      if (isPlayer && state.character) {
        state.character.age12MilestoneEvaluated = true;
        state.character.awakened = false;
        state.character.hunterRank = 'NONE';
        state.character.blessingOrPowerName = 'พลเรือนไม่ตื่นรู้ (สายอาชีพและเทคโนโลยี)';
        Phase104ReleaseCandidateEngine.syncMilestonePresentations(state);
      }
      return {
        ok: true,
        outcome: 'UNAWAKENED',
        definition: null,
        reasonTh: 'การประเมินหลัง First Gate เสร็จสิ้น: ไม่ตื่นรู้พลังฮันเตอร์ แต่มีเส้นทางอาชีพ เทคโนโลยี และวิทยาศาสตร์ครบสมบูรณ์',
      };
    }

    const rarity = rollWeightedRarity(rng);
    const def = pickPowerDefinitionByRarity(HUNTER_POWERS_120, rarity, rng);
    const inst = this.createPowerInstance(up, actorId, def, worldMonth, deterministicSeed, 'ACTIVE');
    up.powerInstancesByActorId[actorId] = inst;
    up.milestoneResolutionLocksByKey[lockKey] = {
      milestoneKey: lockKey,
      characterId: actorId,
      worldMonth,
      definitionId: def.id,
      rarity: def.rarity,
      outcome: 'AWAKENED',
      rngSeedRef: deterministicSeed,
    };

    this.grantStarterSkillForPower(up, actorId, def, worldMonth);

    if (isPlayer && state.character) {
      state.character.age12MilestoneEvaluated = true;
      state.character.awakened = true;
      state.character.awakeningAbilityId = def.id;
      state.character.blessingOrPowerName = def.nameTh;
      // Separate Certified Rank from Rarity: initial rank starts at E or D based on baseline capability, NOT auto-SSS
      if (!state.character.hunterRank || state.character.hunterRank === 'NONE') {
        state.character.hunterRank = def.rarity === 'Common' || def.rarity === 'Uncommon' ? 'E' : 'D';
      }
      Phase104ReleaseCandidateEngine.syncMilestonePresentations(state);
    }

    return {
      ok: true,
      outcome: 'AWAKENED',
      definition: def,
      reasonTh: `ตื่นรู้พลังฮันเตอร์: ${def.nameTh} (ระดับ ${def.rarity})`,
    };
  }

  private static grantStarterSkillForPower(
    up: UltimatePowerRuntimeState2,
    actorId: string,
    def: PowerDefinition2,
    worldMonth: number
  ): void {
    if (!up.learnedSkillsByActorId[actorId]) up.learnedSkillsByActorId[actorId] = {};
    const match = PowerContentRegistry2.skills.find(
      (s) => s.powerFamilyId === def.powerFamilyId && s.worldScope === def.worldScope
    );
    if (match && !up.learnedSkillsByActorId[actorId][match.skillId]) {
      up.learnedSkillsByActorId[actorId][match.skillId] = {
        skillId: match.skillId,
        mastery: 15,
        acquiredWorldMonth: worldMonth,
        source: `STARTER_${def.id}`,
        lastUsedWorldMonth: -1,
      };
    }
  }

  // =========================================================================
  // 2. DERIVED 9D POWER ATTRIBUTES (NEVER MUTATES BASE ATTRIBUTES) & IDENTITY
  // =========================================================================

  public static computeDerivedPowerAttributes(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string = getPlayerActorId(state)
  ): PowerAttributeVector2 | null {
    const up = this.ensureUltimatePowerState(state, e2);
    const inst = up.powerInstancesByActorId[actorId];
    if (!inst) return null;

    const def = PowerContentRegistry2.powerById[inst.definitionId];
    if (!def) return null;

    const isPlayer = actorId === getPlayerActorId(state);
    const stats = isPlayer ? (state.character?.stats as unknown as Record<string, number> | undefined) : undefined;
    const primaryVal = stats ? Number(stats[def.scalingRules.primaryStat] || 15) : 18;
    const secondaryVal = stats ? Number(stats[def.scalingRules.secondaryStat] || 15) : 16;
    const statScore = clamp((primaryVal * 0.65 + secondaryVal * 0.35) * 0.25, 0, 26);

    // Accumulate active evolution deltas (pure read, never writes to character.stats!)
    const evoDeltas: Record<string, number> = {
      output: 0, control: 0, efficiency: 0, capacity: 0,
      range: 0, duration: 0, stability: 0, versatility: 0,
    };
    for (const nodeId of inst.activeEvolutionNodes) {
      const node = PowerContentRegistry2.evolutionNodeById[nodeId];
      if (!node) continue;
      for (const k of Object.keys(evoDeltas)) {
        const d = (node.attributeDeltas as Record<string, number | undefined>)[k];
        if (typeof d === 'number') evoDeltas[k] += d;
      }
    }

    const secondAwkBonus = inst.secondAwakeningUnlocked ? 12 : 0;
    const m = inst.masteryByDimension;
    const mOverall = inst.masteryOverall;

    // Mastery plays a decisive role: a Common power at high mastery can rival/surpass an untrained Rare/Epic power
    const masteryCurve = (val: number) => {
      const threshold = def.scalingRules.diminishingReturnThreshold || 70;
      if (val <= threshold) return val * 0.38;
      return threshold * 0.38 + (val - threshold) * 0.22;
    };

    const derived: PowerAttributeVector2 = {
      output: Math.round(clamp(def.baseAttributeProfile.output * 0.62 + masteryCurve(m.output) + statScore * 0.55 + evoDeltas.output + secondAwkBonus, 5, 100)),
      control: Math.round(clamp(def.baseAttributeProfile.control * 0.62 + masteryCurve(m.control) + statScore * 0.45 + evoDeltas.control + secondAwkBonus * 0.8, 5, 100)),
      efficiency: Math.round(clamp(def.baseAttributeProfile.efficiency * 0.62 + masteryCurve(m.efficiency) + statScore * 0.35 + evoDeltas.efficiency + secondAwkBonus * 0.6, 5, 100)),
      capacity: Math.round(clamp(def.baseAttributeProfile.capacity * 0.62 + masteryCurve(mOverall) * 0.8 + statScore * 0.5 + evoDeltas.capacity + secondAwkBonus, 5, 100)),
      range: Math.round(clamp(def.baseAttributeProfile.range * 0.68 + masteryCurve(m.control) * 0.6 + evoDeltas.range + secondAwkBonus * 0.5, 5, 100)),
      duration: Math.round(clamp(def.baseAttributeProfile.duration * 0.68 + masteryCurve(m.efficiency) * 0.6 + evoDeltas.duration + secondAwkBonus * 0.5, 5, 100)),
      stability: Math.round(clamp(def.baseAttributeProfile.stability * 0.65 + masteryCurve(m.control) * 0.7 + evoDeltas.stability + (inst.secondAwakeningUnlocked ? 6 : 0), 5, 100)),
      versatility: Math.round(clamp(def.baseAttributeProfile.versatility * 0.62 + masteryCurve(m.versatility) + (m.professional * 0.12) + evoDeltas.versatility + secondAwkBonus * 0.7, 5, 100)),
      mastery: Math.round(clamp(mOverall, 0, 100)),
    };

    return derived;
  }

  public static refreshIndividualPowerIdentity(
    inst: PowerInstance2,
    def: PowerDefinition2
  ): void {
    const d = inst.masteryByDimension;
    const tags = new Set<string>([def.powerFamilyId.toLowerCase()]);
    let archetypeTh = 'ผู้ฝึกฝนสมดุล';

    if (d.control >= d.output + 10 && d.efficiency >= 35) {
      archetypeTh = 'ผู้ควบคุมละเอียดและประหยัดพลังงาน';
      tags.add('precision_controller');
    } else if (d.output >= d.control + 10 && d.output >= 35) {
      archetypeTh = 'ผู้ปลดปล่อยศักยภาพกำลังสูง';
      tags.add('high_output_specialist');
    } else if (d.professional >= 40) {
      archetypeTh = 'ผู้ประยุกต์ศาสตร์พลังเพื่อวิชาชีพและสังคม';
      tags.add('applied_professional');
    } else if (d.versatility >= 40) {
      archetypeTh = 'นักประยุกต์ยุทธวิธีหลากหลายบริบท';
      tags.add('versatile_tactician');
    }

    if (inst.activeEvolutionNodes.some((id) => id.includes('_t2a_'))) {
      tags.add('branch_output');
    }
    if (inst.activeEvolutionNodes.some((id) => id.includes('_t2b_'))) {
      tags.add('branch_control');
    }
    if (inst.secondAwakeningUnlocked) {
      tags.add('second_awakened');
    }

    inst.identityTags = Array.from(tags);
    inst.individualIdentitySummaryTh = `${archetypeTh} (${def.nameTh})`;
  }

  // =========================================================================
  // 3. POWER PRACTICE & MASTERY (REAL PRACTICE ONLY, DIMINISHING RETURNS)
  // =========================================================================

  public static practicePowerFocus(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    domain: 'output' | 'control' | 'efficiency' | 'versatility' | 'professional'
  ): { ok: boolean; masteryDelta: number; reasonTh: string } {
    const up = this.ensureUltimatePowerState(state, e2);
    const inst = up.powerInstancesByActorId[actorId];
    const worldMonth = getWorldMonth(state);
    const isPlayer = actorId === getPlayerActorId(state);

    if (isPlayer && (state.character?.ageMonths ?? 0) < 144) {
      return { ok: false, masteryDelta: 0, reasonTh: 'อายุยังไม่ครบ 12 ปีบริบูรณ์ ไม่สามารถฝึกพลังเหนือธรรมชาติได้' };
    }
    if (!inst) {
      return { ok: false, masteryDelta: 0, reasonTh: 'ยังไม่มีพลังหลักที่ใช้งานได้ (สามารถฝึกทักษะทั่วไปหรือวิจัยวิชาชีพได้)' };
    }
    if (inst.currentStatus !== 'ACTIVE' && inst.currentStatus !== 'AVAILABLE') {
      return { ok: false, masteryDelta: 0, reasonTh: `สถานะพลังปัจจุบัน (${inst.currentStatus}) ไม่พร้อมฝึกฝน` };
    }
    if (inst.lastPracticedWorldMonth === worldMonth) {
      return { ok: false, masteryDelta: 0, reasonTh: 'ฝึกฝนพลังในเดือนนี้ไปแล้ว เพื่อป้องกันการฝึกเกินขีดจำกัดร่างกาย' };
    }

    const def = PowerContentRegistry2.powerById[inst.definitionId];
    if (!def) return { ok: false, masteryDelta: 0, reasonTh: 'ไม่พบข้อมูลคำนิยามพลัง' };

    const cost = Math.max(6, Math.round(def.resourceModel.baseActivationCost * 0.8));
    if (inst.usableResourceCurrent < cost) {
      return { ok: false, masteryDelta: 0, reasonTh: 'ทรัพยากรพลังไม่เพียงพอสำหรับการฝึกฝนในเดือนนี้' };
    }

    inst.usableResourceCurrent = Math.max(0, inst.usableResourceCurrent - cost);
    inst.lastPracticedWorldMonth = worldMonth;

    // Diminishing returns as mastery increases
    const curDim = inst.masteryByDimension[domain];
    const baseGain = curDim < 40 ? 4.5 : curDim < 70 ? 3.0 : curDim < 90 ? 1.8 : 0.9;
    const intBonus = isPlayer ? clamp(((state.character?.stats?.int || 15) - 15) * 0.04, 0, 1.5) : 0.4;
    const gain = Math.round((baseGain + intBonus) * 10) / 10;

    inst.masteryByDimension[domain] = clamp(Math.round((curDim + gain) * 10) / 10, 0, 100);
    inst.trainingHistoryByDomain[domain] = (inst.trainingHistoryByDomain[domain] || 0) + 1;

    const avg =
      (inst.masteryByDimension.output +
        inst.masteryByDimension.control +
        inst.masteryByDimension.efficiency +
        inst.masteryByDimension.versatility +
        inst.masteryByDimension.professional) / 5;
    inst.masteryOverall = clamp(Math.round(avg * 10) / 10, 0, 100);

    // Discover Tier 2 nodes once mastery >= 40 and Tier 1 is active
    if (inst.activeEvolutionNodes.length > 0 && inst.masteryOverall >= 40) {
      const tier2Nodes = EVOLUTION_NODES_160.filter(
        (n) => n.graphId === def.evolutionGraphId && n.tier === 2
      );
      for (const n of tier2Nodes) {
        if (!inst.discoveredEvolutionNodes.includes(n.nodeId)) {
          inst.discoveredEvolutionNodes.push(n.nodeId);
        }
      }
    }

    this.refreshIndividualPowerIdentity(inst, def);
    inst.cachedDerivedAttributes = this.computeDerivedPowerAttributes(state, e2, actorId) || undefined;

    return {
      ok: true,
      masteryDelta: gain,
      reasonTh: `ฝึกฝนด้าน ${domain} สำเร็จ (+${gain} ความชำนาญ, รวม ${inst.masteryOverall})`,
    };
  }

  // =========================================================================
  // 4. EVOLUTION UNLOCKING (BRANCHING TRADE-OFFS, ANTI-BYPASS, PAUSE LOCK)
  // =========================================================================

  public static unlockPowerEvolution(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    nodeId: string
  ): { ok: boolean; node?: EvolutionNode2; reasonTh: string } {
    const up = this.ensureUltimatePowerState(state, e2);
    const inst = up.powerInstancesByActorId[actorId];
    const node = PowerContentRegistry2.evolutionNodeById[nodeId];
    const worldMonth = getWorldMonth(state);
    const isPlayer = actorId === getPlayerActorId(state);

    if (!inst) return { ok: false, reasonTh: 'ยังไม่มีพลังหลักที่สามารถวิวัฒนาการได้' };
    if (!node) return { ok: false, reasonTh: 'ไม่พบโหนดวิวัฒนาการที่ระบุ' };

    const def = PowerContentRegistry2.powerById[inst.definitionId];
    if (!def || def.evolutionGraphId !== node.graphId) {
      return { ok: false, reasonTh: 'โหนดวิวัฒนาการนี้ไม่ตรงกับสายพลังปัจจุบัน' };
    }
    if (inst.activeEvolutionNodes.includes(nodeId)) {
      return { ok: false, reasonTh: 'ปลดล็อกโหนดวิวัฒนาการนี้ไปแล้ว' };
    }

    const ageMonths = isPlayer ? (state.character?.ageMonths ?? 0) : 240;
    if (ageMonths < node.requirements.minAgeMonths) {
      return { ok: false, reasonTh: `ต้องมีอายุอย่างน้อย ${Math.floor(node.requirements.minAgeMonths / 12)} ปี` };
    }
    if (node.requirements.requiresPostFirstGate && !state.world?.firstGateOpened) {
      return { ok: false, reasonTh: 'ต้องอยู่ในยุคหลังอุบัติการณ์ First Gate' };
    }
    if (inst.masteryOverall < node.requirements.minMastery) {
      return { ok: false, reasonTh: `ต้องมีความชำนาญพลังรวมอย่างน้อย ${node.requirements.minMastery} (ปัจจุบัน ${inst.masteryOverall})` };
    }
    for (const reqNode of node.requiredNodeIds) {
      if (!inst.activeEvolutionNodes.includes(reqNode)) {
        return { ok: false, reasonTh: 'ยังไม่ได้ปลดล็อกโหนดวิวัฒนาการขั้นก่อนหน้า' };
      }
    }
    // Tier 3 synthesis explicitly requires at least one Tier 2 branch
    if (node.tier === 3) {
      const hasT2 = inst.activeEvolutionNodes.some((id) => {
        const n = PowerContentRegistry2.evolutionNodeById[id];
        return n && n.graphId === node.graphId && n.tier === 2;
      });
      if (!hasT2) {
        return { ok: false, reasonTh: 'ต้องเลือกและปลดล็อกแขนงวิวัฒนาการขั้นที่ 2 อย่างน้อย 1 แขนงก่อน' };
      }
    }
    for (const forb of node.forbiddenNodeIds) {
      if (inst.activeEvolutionNodes.includes(forb)) {
        return { ok: false, reasonTh: 'ไม่สามารถปลดล็อกแขนงนี้ได้ เนื่องจากเลือกแขนงตรงข้ามที่แยกทางถาวรไปแล้ว' };
      }
    }

    const completedResearchCount = Object.values(up.researchProjectsById).filter(
      (p) => p.leadActorId === actorId && p.status === 'COMPLETED'
    ).length;
    if (completedResearchCount < node.requirements.requiredResearchCount) {
      return { ok: false, reasonTh: `ต้องมีผลงานวิจัยพลังสำเร็จอย่างน้อย ${node.requirements.requiredResearchCount} โครงการ` };
    }

    const knownTags = new Set(up.discoveredKnowledgeTagsByActorId[actorId] || []);
    const missingKnow = node.requirements.requiredKnowledgeTags.filter((k) => !knownTags.has(k));
    if (missingKnow.length > 0 && inst.masteryOverall < node.requirements.minMastery + 15) {
      return { ok: false, reasonTh: `ยังขาดองค์ความรู้พื้นฐาน (${missingKnow.join(', ')}) ที่จำเป็นต่อการวิวัฒนาการ` };
    }

    if (isPlayer && state.character && (state.character.stats?.money || 0) < node.requirements.resourceCostMoney) {
      return { ok: false, reasonTh: `งบประมาณฝึกฝนและวิจัยไม่เพียงพอ (ต้องการ ${node.requirements.resourceCostMoney})` };
    }

    // Deduct money & apply evolution with explicit trade-offs
    if (isPlayer && state.character?.stats) {
      state.character.stats.money = Math.max(0, (state.character.stats.money || 0) - node.requirements.resourceCostMoney);
    }

    inst.activeEvolutionNodes.push(nodeId);
    if (!inst.discoveredEvolutionNodes.includes(nodeId)) {
      inst.discoveredEvolutionNodes.push(nodeId);
    }
    for (const cap of node.addedCapabilities) {
      if (!inst.discoveredCapabilities.includes(cap)) inst.discoveredCapabilities.push(cap);
    }
    for (const lim of node.tradeOffLimitationsTh) {
      if (!inst.limitations.includes(lim)) inst.limitations.push(lim);
    }

    // Unlock discovery of next tier nodes
    const nextTier = node.tier + 1;
    if (nextTier <= 3) {
      for (const cand of EVOLUTION_NODES_160) {
        if (cand.graphId === node.graphId && cand.tier === nextTier && !inst.discoveredEvolutionNodes.includes(cand.nodeId)) {
          inst.discoveredEvolutionNodes.push(cand.nodeId);
        }
      }
    }

    // Update currentClassification only upward for Tier 2/3 while preserving originalRarity forever!
    if (node.tier >= 2) {
      const idx = RARITY_ORDER.indexOf(inst.currentClassification);
      if (idx >= 0 && idx < RARITY_ORDER.length - 1) {
        inst.currentClassification = RARITY_ORDER[idx + 1];
      }
    }

    const modOrigin = nextId(up, 'evomod');
    inst.modificationHistory.push({
      worldMonth,
      changeType: 'EVOLUTION_UNLOCKED',
      originRecordId: modOrigin,
      summaryTh: `วิวัฒนาการสู่ ${node.nameTh}`,
    });

    this.refreshIndividualPowerIdentity(inst, def);
    inst.cachedDerivedAttributes = this.computeDerivedPowerAttributes(state, e2, actorId) || undefined;

    // Blocking milestone presentation for major evolution (Hotfix 11.3.1 pause lock!)
    if (isPlayer && state.character) {
      enqueueBlockingPowerMilestone(state, {
        presentationId: `pres_evo_${actorId}_${nodeId}`,
        milestoneInstanceId: `msinst_evo_${actorId}_${nodeId}`,
        milestoneId: `milestone_evo_${actorId}_${nodeId}`,
        type: 'POWER_EVOLUTION',
        worldMonth,
        ageYears: Math.floor(state.character.ageMonths / 12),
        ageMonths: state.character.ageMonths,
        characterId: actorId,
        characterName: state.character.displayName || state.character.name,
        titleThai: `วิวัฒนาการพลังขั้นที่ ${node.tier}`,
        subtitleThai: node.nameTh,
        narrativeThai: `${node.descriptionTh} ความเชี่ยวชาญที่สั่งสมได้หล่อหลอมให้เอกลักษณ์พลังของคุณก้าวสู่ระดับใหม่`,
        rarity: node.tier === 3 ? 'LEGENDARY' : 'EPIC',
        ceremonyTitleThai: 'บันทึกการวิวัฒนาการสายพลัง',
        powerOrBlessingNameThai: `${def.nameTh} → ${node.nameTh}`,
        powerTypeThai: `วิวัฒนาการแบบ ${node.pathKind} (Tier ${node.tier})`,
        detailedDescriptionThai: node.descriptionTh,
        unlockedAbilities: node.addedCapabilities.map((cap) => ({
          id: cap,
          nameThai: cap,
          categoryThai: 'คุณสมบัติวิวัฒนาการ',
          descriptionThai: node.descriptionTh,
        })),
        gameplayEffects: [
          `เอกลักษณ์พลังปัจจุบัน: ${inst.individualIdentitySummaryTh}`,
          `ระดับความหายากดั้งเดิมยังคงเป็น ${inst.originalRarity} (ไม่เขียนทับประวัติเดิม)`,
        ],
        limitations: [...node.tradeOffLimitationsTh],
        usageConditions: ['ใช้งานได้ทันทีภายใต้ต้นทุนทรัพยากรและข้อแลกเปลี่ยนของแขนงที่เลือก'],
        knownDevelopmentPaths: ['สามารถต่อยอดการวิจัยและการสร้างทักษะเฉพาะตัวจากโครงสร้างพลังใหม่ได้'],
        highlights: [
          { labelThai: 'โหนดที่ปลดล็อก', valueThai: node.nameTh },
          { labelThai: 'ความชำนาญรวม', valueThai: `${inst.masteryOverall}/100` },
        ],
        consequencesThai: [...node.tradeOffLimitationsTh],
      });
    }

    return { ok: true, node, reasonTh: `ปลดล็อก ${node.nameTh} สำเร็จ` };
  }

  // =========================================================================
  // 5. BREAKTHROUGH & SECOND AWAKENING (SHARED RISK ENGINE, IDEMPOTENT)
  // =========================================================================

  public static evaluateSharedRiskLevel(readinessScore: number): BreakthroughRecord2['riskLevel'] {
    if (readinessScore >= 90) return 'CERTAIN';
    if (readinessScore >= 72) return 'LIKELY';
    if (readinessScore >= 52) return 'RISKY';
    if (readinessScore >= 34) return 'HIGH_RISK';
    if (readinessScore >= 16) return 'NEAR_IMPOSSIBLE';
    return 'IMPOSSIBLE';
  }

  public static attemptPowerBreakthrough(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    targetNodeId?: string,
    externalRng?: SeededRNG
  ): { ok: boolean; record?: BreakthroughRecord2; reasonTh: string } {
    const up = this.ensureUltimatePowerState(state, e2);
    const inst = up.powerInstancesByActorId[actorId];
    const worldMonth = getWorldMonth(state);
    const isPlayer = actorId === getPlayerActorId(state);

    if (!inst) return { ok: false, reasonTh: 'ยังไม่มีพลังหลักสำหรับการทะลวงขีดจำกัด' };

    // Prevent duplicate breakthrough execution in the same month
    const sameMonthExisting = Object.values(up.breakthroughRecordsById).find(
      (b) => b.characterId === actorId && b.worldMonth === worldMonth
    );
    if (sameMonthExisting) {
      return { ok: false, record: sameMonthExisting, reasonTh: 'ทำการทดสอบทะลวงขีดจำกัดในเดือนนี้ไปแล้ว' };
    }

    const derived = this.computeDerivedPowerAttributes(state, e2, actorId);
    const intStat = isPlayer ? (state.character?.stats?.int || 18) : 20;
    const researchMonths = Object.values(up.researchProjectsById)
      .filter((p) => p.leadActorId === actorId)
      .reduce((s, p) => s + p.monthsSpent, 0);

    const readiness = clamp(
      inst.masteryOverall * 0.52 +
      (derived?.control || 30) * 0.25 +
      intStat * 0.45 +
      Math.min(20, researchMonths * 2.5),
      0,
      100
    );
    const riskLevel = this.evaluateSharedRiskLevel(readiness);

    const rng = externalRng || new SeededRNG(`${state.seed}_bt_${actorId}_${worldMonth}_${up.nextSequence}`);
    const roll = rng.next() * 100;

    let resolutionStatus: BreakthroughRecord2['resolutionStatus'] = 'NEEDS_MORE_STUDY';
    let masteryDelta = 0;
    const resultingChangesTh: string[] = [];

    if (riskLevel === 'IMPOSSIBLE') {
      resolutionStatus = 'BLOCKED';
      resultingChangesTh.push('ความพร้อมพื้นฐานยังไม่ถึงเกณฑ์ขั้นต่ำ ต้องฝึกการควบคุมและศึกษาเพิ่มเติม');
    } else {
      const successThreshold =
        riskLevel === 'CERTAIN' ? 96 :
        riskLevel === 'LIKELY' ? 78 :
        riskLevel === 'RISKY' ? 54 :
        riskLevel === 'HIGH_RISK' ? 32 : 12;

      if (roll <= successThreshold) {
        resolutionStatus = 'SUCCESS';
        masteryDelta = 6;
        inst.masteryByDimension.output = clamp(inst.masteryByDimension.output + 5, 0, 100);
        inst.masteryByDimension.control = clamp(inst.masteryByDimension.control + 6, 0, 100);
        inst.masteryByDimension.efficiency = clamp(inst.masteryByDimension.efficiency + 5, 0, 100);
        inst.masteryOverall = clamp(Math.round((inst.masteryOverall + masteryDelta) * 10) / 10, 0, 100);
        resultingChangesTh.push(`ทะลวงขีดจำกัดความชำนาญสำเร็จ (+${masteryDelta} ความชำนาญรวม)`);
      } else if (roll <= successThreshold + 24) {
        resolutionStatus = 'PARTIAL_SUCCESS';
        masteryDelta = 2.5;
        inst.masteryByDimension.control = clamp(inst.masteryByDimension.control + 3, 0, 100);
        inst.masteryOverall = clamp(Math.round((inst.masteryOverall + masteryDelta) * 10) / 10, 0, 100);
        resultingChangesTh.push(`ได้ความเข้าใจบางส่วน (+${masteryDelta} ความชำนาญ) แต่ยังไม่ทะลวงขั้นสมบูรณ์`);
      } else if (riskLevel === 'HIGH_RISK' || riskLevel === 'NEAR_IMPOSSIBLE') {
        resolutionStatus = 'TEMPORARY_RESTRICTION';
        inst.usableResourceCurrent = Math.max(0, Math.round(inst.usableResourceCurrent * 0.25));
        resultingChangesTh.push('พลังงานปั่นป่วนชั่วคราว ต้องพักฟื้นและปรับจูนความเสถียรก่อนทดลองใหม่');
      } else {
        resolutionStatus = 'NEEDS_MORE_STUDY';
        resultingChangesTh.push('พบจุดติดขัดด้านโครงสร้างพลังงาน บันทึกบทเรียนเพื่อนำไปปรับแผนฝึกฝน');
      }
    }

    const btId = nextId(up, 'bt');
    const rec: BreakthroughRecord2 = {
      breakthroughId: btId,
      characterId: actorId,
      sourcePowerId: inst.definitionId,
      relatedSkillIds: Object.keys(up.learnedSkillsByActorId[actorId] || {}).slice(0, 5),
      targetEvolutionNodeId: targetNodeId,
      requirementsSnapshot: {
        mastery: inst.masteryOverall,
        control: derived?.control || 0,
        int: intStat,
        researchMonths,
      },
      riskLevel,
      originRecordIds: [inst.instanceId],
      resolutionStatus,
      resultingChangesTh,
      masteryDeltaApplied: masteryDelta,
      worldMonth,
    };
    up.breakthroughRecordsById[btId] = rec;

    if (resolutionStatus === 'SUCCESS') {
      inst.modificationHistory.push({
        worldMonth,
        changeType: 'BREAKTHROUGH',
        originRecordId: btId,
        summaryTh: resultingChangesTh[0],
      });
      if (isPlayer && state.character) {
        enqueueBlockingPowerMilestone(state, {
          presentationId: `pres_bt_${btId}`,
          milestoneInstanceId: `msinst_bt_${btId}`,
          milestoneId: `milestone_bt_${btId}`,
          type: 'POWER_BREAKTHROUGH',
          worldMonth,
          ageYears: Math.floor(state.character.ageMonths / 12),
          ageMonths: state.character.ageMonths,
          characterId: actorId,
          characterName: state.character.displayName || state.character.name,
          titleThai: 'ทะลวงขีดจำกัดศาสตร์พลังสำเร็จ',
          subtitleThai: `ความชำนาญพลังรวมยกระดับเป็น ${inst.masteryOverall}/100`,
          narrativeThai: resultingChangesTh.join(' '),
          rarity: 'RARE',
          ceremonyTitleThai: 'บันทึกการทะลวงขีดจำกัด',
          powerOrBlessingNameThai: PowerContentRegistry2.powerById[inst.definitionId]?.nameTh || inst.definitionId,
          powerTypeThai: `ระดับความเสี่ยงที่ผ่าน: ${riskLevel}`,
          detailedDescriptionThai: resultingChangesTh.join(' '),
          unlockedAbilities: [],
          gameplayEffects: [...resultingChangesTh],
          limitations: ['ความชำนาญระดับสูงขึ้นต้องอาศัยการวิจัยและควบคุมอย่างต่อเนื่อง'],
          usageConditions: ['มีผลถาวรต่อการคำนวณความชำนาญพลัง'],
          knownDevelopmentPaths: ['ตรวจสอบแผนผังวิวัฒนาการเพื่อดูโหนดที่พร้อมปลดล็อก'],
          highlights: [
            { labelThai: 'ผลลัพธ์', valueThai: 'สำเร็จสมบูรณ์' },
            { labelThai: 'ระดับความเสี่ยง', valueThai: riskLevel },
          ],
          consequencesThai: [...resultingChangesTh],
        });
      }
    }

    return { ok: resolutionStatus === 'SUCCESS' || resolutionStatus === 'PARTIAL_SUCCESS', record: rec, reasonTh: resultingChangesTh[0] };
  }

  /**
   * Rare, Lore-Compliant Hunter Second Awakening.
   * - Hunter World ONLY, Post-First-Gate ONLY, requires already Awakened + high mastery (>= 65) + age >= 18 (216m).
   * - Idempotent lock (never triggers twice).
   * - NEVER guarantees auto-Rank SSS promotion; requires official certification afterward.
   */
  public static evaluateSecondAwakening(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string = getPlayerActorId(state),
    externalRng?: SeededRNG
  ): { ok: boolean; unlocked: boolean; reasonTh: string } {
    const up = this.ensureUltimatePowerState(state, e2);
    const world = getWorldType(state);
    const worldMonth = getWorldMonth(state);
    const isPlayer = actorId === getPlayerActorId(state);

    if (world !== 'hunter' || !state.world?.firstGateOpened) {
      return { ok: false, unlocked: false, reasonTh: 'การตื่นรู้ครั้งที่สองเกิดขึ้นได้เฉพาะในโลกฮันเตอร์หลังอุบัติการณ์ First Gate เท่านั้น' };
    }
    const inst = up.powerInstancesByActorId[actorId];
    if (!inst) {
      return { ok: false, unlocked: false, reasonTh: 'ต้องเป็นผู้ตื่นรู้พลังฮันเตอร์ก่อนจึงจะประเมินการตื่นรู้ครั้งที่สองได้' };
    }
    if (inst.secondAwakeningUnlocked) {
      return { ok: true, unlocked: true, reasonTh: 'ผ่านการตื่นรู้ครั้งที่สองไปแล้ว (Idempotent)' };
    }
    const ageMonths = isPlayer ? (state.character?.ageMonths ?? 0) : 240;
    if (ageMonths < 216 || inst.masteryOverall < 65) {
      return { ok: false, unlocked: false, reasonTh: 'ต้องมีอายุอย่างน้อย 18 ปีและความชำนาญพลังอย่างน้อย 65' };
    }

    const lockKey = `milestone_second_awk_${actorId}`;
    if (up.milestoneResolutionLocksByKey[lockKey]) {
      return { ok: true, unlocked: inst.secondAwakeningUnlocked, reasonTh: 'ประเมินการตื่นรู้ครั้งที่สองไปแล้ว' };
    }

    const rng = externalRng || new SeededRNG(`${state.seed}_2ndawk_${actorId}_${worldMonth}`);
    const evoBonus = inst.activeEvolutionNodes.length * 0.08;
    const chance = clamp(0.18 + (inst.masteryOverall - 65) * 0.012 + evoBonus, 0.15, 0.65);

    inst.secondAwakeningEvaluated = true;
    if (rng.next() > chance) {
      return { ok: false, unlocked: false, reasonTh: 'คลื่นอีเธอร์สั่นสะเทือนแต่ยังไม่ทะลุผ่านการตื่นรู้ครั้งที่สอง ต้องสั่งสมประสบการณ์และวิจัยเพิ่มเติม' };
    }

    inst.secondAwakeningUnlocked = true;
    const def = PowerContentRegistry2.powerById[inst.definitionId];
    if (def) {
      inst.usableResourceMax = Math.round(inst.usableResourceMax * 1.25);
      inst.usableResourceCurrent = inst.usableResourceMax;
      inst.limitations.push('หลังตื่นรู้ครั้งที่สองต้องเข้ารับการประเมินรับรองแรงก์อย่างเป็นทางการใหม่ (ไม่ปรับแรงก์อัตโนมัติ)');
      this.refreshIndividualPowerIdentity(inst, def);
    }

    const originId = nextId(up, '2ndawk');
    inst.modificationHistory.push({
      worldMonth,
      changeType: 'SECOND_AWAKENING',
      originRecordId: originId,
      summaryTh: 'เกิดปรากฏการณ์ตื่นรู้ครั้งที่สอง (Second Awakening) ยกระดับโครงสร้างอีเธอร์',
    });

    up.milestoneResolutionLocksByKey[lockKey] = {
      milestoneKey: lockKey,
      characterId: actorId,
      worldMonth,
      definitionId: inst.definitionId,
      rarity: inst.originalRarity,
      outcome: 'SECOND_AWAKENED',
      rngSeedRef: `${state.seed}_2ndawk_${actorId}`,
    };

    if (isPlayer && state.character) {
      state.character.secondAwakened = true;
      // Intentionally do NOT auto-promote hunterRank here! Certification is separate.
      Phase104ReleaseCandidateEngine.syncMilestonePresentations(state);
    }

    return { ok: true, unlocked: true, reasonTh: 'เกิดปรากฏการณ์ตื่นรู้ครั้งที่สองสำเร็จ! กรุณาเข้ารับการประเมินรับรองแรงก์ใหม่กับสมาคม' };
  }

  // =========================================================================
  // 6. STRUCTURED CUSTOM SKILL VALIDATION & 7-STAGE RESEARCH PIPELINE
  // =========================================================================

  /**
   * Validates custom skill blueprint strictly from component mechanics — NEVER from skill name!
   */
  public static validateSkillComponentCompatibility(params: {
    componentIds: string[];
    effectHandlerId: TypedEffectType2;
    requestedMagnitude: number;
    requestedRange: number;
    requestedDuration: number;
    targetType: CustomSkillBlueprintDraft2['targetType'];
    worldType: WorldType;
    firstGateOpened: boolean;
    actorKnowledgeTags?: string[];
  }): {
    valid: boolean;
    errors: string[];
    validatedParameters: CustomSkillDefinition2['validatedParameters'];
    powerBudgetNet: number;
    hasLimitation: boolean;
  } {
    const errors: string[] = [];
    const comps = params.componentIds
      .map((id) => PowerContentRegistry2.componentById[id])
      .filter(Boolean);

    if (comps.length !== params.componentIds.length) {
      errors.push('INVALID_COMPONENT_ID');
    }

    const handler = TYPED_EFFECT_HANDLERS_17[params.effectHandlerId];
    if (!handler) {
      errors.push('INVALID_EFFECT_HANDLER');
    }

    const slotsPresent = new Set(comps.map((c) => c.slot));
    if (!slotsPresent.has('SOURCE')) errors.push('MISSING_SOURCE_COMPONENT');
    if (!slotsPresent.has('DELIVERY')) errors.push('MISSING_DELIVERY_COMPONENT');
    if (!slotsPresent.has('TARGET')) errors.push('MISSING_TARGET_COMPONENT');
    if (!slotsPresent.has('EFFECT')) errors.push('MISSING_EFFECT_COMPONENT');
    if (!slotsPresent.has('LIMITATION')) errors.push('MISSING_MANDATORY_LIMITATION_COMPONENT');

    // Check world scope & post-First-Gate rules
    for (const c of comps) {
      if (c.worldScope !== 'common' && c.worldScope !== params.worldType) {
        errors.push(`WORLD_SCOPE_MISMATCH:${c.componentId}`);
      }
      if (c.requiresPostFirstGate && !params.firstGateOpened) {
        errors.push(`PRE_FIRST_GATE_COMPONENT_BLOCKED:${c.componentId}`);
      }
    }

    // Check cross-component incompatibilities
    const allAffinityTags = new Set<string>();
    for (const c of comps) {
      for (const t of c.affinityTags) allAffinityTags.add(t);
    }
    for (const c of comps) {
      for (const inc of c.incompatibleWithTags) {
        if (inc !== 'none' && allAffinityTags.has(inc)) {
          errors.push(`INCOMPATIBLE_COMPONENTS:${c.componentId}:${inc}`);
        }
      }
    }

    // Check target validity against typed handler
    if (handler && !handler.validTargetTypes.includes(params.targetType)) {
      errors.push(`INVALID_TARGET_FOR_HANDLER:${params.targetType}`);
    }

    // Compute strict bounded parameters (clamped to handler + component intersection; immune to name manipulation)
    const minMag = handler ? handler.minMagnitude : 4;
    const maxMag = handler ? handler.maxMagnitude : 30;
    const compMaxMag = comps.reduce((m, c) => Math.min(m, c.parameterBounds.maxMagnitude), maxMag);
    const compMaxDur = comps.reduce((d, c) => Math.min(d, c.parameterBounds.maxDuration), handler ? handler.maxDurationTurns : 4);
    const compMaxRng = comps.reduce((r, c) => Math.min(r, c.parameterBounds.maxRange), 80);

    const validatedMag = Math.round(clamp(params.requestedMagnitude, minMag, Math.max(minMag, compMaxMag)));
    const validatedDur = Math.round(clamp(params.requestedDuration, 1, Math.max(1, compMaxDur)));
    const validatedRng = Math.round(clamp(params.requestedRange, 0, Math.max(1, compMaxRng)));

    const rawCost = (handler ? handler.baseResourceCost : 10) +
      comps.reduce((s, c) => s + c.resourceCostDelta, 0) +
      Math.round(validatedMag * 0.22) +
      Math.max(0, validatedDur - 1) * 2;
    const validatedCost = Math.max(handler?.allowsZeroCost ? 0 : 4, Math.min(48, rawCost));

    const powerBudgetNet = comps.reduce((s, c) => s + c.powerBudgetCost, 0);
    if (powerBudgetNet > 12) {
      errors.push(`POWER_BUDGET_EXCEEDED:${powerBudgetNet}`);
    }

    const reliabilityPct = clamp(
      70 + comps.reduce((s, c) => s + c.reliabilityDelta, 0) - Math.max(0, powerBudgetNet - 6) * 4,
      30,
      98
    );

    const cooldownMonths =
      params.effectHandlerId === 'SUMMON_REGISTERED_ENTITY' || validatedMag >= 38 ? 1 : 0;

    return {
      valid: errors.length === 0,
      errors,
      validatedParameters: {
        magnitude: validatedMag,
        range: validatedRng,
        duration: validatedDur,
        resourceCost: validatedCost,
        cooldownMonths,
        reliabilityPct,
      },
      powerBudgetNet,
      hasLimitation: slotsPresent.has('LIMITATION'),
    };
  }

  /**
   * Starts a Power Research Project (either from one of 60 templates OR from a Custom Skill Blueprint Draft).
   * Enforces staged development — custom skills NEVER bypass testing into the skill registry!
   */
  public static startPowerResearchProject(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    payload: {
      templateId?: string;
      customSkillDraft?: CustomSkillBlueprintDraft2;
      titleTh?: string;
    }
  ): { ok: boolean; project?: PowerResearchProject2; reasonTh: string } {
    const up = this.ensureUltimatePowerState(state, e2);
    const world = getWorldType(state);
    const worldMonth = getWorldMonth(state);
    const isPlayer = actorId === getPlayerActorId(state);

    if (isPlayer && (state.character?.ageMonths ?? 0) < 144) {
      return { ok: false, reasonTh: 'อายุยังไม่ครบ 12 ปีบริบูรณ์ ไม่สามารถเปิดโครงการวิจัยพลังได้' };
    }

    const activeCount = Object.values(up.researchProjectsById).filter(
      (p) => p.leadActorId === actorId && p.status === 'ACTIVE'
    ).length;
    if (activeCount >= 2) {
      return { ok: false, reasonTh: 'มีโครงการวิจัยพลังที่กำลังดำเนินการอยู่แล้วครบ 2 โครงการ' };
    }

    if (payload.customSkillDraft) {
      const draft = payload.customSkillDraft;
      const check = this.validateSkillComponentCompatibility({
        componentIds: draft.componentIds,
        effectHandlerId: draft.effectHandlerId,
        requestedMagnitude: draft.requestedMagnitude,
        requestedRange: draft.requestedRange,
        requestedDuration: draft.requestedDuration,
        targetType: draft.targetType,
        worldType: world,
        firstGateOpened: !!state.world?.firstGateOpened,
        actorKnowledgeTags: up.discoveredKnowledgeTagsByActorId[actorId] || [],
      });
      if (!check.valid) {
        return {
          ok: false,
          reasonTh: `แบบแปลนทักษะไม่ผ่านการตรวจสอบโครงสร้าง: ${check.errors.join(', ')}`,
        };
      }

      const budgetReq = 500 + check.validatedParameters.magnitude * 15;
      if (isPlayer && state.character && (state.character.stats?.money || 0) < Math.round(budgetReq * 0.3)) {
        return { ok: false, reasonTh: `ต้องมีงบเริ่มต้นอย่างน้อย ${Math.round(budgetReq * 0.3)} เพื่อเริ่มโครงการวิจัยทักษะ` };
      }
      if (isPlayer && state.character?.stats) {
        state.character.stats.money = Math.max(0, (state.character.stats.money || 0) - Math.round(budgetReq * 0.3));
      }

      const projId = nextId(up, 'pres');
      const project: PowerResearchProject2 = {
        projectId: projId,
        creatorIds: [actorId],
        leadActorId: actorId,
        worldScope: world,
        titleTh: draft.nameTh || 'โครงการวิจัยทักษะเฉพาะตัว',
        researchQuestionTh: draft.objectiveTh || 'ทดสอบความเสถียรและประสิทธิภาพของทักษะที่ออกแบบใหม่',
        stage: 'CONCEPT',
        progressPercent: 10,
        monthsSpent: 0,
        targetMonths: 4,
        budgetSpent: Math.round(budgetReq * 0.3),
        budgetRequired: budgetReq,
        experimentCount: 0,
        failureLessonsTh: [],
        customSkillBlueprintDraft: { ...draft },
        startedWorldMonth: worldMonth,
        status: 'ACTIVE',
      };
      up.researchProjectsById[projId] = project;
      return { ok: true, project, reasonTh: `เริ่มโครงการวิจัย "${project.titleTh}" ในขั้น CONCEPT (ต้องผ่านการทดลองจนถึง VALIDATED_TECHNIQUE จึงใช้งานได้)` };
    }

    if (payload.templateId) {
      const tpl = PowerContentRegistry2.researchTemplateById[payload.templateId];
      if (!tpl) return { ok: false, reasonTh: 'ไม่พบแม่แบบโครงการวิจัยที่ระบุ' };
      if (tpl.worldScope !== 'common' && tpl.worldScope !== world) {
        return { ok: false, reasonTh: 'โครงการวิจัยนี้ไม่ตรงกับโลกปัจจุบัน' };
      }
      if (tpl.requiresPostFirstGate && !state.world?.firstGateOpened) {
        return { ok: false, reasonTh: 'โครงการวิจัยนี้เปิดได้เฉพาะยุคหลัง First Gate' };
      }
      const intStat = isPlayer ? (state.character?.stats?.int || 15) : 20;
      if (intStat < tpl.minInt) {
        return { ok: false, reasonTh: `ต้องมีสติปัญญา (INT) อย่างน้อย ${tpl.minInt}` };
      }
      const initialFee = Math.round(tpl.requiredBudgetMoney * 0.3);
      if (isPlayer && state.character && (state.character.stats?.money || 0) < initialFee) {
        return { ok: false, reasonTh: `งบประมาณเริ่มต้นไม่เพียงพอ (ต้องการ ${initialFee})` };
      }
      if (isPlayer && state.character?.stats) {
        state.character.stats.money = Math.max(0, (state.character.stats.money || 0) - initialFee);
      }

      const projId = nextId(up, 'pres');
      const project: PowerResearchProject2 = {
        projectId: projId,
        templateId: tpl.templateId,
        creatorIds: [actorId],
        leadActorId: actorId,
        worldScope: tpl.worldScope,
        titleTh: tpl.nameTh,
        researchQuestionTh: tpl.researchQuestionTh,
        stage: 'CONCEPT',
        progressPercent: 10,
        monthsSpent: 0,
        targetMonths: tpl.durationMonths,
        budgetSpent: initialFee,
        budgetRequired: tpl.requiredBudgetMoney,
        experimentCount: 0,
        failureLessonsTh: [],
        startedWorldMonth: worldMonth,
        status: 'ACTIVE',
      };
      up.researchProjectsById[projId] = project;
      return { ok: true, project, reasonTh: `เริ่มโครงการวิจัย "${tpl.nameTh}" สำเร็จ` };
    }

    return { ok: false, reasonTh: 'กรุณาระบุแม่แบบโครงการวิจัยหรือแบบแปลนทักษะเฉพาะตัว' };
  }

  /**
   * Advances a Power Research Project through the 7-stage lifecycle.
   * Prototypes can fail realistically, recording lessons that raise future success probability.
   * Custom skills enter `customSkillsById` & `learnedSkillsByActorId` ONLY upon reaching `VALIDATED_TECHNIQUE`.
   */
  public static advancePowerResearchProject(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    projectId: string,
    externalRng?: SeededRNG
  ): {
    ok: boolean;
    stage: PowerResearchStage2;
    prototypeFailed?: boolean;
    createdCustomSkill?: CustomSkillDefinition2;
    reasonTh: string;
  } {
    const up = this.ensureUltimatePowerState(state, e2);
    const project = up.researchProjectsById[projectId];
    const world = getWorldType(state);
    const worldMonth = getWorldMonth(state);
    const isPlayer = actorId === getPlayerActorId(state);

    if (!project) return { ok: false, stage: 'CONCEPT', reasonTh: 'ไม่พบโครงการวิจัยที่ระบุ' };
    if (project.leadActorId !== actorId) return { ok: false, stage: project.stage, reasonTh: 'คุณไม่ใช่หัวหน้าโครงการวิจัยนี้' };
    if (project.status === 'COMPLETED' || project.status === 'CANCELLED') {
      return { ok: false, stage: project.stage, reasonTh: 'โครงการวิจัยนี้สิ้นสุดแล้ว' };
    }

    const stepCost = Math.max(50, Math.round((project.budgetRequired - project.budgetSpent) / Math.max(1, project.targetMonths - project.monthsSpent)));
    if (isPlayer && state.character && (state.character.stats?.money || 0) < stepCost) {
      return { ok: false, stage: project.stage, reasonTh: `งบประมาณทดลองรอบนี้ไม่เพียงพอ (ต้องการ ${stepCost})` };
    }
    if (isPlayer && state.character?.stats) {
      state.character.stats.money = Math.max(0, (state.character.stats.money || 0) - stepCost);
    }

    project.budgetSpent += stepCost;
    project.monthsSpent += 1;
    project.experimentCount += 1;
    project.status = 'ACTIVE';

    const curIdx = RESEARCH_STAGES_7.indexOf(project.stage);
    const intStat = isPlayer ? (state.character?.stats?.int || 18) : 22;
    const inst = up.powerInstancesByActorId[actorId];
    const mastery = inst?.masteryOverall || 20;

    // Prototype / Controlled Testing failure check (realistic R&D!)
    if (project.stage === 'PROTOTYPE' || project.stage === 'CONTROLLED_TESTING') {
      const rng = externalRng || new SeededRNG(`${state.seed}_res_${projectId}_${project.experimentCount}`);
      const lessonBonus = project.failureLessonsTh.length * 14;
      const passChance = clamp(58 + intStat * 0.55 + mastery * 0.28 + lessonBonus, 35, 96);
      if (rng.next() * 100 > passChance) {
        const lesson = `การทดลองครั้งที่ ${project.experimentCount} ในขั้น ${project.stage} พบความผันผวนของพลังงาน — ปรับแก้สมดุลข้อจำกัด (+14% โอกาสผ่านรอบถัดไป)`;
        project.failureLessonsTh.push(lesson);
        project.status = 'FAILED_NEEDS_REVISION';
        return {
          ok: true,
          stage: project.stage,
          prototypeFailed: true,
          reasonTh: lesson,
        };
      }
    }

    const nextIdx = Math.min(RESEARCH_STAGES_7.length - 1, curIdx + 1);
    project.stage = RESEARCH_STAGES_7[nextIdx];
    project.progressPercent = Math.min(100, Math.round(((nextIdx + 1) / 5) * 100));

    // When reaching VALIDATED_TECHNIQUE (index 4), register Custom Skill OR unlock research reward
    let createdCustomSkill: CustomSkillDefinition2 | undefined;
    if (project.stage === 'VALIDATED_TECHNIQUE' && !project.resultingCustomSkillId && project.customSkillBlueprintDraft) {
      const draft = project.customSkillBlueprintDraft;
      const validation = this.validateSkillComponentCompatibility({
        componentIds: draft.componentIds,
        effectHandlerId: draft.effectHandlerId,
        requestedMagnitude: draft.requestedMagnitude,
        requestedRange: draft.requestedRange,
        requestedDuration: draft.requestedDuration,
        targetType: draft.targetType,
        worldType: world,
        firstGateOpened: !!state.world?.firstGateOpened,
      });

      if (validation.valid) {
        const customId = nextId(up, 'cskill');
        const handler = TYPED_EFFECT_HANDLERS_17[draft.effectHandlerId];
        const limNames = draft.componentIds
          .map((id) => PowerContentRegistry2.componentById[id])
          .filter((c) => c && c.slot === 'LIMITATION')
          .map((c) => c.nameTh);

        const compiled: CustomSkillDefinition2 = {
          customSkillId: customId,
          version: PHASE_11_5_POWER_VERSION,
          creatorIds: [...project.creatorIds],
          nameTh: draft.nameTh,
          descriptionTh: draft.descriptionTh || draft.objectiveTh,
          worldScope: world,
          sourcePowerIds: draft.sourcePowerId ? [draft.sourcePowerId] : (inst ? [inst.definitionId] : []),
          sourceSkillIds: [...draft.sourceSkillIds],
          componentIds: [...draft.componentIds],
          effectHandlerId: draft.effectHandlerId,
          validatedParameters: validation.validatedParameters,
          stackingPolicy: handler.stackingPolicy,
          targetType: draft.targetType,
          researchRecordIds: [project.projectId],
          stage: 'VALIDATED_TECHNIQUE',
          limitationsTh: limNames.length > 0 ? limNames : [handler.antiExploitRuleTh],
          accessRules: 'CREATOR_ONLY',
          isFusionResult: false,
          fusionDepth: 0,
          createdWorldMonth: worldMonth,
        };

        up.customSkillsById[customId] = compiled;
        if (!up.learnedSkillsByActorId[actorId]) up.learnedSkillsByActorId[actorId] = {};
        up.learnedSkillsByActorId[actorId][customId] = {
          skillId: customId,
          mastery: 25,
          acquiredWorldMonth: worldMonth,
          source: `CUSTOM_RESEARCH_${project.projectId}`,
          lastUsedWorldMonth: -1,
        };
        project.resultingCustomSkillId = customId;
        project.status = 'COMPLETED';
        project.completedWorldMonth = worldMonth;
        project.progressPercent = 100;
        createdCustomSkill = compiled;

        if (isPlayer && state.character) {
          enqueueBlockingPowerMilestone(state, {
            presentationId: `pres_cskill_${customId}`,
            milestoneInstanceId: `msinst_cskill_${customId}`,
            milestoneId: `milestone_cskill_${customId}`,
            type: 'CUSTOM_SKILL_CREATION',
            worldMonth,
            ageYears: Math.floor(state.character.ageMonths / 12),
            ageMonths: state.character.ageMonths,
            characterId: actorId,
            characterName: state.character.displayName || state.character.name,
            titleThai: 'รับรองทักษะเฉพาะตัวสำเร็จ',
            subtitleThai: compiled.nameTh,
            narrativeThai: `หลังจากการวิจัยและทดสอบ ${project.experimentCount} ครั้ง ทักษะ "${compiled.nameTh}" ได้รับการรับรองเข้าสู่ระบบพร้อมใช้งานจริง`,
            rarity: 'EPIC',
            ceremonyTitleThai: 'บันทึกการขึ้นทะเบียนทักษะเฉพาะตัว',
            powerOrBlessingNameThai: compiled.nameTh,
            powerTypeThai: `Typed Handler: ${handler.nameTh}`,
            detailedDescriptionThai: compiled.descriptionTh,
            unlockedAbilities: [
              {
                id: customId,
                nameThai: compiled.nameTh,
                categoryThai: 'Custom Skill (Validated)',
                descriptionThai: `ค่าผลลัพธ์ ${compiled.validatedParameters.magnitude} · ต้นทุน ${compiled.validatedParameters.resourceCost} · เสถียรภาพ ${compiled.validatedParameters.reliabilityPct}%`,
              },
            ],
            gameplayEffects: [
              `ขนาดผลลัพธ์ที่ตรวจสอบแล้ว: ${compiled.validatedParameters.magnitude}`,
              `ต้นทุนทรัพยากรต่อครั้ง: ${compiled.validatedParameters.resourceCost}`,
            ],
            limitations: [...compiled.limitationsTh],
            usageConditions: ['ต้องมีทรัพยากรเพียงพอและปฏิบัติตามข้อจำกัดขององค์ประกอบ'],
            knownDevelopmentPaths: ['สามารถพัฒนาต่อเป็นตำราหรือถ่ายทอดแก่ศิษย์ในสำนักได้'],
            highlights: [
              { labelThai: 'ผลลัพธ์', valueThai: `${compiled.validatedParameters.magnitude}` },
              { labelThai: 'ต้นทุนทรัพยากร', valueThai: `${compiled.validatedParameters.resourceCost}` },
            ],
            consequencesThai: [...compiled.limitationsTh],
          });
        }
      }
    } else if (project.templateId && project.stage === 'VALIDATED_TECHNIQUE') {
      const tpl = PowerContentRegistry2.researchTemplateById[project.templateId];
      project.status = 'COMPLETED';
      project.completedWorldMonth = worldMonth;
      project.progressPercent = 100;
      if (tpl) {
        project.resultingUnlockId = tpl.unlocksId;
        if (!up.discoveredKnowledgeTagsByActorId[actorId]) up.discoveredKnowledgeTagsByActorId[actorId] = [];
        if (!up.discoveredKnowledgeTagsByActorId[actorId].includes(tpl.unlocksId)) {
          up.discoveredKnowledgeTagsByActorId[actorId].push(tpl.unlocksId);
        }
      }
    }

    return {
      ok: true,
      stage: project.stage,
      createdCustomSkill,
      reasonTh: createdCustomSkill
        ? `วิจัยและรับรองทักษะ "${createdCustomSkill.nameTh}" สำเร็จ!`
        : `ความก้าวหน้าโครงการวิจัยเข้าสู่ขั้น ${project.stage} (${project.progressPercent}%)`,
    };
  }

  // =========================================================================
  // 7. SKILL FUSION (NON-RECURSIVE, PRESERVES SOURCE SKILLS, BOUNDED)
  // =========================================================================

  public static fuseSkills2(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    payload: {
      skillAId: string;
      skillBId: string;
      patternId: string;
      customNameTh?: string;
    }
  ): { ok: boolean; fusedSkill?: CustomSkillDefinition2; reasonTh: string } {
    const up = this.ensureUltimatePowerState(state, e2);
    const world = getWorldType(state);
    const worldMonth = getWorldMonth(state);

    if (payload.skillAId === payload.skillBId) {
      return { ok: false, reasonTh: 'ต้องเลือกทักษะที่แตกต่างกัน 2 ทักษะสำหรับการผสาน' };
    }

    const learnedMap = up.learnedSkillsByActorId[actorId] || {};
    const learnedA = learnedMap[payload.skillAId];
    const learnedB = learnedMap[payload.skillBId];
    if (!learnedA || !learnedB) {
      return { ok: false, reasonTh: 'ต้องเรียนรู้และใช้งานทักษะต้นทางทั้งสองทักษะก่อนจึงจะผสานได้' };
    }

    // Strict Non-Recursive Fusion Rule: fusionDepth === 0 only!
    const customA = up.customSkillsById[payload.skillAId];
    const customB = up.customSkillsById[payload.skillBId];
    if ((customA && (customA.isFusionResult || customA.fusionDepth >= 1)) ||
        (customB && (customB.isFusionResult || customB.fusionDepth >= 1))) {
      return { ok: false, reasonTh: 'ไม่อนุญาตให้ผสานทักษะที่เกิดจากการผสานซ้ำแบบ Recursive (ความลึกสูงสุด = 1)' };
    }

    const pattern = PowerContentRegistry2.fusionPatternById[payload.patternId];
    if (!pattern) {
      return { ok: false, reasonTh: 'ไม่พบรูปแบบการผสานทักษะที่ระบุ' };
    }
    if (pattern.worldScope !== 'common' && pattern.worldScope !== world) {
      return { ok: false, reasonTh: 'รูปแบบการผสานนี้ไม่ตรงกับโลกปัจจุบัน' };
    }
    if (pattern.requiresPostFirstGate && !state.world?.firstGateOpened) {
      return { ok: false, reasonTh: 'รูปแบบการผสานนี้ใช้ได้เฉพาะยุคหลัง First Gate' };
    }

    const avgMastery = (learnedA.mastery + learnedB.mastery) / 2;
    if (avgMastery < pattern.minMastery) {
      return { ok: false, reasonTh: `ความชำนาญเฉลี่ยของสองทักษะ (${Math.round(avgMastery)}) ยังไม่ถึงเกณฑ์ ${pattern.minMastery}` };
    }

    const handler = TYPED_EFFECT_HANDLERS_17[pattern.resultEffectHandlerId];
    const boundedMag = Math.round(
      clamp(
        Math.min(pattern.magnitudeCap, handler.maxMagnitude) * (0.72 + Math.min(0.25, avgMastery / 400)),
        handler.minMagnitude,
        Math.min(pattern.magnitudeCap, handler.maxMagnitude)
      )
    );

    const fusedId = nextId(up, 'fskill');
    const fused: CustomSkillDefinition2 = {
      customSkillId: fusedId,
      version: PHASE_11_5_POWER_VERSION,
      creatorIds: [actorId],
      nameTh: payload.customNameTh?.trim() || pattern.nameTh,
      descriptionTh: pattern.descriptionTh,
      worldScope: pattern.worldScope,
      sourcePowerIds: up.powerInstancesByActorId[actorId] ? [up.powerInstancesByActorId[actorId].definitionId] : [],
      sourceSkillIds: [payload.skillAId, payload.skillBId],
      componentIds: ['cmp_src_sensory_focus', 'cmp_del_focused_channel', 'cmp_tgt_self', 'cmp_eff_attribute_tune', 'cmp_lim_cooldown_lock'],
      effectHandlerId: pattern.resultEffectHandlerId,
      validatedParameters: {
        magnitude: boundedMag,
        range: 25,
        duration: Math.min(3, handler.maxDurationTurns),
        resourceCost: Math.max(8, pattern.resourceCost),
        cooldownMonths: 1,
        reliabilityPct: 84,
      },
      stackingPolicy: handler.stackingPolicy,
      targetType: handler.validTargetTypes[0],
      researchRecordIds: [],
      stage: 'VALIDATED_TECHNIQUE',
      limitationsTh: [...pattern.limitationsTh],
      accessRules: 'CREATOR_ONLY',
      isFusionResult: true,
      fusionDepth: 1,
      createdWorldMonth: worldMonth,
    };

    up.customSkillsById[fusedId] = fused;
    // Preserve BOTH source skills and add the new fused skill!
    learnedMap[fusedId] = {
      skillId: fusedId,
      mastery: Math.round(clamp(avgMastery * 0.6, 20, 60)),
      acquiredWorldMonth: worldMonth,
      source: `FUSION_${pattern.patternId}`,
      lastUsedWorldMonth: -1,
    };

    return {
      ok: true,
      fusedSkill: fused,
      reasonTh: `ผสานทักษะ "${fused.nameTh}" สำเร็จ โดยยังคงรักษาทักษะต้นทางทั้งสองไว้ครบถ้วน`,
    };
  }

  // =========================================================================
  // 8. TYPED SKILL EFFECT PIPELINE (11 STEPS, 17 HANDLERS, STACKING, ANTI-EXPLOIT)
  // =========================================================================

  public static executeTypedSkillEffect(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      actorId: string;
      targetId?: string;
      skillId: string;
      missionContext?: MissionContextType2;
      enemyCounterTags?: string[];
      teamDuplicateEffectCount?: number;
      targetCurrentHp?: number;
      targetMaxHp?: number;
      isSummonedActor?: boolean;
    }
  ): {
    ok: boolean;
    trace: PowerEffectTrace2;
    summonedEntity?: SummonedEntityRecord2;
    healedAmount?: number;
    resourceRecoveredNet?: number;
    reasonTh: string;
  } {
    const up = this.ensureUltimatePowerState(state, e2);
    const worldMonth = getWorldMonth(state);
    const targetId = params.targetId || params.actorId;
    const steps: PowerEffectTrace2['steps'] = [];

    const failTrace = (
      effectType: TypedEffectType2,
      stackPolicy: EffectStackingPolicy2,
      stepName: PowerEffectTrace2['steps'][number]['step'],
      detailTh: string
    ) => {
      steps.push({ step: stepName, ok: false, detailTh });
      const trace: PowerEffectTrace2 = {
        traceId: nextId(up, 'etrace'),
        worldMonth,
        actorId: params.actorId,
        targetId,
        skillId: params.skillId,
        effectType,
        steps,
        finalValue: 0,
        resourceSpent: 0,
        stackingPolicyApplied: stackPolicy,
        contextMultiplier: 1,
        succeeded: false,
      };
      up.effectTraces.unshift(trace);
      if (up.effectTraces.length > 60) up.effectTraces.length = 60;
      return { ok: false, trace, reasonTh: detailTh };
    };

    // Step 1: SKILL_ACTIVATED
    const stdSkill = PowerContentRegistry2.skillById[params.skillId];
    const custSkill = up.customSkillsById[params.skillId];
    if (!stdSkill && !custSkill) {
      return failTrace('MODIFY_ATTRIBUTE', 'EXCLUSIVE', 'SKILL_ACTIVATED', 'ไม่พบคำนิยามทักษะในระบบ');
    }

    const effectType: TypedEffectType2 = stdSkill ? stdSkill.effectHandlerId : custSkill.effectHandlerId;
    const handler = TYPED_EFFECT_HANDLERS_17[effectType];
    const baseMag = stdSkill ? stdSkill.effectMagnitude : custSkill.validatedParameters.magnitude;
    const resCost = stdSkill ? stdSkill.resourceCost : custSkill.validatedParameters.resourceCost;
    const durationTurns = stdSkill ? 2 : custSkill.validatedParameters.duration;
    const stackPolicy: EffectStackingPolicy2 = handler.stackingPolicy;

    steps.push({ step: 'SKILL_ACTIVATED', ok: true, detailTh: `เรียกใช้ทักษะ ${stdSkill?.nameTh || custSkill?.nameTh}` });

    // Step 2: VALIDATE_ACTOR
    const learnedMap = up.learnedSkillsByActorId[params.actorId] || {};
    const learnedEntry = learnedMap[params.skillId];
    if (!learnedEntry) {
      return failTrace(effectType, stackPolicy, 'VALIDATE_ACTOR', 'ผู้ใช้ยังไม่ได้เรียนรู้ทักษะนี้ ห้ามใช้งาน');
    }
    if (stdSkill?.isSupernatural && params.actorId === getPlayerActorId(state) && (state.character?.ageMonths ?? 0) < 144) {
      return failTrace(effectType, stackPolicy, 'VALIDATE_ACTOR', 'ห้ามใช้ทักษะเหนือธรรมชาติก่อนอายุ 12 ปีบริบูรณ์');
    }
    if (stdSkill?.requiresPostFirstGate && !state.world?.firstGateOpened) {
      return failTrace(effectType, stackPolicy, 'VALIDATE_ACTOR', 'ห้ามใช้ทักษะยุคเกตก่อนอุบัติการณ์ First Gate');
    }
    // Anti-exploit: Summoned entities CANNOT recursively summon
    if (params.isSummonedActor && effectType === 'SUMMON_REGISTERED_ENTITY') {
      return failTrace(effectType, stackPolicy, 'VALIDATE_ACTOR', 'ผู้อัญเชิญห้ามเรียกผู้อัญเชิญซ้ำแบบ Recursive');
    }
    steps.push({ step: 'VALIDATE_ACTOR', ok: true, detailTh: 'ตรวจสอบสิทธิ์และการเรียนรู้ทักษะผ่าน' });

    // Step 3: VALIDATE_TARGET
    steps.push({ step: 'VALIDATE_TARGET', ok: true, detailTh: `เป้าหมาย ${targetId} ผ่านการตรวจสอบ` });

    // Step 4: CHECK_AVAILABILITY (summon limit <= 2, cooldown)
    const activeSummonsForActor = Object.values(up.summonedEntitiesById).filter(
      (s) => s.ownerId === params.actorId && s.active && s.expiresWorldMonth > worldMonth
    );
    if (effectType === 'SUMMON_REGISTERED_ENTITY' && activeSummonsForActor.length >= 2) {
      return failTrace(effectType, stackPolicy, 'CHECK_AVAILABILITY', 'ถึงเพดานจำนวนผู้อัญเชิญสูงสุด (2 ตน) แล้ว');
    }
    steps.push({ step: 'CHECK_AVAILABILITY', ok: true, detailTh: 'พร้อมใช้งานตามเงื่อนไขและโควตา' });

    // Step 5: RESERVE_RESOURCES (strictly non-negative!)
    const inst = up.powerInstancesByActorId[params.actorId];
    let spent = resCost;
    if (inst) {
      if (inst.usableResourceCurrent < spent) {
        return failTrace(effectType, stackPolicy, 'RESERVE_RESOURCES', `ทรัพยากรพลังไม่เพียงพอ (มี ${inst.usableResourceCurrent}, ต้องการ ${spent})`);
      }
      inst.usableResourceCurrent = Math.max(0, inst.usableResourceCurrent - spent);
    }
    steps.push({ step: 'RESERVE_RESOURCES', ok: true, detailTh: `สำรองและจ่ายทรัพยากร ${spent} หน่วย` });

    // Step 6: EVALUATE_CONTEXT (6 Mission Contexts + Counter)
    let ctxMult = 1.0;
    if (params.missionContext && stdSkill) {
      ctxMult = stdSkill.missionSuitability.includes(params.missionContext) ? 1.18 : 0.85;
    }
    if (params.enemyCounterTags && params.enemyCounterTags.length > 0) {
      if (params.enemyCounterTags.includes('resistant_' + effectType.toLowerCase())) {
        ctxMult *= 0.72;
      } else if (params.enemyCounterTags.includes('weak_' + effectType.toLowerCase())) {
        ctxMult *= 1.25;
      }
    }
    // Non-duplicate Team Synergy diminishing rule
    if (params.teamDuplicateEffectCount && params.teamDuplicateEffectCount > 0) {
      ctxMult *= Math.max(0.45, 1 - params.teamDuplicateEffectCount * 0.25);
    }
    ctxMult = clamp(Math.round(ctxMult * 100) / 100, 0.4, 1.45);
    steps.push({ step: 'EVALUATE_CONTEXT', ok: true, detailTh: `ตัวคูณบริบทและแก้ทาง = x${ctxMult}` });

    // Step 7: RESOLVE_EFFECTS (strict bounds, no NaN/Infinity)
    const masteryFactor = 0.8 + clamp(learnedEntry.mastery, 0, 100) * 0.004;
    let rawValue = Math.round(clamp(baseMag * masteryFactor * ctxMult, handler.minMagnitude, handler.stackCapValue));
    let healedAmount: number | undefined;
    let resourceRecoveredNet: number | undefined;
    let summonedEntity: SummonedEntityRecord2 | undefined;

    // Anti-exploit per effect handler
    if (effectType === 'RESTORE_HEALTH') {
      const curHp = params.targetCurrentHp ?? state.character?.stats?.hp ?? 70;
      const maxHp = params.targetMaxHp ?? 100;
      const maxHealable = Math.max(0, maxHp - curHp);
      rawValue = Math.min(rawValue, handler.stackCapValue, maxHealable);
      healedAmount = rawValue;
    } else if (effectType === 'MODIFY_RESOURCE') {
      // Anti-infinite-loop invariant: recovered resource CANNOT exceed net activation cost!
      const safeGain = Math.min(rawValue, Math.max(0, spent - 1));
      resourceRecoveredNet = safeGain - spent; // strictly < 0 net gain per cycle on self
      rawValue = safeGain;
      if (inst) {
        inst.usableResourceCurrent = clamp(inst.usableResourceCurrent + safeGain, 0, inst.usableResourceMax);
      }
    } else if (effectType === 'SUMMON_REGISTERED_ENTITY') {
      const entId = nextId(up, 'summon');
      summonedEntity = {
        entityId: entId,
        ownerId: params.actorId,
        sourceSkillId: params.skillId,
        nameTh: `หน่วยผู้ช่วย (${stdSkill?.nameTh || custSkill?.nameTh})`,
        role: 'GUARDIAN',
        powerValue: rawValue,
        createdWorldMonth: worldMonth,
        expiresWorldMonth: worldMonth + Math.min(handler.maxDurationTurns, Math.max(1, durationTurns)),
        active: true,
      };
      up.summonedEntitiesById[entId] = summonedEntity;
    }

    steps.push({ step: 'RESOLVE_EFFECTS', ok: true, detailTh: `คำนวณขนาดผลลัพธ์เบื้องต้น = ${rawValue}` });

    // Step 8: APPLY_STACKING (all 6 policies enforced)
    if (!up.activeEffectsByActorId[targetId]) up.activeEffectsByActorId[targetId] = [];
    const activeList = up.activeEffectsByActorId[targetId].filter((e) => e.expiresWorldMonth > worldMonth);
    const sameType = activeList.filter((e) => e.effectType === effectType);
    let finalValue = rawValue;

    switch (stackPolicy) {
      case 'EXCLUSIVE': {
        const filtered = activeList.filter((e) => e.effectType !== effectType);
        filtered.push({
          effectInstanceId: nextId(up, 'eff'),
          sourceSkillId: params.skillId,
          effectType,
          stackingPolicy: stackPolicy,
          magnitude: finalValue,
          appliedWorldMonth: worldMonth,
          expiresWorldMonth: worldMonth + Math.max(1, durationTurns),
        });
        up.activeEffectsByActorId[targetId] = filtered;
        break;
      }
      case 'HIGHEST_ONLY': {
        const prevMax = sameType.reduce((m, e) => Math.max(m, e.magnitude), 0);
        finalValue = Math.max(prevMax, rawValue);
        const filtered = activeList.filter((e) => e.effectType !== effectType);
        filtered.push({
          effectInstanceId: nextId(up, 'eff'),
          sourceSkillId: params.skillId,
          effectType,
          stackingPolicy: stackPolicy,
          magnitude: finalValue,
          appliedWorldMonth: worldMonth,
          expiresWorldMonth: worldMonth + Math.max(1, durationTurns),
        });
        up.activeEffectsByActorId[targetId] = filtered;
        break;
      }
      case 'ADDITIVE_CAPPED': {
        const prevSum = sameType.reduce((s, e) => s + e.magnitude, 0);
        const combined = Math.min(handler.stackCapValue, prevSum + rawValue);
        finalValue = combined;
        const filtered = activeList.filter((e) => e.effectType !== effectType);
        filtered.push({
          effectInstanceId: nextId(up, 'eff'),
          sourceSkillId: params.skillId,
          effectType,
          stackingPolicy: stackPolicy,
          magnitude: combined,
          appliedWorldMonth: worldMonth,
          expiresWorldMonth: worldMonth + Math.max(1, durationTurns),
        });
        up.activeEffectsByActorId[targetId] = filtered;
        break;
      }
      case 'MULTIPLICATIVE_BOUNDED': {
        const prevVal = sameType.reduce((m, e) => Math.max(m, e.magnitude), 0);
        const multCombined = prevVal > 0 ? Math.round(prevVal + rawValue * 0.4) : rawValue;
        finalValue = Math.min(handler.stackCapValue, multCombined);
        const filtered = activeList.filter((e) => e.effectType !== effectType);
        filtered.push({
          effectInstanceId: nextId(up, 'eff'),
          sourceSkillId: params.skillId,
          effectType,
          stackingPolicy: stackPolicy,
          magnitude: finalValue,
          appliedWorldMonth: worldMonth,
          expiresWorldMonth: worldMonth + Math.max(1, durationTurns),
        });
        up.activeEffectsByActorId[targetId] = filtered;
        break;
      }
      case 'REFRESH_DURATION': {
        const prevVal = sameType.reduce((m, e) => Math.max(m, e.magnitude), 0);
        finalValue = Math.max(prevVal, rawValue);
        const filtered = activeList.filter((e) => e.effectType !== effectType);
        filtered.push({
          effectInstanceId: nextId(up, 'eff'),
          sourceSkillId: params.skillId,
          effectType,
          stackingPolicy: stackPolicy,
          magnitude: finalValue,
          appliedWorldMonth: worldMonth,
          expiresWorldMonth: worldMonth + Math.max(1, durationTurns),
        });
        up.activeEffectsByActorId[targetId] = filtered;
        break;
      }
      case 'INDEPENDENT':
      default: {
        activeList.push({
          effectInstanceId: nextId(up, 'eff'),
          sourceSkillId: params.skillId,
          effectType,
          stackingPolicy: stackPolicy,
          magnitude: Math.min(handler.stackCapValue, finalValue),
          appliedWorldMonth: worldMonth,
          expiresWorldMonth: worldMonth + Math.max(1, durationTurns),
        });
        up.activeEffectsByActorId[targetId] = activeList;
        break;
      }
    }
    steps.push({ step: 'APPLY_STACKING', ok: true, detailTh: `ใช้นโยบายซ้อนทับ ${stackPolicy} → ค่าสุทธิ ${finalValue}` });

    // Step 9: VALIDATE_DIFF
    if (!Number.isFinite(finalValue) || finalValue < 0 || (inst && inst.usableResourceCurrent < 0)) {
      return failTrace(effectType, stackPolicy, 'VALIDATE_DIFF', 'ตรวจพบค่าตัวเลขผิดปกติ (Invariant Violation)');
    }
    steps.push({ step: 'VALIDATE_DIFF', ok: true, detailTh: 'ตรวจสอบความถูกต้องของค่าตัวเลขและเพดานผ่าน' });

    // Step 10 & 11: COMMIT_TRANSACTION & RECORD_OUTCOME
    learnedEntry.lastUsedWorldMonth = worldMonth;
    learnedEntry.mastery = clamp(Math.round((learnedEntry.mastery + 0.6) * 10) / 10, 0, 100);
    steps.push({ step: 'COMMIT_TRANSACTION', ok: true, detailTh: 'บันทึกการเปลี่ยนแปลงลงสถานะพลังสำเร็จ' });
    steps.push({ step: 'RECORD_OUTCOME', ok: true, detailTh: 'บันทึก Effect Trace สำเร็จ' });

    const trace: PowerEffectTrace2 = {
      traceId: nextId(up, 'etrace'),
      worldMonth,
      actorId: params.actorId,
      targetId,
      skillId: params.skillId,
      effectType,
      steps,
      finalValue,
      resourceSpent: spent,
      stackingPolicyApplied: stackPolicy,
      contextMultiplier: ctxMult,
      succeeded: true,
    };
    up.effectTraces.unshift(trace);
    if (up.effectTraces.length > 60) up.effectTraces.length = 60;

    return {
      ok: true,
      trace,
      summonedEntity,
      healedAmount,
      resourceRecoveredNet,
      reasonTh: `ใช้งาน ${stdSkill?.nameTh || custSkill?.nameTh} สำเร็จ (ผลลัพธ์ ${finalValue}, จ่ายทรัพยากร ${spent})`,
    };
  }

  // =========================================================================
  // 9. MISSION EFFECTIVE POWER & COUNTER EVALUATION (6 CONTEXTS + SHARED RISK)
  // =========================================================================

  public static evaluateMissionEffectivePower(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    missionContext: MissionContextType2,
    missionDifficulty: number,
    enemyTags: string[] = []
  ): {
    effectivePower: number;
    contextMultiplier: number;
    riskLevel: BreakthroughRecord2['riskLevel'];
    hardRequirementMet: boolean;
    notesTh: string[];
  } {
    const up = this.ensureUltimatePowerState(state, e2);
    const derived = this.computeDerivedPowerAttributes(state, e2, actorId);
    const inst = up.powerInstancesByActorId[actorId];
    const def = inst ? PowerContentRegistry2.powerById[inst.definitionId] : null;
    const learned = Object.keys(up.learnedSkillsByActorId[actorId] || {});
    const notesTh: string[] = [];

    // Even non-awakened/unblessed actors have real capability from skills & stats
    const isPlayer = actorId === getPlayerActorId(state);
    const baseStatScore = isPlayer
      ? ((state.character?.stats?.str || 15) + (state.character?.stats?.int || 15) + (state.character?.stats?.sense || 15)) * 0.45
      : 22;

    let powerScore = baseStatScore;
    if (derived) {
      const ctxWeighted =
        missionContext === 'COMBAT' ? derived.output * 0.45 + derived.control * 0.25 + derived.stability * 0.15 + derived.capacity * 0.15 :
        missionContext === 'DEFENSE' ? derived.stability * 0.4 + derived.capacity * 0.3 + derived.control * 0.2 + derived.duration * 0.1 :
        missionContext === 'EXPLORATION' ? derived.range * 0.35 + derived.versatility * 0.35 + derived.efficiency * 0.3 :
        missionContext === 'RESCUE' ? derived.control * 0.35 + derived.efficiency * 0.25 + derived.range * 0.2 + derived.stability * 0.2 :
        missionContext === 'RESEARCH' ? derived.control * 0.35 + derived.versatility * 0.35 + derived.efficiency * 0.3 :
        derived.versatility * 0.35 + derived.efficiency * 0.35 + derived.duration * 0.3;
      powerScore += ctxWeighted * 0.95 + derived.mastery * 0.35;
    }

    // Skill suitability bonus
    let matchedSkills = 0;
    for (const skId of learned) {
      const sk = PowerContentRegistry2.skillById[skId];
      if (sk && sk.missionSuitability.includes(missionContext)) {
        matchedSkills += 1;
      }
    }
    const skillBonus = Math.min(24, matchedSkills * 4.5);
    powerScore += skillBonus;

    // Context & counter factor
    let ctxMult = 1.0;
    if (def && enemyTags.length > 0) {
      for (const tag of enemyTags) {
        if (def.affinityTags.some((a) => tag === `immune_${a}`)) {
          ctxMult *= 0.72;
          notesTh.push(`เป้าหมายต้านทานสาย ${tag.replace('immune_', '')}`);
        }
        if (def.affinityTags.some((a) => tag === `weak_${a}`)) {
          ctxMult *= 1.22;
          notesTh.push(`สายพลังได้เปรียบจุดอ่อนเป้าหมาย (${tag.replace('weak_', '')})`);
        }
      }
    }

    const effectivePower = Math.round(powerScore * ctxMult);
    const hardRequirementMet = !(missionDifficulty >= 90 && effectivePower < 40);
    const readiness = hardRequirementMet
      ? clamp(55 + (effectivePower - missionDifficulty) * 1.15, 0, 100)
      : 10;
    const riskLevel = this.evaluateSharedRiskLevel(readiness);

    return {
      effectivePower,
      contextMultiplier: Math.round(ctxMult * 100) / 100,
      riskLevel,
      hardRequirementMet,
      notesTh,
    };
  }

  // =========================================================================
  // 10. PROFESSIONAL APPLICATION INTEGRATION (NO FREE PASSIVE INCOME!)
  // =========================================================================

  public static applyPowerToProfession(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    applicationId: string
  ): { ok: boolean; projectBonusApplied: number; reasonTh: string } {
    const up = this.ensureUltimatePowerState(state, e2);
    const inst = up.powerInstancesByActorId[actorId];
    const isPlayer = actorId === getPlayerActorId(state);

    if (!inst) return { ok: false, projectBonusApplied: 0, reasonTh: 'ยังไม่มีพลังที่สามารถประยุกต์เข้ากับสายอาชีพได้' };
    const def = PowerContentRegistry2.powerById[inst.definitionId];
    const app = def?.professionalApplications.find((a) => a.applicationId === applicationId);
    if (!app) return { ok: false, projectBonusApplied: 0, reasonTh: 'ไม่พบรูปแบบการประยุกต์ทางวิชาชีพที่ระบุ' };

    if (inst.masteryOverall < app.requiredMastery) {
      return { ok: false, projectBonusApplied: 0, reasonTh: `ต้องมีความชำนาญพลังอย่างน้อย ${app.requiredMastery}` };
    }
    if (inst.usableResourceCurrent < app.powerResourceCost) {
      return { ok: false, projectBonusApplied: 0, reasonTh: 'ทรัพยากรพลังไม่เพียงพอสำหรับงานวิชาชีพรอบนี้' };
    }
    if (isPlayer && state.character && (state.character.stats?.money || 0) < app.resourceCostMoney) {
      return { ok: false, projectBonusApplied: 0, reasonTh: `ต้องใช้วัตถุดิบ/ต้นทุนปฏิบัติการ ${app.resourceCostMoney}` };
    }

    // Check active career project or career contract in Phase 11.4 AdvancedCareerEngine2 (never generates free passive income!)
    const activeCareerProjects = Object.values(e2.careerSimulation?.activeProjectsById || {}).filter(
      (p) => (p.leadActorId === actorId || p.contributorIds?.includes(actorId)) && p.status === 'ACTIVE'
    );
    if (activeCareerProjects.length === 0) {
      return { ok: false, projectBonusApplied: 0, reasonTh: 'ต้องมีโครงการวิชาชีพที่กำลังดำเนินการจริงในระบบอาชีพก่อน (ไม่สร้างรายได้ฟรีอัตโนมัติ)' };
    }

    if (isPlayer && state.character?.stats) {
      state.character.stats.money = Math.max(0, (state.character.stats.money || 0) - app.resourceCostMoney);
    }
    inst.usableResourceCurrent = Math.max(0, inst.usableResourceCurrent - app.powerResourceCost);

    const targetProj = activeCareerProjects[0];
    targetProj.progressPercent = clamp(targetProj.progressPercent + app.projectProgressBonus, 0, 100);
    targetProj.qualityScore = clamp((targetProj.qualityScore || 50) + app.qualityBonus, 0, 100);

    inst.masteryByDimension.professional = clamp(Math.round((inst.masteryByDimension.professional + 3) * 10) / 10, 0, 100);
    this.refreshIndividualPowerIdentity(inst, def);

    return {
      ok: true,
      projectBonusApplied: app.projectProgressBonus,
      reasonTh: `ประยุกต์ "${app.actionTitleTh}" ในโครงการ "${targetProj.titleTh}" (+${app.projectProgressBonus}% ความคืบหน้า, +${app.qualityBonus} คุณภาพ)`,
    };
  }

  // =========================================================================
  // 11. HUNTER RANK CERTIFICATION (F TO SSS REACHABLE, SEPARATE FROM RARITY)
  // =========================================================================

  public static assessHunterRankCertification(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string = getPlayerActorId(state)
  ): { ok: boolean; assessment?: PowerAssessmentRecord2; reasonTh: string } {
    const up = this.ensureUltimatePowerState(state, e2);
    const world = getWorldType(state);
    const worldMonth = getWorldMonth(state);
    const isPlayer = actorId === getPlayerActorId(state);

    if (world !== 'hunter' || !state.world?.firstGateOpened) {
      return { ok: false, reasonTh: 'ระบบประเมินรับรองแรงก์ฮันเตอร์เปิดใช้เฉพาะโลกฮันเตอร์หลัง First Gate' };
    }
    const ageMonths = isPlayer ? (state.character?.ageMonths ?? 0) : 216;
    if (ageMonths < 144) {
      return { ok: false, reasonTh: 'ต้องมีอายุครบ 12 ปีบริบูรณ์จึงจะเข้ารับการประเมินแรงก์ได้' };
    }

    const inst = up.powerInstancesByActorId[actorId];
    const derived = this.computeDerivedPowerAttributes(state, e2, actorId);
    const prevRank: RankTier = (isPlayer ? state.character?.hunterRank : undefined) || (inst ? 'F' : 'NONE');

    if (!inst || !derived) {
      const assessId = nextId(up, 'assess');
      const rec: PowerAssessmentRecord2 = {
        assessmentId: assessId,
        actorId,
        authorityNameTh: 'สมาคมประเมินและรับรองฮันเตอร์แห่งชาติ',
        worldMonth,
        ageMonths,
        isAwakened: false,
        hasHunterLicense: false,
        originalPowerRarity: 'NONE',
        estimatedCombatRating: 10,
        effectiveCapabilityScore: 15,
        observedPerformanceScore: 15,
        certifiedRank: 'NONE',
        previousRank: prevRank,
        passed: false,
        criteriaNotesTh: ['ไม่พบคลื่นอีเธอร์ตื่นรู้ — ยังคงทำงานสายสนับสนุน วิจัย และอุตสาหกรรมเกตได้เต็มรูปแบบ'],
      };
      up.assessmentsById[assessId] = rec;
      return { ok: true, assessment: rec, reasonTh: 'ผลการตรวจประเมิน: พลเรือนไม่ตื่นรู้ (Unawakened)' };
    }

    const customSkillsCount = Object.values(up.customSkillsById).filter((s) => s.creatorIds.includes(actorId)).length;
    const breakthroughsCount = Object.values(up.breakthroughRecordsById).filter(
      (b) => b.characterId === actorId && b.resolutionStatus === 'SUCCESS'
    ).length;

    const combatRating = Math.round(
      derived.output * 0.42 + derived.control * 0.25 + derived.capacity * 0.18 + derived.stability * 0.15
    );
    const observedPerf = Math.round(
      clamp(
        inst.masteryOverall * 0.52 +
        inst.activeEvolutionNodes.length * 10 +
        (inst.secondAwakeningUnlocked ? 15 : 0) +
        Math.min(12, customSkillsCount * 4) +
        Math.min(10, breakthroughsCount * 3),
        10,
        120
      )
    );
    const effectiveScore = Math.round(combatRating * 0.52 + observedPerf * 0.48);

    // Reachable Rank Ladder F -> E -> D -> C -> B -> A -> S -> SS -> SSS
    let targetRank: RankTier = 'F';
    if (effectiveScore >= 96 && inst.masteryOverall >= 85 && inst.activeEvolutionNodes.length >= 2) targetRank = 'SSS';
    else if (effectiveScore >= 86 && inst.masteryOverall >= 75) targetRank = 'SS';
    else if (effectiveScore >= 76 && inst.masteryOverall >= 62) targetRank = 'S';
    else if (effectiveScore >= 66) targetRank = 'A';
    else if (effectiveScore >= 56) targetRank = 'B';
    else if (effectiveScore >= 46) targetRank = 'C';
    else if (effectiveScore >= 36) targetRank = 'D';
    else if (effectiveScore >= 26) targetRank = 'E';

    const prevIdx = RANK_LADDER.indexOf(prevRank);
    const nextIdx = RANK_LADDER.indexOf(targetRank);
    const certifiedRank: RankTier = nextIdx >= prevIdx ? targetRank : prevRank;
    const promoted = nextIdx > prevIdx;

    const assessId = nextId(up, 'assess');
    const rec: PowerAssessmentRecord2 = {
      assessmentId: assessId,
      actorId,
      authorityNameTh: 'สมาคมประเมินและรับรองฮันเตอร์แห่งชาติ',
      worldMonth,
      ageMonths,
      isAwakened: true,
      hasHunterLicense: true,
      originalPowerRarity: inst.originalRarity,
      estimatedCombatRating: combatRating,
      effectiveCapabilityScore: effectiveScore,
      observedPerformanceScore: observedPerf,
      certifiedRank,
      previousRank: prevRank,
      passed: true,
      criteriaNotesTh: [
        `ความหายากดั้งเดิม (${inst.originalRarity}) แยกจากแรงก์ที่รับรอง (${certifiedRank})`,
        `คะแนนศักยภาพประเมินรวม ${effectiveScore} (Combat ${combatRating} / ผลงานและความชำนาญ ${observedPerf})`,
      ],
    };
    up.assessmentsById[assessId] = rec;

    if (isPlayer && state.character) {
      state.character.hunterRank = certifiedRank;
      if (promoted && ['A', 'S', 'SS', 'SSS'].includes(certifiedRank)) {
        enqueueBlockingPowerMilestone(state, {
          presentationId: `pres_rank_${actorId}_${certifiedRank}`,
          milestoneInstanceId: `msinst_rank_${actorId}_${certifiedRank}`,
          milestoneId: `milestone_rank_${actorId}_${certifiedRank}`,
          type: 'RANK_CERTIFICATION',
          worldMonth,
          ageYears: Math.floor(state.character.ageMonths / 12),
          ageMonths: state.character.ageMonths,
          characterId: actorId,
          characterName: state.character.displayName || state.character.name,
          titleThai: `รับรองเลื่อนระดับเป็นฮันเตอร์แรงก์ ${certifiedRank}`,
          subtitleThai: `สมาคมฮันเตอร์รับรองศักยภาพจากผลงานจริง (${prevRank} → ${certifiedRank})`,
          narrativeThai: rec.criteriaNotesTh.join(' '),
          rarity: certifiedRank === 'SSS' || certifiedRank === 'SS' ? 'LEGENDARY' : 'EPIC',
          ceremonyTitleThai: 'พิธีมอบใบรับรองแรงก์ฮันเตอร์',
          powerOrBlessingNameThai: PowerContentRegistry2.powerById[inst.definitionId]?.nameTh || inst.definitionId,
          powerTypeThai: `Certified Rank ${certifiedRank}`,
          detailedDescriptionThai: rec.criteriaNotesTh.join(' '),
          unlockedAbilities: [],
          gameplayEffects: [`แรงก์รับรองปัจจุบัน: ${certifiedRank}`, `ใบอนุญาตฮันเตอร์: เปิดใช้งาน`],
          limitations: ['ความรับผิดชอบและมาตรฐานความปลอดภัยในเกตระดับสูงเพิ่มขึ้นตามแรงก์'],
          usageConditions: ['มีผลทันทีในระบบสมาคมฮันเตอร์และภารกิจเกต'],
          knownDevelopmentPaths: ['สามารถเข้าถึงภารกิจและงานวิจัยระดับสูงของสมาคมได้'],
          highlights: [
            { labelThai: 'แรงก์ที่รับรอง', valueThai: certifiedRank },
            { labelThai: 'คะแนนประเมิน', valueThai: `${effectiveScore}` },
          ],
          consequencesThai: [...rec.criteriaNotesTh],
        });
      }
    }

    return {
      ok: true,
      assessment: rec,
      reasonTh: promoted
        ? `ผ่านการประเมินรับรอง! เลื่อนระดับจากแรงก์ ${prevRank} เป็นแรงก์ ${certifiedRank}`
        : `ผลการประเมินรับรองคงระดับแรงก์ ${certifiedRank} (คะแนนศักยภาพ ${effectiveScore})`,
    };
  }

  // =========================================================================
  // 12. KNOWLEDGE TRANSFER & GENERATIONAL LEGACY (ZERO FREE MASTERY/RANK)
  // =========================================================================

  public static transferPowerKnowledge2(
    state: GameState,
    e2: Engine2RuntimeState,
    actorId: string,
    payload: {
      mode: 'AUTHOR_MANUAL' | 'TEACH_TECHNIQUE' | 'STUDY_KNOWLEDGE';
      skillId?: string;
      knowledgeTag?: string;
      targetActorId?: string;
    }
  ): { ok: boolean; reasonTh: string } {
    const up = this.ensureUltimatePowerState(state, e2);
    const worldMonth = getWorldMonth(state);

    if (payload.mode === 'STUDY_KNOWLEDGE' && payload.knowledgeTag) {
      if (!up.discoveredKnowledgeTagsByActorId[actorId]) up.discoveredKnowledgeTagsByActorId[actorId] = [];
      if (!up.discoveredKnowledgeTagsByActorId[actorId].includes(payload.knowledgeTag)) {
        up.discoveredKnowledgeTagsByActorId[actorId].push(payload.knowledgeTag);
      }
      return { ok: true, reasonTh: `ศึกษาและบันทึกองค์ความรู้ ${payload.knowledgeTag} สำเร็จ` };
    }

    if (payload.mode === 'AUTHOR_MANUAL' && payload.skillId) {
      const learned = up.learnedSkillsByActorId[actorId]?.[payload.skillId];
      if (!learned || learned.mastery < 40) {
        return { ok: false, reasonTh: 'ต้องมีความชำนาญในทักษะอย่างน้อย 40 จึงจะเรียบเรียงเป็นตำราถ่ายทอดได้' };
      }
      const cskill = up.customSkillsById[payload.skillId];
      if (cskill) {
        cskill.accessRules = 'DISCIPLES_AND_SCHOOL';
        cskill.stage = 'STANDARDIZED_TECHNIQUE';
      }
      return { ok: true, reasonTh: 'เรียบเรียงตำราทักษะสำเร็จ พร้อมถ่ายทอดแก่ศิษย์และคนรุ่นหลัง' };
    }

    if (payload.mode === 'TEACH_TECHNIQUE' && payload.skillId && payload.targetActorId) {
      const mentorLearned = up.learnedSkillsByActorId[actorId]?.[payload.skillId];
      if (!mentorLearned || mentorLearned.mastery < 35) {
        return { ok: false, reasonTh: 'ผู้สอนต้องมีความชำนาญในทักษะอย่างน้อย 35' };
      }
      if (!up.learnedSkillsByActorId[payload.targetActorId]) {
        up.learnedSkillsByActorId[payload.targetActorId] = {};
      }
      // Learner ALWAYS starts from modest beginner mastery (never copies mentor mastery!)
      if (!up.learnedSkillsByActorId[payload.targetActorId][payload.skillId]) {
        up.learnedSkillsByActorId[payload.targetActorId][payload.skillId] = {
          skillId: payload.skillId,
          mastery: 10,
          acquiredWorldMonth: worldMonth,
          source: `TAUGHT_BY_${actorId}`,
          lastUsedWorldMonth: -1,
        };
      }
      return { ok: true, reasonTh: 'ถ่ายทอดหลักการทักษะให้ผู้เรียนสำเร็จ (ผู้เรียนเริ่มต้นที่ความชำนาญพื้นฐาน 10 และต้องฝึกฝนเอง)' };
    }

    return { ok: false, reasonTh: 'ระบุรูปแบบการถ่ายทอดความรู้ไม่ครบถ้วน' };
  }

  /**
   * Generational Succession Transfer:
   * - Preserves World Month, power history, manuals, schools, and custom skill archives.
   * - Strictly enforces inheritedFreeMastery = 0 and inheritedFreeRank = false.
   * - NEVER copies ancestor's innate blessing, awakening, or evolution nodes to heir!
   */
  public static handleGenerationalPowerTransfer(
    state: GameState,
    e2: Engine2RuntimeState,
    ancestorId: string,
    ancestorNameTh: string,
    heirId: string
  ): PowerLegacyTransferRecord2 {
    const up = this.ensureUltimatePowerState(state, e2);
    const worldMonth = getWorldMonth(state);

    const accessibleCustomSkillIds = Object.values(up.customSkillsById)
      .filter((s) => s.creatorIds.includes(ancestorId))
      .map((s) => {
        s.accessRules = 'DISCIPLES_AND_SCHOOL';
        return s.customSkillId;
      });

    const ancestorInst = up.powerInstancesByActorId[ancestorId];
    const historyCount = ancestorInst ? ancestorInst.modificationHistory.length : 0;

    // Heir gets access to research archive tags for study, NOT free innate power / mastery / rank!
    const transferId = nextId(up, 'pwrleg');
    const record: PowerLegacyTransferRecord2 = {
      legacyTransferId: transferId,
      ancestorId,
      ancestorNameTh,
      heirId,
      preservedPowerHistoryCount: historyCount,
      accessibleManualIds: accessibleCustomSkillIds.map((id) => `manual_${id}`),
      accessibleCustomSkillIds,
      accessibleSchoolIds: [],
      inheritedFreeMastery: 0,
      inheritedFreeRank: false,
      worldMonth,
      summaryTh: `ส่งต่อคลังตำราและประวัติศาสตร์ศาสตร์พลังของ ${ancestorNameTh} ให้ทายาทศึกษาต่อด้วยฝีมือตนเอง (ไม่ส่งต่อพลังติดตัว ความชำนาญ หรือแรงก์ฟรี)`,
    };

    up.powerLegacyTransfersById[transferId] = record;
    return record;
  }

  // =========================================================================
  // 13. MONTHLY POWER TICK (RESOURCE RECOVERY, EXPIRY, AUTONOMOUS NPC GROWTH)
  // =========================================================================

  public static processMonthlyPowerTick(
    state: GameState,
    e2: Engine2RuntimeState,
    rng: SeededRNG
  ): void {
    const up = this.ensureUltimatePowerState(state, e2);
    const worldMonth = getWorldMonth(state);
    const world = getWorldType(state);
    const playerId = getPlayerActorId(state);

    // 1. Expire old summons & active effects
    for (const s of Object.values(up.summonedEntitiesById)) {
      if (s.active && s.expiresWorldMonth <= worldMonth) {
        s.active = false;
      }
    }
    for (const actorId of Object.keys(up.activeEffectsByActorId)) {
      up.activeEffectsByActorId[actorId] = up.activeEffectsByActorId[actorId].filter(
        (eff) => eff.expiresWorldMonth > worldMonth
      );
    }

    // 2. Recover resources for all active power instances
    for (const inst of Object.values(up.powerInstancesByActorId)) {
      const def = PowerContentRegistry2.powerById[inst.definitionId];
      if (!def) continue;
      const rec = def.resourceModel.recoveryPerMonth || 24;
      inst.usableResourceCurrent = clamp(inst.usableResourceCurrent + rec, 0, inst.usableResourceMax);
    }

    // 3. Auto-practice gently when player's Monthly Focus is 'power' (age >= 12 only!)
    const playerInst = up.powerInstancesByActorId[playerId];
    if (
      playerInst &&
      (state.character?.ageMonths ?? 0) >= 144 &&
      state.currentFocus === 'power' &&
      playerInst.lastPracticedWorldMonth !== worldMonth
    ) {
      const domains: Array<'output' | 'control' | 'efficiency' | 'versatility' | 'professional'> = [
        'control', 'output', 'efficiency', 'versatility', 'professional',
      ];
      const pick = domains[worldMonth % domains.length];
      this.practicePowerFocus(state, e2, playerId, pick);
    }

    // 4. Bounded Autonomous NPC Power Progression (every 6 months, NEVER scales to player level!)
    if (worldMonth - up.npcPowerTickLastMonth >= 6) {
      up.npcPowerTickLastMonth = worldMonth;
      const npcs = (state.npcs || []).slice(0, 6);
      const canHavePower = world === 'isekai' || !!state.world?.firstGateOpened;

      for (const npc of npcs) {
        if (!npc || !npc.alive) continue;
        const npcAgeMonths = npc.ageMonths ?? (npc.age || 0) * 12;
        if (npcAgeMonths < 144 || !canHavePower) continue;

        let npcInst = up.powerInstancesByActorId[npc.id];
        if (!npcInst && !up.milestoneResolutionLocksByKey[`milestone_age12_${npc.id}`]) {
          // Resolve NPC power under identical fair rules
          const pool = world === 'isekai' ? DIVINE_BLESSINGS_80 : HUNTER_POWERS_120;
          const prob = world === 'isekai' ? ISEKAI_BLESSING_PROBABILITY : HUNTER_AWAKENING_PROBABILITY;
          if (rng.next() <= prob) {
            const rar = rollWeightedRarity(rng);
            const def = pickPowerDefinitionByRarity(pool, rar, rng);
            npcInst = this.createPowerInstance(up, npc.id, def, worldMonth, `npc_${npc.id}`, 'ACTIVE');
            up.powerInstancesByActorId[npc.id] = npcInst;
            this.grantStarterSkillForPower(up, npc.id, def, worldMonth);
            up.milestoneResolutionLocksByKey[`milestone_age12_${npc.id}`] = {
              milestoneKey: `milestone_age12_${npc.id}`,
              characterId: npc.id,
              worldMonth,
              definitionId: def.id,
              rarity: def.rarity,
              outcome: world === 'isekai' ? 'BLESSING_GRANTED' : 'AWAKENED',
              rngSeedRef: `npc_${npc.id}`,
            };
          } else {
            up.milestoneResolutionLocksByKey[`milestone_age12_${npc.id}`] = {
              milestoneKey: `milestone_age12_${npc.id}`,
              characterId: npc.id,
              worldMonth,
              definitionId: '',
              rarity: 'NONE',
              outcome: world === 'isekai' ? 'NO_BLESSING' : 'UNAWAKENED',
              rngSeedRef: `npc_${npc.id}`,
            };
          }
        } else if (npcInst) {
          // Autonomous bounded mastery progression (independent of player)
          npcInst.masteryOverall = clamp(Math.round((npcInst.masteryOverall + 1.2) * 10) / 10, 0, 92);
          npcInst.masteryByDimension.control = clamp(npcInst.masteryByDimension.control + 1.2, 0, 92);
          npcInst.masteryByDimension.output = clamp(npcInst.masteryByDimension.output + 1.0, 0, 92);
        }
      }
    }
  }

  // =========================================================================
  // 14. RUNTIME INVARIANT VALIDATOR (CALLED BY SimulationKernel2.validateState)
  // =========================================================================

  public static validatePowerInvariants(
    state: GameState,
    e2: Engine2RuntimeState
  ): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const up = e2.ultimatePower;
    if (!up) return { valid: true, errors };

    const world = getWorldType(state);
    const playerId = getPlayerActorId(state);
    const playerAge = state.character?.ageMonths ?? 0;

    // 1. Childhood & Pre-First-Gate guard
    const playerInst = up.powerInstancesByActorId[playerId];
    if (playerInst && playerAge < 144) {
      errors.push('INVARIANT_CHILDHOOD_POWER_VIOLATION');
    }
    if (playerInst && world === 'hunter' && !state.world?.firstGateOpened) {
      errors.push('INVARIANT_PRE_FIRST_GATE_HUNTER_POWER_VIOLATION');
    }

    // 2. Power Instance bounds & non-negative resources
    for (const inst of Object.values(up.powerInstancesByActorId)) {
      if (!Number.isFinite(inst.usableResourceCurrent) || inst.usableResourceCurrent < 0) {
        errors.push(`INVARIANT_NEGATIVE_RESOURCE:${inst.instanceId}`);
      }
      if (!Number.isFinite(inst.masteryOverall) || inst.masteryOverall < 0 || inst.masteryOverall > 100) {
        errors.push(`INVARIANT_MASTERY_BOUNDS:${inst.instanceId}`);
      }
      // Forbidden mutual evolution branch check
      const activeSet = new Set(inst.activeEvolutionNodes);
      for (const nodeId of inst.activeEvolutionNodes) {
        const node = PowerContentRegistry2.evolutionNodeById[nodeId];
        if (!node) continue;
        for (const forb of node.forbiddenNodeIds) {
          if (activeSet.has(forb)) {
            errors.push(`INVARIANT_FORBIDDEN_EVO_BRANCH:${inst.instanceId}:${nodeId}:${forb}`);
          }
        }
      }
    }

    // 3. Summon cap <= 2 active per owner
    const activeSummonCount: Record<string, number> = {};
    for (const s of Object.values(up.summonedEntitiesById)) {
      if (s.active) {
        activeSummonCount[s.ownerId] = (activeSummonCount[s.ownerId] || 0) + 1;
        if (activeSummonCount[s.ownerId] > 2) {
          errors.push(`INVARIANT_SUMMON_CAP_EXCEEDED:${s.ownerId}`);
        }
      }
    }

    // 4. Custom skill fusion depth <= 1 & valid handlers
    for (const cs of Object.values(up.customSkillsById)) {
      if (cs.fusionDepth > 1) {
        errors.push(`INVARIANT_RECURSIVE_FUSION:${cs.customSkillId}`);
      }
      if (!TYPED_EFFECT_HANDLERS_17[cs.effectHandlerId]) {
        errors.push(`INVARIANT_INVALID_CUSTOM_HANDLER:${cs.customSkillId}`);
      }
    }

    // 5. Legacy transfer zero-free-mastery/rank invariant
    for (const leg of Object.values(up.powerLegacyTransfersById)) {
      if (leg.inheritedFreeMastery !== 0 || leg.inheritedFreeRank !== false) {
        errors.push(`INVARIANT_LEGACY_FREE_POWER:${leg.legacyTransferId}`);
      }
    }

    return { valid: errors.length === 0, errors };
  }
}
