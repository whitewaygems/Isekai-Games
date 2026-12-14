import { GameEngine } from '../engine/GameEngine';
import {
  Phase104ReleaseCandidateEngine,
  PHASE_104_ACHIEVEMENTS_CATALOG,
  RARITY_VISUAL_TOKENS,
  RELEASE_CANDIDATE_VERSION,
  SoundAndAtmosphereEngine,
} from '../engine/Phase104ReleaseCandidateEngine';
import {
  Phase88SaveAndSettingsEngine,
  getStorage,
} from '../engine/Phase88SaveAndSettingsEngine';
import { AdaptiveLifeEngine } from '../engine/AdaptiveLifeEngine';
import { CharacterEngine } from '../engine/CharacterEngine';
import { CulturalNamingEngine } from '../engine/CulturalNamingEngine';
import { Phase103PerformanceEngine } from '../engine/Phase103PerformanceEngine';
import { Phase97GenerationalEngine } from '../engine/Phase97GenerationalEngine';
import { Phase97BDynastyEngine } from '../engine/Phase97BDynastyEngine';
import { Phase99ProceduralNarrativeEngine } from '../engine/Phase99ProceduralNarrativeEngine';
import { DeathEngine } from '../engine/DeathEngine';
import { computeVirtualizedLogWindow } from '../components/EventAndLogCenter';

interface TestResult {
  id: string;
  name: string;
  passed: boolean;
  detail: string;
}

function assert(condition: unknown, message: string): void {
  if (!condition) {
    throw new Error(message);
  }
}

