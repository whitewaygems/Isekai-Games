import {
  GameState,
  PlayerCharacter,
  NPCEntity,
  ActiveEventInstance,
  GameEventDefinition,
  EventChoiceDefinition,
  ProceduralActorRole,
  ProceduralEventArchetype,
  ProceduralChoiceBlueprint,
  ProceduralFollowUpRule,
  AdaptiveStoryArcArchetype,
  NarrativeContextSnapshot,
  NarrativeStoryThread,
  PersonalMainStoryState,
  PersonalStoryThemeCode,
  NarrativeMemoryRecord,
  CausalAttributionRecord,
  CausalLinkClassification,
  LifeChapterRecord,
  Phase99NarrativeState,
  NarrativeIntensityLevel,
  CustomSkillDefinition,
  CustomSkillCategory,
  NPCRelationshipRole
} from '../types/game';
import {
  PHASE99_EVENT_ARCHETYPES,
  PHASE99_EVENT_ARCHETYPES_BY_ID,
  PHASE99_CHOICE_BLUEPRINTS,
  PHASE99_CHOICE_BLUEPRINTS_BY_ID,
  PHASE99_FOLLOW_UP_RULES_BY_ID,
  PHASE99_STORY_ARC_ARCHETYPES,
  PHASE99_STORY_ARC_ARCHETYPES_BY_ID
} from '../data/phase99EventArchetypesCatalog';
import { Phase103PerformanceEngine } from './Phase103PerformanceEngine';
import { SeededRNG } from '../utils/rng';
import { generateDeterministicNpcThaiName } from '../data/common';

export interface StoryJournalViewModel {
  myLifeStory: {
    themeTh: string;
    ambitionTh: string;
    pressureSummaryTh: string;
    turningPoints: { tick: number; ageYears: number; titleTh: string; summaryTh: string }[];
    evolutionCount: number;
  };
  ongoingThreads: {
    id: string;
    titleTh: string;
    scope: string;
    stageLabelTh: string;
    progressTextTh: string;
    primaryNpcNameTh?: string;
    lastNoteTh: string;
  }[];
  lifeChapters: {
    id: string;
    chapterNumber: number;
    titleTh: string;
    themeTh: string;
    startAgeYears: number;
    endAgeYears: number | null;
    majorDecisionsTh: string[];
  }[];
  lifeGoals: {
    id: string;
    titleTh: string;
    statusTh: string;
    progressPct: number;
  }[];
  promisesAndObligations: {
    id: string;
    titleTh: string;
    targetNpcNameTh: string;
    dueAgeTextTh: string;
    statusTh: string;
  }[];
  acquaintanceStories: {
    npcId: string;
    npcNameTh: string;
    roleTh: string;
    affection: number;
    trust: number;
    sharedMemoriesTh: string[];
  }[];
  decisionConsequences: {
    id: string;
    causeTitleTh: string;
    effectSummaryTh: string;
    attributionLabelTh: string;
    attributionType: CausalLinkClassification;
    monthsElapsed: number;
  }[];
  worldHistory: {
    tick: number;
    year: number;
    titleTh: string;
    summaryTh: string;
  }[];
  dynastyHistory: {
    generation: number;
    summaryTh: string;
    inheritedThreadsCount: number;
    heirloomsAndManualsTh: string[];
  };
}

export class Phase99ProceduralNarrativeEngine {
  /**
   * Ensures state.phase99Narrative is initialized and schema-complete.
   */
  public static ensurePhase99State(state: GameState): Phase99NarrativeState {
    const c = state.character;
    const charId = c.characterId || c.name;
    const currentTick = state.tick || 1;
    const ageYears = Math.floor(c.ageMonths / 12);

    if (!state.phase99Narrative) {
      const themeInfo = this.computePersonalStoryThemeInfo(state);
      const initialChapter: LifeChapterRecord = {
        chapterId: `chap_${charId}_1`,
        characterId: charId,
        chapterNumber: 1,
        startWorldMonth: currentTick,
        endWorldMonth: null,
        startAgeYears: ageYears,
        endAgeYears: null,
        title: ageYears < 12
          ? `บทที่ 1: วัยเยาว์แห่งการเริ่มต้นของ ${c.name}`
          : `บทที่ 1: ก้าวแรกบนเส้นทางของ ${c.name}`,
        themeSummaryTh: themeInfo.titleTh,
        originEventIds: ['init_life_chapter'],
        majorAchievements: [],
        majorDecisions: [],
        relatedStoryThreads: []
      };

      const personalMainStory: PersonalMainStoryState = {
        characterId: charId,
        currentTheme: themeInfo.code,
        currentThemeTitleTh: themeInfo.titleTh,
        currentAmbitionTh: themeInfo.ambitionTh,
        activeArcThreadId: null,
        themeHistory: [
          {
            worldMonth: currentTick,
            ageYears,
            theme: themeInfo.code,
            titleTh: themeInfo.titleTh,
            reasonTh: `เริ่มต้นเส้นทางชีวิตใน${c.world === 'isekai' ? 'โลกต่างมิติ' : 'โลกยุคเปลี่ยนผ่าน'}`
          }
        ],
        definingMomentsTh: [`เริ่มต้นบันทึกเรื่องราวชีวิตของ ${c.name}`]
      };

      state.phase99Narrative = {
        version: 1,
        ownerCharacterId: charId,
        personalMainStory,
        storyThreads: [],
        narrativeMemories: [],
        causalRecords: [],
        lifeChapters: [initialChapter],
        cooldownLedger: {
          byDefinitionId: {},
          byArchetypeId: {},
          byActorId: {},
          byChoiceSemanticKey: {},
          byOutcomePatternKey: {},
          occurrenceCountByArchetypeId: {},
          lastLifeStageByArchetypeId: {}
        },
        recentIntensityHistory: [],
        lastMajorEventWorldMonth: 0,
        collisionEventsTriggered: [],
        totalProceduralEventsInstantiated: 0,
        totalCustomSkillChoicesResolved: 0,
        resolvedTransactionIds: []
      };
    }

    const p99 = state.phase99Narrative;
    if (!p99.storyThreads) p99.storyThreads = [];
    if (!p99.narrativeMemories) p99.narrativeMemories = [];
    if (!p99.causalRecords) p99.causalRecords = [];
    if (!p99.lifeChapters || p99.lifeChapters.length === 0) {
      const themeInfo = this.computePersonalStoryThemeInfo(state);
      p99.lifeChapters = [
        {
          chapterId: `chap_${charId}_1`,
          characterId: charId,
          chapterNumber: 1,
          startWorldMonth: currentTick,
          endWorldMonth: null,
          startAgeYears: ageYears,
          endAgeYears: null,
          title: `บทที่ 1: เส้นทางของ ${c.name}`,
          themeSummaryTh: themeInfo.titleTh,
          originEventIds: ['init_life_chapter'],
          majorAchievements: [],
          majorDecisions: [],
          relatedStoryThreads: []
        }
      ];
    }
    if (!p99.cooldownLedger) {
      p99.cooldownLedger = {
        byDefinitionId: {},
        byArchetypeId: {},
        byActorId: {},
        byChoiceSemanticKey: {},
        byOutcomePatternKey: {},
        occurrenceCountByArchetypeId: {},
        lastLifeStageByArchetypeId: {}
      };
    }
    if (!p99.recentIntensityHistory) p99.recentIntensityHistory = [];
    if (!p99.collisionEventsTriggered) p99.collisionEventsTriggered = [];
    if (!p99.resolvedTransactionIds) p99.resolvedTransactionIds = [];

    return p99;
  }

  /**
   * Collects the complete NarrativeContextSnapshot separating World Truth vs Character Knowledge.
   */
  public static collectNarrativeContext(state: GameState): NarrativeContextSnapshot {
    const c = state.character;
    const charId = c.characterId || c.name;
    const currentTick = state.tick || 1;
    const ageYears = Math.floor(c.ageMonths / 12);
    const firstGateOpened = Boolean(
      state.world?.firstGateOpened ||
      state.worldMilestones?.firstGateTriggered ||
      state.milestoneFlags?.firstGateTriggered ||
      state.storyFlags?.['first_gate_occurred']
    );

    const worldTruthFlags: string[] = [];
    const characterKnowledgeFlags: string[] = [];

    for (const [k, v] of Object.entries(state.storyFlags || {})) {
      if (!v) continue;
      worldTruthFlags.push(k);
      if (!k.startsWith('hidden_world_truth_')) {
        characterKnowledgeFlags.push(k);
      }
    }
    if (firstGateOpened) {
      worldTruthFlags.push('first_gate_opened');
      characterKnowledgeFlags.push('knows_first_gate_era');
    }
    if ((state.world?.activeCrises || []).some((cr) => !cr.resolved)) {
      worldTruthFlags.push('world_crisis_active');
    }

    const customSkillIds = Array.from(
      new Set([
        ...(c.powerEvolutionState?.customSkillIds || []),
        ...Object.values(state.customSkillsRegistry || {})
          .filter((sk) => sk.creatorCharacterId === charId || (sk.knownByCharacterIds || []).includes(charId))
          .map((sk) => sk.id)
      ])
    );

    const isAwakened = Boolean(
      c.awakened ||
      c.powerDefinitionId ||
      c.blessingId ||
      c.awakeningAbilityId ||
      (c.powerEvolutionState && c.powerEvolutionState.unlockedEvolutionIds.length > 0)
    );

    const awakeningStatus: NarrativeContextSnapshot['awakeningStatus'] =
      c.powerUsageStatus === 'SEALED' || state.powerStatusOverride === 'POWER_SEALED'
        ? 'SEALED'
        : state.powerStatusOverride === 'POWER_DORMANT'
        ? 'DORMANT'
        : isAwakened
        ? 'AWAKENED'
        : c.powerUsageStatus === 'DORMANT'
        ? 'DORMANT'
        : 'UNAWAKENED';

    const businessCount = (state.businessRegistry || []).filter((b) => b.status === 'ACTIVE' || b.status === 'EXPANDING').length;
    const schoolCount = Object.values(state.powerSchoolsRegistry || {}).filter(
      (s) => s.headmasterCharacterId === charId || (s.discipleIds || []).includes(charId)
    ).length;

    const p99 = this.ensurePhase99State(state);

    return {
      worldId: state.worldId || state.world?.worldId || 'world_main',
      worldType: c.world,
      worldMonth: state.worldMonth || currentTick,
      worldEra: firstGateOpened ? 'POST_FIRST_GATE' : 'PRE_FIRST_GATE',
      activeCharacterId: charId,
      lifeId: state.lifeId || `life_${charId}`,
      dynastyId: state.dynastyId || 'dynasty_main',
      characterAgeMonths: c.ageMonths,
      characterAgeYears: ageYears,
      lifeStage: state.lifeStage || (ageYears < 12 ? 'CHILDHOOD_EDUCATION' : ageYears < 18 ? 'ADOLESCENCE' : 'ADULT_LIFE'),
      personality: c.traits || [],
      traits: c.traits || [],
      attributes: { ...c.stats },
      talentScore: c.hiddenPotential || 50,
      locationId: state.playerLocation || state.world?.primaryCityName || 'เมืองหลัก',
      householdId: state.household?.id || 'household_main',
      healthStatus:
        c.stats.hp <= 25
          ? 'CRITICAL'
          : (c.activeInjuries || []).length > 0
          ? 'INJURED'
          : c.stats.stress >= 75
          ? 'STRESSED'
          : 'HEALTHY',
      currentCareerId: c.careerId || 'none',
      currentCareerName: c.careerName || 'ยังไม่มีอาชีพประจำ',
      currentEducationStatus: state.activeEducation?.institutionId || 'NONE',
      organizationRoles: (state.organizationMemberships || []).map((m) => m.positionId),
      awakeningStatus,
      currentPowerId: c.powerDefinitionId || c.awakeningAbilityId || null,
      currentPowerName: c.blessingOrPowerName || 'ยังไม่ตื่นรู้',
      blessingId: c.blessingId || null,
      certifiedRank: c.rank,
      learnedSkillIds: (c.skills || []).map((s) => s.id),
      customSkillIds,
      activeCustomSkillIds: customSkillIds,
      currentFocus: state.currentFocus,
      activeGoals: (state.lifeGoals || []).filter((g) => g.status === 'ACTIVE').map((g) => g.id),
      activeCommitments: (state.commitments || []).filter((cm) => cm.status === 'ACCEPTED' || cm.status === 'IN_PROGRESS').map((cm) => cm.commitmentId),
      personalResources: {
        money: c.stats.money,
        bankSavings: state.personalFinances?.savings || 0,
        businessCount,
        schoolCount
      },
      relevantNpcIds: (state.npcs || []).filter((n) => n.alive).map((n) => n.id),
      activeRelationshipsCount: (state.npcs || []).filter((n) => n.alive && n.affection >= 10).length,
      relevantOrganizations: Object.keys(state.organizations || {}),
      regionalEconomyScore: state.world?.economy || 50,
      relevantWorldEvents: (state.world?.worldNews || []).slice(-5).map((n) => n.id),
      recentDecisions: p99.narrativeMemories.slice(-5).map((m) => m.decisionTh),
      historicalMemoriesCount: p99.narrativeMemories.length,
      knownFacts: (state.knownFacts || []).map((kf) => kf.factKey),
      activeStoryThreadIds: p99.storyThreads.filter((t) => t.status === 'ACTIVE').map((t) => t.threadId),
      pendingConsequencesCount: (state.scheduledConsequences || []).filter((sc) => !sc.resolved).length,
      recentEventHistory: (state.eventSeenHistory || []).slice(-10),
      worldTruthFlags,
      characterKnowledgeFlags
    };
  }

