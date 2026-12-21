import { GameEngine } from '../engine/GameEngine';
import { NarrativeContentRegistry2 as Registry } from '../engine2/packs/InfiniteNarrativeContentPack';
import { NarrativeEngine3 as Narrative } from '../engine2/narrative/NarrativeEngine3';
import { GameDirector3 } from '../engine2/narrative/GameDirector2';
import { realizeKnowledgeAwareNarrative as render } from '../engine2/narrative/NarrativeRealizationAndTools';
import { fillStoryNames } from '../engine2/narrative/ThaiDialogue';
import { SeededRNG } from '../utils/rng';
import type { WorldType } from '../types/game';

function check(ok: unknown, label: string): asserts ok {
  if (!ok) throw new Error(label);
}

const invalid = /[{}]|<NPC|\b(?:undefined|null)\b|[\u4e00-\u9fff]|บริบทปัจจุบัน:|\[สายสัมพันธ์:|\[บริบทสถานที่:/i;
const seen = new Set<string>();
check(fillStoryNames('<NPC Name> {npcName} {{actorName}} {playerName} {{settlementName}}',
  'เมย์', 'พล$&', 'บ้านนา') === 'เมย์ เมย์ เมย์ พล$& บ้านนา', 'name expansion');

function testWorld(world: WorldType) {
  const game = new GameEngine();
  const s = game.createNewLifeState(world, 123);
  if (s.isekaiPrologueActive) game.completeIsekaiPrologue();
  const e = s.engine2!;
  const runtime = e.narrative3!;
  const npc = s.npcs.find(n => n.role === 'parent' && n.alive)!;
  npc.knownToPlayer = true;
  npc.trust = npc.affection = 80;
  npc.ageMonths = 480;
  const args = { state: s, e2: e, playerName: s.character.name,
    settlementName: s.world.primaryCityName, boundNpc: npc };
  const all = Registry.getAllStorylets();
  for (const storylet of all) {
    if (storylet.worldScope !== 'common' && storylet.worldScope !== world) continue;
    s.world.firstGateOpened = world === 'hunter' && storylet.eraScope === 'post_first_gate';
    s.character.ageMonths = storylet.ageScope.minAgeMonths;
    const result = render({ ...args, storylet, ageMonths: s.character.ageMonths });
    check(result.titleTh && result.bodyTh && !invalid.test(result.titleTh + result.bodyTh), storylet.storyletId);
    if (storylet.presentationPolicy.adaptiveLength === 'ROUTINE_LOG') check(!result.dialogueTh, 'routine');
    if (!s.world.firstGateOpened) check(!/เกต|ฮันเตอร์/.test(result.dialogueTh ?? ''), 'gate leak ' + storylet.storyletId);
    if (world === 'hunter') check(!/รับพร|วิหาร/.test(result.dialogueTh ?? ''), 'blessing leak');
    seen.add(storylet.storyletId);
  }
  check(!runtime.recentDialogueOpenings, 'preview modified history');
  s.character.ageMonths = s.tick = s.worldMonth = 168;
  s.character.age12MilestoneEvaluated = s.character.awakeningEvaluated = true;
  s.character.stats.int = 45;
  s.character.stats.money = 1000;
  s.completedUniqueEvents.push(world + '_milestone_age12');
  s.world.firstGateOpened = world === 'hunter';
  if (world === 'hunter' && s.worldMilestones) s.worldMilestones.firstGateOpenedWorldMonth = 167;
  for (const other of s.npcs) if (other !== npc) other.knownToPlayer = false;
  const suffix = world === 'hunter' ? 'first_gate_sky_siren' : 'example_b_dreams_after_blessing';
  const storylet = all.find(t => t.storyletId.endsWith(suffix))!;
  const preview = () => render({ ...args, ageMonths: 168, storylet });
  const before = JSON.stringify([runtime, e.rngStreams]);
  const a = preview();
  check(a.dialogueOpening && a.dialogueTh?.includes(npc.name) && a.dialogueOpening.includes('ลูก'), 'speaker');
  check(preview().dialogueTh === a.dialogueTh && before === JSON.stringify([runtime, e.rngStreams]), 'preview RNG');
  const talk = (tag: string) => Narrative.composeContextualDialogue3({ state: s, e2: e, npc, situationTag: tag });
  check(!talk(world === 'hunter' ? 'isk_post_blessing_reflect' : 'hnt_post_first_shock').lineTh, 'wrong world');
  npc.alive = false;
  check(!preview().dialogueTh, 'deceased speaker');
  npc.alive = true;
  npc.knownToPlayer = false;
  check(!preview().dialogueTh, 'unknown speaker');
  npc.knownToPlayer = true;
  if (world === 'hunter') {
    s.world.firstGateOpened = false;
    check(!talk('hnt_post_first_shock').lineTh && !preview().dialogueTh, 'pre-gate speaker');
    s.world.firstGateOpened = true;
  }
  s.pendingEvent = null;
  s.lastOutcomeBanner = null;
  const compose = () => GameDirector3.composeInfiniteStorylet(s, e, new SeededRNG(41),
    { forceStoryletId: storylet.storyletId, bypassBudget: true });
  const active = compose();
  check(active && active.renderedDescription.includes(a.dialogueOpening) &&
    !invalid.test(active.renderedDescription), 'event rendering ' + world);
  check(active.choices.every(c => !/\([A-Z_]+\)/.test(c.choice.shortTermPreview)), 'internal choice label');
  const history = () => e.narrative3?.recentDialogueOpenings ?? [];
  check(history()[0] === a.dialogueOpening && !compose() && history().length === 1, 'presentation history');
  check(preview().dialogueOpening !== a.dialogueOpening, 'repeated opening');
  const restored = new GameEngine(JSON.parse(JSON.stringify(s))).getState();
  check(restored.engine2?.narrative3?.recentDialogueOpenings?.[0] === a.dialogueOpening, 'save history');
  const legacy = Registry.getStoryletById('stl_soc_com_01')!;
  const resolved = GameDirector3.resolveInfiniteStoryletChoice(s, e, 'inf_stl::stl_soc_com_01::123',
    'bp::' + legacy.actionBlueprintIds[0], [npc.id]);
  check(resolved.resolved && e.infiniteNarrative?.facts[0]?.summaryTh.includes(npc.location || s.world.primaryCityName) &&
    !invalid.test(e.infiniteNarrative.facts[0].summaryTh), 'saved city');
  console.log(world, 'dialogue and save checks passed');
}
testWorld('hunter');
testWorld('isekai');
check(seen.size >= 2060, 'incomplete storylet scan');
console.log('Phase 12.12 checked', seen.size, 'storylets');
