import {
  ActiveEventInstance,
  GameEventDefinition,
  GameState,
  NPCEntity
} from '../../types/game';
import { SeededRNG } from '../../utils/rng';
import {
  ArbitrationTraceEntry,
  ContinuousStoryThread2,
  Engine2RuntimeState,
  EventPresentationLevel,
  NarrativePacingPhase,
  NarrativeStoryletArchetype2,
  StoryletDefinition2
} from '../types';
import { Phase1051ChildhoodEventDirector } from '../../engine/Phase1051ChildhoodEventDirector';
import { NarrativeEngine3, sanitizeThaiNarrativeText } from './NarrativeEngine3';
import { fillStoryNames } from './ThaiDialogue';
import { CausalHistoryEngine } from './CausalHistoryEngine';
import { DomainEventBus } from '../core/DomainEventBus';
import { NarrativeContentRegistry2 } from '../packs/InfiniteNarrativeContentPack';
import {
  appendNarrativeDiagnostic,
  buildDeepNarrativeContext,
  checkStoryResourceAllocation,
  computePlayerWorldStoryRole,
  ensureInfiniteNarrativeState,
  ensureWorldAftermathForResolvedMainStory,
  evaluatePersonalMainStory,
  evaluateStoryIntersections,
  findEligibleNarrativeCallback,
  processDueDelayedConsequences,
  recordNarrativeFact,
  recordSemanticPresentation,
  registerCallbackCandidate,
  scheduleDelayedConsequence,
  startStoryArcFromTemplate,
  tickDynamicQuestsMonthly,
  tickOpportunitiesMonthly,
  tickStoryArcsMonthly,
  tickWorldAftermathsMonthly,
  transitionStoryArcState
} from './InfiniteNarrativeSystems';
import {
  evaluateBlueprintEligibility,
  evaluateStoryletHardEligibility,
  realizeKnowledgeAwareNarrative,
  syncLifeChapters2
} from './NarrativeRealizationAndTools';

export const BUILTIN_STORYLETS_2: StoryletDefinition2[] = [
  {
    scenarioId: 'stl2_friend_study_scholarship',
    version: '1.0',
    worldScope: 'common',
    eraScope: 'ANY',
    minAgeMonths: 156,
    maxAgeMonths: 360,
    actorRoles: ['friend'],
    requiredFacts: ['HAS_LIVING_FRIEND'],
    forbiddenFacts: [],
    situationType: 'education_support',
    actorMotivations: ['ต้องการศึกษาต่อแต่มีข้อจำกัดด้านทุนทรัพย์'],
    conflictOrOpportunity: 'เพื่อนคนสนิทกำลังเตรียมสมัครทุนการศึกษาและขอคำปรึกษา',
    availableActionIntents: [
      {
        intentId: 'advise_scholarship',
        labelTh: 'ช่วยค้นข้อมูลทุนการศึกษาและแนะแนวการเตรียมตัว',
        actionDefinitionId: 'act_study',
        statChanges: { int: 2, mood: 4, fame: 2 },
        outcomeSummaryTh: 'คุณช่วยเพื่อนวางแผนสมัครทุนอย่างเป็นระบบจนเพิ่มโอกาสผ่านคัดเลือก',
        causalEffectType: 'FRIEND_EDUCATION_SUPPORTED'
      },
      {
        intentId: 'fund_partial',
        labelTh: 'แบ่งปันทุนทรัพย์เล็กน้อยช่วยค่าหนังสือและค่าสมัคร',
        actionDefinitionId: 'act_socialize',
        moneyCost: 80,
        statChanges: { mood: 6, fame: 3 },
        outcomeSummaryTh: 'ความช่วยเหลือของคุณทำให้เพื่อนมีกำลังใจและจดจำน้ำใจนี้ไว้อย่างลึกซึ้ง',
        causalEffectType: 'FRIEND_FINANCIALLY_SUPPORTED'
      }
    ],
    semanticFamily: 'peer_education_support',
    presentationLevel: 'OPPORTUNITY',
    cooldownMonths: 36,
    titleTemplateTh: 'คำปรึกษาเรื่องการศึกษาต่อของ {npcName}',
    descriptionTemplateTh:
      '{npcName} เล่าให้ {playerName} ฟังถึงแผนการเรียนต่อและข้อจำกัดด้านค่าใช้จ่ายที่กำลังเผชิญอยู่ในเมือง {cityName}'
  },
  {
    scenarioId: 'stl2_local_market_opportunity',
    version: '1.0',
    worldScope: 'common',
    eraScope: 'ANY',
    minAgeMonths: 204,
    maxAgeMonths: 720,
    actorRoles: ['guildmate', 'friend'],
    requiredFacts: ['MARKET_EXISTS'],
    forbiddenFacts: [],
    situationType: 'economic_shift',
    actorMotivations: ['ตอบสนองต่อความเปลี่ยนแปลงของราคาตลาดในเมือง'],
    conflictOrOpportunity: 'ความต้องการสินค้าในตลาดท้องถิ่นเปลี่ยนแปลงจนเกิดช่องทางค้าขายใหม่',
    availableActionIntents: [
      {
        intentId: 'analyze_supply',
        labelTh: 'วิเคราะห์ห่วงโซ่อุปทานและเจรจาแบ่งปันข้อมูลตลาด',
        actionDefinitionId: 'act_trade',
        statChanges: { int: 2, money: 90, mood: 3 },
        outcomeSummaryTh: 'การวิเคราะห์ข้อมูลตลาดที่แม่นยำสร้างผลตอบแทนและความน่าเชื่อถือเพิ่มขึ้น',
        causalEffectType: 'MARKET_OPPORTUNITY_CAPTURED'
      },
      {
        intentId: 'observe_cautiously',
        labelTh: 'เฝ้าสังเกตแนวโน้มราคาอย่างรอบคอบโดยไม่เสี่ยงลงทุน',
        actionDefinitionId: 'act_recover',
        statChanges: { sense: 2, stress: -3 },
        outcomeSummaryTh: 'คุณเก็บข้อมูลความผันผวนของตลาดไว้ใช้ตัดสินใจในอนาคตอย่างปลอดภัย',
        causalEffectType: 'MARKET_TREND_OBSERVED'
      }
    ],
    semanticFamily: 'settlement_market_shift',
    presentationLevel: 'OPPORTUNITY',
    cooldownMonths: 30,
    titleTemplateTh: 'ความเคลื่อนไหวในตลาดการค้าแห่ง {cityName}',
    descriptionTemplateTh:
      'สภาวะอุปสงค์และอุปทานใน {cityName} เปลี่ยนแปลงไปอย่างชัดเจน {npcName} จึงชวน {playerName} แลกเปลี่ยนมุมมองต่อโอกาสครั้งนี้'
  },
  {
    scenarioId: 'stl2_research_collab_invite',
    version: '1.0',
    worldScope: 'common',
    eraScope: 'ANY',
    minAgeMonths: 192,
    maxAgeMonths: 720,
    actorRoles: ['mentor', 'friend'],
    requiredFacts: ['HAS_RESEARCH_TECH'],
    forbiddenFacts: [],
    situationType: 'research_collaboration',
    actorMotivations: ['ผลักดันความก้าวหน้าทางวิชาการและเทคโนโลยี'],
    conflictOrOpportunity: 'โครงการวิจัยในชุมชนเปิดรับผู้ร่วมทดสอบสมมติฐาน',
    availableActionIntents: [
      {
        intentId: 'join_research',
        labelTh: 'ร่วมวิเคราะห์ข้อมูลและบันทึกผลการทดลอง',
        actionDefinitionId: 'act_research',
        statChanges: { int: 3, sense: 2, fame: 2 },
        outcomeSummaryTh: 'ความร่วมมือของคุณช่วยให้โครงการวิจัยคืบหน้าอย่างเป็นรูปธรรม',
        causalEffectType: 'RESEARCH_PROGRESS_CONTRIBUTED'
      },
      {
        intentId: 'review_notes',
        labelTh: 'ขอศึกษารายงานเบื้องต้นเพื่อนำความรู้ไปต่อยอดเอง',
        actionDefinitionId: 'act_study',
        statChanges: { int: 2, mood: 2 },
        outcomeSummaryTh: 'คุณได้มุมมองทางวิชาการใหม่ๆ กลับมาปรับใช้กับเส้นทางของตนเอง',
        causalEffectType: 'RESEARCH_KNOWLEDGE_LEARNED'
      }
    ],
    semanticFamily: 'research_project_collab',
    presentationLevel: 'PERSONAL_STORY',
    cooldownMonths: 36,
    titleTemplateTh: 'ข้อเสนอความร่วมมือทางวิจัยจาก {npcName}',
    descriptionTemplateTh:
      '{npcName} กำลังร่วมผลักดันโครงการพัฒนาความรู้ใน {cityName} และเห็นว่า {playerName} อาจมีมุมมองที่เป็นประโยชน์'
  }
];