  /**
   * Finds living NPCs in state.npcs matching a ProceduralActorRole with strict role-consistency
   * and realistic age checks. Never reuses a parent/child for conflicting roles.
   */
  public static findEligibleNpcsForRole(
    state: GameState,
    role: ProceduralActorRole,
    excludedNpcIds?: Set<string>
  ): NPCEntity[] {
    const c = state.character;
    const charAgeYears = Math.floor(c.ageMonths / 12);
    const familyLinks = state.playerFamily || c.family;

    const indexedCandidates = Phase103PerformanceEngine.getIndexedCandidatesForProceduralRole(
      state,
      role
    );
    const livingNpcs = indexedCandidates.filter((n) => {
      if (!n.alive) return false;
      if (excludedNpcIds && excludedNpcIds.has(n.id)) return false;
      return true;
    });

    const isStrictlyFamilyNpc = (npc: NPCEntity): boolean => {
      if (
        npc.role === 'parent' ||
        npc.role === 'sibling' ||
        npc.role === 'child' ||
        npc.role === 'spouse'
      ) {
        return true;
      }
      if (
        familyLinks &&
        (familyLinks.fatherId === npc.id ||
          familyLinks.motherId === npc.id ||
          familyLinks.guardianId === npc.id ||
          (familyLinks.siblingIds || []).includes(npc.id) ||
          (state.childrenIds || []).includes(npc.id))
      ) {
        return true;
      }
      return false;
    };

    return livingNpcs.filter((npc) => {
      const npcAgeYears = Math.floor((npc.ageMonths || 240) / 12);
      const careerTxt = `${npc.careerId || ''} ${npc.careerName || ''}`.toLowerCase();

      switch (role) {
        case 'PARENT':
        case 'GUARDIAN':
          return (
            (npc.role === 'parent' ||
              familyLinks?.fatherId === npc.id ||
              familyLinks?.motherId === npc.id ||
              familyLinks?.guardianId === npc.id) &&
            npcAgeYears >= charAgeYears + 14
          );
        case 'SIBLING':
          return (
            npc.role === 'sibling' ||
            (familyLinks?.siblingIds || []).includes(npc.id)
          );
        case 'CHILD':
        case 'DESCENDANT':
          return (
            (npc.role === 'child' || (state.childrenIds || []).includes(npc.id)) &&
            npcAgeYears <= charAgeYears - 14
          );
        case 'PARTNER':
          return (
            npcAgeYears >= 18 &&
            (npc.role === 'spouse' ||
              npc.role === 'lover' ||
              (!isStrictlyFamilyNpc(npc) && Math.abs(npcAgeYears - charAgeYears) <= 15 && npc.affection >= 30))
          );
        case 'CHILDHOOD_FRIEND':
          return (
            !isStrictlyFamilyNpc(npc) &&
            npc.role === 'friend' &&
            Math.abs(npcAgeYears - charAgeYears) <= 6
          );
        case 'FRIEND':
          return !isStrictlyFamilyNpc(npc) && (npc.role === 'friend' || npc.affection >= 15);
        case 'RIVAL':
          return !isStrictlyFamilyNpc(npc) && (npc.role === 'rival' || Boolean(npc.isRival));
        case 'MENTOR':
          return (
            !isStrictlyFamilyNpc(npc) &&
            npcAgeYears >= Math.max(20, charAgeYears + 4) &&
            (npc.role === 'mentor' || Boolean(npc.isPlayerMentor) || npc.functionalArchetype === 'MENTOR')
          );
        case 'STUDENT':
          return (
            !isStrictlyFamilyNpc(npc) &&
            npcAgeYears >= 10 &&
            (Boolean(npc.isPlayerDisciple) || npcAgeYears <= Math.max(24, charAgeYears - 4))
          );
        case 'COLLEAGUE':
          return (
            !isStrictlyFamilyNpc(npc) &&
            npcAgeYears >= 15 &&
            (npc.role === 'guildmate' || npc.role === 'friend' || npc.functionalArchetype === 'COLLEAGUE')
          );
        case 'GUILD_MEMBER':
          return (
            !isStrictlyFamilyNpc(npc) &&
            npcAgeYears >= 15 &&
            (npc.role === 'guildmate' ||
              npc.functionalArchetype === 'GUILD_MEMBER' ||
              careerTxt.includes('ฮันเตอร์') ||
              careerTxt.includes('นักผจญภัย'))
          );
        case 'MANAGER':
          return (
            !isStrictlyFamilyNpc(npc) &&
            npcAgeYears >= 24 &&
            (npc.role === 'patron' ||
              npc.functionalArchetype === 'EMPLOYER' ||
              npc.functionalArchetype === 'GUILD_LEADER' ||
              careerTxt.includes('ผู้จัดการ') ||
              careerTxt.includes('หัวหน้า'))
          );
        case 'CUSTOMER':
          return (
            !isStrictlyFamilyNpc(npc) &&
            npcAgeYears >= 18 &&
            (npc.functionalArchetype === 'MERCHANT' ||
              npc.functionalArchetype === 'EMPLOYER' ||
              npc.role === 'patron' ||
              npc.role === 'friend')
          );
        case 'RESEARCHER':
          return (
            !isStrictlyFamilyNpc(npc) &&
            npcAgeYears >= 18 &&
            (npc.functionalArchetype === 'RESEARCHER' ||
              careerTxt.includes('วิจัย') ||
              careerTxt.includes('วิชาการ') ||
              careerTxt.includes('เวท') ||
              npc.role === 'mentor')
          );
        case 'POLITICAL_LEADER':
          return (
            !isStrictlyFamilyNpc(npc) &&
            npcAgeYears >= 26 &&
            (npc.functionalArchetype === 'CITY_LEADER' ||
              npc.functionalArchetype === 'GUILD_LEADER' ||
              npc.role === 'patron' ||
              careerTxt.includes('ขุนนาง') ||
              careerTxt.includes('สภา'))
          );
        default:
          return !isStrictlyFamilyNpc(npc);
      }
    });
  }

