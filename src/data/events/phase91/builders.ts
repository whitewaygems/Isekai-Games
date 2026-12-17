import type {
  ContentPackDefinition,
  EventCategory,
  EventScenarioContract,
  GameEventDefinition,
  NPCRole,
  WorldType,
} from '../../../types/game';

export type Phase91BatchId =
  | 'BATCH_1_COMMON_EARLY_LIFE'
  | 'BATCH_2_COMMON_ADULT_LEGACY'
  | 'BATCH_3_ISEKAI_MAGIC_RACE'
  | 'BATCH_4_ISEKAI_CAREER_KINGDOM'
  | 'BATCH_5_HUNTER_AWAKENING_SKILL'
  | 'BATCH_6_HUNTER_GUILD_CRISIS';

export interface Phase91ChainTheme {
  chainId: string;
  chainName: string;
  batchId: Phase91BatchId;
  world: WorldType | 'common';
  eventCategory: EventCategory;
  minAgeYears: number;
  maxAgeYears?: number;
  requiresAwakened?: boolean;
  npcRole: NPCRole;
  actorToken: string;
  flagPrefix: string;
  situationTags: EventScenarioContract['situationTags'];
  currentProblem: string;
  decisionObjective: string;
  allowCombatActions?: boolean;
  allowHealingActions?: boolean;
  allowDetectionActions?: boolean;
  allowCommerceActions?: boolean;
  allowMagicUtilityActions?: boolean;
  grantSkillIdA?: string;
  grantSkillIdB?: string;
  node1Title: string;
  node1Desc: string;
  node1ChoiceA: string;
  node1ChoiceB: string;
  node1ChoiceC: string;
  node2Title: string;
  node2Desc: string;
  node2ChoiceA: string;
  node2ChoiceB: string;
  node2ChoiceC: string;
  node3Title: string;
  node3Desc: string;
  node3ChoiceA: string;
  node3ChoiceB: string;
  node3ChoiceC: string;
  node4Title: string;
  node4Desc: string;
  node4ChoiceA: string;
  node4ChoiceB: string;
  node4ChoiceC: string;
  node5Title: string;
  node5Desc: string;
  node5ChoiceA: string;
  node5ChoiceB: string;
  node5ChoiceC: string;
  endingAText: string;
  endingBText: string;
  endingCText: string;
}

export interface Phase91StandaloneSeed {
  id: string;
  batchId: Phase91BatchId;
  subGroup: string;
  title: string;
  world: WorldType | 'common';
  category: EventCategory;
  minAgeYears: number;
  maxAgeYears?: number;
  requiresAwakened?: boolean;
  forbiddenFlags?: string[];
  prerequisiteFlags?: string[];
  npcRole?: NPCRole;
  focusTag: 'physical' | 'study' | 'power' | 'work' | 'social' | 'adventure' | 'rest';
  situationTags: EventScenarioContract['situationTags'];
  currentProblem: string;
  decisionObjective: string;
  allowCombatActions?: boolean;
  allowHealingActions?: boolean;
  allowDetectionActions?: boolean;
  allowCommerceActions?: boolean;
  allowMagicUtilityActions?: boolean;
  desc: string;
  choiceAText: string;
  choiceAStat: 'str' | 'agi' | 'vit' | 'int' | 'sense' | 'mana' | 'fame' | 'luck';
  choiceAOutcomeText: string;
  choiceAStats: Record<string, number>;
  choiceASkillId?: string;
  choiceBText: string;
  choiceBStat: 'str' | 'agi' | 'vit' | 'int' | 'sense' | 'mana' | 'fame' | 'luck';
  choiceBOutcomeText: string;
  choiceBStats: Record<string, number>;
  choiceBSkillId?: string;
  choiceCText: string;
  choiceCOutcomeText: string;
  choiceCStats: Record<string, number>;
}

