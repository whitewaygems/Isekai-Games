import { GameEngine } from '../engine/GameEngine';
import { candidateFor, compose, getChronicleRecap, recordChronicle, selectChronicle } from '../engine/narrative3/director';
import { stories, type Story } from '../engine/narrative3/stories';
import { SeededRNG } from '../utils/rng';
import type { GameState, WorldType } from '../types/game';

function check(ok: unknown, label: string): asserts ok {
  if (!ok) throw new Error(label);
}
const find = (id: string) => stories.find(s => s.id === id)!;
const jsonCopy = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

// Small, explicit fixtures for rare scenes and paths that require a specific family.
function fixture(story: Story) {
  const ageMonths = story.ages[0] * 12;
  const actor = {
    id: 'same', name: 'ดารา', role: story.actor === 'partner' ? 'spouse' : story.actor,
    ageMonths: story.actor === 'child' ? 72 : story.actor === 'parent' || story.actor === 'mentor' ?
      ageMonths + 300 : ageMonths, alive: true, trust: 40, affection: 40
  };
  const world = story.world || 'hunter';
  return {
    worldId: 'world', status: 'PLAYING', world: { firstGateOpened: true }, tick: 500,
    character: { characterId: 'current', name: 'ฝน', ageMonths, alive: true, world,
      stats: { sense: 54, int: 54, luck: 54 }, isGuildMember: true, hunterRegistered: true,
      awakened: story.requires !== 'ordinary', powerUsageStatus: 'ACTIVE', blessingOrPowerName: 'แสง',
      blessingMilestoneState: { status: 'RESOLVED', choiceMade: 'actual' },
      family: { fatherId: 'same', siblingIds: [], childrenIds: ['same'] },
      careerId: 'hunter_porter', careerName: 'ลูกหาบ' },
    generationNumber: 2, generationHistory: [{ characterId: 'before', world, generationNumber: 1,
      name: 'ดาว', careerName: 'ช่าง', finalAgeYears: 70 }],
    npcs: story.actor ? [actor] : [], storyMemory: { completedChains: [] },
    activeEducation: { institutionId: 'edu_hunter_general_school', institutionName: 'โรงเรียน',
      monthsCompleted: 1, durationMonths: 24 }
  } as unknown as GameState;
}

function advance(s: GameState, months: number) {
  s.tick += months;
  s.character.ageMonths += months;
  for (const npc of s.npcs) npc.ageMonths += months;
}

function scene(s: GameState, story: Story, index: number) {
  const candidate = candidateFor(s, story);
  check(candidate, story.id + ' unavailable at ' + s.tick);
  const event = compose(s, candidate);
  check(!/\{\w+\}|undefined|<NPC|[\u4e00-\u9fff]/.test(JSON.stringify(event)), event.eventId);
  check(event.choices.length === 2 && event.choices[0].choice.text !== event.choices[1].choice.text, 'distinct choices');
  const choice = event.choices[index].choice;
  check(choice.successOutcome.narrativeText && choice.successOutcome.statChanges, choice.id);
  recordChronicle(s, event, choice.id);
  const saved = JSON.stringify(s.narrative3);
  recordChronicle(s, event, choice.id);
  check(saved === JSON.stringify(s.narrative3), 'double resolution');
  return event;
}

function playPair(s: GameState, story: Story, route: number, end: number) {
  const first = scene(s, story, route);
  advance(s, story.delay - 1);
  check(!candidateFor(s, story), story.id + ' early');
  advance(s, 1);
  const restored = jsonCopy(s);
  const next = scene(restored, story, end);
  check(next.title === story.routes[route][1] && first.targetNpcId === next.targetNpcId, 'lost branch or actor');
  check(!candidateFor(restored, story), story.id + ' repeat');
  s.narrative3 = restored.narrative3;
  return [first, next];
}

const ids = new Set<string>();
for (const story of stories) {
  for (const route of [0, 1]) for (const ending of [0, 1]) {
    const s = fixture(story);
    if (story.actor === 'partner') delete s.character.family;
    if (story.after) {
      check(!candidateFor(s, story), 'missing prerequisite');
      const prior = find(story.after[0]);
      const previous = fixture(prior);
      previous.character.world = s.character.world;
      playPair(previous, prior, story.after[1], story.after[2] ?? 0);
      s.narrative3 = previous.narrative3;
      s.tick = previous.tick + 120;
    }
    if (story.requires === 'legacy') {
      check(!candidateFor(s, story), 'fabricated legacy');
      const previous = fixture(find('heirloom'));
      previous.generationNumber = 1;
      previous.character.characterId = 'before';
      playPair(previous, find('heirloom'), route, ending);
      check(!candidateFor(previous, story), 'inherited own gift');
      s.narrative3 = previous.narrative3;
      s.tick = previous.tick + 300;
    }
    const pair = playPair(s, story, route, ending);
    pair.forEach(event => ids.add(event.eventId));
    check(s.narrative3?.chapters[story.id].ending === ending, story.id + ' ending');
    if (story.requires === 'legacy') {
      check(!s.narrative3.chapters.heirloom, 'personal choices leaked to successor');
      check(pair[0].renderedDescription.includes(route ? 'บทเพลง' : 'สมุดบันทึก'), 'wrong gift');
      check(pair[0].renderedDescription.includes(ending ? 'สงวน' : 'ชุมชน'), 'wrong access');
    }
  }
}
check(ids.size === stories.length * 3, 'duplicate scene IDs');
const planted = fixture(find('seed'));
const opening = scene(planted, find('seed'), 0);
const snapshot = JSON.stringify(planted);
const recap = getChronicleRecap(planted);
check(recap.length === 1 && recap[0].choice === opening.choices[0].choice.text &&
  !recap[0].conclusion && !JSON.stringify(recap).includes(find('seed').routes[0][1]), 'journal spoiler');
