import type { ActiveEventInstance, GameState, NPCEntity } from '../../types/game';
import type { SeededRNG } from '../../utils/rng';
import { effects, stories, type Decision, type Story } from './stories';

// Build only the opening buckets. A continuation must stay reachable after the
// opening age window ends (e.g. a childhood letter opened at age 12).
const byId = new Map(stories.map(story => [story.id, story]));
const byAge = new Map<number, Story[]>();
for (const story of stories) {
  for (let year = story.ages[0]; year <= story.ages[1]; year++) {
    const bucket = byAge.get(year) ?? [];
    bucket.push(story);
    byAge.set(year, bucket);
  }
}

interface Chapter {
  route: number;
  actorId?: string;
  context?: string;
  started: number;
  ending?: number;
  endedAt?: number;
}
interface Legacy {
  generation: number;
  keeper: string;
  gift: string;
  access: string;
}
export interface NarrativeMemory {
  owner: string;
  chapters: Record<string, Chapter>;
  lastTick: number;
  lastPhase?: number;
  lastActor?: string;
  legacy?: Legacy;
}
// One journal per player, one heirloom per dynasty. Old saves allocate on first choice.
function owner(s: GameState) {
  return [s.worldId, s.generationNumber || 1, s.character.characterId || s.activeCharacterId || s.lifeId].join('/');
}

function journal(s: GameState): NarrativeMemory {
  if (s.narrative3?.owner === owner(s)) return s.narrative3;
  return { owner: owner(s), chapters: {}, lastTick: -999, legacy: s.narrative3?.legacy };
}

function priorLife(s: GameState) {
  return s.generationHistory?.slice().reverse().find(x =>
    x.world === s.character.world && x.generationNumber < (s.generationNumber || 1));
}

function context(s: GameState, story: Story): string | undefined {
  switch (story.requires) {
    case 'school': return s.activeEducation?.institutionId;
    case 'work': return s.character.careerId;
    case 'history': return priorLife(s)?.characterId;
    case 'legacy': return String(s.narrative3?.legacy?.generation);
    case 'power': return s.character.blessingOrPowerName;
  }
}

function matches(s: GameState, story: Story, chapter?: Chapter) {
  const c = s.character;
  const age = Math.floor(c.ageMonths / 12);
  if (story.world && c.world !== story.world) return false;
  if (age < story.ages[0] || (!chapter && age > story.ages[1])) return false;
  if (chapter && (chapter.ending !== undefined || s.tick < chapter.started + story.delay ||
      s.tick > chapter.started + story.delay + 36 || chapter.context !== context(s, story))) return false;
  if (story.phase === 1 && story.id !== 'dream' &&
      c.ageMonths + (chapter ? 0 : story.delay) >= 144) return false;
  if (!chapter && story.requires === 'school' && s.activeEducation &&
      s.activeEducation.monthsCompleted + story.delay >= s.activeEducation.durationMonths) return false;
  if (story.phase === 2 && age > 20) return false;
  if (!chapter && story.secret && c.stats[story.secret] < 35) return false;

  const gate = s.world.firstGateOpened || s.worldMilestones?.firstGateTriggered;
  const evaluated = ['RESOLVED', 'BLESSING_RESOLVED'].includes(c.blessingMilestoneState?.status || '');
  if (story.world === 'hunter' && !gate) return false;
  switch (story.requires) {
    case 'school': return !!s.activeEducation && ['edu_isekai_community', 'edu_hunter_general_school']
      .includes(s.activeEducation.institutionId);
    case 'work': return !!c.careerName && !['career_child', 'career_unemployed', 'career_retired'].includes(c.careerId)
      && !s.careerProgress?.isUnemployed && !s.careerProgress?.isRetired;
    case 'power': return c.awakened && !!c.blessingOrPowerName && c.powerUsageStatus === 'ACTIVE';
    case 'ceremony': return evaluated && !!c.blessingMilestoneState?.choiceMade;
    case 'ordinary': return evaluated && !c.awakened && !c.everAwakened;
    case 'guild': return !!c.isGuildMember && !!c.hunterRegistered && c.awakened;
    case 'history': return !!priorLife(s);
    case 'legacy': return (s.narrative3?.legacy?.generation ?? Infinity) < (s.generationNumber || 1);
    default: return true;
  }
}

