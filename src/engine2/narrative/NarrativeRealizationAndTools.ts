import { GameState, NPCEntity } from '../../types/game';
import {
  AdaptiveStoryLengthTier,
  CausalRecord,
  DeepNarrativeContext,
  DynamicStoryJournalReadModel,
  Engine2RuntimeState,
  LifeChapterRecord2,
  NarrativeActionBlueprint,
  NarrativeStoryletArchetype2,
  StoryArcTemplate2,
  StoryAuthoringPreviewResult,
  StoryJournalCard2
} from '../types';
import {
  buildDeepNarrativeContext,
  ensureInfiniteNarrativeState
} from './InfiniteNarrativeSystems';
import {
  NarrativeContentRegistry2,
  compileAndValidateNarrativeContent
} from '../packs/InfiniteNarrativeContentPack';
import {
  NarrativeEngine3,
  mapNpcRoleToThai,
  mapPersonalStageToThai,
  mapWorldPerspectiveToThai,
  sanitizeThaiNarrativeText
} from './NarrativeEngine3';

const PACING_PHASE_TH: Record<string, string> = {
  CALM: 'ช่วงสงบเรียบง่าย',
  QUIET: 'ช่วงสงบเรียบง่าย',
  RECOVERY: 'ช่วงพักฟื้นและตั้งหลัก',
  OPPORTUNITY: 'ช่วงมีโอกาสใหม่เข้ามา',
  DEVELOPMENT: 'ช่วงพัฒนาและก้าวหน้า',
  TENSION: 'ช่วงสถานการณ์ตึงเครียด',
  TURNING_POINT: 'ช่วงจุดเปลี่ยนสำคัญ',
  AFTERMATH: 'ช่วงผลสืบเนื่องและปรับตัว'
};

const ARC_SCOPE_TH: Record<string, string> = {
  PERSONAL: 'เรื่องส่วนตัว',
  RELATIONSHIP: 'ความสัมพันธ์',
  CAREER: 'เส้นทางอาชีพ',
  COMMUNITY: 'ชุมชนและท้องถิ่น',
  ORGANIZATION: 'องค์กรและสมาคม',
  REGIONAL: 'ภูมิภาค',
  WORLD: 'ระดับโลก'
};

const ARC_STAGE_TH: Record<string, string> = {
  HOOK: 'จุดเริ่มต้น',
  SETUP: 'วางรากฐาน',
  DISCOVERY: 'การค้นพบ',
  OPPORTUNITY: 'โอกาสเปิดทาง',
  COMMITMENT: 'ตัดสินใจเข้าร่วม',
  DEVELOPMENT: 'กำลังดำเนินเรื่อง',
  ESCALATION: 'สถานการณ์เข้มข้น',
  TURNING_POINT: 'จุดเปลี่ยนสำคัญ',
  RESOLUTION: 'บทสรุป',
  AFTERMATH: 'ผลสืบเนื่อง'
};

const CONFLICT_TYPE_TH: Record<string, string> = {
  SCHEDULE_OVERLAP: 'กำหนดการทับซ้อน',
  RESOURCE_COMPETITION: 'ทรัพยากรจำกัดต้องเลือกจัดสรร',
  LOYALTY_TENSION: 'ความคาดหวังที่ขัดแย้งกันระหว่างสองฝ่าย',
  GOAL_COLLISION: 'เป้าหมายสองด้านสวนทางกัน'
};

const TERMINATION_REASON_TH: Record<string, string> = {
  RESOLVED: 'คลี่คลายเรียบร้อย',
  COMPLETED: 'เสร็จสมบูรณ์',
  ABANDONED: 'ยุติเส้นทางด้วยตนเอง',
  DECLINED: 'เลือกไม่เข้าร่วม',
  EXPIRED: 'สิ้นสุดตามระยะเวลา',
  INACTIVE_HORIZON_EXPIRED: 'ปิดฉากตามกาลเวลา'
};

const WORLD_ROLE_TH: Record<string, string> = {
  UNAWARE: 'ยังไม่ได้เกี่ยวข้องโดยตรง',
  OBSERVER: 'ผู้สังเกตการณ์',
  CIVILIAN: 'พลเรือนผู้ได้รับผลกระทบและใช้ชีวิตประจำวัน',
  CONTRIBUTOR: 'ผู้มีส่วนร่วมสนับสนุน',
  LEADER: 'ผู้มีบทบาทนำในการคลี่คลาย'
};

const RESOLUTION_MODE_TH: Record<string, string> = {
  DIPLOMATIC: 'การเจรจาและข้อตกลง',
  MILITARY: 'ปฏิบัติการภาคสนาม',
  AUTONOMOUS_WORLD: 'องค์กรและผู้คนในโลกร่วมกันคลี่คลาย',
  ECONOMIC: 'การฟื้นฟูด้านเศรษฐกิจและทรัพยากร',
  RESEARCH: 'การวิจัยและเทคโนโลยี'
};

// =========================================================================
// 1. KNOWLEDGE-AWARE EMOTIONAL THAI REALIZER (Sections 30, 31, 32)
// Strictly READ-ONLY: never mutates GameState or Engine2RuntimeState!
// Never leaks hidden NPC plans/potential, never forces player emotions!
// =========================================================================
const FORCED_EMOTION_GUARD_PATTERNS = [
  'คุณตกหลุมรัก',
  'คุณโกรธจัด',
  'คุณเสียใจอย่างมาก',
  'คุณให้อภัยทันที',
  'คุณตัดสินใจแล้วว่า'
];

export interface RealizedNarrativeScene {
  titleTh: string;
  bodyTh: string;
  dialogueTh?: string;
  lengthTier: AdaptiveStoryLengthTier;
  knowledgeVisibility: 'VISIBLE' | 'PARTIAL';
}

