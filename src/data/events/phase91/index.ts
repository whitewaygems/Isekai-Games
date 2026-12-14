import type { ContentPackDefinition, GameEventDefinition } from '../../../types/game';
import {
  PHASE91_BATCH1_CHAIN_EVENTS,
  PHASE91_BATCH1_CHAIN_THEMES,
  PHASE91_BATCH1_EVENTS,
  PHASE91_BATCH1_STANDALONE_EVENTS,
} from './batch1CommonEarly';
import {
  PHASE91_BATCH2_CHAIN_EVENTS,
  PHASE91_BATCH2_CHAIN_THEMES,
  PHASE91_BATCH2_EVENTS,
  PHASE91_BATCH2_STANDALONE_EVENTS,
} from './batch2CommonAdult';
import {
  PHASE91_BATCH3_CHAIN_EVENTS,
  PHASE91_BATCH3_CHAIN_THEMES,
  PHASE91_BATCH3_EVENTS,
  PHASE91_BATCH3_STANDALONE_EVENTS,
} from './batch3IsekaiMagic';
import {
  PHASE91_BATCH4_CHAIN_EVENTS,
  PHASE91_BATCH4_CHAIN_THEMES,
  PHASE91_BATCH4_EVENTS,
  PHASE91_BATCH4_STANDALONE_EVENTS,
} from './batch4IsekaiCareer';
import {
  PHASE91_BATCH5_CHAIN_EVENTS,
  PHASE91_BATCH5_CHAIN_THEMES,
  PHASE91_BATCH5_EVENTS,
  PHASE91_BATCH5_STANDALONE_EVENTS,
} from './batch5HunterAwakening';
import {
  PHASE91_BATCH6_CHAIN_EVENTS,
  PHASE91_BATCH6_CHAIN_THEMES,
  PHASE91_BATCH6_EVENTS,
  PHASE91_BATCH6_STANDALONE_EVENTS,
} from './batch6HunterGuild';

export const PHASE91_ALL_CHAIN_THEMES = [
  ...PHASE91_BATCH1_CHAIN_THEMES,
  ...PHASE91_BATCH2_CHAIN_THEMES,
  ...PHASE91_BATCH3_CHAIN_THEMES,
  ...PHASE91_BATCH4_CHAIN_THEMES,
  ...PHASE91_BATCH5_CHAIN_THEMES,
  ...PHASE91_BATCH6_CHAIN_THEMES,
];

export const PHASE91_BATCH1_50_EVENTS: GameEventDefinition[] = [
  ...PHASE91_BATCH1_CHAIN_EVENTS,
  ...PHASE91_BATCH1_STANDALONE_EVENTS.slice(0, 25),
];

export const PHASE91_BATCH2_50_EVENTS: GameEventDefinition[] = [
  ...PHASE91_BATCH2_CHAIN_EVENTS,
  ...PHASE91_BATCH2_STANDALONE_EVENTS.slice(0, 25),
];

export const PHASE91_BATCH3_50_EVENTS: GameEventDefinition[] = [
  ...PHASE91_BATCH3_CHAIN_EVENTS,
  ...PHASE91_BATCH3_STANDALONE_EVENTS.slice(0, 25),
];

export const PHASE91_BATCH4_50_EVENTS: GameEventDefinition[] = [
  ...PHASE91_BATCH4_CHAIN_EVENTS,
  ...PHASE91_BATCH4_STANDALONE_EVENTS.slice(0, 25),
];

export const PHASE91_BATCH5_50_EVENTS: GameEventDefinition[] = [
  ...PHASE91_BATCH5_CHAIN_EVENTS,
  ...PHASE91_BATCH5_STANDALONE_EVENTS.slice(0, 25),
];

export const PHASE91_BATCH6_50_EVENTS: GameEventDefinition[] = [
  ...PHASE91_BATCH6_CHAIN_EVENTS,
  ...PHASE91_BATCH6_STANDALONE_EVENTS.slice(0, 25),
];

export const PHASE91_CHAIN_EVENTS: GameEventDefinition[] = [
  ...PHASE91_BATCH1_CHAIN_EVENTS,
  ...PHASE91_BATCH2_CHAIN_EVENTS,
  ...PHASE91_BATCH3_CHAIN_EVENTS,
  ...PHASE91_BATCH4_CHAIN_EVENTS,
  ...PHASE91_BATCH5_CHAIN_EVENTS,
  ...PHASE91_BATCH6_CHAIN_EVENTS,
];

export const PHASE91_STANDALONE_EVENTS: GameEventDefinition[] = [
  ...PHASE91_BATCH1_STANDALONE_EVENTS.slice(0, 25),
  ...PHASE91_BATCH2_STANDALONE_EVENTS.slice(0, 25),
  ...PHASE91_BATCH3_STANDALONE_EVENTS.slice(0, 25),
  ...PHASE91_BATCH4_STANDALONE_EVENTS.slice(0, 25),
  ...PHASE91_BATCH5_STANDALONE_EVENTS.slice(0, 25),
  ...PHASE91_BATCH6_STANDALONE_EVENTS.slice(0, 25),
];