check(snapshot === JSON.stringify(planted), 'journal mutated state');
advance(planted, 6);
const inPot = jsonCopy(planted);
scene(inPot, find('seed'), 1);
scene(planted, find('seed'), 0);
advance(inPot, 120);
advance(planted, 120);
check(!candidateFor(inPot, find('grove')) && candidateFor(planted, find('grove')), 'wrong childhood ending');
const finished = getChronicleRecap(jsonCopy(planted))[0];
check(finished.conclusion === find('seed').routes[0][3][1] && finished.latest === 506, 'lost ending');
planted.generationNumber = 3;
check(getChronicleRecap(planted).length === 0, 'journal leaked across generations');
const kite = find('kite');
const bound = fixture(kite);
scene(bound, kite, 1);
advance(bound, kite.delay);
bound.npcs.push({ ...bound.npcs[0], id: 'other' });
bound.npcs[0].alive = false;
check(!candidateFor(bound, kite), 'dead friend replaced');
const edge = fixture(kite);
edge.character.ageMonths = 143;
check(!candidateFor(edge, kite), 'too late to finish before ceremony');
const gate = fixture(find('signal'));
gate.world.firstGateOpened = false;
check(!candidateFor(gate, find('signal')), 'pre-gate');
gate.world.firstGateOpened = true;
gate.character.powerUsageStatus = 'SEALED';
check(!candidateFor(gate, find('signal')), 'sealed ability');
gate.character.world = 'isekai';
check(!candidateFor(gate, find('bus')), 'wrong world');
const partner = fixture(find('sunday'));
check(!candidateFor(partner, find('sunday')), 'family in romance');
delete partner.character.family;
partner.npcs[0].ageMonths = 215;
check(!candidateFor(partner, find('sunday')), 'minor in romance');
const working = fixture(find('credit'));
scene(working, find('credit'), 0);
advance(working, 5);
working.character.careerId = 'career_unemployed';
check(!candidateFor(working, find('credit')), 'past workplace');
const blocked = fixture(kite);
blocked.phase104 = { activeMilestonePresentation: {} } as GameState['phase104'];
check(!selectChronicle(blocked, new SeededRNG(42)), 'overlapping popup');
console.log('Catalog', ids.size, 'scenes', stories.length * 4, 'paths');

function simulate(world: WorldType, seed: number) {
  let game = new GameEngine();
  game.createNewLifeState(world, seed);
  game.setSpeedMultiplier(10);
  let reloaded = false;
  let count = 0;
  let chronicles = 0;
  let ceremonies = 0;
  const seen = new Set<string>();
  for (let step = 0; step < 1600; step++) {
    const s = game.getState();
    if (!s.character.alive) break;
    if (s.phase104?.activeMilestonePresentation) {
      const tick = s.tick;
      check(!game.advanceOneMonth().advanced && game.getState().tick === tick, 'milestone pause');
      game.acknowledgeMilestonePresentation();
    } else if (s.lastOutcomeBanner) {
      game.continueAfterChoiceOutcome();
    } else if (s.pendingEvent) {
      const event = s.pendingEvent;
      count++;
      if (event.eventId.endsWith('_milestone_age12')) {
        check(s.character.ageMonths === 144, 'ceremony age');
        ceremonies++;
      }
      if (event.eventId.startsWith('p12_')) {
        check(!seen.has(event.eventId), 'duplicate ' + event.eventId);
        seen.add(event.eventId);
        check(!game.advanceOneMonth().advanced, 'choice pause');
        if (!reloaded) {
          game = new GameEngine(jsonCopy(s));
          check(game.getState().pendingEvent?.instanceId === event.instanceId, 'pending save');
          reloaded = true;
        }
        chronicles++;
      }
      const choices = event.choices.filter(x => x.isAvailable);
      check(choices.length, 'no available decision ' + event.eventId);
      const id = choices[seed % choices.length].choice.id;
      check(game.selectEventChoice(id).success, 'failed ' + id);
      if (event.eventId.startsWith('p12_')) {
        check(!game.selectEventChoice(id).success, 'double tap');
        check(game.getState().narrative3?.chapters[event.chainId!.slice(4)], 'resolution missing');
      }
    } else {
      if (s.tick >= 230) break;
      const result = game.advanceOneMonth();
      check(result.advanced, result.reason || 'stalled month');
    }
  }
  check(game.getState().tick >= 230 && ceremonies === 1 && reloaded && chronicles >= 2, world + ' integration');
  console.log(world, seed, game.getState().tick, count, chronicles);
}
simulate('hunter', 123);
simulate('isekai', 123);
