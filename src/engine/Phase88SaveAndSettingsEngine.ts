import {
  CrossTabSaveEvent,
  FeedbackBugReportPayload,
  FeedbackReportCategory,
  GameState,
  Gender,
  GlobalGameSettings,
  LegacyArchiveRecord,
  RankTier,
  SaveCommitToken,
  SaveDiagnosticLogEntry,
  SaveDiagnosticOperationType,
  SaveMetadata,
  SaveOperationResult,
  SaveSlotId,
  SaveSlotRecord,
  SaveSlotStatus,
  SlotRegistryEntry,
  WorldType
} from '../types/game';
import { GameEngine, GAME_SAVE_VERSION } from './GameEngine';
import { DeathEngine } from './DeathEngine';
import { TimeEngine } from './TimeEngine';
import { Phase97FSaveAndPerformanceEngine } from './Phase97FSaveAndPerformanceEngine';
import { Phase103PerformanceEngine } from './Phase103PerformanceEngine';
import {
  extractGameStateFromEnvelope,
  serializeSlotEnvelopeForStorage
} from './SaveCompression';

export const PHASE_88_GAME_VERSION = '1.0.0';
export const OFFICIAL_RELEASE_VERSION = '1.0.0';
export const PHASE_88_BUILD_VERSION = '1.0.0-build.105';
export const PHASE_88_SAVE_SCHEMA_VERSION = '10.5.0';
export const PHASE_88_CONTENT_VERSION = '1.0.0-offline-thai';
export const PHASE_88_ASSET_CACHE_VERSION = '1.0.0-pwa-cache-v1';
export const TECHNICAL_RELEASE_STATUS = 'RELEASE_READY' as const;
export const HUMAN_PLAYTEST_STATUS = 'PENDING' as const;
export const PUBLICATION_STATUS = 'NOT_PUBLISHED' as const;
export const MAX_SAVE_IMPORT_BYTES = 2 * 1024 * 1024; // 2MB limit per Section 28

const SLOT_STORAGE_KEYS: Record<SaveSlotId, string> = {
  1: 'oltw_save_slot_1_v88',
  2: 'oltw_save_slot_2_v88',
  3: 'oltw_save_slot_3_v88'
};

const SLOT_BACKUP_KEYS: Record<SaveSlotId, string> = {
  1: 'oltw_save_slot_1_backup_v88',
  2: 'oltw_save_slot_2_backup_v88',
  3: 'oltw_save_slot_3_backup_v88'
};

const SLOT_PRE_MIGRATION_BACKUP_KEYS: Record<SaveSlotId, string> = {
  1: 'oltw_save_slot_1_premig_v105',
  2: 'oltw_save_slot_2_premig_v105',
  3: 'oltw_save_slot_3_premig_v105'
};

const SLOT_REGISTRY_KEY = 'oltw_slot_registry_v931';
const CROSS_TAB_CHANNEL_NAME = 'oltw_save_sync_v931';
const CROSS_TAB_STORAGE_SIGNAL_KEY = 'oltw_cross_tab_signal_v931';

const LEGACY_SINGLE_SAVE_KEY = 'oltw_active_save_v1';
const LEGACY_BACKUP_SAVE_KEY = 'oltw_backup_save_v1';
const LEGACY_MANUAL_SAVE_KEY = 'oltw_manual_save_v1';
const MIGRATION_FLAG_KEY = 'oltw_v88_single_save_migrated';
const GLOBAL_SETTINGS_KEY = 'oltw_global_settings_v88';
const GLOBAL_LEGACY_ARCHIVE_KEY = 'oltw_legacy_archive_v88';

export interface StoredSlotEnvelope {
  slotId: SaveSlotId;
  status: SaveSlotStatus;
  metadata: SaveMetadata;
  gameState: GameState;
}

export interface SlotImportPreviewResult {
  valid: boolean;
  error?: string;
  metadata?: SaveMetadata;
  migratedState?: GameState;
}

export interface SaveToSlotOptions {
  commitToken?: SaveCommitToken | null;
  isAutoSave?: boolean;
  allowNewLifeCreation?: boolean;
  forceNewGeneration?: boolean;
}

export interface CreateNewLifeOptions {
  /** Optional custom world generator hook (primarily for automated failure tests) */
  generateStateOverride?: () => GameState;
  /** Optional storage write failure simulator (primarily for automated failure tests) */
  simulateStorageError?: boolean;
  /** Optional async/operation token reference checked before commit */
  operationToken?: number;
  getCurrentOperationToken?: () => number;
}

const RANK_ORDER_SCORE: Record<RankTier, number> = {
  NONE: 0,
  F: 1,
  E: 2,
  D: 3,
  C: 4,
  B: 5,
  A: 6,
  S: 7,
  SS: 8,
  SSS: 9
};

const memoryStorageMap = new Map<string, string>();
const fallbackMemoryStorage: Storage = {
  get length() {
    return memoryStorageMap.size;
  },
  clear() {
    memoryStorageMap.clear();
  },
  getItem(key: string) {
    return memoryStorageMap.has(key) ? memoryStorageMap.get(key)! : null;
  },
  key(index: number) {
    return Array.from(memoryStorageMap.keys())[index] ?? null;
  },
  removeItem(key: string) {
    memoryStorageMap.delete(key);
  },
  setItem(key: string, value: string) {
    memoryStorageMap.set(key, String(value));
  }
};

export function getStorage(): Storage {
  try {
    if (
      typeof globalThis !== 'undefined' &&
      globalThis.localStorage &&
      typeof globalThis.localStorage.getItem === 'function'
    ) {
      return globalThis.localStorage;
    }
  } catch {
    // ignore
  }
  return fallbackMemoryStorage;
}

function deepClone<T>(obj: T): T {
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(obj);
    } catch {
      return JSON.parse(JSON.stringify(obj)) as T;
    }
  }
  return JSON.parse(JSON.stringify(obj)) as T;
}

function classifyStorageError(err: unknown): { code: string; userMessage: string; raw: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const name = err instanceof Error ? err.name : '';
  if (
    name === 'QuotaExceededError' ||
    name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    /quota|storage.*full|exceeded/i.test(raw)
  ) {
    return {
      code: 'STORAGE_QUOTA_EXCEEDED',
      userMessage: 'พื้นที่จัดเก็บข้อมูลของเบราว์เซอร์เต็ม กรุณาลบเซฟเก่าหรือส่งออกไฟล์เซฟก่อน',
      raw
    };
  }
  if (name === 'SecurityError' || /access.*denied|security|disabled/i.test(raw)) {
    return {
      code: 'STORAGE_UNAVAILABLE',
      userMessage: 'ไม่สามารถเข้าถึงพื้นที่จัดเก็บข้อมูลของเบราว์เซอร์ได้ กรุณาตรวจสอบสิทธิ์การจัดเก็บข้อมูล',
      raw
    };
  }
  return {
    code: 'STORAGE_ERROR',
    userMessage: 'เกิดข้อผิดพลาดในการเข้าถึงข้อมูลบันทึก กรุณาลองใหม่อีกครั้ง',
    raw
  };
}

export class Phase88SaveAndSettingsEngine {
  // ============================================================================
  // 0. PHASE 9.3.1 AUTHORITATIVE STATE MACHINE, LOCKS, REGISTRY & DIAGNOSTICS
  // ============================================================================
  private static readonly tabId: string = `tab_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 10)}`;

  /** Per-slot transient lock status prevents concurrent DELETING/SAVING/CREATING */
  private static slotLocks: Record<SaveSlotId, SaveSlotStatus | null> = {
    1: null,
    2: null,
    3: null
  };

  /** Active runtime session token per slot owned by this tab */
  private static activeSessionTokens: Record<SaveSlotId, SaveCommitToken | null> = {
    1: null,
    2: null,
    3: null
  };

  /** Monotonic per-tab diagnostic log (capped to latest 100 operations) */
  private static diagnosticLogs: SaveDiagnosticLogEntry[] = [];

  /** Optional BroadcastChannel for cross-tab coordination */
  private static broadcastChannel: BroadcastChannel | null = null;

  public static getTabId(): string {
    return this.tabId;
  }

  public static getSlotTransientStatus(slotId: SaveSlotId): SaveSlotStatus | null {
    return this.slotLocks[slotId];
  }

  public static isSlotLocked(slotId: SaveSlotId): boolean {
    return this.slotLocks[slotId] !== null;
  }

  public static getActiveSessionToken(slotId: SaveSlotId): SaveCommitToken | null {
    const token = this.activeSessionTokens[slotId];
    return token ? { ...token } : null;
  }

  public static invalidateSlotSession(slotId: SaveSlotId): void {
    this.activeSessionTokens[slotId] = null;
  }

  public static invalidateAllSessions(): void {
    this.activeSessionTokens[1] = null;
    this.activeSessionTokens[2] = null;
    this.activeSessionTokens[3] = null;
  }

  public static getDiagnosticLogs(): SaveDiagnosticLogEntry[] {
    return [...this.diagnosticLogs];
  }

  public static clearDiagnosticLogs(): void {
    this.diagnosticLogs = [];
  }

  private static recordDiagnostic(entry: Omit<SaveDiagnosticLogEntry, 'timestamp'>): void {
    this.diagnosticLogs.unshift({
      timestamp: new Date().toISOString(),
      ...entry
    });
    if (this.diagnosticLogs.length > 100) {
      this.diagnosticLogs.length = 100;
    }
  }

  private static getDefaultRegistryEntry(slotId: SaveSlotId): SlotRegistryEntry {
    return {
      slotId,
      slotGeneration: 0,
      saveRevision: 0,
      activeLifeId: null,
      activeWorldId: null,
      activeSessionId: null,
      deletedAt: null,
      deletedGeneration: null,
      updatedAt: 0
    };
  }

  private static readFullRegistry(): Record<SaveSlotId, SlotRegistryEntry> {
    const fallback: Record<SaveSlotId, SlotRegistryEntry> = {
      1: this.getDefaultRegistryEntry(1),
      2: this.getDefaultRegistryEntry(2),
      3: this.getDefaultRegistryEntry(3)
    };
    try {
      const raw = getStorage().getItem(SLOT_REGISTRY_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw) as Partial<Record<string, Partial<SlotRegistryEntry>>>;
      for (const s of [1, 2, 3] as SaveSlotId[]) {
        const item = parsed?.[String(s)];
        if (item && typeof item === 'object') {
          fallback[s] = {
            slotId: s,
            slotGeneration: typeof item.slotGeneration === 'number' ? item.slotGeneration : 0,
            saveRevision: typeof item.saveRevision === 'number' ? item.saveRevision : 0,
            activeLifeId: typeof item.activeLifeId === 'string' ? item.activeLifeId : null,
            activeWorldId: typeof item.activeWorldId === 'string' ? item.activeWorldId : null,
            activeSessionId: typeof item.activeSessionId === 'string' ? item.activeSessionId : null,
            deletedAt: typeof item.deletedAt === 'number' ? item.deletedAt : null,
            deletedGeneration:
              typeof item.deletedGeneration === 'number' ? item.deletedGeneration : null,
            updatedAt: typeof item.updatedAt === 'number' ? item.updatedAt : 0
          };
        }
      }
    } catch {
      // Return clean defaults if registry JSON is unreadable
    }
    return fallback;
  }

  public static getSlotRegistryEntry(slotId: SaveSlotId): SlotRegistryEntry {
    return { ...this.readFullRegistry()[slotId] };
  }

  private static writeSlotRegistryEntry(entry: SlotRegistryEntry): void {
    const reg = this.readFullRegistry();
    reg[entry.slotId] = {
      ...entry,
      updatedAt: Date.now()
    };
    getStorage().setItem(SLOT_REGISTRY_KEY, JSON.stringify(reg));
  }

  private static getOrCreateBroadcastChannel(): BroadcastChannel | null {
    if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return null;
    if (!this.broadcastChannel) {
      try {
        this.broadcastChannel = new BroadcastChannel(CROSS_TAB_CHANNEL_NAME);
        const maybeNodeChannel = this.broadcastChannel as unknown as { unref?: () => void };
        if (typeof maybeNodeChannel.unref === 'function') {
          maybeNodeChannel.unref();
        }
      } catch {
        this.broadcastChannel = null;
      }
    }
    return this.broadcastChannel;
  }

  private static broadcastCrossTabEvent(
    event: Omit<CrossTabSaveEvent, 'senderTabId' | 'timestamp'>
  ): void {
    const payload: CrossTabSaveEvent = {
      ...event,
      senderTabId: this.tabId,
      timestamp: Date.now()
    };
    const channel = this.getOrCreateBroadcastChannel();
    if (channel) {
      try {
        channel.postMessage(payload);
      } catch {
        // ignore closed channel errors
      }
    }
    try {
      getStorage().setItem(CROSS_TAB_STORAGE_SIGNAL_KEY, JSON.stringify(payload));
    } catch {
      // non-fatal signal write
    }
  }

  public static subscribeToCrossTabSaveEvents(
    handler: (event: CrossTabSaveEvent) => void
  ): () => void {
    const unsubs: Array<() => void> = [];

    const channel = this.getOrCreateBroadcastChannel();
    if (channel) {
      const onMsg = (ev: MessageEvent) => {
        const data = ev.data as CrossTabSaveEvent | undefined;
        if (!data || data.senderTabId === this.tabId) return;
        handler(data);
      };
      channel.addEventListener('message', onMsg);
      unsubs.push(() => channel.removeEventListener('message', onMsg));
    }

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      const onStorage = (ev: StorageEvent) => {
        if (ev.key === CROSS_TAB_STORAGE_SIGNAL_KEY && ev.newValue) {
          try {
            const parsed = JSON.parse(ev.newValue) as CrossTabSaveEvent;
            if (parsed && parsed.senderTabId !== this.tabId) {
              handler(parsed);
            }
          } catch {
            // ignore malformed signal
          }
        } else if (
          ev.key === SLOT_REGISTRY_KEY ||
          ev.key === SLOT_STORAGE_KEYS[1] ||
          ev.key === SLOT_STORAGE_KEYS[2] ||
          ev.key === SLOT_STORAGE_KEYS[3]
        ) {
          const matchedSlot: SaveSlotId | null =
            ev.key === SLOT_STORAGE_KEYS[1]
              ? 1
              : ev.key === SLOT_STORAGE_KEYS[2]
              ? 2
              : ev.key === SLOT_STORAGE_KEYS[3]
              ? 3
              : null;
          handler({
            type: ev.newValue === null ? 'SLOT_DELETED' : 'SLOT_SAVED',
            slotId: matchedSlot,
            senderTabId: 'external_storage_event',
            timestamp: Date.now()
          });
        }
      };
      window.addEventListener('storage', onStorage);
      unsubs.push(() => window.removeEventListener('storage', onStorage));
    }

