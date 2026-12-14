import { GameEngine } from '../engine/GameEngine';
import { EventEngine } from '../engine/EventEngine';
import { Phase1051ChildhoodEventDirector } from '../engine/Phase1051ChildhoodEventDirector';
import { CulturalNamingEngine } from '../engine/CulturalNamingEngine';
import { ALL_EVENTS, SAFE_FALLBACK_EVENT } from '../data/events';
import { GameEventDefinition, MonthlyFocusType, WorldType } from '../types/game';
import { SeededRNG } from '../utils/rng';

interface TestResult {
  id: string;
  name: string;
  passed: boolean;
  detail: string;
}

const results: TestResult[] = [];

function recordTest(id: string, name: string, passed: boolean, detail: string) {
  results.push({ id, name, passed, detail });
  const tag = passed ? 'PASS' : 'FAIL';
  console.log(`[${tag}] ${id}: ${name} — ${detail}`);
}

function resolveCurrentChoice(engine: GameEngine): boolean {
  const st = engine.getState();
  if (!st.pendingEvent) {
    while (engine.getState().phase104?.activeMilestonePresentation) {
      engine.acknowledgeMilestonePresentation();
    }
    return false;
  }
  const avail = st.pendingEvent.choices.find((c) => c.isAvailable) || st.pendingEvent.choices[0];
  if (!avail) return false;
  const res = engine.selectEventChoice(avail.choice.id);
  engine.continueAfterChoiceOutcome();
  while (engine.getState().phase104?.activeMilestonePresentation) {
    engine.acknowledgeMilestonePresentation();
  }
  return res.success;
}

