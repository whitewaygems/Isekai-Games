import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GameEngine } from './engine/GameEngine';
import { Phase88SaveAndSettingsEngine } from './engine/Phase88SaveAndSettingsEngine';
import { Phase103PerformanceEngine } from './engine/Phase103PerformanceEngine';
import {
  GameScreenMode,
  GameState,
  Gender,
  GlobalGameSettings,
  MonthlyFocusType,
  SaveCommitToken,
  SaveOperationResult,
  SaveSlotId,
  SaveSlotRecord,
  SpeedMultiplier,
  WorldType
} from './types/game';
import { TopStatusHeader } from './components/TopStatusHeader';
import { EventAndLogCenter } from './components/EventAndLogCenter';
import { ActiveTabId, BottomControlDock } from './components/BottomControlDock';
import { SecondaryGroupSubTabs } from './components/SecondaryGroupSubTabs';
import type { SkippedQuietSpan } from './utils/quietMonthFold';
import {
  NAV_GROUPS,
  TAB_DISPLAY_META,
  getAllUnlockedProgressiveTabs,
  getNavGroupForTab,
  getTabUnlockStatus,
  getUnlockedTabsForGroup,
  loadSeenUnlockedTabs,
  saveSeenUnlockedTabs,
} from './engine/ProgressiveDisclosure';
import { ChoiceEventModal } from './components/ChoiceEventModal';
import { CharacterStatsModal } from './components/CharacterStatsModal';
import { IsekaiPrologueModal } from './components/IsekaiPrologueModal';
import { GenerationIntroModal } from './components/SuccessorSelectionModal';
import { LifeSummaryView } from './pages/LifeSummaryView';
import { SecondaryPanels } from './pages/SecondaryPanels';
import {
  AboutGameModal,
  FeedbackReportModal,
  HowToPlayModal,
  InGamePauseMenuModal,
  LegacyArchiveModal,
  MainMenuScreen,
  SaveSlotsScreen,
  SettingsModal,
  WorldSelectionAndGenesisScreen
} from './components/Phase88MenuAndModals';
import { Phase9ReleaseEngine } from './engine/Phase9ReleaseEngine';
import {
  Phase104ReleaseCandidateEngine,
  SoundAndAtmosphereEngine,
} from './engine/Phase104ReleaseCandidateEngine';
import {
  Phase104AchievementGalleryModal,
  Phase104AchievementToastBanner,
  Phase104LifeChronicleModal,
  Phase104MilestonePresentationModal,
} from './components/Phase104Modals';
import {
  DeveloperQAInspectorModal,
  FTUETutorialModal,
  OfflineIndicator,
  SafePWAUpdateBanner
} from './components/Phase9ReleaseComponents';

