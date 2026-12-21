import { GameState, NPCEntity } from '../../types/game';
import {
  DialogueFamilyDefinition3,
  Engine2RuntimeState,
  LifeLogNarrativePattern3,
  MysteryInstance3,
  MysteryPatternDefinition3,
  Narrative3PriorityTier,
  NarrativeContextSnapshot3,
  NarrativeEngine3RuntimeState,
  NarrativeStoryletArchetype2,
  NpcCommunicationStyle3,
  NpcPersonalStoryRuntime3,
  NpcPersonalStoryTemplate3,
  PersonalMainStoryStage3,
  PHASE_12_NARRATIVE_VERSION,
  StoryArcTemplate2,
  WorldStoryPerspective3,
} from '../types';
import {
  NarrativeContentRegistry2,
  compileAndValidateNarrativeContent,
} from '../packs/InfiniteNarrativeContentPack';
import { PHASE12_COMMON_STORYLETS_200 } from '../packs/Phase12CommonStoryletsPack';
import { PHASE12_ISEKAI_STORYLETS_200 } from '../packs/Phase12IsekaiStoryletsPack';
import { PHASE12_HUNTER_STORYLETS_200 } from '../packs/Phase12HunterStoryletsPack';
import { PHASE12_STORY_ARCS_60 } from '../packs/Phase12StoryArcsPack';
import {
  PHASE12_DIALOGUE_FAMILIES_120,
  PHASE12_NPC_PERSONAL_STORIES_100,
} from '../packs/Phase12DialogueAndNpcPack';
import {
  PHASE12_CONSEQUENCE_PATTERNS_100,
  PHASE12_LIFELOG_PATTERNS_100,
  PHASE12_MYSTERY_PATTERNS_80,
} from '../packs/Phase12MysteryConsequenceLogPack';
import { CausalHistoryEngine } from './CausalHistoryEngine';
import { ensureInfiniteNarrativeState, recordNarrativeFact } from './InfiniteNarrativeSystems';

export const PHASE12_PACK_ID = 'phase12_narrative_3_0';

export const PHASE12_ALL_STORYLETS_600: NarrativeStoryletArchetype2[] = [
  ...PHASE12_COMMON_STORYLETS_200,
  ...PHASE12_ISEKAI_STORYLETS_200,
  ...PHASE12_HUNTER_STORYLETS_200,
];

const PRE_GATE_FORBIDDEN_REGEX =
  /(?<!สัง)เกต|ฮันเตอร์|ตื่นพลัง|รอยแยก|มานา(?!น)|กิลด์|ดันเจี้ยน|อเวค|First Gate|Hunter|Awakening/i;

const FORBIDDEN_EMOTION_REGEX =
  /(คุณตกหลุมรัก|คุณโกรธจัด|คุณเสียใจอย่างมาก|คุณให้อภัยทันที|คุณตัดสินใจแล้วว่า|คุณรู้สึกสิ้นหวังทันที)/g;

const FORBIDDEN_GENERIC_CHOICE_PHRASES = [
  'ใช้ความสามารถพิเศษของคุณ',
  'ใช้สติปัญญาที่เหนือกว่า',
  'ใช้พลังที่ซ่อนอยู่',
];

const PLACEHOLDER_REGEX = /\{\{[^}]+\}\}|\{[a-zA-Z0-9_]+\}/g;
const CJK_HAN_REGEX = /[\u4E00-\u9FFF]/g;

export type AgeBucket3 =
  | 'infant'
  | 'early_child'
  | 'mid_child'
  | 'late_child'
  | 'youth'
  | 'young_adult'
  | 'mid_adult'
  | 'elder';

export function getAgeBucket3(ageMonths: number): AgeBucket3 {
  if (ageMonths < 36) return 'infant';
  if (ageMonths < 72) return 'early_child';
  if (ageMonths < 108) return 'mid_child';
  if (ageMonths < 144) return 'late_child';
  if (ageMonths < 216) return 'youth';
  if (ageMonths < 420) return 'young_adult';
  if (ageMonths < 660) return 'mid_adult';
  return 'elder';
}

export function getLifeLogStage3(ageMonths: number): LifeLogNarrativePattern3['lifeStage'] {
  if (ageMonths < 144) return 'childhood';
  if (ageMonths < 216) return 'youth';
  if (ageMonths < 660) return 'adult';
  return 'elder';
}

