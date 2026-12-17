import {
  EventCategory,
  EventChoiceDefinition,
  EventScenarioContract,
  GameEventDefinition,
  NPCRelationshipRole,
  WorldType,
} from '../../../types/game';

export type Phase95EconSubGroup =
  | 'PERSONAL_FINANCE'
  | 'TRADE_DEAL'
  | 'MARKET_VOLATILITY'
  | 'BUSINESS_OPS'
  | 'CREDIT_DEBT'
  | 'LABOR_WAGE'
  | 'ISEKAI_CARAVAN'
  | 'ISEKAI_CRAFT_MINE'
  | 'ISEKAI_GUILD_TAX'
  | 'ISEKAI_ALCHEMY_MANA'
  | 'HUNTER_PRE_GATE_MODERN'
  | 'HUNTER_POST_GATE_MARKET'
  | 'HUNTER_ETHER_INDUSTRY'
  | 'HUNTER_GUILD_PROCUREMENT';

export interface Phase95EconEventSeed {
  id: string;
  subGroup: Phase95EconSubGroup;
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
  // Choice A: Bold Commercial / Investment Move
  choiceAText: string;
  choiceABadge: string;
  choiceAStat: 'int' | 'sense' | 'fame' | 'vit' | 'str' | 'mana';
  choiceAOutcome: string;
  choiceAStats: Record<string, number>;
  choiceAFailStats?: Record<string, number>;
  choiceAWorld?: { economy?: number; stability?: number; threatLevel?: number };
  // Choice B: Analytical / Negotiated Approach
  choiceBText: string;
  choiceBBadge: string;
  choiceBStat: 'int' | 'sense' | 'fame' | 'vit' | 'str' | 'mana';
  choiceBOutcome: string;
  choiceBStats: Record<string, number>;
  choiceBWorld?: { economy?: number; stability?: number; threatLevel?: number };
  // Choice C: Conservative / Risk-Managed Option
  choiceCText: string;
  choiceCBadge: string;
  choiceCOutcome: string;
  choiceCStats: Record<string, number>;
}