function actorFor(s: GameState, story: Story, fixedId?: string) {
  const c = s.character;
  return s.npcs.find(n => {
    if (!n.alive || !n.name || n.id === c.characterId || n.knownToPlayer === false ||
        (fixedId && n.id !== fixedId)) return false;
    if (story.actor === 'partner') {
      return ['spouse', 'lover'].includes(n.role) && n.ageMonths >= 216 && c.ageMonths >= 216 &&
        (!n.relationshipTags?.includes('Family') || n.relationshipTags.includes('Spouse')) &&
        ![c.family?.fatherId, c.family?.motherId, c.family?.guardianId, ...(c.family?.siblingIds ?? []),
          ...(c.family?.childrenIds ?? []), ...(s.childrenIds ?? [])].includes(n.id) && n.affection >= 0;
    }
    if (n.role !== story.actor) return false;
    switch (story.actor) {
      case 'parent': return c.family ? [c.family.fatherId, c.family.motherId].includes(n.id)
        : n.ageMonths >= c.ageMonths + 180;
      case 'child': return n.ageMonths >= 60 && n.ageMonths < 156 && n.ageMonths + 180 <= c.ageMonths &&
        !!(c.family?.childrenIds?.includes(n.id) || s.childrenIds?.includes(n.id) || n.parentIds?.includes(c.characterId || ''));
      case 'friend': return n.trust >= 0 && (c.ageMonths >= 216 ? n.ageMonths >= 216 :
        Math.abs(n.ageMonths - c.ageMonths) <= 24);
      case 'mentor': return n.ageMonths >= 216 && n.trust >= 0;
      case 'rival': return Math.abs(n.ageMonths - c.ageMonths) <= 48;
      default: return false;
    }
  });
}

interface Candidate { story: Story; actor?: NPCEntity; chapter?: Chapter }

export function candidateFor(s: GameState, story: Story): Candidate | undefined {
  const mem = journal(s);
  const chapter = mem.chapters[story.id];
  if (!matches(s, story, chapter)) return;
  // Keep an older gift readable until the successor has made their own deposit.
  if (story.id === 'heirloom' && !chapter && mem.legacy && mem.chapters.inherit?.ending === undefined && s.character.ageMonths < 360) return;
  const previous = story.after ? mem.chapters[story.after[0]] : undefined;
  if (story.after && (previous?.ending === undefined || previous.route !== story.after[1])) return;
  if (story.after?.[2] !== undefined && previous?.ending !== story.after[2]) return;
  const fixedId = chapter?.actorId || previous?.actorId;
  if (story.actor && (chapter || previous) && !fixedId) return;
  const actor = story.actor ? actorFor(s, story, fixedId) : undefined;
  if (story.actor && !actor) return;
  return { story, actor, chapter };
}

const labels: Record<string, string> = {
  mood: 'อารมณ์', stress: 'ความเครียด', int: 'สติปัญญา', sense: 'การรับรู้',
  vit: 'ความอึด', agi: 'ความคล่องตัว', fame: 'ชื่อเสียง', mana: 'มานา'
};