/**
 * Intelligent Game Director 2.0, Event Arbitration, Procedural Scenario Composer,
 * Semantic Novelty Engine, Continuous Story Engine & Narrative Realizer
 * (Phase 11 Sections 28-36).
 */
export class GameDirector3 {
  private static customStorylets: StoryletDefinition2[] = [];

  public static registerStorylet(storylet: StoryletDefinition2): void {
    const idx = this.customStorylets.findIndex((s) => s.scenarioId === storylet.scenarioId);
    if (idx >= 0) this.customStorylets[idx] = storylet;
    else this.customStorylets.push(storylet);
  }

  public static getAllStorylets(): StoryletDefinition2[] {
    return [...BUILTIN_STORYLETS_2, ...this.customStorylets];
  }

  /**
   * Pure Thai Narrative Realizer (Section 36):
   * - Never mutates gameplay state
   * - Substitutes placeholders cleanly so zero raw `{placeholder}` leaks
   * - Strips any unintended CJK Han characters to guarantee clean Thai output
   */
  public static realizeThaiText(
    template: string,
    bindings: {
      playerName: string;
      npcName?: string;
      cityName: string;
      orgName?: string;
    }
  ): string {
    let text = template
      .replace(/\{playerName\}/g, bindings.playerName || 'ตัวละครของคุณ')
      .replace(/\{npcName\}/g, bindings.npcName || 'คนรู้จักในชุมชน')
      .replace(/\{cityName\}/g, bindings.cityName || 'เมืองหลัก')
      .replace(/\{orgName\}/g, bindings.orgName || 'สมาคมท้องถิ่น');
    // Clean any leftover template tokens or stray Han script characters
    text = text.replace(/\{[a-zA-Z0-9_]+\}/g, '').replace(/[\u4E00-\u9FFF]/g, '');
    return text.replace(/\s{2,}/g, ' ').trim();
  }

  /**
   * Multi-dimensional Semantic Novelty evaluation (Section 33).
   */
  public static evaluateSemanticNovelty(
    state: GameState,
    ev: GameEventDefinition,
    boundActorId?: string
  ): {
    signature: string;
    noveltyDimensions: string[];
    noveltyScore: number;
    blockedBySemanticCooldown: boolean;
  } {
    const sig = Phase1051ChildhoodEventDirector.computeSemanticSignature(ev);
    const cdCheck = Phase1051ChildhoodEventDirector.checkCooldownsAndRepetition(
      state,
      ev,
      boundActorId,
      ev.category === 'chain'
    );

    const dims: string[] = [];
    const history = state.storyMemory?.eventHistory || [];
    if (!history.includes(ev.id)) dims.push('NEW_SITUATION');
    const recentActors = new Set(
      (state.recentEventMemory || []).slice(0, 6).flatMap((m) => m.npcIds || [])
    );
    if (boundActorId && !recentActors.has(boundActorId)) dims.push('NEW_ACTOR');
    if (ev.category === 'chain') dims.push('NEW_STORY_DEVELOPMENT');
    if (cdCheck.allowed) dims.push('NEW_ACTION');

    return {
      signature: sig,
      noveltyDimensions: dims,
      noveltyScore: dims.length * 25,
      blockedBySemanticCooldown: !cdCheck.allowed
    };
  }

  /**
   * Central Event Arbitration Layer (Section 30):
   * Audits every candidate event before approval, enforces single active blocking popup,
   * childhood narrative protection, actor availability, and logs traceable diagnostics.
   */
  public static arbitratePlayerEventCandidate(
    state: GameState,
    e2: Engine2RuntimeState,
    candidate: GameEventDefinition,
    source: string,
    presentationLevel: EventPresentationLevel,
    boundNpc?: NPCEntity | null
  ): { approved: boolean; reason: string; semanticSignature: string } {
    const sig = Phase1051ChildhoodEventDirector.computeSemanticSignature(candidate);
    const isMandatory =
      presentationLevel === 'MANDATORY_MILESTONE' ||
      Phase1051ChildhoodEventDirector.isMandatoryEventId(candidate.id, candidate.category);

    const recordTrace = (decision: ArbitrationTraceEntry['decision'], reason: string) => {
      e2.arbitrationTraces.unshift({
        worldMonth: state.tick,
        candidateId: candidate.id,
        source,
        semanticSignature: sig,
        presentationLevel,
        decision,
        reason
      });
      if (e2.arbitrationTraces.length > 120) {
        e2.arbitrationTraces.length = 120;
      }
    };

    // 1. Single active blocking popup invariant
    if (state.pendingEvent !== null) {
      if (isMandatory) {
        recordTrace('DEFERRED_MANDATORY', 'ACTIVE_POPUP_BUSY_DEFER_MANDATORY');
      } else {
        recordTrace('REJECTED', 'ACTIVE_POPUP_ALREADY_OPEN');
      }
      return { approved: false, reason: 'ACTIVE_POPUP_ALREADY_OPEN', semanticSignature: sig };
    }

    // 2. Hard age eligibility & pre-age-12 supernatural protection
    const ageYears = Math.floor(state.character.ageMonths / 12);
    if (
      candidate.requirements?.minAgeYears !== undefined &&
      ageYears < candidate.requirements.minAgeYears
    ) {
      recordTrace('REJECTED', 'BELOW_MIN_AGE');
      return { approved: false, reason: 'BELOW_MIN_AGE', semanticSignature: sig };
    }
    if (
      candidate.requirements?.maxAgeYears !== undefined &&
      ageYears > candidate.requirements.maxAgeYears
    ) {
      recordTrace('REJECTED', 'ABOVE_MAX_AGE');
      return { approved: false, reason: 'ABOVE_MAX_AGE', semanticSignature: sig };
    }
    if (
      state.character.ageMonths < 144 &&
      !isMandatory &&
      (candidate.category === 'awakening' || candidate.category === 'dungeon')
    ) {
      recordTrace('REJECTED', 'PRE_AGE12_SUPERNATURAL_BLOCKED');
      return { approved: false, reason: 'PRE_AGE12_SUPERNATURAL_BLOCKED', semanticSignature: sig };
    }

    // 3. Actor availability check
    if (boundNpc && !boundNpc.alive) {
      recordTrace('REJECTED', 'ACTOR_DECEASED');
      return { approved: false, reason: 'ACTOR_DECEASED', semanticSignature: sig };
    }

    // 4. Mandatory milestones bypass optional decision budget
    if (isMandatory) {
      recordTrace('APPROVED', 'MANDATORY_MILESTONE_APPROVED');
      return { approved: true, reason: 'MANDATORY_MILESTONE_APPROVED', semanticSignature: sig };
    }

    // 5. Childhood & Optional Decision Budget + Semantic Cooldown check
    const budget = Phase1051ChildhoodEventDirector.evaluateChildhoodBudgetAndPacing(state);
    if (!budget.allowedForOptional) {
      recordTrace('REJECTED', budget.blockReason || 'DECISION_BUDGET_REACHED');
      return {
        approved: false,
        reason: budget.blockReason || 'DECISION_BUDGET_REACHED',
        semanticSignature: sig
      };
    }

    const novelty = this.evaluateSemanticNovelty(state, candidate, boundNpc?.id);
    if (novelty.blockedBySemanticCooldown) {
      recordTrace('REJECTED', 'SEMANTIC_OR_EXACT_COOLDOWN');
      return {
        approved: false,
        reason: 'SEMANTIC_OR_EXACT_COOLDOWN',
        semanticSignature: sig
      };
    }

    recordTrace('APPROVED', 'ARBITRATION_PASSED');
    return { approved: true, reason: 'ARBITRATION_PASSED', semanticSignature: sig };
  }

