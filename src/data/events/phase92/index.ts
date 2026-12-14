import type { ContentPackDefinition, GameEventDefinition } from '../../../types/game';
import { PHASE92_COMMON_MISSION_EVENTS } from './batch1CommonAdventure';
import {
  PHASE92_ALL_75_ISEKAI_EVENTS,
  PHASE92_ISEKAI_CHAIN_EVENTS,
  PHASE92_ISEKAI_STANDALONE_EVENTS,
  PHASE92_ISEKAI_CHAIN_THEMES,
} from './batch2IsekaiAdventure';
import {
  PHASE92_ALL_75_HUNTER_EVENTS,
  PHASE92_HUNTER_CHAIN_EVENTS,
  PHASE92_HUNTER_STANDALONE_EVENTS,
  PHASE92_HUNTER_CHAIN_THEMES,
} from './batch3HunterGate';

export const PHASE92_ALL_CHAIN_THEMES = [
  ...PHASE92_ISEKAI_CHAIN_THEMES,
  ...PHASE92_HUNTER_CHAIN_THEMES,
];

export const PHASE92_CHAIN_EVENTS: GameEventDefinition[] = [
  ...PHASE92_ISEKAI_CHAIN_EVENTS,
  ...PHASE92_HUNTER_CHAIN_EVENTS,
];

export const PHASE92_STANDALONE_EVENTS: GameEventDefinition[] = [
  ...PHASE92_COMMON_MISSION_EVENTS,
  ...PHASE92_ISEKAI_STANDALONE_EVENTS,
  ...PHASE92_HUNTER_STANDALONE_EVENTS,
];

export const PHASE92_ALL_180_EVENTS: GameEventDefinition[] = [
  ...PHASE92_COMMON_MISSION_EVENTS,
  ...PHASE92_ALL_75_ISEKAI_EVENTS,
  ...PHASE92_ALL_75_HUNTER_EVENTS,
];

export const PHASE92_CONTENT_PACKS: ContentPackDefinition[] = [
  {
    packId: 'pack_p92_common_adventure',
    nameThai: 'ภาคเสริม Phase 9.2 Common Mission & Expedition Pack (30 Events)',
    world: 'common',
    ageBrackets: ['TEEN', 'YOUNG_ADULT', 'ADULT', 'MATURE'],
    categories: ['dungeon', 'career', 'relationship', 'milestone'],
    events: PHASE92_COMMON_MISSION_EVENTS,
  },
  {
    packId: 'pack_p92_isekai_adventure',
    nameThai: 'ภาคเสริม Phase 9.2 Isekai Dungeon, Ruin & Labyrinth Pack (75 Events / 8 Chains)',
    world: 'isekai',
    ageBrackets: ['TEEN', 'YOUNG_ADULT', 'ADULT', 'MATURE'],
    categories: ['dungeon', 'magic', 'career', 'milestone'],
    events: PHASE92_ALL_75_ISEKAI_EVENTS,
  },
  {
    packId: 'pack_p92_hunter_gate',
    nameThai: 'ภาคเสริม Phase 9.2 Hunter Gate, Anomaly & Raid Operations Pack (75 Events / 8 Chains)',
    world: 'hunter',
    ageBrackets: ['TEEN', 'YOUNG_ADULT', 'ADULT', 'MATURE'],
    categories: ['dungeon', 'awakening', 'career', 'crisis'],
    events: PHASE92_ALL_75_HUNTER_EVENTS,
  },
];