export function compose(s: GameState, { story, actor, chapter }: Candidate): ActiveEventInstance {
  const prior = story.requires === 'history' ? priorLife(s) : undefined;
  const legacy = s.narrative3?.legacy;
  const fields: Record<string, string | undefined> = {
    npc: actor?.name, school: s.activeEducation?.institutionName, job: s.character.careerName,
    power: s.character.blessingOrPowerName, ancestor: prior?.name, oldjob: prior?.careerName,
    years: String(prior?.finalAgeYears), keeper: legacy?.keeper, gift: legacy?.gift, access: legacy?.access
  };
  const render = (line: string) => line.replace(/\{(\w+)\}/g, (_, key) => fields[key] ?? '');
  const route = chapter && story.routes[chapter.route];
  const eventId = 'p12_' + story.id + (chapter ? '_r' + chapter.route : '_start');
  const instanceId = [eventId, owner(s), s.tick].join(':');
  const options: Decision[] = route ? [route[3], route[4]] : story.routes.map(r => r[0]);
  return {
    eventId, instanceId, definitionId: eventId, occurrenceKey: instanceId, semanticSignature: eventId,
    characterId: s.character.characterId || s.activeCharacterId, worldId: s.worldId,
    createdWorldMonth: s.tick, status: 'PENDING', queueCategory: 'OPTIONAL',
    chainId: 'p12_' + story.id, chainStep: route ? 2 : 1,
    category: actor ? 'relationship' : story.phase === 1 ? 'childhood' : 'chain',
    title: route ? route[1] : story.title,
    situationSummary: route ? 'ต่อจาก “' + story.title + '” เมื่อ ' + (s.tick - chapter!.started) +
      ' เดือนก่อน คุณเลือก' + render(route[0][0]) : undefined,
    renderedDescription: render(route ? route[2] : story.opening),
    targetNpcId: actor?.id, targetNpcName: actor?.name,
    actorBindings: actor && { primary: actor.id, [actor.role]: actor.id },
    boundActorIds: actor ? [actor.id] : [],
    choices: options.map(([action, outcome, effect], i) => {
      const stats = effects[effect];
      const trust = effect === 'bond' ? 3 : 1;
      const impact = Object.entries(stats).map(([key, n]) => labels[key] + (n > 0 ? ' +' : ' ') + n);
      if (actor) impact.push('ความไว้ใจ +' + trust);
      const publicStory = route && [4, 5, 8].includes(story.phase);
      const worldChanges = publicStory ? (effect === 'archive' || effect === 'learn' ?
        { knowledgeLevel: 1 } : effect === 'share' || effect === 'lead' ? { stability: 1 } : undefined) : undefined;
      return {
        isAvailable: true, calculatedSuccessChance: 100, riskLevel: 'CERTAIN' as const,
        choice: {
          id: eventId + '_' + i, text: render(action), difficulty: 0,
          shortTermPreview: impact.join(' · '),
          longTermPreview: !route ? 'เปิดเส้นเรื่อง “' + story.routes[i][1] + '” หากเงื่อนไขยังครบ' :
            story.id === 'heirloom' ? 'ส่งต่อของฝากและสิทธิ์การเปิดให้คนรุ่นต่อไป' :
            worldChanges ? (worldChanges.knowledgeLevel ? 'ความรู้ของโลก +1' : 'เสถียรภาพของโลก +1') :
            'บทสรุปของ “' + story.title + '”',
          successOutcome: {
            narrativeText: render(outcome), statChanges: { ...stats }, worldChanges,
            npcEffects: actor && { npcId: actor.id, affectionDelta: effect === 'bond' ? 2 : 0,
              trustDelta: trust, addMemoryText: render(outcome), addMemoryTag: eventId }
          }
        }
      };
    })
  };
}

// Read past choices directly from this generation. No eligibility rolls or future titles.
export function getChronicleRecap(s: GameState) {
  return Object.entries(journal(s).chapters).flatMap(([id, entry]) => {
    const story = byId.get(id);
    const route = story?.routes[entry.route];
    if (!story || !route) return [];
    const npc = entry.actorId ? s.npcs.find(n => n.id === entry.actorId)?.name : undefined;
    const render = (line: string) => line.replace(/\{(\w+)\}/g, (_, key) =>
      key === 'npc' ? npc || 'อีกฝ่าย' : '…');
    const ending = entry.ending === 0 ? route[3] : entry.ending === 1 ? route[4] : undefined;
    return [{
      id, title: story.title, npc, started: entry.started, latest: entry.endedAt ?? entry.started,
      choice: render(route[0][0]),
      conclusion: ending ? render(ending[1]) : undefined
    }];
  }).sort((a, b) => b.latest - a.latest);
}

