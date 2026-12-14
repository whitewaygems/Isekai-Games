import { GameEngine } from '../engine/GameEngine';
import {
  Phase88SaveAndSettingsEngine,
  getStorage
} from '../engine/Phase88SaveAndSettingsEngine';
import { TimeEngine } from '../engine/TimeEngine';
import { GameState, SaveSlotId } from '../types/game';

interface TestResult {
  id: string;
  name: string;
  passed: boolean;
  detail: string;
}

class MockBrowserStorage implements Storage {
  private map = new Map<string, string>();
  public throwOnSetItemKeyPattern: RegExp | null = null;
  public throwErrorName = 'QuotaExceededError';
  public throwOnRemoveItem = false;

  get length(): number {
    return this.map.size;
  }
  clear(): void {
    this.map.clear();
  }
  getItem(key: string): string | null {
    return this.map.has(key) ? this.map.get(key)! : null;
  }
  key(index: number): string | null {
    return Array.from(this.map.keys())[index] ?? null;
  }
  removeItem(key: string): void {
    if (this.throwOnRemoveItem) {
      const err = new Error('Simulated storage removal failure');
      err.name = 'SecurityError';
      throw err;
    }
    this.map.delete(key);
  }
  setItem(key: string, value: string): void {
    if (this.throwOnSetItemKeyPattern && this.throwOnSetItemKeyPattern.test(key)) {
      const err = new Error('QuotaExceededError: Storage quota exceeded');
      err.name = this.throwErrorName;
      throw err;
    }
    this.map.set(key, String(value));
  }
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

function resetCleanStorage(mockStorage: MockBrowserStorage): void {
  mockStorage.throwOnSetItemKeyPattern = null;
  mockStorage.throwOnRemoveItem = false;
  mockStorage.clear();
  Phase88SaveAndSettingsEngine.invalidateAllSessions();
  Phase88SaveAndSettingsEngine.clearDiagnosticLogs();
  // Mark migration as completed by default except in explicit legacy migration test
  mockStorage.setItem(
    'oltw_v88_single_save_migrated',
    JSON.stringify({ version: '9.3.1', completed: true, migratedAt: Date.now() })
  );
}

function advanceMonthsHelper(state: GameState, months: number): GameState {
  const eng = new GameEngine(state);
  for (let i = 0; i < months; i++) {
    const st = eng.getState();
    if (st.isekaiPrologueActive) {
      eng.completeIsekaiPrologue();
    }
    if (st.pendingEvent && st.pendingEvent.choices.length > 0) {
      eng.selectEventChoice(st.pendingEvent.choices[0].choice.id);
      eng.continueAfterChoiceOutcome();
    }
    if (!st.character.alive || st.status === 'DEAD') break;
    eng.advanceOneMonth();
  }
  return structuredClone(eng.getState());
}

export function runPhase931SaveSystemTests(): {
  passedCount: number;
  totalCount: number;
  results: TestResult[];
} {
  const mockStorage = new MockBrowserStorage();
  (globalThis as unknown as { localStorage: Storage }).localStorage = mockStorage;

  const results: TestResult[] = [];

  const runTest = (id: string, name: string, fn: () => void) => {
    resetCleanStorage(mockStorage);
    try {
      fn();
      results.push({ id, name, passed: true, detail: 'PASS' });
    } catch (err) {
      results.push({
        id,
        name,
        passed: false,
        detail: err instanceof Error ? err.message : String(err)
      });
    }
  };

  // TEST 01: Delete Active Save Slot 1 (Transaction + Read-back Verification)
  runTest('TEST 01', 'Delete Save Slot 1 & Verify Persistent Removal', () => {
    const created = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 11001, 'อารอน');
    assert(created.success && created.record?.gameState, 'Failed to create initial Slot 1');
    const genBefore = created.record.slotGeneration || 1;

    const delRes = Phase88SaveAndSettingsEngine.deleteSlotTransaction(1);
    assert(delRes.success === true, `Expected delete success, got ${delRes.error}`);
    assert((delRes.slotGeneration || 0) > genBefore, 'slotGeneration must increment on delete');

    assert(getStorage().getItem('oltw_save_slot_1_v88') === null, 'Primary slot key must be null');
    assert(getStorage().getItem('oltw_save_slot_1_backup_v88') === null, 'Backup slot key must be null');
    assert(getStorage().getItem('oltw_active_save_v1') === null, 'Legacy key must remain null');

    const inspected = Phase88SaveAndSettingsEngine.inspectSlot(1);
    assert(inspected.status === 'EMPTY', `Expected EMPTY, got ${inspected.status}`);
    assert(inspected.metadata === null && inspected.gameState === null, 'Slot 1 metadata & state must be null');
  });

