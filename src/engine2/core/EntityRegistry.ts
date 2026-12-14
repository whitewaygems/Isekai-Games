import { GameState } from '../../types/game';
import {
  EntityNamespace,
  EntityRegistryEntry,
  NormalizedEntityRegistryState
} from '../types';

/**
 * Entity Registry 2.0 (Phase 11 Section 7 & 45).
 * Provides normalized O(1) lookup, stable namespaced IDs, retired ID tombstones
 * (never reuses a retired ID for a new person), spatial indexing by location,
 * and relationship adjacency indexing (eliminating O(N^2) population scans).
 */
export class EntityRegistry2 {
  public static createInitialState(): NormalizedEntityRegistryState {
    return {
      entriesById: {},
      retiredIds: [],
      idsByNamespace: {},
      charactersByLocation: {},
      relationshipAdjacency: {},
      nextSequenceByNamespace: {}
    };
  }

  public static allocateStableId(
    registry: NormalizedEntityRegistryState,
    namespace: EntityNamespace,
    worldMonth: number
  ): string {
    const retiredSet = new Set(registry.retiredIds);
    let seq = (registry.nextSequenceByNamespace[namespace] || 0) + 1;
    let candidate = `${namespace}::${worldMonth}_${seq}`;
    while (registry.entriesById[candidate] || retiredSet.has(candidate)) {
      seq += 1;
      candidate = `${namespace}::${worldMonth}_${seq}`;
    }
    registry.nextSequenceByNamespace[namespace] = seq;
    return candidate;
  }

  public static upsertEntity(
    registry: NormalizedEntityRegistryState,
    entry: EntityRegistryEntry
  ): boolean {
    const prev = registry.entriesById[entry.id];
    // Hard invariant: never revive a retired ID for a different entity
    if (!prev && registry.retiredIds.length > 0 && registry.retiredIds.includes(entry.id)) {
      return false;
    }

    registry.entriesById[entry.id] = { ...entry };

    // O(1) steady-state: only push to namespace list when inserting a brand-new entity
    if (!prev) {
      if (!registry.idsByNamespace[entry.namespace]) {
        registry.idsByNamespace[entry.namespace] = [];
      }
      registry.idsByNamespace[entry.namespace].push(entry.id);
    }

    // O(1) steady-state spatial index maintenance: only update when location or active status changes
    if (entry.namespace === 'character') {
      const wasActive = Boolean(prev && prev.status !== 'RETIRED' && prev.status !== 'ARCHIVED');
      const isNowActive = entry.status !== 'RETIRED' && entry.status !== 'ARCHIVED';
      const locChanged = prev?.locationId !== entry.locationId;

      if (prev && prev.locationId && (locChanged || (wasActive && !isNowActive))) {
        const oldList = registry.charactersByLocation[prev.locationId];
        if (oldList) {
          const idx = oldList.indexOf(entry.id);
          if (idx >= 0) oldList.splice(idx, 1);
        }
      }
      if (entry.locationId && isNowActive && (!prev || !wasActive || locChanged)) {
        if (!registry.charactersByLocation[entry.locationId]) {
          registry.charactersByLocation[entry.locationId] = [];
        }
        registry.charactersByLocation[entry.locationId].push(entry.id);
      }
    }

    return true;
  }

  public static retireEntity(
    registry: NormalizedEntityRegistryState,
    entityId: string,
    worldMonth: number
  ): void {
    const existing = registry.entriesById[entityId];
    if (existing) {
      if (existing.status === 'ARCHIVED') return;
      if (existing.namespace === 'character' && existing.locationId) {
        const locList = registry.charactersByLocation[existing.locationId];
        if (locList) {
          const idx = locList.indexOf(entityId);
          if (idx >= 0) locList.splice(idx, 1);
        }
      }
      existing.status = 'ARCHIVED';
      existing.updatedWorldMonth = worldMonth;
    }
    if (!registry.retiredIds.includes(entityId)) {
      registry.retiredIds.push(entityId);
    }
  }

  public static linkRelationship(
    registry: NormalizedEntityRegistryState,
    actorA: string,
    actorB: string
  ): void {
    if (!actorA || !actorB || actorA === actorB) return;
    if (!registry.relationshipAdjacency[actorA]) registry.relationshipAdjacency[actorA] = [];
    if (!registry.relationshipAdjacency[actorB]) registry.relationshipAdjacency[actorB] = [];
    if (!registry.relationshipAdjacency[actorA].includes(actorB)) {
      registry.relationshipAdjacency[actorA].push(actorB);
    }
    if (!registry.relationshipAdjacency[actorB].includes(actorA)) {
      registry.relationshipAdjacency[actorB].push(actorA);
    }
  }