export function realizeKnowledgeAwareNarrative(params: {
  storylet: NarrativeStoryletArchetype2;
  playerName: string;
  ageMonths: number;
  settlementName: string;
  boundNpc?: NPCEntity | null;
  relationshipScore?: number;
  sharedMemoryCount?: number;
  callbackReferenceTh?: string;
  hasUncertainNpcReason?: boolean;
  state?: GameState;
  e2?: Engine2RuntimeState;
}): RealizedNarrativeScene {
  const actorName = params.boundNpc?.name || 'ผู้เกี่ยวข้องในท้องถิ่น';
  const rel = params.relationshipScore ?? params.boundNpc?.affection ?? 20;
  const sharedCount = params.sharedMemoryCount ?? 0;

  // Legacy and Phase 12 templates share this renderer. Substitute before sanitizing.
  const expand = (template: string) => template
    .replace(/\{\{actorName\}\}|\{npcName\}/g, () => actorName)
    .replace(/\{\{playerName\}\}|\{playerName\}/g, () => params.playerName)
    .replace(/\{\{settlementName\}\}|\{cityName\}/g, () => params.settlementName);
  let titleTh = expand(params.storylet.titleTemplateTh);
  let coreText = params.storylet.narrativeTemplateTh;

  // Knowledge-Aware wording when NPC's private motive is NOT disclosed (Section 30)
  let knowledgeVisibility: 'VISIBLE' | 'PARTIAL' = 'VISIBLE';
  if (params.hasUncertainNpcReason) {
    knowledgeVisibility = 'PARTIAL';
    if (!coreText.includes('ยังไม่ทราบเหตุผลที่แน่ชัด')) {
      coreText += ` คุณรับรู้เพียงสิ่งที่ปรากฏภายนอก แต่ยังไม่ทราบเหตุผลส่วนตัวที่แน่ชัดของ${actorName}`;
    }
  }

  // Phase 12 REALISM-03: Contextual Thai Dialogue Composer 3.0 (120 families, style + relationship + era aware)
  let dialogueTh: string | undefined;
  if (params.boundNpc && params.storylet.presentationPolicy.adaptiveLength !== 'ROUTINE_LOG') {
    if (params.state && params.e2 && params.storylet.presentationPolicy.adaptiveLength !== 'PERSONAL_UPDATE') {
      const dlg = NarrativeEngine3.composeContextualDialogue3({
        state: params.state,
        e2: params.e2,
        npc: params.boundNpc,
        situationTag: params.storylet.opportunityType || params.storylet.scenarioIntent,
        scenarioIntent: params.storylet.scenarioIntent,
        includeFollowUp:
          params.storylet.presentationPolicy.adaptiveLength === 'MAJOR_STORY_SCENE' ||
          params.storylet.presentationPolicy.adaptiveLength === 'LIFE_TURNING_POINT'
      });
      dialogueTh = dlg.lineTh;
    } else if (rel >= 60 && sharedCount > 0) {
      dialogueTh = `“เราเคยผ่านเรื่องราวด้วยกันมาหลายครั้งแล้ว ถ้าช่วงนี้พอมีเวลา ลองดูเรื่องนี้ด้วยกันไหม” — ${actorName}`;
    } else if (rel >= 30) {
      dialogueTh = `“มีเรื่องที่อยากปรึกษาและแลกเปลี่ยนความคิดเห็นด้วยสักหน่อย หากสะดวก” — ${actorName}`;
    } else {
      dialogueTh = `“ขออนุญาตแจ้งรายละเอียดตามข้อเท็จจริง เพื่อให้พิจารณาตามความเหมาะสม” — ${actorName}`;
    }
  }

  // Adaptive Story Length (Section 32)
  const tier = params.storylet.presentationPolicy.adaptiveLength;
  const paragraphs: string[] = [coreText];

  if (tier === 'SIGNIFICANT_EVENT' || tier === 'MAJOR_STORY_SCENE' || tier === 'LIFE_TURNING_POINT') {
    if (dialogueTh) paragraphs.push(dialogueTh);
    if (params.callbackReferenceTh) {
      paragraphs.push(`ความเชื่อมโยงจากอดีตที่เกิดขึ้นจริง: ${params.callbackReferenceTh}`);
    }
    paragraphs.push(`บริบทปัจจุบัน: ${params.storylet.situationTh} · สิ่งที่เกี่ยวข้อง: ${params.storylet.stakeTh}`);
  }

  let bodyTh = paragraphs.join('\n\n');
  // Strip any accidental forced player emotion phrase
  for (const forbidden of FORCED_EMOTION_GUARD_PATTERNS) {
    if (bodyTh.includes(forbidden)) {
      bodyTh = bodyTh.replace(forbidden, 'คุณกำลังพิจารณาเหตุการณ์ตรงหน้า');
    }
  }

  // Guarantee zero unresolved placeholders, undefined/null, or CJK leaks
  titleTh = sanitizeThaiNarrativeText(titleTh, actorName);
  bodyTh = sanitizeThaiNarrativeText(expand(bodyTh), actorName);

  return {
    titleTh,
    bodyTh,
    dialogueTh,
    lengthTier: tier,
    knowledgeVisibility
  };
}

// =========================================================================
// 2. LIFE CHAPTER GENERATION 2.0 (Section 33)
// Strictly grounded in real committed history — ZERO fake achievements!
// =========================================================================
export function syncLifeChapters2(state: GameState, e2: Engine2RuntimeState): void {
  const nar = ensureInfiniteNarrativeState(state, e2);
  const charId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
  const charChapters = nar.lifeChapters.filter((c) => c.characterId === charId);
  const latest = charChapters[charChapters.length - 1];

  const ageYears = Math.floor(state.character.ageMonths / 12);
  const activeTheme = nar.personalMainStory.activeThemeId;

  // Determine if a genuine life transition boundary occurred
  let boundaryReason: string | null = null;
  let newTitleTh: string | null = null;

  if (!latest) {
    boundaryReason = 'CHARACTER_ORIGIN';
    newTitleTh = 'บทที่ 1: จุดเริ่มต้นของชีวิต';
  } else if (
    state.character.ageMonths >= 144 &&
    !charChapters.some((c) => c.boundaryReason === 'AGE_12_MILESTONE')
  ) {
    boundaryReason = 'AGE_12_MILESTONE';
    newTitleTh =
      state.character.world === 'isekai'
        ? `บทที่ ${charChapters.length + 1}: หลังพิธีรับพรวัยสิบสอง`
        : state.world.firstGateOpened
        ? `บทที่ ${charChapters.length + 1}: ก้าวเข้าสู่ยุคแห่งรอยแยก`
        : `บทที่ ${charChapters.length + 1}: วัยรุ่นและทางเลือกเบื้องหน้า`;
  } else if (
    latest.themeId !== activeTheme &&
    !charChapters.some((c) => c.boundaryReason === `THEME_SHIFT_${activeTheme}`) &&
    state.tick - latest.startWorldMonth >= 24 &&
    charChapters.length < 10
  ) {
    boundaryReason = `THEME_SHIFT_${activeTheme}`;
    newTitleTh = `บทที่ ${charChapters.length + 1}: ${nar.personalMainStory.activeThemeTitleTh}`;
  } else if (
    ageYears >= 50 &&
    !charChapters.some((c) => c.boundaryReason === 'LATE_LIFE_REFLECTION') &&
    charChapters.length < 10
  ) {
    boundaryReason = 'LATE_LIFE_REFLECTION';
    newTitleTh =
      nar.legacyRecords.length > 0
        ? `บทที่ ${charChapters.length + 1}: การถ่ายทอดมรดกและประสบการณ์`
        : `บทที่ ${charChapters.length + 1}: ช่วงวัยผู้ใหญ่ตอนปลาย`;
  }

  if (boundaryReason && newTitleTh) {
    if (latest && latest.endWorldMonth === undefined) {
      latest.endWorldMonth = state.tick;
    }
    const recentRecords = e2.causalHistory
      .filter((r) => r.worldMonth >= (latest?.startWorldMonth ?? 0))
      .slice(0, 6);
    const chapter: LifeChapterRecord2 = {
      chapterId: `chap_${charId}_${charChapters.length + 1}`,
      characterId: charId,
      chapterIndex: charChapters.length + 1,
      titleTh: newTitleTh,
      startWorldMonth: state.tick,
      boundaryReason,
      themeId: activeTheme,
      importantRecordIds: recentRecords.map((r) => r.recordId),
      relatedActorIds: Array.from(new Set(recentRecords.flatMap((r) => r.actorIds))).slice(0, 6),
      majorDecisions: recentRecords.map((r) => r.summaryTh).slice(0, 4),
      actualAchievements: nar.archivedStoryArcs
        .filter((a) => a.ownerIds.includes(charId) && a.terminationReason !== 'INACTIVE_HORIZON_EXPIRED')
        .slice(0, 3)
        .map((a) => a.titleTh),
      unresolvedGoals: nar.storyArcs
        .filter((a) => a.status === 'ACTIVE' && a.ownerIds.includes(charId))
        .slice(0, 3)
        .map((a) => a.titleTh)
    };
    nar.lifeChapters.push(chapter);
    if (nar.lifeChapters.length > 24) {
      nar.lifeChapters = nar.lifeChapters.slice(-24);
    }
  } else if (latest) {
    // Keep latest chapter's real facts synced without creating fabricated milestones
    const latestArcTitles = nar.storyArcs
      .filter((a) => a.status === 'ACTIVE' && a.ownerIds.includes(charId))
      .slice(0, 3)
      .map((a) => a.titleTh);
    latest.unresolvedGoals = latestArcTitles;
  }
}