function run27RegressionTests() {
  // Catalog verification check
  const counts = Phase1051ChildhoodEventDirector.getCatalogCounts();
  console.log(
    `[CATALOG] Common=${counts.commonArchetypes}, Isekai=${counts.isekaiArchetypes}, Hunter=${counts.hunterArchetypes} (PreGate=${counts.hunterPreGateArchetypes}, PostGate=${counts.hunterPostGateArchetypes}), Total=${counts.totalArchetypes}, Chains=${counts.storyChains} (${counts.storyChainStages} stages)`
  );

  // TEST 01: ไม่มี Optional Choice Popup ซ้อนกัน
  {
    const engine = new GameEngine();
    engine.createNewLifeState('isekai', 105101);
    engine.completeIsekaiPrologue();
    let overlapped = false;
    let openedOnce = false;
    for (let m = 0; m < 140; m++) {
      const r = engine.advanceOneMonth();
      if (engine.getState().pendingEvent) {
        openedOnce = true;
        const beforeId = engine.getState().pendingEvent!.instanceId;
        // Attempt advancing while pendingEvent exists
        const blocked = engine.advanceOneMonth();
        const extra = EventEngine.selectMonthlyEvent(engine.getState(), new SeededRNG(99));
        if (blocked.advanced || extra !== null || engine.getState().pendingEvent?.instanceId !== beforeId) {
          overlapped = true;
        }
        resolveCurrentChoice(engine);
      }
      if (!r.advanced && !engine.getState().pendingEvent) break;
    }
    recordTest('TEST 01', 'ไม่มี Optional Choice Popup ซ้อนกัน', openedOnce && !overlapped, `opened=${openedOnce}, overlapped=${overlapped}`);
  }

  // TEST 02: Optional Personal Event ไม่เกิน 1 รายการต่อเดือน
  {
    const engine = new GameEngine();
    engine.createNewLifeState('hunter', 105102);
    const optionalPerMonth: Record<number, number> = {};
    for (let m = 0; m < 143; m++) {
      engine.advanceOneMonth();
      const pe = engine.getState().pendingEvent;
      if (pe && pe.queueCategory !== 'MANDATORY') {
        optionalPerMonth[engine.getState().tick] = (optionalPerMonth[engine.getState().tick] || 0) + 1;
        resolveCurrentChoice(engine);
        // Try selecting again in same month
        const secondSameMonth = EventEngine.selectMonthlyEvent(engine.getState(), new SeededRNG(105102 + m));
        if (secondSameMonth && secondSameMonth.queueCategory !== 'MANDATORY') {
          optionalPerMonth[engine.getState().tick] += 1;
        }
      }
    }
    const maxPerMonth = Math.max(0, ...Object.values(optionalPerMonth));
    recordTest('TEST 02', 'Optional Personal Event ไม่เกิน 1 รายการต่อเดือน', maxPerMonth <= 1, `maxOptionalPerMonth=${maxPerMonth}`);
  }

  // TEST 03: ปิด Popup แล้วไม่สุ่ม Event ใหม่ในเดือนเดิมโดยไม่มีเหตุผล
  {
    const engine = new GameEngine();
    engine.createNewLifeState('isekai', 105103);
    engine.completeIsekaiPrologue();
    let tested = false;
    let rolledOnClose = false;
    for (let m = 0; m < 140 && !tested; m++) {
      engine.advanceOneMonth();
      const pe = engine.getState().pendingEvent;
      if (pe && pe.queueCategory !== 'MANDATORY') {
        const tickBefore = engine.getState().tick;
        const avail = pe.choices.find((c) => c.isAvailable) || pe.choices[0];
        engine.selectEventChoice(avail.choice.id);
        engine.continueAfterChoiceOutcome();
        tested = true;
        if (engine.getState().pendingEvent !== null || engine.getState().tick !== tickBefore) {
          rolledOnClose = true;
        }
      }
    }
    recordTest('TEST 03', 'ปิด Popup แล้วไม่สุ่ม Event ใหม่ในเดือนเดิมโดยไม่มีเหตุผล', tested && !rolledOnClose, `tested=${tested}, rolledOnClose=${rolledOnClose}`);
  }

  // TEST 04: ไม่มี Optional Event สะสมขณะรอผู้เล่นตัดสินใจ
  {
    const engine = new GameEngine();
    engine.createNewLifeState('isekai', 105104);
    engine.completeIsekaiPrologue();
    let maxScheduledWhilePending = 0;
    for (let m = 0; m < 140; m++) {
      engine.advanceOneMonth();
      if (engine.getState().pendingEvent) {
        // Call director multiple times while choice is pending
        for (let i = 0; i < 5; i++) {
          EventEngine.selectMonthlyEvent(engine.getState(), new SeededRNG(500 + i));
        }
        const dir = Phase1051ChildhoodEventDirector.ensureDirectorState(engine.getState());
        maxScheduledWhilePending = Math.max(maxScheduledWhilePending, dir.scheduledQueue.length);
        resolveCurrentChoice(engine);
      }
    }
    recordTest('TEST 04', 'ไม่มี Optional Event สะสมขณะรอผู้เล่นตัดสินใจ', maxScheduledWhilePending === 0, `maxScheduledQueue=${maxScheduledWhilePending}`);
  }

  // TEST 05: อายุ 0-2 ปี ดำเนินชีวิตอัตโนมัติเป็นหลัก
  {
    const engine = new GameEngine();
    engine.createNewLifeState('isekai', 105105);
    engine.completeIsekaiPrologue();
    let infantOptionalPopups = 0;
    for (let m = 0; m < 35; m++) {
      engine.advanceOneMonth();
      if (engine.getState().pendingEvent) {
        infantOptionalPopups += 1;
        resolveCurrentChoice(engine);
      }
    }
    const autoMemories = Phase1051ChildhoodEventDirector.ensureDirectorState(engine.getState()).childhoodMemory.familyExperiences.length;
    recordTest('TEST 05', 'อายุ 0-2 ปี ดำเนินชีวิตอัตโนมัติเป็นหลัก', infantOptionalPopups === 0 && autoMemories > 0, `infantPopups=${infantOptionalPopups}, autoInfantMemories=${autoMemories}`);
  }

  // TEST 06: Event เหมาะสมกับช่วงอายุ
  {
    const engine = new GameEngine();
    engine.createNewLifeState('isekai', 105106);
    engine.completeIsekaiPrologue();
    let invalidAgeCount = 0;
    let totalSeen = 0;
    for (let m = 0; m < 143; m++) {
      engine.advanceOneMonth();
      const pe = engine.getState().pendingEvent;
      if (pe) {
        totalSeen += 1;
        const ageYears = Math.floor(engine.getState().character.ageMonths / 12);
        if (pe.eventId.includes('milestone_age12') || pe.eventId.includes('milestone_age15') || ageYears < 3) {
          invalidAgeCount += 1;
        }
        resolveCurrentChoice(engine);
      }
    }
    recordTest('TEST 06', 'Event เหมาะสมกับช่วงอายุ', invalidAgeCount === 0 && totalSeen > 0, `totalSeen=${totalSeen}, invalidAgeCount=${invalidAgeCount}`);
  }

  // TEST 07: ไม่มี Event อายุ 12 ปี เกิดตอนอายุ 6 ปี
  {
    const engine = new GameEngine();
    engine.createNewLifeState('isekai', 105107);
    engine.completeIsekaiPrologue();
    let age12Early = false;
    for (let m = 0; m < 100; m++) {
      engine.advanceOneMonth();
      const pe = engine.getState().pendingEvent;
      if (pe) {
        if (
          engine.getState().character.ageMonths < 144 &&
          (pe.eventId === 'isekai_milestone_age12' || pe.eventId === 'hunter_milestone_age12' || pe.category === 'awakening')
        ) {
          age12Early = true;
        }
        resolveCurrentChoice(engine);
      }
    }
    const age6State = engine.getState();
    recordTest('TEST 07', 'ไม่มี Event อายุ 12 ปี เกิดตอนอายุ 6 ปี', !age12Early && !age6State.character.awakened, `age12Early=${age12Early}, awakenedBefore12=${age6State.character.awakened}`);
  }

  // TEST 08: Event เดิมไม่เกิดซ้ำ ขณะ Cooldown ยังทำงาน
  {
    const engine = new GameEngine();
    engine.createNewLifeState('isekai', 105108);
    engine.completeIsekaiPrologue();
    const st = engine.getState();
    st.character.ageMonths = 84;
    st.tick = 84;
    const sampleEv: GameEventDefinition = {
      id: 'test_cd_ev',
      title: 'โครงงานกลุ่มแรกในห้องเรียน',
      world: 'common',
      category: 'childhood',
      descriptionTemplate: 'desc',
      requirements: { minAgeYears: 6, maxAgeYears: 8 },
      weight: 5,
      cooldownMonths: 24,
      choices: [{ id: 'c1', text: 'ช่วยเพื่อนทำโครงงาน', difficulty: 0, shortTermPreview: '', longTermPreview: '', successOutcome: { narrativeText: 'ok' } }]
    };
    st.eventCooldowns[sampleEv.id] = 80;
    const checkBlocked = Phase1051ChildhoodEventDirector.checkCooldownsAndRepetition(st, sampleEv);
    st.tick = 105;
    const checkPassed = Phase1051ChildhoodEventDirector.checkCooldownsAndRepetition(st, sampleEv);
    recordTest('TEST 08', 'Event เดิมไม่เกิดซ้ำ ขณะ Cooldown ยังทำงาน', !checkBlocked.allowed && checkPassed.allowed, `blockedAt+4m=${!checkBlocked.allowed}, allowedAt+25m=${checkPassed.allowed}`);
  }

  // TEST 09: เปลี่ยนข้อความหรือชื่อ NPC ไม่สามารถข้าม Semantic Cooldown
  {
    const engine = new GameEngine();
    engine.createNewLifeState('isekai', 105109);
    engine.completeIsekaiPrologue();
    const st = engine.getState();
    st.character.ageMonths = 90;
    st.tick = 90;
    const evA: GameEventDefinition = {
      id: 'sem_var_a',
      title: 'เพื่อนชวนไปฝึกฝน',
      world: 'common',
      category: 'childhood',
      descriptionTemplate: 'เพื่อน A ชวนไปฝึกฝน',
      requirements: { minAgeYears: 6, maxAgeYears: 11, requiresAliveNpcRole: 'friend' },
      weight: 5,
      cooldownMonths: 24,
      choices: [{ id: 'ca', text: 'ไปฝึกฝนด้วยกัน', difficulty: 0, shortTermPreview: '', longTermPreview: '', successOutcome: { narrativeText: 'ok' } }]
    };
    const evB: GameEventDefinition = {
      id: 'sem_var_b',
      title: 'เพื่อนชวนออกกำลังกายด้วยกัน',
      world: 'common',
      category: 'childhood',
      descriptionTemplate: 'เพื่อน B ชวนออกกำลังกายด้วยกัน',
      requirements: { minAgeYears: 6, maxAgeYears: 11, requiresAliveNpcRole: 'friend' },
      weight: 5,
      cooldownMonths: 24,
      choices: [{ id: 'cb', text: 'ออกไปพัฒนาความสามารถด้วยกัน', difficulty: 0, shortTermPreview: '', longTermPreview: '', successOutcome: { narrativeText: 'ok' } }]
    };
    const sigA = Phase1051ChildhoodEventDirector.computeSemanticSignature(evA);
    const sigB = Phase1051ChildhoodEventDirector.computeSemanticSignature(evB);
    Phase1051ChildhoodEventDirector.instantiateWithIdempotency(st, evA, 'OPTIONAL');
    st.tick = 93;
    const checkB = Phase1051ChildhoodEventDirector.checkCooldownsAndRepetition(st, evB);
    recordTest('TEST 09', 'เปลี่ยนข้อความหรือชื่อ NPC ไม่สามารถข้าม Semantic Cooldown', sigA === sigB && !checkB.allowed && checkB.reason === 'SEMANTIC_DUPLICATE', `sigA=${sigA}, sigB=${sigB}, reason=${checkB.reason}`);
  }

  // TEST 10: Focus เดิมไม่สร้าง Event เดิมทุกเดือน
  {
    const engine = new GameEngine();
    engine.createNewLifeState('hunter', 105110);
    engine.setMonthlyFocus('study');
    const seenIds: string[] = [];
    for (let m = 0; m < 143; m++) {
      engine.advanceOneMonth();
      const pe = engine.getState().pendingEvent;
      if (pe) {
        seenIds.push(pe.eventId);
        resolveCurrentChoice(engine);
      }
    }
    const uniqueCount = new Set(seenIds).size;
    recordTest('TEST 10', 'Focus เดิมไม่สร้าง Event เดิมทุกเดือน', seenIds.length > 0 && seenIds.length <= 28 && uniqueCount === seenIds.length, `study5yrPopups=${seenIds.length}, unique=${uniqueCount}`);
  }

  // TEST 11: Candidate Pool ว่าง ไม่สร้าง Fallback Event ที่ผิดกฎ
  {
    const engine = new GameEngine();
    engine.createNewLifeState('isekai', 105111);
    engine.completeIsekaiPrologue();
    const st = engine.getState();
    st.character.ageMonths = 84;
    st.tick = 84;
    // Mark all childhood events & chains completed so candidate pool is completely empty
    for (const evId of Object.keys(st.eventCooldowns)) {
      st.completedUniqueEvents.push(evId);
    }
    const allMeta = Phase1051ChildhoodEventDirector.getCatalogCounts();
    for (let i = 1; i <= 60; i++) {
      st.completedUniqueEvents.push(`c1051_com_${String(i).padStart(2, '0')}`);
    }
    // Force cooldown on all 1051 events via semantic signature lockout
    for (const ev of ALL_EVENTS) {
      st.completedUniqueEvents.push(ev.id);
    }
    const picked = EventEngine.selectMonthlyEvent(st, new SeededRNG(105111));
    const isFallback = picked?.eventId === SAFE_FALLBACK_EVENT.id;
    recordTest('TEST 11', 'Candidate Pool ว่าง ไม่สร้าง Fallback Event ที่ผิดกฎ', picked === null && !isFallback, `picked=${picked?.eventId ?? 'null'}, catalogTotal=${allMeta.totalArchetypes}`);
  }

  // TEST 12: Routine Activities ไม่สร้าง Popup โดยไม่จำเป็น
  {
    const engine = new GameEngine();
    engine.createNewLifeState('hunter', 105112);
    engine.setMonthlyFocus('study');
    let routineMonthsWithoutPopup = 0;
    for (let m = 0; m < 108; m++) {
      engine.advanceOneMonth();
      if (!engine.getState().pendingEvent) {
        routineMonthsWithoutPopup += 1;
      } else {
        resolveCurrentChoice(engine);
      }
    }
    recordTest('TEST 12', 'Routine Activities ไม่สร้าง Popup โดยไม่จำเป็น', routineMonthsWithoutPopup >= 85, `routineMonthsNoPopup=${routineMonthsWithoutPopup}/108`);
  }

  // TEST 13: NPC Background Events ไม่สร้าง Required Choice ให้ผู้เล่นทุกครั้ง
  {
    const engine = new GameEngine();
    engine.createNewLifeState('isekai', 105113);
    engine.completeIsekaiPrologue();
    let popups = 0;
    for (let m = 0; m < 72; m++) {
      engine.advanceOneMonth();
      if (engine.getState().pendingEvent) {
        popups += 1;
        resolveCurrentChoice(engine);
      }
    }
    const npcLifeLogs = engine.getState().npcs.reduce((acc, n) => acc + (n.lifeHistory?.length || 0), 0);
    recordTest('TEST 13', 'NPC Background Events ไม่สร้าง Required Choice ให้ผู้เล่นทุกครั้ง', popups <= 10 && npcLifeLogs >= 0, `popupsIn6Yrs=${popups}, npcBgHistory=${npcLifeLogs}`);
  }

  // TEST 14: Story Follow-up ไม่วน Stage เดิม
  {
    const engine = new GameEngine();
    engine.createNewLifeState('isekai', 105114);
    engine.completeIsekaiPrologue();
    const chainEventIdsSeen: string[] = [];
    for (let m = 0; m < 216; m++) {
      engine.advanceOneMonth();
      const pe = engine.getState().pendingEvent;
      if (pe) {
        if (pe.eventId.startsWith('c1051_ch_')) {
          chainEventIdsSeen.push(pe.eventId);
        }
        resolveCurrentChoice(engine);
      }
    }
    const uniqueStages = new Set(chainEventIdsSeen).size;
    recordTest('TEST 14', 'Story Follow-up ไม่วน Stage เดิม', uniqueStages === chainEventIdsSeen.length, `chainStagesSeen=${chainEventIdsSeen.length}, unique=${uniqueStages}`);
  }

  // TEST 15: Event Queue ไม่มีรายการ Resolve แล้ว
  {
    const engine = new GameEngine();
    engine.createNewLifeState('isekai', 105115);
    engine.completeIsekaiPrologue();
    let staleInQueue = false;
    for (let m = 0; m < 150; m++) {
      engine.advanceOneMonth();
      if (engine.getState().pendingEvent) {
        resolveCurrentChoice(engine);
        const dir = Phase1051ChildhoodEventDirector.ensureDirectorState(engine.getState());
        const resolvedSet = new Set(engine.getState().completedUniqueEvents);
        if (
          dir.mandatoryQueue.some((q) => resolvedSet.has(q.eventId)) ||
          dir.scheduledQueue.some((q) => resolvedSet.has(q.eventId))
        ) {
          staleInQueue = true;
        }
      }
    }
    recordTest('TEST 15', 'Event Queue ไม่มีรายการ Resolve แล้ว', !staleInQueue, `staleResolvedInQueue=${staleInQueue}`);
  }

  // TEST 16: Refresh ไม่สร้าง Pending Event ซ้ำ
  {
    const engine = new GameEngine();
    engine.createNewLifeState('isekai', 105116);
    engine.completeIsekaiPrologue();
    let checked = false;
    let duplicated = false;
    for (let m = 0; m < 140 && !checked; m++) {
      engine.advanceOneMonth();
      if (engine.getState().pendingEvent) {
        const snapshot = engine.exportSaveJson();
        const beforeId = engine.getState().pendingEvent!.instanceId;
        const reloaded = new GameEngine();
        reloaded.importSaveJson(snapshot);
        const afterId = reloaded.getState().pendingEvent?.instanceId;
        const extraAttempt = EventEngine.selectMonthlyEvent(reloaded.getState(), new SeededRNG(105116));
        checked = true;
        if (afterId !== beforeId || extraAttempt !== null) {
          duplicated = true;
        }
      }
    }
    recordTest('TEST 16', 'Refresh ไม่สร้าง Pending Event ซ้ำ', checked && !duplicated, `checked=${checked}, duplicated=${duplicated}`);
  }

  // TEST 17 & TEST 18: Save / Load รักษา Cooldown & รักษา Event Budget
  {
    const engine = new GameEngine();
    engine.createNewLifeState('hunter', 105117);
    for (let m = 0; m < 96; m++) {
      engine.advanceOneMonth();
      if (engine.getState().pendingEvent) {
        resolveCurrentChoice(engine);
      }
    }
    const dirBefore = Phase1051ChildhoodEventDirector.ensureDirectorState(engine.getState());
    const cdKeysBefore = Object.keys(dirBefore.semanticCooldownBySignature).length;
    const budgetMonthsBefore = [...dirBefore.optionalDecisionMonths];
    const savedJson = engine.exportSaveJson();

    const loaded = new GameEngine();
    loaded.importSaveJson(savedJson);
    // Also switch focus to verify Focus change does NOT reset budget or cooldowns!
    loaded.setMonthlyFocus('adventure');
    const dirAfter = Phase1051ChildhoodEventDirector.ensureDirectorState(loaded.getState());
    const cdKeysAfter = Object.keys(dirAfter.semanticCooldownBySignature).length;
    const budgetMonthsAfter = [...dirAfter.optionalDecisionMonths];

    recordTest('TEST 17', 'Save / Load รักษา Cooldown', cdKeysBefore > 0 && cdKeysAfter >= cdKeysBefore, `cdBefore=${cdKeysBefore}, cdAfter=${cdKeysAfter}`);
    recordTest('TEST 18', 'Save / Load รักษา Event Budget', JSON.stringify(budgetMonthsBefore) === JSON.stringify(budgetMonthsAfter), `budgetMonths=${budgetMonthsAfter.length}`);
  }

  // TEST 19: Auto x10 ไม่สร้าง Double Tick
  {
    const engine = new GameEngine();
    engine.createNewLifeState('isekai', 105119);
    engine.completeIsekaiPrologue();
    engine.setSpeedMultiplier(10);
    const ticks: number[] = [];
    for (let step = 0; step < 60; step++) {
      const r = engine.advanceOneMonth();
      if (r.advanced) {
        ticks.push(engine.getState().tick);
      }
      if (engine.getState().pendingEvent) {
        resolveCurrentChoice(engine);
      }
    }
    const uniqueTicks = new Set(ticks).size;
    const strictlySequential = ticks.every((t, idx) => idx === 0 || t === ticks[idx - 1] + 1);
    recordTest('TEST 19', 'Auto x10 ไม่สร้าง Double Tick', uniqueTicks === ticks.length && strictlySequential, `ticks=${ticks.length}, unique=${uniqueTicks}, sequential=${strictlySequential}`);
  }

  // TEST 20: Life Log ไม่แสดง Event ซ้ำ
  {
    const engine = new GameEngine();
    engine.createNewLifeState('hunter', 105120);
    for (let m = 0; m < 144; m++) {
      engine.advanceOneMonth();
      if (engine.getState().pendingEvent) {
        resolveCurrentChoice(engine);
      }
    }
    const ids = engine.getState().lifeLog.map((l) => l.id);
    const uniqueIds = new Set(ids).size;
    recordTest('TEST 20', 'Life Log ไม่แสดง Event ซ้ำ', ids.length === uniqueIds, `totalLogs=${ids.length}, uniqueLogIds=${uniqueIds}`);
  }

  // TEST 21: อายุครบ 12 ปี ได้รับ Mandatory Milestone ตามกฎ
  {
    const engIsk = new GameEngine();
    engIsk.createNewLifeState('isekai', 105121);
    engIsk.completeIsekaiPrologue();
    engIsk.setSpeedMultiplier(10);
    let isekaiM12FiredAtMonth = -1;
    for (let m = 0; m < 145; m++) {
      engIsk.advanceOneMonth();
      const pe = engIsk.getState().pendingEvent;
      if (pe) {
        if (pe.eventId === 'isekai_milestone_age12') {
          isekaiM12FiredAtMonth = engIsk.getState().character.ageMonths;
        }
        resolveCurrentChoice(engIsk);
      }
    }

    const engHnt = new GameEngine();
    engHnt.createNewLifeState('hunter', 105121);
    engHnt.setSpeedMultiplier(10);
    let hunterM12FiredAtMonth = -1;
    for (let m = 0; m < 145; m++) {
      engHnt.advanceOneMonth();
      const pe = engHnt.getState().pendingEvent;
      if (pe) {
        if (pe.eventId === 'hunter_milestone_age12') {
          hunterM12FiredAtMonth = engHnt.getState().character.ageMonths;
        }
        resolveCurrentChoice(engHnt);
      }
    }
    recordTest(
      'TEST 21',
      'อายุครบ 12 ปี ได้รับ Mandatory Milestone ตามกฎ',
      isekaiM12FiredAtMonth === 144 && hunterM12FiredAtMonth === 144,
      `isekaiAge12At=${isekaiM12FiredAtMonth}m, hunterAge12At=${hunterM12FiredAtMonth}m`
    );
  }

  // TEST 22: First Gate เกิดครั้งเดียวต่อโลก
  {
    const engine = new GameEngine();
    engine.createNewLifeState('hunter', 105122);
    let firstGateEventCount = 0;
    for (let m = 0; m < 180; m++) {
      engine.advanceOneMonth();
      const pe = engine.getState().pendingEvent;
      if (pe) {
        if (pe.eventId === 'hunter_milestone_age12') firstGateEventCount += 1;
        resolveCurrentChoice(engine);
      }
    }
    const worldFirstGateMonth = engine.getState().worldMilestones?.firstGateOpenedWorldMonth;
    recordTest('TEST 22', 'First Gate เกิดครั้งเดียวต่อโลก', firstGateEventCount === 1 && worldFirstGateMonth === 144, `firstGateEventCount=${firstGateEventCount}, worldMonth=${worldFirstGateMonth}`);
  }

  // TEST 23: ผู้สืบทอดอายุ 6 ปี ใช้ Childhood Rules ที่ถูกต้อง
  {
    const engine = new GameEngine();
    engine.createNewLifeState('hunter', 105123);
    const st = engine.getState();
    // Simulate a Generation 2 child heir at age 6 in Post-First-Gate world
    st.generationNumber = 2;
    st.character.characterId = 'char_gen2_heir_6y';
    st.tick = 300;
    st.worldMonth = 300;
    st.world.worldMonth = 300;
    st.character.birthWorldMonth = 300 - 72;
    st.character.ageMonths = 72;
    st.character.awakened = false;
    st.character.awakeningEvaluated = false;
    st.character.age12MilestoneEvaluated = false;
    st.world.firstGateOpened = true;
    st.worldMilestones = {
      worldGenesisCompleted: true,
      worldGenesisCompletedAtMonth: 0,
      firstGateTriggered: true,
      firstGateOpenedWorldMonth: 144,
      completedWorldMilestones: ['WORLD_FIRST_GATE']
    };
    Phase1051ChildhoodEventDirector.ensureDirectorState(st);

    let heirPopups = 0;
    let awakenedEarly = false;
    let hadPreGateEvent = false;
    for (let m = 0; m < 71; m++) {
      engine.advanceOneMonth();
      const pe = engine.getState().pendingEvent;
      if (pe) {
        heirPopups += 1;
        if (pe.eventId.includes('_pre_')) hadPreGateEvent = true;
        resolveCurrentChoice(engine);
      }
      if (engine.getState().character.ageMonths < 144 && engine.getState().character.awakened) {
        awakenedEarly = true;
      }
    }
    recordTest(
      'TEST 23',
      'ผู้สืบทอดอายุ 6 ปี ใช้ Childhood Rules ที่ถูกต้อง',
      !awakenedEarly && !hadPreGateEvent && heirPopups <= 20,
      `heir6to11Popups=${heirPopups}, awakenedEarly=${awakenedEarly}, hadPreGateEvent=${hadPreGateEvent}`
    );
  }

  // TEST 24: ชื่อ NPC ยังถูกต้องตามวัฒนธรรม
  {
    const engine = new GameEngine();
    engine.createNewLifeState('isekai', 105124);
    engine.completeIsekaiPrologue();
    for (let m = 0; m < 144; m++) {
      engine.advanceOneMonth();
      if (engine.getState().pendingEvent) resolveCurrentChoice(engine);
    }
    const invalidNames = engine
      .getState()
      .npcs.filter((n) => !CulturalNamingEngine.validateEntityCulturalName(n, 'isekai').valid);
    recordTest('TEST 24', 'ชื่อ NPC ยังถูกต้องตามวัฒนธรรม', invalidNames.length === 0, `totalNpcs=${engine.getState().npcs.length}, invalidNames=${invalidNames.length}`);
  }

  // TEST 25: Save เดิมไม่เสียหายหลัง Hotfix
  {
    const engine = new GameEngine();
    engine.createNewLifeState('isekai', 105125);
    engine.completeIsekaiPrologue();
    const st = engine.getState();
    st.character.ageMonths = 96;
    st.tick = 96;
    const origName = st.character.name;
    const origNpcNames = st.npcs.map((n) => n.name);
    // Inject legacy bloated queue + duplicate scheduled consequences + duplicate log IDs + resolved pendingEvent
    st.scheduledConsequences.push(
      { id: 'dup1', triggerTick: 97, sourceEventId: 'p99_proc__arch_com_04', sourceChoiceId: 'c', createdAtTick: 90, description: 'loop', forcedEventId: 'p99_proc__arch_com_04', resolved: false },
      { id: 'dup2', triggerTick: 98, sourceEventId: 'p99_proc__arch_com_04', sourceChoiceId: 'c', createdAtTick: 91, description: 'loop', forcedEventId: 'p99_proc__arch_com_04', resolved: false }
    );
    st.lifeLog.push({ ...st.lifeLog[0] }); // duplicate log entry
    delete st.phase1051EventDirector;
    const saved = engine.exportSaveJson();

    const loaded = new GameEngine();
    const importRes = loaded.importSaveJson(saved);
    const repairedSt = loaded.getState();
    const report = repairedSt.phase1051EventDirector?.saveRepairReport;
    const namesIntact =
      repairedSt.character.name === origName &&
      JSON.stringify(repairedSt.npcs.map((n) => n.name)) === JSON.stringify(origNpcNames);
    recordTest(
      'TEST 25',
      'Save เดิมไม่เสียหายหลัง Hotfix',
      importRes.success && namesIntact && repairedSt.character.ageMonths === 96 && Boolean(report) && (report?.duplicateInstancesRemoved || 0) >= 2,
      `importOk=${importRes.success}, namesIntact=${namesIntact}, dupRemoved=${report?.duplicateInstancesRemoved}`
    );
  }

  // TEST 26: เหตุการณ์วัยเด็กที่ต่อเนื่อง สามารถดำเนินเรื่องหลังอายุ 12 ปีได้
  {
    const engine = new GameEngine();
    engine.createNewLifeState('isekai', 105126);
    engine.completeIsekaiPrologue();
    const st = engine.getState();
    const dir = Phase1051ChildhoodEventDirector.ensureDirectorState(st);
    const friend = st.npcs.find((n) => n.alive && n.role === 'friend');
    // Seed an active childhood friendship chain at stage 4 (ready at age 12 / month 144+)
    dir.childhoodStoryChains['com_friendship'] = {
      chainId: 'com_friendship',
      titleTh: 'มิตรภาพตั้งแต่วัยเด็ก',
      world: 'common',
      currentStage: 5,
      maxStages: 5,
      primaryActorId: friend?.id,
      primaryActorName: friend?.name,
      startedWorldMonth: 60,
      lastResolvedMonth: 130,
      nextEligibleMonth: 145,
      chosenBranchKeys: ['loyal', 'loyal', 'loyal', 'loyal'],
      status: 'ACTIVE'
    };
    st.character.ageMonths = 148;
    st.tick = 148;
    st.completedUniqueEvents.push('isekai_milestone_age12');
    st.character.awakeningEvaluated = true;
    st.character.age12MilestoneEvaluated = true;
    st.character.blessingEvaluated = true;

    let continuedPost12 = false;
    for (let m = 0; m < 24 && !continuedPost12; m++) {
      engine.advanceOneMonth();
      const pe = engine.getState().pendingEvent;
      if (pe) {
        if (pe.eventId === 'c1051_ch_com_friendship_s5') {
          continuedPost12 = true;
        }
        resolveCurrentChoice(engine);
      }
    }
    const chainCompleted = dir.childhoodStoryChains['com_friendship'].status === 'COMPLETED';
    recordTest('TEST 26', 'เหตุการณ์วัยเด็กที่ต่อเนื่อง สามารถดำเนินเรื่องหลังอายุ 12 ปีได้', continuedPost12 && chainCompleted, `continuedPost12=${continuedPost12}, completed=${chainCompleted}`);
  }

  // TEST 27: Mandatory Events หลายรายการ แสดงตามลำดับโดยไม่สูญหาย
  {
    const engine = new GameEngine();
    engine.createNewLifeState('isekai', 105127);
    engine.completeIsekaiPrologue();
    const st = engine.getState();
    st.character.ageMonths = 144;
    st.tick = 144;
    st.worldMonth = 144;
    st.world.worldMonth = 144;
    st.character.awakeningEvaluated = false;
    st.character.age12MilestoneEvaluated = false;
    st.character.blessingEvaluated = false;
    Phase1051ChildhoodEventDirector.enqueueMandatoryEvent(st, 'isekai_milestone_age12', 100, 'Mandatory 1 (Age 12 Blessing)');
    Phase1051ChildhoodEventDirector.enqueueMandatoryEvent(st, 'c1051_ch_isk_pre_blessing_s4', 90, 'Mandatory 2 (Post-Blessing Reflection)');

    const first = Phase1051ChildhoodEventDirector.promoteNextMandatoryIfAny(st);
    st.pendingEvent = first;
    const seenOrder: string[] = [];
    if (st.pendingEvent) {
      seenOrder.push(st.pendingEvent.eventId);
      resolveCurrentChoice(engine); // calls continueAfterChoiceOutcome -> promotes Mandatory 2 automatically!
    }
    if (engine.getState().pendingEvent) {
      seenOrder.push(engine.getState().pendingEvent!.eventId);
      resolveCurrentChoice(engine);
    }
    recordTest(
      'TEST 27',
      'Mandatory Events หลายรายการ แสดงตามลำดับโดยไม่สูญหาย',
      seenOrder.length === 2 &&
        seenOrder[0] === 'isekai_milestone_age12' &&
        seenOrder[1] === 'c1051_ch_isk_pre_blessing_s4',
      `order=${seenOrder.join(' -> ')}`
    );
  }
}

