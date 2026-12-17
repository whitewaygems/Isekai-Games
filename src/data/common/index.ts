import {
  CulturalNameOrderType,
  Gender,
  MonthlyFocusType,
  NamingCultureId,
  RankTier,
  RiskLevel,
  SurnameInheritanceRuleType,
  WorldType
} from '../../types/game';
import { SeededRNG } from '../../utils/rng';
import {
  HUNTER_NAMING_CULTURE_IDS,
  ISEKAI_NAMING_CULTURE_IDS,
  NAMING_CULTURE_PROFILES
} from '../culturalNamingCatalog';
import { CulturalNamingEngine } from '../../engine/CulturalNamingEngine';

// ============================================================================
// PHASE 9.2.1 + PHASE 10.1.1: CULTURALLY STRUCTURED THAI NAME POOLS
// 100% Thai script, 0 CJK, 0 cross-nationality random mixing
// ============================================================================

export const THAI_ISEKAI_GIVEN_NAMES: Record<Gender, string[]> = {
  male: Array.from(
    new Set(
      ISEKAI_NAMING_CULTURE_IDS.flatMap((cid) => NAMING_CULTURE_PROFILES[cid].masculineGivenNames)
    )
  ),
  female: Array.from(
    new Set(
      ISEKAI_NAMING_CULTURE_IDS.flatMap((cid) => NAMING_CULTURE_PROFILES[cid].feminineGivenNames)
    )
  ),
  nonbinary: Array.from(
    new Set(
      ISEKAI_NAMING_CULTURE_IDS.flatMap((cid) => NAMING_CULTURE_PROFILES[cid].neutralGivenNames)
    )
  )
};

export const THAI_ISEKAI_SURNAMES: string[] = Array.from(
  new Set(ISEKAI_NAMING_CULTURE_IDS.flatMap((cid) => NAMING_CULTURE_PROFILES[cid].familyNames))
);

export const THAI_HUNTER_GIVEN_NAMES: Record<Gender, string[]> = {
  male: Array.from(
    new Set(
      HUNTER_NAMING_CULTURE_IDS.flatMap((cid) => NAMING_CULTURE_PROFILES[cid].masculineGivenNames)
    )
  ),
  female: Array.from(
    new Set(
      HUNTER_NAMING_CULTURE_IDS.flatMap((cid) => NAMING_CULTURE_PROFILES[cid].feminineGivenNames)
    )
  ),
  nonbinary: Array.from(
    new Set(
      HUNTER_NAMING_CULTURE_IDS.flatMap((cid) => NAMING_CULTURE_PROFILES[cid].neutralGivenNames)
    )
  )
};

export const THAI_HUNTER_SURNAMES: string[] = Array.from(
  new Set(HUNTER_NAMING_CULTURE_IDS.flatMap((cid) => NAMING_CULTURE_PROFILES[cid].familyNames))
);

function buildCulturallyConsistentNameList(
  cultureIds: NamingCultureId[],
  gender: Gender
): string[] {
  const result: string[] = [];
  const seen = new Set<string>();
  for (const cid of cultureIds) {
    const prof = NAMING_CULTURE_PROFILES[cid];
    const givenPool =
      gender === 'female'
        ? prof.feminineGivenNames
        : gender === 'nonbinary' && prof.neutralGivenNames.length > 0
        ? prof.neutralGivenNames
        : prof.masculineGivenNames;
    const surnamePool = prof.familyNames;
    const count = Math.min(45, givenPool.length);
    for (let i = 0; i < count; i++) {
      const g = givenPool[i];
      const s = surnamePool[(i * 7 + (gender === 'female' ? 13 : 3)) % surnamePool.length];
      const full = CulturalNamingEngine.formatDisplayName(g, s, prof.nameOrder);
      if (!seen.has(full)) {
        seen.add(full);
        result.push(full);
      }
    }
  }
  return result;
}

// Pre-combined culturally coherent arrays (never mixes given name & surname across cultures)
export const THAI_ISEKAI_NAMES: Record<Gender, string[]> = {
  male: buildCulturallyConsistentNameList(ISEKAI_NAMING_CULTURE_IDS, 'male'),
  female: buildCulturallyConsistentNameList(ISEKAI_NAMING_CULTURE_IDS, 'female'),
  nonbinary: buildCulturallyConsistentNameList(ISEKAI_NAMING_CULTURE_IDS, 'nonbinary')
};

