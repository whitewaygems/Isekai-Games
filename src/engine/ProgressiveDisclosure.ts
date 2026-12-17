import { GameState, MonthlyFocusType } from '../types/game';
import type { ActiveTabId } from '../components/BottomControlDock';

export type NavGroupId = 'life' | 'me' | 'people' | 'path' | 'world';

export interface NavGroupDefinition {
  id: NavGroupId;
  label: string;
  icon: (isIsekai: boolean) => string;
  tabs: ActiveTabId[];
}

export interface TabDisplayMeta {
  id: ActiveTabId;
  label: string;
  icon: (isIsekai: boolean) => string;
  groupId: NavGroupId | null;
}

export interface TabUnlockStatus {
  unlocked: boolean;
  reasonTh?: string;
}

export interface CurrentGoalViewModel {
  kickerTh: string;
  titleTh: string;
  detailTh: string;
  targetTab?: ActiveTabId;
}

export const NAV_GROUPS: NavGroupDefinition[] = [
  {
    id: 'life',
    label: 'ชีวิต',
    icon: (isIsekai) => (isIsekai ? '📖' : '💠'),
    tabs: ['main']
  },
  {
    id: 'me',
    label: 'ตัวฉัน',
    icon: () => '👤',
    tabs: ['character', 'skills', 'inventory']
  },
  {
    id: 'people',
    label: 'ผู้คน',
    icon: () => '🤝',
    tabs: ['relationships', 'family']
  },
  {
    id: 'path',
    label: 'เส้นทาง',
    icon: () => '🧭',
    tabs: ['society', 'career', 'dungeon', 'business', 'assets', 'organization']
  },
  {
    id: 'world',
    label: 'โลก',
    icon: (isIsekai) => (isIsekai ? '👑' : '🌐'),
    tabs: ['world_story', 'world', 'legacy']
  }
];

export const TAB_DISPLAY_META: Record<ActiveTabId, TabDisplayMeta> = {
  main: { id: 'main', label: 'ชีวิต', icon: (i) => (i ? '📖' : '💠'), groupId: 'life' },
  character: { id: 'character', label: 'ตัวละคร', icon: () => '👤', groupId: 'me' },
  skills: { id: 'skills', label: 'พลัง', icon: () => '✨', groupId: 'me' },
  inventory: { id: 'inventory', label: 'ยุทธภัณฑ์', icon: () => '🗡️', groupId: 'me' },
  relationships: { id: 'relationships', label: 'ผู้คน', icon: () => '🤝', groupId: 'people' },
  family: { id: 'family', label: 'ครอบครัว', icon: () => '🏡', groupId: 'people' },
  society: { id: 'society', label: 'การศึกษา', icon: () => '🎓', groupId: 'path' },
  career: { id: 'career', label: 'อาชีพ', icon: () => '📜', groupId: 'path' },
  dungeon: { id: 'dungeon', label: 'ผจญภัย', icon: () => '⛩️', groupId: 'path' },
  business: { id: 'business', label: 'การค้า', icon: () => '🏪', groupId: 'path' },
  assets: { id: 'assets', label: 'ทรัพย์สิน', icon: () => '💰', groupId: 'path' },
  organization: { id: 'organization', label: 'องค์กร', icon: () => '🏰', groupId: 'path' },
  world_story: { id: 'world_story', label: 'เนื้อเรื่องโลก', icon: (i) => (i ? '👑' : '🌌'), groupId: 'world' },
  world: { id: 'world', label: 'ข่าวโลก', icon: () => '🌐', groupId: 'world' },
  legacy: { id: 'legacy', label: 'จดหมายเหตุ', icon: () => '🏛️', groupId: 'world' },
  saveload: { id: 'saveload', label: 'บันทึก', icon: () => '💾', groupId: null },
  settings: { id: 'settings', label: 'ตั้งค่า', icon: () => '⚙️', groupId: null }
};

export function getNavGroupForTab(tab: ActiveTabId): NavGroupId | null {
  return TAB_DISPLAY_META[tab]?.groupId ?? null;
}