  /**
   * Procedural Scenario Composer (Section 32):
   * Composes a structured Storylet into a valid GameEventDefinition backed by real world facts
   * and living actors, then arbitrates it through the central Event Arbitration Layer.
   */
  public static tryComposeContextualStorylet(
    state: GameState,
    e2: Engine2RuntimeState,
    rng: SeededRNG,
    maxOptional?: number
  ): ActiveEventInstance | null {
    if (state.pendingEvent !== null) return null;
    // Childhood (<12y) is strictly protected by Hotfix 10.5.1 Childhood Catalog & Budget
    if (state.character.ageMonths < 144) return null;

    // Mysteries use the same optional decision slot, never a separate timer or overlay.
    const investigation = this.tryOfferMystery(state, e2);
    if (investigation) return investigation;

    // Phase 11.2: Primary Infinite Narrative Framework Composer (180 Storylets + Custom Packs)
    const infiniteComposed = this.composeInfiniteStorylet(state, e2, rng, { maxOptional });
    if (infiniteComposed) return infiniteComposed;

    const storylets = this.getAllStorylets();
    const eligible: Array<{ storylet: StoryletDefinition2; actor: NPCEntity | null }> = [];

    for (const stl of storylets) {
      if (stl.worldScope !== 'common' && stl.worldScope !== state.character.world) continue;
      if (
        state.character.world === 'hunter' &&
        stl.eraScope === 'PRE_FIRST_GATE' &&
        state.world.firstGateOpened
      ) {
        continue;
      }
      if (
        state.character.world === 'hunter' &&
        stl.eraScope === 'POST_FIRST_GATE' &&
        !state.world.firstGateOpened
      ) {
        continue;
      }
      if (state.character.ageMonths < stl.minAgeMonths || state.character.ageMonths > stl.maxAgeMonths) {
        continue;
      }
      const lastMonth = e2.storyletLastTriggeredMonth[stl.scenarioId];
      if (lastMonth !== undefined && state.tick - lastMonth < stl.cooldownMonths) {
        continue;
      }

      if (!this.satisfiesRequiredFacts(state, e2, stl.requiredFacts)) continue;
      if (stl.forbiddenFacts.some((f) => Boolean(state.storyFlags[f]))) continue;

      const actor =
        stl.actorRoles.length > 0
          ? state.npcs.find((n) => n.alive && n.knownToPlayer && stl.actorRoles.includes(n.role)) ||
            state.npcs.find((n) => n.alive && stl.actorRoles.includes(n.role)) ||
            null
          : null;
      if (stl.actorRoles.length > 0 && !actor) continue;

      eligible.push({ storylet: stl, actor });
    }

    if (eligible.length === 0) return null;

    const picked = rng.pick(eligible);
    const { storylet, actor } = picked;
    const cityName = actor?.location || state.world.primaryCityName || 'เมืองหลวง';

    const title = this.realizeThaiText(storylet.titleTemplateTh, {
      playerName: state.character.name,
      npcName: actor?.name,
      cityName
    });
    const desc = this.realizeThaiText(storylet.descriptionTemplateTh, {
      playerName: state.character.name,
      npcName: actor?.name,
      cityName
    });

    const synthesizedDef: GameEventDefinition = {
      id: `storylet::${storylet.scenarioId}`,
      title,
      world: storylet.worldScope,
      category: storylet.presentationLevel === 'PERSONAL_STORY' ? 'chain' : 'random_life',
      descriptionTemplate: desc,
      requirements: {
        minAgeYears: Math.floor(storylet.minAgeMonths / 12),
        maxAgeYears: Math.floor(storylet.maxAgeMonths / 12)
      },
      weight: 4,
      cooldownMonths: storylet.cooldownMonths,
      choices: storylet.availableActionIntents.map((intent) => ({
        id: `${storylet.scenarioId}_${intent.intentId}`,
        text: intent.labelTh,
        difficulty: 0,
        shortTermPreview: `การกระทำตามสถานการณ์: ${storylet.conflictOrOpportunity}`,
        longTermPreview: 'บันทึกผลลัพธ์ลงประวัติเหตุและผลของโลก',
        requirements: intent.moneyCost ? { minMoney: intent.moneyCost } : undefined,
        successOutcome: {
          statChanges: {
            ...intent.statChanges,
            ...(intent.moneyCost ? { money: (intent.statChanges.money || 0) - intent.moneyCost } : {})
          },
          setFlags: [`stl2_done::${storylet.scenarioId}`],
          narrativeText: intent.outcomeSummaryTh
        }
      }))
    };

    const arbitration = this.arbitratePlayerEventCandidate(
      state,
      e2,
      synthesizedDef,
      'ProceduralScenarioComposer',
      storylet.presentationLevel,
      actor
    );
    if (!arbitration.approved) return null;

    e2.storyletLastTriggeredMonth[storylet.scenarioId] = state.tick;
    return Phase1051ChildhoodEventDirector.instantiateWithIdempotency(
      state,
      synthesizedDef,
      'OPTIONAL',
      `สถานการณ์ตามบริบทโลกจริง: ${storylet.conflictOrOpportunity}`,
      actor ? { primary: actor.id } : undefined,
      actor?.id
    );
  }

  private static satisfiesRequiredFacts(
    state: GameState,
    e2: Engine2RuntimeState,
    requiredFacts: string[]
  ): boolean {
    for (const fact of requiredFacts) {
      if (fact === 'HAS_LIVING_FRIEND') {
        if (!state.npcs.some((n) => n.alive && n.role === 'friend')) return false;
      } else if (fact === 'MARKET_EXISTS') {
        if (Object.keys(e2.multiScaleWorld.marketsBySettlementId).length === 0) return false;
      } else if (fact === 'HAS_RESEARCH_TECH') {
        if (
          !Object.values(e2.multiScaleWorld.technologiesById).some(
            (t) => t.status === 'RESEARCHING'
          )
        ) {
          return false;
        }
      } else if (!state.storyFlags[fact]) {
        return false;
      }
    }
    return true;
  }

