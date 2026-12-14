import { GameEventDefinition } from '../../../types/game';
import {
  PHASE96_COMMON_CHAIN_EVENTS,
  PHASE96_COMMON_CHAIN_THEMES,
} from './storyChainsCommon';
import {
  PHASE96_ISEKAI_CHAIN_EVENTS,
  PHASE96_ISEKAI_CHAIN_THEMES,
} from './storyChainsIsekai';
import {
  PHASE96_HUNTER_CHAIN_EVENTS,
  PHASE96_HUNTER_CHAIN_THEMES,
} from './storyChainsHunter';
import { PHASE96_COMMON_STANDALONE_EVENTS } from './commonEvents';
import { PHASE96_ISEKAI_STANDALONE_EVENTS } from './isekaiEvents';
import { PHASE96_HUNTER_STANDALONE_EVENTS } from './hunterEvents';

export const PHASE96_ALL_24_CHAIN_THEMES = [
  ...PHASE96_COMMON_CHAIN_THEMES,
  ...PHASE96_ISEKAI_CHAIN_THEMES,
  ...PHASE96_HUNTER_CHAIN_THEMES,
];

// 24 Chains x 6 Nodes = 144 Chain Events (36 Common + 54 Isekai + 54 Hunter)
export const PHASE96_CHAIN_144_EVENTS: GameEventDefinition[] = [
  ...PHASE96_COMMON_CHAIN_EVENTS,
  ...PHASE96_ISEKAI_CHAIN_EVENTS,
  ...PHASE96_HUNTER_CHAIN_EVENTS,
];

// 96 Standalone Events (24 Common + 36 Isekai + 36 Hunter)
export const PHASE96_STANDALONE_96_EVENTS: GameEventDefinition[] = [
  ...PHASE96_COMMON_STANDALONE_EVENTS,
  ...PHASE96_ISEKAI_STANDALONE_EVENTS,
  ...PHASE96_HUNTER_STANDALONE_EVENTS,
];

// 60 Common + 90 Isekai + 90 Hunter = 240 Total Unique Phase 9.6 Events
export const PHASE96_ALL_240_EVENTS: GameEventDefinition[] = [
  ...PHASE96_CHAIN_144_EVENTS,
  ...PHASE96_STANDALONE_96_EVENTS,
];

export const PHASE96_CONTENT_PACKS = [
  {
    id: 'pack_p96_common_politics',
    nameThai: 'การเมืองโลก การทูต และสันติภาพ (ทั่วไป)',
    world: 'common' as const,
    eventCount: PHASE96_COMMON_CHAIN_EVENTS.length + PHASE96_COMMON_STANDALONE_EVENTS.length,
  },
  {
    id: 'pack_p96_isekai_politics',
    nameThai: 'ราชสำนัก พันธมิตร สงคราม และการฟื้นฟู (Isekai)',
    world: 'isekai' as const,
    eventCount: PHASE96_ISEKAI_CHAIN_EVENTS.length + PHASE96_ISEKAI_STANDALONE_EVENTS.length,
  },
  {
    id: 'pack_p96_hunter_politics',
    nameThai: 'ภูมิรัฐศาสตร์ยุคใหม่และอนุสัญญาเกตนานาชาติ (Hunter)',
    world: 'hunter' as const,
    eventCount: PHASE96_HUNTER_CHAIN_EVENTS.length + PHASE96_HUNTER_STANDALONE_EVENTS.length,
  },
];
