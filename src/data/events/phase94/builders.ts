import {
  EventCategory,
  EventChoiceDefinition,
  EventScenarioContract,
  GameEventDefinition,
  NPCRelationshipRole,
  WorldType,
} from '../../../types/game';

export type Phase94SubGroup =
  | 'CHILDHOOD_FAMILY'
  | 'FRIENDSHIP_TRANSITION'
  | 'MENTOR_DISCIPLE'
  | 'RIVALRY_COMPETITION'
  | 'ADULT_ROMANCE'
  | 'FAMILY_PARENTING'
  | 'LOSS_RECONCILE_REUNION'
  | 'ISEKAI_MAGIC_MENTOR'
  | 'ISEKAI_INTERSPECIES'
  | 'ISEKAI_FAMILY_CLAN'
  | 'ISEKAI_PARTY_BONDS'
  | 'ISEKAI_TRADE_ACADEMY'
  | 'HUNTER_DIVERGENT_FRIENDS'
  | 'HUNTER_RAID_BONDS'
  | 'HUNTER_GUILD_RELATIONS'
  | 'HUNTER_GATE_FAMILY'
  | 'HUNTER_RESEARCH_CIVILIAN';

export interface Phase94RelEventSeed {
  id: string;
  subGroup: Phase94SubGroup;
  title: string;
  world: WorldType | 'common';
  category: EventCategory;
  minAgeYears: number;
  maxAgeYears?: number;
  npcRole: NPCRelationshipRole;
  requiresPostFirstGate?: boolean;
  requiresMarried?: boolean;
  currentProblem: string;
  decisionObjective: string;
  desc: string;
  // Choice A: Empathetic / Deep Engagement
  choiceAText: string;
  choiceABadge: string;
  choiceAStat: 'int' | 'sense' | 'fame' | 'vit' | 'str' | 'mana';
  choiceAOutcome: string;
  choiceAStats: Record<string, number>;
  choiceAAff: number;
  choiceATrust: number;
  // Choice B: Constructive / Boundary-Respecting / Practical
  choiceBText: string;
  choiceBBadge: string;
  choiceBStat: 'int' | 'sense' | 'fame' | 'vit' | 'str' | 'mana';
  choiceBOutcome: string;
  choiceBStats: Record<string, number>;
  choiceBAff: number;
  choiceBTrust: number;
  // Choice C: Honest Decline / Reflective Distance (never forces catastrophic drop)
  choiceCText: string;
  choiceCBadge: string;
  choiceCOutcome: string;
  choiceCStats: Record<string, number>;
  choiceCAff?: number;
  choiceCTrust?: number;
}

export interface Phase94PersonalChainTheme {
  chainId: string;
  chainName: string;
  world: WorldType | 'common';
  minAgeYears: number;
  npcRole: NPCRelationshipRole;
  actorToken: string;
  flagPrefix: string;
  requiresPostFirstGate?: boolean;
  currentProblem: string;
  decisionObjective: string;
  nodes: {
    title: string;
    desc: string;
    choiceA: string;
    choiceB: string;
    choiceC: string;
  }[];
  endingAText: string;
  endingBText: string;
  endingCText: string;
}