/**
 * Pure Read-Only accessor for Life Chapters 2.0 (never mutates state on UI render).
 */
export function getLifeChapters2ReadOnly(state: GameState): LifeChapterRecord2[] {
  const e2 = state.engine2;
  if (!e2?.infiniteNarrative) return [];
  const charId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
  return e2.infiniteNarrative.lifeChapters
    .filter((c) => c.characterId === charId)
    .map((c) => ({ ...c }));
}

// =========================================================================
// 3. DYNAMIC STORY JOURNAL READ MODEL (Section 34 — 9 Categories)
// Strictly READ-ONLY: ZERO future leaks, ZERO hidden threads, ZERO mutations!
// =========================================================================
export function buildDynamicStoryJournalReadModel(
  state: GameState
): DynamicStoryJournalReadModel {
  const e2 = state.engine2;
  const nar = e2?.infiniteNarrative;
  const charId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
  const npcNameById = new Map<string, string>(state.npcs.map((n) => [n.id, n.name]));
  npcNameById.set(charId, state.character.name);

  const mapActorNames = (ids: string[]): string[] =>
    ids
      .map((id) => npcNameById.get(id))
      .filter((name): name is string => Boolean(name))
      .slice(0, 5);

  const fallbackMainStory = {
    characterId: charId,
    activeThemeId: 'THEME_01_FINDING_DREAM' as const,
    activeThemeTitleTh: 'การค้นหาความฝัน',
    summaryTh: 'กำลังเริ่มต้นบันทึกเรื่องราวชีวิตตามเหตุการณ์ที่เกิดขึ้นจริง',
    establishedWorldMonth: state.tick,
    confidenceReasonTh: 'อ้างอิงจากสถานะปัจจุบันของตัวละคร',
    evidenceRecordIds: [],
    themeHistory: []
  };

  if (!nar || !e2) {
    return {
      generatedAtWorldMonth: state.tick,
      personalMainStory: fallbackMainStory,
      categories: {
        myLifeStory: [],
        ongoingStories: [],
        importantPeople: [],
        openOpportunities: [],
        projectsAndQuests: [],
        commitments: [],
        unresolvedSituations: [],
        completedStories: [],
        worldHistory: []
      }
    };
  }

  const nar3 = e2.narrative3;
  const visibleMysteries = NarrativeEngine3.getPlayerVisibleMysteriesReadOnly(state);
  const npcStoriesByNpcId = new Map(
    (nar3?.npcPersonalStories3 || [])
      .filter((s) => s.status === 'ACTIVE')
      .map((s) => [s.npcId, s])
  );

  // 1. เรื่องราวชีวิตของฉัน (Personal Main Story 3.0 + Real Chapters)
  const pmsStageText = nar3
    ? `ขั้นเส้นเรื่องหลัก: ${mapPersonalStageToThai(nar3.personalStoryStage)}${nar3.personalStoryPaused ? ' (พักเส้นเรื่องชั่วคราว)' : ''}`
    : `จังหวะเรื่องราว: ${PACING_PHASE_TH[nar.pacingPhase] || 'ดำเนินไปตามปกติ'}`;

  const myLifeStory: StoryJournalCard2[] = [
    {
      cardId: `pms_${nar.personalMainStory.activeThemeId}`,
      titleTh: `เส้นเรื่องชีวิตปัจจุบัน: ${nar.personalMainStory.activeThemeTitleTh}`,
      knownOriginTh: nar.personalMainStory.confidenceReasonTh,
      involvedActorNamesTh: [state.character.name],
      latestEventTh: nar.personalMainStory.summaryTh,
      currentStatusTh: `${pmsStageText} · ${PACING_PHASE_TH[nar.pacingPhase] || 'ดำเนินไปตามปกติ'}`,
      availableActionsTh: ['ดำเนินชีวิตตาม Focus และตัดสินใจเมื่อมีโอกาสจริง'],
      worldMonth: nar.personalMainStory.establishedWorldMonth
    },
    ...nar.lifeChapters
      .filter((c) => c.characterId === charId)
      .slice(-5)
      .map((c) => ({
        cardId: c.chapterId,
        titleTh: c.titleTh,
        knownOriginTh: `เริ่มบันทึกเมื่อเดือนโลกที่ ${c.startWorldMonth}`,
        involvedActorNamesTh: mapActorNames(c.relatedActorIds),
        latestEventTh:
          c.majorDecisions[0] || 'บันทึกเหตุการณ์สำคัญของช่วงวัยตามที่เกิดขึ้นจริง',
        currentStatusTh: c.endWorldMonth ? `สิ้นสุดเดือนโลกที่ ${c.endWorldMonth}` : 'บทชีวิตปัจจุบัน',
        availableActionsTh: c.unresolvedGoals.length > 0 ? c.unresolvedGoals : ['ใช้ชีวิตตามเป้าหมายปัจจุบัน'],
        worldMonth: c.startWorldMonth
      }))
  ];

  // 2. เรื่องราวที่กำลังดำเนินอยู่ (Only knownByPlayer active arcs — NO hidden threads, NO future spoilers!)
  const ongoingStories: StoryJournalCard2[] = nar.storyArcs
    .filter((a) => a.knownByPlayer && (a.status === 'ACTIVE' || a.status === 'WAITING'))
    .map((a) => ({
      cardId: a.arcId,
      titleTh: a.titleTh,
      knownOriginTh: `เริ่มต้นเมื่อเดือนโลกที่ ${a.startedWorldMonth} (ขอบเขต: ${ARC_SCOPE_TH[a.scope] || 'เหตุการณ์ต่อเนื่อง'})`,
      involvedActorNamesTh: mapActorNames(a.participantIds),
      latestEventTh: a.currentSituationTh,
      currentStatusTh: `ขั้นปัจจุบัน: ${ARC_STAGE_TH[a.currentStage] || 'กำลังดำเนินเรื่อง'}`,
      availableActionsTh: a.activeObjectives.length > 0 ? a.activeObjectives : ['ติดตามสถานการณ์ต่อ'],
      worldMonth: a.updatedWorldMonth
    }));

  // 3. บุคคลสำคัญ (Known living or remembered NPCs — observable facts ONLY, Thai roles + NPC personal story beats!)
  const importantPeople: StoryJournalCard2[] = state.npcs
    .filter((n) => npcStoriesByNpcId.has(n.id) || n.affection >= 25 || n.role === 'parent' || n.role === 'spouse' || n.role === 'child')
    .sort((a, b) => Number(npcStoriesByNpcId.has(b.id)) - Number(npcStoriesByNpcId.has(a.id)))
    .slice(0, 12)
    .map((n) => {
      const npcStory = npcStoriesByNpcId.get(n.id);
      return {
        cardId: `person_${n.id}`,
        titleTh: `${n.name} (${mapNpcRoleToThai(n.role)})`,
        knownOriginTh: `สถานะ: ${n.alive ? `ยังมีชีวิต (อายุ ${Math.floor((n.ageMonths || 0) / 12)} ปี)` : 'เสียชีวิตแล้ว'}`,
        involvedActorNamesTh: [n.name],
        latestEventTh: npcStory
          ? `เรื่องราวที่กำลังเผชิญ: ${npcStory.titleTh} — ${npcStory.lastBeatSummaryTh}`
          : n.careerName
          ? `บทบาทที่รับรู้: ${n.careerName}`
          : 'ความสัมพันธ์ดำเนินไปตามประสบการณ์ร่วมจริง',
        currentStatusTh: n.affection >= 70 ? 'สนิทสนมใกล้ชิด' : n.affection >= 40 ? 'คุ้นเคยดี' : 'รู้จักกัน',
        availableActionsTh: n.alive ? ['พบปะพูดคุยหรือร่วมมือเมื่อมีโอกาส'] : ['เก็บรักษาความทรงจำร่วมไว้'],
        worldMonth: npcStory?.lastUpdatedMonth ?? state.tick
      };
    });

  // 4. โอกาสที่เปิดอยู่ (Open Opportunities)
  const openOpportunities: StoryJournalCard2[] = nar.opportunities
    .filter((o) => o.knownByPlayer && (o.status === 'OPEN' || o.status === 'RESERVED'))
    .map((o) => ({
      cardId: o.opportunityId,
      titleTh: o.titleTh,
      knownOriginTh: `ผู้เสนอ: ${o.issuerNameTh}`,
      involvedActorNamesTh: [o.issuerNameTh],
      latestEventTh: o.summaryTh,
      currentStatusTh: 'เปิดรับพิจารณาอยู่',
      availableActionsTh: ['ตอบรับตามคุณสมบัติจริง', 'ปฏิเสธอย่างสุภาพ'],
      deadlineTextTh: `หมดเขตเดือนโลกที่ ${o.expiryWorldMonth} (เหลือ ${Math.max(0, o.expiryWorldMonth - state.tick)} เดือน)`,
      worldMonth: o.createdWorldMonth
    }));

  // 5. โครงการและภารกิจ (Dynamic Quests — only clear tasks show progress, NO fake % on open narratives)
  const projectsAndQuests: StoryJournalCard2[] = nar.dynamicQuests
    .filter((q) => q.knownByPlayer && (q.status === 'OPEN' || q.status === 'ACTIVE'))
    .map((q) => ({
      cardId: q.questId,
      titleTh: q.titleTh,
      knownOriginTh: `ผู้ว่าจ้าง/แหล่งที่มา: ${q.issuerNameTh}`,
      involvedActorNamesTh: mapActorNames(q.participantIds),
      latestEventTh: q.objectiveTh,
      currentStatusTh:
        q.status === 'ACTIVE' ? `กำลังดำเนินการ (${q.progress}%)` : 'เปิดรับเข้าร่วม',
      availableActionsTh: [q.successCriteriaTh],
      deadlineTextTh: `กำหนดเสร็จภายในเดือนโลกที่ ${q.expiryWorldMonth}`,
      worldMonth: q.createdWorldMonth
    }));

  // 6. คำสัญญา (Commitments & Accepted Opportunities)
  const commitments: StoryJournalCard2[] = [
    ...nar.opportunities
      .filter((o) => o.status === 'ACCEPTED' && o.acceptedBy === charId)
      .slice(0, 6)
      .map((o) => ({
        cardId: `commit_${o.opportunityId}`,
        titleTh: `ข้อตกลง: ${o.titleTh}`,
        knownOriginTh: `ตกลงร่วมกับ ${o.issuerNameTh}`,
        involvedActorNamesTh: [o.issuerNameTh],
        latestEventTh: o.summaryTh,
        currentStatusTh: 'อยู่ระหว่างดำเนินการตามข้อตกลง',
        availableActionsTh: ['รักษาคำสัญญาตามเวลาที่ตกลง'],
        worldMonth: o.createdWorldMonth
      }))
  ];

  // 7. เหตุการณ์ที่ยังไม่คลี่คลาย (Intersections + Rumors + Spoiler-Free Known Mysteries — NEVER reveal hidden truth!)
  const unresolvedSituations: StoryJournalCard2[] = [
    ...visibleMysteries
      .filter((m) => m.status === 'ACTIVE')
      .map((m) => ({
        cardId: `mys_${m.mysteryId}`,
        titleTh: `ปริศนา: ${m.titleTh}`,
        knownOriginTh: `เริ่มสังเกตพบเมื่อเดือนโลกที่ ${m.startedWorldMonth} (เบาะแสที่พบ ${m.discoveredCount}/${m.totalClueCount})`,
        involvedActorNamesTh: [state.character.name],
        latestEventTh:
          m.discoveredClues.length > 0
            ? `เบาะแสล่าสุด: ${m.discoveredClues[m.discoveredClues.length - 1].detailTh}`
            : m.premiseTh,
        currentStatusTh:
          m.discoveredCount >= 2 ? 'มีเบาะแสเพียงพอสำหรับสรุปข้อเท็จจริง' : 'ยังอยู่ระหว่างรวบรวมเบาะแส',
        availableActionsTh: ['ติดตามเบาะแสเพิ่มเติมจากเหตุการณ์และผู้เกี่ยวข้อง'],
        worldMonth: m.startedWorldMonth
      })),
    ...nar.intersections
      .filter((i) => i.status === 'ACTIVE')
      .map((i) => ({
        cardId: i.intersectionId,
        titleTh: i.titleTh,
        knownOriginTh: `เกิดขึ้นเมื่อเดือนโลกที่ ${i.worldMonth}`,
        involvedActorNamesTh: mapActorNames(i.sharedActorIds),
        latestEventTh: i.summaryTh,
        currentStatusTh: `รอการจัดการ (${CONFLICT_TYPE_TH[i.conflictType] || 'สถานการณ์ทับซ้อน'})`,
        availableActionsTh: ['จัดสรรทรัพยากรใหม่', 'เจรจาปรับกำหนดการ'],
        worldMonth: i.worldMonth
      })),
    ...nar.facts
      .filter((f) => f.verificationStatus === 'RUMOR' && (!f.validUntil || f.validUntil >= state.tick))
      .slice(0, 4)
      .map((f) => ({
        cardId: f.factId,
        titleTh: 'ข่าวลือที่ยังไม่ได้รับการยืนยัน',
        knownOriginTh: `ได้รับข่าวเมื่อเดือนโลกที่ ${f.worldMonth}`,
        involvedActorNamesTh: mapActorNames(f.subjectIds),
        latestEventTh: f.summaryTh,
        currentStatusTh: 'ยังไม่ได้รับการตรวจสอบข้อเท็จจริง',
        availableActionsTh: ['ตรวจสอบกับแหล่งข้อมูลที่เชื่อถือได้'],
        worldMonth: f.worldMonth
      }))
  ];

  // 8. เรื่องราวที่สิ้นสุดแล้ว (Archived Arcs, Solved Mysteries, Completed Quests)
  const completedStories: StoryJournalCard2[] = [
    ...visibleMysteries
      .filter((m) => m.status === 'SOLVED' && m.revealedTruthTh)
      .slice(0, 6)
      .map((m) => ({
        cardId: `mys_done_${m.mysteryId}`,
        titleTh: `ปริศนาที่คลี่คลายแล้ว: ${m.titleTh}`,
        knownOriginTh: `รวบรวมเบาะแสครบ ${m.discoveredCount} จุด`,
        involvedActorNamesTh: [state.character.name],
        latestEventTh: m.revealedTruthTh || m.premiseTh,
        currentStatusTh: 'คลี่คลายข้อเท็จจริงแล้ว',
        availableActionsTh: [],
        worldMonth: m.startedWorldMonth
      })),
    ...nar.archivedStoryArcs.slice(0, 8).map((a) => ({
      cardId: a.arcId,
      titleTh: a.titleTh,
      knownOriginTh: `เริ่มเดือนที่ ${a.startedWorldMonth} · จบเดือนที่ ${a.updatedWorldMonth}`,
      involvedActorNamesTh: mapActorNames(a.participantIds),
      latestEventTh: a.currentSituationTh,
      currentStatusTh: `สิ้นสุดแล้ว (${TERMINATION_REASON_TH[a.terminationReason || a.status] || 'ปิดฉากเรียบร้อย'})`,
      availableActionsTh: [],
      worldMonth: a.updatedWorldMonth
    })),
    ...nar.dynamicQuests
      .filter((q) => q.status === 'COMPLETED' || q.status === 'EXPIRED' || q.status === 'FAILED')
      .slice(0, 6)
      .map((q) => ({
        cardId: q.questId,
        titleTh: q.titleTh,
        knownOriginTh: `จาก ${q.issuerNameTh}`,
        involvedActorNamesTh: mapActorNames(q.participantIds),
        latestEventTh: q.objectiveTh,
        currentStatusTh: q.status === 'COMPLETED' ? 'เสร็จสมบูรณ์' : 'สิ้นสุดตามกำหนดเวลา',
        availableActionsTh: [],
        worldMonth: q.createdWorldMonth
      }))
  ];

  // 9. ประวัติศาสตร์โลก (World Main Story + Player Perspective + Aftermaths)
  const perspectiveLabel = nar3
    ? mapWorldPerspectiveToThai(nar3.worldStoryPerspective)
    : WORLD_ROLE_TH[nar.playerWorldStoryRole] || 'ผู้สังเกตการณ์';

  const worldHistory: StoryJournalCard2[] = [
    ...e2.continuousStories
      .filter((s) => s.scope === 'WORLD')
      .map((ws) => ({
        cardId: ws.threadId,
        titleTh: ws.titleTh,
        knownOriginTh: `มุมมองและบทบาทของคุณ: ${perspectiveLabel} (${WORLD_ROLE_TH[nar.playerWorldStoryRole] || 'ผู้สังเกตการณ์'})`,
        involvedActorNamesTh: mapActorNames(ws.participantIds),
        latestEventTh: ws.currentSituation,
        currentStatusTh: ws.status === 'RESOLVED' ? 'เหตุการณ์หลักคลี่คลายแล้ว' : `ระยะที่ ${ws.currentStage}`,
        availableActionsTh:
          ws.status === 'RESOLVED'
            ? ['ดำเนินชีวิตและมีส่วนร่วมในยุคฟื้นฟูต่อไป']
            : ['ติดตามข่าวสารหรือมีส่วนร่วมตามบทบาทที่เหมาะสม'],
        worldMonth: ws.lastAdvancedMonth
      })),
    ...nar.worldAftermaths.slice(0, 4).map((af) => ({
      cardId: af.aftermathId,
      titleTh: af.titleTh,
      knownOriginTh: `รูปแบบการคลี่คลาย: ${RESOLUTION_MODE_TH[af.resolutionMode] || 'พลวัตของโลก'}`,
      involvedActorNamesTh: [af.responsibleOrgId],
      latestEventTh: af.effectsAppliedTh[af.effectsAppliedTh.length - 1] || 'กำลังดำเนินการฟื้นฟู',
      currentStatusTh:
        af.status === 'COMPLETED'
          ? 'การฟื้นฟูเสร็จสมบูรณ์แล้ว'
          : `กำลังฟื้นฟู (เหลืออีก ${af.remainingMonths} เดือน)`,
      availableActionsTh: [],
      worldMonth: af.startedWorldMonth
    }))
  ];

  return {
    generatedAtWorldMonth: state.tick,
    personalMainStory: { ...nar.personalMainStory },
    categories: {
      myLifeStory,
      ongoingStories,
      importantPeople,
      openOpportunities,
      projectsAndQuests,
      commitments,
      unresolvedSituations,
      completedStories,
      worldHistory
    }
  };
}

