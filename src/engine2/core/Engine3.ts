import type { GameState } from '../../types/game';
import type { EngineCommand } from '../types';

export const ENGINE_VERSION = '3.0.0';
export const NARRATIVE_VERSION = '3.0.0';
export const ENGINE_SCHEMA_VERSION = '12.10.0';

// The outer slot envelope has its own version. Keep the existing engine2 key to
// allow the save manager to preserve every domain graph and its RNG streams.
export function assertReadableRuntime(state: GameState) {
  const runtime = state.engine2;
  if (!runtime) return;
  const version = runtime.engineVersion;
  if (version && version !== ENGINE_VERSION && !/^2\.\d+\.\d+$/.test(version)) {
    throw new Error('UNSUPPORTED_ENGINE_VERSION ' + version);
  }
  const schema = runtime.schemaVersion;
  if (schema && schema !== ENGINE_SCHEMA_VERSION) {
    const [major, minor, patch] = schema.split('.').map(Number);
    if (!/^\d+\.\d+\.\d+$/.test(schema) ||
        major > 12 || (major === 12 && (minor > 10 || (minor === 10 && patch > 0)))) {
      throw new Error('UNSUPPORTED_ENGINE_SCHEMA ' + schema);
    }
  }
}

// UI callbacks from another slot, generation or decision must never touch this life.
export function staleCommand(state: GameState, cmd: EngineCommand<unknown>): boolean {
  if (!['AdvanceMonth', 'ResolveChoice', 'ResumePendingDecision', 'SelectSuccessor'].includes(cmd.commandType)) return false;
  const session = state.sessionId;
  const actor = state.character.characterId || state.activeCharacterId;
  const world = state.worldId || state.world.worldId;
  const instance = (cmd.payload as { instanceId?: string } | undefined)?.instanceId;
  return Boolean((session && cmd.sessionId !== session) ||
    (actor && cmd.actorId !== actor) || (world && cmd.worldId !== world) ||
    (cmd.issuedAtWorldMonth !== undefined && cmd.issuedAtWorldMonth !== state.tick) ||
    (cmd.commandType === 'ResolveChoice' && instance && state.pendingEvent?.instanceId !== instance));
}

export function verifyMonthCommit(state: GameState, previousTick: number, previousAge: number) {
  if (state.tick !== previousTick + 1 || state.worldMonth !== state.tick ||
      state.world.worldMonth !== state.tick || state.character.ageMonths !== previousAge + 1) {
    throw new Error('MONTH_CLOCK_MISMATCH');
  }
  if (state.pendingEvent && (state.phase10?.tickCheckpoint?.pendingEventId !== state.pendingEvent.eventId ||
      state.lastTickCompletion?.fullyCompleted !== false)) {
    throw new Error('CHOICE_CHECKPOINT_MISMATCH');
  }
}
