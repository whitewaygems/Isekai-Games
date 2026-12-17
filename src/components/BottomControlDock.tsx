import React, { useMemo, useRef, useState } from 'react';
import { GameState, MonthlyFocusType, SpeedMultiplier } from '../types/game';
import {
  MONTHLY_FOCUS_DEFINITIONS,
  SIMPLIFIED_FOCUS_GROUPS,
  SimplifiedFocusGroupId
} from '../data/common';
import {
  NAV_GROUPS,
  NavGroupId,
  getGroupUnlockHint,
  getNavGroupForTab,
  getUnlockedTabsForGroup,
  loadRememberedFocusSubChoices,
  saveRememberedFocusSubChoice
} from '../engine/ProgressiveDisclosure';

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
  onLockedNotice?: (message: string) => void;
  onChangeFocus: (focus: MonthlyFocusType) => void;
  onNextMonth: () => void;
  onSkipToNextEvent: () => void;
  isSkippingToEvent?: boolean;
  onPanelChange: (open: boolean) => void;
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

const FOCUS_SHORT_NAMES: Record<MonthlyFocusType, string> = {
  rest: 'พักผ่อน',
  social: 'เข้าสังคม',
  study: 'ความรู้',
  physical: 'ร่างกาย',
  power: 'พลัง',
  work: 'ทำงาน',
  adventure: 'ผจญภัย'
};

function getFocusGroupId(focus: MonthlyFocusType): SimplifiedFocusGroupId {
  if (focus === 'study' || focus === 'physical' || focus === 'power') return 'train';
  if (focus === 'work' || focus === 'adventure') return 'career_action';
  if (focus === 'social') return 'social';
  return 'rest';
}

