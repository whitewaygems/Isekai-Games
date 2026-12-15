import { GameEngine } from '../engine/GameEngine';
import { Phase88SaveAndSettingsEngine as Slots } from '../engine/Phase88SaveAndSettingsEngine';
import type { SaveSlotId, WorldType } from '../types/game';

function check(ok: unknown, label: string): asserts ok {
  if (!ok) throw new Error(label);
}

// Slots falls back to process-local memory in Node. Never use a player's storage.
if (typeof window !== 'undefined' || typeof globalThis.localStorage !== 'undefined') {
  throw new Error('Run this test in Node with browser storage disabled');
}

function play(slot: SaveSlotId, world: WorldType, auto: boolean) {
  const game = new GameEngine();
  const created = Slots.createNewLifeInSlot(slot, world, 123, undefined, undefined,
    { ...Slots.loadGlobalSettings(), autoStartOnNewLife: auto });
  check(created.success && created.record?.gameState && created.commitToken, created.error || 'new life');
  let token = created.commitToken;
  game.loadState(created.record.gameState);
  if (world === 'isekai') game.completeIsekaiPrologue(auto);
  game.setSpeedMultiplier(10);
  const state = () => game.getState();
  const expected = auto ? 'RUNNING' : 'MANUAL';

  function roundTrip() {
    const before = state();
    const oldTimer = game.getSchedulerTimerToken();
    const saved = Slots.saveToSlotWithResult(slot, before, { commitToken: token });
    check(saved.success, saved.error || 'save');
    const loaded = Slots.loadSlot(slot);
    check(loaded.success && loaded.record.gameState && loaded.commitToken, loaded.error || 'load');
    token = loaded.commitToken;
    const after = game.loadSlotState(loaded.record.gameState);
    check(after.tick === before.tick && after.sessionId !== before.sessionId, 'slot session');
    check(after.pendingEvent?.instanceId === before.pendingEvent?.instanceId &&
      after.lastOutcomeBanner?.eventId === before.lastOutcomeBanner?.eventId &&
      after.phase104?.activeMilestonePresentation?.presentationId ===
        before.phase104?.activeMilestonePresentation?.presentationId, 'changed popup on load');
    check(game.executeGuardedTimerTick(oldTimer).staleRejected, 'old session timer');
  }

  let choices = 0;
  const milestones: string[] = [];
  for (let i = 0; i < 144; i++) {
    check(state().playbackMode === expected && state().speedMultiplier === 10, world + ' lost playback at ' + i);
    const timer = game.getSchedulerTimerToken();
    const next = auto ? game.executeGuardedTimerTick(timer) : game.advanceOneMonth();
    check(next.advanced && state().tick === i + 1, 'clock drift');
    let opened = false;
    for (let count = 0; count < 12; count++) {
      const s = state();
      const milestone = s.phase104?.activeMilestonePresentation;
      if (!s.pendingEvent && !s.lastOutcomeBanner && !milestone) break;
      opened = true;
      check(!game.advanceOneMonth().advanced && game.executeGuardedTimerTick(timer).staleRejected,
        'popup did not block time');
      if (s.pendingEvent) {
        const pick = s.pendingEvent.choices.find(c => c.isAvailable);
        check(pick, 'no choice');
        if (++choices === 2) roundTrip();
        check(game.selectEventChoice(pick.choice.id).success, 'selection');
      } else if (s.lastOutcomeBanner) {
        if (choices === 2 || s.tick === 144) roundTrip();
        check(!game.advanceOneMonth().advanced, 'skipped result');
        game.continueAfterChoiceOutcome();
        check(!game.continueAfterChoiceOutcome().resumedAuto, 'duplicate continue');
      } else if (milestone) {
        roundTrip();
        check(!game.acknowledgeMilestonePresentation({ milestoneId: 'different' }).acknowledged,
          'unrelated acknowledgement');
        check(!game.acknowledgeMilestonePresentation({ presentationId: 'stale' }).acknowledged,
          'stale presentation');
        check(game.acknowledgeMilestonePresentation({ milestoneId: milestone.milestoneId,
          presentationId: milestone.presentationId }).acknowledged, 'acknowledgement');
        milestones.push(milestone.type);
      }
      check(state().tick === i + 1, 'popup advanced time');
    }
    if (opened) {
      check(game.executeGuardedTimerTick(timer).staleRejected, 'pre-popup timer survived');
      check(!state().phase10?.tickCheckpoint && state().playbackMode === expected, 'unfinished month ' + state().tick);
    }
  }
  check(choices >= 2 && milestones.includes(world === 'hunter' ? 'FIRST_GATE' : 'AGE_12_BLESSING_CEREMONY'),
    'age 12 presentation missing');
  check(new Set(milestones).size === milestones.length, 'duplicate milestone');
  game.pauseForNavigation();
  game.pauseForNavigation('SETTINGS');
  game.pauseForNavigation('SAVE_MANAGEMENT');
  roundTrip();
  check(state().playbackMode === 'MANUAL', 'menu leaked into new session');
  check(game.toggleUserAutoPlay() === 'RUNNING', 'resume after menu save');
  const timer = game.getSchedulerTimerToken();
  check(game.executeGuardedTimerTick({ ...timer, worldId: 'other' }).staleRejected, 'wrong world');
  check(game.executeGuardedTimerTick(timer).advanced && state().tick === 145, 'resume skipped a month');
  console.log('slot', slot, world, expected, choices, milestones, 'passed');
}

play(1, 'isekai', true);
play(2, 'hunter', true);
play(3, 'hunter', false);