export const THAI_HUNTER_NAMES: Record<Gender, string[]> = {
  male: buildCulturallyConsistentNameList(HUNTER_NAMING_CULTURE_IDS, 'male'),
  female: buildCulturallyConsistentNameList(HUNTER_NAMING_CULTURE_IDS, 'female'),
  nonbinary: buildCulturallyConsistentNameList(HUNTER_NAMING_CULTURE_IDS, 'nonbinary')
};

/**
 * PHASE 9.2.1 (Section 9): Deterministic Subseed Derivation per NPC
 * Ensures every NPC gets an isolated name RNG subseed that never collides.
 */
export function deriveNpcNameSubseed(worldSeed: number, npcId: string, sequenceIndex: number): number {
  return SeededRNG.hashString(`${worldSeed}::${npcId}::${sequenceIndex}::npc_name_v921`);
}

/**
 * PHASE 9.2.1 + PHASE 10.1.1: Authoritative Deterministic Cultural NPC Name Generator
 * - Selects a coherent NamingCultureProfile based on worldType, race, regionId, or forcedSurname's culture
 * - Enforces cultural nameOrder (FAMILY_NAME_FIRST for KOREAN / CHINESE; GIVEN_NAME_FIRST for THAI, JAPANESE, ENGLISH, etc.)
 * - Never returns a duplicate fullName against `usedFullNames`
 * - Avoids duplicate givenName inside the same immediate family scope (`usedGivenNamesInScope`)
 */
export function generateDeterministicNpcThaiName(params: {
  world: WorldType;
  gender: Gender;
  worldSeed: number;
  npcId: string;
  sequenceIndex: number;
  usedFullNames?: Set<string>;
  usedGivenNamesInScope?: Set<string>;
  forcedSurname?: string;
  namingCultureId?: NamingCultureId;
  inheritedSurnameCultureId?: NamingCultureId;
  race?: string;
  birthRegionId?: string;
  parentCultureIds?: NamingCultureId[];
}): {
  givenName: string;
  surname: string;
  fullName: string;
  namingCultureId: NamingCultureId;
  cultureId: string;
  nationalityId: string;
  birthRegionId: string;
  currentResidenceId: string;
  nameOrder: CulturalNameOrderType;
  surnameInheritanceRule: SurnameInheritanceRuleType;
  parentCultureIds: NamingCultureId[];
  namingOriginNote: string;
} {
  let effectiveCultureId = params.namingCultureId;
  let effectiveSurnameCultureId = params.inheritedSurnameCultureId;

  if (params.forcedSurname && params.forcedSurname.trim().length > 0 && !effectiveCultureId) {
    const matchedCultures = CulturalNamingEngine.detectCultureIdsForToken(
      params.forcedSurname.trim(),
      params.world,
      'family'
    );
    if (matchedCultures.length > 0) {
      effectiveCultureId = matchedCultures[0];
      effectiveSurnameCultureId = matchedCultures[0];
    }
  }

  const res = CulturalNamingEngine.generateCulturalName({
    worldType: params.world,
    gender: params.gender,
    worldSeed: params.worldSeed,
    characterId: params.npcId,
    sequenceIndex: params.sequenceIndex,
    race: params.race,
    birthRegionId: params.birthRegionId,
    namingCultureId: effectiveCultureId,
    inheritedFamilyName: params.forcedSurname,
    inheritedSurnameCultureId: effectiveSurnameCultureId || effectiveCultureId,
    parentCultureIds: params.parentCultureIds,
    usedFullNames: params.usedFullNames,
    usedGivenNamesInScope: params.usedGivenNamesInScope
  });

  return {
    givenName: res.givenName,
    surname: res.familyName,
    fullName: res.displayName,
    namingCultureId: res.namingCultureId,
    cultureId: res.cultureId,
    nationalityId: res.nationalityId,
    birthRegionId: res.birthRegionId,
    currentResidenceId: res.currentResidenceId,
    nameOrder: res.nameOrder,
    surnameInheritanceRule: res.surnameInheritanceRule,
    parentCultureIds: res.parentCultureIds,
    namingOriginNote: res.namingOriginNote
  };
}

export interface FocusDefinition {
  id: MonthlyFocusType;
  name: string;
  minAgeYears: number;
  description: Record<WorldType, string>;
  statGains: {
    str?: number;
    agi?: number;
    vit?: number;
    int?: number;
    sense?: number;
    mana?: number;
    mood?: number;
    stress?: number;
    hp?: number;
  };
}

