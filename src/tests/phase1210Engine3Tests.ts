import { GameEngine } from '../engine/GameEngine';
import { ConsequenceEngine } from '../engine/ConsequenceEngine';
import { SimulationKernel3 } from '../engine2/core/SimulationKernel';
import { MultiStreamRng } from '../engine2/core/MultiStreamRng';
import { NarrativeContentRegistry2 as Registry } from '../engine2/packs/InfiniteNarrativeContentPack';
import { evaluateStoryletHardEligibility } from '../engine2/narrative/NarrativeRealizationAndTools';
import { buildDeepNarrativeContext } from '../engine2/narrative/InfiniteNarrativeSystems';

function check(ok: unknown, message: string): asserts ok {
  if (!ok) throw new Error(message);
}

function pendingChronicle(world: 'hunter' | 'isekai') {
  const game = new GameEngine();
  game.createNewLifeState(world, 123);
  game.setSpeedMultiplier(10);
  for (let step = 0; step < 500; step++) {
    const s = game.getState();
    if (s.phase104?.activeMilestonePresentation) game.acknowledgeMilestonePresentation();
    else if (s.lastOutcomeBanner) game.continueAfterChoiceOutcome();
    else if (s.pendingEvent) {
      check(s.phase10?.tickCheckpoint?.pendingEventId === s.pendingEvent.eventId, 'missing checkpoint');
      if (s.pendingEvent.eventId.startsWith('p12_')) return structuredClone(s);
      const pick = s.pendingEvent.choices.find(c => c.isAvailable);
      check(pick && game.selectEventChoice(pick.choice.id).success, 'setup choice');
    } else {
      check(game.advanceOneMonth().advanced, 'setup clock stopped');
    }
  }
  throw new Error('No chronicle for ' + world);
}

