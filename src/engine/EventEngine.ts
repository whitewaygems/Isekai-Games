import {
  ActiveEventInstance,
  EventQueueCategory1051,
  GameEventDefinition,
  GameState
} from '../types/game';
import { SeededRNG } from '../utils/rng';
import { getEventById } from '../data/events';
import { ContextualRealismEngine } from './ContextualRealismEngine';
import { Phase91EventIntelligenceEngine } from './Phase91EventIntelligenceEngine';
import { Phase99ProceduralNarrativeEngine } from './Phase99ProceduralNarrativeEngine';
import { Phase10NextGenEngine } from './Phase10NextGenEngine';
import { Phase103PerformanceEngine } from './Phase103PerformanceEngine';
import { Phase1051ChildhoodEventDirector } from './Phase1051ChildhoodEventDirector';
import { PHASE99_EVENT_ARCHETYPES_BY_ID } from '../data/phase99EventArchetypesCatalog';
import { getActiveBalanceConfig } from '../data/balanceConfig';

export class EventEngine {
  public static isEventEligible(state: GameState, ev: GameEventDefinition): boolean {
    if (state.lastTriggeredEventId && state.lastTriggeredEventId === ev.id) {
      return false;
    }
    if (Phase10NextGenEngine.isEventQuarantined(ev.id, state)) {
      return false;
    }
    const res = ContextualRealismEngine.validateEventConsistency(state, ev);
    return res.valid;
  }

