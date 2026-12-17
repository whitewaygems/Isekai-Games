import {
  CharacterStats,
  EventChoiceDefinition,
  EventIntensityLevel,
  EventRequirement,
  GameEventDefinition,
  MonthlyFocusType,
  NPCRelationshipRole,
  RankTier,
  WorldType,
} from '../../../types/game';

export type Phase85StatsInput = Partial<CharacterStats> & { cha?: number };

function sanitizePhase85Stats(
  input?: Phase85StatsInput,
  fallback?: Partial<CharacterStats>
): Partial<CharacterStats> | undefined {
  if (!input) return fallback;
  const { cha, ...rest } = input;
  const cleaned: Partial<CharacterStats> = { ...rest };
  if (typeof cha === 'number') {
    cleaned.fame = (cleaned.fame ?? 0) + cha;
  }
  return cleaned;
}

export interface Phase85ChoiceOptionSpec {
  idSuffix?: string;
  text: string;
  stat?: keyof CharacterStats | 'cha';
  diff?: number;
  combatCheck?: boolean;
  minStats?: Phase85StatsInput;
  minMoney?: number;
  requiredFlags?: string[];
  requiredRanks?: RankTier[];
  requiresAliveNpcRole?: NPCRelationshipRole;
  winText: string;
  winStats?: Phase85StatsInput;
  winFlags?: string[];
  failText?: string;
  failStats?: Phase85StatsInput;
  failFlags?: string[];
  nextEventId?: string;
  nextDelayMonths?: number;
  npcRole?: NPCRelationshipRole;
  affectionDelta?: number;
  grantRank?: RankTier;
  grantSkillId?: string;
  changeCareerId?: string;
  permanentInjury?: string;
  worldChanges?: Partial<{
    stability: number;
    economy: number;
    threatLevel: number;
    warTension: number;
    dungeonActivity: number;
    gateActivity: number;
    publicSafety: number;
  }>;
}

export interface Phase85CompactEventSpec {
  id: string;
  title: string;
  world: WorldType | 'common';
  category: GameEventDefinition['category'];
  packId: string;
  minAgeYears: number;
  maxAgeYears: number;
  desc: string;
  weight?: number;
  cooldownMonths?: number;
  uniqueOnce?: boolean;
  intensity?: EventIntensityLevel;
  isRare?: boolean;
  chainId?: string;
  chainName?: string;
  chainStep?: 1 | 2 | 3 | 4 | 5;
  req?: Partial<EventRequirement> & {
    requiredFocus?: MonthlyFocusType[];
  };
  c1: Phase85ChoiceOptionSpec;
  c2: Phase85ChoiceOptionSpec;
  c3?: Phase85ChoiceOptionSpec;
  c4?: Phase85ChoiceOptionSpec;
}

function buildChoiceFromSpec(
  eventId: string,
  eventTitle: string,
  index: number,
  cSpec: Phase85ChoiceOptionSpec
): EventChoiceDefinition {
  const suffix = cSpec.idSuffix || `c${index}`;
  const diff = cSpec.diff ?? 0;
  const primaryStat: keyof CharacterStats | undefined =
    cSpec.stat === 'cha' ? 'fame' : cSpec.stat;

  return {
    id: `${eventId}_${suffix}`,
    text: cSpec.text,
    difficulty: diff,
    primaryStat,
    combatCheck: cSpec.combatCheck,
    requirements:
      cSpec.minStats ||
      cSpec.minMoney ||
      cSpec.requiredFlags ||
      cSpec.requiredRanks ||
      cSpec.requiresAliveNpcRole
        ? {
            minStats: sanitizePhase85Stats(cSpec.minStats),
            minMoney: cSpec.minMoney,
            requiredFlags: cSpec.requiredFlags,
            requiredRanks: cSpec.requiredRanks,
            requiresAliveNpcRole: cSpec.requiresAliveNpcRole,
          }
        : undefined,
    shortTermPreview:
      diff > 0
        ? `ทดสอบค่า ${(cSpec.stat || 'luck').toUpperCase()} (ความยาก ${diff})`
        : 'ทางเลือกที่ส่งผลต่อเส้นทางชีวิต',
    longTermPreview: cSpec.nextEventId
      ? 'ส่งผลต่อเนื่องสู่เหตุการณ์ถัดไปในสายเนื้อเรื่อง'
      : 'สะสมประสบการณ์และกำหนดแนวโน้มบุคลิกภาพ',
    followUpEventId: cSpec.nextEventId,
    followUpDelayMonths: cSpec.nextEventId ? cSpec.nextDelayMonths ?? 4 : undefined,
    successOutcome: {
      statChanges: sanitizePhase85Stats(cSpec.winStats, { mood: 3 }),
      setFlags: cSpec.winFlags,
      grantRank: cSpec.grantRank,
      grantSkillId: cSpec.grantSkillId,
      changeCareerId: cSpec.changeCareerId,
      worldChanges: cSpec.worldChanges,
      npcEffects: cSpec.npcRole
        ? {
            role: cSpec.npcRole,
            affectionDelta: cSpec.affectionDelta ?? 8,
            trustDelta: Math.round((cSpec.affectionDelta ?? 8) * 0.6),
            addMemoryText: `ผ่านเหตุการณ์ "${eventTitle}" ร่วมกัน`,
          }
        : undefined,
      scheduleConsequence: cSpec.nextEventId
        ? {
            delayMonths: cSpec.nextDelayMonths ?? 4,
            description: `ผลสืบเนื่องจาก ${eventTitle}`,
            forcedEventId: cSpec.nextEventId,
            requiredAliveNpcRole: cSpec.npcRole,
            fallbackConsequenceText: `สถานการณ์จาก "${eventTitle}" เปลี่ยนแปลงไปตามกาลเวลา`,
          }
        : undefined,
      narrativeText: cSpec.winText,
    },
    failureOutcome:
      diff > 0
        ? {
            statChanges: sanitizePhase85Stats(cSpec.failStats, { mood: -4, hp: -3 }),
            setFlags: cSpec.failFlags,
            permanentInjury: cSpec.permanentInjury,
            scheduleConsequence: cSpec.nextEventId
              ? {
                  delayMonths: cSpec.nextDelayMonths ?? 4,
                  description: `ผลกระทบต่อเนื่องจาก ${eventTitle}`,
                  forcedEventId: cSpec.nextEventId,
                  requiredAliveNpcRole: cSpec.npcRole,
                  fallbackConsequenceText: `ผลสืบเนื่องจาก "${eventTitle}" คลี่คลายไปอีกทางหนึ่ง`,
                }
              : undefined,
            narrativeText:
              cSpec.failText ||
              `ความพยายามใน "${eventTitle}" ไม่เป็นไปตามเป้าหมายที่วางไว้ แต่คุณยังได้เรียนรู้บทเรียนสำคัญ`,
          }
        : undefined,
  };
}

