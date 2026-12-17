import { GameEventDefinition, WorldType } from '../../types/game';
import { getStoryNodeById } from '../mainStoryCatalog';
import { COMMON_EVENTS } from './commonEvents';
import { HUNTER_EVENTS } from './hunterEvents';
import { ISEKAI_EVENTS } from './isekaiEvents';
import { PHASE2_CHAIN_EVENTS } from './phase2Chains';
import { PHASE4_CHAIN_EVENTS } from './phase4Chains';
import { PHASE6_LIFE_EVENTS } from './phase6Events';
import { PHASE6_CHAIN_EVENTS } from './phase6Chains';
import {
  PHASE7_ALL_EVENTS,
  PHASE7_COMMON_EVENTS,
  PHASE7_CONTENT_PACKS,
  PHASE7_HUNTER_EVENTS,
  PHASE7_ISEKAI_EVENTS
} from './phase7';
import {
  PHASE85_ALL_EVENTS,
  PHASE85_COMMON_EVENTS,
  PHASE85_CONTENT_PACKS,
  PHASE85_HUNTER_EVENTS,
  PHASE85_ISEKAI_EVENTS
} from './phase85';
import {
  PHASE86_ALL_EVENTS,
  PHASE86_CHAIN_EVENTS,
  PHASE86_COMMON_EVENTS,
  PHASE86_CONTENT_PACKS,
  PHASE86_HUNTER_EVENTS,
  PHASE86_ISEKAI_EVENTS,
  PHASE86_STANDALONE_EVENTS
} from './phase86';
import {
  PHASE87_ALL_100_EVENTS,
  PHASE87_CHAIN_EVENTS,
  PHASE87_COMMON_EVENTS,
  PHASE87_CONTENT_PACKS,
  PHASE87_HUNTER_EVENTS,
  PHASE87_ISEKAI_EVENTS,
  PHASE87_STANDALONE_EVENTS
} from './phase87';
import {
  PHASE91_ALL_300_EVENTS,
  PHASE91_ALL_CHAIN_THEMES,
  PHASE91_BATCH1_EVENTS,
  PHASE91_BATCH2_EVENTS,
  PHASE91_BATCH3_EVENTS,
  PHASE91_BATCH4_EVENTS,
  PHASE91_BATCH5_EVENTS,
  PHASE91_BATCH6_EVENTS,
  PHASE91_CHAIN_EVENTS,
  PHASE91_COMMON_EVENTS,
  PHASE91_CONTENT_PACKS,
  PHASE91_HUNTER_EVENTS,
  PHASE91_ISEKAI_EVENTS,
  PHASE91_STANDALONE_EVENTS
} from './phase91';
import {
  PHASE92_ALL_180_EVENTS,
  PHASE92_ALL_CHAIN_THEMES,
  PHASE92_CHAIN_EVENTS,
  PHASE92_CONTENT_PACKS,
  PHASE92_STANDALONE_EVENTS
} from './phase92';
import {
  PHASE93_ALL_270_EVENTS,
  PHASE93_ALL_CHAIN_THEMES,
  PHASE93_CHAIN_90_EVENTS,
  PHASE93_CONTENT_PACKS,
  PHASE93_STANDALONE_180_EVENTS
} from './phase93';
import {
  PHASE94_ALL_270_EVENTS,
  PHASE94_ALL_CHAIN_THEMES,
  PHASE94_CHAIN_90_EVENTS,
  PHASE94_CONTENT_PACKS,
  PHASE94_STANDALONE_180_EVENTS
} from './phase94';
import {
  PHASE95_ALL_240_EVENTS,
  PHASE95_ALL_24_CHAIN_THEMES,
  PHASE95_CHAIN_120_EVENTS,
  PHASE95_CONTENT_PACKS,
  PHASE95_STANDALONE_120_EVENTS
} from './phase95';
import {
  PHASE96_ALL_240_EVENTS,
  PHASE96_ALL_24_CHAIN_THEMES,
  PHASE96_CHAIN_144_EVENTS,
  PHASE96_CONTENT_PACKS,
  PHASE96_STANDALONE_96_EVENTS
} from './phase96';

