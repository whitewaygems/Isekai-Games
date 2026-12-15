import { ENGINE_VERSION, NARRATIVE_VERSION } from '../engine2/core/Engine3';
import React, { useEffect, useRef, useState } from 'react';
import {
  FeedbackReportCategory,
  GameState,
  Gender,
  GlobalGameSettings,
  LegacyArchiveRecord,
  SaveOperationResult,
  SaveSlotId,
  SaveSlotRecord,
  SpeedMultiplier,
  WorldType
} from '../types/game';
import {
  PHASE_88_CONTENT_VERSION,
  PHASE_88_GAME_VERSION,
  PHASE_88_SAVE_SCHEMA_VERSION,
  Phase88SaveAndSettingsEngine,
  SlotImportPreviewResult
} from '../engine/Phase88SaveAndSettingsEngine';
import { PWAInstallButton } from './Phase9ReleaseComponents';
import { TimeEngine } from '../engine/TimeEngine';

const formatThaiDateTime = (ts: number): string => {
  if (!ts) return '-';
  try {
    return new Date(ts).toLocaleString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return new Date(ts).toLocaleString();
  }
};

const formatPlaytime = (seconds: number): string => {
  const s = Math.max(0, Math.floor(seconds || 0));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  if (hrs > 0) return `${hrs} ชม. ${mins} นาที`;
  if (mins > 0) return `${mins} นาที`;
  return '< 1 นาที';
};

// ============================================================================
// 1. MAIN MENU SCREEN (Section 2)
// ============================================================================
interface MainMenuScreenProps {
  latestActiveSlot: SaveSlotRecord | null;
  allSlots: SaveSlotRecord[];
  legacyCount: number;
  achievementsUnlockedCount?: number;
  achievementsTotalCount?: number;
  onContinueLatest: () => void;
  onStartNewGameFlow: () => void;
  onOpenLoadGame: () => void;
  onOpenLegacyArchive: () => void;
  onOpenAchievements?: () => void;
  onOpenSettings: () => void;
  onOpenHowToPlay: () => void;
  onOpenFeedback: () => void;
  onOpenAbout: () => void;
}