export function getTabUnlockStatus(state: GameState, tab: ActiveTabId): TabUnlockStatus {
  const { character, world } = state;
  const ageYears = Math.floor((character.ageMonths || 0) / 12);
  const isIsekai = character.world === 'isekai';

  switch (tab) {
    case 'main':
    case 'character':
    case 'relationships':
    case 'family':
    case 'world':
    case 'legacy':
    case 'saveload':
    case 'settings':
      return { unlocked: true };

    case 'society': {
      const hasData =
        (state.educationHistory?.length || 0) > 0 || Boolean(state.activeEducation);
      if (ageYears >= 4 || hasData) return { unlocked: true };
      return { unlocked: false, reasonTh: 'การศึกษาจะปลดล็อกเมื่ออายุ 4 ปี' };
    }

    case 'skills': {
      const hasData =
        (character.skills?.length || 0) > 0 ||
        Boolean(character.awakened) ||
        Boolean(character.blessingEvaluated) ||
        Boolean(character.awakeningEvaluated);
      if (ageYears >= 10 || hasData) return { unlocked: true };
      return {
        unlocked: false,
        reasonTh: isIsekai
          ? 'พลังและทักษะจะปลดล็อกเมื่ออายุ 10 ปี หรือเมื่อเริ่มฝึกพลัง'
          : 'พลังและทักษะจะปลดล็อกเมื่ออายุ 10 ปี หรือเมื่อเริ่มปลุกพลัง'
      };
    }

    case 'inventory': {
      const hasData = (character.inventory?.length || 0) > 0;
      if (ageYears >= 10 || hasData) return { unlocked: true };
      return { unlocked: false, reasonTh: 'ยุทธภัณฑ์จะปลดล็อกเมื่ออายุ 10 ปี หรือเมื่อได้รับอุปกรณ์ชิ้นแรก' };
    }

    case 'world_story': {
      const hasData =
        Boolean(world.firstGateOpened) ||
        Boolean(character.blessingEvaluated) ||
        (state.engine2?.continuousStories?.length || 0) > 0;
      if (ageYears >= 12 || hasData) return { unlocked: true };
      return { unlocked: false, reasonTh: 'เนื้อเรื่องโลกจะปลดล็อกเมื่ออายุ 12 ปี' };
    }

    case 'career': {
      const hasCareer = Boolean(
        character.careerId &&
          !['unemployed', 'child', 'infant', 'student'].includes(character.careerId)
      );
      if (ageYears >= 12 || hasCareer) return { unlocked: true };
      return { unlocked: false, reasonTh: 'เส้นทางอาชีพจะปลดล็อกเมื่ออายุ 12 ปี' };
    }

    case 'dungeon': {
      const hasAdventureData =
        (state.dungeonReports?.length || 0) > 0 ||
        Boolean(state.activeMission) ||
        (state.missionHistory?.length || 0) > 0;
      const milestonePassed = isIsekai
        ? Boolean(character.blessingEvaluated) || ageYears >= 12
        : Boolean(world.firstGateOpened) || Boolean(character.awakeningEvaluated) || ageYears >= 12;
      if (milestonePassed || hasAdventureData) return { unlocked: true };
      return {
        unlocked: false,
        reasonTh: isIsekai
          ? 'การผจญภัยจะปลดล็อกหลังพิธีรับพรอายุ 12 ปี'
          : 'การสำรวจเกตจะปลดล็อกหลังเหตุการณ์เกตแรกหรืออายุ 12 ปี'
      };
    }

    case 'assets': {
      const hasAssets = (state.assets?.length || 0) > 0 || (state.debts?.length || 0) > 0;
      if (ageYears >= 16 || hasAssets) return { unlocked: true };
      return { unlocked: false, reasonTh: 'ทรัพย์สินจะปลดล็อกเมื่ออายุ 16 ปี' };
    }

    case 'business': {
      const hasBusiness =
        (state.businessRegistry?.length || 0) > 0 ||
        Object.keys(state.engine2?.globalEconomy?.businessesById || {}).length > 0 ||
        (character.stats?.money || 0) >= 2500;
      if (ageYears >= 16 || hasBusiness) return { unlocked: true };
      return { unlocked: false, reasonTh: 'การค้าและธุรกิจจะปลดล็อกเมื่ออายุ 16 ปี หรือเมื่อมีทุนตั้งต้น' };
    }

    case 'organization': {
      const hasOrg =
        Boolean(state.playerPrimaryOrganizationId) ||
        (state.organizationMemberships?.length || 0) > 0 ||
        ['D', 'C', 'B', 'A', 'S', 'SS', 'SSS'].includes(character.rank);
      if (ageYears >= 18 || hasOrg) return { unlocked: true };
      return { unlocked: false, reasonTh: 'ระบบองค์กรจะปลดล็อกเมื่ออายุ 18 ปี หรือเมื่อมีแรงก์ D ขึ้นไป' };
    }

    default:
      return { unlocked: true };
  }
}

