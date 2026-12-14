import { ContentPackDefinition, GameEventDefinition } from '../../../types/game';
import { PHASE85_BATCH1_COMMON_CHAINS } from './batch1_common_chains';
import { PHASE85_BATCH2_COMMON_FOCUS_EVENTS } from './batch2_common_focus_events';
import { PHASE85_BATCH3_ISEKAI_CHAINS } from './batch3_isekai_chains';
import { PHASE85_BATCH4_ISEKAI_FOCUS_EVENTS } from './batch4_isekai_focus_events';
import { PHASE85_BATCH5_HUNTER_CHAINS } from './batch5_hunter_chains';
import { PHASE85_BATCH6_HUNTER_FOCUS_EVENTS } from './batch6_hunter_focus_events';

export const PHASE85_COMMON_EVENTS: GameEventDefinition[] = [
  ...PHASE85_BATCH1_COMMON_CHAINS,
  ...PHASE85_BATCH2_COMMON_FOCUS_EVENTS,
];

export const PHASE85_ISEKAI_EVENTS: GameEventDefinition[] = [
  ...PHASE85_BATCH3_ISEKAI_CHAINS,
  ...PHASE85_BATCH4_ISEKAI_FOCUS_EVENTS,
];

export const PHASE85_HUNTER_EVENTS: GameEventDefinition[] = [
  ...PHASE85_BATCH5_HUNTER_CHAINS,
  ...PHASE85_BATCH6_HUNTER_FOCUS_EVENTS,
];

export const PHASE85_ALL_EVENTS: GameEventDefinition[] = [
  ...PHASE85_COMMON_EVENTS,
  ...PHASE85_ISEKAI_EVENTS,
  ...PHASE85_HUNTER_EVENTS,
];

export const PHASE85_CONTENT_PACKS: ContentPackDefinition[] = [
  {
    packId: 'phase85_batch1_common_chains',
    version: '8.5.0',
    title: 'Phase 8.5 Batch 1: Common 5-Node Continuous Story Chains (40 Events)',
    world: 'common',
    batchNumber: 7,
    events: PHASE85_BATCH1_COMMON_CHAINS,
    storyChainIds: Array.from(
      new Set(
        PHASE85_BATCH1_COMMON_CHAINS.map((e) => e.chainId).filter((id): id is string => Boolean(id))
      )
    ),
  },
  {
    packId: 'phase85_batch2_common_focus',
    version: '8.5.0',
    title: 'Phase 8.5 Batch 2: Common Focus, Ability & Life Path Memory Events (40 Events)',
    world: 'common',
    batchNumber: 8,
    events: PHASE85_BATCH2_COMMON_FOCUS_EVENTS,
    storyChainIds: [],
  },
  {
    packId: 'phase85_batch3_isekai_chains',
    version: '8.5.0',
    title: 'Phase 8.5 Batch 3: Isekai 5-Node Continuous Story Chains (40 Events)',
    world: 'isekai',
    batchNumber: 9,
    events: PHASE85_BATCH3_ISEKAI_CHAINS,
    storyChainIds: Array.from(
      new Set(
        PHASE85_BATCH3_ISEKAI_CHAINS.map((e) => e.chainId).filter((id): id is string => Boolean(id))
      )
    ),
  },
  {
    packId: 'phase85_batch4_isekai_focus',
    version: '8.5.0',
    title: 'Phase 8.5 Batch 4: Isekai Focus, Power, Race & Past-Life Events (40 Events)',
    world: 'isekai',
    batchNumber: 10,
    events: PHASE85_BATCH4_ISEKAI_FOCUS_EVENTS,
    storyChainIds: [],
  },
  {
    packId: 'phase85_batch5_hunter_chains',
    version: '8.5.0',
    title: 'Phase 8.5 Batch 5: Hunter 5-Node Continuous Story Chains (40 Events)',
    world: 'hunter',
    batchNumber: 11,
    events: PHASE85_BATCH5_HUNTER_CHAINS,
    storyChainIds: Array.from(
      new Set(
        PHASE85_BATCH5_HUNTER_CHAINS.map((e) => e.chainId).filter((id): id is string => Boolean(id))
      )
    ),
  },
  {
    packId: 'phase85_batch6_hunter_focus',
    version: '8.5.0',
    title: 'Phase 8.5 Batch 6: Hunter Focus, Power Tier & Civilian Events (40 Events)',
    world: 'hunter',
    batchNumber: 12,
    events: PHASE85_BATCH6_HUNTER_FOCUS_EVENTS,
    storyChainIds: [],
  },
];