export const MONTHLY_FOCUS_DEFINITIONS: FocusDefinition[] = [
  {
    id: 'rest',
    name: 'พักผ่อนและฟื้นฟู',
    minAgeYears: 0,
    description: {
      isekai: 'พักฟื้นร่างกายและจิตใจในบ้าน ลดความเครียดและรักษาบาดแผล',
      hunter: 'นอนหลับพักผ่อนและดูแลสุขภาพจิตใจ ลดความเหนื่อยล้าสะสม'
    },
    statGains: { hp: 8, mood: 6, stress: -10, vit: 0.4 }
  },
  {
    id: 'social',
    name: 'สังคมและครอบครัว',
    minAgeYears: 0,
    description: {
      isekai: 'ใช้เวลากับครอบครัว ผูกมิตรกับผู้คนในเมือง และสร้างสายสัมพันธ์ในสมาคม',
      hunter: 'พูดคุยกับคนในครอบครัว สร้างคอนเนคชั่นกับเพื่อนร่วมทีมและสมาคม'
    },
    statGains: { mood: 4, stress: -4, sense: 0.4 }
  },
  {
    id: 'study',
    name: 'ศึกษาความรู้',
    minAgeYears: 4,
    description: {
      isekai: 'อ่านตำราประวัติศาสตร์ทวีป อักขระเวท และศาสตร์การปกครอง',
      hunter: 'ตั้งใจเรียน ศึกษาข้อมูลอนุภาคเกต เทคโนโลยีหินเวท และกลยุทธ์'
    },
    statGains: { int: 1.8, sense: 0.6, stress: 2 }
  },
  {
    id: 'physical',
    name: 'ฝึกฝนร่างกาย',
    minAgeYears: 6,
    description: {
      isekai: 'ฝึกหวดดาบ วิ่งแบกน้ำหนัก และเสริมสร้างกล้ามเนื้อเพื่อเตรียมพร้อมออกศึก',
      hunter: 'ออกกำลังกายหนัก ฝึกศิลปะการต่อสู้ และเสริมความคล่องตัวในสนามรบ'
    },
    statGains: { str: 1.5, agi: 1.3, vit: 1.4, stress: 3 }
  },
  {
    id: 'power',
    name: 'ฝึกพลัง / เวทมนตร์',
    minAgeYears: 10,
    description: {
      isekai: 'ทำสมาธิโคจรวงจรมานาและฝึกฝนการร่ายเวทหรือปราณออร่า',
      hunter: 'ฝึกควบคุมคลื่นพลังงานอีเธอร์และขัดเกลาประสาทสัมผัสรับรู้มิติ'
    },
    statGains: { mana: 1.8, sense: 1.2, int: 0.6, stress: 4 }
  },
  {
    id: 'work',
    name: 'ทำงานหาเงิน',
    minAgeYears: 13,
    description: {
      isekai: 'ทุ่มเททำงานในสายอาชีพหรือรับจ้างทั่วไปเพื่อสะสมเหรียญทองและผลงาน',
      hunter: 'ทุ่มเททำงานประจำหรือรับงานพิเศษเพื่อสร้างรายได้และความก้าวหน้าในอาชีพ'
    },
    statGains: { int: 0.5, stress: 5, mood: -2 }
  },
  {
    id: 'adventure',
    name: 'ผจญภัย / เข้า Gate',
    minAgeYears: 15,
    description: {
      isekai: 'ออกสำรวจดันเจี้ยนและล่าสัตว์อสูรเพื่อสะสมชื่อเสียงและผลงานเลื่อนแรงก์',
      hunter: 'เข้าร่วมปาร์ตี้เข้าสำรวจเกตหรือปฏิบัติภารกิจภาคสนามที่มีความเสี่ยงสูง'
    },
    statGains: { str: 0.9, agi: 0.9, sense: 1.1, mana: 0.9, stress: 6 }
  }
];

export const RANK_ORDER: RankTier[] = ['NONE', 'F', 'E', 'D', 'C', 'B', 'A', 'S', 'SS', 'SSS'];

export function getRankIndex(rank: RankTier): number {
  return RANK_ORDER.indexOf(rank);
}

export function isRankAtLeast(current: RankTier, required: RankTier): boolean {
  return getRankIndex(current) >= getRankIndex(required);
}

export type SimplifiedFocusGroupId = 'train' | 'career_action' | 'social' | 'rest';

