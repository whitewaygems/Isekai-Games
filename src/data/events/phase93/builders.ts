import {
  EventCategory,
  EventChoiceDefinition,
  EventScenarioContract,
  GameEventDefinition,
  NPCRelationshipRole,
  OrganizationAuthorityPermission,
  OrganizationType,
  WorldType,
} from '../../../types/game';

export interface Phase93OrgEventSeed {
  id: string;
  subGroup: string;
  title: string;
  world: WorldType | 'common';
  category: EventCategory;
  minAgeYears: number;
  npcRole: NPCRelationshipRole;
  requiresOrgMember?: boolean;
  requiresOrgLeader?: boolean;
  requiredOrgTypes?: OrganizationType[];
  requiredOrgPermission?: OrganizationAuthorityPermission;
  currentProblem: string;
  decisionObjective: string;
  desc: string;
  // Choice A: Executive / Authority-gated leadership action
  execChoiceText: string;
  execPermission?: OrganizationAuthorityPermission;
  execStat: 'int' | 'fame' | 'sense' | 'power' | 'vit' | 'mana';
  execOutcomeText: string;
  execStats: Record<string, number>;
  execWorldChanges?: Partial<{ stability: number; economy: number; publicSafety: number; threatLevel: number }>;
  // Choice B: Collaborative / Member-level constructive action
  memberChoiceText: string;
  memberStat: 'int' | 'sense' | 'fame' | 'vit' | 'power' | 'mana';
  memberOutcomeText: string;
  memberStats: Record<string, number>;
  // Choice C: Prudent / Independent fallback (available to all eligible characters)
  cautiousChoiceText: string;
  cautiousOutcomeText: string;
  cautiousStats: Record<string, number>;
}

export interface Phase93OrgChainTheme {
  chainId: string;
  chainName: string;
  world: WorldType | 'common';
  category: EventCategory;
  minAgeYears: number;
  npcRole: NPCRelationshipRole;
  actorToken: string;
  flagPrefix: string;
  requiresOrgMember?: boolean;
  requiredOrgTypes?: OrganizationType[];
  currentProblem: string;
  decisionObjective: string;
  nodes: {
    title: string;
    desc: string;
    choiceA: string;
    choiceAPermission?: OrganizationAuthorityPermission;
    choiceB: string;
    choiceC: string;
  }[];
  endingAText: string;
  endingBText: string;
  endingCText: string;
}