export function normalizePhase85Events(
  specs: Phase85CompactEventSpec[]
): GameEventDefinition[] {
  return specs.map((spec) => {
    const minAgeMonths = spec.minAgeYears * 12;
    const maxAgeMonths = spec.maxAgeYears * 12 + 11;

    const choices: EventChoiceDefinition[] = [
      buildChoiceFromSpec(spec.id, spec.title, 1, spec.c1),
      buildChoiceFromSpec(spec.id, spec.title, 2, spec.c2),
    ];

    if (spec.c3) {
      choices.push(buildChoiceFromSpec(spec.id, spec.title, 3, spec.c3));
    } else {
      // Automatically provide a 3rd thoughtful / cautious choice with distinct stress-relief profile
      const fallbackNextId = spec.c2.nextEventId || spec.c1.nextEventId;
      const isChildhoodOnly = spec.category === 'childhood' || spec.maxAgeYears <= 11;
      choices.push(
        buildChoiceFromSpec(spec.id, spec.title, 3, {
          idSuffix: 'c3_adaptive',
          text: 'ประเมินสถานการณ์อย่างรอบคอบและเลือกทางสายกลางที่สมดุล',
          stat: 'sense',
          diff: isChildhoodOnly ? 0 : 14,
          winText: `คุณใช้สติและประสบการณ์ไตร่ตรองอย่างรอบด้านใน "${spec.title}" จนค้นพบทางออกที่ปลอดภัยและช่วยผ่อนคลายความตึงเครียด`,
          winStats: isChildhoodOnly
            ? { sense: 2, stress: -4, mood: 3 }
            : { sense: 2, stress: -5, mood: 3, fame: -1 },
          winFlags: [`${spec.id}_adaptive_resolved`],
          failText: `แม้จะวางแผนอย่างระมัดระวังแล้ว แต่สถานการณ์ใน "${spec.title}" ก็ยังมีความท้าทายที่คุณต้องปรับตัวรับมือ`,
          failStats: { stress: 2, mood: -1 },
          nextEventId: fallbackNextId,
          nextDelayMonths: spec.c2.nextDelayMonths ?? spec.c1.nextDelayMonths ?? 4,
        })
      );
    }

    if (spec.c4) {
      choices.push(buildChoiceFromSpec(spec.id, spec.title, 4, spec.c4));
    }

    return {
      id: spec.id,
      title: spec.title,
      world: spec.world,
      category: spec.category,
      packId: spec.packId,
      chainId: spec.chainId,
      chainName: spec.chainName,
      chainStep: spec.chainStep,
      minAgeMonths,
      maxAgeMonths,
      descriptionTemplate: spec.desc,
      requirements: {
        minAgeMonths,
        maxAgeMonths,
        ...(spec.req || {}),
      },
      weight:
        spec.weight ??
        (spec.chainStep && spec.chainStep > 1
          ? 35
          : spec.world === 'hunter' && !spec.chainStep && spec.minAgeYears >= 12
          ? 26
          : 18),
      cooldownMonths:
        spec.cooldownMonths ??
        (spec.uniqueOnce
          ? 9999
          : spec.world === 'hunter' && !spec.chainStep && spec.minAgeYears >= 12
          ? 24
          : 36),
      uniqueOncePerLife: spec.uniqueOnce ?? Boolean(spec.chainStep),
      intensityLevel: spec.intensity ?? 2,
      isRareEvent: spec.isRare ?? false,
      choices,
    };
  });
}