export function buildPhase94StandaloneEvents(seeds: Phase94RelEventSeed[]): GameEventDefinition[] {
  return seeds.map((s) => {
    // Strict Age Enforcement (Section 18 & 20): Adult romance & parenting strictly >= 18
    const isAdultOnly =
      s.subGroup === 'ADULT_ROMANCE' ||
      s.subGroup === 'FAMILY_PARENTING' ||
      Boolean(s.requiresMarried);
    const safeMinAge = isAdultOnly ? Math.max(18, s.minAgeYears) : Math.max(4, s.minAgeYears);

    const contract: EventScenarioContract = {
      situationTags: ['SOCIAL_REPUTATION', 'FAMILY_HOUSEHOLD', 'CAREER_WORKPLACE'],
      currentProblem: s.currentProblem,
      decisionObjective: s.decisionObjective,
      allowedActionTypes: [
        'SOCIAL_PERSUADE',
        'SUPPORT_PROTECT',
        'STUDY_ANALYZE',
        'NEGOTIATE_TRADE',
        'CAUTIOUS_WITHDRAW',
      ],
      allowCombatActions: false,
      allowHealingActions: false,
      allowDetectionActions: true,
      allowCommerceActions: true,
      allowMagicUtilityActions: s.world === 'isekai',
      minRealisticAgeYears: safeMinAge,
    };

    const choices: EventChoiceDefinition[] = [
      {
        id: `${s.id}_c_engage`,
        text: s.choiceAText,
        actionType: 'SUPPORT_PROTECT',
        actionBadgeThai: s.choiceABadge,
        difficulty: 24,
        primaryStat: s.choiceAStat,
        secondaryStat: 'sense',
        shortTermPreview: 'ทุ่มเทเวลาและความจริงใจต่อความสัมพันธ์โดยตรง',
        longTermPreview: 'สร้างความทรงจำสำคัญและเสริมความไว้วางใจระยะยาว',
        successOutcome: {
          statChanges: s.choiceAStats,
          setFlags: [`${s.id}_engage_done`],
          npcEffects: { role: s.npcRole, affectionDelta: s.choiceAAff, trustDelta: s.choiceATrust },
          narrativeText: s.choiceAOutcome,
        },
        failureOutcome: {
          statChanges: { stress: 4, mood: -2, sense: 1 },
          npcEffects: { role: s.npcRole, affectionDelta: 1, trustDelta: 1 },
          narrativeText: 'แม้ผลลัพธ์จะไม่สมบูรณ์แบบอย่างที่ตั้งใจ แต่ความพยายามของคุณทำให้อีกฝ่ายรับรู้ถึงความจริงใจ',
        },
      },
      {
        id: `${s.id}_c_practical`,
        text: s.choiceBText,
        actionType: 'SOCIAL_PERSUADE',
        actionBadgeThai: s.choiceBBadge,
        difficulty: 18,
        primaryStat: s.choiceBStat,
        secondaryStat: 'int',
        shortTermPreview: 'หาทางออกที่สมดุลและให้เกียรติขอบเขตของทั้งสองฝ่าย',
        longTermPreview: 'เสริมความเคารพและความร่วมมืออย่างยั่งยืน',
        successOutcome: {
          statChanges: s.choiceBStats,
          setFlags: [`${s.id}_practical_done`],
          npcEffects: { role: s.npcRole, affectionDelta: s.choiceBAff, trustDelta: s.choiceBTrust },
          narrativeText: s.choiceBOutcome,
        },
        failureOutcome: {
          statChanges: { int: 1, stress: 2 },
          narrativeText: 'การเจรจายังต้องใช้เวลาปรับจูนอีกเล็กน้อย แต่ทั้งสองฝ่ายเข้าใจมุมมองกันมากขึ้น',
        },
      },
      {
        id: `${s.id}_c_honest`,
        text: s.choiceCText,
        actionType: 'CAUTIOUS_WITHDRAW',
        actionBadgeThai: s.choiceCBadge,
        difficulty: 0,
        primaryStat: 'sense',
        shortTermPreview: 'สื่อสารขอบเขตอย่างตรงไปตรงมาและรักษาสมดุลชีวิตตนเอง',
        longTermPreview: 'หลีกเลี่ยงความกดดันเกินตัวและเคารพการตัดสินใจของตนเอง',
        successOutcome: {
          statChanges: (() => {
            const isChildhoodOnly =
              s.category === 'childhood' || (typeof s.maxAgeYears === 'number' && s.maxAgeYears <= 11);
            if (isChildhoodOnly) return s.choiceCStats;
            const hasStatCost = Object.entries(s.choiceCStats).some(
              ([k, v]) => (k === 'stress' ? v > 0 : v < 0)
            );
            const hasNpcCost = (s.choiceCAff ?? 0) < 0 || (s.choiceCTrust ?? 0) < 0;
            return hasStatCost || hasNpcCost
              ? s.choiceCStats
              : { ...s.choiceCStats, stress: Math.min(s.choiceCStats.stress ?? -2, -2), fame: -1 };
          })(),
          setFlags: [`${s.id}_honest_done`],
          npcEffects:
            typeof s.choiceCAff === 'number' || typeof s.choiceCTrust === 'number'
              ? { role: s.npcRole, affectionDelta: s.choiceCAff ?? 0, trustDelta: s.choiceCTrust ?? 1 }
              : undefined,
          narrativeText: s.choiceCOutcome,
        },
      },
    ];

    const prereqFlags: string[] = [];
    if (s.requiresPostFirstGate) prereqFlags.push('age12_awakening_evaluated');
    if (s.requiresMarried) prereqFlags.push('is_married');

    return {
      id: s.id,
      title: s.title,
      world: s.world,
      category: s.category,
      minAgeMonths: safeMinAge * 12,
      descriptionTemplate: s.desc,
      requirements: {
        minAgeYears: safeMinAge,
        minAgeMonths: safeMinAge * 12,
        maxAgeYears: s.maxAgeYears,
        requiresAliveNpcRole: s.npcRole,
        prerequisiteFlags: prereqFlags.length > 0 ? prereqFlags : undefined,
      },
      weight: s.world === 'hunter' && safeMinAge >= 12 ? 18 : 10,
      cooldownMonths: s.world === 'hunter' && safeMinAge >= 12 ? 24 : 36,
      packId: `pack_p94_${s.world}_rel`,
      tags: ['phase94_rel', s.subGroup.toLowerCase()],
      choices,
      scenarioContract: contract,
    };
  });
}