export function deterministicHash32(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/**
 * Separated Wording RNG (TEST 52):
 * Mutates ONLY `nar3.wordingRngState` — completely isolated from gameplay MultiStreamRng!
 */
export function nextWordingRandom(nar3: NarrativeEngine3RuntimeState): number {
  let t = ((nar3.wordingRngState ?? 0x9e3779b9) + 0x6d2b79f5) >>> 0;
  nar3.wordingRngState = t;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function pickWithWordingRng<T>(nar3: NarrativeEngine3RuntimeState, items: readonly T[]): T {
  const idx = Math.floor(nextWordingRandom(nar3) * items.length) % items.length;
  return items[Math.max(0, idx)];
}

/**
 * Pure Thai text sanitizer: zero placeholders, zero undefined/null, zero CJK, zero forced player emotions.
 */
export function sanitizeThaiNarrativeText(text: string, fallbackActorName = 'ผู้เกี่ยวข้อง'): string {
  if (!text) return '';
  let out = text
    .replace(/\{\{actorName\}\}|\{actorName\}|\{npcName\}/g, fallbackActorName)
    .replace(PLACEHOLDER_REGEX, '')
    .replace(/\bundefined\b|\bnull\b/gi, '')
    .replace(CJK_HAN_REGEX, '')
    .replace(FORBIDDEN_EMOTION_REGEX, 'คุณกำลังพิจารณาเหตุการณ์ตรงหน้า');
  out = out.replace(/[ \t]{2,}/g, ' ').trim();
  return out;
}

export function inferNpcCommunicationStyle3(npc: NPCEntity): NpcCommunicationStyle3 {
  const traits = (npc.traits || []).join(' ').toLowerCase();
  const role = (npc.role || '').toLowerCase();
  if (role === 'scholar' || role === 'teacher' || traits.includes('analytical') || traits.includes('studious')) {
    return 'SCHOLARLY';
  }
  if (role === 'org_rep' || role === 'noble' || role === 'guild_rep' || traits.includes('formal')) {
    return 'FORMAL';
  }
  if (role === 'rival' || role === 'guard' || role === 'knight' || traits.includes('direct') || traits.includes('bold')) {
    return 'DIRECT';
  }
  if (traits.includes('playful') || traits.includes('humorous') || traits.includes('cheerful')) {
    return 'PLAYFUL';
  }
  if (traits.includes('cautious') || traits.includes('careful') || role === 'healer') {
    return 'CAUTIOUS';
  }
  if (traits.includes('reserved') || traits.includes('quiet') || role === 'artisan') {
    return 'RESERVED';
  }
  if (role === 'parent' || role === 'spouse' || role === 'partner' || role === 'friend' || npc.affection >= 55) {
    return 'WARM';
  }
  const styles: NpcCommunicationStyle3[] = [
    'WARM',
    'DIRECT',
    'FORMAL',
    'PLAYFUL',
    'RESERVED',
    'SCHOLARLY',
    'CAUTIOUS',
  ];
  return styles[deterministicHash32(npc.id || npc.name || 'npc') % styles.length];
}

export function mapNpcRoleToThai(role: string): string {
  const key = (role || '').toLowerCase();
  const map: Record<string, string> = {
    parent: 'ผู้ปกครอง',
    guardian: 'ผู้ดูแล',
    sibling: 'พี่น้อง',
    spouse: 'คู่ชีวิต',
    partner: 'คนรัก',
    child: 'บุตร',
    friend: 'เพื่อน',
    peer: 'เพื่อนร่วมรุ่น',
    rival: 'คู่แข่ง',
    mentor: 'อาจารย์',
    teacher: 'ครูผู้สอน',
    student: 'ลูกศิษย์',
    apprentice: 'ศิษย์ฝึกหัด',
    colleague: 'เพื่อนร่วมงาน',
    coworker: 'เพื่อนร่วมงาน',
    boss: 'หัวหน้างาน',
    manager: 'ผู้จัดการ',
    merchant: 'พ่อค้า',
    shopkeeper: 'เจ้าของร้าน',
    artisan: 'ช่างฝีมือ',
    craftsman: 'ช่างฝีมือ',
    scholar: 'นักวิชาการ',
    researcher: 'นักวิจัย',
    healer: 'ผู้เยียวยา',
    doctor: 'แพทย์',
    guild_rep: 'ผู้แทนกิลด์',
    guildmate: 'เพื่อนร่วมกิลด์',
    org_rep: 'ผู้แทนองค์กร',
    noble: 'ขุนนาง',
    knight: 'อัศวิน',
    guard: 'ผู้พิทักษ์เมือง',
    scout: 'นักสำรวจ',
    neighbor: 'เพื่อนบ้าน',
    community: 'สมาชิกชุมชน',
    elder: 'ผู้อาวุโส',
    traveler: 'นักเดินทาง',
    stranger: 'คนแปลกหน้า',
    player: 'ตัวละครของคุณ',
  };
  return map[key] || 'บุคคลที่รู้จัก';
}

export function mapEventCategoryToThai(category: string): string {
  const key = (category || '').toLowerCase();
  const map: Record<string, string> = {
    milestone: 'หมุดหมายสำคัญของชีวิต',
    awakening: 'เหตุการณ์ตื่นพลัง',
    blessing: 'พิธีรับพร',
    chain: 'เส้นเรื่องต่อเนื่อง',
    relationship: 'ความสัมพันธ์',
    family: 'ครอบครัว',
    career: 'เส้นทางอาชีพ',
    education: 'การศึกษาและเรียนรู้',
    economic: 'เศรษฐกิจและการค้า',
    world: 'เหตุการณ์ของโลก',
    crisis: 'สถานการณ์สำคัญ',
    dungeon: 'ภารกิจภาคสนาม',
    childhood: 'ช่วงวัยเยาว์',
    random_life: 'เหตุการณ์ในชีวิต',
    opportunity: 'โอกาสที่เข้ามา',
    mystery: 'ปริศนาและการค้นพบ',
    health: 'สุขภาพและการพักฟื้น',
  };
  return map[key] || 'เหตุการณ์ในชีวิต';
}

export function mapPersonalStageToThai(stage: PersonalMainStoryStage3): string {
  const map: Record<PersonalMainStoryStage3, string> = {
    SETUP: 'เริ่มต้นวางรากฐาน',
    EMERGING_INTEREST: 'เริ่มค้นพบความสนใจ',
    OPPORTUNITY: 'โอกาสเปิดทาง',
    COMMITMENT: 'ตัดสินใจมุ่งมั่น',
    PROGRESS: 'สั่งสมความก้าวหน้า',
    OBSTACLE: 'เผชิญบททดสอบ',
    TURNING_POINT: 'จุดเปลี่ยนสำคัญ',
    RESOLUTION: 'บรรลุบทสรุป',
    AFTERMATH: 'ผลสืบเนื่องและบทต่อไป',
  };
  return map[stage] || stage;
}

export function mapWorldPerspectiveToThai(perspective: WorldStoryPerspective3): string {
  const map: Record<WorldStoryPerspective3, string> = {
    COMBAT: 'แนวหน้าและปฏิบัติการภาคสนาม',
    CIVILIAN_SUPPORT: 'แนวหลัง การเยียวยา และดูแลชุมชน',
    RESEARCH_ENGINEERING: 'การวิจัย วิทยาศาสตร์ และวิศวกรรม',
    POLITICAL_DIPLOMATIC: 'การทูต กฎหมาย และนโยบายสาธารณะ',
    PROFESSIONAL_ECONOMY: 'การค้า งานช่าง และเศรษฐกิจพลเรือน',
    OBSERVER: 'ผู้สังเกตการณ์และใช้ชีวิตประจำวัน',
  };
  return map[perspective] || 'ผู้สังเกตการณ์';
}

// =========================================================================
// INDEXED STORYLET REGISTRY (O(1) bucket lookup instead of full linear scan)
// =========================================================================

interface NarrativeIndex3Cache {
  storyletCount: number;
  byId: Map<string, NarrativeStoryletArchetype2>;
  byWorldAndEra: Map<string, NarrativeStoryletArchetype2[]>;
  byAgeBucket: Map<AgeBucket3, Set<string>>;
  byArcTemplate: Map<string, NarrativeStoryletArchetype2[]>;
  bySemanticFamily: Map<string, NarrativeStoryletArchetype2[]>;
}

const AGE_BUCKET_BOUNDS: Record<AgeBucket3, [number, number]> = {
  infant: [0, 35],
  early_child: [36, 71],
  mid_child: [72, 107],
  late_child: [108, 143],
  youth: [144, 215],
  young_adult: [216, 419],
  mid_adult: [420, 659],
  elder: [660, 1440],
};

let cachedIndex3: NarrativeIndex3Cache | null = null;
let phase12PackRegistered = false;

export interface Narrative3ValidationReport {
  valid: boolean;
  errors: Array<{ code: string; targetId: string; message: string }>;
  warnings: Array<{ code: string; targetId: string; message: string }>;
  quarantinedIds: string[];
  counts: {
    storyletsTotal: number;
    storyletsPhase12: number;
    storyletsCommon: number;
    storyletsIsekai: number;
    storyletsHunter: number;
    storyArcsTotal: number;
    storyArcsPhase12: number;
    dialogueFamilies: number;
    npcPersonalStories: number;
    mysteryPatterns: number;
    consequencePatterns: number;
    lifeLogPatterns: number;
  };
}

export class NarrativeEngine3 {
  /**
   * Registers the Phase 12 Narrative Engine 3.0 pack (600 storylets + 60 arcs)
   * into the single canonical NarrativeContentRegistry2 (idempotent).
   */
  public static ensurePhase12NarrativePackRegistered(): void {
    if (phase12PackRegistered && NarrativeContentRegistry2.getRegisteredCustomPackIds().includes(PHASE12_PACK_ID)) {
      return;
    }
    const existingIds = NarrativeContentRegistry2.getRegisteredCustomPackIds();
    if (!existingIds.includes(PHASE12_PACK_ID)) {
      const mapHandler = (dom: string): string => {
        const d = (dom || '').toUpperCase();
        if (d.includes('ECONOMY') || d.includes('CAREER') || d.includes('TRADE')) return 'handle_business_review';
        if (d.includes('RESEARCH') || d.includes('MYSTERY') || d.includes('CRAFT')) return 'handle_research_review';
        if (d.includes('FAMILY') || d.includes('RELATIONSHIP') || d.includes('SOCIAL')) return 'handle_family_bond_shift';
        if (d.includes('MENTOR') || d.includes('EDUCATION') || d.includes('STUDY')) return 'handle_mentor_evaluation';
        if (d.includes('ORG') || d.includes('CONTRACT') || d.includes('GUILD')) return 'handle_contract_audit';
        return 'handle_npc_skill_growth';
      };
      const phase12FollowUpRules = PHASE12_CONSEQUENCE_PATTERNS_100.map((p) => ({
        ruleId: p.patternId,
        triggerIntent: p.domain || 'GENERAL',
        worldScope: p.worldScope,
        horizon: (p.horizon === 'LONG_TERM' ? 'LONG_TERM' : p.horizon === 'GENERATIONAL' ? 'GENERATIONAL' : p.horizon === 'MEDIUM_TERM' ? 'MEDIUM_TERM' : p.horizon === 'IMMEDIATE' ? 'IMMEDIATE' : 'SHORT_TERM') as 'IMMEDIATE' | 'SHORT_TERM' | 'MEDIUM_TERM' | 'LONG_TERM' | 'GENERATIONAL',
        minDelayMonths: Math.max(1, p.minDelayMonths),
        maxDelayMonths: Math.max(p.minDelayMonths + 1, p.maxDelayMonths),
        linkType: 'DIRECT_CAUSE' as const,
        requiresAliveActors: false,
        requiresOrgActive: false,
        resolutionHandlerId: mapHandler(p.domain),
        descriptionTh: p.outcomeSummaryTh,
      }));
      const report = NarrativeContentRegistry2.registerCustomNarrativePack({
        packId: PHASE12_PACK_ID,
        storylets: PHASE12_ALL_STORYLETS_600,
        storyArcs: PHASE12_STORY_ARCS_60,
        followUpRules: phase12FollowUpRules,
      });
      if (!report.valid) {
        // Fallback diagnostic if ever triggered in tests: keep clean state and expose errors via validator
        phase12PackRegistered = false;
      } else {
        phase12PackRegistered = true;
      }
      cachedIndex3 = null;
    } else {
      phase12PackRegistered = true;
    }
  }

  /**
   * Returns (and lazily rebuilds) the O(1) NarrativeIndex3 cache.
   */
  public static getIndex(): NarrativeIndex3Cache {
    this.ensurePhase12NarrativePackRegistered();
    const all = NarrativeContentRegistry2.getAllStorylets();
    if (cachedIndex3 && cachedIndex3.storyletCount === all.length) {
      return cachedIndex3;
    }

    const byId = new Map<string, NarrativeStoryletArchetype2>();
    const byWorldAndEra = new Map<string, NarrativeStoryletArchetype2[]>();
    const byAgeBucket = new Map<AgeBucket3, Set<string>>();
    const byArcTemplate = new Map<string, NarrativeStoryletArchetype2[]>();
    const bySemanticFamily = new Map<string, NarrativeStoryletArchetype2[]>();

    for (const b of Object.keys(AGE_BUCKET_BOUNDS) as AgeBucket3[]) {
      byAgeBucket.set(b, new Set<string>());
    }

    const addWorldEra = (key: string, stl: NarrativeStoryletArchetype2) => {
      const list = byWorldAndEra.get(key);
      if (list) list.push(stl);
      else byWorldAndEra.set(key, [stl]);
    };

    for (const stl of all) {
      byId.set(stl.storyletId, stl);

      // Index into applicable (world, era) buckets
      const worlds: Array<'isekai' | 'hunter'> =
        stl.worldScope === 'common' ? ['isekai', 'hunter'] : [stl.worldScope];
      for (const w of worlds) {
        if (w === 'isekai') {
          addWorldEra('isekai::isekai_standard', stl);
        } else {
          if (stl.eraScope === 'any' || stl.eraScope === 'pre_first_gate') {
            addWorldEra('hunter::pre_first_gate', stl);
          }
          if (stl.eraScope === 'any' || stl.eraScope === 'post_first_gate') {
            addWorldEra('hunter::post_first_gate', stl);
          }
        }
      }

      // Index overlapping age buckets
      for (const [bucket, [bMin, bMax]] of Object.entries(AGE_BUCKET_BOUNDS) as Array<
        [AgeBucket3, [number, number]]
      >) {
        if (stl.ageScope.minAgeMonths <= bMax && stl.ageScope.maxAgeMonths >= bMin) {
          byAgeBucket.get(bucket)!.add(stl.storyletId);
        }
      }

      if (stl.arcTemplateId) {
        const list = byArcTemplate.get(stl.arcTemplateId);
        if (list) list.push(stl);
        else byArcTemplate.set(stl.arcTemplateId, [stl]);
      }

      const famList = bySemanticFamily.get(stl.semanticFamilyId);
      if (famList) famList.push(stl);
      else bySemanticFamily.set(stl.semanticFamilyId, [stl]);
    }

    cachedIndex3 = {
      storyletCount: all.length,
      byId,
      byWorldAndEra,
      byAgeBucket,
      byArcTemplate,
      bySemanticFamily,
    };
    return cachedIndex3;
  }

  /**
   * Fast O(eligible-bucket) candidate query via NarrativeIndex3.
   */
  public static queryIndexedStorylets(
    worldType: 'isekai' | 'hunter',
    worldEra: 'isekai_standard' | 'pre_first_gate' | 'post_first_gate',
    ageMonths: number,
    quarantinedIds?: Set<string>
  ): NarrativeStoryletArchetype2[] {
    const idx = this.getIndex();
    const key = `${worldType}::${worldEra}`;
    const pool = idx.byWorldAndEra.get(key) || [];
    const bucket = getAgeBucket3(ageMonths);
    const bucketSet = idx.byAgeBucket.get(bucket);
    if (!bucketSet) return [];

    const result: NarrativeStoryletArchetype2[] = [];
    for (const stl of pool) {
      if (!bucketSet.has(stl.storyletId)) continue;
      if (ageMonths < stl.ageScope.minAgeMonths || ageMonths > stl.ageScope.maxAgeMonths) continue;
      if (quarantinedIds && quarantinedIds.has(stl.storyletId)) continue;
      result.push(stl);
    }
    return result;
  }

  /**
   * Ensures `e2.narrative3` exists without mutating unrelated state or fabricating history.
   */
  public static ensureNarrative3State(
    state: GameState,
    e2: Engine2RuntimeState
  ): NarrativeEngine3RuntimeState {
    this.ensurePhase12NarrativePackRegistered();
    if (e2.narrative3) {
      if (!Number.isSafeInteger(e2.narrative3.wordingRngState)) {
        e2.narrative3.wordingRngState =
          deterministicHash32(`${state.worldId || 'world'}::wording::${state.character?.characterId || 'p1'}`) || 1337;
      }
      return e2.narrative3;
    }

    const seedBase = deterministicHash32(
      `${state.worldId || state.world?.worldId || 'world'}::nar3::${state.character?.characterId || 'p1'}`
    );

    const initial: NarrativeEngine3RuntimeState = {
      version: PHASE_12_NARRATIVE_VERSION,
      personalStoryStage: state.character.ageMonths < 144 ? 'SETUP' : 'EMERGING_INTEREST',
      personalStoryPaused: false,
      personalStoryGoalHistory: [],
      worldStoryPerspective: this.deriveWorldStoryPerspective3(state, e2),
      worldPerspectiveNotes: [],
      mysteries: [],
      npcPersonalStories3: [],
      presentedStoryletMonths: {},
      resolvedStoryletMonths: {},
      presentedFamilyMonths: {},
      presentedActorScenarioMonths: {},
      firstMeetingPairs: [],
      oneTimeMilestonesTriggered: [],
      wordingRngState: seedBase || 0x51a7f31,
      quarantinedContentIds: [],
      recentTones: [],
      directorStats: {
        totalSelections: 0,
        noOptionalEventMonths: 0,
        childhoodOptionalCount: 0,
        lastSelectionPriority: 'P8_AMBIENT_LOG',
      },
    };
    e2.narrative3 = initial;
    return initial;
  }

  /**
   * Safe save migration to schema 12.0.0 — preserves all existing entities, money,
   * NPCs, pending choices, First Gate state, and RNG without fabricating history.
   */
  public static migrateSaveToNarrative3(
    state: GameState,
    e2: Engine2RuntimeState,
    _fromSchemaVersion: string
  ): NarrativeEngine3RuntimeState {
    const nar3 = this.ensureNarrative3State(state, e2);
    nar3.version = PHASE_12_NARRATIVE_VERSION;

    // Seed anti-repetition maps cleanly from real existing semanticHistory (never fabricating)
    const inf = e2.infiniteNarrative;
    if (inf?.semanticHistory) {
      for (const h of inf.semanticHistory) {
        if (
          nar3.presentedStoryletMonths[h.storyletId] === undefined ||
          h.worldMonth > nar3.presentedStoryletMonths[h.storyletId]
        ) {
          nar3.presentedStoryletMonths[h.storyletId] = h.worldMonth;
        }
        if (
          nar3.presentedFamilyMonths[h.semanticFamilyId] === undefined ||
          h.worldMonth > nar3.presentedFamilyMonths[h.semanticFamilyId]
        ) {
          nar3.presentedFamilyMonths[h.semanticFamilyId] = h.worldMonth;
        }
      }
    }
    nar3.worldStoryPerspective = this.deriveWorldStoryPerspective3(state, e2);
    return nar3;
  }

  // =========================================================================
  // CONTEXT BUILDER 3.0 (World Truth vs Player Knowledge vs NPC Knowledge vs Unknown)
  // =========================================================================

  public static buildNarrativeContextSnapshot3(
    state: GameState,
    e2: Engine2RuntimeState
  ): NarrativeContextSnapshot3 {
    const nar3 = this.ensureNarrative3State(state, e2);
    const nar = ensureInfiniteNarrativeState(state, e2);
    const worldType = state.character.world;
    const worldEra: NarrativeContextSnapshot3['worldEra'] =
      worldType === 'isekai'
        ? 'isekai_standard'
        : state.world.firstGateOpened
        ? 'post_first_gate'
        : 'pre_first_gate';
    const playerLocation = state.world.primaryCityName || 'เมืองหลัก';

    const npcKnowledgeByNpcId: NarrativeContextSnapshot3['npcKnowledgeByNpcId'] = {};
    const knownNpcIds: string[] = [];
    let hiddenNpcCount = 0;

    for (const npc of state.npcs) {
      const knowsPlayer = npc.knownToPlayer !== false;
      if (knowsPlayer) knownNpcIds.push(npc.id);
      else hiddenNpcCount += 1;

      const npcLoc = npc.location || playerLocation;
      const available =
        Boolean(npc.alive) &&
        knowsPlayer &&
        (!npc.location || npcLoc === playerLocation || npc.role === 'parent' || npc.role === 'spouse' || npc.role === 'child' || npc.role === 'sibling');

      npcKnowledgeByNpcId[npc.id] = {
        knowsPlayer,
        sharedMemories: npc.relationshipMemories?.length || 0,
        locationId: npcLoc,
        alive: Boolean(npc.alive),
        available,
        communicationStyle: inferNpcCommunicationStyle3(npc),
      };
    }

    const mainThread = e2.continuousStories.find((t) => t.scope === 'WORLD');
    const discoveredClueIds = nar3.mysteries.flatMap((m) => m.discoveredClueIds);
    const discoveredMysteryIds = nar3.mysteries.map((m) => m.mysteryId);

    return {
      revision: e2.stateRevision || state.tick,
      worldMonth: state.tick,
      worldType,
      worldEra,
      ageMonths: state.character.ageMonths,
      lifeStage: getAgeBucket3(state.character.ageMonths),
      locationId: playerLocation,
      worldTruthSummary: {
        firstGateOpened: Boolean(state.world.firstGateOpened),
        activeCrisisCount: (state.world.activeCrises || []).length,
        marketStress: state.world.warTension || 0,
        worldStoryStage: mainThread?.currentStage || 1,
      },
      playerKnowledge: {
        knownNpcIds,
        discoveredMysteryIds,
        discoveredClueIds,
        knownFactIds: nar.facts.filter((f) => f.verificationStatus === 'VERIFIED').map((f) => f.factId).slice(0, 40),
      },
      npcKnowledgeByNpcId,
      unknownSummary: {
        unsolvedMysteryCount: nar3.mysteries.filter((m) => m.status === 'ACTIVE').length,
        hiddenNpcCount,
      },
    };
  }

  // =========================================================================
  // CAST RESOLVER 3.0 (Fixes REALISM-01: alive + known + location/available + age)
  // =========================================================================

  public static resolveStoryletCast3(
    state: GameState,
    e2: Engine2RuntimeState,
    storylet: NarrativeStoryletArchetype2,
    snapshot?: NarrativeContextSnapshot3
  ): {
    valid: boolean;
    boundActorIds: string[];
    primaryNpc: NPCEntity | null;
    reason?: string;
  } {
    const snap = snapshot || this.buildNarrativeContextSnapshot3(state, e2);
    const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
    const boundActorIds: string[] = [playerId];
    let primaryNpc: NPCEntity | null = null;
    const usedIds = new Set<string>([playerId]);

    const matchesRole = (npc: NPCEntity, role: string): boolean => {
      const r = (npc.role || '').toLowerCase();
      if (role === 'parent') return r === 'parent' || r === 'guardian';
      if (role === 'child') return r === 'child';
      if (role === 'sibling') return r === 'sibling';
      if (role === 'spouse' || role === 'partner') return r === 'spouse' || r === 'partner';
      if (role === 'friend' || role === 'peer') return r === 'friend' || r === 'peer' || r === 'classmate';
      if (role === 'rival') return r === 'rival' || r === 'peer' || r === 'colleague';
      if (role === 'mentor' || role === 'teacher') {
        return r === 'mentor' || r === 'teacher' || (npc.ageMonths || 0) >= state.character.ageMonths + 60;
      }
      if (role === 'student' || role === 'apprentice') {
        return r === 'student' || r === 'apprentice' || r === 'child' || (npc.ageMonths || 0) + 48 <= state.character.ageMonths;
      }
      return r === role;
    };

    for (const role of storylet.actorRoles) {
      if (role === 'player') continue;

      // Filter strictly to living, known, available NPCs not already bound
      const livingKnownAvailable = state.npcs.filter((n) => {
        if (!n.alive || usedIds.has(n.id)) return false;
        const info = snap.npcKnowledgeByNpcId[n.id];
        if (!info || !info.alive || !info.knowsPlayer || !info.available) return false;
        return true;
      });

      // Exact role match first
      let match = livingKnownAvailable.find((n) => matchesRole(n, role)) || null;

      // Controlled fallback ONLY for community/service roles (never for parent/child/spouse/friend/sibling!)
      const strictRoles = new Set(['parent', 'child', 'spouse', 'partner', 'friend', 'sibling']);
      if (!match && !strictRoles.has(role)) {
        // Must still be living, known, available, and age-appropriate (>= 18y for professional roles)
        match =
          livingKnownAvailable.find((n) => {
            if (role === 'org_rep' || role === 'merchant' || role === 'scholar' || role === 'artisan' || role === 'healer' || role === 'guild_rep') {
              return (n.ageMonths || 240) >= 180;
            }
            return true;
          }) || null;
      }

      if (match) {
        usedIds.add(match.id);
        boundActorIds.push(match.id);
        if (!primaryNpc) primaryNpc = match;
      } else if (strictRoles.has(role) || storylet.requiredFacts.includes('known_living_npc')) {
        return {
          valid: false,
          boundActorIds: [playerId],
          primaryNpc: null,
          reason: `CAST_MISSING_AVAILABLE_ACTOR:${role}`,
        };
      }
    }

    return { valid: true, boundActorIds, primaryNpc };
  }

  // =========================================================================
  // MULTI-LEVEL ANTI-REPETITION 3.0 (Presented + Resolved + Family + ActorPair + OneTime)
  // =========================================================================

  public static checkAntiRepetition3(
    state: GameState,
    e2: Engine2RuntimeState,
    storylet: NarrativeStoryletArchetype2,
    boundActorIds: string[]
  ): { allowed: boolean; reason?: string } {
    const nar3 = this.ensureNarrative3State(state, e2);
    const now = state.tick;
    const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
    const primaryNpcId = boundActorIds.find((id) => id !== playerId);

    // 1. Quarantined content check
    if (nar3.quarantinedContentIds.includes(storylet.storyletId)) {
      return { allowed: false, reason: `QUARANTINED:${storylet.storyletId}` };
    }

    // 2. One-Time Milestone Guard
    const oneTimeKey = storylet.cooldownPolicy.oneTimeKey;
    if (oneTimeKey && nar3.oneTimeMilestonesTriggered.includes(oneTimeKey)) {
      return { allowed: false, reason: `ONE_TIME_ALREADY_TRIGGERED:${oneTimeKey}` };
    }

    // 3. Exact Storylet Cooldown (>= 24 months minimum from BOTH presented & resolved timestamps!)
    const exactCd = Math.max(24, storylet.cooldownPolicy.exactMonths || 24);
    const lastPres = nar3.presentedStoryletMonths[storylet.storyletId];
    if (lastPres !== undefined && now - lastPres < exactCd) {
      return { allowed: false, reason: `EXACT_PRESENTED_COOLDOWN:${storylet.storyletId}` };
    }
    const lastRes = nar3.resolvedStoryletMonths[storylet.storyletId];
    if (lastRes !== undefined && now - lastRes < exactCd) {
      return { allowed: false, reason: `EXACT_RESOLVED_COOLDOWN:${storylet.storyletId}` };
    }

    // 4. Semantic Family Cooldown (12–24 months; swapping NPC name cannot bypass!)
    const familyCd = Math.max(12, Math.min(36, storylet.cooldownPolicy.semanticMonths || 18));
    const lastFam = nar3.presentedFamilyMonths[storylet.semanticFamilyId];
    if (lastFam !== undefined && now - lastFam < familyCd) {
      return { allowed: false, reason: `SEMANTIC_FAMILY_COOLDOWN:${storylet.semanticFamilyId}` };
    }

    // 5. Actor + Scenario Cooldown (12+ months)
    if (primaryNpcId) {
      const pairKey = `${primaryNpcId}::${storylet.storyFunction}`;
      const actorCd = Math.max(12, storylet.cooldownPolicy.actorPairMonths || 12);
      const lastPair = nar3.presentedActorScenarioMonths[pairKey];
      if (lastPair !== undefined && now - lastPair < actorCd) {
        return { allowed: false, reason: `ACTOR_SCENARIO_COOLDOWN:${pairKey}` };
      }

      // 6. First Meeting Once-Per-Pair Guard
      if (storylet.scenarioIntent === 'first_meeting' || storylet.semanticFamilyId.includes('first_meeting')) {
        const meetKey = `${playerId}::${primaryNpcId}`;
        if (nar3.firstMeetingPairs.includes(meetKey)) {
          return { allowed: false, reason: `FIRST_MEETING_ALREADY_DONE:${meetKey}` };
        }
      }
    }

    return { allowed: true };
  }

  public static recordStoryletPresented3(
    state: GameState,
    e2: Engine2RuntimeState,
    storylet: NarrativeStoryletArchetype2,
    boundActorIds: string[]
  ): void {
    const nar3 = this.ensureNarrative3State(state, e2);
    const now = state.tick;
    const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
    const primaryNpcId = boundActorIds.find((id) => id !== playerId);

    nar3.presentedStoryletMonths[storylet.storyletId] = now;
    nar3.presentedFamilyMonths[storylet.semanticFamilyId] = now;
    if (primaryNpcId) {
      nar3.presentedActorScenarioMonths[`${primaryNpcId}::${storylet.storyFunction}`] = now;
      if (storylet.scenarioIntent === 'first_meeting' || storylet.semanticFamilyId.includes('first_meeting')) {
        const meetKey = `${playerId}::${primaryNpcId}`;
        if (!nar3.firstMeetingPairs.includes(meetKey)) {
          nar3.firstMeetingPairs.push(meetKey);
        }
      }
    }
    if (storylet.cooldownPolicy.oneTimeKey && !nar3.oneTimeMilestonesTriggered.includes(storylet.cooldownPolicy.oneTimeKey)) {
      nar3.oneTimeMilestonesTriggered.push(storylet.cooldownPolicy.oneTimeKey);
    }

    nar3.recentTones.unshift(storylet.opportunityType || storylet.storyFunction);
    if (nar3.recentTones.length > 8) nar3.recentTones.length = 8;
    const activeArc = e2.infiniteNarrative?.storyArcs.some(a =>
      a.arcDefinitionId === storylet.arcTemplateId && a.status === 'ACTIVE');
    nar3.directorStats.lastSelectionPriority = this.mapPriorityTier3(storylet, !!activeArc);
    nar3.directorStats.totalSelections += 1;
    if (state.character.ageMonths < 144) {
      nar3.directorStats.childhoodOptionalCount += 1;
    }
  }

  public static recordStoryletResolved3(
    state: GameState,
    e2: Engine2RuntimeState,
    storyletId: string
  ): void {
    const nar3 = this.ensureNarrative3State(state, e2);
    nar3.resolvedStoryletMonths[storyletId] = state.tick;
  }

  // =========================================================================
  // MULTI-FACTOR STORY DIRECTOR 3.0 SCORING (P0–P8 + Relevance/Stakes/Variety)
  // =========================================================================

  public static mapPriorityTier3(storylet: NarrativeStoryletArchetype2, hasActiveArc: boolean): Narrative3PriorityTier {
    const t = storylet.presentationPolicy.priorityTier;
    if (t === 'P0_PENDING_REQUIRED') return 'P0_PENDING_REQUIRED';
    if (t === 'P1_MANDATORY_MILESTONE') return 'P1_MANDATORY_MILESTONE';
    if (t === 'P2_DUE_CONSEQUENCE') return 'P2_URGENT_CRISIS';
    if (t === 'P3_URGENT_PERSONAL') return 'P3_DELAYED_CONSEQUENCE';
    if (hasActiveArc || t === 'P4_ACTIVE_STORY') return 'P4_ACTIVE_ARC_PROGRESSION';
    if (t === 'P5_GOAL_OPPORTUNITY') return 'P5_PERSONAL_STORY';
    if (t === 'P6_CONTEXTUAL_OPTIONAL') return 'P6_NPC_INITIATIVE';
    return 'P7_CONTEXTUAL_OPTIONAL';
  }

  public static scoreStorylet3(
    state: GameState,
    e2: Engine2RuntimeState,
    storylet: NarrativeStoryletArchetype2,
    boundActorIds: string[]
  ): { totalScore: number; priorityTier: Narrative3PriorityTier; breakdown: Record<string, number> } {
    const nar = ensureInfiniteNarrativeState(state, e2);
    const nar3 = this.ensureNarrative3State(state, e2);
    const activeArcs = nar.storyArcs.filter((a) => a.status === 'ACTIVE');
    const hasActiveLinkedArc = Boolean(
      storylet.arcTemplateId && activeArcs.some((a) => a.arcDefinitionId === storylet.arcTemplateId)
    );
    const priorityTier = this.mapPriorityTier3(storylet, hasActiveLinkedArc);

    const priorityWeightMap: Record<Narrative3PriorityTier, number> = {
      P0_PENDING_REQUIRED: 600,
      P1_MANDATORY_MILESTONE: 520,
      P2_URGENT_CRISIS: 380,
      P3_DELAYED_CONSEQUENCE: 310,
      P4_ACTIVE_ARC_PROGRESSION: 260,
      P5_PERSONAL_STORY: 190,
      P6_NPC_INITIATIVE: 140,
      P7_CONTEXTUAL_OPTIONAL: 100,
      P8_AMBIENT_LOG: 40,
    };

    const priorityScore = priorityWeightMap[priorityTier];

    // Relevance to current focus & perspective
    let relevanceScore = 20;
    const focus = (state.currentFocus || '').toLowerCase();
    const opp = (storylet.opportunityType || '').toLowerCase();
    const intent = (storylet.scenarioIntent || '').toLowerCase();
    if (
      (focus === 'study' && (opp.includes('study') || opp.includes('research') || opp.includes('academy'))) ||
      (focus === 'work' && (opp.includes('career') || opp.includes('business') || opp.includes('craft') || opp.includes('trade'))) ||
      (focus === 'social' && (opp.includes('relationship') || opp.includes('social') || opp.includes('family') || opp.includes('community'))) ||
      (focus === 'train' && (opp.includes('train') || opp.includes('power') || opp.includes('guild') || opp.includes('explore'))) ||
      (focus === 'rest' && (opp.includes('recovery') || opp.includes('reflect') || opp.includes('quiet')))
    ) {
      relevanceScore += 45;
    }

    // Prefer Phase 12 handcrafted storylets naturally alongside legacy catalog
    if (storylet.storyletId.startsWith('stl12_')) {
      relevanceScore += 35;
    }

    // Continuity & Soft Active Thread Cap (2–4 active arcs)
    let continuityScore = 0;
    if (hasActiveLinkedArc) {
      continuityScore += 95;
    } else if (storylet.arcTemplateId && activeArcs.length >= 4) {
      // Soft cap: gently discourage spawning a 5th concurrent arc
      continuityScore -= 80;
    }
    if (boundActorIds.length > 1) {
      continuityScore += 20;
    }

    // Emotional & Tone Variety: penalize back-to-back identical tone
    let varietyScore = 30;
    const toneKey = storylet.opportunityType || storylet.storyFunction;
    if (nar3.recentTones[0] === toneKey) varietyScore -= 35;
    else if (nar3.recentTones.slice(0, 3).includes(toneKey)) varietyScore -= 15;

    // Novelty bonus if never presented before in this life
    const noveltyScore = nar3.presentedStoryletMonths[storylet.storyletId] === undefined ? 45 : 0;

    // Stakes bonus for turning points / dilemmas
    const stakesScore = intent.includes('dilemma') || storylet.presentationPolicy.adaptiveLength === 'MAJOR_STORY_SCENE' ? 25 : 10;

    const totalScore =
      priorityScore + relevanceScore + continuityScore + varietyScore + noveltyScore + stakesScore;

    return {
      totalScore,
      priorityTier,
      breakdown: {
        priority: priorityScore,
        relevance: relevanceScore,
        continuity: continuityScore,
        variety: varietyScore,
        novelty: noveltyScore,
        stakes: stakesScore,
      },
    };
  }

  // =========================================================================
  // PERSONAL MAIN STORY 3.0 (9 Stages + Pause / Abandon / Pivot / Restart)
  // =========================================================================

  public static syncPersonalMainStory3(state: GameState, e2: Engine2RuntimeState): PersonalMainStoryStage3 {
    const nar = ensureInfiniteNarrativeState(state, e2);
    const nar3 = this.ensureNarrative3State(state, e2);
    if (nar3.personalStoryPaused) return nar3.personalStoryStage;

    const age = state.character.ageMonths;
    const activeArcs = nar.storyArcs.filter((a) => a.status === 'ACTIVE');
    const resolvedArcs = nar.archivedStoryArcs.filter((a) => a.status === 'RESOLVED');
    const hasTurningArc = activeArcs.some((a) => a.currentStage === 'TURNING_POINT');
    const hasObstacleArc = activeArcs.some((a) => a.currentStage === 'OBSTACLE');

    let nextStage: PersonalMainStoryStage3 = nar3.personalStoryStage;
    if (age < 108) {
      nextStage = 'SETUP';
    } else if (age < 180 && activeArcs.length === 0) {
      nextStage = 'EMERGING_INTEREST';
    } else if (resolvedArcs.length >= 2 && age >= 540) {
      nextStage = 'AFTERMATH';
    } else if (resolvedArcs.length >= 1 && activeArcs.length === 0) {
      nextStage = 'RESOLUTION';
    } else if (hasTurningArc) {
      nextStage = 'TURNING_POINT';
    } else if (hasObstacleArc || state.character.stats.stress >= 70 || state.character.stats.hp < 55) {
      nextStage = 'OBSTACLE';
    } else if (activeArcs.some((a) => a.currentStage === 'DEVELOPMENT')) {
      nextStage = 'PROGRESS';
    } else if (activeArcs.some((a) => a.currentStage === 'COMMITMENT')) {
      nextStage = 'COMMITMENT';
    } else if (nar.opportunities.some((o) => o.status === 'OPEN') || activeArcs.length > 0) {
      nextStage = 'OPPORTUNITY';
    }

    nar3.personalStoryStage = nextStage;

    // Ensure current goal is tracked in personalStoryGoalHistory
    const activeTitle = nar.personalMainStory.activeThemeTitleTh || 'การค้นหาความหมายของชีวิต';
    const currentEntry = nar3.personalStoryGoalHistory.find((g) => g.status === 'ACTIVE');
    if (!currentEntry) {
      nar3.personalStoryGoalHistory.push({
        goalTitleTh: activeTitle,
        stage: nextStage,
        status: 'ACTIVE',
        startedMonth: state.tick,
        updatedMonth: state.tick,
        reasonTh: 'เริ่มต้นเส้นเรื่องส่วนตัวตามสภาพชีวิตจริง',
      });
    } else {
      currentEntry.stage = nextStage;
      currentEntry.updatedMonth = state.tick;
      if (currentEntry.goalTitleTh !== activeTitle) {
        currentEntry.goalTitleTh = activeTitle;
      }
    }
    return nar3.personalStoryStage;
  }

  public static pausePersonalMainStory3(state: GameState, e2: Engine2RuntimeState, reasonTh: string): void {
    const nar = ensureInfiniteNarrativeState(state, e2);
    const nar3 = this.ensureNarrative3State(state, e2);
    let current = nar3.personalStoryGoalHistory.find((g) => g.status === 'ACTIVE');
    if (!current) {
      current = {
        goalTitleTh: nar.personalMainStory.activeThemeTitleTh || 'เส้นเรื่องชีวิตปัจจุบัน',
        stage: nar3.personalStoryStage,
        status: 'PAUSED',
        startedMonth: state.tick,
        updatedMonth: state.tick,
        reasonTh,
      };
      nar3.personalStoryGoalHistory.push(current);
    } else {
      current.status = 'PAUSED';
      current.updatedMonth = state.tick;
      current.reasonTh = reasonTh;
    }
    nar3.personalStoryPaused = true;
  }

  public static abandonPersonalMainStory3(state: GameState, e2: Engine2RuntimeState, reasonTh: string): void {
    const nar = ensureInfiniteNarrativeState(state, e2);
    const nar3 = this.ensureNarrative3State(state, e2);
    nar3.personalStoryPaused = false;
    const current = nar3.personalStoryGoalHistory.find((g) => g.status === 'ACTIVE' || g.status === 'PAUSED');
    if (current) {
      current.status = 'ABANDONED';
      current.updatedMonth = state.tick;
      current.reasonTh = reasonTh;
    } else {
      nar3.personalStoryGoalHistory.push({
        goalTitleTh: nar.personalMainStory.activeThemeTitleTh || 'เส้นเรื่องชีวิตปัจจุบัน',
        stage: 'AFTERMATH',
        status: 'ABANDONED',
        startedMonth: state.tick,
        updatedMonth: state.tick,
        reasonTh,
      });
    }
    nar3.personalStoryStage = 'AFTERMATH';
  }

  public static pivotPersonalMainStory3(
    state: GameState,
    e2: Engine2RuntimeState,
    newGoalTitleTh: string,
    reasonTh: string
  ): void {
    const nar = ensureInfiniteNarrativeState(state, e2);
    const nar3 = this.ensureNarrative3State(state, e2);
    nar3.personalStoryPaused = false;
    const current = nar3.personalStoryGoalHistory.find((g) => g.status === 'ACTIVE' || g.status === 'PAUSED');
    if (current) {
      current.status = 'PIVOTED';
      current.updatedMonth = state.tick;
      current.reasonTh = reasonTh;
    }
    nar.personalMainStory.activeThemeTitleTh = newGoalTitleTh;
    nar.personalMainStory.summaryTh = `เปลี่ยนทิศทางชีวิตสู่เป้าหมายใหม่: ${newGoalTitleTh}`;
    nar3.personalStoryStage = 'EMERGING_INTEREST';
    nar3.personalStoryGoalHistory.push({
      goalTitleTh: newGoalTitleTh,
      stage: 'EMERGING_INTEREST',
      status: 'ACTIVE',
      startedMonth: state.tick,
      updatedMonth: state.tick,
      reasonTh,
    });
  }

  public static restartPersonalMainStory3(
    state: GameState,
    e2: Engine2RuntimeState,
    newGoalTitleTh: string,
    reasonTh: string
  ): void {
    const nar = ensureInfiniteNarrativeState(state, e2);
    const nar3 = this.ensureNarrative3State(state, e2);
    nar3.personalStoryPaused = false;
    nar.personalMainStory.activeThemeTitleTh = newGoalTitleTh;
    nar.personalMainStory.summaryTh = `เริ่มต้นเป้าหมายส่วนตัวครั้งใหม่: ${newGoalTitleTh}`;
    nar3.personalStoryStage = 'OPPORTUNITY';
    nar3.personalStoryGoalHistory.push({
      goalTitleTh: newGoalTitleTh,
      stage: 'OPPORTUNITY',
      status: 'ACTIVE',
      startedMonth: state.tick,
      updatedMonth: state.tick,
      reasonTh,
    });
  }

  // =========================================================================
  // WORLD MAIN STORY PERSPECTIVES 3.0 (Non-combat & Civilian Perspectives)
  // =========================================================================

  public static deriveWorldStoryPerspective3(
    state: GameState,
    _e2: Engine2RuntimeState
  ): WorldStoryPerspective3 {
    const career = `${state.character.careerName || ''} ${(state.character as { career?: { title?: string } }).career?.title || ''}`.toLowerCase();
    const stats = state.character.stats;
    if (state.character.ageMonths < 144) return 'OBSERVER';

    if (
      career.includes('วิจัย') ||
      career.includes('นักวิทยาศาสตร์') ||
      career.includes('วิศวกร') ||
      career.includes('ปราชญ์') ||
      career.includes('สถาบัน') ||
      (stats.int >= 45 && state.currentFocus === 'study')
    ) {
      return 'RESEARCH_ENGINEERING';
    }
    if (
      career.includes('ทูต') ||
      career.includes('สภา') ||
      career.includes('กฎหมาย') ||
      career.includes('ปกครอง') ||
      career.includes('ตรวจการ') ||
      stats.fame >= 65
    ) {
      return 'POLITICAL_DIPLOMATIC';
    }
    if (
      career.includes('หมอ') ||
      career.includes('แพทย์') ||
      career.includes('พยาบาล') ||
      career.includes('เยียวยา') ||
      career.includes('ครู') ||
      career.includes('กู้ภัย')
    ) {
      return 'CIVILIAN_SUPPORT';
    }
    if (
      career.includes('พ่อค้า') ||
      career.includes('ช่าง') ||
      career.includes('ธุรกิจ') ||
      career.includes('การค้า') ||
      stats.money >= 5000
    ) {
      return 'PROFESSIONAL_ECONOMY';
    }
    if (
      state.character.awakened &&
      (career.includes('ฮันเตอร์') || career.includes('อัศวิน') || career.includes('ทหาร') || stats.str >= 50)
    ) {
      return 'COMBAT';
    }
    return state.character.ageMonths >= 216 ? 'CIVILIAN_SUPPORT' : 'OBSERVER';
  }

  // =========================================================================
  // DETERMINISTIC MYSTERY & DISCOVERY FRAMEWORK 3.0
  // =========================================================================

  public static createMysteryInstance3(
    state: GameState,
    e2: Engine2RuntimeState,
    patternId: string,
    originRecordId: string,
    relatedActorIds: string[] = []
  ): MysteryInstance3 | null {
    const nar3 = this.ensureNarrative3State(state, e2);
    const pattern = PHASE12_MYSTERY_PATTERNS_80.find((p) => p.patternId === patternId);
    if (!pattern) return null;

    // Enforce world, era & age gates strictly
    if (pattern.worldScope !== 'common' && pattern.worldScope !== state.character.world) return null;
    if (pattern.eraScope === 'pre_first_gate' && state.world.firstGateOpened) return null;
    if (pattern.eraScope === 'post_first_gate' && !state.world.firstGateOpened) return null;
    if (state.character.ageMonths < pattern.minAgeMonths) return null;

    // Avoid duplicate active/solved pattern in same world
    const existing = nar3.mysteries.find((m) => m.patternId === patternId);
    if (existing) return existing;

    const worldId = state.worldId || state.world?.worldId || 'world_main';
    const mysteryId = `mys_${worldId}_${patternId}`;
    // Deterministic truth derived STRICTLY from worldId + mysteryId — NEVER changes across save/load!
    const truthIdx = deterministicHash32(`${worldId}::${mysteryId}::truth`) % pattern.possibleTruths.length;
    const chosenTruth = pattern.possibleTruths[truthIdx];

    const instance: MysteryInstance3 = {
      mysteryId,
      patternId,
      worldId,
      titleTh: pattern.titleTh,
      premiseTh: pattern.premiseTh,
      category: pattern.category,
      underlyingTruthKey: chosenTruth.truthKey,
      underlyingTruthSummaryTh: chosenTruth.truthSummaryTh,
      truthDiscovered: false,
      discoveredClueIds: [],
      totalClueCount: pattern.clues.length,
      status: 'ACTIVE',
      startedWorldMonth: state.tick,
      relatedActorIds: relatedActorIds.slice(0, 4),
      originRecordId,
    };

    nar3.mysteries.unshift(instance);
    if (nar3.mysteries.length > 24) {
      nar3.mysteries.length = 24;
    }
    return instance;
  }

  public static discoverMysteryClue3(
    state: GameState,
    e2: Engine2RuntimeState,
    mysteryId: string,
    explicitClueId?: string
  ): { discovered: boolean; clueLabelTh?: string; revealedDetailTh?: string; readyToSolve: boolean } {
    const nar3 = this.ensureNarrative3State(state, e2);
    const mys = nar3.mysteries.find((m) => m.mysteryId === mysteryId && m.status === 'ACTIVE');
    if (!mys) return { discovered: false, readyToSolve: false };

    const pattern = PHASE12_MYSTERY_PATTERNS_80.find((p) => p.patternId === mys.patternId);
    if (!pattern) return { discovered: false, readyToSolve: false };

    const nextClue = explicitClueId
      ? pattern.clues.find((c) => c.clueId === explicitClueId && !mys.discoveredClueIds.includes(c.clueId))
      : pattern.clues.find((c) => !mys.discoveredClueIds.includes(c.clueId));

    if (!nextClue) {
      return { discovered: false, readyToSolve: mys.discoveredClueIds.length >= 2 };
    }

    mys.discoveredClueIds.push(nextClue.clueId);

    const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
    recordNarrativeFact(state, e2, {
      factType: 'MYSTERY_CLUE_DISCOVERED',
      layer: 'OBSERVED_FACT',
      subjectIds: [playerId, ...mys.relatedActorIds],
      sourceRecordIds: [mys.originRecordId],
      knownValue: nextClue.clueId,
      summaryTh: `พบเบาะแสใหม่ในปริศนา "${mys.titleTh}": ${nextClue.revealedDetailTh}`,
      visibilityScope: 'PLAYER_ONLY',
      verificationStatus: 'VERIFIED',
    });

    return {
      discovered: true,
      clueLabelTh: nextClue.labelTh,
      revealedDetailTh: nextClue.revealedDetailTh,
      readyToSolve: mys.discoveredClueIds.length >= 2,
    };
  }

  public static solveMystery3(
    state: GameState,
    e2: Engine2RuntimeState,
    mysteryId: string
  ): { solved: boolean; truthSummaryTh?: string; causalRecordId?: string } {
    const nar3 = this.ensureNarrative3State(state, e2);
    const mys = nar3.mysteries.find((m) => m.mysteryId === mysteryId && m.status === 'ACTIVE');
    if (!mys || mys.discoveredClueIds.length < 2) {
      return { solved: false };
    }

    mys.truthDiscovered = true;
    mys.status = 'SOLVED';
    mys.resolvedWorldMonth = state.tick;

    const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
    const cRec = CausalHistoryEngine.recordNarrativeConsequence(state, e2, {
      domainEventId: `mys_solve_${mys.mysteryId}_${state.tick}`,
      originRecordIds: [mys.originRecordId],
      linkType: 'DIRECT_CAUSE',
      actorIds: [playerId, ...mys.relatedActorIds],
      summaryTh: `คลี่คลายปริศนา "${mys.titleTh}" ได้สำเร็จ: ${mys.underlyingTruthSummaryTh}`,
    });

    return {
      solved: true,
      truthSummaryTh: mys.underlyingTruthSummaryTh,
      causalRecordId: cRec.recordId,
    };
  }

  /**
   * STRICT SPOILER-FREE UI Read Model for Mysteries (TEST 30 / TEST 47):
   * NEVER exposes undiscovered clues or `underlyingTruthSummaryTh` before `truthDiscovered === true`!
   */
  public static getPlayerVisibleMysteriesReadOnly(state: GameState): Array<{
    mysteryId: string;
    titleTh: string;
    premiseTh: string;
    status: MysteryInstance3['status'];
    discoveredClues: Array<{ clueId: string; labelTh: string; detailTh: string }>;
    discoveredCount: number;
    totalClueCount: number;
    revealedTruthTh?: string;
    startedWorldMonth: number;
  }> {
    const nar3 = state.engine2?.narrative3;
    if (!nar3) return [];
    if (state.character.ageMonths < 156) return [];
    return nar3.mysteries.filter(m => {
      const pattern = PHASE12_MYSTERY_PATTERNS_80.find(p => p.patternId === m.patternId);
      return pattern && state.character.ageMonths >= pattern.minAgeMonths;
    }).map((m) => {
      const pattern = PHASE12_MYSTERY_PATTERNS_80.find((p) => p.patternId === m.patternId);
      const discoveredClues = m.discoveredClueIds
        .map((cid) => pattern?.clues.find((c) => c.clueId === cid))
        .filter((c): c is NonNullable<typeof c> => Boolean(c))
        .map((c) => ({
          clueId: c.clueId,
          labelTh: c.labelTh,
          detailTh: c.revealedDetailTh,
        }));
      return {
        mysteryId: m.mysteryId,
        titleTh: m.titleTh,
        premiseTh: m.premiseTh,
        status: m.status,
        discoveredClues,
        discoveredCount: discoveredClues.length,
        totalClueCount: m.totalClueCount,
        // STRICT GUARD: ONLY expose truth once solved/discovered!
        revealedTruthTh: m.truthDiscovered ? m.underlyingTruthSummaryTh : undefined,
        startedWorldMonth: m.startedWorldMonth,
      };
    });
  }

  // =========================================================================
  // NPC PERSONAL STORYLINE ENGINE 3.0 (Autonomous Progression + Player Assistance)
  // =========================================================================

  public static tickNpcPersonalStories3Monthly(state: GameState, e2: Engine2RuntimeState): void {
    const nar3 = this.ensureNarrative3State(state, e2);
    const now = state.tick;
    const worldType = state.character.world;
    const worldEra =
      worldType === 'isekai'
        ? 'isekai_standard'
        : state.world.firstGateOpened
        ? 'post_first_gate'
        : 'pre_first_gate';

    // 1. Progress existing ACTIVE NPC personal stories autonomously every 6 months
    for (const story of nar3.npcPersonalStories3) {
      if (story.status !== 'ACTIVE') continue;
      const npc = state.npcs.find((n) => n.id === story.npcId);
      if (!npc || !npc.alive) {
        story.status = 'EXPIRED';
        story.lastUpdatedMonth = now;
        story.lastBeatSummaryTh = `เรื่องราวของ ${story.npcName} ยุติลงตามเหตุการณ์ของชีวิต`;
        continue;
      }

      if (now - story.lastUpdatedMonth < 6) continue;
      const tpl = PHASE12_NPC_PERSONAL_STORIES_100.find((t) => t.templateId === story.templateId);
      if (!tpl) {
        story.status = 'EXPIRED';
        continue;
      }

      story.lastUpdatedMonth = now;
      if (story.currentBeatIndex < tpl.beatsTh.length - 1) {
        story.currentBeatIndex += 1;
        story.lastBeatSummaryTh = tpl.beatsTh[story.currentBeatIndex];
      } else {
        story.status = story.playerHelped ? 'RESOLVED_ASSISTED' : 'RESOLVED_AUTONOMOUS';
        story.lastBeatSummaryTh = story.playerHelped
          ? tpl.assistedResolutionTh
          : tpl.autonomousResolutionTh;
        CausalHistoryEngine.recordNarrativeConsequence(state, e2, {
          domainEventId: `npc_story_done_${story.instanceId}_${now}`,
          originRecordIds: [story.originRecordId],
          linkType: 'DIRECT_CAUSE',
          actorIds: [story.npcId],
          summaryTh: `${story.npcName} ปิดฉากเรื่องราวส่วนตัว "${story.titleTh}": ${story.lastBeatSummaryTh}`,
        });
      }
    }

    // 2. Assign new personal stories to living known NPCs (up to 4 concurrent active)
    const activeCount = nar3.npcPersonalStories3.filter((s) => s.status === 'ACTIVE').length;
    if (activeCount >= 4 || now <= 0 || now % 4 !== 0) return;

    const busyNpcIds = new Set(
      nar3.npcPersonalStories3.filter((s) => s.status === 'ACTIVE').map((s) => s.npcId)
    );
    const usedTemplates = new Set(nar3.npcPersonalStories3.map((s) => s.templateId));

    const eligibleNpcs = state.npcs.filter(
      (n) => n.alive && n.knownToPlayer !== false && !busyNpcIds.has(n.id) && (n.ageMonths ?? 0) >= 144
    );
    if (!eligibleNpcs.length) return;
    const npc = eligibleNpcs[deterministicHash32(`${state.worldId}::npcstory::${now}`) % eligibleNpcs.length];
    const npcAge = npc.ageMonths ?? 0;

    const matchingTemplates = PHASE12_NPC_PERSONAL_STORIES_100.filter((t) => {
      if (usedTemplates.has(t.templateId)) return false;
      if (t.worldScope !== 'common' && t.worldScope !== worldType) return false;
      if (t.eraScope === 'pre_first_gate' && worldEra !== 'pre_first_gate') return false;
      if (t.eraScope === 'post_first_gate' && worldEra !== 'post_first_gate') return false;
      if (npcAge < t.minNpcAgeMonths || npcAge > t.maxNpcAgeMonths) return false;
      if (t.allowedRoles.length && !t.allowedRoles.includes(npc.role)) return false;
      return true;
    });

    if (matchingTemplates.length === 0) return;
    const compatible = matchingTemplates.filter(t =>
      t.requiredTraitTags.some(tag => npc.traits?.some(trait => trait.toLowerCase() === tag)));
    const pool = compatible.length ? compatible : matchingTemplates;
    const tpl = pool[deterministicHash32(`${npc.id}::${now}`) % pool.length];

    const instance: NpcPersonalStoryRuntime3 = {
      instanceId: `npcs3_${npc.id}_${tpl.templateId}_${now}`,
      templateId: tpl.templateId,
      npcId: npc.id,
      npcName: npc.name,
      titleTh: tpl.titleTh,
      category: tpl.category,
      currentBeatIndex: 0,
      status: 'ACTIVE',
      playerHelped: false,
      playerDeclined: false,
      startedWorldMonth: now,
      lastUpdatedMonth: now,
      lastBeatSummaryTh: tpl.beatsTh[0],
      originRecordId: `npc_story_start_${npc.id}_${now}`,
    };

    nar3.npcPersonalStories3.unshift(instance);
    if (nar3.npcPersonalStories3.length > 32) {
      nar3.npcPersonalStories3.length = 32;
    }
  }

  public static assistNpcPersonalStory3(
    state: GameState,
    e2: Engine2RuntimeState,
    instanceId: string
  ): boolean {
    const nar3 = this.ensureNarrative3State(state, e2);
    const story = nar3.npcPersonalStories3.find((s) => s.instanceId === instanceId && s.status === 'ACTIVE');
    if (!story) return false;
    story.playerHelped = true;
    story.lastUpdatedMonth = state.tick;
    const tpl = PHASE12_NPC_PERSONAL_STORIES_100.find((t) => t.templateId === story.templateId);
    if (tpl && story.currentBeatIndex < tpl.beatsTh.length - 1) {
      story.currentBeatIndex += 1;
      story.lastBeatSummaryTh = tpl.beatsTh[story.currentBeatIndex];
    }
    return true;
  }

  public static declineNpcPersonalStory3(
    state: GameState,
    e2: Engine2RuntimeState,
    instanceId: string
  ): boolean {
    const nar3 = this.ensureNarrative3State(state, e2);
    const story = nar3.npcPersonalStories3.find((s) => s.instanceId === instanceId && s.status === 'ACTIVE');
    if (!story) return false;
    story.playerDeclined = true;
    return true;
  }

  // =========================================================================
  // CONTEXTUAL THAI DIALOGUE COMPOSER 3.0 (Fixes REALISM-03, uses Wording RNG!)
  // =========================================================================

  public static composeContextualDialogue3(params: {
    state: GameState;
    e2: Engine2RuntimeState;
    npc: NPCEntity;
    situationTag?: string;
    scenarioIntent?: string;
    includeFollowUp?: boolean;
  }): { lineTh: string; familyId: string; style: NpcCommunicationStyle3 } {
    const { state, e2, npc } = params;
    const nar3 = this.ensureNarrative3State(state, e2);
    const worldType = state.character.world;
    const worldEra =
      worldType === 'isekai'
        ? 'isekai_standard'
        : state.world.firstGateOpened
        ? 'post_first_gate'
        : 'pre_first_gate';
    const age = state.character.ageMonths;
    const style = inferNpcCommunicationStyle3(npc);
    const rel = npc.affection ?? 20;
    const relBand: DialogueFamilyDefinition3['relationshipBand'] =
      npc.role === 'rival'
        ? 'RIVAL'
        : rel >= 65
        ? 'CLOSE'
        : rel >= 40
        ? 'FRIEND'
        : rel >= 15
        ? 'ACQUAINTANCE'
        : 'STRANGER';

    const pool = PHASE12_DIALOGUE_FAMILIES_120.filter((d) => {
      if (d.worldScope !== 'common' && d.worldScope !== worldType) return false;
      if (d.eraScope === 'pre_first_gate' && worldEra !== 'pre_first_gate') return false;
      if (d.eraScope === 'post_first_gate' && worldEra !== 'post_first_gate') return false;
      if (age < d.minAgeMonths || age > d.maxAgeMonths) return false;
      return true;
    });

    // The scene must support the topic. A shared world or style alone is not
    // enough to make a relative brief the player on a guild contract.
    const topic = (params.situationTag || '').toLowerCase();
    const words = new Set(topic.split('_').filter(word =>
      word.length > 3 && !['world', 'personal', 'story', 'general'].includes(word)));
    const aliases: Record<string, string> = {
      economy: 'financial', craft: 'artisan', education: 'teacher', training: 'mentor',
      health: 'healer', career: 'workplace', organization: 'guild', research: 'scholar',
      tight_budget: 'financial', shock_of_change: 'shock', post_blessing_path: 'blessing',
    };
    const intent = params.scenarioIntent?.toLowerCase();
    if (aliases[topic]) words.add(aliases[topic]);
    if (intent && aliases[intent]) words.add(aliases[intent]);
    const scored = pool.filter(d =>
      d.allowedRoles.includes(npc.role) &&
      (d.relationshipBand === 'ANY' || d.relationshipBand === relBand) &&
      (!topic || d.situationTag.split('_').some(word => words.has(word)))
    ).map((d) => {
      let sc = 0;
      if (d.worldScope === worldType) sc += 25;
      if (d.eraScope === worldEra) sc += 20;
      if (d.communicationStyles.includes(style)) sc += 20;
      if (d.relationshipBand === relBand) sc += 15;
      if (params.situationTag && d.situationTag.includes(params.situationTag)) sc += 35;
      return { d, sc };
    });

    scored.sort((a, b) => b.sc - a.sc);
    const maxSc = scored.length > 0 ? scored[0].sc : 0;
    if (!scored.length) return { lineTh: '', familyId: '', style };
    const topBand = scored.filter(x => x.sc === maxSc).map(x => x.d);
    const chosen = pickWithWordingRng(nar3, topBand);

    const opening = pickWithWordingRng(nar3, chosen.openingLinesTh);
    const addFollow = params.includeFollowUp ?? pickWithWordingRng(nar3, [true, false]);
    const follow = addFollow && chosen.followUpLinesTh.length > 0 ? ` ${pickWithWordingRng(nar3, chosen.followUpLinesTh)}` : '';
    const composed = sanitizeThaiNarrativeText(`“${opening}${follow}” — ${npc.name}`, npc.name);

    return {
      lineTh: composed,
      familyId: chosen.familyId,
      style,
    };
  }

  // =========================================================================
  // LIFE LOG STORYTELLING COMPOSER 3.0 (Fixes REALISM-08 — Truthful & Varied)
  // =========================================================================

  public static composeMonthlyFocusNarrative3(
    state: GameState,
    focusId: string,
    hasRealStatOrSkillDelta: boolean,
    fallbackSummary: string
  ): string {
    const e2 = state.engine2;
    if (!e2) return sanitizeThaiNarrativeText(fallbackSummary);
    const nar3 = this.ensureNarrative3State(state, e2);

    const worldType = state.character.world;
    const worldEra =
      worldType === 'isekai'
        ? 'isekai_standard'
        : state.world.firstGateOpened
        ? 'post_first_gate'
        : 'pre_first_gate';
    const stage = getLifeLogStage3(state.character.ageMonths);

    const focusMap: Record<string, string> = {
      study: 'study',
      research: 'research',
      train: 'train',
      physical: 'train',
      combat_train: 'train',
      work: 'work',
      career: 'work',
      business: 'finance',
      social: 'social',
      family: 'family',
      rest: 'rest',
      recover: 'rest',
      balanced: 'balanced',
      craft: 'craft',
      community: 'community',
    };
    const normalizedFocus = focusMap[(focusId || 'balanced').toLowerCase()] || 'balanced';

    const candidates = PHASE12_LIFELOG_PATTERNS_100.filter((p) => {
      if (p.worldScope !== 'common' && p.worldScope !== worldType) return false;
      if (p.eraScope === 'pre_first_gate' && worldEra !== 'pre_first_gate') return false;
      if (p.eraScope === 'post_first_gate' && worldEra !== 'post_first_gate') return false;
      if (p.lifeStage !== 'any' && p.lifeStage !== stage) return false;
      return true;
    });

    const focusMatched = candidates.filter((p) => p.focusTag === normalizedFocus);
    // Keep the existing focus text if there is no matching activity.
    if (!focusMap[focusId] || !focusMatched.length) return fallbackSummary;
    const chosen = pickWithWordingRng(nar3, focusMatched);

    const rawText = hasRealStatOrSkillDelta ? chosen.templateWithDeltaTh : chosen.templateSteadyTh;
    return sanitizeThaiNarrativeText(rawText);
  }

  // =========================================================================
  // MONTHLY NARRATIVE ENGINE 3.0 TICK (Integrates cleanly inside Stage 13)
  // =========================================================================

  // NPC lives and hidden world facts persist, but a child does not inherit the
  // previous character's clues, choices, personal goals or presentation history.
  public static transferToSuccessor(state: GameState, e2: Engine2RuntimeState, successorNpcId: string): void {
    const previous = e2.narrative3;
    e2.narrative3 = undefined;
    const next = this.ensureNarrative3State(state, e2);
    if (!previous) return;
    next.quarantinedContentIds = previous.quarantinedContentIds;
    next.npcPersonalStories3 = previous.npcPersonalStories3
      .filter(s => s.npcId !== successorNpcId && s.status === 'ACTIVE')
      .map(s => ({ ...s, playerHelped: false, playerDeclined: false }));
    next.mysteries = previous.mysteries
      .filter(m => m.status === 'ACTIVE')
      .map(m => ({ ...m, truthDiscovered: false, discoveredClueIds: [] }));
  }

  public static tickNarrativeEngine3Monthly(state: GameState, e2: Engine2RuntimeState): void {
    const nar3 = this.ensureNarrative3State(state, e2);

    // Only the monthly kernel advances this clock. Restoring a pending decision
    // or acknowledging a milestone must not produce a second NPC beat.
    if (nar3.lastProcessedMonth === state.tick) return;
    nar3.lastProcessedMonth = state.tick;

    // 1. Update Personal Main Story 9-stage progression
    this.syncPersonalMainStory3(state, e2);

    // 2. Update World Story Perspective from real player career/actions
    const nextPerspective = this.deriveWorldStoryPerspective3(state, e2);
    if (nextPerspective !== nar3.worldStoryPerspective) {
      nar3.worldStoryPerspective = nextPerspective;
      const note = `เดือนที่ ${state.tick}: มุมมองของคุณต่อเรื่องราวโลกเปลี่ยนเป็น "${mapWorldPerspectiveToThai(nextPerspective)}"`;
      nar3.worldPerspectiveNotes.unshift(note);
      if (nar3.worldPerspectiveNotes.length > 10) nar3.worldPerspectiveNotes.length = 10;
    }

    // 3. Advance Autonomous NPC Personal Stories
    this.tickNpcPersonalStories3Monthly(state, e2);

    // 4. Organic Mystery Discovery seeding (low frequency, age >= 12, max 2 active mysteries)
    const activeMysteries = nar3.mysteries.filter((m) => m.status === 'ACTIVE');
    if (
      state.character.ageMonths >= 156 &&
      activeMysteries.length < 2 &&
      state.tick > 0 &&
      state.tick % 24 === 0
    ) {
      const worldType = state.character.world;
      const worldEra =
        worldType === 'isekai'
          ? 'isekai_standard'
          : state.world.firstGateOpened
          ? 'post_first_gate'
          : 'pre_first_gate';
      const usedPatIds = new Set(nar3.mysteries.map((m) => m.patternId));
      const eligible = PHASE12_MYSTERY_PATTERNS_80.filter(
        (p) =>
          !usedPatIds.has(p.patternId) &&
          (p.worldScope === 'common' || p.worldScope === worldType) &&
          (p.eraScope === 'any' || p.eraScope === worldEra) &&
          state.character.ageMonths >= p.minAgeMonths
      );
      if (eligible.length > 0) {
        const picked =
          eligible[deterministicHash32(`${state.worldId}::mys_seed::${state.tick}`) % eligible.length];
        this.createMysteryInstance3(state, e2, picked.patternId, `mys_org_${state.tick}`);
      }
    }
  }

  // =========================================================================
  // CONTENT VALIDATOR 3.0 WITH QUARANTINE
  // =========================================================================

  public static validateAllNarrative3Content(
    overrideBundle?: {
      extraStorylets?: NarrativeStoryletArchetype2[];
      extraArcs?: StoryArcTemplate2[];
    }
  ): Narrative3ValidationReport {
    this.ensurePhase12NarrativePackRegistered();

    const errors: Array<{ code: string; targetId: string; message: string }> = [];
    const warnings: Array<{ code: string; targetId: string; message: string }> = [];
    const quarantinedSet = new Set<string>();

    const pushErr = (code: string, targetId: string, message: string) => {
      errors.push({ code, targetId, message });
      quarantinedSet.add(targetId);
    };

    const allStorylets = [
      ...NarrativeContentRegistry2.getAllStorylets(),
      ...(overrideBundle?.extraStorylets || []),
    ];
    const allArcs = [
      ...NarrativeContentRegistry2.getAllStoryArcTemplates(),
      ...(overrideBundle?.extraArcs || []),
    ];

    // 1. Run canonical Phase 11.2 compiler checks across full merged catalog
    const baseReport = compileAndValidateNarrativeContent({
      storylets: allStorylets,
      storyArcs: allArcs,
    });
    for (const e of baseReport.errors) {
      pushErr(e.code, e.targetId, e.message);
    }
    for (const w of baseReport.warnings) {
      warnings.push({ code: w.code, targetId: w.targetId, message: w.message });
    }

    // 2. Phase 12 Deep Narrative Quality, Pre-Gate Purity, Childhood Safety, Zero Placeholder/CJK checks
    const checkTextQuality = (
      id: string,
      texts: string[],
      worldScope: string,
      eraScope: string,
      minAgeMonths?: number
    ) => {
      const joined = texts.join(' ');
      CJK_HAN_REGEX.lastIndex = 0;
      FORBIDDEN_EMOTION_REGEX.lastIndex = 0;
      if (CJK_HAN_REGEX.test(joined)) {
        pushErr('CJK_LEAK', id, 'Detected unintended CJK Han character in Thai text');
      }
      if (/\bundefined\b|\bnull\b|TODO/i.test(joined)) {
        pushErr('PLACEHOLDER_OR_UNDEFINED', id, 'Detected undefined/null/TODO token');
      }
      // The renderer supports both the legacy and current name tokens.
      const strippedKnown = joined
        .replace(/\{\{actorName\}\}/g, '')
        .replace(/\{\{playerName\}\}/g, '')
        .replace(/\{\{settlementName\}\}/g, '');
      PLACEHOLDER_REGEX.lastIndex = 0;
      if (PLACEHOLDER_REGEX.test(strippedKnown.replace(/\{(?:npcName|playerName|cityName)\}/g, ''))) {
        pushErr('UNSUPPORTED_PLACEHOLDER', id, 'Detected unsupported placeholder token');
      }
      if (FORBIDDEN_EMOTION_REGEX.test(joined)) {
        pushErr('FORCED_PLAYER_EMOTION', id, 'Detected forced player emotion phrase');
      }
      for (const phrase of FORBIDDEN_GENERIC_CHOICE_PHRASES) {
        if (joined.includes(phrase)) {
          pushErr('FORBIDDEN_GENERIC_CHOICE', id, `Banned generic phrase: ${phrase}`);
        }
      }
      if (worldScope === 'hunter' && eraScope === 'pre_first_gate' && PRE_GATE_FORBIDDEN_REGEX.test(joined)) {
        pushErr('PRE_GATE_CONCEPT_LEAK', id, 'Pre-First-Gate Hunter content mentions Gate/Hunter/Awakening concept');
      }
      if (minAgeMonths !== undefined && minAgeMonths < 144 && /(แต่งงาน|คู่ครอง|หย่าร้าง|ตื่นพลังระดับ)/.test(joined)) {
        pushErr('CHILDHOOD_INAPPROPRIATE', id, 'Pre-age-12 content contains adult/romance/power topic');
      }
    };

    for (const stl of allStorylets) {
      checkTextQuality(
        stl.storyletId,
        [stl.titleTemplateTh, stl.narrativeTemplateTh, stl.situationTh, stl.stakeTh],
        stl.worldScope,
        stl.eraScope,
        stl.ageScope.minAgeMonths
      );
    }

    // 3. Validate Phase 12 Story Arcs (>= 5 non-terminal beats, >= 2 routes, >= 2 RESOLVED terminals, refusal exit)
    for (const arc of PHASE12_STORY_ARCS_60) {
      const nonTerminal = arc.states.filter((s) => !s.isTerminal);
      const resolvedTerminals = arc.states.filter((s) => s.isTerminal && s.resolutionType === 'RESOLVED');
      const refusalTerminal = arc.states.filter((s) => s.isTerminal && s.resolutionType === 'ABANDONED');
      if (nonTerminal.length < 5) {
        pushErr('ARC_TOO_SHORT', arc.arcTemplateId, `Arc has ${nonTerminal.length} non-terminal beats (< 5)`);
      }
      if (resolvedTerminals.length < 2) {
        pushErr('ARC_MISSING_ALT_RESOLUTION', arc.arcTemplateId, `Arc has ${resolvedTerminals.length} resolved endings (< 2)`);
      }
      if (refusalTerminal.length < 1) {
        pushErr('ARC_MISSING_REFUSAL_EXIT', arc.arcTemplateId, 'Arc missing clean refusal/abandonment terminal');
      }
      checkTextQuality(
        arc.arcTemplateId,
        [arc.titleTh, arc.summaryTh, ...arc.states.map((s) => `${s.labelTh} ${s.descriptionTh}`)],
        arc.worldScope,
        arc.eraScope,
        arc.minAgeMonths
      );
    }

    // 4. Validate 120 Dialogue Families
    const dlgIds = new Set<string>();
    for (const d of PHASE12_DIALOGUE_FAMILIES_120) {
      if (dlgIds.has(d.familyId)) pushErr('DUPLICATE_DIALOGUE_ID', d.familyId, 'Duplicate dialogue familyId');
      dlgIds.add(d.familyId);
      checkTextQuality(
        d.familyId,
        [...d.openingLinesTh, ...d.followUpLinesTh, ...d.closingLinesTh],
        d.worldScope,
        d.eraScope,
        d.minAgeMonths
      );
    }

    // 5. Validate 100 NPC Personal Stories
    const npcIds = new Set<string>();
    for (const ns of PHASE12_NPC_PERSONAL_STORIES_100) {
      if (npcIds.has(ns.templateId)) pushErr('DUPLICATE_NPC_STORY3_ID', ns.templateId, 'Duplicate NPC story templateId');
      npcIds.add(ns.templateId);
      if (ns.beatsTh.length < 5) pushErr('NPC_STORY_TOO_SHORT', ns.templateId, 'NPC story needs 5 beats');
      checkTextQuality(
        ns.templateId,
        [ns.titleTh, ns.summaryTh, ...ns.beatsTh, ns.autonomousResolutionTh, ns.assistedResolutionTh],
        ns.worldScope,
        ns.eraScope
      );
    }

    // 6. Validate 80 Mystery Patterns
    const mysIds = new Set<string>();
    for (const mp of PHASE12_MYSTERY_PATTERNS_80) {
      if (mysIds.has(mp.patternId)) pushErr('DUPLICATE_MYSTERY_ID', mp.patternId, 'Duplicate mystery patternId');
      mysIds.add(mp.patternId);
      if (mp.possibleTruths.length < 2 || mp.clues.length < 3) {
        pushErr('MYSTERY_INCOMPLETE', mp.patternId, 'Mystery requires >=2 truths and 3 clues');
      }
      checkTextQuality(
        mp.patternId,
        [
          mp.titleTh,
          mp.premiseTh,
          ...mp.possibleTruths.map((t) => t.truthSummaryTh),
          ...mp.clues.map((c) => `${c.labelTh} ${c.revealedDetailTh}`),
        ],
        mp.worldScope,
        mp.eraScope,
        mp.minAgeMonths
      );
    }

    // 7. Validate 100 Delayed Consequence Patterns
    const csqIds = new Set<string>();
    for (const cp of PHASE12_CONSEQUENCE_PATTERNS_100) {
      if (csqIds.has(cp.patternId)) pushErr('DUPLICATE_CONSEQ3_ID', cp.patternId, 'Duplicate consequence patternId');
      csqIds.add(cp.patternId);
      checkTextQuality(cp.patternId, [cp.titleTh, cp.outcomeSummaryTh], cp.worldScope, cp.eraScope);
    }

    // 8. Validate 100 Life Log Narrative Patterns
    const logIds = new Set<string>();
    for (const lp of PHASE12_LIFELOG_PATTERNS_100) {
      if (logIds.has(lp.patternId)) pushErr('DUPLICATE_LIFELOG3_ID', lp.patternId, 'Duplicate life log patternId');
      logIds.add(lp.patternId);
      checkTextQuality(lp.patternId, [lp.templateWithDeltaTh, lp.templateSteadyTh], lp.worldScope, lp.eraScope);
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      quarantinedIds: Array.from(quarantinedSet),
      counts: {
        storyletsTotal: allStorylets.length,
        storyletsPhase12: PHASE12_ALL_STORYLETS_600.length,
        storyletsCommon: allStorylets.filter((s) => s.worldScope === 'common').length,
        storyletsIsekai: allStorylets.filter((s) => s.worldScope === 'isekai').length,
        storyletsHunter: allStorylets.filter((s) => s.worldScope === 'hunter').length,
        storyArcsTotal: allArcs.length,
        storyArcsPhase12: PHASE12_STORY_ARCS_60.length,
        dialogueFamilies: PHASE12_DIALOGUE_FAMILIES_120.length,
        npcPersonalStories: PHASE12_NPC_PERSONAL_STORIES_100.length,
        mysteryPatterns: PHASE12_MYSTERY_PATTERNS_80.length,
        consequencePatterns: PHASE12_CONSEQUENCE_PATTERNS_100.length,
        lifeLogPatterns: PHASE12_LIFELOG_PATTERNS_100.length,
      },
    };
  }

  public static quarantineInvalidContent(
    e2: Engine2RuntimeState,
    invalidIds: string[]
  ): void {
    if (!e2.narrative3) return;
    const set = new Set(e2.narrative3.quarantinedContentIds);
    for (const id of invalidIds) set.add(id);
    e2.narrative3.quarantinedContentIds = Array.from(set);
  }
}
