import {
  AchievementCategory,
  ContentCompletionAuditReport,
  DevQAFixturePresetId,
  FTUETutorialStep,
  GameAchievementRecord,
  GameState,
  LifeTimelineStageSummary,
  RankTier,
  WorldType
} from '../types/game';
import { ALL_EVENTS, getEventLibraryStats } from '../data/events';
import { SKILLS_DATA } from '../data/skills';
import {
  ALL_MAIN_STORY_ENDINGS,
  ALL_STORY_NODES,
  HUNTER_MAIN_STORY_NODES,
  HUNTER_SIDE_STORY_NODES,
  ISEKAI_MAIN_STORY_NODES,
  ISEKAI_SIDE_STORY_NODES
} from '../data/mainStoryCatalog';
import { DEATH_SCENARIO_CATALOG } from '../data/previousLifeCatalog';
import { GameEngine } from './GameEngine';
import { TimeEngine } from './TimeEngine';
import {
  getStorage,
  PHASE_88_CONTENT_VERSION,
  PHASE_88_GAME_VERSION,
  PHASE_88_SAVE_SCHEMA_VERSION
} from './Phase88SaveAndSettingsEngine';

export const GAME_RELEASE_VERSION = PHASE_88_GAME_VERSION; // '1.0.0-rc.1'
export const SAVE_SCHEMA_VERSION = PHASE_88_SAVE_SCHEMA_VERSION; // '8.8.0'
export const CONTENT_RELEASE_VERSION = PHASE_88_CONTENT_VERSION; // '1.0.0-offline-thai'

const FTUE_COMPLETED_STORAGE_KEY = 'oltw_ftue_completed_v1';

const RANK_SCORE: Record<RankTier, number> = {
  NONE: 0,
  F: 1,
  E: 2,
  D: 3,
  C: 4,
  B: 5,
  A: 6,
  S: 7,
  SS: 8,
  SSS: 9
};

import { PHASE10_TUTORIAL_STEPS } from '../data/phase10RecoveryAndGapCatalog';

export const PHASE9_FTUE_STEPS: FTUETutorialStep[] = PHASE10_TUTORIAL_STEPS.map((s) => ({
  stepNumber: s.stepNumber,
  titleThai: s.titleTh,
  subtitleThai: s.subtitleTh,
  explanationThai: s.explanationTh,
  highlightBadgeThai: s.uiZoneBadgeTh,
  tipThai: s.actionableTipTh
}));