export function buildPhase94ChainEvents(themes: Phase94PersonalChainTheme[]): GameEventDefinition[] {
  const allEvents: GameEventDefinition[] = [];

  for (const t of themes) {
    const safeMinAge = Math.max(6, t.minAgeYears);
    const contract: EventScenarioContract = {
      situationTags: ['SOCIAL_REPUTATION', 'FAMILY_HOUSEHOLD', 'CAREER_WORKPLACE'],
      currentProblem: t.currentProblem,
      decisionObjective: t.decisionObjective,
      allowedActionTypes: [
        'SUPPORT_PROTECT',
        'SOCIAL_PERSUADE',
        'STUDY_ANALYZE',
        'CAUTIOUS_WITHDRAW',
      ],
      allowCombatActions: false,
      allowHealingActions: false,
      allowDetectionActions: true,
      allowCommerceActions: true,
      allowMagicUtilityActions: t.world === 'isekai',
      minRealisticAgeYears: safeMinAge,
    };

    t.nodes.forEach((node, idx) => {
      const step = idx + 1;
      const evId = `${t.chainId}_step${step}`;
      const nextEvId = step < t.nodes.length ? `${t.chainId}_step${step + 1}` : undefined;
      const isFinal = step === t.nodes.length;

      const choices: EventChoiceDefinition[] = [
        {
          id: `${evId}_branch_devoted`,
          text: node.choiceA,
          actionType: 'SUPPORT_PROTECT',
          actionBadgeThai: 'สายเคียงข้างและทุ่มเท',
          difficulty: 22 + step * 3,
          primaryStat: 'sense',
          secondaryStat: 'int',
          shortTermPreview: isFinal
            ? 'ปิดฉากเรื่องราวด้วยความผูกพันและการตัดสินใจร่วมกัน'
            : 'เดินหน้าสู่บทถัดไปด้วยการสนับสนุนอย่างใกล้ชิด',
          longTermPreview: 'สร้างสายสัมพันธ์ระยะยาวและเปลี่ยนทิศทางชีวิตของทั้งสองฝ่าย',
          successOutcome: {
            statChanges: isFinal
              ? { sense: 4, int: 3, fame: 5, mood: 8 }
              : { sense: 2, mood: 4 },
            setFlags: [
              `${t.flagPrefix}_s${step}_done`,
              `${t.flagPrefix}_route_devoted`,
              ...(isFinal ? [`${t.flagPrefix}_ending_a`, `${t.chainId}_completed`] : []),
            ],
            npcEffects: { role: t.npcRole, affectionDelta: 6, trustDelta: 7 },
            scheduleConsequence: nextEvId
              ? {
                  delayMonths: 5,
                  description: `บทถัดไปของเรื่องราว "${t.chainName}" (บทที่ ${step + 1}/5)`,
                  forcedEventId: nextEvId,
                  requiredAliveNpcRole: t.npcRole,
                }
              : undefined,
            narrativeText: isFinal
              ? t.endingAText
              : `การยืนหยัดเคียงข้าง ${t.actorToken} ใน "${node.title}" สร้างความเชื่อใจลึกซึ้งและเปิดประตูสู่บททดสอบถัดไป`,
          },
          failureOutcome: {
            statChanges: { stress: 5, mood: -3, sense: 1 },
            setFlags: [`${t.flagPrefix}_s${step}_done`, `${t.flagPrefix}_route_strained`],
            scheduleConsequence: nextEvId
              ? {
                  delayMonths: 6,
                  description: `ผลพวงต่อเนื่องใน "${t.chainName}" (บทที่ ${step + 1}/5)`,
                  forcedEventId: nextEvId,
                  requiredAliveNpcRole: t.npcRole,
                }
              : undefined,
            narrativeText: isFinal
              ? t.endingCText
              : `ความตั้งใจของคุณพบอุปสรรคมากกว่าที่คาด ทำให้คุณและ ${t.actorToken} ต้องทบทวนทางเลือกในบทถัดไป`,
          },
        },
        {
          id: `${evId}_branch_dialogue`,
          text: node.choiceB,
          actionType: 'SOCIAL_PERSUADE',
          actionBadgeThai: 'สายสนทนาและหาจุดสมดุล',
          difficulty: 18 + step * 2,
          primaryStat: 'int',
          secondaryStat: 'sense',
          shortTermPreview: isFinal
            ? 'ปิดฉากเรื่องราวด้วยความเข้าใจและเคารพซึ่งกันและกัน'
            : 'ประสานมุมมองต่างฝ่ายเพื่อเดินหน้าอย่างมั่นคง',
          longTermPreview: 'รักษาความเคารพและความสมดุลระหว่างเป้าหมายของทั้งสองฝ่าย',
          successOutcome: {
            statChanges: isFinal
              ? { int: 5, sense: 4, mood: 6, stress: -4 }
              : { int: 2, sense: 2, mood: 3 },
            setFlags: [
              `${t.flagPrefix}_s${step}_done`,
              `${t.flagPrefix}_route_balanced`,
              ...(isFinal ? [`${t.flagPrefix}_ending_b`, `${t.chainId}_completed`] : []),
            ],
            npcEffects: { role: t.npcRole, affectionDelta: 4, trustDelta: 6 },
            scheduleConsequence: nextEvId
              ? {
                  delayMonths: 5,
                  description: `บทถัดไปของเรื่องราว "${t.chainName}" (บทที่ ${step + 1}/5)`,
                  forcedEventId: nextEvId,
                  requiredAliveNpcRole: t.npcRole,
                }
              : undefined,
            narrativeText: isFinal
              ? t.endingBText
              : `บทสนทนาที่เปิดอกกับ ${t.actorToken} ช่วยให้ทั้งคู่เข้าใจเหตุผลของกันและกันมากขึ้น`,
          },
        },
        {
          id: `${evId}_branch_independent`,
          text: node.choiceC,
          actionType: 'CAUTIOUS_WITHDRAW',
          actionBadgeThai: 'สายเคารพเส้นทางของแต่ละฝ่าย',
          difficulty: 0,
          primaryStat: 'vit',
          shortTermPreview: 'ให้พื้นที่ส่วนตัวและปล่อยให้อีกฝ่ายตัดสินใจด้วยตนเอง',
          longTermPreview: 'คงความเคารพไว้แม้เส้นทางชีวิตอาจแยกห่างออกไป',
          successOutcome: {
            statChanges: isFinal
              ? { vit: 3, sense: 3, stress: -5, mood: 3 }
              : { sense: 1, stress: -2 },
            setFlags: [
              `${t.flagPrefix}_s${step}_done`,
              `${t.flagPrefix}_route_independent`,
              ...(isFinal ? [`${t.flagPrefix}_ending_c`, `${t.chainId}_completed`] : []),
            ],
            npcEffects: {
              role: t.npcRole,
              affectionDelta: -1,
              trustDelta: 2,
            },
            scheduleConsequence: nextEvId
              ? {
                  delayMonths: 6,
                  description: `ติดตามความเป็นไปใน "${t.chainName}" (บทที่ ${step + 1}/5)`,
                  forcedEventId: nextEvId,
                  requiredAliveNpcRole: t.npcRole,
                }
              : undefined,
            narrativeText: isFinal
              ? t.endingCText
              : `คุณเคารพการตัดสินใจและพื้นที่ของ ${t.actorToken} พร้อมเฝ้าดูเส้นทางชีวิตที่กำลังเปลี่ยนแปลง`,
          },
        },
      ];

      const prereq: string[] = [];
      if (step > 1) prereq.push(`${t.flagPrefix}_s${step - 1}_done`);
      if (step === 1 && t.requiresPostFirstGate) prereq.push('age12_awakening_evaluated');

      allEvents.push({
        id: evId,
        title: `[${t.chainName} • บทที่ ${step}/5] ${node.title}`,
        world: t.world,
        category: 'chain',
        chainId: t.chainId,
        chainName: t.chainName,
        chainStep: step,
        priority: step === 1 ? 58 : 80,
        minAgeMonths: safeMinAge * 12,
        descriptionTemplate: node.desc,
        requirements: {
          minAgeYears: safeMinAge,
          minAgeMonths: safeMinAge * 12,
          requiresAliveNpcRole: t.npcRole,
          prerequisiteFlags: prereq.length > 0 ? prereq : undefined,
          forbiddenFlags: [`${t.flagPrefix}_s${step}_done`],
        },
        weight: step === 1 ? 8 : 14,
        cooldownMonths: 999,
        uniqueOncePerLife: true,
        packId: `pack_p94_${t.world}_chains`,
        tags: ['phase94_rel_chain', t.chainId],
        choices,
        scenarioContract: contract,
      });
    });
  }

  return allEvents;
}