export {
  PHASE7_ALL_EVENTS,
  PHASE7_COMMON_EVENTS,
  PHASE7_CONTENT_PACKS,
  PHASE7_HUNTER_EVENTS,
  PHASE7_ISEKAI_EVENTS,
  PHASE85_ALL_EVENTS,
  PHASE85_COMMON_EVENTS,
  PHASE85_CONTENT_PACKS,
  PHASE85_HUNTER_EVENTS,
  PHASE85_ISEKAI_EVENTS,
  PHASE86_ALL_EVENTS,
  PHASE86_CHAIN_EVENTS,
  PHASE86_COMMON_EVENTS,
  PHASE86_CONTENT_PACKS,
  PHASE86_HUNTER_EVENTS,
  PHASE86_ISEKAI_EVENTS,
  PHASE86_STANDALONE_EVENTS,
  PHASE87_ALL_100_EVENTS,
  PHASE87_CHAIN_EVENTS,
  PHASE87_COMMON_EVENTS,
  PHASE87_CONTENT_PACKS,
  PHASE87_HUNTER_EVENTS,
  PHASE87_ISEKAI_EVENTS,
  PHASE87_STANDALONE_EVENTS,
  PHASE91_ALL_300_EVENTS,
  PHASE91_ALL_CHAIN_THEMES,
  PHASE91_BATCH1_EVENTS,
  PHASE91_BATCH2_EVENTS,
  PHASE91_BATCH3_EVENTS,
  PHASE91_BATCH4_EVENTS,
  PHASE91_BATCH5_EVENTS,
  PHASE91_BATCH6_EVENTS,
  PHASE91_CHAIN_EVENTS,
  PHASE91_COMMON_EVENTS,
  PHASE91_CONTENT_PACKS,
  PHASE91_HUNTER_EVENTS,
  PHASE91_ISEKAI_EVENTS,
  PHASE91_STANDALONE_EVENTS,
  PHASE92_ALL_180_EVENTS,
  PHASE92_ALL_CHAIN_THEMES,
  PHASE92_CHAIN_EVENTS,
  PHASE92_CONTENT_PACKS,
  PHASE92_STANDALONE_EVENTS,
  PHASE93_ALL_270_EVENTS,
  PHASE93_ALL_CHAIN_THEMES,
  PHASE93_CHAIN_90_EVENTS,
  PHASE93_CONTENT_PACKS,
  PHASE93_STANDALONE_180_EVENTS,
  PHASE94_ALL_270_EVENTS,
  PHASE94_ALL_CHAIN_THEMES,
  PHASE94_CHAIN_90_EVENTS,
  PHASE94_CONTENT_PACKS,
  PHASE94_STANDALONE_180_EVENTS,
  PHASE95_ALL_240_EVENTS,
  PHASE95_ALL_24_CHAIN_THEMES,
  PHASE95_CHAIN_120_EVENTS,
  PHASE95_CONTENT_PACKS,
  PHASE95_STANDALONE_120_EVENTS,
  PHASE96_ALL_240_EVENTS,
  PHASE96_ALL_24_CHAIN_THEMES,
  PHASE96_CHAIN_144_EVENTS,
  PHASE96_CONTENT_PACKS,
  PHASE96_STANDALONE_96_EVENTS
};

function enrichLegacySingleChoiceEvent(ev: GameEventDefinition): GameEventDefinition {
  if (ev.choices.length >= 2) return ev;
  const c1 = ev.choices[0]!;
  const baseSuccess = c1.successOutcome;
  const isCombatOrDungeon =
    ev.category === 'dungeon' ||
    ev.category === 'world_crisis' ||
    Boolean(c1.combatCheck);
  const isCareerOrTrade = ev.category === 'career';
  const isTrainingOrMagic = ev.category === 'training' || ev.category === 'magic';

  const altText = isCombatOrDungeon
    ? `ประเมินจุดอ่อนและวางแผนรับมือใน "${ev.title}" อย่างรัดกุมเพื่อลดความเสี่ยง`
    : isCareerOrTrade
    ? `ตรวจสอบรายละเอียดข้อตกลงและบริหารทรัพยากรใน "${ev.title}" อย่างรอบคอบ`
    : isTrainingOrMagic
    ? `เน้นฝึกฝนความเสถียรและทำความเข้าใจหลักการของ "${ev.title}" อย่างเป็นลำดับขั้น`
    : `ดำเนินการใน "${ev.title}" ด้วยความสุขุมและรักษาสมดุลของทุกฝ่าย`;

  const altOutcomeStats: Record<string, number> = isCombatOrDungeon
    ? { int: 3, sense: 3, vit: 2, fame: 4, money: 95 }
    : isCareerOrTrade
    ? { int: 3, sense: 2, money: 120, fame: 3, mood: 4 }
    : { int: 3, sense: 2, vit: 2, mood: 5, stress: -4 };

  const maxAgeYears =
    ev.requirements?.maxAgeYears ??
    (ev.maxAgeMonths ? Math.floor(ev.maxAgeMonths / 12) : 99);
  const isChildhoodOnly = ev.category === 'childhood' || (maxAgeYears > 0 && maxAgeYears <= 11);
  const altDiff = isChildhoodOnly
    ? 0
    : Math.max(14, Math.floor((c1.difficulty || 22) * 0.65));

  const altFlags = [...(baseSuccess.setFlags || []), `${ev.id}_tactical_resolved`];
  const altChoice = {
    id: `${ev.id}_c2_tactical`,
    text: altText,
    actionType: isCombatOrDungeon
      ? ('DETECT_INVESTIGATE' as const)
      : isCareerOrTrade
      ? ('NEGOTIATE_TRADE' as const)
      : ('STUDY_ANALYZE' as const),
    difficulty: altDiff,
    primaryStat: 'int' as const,
    secondaryStat: 'sense' as const,
    shortTermPreview: 'เลือกแนวทางที่เน้นความรอบคอบและลดความเสี่ยงเฉพาะหน้า',
    longTermPreview: 'สะสมความเข้าใจเชิงลึกและรักษาความต่อเนื่องของเหตุการณ์',
    successOutcome: {
      statChanges: altOutcomeStats,
      setFlags: altFlags,
      grantSkillId: baseSuccess.grantSkillId,
      grantSkillExp: baseSuccess.grantSkillExp
        ? Math.max(15, Math.floor(baseSuccess.grantSkillExp * 0.8))
        : undefined,
      worldChanges: baseSuccess.worldChanges,
      npcEffects: baseSuccess.npcEffects,
      scheduleConsequence: baseSuccess.scheduleConsequence,
      narrativeText: `${baseSuccess.narrativeText} โดยคุณเลือกใช้วิธีการที่รัดกุมและวางแผนล่วงหน้าอย่างรอบคอบ`,
    },
    failureOutcome:
      altDiff > 0
        ? {
            statChanges: { int: 1, stress: 3, mood: -2 },
            setFlags: altFlags,
            scheduleConsequence: baseSuccess.scheduleConsequence,
            narrativeText: `แม้จะเตรียมการอย่างรัดกุมใน "${ev.title}" แต่สถานการณ์ก็ยังตึงเครียดกว่าที่คาดไว้`,
          }
        : undefined,
  };

  return {
    ...ev,
    choices: [c1, altChoice],
  };
}