  public static getCharactersAtLocation(
    registry: NormalizedEntityRegistryState,
    locationId: string
  ): string[] {
    return registry.charactersByLocation[locationId] || [];
  }

  public static getNeighbors(
    registry: NormalizedEntityRegistryState,
    characterId: string
  ): string[] {
    return registry.relationshipAdjacency[characterId] || [];
  }

  /**
   * Incrementally synchronizes core GameState entities into Normalized EntityRegistry 2.0.
   * Uses O(1) steady-state diffing and LOD-bounded batching for massive worlds (>500 NPCs).
   */
  public static syncFromGameState(
    registry: NormalizedEntityRegistryState,
    state: GameState
  ): void {
    const month = state.tick;
    const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
    const defaultLoc = state.world.primaryCityName || 'settlement_capital';

    this.upsertEntity(registry, {
      id: playerId,
      namespace: 'character',
      definitionId: `species_${state.character.race}`,
      definitionVersion: '1.0',
      status: state.character.alive ? 'ACTIVE' : 'ARCHIVED',
      createdWorldMonth: state.character.birthWorldMonth ?? 0,
      updatedWorldMonth: month,
      locationId: defaultLoc,
      displayLabel: state.character.name
    });

    const totalNpcs = state.npcs.length;
    const isMassive = totalNpcs > 500;
    const strideWindowStart = isMassive ? (month * 250) % totalNpcs : 0;

    for (let i = 0; i < totalNpcs; i++) {
      const npc = state.npcs[i];
      if (
        isMassive &&
        npc.tier === 3 &&
        !npc.knownToPlayer &&
        registry.entriesById[npc.id] &&
        (i < strideWindowStart || i >= strideWindowStart + 250)
      ) {
        continue;
      }

      const loc = npc.location || defaultLoc;
      const nextStatus: EntityRegistryEntry['status'] = npc.alive
        ? npc.tier === 3
          ? 'DORMANT'
          : 'ACTIVE'
        : 'ARCHIVED';
      const prev = registry.entriesById[npc.id];
      if (!prev || prev.locationId !== loc || prev.status !== nextStatus) {
        this.upsertEntity(registry, {
          id: npc.id,
          namespace: 'character',
          definitionId: `npc_role_${npc.role}`,
          definitionVersion: '1.0',
          status: nextStatus,
          createdWorldMonth: Math.max(0, month - npc.ageMonths),
          updatedWorldMonth: month,
          locationId: loc,
          displayLabel: npc.name
        });
      }

      if (npc.knownToPlayer && npc.alive && !prev) {
        this.linkRelationship(registry, playerId, npc.id);
      }
      if (npc.spouseId && !prev) {
        this.linkRelationship(registry, npc.id, npc.spouseId);
      }
    }

    for (const fac of state.world.factions || []) {
      const prev = registry.entriesById[fac.id];
      if (!prev || prev.ownerId !== fac.leaderNpcId) {
        this.upsertEntity(registry, {
          id: fac.id,
          namespace: 'organization',
          definitionId: `org_${fac.type}`,
          definitionVersion: '1.0',
          status: 'ACTIVE',
          createdWorldMonth: 0,
          updatedWorldMonth: month,
          ownerId: fac.leaderNpcId,
          displayLabel: fac.name
        });
      }
    }

    if (month <= 1 || !registry.idsByNamespace['region']) {
      for (const reg of state.world.regions || []) {
        this.upsertEntity(registry, {
          id: reg.id,
          namespace: 'region',
          definitionId: 'region_v1',
          definitionVersion: '1.0',
          status: 'ACTIVE',
          createdWorldMonth: 0,
          updatedWorldMonth: month,
          displayLabel: reg.name
        });
      }
    }

    for (const sk of state.character.skills || []) {
      const skId = `skill_inst::${playerId}::${sk.id}`;
      if (!registry.entriesById[skId]) {
        this.upsertEntity(registry, {
          id: skId,
          namespace: 'skill',
          definitionId: sk.id,
          definitionVersion: '1.0',
          status: 'ACTIVE',
          createdWorldMonth: month,
          updatedWorldMonth: month,
          ownerId: playerId,
          displayLabel: sk.id
        });
      }
    }
  }
}
