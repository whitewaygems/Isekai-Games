import {
  EventCategory,
  EventChoiceDefinition,
  EventScenarioContract,
  GameEventDefinition,
  NPCRelationshipRole,
  WorldType,
} from '../../../types/game';

export type Phase96PoliticsSubGroup =
  | 'DIPLOMACY_TREATY'
  | 'BORDER_DISPUTE'
  | 'CRISIS_RESPONSE'
  | 'POST_CONFLICT_RECOVERY'
  | 'LEADERSHIP_SUCCESSION'
  | 'CIVILIAN_IMPACT'
  | 'ISEKAI_ROYAL_COURT'
  | 'ISEKAI_ALLIANCE_WAR'
  | 'ISEKAI_MAGICAL_ORDER'
  | 'ISEKAI_RECONSTRUCTION'
  | 'HUNTER_PRE_GATE_CIVIC'
  | 'HUNTER_POST_GATE_POLICY'
  | 'HUNTER_INTL_COOPERATION'
  | 'HUNTER_GUILD_STATE_BALANCE';

export interface Phase96PoliticsEventSeed {
  id: string;
  subGroup: Phase96PoliticsSubGroup;
  title: string;
  world: WorldType | 'common';
  category: EventCategory;
  minAgeYears: number;
  maxAgeYears?: number;
  requiresPostFirstGate?: boolean;
  requiresNpcRole?: NPCRelationshipRole;
  currentProblem: string;
  decisionObjective: string;
  desc: string;
  // Choice A: Diplomatic / Institutional Leadership
  choiceAText: string;
  choiceABadge: string;
  choiceAStat: 'int' | 'sense' | 'fame' | 'vit' | 'str' | 'mana';
  choiceAOutcome: string;
  choiceAStats: Record<string, number>;
  choiceAFailStats?: Record<string, number>;
  choiceAWorld?: { economy?: number; stability?: number; warTension?: number; threatLevel?: number };
  // Choice B: Strategic / Investigative / Mediated
  choiceBText: string;
  choiceBBadge: string;
  choiceBStat: 'int' | 'sense' | 'fame' | 'vit' | 'str' | 'mana';
  choiceBOutcome: string;
  choiceBStats: Record<string, number>;
  choiceBWorld?: { economy?: number; stability?: number; warTension?: number; threatLevel?: number };
  // Choice C: Civilian / Prudent / Humanitarian
  choiceCText: string;
  choiceCBadge: string;
  choiceCOutcome: string;
  choiceCStats: Record<string, number>;
  choiceCWorld?: { economy?: number; stability?: number; warTension?: number; threatLevel?: number };
}

