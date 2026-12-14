import { GameEventDefinition } from '../../../types/game';
import { PHASE95_STANDALONE_COMMON_40 } from './standaloneCommon';
import { PHASE95_STANDALONE_ISEKAI_40 } from './standaloneIsekai';
import { PHASE95_STANDALONE_HUNTER_40 } from './standaloneHunter';
import {
  PHASE95_CHAIN_COMMON_40,
  PHASE95_COMMON_CHAIN_THEMES,
} from './storyChainsCommon';
import {
  PHASE95_CHAIN_ISEKAI_40,
  PHASE95_ISEKAI_CHAIN_THEMES,
} from './storyChainsIsekai';
import {
  PHASE95_CHAIN_HUNTER_40,
  PHASE95_HUNTER_CHAIN_THEMES,
} from './storyChainsHunter';

export {
  PHASE95_STANDALONE_COMMON_40,
  PHASE95_STANDALONE_ISEKAI_40,
  PHASE95_STANDALONE_HUNTER_40,
  PHASE95_CHAIN_COMMON_40,
  PHASE95_CHAIN_ISEKAI_40,
  PHASE95_CHAIN_HUNTER_40,
  PHASE95_COMMON_CHAIN_THEMES,
  PHASE95_ISEKAI_CHAIN_THEMES,
  PHASE95_HUNTER_CHAIN_THEMES,
};

export const PHASE95_STANDALONE_120_EVENTS: GameEventDefinition[] = [
  ...PHASE95_STANDALONE_COMMON_40,
  ...PHASE95_STANDALONE_ISEKAI_40,
  ...PHASE95_STANDALONE_HUNTER_40,
];

export const PHASE95_CHAIN_120_EVENTS: GameEventDefinition[] = [
  ...PHASE95_CHAIN_COMMON_40,
  ...PHASE95_CHAIN_ISEKAI_40,
  ...PHASE95_CHAIN_HUNTER_40,
];

export const PHASE95_ALL_24_CHAIN_THEMES = [
  ...PHASE95_COMMON_CHAIN_THEMES,
  ...PHASE95_ISEKAI_CHAIN_THEMES,
  ...PHASE95_HUNTER_CHAIN_THEMES,
];

/**
 * Total Phase 9.5 Economy Events: EXACTLY 240 unique events
 * - Common: 80 (40 standalone + 8 chains × 5 nodes)
 * - Isekai: 80 (40 standalone + 8 chains × 5 nodes)
 * - Hunter: 80 (10 strictly pre-First-Gate standalone + 30 post-First-Gate standalone + 8 post-First-Gate chains × 5 nodes)
 */
export const PHASE95_ALL_240_EVENTS: GameEventDefinition[] = [
  ...PHASE95_STANDALONE_120_EVENTS,
  ...PHASE95_CHAIN_120_EVENTS,
];

export const PHASE95_CONTENT_PACKS = [
  {
    id: 'pack_p95_common_econ',
    nameThai: 'แพ็กเหตุการณ์เศรษฐกิจและการเงินพื้นฐาน (Common 40)',
    world: 'common' as const,
    count: PHASE95_STANDALONE_COMMON_40.length,
  },
  {
    id: 'pack_p95_isekai_econ',
    nameThai: 'แพ็กเหตุการณ์การค้าและอุตสาหกรรมต่างโลก (Isekai 40)',
    world: 'isekai' as const,
    count: PHASE95_STANDALONE_ISEKAI_40.length,
  },
  {
    id: 'pack_p95_hunter_econ',
    nameThai: 'แพ็กเหตุการณ์เศรษฐกิจสมัยใหม่และยุคเกต (Hunter 40: 10 Pre-Gate + 30 Post-Gate)',
    world: 'hunter' as const,
    count: PHASE95_STANDALONE_HUNTER_40.length,
  },
  {
    id: 'pack_p95_common_chains',
    nameThai: 'ชุดเนื้อเรื่องยาวเศรษฐกิจทั่วไป (8 Chains × 5 Nodes)',
    world: 'common' as const,
    count: PHASE95_CHAIN_COMMON_40.length,
  },
  {
    id: 'pack_p95_isekai_chains',
    nameThai: 'ชุดเนื้อเรื่องยาวเศรษฐกิจต่างโลก (8 Chains × 5 Nodes)',
    world: 'isekai' as const,
    count: PHASE95_CHAIN_ISEKAI_40.length,
  },
  {
    id: 'pack_p95_hunter_chains',
    nameThai: 'ชุดเนื้อเรื่องยาวเศรษฐกิจยุคเกต (8 Chains × 5 Nodes)',
    world: 'hunter' as const,
    count: PHASE95_CHAIN_HUNTER_40.length,
  },
];