export const BottomControlDock: React.FC<BottomControlDockProps> = ({
  state,
  activeTab,
  onSelectTab,
  onLockedNotice,
  onChangeFocus,
  onNextMonth,
  onSkipToNextEvent,
  isSkippingToEvent = false,
  onPanelChange,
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

  const footerSurface = isIsekai
    ? 'bg-gradient-to-r from-[#E9DFFF] via-[#F7F2FF] to-[#E2F3FF] border-[#7549F8]/30 text-[#1E1438]'
    : 'bg-gradient-to-r from-[#0E193B] via-[#13224E] to-[#1A1F4D] border-[#27E5FF]/35 text-[#F0F7FF]';

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [expandedFocusGroup, setExpandedFocusGroup] = useState<SimplifiedFocusGroupId | null>(null);
  const [lastTabByGroup, setLastTabByGroup] = useState<Partial<Record<NavGroupId, ActiveTabId>>>({});

  const activeGroupId = getNavGroupForTab(activeTab);
  const activeFocusGroup = getFocusGroupId(currentFocus);
  const rememberedSubs = useMemo(() => loadRememberedFocusSubChoices(), [currentFocus]);

  const openFocusDialog = () => {
    if (isModalBlocking || !dialogRef.current) return;
    // Pre-expand multi-option group if it is currently active so player sees active sub-choice immediately
    if (activeFocusGroup === 'train' || activeFocusGroup === 'career_action') {
      setExpandedFocusGroup(activeFocusGroup);
    } else {
      setExpandedFocusGroup(null);
    }
    dialogRef.current.showModal();
    onPanelChange(true);
  };

  const handleSelectSubFocus = (focusId: MonthlyFocusType) => {
    saveRememberedFocusSubChoice(focusId);
    onChangeFocus(focusId);
    dialogRef.current?.close();
  };

  const handleSelectGroup = (groupId: NavGroupId) => {
    if (isModalBlocking) return;
    const unlockedTabs = getUnlockedTabsForGroup(state, groupId);
    if (unlockedTabs.length === 0) {
      onLockedNotice?.(getGroupUnlockHint(state, groupId));
      return;
    }

    // If user is already inside this group, keep current tab (or return to main for 'life')
    if (activeGroupId === groupId) {
      return;
    }

    const remembered = lastTabByGroup[groupId];
    const targetTab =
      remembered && unlockedTabs.includes(remembered) ? remembered : unlockedTabs[0];

    setLastTabByGroup((prev) => ({ ...prev, [groupId]: targetTab }));
    onSelectTab(targetTab);
  };

  // Sync lastTabByGroup whenever activeTab changes from external links or sub-tab clicks
  React.useEffect(() => {
    const grp = getNavGroupForTab(activeTab);
    if (grp && grp !== 'life') {
      setLastTabByGroup((prev) =>
        prev[grp] === activeTab ? prev : { ...prev, [grp]: activeTab }
      );
    }
  }, [activeTab]);

  const activeStyle = isIsekai
    ? 'bg-[#6739D3] text-white shadow-sm'
    : 'bg-[#27E5FF] text-[#071635] shadow-sm';
  const quietSurface = isIsekai
    ? 'bg-white/85 text-[#3B237A] border-[#7549F8]/25 hover:bg-white'
    : 'bg-[#0C183C] text-[#D4E8FF] border-[#5886CE]/40 hover:bg-[#142557]';
  const controlBtn =
    'min-w-0 min-h-[44px] rounded-xl font-bold text-xs border transition-colors active:scale-[0.98] ' +
    quietSurface;

  const selectedFocusDef = MONTHLY_FOCUS_DEFINITIONS.find((f) => f.id === currentFocus);

  return (
    <footer
      className={`shrink-0 border-t px-2 pt-1.5 pb-[calc(0.35rem+var(--safe-bottom,0px))] ${footerSurface}`}
    >
      <div className="max-w-3xl mx-auto space-y-1.5">
        {activeTab === 'main' && character.alive && state.status === 'PLAYING' && (
          <div className="grid grid-cols-[minmax(0,1.05fr)_minmax(0,1.25fr)_minmax(0,0.85fr)_minmax(0,0.82fr)_40px] sm:grid-cols-[minmax(0,1fr)_minmax(112px,1.15fr)_84px_86px_56px] gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={openFocusDialog}
              disabled={isModalBlocking}
              className={controlBtn + ' px-1.5 sm:px-2 text-left'}
              aria-haspopup="dialog"
              aria-label="เปลี่ยนโฟกัสรายเดือน"
            >
              <span className="block text-[10px] leading-tight opacity-75">โฟกัส ▾</span>
              <span className="block truncate text-[11px] sm:text-xs leading-tight mt-0.5">
                {selectedFocusDef
                  ? `${FOCUS_ICONS[selectedFocusDef.id]} ${FOCUS_SHORT_NAMES[selectedFocusDef.id]}`
                  : 'เลือกโฟกัส'}
              </span>
            </button>

            <button
              type="button"
              onClick={onSkipToNextEvent}
              disabled={isModalBlocking && !isSkippingToEvent}
              aria-label={isSkippingToEvent ? 'หยุดข้ามเดือนว่าง' : 'เดินไปถึงเหตุการณ์ถัดไป'}
              aria-pressed={isSkippingToEvent}
              className={`min-w-0 min-h-[44px] px-1.5 sm:px-2.5 rounded-xl text-[11px] sm:text-xs font-extrabold transition-colors active:scale-[0.98] whitespace-nowrap truncate ${
                isSkippingToEvent ? 'bg-amber-300 text-amber-950' : activeStyle
              }`}
            >
              {isSkippingToEvent ? '⏹ หยุด' : '⏭ เหตุการณ์'}
            </button>

            <button
              type="button"
              onClick={onNextMonth}
              disabled={isModalBlocking}
              className={controlBtn + ' px-1 sm:px-2 text-[11px] sm:text-xs whitespace-nowrap'}
            >
              +1 เดือน
            </button>

            <button
              type="button"
              onClick={onToggleAutoPlay}
              disabled={isModalBlocking}
              aria-label={isAutoRunning ? 'หยุดเล่นอัตโนมัติ' : 'เล่นอัตโนมัติ'}
              aria-pressed={isAutoRunning}
              className={`min-w-0 min-h-[44px] px-1 sm:px-2 rounded-xl text-[11px] sm:text-xs font-extrabold border transition-colors active:scale-[0.98] whitespace-nowrap ${
                isAutoRunning ? 'bg-amber-300 text-amber-950 border-amber-400' : quietSurface
              }`}
            >
              {isAutoRunning ? 'Ⅱ หยุด' : '▶ ออโต้'}
            </button>

            <select
              aria-label="ความเร็วในการเล่นอัตโนมัติ"
              className={controlBtn + ' text-center text-[11px] sm:text-xs px-0.5 sm:px-1'}
              value={speedMultiplier}
              disabled={isModalBlocking}
              onChange={(e) => onChangeSpeed(Number(e.target.value) as SpeedMultiplier)}
            >
              {SPEED_MULTIPLIERS.map((speed) => (
                <option key={speed} value={speed}>
                  ×{speed}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* 5 Primary Navigation Groups */}
        <nav
          aria-label="แถบนำทางหลัก 5 หมวด"
          className="grid grid-cols-5 gap-1 border-t border-current/10 pt-1"
        >
          {NAV_GROUPS.map((group) => {
            const unlockedTabs = getUnlockedTabsForGroup(state, group.id);
            const isLockedGroup = unlockedTabs.length === 0;
            const isCurrentGroup = activeGroupId === group.id;

            return (
              <button
                key={group.id}
                type="button"
                aria-current={isCurrentGroup ? 'page' : undefined}
                disabled={isModalBlocking}
                onClick={() => handleSelectGroup(group.id)}
                className={`min-w-0 min-h-[48px] px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors active:scale-[0.98] ${
                  isCurrentGroup
                    ? activeStyle
                    : isLockedGroup
                    ? 'opacity-50 hover:bg-current/5'
                    : 'hover:bg-current/10'
                }`}
              >
                <span aria-hidden="true" className="text-base leading-5">
                  {isLockedGroup ? '🔒' : group.icon(isIsekai)}
                </span>
                <span className="truncate max-w-full whitespace-nowrap">{group.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Simplified 4-Choice Monthly Focus Dialog with Explicit 1-Tap Sub-Options */}
      <dialog
        ref={dialogRef}
        aria-label="เลือกโฟกัสรายเดือน"
        onClose={() => onPanelChange(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        className={`m-auto w-[94vw] max-w-md max-h-[85dvh] overflow-y-auto overscroll-contain rounded-3xl p-0 shadow-2xl backdrop:bg-black/65 ${footerSurface}`}
      >
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-extrabold text-base">โฟกัสรายเดือน</h2>
              <p className="text-xs opacity-75">ระบบจะจำตัวเลือกนี้ไว้ทุกเดือนจนกว่าคุณจะเปลี่ยน</p>
            </div>
            <button
              type="button"
              className={controlBtn + ' px-4 shrink-0'}
              onClick={() => dialogRef.current?.close()}
            >
              ปิด
            </button>
          </div>

          <div className="space-y-2">
            {SIMPLIFIED_FOCUS_GROUPS.map((group) => {
              const isMulti = group.subFocusIds.length > 1;
              const subDefs = group.subFocusIds
                .map((id) => MONTHLY_FOCUS_DEFINITIONS.find((d) => d.id === id)!)
                .filter(Boolean);
              const unlockedSubDefs = subDefs.filter((d) => ageYears >= d.minAgeYears);
              const allLocked = unlockedSubDefs.length === 0;
              const earliestMinAge = Math.min(...subDefs.map((d) => d.minAgeYears));
              const isActiveGroup = group.subFocusIds.includes(currentFocus);
              const isExpanded = isMulti && expandedFocusGroup === group.id;

              const rememberedSubId =
                group.id === 'train'
                  ? rememberedSubs.train
                  : group.id === 'career_action'
                  ? rememberedSubs.career_action
                  : undefined;

              if (!isMulti) {
                const singleId = group.subFocusIds[0];
                return (
                  <button
                    key={group.id}
                    type="button"
                    aria-pressed={isActiveGroup}
                    onClick={() => handleSelectSubFocus(singleId)}
                    className={`w-full min-h-[56px] rounded-2xl text-left p-3.5 border transition-colors ${
                      isActiveGroup ? activeStyle + ' border-transparent' : quietSurface
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm">
                        {group.icon} {group.label}
                      </span>
                      {isActiveGroup && (
                        <span className="text-xs font-extrabold whitespace-nowrap">ใช้อยู่ ✓</span>
                      )}
                    </div>
                    <span className="block text-xs mt-1 opacity-85">
                      {group.oneLineDesc[character.world]}
                    </span>
                  </button>
                );
              }

              return (
                <div
                  key={group.id}
                  className={`rounded-2xl border overflow-hidden transition-colors ${
                    isActiveGroup
                      ? isIsekai
                        ? 'border-[#6739D3] bg-[#6739D3]/10'
                        : 'border-[#27E5FF] bg-[#27E5FF]/10'
                      : isIsekai
                      ? 'border-[#7549F8]/25 bg-white/80'
                      : 'border-[#5886CE]/40 bg-[#0C183C]'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() =>
                      setExpandedFocusGroup((prev) => (prev === group.id ? null : group.id))
                    }
                    className="w-full min-h-[56px] text-left p-3.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm">
                          {group.icon} {group.label}
                        </span>
                        {isActiveGroup && (
                          <span
                            className={`text-[11px] font-bold ${
                              isIsekai ? 'text-[#6739D3]' : 'text-[#27E5FF]'
                            }`}
                          >
                            · {FOCUS_SHORT_NAMES[currentFocus]} ✓
                          </span>
                        )}
                      </div>
                      <span className="block text-xs mt-0.5 opacity-80">
                        {allLocked
                          ? `ปลดล็อกเมื่ออายุ ${earliestMinAge} ปี`
                          : group.oneLineDesc[character.world]}
                      </span>
                    </div>
                    <span className="text-xs font-bold opacity-75 shrink-0">
                      {isExpanded ? 'ซ่อน ▴' : 'เลือก ▾'}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="px-3 pb-3 pt-1 border-t border-current/10 space-y-1.5">
                      {allLocked ? (
                        <p className="text-xs opacity-80 py-1.5">
                          ตัวเลือกในหมวดนี้จะค่อยๆ เปิดให้เลือกเมื่ออายุครบ {earliestMinAge} ปีขึ้นไป
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 gap-1.5">
                          {subDefs.map((sub) => {
                            const locked = ageYears < sub.minAgeYears;
                            const isSelected = currentFocus === sub.id;
                            const isRemembered = !isSelected && rememberedSubId === sub.id;
                            return (
                              <button
                                key={sub.id}
                                type="button"
                                disabled={locked}
                                aria-pressed={isSelected}
                                onClick={() => handleSelectSubFocus(sub.id)}
                                className={`w-full min-h-[46px] rounded-xl text-left px-3 py-2.5 border transition-colors disabled:opacity-50 ${
                                  isSelected
                                    ? activeStyle + ' border-transparent'
                                    : quietSurface
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-bold text-xs sm:text-sm">
                                    {FOCUS_ICONS[sub.id]} {sub.name}
                                  </span>
                                  <span className="text-[11px] font-bold whitespace-nowrap">
                                    {locked
                                      ? `อายุ ${sub.minAgeYears} ปี+`
                                      : isSelected
                                      ? 'ใช้อยู่ ✓'
                                      : isRemembered
                                      ? 'ล่าสุด'
                                      : ''}
                                  </span>
                                </div>
                                <span className="block text-[11px] mt-0.5 opacity-80">
                                  {locked
                                    ? `เปิดให้เลือกเมื่ออายุ ${sub.minAgeYears} ปี`
                                    : sub.description[character.world]}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </dialog>
    </footer>
  );
};