    return () => {
      for (const fn of unsubs) {
        try {
          fn();
        } catch {
          // ignore
        }
      }
    };
  }

  /**
   * Checks whether a given Commit Token (sessionId + slotGeneration + lifeId)
   * is still the active, non-deleted owner of that slot in persistent storage.
   */
  public static isSessionTokenCurrent(token: SaveCommitToken | null | undefined): {
    valid: boolean;
    reasonCode?: string;
    reasonThai?: string;
  } {
    if (!token) {
      return {
        valid: false,
        reasonCode: 'MISSING_TOKEN',
        reasonThai: 'ไม่พบโทเค็นเซสชันสำหรับการบันทึก'
      };
    }
    const lock = this.slotLocks[token.slotId];
    if (lock === 'DELETING' || lock === 'CREATING') {
      return {
        valid: false,
        reasonCode: 'SLOT_LOCKED',
        reasonThai: `ช่องบันทึก 0${token.slotId} กำลังอยู่ระหว่างดำเนินการ (${lock})`
      };
    }
    const reg = this.getSlotRegistryEntry(token.slotId);
    if (reg.deletedGeneration !== null && reg.activeLifeId === null) {
      return {
        valid: false,
        reasonCode: 'SLOT_DELETED',
        reasonThai: `ช่องบันทึก 0${token.slotId} ถูกลบไปแล้ว`
      };
    }
    if (reg.deletedGeneration !== null && token.slotGeneration <= reg.deletedGeneration) {
      return {
        valid: false,
        reasonCode: 'STALE_DELETED_GENERATION',
        reasonThai: `เซสชันเดิมของช่องบันทึก 0${token.slotId} ถูกยกเลิกจากการลบแล้ว`
      };
    }
    if (reg.slotGeneration > 0 && token.slotGeneration !== reg.slotGeneration) {
      return {
        valid: false,
        reasonCode: 'STALE_GENERATION',
        reasonThai: `ช่องบันทึก 0${token.slotId} ถูกเปลี่ยนเป็นรุ่นใหม่กว่าแล้ว (Gen ${reg.slotGeneration} != ${token.slotGeneration})`
      };
    }
    if (reg.activeLifeId && token.lifeId && reg.activeLifeId !== token.lifeId) {
      return {
        valid: false,
        reasonCode: 'LIFE_ID_MISMATCH',
        reasonThai: `ช่องบันทึก 0${token.slotId} ถูกแทนที่ด้วยชีวิตใหม่แล้ว`
      };
    }
    if (reg.activeSessionId && token.sessionId && reg.activeSessionId !== token.sessionId) {
      return {
        valid: false,
        reasonCode: 'SESSION_SUPERSEDED',
        reasonThai: `เซสชันการเล่นของช่องบันทึก 0${token.slotId} ถูกแทนที่โดยแท็บหรือการโหลดใหม่แล้ว`
      };
    }
    return { valid: true };
  }

  // ============================================================================
  // 1. GLOBAL SETTINGS ENGINE (Persistent, isolated from Save Slots & Archive)
  // ============================================================================
  public static getDefaultGlobalSettings(): GlobalGameSettings {
    return {
      version: PHASE_88_GAME_VERSION,
      defaultSpeed: 1,
      autoStartOnNewLife: false,
      autoSaveEnabled: true,
      autoSaveIntervalMonths: 3,
      autoScrollLifeLog: true,
      showBeginnerTips: true,
      fontSize: 'normal',
      animationsEnabled: true,
      reducedMotion: false,
      hideMinorLogDetails: false,
      themeMode: 'world_auto',
      language: 'th',
      masterVolume: 75,
      musicVolume: 55,
      sfxVolume: 80,
      muted: false,
      visualEffectIntensity: 'full'
    };
  }

  public static loadGlobalSettings(): GlobalGameSettings {
    const defaults = this.getDefaultGlobalSettings();
    try {
      const raw = getStorage().getItem(GLOBAL_SETTINGS_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw) as Partial<GlobalGameSettings>;
      const validSpeeds = [1, 2, 4, 6, 8, 10];
      const validIntervals = [1, 3, 6, 12];
      const validFonts = ['small', 'normal', 'large'];
      const validThemes = ['world_auto', 'isekai', 'hunter'];
      const validVfx = ['full', 'balanced', 'minimal'];
      const clampVol = (v: unknown, def: number) =>
        typeof v === 'number' && Number.isFinite(v)
          ? Math.max(0, Math.min(100, Math.round(v)))
          : def;

      return {
        version: PHASE_88_GAME_VERSION,
        defaultSpeed: validSpeeds.includes(Number(parsed.defaultSpeed))
          ? (Number(parsed.defaultSpeed) as GlobalGameSettings['defaultSpeed'])
          : defaults.defaultSpeed,
        autoStartOnNewLife:
          typeof parsed.autoStartOnNewLife === 'boolean'
            ? parsed.autoStartOnNewLife
            : defaults.autoStartOnNewLife,
        autoSaveEnabled:
          typeof parsed.autoSaveEnabled === 'boolean'
            ? parsed.autoSaveEnabled
            : defaults.autoSaveEnabled,
        autoSaveIntervalMonths: validIntervals.includes(Number(parsed.autoSaveIntervalMonths))
          ? (Number(parsed.autoSaveIntervalMonths) as GlobalGameSettings['autoSaveIntervalMonths'])
          : defaults.autoSaveIntervalMonths,
        autoScrollLifeLog:
          typeof parsed.autoScrollLifeLog === 'boolean'
            ? parsed.autoScrollLifeLog
            : defaults.autoScrollLifeLog,
        showBeginnerTips:
          typeof parsed.showBeginnerTips === 'boolean'
            ? parsed.showBeginnerTips
            : defaults.showBeginnerTips,
        fontSize: validFonts.includes(String(parsed.fontSize))
          ? (parsed.fontSize as GlobalGameSettings['fontSize'])
          : defaults.fontSize,
        animationsEnabled:
          typeof parsed.animationsEnabled === 'boolean'
            ? parsed.animationsEnabled
            : defaults.animationsEnabled,
        reducedMotion:
          typeof parsed.reducedMotion === 'boolean'
            ? parsed.reducedMotion
            : defaults.reducedMotion,
        hideMinorLogDetails:
          typeof parsed.hideMinorLogDetails === 'boolean'
            ? parsed.hideMinorLogDetails
            : defaults.hideMinorLogDetails,
        themeMode: validThemes.includes(String(parsed.themeMode))
          ? (parsed.themeMode as GlobalGameSettings['themeMode'])
          : defaults.themeMode,
        language: 'th',
        difficultyMode: parsed.difficultyMode,
        masterVolume: clampVol(parsed.masterVolume, defaults.masterVolume ?? 75),
        musicVolume: clampVol(parsed.musicVolume, defaults.musicVolume ?? 55),
        sfxVolume: clampVol(parsed.sfxVolume, defaults.sfxVolume ?? 80),
        muted: typeof parsed.muted === 'boolean' ? parsed.muted : Boolean(defaults.muted),
        visualEffectIntensity: validVfx.includes(String(parsed.visualEffectIntensity))
          ? (parsed.visualEffectIntensity as GlobalGameSettings['visualEffectIntensity'])
          : defaults.visualEffectIntensity
      };
    } catch {
      return defaults;
    }
  }

  public static saveGlobalSettings(settings: GlobalGameSettings): GlobalGameSettings {
    const normalized: GlobalGameSettings = {
      ...this.getDefaultGlobalSettings(),
      ...settings,
      version: PHASE_88_GAME_VERSION,
      language: 'th'
    };
    try {
      getStorage().setItem(GLOBAL_SETTINGS_KEY, JSON.stringify(normalized));
    } catch {
      // ignore storage quota errors for settings
    }
    return normalized;
  }

  public static resetGlobalSettingsToDefault(): GlobalGameSettings {
    const defaults = this.getDefaultGlobalSettings();
    try {
      getStorage().setItem(GLOBAL_SETTINGS_KEY, JSON.stringify(defaults));
    } catch {
      // ignore
    }
    return defaults;
  }

  // ============================================================================
  // 2. METADATA BUILDER & VALIDATION
  // ============================================================================
  public static buildPowerStatusSummary(state: GameState): string {
    const char = state.character;
    if (!char) return 'ยังไม่ตื่นพลัง';
    if ((char.ageMonths || 0) < 144) {
      return char.world === 'isekai' ? 'รอพิธีรับพรอายุ 12 ปี' : 'ก่อนเกณฑ์ประเมินพลัง (รออายุ 12 ปี)';
    }
    const stage = char.awakeningStage || (char.awakened ? 'AWAKENED' : 'NOT_ELIGIBLE');
    const stageLabelMap: Record<string, string> = {
      NOT_ELIGIBLE: char.world === 'isekai' ? 'รอพิธีรับพรศักดิ์สิทธิ์' : 'ก่อนเกณฑ์ประเมินพลัง',
      AWAKENING_PENDING: 'รอการประเมินพลัง',
      UNAWAKENED: char.world === 'isekai' ? 'ไร้พรเทพ (ฝึกฝนด้วยตนเอง)' : 'ยังไม่ตื่นพลัง (พลเรือน)',
      AWAKENED: char.world === 'isekai' ? 'ได้รับพร/ตื่นพลังแล้ว' : 'ตื่นพลังฮันเตอร์แล้ว'
    };
    const stageLabel = stageLabelMap[stage] || 'ยังไม่ตื่นพลัง';
    if (char.awakened && char.blessingOrPowerName) {
      return `${char.blessingOrPowerName} (${stageLabel})`;
    }
    return stageLabel;
  }

  public static buildSaveMetadata(
    slotId: SaveSlotId,
    state: GameState,
    existingCreatedAt?: number,
    overrides?: {
      slotGeneration?: number;
      saveRevision?: number;
      lifeId?: string;
      worldId?: string;
      sessionId?: string;
    }
  ): SaveMetadata {
    const now = Date.now();
    const totalMonths = Math.max(0, state.character?.ageMonths || 0);
    const years = TimeEngine.getAgeYears(totalMonths);
    const months = TimeEngine.getDisplayMonth(totalMonths);
    const isAlive = Boolean(state.character?.alive && state.status !== 'DEAD');
    const hasLivingSuccessors =
      !isAlive &&
      ((state.npcs || []).some(
        (n) =>
          n.alive &&
          (n.role === 'child' ||
            n.role === 'sibling' ||
            n.isPlayerDisciple ||
            (state.childrenIds || []).includes(n.id))
      ) ||
        (state.childrenIds || []).length > 0);
    const worldMonth = state.worldMonth ?? state.tick ?? 0;

    return {
      slotId,
      saveVersion: PHASE_88_SAVE_SCHEMA_VERSION,
      gameVersion: PHASE_88_GAME_VERSION,
      lifeId: overrides?.lifeId || state.lifeId || `life_legacy_${slotId}_${state.seed}`,
      worldId:
        overrides?.worldId || state.worldId || `world_${state.character?.world || 'isekai'}_${state.seed}`,
      sessionId: overrides?.sessionId || state.sessionId,
      slotGeneration: overrides?.slotGeneration ?? state.slotGeneration ?? 1,
      saveRevision: overrides?.saveRevision ?? state.saveRevision ?? 1,
      createdAt: existingCreatedAt || now,
      updatedAt: now,
      characterName: state.character?.displayName || state.character?.name || 'ผู้ไม่ระบุนาม',
      gender: state.character?.gender || 'male',
      worldType: state.character?.world || 'isekai',
      ageYears: years,
      ageMonths: months,
      race: state.character?.race || 'มนุษย์',
      career: state.character?.careerName || 'วัยเยาว์',
      rank: state.character?.rank || 'NONE',
      powerStatus: this.buildPowerStatusSummary(state),
      lifeStatus: isAlive ? 'ALIVE' : 'DECEASED',
      hasPendingEvent: Boolean(state.pendingEvent),
      pendingEventTitle: state.pendingEvent?.title,
      playtimeSeconds: Math.max(0, Math.floor(state.playtimeSeconds || 0)),
      worldSeed: state.seed || 100001,
      dynastyId: state.dynastyId,
      dynastyName:
        state.dynastyOverview?.dynastyName ||
        (state.character?.familyName ? `ตระกูล${state.character.familyName}` : undefined),
      generationNumber: state.generationNumber || 1,
      worldMonth,
      worldYear: Math.floor(worldMonth / 12) + 1,
      pendingSuccession: hasLivingSuccessors,
      activeCharacterId: state.activeCharacterId || state.character?.characterId
    };
  }

  public static sanitizeUserProvidedText(text: string, maxLen = 80): string {
    if (typeof text !== 'string') return '';
    return text
      .replace(/[\u0000-\u001F\u007F<>]/g, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+\s*=/gi, '')
      .trim()
      .slice(0, maxLen);
  }

  public static containsForbiddenImportKeysOrScripts(rawJson: string): {
    unsafe: boolean;
    reason?: string;
  } {
    if (typeof rawJson !== 'string') {
      return { unsafe: true, reason: 'ข้อมูลที่นำเข้าไม่ใช่ข้อความ JSON' };
    }
    if (/"__proto__"\s*:|"prototype"\s*:|"constructor"\s*:/i.test(rawJson)) {
      return {
        unsafe: true,
        reason: 'ตรวจพบคีย์ที่ไม่อนุญาต (Prototype Pollution Guard: __proto__ / prototype / constructor)'
      };
    }
    if (/<\s*script\b|javascript\s*:|onerror\s*=|onload\s*=/i.test(rawJson)) {
      return {
        unsafe: true,
        reason: 'ตรวจพบสคริปต์หรือโค้ดที่ไม่อนุญาตในไฟล์เซฟ (Untrusted Script Execution Guard)'
      };
    }
    return { unsafe: false };
  }

  public static isIncompatibleFutureVersion(
    saveSchemaVersion?: string,
    gameVersion?: string
  ): { incompatible: boolean; reason?: string } {
    if (saveSchemaVersion && typeof saveSchemaVersion === 'string') {
      const cleaned = saveSchemaVersion.replace(/^v/i, '').trim();
      const major = parseInt(cleaned.split('.')[0] || '0', 10);
      if (!Number.isNaN(major) && major > 10) {
        return {
          incompatible: true,
          reason: `INCOMPATIBLE_VERSION: โครงสร้างเซฟเวอร์ชัน (${saveSchemaVersion}) ใหม่กว่ารุ่นที่ตัวเกมปัจจุบันรองรับ (สูงสุด 10.5.0)`
        };
      }
    }
    if (gameVersion && typeof gameVersion === 'string') {
      const cleanedGame = gameVersion.replace(/^v/i, '').trim();
      const gameMajor = parseInt(cleanedGame.split('.')[0] || '0', 10);
      if (!Number.isNaN(gameMajor) && gameMajor > 1) {
        return {
          incompatible: true,
          reason: `INCOMPATIBLE_VERSION: ไฟล์เซฟสร้างจากตัวเกมเวอร์ชัน (${gameVersion}) ที่ใหม่กว่ารุ่นปัจจุบัน (1.0.0)`
        };
      }
    }
    return { incompatible: false };
  }

  public static savePreMigrationBackup(
    slotId: SaveSlotId,
    rawStateOrEnvelope: unknown,
    fromVersion: string
  ): boolean {
    try {
      const payload = JSON.stringify({
        slotId,
        fromVersion,
        toVersion: PHASE_88_SAVE_SCHEMA_VERSION,
        backedUpAt: Date.now(),
        snapshot: rawStateOrEnvelope
      });
      getStorage().setItem(SLOT_PRE_MIGRATION_BACKUP_KEYS[slotId], payload);
      return true;
    } catch {
      return false;
    }
  }

  public static restorePreMigrationBackup(slotId: SaveSlotId): {
    restored: boolean;
    fromVersion?: string;
    snapshot?: unknown;
    error?: string;
  } {
    try {
      const raw = getStorage().getItem(SLOT_PRE_MIGRATION_BACKUP_KEYS[slotId]);
      if (!raw) {
        return { restored: false, error: 'ไม่พบข้อมูลสำรองก่อนการอัปเกรดเวอร์ชันในช่องนี้' };
      }
      const parsed = JSON.parse(raw) as {
        fromVersion?: string;
        snapshot?: unknown;
      };
      return {
        restored: true,
        fromVersion: parsed.fromVersion,
        snapshot: parsed.snapshot
      };
    } catch (err) {
      return {
        restored: false,
        error: err instanceof Error ? err.message : 'ไม่สามารถอ่านข้อมูลสำรองก่อนการอัปเกรดได้'
      };
    }
  }

  public static validateAndNormalizeGameState(
    rawState: unknown,
    slotId: SaveSlotId
  ): { valid: boolean; state: GameState | null; reason?: string } {
    if (!rawState || typeof rawState !== 'object') {
      return { valid: false, state: null, reason: 'โครงสร้างข้อมูลเซฟไม่ใช่ JSON Object' };
    }
    const candidate = rawState as Partial<GameState> & {
      saveVersion?: string;
      schemaVersion?: string;
      gameVersion?: string;
    };
    const versionCheck = this.isIncompatibleFutureVersion(
      candidate.saveVersion || candidate.schemaVersion || candidate.version,
      candidate.gameVersion
    );
    if (versionCheck.incompatible) {
      return { valid: false, state: null, reason: versionCheck.reason };
    }
    if (!candidate.character || typeof candidate.character !== 'object') {
      return { valid: false, state: null, reason: 'ไม่พบข้อมูลตัวละคร (character missing)' };
    }
    if (!candidate.world || typeof candidate.world !== 'object') {
      return { valid: false, state: null, reason: 'ไม่พบข้อมูลสถานะโลก (world missing)' };
    }
    if (
      candidate.character.world !== 'isekai' &&
      candidate.character.world !== 'hunter'
    ) {
      return { valid: false, state: null, reason: 'ประเภทโลก (worldType) ไม่ถูกต้อง' };
    }
    if (
      typeof candidate.character.name !== 'string' ||
      candidate.character.name.trim().length === 0
    ) {
      return { valid: false, state: null, reason: 'ชื่อตัวละครไม่ถูกต้อง' };
    }

    // Sanitize user-editable strings against HTML/script injection
    candidate.character.name = this.sanitizeUserProvidedText(candidate.character.name, 80);
    if (candidate.character.displayName) {
      candidate.character.displayName = this.sanitizeUserProvidedText(
        candidate.character.displayName,
        80
      );
    }

    try {
      const priorVersion = String(candidate.version || 'legacy');
      if (priorVersion !== GAME_SAVE_VERSION && priorVersion !== PHASE_88_SAVE_SCHEMA_VERSION) {
        this.savePreMigrationBackup(slotId, candidate, priorVersion);
      }
      const migrated = GameEngine.migrateSaveData(deepClone(candidate as GameState));
      if (!GameEngine.validateSaveData(migrated)) {
        return {
          valid: false,
          state: null,
          reason: 'ข้อมูลเซฟไม่ผ่านการตรวจสอบความสมบูรณ์ (Schema Validation Failed)'
        };
      }
      migrated.version = GAME_SAVE_VERSION;
      migrated.activeSlotId = slotId;
      if (!migrated.lifeId) {
        migrated.lifeId = GameEngine.generateUniqueId('life');
      }
      if (!migrated.worldId) {
        migrated.worldId = GameEngine.generateUniqueId(`world_${migrated.character.world}`);
      }
      // Ensure timer does not auto-run uncontrolled upon load
      if (migrated.status === 'DEAD' || !migrated.character.alive) {
        migrated.status = 'DEAD';
        migrated.character.alive = false;
        migrated.playbackMode = 'ENDED';
        migrated.wasAutoRunning = false;
      } else if (migrated.pendingEvent) {
        migrated.playbackMode = 'PAUSED_BY_CHOICE';
      } else if (migrated.playbackMode === 'RUNNING') {
        migrated.playbackMode = 'MANUAL';
        migrated.wasAutoRunning = false;
      }
      return { valid: true, state: migrated };
    } catch (err) {
      return {
        valid: false,
        state: null,
        reason: err instanceof Error ? err.message : 'เกิดข้อผิดพลาดขณะแปลงข้อมูลเซฟ'
      };
    }
  }

  // ============================================================================
  // 3. ONE-TIME LEGACY SINGLE-SAVE MIGRATION (PHASE 9.3.1 SECTION 14 FIX)
  // ============================================================================
  private static isLegacyMigrationCompleted(): boolean {
    try {
      const flag = getStorage().getItem(MIGRATION_FLAG_KEY);
      if (!flag) return false;
      if (flag === 'true') return true;
      const parsed = JSON.parse(flag) as { completed?: boolean };
      return parsed?.completed === true;
    } catch {
      return false;
    }
  }

  private static markLegacyMigrationCompleted(): void {
    try {
      getStorage().setItem(
        MIGRATION_FLAG_KEY,
        JSON.stringify({
          version: PHASE_88_SAVE_SCHEMA_VERSION,
          completed: true,
          migratedAt: Date.now()
        })
      );
    } catch {
      // ignore
    }
  }

  public static migrateLegacySingleSaveToSlot1(): {
    migrated: boolean;
    targetSlotId: SaveSlotId | null;
  } {
    try {
      // CRITICAL PHASE 9.3.1 FIX (Section 14):
      // If one-time legacy migration already ran, NEVER re-migrate even if Slot 1 is EMPTY
      // (because the player intentionally deleted Slot 1!).
      if (this.isLegacyMigrationCompleted()) {
        return { migrated: false, targetSlotId: null };
      }

      const legacyRaw =
        getStorage().getItem(LEGACY_SINGLE_SAVE_KEY) ||
        getStorage().getItem(LEGACY_BACKUP_SAVE_KEY);

      if (!legacyRaw) {
        this.markLegacyMigrationCompleted();
        return { migrated: false, targetSlotId: null };
      }

      // Find first empty slot for this one-time migration (never runs again once MIGRATION_FLAG_KEY is set)
      let targetSlot: SaveSlotId | null = null;
      for (const s of [1, 2, 3] as SaveSlotId[]) {
        if (!getStorage().getItem(SLOT_STORAGE_KEYS[s])) {
          targetSlot = s;
          break;
        }
      }

      if (!targetSlot) {
        this.markLegacyMigrationCompleted();
        return { migrated: false, targetSlotId: null };
      }

      const parsed = JSON.parse(legacyRaw);
      const candidateState = parsed?.gameState ? parsed.gameState : parsed;
      const check = this.validateAndNormalizeGameState(candidateState, targetSlot);
      if (!check.valid || !check.state) {
        this.markLegacyMigrationCompleted();
        return { migrated: false, targetSlotId: null };
      }

      // Migrate any replayArchive entries inside the old save into global LegacyArchive
      if (Array.isArray(check.state.replayArchive) && check.state.replayArchive.length > 0) {
        this.mergeReplayArchiveEntriesIntoGlobalArchive(check.state);
      }

      const saveRes = this.saveToSlotWithResult(targetSlot, check.state, {
        allowNewLifeCreation: true,
        forceNewGeneration: true
      });

      // Permanently mark migration completed AND remove legacy single-save keys so they can NEVER resurrect!
      this.markLegacyMigrationCompleted();
      try {
        getStorage().removeItem(LEGACY_SINGLE_SAVE_KEY);
        getStorage().removeItem(LEGACY_BACKUP_SAVE_KEY);
        getStorage().removeItem(LEGACY_MANUAL_SAVE_KEY);
      } catch {
        // ignore cleanup error
      }

      this.recordDiagnostic({
        operationType: 'MIGRATE',
        slotId: targetSlot,
        lifeId: check.state.lifeId || null,
        sessionId: check.state.sessionId || null,
        slotGeneration: saveRes.slotGeneration ?? null,
        saveRevision: saveRes.saveRevision ?? null,
        status: saveRes.success ? 'SUCCESS' : 'ERROR',
        errorCode: saveRes.errorCode,
        errorMessage: saveRes.error
      });

      return { migrated: saveRes.success, targetSlotId: saveRes.success ? targetSlot : null };
    } catch (err) {
      this.recordDiagnostic({
        operationType: 'MIGRATE',
        slotId: null,
        lifeId: null,
        sessionId: null,
        slotGeneration: null,
        saveRevision: null,
        status: 'ERROR',
        errorCode: 'MIGRATION_ERROR',
        errorMessage: err instanceof Error ? err.message : String(err)
      });
      return { migrated: false, targetSlotId: null };
    }
  }

  // ============================================================================
  // 4. 3-SLOT SAVE SYSTEM (Single Source of Truth, Isolated & Generation-Gated)
  // ============================================================================
  public static inspectSlot(slotId: SaveSlotId): SaveSlotRecord {
    // Only runs one-time legacy migration if never completed before
    if (!this.isLegacyMigrationCompleted()) {
      this.migrateLegacySingleSaveToSlot1();
    }

    const transientStatus = this.slotLocks[slotId];
    const reg = this.getSlotRegistryEntry(slotId);
    const key = SLOT_STORAGE_KEYS[slotId];
    const backupKey = SLOT_BACKUP_KEYS[slotId];

    let raw: string | null = null;
    let backupRaw: string | null = null;
    try {
      raw = getStorage().getItem(key);
      backupRaw = getStorage().getItem(backupKey);
    } catch (err) {
      const classified = classifyStorageError(err);
      return {
        slotId,
        status: 'ERROR',
        metadata: null,
        gameState: null,
        hasBackup: false,
        slotGeneration: reg.slotGeneration,
        saveRevision: reg.saveRevision,
        lifeId: null,
        worldId: null,
        sessionId: null,
        errorMessage: classified.userMessage
      };
    }

    // If tombstoned as intentionally deleted and primary key is gone, ignore & purge any stray backup!
    const isIntentionallyDeleted = reg.deletedGeneration !== null && reg.activeLifeId === null;
    if (!raw) {
      if (isIntentionallyDeleted && backupRaw) {
        try {
          getStorage().removeItem(backupKey);
        } catch {
          // ignore
        }
        backupRaw = null;
      }
      return {
        slotId,
        status: transientStatus || 'EMPTY',
        metadata: null,
        gameState: null,
        hasBackup: Boolean(backupRaw) && !isIntentionallyDeleted,
        slotGeneration: reg.slotGeneration,
        saveRevision: 0,
        lifeId: null,
        worldId: null,
        sessionId: null
      };
    }

    const hasValidBackup = Boolean(backupRaw) && !isIntentionallyDeleted;

    try {
      const parsed = JSON.parse(raw) as Partial<StoredSlotEnvelope> & Partial<GameState>;
      const rawGameState = extractGameStateFromEnvelope(parsed);
      const validation = this.validateAndNormalizeGameState(rawGameState, slotId);

      if (!validation.valid || !validation.state) {
        return {
          slotId,
          status: 'CORRUPTED',
          metadata: parsed.metadata || null,
          gameState: null,
          hasBackup: hasValidBackup,
          corruptionReason: validation.reason || 'ข้อมูลเซฟเสียหายหรือไม่สมบูรณ์',
          slotGeneration: reg.slotGeneration,
          saveRevision: reg.saveRevision,
          lifeId: parsed.metadata?.lifeId || null,
          worldId: parsed.metadata?.worldId || null,
          sessionId: parsed.metadata?.sessionId || null
        };
      }

      const state = validation.state;
      const effectiveGen =
        parsed.metadata?.slotGeneration ?? state.slotGeneration ?? Math.max(1, reg.slotGeneration);
      const effectiveRev =
        parsed.metadata?.saveRevision ?? state.saveRevision ?? Math.max(1, reg.saveRevision);

      // Guard: if a stale envelope somehow survived with generation <= deletedGeneration, treat as EMPTY
      if (
        reg.deletedGeneration !== null &&
        reg.activeLifeId === null &&
        effectiveGen <= reg.deletedGeneration
      ) {
        try {
          getStorage().removeItem(key);
          getStorage().removeItem(backupKey);
        } catch {
          // ignore
        }
        return {
          slotId,
          status: 'EMPTY',
          metadata: null,
          gameState: null,
          hasBackup: false,
          slotGeneration: reg.slotGeneration,
          saveRevision: 0,
          lifeId: null,
          worldId: null,
          sessionId: null
        };
      }

      state.slotGeneration = effectiveGen;
      state.saveRevision = effectiveRev;
      if (parsed.metadata?.lifeId && !state.lifeId) {
        state.lifeId = parsed.metadata.lifeId;
      }
      if (parsed.metadata?.worldId && !state.worldId) {
        state.worldId = parsed.metadata.worldId;
      }
      if (parsed.metadata?.sessionId && !state.sessionId) {
        state.sessionId = parsed.metadata.sessionId;
      }

      const isAlive = Boolean(state.character.alive && state.status !== 'DEAD');
      const status: SaveSlotStatus = transientStatus || (isAlive ? 'ACTIVE' : 'COMPLETED');
      const existingCreated = parsed.metadata?.createdAt;
      const metadata = this.buildSaveMetadata(slotId, state, existingCreated, {
        slotGeneration: effectiveGen,
        saveRevision: effectiveRev,
        lifeId: state.lifeId,
        worldId: state.worldId,
        sessionId: state.sessionId
      });
      if (parsed.metadata?.updatedAt) {
        metadata.updatedAt = parsed.metadata.updatedAt;
      }

      return {
        slotId,
        status,
        metadata,
        gameState: deepClone(state),
        hasBackup: hasValidBackup,
        slotGeneration: effectiveGen,
        saveRevision: effectiveRev,
        lifeId: metadata.lifeId || null,
        worldId: metadata.worldId || null,
        sessionId: metadata.sessionId || null
      };
    } catch (err) {
      return {
        slotId,
        status: 'CORRUPTED',
        metadata: null,
        gameState: null,
        hasBackup: hasValidBackup,
        corruptionReason:
          err instanceof Error
            ? `JSON Parse Error: ${err.message}`
            : 'ไฟล์เซฟในช่องนี้เสียหาย (Malformed JSON)',
        slotGeneration: reg.slotGeneration,
        saveRevision: reg.saveRevision,
        lifeId: null,
        worldId: null,
        sessionId: null
      };
    }
  }

  public static getAllSaveSlots(): SaveSlotRecord[] {
    if (!this.isLegacyMigrationCompleted()) {
      this.migrateLegacySingleSaveToSlot1();
    }
    return ([1, 2, 3] as SaveSlotId[]).map((slotId) => this.inspectSlot(slotId));
  }

  public static getLatestContinuableSlot(): SaveSlotRecord | null {
    const slots = this.getAllSaveSlots();
    const activeAliveSlots = slots.filter((s) => {
      const reg = this.getSlotRegistryEntry(s.slotId);
      const tombstoned = reg.deletedGeneration !== null && reg.activeLifeId === null;
      return (
        !tombstoned &&
        s.status === 'ACTIVE' &&
        s.gameState !== null &&
        s.gameState.character.alive &&
        s.gameState.status !== 'DEAD' &&
        s.metadata !== null
      );
    });
    if (activeAliveSlots.length === 0) return null;

    activeAliveSlots.sort(
      (a, b) => (b.metadata?.updatedAt || 0) - (a.metadata?.updatedAt || 0)
    );
    return activeAliveSlots[0];
  }

  /**
   * Authoritative commit protocol with full generation/session/lifeId/tombstone validation
   * and honest error propagation (Phase 9.3.1 Sections 2, 7, 8, 18, 19).
   */
  public static saveToSlotWithResult(
    slotId: SaveSlotId,
    state: GameState,
    options: SaveToSlotOptions = {}
  ): SaveOperationResult {
    const opType: SaveDiagnosticOperationType = options.isAutoSave ? 'AUTO_SAVE' : 'SAVE';
    const currentLock = this.slotLocks[slotId];

    // 1. Lock guard — never write while slot is being deleted or created (unless called by creation itself)
    if (
      currentLock === 'DELETING' ||
      (currentLock === 'CREATING' && !options.allowNewLifeCreation)
    ) {
      this.recordDiagnostic({
        operationType: opType,
        slotId,
        lifeId: state?.lifeId || null,
        sessionId: options.commitToken?.sessionId || state?.sessionId || null,
        slotGeneration: options.commitToken?.slotGeneration ?? state?.slotGeneration ?? null,
        saveRevision: options.commitToken?.saveRevision ?? state?.saveRevision ?? null,
        status: 'REJECTED_STALE',
        errorCode: 'SLOT_LOCKED',
        errorMessage: `ปฏิเสธการบันทึกเพราะช่อง ${slotId} อยู่ในสถานะ ${currentLock}`
      });
      return {
        success: false,
        rejectedStale: true,
        errorCode: 'SLOT_LOCKED',
        error: `ช่องบันทึก 0${slotId} กำลังอยู่ระหว่างดำเนินการอื่น`
      };
    }

    const reg = this.getSlotRegistryEntry(slotId);
    const hasExplicitToken = Boolean(options.commitToken);
    const stateHasBoundGeneration = typeof state.slotGeneration === 'number' && state.slotGeneration > 0;
    const enforceStrictBinding =
      !options.allowNewLifeCreation && (hasExplicitToken || Boolean(options.isAutoSave) || stateHasBoundGeneration);

    if (enforceStrictBinding) {
      const tokenGen = options.commitToken?.slotGeneration ?? state.slotGeneration ?? 0;
      const tokenLifeId = options.commitToken?.lifeId ?? state.lifeId ?? '';
      const tokenSessionId = options.commitToken?.sessionId ?? state.sessionId ?? '';
      const tokenRevision = options.commitToken?.saveRevision;

      // Reject if slot was deleted (Tombstone active)
      if (reg.deletedGeneration !== null && reg.activeLifeId === null) {
        this.recordDiagnostic({
          operationType: opType,
          slotId,
          lifeId: tokenLifeId || null,
          sessionId: tokenSessionId || null,
          slotGeneration: tokenGen,
          saveRevision: tokenRevision ?? null,
          status: 'REJECTED_STALE',
          errorCode: 'SLOT_DELETED',
          errorMessage: 'ปฏิเสธคำสั่งบันทึกจากเซสชันเก่า เพราะช่องบันทึกถูกลบไปแล้ว'
        });
        return {
          success: false,
          rejectedStale: true,
          errorCode: 'SLOT_DELETED',
          error: `ไม่สามารถบันทึกได้ ช่องบันทึก 0${slotId} ถูกลบไปแล้ว`
        };
      }

      // Reject if slotGeneration has moved on (deleted or overwritten by new life / another tab)
      if (
        (reg.deletedGeneration !== null && tokenGen <= reg.deletedGeneration) ||
        (reg.slotGeneration > 0 && tokenGen !== reg.slotGeneration)
      ) {
        this.recordDiagnostic({
          operationType: opType,
          slotId,
          lifeId: tokenLifeId || null,
          sessionId: tokenSessionId || null,
          slotGeneration: tokenGen,
          saveRevision: tokenRevision ?? null,
          status: 'REJECTED_STALE',
          errorCode: 'STALE_GENERATION',
          errorMessage: `ปฏิเสธคำสั่งบันทึกรุ่นเก่า (tokenGen=${tokenGen}, currentGen=${reg.slotGeneration})`
        });
        return {
          success: false,
          rejectedStale: true,
          errorCode: 'STALE_GENERATION',
          error: `ปฏิเสธการบันทึกจากเซสชันเก่า ช่องบันทึก 0${slotId} ถูกอัปเดตหรือแทนที่แล้ว`
        };
      }

      // Reject if a different lifeId now owns this slot
      if (reg.activeLifeId && tokenLifeId && reg.activeLifeId !== tokenLifeId) {
        this.recordDiagnostic({
          operationType: opType,
          slotId,
          lifeId: tokenLifeId,
          sessionId: tokenSessionId || null,
          slotGeneration: tokenGen,
          saveRevision: tokenRevision ?? null,
          status: 'REJECTED_STALE',
          errorCode: 'LIFE_ID_MISMATCH',
          errorMessage: `ปฏิเสธการบันทึกข้ามชีวิต (tokenLife=${tokenLifeId}, activeLife=${reg.activeLifeId})`
        });
        return {
          success: false,
          rejectedStale: true,
          errorCode: 'LIFE_ID_MISMATCH',
          error: 'ไม่สามารถเขียนทับชีวิตใหม่ด้วยข้อมูลจากชีวิตเดิมได้'
        };
      }

      // Reject if session ownership moved (e.g. another tab or newer load took over)
      if (reg.activeSessionId && tokenSessionId && reg.activeSessionId !== tokenSessionId) {
        this.recordDiagnostic({
          operationType: opType,
          slotId,
          lifeId: tokenLifeId || null,
          sessionId: tokenSessionId,
          slotGeneration: tokenGen,
          saveRevision: tokenRevision ?? null,
          status: 'REJECTED_STALE',
          errorCode: 'SESSION_SUPERSEDED',
          errorMessage: `ปฏิเสธเซสชันเก่า (tokenSession=${tokenSessionId}, activeSession=${reg.activeSessionId})`
        });
        return {
          success: false,
          rejectedStale: true,
          errorCode: 'SESSION_SUPERSEDED',
          error: 'เซสชันการเล่นนี้หมดอายุแล้วเนื่องจากมีการโหลดหรือแก้ไขจากหน้าต่างอื่น'
        };
      }

      // Reject strictly older revision during delayed auto-save
      if (
        options.isAutoSave &&
        typeof tokenRevision === 'number' &&
        tokenRevision < reg.saveRevision
      ) {
        this.recordDiagnostic({
          operationType: opType,
          slotId,
          lifeId: tokenLifeId || null,
          sessionId: tokenSessionId || null,
          slotGeneration: tokenGen,
          saveRevision: tokenRevision,
          status: 'REJECTED_STALE',
          errorCode: 'STALE_REVISION',
          errorMessage: `ปฏิเสธ Auto Save Revision เก่า (${tokenRevision} < ${reg.saveRevision})`
        });
        return {
          success: false,
          rejectedStale: true,
          errorCode: 'STALE_REVISION',
          error: 'ข้ามการบันทึกอัตโนมัติรุ่นเก่ากว่าข้อมูลปัจจุบัน'
        };
      }
    }

    // Acquire transient SAVING lock unless already inside CREATING
    const acquiredSavingLock = currentLock === null;
    if (acquiredSavingLock) {
      this.slotLocks[slotId] = 'SAVING';
    }

    try {
      const cloned = deepClone(state);
      cloned.version = GAME_SAVE_VERSION;
      cloned.activeSlotId = slotId;

      if (!GameEngine.validateSaveData(cloned)) {
        this.recordDiagnostic({
          operationType: opType,
          slotId,
          lifeId: state?.lifeId || null,
          sessionId: state?.sessionId || null,
          slotGeneration: reg.slotGeneration,
          saveRevision: reg.saveRevision,
          status: 'ERROR',
          errorCode: 'INVALID_STATE',
          errorMessage: 'GameState ไม่ผ่านการตรวจสอบความสมบูรณ์ก่อนบันทึก'
        });
        return {
          success: false,
          errorCode: 'INVALID_STATE',
          error: 'ข้อมูลสถานะเกมไม่สมบูรณ์ ไม่สามารถบันทึกได้'
        };
      }

      const isDifferentLife = Boolean(
        options.forceNewGeneration ||
          (reg.activeLifeId && cloned.lifeId && reg.activeLifeId !== cloned.lifeId) ||
          (reg.deletedGeneration !== null && reg.activeLifeId === null)
      );

      const nextGeneration = isDifferentLife
        ? reg.slotGeneration + 1
        : Math.max(1, reg.slotGeneration || 1);
      const nextRevision = isDifferentLife ? 1 : (reg.saveRevision || 0) + 1;

      const lifeId = cloned.lifeId || GameEngine.generateUniqueId('life');
      const worldId =
        cloned.worldId || GameEngine.generateUniqueId(`world_${cloned.character.world}`);
      const sessionId =
        options.commitToken?.sessionId ||
        cloned.sessionId ||
        reg.activeSessionId ||
        GameEngine.generateUniqueId('sess');

      cloned.lifeId = lifeId;
      cloned.worldId = worldId;
      cloned.sessionId = sessionId;
      cloned.slotGeneration = nextGeneration;
      cloned.saveRevision = nextRevision;

      const key = SLOT_STORAGE_KEYS[slotId];
      const backupKey = SLOT_BACKUP_KEYS[slotId];

      // Rotate current primary save to backup ONLY if it belongs to the SAME life and is valid
      let existingCreatedAt: number | undefined;
      if (!isDifferentLife) {
        const existingRaw = getStorage().getItem(key);
        if (existingRaw) {
          try {
            const parsedExisting = JSON.parse(existingRaw) as Partial<StoredSlotEnvelope>;
            const candidate = extractGameStateFromEnvelope(parsedExisting);
            const existingLifeId =
              parsedExisting.metadata?.lifeId || (candidate as Partial<GameState>)?.lifeId;
            if (!existingLifeId || existingLifeId === lifeId) {
              const check = this.validateAndNormalizeGameState(candidate, slotId);
              if (check.valid) {
                try {
                  getStorage().setItem(backupKey, existingRaw);
                } catch {
                  // Best-effort backup rotation: never block primary save on tight quota
                }
                existingCreatedAt = parsedExisting.metadata?.createdAt;
              }
            }
          } catch {
            // Do not overwrite good backup with corrupted primary
          }
        }
      }

      // Phase 9.7F: Lossless persistence compaction (strips redundant npcRegistry, compacts dead NPCs & histories)
      Phase97FSaveAndPerformanceEngine.compactStateForPersistence(cloned, { aggressive: false });

      const isAlive = Boolean(cloned.character.alive && cloned.status !== 'DEAD');
      const status: SaveSlotStatus = isAlive ? 'ACTIVE' : 'COMPLETED';
      const metadata = this.buildSaveMetadata(slotId, cloned, existingCreatedAt, {
        slotGeneration: nextGeneration,
        saveRevision: nextRevision,
        lifeId,
        worldId,
        sessionId
      });
      metadata.compactionApplied = true;

      let serialized = serializeSlotEnvelopeForStorage(slotId, status, metadata, cloned);

      // Write primary key + best-effort backup + registry (NO legacy single-save writes!)
      try {
        getStorage().setItem(key, serialized);
      } catch (writeErr) {
        const classifiedWrite = classifyStorageError(writeErr);
        if (classifiedWrite.code === 'STORAGE_QUOTA_EXCEEDED') {
          // Free space by losslessly compressing any legacy uncompressed slots + removing stale same-slot backup
          this.recompressLegacyUncompressedSlots();
          if (isDifferentLife) {
            try {
              getStorage().removeItem(backupKey);
            } catch {
              // ignore
            }
          }
          Phase97FSaveAndPerformanceEngine.compactStateForPersistence(cloned, { aggressive: true });
          serialized = serializeSlotEnvelopeForStorage(slotId, status, metadata, cloned);
          getStorage().setItem(key, serialized);
        } else {
          throw writeErr;
        }
      }

      // Write backup mirror cleanly; if quota is tight after primary succeeded, keep primary intact
      if (isDifferentLife || !getStorage().getItem(backupKey)) {
        try {
          getStorage().setItem(backupKey, serialized);
        } catch (backupErr) {
          const classifiedBackup = classifyStorageError(backupErr);
          if (classifiedBackup.code === 'STORAGE_QUOTA_EXCEEDED') {
            if (isDifferentLife) {
              try {
                getStorage().removeItem(backupKey);
              } catch {
                // ignore
              }
            }
          } else {
            throw backupErr;
          }
        }
      }

      this.writeSlotRegistryEntry({
        slotId,
        slotGeneration: nextGeneration,
        saveRevision: nextRevision,
        activeLifeId: lifeId,
        activeWorldId: worldId,
        activeSessionId: sessionId,
        deletedAt: null,
        deletedGeneration: null,
        updatedAt: Date.now()
      });

      // Keep in-memory state identifiers synced back on caller's object as well
      state.lifeId = lifeId;
      state.worldId = worldId;
      state.sessionId = sessionId;
      state.slotGeneration = nextGeneration;
      state.saveRevision = nextRevision;

      this.activeSessionTokens[slotId] = {
        slotId,
        lifeId,
        worldId,
        sessionId,
        slotGeneration: nextGeneration,
        saveRevision: nextRevision
      };

      // If deceased, ensure recorded in global Legacy Archive
      if (!isAlive) {
        this.recordCompletedLifeToLegacyArchive(cloned, slotId);
      }

      this.broadcastCrossTabEvent({
        type: options.allowNewLifeCreation ? 'SLOT_CREATED' : 'SLOT_SAVED',
        slotId,
        slotGeneration: nextGeneration,
        lifeId,
        sessionId
      });

      this.recordDiagnostic({
        operationType: opType,
        slotId,
        lifeId,
        sessionId,
        slotGeneration: nextGeneration,
        saveRevision: nextRevision,
        status: 'SUCCESS'
      });

      const returnedState = deepClone(cloned);
      Phase97FSaveAndPerformanceEngine.rehydrateTransientIndices(returnedState);

      return {
        success: true,
        slotGeneration: nextGeneration,
        saveRevision: nextRevision,
        record: {
          slotId,
          status,
          metadata,
          gameState: returnedState,
          hasBackup: true,
          slotGeneration: nextGeneration,
          saveRevision: nextRevision,
          lifeId,
          worldId,
          sessionId
        }
      };
    } catch (err) {
      const classified = classifyStorageError(err);
      this.recordDiagnostic({
        operationType: opType,
        slotId,
        lifeId: state?.lifeId || null,
        sessionId: state?.sessionId || null,
        slotGeneration: reg.slotGeneration,
        saveRevision: reg.saveRevision,
        status: 'ERROR',
        errorCode: classified.code,
        errorMessage: classified.raw
      });
      return {
        success: false,
        errorCode: classified.code,
        error: classified.userMessage
      };
    } finally {
      if (acquiredSavingLock) {
        this.slotLocks[slotId] = null;
      }
    }
  }

  /**
   * PHASE 9.7A SECTION 6: ATOMIC SUCCESSOR TRANSFER COMMIT
   * 1. Verifies previousCommitToken against persistent SlotRegistry (rejects deleted/superseded slots).
   * 2. Preserves the last valid pre-transfer save into SLOT_BACKUP_KEYS before mutating primary storage.
   * 3. Atomically writes the transferred generation with new lifeId, new sessionId, incremented slotGeneration,
   *    and saveRevision = 1 while strictly preserving worldId & dynastyId.
   * 4. Immediately invalidates all old async writers/callbacks holding the previous generation's commitToken.
   * 5. Rolls back storage untouched if write fails.
   */
  public static commitSuccessorTransferToSlot(
    slotId: SaveSlotId,
    transferredState: GameState,
    previousCommitToken: SaveCommitToken,
    previousValidState: GameState,
    options?: { simulateStorageError?: boolean }
  ): SaveOperationResult & { commitToken?: SaveCommitToken } {
    const currentLock = this.slotLocks[slotId];
    if (currentLock !== null) {
      return {
        success: false,
        rejectedStale: true,
        errorCode: 'SLOT_LOCKED',
        error: `ช่องบันทึก 0${slotId} กำลังอยู่ระหว่างดำเนินการอื่น`
      };
    }

    const validity = this.isSessionTokenCurrent(previousCommitToken);
    if (!validity.valid) {
      this.recordDiagnostic({
        operationType: 'SUCCESSOR_TRANSFER',
        slotId,
        lifeId: previousCommitToken.lifeId,
        sessionId: previousCommitToken.sessionId,
        slotGeneration: previousCommitToken.slotGeneration,
        saveRevision: previousCommitToken.saveRevision ?? null,
        status: 'REJECTED_STALE',
        errorCode: validity.reasonCode || 'STALE_SESSION',
        errorMessage: validity.reasonThai || 'เซสชันเดิมหมดอายุก่อนทำการเปลี่ยนรุ่น'
      });
      return {
        success: false,
        rejectedStale: true,
        errorCode: validity.reasonCode || 'STALE_SESSION',
        error: validity.reasonThai || `ช่องบันทึก 0${slotId} ถูกลบหรือเปลี่ยนแปลงแล้ว`
      };
    }

    const reg = this.getSlotRegistryEntry(slotId);
    const key = SLOT_STORAGE_KEYS[slotId];
    const backupKey = SLOT_BACKUP_KEYS[slotId];
    const existingRaw = getStorage().getItem(key);
    const existingBackupRaw = getStorage().getItem(backupKey);

    this.slotLocks[slotId] = 'SAVING';
    try {
      if (!GameEngine.validateSaveData(transferredState)) {
        return {
          success: false,
          errorCode: 'INVALID_STATE',
          error: 'ข้อมูลผู้สืบทอดไม่ผ่านการตรวจสอบความสมบูรณ์ก่อนบันทึก'
        };
      }

      if (
        previousValidState.worldId &&
        transferredState.worldId &&
        previousValidState.worldId !== transferredState.worldId
      ) {
        return {
          success: false,
          errorCode: 'WORLD_ID_MISMATCH',
          error: 'worldId ไม่ตรงกับโลกเดิม ยกเลิกการบันทึกเพื่อความปลอดภัย'
        };
      }

      let existingCreatedAt: number | undefined;
      if (existingRaw) {
        try {
          const parsedOld = JSON.parse(existingRaw) as Partial<StoredSlotEnvelope>;
          existingCreatedAt = parsedOld.metadata?.createdAt;
        } catch {
          // ignore
        }
      }

      // Step 6: Preserve last valid save in backup before overwriting primary key (compacted losslessly)
      const preBackupState = deepClone(previousValidState);
      Phase97FSaveAndPerformanceEngine.compactStateForPersistence(preBackupState, { aggressive: false });
      const preBackupMeta = this.buildSaveMetadata(slotId, preBackupState, existingCreatedAt, {
        slotGeneration: reg.slotGeneration,
        saveRevision: reg.saveRevision,
        lifeId: preBackupState.lifeId,
        worldId: preBackupState.worldId,
        sessionId: preBackupState.sessionId
      });
      preBackupMeta.compactionApplied = true;
      const preBackupEnvelope: StoredSlotEnvelope = {
        slotId,
        status: preBackupState.character.alive && preBackupState.status !== 'DEAD' ? 'ACTIVE' : 'COMPLETED',
        metadata: preBackupMeta,
        gameState: preBackupState
      };

      const cloned = deepClone(transferredState);
      cloned.version = GAME_SAVE_VERSION;
      cloned.activeSlotId = slotId;
      Phase97FSaveAndPerformanceEngine.compactStateForPersistence(cloned, { aggressive: false });

      const nextGeneration = Math.max(1, reg.slotGeneration) + 1;
      const nextRevision = 1;
      const newLifeId = cloned.lifeId || GameEngine.generateUniqueId('life');
      const preservedWorldId =
        previousValidState.worldId ||
        cloned.worldId ||
        GameEngine.generateUniqueId(`world_${cloned.character.world}`);
      const newSessionId = cloned.sessionId || GameEngine.generateUniqueId('sess');

      cloned.lifeId = newLifeId;
      cloned.worldId = preservedWorldId;
      cloned.sessionId = newSessionId;
      cloned.slotGeneration = nextGeneration;
      cloned.saveRevision = nextRevision;

      const metadata = this.buildSaveMetadata(slotId, cloned, existingCreatedAt, {
        slotGeneration: nextGeneration,
        saveRevision: nextRevision,
        lifeId: newLifeId,
        worldId: preservedWorldId,
        sessionId: newSessionId
      });
      metadata.compactionApplied = true;

      const envelope: StoredSlotEnvelope = {
        slotId,
        status: 'ACTIVE',
        metadata,
        gameState: cloned
      };

      if (options?.simulateStorageError) {
        throw new Error('SIMULATED_STORAGE_WRITE_FAILURE');
      }

      const preBackupStatus: SaveSlotStatus =
        preBackupState.character.alive && preBackupState.status !== 'DEAD' ? 'ACTIVE' : 'COMPLETED';
      const preBackupJson = serializeSlotEnvelopeForStorage(
        slotId,
        preBackupStatus,
        preBackupMeta,
        preBackupState
      );
      const primaryJson = serializeSlotEnvelopeForStorage(slotId, 'ACTIVE', metadata, cloned);

      // Atomic commit: write backup first, then primary, then registry
      getStorage().setItem(backupKey, preBackupJson);
      getStorage().setItem(key, primaryJson);

      this.writeSlotRegistryEntry({
        slotId,
        slotGeneration: nextGeneration,
        saveRevision: nextRevision,
        activeLifeId: newLifeId,
        activeWorldId: preservedWorldId,
        activeSessionId: newSessionId,
        deletedAt: null,
        deletedGeneration: null,
        updatedAt: Date.now()
      });

      // Sync caller's state identifiers
      transferredState.lifeId = newLifeId;
      transferredState.worldId = preservedWorldId;
      transferredState.sessionId = newSessionId;
      transferredState.slotGeneration = nextGeneration;
      transferredState.saveRevision = nextRevision;

      const newToken: SaveCommitToken = {
        slotId,
        lifeId: newLifeId,
        worldId: preservedWorldId,
        dynastyId: cloned.dynastyId,
        characterId: cloned.activeCharacterId || cloned.character.characterId,
        sessionId: newSessionId,
        slotGeneration: nextGeneration,
        saveRevision: nextRevision
      };
      this.activeSessionTokens[slotId] = newToken;
      Phase103PerformanceEngine.invalidateSlotAndSessionCaches(slotId);

      // Also archive the deceased predecessor in global Legacy Archive (idempotent)
      this.recordCompletedLifeToLegacyArchive(preBackupState, slotId);

      this.broadcastCrossTabEvent({
        type: 'SLOT_SAVED',
        slotId,
        slotGeneration: nextGeneration,
        lifeId: newLifeId,
        sessionId: newSessionId
      });

      this.recordDiagnostic({
        operationType: 'SUCCESSOR_TRANSFER',
        slotId,
        lifeId: newLifeId,
        sessionId: newSessionId,
        slotGeneration: nextGeneration,
        saveRevision: nextRevision,
        status: 'SUCCESS'
      });

      const returnedTransferState = deepClone(cloned);
      Phase97FSaveAndPerformanceEngine.rehydrateTransientIndices(returnedTransferState);

      return {
        success: true,
        slotGeneration: nextGeneration,
        saveRevision: nextRevision,
        commitToken: newToken,
        record: {
          slotId,
          status: 'ACTIVE',
          metadata,
          gameState: returnedTransferState,
          hasBackup: true,
          slotGeneration: nextGeneration,
          saveRevision: nextRevision,
          lifeId: newLifeId,
          worldId: preservedWorldId,
          sessionId: newSessionId
        }
      };
    } catch (err) {
      // Restore previous storage state untouched on failure
      try {
        if (existingRaw !== null) getStorage().setItem(key, existingRaw);
        if (existingBackupRaw !== null) getStorage().setItem(backupKey, existingBackupRaw);
        this.writeSlotRegistryEntry(reg);
      } catch {
        // ignore rollback error
      }
      const classified = classifyStorageError(err);
      this.recordDiagnostic({
        operationType: 'SUCCESSOR_TRANSFER',
        slotId,
        lifeId: transferredState?.lifeId || null,
        sessionId: transferredState?.sessionId || null,
        slotGeneration: reg.slotGeneration,
        saveRevision: reg.saveRevision,
        status: 'ERROR',
        errorCode: classified.code,
        errorMessage: classified.raw
      });
      return {
        success: false,
        errorCode: classified.code,
        error: classified.userMessage
      };
    } finally {
      this.slotLocks[slotId] = null;
    }
  }

  /**
   * Backwards-compatible wrapper returning SaveSlotRecord.
   * Throws/returns ERROR record if commit fails or is rejected as stale.
   */
  public static saveToSlot(
    slotId: SaveSlotId,
    state: GameState,
    options: SaveToSlotOptions = {}
  ): SaveSlotRecord {
    const res = this.saveToSlotWithResult(slotId, state, options);
    if (res.success && res.record) {
      return res.record;
    }
    return {
      slotId,
      status: 'ERROR',
      metadata: null,
      gameState: null,
      hasBackup: Boolean(getStorage().getItem(SLOT_BACKUP_KEYS[slotId])),
      errorMessage: res.error || 'ไม่สามารถบันทึกข้อมูลได้'
    };
  }

  public static loadSlot(slotId: SaveSlotId): {
    success: boolean;
    record: SaveSlotRecord;
    commitToken?: SaveCommitToken;
    error?: string;
  } {
    if (this.slotLocks[slotId] === 'DELETING' || this.slotLocks[slotId] === 'CREATING') {
      return {
        success: false,
        record: this.inspectSlot(slotId),
        error: `ช่องเซฟที่ ${slotId} กำลังอยู่ระหว่างดำเนินการ`
      };
    }

    this.slotLocks[slotId] = 'LOADING';
    try {
      const record = this.inspectSlot(slotId);
      // inspectSlot saw 'LOADING' lock; normalize status from actual data
      const loadedStatus: SaveSlotStatus =
        record.gameState
          ? record.gameState.character.alive && record.gameState.status !== 'DEAD'
            ? 'ACTIVE'
            : 'COMPLETED'
          : record.corruptionReason
          ? 'CORRUPTED'
          : record.errorMessage
          ? 'ERROR'
          : 'EMPTY';

      if (loadedStatus === 'EMPTY') {
        return {
          success: false,
          record: { ...record, status: 'EMPTY' },
          error: `ช่องเซฟที่ ${slotId} ยังว่างอยู่`
        };
      }
      if (loadedStatus === 'CORRUPTED' || loadedStatus === 'ERROR' || !record.gameState) {
        return {
          success: false,
          record: { ...record, status: loadedStatus },
          error:
            record.corruptionReason ||
            record.errorMessage ||
            `ข้อมูลในช่องเซฟที่ ${slotId} เสียหาย กรุณากู้คืนจากข้อมูลสำรอง (Backup)`
        };
      }

      const isolatedState = deepClone(record.gameState);
      isolatedState.activeSlotId = slotId;

      const reg = this.getSlotRegistryEntry(slotId);
      const effectiveGen = Math.max(1, reg.slotGeneration || record.slotGeneration || 1);
      const effectiveRev = Math.max(1, reg.saveRevision || record.saveRevision || 1);
      const lifeId = isolatedState.lifeId || record.metadata?.lifeId || GameEngine.generateUniqueId('life');
      const worldId =
        isolatedState.worldId ||
        record.metadata?.worldId ||
        GameEngine.generateUniqueId(`world_${isolatedState.character.world}`);
      // Assign fresh sessionId on load so any older tab session for this slot is superseded cleanly
      const newSessionId = GameEngine.generateUniqueId('sess');

      isolatedState.lifeId = lifeId;
      isolatedState.worldId = worldId;
      isolatedState.sessionId = newSessionId;
      isolatedState.slotGeneration = effectiveGen;
      isolatedState.saveRevision = effectiveRev;

      try {
        this.writeSlotRegistryEntry({
          slotId,
          slotGeneration: effectiveGen,
          saveRevision: effectiveRev,
          activeLifeId: lifeId,
          activeWorldId: worldId,
          activeSessionId: newSessionId,
          deletedAt: null,
          deletedGeneration: null,
          updatedAt: Date.now()
        });
      } catch {
        // Non-fatal if storage is read-only
      }

      const commitToken: SaveCommitToken = {
        slotId,
        lifeId,
        worldId,
        sessionId: newSessionId,
        slotGeneration: effectiveGen,
        saveRevision: effectiveRev
      };
      this.activeSessionTokens[slotId] = commitToken;
      Phase103PerformanceEngine.invalidateSlotAndSessionCaches(slotId);

      this.recordDiagnostic({
        operationType: 'LOAD',
        slotId,
        lifeId,
        sessionId: newSessionId,
        slotGeneration: effectiveGen,
        saveRevision: effectiveRev,
        status: 'SUCCESS'
      });

      const finalMetadata = record.metadata
        ? {
            ...record.metadata,
            lifeId,
            worldId,
            sessionId: newSessionId,
            slotGeneration: effectiveGen,
            saveRevision: effectiveRev
          }
        : this.buildSaveMetadata(slotId, isolatedState, undefined, {
            slotGeneration: effectiveGen,
            saveRevision: effectiveRev,
            lifeId,
            worldId,
            sessionId: newSessionId
          });

      return {
        success: true,
        commitToken,
        record: {
          ...record,
          status: loadedStatus,
          metadata: finalMetadata,
          gameState: isolatedState,
          slotGeneration: effectiveGen,
          saveRevision: effectiveRev,
          lifeId,
          worldId,
          sessionId: newSessionId
        }
      };
    } finally {
      this.slotLocks[slotId] = null;
    }
  }

  /**
   * Safe atomic New Game creation (Phase 9.3.1 Sections 9, 10, 11, 12, 16, 17).
   * Builds and validates the entire new world in isolated memory BEFORE touching storage.
   * If world generation or initial save fails, the previous valid save in this slot stays 100% intact.
   */
  public static createNewLifeInSlot(
    slotId: SaveSlotId,
    worldType: WorldType,
    customSeed?: number,
    customName?: string,
    gender?: Gender,
    settings?: GlobalGameSettings,
    options?: CreateNewLifeOptions
  ): {
    success: boolean;
    record?: SaveSlotRecord;
    commitToken?: SaveCommitToken;
    error?: string;
    errorCode?: string;
  } {
    // Guard against rapid duplicate clicks or concurrent deletion on same slot
    if (this.slotLocks[slotId] !== null) {
      return {
        success: false,
        errorCode: 'SLOT_BUSY',
        error: `ช่องบันทึก 0${slotId} กำลังดำเนินการอยู่ กรุณารอสักครู่`
      };
    }

    // Check cancellation token before starting
    if (
      options?.operationToken !== undefined &&
      options?.getCurrentOperationToken &&
      options.operationToken !== options.getCurrentOperationToken()
    ) {
      return {
        success: false,
        errorCode: 'OPERATION_CANCELLED',
        error: 'การสร้างชีวิตใหม่ถูกยกเลิกแล้ว'
      };
    }

    this.slotLocks[slotId] = 'CREATING';

    // Capture exact prior storage state for rollback if initial commit fails midway
    const key = SLOT_STORAGE_KEYS[slotId];
    const backupKey = SLOT_BACKUP_KEYS[slotId];
    let prevPrimaryRaw: string | null = null;
    let prevBackupRaw: string | null = null;
    const prevRegEntry = this.getSlotRegistryEntry(slotId);

    try {
      prevPrimaryRaw = getStorage().getItem(key);
      prevBackupRaw = getStorage().getItem(backupKey);

      // Archive completed/deceased life to Legacy Archive before overwrite (read-only on slot!)
      if (prevPrimaryRaw) {
        try {
          const parsedPrev = JSON.parse(prevPrimaryRaw) as Partial<StoredSlotEnvelope>;
          const prevState = extractGameStateFromEnvelope(parsedPrev);
          if (
            prevState &&
            (parsedPrev.status === 'COMPLETED' || !prevState.character?.alive || prevState.status === 'DEAD')
          ) {
            this.recordCompletedLifeToLegacyArchive(prevState, slotId);
          }
        } catch {
          // ignore unreadable previous save during archive check
        }
      }

      // 1. Generate brand new world & player in completely isolated memory
      const activeSettings = settings || this.loadGlobalSettings();
      let newState: GameState;
      if (options?.generateStateOverride) {
        newState = options.generateStateOverride();
      } else {
        const tempEngine = new GameEngine();
        newState = tempEngine.createNewLifeState(
          worldType,
          customSeed,
          customName,
          gender
        );
      }

      // Re-check cancellation token right after generation
      if (
        options?.operationToken !== undefined &&
        options?.getCurrentOperationToken &&
        options.operationToken !== options.getCurrentOperationToken()
      ) {
        return {
          success: false,
          errorCode: 'OPERATION_CANCELLED',
          error: 'การสร้างชีวิตใหม่ถูกยกเลิกแล้ว'
        };
      }

      // 2. Enforce fresh identity & initial birth invariants (Section 11)
      const freshLifeId = GameEngine.generateUniqueId('life');
      const freshWorldId = GameEngine.generateUniqueId(`world_${worldType}`);
      const freshSessionId = GameEngine.generateUniqueId('sess');

      newState.activeSlotId = slotId;
      newState.lifeId = freshLifeId;
      newState.worldId = freshWorldId;
      newState.sessionId = freshSessionId;
      newState.slotGeneration = 0; // assigned cleanly on commit
      newState.saveRevision = 0;
      newState.playtimeSeconds = 0;
      newState.speedMultiplier = activeSettings.defaultSpeed;
      newState.pendingEvent = null;
      newState.lastOutcomeBanner = null;

      if (newState.character.ageMonths !== 0 || newState.tick !== 0) {
        throw new Error('Initial character age must start at 0 months');
      }
      if (worldType === 'hunter' && newState.world.firstGateOpened) {
        throw new Error('Hunter world cannot start with First Gate already opened at birth');
      }

      if (worldType === 'isekai' && newState.previousLife) {
        newState.isekaiPrologueActive = true;
        newState.playbackMode = 'MANUAL';
        newState.wasAutoRunning = false;
      } else if (activeSettings.autoStartOnNewLife && !newState.pendingEvent) {
        newState.playbackMode = 'RUNNING';
        newState.wasAutoRunning = true;
      } else {
        newState.playbackMode = 'MANUAL';
        newState.wasAutoRunning = false;
      }

      const validation = this.validateAndNormalizeGameState(newState, slotId);
      if (!validation.valid || !validation.state) {
        this.recordDiagnostic({
          operationType: 'CREATE_NEW_LIFE',
          slotId,
          lifeId: freshLifeId,
          sessionId: freshSessionId,
          slotGeneration: prevRegEntry.slotGeneration,
          saveRevision: prevRegEntry.saveRevision,
          status: 'ERROR',
          errorCode: 'VALIDATION_FAILED',
          errorMessage: validation.reason || 'Validation failed'
        });
        return {
          success: false,
          errorCode: 'VALIDATION_FAILED',
          error: 'ไม่สามารถสร้างชีวิตใหม่ได้ ข้อมูลเดิมยังคงอยู่ หากมี'
        };
      }

      // Preserve autoStartOnNewLife for non-prologue start
      if (
        activeSettings.autoStartOnNewLife &&
        !validation.state.isekaiPrologueActive &&
        !validation.state.pendingEvent
      ) {
        validation.state.playbackMode = 'RUNNING';
        validation.state.wasAutoRunning = true;
      }

      if (options?.simulateStorageError) {
        const simErr = new Error('Simulated QuotaExceededError during initial save');
        simErr.name = 'QuotaExceededError';
        throw simErr;
      }

      // 3. Commit new life with bumped generation (invalidates all old sessions for this slot!)
      const saveRes = this.saveToSlotWithResult(slotId, validation.state, {
        allowNewLifeCreation: true,
        forceNewGeneration: true
      });

      if (!saveRes.success || !saveRes.record) {
        // Rollback storage to preserve last valid revision if commit failed
        this.rollbackSlotStorage(slotId, prevPrimaryRaw, prevBackupRaw, prevRegEntry);
        return {
          success: false,
          errorCode: saveRes.errorCode || 'INITIAL_SAVE_FAILED',
          error:
            saveRes.error || 'ไม่สามารถสร้างชีวิตใหม่ได้ ข้อมูลเดิมยังคงอยู่ หากมี'
        };
      }

      const commitToken: SaveCommitToken = {
        slotId,
        lifeId: freshLifeId,
        worldId: freshWorldId,
        sessionId: freshSessionId,
        slotGeneration: saveRes.slotGeneration || 1,
        saveRevision: saveRes.saveRevision || 1
      };
      Phase103PerformanceEngine.invalidateSlotAndSessionCaches(slotId);

      this.recordDiagnostic({
        operationType: 'CREATE_NEW_LIFE',
        slotId,
        lifeId: freshLifeId,
        sessionId: freshSessionId,
        slotGeneration: commitToken.slotGeneration,
        saveRevision: commitToken.saveRevision ?? null,
        status: 'SUCCESS'
      });

      return {
        success: true,
        record: saveRes.record,
        commitToken
      };
    } catch (err) {
      // Rollback any partial write so previous valid save is 100% preserved!
      this.rollbackSlotStorage(slotId, prevPrimaryRaw, prevBackupRaw, prevRegEntry);
      const classified = classifyStorageError(err);
      this.recordDiagnostic({
        operationType: 'CREATE_NEW_LIFE',
        slotId,
        lifeId: null,
        sessionId: null,
        slotGeneration: prevRegEntry.slotGeneration,
        saveRevision: prevRegEntry.saveRevision,
        status: 'ERROR',
        errorCode: classified.code,
        errorMessage: classified.raw
      });
      return {
        success: false,
        errorCode: classified.code,
        error: 'ไม่สามารถสร้างชีวิตใหม่ได้ ข้อมูลเดิมยังคงอยู่ หากมี'
      };
    } finally {
      this.slotLocks[slotId] = null;
    }
  }

  private static rollbackSlotStorage(
    slotId: SaveSlotId,
    prevPrimaryRaw: string | null,
    prevBackupRaw: string | null,
    prevRegEntry: SlotRegistryEntry
  ): void {
    try {
      const key = SLOT_STORAGE_KEYS[slotId];
      const backupKey = SLOT_BACKUP_KEYS[slotId];
      if (prevPrimaryRaw !== null) {
        getStorage().setItem(key, prevPrimaryRaw);
      } else {
        getStorage().removeItem(key);
      }
      if (prevBackupRaw !== null) {
        getStorage().setItem(backupKey, prevBackupRaw);
      } else {
        getStorage().removeItem(backupKey);
      }
      this.writeSlotRegistryEntry(prevRegEntry);
    } catch {
      // ignore rollback errors when storage itself is unavailable
    }
  }

  /**
   * Complete 14-Step Delete Transaction (Phase 9.3.1 Sections 5, 6, 7, 13, 14, 19).
   * - Acquires per-slot DELETING lock
   * - Invalidates active session & bumps slotGeneration
   * - Removes primary save, per-slot backup, and any leftover legacy single-save keys
   * - Writes persistent Tombstone in slot registry (preserves Migration Marker, Global Settings, Legacy Archive, and other slots!)
   * - Verifies actual deletion in storage before returning success
   */
  public static deleteSlotTransaction(slotId: SaveSlotId): SaveOperationResult {
    if (this.slotLocks[slotId] !== null) {
      return {
        success: false,
        errorCode: 'SLOT_BUSY',
        error: `ช่องบันทึก 0${slotId} กำลังดำเนินการอยู่ กรุณารอสักครู่`
      };
    }

    this.slotLocks[slotId] = 'DELETING';
    const prevReg = this.getSlotRegistryEntry(slotId);
    const nextGeneration = prevReg.slotGeneration + 1;

    try {
      // Step 4: Invalidate session immediately & clear all Phase 10.3 slot caches / pending async writers
      this.invalidateSlotSession(slotId);
      Phase103PerformanceEngine.invalidateSlotAndSessionCaches(slotId);

      // Step 6 & 7: Remove slot primary & backup keys
      getStorage().removeItem(SLOT_STORAGE_KEYS[slotId]);
      getStorage().removeItem(SLOT_BACKUP_KEYS[slotId]);

      // Clean any legacy single-save leftovers WITHOUT touching MIGRATION_FLAG_KEY!
      try {
        if (!this.isLegacyMigrationCompleted()) {
          this.markLegacyMigrationCompleted();
        }
        getStorage().removeItem(LEGACY_SINGLE_SAVE_KEY);
        getStorage().removeItem(LEGACY_BACKUP_SAVE_KEY);
        getStorage().removeItem(LEGACY_MANUAL_SAVE_KEY);
      } catch {
        // non-fatal
      }

      // Step 8: Persist Deleted Slot Generation & Tombstone
      const now = Date.now();
      this.writeSlotRegistryEntry({
        slotId,
        slotGeneration: nextGeneration,
        saveRevision: 0,
        activeLifeId: null,
        activeWorldId: null,
        activeSessionId: null,
        deletedAt: now,
        deletedGeneration: nextGeneration,
        updatedAt: now
      });

      // Step 9: Verify deletion actually succeeded in persistent storage!
      const primaryRemains = getStorage().getItem(SLOT_STORAGE_KEYS[slotId]);
      const backupRemains = getStorage().getItem(SLOT_BACKUP_KEYS[slotId]);
      if (primaryRemains !== null || backupRemains !== null) {
        throw new Error('Storage verification failed: slot keys still present after removeItem');
      }

      this.broadcastCrossTabEvent({
        type: 'SLOT_DELETED',
        slotId,
        slotGeneration: nextGeneration,
        lifeId: null,
        sessionId: null
      });

      this.recordDiagnostic({
        operationType: 'DELETE',
        slotId,
        lifeId: prevReg.activeLifeId,
        sessionId: prevReg.activeSessionId,
        slotGeneration: nextGeneration,
        saveRevision: 0,
        status: 'SUCCESS'
      });

      return {
        success: true,
        slotGeneration: nextGeneration,
        saveRevision: 0,
        record: {
          slotId,
          status: 'EMPTY',
          metadata: null,
          gameState: null,
          hasBackup: false,
          slotGeneration: nextGeneration,
          saveRevision: 0,
          lifeId: null,
          worldId: null,
          sessionId: null
        }
      };
    } catch (err) {
      const classified = classifyStorageError(err);
      this.recordDiagnostic({
        operationType: 'DELETE',
        slotId,
        lifeId: prevReg.activeLifeId,
        sessionId: prevReg.activeSessionId,
        slotGeneration: prevReg.slotGeneration,
        saveRevision: prevReg.saveRevision,
        status: 'ERROR',
        errorCode: classified.code,
        errorMessage: classified.raw
      });
      return {
        success: false,
        errorCode: classified.code,
        error: 'ไม่สามารถลบบันทึกชีวิตได้ กรุณาลองใหม่อีกครั้ง'
      };
    } finally {
      this.slotLocks[slotId] = null;
    }
  }

  /** Backwards-compatible helper delegating to deleteSlotTransaction */
  public static deleteSlot(slotId: SaveSlotId): SaveOperationResult {
    return this.deleteSlotTransaction(slotId);
  }

  public static deleteAllSaveSlots(): void {
    for (const slotId of [1, 2, 3] as SaveSlotId[]) {
      this.deleteSlotTransaction(slotId);
    }
    try {
      getStorage().removeItem(LEGACY_SINGLE_SAVE_KEY);
      getStorage().removeItem(LEGACY_BACKUP_SAVE_KEY);
      getStorage().removeItem(LEGACY_MANUAL_SAVE_KEY);
    } catch {
      // ignore
    }
    this.broadcastCrossTabEvent({
      type: 'ALL_RESET',
      slotId: null
    });
  }

  /**
   * Corrupted Save Backup Recovery (Phase 9.3.1 Section 13 Fix).
   * STRICT RULE: NEVER resurrect an intentionally deleted slot from Backup!
   */
  public static recoverCorruptedSlotFromBackup(slotId: SaveSlotId): {
    recovered: boolean;
    record: SaveSlotRecord;
    message: string;
  } {
    const reg = this.getSlotRegistryEntry(slotId);
    const backupKey = SLOT_BACKUP_KEYS[slotId];

    // Section 13: If slot was intentionally deleted (tombstoned), REFUSE backup resurrection!
    if (reg.deletedGeneration !== null && reg.activeLifeId === null) {
      try {
        getStorage().removeItem(backupKey);
      } catch {
        // ignore
      }
      this.recordDiagnostic({
        operationType: 'RECOVER_BACKUP',
        slotId,
        lifeId: null,
        sessionId: null,
        slotGeneration: reg.slotGeneration,
        saveRevision: 0,
        status: 'REJECTED_STALE',
        errorCode: 'SLOT_INTENTIONALLY_DELETED',
        errorMessage: 'ปฏิเสธการกู้ Backup ของช่องบันทึกที่ผู้เล่นลบไปแล้ว'
      });
      return {
        recovered: false,
        record: this.inspectSlot(slotId),
        message: `ช่องบันทึก 0${slotId} ถูกลบโดยผู้เล่นแล้ว ระบบจะไม่กู้คืนข้อมูลเดิมจาก Backup อัตโนมัติ`
      };
    }

    const backupRaw = getStorage().getItem(backupKey);
    if (!backupRaw) {
      return {
        recovered: false,
        record: this.inspectSlot(slotId),
        message: `ไม่พบข้อมูลสำรอง (Backup) สำหรับช่องเซฟที่ ${slotId}`
      };
    }

    try {
      const parsed = JSON.parse(backupRaw) as Partial<StoredSlotEnvelope> & Partial<GameState>;
      const rawState = extractGameStateFromEnvelope(parsed);
      const backupGen = parsed.metadata?.slotGeneration ?? (rawState?.slotGeneration || 0);
      if (reg.deletedGeneration !== null && backupGen > 0 && backupGen <= reg.deletedGeneration) {
        try {
          getStorage().removeItem(backupKey);
        } catch {
          // ignore
        }
        return {
          recovered: false,
          record: this.inspectSlot(slotId),
          message: `ข้อมูลสำรองของช่องเซฟที่ ${slotId} เป็นข้อมูลรุ่นเก่าที่ถูกลบไปแล้ว`
        };
      }

      const check = this.validateAndNormalizeGameState(rawState, slotId);
      if (!check.valid || !check.state) {
        return {
          recovered: false,
          record: this.inspectSlot(slotId),
          message: `ข้อมูลสำรองของช่องเซฟที่ ${slotId} เสียหายเช่นกัน (${check.reason || 'Invalid'})`
        };
      }

      const saveRes = this.saveToSlotWithResult(slotId, check.state, {
        allowNewLifeCreation: true,
        forceNewGeneration: true
      });
      if (!saveRes.success || !saveRes.record) {
        return {
          recovered: false,
          record: this.inspectSlot(slotId),
          message: saveRes.error || `ไม่สามารถบันทึกข้อมูลที่กู้คืนของช่องเซฟที่ ${slotId} ได้`
        };
      }

      this.recordDiagnostic({
        operationType: 'RECOVER_BACKUP',
        slotId,
        lifeId: saveRes.record.lifeId || null,
        sessionId: saveRes.record.sessionId || null,
        slotGeneration: saveRes.slotGeneration ?? null,
        saveRevision: saveRes.saveRevision ?? null,
        status: 'SUCCESS'
      });

      return {
        recovered: true,
        record: saveRes.record,
        message: `กู้คืนข้อมูลช่องเซฟที่ ${slotId} (${saveRes.record.metadata?.characterName}) จาก Backup สำเร็จ`
      };
    } catch {
      return {
        recovered: false,
        record: this.inspectSlot(slotId),
        message: `ไม่สามารถอ่านไฟล์สำรองของช่องเซฟที่ ${slotId} ได้`
      };
    }
  }

  // ============================================================================
  // 5. EXPORT / IMPORT SAVE PER SLOT (Sections 13 & 14)
  // ============================================================================
  public static getExportFileNameForSlot(slotId: SaveSlotId, worldType?: WorldType): string {
    const slotNum = String(slotId).padStart(2, '0');
    const worldSlug = worldType || 'save';
    return `one-life-two-worlds-slot${slotNum}-${worldSlug}.json`;
  }

  public static exportSlotJson(slotId: SaveSlotId): {
    success: boolean;
    fileName?: string;
    jsonString?: string;
    error?: string;
  } {
    const record = this.inspectSlot(slotId);
    if (record.status === 'EMPTY' || !record.gameState || !record.metadata) {
      return {
        success: false,
        error: `ช่องเซฟที่ ${slotId} ไม่มีข้อมูลที่สามารถส่งออกได้`
      };
    }

    const exportState = deepClone(record.gameState);
    Phase97FSaveAndPerformanceEngine.compactStateForPersistence(exportState, { aggressive: false });
    const exportMeta: SaveMetadata = {
      ...record.metadata,
      compactionApplied: true
    };
    const envelope: StoredSlotEnvelope = {
      slotId,
      status: record.status,
      metadata: exportMeta,
      gameState: exportState
    };

    let jsonString = JSON.stringify(envelope, null, 2);
    if (jsonString.length > 1.5 * 1024 * 1024) {
      jsonString = JSON.stringify(envelope);
    }

    return {
      success: true,
      fileName: this.getExportFileNameForSlot(slotId, record.metadata.worldType),
      jsonString
    };
  }

  public static previewImportSlotJson(
    jsonString: string,
    targetSlotId: SaveSlotId
  ): SlotImportPreviewResult {
    if (!jsonString || typeof jsonString !== 'string') {
      return { valid: false, error: 'ไฟล์ที่เลือกไม่มีข้อความ JSON' };
    }
    if (jsonString.length > MAX_SAVE_IMPORT_BYTES) {
      return {
        valid: false,
        error: 'ขนาดไฟล์เซฟเกินขีดจำกัดความปลอดภัย (สูงสุดไม่เกิน 2MB)'
      };
    }

    const securityScan = this.containsForbiddenImportKeysOrScripts(jsonString);
    if (securityScan.unsafe) {
      return {
        valid: false,
        error: securityScan.reason || 'ไฟล์เซฟมีโครงสร้างที่ไม่อนุญาตตามนโยบายความปลอดภัย'
      };
    }

    try {
      const parsed = JSON.parse(jsonString) as Partial<StoredSlotEnvelope> & Partial<GameState>;
      const metaAny = parsed.metadata as (Partial<SaveMetadata> & { schemaVersion?: string }) | undefined;
      const envVerCheck = this.isIncompatibleFutureVersion(
        metaAny?.saveVersion || metaAny?.schemaVersion,
        metaAny?.gameVersion
      );
      if (envVerCheck.incompatible) {
        return {
          valid: false,
          error: envVerCheck.reason
        };
      }

      const rawGameState = extractGameStateFromEnvelope(parsed);
      const check = this.validateAndNormalizeGameState(rawGameState, targetSlotId);
      if (!check.valid || !check.state) {
        return {
          valid: false,
          error: check.reason || 'โครงสร้างไฟล์เซฟไม่ถูกต้อง'
        };
      }

      const metadata = this.buildSaveMetadata(
        targetSlotId,
        check.state,
        parsed.metadata?.createdAt
      );
      return {
        valid: true,
        metadata,
        migratedState: check.state
      };
    } catch (err) {
      return {
        valid: false,
        error:
          err instanceof Error
            ? `ไฟล์ JSON ไม่ถูกต้อง: ${err.message}`
            : 'ไม่สามารถอ่านไฟล์ JSON ได้'
      };
    }
  }

  public static commitImportToSlot(
    targetSlotId: SaveSlotId,
    jsonString: string
  ): {
    success: boolean;
    record?: SaveSlotRecord;
    error?: string;
  } {
    const preview = this.previewImportSlotJson(jsonString, targetSlotId);
    if (!preview.valid || !preview.migratedState) {
      return {
        success: false,
        error: preview.error || 'ไฟล์เซฟไม่ผ่านการตรวจสอบ'
      };
    }

    // Give imported save a fresh sessionId & slotGeneration so old sessions cannot overwrite it
    preview.migratedState.sessionId = GameEngine.generateUniqueId('sess');
    if (!preview.migratedState.lifeId) {
      preview.migratedState.lifeId = GameEngine.generateUniqueId('life');
    }

    const res = this.saveToSlotWithResult(targetSlotId, preview.migratedState, {
      allowNewLifeCreation: true,
      forceNewGeneration: true
    });

    if (!res.success || !res.record) {
      return {
        success: false,
        error: res.error || 'ไม่สามารถบันทึกไฟล์ที่นำเข้าได้'
      };
    }

    this.broadcastCrossTabEvent({
      type: 'SLOT_IMPORTED',
      slotId: targetSlotId,
      slotGeneration: res.slotGeneration,
      lifeId: res.record.lifeId,
      sessionId: res.record.sessionId
    });

    return {
      success: true,
      record: res.record
    };
  }

  /**
   * Phase 10.5 Section 20: Full Multi-Storage Player Backup Bundle (Slots 1-3 + Settings + Legacy Archive + Version Metadata)
   */
  public static exportFullPlayerBackupBundle(): {
    success: boolean;
    fileName: string;
    jsonString: string;
  } {
    const slots: Partial<Record<SaveSlotId, StoredSlotEnvelope>> = {};
    for (const s of [1, 2, 3] as SaveSlotId[]) {
      const rec = this.inspectSlot(s);
      if (rec.status !== 'EMPTY' && rec.gameState && rec.metadata) {
        const cloned = deepClone(rec.gameState);
        Phase97FSaveAndPerformanceEngine.compactStateForPersistence(cloned, { aggressive: false });
        slots[s] = {
          slotId: s,
          status: rec.status,
          metadata: rec.metadata,
          gameState: cloned
        };
      }
    }
    const bundle = {
      bundleFormat: 'OLTW_FULL_BACKUP_V1',
      exportedAt: Date.now(),
      versionMetadata: {
        gameVersion: PHASE_88_GAME_VERSION,
        buildVersion: PHASE_88_BUILD_VERSION,
        saveSchemaVersion: PHASE_88_SAVE_SCHEMA_VERSION,
        contentVersion: PHASE_88_CONTENT_VERSION,
        assetCacheVersion: PHASE_88_ASSET_CACHE_VERSION
      },
      settings: this.loadGlobalSettings(),
      legacyArchive: this.getLegacyArchiveList(),
      slots
    };
    return {
      success: true,
      fileName: `one-life-two-worlds-full-backup-v${PHASE_88_GAME_VERSION}.json`,
      jsonString: JSON.stringify(bundle)
    };
  }

  public static importFullPlayerBackupBundle(jsonString: string): {
    success: boolean;
    restoredSlots: SaveSlotId[];
    error?: string;
  } {
    if (!jsonString || typeof jsonString !== 'string') {
      return { success: false, restoredSlots: [], error: 'ไม่มีข้อมูล JSON สำหรับการกู้คืน' };
    }
    if (jsonString.length > MAX_SAVE_IMPORT_BYTES * 3) {
      return { success: false, restoredSlots: [], error: 'ไฟล์สำรองข้อมูลรวมมีขนาดใหญ่เกินขีดจำกัดความปลอดภัย' };
    }
    const sec = this.containsForbiddenImportKeysOrScripts(jsonString);
    if (sec.unsafe) {
      return { success: false, restoredSlots: [], error: sec.reason };
    }
    try {
      const parsed = JSON.parse(jsonString) as {
        bundleFormat?: string;
        versionMetadata?: { saveSchemaVersion?: string; gameVersion?: string };
        settings?: GlobalGameSettings;
        legacyArchive?: LegacyArchiveRecord[];
        slots?: Partial<Record<SaveSlotId, StoredSlotEnvelope>>;
      };
      if (parsed.bundleFormat !== 'OLTW_FULL_BACKUP_V1') {
        return { success: false, restoredSlots: [], error: 'รูปแบบไฟล์สำรองรวมไม่ถูกต้อง (Invalid bundleFormat)' };
      }
      const verCheck = this.isIncompatibleFutureVersion(
        parsed.versionMetadata?.saveSchemaVersion,
        parsed.versionMetadata?.gameVersion
      );
      if (verCheck.incompatible) {
        return { success: false, restoredSlots: [], error: verCheck.reason };
      }

      const restoredSlots: SaveSlotId[] = [];
      if (parsed.slots && typeof parsed.slots === 'object') {
        for (const s of [1, 2, 3] as SaveSlotId[]) {
          const env = parsed.slots[s];
          if (env && env.gameState) {
            const singleRes = this.commitImportToSlot(s, JSON.stringify(env));
            if (singleRes.success) {
              restoredSlots.push(s);
            }
          }
        }
      }
      if (parsed.settings && typeof parsed.settings === 'object') {
        this.saveGlobalSettings(parsed.settings);
      }
      if (Array.isArray(parsed.legacyArchive)) {
        try {
          getStorage().setItem(GLOBAL_LEGACY_ARCHIVE_KEY, JSON.stringify(parsed.legacyArchive.slice(0, 100)));
        } catch {
          // ignore
        }
      }
      return { success: true, restoredSlots };
    } catch (err) {
      return {
        success: false,
        restoredSlots: [],
        error: err instanceof Error ? err.message : 'ไม่สามารถอ่านไฟล์สำรองรวมได้'
      };
    }
  }

  // ============================================================================
  // 6. GLOBAL LEGACY ARCHIVE (Section 22 — Completed/Deceased Lives)
  // ============================================================================
  public static getLegacyArchiveList(): LegacyArchiveRecord[] {
    try {
      const raw = getStorage().getItem(GLOBAL_LEGACY_ARCHIVE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed as LegacyArchiveRecord[];
    } catch {
      return [];
    }
  }

  private static saveLegacyArchiveList(list: LegacyArchiveRecord[]): void {
    try {
      getStorage().setItem(GLOBAL_LEGACY_ARCHIVE_KEY, JSON.stringify(list.slice(0, 120)));
    } catch {
      // ignore
    }
  }

  public static recordCompletedLifeToLegacyArchive(
    state: GameState,
    slotId?: SaveSlotId
  ): LegacyArchiveRecord {
    const summary = DeathEngine.buildLifeSummary(state);
    const list = this.getLegacyArchiveList();

    // Dedup by seed + characterName + finalAgeMonths
    const archiveId = `legacy_${state.seed}_${state.character.name}_${state.character.ageMonths}`;
    const existingIdx = list.findIndex(
      (item) =>
        item.archiveId === archiveId ||
        (item.worldSeed === state.seed &&
          item.characterName === state.character.name &&
          item.finalAgeYears === summary.finalAgeYears &&
          item.finalAgeMonths === summary.finalAgeMonths)
    );

    const netWorth =
      summary.phase6Summary?.netWorthAtDeath ??
      state.personalFinances?.netWorth ??
      state.character.stats.money ??
      0;
    const currencyName =
      summary.phase6Summary?.currencyName ??
      (state.character.world === 'isekai' ? 'เหรียญทอง' : 'เครดิต');

    const record: LegacyArchiveRecord = {
      archiveId,
      slotId: slotId || state.activeSlotId,
      completedAt: Date.now(),
      completedAtIso: new Date().toISOString(),
      worldType: state.character.world,
      worldSeed: state.seed,
      characterName: state.character.name,
      gender: state.character.gender,
      race: state.character.race,
      finalAgeYears: summary.finalAgeYears,
      finalAgeMonths: summary.finalAgeMonths,
      careerName: summary.finalCareerName,
      careerHistory: summary.careerHistory,
      highestRank: summary.highestRank,
      powerStatus: this.buildPowerStatusSummary(state),
      blessingOrPowerName: state.character.blessingOrPowerName,
      netWorthAtDeath: netWorth,
      currencyName,
      deathCause: summary.deathCause,
      epitaph: summary.epitaph,
      achievements: summary.achievements,
      turningPoints: summary.turningPoints,
      notableRelationships: summary.notableRelationships.map((r) => ({
        name: r.name,
        role: String(r.role),
        affection: r.affection,
        alive: r.alive
      })),
      previousLifeSummary: state.previousLife
        ? {
            originType: state.previousLife.originType,
            name: state.previousLife.name,
            ageAtDeathYears: state.previousLife.ageAtDeathYears,
            occupation: state.previousLife.occupation,
            deathScenarioTitle: state.previousLife.deathTitle,
            unresolvedWish: state.previousLife.unresolvedWish
          }
        : null,
      fullSummary: summary
    };

    if (existingIdx >= 0) {
      list[existingIdx] = record;
    } else {
      list.unshift(record);
    }

    this.saveLegacyArchiveList(list);
    return record;
  }

  private static mergeReplayArchiveEntriesIntoGlobalArchive(state: GameState): void {
    if (!Array.isArray(state.replayArchive) || state.replayArchive.length === 0) return;
    const list = this.getLegacyArchiveList();

    for (const entry of state.replayArchive) {
      const archiveId = `legacy_migrated_${entry.lifeId || entry.seed}`;
      if (list.some((x) => x.archiveId === archiveId || x.worldSeed === entry.seed)) {
        continue;
      }
      const fallbackSummary: LegacyArchiveRecord = {
        archiveId,
        completedAt: Date.parse(entry.completedAtTimestamp) || Date.now(),
        completedAtIso: entry.completedAtTimestamp || new Date().toISOString(),
        worldType: entry.world,
        worldSeed: entry.seed,
        characterName: entry.characterName,
        gender: 'male',
        race: entry.race || 'มนุษย์',
        finalAgeYears: entry.ageYearsReached || 0,
        finalAgeMonths: 0,
        careerName: entry.mainCareer || 'พลเมือง',
        careerHistory: [entry.mainCareer || 'พลเมือง'],
        highestRank: entry.highestRank || 'NONE',
        powerStatus: entry.origin || 'บันทึกชีวิตในอดีต',
        blessingOrPowerName: entry.origin || '-',
        netWorthAtDeath: 0,
        currencyName: entry.world === 'isekai' ? 'เหรียญทอง' : 'เครดิต',
        deathCause: entry.deathCause || 'สิ้นอายุขัยตามบันทึก',
        epitaph: entry.worldEnding || 'ชีวิตที่ถูกจารึกไว้ในหอจดหมายเหตุ',
        achievements: entry.majorAchievements || [],
        turningPoints: [],
        notableRelationships: (entry.importantRelationships || []).map((name) => ({
          name,
          role: 'associate',
          affection: 60,
          alive: true
        })),
        previousLifeSummary: null,
        fullSummary: {
          id: entry.lifeId,
          seed: entry.seed,
          completedAt: entry.completedAtTimestamp,
          name: entry.characterName,
          world: entry.world,
          race: entry.race,
          rarity: 'Common',
          finalAgeYears: entry.ageYearsReached,
          finalAgeMonths: 0,
          familyBackground: entry.origin,
          socialClass: 'พลเมือง',
          blessingOrPowerName: entry.origin,
          finalCareerName: entry.mainCareer,
          careerHistory: [entry.mainCareer],
          highestRank: entry.highestRank,
          notableRelationships: [],
          achievements: entry.majorAchievements || [],
          failures: [],
          turningPoints: [],
          worldImpacts: [],
          deathCause: entry.deathCause,
          finalStats: state.character.stats,
          epitaph: entry.worldEnding
        }
      };
      list.push(fallbackSummary);
    }

    this.saveLegacyArchiveList(list);
  }

  public static filterAndSortLegacyArchive(
    worldFilter: 'all' | WorldType,
    sortBy: 'latest' | 'oldest_age' | 'highest_wealth' | 'highest_rank'
  ): LegacyArchiveRecord[] {
    let list = this.getLegacyArchiveList();

    if (worldFilter !== 'all') {
      list = list.filter((item) => item.worldType === worldFilter);
    }

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === 'oldest_age') {
        const ageA = a.finalAgeYears * 12 + a.finalAgeMonths;
        const ageB = b.finalAgeYears * 12 + b.finalAgeMonths;
        return ageB - ageA;
      }
      if (sortBy === 'highest_wealth') {
        return (b.netWorthAtDeath || 0) - (a.netWorthAtDeath || 0);
      }
      if (sortBy === 'highest_rank') {
        const rA = RANK_ORDER_SCORE[a.highestRank] ?? 0;
        const rB = RANK_ORDER_SCORE[b.highestRank] ?? 0;
        if (rB !== rA) return rB - rA;
        return b.completedAt - a.completedAt;
      }
      // default 'latest'
      return (b.completedAt || 0) - (a.completedAt || 0);
    });

    return sorted;
  }

  public static clearLegacyArchive(): void {
    try {
      getStorage().removeItem(GLOBAL_LEGACY_ARCHIVE_KEY);
    } catch {
      // ignore
    }
  }

  public static resetAllGameData(): void {
    this.deleteAllSaveSlots();
    this.clearLegacyArchive();
    this.resetGlobalSettingsToDefault();
  }

  // ============================================================================
  // 7. FEEDBACK & BUG REPORT BUILDER (Section 24 — Honest Offline Copy/Export)
  // ============================================================================
  public static getFeedbackCategoryThaiLabel(cat: FeedbackReportCategory): string {
    switch (cat) {
      case 'BUG_REPORT':
      case 'GENERAL_BUG':
        return 'บั๊กทั่วไป (General Bug)';
      case 'NPC_AND_NAMES':
        return 'NPC และชื่อ (NPC & Cultural Naming)';
      case 'EVENT_STORY_ISSUE':
      case 'EVENT_AND_CHOICES':
        return 'Event และตัวเลือก (Event & Choices)';
      case 'POWER_AND_SKILLS':
        return 'พลังและสกิล (Power & Skills)';
      case 'SAVE_SYSTEM':
        return 'ระบบเซฟ (Save System)';
      case 'PERFORMANCE':
        return 'ประสิทธิภาพ (Performance & Mobile)';
      case 'THAI_LOCALIZATION':
      case 'UI_LAYOUT_ISSUE':
        return 'ภาษาไทยและการแสดงผล (Thai Localization & UI)';
      case 'BALANCE_ISSUE':
      case 'FEATURE_SUGGESTION':
      case 'SUGGESTION':
        return 'ข้อเสนอแนะ (Suggestion & Balance)';
      default:
        return 'บั๊กทั่วไป (General Bug)';
    }
  }

  public static buildFeedbackReportPayload(params: {
    category: FeedbackReportCategory;
    title: string;
    description: string;
    stepsToReproduce: string;
    attachDiagnosticData: boolean;
    activeState?: GameState | null;
    activeSlotId?: SaveSlotId | null;
  }): FeedbackBugReportPayload {
    const {
      category,
      title,
      description,
      stepsToReproduce,
      attachDiagnosticData,
      activeState,
      activeSlotId
    } = params;

    let diagnostics: FeedbackBugReportPayload['diagnostics'] | undefined;
    if (attachDiagnosticData) {
      const totalMonths = activeState?.character?.ageMonths ?? null;
      const years =
        totalMonths !== null ? TimeEngine.getAgeYears(totalMonths) : null;
      const months =
        totalMonths !== null ? TimeEngine.getDisplayMonth(totalMonths) : null;
      const latestError = activeState?.developerErrors?.[0];
      diagnostics = {
        gameVersion: PHASE_88_GAME_VERSION,
        saveSchemaVersion: PHASE_88_SAVE_SCHEMA_VERSION,
        contentVersion: activeState?.contentPackVersion || PHASE_88_CONTENT_VERSION,
        balanceVersion: activeState?.balanceVersion || '10.2.1',
        slotId: activeSlotId ?? activeState?.activeSlotId ?? null,
        worldId: activeState?.worldId ?? activeState?.world?.worldId ?? null,
        worldType: activeState?.character?.world ?? null,
        worldMonth: activeState?.worldMonth ?? activeState?.tick ?? null,
        characterId: activeState?.character?.characterId ?? null,
        ageYears: years,
        ageMonths: months,
        careerName: activeState?.character?.careerName ?? null,
        rank: activeState?.character?.rank ?? null,
        activeEventId: activeState?.pendingEvent?.eventId ?? null,
        activeEventTitle: activeState?.pendingEvent?.title ?? null,
        worldSeed: activeState?.seed ?? null,
        recentErrorsCount: activeState?.developerErrors?.length ?? 0,
        errorCode: latestError?.errorType ?? null
      };
    }

    return {
      reportId: `OLTW-REP-${Date.now()}`,
      createdAtIso: new Date().toISOString(),
      category,
      categoryLabelThai: this.getFeedbackCategoryThaiLabel(category),
      title: title.trim() || '(ไม่ได้ระบุหัวข้อ)',
      description: description.trim() || '(ไม่ได้ระบุรายละเอียด)',
      stepsToReproduce: stepsToReproduce.trim() || '-',
      attachDiagnosticData,
      diagnostics
    };
  }

  public static formatFeedbackReportAsText(payload: FeedbackBugReportPayload): string {
    const lines: string[] = [
      '==================================================',
      'ONE LIFE, TWO WORLDS — รายงานปัญหาและข้อเสนอแนะ',
      '==================================================',
      `รหัสรายงาน: ${payload.reportId}`,
      `วันที่สร้าง: ${payload.createdAtIso}`,
      `หมวดหมู่: ${payload.categoryLabelThai}`,
      `หัวข้อ: ${payload.title}`,
      '--------------------------------------------------',
      '[รายละเอียด]',
      payload.description,
      '',
      '[ขั้นตอนก่อนเกิดปัญหา]',
      payload.stepsToReproduce
    ];

    if (payload.attachDiagnosticData && payload.diagnostics) {
      const d = payload.diagnostics;
      lines.push(
        '--------------------------------------------------',
        '[ข้อมูลระบบสำหรับนักพัฒนา (Diagnostic Snapshot)]',
        `- Game Version: ${d.gameVersion} (Schema: ${d.saveSchemaVersion}, Content: ${d.contentVersion || '-'}, Balance: ${d.balanceVersion || '-'})`,
        `- Save Slot: ${d.slotId ? `Slot 0${d.slotId}` : 'ไม่ได้อยู่ในเกม'}`,
        `- World: ${d.worldType ? (d.worldType === 'isekai' ? 'โลกแฟนตาซี (Isekai)' : 'โลกฮันเตอร์ (Hunter)') : '-'} (World ID: ${d.worldId || '-'}, Month: ${d.worldMonth ?? '-'})`,
        `- Character ID: ${d.characterId || '-'}`,
        `- อายุตัวละคร: ${d.ageYears !== null ? `${d.ageYears} ปี ${d.ageMonths} เดือน` : '-'}`,
        `- อาชีพ / Rank: ${d.careerName || '-'} / Rank ${d.rank || '-'}`,
        `- Active Event: ${d.activeEventId ? `${d.activeEventTitle} (${d.activeEventId})` : 'ไม่มี'}`,
        `- World Seed: ${d.worldSeed ?? '-'}`,
        `- บันทึกข้อผิดพลาดสะสม: ${d.recentErrorsCount} รายการ (${d.errorCode || 'NONE'})`
      );
    }

    lines.push('==================================================');
    return lines.join('\n');
  }

  /**
   * Losslessly migrates any legacy uncompressed localStorage slot envelopes (`gameState`)
   * into the compact LZ15 format (`compressedGameState`), freeing ~85% of quota immediately
   * without altering metadata, slotGeneration, saveRevision, or gameState contents.
   */
  public static recompressLegacyUncompressedSlots(): number {
    let migratedCount = 0;
    const storage = getStorage();
    for (const s of [1, 2, 3] as SaveSlotId[]) {
      for (const storageKey of [SLOT_STORAGE_KEYS[s], SLOT_BACKUP_KEYS[s]]) {
        try {
          const raw = storage.getItem(storageKey);
          if (!raw || raw.length < 4096) continue;
          const parsed = JSON.parse(raw) as Partial<StoredSlotEnvelope> & {
            compressedGameState?: string;
          };
          if (
            parsed &&
            !parsed.compressedGameState &&
            parsed.gameState &&
            parsed.metadata &&
            parsed.status
          ) {
            const compacted = serializeSlotEnvelopeForStorage(
              parsed.slotId || s,
              parsed.status,
              parsed.metadata,
              parsed.gameState
            );
            if (compacted.length < raw.length) {
              storage.setItem(storageKey, compacted);
              migratedCount += 1;
            }
          }
        } catch {
          // Never corrupt or drop an existing save during opportunistic recompression
        }
      }
    }
    return migratedCount;
  }
}
