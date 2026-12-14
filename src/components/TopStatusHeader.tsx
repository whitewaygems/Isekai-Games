import React from 'react';
import { GameState } from '../types/game';
import { TimeEngine } from '../engine/TimeEngine';
import { AdaptiveLifeEngine } from '../engine/AdaptiveLifeEngine';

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
  const { character, world } = state;
  const isIsekai = character.world === 'isekai';
  const powerVM = AdaptiveLifeEngine.buildPowerStatusViewModel(state);

  const headerSurface = isIsekai
    ? 'bg-gradient-to-r from-[#E9DFFF] via-[#F7F2FF] to-[#E0F2FE] border-[#7549F8]/30 text-[#1E1438]'
    : 'bg-gradient-to-r from-[#101D43] via-[#17285C] to-[#1A2151] border-[#27E5FF]/35 text-[#F0F7FF]';

  const avatarCardClass = isIsekai
    ? 'bg-gradient-to-br from-[#7549F8] to-[#55C8FF] text-white shadow-md shadow-[#7549F8]/25'
    : 'bg-gradient-to-br from-[#3578FF] to-[#27E5FF] text-[#09122C] shadow-md shadow-[#27E5FF]/25';

  const pillSurface = isIsekai
    ? 'bg-white/80 hover:bg-white border-[#7549F8]/25 text-[#1E1438]'
    : 'bg-[#0B1430]/75 hover:bg-[#0B1430] border-[#27E5FF]/30 text-[#F0F7FF]';

  const accentBadge = isIsekai
    ? 'bg-[#7549F8]/15 text-[#5829E0] border-[#7549F8]/35'
    : 'bg-[#27E5FF]/15 text-[#27E5FF] border-[#27E5FF]/40';

  const powerStatusBadge =
    powerVM.statusCode === 'AWAKENED' || powerVM.statusCode === 'POWER_AVAILABLE'
      ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/40'
      : powerVM.statusCode === 'POWER_SEALED' ||
        powerVM.statusCode === 'POWER_DORMANT' ||
        powerVM.statusCode === 'POWER_LOST'
      ? 'bg-rose-500/15 text-rose-500 border-rose-500/40'
      : 'bg-amber-500/15 text-amber-500 border-amber-500/40';

  const hpPct = Math.max(0, Math.min(100, Math.round(character.stats.hp)));
  const moodPct = Math.max(0, Math.min(100, Math.round(character.stats.mood)));

  return (
    <header className={`shrink-0 border-b px-2.5 sm:px-4 py-2 transition-colors ${headerSurface}`}>
      <div className="max-w-5xl mx-auto flex flex-col gap-1.5">
        {/* Row 1: Clickable Character Summary Card + Action Buttons */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onOpenStatsPopup}
            aria-label="เปิดหน้าต่างสถานะตัวละคร"
            className={`flex-1 min-w-0 min-h-[46px] flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl border text-left transition-all ${pillSurface}`}
          >
            {/* Avatar Badge */}
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-base shrink-0 ${avatarCardClass}`}
            >
              {isIsekai ? '✦' : '◈'}
            </div>

            {/* Identity & Age/Rank/Power Summary */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-bold text-sm sm:text-base truncate">
                  {character.name}
                </span>
                {activeSlotId && (
                  <span className="text-[10px] font-mono-num font-bold px-1.5 py-0.5 rounded bg-black/15 dark:bg-white/10">
                    S0{activeSlotId}
                  </span>
                )}
                {(state.generationNumber || 1) > 1 && (
                  <span className="text-[10px] font-mono-num font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-500 border border-amber-500/40 shrink-0">
                    รุ่น {state.generationNumber}
                  </span>
                )}
                <span
                  className={`text-[11px] font-mono-num font-bold px-1.5 py-0.5 rounded-md border shrink-0 ${accentBadge}`}
                >
                  {character.rank === 'NONE'
                    ? isIsekai
                      ? 'ยังไม่ลงทะเบียนกิลด์'
                      : 'พลเรือน'
                    : `Rank ${character.rank}`}
                </span>
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border shrink-0 ${powerStatusBadge}`}
                  title={powerVM.compactHeaderSummary}
                >
                  {powerVM.statusLabelThai}
                </span>
              </div>
              <div
                className={`text-xs truncate flex items-center gap-1.5 ${
                  isIsekai ? 'text-[#53447A]' : 'text-[#9EC5FF]'
                }`}
              >
                <span className="font-mono-num font-semibold">
                  อายุ {TimeEngine.formatLifeAge(character.ageMonths)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{character.careerName}</span>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span className="hidden sm:inline font-mono-num font-semibold">
                  MANA {powerVM.manaDisplay} · พลังรบ {powerVM.effectiveCombatPower}
                </span>
              </div>
            </div>

            {/* Stats CTA Indicator */}
            <span
              className={`hidden xs:inline-flex items-center px-2 py-1 rounded-lg text-[11px] font-bold shrink-0 ${
                isIsekai
                  ? 'bg-[#7549F8] text-white'
                  : 'bg-[#27E5FF] text-[#09122C]'
              }`}
            >
              สถานะ
            </span>
          </button>

          {/* Right Quick Buttons: Save, Pause Menu, New Life */}
          <div className="flex items-center gap-1.5 shrink-0">
            {onQuickSave && (
              <button
                type="button"
                onClick={onQuickSave}
                title="บันทึกเกมลงในช่องเซฟปัจจุบันทันที"
                className={`min-h-[46px] px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all whitespace-nowrap ${pillSurface}`}
              >
                💾 <span className="hidden md:inline">บันทึก</span>
              </button>
            )}
            {onOpenPauseMenu && (
              <button
                type="button"
                onClick={onOpenPauseMenu}
                className={`min-h-[46px] px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-bold transition-all whitespace-nowrap ${
                  isIsekai
                    ? 'bg-[#7549F8] text-white border-[#5829E0] hover:brightness-110 shadow-sm'
                    : 'bg-[#172A5E] text-[#27E5FF] border-[#27E5FF]/50 hover:bg-[#1F3778] shadow-sm'
                }`}
              >
                ☰ เมนู
              </button>
            )}
            <button
              type="button"
              onClick={onOpenNewLife}
              className={`hidden sm:inline-flex items-center min-h-[46px] px-3 py-1.5 rounded-xl border text-xs font-bold transition-all whitespace-nowrap ${
                isIsekai
                  ? 'bg-gradient-to-r from-[#FFC857] to-[#FFAE34] text-[#2A1905] border-[#E0991B]/50 hover:brightness-105 shadow-sm'
                  : 'bg-gradient-to-r from-[#8B5CF6] to-[#3578FF] text-white border-[#BC8CFF]/50 hover:brightness-110 shadow-sm'
              }`}
            >
              เริ่มชีวิตใหม่
            </button>
          </div>
        </div>

        {/* Row 2: Compact Vital & Power Bar Strip (Clickable to open Character Stats Popup) */}
        <div
          onClick={onOpenStatsPopup}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onOpenStatsPopup();
          }}
          className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-xs cursor-pointer select-none"
        >
          {/* HP Bar */}
          <div
            className={`px-2.5 py-1 rounded-lg border flex flex-col justify-center gap-0.5 ${pillSurface}`}
          >
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold">HP</span>
              <span className="font-mono-num font-bold text-[#10B981]">
                {hpPct}/100
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-black/20 overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${
                  hpPct >= 60
                    ? 'bg-[#37D9A0]'
                    : hpPct >= 30
                    ? 'bg-[#FFC857]'
                    : 'bg-[#F43F5E]'
                }`}
                style={{ width: `${hpPct}%` }}
              />
            </div>
          </div>

          {/* Mood Bar */}
          <div
            className={`px-2.5 py-1 rounded-lg border flex flex-col justify-center gap-0.5 ${pillSurface}`}
          >
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold">Mood</span>
              <span
                className={`font-mono-num font-bold ${
                  isIsekai ? 'text-[#7549F8]' : 'text-[#27E5FF]'
                }`}
              >
                {moodPct}/100
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-black/20 overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${
                  isIsekai ? 'bg-[#7549F8]' : 'bg-[#27E5FF]'
                }`}
                style={{ width: `${moodPct}%` }}
              />
            </div>
          </div>

          {/* Power & Mana Compact Card */}
          <div
            className={`px-2.5 py-1 rounded-lg border flex items-center justify-between gap-1 ${pillSurface}`}
            title={powerVM.compactHeaderSummary}
          >
            <span className="text-[11px] font-semibold truncate">
              {isIsekai ? 'พลังเวท/รบ' : 'พลังฮันเตอร์'}
            </span>
            <span
              className={`font-mono-num font-bold text-[11px] shrink-0 ${
                isIsekai ? 'text-[#7549F8]' : 'text-[#27E5FF]'
              }`}
            >
              ⚡ {powerVM.effectiveCombatPower} · M:{powerVM.manaCurrent}
            </span>
          </div>

          {/* Money */}
          <div
            className={`px-2.5 py-1 rounded-lg border flex items-center justify-between ${pillSurface}`}
          >
            <span className="text-[11px] font-semibold">เงิน</span>
            <span
              className={`font-mono-num font-bold text-xs ${
                isIsekai ? 'text-[#B46900]' : 'text-[#FFC857]'
              }`}
            >
              {character.stats.money.toLocaleString()} 🪙
            </span>
          </div>

          {/* World Threat (Visible on sm+) */}
          <div
            className={`hidden sm:flex px-2.5 py-1 rounded-lg border items-center justify-between ${pillSurface}`}
          >
            <span className="text-[11px] truncate mr-1">{world.primaryCityName}</span>
            <span className="font-mono-num font-semibold text-[11px] shrink-0">
              ภัย {world.threatLevel}%
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