export interface Phase95EconChainTheme {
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

export function buildPhase95StandaloneEvents(seeds: Phase95EconEventSeed[]): GameEventDefinition[] {
  return seeds.map((s) => {
    // Enforce strict age boundaries: commercial contracts, loans & business ops strictly >= 18
    const isAdultEcon =
      s.subGroup === 'BUSINESS_OPS' ||
      s.subGroup === 'CREDIT_DEBT' ||
      s.subGroup === 'TRADE_DEAL' ||
      s.subGroup === 'ISEKAI_GUILD_TAX' ||
      s.subGroup === 'HUNTER_ETHER_INDUSTRY' ||
      s.subGroup === 'HUNTER_GUILD_PROCUREMENT';
    const safeMinAge = isAdultEcon ? Math.max(18, s.minAgeYears) : Math.max(12, s.minAgeYears);

    const contract: EventScenarioContract = {
      situationTags: ['BUSINESS_COMMERCE', 'TRADE_NEGOTIATION', 'CAREER_WORKPLACE', 'SOCIAL_REPUTATION'],
      currentProblem: s.currentProblem,
      decisionObjective: s.decisionObjective,
      allowedActionTypes: [
        'NEGOTIATE_TRADE',
        'STUDY_ANALYZE',
        'SOCIAL_PERSUADE',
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
        id: `${s.id}_c_bold`,
        text: s.choiceAText,
        actionType: 'NEGOTIATE_TRADE',
        actionBadgeThai: s.choiceABadge,
        difficulty: 28,
        primaryStat: s.choiceAStat,
        secondaryStat: 'int',
        shortTermPreview: 'เดิมพันด้วยกลยุทธ์เชิงรุกเพื่อชิงส่วนต่างและขยายอิทธิพลตลาด',
        longTermPreview: 'มีโอกาสสร้างผลตอบแทนสูงแต่ต้องรับความผันผวนของตลาด',
        successOutcome: {
          statChanges: s.choiceAStats,
          setFlags: [`${s.id}_bold_ok`],
          worldChanges: s.choiceAWorld,
          narrativeText: s.choiceAOutcome,
        },
        failureOutcome: {
          statChanges: s.choiceAFailStats || { money: -35, stress: 5, int: 1 },
          narrativeText: 'จังหวะตลาดผันผวนเร็วกว่าที่ประเมินไว้ ทำให้ต้องยอมตัดขาดทุนบางส่วนแต่ได้บทเรียนเชิงธุรกิจ',
        },
      },
      {
        id: `${s.id}_c_analytic`,
        text: s.choiceBText,
        actionType: 'STUDY_ANALYZE',
        actionBadgeThai: s.choiceBBadge,
        difficulty: 18,
        primaryStat: s.choiceBStat,
        secondaryStat: 'sense',
        shortTermPreview: 'วิเคราะห์ข้อมูลบัญชี สัญญา และราคาตลาดก่อนลงมือ',
        longTermPreview: 'สร้างกำไรอย่างมั่นคงและเพิ่มความน่าเชื่อถือในแวดวงการค้า',
        successOutcome: {
          statChanges: s.choiceBStats,
          setFlags: [`${s.id}_analytic_ok`],
          worldChanges: s.choiceBWorld,
          narrativeText: s.choiceBOutcome,
        },
        failureOutcome: {
          statChanges: { int: 1, stress: 2 },
          narrativeText: 'ข้อเจรจาจบลงแบบเสมอตัว ไม่ได้กำไรก้อนใหญ่แต่ไม่เสียทุนหลัก',
        },
      },
      {
        id: `${s.id}_c_prudent`,
        text: s.choiceCText,
        actionType: 'CAUTIOUS_WITHDRAW',
        actionBadgeThai: s.choiceCBadge,
        difficulty: 0,
        primaryStat: 'sense',
        shortTermPreview: 'รักษากระแสเงินสดและหลีกเลี่ยงความเสี่ยงที่ยังไม่แน่นอน (เสียโอกาสขยายชื่อเสียงตลาด)',
        longTermPreview: 'ปกป้องฐานะการเงินและรักษาเสถียรภาพระยะยาว',
        successOutcome: {
          statChanges: (() => {
            const hasCost = Object.entries(s.choiceCStats).some(
              ([k, v]) => (k === 'stress' ? v > 0 : v < 0)
            );
            return hasCost
              ? s.choiceCStats
              : { ...s.choiceCStats, stress: Math.min(s.choiceCStats.stress ?? -2, -2), fame: -1 };
          })(),
          setFlags: [`${s.id}_prudent_ok`],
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
      packId: `pack_p95_${s.world}_econ`,
      tags: ['phase95_econ', s.subGroup.toLowerCase()],
      choices,
      scenarioContract: contract,
    };
  });
}

export function buildPhase95ChainEvents(themes: Phase95EconChainTheme[]): GameEventDefinition[] {
  const allEvents: GameEventDefinition[] = [];

  for (const t of themes) {
    const safeMinAge = Math.max(18, t.minAgeYears);
    const contract: EventScenarioContract = {
      situationTags: ['BUSINESS_COMMERCE', 'TRADE_NEGOTIATION', 'CAREER_WORKPLACE', 'SOCIAL_REPUTATION'],
      currentProblem: t.currentProblem,
      decisionObjective: t.decisionObjective,
      allowedActionTypes: [
        'NEGOTIATE_TRADE',
        'STUDY_ANALYZE',
        'SOCIAL_PERSUADE',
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
          id: `${evId}_branch_aggressive`,
          text: node.choiceA,
          actionType: 'NEGOTIATE_TRADE',
          actionBadgeThai: 'สายขยายทุนและครองตลาด',
          difficulty: 24 + step * 3,
          primaryStat: 'int',
          secondaryStat: 'fame',
          shortTermPreview: isFinal
            ? 'ปิดดีลใหญ่และกำหนดโครงสร้างตลาดในระยะยาว'
            : 'เร่งขยายอิทธิพลทางเศรษฐกิจเพื่อกุมความได้เปรียบ',
          longTermPreview: 'ผลตอบแทนสูงพร้อมแรงต้านจากคู่แข่งและกฎเกณฑ์ตลาด',
          successOutcome: {
            statChanges: isFinal
              ? { money: 420, int: 4, fame: 6, mood: 6 }
              : { money: 110, int: 2, fame: 2 },
            worldChanges: isFinal ? { economy: 3 } : undefined,
            setFlags: [
              `${t.flagPrefix}_s${step}_done`,
              `${t.flagPrefix}_route_expansion`,
              ...(isFinal ? [`${t.flagPrefix}_ending_a`, `${t.chainId}_completed`] : []),
            ],
            npcEffects: { role: t.npcRole, affectionDelta: 4, trustDelta: 5 },
            scheduleConsequence: nextEvId
              ? {
                  delayMonths: 5,
                  description: `ความคืบหน้าของ "${t.chainName}" (บทที่ ${step + 1}/5)`,
                  forcedEventId: nextEvId,
                  requiredAliveNpcRole: t.npcRole,
                }
              : undefined,
            narrativeText: isFinal
              ? t.endingAText
              : `การเดินเกมเชิงรุกร่วมกับ ${t.actorToken} ใน "${node.title}" สร้างแรงกระเพื่อมในตลาดและนำไปสู่บทถัดไป`,
          },
          failureOutcome: {
            statChanges: { money: -55, stress: 6, int: 1 },
            setFlags: [`${t.flagPrefix}_s${step}_done`, `${t.flagPrefix}_route_volatile`],
            scheduleConsequence: nextEvId
              ? {
                  delayMonths: 6,
                  description: `ผลพวงต่อเนื่องของ "${t.chainName}" (บทที่ ${step + 1}/5)`,
                  forcedEventId: nextEvId,
                  requiredAliveNpcRole: t.npcRole,
                }
              : undefined,
            narrativeText: isFinal
              ? t.endingCText
              : `แผนการขยายตัวเผชิญแรงต้านด้านต้นทุนและคู่แข่ง ทำให้ต้องปรับกลยุทธ์ในบทถัดไป`,
          },
        },
        {
          id: `${evId}_branch_cooperative`,
          text: node.choiceB,
          actionType: 'SOCIAL_PERSUADE',
          actionBadgeThai: 'สายพันธมิตรและธรรมาภิบาล',
          difficulty: 18 + step * 2,
          primaryStat: 'sense',
          secondaryStat: 'int',
          shortTermPreview: isFinal
            ? 'สร้างมาตรฐานความร่วมมือทางเศรษฐกิจที่ยั่งยืน'
            : 'ผูกพันธมิตรทางการค้าและแบ่งปันความเสี่ยงอย่างเป็นธรรม',
          longTermPreview: 'เติบโตมั่นคง ลดความขัดแย้ง และได้รับความไว้วางใจสูง',
          successOutcome: {
            statChanges: isFinal
              ? { money: 290, int: 4, sense: 4, fame: 5, mood: 7 }
              : { money: 75, int: 2, sense: 2, mood: 3 },
            worldChanges: isFinal ? { economy: 2, stability: 2 } : undefined,
            setFlags: [
              `${t.flagPrefix}_s${step}_done`,
              `${t.flagPrefix}_route_alliance`,
              ...(isFinal ? [`${t.flagPrefix}_ending_b`, `${t.chainId}_completed`] : []),
            ],
            npcEffects: { role: t.npcRole, affectionDelta: 6, trustDelta: 7 },
            scheduleConsequence: nextEvId
              ? {
                  delayMonths: 5,
                  description: `ความคืบหน้าของ "${t.chainName}" (บทที่ ${step + 1}/5)`,
                  forcedEventId: nextEvId,
                  requiredAliveNpcRole: t.npcRole,
                }
              : undefined,
            narrativeText: isFinal
              ? t.endingBText
              : `ข้อตกลงที่โปร่งใสกับ ${t.actorToken} สร้างรากฐานทางธุรกิจที่แข็งแกร่งสำหรับขั้นตอนต่อไป`,
          },
        },
        {
          id: `${evId}_branch_defensive`,
          text: node.choiceC,
          actionType: 'CAUTIOUS_WITHDRAW',
          actionBadgeThai: 'สายรักษาวินัยการเงิน',
          difficulty: 0,
          primaryStat: 'sense',
          shortTermPreview: 'จำกัดความเสี่ยง รักษาสภาพคล่อง และเดินเกมแบบค่อยเป็นค่อยไป',
          longTermPreview: 'หลีกเลี่ยงหนี้สินเกินตัวและคุมเกมได้อย่างปลอดภัย',
          successOutcome: {
            statChanges: isFinal
              ? { money: 170, sense: 3, stress: -4, mood: 4, fame: -2 }
              : { money: 35, sense: 1, stress: -2, fame: -1 },
            setFlags: [
              `${t.flagPrefix}_s${step}_done`,
              `${t.flagPrefix}_route_prudent`,
              ...(isFinal ? [`${t.flagPrefix}_ending_c`, `${t.chainId}_completed`] : []),
            ],
            npcEffects: { role: t.npcRole, affectionDelta: 2, trustDelta: 3 },
            scheduleConsequence: nextEvId
              ? {
                  delayMonths: 6,
                  description: `ติดตามผลลัพธ์ของ "${t.chainName}" (บทที่ ${step + 1}/5)`,
                  forcedEventId: nextEvId,
                  requiredAliveNpcRole: t.npcRole,
                }
              : undefined,
            narrativeText: isFinal
              ? t.endingCText
              : `คุณเลือกประคองกระแสเงินสดและรอดูจังหวะตลาดร่วมกับ ${t.actorToken} ก่อนก้าวสู่บทถัดไป`,
          },
        },
      ];

      const prereq: string[] = [];
      if (step > 1) prereq.push(`${t.flagPrefix}_s${step - 1}_done`);
      if (t.requiresPostFirstGate) prereq.push('age12_awakening_evaluated');

      allEvents.push({
        id: evId,
        title: `[${t.chainName} • บทที่ ${step}/5] ${node.title}`,
        world: t.world,
        category: 'chain',
        chainId: t.chainId,
        chainName: t.chainName,
        chainStep: step,
        priority: step === 1 ? 56 : 78,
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
        packId: `pack_p95_${t.world}_chains`,
        tags: ['phase95_econ_chain', t.chainId],
        choices,
        scenarioContract: contract,
      });
    });
  }

  return allEvents;
}