export function buildPhase91ChainEventsFromThemes(
  themes: Phase91ChainTheme[]
): GameEventDefinition[] {
  const events: GameEventDefinition[] = [];

  for (const t of themes) {
    const baseContract: EventScenarioContract = {
      situationTags: t.situationTags,
      currentProblem: t.currentProblem,
      decisionObjective: t.decisionObjective,
      allowedActionTypes: [
        'STUDY_ANALYZE',
        'SOCIAL_PERSUADE',
        'SUPPORT_PROTECT',
        'CAUTIOUS_WITHDRAW',
        'DISCIPLINED_TRAIN',
        ...(t.allowCombatActions ? (['COMBAT_STRIKE'] as const) : []),
        ...(t.allowHealingActions ? (['HEAL_RESTORE'] as const) : []),
        ...(t.allowDetectionActions ? (['DETECT_INVESTIGATE'] as const) : []),
        ...(t.allowCommerceActions
          ? (['NEGOTIATE_TRADE', 'INVEST_MANAGE_BIZ'] as const)
          : []),
        ...(t.allowMagicUtilityActions ? (['CAST_MAGIC_UTILITY'] as const) : []),
      ],
      allowCombatActions: Boolean(t.allowCombatActions),
      allowHealingActions: Boolean(t.allowHealingActions),
      allowDetectionActions: Boolean(t.allowDetectionActions),
      allowCommerceActions: Boolean(t.allowCommerceActions),
      allowMagicUtilityActions: Boolean(t.allowMagicUtilityActions),
      minRealisticAgeYears: t.minAgeYears,
    };

    const nodes = [
      {
        step: 1,
        title: t.node1Title,
        desc: t.node1Desc,
        cA: t.node1ChoiceA,
        cB: t.node1ChoiceB,
        cC: t.node1ChoiceC,
      },
      {
        step: 2,
        title: t.node2Title,
        desc: t.node2Desc,
        cA: t.node2ChoiceA,
        cB: t.node2ChoiceB,
        cC: t.node2ChoiceC,
      },
      {
        step: 3,
        title: t.node3Title,
        desc: t.node3Desc,
        cA: t.node3ChoiceA,
        cB: t.node3ChoiceB,
        cC: t.node3ChoiceC,
      },
      {
        step: 4,
        title: t.node4Title,
        desc: t.node4Desc,
        cA: t.node4ChoiceA,
        cB: t.node4ChoiceB,
        cC: t.node4ChoiceC,
      },
      {
        step: 5,
        title: t.node5Title,
        desc: t.node5Desc,
        cA: t.node5ChoiceA,
        cB: t.node5ChoiceB,
        cC: t.node5ChoiceC,
      },
    ];

    for (const n of nodes) {
      const evId = `${t.chainId}_n${n.step}`;
      const nextEvId = n.step < 5 ? `${t.chainId}_n${n.step + 1}` : undefined;
      const prereqFlags: string[] = [];
      const forbiddenFlags: string[] = [`${t.flagPrefix}_refused_exit`];

      if (t.requiresAwakened && t.world === 'hunter') {
        prereqFlags.push('hunter_awakened');
      }
      if (n.step > 1) {
        prereqFlags.push(`${t.flagPrefix}_s${n.step - 1}_done`);
      }

      const nodeMinAgeYears = t.minAgeYears + (n.step - 1);
      const nodeMaxAgeYears = t.maxAgeYears || 90;

      events.push({
        id: evId,
        title: `${t.chainName} (บทที่ ${n.step}/5): ${n.title}`,
        world: t.world,
        category: t.eventCategory,
        chainId: t.chainId,
        chainStep: n.step,
        minAgeMonths: nodeMinAgeYears * 12,
        maxAgeMonths: nodeMaxAgeYears * 12 + 11,
        descriptionTemplate: n.desc,
        scenarioContract: baseContract,
        requirements: {
          minAgeMonths: nodeMinAgeYears * 12,
          maxAgeMonths: nodeMaxAgeYears * 12 + 11,
          minAgeYears: nodeMinAgeYears,
          maxAgeYears: nodeMaxAgeYears,
          prerequisiteFlags: prereqFlags.length > 0 ? prereqFlags : undefined,
          forbiddenFlags,
          requiresAliveNpcRole: t.npcRole,
        },
        weight: n.step === 1 ? 30 : 88,
        cooldownMonths: 999,
        uniqueOncePerLife: true,
        tags: ['phase91', 'phase91_chain', t.batchId.toLowerCase()],
        choices: [
          // Route A: Direct / Dedicated Commitment
          {
            id: `${evId}_c1`,
            text: n.cA,
            actionType: t.allowCombatActions ? 'COMBAT_STRIKE' : 'DISCIPLINED_TRAIN',
            difficulty: 18 + n.step * 4,
            primaryStat: t.allowCombatActions
              ? 'str'
              : t.world === 'isekai'
              ? 'mana'
              : 'int',
            secondaryStat: 'sense',
            shortTermPreview:
              n.step < 5
                ? `มุ่งมั่นในเส้นทางหลักร่วมกับ ${t.actorToken} และเปิดบทที่ ${n.step + 1}`
                : 'บรรลุบทสรุปเส้นทางหลักและรับผลลัพธ์สูงสุดของสายเนื้อเรื่อง',
            longTermPreview:
              'สะสมความก้าวหน้าและสายสัมพันธ์ต่อเนื่องในเส้นทางที่เลือก',
            successOutcome: {
              statChanges: {
                int: 3,
                str: t.allowCombatActions ? 3 : 1,
                mana: t.world !== 'common' ? 4 : 0,
                fame: n.step === 5 ? 8 : 3,
                mood: 5,
                money: t.allowCommerceActions ? 120 : 40,
              },
              grantSkillId: n.step >= 3 ? t.grantSkillIdA : undefined,
              grantSkillExp: n.step >= 3 && t.grantSkillIdA ? 35 : undefined,
              setFlags: [
                `${t.flagPrefix}_s${n.step}_done`,
                `${t.flagPrefix}_route_a`,
                ...(n.step === 5 ? [`${t.flagPrefix}_completed_a`] : []),
              ],
              npcEffects: {
                role: t.npcRole,
                affectionDelta: 7,
                trustDelta: 8,
                addMemoryTag: `${t.flagPrefix}_route_a_s${n.step}`,
                addMemoryText: `ร่วมตัดสินใจเส้นทางหลักใน "${n.title}"`,
              },
              scheduleConsequence: nextEvId
                ? {
                    delayMonths: 12,
                    description: `ความคืบหน้าต่อเนื่องของ "${t.chainName}"`,
                    forcedEventId: nextEvId,
                  }
                : undefined,
              narrativeText:
                n.step === 5
                  ? t.endingAText
                  : `คุณตัดสินใจเลือกแนวทางหลักใน "${n.title}" ร่วมกับ ${t.actorToken} อย่างเด็ดขาด ปูทางสู่ก้าวสำคัญถัดไป`,
            },
            failureOutcome: {
              statChanges: {
                int: 1,
                stress: 5,
                hp: t.allowCombatActions ? -6 : -2,
              },
              setFlags: [
                `${t.flagPrefix}_s${n.step}_done`,
                `${t.flagPrefix}_route_a_strained`,
              ],
              npcEffects: {
                role: t.npcRole,
                affectionDelta: 2,
                trustDelta: 2,
              },
              scheduleConsequence: nextEvId
                ? {
                    delayMonths: 12,
                    description: `บททดสอบถัดไปของ "${t.chainName}" หลังผ่านอุปสรรค`,
                    forcedEventId: nextEvId,
                  }
                : undefined,
              narrativeText:
                n.step === 5
                  ? `${t.endingAText} แม้จะต้องฝ่าฟันอุปสรรคหนักหน่วงจนถึงวินาทีสุดท้ายก็ตาม`
                  : `แม้การดำเนินการใน "${n.title}" จะติดขัดและเหนื่อยล้า แต่คุณและ ${t.actorToken} ก็ยังประคองเป้าหมายหลักต่อไปได้`,
            },
          },
          // Route B: Analytical / Adaptive / Specialized Alternative
          {
            id: `${evId}_c2`,
            text: n.cB,
            actionType: t.allowCommerceActions ? 'NEGOTIATE_TRADE' : 'STUDY_ANALYZE',
            difficulty: 14 + n.step * 3,
            primaryStat: 'int',
            secondaryStat: 'vit',
            shortTermPreview:
              n.step < 5
                ? `เลือกแนวทางประยุกต์ที่เน้นความรอบคอบและก้าวสู่บทที่ ${n.step + 1}`
                : 'สรุปบทเรียนด้วยการพลิกแพลงที่มั่นคงและยั่งยืน',
            longTermPreview:
              'พัฒนาความเข้าใจเชิงลึกและรักษาสมดุลชีวิตควบคู่กับเป้าหมาย',
            successOutcome: {
              statChanges: {
                int: 4,
                sense: 3,
                vit: 2,
                mood: 4,
                stress: -3,
                money: t.allowCommerceActions ? 95 : 30,
              },
              grantSkillId: n.step >= 3 ? t.grantSkillIdB || t.grantSkillIdA : undefined,
              grantSkillExp:
                n.step >= 3 && (t.grantSkillIdB || t.grantSkillIdA) ? 30 : undefined,
              setFlags: [
                `${t.flagPrefix}_s${n.step}_done`,
                `${t.flagPrefix}_route_b`,
                ...(n.step === 5 ? [`${t.flagPrefix}_completed_b`] : []),
              ],
              npcEffects: {
                role: t.npcRole,
                affectionDelta: 5,
                trustDelta: 7,
                addMemoryTag: `${t.flagPrefix}_route_b_s${n.step}`,
                addMemoryText: `ใช้แนวทางพลิกแพลงร่วมกันใน "${n.title}"`,
              },
              scheduleConsequence: nextEvId
                ? {
                    delayMonths: 12,
                    description: `ผลลัพธ์ต่อเนื่องจากแนวทางประยุกต์ใน "${t.chainName}"`,
                    forcedEventId: nextEvId,
                  }
                : undefined,
              narrativeText:
                n.step === 5
                  ? t.endingBText
                  : `คุณเลือกใช้วิธีที่ยืดหยุ่นและรอบคอบใน "${n.title}" ซึ่งช่วยให้ทั้งคุณและ ${t.actorToken} ค้นพบมุมมองใหม่ที่มีคุณค่า`,
            },
          },
          // Route C: Step Back / Independent Refusal (Remembers refusal & stops forced chain progression!)
          {
            id: `${evId}_c3`,
            text: n.cC,
            actionType: 'CAUTIOUS_WITHDRAW',
            difficulty: 0,
            primaryStat: 'vit',
            shortTermPreview:
              'ปฏิเสธข้อผูกมัดหรือถอนตัวจากเส้นทางนี้เพื่อรักษาอิสระของตนเอง',
            longTermPreview:
              'ระบบจดจำการปฏิเสธของคุณและจะไม่บังคับเข้าสู่พันธะเดิมซ้ำอีก',
            successOutcome: {
              statChanges: {
                mood: 3,
                stress: -6,
                vit: 2,
                int: 1,
              },
              setFlags: [
                `${t.flagPrefix}_refused_exit`,
                `${t.flagPrefix}_refused_at_s${n.step}`,
              ],
              npcEffects: {
                role: t.npcRole,
                affectionDelta: -3,
                trustDelta: -2,
                addMemoryTag: `${t.flagPrefix}_declined_s${n.step}`,
                addMemoryText: `เลือกแยกทางหรือปฏิเสธข้อเสนอใน "${n.title}"`,
              },
              narrativeText:
                n.step === 5
                  ? t.endingCText
                  : `คุณตัดสินใจถอยออกมาและแจ้ง ${t.actorToken} อย่างตรงไปตรงมาว่าจะขอเดินตามเส้นทางอิสระของตนเองโดยไม่ผูกมัดกับภารกิจนี้อีก`,
            },
          },
        ],
      });
    }
  }

  return events;
}

