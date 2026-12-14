import type { ContentPackDefinition, GameEventDefinition } from '../../../types/game';
import {
  PHASE93_ALL_COMMON_EVENTS,
  PHASE93_COMMON_CHAIN_EVENTS,
  PHASE93_COMMON_CHAIN_THEMES,
  PHASE93_COMMON_STANDALONE_EVENTS,
} from './batch1CommonOrg';
import {
  PHASE93_ALL_ISEKAI_EVENTS,
  PHASE93_ISEKAI_CHAIN_EVENTS,
  PHASE93_ISEKAI_CHAIN_THEMES,
  PHASE93_ISEKAI_STANDALONE_EVENTS,
} from './batch2IsekaiOrg';
import {
  PHASE93_ALL_HUNTER_EVENTS,
  PHASE93_HUNTER_CHAIN_EVENTS,
  PHASE93_HUNTER_CHAIN_THEMES,
  PHASE93_HUNTER_STANDALONE_EVENTS,
} from './batch3HunterOrg';

export const PHASE93_ALL_CHAIN_THEMES = [
  ...PHASE93_COMMON_CHAIN_THEMES,
  ...PHASE93_ISEKAI_CHAIN_THEMES,
  ...PHASE93_HUNTER_CHAIN_THEMES,
];

export const PHASE93_STANDALONE_180_EVENTS: GameEventDefinition[] = [
  ...PHASE93_COMMON_STANDALONE_EVENTS,
  ...PHASE93_ISEKAI_STANDALONE_EVENTS,
  ...PHASE93_HUNTER_STANDALONE_EVENTS,
];

export const PHASE93_CHAIN_90_EVENTS: GameEventDefinition[] = [
  ...PHASE93_COMMON_CHAIN_EVENTS,
  ...PHASE93_ISEKAI_CHAIN_EVENTS,
  ...PHASE93_HUNTER_CHAIN_EVENTS,
];

export const PHASE93_ALL_270_EVENTS: GameEventDefinition[] = [
  ...PHASE93_ALL_COMMON_EVENTS,
  ...PHASE93_ALL_ISEKAI_EVENTS,
  ...PHASE93_ALL_HUNTER_EVENTS,
];

export const PHASE93_CONTENT_PACKS: ContentPackDefinition[] = [
  {
    packId: 'pack_p93_common_org',
    nameThai: 'ภาคเสริม Phase 9.3 Common Organization Leadership Pack (60 Standalone + 6 Chains / 30 Nodes)',
    world: 'common',
    ageBrackets: ['YOUNG_ADULT', 'ADULT', 'MATURE'],
    categories: ['faction', 'career', 'chain'],
    events: PHASE93_ALL_COMMON_EVENTS,
    storyChainIds: PHASE93_COMMON_CHAIN_THEMES.map((t) => t.chainId),
  },
  {
    packId: 'pack_p93_isekai_org',
    nameThai: 'ภาคเสริม Phase 9.3 Isekai Magic School, City & Kingdom Pack (60 Standalone + 6 Chains / 30 Nodes)',
    world: 'isekai',
    ageBrackets: ['YOUNG_ADULT', 'ADULT', 'MATURE'],
    categories: ['faction', 'magic', 'career', 'world_crisis', 'chain'],
    events: PHASE93_ALL_ISEKAI_EVENTS,
    storyChainIds: PHASE93_ISEKAI_CHAIN_THEMES.map((t) => t.chainId),
  },
  {
    packId: 'pack_p93_hunter_org',
    nameThai: 'ภาคเสริม Phase 9.3 Hunter Guild, Raid & Gate Research Pack (60 Standalone + 6 Chains / 30 Nodes)',
    world: 'hunter',
    ageBrackets: ['YOUNG_ADULT', 'ADULT', 'MATURE'],
    categories: ['faction', 'awakening', 'relationship', 'world_crisis', 'chain'],
    events: PHASE93_ALL_HUNTER_EVENTS,
    storyChainIds: PHASE93_HUNTER_CHAIN_THEMES.map((t) => t.chainId),
  },
];