// =========================================================================
// 4. STORYLET ELIGIBILITY & BLUEPRINT FEASIBILITY EVALUATORS
// =========================================================================
export function evaluateStoryletHardEligibility(
  storylet: NarrativeStoryletArchetype2,
  ctx: DeepNarrativeContext
): { eligible: boolean; reasons: string[]; boundActorIds: string[] } {
  const reasons: string[] = [];

  if (storylet.worldScope !== 'common' && storylet.worldScope !== ctx.worldType) {
    reasons.push(`WORLD_MISMATCH:${storylet.worldScope}!=${ctx.worldType}`);
  }
  if (storylet.eraScope === 'pre_first_gate' && ctx.firstGateOpened) {
    reasons.push('ERA_REQUIRES_PRE_FIRST_GATE');
  }
  if (storylet.eraScope === 'post_first_gate' && !ctx.firstGateOpened) {
    reasons.push('ERA_REQUIRES_POST_FIRST_GATE');
  }
  if (
    ctx.player.ageMonths < storylet.ageScope.minAgeMonths ||
    ctx.player.ageMonths > storylet.ageScope.maxAgeMonths
  ) {
    reasons.push(
      `AGE_OUT_OF_RANGE:${ctx.player.ageMonths} not in [${storylet.ageScope.minAgeMonths},${storylet.ageScope.maxAgeMonths}]`
    );
  }

  // Hard Fact Checks
  for (const req of storylet.requiredFacts) {
    if (req === 'first_gate_opened' && !ctx.firstGateOpened) {
      reasons.push('MISSING_FACT:first_gate_opened');
    } else if (req === 'pre_first_gate_era' && ctx.firstGateOpened) {
      reasons.push('FORBIDDEN_ERA:first_gate_already_opened');
    } else if (req === 'isekai_awakened' && (!ctx.player.awakened || ctx.player.ageMonths < 144)) {
      reasons.push('MISSING_FACT:isekai_awakened');
    } else if (req === 'hunter_awakened' && (!ctx.player.awakened || !ctx.firstGateOpened || ctx.player.ageMonths < 144)) {
      reasons.push('MISSING_FACT:hunter_awakened');
    } else if (req === 'childhood_phase' && ctx.player.ageMonths >= 144) {
      reasons.push('MISSING_FACT:childhood_phase');
    } else if (req === 'working_age' && ctx.player.ageMonths < 156) {
      reasons.push('MISSING_FACT:working_age');
    } else if (req === 'high_intelligence' && ctx.player.int < 22) {
      reasons.push('MISSING_FACT:high_intelligence');
    } else if (req === 'high_capital_and_int' && (ctx.player.money < 300 || ctx.player.int < 24)) {
      reasons.push('MISSING_FACT:high_capital_and_int');
    } else if (req === 'mature_age' && ctx.player.ageMonths < 348) {
      reasons.push('MISSING_FACT:mature_age');
    } else if (req === 'health_below_peak' && ctx.player.hp >= ctx.player.maxHp * 0.85) {
      reasons.push('MISSING_FACT:health_below_peak');
    } else if (req === 'living_family' && !ctx.knownNpcs.some((n) => n.alive && ctx.player.familyNpcIds.includes(n.npcId))) {
      reasons.push('MISSING_FACT:living_family');
    } else if (req === 'living_heir' && !ctx.knownNpcs.some((n) => n.alive && n.role === 'child')) {
      reasons.push('MISSING_FACT:living_heir');
    } else if (req === 'known_living_friend' && !ctx.knownNpcs.some((n) => n.alive && n.role === 'friend')) {
      reasons.push('MISSING_FACT:known_living_friend');
    } else if (req === 'known_living_npc' && !ctx.knownNpcs.some((n) => n.alive)) {
      reasons.push('MISSING_FACT:known_living_npc');
    } else if (req === 'shared_memory_exists' && !ctx.knownNpcs.some((n) => n.alive && n.sharedMemoryCount > 0)) {
      reasons.push('MISSING_FACT:shared_memory_exists');
    } else if (req === 'active_world_aftermath' && ctx.world.activeCrisisCount === 0) {
      reasons.push('MISSING_FACT:active_world_aftermath');
    } else if (req === 'valid_society_state') {
      // Phase 11.3 Living Society storylets always satisfy this once society context is present
    }
  }

  for (const forb of storylet.forbiddenFacts) {
    if (forb === 'gate_active' && ctx.firstGateOpened) {
      reasons.push('FORBIDDEN_FACT:gate_active');
    } else if (forb === 'awakened_prematurely' && ctx.player.ageMonths < 144 && ctx.player.awakened) {
      reasons.push('FORBIDDEN_FACT:awakened_prematurely');
    }
  }

  // Actor Binding: strictly living NPCs only (TEST 06, TEST 08)
  const boundActorIds: string[] = [ctx.player.characterId];
  for (const role of storylet.actorRoles) {
    if (role === 'player') continue;
    const match = ctx.knownNpcs.find(n => {
      if (!n.alive || !n.available || boundActorIds.includes(n.npcId)) return false;
      if (role === 'parent' || role === 'child' || role === 'friend') return n.role === role;
      const job = [n.role, n.archetype, n.careerId, n.occupation].join(' ');
      if (role === 'student') return n.ageMonths >= 72 && /student|นักเรียน|นักศึกษา/i.test(job);
      if (n.ageMonths < 216) return false;
      switch (role) {
        case 'mentor': return /mentor|teacher|อาจารย์|ครู/i.test(job);
        case 'org_rep': return /org_rep|guild_leader|city_leader|employer|political_actor|หัวหน้ากิลด์/i.test(job);
        case 'merchant': return /merchant|trader|พ่อค้า|แม่ค้า|ค้าขาย/i.test(job);
        case 'scholar': return /scholar|researcher|นักวิชาการ|นักวิจัย|ปราชญ์/i.test(job);
        case 'artisan': return /artisan|smith|craft|ช่าง/i.test(job);
        case 'healer': return /healer|doctor|medic|แพทย์|หมอ|ผู้รักษา/i.test(job);
        case 'guildmate': return /guildmate|guild_member|สมาชิกกิลด์/i.test(job);
        default: return n.role === role;
      }
    });
    if (match) {
      boundActorIds.push(match.npcId);
    } else {
      reasons.push(`MISSING_LIVING_ACTOR_ROLE:${role}`);
    }
  }

  return { eligible: reasons.length === 0, reasons, boundActorIds };
}