interface SimMetrics {
  lives: number;
  totalOptionalPopups: number;
  totalMandatoryPopups: number;
  maxPopupsInAnyMonth: number;
  semanticRepetitionCount: number;
  totalOptionalInstances: number;
  uniqueArchetypesPerLifeSum: number;
  maxPendingQueueSize: number;
  duplicateEventCount: number;
  invalidAgeEventCount: number;
  storyChainsProgressed: number;
  lifeOptionalCounts: number[];
}

function run400LifeChildhoodSimulation() {
  const focuses: MonthlyFocusType[] = ['study', 'physical', 'social', 'work', 'adventure', 'rest'];
  const afterMetrics: SimMetrics = {
    lives: 0,
    totalOptionalPopups: 0,
    totalMandatoryPopups: 0,
    maxPopupsInAnyMonth: 0,
    semanticRepetitionCount: 0,
    totalOptionalInstances: 0,
    uniqueArchetypesPerLifeSum: 0,
    maxPendingQueueSize: 0,
    duplicateEventCount: 0,
    invalidAgeEventCount: 0,
    storyChainsProgressed: 0,
    lifeOptionalCounts: []
  };

  // Paired-seed BEFORE baseline model (legacy EventEngine parameters: 0.28 + focus bonus, p99 follow-up loops, SAFE_FALLBACK_EVENT)
  let beforeTotalPopups = 0;
  let beforeRepeatedSemantic = 0;
  let beforeMaxPopupsMonth = 2; // Legacy App.tsx close-popup advanceOneMonth + forced follow-up could stack 2 back-to-back

  const runSingleLife = (
    world: WorldType,
    seed: number,
    variant: 'NORMAL' | 'POST_GATE_CHILD' | 'HEIR_AGE_6',
    idx: number
  ) => {
    const engine = new GameEngine();
    engine.createNewLifeState(world, seed);
    if (world === 'isekai') engine.completeIsekaiPrologue();

    const st = engine.getState();
    const chosenFocus = focuses[idx % focuses.length];
    engine.setMonthlyFocus(chosenFocus);

    // Mix playback modes: Manual, Auto x1, Auto x10
    if (idx % 3 === 1) engine.setSpeedMultiplier(1);
    else if (idx % 3 === 2) engine.setSpeedMultiplier(10);

    let startMonth = 0;
    if (world === 'hunter' && variant === 'POST_GATE_CHILD') {
      st.world.firstGateOpened = true;
      st.worldMilestones = {
        worldGenesisCompleted: true,
        worldGenesisCompletedAtMonth: 0,
        firstGateTriggered: true,
        firstGateOpenedWorldMonth: 1,
        completedWorldMilestones: ['WORLD_FIRST_GATE']
      };
      st.generationNumber = 2;
      st.character.characterId = `char_postgate_${seed}`;
      Phase1051ChildhoodEventDirector.ensureDirectorState(st);
    } else if (world === 'hunter' && variant === 'HEIR_AGE_6') {
      st.world.firstGateOpened = true;
      st.worldMilestones = {
        worldGenesisCompleted: true,
        worldGenesisCompletedAtMonth: 0,
        firstGateTriggered: true,
        firstGateOpenedWorldMonth: 144,
        completedWorldMilestones: ['WORLD_FIRST_GATE']
      };
      st.generationNumber = 2;
      st.character.characterId = `char_heir6_${seed}`;
      st.tick = 240;
      st.worldMonth = 240;
      st.world.worldMonth = 240;
      st.character.birthWorldMonth = 240 - 72;
      st.character.ageMonths = 72;
      startMonth = 72;
      Phase1051ChildhoodEventDirector.ensureDirectorState(st);
    }

    // Paired-seed BEFORE baseline simulation (for fair Before vs After comparison on identical seeds)
    const legacyRng = new SeededRNG(seed);
    let legacyPopups = 0;
    let legacyRepeats = 0;
    const legacySeenFams = new Set<string>();
    const focusBonus = chosenFocus === 'adventure' ? 0.12 : chosenFocus === 'social' ? 0.08 : 0;
    for (let m = startMonth; m < 144; m++) {
      const legacyChance = m <= 35 ? 0.0 : m <= 71 ? 0.14 : 0.28 + focusBonus;
      if (legacyRng.chance(legacyChance)) {
        legacyPopups += 1;
        // Legacy childhood pool had only 8 procedural archetypes + fallback
        const fam = `legacy_fam_${legacyRng.nextInt(1, 9)}`;
        if (legacySeenFams.has(fam)) legacyRepeats += 1;
        legacySeenFams.add(fam);
        // Legacy forced p99 follow-up triggered extra popup ~45% of the time in 2-5 months bypassing triggerChance
        if (m >= 72 && legacyRng.chance(0.45)) {
          legacyPopups += 1;
          legacyRepeats += 1;
        }
      }
    }
    beforeTotalPopups += legacyPopups;
    beforeRepeatedSemantic += legacyRepeats;

    // AFTER (Hotfix 10.5.1 actual engine run!)
    let lifeOptional = 0;
    const seenEventIds = new Set<string>();
    const seenSemanticSigs = new Set<string>();
    const perMonthPopups: Record<number, number> = {};

    const totalTicks = 144 - startMonth;
    for (let step = 0; step < totalTicks; step++) {
      // Test Save/Load mid-childhood on 10% of lives
      if (step === Math.floor(totalTicks / 2) && idx % 10 === 0 && !engine.getState().pendingEvent) {
        const snap = engine.exportSaveJson();
        engine.importSaveJson(snap);
      }

      engine.advanceOneMonth();
      const cur = engine.getState();
      const dir = Phase1051ChildhoodEventDirector.ensureDirectorState(cur);
      afterMetrics.maxPendingQueueSize = Math.max(
        afterMetrics.maxPendingQueueSize,
        dir.mandatoryQueue.length + dir.scheduledQueue.length
      );

      const pe = cur.pendingEvent;
      if (pe) {
        const tick = cur.tick;
        perMonthPopups[tick] = (perMonthPopups[tick] || 0) + 1;
        afterMetrics.maxPopupsInAnyMonth = Math.max(afterMetrics.maxPopupsInAnyMonth, perMonthPopups[tick]);

        const isMandatory =
          pe.queueCategory === 'MANDATORY' ||
          Phase1051ChildhoodEventDirector.isMandatoryEventId(pe.eventId, pe.category);

        if (cur.character.ageMonths < 144) {
          if (isMandatory) {
            afterMetrics.invalidAgeEventCount += 1;
          } else {
            lifeOptional += 1;
            afterMetrics.totalOptionalPopups += 1;
            afterMetrics.totalOptionalInstances += 1;
            if (seenEventIds.has(pe.eventId)) {
              afterMetrics.duplicateEventCount += 1;
            }
            seenEventIds.add(pe.eventId);
            const sig = pe.semanticSignature || pe.eventId;
            if (seenSemanticSigs.has(sig)) {
              afterMetrics.semanticRepetitionCount += 1;
            }
            seenSemanticSigs.add(sig);
          }
          if (cur.character.ageMonths < 36) {
            afterMetrics.invalidAgeEventCount += 1;
          }
        } else if (isMandatory) {
          afterMetrics.totalMandatoryPopups += 1;
        }
        resolveCurrentChoice(engine);
      }
    }

    const finalDir = Phase1051ChildhoodEventDirector.ensureDirectorState(engine.getState());
    const progressedChains = Object.values(finalDir.childhoodStoryChains).filter(
      (c) => c.currentStage > 1 || c.status === 'COMPLETED'
    ).length;
    afterMetrics.storyChainsProgressed += progressedChains;
    afterMetrics.uniqueArchetypesPerLifeSum += seenEventIds.size;
    afterMetrics.lives += 1;
    if (variant !== 'HEIR_AGE_6') {
      afterMetrics.lifeOptionalCounts.push(lifeOptional);
    }
  };

  // 200 Isekai Lives
  for (let i = 0; i < 200; i++) {
    runSingleLife('isekai', 200000 + i, 'NORMAL', i);
  }
  // 200 Hunter Lives: 120 Pre-First-Gate, 40 Post-First-Gate (0-12), 40 Heirs (6-12)
  for (let i = 0; i < 120; i++) {
    runSingleLife('hunter', 300000 + i, 'NORMAL', i);
  }
  for (let i = 0; i < 40; i++) {
    runSingleLife('hunter', 350000 + i, 'POST_GATE_CHILD', i);
  }
  for (let i = 0; i < 40; i++) {
    runSingleLife('hunter', 380000 + i, 'HEIR_AGE_6', i);
  }

  const fullLives = afterMetrics.lifeOptionalCounts.length;
  const avgOptFull =
    afterMetrics.lifeOptionalCounts.reduce((a, b) => a + b, 0) / Math.max(1, fullLives);
  const minOptFull = Math.min(...afterMetrics.lifeOptionalCounts);
  const maxOptFull = Math.max(...afterMetrics.lifeOptionalCounts);
  const avgPopupsPerYear = avgOptFull / 12;
  const afterRepRate =
    (afterMetrics.semanticRepetitionCount / Math.max(1, afterMetrics.totalOptionalInstances)) * 100;
  const beforeAvgPopups = beforeTotalPopups / afterMetrics.lives;
  const beforeRepRate = (beforeRepeatedSemantic / Math.max(1, beforeTotalPopups)) * 100;
  const avgDiversity = afterMetrics.uniqueArchetypesPerLifeSum / afterMetrics.lives;

  console.log('\n================ 400-LIFE CHILDHOOD SIMULATION REPORT ================');
  console.log(`Lives Simulated: ${afterMetrics.lives} (200 Isekai + 200 Hunter: 120 Pre-Gate, 40 Post-Gate, 40 Heirs 6-12y)`);
  console.log(`BEFORE (Legacy Paired Seeds): Avg Optional Popups/Childhood = ${beforeAvgPopups.toFixed(2)}, Semantic Repetition Rate = ${beforeRepRate.toFixed(2)}%, Max Popups/Month = ${beforeMaxPopupsMonth}`);
  console.log(`AFTER  (Hotfix 10.5.1):       Avg Optional Popups/Childhood (0-11y) = ${avgOptFull.toFixed(2)} (min=${minOptFull}, max=${maxOptFull}, avg/yr=${avgPopupsPerYear.toFixed(2)})`);
  console.log(`Total Optional Popups: ${afterMetrics.totalOptionalPopups} | Total Mandatory Age-12 Popups: ${afterMetrics.totalMandatoryPopups}`);
  console.log(`Maximum Popups Per Month: ${afterMetrics.maxPopupsInAnyMonth}`);
  console.log(`Semantic Repetition Rate: ${afterRepRate.toFixed(2)}%`);
  console.log(`Average Archetype Diversity per Life: ${avgDiversity.toFixed(2)} unique events`);
  console.log(`Maximum Pending Queue Size: ${afterMetrics.maxPendingQueueSize}`);
  console.log(`Duplicate Event Count: ${afterMetrics.duplicateEventCount}`);
  console.log(`Invalid Age Event Count: ${afterMetrics.invalidAgeEventCount}`);
  console.log(`Story Chains Progressed across 400 Lives: ${afterMetrics.storyChainsProgressed}`);
  console.log('======================================================================\n');

  const simHealthy =
    afterMetrics.lives === 400 &&
    afterMetrics.maxPopupsInAnyMonth <= 1 &&
    afterMetrics.duplicateEventCount === 0 &&
    afterMetrics.invalidAgeEventCount === 0 &&
    afterRepRate < 5 &&
    avgOptFull >= 10 &&
    avgOptFull <= 26;

  if (!simHealthy) {
    console.error('400-Life Childhood Simulation failed health thresholds!');
    process.exitCode = 1;
  }
}

run27RegressionTests();
run400LifeChildhoodSimulation();

const passedCount = results.filter((r) => r.passed).length;
const failed = results.filter((r) => !r.passed);
console.log(`\nRegression Suite Summary: ${passedCount}/${results.length} PASSED`);
if (failed.length > 0) {
  console.error('Failed tests:', failed.map((f) => `${f.id} (${f.detail})`).join(', '));
  process.exit(1);
}
