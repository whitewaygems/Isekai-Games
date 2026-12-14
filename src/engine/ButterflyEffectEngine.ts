import {
  ButterflyLedgerEntry,
  GameState,
  ScheduledConsequence
} from '../types/game';
import { getEventById } from '../data/events';
import { WorldSimulationEngine } from './WorldSimulationEngine';
import { ContextualRealismEngine } from './ContextualRealismEngine';
import { Phase103PerformanceEngine } from './Phase103PerformanceEngine';

export class ButterflyEffectEngine {
  public static recordDecisionOrigin(
    state: GameState,
    eventId: string,
    choiceId: string,
    actionSummary: string,
    flagKey: string
  ): void {
    const ageYears = Math.floor(state.character.ageMonths / 12);
    if (state.storyMemory) {
      state.storyMemory.flags[flagKey] = true;
    }

    const existing = state.butterflyLedger.find((b) => b.flagKey === flagKey);
    if (existing) return;

    const entry: ButterflyLedgerEntry = {
      id: `bf_${state.tick}_${eventId}_${choiceId}`,
      originTick: state.tick,
      originAgeYears: ageYears,
      sourceEventId: eventId,
      sourceChoiceId: choiceId,
      actionSummary,
      flagKey,
      triggeredConsequences: []
    };

    state.butterflyLedger.unshift(entry);
  }

  public static scheduleConsequence(
    state: GameState,
    consequence: Omit<ScheduledConsequence, 'id' | 'resolved'>
  ): void {
    let safeTriggerTick = consequence.triggerTick;
    if (consequence.forcedEventId) {
      const targetEv = getEventById(consequence.forcedEventId);
      if (targetEv) {
        const minAgeMonths = ContextualRealismEngine.getEffectiveMinAgeMonths(targetEv);
        const minAgeTickOffset = Math.max(0, minAgeMonths - state.character.ageMonths);
        safeTriggerTick = Math.max(safeTriggerTick, state.tick + minAgeTickOffset);
      }
    }

    state.scheduledConsequences.push({
      ...consequence,
      triggerTick: safeTriggerTick,
      id: `sched_${state.tick}_${state.scheduledConsequences.length + 1}`,
      resolved: false
    });
  }

  /**
   * Cancels any unresolved scheduled consequences tied to a specific dead NPC
   * unless it has an explicit fallbackConsequenceText path (Section 17).
   */
  public static cancelConsequencesForDeadNpc(
    state: GameState,
    npcId: string,
    npcName: string
  ): number {
    let cancelledCount = 0;
    for (const item of state.scheduledConsequences) {
      if (item.resolved) continue;
      const forcedEv = item.forcedEventId ? getEventById(item.forcedEventId) : undefined;
      if (
        item.requiredAliveNpcId === npcId ||
        item.npcEffect?.npcId === npcId ||
        forcedEv?.requirements?.requiresAliveNpcId === npcId
      ) {
        if (!item.fallbackConsequenceText) {
          item.resolved = true;
          item.cancelledReason = `ยกเลิกเนื่องจาก ${npcName} เสียชีวิตก่อนถึงกำหนด`;
        }
        cancelledCount += 1;
      }
    }
    return cancelledCount;
  }

