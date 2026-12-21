import { GameEngine } from '../engine/GameEngine';
import { MonthlyDirector3 } from '../engine/MonthlyDirector3';
import { SimulationKernel3 } from '../engine2/core/SimulationKernel';
import { NarrativeContentRegistry2 as Registry } from '../engine2/packs/InfiniteNarrativeContentPack';
import { PHASE12_STORY_ARCS_60 } from '../engine2/packs/Phase12StoryArcsPack';
import { NarrativeEngine3 as Narrative, PHASE12_ALL_STORYLETS_600, PHASE12_PACK_ID } from '../engine2/narrative/NarrativeEngine3';
import { GameDirector3 } from '../engine2/narrative/GameDirector2';
import { realizeKnowledgeAwareNarrative } from '../engine2/narrative/NarrativeRealizationAndTools';
import { SeededRNG } from '../utils/rng';
import type { WorldType } from '../types/game';

function check(ok: unknown, label: string): asserts ok {
  if (!ok) throw new Error(label);
}

function testWorld(world: WorldType) {
  const game = new GameEngine();
  const s = game.createNewLifeState(world, 123);
  if (s.isekaiPrologueActive) game.completeIsekaiPrologue();
  const e = s.engine2!;
  check(e.narrative3 && e.narrative3.personalStoryStage === 'SETUP', 'new life');
  check(Registry.getRegisteredCustomPackIds().filter(x => x === PHASE12_PACK_ID).length === 1, 'registry');
  const ids = new Set(PHASE12_ALL_STORYLETS_600.map(t => t.storyletId));
  check(ids.size === 600 && [...ids].every(id => Registry.getStoryletById(id)), 'incomplete pack');
  check(PHASE12_STORY_ARCS_60.length === 60 &&
    PHASE12_STORY_ARCS_60.every(a => Registry.getStoryArcTemplateById(a.arcTemplateId)), 'missing arcs');

  const report = Narrative.validateAllNarrative3Content();
  check(report.valid, JSON.stringify(report.errors.slice(0, 3)));
  const npc = s.npcs.find(n => n.role === 'parent' && n.alive)!;
  check(npc, 'test parent');
  npc.ageMonths = 480;
  npc.knownToPlayer = true;
  npc.affection = 80;
  const legacy = Registry.getStoryletById('stl_soc_com_01')!;
  const rendered = realizeKnowledgeAwareNarrative({ storylet: legacy, ageMonths: 180,
    playerName: 'ผู้ทดสอบ', settlementName: 'นครตัวอย่าง', boundNpc: npc });
  check(rendered.bodyTh.includes('ผู้ทดสอบ') && rendered.bodyTh.includes('นครตัวอย่าง'), 'lost names');

  // Controlled fixture immediately before a monthly NPC and mystery update.
  s.character.ageMonths = s.tick = s.worldMonth = 167;
  s.character.age12MilestoneEvaluated = s.character.awakeningEvaluated = true;
  s.world.firstGateOpened = world === 'hunter';
  if (world === 'hunter' && s.worldMilestones) s.worldMilestones.firstGateOpenedWorldMonth = 167;
  s.completedUniqueEvents.push(world + '_milestone_age12');
  s.character.stats.int = 45;
  s.character.stats.money = 1000;
  const alive = s.npcs.filter(n => n !== npc);
  for (const other of alive) other.knownToPlayer = false;
  check(game.advanceOneMonth().advanced && game.getState().tick === 168, 'kernel month');
  const runtime = e.narrative3;
  check(runtime.lastProcessedMonth === 168 && runtime.personalStoryGoalHistory.length, 'monthly work');
  check(runtime.npcPersonalStories3[0]?.npcId === npc.id, 'wrong NPC');
  const mystery = runtime.mysteries[0];
  check(mystery && !mystery.truthDiscovered, 'missing mystery');
  const before = JSON.stringify(runtime);
  Narrative.tickNarrativeEngine3Monthly(s, e);
  check(JSON.stringify(runtime) === before, 'duplicate updates');
  check(!JSON.stringify(game.getDynamicStoryJournal()).includes(mystery.underlyingTruthSummaryTh), 'spoiler');

  while (s.phase104?.activeMilestonePresentation) {
    check(!GameDirector3.tryOfferMystery(s, e), 'milestone overwritten');
    check(game.acknowledgeMilestonePresentation().acknowledged, 'milestone stuck');
  }
  // Exercise the real selector with an explicit candidate for deterministic coverage.
  s.pendingEvent = null;
  s.lastOutcomeBanner = null;
  const suffix = world === 'hunter' ? 'first_gate_sky_siren' : 'example_b_dreams_after_blessing';
  const scene = PHASE12_ALL_STORYLETS_600.find(t => t.storyletId.endsWith(suffix))!;
  const compose = () => GameDirector3.composeInfiniteStorylet(s, e, new SeededRNG(41),
    { forceStoryletId: scene.storyletId, bypassBudget: true });
  const active = compose();
  check(active && active.choices.length >= 2, 'no contextual choices ' + suffix);
  check(!compose() && runtime.presentedStoryletMonths[scene.storyletId] === 168, 'repeat');
  s.pendingEvent = active;
  MonthlyDirector3.checkpointPending(s);
  const save = structuredClone(s);
  delete save.engine2!.narrative3;
  Registry.unregisterCustomNarrativePack(PHASE12_PACK_ID);
  const migrated = SimulationKernel3.migrateSaveWithVerification(save);
  check(migrated.success && !save.engine2!.narrative3, 'migration mutated source');
  const next = migrated.migratedState;
  check(next.engine2?.narrative3?.presentedStoryletMonths[scene.storyletId] === 168, 'lost history');
  check(Registry.getStoryletById(scene.storyletId) && next.pendingEvent?.instanceId === active.instanceId, 'pending migration');
  check(JSON.stringify(next.engine2.rngStreams) === JSON.stringify(e.rngStreams), 'migration rerolled RNG');
  const resumed = new GameEngine(JSON.parse(JSON.stringify(s)));
  const choice = active.choices.find(c => c.isAvailable && c.choice.id !== 'bp::bp_observe_world_quietly')!;
  check(!resumed.advanceOneMonth().advanced && resumed.selectEventChoice(choice.choice.id).success, 'restored choice');
  const restored = resumed.getState().engine2!;
  check(restored.narrative3?.resolvedStoryletMonths[scene.storyletId] === 168, 'resolution');
  check(!resumed.selectEventChoice(choice.choice.id).success, 'duplicate resolution');
  check(restored.infiniteNarrative?.storyArcs.some(a => a.arcDefinitionId === scene.arcTemplateId), 'arc not linked');

  if (world === 'hunter') {
    const declined = GameDirector3.resolveInfiniteStoryletChoice(s, e, active.eventId, 'bp::bp_observe_world_quietly');
    check(!declined.scheduledConsequenceIds.length &&
      e.infiniteNarrative!.storyArcs.some(a => a.arcId === declined.arcId && a.status === 'ABANDONED'), 'refusal advanced arc');
  }
  s.pendingEvent = null;
  for (let i = 0; i < 3; i++) {
    s.tick = s.worldMonth = s.character.ageMonths = 190 + i * 15;
    const event = GameDirector3.tryOfferMystery(s, e);
    check(event && !JSON.stringify(event).includes(mystery.underlyingTruthSummaryTh), 'investigation ' + i);
    s.pendingEvent = event;
    MonthlyDirector3.checkpointPending(s);
    check(game.selectEventChoice(i < 2 ? 'mys_investigate' : 'mys_solve').success, 'investigation choice');
    game.continueAfterChoiceOutcome();
    check(!GameDirector3.tryOfferMystery(s, e), 'repeated mystery offer');
  }
  check(mystery.status === 'SOLVED' && mystery.discoveredClueIds.length === 2, 'mystery never resolved');
  Narrative.transferToSuccessor(s, e, npc.id);
  check(!e.narrative3.personalStoryGoalHistory.length && !e.narrative3.mysteries.length, 'inherited private history');
  console.log(world, 'Phase 12.11 integration passed');
}
testWorld('hunter');
testWorld('isekai');