  /**
   * Continuous Story Engine & Autonomous Dynamic Main Story (Sections 34-35):
   * Advances active world/regional/personal story threads from actual world conditions
   * and NPC actions — NEVER stalls waiting for the player and NEVER loops the same stage.
   */
  public static advanceContinuousStoriesAndMainStoryAutonomy(
    state: GameState,
    e2: Engine2RuntimeState
  ): { advancedThreads: number; resolvedMainStoryAutonomously: boolean } {
    const worldId = state.worldId || state.world.worldId || 'world_main';
    let advancedThreads = 0;
    let resolvedMainStoryAutonomously = false;

    // Ensure the Dynamic Main Story thread exists (Isekai: สงครามแห่งมงกุฎผลึก, Hunter: ยุคแห่งรอยแยก)
    const mainThreadId =
      state.character.world === 'isekai'
        ? 'main_story_isekai_crystal_crown'
        : 'main_story_hunter_rift_era';

    let mainThread = e2.continuousStories.find((t) => t.threadId === mainThreadId);
    if (!mainThread) {
      mainThread = {
        threadId: mainThreadId,
        scope: 'WORLD',
        titleTh:
          state.character.world === 'isekai'
            ? 'สงครามแห่งมงกุฎผลึก'
            : 'ยุคแห่งรอยแยก',
        originRecordIds: [`genesis_${worldId}`],
        participantIds: (state.world.factions || []).map((f) => f.id).slice(0, 4),
        goals: [
          state.character.world === 'isekai'
            ? 'รักษาดุลอำนาจและคลี่คลายวิกฤตมงกุฎผลึก'
            : 'รับมือคลื่นรอยแยกมิติและสร้างเสถียรภาพยุคเกต'
        ],
        currentSituation: 'แรงตึงเครียดระหว่างขั้วอำนาจกำลังก่อตัวตามสภาพโลกจริง',
        currentStage: 1,
        completedStages: [],
        unresolvedIssues: ['ดุลอำนาจและทรัพยากรของภูมิภาคยังไม่มั่นคง'],
        status: 'ACTIVE',
        lastAdvancedMonth: state.tick,
        nextEligibleMonth: state.character.world === 'hunter' ? Math.max(156, state.tick + 12) : state.tick + 24,
        playerRole: 'UNAWARE'
      };
      e2.continuousStories.push(mainThread);
    }

    // Determine genuine player role from state while ACTIVE (never retroactively rewrite RESOLVED history!)
    if (mainThread.status === 'ACTIVE') {
      if (state.character.ageMonths < 144) {
        mainThread.playerRole = 'UNAWARE';
      } else if (state.character.stats.fame >= 80 && state.character.awakened) {
        mainThread.playerRole = 'LEADER';
      } else if (state.character.awakened && (state.storyFlags['joined_main_story'] || state.character.stats.fame >= 40)) {
        mainThread.playerRole = 'CONTRIBUTOR';
      } else if (state.world.firstGateOpened || state.character.world === 'isekai') {
        mainThread.playerRole = 'CIVILIAN';
      } else {
        mainThread.playerRole = 'OBSERVER';
      }
    }

    for (const thread of e2.continuousStories) {
      if (thread.status !== 'ACTIVE') continue;
      if (state.tick < thread.nextEligibleMonth) continue;

      // Hunter Main Story only advances after First Gate opens
      if (
        thread.threadId === 'main_story_hunter_rift_era' &&
        !state.world.firstGateOpened
      ) {
        continue;
      }

      // Guard against stage looping: never re-run a completed stage
      if (thread.completedStages.includes(thread.currentStage)) {
        thread.currentStage += 1;
      }

      const stageDone = thread.currentStage;
      thread.completedStages.push(stageDone);
      thread.lastAdvancedMonth = state.tick;
      thread.nextEligibleMonth = state.tick + 24;
      advancedThreads += 1;

      const autonomousActorIds = thread.participantIds.length > 0 ? thread.participantIds : [worldId];

      if (stageDone >= 4) {
        thread.status = 'RESOLVED';
        thread.unresolvedIssues = [];
        thread.currentSituation =
          thread.playerRole === 'UNAWARE' || thread.playerRole === 'CIVILIAN' || thread.playerRole === 'OBSERVER'
            ? 'องค์กรและบุคคลสำคัญในโลกได้ร่วมกันคลี่คลายเหตุการณ์จนเข้าสู่ยุคฟื้นฟูใหม่แล้ว'
            : 'วิกฤตหลักคลี่คลายลงและทิ้งมรดกทางประวัติศาสตร์ไว้แก่ยุคสมัยถัดไป';
        if (thread.threadId === mainThreadId) {
          resolvedMainStoryAutonomously =
            thread.playerRole === 'UNAWARE' ||
            thread.playerRole === 'CIVILIAN' ||
            thread.playerRole === 'OBSERVER';
        }
        const cRec = CausalHistoryEngine.recordConsequence(e2, {
          worldId,
          worldMonth: state.tick,
          actorIds: autonomousActorIds,
          affectedEntityIds: [worldId, thread.threadId],
          sourceActionId: `story_resolve_${thread.threadId}_${state.tick}`,
          parentRecordIds: thread.originRecordIds,
          effectType: 'STORY_THREAD_RESOLVED',
          beforeValues: { stage: stageDone, status: 'ACTIVE' },
          afterValues: { stage: stageDone, status: 'RESOLVED', playerRole: thread.playerRole },
          causalRelationship: 'DIRECT_CAUSE',
          summaryTh: `สายเรื่อง "${thread.titleTh}" ได้รับการคลี่คลายโดยพลวัตของโลก (บทบาทผู้เล่น: ${thread.playerRole})`
        });
        DomainEventBus.publish(e2.eventBus, {
          eventType: 'ConflictResolved',
          causalOriginId: cRec.recordId,
          worldMonth: state.tick,
          affectedEntityIds: [worldId, thread.threadId],
          payload: { threadId: thread.threadId, playerRole: thread.playerRole }
        });
      } else {
        thread.currentStage = stageDone + 1;
        thread.currentSituation = `สายเรื่องดำเนินเข้าสู่ช่วงที่ ${thread.currentStage}/4 ตามความเคลื่อนไหวของฝ่ายต่างๆ ในโลก`;
        DomainEventBus.publish(e2.eventBus, {
          eventType: 'StoryThreadAdvanced',
          causalOriginId: `story_stage_${thread.threadId}_${stageDone}`,
          worldMonth: state.tick,
          affectedEntityIds: [thread.threadId, ...autonomousActorIds],
          payload: { threadId: thread.threadId, completedStage: stageDone, nextStage: thread.currentStage }
        });
      }
    }

    return { advancedThreads, resolvedMainStoryAutonomously };
  }

  /**
   * Phase 11.1 Meaningful NPC Initiative Arbitration (Section 28, TEST 27):
   * Routes pending NPC social initiatives through the Single Authoritative Event Director.
   * Strictly preserves Childhood Protection (<12y never inflates popups) and single active popup cap.
   */
  public static arbitrateNpcInitiatives(
    state: GameState,
    e2: Engine2RuntimeState
  ): ActiveEventInstance | null {
    if (state.pendingEvent !== null) return null;
    // Strict Childhood Protection: never add optional initiative popups before age 12
    if (state.character.ageMonths < 144) return null;
    if (!e2.npcInitiatives || e2.npcInitiatives.length === 0) return null;

    const player = state.character.characterId || state.activeCharacterId || 'player_gen_1';
    const pendingInit = e2.npcInitiatives.find((init) =>
      init.status === 'PROPOSED' && init.targetActorId === player && init.expiryWorldMonth > state.tick);
    if (!pendingInit) return null;

    const proposer = state.npcs.find((n) => n.id === pendingInit.proposerNpcId && n.alive);
    if (!proposer) {
      pendingInit.status = 'EXPIRED';
      return null;
    }

    const synthesizedDef: GameEventDefinition = {
      id: pendingInit.initiativeId,
      title: `ข้อเสนอจาก ${proposer.name}`,
      world: state.character.world,
      category: 'relationship',
      descriptionTemplate: pendingInit.objectiveTh,
      requirements: {
        minAgeYears: 12,
        maxAgeYears: 100
      },
      weight: 4,
      cooldownMonths: 6,
      choices: [
        {
          id: `${pendingInit.initiativeId}_accept`,
          text: 'ตอบรับข้อเสนอและร่วมมือกัน',
          difficulty: 0,
          shortTermPreview:
            pendingInit.requiredMoney > 0
              ? `ใช้เงิน ${pendingInit.requiredMoney} และสร้างข้อตกลงร่วมกับ ${proposer.name}`
              : `ตอบรับคำชวนและสร้างความสัมพันธ์ที่ดีขึ้นกับ ${proposer.name}`,
          longTermPreview: 'บันทึกข้อตกลงและความทรงจำร่วมในระบบชีวิตจริงของ NPC',
          requirements: pendingInit.requiredMoney > 0 ? { minMoney: pendingInit.requiredMoney } : undefined,
          successOutcome: {
            statChanges: {
              ...(pendingInit.requiredMoney > 0 ? { money: -pendingInit.requiredMoney } : {}),
              mood: 4,
              fame: 1
            },
            narrativeText: `คุณตอบรับข้อเสนอของ ${proposer.name} และเริ่มต้นวางแผนร่วมกัน`
          }
        },
        {
          id: `${pendingInit.initiativeId}_reject`,
          text: 'ขอปฏิเสธอย่างสุภาพในครั้งนี้',
          difficulty: 0,
          shortTermPreview: `${proposer.name} จะเคารพการตัดสินใจของคุณและปรับแผนไปดำเนินการทางอื่นแทน`,
          longTermPreview: 'ไม่เกิดข้อตกลงผูกพัน และ NPC จะปรับแผนสำรองด้วยตนเอง',
          successOutcome: {
            statChanges: {},
            narrativeText: `คุณปฏิเสธอย่างสุภาพ และ ${proposer.name} ก็เข้าใจดีพร้อมวางแผนสำรองด้วยตนเอง`
          }
        }
      ]
    };

    const arbitration = this.arbitratePlayerEventCandidate(
      state,
      e2,
      synthesizedDef,
      'NpcInitiativeSystem',
      'OPPORTUNITY',
      proposer
    );
    if (!arbitration.approved) return null;

    pendingInit.status = 'PRESENTED';
    return Phase1051ChildhoodEventDirector.instantiateWithIdempotency(
      state,
      synthesizedDef,
      'OPTIONAL',
      `ข้อเสนอจากความต้องการและแผนชีวิตจริงของ ${proposer.name}`,
      { primary: proposer.id },
      proposer.id
    );
  }