export function evaluateBlueprintEligibility(
  bp: NarrativeActionBlueprint,
  ctx: DeepNarrativeContext,
  hasBoundNpc: boolean
): { feasible: boolean; reasons: string[] } {
  const reasons: string[] = [];
  const e = bp.eligibility;
  if (e.minAgeMonths !== undefined && ctx.player.ageMonths < e.minAgeMonths) {
    reasons.push('AGE_TOO_YOUNG');
  }
  if (e.maxAgeMonths !== undefined && ctx.player.ageMonths > e.maxAgeMonths) {
    reasons.push('AGE_EXCEEDED');
  }
  if (e.minMoney !== undefined && ctx.player.money < e.minMoney) {
    reasons.push('INSUFFICIENT_MONEY');
  }
  if ((bp.resourceCost.money || 0) > ctx.player.money) {
    reasons.push('CANNOT_AFFORD_COST');
  }
  if (e.minInt !== undefined && ctx.player.int < e.minInt) {
    reasons.push('INSUFFICIENT_INTELLIGENCE');
  }
  if (e.minCombat !== undefined && ctx.player.combat < e.minCombat) {
    reasons.push('INSUFFICIENT_COMBAT');
  }
  if (e.minCharisma !== undefined && ctx.player.charisma < e.minCharisma) {
    reasons.push('INSUFFICIENT_CHARISMA');
  }
  if (e.requiresAwakened && (!ctx.player.awakened || ctx.player.ageMonths < 144)) {
    reasons.push('REQUIRES_AWAKENED');
  }
  if (e.requiresFirstGateOpened && !ctx.firstGateOpened) {
    reasons.push('REQUIRES_FIRST_GATE');
  }
  if (e.requiresKnownActor && !hasBoundNpc) {
    reasons.push('REQUIRES_KNOWN_LIVING_ACTOR');
  }
  return { feasible: reasons.length === 0, reasons };
}