  /**
   * Binds a living NPC for the given role, or deterministically creates a persistent new NPC
   * if first-meeting creation is allowed.
   */
  public static bindActorForRole(
    state: GameState,
    role: ProceduralActorRole | undefined,
    allowFirstMeetingCreation: boolean | undefined,
    rng: SeededRNG,
    excludedNpcIds?: Set<string>
  ): NPCEntity | null {
    if (!role) return null;
    const candidates = this.findEligibleNpcsForRole(state, role, excludedNpcIds);
    if (candidates.length > 0) {
      return candidates[rng.nextInt(0, candidates.length - 1)];
    }

    const nonFabricableFamilyRoles: ProceduralActorRole[] = ['PARENT', 'CHILD', 'DESCENDANT'];
    if (!allowFirstMeetingCreation || nonFabricableFamilyRoles.includes(role)) {
      if (role === 'PARENT') {
        const mentorFallback = this.findEligibleNpcsForRole(state, 'MENTOR', excludedNpcIds);
        if (mentorFallback.length > 0) return mentorFallback[0];
      }
      return null;
    }

    // Keep living population bounded over multi-century (500-year) simulations by reusing living non-family adults when population >= 36
    const livingNpcs = (state.npcs || []).filter((n) => n.alive);
    if (livingNpcs.length >= 36) {
      const reusableNonFamily = this.findEligibleNpcsForRole(state, 'FRIEND', excludedNpcIds);
      if (reusableNonFamily.length > 0) {
        return reusableNonFamily[rng.nextInt(0, reusableNonFamily.length - 1)];
      }
    }

    const c = state.character;
    const charAgeYears = Math.floor(c.ageMonths / 12);
    const usedNames = new Set<string>([c.name, ...(state.npcs || []).map((n) => n.name)]);

    let mappedRole: NPCRelationshipRole = 'friend';
    let targetAgeYears = Math.max(16, charAgeYears);
    let careerNameTh = c.world === 'isekai' ? 'นักผจญภัยและช่างเวท' : 'เจ้าหน้าที่ประสานงาน';

    switch (role) {
      case 'CHILDHOOD_FRIEND':
      case 'FRIEND':
        mappedRole = 'friend';
        targetAgeYears = Math.max(6, charAgeYears + rng.nextInt(-2, 2));
        careerNameTh = targetAgeYears < 15 ? 'นักเรียน' : c.world === 'isekai' ? 'นักผจญภัยอิสระ' : 'ผู้ปฏิบัติงานภาคสนาม';
        break;
      case 'RIVAL':
        mappedRole = 'rival';
        targetAgeYears = Math.max(10, charAgeYears + rng.nextInt(-2, 3));
        careerNameTh = c.world === 'isekai' ? 'จอมเวทคู่แข่ง' : 'ฮันเตอร์แนวหน้า';
        break;
      case 'MENTOR':
        mappedRole = 'mentor';
        targetAgeYears = Math.max(26, charAgeYears + rng.nextInt(8, 18));
        careerNameTh = c.world === 'isekai' ? 'อาจารย์ศาสตร์เวท' : 'ครูฝึกและที่ปรึกษาอาวุโส';
        break;
      case 'STUDENT':
        mappedRole = 'guildmate';
        targetAgeYears = Math.max(12, Math.min(22, charAgeYears - rng.nextInt(4, 10)));
        careerNameTh = 'ศิษย์ฝึกหัด';
        break;
      case 'PARTNER':
        mappedRole = 'lover';
        targetAgeYears = Math.max(18, charAgeYears + rng.nextInt(-3, 3));
        careerNameTh = c.world === 'isekai' ? 'ผู้เชี่ยวชาญการค้าและเวท' : 'ผู้เชี่ยวชาญประสานงานเมือง';
        break;
      case 'GUILD_MEMBER':
      case 'COLLEAGUE':
        mappedRole = 'guildmate';
        targetAgeYears = Math.max(17, charAgeYears + rng.nextInt(-3, 5));
        careerNameTh = c.world === 'isekai' ? 'สมาชิกกิลด์นักผจญภัย' : 'สมาชิกทีมปฏิบัติการฮันเตอร์';
        break;
      case 'MANAGER':
      case 'CUSTOMER':
      case 'POLITICAL_LEADER':
        mappedRole = 'patron';
        targetAgeYears = Math.max(28, charAgeYears + rng.nextInt(4, 14));
        careerNameTh =
          role === 'POLITICAL_LEADER'
            ? c.world === 'isekai'
              ? 'ผู้แทนสภาบริหารเมือง'
              : 'ผู้อำนวยการฝ่ายความมั่นคงพลเรือน'
            : role === 'CUSTOMER'
            ? 'ผู้ประกอบการสมาคมการค้า'
            : 'หัวหน้าฝ่ายบริหารจัดการ';
        break;
      case 'RESEARCHER':
        mappedRole = 'mentor';
        targetAgeYears = Math.max(22, charAgeYears + rng.nextInt(0, 12));
        careerNameTh = c.world === 'isekai' ? 'นักวิจัยอักขระและแปรธาตุ' : 'นักวิจัยพลังงานแกนอีเธอร์';
        break;
      case 'SIBLING':
        mappedRole = 'sibling';
        targetAgeYears = Math.max(6, charAgeYears + rng.nextInt(-3, 3));
        careerNameTh = 'สมาชิกในตระกูล';
        break;
      default:
        break;
    }

    const seq = (state.nextNpcSequence || 900) + 1;
    state.nextNpcSequence = seq;
    const gender: 'male' | 'female' = rng.chance(0.5) ? 'male' : 'female';
    const npcId = `npc_p99_${state.tick}_${seq}`;
    const nameResult = generateDeterministicNpcThaiName({
      world: c.world,
      gender,
      worldSeed: state.seed || 1001,
      npcId,
      sequenceIndex: seq,
      usedFullNames: usedNames
    });
    const newNpc: NPCEntity = {
      id: npcId,
      name: nameResult.fullName,
      gender,
      ageMonths: targetAgeYears * 12,
      maxLifespanMonths: 960,
      role: mappedRole,
      affection: mappedRole === 'rival' ? 5 : 22,
      trust: mappedRole === 'rival' ? 10 : 25,
      stats: {
        power: 25 + targetAgeYears,
        int: 30 + rng.nextInt(0, 25),
        vit: 30 + rng.nextInt(0, 25),
        wealth: 200 + targetAgeYears * 15,
        fame: 10 + targetAgeYears,
        health: 95
      },
      traits: ['รอบคอบ'],
      careerId: 'specialist',
      careerName: careerNameTh,
      rank: 'E',
      factionId: 'neutral',
      factionName: 'อิสระ',
      goals: 'พัฒนาความเชี่ยวชาญและสร้างความมั่นคงในสายงาน',
      memory: [],
      alive: true,
      location: state.playerLocation || state.world?.primaryCityName || 'เมืองหลัก',
      inParty: false,
      tier: 2,
      knownToPlayer: false,
      isPlayerDisciple: role === 'STUDENT',
      isPlayerMentor: role === 'MENTOR',
      isRival: role === 'RIVAL'
    };

    state.npcs.push(newNpc);
    if (state.npcRegistry) {
      state.npcRegistry[newNpc.id] = newNpc;
    }
    return newNpc;
  }

  /**
   * Evaluates whether a ProceduralEventArchetype satisfies all Hard Contextual Eligibility Requirements.
   */
  public static isArchetypeEligible(
    state: GameState,
    archetype: ProceduralEventArchetype,
    context: NarrativeContextSnapshot,
    ignoreCooldownForFollowUp = false
  ): { eligible: boolean; reason?: string } {
    const p99 = this.ensurePhase99State(state);
    const ledger = p99.cooldownLedger;
    const firstGateOpened = context.worldEra === 'POST_FIRST_GATE';

    // 1. World Check
    if (archetype.world !== 'both' && archetype.world !== context.worldType) {
      return { eligible: false, reason: 'WORLD_MISMATCH' };
    }

    // 2. Pre-First Gate vs Post-First Gate Check (Strict)
    if (archetype.requiresPreFirstGate && (context.worldType !== 'hunter' || firstGateOpened)) {
      return { eligible: false, reason: 'REQUIRES_PRE_FIRST_GATE' };
    }
    if (archetype.requiresPostFirstGate && (context.worldType !== 'hunter' || !firstGateOpened)) {
      return { eligible: false, reason: 'REQUIRES_POST_FIRST_GATE' };
    }
    if (
      context.worldType === 'hunter' &&
      !firstGateOpened &&
      archetype.world === 'hunter' &&
      !archetype.requiresPreFirstGate
    ) {
      return { eligible: false, reason: 'HUNTER_EVENT_BEFORE_FIRST_GATE' };
    }

    // 3. Strict Age Check
    if (context.characterAgeYears < archetype.minAgeYears || context.characterAgeYears > archetype.maxAgeYears) {
      return { eligible: false, reason: 'AGE_OUT_OF_RANGE' };
    }

    // 4. Awakening / Power Check
    const isAwakened = context.awakeningStatus === 'AWAKENED';
    if (archetype.requiresAwakened && !isAwakened) {
      return { eligible: false, reason: 'REQUIRES_AWAKENED_POWER' };
    }
    if (archetype.requiresNonAwakened && isAwakened) {
      return { eligible: false, reason: 'REQUIRES_NON_AWAKENED' };
    }

    // 5. Money, Business, Custom Skill / School
    if (archetype.minMoney !== undefined && context.personalResources.money < archetype.minMoney) {
      return { eligible: false, reason: 'INSUFFICIENT_MONEY' };
    }
    if (
      archetype.requiresBusinessOrOrg &&
      context.personalResources.businessCount === 0 &&
      context.organizationRoles.length === 0
    ) {
      return { eligible: false, reason: 'REQUIRES_BUSINESS_OR_ORG' };
    }
    if (
      archetype.requiresCustomSkillOrSchool &&
      context.customSkillIds.length === 0 &&
      context.personalResources.schoolCount === 0
    ) {
      return { eligible: false, reason: 'REQUIRES_CUSTOM_SKILL_OR_SCHOOL' };
    }

    // 6. Uniqueness & Cooldown Check
    const occCount = ledger.occurrenceCountByArchetypeId[archetype.id] || 0;
    if (
      (archetype.uniquenessScope === 'ONCE_PER_CHARACTER' || archetype.uniquenessScope === 'ONCE_PER_WORLD') &&
      occCount > 0
    ) {
      return { eligible: false, reason: 'UNIQUE_ARCHETYPE_ALREADY_USED' };
    }

    if (!ignoreCooldownForFollowUp) {
      const lastTick = ledger.byArchetypeId[archetype.id];
      if (lastTick !== undefined && context.worldMonth - lastTick < archetype.cooldownMonths) {
        return { eligible: false, reason: 'ARCHETYPE_ON_COOLDOWN' };
      }
      // Smart Pacing: prevent two Intensity 4-5 crisis events back-to-back within 2 months
      const recentHigh = p99.recentIntensityHistory.slice(-1)[0] || 0;
      if (recentHigh >= 4 && archetype.intensity >= 4 && context.worldMonth - p99.lastMajorEventWorldMonth < 2) {
        return { eligible: false, reason: 'POST_CRISIS_RECOVERY_PACING' };
      }
    }

    // 7. Required Actor Availability if First-Meeting Creation is disallowed
    if (archetype.requiredActorRole && !archetype.allowFirstMeetingNpcCreation) {
      const existingActors = this.findEligibleNpcsForRole(state, archetype.requiredActorRole);
      if (existingActors.length === 0) {
        if (archetype.requiredActorRole === 'PARENT') {
          const fallbackMentors = this.findEligibleNpcsForRole(state, 'MENTOR');
          if (fallbackMentors.length === 0) {
            return { eligible: false, reason: 'MISSING_PARENT_AND_MENTOR' };
          }
        } else {
          return { eligible: false, reason: `MISSING_ACTOR_${archetype.requiredActorRole}` };
        }
      }
    }

    return { eligible: true };
  }

  /**
   * Renders template placeholders cleanly with zero unresolved tokens.
   */
  public static renderNarrativeTemplate(
    template: string,
    vars: {
      actorName: string;
      locationName: string;
      careerName: string;
      familyName: string;
      skillName: string;
      schoolName: string;
    }
  ): string {
    return template
      .replace(/\{actorName\}/g, vars.actorName)
      .replace(/\{locationName\}/g, vars.locationName)
      .replace(/\{careerName\}/g, vars.careerName)
      .replace(/\{familyName\}/g, vars.familyName)
      .replace(/\{skillName\}/g, vars.skillName)
      .replace(/\{schoolName\}/g, vars.schoolName)
      .replace(/<NPC Name>/gi, vars.actorName)
      .replace(/\{[a-zA-Z0-9_]+\}/g, vars.actorName);
  }

  /**
   * Checks whether a ProceduralChoiceBlueprint is contextually valid for the character right now.
   */
  public static isChoiceBlueprintEligible(
    state: GameState,
    blueprint: ProceduralChoiceBlueprint,
    context: NarrativeContextSnapshot
  ): { eligible: boolean; matchingCustomSkill?: CustomSkillDefinition } {
    const c = state.character;
    if (blueprint.minAgeYears !== undefined && context.characterAgeYears < blueprint.minAgeYears) {
      return { eligible: false };
    }
    if (blueprint.maxAgeYears !== undefined && context.characterAgeYears > blueprint.maxAgeYears) {
      return { eligible: false };
    }
    if (blueprint.requiredWorld && blueprint.requiredWorld !== 'both' && blueprint.requiredWorld !== context.worldType) {
      return { eligible: false };
    }
    if (blueprint.requiredPostFirstGate && (context.worldType !== 'hunter' || context.worldEra !== 'POST_FIRST_GATE')) {
      return { eligible: false };
    }
    const isAwakened = context.awakeningStatus === 'AWAKENED';
    if (blueprint.requiresAwakened && !isAwakened) {
      return { eligible: false };
    }
    if (blueprint.requiresNonAwakened && isAwakened) {
      return { eligible: false };
    }
    if (blueprint.minMoney !== undefined && context.personalResources.money < blueprint.minMoney) {
      return { eligible: false };
    }
    if (blueprint.requiresBusinessOwner && context.personalResources.businessCount === 0) {
      return { eligible: false };
    }
    if (blueprint.requiresSchoolAccess && context.personalResources.schoolCount === 0) {
      return { eligible: false };
    }
    if (
      blueprint.requiresOrganizationRole &&
      context.organizationRoles.length === 0 &&
      !c.isGuildMember
    ) {
      return { eligible: false };
    }
    if (blueprint.minStats) {
      for (const [k, minVal] of Object.entries(blueprint.minStats)) {
        const actual = (c.stats as unknown as Record<string, number>)[k] ?? 0;
        if (actual < (minVal || 0)) {
          return { eligible: false };
        }
      }
    }
    if (blueprint.requiresCustomSkillCategory) {
      const learnedCustomSkills = context.customSkillIds
        .map((id) => state.customSkillsRegistry?.[id])
        .filter((sk): sk is CustomSkillDefinition => Boolean(sk));
      const matching = learnedCustomSkills.find(
        (sk) =>
          sk.category === blueprint.requiresCustomSkillCategory &&
          c.stats.mana >= Math.min(20, sk.manaCost || 10)
      );
      if (!matching) {
        return { eligible: false };
      }
      return { eligible: true, matchingCustomSkill: matching };
    }

    return { eligible: true };
  }