  public static selectMonthlyEvent(
    state: GameState,
    rng: SeededRNG,
    forcedEventId?: string,
    forcedActorBindings?: Record<string, string>,
    forcedTargetNpcId?: string,
    mainNodeDue = false
  ): ActiveEventInstance | null {
    ContextualRealismEngine.ensurePhase65State(state);
    Phase99ProceduralNarrativeEngine.ensurePhase99State(state);
    Phase1051ChildhoodEventDirector.ensureDirectorState(state);

    // Hotfix 10.5.1 Section 4: Single Active Choice Popup guard
    if (state.pendingEvent !== null) {
      return null;
    }

    // 1. Priority Tier 3: Mandatory Age 12 & Age 15 Milestones (Guaranteed trigger even under Auto x10, never before 144 / 180 months)
    if (state.character.ageMonths >= 144 && state.character.ageMonths < 180) {
      Phase1051ChildhoodEventDirector.pruneExpiredChildhoodEventsAtAge12(state);
      const isGen2Plus = (state.generationNumber || 1) > 1;
      const firstGateAlreadyHappenedEarlier =
        state.character.world === 'hunter' &&
        (isGen2Plus ||
          (Boolean(state.worldMilestones?.firstGateTriggered) &&
            typeof state.worldMilestones?.firstGateOpenedWorldMonth === 'number' &&
            state.worldMilestones.firstGateOpenedWorldMonth < state.tick));

      if (!firstGateAlreadyHappenedEarlier) {
        const m12Id =
          state.character.world === 'isekai' ? 'isekai_milestone_age12' : 'hunter_milestone_age12';
        const m12 = getEventById(m12Id);
        if (m12 && !state.completedUniqueEvents.includes(m12.id) && this.isEventEligible(state, m12)) {
          if (state.milestoneFlags) {
            if (state.character.world === 'hunter') {
              state.milestoneFlags.firstGateTriggered = true;
              state.milestoneFlags.hunterAwakeningEvaluated = true;
            } else {
              state.milestoneFlags.isekaiBlessingEvaluated = true;
            }
          }
          return this.markAndInstantiate(
            state,
            m12,
            'เหตุการณ์จุดเปลี่ยนสำคัญเมื่ออายุครบ 12 ปีบริบูรณ์',
            undefined,
            undefined,
            'MANDATORY'
          );
        }
      }
    }

    if (
      state.character.ageMonths >= 180 &&
      state.character.ageMonths < 216 &&
      !state.character.adultTransitionResolved
    ) {
      const m15Id =
        state.character.world === 'isekai' ? 'isekai_milestone_age15' : 'hunter_milestone_age15';
      const m15 = getEventById(m15Id);
      if (m15 && !state.completedUniqueEvents.includes(m15.id) && this.isEventEligible(state, m15)) {
        state.character.adultTransitionResolved = true;
        if (state.milestoneFlags) {
          state.milestoneFlags.adultTransitionResolved = true;
        }
        return this.markAndInstantiate(
          state,
          m15,
          'เหตุการณ์ก้าวเข้าสู่วัยผู้ใหญ่และเส้นทางอาชีพเมื่ออายุครบ 15 ปี',
          undefined,
          undefined,
          'MANDATORY'
        );
      }
    }

    // 1b. Hotfix 10.5.1 Central Childhood Event Director (Age 0-11 exclusively + queued Mandatory + Childhood Story Chain continuations)
    const dirRes = Phase1051ChildhoodEventDirector.selectChildhoodOrChainEvent(state, rng);
    if (dirRes.handled) {
      return dirRes.event;
    }

    // 2. Priority Tier 2 (Age 12+): Scheduled / Forced Consequence or Due Open Story Thread
    if (forcedEventId) {
      if (forcedEventId.startsWith('p99_proc__')) {
        const archId = forcedEventId.replace('p99_proc__', '');
        const arch = PHASE99_EVENT_ARCHETYPES_BY_ID[archId];
        const ctx = Phase99ProceduralNarrativeEngine.collectNarrativeContext(state);
        if (arch && Phase99ProceduralNarrativeEngine.isArchetypeEligible(state, arch, ctx, false).eligible) {
          const explicitNpc = forcedTargetNpcId
            ? state.npcs.find((n) => n.id === forcedTargetNpcId && n.alive)
            : undefined;
          const boundNpc =
            explicitNpc ||
            Phase99ProceduralNarrativeEngine.bindActorForRole(
              state,
              arch.requiredActorRole,
              arch.allowFirstMeetingNpcCreation,
              rng
            ) ||
            null;
          if (!arch.requiredActorRole || boundNpc) {
            const procDef = Phase99ProceduralNarrativeEngine.buildProceduralGameEventDefinition(
              state,
              arch,
              boundNpc,
              ctx
            );
            const cdCheck = Phase1051ChildhoodEventDirector.checkCooldownsAndRepetition(
              state,
              procDef,
              boundNpc?.id,
              false
            );
            if (cdCheck.allowed) {
              Phase99ProceduralNarrativeEngine.markArchetypeTriggered(state, arch, boundNpc?.id);
              return this.markAndInstantiate(
                state,
                procDef,
                'ผลลัพธ์ต่อเนื่องตามกำหนดเวลาจากการตัดสินใจในอดีต',
                forcedActorBindings,
                boundNpc?.id || forcedTargetNpcId,
                'SCHEDULED'
              );
            }
          }
        }
      } else {
        const forcedDef = getEventById(forcedEventId);
        if (
          forcedDef &&
          !state.completedUniqueEvents.includes(forcedDef.id) &&
          this.isForcedChainEventValid(state, forcedDef)
        ) {
          return this.markAndInstantiate(
            state,
            forcedDef,
            'ผลลัพธ์ต่อเนื่องตามกำหนดเวลาจากการตัดสินใจในอดีต',
            forcedActorBindings,
            forcedTargetNpcId,
            Phase1051ChildhoodEventDirector.isMandatoryEventId(forcedDef.id, forcedDef.category)
              ? 'MANDATORY'
              : 'SCHEDULED'
          );
        }
      }
    }

    const dueThreads = (state.openStoryThreads || []).filter(
      (t) =>
        (t.status === 'OPEN' || t.status === 'WAITING') &&
        t.followUpEventId &&
        state.tick >= t.dueTick &&
        !state.completedUniqueEvents.includes(t.followUpEventId)
    );
    for (const dueThread of dueThreads) {
      if (!dueThread.followUpEventId) continue;
      const threadEv = getEventById(dueThread.followUpEventId);
      if (!threadEv) continue;

      const minAgeMonths = ContextualRealismEngine.getEffectiveMinAgeMonths(threadEv);
      if (state.character.ageMonths < minAgeMonths) {
        dueThread.dueTick = state.tick + (minAgeMonths - state.character.ageMonths);
        dueThread.status = 'WAITING';
        continue;
      }

      if (this.isForcedChainEventValid(state, threadEv)) {
        dueThread.status = 'RESOLVED';
        dueThread.resolutionNote = 'คลี่คลายผ่านเหตุการณ์ต่อเนื่องเรียบร้อยแล้ว';
        return this.markAndInstantiate(
          state,
          threadEv,
          `สานต่อภารกิจที่ค้างอยู่: ${dueThread.title}`,
          dueThread.actorBindings,
          dueThread.relatedNpcId,
          'SCHEDULED'
        );
      }
    }

    // Do not let a random fallback consume the slot after the main story reserved it.
    if (mainNodeDue || forcedEventId || state.phase104?.pendingMilestoneQueue?.length ||
        state.character.ageMonths === 144 || state.character.ageMonths === 180) return null;

    // 3. Determine whether an interactive event triggers this month (Age 12+)
    const budget = Phase1051ChildhoodEventDirector.evaluateChildhoodBudgetAndPacing(state);
    if (!budget.allowedForOptional) {
      return null;
    }

    const cfg = getActiveBalanceConfig();
    const focusEventBonus =
      state.currentFocus === 'adventure'
        ? cfg.eventFrequency.adventureFocusBonusChance
        : state.currentFocus === 'social'
        ? cfg.eventFrequency.socialFocusBonusChance
        : 0;
    const triggerChance = cfg.eventFrequency.baseMonthlyTriggerChance + focusEventBonus;

    if (!rng.chance(triggerChance)) {
      return null;
    }

    const chronicle = Phase1051ChildhoodEventDirector.tryChronicle(state, rng);
    if (chronicle) return chronicle;

    // 3b. Phase 9.9 Dynamic Story Director & Procedural Narrative Blending (respecting semantic cooldowns)
    const p99 = state.phase99Narrative;
    const hasReadyArcStage = (p99?.storyThreads || []).some(
      (th) => th.status === 'ACTIVE' && state.tick >= th.nextEligibleMonth
    );
    const shouldTryProcedural =
      hasReadyArcStage || rng.chance(cfg.eventFrequency.proceduralBlendChance);
    if (shouldTryProcedural) {
      const procSel = Phase99ProceduralNarrativeEngine.selectMonthlyProceduralEventDefinition(state, rng);
      if (procSel && procSel.eventDef.id !== state.lastTriggeredEventId) {
        const cdCheck = Phase1051ChildhoodEventDirector.checkCooldownsAndRepetition(
          state,
          procSel.eventDef,
          procSel.boundNpc?.id,
          Boolean(procSel.thread)
        );
        if (cdCheck.allowed) {
          Phase99ProceduralNarrativeEngine.markArchetypeTriggered(
            state,
            procSel.archetype,
            procSel.boundNpc?.id
          );
          return this.markAndInstantiate(
            state,
            procSel.eventDef,
            procSel.thread
              ? `สายเรื่องราวที่กำลังดำเนินอยู่: ${procSel.thread.titleTh} (ขั้นที่ ${procSel.thread.stageIndex + 1}/5)`
              : `เหตุการณ์ตามบริบทชีวิต: ${procSel.archetype.titleTemplateTh}`,
            undefined,
            procSel.boundNpc?.id,
            procSel.thread ? 'SCHEDULED' : 'OPTIONAL'
          );
        }
      }
    }

    const candidates = Phase103PerformanceEngine.getIndexedCandidateEvents(state).filter((ev) => {
      if (!this.isEventEligible(state, ev)) return false;
      return Phase1051ChildhoodEventDirector.checkCooldownsAndRepetition(state, ev, undefined, false).allowed;
    });

    // Hotfix 10.5.1 Section 12: NO FORCED FALLBACK EVENTS! Return null when no eligible candidates exist.
    if (candidates.length === 0) {
      return null;
    }

    // 4. Priority Queue + Contextual Interest & Variety Scoring + Repetition Control + Novelty Boost
    const seenSet = new Set(state.storyMemory?.eventHistory || []);
    const scoredCandidates = candidates.map((ev) => {
      const evalInfo = ContextualRealismEngine.calculateContextualPriorityAndScore(state, ev, false);
      const repMult = Phase91EventIntelligenceEngine.calculateRepetitionCooldownMultiplier(state, ev);
      const noveltyMult = seenSet.has(ev.id) ? 1.0 : cfg.noveltyRules.noveltyBoostForUnseenEvents;
      const tierMultiplier = Math.max(1, (10 - evalInfo.priorityTier) * 0.45);
      const finalWeight = Math.max(
        1,
        Math.round(evalInfo.score * tierMultiplier * repMult * noveltyMult)
      );
      return {
        item: ev,
        weight: finalWeight,
        reason: evalInfo.reason
      };
    });

    const selected = rng.weightedPick(scoredCandidates);
    const chosenInfo = scoredCandidates.find((c) => c.item.id === selected.id);
    return this.markAndInstantiate(state, selected, chosenInfo?.reason, undefined, undefined, 'OPTIONAL');
  }

