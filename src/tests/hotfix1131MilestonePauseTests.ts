import { GameEngine } from '../engine/GameEngine';
import { TimeEngine } from '../engine/TimeEngine';
import { CharacterEngine } from '../engine/CharacterEngine';
import { Phase88SaveAndSettingsEngine } from '../engine/Phase88SaveAndSettingsEngine';
import {
  BLOCKING_MILESTONE_TYPES,
  Phase104ReleaseCandidateEngine,
} from '../engine/Phase104ReleaseCandidateEngine';
import { GameState, SaveSlotId, SpeedMultiplier } from '../types/game';

// ============================================================================
// HEADLESS MEMORY STORAGE SHIM
// ============================================================================
class MemoryStorage implements Storage {
  private store = new Map<string, string>();
  get length(): number {
    return this.store.size;
  }
  clear(): void {
    this.store.clear();
  }
  getItem(key: string): string | null {
    return this.store.has(key) ? this.store.get(key)! : null;
  }
  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }
  removeItem(key: string): void {
    this.store.delete(key);
  }
  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
}

const mockStorage = new MemoryStorage();
(globalThis as unknown as { localStorage: Storage }).localStorage = mockStorage;

interface TestRecord {
  id: string;
  name: string;
  passed: boolean;
  detail: string;
}

const results: TestRecord[] = [];