  /**
   * Builds a complete GameEventDefinition from a ProceduralEventArchetype, bound NPC, and context,
   * including dynamic choice blueprints, Phase 9.8 Custom Skills, and semantic deduplication.
   */
  public static buildProceduralGameEventDefinition(
    state: GameState,
    archetype: ProceduralEventArchetype,
    boundNpc: NPCEntity | null,
    context: NarrativeContextSnapshot,
    storyThread?: NarrativeStoryThread
  ): GameEventDefinition {
    const c = state.character;
    const actorName = boundNpc
      ? boundNpc.name
      : c.world === 'isekai'
      ? 'ผู้ประสานงานประจำสมาคม'
      : 'ผู้ประสานงานประจำเขต';

    const locationName =
      state.world?.primaryCityName ||
      (c.world === 'isekai' ? 'เมืองหลวงเอลโดเรีย' : 'มหานครนีโอ-กรุงเทพ');
    const careerName =
      c.careerName || (c.world === 'isekai' ? 'ผู้ประกอบวิชาชีพเวท' : 'ผู้ปฏิบัติงานมืออาชีพ');
    const familyName = state.dynastyOverview?.dynastyName || 'ประจำตระกูล';

    const firstSchool = Object.values(state.powerSchoolsRegistry || {})[0];
    const schoolName = firstSchool?.nameTh || 'สำนักวิชาประจำสาย';

    const firstCustomSkill = context.customSkillIds
      .map((id) => state.customSkillsRegistry?.[id])
      .find((sk): sk is CustomSkillDefinition => Boolean(sk));
    const defaultSkillName = firstCustomSkill?.nameTh || 'วิชาเฉพาะตัว';

    const templateVars = {
      actorName,
      locationName,
      careerName,
      familyName,
      skillName: defaultSkillName,
      schoolName
    };

    const baseTitle = this.renderNarrativeTemplate(archetype.titleTemplateTh, templateVars);
    const title = storyThread
      ? `[${storyThread.titleTh} • ขั้นที่ ${storyThread.stageIndex + 1}/5] ${baseTitle}`
      : baseTitle;

    const situationText = this.renderNarrativeTemplate(archetype.situationTemplateTh, templateVars);
    const motivationText = this.renderNarrativeTemplate(archetype.motivationTemplateTh, templateVars);
    const conflictText = this.renderNarrativeTemplate(archetype.conflictOrOpportunityTemplateTh, templateVars);
    const stakesText = this.renderNarrativeTemplate(archetype.stakesTemplateTh, templateVars);

    const descriptionTemplate = `${situationText} ${motivationText}\n\n${conflictText} (${stakesText})`;

    // Candidate ChoiceBlueprints: first 3 base blueprints + eligible Custom Skill blueprints (cbp_34..cbp_40) + remaining base blueprints
    const customSkillBlueprintIds = this.getRelevantCustomSkillBlueprintIdsForSubDomain(archetype.subDomain);
    const candidateBlueprintIds = [
      ...archetype.choiceBlueprintIds.slice(0, 3),
      ...customSkillBlueprintIds,
      ...archetype.choiceBlueprintIds.slice(3)
    ];
    if (!candidateBlueprintIds.includes('cbp_08_polite_decline_preserve_resources')) {
      candidateBlueprintIds.push('cbp_08_polite_decline_preserve_resources');
    }

    const usedSemanticKeys = new Set<string>();
    const usedLabels = new Set<string>();
    const choices: EventChoiceDefinition[] = [];

    for (const bpId of candidateBlueprintIds) {
      const bp = PHASE99_CHOICE_BLUEPRINTS_BY_ID[bpId];
      if (!bp) continue;

      const eligibility = this.isChoiceBlueprintEligible(state, bp, context);
      if (!eligibility.eligible) continue;

      const specificSkillName = eligibility.matchingCustomSkill?.nameTh || defaultSkillName;
      const choiceVars = { ...templateVars, skillName: specificSkillName };
      const rawRenderedLabel = this.renderNarrativeTemplate(bp.labelTemplateTh, choiceVars).trim();
      const renderedLabel =
        eligibility.matchingCustomSkill && !rawRenderedLabel.includes(specificSkillName)
          ? `ใช้วิชา "${specificSkillName}" — ${rawRenderedLabel}`
          : rawRenderedLabel;
      const semanticKey = eligibility.matchingCustomSkill
        ? `${bp.semanticKey}::${eligibility.matchingCustomSkill.id}`
        : bp.semanticKey;

      if (usedSemanticKeys.has(semanticKey) || usedLabels.has(renderedLabel)) {
        continue;
      }
      usedSemanticKeys.add(semanticKey);
      usedLabels.add(renderedLabel);

      const setFlags = [...(bp.setFlagsSuccess || [])];
      if (bp.followUpRuleId) {
        setFlags.push(`p99_fup_trigger::${bp.followUpRuleId}`);
      }
      if (eligibility.matchingCustomSkill) {
        setFlags.push(`p99_used_custom_skill::${eligibility.matchingCustomSkill.id}`);
      }
      if (boundNpc) {
        setFlags.push(`p99_actor_interacted::${boundNpc.id}`);
      }

      const choiceDef: EventChoiceDefinition = {
        id: `${archetype.id}__${bp.id}${eligibility.matchingCustomSkill ? `__${eligibility.matchingCustomSkill.id}` : ''}`,
        text: renderedLabel,
        actionBadgeThai: eligibility.matchingCustomSkill
          ? `[ใช้วิชาเฉพาะตัว: ${eligibility.matchingCustomSkill.nameTh}]`
          : bp.badgeTh,
        actionType: bp.actionType,
        tooltip: `${bp.shortTermPreviewTh} • ระยะยาว: ${this.renderNarrativeTemplate(bp.longTermPreviewTh, choiceVars)}`,
        requirements: {
          minStats: bp.minStats,
          minMoney: bp.minMoney
        },
        difficulty: bp.difficulty,
        primaryStat: bp.primaryStat,
        secondaryStat: bp.secondaryStat,
        shortTermPreview: this.renderNarrativeTemplate(bp.shortTermPreviewTh, choiceVars),
        longTermPreview: this.renderNarrativeTemplate(bp.longTermPreviewTh, choiceVars),
        successOutcome: {
          statChanges: { ...(bp.statDeltasSuccess || {}) },
          setFlags,
          npcEffects:
            boundNpc && bp.relationshipDeltaSuccess
              ? {
                  npcId: boundNpc.id,
                  affectionDelta: bp.relationshipDeltaSuccess.affection,
                  trustDelta: bp.relationshipDeltaSuccess.trust,
                  addMemoryTag: 'worked_together',
                  addMemoryText: `ตัดสินใจเลือก "${renderedLabel}" ในเหตุการณ์ "${baseTitle}"`
                }
              : undefined,
          narrativeText: this.renderNarrativeTemplate(bp.successNarrativeTemplateTh, choiceVars)
        },
        failureOutcome: {
          statChanges: { ...(bp.statDeltasFailure || { stress: 3 }) },
          setFlags: eligibility.matchingCustomSkill ? [`p99_used_custom_skill::${eligibility.matchingCustomSkill.id}`] : undefined,
          npcEffects:
            boundNpc && bp.relationshipDeltaFailure
              ? {
                  npcId: boundNpc.id,
                  affectionDelta: bp.relationshipDeltaFailure.affection,
                  trustDelta: bp.relationshipDeltaFailure.trust
                }
              : undefined,
          narrativeText: this.renderNarrativeTemplate(bp.failureNarrativeTemplateTh, choiceVars)
        }
      };

      choices.push(choiceDef);
      if (choices.length >= 5) break;
    }

    if (choices.length < 2) {
      const fallbackBp = PHASE99_CHOICE_BLUEPRINTS[0];
      choices.push({
        id: `${archetype.id}__fallback_observe`,
        text: this.renderNarrativeTemplate(fallbackBp.labelTemplateTh, templateVars),
        actionBadgeThai: fallbackBp.badgeTh,
        actionType: fallbackBp.actionType,
        difficulty: 10,
        primaryStat: 'int',
        shortTermPreview: fallbackBp.shortTermPreviewTh,
        longTermPreview: fallbackBp.longTermPreviewTh,
        successOutcome: {
          statChanges: { int: 1, sense: 1 },
          narrativeText: this.renderNarrativeTemplate(fallbackBp.successNarrativeTemplateTh, templateVars)
        }
      });
    }

    return {
      id: `p99_proc__${archetype.id}`,
      title,
      world: archetype.world === 'both' ? 'common' : archetype.world,
      category: archetype.category,
      minAgeMonths: archetype.minAgeYears * 12,
      maxAgeMonths: archetype.maxAgeYears * 12 + 11,
      descriptionTemplate,
      requirements: {
        minAgeMonths: archetype.minAgeYears * 12,
        maxAgeMonths: archetype.maxAgeYears * 12 + 11
      },
      weight: 25 + archetype.intensity * 10,
      cooldownMonths: archetype.cooldownMonths,
      uniqueOncePerLife: archetype.uniquenessScope !== 'REPEATING_CONTEXTUAL',
      tags: [
        ...archetype.noveltyTags,
        `p99_archetype:${archetype.id}`,
        `p99_subdomain:${archetype.subDomain}`,
        ...(boundNpc ? [`p99_npc:${boundNpc.id}`] : [])
      ],
      choices
    };
  }