  public static processDueConsequences(state: GameState): {
    forcedEventId?: string;
    forcedActorBindings?: Record<string, string>;
    forcedTargetNpcId?: string;
    triggeredSummaries: string[];
  } {
    const ageYears = Math.floor(state.character.ageMonths / 12);
    const month = state.character.ageMonths % 12;
    const triggeredSummaries: string[] = [];
    let forcedEventId: string | undefined;
    let forcedActorBindings: Record<string, string> | undefined;
    let forcedTargetNpcId: string | undefined;

    const dueConsequences = Phase103PerformanceEngine.getDueConsequencesForCurrentTick(state);
    for (const item of dueConsequences) {
      if (item.resolved || item.triggerTick > state.tick) continue;

      // Strict Age Gate check: never trigger a forced follow-up event before its effective minAgeMonths (Section 23)
      if (item.forcedEventId) {
        const evDef = getEventById(item.forcedEventId);
        if (evDef) {
          const minAgeMonths = ContextualRealismEngine.getEffectiveMinAgeMonths(evDef);
          if (state.character.ageMonths < minAgeMonths) {
            item.triggerTick = state.tick + (minAgeMonths - state.character.ageMonths);
            continue;
          }
        }
      }

      let requiredNpcDead = false;
      let deadNpcLabel = 'NPC';
      let prerequisiteInvalidated = false;
      let invalidationReason = '';

      // Verify NPC alive & relationship requirements before executing scheduled consequence (Section 17 & Phase 6.5 Section 18)
      if (item.requiredAliveNpcId) {
        const reqNpc = state.npcs.find((n) => n.id === item.requiredAliveNpcId);
        if (!reqNpc || !reqNpc.alive) {
          requiredNpcDead = true;
          deadNpcLabel = reqNpc ? reqNpc.name : 'NPC';
        } else if (
          item.npcEffect?.makeFactionLeader &&
          (reqNpc.affection < -25 || reqNpc.relationshipTags?.includes('Enemy'))
        ) {
          prerequisiteInvalidated = true;
          invalidationReason = `${reqNpc.name} แปรเปลี่ยนเป็นปรปักษ์กับคุณ จึงไม่ร่วมก่อตั้งพันธมิตรตามเดิม`;
        }
      }

      if (!requiredNpcDead && !prerequisiteInvalidated && item.requiredAliveNpcRole) {
        const hasRoleAlive = state.npcs.some(
          (n) => n.alive && n.role === item.requiredAliveNpcRole
        );
        if (!hasRoleAlive) {
          requiredNpcDead = true;
          deadNpcLabel = `บทบาท ${item.requiredAliveNpcRole}`;
        }
      }

      if (!requiredNpcDead && !prerequisiteInvalidated && item.forcedEventId) {
        const evDef = getEventById(item.forcedEventId);
        if (evDef?.requirements.requiresAliveNpcId) {
          const evNpc = state.npcs.find(
            (n) => n.id === evDef.requirements.requiresAliveNpcId
          );
          if (!evNpc || !evNpc.alive) {
            requiredNpcDead = true;
            deadNpcLabel = evNpc ? evNpc.name : 'NPC';
          }
        }
      }

      if (requiredNpcDead || prerequisiteInvalidated) {
        item.resolved = true;
        if (state.realismMetrics) {
          state.realismMetrics.brokenChainsRerouted += 1;
        }
        item.cancelledReason = requiredNpcDead
          ? `ยกเลิกเหตุการณ์หลักเนื่องจาก ${deadNpcLabel} เสียชีวิตแล้ว`
          : `ปรับเปลี่ยนเหตุการณ์เนื่องจากบริบทเปลี่ยนไป: ${invalidationReason}`;
        const fbText =
          item.fallbackConsequenceText ||
          (requiredNpcDead
            ? `เส้นทางชะตาเปลี่ยนแปลง: "${item.description}" ไม่เกิดขึ้นตามเดิมเนื่องจาก ${deadNpcLabel} เสียชีวิตไปก่อนหน้านี้`
            : `เส้นทางชะตาเปลี่ยนแปลง: "${item.description}" เปลี่ยนแปลงไปเนื่องจาก ${invalidationReason}`);
        triggeredSummaries.push(fbText);
        if (item.fallbackFlagToSet) {
          state.storyFlags[item.fallbackFlagToSet] = true;
          if (state.storyMemory) {
            state.storyMemory.flags[item.fallbackFlagToSet] = true;
          }
        }
        const originEntry =
          state.butterflyLedger.find((b) => b.sourceEventId === item.sourceEventId) ||
          state.butterflyLedger[0];
        if (originEntry) {
          originEntry.triggeredConsequences.push({
            tick: state.tick,
            ageYears,
            outcomeText: `[เส้นทางทดแทนตามบริบทโลก] ${fbText}`
          });
        }
        if (state.worldStory?.causalGraph) {
          const pendingCausal = state.worldStory.causalGraph.find(
            (c) => c.causeEventId === item.sourceEventId && c.status === 'PENDING'
          );
          if (pendingCausal) {
            pendingCausal.status = 'REROUTED';
            pendingCausal.resolvedMonth = state.tick;
            pendingCausal.effects.longTerm = fbText;
          }
        }
        continue;
      }

      item.resolved = true;
      triggeredSummaries.push(item.description);

      if (item.flagToSet) {
        state.storyFlags[item.flagToSet] = true;
        if (state.storyMemory) {
          state.storyMemory.flags[item.flagToSet] = true;
        }
      }

      if (item.forcedEventId && !forcedEventId) {
        forcedEventId = item.forcedEventId;
        forcedActorBindings = item.actorBindings ? { ...item.actorBindings } : undefined;
        forcedTargetNpcId = item.requiredAliveNpcId || item.npcEffect?.npcId;
      }

      if (item.npcEffect) {
        const targetNpcs = state.npcs.filter(
          (n) =>
            n.alive &&
            (item.npcEffect?.npcId
              ? n.id === item.npcEffect.npcId
              : item.npcEffect?.roleFilter
              ? n.role === item.npcEffect.roleFilter
              : true)
        );
        const npc = targetNpcs[0];
        if (npc) {
          if (item.npcEffect.makeFactionLeader && state.world.factions.length > 1) {
            const guildFac = state.world.factions[1];
            guildFac.leaderNpcId = npc.id;
            guildFac.leaderName = npc.name;
            if (item.npcEffect.foundNewGuildName) {
              guildFac.name = item.npcEffect.foundNewGuildName;
            }
            npc.rank = 'S';
            npc.stats.power = Math.max(npc.stats.power, 106);
            npc.careerName = `ผู้นำสูงสุดแห่ง ${guildFac.name}`;
            const memSummary = `ก้าวขึ้นเป็นผู้นำแห่ง ${guildFac.name} จากผลพวงการช่วยเหลือของ ${state.character.name} ในอดีต`;
            npc.memory.unshift({
              tick: state.tick,
              ageYears,
              summary: memSummary,
              tag: 'butterfly_leader',
              eventId: item.sourceEventId
            });
            if (state.storyMemory) {
              state.storyMemory.relationshipMemory.unshift({
                npcId: npc.id,
                npcName: npc.name,
                tick: state.tick,
                ageYears,
                actionTag: 'butterfly_leader',
                affectionDelta: item.npcEffect.affectionDelta || 20,
                summary: memSummary
              });
            }
            WorldSimulationEngine.recordHistoricalEvent(state.world, {
              id: `hist_bf_guild_${state.tick}_${npc.id}`,
              eventId: item.sourceEventId,
              worldMonth: state.tick,
              year: ageYears,
              location: state.world.primaryCityName,
              actors: [npc.name, state.character.name, guildFac.name],
              title: `${npc.name} ก้าวขึ้นเป็นผู้นำแห่ง ${guildFac.name}`,
              summary: memSummary,
              worldEffects: [`${guildFac.name} แข็งแกร่งขึ้น`],
              category: 'butterfly',
              causeIds: [item.sourceEventId],
              isKnownToPlayer: true
            });
          }
          if (item.npcEffect.affectionDelta) {
            npc.affection = Math.min(100, npc.affection + item.npcEffect.affectionDelta);
          }
        }
      }

      if (item.worldEffect) {
        const metricDeltas: string[] = [];
        for (const [k, delta] of Object.entries(item.worldEffect)) {
          const key = k as keyof typeof item.worldEffect;
          if (typeof delta === 'number' && typeof state.world[key] === 'number') {
            (state.world[key] as number) += delta;
            metricDeltas.push(`${key} ${delta > 0 ? '+' : ''}${delta}`);
          }
        }
        WorldSimulationEngine.clampWorldMetrics(state.world);
        if (state.storyMemory && metricDeltas.length > 0) {
          state.storyMemory.worldImpacts.unshift({
            id: `wimp_sched_${state.tick}`,
            tick: state.tick,
            ageYears,
            sourceEventId: item.sourceEventId,
            headline: item.description,
            metricDeltas
          });
        }
      }

      // Link back to origin Butterfly Ledger entry by sourceEventId for backward auditability (Section 17)
      const ledgerEntry =
        state.butterflyLedger.find((b) => b.sourceEventId === item.sourceEventId) ||
        state.butterflyLedger[0];
      if (ledgerEntry) {
        ledgerEntry.triggeredConsequences.push({
          tick: state.tick,
          ageYears,
          outcomeText: item.description
        });
      }

      if (state.worldStory?.causalGraph) {
        const pendingCausal = state.worldStory.causalGraph.find(
          (c) => c.causeEventId === item.sourceEventId && c.status === 'PENDING'
        );
        if (pendingCausal) {
          pendingCausal.status = 'RESOLVED';
          pendingCausal.resolvedMonth = state.tick;
          pendingCausal.effects.longTerm = item.description;
        }
      }

      WorldSimulationEngine.pushNews(state.world, {
        id: `news_bf_${state.tick}_${item.id}`,
        tick: state.tick,
        year: ageYears,
        month,
        headline: `[ผลกระทบระยะยาว] ${item.description}`,
        category: 'butterfly',
        newsFilterCategory: 'World Events',
        impactSummary: `ผลพวงจากการตัดสินใจเมื่ออายุ ${Math.floor(item.createdAtTick / 12)} ปี ส่งผลต่อปัจจุบัน`
      });
    }

    return {
      forcedEventId,
      forcedActorBindings,
      forcedTargetNpcId,
      triggeredSummaries
    };
  }
}
