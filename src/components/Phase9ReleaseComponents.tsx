import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  Download,
  ExternalLink,
  HelpCircle,
  Play,
  RefreshCw,
  Share,
  ShieldCheck,
  Sparkles,
  WifiOff,
  X
} from 'lucide-react';
import {
  ContentCompletionAuditReport,
  DevQAFixturePresetId,
  GameAchievementRecord,
  GameState
} from '../types/game';
import {
  CONTENT_RELEASE_VERSION,
  GAME_RELEASE_VERSION,
  Phase9ReleaseEngine,
  SAVE_SCHEMA_VERSION
} from '../engine/Phase9ReleaseEngine';
import { TimeEngine } from '../engine/TimeEngine';
import { usePWAInstall } from '../hooks/usePWAInstall';

// ============================================================================
// 1. OFFLINE INDICATOR (pwa-integration skill & Section 26)
// ============================================================================
export const OfflineIndicator: React.FC = () => {
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div className="bg-amber-600/95 text-stone-950 px-3 py-1.5 text-center text-xs font-bold flex items-center justify-center gap-2 shadow-md z-50">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>โหมดออฟไลน์ (Offline Ready) — เล่นและบันทึกเซฟในเครื่องได้ตามปกติ 100%</span>
    </div>
  );
};

// ============================================================================
// 2. PWA INSTALL BUTTON & MODAL (pwa-integration skill & Section 26)
// ============================================================================
export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, isInIframe, promptInstall } = usePWAInstall();
  const [showModal, setShowModal] = useState(false);

  if (isInstalled) return null;

  const handleClick = () => {
    if (isInstallable) {
      promptInstall();
    } else {
      setShowModal(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          compact
            ? 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-950/80 hover:bg-indigo-900/80 border border-indigo-500/40 text-indigo-200 text-xs font-semibold transition cursor-pointer'
            : 'w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-950/70 hover:bg-indigo-900/80 border border-indigo-500/40 text-indigo-200 text-xs font-semibold transition cursor-pointer'
        }
      >
        <Download className="w-3.5 h-3.5 text-indigo-400" />
        <span>ติดตั้งแอปลงเครื่อง (Install App / เล่นออฟไลน์)</span>
      </button>

      {showModal && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-slate-900 border border-indigo-500/40 rounded-2xl p-5 max-w-sm w-full shadow-2xl text-stone-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-amber-300 flex items-center gap-2">
                <Download className="w-4 h-4 text-indigo-400" />
                ติดตั้ง ONE LIFE, TWO WORLDS
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isInIframe ? (
              <div className="space-y-3 text-xs text-stone-300 leading-relaxed">
                <p>
                  เบราว์เซอร์ไม่อนุญาตให้ติดตั้งเว็บแอปจากหน้าต่าง Preview โดยตรง กรุณาเปิดเกมในแท็บใหม่เพื่อติดตั้งลงหน้าจอโฮม:
                </p>
                <a
                  href={typeof window !== 'undefined' ? window.location.href : '/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 px-4 rounded-xl transition"
                >
                  <span>เปิดในแท็บใหม่ (Open in New Tab)</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ) : isIOS ? (
              <div className="space-y-2.5 text-xs text-stone-300 leading-relaxed">
                <p>วิธีติดตั้งลงบน iPhone หรือ iPad:</p>
                <ol className="list-decimal list-inside space-y-1.5 text-stone-300">
                  <li>
                    แตะปุ่มแชร์ (Share){' '}
                    <Share className="w-3.5 h-3.5 inline text-indigo-400" /> ในแถบเมนูของ Safari
                  </li>
                  <li>เลื่อนลงแล้วเลือก &ldquo;เพิ่มไปยังหน้าจอโฮม&rdquo; (Add to Home Screen)</li>
                  <li>แตะ &ldquo;เพิ่ม&rdquo; (Add) เพื่อเล่นแบบเต็มจอและออฟไลน์ได้ทันที</li>
                </ol>
              </div>
            ) : (
              <div className="space-y-2.5 text-xs text-stone-300 leading-relaxed">
                <p>วิธีติดตั้งแอปลงในอุปกรณ์ของคุณ:</p>
                <ol className="list-decimal list-inside space-y-1.5 text-stone-300">
                  <li>คลิกไอคอนติดตั้งในแถบที่อยู่ (Address Bar) ของเบราว์เซอร์ หรือเปิดเมนูเบราว์เซอร์</li>
                  <li>เลือก &ldquo;ติดตั้งแอป&rdquo; (Install App) หรือ &ldquo;เพิ่มไปยังหน้าจอหลัก&rdquo;</li>
                </ol>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="mt-4 w-full py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold transition cursor-pointer"
            >
              เข้าใจแล้ว
            </button>
          </div>
        </div>
      )}
    </>
  );
};

// ============================================================================
// 3. SAFE VERSION UPDATE PROMPT BANNER (Section 27)
// ============================================================================
export const SafePWAUpdateBanner: React.FC<{
  isSafeToReload: boolean;
  onBeforeReloadSave?: () => void;
}> = ({ isSafeToReload, onBeforeReloadSave }) => {
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    const handleControllerChange = () => {
      setUpdateAvailable(true);
    };
    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);
    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
    };
  }, []);

  if (!updateAvailable || !isSafeToReload) return null;

  const handleApplyUpdate = () => {
    if (onBeforeReloadSave) {
      onBeforeReloadSave();
    }
    window.location.reload();
  };

  return (
    <div className="bg-indigo-950/95 border-b border-indigo-500/40 px-3 py-2 flex items-center justify-between gap-2 text-xs text-indigo-100">
      <div className="flex items-center gap-2">
        <RefreshCw className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
        <span>พบอัปเดตเกมเวอร์ชันใหม่ (เซฟปัจจุบันของคุณปลอดภัย 100%)</span>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleApplyUpdate}
          className="px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-stone-950 font-bold transition cursor-pointer"
        >
          บันทึกและอัปเดต
        </button>
        <button
          type="button"
          onClick={() => setUpdateAvailable(false)}
          className="px-2 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 transition cursor-pointer"
        >
          ภายหลัง
        </button>
      </div>
    </div>
  );
};