  /**
   * Maps an archetype subDomain to relevant Phase 9.8 Custom Skill Choice Blueprints (cbp_34..cbp_40).
   */
  public static getRelevantCustomSkillBlueprintIdsForSubDomain(subDomain: ProceduralEventArchetype['subDomain']): string[] {
    switch (subDomain) {
      case 'ISEKAI_MAGIC_BLESSING':
      case 'HUNTER_AWAKENING_POWER':
        return [
          'cbp_38_custom_skill_field_control',
          'cbp_40_custom_skill_scholarship_doctrine',
          'cbp_34_custom_skill_combat_burst_execution'
        ];
      case 'ISEKAI_ADVENTURE_EXPLORE':
      case 'HUNTER_MISSION_TEAM':
        return [
          'cbp_34_custom_skill_combat_burst_execution',
          'cbp_35_custom_skill_defensive_barrier_shield',
          'cbp_37_custom_skill_sensory_analysis',
          'cbp_36_custom_skill_healing_restoration'
        ];
      case 'ISEKAI_MAGIC_SCHOOL':
      case 'EDUCATION_GROWTH':
        return [
          'cbp_40_custom_skill_scholarship_doctrine',
          'cbp_38_custom_skill_field_control'
        ];
      case 'ISEKAI_TRADE_INDUSTRY':
      case 'HUNTER_RESEARCH_INDUSTRY':
      case 'BUSINESS_FINANCE':
      case 'CAREER_OPPORTUNITY':
        return [
          'cbp_39_custom_skill_utility_craft_production',
          'cbp_40_custom_skill_scholarship_doctrine',
          'cbp_38_custom_skill_field_control'
        ];
      case 'RECOVERY_RESILIENCE':
      case 'HUNTER_CIVILIAN_FAMILY':
        return [
          'cbp_36_custom_skill_healing_restoration',
          'cbp_35_custom_skill_defensive_barrier_shield'
        ];
      default:
        return [
          'cbp_38_custom_skill_field_control',
          'cbp_37_custom_skill_sensory_analysis'
        ];
    }
  }

  /**
   * Updates PersonalMainStoryState and manages active AdaptiveStoryArc threads (up to 3 concurrent threads).
   */
  public static updatePersonalMainStoryAndThreads(state: GameState, rng: SeededRNG): void {
    const p99 = this.ensurePhase99State(state);
    const context = this.collectNarrativeContext(state);
    const c = state.character;
    const charId = c.characterId || c.name;

    // 1. Update Personal Main Story Theme if life situation evolved
    const themeInfo = this.computePersonalStoryThemeInfo(state);
    if (p99.personalMainStory.currentTheme !== themeInfo.code) {
      p99.personalMainStory.currentTheme = themeInfo.code;
      p99.personalMainStory.currentThemeTitleTh = themeInfo.titleTh;
      p99.personalMainStory.currentAmbitionTh = themeInfo.ambitionTh;
      p99.personalMainStory.themeHistory.push({
        worldMonth: context.worldMonth,
        ageYears: context.characterAgeYears,
        theme: themeInfo.code,
        titleTh: themeInfo.titleTh,
        reasonTh: `เข็มทิศชีวิตเปลี่ยนผ่านสู่ "${themeInfo.titleTh}" ตามพัฒนาการและประสบการณ์จริง`
      });
      p99.personalMainStory.definingMomentsTh.push(
        `อายุ ${context.characterAgeYears} ปี: ก้าวสู่เส้นทาง "${themeInfo.titleTh}"`
      );
    }

    // 2. Ensure up to 2–3 eligible Adaptive Story Arc threads are active (Age 12+ only; childhood uses Phase 10.5.1 Childhood Story Chains)
    const activeThreads = p99.storyThreads.filter((t) => t.status === 'ACTIVE');
    if (context.characterAgeYears >= 12 && activeThreads.length < 2) {
      const existingArcIds = new Set(p99.storyThreads.map((t) => t.arcArchetypeId));
      const firstGateOpened = context.worldEra === 'POST_FIRST_GATE';
      const isAwakened = context.awakeningStatus === 'AWAKENED';

      const eligibleArcs = PHASE99_STORY_ARC_ARCHETYPES.filter((arc) => {
        if (existingArcIds.has(arc.id)) return false;
        if (arc.world !== 'both' && arc.world !== context.worldType) return false;
        if (context.characterAgeYears < arc.minStartAgeYears || context.characterAgeYears > arc.maxStartAgeYears) {
          return false;
        }
        if (arc.requiresPostFirstGate && (context.worldType !== 'hunter' || !firstGateOpened)) {
          return false;
        }
        if (arc.requiresAwakened && !isAwakened) return false;
        if (arc.requiresNonAwakened && isAwakened) return false;
        return true;
      });

      if (eligibleArcs.length > 0) {
        const chosenArc = eligibleArcs[rng.nextInt(0, eligibleArcs.length - 1)];
        const boundNpc = this.bindActorForRole(state, chosenArc.primaryActorRole, true, rng);
        const firstStage = chosenArc.stages[0];
        const newThread: NarrativeStoryThread = {
          threadId: `thread_${chosenArc.id}_${context.worldMonth}`,
          arcArchetypeId: chosenArc.id,
          titleTh: chosenArc.titleTh,
          themeCode: chosenArc.themeCode,
          scope: chosenArc.scope,
          ownerCharacterId: charId,
          relatedActorIds: boundNpc ? [boundNpc.id] : [],
          primaryActorId: boundNpc?.id,
          primaryActorName: boundNpc?.name,
          originEventId: firstStage?.linkedArchetypeIds[0] || chosenArc.id,
          currentStage: firstStage?.stage || 'ASPIRATION',
          stageIndex: 0,
          chosenBranchPathTh: chosenArc.distinctBranchPathsTh[0],
          dependencies: [],
          nextEligibleMonth: context.worldMonth + 3,
          activeCommitments: [],
          lastProgressMonth: context.worldMonth,
          startedWorldMonth: context.worldMonth,
          expiryWorldMonth: context.worldMonth + 480,
          status: 'ACTIVE',
          historyNotesTh: [`เริ่มต้นเส้นเรื่อง "${chosenArc.titleTh}"`]
        };
        p99.storyThreads.push(newThread);
        if (!p99.personalMainStory.activeArcThreadId) {
          p99.personalMainStory.activeArcThreadId = newThread.threadId;
        }
      }
    }
  }

  /**
   * Dynamic Story Director: selects an eligible procedural or story arc GameEventDefinition for the current month.
   */
  public static selectMonthlyProceduralEventDefinition(
    state: GameState,
    rng: SeededRNG
  ): {
    eventDef: GameEventDefinition;
    archetype: ProceduralEventArchetype;
    boundNpc: NPCEntity | null;
    thread?: NarrativeStoryThread;
  } | null {
    const p99 = this.ensurePhase99State(state);
    this.updatePersonalMainStoryAndThreads(state, rng);
    const context = this.collectNarrativeContext(state);

    // 1. Check Active Story Arc Thread progression if ready (every 4+ months)
    const activeThreads = p99.storyThreads.filter((t) => t.status === 'ACTIVE');
    const shouldPrioritizeStoryArc =
      activeThreads.some((t) => t.nextEligibleMonth === 0) || rng.chance(0.18);
    if (shouldPrioritizeStoryArc) {
      for (const thread of activeThreads) {
        if (context.worldMonth < thread.nextEligibleMonth) continue;
        const arc = PHASE99_STORY_ARC_ARCHETYPES_BY_ID[thread.arcArchetypeId];
        if (!arc) continue;

        // If the character has aged past the current stage's linked archetypes, advance stageIndex to match current age
        while (thread.stageIndex < arc.stages.length - 1) {
          const curSpec = arc.stages[thread.stageIndex];
          const curArchs = (curSpec?.linkedArchetypeIds || [])
            .map((id) => PHASE99_EVENT_ARCHETYPES_BY_ID[id])
            .filter((a): a is ProceduralEventArchetype => Boolean(a));
          if (curArchs.length > 0 && curArchs.every((a) => context.characterAgeYears > a.maxAgeYears)) {
            thread.stageIndex += 1;
            thread.currentStage = arc.stages[thread.stageIndex].stage;
          } else {
            break;
          }
        }

        const stageSpec = arc.stages[thread.stageIndex];
        if (!stageSpec) continue;

        const candidateStageArchs = stageSpec.linkedArchetypeIds
          .map((id) => PHASE99_EVENT_ARCHETYPES_BY_ID[id])
          .filter((a): a is ProceduralEventArchetype => Boolean(a))
          .filter((a) => this.isArchetypeEligible(state, a, context, true).eligible);

        if (candidateStageArchs.length > 0) {
          const stageArch = candidateStageArchs[rng.nextInt(0, candidateStageArchs.length - 1)];
          const existingNpc = thread.primaryActorId
            ? (state.npcs || []).find((n) => n.id === thread.primaryActorId && n.alive) || null
            : null;
          const boundNpc =
            existingNpc ||
            this.bindActorForRole(state, stageArch.requiredActorRole, stageArch.allowFirstMeetingNpcCreation, rng);
          if (boundNpc && !thread.primaryActorId) {
            thread.primaryActorId = boundNpc.id;
            thread.primaryActorName = boundNpc.name;
          }

          const eventDef = this.buildProceduralGameEventDefinition(state, stageArch, boundNpc, context, thread);

          // Emergent Story Collision note when 2+ active threads are running concurrently
          if (activeThreads.length >= 2) {
            const otherThread = activeThreads.find((t) => t.threadId !== thread.threadId);
            if (otherThread) {
              const collisionKey = `${thread.arcArchetypeId}__${otherThread.arcArchetypeId}`;
              if (!p99.collisionEventsTriggered.includes(collisionKey)) {
                p99.collisionEventsTriggered.push(collisionKey);
              }
              eventDef.descriptionTemplate = `${eventDef.descriptionTemplate}\n\n[แรงกดดันซ้อนทับ: เหตุการณ์นี้เกิดขึ้นควบคู่กับภาระในเส้นเรื่อง "${otherThread.titleTh}" ที่คุณกำลังรับผิดชอบอยู่]`;
            }
          }

          this.markArchetypeTriggered(state, stageArch, boundNpc?.id);
          return { eventDef, archetype: stageArch, boundNpc, thread };
        }
      }
    }

    // 2. Evaluate indexed Procedural Event Archetypes with Smart Pacing & Context Weighting
    const eligibleArchetypes: { archetype: ProceduralEventArchetype; score: number }[] = [];
    const candidateArchetypes = Phase103PerformanceEngine.getIndexedProceduralArchetypes(state);
    for (const arch of candidateArchetypes) {
      const elig = this.isArchetypeEligible(state, arch, context, false);
      if (!elig.eligible) continue;

      let score = 20;
      if (arch.world === context.worldType) score += 18;

      if (
        context.currentFocus === 'study' &&
        (arch.subDomain === 'EDUCATION_GROWTH' ||
          arch.subDomain === 'ISEKAI_MAGIC_SCHOOL' ||
          arch.subDomain === 'HUNTER_RESEARCH_INDUSTRY')
      ) {
        score += 25;
      }
      if (
        (context.currentFocus === 'power' || context.currentFocus === 'physical') &&
        (arch.subDomain === 'ISEKAI_MAGIC_BLESSING' ||
          arch.subDomain === 'HUNTER_AWAKENING_POWER' ||
          arch.subDomain === 'EDUCATION_GROWTH')
      ) {
        score += 25;
      }
      if (
        context.currentFocus === 'adventure' &&
        (arch.subDomain === 'ISEKAI_ADVENTURE_EXPLORE' || arch.subDomain === 'HUNTER_MISSION_TEAM')
      ) {
        score += 25;
      }
      if (
        context.currentFocus === 'work' &&
        (arch.subDomain === 'CAREER_OPPORTUNITY' ||
          arch.subDomain === 'BUSINESS_FINANCE' ||
          arch.subDomain === 'ISEKAI_TRADE_INDUSTRY')
      ) {
        score += 25;
      }
      if (
        context.currentFocus === 'social' &&
        (arch.subDomain === 'FRIENDSHIP_RELATIONS' || arch.subDomain === 'CHILDHOOD_FAMILY')
      ) {
        score += 25;
      }
      if (
        (context.currentFocus === 'rest' || context.attributes.stress >= 65) &&
        (arch.subDomain === 'RECOVERY_RESILIENCE' || arch.intensity <= 2)
      ) {
        score += 30;
      }

      // Novelty boost for archetypes never triggered yet in this life
      const occ = p99.cooldownLedger.occurrenceCountByArchetypeId[arch.id] || 0;
      if (occ === 0) {
        score += 22;
      } else {
        score = Math.max(4, Math.round(score / (occ + 1)));
      }

      eligibleArchetypes.push({ archetype: arch, score });
    }

    if (eligibleArchetypes.length === 0) return null;

    const totalScore = eligibleArchetypes.reduce((sum, item) => sum + item.score, 0);
    let roll = rng.next() * totalScore;
    let chosenArch = eligibleArchetypes[0].archetype;
    for (const item of eligibleArchetypes) {
      roll -= item.score;
      if (roll <= 0) {
        chosenArch = item.archetype;
        break;
      }
    }

    const boundNpc = this.bindActorForRole(
      state,
      chosenArch.requiredActorRole,
      chosenArch.allowFirstMeetingNpcCreation,
      rng
    );
    if (chosenArch.requiredActorRole && !boundNpc) {
      return null;
    }

    const eventDef = this.buildProceduralGameEventDefinition(state, chosenArch, boundNpc, context);
    if (activeThreads.length >= 2) {
      const collisionKey = `${activeThreads[0].arcArchetypeId}__${activeThreads[1].arcArchetypeId}`;
      if (!p99.collisionEventsTriggered.includes(collisionKey)) {
        p99.collisionEventsTriggered.push(collisionKey);
      }
      eventDef.descriptionTemplate = `${eventDef.descriptionTemplate}\n\n[แรงกดดันซ้อนทับ: เหตุการณ์นี้เกิดขึ้นควบคู่กับภาระในเส้นเรื่อง "${activeThreads[0].titleTh}" และ "${activeThreads[1].titleTh}"]`;
    }
    this.markArchetypeTriggered(state, chosenArch, boundNpc?.id);
    return { eventDef, archetype: chosenArch, boundNpc };
  }