export function getUnlockedTabsForGroup(state: GameState, groupId: NavGroupId): ActiveTabId[] {
  const group = NAV_GROUPS.find((g) => g.id === groupId);
  if (!group) return [];
  return group.tabs.filter((tab) => getTabUnlockStatus(state, tab).unlocked);
}

export function getAllUnlockedProgressiveTabs(state: GameState): ActiveTabId[] {
  const progressiveTabs: ActiveTabId[] = [
    'society',
    'skills',
    'inventory',
    'world_story',
    'career',
    'dungeon',
    'business',
    'assets',
    'organization'
  ];
  return progressiveTabs.filter((tab) => getTabUnlockStatus(state, tab).unlocked);
}

export function getGroupUnlockHint(state: GameState, groupId: NavGroupId): string {
  const group = NAV_GROUPS.find((g) => g.id === groupId);
  if (!group) return 'ระบบนี้ยังไม่ปลดล็อก';
  for (const tab of group.tabs) {
    const status = getTabUnlockStatus(state, tab);
    if (!status.unlocked && status.reasonTh) {
      return status.reasonTh;
    }
  }
  return 'ระบบนี้ยังไม่ปลดล็อก';
}

export function getCurrentGoalSummary(state: GameState): CurrentGoalViewModel {
  const { character, world } = state;
  const ageYears = Math.floor((character.ageMonths || 0) / 12);
  const isIsekai = character.world === 'isekai';

  // 1. Active Adventure Mission takes immediate priority
  if (state.activeMission) {
    return {
      kickerTh: 'ภารกิจที่กำลังทำ',
      titleTh: state.activeMission.title,
      detailTh: 'ติดตามความคืบหน้าและตัดสินใจในภารกิจได้ในแท็บเส้นทาง',
      targetTab: 'dungeon'
    };
  }

  // 2. Active personal story arc (known by player)
  const activeArc = state.engine2?.infiniteNarrative?.storyArcs?.find(
    (a) => a.knownByPlayer && a.status === 'ACTIVE'
  );
  if (activeArc && ageYears >= 12) {
    return {
      kickerTh: 'เรื่องราวที่กำลังดำเนิน',
      titleTh: activeArc.titleTh,
      detailTh: activeArc.activeObjectives?.[0] || activeArc.currentSituationTh
    };
  }

  // 3. Early childhood & pre-12 milestone guidance
  if (ageYears < 4) {
    return {
      kickerTh: 'เป้าหมายวัยเยาว์',
      titleTh: 'เติบโตและผูกพันกับครอบครัว',
      detailTh: 'เดินเวลาเพื่อเรียนรู้โลกใบนี้ — ระบบการศึกษาจะเปิดเมื่ออายุ 4 ปี'
    };
  }

  if (ageYears < 12) {
    return {
      kickerTh: `อีก ${12 - ageYears} ปีถึงจุดเปลี่ยน`,
      titleTh: isIsekai
        ? 'เตรียมพร้อมสู่พิธีรับพรอายุ 12 ปี'
        : 'สร้างพื้นฐานชีวิตก่อนถึงวัย 12 ปี',
      detailTh: isIsekai
        ? 'สะสมความรู้และร่างกายให้แข็งแรงเพื่อรับมือเส้นทางหลังพิธีรับพร'
        : 'ตั้งใจเรียนและฝึกฝนร่างกายไว้รับมือจุดเปลี่ยนสำคัญที่กำลังมาถึง',
      targetTab: 'society'
    };
  }

  // 4. Personal Main Story theme (12+)
  const personalStory = state.engine2?.infiniteNarrative?.personalMainStory;
  if (personalStory?.activeThemeTitleTh) {
    return {
      kickerTh: 'เป้าหมายชีวิตตอนนี้',
      titleTh: personalStory.activeThemeTitleTh,
      detailTh:
        personalStory.summaryTh ||
        (isIsekai
          ? 'ฝึกฝนฝีมือ สร้างชื่อเสียง และเลือกเส้นทางในโลกเอลโดรา'
          : 'พัฒนาความสามารถและเลือกบทบาทของคุณในยุคหลังเกตเปิด'),
      targetTab: getTabUnlockStatus(state, 'career').unlocked ? 'career' : 'character'
    };
  }

  // 5. Fallback by life stage & world
  if (ageYears < 18) {
    return {
      kickerTh: 'เป้าหมายช่วงวัยรุ่น',
      titleTh: isIsekai
        ? 'วางรากฐานสายอาชีพและพลังประจำตัว'
        : world.firstGateOpened
        ? 'ค้นหาเส้นทางในยุคแห่งเกต'
        : 'เตรียมพร้อมสายการศึกษาและอาชีพ',
      detailTh: 'เลือกโฟกัสฝึกฝนหรืออาชีพที่ถนัดเพื่อปูทางสู่วัยผู้ใหญ่',
      targetTab: 'career'
    };
  }

  return {
    kickerTh: 'เป้าหมายช่วงวัยนี้',
    titleTh: `ก้าวหน้าในสาย${character.careerName || 'อาชีพ'}และสร้างรากฐานชีวิต`,
    detailTh: 'พัฒนาทักษะ สร้างสายสัมพันธ์ และขยายโอกาสในแท็บเส้นทาง',
    targetTab: 'career'
  };
}