function assert(condition: unknown, message: string): void {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

function runTest(id: string, name: string, fn: () => string): void {
  mockStorage.clear();
  Phase88SaveAndSettingsEngine.resetAllGameData();
  try {
    const detail = fn();
    results.push({ id, name, passed: true, detail });
    console.log(`✅ [${id}] ${name} — ${detail}`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    results.push({ id, name, passed: false, detail: msg });
    console.error(`❌ [${id}] ${name}\n   -> ${msg}`);
  }
}

function createReadyEngine(world: 'isekai' | 'hunter', seed: number): GameEngine {
  const engine = new GameEngine();
  const state = engine.createNewLifeState(world, seed);
  if (world === 'isekai' && state.isekaiPrologueActive) {
    engine.completeIsekaiPrologue();
  }
  engine.loadState(engine.getState());
  return engine;
}

function resolveCurrentChoiceAndOutcome(engine: GameEngine): void {
  const st = engine.getState();
  if (st.pendingEvent) {
    const ch =
      st.pendingEvent.choices.find((c) => c.isAvailable) || st.pendingEvent.choices[0];
    if (ch) {
      engine.selectEventChoice(ch.choice.id);
      engine.continueAfterChoiceOutcome();
    }
  }
}

function advanceCleanlyToAgeMonths(engine: GameEngine, targetMonths: number): void {
  let guard = 0;
  while (engine.getState().character.ageMonths < targetMonths) {
    guard += 1;
    assert(guard <= targetMonths + 60, `Guard exceeded at ageMonths=${engine.getState().character.ageMonths}`);
    const st = engine.getState();
    st.character.stats.hp = Math.max(90, st.character.stats.hp);
    st.character.stats.stress = Math.min(20, st.character.stats.stress);

    if (st.pendingEvent) {
      resolveCurrentChoiceAndOutcome(engine);
    }
    while (engine.getState().phase104?.activeMilestonePresentation) {
      engine.acknowledgeMilestonePresentation();
    }
    if (engine.getState().pendingEvent) {
      resolveCurrentChoiceAndOutcome(engine);
    }
    const res = engine.advanceOneMonth();
    assert(res.advanced, `Failed to advance month at ageMonths=${st.character.ageMonths}: ${res.reason}`);
  }
}

/**
 * Advances to Age 12 (144 months) and resolves the preceding Age 12 Ceremony choice modal
 * so the Blessing/Talent Discovery Result Popup (`activeMilestonePresentation`) is open on screen.
 */
function advanceToAge12BlessingResultPopup(
  engine: GameEngine,
  playbackModeBefore144: 'RUNNING' | 'MANUAL' | 'PAUSED_BY_USER' = 'RUNNING',
  speedBefore144: SpeedMultiplier = 4
): void {
  advanceCleanlyToAgeMonths(engine, 143);
  resolveCurrentChoiceAndOutcome(engine);
  while (engine.getState().phase104?.activeMilestonePresentation) {
    engine.acknowledgeMilestonePresentation();
  }
  engine.setSpeedMultiplier(speedBefore144);
  if (playbackModeBefore144 === 'RUNNING') {
    engine.setPlaybackMode('RUNNING', true);
  } else if (playbackModeBefore144 === 'PAUSED_BY_USER') {
    engine.setPlaybackMode('PAUSED_BY_USER', false);
  } else {
    engine.setPlaybackMode('MANUAL', false);
  }

  // Advance from 143 -> 144
  const tick144 = engine.advanceOneMonth();
  assert(tick144.advanced && engine.getState().character.ageMonths === 144, 'Must reach month 144');

  // If ceremony choice event is open first, resolve it to transition directly into the Blessing Result Popup
  if (engine.getState().pendingEvent) {
    resolveCurrentChoiceAndOutcome(engine);
  }
}

export function runHotfix1131MilestonePauseTestSuite(): void {
  console.log('======================================================================');
  console.log('HOTFIX 11.3.1 — MILESTONE POPUP & TIME PAUSE REGRESSION SUITE (24 TESTS)');
  console.log('======================================================================');

  // TEST 01 — Age 12 Blessing Popup stops Auto Play immediately
  runTest('TEST 01', 'Age 12 Blessing Popup stops Auto Play immediately', () => {
    const engine = createReadyEngine('isekai', 113101);
    advanceToAge12BlessingResultPopup(engine, 'RUNNING', 4);
    const st = engine.getState();
    const activeMs = st.phase104?.activeMilestonePresentation;
    const lock = st.phase104?.schedulerLockState;

    assert(Boolean(activeMs), 'Blessing Result Popup must be active at Age 12');
    assert(
      activeMs?.type === 'AGE_12_BLESSING_CEREMONY',
      `Expected AGE_12_BLESSING_CEREMONY, got ${activeMs?.type}`
    );
    assert(
      st.playbackMode === 'PAUSED_BY_MILESTONE',
      `Expected playbackMode === 'PAUSED_BY_MILESTONE', got ${st.playbackMode}`
    );
    assert(
      Boolean(lock?.activePauseReasons.includes('MILESTONE_ACKNOWLEDGEMENT')),
      'MILESTONE_ACKNOWLEDGEMENT must be present in activePauseReasons'
    );
    return `playbackMode=${st.playbackMode}, activeMilestone=${activeMs!.milestoneId}, pauseReasons=[${lock!.activePauseReasons.join(',')}]`;
  });

  // TEST 02 — World Month does not advance while Blessing Popup is open
  runTest('TEST 02', 'World Month does not advance while Blessing Popup is open', () => {
    const engine = createReadyEngine('isekai', 113102);
    advanceToAge12BlessingResultPopup(engine, 'RUNNING', 6);
    const monthBefore = engine.getState().worldMonth ?? engine.getState().tick;
    const tickBefore = engine.getState().tick;

    // Simulate 20 timer/advance attempts while reading the popup
    for (let i = 0; i < 20; i++) {
      const canAdv = TimeEngine.canAdvanceMonth(engine.getState());
      assert(!canAdv.allowed, 'TimeEngine.canAdvanceMonth must return allowed=false while Blessing Popup is open');
      const res = engine.advanceOneMonth();
      assert(!res.advanced, 'advanceOneMonth() must NOT advance while Blessing Popup is open');
    }

    const monthAfter = engine.getState().worldMonth ?? engine.getState().tick;
    assert(
      monthAfter === monthBefore && engine.getState().tick === tickBefore,
      `World month changed from ${monthBefore} to ${monthAfter} while Blessing Popup was open!`
    );
    return `World month remained frozen at ${monthAfter} across 20 advance attempts`;
  });

  // TEST 03 — Character Age does not advance while Blessing Popup is open
  runTest('TEST 03', 'Character Age does not advance while Blessing Popup is open', () => {
    const engine = createReadyEngine('isekai', 113103);
    advanceToAge12BlessingResultPopup(engine, 'RUNNING', 8);
    const ageBefore = engine.getState().character.ageMonths;
    const npcAgesBefore = engine.getState().npcs.map((n) => n.ageMonths);

    for (let i = 0; i < 15; i++) {
      engine.advanceOneMonth();
    }

    const ageAfter = engine.getState().character.ageMonths;
    const npcAgesAfter = engine.getState().npcs.map((n) => n.ageMonths);
    assert(ageAfter === 144 && ageAfter === ageBefore, `Character ageMonths changed from ${ageBefore} to ${ageAfter}`);
    assert(
      JSON.stringify(npcAgesBefore) === JSON.stringify(npcAgesAfter),
      'NPC ages must also remain frozen while Blessing Popup is open'
    );
    return `Character age frozen at ${ageAfter} months (12y 0m) and ${npcAgesAfter.length} NPCs frozen`;
  });

  // TEST 04 — No new Event triggers while Blessing Popup is open
  runTest('TEST 04', 'No new Event triggers while Blessing Popup is open', () => {
    const engine = createReadyEngine('isekai', 113104);
    advanceToAge12BlessingResultPopup(engine, 'RUNNING', 10);
    const activeMsId = engine.getState().phase104?.activeMilestonePresentation?.milestoneId;
    const logLenBefore = engine.getState().lifeLog.length;

    for (let i = 0; i < 12; i++) {
      const r = engine.advanceOneMonth();
      assert(!r.hasNewPendingEvent && engine.getState().pendingEvent === null, 'Zero new pendingEvent allowed while Blessing Popup is open');
    }

    assert(
      engine.getState().phase104?.activeMilestonePresentation?.milestoneId === activeMsId,
      'Blessing Popup must not be overwritten by any new event'
    );
    assert(
      engine.getState().lifeLog.length === logLenBefore,
      'Zero background lifeLog mutations allowed while Blessing Popup is open'
    );
    return `Zero interrupting events across 12 tick attempts; activeMilestone=${activeMsId}`;
  });

  // TEST 05 — Blessing without Divine Blessing still pauses and displays Talent Discovery Result
  runTest('TEST 05', 'Blessing without Divine Blessing still pauses and displays Talent Discovery Result', () => {
    const engine = createReadyEngine('isekai', 113105);
    const st = engine.getState();
    st.character.ageMonths = 144;
    st.tick = 144;
    st.worldMonth = 144;
    const disc = CharacterEngine.resolveAge12TalentDiscovery(st.character, st.seed);
    st.character.age12MilestoneEvaluated = true;
    st.character.blessingEvaluated = true;
    st.character.awakened = false;
    st.character.blessingId = undefined;
    st.character.talentDomain = disc.talentDomain;
    st.character.talentGrade = disc.talentGrade;
    st.character.blessingMilestoneState = {
      blessingMilestoneId: 'age12_ceremony_unblessed_test05',
      characterId: st.character.characterId || 'char_test05',
      worldType: 'isekai',
      status: 'RESOLVED',
      ceremonyWorldMonth: 144,
      resolvedAtMonth: 144,
      resolvedAtWorldMonth: 144,
      isekaiOutcome: 'NO_BLESSING',
      talentDomain: disc.talentDomain,
      talentGrade: disc.talentGrade,
    };
    engine.setPlaybackMode('RUNNING', true);

    const pres = Phase104ReleaseCandidateEngine.syncMilestonePresentations(st);
    assert(pres !== null, 'Unblessed Age 12 presentation must be created');
    assert(
      pres!.subtitleThai.includes('ไร้พรศักดิ์สิทธิ์'),
      'Unblessed presentation must clearly indicate No Divine Blessing'
    );
    assert(
      st.playbackMode === 'PAUSED_BY_MILESTONE',
      `Unblessed Age 12 presentation must pause with PAUSED_BY_MILESTONE, got ${st.playbackMode}`
    );
    const advRes = engine.advanceOneMonth();
    assert(!advRes.advanced, 'Simulation must stay paused while unblessed Talent Discovery popup is open');
    return `Unblessed Talent Discovery (${st.character.talentDomain}) paused simulation with PAUSED_BY_MILESTONE`;
  });

  // TEST 06 — First Gate Milestone pauses simulation until acknowledged
  runTest('TEST 06', 'First Gate Milestone pauses simulation until acknowledged', () => {
    const engine = createReadyEngine('hunter', 113106);
    engine.setPlaybackMode('RUNNING', true);
    const st = engine.getState();
    st.world.firstGateOpened = true;
    st.world.firstGateWorldMonth = st.tick;

    const fg = Phase104ReleaseCandidateEngine.syncMilestonePresentations(st);
    assert(fg !== null && fg.type === 'FIRST_GATE', 'First Gate milestone presentation must trigger');
    assert(st.playbackMode === 'PAUSED_BY_MILESTONE', `Expected PAUSED_BY_MILESTONE, got ${st.playbackMode}`);

    const blocked = engine.advanceOneMonth();
    assert(!blocked.advanced, 'Cannot advance month while First Gate milestone popup is open');

    const ack = engine.acknowledgeMilestonePresentation();
    assert(ack.acknowledged && st.playbackMode === 'RUNNING', 'Must resume RUNNING after acknowledging First Gate');
    return `First Gate milestone (${fg!.milestoneId}) paused simulation and resumed cleanly on acknowledgement`;
  });

  // TEST 07 — Awakening Result Popup pauses simulation until acknowledged
  runTest('TEST 07', 'Awakening Result Popup pauses simulation until acknowledged', () => {
    const engine = createReadyEngine('hunter', 113107);
    const st = engine.getState();
    // Acknowledge First Gate beforehand so we test Awakening at Age 12 directly
    st.world.firstGateOpened = true;
    st.world.firstGateWorldMonth = 36;
    const fg = Phase104ReleaseCandidateEngine.syncMilestonePresentations(st);
    if (fg) engine.acknowledgeMilestonePresentation();

    advanceToAge12BlessingResultPopup(engine, 'RUNNING', 6);
    const st12 = engine.getState();
    const activeMs = st12.phase104?.activeMilestonePresentation;
    assert(Boolean(activeMs), 'Hunter Age 12 Awakening/Talent popup must be active');
    assert(st12.playbackMode === 'PAUSED_BY_MILESTONE', `Expected PAUSED_BY_MILESTONE, got ${st12.playbackMode}`);
    assert(!engine.advanceOneMonth().advanced, 'Cannot advance while Hunter Awakening Result Popup is open');

    engine.acknowledgeMilestonePresentation();
    assert(engine.getState().playbackMode === 'RUNNING', 'Must resume RUNNING after acknowledging Hunter Awakening popup');
    return `Hunter Age 12 popup (${activeMs!.subtitleThai}) paused and resumed cleanly`;
  });

  // TEST 08 — Non-Awakened Age 12 Hunter outcome pauses and displays result cleanly
  runTest('TEST 08', 'Non-Awakened Age 12 Hunter outcome pauses and displays result cleanly', () => {
    const engine = createReadyEngine('hunter', 113108);
    const st = engine.getState();
    st.character.ageMonths = 144;
    st.tick = 144;
    st.worldMonth = 144;
    const disc = CharacterEngine.resolveAge12TalentDiscovery(st.character, st.seed);
    st.character.age12MilestoneEvaluated = true;
    st.character.awakeningEvaluated = true;
    st.character.awakened = false;
    st.character.awakeningAbilityId = undefined;
    st.character.talentDomain = disc.talentDomain;
    st.character.talentGrade = disc.talentGrade;
    st.character.blessingMilestoneState = {
      blessingMilestoneId: 'hunter_age12_unawakened_test08',
      characterId: st.character.characterId || 'char_test08',
      worldType: 'hunter',
      status: 'RESOLVED',
      ceremonyWorldMonth: 144,
      resolvedAtMonth: 144,
      resolvedAtWorldMonth: 144,
      hunterOutcome: 'UNAWAKENED',
      talentDomain: disc.talentDomain,
      talentGrade: disc.talentGrade,
    };
    engine.setPlaybackMode('RUNNING', true);

    const pres = Phase104ReleaseCandidateEngine.syncMilestonePresentations(st);
    assert(pres !== null, 'Non-Awakened Hunter Age 12 presentation must be created');
    assert(
      pres!.highlights.some((h) => h.valueThai.includes('ยังไม่ตื่นพลัง')),
      'Non-Awakened Hunter presentation must clearly show civilian unawakened status'
    );
    assert(st.playbackMode === 'PAUSED_BY_MILESTONE', 'Must pause with PAUSED_BY_MILESTONE');
    assert(!engine.advanceOneMonth().advanced, 'Cannot advance while non-awakened popup is open');
    return `Non-Awakened Hunter Age 12 popup paused cleanly (${pres!.powerOrBlessingNameThai})`;
  });

  // TEST 09 — Auto Play x10 stops immediately on Blessing Popup with zero extra ticks
  runTest('TEST 09', 'Auto Play x10 stops immediately on Blessing Popup with zero extra ticks', () => {
    const engine = createReadyEngine('isekai', 113109);
    advanceToAge12BlessingResultPopup(engine, 'RUNNING', 10);
    const st = engine.getState();

    // Simulate 30 rapid x10 interval firings using guarded timer tokens
    const token = engine.getSchedulerTimerToken();
    for (let i = 0; i < 30; i++) {
      const r = engine.executeGuardedTimerTick(token);
      assert(!r.advanced && r.staleRejected, 'Auto Play x10 timer tick must be rejected while Blessing Popup is open');
    }

    assert(st.tick === 144 && st.character.ageMonths === 144, `Tick must stay at 144 under Auto x10, got ${st.tick}`);
    assert(
      st.phase104?.schedulerLockState?.previousAutoSpeed === 10,
      'previousAutoSpeed=10 must be preserved in schedulerLockState'
    );
    return `Auto Play x10 stopped at exact tick=144 with 0 extra ticks across 30 rapid interval callbacks`;
  });

  // TEST 10 — Pressing "รับทราบและดำเนินชีวิตต่อ" resumes Auto Play cleanly
  runTest('TEST 10', 'Pressing "รับทราบและดำเนินชีวิตต่อ" resumes Auto Play cleanly', () => {
    const engine = createReadyEngine('isekai', 113110);
    advanceToAge12BlessingResultPopup(engine, 'RUNNING', 8);
    assert(engine.getState().playbackMode === 'PAUSED_BY_MILESTONE', 'Must be PAUSED_BY_MILESTONE while open');

    const ack = engine.acknowledgeMilestonePresentation();
    const st = engine.getState();
    assert(ack.acknowledged, 'Milestone must be acknowledged');
    assert(st.phase104?.activeMilestonePresentation === null, 'activeMilestonePresentation must become null');
    assert(st.playbackMode === 'RUNNING', `Expected RUNNING after acknowledgement, got ${st.playbackMode}`);
    assert(st.speedMultiplier === 8, `Expected previousAutoSpeed=8 restored, got ${st.speedMultiplier}`);
    assert(st.tick === 144, 'Acknowledging popup must NOT advance the month');

    // Now the next scheduled tick advances normally by exactly 1 month (144 -> 145), zero catch-up burst!
    const nextTick = engine.advanceOneMonth();
    assert(nextTick.advanced && engine.getState().tick === 145, 'Next tick after resume must advance cleanly to 145');
    return `Resumed RUNNING at speed x${st.speedMultiplier} and advanced cleanly 144 -> 145`;
  });

  // TEST 11 — If player was in Manual Mode before Blessing Popup, game returns to Manual Mode
  runTest('TEST 11', 'If player was in Manual Mode before Blessing Popup, game returns to Manual Mode', () => {
    const engine = createReadyEngine('isekai', 113111);
    advanceToAge12BlessingResultPopup(engine, 'MANUAL', 1);
    assert(engine.getState().playbackMode === 'PAUSED_BY_MILESTONE', 'Must pause with PAUSED_BY_MILESTONE');

    const ack = engine.acknowledgeMilestonePresentation();
    const st = engine.getState();
    assert(ack.acknowledged, 'Must acknowledge milestone');
    assert(
      st.playbackMode === 'MANUAL' && st.wasAutoRunning === false,
      `Expected MANUAL after acknowledgement, got ${st.playbackMode} (wasAutoRunning=${st.wasAutoRunning})`
    );
    return `Returned to MANUAL mode (wasAutoRunning=${st.wasAutoRunning}) after acknowledging Blessing Popup`;
  });

  // TEST 12 — If player had manually paused before Blessing Popup, game remains paused
  runTest('TEST 12', 'If player had manually paused before Blessing Popup, game remains paused', () => {
    const engine = createReadyEngine('isekai', 113112);
    advanceToAge12BlessingResultPopup(engine, 'PAUSED_BY_USER', 4);
    assert(engine.getState().playbackMode === 'PAUSED_BY_MILESTONE', 'Must transition to PAUSED_BY_MILESTONE while open');

    engine.acknowledgeMilestonePresentation();
    const st = engine.getState();
    assert(
      st.playbackMode === 'PAUSED_BY_USER' && st.wasAutoRunning === false,
      `Expected PAUSED_BY_USER after acknowledgement, got ${st.playbackMode}`
    );
    return `Remained in PAUSED_BY_USER after acknowledging Blessing Popup`;
  });

  // TEST 13 — Multiple pause reasons (MILESTONE + SETTINGS) do not clear prematurely
  runTest('TEST 13', 'Multiple pause reasons (MILESTONE + SETTINGS) do not clear prematurely', () => {
    const engine = createReadyEngine('isekai', 113113);
    advanceToAge12BlessingResultPopup(engine, 'RUNNING', 6);

    // Open Settings while Blessing Popup is open
    engine.pauseForNavigation('SETTINGS');
    const reasonsBoth = engine.getState().phase104?.schedulerLockState?.activePauseReasons || [];
    assert(
      reasonsBoth.includes('MILESTONE_ACKNOWLEDGEMENT') && reasonsBoth.includes('SETTINGS'),
      `Both MILESTONE_ACKNOWLEDGEMENT and SETTINGS must be active, got [${reasonsBoth.join(',')}]`
    );

    // Close Settings while Blessing Popup is STILL open -> MUST NOT resume RUNNING!
    engine.resumeFromNavigation('SETTINGS');
    const stAfterSettingsClose = engine.getState();
    assert(
      stAfterSettingsClose.playbackMode === 'PAUSED_BY_MILESTONE',
      `Closing Settings while Blessing Popup is open must keep PAUSED_BY_MILESTONE, got ${stAfterSettingsClose.playbackMode}`
    );
    assert(!engine.advanceOneMonth().advanced, 'Simulation must remain blocked after closing Settings');

    // Now acknowledge Blessing Popup -> resumes RUNNING!
    engine.acknowledgeMilestonePresentation();
    assert(
      engine.getState().playbackMode === 'RUNNING',
      'Must resume RUNNING only after both Settings and Blessing Popup are closed'
    );
    return `Settings closed while Milestone open kept PAUSED_BY_MILESTONE; resumed RUNNING only after both cleared`;
  });

  // TEST 14 — Closing one popup does not resume simulation if another blocking reason remains
  runTest('TEST 14', 'Closing one popup does not resume simulation if another blocking reason remains', () => {
    const engine = createReadyEngine('isekai', 113114);
    advanceToAge12BlessingResultPopup(engine, 'RUNNING', 4);

    // Open Save Management overlay while Blessing Popup is open
    engine.pauseForNavigation('SAVE_MANAGEMENT');
    // Acknowledge Blessing Popup while Save Management is STILL open
    engine.acknowledgeMilestonePresentation();

    const stWhileSaveOpen = engine.getState();
    assert(
      stWhileSaveOpen.playbackMode === 'PAUSED_BY_NAVIGATION',
      `Acknowledging Blessing Popup while Save Management is open must stay PAUSED_BY_NAVIGATION, got ${stWhileSaveOpen.playbackMode}`
    );

    // Close Save Management -> now zero blocking reasons remain -> resumes RUNNING!
    engine.resumeFromNavigation('SAVE_MANAGEMENT');
    assert(
      engine.getState().playbackMode === 'RUNNING',
      `Expected RUNNING after closing Save Management, got ${engine.getState().playbackMode}`
    );
    return `Acknowledging milestone while SAVE_MANAGEMENT open kept PAUSED_BY_NAVIGATION until SAVE_MANAGEMENT closed`;
  });

  // TEST 15 — Rapid clicking "รับทราบและดำเนินชีวิตต่อ" is idempotent
  runTest('TEST 15', 'Rapid clicking "รับทราบและดำเนินชีวิตต่อ" is idempotent', () => {
    const engine = createReadyEngine('isekai', 113115);
    advanceToAge12BlessingResultPopup(engine, 'RUNNING', 4);
    const stBefore = engine.getState();
    const blessingIdBefore = stBefore.character.blessingId;
    const blessingNameBefore = stBefore.character.blessingOrPowerName;
    const talentDomainBefore = stBefore.character.talentDomain;
    const talentGradeBefore = stBefore.character.talentGrade;
    const strBefore = stBefore.character.stats.str;
    const intBefore = stBefore.character.stats.int;
    const manaBefore = stBefore.character.stats.mana;
    const moneyBefore = stBefore.character.stats.money;
    const skillsCountBefore = stBefore.character.skills.length;
    const monthBefore = stBefore.tick;

    // 10 rapid clicks on "รับทราบและดำเนินชีวิตต่อ"
    const ackResults = [];
    for (let i = 0; i < 10; i++) {
      ackResults.push(engine.acknowledgeMilestonePresentation());
    }

    assert(ackResults[0].acknowledged === true && !ackResults[0].idempotentReplay, 'First click must acknowledge');
    for (let i = 1; i < 10; i++) {
      assert(
        ackResults[i].acknowledged === false && ackResults[i].idempotentReplay === true,
        `Click #${i + 1} must be idempotent no-op`
      );
    }

    const stAfter = engine.getState();
    assert(stAfter.character.blessingId === blessingIdBefore, 'Blessing ID must not reroll');
    assert(stAfter.character.blessingOrPowerName === blessingNameBefore, 'Blessing name must not change');
    assert(stAfter.character.talentDomain === talentDomainBefore, 'Talent domain must not reroll');
    assert(stAfter.character.talentGrade === talentGradeBefore, 'Talent grade must not reroll');
    assert(stAfter.character.stats.str === strBefore && stAfter.character.stats.int === intBefore && stAfter.character.stats.mana === manaBefore, 'Stats must not duplicate');
    assert(stAfter.character.stats.money === moneyBefore, 'Money must not duplicate');
    assert(stAfter.character.skills.length === skillsCountBefore, 'Skills must not duplicate');
    assert(stAfter.tick === monthBefore, 'Rapid acknowledgement clicks must not advance world month');
    return `10 rapid clicks: 1st committed, 9 idempotent replays, 0 duplicate stats/skills/months`;
  });

  // TEST 16 — Stale timer callback arriving after Milestone Pause is rejected
  runTest('TEST 16', 'Stale timer callback arriving after Milestone Pause is rejected', () => {
    const engine = createReadyEngine('isekai', 113116);
    advanceCleanlyToAgeMonths(engine, 143);
    resolveCurrentChoiceAndOutcome(engine);
    engine.setPlaybackMode('RUNNING', true);

    // Capture timer token at month 143 BEFORE month 144 milestone triggers
    const staleTokenFrom143 = engine.getSchedulerTimerToken();

    // Advance to month 144 and open Blessing Result Popup (increments schedulerGeneration)
    const tick144 = engine.advanceOneMonth();
    assert(tick144.advanced, 'Advanced to 144');
    if (engine.getState().pendingEvent) {
      resolveCurrentChoiceAndOutcome(engine);
    }

    const currentGen = engine.getState().phase104?.schedulerLockState?.schedulerGeneration;
    assert(
      typeof currentGen === 'number' && currentGen > staleTokenFrom143.schedulerGeneration,
      `schedulerGeneration must increment on milestone lock (${staleTokenFrom143.schedulerGeneration} -> ${currentGen})`
    );

    // Late timer callback from old interval arrives using staleTokenFrom143
    const staleRes = engine.executeGuardedTimerTick(staleTokenFrom143);
    assert(
      staleRes.advanced === false && staleRes.staleRejected === true && engine.getState().tick === 144,
      'Stale timer callback must be rejected with staleRejected=true'
    );
    return `Stale token (gen=${staleTokenFrom143.schedulerGeneration}) rejected at gen=${currentGen}`;
  });

  // TEST 17 — Pressing Next Month while Blessing Popup is open is rejected
  runTest('TEST 17', 'Pressing Next Month while Blessing Popup is open is rejected', () => {
    const engine = createReadyEngine('isekai', 113117);
    advanceToAge12BlessingResultPopup(engine, 'MANUAL', 1);

    const canAdv = TimeEngine.canAdvanceMonth(engine.getState());
    assert(!canAdv.allowed && Boolean(canAdv.reason), 'TimeEngine.canAdvanceMonth must disallow manual Next Month');

    const manualStepRes = engine.advanceOneMonth();
    assert(
      manualStepRes.advanced === false && engine.getState().tick === 144,
      'Manual Next Month must be rejected while Blessing Popup is open'
    );
    return `Manual Next Month rejected with reason: "${canAdv.reason}"`;
  });

  // TEST 18 — Save/Load while Blessing Popup is open restores popup and paused state
  runTest('TEST 18', 'Save/Load while Blessing Popup is open restores popup and paused state', () => {
    const engine = createReadyEngine('isekai', 113118);
    advanceToAge12BlessingResultPopup(engine, 'RUNNING', 6);
    const activeBefore = engine.getState().phase104?.activeMilestonePresentation;
    assert(Boolean(activeBefore), 'Blessing Popup must be open before save');

    const saveRes = Phase88SaveAndSettingsEngine.saveToSlotWithResult(1 as SaveSlotId, engine.getState(), {
      allowNewLifeCreation: true,
      forceNewGeneration: true,
    });
    assert(saveRes.success, `Save failed: ${saveRes.error}`);

    const loaded = Phase88SaveAndSettingsEngine.loadSlot(1 as SaveSlotId);
    assert(loaded.success && Boolean(loaded.record.gameState), 'Load slot 1 must succeed');

    const freshEngine = new GameEngine();
    freshEngine.loadState(loaded.record.gameState!);
    const stLoaded = freshEngine.getState();

    assert(
      stLoaded.phase104?.activeMilestonePresentation?.milestoneId === activeBefore!.milestoneId,
      'Loaded state must restore activeMilestonePresentation'
    );
    assert(
      stLoaded.playbackMode === 'PAUSED_BY_MILESTONE',
      `Loaded state must remain PAUSED_BY_MILESTONE, got ${stLoaded.playbackMode}`
    );
    assert(!freshEngine.advanceOneMonth().advanced, 'Loaded engine must stay paused until milestone is acknowledged');
    return `Save/Load restored activeMilestone=${activeBefore!.milestoneId} in PAUSED_BY_MILESTONE state`;
  });

  // TEST 19 — Refresh while Blessing Popup is open preserves exact Blessing result without rerolling
  runTest('TEST 19', 'Refresh while Blessing Popup is open preserves exact Blessing result without rerolling', () => {
    const engine = createReadyEngine('isekai', 113119);
    advanceToAge12BlessingResultPopup(engine, 'RUNNING', 4);
    const stBefore = engine.getState();
    const blessingIdBefore = stBefore.character.blessingId;
    const blessingNameBefore = stBefore.character.blessingOrPowerName;
    const talentDomainBefore = stBefore.character.talentDomain;
    const talentGradeBefore = stBefore.character.talentGrade;
    const rarityBefore = stBefore.phase104?.activeMilestonePresentation?.rarity;

    // Simulate browser refresh by serializing to JSON and rehydrating a fresh GameEngine instance
    const serialized = JSON.stringify(stBefore);
    const rehydratedEngine = new GameEngine(JSON.parse(serialized) as GameState);
    Phase104ReleaseCandidateEngine.syncMilestonePresentations(rehydratedEngine.getState());
    const stAfter = rehydratedEngine.getState();

    assert(stAfter.character.blessingId === blessingIdBefore, 'Blessing ID must be identical after refresh');
    assert(stAfter.character.blessingOrPowerName === blessingNameBefore, 'Blessing name must be identical after refresh');
    assert(stAfter.character.talentDomain === talentDomainBefore, 'Talent domain must be identical after refresh');
    assert(stAfter.character.talentGrade === talentGradeBefore, 'Talent grade must be identical after refresh');
    assert(
      stAfter.phase104?.activeMilestonePresentation?.rarity === rarityBefore,
      'Presentation rarity must be identical after refresh'
    );
    return `Preserved exact blessing (${blessingNameBefore}) & talent (${talentDomainBefore}/${talentGradeBefore}) across refresh`;
  });

  // TEST 20 — Same-month First Gate + Awakening presents sequentially without overlap
  runTest('TEST 20', 'Same-month First Gate + Awakening presents sequentially without overlap', () => {
    const engine = createReadyEngine('hunter', 113120);
    const st = engine.getState();
    st.character.ageMonths = 144;
    st.tick = 144;
    st.worldMonth = 144;
    st.world.firstGateOpened = true;
    st.world.firstGateWorldMonth = 144;
    const disc = CharacterEngine.resolveAge12TalentDiscovery(st.character, st.seed);
    st.character.age12MilestoneEvaluated = true;
    st.character.awakeningEvaluated = true;
    st.character.awakened = true;
    st.character.awakeningAbilityId = st.character.latentAwakeningAbilityId || 'awk_azure_plasma';
    st.character.talentDomain = disc.talentDomain;
    st.character.talentGrade = disc.talentGrade;
    engine.setPlaybackMode('RUNNING', true);

    // Sync milestones when BOTH First Gate and Age 12 Awakening occur at month 144
    const firstPopup = Phase104ReleaseCandidateEngine.syncMilestonePresentations(st);
    assert(
      firstPopup !== null && firstPopup.type === 'FIRST_GATE',
      `First popup must be FIRST_GATE (causal dependency order), got ${firstPopup?.type}`
    );
    assert(
      (st.phase104?.pendingMilestoneQueue?.length || 0) === 1 &&
        st.phase104?.pendingMilestoneQueue?.[0]?.type === 'TALENT_DISCOVERY',
      'Second milestone (Age 12 Awakening/Talent Discovery) must be queued in pendingMilestoneQueue'
    );
    assert(st.playbackMode === 'PAUSED_BY_MILESTONE', 'Must be PAUSED_BY_MILESTONE during Popup 1');

    // Acknowledge Popup 1 (FIRST_GATE) -> MUST immediately promote Popup 2 with zero month advance!
    const ack1 = engine.acknowledgeMilestonePresentation();
    assert(ack1.acknowledged && ack1.promotedNextMilestone?.type === 'TALENT_DISCOVERY', 'Acknowledging First Gate must promote Age 12 popup immediately');
    assert(
      st.phase104?.activeMilestonePresentation?.type === 'TALENT_DISCOVERY' &&
        st.playbackMode === 'PAUSED_BY_MILESTONE' &&
        st.tick === 144,
      'Must remain PAUSED_BY_MILESTONE at tick 144 for Popup 2'
    );

    // Acknowledge Popup 2 -> now queue is empty -> resumes RUNNING!
    const ack2 = engine.acknowledgeMilestonePresentation();
    assert(
      ack2.acknowledged &&
        st.phase104?.activeMilestonePresentation === null &&
        st.playbackMode === 'RUNNING' &&
        st.tick === 144,
      'Must resume RUNNING only after both sequential milestones are acknowledged'
    );
    return `Presented FIRST_GATE -> TALENT_DISCOVERY sequentially at tick=144 with 0 overlap and 0 month slip`;
  });

  // TEST 21 — Character Stats Popup cannot overwrite Blocking Blessing Popup
  runTest('TEST 21', 'Character Stats Popup cannot overwrite Blocking Blessing Popup', () => {
    const engine = createReadyEngine('isekai', 113121);
    advanceToAge12BlessingResultPopup(engine, 'RUNNING', 4);
    const st = engine.getState();

    const statsPolicy = Phase104ReleaseCandidateEngine.getModalPresentationPolicy('CHARACTER_STATS');
    const milestonePolicy = Phase104ReleaseCandidateEngine.getModalPresentationPolicy('MILESTONE_PRESENTATION');
    assert(statsPolicy === 'NON_BLOCKING_INFORMATION', 'CHARACTER_STATS must be classified as NON_BLOCKING_INFORMATION');
    assert(milestonePolicy === 'BLOCKING_ACKNOWLEDGEMENT', 'MILESTONE_PRESENTATION must be classified as BLOCKING_ACKNOWLEDGEMENT');

    // App.tsx condition for CharacterStatsModal.isOpen:
    const canStatsModalOpenOverMilestone =
      st.pendingEvent === null &&
      st.lastOutcomeBanner === null &&
      !st.phase104?.activeMilestonePresentation;
    assert(
      canStatsModalOpenOverMilestone === false,
      'CharacterStatsModal is strictly suppressed while activeMilestonePresentation is open'
    );
    return `CHARACTER_STATS (${statsPolicy}) blocked from overlapping MILESTONE_PRESENTATION (${milestonePolicy})`;
  });

  // TEST 22 — Achievement Toast waits until Blessing Popup closes
  runTest('TEST 22', 'Achievement Toast waits until Blessing Popup closes', () => {
    const engine = createReadyEngine('isekai', 113122);
    advanceToAge12BlessingResultPopup(engine, 'RUNNING', 4);
    const st = engine.getState();

    // Evaluate achievements at month 144 (unlocks COMMON_02 Age 12 milestone achievement!)
    Phase104ReleaseCandidateEngine.evaluateAchievements(st, true);
    const pendingToastsWhileMilestoneOpen = st.phase104?.pendingAchievementToasts?.length || 0;
    assert(
      pendingToastsWhileMilestoneOpen > 0,
      'Achievement toast (COMMON_02) must be queued in pendingAchievementToasts at Age 12'
    );

    const toastPolicy = Phase104ReleaseCandidateEngine.getModalPresentationPolicy('ACHIEVEMENT_TOAST');
    assert(toastPolicy === 'PASSIVE_NOTIFICATION', 'ACHIEVEMENT_TOAST must be classified as PASSIVE_NOTIFICATION');

    // While activeMilestonePresentation is open, toast banner is suppressed and stays in queue
    const isToastVisibleWhileMilestoneOpen =
      st.pendingEvent === null &&
      st.lastOutcomeBanner === null &&
      !st.phase104?.activeMilestonePresentation &&
      (st.phase104?.pendingAchievementToasts?.length || 0) > 0;
    assert(!isToastVisibleWhileMilestoneOpen, 'Achievement toast must NOT render while Blessing Popup is open');

    // Acknowledge Blessing Popup -> now toast becomes visible!
    engine.acknowledgeMilestonePresentation();
    const isToastVisibleAfterAck =
      st.pendingEvent === null &&
      st.lastOutcomeBanner === null &&
      !st.phase104?.activeMilestonePresentation &&
      (st.phase104?.pendingAchievementToasts?.length || 0) > 0;
    assert(
      isToastVisibleAfterAck && (st.phase104?.pendingAchievementToasts?.length || 0) === pendingToastsWhileMilestoneOpen,
      'Queued achievement toast must become visible immediately after Blessing Popup is acknowledged'
    );
    return `${pendingToastsWhileMilestoneOpen} achievement toast(s) stayed queued during Blessing Popup and displayed after acknowledgement`;
  });

  // TEST 23 — Blessing details (Name, Type, Skills, Effects, Limitations) match actual Character state
  runTest('TEST 23', 'Blessing details (Name, Type, Skills, Effects, Limitations) match actual Character state', () => {
    const engine = createReadyEngine('isekai', 113123);
    advanceToAge12BlessingResultPopup(engine, 'RUNNING', 4);
    const st = engine.getState();
    const pres = st.phase104?.activeMilestonePresentation;
    assert(Boolean(pres), 'Active milestone presentation must exist');

    assert(Boolean(pres!.powerOrBlessingNameThai), 'powerOrBlessingNameThai must be populated');
    assert(Boolean(pres!.powerTypeThai), 'powerTypeThai must be populated');
    assert(Boolean(pres!.detailedDescriptionThai), 'detailedDescriptionThai must be populated');
    assert((pres!.unlockedAbilities?.length || 0) >= 1, 'unlockedAbilities (Tab 2) must have at least 1 entry');
    assert((pres!.gameplayEffects?.length || 0) >= 1, 'gameplayEffects (Tab 3) must have at least 1 entry');
    assert((pres!.limitations?.length || 0) >= 1, 'limitations (Tab 4) must have at least 1 entry');
    assert((pres!.usageConditions?.length || 0) >= 1, 'usageConditions (Tab 4) must have at least 1 entry');
    assert((pres!.knownDevelopmentPaths?.length || 0) >= 1, 'knownDevelopmentPaths (Tab 5) must have at least 1 entry');

    // Verify all 12 required blocking milestone types are registered in BLOCKING_MILESTONE_TYPES
    assert(BLOCKING_MILESTONE_TYPES.size >= 12, 'BLOCKING_MILESTONE_TYPES registry must cover all blocking milestone types');

    // Verify ordered diagnostic trace entries exist
    const traceSteps = (st.phase104?.schedulerLockState?.diagnosticTrace || []).map((t) => t.step);
    assert(
      traceSteps.includes('MILESTONE_TRIGGERED') &&
        traceSteps.includes('PAUSE_LOCK_ACQUIRED') &&
        traceSteps.includes('TIMER_INVALIDATED') &&
        traceSteps.includes('RESULT_COMMITTED') &&
        traceSteps.includes('POPUP_OPENED'),
      `Diagnostic trace must contain full lock sequence, got [${traceSteps.join(' -> ')}]`
    );
    return `Verified 5 tabs: name="${pres!.powerOrBlessingNameThai}", abilities=${pres!.unlockedAbilities!.length}, effects=${pres!.gameplayEffects!.length}, limitations=${pres!.limitations!.length}, devPaths=${pres!.knownDevelopmentPaths!.length}`;
  });

  // TEST 24 — Generational play: Gen 2 and Gen 3 Age 12 Blessing Popup also pauses correctly
  runTest('TEST 24', 'Generational play: Gen 2 and Gen 3 Age 12 Blessing Popup also pauses correctly', () => {
    const engine = createReadyEngine('isekai', 113124);

    for (const genNum of [2, 3]) {
      const st = engine.getState();
      st.generationNumber = genNum;
      st.character.characterId = `char_gen${genNum}_test24`;
      st.activeCharacterId = st.character.characterId;
      st.character.name = `ทายาทรุ่นที่ ${genNum}`;
      st.character.displayName = st.character.name;
      st.character.birthWorldMonth = st.tick;
      st.character.ageMonths = 0;
      st.character.age12MilestoneEvaluated = false;
      st.character.blessingEvaluated = false;
      st.character.awakened = false;
      st.character.blessingId = undefined;
      st.character.blessingMilestoneState = undefined;
      st.completedUniqueEvents = st.completedUniqueEvents.filter((id) => id !== 'isekai_milestone_age12');

      // Advance child successor from 0 to 144 months (Age 12)
      while (st.character.ageMonths < 143) {
        st.character.stats.hp = 100;
        st.character.stats.stress = 10;
        if (st.pendingEvent) resolveCurrentChoiceAndOutcome(engine);
        while (st.phase104?.activeMilestonePresentation) engine.acknowledgeMilestonePresentation();
        if (st.pendingEvent) resolveCurrentChoiceAndOutcome(engine);
        const r = engine.advanceOneMonth();
        assert(r.advanced, `Gen ${genNum} failed to advance at ageMonths=${st.character.ageMonths}: ${r.reason}`);
      }

      if (st.pendingEvent) resolveCurrentChoiceAndOutcome(engine);
      while (st.phase104?.activeMilestonePresentation) engine.acknowledgeMilestonePresentation();
      engine.setPlaybackMode('RUNNING', true);

      // Step from 143 -> 144 in Generation 2 / 3
      const r144 = engine.advanceOneMonth();
      assert(r144.advanced && st.character.ageMonths === 144, `Gen ${genNum} must reach 144 months`);
      if (st.pendingEvent) {
        resolveCurrentChoiceAndOutcome(engine);
      }

      const genPres = st.phase104?.activeMilestonePresentation;
      assert(
        Boolean(genPres) && genPres?.characterId === `char_gen${genNum}_test24`,
        `Gen ${genNum} Age 12 Blessing Popup must open for ${st.character.characterId}`
      );
      assert(
        st.playbackMode === 'PAUSED_BY_MILESTONE',
        `Gen ${genNum} must pause with PAUSED_BY_MILESTONE, got ${st.playbackMode}`
      );
      assert(!engine.advanceOneMonth().advanced, `Gen ${genNum} must block month advance while Blessing Popup is open`);

      const ackGen = engine.acknowledgeMilestonePresentation();
      assert(
        ackGen.acknowledged && st.playbackMode === 'RUNNING',
        `Gen ${genNum} must resume RUNNING after acknowledging Age 12 Blessing Popup`
      );
    }

    return `Generation 2 and Generation 3 child successors triggered Age 12 Blessing Popup, paused with PAUSED_BY_MILESTONE, and resumed cleanly`;
  });

  const passedCount = results.filter((r) => r.passed).length;
  console.log('----------------------------------------------------------------------');
  console.log(`HOTFIX 11.3.1 SUMMARY: ${passedCount}/${results.length} TESTS PASSED`);
  console.log('----------------------------------------------------------------------');
  if (passedCount !== results.length) {
    process.exit(1);
  }
}

runHotfix1131MilestonePauseTestSuite();
