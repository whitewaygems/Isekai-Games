import React from 'react';
import { GameState, MonthlyFocusType, SpeedMultiplier } from '../types/game';
import { MONTHLY_FOCUS_DEFINITIONS } from '../data/common';

export type ActiveTabId =
  | 'main'
  | 'character'
  | 'skills'
  | 'inventory'
  | 'relationships'
  | 'career'
  | 'family'
  | 'business'
  | 'organization'
  | 'assets'
  | 'society'
  | 'world_story'
  | 'world'
  | 'dungeon'
  | 'legacy'
  | 'settings'
  | 'saveload';

export const SPEED_MULTIPLIERS: SpeedMultiplier[] = [1, 2, 4, 6, 8, 10];

interface BottomControlDockProps {
  state: GameState;
  activeTab: ActiveTabId;
  onSelectTab: (tab: ActiveTabId) => void;
  onChangeFocus: (focus: MonthlyFocusType) => void;
  onNextMonth: () => void;
  onToggleAutoPlay: () => void;
  speedMultiplier: SpeedMultiplier;
  onChangeSpeed: (speed: SpeedMultiplier) => void;
}

const FOCUS_ICONS: Record<MonthlyFocusType, string> = {
  physical: '💪',
  study: '📚',
  power: '✨',
  work: '💰',
  social: '🤝',
  adventure: '⚔️',
  rest: '🌿'
};