export interface SimplifiedFocusGroupDef {
  id: SimplifiedFocusGroupId;
  label: string;
  icon: string;
  oneLineDesc: {
    isekai: string;
    hunter: string;
  };
  subFocusIds: MonthlyFocusType[];
}

export const SIMPLIFIED_FOCUS_GROUPS: SimplifiedFocusGroupDef[] = [
  {
    id: 'train',
    label: 'ฝึกฝน',
    icon: '🔥',
    oneLineDesc: {
      isekai: 'เลือกฝึกความรู้ ร่างกาย หรือพลังเวทตามที่ปลดล็อก',
      hunter: 'เลือกเรียนความรู้ ฟิตร่างกาย หรือฝึกพลังอีเธอร์'
    },
    subFocusIds: ['study', 'physical', 'power']
  },
  {
    id: 'career_action',
    label: 'ทำงาน / ผจญภัย',
    icon: '⚔️',
    oneLineDesc: {
      isekai: 'เลือกทำงานหาเหรียญทอง หรือออกสำรวจดันเจี้ยน',
      hunter: 'เลือกทำงานสร้างรายได้ หรือออกภารกิจสำรวจเกต'
    },
    subFocusIds: ['work', 'adventure']
  },
  {
    id: 'social',
    label: 'เข้าสังคม',
    icon: '🤝',
    oneLineDesc: {
      isekai: 'ใช้เวลากับครอบครัว ผูกมิตร และสร้างสายสัมพันธ์',
      hunter: 'ใกล้ชิดครอบครัว สร้างเพื่อนและคอนเนคชั่นในเมือง'
    },
    subFocusIds: ['social']
  },
  {
    id: 'rest',
    label: 'พักผ่อน',
    icon: '🌿',
    oneLineDesc: {
      isekai: 'ฟื้นฟูร่างกาย ทำให้อารมณ์ดี และคลายความเครียด',
      hunter: 'พักฟื้นสุขภาพ ลดความเหนื่อยล้าและความเครียดสะสม'
    },
    subFocusIds: ['rest']
  }
];

export const RISK_LEVEL_LABELS: Record<
  RiskLevel,
  { label: string; shortLabel: string; icon: string; hintTh: string; colorClass: string }
> = {
  CERTAIN: {
    label: '1. แน่นอน',
    shortLabel: 'แน่นอน',
    icon: '✓',
    hintTh: 'โอกาสสำเร็จสูงมาก แทบไม่มีความเสี่ยงพลาด',
    colorClass: 'text-emerald-400 border-emerald-500/40 bg-emerald-950/40'
  },
  LIKELY: {
    label: '2. น่าจะสำเร็จ',
    shortLabel: 'น่าจะสำเร็จ',
    icon: '▲',
    hintTh: 'แนวโน้มดี มีโอกาสผ่านสูงจากความสามารถปัจจุบัน',
    colorClass: 'text-teal-300 border-teal-500/40 bg-teal-950/40'
  },
  RISKY: {
    label: '3. เสี่ยง',
    shortLabel: 'เสี่ยง',
    icon: '◆',
    hintTh: 'ผลลัพธ์ก้ำกึ่ง อาจสำเร็จหรือเผชิญอุปสรรคได้',
    colorClass: 'text-amber-300 border-amber-500/40 bg-amber-950/40'
  },
  HIGH_RISK: {
    label: '4. เสี่ยงสูง',
    shortLabel: 'เสี่ยงสูง',
    icon: '⚠',
    hintTh: 'โอกาสพลาดสูงและอาจส่งผลกระทบหนักต่อสถานะ',
    colorClass: 'text-orange-400 border-orange-500/40 bg-orange-950/40'
  },
  NEAR_IMPOSSIBLE: {
    label: '5. แทบเป็นไปไม่ได้',
    shortLabel: 'แทบเป็นไปไม่ได้',
    icon: '✕',
    hintTh: 'โอกาสสำเร็จต่ำมาก ควรเตรียมตัวหรือฝึกฝนเพิ่มก่อน',
    colorClass: 'text-rose-400 border-rose-500/40 bg-rose-950/40'
  },
  IMPOSSIBLE: {
    label: '6. เป็นไปไม่ได้เลย',
    shortLabel: 'เป็นไปไม่ได้',
    icon: '⛔',
    hintTh: 'เกินขีดจำกัดปัจจุบันมาก แทบไม่มีโอกาสผ่านได้',
    colorClass: 'text-red-500 border-red-600/50 bg-red-950/60'
  }
};