// ============================================================================
// 4. 3-STEP NEW PLAYER ONBOARDING MODAL (Phase 1 UX Simplification)
// ============================================================================
const ONBOARDING_3_STEPS = [
  {
    stepNumber: 1,
    titleThai: 'เดินเวลาและเลือกโฟกัสประจำเดือน',
    subtitleThai: 'ควบคุมจังหวะชีวิตด้วยมือเดียวที่แถบด้านล่าง',
    explanationThai:
      'แตะปุ่ม "โฟกัส" เพื่อเลือกแนวทางในเดือนนั้น (ฝึกฝน, ทำงาน/ผจญภัย, เข้าสังคม หรือพักผ่อน) ระบบจะจำตัวเลือกไว้ต่อเนื่อง จากนั้นกด "+1 เดือน" หรือ "▶ ออโต้" เพื่อเดินเวลา',
    highlightBadgeThai: 'แถบควบคุมด้านล่างหน้า "ชีวิต"',
    tipThai: 'เมื่อมีเหตุการณ์สำคัญหรือจุดเปลี่ยนวัย เกมจะหยุดเวลาให้อัตโนมัติเสมอ'
  },
  {
    stepNumber: 2,
    titleThai: 'อ่านสถานการณ์และตัดสินใจอย่างมีข้อมูล',
    subtitleThai: 'แตะสัญลักษณ์ความเสี่ยงเพื่อดูโอกาสสำเร็จได้ทุกเมื่อ',
    explanationThai:
      'แต่ละตัวเลือกจะแสดงป้ายสีพร้อมไอคอนความเสี่ยง 1 ตัวเพื่อให้หน้าจออ่านง่าย หากอยากดูระดับความเสี่ยงและเปอร์เซ็นต์สำเร็จ สามารถแตะที่ป้ายไอคอนนั้นได้ทันทีโดยไม่ลั่นกดเลือกคำตอบ',
    highlightBadgeThai: 'ปุ่มสีพร้อมไอคอนความเสี่ยงด้านขวาของแต่ละตัวเลือก',
    tipThai: 'กด "ดูรายละเอียด" ด้านบนได้ทุกเมื่อเพื่อตรวจค่าพลังทั้ง 6 แกนและสภาพร่างกาย'
  },
  {
    stepNumber: 3,
    titleThai: 'โลกจะค่อยๆ เปิดกว้างเมื่อคุณเติบโต',
    subtitleThai: 'แถบนำทาง 5 หมวดหลัก: ชีวิต · ตัวฉัน · ผู้คน · เส้นทาง · โลก',
    explanationThai:
      'ช่วงวัยเด็กเกมจะแสดงเฉพาะสิ่งที่จำเป็นก่อน และจะค่อยๆ ปลดล็อกระบบใหม่ เช่น การศึกษา (4 ปี) พลังและยุทธภัณฑ์ (10 ปี) อาชีพและผจญภัย (12 ปี) การค้าและองค์กร เมื่อถึงวัยหรือเหตุการณ์สำคัญ',
    highlightBadgeThai: 'แถบนำทาง 5 หมวดด้านล่าง · เมนูบันทึกและตั้งค่าอยู่ที่ "☰ เมนู" มุมขวาบน',
    tipThai: 'ทุกชีวิตบันทึกแยกได้ 3 ช่องเซฟ และสามารถกลับมาเปิดคู่มือนี้ได้จากเมนู ☰ เสมอ'
  }
] as const;