export const BottomControlDock: React.FC<BottomControlDockProps> = ({
  state,
  activeTab,
  onSelectTab,
  onChangeFocus,
  onNextMonth,
  onToggleAutoPlay,
  speedMultiplier,
  onChangeSpeed
}) => {
  const { character, currentFocus, pendingEvent, lastOutcomeBanner, playbackMode } = state;
  const ageYears = Math.floor(character.ageMonths / 12);
  const isIsekai = character.world === 'isekai';
  const isModalBlocking =
    pendingEvent !== null ||
    lastOutcomeBanner !== null ||
    Boolean(state.phase104?.activeMilestonePresentation) ||
    playbackMode === 'PAUSED_BY_MILESTONE';
  const isAutoRunning = playbackMode === 'RUNNING';

  const navTabs: { id: ActiveTabId; label: string; icon: string }[] = [
    { id: 'main', label: 'หน้าหลัก', icon: isIsekai ? '📖' : '💠' },
    { id: 'character', label: 'ตัวละคร', icon: '👤' },
    { id: 'skills', label: 'พลัง/วิชา', icon: '✨' },
    { id: 'inventory', label: 'ยุทธภัณฑ์', icon: '🗡️' },
    { id: 'relationships', label: 'สัมพันธ์', icon: '🤝' },
    { id: 'career', label: 'อาชีพและโอกาส', icon: '📜' },
    { id: 'family', label: 'ครอบครัว', icon: '🏡' },
    { id: 'business', label: 'เศรษฐกิจและการค้า', icon: '🏪' },
    { id: 'organization', label: 'องค์กรของฉัน', icon: '🏰' },
    { id: 'assets', label: 'ทรัพย์สิน/หนี้', icon: '💰' },
    { id: 'society', label: 'การศึกษา/สังคม', icon: '🎓' },
    { id: 'dungeon', label: 'ภารกิจ/ผจญภัย', icon: '⛩️' },
    { id: 'world_story', label: 'เนื้อเรื่องโลก', icon: isIsekai ? '👑' : '🌌' },
    { id: 'world', label: 'ข่าวโลก', icon: '🌐' },
    { id: 'legacy', label: 'จดหมายเหตุ', icon: '🏛️' },
    { id: 'saveload', label: 'บันทึก', icon: '💾' },
    { id: 'settings', label: 'ตั้งค่า/QA', icon: '⚙️' }
  ];

  const footerSurface = isIsekai
    ? 'bg-gradient-to-r from-[#E9DFFF] via-[#F7F2FF] to-[#E2F3FF] border-[#7549F8]/30 text-[#1E1438]'
    : 'bg-gradient-to-r from-[#0E193B] via-[#13224E] to-[#1A1F4D] border-[#27E5FF]/35 text-[#F0F7FF]';

  return (
    <footer
      className={`shrink-0 border-t px-2.5 sm:px-4 pt-2 pb-[calc(0.45rem+var(--safe-bottom))] transition-colors ${footerSurface}`}
    >
      <div className="max-w-5xl mx-auto flex flex-col gap-1.5">
        {/* Row 1: Compact Monthly Focus Bar (Changeable anytime even during Auto Play) */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span
            className={`text-[11px] font-bold shrink-0 ${
              isIsekai ? 'text-[#53447A]' : 'text-[#9EC5FF]'
            }`}
          >
            Focus:
          </span>
          {MONTHLY_FOCUS_DEFINITIONS.map((f) => {
            const locked = ageYears < f.minAgeYears;
            const isSelected = currentFocus === f.id;
            return (
              <button
                key={f.id}
                type="button"
                disabled={locked}
                onClick={() => onChangeFocus(f.id)}
                title={
                  locked
                    ? `ปลดล็อกเมื่ออายุ ${f.minAgeYears} ปี`
                    : f.description[character.world]
                }
                className={`min-h-[44px] px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 border flex items-center gap-1 ${
                  locked
                    ? 'opacity-35 cursor-not-allowed bg-black/10 border-transparent'
                    : isSelected
                    ? isIsekai
                      ? 'bg-[#7549F8] text-white border-[#7549F8] shadow-sm shadow-[#7549F8]/30'
                      : 'bg-[#27E5FF] text-[#09122C] border-[#27E5FF] shadow-sm shadow-[#27E5FF]/30'
                    : isIsekai
                    ? 'bg-white/80 border-[#7549F8]/25 text-[#3B2B63] hover:bg-white'
                    : 'bg-[#0A132E]/80 border-[#27E5FF]/25 text-[#C7DEFF] hover:bg-[#0A132E]'
                }`}
              >
                <span>{FOCUS_ICONS[f.id]}</span>
                <span>{f.name}</span>
                {locked && <span className="text-[10px]">({f.minAgeYears}+)</span>}
              </button>
            );
          })}
        </div>

        {/* Row 2: Play/Pause + Manual Step + Speed x1 x2 x4 x6 x8 x10 */}
        <div className="flex items-center justify-between gap-1.5">
          {/* Play/Pause & +1 Month */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={isModalBlocking || !character.alive}
              onClick={onToggleAutoPlay}
              aria-label={isAutoRunning ? 'หยุดเล่นอัตโนมัติ (Pause)' : 'เริ่มเล่นอัตโนมัติ (Play)'}
              className={`min-h-[44px] px-3.5 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold border transition-all whitespace-nowrap flex items-center gap-1.5 ${
                isModalBlocking || !character.alive
                  ? 'opacity-40 cursor-not-allowed bg-black/20 border-transparent'
                  : isAutoRunning
                  ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-white border-rose-300 shadow-md shadow-rose-500/25'
                  : isIsekai
                  ? 'bg-gradient-to-r from-[#37D9A0] to-[#17B882] text-[#05291D] border-[#37D9A0] shadow-md shadow-[#37D9A0]/25 hover:brightness-105'
                  : 'bg-gradient-to-r from-[#27E5FF] to-[#3578FF] text-[#07112B] border-[#27E5FF] shadow-md shadow-[#27E5FF]/25 hover:brightness-110'
              }`}
            >
              <span>{isAutoRunning ? '⏸ หยุด (Pause)' : '▶ เล่นอัตโนมัติ (Auto)'}</span>
            </button>

            <button
              type="button"
              disabled={isModalBlocking || !character.alive}
              onClick={onNextMonth}
              title="เดินเวลาทีละ 1 เดือน"
              className={`min-h-[44px] min-w-[44px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-all whitespace-nowrap ${
                isModalBlocking || !character.alive
                  ? 'opacity-40 cursor-not-allowed bg-black/15 border-transparent'
                  : isIsekai
                  ? 'bg-white border-[#7549F8]/30 text-[#4B23C9] hover:bg-[#F3ECFF]'
                  : 'bg-[#172859] border-[#27E5FF]/35 text-[#27E5FF] hover:bg-[#1E3370]'
              }`}
            >
              +1 เดือน
            </button>
          </div>

          {/* 6 Speed Buttons: x1 x2 x4 x6 x8 x10 */}
          <div
            className={`flex items-center gap-0.5 p-1 rounded-xl border overflow-x-auto no-scrollbar ${
              isIsekai
                ? 'bg-white/85 border-[#7549F8]/25'
                : 'bg-[#09122C]/85 border-[#27E5FF]/30'
            }`}
          >
            {SPEED_MULTIPLIERS.map((sp) => {
              const active = speedMultiplier === sp;
              return (
                <button
                  key={sp}
                  type="button"
                  onClick={() => onChangeSpeed(sp)}
                  className={`min-h-[44px] min-w-[44px] px-2 py-1 rounded-lg font-mono-num text-xs font-extrabold transition-all shrink-0 ${
                    active
                      ? isIsekai
                        ? 'bg-[#7549F8] text-white shadow-sm'
                        : 'bg-[#27E5FF] text-[#09122C] shadow-sm'
                      : isIsekai
                      ? 'text-[#53447A] hover:bg-[#E9DFFF]'
                      : 'text-[#9EC5FF] hover:bg-[#172A5E]'
                  }`}
                >
                  x{sp}
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 3: Compact Bottom Navigation Bar */}
        <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar pt-1 border-t border-current/10">
          {navTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`min-h-[44px] px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-1 ${
                  active
                    ? isIsekai
                      ? 'bg-[#7549F8] text-white shadow-sm'
                      : 'bg-[#3578FF] text-white border border-[#27E5FF]/60 shadow-sm'
                    : isIsekai
                    ? 'text-[#4B3B75] hover:bg-white/70'
                    : 'text-[#9EC5FF] hover:bg-white/10'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </footer>
  );
};
