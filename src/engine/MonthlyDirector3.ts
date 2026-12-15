import type { ActiveEventInstance, GameState } from '../types/game';
import type { SeededRNG } from '../utils/rng';
import { EventEngine } from './EventEngine';
import { ContextualRealismEngine } from './ContextualRealismEngine';
import { MainStoryDirector } from './MainStoryDirector';
import { Phase10NextGenEngine } from './Phase10NextGenEngine';
import { Phase1051ChildhoodEventDirector as Pacing } from './Phase1051ChildhoodEventDirector';
import { Phase92AdventureEngine } from './Phase92AdventureEngine';
import { Phase97EGenerationalStoryEngine } from './Phase97EGenerationalStoryEngine';
import { RPGProgressionEngine } from './RPGProgressionEngine';

export interface MonthlySources {
  rng: SeededRNG;
  contextual(): ActiveEventInstance | null;
  initiative(): ActiveEventInstance | null;
}

interface DueEvents {
  forcedEventId?: string;
  forcedActorBindings?: Record<string, string>;
  forcedTargetNpcId?: string;
  mainNodeId?: string;
}

// Producers can reserve actors and consume story progress. Invoke them lazily,
// never instantiate several events and throw away the losing choices.
export class MonthlyDirector3 {
  private static select(state: GameState, rng: SeededRNG, due: DueEvents, sources?: MonthlySources) {
    const age = state.character.ageMonths;
    const event = EventEngine.selectMonthlyEvent(state, rng, due.forcedEventId,
      due.forcedActorBindings, due.forcedTargetNpcId, !!due.mainNodeId);
    if (event || age < 144) return event;

    if (due.mainNodeId && age !== 144 && age !== 180) {
      const node = MainStoryDirector.instantiateStoryNodeEvent(state, due.mainNodeId);
      if (node) return node;
    }
    if (due.forcedEventId || state.phase104?.activeMilestonePresentation ||
        state.phase104?.pendingMilestoneQueue?.length || age === 144 || age === 180 ||
        !Pacing.evaluateChildhoodBudgetAndPacing(state).allowedForOptional) return null;

    if (age >= 180) {
      const dynasty = Phase97EGenerationalStoryEngine.tryBuildMonthlyGenerationalEvent(state);
      if (dynasty) return dynasty;
      if (state.tick % 3 === 0) {
        const exam = RPGProgressionEngine.buildRankEvaluationPopupEvent(state, rng);
        if (exam) return exam;
      }
    }
    if (!sources) return null;
    if (rng.chance(0.16)) return sources.contextual();
    if (rng.chance(0.18)) return sources.initiative();
    return null;
  }

  public static present(state: GameState, lifecycle: SeededRNG, due: DueEvents, sources?: MonthlySources) {
    if (state.pendingEvent || state.lastOutcomeBanner || !state.character.alive ||
        state.status !== 'PLAYING' || state.phase104?.activeMilestonePresentation) return null;
    const event = this.select(state, sources?.rng ?? lifecycle, due, sources);
    if (!event || state.lastTriggeredEventId === event.eventId) return null;
    state.pendingEvent = event;
    if (!ContextualRealismEngine.revalidatePendingEvent(state).valid) {
      state.pendingEvent = null;
      return null;
    }
    state.lastTriggeredEventId = event.eventId;
    Phase92AdventureEngine.syncPendingEventMissionContext(state);
    // Registered providers already reserve a month. The same idempotent operation
    // also accounts for direct rank and generational popups.
    if (!event.storyNodeId && !event.queueCategory) Pacing.recordPresentation(state, 'OPTIONAL');
    state.rngState = lifecycle.getState();
    this.checkpointPending(state);
    return event;
  }

  // Also used by mandatory promotions and older saves where a late NPC popup
  // was created after the simulation had already marked that month complete.
  public static checkpointPending(state: GameState) {
    const event = state.pendingEvent;
    if (!event || state.status !== 'PLAYING' || !state.character.alive) return;
    const existing = state.phase10?.tickCheckpoint;
    const wasRunning = state.playbackMode === 'RUNNING' || state.wasAutoRunning ||
      Boolean(existing?.worldMonth === state.tick && existing.wasAutoRunningAtInterrupt);
    if (!state.phase104?.activeMilestonePresentation && !state.lastOutcomeBanner) {
      Phase10NextGenEngine.transitionAutoPlayStatus(state, 'PAUSED_BY_CHOICE');
    }
    state.lastTickCompletion = { worldMonth: state.tick, fullyCompleted: false };
    if (existing?.pendingEventId === event.eventId && existing.worldMonth === state.tick &&
        existing.activeCharacterId === (state.activeCharacterId || state.character.characterId || 'char_gen1')) return;
    // A callback scheduled before this choice must stay invalid after dismissal.
    const lock = state.phase104?.schedulerLockState;
    if (lock) lock.schedulerGeneration++;
    Phase10NextGenEngine.createTickContinuationCheckpoint(
      state,
      event.eventId,
      [
        'VALIDATE_SESSION_AND_LOCK',
        'INCREMENT_WORLD_MONTH',
        'UPDATE_CHARACTER_AGE',
        'PROCESS_HEALTH_AND_INJURY',
        'EXECUTE_MONTHLY_FOCUS',
        'PROCESS_EDUCATION_CAREER_INCOME',
        'PROCESS_HOUSEHOLD_AND_LIVING_COSTS',
        'PROCESS_BUSINESS_ORG_ECONOMY',
        'SIMULATE_NPC_AND_RELATIONSHIPS',
        'SIMULATE_WORLD_POLITICS_AND_GATES',
        'EVALUATE_SCHEDULED_CONSEQUENCES',
        'EVALUATE_RECOVERY_CHAINS',
        'SELECT_OR_RESUME_MONTHLY_EVENT'
      ],
      ['APPEND_LIFE_LOG_AND_SYNC_CANONICAL', 'COMPACT_AND_COMMIT_TICK'],
      wasRunning
    );
  }
}