export function buildPhase91StandaloneEventsFromSeeds(
  seeds: Phase91StandaloneSeed[]
): GameEventDefinition[] {
  return seeds.map((s) => {
    const prereq = [...(s.prerequisiteFlags || [])];
    const forbid = [...(s.forbiddenFlags || [])];

    if (s.requiresAwakened && s.world === 'hunter' && !prereq.includes('hunter_awakened')) {
      prereq.push('hunter_awakened');
    }
    if (s.requiresAwakened === false && s.world === 'hunter' && s.category === 'awakening') {
      if (!forbid.includes('hunter_awakened')) {
        forbid.push('hunter_awakened');
      }
    }

    const contract: EventScenarioContract = {
      situationTags: s.situationTags,
      currentProblem: s.currentProblem,
      decisionObjective: s.decisionObjective,
      allowedActionTypes: [
        'STUDY_ANALYZE',
        'SOCIAL_PERSUADE',
        'SUPPORT_PROTECT',
        'CAUTIOUS_WITHDRAW',
        'DISCIPLINED_TRAIN',
        ...(s.allowCombatActions ? (['COMBAT_STRIKE'] as const) : []),
        ...(s.allowHealingActions ? (['HEAL_RESTORE'] as const) : []),
        ...(s.allowDetectionActions ? (['DETECT_INVESTIGATE'] as const) : []),
        ...(s.allowCommerceActions
          ? (['NEGOTIATE_TRADE', 'INVEST_MANAGE_BIZ'] as const)
          : []),
        ...(s.allowMagicUtilityActions ? (['CAST_MAGIC_UTILITY'] as const) : []),
      ],
      allowCombatActions: Boolean(s.allowCombatActions),
      allowHealingActions: Boolean(s.allowHealingActions),
      allowDetectionActions: Boolean(s.allowDetectionActions),
      allowCommerceActions: Boolean(s.allowCommerceActions),
      allowMagicUtilityActions: Boolean(s.allowMagicUtilityActions),
      minRealisticAgeYears: s.minAgeYears,
    };

    const setFlagsA = [`${s.id}_resolved_a`];
    const setFlagsB = [`${s.id}_resolved_b`];
    const setFlagsC = [`${s.id}_resolved_c`];

    if (s.world === 'hunter' && s.category === 'awakening' && s.requiresAwakened === false) {
      setFlagsA.push('hunter_awakened');
      setFlagsB.push('hunter_awakened');
    }

    const maxAgeY = s.maxAgeYears || 90;
    const isChildhoodOnly = s.category === 'childhood' || maxAgeY <= 11;
    return {
      id: s.id,
      title: s.title,
      world: s.world,
      category: s.category,
      minAgeMonths: s.minAgeYears * 12,
      maxAgeMonths: maxAgeY * 12 + 11,
      descriptionTemplate: s.desc,
      scenarioContract: contract,
      requirements: {
        minAgeMonths: s.minAgeYears * 12,
        maxAgeMonths: maxAgeY * 12 + 11,
        minAgeYears: s.minAgeYears,
        maxAgeYears: maxAgeY,
        prerequisiteFlags: prereq.length > 0 ? prereq : undefined,
        forbiddenFlags: forbid.length > 0 ? forbid : undefined,
        requiresAliveNpcRole: s.npcRole,
      },
      weight: 32,
      cooldownMonths: 24,
      tags: [
        'phase91',
        'phase91_standalone',
        s.batchId.toLowerCase(),
        s.subGroup.toLowerCase(),
        `focus_${s.focusTag}`,
      ],
      choices: [
        {
          id: `${s.id}_c1`,
          text: s.choiceAText,
          actionType: s.allowCombatActions
            ? 'COMBAT_STRIKE'
            : s.allowCommerceActions
            ? 'INVEST_MANAGE_BIZ'
            : 'DISCIPLINED_TRAIN',
          difficulty: isChildhoodOnly ? 0 : 22,
          primaryStat: s.choiceAStat,
          secondaryStat: 'sense',
          shortTermPreview: `ลงมือแก้ปัญหาเชิงรุกในสถานการณ์ "${s.title}"`,
          longTermPreview: 'สะสมประสบการณ์ตรงและพัฒนาค่าสถานะหลักตามสายที่เลือก',
          successOutcome: {
            statChanges: s.choiceAStats,
            grantSkillId: s.choiceASkillId,
            grantSkillExp: s.choiceASkillId ? 35 : undefined,
            setFlags: setFlagsA,
            npcEffects: s.npcRole
              ? {
                  role: s.npcRole,
                  affectionDelta: 6,
                  trustDelta: 6,
                  addMemoryTag: `${s.id}_a`,
                  addMemoryText: s.title,
                }
              : undefined,
            narrativeText: s.choiceAOutcomeText,
          },
          failureOutcome: isChildhoodOnly
            ? undefined
            : {
                statChanges: {
                  int: 1,
                  stress: 4,
                  hp: s.allowCombatActions ? -5 : 0,
                },
                setFlags: [`${s.id}_strained_a`],
                narrativeText: `${s.choiceAOutcomeText} แม้ผลลัพธ์จะไม่สมบูรณ์แบบและต้องใช้แรงมากกว่าที่คาดไว้ก็ตาม`,
              },
        },
        {
          id: `${s.id}_c2`,
          text: s.choiceBText,
          actionType: s.allowDetectionActions
            ? 'DETECT_INVESTIGATE'
            : s.allowCommerceActions
            ? 'NEGOTIATE_TRADE'
            : 'STUDY_ANALYZE',
          difficulty: isChildhoodOnly ? 0 : 14,
          primaryStat: s.choiceBStat,
          secondaryStat: 'int',
          shortTermPreview: 'เลือกแนวทางวิเคราะห์หรือประสานงานอย่างรอบคอบ',
          longTermPreview: 'ได้ผลลัพธ์ที่มั่นคงและเสริมสร้างความเข้าใจในระยะยาว',
          successOutcome: {
            statChanges: s.choiceBStats,
            grantSkillId: s.choiceBSkillId,
            grantSkillExp: s.choiceBSkillId ? 30 : undefined,
            setFlags: setFlagsB,
            npcEffects: s.npcRole
              ? {
                  role: s.npcRole,
                  affectionDelta: 5,
                  trustDelta: 5,
                  addMemoryTag: `${s.id}_b`,
                  addMemoryText: s.title,
                }
              : undefined,
            narrativeText: s.choiceBOutcomeText,
          },
          failureOutcome: isChildhoodOnly
            ? undefined
            : {
                statChanges: {
                  int: 1,
                  stress: 2,
                },
                setFlags: [`${s.id}_strained_b`],
                narrativeText: `${s.choiceBOutcomeText} แม้จะต้องปรับแผนและออกแรงเพิ่มเติมมากกว่าที่คาดไว้`,
              },
        },
        {
          id: `${s.id}_c3`,
          text: s.choiceCText,
          actionType: 'CAUTIOUS_WITHDRAW',
          difficulty: 0,
          primaryStat: 'vit',
          shortTermPreview: 'สงวนท่าทีหรือเลือกทางเลือกที่ปลอดภัยและไม่ฝืนเกินตัว',
          longTermPreview: 'รักษาสมดุลร่างกายและจิตใจโดยไม่สร้างภาระผูกพันเกินจำเป็น',
          successOutcome: {
            statChanges: (() => {
              if (isChildhoodOnly) return s.choiceCStats;
              const hasExistingCost = Object.entries(s.choiceCStats).some(
                ([k, v]) => (k === 'stress' ? v > 0 : v < 0)
              );
              if (hasExistingCost) return s.choiceCStats;
              return {
                ...s.choiceCStats,
                stress: Math.min(s.choiceCStats.stress ?? -3, -3),
                fame: -1,
              };
            })(),
            setFlags: setFlagsC,
            narrativeText: s.choiceCOutcomeText,
          },
        },
      ],
    };
  });
}

export type { ContentPackDefinition };