  public static isForcedChainEventValid(state: GameState, ev: GameEventDefinition): boolean {
    if (state.lastTriggeredEventId && state.lastTriggeredEventId === ev.id) {
      return false;
    }
    const req = ev.requirements;
    if (req.requiresAliveNpcId) {
      const npc = state.npcs.find((n) => n.id === req.requiresAliveNpcId);
      if (!npc || !npc.alive) {
        if (state.realismMetrics) state.realismMetrics.brokenChainsRerouted += 1;
        return false;
      }
    }
    if (req.requiresAliveNpcRole) {
      const hasAlive = state.npcs.some((n) => n.alive && n.role === req.requiresAliveNpcRole);
      if (!hasAlive) {
        if (state.realismMetrics) state.realismMetrics.brokenChainsRerouted += 1;
        return false;
      }
    }
    if (req.forbiddenFlags) {
      for (const f of req.forbiddenFlags) {
        if (state.storyFlags[f] || state.storyMemory?.flags?.[f]) {
          if (state.realismMetrics) state.realismMetrics.brokenChainsRerouted += 1;
          return false;
        }
      }
    }

    const savedCooldown = state.eventCooldowns[ev.id];
    delete state.eventCooldowns[ev.id];
    const validation = ContextualRealismEngine.validateEventConsistency(state, ev);
    if (savedCooldown !== undefined) {
      state.eventCooldowns[ev.id] = savedCooldown;
    }

    if (!validation.valid) {
      if (state.realismMetrics && validation.failedGroup !== 'A_TIME') {
        state.realismMetrics.brokenChainsRerouted += 1;
      }
      return false;
    }

    return true;
  }

  private static markAndInstantiate(
    state: GameState,
    eventDef: GameEventDefinition,
    triggerReason?: string,
    preferredActorBindings?: Record<string, string>,
    preferredTargetNpcId?: string,
    queueCategory: EventQueueCategory1051 = 'OPTIONAL'
  ): ActiveEventInstance {
    return Phase1051ChildhoodEventDirector.instantiateWithIdempotency(
      state,
      eventDef,
      queueCategory,
      triggerReason,
      preferredActorBindings,
      preferredTargetNpcId
    );
  }
}