function testLife(world: 'hunter' | 'isekai') {
  const save = pendingChronicle(world);
  const old = save.engine2!;
  old.engineVersion = '2.0.0';
  old.schemaVersion = '11.9.0';
  old.infiniteNarrative!.narrativeVersion = '2.2.0';
  save.phase10!.tickCheckpoint = null;
  save.lastTickCompletion = { worldMonth: save.tick, fullyCompleted: true };
  const before = JSON.stringify(save);
  const migration = SimulationKernel3.migrateSaveWithVerification(save);
  check(migration.success && before === JSON.stringify(save), 'migration mutated its source');
  const runtime = migration.migratedState.engine2!;
  check(runtime.engineVersion === '3.0.0' && runtime.schemaVersion === '12.10.0' &&
    runtime.infiniteNarrative?.narrativeVersion === '3.0.0', 'runtime versions');
  check(JSON.stringify(old.rngStreams) === JSON.stringify(runtime.rngStreams), 'streams rerolled');
  const game = new GameEngine(migration.migratedState);
  const s = game.getState();
  check(s.engine2!.migrationRecords.length === old.migrationRecords.length + 1, 'migration repeated');
  const active = s.pendingEvent!;
  check(s.phase10?.tickCheckpoint?.pendingEventId === active.eventId &&
    s.lastTickCompletion?.fullyCompleted === false, 'missing legacy checkpoint');
  check(active.instanceId === save.pendingEvent!.instanceId && s.tick === save.tick, 'lost pending choice');
  const choiceId = active.choices.find(c => c.isAvailable)!.choice.id;
  const command = {
    commandId: 'engine3-choice', commandType: 'ResolveChoice' as const,
    worldId: s.worldId || s.world.worldId || 'world_main',
    actorId: s.character.characterId || s.activeCharacterId || 'player_gen_1',
    sessionId: s.sessionId || 'sess_headless', issuedAtWorldMonth: s.tick,
    payload: { choiceId, instanceId: active.instanceId }
  };
  for (const stale of [{ sessionId: 'old-slot' }, { actorId: 'ancestor' }, { issuedAtWorldMonth: s.tick - 1 },
    { payload: { choiceId, instanceId: 'old-popup' } }]) {
    check(!game.dispatchCommand({ ...command, ...stale }).success, 'accepted outdated choice');
  }
  const money = s.character.stats.money;
  const apply = ConsequenceEngine.applyChoiceOutcome;
  try {
    ConsequenceEngine.applyChoiceOutcome = state => {
      state.character.stats.money += 1000;
      throw new Error('simulated failure');
    };
    check(game.dispatchCommand(command).rolledBack, 'choice did not roll back');
  } finally {
    ConsequenceEngine.applyChoiceOutcome = apply;
  }
  const restored = game.getState();
  check(restored.character.stats.money === money && restored.pendingEvent?.instanceId === active.instanceId &&
    restored.rngState === save.rngState, 'partial choice committed');
  check(game.dispatchCommand(command).success, 'retry failed');
  check(game.dispatchCommand(command).idempotentReplay, 'command replayed');
  const now = game.getState();
  const facts = now.engine2!.infiniteNarrative!.facts;
  check(facts.filter(f => f.factType === 'CHRONICLE_' + active.eventId).length === 1, 'wrong fact count');
  check(now.lastOutcomeBanner && !game.advanceOneMonth().advanced && now.tick === save.tick, 'skipped outcome');
  game.continueAfterChoiceOutcome();
  check(game.advanceOneMonth().advanced && game.getState().tick === save.tick + 1, 'month skipped or repeated');
  const live = game.getState();
  save.engine2!.schemaVersion = '12.11.0';
  let rejected = false;
  try { game.getKernel().loadSnapshot(save); } catch { rejected = true; }
  check(rejected && game.getState() === live, 'future save replaced live state');
  check(game.getKernel().validateState().valid, 'invalid state');

  const ctx = buildDeepNarrativeContext(live, live.engine2!);
  const template = { ...Registry.getAllStorylets()[0], actorRoles: ['player', 'healer'] };
  const npc = { ...ctx.knownNpcs[0], alive: true, available: true, ageMonths: 360,
    role: 'parent' as const, archetype: 'PARENT', careerId: '', occupation: '' };
  ctx.knownNpcs = [npc];
  const bind = () => evaluateStoryletHardEligibility(template, ctx);
  check(bind().reasons.includes('MISSING_LIVING_ACTOR_ROLE:healer'), 'parent substituted for healer');
  npc.archetype = 'HEALER';
  check(bind().boundActorIds.includes(npc.npcId), 'qualified NPC ignored');
  npc.available = false;
  check(!bind().boundActorIds.includes(npc.npcId), 'busy NPC reused');
  console.log(world, active.eventId, 'migration, choice, recovery, clock and actor checks passed');
}

function testRegistry() {
  const page = (cursor: number) => Registry.getPopupWindow('hunter', 240, true, cursor, 18);
  const first = page(0);
  const optional = first.items.filter(s => !s.presentationPolicy.mandatory &&
    /^P[456]/.test(s.presentationPolicy.priorityTier));
  check(optional.length === 18 && first.next !== 0, 'optional window');
  check(!page(first.next).items.includes(optional[0]), 'window did not rotate');
  const item = { ...optional[0], storyletId: 'engine3_test', semanticFamilyId: 'engine3_test',
    presentationPolicy: { ...optional[0].presentationPolicy, mandatory: true } };
  try {
    const report = Registry.registerCustomNarrativePack({ packId: 'engine3-test', storylets: [item] });
    check(report.valid && page(0).items.includes(item), 'registered mandatory event missing');
  } finally {
    Registry.unregisterCustomNarrativePack('engine3-test');
  }
  check(!Registry.getStoryletById(item.storyletId) && !page(0).items.includes(item), 'stale registry');
}

const rng = new MultiStreamRng(123, { eventSelection: 0 });
check(rng.snapshot().eventSelection === 0, 'lost zero stream');
testLife('hunter');
testLife('isekai');
testRegistry();
console.log('Phase 12.10 Engine 3 checks passed');
