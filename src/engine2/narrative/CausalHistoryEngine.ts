import { GameState } from '../../types/game';
import {
  CausalRecord,
  CausalRelationshipType,
  Engine2RuntimeState,
  HistoricalArchiveSlice
} from '../types';

const MAX_ACTIVE_CAUSAL_RECORDS = 150;
const MAX_RECORDS_PER_ARCHIVE_SLICE = 40;
const MAX_ARCHIVE_SLICES = 24;

/**
 * Systemic Causal Consequence Engine (Phase 11 Section 27 & 41).
 * Tracks every committed simulation consequence with explicit causal relationships
 * (DIRECT_CAUSE, CONTRIBUTING_CAUSE, INDIRECT_INFLUENCE, CONTEXT_ONLY) and
 * archives older slices cleanly so long-run worlds preserve auditability without memory bloat.
 */
export class CausalHistoryEngine {
  private static seq = 0;

  public static recordConsequence(
    e2: Engine2RuntimeState,
    params: {
      worldId: string;
      worldMonth: number;
      actorIds: string[];
      affectedEntityIds: string[];
      sourceActionId: string;
      parentRecordIds?: string[];
      effectType: string;
      beforeValues: Record<string, unknown>;
      afterValues: Record<string, unknown>;
      causalRelationship: CausalRelationshipType;
      summaryTh: string;
    }
  ): CausalRecord {
    this.seq += 1;
    const record: CausalRecord = {
      recordId: `causal_${params.worldMonth}_${this.seq}_${e2.causalHistory.length}`,
      worldId: params.worldId,
      worldMonth: params.worldMonth,
      actorIds: [...params.actorIds],
      affectedEntityIds: [...params.affectedEntityIds],
      sourceActionId: params.sourceActionId,
      parentRecordIds: [...(params.parentRecordIds || [])],
      effectType: params.effectType,
      beforeValues: { ...params.beforeValues },
      afterValues: { ...params.afterValues },
      causalRelationship: params.causalRelationship,
      summaryTh: params.summaryTh
    };

    e2.causalHistory.push(record);
    if (e2.causalHistory.length > MAX_ACTIVE_CAUSAL_RECORDS) {
      this.archiveOldestSlice(e2, 60);
    }
    return record;
  }