  /**
   * Records cooldowns and occurrence counts immediately when a procedural archetype is instantiated.
   */
  public static markArchetypeTriggered(
    state: GameState,
    archetype: ProceduralEventArchetype,
    boundNpcId?: string
  ): void {
    const p99 = this.ensurePhase99State(state);
    const currentTick = state.tick || 1;
    const ledger = p99.cooldownLedger;

    // Idempotent guard if already marked on this exact tick
    if (ledger.byArchetypeId[archetype.id] === currentTick) {
      return;
    }

    ledger.byArchetypeId[archetype.id] = currentTick;
    ledger.byDefinitionId[`p99_proc__${archetype.id}`] = currentTick;
    ledger.occurrenceCountByArchetypeId[archetype.id] =
      (ledger.occurrenceCountByArchetypeId[archetype.id] || 0) + 1;
    ledger.lastLifeStageByArchetypeId[archetype.id] = state.lifeStage || 'ADULT_LIFE';
    if (boundNpcId) {
      ledger.byActorId[boundNpcId] = currentTick;
    }

    p99.recentIntensityHistory.push(archetype.intensity);
    if (p99.recentIntensityHistory.length > 10) {
      p99.recentIntensityHistory.shift();
    }
    if (archetype.intensity >= 4) {
      p99.lastMajorEventWorldMonth = currentTick;
    }
    p99.totalProceduralEventsInstantiated += 1;
  }

  /**
   * Atomic Post-Choice Resolution Hook: records Long-Term Narrative Memory, True Causal Attribution,
   * Follow-up scheduling, Story Arc progression, Dynamic Life Chapters, and Custom Skill progression.
   */
  public static onEventChoiceResolved(
    state: GameState,
    activeEvent: ActiveEventInstance,
    choiceDef: EventChoiceDefinition,
    succeeded: boolean,
    outcomeTextTh: string,
    rng: SeededRNG
  ): void {
    const p99 = this.ensurePhase99State(state);
    const c = state.character;
    const charId = c.characterId || c.name;
    const currentTick = state.tick || 1;
    const ageYears = Math.floor(c.ageMonths / 12);

    // Atomic Guard: never resolve the same event instance twice
    const txId = `${activeEvent.instanceId}__${choiceDef.id}__${currentTick}`;
    if (p99.resolvedTransactionIds.includes(txId)) {
      return;
    }
    p99.resolvedTransactionIds.push(txId);
    if (p99.resolvedTransactionIds.length > 300) {
      p99.resolvedTransactionIds.shift();
    }

    const outcomeObj = succeeded ? choiceDef.successOutcome : choiceDef.failureOutcome || choiceDef.successOutcome;
    const setFlags = outcomeObj?.setFlags || [];
    const archetypeId = activeEvent.eventId.startsWith('p99_proc__')
      ? activeEvent.eventId.replace('p99_proc__', '')
      : undefined;
    const archetype = archetypeId ? PHASE99_EVENT_ARCHETYPES_BY_ID[archetypeId] : undefined;

    if (archetype) {
      this.markArchetypeTriggered(state, archetype, activeEvent.targetNpcId);
    }

    // 1. Check if a Phase 9.8 Custom Skill was used in this choice -> record real usage, mastery & control gain!
    const customSkillFlag = setFlags.find((f) => f.startsWith('p99_used_custom_skill::'));
    if (customSkillFlag) {
      const customSkillId = customSkillFlag.replace('p99_used_custom_skill::', '');
      const customSkill = state.customSkillsRegistry?.[customSkillId];
      if (customSkill) {
        p99.totalCustomSkillChoicesResolved += 1;
        customSkill.usageCount = (customSkill.usageCount || 0) + 1;
        const masteryGain = succeeded ? 3 : 1;
        if (c.powerEvolutionState) {
          c.powerEvolutionState.powerControl = Math.min(100, c.powerEvolutionState.powerControl + 2);
          c.powerEvolutionState.powerMastery = Math.min(100, c.powerEvolutionState.powerMastery + masteryGain);
          if (c.powerEvolutionState.customSkillMasteryById) {
            const curM = c.powerEvolutionState.customSkillMasteryById[customSkillId] || 15;
            c.powerEvolutionState.customSkillMasteryById[customSkillId] = Math.min(100, curM + masteryGain);
          }
          if (c.powerEvolutionState.experienceLedger) {
            if (succeeded) {
              c.powerEvolutionState.experienceLedger.skillSuccessCount += 1;
            } else {
              c.powerEvolutionState.experienceLedger.skillFailureCount += 1;
            }
          }
        }
      }
    }

    // 2. Record NarrativeMemoryRecord in Phase 9.9
    const targetNpc = activeEvent.targetNpcId
      ? (state.npcs || []).find((n) => n.id === activeEvent.targetNpcId)
      : undefined;

    const memoryRecord: NarrativeMemoryRecord = {
      memoryId: `nmem_${currentTick}_${rng.nextInt(100, 999)}`,
      sourceEventId: activeEvent.eventId,
      resolutionId: txId,
      worldMonth: currentTick,
      characterAgeYears: ageYears,
      characterIds: [charId],
      primaryNpcId: targetNpc?.id,
      primaryNpcName: targetNpc?.name,
      location: state.playerLocation || state.world?.primaryCityName || 'เมืองหลัก',
      eventTitleTh: activeEvent.title,
      decisionTh: choiceDef.text,
      actualOutcomeTh: outcomeTextTh,
      relationshipChangesTh: targetNpc ? [`ความสัมพันธ์กับ ${targetNpc.name} เปลี่ยนแปลงตามการตัดสินใจ`] : [],
      resourceChangesTh: [],
      importance: archetype && archetype.intensity >= 4 ? 'LIFE_DEFINING' : 'SIGNIFICANT',
      knownFacts: setFlags,
      storyReferences: [activeEvent.eventId],
      historicalReferences: []
    };
    p99.narrativeMemories.push(memoryRecord);
    if (p99.narrativeMemories.length > 250) {
      p99.narrativeMemories.shift();
    }

    // 3. Advance Active Story Arc Thread if this event belonged to one
    if (archetype) {
      const matchingThread = p99.storyThreads.find((t) => {
        if (t.status !== 'ACTIVE') return false;
        const arc = PHASE99_STORY_ARC_ARCHETYPES_BY_ID[t.arcArchetypeId];
        const stageSpec = arc?.stages[t.stageIndex];
        return Boolean(stageSpec && stageSpec.linkedArchetypeIds.includes(archetype.id));
      });

      if (matchingThread) {
        const arc = PHASE99_STORY_ARC_ARCHETYPES_BY_ID[matchingThread.arcArchetypeId];
        matchingThread.lastProgressMonth = currentTick;
        matchingThread.nextEligibleMonth = currentTick + 4;
        matchingThread.historyNotesTh.push(`ขั้นที่ ${matchingThread.stageIndex + 1}: ${choiceDef.text}`);
        matchingThread.stageIndex += 1;

        if (arc && matchingThread.stageIndex < arc.stages.length) {
          matchingThread.currentStage = arc.stages[matchingThread.stageIndex].stage;
        } else if (arc) {
          matchingThread.status = succeeded ? 'COMPLETED_SUCCESS' : 'COMPLETED_PARTIAL';
          const selectedEnding = succeeded
            ? arc.endingOutcomes[0]
            : arc.endingOutcomes[Math.min(1, arc.endingOutcomes.length - 1)];
          matchingThread.endingTitleTh = selectedEnding?.titleTh;
          matchingThread.endingSummaryTh = selectedEnding?.summaryTh;
          matchingThread.historyNotesTh.push(
            `บทสรุปเส้นเรื่อง: ${selectedEnding?.titleTh || 'เสร็จสมบูรณ์'} — ${selectedEnding?.summaryTh || ''}`
          );
          if (selectedEnding?.rewardFlags) {
            for (const rf of selectedEnding.rewardFlags) {
              state.storyFlags[rf] = true;
            }
          }
          this.updateDynamicLifeChapters(
            state,
            activeEvent.eventId,
            `บทสรุปเส้นเรื่อง: ${arc.titleTh}`,
            selectedEnding?.titleTh || choiceDef.text
          );
        }
      }
    }

    // 4. Schedule Follow-up Rule & Record True Causal Attribution
    const fupFlag = setFlags.find((f) => f.startsWith('p99_fup_trigger::'));
    const rawFupId = fupFlag
      ? fupFlag.replace('p99_fup_trigger::', '')
      : archetype?.followUpRuleIds?.[0];

    if (rawFupId && succeeded && ageYears >= 12) {
      const rule = PHASE99_FOLLOW_UP_RULES_BY_ID[rawFupId];
      // Prevent self-looping procedural follow-ups (e.g. arch_com_04 -> fup_02 -> arch_com_04)
      const isSelfLoop = Boolean(rule?.targetArchetypeId && archetype?.id === rule.targetArchetypeId);
      const alreadyQueuedSame = Boolean(
        rule?.targetArchetypeId &&
          (state.scheduledConsequences || []).some(
            (sc) => !sc.resolved && sc.forcedEventId === `p99_proc__${rule.targetArchetypeId}`
          )
      );
      if (rule && !isSelfLoop && !alreadyQueuedSame) {
        const delayMonths = Math.max(6, rng.nextInt(rule.delayMonthsMin, rule.delayMonthsMax));
        const triggerTick = currentTick + delayMonths;
        const actorName = targetNpc?.name || 'ผู้เกี่ยวข้อง';
        const renderedEffectSummary = rule.effectSummaryTh.replace(/\{actorName\}/g, actorName);

        const causalRecord: CausalAttributionRecord = {
          causalId: `causal_${currentTick}_${rng.nextInt(100, 999)}`,
          originEventId: activeEvent.eventId,
          originDecisionTh: `${activeEvent.title} (${choiceDef.text})`,
          resolutionId: txId,
          originWorldMonth: currentTick,
          resolvedWorldMonth: triggerTick,
          actorId: targetNpc?.id || charId,
          actorName,
          classification: rule.causalClassification,
          playerEarnedDirectCredit: rule.causalClassification === 'DIRECT_CAUSE' || rule.causalClassification === 'CONTRIBUTING_FACTOR',
          summaryTh: renderedEffectSummary,
          worldOrNpcImpactTh: rule.nameTh
        };
        p99.causalRecords.push(causalRecord);
        if (p99.causalRecords.length > 150) {
          p99.causalRecords.shift();
        }

        state.scheduledConsequences.push({
          id: `p99_sched_${rule.id}_${currentTick}`,
          triggerTick,
          sourceEventId: activeEvent.eventId,
          sourceChoiceId: choiceDef.id,
          createdAtTick: currentTick,
          description: renderedEffectSummary,
          forcedEventId: rule.targetArchetypeId ? `p99_proc__${rule.targetArchetypeId}` : undefined,
          flagToSet: rule.setFlagOnResolve,
          requiredAliveNpcId: targetNpc?.id,
          fallbackConsequenceText: rule.fallbackSummaryTh,
          resolved: false
        });
      }
    }

    // 5. Update Dynamic Life Chapters on major turning points
    if (
      (archetype && (archetype.intensity >= 4 || archetype.noveltyTags.includes('turning_point') || archetype.noveltyTags.includes('second_awakening'))) ||
      activeEvent.category === 'milestone'
    ) {
      this.updateDynamicLifeChapters(state, activeEvent.eventId, activeEvent.title, choiceDef.text);
    } else {
      const currentChapter = p99.lifeChapters[p99.lifeChapters.length - 1];
      if (currentChapter && currentChapter.majorDecisions.length < 8) {
        currentChapter.majorDecisions.push(`อายุ ${ageYears} ปี: ${activeEvent.title} -> ${choiceDef.text}`);
      }
    }
  }