export const PHASE91_ALL_300_EVENTS: GameEventDefinition[] = [
  ...PHASE91_BATCH1_50_EVENTS,
  ...PHASE91_BATCH2_50_EVENTS,
  ...PHASE91_BATCH3_50_EVENTS,
  ...PHASE91_BATCH4_50_EVENTS,
  ...PHASE91_BATCH5_50_EVENTS,
  ...PHASE91_BATCH6_50_EVENTS,
];

export const PHASE91_COMMON_EVENTS: GameEventDefinition[] = PHASE91_ALL_300_EVENTS.filter(
  (e) => e.world === 'common'
);

export const PHASE91_ISEKAI_EVENTS: GameEventDefinition[] = PHASE91_ALL_300_EVENTS.filter(
  (e) => e.world === 'isekai'
);

export const PHASE91_HUNTER_EVENTS: GameEventDefinition[] = PHASE91_ALL_300_EVENTS.filter(
  (e) => e.world === 'hunter'
);

export const PHASE91_CONTENT_PACKS: ContentPackDefinition[] = [
  {
    packId: 'pack_phase91_batch1_common_early',
    nameThai: 'ภาคเสริม Phase 9.1 Batch 1: วัยเด็ก การศึกษา และครอบครัว',
    world: 'common',
    ageBrackets: ['INFANT', 'CHILDHOOD', 'TEEN'],
    categories: ['family', 'training', 'relationship', 'milestone'],
    events: PHASE91_BATCH1_50_EVENTS,
  },
  {
    packId: 'pack_phase91_batch2_common_adult',
    nameThai: 'ภาคเสริม Phase 9.1 Batch 2: อาชีพ การเงิน ความสัมพันธ์ และวัยสูงอายุ',
    world: 'common',
    ageBrackets: ['YOUNG_ADULT', 'ADULT', 'MATURE', 'ELDER'],
    categories: ['career', 'family', 'health', 'relationship', 'milestone'],
    events: PHASE91_BATCH2_50_EVENTS,
  },
  {
    packId: 'pack_phase91_batch3_isekai_magic',
    nameThai: 'ภาคเสริม Phase 9.1 Batch 3: Isekai Magic, Blessing และเผ่าพันธุ์',
    world: 'isekai',
    ageBrackets: ['INFANT', 'CHILDHOOD', 'TEEN', 'YOUNG_ADULT', 'ADULT'],
    categories: ['magic', 'awakening', 'training', 'relationship', 'milestone'],
    events: PHASE91_BATCH3_50_EVENTS,
  },
  {
    packId: 'pack_phase91_batch4_isekai_career',
    nameThai: 'ภาคเสริม Phase 9.1 Batch 4: Isekai Career, Adventure และ Kingdom',
    world: 'isekai',
    ageBrackets: ['TEEN', 'YOUNG_ADULT', 'ADULT', 'MATURE', 'ELDER'],
    categories: ['career', 'dungeon', 'world_crisis', 'milestone'],
    events: PHASE91_BATCH4_50_EVENTS,
  },
  {
    packId: 'pack_phase91_batch5_hunter_awakening',
    nameThai: 'ภาคเสริม Phase 9.1 Batch 5: Hunter Awakening, Skills และ Training',
    world: 'hunter',
    ageBrackets: ['CHILDHOOD', 'TEEN', 'YOUNG_ADULT', 'ADULT'],
    categories: ['awakening', 'training', 'career', 'milestone'],
    events: PHASE91_BATCH5_50_EVENTS,
  },
  {
    packId: 'pack_phase91_batch6_hunter_guild',
    nameThai: 'ภาคเสริม Phase 9.1 Batch 6: Hunter Guild, Gate, Civilian และ World Crisis',
    world: 'hunter',
    ageBrackets: ['YOUNG_ADULT', 'ADULT', 'MATURE', 'ELDER'],
    categories: ['career', 'dungeon', 'world_crisis', 'relationship', 'milestone'],
    events: PHASE91_BATCH6_50_EVENTS,
  },
];

export {
  PHASE91_BATCH1_50_EVENTS as PHASE91_BATCH1_EVENTS,
  PHASE91_BATCH2_50_EVENTS as PHASE91_BATCH2_EVENTS,
  PHASE91_BATCH3_50_EVENTS as PHASE91_BATCH3_EVENTS,
  PHASE91_BATCH4_50_EVENTS as PHASE91_BATCH4_EVENTS,
  PHASE91_BATCH5_50_EVENTS as PHASE91_BATCH5_EVENTS,
  PHASE91_BATCH6_50_EVENTS as PHASE91_BATCH6_EVENTS,
};