// Called only after the shared monthly budget and trigger roll, never from modal dismissal.
export function selectChronicle(s: GameState, rng: SeededRNG): ActiveEventInstance | null {
  const mem = journal(s);
  const mission = s.activeMission?.status;
  if (s.status !== 'PLAYING' || !s.character.alive || s.pendingEvent || s.lastOutcomeBanner ||
      s.phase104?.activeMilestonePresentation || s.phase104?.pendingMilestoneQueue?.length ||
      [144, 180].includes(s.character.ageMonths) || s.tick - mem.lastTick < 3 ||
      (mission && ['IN_PROGRESS', 'WAITING_FOR_DECISION', 'WAITING_FOR_SUPPORT'].includes(mission))) return null;

  const pool: { item: Candidate; weight: number }[] = [];
  const available = new Set(byAge.get(Math.floor(s.character.ageMonths / 12)));
  for (const [id, chapter] of Object.entries(mem.chapters)) {
    const story = byId.get(id);
    if (story && chapter.ending === undefined) available.add(story);
  }
  for (const story of available) {
    const item = candidateFor(s, story);
    if (!item) continue;
    if (!item.chapter && story.secret && !rng.chance(0.18)) continue;
    let weight = story.focus === s.currentFocus ? 4 : 1;
    if (story.phase === 2 && s.character.ageMonths < 180) weight *= 5;
    if (story.requires === 'school') weight *= 3;
    if (story.after || story.requires === 'legacy') weight *= 3;
    if (story.phase === mem.lastPhase) weight *= 0.6;
    if (item.actor && item.actor.id === mem.lastActor) weight *= 0.5;
    pool.push({ item, weight });
  }
  if (!pool.length) return null;
  const due = pool.filter(x => x.item.chapter).sort((a, b) =>
    (a.item.chapter!.started + a.item.story.delay) - (b.item.chapter!.started + b.item.story.delay));
  if (!due.length && !rng.chance(s.character.ageMonths < 144 ? 0.46 : 0.55)) return null;
  return compose(s, due[0]?.item ?? rng.weightedPick(pool));
}

export function recordChronicle(s: GameState, active: ActiveEventInstance, choiceId: string) {
  if (!active.eventId.startsWith('p12_')) return;
  const story = active.chainId?.startsWith('p12_') ? byId.get(active.chainId.slice(4)) : undefined;
  const i = active.choices.findIndex(x => x.choice.id === choiceId);
  if (!story || i < 0 || i > 1) return;
  const mem = journal(s);
  const entry = mem.chapters[story.id];
  if (active.chainStep === 1 && !entry) {
    mem.chapters[story.id] = { route: i, actorId: active.targetNpcId, started: s.tick, context: context(s, story) };
  } else if (active.chainStep === 2 && entry && entry.ending === undefined) {
    entry.ending = i;
    entry.endedAt = s.tick;
    const key = 'p12_' + story.id;
    if (!s.storyMemory.completedChains.includes(key)) s.storyMemory.completedChains.push(key);
    if (story.id === 'heirloom') {
      mem.legacy = { generation: s.generationNumber || 1, keeper: s.character.name,
        gift: entry.route === 0 ? 'สมุดบันทึกวันธรรมดา' : 'บทเพลงประจำบ้าน',
        access: i === 0 ? 'เปิดให้ชุมชนเข้าถึงได้' : 'สงวนไว้สำหรับครอบครัว' };
    }
  } else return;
  mem.lastTick = s.tick;
  mem.lastPhase = story.phase;
  mem.lastActor = active.targetNpcId;
  s.narrative3 = mem;
}
