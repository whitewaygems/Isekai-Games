import { ContentPackDefinition, GameEventDefinition } from '../../../types/game';
import { PHASE7_BATCH1_COMMON_EVENTS, PHASE7_BATCH1_PACK } from './batch1_common_early_mid';
import { PHASE7_BATCH2_COMMON_EVENTS, PHASE7_BATCH2_PACK } from './batch2_common_adult_late_recovery';
import { PHASE7_BATCH3_ISEKAI_CHAINS_1_6 } from './batch3_isekai_chains_1_to_6';
import { PHASE7_BATCH4_ISEKAI_CHAINS_7_12 } from './batch4_isekai_chains_7_to_12';
import { PHASE7_BATCH5_ISEKAI_STANDALONE } from './batch5_isekai_standalone';
import { PHASE7_BATCH6_HUNTER_CHAINS_1_6 } from './batch6_hunter_chains_1_to_6';
import { PHASE7_BATCH7_HUNTER_CHAINS_7_12 } from './batch7_hunter_chains_7_to_12';
import { PHASE7_BATCH8_HUNTER_STANDALONE } from './batch8_hunter_standalone';
import { normalizePhase7CompactEvents } from './normalizer';

export const PHASE7_BATCH3_EVENTS: GameEventDefinition[] = normalizePhase7CompactEvents(
  PHASE7_BATCH3_ISEKAI_CHAINS_1_6,
  'p7_pack_batch3_isekai_chains_1_6'
);

export const PHASE7_BATCH4_EVENTS: GameEventDefinition[] = normalizePhase7CompactEvents(
  PHASE7_BATCH4_ISEKAI_CHAINS_7_12,
  'p7_pack_batch4_isekai_chains_7_12'
);

export const PHASE7_BATCH5_EVENTS: GameEventDefinition[] = normalizePhase7CompactEvents(
  PHASE7_BATCH5_ISEKAI_STANDALONE,
  'p7_pack_batch5_isekai_standalone'
);

export const PHASE7_BATCH6_EVENTS: GameEventDefinition[] = normalizePhase7CompactEvents(
  PHASE7_BATCH6_HUNTER_CHAINS_1_6,
  'p7_pack_batch6_hunter_chains_1_6'
);

export const PHASE7_BATCH7_EVENTS: GameEventDefinition[] = normalizePhase7CompactEvents(
  PHASE7_BATCH7_HUNTER_CHAINS_7_12,
  'p7_pack_batch7_hunter_chains_7_12'
);

export const PHASE7_BATCH8_EVENTS: GameEventDefinition[] = normalizePhase7CompactEvents(
  PHASE7_BATCH8_HUNTER_STANDALONE,
  'p7_pack_batch8_hunter_standalone'
);

function extractChainIds(events: GameEventDefinition[]): string[] {
  return Array.from(new Set(events.map((e) => e.chainId).filter(Boolean) as string[]));
}

export const PHASE7_CONTENT_PACKS: ContentPackDefinition[] = [
  PHASE7_BATCH1_PACK,
  PHASE7_BATCH2_PACK,
  {
    packId: 'p7_pack_batch3_isekai_chains_1_6',
    version: '7.0.0',
    title: 'Phase 7 Batch 3 — Isekai Story Chains 1–6 (24 Events / 6 Chains)',
    world: 'isekai',
    batchNumber: 3,
    events: PHASE7_BATCH3_EVENTS,
    storyChainIds: extractChainIds(PHASE7_BATCH3_EVENTS)
  },
  {
    packId: 'p7_pack_batch4_isekai_chains_7_12',
    version: '7.0.0',
    title: 'Phase 7 Batch 4 — Isekai Story Chains 7–12 (24 Events / 6 Chains)',
    world: 'isekai',
    batchNumber: 4,
    events: PHASE7_BATCH4_EVENTS,
    storyChainIds: extractChainIds(PHASE7_BATCH4_EVENTS)
  },
  {
    packId: 'p7_pack_batch5_isekai_standalone',
    version: '7.0.0',
    title: 'Phase 7 Batch 5 — Isekai Standalone Expansion (62 Events)',
    world: 'isekai',
    batchNumber: 5,
    events: PHASE7_BATCH5_EVENTS,
    storyChainIds: []
  },
  {
    packId: 'p7_pack_batch6_hunter_chains_1_6',
    version: '7.0.0',
    title: 'Phase 7 Batch 6 — Hunter Story Chains 1–6 (24 Events / 6 Chains)',
    world: 'hunter',
    batchNumber: 6,
    events: PHASE7_BATCH6_EVENTS,
    storyChainIds: extractChainIds(PHASE7_BATCH6_EVENTS)
  },
  {
    packId: 'p7_pack_batch7_hunter_chains_7_12',
    version: '7.0.0',
    title: 'Phase 7 Batch 7 — Hunter Story Chains 7–12 (24 Events / 6 Chains)',
    world: 'hunter',
    batchNumber: 7,
    events: PHASE7_BATCH7_EVENTS,
    storyChainIds: extractChainIds(PHASE7_BATCH7_EVENTS)
  },
  {
    packId: 'p7_pack_batch8_hunter_standalone',
    version: '7.0.0',
    title: 'Phase 7 Batch 8 — Hunter Standalone Expansion (62 Events)',
    world: 'hunter',
    batchNumber: 8,
    events: PHASE7_BATCH8_EVENTS,
    storyChainIds: []
  }
];

export const PHASE7_COMMON_EVENTS: GameEventDefinition[] = [
  ...PHASE7_BATCH1_COMMON_EVENTS,
  ...PHASE7_BATCH2_COMMON_EVENTS
];

export const PHASE7_ISEKAI_CHAIN_EVENTS: GameEventDefinition[] = [
  ...PHASE7_BATCH3_EVENTS,
  ...PHASE7_BATCH4_EVENTS
];

export const PHASE7_ISEKAI_EVENTS: GameEventDefinition[] = [
  ...PHASE7_ISEKAI_CHAIN_EVENTS,
  ...PHASE7_BATCH5_EVENTS
];

export const PHASE7_HUNTER_CHAIN_EVENTS: GameEventDefinition[] = [
  ...PHASE7_BATCH6_EVENTS,
  ...PHASE7_BATCH7_EVENTS
];

export const PHASE7_HUNTER_EVENTS: GameEventDefinition[] = [
  ...PHASE7_HUNTER_CHAIN_EVENTS,
  ...PHASE7_BATCH8_EVENTS
];

export const PHASE7_ALL_EVENTS: GameEventDefinition[] = [
  ...PHASE7_COMMON_EVENTS,
  ...PHASE7_ISEKAI_EVENTS,
  ...PHASE7_HUNTER_EVENTS
];