import { PHASE10_RECOVERY_AND_GAP_EVENTS } from '../phase10RecoveryAndGapCatalog';
import {
  PHASE102_ALL_30_EVENTS,
  PHASE102_COMMON_EVENTS,
  PHASE102_HUNTER_EVENTS,
  PHASE102_ISEKAI_EVENTS
} from './phase102BalanceAndContentCatalog';
import {
  PHASE1051_COMMON_CHILDHOOD_EVENTS,
  PHASE1051_COMMON_CHILDHOOD_META
} from './phase1051ChildhoodCommonCatalog';
import {
  PHASE1051_CHILDHOOD_CHAIN_EVENTS,
  PHASE1051_CHILDHOOD_STORY_CHAINS,
  PHASE1051_HUNTER_CHILDHOOD_EVENTS,
  PHASE1051_ISEKAI_CHILDHOOD_EVENTS,
  PHASE1051_WORLD_CHILDHOOD_META
} from './phase1051ChildhoodWorldAndChainsCatalog';

export {
  PHASE102_ALL_30_EVENTS,
  PHASE102_COMMON_EVENTS,
  PHASE102_HUNTER_EVENTS,
  PHASE102_ISEKAI_EVENTS,
  PHASE1051_COMMON_CHILDHOOD_EVENTS,
  PHASE1051_COMMON_CHILDHOOD_META,
  PHASE1051_ISEKAI_CHILDHOOD_EVENTS,
  PHASE1051_HUNTER_CHILDHOOD_EVENTS,
  PHASE1051_WORLD_CHILDHOOD_META,
  PHASE1051_CHILDHOOD_STORY_CHAINS,
  PHASE1051_CHILDHOOD_CHAIN_EVENTS
};

const RAW_ALL_EVENTS: GameEventDefinition[] = [
  ...COMMON_EVENTS,
  ...ISEKAI_EVENTS,
  ...HUNTER_EVENTS,
  ...PHASE2_CHAIN_EVENTS,
  ...PHASE4_CHAIN_EVENTS,
  ...PHASE6_LIFE_EVENTS,
  ...PHASE6_CHAIN_EVENTS,
  ...PHASE7_ALL_EVENTS,
  ...PHASE85_ALL_EVENTS,
  ...PHASE86_ALL_EVENTS,
  ...PHASE87_ALL_100_EVENTS,
  ...PHASE91_ALL_300_EVENTS,
  ...PHASE92_ALL_180_EVENTS,
  ...PHASE93_ALL_270_EVENTS,
  ...PHASE94_ALL_270_EVENTS,
  ...PHASE95_ALL_240_EVENTS,
  ...PHASE96_ALL_240_EVENTS,
  ...PHASE10_RECOVERY_AND_GAP_EVENTS,
  ...PHASE102_ALL_30_EVENTS,
  ...PHASE1051_COMMON_CHILDHOOD_EVENTS,
  ...PHASE1051_ISEKAI_CHILDHOOD_EVENTS,
  ...PHASE1051_HUNTER_CHILDHOOD_EVENTS,
  ...PHASE1051_CHILDHOOD_CHAIN_EVENTS
];