// =========================================================================
// 5. DEVELOPER STORY AUTHORING & VALIDATION TOOLS (Section 38)
// Strictly runs on an isolated cloned snapshot — NEVER mutates live save!
// =========================================================================
export class StoryAuthoringTools2 {
  public static previewScenarioOnTestSnapshot(
    baseState: GameState,
    contextOverrides?: {
      ageMonths?: number;
      worldType?: 'isekai' | 'hunter';
      firstGateOpened?: boolean;
      money?: number;
      intelligence?: number;
      focus?: GameState['currentFocus'];
    }
  ): StoryAuthoringPreviewResult {
    // Deep clone into an isolated snapshot so real save is NEVER touched
    const snapshot: GameState = JSON.parse(JSON.stringify(baseState));
    if (contextOverrides) {
      if (contextOverrides.ageMonths !== undefined) {
        snapshot.character.ageMonths = contextOverrides.ageMonths;
      }
      if (contextOverrides.worldType !== undefined) {
        snapshot.character.world = contextOverrides.worldType;
      }
      if (contextOverrides.firstGateOpened !== undefined) {
        snapshot.world.firstGateOpened = contextOverrides.firstGateOpened;
      }
      if (contextOverrides.money !== undefined) {
        snapshot.character.stats.money = contextOverrides.money;
      }
      if (contextOverrides.intelligence !== undefined) {
        snapshot.character.stats.int = contextOverrides.intelligence;
      }
      if (contextOverrides.focus !== undefined) {
        snapshot.currentFocus = contextOverrides.focus;
      }
    }

    const e2 = snapshot.engine2 as Engine2RuntimeState;
    const ctx = buildDeepNarrativeContext(snapshot, e2);
    const eligibleStorylets: StoryAuthoringPreviewResult['eligibleStorylets'] = [];
    const rejectedStorylets: StoryAuthoringPreviewResult['rejectedStorylets'] = [];

    for (const st of NarrativeContentRegistry2.getAllStorylets()) {
      const check = evaluateStoryletHardEligibility(st, ctx);
      if (check.eligible) {
        const hasNpc = check.boundActorIds.length > 1;
        const feasibleBps = st.actionBlueprintIds.filter((bpId) => {
          const bp = NarrativeContentRegistry2.getBlueprintById(bpId);
          if (!bp) return false;
          return evaluateBlueprintEligibility(bp, ctx, hasNpc).feasible;
        });
        if (feasibleBps.length > 0) {
          eligibleStorylets.push({
            storyletId: st.storyletId,
            semanticFamilyId: st.semanticFamilyId,
            titleTh: st.titleTemplateTh,
            boundActorIds: check.boundActorIds,
            feasibleBlueprintIds: feasibleBps,
            affectedArcIds: st.arcTemplateId ? [st.arcTemplateId] : []
          });
        } else {
          rejectedStorylets.push({
            storyletId: st.storyletId,
            reasons: ['NO_FEASIBLE_ACTION_BLUEPRINTS']
          });
        }
      } else {
        rejectedStorylets.push({
          storyletId: st.storyletId,
          reasons: check.reasons
        });
      }
    }

    return {
      contextSummary: ctx,
      eligibleStorylets,
      rejectedStorylets,
      activeIntersections: e2.infiniteNarrative?.intersections.filter((i) => i.status === 'ACTIVE') || []
    };
  }