export function buildPhase93StandaloneEvents(seeds: Phase93OrgEventSeed[]): GameEventDefinition[] {
  return seeds.map((s) => {
    const safeMinAge = Math.max(18, s.minAgeYears);
    const contract: EventScenarioContract = {
      situationTags: ['GUILD_OPERATIONS', 'CAREER_WORKPLACE', 'SOCIAL_REPUTATION'],
      currentProblem: s.currentProblem,
      decisionObjective: s.decisionObjective,
      allowedActionTypes: [
        'STUDY_ANALYZE',
        'SOCIAL_PERSUADE',
        'NEGOTIATE_TRADE',
        'INVEST_MANAGE_BIZ',
        'SUPPORT_PROTECT',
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
        id: `${s.id}_c_exec`,
        text: s.execChoiceText,
        actionType: 'INVEST_MANAGE_BIZ',
        actionBadgeThai: s.execPermission ? 'ใช้อำนาจบริหาร' : 'นำการตัดสินใจ',
        requirements: {
          ...(s.requiresOrgMember !== false ? { requiresOrganizationMember: true } : {}),
          ...(s.execPermission ? { requiredOrgPermission: s.execPermission } : {}),
        },
        difficulty: 36,
        primaryStat: s.execStat === 'power' ? 'str' : s.execStat,
        secondaryStat: 'int',
        shortTermPreview: 'ดำเนินมาตรการระดับบริหารและบันทึกผลต่อองค์กรทันที',
        longTermPreview: 'เสริมความน่าเชื่อถือและกำหนดทิศทางองค์กรระยะยาว',
        successOutcome: {
          statChanges: s.execStats,
          worldChanges: s.execWorldChanges,
          setFlags: [`${s.id}_exec_done`],
          npcEffects: { role: s.npcRole, affectionDelta: 4, trustDelta: 6 },
          narrativeText: s.execOutcomeText,
        },
        failureOutcome: {
          statChanges: { stress: 6, mood: -4, int: 1 },
          npcEffects: { role: s.npcRole, trustDelta: -3 },
          narrativeText: 'มาตรการเผชิญแรงต้านและข้อจำกัดด้านทรัพยากรมากกว่าที่คาดไว้ จำเป็นต้องปรับแผนในรอบถัดไป',
        },
      },
      {
        id: `${s.id}_c_member`,
        text: s.memberChoiceText,
        actionType: 'SOCIAL_PERSUADE',
        actionBadgeThai: 'เสนอแนวทางร่วมมือ',
        difficulty: 28,
        primaryStat: s.memberStat === 'power' ? 'str' : s.memberStat,
        secondaryStat: 'sense',
        shortTermPreview: 'ประสานงานกับสมาชิกและสร้างฉันทามติภายใน',
        longTermPreview: 'เพิ่มความไว้วางใจในทีมและลดความขัดแย้งภายใน',
        successOutcome: {
          statChanges: s.memberStats,
          setFlags: [`${s.id}_collab_done`],
          npcEffects: { role: s.npcRole, affectionDelta: 5, trustDelta: 5 },
          narrativeText: s.memberOutcomeText,
        },
        failureOutcome: {
          statChanges: { stress: 4, mood: -2, sense: 1 },
          narrativeText: 'การหารือยังไม่ได้ข้อสรุปที่ทุกฝ่ายพอใจเต็มที่ แต่ช่วยเปิดช่องทางเจรจาต่อไป',
        },
      },
      {
        id: `${s.id}_c_cautious`,
        text: s.cautiousChoiceText,
        actionType: 'CAUTIOUS_WITHDRAW',
        actionBadgeThai: 'ประเมินอย่างรอบคอบ',
        difficulty: 0,
        primaryStat: 'sense',
        shortTermPreview: 'ลดความเสี่ยงเฉพาะหน้าและเก็บข้อมูลเพิ่ม (อาจเสียโอกาสสร้างชื่อเสียง)',
        longTermPreview: 'รักษาความมั่นคงส่วนตัวและตำแหน่งงาน',
        successOutcome: {
          statChanges: (() => {
            const hasCost = Object.entries(s.cautiousStats).some(
              ([k, v]) => (k === 'stress' ? v > 0 : v < 0)
            );
            return hasCost
              ? s.cautiousStats
              : { ...s.cautiousStats, stress: Math.min(s.cautiousStats.stress ?? -2, -2), fame: -1 };
          })(),
          setFlags: [`${s.id}_prudent_done`],
          narrativeText: s.cautiousOutcomeText,
        },
      },
    ];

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
        requiresAliveNpcRole: s.npcRole,
        requiresOrganizationMember: s.requiresOrgMember ?? true,
        requiresOrganizationLeader: s.requiresOrgLeader,
        requiredOrgTypes: s.requiredOrgTypes,
        requiredOrgPermission: s.requiredOrgPermission,
      },
      weight: 10,
      cooldownMonths: 36,
      packId: `pack_p93_${s.world}_org`,
      tags: ['phase93_org', s.subGroup.toLowerCase()],
      choices,
      scenarioContract: contract,
    };
  });
}