export const ALL_EVENTS: GameEventDefinition[] = RAW_ALL_EVENTS.map(enrichLegacySingleChoiceEvent);

export const SAFE_FALLBACK_EVENT: GameEventDefinition = {
  id: 'fallback_peaceful_month',
  title: 'เดือนแห่งการทบทวนและฝึกฝนตนเอง',
  world: 'common',
  category: 'random_life',
  descriptionTemplate:
    'เดือนนี้ในเมือง {cityName} ผ่านไปอย่างสงบ {playerName} มีเวลาว่างในการจัดระเบียบชีวิตและเลือกสิ่งที่ต้องการให้ความสำคัญเป็นพิเศษ',
  requirements: { minAgeYears: 0 },
  weight: 1,
  cooldownMonths: 1,
  choices: [
    {
      id: 'c_fallback_rest',
      text: 'พักผ่อนดูแลสุขภาพและฟื้นฟูสภาพจิตใจ',
      difficulty: 0,
      shortTermPreview: 'ฟื้นฟู HP และลดความเครียด',
      longTermPreview: 'รักษาสมดุลร่างกาย',
      successOutcome: {
        statChanges: { hp: 5, mood: 5, stress: -5 },
        narrativeText: 'คุณใช้เวลาพักผ่อนอย่างเต็มที่จนร่างกายและจิตใจกลับมาสดชื่น'
      }
    },
    {
      id: 'c_fallback_reflect',
      text: 'ทบทวนประสบการณ์และขัดเกลาสมาธิ',
      difficulty: 0,
      shortTermPreview: 'เพิ่มค่าสติปัญญาและประสาทสัมผัสเล็กน้อย',
      longTermPreview: 'สะสมความเข้าใจในตนเอง',
      successOutcome: {
        statChanges: { int: 1, sense: 1, mood: 2 },
        narrativeText: 'การไตร่ตรองอย่างสงบช่วยให้คุณมองเห็นแนวทางพัฒนาตนเองชัดเจนขึ้น'
      }
    }
  ]
};

export function storyNodeToEventDefinition(nodeId: string): GameEventDefinition | undefined {
  const node = getStoryNodeById(nodeId);
  if (!node) return undefined;
  return {
    id: node.id,
    title: node.title,
    world: node.worldId,
    category: node.isSideArc ? 'chain' : 'world_crisis',
    chainId: node.arcId,
    chainStep: node.actNumber,
    priority: node.priority,
    descriptionTemplate: node.narrativeTemplates.direct,
    requirements: {
      minAgeYears: node.prerequisites.minAgeYears || 12,
      prerequisiteFlags: node.prerequisites.requiredFlags,
      forbiddenFlags: node.prerequisites.forbiddenFlags
    },
    weight: 1,
    cooldownMonths: 999,
    uniqueOncePerLife: true,
    choices: node.availableChoices
  };
}

export function getEventById(id: string): GameEventDefinition | undefined {
  if (id === SAFE_FALLBACK_EVENT.id) return SAFE_FALLBACK_EVENT;
  const direct = ALL_EVENTS.find((e) => e.id === id);
  if (direct) return direct;
  return storyNodeToEventDefinition(id);
}

export function getEventsForWorld(world: WorldType): GameEventDefinition[] {
  return ALL_EVENTS.filter((e) => e.world === 'common' || e.world === world);
}

export function getEventLibraryStats() {
  const commonCount = ALL_EVENTS.filter((e) => e.world === 'common').length;
  const isekaiCount = ALL_EVENTS.filter((e) => e.world === 'isekai').length;
  const hunterCount = ALL_EVENTS.filter((e) => e.world === 'hunter').length;
  const chainMap = new Map<string, number>();
  for (const ev of ALL_EVENTS) {
    if (ev.chainId) {
      chainMap.set(ev.chainId, (chainMap.get(ev.chainId) || 0) + 1);
    }
  }
  return {
    total: ALL_EVENTS.length,
    commonCount,
    isekaiCount,
    hunterCount,
    phase7Total: PHASE7_ALL_EVENTS.length,
    phase7CommonCount: PHASE7_COMMON_EVENTS.length,
    phase7IsekaiCount: PHASE7_ISEKAI_EVENTS.length,
    phase7HunterCount: PHASE7_HUNTER_EVENTS.length,
    chainCount: chainMap.size,
    chains: Array.from(chainMap.entries())
  };
}