export default function App() {
  // Perform one-time legacy single-save migration on startup (never re-runs once completed)
  const engineRef = useRef<GameEngine | null>(null);
  if (!engineRef.current) {
    Phase88SaveAndSettingsEngine.migrateLegacySingleSaveToSlot1();
    Phase88SaveAndSettingsEngine.recompressLegacyUncompressedSlots();
    // Initialize a clean blank in-memory engine; do NOT bind or mutate any save slot until player explicitly loads/creates
    engineRef.current = new GameEngine();
  }

  // Always start on MAIN_MENU first (Section 2 & 3)
  const [screenMode, setScreenMode] = useState<GameScreenMode>('MAIN_MENU');
  const [activeSlotId, setActiveSlotId] = useState<SaveSlotId | null>(null);
  const [pendingNewLifeSlotId, setPendingNewLifeSlotId] = useState<SaveSlotId>(1);
  const [slotSelectionPurpose, setSlotSelectionPurpose] = useState<
    'NEW_GAME_PICK_SLOT' | 'LOAD_OR_MANAGE'
  >('LOAD_OR_MANAGE');

  const [saveSlots, setSaveSlots] = useState<SaveSlotRecord[]>(() =>
    Phase88SaveAndSettingsEngine.getAllSaveSlots()
  );
  const [globalSettings, setGlobalSettings] = useState<GlobalGameSettings>(() =>
    Phase88SaveAndSettingsEngine.loadGlobalSettings()
  );
  const [legacyCount, setLegacyCount] = useState<number>(
    () => Phase88SaveAndSettingsEngine.getLegacyArchiveList().length
  );

  const [gameState, setGameState] = useState<GameState>(() =>
    structuredClone(engineRef.current!.getState())
  );
  const [activeTab, setActiveTab] = useState<ActiveTabId>('main');
  const [isStatsModalOpen, setIsStatsModalOpen] = useState<boolean>(false);
  const [isDockOpen, setIsDockOpen] = useState(false);
  const [isReadingJournal, setIsReadingJournal] = useState(false);
  const quickStartToken = useRef<number | null>(null);
  const [isPauseMenuOpen, setIsPauseMenuOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isHowToPlayOpen, setIsHowToPlayOpen] = useState<boolean>(false);
  const [isLegacyArchiveOpen, setIsLegacyArchiveOpen] = useState<boolean>(false);
  const [isAchievementsOpen, setIsAchievementsOpen] = useState<boolean>(false);
  const [isLifeChronicleOpen, setIsLifeChronicleOpen] = useState<boolean>(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState<boolean>(false);
  const [isAboutOpen, setIsAboutOpen] = useState<boolean>(false);
  const [isFTUETutorialOpen, setIsFTUETutorialOpen] = useState<boolean>(false);
  const [isDeveloperQAOpen, setIsDeveloperQAOpen] = useState<boolean>(false);
  const [isIsolatedFixtureSession, setIsIsolatedFixtureSession] =
    useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSkippingToEvent, setIsSkippingToEvent] = useState<boolean>(false);
  const [skippedQuietSpans, setSkippedQuietSpans] = useState<SkippedQuietSpan[]>([]);

  // Authoritative Session & Cancellation Refs (prevent stale closures & Auto Save resurrection)
  const isTickRunningRef = useRef<boolean>(false);
  const isSkippingRef = useRef<boolean>(false);
  const skipTimerRef = useRef<number | null>(null);
  const skipRunMetaRef = useRef<{
    firstTick: number | null;
    lastTick: number | null;
    monthsAdvanced: number;
  }>({ firstTick: null, lastTick: null, monthsAdvanced: 0 });
  const activeSessionRef = useRef<SaveCommitToken | null>(null);
  const genesisOpTokenRef = useRef<number>(1);
  const [genesisOpToken, setGenesisOpToken] = useState<number>(1);

  const screenModeRef = useRef<GameScreenMode>(screenMode);
  screenModeRef.current = screenMode;
  const activeSlotIdRef = useRef<SaveSlotId | null>(activeSlotId);
  activeSlotIdRef.current = activeSlotId;
  const isIsolatedFixtureRef = useRef<boolean>(isIsolatedFixtureSession);
  isIsolatedFixtureRef.current = isIsolatedFixtureSession;

  const bumpGenesisOperationToken = useCallback((): number => {
    genesisOpTokenRef.current += 1;
    setGenesisOpToken(genesisOpTokenRef.current);
    return genesisOpTokenRef.current;
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const refreshSlotsAndArchive = useCallback(() => {
    setSaveSlots(Phase88SaveAndSettingsEngine.getAllSaveSlots());
    setLegacyCount(Phase88SaveAndSettingsEngine.getLegacyArchiveList().length);
  }, []);

  /**
   * Completely disposes active gameplay runtime state in memory (Phase 9.3.1 Section 11).
   * Stops simulation loop, invalidates session token, clears engine & UI modals without writing to storage.
   */
  const cancelSkipTimerOnly = useCallback(() => {
    if (skipTimerRef.current !== null) {
      window.clearTimeout(skipTimerRef.current);
      skipTimerRef.current = null;
    }
    isSkippingRef.current = false;
    skipRunMetaRef.current = { firstTick: null, lastTick: null, monthsAdvanced: 0 };
    setIsSkippingToEvent(false);
  }, []);

  const disposeActiveRuntimeSession = useCallback(() => {
    cancelSkipTimerOnly();
    setSkippedQuietSpans([]);
    isTickRunningRef.current = false;
    activeSessionRef.current = null;
    setActiveSlotId(null);
    activeSlotIdRef.current = null;
    if (engineRef.current) {
      const blank = engineRef.current.resetToBlankTitleState();
      setGameState(structuredClone(blank));
    }
    setActiveTab('main');
    setIsDockOpen(false);
    setIsReadingJournal(false);
    setIsStatsModalOpen(false);
    setIsPauseMenuOpen(false);
    setIsFTUETutorialOpen(false);
  }, [cancelSkipTimerOnly]);

  const persistCurrentSlot = useCallback(
    (forceSave = false) => {
      // Strictly forbid auto-saving outside GAMEPLAY or without a valid active session token
      if (!engineRef.current || isIsolatedFixtureRef.current) return;
      if (screenModeRef.current !== 'GAMEPLAY') return;

      const slotId = activeSlotIdRef.current;
      const token = activeSessionRef.current;
      if (!slotId || !token || token.slotId !== slotId) return;

      // Verify token against persistent registry before touching storage
      const validity = Phase88SaveAndSettingsEngine.isSessionTokenCurrent(token);
      if (!validity.valid) {
        engineRef.current.pauseForNavigation();
        activeSessionRef.current = null;
        setGameState(structuredClone(engineRef.current.getState()));
        refreshSlotsAndArchive();
        showToast(
          validity.reasonThai ||
            `ช่องบันทึก 0${slotId} ถูกลบหรือเปลี่ยนแปลงแล้ว ระบบหยุดการบันทึกอัตโนมัติเพื่อป้องกันข้อมูลทับกัน`
        );
        return;
      }

      engineRef.current.bindActiveSlot(slotId);
      const current = engineRef.current.getState();

      const interval = globalSettings.autoSaveIntervalMonths || 3;
      const isIntervalMonth = current.tick % interval === 0;
      const isCheckpoint =
        forceSave ||
        current.pendingEvent !== null ||
        current.lastOutcomeBanner !== null ||
        Boolean(current.phase104?.activeMilestonePresentation) ||
        current.status === 'DEAD' ||
        !current.character.alive;

      if (globalSettings.autoSaveEnabled || forceSave) {
        if (isCheckpoint || isIntervalMonth) {
          const res = Phase88SaveAndSettingsEngine.saveToSlotWithResult(slotId, current, {
            commitToken: token,
            isAutoSave: !forceSave
          });
          if (res.success) {
            activeSessionRef.current = {
              ...token,
              slotGeneration: res.slotGeneration ?? token.slotGeneration,
              saveRevision: res.saveRevision ?? (token.saveRevision ?? 0) + 1
            };
            refreshSlotsAndArchive();
          } else if (res.rejectedStale) {
            engineRef.current.pauseForNavigation();
            activeSessionRef.current = null;
            setGameState(structuredClone(engineRef.current.getState()));
            refreshSlotsAndArchive();
            showToast(
              res.error ||
                `ช่องบันทึก 0${slotId} ถูกแก้ไขหรือลบไปแล้ว ระบบหยุดการบันทึกอัตโนมัติ`
            );
          } else {
            showToast(res.error || 'ไม่สามารถบันทึกข้อมูลได้ กรุณาตรวจสอบพื้นที่จัดเก็บ');
          }
        }
      } else if (current.status === 'DEAD' || !current.character.alive) {
        Phase88SaveAndSettingsEngine.recordCompletedLifeToLegacyArchive(
          current,
          slotId
        );
        refreshSlotsAndArchive();
      }
    },
    [
      globalSettings.autoSaveEnabled,
      globalSettings.autoSaveIntervalMonths,
      refreshSlotsAndArchive,
      showToast
    ]
  );

  const syncStateFromEngine = useCallback(
    (forceSave = false) => {
      if (!engineRef.current) return;
      const latest = Phase103PerformanceEngine.createStructuralUiSnapshot(
        engineRef.current.getState()
      );
      if (activeSlotIdRef.current) {
        latest.activeSlotId = activeSlotIdRef.current;
      }
      setGameState(latest);

      // A blocking presentation always has priority over the character sheet.
      if (latest.pendingEvent || latest.lastOutcomeBanner || latest.phase104?.activeMilestonePresentation) {
        setIsStatsModalOpen(false);
      }

      persistCurrentSlot(forceSave);
    },
    [persistCurrentSlot]
  );

  useEffect(() => {
    SoundAndAtmosphereEngine.configure({
      masterVolume: globalSettings.masterVolume ?? 75,
      musicVolume: globalSettings.musicVolume ?? 55,
      sfxVolume: globalSettings.sfxVolume ?? 80,
      muted: Boolean(globalSettings.muted),
    });
  }, [
    globalSettings.masterVolume,
    globalSettings.musicVolume,
    globalSettings.sfxVolume,
    globalSettings.muted,
  ]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3800);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  // Guarded auto-save on tab hide / page unload (Section 8 — NEVER runs outside GAMEPLAY or with stale token)
  useEffect(() => {
    const handleBackgroundSave = () => {
      if (
        screenModeRef.current === 'GAMEPLAY' &&
        !isIsolatedFixtureRef.current &&
        activeSessionRef.current &&
        globalSettings.autoSaveEnabled
      ) {
        persistCurrentSlot(true);
      }
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        handleBackgroundSave();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handleBackgroundSave);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handleBackgroundSave);
    };
  }, [globalSettings.autoSaveEnabled, persistCurrentSlot]);

  // Multi-tab coordination (Section 18 — stop stale tab auto-save if another tab deletes/overwrites active slot)
  useEffect(() => {
    const unsubscribe = Phase88SaveAndSettingsEngine.subscribeToCrossTabSaveEvents((ev) => {
      refreshSlotsAndArchive();

      if (
        screenModeRef.current === 'GAMEPLAY' &&
        !isIsolatedFixtureRef.current &&
        activeSlotIdRef.current !== null &&
        activeSessionRef.current !== null
      ) {
        const mySlot = activeSlotIdRef.current;
        const mySession = activeSessionRef.current;
        const affectsMySlot =
          ev.type === 'ALL_RESET' ||
          (ev.slotId === mySlot &&
            (ev.type === 'SLOT_DELETED' ||
              ev.type === 'SLOT_CREATED' ||
              ev.type === 'SLOT_IMPORTED' ||
              (ev.sessionId !== undefined &&
                ev.sessionId !== null &&
                ev.sessionId !== mySession.sessionId) ||
              (ev.slotGeneration !== undefined &&
                ev.slotGeneration !== mySession.slotGeneration)));

        if (affectsMySlot && engineRef.current) {
          engineRef.current.pauseForNavigation();
          activeSessionRef.current = null;
          setGameState(structuredClone(engineRef.current.getState()));
          showToast(
            `ช่องบันทึก 0${mySlot} ถูกแก้ไขหรือลบจากหน้าต่างอื่นแล้ว ระบบหยุดการบันทึกอัตโนมัติของหน้าต่างนี้เพื่อป้องกันข้อมูลทับกัน`
          );
        }
      }
    });
    return unsubscribe;
  }, [refreshSlotsAndArchive, showToast]);

  // Increment playtime counter every second while actively on GAMEPLAY screen and tab is visible
  useEffect(() => {
    if (screenMode !== 'GAMEPLAY') return;
    const id = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      if (!engineRef.current) return;
      const st = engineRef.current.getState();
      if (st.status === 'PLAYING' && st.character.alive) {
        st.playtimeSeconds = (st.playtimeSeconds || 0) + 1;
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [screenMode]);

  // ==========================================================
  // CENTRALIZED HOTFIX 11.3.1 PAUSE / BLOCKING GUARD
  // ==========================================================
  const isGameplaySimulationBlocked =
    screenMode !== 'GAMEPLAY' ||
    activeTab !== 'main' ||
    isDockOpen ||
    isReadingJournal ||
    isStatsModalOpen ||
    isAchievementsOpen ||
    isLifeChronicleOpen ||
    isPauseMenuOpen ||
    isSettingsOpen ||
    isHowToPlayOpen ||
    isLegacyArchiveOpen ||
    isFeedbackOpen ||
    isAboutOpen ||
    isFTUETutorialOpen ||
    isDeveloperQAOpen ||
    gameState.isekaiPrologueActive ||
    Boolean(gameState.generationIntroBanner && !gameState.generationIntroBanner.dismissed) ||
    gameState.pendingEvent !== null ||
    gameState.lastOutcomeBanner !== null ||
    Boolean(gameState.phase104?.activeMilestonePresentation) ||
    !gameState.character.alive ||
    gameState.status !== 'PLAYING';

  const isGameplaySimulationBlockedRef = useRef<boolean>(isGameplaySimulationBlocked);
  isGameplaySimulationBlockedRef.current = isGameplaySimulationBlocked;

  const finishSkipToEvent = useCallback(
    (stopReason: SkippedQuietSpan['stopReason'], notifyMessage?: string) => {
      if (skipTimerRef.current !== null) {
        window.clearTimeout(skipTimerRef.current);
        skipTimerRef.current = null;
      }
      const wasSkipping = isSkippingRef.current;
      isSkippingRef.current = false;
      const meta = skipRunMetaRef.current;
      skipRunMetaRef.current = { firstTick: null, lastTick: null, monthsAdvanced: 0 };
      setIsSkippingToEvent(false);

      if (!wasSkipping) return;

      if (meta.monthsAdvanced >= 2 && meta.firstTick !== null && meta.lastTick !== null) {
        const span: SkippedQuietSpan = {
          id: `skip_${meta.firstTick}_${meta.lastTick}_${Date.now()}`,
          startTick: meta.firstTick,
          endTick: meta.lastTick,
          monthsAdvanced: meta.monthsAdvanced,
          stopReason,
        };
        setSkippedQuietSpans((prev) => [...prev.slice(-24), span]);
      }

      const saveInterval = globalSettings.autoSaveIntervalMonths || 3;
      syncStateFromEngine(meta.monthsAdvanced >= saveInterval);

      if (notifyMessage) {
        showToast(notifyMessage);
      } else if (stopReason === 'cap' && meta.monthsAdvanced > 0) {
        showToast(`ข้ามผ่าน ${meta.monthsAdvanced} เดือนเงียบสงบแล้ว (ครบเพดาน 12 เดือน)`);
      }
    },
    [globalSettings.autoSaveIntervalMonths, showToast, syncStateFromEngine]
  );

  // Immediately stop skip-to-event on ANY Hotfix 11.3.1 pause/modal/tab condition
  useEffect(() => {
    if (isGameplaySimulationBlocked && isSkippingRef.current) {
      finishSkipToEvent('paused');
    }
  }, [isGameplaySimulationBlocked, finishSkipToEvent]);

  // Stop skip-to-event if browser tab becomes hidden or component unmounts
  useEffect(() => {
    const onVisChange = () => {
      if (document.visibilityState === 'hidden' && isSkippingRef.current) {
        finishSkipToEvent('paused');
      }
    };
    document.addEventListener('visibilitychange', onVisChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
      if (skipTimerRef.current !== null) {
        window.clearTimeout(skipTimerRef.current);
        skipTimerRef.current = null;
      }
      isSkippingRef.current = false;
    };
  }, [finishSkipToEvent]);

  // ==========================================================
  // SINGLE AUTHORITATIVE SIMULATION LOOP (ONLY IN GAMEPLAY)
  // ==========================================================
  useEffect(() => {
    if (gameState.playbackMode !== 'RUNNING') return;
    if (isGameplaySimulationBlocked || isSkippingToEvent) {
      return;
    }

    const baseMonthTickMs = 1500;
    const tickDelay = baseMonthTickMs / (gameState.speedMultiplier || 1);
    const scheduledToken = engineRef.current?.getSchedulerTimerToken();

    const timerId = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      if (isTickRunningRef.current || !engineRef.current || !scheduledToken) return;
      isTickRunningRef.current = true;
      try {
        const current = engineRef.current.getState();
        if (
          current.playbackMode !== 'RUNNING' ||
          current.isekaiPrologueActive ||
          current.pendingEvent !== null ||
          current.lastOutcomeBanner !== null ||
          Boolean(current.phase104?.activeMilestonePresentation) ||
          !current.character.alive ||
          current.status !== 'PLAYING'
        ) {
          syncStateFromEngine(true);
          return;
        }
        const tickRes = engineRef.current.executeGuardedTimerTick(scheduledToken);
        if (tickRes.staleRejected) {
          syncStateFromEngine(true);
          return;
        }
        syncStateFromEngine(false);
      } finally {
        isTickRunningRef.current = false;
      }
    }, tickDelay);

    return () => {
      window.clearInterval(timerId);
    };
  }, [
    screenMode,
    gameState.playbackMode,
    gameState.speedMultiplier,
    gameState.isekaiPrologueActive,
    gameState.generationIntroBanner?.dismissed,
    gameState.pendingEvent,
    gameState.lastOutcomeBanner,
    gameState.phase104?.activeMilestonePresentation,
    gameState.phase104?.schedulerLockState?.schedulerGeneration,
    gameState.character.alive,
    gameState.status,
    activeTab,
    isDockOpen,
    isReadingJournal,
    isStatsModalOpen,
    isAchievementsOpen,
    isLifeChronicleOpen,
    isPauseMenuOpen,
    isSettingsOpen,
    isHowToPlayOpen,
    isLegacyArchiveOpen,
    isFeedbackOpen,
    isAboutOpen,
    isFTUETutorialOpen,
    isDeveloperQAOpen,
    isGameplaySimulationBlocked,
    isSkippingToEvent,
    syncStateFromEngine
  ]);

  // ==========================================================
  // PHASE 8.8 + 9.3.1 NAVIGATION & SLOT HANDLERS
  // ==========================================================
  const handleContinueLatest = () => {
    const latest = Phase88SaveAndSettingsEngine.getLatestContinuableSlot();
    if (!latest || !latest.gameState) {
      refreshSlotsAndArchive();
      showToast('ยังไม่มีชีวิตที่สามารถเล่นต่อได้ กรุณาเริ่มชีวิตใหม่');
      return;
    }
    handleLoadSlotIntoGameplay(latest.slotId);
  };

  const handleLoadSlotIntoGameplay = (slotId: SaveSlotId) => {
    bumpGenesisOperationToken();
    const loaded = Phase88SaveAndSettingsEngine.loadSlot(slotId);
    if (!loaded.success || !loaded.record.gameState) {
      refreshSlotsAndArchive();
      showToast(loaded.error || 'ไม่สามารถโหลดข้อมูลช่องเซฟนี้ได้');
      return;
    }

    cancelSkipTimerOnly();
    setSkippedQuietSpans([]);
    isTickRunningRef.current = false;
    setIsIsolatedFixtureSession(false);
    isIsolatedFixtureRef.current = false;
    setActiveSlotId(slotId);
    activeSlotIdRef.current = slotId;

    if (
      loaded.record.status === 'COMPLETED' ||
      !loaded.record.gameState.character.alive ||
      loaded.record.gameState.status === 'DEAD'
    ) {
      // Deceased life -> open Death Summary view in read-only mode (never auto-save over completed life)
      activeSessionRef.current = null;
      engineRef.current!.loadState(loaded.record.gameState);
      setGameState(structuredClone(engineRef.current!.getState()));
      setActiveTab('main');
      setIsPauseMenuOpen(false);
      setIsStatsModalOpen(false);
      setScreenMode('GAMEPLAY');
      showToast(
        `กำลังเปิดดูบันทึกชีวิตของ "${loaded.record.gameState.character.name}" (เสียชีวิตแล้ว)`
      );
      return;
    }

    activeSessionRef.current =
      loaded.commitToken || Phase88SaveAndSettingsEngine.getActiveSessionToken(slotId);
    const st = engineRef.current!.loadSlotState(loaded.record.gameState);
    st.activeSlotId = slotId;
    setGameState(structuredClone(st));
    setActiveTab('main');
    setIsPauseMenuOpen(false);
    setIsStatsModalOpen(false);
    setScreenMode('GAMEPLAY');
    refreshSlotsAndArchive();
    showToast(
      `โหลด SAVE SLOT 0${slotId}: ${st.character.name} (${
        st.character.world === 'isekai' ? 'โลกแฟนตาซี' : 'โลกฮันเตอร์'
      })`
    );
  };

  const handleCompleteWorldGenesis = (params: {
    slotId: SaveSlotId;
    worldType: WorldType;
    customSeed?: number;
    customName?: string;
    gender?: Gender;
    operationToken: number;
  }) => {
    // Reject late/cancelled World Genesis callbacks (Section 17 & TEST 21)
    if (params.operationToken !== genesisOpTokenRef.current) {
      return;
    }

    // The shortcut never grants permission to replace a slot filled by another tab.
    if (quickStartToken.current === params.operationToken &&
        Phase88SaveAndSettingsEngine.inspectSlot(params.slotId).status !== 'EMPTY') {
      bumpGenesisOperationToken();
      refreshSlotsAndArchive();
      setScreenMode('SAVE_SLOT_SELECTION');
      return;
    }
    const res = Phase88SaveAndSettingsEngine.createNewLifeInSlot(
      params.slotId,
      params.worldType,
      params.customSeed,
      params.customName,
      params.gender,
      globalSettings,
      {
        operationToken: params.operationToken,
        getCurrentOperationToken: () => genesisOpTokenRef.current
      }
    );

    if (!res.success || !res.record?.gameState) {
      if (res.errorCode !== 'OPERATION_CANCELLED') {
        showToast(res.error || 'เกิดข้อผิดพลาดในการสร้างชีวิตใหม่ ข้อมูลเดิมยังคงอยู่');
      }
      refreshSlotsAndArchive();
      setScreenMode('SAVE_SLOT_SELECTION');
      return;
    }

    // Complete runtime reset with brand-new life state & authoritative session token
    cancelSkipTimerOnly();
    setSkippedQuietSpans([]);
    isTickRunningRef.current = false;
    setIsIsolatedFixtureSession(false);
    isIsolatedFixtureRef.current = false;
    setActiveSlotId(params.slotId);
    activeSlotIdRef.current = params.slotId;
    activeSessionRef.current =
      res.commitToken || Phase88SaveAndSettingsEngine.getActiveSessionToken(params.slotId);

    engineRef.current!.loadState(res.record.gameState);
    const st = engineRef.current!.getState();
    st.activeSlotId = params.slotId;
    setGameState(structuredClone(st));
    refreshSlotsAndArchive();
    setActiveTab('main');
    setIsPauseMenuOpen(false);
    setIsStatsModalOpen(false);
    setScreenMode('GAMEPLAY');

    // Phase 9 Section 4: Show FTUE on first new life if not completed and beginner tips enabled
    if (
      globalSettings.showBeginnerTips &&
      !Phase9ReleaseEngine.isFTUECompleted() &&
      !st.isekaiPrologueActive
    ) {
      setIsFTUETutorialOpen(true);
    }

    showToast(
      `กำเนิดชีวิตใหม่ใน SAVE SLOT 0${params.slotId} (${
        params.worldType === 'isekai'
          ? 'โลกต่างมิติแฟนตาซี'
          : 'โลกฮันเตอร์ยุคใหม่'
      })`
    );
  };

  const handleExportSlot = (slotId: SaveSlotId) => {
    const res = Phase88SaveAndSettingsEngine.exportSlotJson(slotId);
    if (!res.success || !res.jsonString || !res.fileName) {
      showToast(res.error || 'ไม่สามารถส่งออกเซฟได้');
      return;
    }
    const blob = new Blob([res.jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = res.fileName;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`ส่งออกไฟล์ ${res.fileName} เรียบร้อยแล้ว`);
  };

  const handleImportToSlot = (slotId: SaveSlotId, jsonString: string) => {
    const res = Phase88SaveAndSettingsEngine.commitImportToSlot(
      slotId,
      jsonString
    );
    if (res.success) {
      if (slotId === activeSlotIdRef.current) {
        activeSessionRef.current = null;
      }
      refreshSlotsAndArchive();
    }
    return { success: res.success, error: res.error };
  };

  const handleDeleteSlot = (slotId: SaveSlotId): SaveOperationResult => {
    // Cancel any pending world generation and dispose active runtime state if deleting the loaded slot
    bumpGenesisOperationToken();
    if (slotId === activeSlotIdRef.current || activeSessionRef.current?.slotId === slotId) {
      disposeActiveRuntimeSession();
    }
    const res = Phase88SaveAndSettingsEngine.deleteSlotTransaction(slotId);
    refreshSlotsAndArchive();
    return res;
  };

  const handleRecoverCorruptedSlot = (slotId: SaveSlotId) => {
    const res =
      Phase88SaveAndSettingsEngine.recoverCorruptedSlotFromBackup(slotId);
    refreshSlotsAndArchive();
    return { recovered: res.recovered, message: res.message };
  };

  const handleUpdateGlobalSettings = (next: GlobalGameSettings) => {
    const saved = Phase88SaveAndSettingsEngine.saveGlobalSettings(next);
    setGlobalSettings(saved);
  };

  const handleResetGlobalSettings = () => {
    const defaults = Phase88SaveAndSettingsEngine.resetGlobalSettingsToDefault();
    setGlobalSettings(defaults);
    showToast('คืนค่าการตั้งค่าเริ่มต้นเรียบร้อยแล้ว');
  };

  const handleSaveAndReturnMainMenu = () => {
    if (engineRef.current) {
      engineRef.current.pauseForNavigation();
      if (
        screenModeRef.current === 'GAMEPLAY' &&
        !isIsolatedFixtureRef.current &&
        activeSlotIdRef.current &&
        activeSessionRef.current
      ) {
        persistCurrentSlot(true);
      }
      setGameState(structuredClone(engineRef.current.getState()));
    }
    // Clear active session token while on Main Menu so no background effect can ever auto-save
    activeSessionRef.current = null;
    refreshSlotsAndArchive();
    setIsPauseMenuOpen(false);
    setScreenMode('MAIN_MENU');
  };

  // ==========================================================
  // PHASE 9.7A: ATOMIC SUCCESSOR TRANSFER HANDLER (SECTION 6)
  // ==========================================================
  const handleTransferToSuccessor = (successorNpcId: string) => {
    if (!engineRef.current) return;

    // 1. Stop Auto Play & cancel any pending async operations
    cancelSkipTimerOnly();
    setSkippedQuietSpans([]);
    isTickRunningRef.current = false;
    bumpGenesisOperationToken();

    // 2. Preserve the last valid state before transfer for atomic rollback
    const preTransferState = structuredClone(engineRef.current.getState());
    const slotId = activeSlotIdRef.current;

    // 3. Execute atomic in-engine transfer (validates successor, rebinds world/NPCs/relationships/inheritance)
    const transferRes = engineRef.current.transferToSuccessor(successorNpcId);
    if (!transferRes.success) {
      engineRef.current.loadState(preTransferState);
      setGameState(structuredClone(engineRef.current.getState()));
      showToast(transferRes.error || 'ไม่สามารถเปลี่ยนผู้สืบทอดได้ ระบบคืนค่าสถานะเดิมอย่างปลอดภัยแล้ว');
      return;
    }

    const transferredState = engineRef.current.getState();

    // 4. Commit atomically to save slot (invalidating all stale predecessor save tokens)
    if (!isIsolatedFixtureRef.current && slotId) {
      transferredState.activeSlotId = slotId;
      const previousToken =
        activeSessionRef.current ||
        Phase88SaveAndSettingsEngine.getActiveSessionToken(slotId);

      if (!previousToken) {
        engineRef.current.loadState(preTransferState);
        setGameState(structuredClone(engineRef.current.getState()));
        refreshSlotsAndArchive();
        showToast(
          `ไม่พบสิทธิ์เซสชันที่ถูกต้องสำหรับช่องบันทึก 0${slotId} ระบบกู้คืนสถานะก่อนหน้าอย่างปลอดภัยแล้ว`
        );
        return;
      }

      const commitRes = Phase88SaveAndSettingsEngine.commitSuccessorTransferToSlot(
        slotId,
        transferredState,
        previousToken,
        preTransferState
      );

      if (!commitRes.success || !commitRes.commitToken) {
        // Atomic rollback on storage commit failure — never lose world data
        engineRef.current.loadState(preTransferState);
        setGameState(structuredClone(engineRef.current.getState()));
        refreshSlotsAndArchive();
        showToast(
          commitRes.error ||
            'ไม่สามารถบันทึกการเปลี่ยนผู้สืบทอดลงช่องเซฟได้ ระบบกู้คืนสถานะก่อนหน้าอย่างปลอดภัยแล้ว'
        );
        return;
      }

      // Bind new authoritative session token (all old Gen-1 auto-save writers are now stale & rejected)
      activeSessionRef.current = commitRes.commitToken;
    }

    // 5. Sync React UI & remain paused (Auto Play stays paused after transfer)
    setGameState(structuredClone(engineRef.current.getState()));
    setActiveTab('main');
    setIsPauseMenuOpen(false);
    setIsStatsModalOpen(false);
    refreshSlotsAndArchive();
    showToast(
      `เริ่มรุ่นที่ ${transferRes.generationNumber || 2}: ควบคุม ${
        transferredState.character.name
      } ต่อในโลกเดิมเรียบร้อยแล้ว`
    );
  };

  // ==========================================================
  // GAMEPLAY ACTION HANDLERS
  // ==========================================================
  const handleNextMonth = () => {
    if (isSkippingRef.current) {
      finishSkipToEvent('paused');
    }
    if (!engineRef.current || isTickRunningRef.current || isGameplaySimulationBlockedRef.current) return;
    isTickRunningRef.current = true;
    try {
      const res = engineRef.current.advanceOneMonth();
      syncStateFromEngine(false);
      if (!res.advanced && res.reason) {
        showToast(res.reason);
      }
    } finally {
      isTickRunningRef.current = false;
    }
  };

  const handleSkipToNextEvent = () => {
    // Toggle off immediately if already skipping
    if (isSkippingRef.current) {
      finishSkipToEvent('paused', 'หยุดการข้ามเดือนว่างแล้ว');
      return;
    }
    if (!engineRef.current || isTickRunningRef.current || isGameplaySimulationBlockedRef.current) {
      return;
    }

    // Pause Auto Play cleanly before starting deterministic skip-to-event
    if (engineRef.current.getState().playbackMode === 'RUNNING') {
      engineRef.current.toggleUserAutoPlay();
    }

    const MAX_SKIP_MONTHS = 12;
    isSkippingRef.current = true;
    skipRunMetaRef.current = { firstTick: null, lastTick: null, monthsAdvanced: 0 };
    setIsSkippingToEvent(true);

    const stepNextQuietMonth = () => {
      if (!isSkippingRef.current || !engineRef.current) return;
      if (
        isGameplaySimulationBlockedRef.current ||
        (typeof document !== 'undefined' && document.visibilityState === 'hidden')
      ) {
        finishSkipToEvent('paused');
        return;
      }
      if (isTickRunningRef.current) {
        skipTimerRef.current = window.setTimeout(stepNextQuietMonth, 16);
        return;
      }

      isTickRunningRef.current = true;
      let shouldContinue = false;
      let stopReason: SkippedQuietSpan['stopReason'] = 'cap';
      let notifyMsg: string | undefined;

      try {
        const before = engineRef.current.getState();
        if (
          before.pendingEvent !== null ||
          before.lastOutcomeBanner !== null ||
          Boolean(before.phase104?.activeMilestonePresentation) ||
          !before.character.alive ||
          before.status !== 'PLAYING'
        ) {
          stopReason = before.pendingEvent ? 'event' : !before.character.alive ? 'death' : 'milestone';
        } else {
          // Exact same tick function as manual "+1 เดือน" (100% deterministic parity)
          const res = engineRef.current.advanceOneMonth();
          if (!res.advanced) {
            stopReason = 'paused';
            notifyMsg = res.reason;
          } else {
            const after = engineRef.current.getState();
            const meta = skipRunMetaRef.current;
            if (meta.firstTick === null) meta.firstTick = after.tick;
            meta.lastTick = after.tick;
            meta.monthsAdvanced += 1;

            const hasMajorMilestoneLog = after.lifeLog.some(
              (entry) =>
                entry.tick === after.tick &&
                entry.category === 'milestone' &&
                Boolean(entry.isMajor)
            );
            const hasMilestoneStop =
              Boolean(after.phase104?.activeMilestonePresentation) ||
              Boolean(after.phase104?.pendingMilestoneQueue?.length) ||
              after.lastOutcomeBanner !== null ||
              hasMajorMilestoneLog;

            if (res.diedThisTick || !after.character.alive || after.status !== 'PLAYING') {
              stopReason = 'death';
            } else if (res.hasNewPendingEvent || after.pendingEvent !== null) {
              stopReason = 'event';
            } else if (hasMilestoneStop) {
              stopReason = 'milestone';
            } else if (meta.monthsAdvanced >= MAX_SKIP_MONTHS) {
              stopReason = 'cap';
            } else {
              shouldContinue = true;
            }
          }
        }
      } finally {
        isTickRunningRef.current = false;
      }

      if (shouldContinue && isSkippingRef.current) {
        skipTimerRef.current = window.setTimeout(stepNextQuietMonth, 16);
      } else {
        finishSkipToEvent(stopReason, notifyMsg);
      }
    };

    skipTimerRef.current = window.setTimeout(stepNextQuietMonth, 0);
  };

  const handleToggleAutoPlay = () => {
    if (isSkippingRef.current) {
      finishSkipToEvent('paused');
    }
    if (!engineRef.current || activeTab !== 'main' || isReadingJournal || isDockOpen) return;
    engineRef.current.toggleUserAutoPlay();
    syncStateFromEngine(false);
  };

  const handleChangeSpeed = (speed: SpeedMultiplier) => {
    if (!engineRef.current) return;
    engineRef.current.setSpeedMultiplier(speed);
    syncStateFromEngine(false);
  };

  // Progressive Disclosure: show a brief, non-blocking toast when new sub-tabs unlock during active play
  // Never spams on initial load of an existing save (first observation baselines silently)
  const unlockTrackKey = `${gameState.worldId || gameState.world.worldId || 'w'}_${gameState.seed || 0}_${gameState.character.characterId || gameState.activeCharacterId || 'c'}`;
  useEffect(() => {
    if (screenMode !== 'GAMEPLAY') return;
    if (gameState.isekaiPrologueActive) return;

    const currentUnlocked = getAllUnlockedProgressiveTabs(gameState);
    const seen = loadSeenUnlockedTabs(unlockTrackKey);
    if (seen === null) {
      saveSeenUnlockedTabs(unlockTrackKey, currentUnlocked);
      return;
    }

    const seenSet = new Set<ActiveTabId>(seen);
    const newlyUnlocked = currentUnlocked.filter((t) => !seenSet.has(t));
    if (newlyUnlocked.length > 0) {
      const merged = Array.from(new Set<ActiveTabId>([...seen, ...newlyUnlocked]));
      saveSeenUnlockedTabs(unlockTrackKey, merged);

      if (gameState.status === 'PLAYING') {
        const names = newlyUnlocked
          .slice(0, 2)
          .map((t) => TAB_DISPLAY_META[t]?.label || t)
          .join(' และ ');
        const extra = newlyUnlocked.length > 2 ? ` (+${newlyUnlocked.length - 2})` : '';
        const firstGroupId = getNavGroupForTab(newlyUnlocked[0]);
        const groupLabel = NAV_GROUPS.find((g) => g.id === firstGroupId)?.label;
        showToast(
          groupLabel
            ? `✨ ปลดล็อกใหม่: ${names}${extra} (อยู่ในแท็บ "${groupLabel}")`
            : `✨ ปลดล็อกระบบใหม่: ${names}${extra}`
        );
      }
    }
  }, [
    screenMode,
    unlockTrackKey,
    gameState.tick,
    gameState.isekaiPrologueActive,
    gameState.status,
  ]);

  const handleSelectTab = (nextTab: ActiveTabId) => {
    if (!engineRef.current) return;

    // Guard against cross-tab links pointing to a locked tab: never show a blank page
    let resolvedTab: ActiveTabId = nextTab;
    if (nextTab !== 'main' && nextTab !== 'saveload' && nextTab !== 'settings') {
      const status = getTabUnlockStatus(gameState, nextTab);
      if (!status.unlocked) {
        showToast(status.reasonTh || 'ระบบนี้ยังไม่ปลดล็อกในวัยปัจจุบัน');
        const groupId = getNavGroupForTab(nextTab);
        const groupUnlocked = groupId ? getUnlockedTabsForGroup(gameState, groupId) : [];
        if (groupUnlocked.length > 0 && groupUnlocked[0] !== activeTab) {
          resolvedTab = groupUnlocked[0];
        } else if (activeTab !== 'main') {
          resolvedTab = 'main';
        } else {
          return;
        }
      }
    }

    if (resolvedTab === activeTab) return;

    if (activeTab === 'main' && resolvedTab !== 'main') {
      engineRef.current.pauseForNavigation();
    } else if (activeTab !== 'main' && resolvedTab === 'main') {
      engineRef.current.resumeFromNavigation();
    }

    setActiveTab(resolvedTab);
    syncStateFromEngine(false);
  };

  const handleSelectChoice = (choiceId: string) => {
    if (!engineRef.current || !gameState.pendingEvent) return;
    // Bind to the rendered decision. A delayed tap must not target a newer modal.
    const st = gameState;
    const res = engineRef.current.dispatchCommand({
      commandId: `cmd_choice_${st.tick}_${choiceId}_${Date.now()}`,
      worldId: st.worldId || st.world.worldId || 'world_main',
      actorId: st.character.characterId || st.activeCharacterId || 'player_gen_1',
      sessionId: st.sessionId || 'sess_ui',
      commandType: 'ResolveChoice',
      issuedAtWorldMonth: st.tick,
      payload: { choiceId, instanceId: st.pendingEvent?.instanceId }
    });
    syncStateFromEngine(true);
    if (!res.success) {
      showToast(res.message);
    }
  };

  const handleRespondToOpportunity = (
    opportunityId: string,
    decision: 'ACCEPT' | 'DECLINE'
  ) => {
    if (!engineRef.current) return;
    const res = engineRef.current.respondToOpportunity(opportunityId, decision);
    syncStateFromEngine(true);
    showToast(res.reasonTh);
  };

  const handleContinueAfterChoice = () => {
    const engine = engineRef.current;
    const current = engine?.getState();
    if (!engine || !current || !gameState.lastOutcomeBanner ||
        current.sessionId !== gameState.sessionId || current.tick !== gameState.tick ||
        current.lastOutcomeBanner?.eventId !== gameState.lastOutcomeBanner.eventId) return;
    engine.continueAfterChoiceOutcome();
    syncStateFromEngine(true);
  };

  const handleChangeFocus = (focus: MonthlyFocusType) => {
    if (!engineRef.current) return;
    const res = engineRef.current.setMonthlyFocus(focus);
    syncStateFromEngine(false);
    showToast(res.message);
  };

  const handleOpenPauseMenu = () => {
    if (engineRef.current) {
      engineRef.current.pauseForNavigation();
      syncStateFromEngine(true);
    }
    setIsPauseMenuOpen(true);
  };

  const handleResumeFromPauseMenu = () => {
    setIsPauseMenuOpen(false);
    if (engineRef.current && activeTab === 'main') {
      engineRef.current.resumeFromNavigation();
      syncStateFromEngine(false);
    }
  };

  const handleQuickSave = () => {
    if (!engineRef.current) return;
    if (isIsolatedFixtureRef.current) {
      showToast('โหมดทดสอบ QA ไม่บันทึกลงช่องเซฟจริง (1–3)');
      return;
    }
    const slotId = activeSlotIdRef.current;
    const token = activeSessionRef.current;
    if (!slotId || !token) {
      showToast('ไม่สามารถบันทึกได้ เซสชันของช่องบันทึกนี้สิ้นสุดหรือถูกลบไปแล้ว');
      return;
    }
    engineRef.current.bindActiveSlot(slotId);
    const st = engineRef.current.getState();
    const res = Phase88SaveAndSettingsEngine.saveToSlotWithResult(slotId, st, {
      commitToken: token,
      isAutoSave: false
    });
    if (res.success) {
      activeSessionRef.current = {
        ...token,
        slotGeneration: res.slotGeneration ?? token.slotGeneration,
        saveRevision: res.saveRevision ?? (token.saveRevision ?? 0) + 1
      };
      refreshSlotsAndArchive();
      showToast(`บันทึกข้อมูลลงใน SAVE SLOT 0${slotId} เรียบร้อยแล้ว`);
    } else {
      if (res.rejectedStale) {
        activeSessionRef.current = null;
        engineRef.current.pauseForNavigation();
        setGameState(structuredClone(engineRef.current.getState()));
        refreshSlotsAndArchive();
      }
      showToast(res.error || 'ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่อีกครั้ง');
    }
  };

  const isIsekai =
    globalSettings.themeMode === 'isekai'
      ? true
      : globalSettings.themeMode === 'hunter'
      ? false
      : gameState.character.world === 'isekai';
  const themeClass = isIsekai ? 'theme-isekai' : 'theme-hunter';
  const latestContinuableSlot = useMemo(
    () => Phase88SaveAndSettingsEngine.getLatestContinuableSlot(),
    [saveSlots]
  );
  const currentGameplaySlotId: SaveSlotId = activeSlotId || 1;

  // ==========================================================
  // RENDER BY NAVIGATION SCREEN MODE
  // ==========================================================
  return (
    <>
      <OfflineIndicator />
      <SafePWAUpdateBanner
        isSafeToReload={
          screenMode === 'MAIN_MENU' ||
          (gameState.playbackMode !== 'RUNNING' &&
            gameState.pendingEvent === null)
        }
        onBeforeReloadSave={() => {
          if (screenMode === 'GAMEPLAY' && !isIsolatedFixtureSession) {
            persistCurrentSlot(true);
          }
        }}
      />
      {toastMessage && screenMode !== 'GAMEPLAY' && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-[60] w-[calc(100vw-1.5rem)] max-w-lg pointer-events-auto">
          <div className="px-4 py-2.5 rounded-xl border border-[#27E5FF]/50 bg-[#101C42]/95 text-[#E8F4FF] text-xs font-bold flex items-center justify-between gap-3 shadow-2xl backdrop-blur-md">
            <span className="leading-snug break-words">{toastMessage}</span>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              className="text-xs text-[#27E5FF] hover:underline shrink-0"
            >
              ปิด
            </button>
          </div>
        </div>
      )}
      {screenMode === 'MAIN_MENU' && (
        <MainMenuScreen
          latestActiveSlot={latestContinuableSlot}
          allSlots={saveSlots}
          legacyCount={legacyCount}
          achievementsUnlockedCount={
            Phase104ReleaseCandidateEngine.getAchievementGalleryView(
              latestContinuableSlot?.gameState || null,
              'all'
            ).unlockedCount
          }
          achievementsTotalCount={60}
          onContinueLatest={handleContinueLatest}
          onStartNewGameFlow={() => {
            const slots = Phase88SaveAndSettingsEngine.getAllSaveSlots();
            setSaveSlots(slots);
            setSlotSelectionPurpose('NEW_GAME_PICK_SLOT');
            if (slots.length === 3 && slots.every(slot => slot.status === 'EMPTY')) {
              quickStartToken.current = bumpGenesisOperationToken();
              setPendingNewLifeSlotId(1);
              setScreenMode('WORLD_SELECTION');
            } else {
              setScreenMode('SAVE_SLOT_SELECTION');
            }
          }}
          onOpenLoadGame={() => {
            refreshSlotsAndArchive();
            setSlotSelectionPurpose('LOAD_OR_MANAGE');
            setScreenMode('LOAD_GAME');
          }}
          onOpenLegacyArchive={() => {
            refreshSlotsAndArchive();
            setIsLegacyArchiveOpen(true);
          }}
          onOpenAchievements={() => setIsAchievementsOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenHowToPlay={() => setIsHowToPlayOpen(true)}
          onOpenFeedback={() => setIsFeedbackOpen(true)}
          onOpenAbout={() => setIsAboutOpen(true)}
        />
      )}

      {(screenMode === 'SAVE_SLOT_SELECTION' || screenMode === 'LOAD_GAME') && (
        <SaveSlotsScreen
          mode={slotSelectionPurpose}
          slots={saveSlots}
          onBack={() => {
            bumpGenesisOperationToken();
            refreshSlotsAndArchive();
            setScreenMode('MAIN_MENU');
          }}
          onSelectSlotForNewLife={(slotId) => {
            setPendingNewLifeSlotId(slotId);
            bumpGenesisOperationToken();
            setScreenMode('WORLD_SELECTION');
          }}
          onLoadAliveSlot={(slotId) => handleLoadSlotIntoGameplay(slotId)}
          onViewCompletedSlotSummary={(slotId) =>
            handleLoadSlotIntoGameplay(slotId)
          }
          onDeleteSlot={handleDeleteSlot}
          onExportSlot={handleExportSlot}
          onImportToSlot={handleImportToSlot}
          onRecoverCorruptedSlot={handleRecoverCorruptedSlot}
        />
      )}

      {screenMode === 'WORLD_SELECTION' && (
        <WorldSelectionAndGenesisScreen
          targetSlotId={pendingNewLifeSlotId}
          operationToken={genesisOpToken}
          onCancelToSlots={() => {
            bumpGenesisOperationToken();
            refreshSlotsAndArchive();
            setScreenMode('SAVE_SLOT_SELECTION');
          }}
          onCompleteGenesis={handleCompleteWorldGenesis}
        />
      )}

      {screenMode === 'GAMEPLAY' && (
        <div
          className={`h-[100dvh] max-h-[100dvh] w-full overflow-hidden flex flex-col justify-between transition-colors ${themeClass}`}
        >
          {/* TOP: Compact Player Header with Save & Pause Menu buttons */}
          <TopStatusHeader
            state={gameState}
            activeSlotId={currentGameplaySlotId}
            onOpenStatsPopup={() => setIsStatsModalOpen(true)}
            onQuickSave={handleQuickSave}
            onOpenPauseMenu={handleOpenPauseMenu}
            onOpenNewLife={() => {
              bumpGenesisOperationToken();
              if (engineRef.current) {
                engineRef.current.pauseForNavigation();
                if (!isIsolatedFixtureRef.current && activeSessionRef.current) {
                  persistCurrentSlot(true);
                }
                setGameState(structuredClone(engineRef.current.getState()));
              }
              activeSessionRef.current = null;
              refreshSlotsAndArchive();
              setSlotSelectionPurpose('NEW_GAME_PICK_SLOT');
              setScreenMode('SAVE_SLOT_SELECTION');
            }}
          />

          {/* Toast Notification Banner */}
          {toastMessage && (
            <div className="shrink-0 max-w-5xl mx-auto w-full px-2.5 sm:px-4 pt-1.5">
              <div
                className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center justify-between shadow-md ${
                  isIsekai
                    ? 'bg-[#7549F8] border-white/30 text-white'
                    : 'bg-[#17285C] border-[#27E5FF]/50 text-[#27E5FF]'
                }`}
              >
                <span className="leading-snug break-words">{toastMessage}</span>
                <button
                  type="button"
                  onClick={() => setToastMessage(null)}
                  className="text-xs opacity-85 hover:opacity-100 ml-3 shrink-0 underline"
                >
                  ปิด
                </button>
              </div>
            </div>
          )}

          {/* CENTER: Full-Height Main Life Log Story Journal OR Secondary Page OR Death Summary */}
          <main
            className={`flex-1 min-h-0 w-full max-w-7xl mx-auto px-2.5 sm:px-4 py-2 ${
              activeTab === 'main' && gameState.status !== 'DEAD'
                ? 'flex flex-col overflow-hidden'
                : 'overflow-y-auto custom-scrollbar'
            }`}
          >
            {gameState.status === 'DEAD' && activeTab === 'main' ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 bg-black/25 p-3 rounded-xl border border-white/15">
                  <span className="text-xs font-bold">
                    SAVE SLOT 0{currentGameplaySlotId} • ชีวิตนี้สิ้นสุดลงแล้วและถูกจารึกในหอจดหมายเหตุ
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleExportSlot(currentGameplaySlotId)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white/10 hover:bg-white/20"
                    >
                      📤 ส่งออกเซฟ
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        activeSessionRef.current = null;
                        refreshSlotsAndArchive();
                        setScreenMode('MAIN_MENU');
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white/15 hover:bg-white/25"
                    >
                      🏠 กลับหน้าแรก
                    </button>
                  </div>
                </div>
                <LifeSummaryView
                  state={gameState}
                  onTransferToSuccessor={handleTransferToSuccessor}
                  onExportWorldSave={
                    !isIsolatedFixtureSession && activeSlotId
                      ? () => handleExportSlot(currentGameplaySlotId)
                      : undefined
                  }
                  onReturnToMainMenu={() => {
                    activeSessionRef.current = null;
                    refreshSlotsAndArchive();
                    setScreenMode('MAIN_MENU');
                  }}
                  onStartNewLife={() => {
                    activeSessionRef.current = null;
                    refreshSlotsAndArchive();
                    setSlotSelectionPurpose('NEW_GAME_PICK_SLOT');
                    setScreenMode('SAVE_SLOT_SELECTION');
                  }}
                />
              </div>
            ) : activeTab === 'main' ? (
              <EventAndLogCenter
                state={gameState}
                settings={globalSettings}
                skippedQuietSpans={skippedQuietSpans}
                isSkippingToEvent={isSkippingToEvent}
                onReadingChange={setIsReadingJournal}
                onOpenStatsPopup={() => setIsStatsModalOpen(true)}
                onRespondToOpportunity={handleRespondToOpportunity}
                onSelectTab={handleSelectTab}
              />
            ) : (
              <>
                <SecondaryGroupSubTabs
                  state={gameState}
                  activeTab={activeTab}
                  onSelectTab={handleSelectTab}
                />
                <SecondaryPanels
                  activeTab={activeTab}
                  state={gameState}
                onBuyEquipment={(itemId) => {
                  const res = engineRef.current!.buyShopEquipment(itemId);
                  syncStateFromEngine(false);
                  showToast(res.message);
                }}
                onToggleEquip={(itemId) => {
                  const res = engineRef.current!.toggleEquipItem(itemId);
                  syncStateFromEngine(false);
                  if (!res.success) {
                    showToast(res.message);
                  }
                }}
                onInteractNpc={(npcId, action) => {
                  const res = engineRef.current!.interactNpc(npcId, action);
                  syncStateFromEngine(false);
                  showToast(res.message);
                }}
                onProposeCommitment={(npcId) => {
                  const target = gameState.npcs.find((n) => n.id === npcId);
                  const res = engineRef.current!.proposeCommitment({
                    counterpartyNpcId: npcId,
                    agreementType: 'CAREER_SUPPORT',
                    titleThai: `คำมั่นสัญญาช่วยเหลือ ${target?.name || 'เพื่อน'}`,
                    agreedTerms: 'ตกลงว่าจะช่วยเหลือและติดตามความคืบหน้าร่วมกันภายใน 12 เดือน',
                    durationMonths: 12,
                    fulfillmentConditions: 'ติดต่อประสานงานและให้ความช่วยเหลือตามที่ได้ตกลงกันไว้',
                    autoAccept: true,
                  });
                  syncStateFromEngine(false);
                  showToast(res.message);
                }}
                onFulfillCommitment={(commitmentId) => {
                  const res = engineRef.current!.fulfillCommitment(commitmentId);
                  syncStateFromEngine(false);
                  showToast(res.message);
                }}
                onRenegotiateCommitment={(commitmentId) => {
                  const res = engineRef.current!.renegotiateCommitment(commitmentId, 6);
                  syncStateFromEngine(false);
                  showToast(res.message);
                }}
                onBreakCommitment={(commitmentId) => {
                  const res = engineRef.current!.breakCommitment(
                    commitmentId,
                    'มีข้อจำกัดเฉพาะหน้าที่ไม่สามารถทำตามข้อตกลงเดิมได้'
                  );
                  syncStateFromEngine(false);
                  showToast(res.message);
                }}
                onSwitchCareer={(careerId) => {
                  const res = engineRef.current!.switchCareer(careerId);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onTakeRankExam={() => {
                  const res = engineRef.current!.takeRankPromotionExam();
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onRunDungeon={(dungeonId) => {
                  const res =
                    engineRef.current!.launchDungeonOrGateExpedition(dungeonId);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onAcceptMission={(instanceId) => {
                  const res = engineRef.current!.acceptMissionContract(instanceId);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onAdvanceMissionStage={(decision) => {
                  const res = engineRef.current!.advanceActiveMissionStage(decision);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onScoutMission={(instanceId) => {
                  const res = engineRef.current!.scoutMissionContract(instanceId);
                  syncStateFromEngine(false);
                  showToast(res.message);
                }}
                onAbandonMission={() => {
                  const res = engineRef.current!.abandonActiveMissionContract();
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onRefreshMissions={() => {
                  const res = engineRef.current!.refreshMissionBoard();
                  syncStateFromEngine(false);
                  showToast(res.message);
                }}
                onAssignPartyRole={(npcId, role) => {
                  const res = engineRef.current!.assignNpcPartyRole(npcId, role);
                  syncStateFromEngine(false);
                  showToast(res.message);
                }}
                onInterveneFaction={(factionId, mode) => {
                  const res = engineRef.current!.interveneFaction(
                    factionId,
                    mode
                  );
                  syncStateFromEngine(false);
                  showToast(res.message);
                }}
                onEnrollEducation={(institutionId) => {
                  const res = engineRef.current!.enrollEducation(institutionId);
                  syncStateFromEngine(false);
                  showToast(res.message);
                }}
                onStartBusiness={(templateId) => {
                  const res = engineRef.current!.startBusiness(templateId);
                  syncStateFromEngine(false);
                  showToast(res.message);
                }}
                onManageBusiness={(businessId, action) => {
                  const res = engineRef.current!.manageBusiness(
                    businessId,
                    action
                  );
                  syncStateFromEngine(false);
                  showToast(res.message);
                }}
                onBuyAsset={(templateId) => {
                  const res = engineRef.current!.buyAsset(templateId);
                  syncStateFromEngine(false);
                  showToast(res.message);
                }}
                onSellAsset={(assetInstanceId) => {
                  const res = engineRef.current!.sellAsset(assetInstanceId);
                  syncStateFromEngine(false);
                  showToast(res.message);
                }}
                onTakeLoan={(category, amount, termMonths) => {
                  const res = engineRef.current!.takeLoan(
                    category,
                    amount,
                    termMonths
                  );
                  syncStateFromEngine(false);
                  showToast(res.message);
                }}
                onRepayDebt={(debtId, amount) => {
                  const res = engineRef.current!.repayDebt(debtId, amount);
                  syncStateFromEngine(false);
                  showToast(res.message);
                }}
                onChangeLifestyle={(tier) => {
                  const res = engineRef.current!.changeLifestyle(tier);
                  syncStateFromEngine(false);
                  showToast(res.message);
                }}
                onCourtNpc={(npcId) => {
                  const res = engineRef.current!.courtNpc(npcId);
                  syncStateFromEngine(false);
                  showToast(res.message);
                }}
                onProposeMarriage={(npcId) => {
                  const res = engineRef.current!.proposeMarriage(npcId);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onHaveChild={(customChildName) => {
                  const res = engineRef.current!.haveChild(customChildName);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onRenameDynasty={(newName) => {
                  const res = engineRef.current!.renameDynasty(newName);
                  syncStateFromEngine(res.success);
                  showToast(res.message);
                }}
                onAdoptDynastyTradition={(traditionId) => {
                  const res = engineRef.current!.adoptDynastyTradition(traditionId);
                  syncStateFromEngine(res.success);
                  showToast(res.message);
                }}
                onUpdateWill={(payload) => {
                  const res = engineRef.current!.updateWill(payload);
                  syncStateFromEngine(res.success);
                  showToast(res.message);
                }}
                onRevokeWill={() => {
                  const res = engineRef.current!.revokeWill();
                  syncStateFromEngine(res.success);
                  showToast(res.message);
                }}
                onAuthorArchive={(params) => {
                  const res = engineRef.current!.authorArchiveVolume(params);
                  syncStateFromEngine(res.success);
                  showToast(res.message);
                }}
                onStudyArchive={(archiveId) => {
                  const res = engineRef.current!.studyArchiveVolume(archiveId);
                  syncStateFromEngine(res.success);
                  showToast(res.message);
                }}
                onStartMentorship={(apprenticeNpcId, discipline, targetSkillId) => {
                  const res = engineRef.current!.startFamilyMentorship(
                    apprenticeNpcId,
                    discipline,
                    targetSkillId
                  );
                  syncStateFromEngine(res.success);
                  showToast(res.message);
                }}
                onEndMentorship={(mentorshipId) => {
                  const res = engineRef.current!.endFamilyMentorship(mentorshipId);
                  syncStateFromEngine(res.success);
                  showToast(res.message);
                }}
                onConsecrateHeirloom={(itemId, customTitleThai, inscriptionThai) => {
                  const res = engineRef.current!.consecrateHeirloom(
                    itemId,
                    customTitleThai,
                    inscriptionThai
                  );
                  syncStateFromEngine(res.success);
                  showToast(res.message);
                }}
                onBestowHeirloom={(heirloomId, recipientNpcId) => {
                  const res = engineRef.current!.bestowHeirloom(heirloomId, recipientNpcId);
                  syncStateFromEngine(res.success);
                  showToast(res.message);
                }}
                onDesignateHeirloomRecipient={(heirloomId, recipientNpcId) => {
                  const res = engineRef.current!.designateHeirloomRecipient(
                    heirloomId,
                    recipientNpcId
                  );
                  syncStateFromEngine(res.success);
                  showToast(res.message);
                }}
                onDynastyDiplomacy={(factionId, action) => {
                  const res = engineRef.current!.performDynastyDiplomacy(factionId, action);
                  syncStateFromEngine(res.success);
                  showToast(res.message);
                }}
                onExecutePoliticalAction={(action) => {
                  const res =
                    engineRef.current!.executePoliticalAction(action);
                  syncStateFromEngine(false);
                  showToast(res.message);
                }}
                onSwitchLifeGoal={(goalId) => {
                  const res = engineRef.current!.switchLifeGoal(goalId);
                  syncStateFromEngine(false);
                  showToast(res.message);
                }}
                onRetireOrBecomeAdvisor={(mode) => {
                  const res =
                    engineRef.current!.retireOrBecomeAdvisor(mode);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onToggleRomanceAndFamilySetting={(enabled) => {
                  engineRef.current!.toggleRomanceAndFamilySetting(enabled);
                  syncStateFromEngine(false);
                  showToast(
                    enabled
                      ? 'เปิดใช้งานเนื้อหาความรักและครอบครัว'
                      : 'ปิดใช้งานเนื้อหาความรักและครอบครัว'
                  );
                }}
                onManualSave={handleQuickSave}
                onLoadManualSave={() => {
                  handleLoadSlotIntoGameplay(currentGameplaySlotId);
                }}
                onExportJson={() => {
                  const exp =
                    Phase88SaveAndSettingsEngine.exportSlotJson(currentGameplaySlotId);
                  return exp.jsonString || engineRef.current!.exportSaveJson();
                }}
                onImportJson={(jsonStr) => {
                  const res = Phase88SaveAndSettingsEngine.commitImportToSlot(
                    currentGameplaySlotId,
                    jsonStr
                  );
                  if (res.success && res.record?.gameState) {
                    cancelSkipTimerOnly();
                    setSkippedQuietSpans([]);
                    setIsIsolatedFixtureSession(false);
                    isIsolatedFixtureRef.current = false;
                    setActiveSlotId(currentGameplaySlotId);
                    activeSlotIdRef.current = currentGameplaySlotId;
                    activeSessionRef.current =
                      Phase88SaveAndSettingsEngine.getActiveSessionToken(
                        currentGameplaySlotId
                      );
                    engineRef.current!.loadSlotState(res.record.gameState);
                    setGameState(structuredClone(engineRef.current!.getState()));
                    refreshSlotsAndArchive();
                    showToast(
                      `นำเข้าข้อมูลเซฟลงใน SAVE SLOT 0${currentGameplaySlotId} สำเร็จ!`
                    );
                  } else {
                    showToast(res.error || 'ไม่สามารถนำเข้าไฟล์เซฟได้');
                  }
                }}
                speedMultiplier={gameState.speedMultiplier}
                onChangeSpeed={handleChangeSpeed}
                onApplyOrganization={(orgId) => {
                  const res = engineRef.current!.applyToOrganization(orgId);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onLeaveOrganization={(orgId) => {
                  const res = engineRef.current!.leaveOrganization(orgId);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onStartFounding={(params) => {
                  const res = engineRef.current!.startFoundingOrganization(params);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onAdvanceFounding={(threadId, cofounderNpcIds) => {
                  const res = engineRef.current!.advanceFoundingOrganization(
                    threadId,
                    cofounderNpcIds
                  );
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onRecruitNpc={(orgId, npcId, positionId, offeredSalary) => {
                  const res = engineRef.current!.recruitNpcToOrganization(
                    orgId,
                    npcId,
                    positionId,
                    offeredSalary
                  );
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onPromoteMember={(orgId, targetActorId, targetPositionId) => {
                  const res = engineRef.current!.promoteOrAppointOrgMember(
                    orgId,
                    targetActorId,
                    targetPositionId
                  );
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onSetBudget={(orgId, allocation) => {
                  const res = engineRef.current!.setOrganizationBudget(orgId, allocation);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onWithdrawDividend={(orgId, amount) => {
                  const res = engineRef.current!.withdrawOrganizationDividend(orgId, amount);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onEnactPolicy={(orgId, policyId) => {
                  const res = engineRef.current!.enactOrganizationPolicy(orgId, policyId);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onAssignDelegation={(orgId, assigneeNpcId, taskType, allowedBudget) => {
                  const res = engineRef.current!.assignOrganizationDelegation(
                    orgId,
                    assigneeNpcId,
                    taskType,
                    allowedBudget
                  );
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onProposeProject={(orgId, templateId, assignedNpcIds) => {
                  const res = engineRef.current!.proposeOrganizationProject(
                    orgId,
                    templateId,
                    assignedNpcIds
                  );
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onDispatchMission={(orgId, params) => {
                  const res = engineRef.current!.dispatchOrganizationMission(orgId, params);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onEnrollDisciple={(orgId, npcId, curriculumFocus) => {
                  const res = engineRef.current!.enrollOrganizationDisciple(
                    orgId,
                    npcId,
                    curriculumFocus
                  );
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onDissolveOrg={(orgId) => {
                  const res = engineRef.current!.dissolvePlayerOrganization(orgId);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onSetMarketRegion={(regionId) => {
                  const res = engineRef.current!.setMarketRegion(regionId);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onBuyCommodity={(commodityId, quantity, regionId) => {
                  const res = engineRef.current!.buyCommodity(commodityId, quantity, regionId);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onSellCommodity={(commodityId, quantity, regionId) => {
                  const res = engineRef.current!.sellCommodity(commodityId, quantity, regionId);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onDispatchShipment={(commodityId, quantity, routeId) => {
                  const res = engineRef.current!.dispatchShipment(commodityId, quantity, routeId);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onCreateTradeContract={(commodityId, quantityPerMonth, durationMonths, regionId) => {
                  const res = engineRef.current!.createTradeContract(
                    commodityId,
                    quantityPerMonth,
                    durationMonths,
                    regionId
                  );
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onCancelTradeContract={(contractId) => {
                  const res = engineRef.current!.cancelTradeContract(contractId);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onRunProductionRecipe={(recipeId, batches) => {
                  const res = engineRef.current!.runProductionRecipe(recipeId, batches);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onFoundIndustryBusiness={(industryId, customName, regionId, ownershipPct) => {
                  const res = engineRef.current!.foundIndustryBusiness(
                    industryId,
                    customName,
                    regionId,
                    ownershipPct
                  );
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onSetBusinessStrategy={(businessId, strategy) => {
                  const res = engineRef.current!.setBusinessStrategy(businessId, strategy);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onAssignBusinessManager={(businessId, npcId) => {
                  const res = engineRef.current!.assignBusinessManager(businessId, npcId);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onExpandIndustryBusiness={(businessId, capitalInjection) => {
                  const res = engineRef.current!.expandIndustryBusiness(
                    businessId,
                    capitalInjection
                  );
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onCreateHoldingGroup={(nameThai, subsidiaryBusinessIds) => {
                  const res = engineRef.current!.createHoldingGroup(
                    nameThai,
                    subsidiaryBusinessIds
                  );
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onDepositToBank={(amount) => {
                  const res = engineRef.current!.depositToBank(amount);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onWithdrawFromBank={(amount) => {
                  const res = engineRef.current!.withdrawFromBank(amount);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onApplyForEconomyLoan={(amount, termMonths, purposeThai) => {
                  const res = engineRef.current!.applyForEconomyLoan(
                    amount,
                    termMonths,
                    purposeThai
                  );
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onInvestInVenture={(targetId, targetNameThai, targetType, amount, pct) => {
                  const res = engineRef.current!.investInVenture(
                    targetId,
                    targetNameThai,
                    targetType,
                    amount,
                    pct
                  );
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onDivestInvestment={(investmentId) => {
                  const res = engineRef.current!.divestInvestment(investmentId);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onStartResearchProject={(projectId) => {
                  const res = engineRef.current!.startResearchProject(projectId);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onExecuteDiplomaticAction={(params) => {
                  const res = engineRef.current!.executeDiplomaticAction(params);
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onSetPoliticalDirection={(entityId, direction) => {
                  const res = engineRef.current!.setEntityStrategicDirection(
                    entityId,
                    direction
                  );
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onContributeGlobalCrisis={(crisisId, amount) => {
                  const res = engineRef.current!.contributeToGlobalCrisis(
                    crisisId,
                    amount
                  );
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onSupportRecoveryProject={(projectId, amount) => {
                  const res = engineRef.current!.supportRecoveryProject(
                    projectId,
                    amount
                  );
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
                onDispatchSocietyCommand={(commandType, payload) => {
                  const eng = engineRef.current!;
                  const st = eng.getState();
                  const res = eng.dispatchCommand({
                    commandId: `cmd_ui_soc_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
                    worldId: st.worldId || st.world.worldId || 'world_main',
                    actorId: st.character.characterId || st.activeCharacterId || 'player_gen_1',
                    sessionId: st.sessionId || 'sess_ui',
                    commandType,
                    payload,
                    issuedAtWorldMonth: st.tick
                  });
                  syncStateFromEngine(true);
                  showToast(res.message);
                }}
              />
              </>
            )}
          </main>

          <BottomControlDock
            onPanelChange={setIsDockOpen}
            state={gameState}
            activeTab={activeTab}
            onSelectTab={handleSelectTab}
            onLockedNotice={showToast}
            onChangeFocus={handleChangeFocus}
            onNextMonth={handleNextMonth}
            onSkipToNextEvent={handleSkipToNextEvent}
            isSkippingToEvent={isSkippingToEvent}
            onToggleAutoPlay={handleToggleAutoPlay}
            speedMultiplier={gameState.speedMultiplier}
            onChangeSpeed={handleChangeSpeed}
          />

          {/* MODAL 1: Character Stats Popup (TYPE_D NON_BLOCKING_INFORMATION — suppressed while Blocking Popups are open) */}
          <CharacterStatsModal
            isOpen={
              isStatsModalOpen &&
              gameState.pendingEvent === null &&
              gameState.lastOutcomeBanner === null &&
              !gameState.phase104?.activeMilestonePresentation
            }
            state={gameState}
            onClose={() => setIsStatsModalOpen(false)}
            onSetSkillPriority={(skillId) => {
              if (!engineRef.current) return;
              engineRef.current.setSkillTrainingPriority(skillId);
              syncStateFromEngine(false);
              showToast(
                skillId
                  ? 'ตั้งเป็นทักษะฝึกฝนหลักประจำเดือนแล้ว'
                  : 'ยกเลิกการตั้งทักษะฝึกฝนหลักแล้ว'
              );
            }}
            phase98Callbacks={{
              onAttemptPowerBreakthrough: (evolutionId) => {
                if (!engineRef.current) return;
                const res = engineRef.current.attemptPowerBreakthrough(evolutionId);
                syncStateFromEngine(true);
                showToast(res.messageThai);
              },
              onCreateCustomSkill: (draft) => {
                if (!engineRef.current) return;
                const res = engineRef.current.createCustomSkill(draft);
                syncStateFromEngine(true);
                showToast(res.messageThai);
              },
              onSetActiveCustomSkills: (skillIds) => {
                if (!engineRef.current) return;
                const res = engineRef.current.setActiveCustomSkills(skillIds);
                syncStateFromEngine(true);
                showToast(res.messageThai);
              },
              onRefineCustomSkill: (customSkillId) => {
                if (!engineRef.current) return;
                const res = engineRef.current.refineCustomSkill(customSkillId);
                syncStateFromEngine(true);
                showToast(res.messageThai);
              },
              onTeachCustomSkillToNpc: (npcId, customSkillId) => {
                if (!engineRef.current) return;
                const res = engineRef.current.teachCustomSkillToNpc(npcId, customSkillId);
                syncStateFromEngine(true);
                showToast(res.messageThai);
              },
              onLearnCustomSkillFromNpc: (npcId, customSkillId) => {
                if (!engineRef.current) return;
                const res = engineRef.current.learnCustomSkillFromNpc(npcId, customSkillId);
                syncStateFromEngine(true);
                showToast(res.messageThai);
              },
              onAuthorTechniqueManual: (params) => {
                if (!engineRef.current) return;
                const res = engineRef.current.authorTechniqueManual(params);
                syncStateFromEngine(true);
                showToast(res.messageThai);
              },
              onStudyTechniqueManual: (manualId) => {
                if (!engineRef.current) return;
                const res = engineRef.current.studyTechniqueManual(manualId);
                syncStateFromEngine(true);
                showToast(res.messageThai);
              },
              onFoundPowerSchool: (params) => {
                if (!engineRef.current) return;
                const res = engineRef.current.foundPowerSchool(params);
                syncStateFromEngine(true);
                showToast(res.messageThai);
              },
              onAddSkillToSchoolCurriculum: (schoolId, customSkillId) => {
                if (!engineRef.current) return;
                const res = engineRef.current.addSkillToSchoolCurriculum(
                  schoolId,
                  customSkillId
                );
                syncStateFromEngine(true);
                showToast(res.messageThai);
              },
              onEnrollInPowerSchool: (schoolId) => {
                if (!engineRef.current) return;
                const res = engineRef.current.enrollInPowerSchool(schoolId);
                syncStateFromEngine(true);
                showToast(res.messageThai);
              },
              onRecruitNpcToPowerSchool: (schoolId, npcId) => {
                if (!engineRef.current) return;
                const res = engineRef.current.recruitNpcToPowerSchool(schoolId, npcId);
                syncStateFromEngine(true);
                showToast(res.messageThai);
              },
              onClaimInheritedSchoolHeadmastership: (schoolId) => {
                if (!engineRef.current) return;
                const res =
                  engineRef.current.claimInheritedSchoolHeadmastership(schoolId);
                syncStateFromEngine(true);
                showToast(res.messageThai);
              }
            }}
          />

          {/* MODAL 2: Major Choice Event & Outcome Result Popup */}
          <ChoiceEventModal
            state={gameState}
            onSelectChoice={handleSelectChoice}
            onContinueLife={handleContinueAfterChoice}
          />

          {/* MODAL 3: Phase 7.5 Isekai Death & Reincarnation Prologue */}
          {gameState.status === 'PLAYING' &&
            gameState.character.world === 'isekai' &&
            gameState.isekaiPrologueActive && (
              <IsekaiPrologueModal
                state={gameState}
                onBeginNewLife={() => {
                  if (!engineRef.current) return;
                  engineRef.current.completeIsekaiPrologue(globalSettings.autoStartOnNewLife);
                  syncStateFromEngine(true);
                  if (
                    globalSettings.showBeginnerTips &&
                    !Phase9ReleaseEngine.isFTUECompleted()
                  ) {
                    setIsFTUETutorialOpen(true);
                  }
                  showToast(
                    `ถือกำเนิดใหม่ในโลกเอลโดรา: ${gameState.character.name} (0 ปี เดือนที่ 1)`
                  );
                }}
              />
            )}

          {/* MODAL 3B: Phase 9.7A New Generation Introduction Banner */}
          {gameState.status === 'PLAYING' &&
            gameState.generationIntroBanner &&
            !gameState.generationIntroBanner.dismissed && (
              <GenerationIntroModal
                banner={gameState.generationIntroBanner}
                worldType={gameState.character.world}
                onDismiss={() => {
                  if (!engineRef.current) return;
                  engineRef.current.dismissGenerationIntroBanner();
                  syncStateFromEngine(true);
                }}
              />
            )}

          {/* MODAL 3C: Hotfix 11.3.1 Blocking Milestone Presentation Overlay (TYPE_B BLOCKING_ACKNOWLEDGEMENT) */}
          {gameState.status === 'PLAYING' &&
            !gameState.isekaiPrologueActive &&
            gameState.pendingEvent === null &&
            gameState.lastOutcomeBanner === null &&
            gameState.phase104?.activeMilestonePresentation && (
              <Phase104MilestonePresentationModal
                milestone={gameState.phase104.activeMilestonePresentation}
                isIsekai={isIsekai}
                onDismiss={(milestoneId) => {
                  const engine = engineRef.current;
                  if (!engine || engine.getState().sessionId !== gameState.sessionId) return;
                  const result = engine.acknowledgeMilestonePresentation({
                    milestoneId,
                    presentationId: gameState.phase104?.activeMilestonePresentation?.presentationId
                  });
                  if (result.acknowledged) syncStateFromEngine(true);
                }}
              />
            )}

          {/* Phase 10.4 Non-Blocking Achievement Notification Toast (TYPE_E PASSIVE_NOTIFICATION — queued until Blocking Popups close) */}
          {gameState.pendingEvent === null &&
            gameState.lastOutcomeBanner === null &&
            !gameState.phase104?.activeMilestonePresentation &&
            (gameState.phase104?.pendingAchievementToasts?.length || 0) > 0 && (
              <Phase104AchievementToastBanner
                toast={gameState.phase104?.pendingAchievementToasts?.[0] || null}
                onDismiss={() => {
                  if (!engineRef.current) return;
                  Phase104ReleaseCandidateEngine.popNextAchievementToast(
                    engineRef.current.getState()
                  );
                  syncStateFromEngine(false);
                }}
                onOpenGallery={() => {
                  if (engineRef.current) {
                    Phase104ReleaseCandidateEngine.popNextAchievementToast(
                      engineRef.current.getState()
                    );
                    syncStateFromEngine(false);
                  }
                  setIsAchievementsOpen(true);
                }}
              />
            )}

          {/* MODAL 4: In-Game Pause Menu */}
          {isPauseMenuOpen && (
            <InGamePauseMenuModal
              state={gameState}
              activeSlotId={currentGameplaySlotId}
              onResume={handleResumeFromPauseMenu}
              onManualSave={handleQuickSave}
              onOpenManageSlots={() => {
                if (engineRef.current && screenModeRef.current === 'GAMEPLAY') {
                  engineRef.current.pauseForNavigation();
                  if (!isIsolatedFixtureRef.current && activeSessionRef.current) {
                    persistCurrentSlot(true);
                  }
                }
                activeSessionRef.current = null;
                setIsPauseMenuOpen(false);
                setIsSettingsOpen(false);
                refreshSlotsAndArchive();
                setSlotSelectionPurpose('LOAD_OR_MANAGE');
                setScreenMode('LOAD_GAME');
              }}
              onOpenSettings={() => setIsSettingsOpen(true)}
              onOpenHowToPlay={() => setIsHowToPlayOpen(true)}
              onOpenFeedback={() => setIsFeedbackOpen(true)}
              onSaveAndReturnMainMenu={handleSaveAndReturnMainMenu}
            />
          )}
        </div>
      )}

      {/* GLOBAL MODALS ACCESSIBLE FROM BOTH MAIN MENU & IN-GAME PAUSE MENU */}
      {isSettingsOpen && (
        <SettingsModal
          settings={globalSettings}
          onUpdateSettings={handleUpdateGlobalSettings}
          onResetSettings={handleResetGlobalSettings}
          onOpenManageSlots={() => {
            if (engineRef.current && screenModeRef.current === 'GAMEPLAY') {
              engineRef.current.pauseForNavigation();
              if (!isIsolatedFixtureRef.current && activeSessionRef.current) {
                persistCurrentSlot(true);
              }
            }
            activeSessionRef.current = null;
            setIsPauseMenuOpen(false);
            setIsSettingsOpen(false);
            refreshSlotsAndArchive();
            setSlotSelectionPurpose('LOAD_OR_MANAGE');
            setScreenMode('LOAD_GAME');
          }}
          onClearLegacyArchive={() => {
            Phase88SaveAndSettingsEngine.clearLegacyArchive();
            refreshSlotsAndArchive();
            showToast('ล้างประวัติชีวิตที่ผ่านมาเรียบร้อยแล้ว');
          }}
          onResetAllGameData={() => {
            bumpGenesisOperationToken();
            disposeActiveRuntimeSession();
            Phase88SaveAndSettingsEngine.resetAllGameData();
            setGlobalSettings(Phase88SaveAndSettingsEngine.loadGlobalSettings());
            refreshSlotsAndArchive();
            setIsPauseMenuOpen(false);
            setScreenMode('MAIN_MENU');
            showToast('ล้างข้อมูลเซฟและรีเซ็ตการตั้งค่าทั้งหมดเรียบร้อยแล้ว');
          }}
          onOpenFTUETutorial={() => setIsFTUETutorialOpen(true)}
          onOpenDeveloperQA={() => setIsDeveloperQAOpen(true)}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}

      {isLegacyArchiveOpen && (
        <LegacyArchiveModal onClose={() => setIsLegacyArchiveOpen(false)} />
      )}

      {isAchievementsOpen && (
        <Phase104AchievementGalleryModal
          state={screenMode === 'GAMEPLAY' ? gameState : null}
          onClose={() => setIsAchievementsOpen(false)}
        />
      )}

      {isLifeChronicleOpen && (
        <Phase104LifeChronicleModal
          state={gameState}
          onClose={() => setIsLifeChronicleOpen(false)}
        />
      )}

      {isHowToPlayOpen && (
        <HowToPlayModal
          onClose={() => setIsHowToPlayOpen(false)}
          onOpenFTUETutorial={() => setIsFTUETutorialOpen(true)}
        />
      )}

      {isFeedbackOpen && (
        <FeedbackReportModal
          activeState={screenMode === 'GAMEPLAY' ? gameState : null}
          activeSlotId={screenMode === 'GAMEPLAY' ? activeSlotId : null}
          onClose={() => setIsFeedbackOpen(false)}
        />
      )}

      {isAboutOpen && <AboutGameModal onClose={() => setIsAboutOpen(false)} />}

      <FTUETutorialModal
        isOpen={isFTUETutorialOpen}
        onClose={() => setIsFTUETutorialOpen(false)}
      />

      <DeveloperQAInspectorModal
        isOpen={isDeveloperQAOpen}
        onClose={() => setIsDeveloperQAOpen(false)}
        onLaunchIsolatedFixture={(fixtureState) => {
          bumpGenesisOperationToken();
          cancelSkipTimerOnly();
          setSkippedQuietSpans([]);
          activeSessionRef.current = null;
          setActiveSlotId(null);
          activeSlotIdRef.current = null;
          setIsIsolatedFixtureSession(true);
          isIsolatedFixtureRef.current = true;
          engineRef.current!.loadState(fixtureState);
          setGameState(structuredClone(engineRef.current!.getState()));
          setActiveTab('main');
          setIsPauseMenuOpen(false);
          setScreenMode('GAMEPLAY');
          showToast(
            `โหมดทดสอบ QA: โหลดสถานะจำลอง "${fixtureState.character.name}" (ไม่กระทบช่องเซฟ 1–3)`
          );
        }}
      />
    </>
  );
}