  // =========================================================================
  // PHASE 11.2 — 6-LEVEL SEMANTIC NOVELTY ENGINE (Section 33, TEST 31 & 32)
  // =========================================================================
  public static evaluateSixLevelSemanticNovelty(
    state: GameState,
    e2: Engine2RuntimeState,
    storylet: NarrativeStoryletArchetype2,
    boundActorIds: string[]
  ): {
    allowed: boolean;
    blockedReason?: string;
    noveltyScore: number;
    checkedLevels: string[];
  } {
    const nar = ensureInfiniteNarrativeState(state, e2);
    const checkedLevels = [
      'EXACT_ID',
      'SEMANTIC_FAMILY',
      'ACTION_INTENT',
      'OUTCOME_STRUCTURE',
      'ACTOR_CONTEXT_PAIR',
      'STORY_FUNCTION'
    ];

    const history = nar.semanticHistory;
    const now = state.tick;
    const cd = storylet.cooldownPolicy;

    // Level 1: Exact Storylet ID Cooldown
    const lastExact = history.find((h) => h.storyletId === storylet.storyletId);
    if (lastExact && now - lastExact.worldMonth < cd.exactMonths) {
      return {
        allowed: false,
        blockedReason: `LEVEL1_EXACT_ID_COOLDOWN:${storylet.storyletId}`,
        noveltyScore: 0,
        checkedLevels
      };
    }

    // Level 2: Semantic Family Cooldown (changing NPC name CANNOT bypass this! TEST 31 & 32)
    const lastFamily = history.find((h) => h.semanticFamilyId === storylet.semanticFamilyId);
    if (lastFamily && now - lastFamily.worldMonth < cd.semanticMonths) {
      return {
        allowed: false,
        blockedReason: `LEVEL2_SEMANTIC_FAMILY_COOLDOWN:${storylet.semanticFamilyId}`,
        noveltyScore: 10,
        checkedLevels
      };
    }

    // Level 3: Action Intent Cooldown (recent 6 months same intent)
    const recentIntent = history.find(
      (h) => h.scenarioIntent === storylet.scenarioIntent && now - h.worldMonth < 6
    );
    if (recentIntent) {
      return {
        allowed: false,
        blockedReason: `LEVEL3_ACTION_INTENT_COOLDOWN:${storylet.scenarioIntent}`,
        noveltyScore: 25,
        checkedLevels
      };
    }

    // Level 4: Outcome Structure Saturation (avoid 2 identical outcome structures within 4 months)
    const outcomeSig = `${storylet.opportunityType}::${storylet.presentationPolicy.channel}`;
    const recentOutcome = history.find(
      (h) => h.outcomeStructure === outcomeSig && now - h.worldMonth < 4
    );
    if (recentOutcome) {
      return {
        allowed: false,
        blockedReason: `LEVEL4_OUTCOME_STRUCTURE_COOLDOWN:${outcomeSig}`,
        noveltyScore: 40,
        checkedLevels
      };
    }

    // Level 5: Actor Context Pair Cooldown (same primary NPC + same story function within actorPairMonths)
    const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
    const primaryNpcId = boundActorIds.find((id) => id !== playerId);
    if (primaryNpcId) {
      const recentPair = history.find(
        (h) =>
          h.actorIds.includes(primaryNpcId) &&
          h.storyFunction === storylet.storyFunction &&
          now - h.worldMonth < cd.actorPairMonths
      );
      if (recentPair) {
        return {
          allowed: false,
          blockedReason: `LEVEL5_ACTOR_PAIR_COOLDOWN:${primaryNpcId}`,
          noveltyScore: 55,
          checkedLevels
        };
      }
    }

    // Level 6: Story Function Rhythm (avoid back-to-back identical story function within 3 months)
    const recentFunc = history.find(
      (h) => h.storyFunction === storylet.storyFunction && now - h.worldMonth < 3
    );
    if (recentFunc) {
      return {
        allowed: false,
        blockedReason: `LEVEL6_STORY_FUNCTION_COOLDOWN:${storylet.storyFunction}`,
        noveltyScore: 70,
        checkedLevels
      };
    }

    return {
      allowed: true,
      noveltyScore: 100,
      checkedLevels
    };
  }

  // =========================================================================
  // PHASE 11.2 — INFINITE STORYLET COMPOSER (Layers 2, 3, 5, 6)
  // =========================================================================
  public static tryOfferMystery(state: GameState, e2: Engine2RuntimeState): ActiveEventInstance | null {
    if (state.pendingEvent || state.lastOutcomeBanner || state.phase104?.activeMilestonePresentation ||
        state.phase104?.pendingMilestoneQueue?.length || !state.character.alive || state.status !== 'PLAYING') return null;
    const mysteries = e2.narrative3?.mysteries ?? [];
    if (mysteries.some(m => m.lastOfferedMonth !== undefined && state.tick - m.lastOfferedMonth < 12)) return null;
    const visible = NarrativeEngine3.getPlayerVisibleMysteriesReadOnly(state);
    const due = (id: string) => {
      const m = mysteries.find(x => x.mysteryId === id)!;
      return m.lastOfferedMonth ?? m.startedWorldMonth;
    };
    const current = visible.filter(m => m.status === 'ACTIVE' && state.tick - m.startedWorldMonth >= 6)
      .sort((a, b) => due(a.mysteryId) - due(b.mysteryId))[0];
    if (!current) return null;
    const mystery = mysteries.find(m => m.mysteryId === current.mysteryId)!;
    const ready = current.discoveredCount >= 2;
    const event: GameEventDefinition = {
      id: `mys3::${current.mysteryId}::${state.tick}`,
      world: state.character.world,
      category: 'chain',
      title: current.titleTh,
      requirements: { minAgeYears: 13 },
      descriptionTemplate: [current.premiseTh, ...current.discoveredClues.map(c => c.detailTh)].join('\n\n'),
      weight: 1,
      cooldownMonths: 12,
      choices: [
        {
          id: ready ? 'mys_solve' : 'mys_investigate',
          text: ready ? 'นำเบาะแสมาเทียบกันเพื่อหาคำตอบ' : 'ตามหาเบาะแสเพิ่มเติม',
          difficulty: 0,
          shortTermPreview: ready ? 'ตรวจสอบข้อสรุปจากหลักฐานที่มี' : 'บันทึกข้อมูลใหม่หนึ่งชิ้น',
          longTermPreview: ready ? 'ย้ายเรื่องนี้ไปยังเรื่องราวที่สิ้นสุดแล้ว' : 'ใช้เบาะแสอย่างน้อยสองชิ้นเพื่อคลี่คลายปริศนา',
          successOutcome: { narrativeText: ready ? 'คุณทบทวนหลักฐานที่รวบรวมไว้' : 'คุณพบเบาะแสใหม่' }
        },
        {
          shortTermPreview: 'เก็บหลักฐานเดิมไว้ทั้งหมด',
          longTermPreview: 'เรื่องนี้จะยังอยู่ในบันทึกเหตุการณ์ที่ยังไม่คลี่คลาย',
          id: 'mys_later', text: 'จดเรื่องนี้ไว้ก่อน', difficulty: 0,
          successOutcome: { narrativeText: 'คุณเก็บบันทึกไว้ เผื่อมีโอกาสกลับมาตรวจสอบอีกครั้ง' }
        }
      ]
    };
    if (!this.arbitratePlayerEventCandidate(state, e2, event, 'NarrativeEngine3', 'PERSONAL_STORY').approved) return null;
    mystery.lastOfferedMonth = state.tick;
    return Phase1051ChildhoodEventDirector.instantiateWithIdempotency(
      state, event, 'OPTIONAL', 'ติดตามปริศนาจากบันทึกชีวิต'
    );
  }