// ============================================================================
// SAFE LOCALSTORAGE TRACKING FOR UNLOCK TOASTS & LAST FOCUS SUB-CHOICE
// (Zero Save Schema Mutation — Works safely in Node tests without localStorage)
// ============================================================================
const UNLOCK_SEEN_PREFIX = 'oltw_phase1_seen_unlocks_v1_';
const LAST_FOCUS_SUB_KEY = 'oltw_phase1_last_focus_sub_v1';

export function loadSeenUnlockedTabs(lifeId: string): ActiveTabId[] | null {
  try {
    if (typeof globalThis.localStorage === 'undefined') return null;
    const raw = globalThis.localStorage.getItem(`${UNLOCK_SEEN_PREFIX}${lifeId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ActiveTabId[]) : null;
  } catch {
    return null;
  }
}

export function saveSeenUnlockedTabs(lifeId: string, tabs: ActiveTabId[]): void {
  try {
    if (typeof globalThis.localStorage === 'undefined') return;
    globalThis.localStorage.setItem(`${UNLOCK_SEEN_PREFIX}${lifeId}`, JSON.stringify(tabs));
  } catch {
    // ignore storage errors
  }
}

export interface RememberedFocusSubChoices {
  train?: 'study' | 'physical' | 'power';
  career_action?: 'work' | 'adventure';
}

export function loadRememberedFocusSubChoices(): RememberedFocusSubChoices {
  try {
    if (typeof globalThis.localStorage === 'undefined') return {};
    const raw = globalThis.localStorage.getItem(LAST_FOCUS_SUB_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as RememberedFocusSubChoices) : {};
  } catch {
    return {};
  }
}

export function saveRememberedFocusSubChoice(focus: MonthlyFocusType): void {
  try {
    if (typeof globalThis.localStorage === 'undefined') return;
    const current = loadRememberedFocusSubChoices();
    if (focus === 'study' || focus === 'physical' || focus === 'power') {
      current.train = focus;
    } else if (focus === 'work' || focus === 'adventure') {
      current.career_action = focus;
    } else {
      return;
    }
    globalThis.localStorage.setItem(LAST_FOCUS_SUB_KEY, JSON.stringify(current));
  } catch {
    // ignore storage errors
  }
}
