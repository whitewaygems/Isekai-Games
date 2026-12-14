import {
  CharacterStats,
  EventChoiceDefinition,
  EventIntensityLevel,
  GameEventDefinition,
  WorldType
} from '../../../types/game';

export interface Phase7CompactChoiceSpec {
  id: string;
  text: string;
  costMoney?: number;
  outcomeText: string;
  statChanges?: Record<string, number>;
  addFlags?: string[];
  nextEventId?: string;
  nextEventDelayMonths?: number;
}

export interface Phase7CompactEventSpec {
  id: string;
  packId: string;
  title: string;
  world: WorldType | 'common';
  category: string;
  rarity?: string;
  weight?: number;
  intensityLevel?: EventIntensityLevel;
  isRareEvent?: boolean;
  minAge: number;
  maxAge: number;
  chainId?: string;
  chainStep?: number;
  prerequisiteEventIds?: string[];
  nextChainEventIds?: string[];
  maxTriggersPerLife?: number;
  description: string;
  choices: Phase7CompactChoiceSpec[];
}

function mapCategory(
  rawCategory: string,
  hasChainId: boolean,
  minAge: number
): GameEventDefinition['category'] {
  if (hasChainId) return 'chain';
  if (minAge < 12) return 'childhood';
  switch (rawCategory) {
    case 'childhood':
      return 'childhood';
    case 'education':
    case 'training':
    case 'magic':
      return 'training';
    case 'awakening':
    case 'race':
    case 'faith':
      return 'awakening';
    case 'career':
    case 'wealth':
      return 'career';
    case 'adventure':
    case 'gate':
    case 'dungeon':
      return 'dungeon';
    case 'family':
    case 'social':
    case 'mentor':
    case 'rival':
    case 'relationship':
      return 'relationship';
    case 'guild':
    case 'politics':
    case 'military':
    case 'faction':
      return 'faction';
    case 'world':
    case 'world_crisis':
      return 'world_crisis';
    case 'milestone':
      return 'milestone';
    default:
      return 'random_life';
  }
}

function normalizeStatChanges(raw?: Record<string, number>, costMoney?: number): Partial<CharacterStats> {
  const result: Partial<CharacterStats> = {};
  if (costMoney && costMoney > 0) {
    result.money = -costMoney;
  }
  if (!raw) return result;

  const validKeys: (keyof CharacterStats)[] = [
    'hp',
    'mood',
    'stress',
    'str',
    'agi',
    'vit',
    'int',
    'sense',
    'mana',
    'luck',
    'fame',
    'money'
  ];

  for (const [k, v] of Object.entries(raw)) {
    if (typeof v !== 'number' || v === 0) continue;
    if ((validKeys as string[]).includes(k)) {
      const key = k as keyof CharacterStats;
      result[key] = (result[key] || 0) + v;
    } else if (k === 'karma') {
      // Translate karma into fame and mood boost
      const fameBoost = Math.round(v * 0.4);
      const moodBoost = Math.round(v * 0.3);
      if (fameBoost !== 0) result.fame = (result.fame || 0) + fameBoost;
      if (moodBoost !== 0) result.mood = (result.mood || 0) + moodBoost;
    }
  }
  return result;
}

function buildShortPreview(stats: Partial<CharacterStats>): string {
  const parts: string[] = [];
  if (stats.str) parts.push(`STR ${stats.str > 0 ? '+' : ''}${stats.str}`);
  if (stats.int) parts.push(`INT ${stats.int > 0 ? '+' : ''}${stats.int}`);
  if (stats.mana) parts.push(`MANA ${stats.mana > 0 ? '+' : ''}${stats.mana}`);
  if (stats.hp) parts.push(`HP ${stats.hp > 0 ? '+' : ''}${stats.hp}`);
  if (stats.money) parts.push(`เงิน ${stats.money > 0 ? '+' : ''}${stats.money}`);
  if (stats.fame) parts.push(`ชื่อเสียง ${stats.fame > 0 ? '+' : ''}${stats.fame}`);
  if (stats.mood) parts.push(`อารมณ์ ${stats.mood > 0 ? '+' : ''}${stats.mood}`);
  return parts.length > 0 ? parts.slice(0, 3).join(' / ') : 'ส่งผลต่อเส้นทางชีวิตของคุณ';
}

export function normalizePhase7CompactEvents(
  specs: Phase7CompactEventSpec[],
  packId: string
): GameEventDefinition[] {
  return specs.map((spec) => {
    const isUnique =
      spec.maxTriggersPerLife === 1 ||
      Boolean(spec.chainId) ||
      Boolean(spec.isRareEvent) ||
      spec.rarity === 'epic' ||
      spec.rarity === 'legendary';

    const choices: EventChoiceDefinition[] = spec.choices.map((c, idx) => {
      const normalizedStats = normalizeStatChanges(c.statChanges, c.costMoney);
      const flags = [...(c.addFlags || [])];
      if (flags.length === 0) {
        flags.push(`${spec.id}_${c.id}_chosen`);
      }

      return {
        id: `${spec.id}_${c.id || `c${idx + 1}`}`,
        text: c.text,
        requirements: c.costMoney ? { minMoney: c.costMoney } : undefined,
        difficulty: 0,
        shortTermPreview: buildShortPreview(normalizedStats),
        longTermPreview: c.nextEventId
          ? 'เชื่อมโยงสู่เหตุการณ์ต่อเนื่องในสายเนื้อเรื่อง'
          : 'บันทึกเป็นประสบการณ์สำคัญในเส้นทางชีวิต',
        followUpEventId: c.nextEventId,
        followUpDelayMonths: c.nextEventDelayMonths || (c.nextEventId ? 12 : undefined),
        successOutcome: {
          statChanges: normalizedStats,
          setFlags: flags,
          narrativeText: c.outcomeText,
          scheduleConsequence: c.nextEventId
            ? {
                delayMonths: c.nextEventDelayMonths || 12,
                description: `ผลสืบเนื่องจาก: ${spec.title}`,
                forcedEventId: c.nextEventId,
                flagToSet: `${spec.id}_completed`
              }
            : undefined
        }
      };
    });

    return {
      id: spec.id,
      packId,
      title: spec.title,
      world: spec.world,
      category: mapCategory(spec.category, Boolean(spec.chainId), spec.minAge),
      chainId: spec.chainId,
      chainName: spec.chainId,
      chainStep: spec.chainStep,
      minAgeMonths: spec.minAge * 12,
      maxAgeMonths: spec.maxAge * 12 + 11,
      descriptionTemplate: spec.description,
      requirements: {
        minAgeMonths: spec.minAge * 12,
        maxAgeMonths: spec.maxAge * 12 + 11,
        minAgeYears: spec.minAge,
        maxAgeYears: spec.maxAge,
        prerequisiteEvents: spec.prerequisiteEventIds
      },
      prerequisites: spec.prerequisiteEventIds,
      weight: spec.weight || 12,
      cooldownMonths: isUnique ? 999 : 36,
      uniqueOncePerLife: isUnique,
      intensityLevel: spec.intensityLevel || 2,
      isRareEvent: Boolean(spec.isRareEvent || spec.rarity === 'legendary'),
      choices
    };
  });
}