  public static composeInfiniteStorylet(
    state: GameState,
    e2: Engine2RuntimeState,
    rng: SeededRNG,
    options?: {
      maxOptional?: number;
      forceStoryletId?: string;
      bypassBudget?: boolean;
      allowChildhoodInTest?: boolean;
    }
  ): ActiveEventInstance | null {
    if (state.pendingEvent !== null) return null;
    if (state.character.ageMonths < 144 && !options?.allowChildhoodInTest) {
      return null;
    }

    const nar = ensureInfiniteNarrativeState(state, e2);
    const ctx = buildDeepNarrativeContext(state, e2);
    let allStorylets: NarrativeStoryletArchetype2[];
    if (options?.forceStoryletId) {
      const one = NarrativeContentRegistry2.getStoryletById(options.forceStoryletId);
      allStorylets = one ? [one] : [];
    } else {
      const cursor = Number.isSafeInteger(nar.popupCursor) && nar.popupCursor! >= 0 ? nar.popupCursor! : (state.seed >>> 0);
      const window = NarrativeContentRegistry2.getPopupWindow(ctx.worldType, ctx.player.ageMonths,
        ctx.firstGateOpened, cursor, options?.maxOptional ?? 18);
      nar.popupCursor = window.next;
      allStorylets = window.items;
    }

    const rejectedReasonsList: string[] = [];
    const candidates: Array<{
      storylet: NarrativeStoryletArchetype2;
      boundActorIds: string[];
      feasibleBlueprints: NonNullable<ReturnType<typeof NarrativeContentRegistry2.getBlueprintById>>[];
      priorityScore: number;
    }> = [];

    const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';

    for (const stl of allStorylets) {
      // First-day news must not replay years later or for the next generation.
      if (stl.scenarioIntent === 'SHOCK_OF_CHANGE' && stl.storyletId.startsWith('stl12_hnt_') &&
          (state.tick - (state.worldMilestones?.firstGateOpenedWorldMonth ?? 144) > 1 ||
           (state.generationNumber || 1) > 1)) continue;

      // 1. Hard Eligibility (world, era, age, required/forbidden facts, living actors)
      const elig = evaluateStoryletHardEligibility(stl, ctx);
      if (!elig.eligible) {
        if (rejectedReasonsList.length < 12) rejectedReasonsList.push(elig.reasons[0] || 'INELIGIBLE');
        continue;
      }

      // 2. 6-Level Semantic Novelty Filter
      const novelty = this.evaluateSixLevelSemanticNovelty(state, e2, stl, elig.boundActorIds);
      if (!novelty.allowed) {
        if (rejectedReasonsList.length < 12) rejectedReasonsList.push(novelty.blockedReason || 'SEMANTIC_NOVELTY');
        continue;
      }

      const repeat = NarrativeEngine3.checkAntiRepetition3(state, e2, stl, elig.boundActorIds);
      if (!repeat.allowed) {
        if (rejectedReasonsList.length < 12) rejectedReasonsList.push(repeat.reason || 'NARRATIVE_COOLDOWN');
        continue;
      }

      // 3. Blueprint Feasibility (NEVER offer unaffordable/unskilled choices or generic special choices)
      const hasBoundNpc = elig.boundActorIds.some((id) => id !== playerId);
      const feasibleBps = stl.actionBlueprintIds
        .map((bpId) => NarrativeContentRegistry2.getBlueprintById(bpId))
        .filter((bp): bp is NonNullable<typeof bp> => {
          if (!bp) return false;
          return evaluateBlueprintEligibility(bp, ctx, hasBoundNpc).feasible;
        });

      if (feasibleBps.length === 0) {
        if (rejectedReasonsList.length < 12) rejectedReasonsList.push('NO_FEASIBLE_BLUEPRINTS');
        continue;
      }

      // 4. Resource Conflict Guard (at least 1 non-conflicting action)
      const npcIdsNeeded = elig.boundActorIds.filter((id) => id !== playerId);
      const usable = feasibleBps.filter((bp) => {
        const resCheck = checkStoryResourceAllocation(state, e2, {
          moneyNeeded: bp.resourceCost.money || 0,
          npcIdsNeeded
        });
        return resCheck.allowed;
      });
      // A Phase 12 decision needs a real alternative, including after resource filtering.
      if (!usable.length || (stl.storyletId.startsWith('stl12_') && usable.length < 2)) {
        if (rejectedReasonsList.length < 12) rejectedReasonsList.push('RESOURCE_CONFLICT');
        continue;
      }

      // One ranking pass after all hard eligibility and resource checks.
      const score = NarrativeEngine3.scoreStorylet3(state, e2, stl, elig.boundActorIds);
      candidates.push({
        storylet: stl,
        boundActorIds: elig.boundActorIds,
        feasibleBlueprints: usable,
        priorityScore: score.totalScore
      });
    }

    // Empty Pool Safety (TEST 33): return null cleanly, NEVER recycle exhausted/ineligible events!
    if (candidates.length === 0) {
      appendNarrativeDiagnostic(state, e2, {
        domainEventId: `inf_empty_${state.tick}`,
        originAction: 'InfiniteNarrativeComposer',
        worldMonth: state.tick,
        characterAgeMonths: state.character.ageMonths,
        scenarioFamily: 'NONE',
        candidateSources: ['NarrativeContentRegistry2'],
        boundActorIds: [playerId],
        eligibilityResult: 'REJECTED',
        eligibilityReasons: rejectedReasonsList.length > 0 ? rejectedReasonsList : ['NO_ELIGIBLE_CANDIDATES'],
        knowledgeVisibility: 'VISIBLE',
        noveltyResult: 'NOVEL',
        cooldownResult: 'CLEAR',
        decisionBudgetStatus: 'WITHIN_BUDGET',
        arbitrationResult: 'REJECTED',
        presentationChannel: 'NONE',
        followUpIds: []
      });
      return null;
    }

    // Pick top-scoring candidate with deterministic seeded variety among top 4
    candidates.sort((a, b) => b.priorityScore - a.priorityScore);
    const topBand = candidates.slice(0, Math.min(4, candidates.length));
    const chosen = rng.pick(topBand);
    const { storylet, boundActorIds, feasibleBlueprints } = chosen;

    const primaryNpcId = boundActorIds.find((id) => id !== playerId);
    const boundNpc = primaryNpcId
      ? state.npcs.find((n) => n.id === primaryNpcId && n.alive) || null
      : null;

    const callback = findEligibleNarrativeCallback(state, e2, boundActorIds);
    const settlementName = boundNpc?.location || state.world.primaryCityName || 'เมืองหลัก';
    const realized = realizeKnowledgeAwareNarrative({
      state,
      e2,
      storylet,
      playerName: state.character.name,
      ageMonths: state.character.ageMonths,
      settlementName,
      boundNpc,
      relationshipScore: boundNpc?.affection,
      sharedMemoryCount: boundNpc?.relationshipMemories?.length || 0,
      callbackReferenceTh: callback?.summaryTh,
      hasUncertainNpcReason: Boolean(boundNpc && boundNpc.trust < 40)
    });

    nar.nextSequence = (nar.nextSequence || 0) + 1;
    const eventId = `inf_stl::${storylet.storyletId}::${nar.nextSequence}`;
    const validBlueprints = feasibleBlueprints.slice(0, 4);

    const synthesizedDef: GameEventDefinition = {
      id: eventId,
      title: realized.titleTh,
      world: storylet.worldScope,
      category: storylet.arcTemplateId ? 'chain' : 'random_life',
      descriptionTemplate: realized.bodyTh,
      requirements: {
        minAgeYears: Math.floor(storylet.ageScope.minAgeMonths / 12),
        maxAgeYears: Math.floor(storylet.ageScope.maxAgeMonths / 12)
      },
      weight: 5,
      cooldownMonths: storylet.cooldownPolicy.exactMonths,
      choices: validBlueprints.map((bp) => ({
        id: `bp::${bp.blueprintId}`,
        text: bp.labelTh,
        difficulty: 0,
        shortTermPreview: bp.descriptionTh,
        longTermPreview: storylet.arcTemplateId && storylet.storyletId.startsWith('stl12_')
          ? bp.intent === 'DELAY' ? 'พักเรื่องนี้ไว้ก่อน'
            : ['DECLINE', 'WITHDRAW'].includes(bp.intent) ? 'ถอยออกจากเรื่องนี้'
            : 'เดินหน้าต่อในเรื่อง “' + realized.titleTh + '”'
          : 'การตัดสินใจครั้งนี้จะเป็นส่วนหนึ่งของประวัติชีวิต',
        requirements: bp.resourceCost.money ? { minMoney: bp.resourceCost.money } : undefined,
        successOutcome: {
          statChanges: {
            ...(bp.resourceCost.money || bp.expectedEffectDomain === 'economy'
              ? { money: (bp.expectedEffectDomain === 'economy' ? 40 : 0) - (bp.resourceCost.money || 0) }
              : {}),
            ...(bp.resourceCost.hp ? { hp: -bp.resourceCost.hp } : {}),
            ...(bp.expectedEffectDomain === 'knowledge' || bp.expectedEffectDomain === 'research' ? { int: 1, sense: 1 } : {}),
            ...(bp.expectedEffectDomain === 'relationship' || bp.expectedEffectDomain === 'community' ? { mood: 2, fame: 1 } : {}),
            ...(bp.expectedEffectDomain === 'combat' || bp.expectedEffectDomain === 'power' ? { str: 1, fame: 2 } : {}),
            ...(bp.intent === 'withdraw' || bp.intent === 'defer' || bp.intent === 'recover' ? { stress: -2 } : {})
          },
          setFlags: [`inf_stl_done::${storylet.storyletId}`],
          narrativeText: `คุณเลือก "${bp.labelTh}" — ${bp.descriptionTh}`
        }
      }))
    };

    if (!options?.bypassBudget) {
      const presLevel: EventPresentationLevel = storylet.arcTemplateId
        ? 'PERSONAL_STORY'
        : storylet.presentationPolicy.priorityTier === 'P1_MANDATORY_MILESTONE'
        ? 'MANDATORY_MILESTONE'
        : 'OPPORTUNITY';

      const arbitration = this.arbitratePlayerEventCandidate(
        state,
        e2,
        synthesizedDef,
        'InfiniteNarrativeComposer',
        presLevel,
        boundNpc
      );
      if (!arbitration.approved) {
        appendNarrativeDiagnostic(state, e2, {
          domainEventId: eventId,
          originAction: 'InfiniteNarrativeComposer',
          worldMonth: state.tick,
          characterAgeMonths: state.character.ageMonths,
          scenarioFamily: storylet.semanticFamilyId,
          storyletId: storylet.storyletId,
          candidateSources: ['NarrativeContentRegistry2'],
          boundActorIds,
          eligibilityResult: 'ELIGIBLE',
          eligibilityReasons: [arbitration.reason],
          knowledgeVisibility: realized.knowledgeVisibility,
          noveltyResult: 'NOVEL',
          cooldownResult: arbitration.reason.includes('COOLDOWN') ? 'COOLDOWN_ACTIVE' : 'CLEAR',
          decisionBudgetStatus: arbitration.reason.includes('BUDGET') ? 'BUDGET_EXHAUSTED' : 'WITHIN_BUDGET',
          arbitrationResult: 'REJECTED',
          presentationChannel: 'NONE',
          followUpIds: storylet.followUpRuleIds
        });
        return null;
      }
    }

    if (callback) {
      callback.triggeredWorldMonth = state.tick;
      callback.presentedChannel = 'CHOICE_POPUP';
    }

    NarrativeEngine3.recordStoryletPresented3(state, e2, storylet, boundActorIds);
    if (realized.dialogueOpening && e2.narrative3) {
      const previous = e2.narrative3.recentDialogueOpenings ?? [];
      e2.narrative3.recentDialogueOpenings = [
        realized.dialogueOpening, ...previous.filter(line => line !== realized.dialogueOpening)
      ].slice(0, 8);
    }
    e2.storyletLastTriggeredMonth[storylet.storyletId] = state.tick;
    recordSemanticPresentation(state, e2, {
      storyletId: storylet.storyletId,
      semanticFamilyId: storylet.semanticFamilyId,
      scenarioIntent: storylet.scenarioIntent,
      storyFunction: storylet.storyFunction,
      actorIds: boundActorIds,
      outcomeStructure: `${storylet.opportunityType}::${storylet.presentationPolicy.channel}`
    });

    appendNarrativeDiagnostic(state, e2, {
      domainEventId: eventId,
      originAction: 'InfiniteNarrativeComposer',
      worldMonth: state.tick,
      characterAgeMonths: state.character.ageMonths,
      scenarioFamily: storylet.semanticFamilyId,
      storyletId: storylet.storyletId,
      candidateSources: ['NarrativeContentRegistry2'],
      boundActorIds,
      eligibilityResult: 'ELIGIBLE',
      eligibilityReasons: ['PASSED_HARD_ELIGIBILITY_AND_6_LEVEL_NOVELTY'],
      knowledgeVisibility: realized.knowledgeVisibility,
      noveltyResult: 'NOVEL',
      cooldownResult: 'CLEAR',
      decisionBudgetStatus: options?.bypassBudget ? 'EXEMPT_MANDATORY' : 'WITHIN_BUDGET',
      arbitrationResult: 'SELECTED',
      presentationChannel: 'CHOICE_POPUP',
      followUpIds: storylet.followUpRuleIds
    });

    return Phase1051ChildhoodEventDirector.instantiateWithIdempotency(
      state,
      synthesizedDef,
      'OPTIONAL',
      sanitizeThaiNarrativeText(fillStoryNames(storylet.stakeTh, boundNpc?.name || 'คนในพื้นที่', state.character.name, settlementName)),
      boundNpc ? { primary: boundNpc.id } : undefined,
      boundNpc?.id
    );
  }

