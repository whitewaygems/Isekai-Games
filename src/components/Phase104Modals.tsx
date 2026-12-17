import React, { useEffect, useState } from 'react';
import {
  AchievementRecord,
  GameState,
  LifeChronicleDocument,
  MilestonePresentationPayload,
  MilestoneReadingTabKey,
} from '../types/game';
import {
  Phase104ReleaseCandidateEngine,
  RARITY_VISUAL_TOKENS,
  SoundAndAtmosphereEngine,
} from '../engine/Phase104ReleaseCandidateEngine';
import { getLifeChapters2ReadOnly } from '../engine2/narrative/NarrativeRealizationAndTools';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Compass,
  Crown,
  Flame,
  Globe,
  Lock,
  Sparkles,
  Trophy,
  Users,
  X,
} from 'lucide-react';

// ============================================================================
// 1. 60-ACHIEVEMENT GALLERY MODAL (Read-Only, Zero Side-Effects on Open)
// ============================================================================
export const Phase104AchievementGalleryModal: React.FC<{
  state: GameState | null;
  onClose: () => void;
}> = ({ state, onClose }) => {
  const [filter, setFilter] = useState<
    'all' | 'common' | 'isekai' | 'hunter' | 'unlocked' | 'locked'
  >('all');

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const gallery = Phase104ReleaseCandidateEngine.getAchievementGalleryView(state, filter);
  const progressPct =
    gallery.totalCount > 0
      ? Math.round((gallery.unlockedCount / gallery.totalCount) * 100)
      : 0;

  const scopeLabelMap: Record<string, string> = {
    LIFE: 'เฉพาะชีวิตนี้',
    DYNASTY: 'สายตระกูล',
    PROFILE: 'โปรไฟล์ถาวร',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#080D1A]/85 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="ความสำเร็จ (Achievements)"
    >
      <div className="w-full max-w-4xl max-h-[90dvh] flex flex-col rounded-2xl border border-[#3578FF]/40 bg-[#0D1736] text-[#F4F8FF] shadow-[0_24px_70px_rgba(0,0,0,0.75)] overflow-hidden animate-modal-pop">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-white/10 bg-gradient-to-r from-[#13224E] via-[#192C63] to-[#111E45] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-300 shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
                <span>ความสำเร็จแห่งชีวิตและสองโลก (Achievements)</span>
                <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/40 text-amber-200 font-mono-num text-xs">
                  {gallery.unlockedCount} / {gallery.totalCount} ({progressPct}%)
                </span>
              </h2>
              <p className="text-xs text-[#9FB4D9]">
                บันทึกเกียรติยศจากการกระทำและผลลัพธ์จริงในเกม (ไม่มอบค่าสถานะหรือเงินฟรีเพื่อรักษาสมดุล)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างความสำเร็จ"
            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Progress Bar & Filter Tabs */}
        <div className="px-4 sm:px-6 py-3 bg-[#0A122C] border-b border-white/10 space-y-2.5 shrink-0">
          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-400 via-yellow-300 to-cyan-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'ทั้งหมด (60)' },
                { id: 'common', label: 'ทั่วไป (24)' },
                { id: 'isekai', label: 'ต่างโลก Isekai (18)' },
                { id: 'hunter', label: 'ฮันเตอร์ Hunter (18)' },
                { id: 'unlocked', label: `ปลดล็อกแล้ว (${gallery.unlockedCount})` },
                {
                  id: 'locked',
                  label: `ยังไม่ปลดล็อก (${gallery.totalCount - gallery.unlockedCount})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  SoundAndAtmosphereEngine.playCue('BUTTON_SOUND');
                  setFilter(tab.id);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                  filter === tab.id
                    ? 'bg-[#3578FF] text-white border-[#67A0FF] shadow-[0_0_12px_rgba(53,120,255,0.4)]'
                    : 'bg-white/5 text-[#B4C6E7] border-white/10 hover:bg-white/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Achievement Cards Grid */}
        <div className="p-4 sm:p-6 overflow-y-auto custom-scrollbar grid grid-cols-1 md:grid-cols-2 gap-3">
          {gallery.items.map(({ definition, unlockedRecord, isUnlocked }) => {
            const rarityMeta = RARITY_VISUAL_TOKENS[definition.rarity];
            return (
              <div
                key={definition.achievementId}
                className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-2 ${
                  isUnlocked
                    ? `bg-[#142352]/90 ${rarityMeta.borderGlowClass}`
                    : 'bg-[#0B132B]/70 border-white/10 opacity-75'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 ${
                          isUnlocked
                            ? 'bg-amber-400/20 text-amber-300 border border-amber-400/50'
                            : 'bg-white/5 text-slate-400 border border-white/10'
                        }`}
                      >
                        {isUnlocked ? <CheckCircle2 className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
                      </span>
                      <div>
                        <div className="font-extrabold text-sm text-white leading-snug">
                          {definition.titleThai}
                        </div>
                        <div className="text-[11px] text-[#9FB4D9]">
                          หมวด:{' '}
                          {definition.category === 'COMMON'
                            ? 'ร่วมสองโลก'
                            : definition.category === 'ISEKAI'
                            ? 'โลกต่างโลก (Isekai)'
                            : 'โลกฮันเตอร์ (Hunter)'}{' '}
                          · ขอบเขต: {scopeLabelMap[definition.scope]}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-md border text-[10px] font-extrabold shrink-0 ${rarityMeta.badgeClassHunter}`}
                    >
                      {rarityMeta.symbol} {rarityMeta.labelEn}
                    </span>
                  </div>

                  <p className="text-xs text-[#D6E4FF] leading-relaxed">
                    {definition.descriptionThai}
                  </p>
                </div>

                <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="text-[#9FB4D9]">
                    เงื่อนไข: <strong className="text-white">{definition.conditionSummaryThai}</strong>
                  </span>
                  {isUnlocked && unlockedRecord ? (
                    <span className="text-emerald-300 font-bold font-mono-num">
                      ✔ ปลดล็อกเมื่ออายุ {unlockedRecord.unlockedAtAgeYears} ปี
                    </span>
                  ) : (
                    <span className="text-slate-400">ยังไม่ปลดล็อก</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 2. LIFE CHRONICLE MODAL ("เรื่องราวชีวิตของฉัน")
// ============================================================================
export const Phase104LifeChronicleModal: React.FC<{
  state: GameState;
  customChronicle?: LifeChronicleDocument | null;
  onClose: () => void;
}> = ({ state, customChronicle, onClose }) => {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const doc = customChronicle || Phase104ReleaseCandidateEngine.buildLifeChronicle(state);
  const lifeChapters2 = getLifeChapters2ReadOnly(state);
  const isIsekai = doc.worldType === 'isekai';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#080D1A]/85 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="เรื่องราวชีวิตของฉัน"
    >
      <div
        className={`w-full max-w-4xl max-h-[90dvh] flex flex-col rounded-2xl border shadow-[0_24px_70px_rgba(0,0,0,0.75)] overflow-hidden animate-modal-pop ${
          isIsekai
            ? 'bg-[#FDFBF7] text-[#2B1B54] border-[#C8B2F8]'
            : 'bg-[#0D1736] text-[#F4F8FF] border-[#3578FF]/45'
        }`}
      >
        {/* Header */}
        <div
          className={`px-4 sm:px-6 py-4 border-b flex items-center justify-between gap-3 shrink-0 ${
            isIsekai
              ? 'bg-gradient-to-r from-[#F4ECFF] via-[#EFE5FF] to-[#F8F3FF] border-[#D9C8FF]'
              : 'bg-gradient-to-r from-[#13224E] via-[#192C63] to-[#111E45] border-white/10'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isIsekai
                  ? 'bg-[#7549F8]/15 text-[#7549F8] border border-[#7549F8]/35'
                  : 'bg-[#3578FF]/20 text-[#27E5FF] border border-[#3578FF]/40'
              }`}
            >
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider opacity-75">
                เรื่องราวชีวิตของฉัน · LIFE CHRONICLE
              </div>
              <h2 className="text-base sm:text-lg font-extrabold leading-snug">
                {doc.characterName} — {doc.lifeTitleThai}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างเรื่องราวชีวิตของฉัน"
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              isIsekai
                ? 'bg-white hover:bg-[#F3EBFF] border-[#D9C8FF] text-[#2B1B54]'
                : 'bg-white/5 hover:bg-white/15 border-white/10 text-white'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Biography Body */}
        <div className="p-4 sm:p-6 overflow-y-auto custom-scrollbar space-y-4">
          {/* Opening Banner */}
          <div
            className={`p-4 rounded-xl border space-y-1.5 ${
              isIsekai
                ? 'bg-[#F7F1FF] border-[#D9C8FF]'
                : 'bg-[#13224E]/80 border-[#3578FF]/30'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold opacity-85">
              <span>
                {doc.dynastyName} · รุ่นที่ {doc.generationNumber}
              </span>
              <span>บ้านเกิด: {doc.birthRegionName}</span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed font-medium">
              {doc.biographyOpeningThai}
            </p>
            {lifeChapters2.length > 0 && (
              <div className="pt-2 border-t border-current/10 flex flex-wrap gap-1.5 text-[11px]">
                {lifeChapters2.map((c2) => (
                  <span
                    key={c2.chapterId}
                    className={`px-2 py-0.5 rounded-md font-bold ${
                      isIsekai
                        ? 'bg-[#7549F8]/10 text-[#4B23C9]'
                        : 'bg-[#27E5FF]/15 text-[#9EEFFF]'
                    }`}
                  >
                    {c2.titleTh}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Chapters */}
          <div className="space-y-3.5">
            {doc.chapters.map((ch) => (
              <section
                key={ch.chapterId}
                className={`p-4 rounded-xl border space-y-3 ${
                  isIsekai
                    ? 'bg-white border-[#E2D6FA] shadow-sm'
                    : 'bg-[#101C42]/90 border-white/10'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-current/10 pb-2">
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold">{ch.titleThai}</h3>
                    <div className="text-xs opacity-75">{ch.subtitleThai}</div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono-num font-bold ${
                      isIsekai
                        ? 'bg-[#7549F8]/10 text-[#7549F8]'
                        : 'bg-[#3578FF]/20 text-[#8AB4FF]'
                    }`}
                  >
                    อายุ {ch.startAgeYears} – {ch.endAgeYears} ปี
                  </span>
                </div>

                <p className="text-xs sm:text-sm leading-relaxed">{ch.narrativeSummaryThai}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {/* Important Events */}
                  <div
                    className={`p-3 rounded-xl space-y-1.5 ${
                      isIsekai ? 'bg-[#FAF7FF]' : 'bg-[#0B1430]'
                    }`}
                  >
                    <div className="font-extrabold flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>เหตุการณ์สำคัญในช่วงวัยนี้</span>
                    </div>
                    <ul className="space-y-1 list-disc list-inside opacity-90">
                      {ch.importantEvents.map((ev, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {ev}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Decisions & Outcomes */}
                  <div
                    className={`p-3 rounded-xl space-y-1.5 ${
                      isIsekai ? 'bg-[#FAF7FF]' : 'bg-[#0B1430]'
                    }`}
                  >
                    <div className="font-extrabold flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5" />
                      <span>ผลลัพธ์และจุดเปลี่ยนที่เกิดขึ้นจริง</span>
                    </div>
                    <ul className="space-y-1 list-disc list-inside opacity-90">
                      {ch.actualOutcomes.map((out, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {out}
                        </li>
                      ))}
                      {ch.majorDecisions.map((md, idx) => (
                        <li key={`md_${idx}`} className="leading-relaxed">
                          ตัดสินใจ "{md.decisionThai}" → {md.outcomeThai}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {(ch.relatedCharacters.length > 0 || ch.historicalReferences.length > 0) && (
                  <div className="pt-2 border-t border-current/10 flex flex-wrap items-center justify-between gap-2 text-[11px] opacity-85">
                    {ch.relatedCharacters.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Users className="w-3.5 h-3.5" />
                        <span>บุคคลสำคัญในบทนี้:</span>
                        {ch.relatedCharacters.map((rc, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded bg-current/10 font-semibold"
                          >
                            {rc.name} ({rc.roleThai})
                          </span>
                        ))}
                      </div>
                    )}
                    {ch.historicalReferences.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Globe className="w-3.5 h-3.5" />
                        <span>เหตุการณ์โลก: {ch.historicalReferences.join(' · ')}</span>
                      </div>
                    )}
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* Epitaph */}
          <div
            className={`p-4 rounded-xl border text-center italic text-xs sm:text-sm font-semibold ${
              isIsekai
                ? 'bg-[#F4ECFF] border-[#D9C8FF] text-[#4A2E8F]'
                : 'bg-[#142556] border-[#3578FF]/40 text-[#BEE0FF]'
            }`}
          >
            "{doc.epitaphThai}"
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 3. BLOCKING MILESTONE PRESENTATION OVERLAY (HOTFIX 11.3.1 — 5-TAB DETAILED READING)
// ============================================================================
export const Phase104MilestonePresentationModal: React.FC<{
  milestone: MilestonePresentationPayload;
  isIsekai: boolean;
  onDismiss: (milestoneId: string) => void;
}> = ({ milestone, isIsekai, onDismiss }) => {
  const [activeReadingTab, setActiveReadingTab] = useState<MilestoneReadingTabKey>('OVERVIEW');
  const [expandAllSections, setExpandAllSections] = useState<boolean>(false);

  useEffect(() => {
    setActiveReadingTab('OVERVIEW');
    SoundAndAtmosphereEngine.playCue('MILESTONE_SOUND');
    // Hotfix 11.3.1 Section 13: No auto-dismiss timer, no countdown, no Escape accidental close
  }, [milestone.milestoneId]);

  const rarityMeta = milestone.rarity
    ? RARITY_VISUAL_TOKENS[milestone.rarity]
    : RARITY_VISUAL_TOKENS.RARE;

  const readingTabs: Array<{ key: MilestoneReadingTabKey; labelThai: string }> = [
    { key: 'OVERVIEW', labelThai: '1. ภาพรวม' },
    { key: 'ABILITIES', labelThai: '2. ความสามารถ' },
    { key: 'EFFECTS', labelThai: '3. ผลต่อการเล่น' },
    { key: 'LIMITATIONS', labelThai: '4. ข้อจำกัด' },
    { key: 'DEVELOPMENT', labelThai: '5. แนวทางพัฒนา' },
  ];

  const unlockedAbilities = milestone.unlockedAbilities || [];
  const gameplayEffects = milestone.gameplayEffects || milestone.consequencesThai || [];
  const limitations = milestone.limitations || [
    'เมื่อความเครียดสะสมสูงเกิน 80 หรือร่างกายบาดเจ็บ ประสิทธิภาพการใช้ทักษะจะลดลงชั่วคราว',
  ];
  const usageConditions = milestone.usageConditions || [
    'เปิดใช้งานตามระดับอายุขัยและเงื่อนไขของเหตุการณ์สำคัญนี้',
  ];
  const knownDevelopmentPaths = milestone.knownDevelopmentPaths || milestone.consequencesThai || [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#070B18]/88 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={milestone.titleThai}
    >
      <div
        className={`w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border-2 shadow-[0_24px_80px_rgba(0,0,0,0.85)] animate-modal-pop overflow-hidden ${
          isIsekai
            ? 'bg-gradient-to-b from-[#201142] via-[#2B1857] to-[#190D33] text-[#F9F5FF] border-[#A78BFA]'
            : 'bg-gradient-to-b from-[#0E1C42] via-[#13265C] to-[#0B1533] text-[#F4F8FF] border-[#38BDF8]'
        }`}
      >
        {/* Top Time-Paused Status Banner (Hotfix 11.3.1 Section 12) */}
        <div className="px-4 py-2 bg-amber-500/20 border-b border-amber-400/40 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-extrabold text-amber-200">
            <span className="inline-block w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span>หยุดเวลาอยู่ — กำลังอ่านรายละเอียดพรสวรรค์</span>
          </div>
          <span className="text-[11px] text-amber-100/85 font-semibold">
            เวลาและอายุตัวละครไม่เดินต่อจนกว่าจะกดรับทราบ
          </span>
        </div>

        {/* Header */}
        <div className="px-4 sm:px-5 pt-4 pb-3 border-b border-white/10 space-y-2.5 shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-amber-400/20 border border-amber-400/50 flex items-center justify-center text-amber-300 shrink-0">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                  {milestone.ceremonyTitleThai ||
                    `MILESTONE · จุดเปลี่ยนสำคัญของชีวิต (อายุ ${milestone.ageYears} ปี)`}
                </div>
                <h2 className="text-base sm:text-lg font-extrabold text-white leading-snug">
                  {milestone.titleThai}
                </h2>
                <div className="text-xs text-cyan-300 font-bold">{milestone.subtitleThai}</div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            {milestone.rarity && (
              <span
                className={`px-2.5 py-1 rounded-lg border text-xs font-extrabold ${rarityMeta.badgeClassHunter}`}
              >
                {rarityMeta.symbol} ระดับความหายาก: {rarityMeta.labelThai}
              </span>
            )}
            <button
              type="button"
              onClick={() => setExpandAllSections((v) => !v)}
              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-bold text-cyan-200 cursor-pointer"
            >
              {expandAllSections ? 'แสดงแบบแยกหมวด (5 แท็บ)' : 'กางอ่านทั้ง 5 หมวดในหน้าเดียว'}
            </button>
          </div>

          {/* 5-Tab Selector */}
          {!expandAllSections && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
              {readingTabs.map((tab) => {
                const active = activeReadingTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveReadingTab(tab.key)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap border transition-all cursor-pointer shrink-0 ${
                      active
                        ? 'bg-gradient-to-r from-[#7549F8] to-[#27E5FF] text-white border-white/40 shadow-sm'
                        : 'bg-white/5 hover:bg-white/15 text-white/80 border-white/10'
                    }`}
                  >
                    {tab.labelThai}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4 text-xs sm:text-sm">
          {/* SECTION 1: OVERVIEW */}
          {(expandAllSections || activeReadingTab === 'OVERVIEW') && (
            <section className="space-y-3">
              {milestone.powerOrBlessingNameThai && (
                <div className="p-3.5 rounded-xl bg-amber-400/10 border border-amber-400/35 space-y-1">
                  <div className="text-[11px] font-bold text-amber-300">
                    ชื่อพรศักดิ์สิทธิ์ / พลังตื่นรู้ / พรสวรรค์ที่ได้รับ
                  </div>
                  <div className="text-sm sm:text-base font-extrabold text-white">
                    {milestone.powerOrBlessingNameThai}
                  </div>
                  {milestone.powerTypeThai && (
                    <div className="text-xs font-semibold text-cyan-200">
                      ประเภทพลัง: {milestone.powerTypeThai}
                    </div>
                  )}
                </div>
              )}

              <div className="bg-black/25 p-3.5 rounded-xl border border-white/10 space-y-2 leading-relaxed text-white/95">
                <p>{milestone.narrativeThai}</p>
                {milestone.detailedDescriptionThai &&
                  milestone.detailedDescriptionThai !== milestone.narrativeThai && (
                    <p className="text-xs text-cyan-100/90 pt-2 border-t border-white/10">
                      {milestone.detailedDescriptionThai}
                    </p>
                  )}
              </div>

              {milestone.highlights.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {milestone.highlights.map((hl, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-xl bg-white/5 border border-white/10 space-y-0.5"
                    >
                      <div className="text-[11px] text-white/70">{hl.labelThai}</div>
                      <div className="font-extrabold text-amber-200">{hl.valueThai}</div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* SECTION 2: ABILITIES */}
          {(expandAllSections || activeReadingTab === 'ABILITIES') && (
            <section className="space-y-2.5">
              <div className="font-extrabold text-cyan-300 flex items-center gap-1.5 text-xs sm:text-sm">
                <Flame className="w-4 h-4" />
                <span>ความสามารถและทักษะที่ปลดล็อก ({unlockedAbilities.length} รายการ)</span>
              </div>
              {unlockedAbilities.length > 0 ? (
                <div className="space-y-2">
                  {unlockedAbilities.map((ab) => (
                    <div
                      key={ab.id}
                      className="p-3 rounded-xl bg-white/5 border border-white/15 space-y-1"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="font-extrabold text-amber-200 text-xs sm:text-sm">
                          {ab.nameThai}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-cyan-500/20 border border-cyan-400/30 text-[11px] font-bold text-cyan-200">
                          {ab.categoryThai}
                        </span>
                      </div>
                      <p className="text-xs text-white/85 leading-relaxed">{ab.descriptionThai}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white/75">
                  สามารถเรียนรู้และปลดล็อกทักษะเพิ่มเติมได้ผ่านการฝึกฝนประจำเดือนและการเรียนในสถาบัน
                </div>
              )}
            </section>
          )}

          {/* SECTION 3: EFFECTS */}
          {(expandAllSections || activeReadingTab === 'EFFECTS') && (
            <section className="space-y-2.5">
              <div className="font-extrabold text-emerald-300 flex items-center gap-1.5 text-xs sm:text-sm">
                <Award className="w-4 h-4" />
                <span>ผลกระทบต่อค่าสถานะและการเล่นจริง</span>
              </div>
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 space-y-2 text-xs">
                <ul className="list-disc list-inside space-y-1.5 text-emerald-100 leading-relaxed">
                  {gameplayEffects.map((eff, i) => (
                    <li key={i}>{eff}</li>
                  ))}
                </ul>
                {milestone.consequencesThai.length > 0 && (
                  <div className="pt-2 border-t border-emerald-400/20 space-y-1">
                    <div className="font-bold text-emerald-300">ผลต่อเส้นทางชีวิต:</div>
                    <ul className="list-disc list-inside space-y-1 text-emerald-100/90">
                      {milestone.consequencesThai.map((cText, i) => (
                        <li key={i}>{cText}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* SECTION 4: LIMITATIONS & USAGE CONDITIONS */}
          {(expandAllSections || activeReadingTab === 'LIMITATIONS') && (
            <section className="space-y-2.5">
              <div className="font-extrabold text-rose-300 flex items-center gap-1.5 text-xs sm:text-sm">
                <Lock className="w-4 h-4" />
                <span>ข้อจำกัดและเงื่อนไขการใช้งาน</span>
              </div>
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-400/30 space-y-2 text-xs">
                <div className="font-bold text-rose-200">ข้อจำกัดของพลัง:</div>
                <ul className="list-disc list-inside space-y-1 text-rose-100 leading-relaxed">
                  {limitations.map((lim, i) => (
                    <li key={i}>{lim}</li>
                  ))}
                </ul>
                <div className="pt-2 border-t border-rose-400/20 font-bold text-amber-200">
                  เงื่อนไขการใช้งาน:
                </div>
                <ul className="list-disc list-inside space-y-1 text-amber-100 leading-relaxed">
                  {usageConditions.map((cond, i) => (
                    <li key={i}>{cond}</li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {/* SECTION 5: DEVELOPMENT PATHS */}
          {(expandAllSections || activeReadingTab === 'DEVELOPMENT') && (
            <section className="space-y-2.5">
              <div className="font-extrabold text-purple-300 flex items-center gap-1.5 text-xs sm:text-sm">
                <Compass className="w-4 h-4" />
                <span>แนวทางการพัฒนาและต่อยอดในอนาคต (เฉพาะเส้นทางที่เปิดเผยแล้ว)</span>
              </div>
              <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-400/30 space-y-1.5 text-xs">
                <ul className="list-disc list-inside space-y-1.5 text-purple-100 leading-relaxed">
                  {knownDevelopmentPaths.map((pathText, i) => (
                    <li key={i}>{pathText}</li>
                  ))}
                </ul>
              </div>
            </section>
          )}
        </div>

        {/* Sticky Footer Action Bar (Hotfix 11.3.1 Section 12 & 15) */}
        <div className="px-4 sm:px-5 py-3 border-t border-white/10 bg-black/30 flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onDismiss(milestone.milestoneId)}
            className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl font-extrabold text-sm bg-gradient-to-r from-[#7549F8] to-[#27E5FF] text-white shadow-lg hover:brightness-110 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>รับทราบและดำเนินชีวิตต่อ</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 4. NON-BLOCKING ACHIEVEMENT TOAST BANNER
// ============================================================================
export const Phase104AchievementToastBanner: React.FC<{
  toast: AchievementRecord | null;
  onDismiss: () => void;
  onOpenGallery: () => void;
}> = ({ toast, onDismiss, onOpenGallery }) => {
  useEffect(() => {
    if (!toast) return;
    SoundAndAtmosphereEngine.playCue('ACHIEVEMENT_SOUND');
    const timer = window.setTimeout(() => {
      onDismiss();
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;
  const rarityMeta = RARITY_VISUAL_TOKENS[toast.rarity];

  return (
    <div
      className="fixed top-[106px] left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:top-auto sm:bottom-[136px] sm:right-4 z-40 max-w-sm w-[calc(100vw-1.5rem)] rounded-2xl border border-amber-400/60 bg-[#101C42]/95 text-white p-3.5 shadow-[0_12px_36px_rgba(0,0,0,0.65)] backdrop-blur-md flex items-start gap-3 animate-modal-pop"
      role="status"
      aria-live="polite"
    >
      <div className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-400/50 flex items-center justify-center text-amber-300 shrink-0">
        <Trophy className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-1">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
            ปลดล็อกความสำเร็จใหม่!
          </span>
          <span className="text-[10px] font-bold text-cyan-300">
            {rarityMeta.symbol} {rarityMeta.labelEn}
          </span>
        </div>
        <div className="font-extrabold text-sm text-white truncate">{toast.titleThai}</div>
        <p className="text-xs text-[#BFD2F5] line-clamp-2 mt-0.5">{toast.descriptionThai}</p>
        <div className="mt-1.5 flex items-center gap-3 text-[11px]">
          <button
            type="button"
            onClick={onOpenGallery}
            className="text-amber-300 hover:underline font-bold cursor-pointer"
          >
            ดูความสำเร็จทั้งหมด
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="text-white/60 hover:text-white cursor-pointer"
          >
            ปิด
          </button>
        </div>
      </div>
    </div>
  );
};