  /**
   * Dynamically closes the previous Life Chapter and opens a new personalized Life Chapter
   * when a real turning point occurs (throttled to at least 24 months between chapters unless generational handoff).
   */
  public static updateDynamicLifeChapters(
    state: GameState,
    triggerEventId: string,
    triggerTitleTh: string,
    majorDecisionTh?: string
  ): void {
    const p99 = this.ensurePhase99State(state);
    const c = state.character;
    const charId = c.characterId || c.name;
    const currentTick = state.tick || 1;
    const ageYears = Math.floor(c.ageMonths / 12);

    const lastChapter = p99.lifeChapters[p99.lifeChapters.length - 1];
    if (
      lastChapter &&
      lastChapter.characterId === charId &&
      currentTick - lastChapter.startWorldMonth < 24 &&
      triggerEventId !== 'generational_handoff'
    ) {
      if (majorDecisionTh && lastChapter.majorDecisions.length < 8) {
        lastChapter.majorDecisions.push(`อายุ ${ageYears} ปี: ${triggerTitleTh} (${majorDecisionTh})`);
      }
      return;
    }

    if (lastChapter && lastChapter.endWorldMonth === null) {
      lastChapter.endWorldMonth = currentTick;
      lastChapter.endAgeYears = ageYears;
    }

    const charChaptersCount = p99.lifeChapters.filter((ch) => ch.characterId === charId).length;
    const chapterNum = charChaptersCount + 1;
    const themeInfo = this.computePersonalStoryThemeInfo(state);

    const newChapter: LifeChapterRecord = {
      chapterId: `chap_${charId}_${chapterNum}_${currentTick}`,
      characterId: charId,
      chapterNumber: chapterNum,
      startWorldMonth: currentTick,
      endWorldMonth: null,
      startAgeYears: ageYears,
      endAgeYears: null,
      title: `บทที่ ${chapterNum}: ${triggerTitleTh}`,
      themeSummaryTh: themeInfo.titleTh,
      originEventIds: [triggerEventId],
      majorAchievements: [],
      majorDecisions: majorDecisionTh ? [`จุดเปลี่ยนสำคัญ: ${majorDecisionTh}`] : [],
      relatedStoryThreads: p99.storyThreads.filter((t) => t.status === 'ACTIVE').map((t) => t.threadId)
    };
    p99.lifeChapters.push(newChapter);
  }

  /**
   * Multi-Generational Handoff: closes CHARACTER_SCOPE threads of the previous character,
   * transfers HOUSEHOLD_SCOPE, DYNASTY_SCOPE, ORGANIZATION_SCOPE, and WORLD_SCOPE threads to the heir,
   * resets per-character cooldowns, and opens Chapter 1 for the heir without granting false personal memories.
   */
  public static handleGenerationalTransferNarrative(
    state: GameState,
    previousCharacterId: string,
    newHeirCharacterId: string
  ): void {
    const p99 = this.ensurePhase99State(state);
    const currentTick = state.tick || 1;
    const heir = state.character;
    const heirAgeYears = Math.floor(heir.ageMonths / 12);
    const genNum = state.generationNumber || 2;

    for (const thread of p99.storyThreads) {
      if (thread.status !== 'ACTIVE') continue;
      if (thread.scope === 'CHARACTER_SCOPE') {
        thread.status = 'ABANDONED';
        thread.historyNotesTh.push('สิ้นสุดลงพร้อมกับการเปลี่ยนผ่านรุ่นสู่ทายาท');
      } else {
        thread.ownerCharacterId = newHeirCharacterId;
        thread.historyNotesTh.push(
          `ส่งต่อภารกิจและมรดกเส้นเรื่องสู่ทายาทรุ่นที่ ${genNum} (${heir.name})`
        );
      }
    }

    // Reset per-character archetype cooldowns while preserving world-unique occurrences
    const preservedWorldOccurrences: Record<string, number> = {};
    for (const [archId, count] of Object.entries(p99.cooldownLedger.occurrenceCountByArchetypeId)) {
      const arch = PHASE99_EVENT_ARCHETYPES_BY_ID[archId];
      if (arch && arch.uniquenessScope === 'ONCE_PER_WORLD') {
        preservedWorldOccurrences[archId] = count;
      }
    }
    p99.ownerCharacterId = newHeirCharacterId;
    p99.cooldownLedger.byArchetypeId = {};
    p99.cooldownLedger.occurrenceCountByArchetypeId = preservedWorldOccurrences;
    p99.recentIntensityHistory = [];

    const themeInfo = this.computePersonalStoryThemeInfo(state);
    const inheritedActiveThreads = p99.storyThreads.filter((t) => t.status === 'ACTIVE');

    p99.personalMainStory = {
      characterId: newHeirCharacterId,
      currentTheme: themeInfo.code,
      currentThemeTitleTh: themeInfo.titleTh,
      currentAmbitionTh: themeInfo.ambitionTh,
      activeArcThreadId: inheritedActiveThreads[0]?.threadId || null,
      themeHistory: [
        {
          worldMonth: currentTick,
          ageYears: heirAgeYears,
          theme: themeInfo.code,
          titleTh: `รับสืบทอดเจตนารมณ์รุ่นที่ ${genNum}`,
          reasonTh: `${heir.name} ก้าวขึ้นเป็นผู้สืบทอดตระกูล พร้อมรับมรดกเส้นเรื่อง ${inheritedActiveThreads.length} รายการ`
        }
      ],
      definingMomentsTh: [
        `รับไม้ต่อแห่งตระกูลในฐานะผู้สืบทอดรุ่นที่ ${genNum} เมื่ออายุ ${heirAgeYears} ปี`
      ]
    };

    this.updateDynamicLifeChapters(
      state,
      'generational_handoff',
      `ก้าวแรกของผู้สืบทอดรุ่นที่ ${genNum} (${heir.name})`,
      'รับสืบทอดมรดกตระกูลและเริ่มต้นเส้นทางของตนเอง'
    );
  }

  /**
   * Computes a dynamic, personalized Thai theme and ambition for the character's Personal Main Story.
   */
  public static computePersonalStoryThemeInfo(state: GameState): {
    code: PersonalStoryThemeCode;
    titleTh: string;
    ambitionTh: string;
  } {
    const c = state.character;
    const ageYears = Math.floor(c.ageMonths / 12);
    const firstGateOpened = Boolean(
      state.world?.firstGateOpened ||
      state.worldMilestones?.firstGateTriggered ||
      state.milestoneFlags?.firstGateTriggered
    );
    const customSkillsCount = c.powerEvolutionState?.customSkillIds?.length || 0;
    const hasSchool = Object.keys(state.powerSchoolsRegistry || {}).length > 0;
    const hasBusiness = (state.businessRegistry || []).some((b) => b.status === 'ACTIVE' || b.status === 'EXPANDING');

    if (ageYears < 12) {
      return {
        code: 'SELF_DISCOVERY',
        titleTh:
          c.world === 'isekai'
            ? 'วัยเยาว์แห่งการค้นพบความถนัดและสายใยครอบครัวในต่างโลก'
            : 'วัยเยาว์แห่งการเรียนรู้และการสั่งสมพื้นฐานชีวิต',
        ambitionTh: 'ค้นหาความถนัดที่แท้จริงและเติบโตอย่างแข็งแรง'
      };
    }
    if (c.world === 'hunter' && !firstGateOpened) {
      return {
        code: 'SELF_DISCOVERY',
        titleTh: 'การวางรากฐานการศึกษาและชีวิตในโลกยุคสงบก่อนวันเกตเปิด',
        ambitionTh: 'สั่งสมความรู้และวินัยเพื่อพร้อมรับความเปลี่ยนแปลงของโลก'
      };
    }
    if (hasSchool && ageYears >= 30) {
      return {
        code: 'SCHOOL_FOUNDER',
        titleTh: 'ปรมาจารย์ผู้ก่อตั้งสำนักวิชาและวางรากฐานมรดกข้ามรุ่น',
        ambitionTh: 'พัฒนาหลักสูตรสำนักวิชาและสร้างลูกศิษย์สืบทอดเจตนารมณ์'
      };
    }
    if (customSkillsCount > 0) {
      return {
        code: 'TALENT_MASTERY',
        titleTh:
          c.world === 'isekai'
            ? 'ผู้คิดค้นศาสตร์เวทเฉพาะตัวและบุกเบิกเส้นทางแห่งพลัง'
            : 'ผู้พัฒนาวิชาเฉพาะทางและก้าวข้ามขีดจำกัดในยุคแห่งเกต',
        ambitionTh: 'ขัดเกลาวิชาที่คิดค้นขึ้นเองให้ถึงระดับปรมาจารย์และบันทึกเป็นตำรา'
      };
    }
    if (hasBusiness) {
      return {
        code: 'ENTERPRISE_FOUNDER',
        titleTh: 'ผู้สร้างเครือข่ายเศรษฐกิจและความมั่งคั่งให้ตระกูล',
        ambitionTh: 'ขยายกิจการและห่วงโซ่อุปทานให้มั่นคงข้ามรุ่น'
      };
    }
    if (c.careerId && c.careerId !== 'none') {
      return {
        code: 'COMMONER_TO_EXPERT',
        titleTh: `การสร้างชื่อเสียงและความก้าวหน้าในสายอาชีพ (${c.careerName})`,
        ambitionTh: `ก้าวสู่ระดับแนวหน้าในอาชีพ ${c.careerName} และสร้างความมั่นคงให้ครอบครัว`
      };
    }
    return {
      code: 'ADVENTURER_JOURNEY',
      titleTh:
        c.world === 'isekai'
          ? 'การเติบโตและแสวงหาโอกาสในโลกแห่งเวทมนตร์และพรศักดิ์สิทธิ์'
          : 'การปรับตัวและยืนหยัดท่ามกลางโลกยุคพลังงานอีเธอร์',
      ambitionTh: 'สร้างรากฐานอาชีพ มิตรภาพ และความเชี่ยวชาญเฉพาะตัว'
    };
  }