  // =========================================================================
  // PHASE 11.2 — BLUEPRINT CHOICE RESOLUTION & CAUSAL PROPAGATION
  // =========================================================================
  public static resolveInfiniteStoryletChoice(
    state: GameState,
    e2: Engine2RuntimeState,
    eventId: string,
    choiceId: string,
    boundActorIds: string[] = []
  ): {
    resolved: boolean;
    causalRecordId?: string;
    arcId?: string;
    scheduledConsequenceIds: string[];
  } {
    const parts = eventId.split('::');
    const storyletId = parts[1];
    const blueprintId = choiceId.startsWith('bp::') ? choiceId.slice(4) : choiceId;
    const storylet = storyletId ? NarrativeContentRegistry2.getStoryletById(storyletId) : undefined;
    const blueprint = NarrativeContentRegistry2.getBlueprintById(blueprintId);

    if (!storylet) {
      return { resolved: false, scheduledConsequenceIds: [] };
    }

    const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
    const actors = Array.from(new Set([playerId, ...boundActorIds]));

    const primaryNpcId = actors.find((id) => id !== playerId);
    const primaryNpc = primaryNpcId ? state.npcs.find((n) => n.id === primaryNpcId) : undefined;
    const title = sanitizeThaiNarrativeText(fillStoryNames(storylet.titleTemplateTh,
      primaryNpc?.name || 'คนในพื้นที่', state.character.name, primaryNpc?.location || state.world.primaryCityName || 'เมืองหลัก'));
    const decision = blueprint ? `คุณเลือก “${blueprint.labelTh}”` : 'คุณตัดสินใจ';
    const summaryTh = `${decision} ในเรื่อง “${title}”`;

    // 1. Record Canonical Causal Consequence
    const cRec = CausalHistoryEngine.recordNarrativeConsequence(state, e2, {
      domainEventId: `inf_resolve_${storylet.storyletId}_${blueprintId}_${state.tick}`,
      originRecordIds: [],
      linkType: 'DIRECT_CAUSE',
      actorIds: actors,
      summaryTh
    });

    // 2. Record Canonical Narrative Fact
    recordNarrativeFact(state, e2, {
      factType: `STORYLET_${storylet.semanticFamilyId.toUpperCase()}`,
      layer: 'OBSERVED_FACT',
      subjectIds: actors,
      sourceRecordIds: [cRec.recordId],
      knownValue: blueprint?.intent || choiceId,
      summaryTh,
      visibilityScope: 'OBSERVERS_ONLY',
      verificationStatus: 'VERIFIED'
    });

    // 3. Register Long-Term Callback Candidate (if a living NPC was involved)
    if (primaryNpc) {
      registerCallbackCandidate(state, e2, {
        originRecordId: cRec.recordId,
        actorId: primaryNpc.id,
        actorNameTh: primaryNpc.name,
        callbackType: storylet.semanticFamilyId,
        summaryTh: `ตอนอายุ ${Math.floor(state.character.ageMonths / 12)} ปี ${summaryTh} กับ${primaryNpc.name}`,
        memoryRelevanceScore: 75
      });
    }

    const phase12 = storylet.storyletId.startsWith('stl12_');
    const declined = phase12 && ['DECLINE', 'WITHDRAW'].includes(blueprint?.intent || '');
    const deferred = phase12 && blueprint?.intent === 'DELAY';

    // 4. Start or Advance Linked Story Arc (always backed by real causeRecordId!)
    let arcId: string | undefined;
    if (storylet.arcTemplateId && !deferred) {
      const nar = ensureInfiniteNarrativeState(state, e2);
      let activeArc = nar.storyArcs.find(
        (a) => a.arcDefinitionId === storylet.arcTemplateId && a.status === 'ACTIVE'
      );
      if (!activeArc) {
        activeArc =
          startStoryArcFromTemplate(
            state,
            e2,
            storylet.arcTemplateId,
            [cRec.recordId],
            actors
          ) || undefined;
      }
      if (activeArc) {
        arcId = activeArc.arcId;
        let approachId =
          blueprint?.intent === 'withdraw' || blueprint?.intent === 'defer'
            ? 'cautious'
            : blueprint?.expectedEffectDomain === 'combat' || blueprint?.expectedEffectDomain === 'power'
            ? 'direct'
            : 'diplomatic';
        if (phase12) {
          const step = NarrativeContentRegistry2.getStoryArcTemplateById(storylet.arcTemplateId)
            ?.states.find(s => s.stateId === activeArc.currentStateId);
          const forward = step?.allowedTransitions.filter(t => t.approachId !== 'step_back_gracefully') ?? [];
          const alternate = ['CHANGE_PLAN', 'NEGOTIATE', 'SEEK_MEDIATION', 'REQUEST_ASSISTANCE'].includes(blueprint?.intent || '');
          const route = declined ? step?.allowedTransitions.find(t => t.approachId === 'step_back_gracefully')
            : forward[alternate && forward.length > 1 ? 1 : 0];
          approachId = route?.approachId ?? '';
        }
        // Never fall back to an affirmative path when the player declined.
        if (approachId) transitionStoryArcState(
          state,
          e2,
          activeArc.arcId,
          approachId,
          cRec.recordId,
          `ความคืบหน้าจากการเลือก "${blueprint?.labelTh || choiceId}"`
        );
      }
    }

    // 5. Schedule Acyclic Idempotent Delayed Consequence(s)
    const scheduledConsequenceIds: string[] = [];
    for (const ruleId of declined || deferred ? [] : storylet.followUpRuleIds.slice(0, 2)) {
      const rule = NarrativeContentRegistry2.getFollowUpRuleById(ruleId);
      if (!rule) continue;
      const npcIds = actors.filter((id) => id !== playerId);
      const dcons = scheduleDelayedConsequence(state, e2, {
        ruleId: rule.ruleId,
        originRecordIds: [cRec.recordId],
        affectedEntityIds: actors,
        delayMonths: rule.minDelayMonths,
        requireAliveActorIds: rule.requiresAliveActors ? npcIds : undefined,
        summaryTh: rule.descriptionTh,
        idempotencyKey: `${rule.ruleId}::${cRec.recordId}`
      });
      if (dcons) scheduledConsequenceIds.push(dcons.consequenceId);
    }

    NarrativeEngine3.recordStoryletResolved3(state, e2, storylet.storyletId);

    // 6. Sync Life Chapters & Personal Main Story
    evaluatePersonalMainStory(state, e2);
    NarrativeEngine3.syncPersonalMainStory3(state, e2);
    syncLifeChapters2(state, e2);

    return {
      resolved: true,
      causalRecordId: cRec.recordId,
      arcId,
      scheduledConsequenceIds
    };
  }