  /**
   * Convenience helper for Phase 11.2 narrative systems that records a verified causal entry
   * directly into Engine 2.0's authoritative Causal History.
   */
  public static recordNarrativeConsequence(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      domainEventId: string;
      originRecordIds?: string[];
      linkType: CausalRelationshipType;
      actorIds: string[];
      affectedEntityIds?: string[];
      effectType?: string;
      summaryTh: string;
    }
  ): CausalRecord {
    return this.recordConsequence(e2, {
      worldId: state.worldId || state.world.worldId || 'world_main',
      worldMonth: state.tick,
      actorIds: params.actorIds,
      affectedEntityIds: params.affectedEntityIds || params.actorIds,
      sourceActionId: params.domainEventId,
      parentRecordIds: params.originRecordIds || [],
      effectType: params.effectType || 'NARRATIVE_CONSEQUENCE',
      beforeValues: {},
      afterValues: { worldMonth: state.tick },
      causalRelationship: params.linkType,
      summaryTh: params.summaryTh
    });
  }

  public static recordCausalEvent(
    e2: Engine2RuntimeState,
    params: {
      worldMonth: number;
      actorIds: string[];
      locationId?: string;
      actionType: string;
      causeIds?: string[];
      summaryTh: string;
      stateDiffSummary?: string[];
    }
  ): CausalRecord {
    return this.recordConsequence(e2, {
      worldId: 'world_main',
      worldMonth: params.worldMonth,
      actorIds: params.actorIds,
      affectedEntityIds: params.actorIds,
      sourceActionId: params.actionType,
      parentRecordIds: params.causeIds || [],
      effectType: params.actionType,
      beforeValues: {},
      afterValues: {
        locationId: params.locationId,
        diffs: params.stateDiffSummary || []
      },
      causalRelationship: 'DIRECT_CAUSE',
      summaryTh: params.summaryTh
    });
  }

  public static archiveOldestSlice(e2: Engine2RuntimeState, count = 150): HistoricalArchiveSlice | null {
    if (e2.causalHistory.length <= count) return null;

    // Never drop causal records still referenced by active stories, commitments, consequences, legacies, or callbacks (Section 48)
    const protectedIds = new Set<string>();
    for (const thread of e2.continuousStories) {
      if (thread.status === 'ACTIVE' || thread.status === 'PAUSED' || thread.status === 'BRANCHED') {
        for (const oid of thread.originRecordIds) protectedIds.add(oid);
      }
    }
    const nar = e2.infiniteNarrative;
    if (nar) {
      for (const arc of nar.storyArcs) {
        if (arc.status === 'ACTIVE' || arc.status === 'WAITING' || arc.status === 'BLOCKED') {
          for (const oid of arc.originRecordIds) protectedIds.add(oid);
          for (const bh of arc.branchHistory) protectedIds.add(bh.causeRecordId);
        }
      }
      for (const dc of nar.delayedConsequences) {
        if (dc.status === 'SCHEDULED') {
          for (const oid of dc.originRecordIds) protectedIds.add(oid);
        }
      }
      for (const leg of nar.legacyRecords) {
        for (const oid of leg.originRecordIds) protectedIds.add(oid);
      }
      for (const opp of nar.opportunities) {
        if (opp.status === 'OPEN' || opp.status === 'ACCEPTED' || opp.status === 'IN_PROGRESS') {
          for (const oid of opp.originRecordIds) protectedIds.add(oid);
        }
      }
      for (const q of nar.dynamicQuests) {
        if (q.status === 'OPEN' || q.status === 'ACTIVE') {
          for (const oid of q.originRecordIds) protectedIds.add(oid);
        }
      }
      for (const cb of nar.callbacks) {
        if (cb.triggeredWorldMonth === undefined) {
          protectedIds.add(cb.originRecordId);
        }
      }
    }

    const toArchive: CausalRecord[] = [];
    const kept: CausalRecord[] = [];
    for (let i = 0; i < e2.causalHistory.length; i++) {
      const rec = e2.causalHistory[i];
      if (toArchive.length < count && !protectedIds.has(rec.recordId)) {
        toArchive.push(rec);
      } else {
        kept.push(rec);
      }
    }
    if (toArchive.length === 0) return null;

    e2.causalHistory = kept;
    const compactedRecords =
      toArchive.length <= MAX_RECORDS_PER_ARCHIVE_SLICE
        ? toArchive
        : [
            ...toArchive.filter((r) => r.effectType !== 'ACTION_WORK' && r.effectType !== 'ACTION_REST'),
            ...toArchive.filter((r) => r.effectType === 'ACTION_WORK' || r.effectType === 'ACTION_REST')
          ].slice(0, MAX_RECORDS_PER_ARCHIVE_SLICE);

    const slice: HistoricalArchiveSlice = {
      archiveId: `arch_${toArchive[0].worldMonth}_${toArchive[toArchive.length - 1].worldMonth}_${e2.historicalArchives.length + 1}`,
      fromWorldMonth: toArchive[0].worldMonth,
      toWorldMonth: toArchive[toArchive.length - 1].worldMonth,
      causalRecords: compactedRecords,
      domainEvents: [],
      archivedEntityIds: Array.from(
        new Set(compactedRecords.flatMap((r) => r.affectedEntityIds))
      ).slice(0, 50)
    };
    e2.historicalArchives.push(slice);
    // Keep bounded archive slices while preserving oldest/newest summaries
    if (e2.historicalArchives.length > MAX_ARCHIVE_SLICES) {
      e2.historicalArchives.splice(1, e2.historicalArchives.length - MAX_ARCHIVE_SLICES);
    }
    return slice;
  }

  public static findRecordById(
    e2: Engine2RuntimeState,
    recordId: string
  ): CausalRecord | null {
    const active = e2.causalHistory.find((r) => r.recordId === recordId);
    if (active) return active;
    for (const slice of e2.historicalArchives) {
      const found = slice.causalRecords.find((r) => r.recordId === recordId);
      if (found) return found;
    }
    return null;
  }

  public static traceCausalChain(
    e2: Engine2RuntimeState,
    recordId: string,
    maxDepth = 12
  ): CausalRecord[] {
    const chain: CausalRecord[] = [];
    const visited = new Set<string>();
    const queue: Array<{ id: string; depth: number }> = [{ id: recordId, depth: 0 }];

    while (queue.length > 0) {
      const { id, depth } = queue.shift()!;
      if (visited.has(id) || depth > maxDepth) continue;
      visited.add(id);
      const rec = this.findRecordById(e2, id);
      if (!rec) continue;
      chain.push(rec);
      for (const pid of rec.parentRecordIds) {
        queue.push({ id: pid, depth: depth + 1 });
      }
    }
    return chain;
  }

  public static getRecordsForEntity(
    state: GameState,
    entityId: string,
    includeArchives = false
  ): CausalRecord[] {
    const e2 = state.engine2;
    if (!e2) return [];
    const out = e2.causalHistory.filter(
      (r) => r.actorIds.includes(entityId) || r.affectedEntityIds.includes(entityId)
    );
    if (includeArchives) {
      for (const slice of e2.historicalArchives) {
        for (const r of slice.causalRecords) {
          if (r.actorIds.includes(entityId) || r.affectedEntityIds.includes(entityId)) {
            out.push(r);
          }
        }
      }
    }
    return out;
  }
}