  /**
   * Computes current life pressures in natural Thai for the Story Journal.
   */
  public static computePressureSummary(state: GameState): string {
    const c = state.character;
    const pressures: string[] = [];
    if (c.stats.stress >= 70) {
      pressures.push('ความเครียดสะสมสูง ควรหาจังหวะพักฟื้นและจัดสมดุลชีวิต');
    }
    if (c.stats.money < 100) {
      pressures.push('สภาพคล่องทางการเงินตึงตัว ต้องระมัดระวังรายจ่าย');
    }
    if ((state.world?.activeCrises || []).some((cr) => !cr.resolved)) {
      pressures.push('สถานการณ์ระดับโลกกำลังตึงเครียด ส่งผลต่อค่าครองชีพและภารกิจ');
    }
    if (pressures.length === 0) {
      return 'สมดุลชีวิตและทรัพยากรอยู่ในเกณฑ์มั่นคง พร้อมเปิดรับโอกาสใหม่';
    }
    return pressures.join(' • ');
  }

  /**
   * Builds the complete 9-Category Story Journal ViewModel for the UI.
   */
  public static buildStoryJournalViewModel(state: GameState): StoryJournalViewModel {
    const p99 = this.ensurePhase99State(state);
    const c = state.character;
    const charId = c.characterId || c.name;
    const currentTick = state.tick || 1;

    // 1. เรื่องราวชีวิตของฉัน
    const myLifeStory = {
      themeTh: p99.personalMainStory.currentThemeTitleTh,
      ambitionTh: p99.personalMainStory.currentAmbitionTh,
      pressureSummaryTh: this.computePressureSummary(state),
      turningPoints: p99.personalMainStory.themeHistory.slice(-10).map((th) => ({
        tick: th.worldMonth,
        ageYears: th.ageYears,
        titleTh: th.titleTh,
        summaryTh: th.reasonTh
      })),
      evolutionCount: p99.personalMainStory.themeHistory.length
    };

    // 2. เรื่องราวที่กำลังดำเนินอยู่
    const ongoingThreads = p99.storyThreads
      .filter((t) => t.status === 'ACTIVE')
      .map((t) => {
        const arc = PHASE99_STORY_ARC_ARCHETYPES_BY_ID[t.arcArchetypeId];
        const totalStages = arc?.stages.length || 5;
        return {
          id: t.threadId,
          titleTh: t.titleTh,
          scope: t.scope,
          stageLabelTh: `ขั้นที่ ${t.stageIndex + 1} จาก ${totalStages}`,
          progressTextTh: `${Math.round(((t.stageIndex + 1) / Math.max(1, totalStages)) * 100)}%`,
          primaryNpcNameTh: t.primaryActorName,
          lastNoteTh: t.historyNotesTh[t.historyNotesTh.length - 1] || 'กำลังดำเนินอยู่'
        };
      });

    // 3. บทชีวิต
    const lifeChapters = p99.lifeChapters
      .filter((ch) => ch.characterId === charId)
      .map((ch) => ({
        id: ch.chapterId,
        chapterNumber: ch.chapterNumber,
        titleTh: ch.title,
        themeTh: ch.themeSummaryTh,
        startAgeYears: ch.startAgeYears,
        endAgeYears: ch.endAgeYears,
        majorDecisionsTh: ch.majorDecisions
      }));

    // 4. เป้าหมายชีวิต
    const lifeGoals = (state.lifeGoals || []).map((g) => ({
      id: g.id,
      titleTh: g.title || g.description || g.id,
      statusTh:
        g.status === 'COMPLETED_TIER_3' || g.status === 'ACHIEVED_TIER_2' || g.status === 'ACHIEVED_TIER_1'
          ? 'สำเร็จแล้ว'
          : g.status === 'FAILED' || g.status === 'ABANDONED'
          ? 'ไม่สำเร็จ/ยุติ'
          : 'กำลังดำเนินการ',
      progressPct:
        g.status === 'COMPLETED_TIER_3'
          ? 100
          : g.status === 'ACHIEVED_TIER_2'
          ? 75
          : g.status === 'ACHIEVED_TIER_1'
          ? 50
          : 25
    }));

    // 5. คำสัญญาและภาระผูกพัน
    const activeCommitments = (state.commitments || [])
      .filter((cm) => cm.status === 'ACCEPTED' || cm.status === 'IN_PROGRESS')
      .map((cm) => {
        const npc = (state.npcs || []).find((n) => n.id === cm.counterpartyNpcId);
        const monthsLeft = Math.max(1, (cm.dueWorldMonth || currentTick + 6) - currentTick);
        return {
          id: cm.commitmentId,
          titleTh: cm.titleThai,
          targetNpcNameTh: npc?.name || 'ผู้เกี่ยวข้อง',
          dueAgeTextTh: `ครบกำหนดในอีกประมาณ ${monthsLeft} เดือน`,
          statusTh: 'อยู่ระหว่างดำเนินการ'
        };
      });
    const pendingConsequences = (state.scheduledConsequences || [])
      .filter((sc) => !sc.resolved)
      .slice(0, 8)
      .map((sc) => {
        const npc = sc.requiredAliveNpcId ? (state.npcs || []).find((n) => n.id === sc.requiredAliveNpcId) : undefined;
        const monthsLeft = Math.max(1, sc.triggerTick - currentTick);
        return {
          id: sc.id,
          titleTh: sc.description,
          targetNpcNameTh: npc?.name || 'เครือข่ายในเมือง',
          dueAgeTextTh: `คาดว่าจะส่งผลในอีกประมาณ ${monthsLeft} เดือน`,
          statusTh: 'รอผลสืบเนื่องตามเวลา'
        };
      });
    const promisesAndObligations = [...activeCommitments, ...pendingConsequences];

    // 6. เรื่องราวของคนรู้จัก
    const acquaintanceStories = (state.npcs || [])
      .filter((n) => n.alive && ((n.memory && n.memory.length > 0) || n.affection >= 15 || n.role === 'parent' || n.role === 'spouse' || n.role === 'child'))
      .slice(0, 16)
      .map((n) => {
        const npcMemories = p99.narrativeMemories
          .filter((m) => m.primaryNpcId === n.id)
          .slice(-4)
          .map((m) => `${m.eventTitleTh}: ${m.decisionTh}`);
        const fallbackMemories = (n.memory || []).slice(-3).map((m) => m.summary);
        const combined = npcMemories.length > 0 ? npcMemories : fallbackMemories;
        return {
          npcId: n.id,
          npcNameTh: n.name,
          roleTh: n.careerName || n.role || 'คนรู้จัก',
          affection: Math.round(n.affection || 0),
          trust: Math.round(n.trust || 0),
          sharedMemoriesTh: combined.length > 0 ? combined : ['ยังไม่มีเหตุการณ์ตัดสินใจสำคัญร่วมกัน']
        };
      });

    // 7. ผลจากการตัดสินใจ (Causal Attribution Graph)
    const attributionLabelMap: Record<CausalLinkClassification, string> = {
      DIRECT_CAUSE: 'ผลโดยตรงจากการตัดสินใจ',
      CONTRIBUTING_FACTOR: 'ปัจจัยร่วมที่ส่งเสริมผลลัพธ์',
      INDIRECT_INFLUENCE: 'อิทธิพลทางอ้อมในระยะยาว',
      CORRELATION_ONLY: 'เหตุการณ์ที่เกิดขึ้นในช่วงเวลาเดียวกัน'
    };
    const decisionConsequences = [...p99.causalRecords]
      .reverse()
      .slice(0, 20)
      .map((ca) => ({
        id: ca.causalId,
        causeTitleTh: ca.originDecisionTh,
        effectSummaryTh: ca.summaryTh,
        attributionLabelTh: attributionLabelMap[ca.classification] || 'ผลสืบเนื่อง',
        attributionType: ca.classification,
        monthsElapsed: Math.max(0, currentTick - ca.originWorldMonth)
      }));

    // 8. ประวัติศาสตร์โลก
    const worldHistory = (state.world?.historicalEvents || state.worldHistory || [])
      .slice(-15)
      .reverse()
      .map((wh) => ({
        tick: wh.worldMonth || 1,
        year: wh.year || Math.max(1, Math.ceil((wh.worldMonth || 1) / 12)),
        titleTh: wh.title,
        summaryTh: wh.summary
      }));

    // 9. ประวัติตระกูล
    const manualsAndHeirlooms: string[] = [
      ...Object.values(state.techniqueManualsRegistry || {}).map((m) => `ตำราวิชา: ${m.titleTh}`),
      ...Object.values(state.powerSchoolsRegistry || {}).map((s) => `สำนักวิชา: ${s.nameTh}`),
      ...(state.character.equipment || []).filter((eq) => eq.rarity === 'Legendary' || eq.rarity === 'Epic').map((eq) => `มรดกตระกูล: ${eq.name}`)
    ];
    const genNum = state.generationNumber || 1;
    const dynastyName = state.dynastyOverview?.dynastyName || '';
    const dynastyHistory = {
      generation: genNum,
      summaryTh: `ตระกูล${dynastyName ? ' ' + dynastyName : ''} รุ่นที่ ${genNum} สั่งสมเกียรติภูมิและสืบทอดมรดกความรู้ข้ามรุ่น`,
      inheritedThreadsCount: p99.storyThreads.filter(
        (t) => t.status === 'ACTIVE' && (t.scope === 'DYNASTY_SCOPE' || t.scope === 'HOUSEHOLD_SCOPE')
      ).length,
      heirloomsAndManualsTh: manualsAndHeirlooms
    };

    return {
      myLifeStory,
      ongoingThreads,
      lifeChapters,
      lifeGoals,
      promisesAndObligations,
      acquaintanceStories,
      decisionConsequences,
      worldHistory,
      dynastyHistory
    };
  }
}