  // =========================================================================
  // PHASE 11.2 — MONTHLY INFINITE NARRATIVE ORCHESTRATION (Layers 4, 5, 6)
  // =========================================================================
  public static tickInfiniteNarrativeMonthly(
    state: GameState,
    e2: Engine2RuntimeState,
    rng: SeededRNG
  ): void {
    const nar = ensureInfiniteNarrativeState(state, e2);

    // 1. Tick persistent opportunities, dynamic quests, due delayed consequences, and story arcs
    tickOpportunitiesMonthly(state, e2, rng);
    tickDynamicQuestsMonthly(state, e2);
    processDueDelayedConsequences(state, e2);
    tickStoryArcsMonthly(state, e2);

    // 2. Evaluate multi-story intersections & personal main story evolution
    evaluateStoryIntersections(state, e2);
    evaluatePersonalMainStory(state, e2);

    // 3. World Main Story 2.0 Role & Dynamic World Aftermath
    nar.playerWorldStoryRole = computePlayerWorldStoryRole(state, e2);
    ensureWorldAftermathForResolvedMainStory(state, e2);
    tickWorldAftermathsMonthly(state, e2);

    // 4. Narrative Pacing 2.0 — derived purely from real simulation state (NEVER forces drama!)
    const activeArcs = nar.storyArcs.filter((a) => a.status === 'ACTIVE');
    const activeCrisis = (state.world.activeCrises || []).length > 0;
    const openOpps = nar.opportunities.filter((o) => o.status === 'OPEN').length;
    const activeAftermath = nar.worldAftermaths.some((a) => a.status === 'ACTIVE');

    let nextPacing: NarrativePacingPhase = 'CALM';
    if (state.character.stats.hp < 50 || state.character.stats.stress > 75) {
      nextPacing = 'RECOVERY';
    } else if (activeCrisis && activeArcs.length > 0) {
      nextPacing = 'TENSION';
    } else if (activeAftermath) {
      nextPacing = 'AFTERMATH';
    } else if (activeArcs.some((a) => a.currentStage === 'TURNING_POINT')) {
      nextPacing = 'TURNING_POINT';
    } else if (openOpps > 0) {
      nextPacing = 'OPPORTUNITY';
    } else if (activeArcs.length > 0) {
      nextPacing = 'DEVELOPMENT';
    }
    nar.pacingPhase = nextPacing;

    // 5. Sync Life Chapters 2.0 (organic turning-point boundaries, never spam)
    syncLifeChapters2(state, e2);
  }
}


export { GameDirector3 as GameDirector2 };
