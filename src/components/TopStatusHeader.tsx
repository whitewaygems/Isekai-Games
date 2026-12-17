import React from 'react';
import { GameState } from '../types/game';
import { TimeEngine } from '../engine/TimeEngine';

interface TopStatusHeaderProps {
  state: GameState;
  activeSlotId?: 1 | 2 | 3;
  onOpenStatsPopup: () => void;
  onOpenNewLife: () => void;
  onOpenPauseMenu?: () => void;
  onQuickSave?: () => void;
}

export const TopStatusHeader: React.FC<TopStatusHeaderProps> = ({
  state,
  activeSlotId,
  onOpenStatsPopup,
  onOpenNewLife,
  onOpenPauseMenu,
  onQuickSave
}) => {
  const { character } = state;
  const isIsekai = character.world === 'isekai';

  const headerSurface = isIsekai
    ? 'bg-gradient-to-r from-[#E9DFFF] via-[#F7F2FF] to-[#E0F2FE] border-[#7549F8]/30 text-[#1E1438]'
    : 'bg-gradient-to-r from-[#101D43] via-[#17285C] to-[#1A2151] border-[#27E5FF]/35 text-[#F0F7FF]';

  const avatarClass = isIsekai
    ? 'bg-gradient-to-br from-[#7549F8] to-[#55C8FF] text-white'
    : 'bg-gradient-to-br from-[#3578FF] to-[#27E5FF] text-[#09122C]';

  const buttonSurface = isIsekai
    ? 'bg-white/85 hover:bg-white border-[#7549F8]/25 text-[#1E1438]'
    : 'bg-[#0B1430]/80 hover:bg-[#0B1430] border-[#27E5FF]/30 text-[#F0F7FF]';

  const hpPct = Math.max(0, Math.min(100, Math.round(character.stats.hp)));
  const moodPct = Math.max(0, Math.min(100, Math.round(character.stats.mood)));

  const hpColor =
    hpPct >= 60 ? 'text-emerald-500' : hpPct >= 30 ? 'text-amber-500' : 'text-rose-500';

  return (
    <header className={`shrink-0 border-b px-2.5 sm:px-4 py-1.5 transition-colors ${headerSurface}`}>
      <div className="max-w-5xl mx-auto flex flex-col gap-1.5">
        {/* Row 1: Identity + Corner Menu (Save & Settings live inside ☰ เมนู) */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onOpenStatsPopup}
            aria-label="ดูรายละเอียดตัวละครและค่าสถานะ"
            className={`flex-1 min-w-0 min-h-[44px] flex items-center gap-2 px-2.5 py-1 rounded-xl border text-left transition-colors ${buttonSurface}`}
          >
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 ${avatarClass}`}
              aria-hidden="true"
            >
              {isIsekai ? '✦' : '◈'}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-extrabold text-sm sm:text-base truncate">
                  {character.name}
                </span>
                {(state.generationNumber || 1) > 1 && (
                  <span className="text-[11px] font-semibold opacity-75 shrink-0 whitespace-nowrap">
                    · รุ่น {state.generationNumber}
                  </span>
                )}
              </div>
              <div
                className={`text-xs truncate flex items-center gap-1.5 ${
                  isIsekai ? 'text-[#53447A]' : 'text-[#9EC5FF]'
                }`}
              >
                <span className="font-mono-num font-semibold whitespace-nowrap">
                  อายุ {TimeEngine.formatLifeAge(character.ageMonths)}
                </span>
                {character.careerName && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{character.careerName}</span>
                  </>
                )}
                {activeSlotId && (
                  <>
                    <span aria-hidden="true" className="hidden sm:inline">
                      ·
                    </span>
                    <span className="hidden sm:inline font-mono-num opacity-75">
                      ช่อง 0{activeSlotId}
                    </span>
                  </>
                )}
              </div>
            </div>

            <span
              className={`hidden sm:inline-flex text-[11px] font-bold px-2 py-1 rounded-lg shrink-0 whitespace-nowrap ${
                isIsekai
                  ? 'bg-[#7549F8]/12 text-[#5829E0]'
                  : 'bg-[#27E5FF]/15 text-[#27E5FF]'
              }`}
            >
              ดูรายละเอียด
            </span>
          </button>

          {/* Corner Actions: Menu (contains Save Slots & Settings) */}
          <div className="flex items-center gap-1.5 shrink-0">
            {onQuickSave && (
              <button
                type="button"
                onClick={onQuickSave}
                title="บันทึกด่วนลงช่องปัจจุบัน"
                className={`hidden sm:inline-flex items-center min-h-[44px] px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap ${buttonSurface}`}
              >
                💾 บันทึก
              </button>
            )}
            {onOpenPauseMenu && (
              <button
                type="button"
                onClick={onOpenPauseMenu}
                aria-label="เปิดเมนูบันทึกและตั้งค่า"
                className={`min-h-[44px] min-w-[44px] px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap ${
                  isIsekai
                    ? 'bg-[#6739D3] text-white border-[#5829E0] hover:brightness-110'
                    : 'bg-[#172A5E] text-[#27E5FF] border-[#27E5FF]/50 hover:bg-[#1F3778]'
                }`}
              >
                ☰ เมนู
              </button>
            )}
            <button
              type="button"
              onClick={onOpenNewLife}
              className={`hidden md:inline-flex items-center min-h-[44px] px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap ${
                isIsekai
                  ? 'bg-[#FFC857] text-[#2A1905] border-[#E0991B]/50 hover:brightness-105'
                  : 'bg-[#3578FF] text-white border-[#78A6FF]/50 hover:brightness-110'
              }`}
            >
              เริ่มชีวิตใหม่
            </button>
          </div>
        </div>

        {/* Row 2: Calm 1-Line Vital Summary (Detailed 6-axis stats stay behind "ดูรายละเอียด") */}
        <button
          type="button"
          onClick={onOpenStatsPopup}
          className={`w-full min-h-[32px] px-2.5 py-1 rounded-lg border flex items-center justify-between gap-2 text-xs text-left transition-colors ${buttonSurface}`}
        >
          <div className="flex items-center gap-3 min-w-0 overflow-hidden">
            <span className="whitespace-nowrap">
              <span className="opacity-70">สุขภาพ </span>
              <strong className={`font-mono-num ${hpColor}`}>{hpPct}</strong>
            </span>
            <span aria-hidden="true" className="opacity-30">
              ·
            </span>
            <span className="whitespace-nowrap">
              <span className="opacity-70">อารมณ์ </span>
              <strong className="font-mono-num">{moodPct}</strong>
            </span>
            <span aria-hidden="true" className="opacity-30">
              ·
            </span>
            <span className="truncate">
              <span className="opacity-70">เงิน </span>
              <strong
                className={`font-mono-num ${
                  isIsekai ? 'text-[#A66000]' : 'text-[#FFC857]'
                }`}
              >
                {character.stats.money.toLocaleString()}
              </strong>
            </span>
          </div>
          <span
            className={`text-[11px] font-bold shrink-0 whitespace-nowrap ${
              isIsekai ? 'text-[#5829E0]' : 'text-[#27E5FF]'
            }`}
          >
            ดูรายละเอียด ›
          </span>
        </button>
      </div>
    </header>
  );
};