export const MainMenuScreen: React.FC<MainMenuScreenProps> = ({
  latestActiveSlot,
  allSlots,
  legacyCount,
  achievementsUnlockedCount = 0,
  achievementsTotalCount = 60,
  onContinueLatest,
  onStartNewGameFlow,
  onOpenLoadGame,
  onOpenLegacyArchive,
  onOpenAchievements,
  onOpenSettings,
  onOpenHowToPlay,
  onOpenFeedback,
  onOpenAbout
}) => {
  const occupiedSlotsCount = allSlots.filter((s) => s.status !== 'EMPTY').length;
  const contMeta = latestActiveSlot?.metadata || null;

  return (
    <div className="min-h-dvh w-full relative overflow-y-auto overflow-x-hidden flex flex-col justify-between bg-[#070B1E] text-[#F0F7FF] select-none">
      {/* Split World Visual Backdrop: Left = Isekai Fantasy Purple/Gold, Right = Hunter Modern City Cyan/Blue, Center = Dimensional Portal */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-br from-[#23124C] via-[#170D35] to-[#0B0A1F] opacity-90" />
        <div className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-bl from-[#0A2558] via-[#09183C] to-[#070B1E] opacity-90" />

        {/* Left Isekai Golden/Violet Glow */}
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#7549F8]/25 blur-3xl" />
        <div className="absolute bottom-12 left-8 w-72 h-72 rounded-full bg-[#FFC857]/15 blur-3xl" />

        {/* Right Hunter Electric Blue/Cyan Glow */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#27E5FF]/20 blur-3xl" />
        <div className="absolute bottom-12 right-8 w-72 h-72 rounded-full bg-[#3578FF]/25 blur-3xl" />

        {/* Center Dimensional Portal Rift */}
        <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[2px] bg-gradient-to-b from-transparent via-white/35 to-transparent" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] h-[360px] sm:w-[480px] sm:h-[480px] rounded-full border border-white/10 bg-gradient-to-r from-[#7549F8]/15 via-white/5 to-[#27E5FF]/15 blur-xl" />
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 w-full max-w-2xl mx-auto px-4 pt-6 pb-8 flex-1 flex flex-col justify-center gap-5">
        {/* Dual World Pill Badges */}
        <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-bold">
          <span className="px-3 py-1 rounded-full bg-[#7549F8]/25 border border-[#FFC857]/40 text-[#FFE19C] shadow-sm">
            ✦ โลกต่างมิติแฟนตาซี (Isekai)
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20 text-white/80 text-[10px]">
            2 จักรวาล • 3 ช่องเซฟ
          </span>
          <span className="px-3 py-1 rounded-full bg-[#27E5FF]/20 border border-[#27E5FF]/45 text-[#9EEFFF] shadow-sm">
            💠 โลกฮันเตอร์ยุคใหม่ (Hunter)
          </span>
        </div>

        {/* Hero Title Card */}
        <div className="text-center space-y-2 py-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-[#D0E2FF]">
            <span>🌀</span>
            <span>Fantasy & Modern Hunter Life Simulation RPG</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-[#FFE08C] via-white to-[#27E5FF] bg-clip-text text-transparent drop-shadow">
            ONE LIFE, TWO WORLDS
          </h1>
          <p className="text-base sm:text-xl font-bold text-white/95">
            ชีวิตเดียว สองโลก
          </p>
          <p className="text-xs sm:text-sm text-[#B8CCF0] max-w-md mx-auto leading-relaxed">
            หนึ่งชีวิตที่ไม่อาจย้อนกลับ เลือกเกิดใหม่ในต่างโลกแฟนตาซีหรือตื่นพลังในโลกฮันเตอร์ยุคใหม่ ที่ทุกการตัดสินใจเปลี่ยนชะตาโลกไปตลอดกาล
          </p>
        </div>

        {/* Primary Action: 1. เล่นต่อ (Continue Game) */}
        <div className="rounded-2xl p-4 border bg-[#101A3B]/85 border-white/15 shadow-xl backdrop-blur-md space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#9EC5FF]">
              เซฟล่าสุดที่สามารถเล่นต่อได้
            </span>
            {contMeta ? (
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                  contMeta.worldType === 'isekai'
                    ? 'bg-[#7549F8]/25 text-[#E5D8FF] border-[#7549F8]/50'
                    : 'bg-[#27E5FF]/20 text-[#27E5FF] border-[#27E5FF]/50'
                }`}
              >
                SAVE SLOT 0{contMeta.slotId} •{' '}
                {contMeta.worldType === 'isekai' ? 'โลกแฟนตาซี (Isekai)' : 'โลกฮันเตอร์ (Hunter)'}
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/10 text-white/60">
                ไม่มีเซฟที่กำลังมีชีวิต
              </span>
            )}
          </div>

          {contMeta ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#091028]/80 rounded-xl p-3 border border-white/10">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-base font-extrabold text-white truncate">
                    {contMeta.characterName}
                  </span>
                  {(contMeta.generationNumber || 1) > 1 && (
                    <span className="text-xs font-mono-num font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 border border-amber-400/35">
                      รุ่นที่ {contMeta.generationNumber}
                    </span>
                  )}
                  <span className="text-xs font-mono-num px-2 py-0.5 rounded bg-white/10 text-[#9EEFFF]">
                    อายุ {contMeta.ageYears} ปี {contMeta.ageMonths} เดือน
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#FFC857]/20 text-[#FFD984]">
                    Rank {contMeta.rank}
                  </span>
                </div>
                <div className="text-xs text-[#B5C9EE] truncate">
                  อาชีพ: <strong className="text-white">{contMeta.career}</strong> • พลัง:{' '}
                  <span className="text-[#9EEFFF]">{contMeta.powerStatus}</span>
                </div>
                <div className="text-[11px] text-white/50">
                  บันทึกล่าสุด: {formatThaiDateTime(contMeta.updatedAt)}
                  {contMeta.hasPendingEvent && (
                    <span className="ml-2 text-[#FFC857] font-semibold">
                      • มีเหตุการณ์รอตัดสินใจ
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={onContinueLatest}
                className="min-h-[48px] px-5 py-2.5 rounded-xl font-extrabold text-sm bg-gradient-to-r from-[#37D9A0] to-[#27E5FF] text-[#071226] shadow-lg shadow-[#27E5FF]/25 hover:brightness-110 active:scale-[0.98] transition-all shrink-0"
              >
                ▶ เล่นต่อ
              </button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#091028]/60 rounded-xl p-3.5 border border-white/10">
              <div className="text-xs sm:text-sm text-white/70">
                ยังไม่มีชีวิตที่สามารถเล่นต่อได้ กรุณากด <strong>“เริ่มชีวิตใหม่”</strong> หรือนำเข้าไฟล์เซฟ
              </div>
              <button
                type="button"
                disabled
                className="min-h-[44px] px-4 py-2 rounded-xl font-bold text-xs bg-white/10 text-white/40 border border-white/10 cursor-not-allowed shrink-0"
              >
                เล่นต่อ (ไม่มีเซฟ)
              </button>
            </div>
          )}
        </div>

        {/* Main 8-Button Navigation Grid (Buttons 2 to 8) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {/* 2. เริ่มชีวิตใหม่ */}
          <button
            type="button"
            onClick={onStartNewGameFlow}
            className="min-h-[54px] px-4 py-3 rounded-xl font-extrabold text-sm sm:text-base flex items-center justify-between bg-gradient-to-r from-[#7549F8] via-[#5B58EB] to-[#2979FF] text-white border border-white/25 shadow-lg shadow-[#7549F8]/30 hover:brightness-110 active:scale-[0.99] transition-all"
          >
            <span className="flex items-center gap-2.5">
              <span className="text-lg">✨</span>
              <span>เริ่มชีวิตใหม่</span>
            </span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-black/25 text-white/90">
              เลือกช่องเซฟ & โลก
            </span>
          </button>

          {/* 3. โหลดเกม */}
          <button
            type="button"
            onClick={onOpenLoadGame}
            className="min-h-[54px] px-4 py-3 rounded-xl font-bold text-sm sm:text-base flex items-center justify-between bg-[#13214B]/90 hover:bg-[#192B60] text-white border border-[#27E5FF]/35 shadow-md active:scale-[0.99] transition-all"
          >
            <span className="flex items-center gap-2.5">
              <span className="text-lg">💾</span>
              <span>โหลดเกม (3 ช่องเซฟ)</span>
            </span>
            <span className="text-xs font-mono-num px-2 py-0.5 rounded-md bg-[#27E5FF]/15 text-[#27E5FF]">
              {occupiedSlotsCount}/3 ช่อง
            </span>
          </button>

          {/* 4. บันทึกชีวิตที่ผ่านมา */}
          <button
            type="button"
            onClick={onOpenLegacyArchive}
            className="min-h-[50px] px-4 py-2.5 rounded-xl font-bold text-sm flex items-center justify-between bg-[#121D42]/85 hover:bg-[#182756] text-[#F0F7FF] border border-white/15 transition-all"
          >
            <span className="flex items-center gap-2.5">
              <span className="text-base">🏛️</span>
              <span>บันทึกชีวิตที่ผ่านมา</span>
            </span>
            <span className="text-xs font-mono-num px-2 py-0.5 rounded bg-white/10 text-[#FFD984]">
              {legacyCount} ชีวิต
            </span>
          </button>

          {/* 4B. ความสำเร็จ (Achievements) */}
          {onOpenAchievements && (
            <button
              type="button"
              onClick={onOpenAchievements}
              className="min-h-[50px] px-4 py-2.5 rounded-xl font-bold text-sm flex items-center justify-between bg-[#121D42]/85 hover:bg-[#182756] text-[#F0F7FF] border border-amber-400/35 transition-all"
            >
              <span className="flex items-center gap-2.5">
                <span className="text-base">🏆</span>
                <span>ความสำเร็จ</span>
              </span>
              <span className="text-xs font-mono-num px-2 py-0.5 rounded bg-amber-400/20 text-amber-200">
                {achievementsUnlockedCount}/{achievementsTotalCount}
              </span>
            </button>
          )}

          {/* 5. ตั้งค่า */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="min-h-[50px] px-4 py-2.5 rounded-xl font-bold text-sm flex items-center justify-between bg-[#121D42]/85 hover:bg-[#182756] text-[#F0F7FF] border border-white/15 transition-all"
          >
            <span className="flex items-center gap-2.5">
              <span className="text-base">⚙️</span>
              <span>ตั้งค่า</span>
            </span>
            <span className="text-xs text-[#9EC5FF]">การเล่น • แสดงผล • ข้อมูล</span>
          </button>

          {/* 6. วิธีเล่น */}
          <button
            type="button"
            onClick={onOpenHowToPlay}
            className="min-h-[50px] px-4 py-2.5 rounded-xl font-bold text-sm flex items-center justify-between bg-[#121D42]/85 hover:bg-[#182756] text-[#F0F7FF] border border-white/15 transition-all"
          >
            <span className="flex items-center gap-2.5">
              <span className="text-base">📘</span>
              <span>วิธีเล่น</span>
            </span>
            <span className="text-xs text-[#9EC5FF]">คู่มือ 6 หมวด</span>
          </button>

          {/* 7. แจ้งปัญหาและเสนอแนะ */}
          <button
            type="button"
            onClick={onOpenFeedback}
            className="min-h-[50px] px-4 py-2.5 rounded-xl font-bold text-sm flex items-center justify-between bg-[#121D42]/85 hover:bg-[#182756] text-[#F0F7FF] border border-white/15 transition-all"
          >
            <span className="flex items-center gap-2.5">
              <span className="text-base">🛠️</span>
              <span>แจ้งปัญหาและเสนอแนะ</span>
            </span>
            <span className="text-xs text-[#9EC5FF]">คัดลอก / ส่งออก</span>
          </button>

          {/* 8. เกี่ยวกับเกม */}
          <button
            type="button"
            onClick={onOpenAbout}
            className="sm:col-span-2 min-h-[46px] px-4 py-2 rounded-xl font-semibold text-xs sm:text-sm flex items-center justify-between bg-white/5 hover:bg-white/10 text-[#C8DAFA] border border-white/10 transition-all"
          >
            <span className="flex items-center gap-2">
              <span>ℹ️</span>
              <span>เกี่ยวกับเกม (About Game & Changelog)</span>
            </span>
            <span className="font-mono-num text-xs text-[#27E5FF]">
              v{PHASE_88_GAME_VERSION}
            </span>
          </button>

          {/* Phase 9 PWA Install Action */}
          <div className="sm:col-span-2">
            <PWAInstallButton />
          </div>
        </div>
      </div>

      {/* Main Menu Footer */}
      <footer className="relative z-10 w-full py-3 px-4 border-t border-white/10 bg-[#050817]/80 text-center text-[11px] text-white/60 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
        <span>
          ONE LIFE, TWO WORLDS — ชีวิตเดียว สองโลก •{' '}
          <strong className="text-white/85">Version {PHASE_88_GAME_VERSION} · Engine {ENGINE_VERSION}</strong>
        </span>
        <span>•</span>
        <span>100% Offline Deterministic Simulation (Zero Runtime AI API)</span>
      </footer>
    </div>
  );
};

// ============================================================================
// 2. SAVE SLOTS MANAGER SCREEN (Used for SAVE_SLOT_SELECTION & LOAD_GAME)
// ============================================================================
interface SaveSlotsScreenProps {
  mode: 'NEW_GAME_PICK_SLOT' | 'LOAD_OR_MANAGE';
  slots: SaveSlotRecord[];
  onBack: () => void;
  onSelectSlotForNewLife: (slotId: SaveSlotId) => void;
  onLoadAliveSlot: (slotId: SaveSlotId) => void;
  onViewCompletedSlotSummary: (slotId: SaveSlotId) => void;
  onDeleteSlot: (slotId: SaveSlotId) => SaveOperationResult;
  onExportSlot: (slotId: SaveSlotId) => void;
  onImportToSlot: (slotId: SaveSlotId, jsonString: string) => {
    success: boolean;
    error?: string;
  };
  onRecoverCorruptedSlot: (slotId: SaveSlotId) => {
    recovered: boolean;
    message: string;
  };
}

export const SaveSlotsScreen: React.FC<SaveSlotsScreenProps> = ({
  mode,
  slots,
  onBack,
  onSelectSlotForNewLife,
  onLoadAliveSlot,
  onViewCompletedSlotSummary,
  onDeleteSlot,
  onExportSlot,
  onImportToSlot,
  onRecoverCorruptedSlot
}) => {
  const [confirmOverwriteSlot, setConfirmOverwriteSlot] = useState<SaveSlotRecord | null>(
    null
  );
  const [confirmDeleteSlot, setConfirmDeleteSlot] = useState<SaveSlotRecord | null>(null);
  const [busySlotId, setBusySlotId] = useState<SaveSlotId | null>(null);
  const [importTargetSlot, setImportTargetSlot] = useState<SaveSlotId | null>(null);
  const [importJsonText, setImportJsonText] = useState<string>('');
  const [importPreview, setImportPreview] = useState<SlotImportPreviewResult | null>(
    null
  );
  const [bannerMsg, setBannerMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isActionInFlightRef = useRef<boolean>(false);

  const executeVerifiedDelete = (slotId: SaveSlotId) => {
    if (isActionInFlightRef.current) return;
    isActionInFlightRef.current = true;
    setBusySlotId(slotId);
    try {
      const res = onDeleteSlot(slotId);
      if (res.success) {
        setConfirmDeleteSlot(null);
        setConfirmOverwriteSlot(null);
        setBannerMsg({
          type: 'success',
          text: 'ลบบันทึกชีวิตเรียบร้อยแล้ว'
        });
      } else {
        setBannerMsg({
          type: 'error',
          text: res.error || 'ไม่สามารถลบบันทึกชีวิตได้ กรุณาลองใหม่อีกครั้ง'
        });
      }
    } finally {
      setBusySlotId(null);
      isActionInFlightRef.current = false;
    }
  };

  const handleOpenImportModal = (slotId: SaveSlotId) => {
    setImportTargetSlot(slotId);
    setImportJsonText('');
    setImportPreview(null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !importTargetSlot) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setImportJsonText(content);
      const preview = Phase88SaveAndSettingsEngine.previewImportSlotJson(
        content,
        importTargetSlot
      );
      setImportPreview(preview);
    };
    reader.readAsText(file);
  };

  const handlePreviewTextChange = (text: string) => {
    setImportJsonText(text);
    if (!importTargetSlot || !text.trim()) {
      setImportPreview(null);
      return;
    }
    setImportPreview(
      Phase88SaveAndSettingsEngine.previewImportSlotJson(text, importTargetSlot)
    );
  };

  const handleConfirmImport = () => {
    if (!importTargetSlot || !importPreview?.valid) return;
    const res = onImportToSlot(importTargetSlot, importJsonText);
    if (res.success) {
      setBannerMsg({
        type: 'success',
        text: `นำเข้าข้อมูลเซฟลงใน SAVE SLOT 0${importTargetSlot} สำเร็จ!`
      });
      setImportTargetSlot(null);
      setImportJsonText('');
      setImportPreview(null);
    } else {
      setBannerMsg({
        type: 'error',
        text: res.error || 'เกิดข้อผิดพลาดในการนำเข้าเซฟ'
      });
    }
  };

  return (
    <div className="min-h-dvh w-full bg-[#080E24] text-[#F0F7FF] flex flex-col">
      {/* Header */}
      <div className="shrink-0 px-4 py-3.5 border-b border-white/10 bg-[#0E1838]/95 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
            <span>💾</span>
            <span>
              {mode === 'NEW_GAME_PICK_SLOT'
                ? 'เลือกช่องเซฟสำหรับเริ่มชีวิตใหม่ (สูงสุด 3 ช่อง)'
                : 'โหลดเกมและจัดการช่องเซฟ (Save Slots 01 - 03)'}
            </span>
          </h2>
          <p className="text-xs text-[#9EC5FF]">
            แต่ละช่องเซฟแยกข้อมูลโลก ตัวละคร ประชากร NPC และเนื้อเรื่องออกจากกันอย่างอิสระ 100%
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] px-3.5 py-1.5 rounded-xl font-bold text-xs bg-white/10 hover:bg-white/15 text-white border border-white/15 shrink-0"
        >
          ← กลับหน้าแรก
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto max-w-3xl w-full mx-auto p-4 space-y-4">
        {bannerMsg && (
          <div
            className={`p-3 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-between ${
              bannerMsg.type === 'success'
                ? 'bg-[#37D9A0]/20 border-[#37D9A0]/50 text-[#72F6C5]'
                : 'bg-rose-500/20 border-rose-500/50 text-rose-200'
            }`}
          >
            <span>{bannerMsg.text}</span>
            <button
              type="button"
              onClick={() => setBannerMsg(null)}
              className="text-xs underline ml-3"
            >
              ปิด
            </button>
          </div>
        )}

        {slots.map((slot) => {
          const meta = slot.metadata;
          const isIsekai = meta?.worldType === 'isekai';
          const slotLabel = `SAVE SLOT 0${slot.slotId}`;
          const isSlotBusy =
            busySlotId === slot.slotId ||
            slot.status === 'DELETING' ||
            slot.status === 'CREATING' ||
            slot.status === 'LOADING' ||
            slot.status === 'SAVING';
          const cardKey = `slot-${slot.slotId}-gen-${slot.slotGeneration ?? 0}-life-${slot.lifeId ?? 'empty'}-${slot.status}`;

          return (
            <div
              key={cardKey}
              className={`rounded-2xl border p-4 transition-all shadow-lg ${
                slot.status === 'EMPTY'
                  ? 'bg-[#0D1634]/75 border-dashed border-white/20'
                  : slot.status === 'CORRUPTED' || slot.status === 'ERROR'
                  ? 'bg-rose-950/40 border-rose-500/50'
                  : isIsekai
                  ? 'bg-gradient-to-br from-[#23144B]/90 to-[#12183A]/95 border-[#7549F8]/50'
                  : 'bg-gradient-to-br from-[#0F2452]/90 to-[#0C1533]/95 border-[#27E5FF]/45'
              }`}
            >
              {/* Top Row: Slot Badge & Status */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg font-mono-num font-extrabold text-xs bg-white/10 text-white border border-white/15">
                    {slotLabel}
                  </span>
                  {slot.status === 'EMPTY' && (
                    <span className="text-xs font-semibold text-white/55">
                      ช่องว่าง
                    </span>
                  )}
                  {slot.status === 'ACTIVE' && meta && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#37D9A0]/20 text-[#59F3BC] border border-[#37D9A0]/40">
                      ● กำลังมีชีวิตอยู่
                    </span>
                  )}
                  {slot.status === 'COMPLETED' && meta && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      {meta.pendingSuccession
                        ? '👑 รอเลือกผู้สืบทอดตระกูล (Pending Succession)'
                        : '✝ เสียชีวิตแล้ว (จบชีวิต)'}
                    </span>
                  )}
                  {slot.status === 'PENDING_SUCCESSION' && meta && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/25 text-purple-200 border border-purple-400/50">
                      👑 รอเลือกผู้สืบทอดตระกูล (Pending Succession)
                    </span>
                  )}
                  {(slot.status === 'CORRUPTED' || slot.status === 'ERROR') && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/30 text-rose-200 border border-rose-400/50">
                      ⚠️ {slot.status === 'ERROR' ? 'เกิดข้อผิดพลาดในการเข้าถึงข้อมูล' : 'ข้อมูลเซฟเสียหาย'}
                    </span>
                  )}
                  {isSlotBusy && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-500/25 text-sky-200 border border-sky-400/40">
                      ⏳ กำลังดำเนินการ...
                    </span>
                  )}
                </div>

                {meta && (
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                      isIsekai
                        ? 'bg-[#7549F8]/25 text-[#E5D8FF] border-[#7549F8]/50'
                        : 'bg-[#27E5FF]/20 text-[#8CEFFF] border-[#27E5FF]/50'
                    }`}
                  >
                    {isIsekai
                      ? '✦ โลกต่างมิติแฟนตาซี (Isekai)'
                      : '💠 โลกฮันเตอร์ยุคใหม่ (Hunter)'}
                  </span>
                )}
              </div>

              {/* Body */}
              {slot.status === 'EMPTY' && (
                <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs sm:text-sm text-white/65">
                    ช่องว่าง — ยังไม่มีข้อมูลการเดินทางในช่องเซฟนี้ สามารถเริ่มชีวิตใหม่หรือนำเข้าไฟล์เซฟ (.json) ได้
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isSlotBusy}
                      onClick={() => onSelectSlotForNewLife(slot.slotId)}
                      className="min-h-[42px] px-4 py-2 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-[#7549F8] to-[#2979FF] text-white shadow hover:brightness-110 disabled:opacity-50"
                    >
                      + เริ่มชีวิตใหม่
                    </button>
                    <button
                      type="button"
                      disabled={isSlotBusy}
                      onClick={() => handleOpenImportModal(slot.slotId)}
                      className="min-h-[42px] px-3.5 py-2 rounded-xl font-bold text-xs bg-white/10 hover:bg-white/15 text-white border border-white/15 disabled:opacity-50"
                    >
                      📥 นำเข้าเซฟ
                    </button>
                  </div>
                </div>
              )}

              {(slot.status === 'CORRUPTED' || slot.status === 'ERROR') && (
                <div className="py-3 space-y-3">
                  <p className="text-xs sm:text-sm text-rose-200">
                    สาเหตุ: {slot.errorMessage || slot.corruptionReason || 'โครงสร้างข้อมูลเซฟไม่สมบูรณ์'}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {slot.hasBackup && slot.status === 'CORRUPTED' && (
                      <button
                        type="button"
                        disabled={isSlotBusy}
                        onClick={() => {
                          const res = onRecoverCorruptedSlot(slot.slotId);
                          setBannerMsg({
                            type: res.recovered ? 'success' : 'error',
                            text: res.message
                          });
                        }}
                        className="min-h-[40px] px-4 py-2 rounded-xl font-bold text-xs bg-[#37D9A0] text-[#071526] disabled:opacity-50"
                      >
                        🔄 กู้คืนจากข้อมูลสำรอง (Backup)
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isSlotBusy}
                      onClick={() => onSelectSlotForNewLife(slot.slotId)}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl font-bold text-xs bg-white/15 text-white disabled:opacity-50"
                    >
                      เริ่มชีวิตใหม่ในช่องนี้
                    </button>
                    <button
                      type="button"
                      disabled={isSlotBusy}
                      onClick={() => setConfirmDeleteSlot(slot)}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl font-bold text-xs bg-rose-600/80 text-white disabled:opacity-50"
                    >
                      ลบเซฟที่เสียหาย
                    </button>
                  </div>
                </div>
              )}

              {(slot.status === 'ACTIVE' || slot.status === 'COMPLETED') && meta && (
                <div className="pt-3 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-black/25 rounded-xl p-3 border border-white/10 text-xs">
                    <div className="space-y-1">
                      <div className="text-sm sm:text-base font-extrabold text-white flex flex-wrap items-center gap-1.5">
                        <span>{meta.characterName}</span>
                        <span className="text-xs font-normal text-white/70">
                          ({meta.gender === 'male' ? 'ชาย' : 'หญิง'} • {meta.race})
                        </span>
                        {(meta.generationNumber || 1) > 1 && (
                          <span className="text-[11px] font-mono-num font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-200 border border-amber-400/35">
                            รุ่นที่ {meta.generationNumber}
                          </span>
                        )}
                      </div>
                      {meta.dynastyName && (
                        <div className="text-[11px] text-amber-200/90 font-semibold">
                          ตระกูล: {meta.dynastyName} • ปีโลกที่{' '}
                          {TimeEngine.getWorldYear(meta.worldMonth ?? 0)}
                        </div>
                      )}
                      <div className="text-[#9EEFFF] font-semibold">
                        อายุ: {meta.ageYears} ปี {meta.ageMonths} เดือน
                      </div>
                      <div>
                        อาชีพปัจจุบัน: <strong className="text-white">{meta.career}</strong>
                      </div>
                      <div>
                        ระดับ Rank:{' '}
                        <strong className="text-[#FFD984]">Rank {meta.rank}</strong>
                      </div>
                    </div>

                    <div className="space-y-1 text-white/80">
                      <div>
                        สถานะพลัง: <strong className="text-[#B8E2FF]">{meta.powerStatus}</strong>
                      </div>
                      <div>
                        เวลาเล่นสะสม: <span className="font-mono-num">{formatPlaytime(meta.playtimeSeconds)}</span>
                      </div>
                      <div>
                        บันทึกล่าสุด: <span className="font-mono-num">{formatThaiDateTime(meta.updatedAt)}</span>
                      </div>
                      <div>
                        World Seed: <span className="font-mono-num">#{meta.worldSeed}</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {slot.status === 'ACTIVE' ? (
                        <button
                          type="button"
                          onClick={() => onLoadAliveSlot(slot.slotId)}
                          className="min-h-[42px] px-4 py-2 rounded-xl font-extrabold text-xs sm:text-sm bg-gradient-to-r from-[#37D9A0] to-[#27E5FF] text-[#071226] shadow hover:brightness-110"
                        >
                          ▶ เล่นต่อจากช่องนี้
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onViewCompletedSlotSummary(slot.slotId)}
                          className="min-h-[42px] px-4 py-2 rounded-xl font-bold text-xs sm:text-sm bg-amber-400/20 border border-amber-400/50 text-amber-200 hover:bg-amber-400/30"
                        >
                          📜 ดูบันทึกชีวิต (เสียชีวิตแล้ว)
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setConfirmOverwriteSlot(slot)}
                        className="min-h-[42px] px-3.5 py-2 rounded-xl font-bold text-xs bg-[#7549F8]/30 hover:bg-[#7549F8]/45 text-white border border-[#7549F8]/50"
                      >
                        ✨ เริ่มชีวิตใหม่ในช่องนี้
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onExportSlot(slot.slotId)}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg font-semibold text-xs bg-white/10 hover:bg-white/15 text-white border border-white/15"
                      >
                        📤 ส่งออกเซฟ
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenImportModal(slot.slotId)}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg font-semibold text-xs bg-white/10 hover:bg-white/15 text-white border border-white/15"
                      >
                        📥 นำเข้าทับ
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteSlot(slot)}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg font-semibold text-xs bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 border border-rose-500/40"
                      >
                        🗑️ ลบเซฟ
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Overwrite Confirmation Popup (Section 6) */}
      {confirmOverwriteSlot && confirmOverwriteSlot.metadata && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#101B3E] border border-amber-400/40 p-5 space-y-4 shadow-2xl">
            <h3 className="text-base sm:text-lg font-extrabold text-amber-300">
              ⚠️ ยืนยันการเขียนทับ SAVE SLOT 0{confirmOverwriteSlot.slotId}
            </h3>
            <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
              ช่องเซฟนี้มีข้อมูลของ{' '}
              <strong className="text-white">
                {confirmOverwriteSlot.metadata.characterName}
              </strong>{' '}
              ({confirmOverwriteSlot.metadata.worldType === 'isekai' ? 'โลกแฟนตาซี' : 'โลกฮันเตอร์'} • อายุ{' '}
              {confirmOverwriteSlot.metadata.ageYears} ปี {confirmOverwriteSlot.metadata.ageMonths} เดือน)
              อยู่แล้ว
            </p>
            <p className="text-xs text-amber-200/90 bg-amber-500/10 border border-amber-500/30 rounded-xl p-3">
              การเริ่มชีวิตใหม่จะเขียนทับเซฟเดิมในช่องนี้เมื่อการสร้างโลกใหม่เสร็จสมบูรณ์ (ประวัติชีวิตที่จบไปแล้วในหอจดหมายเหตุจะไม่ถูกลบ)
            </p>
            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => onExportSlot(confirmOverwriteSlot.slotId)}
                className="min-h-[40px] px-3 py-1.5 rounded-xl font-semibold text-xs bg-white/10 hover:bg-white/15 text-[#9EEFFF] border border-white/15 mr-auto"
              >
                📤 ส่งออกเซฟเก็บไว้ก่อน
              </button>
              <button
                type="button"
                onClick={() => setConfirmOverwriteSlot(null)}
                className="min-h-[40px] px-4 py-1.5 rounded-xl font-bold text-xs bg-white/10 text-white"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = confirmOverwriteSlot.slotId;
                  setConfirmOverwriteSlot(null);
                  onSelectSlotForNewLife(target);
                }}
                className="min-h-[40px] px-4 py-1.5 rounded-xl font-extrabold text-xs bg-amber-400 text-[#091226]"
              >
                ยืนยันและเลือกโลกใหม่
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Save Confirmation Popup (Phase 9.3.1 Section 5) */}
      {confirmDeleteSlot && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#101B3E] border border-rose-500/50 p-5 space-y-4 shadow-2xl">
            <h3 className="text-base sm:text-lg font-extrabold text-rose-300">
              🗑️ ยืนยันการลบบันทึกชีวิต (ช่องบันทึก 0{confirmDeleteSlot.slotId})
            </h3>
            {confirmDeleteSlot.metadata ? (
              <div className="text-xs sm:text-sm text-white/90 leading-relaxed space-y-2">
                <p>
                  คุณกำลังจะลบบันทึกชีวิตของ{' '}
                  <strong className="text-white">
                    {confirmDeleteSlot.metadata.characterName}
                  </strong>{' '}
                  อายุ {confirmDeleteSlot.metadata.ageYears} ปี ในช่องบันทึก 0
                  {confirmDeleteSlot.slotId}
                </p>
                <p className="text-xs text-rose-200/90 bg-rose-500/10 border border-rose-500/30 rounded-xl p-3">
                  ข้อมูลชีวิตนี้จะถูกลบออกจากช่องบันทึก และไม่สามารถเล่นต่อจากช่องนี้ได้ (เซฟช่องอื่น การตั้งค่า และหอจดหมายเหตุจะไม่ได้รับผลกระทบ)
                </p>
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                คุณกำลังจะลบข้อมูลที่เสียหายออกจากช่องบันทึก 0{confirmDeleteSlot.slotId} เพื่อล้างช่องให้พร้อมเริ่มชีวิตใหม่
              </p>
            )}
            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              {confirmDeleteSlot.metadata && confirmDeleteSlot.gameState && (
                <button
                  type="button"
                  disabled={busySlotId === confirmDeleteSlot.slotId}
                  onClick={() => onExportSlot(confirmDeleteSlot.slotId)}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl font-semibold text-xs bg-white/10 hover:bg-white/15 text-[#9EEFFF] border border-white/15 mr-auto disabled:opacity-50"
                >
                  📤 ส่งออกไฟล์เซฟก่อนลบ
                </button>
              )}
              <button
                type="button"
                disabled={busySlotId === confirmDeleteSlot.slotId}
                onClick={() => setConfirmDeleteSlot(null)}
                className="min-h-[40px] px-4 py-1.5 rounded-xl font-bold text-xs bg-white/10 text-white disabled:opacity-50"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={busySlotId === confirmDeleteSlot.slotId}
                onClick={() => executeVerifiedDelete(confirmDeleteSlot.slotId)}
                className="min-h-[40px] px-4 py-1.5 rounded-xl font-extrabold text-xs bg-rose-500 hover:bg-rose-600 text-white disabled:opacity-50"
              >
                {busySlotId === confirmDeleteSlot.slotId ? 'กำลังลบ...' : 'ยืนยันการลบ'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import Save Modal (Section 14) */}
      {importTargetSlot && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#101B3E] border border-[#27E5FF]/40 p-5 space-y-4 shadow-2xl max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#27E5FF]">
                📥 นำเข้าไฟล์เซฟลงใน SAVE SLOT 0{importTargetSlot}
              </h3>
              <button
                type="button"
                onClick={() => setImportTargetSlot(null)}
                className="text-xs text-white/70 hover:text-white"
              >
                ✕ ปิด
              </button>
            </div>

            <div className="space-y-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-[#27E5FF]/20 hover:bg-[#27E5FF]/30 text-[#8CEFFF] border border-[#27E5FF]/40"
              >
                📂 เลือกไฟล์เซฟ (.json) จากเครื่องของคุณ
              </button>

              <div className="text-[11px] text-white/60 text-center">
                หรือวางข้อความ JSON ด้านล่างโดยตรง
              </div>
              <textarea
                rows={4}
                value={importJsonText}
                onChange={(e) => handlePreviewTextChange(e.target.value)}
                placeholder='วางข้อมูลไฟล์เซฟ JSON ที่นี่...'
                className="w-full rounded-xl bg-black/40 border border-white/15 p-2.5 text-xs font-mono-num text-white focus:outline-none focus:border-[#27E5FF]"
              />
            </div>

            {importPreview && (
              <div
                className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                  importPreview.valid
                    ? 'bg-[#37D9A0]/15 border-[#37D9A0]/40 text-white'
                    : 'bg-rose-500/20 border-rose-500/50 text-rose-200'
                }`}
              >
                {importPreview.valid && importPreview.metadata ? (
                  <>
                    <div className="font-bold text-[#62F5C1]">
                      ✓ ตรวจสอบโครงสร้างเซฟถูกต้อง พร้อมนำเข้า
                    </div>
                    <div>
                      ตัวละคร: <strong>{importPreview.metadata.characterName}</strong> (
                      {importPreview.metadata.worldType === 'isekai'
                        ? 'โลกแฟนตาซี'
                        : 'โลกฮันเตอร์'}
                      )
                    </div>
                    <div>
                      อายุ: {importPreview.metadata.ageYears} ปี{' '}
                      {importPreview.metadata.ageMonths} เดือน • อาชีพ:{' '}
                      {importPreview.metadata.career} • Rank {importPreview.metadata.rank}
                    </div>
                    <div>สถานะพลัง: {importPreview.metadata.powerStatus}</div>
                  </>
                ) : (
                  <div className="font-semibold">
                    ✕ ไฟล์เซฟไม่ถูกต้อง: {importPreview.error}
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setImportTargetSlot(null)}
                className="min-h-[40px] px-4 py-1.5 rounded-xl font-bold text-xs bg-white/10 text-white"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={!importPreview?.valid}
                onClick={handleConfirmImport}
                className={`min-h-[40px] px-4 py-1.5 rounded-xl font-extrabold text-xs ${
                  importPreview?.valid
                    ? 'bg-[#37D9A0] text-[#071526]'
                    : 'bg-white/10 text-white/35 cursor-not-allowed'
                }`}
              >
                ยืนยันนำเข้าลง Slot 0{importTargetSlot}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 3. WORLD SELECTION & WORLD GENERATION LOADING SCREEN (Sections 9 & 10)
// ============================================================================
interface WorldSelectionAndGenesisScreenProps {
  targetSlotId: SaveSlotId;
  operationToken: number;
  onCancelToSlots: () => void;
  onCompleteGenesis: (params: {
    slotId: SaveSlotId;
    worldType: WorldType;
    customSeed?: number;
    customName?: string;
    gender?: Gender;
    operationToken: number;
  }) => void;
}

const GENESIS_STEPS = [
  'กำลังสร้างโลกและภูมิทัศน์หลัก...',
  'กำลังสร้างภูมิภาค เมือง และสถาบัน...',
  'กำลังสร้างประชากร NPC เริ่มต้นและสายสัมพันธ์...',
  'กำลังสร้างครอบครัวและต้นกำเนิดตัวละคร...',
  'กำลังสร้างประวัติศาสตร์โลกและเหตุการณ์ตั้งต้น...',
  'กำลังตรวจสอบความสมบูรณ์ของข้อมูลโลก...',
  'กำลังเตรียมชีวิตใหม่และบันทึกเซฟเริ่มต้น...'
];

export const WorldSelectionAndGenesisScreen: React.FC<
  WorldSelectionAndGenesisScreenProps
> = ({ targetSlotId, operationToken, onCancelToSlots, onCompleteGenesis }) => {
  const [selectedWorld, setSelectedWorld] = useState<WorldType>('isekai');
  const [customName, setCustomName] = useState<string>('');
  const [gender, setGender] = useState<Gender | 'random'>('random');
  const [seedInput, setSeedInput] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [stepIndex, setStepIndex] = useState<number>(0);

  // Local async cancellation guard prevents late callbacks or double-starts (Section 17 & TEST 16/21)
  const localRunTokenRef = useRef<number>(0);
  const hasCommittedRef = useRef<boolean>(false);

  const handleCancelDuringGenesis = () => {
    localRunTokenRef.current += 1;
    hasCommittedRef.current = false;
    setIsGenerating(false);
    setStepIndex(0);
    onCancelToSlots();
  };

  useEffect(() => {
    if (!isGenerating) return;
    const myRunToken = localRunTokenRef.current;

    if (stepIndex < GENESIS_STEPS.length - 1) {
      const timer = window.setTimeout(() => {
        if (myRunToken !== localRunTokenRef.current) return;
        setStepIndex((prev) => prev + 1);
      }, 110);
      return () => window.clearTimeout(timer);
    } else {
      const finishTimer = window.setTimeout(() => {
        if (myRunToken !== localRunTokenRef.current || hasCommittedRef.current) return;
        hasCommittedRef.current = true;
        const parsedSeed =
          seedInput.trim().length > 0 && !Number.isNaN(Number(seedInput.trim()))
            ? Math.abs(Math.floor(Number(seedInput.trim())))
            : undefined;
        const chosenGender: Gender | undefined =
          gender === 'random' ? undefined : gender;
        onCompleteGenesis({
          slotId: targetSlotId,
          worldType: selectedWorld,
          customSeed: parsedSeed,
          customName: customName.trim() || undefined,
          gender: chosenGender,
          operationToken
        });
      }, 150);
      return () => window.clearTimeout(finishTimer);
    }
  }, [
    isGenerating,
    stepIndex,
    seedInput,
    gender,
    onCompleteGenesis,
    targetSlotId,
    selectedWorld,
    customName,
    operationToken
  ]);

  if (isGenerating) {
    const pct = Math.min(100, Math.round(((stepIndex + 1) / GENESIS_STEPS.length) * 100));
    const isIsekai = selectedWorld === 'isekai';
    return (
      <div className="min-h-dvh w-full bg-[#070C1F] text-white flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl bg-[#101B3E] border border-white/15 p-6 space-y-5 shadow-2xl text-center">
          <div className="text-3xl animate-pulse">{isIsekai ? '✨🏰' : '💠🏙️'}</div>
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-wider text-[#9EC5FF]">
              SAVE SLOT 0{targetSlotId} • WORLD GENESIS ENGINE
            </div>
            <h2 className="text-lg font-extrabold text-white">
              {isIsekai
                ? 'กำลังถือกำเนิดในโลกต่างมิติแฟนตาซี (Isekai)'
                : 'กำลังเริ่มต้นชีวิตในโลกฮันเตอร์ยุคใหม่ (Hunter)'}
            </h2>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-3 rounded-full bg-black/40 overflow-hidden border border-white/10">
            <div
              className={`h-full transition-all duration-150 ${
                isIsekai
                  ? 'bg-gradient-to-r from-[#7549F8] to-[#FFC857]'
                  : 'bg-gradient-to-r from-[#3578FF] to-[#27E5FF]'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="text-xs sm:text-sm font-semibold text-[#9EEFFF]">
            {GENESIS_STEPS[stepIndex]} ({pct}%)
          </div>

          <div className="text-left bg-black/30 rounded-xl p-3 border border-white/10 space-y-1.5 text-xs">
            {GENESIS_STEPS.map((label, idx) => (
              <div
                key={label}
                className={`flex items-center gap-2 ${
                  idx < stepIndex
                    ? 'text-[#59F3BC]'
                    : idx === stepIndex
                    ? 'text-white font-bold'
                    : 'text-white/35'
                }`}
              >
                <span>{idx < stepIndex ? '✓' : idx === stepIndex ? '▶' : '○'}</span>
                <span>{label}</span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCancelDuringGenesis}
            className="w-full min-h-[40px] px-4 py-2 rounded-xl font-bold text-xs bg-white/10 hover:bg-white/15 text-white/85 border border-white/15"
          >
            ยกเลิกการสร้างโลก
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh w-full bg-[#070C1F] text-[#F0F7FF] flex flex-col">
      {/* Header */}
      <div className="shrink-0 px-4 py-3.5 border-b border-white/10 bg-[#0E1838]/95 flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold text-[#27E5FF]">
            กำลังเตรียมสร้างชีวิตใหม่ใน SAVE SLOT 0{targetSlotId}
          </span>
          <h2 className="text-base sm:text-lg font-extrabold text-white">
            เลือกโลกและตั้งค่าต้นกำเนิดชีวิตใหม่
          </h2>
        </div>
        <button
          type="button"
          onClick={onCancelToSlots}
          className="min-h-[40px] px-3.5 py-1.5 rounded-xl font-bold text-xs bg-white/10 hover:bg-white/15 text-white border border-white/15"
        >
          ← เปลี่ยนช่องเซฟ
        </button>
      </div>

      <div className="flex-1 overflow-y-auto max-w-3xl w-full mx-auto p-4 space-y-5">
        {/* Two World Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* World A: Isekai */}
          <button
            type="button"
            onClick={() => setSelectedWorld('isekai')}
            className={`text-left rounded-2xl p-4 border-2 transition-all flex flex-col justify-between gap-3 ${
              selectedWorld === 'isekai'
                ? 'bg-gradient-to-br from-[#2B1760] to-[#161238] border-[#FFC857] shadow-xl shadow-[#7549F8]/30'
                : 'bg-[#121636]/75 border-white/15 opacity-80 hover:opacity-100'
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#7549F8]/35 text-[#FFE08C] border border-[#FFC857]/40">
                  WORLD A • ISEKAI
                </span>
                {selectedWorld === 'isekai' && (
                  <span className="text-xs font-extrabold text-[#FFC857]">● เลือกอยู่</span>
                )}
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-white">
                เกิดใหม่ในต่างโลก (Isekai Fantasy)
              </h3>
              <p className="text-xs text-[#D6C9FF] leading-relaxed">
                เริ่มต้นชีวิตใหม่ตั้งแต่แรกเกิดในโลกแห่งเวทมนตร์ อาณาจักร กิลด์ และโชคชะตา เติบโตผ่านวัยเด็ก เข้าร่วมพิธีรับพรเมื่ออายุ 12 ปี ค้นพบพรสวรรค์ ฝึกฝนวิชา สร้างชื่อเสียง หรือสร้างตระกูลที่สืบทอดต่อไปหลายรุ่น
              </p>
            </div>

            <div className="text-[11px] bg-black/30 rounded-xl p-2.5 border border-white/10 space-y-1 text-white/85">
              <div>• พิธีรับพรแห่งเทพเมื่ออายุ 12 ปี และระบบพรสวรรค์</div>
              <div>• เวทมนตร์ ทักษะการต่อสู้ การช่าง การค้า และวิชาการ</div>
              <div>• กิลด์นักผจญภัย อาณาจักร และการสืบทอดตระกูล</div>
              <div className="text-[#FFD984] font-semibold">
                * พรศักดิ์สิทธิ์และพรสวรรค์จะถูกเปิดเผยเมื่ออายุครบ 12 ปี
              </div>
            </div>
          </button>

          {/* World B: Hunter */}
          <button
            type="button"
            onClick={() => setSelectedWorld('hunter')}
            className={`text-left rounded-2xl p-4 border-2 transition-all flex flex-col justify-between gap-3 ${
              selectedWorld === 'hunter'
                ? 'bg-gradient-to-br from-[#0F2C63] to-[#0A1638] border-[#27E5FF] shadow-xl shadow-[#27E5FF]/25'
                : 'bg-[#121636]/75 border-white/15 opacity-80 hover:opacity-100'
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#27E5FF]/20 text-[#8CEFFF] border border-[#27E5FF]/40">
                  WORLD B • HUNTER
                </span>
                {selectedWorld === 'hunter' && (
                  <span className="text-xs font-extrabold text-[#27E5FF]">● เลือกอยู่</span>
                )}
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-white">
                ชีวิตในยุคฮันเตอร์ (Modern Hunter)
              </h3>
              <p className="text-xs text-[#C2DCFF] leading-relaxed">
                เริ่มต้นชีวิตในโลกยุคปัจจุบัน ก่อนที่การปรากฏของ Gate แห่งแรกจะเปลี่ยนโลกไปตลอดกาล คุณอาจตื่นพลังเป็นฮันเตอร์หลังจากอายุครบ 12 ปี หรือสร้างเส้นทางของตัวเองในโลกที่เต็มไปด้วยอันตราย โอกาส และอำนาจใหม่
              </p>
            </div>

            <div className="text-[11px] bg-black/30 rounded-xl p-2.5 border border-white/10 space-y-1 text-white/85">
              <div>• โลกยุคปัจจุบันที่เปลี่ยนไปหลังเหตุการณ์ First Gate</div>
              <div>• การตื่นพลังเฉพาะตัวและระบบแรงก์ F ถึง SSS</div>
              <div>• สมาคมฮันเตอร์ กิลด์ ธุรกิจ และวิกฤต Gate</div>
              <div className="text-[#8CEFFF] font-semibold">
                * ชีวิตพลเรือนมีความหมายไม่แพ้เส้นทางฮันเตอร์
              </div>
            </div>
          </button>
        </div>

        {/* Optional Character Name / Gender / Seed */}
        <div className="rounded-2xl bg-[#101A3B] border border-white/15 p-4 space-y-3.5">
          <h4 className="text-xs sm:text-sm font-bold text-[#9EC5FF]">
            ตั้งค่าตัวละครเริ่มต้น (เว้นว่างเพื่อให้ระบบสุ่มตามธรรมชาติ)
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-white/75 mb-1">
                ชื่อตัวละคร (ไม่บังคับ)
              </label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="เว้นว่างเพื่อสุ่มชื่อตามโลก"
                className="w-full rounded-xl bg-black/35 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#27E5FF]"
              />
            </div>

            <div>
              <label className="block text-xs text-white/75 mb-1">เพศตัวละคร</label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'random', label: 'สุ่ม' },
                    { id: 'male', label: 'ชาย' },
                    { id: 'female', label: 'หญิง' }
                  ] as const
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGender(g.id)}
                    className={`py-2 rounded-xl text-xs font-bold border ${
                      gender === g.id
                        ? 'bg-[#27E5FF] text-[#071326] border-[#27E5FF]'
                        : 'bg-black/30 text-white/75 border-white/15'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs text-white/75 mb-1">
                รหัสชะตาโลก (World Seed - ไม่บังคับ)
              </label>
              <input
                type="text"
                value={seedInput}
                onChange={(e) => setSeedInput(e.target.value)}
                placeholder="ตัวเลข เช่น 888999"
                className="w-full rounded-xl bg-black/35 border border-white/15 px-3 py-2 text-xs font-mono-num text-white focus:outline-none focus:border-[#27E5FF]"
              />
            </div>
          </div>
        </div>

        {/* Confirm Start Button */}
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancelToSlots}
            className="min-h-[46px] px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-white/10 text-white"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            disabled={isGenerating}
            onClick={() => {
              if (isGenerating) return;
              localRunTokenRef.current += 1;
              hasCommittedRef.current = false;
              setStepIndex(0);
              setIsGenerating(true);
            }}
            className={`min-h-[48px] px-6 py-2.5 rounded-xl font-extrabold text-sm sm:text-base shadow-xl transition-all disabled:opacity-50 ${
              selectedWorld === 'isekai'
                ? 'bg-gradient-to-r from-[#7549F8] to-[#FFC857] text-[#140B2E]'
                : 'bg-gradient-to-r from-[#3578FF] to-[#27E5FF] text-[#061228]'
            }`}
          >
            🌟 กำเนิดชีวิตใหม่ใน SAVE SLOT 0{targetSlotId}
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 4. COMPLETE SETTINGS MODAL / SCREEN (Sections 17 & 31)
// ============================================================================
interface SettingsModalProps {
  settings: GlobalGameSettings;
  onUpdateSettings: (next: GlobalGameSettings) => void;
  onResetSettings: () => void;
  onOpenManageSlots: () => void;
  onClearLegacyArchive: () => void;
  onResetAllGameData: () => void;
  onOpenFTUETutorial?: () => void;
  onOpenDeveloperQA?: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onResetSettings,
  onOpenManageSlots,
  onClearLegacyArchive,
  onResetAllGameData,
  onOpenFTUETutorial,
  onOpenDeveloperQA,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<
    'gameplay' | 'display' | 'language' | 'data'
  >('gameplay');
  const [confirmClearArchive, setConfirmClearArchive] = useState(false);
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  const updateField = <K extends keyof GlobalGameSettings>(
    key: K,
    value: GlobalGameSettings[K]
  ) => {
    onUpdateSettings({
      ...settings,
      [key]: value
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-[#0E1838] border border-white/15 text-[#F0F7FF] shadow-2xl flex flex-col max-h-[90dvh] overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between bg-[#13214B]">
          <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
            <span>⚙️</span>
            <span>ตั้งค่าระบบเกม (Game Settings)</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] px-3 py-1 rounded-xl font-bold text-xs bg-white/10 hover:bg-white/15 text-white"
          >
            ✕ ปิด
          </button>
        </div>

        {/* Category Tabs */}
        <div className="px-4 pt-2.5 border-b border-white/10 flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-[#0B132C]">
          {(
            [
              { id: 'gameplay', label: '1. การเล่น (Gameplay)' },
              { id: 'display', label: '2. การแสดงผล (Display)' },
              { id: 'language', label: '3. ภาษา (Language)' },
              { id: 'data', label: '4. จัดการข้อมูล (Data)' }
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-t-xl font-bold text-xs whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-[#17285C] text-[#27E5FF] border-t border-x border-[#27E5FF]/40'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs sm:text-sm">
          {activeTab === 'gameplay' && (
            <div className="space-y-4">
              {/* Phase 10 Difficulty Mode Selector */}
              <div className="bg-black/25 rounded-xl p-3.5 border border-white/10 space-y-2">
                <div className="font-bold text-white">
                  ระดับความยากของเกม (Difficulty Mode — ปรับเปลี่ยนได้ตลอดเวลา)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(
                    [
                      {
                        id: 'RELAXED',
                        label: 'ผ่อนคลาย (เน้นเนื้อเรื่อง)',
                        desc: 'ทรัพยากรสูงขึ้น ฟื้นตัวไวขึ้น'
                      },
                      {
                        id: 'NORMAL',
                        label: 'สมดุลมาตรฐาน (แนะนำ)',
                        desc: 'สมดุลเศรษฐกิจและความเสี่ยงมาตรฐาน'
                      },
                      {
                        id: 'CHALLENGING',
                        label: 'ท้าทาย (เข้มข้น)',
                        desc: 'ค่าครองชีพและการแข่งขันสูงขึ้น'
                      }
                    ] as const
                  ).map((d) => {
                    const activeDiff = settings.difficultyMode || 'NORMAL';
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => updateField('difficultyMode', d.id)}
                        className={`p-2.5 rounded-xl text-left border transition cursor-pointer ${
                          activeDiff === d.id
                            ? 'bg-[#27E5FF]/20 text-white border-[#27E5FF]'
                            : 'bg-white/5 text-white/80 border-white/15 hover:bg-white/10'
                        }`}
                      >
                        <div className="font-bold text-xs">{d.label}</div>
                        <div className="text-[11px] text-white/65 mt-0.5">{d.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Default Auto Speed */}
              <div className="bg-black/25 rounded-xl p-3.5 border border-white/10 space-y-2">
                <div className="font-bold text-white">
                  ความเร็วเล่นอัตโนมัติเริ่มต้น (Default Auto Play Speed)
                </div>
                <div className="grid grid-cols-6 gap-1.5">
                  {([1, 2, 4, 6, 8, 10] as SpeedMultiplier[]).map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => updateField('defaultSpeed', spd)}
                      className={`py-2 rounded-xl font-mono-num font-bold text-xs border ${
                        settings.defaultSpeed === spd
                          ? 'bg-[#27E5FF] text-[#071226] border-[#27E5FF]'
                          : 'bg-white/5 text-white/80 border-white/15'
                      }`}
                    >
                      x{spd}
                    </button>
                  ))}
                </div>
              </div>

              {/* Auto Start on New Life */}
              <label className="flex items-center justify-between gap-3 bg-black/25 rounded-xl p-3.5 border border-white/10 cursor-pointer">
                <div>
                  <div className="font-bold text-white">
                    เริ่มเวลาอัตโนมัติเมื่อเข้าชีวิตใหม่
                  </div>
                  <div className="text-xs text-white/65">
                    หากปิด ระบบจะรอให้ผู้เล่นกดปุ่ม Play หรือ +1 เดือนเองเมื่อเริ่มชีวิตใหม่
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.autoStartOnNewLife}
                  onChange={(e) => updateField('autoStartOnNewLife', e.target.checked)}
                  className="w-5 h-5 accent-[#27E5FF]"
                />
              </label>

              {/* Auto Save Enabled & Interval */}
              <div className="bg-black/25 rounded-xl p-3.5 border border-white/10 space-y-3">
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <div>
                    <div className="font-bold text-white">
                      บันทึกเกมอัตโนมัติ (Auto Save)
                    </div>
                    <div className="text-xs text-white/65">
                      บันทึกลงในช่องเซฟปัจจุบันอัตโนมัติตามรอบเดือนและเมื่อเกิดเหตุการณ์สำคัญ
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.autoSaveEnabled}
                    onChange={(e) => updateField('autoSaveEnabled', e.target.checked)}
                    className="w-5 h-5 accent-[#27E5FF]"
                  />
                </label>

                {settings.autoSaveEnabled && (
                  <div className="pt-2 border-t border-white/10 space-y-1.5">
                    <div className="text-xs font-semibold text-[#9EC5FF]">
                      ความถี่ในการบันทึกอัตโนมัติ (Auto Save Interval)
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {([1, 3, 6, 12] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => updateField('autoSaveIntervalMonths', m)}
                          className={`py-1.5 rounded-xl font-bold text-xs border ${
                            settings.autoSaveIntervalMonths === m
                              ? 'bg-[#37D9A0] text-[#061524] border-[#37D9A0]'
                              : 'bg-white/5 text-white/80 border-white/15'
                          }`}
                        >
                          ทุก {m} เดือน
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Auto Scroll Life Log */}
              <label className="flex items-center justify-between gap-3 bg-black/25 rounded-xl p-3.5 border border-white/10 cursor-pointer">
                <div>
                  <div className="font-bold text-white">
                    เลื่อนบันทึกชีวิตอัตโนมัติ (Auto-scroll Life Log)
                  </div>
                  <div className="text-xs text-white/65">
                    เลื่อนไปยังเหตุการณ์เดือนล่าสุดที่ด้านบนสุดของบันทึกชีวิตโดยอัตโนมัติ
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.autoScrollLifeLog}
                  onChange={(e) => updateField('autoScrollLifeLog', e.target.checked)}
                  className="w-5 h-5 accent-[#27E5FF]"
                />
              </label>

              {/* Show Beginner Tips */}
              <label className="flex items-center justify-between gap-3 bg-black/25 rounded-xl p-3.5 border border-white/10 cursor-pointer">
                <div>
                  <div className="font-bold text-white">
                    แสดงคำแนะนำผู้เล่นใหม่ (Beginner Tips)
                  </div>
                  <div className="text-xs text-white/65">
                    แสดงแถบคำแนะนำการเลือกกิจกรรมรายเดือนและการตัดสินใจในช่วงต้นชีวิต
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.showBeginnerTips}
                  onChange={(e) => updateField('showBeginnerTips', e.target.checked)}
                  className="w-5 h-5 accent-[#27E5FF]"
                />
              </label>
            </div>
          )}

          {activeTab === 'display' && (
            <div className="space-y-4">
              {/* Font Size */}
              <div className="bg-black/25 rounded-xl p-3.5 border border-white/10 space-y-2">
                <div className="font-bold text-white">
                  ขนาดตัวอักษร (Font Size — มีผลต่อบันทึกชีวิตและหน้าต่างเหตุการณ์ทันที)
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'small', label: 'เล็ก (Small)' },
                      { id: 'normal', label: 'ปกติ (Normal)' },
                      { id: 'large', label: 'ใหญ่ (Large)' }
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => updateField('fontSize', f.id)}
                      className={`py-2 rounded-xl font-bold text-xs border ${
                        settings.fontSize === f.id
                          ? 'bg-[#27E5FF] text-[#071226] border-[#27E5FF]'
                          : 'bg-white/5 text-white/80 border-white/15'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Theme Mode */}
              <div className="bg-black/25 rounded-xl p-3.5 border border-white/10 space-y-2">
                <div className="font-bold text-white">ธีมสีหน้าจอ (Theme Mode)</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'world_auto', label: 'ตามโลกที่เล่น (Auto)' },
                      { id: 'isekai', label: 'โทนแฟนตาซี (Isekai)' },
                      { id: 'hunter', label: 'โทนฮันเตอร์มืด (Hunter)' }
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => updateField('themeMode', t.id)}
                      className={`py-2 px-3 rounded-xl font-bold text-xs border ${
                        settings.themeMode === t.id
                          ? 'bg-[#7549F8] text-white border-[#FFC857]'
                          : 'bg-white/5 text-white/80 border-white/15'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Animations Enabled */}
              <label className="flex items-center justify-between gap-3 bg-black/25 rounded-xl p-3.5 border border-white/10 cursor-pointer">
                <div>
                  <div className="font-bold text-white">เปิดใช้งานแอนิเมชัน UI</div>
                  <div className="text-xs text-white/65">
                    แสดงเอฟเฟกต์การเปลี่ยนสถานะและแอนิเมชันหน้าต่างเหตุการณ์
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.animationsEnabled}
                  onChange={(e) => updateField('animationsEnabled', e.target.checked)}
                  className="w-5 h-5 accent-[#27E5FF]"
                />
              </label>

              {/* Reduced Motion */}
              <label className="flex items-center justify-between gap-3 bg-black/25 rounded-xl p-3.5 border border-white/10 cursor-pointer">
                <div>
                  <div className="font-bold text-white">
                    ลดเอฟเฟกต์เคลื่อนไหว (Reduced Motion)
                  </div>
                  <div className="text-xs text-white/65">
                    ลดการกะพริบและการเคลื่อนไหวต่อเนื่องเพื่อถนอมสายตาและประหยัดพลังงาน
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.reducedMotion}
                  onChange={(e) => updateField('reducedMotion', e.target.checked)}
                  className="w-5 h-5 accent-[#27E5FF]"
                />
              </label>

              {/* Hide Minor Log Details */}
              <label className="flex items-center justify-between gap-3 bg-black/25 rounded-xl p-3.5 border border-white/10 cursor-pointer">
                <div>
                  <div className="font-bold text-white">
                    ซ่อนบันทึกกิจกรรมรายเดือนทั่วไป (แสดงเฉพาะเหตุการณ์สำคัญ)
                  </div>
                  <div className="text-xs text-white/65">
                    กรองบรรทัดกิจกรรมประจำเดือนแบบย่อออก เพื่อให้เห็นเฉพาะ Event และการเปลี่ยนแปลงสำคัญ
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.hideMinorLogDetails}
                  onChange={(e) =>
                    updateField('hideMinorLogDetails', e.target.checked)
                  }
                  className="w-5 h-5 accent-[#27E5FF]"
                />
              </label>

              {/* Phase 10.4 Audio & Sound Controls */}
              <div className="bg-black/25 rounded-xl p-3.5 border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-white">ระบบเสียงและบรรยากาศ (Web Audio Sound & Ambience)</div>
                  <label className="flex items-center gap-2 text-xs cursor-pointer">
                    <span>ปิดเสียงทั้งหมด (Mute)</span>
                    <input
                      type="checkbox"
                      checked={Boolean(settings.muted)}
                      onChange={(e) => updateField('muted', e.target.checked)}
                      className="w-4 h-4 accent-[#27E5FF]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span>ระดับเสียงหลัก (Master)</span>
                      <span className="font-mono-num">{settings.masterVolume ?? 75}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={settings.masterVolume ?? 75}
                      onChange={(e) => updateField('masterVolume', Number(e.target.value))}
                      className="w-full accent-[#27E5FF]"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span>เสียงบรรยากาศ (Music)</span>
                      <span className="font-mono-num">{settings.musicVolume ?? 55}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={settings.musicVolume ?? 55}
                      onChange={(e) => updateField('musicVolume', Number(e.target.value))}
                      className="w-full accent-[#27E5FF]"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span>เอฟเฟกต์เสียง (SFX)</span>
                      <span className="font-mono-num">{settings.sfxVolume ?? 80}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={settings.sfxVolume ?? 80}
                      onChange={(e) => updateField('sfxVolume', Number(e.target.value))}
                      className="w-full accent-[#27E5FF]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'language' && (
            <div className="bg-black/25 rounded-xl p-4 border border-white/10 space-y-2">
              <div className="font-bold text-white">ภาษาของเกม (Game Language)</div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#27E5FF]/15 border border-[#27E5FF]/40">
                <span className="font-extrabold text-[#8CEFFF]">
                  🇹🇭 ภาษาไทย (Thai — ค่าเริ่มต้น)
                </span>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#37D9A0]/20 text-[#59F3BC]">
                  ใช้งานอยู่
                </span>
              </div>
              <p className="text-xs text-white/65 pt-1">
                เนื้อหา เหตุการณ์ ตัวละคร ระบบสกิล และประวัติศาสตร์โลกทั้งหมดในเวอร์ชันนี้รองรับภาษาไทยสมบูรณ์ 100%
              </p>
            </div>
          )}

          {activeTab === 'data' && (
            <div className="space-y-3.5">
              <div className="bg-black/25 rounded-xl p-3.5 border border-white/10 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-white">จัดการช่องเซฟ (Save Slots 01 - 03)</div>
                  <div className="text-xs text-white/65">
                    ส่งออกเซฟ นำเข้าเซฟ หรือลบเซฟรายช่อง
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenManageSlots();
                  }}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl font-bold text-xs bg-[#27E5FF] text-[#071226] shrink-0"
                >
                  เปิดหน้าช่องเซฟ
                </button>
              </div>

              <div className="bg-black/25 rounded-xl p-3.5 border border-white/10 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-white">รีเซ็ตการตั้งค่าเป็นค่าเริ่มต้น</div>
                  <div className="text-xs text-white/65">
                    คืนค่าการตั้งค่าการเล่นและการแสดงผลทั้งหมดโดยไม่กระทบไฟล์เซฟ
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onResetSettings}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl font-bold text-xs bg-white/10 hover:bg-white/15 text-white border border-white/15 shrink-0"
                >
                  คืนค่าเริ่มต้น
                </button>
              </div>

              <div className="bg-black/25 rounded-xl p-3.5 border border-amber-500/30 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-amber-300">
                      ล้างประวัติชีวิตที่ผ่านมา (Legacy Archive)
                    </div>
                    <div className="text-xs text-white/65">
                      ลบเฉพาะบันทึกชีวิตที่จบไปแล้วในหอจดหมายเหตุ (ไม่กระทบช่องเซฟ 1-3)
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmClearArchive(true)}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl font-bold text-xs bg-amber-500/20 text-amber-200 border border-amber-500/40 shrink-0"
                  >
                    ล้างประวัติชีวิต
                  </button>
                </div>
                {confirmClearArchive && (
                  <div className="p-2.5 rounded-lg bg-amber-950/60 border border-amber-400/40 flex items-center justify-between gap-2">
                    <span className="text-xs text-amber-200">
                      ยืนยันการล้างประวัติชีวิตที่ผ่านมาทั้งหมดหรือไม่?
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmClearArchive(false)}
                        className="px-2.5 py-1 rounded bg-white/10 text-xs"
                      >
                        ยกเลิก
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClearLegacyArchive();
                          setConfirmClearArchive(false);
                        }}
                        className="px-2.5 py-1 rounded bg-amber-400 text-[#091226] font-bold text-xs"
                      >
                        ยืนยันล้าง
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-rose-950/30 rounded-xl p-3.5 border border-rose-500/40 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-rose-300">
                      ล้างข้อมูลเกมทั้งหมด (Reset All Game Data)
                    </div>
                    <div className="text-xs text-white/65">
                      ลบช่องเซฟทั้ง 3 ช่อง ประวัติชีวิตที่ผ่านมา และคืนค่าตั้งค่าเริ่มต้นทั้งหมด
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmResetAll(true)}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl font-bold text-xs bg-rose-600 text-white shrink-0"
                  >
                    ล้างข้อมูลทั้งหมด
                  </button>
                </div>
                {confirmResetAll && (
                  <div className="p-2.5 rounded-lg bg-rose-950/80 border border-rose-400/50 flex items-center justify-between gap-2">
                    <span className="text-xs text-rose-200">
                      คำเตือน: เซฟทั้ง 3 ช่องและประวัติทั้งหมดจะถูกลบถาวร ยืนยันหรือไม่?
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmResetAll(false)}
                        className="px-2.5 py-1 rounded bg-white/10 text-xs"
                      >
                        ยกเลิก
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onResetAllGameData();
                          setConfirmResetAll(false);
                          onClose();
                        }}
                        className="px-2.5 py-1 rounded bg-rose-500 text-white font-bold text-xs"
                      >
                        ยืนยันลบทั้งหมด
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-white/10 bg-[#0A1128] flex items-center justify-between text-xs text-white/65">
          <span>การตั้งค่าทั้งหมดจะถูกบันทึกอัตโนมัติทันที</span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] px-4 py-1.5 rounded-xl font-bold bg-[#27E5FF] text-[#071226]"
          >
            เสร็จสิ้น
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 5. IN-GAME PAUSE MENU MODAL (Section 20)
// ============================================================================
interface InGamePauseMenuModalProps {
  state: GameState;
  activeSlotId: SaveSlotId;
  onResume: () => void;
  onManualSave: () => void;
  onOpenSettings: () => void;
  onOpenHowToPlay: () => void;
  onOpenFeedback: () => void;
  onSaveAndReturnMainMenu: () => void;
}

export const InGamePauseMenuModal: React.FC<InGamePauseMenuModalProps> = ({
  state,
  activeSlotId,
  onResume,
  onManualSave,
  onOpenSettings,
  onOpenHowToPlay,
  onOpenFeedback,
  onSaveAndReturnMainMenu
}) => {
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const years = Math.floor(state.character.ageMonths / 12);
  const months = state.character.ageMonths % 12;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-2xl bg-[#0F1B3D] border border-[#27E5FF]/40 text-white p-5 space-y-4 shadow-2xl">
        <div className="text-center space-y-1 border-b border-white/10 pb-3">
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#27E5FF]/20 text-[#8CEFFF]">
            SAVE SLOT 0{activeSlotId} • หยุดเวลาชั่วคราว
          </span>
          <h3 className="text-lg font-extrabold text-white">เมนูหยุดเกม (Pause Menu)</h3>
          <p className="text-xs text-[#9EC5FF]">
            {state.character.name} • อายุ {years} ปี {months} เดือน • Rank{' '}
            {state.character.rank}
          </p>
        </div>

        {saveNotice && (
          <div className="p-2.5 rounded-xl bg-[#37D9A0]/20 border border-[#37D9A0]/50 text-xs text-[#69F5C2] text-center font-bold">
            {saveNotice}
          </div>
        )}

        <div className="space-y-2">
          <button
            type="button"
            onClick={onResume}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-xl font-extrabold text-sm bg-gradient-to-r from-[#37D9A0] to-[#27E5FF] text-[#071226] shadow-md"
          >
            ▶ เล่นต่อ (Resume Game)
          </button>

          <button
            type="button"
            onClick={() => {
              onManualSave();
              setSaveNotice(`บันทึกข้อมูลลงใน SAVE SLOT 0${activeSlotId} เรียบร้อยแล้ว`);
            }}
            className="w-full min-h-[44px] px-4 py-2 rounded-xl font-bold text-xs sm:text-sm bg-white/10 hover:bg-white/15 text-white border border-white/15"
          >
            💾 บันทึกเกม (Save to Slot 0{activeSlotId})
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="w-full min-h-[44px] px-4 py-2 rounded-xl font-bold text-xs sm:text-sm bg-white/10 hover:bg-white/15 text-white border border-white/15"
          >
            ⚙️ ตั้งค่า (Settings)
          </button>

          <button
            type="button"
            onClick={onOpenHowToPlay}
            className="w-full min-h-[44px] px-4 py-2 rounded-xl font-bold text-xs sm:text-sm bg-white/10 hover:bg-white/15 text-white border border-white/15"
          >
            📘 วิธีเล่น (How to Play)
          </button>

          <button
            type="button"
            onClick={onOpenFeedback}
            className="w-full min-h-[44px] px-4 py-2 rounded-xl font-bold text-xs sm:text-sm bg-white/10 hover:bg-white/15 text-white border border-white/15"
          >
            🛠️ แจ้งปัญหาและเสนอแนะ
          </button>

          <button
            type="button"
            onClick={onSaveAndReturnMainMenu}
            className="w-full min-h-[44px] px-4 py-2 rounded-xl font-bold text-xs sm:text-sm bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-400/40 mt-2"
          >
            🏠 บันทึกและกลับหน้าแรก (Main Menu)
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 6. LEGACY ARCHIVE SCREEN / MODAL (Section 22)
// ============================================================================
interface LegacyArchiveModalProps {
  onClose: () => void;
}

export const LegacyArchiveModal: React.FC<LegacyArchiveModalProps> = ({
  onClose
}) => {
  const [worldFilter, setWorldFilter] = useState<'all' | WorldType>('all');
  const [sortBy, setSortBy] = useState<
    'latest' | 'oldest_age' | 'highest_wealth' | 'highest_rank'
  >('latest');
  const [selectedRecord, setSelectedRecord] =
    useState<LegacyArchiveRecord | null>(null);

  const records = Phase88SaveAndSettingsEngine.filterAndSortLegacyArchive(
    worldFilter,
    sortBy
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-3xl rounded-2xl bg-[#0D1736] border border-white/15 text-[#F0F7FF] shadow-2xl flex flex-col max-h-[92dvh] overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-white/10 bg-[#13224E] flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
              <span>🏛️</span>
              <span>หอจดหมายเหตุบันทึกชีวิตที่ผ่านมา (Legacy Archive)</span>
            </h2>
            <p className="text-xs text-[#9EC5FF]">
              จารึกทุกชีวิตที่เดินทางจนถึงวาระสุดท้ายจากทั้งสองโลก ({records.length} รายการ)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl font-bold text-xs bg-white/10 hover:bg-white/15 text-white"
          >
            ✕ ปิด
          </button>
        </div>

        {/* Filter & Sort Controls */}
        <div className="px-4 py-2.5 border-b border-white/10 bg-[#0A1229] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-white/65 font-semibold">กรองตามโลก:</span>
            {(
              [
                { id: 'all', label: 'ทั้งหมด' },
                { id: 'isekai', label: '✦ Isekai' },
                { id: 'hunter', label: '💠 Hunter' }
              ] as const
            ).map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => setWorldFilter(w.id)}
                className={`px-2.5 py-1 rounded-lg font-bold ${
                  worldFilter === w.id
                    ? 'bg-[#27E5FF] text-[#071226]'
                    : 'bg-white/10 text-white/75'
                }`}
              >
                {w.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-white/65 font-semibold">เรียงตาม:</span>
            {(
              [
                { id: 'latest', label: 'ล่าสุด' },
                { id: 'oldest_age', label: 'อายุยืนที่สุด' },
                { id: 'highest_wealth', label: 'มั่งคั่งสูงสุด' },
                { id: 'highest_rank', label: 'Rank สูงสุด' }
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSortBy(s.id)}
                className={`px-2.5 py-1 rounded-lg font-bold ${
                  sortBy === s.id
                    ? 'bg-[#7549F8] text-white'
                    : 'bg-white/10 text-white/75'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {records.length === 0 ? (
            <div className="py-16 text-center text-white/60 space-y-2">
              <div className="text-3xl">📜</div>
              <div className="font-bold text-sm">ยังไม่มีบันทึกชีวิตที่จบลงในหมวดนี้</div>
              <div className="text-xs">
                เมื่อตัวละครของคุณเดินทางจนถึงวาระสุดท้ายของชีวิต ประวัติจะถูกจารึกไว้ที่นี่โดยอัตโนมัติ
              </div>
            </div>
          ) : (
            records.map((rec) => {
              const isIsekai = rec.worldType === 'isekai';
              return (
                <div
                  key={rec.archiveId}
                  className={`rounded-2xl border p-4 space-y-2.5 ${
                    isIsekai
                      ? 'bg-[#1D123E]/85 border-[#7549F8]/45'
                      : 'bg-[#0F214A]/85 border-[#27E5FF]/40'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-extrabold text-white">
                        {rec.characterName}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded bg-white/10 text-[#9EEFFF]">
                        อายุขัย {rec.finalAgeYears} ปี {rec.finalAgeMonths} เดือน
                      </span>
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#FFC857]/20 text-[#FFD984]">
                        Rank {rec.highestRank}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-white/75">
                      {isIsekai ? '✦ โลกแฟนตาซี (Isekai)' : '💠 โลกฮันเตอร์ (Hunter)'}
                    </span>
                  </div>

                  <div className="text-xs text-white/85 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    <div>
                      สายอาชีพหลัก: <strong>{rec.careerName}</strong> ({rec.race})
                    </div>
                    <div>
                      พลัง: <strong className="text-[#9EEFFF]">{rec.powerStatus}</strong>
                    </div>
                    <div>
                      ทรัพย์สินสุทธิเมื่อสิ้นอายุขัย:{' '}
                      <strong className="font-mono-num text-[#64F5C1]">
                        {rec.netWorthAtDeath.toLocaleString()} {rec.currencyName}
                      </strong>
                    </div>
                    <div>
                      สาเหตุการเสียชีวิต: <span className="text-rose-200">{rec.deathCause}</span>
                    </div>
                  </div>

                  <div className="text-xs italic text-[#D5E4FF] bg-black/25 p-2.5 rounded-xl border border-white/10">
                    “{rec.epitaph}”
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-white/50">
                      บันทึกเมื่อ: {formatThaiDateTime(rec.completedAt)} • Seed #{rec.worldSeed}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedRecord(rec)}
                      className="px-3.5 py-1.5 rounded-xl font-bold text-xs bg-white/15 hover:bg-white/25 text-white"
                    >
                      📖 อ่านชีวประวัติฉบับเต็ม
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Full Biography Sub-Modal */}
        {selectedRecord && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <div className="w-full max-w-xl rounded-2xl bg-[#101C42] border border-[#27E5FF]/50 p-5 space-y-4 max-h-[88dvh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-white">
                    📜 จารึกชีวประวัติ: {selectedRecord.characterName}
                  </h3>
                  <p className="text-xs text-[#9EC5FF]">
                    {selectedRecord.worldType === 'isekai'
                      ? 'โลกต่างมิติแฟนตาซี (Isekai)'
                      : 'โลกฮันเตอร์ยุคใหม่ (Hunter)'}{' '}
                    • อายุขัย {selectedRecord.finalAgeYears} ปี{' '}
                    {selectedRecord.finalAgeMonths} เดือน
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRecord(null)}
                  className="px-3 py-1 rounded-lg bg-white/10 text-xs font-bold"
                >
                  ✕ ปิด
                </button>
              </div>

              {selectedRecord.previousLifeSummary && (
                <div className="bg-[#23144D]/70 border border-[#7549F8]/50 rounded-xl p-3 text-xs space-y-1">
                  <div className="font-bold text-[#FFE08C]">
                    ✦ บันทึกชาติก่อน (Previous Life Before Reincarnation)
                  </div>
                  <div>
                    ชื่อเดิม: <strong>{selectedRecord.previousLifeSummary.name}</strong> (
                    {selectedRecord.previousLifeSummary.occupation} • อายุ{' '}
                    {selectedRecord.previousLifeSummary.ageAtDeathYears} ปี)
                  </div>
                  <div>
                    เหตุการณ์สิ้นสุดชาติก่อน:{' '}
                    {selectedRecord.previousLifeSummary.deathScenarioTitle}
                  </div>
                  <div>
                    ความปรารถนาที่ค้างคา: “
                    {selectedRecord.previousLifeSummary.unresolvedWish}”
                  </div>
                </div>
              )}

              <div className="space-y-2 text-xs">
                <div className="bg-black/30 rounded-xl p-3 border border-white/10 space-y-1">
                  <div>
                    <strong>เส้นทางอาชีพ:</strong>{' '}
                    {selectedRecord.careerHistory.join(' → ') || selectedRecord.careerName}
                  </div>
                  <div>
                    <strong>Rank สูงสุด:</strong> Rank {selectedRecord.highestRank}
                  </div>
                  <div>
                    <strong>พลัง/พรสวรรค์:</strong> {selectedRecord.powerStatus}
                  </div>
                  <div>
                    <strong>สาเหตุการเสียชีวิต:</strong> {selectedRecord.deathCause}
                  </div>
                </div>

                {selectedRecord.achievements.length > 0 && (
                  <div className="bg-black/30 rounded-xl p-3 border border-white/10 space-y-1">
                    <div className="font-bold text-[#59F3BC]">
                      🏆 ความสำเร็จสำคัญในชีวิต
                    </div>
                    <ul className="list-disc list-inside space-y-0.5 text-white/85">
                      {selectedRecord.achievements.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedRecord.notableRelationships.length > 0 && (
                  <div className="bg-black/30 rounded-xl p-3 border border-white/10 space-y-1">
                    <div className="font-bold text-pink-300">
                      🤝 บุคคลสำคัญในความทรงจำ
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {selectedRecord.notableRelationships.map((rel, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-lg bg-white/10 text-white/90"
                        >
                          {rel.name} ({rel.role})
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedRecord.fullSummary.lifeTitle && (
                  <div className="bg-amber-500/15 border border-amber-400/40 rounded-xl p-3 text-xs">
                    <div className="font-bold text-amber-300">
                      ✨ ฉายาแห่งชีวิต: {selectedRecord.fullSummary.lifeTitle}
                    </div>
                  </div>
                )}

                {selectedRecord.fullSummary.lifeTimelineStages &&
                  selectedRecord.fullSummary.lifeTimelineStages.length > 0 && (
                    <div className="bg-black/30 rounded-xl p-3 border border-white/10 space-y-2">
                      <div className="font-bold text-[#FFE08C]">
                        ⏳ ลำดับช่วงวัยตลอดชีวิต (6-Stage Life Timeline)
                      </div>
                      <div className="space-y-1.5">
                        {selectedRecord.fullSummary.lifeTimelineStages
                          .filter((s) => s.reached)
                          .map((stage) => (
                            <div
                              key={stage.stageKey}
                              className="p-2 rounded-lg bg-white/5 border border-white/10"
                            >
                              <div className="font-bold text-amber-300">
                                {stage.stageLabelThai}
                              </div>
                              <div className="text-white/85">{stage.headlineSummary}</div>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                {selectedRecord.fullSummary.phase6Summary?.narrativeBiography && (
                  <div className="bg-black/30 rounded-xl p-3 border border-white/10 space-y-1 leading-relaxed">
                    <div className="font-bold text-[#9EEFFF]">📖 บทสรุปเรื่องราวชีวิต</div>
                    <p>{selectedRecord.fullSummary.phase6Summary.narrativeBiography}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 7. HOW TO PLAY MODAL (Section 23 — 6 Thai Guide Sections)
// ============================================================================
export const HowToPlayModal: React.FC<{
  onClose: () => void;
  onOpenFTUETutorial?: () => void;
}> = ({ onClose, onOpenFTUETutorial }) => {
  const sections = [
    {
      title: '1. ภาพรวมของเกม (One Life, Two Worlds)',
      icon: '🌀',
      body: 'เกมจำลองชีวิต Text-Based RPG แบบ 1 เทิร์น = 1 เดือน (แสดงเดือนที่ 1 ถึง 12 ของทุกปี) คุณมีเพียงชีวิตเดียวต่อหนึ่งการเดินทาง เมื่อเสียชีวิตแล้วจะไม่สามารถโหลดกลับมาเล่นต่อในร่างเดิมได้ แต่เรื่องราวจะถูกจารึกไว้ในหอจดหมายเหตุตลอดกาล'
    },
    {
      title: '2. ความแตกต่างของทั้ง 2 โลก (Isekai vs Hunter)',
      icon: '⚔️',
      body: '• โลกต่างมิติแฟนตาซี (Isekai): เริ่มจากบทนำการเสียชีวิตในชาติก่อน สุ่มเผ่าพันธุ์ วงศ์ตระกูล และอาจได้รับพรจากทวยเทพ (Blessing) หรือไร้พรเพื่อฝึกฝนเวทมนตร์และดาบด้วยตนเอง\n• โลกฮันเตอร์ยุคใหม่ (Hunter): เติบโตในมหานครยุคใหม่ที่มีรอยแยกมิติ (Gate) ลุ้นการตื่นพลัง (Awakening) หรือใช้ชีวิตเป็นพลเรือน นักวิจัย นักธุรกิจ หรือฮันเตอร์ระดับแนวหน้า'
    },
    {
      title: '3. การเดินเวลาและกิจกรรมรายเดือน (Time & Monthly Focus)',
      icon: '⏱️',
      body: 'เลือกโฟกัสประจำเดือนที่แถบด้านล่าง (เช่น ฝึกฝน, เรียน/วิจัย, ทำงาน, เข้าสังคม, สำรวจดันเจี้ยน/เกต, พักผ่อน) จากนั้นกด "+1 เดือน" เพื่อเดินเวลาทีละเดือน หรือกด "Play (x1 - x10)" เพื่อให้เวลาเดินอัตโนมัติและหยุดทันทีเมื่อมีเหตุการณ์สำคัญให้ตัดสินใจ'
    },
    {
      title: '4. พลัง อาชีพ สกิล และความสัมพันธ์กับ NPC',
      icon: '✨',
      body: 'ตัวละครไม่จำเป็นต้องตื่นพลังเสมอไป! แม้ไม่ตื่นพลังก็สามารถเรียนรู้สกิลสายสามัญ วิชาชีพ การค้า การทูต หรือยุทธวิธีได้มากกว่า 220 สกิล และทุกการกระทำของคุณส่งผลต่อชีวิต ความทรงจำ และชะตากรรมของประชากร NPC ที่มีตัวตนจริงในโลก'
    },
    {
      title: '5. ความเสี่ยง การบาดเจ็บ และความตายถาวร (Permadeath)',
      icon: '🛡️',
      body: 'การฝืนลงดันเจี้ยนหรือเกตที่ระดับสูงเกินไป หรือปล่อยให้พลังชีวิต (HP) และความเครียดวิกฤต อาจนำไปสู่การบาดเจ็บถาวรหรือเสียชีวิตได้ ควรเตรียมอุปกรณ์ สกิล และเพื่อนร่วมทีมให้พร้อมก่อนเผชิญหน้าวิกฤตระดับโลก'
    },
    {
      title: '6. ระบบ 3 ช่องเซฟ และการส่งออก/นำเข้าไฟล์',
      icon: '💾',
      body: 'เกมรองรับช่องเซฟแยกอิสระ 3 ช่อง (Save Slot 01 - 03) คุณสามารถเล่นชีวิตโลกแฟนตาซีในช่องที่ 1 และโลกฮันเตอร์ในช่องที่ 2 ไปพร้อมกันได้โดยข้อมูลไม่ปะปนกัน พร้อมระบบส่งออกไฟล์เซฟ (.json) เพื่อสำรองข้อมูลไว้ในเครื่องได้ทุกเมื่อ'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-[#0E1838] border border-white/15 text-[#F0F7FF] shadow-2xl flex flex-col max-h-[90dvh] overflow-hidden">
        <div className="px-4 py-3.5 border-b border-white/10 bg-[#13214B] flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
            <span>📘</span>
            <span>คู่มือและวิธีเล่น (How to Play)</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] px-3 py-1 rounded-xl font-bold text-xs bg-white/10 hover:bg-white/15 text-white"
          >
            ✕ ปิด
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {onOpenFTUETutorial && (
            <div className="rounded-xl bg-amber-500/15 border border-amber-400/40 p-3.5 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs sm:text-sm font-extrabold text-amber-300">
                  ✨ คำแนะนำผู้เล่นใหม่แบบทีละขั้นตอน (5-Step Interactive Guide)
                </div>
                <div className="text-xs text-white/80">
                  เปิดดูคำแนะนำวิธีเล่นพื้นฐาน 5 ขั้นตอนสำหรับผู้เริ่มต้นได้ทันที
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFTUETutorial();
                }}
                className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-xs shrink-0"
              >
                เปิดคำแนะนำ 5 ขั้นตอน
              </button>
            </div>
          )}

          {sections.map((sec) => (
            <div
              key={sec.title}
              className="rounded-xl bg-black/25 border border-white/10 p-3.5 space-y-1.5"
            >
              <h3 className="text-xs sm:text-sm font-extrabold text-[#8CEFFF] flex items-center gap-2">
                <span>{sec.icon}</span>
                <span>{sec.title}</span>
              </h3>
              <p className="text-xs text-white/85 whitespace-pre-line leading-relaxed">
                {sec.body}
              </p>
            </div>
          ))}
        </div>

        <div className="px-4 py-3 border-t border-white/10 bg-[#0A1128] text-right">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] px-5 py-1.5 rounded-xl font-bold text-xs bg-[#27E5FF] text-[#071226]"
          >
            เข้าใจแล้ว
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 8. FEEDBACK & BUG REPORT MODAL (Section 24 — Honest Offline Copy & Export)
// ============================================================================
interface FeedbackReportModalProps {
  activeState: GameState | null;
  activeSlotId: SaveSlotId | null;
  onClose: () => void;
}

export const FeedbackReportModal: React.FC<FeedbackReportModalProps> = ({
  activeState,
  activeSlotId,
  onClose
}) => {
  const [category, setCategory] = useState<FeedbackReportCategory>('BUG_REPORT');
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [stepsToReproduce, setStepsToReproduce] = useState<string>('');
  const [attachDiagnosticData, setAttachDiagnosticData] = useState<boolean>(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const payload = Phase88SaveAndSettingsEngine.buildFeedbackReportPayload({
    category,
    title,
    description,
    stepsToReproduce,
    attachDiagnosticData,
    activeState,
    activeSlotId
  });

  const formattedText =
    Phase88SaveAndSettingsEngine.formatFeedbackReportAsText(payload);

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(formattedText);
      setStatusMessage(
        '✓ คัดลอกรายงานไปยังคลิปบอร์ดเรียบร้อยแล้ว สามารถนำไปวางส่งให้นักพัฒนาได้ทันที'
      );
    } catch {
      setStatusMessage(
        'ไม่สามารถคัดลอกอัตโนมัติได้ กรุณากดปุ่ม "ส่งออกไฟล์รายงาน" ด้านล่างแทน'
      );
    }
  };

  const handleDownloadReport = (format: 'txt' | 'json') => {
    const content =
      format === 'json' ? JSON.stringify(payload, null, 2) : formattedText;
    const blob = new Blob([content], {
      type: format === 'json' ? 'application/json' : 'text/plain;charset=utf-8'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `oltw-feedback-${payload.reportId}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage(`✓ ส่งออกไฟล์รายงาน (.${format}) ลงในเครื่องของคุณเรียบร้อยแล้ว`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-[#0E1838] border border-white/15 text-[#F0F7FF] shadow-2xl flex flex-col max-h-[92dvh] overflow-hidden">
        <div className="px-4 py-3.5 border-b border-white/10 bg-[#13214B] flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
              <span>🛠️</span>
              <span>แจ้งปัญหาและเสนอแนะ (Feedback & Bug Report)</span>
            </h2>
            <p className="text-xs text-[#9EC5FF]">
              สร้างรายงานพร้อมข้อมูลวิเคราะห์ระบบ เพื่อคัดลอกหรือบันทึกเป็นไฟล์ส่งให้นักพัฒนา
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] px-3 py-1 rounded-xl font-bold text-xs bg-white/10 hover:bg-white/15 text-white"
          >
            ✕ ปิด
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
          {statusMessage && (
            <div className="p-3 rounded-xl bg-[#37D9A0]/20 border border-[#37D9A0]/50 text-[#69F5C2] font-bold">
              {statusMessage}
            </div>
          )}

          {/* Category */}
          <div className="space-y-1.5">
            <label className="font-bold text-white">หมวดหมู่รายงาน</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {(
                [
                  'GENERAL_BUG',
                  'NPC_AND_NAMES',
                  'EVENT_AND_CHOICES',
                  'POWER_AND_SKILLS',
                  'SAVE_SYSTEM',
                  'PERFORMANCE',
                  'THAI_LOCALIZATION',
                  'SUGGESTION'
                ] as FeedbackReportCategory[]
              ).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-2 rounded-xl text-left font-bold border ${
                    category === cat
                      ? 'bg-[#27E5FF] text-[#071226] border-[#27E5FF]'
                      : 'bg-black/30 text-white/80 border-white/15'
                  }`}
                >
                  {Phase88SaveAndSettingsEngine.getFeedbackCategoryThaiLabel(cat)}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block font-bold text-white mb-1">หัวข้อปัญหา / ข้อเสนอแนะ</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="ระบุหัวข้อสั้นๆ เช่น พบข้อความไม่ครบในเหตุการณ์..."
              className="w-full rounded-xl bg-black/35 border border-white/15 px-3 py-2 text-white focus:outline-none focus:border-[#27E5FF]"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block font-bold text-white mb-1">รายละเอียด</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="อธิบายสิ่งที่พบหรือแนวคิดที่คุณต้องการเสนอแนะ..."
              className="w-full rounded-xl bg-black/35 border border-white/15 p-2.5 text-white focus:outline-none focus:border-[#27E5FF]"
            />
          </div>

          {/* Steps */}
          <div>
            <label className="block font-bold text-white mb-1">
              ขั้นตอนก่อนเกิดปัญหา (ไม่บังคับ)
            </label>
            <textarea
              rows={2}
              value={stepsToReproduce}
              onChange={(e) => setStepsToReproduce(e.target.value)}
              placeholder="เช่น เลือกโลกฮันเตอร์ -> ฝึกฝนตอนอายุ 15 -> กดเลือกตัวเลือกที่ 2"
              className="w-full rounded-xl bg-black/35 border border-white/15 p-2.5 text-white focus:outline-none focus:border-[#27E5FF]"
            />
          </div>

          {/* Diagnostic Toggle & Preview */}
          <div className="bg-black/30 rounded-xl p-3 border border-white/10 space-y-2">
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span className="font-bold text-[#8CEFFF]">
                แนบข้อมูลสถานะเกมปัจจุบันสำหรับนักพัฒนา (Diagnostic Snapshot)
              </span>
              <input
                type="checkbox"
                checked={attachDiagnosticData}
                onChange={(e) => setAttachDiagnosticData(e.target.checked)}
                className="w-4 h-4 accent-[#27E5FF]"
              />
            </label>

            {attachDiagnosticData && payload.diagnostics && (
              <div className="text-[11px] font-mono-num text-white/75 bg-black/40 p-2.5 rounded-lg border border-white/10 space-y-0.5">
                <div>
                  Version: {payload.diagnostics.gameVersion} • Slot:{' '}
                  {payload.diagnostics.slotId
                    ? `0${payload.diagnostics.slotId}`
                    : 'None'}{' '}
                  • World: {payload.diagnostics.worldType || '-'}
                </div>
                <div>
                  Age:{' '}
                  {payload.diagnostics.ageYears !== null
                    ? `${payload.diagnostics.ageYears}y ${payload.diagnostics.ageMonths}m`
                    : '-'}{' '}
                  • Career: {payload.diagnostics.careerName || '-'} • Rank:{' '}
                  {payload.diagnostics.rank || '-'}
                </div>
                <div>
                  Active Event: {payload.diagnostics.activeEventId || 'None'} • Seed:{' '}
                  {payload.diagnostics.worldSeed ?? '-'}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Honest Offline Action Buttons */}
        <div className="px-4 py-3 border-t border-white/10 bg-[#0A1128] flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleCopyReport}
            className="min-h-[40px] px-4 py-2 rounded-xl font-extrabold text-xs bg-gradient-to-r from-[#37D9A0] to-[#27E5FF] text-[#071226]"
          >
            📋 คัดลอกรายงาน (Copy to Clipboard)
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleDownloadReport('txt')}
              className="min-h-[40px] px-3.5 py-2 rounded-xl font-bold text-xs bg-white/10 hover:bg-white/15 text-white border border-white/15"
            >
              📄 ส่งออกไฟล์ .TXT
            </button>
            <button
              type="button"
              onClick={() => handleDownloadReport('json')}
              className="min-h-[40px] px-3.5 py-2 rounded-xl font-bold text-xs bg-white/10 hover:bg-white/15 text-white border border-white/15"
            >
              📦 ส่งออกไฟล์ .JSON
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 9. ABOUT GAME MODAL (Section 25)
// ============================================================================
export const AboutGameModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-xl rounded-2xl bg-[#0E1838] border border-white/15 text-[#F0F7FF] shadow-2xl flex flex-col max-h-[90dvh] overflow-hidden">
        <div className="px-4 py-3.5 border-b border-white/10 bg-[#13214B] flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
            <span>ℹ️</span>
            <span>เกี่ยวกับเกม (About Game)</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] px-3 py-1 rounded-xl font-bold text-xs bg-white/10 hover:bg-white/15 text-white"
          >
            ✕ ปิด
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          <div className="text-center space-y-1 bg-black/30 rounded-xl p-4 border border-white/10">
            <h3 className="text-base sm:text-lg font-extrabold bg-gradient-to-r from-[#FFE08C] via-white to-[#27E5FF] bg-clip-text text-transparent">
              ONE LIFE, TWO WORLDS — ชีวิตเดียว สองโลก
            </h3>
            <p className="text-white/80">
              Text-Based Fantasy & Modern Hunter Life Simulation RPG
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2 font-mono-num text-[11px]">
              <span className="px-2.5 py-0.5 rounded bg-[#27E5FF]/20 text-[#8CEFFF]">
                Game Version: v{PHASE_88_GAME_VERSION}
              </span>
              <span className="px-2.5 py-0.5 rounded bg-[#27E5FF]/20 text-[#8CEFFF]">
                Engine v{ENGINE_VERSION} · Narrative v{NARRATIVE_VERSION}
              </span>
              <span className="px-2.5 py-0.5 rounded bg-[#7549F8]/25 text-[#E3D4FF]">
                Save Schema: v{PHASE_88_SAVE_SCHEMA_VERSION}
              </span>
              <span className="px-2.5 py-0.5 rounded bg-white/10 text-white/80">
                Content: {PHASE_88_CONTENT_VERSION}
              </span>
            </div>
          </div>

          <div className="bg-black/25 rounded-xl p-3.5 border border-white/10 space-y-1.5">
            <div className="font-bold text-[#8CEFFF]">สถาปัตยกรรมและจุดเด่นของระบบ</div>
            <ul className="list-disc list-inside space-y-1 text-white/85 leading-relaxed">
              <li>จำลองเวลาชีวิตแบบรายเดือน (เดือนที่ 1 – 12 ของทุกปี) พร้อม Auto Play x1 – x10</li>
              <li>ทำงานแบบ Deterministic 100% บนเบราว์เซอร์ (Zero Runtime AI API / เล่นออฟไลน์ได้สมบูรณ์)</li>
              <li>ระบบ World Genesis สร้างประชากร NPC ครอบครัว และสายสัมพันธ์ที่มีชีวิตจริงตั้งแต่เดือนแรก</li>
              <li>คลังสกิล 223 สกิล และคลังเหตุการณ์ชีวิตกว่า 800+ เหตุการณ์ครอบคลุมทั้งสองโลก</li>
              <li>ระบบจัดการเซฟ 3 ช่องแยกอิสระ (Save Slots 01-03) พร้อมระบบ Backup Recovery และหอจดหมายเหตุ</li>
            </ul>
          </div>

          <div className="bg-black/25 rounded-xl p-3.5 border border-white/10 space-y-1.5">
            <div className="font-bold text-[#FFE08C]">
              บันทึกการอัปเดต (Changelog — Phase 8.8)
            </div>
            <ul className="list-disc list-inside space-y-1 text-white/80">
              <li>
                <strong>Phase 8.8:</strong> เพิ่มหน้าแรก Main Menu 8 เมนูหลัก, ระบบเซฟ 3 ช่องแยกอิสระพร้อม Backup Recovery, หน้าตั้งค่าสมบูรณ์ 4 หมวด, เมนูหยุดเกม (Pause Menu), หอจดหมายเหตุกรอง/เรียงลำดับ และระบบแจ้งปัญหาแบบคัดลอก/ส่งออกไฟล์
              </li>
              <li>
                <strong>Phase 8.7:</strong> ปฏิรูประบบ Awakening State Machine 4 สถานะ, เพิ่มสกิลใหม่ 180 สกิล (รวม 223 สกิล) และเหตุการณ์สกิล 100 เหตุการณ์
              </li>
              <li>
                <strong>Phase 8.6:</strong> ระบบ World Genesis Engine สร้างประชากร NPC ต้นกำเนิดครอบครัว และผลลัพธ์ลูกโซ่ถาวร
              </li>
              <li>
                <strong>Phase 7.5 - 8.5:</strong> บทนำการเกิดใหม่ต่างโลก (Isekai Prologue), Adaptive Life Path Memory และระบบตรวจสอบความสมจริง 10 มิติ
              </li>
            </ul>
          </div>
        </div>

        <div className="px-4 py-3 border-t border-white/10 bg-[#0A1128] text-right">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] px-5 py-1.5 rounded-xl font-bold text-xs bg-[#27E5FF] text-[#071226]"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
};