export const FTUETutorialModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
}> = ({ isOpen, onClose }) => {
  const steps = ONBOARDING_3_STEPS;
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setStepIdx(0);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currentStep = steps[stepIdx] || steps[0];
  const isLastStep = stepIdx === steps.length - 1;

  const handleFinishOrSkip = () => {
    Phase9ReleaseEngine.markFTUECompleted();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-amber-500/40 rounded-2xl max-w-md w-full p-5 shadow-2xl text-stone-100">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-800">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-extrabold text-amber-300 whitespace-nowrap">
              เริ่มต้นใช้งาน {currentStep.stepNumber}/{steps.length}
            </span>
          </div>
          <button
            type="button"
            onClick={handleFinishOrSkip}
            className="min-h-[40px] px-3 text-xs text-stone-300 hover:text-amber-300 font-bold rounded-xl hover:bg-stone-800 transition cursor-pointer whitespace-nowrap"
          >
            ข้ามคำแนะนำ
          </button>
        </div>

        <div className="py-4 space-y-3">
          <h3 className="text-base font-extrabold text-amber-300 leading-snug">
            {currentStep.titleThai}
          </h3>
          <p className="text-xs font-semibold text-cyan-300">
            {currentStep.subtitleThai}
          </p>

          <div className="p-3.5 rounded-xl bg-stone-950/90 border border-stone-800 text-xs sm:text-sm text-stone-200 leading-relaxed">
            {currentStep.explanationThai}
          </div>

          <div className="p-2.5 rounded-xl bg-indigo-950/50 border border-indigo-500/30 flex items-start gap-2 text-xs">
            <Compass className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <span className="text-indigo-300 font-bold">ตำแหน่ง: </span>
              <span className="text-stone-200">{currentStep.highlightBadgeThai}</span>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-amber-950/30 border border-amber-500/30 flex items-start gap-2 text-xs">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="text-amber-300 font-bold">เคล็ดลับ: </span>
              <span className="text-stone-300">{currentStep.tipThai}</span>
            </div>
          </div>
        </div>

        {/* Step dots */}
        <div className="flex items-center justify-center gap-2 py-2">
          {steps.map((s, idx) => (
            <button
              key={s.stepNumber}
              type="button"
              onClick={() => setStepIdx(idx)}
              className={`h-2.5 rounded-full transition-all cursor-pointer ${
                idx === stepIdx ? 'w-7 bg-amber-400' : 'w-2.5 bg-stone-700 hover:bg-stone-500'
              }`}
              aria-label={`ขั้นตอนที่ ${s.stepNumber}`}
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 pt-3 border-t border-stone-800">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            className="min-h-[44px] flex items-center gap-1 px-3.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 disabled:opacity-40 text-stone-200 text-xs font-bold transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>ก่อนหน้า</span>
          </button>

          {!isLastStep ? (
            <button
              type="button"
              onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))}
              className="min-h-[44px] flex items-center gap-1.5 px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-extrabold transition cursor-pointer"
            >
              <span>ถัดไป</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinishOrSkip}
              className="min-h-[44px] flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 text-xs font-extrabold transition cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>เริ่มใช้ชีวิตเลย!</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

import { Phase10NextGenEngine } from '../engine/Phase10NextGenEngine';

// ============================================================================
// 5. DEVELOPER QA & CONTENT AUDIT MODAL (Sections 24 & 29 & Phase 10 Section 51)
// ============================================================================
export const DeveloperQAInspectorModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onLaunchIsolatedFixture?: (fixtureState: GameState) => void;
}> = ({ isOpen, onClose, onLaunchIsolatedFixture }) => {
  const [auditReport, setAuditReport] = useState<ContentCompletionAuditReport | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<DevQAFixturePresetId>('age_12_youth');
  const [previewFixtureState, setPreviewFixtureState] = useState<GameState | null>(null);

  useEffect(() => {
    if (isOpen) {
      setAuditReport(Phase9ReleaseEngine.runContentCompletionAudit());
      setPreviewFixtureState(
        Phase9ReleaseEngine.createIsolatedQAFixtureState('age_12_youth')
      );
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const presets = Phase9ReleaseEngine.getDevQAFixtureCatalog();
  const phase10Validation = Phase10NextGenEngine.validateAllEventRegistries();
  const phase10Coverage = Phase10NextGenEngine.computeContentCoverageMatrix();
  const liveDiagnostics = previewFixtureState
    ? Phase10NextGenEngine.buildDeveloperDiagnosticsReport(previewFixtureState)
    : null;

  const handleSelectPreset = (id: DevQAFixturePresetId) => {
    setSelectedPreset(id);
    setPreviewFixtureState(Phase9ReleaseEngine.createIsolatedQAFixtureState(id));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-slate-900 border border-cyan-500/40 rounded-2xl max-w-lg w-full p-5 shadow-2xl text-stone-100 max-h-[90vh] overflow-y-auto space-y-4">
        <div className="flex items-center justify-between border-b border-stone-800 pb-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-400" />
            <div>
              <h3 className="text-sm font-bold text-cyan-300">
                ระบบตรวจสอบคุณภาพและจำลองสถานะ (Phase 10 Developer Diagnostics & QA)
              </h3>
              <p className="text-[11px] text-stone-400">
                Game v{GAME_RELEASE_VERSION} • Schema v{SAVE_SCHEMA_VERSION} • {CONTENT_RELEASE_VERSION}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Completion Audit Table */}
        {auditReport && (
          <div className="p-3.5 rounded-xl bg-stone-950/90 border border-stone-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                รายงานตรวจสอบคลังเนื้อหาและตารางความครอบคลุม (Phase 10 Validator)
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                {phase10Validation.allPassed && phase10Coverage.zeroCountCells === 0
                  ? '100% VERIFIED'
                  : 'NEEDS REVIEW'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2 rounded-lg bg-stone-900/90 border border-stone-800">
                <div className="text-stone-400 text-[11px]">เหตุการณ์ทั้งหมด (Static + Procedural)</div>
                <div className="text-sm font-bold text-stone-100">
                  {phase10Validation.validStaticEventsCount} + {phase10Validation.validProceduralArchetypesCount} ต้นแบบ
                </div>
                <div className="text-[10px] text-stone-400">
                  กักกัน (Quarantined): {phase10Validation.quarantinedEvents.length}
                </div>
              </div>

              <div className="p-2 rounded-lg bg-stone-900/90 border border-stone-800">
                <div className="text-stone-400 text-[11px]">ตารางความครอบคลุม 5 มิติ (Coverage Matrix)</div>
                <div className="text-sm font-bold text-emerald-300">
                  {phase10Coverage.totalCells - phase10Coverage.zeroCountCells}/{phase10Coverage.totalCells} ช่องชีวิต
                </div>
                <div className="text-[10px] text-stone-400">
                  ช่องว่าง (Zero Cells): {phase10Coverage.zeroCountCells}
                </div>
              </div>

              <div className="p-2 rounded-lg bg-stone-900/90 border border-stone-800">
                <div className="text-stone-400 text-[11px]">Story Chains & Recovery Chains</div>
                <div className="text-sm font-bold text-stone-100">
                  {auditReport.storyChainsCount} Chains + 12 Recovery Chains
                </div>
                <div className="text-[10px] text-stone-400">
                  ฉากจบหลัก {auditReport.mainStoryEndingsCount} รูปแบบ
                </div>
              </div>

              <div className="p-2 rounded-lg bg-stone-900/90 border border-stone-800">
                <div className="text-stone-400 text-[11px]">Runtime Diagnostics</div>
                <div className="text-sm font-bold text-stone-100">
                  Canonical Sync: {liveDiagnostics?.canonicalSyncHealthy ? 'ปกติ 100%' : 'ซ่อมแซมแล้ว'}
                </div>
                <div className="text-[10px] text-stone-400">
                  ขนาดเซฟประมาณ: {Math.round((liveDiagnostics?.estimatedSaveSizeBytes || 0) / 1024)} KB
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Test Fixtures Selector (Isolated Memory) */}
        <div className="p-3.5 rounded-xl bg-stone-950/90 border border-stone-800 space-y-3">
          <div>
            <h4 className="text-xs font-bold text-cyan-300">
              ชุดจำลองสถานะทดสอบ (Isolated Test Fixtures — ไม่กระทบช่องเซฟ 1–3 ของผู้เล่น)
            </h4>
            <p className="text-[11px] text-stone-400 mt-0.5">
              เลือกสถานะตัวละครตัวอย่างเพื่อตรวจสอบการทำงานของระบบในแต่ละช่วงวัยหรือทดลองเล่นในหน่วยความจำแยก
            </p>
          </div>

          <div className="space-y-1.5">
            {presets.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectPreset(p.id)}
                className={`w-full text-left p-2.5 rounded-xl border text-xs transition cursor-pointer ${
                  selectedPreset === p.id
                    ? 'bg-cyan-950/60 border-cyan-400 text-cyan-100'
                    : 'bg-stone-900/70 border-stone-800 text-stone-300 hover:bg-stone-800/80'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span>{p.titleThai}</span>
                  <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-stone-800 text-stone-300">
                    {p.worldType}
                  </span>
                </div>
                <div className="text-[11px] text-stone-400 mt-0.5">{p.descriptionThai}</div>
              </button>
            ))}
          </div>

          {previewFixtureState && (
            <div className="p-3 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-300">
                  ตัวอย่างสถานะ: {previewFixtureState.character.name}
                </span>
                <span className="text-cyan-300 font-semibold">
                  อายุ {TimeEngine.getAgeYears(previewFixtureState.character.ageMonths)} ปี เดือนที่{' '}
                  {TimeEngine.getDisplayMonth(previewFixtureState.character.ageMonths)}
                </span>
              </div>
              <div className="text-[11px] text-stone-300 grid grid-cols-2 gap-1">
                <div>อาชีพ: {previewFixtureState.character.careerName}</div>
                <div>Rank: {previewFixtureState.character.rank}</div>
                <div>สถานะพลัง: {previewFixtureState.character.awakeningStage}</div>
                <div>NPC ในโลก: {previewFixtureState.npcs.length} คน</div>
              </div>

              {onLaunchIsolatedFixture && (
                <button
                  type="button"
                  onClick={() => {
                    onLaunchIsolatedFixture(previewFixtureState);
                    onClose();
                  }}
                  className="w-full mt-2 py-2 px-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-stone-950 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>ทดลองเล่นสถานะจำลองนี้ (โหมดทดสอบ ไม่เขียนทับเซฟ)</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
