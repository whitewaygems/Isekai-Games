import React from 'react';
import { GameState } from '../types/game';
import type { ActiveTabId } from './BottomControlDock';
import {
  NAV_GROUPS,
  TAB_DISPLAY_META,
  getNavGroupForTab,
  getUnlockedTabsForGroup
} from '../engine/ProgressiveDisclosure';

interface SecondaryGroupSubTabsProps {
  state: GameState;
  activeTab: Exclude<ActiveTabId, 'main'>;
  onSelectTab: (tab: ActiveTabId) => void;
}

export const SecondaryGroupSubTabs: React.FC<SecondaryGroupSubTabsProps> = ({
  state,
  activeTab,
  onSelectTab
}) => {
  const isIsekai = state.character.world === 'isekai';
  const groupId = getNavGroupForTab(activeTab);

  // For saveload/settings opened via top-right menu, show a clean return strip
  if (!groupId || groupId === 'life') {
    const meta = TAB_DISPLAY_META[activeTab];
    return (
      <div
        className={`mb-2.5 flex items-center justify-between gap-2 px-3 py-2 rounded-xl border ${
          isIsekai
            ? 'bg-white/85 border-[#7549F8]/25 text-[#2B1B54]'
            : 'bg-[#101D43]/90 border-[#27E5FF]/30 text-[#F0F7FF]'
        }`}
      >
        <div className="font-bold text-sm flex items-center gap-1.5 min-w-0 truncate">
          <span aria-hidden="true">{meta.icon(isIsekai)}</span>
          <span className="truncate">{meta.label}</span>
        </div>
        <button
          type="button"
          onClick={() => onSelectTab('main')}
          className={`min-h-[40px] px-3 rounded-lg text-xs font-bold shrink-0 whitespace-nowrap ${
            isIsekai
              ? 'bg-[#6739D3] text-white'
              : 'bg-[#27E5FF] text-[#071635]'
          }`}
        >
          ← กลับหน้าชีวิต
        </button>
      </div>
    );
  }

  const groupDef = NAV_GROUPS.find((g) => g.id === groupId);
  if (!groupDef) return null;

  const unlockedTabs = getUnlockedTabsForGroup(state, groupId);
  const lockedCount = groupDef.tabs.length - unlockedTabs.length;

  return (
    <div
      className={`mb-2.5 px-2.5 py-2 rounded-2xl border space-y-1.5 ${
        isIsekai
          ? 'bg-white/85 border-[#7549F8]/25 text-[#2B1B54]'
          : 'bg-[#101D43]/90 border-[#27E5FF]/30 text-[#F0F7FF]'
      }`}
    >
      <div className="flex items-center justify-between gap-2 px-0.5">
        <span className="text-xs font-bold opacity-80">
          {groupDef.icon(isIsekai)} {groupDef.label}
        </span>
        {lockedCount > 0 && (
          <span className="text-[11px] opacity-65">
            อีก {lockedCount} ระบบจะเปิดเมื่อเติบโตขึ้น
          </span>
        )}
      </div>

      <div
        role="tablist"
        aria-label={`หมวดย่อยของ${groupDef.label}`}
        className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
      >
        {unlockedTabs.map((tabId) => {
          const meta = TAB_DISPLAY_META[tabId];
          const isActive = activeTab === tabId;
          return (
            <button
              key={tabId}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectTab(tabId)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors active:scale-[0.98] ${
                isActive
                  ? isIsekai
                    ? 'bg-[#6739D3] text-white shadow-sm'
                    : 'bg-[#27E5FF] text-[#071635] shadow-sm'
                  : isIsekai
                  ? 'bg-[#F4EEFF] text-[#45278C] hover:bg-[#EAE0FF]'
                  : 'bg-[#0B1430]/80 text-[#BFD9FF] hover:bg-[#172A5E]'
              }`}
            >
              <span aria-hidden="true">{meta.icon(isIsekai)}</span>
              <span>{meta.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