export interface Phase96PoliticsChainTheme {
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

export function buildPhase96StandaloneEvents(
  seeds: Phase96PoliticsEventSeed[]
): GameEventDefinition[] {
  return seeds.map((s) => {
    const isAdultPolitical =
      s.subGroup !== 'CIVILIAN_IMPACT' && s.subGroup !== 'HUNTER_PRE_GATE_CIVIC';
    const safeMinAge = isAdultPolitical
      ? Math.max(18, s.minAgeYears)
      : s.subGroup === 'HUNTER_PRE_GATE_CIVIC'
      ? Math.max(8, s.minAgeYears)
      : Math.max(12, s.minAgeYears);

    const contract: EventScenarioContract = {
      situationTags: [
        'POLITICS_DIPLOMACY',
        'TRADE_NEGOTIATION',
        'SOCIAL_REPUTATION',
      ],
      currentProblem: s.currentProblem,
      decisionObjective: s.decisionObjective,
      allowedActionTypes: [
        'NEGOTIATE_TRADE',
        'SOCIAL_PERSUADE',
        'STUDY_ANALYZE',
        'DETECT_INVESTIGATE',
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
        id: `${s.id}_c_diplo`,
        text: s.choiceAText,
        actionType: 'SOCIAL_PERSUADE',
        actionBadgeThai: s.choiceABadge,
        difficulty: 28,
        primaryStat: s.choiceAStat,
        secondaryStat: 'fame',
        shortTermPreview: 'ยื่นข้อเสนอเชิงนโยบายและประสานผลประโยชน์ระหว่างฝ่ายต่าง ๆ',
        longTermPreview: 'มีผลต่อความไว้วางใจทางการทูตและเสถียรภาพของภูมิภาค',
        successOutcome: {
          statChanges: s.choiceAStats,
          setFlags: [`${s.id}_diplo_ok`],
          worldChanges: s.choiceAWorld,
          narrativeText: s.choiceAOutcome,
        },
        failureOutcome: {
          statChanges: s.choiceAFailStats || { stress: 5, int: 1 },
          narrativeText:
            'ข้อเสนอยังไม่ได้รับฉันทามติครบทุกฝ่าย แต่เปิดช่องทางเจรจาในรอบถัดไปได้อย่างมีเหตุผล',
        },
      },
      {
        id: `${s.id}_c_strat`,
        text: s.choiceBText,
        actionType: 'STUDY_ANALYZE',
        actionBadgeThai: s.choiceBBadge,
        difficulty: 20,
        primaryStat: s.choiceBStat,
        secondaryStat: 'int',
        shortTermPreview: 'ตรวจสอบข้อเท็จจริงและเอกสารข้อตกลงก่อนวางแผนรับมือ',
        longTermPreview: 'ลดความเสี่ยงการบานปลายและเพิ่มความน่าเชื่อถือในสายงาน',
        successOutcome: {
          statChanges: s.choiceBStats,
          setFlags: [`${s.id}_strat_ok`],
          worldChanges: s.choiceBWorld,
          narrativeText: s.choiceBOutcome,
        },
        failureOutcome: {
          statChanges: { int: 1, sense: 1, stress: 2 },
          narrativeText:
            'การตรวจสอบยังไม่พบหลักฐานชี้ขาด แต่ช่วยให้คุณเตรียมรับความเปลี่ยนแปลงได้ทันท่วงที',
        },
      },
      {
        id: `${s.id}_c_civic`,
        text: s.choiceCText,
        actionType: 'CAUTIOUS_WITHDRAW',
        actionBadgeThai: s.choiceCBadge,
        difficulty: 0,
        primaryStat: 'sense',
        shortTermPreview: 'เน้นความปลอดภัยของพลเรือนและการรักษาสมดุลในชุมชน',
        longTermPreview: 'ลดผลกระทบต่อชีวิตประจำวันและรักษาความสัมพันธ์กับผู้คนรอบข้าง',
        successOutcome: {
          statChanges: (() => {
            if (safeMinAge < 12) return s.choiceCStats;
            const hasCost = Object.entries(s.choiceCStats).some(
              ([k, v]) => (k === 'stress' ? v > 0 : v < 0)
            );
            if (hasCost) return s.choiceCStats;
            return (s.choiceCStats.money ?? 0) > 0
              ? { ...s.choiceCStats, hp: -2 }
              : { ...s.choiceCStats, money: -20 };
          })(),
          setFlags: [`${s.id}_civic_ok`],
          worldChanges: s.choiceCWorld,
          narrativeText: s.choiceCOutcome,
        },
      },
    ];

    const prereqFlags: string[] = [];
    if (s.requiresPostFirstGate) {
      prereqFlags.push('age12_awakening_evaluated');
    }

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
        requiresAliveNpcRole: s.requiresNpcRole,
        prerequisiteFlags: prereqFlags.length > 0 ? prereqFlags : undefined,
        forbiddenFlags:
          s.world === 'hunter' && s.requiresPostFirstGate === false
            ? ['age12_awakening_evaluated']
            : undefined,
      },
      weight: s.world === 'hunter' && safeMinAge >= 12 ? 17 : 9,
      cooldownMonths: s.world === 'hunter' && safeMinAge >= 12 ? 24 : 36,
      packId: `pack_p96_${s.world}_politics`,
      tags: ['phase96_politics', s.subGroup.toLowerCase()],
      choices,
      scenarioContract: contract,
    };
  });
}