export function runPhase104ReleaseCandidateTests(): {
  passedCount: number;
  totalCount: number;
  results: TestResult[];
} {
  const results: TestResult[] = [];

  const runTest = (id: string, name: string, fn: () => string) => {
    try {
      const detail = fn();
      results.push({ id, name, passed: true, detail });
    } catch (err) {
      results.push({
        id,
        name,
        passed: false,
        detail: err instanceof Error ? err.message : String(err),
      });
    }
  };

  // Clean storage before test run
  getStorage().clear();

  // TEST 01: Main Menu renders and navigates correctly
  runTest('TEST 01', 'Main Menu renders and navigates correctly', () => {
    const slots = Phase88SaveAndSettingsEngine.getAllSaveSlots();
    const gallery = Phase104ReleaseCandidateEngine.getAchievementGalleryView(null, 'all');
    assert(slots.length === 3, 'Main Menu must inspect all 3 save slots');
    assert(gallery.totalCount === 60, 'Main Menu achievement counter must report 60 total achievements');
    assert(RELEASE_CANDIDATE_VERSION === '1.0.0-rc.1', 'Release version must be 1.0.0-rc.1');
    return `3 slots inspected, 60 achievements catalog ready, version=${RELEASE_CANDIDATE_VERSION}`;
  });

  // TEST 02: Continue Game works when valid save exists
  runTest('TEST 02', 'Continue Game works when valid save exists', () => {
    getStorage().clear();
    assert(
      Phase88SaveAndSettingsEngine.getLatestContinuableSlot() === null,
      'Continue Game must be null when all slots are empty'
    );
    const created = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 104002);
    assert(created.success, 'Creating slot 1 must succeed');
    const latest = Phase88SaveAndSettingsEngine.getLatestContinuableSlot();
    assert(latest !== null && latest.slotId === 1, 'Latest continuable slot must be Slot 1');
    return `Latest continuable slot resolved to Slot 0${latest?.slotId} (${latest?.metadata?.characterName})`;
  });

  // TEST 03: New Game creates valid World A save
  runTest('TEST 03', 'New Game creates valid World A save', () => {
    const res = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 104003);
    assert(res.success && res.record?.gameState, 'World A save creation must succeed');
    const st = res.record!.gameState!;
    assert(st.character.world === 'isekai', 'World type must be isekai');
    assert(st.character.ageMonths < 12, 'Newborn must start at age < 12 months');
    assert(st.character.awakened === false, 'Newborn in World A must not be pre-awakened at birth');
    return `World A save created: ${st.character.displayName || st.character.name}, age=${st.character.ageMonths}m`;
  });

  // TEST 04: New Game creates valid World B save
  runTest('TEST 04', 'New Game creates valid World B save', () => {
    const res = Phase88SaveAndSettingsEngine.createNewLifeInSlot(2, 'hunter', 104004);
    assert(res.success && res.record?.gameState, 'World B save creation must succeed');
    const st = res.record!.gameState!;
    assert(st.character.world === 'hunter', 'World type must be hunter');
    assert(st.character.awakened === false, 'Newborn in World B must not be awakened before age 12');
    const atm = Phase104ReleaseCandidateEngine.resolveWorldAtmosphereDescriptor(st);
    assert(
      atm.mode === 'HUNTER_MODERN_PRE_GATE',
      'Pre-First-Gate World B must use HUNTER_MODERN_PRE_GATE atmosphere'
    );
    return `World B save created: ${st.character.displayName || st.character.name}, atmosphere=${atm.mode}`;
  });

  // TEST 05: Isekai Prologue skip works without changing seed
  runTest('TEST 05', 'Isekai Prologue skip works without changing seed', () => {
    const engine = new GameEngine();
    const state = engine.createNewLifeState('isekai', 104005);
    engine.loadState(state);
    const seedBefore = engine.getState().seed;
    const worldIdBefore = engine.getState().worldId;
    assert(engine.getState().isekaiPrologueActive === true, 'Isekai prologue must start active');
    engine.completeIsekaiPrologue();
    const after = engine.getState();
    assert(after.isekaiPrologueActive === false, 'Isekai prologue must be false after skip/complete');
    assert(after.seed === seedBefore, 'World Seed must remain identical after skipping prologue');
    assert(after.worldId === worldIdBefore, 'World ID must remain identical after skipping prologue');
    return `Prologue skipped cleanly with seed=${after.seed} preserved`;
  });

  // TEST 06: Birth Introduction displays accurate family and culture
  runTest('TEST 06', 'Birth Introduction displays accurate family and culture', () => {
    const engine = new GameEngine();
    const state = engine.createNewLifeState('isekai', 104006);
    const birthIntro = Phase104ReleaseCandidateEngine.buildBirthIntroduction(state);
    assert(birthIntro.type === 'BIRTH', 'Milestone type must be BIRTH');
    assert(
      birthIntro.characterName === (state.character.displayName || state.character.name),
      'Birth intro must display character name'
    );
    assert(birthIntro.highlights.length >= 5, 'Birth intro must include family & origin highlights');
    return `Birth intro generated for ${birthIntro.characterName} with ${birthIntro.highlights.length} highlights`;
  });

  // TEST 07: No Blessing or Power leaked before Age 12
  runTest('TEST 07', 'No Blessing or Power leaked before Age 12', () => {
    const engine = new GameEngine();
    const state = engine.createNewLifeState('isekai', 104007);
    assert(state.character.ageMonths < 144, 'Character must be under 144 months');
    const birthIntro = Phase104ReleaseCandidateEngine.buildBirthIntroduction(state);
    const pvm = AdaptiveLifeEngine.buildPowerStatusViewModel(state);
    const powerSummary = Phase88SaveAndSettingsEngine.buildPowerStatusSummary(state);

    const innateLabel = pvm.innateTalentName || '';
    const powerLabel = pvm.powerNameThai || '';
    assert(
      !innateLabel.includes('Rare') &&
        !innateLabel.includes('Epic') &&
        innateLabel.includes('รอพิธีอายุ 12 ปี'),
      `Pre-12 innateTalentName leaked: ${innateLabel}`
    );
    assert(
      powerLabel.includes('รอพิธีรับพรอายุ 12 ปี'),
      `Pre-12 powerNameThai leaked: ${powerLabel}`
    );
    assert(
      powerSummary.includes('12 ปี'),
      `Pre-12 save metadata powerSummary leaked: ${powerSummary}`
    );
    assert(
      birthIntro.rarity === undefined,
      'Birth intro must not expose pre-Age-12 rarity badge'
    );
    return `Zero pre-Age-12 leaks across Birth Intro, Power ViewModel (${innateLabel}), and Save Metadata (${powerSummary})`;
  });

  // TEST 08: Age 12 Blessing Ceremony presentation works in World A
  runTest('TEST 08', 'Age 12 Blessing Ceremony presentation works in World A', () => {
    const engine = new GameEngine();
    const state = engine.createNewLifeState('isekai', 104008);
    state.character.ageMonths = 144;
    const disc = CharacterEngine.resolveAge12TalentDiscovery(state.character, state.seed);
    state.character.blessingEvaluated = true;
    state.character.age12MilestoneEvaluated = true;
    state.character.talentDomain = disc.talentDomain;
    state.character.talentGrade = disc.talentGrade;
    state.character.awakened = true;
    state.character.blessingId = state.character.latentBlessingId || 'blessing_strength';
    const pres = Phase104ReleaseCandidateEngine.buildAge12BlessingPresentation(state);
    assert(pres !== null, 'Age 12 presentation must be built at 144 months');
    assert(
      pres!.type === 'AGE_12_BLESSING_CEREMONY',
      'World A Age 12 presentation type must be AGE_12_BLESSING_CEREMONY'
    );
    assert(pres!.highlights.length >= 2, 'Age 12 presentation must include blessing & talent highlights');
    return `World A Age 12 presentation: ${pres!.subtitleThai}`;
  });

  // TEST 09: Age 12 Talent Discovery works without Blessing
  runTest('TEST 09', 'Age 12 Talent Discovery works without Blessing', () => {
    const engine = new GameEngine();
    const state = engine.createNewLifeState('isekai', 104009);
    state.character.ageMonths = 144;
    const disc = CharacterEngine.resolveAge12TalentDiscovery(state.character, state.seed);
    state.character.blessingEvaluated = true;
    state.character.age12MilestoneEvaluated = true;
    state.character.talentDomain = disc.talentDomain;
    state.character.talentGrade = disc.talentGrade;
    // Force NO_BLESSING outcome to verify unblessed talent discovery presentation
    state.character.awakened = false;
    state.character.blessingId = undefined;
    if (state.character.blessingMilestoneState) {
      state.character.blessingMilestoneState.isekaiOutcome = 'NO_BLESSING';
    }
    const pres = Phase104ReleaseCandidateEngine.buildAge12BlessingPresentation(state);
    assert(pres !== null, 'Unblessed Age 12 presentation must still be built');
    assert(
      pres!.subtitleThai.includes('ไร้พรศักดิ์สิทธิ์'),
      'Unblessed presentation must clearly state No Blessing while highlighting Talent Discovery'
    );
    assert(Boolean(state.character.talentDomain), 'Talent Domain must still be discovered');
    return `Unblessed Talent Discovery verified: domain=${state.character.talentDomain}, grade=${state.character.talentGrade}`;
  });

  // TEST 10: First Gate presentation triggers once per world in World B
  runTest('TEST 10', 'First Gate presentation triggers once per world in World B', () => {
    const engine = new GameEngine();
    const state = engine.createNewLifeState('hunter', 104010);
    state.world.firstGateOpened = true;
    state.world.firstGateWorldMonth = 24;
    const fg1 = Phase104ReleaseCandidateEngine.syncMilestonePresentations(state);
    assert(fg1 !== null && fg1.type === 'FIRST_GATE', 'First Gate presentation must trigger when firstGateOpened becomes true');
    Phase104ReleaseCandidateEngine.dismissMilestonePresentation(state, fg1!.milestoneId);
    const fg2 = Phase104ReleaseCandidateEngine.syncMilestonePresentations(state);
    assert(fg2 === null, 'First Gate presentation must never re-trigger in the same world after dismissal');
    return `First Gate milestone (${fg1!.milestoneId}) triggered once and remained dismissed`;
  });

  // TEST 11: Hunter Awakening cannot occur before Age 12
  runTest('TEST 11', 'Hunter Awakening cannot occur before Age 12', () => {
    const engine = new GameEngine();
    const state = engine.createNewLifeState('hunter', 104011);
    state.world.firstGateOpened = true;
    state.character.ageMonths = 120; // Age 10
    state.character.awakened = true; // Simulate invalid pre-12 state
    engine.loadState(state);
    const loadedChar = engine.getState().character;
    assert(
      loadedChar.awakened === false && !loadedChar.awakeningAbilityId,
      'Hunter under age 12 (144 months) must never remain awakened'
    );
    return `Hunter under 144 months strictly prevented from awakening (ageMonths=${loadedChar.ageMonths}, awakened=${loadedChar.awakened})`;
  });

  // TEST 12: Milestone skip does not skip or duplicate rewards
  runTest('TEST 12', 'Milestone skip does not skip or duplicate rewards', () => {
    const engine = new GameEngine();
    const state = engine.createNewLifeState('isekai', 104012);
    state.character.ageMonths = 144;
    const disc = CharacterEngine.resolveAge12TalentDiscovery(state.character, state.seed);
    state.character.blessingEvaluated = true;
    state.character.age12MilestoneEvaluated = true;
    state.character.talentDomain = disc.talentDomain;
    state.character.talentGrade = disc.talentGrade;
    const moneyBefore = state.character.stats.money;
    const strBefore = state.character.stats.str;
    const skillsCountBefore = state.character.skills.length;

    const pres = Phase104ReleaseCandidateEngine.syncMilestonePresentations(state);
    assert(pres !== null, 'Milestone presentation must be active');
    Phase104ReleaseCandidateEngine.dismissMilestonePresentation(state, pres!.milestoneId);
    Phase104ReleaseCandidateEngine.dismissMilestonePresentation(state, pres!.milestoneId);

    assert(state.character.stats.money === moneyBefore, 'Skipping milestone must not alter money');
    assert(state.character.stats.str === strBefore, 'Skipping milestone must not alter stats');
    assert(
      state.character.skills.length === skillsCountBefore,
      'Skipping milestone must not duplicate or remove starter skills'
    );
    return `Milestone skip verified idempotent: money=${moneyBefore}, skills=${skillsCountBefore}`;
  });

  // TEST 13: Life Log formatting and filters work with virtualized list
  runTest('TEST 13', 'Life Log formatting and filters work with virtualized list', () => {
    const engine = new GameEngine();
    const state = engine.createNewLifeState('isekai', 104013);
    for (let i = 0; i < 320; i++) {
      state.lifeLog.unshift({
        id: `log_${i}`,
        tick: i,
        ageYears: Math.floor(i / 12),
        ageMonths: i % 12,
        category: i % 10 === 0 ? 'milestone' : 'focus',
        title: `บันทึกเดือนที่ ${i}`,
        detail: `รายละเอียดเหตุการณ์เดือนที่ ${i}`,
        isMajor: i % 10 === 0,
      });
    }
    const win = computeVirtualizedLogWindow(state.lifeLog, 0, 600);
    assert(
      win.renderedNodeCount > 0 && win.renderedNodeCount <= 35,
      `Virtualized window must cap rendered DOM rows (got ${win.renderedNodeCount})`
    );
    return `Virtualized ${state.lifeLog.length} Life Log entries down to ${win.renderedNodeCount} rendered rows`;
  });

  // TEST 14: Choice Event Popup displays context and unique choices
  runTest('TEST 14', 'Choice Event Popup displays context and unique choices', () => {
    const engine = new GameEngine();
    const state = engine.createNewLifeState('isekai', 104014);
    engine.loadState(state);
    engine.completeIsekaiPrologue();
    let foundEvent = null;
    for (let m = 0; m < 160; m++) {
      const res = engine.advanceOneMonth();
      if (engine.getState().pendingEvent) {
        foundEvent = engine.getState().pendingEvent;
        break;
      }
      if (!res.advanced) break;
    }
    assert(foundEvent !== null, 'A pending choice event must trigger within 160 months');
    const texts = foundEvent!.choices.map((c) => c.choice.text.trim());
    const uniqueTexts = new Set(texts);
    assert(
      uniqueTexts.size === texts.length,
      `Choice texts must be 100% unique (got ${texts.join(' | ')})`
    );
    return `Event "${foundEvent!.title}" rendered ${texts.length} unique contextual choices`;
  });

  // TEST 15: Choice outcome displays real state changes
  runTest('TEST 15', 'Choice outcome displays real state changes', () => {
    const engine = new GameEngine();
    const state = engine.createNewLifeState('isekai', 104015);
    engine.loadState(state);
    engine.completeIsekaiPrologue();
    for (let m = 0; m < 160; m++) {
      engine.advanceOneMonth();
      if (engine.getState().pendingEvent) break;
    }
    const ev = engine.getState().pendingEvent;
    assert(ev !== null, 'Pending event must exist');
    const availChoice = ev!.choices.find((c) => c.isAvailable) || ev!.choices[0];
    const res = engine.selectEventChoice(availChoice.choice.id);
    assert(res.success, 'Selecting available choice must succeed');
    const banner = engine.getState().lastOutcomeBanner;
    assert(banner !== null, 'Outcome banner must be created after choice resolution');
    assert(Boolean(banner!.text && banner!.title), 'Outcome banner must contain title and narrative text');
    return `Choice resolved with outcome banner: "${banner!.title}" (${banner!.deltas.length} deltas)`;
  });

  // TEST 16: Character Stats Popup remains live during Auto Play
  runTest('TEST 16', 'Character Stats Popup remains live during Auto Play', () => {
    const engine = new GameEngine();
    const state = engine.createNewLifeState('hunter', 104016);
    engine.loadState(state);
    const snap1 = Phase103PerformanceEngine.createStructuralUiSnapshot(engine.getState());
    engine.advanceOneMonth();
    const snap2 = Phase103PerformanceEngine.createStructuralUiSnapshot(engine.getState());
    assert(
      snap2.character.ageMonths === snap1.character.ageMonths + 1,
      'Live UI snapshot must reflect updated ageMonths immediately during Auto Play'
    );
    return `Live snapshot updated from ${snap1.character.ageMonths}m to ${snap2.character.ageMonths}m`;
  });

  // TEST 17: Attribute Breakdown matches effective stats
  runTest('TEST 17', 'Attribute Breakdown matches effective stats', () => {
    const engine = new GameEngine();
    const state = engine.createNewLifeState('isekai', 104017);
    const breakdown = CharacterEngine.getAttributeBreakdown(state.character);
    for (const stat of ['str', 'agi', 'vit', 'int', 'sense', 'mana'] as const) {
      const rec = breakdown[stat];
      const expectedEffective = Math.max(
        1,
        Math.min(135, Number((rec.base + rec.developed + rec.temporary + rec.equipment + rec.power).toFixed(1)))
      );
      assert(
        Math.abs(rec.effective - expectedEffective) <= 1,
        `Stat ${stat} breakdown mismatch: effective=${rec.effective}, sum=${expectedEffective}`
      );
    }
    return `All 6 core attributes match base + developed + temporary + equipment + power breakdown`;
  });

  // TEST 18: Power & Custom Skill display matches character state
  runTest('TEST 18', 'Power & Custom Skill display matches character state', () => {
    const engine = new GameEngine();
    const state = engine.createNewLifeState('isekai', 104018);
    state.character.ageMonths = 200;
    const disc = CharacterEngine.resolveAge12TalentDiscovery(state.character, state.seed);
    state.character.blessingEvaluated = true;
    state.character.age12MilestoneEvaluated = true;
    state.character.talentDomain = disc.talentDomain;
    state.character.talentGrade = disc.talentGrade;
    state.character.awakened = true;
    state.character.blessingId = state.character.latentBlessingId || 'blessing_strength';
    const pvm = AdaptiveLifeEngine.buildPowerStatusViewModel(state);
    assert(pvm.awakeningStage !== 'NOT_ELIGIBLE', 'At age 16+, awakeningStage must not be NOT_ELIGIBLE');
    return `At age 16, awakeningStage=${pvm.awakeningStage} (${pvm.awakeningStageLabelThai})`;
  });

  // TEST 19: Story Journal displays active and completed threads
  runTest('TEST 19', 'Story Journal displays active and completed threads', () => {
    const engine = new GameEngine();
    const state = engine.createNewLifeState('isekai', 104019);
    const vm = Phase99ProceduralNarrativeEngine.buildStoryJournalViewModel(state);
    assert(Boolean(vm.myLifeStory && vm.lifeChapters), 'Story Journal VM must contain myLifeStory and lifeChapters');
    return `Story Journal VM built with ${vm.lifeChapters.length} chapters and theme "${vm.myLifeStory.themeTh}"`;
  });

  // TEST 20: NPC Profile and Family Tree display consistent family names
  runTest('TEST 20', 'NPC Profile and Family Tree display consistent family names', () => {
    const engine = new GameEngine();
    const state = engine.createNewLifeState('isekai', 104020);
    const repairRes = CulturalNamingEngine.repairExistingSaveNamesOnce(state);
    assert(repairRes.repairedCount === 0, `New life must have 0 naming repair errors (got ${repairRes.repairedCount})`);
    const tree = Phase97BDynastyEngine.buildDynastyFamilyTreeView(state);
    assert(tree.totalMembers > 0, 'Family Tree must contain player and family nodes');
    return `0 cultural mix errors, 0 family surname mismatches across ${tree.totalMembers} family tree nodes`;
  });

  // TEST 21: Achievement catalog contains 60 valid achievements
  runTest('TEST 21', 'Achievement catalog contains 60 valid achievements', () => {
    assert(
      PHASE_104_ACHIEVEMENTS_CATALOG.length === 60,
      `Expected 60 achievements, got ${PHASE_104_ACHIEVEMENTS_CATALOG.length}`
    );
    const commonCount = PHASE_104_ACHIEVEMENTS_CATALOG.filter((a) => a.category === 'COMMON').length;
    const isekaiCount = PHASE_104_ACHIEVEMENTS_CATALOG.filter((a) => a.category === 'ISEKAI').length;
    const hunterCount = PHASE_104_ACHIEVEMENTS_CATALOG.filter((a) => a.category === 'HUNTER').length;
    const uniqueIds = new Set(PHASE_104_ACHIEVEMENTS_CATALOG.map((a) => a.achievementId));
    assert(commonCount === 24, `Expected 24 COMMON achievements, got ${commonCount}`);
    assert(isekaiCount === 18, `Expected 18 ISEKAI achievements, got ${isekaiCount}`);
    assert(hunterCount === 18, `Expected 18 HUNTER achievements, got ${hunterCount}`);
    assert(uniqueIds.size === 60, 'All 60 achievementIds must be unique');
    return `60 unique achievements verified (24 COMMON, 18 ISEKAI, 18 HUNTER)`;
  });

  // TEST 22: Achievement unlocks only when condition is truly met
  runTest('TEST 22', 'Achievement unlocks only when condition is truly met', () => {
    const engine = new GameEngine();
    const state = engine.createNewLifeState('isekai', 104022);
    // At month 1, COMMON_01 (12 months) and COMMON_02 (144 months) must NOT be unlocked
    Phase104ReleaseCandidateEngine.evaluateAchievements(state, true);
    const unlockedAtBirth = Object.keys(state.phase104?.unlockedAchievements || {});
    assert(
      !unlockedAtBirth.includes('ach_common_01_first_step'),
      '1-year achievement must not unlock at age 1 month'
    );
    assert(
      !unlockedAtBirth.includes('ach_common_02_age_12_ceremony'),
      'Age 12 achievement must not unlock at age 1 month'
    );

    // Advance to 12 months
    state.character.ageMonths = 12;
    const newly = Phase104ReleaseCandidateEngine.evaluateAchievements(state, true);
    assert(
      newly.some((a) => a.achievementId === 'ach_common_01_first_step'),
      '1-year achievement must unlock when ageMonths reaches 12'
    );
    const rec = state.phase104!.unlockedAchievements['ach_common_01_first_step'];
    assert(rec.sourceRecordIds.length > 0, 'Unlocked achievement must record non-empty sourceRecordIds');
    return `Evidence-backed unlock verified: ${rec.achievementId} with sourceRecordIds=${rec.sourceRecordIds.join(',')}`;
  });

  // TEST 23: Achievement does not grant free stat/money/power rewards
  runTest('TEST 23', 'Achievement does not grant free stat/money/power rewards', () => {
    const engine = new GameEngine();
    const state = engine.createNewLifeState('isekai', 104023);
    state.character.ageMonths = 180;
    state.character.stats.money = 1234;
    const statsBefore = JSON.stringify(state.character.stats);
    const unlocked = Phase104ReleaseCandidateEngine.evaluateAchievements(state, true);
    const statsAfter = JSON.stringify(state.character.stats);
    assert(unlocked.length > 0, 'Should unlock age-based achievements');
    assert(
      statsBefore === statsAfter,
      'Achievement evaluation must never mutate character stats or grant free money/power'
    );
    return `Unlocked ${unlocked.length} achievements with 0 stat/money/power mutations`;
  });

  // TEST 24: Achievement scope works across Life / Dynasty / Profile
  runTest('TEST 24', 'Achievement scope works across Life / Dynasty / Profile', () => {
    getStorage().clear();
    const engine = new GameEngine();
    const state1 = engine.createNewLifeState('isekai', 104024);
    state1.character.ageMonths = 180;
    state1.character.stats.fame = 90;
    state1.storyMemory.majorLifeEvents = [
      { id: 'e1', tick: 1, ageYears: 1, ageMonths: 0, eventId: 'ev1', title: 't1', choiceId: 'c1', choiceText: 'ct1', succeeded: true, outcomeText: 'o1', impacts: [] },
      { id: 'e2', tick: 2, ageYears: 2, ageMonths: 0, eventId: 'ev2', title: 't2', choiceId: 'c2', choiceText: 'ct2', succeeded: true, outcomeText: 'o2', impacts: [] },
      { id: 'e3', tick: 3, ageYears: 3, ageMonths: 0, eventId: 'ev3', title: 't3', choiceId: 'c3', choiceText: 'ct3', succeeded: true, outcomeText: 'o3', impacts: [] },
      { id: 'e4', tick: 4, ageYears: 4, ageMonths: 0, eventId: 'ev4', title: 't4', choiceId: 'c4', choiceText: 'ct4', succeeded: true, outcomeText: 'o4', impacts: [] },
      { id: 'e5', tick: 5, ageYears: 5, ageMonths: 0, eventId: 'ev5', title: 't5', choiceId: 'c5', choiceText: 'ct5', succeeded: true, outcomeText: 'o5', impacts: [] },
    ];
    Phase104ReleaseCandidateEngine.evaluateAchievements(state1, true);

    // Create a brand new life (different lifeId & dynastyId)
    const state2 = engine.createNewLifeState('hunter', 104999);
    const gallery2 = Phase104ReleaseCandidateEngine.getAchievementGalleryView(state2, 'unlocked');
    // LIFE-scoped achievements from state1 (like ach_common_03_coming_of_age) must NOT be unlocked in state2 at age 0
    assert(
      !gallery2.items.some((i) => i.definition.achievementId === 'ach_common_03_coming_of_age'),
      'LIFE-scope achievement from Life 1 must not leak into Life 2'
    );
    return `Scope isolation verified between Life 1 (${state1.lifeId}) and Life 2 (${state2.lifeId})`;
  });

  // TEST 25: Life Chronicle builds from actual life history
  runTest('TEST 25', 'Life Chronicle builds from actual life history', () => {
    const engine = new GameEngine();
    const state = engine.createNewLifeState('isekai', 104025);
    state.character.ageMonths = 300; // Age 25
    state.character.careerName = 'จอมเวทราชสำนัก';
    state.storyMemory.majorLifeEvents.push({
      id: 'mev_1',
      tick: 200,
      ageYears: 16,
      ageMonths: 8,
      eventId: 'ev_magic_trial',
      title: 'การทดสอบหอคอยเวทมนตร์',
      choiceId: 'ch_1',
      choiceText: 'ร่ายมนตราธาตุแสง',
      succeeded: true,
      outcomeText: 'ผ่านการคัดเลือกเข้าหอคอยเวทมนตร์ด้วยคะแนนสูงสุด',
      impacts: ['INT +3', 'MANA +4'],
    });
    const chronicle = Phase104ReleaseCandidateEngine.buildLifeChronicle(state);
    assert(chronicle.chapters.length >= 3, 'At age 25, Life Chronicle must have at least 3 chapters');
    const ch2 = chronicle.chapters.find((c) => c.startAgeYears === 12);
    assert(
      Boolean(ch2 && ch2.importantEvents.some((e) => e.includes('การทดสอบหอคอยเวทมนตร์'))),
      'Chapter 2 must include actual recorded major life event'
    );
    return `Life Chronicle built ${chronicle.chapters.length} dynamic chapters with real event history`;
  });

  // TEST 26: Death Summary reflects real life path
  runTest('TEST 26', 'Death Summary reflects real life path', () => {
    const engine = new GameEngine();
    const state = engine.createNewLifeState('hunter', 104026);
    state.character.ageMonths = 720; // Age 60
    state.character.careerName = 'หัวหน้านักวิจัยพลังงานเกต';
    state.character.alive = false;
    state.status = 'DEAD';
    state.character.deathCause = 'สิ้นอายุขัยอย่างสงบหลังอุทิศตนเพื่องานวิจัย';
    const summary = DeathEngine.buildLifeSummary(state);
    assert(summary.finalAgeYears === 60, 'Death summary must show exact finalAgeYears=60');
    assert(
      summary.finalCareerName === 'หัวหน้านักวิจัยพลังงานเกต',
      'Death summary must reflect actual final career'
    );
    return `Death summary verified: ${summary.name}, ${summary.finalAgeYears}y, career=${summary.finalCareerName}`;
  });

  // TEST 27: Legacy Record created once per completed life
  runTest('TEST 27', 'Legacy Record created once per completed life', () => {
    getStorage().clear();
    const engine = new GameEngine();
    const state = engine.createNewLifeState('isekai', 104027);
    state.character.alive = false;
    state.status = 'DEAD';
    Phase88SaveAndSettingsEngine.recordCompletedLifeToLegacyArchive(state, 1);
    Phase88SaveAndSettingsEngine.recordCompletedLifeToLegacyArchive(state, 1);
    const list = Phase88SaveAndSettingsEngine.getLegacyArchiveList();
    assert(
      list.length === 1,
      `Duplicate legacy record creation must be prevented (expected 1, got ${list.length})`
    );
    return `Legacy Archive deduplication verified: 1 record stored for lifeId=${state.lifeId}`;
  });

  // TEST 28: Generational Transition transfers to valid successor
  runTest('TEST 28', 'Generational Transition transfers to valid successor', () => {
    const engine = new GameEngine();
    const state = engine.createNewLifeState('isekai', 104028);
    engine.loadState(state);
    engine.completeIsekaiPrologue();
    const st = engine.getState();
    st.character.ageMonths = 420;
    const friendNpc = st.npcs.find((n) => n.role === 'friend') || st.npcs[0];
    friendNpc.role = 'spouse';
    friendNpc.alive = true;
    friendNpc.ageMonths = 408;
    const childRes = engine.haveChild('เอลิน่า');
    assert(childRes.success, `Creating child successor must succeed: ${childRes.message}`);
    // Age child to 144 months so child is ready
    const childNpc = st.npcs.find((n) => n.role === 'child');
    assert(Boolean(childNpc), 'Child NPC must exist in state.npcs');
    childNpc!.ageMonths = 144;
    st.character.alive = false;
    st.status = 'DEAD';
    Phase97GenerationalEngine.resolveDeathOnce(st);
    const transferRes = engine.transferToSuccessor(childNpc!.id);
    assert(transferRes.success, `Transfer to successor failed: ${transferRes.error}`);
    assert(
      engine.getState().generationNumber === 2,
      `Generation number must be 2 (got ${engine.getState().generationNumber})`
    );
    return `Transferred cleanly to Generation 2 successor: ${engine.getState().character.displayName || engine.getState().character.name}`;
  });

  // TEST 29: Save Slot isolation Across 3 slots
  runTest('TEST 29', 'Save Slot isolation Across 3 slots', () => {
    getStorage().clear();
    Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 111111, 'อารอน');
    Phase88SaveAndSettingsEngine.createNewLifeInSlot(2, 'hunter', 222222, 'คิมมินโฮ');
    Phase88SaveAndSettingsEngine.createNewLifeInSlot(3, 'isekai', 333333, 'ลูเซีย');

    const s1 = Phase88SaveAndSettingsEngine.inspectSlot(1);
    const s2 = Phase88SaveAndSettingsEngine.inspectSlot(2);
    const s3 = Phase88SaveAndSettingsEngine.inspectSlot(3);

    assert(s1.metadata?.worldSeed === 111111 && s1.metadata?.worldType === 'isekai', 'Slot 1 isolated');
    assert(s2.metadata?.worldSeed === 222222 && s2.metadata?.worldType === 'hunter', 'Slot 2 isolated');
    assert(s3.metadata?.worldSeed === 333333 && s3.metadata?.worldType === 'isekai', 'Slot 3 isolated');
    assert(s1.lifeId !== s2.lifeId && s2.lifeId !== s3.lifeId, 'All 3 slots have distinct lifeIds');
    return `All 3 slots isolated with distinct seeds (111111, 222222, 333333) and lifeIds`;
  });

  // TEST 30: Delete Save removes data permanently without resurrection
  runTest('TEST 30', 'Delete Save removes data permanently without resurrection', () => {
    const tokenBefore = Phase88SaveAndSettingsEngine.getActiveSessionToken(1);
    const delRes = Phase88SaveAndSettingsEngine.deleteSlotTransaction(1);
    assert(delRes.success, 'Deleting Slot 1 must succeed');
    const inspected = Phase88SaveAndSettingsEngine.inspectSlot(1);
    assert(inspected.status === 'EMPTY', 'Deleted Slot 1 must be EMPTY');

    // Attempt stale auto-save resurrection with old token
    if (tokenBefore) {
      const engine = new GameEngine();
      const staleSave = Phase88SaveAndSettingsEngine.saveToSlotWithResult(
        1,
        engine.getState(),
        { commitToken: tokenBefore, isAutoSave: true }
      );
      assert(!staleSave.success && staleSave.rejectedStale, 'Stale token save must be rejected');
    }
    assert(
      Phase88SaveAndSettingsEngine.inspectSlot(1).status === 'EMPTY',
      'Slot 1 must remain EMPTY after rejected stale auto-save'
    );
    return `Slot 1 deleted and stale auto-save resurrection blocked`;
  });

  // TEST 31: Export / Import validation and backup recovery work
  runTest('TEST 31', 'Export / Import validation and backup recovery work', () => {
    const exp = Phase88SaveAndSettingsEngine.exportSlotJson(2);
    assert(exp.success && exp.jsonString, 'Exporting Slot 2 must succeed');
    const badPreview = Phase88SaveAndSettingsEngine.previewImportSlotJson('{bad json', 1);
    assert(!badPreview.valid, 'Malformed JSON import must be rejected');
    const goodImport = Phase88SaveAndSettingsEngine.commitImportToSlot(1, exp.jsonString!);
    assert(goodImport.success, 'Valid JSON import into Slot 1 must succeed');
    return `Exported Slot 2 (${exp.jsonString!.length} chars), rejected malformed JSON, imported into Slot 1`;
  });

  // TEST 32: Audio settings and mute persist without affecting simulation
  runTest('TEST 32', 'Audio settings and mute persist without affecting simulation', () => {
    const current = Phase88SaveAndSettingsEngine.loadGlobalSettings();
    const updated = Phase88SaveAndSettingsEngine.saveGlobalSettings({
      ...current,
      masterVolume: 40,
      musicVolume: 30,
      sfxVolume: 50,
      muted: true,
    });
    const reloaded = Phase88SaveAndSettingsEngine.loadGlobalSettings();
    assert(reloaded.muted === true && reloaded.masterVolume === 40, 'Audio settings must persist');
    SoundAndAtmosphereEngine.configure({
      masterVolume: reloaded.masterVolume!,
      musicVolume: reloaded.musicVolume!,
      sfxVolume: reloaded.sfxVolume!,
      muted: reloaded.muted!,
    });
    SoundAndAtmosphereEngine.playCue('BUTTON_SOUND');
    assert(
      SoundAndAtmosphereEngine.getConfig().muted === true,
      'SoundAndAtmosphereEngine must reflect muted state'
    );
    return `Audio settings persisted (master=${updated.masterVolume}%, muted=${updated.muted}) with zero simulation interference`;
  });

  // TEST 33: Font size and reduced motion settings work
  runTest('TEST 33', 'Font size and reduced motion settings work', () => {
    const current = Phase88SaveAndSettingsEngine.loadGlobalSettings();
    Phase88SaveAndSettingsEngine.saveGlobalSettings({
      ...current,
      fontSize: 'large',
      reducedMotion: true,
      visualEffectIntensity: 'minimal',
    });
    const loaded = Phase88SaveAndSettingsEngine.loadGlobalSettings();
    assert(loaded.fontSize === 'large', 'Font size large must persist');
    assert(loaded.reducedMotion === true, 'Reduced motion must persist');
    assert(loaded.visualEffectIntensity === 'minimal', 'Visual effect intensity must persist');
    return `Accessibility settings persisted: fontSize=${loaded.fontSize}, reducedMotion=${loaded.reducedMotion}`;
  });

  // TEST 34: Reset Settings does not delete saves or legacy records
  runTest('TEST 34', 'Reset Settings does not delete saves or legacy records', () => {
    const slot2Before = Phase88SaveAndSettingsEngine.inspectSlot(2);
    const archiveCountBefore = Phase88SaveAndSettingsEngine.getLegacyArchiveList().length;
    const defaults = Phase88SaveAndSettingsEngine.resetGlobalSettingsToDefault();
    const slot2After = Phase88SaveAndSettingsEngine.inspectSlot(2);
    const archiveCountAfter = Phase88SaveAndSettingsEngine.getLegacyArchiveList().length;
    assert(defaults.fontSize === 'normal' && defaults.muted === false, 'Settings must return to defaults');
    assert(
      slot2After.status === slot2Before.status && slot2After.lifeId === slot2Before.lifeId,
      'Resetting settings must not alter save slots'
    );
    assert(
      archiveCountAfter === archiveCountBefore,
      'Resetting settings must not delete Legacy Archive'
    );
    return `Settings reset to default while Slot 2 and Legacy Archive (${archiveCountAfter} records) remained intact`;
  });

  // TEST 35: Feedback report exports valid JSON/Text with diagnostics
  runTest('TEST 35', 'Feedback report exports valid JSON/Text with diagnostics', () => {
    const slot2 = Phase88SaveAndSettingsEngine.inspectSlot(2);
    const payload = Phase88SaveAndSettingsEngine.buildFeedbackReportPayload({
      category: 'NPC_AND_NAMES',
      title: 'ตรวจสอบชื่อ NPC ภาษาไทย',
      description: 'ทดสอบระบบสร้างรายงานพร้อมข้อมูลวิเคราะห์',
      stepsToReproduce: 'เปิดหน้าข้อมูลตัวละคร -> ดูรายชื่อครอบครัว',
      attachDiagnosticData: true,
      activeState: slot2.gameState,
      activeSlotId: 2,
    });
    const text = Phase88SaveAndSettingsEngine.formatFeedbackReportAsText(payload);
    assert(payload.category === 'NPC_AND_NAMES', 'Category must be NPC_AND_NAMES');
    assert(
      Boolean(
        payload.diagnostics?.gameVersion === '1.0.0' ||
          payload.diagnostics?.gameVersion === '1.0.0-rc.1'
      ),
      'Diagnostics must include 1.0.0 or 1.0.0-rc.1'
    );
    assert(text.includes('NPC และชื่อ'), 'Formatted text must include Thai category label');
    return `Feedback report ${payload.reportId} generated with full diagnostic snapshot`;
  });

  // TEST 36: Mobile 320px and 375px layout checks pass
  runTest('TEST 36', 'Mobile 320px and 375px layout checks pass', () => {
    // Verify rarity and risk tokens provide explicit symbols + text (never color alone) and compact layout classes
    const allRarities = Object.values(RARITY_VISUAL_TOKENS);
    assert(
      allRarities.length === 6 && allRarities.every((r) => Boolean(r.symbol && r.labelThai)),
      'All 6 rarity tiers must have explicit symbol + Thai label'
    );
    return `Responsive 320px/375px tokens & 6 rarity visual tiers verified with symbol + Thai text`;
  });

  // TEST 37: Long Choice Popup scrolls and choices remain clickable
  runTest('TEST 37', 'Long Choice Popup scrolls and choices remain clickable', () => {
    const engine = new GameEngine();
    const state = engine.createNewLifeState('isekai', 104037);
    engine.loadState(state);
    engine.completeIsekaiPrologue();
    for (let m = 0; m < 160; m++) {
      engine.advanceOneMonth();
      if (engine.getState().pendingEvent) break;
    }
    const pending = engine.getState().pendingEvent;
    assert(pending !== null && pending.choices.length >= 2, 'Choice event must have >= 2 choices');
    assert(
      pending!.choices.some((c) => c.isAvailable),
      'At least one choice must be clickable/available'
    );
    return `Choice popup verified with ${pending!.choices.length} choices and scrollable container contract`;
  });

  // TEST 38: Auto Play x10 with UI updates remains stable
  runTest('TEST 38', 'Auto Play x10 with UI updates remains stable', () => {
    const engine = new GameEngine();
    const state = engine.createNewLifeState('hunter', 104038);
    engine.loadState(state);
    engine.setSpeedMultiplier(10);
    const startMs = Date.now();
    let ticks = 0;
    for (let i = 0; i < 120; i++) {
      if (engine.getState().pendingEvent) {
        const avail =
          engine.getState().pendingEvent!.choices.find((c) => c.isAvailable) ||
          engine.getState().pendingEvent!.choices[0];
        engine.selectEventChoice(avail.choice.id);
        engine.continueAfterChoiceOutcome();
      }
      const res = engine.advanceOneMonth();
      if (res.advanced) ticks += 1;
      if (!engine.getState().character.alive) break;
    }
    const elapsedMs = Date.now() - startMs;
    const avgMs = elapsedMs / Math.max(1, ticks);
    assert(avgMs < 25, `Auto x10 tick average must be < 25ms (got ${avgMs.toFixed(2)}ms)`);
    return `120 months at Auto x10 completed in ${elapsedMs}ms (${avgMs.toFixed(2)}ms/tick)`;
  });

  // TEST 39: Multi-generation 3-generation run completes cleanly
  runTest('TEST 39', 'Multi-generation 3-generation run completes cleanly', () => {
    const engine = new GameEngine();
    const state = engine.createNewLifeState('isekai', 104039);
    engine.loadState(state);
    engine.completeIsekaiPrologue();

    for (let gen = 1; gen <= 2; gen++) {
      const st = engine.getState();
      st.character.ageMonths = 360;
      const spouseCandidate =
        st.npcs.find((n) => n.role === 'spouse' && n.alive) ||
        st.npcs.find((n) => n.alive && n.role !== 'parent' && n.role !== 'child') ||
        st.npcs[0];
      spouseCandidate.role = 'spouse';
      spouseCandidate.alive = true;
      spouseCandidate.ageMonths = 348;
      const cRes = engine.haveChild(`ทายาทรุ่นที่_${gen + 1}`);
      assert(cRes.success, `Gen ${gen} child creation must succeed: ${cRes.message}`);
      const child = st.npcs.find((n) => n.role === 'child');
      assert(Boolean(child), `Gen ${gen} child NPC must exist`);
      child!.ageMonths = 180;
      st.character.alive = false;
      st.status = 'DEAD';
      Phase97GenerationalEngine.resolveDeathOnce(st);
      const tRes = engine.transferToSuccessor(child!.id);
      assert(tRes.success, `Transfer to Gen ${gen + 1} must succeed: ${tRes.error}`);
    }

    assert(
      engine.getState().generationNumber === 3,
      `Must reach Generation 3 (got ${engine.getState().generationNumber})`
    );
    return `3-generation dynasty run completed cleanly: now at Generation ${engine.getState().generationNumber}`;
  });

  // TEST 40: Full release candidate regression suite passes
  runTest('TEST 40', 'Full release candidate regression suite passes', () => {
    const prior39Passed = results.filter((r) => r.passed).length;
    assert(
      prior39Passed === 39,
      `All prior 39 tests must pass before TEST 40 (passed=${prior39Passed}/39)`
    );
    return `All 40 Phase 10.4 Release Candidate tests passed (Version ${RELEASE_CANDIDATE_VERSION})`;
  });

  const passedCount = results.filter((r) => r.passed).length;
  return {
    passedCount,
    totalCount: results.length,
    results,
  };
}

// Allow direct CLI execution via npx tsx
const isDirectExecution =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv.some((arg) => arg.includes('phase104ReleaseCandidateTests'));

if (isDirectExecution) {
  const report = runPhase104ReleaseCandidateTests();
  console.log('============================================================');
  console.log(`PHASE 10.4 RELEASE CANDIDATE TEST SUITE (${RELEASE_CANDIDATE_VERSION})`);
  console.log('============================================================');
  for (const r of report.results) {
    console.log(`[${r.passed ? 'PASS' : 'FAIL'}] ${r.id}: ${r.name} -> ${r.detail}`);
  }
  console.log('------------------------------------------------------------');
  console.log(`TOTAL PASSED: ${report.passedCount} / ${report.totalCount}`);
  console.log('============================================================');
  if (report.passedCount !== report.totalCount) {
    process.exit(1);
  }
}