export function buildPhase93ChainEvents(themes: Phase93OrgChainTheme[]): GameEventDefinition[] {
  const allEvents: GameEventDefinition[] = [];

  for (const t of themes) {
    const safeMinAge = Math.max(18, t.minAgeYears);
    const contract: EventScenarioContract = {
      situationTags: ['GUILD_OPERATIONS', 'CAREER_WORKPLACE', 'SOCIAL_REPUTATION'],
      currentProblem: t.currentProblem,
      decisionObjective: t.decisionObjective,
      allowedActionTypes: [
        'STUDY_ANALYZE',
        'SOCIAL_PERSUADE',
        'NEGOTIATE_TRADE',
        'INVEST_MANAGE_BIZ',
        'SUPPORT_PROTECT',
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
          id: `${evId}_branch_a`,
          text: node.choiceA,
          actionType: 'INVEST_MANAGE_BIZ',
          actionBadgeThai: node.choiceAPermission ? 'สายปฏิรูปเชิงรุก (อำนาจบริหาร)' : 'สายปฏิรูปเชิงรุก',
          requirements: node.choiceAPermission
            ? { requiresOrganizationMember: true, requiredOrgPermission: node.choiceAPermission }
            : undefined,
          difficulty: 34 + step * 3,
          primaryStat: 'int',
          secondaryStat: 'fame',
          shortTermPreview: isFinal
            ? 'ปิดฉากเส้นทางปฏิรูปเชิงรุกและจารึกผลงานในองค์กร'
            : 'เดินหน้าสู่ขั้นถัดไปในแนวทางปฏิรูปเชิงรุก',
          longTermPreview: 'เปลี่ยนแปลงโครงสร้างและชื่อเสียงขององค์กรในระยะยาว',
          successOutcome: {
            statChanges: isFinal
              ? { int: 5, fame: 8, money: 450, mood: 6 }
              : { int: 3, fame: 3, mood: 3 },
            setFlags: [
              `${t.flagPrefix}_s${step}_done`,
              `${t.flagPrefix}_branch_reform`,
              ...(isFinal ? [`${t.flagPrefix}_ending_a`, `${t.chainId}_completed`] : []),
            ],
            npcEffects: { role: t.npcRole, affectionDelta: 5, trustDelta: 6 },
            worldChanges: isFinal ? { stability: 3, economy: 3 } : undefined,
            scheduleConsequence: nextEvId
              ? {
                  delayMonths: 4,
                  description: `ความคืบหน้าเนื้อเรื่ององค์กร "${t.chainName}" ขั้นที่ ${step + 1}`,
                  forcedEventId: nextEvId,
                  requiredAliveNpcRole: t.npcRole,
                }
              : undefined,
            narrativeText: isFinal
              ? t.endingAText
              : `แนวทางเชิงรุกของคุณกับ ${t.actorToken} ใน "${node.title}" สร้างแรงขับเคลื่อนชัดเจน และนำไปสู่บททดสอบขั้นถัดไป`,
          },
          failureOutcome: {
            statChanges: { stress: 6, mood: -4, int: 2 },
            setFlags: [`${t.flagPrefix}_s${step}_done`, `${t.flagPrefix}_branch_setback`],
            scheduleConsequence: nextEvId
              ? {
                  delayMonths: 5,
                  description: `ผลพวงจากการตัดสินใจใน "${t.chainName}" ขั้นที่ ${step + 1}`,
                  forcedEventId: nextEvId,
                  requiredAliveNpcRole: t.npcRole,
                }
              : undefined,
            narrativeText: isFinal
              ? t.endingCText
              : `แผนปฏิรูปพบแรงเสียดทานสูงกว่าที่คาด ทำให้คุณและ ${t.actorToken} ต้องปรับกลยุทธ์รับมือในขั้นต่อไป`,
          },
        },
        {
          id: `${evId}_branch_b`,
          text: node.choiceB,
          actionType: 'SOCIAL_PERSUADE',
          actionBadgeThai: 'สายประสานฉันทามติ',
          difficulty: 26 + step * 2,
          primaryStat: 'sense',
          secondaryStat: 'int',
          shortTermPreview: isFinal
            ? 'ปิดฉากเส้นทางประสานความร่วมมืออย่างมั่นคง'
            : 'สานต่อเรื่องราวด้วยแนวทางสร้างพันธมิตรและความเชื่อมั่น',
          longTermPreview: 'รักษาเสถียรภาพและฐานผู้สนับสนุนระยะยาว',
          successOutcome: {
            statChanges: isFinal
              ? { sense: 5, int: 4, fame: 6, mood: 8, stress: -5 }
              : { sense: 2, int: 2, mood: 4 },
            setFlags: [
              `${t.flagPrefix}_s${step}_done`,
              `${t.flagPrefix}_branch_consensus`,
              ...(isFinal ? [`${t.flagPrefix}_ending_b`, `${t.chainId}_completed`] : []),
            ],
            npcEffects: { role: t.npcRole, affectionDelta: 6, trustDelta: 7 },
            worldChanges: isFinal ? { stability: 4, publicSafety: 2 } : undefined,
            scheduleConsequence: nextEvId
              ? {
                  delayMonths: 4,
                  description: `ความคืบหน้าเนื้อเรื่ององค์กร "${t.chainName}" ขั้นที่ ${step + 1}`,
                  forcedEventId: nextEvId,
                  requiredAliveNpcRole: t.npcRole,
                }
              : undefined,
            narrativeText: isFinal
              ? t.endingBText
              : `คุณและ ${t.actorToken} หาจุดสมดุลที่หลายฝ่ายยอมรับได้ เปิดทางสู่ก้าวต่อไปของ "${t.chainName}"`,
          },
        },
        {
          id: `${evId}_branch_c`,
          text: node.choiceC,
          actionType: 'CAUTIOUS_WITHDRAW',
          actionBadgeThai: 'สายรัดกุมและประคองสถานการณ์',
          difficulty: 0,
          primaryStat: 'vit',
          shortTermPreview: 'เลือกทางปลอดภัยเพื่อลดความเสียหายและเก็บข้อมูล (เสียจังหวะสร้างผลงาน)',
          longTermPreview: 'ประคองสถานะปัจจุบันโดยไม่เสี่ยงเกินตัว',
          successOutcome: {
            statChanges: isFinal
              ? { vit: 3, sense: 3, stress: -6, mood: 4, fame: -2 }
              : { sense: 2, stress: -3, fame: -1 },
            setFlags: [
              `${t.flagPrefix}_s${step}_done`,
              `${t.flagPrefix}_branch_prudent`,
              ...(isFinal ? [`${t.flagPrefix}_ending_c`, `${t.chainId}_completed`] : []),
            ],
            scheduleConsequence: nextEvId
              ? {
                  delayMonths: 5,
                  description: `ติดตามสถานการณ์ต่อใน "${t.chainName}" ขั้นที่ ${step + 1}`,
                  forcedEventId: nextEvId,
                  requiredAliveNpcRole: t.npcRole,
                }
              : undefined,
            narrativeText: isFinal
              ? t.endingCText
              : `คุณประเมินสถานการณ์อย่างสุขุมร่วมกับ ${t.actorToken} เพื่อรอจังหวะที่เหมาะสมกว่าในขั้นถัดไป`,
          },
        },
      ];

      allEvents.push({
        id: evId,
        title: `[${t.chainName} • บทที่ ${step}/5] ${node.title}`,
        world: t.world,
        category: 'chain',
        chainId: t.chainId,
        chainName: t.chainName,
        chainStep: step,
        priority: step === 1 ? 60 : 82,
        minAgeMonths: safeMinAge * 12,
        descriptionTemplate: node.desc,
        requirements: {
          minAgeYears: safeMinAge,
          minAgeMonths: safeMinAge * 12,
          requiresAliveNpcRole: t.npcRole,
          requiresOrganizationMember: step === 1 ? t.requiresOrgMember ?? false : undefined,
          requiredOrgTypes: step === 1 ? t.requiredOrgTypes : undefined,
          prerequisiteFlags: step > 1 ? [`${t.flagPrefix}_s${step - 1}_done`] : undefined,
          forbiddenFlags: [`${t.flagPrefix}_s${step}_done`],
        },
        weight: step === 1 ? 8 : 14,
        cooldownMonths: 999,
        uniqueOncePerLife: true,
        packId: `pack_p93_${t.world}_chains`,
        tags: ['phase93_org_chain', t.chainId],
        choices,
        scenarioContract: contract,
      });
    });
  }

  return allEvents;
}