export class Phase9ReleaseEngine {
  // ============================================================================
  // 1. FIRST-TIME USER EXPERIENCE (FTUE) TUTORIAL MANAGER (Section 4)
  // ============================================================================
  public static isFTUECompleted(): boolean {
    try {
      return getStorage().getItem(FTUE_COMPLETED_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  }

  public static markFTUECompleted(): void {
    try {
      getStorage().setItem(FTUE_COMPLETED_STORAGE_KEY, 'true');
    } catch {
      // ignore
    }
  }

  public static resetFTUEStatus(): void {
    try {
      getStorage().removeItem(FTUE_COMPLETED_STORAGE_KEY);
    } catch {
      // ignore
    }
  }

  public static getFTUESteps(): FTUETutorialStep[] {
    return PHASE9_FTUE_STEPS;
  }

  // ============================================================================
  // 2. 6-STAGE LIFE TIMELINE BUILDER (Section 16 — Real History Only)
  // ============================================================================
  public static buildSixStageLifeTimeline(state: GameState): LifeTimelineStageSummary[] {
    const finalAgeYears = TimeEngine.getAgeYears(state.character.ageMonths);
    const logs = Array.isArray(state.lifeLog) ? state.lifeLog : [];
    const majorEvents = Array.isArray(state.storyMemory?.majorLifeEvents)
      ? state.storyMemory.majorLifeEvents
      : [];
    const relMemories = Array.isArray(state.storyMemory?.relationshipMemory)
      ? state.storyMemory.relationshipMemory
      : [];
    const eduHistory = Array.isArray(state.educationHistory) ? state.educationHistory : [];

    const stageDefs: {
      stageKey: LifeTimelineStageSummary['stageKey'];
      stageLabelThai: string;
      ageRangeText: string;
      minAgeYears: number;
      maxAgeYears: number | null;
      defaultThemeThai: string;
    }[] = [
      {
        stageKey: 'CHILDHOOD_0_5',
        stageLabelThai: '1. วัยเด็กตอนต้น (0–5 ปี)',
        ageRangeText: 'อายุ 0–5 ปี',
        minAgeYears: 0,
        maxAgeYears: 5,
        defaultThemeThai: `เติบโตใน${state.character.familyBackground} (${state.character.socialClass})`
      },
      {
        stageKey: 'SCHOOL_6_11',
        stageLabelThai: '2. วัยเรียนและการเรียนรู้พื้นฐาน (6–11 ปี)',
        ageRangeText: 'อายุ 6–11 ปี',
        minAgeYears: 6,
        maxAgeYears: 11,
        defaultThemeThai: 'ช่วงเวลาแห่งการเรียนรู้พื้นฐาน การค้นพบพรสวรรค์ และการสร้างมิตรภาพวัยเยาว์'
      },
      {
        stageKey: 'EARLY_CAREER_12_17',
        stageLabelThai: '3. วัยรุ่นและจุดเริ่มต้นเส้นทาง (12–17 ปี)',
        ageRangeText: 'อายุ 12–17 ปี',
        minAgeYears: 12,
        maxAgeYears: 17,
        defaultThemeThai:
          state.character.world === 'isekai'
            ? 'พิธีประเมินพรศักดิ์สิทธิ์และการเริ่มต้นฝึกฝนวิชาชีพ'
            : 'ช่วงเกณฑ์ประเมินการตื่นพลังและการเลือกสายการศึกษา/อาชีพเบื้องต้น'
      },
      {
        stageKey: 'ACHIEVEMENT_18_30',
        stageLabelThai: '4. วัยหนุ่มสาวและสร้างความสำเร็จ (18–30 ปี)',
        ageRangeText: 'อายุ 18–30 ปี',
        minAgeYears: 18,
        maxAgeYears: 30,
        defaultThemeThai: 'การก้าวสู่อาชีพเต็มตัว การสร้างชื่อเสียง และการเผชิญบททดสอบสำคัญของโลก'
      },
      {
        stageKey: 'MIDDLE_AGE_31_50',
        stageLabelThai: '5. วัยกลางคนและความมั่นคง (31–50 ปี)',
        ageRangeText: 'อายุ 31–50 ปี',
        minAgeYears: 31,
        maxAgeYears: 50,
        defaultThemeThai: 'การลงหลักปักฐาน ครอบครัว การบริหารทรัพย์สิน และบทบาทระดับผู้นำ'
      },
      {
        stageKey: 'LATE_LIFE_51_PLUS',
        stageLabelThai: '6. บั้นปลายชีวิตและมรดก (51+ ปี)',
        ageRangeText: 'อายุ 51 ปีขึ้นไป',
        minAgeYears: 51,
        maxAgeYears: null,
        defaultThemeThai: 'การถ่ายทอดภูมิปัญญา การดูแลมรดก และบทสรุปแห่งตำนานชีวิต'
      }
    ];

    return stageDefs.map((def) => {
      const inRange = (ageY: number) =>
        ageY >= def.minAgeYears && (def.maxAgeYears === null || ageY <= def.maxAgeYears);

      const reached = finalAgeYears >= def.minAgeYears;
      if (!reached) {
        return {
          stageKey: def.stageKey,
          stageLabelThai: def.stageLabelThai,
          ageRangeText: def.ageRangeText,
          minAgeYears: def.minAgeYears,
          maxAgeYears: def.maxAgeYears,
          reached: false,
          headlineSummary: 'สิ้นอายุขัยก่อนเข้าสู่ช่วงวัยนี้',
          keyEvents: [],
          keyRelationships: [],
          careerOrEducationNote: '-'
        };
      }

      // Collect major events in this age bracket from real history
      const stageMajorEvents = majorEvents
        .filter((ev) => inRange(ev.ageYears))
        .map((ev) => `อายุ ${ev.ageYears} ปี: ${ev.title} — ${ev.choiceText || ev.outcomeText}`);

      // Also check major lifeLog entries in this bracket
      const stageMajorLogs = logs
        .filter(
          (l) =>
            inRange(l.ageYears) &&
            (l.isMajor ||
              l.category === 'milestone' ||
              l.category === 'career' ||
              l.category === 'rank' ||
              l.category === 'choice')
        )
        .map((l) => `อายุ ${l.ageYears} ปี: ${l.title}`);

      const combinedEvents = Array.from(new Set([...stageMajorEvents, ...stageMajorLogs])).slice(
        0,
        4
      );

      // Relationships formed or updated in this stage
      const stageRels = relMemories
        .filter((rm) => inRange(rm.ageYears))
        .map((rm) => `${rm.npcName}: ${rm.summary}`);
      const uniqueRels = Array.from(new Set(stageRels)).slice(0, 3);

      // Education or Career notes in this stage
      const stageEdu = eduHistory
        .filter((ed) => inRange(ed.graduatedAgeYears))
        .map((ed) => `สำเร็จการศึกษาจาก${ed.institutionName} (อายุ ${ed.graduatedAgeYears} ปี)`);

      const stageCareerLogs = logs
        .filter((l) => inRange(l.ageYears) && (l.category === 'career' || l.category === 'rank'))
        .map((l) => l.title);

      const careerOrEduList = [...stageEdu, ...stageCareerLogs];
      const careerOrEducationNote =
        careerOrEduList.length > 0
          ? careerOrEduList[0]
          : def.minAgeYears >= 18
          ? `ประกอบอาชีพ${state.character.careerName} (Rank ${state.character.rank})`
          : def.defaultThemeThai;

      const headlineSummary =
        combinedEvents.length > 0
          ? `ผ่านเหตุการณ์สำคัญ ${combinedEvents.length} เหตุการณ์ (${combinedEvents[0]})`
          : def.defaultThemeThai;

      return {
        stageKey: def.stageKey,
        stageLabelThai: def.stageLabelThai,
        ageRangeText: def.ageRangeText,
        minAgeYears: def.minAgeYears,
        maxAgeYears: def.maxAgeYears,
        reached: true,
        headlineSummary,
        keyEvents:
          combinedEvents.length > 0
            ? combinedEvents
            : [`ใช้ชีวิตและฝึกฝนตามเส้นทาง (${def.defaultThemeThai})`],
        keyRelationships: uniqueRels,
        careerOrEducationNote
      };
    });
  }

  // ============================================================================
  // 3. CONDITION-VERIFIED ACHIEVEMENTS & LIFE TITLES (Section 17)
  // ============================================================================
  public static evaluateAchievements(state: GameState): GameAchievementRecord[] {
    const char = state.character;
    const ageYears = TimeEngine.getAgeYears(char.ageMonths);
    const highestRankScore = Math.max(
      RANK_SCORE[char.rank] || 0,
      RANK_SCORE[state.highestRankAchieved] || 0
    );
    const netWorth = state.personalFinances?.netWorth ?? char.stats.money ?? 0;

    // Close friends / high affection NPCs
    const closeFriends = state.npcs.filter(
      (n) =>
        n.affection >= 75 &&
        (n.role === 'friend' || n.role === 'guildmate' || n.role === 'mentor')
    );

    // Family / Spouse / Children
    const hasSpouse = Boolean(
      state.familyRelationships?.some((r) => r.relation === 'spouse' && !r.divorcedAtTick) ||
        state.npcs.some((n) => n.role === 'spouse' || n.relationshipTags?.includes('Spouse'))
    );
    const childrenCount =
      (state.childrenIds?.length || 0) +
      (state.familyRelationships?.filter((r) => r.relation === 'child').length || 0);
    const familyStability = state.household?.familyStability ?? 50;

    // Starting from humble origin & building wealth
    const startedHumble =
      char.wealthTier === 'destitute' ||
      char.wealthTier === 'poor' ||
      state.worldGenesis?.familyOriginType === 'HUMBLE_WORKING_FAMILY';
    const builtWealthFromZero = startedHumble && netWorth >= 15000;

    // Mentor / Teacher / Knowledge transfer
    const isEducatorOrMentor =
      char.careerId.includes('scholar') ||
      char.careerId.includes('research') ||
      char.careerId.includes('advisor') ||
      Boolean(state.careerProgress?.isAdvisor) ||
      state.npcs.some((n) =>
        n.socialLinks?.some(
          (link) => link.relationType === 'mentor_student' && link.strength >= 50
        )
      ) ||
      char.skills.some((s) => s.id === 'skill_scholarship' && s.level >= 5);

    // Isekai specific checks
    const hasPreviousLifeMemory =
      char.world === 'isekai' &&
      Boolean(
        state.previousLife &&
          (state.storyFlags['previous_life_insight_used'] ||
            state.storyMemory.majorLifeEvents.length >= 1)
      );
    const isMasterMage =
      char.world === 'isekai' &&
      (char.magicMasteryRank === 'Master' ||
        char.magicMasteryRank === 'Grandmaster' ||
        char.skills.filter((s) => s.level >= 6).length >= 3);
    const isVeteranAdventurer =
      char.world === 'isekai' &&
      (highestRankScore >= RANK_SCORE['B'] || state.dungeonReports.length >= 4);
    const isCommerceLeader =
      char.world === 'isekai' &&
      ((state.businessRegistry?.filter((b) => b.status === 'ACTIVE' || b.status === 'EXPANDING')
        .length || 0) >= 1 ||
        (char.careerId.includes('merchant') && netWorth >= 25000));
    const changedKingdom =
      char.world === 'isekai' &&
      ((state.storyMemory?.worldImpacts?.length || 0) >= 2 ||
        (state.worldStory?.playerParticipationCount || 0) >= 2);

    // Hunter specific checks
    const isHunterAwakened =
      char.world === 'hunter' && (char.awakened || char.awakeningStage === 'AWAKENED');
    const isCertifiedHunter =
      char.world === 'hunter' &&
      isHunterAwakened &&
      (Boolean(char.hunterRegistered) || highestRankScore >= RANK_SCORE['E']);
    const isGateExpert =
      char.world === 'hunter' &&
      (highestRankScore >= RANK_SCORE['A'] ||
        state.dungeonReports.filter((r) => r.status === 'SUCCESS').length >= 5);
    const isGuildLeader =
      char.world === 'hunter' &&
      (char.factionRole === 'leader' ||
        char.careerId.includes('guild_master') ||
        (highestRankScore >= RANK_SCORE['S'] && (char.guildReputation || 0) >= 70));
    const isHistoricResearcher =
      char.world === 'hunter' &&
      (char.careerId.includes('research') ||
        char.skills.some((s) => s.id === 'skill_core_engineering' && s.level >= 4) ||
        (char.stats.int >= 75 && (state.world.knowledgeLevel || 0) >= 65));

    // World Impact checks
    const savedNpcLife =
      Boolean(
        state.storyMemory?.relationshipMemory?.some(
          (rm) =>
            rm.actionTag.toLowerCase().includes('save') ||
            rm.actionTag.toLowerCase().includes('help') ||
            rm.actionTag.toLowerCase().includes('rescue') ||
            rm.summary.includes('ช่วยชีวิต') ||
            rm.summary.includes('ปกป้อง') ||
            rm.affectionDelta >= 15
        )
      ) ||
      Boolean(
        state.causalConsequenceLedger?.some(
          (c) =>
            c.effectType === 'NPC' &&
            (c.summary.includes('ช่วย') || c.summary.includes('รอดชีวิต') || c.summary.includes('สนับสนุน'))
        )
      );

    const trustedAlly =
      state.npcs.filter((n) => (n.trust ?? n.affection) >= 70).length >= 2 ||
      state.world.factions.some((f) => f.playerReputation >= 50);

    const historyShaper =
      (state.butterflyLedger?.filter((b) => b.triggeredConsequences.length > 0).length || 0) >= 1 ||
      (state.causalConsequenceLedger?.filter((c) => c.status === 'APPLIED').length || 0) >= 2 ||
      (state.storyMemory?.worldImpacts?.length || 0) >= 2;

    const crisisResolver =
      Boolean(state.world.activeCrises?.some((c) => c.resolved)) ||
      state.worldStory?.status === 'COMPLETED' ||
      state.worldStory?.status === 'RESOLVED_EARLY' ||
      Boolean(
        state.storyMemory?.majorLifeEvents?.some(
          (e) => e.eventId.includes('crisis') || e.eventId.includes('act')
        )
      );

    const catalog: {
      id: string;
      title: string;
      category: AchievementCategory;
      categoryLabelThai: string;
      description: string;
      conditionSummaryThai: string;
      unlocked: boolean;
      unlockEvidence?: string;
    }[] = [
      // COMMON LIFE ACHIEVEMENTS
      {
        id: 'ach_common_first_step',
        title: 'ก้าวแรกของชีวิต',
        category: 'COMMON_LIFE',
        categoryLabelThai: 'ชีวิตสามัญ (Common Life)',
        description: 'ผ่านพ้นวัยเยาว์และตัดสินใจเลือกเส้นทางสำคัญของตนเองเป็นครั้งแรก',
        conditionSummaryThai: 'มีอายุตั้งแต่ 12 ปีขึ้นไป และผ่านการตัดสินใจในเหตุการณ์สำคัญอย่างน้อย 1 ครั้ง',
        unlocked: ageYears >= 12 && state.storyMemory.majorLifeEvents.length >= 1,
        unlockEvidence:
          ageYears >= 12 && state.storyMemory.majorLifeEvents.length >= 1
            ? `ตัดสินใจเหตุการณ์สำคัญสะสม ${state.storyMemory.majorLifeEvents.length} ครั้ง`
            : undefined
      },
      {
        id: 'ach_common_lifelong_friendship',
        title: 'มิตรภาพตลอดชีวิต',
        category: 'COMMON_LIFE',
        categoryLabelThai: 'ชีวิตสามัญ (Common Life)',
        description: 'สร้างสายสัมพันธ์อันแน่นแฟ้นกับสหายหรือผู้ร่วมทางที่พร้อมเคียงข้างกัน',
        conditionSummaryThai: 'มี NPC สหาย/ร่วมปาร์ตี้/อาจารย์ ที่มีค่าความผูกพันตั้งแต่ 75 ขึ้นไป',
        unlocked: closeFriends.length >= 1,
        unlockEvidence:
          closeFriends.length >= 1
            ? `สหายคนสำคัญ: ${closeFriends.map((n) => n.name).slice(0, 2).join(', ')}`
            : undefined
      },
      {
        id: 'ach_common_warm_family',
        title: 'ครอบครัวที่อบอุ่น',
        category: 'COMMON_LIFE',
        categoryLabelThai: 'ชีวิตสามัญ (Common Life)',
        description: 'สร้างครอบครัวของตนเองหรือดูแลความมั่นคงของครัวเรือนอย่างอบอุ่น',
        conditionSummaryThai: 'สมรสหรือมีบุตร และรักษาความมั่นคงครอบครัว (Family Stability >= 60)',
        unlocked: (hasSpouse || childrenCount > 0) && familyStability >= 60,
        unlockEvidence:
          (hasSpouse || childrenCount > 0) && familyStability >= 60
            ? `ความมั่นคงครอบครัว ${familyStability}% (บุตร ${childrenCount} คน)`
            : undefined
      },
      {
        id: 'ach_common_from_zero',
        title: 'เริ่มต้นจากศูนย์',
        category: 'COMMON_LIFE',
        categoryLabelThai: 'ชีวิตสามัญ (Common Life)',
        description: 'ถือกำเนิดในครอบครัวฐานะยากลำบากแต่สามารถสร้างฐานะจนมั่งคั่งด้วยลำแข้งตนเอง',
        conditionSummaryThai: 'เริ่มจากครอบครัวฐานะยากจน/สามัญ และสร้างทรัพย์สินสุทธิ >= 15,000',
        unlocked: builtWealthFromZero,
        unlockEvidence: builtWealthFromZero
          ? `ทรัพย์สินสุทธิ ${netWorth.toLocaleString()} จากจุดเริ่มต้นฐานะยากจน`
          : undefined
      },
      {
        id: 'ach_common_knowledge_giver',
        title: 'ผู้ถ่ายทอดความรู้',
        category: 'COMMON_LIFE',
        categoryLabelThai: 'ชีวิตสามัญ (Common Life)',
        description: 'สั่งสมภูมิปัญญาและถ่ายทอดวิชาความรู้ให้แก่คนรุ่นหลังหรือสังคม',
        conditionSummaryThai: 'ประกอบอาชีพสายวิชาการ/ที่ปรึกษา หรือมีทักษะศาสตร์แห่งปัญญาชน Lv.5+',
        unlocked: isEducatorOrMentor,
        unlockEvidence: isEducatorOrMentor
          ? `บทบาท ${char.careerName} (INT ${char.stats.int})`
          : undefined
      },
      {
        id: 'ach_common_long_life',
        title: 'ชีวิตที่ยืนยาว',
        category: 'COMMON_LIFE',
        categoryLabelThai: 'ชีวิตสามัญ (Common Life)',
        description: 'ดูแลสุขภาพและผ่านร้อนผ่านหนาวจนมีอายุขัยยืนยาวถึงวัยชรา',
        conditionSummaryThai: 'มีอายุขัยตั้งแต่ 65 ปีขึ้นไป',
        unlocked: ageYears >= 65,
        unlockEvidence: ageYears >= 65 ? `มีอายุยืนยาวถึง ${ageYears} ปี` : undefined
      },

      // ISEKAI ACHIEVEMENTS
      {
        id: 'ach_isekai_past_life_rememberer',
        title: 'ผู้จดจำชีวิตก่อน',
        category: 'ISEKAI',
        categoryLabelThai: 'โลกแฟนตาซี (Isekai)',
        description: 'นำบทเรียนและความทรงจำจากโลกเดิมมาใช้กำหนดชะตาชีวิตใหม่ในเอลโดรา',
        conditionSummaryThai: 'เกิดใหม่ในโลก Isekai พร้อมบันทึกอดีตชาติและผ่านเหตุการณ์สำคัญในโลกใหม่',
        unlocked: hasPreviousLifeMemory,
        unlockEvidence: hasPreviousLifeMemory
          ? `อดีตชาติ: ${state.previousLife?.occupation || 'ผู้กลับชาติมาเกิด'}`
          : undefined
      },
      {
        id: 'ach_isekai_master_mage',
        title: 'นักเวทผู้เชี่ยวชาญ',
        category: 'ISEKAI',
        categoryLabelThai: 'โลกแฟนตาซี (Isekai)',
        description: 'ฝึกฝนศาสตร์เวทมนตร์หรือทักษะระดับสูงจนเป็นที่ยอมรับในดินแดนแฟนตาซี',
        conditionSummaryThai: 'อยู่ในโลก Isekai และบรรลุระดับ Archmage/Grand Magus หรือมีสกิล Lv.6+ ตั้งแต่ 3 สกิล',
        unlocked: isMasterMage,
        unlockEvidence: isMasterMage
          ? `ระดับเวท/ทักษะขั้นสูง (${char.skills.filter((s) => s.level >= 6).length} สกิล)`
          : undefined
      },
      {
        id: 'ach_isekai_veteran_adventurer',
        title: 'นักผจญภัยผู้มากประสบการณ์',
        category: 'ISEKAI',
        categoryLabelThai: 'โลกแฟนตาซี (Isekai)',
        description: 'พิชิตภารกิจและเขาวงกตในโลกแฟนตาซีจนก้าวขึ้นสู่ระดับแนวหน้า',
        conditionSummaryThai: 'อยู่ในโลก Isekai และขึ้นถึง Rank B ขึ้นไป หรือผ่านการสำรวจดันเจี้ยน >= 4 ครั้ง',
        unlocked: isVeteranAdventurer,
        unlockEvidence: isVeteranAdventurer
          ? `Rank สูงสุด ${state.highestRankAchieved || char.rank} (สำรวจดันเจี้ยน ${state.dungeonReports.length} ครั้ง)`
          : undefined
      },
      {
        id: 'ach_isekai_commerce_leader',
        title: 'ผู้นำสมาคมพาณิชย์',
        category: 'ISEKAI',
        categoryLabelThai: 'โลกแฟนตาซี (Isekai)',
        description: 'ก่อตั้งกิจการการค้าหรือสร้างเครือข่ายพาณิชย์ที่มั่งคั่งในราชอาณาจักร',
        conditionSummaryThai: 'อยู่ในโลก Isekai และเป็นเจ้าของกิจการที่ดำเนินการอยู่ หรือเป็นพ่อค้าที่มีทรัพย์สิน >= 25,000',
        unlocked: isCommerceLeader,
        unlockEvidence: isCommerceLeader
          ? `กิจการ ${(state.businessRegistry || []).length} แห่ง • ทรัพย์สิน ${netWorth.toLocaleString()}`
          : undefined
      },
      {
        id: 'ach_isekai_kingdom_changer',
        title: 'ผู้เปลี่ยนแปลงอาณาจักร',
        category: 'ISEKAI',
        categoryLabelThai: 'โลกแฟนตาซี (Isekai)',
        description: 'มีส่วนร่วมในการกำหนดทิศทางของราชอาณาจักรเอลโดราผ่านเหตุการณ์ระดับโลก',
        conditionSummaryThai: 'อยู่ในโลก Isekai และสร้างผลกระทบต่อโลก (World Impacts) หรือเข้าร่วมเนื้อเรื่องหลัก >= 2 ครั้ง',
        unlocked: changedKingdom,
        unlockEvidence: changedKingdom
          ? `สร้างผลกระทบต่ออาณาจักร ${state.storyMemory.worldImpacts.length} รายการ`
          : undefined
      },

      // HUNTER ACHIEVEMENTS
      {
        id: 'ach_hunter_awakened_power',
        title: 'พลังที่ตื่นขึ้น',
        category: 'HUNTER',
        categoryLabelThai: 'โลกฮันเตอร์ (Hunter)',
        description: 'ปลุกคลื่นพลังอีเธอร์ในร่างกายสำเร็จและก้าวพ้นขีดจำกัดของมนุษย์ธรรมดา',
        conditionSummaryThai: 'อยู่ในโลก Hunter และมีสถานะตื่นพลัง (Awakened)',
        unlocked: isHunterAwakened,
        unlockEvidence: isHunterAwakened ? `พลัง: ${char.blessingOrPowerName}` : undefined
      },
      {
        id: 'ach_hunter_certified',
        title: 'Hunter ผู้ได้รับการรับรอง',
        category: 'HUNTER',
        categoryLabelThai: 'โลกฮันเตอร์ (Hunter)',
        description: 'ขึ้นทะเบียนกับสมาคมฮันเตอร์และได้รับใบอนุญาตปฏิบัติการอย่างเป็นทางการ',
        conditionSummaryThai: 'อยู่ในโลก Hunter ตื่นพลังแล้ว และขึ้นทะเบียนฮันเตอร์หรือมี Rank ตั้งแต่ E ขึ้นไป',
        unlocked: isCertifiedHunter,
        unlockEvidence: isCertifiedHunter ? `ฮันเตอร์ Rank ${char.rank}` : undefined
      },
      {
        id: 'ach_hunter_gate_expert',
        title: 'ผู้เชี่ยวชาญแห่ง Gate',
        category: 'HUNTER',
        categoryLabelThai: 'โลกฮันเตอร์ (Hunter)',
        description: 'พิชิตภารกิจเคลียร์เกตและดันเจี้ยนระดับอันตรายได้อย่างเชี่ยวชาญ',
        conditionSummaryThai: 'อยู่ในโลก Hunter และขึ้นถึง Rank A ขึ้นไป หรือพิชิตเกตสำเร็จ >= 5 ครั้ง',
        unlocked: isGateExpert,
        unlockEvidence: isGateExpert
          ? `Rank สูงสุด ${state.highestRankAchieved || char.rank}`
          : undefined
      },
      {
        id: 'ach_hunter_guild_leader',
        title: 'ผู้นำกิลด์',
        category: 'HUNTER',
        categoryLabelThai: 'โลกฮันเตอร์ (Hunter)',
        description: 'ก้าวขึ้นสู่ตำแหน่งผู้นำกิลด์หรือฮันเตอร์ระดับแนวหน้าที่มีอิทธิพลสูง',
        conditionSummaryThai: 'อยู่ในโลก Hunter และดำรงตำแหน่งผู้นำกิลด์ หรือบรรลุ Rank S พร้อมชื่อเสียงกิลด์ >= 70',
        unlocked: isGuildLeader,
        unlockEvidence: isGuildLeader
          ? `บทบาท ${char.careerName} (Rank ${char.rank})`
          : undefined
      },
      {
        id: 'ach_hunter_historic_researcher',
        title: 'นักวิจัยผู้สร้างประวัติศาสตร์',
        category: 'HUNTER',
        categoryLabelThai: 'โลกฮันเตอร์ (Hunter)',
        description: 'ค้นคว้าวิจัยเทคโนโลยีแกนเวทและรอยแยกมิติจนยกระดับองค์ความรู้ของมนุษยชาติ',
        conditionSummaryThai: 'อยู่ในโลก Hunter สายวิจัย/วิศวกรรมเกต หรือมี INT >= 75 ร่วมกับระดับความรู้โลก >= 65',
        unlocked: isHistoricResearcher,
        unlockEvidence: isHistoricResearcher
          ? `ความรู้โลก ${state.world.knowledgeLevel || 50}% (INT ${char.stats.int})`
          : undefined
      },

      // WORLD IMPACT ACHIEVEMENTS
      {
        id: 'ach_world_lifesaver',
        title: 'ผู้ช่วยชีวิต',
        category: 'WORLD_IMPACT',
        categoryLabelThai: 'ผลกระทบต่อโลก (World Impact)',
        description: 'ยื่นมือเข้าช่วยเหลือหรือปกป้องชีวิตของ NPC จนเปลี่ยนชะตากรรมของพวกเขา',
        conditionSummaryThai: 'มีบันทึกความทรงจำการช่วยเหลือ/ปกป้อง NPC หรือผลลัพธ์ Causal Consequence ที่ช่วยชีวิตผู้อื่น',
        unlocked: savedNpcLife,
        unlockEvidence: savedNpcLife
          ? 'บันทึกสายสัมพันธ์ยืนยันการช่วยเหลือและปกป้องชีวิต NPC'
          : undefined
      },
      {
        id: 'ach_world_trusted_ally',
        title: 'พันธมิตรที่ไว้ใจได้',
        category: 'WORLD_IMPACT',
        categoryLabelThai: 'ผลกระทบต่อโลก (World Impact)',
        description: 'ได้รับความไว้วางใจระดับสูงจากทั้งบุคคลสำคัญและองค์กรหลักในโลก',
        conditionSummaryThai: 'มี NPC ที่ให้ความไว้วางใจ >= 70 อย่างน้อย 2 คน หรือมีชื่อเสียงในองค์กร/กิลด์ >= 50',
        unlocked: trustedAlly,
        unlockEvidence: trustedAlly
          ? 'ได้รับความไว้วางใจระดับสูงจากพันธมิตรและองค์กร'
          : undefined
      },
      {
        id: 'ach_world_history_shaper',
        title: 'ผู้เปลี่ยนเส้นทางประวัติศาสตร์',
        category: 'WORLD_IMPACT',
        categoryLabelThai: 'ผลกระทบต่อโลก (World Impact)',
        description: 'การตัดสินใจของคุณได้ก่อให้เกิดลูกโซ่ผลกระทบ (Butterfly Effect) ที่เปลี่ยนแปลงโลกอย่างแท้จริง',
        conditionSummaryThai: 'มีผลลัพธ์ Butterfly Ledger หรือ Causal Consequence ที่ส่งผลต่อโลกจริง',
        unlocked: historyShaper,
        unlockEvidence: historyShaper
          ? `ลูกโซ่ผลกระทบที่เกิดขึ้นจริง ${(state.causalConsequenceLedger || []).filter((c) => c.status === 'APPLIED').length} รายการ`
          : undefined
      },
      {
        id: 'ach_world_crisis_ender',
        title: 'ผู้มีบทบาทในการยุติวิกฤต',
        category: 'WORLD_IMPACT',
        categoryLabelThai: 'ผลกระทบต่อโลก (World Impact)',
        description: 'มีส่วนร่วมในการคลี่คลายวิกฤตการณ์ระดับโลกหรือบทสรุปเนื้อเรื่องหลัก',
        conditionSummaryThai: 'มีวิกฤตโลกที่ได้รับการแก้ไข หรือเนื้อเรื่องหลักบรรลุฉากจบ/คลี่คลาย',
        unlocked: crisisResolver,
        unlockEvidence: crisisResolver
          ? 'มีส่วนร่วมในการคลี่คลายวิกฤตการณ์สำคัญของโลก'
          : undefined
      }
    ];

    return catalog;
  }

  public static deriveLifeTitle(
    state: GameState,
    achievements: GameAchievementRecord[]
  ): string {
    const char = state.character;
    const unlockedIds = new Set(achievements.filter((a) => a.unlocked).map((a) => a.id));
    const highestRankScore = Math.max(
      RANK_SCORE[char.rank] || 0,
      RANK_SCORE[state.highestRankAchieved] || 0
    );

    if (unlockedIds.has('ach_world_crisis_ender') && highestRankScore >= RANK_SCORE['S']) {
      return char.world === 'isekai'
        ? 'วีรชนผู้พลิกชะตาราชอาณาจักรเอลโดรา'
        : 'ฮันเตอร์ระดับตำนานผู้กอบกู้วิกฤตมิติ';
    }
    if (unlockedIds.has('ach_isekai_kingdom_changer') || unlockedIds.has('ach_world_history_shaper')) {
      return char.world === 'isekai'
        ? 'ผู้จารึกหน้าประวัติศาสตร์บทใหม่แห่งต่างโลก'
        : 'ผู้กำหนดทิศทางยุคสมัยแห่งรอยแยกเกต';
    }
    if (unlockedIds.has('ach_hunter_guild_leader') || highestRankScore >= RANK_SCORE['S']) {
      return char.world === 'isekai'
        ? `จอมทัพแนวหน้าผู้เกรียงไกร (${char.careerName})`
        : `ฮันเตอร์ระดับสูงสุดผู้ทรงอิทธิพล (${char.careerName})`;
    }
    if (unlockedIds.has('ach_isekai_master_mage') || unlockedIds.has('ach_hunter_historic_researcher')) {
      return 'ปราชญ์ผู้บุกเบิกองค์ความรู้และศาสตร์ชั้นสูง';
    }
    if (unlockedIds.has('ach_isekai_commerce_leader') || unlockedIds.has('ach_common_from_zero')) {
      return 'ผู้สร้างอาณาจักรความมั่งคั่งด้วยสองมือ';
    }
    if (unlockedIds.has('ach_common_warm_family') && unlockedIds.has('ach_common_long_life')) {
      return 'เสาหลักผู้เปี่ยมด้วยความอบอุ่นและอายุขัยที่งดงาม';
    }
    if (unlockedIds.has('ach_world_lifesaver') || unlockedIds.has('ach_common_lifelong_friendship')) {
      return 'สหายผู้เปี่ยมน้ำใจและเป็นที่พึ่งพาของผู้คน';
    }
    if (TimeEngine.getAgeYears(char.ageMonths) < 18) {
      return 'ดวงวิญญาณวัยเยาว์ผู้จากไปก่อนกาลอันควร';
    }
    return `ผู้ดำเนินชีวิตในเส้นทาง${char.careerName}แห่ง${
      char.world === 'isekai' ? 'เอลโดรา' : 'นีโอ-สยาม'
    }`;
  }

  // ============================================================================
  // 4. CONTENT COMPLETION AUDIT (Section 24 — Real Data Only)
  // ============================================================================
  public static runContentCompletionAudit(): ContentCompletionAuditReport {
    const evStats = getEventLibraryStats();
    const commonSkillsCount = SKILLS_DATA.filter((s) => s.world === 'common').length;
    const isekaiSkillsCount = SKILLS_DATA.filter((s) => s.world === 'isekai').length;
    const hunterSkillsCount = SKILLS_DATA.filter((s) => s.world === 'hunter').length;

    let placeholderEventsFound = 0;
    let cjkViolationsFound = 0;
    let unresolvedTemplateTokensFound = 0;
    const cjkRegex = /[\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/;

    for (const ev of ALL_EVENTS) {
      if (
        !ev.title ||
        ev.title.includes('TODO') ||
        ev.title.includes('PLACEHOLDER') ||
        !ev.choices ||
        ev.choices.length === 0
      ) {
        placeholderEventsFound++;
      }
      if (cjkRegex.test(ev.title) || cjkRegex.test(ev.descriptionTemplate)) {
        cjkViolationsFound++;
      }
      if (
        ev.descriptionTemplate.includes('undefined') ||
        ev.descriptionTemplate.includes('[object Object]')
      ) {
        unresolvedTemplateTokensFound++;
      }
    }

    let missingSkillHandlersFound = 0;
    for (const sk of SKILLS_DATA) {
      if (!sk.handlerType || !sk.name || !sk.description) {
        missingSkillHandlersFound++;
      }
      if (cjkRegex.test(sk.name) || cjkRegex.test(sk.description)) {
        cjkViolationsFound++;
      }
    }

    return {
      gameVersion: GAME_RELEASE_VERSION,
      saveSchemaVersion: SAVE_SCHEMA_VERSION,
      contentVersion: CONTENT_RELEASE_VERSION,
      totalEventsCount: evStats.total,
      commonEventsCount: evStats.commonCount,
      isekaiEventsCount: evStats.isekaiCount,
      hunterEventsCount: evStats.hunterCount,
      storyChainsCount: evStats.chainCount,
      mainStoryNodesCount:
        ISEKAI_MAIN_STORY_NODES.length + HUNTER_MAIN_STORY_NODES.length,
      sideStoryNodesCount:
        ISEKAI_SIDE_STORY_NODES.length + HUNTER_SIDE_STORY_NODES.length,
      mainStoryEndingsCount: ALL_MAIN_STORY_ENDINGS.length,
      totalSkillsCount: SKILLS_DATA.length,
      commonSkillsCount,
      isekaiSkillsCount,
      hunterSkillsCount,
      previousLifeScenariosCount: DEATH_SCENARIO_CATALOG.length,
      initialPersistentNpcTarget: '36–40 Persistent NPCs (Tier 1 + Tier 2) + Abstract Population',
      placeholderEventsFound,
      missingSkillHandlersFound,
      cjkViolationsFound,
      unresolvedTemplateTokensFound
    };
  }

  // ============================================================================
  // 5. DEVELOPER QA TEST FIXTURES (Section 29 — Isolated In-Memory Only)
  // ============================================================================
  public static getDevQAFixtureCatalog(): {
    id: DevQAFixturePresetId;
    titleThai: string;
    worldType: WorldType;
    descriptionThai: string;
  }[] {
    return [
      {
        id: 'age_12_youth',
        titleThai: 'ตัวละครอายุ 12 ปี (ช่วงเกณฑ์ประเมินพลัง/พิธีรับพร)',
        worldType: 'isekai',
        descriptionThai: 'จำลองตัวละครอายุ 12 ปี เดือนที่ 1 เพื่อทดสอบการเปลี่ยนผ่านสู่วัยรุ่นและการประเมินพร'
      },
      {
        id: 'hunter_rank_e',
        titleThai: 'ฮันเตอร์ตื่นพลังใหม่ Rank E (อายุ 18 ปี)',
        worldType: 'hunter',
        descriptionThai: 'จำลองตัวละครในโลก Hunter ที่เพิ่งตื่นพลังและขึ้นทะเบียนเป็นฮันเตอร์ระดับ E'
      },
      {
        id: 'hunter_rank_s',
        titleThai: 'ฮันเตอร์ระดับสูง Rank S (อายุ 28 ปี)',
        worldType: 'hunter',
        descriptionThai: 'จำลองฮันเตอร์แนวหน้า Rank S พร้อมทักษะขั้นสูงและชื่อเสียงระดับประเทศ'
      },
      {
        id: 'permanent_injury',
        titleThai: 'ตัวละครที่มีอาการบาดเจ็บถาวรจากการรบ (อายุ 25 ปี)',
        worldType: 'isekai',
        descriptionThai: 'จำลองนักผจญภัยที่ได้รับบาดเจ็บถาวรเพื่อทดสอบการจำกัดตัวเลือกและผลกระทบต่อสุขภาพ'
      },
      {
        id: 'married_family',
        titleThai: 'ตัวละครที่แต่งงานและมีครอบครัว (อายุ 34 ปี)',
        worldType: 'isekai',
        descriptionThai: 'จำลองชีวิตวัยผู้ใหญ่ที่มีคู่สมรส บุตร และค่าใช้จ่ายในครัวเรือน'
      },
      {
        id: 'unemployed_adult',
        titleThai: 'ตัวละครวัยผู้ใหญ่ที่กำลังว่างงาน (อายุ 26 ปี)',
        worldType: 'hunter',
        descriptionThai: 'จำลองตัวละครพลเรือนที่ว่างงานเพื่อทดสอบระบบหางานและแรงกดดันทางการเงิน'
      },
      {
        id: 'near_death_elder',
        titleThai: 'ตัวละครวัยชราใกล้สิ้นอายุขัย (อายุ 76 ปี)',
        worldType: 'isekai',
        descriptionThai: 'จำลองตัวละครวัยชราเพื่อทดสอบการส่งมอบมรดก สรุปไทม์ไลน์ 6 ช่วงวัย และฉากจบชีวิต'
      }
    ];
  }

  public static createIsolatedQAFixtureState(presetId: DevQAFixturePresetId): GameState {
    const engine = new GameEngine();
    const catalogItem = this.getDevQAFixtureCatalog().find((c) => c.id === presetId);
    const worldType: WorldType = catalogItem?.worldType || 'isekai';
    const seedMap: Record<DevQAFixturePresetId, number> = {
      age_12_youth: 901012,
      hunter_rank_e: 902018,
      hunter_rank_s: 903028,
      permanent_injury: 904025,
      married_family: 905034,
      unemployed_adult: 906026,
      near_death_elder: 907076
    };

    const state = engine.createNewLifeState(worldType, seedMap[presetId]);
    state.isekaiPrologueActive = false;
    state.playbackMode = 'MANUAL';
    state.wasAutoRunning = false;

    if (presetId === 'age_12_youth') {
      state.character.ageMonths = 12 * 12;
      state.tick = 144;
      state.character.awakeningStage = 'AWAKENING_PENDING';
    } else if (presetId === 'hunter_rank_e') {
      state.character.ageMonths = 18 * 12;
      state.tick = 216;
      state.character.awakened = true;
      state.character.everAwakened = true;
      state.character.awakeningStage = 'AWAKENED';
      state.character.powerUsageStatus = 'ACTIVE';
      state.character.hunterRegistered = true;
      state.character.rank = 'E';
      state.highestRankAchieved = 'E';
      state.character.careerId = 'hunter_field_operative';
      state.character.careerName = 'ฮันเตอร์ปฏิบัติการภาคสนาม';
    } else if (presetId === 'hunter_rank_s') {
      state.character.ageMonths = 28 * 12;
      state.tick = 336;
      state.character.awakened = true;
      state.character.everAwakened = true;
      state.character.awakeningStage = 'AWAKENED';
      state.character.powerUsageStatus = 'ACTIVE';
      state.character.hunterRegistered = true;
      state.character.rank = 'S';
      state.highestRankAchieved = 'S';
      state.character.careerId = 'hunter_strike_captain';
      state.character.careerName = 'หัวหน้าหน่วยจู่โจมเกตระดับสูง';
      state.character.stats.str = 88;
      state.character.stats.agi = 86;
      state.character.stats.mana = 90;
      state.character.stats.fame = 85;
      state.character.stats.money = 120000;
      if (state.personalFinances) {
        state.personalFinances.cash = 120000;
        state.personalFinances.netWorth = 180000;
      }
    } else if (presetId === 'permanent_injury') {
      state.character.ageMonths = 25 * 12;
      state.tick = 300;
      state.character.rank = 'C';
      state.highestRankAchieved = 'C';
      state.character.injuries = ['บาดแผลเรื้อรังที่เส้นเอ็นไหล่ขวาจากการปะทะมอนสเตอร์'];
      state.character.powerUsageStatus = 'RESTRICTED';
      state.character.stats.hp = 48;
    } else if (presetId === 'married_family') {
      state.character.ageMonths = 34 * 12;
      state.tick = 408;
      state.character.rank = 'B';
      state.highestRankAchieved = 'B';
      state.character.stats.money = 38000;
      if (state.personalFinances) {
        state.personalFinances.cash = 38000;
        state.personalFinances.netWorth = 65000;
      }
      const spouseNpc = state.npcs.find((n) => n.alive && Math.floor(n.ageMonths / 12) >= 20);
      if (spouseNpc) {
        spouseNpc.role = 'spouse';
        spouseNpc.affection = 88;
        state.familyRelationships = [
          ...(state.familyRelationships || []),
          {
            npcId: spouseNpc.id,
            npcName: spouseNpc.name,
            relation: 'spouse',
            marriedAtTick: 320,
            isDependent: false,
            alive: true
          }
        ];
      }
      if (state.household) {
        state.household.familyStability = 84;
      }
    } else if (presetId === 'unemployed_adult') {
      state.character.ageMonths = 26 * 12;
      state.tick = 312;
      state.character.awakened = false;
      state.character.awakeningStage = 'UNAWAKENED';
      state.character.powerUsageStatus = 'DORMANT';
      state.character.careerId = 'unemployed';
      state.character.careerName = 'ว่างงาน (กำลังค้นหาเส้นทางอาชีพ)';
      if (state.careerProgress) {
        state.careerProgress.isUnemployed = true;
        state.careerProgress.unemployedMonths = 5;
      }
    } else if (presetId === 'near_death_elder') {
      state.character.ageMonths = 76 * 12;
      state.tick = 912;
      state.character.maxLifespanMonths = 76 * 12 + 2;
      state.character.rank = 'A';
      state.highestRankAchieved = 'A';
      state.character.stats.hp = 18;
      state.character.stats.money = 95000;
      if (state.personalFinances) {
        state.personalFinances.cash = 95000;
        state.personalFinances.netWorth = 145000;
      }
    }

    return state;
  }
}
