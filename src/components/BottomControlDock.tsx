import React, { useRef, useState } from 'react';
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

const focusNames: Record<MonthlyFocusType, string> = {
  rest: 'พักผ่อน', social: 'พบปะ', study: 'ศึกษา', physical: 'ฝึกร่างกาย',
  power: 'ฝึกพลัง', work: 'ทำงาน', adventure: 'ผจญภัย'
};

export const BottomControlDock: React.FC<BottomControlDockProps> = ({
  state,
  activeTab,
  onSelectTab,
  onChangeFocus,
  onNextMonth,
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

  const navTabs: { id: ActiveTabId; label: string; icon: string }[] = [
    { id: 'main', label: 'ชีวิต', icon: isIsekai ? '📖' : '💠' },
    { id: 'character', label: 'ตัวละคร', icon: '👤' },
    { id: 'skills', label: 'พลัง', icon: '✨' },
    { id: 'inventory', label: 'ยุทธภัณฑ์', icon: '🗡️' },
    { id: 'relationships', label: 'ผู้คน', icon: '🤝' },
    { id: 'career', label: 'อาชีพ', icon: '📜' },
    { id: 'family', label: 'ครอบครัว', icon: '🏡' },
    { id: 'business', label: 'การค้า', icon: '🏪' },
    { id: 'organization', label: 'องค์กรของฉัน', icon: '🏰' },
    { id: 'assets', label: 'ทรัพย์สิน', icon: '💰' },
    { id: 'society', label: 'การศึกษา', icon: '🎓' },
    { id: 'dungeon', label: 'ผจญภัย', icon: '⛩️' },
    { id: 'world_story', label: 'เนื้อเรื่องโลก', icon: isIsekai ? '👑' : '🌌' },
    { id: 'world', label: 'ข่าวโลก', icon: '🌐' },
    { id: 'legacy', label: 'จดหมายเหตุ', icon: '🏛️' },
    { id: 'saveload', label: 'บันทึก', icon: '💾' },
    { id: 'settings', label: 'ตั้งค่า', icon: '⚙️' }
  ];

  const footerSurface = isIsekai
    ? 'bg-gradient-to-r from-[#E9DFFF] via-[#F7F2FF] to-[#E2F3FF] border-[#7549F8]/30 text-[#1E1438]'
    : 'bg-gradient-to-r from-[#0E193B] via-[#13224E] to-[#1A1F4D] border-[#27E5FF]/35 text-[#F0F7FF]';

  const dialog = useRef<HTMLDialogElement>(null);
  const [panel, setPanel] = useState<'focus' | 'menu'>('menu');
  const primary: ActiveTabId[] = ['main', 'character', 'skills', 'relationships'];
  const groups: { name: string; tabs: ActiveTabId[] }[] = [
    { name: 'ชีวิตประจำวัน', tabs: ['family', 'society', 'career'] },
    { name: 'การผจญภัย', tabs: ['inventory', 'dungeon', 'organization'] },
    { name: 'โลกและทรัพย์สิน', tabs: ['world_story', 'world', 'legacy', 'business', 'assets'] },
    { name: 'เกม', tabs: ['saveload', 'settings'] }
  ];
  const selected = MONTHLY_FOCUS_DEFINITIONS.find(f => f.id === currentFocus);
  const open = (next: 'focus' | 'menu') => {
    if (isModalBlocking || !dialog.current) return;
    setPanel(next);
    dialog.current.showModal();
    onPanelChange(true);
  };
  const activeStyle = isIsekai ? 'bg-[#6739D3] text-white' : 'bg-[#27E5FF] text-[#071635]';
  const quiet = isIsekai ? 'bg-white/80 text-[#412679] border-[#7549F8]/25' :
    'bg-[#0C183C] text-[#D4E8FF] border-[#5886CE]/40';
  const control = 'min-w-0 min-h-[44px] rounded-xl font-bold text-xs border ' + quiet;
  const renderTab = (id: ActiveTabId) => {
    const tab = navTabs.find(t => t.id === id)!;
    return (
      <button key={id} type="button" aria-current={id === activeTab ? 'page' : undefined}
        disabled={isModalBlocking} onClick={() => {
          dialog.current?.close();
          onSelectTab(id);
        }}
        className={`min-w-0 min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold ${id === activeTab ? activeStyle : 'hover:bg-current/10'}`}>
        <span aria-hidden="true" className="text-base leading-5">{tab.icon}</span>
        <span>{tab.label}</span>
      </button>
    );
  };
  const more = !primary.includes(activeTab);

  return (
    <footer className={`shrink-0 border-t px-2 pt-1.5 pb-[calc(0.35rem+var(--safe-bottom,0px))] ${footerSurface}`}>
      <div className="max-w-3xl mx-auto space-y-1.5">
        {activeTab === 'main' && character.alive && state.status === 'PLAYING' && (
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(68px,0.8fr)_68px_60px] gap-1.5">
            <button type="button" onClick={() => open('focus')} disabled={isModalBlocking}
              className={control + ' px-1'} aria-haspopup="dialog">
              <span className="block text-[10px] opacity-75">เป้าหมาย ▾</span>
              <span className="block truncate">{selected ? focusNames[selected.id] : 'เลือกกิจกรรม'}</span>
            </button>
            <button type="button" onClick={onToggleAutoPlay} disabled={isModalBlocking}
              aria-label={isAutoRunning ? 'หยุดเล่นอัตโนมัติ' : 'เล่นอัตโนมัติ'} aria-pressed={isAutoRunning}
              className={`min-h-[44px] rounded-xl text-xs font-extrabold ${isAutoRunning ? 'bg-amber-300 text-amber-950' : activeStyle}`}>
              {isAutoRunning ? 'Ⅱ หยุด' : '▶ ออโต้'}
            </button>
            <button type="button" onClick={onNextMonth} disabled={isModalBlocking}
              className={control}>+1 เดือน</button>
            <select aria-label="ความเร็วในการเล่นอัตโนมัติ" className={control + ' text-center'}
              value={speedMultiplier} disabled={isModalBlocking}
              onChange={e => onChangeSpeed(Number(e.target.value) as SpeedMultiplier)}>
              {SPEED_MULTIPLIERS.map(speed => <option key={speed} value={speed}>×{speed}</option>)}
            </select>
          </div>
        )}
        <nav aria-label="เมนูเกม" className="grid grid-cols-5 gap-1 border-t border-current/10 pt-1">
          {primary.map(renderTab)}
          <button type="button" disabled={isModalBlocking} aria-haspopup="dialog"
            onClick={() => open('menu')}
            className={`min-w-0 min-h-[48px] flex flex-col items-center justify-center rounded-xl text-[11px] font-bold ${more ? activeStyle : ''}`}>
            <span className="leading-5 text-base" aria-hidden="true">•••</span>
            <span className="truncate max-w-full">{more ? navTabs.find(t => t.id === activeTab)?.label : 'เพิ่มเติม'}</span>
          </button>
        </nav>
      </div>
      <dialog ref={dialog} aria-label={panel === 'focus' ? 'เป้าหมายรายเดือน' : 'เมนูเพิ่มเติม'}
        onClose={() => onPanelChange(false)}
        onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
        className={`m-auto w-[94vw] max-w-md max-h-[85dvh] overflow-y-auto overscroll-contain rounded-3xl p-0 shadow-2xl backdrop:bg-black/65 ${footerSurface}`}>
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold">{panel === 'focus' ? 'เดือนนี้อยากทำอะไร' : 'เมนูเพิ่มเติม'}</h2>
            <button type="button" className={control + ' px-4'} onClick={() => dialog.current?.close()}>ปิด</button>
          </div>
          {panel === 'menu' ? groups.map(group => (
            <section key={group.name}>
              <h3 className="text-xs font-bold opacity-75 mb-1">{group.name}</h3>
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-black/5 py-1">{group.tabs.map(renderTab)}</div>
            </section>
          )) : (
            <div className="space-y-1.5">
              <p className="text-xs mb-3">ทำกิจกรรมนี้ทุกเดือนจนกว่าจะเปลี่ยนเป้าหมาย</p>
              {MONTHLY_FOCUS_DEFINITIONS.map(f => {
                const locked = ageYears < f.minAgeYears;
                const active = f.id === currentFocus;
                return (
                  <button type="button" key={f.id} disabled={locked} aria-pressed={active}
                    onClick={() => { onChangeFocus(f.id); dialog.current?.close(); }}
                    className={`w-full rounded-xl text-left p-3 text-sm disabled:opacity-60 ${active ? activeStyle : quiet}`}>
                    <span className="font-bold">{FOCUS_ICONS[f.id]} {f.name}{active && ' ✓'}</span>
                    <span className="block text-xs mt-1">{locked ? 'เลือกได้เมื่ออายุ ' + f.minAgeYears + ' ปี' : f.description[character.world]}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </dialog>
    </footer>
  );
};