  public static inspectStoryArcGraph(arcTemplateId: string): {
    template: StoryArcTemplate2 | null;
    nodes: Array<{ stateId: string; stage: string; isTerminal: boolean }>;
    edges: Array<{ from: string; to: string; approachId: string }>;
  } {
    const tpl = NarrativeContentRegistry2.getStoryArcTemplateById(arcTemplateId) || null;
    if (!tpl) return { template: null, nodes: [], edges: [] };
    const nodes = tpl.states.map((s) => ({
      stateId: s.stateId,
      stage: s.stage,
      isTerminal: Boolean(s.isTerminal)
    }));
    const edges = tpl.states.flatMap((s) =>
      s.allowedTransitions.map((t) => ({
        from: s.stateId,
        to: t.toStateId,
        approachId: t.approachId
      }))
    );
    return { template: tpl, nodes, edges };
  }

  public static browseSemanticFamilies(): Array<{
    semanticFamilyId: string;
    storyletIds: string[];
    worldScope: string;
  }> {
    const map = new Map<string, { storyletIds: string[]; worldScope: string }>();
    for (const st of NarrativeContentRegistry2.getAllStorylets()) {
      const curr = map.get(st.semanticFamilyId);
      if (curr) curr.storyletIds.push(st.storyletId);
      else map.set(st.semanticFamilyId, { storyletIds: [st.storyletId], worldScope: st.worldScope });
    }
    return Array.from(map.entries()).map(([semanticFamilyId, v]) => ({
      semanticFamilyId,
      storyletIds: v.storyletIds,
      worldScope: v.worldScope
    }));
  }

  public static validateContentBundle() {
    return compileAndValidateNarrativeContent();
  }

  public static getCausalTraceForEntity(state: GameState, entityId: string): CausalRecord[] {
    const e2 = state.engine2;
    if (!e2) return [];
    return e2.causalHistory.filter((r) => r.actorIds.includes(entityId)).slice(0, 30);
  }

  /** Section 38 Tool: Storylet Inspector (read-only registry inspection) */
  public static inspectStorylet(storyletId: string): {
    storylet: NarrativeStoryletArchetype2 | null;
    linkedArcTemplate: StoryArcTemplate2 | null;
    blueprints: NarrativeActionBlueprint[];
    outgoingFollowUpRuleIds: string[];
  } {
    const storylet = NarrativeContentRegistry2.getStoryletById(storyletId) || null;
    if (!storylet) {
      return { storylet: null, linkedArcTemplate: null, blueprints: [], outgoingFollowUpRuleIds: [] };
    }
    const linkedArcTemplate = storylet.arcTemplateId
      ? NarrativeContentRegistry2.getStoryArcTemplateById(storylet.arcTemplateId) || null
      : null;
    const blueprints = storylet.actionBlueprintIds
      .map((id) => NarrativeContentRegistry2.getBlueprintById(id))
      .filter((bp): bp is NarrativeActionBlueprint => Boolean(bp));
    const blueprintIntents = new Set(blueprints.map((bp) => bp.intent));
    const outgoingFollowUpRuleIds = NarrativeContentRegistry2.getAllFollowUpRules()
      .filter(
        (r) =>
          blueprintIntents.has(r.triggerIntent) ||
          r.triggerIntent === storylet.scenarioIntent
      )
      .map((r) => r.ruleId);
    return { storylet, linkedArcTemplate, blueprints, outgoingFollowUpRuleIds };
  }

  /** Section 38 Tool: Actor Binding & Eligibility Inspector (snapshot-isolated, zero live mutation) */
  public static inspectActorBindings(
    baseState: GameState,
    storyletId: string,
    contextOverrides?: {
      ageMonths?: number;
      worldType?: 'isekai' | 'hunter';
      firstGateOpened?: boolean;
      money?: number;
      intelligence?: number;
      focus?: GameState['currentFocus'];
    }
  ): {
    storyletId: string;
    eligible: boolean;
    reasons: string[];
    requiredRoles: string[];
    boundActors: Array<{ actorId: string; name: string; alive: boolean; role: string }>;
  } {
    const storylet = NarrativeContentRegistry2.getStoryletById(storyletId);
    if (!storylet) {
      return {
        storyletId,
        eligible: false,
        reasons: ['STORYLET_NOT_FOUND'],
        requiredRoles: [],
        boundActors: []
      };
    }
    const snapshot: GameState = JSON.parse(JSON.stringify(baseState));
    if (contextOverrides) {
      if (contextOverrides.ageMonths !== undefined) snapshot.character.ageMonths = contextOverrides.ageMonths;
      if (contextOverrides.worldType !== undefined) snapshot.character.world = contextOverrides.worldType;
      if (contextOverrides.firstGateOpened !== undefined) snapshot.world.firstGateOpened = contextOverrides.firstGateOpened;
      if (contextOverrides.money !== undefined) snapshot.character.stats.money = contextOverrides.money;
      if (contextOverrides.intelligence !== undefined) snapshot.character.stats.int = contextOverrides.intelligence;
      if (contextOverrides.focus !== undefined) snapshot.currentFocus = contextOverrides.focus;
    }
    const e2 = snapshot.engine2 as Engine2RuntimeState;
    const ctx = buildDeepNarrativeContext(snapshot, e2);
    const check = evaluateStoryletHardEligibility(storylet, ctx);
    const npcById = new Map(snapshot.npcs.map((n) => [n.id, n]));
    const boundActors = check.boundActorIds.map((id) => {
      if (id === ctx.player.characterId) {
        return { actorId: id, name: snapshot.character.name, alive: snapshot.status !== 'DEAD', role: 'player' };
      }
      const npc = npcById.get(id);
      return {
        actorId: id,
        name: npc?.name || 'unknown',
        alive: Boolean(npc?.alive),
        role: npc?.role || 'unknown'
      };
    });
    return {
      storyletId,
      eligible: check.eligible,
      reasons: check.reasons,
      requiredRoles: [...storylet.actorRoles],
      boundActors
    };
  }

