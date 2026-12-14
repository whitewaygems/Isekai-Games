import React from 'react';
import { GameState } from '../types/game';
import { TimeEngine } from '../engine/TimeEngine';
import {
  Sparkles,
  Clock,
  Briefcase,
  Heart,
  Flame,
  Compass,
  BookOpen,
  ArrowRight
} from 'lucide-react';

interface IsekaiPrologueModalProps {
  state: GameState;
  onBeginNewLife: () => void;
}

export const IsekaiPrologueModal: React.FC<IsekaiPrologueModalProps> = ({
  state,
  onBeginNewLife
}) => {
  const { character, previousLife, isekaiPrologueActive } = state;

  if (
    character.world !== 'isekai' ||
    !isekaiPrologueActive ||
    !previousLife
  ) {
    return null;
  }

  const toneBadgeColor: Record<string, string> = {
    DRAMATIC: 'bg-rose-500/20 text-rose-200 border-rose-400/40',
    EMOTIONAL: 'bg-purple-500/25 text-purple-200 border-purple-400/40',
    PEACEFUL: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40',
    UNEXPECTED: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40',
    BITTERSWEET: 'bg-amber-500/20 text-amber-200 border-amber-400/40'
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#0D0620]/90 backdrop-blur-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="isekai-prologue-title"
    >
      {/* Ambient Mystical Portal SVG & Glow Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden flex items-center justify-center opacity-35">
        <div className="w-[420px] h-[420px] sm:w-[620px] sm:h-[620px] rounded-full bg-gradient-to-tr from-[#7549F8]/40 via-[#27E5FF]/25 to-[#F59E0B]/30 blur-3xl animate-pulse" />
      </div>

      <div className="relative w-full max-w-2xl max-h-[92dvh] flex flex-col rounded-2xl border-2 border-[#9D7BFF]/60 bg-gradient-to-b from-[#1A0E36] via-[#23144A] to-[#160B30] text-[#F9F6FF] shadow-[0_0_60px_rgba(117,73,248,0.45)] overflow-hidden animate-modal-pop">
        {/* Top Ornate Fantasy Header */}
        <div className="relative px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#9D7BFF]/30 bg-gradient-to-r from-[#2D185E]/90 via-[#3B217A]/90 to-[#251352]/90 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7549F8] via-[#9D7BFF] to-[#27E5FF] p-0.5 shadow-[0_0_16px_rgba(39,229,255,0.4)] shrink-0">
                <div className="w-full h-full rounded-[10px] bg-[#180C33] flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-[#FDE68A]" />
                </div>
              </div>
              <div>
                <div className="text-[10px] sm:text-xs font-extrabold uppercase tracking-widest text-[#27E5FF] flex items-center gap-1.5">
                  <span>ISEKAI PROLOGUE</span>
                  <span>·</span>
                  <span className="text-[#FDE68A]">ปฐมบทแห่งการเกิดใหม่</span>
                </div>
                <h2
                  id="isekai-prologue-title"
                  className="text-sm sm:text-lg font-extrabold text-white leading-snug"
                >
                  {previousLife.deathTitle}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`px-2.5 py-1 rounded-lg border text-[10px] sm:text-xs font-bold shrink-0 ${
                  toneBadgeColor[previousLife.emotionalTone] ||
                  'bg-purple-500/20 text-purple-200 border-purple-400/40'
                }`}
              >
                {previousLife.deathCategoryLabelThai}
              </span>
              <button
                type="button"
                onClick={onBeginNewLife}
                className="px-2.5 py-1 rounded-lg border border-[#27E5FF]/40 bg-[#27E5FF]/15 text-[#27E5FF] text-[10px] sm:text-xs font-extrabold hover:bg-[#27E5FF]/25 transition-colors cursor-pointer"
                title="ข้ามบทนำและเข้าสู่ชีวิตใหม่ทันที (ไม่เปลี่ยน World Seed)"
              >
                ข้ามบทนำ
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Visual Novel Narrative Body */}
        <div className="p-3.5 sm:p-6 overflow-y-auto custom-scrollbar space-y-4 text-xs sm:text-sm leading-relaxed">
          {/* ==============================================================
              SECTION 1: [PREVIOUS LIFE] ข้อมูลชีวิตในโลกเดิม
             ============================================================== */}
          <section className="rounded-xl border border-[#9D7BFF]/35 bg-[#120829]/80 p-3.5 sm:p-4 space-y-2.5">
            <div className="flex items-center justify-between border-b border-[#9D7BFF]/20 pb-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#FDE68A] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#FDE68A]" />
                STEP 1 · PREVIOUS LIFE (ชีวิตก่อนเกิดใหม่บนโลกเดิม)
              </span>
              <span className="font-mono-num text-xs font-extrabold px-2 py-0.5 rounded bg-[#7549F8]/40 text-[#E9DFFF] border border-[#9D7BFF]/40">
                เสียชีวิตเมื่ออายุ {previousLife.ageAtDeathYears} ปี
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="p-2.5 rounded-lg bg-[#1F1142]/80 border border-[#9D7BFF]/20">
                <div className="text-[11px] text-[#B8A3E8]">ชื่อและช่วงวัยในโลกเดิม</div>
                <div className="font-bold text-white mt-0.5">
                  {previousLife.name} ({previousLife.ageAtDeathYears} ปี)
                </div>
                <div className="text-[11px] text-[#27E5FF] mt-0.5">
                  {previousLife.ageBracketLabel}
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-[#1F1142]/80 border border-[#9D7BFF]/20">
                <div className="text-[11px] text-[#B8A3E8] flex items-center gap-1">
                  <Briefcase className="w-3 h-3 text-[#FDE68A]" />
                  <span>อาชีพก่อนเสียชีวิต</span>
                </div>
                <div className="font-bold text-white mt-0.5">
                  {previousLife.occupation}
                </div>
                <div className="text-[11px] text-[#FDE68A] font-mono-num mt-0.5">
                  Tag: {previousLife.occupationTag}
                </div>
              </div>

              <div className="sm:col-span-2 p-2.5 rounded-lg bg-[#1F1142]/80 border border-[#9D7BFF]/20 space-y-1">
                <div>
                  <span className="text-[#B8A3E8]">การใช้ชีวิตและคนสำคัญ: </span>
                  <span className="text-white font-medium">
                    {previousLife.livingSituation} ({previousLife.importantRelationships})
                  </span>
                </div>
                <div>
                  <span className="text-[#B8A3E8]">อุปนิสัย: </span>
                  <span className="text-white">{previousLife.personality}</span>
                </div>
                <div>
                  <span className="text-[#B8A3E8]">ความฝันในโลกเดิม: </span>
                  <span className="text-[#FDE68A] font-semibold">
                    “{previousLife.lifeDream}”
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* ==============================================================
              SECTION 2: [DEATH NARRATIVE] เหตุการณ์ก่อนเสียชีวิตและวาระสุดท้าย
             ============================================================== */}
          <section className="rounded-xl border border-[#27E5FF]/30 bg-gradient-to-b from-[#170C33]/90 to-[#110726]/90 p-3.5 sm:p-4 space-y-2.5">
            <div className="flex items-center justify-between border-b border-[#27E5FF]/20 pb-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#27E5FF] flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-[#27E5FF]" />
                STEP 2 · FINAL MOMENT (เหตุการณ์ในวาระสุดท้าย)
              </span>
              <span className="text-[11px] text-[#B8A3E8]">
                โทนเรื่องราว: {previousLife.emotionalToneLabelThai}
              </span>
            </div>

            <div className="text-xs text-[#FDE68A] font-semibold">
              สาเหตุการเสียชีวิต: {previousLife.deathCause}
            </div>

            <p className="text-[#EFEAFF] leading-relaxed">
              {previousLife.deathCircumstances}
            </p>

            <p className="text-[#E2D6FF] leading-relaxed pt-1 border-t border-white/10">
              {previousLife.finalMomentText}
            </p>
          </section>

          {/* ==============================================================
              SECTION 3: [FINAL MEMORY] ความรู้สึกและความทรงจำสุดท้าย
             ============================================================== */}
          <section className="rounded-xl border border-[#F59E0B]/40 bg-[#21123D]/85 p-3.5 sm:p-4 space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#FDE68A] flex items-center gap-1.5 border-b border-[#F59E0B]/20 pb-1.5">
              <Heart className="w-3.5 h-3.5 text-[#FDE68A]" />
              FINAL MEMORY · ความทรงจำและปณิธานสุดท้าย
            </div>

            <p className="text-[#FFFBEB] italic leading-relaxed">
              “{previousLife.finalMemory}”
            </p>

            <div className="text-xs text-[#FDE68A] pt-1">
              <strong>ความปรารถนาที่ค้างคา: </strong>
              <span>{previousLife.unresolvedWish}</span>
            </div>
          </section>

          {/* ==============================================================
              SECTION 4: [REINCARNATION TRANSITION & REBIRTH]
             ============================================================== */}
          <section className="rounded-xl border-2 border-[#9D7BFF]/50 bg-gradient-to-br from-[#281557] via-[#1E1042] to-[#15244F] p-3.5 sm:p-4 space-y-3 shadow-[0_0_30px_rgba(117,73,248,0.25)]">
            <div className="flex items-center justify-between border-b border-[#9D7BFF]/30 pb-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#27E5FF] flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-[#27E5FF]" />
                STEP 3 & 4 · BETWEEN WORLDS & REBIRTH (การเดินทางข้ามภพและการเกิดใหม่)
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 font-mono-num text-[11px] font-bold">
                {TimeEngine.formatAgeThai(character.ageMonths)}
              </span>
            </div>

            <p className="text-[#E6DCFF] leading-relaxed">
              {previousLife.betweenWorldsNarrative}
            </p>

            <p className="text-white font-medium leading-relaxed pt-1.5 border-t border-white/10">
              {previousLife.reincarnationNarrative}
            </p>

            {/* Reborn Infant Summary Card */}
            <div className="rounded-xl bg-[#110826]/85 border border-[#27E5FF]/35 p-3 space-y-2 text-xs">
              <div className="flex items-center justify-between font-extrabold text-[#FDE68A]">
                <span className="flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-[#27E5FF]" />
                  ข้อมูลชีวิตใหม่ในโลกเอลโดรา (WORLD A: ISEKAI)
                </span>
                <span className="font-mono-num text-[#27E5FF]">
                  อายุเริ่มต้น: {TimeEngine.formatAgeThai(character.ageMonths)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <div>
                  <span className="text-[#B8A3E8]">ชื่อในโลกใหม่: </span>
                  <strong className="text-white">{character.name}</strong>
                </div>
                <div>
                  <span className="text-[#B8A3E8]">เผ่าพันธุ์: </span>
                  <strong className="text-white">{character.race}</strong>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-[#B8A3E8]">ครอบครัวและชาติกำเนิด: </span>
                  <strong className="text-white">
                    {character.familyBackground} ({character.socialClass})
                  </strong>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-[#B8A3E8]">พิธีรับพรศักดิ์สิทธิ์และพรสวรรค์: </span>
                  <strong className="text-[#FDE68A]">
                    {character.ageMonths < 144
                      ? 'รอพิธีรับพรแห่งเทพเมื่ออายุครบ 12 ปีบริบูรณ์ (ยังไม่เปิดเผยพรสวรรค์และระดับความหายาก)'
                      : `${character.blessingOrPowerName} [${character.rarity}]`}
                  </strong>
                </div>
                <div className="sm:col-span-2 pt-1 border-t border-white/10 text-[11px] text-[#27E5FF]">
                  <strong>ผลสะท้อนจากอดีตชาติ ({previousLife.occupation}): </strong>
                  <span className="text-[#E6DCFF]">
                    {previousLife.occupationAffinitySummary} (บันทึกไว้ในแท็บ PREVIOUS LIFE)
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Bottom Action Bar */}
        <div className="px-4 sm:px-6 py-3.5 border-t border-[#9D7BFF]/30 bg-[#140A2C]/95 flex flex-col sm:flex-row items-center justify-between gap-2.5 shrink-0">
          <div className="text-[11px] text-[#B8A3E8] text-center sm:text-left">
            ความทรงจำจากอดีตชาติจะถูกบันทึกไว้ในหน้าข้อมูลตัวละคร (แท็บ PREVIOUS LIFE)
          </div>

          <button
            type="button"
            onClick={onBeginNewLife}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-extrabold text-sm bg-gradient-to-r from-[#7549F8] via-[#8F5BFF] to-[#27E5FF] text-white shadow-[0_0_25px_rgba(117,73,248,0.6)] hover:brightness-110 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>เริ่มต้นชีวิตใหม่</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