export function buildPhase96ChainEvents(
  themes: Phase96PoliticsChainTheme[]
): GameEventDefinition[] {
  const allEvents: GameEventDefinition[] = [];

  for (const t of themes) {
    const safeMinAge = Math.max(18, t.minAgeYears);
    const contract: EventScenarioContract = {
      situationTags: [
        'POLITICS_DIPLOMACY',
        'TRADE_NEGOTIATION',
        'SOCIAL_REPUTATION',
      ],
      currentProblem: t.currentProblem,
      decisionObjective: t.decisionObjective,
      allowedActionTypes: [
        'SOCIAL_PERSUADE',
        'NEGOTIATE_TRADE',
        'STUDY_ANALYZE',
        'DETECT_INVESTIGATE',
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
      const stepNum = idx + 1;
      const isFinal = stepNum === t.nodes.length;
      const evId = `${t.chainId}_n${stepNum}`;
      const nextEvId = isFinal ? undefined : `${t.chainId}_n${stepNum + 1}`;
      const prevFlag = stepNum > 1 ? `${t.flagPrefix}_step_${stepNum - 1}` : undefined;
      const stepFlag = `${t.flagPrefix}_step_${stepNum}`;

      const prereqFlags: string[] = [];
      if (prevFlag) prereqFlags.push(prevFlag);
      if (t.requiresPostFirstGate) prereqFlags.push('age12_awakening_evaluated');

      const buildFollowUp = (delayMonths: number, branchTag: string) =>
        nextEvId
          ? {
              delayMonths,
              description: `ความคืบหน้าของสายเรื่อง "${t.chainName}" (บทที่ ${stepNum + 1}/6)`,
              flagKey: `${t.flagPrefix}_${branchTag}_${stepNum}`,
              forcedEventId: nextEvId,
              outcomeText: `การตัดสินใจในบทที่ ${stepNum} นำไปสู่ความเปลี่ยนแปลงระยะต่อไปของ "${t.chainName}"`,
            }
          : undefined;

      const choices: EventChoiceDefinition[] = [
        {
          id: `${evId}_c_a`,
          text: node.choiceA,
          actionType: 'SOCIAL_PERSUADE',
          actionBadgeThai: 'เจรจาเชิงสถาบัน',
          difficulty: 20 + stepNum * 3,
          primaryStat: 'fame',
          secondaryStat: 'int',
          shortTermPreview: 'ผลักดันข้อตกลงผ่านช่องทางทางการทูตและสถาบันที่รับผิดชอบ',
          longTermPreview: isFinal
            ? 'นำสายเรื่องสู่บทสรุปแนวทางความร่วมมือและการปฏิรูป'
            : 'ยกระดับสถานะการเจรจาในบทถัดไป',
          successOutcome: {
            statChanges: {
              fame: 3 + (isFinal ? 5 : 0),
              int: 2,
              money: isFinal ? 180 : 40,
              mood: 3,
            },
            setFlags: isFinal
              ? [stepFlag, `${t.flagPrefix}_done`, `${t.flagPrefix}_end_a`]
              : [stepFlag, `${t.flagPrefix}_path_a`],
            worldChanges: isFinal
              ? { stability: 4, warTension: -5, economy: 3 }
              : { stability: 1, warTension: -1 },
            scheduleConsequence: buildFollowUp(3, 'path_a'),
            narrativeText: isFinal
              ? t.endingAText
              : `ข้อเสนอของคุณใน "${node.title}" ได้รับการรับรองเข้าสู่วาระทางการ ทำให้ฝ่ายที่เกี่ยวข้องเริ่มขยับเข้าสู่รอบถัดไป`,
          },
          failureOutcome: {
            statChanges: { stress: 4, int: 2 },
            setFlags: isFinal
              ? [stepFlag, `${t.flagPrefix}_done`, `${t.flagPrefix}_end_b`]
              : [stepFlag],
            scheduleConsequence: buildFollowUp(4, 'retry_a'),
            narrativeText: isFinal
              ? t.endingBText
              : 'โต๊ะเจรจายังมีข้อสงวนบางประการ แต่ทุกฝ่ายตกลงนัดหารือรอบใหม่เพื่อหาทางออกร่วมกัน',
          },
        },
        {
          id: `${evId}_c_b`,
          text: node.choiceB,
          actionType: 'STUDY_ANALYZE',
          actionBadgeThai: 'ตรวจสอบและประนีประนอม',
          difficulty: 14 + stepNum * 2,
          primaryStat: 'int',
          secondaryStat: 'sense',
          shortTermPreview: 'ตรวจสอบข้อเท็จจริงและจัดทำข้อเสนอประนีประนอมที่ทุกฝ่ายยอมรับได้',
          longTermPreview: isFinal
            ? 'สร้างจุดสมดุลระยะยาวระหว่างผลประโยชน์ของรัฐและประชาชน'
            : 'ลดแรงต้านทางการเมืองก่อนเข้าสู่บทถัดไป',
          successOutcome: {
            statChanges: {
              int: 3 + (isFinal ? 3 : 0),
              sense: 2,
              fame: 2 + (isFinal ? 3 : 0),
              money: isFinal ? 120 : 25,
            },
            setFlags: isFinal
              ? [stepFlag, `${t.flagPrefix}_done`, `${t.flagPrefix}_end_b`]
              : [stepFlag, `${t.flagPrefix}_path_b`],
            worldChanges: isFinal
              ? { stability: 3, economy: 3, warTension: -3 }
              : { economy: 1 },
            scheduleConsequence: buildFollowUp(3, 'path_b'),
            narrativeText: isFinal
              ? t.endingBText
              : `แนวทางตรวจสอบข้อมูลและประนีประนอมใน "${node.title}" ช่วยลดความเข้าใจผิดและรักษาสมดุลของทุกฝ่ายไว้ได้`,
          },
          failureOutcome: {
            statChanges: { sense: 1, stress: 3 },
            setFlags: isFinal
              ? [stepFlag, `${t.flagPrefix}_done`, `${t.flagPrefix}_end_c`]
              : [stepFlag],
            scheduleConsequence: buildFollowUp(4, 'retry_b'),
            narrativeText: isFinal
              ? t.endingCText
              : 'แม้ข้อมูลบางส่วนยังไม่ครบถ้วน แต่ความรอบคอบของคุณช่วยป้องกันไม่ให้สถานการณ์ลุกลามเกินควบคุม',
          },
        },
        {
          id: `${evId}_c_c`,
          text: node.choiceC,
          actionType: 'CAUTIOUS_WITHDRAW',
          actionBadgeThai: 'คุ้มครองพลเรือนและตั้งรับ',
          difficulty: 0,
          primaryStat: 'sense',
          shortTermPreview: 'วางมาตรการปกป้องชุมชนและผู้ได้รับผลกระทบเป็นลำดับแรก',
          longTermPreview: isFinal
            ? 'ปิดฉากสายเรื่องด้วยการลดความเสียหายต่อประชาชนอย่างเป็นรูปธรรม'
            : 'สร้างเกราะป้องกันความเสี่ยงให้คนรอบตัวก่อนเหตุการณ์ขยายวง',
          successOutcome: {
            statChanges: {
              sense: 2,
              mood: 4,
              stress: -3,
              fame: isFinal ? 4 : 1,
              money: isFinal ? -40 : -20,
            },
            setFlags: isFinal
              ? [stepFlag, `${t.flagPrefix}_done`, `${t.flagPrefix}_end_c`]
              : [stepFlag, `${t.flagPrefix}_path_c`],
            worldChanges: isFinal ? { stability: 2 } : undefined,
            scheduleConsequence: buildFollowUp(3, 'path_c'),
            narrativeText: isFinal
              ? t.endingCText
              : `การให้ความสำคัญกับความปลอดภัยของพลเรือนใน "${node.title}" ทำให้ชุมชนผ่านพ้นความตึงเครียดรอบนี้ไปได้อย่างมั่นคง`,
          },
        },
      ];

      allEvents.push({
        id: evId,
        title: `${t.chainName} (${stepNum}/6): ${node.title}`,
        world: t.world,
        category: 'chain',
        chainId: t.chainId,
        chainStep: stepNum,
        minAgeMonths: safeMinAge * 12,
        descriptionTemplate: node.desc,
        requirements: {
          minAgeYears: safeMinAge,
          minAgeMonths: safeMinAge * 12,
          requiresAliveNpcRole: stepNum === 1 ? t.npcRole : undefined,
          prerequisiteFlags: prereqFlags.length > 0 ? prereqFlags : undefined,
          forbiddenFlags: [`${t.flagPrefix}_done`, stepFlag],
        },
        weight: stepNum === 1 ? 8 : 22,
        cooldownMonths: 999,
        uniqueOncePerLife: true,
        packId: `pack_p96_${t.world}_chains`,
        tags: ['phase96_politics', 'phase96_chain', t.chainId],
        choices,
        scenarioContract: contract,
      });
    });
  }

  return allEvents;
}