  /** Section 38 Tool: Choice Blueprint Validator (snapshot-isolated, zero live mutation) */
  public static validateChoiceBlueprints(
    baseState: GameState,
    storyletId: string,
    contextOverrides?: {
      ageMonths?: number;
      worldType?: 'isekai' | 'hunter';
      firstGateOpened?: boolean;
      money?: number;
      intelligence?: number;
    }
  ): {
    storyletId: string;
    totalBlueprints: number;
    feasibleCount: number;
    evaluations: Array<{
      blueprintId: string;
      actionVerbTh: string;
      feasible: boolean;
      reasons: string[];
    }>;
  } {
    const storylet = NarrativeContentRegistry2.getStoryletById(storyletId);
    if (!storylet) {
      return { storyletId, totalBlueprints: 0, feasibleCount: 0, evaluations: [] };
    }
    const snapshot: GameState = JSON.parse(JSON.stringify(baseState));
    if (contextOverrides) {
      if (contextOverrides.ageMonths !== undefined) snapshot.character.ageMonths = contextOverrides.ageMonths;
      if (contextOverrides.worldType !== undefined) snapshot.character.world = contextOverrides.worldType;
      if (contextOverrides.firstGateOpened !== undefined) snapshot.world.firstGateOpened = contextOverrides.firstGateOpened;
      if (contextOverrides.money !== undefined) snapshot.character.stats.money = contextOverrides.money;
      if (contextOverrides.intelligence !== undefined) snapshot.character.stats.int = contextOverrides.intelligence;
    }
    const e2 = snapshot.engine2 as Engine2RuntimeState;
    const ctx = buildDeepNarrativeContext(snapshot, e2);
    const hardCheck = evaluateStoryletHardEligibility(storylet, ctx);
    const hasNpc = hardCheck.boundActorIds.length > 1;
    const evaluations = storylet.actionBlueprintIds.map((bpId) => {
      const bp = NarrativeContentRegistry2.getBlueprintById(bpId);
      if (!bp) {
        return { blueprintId: bpId, actionVerbTh: 'MISSING', feasible: false, reasons: ['BLUEPRINT_NOT_FOUND'] };
      }
      const evalRes = evaluateBlueprintEligibility(bp, ctx, hasNpc);
      return {
        blueprintId: bpId,
        actionVerbTh: bp.labelTh,
        feasible: evalRes.feasible,
        reasons: evalRes.reasons
      };
    });
    return {
      storyletId,
      totalBlueprints: evaluations.length,
      feasibleCount: evaluations.filter((e) => e.feasible).length,
      evaluations
    };
  }

  /** Section 38 Tool: Story Intersection Debugger (strictly read-only) */
  public static debugStoryIntersections(baseState: GameState): {
    activeIntersections: NonNullable<Engine2RuntimeState['infiniteNarrative']>['intersections'];
    resolvedIntersectionsCount: number;
    activeArcPairsWithOverlap: Array<{
      arcAId: string;
      arcBId: string;
      sharedActorIds: string[];
      sharedScope: boolean;
    }>;
    availablePatternCount: number;
  } {
    const nar = baseState.engine2?.infiniteNarrative;
    const activeIntersections = (nar?.intersections || []).filter((i) => i.status === 'ACTIVE');
    const resolvedIntersectionsCount = (nar?.intersections || []).filter((i) => i.status !== 'ACTIVE').length;
    const activeArcs = (nar?.storyArcs || []).filter((a) => a.status === 'ACTIVE' || a.status === 'WAITING');
    const activeArcPairsWithOverlap: Array<{
      arcAId: string;
      arcBId: string;
      sharedActorIds: string[];
      sharedScope: boolean;
    }> = [];
    for (let i = 0; i < activeArcs.length; i++) {
      for (let j = i + 1; j < activeArcs.length; j++) {
        const a = activeArcs[i];
        const b = activeArcs[j];
        const sharedActorIds = a.participantIds.filter((id) => b.participantIds.includes(id));
        if (sharedActorIds.length > 0 || a.scope === b.scope) {
          activeArcPairsWithOverlap.push({
            arcAId: a.arcId,
            arcBId: b.arcId,
            sharedActorIds,
            sharedScope: a.scope === b.scope
          });
        }
      }
    }
    return {
      activeIntersections,
      resolvedIntersectionsCount,
      activeArcPairsWithOverlap,
      availablePatternCount: NarrativeContentRegistry2.getAllIntersectionPatterns().length
    };
  }

  /** Section 40 Tool: Narrative Diagnostics & Trace Viewer (strictly read-only) */
  public static inspectNarrativeDiagnostics(baseState: GameState, limit: number = 20): {
    worldMonth: number;
    pacingPhase: string;
    personalThemeId: string;
    activeArcCount: number;
    archivedArcCount: number;
    openOpportunityCount: number;
    activeQuestCount: number;
    activeIntersectionCount: number;
    semanticCooldownCount: number;
    totalTraces: number;
    recentTraces: NonNullable<Engine2RuntimeState['infiniteNarrative']>['diagnostics'];
    compilerValid: boolean;
  } {
    const nar = baseState.engine2?.infiniteNarrative;
    const traces = nar?.diagnostics || [];
    const compiler = compileAndValidateNarrativeContent();
    return {
      worldMonth: baseState.tick,
      pacingPhase: nar?.pacingPhase || 'QUIET',
      personalThemeId: nar?.personalMainStory.activeThemeId || 'THEME_01_FINDING_DREAM',
      activeArcCount: (nar?.storyArcs || []).filter((a) => a.status === 'ACTIVE' || a.status === 'WAITING').length,
      archivedArcCount: (nar?.archivedStoryArcs || []).length,
      openOpportunityCount: (nar?.opportunities || []).filter((o) => o.status === 'OPEN').length,
      activeQuestCount: (nar?.dynamicQuests || []).filter((q) => q.status === 'ACTIVE' || q.status === 'OPEN').length,
      activeIntersectionCount: (nar?.intersections || []).filter((i) => i.status === 'ACTIVE').length,
      semanticCooldownCount: (nar?.semanticHistory || []).filter((m) => baseState.tick - m.worldMonth <= 18).length,
      totalTraces: traces.length,
      recentTraces: traces.slice(0, Math.max(1, limit)),
      compilerValid: compiler.valid
    };
  }
}