  // TEST 02: Delete Slot 1 + Simulated Page Reload (No Resurrection)
  runTest('TEST 02', 'Delete Slot 1 + Simulated Reload Does Not Resurrect Save', () => {
    const created = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'hunter', 22001, 'คิมจินอู');
    assert(created.success, 'Failed to create Slot 1');
    const delRes = Phase88SaveAndSettingsEngine.deleteSlotTransaction(1);
    assert(delRes.success, 'Failed to delete Slot 1');

    // Simulate full browser reload: clear in-memory session tokens, re-run startup migration & slot inspection
    Phase88SaveAndSettingsEngine.invalidateAllSessions();
    const mig = Phase88SaveAndSettingsEngine.migrateLegacySingleSaveToSlot1();
    assert(mig.migrated === false, 'Migration must NOT run after delete');

    const slots = Phase88SaveAndSettingsEngine.getAllSaveSlots();
    assert(slots[0].status === 'EMPTY', `Slot 1 resurrected after reload: ${slots[0].status}`);
    assert(slots[0].gameState === null, 'Slot 1 gameState must stay null after reload');
  });

  // TEST 03: Delete Slot 1 + Immediately Create New Life in Slot 1
  runTest('TEST 03', 'Delete Slot 1 -> Create New Life Immediately Has Clean Identity', () => {
    const oldRes = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 33001, 'ลูคัสเก่า');
    assert(oldRes.success && oldRes.record?.gameState && oldRes.commitToken, 'Create old life failed');
    const agedOld = advanceMonthsHelper(oldRes.record.gameState, 18);
    agedOld.character.stats.money = 999999;
    const savedOld = Phase88SaveAndSettingsEngine.saveToSlotWithResult(1, agedOld, {
      commitToken: oldRes.commitToken
    });
    assert(savedOld.success, 'Save aged old life failed');
    const oldLifeId = savedOld.record!.lifeId!;
    const oldWorldId = savedOld.record!.worldId!;
    const oldSeed = savedOld.record!.gameState!.seed;

    assert(Phase88SaveAndSettingsEngine.deleteSlotTransaction(1).success, 'Delete failed');

    const newRes = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', undefined, 'เซเรน่าใหม่');
    assert(newRes.success && newRes.record?.gameState, 'Create new life failed');
    const newState = newRes.record.gameState;
    assert(newRes.record.lifeId !== oldLifeId, 'New life must have unique lifeId');
    assert(newRes.record.worldId !== oldWorldId, 'New life must have unique worldId');
    assert(newState.seed !== oldSeed, 'New life must have fresh seed');
    assert(newState.character.name === 'เซเรน่าใหม่', 'New life must use new character name');
    assert(newState.character.ageMonths === 0, `New life must start at ageMonths=0, got ${newState.character.ageMonths}`);
    assert(newState.character.stats.money < 999999, 'Old money must not leak into new life');
    assert(newState.tick === 0, 'New life tick must be 0');
  });

  // TEST 04: Delete -> Create New Life -> Simulated Reload Keeps New Life
  runTest('TEST 04', 'Delete -> Create New Life -> Reload Loads New Life Only', () => {
    const oldRes = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 44001, 'ตัวเก่า');
    assert(oldRes.success, 'Old life creation failed');
    assert(Phase88SaveAndSettingsEngine.deleteSlotTransaction(1).success, 'Delete failed');

    const newRes = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'hunter', 44002, 'ตัวใหม่เอี่ยม');
    assert(newRes.success && newRes.record?.lifeId, 'New life creation failed');
    const expectedLifeId = newRes.record.lifeId;

    // Simulate reload
    Phase88SaveAndSettingsEngine.invalidateAllSessions();
    const loaded = Phase88SaveAndSettingsEngine.loadSlot(1);
    assert(loaded.success && loaded.record.gameState, 'Reload loadSlot(1) failed');
    assert(loaded.record.lifeId === expectedLifeId, 'Reloaded lifeId mismatch');
    assert(loaded.record.gameState.character.name === 'ตัวใหม่เอี่ยม', 'Reloaded wrong character');
    assert(loaded.record.gameState.character.world === 'hunter', 'Reloaded wrong world');
  });

  // TEST 05: Auto Play x10 + Delete Slot + Stale Delayed Auto Save Callback Rejected
  runTest('TEST 05', 'Auto Play x10 + Delete Slot + Delayed Stale Auto Save Blocked', () => {
    const created = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 55001, 'เร็นสปีดสิบ');
    assert(created.success && created.record?.gameState && created.commitToken, 'Create failed');
    const staleToken = { ...created.commitToken };
    const staleState = advanceMonthsHelper(created.record.gameState, 6);
    staleState.speedMultiplier = 10;
    staleState.playbackMode = 'RUNNING';

    // Player deletes Slot 1 while Auto x10 was running
    const delRes = Phase88SaveAndSettingsEngine.deleteSlotTransaction(1);
    assert(delRes.success, 'Delete failed');

    // Delayed Auto Save callback arrives from old timer/closure
    const staleSaveRes = Phase88SaveAndSettingsEngine.saveToSlotWithResult(1, staleState, {
      commitToken: staleToken,
      isAutoSave: true
    });
    assert(staleSaveRes.success === false, 'Stale auto-save after delete MUST fail');
    assert(staleSaveRes.rejectedStale === true, 'Stale auto-save must be flagged rejectedStale');
    assert(
      staleSaveRes.errorCode === 'SLOT_DELETED' || staleSaveRes.errorCode === 'STALE_GENERATION',
      `Unexpected errorCode: ${staleSaveRes.errorCode}`
    );

    const slotAfter = Phase88SaveAndSettingsEngine.inspectSlot(1);
    assert(slotAfter.status === 'EMPTY', `Deleted slot was resurrected by stale auto-save: ${slotAfter.status}`);
  });

  // TEST 06: Auto Play x10 + Overwrite With New Life + Stale Auto Save From Old Life Rejected
  runTest('TEST 06', 'Overwrite Slot + Delayed Old-Life Auto Save Blocked', () => {
    const life1 = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 66001, 'ชีวิตหนึ่ง');
    assert(life1.success && life1.record?.gameState && life1.commitToken, 'Life 1 failed');
    const oldToken = { ...life1.commitToken };
    const oldState = advanceMonthsHelper(life1.record.gameState, 12);

    const life2 = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'hunter', 66002, 'ชีวิตสอง');
    assert(life2.success && life2.record?.lifeId, 'Life 2 overwrite failed');

    // Delayed auto-save from Life 1 tries to write to Slot 1
    const staleAttempt = Phase88SaveAndSettingsEngine.saveToSlotWithResult(1, oldState, {
      commitToken: oldToken,
      isAutoSave: true
    });
    assert(staleAttempt.success === false && staleAttempt.rejectedStale === true, 'Old-life save must be rejected');

    const slot1 = Phase88SaveAndSettingsEngine.inspectSlot(1);
    assert(slot1.lifeId === life2.record.lifeId, 'Life 2 was overwritten by stale Life 1 save!');
    assert(slot1.metadata?.characterName === 'ชีวิตสอง', 'Character name corrupted by stale save');
  });

  // TEST 07: 3-Slot Isolation (Delete Slot 1 Does Not Affect Slot 2 or Slot 3)
  runTest('TEST 07', '3-Slot Isolation: Deleting Slot 1 Preserves Slots 2 and 3', () => {
    const s1 = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 71001, 'สล็อตหนึ่ง');
    const s2 = Phase88SaveAndSettingsEngine.createNewLifeInSlot(2, 'hunter', 72002, 'สล็อตสอง');
    const s3 = Phase88SaveAndSettingsEngine.createNewLifeInSlot(3, 'isekai', 73003, 'สล็อตสาม');
    assert(s1.success && s2.success && s3.success, 'Creating 3 slots failed');

    assert(Phase88SaveAndSettingsEngine.deleteSlotTransaction(1).success, 'Delete Slot 1 failed');

    const all = Phase88SaveAndSettingsEngine.getAllSaveSlots();
    assert(all[0].status === 'EMPTY', 'Slot 1 must be EMPTY');
    assert(all[1].status === 'ACTIVE' && all[1].lifeId === s2.record!.lifeId, 'Slot 2 must stay intact');
    assert(all[1].metadata?.characterName === 'สล็อตสอง', 'Slot 2 character changed');
    assert(all[2].status === 'ACTIVE' && all[2].lifeId === s3.record!.lifeId, 'Slot 3 must stay intact');
    assert(all[2].metadata?.characterName === 'สล็อตสาม', 'Slot 3 character changed');
  });

  // TEST 08: Continue Game Fallback After Deleting Latest Slot
  runTest('TEST 08', 'Continue Game Automatically Falls Back When Latest Slot Is Deleted', () => {
    const s1 = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 81001, 'ตัวแรก');
    assert(s1.success && s1.record?.metadata, 'Create Slot 1 failed');
    // Set Slot 1 updatedAt slightly earlier to guarantee deterministic recency ordering
    const raw1 = JSON.parse(getStorage().getItem('oltw_save_slot_1_v88')!);
    raw1.metadata.updatedAt = Date.now() - 5000;
    getStorage().setItem('oltw_save_slot_1_v88', JSON.stringify(raw1));

    const s2 = Phase88SaveAndSettingsEngine.createNewLifeInSlot(2, 'hunter', 82002, 'ตัวล่าสุด');
    assert(s2.success, 'Create Slot 2 failed');

    const latestBefore = Phase88SaveAndSettingsEngine.getLatestContinuableSlot();
    assert(latestBefore?.slotId === 2, `Expected Slot 2 as latest, got ${latestBefore?.slotId}`);

    assert(Phase88SaveAndSettingsEngine.deleteSlotTransaction(2).success, 'Delete Slot 2 failed');
    const latestFallback = Phase88SaveAndSettingsEngine.getLatestContinuableSlot();
    assert(latestFallback?.slotId === 1, `Expected fallback to Slot 1, got ${latestFallback?.slotId}`);

    assert(Phase88SaveAndSettingsEngine.deleteSlotTransaction(1).success, 'Delete Slot 1 failed');
    const latestNone = Phase88SaveAndSettingsEngine.getLatestContinuableSlot();
    assert(latestNone === null, 'Expected null when all active slots deleted');
  });

  // TEST 09: Safe Overwrite Active Slot
  runTest('TEST 09', 'Safe Overwrite Active Slot Updates Generation, Metadata & Backup Atomically', () => {
    const first = Phase88SaveAndSettingsEngine.createNewLifeInSlot(2, 'isekai', 91001, 'อัศวินเก่า');
    assert(first.success && first.record?.slotGeneration, 'Create first life failed');
    const firstGen = first.record.slotGeneration;
    const firstLifeId = first.record.lifeId;

    const second = Phase88SaveAndSettingsEngine.createNewLifeInSlot(2, 'hunter', 91002, 'ฮันเตอร์ใหม่');
    assert(second.success && second.record?.slotGeneration, 'Overwrite failed');
    assert(second.record.slotGeneration > firstGen, 'Generation must increment on overwrite');
    assert(second.record.lifeId !== firstLifeId, 'Life ID must change on overwrite');
    assert(second.record.metadata?.characterName === 'ฮันเตอร์ใหม่', 'Metadata must reflect new life');
    assert(second.record.metadata?.worldType === 'hunter', 'World type must update');

    const backupRaw = getStorage().getItem('oltw_save_slot_2_backup_v88');
    assert(backupRaw && backupRaw.includes('ฮันเตอร์ใหม่'), 'Backup must be updated to new life on overwrite');
  });

  // TEST 10: Overwrite Rollback on World Generator Error (Old Save Preserved)
  runTest('TEST 10', 'World Generator Failure During Overwrite Preserves Existing Save 100%', () => {
    const orig = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 10101, 'เซฟเดิมห้ามหาย');
    assert(orig.success && orig.record?.lifeId, 'Create original save failed');

    const failedOverwrite = Phase88SaveAndSettingsEngine.createNewLifeInSlot(
      1,
      'hunter',
      10102,
      'เซฟพัง',
      undefined,
      undefined,
      {
        generateStateOverride: () => {
          throw new Error('Simulated world generator crash');
        }
      }
    );

    assert(failedOverwrite.success === false, 'Overwrite must report failure');
    assert(Boolean(failedOverwrite.error), 'Failure must provide user-facing error message');

    const after = Phase88SaveAndSettingsEngine.inspectSlot(1);
    assert(after.status === 'ACTIVE', 'Original slot must stay ACTIVE');
    assert(after.lifeId === orig.record.lifeId, 'Original lifeId must be preserved');
    assert(after.metadata?.characterName === 'เซฟเดิมห้ามหาย', 'Original character must be untouched');
  });

  // TEST 11: Storage QuotaExceededError Handling & Rollback
  runTest('TEST 11', 'Storage QuotaExceededError Reports Honest Error & Rolls Back Overwrite', () => {
    const orig = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 11101, 'เซฟปลอดภัย');
    assert(orig.success && orig.record?.lifeId && orig.commitToken, 'Create original save failed');

    // 11A: Quota error during normal save returns real errorCode & Thai message
    mockStorage.throwOnSetItemKeyPattern = /^oltw_save_slot_1_v88$/;
    const saveErr = Phase88SaveAndSettingsEngine.saveToSlotWithResult(1, orig.record.gameState!, {
      commitToken: orig.commitToken
    });
    assert(saveErr.success === false, 'Save must fail under QuotaExceededError');
    assert(saveErr.errorCode === 'STORAGE_QUOTA_EXCEEDED', `Expected STORAGE_QUOTA_EXCEEDED, got ${saveErr.errorCode}`);
    assert(Boolean(saveErr.error && saveErr.error.includes('เต็ม')), 'Must provide clear Thai quota error');

    // 11B: Quota error during New Life overwrite preserves original Slot 1 completely
    mockStorage.throwOnSetItemKeyPattern = null;
    const overwriteErr = Phase88SaveAndSettingsEngine.createNewLifeInSlot(
      1,
      'hunter',
      11102,
      'ชีวิตที่เขียนไม่ลง',
      undefined,
      undefined,
      { simulateStorageError: true }
    );
    assert(overwriteErr.success === false, 'Overwrite must fail on storage error');
    assert(overwriteErr.errorCode === 'STORAGE_QUOTA_EXCEEDED', 'Expected STORAGE_QUOTA_EXCEEDED');

    const after = Phase88SaveAndSettingsEngine.inspectSlot(1);
    assert(after.status === 'ACTIVE' && after.lifeId === orig.record.lifeId, 'Original save must survive failed overwrite');
  });

  // TEST 12: Backup Recovery Must NEVER Resurrect Intentionally Deleted Save
  runTest('TEST 12', 'Backup Recovery Refuses Intentionally Deleted Slot (While Real Corruption Recovers)', () => {
    // Part A: Intentional delete -> stray backup injected -> MUST NOT recover
    const s1 = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 12101, 'ผู้ถูกลบ');
    assert(s1.success, 'Create Slot 1 failed');
    const capturedBackup = getStorage().getItem('oltw_save_slot_1_backup_v88')!;
    assert(Boolean(capturedBackup), 'Backup should exist before delete');

    assert(Phase88SaveAndSettingsEngine.deleteSlotTransaction(1).success, 'Delete failed');
    // Inject stray backup simulating partial browser write or stale cache
    getStorage().setItem('oltw_save_slot_1_backup_v88', capturedBackup);

    const recDeleted = Phase88SaveAndSettingsEngine.recoverCorruptedSlotFromBackup(1);
    assert(recDeleted.recovered === false, 'Backup recovery MUST refuse intentionally deleted slot');
    assert(getStorage().getItem('oltw_save_slot_1_backup_v88') === null, 'Stray backup must be purged');
    assert(Phase88SaveAndSettingsEngine.inspectSlot(1).status === 'EMPTY', 'Slot 1 must stay EMPTY');

    // Part B: Real corruption on non-deleted Slot 2 -> SHOULD recover from valid backup
    const s2 = Phase88SaveAndSettingsEngine.createNewLifeInSlot(2, 'hunter', 12202, 'ผู้เสียหายจริง');
    assert(s2.success, 'Create Slot 2 failed');
    getStorage().setItem('oltw_save_slot_2_v88', '{corrupted_json');
    assert(Phase88SaveAndSettingsEngine.inspectSlot(2).status === 'CORRUPTED', 'Slot 2 should detect CORRUPTED');

    const recReal = Phase88SaveAndSettingsEngine.recoverCorruptedSlotFromBackup(2);
    assert(recReal.recovered === true, `Expected genuine backup recovery to succeed: ${recReal.message}`);
    assert(Phase88SaveAndSettingsEngine.inspectSlot(2).metadata?.characterName === 'ผู้เสียหายจริง', 'Recovered wrong character');
  });

  // TEST 13: Legacy Migration Runs Once Only & NEVER Resurrects Deleted Slot 1
  runTest('TEST 13', 'Legacy Migration One-Time Only & Never Resurrects Deleted Save', () => {
    // Reset migration flag to simulate pre-v88 browser
    mockStorage.removeItem('oltw_v88_single_save_migrated');
    const eng = new GameEngine();
    const legacyState = eng.createNewLifeState('isekai', 13101, 'ผู้เล่นรุ่นเก่า');
    mockStorage.setItem('oltw_active_save_v1', JSON.stringify(legacyState));

    const firstMig = Phase88SaveAndSettingsEngine.migrateLegacySingleSaveToSlot1();
    assert(firstMig.migrated === true && firstMig.targetSlotId === 1, 'First one-time migration must succeed into Slot 1');
    assert(mockStorage.getItem('oltw_active_save_v1') === null, 'Legacy key must be removed after migration');

    // Player deletes Slot 1
    assert(Phase88SaveAndSettingsEngine.deleteSlotTransaction(1).success, 'Delete Slot 1 failed');

    // Even if a stray legacy key somehow existed later, migration MUST NOT run again
    mockStorage.setItem('oltw_active_save_v1', JSON.stringify(legacyState));
    const secondMig = Phase88SaveAndSettingsEngine.migrateLegacySingleSaveToSlot1();
    assert(secondMig.migrated === false, 'Migration MUST NOT run a second time');
    assert(Phase88SaveAndSettingsEngine.inspectSlot(1).status === 'EMPTY', 'Slot 1 must stay EMPTY');
  });

  // TEST 14: Deleting Corrupted Slot Cleans Slot & Allows Fresh New Life
  runTest('TEST 14', 'Deleting Corrupted Slot Transitions Cleanly to EMPTY & Allows New Life', () => {
    mockStorage.setItem('oltw_save_slot_3_v88', '{{invalid-json');
    mockStorage.setItem('oltw_save_slot_3_backup_v88', '{{invalid-backup');
    assert(Phase88SaveAndSettingsEngine.inspectSlot(3).status === 'CORRUPTED', 'Slot 3 should be CORRUPTED');

    const delRes = Phase88SaveAndSettingsEngine.deleteSlotTransaction(3);
    assert(delRes.success === true, 'Delete corrupted slot must succeed');
    assert(Phase88SaveAndSettingsEngine.inspectSlot(3).status === 'EMPTY', 'Slot 3 must become EMPTY');

    const fresh = Phase88SaveAndSettingsEngine.createNewLifeInSlot(3, 'hunter', 14303, 'ชีวิตใหม่หลังซ่อม');
    assert(fresh.success && fresh.record?.status === 'ACTIVE', 'New life in cleaned Slot 3 must succeed');
  });

  // TEST 15: Deleting Completed (Deceased) Slot Preserves Global Legacy Archive
  runTest('TEST 15', 'Deleting Completed/Deceased Slot Preserves Legacy Archive Record', () => {
    const created = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 15101, 'วีรชนผู้ล่วงลับ');
    assert(created.success && created.record?.gameState && created.commitToken, 'Create failed');
    const deadState = structuredClone(created.record.gameState);
    deadState.character.alive = false;
    deadState.status = 'DEAD';
    deadState.character.ageMonths = 720;

    const savedDead = Phase88SaveAndSettingsEngine.saveToSlotWithResult(1, deadState, {
      commitToken: created.commitToken
    });
    assert(savedDead.success && savedDead.record?.status === 'COMPLETED', 'Expected COMPLETED slot');

    const archiveBefore = Phase88SaveAndSettingsEngine.getLegacyArchiveList();
    assert(archiveBefore.some((a) => a.characterName === 'วีรชนผู้ล่วงลับ'), 'Deceased life must be in Legacy Archive');

    assert(Phase88SaveAndSettingsEngine.deleteSlotTransaction(1).success, 'Delete COMPLETED slot failed');
    assert(Phase88SaveAndSettingsEngine.inspectSlot(1).status === 'EMPTY', 'Slot 1 must be EMPTY');

    const archiveAfter = Phase88SaveAndSettingsEngine.getLegacyArchiveList();
    assert(archiveAfter.some((a) => a.characterName === 'วีรชนผู้ล่วงลับ'), 'Legacy Archive must survive slot deletion');
  });

  // TEST 16: Rapid Double-Click / Concurrent Slot Lock Protection
  runTest('TEST 16', 'Concurrent Slot Lock Rejects Duplicate Delete/Create/Save Requests', () => {
    const created = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 16101, 'ผู้ทดสอบล็อก');
    assert(created.success && created.record?.gameState && created.commitToken, 'Create failed');

    // Simulate an in-flight DELETING lock inside the Save Manager
    const locksRef = (
      Phase88SaveAndSettingsEngine as unknown as {
        slotLocks: Record<SaveSlotId, string | null>;
      }
    ).slotLocks;
    locksRef[1] = 'DELETING';
    try {
      const dupDel = Phase88SaveAndSettingsEngine.deleteSlotTransaction(1);
      assert(dupDel.success === false && dupDel.errorCode === 'SLOT_BUSY', 'Duplicate delete while DELETING must be rejected');

      const dupCreate = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'hunter');
      assert(dupCreate.success === false && dupCreate.errorCode === 'SLOT_BUSY', 'Create while DELETING must be rejected');

      const dupSave = Phase88SaveAndSettingsEngine.saveToSlotWithResult(1, created.record.gameState, {
        commitToken: created.commitToken,
        isAutoSave: true
      });
      assert(dupSave.success === false && dupSave.rejectedStale === true, 'Auto-save while DELETING must be rejected');
    } finally {
      locksRef[1] = null;
    }
  });

  // TEST 17: World Switch Clean Reset (Isekai -> Hunter & Hunter -> Isekai)
  runTest('TEST 17', 'World Switch (Isekai <-> Hunter) Leaks Zero World Flags, Prologue, or NPCs', () => {
    const isekai = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 17101, 'นักเวทต่างโลก');
    assert(isekai.success && isekai.record?.gameState && isekai.commitToken, 'Isekai create failed');
    assert(isekai.record.gameState.isekaiPrologueActive === true, 'Isekai should start with prologue active');
    const taggedIsekaiState = structuredClone(isekai.record.gameState);
    if (taggedIsekaiState.npcs.length > 0) {
      taggedIsekaiState.npcs[0].id = 'npc_unique_old_isekai_999';
      taggedIsekaiState.npcs[0].name = 'บิดาต่างโลกเก่า_999';
    }
    Phase88SaveAndSettingsEngine.saveToSlotWithResult(1, taggedIsekaiState, {
      commitToken: isekai.commitToken
    });

    assert(Phase88SaveAndSettingsEngine.deleteSlotTransaction(1).success, 'Delete failed');

    const hunter = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'hunter', 17102, 'เด็กยุคใหม่');
    assert(hunter.success && hunter.record?.gameState, 'Hunter create failed');
    const hState = hunter.record.gameState;
    assert(hState.character.world === 'hunter', 'Expected hunter world');
    assert(hState.worldId !== isekai.record.worldId, 'World ID must be newly generated for Hunter world');
    assert(hState.isekaiPrologueActive === false, 'Isekai prologue must NOT leak into Hunter world');
    assert(hState.world.firstGateOpened === false, 'Hunter world must start pre-First-Gate');
    assert(hState.character.awakened === false, 'Hunter newborn must not be awakened');
    assert(
      !hState.npcs.some((n) => n.id === 'npc_unique_old_isekai_999' || n.name === 'บิดาต่างโลกเก่า_999'),
      'Old Isekai NPC leaked into Hunter world'
    );
  });

  // TEST 18: Pending Choice Event & Modal State Full Reset
  runTest('TEST 18', 'Runtime State Reset Clears Pending Choice Event & Outcome Banner', () => {
    const created = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 18101, 'ตัวเลือกค้าง');
    assert(created.success && created.record?.gameState, 'Create failed');

    const eng = new GameEngine(created.record.gameState);
    const st = eng.getState();
    st.pendingEvent = {
      instanceId: 'inst_test_pending',
      eventId: 'evt_test_pending',
      title: 'เหตุการณ์ค้างอยู่',
      renderedDescription: 'ทดสอบ',
      category: 'family',
      choices: []
    };
    st.lastOutcomeBanner = {
      title: 'ผลลัพธ์ค้าง',
      text: 'ทดสอบ',
      riskLevel: 'LIKELY',
      succeeded: true,
      deltas: []
    };
    st.playbackMode = 'PAUSED_BY_CHOICE';

    // Dispose runtime state on delete
    const blank = eng.resetToBlankTitleState();
    assert(blank.pendingEvent === null, 'pendingEvent must be null after reset');
    assert(blank.lastOutcomeBanner === null, 'lastOutcomeBanner must be null after reset');
    assert(blank.playbackMode === 'MANUAL', 'playbackMode must reset to MANUAL');

    assert(Phase88SaveAndSettingsEngine.deleteSlotTransaction(1).success, 'Delete failed');
    const fresh = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'hunter', 18102, 'ชีวิตสะอาด');
    assert(fresh.success && fresh.record?.gameState, 'Fresh life failed');
    assert(fresh.record.gameState.pendingEvent === null, 'New life must have null pendingEvent');
    assert(fresh.record.gameState.lastOutcomeBanner === null, 'New life must have null lastOutcomeBanner');
  });

  // TEST 19: Starting Age = 0 Years Month 1 & Clean Default Speed (No x10 Leak)
  runTest('TEST 19', 'New Life Starts Exactly at 0 Years Month 1 With Global Default Speed', () => {
    const settings = Phase88SaveAndSettingsEngine.saveGlobalSettings({
      ...Phase88SaveAndSettingsEngine.getDefaultGlobalSettings(),
      defaultSpeed: 2
    });

    for (const worldType of ['isekai', 'hunter'] as const) {
      const slotId: SaveSlotId = worldType === 'isekai' ? 1 : 2;
      const res = Phase88SaveAndSettingsEngine.createNewLifeInSlot(slotId, worldType, undefined, undefined, undefined, settings);
      assert(res.success && res.record?.gameState && res.record.metadata, `Create ${worldType} failed`);
      const st = res.record.gameState;
      assert(st.character.ageMonths === 0, `${worldType}: ageMonths must be 0, got ${st.character.ageMonths}`);
      assert(TimeEngine.getAgeYears(st.character.ageMonths) === 0, `${worldType}: ageYears must be 0`);
      assert(TimeEngine.getDisplayMonth(st.character.ageMonths) === 1, `${worldType}: display month must be 1`);
      assert(res.record.metadata.ageYears === 0 && res.record.metadata.ageMonths === 1, `${worldType}: metadata age mismatch`);
      assert(st.speedMultiplier === 2, `${worldType}: expected defaultSpeed=2, got ${st.speedMultiplier}`);
    }
  });

  // TEST 20: Multi-Tab Session Conflict Protection
  runTest('TEST 20', 'Multi-Tab Safety: Superseded Tab A Cannot Overwrite Tab B Delete or New Life', () => {
    const tabACreate = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 20101, 'แท็บเอ');
    assert(tabACreate.success && tabACreate.record?.gameState && tabACreate.commitToken, 'Tab A create failed');
    const tabAToken = { ...tabACreate.commitToken };
    const tabAState = advanceMonthsHelper(tabACreate.record.gameState, 5);

    // Tab B loads Slot 1 -> issues a new sessionId in persistent registry
    const tabBLoad = Phase88SaveAndSettingsEngine.loadSlot(1);
    assert(tabBLoad.success && tabBLoad.commitToken, 'Tab B load failed');
    assert(tabBLoad.commitToken.sessionId !== tabAToken.sessionId, 'Tab B load must issue a new sessionId');

    // Tab A's token is now superseded
    const checkA = Phase88SaveAndSettingsEngine.isSessionTokenCurrent(tabAToken);
    assert(checkA.valid === false && checkA.reasonCode === 'SESSION_SUPERSEDED', `Expected SESSION_SUPERSEDED, got ${checkA.reasonCode}`);

    const tabASave = Phase88SaveAndSettingsEngine.saveToSlotWithResult(1, tabAState, {
      commitToken: tabAToken,
      isAutoSave: true
    });
    assert(tabASave.success === false && tabASave.rejectedStale === true, 'Tab A stale save must be rejected');

    // Tab B deletes Slot 1 -> Tab A manual save also rejected
    assert(Phase88SaveAndSettingsEngine.deleteSlotTransaction(1).success, 'Tab B delete failed');
    const tabAManual = Phase88SaveAndSettingsEngine.saveToSlotWithResult(1, tabAState, {
      commitToken: tabAToken,
      isAutoSave: false
    });
    assert(tabAManual.success === false && tabAManual.rejectedStale === true, 'Tab A manual save after Tab B delete must be rejected');
    assert(Phase88SaveAndSettingsEngine.inspectSlot(1).status === 'EMPTY', 'Slot 1 must remain EMPTY');
  });

  // TEST 21: Cancelled World Genesis Operation Token Guard
  runTest('TEST 21', 'Cancelled World Genesis Callback Does Not Commit or Overwrite Slot', () => {
    const existing = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 21101, 'เซฟเดิมก่อนยกเลิก');
    assert(existing.success && existing.record?.lifeId, 'Initial Slot 1 failed');

    let currentOpToken = 10;
    const staleOpToken = 10;
    // User cancels genesis before commit -> currentOpToken increments to 11
    currentOpToken = 11;

    const cancelledRes = Phase88SaveAndSettingsEngine.createNewLifeInSlot(
      1,
      'hunter',
      21102,
      'เซฟที่ถูกยกเลิก',
      undefined,
      undefined,
      {
        operationToken: staleOpToken,
        getCurrentOperationToken: () => currentOpToken
      }
    );

    assert(cancelledRes.success === false, 'Cancelled genesis must not succeed');
    assert(cancelledRes.errorCode === 'OPERATION_CANCELLED', `Expected OPERATION_CANCELLED, got ${cancelledRes.errorCode}`);

    const slot1 = Phase88SaveAndSettingsEngine.inspectSlot(1);
    assert(slot1.lifeId === existing.record.lifeId, 'Cancelled genesis must not overwrite existing slot');
    assert(slot1.metadata?.characterName === 'เซฟเดิมก่อนยกเลิก', 'Existing character corrupted');
  });

  // TEST 22: Global Settings, Legacy Archive & Diagnostic Logs Preserved Across Slot Deletes
  runTest('TEST 22', 'Global Settings & Legacy Archive Survive All Slot Deletes + Diagnostics Recorded', () => {
    const customSettings = Phase88SaveAndSettingsEngine.saveGlobalSettings({
      ...Phase88SaveAndSettingsEngine.getDefaultGlobalSettings(),
      defaultSpeed: 6,
      fontSize: 'large',
      themeMode: 'hunter',
      autoSaveIntervalMonths: 6
    });
    assert(customSettings.defaultSpeed === 6, 'Settings save failed');

    // Create 3 lives, mark Slot 1 dead so Legacy Archive has an entry, then delete all 3 slots individually
    const s1 = Phase88SaveAndSettingsEngine.createNewLifeInSlot(1, 'isekai', 22101, 'บันทึกตำนาน');
    assert(s1.success && s1.record?.gameState && s1.commitToken, 'Create Slot 1 failed');
    const dead1 = structuredClone(s1.record.gameState);
    dead1.character.alive = false;
    dead1.status = 'DEAD';
    Phase88SaveAndSettingsEngine.saveToSlotWithResult(1, dead1, { commitToken: s1.commitToken });

    Phase88SaveAndSettingsEngine.createNewLifeInSlot(2, 'hunter', 22202, 'ช่องสอง');
    Phase88SaveAndSettingsEngine.createNewLifeInSlot(3, 'isekai', 22303, 'ช่องสาม');

    assert(Phase88SaveAndSettingsEngine.deleteSlotTransaction(1).success, 'Delete 1 failed');
    assert(Phase88SaveAndSettingsEngine.deleteSlotTransaction(2).success, 'Delete 2 failed');
    assert(Phase88SaveAndSettingsEngine.deleteSlotTransaction(3).success, 'Delete 3 failed');

    // Global settings & legacy archive must be 100% preserved (no localStorage.clear!)
    const loadedSettings = Phase88SaveAndSettingsEngine.loadGlobalSettings();
    assert(
      loadedSettings.defaultSpeed === 6 &&
        loadedSettings.fontSize === 'large' &&
        loadedSettings.themeMode === 'hunter' &&
        loadedSettings.autoSaveIntervalMonths === 6,
      'Global settings were altered or wiped by slot deletion!'
    );

    const archive = Phase88SaveAndSettingsEngine.getLegacyArchiveList();
    assert(archive.some((entry) => entry.characterName === 'บันทึกตำนาน'), 'Legacy Archive was wiped by slot deletion!');

    const logs = Phase88SaveAndSettingsEngine.getDiagnosticLogs();
    assert(logs.some((l) => l.operationType === 'CREATE_NEW_LIFE' && l.status === 'SUCCESS'), 'Missing CREATE_NEW_LIFE log');
    assert(logs.some((l) => l.operationType === 'DELETE' && l.status === 'SUCCESS'), 'Missing DELETE log');
  });

  const passedCount = results.filter((r) => r.passed).length;
  return {
    passedCount,
    totalCount: results.length,
    results
  };
}

// Allow direct execution via `npx tsx src/tests/phase931SaveSystemTests.ts`
const isDirectRun =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  process.argv[1].includes('phase931SaveSystemTests');

if (isDirectRun) {
  const summary = runPhase931SaveSystemTests();
  for (const r of summary.results) {
    console.log(`[${r.passed ? 'PASS' : 'FAIL'}] ${r.id}: ${r.name}${r.passed ? '' : ` -> ${r.detail}`}`);
  }
  console.log(`\nPHASE 9.3.1 SAVE SYSTEM REGRESSION SUITE: ${summary.passedCount}/${summary.totalCount} PASSED`);
  if (summary.passedCount !== summary.totalCount) {
    process.exit(1);
  }
}
