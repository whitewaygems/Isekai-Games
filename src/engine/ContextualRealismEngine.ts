import {
  ActiveEventInstance,
  ConsistencyValidationGroup,
  DeveloperEventTrace,
  EventChoiceDefinition,
  EventConsistencyValidationResult,
  EventContextSnapshot,
  EventRejectionReasonCode,
  GameEventDefinition,
  GameState,
  KnownFactRecord,
  NPCEntity,
  OpenStoryThread,
  RankTier,
  StoryDiagnosticTrace,
  WorldType,
} from '../types/game';
import { getCareerById } from '../data/careers';
import { getRankIndex, isRankAtLeast } from '../data/common';
import { getEventById } from '../data/events';
import { SeededRNG } from '../utils/rng';
import { TimeEngine } from './TimeEngine';
import { Phase7ContentEngine } from './Phase7ContentEngine';
import { WorldGenesisEngine } from './WorldGenesisEngine';
import { Phase93OrganizationEngine } from './Phase93OrganizationEngine';

// Event ID sets for domain-specific contextual validation
const HUNTER_POST_GATE_EVENT_PREFIXES = [
  'hunter_dungeon_',
  'hunter_mana_',
  'hunter_guild_',
  'hunter_porter_',
  'hunter_rank_',
  'hunter_black_market_',
  'hunter_rogue_',
  'hunter_dimensional_',
  'hunter_sea_gate_',
  'hunter_monster_',
  'hunter_unregistered_',
  'hunter_combat_',
  'hunter_international_',
  'hunter_charity_',
  'hunter_ether_',
  'hunter_s_rank_',
  'hunter_armory_',
  'hunter_ancient_',
  'hunter_poacher_',
  'hunter_awakened_',
  'hunter_subway_',
  'hunter_corporate_',
  'hunter_defense_',
  'hunter_legacy_',
  'hunter_drone_',
  'hunter_magic_beast_',
  'hunter_insurance_',
  'hunter_retired_',
  'hunter_chain_',
  'p6_car_10_hunter_',
  'p6_car_11_hunter_',
  'p6_car_12_hunter_',
  'p6_soc_06_hunter_',
  'p93_hnt_',
  'p93_chain_hnt_',
];

const AWAKENED_ONLY_EVENTS = new Set<string>([
  'hunter_rank_remeasurement_media',
  'hunter_s_rank_raid_call',
  'hunter_awakened_control_clinic',
  'hunter_dungeon_boss_mutation',
  'hunter_chain_double_1',
  'hunter_chain_double_2',
  'hunter_chain_double_3',
  'hunter_chain_redgate_1',
  'hunter_chain_redgate_2',
  'hunter_chain_redgate_3',
  'hunter_chain_eclipse_1',
  'hunter_chain_eclipse_2',
  'hunter_chain_eclipse_3',
]);

const HIGH_RANK_COMMAND_EVENTS = new Set<string>([
  'hunter_s_rank_raid_call',
  'isekai_legendary_bounty_hunt',
]);

const ACTIVE_EMPLOYMENT_REQUIRED_EVENTS = new Set<string>([
  'com_workplace_corruption',
  'com_burnout_crisis',
  'p6_car_01_promotion_assessment',
  'p6_car_02_headhunter_offer',
  'p6_car_03_layoff_restructuring',
  'p6_car_04_workplace_corruption_dilemma',
  'p6_car_05_junior_mentorship',
  'p6_car_06_occupational_hazard',
  'p6_car_07_isekai_royal_commission',
  'p6_car_08_isekai_caravan_expedition',
  'p6_car_09_isekai_guild_audit',
  'p6_car_10_hunter_gate_emergency_shift',
  'p6_car_11_hunter_ether_patent',
  'p6_car_12_hunter_media_spotlight',
  'p6_car_13_industry_conference_keynote',
  'p6_car_14_burnout_crossroads',
  'p6_car_15_capital_branch_transfer',
  'p6_car_16_senior_advisory_honor',
  'p6_rel_04_colleague_credit_dispute',
]);

const ACTIVE_BUSINESS_REQUIRED_EVENTS = new Set<string>([
  'p6_biz_02_supply_chain_shock',
  'p6_biz_03_guild_procurement_bid',
  'p6_biz_04_worker_wage_negotiation',
  'p6_biz_05_competitor_price_war',
  'p6_biz_06_new_district_branch',
  'p6_biz_07_tax_and_ledger_audit',
  'p6_biz_08_product_innovation',
  'p6_biz_09_warehouse_hazard',
  'p6_biz_10_buyout_offer',
  'p6_biz_11_economic_slump_pivot',
  'p6_biz_12_flagship_recognition',
]);

const GUILD_MEMBERSHIP_REQUIRED_EVENTS = new Set<string>([
  'com_guild_party_invite',
  'p6_car_09_isekai_guild_audit',
  'p6_rel_11_guildmate_joint_investment',
  'hunter_guild_territory_dispute',
  'hunter_guild_charity_match',
  'isekai_adventurer_rookie_rescue',
]);

const SPOUSE_REQUIRED_EVENTS = new Set<string>([
  'p6_fam_03_marriage_milestone_plan',
  'p6_fam_06_household_budget_strain',
]);

const PARTNER_OR_SPOUSE_REQUIRED_EVENTS = new Set<string>([
  'p6_rel_06_partner_risk_disagreement',
]);

const CHILD_REQUIRED_EVENTS = new Set<string>([
  'com_child_talent_discovery',
  'p6_fam_04_child_talent_discovery',
  'p6_fam_05_child_academy_enrollment',
  'p6_fam_09_child_career_autonomy',
]);

const PARENT_REQUIRED_EVENTS = new Set<string>([
  'com_parent_illness',
  'p6_fam_01_parents_support_proud',
  'p6_fam_07_aging_parent_care',
]);

const SIBLING_REQUIRED_EVENTS = new Set<string>([
  'com_sibling_dispute',
  'p6_fam_02_sibling_career_venture',
]);

const PEACEFUL_ONLY_EVENTS = new Set<string>([
  'com_peaceful_garden_hobby',
  'p6_fam_08_family_festival_vacation',
  'isekai_harvest_goddess_festival',
  'com_culinary_feast',
]);

export class ContextualRealismEngine {
  /**
   * Initializes or migrates Phase 6.5 state fields safely on new or loaded games.
   */
  public static ensurePhase65State(state: GameState): void {
    const defaultCity =
      state.world?.primaryCityName ||
      (state.character.world === 'isekai' ? 'นครหลวงเอลโดเรีย' : 'มหานครนีโอ-โซล');

    if (!state.playerLocation) {
      state.playerLocation = defaultCity;
    }

    if (!state.openStoryThreads) {
      state.openStoryThreads = [];
    }

    if (!state.knownFacts) {
      state.knownFacts = [
        {
          id: 'fact_home_region',
          factKey: 'known_home_region',
          title: `ภูมิลำเนาและเขตที่พักอาศัย (${state.playerLocation})`,
          category: 'WORLD',
          discoveredAtTick: state.tick || 0,
          source: 'จุดเริ่มต้นชีวิต',
          isSecret: false,
        },
      ];
    }

    // Sync timeline/awakening facts automatically
    if (
      state.character.world === 'hunter' &&
      state.character.ageMonths >= 144 &&
      !state.knownFacts.some((f) => f.factKey === 'first_gate_appeared')
    ) {
      state.knownFacts.push({
        id: 'fact_first_gate',
        factKey: 'first_gate_appeared',
        title: 'การปรากฏของเกตมิติแห่งแรกและสมาคมฮันเตอร์',
        category: 'GATE',
        discoveredAtTick: state.tick,
        source: 'เหตุการณ์ประวัติศาสตร์โลกอายุ 12 ปี',
        isSecret: false,
      });
    }

    if (
      state.character.awakened &&
      !state.knownFacts.some((f) => f.factKey === 'player_awakened_nature')
    ) {
      state.knownFacts.push({
        id: 'fact_player_awakened',
        factKey: 'player_awakened_nature',
        title: `แก่นพลังที่ตื่นขึ้น: ${state.character.blessingOrPowerName}`,
        category: 'WORLD',
        discoveredAtTick: state.tick,
        source: 'การตื่นรู้พลัง',
        isSecret: false,
      });
    }

    if (!state.contextReferences) {
      state.contextReferences = [];
    }

    if (!state.eventResolutionHistory) {
      state.eventResolutionHistory = [];
    }

    if (!state.storyDiagnostics) {
      state.storyDiagnostics = [];
    }

    if (!state.eventValidationVersion) {
      state.eventValidationVersion = '6.5.0';
    }

    if (!state.realismMetrics) {
      state.realismMetrics = {
        invalidEventsRejected: 0,
        contradictionsPrevented: 0,
        duplicateOutcomesPrevented: 0,
        brokenChainsRerouted: 0,
        timelineErrorsPrevented: 0,
        remoteEncountersAdapted: 0,
        injuryPenaltiesApplied: 0,
      };
    }

    if (!state.developerEventTraces) {
      state.developerEventTraces = [];
    }

    if (!state.milestoneFlags) {
      state.milestoneFlags = {
        firstGateTriggered: Boolean(state.world?.firstGateOpened || state.storyFlags['survived_first_gate_day']),
        hunterAwakeningEvaluated: Boolean(state.storyFlags['age12_awakening_evaluated'] && state.character.world === 'hunter'),
        isekaiBlessingEvaluated: Boolean(state.storyFlags['age12_awakening_evaluated'] && state.character.world === 'isekai'),
        adultTransitionResolved: Boolean(
          state.completedUniqueEvents.includes('isekai_milestone_age15') ||
            state.completedUniqueEvents.includes('hunter_milestone_age15')
        ),
      };
    }
  }

  /**
   * Authoritative minimum age in months for an event definition (Section 15 & Section 16).
   * Enforces that all age-12 / post-Gate / Blessing / Awakening / Career / Dungeon / Faction / World Crisis
   * events have an effective minAgeMonths of at least 144.
   */
  private static minAgeCache = new WeakMap<GameEventDefinition, number>();
  private static maxAgeCache = new WeakMap<GameEventDefinition, number>();
  private static postGateHunterCache = new WeakMap<
    GameEventDefinition,
    { isAge12Content: boolean; reason?: string }
  >();
  private static postGateIsekaiCache = new WeakMap<
    GameEventDefinition,
    { isAge12Content: boolean; reason?: string }
  >();

  public static getEffectiveMinAgeMonths(ev: GameEventDefinition): number {
    const cached = this.minAgeCache.get(ev);
    if (cached !== undefined) return cached;

    const req = ev.requirements || {};
    const directMinMonths = Math.max(
      ev.minAgeMonths ?? 0,
      req.minAgeMonths ?? 0,
      req.exactAgeYears !== undefined ? req.exactAgeYears * 12 : 0,
      req.minAgeYears !== undefined ? req.minAgeYears * 12 : 0
    );

    const isAge12OrAdultCategory =
      ev.category === 'awakening' ||
      ev.category === 'dungeon' ||
      ev.category === 'career' ||
      ev.category === 'faction' ||
      ev.category === 'world_crisis';

    const checkWorld: WorldType = ev.world === 'hunter' ? 'hunter' : 'isekai';
    const isAge12Content =
      isAge12OrAdultCategory ||
      (ev.world === 'hunter' && this.isPostGateOrAge12Content(ev, 'hunter').isAge12Content) ||
      (ev.world === 'isekai' && this.isPostGateOrAge12Content(ev, 'isekai').isAge12Content) ||
      (ev.world === 'common' && this.isPostGateOrAge12Content(ev, checkWorld).isAge12Content);

    const result = isAge12Content ? Math.max(144, directMinMonths) : directMinMonths;
    this.minAgeCache.set(ev, result);
    return result;
  }

  /**
   * Authoritative maximum age in months for an event definition (Section 15).
   */
  public static getEffectiveMaxAgeMonths(ev: GameEventDefinition): number {
    const cached = this.maxAgeCache.get(ev);
    if (cached !== undefined) return cached;

    const req = ev.requirements || {};
    const candidates: number[] = [1200];
    if (typeof ev.maxAgeMonths === 'number') candidates.push(ev.maxAgeMonths);
    if (typeof req.maxAgeMonths === 'number') candidates.push(req.maxAgeMonths);
    if (typeof req.exactAgeYears === 'number') candidates.push(req.exactAgeYears * 12 + 11);
    if (typeof req.maxAgeYears === 'number') candidates.push(req.maxAgeYears * 12 + 11);
    const result = Math.min(...candidates);
    this.maxAgeCache.set(ev, result);
    return result;
  }

  /**
   * Detects whether an event contains post-Gate (Hunter Age 12+) or Temple Blessing / Awakening (Isekai Age 12+)
   * content that is strictly forbidden before age 12 (144 months).
   */
  public static isPostGateOrAge12Content(
    ev: GameEventDefinition,
    worldType?: WorldType
  ): { isAge12Content: boolean; reason?: string } {
    const resolvedWorld: WorldType =
      worldType || (ev.world === 'hunter' ? 'hunter' : 'isekai');
    const cache =
      resolvedWorld === 'hunter' ? this.postGateHunterCache : this.postGateIsekaiCache;
    const cached = cache.get(ev);
    if (cached) return cached;

    let res: { isAge12Content: boolean; reason?: string } = { isAge12Content: false };

    if (
      ev.category === 'awakening' ||
      ev.category === 'dungeon' ||
      ev.category === 'career' ||
      ev.category === 'faction' ||
      ev.category === 'world_crisis'
    ) {
      res = {
        isAge12Content: true,
        reason: `หมวดหมู่เหตุการณ์ (${ev.category}) ต้องมีอายุอย่างน้อย 12 ปี (144 เดือน)`,
      };
      cache.set(ev, res);
      return res;
    }

    const combinedText = `${ev.title || ''} ${ev.descriptionTemplate || ''}`;

    if (resolvedWorld === 'hunter') {
      if (
        ev.id === 'hunter_milestone_age12' ||
        ev.id === 'hunter_milestone_age15' ||
        HUNTER_POST_GATE_EVENT_PREFIXES.some((prefix) => ev.id.startsWith(prefix))
      ) {
        res = {
          isAge12Content: true,
          reason: 'โลกฮันเตอร์ก่อนอายุ 12 ปี (144 เดือน) ยังไม่มีเกตมิติหรืออุตสาหกรรมฮันเตอร์',
        };
      } else if (
        /(เกตมิติ|รอยแยกมิติ|เกตแรก|ดันเจี้ยน|สมาคมฮันเตอร์|ใบอนุญาตฮันเตอร์|แรงก์\s*[SABCDEF]|ตื่นพลัง|ผู้ตื่นพลัง|คริสตัลมานา|คลื่นอีเธอร์|มอนสเตอร์หลุด)/i.test(
          combinedText
        )
      ) {
        res = {
          isAge12Content: true,
          reason: 'เนื้อหาอ้างอิงเกต/ฮันเตอร์/การตื่นพลัง ซึ่งยังไม่เกิดขึ้นก่อนอายุ 12 ปี (144 เดือน)',
        };
      }
    } else if (resolvedWorld === 'isekai') {
      if (
        ev.id === 'isekai_milestone_age12' ||
        ev.id === 'isekai_milestone_age15' ||
        ev.id === 'p7_isk_010'
      ) {
        res = {
          isAge12Content: true,
          reason: 'พิธีรับพรและประเมินพลังแห่งวิหารเกิดขึ้นเมื่ออายุครบ 12 ปี (144 เดือน)',
        };
      } else if (
        /(พิธีรับพร|พิธีประทานพร|พิธีศิลาดารา|แท่นศิลาดารา|ตื่นพลังเวท|ย่างเข้าวัยรุ่น.*วิหาร)/i.test(
          combinedText
        )
      ) {
        res = {
          isAge12Content: true,
          reason: 'เนื้อหาอ้างอิงพิธีรับพรหรือการตื่นพลังวัย 12 ปี ซึ่งยังไม่เกิดขึ้นก่อนเดือนที่ 144',
        };
      }
    }

    cache.set(ev, res);
    return res;
  }

  /**
   * Records a bounded DeveloperEventTrace entry for Section 26 debugging & automated tests.
   */
  public static recordDeveloperEventTrace(
    state: GameState,
    trace: DeveloperEventTrace
  ): void {
    if (!state.developerEventTraces) {
      state.developerEventTraces = [];
    }
    state.developerEventTraces.unshift(trace);
    if (state.developerEventTraces.length > 80) {
      state.developerEventTraces.length = 80;
    }
  }

  /**
   * Returns living family/relationship counts and key facts for Single Source of Truth checks.
   */
  public static getRelationshipFacts(state: GameState): {
    livingSpouse?: NPCEntity;
    livingLover?: NPCEntity;
    livingChildren: NPCEntity[];
    livingParents: NPCEntity[];
    livingSiblings: NPCEntity[];
    hasConflictNpc: boolean;
  } {
    const livingNpcs = state.npcs.filter((n) => n.alive);
    const livingSpouse = livingNpcs.find(
      (n) =>
        n.role === 'spouse' ||
        n.relationshipTags?.includes('Spouse') ||
        state.familyRelationships?.some(
          (f) => f.npcId === n.id && f.relation === 'spouse' && f.alive && !f.divorcedAtTick
        )
    );
    const livingLover = livingNpcs.find(
      (n) => n.role === 'lover' || n.relationshipTags?.includes('Partner')
    );
    const livingChildren = livingNpcs.filter(
      (n) =>
        n.role === 'child' ||
        state.childrenIds?.includes(n.id) ||
        state.familyRelationships?.some((f) => f.npcId === n.id && f.relation === 'child' && f.alive)
    );
    const livingParents = livingNpcs.filter((n) => n.role === 'parent');
    const livingSiblings = livingNpcs.filter((n) => n.role === 'sibling');
    const hasConflictNpc = livingNpcs.some(
      (n) =>
        n.affection < 35 ||
        n.trust < 30 ||
        n.isRival ||
        n.relationshipTags?.includes('Rival') ||
        n.relationshipTags?.includes('Enemy') ||
        n.relationshipMemories?.some((m) => m.tag === 'betrayed' || m.tag === 'caused_loss')
    );

    return {
      livingSpouse,
      livingLover,
      livingChildren,
      livingParents,
      livingSiblings,
      hasConflictNpc,
    };
  }

  /**
   * Determines whether the player is currently unemployed or retired.
   */
  public static getEmploymentFacts(state: GameState): {
    isUnemployed: boolean;
    isRetired: boolean;
    isGuildMember: boolean;
    refusedGuildOffer: boolean;
    activeBusinessesCount: number;
    ownedBusinessesCount: number;
  } {
    const { character, careerProgress, storyFlags, businessRegistry } = state;
    const isChildOrJoblessId =
      !character.careerId ||
      character.careerId === 'career_child' ||
      character.careerId === 'career_unemployed' ||
      character.careerId === 'common_unemployed';
    const isUnemployed = Boolean(careerProgress?.isUnemployed || isChildOrJoblessId);
    const isRetired = Boolean(careerProgress?.isRetired || storyFlags['player_is_retired']);

    const careerDef = getCareerById(character.careerId);
    const isGuildCareer =
      careerDef?.category === 'guild' ||
      careerDef?.specializationGroup === 'ADVENTURER' ||
      careerDef?.specializationGroup === 'HUNTER' ||
      careerDef?.specializationGroup === 'HUNTER_SUPPORT';

    const refusedGuildOffer = Boolean(
      storyFlags['refused_guild_offer'] ||
        storyFlags['declined_guild_invitation'] ||
        storyFlags['hunter_independent_path']
    );

    const isGuildMember = Boolean(
      !isRetired &&
        (character.isGuildMember ||
          storyFlags['joined_major_guild'] ||
          storyFlags['guild_registered'] ||
          (isGuildCareer && !refusedGuildOffer))
    );

    const ownedBusinesses = businessRegistry || [];
    const activeBusinesses = ownedBusinesses.filter(
      (b) => b.status !== 'BANKRUPT' && b.status !== 'SOLD' && b.playerOwnershipPct > 0
    );

    return {
      isUnemployed,
      isRetired,
      isGuildMember,
      refusedGuildOffer,
      activeBusinessesCount: activeBusinesses.length,
      ownedBusinessesCount: ownedBusinesses.length,
    };
  }

  /**
   * Builds the Single Source of Truth EventContextSnapshot (Sections 2 & 4).
   * Explicitly separates Current Facts from Historical Facts.
   */
  public static buildContextSnapshot(
    state: GameState,
    ev?: GameEventDefinition,
    targetNpc?: NPCEntity,
    triggerReason = 'การจำลองเหตุการณ์ตามบริบทชีวิตประจำเดือน'
  ): EventContextSnapshot {
    this.ensurePhase65State(state);
    const { character, world, personalFinances, storyMemory, storyFlags } = state;
    const relFacts = this.getRelationshipFacts(state);
    const empFacts = this.getEmploymentFacts(state);

    const activeCrisis = (world.activeCrises || []).find(
      (c) => !c.resolved && c.state !== 'RESOLVED'
    );
    const isWarActive = Boolean(
      world.warTension >= 70 ||
        storyFlags['war_declared'] ||
        activeCrisis?.state === 'CRITICAL' ||
        activeCrisis?.state === 'ESCALATING'
    );

    const activeInjuryNames = (character.activeInjuries || [])
      .filter((i) => i.severity !== 'Permanent Injury' && i.monthsRemaining > 0)
      .map((i) => i.name);

    const permanentInjuryNames = [
      ...character.injuries,
      ...(character.activeInjuries || [])
        .filter((i) => i.severity === 'Permanent Injury' || i.monthsRemaining === -1)
        .map((i) => i.name),
    ];
    const uniquePermInjuries = Array.from(new Set(permanentInjuryNames));

    const pastCareers = character.careerHistory.filter((c) => c !== character.careerName);

    // Build human-readable history references
    const historyReferences: string[] = [];
    if (empFacts.isRetired && pastCareers.length > 0) {
      historyReferences.push(`เกษียณจากสายอาชีพ (${pastCareers[pastCareers.length - 1]})`);
    } else if (empFacts.isUnemployed && pastCareers.length > 0) {
      historyReferences.push(`อดีตผู้ประกอบอาชีพ ${pastCareers[pastCareers.length - 1]} (ปัจจุบันว่างงาน)`);
    }
    if (empFacts.refusedGuildOffer && !empFacts.isGuildMember) {
      historyReferences.push('เคยปฏิเสธคำเชิญเข้าสังกัดกิลด์ใหญ่ (สายอิสระ)');
    }
    if (uniquePermInjuries.length > 0) {
      historyReferences.push(`มีอาการบาดเจ็บเรื้อรัง/ถาวร: ${uniquePermInjuries.join(', ')}`);
    }
    if (relFacts.livingSpouse) {
      historyReferences.push(`คู่สมรสปัจจุบัน: ${relFacts.livingSpouse.name}`);
    }
    if (relFacts.livingChildren.length > 0) {
      historyReferences.push(`มีบุตร ${relFacts.livingChildren.length} คน`);
    }
    if (targetNpc) {
      const recentMemories = (targetNpc.relationshipMemories || []).slice(-2);
      for (const mem of recentMemories) {
        historyReferences.push(`ความทรงจำกับ ${targetNpc.name}: ${mem.summary}`);
      }
    }

    const activeFlagKeys = Object.entries(storyFlags)
      .filter(([, v]) => Boolean(v))
      .map(([k]) => k)
      .slice(-25);

    const relevantNpcIds: string[] = [];
    if (targetNpc) relevantNpcIds.push(targetNpc.id);
    if (relFacts.livingSpouse && !relevantNpcIds.includes(relFacts.livingSpouse.id)) {
      relevantNpcIds.push(relFacts.livingSpouse.id);
    }

    const relevantFactionIds: string[] = [];
    if (character.factionId) relevantFactionIds.push(character.factionId);
    if (targetNpc?.factionId && !relevantFactionIds.includes(targetNpc.factionId)) {
      relevantFactionIds.push(targetNpc.factionId);
    }

    return {
      eventId: ev?.id || 'context_probe',
      triggerReason,
      tick: state.tick,
      ageMonths: character.ageMonths,
      ageDisplay: TimeEngine.formatLifeAge(character.ageMonths),
      world: character.world,
      locationId: state.playerLocation || world.primaryCityName,
      relevantNpcIds,
      relevantFactionIds,
      currentFacts: {
        careerId: character.careerId,
        careerName: empFacts.isRetired
          ? `${character.careerName} (เกษียณ)`
          : empFacts.isUnemployed
          ? 'ว่างงาน / อิสระ'
          : character.careerName,
        isUnemployed: empFacts.isUnemployed,
        isRetired: empFacts.isRetired,
        isGuildMember: empFacts.isGuildMember,
        awakened: character.awakened,
        rank: character.rank,
        cash: personalFinances ? personalFinances.cash : character.stats.money,
        totalDebt: personalFinances ? personalFinances.totalDebt : 0,
        hasSpouse: Boolean(relFacts.livingSpouse),
        spouseName: relFacts.livingSpouse?.name,
        livingChildrenCount: relFacts.livingChildren.length,
        permanentInjuries: uniquePermInjuries,
        activeInjuries: activeInjuryNames,
        activeCrisisState: activeCrisis?.state,
        isWarActive,
      },
      historicalFacts: {
        pastCareers,
        highestRankAchieved: state.highestRankAchieved,
        completedChains: [...(storyMemory.completedChains || [])],
        majorDecisionsCount: (storyMemory.majorLifeEvents || []).length,
        recentEventIds: (storyMemory.eventHistory || []).slice(-10),
        refusedGuildOffer: empFacts.refusedGuildOffer,
        hadBankruptcy: Boolean((personalFinances?.bankruptcyCount || 0) > 0),
        pastInjuriesCount: uniquePermInjuries.length + activeInjuryNames.length,
      },
      historyReferences,
      activeStoryFlags: activeFlagKeys,
      knownFactKeys: (state.knownFacts || []).map((f) => f.factKey),
      availableResources: {
        money: character.stats.money,
        netWorth: personalFinances ? personalFinances.netWorth : character.stats.money,
        equippedItems: character.equipment.filter((e) => e.equipped).map((e) => e.id),
        ownedBusinessCount: empFacts.ownedBusinessesCount,
        activeBusinessCount: empFacts.activeBusinessesCount,
      },
    };
  }

  /**
   * Validates an event against all 10 Consistency Groups (Sections 3 & 21).
   * If any group fails, increments realismMetrics and returns valid: false with failureReason.
   */
  public static validateEventConsistency(
    state: GameState,
    ev: GameEventDefinition,
    targetNpc?: NPCEntity
  ): EventConsistencyValidationResult {
    this.ensurePhase65State(state);
    const {
      character,
      world,
      storyFlags,
      storyMemory,
      eventCooldowns,
      completedUniqueEvents,
      currentFocus,
    } = state;
    const passedGroups: ConsistencyValidationGroup[] = [];
    const metrics = state.realismMetrics!;

    const effectiveMinAgeMonths = this.getEffectiveMinAgeMonths(ev);
    const effectiveMaxAgeMonths = this.getEffectiveMaxAgeMonths(ev);

    const fail = (
      group: ConsistencyValidationGroup,
      reason: string,
      metricType: 'invalid' | 'contradiction' | 'timeline' | 'duplicate' = 'invalid',
      reasonCode: EventRejectionReasonCode = 'PREREQUISITE_NOT_MET'
    ): EventConsistencyValidationResult => {
      metrics.invalidEventsRejected += 1;
      if (metricType === 'contradiction') metrics.contradictionsPrevented += 1;
      if (metricType === 'timeline') metrics.timelineErrorsPrevented += 1;
      if (metricType === 'duplicate') metrics.duplicateOutcomesPrevented += 1;
      this.recordDeveloperEventTrace(state, {
        tick: state.tick,
        eventId: ev.id,
        playerAgeMonths: character.ageMonths,
        eventMinAgeMonths: effectiveMinAgeMonths,
        eventMaxAgeMonths: effectiveMaxAgeMonths,
        boundActors: {},
        eligibilityResult: 'REJECTED',
        reasonCode,
        reasonDetail: reason,
      });
      return {
        valid: false,
        eventId: ev.id,
        passedGroups,
        failedGroup: group,
        failureReason: reason,
        reasonCode,
      };
    };

    // ====================================================
    // GROUP A: TIME CONSISTENCY (AUTHORITATIVE MONTHS)
    // ====================================================
    if (ev.world !== 'common' && ev.world !== character.world) {
      return fail('A_TIME', `เหตุการณ์จำกัดเฉพาะโลก ${ev.world}`, 'timeline', 'WORLD_TIMELINE_INVALID');
    }

    const ageYears = Math.floor(character.ageMonths / 12);
    const req = ev.requirements;

    if (character.ageMonths < effectiveMinAgeMonths) {
      return fail(
        'A_TIME',
        `อายุ ${character.ageMonths} เดือน ต่ำกว่าเกณฑ์ขั้นต่ำ ${effectiveMinAgeMonths} เดือน`,
        'timeline',
        'AGE_TOO_LOW'
      );
    }
    if (character.ageMonths > effectiveMaxAgeMonths) {
      return fail(
        'A_TIME',
        `อายุ ${character.ageMonths} เดือน เกินเกณฑ์สูงสุด ${effectiveMaxAgeMonths} เดือน`,
        'timeline',
        'AGE_TOO_HIGH'
      );
    }
    if (req.minAgeYears !== undefined && ageYears < req.minAgeYears) {
      return fail(
        'A_TIME',
        `อายุ ${ageYears} ปี ต่ำกว่าเกณฑ์ ${req.minAgeYears} ปี`,
        'timeline',
        'AGE_TOO_LOW'
      );
    }
    if (req.maxAgeYears !== undefined && ageYears > req.maxAgeYears) {
      return fail(
        'A_TIME',
        `อายุ ${ageYears} ปี เกินเกณฑ์ ${req.maxAgeYears} ปี`,
        'timeline',
        'AGE_TOO_HIGH'
      );
    }
    if (req.exactAgeYears !== undefined && ageYears !== req.exactAgeYears) {
      return fail(
        'A_TIME',
        `ต้องมีอายุตรงกับ ${req.exactAgeYears} ปี`,
        'timeline',
        character.ageMonths < req.exactAgeYears * 12 ? 'AGE_TOO_LOW' : 'AGE_TOO_HIGH'
      );
    }
    if (
      req.exactAgeMonthsMod12 !== undefined &&
      character.ageMonths % 12 !== req.exactAgeMonthsMod12
    ) {
      return fail('A_TIME', `เดือนเกิดไม่ตรงกับรอบเหตุการณ์สำคัญ`, 'timeline', 'WORLD_TIMELINE_INVALID');
    }

    // Strict Pre-Age-12 (ageMonths < 144) World Timeline Coherence (Section 16, 17, 18)
    if (
      character.world === 'hunter' &&
      (ev.id === 'hunter_child_pre_gate_peace' || req.requiresBeforeFirstGate) &&
      (world.firstGateOpened || character.ageMonths > 144)
    ) {
      return fail('A_TIME', 'ผ่านพ้นยุคก่อนเกตมิติแห่งแรกปรากฏแล้ว', 'timeline', 'WORLD_TIMELINE_INVALID');
    }
    if (character.world === 'hunter' && req.requiresAfterFirstGate && !world.firstGateOpened) {
      return fail('A_TIME', 'เกตมิติแห่งแรกยังไม่เปิดออก', 'timeline', 'WORLD_TIMELINE_INVALID');
    }

    if (character.ageMonths < 144) {
      const age12Check = this.isPostGateOrAge12Content(ev, character.world);
      if (age12Check.isAge12Content) {
        return fail(
          'A_TIME',
          age12Check.reason || 'เหตุการณ์นี้จำกัดเฉพาะหลังอายุ 12 ปี (เดือนที่ 144)',
          'timeline',
          'AGE_TOO_LOW'
        );
      }
    }

    // Hunter Post-Gate verification: if ageMonths >= 144, ensure firstGateOpened or milestone ready
    if (
      character.world === 'hunter' &&
      !world.firstGateOpened &&
      ((character.ageMonths < 144 &&
        this.isPostGateOrAge12Content(ev, 'hunter').isAge12Content) ||
        ev.id.startsWith('p93_hnt_') ||
        ev.id.startsWith('p93_chain_hnt_'))
    ) {
      return fail(
        'A_TIME',
        'เกตมิติแห่งแรกยังไม่เปิดออก',
        'timeline',
        'WORLD_TIMELINE_INVALID'
      );
    }

    passedGroups.push('A_TIME');

    // ====================================================
    // GROUP B: CHARACTER CONSISTENCY
    // ====================================================
    if (!character.alive) {
      return fail('B_CHARACTER', 'ตัวละครเสียชีวิตแล้ว');
    }

    // Awakening consistency
    const isUnawakenedAllowedHunterEvent =
      ev.chainId === 'p7_chain_hnt_01_first_awakening' ||
      ev.chainId === 'p7_chain_hnt_02_the_unawakened' ||
      ev.chainId === 'p85_chain_hnt_02_unawakened_gate_era' ||
      ev.id === 'p7_hnt_015' ||
      ev.id === 'p7_hnt_018' ||
      ev.id.startsWith('p85_hnt_f01') ||
      ev.id.startsWith('p85_hnt_f02') ||
      ev.id.startsWith('p85_hnt_f03');
    if (
      !isUnawakenedAllowedHunterEvent &&
      (AWAKENED_ONLY_EVENTS.has(ev.id) ||
        (character.world === 'hunter' && ev.category === 'dungeon')) &&
      !character.awakened &&
      !storyFlags['hunter_awakened'] &&
      !storyFlags['awakened_hunter']
    ) {
      return fail(
        'B_CHARACTER',
        'ตัวละครยังไม่ตื่นรู้พลัง (Unawakened) ไม่สามารถเข้าร่วมเหตุการณ์ผู้มีพลังพิเศษนี้ได้',
        'contradiction'
      );
    }

    // Rank & Authority consistency
    if (HIGH_RANK_COMMAND_EVENTS.has(ev.id) && getRankIndex(character.rank) < getRankIndex('B')) {
      return fail(
        'B_CHARACTER',
        `ระดับแรงก์ปัจจุบัน (${character.rank}) ยังไม่ถึงเกณฑ์บัญชาการภารกิจระดับสูง`,
        'contradiction'
      );
    }

    if (req.requiredRanks && req.requiredRanks.length > 0) {
      if (character.rank === 'NONE' || !isRankAtLeast(character.rank, req.requiredRanks[0])) {
        return fail('B_CHARACTER', `แรงก์ ${character.rank} ไม่ตรงตามเกณฑ์เหตุการณ์`);
      }
    }

    // Stats, traits, careers, focus
    if (req.minStats) {
      for (const [k, minVal] of Object.entries(req.minStats)) {
        const statKey = k as keyof typeof character.stats;
        if (minVal !== undefined && character.stats[statKey] < minVal) {
          return fail('B_CHARACTER', `ค่าสถานะ ${statKey} ไม่ถึงเกณฑ์ (${minVal})`);
        }
      }
    }
    if (req.maxStats) {
      for (const [k, maxVal] of Object.entries(req.maxStats)) {
        const statKey = k as keyof typeof character.stats;
        if (maxVal !== undefined && character.stats[statKey] > maxVal) {
          return fail('B_CHARACTER', `ค่าสถานะ ${statKey} เกินเกณฑ์สูงสุด (${maxVal})`);
        }
      }
    }
    if (req.requiredTraits && req.requiredTraits.length > 0) {
      if (!req.requiredTraits.some((t) => character.traits.includes(t))) {
        return fail('B_CHARACTER', 'ไม่มีพรสวรรค์หรืออุปนิสัยที่จำเป็น');
      }
    }
    if (req.forbiddenTraits && req.forbiddenTraits.length > 0) {
      if (req.forbiddenTraits.some((t) => character.traits.includes(t))) {
        return fail('B_CHARACTER', 'มีอุปนิสัยที่ขัดแย้งกับเหตุการณ์');
      }
    }
    if (req.allowedCareers && req.allowedCareers.length > 0) {
      if (!req.allowedCareers.includes(character.careerId)) {
        return fail('B_CHARACTER', 'สายอาชีพปัจจุบันไม่ตรงกับเหตุการณ์');
      }
    }
    if (req.forbiddenCareers && req.forbiddenCareers.length > 0) {
      if (req.forbiddenCareers.includes(character.careerId)) {
        return fail('B_CHARACTER', 'สายอาชีพปัจจุบันถูกจำกัดจากเหตุการณ์นี้');
      }
    }
    if (req.requiredFocus && req.requiredFocus.length > 0) {
      if (!req.requiredFocus.includes(currentFocus)) {
        return fail('B_CHARACTER', 'โฟกัสประจำเดือนไม่ตรงกับเงื่อนไขเหตุการณ์');
      }
    }

    let cachedEmpFacts: ReturnType<typeof ContextualRealismEngine.getEmploymentFacts> | null = null;
    const getEmpFacts = () => {
      if (!cachedEmpFacts) cachedEmpFacts = this.getEmploymentFacts(state);
      return cachedEmpFacts;
    };
    if (ACTIVE_EMPLOYMENT_REQUIRED_EVENTS.has(ev.id)) {
      const empFacts = getEmpFacts();
      if (empFacts.isUnemployed || empFacts.isRetired) {
        return fail(
          'B_CHARACTER',
          empFacts.isRetired
            ? 'ตัวละครเกษียณจากงานประจำแล้ว ไม่สามารถเกิดเหตุการณ์เลื่อนขั้นหรือที่ทำงานเดิมได้'
            : 'ตัวละครกำลังว่างงาน ไม่สามารถเกิดเหตุการณ์ในที่ทำงานประจำได้',
          'contradiction'
        );
      }
    }

    // Old wound flare requires an actual current or past injury
    if (ev.id === 'com_old_wound_flare') {
      const hasAnyInjury =
        character.injuries.length > 0 ||
        (character.activeInjuries && character.activeInjuries.length > 0) ||
        Boolean(storyFlags['had_major_injury']);
      if (!hasAnyInjury) {
        return fail(
          'B_CHARACTER',
          'ตัวละครไม่เคยมีบาดแผลฉกรรจ์หรืออาการบาดเจ็บเรื้อรังมาก่อน',
          'contradiction'
        );
      }
    }

    passedGroups.push('B_CHARACTER');

    // ====================================================
    // GROUP C: NPC CONSISTENCY
    // ====================================================
    if (targetNpc && !targetNpc.alive) {
      return fail(
        'C_NPC',
        `NPC ${targetNpc.name} เสียชีวิตไปแล้ว ไม่สามารถปรากฏตัวในเหตุการณ์ปัจจุบันได้`,
        'contradiction'
      );
    }

    if (req.requiresAliveNpcId) {
      const npc = state.npcs.find((n) => n.id === req.requiresAliveNpcId && n.alive);
      if (!npc) {
        return fail(
          'C_NPC',
          `NPC สำคัญ (${req.requiresAliveNpcId}) ไม่ได้มีชีวิตอยู่แล้ว`,
          'contradiction'
        );
      }
      if (req.minNpcAffection !== undefined && npc.affection < req.minNpcAffection) {
        return fail('C_NPC', `ความสัมพันธ์กับ ${npc.name} ยังไม่ถึงเกณฑ์`);
      }
    }

    if (req.requiresAliveNpcRole) {
      const matchingNpcs = state.npcs.filter(
        (n) => n.role === req.requiresAliveNpcRole && n.alive
      );
      if (matchingNpcs.length === 0) {
        return fail(
          'C_NPC',
          `ไม่มี NPC บทบาท ${req.requiresAliveNpcRole} ที่มีชีวิตอยู่`,
          'contradiction'
        );
      }
      if (
        req.minNpcAffection !== undefined &&
        !matchingNpcs.some((n) => n.affection >= req.minNpcAffection!)
      ) {
        return fail('C_NPC', `ระดับความผูกพันกับ NPC บทบาท ${req.requiresAliveNpcRole} ไม่ถึงเกณฑ์`);
      }
    }

    // Phase 8.6 & Phase 9.2.1: Actor Binding Engine eligibility check for all implicit & explicit NPC template roles
    const actorBindCheck = WorldGenesisEngine.canBindRequiredActors(state, ev);
    if (!actorBindCheck.valid) {
      return fail(
        'C_NPC',
        actorBindCheck.reason || 'ไม่มีตัวละคร NPC ที่เหมาะสมสำหรับเหตุการณ์นี้',
        'contradiction',
        actorBindCheck.reasonCode || 'NPC_NOT_FOUND'
      );
    }

    passedGroups.push('C_NPC');

    // ====================================================
    // GROUP D: RELATIONSHIP CONSISTENCY
    // ====================================================
    if (
      SPOUSE_REQUIRED_EVENTS.has(ev.id) ||
      PARTNER_OR_SPOUSE_REQUIRED_EVENTS.has(ev.id) ||
      CHILD_REQUIRED_EVENTS.has(ev.id) ||
      PARENT_REQUIRED_EVENTS.has(ev.id) ||
      SIBLING_REQUIRED_EVENTS.has(ev.id) ||
      ev.id === 'p6_rel_07_reconciliation_after_rift'
    ) {
      const relFacts = this.getRelationshipFacts(state);

      if (SPOUSE_REQUIRED_EVENTS.has(ev.id) && !relFacts.livingSpouse) {
        return fail(
          'D_RELATIONSHIP',
          'ผู้เล่นยังไม่ได้สมรสหรือไม่มีคู่สมรสที่มีชีวิตอยู่',
          'contradiction'
        );
      }

      if (
        PARTNER_OR_SPOUSE_REQUIRED_EVENTS.has(ev.id) &&
        !relFacts.livingSpouse &&
        !relFacts.livingLover
      ) {
        return fail(
          'D_RELATIONSHIP',
          'ผู้เล่นไม่มีคนรักหรือคู่สมรสในปัจจุบัน',
          'contradiction'
        );
      }

      if (CHILD_REQUIRED_EVENTS.has(ev.id) && relFacts.livingChildren.length === 0) {
        return fail(
          'D_RELATIONSHIP',
          'ผู้เล่นยังไม่มีบุตรที่มีชีวิตอยู่',
          'contradiction'
        );
      }

      if (PARENT_REQUIRED_EVENTS.has(ev.id) && relFacts.livingParents.length === 0) {
        return fail(
          'D_RELATIONSHIP',
          'บิดามารดาของผู้เล่นไม่ได้มีชีวิตอยู่แล้ว',
          'contradiction'
        );
      }

      if (SIBLING_REQUIRED_EVENTS.has(ev.id) && relFacts.livingSiblings.length === 0) {
        return fail(
          'D_RELATIONSHIP',
          'ผู้เล่นไม่มีพี่น้องที่มีชีวิตอยู่',
          'contradiction'
        );
      }

      if (ev.id === 'p6_rel_07_reconciliation_after_rift' && !relFacts.hasConflictNpc) {
        return fail(
          'D_RELATIONSHIP',
          'ไม่มีประวัติความขัดแย้งหรือรอยร้าวกับคนใกล้ชิดที่ต้องปรับความเข้าใจ',
          'contradiction'
        );
      }
    }

    passedGroups.push('D_RELATIONSHIP');

    // ====================================================
    // GROUP E: LOCATION CONSISTENCY
    // ====================================================
    const playerLoc = state.playerLocation || world.primaryCityName;
    if (storyFlags['player_imprisoned'] && ev.category !== 'world_crisis' && ev.category !== 'milestone') {
      return fail('E_LOCATION', `ตัวละครถูกคุมขังอยู่ใน ${playerLoc}`);
    }

    passedGroups.push('E_LOCATION');

    // ====================================================
    // GROUP F: WORLD CONSISTENCY
    // ====================================================
    if (req.minWorldState) {
      for (const [k, minVal] of Object.entries(req.minWorldState)) {
        const wKey = k as keyof typeof req.minWorldState;
        const actual = world[wKey as keyof typeof world] as number | undefined;
        if (minVal !== undefined && actual !== undefined && actual < minVal) {
          return fail('F_WORLD', `สถานะโลก (${wKey}) ต่ำกว่าเกณฑ์`);
        }
      }
    }
    if (req.maxWorldState) {
      for (const [k, maxVal] of Object.entries(req.maxWorldState)) {
        const wKey = k as keyof typeof req.maxWorldState;
        const actual = world[wKey as keyof typeof world] as number | undefined;
        if (maxVal !== undefined && actual !== undefined && actual > maxVal) {
          return fail('F_WORLD', `สถานะโลก (${wKey}) เกินเกณฑ์สูงสุด`);
        }
      }
    }

    const activeCrisis = (world.activeCrises || []).find(
      (c) => !c.resolved && c.state !== 'RESOLVED'
    );
    const isCatastropheOrTotalWar =
      world.warTension >= 78 ||
      world.stability <= 25 ||
      activeCrisis?.state === 'CRITICAL';

    if (isCatastropheOrTotalWar && PEACEFUL_ONLY_EVENTS.has(ev.id)) {
      return fail(
        'F_WORLD',
        'โลกกำลังเผชิญภาวะสงครามหรือวิกฤตการณ์รุนแรง ไม่สามารถจัดงานรื่นเริงหรือพักผ่อนสงบสุขตามปกติได้',
        'contradiction'
      );
    }

    if (ACTIVE_BUSINESS_REQUIRED_EVENTS.has(ev.id) && getEmpFacts().activeBusinessesCount === 0) {
      return fail(
        'F_WORLD',
        'ผู้เล่นไม่มีกิจการที่เปิดดำเนินการอยู่ (หรือกิจการล้มละลาย/ขายไปแล้ว)',
        'contradiction'
      );
    }

    passedGroups.push('F_WORLD');

    // ====================================================
    // GROUP G: STORY CONSISTENCY
    // ====================================================
    const eventHistory = storyMemory?.eventHistory || completedUniqueEvents;
    if (
      ev.uniqueOncePerLife &&
      (completedUniqueEvents.includes(ev.id) || eventHistory.includes(ev.id))
    ) {
      return fail(
        'G_STORY',
        'เหตุการณ์สำคัญแบบครั้งเดียวในชีวิตนี้เกิดขึ้นไปแล้ว',
        'duplicate',
        'MILESTONE_ALREADY_RESOLVED'
      );
    }

    const lastTriggered = eventCooldowns[ev.id];
    if (typeof lastTriggered === 'number' && state.tick - lastTriggered < ev.cooldownMonths) {
      return fail('G_STORY', `เหตุการณ์ยังอยู่ในระยะคูลดาวน์ (${ev.cooldownMonths} เดือน)`);
    }

    if (req.prerequisiteFlags && req.prerequisiteFlags.length > 0) {
      for (const flag of req.prerequisiteFlags) {
        const hasFlag =
          Boolean(storyFlags[flag]) ||
          Boolean(storyMemory?.flags?.[flag]) ||
          (flag === 'hunter_awakened' && character.awakened) ||
          (flag === 'isekai_blessing_awakened' && character.awakened);
        if (!hasFlag) {
          return fail('G_STORY', `ยังไม่มี Story Flag ต้นทาง (${flag})`);
        }
      }
    }
    if (req.forbiddenFlags && req.forbiddenFlags.length > 0) {
      for (const flag of req.forbiddenFlags) {
        if (storyFlags[flag] || storyMemory?.flags?.[flag]) {
          return fail('G_STORY', `มี Story Flag ที่ขัดแย้งกับเหตุการณ์นี้ (${flag})`, 'contradiction');
        }
      }
    }
    if (req.prerequisiteEvents && req.prerequisiteEvents.length > 0) {
      for (const preEvId of req.prerequisiteEvents) {
        if (!completedUniqueEvents.includes(preEvId) && !eventHistory.includes(preEvId)) {
          return fail('G_STORY', `ยังไม่เคยผ่านเหตุการณ์ต้นทาง (${preEvId})`);
        }
      }
    }
    if (req.forbiddenEvents && req.forbiddenEvents.length > 0) {
      for (const fEvId of req.forbiddenEvents) {
        if (completedUniqueEvents.includes(fEvId) || eventHistory.includes(fEvId)) {
          return fail('G_STORY', `เคยผ่านเหตุการณ์ที่ตัดเส้นทางนี้ไปแล้ว (${fEvId})`, 'contradiction');
        }
      }
    }
    if (ev.prerequisites && ev.prerequisites.length > 0) {
      const satisfied = ev.prerequisites.every(
        (key) => Boolean(storyFlags[key]) || eventHistory.includes(key)
      );
      if (!satisfied) {
        return fail('G_STORY', 'เงื่อนไขต่อเนื่องของเนื้อเรื่องยังไม่ครบถ้วน');
      }
    }

    // Guild Refusal / Membership Story Consistency
    if (GUILD_MEMBERSHIP_REQUIRED_EVENTS.has(ev.id)) {
      const empFacts = getEmpFacts();
      if (!empFacts.isGuildMember) {
        return fail(
          'G_STORY',
          empFacts.refusedGuildOffer
            ? 'ผู้เล่นเคยปฏิเสธการเข้ากิลด์ จึงไม่สามารถเกิดเหตุการณ์ภายในกิลด์หรือเลื่อนตำแหน่งในกิลด์ได้'
            : 'ผู้เล่นไม่ได้เป็นสมาชิกสังกัดกิลด์',
          'contradiction'
        );
      }
    }

    // Phase 9.3: Organization Membership, Leadership, Type & Authority Consistency
    if (
      req.requiresOrganizationMember ||
      req.requiresOrganizationLeader ||
      req.requiredOrgPermission ||
      (req.requiredOrgTypes && req.requiredOrgTypes.length > 0)
    ) {
      const activeMems = Phase93OrganizationEngine.getPlayerActiveMemberships(state);
      if (activeMems.length === 0) {
        return fail(
          'G_STORY',
          'ผู้เล่นไม่ได้สังกัดองค์กรใดในขณะนี้ จึงไม่สามารถเกิดเหตุการณ์ภายในองค์กรได้',
          'contradiction'
        );
      }
      if (req.requiresOrganizationLeader && !activeMems.some((m) => m.isLeader || m.isExecutive)) {
        return fail(
          'G_STORY',
          'ผู้เล่นไม่ได้ดำรงตำแหน่งผู้บริหารหรือผู้นำองค์กร',
          'contradiction'
        );
      }
      if (req.requiredOrgPermission && !Phase93OrganizationEngine.hasAnyPlayerAuthority(state, req.requiredOrgPermission)) {
        return fail(
          'G_STORY',
          `ผู้เล่นไม่มีอำนาจอนุมัติระดับองค์กร (${req.requiredOrgPermission})`,
          'contradiction'
        );
      }
      if (req.requiredOrgTypes && req.requiredOrgTypes.length > 0) {
        const matchesOrgType = activeMems.some((m) => {
          const org = state.organizations?.[m.organizationId];
          return org && org.lifecycleStatus !== 'DISSOLVED' && req.requiredOrgTypes!.includes(org.orgType);
        });
        if (!matchesOrgType) {
          return fail(
            'G_STORY',
            'ผู้เล่นไม่ได้สังกัดประเภทองค์กรที่สอดคล้องกับเหตุการณ์นี้',
            'contradiction'
          );
        }
      }
    }

    passedGroups.push('G_STORY');

    // ====================================================
    // GROUP H: RESOURCE CONSISTENCY
    // ====================================================
    if (req.requiredEquipmentIds && req.requiredEquipmentIds.length > 0) {
      const ownedIds = character.equipment.map((e) => e.id);
      if (!req.requiredEquipmentIds.every((id) => ownedIds.includes(id))) {
        return fail('H_RESOURCE', 'ไม่มีอุปกรณ์สำคัญที่จำเป็นต้องใช้ในเหตุการณ์');
      }
    }
    if (req.requiresEquippedWeapon) {
      const hasWeapon = character.equipment.some((e) => e.slot === 'weapon' && e.equipped);
      if (!hasWeapon) {
        return fail('H_RESOURCE', 'ไม่ได้สวมใส่อาวุธสำหรับเหตุการณ์นี้');
      }
    }

    if (
      (ev.id === 'com_investment_boom' || ev.id === 'com_property_purchase') &&
      (state.personalFinances?.isBankrupt || character.stats.money < 150)
    ) {
      return fail(
        'H_RESOURCE',
        'สถานะทางการเงินล้มละลายหรือมีเงินทุนไม่เพียงพอสำหรับการลงทุนใหญ่',
        'contradiction'
      );
    }

    passedGroups.push('H_RESOURCE');

    // ====================================================
    // GROUP I: KNOWLEDGE CONSISTENCY
    // ====================================================
    const secretFlagsRequired = (req.prerequisiteFlags || []).filter(
      (f) => f.includes('secret') || f.includes('cipher') || f.includes('truth') || f.includes('anomaly')
    );
    if (secretFlagsRequired.length > 0) {
      const hasSecretKnowledge = secretFlagsRequired.every(
        (flag) =>
          Boolean(storyFlags[flag]) ||
          (state.knownFacts || []).some((kf) => kf.factKey === flag)
      );
      if (!hasSecretKnowledge) {
        return fail('I_KNOWLEDGE', 'ตัวละครยังไม่ล่วงรู้ความลับหรือเบาะแสสำคัญของเหตุการณ์นี้');
      }
    }

    passedGroups.push('I_KNOWLEDGE');

    // ====================================================
    // GROUP J: OUTCOME CONSISTENCY
    // ====================================================
    if (!ev.choices || ev.choices.length === 0) {
      return fail('J_OUTCOME', 'เหตุการณ์ไม่มีตัวเลือกการตัดสินใจ');
    }

    passedGroups.push('J_OUTCOME');

    return {
      valid: true,
      eventId: ev.id,
      passedGroups,
    };
  }

  /**
   * Computes the 9-Tier Priority Queue and Interest & Variety Score (Sections 16, 17, 19).
   * Lower priorityTier (1..9) = higher priority; higher score = stronger contextual fit.
   */
  public static calculateContextualPriorityAndScore(
    state: GameState,
    ev: GameEventDefinition,
    isForcedConsequence = false
  ): {
    priorityTier: number;
    score: number;
    reason: string;
  } {
    const { character, world, storyMemory, currentFocus } = state;
    const recentEvents = (storyMemory.eventHistory || []).slice(-8);

    // Determine 9-Tier Priority (Section 16)
    let priorityTier = 8; // 8. General Life Event
    let reason = 'เหตุการณ์ดำเนินชีวิตตามบริบทอายุและโลก';

    if (isForcedConsequence) {
      priorityTier = 2; // 2. Due Consequence Event
      reason = 'ผลลัพธ์ต่อเนื่องจากการตัดสินใจในอดีต (Scheduled Consequence)';
    } else if (
      ev.category === 'milestone' ||
      ev.requirements.exactAgeYears !== undefined
    ) {
      priorityTier = 3; // 3. Required Life Milestone
      reason = `เหตุการณ์จุดเปลี่ยนตามช่วงวัย (${TimeEngine.formatLifeAge(character.ageMonths)})`;
    } else if (
      ev.category === 'world_crisis' &&
      (world.threatLevel >= 65 || world.warTension >= 65)
    ) {
      priorityTier = 4; // 4. Urgent Personal / World Crisis
      reason = 'วิกฤตการณ์ระดับโลกหรือภัยคุกคามเร่งด่วนในภูมิภาค';
    } else if (ev.category === 'chain' || ev.chainId) {
      priorityTier = 5; // 5. Active Story Chain Event
      reason = `เหตุการณ์ต่อเนื่องในสายเนื้อเรื่อง (${ev.chainName || ev.chainId})`;
    } else if (
      ev.category === 'awakening' ||
      (ev.requirements.prerequisiteFlags && ev.requirements.prerequisiteFlags.length > 0)
    ) {
      priorityTier = 6; // 6. Contextual Personal Event
      reason = 'เหตุการณ์เฉพาะตัวที่เกิดจากสถานะและประวัติของผู้เล่น';
    } else if (
      ev.category === 'career' ||
      ev.category === 'relationship' ||
      ev.category === 'faction'
    ) {
      priorityTier = 7; // 7. Career / Relationship / Family Event
      reason = 'เหตุการณ์ตามสายอาชีพ ความสัมพันธ์ และครอบครัวปัจจุบัน';
    } else if (ev.id === 'fallback_peaceful_month') {
      priorityTier = 9; // 9. Safe Fallback Event
      reason = 'เดือนแห่งการทบทวนและดำเนินชีวิตประจำวัน';
    }

    // Calculate Contextual Interest & Variety Score (Section 17)
    let score = Math.max(1, ev.weight) * 10;

    // 1. Focus Alignment Bonus
    const focusCategoryMap: Record<string, GameEventDefinition['category'][]> = {
      physical: ['training', 'awakening', 'milestone'],
      power: ['training', 'awakening', 'milestone', 'dungeon'],
      study: ['training', 'career', 'chain', 'childhood'],
      work: ['career', 'faction', 'random_life'],
      social: ['relationship', 'faction', 'chain'],
      adventure: ['dungeon', 'world_crisis', 'chain', 'awakening'],
      rest: ['random_life', 'relationship', 'childhood'],
    };
    if (focusCategoryMap[currentFocus]?.includes(ev.category)) {
      score *= 1.45;
    }

    // 2. Active Life Goal Alignment Bonus
    const activeGoals = (state.lifeGoals || []).filter((g) => g.status === 'ACTIVE');
    for (const goal of activeGoals) {
      if (goal.category === 'power' && (ev.category === 'dungeon' || ev.category === 'training' || ev.category === 'awakening')) {
        score *= 1.25;
      } else if (goal.category === 'wealth' && (ev.category === 'career' || ev.id.startsWith('p6_biz_'))) {
        score *= 1.25;
      } else if (goal.category === 'family' && (ev.category === 'relationship' || ev.id.startsWith('p6_fam_'))) {
        score *= 1.3;
      } else if (goal.category === 'social' && (ev.category === 'faction' || ev.id.startsWith('p6_soc_'))) {
        score *= 1.25;
      }
    }

    // 3. Current Life State Relevance Bonus (lazy evaluation only for matching event prefixes)
    if (ev.id.startsWith('p6_fam_') && this.getRelationshipFacts(state).livingSpouse) {
      score *= 1.25;
    }
    if (ev.id.startsWith('p6_biz_') && this.getEmploymentFacts(state).activeBusinessesCount > 0) {
      score *= 1.3;
    }
    if (world.warTension >= 65 && ev.category === 'world_crisis') {
      score *= 1.4;
    }

    // 4. Repetition & Pacing Penalty (Section 19)
    const lastIndex = recentEvents.lastIndexOf(ev.id);
    if (lastIndex !== -1) {
      const distance = recentEvents.length - lastIndex;
      score *= Math.max(0.1, distance * 0.12);
    }

    const recentLogs = state.lifeLog.slice(0, 3);
    const sameCategoryRecentCount = recentLogs.filter(
      (l) => l.eventTypeTag === ev.category
    ).length;
    if (sameCategoryRecentCount >= 2 && priorityTier >= 6) {
      score *= 0.45;
    }

    // 5. Phase 7 Multi-Factor Relevance, Pacing Director & Replayability Memory Multiplier
    score *= Phase7ContentEngine.calculatePhase7RelevanceMultiplier(state, ev);

    return {
      priorityTier,
      score: Math.max(1, Math.round(score)),
      reason,
    };
  }

  /**
   * Adapts narrative text for location distance, war/crisis atmosphere, permanent injuries,
   * retirement/historical status, and NPC relationship context (Sections 8, 9, 10, 11, 20).
   */
  public static adaptNarrativeForContext(
    state: GameState,
    baseText: string,
    ev: GameEventDefinition,
    snapshot: EventContextSnapshot,
    targetNpc?: NPCEntity
  ): string {
    this.ensurePhase65State(state);
    let adapted = baseText;
    const contextualNotes: string[] = [];

    // The storylet renderer already includes the relevant relationship memory.
    // Avoid repeating it, guessing private motives or assigning a fictional mission.
    if (ev.id.startsWith('inf_stl::')) {
      if (targetNpc?.location && targetNpc.location !== snapshot.locationId) {
        state.realismMetrics!.remoteEncountersAdapted += 1;
        return `${targetNpc.name} ส่งข่าวมาจาก${targetNpc.location}\n\n${baseText}`;
      }
      return baseText;
    }

    // 1. Location & Distance Realism (Section 11)
    if (targetNpc && targetNpc.location && targetNpc.location !== snapshot.locationId) {
      state.realismMetrics!.remoteEncountersAdapted += 1;
      const commMedium =
        state.character.world === 'isekai'
          ? 'ผ่านผลึกสื่อสารเวทมนตร์และม้าเร็วส่งสารข้ามภูมิภาค'
          : 'ผ่านสายด่วนเข้ารหัสและช่องทางสื่อสารระยะไกล';
      contextualNotes.push(
        `[บริบทสถานที่: คุณอยู่ที่ ${snapshot.locationId} ขณะที่ ${targetNpc.name} ปฏิบัติภารกิจอยู่ที่ ${targetNpc.location} การติดต่อครั้งนี้จึงเกิดขึ้น${commMedium}]`
      );
    }

    // 2. World Crisis / War Integration (Section 9)
    if (snapshot.currentFacts.isWarActive && ev.category !== 'world_crisis') {
      const crisisNote =
        state.character.world === 'isekai'
          ? 'ท่ามกลางบรรยากาศตึงเครียดของศึกสงครามและกองลาดตระเวนที่คุมเข้มทั่วเมือง'
          : 'ท่ามกลางเสียงไซเรนเฝ้าระวังภัยเกตมิติและมาตรการฉุกเฉินที่บังคับใช้ทั่วเขตเมือง';
      contextualNotes.push(`[สถานการณ์โลก: ${crisisNote}]`);
    }

    // 3. Relationship & NPC Memory Realism (Section 10)
    if (targetNpc) {
      const lastMem = (targetNpc.relationshipMemories || []).slice(-1)[0];
      if (targetNpc.affection >= 75 && targetNpc.trust >= 70) {
        contextualNotes.push(
          `[สายสัมพันธ์: ${targetNpc.name} มีความเชื่อใจและผูกพันกับคุณอย่างลึกซึ้ง${
            lastMem ? ` จากเรื่องที่${lastMem.summary}` : ''
          }]`
        );
      } else if (targetNpc.affection < 30 || targetNpc.trust < 25) {
        contextualNotes.push(
          `[สายสัมพันธ์: ท่าทีของ ${targetNpc.name} ยังคงระแวดระวังและเย็นชาต่อคุณ${
            lastMem ? ` จากอดีตที่${lastMem.summary}` : ''
          }]`
        );
      }
    }

    // 4. Historical Career / Retirement or Permanent Injury Context (Sections 4 & 8)
    if (
      snapshot.currentFacts.isRetired &&
      snapshot.historicalFacts.pastCareers.length > 0 &&
      (ev.category === 'career' || ev.category === 'faction')
    ) {
      const formerCareer =
        snapshot.historicalFacts.pastCareers[snapshot.historicalFacts.pastCareers.length - 1];
      contextualNotes.push(
        `[เกียรติประวัติ: ผู้คนยังคงให้เกียรติคุณในฐานะอดีต${formerCareer}ผู้มากประสบการณ์ แม้ปัจจุบันจะวางมือแล้ว]`
      );
    }

    if (
      snapshot.currentFacts.permanentInjuries.length > 0 &&
      (ev.category === 'dungeon' || ev.category === 'training' || ev.category === 'world_crisis')
    ) {
      contextualNotes.push(
        `[ข้อจำกัดร่างกาย: บาดแผลถาวร (${snapshot.currentFacts.permanentInjuries.join(
          ', '
        )}) ทำให้คุณต้องคำนึงถึงขีดจำกัดทางกายภาพมากกว่าเดิม]`
      );
    }

    // 5. Phase 8.5: Life Path Memory & Long-Term Experience Bridge (Sections 8 & 9)
    const lpm = state.lifePathMemory;
    if (lpm && lpm.lifetimeExperienceSummary.length > 0) {
      const topSummary = lpm.lifetimeExperienceSummary[0];
      if (topSummary.includes('ก่อนผันตัว') || topSummary.includes('ก่อนหันมา')) {
        contextualNotes.push(`[ความทรงจำเส้นทางชีวิต: ${topSummary}]`);
      }
    }

    if (contextualNotes.length > 0) {
      adapted = `${adapted}\n\n${contextualNotes.join(' ')}`;
    }

    return adapted;
  }

  /**
   * Builds a concise situation summary for the Choice Event UI header (Section 25).
   */
  public static buildSituationSummary(
    _state: GameState,
    _ev: GameEventDefinition,
    snapshot: EventContextSnapshot,
    targetNpc?: NPCEntity
  ): string {
    const parts: string[] = [
      `สถานที่: ${snapshot.locationId}`,
      `สถานะอาชีพ: ${snapshot.currentFacts.careerName}`,
    ];

    if (snapshot.currentFacts.rank !== 'NONE') {
      parts.push(`แรงก์: ${snapshot.currentFacts.rank}`);
    }

    if (targetNpc) {
      const distTag =
        targetNpc.location && targetNpc.location !== snapshot.locationId
          ? ` (ติดต่อระยะไกลจาก ${targetNpc.location})`
          : '';
      parts.push(
        `ผู้เกี่ยวข้อง: ${targetNpc.name}${distTag} [ความผูกพัน ${targetNpc.affection} / ความเชื่อใจ ${targetNpc.trust}]`
      );
    }

    if (snapshot.currentFacts.permanentInjuries.length > 0) {
      parts.push(`บาดแผลถาวร: ${snapshot.currentFacts.permanentInjuries.join(', ')}`);
    }

    return parts.join(' • ');
  }

  /**
   * Dynamically filters and augments event choices based on player role, rank, career,
   * injuries, and known facts (Sections 6, 7, 8, 12).
   */
  public static buildContextualChoices(
    state: GameState,
    ev: GameEventDefinition,
    snapshot: EventContextSnapshot,
    _targetNpc?: NPCEntity
  ): EventChoiceDefinition[] {
    const { character, storyFlags } = state;
    const knownFactKeys = new Set(snapshot.knownFactKeys);

    // 1. Filter out choices that require secret knowledge the player has NOT discovered (Section 12)
    const filteredChoices = ev.choices.filter((c) => {
      const reqFlags = c.requirements?.requiredFlags || [];
      for (const flag of reqFlags) {
        const isSecretFlag =
          flag.startsWith('secret_') ||
          flag.includes('_cipher_') ||
          flag.includes('_hidden_truth');
        if (isSecretFlag && !storyFlags[flag] && !knownFactKeys.has(flag)) {
          return false;
        }
      }
      return true;
    });

    const choices: EventChoiceDefinition[] = [...filteredChoices];
    const careerDef = getCareerById(character.careerId);

    // 2. Role-Adaptive Contextual Choices for Crisis / Dungeon Break / War Events (Section 7)
    const isCrisisOrDungeonEvent =
      ev.category === 'world_crisis' ||
      ev.id === 'hunter_dungeon_break_siren' ||
      ev.id === 'isekai_labyrinth_stampede' ||
      ev.id === 'isekai_wyvern_sky_terror' ||
      ev.id === 'isekai_border_war_draft';

    if (isCrisisOrDungeonEvent && choices.length < 4) {
      const rankIdx = getRankIndex(character.rank);

      if (rankIdx >= getRankIndex('A') && character.awakened) {
        choices.push({
          id: `${ev.id}_ctx_high_rank_command`,
          text: `[บัญชาการระดับสูง (${character.rank})] นำหน่วยจู่โจมแนวหน้าเข้าสกัดจุดยุทธศาสตร์ด้วยตนเอง`,
          tooltip: 'ตัวเลือกพิเศษตามยศและแรงก์ระดับสูงของคุณ',
          difficulty: 45,
          primaryStat: 'str',
          secondaryStat: 'int',
          combatCheck: true,
          shortTermPreview: 'ใช้บารมีและพลังระดับสูงเข้าควบคุมสถานการณ์วิกฤต',
          longTermPreview: 'สร้างชื่อเสียงระดับชาติและลดความเสียหายของเมืองอย่างมาก',
          successOutcome: {
            statChanges: { fame: 10, money: 250, str: 3 },
            setFlags: ['heroic_crisis_commander'],
            worldChanges: { stability: 6, publicSafety: 7, threatLevel: -6 },
            narrativeText:
              'ด้วยพลังและประสบการณ์ระดับแนวหน้า คุณเข้าบัญชาการแนวรบและโค่นภัยคุกคามหลักลงได้สำเร็จ ท่ามกลางเสียงโห่ร้องสดุดีของประชาชนทั้งเมือง!',
          },
          failureOutcome: {
            statChanges: { hp: -16, fame: 3 },
            worldChanges: { stability: 2 },
            narrativeText:
              'แม้การปะทะจะดุเดือดจนคุณได้รับบาดเจ็บจากการรับมือแนวหน้า แต่การตัดสินใจของคุณก็ช่วยถ่วงเวลาให้แนวหลังตั้งรับได้ทัน',
          },
        });
      } else if (
        careerDef?.category === 'research' ||
        careerDef?.specializationGroup === 'SCHOLAR' ||
        careerDef?.specializationGroup === 'RESEARCH' ||
        character.stats.int >= 60
      ) {
        choices.push({
          id: `${ev.id}_ctx_research_analysis`,
          text: `[วิเคราะห์เชิงวิชาการ] ตรวจสอบรูปแบบคลื่นพลังและชี้จุดอ่อนให้หน่วยป้องกันเมือง`,
          tooltip: 'ตัวเลือกพิเศษจากสายงานวิจัย/ความรู้ระดับสูง',
          difficulty: 38,
          primaryStat: 'int',
          secondaryStat: 'sense',
          shortTermPreview: 'ใช้สติปัญญาและข้อมูลวิจัยหาทางรับมือโดยไม่ต้องปะทะตรงๆ',
          longTermPreview: 'ค้นพบข้อเท็จจริงใหม่เกี่ยวกับโครงสร้างภัยคุกคามและได้รับทุนสนับสนุน',
          successOutcome: {
            statChanges: { int: 4, fame: 6, money: 160 },
            setFlags: ['discovered_crisis_weakness'],
            worldChanges: { publicSafety: 5, manaOrDungeonAnomaly: -4 },
            narrativeText:
              'รายงานการวิเคราะห์คลื่นความถี่ของคุณแม่นยำอย่างเหลือเชื่อ ช่วยให้หน่วยปฏิบัติการเจาะจุดอ่อนของภัยคุกคามได้โดยสูญเสียน้อยที่สุด!',
          },
          failureOutcome: {
            statChanges: { int: 2, hp: -6 },
            narrativeText:
              'ข้อมูลสนามแปรปรวนเกินกว่าเครื่องมือจะคำนวณได้ครบถ้วน แต่บันทึกของคุณยังเป็นประโยชน์ต่อการวิจัยในอนาคต',
          },
        });
      } else if (
        careerDef?.category === 'commerce' ||
        careerDef?.specializationGroup === 'MERCHANT' ||
        careerDef?.specializationGroup === 'BUSINESS' ||
        (state.businessRegistry && state.businessRegistry.length > 0)
      ) {
        choices.push({
          id: `${ev.id}_ctx_merchant_logistics`,
          text: `[ระดมเสบียงและเครือข่ายการค้า] เปิดคลังเสบียงและจัดขบวนขนส่งอพยพพลเรือน`,
          tooltip: 'ตัวเลือกพิเศษสำหรับสายพาณิชย์และผู้ประกอบการ',
          difficulty: 28,
          primaryStat: 'int',
          secondaryStat: 'fame',
          shortTermPreview: 'ใช้เครือข่ายธุรกิจบริหารเสบียงและช่วยเหลือผู้อพยพ',
          longTermPreview: 'ได้รับความไว้วางใจสูงจากสภาเมืองและพันธมิตรการค้า',
          successOutcome: {
            statChanges: { fame: 7, money: 140 },
            worldChanges: { economy: 4, stability: 4 },
            narrativeText:
              'การบริหารจัดการเสบียงและเส้นทางขนส่งของคุณช่วยให้พลเรือนและหน่วยกู้ภัยได้รับเวชภัณฑ์ทันเวลา จนชื่อเสียงกิจการของคุณเป็นที่ยอมรับทั่วเมือง',
          },
        });
      } else if (!character.awakened || rankIdx <= getRankIndex('D')) {
        choices.push({
          id: `${ev.id}_ctx_civilian_evacuation`,
          text: `[ประสานงานอพยพแนวหลัง] ช่วยนำทางพลเรือนเข้าศูนย์หลบภัยและส่งข่าวให้หน่วยกู้ภัย`,
          tooltip: 'ตัวเลือกที่เหมาะสมกับขีดจำกัดปัจจุบันโดยไม่เสี่ยงชีวิตเกินตัว',
          difficulty: 20,
          primaryStat: 'agi',
          secondaryStat: 'sense',
          shortTermPreview: 'เน้นความปลอดภัยและช่วยเหลือผู้อื่นตามกำลังความสามารถ',
          longTermPreview: 'รักษาชีวิตและได้รับความขอบคุณจากชุมชนท้องถิ่น',
          successOutcome: {
            statChanges: { vit: 2, fame: 4 },
            worldChanges: { publicSafety: 2 },
            narrativeText:
              'คุณประเมินขีดจำกัดของตนอย่างมีสติและช่วยนำทางผู้คนในละแวกใกล้เคียงเข้าสู่เขตปลอดภัยได้โดยไม่มีใครบาดเจ็บสาหัส',
          },
        });
      }
    }

    // 2.5 Guild Offer Choice Meaningful Divergence (Section 8: Accept / Negotiate / Refuse)
    if (
      ev.id === 'hunter_guild_scouting_offer' &&
      !choices.some((c) => c.id === 'c_reject_guild_solo')
    ) {
      choices.push({
        id: 'c_reject_guild_solo',
        text: 'ปฏิเสธข้อเสนอกิลด์ใหญ่เพื่อรักษาอิสระในฐานะฮันเตอร์อิสระ',
        tooltip: 'รักษาความเป็นอิสระ แต่จะปิดโอกาสเข้าร่วมกิจกรรมภายในกิลด์จนกว่าจะสมัครเข้าสังกัดในอนาคต',
        difficulty: 0,
        shortTermPreview: 'รักษาอิสระ ไม่ผูกมัดกับกฎระเบียบของกิลด์ใหญ่',
        longTermPreview: 'เดินเส้นทางสายอิสระ (บล็อกเหตุการณ์ภายในกิลด์ชั่วคราว)',
        successOutcome: {
          statChanges: { sense: 3, agi: 2 },
          setFlags: ['refused_guild_offer', 'hunter_independent_path'],
          narrativeText:
            'คุณปฏิเสธคำเชิญของแมวมองกิลด์อย่างสุภาพเพื่อรักษาอิสระในการเลือกลงเกตด้วยตัวเอง',
        },
      });
    }

    // 3. Adaptive Choice for Characters with Permanent Injuries (Section 8)
    if (
      snapshot.currentFacts.permanentInjuries.length > 0 &&
      choices.some((c) => c.combatCheck || c.primaryStat === 'str' || c.primaryStat === 'agi') &&
      !choices.some((c) => c.id.endsWith('_ctx_injured_tactical'))
    ) {
      choices.push({
        id: `${ev.id}_ctx_injured_tactical`,
        text: `[กลยุทธ์ชดเชยบาดแผลเรื้อรัง] ใช้อุปกรณ์เสริมและวางแผนรัดกุมแทนการฝืนใช้ร่างกายหักโหม`,
        tooltip: `ตัวเลือกปรับตัวสำหรับผู้มีอาการบาดเจ็บถาวร (${snapshot.currentFacts.permanentInjuries[0]})`,
        difficulty: 25,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: 'หลีกเลี่ยงการใช้ร่างกายส่วนที่บาดเจ็บถาวรโดยใช้ไหวพริบแทน',
        longTermPreview: 'ผ่านพ้นสถานการณ์ได้โดยไม่ทำให้อาการบาดเจ็บทรุดหนักลง',
        successOutcome: {
          statChanges: { int: 3, sense: 2, fame: 2 },
          narrativeText:
            'แม้ร่างกายจะมีร่องรอยบาดแผลถาวรจากอดีต แต่คุณก็ใช้ความเก๋าประสบการณ์และการวางแผนที่รัดกุมเอาชนะอุปสรรคได้โดยไม่บอบช้ำเพิ่ม',
        },
        failureOutcome: {
          statChanges: { hp: -5, int: 1 },
          narrativeText:
            'คุณประคองตัวผ่านสถานการณ์มาได้โดยระมัดระวังไม่ให้บาดแผลเก่าฉีกขาด แม้จะต้องสละโอกาสบางส่วนไป',
        },
      });
    }

    return choices;
  }

  /**
   * Evaluates physical/injury penalties and contextual modifiers for a choice (Section 8).
   */
  public static getChoiceContextualModifiers(
    state: GameState,
    choice: EventChoiceDefinition
  ): {
    probabilityPenalty: number;
    limitationNote?: string;
    knownCostText?: string;
    requirementSummary?: string;
  } {
    this.ensurePhase65State(state);
    const { character } = state;
    let probabilityPenalty = 0;
    const limitationNotes: string[] = [];
    const costParts: string[] = [];
    const reqParts: string[] = [];

    if (choice.requirements?.minMoney) {
      costParts.push(
        `ใช้เงินทุน ${choice.requirements.minMoney.toLocaleString()} ${
          state.personalFinances?.currencyName || 'เหรียญ'
        }`
      );
    }

    if (choice.requirements?.minStats) {
      for (const [k, val] of Object.entries(choice.requirements.minStats)) {
        if (val !== undefined) reqParts.push(`${k.toUpperCase()} ≥ ${val}`);
      }
    }
    if (choice.requirements?.requiredRanks && choice.requirements.requiredRanks.length > 0) {
      reqParts.push(`แรงก์: ${choice.requirements.requiredRanks.join('/')}`);
    }
    if (choice.primaryStat && choice.difficulty > 0) {
      reqParts.push(`ทดสอบ ${choice.primaryStat.toUpperCase()} (ความยาก ${choice.difficulty})`);
    }

    // Physical & Permanent Injury Limitations (Section 8)
    const isPhysicalOrCombatChoice =
      Boolean(choice.combatCheck) ||
      choice.primaryStat === 'str' ||
      choice.primaryStat === 'agi' ||
      choice.primaryStat === 'vit';

    const permInjuries = [
      ...character.injuries,
      ...(character.activeInjuries || [])
        .filter((i) => i.severity === 'Permanent Injury' || i.monthsRemaining === -1)
        .map((i) => i.name),
    ];

    if (isPhysicalOrCombatChoice && permInjuries.length > 0) {
      const penalty = Math.min(28, permInjuries.length * 14);
      probabilityPenalty += penalty;
      limitationNotes.push(
        `บาดแผลถาวร (${permInjuries[0]}) ลดโอกาสสำเร็จทางกายภาพ -${penalty}%`
      );
    }

    const activeSevereInjuries = (character.activeInjuries || []).filter(
      (i) => i.severity !== 'Permanent Injury' && i.monthsRemaining > 0
    );
    if (isPhysicalOrCombatChoice && activeSevereInjuries.length > 0) {
      const penalty = Math.min(20, activeSevereInjuries.length * 10);
      probabilityPenalty += penalty;
      limitationNotes.push(
        `กำลังพักฟื้นจากอาการบาดเจ็บ (${activeSevereInjuries[0].name}) -${penalty}%`
      );
    }

    return {
      probabilityPenalty,
      limitationNote: limitationNotes.length > 0 ? limitationNotes.join(' | ') : undefined,
      knownCostText: costParts.length > 0 ? costParts.join(', ') : undefined,
      requirementSummary: reqParts.length > 0 ? reqParts.join(' • ') : undefined,
    };
  }

  /**
   * Registers or updates Open Story Threads when choices create future promises, applications,
   * debts, investigations, or ongoing conflicts (Section 5 & Section 18).
   */
  public static registerStoryThreadFromChoice(
    state: GameState,
    eventInstance: ActiveEventInstance,
    choice: EventChoiceDefinition,
    succeeded: boolean
  ): OpenStoryThread | null {
    this.ensurePhase65State(state);
    const outcome = succeeded
      ? choice.successOutcome
      : choice.failureOutcome || choice.successOutcome;

    const sched = outcome.scheduleConsequence;
    const delayMonths = sched?.delayMonths || choice.followUpDelayMonths || 0;
    const followUpEventId = sched?.forcedEventId || choice.followUpEventId;

    if (!sched && !followUpEventId) {
      return null;
    }

    const threadId = `thread_${state.tick}_${eventInstance.eventId}_${choice.id}`;
    const existing = state.openStoryThreads!.find(
      (t) =>
        t.sourceEventId === eventInstance.eventId &&
        (t.status === 'OPEN' || t.status === 'WAITING')
    );
    if (existing) {
      return existing;
    }

    const category: OpenStoryThread['category'] =
      eventInstance.category === 'career'
        ? 'career'
        : eventInstance.category === 'relationship'
        ? 'relationship'
        : eventInstance.category === 'faction'
        ? 'guild'
        : eventInstance.eventId.startsWith('p6_biz_')
        ? 'business'
        : eventInstance.category === 'world_crisis'
        ? 'crisis'
        : 'promise';

    const activeBiz = (state.businessRegistry || []).find(
      (b) => b.status !== 'BANKRUPT' && b.status !== 'SOLD'
    );

    const followUpEv = followUpEventId ? getEventById(followUpEventId) : undefined;
    const followUpMinAgeMonths = followUpEv ? this.getEffectiveMinAgeMonths(followUpEv) : 0;
    const minAgeOffset = Math.max(0, followUpMinAgeMonths - state.character.ageMonths);
    const effectiveDelay = Math.max(1, delayMonths, minAgeOffset);

    const newThread: OpenStoryThread = {
      id: threadId,
      title: `ภารกิจต่อเนื่อง: ${eventInstance.title}`,
      category,
      summary: sched?.description || choice.longTermPreview || choice.shortTermPreview,
      createdTick: state.tick,
      dueTick: state.tick + effectiveDelay,
      expiryTick: state.tick + Math.max(18, effectiveDelay + 24),
      status: effectiveDelay > 0 ? 'WAITING' : 'OPEN',
      sourceEventId: eventInstance.eventId,
      sourceChoiceId: choice.id,
      relatedNpcId: sched?.requiredAliveNpcId || eventInstance.targetNpcId,
      relatedNpcName: eventInstance.targetNpcName,
      actorBindings: eventInstance.actorBindings ? { ...eventInstance.actorBindings } : undefined,
      relatedBusinessId: category === 'business' ? activeBiz?.id : undefined,
      followUpEventId,
    };

    state.openStoryThreads!.unshift(newThread);
    if (state.openStoryThreads!.length > 60) {
      state.openStoryThreads = state.openStoryThreads!.slice(0, 60);
    }

    return newThread;
  }

  /**
   * Monthly lifecycle update for OpenStoryThreads (Section 5 & Section 18).
   * Cancels or reroutes threads if the related NPC died, turned hostile, or if the related business went bankrupt.
   */
  public static processOpenStoryThreads(state: GameState, _rng: SeededRNG): void {
    this.ensurePhase65State(state);
    const threads = state.openStoryThreads!;

    for (const thread of threads) {
      if (thread.status !== 'OPEN' && thread.status !== 'WAITING') {
        continue;
      }

      // 1. Check if related NPC died or became hostile
      if (thread.relatedNpcId) {
        const npc = state.npcs.find((n) => n.id === thread.relatedNpcId);
        if (!npc || !npc.alive) {
          thread.status = 'CANCELLED';
          thread.resolutionNote = `ยกเลิก/เปลี่ยนแปลงเนื่องจาก ${
            thread.relatedNpcName || 'ผู้เกี่ยวข้อง'
          } เสียชีวิตก่อนกำหนด`;
          state.realismMetrics!.brokenChainsRerouted += 1;
          continue;
        }
        if (
          (thread.category === 'promise' || thread.category === 'relationship') &&
          (npc.affection < -20 || npc.relationshipTags?.includes('Enemy'))
        ) {
          thread.status = 'FAILED';
          thread.resolutionNote = `ข้อตกลงกับ ${npc.name} ล้มเหลวเนื่องจากความสัมพันธ์แปรเปลี่ยนเป็นศัตรู`;
          state.realismMetrics!.brokenChainsRerouted += 1;
          continue;
        }
      }

      // 2. Check if related business collapsed / went bankrupt
      if (thread.relatedBusinessId) {
        const biz = (state.businessRegistry || []).find((b) => b.id === thread.relatedBusinessId);
        if (!biz || biz.status === 'BANKRUPT' || biz.status === 'SOLD') {
          thread.status = 'CANCELLED';
          thread.resolutionNote =
            'ยกเลิกสัญญาต่อเนื่องเนื่องจากกิจการที่เกี่ยวข้องล้มละลายหรือยุติการดำเนินการไปแล้ว';
          state.realismMetrics!.brokenChainsRerouted += 1;
          continue;
        }
      }

      // 3. Check if follow-up event was already resolved or if character aged past its maxAgeMonths
      if (thread.followUpEventId) {
        if (
          state.storyMemory.eventHistory.includes(thread.followUpEventId) &&
          state.tick >= thread.dueTick
        ) {
          thread.status = 'RESOLVED';
          thread.resolutionNote = 'เหตุการณ์ต่อเนื่องได้รับการคลี่คลายเรียบร้อยแล้ว';
          continue;
        }
        const followUpDef = getEventById(thread.followUpEventId);
        if (followUpDef) {
          const maxAgeMonths = this.getEffectiveMaxAgeMonths(followUpDef);
          if (state.character.ageMonths > maxAgeMonths) {
            thread.status = 'EXPIRED';
            thread.resolutionNote = 'ผ่านพ้นช่วงวัยของเหตุการณ์ต่อเนื่องนี้แล้ว';
            continue;
          }
        }
      }

      // 4. Transition WAITING -> OPEN when dueTick arrives
      if (thread.status === 'WAITING' && state.tick >= thread.dueTick) {
        thread.status = 'OPEN';
      }

      // 5. Check expiration
      if (state.tick > thread.expiryTick) {
        thread.status = 'EXPIRED';
        thread.resolutionNote = 'พ้นกำหนดเวลาตามบริบทสถานการณ์โลกแล้ว';
      }
    }
  }

  /**
   * Discovers new Player Known Facts from event flags or choices (Section 12).
   */
  public static recordDiscoveredFactsFromFlags(
    state: GameState,
    flagsSet: string[],
    sourceTitle: string
  ): void {
    this.ensurePhase65State(state);
    for (const flag of flagsSet) {
      if (state.knownFacts!.some((f) => f.factKey === flag)) {
        continue;
      }

      const isSecret =
        flag.includes('secret') ||
        flag.includes('cipher') ||
        flag.includes('truth') ||
        flag.includes('anomaly') ||
        flag.includes('corruption') ||
        flag.includes('weakness');

      const category: KnownFactRecord['category'] =
        flag.includes('gate') || flag.includes('dungeon')
          ? 'GATE'
          : flag.includes('crown') || flag.includes('royal') || flag.includes('corp') || flag.includes('political')
          ? 'POLITICS'
          : isSecret
          ? 'SECRET'
          : 'WORLD';

      state.knownFacts!.unshift({
        id: `fact_${state.tick}_${flag}`,
        factKey: flag,
        title: `ค้นพบข้อมูล: ${flag.replace(/_/g, ' ')}`,
        category,
        discoveredAtTick: state.tick,
        source: sourceTitle,
        isSecret,
      });
    }

    if (state.knownFacts!.length > 80) {
      state.knownFacts = state.knownFacts!.slice(0, 80);
    }
  }

  /**
   * NPC Agency & Social Realism Engine (Section 10).
   * Evaluates a player's request to an NPC (borrowing funds, guild recommendation, crisis aid, business partnership).
   * NPC can ACCEPT, COUNTER_OFFER, or REFUSE based on their own wealth, affection, trust, memory, and location.
   */
  public static evaluateNpcAgencyRequest(
    state: GameState,
    npcId: string,
    requestType: 'borrow_money' | 'guild_recommend' | 'crisis_aid' | 'business_partner',
    rng: SeededRNG
  ): {
    status: 'ACCEPTED' | 'COUNTER_OFFER' | 'REFUSED';
    title: string;
    narrative: string;
    moneyDelta: number;
    affectionDelta: number;
    trustDelta: number;
  } {
    this.ensurePhase65State(state);
    const npc = state.npcs.find((n) => n.id === npcId);
    if (!npc || !npc.alive) {
      return {
        status: 'REFUSED',
        title: 'ไม่สามารถติดต่อได้',
        narrative: 'บุคคลดังกล่าวไม่ได้มีชีวิตอยู่หรือไม่สามารถติดต่อได้อีกต่อไป',
        moneyDelta: 0,
        affectionDelta: 0,
        trustDelta: 0,
      };
    }

    const hasBetrayalMemory = (npc.relationshipMemories || []).some(
      (m) => m.tag === 'betrayed' || m.tag === 'caused_loss'
    );
    const isEnemy = npc.relationshipTags?.includes('Enemy') || npc.affection < 10;
    const isRemote = Boolean(npc.location && npc.location !== state.playerLocation);
    const remotePrefix = isRemote
      ? `(ติดต่อข้ามเขตจาก ${state.playerLocation} ไปยัง ${npc.location}) `
      : '';

    if (isEnemy || hasBetrayalMemory) {
      npc.affection = Math.max(-100, npc.affection - 2);
      return {
        status: 'REFUSED',
        title: `${npc.name} ปฏิเสธคำขออย่างเด็ดขาด`,
        narrative: `${remotePrefix}${npc.name} จดจำรอยร้าวในอดีตและความไม่ไว้วางใจที่มีต่อคุณ จึงปฏิเสธคำขอของคุณทันทีโดยไม่เปิดโอกาสให้เจรจา`,
        moneyDelta: 0,
        affectionDelta: -2,
        trustDelta: -2,
      };
    }

    const trustScore = npc.trust + npc.affection * 0.6 + (state.character.stats.fame || 0) * 0.3;

    if (requestType === 'borrow_money') {
      if (npc.stats.wealth < 35) {
        return {
          status: 'REFUSED',
          title: `${npc.name} ไม่มีสภาพคล่องเพียงพอ`,
          narrative: `${remotePrefix}${npc.name} รับฟังปัญหาของคุณด้วยความเห็นใจ แต่สถานะการเงินของเขาเองก็ตึงตัว (ความมั่งคั่ง ${npc.stats.wealth}) จึงไม่สามารถให้หยิบยืมได้ในขณะนี้`,
          moneyDelta: 0,
          affectionDelta: 0,
          trustDelta: 0,
        };
      }

      if (trustScore >= 95) {
        const amount = Math.round(npc.stats.wealth * 4);
        npc.stats.wealth = Math.max(10, npc.stats.wealth - 8);
        state.character.stats.money += amount;
        if (state.personalFinances) {
          state.personalFinances.cash = state.character.stats.money;
        }
        return {
          status: 'ACCEPTED',
          title: `${npc.name} อนุมัติเงินช่วยเหลือเต็มจำนวน`,
          narrative: `${remotePrefix}ด้วยความเชื่อใจที่สั่งสมมานาน ${npc.name} ยินดีมอบเงินสนับสนุนให้คุณ ${amount.toLocaleString()} เหรียญโดยไม่คิดดอกเบี้ย`,
          moneyDelta: amount,
          affectionDelta: 2,
          trustDelta: 3,
        };
      } else if (trustScore >= 55) {
        const amount = Math.round(npc.stats.wealth * 2);
        npc.stats.wealth = Math.max(10, npc.stats.wealth - 4);
        state.character.stats.money += amount;
        if (state.personalFinances) {
          state.personalFinances.cash = state.character.stats.money;
        }
        return {
          status: 'COUNTER_OFFER',
          title: `${npc.name} ยื่นข้อเสนอช่วยเหลือบางส่วน`,
          narrative: `${remotePrefix}${npc.name} ประเมินความเสี่ยงแล้วเสนอให้ยืมเพียงครึ่งเดียวเป็นจำนวน ${amount.toLocaleString()} เหรียญ พร้อมกำชับให้คุณรักษาวินัยทางการเงิน`,
          moneyDelta: amount,
          affectionDelta: 0,
          trustDelta: 1,
        };
      } else {
        return {
          status: 'REFUSED',
          title: `${npc.name} ปฏิเสธการให้ยืมเงิน`,
          narrative: `${remotePrefix}${npc.name} มองว่าความสัมพันธ์และความน่าเชื่อถือระหว่างกันยังไม่มากพอที่จะเสี่ยงเรื่องเงินทอง`,
          moneyDelta: 0,
          affectionDelta: -1,
          trustDelta: -1,
        };
      }
    }

    if (requestType === 'guild_recommend') {
      if (trustScore >= 75 && getRankIndex(npc.rank) >= getRankIndex('C')) {
        state.character.isGuildMember = true;
        state.storyFlags['joined_major_guild'] = true;
        delete state.storyFlags['refused_guild_offer'];
        state.character.stats.fame = Math.min(100, state.character.stats.fame + 4);
        return {
          status: 'ACCEPTED',
          title: `${npc.name} ออกหนังสือรับรองเข้ากิลด์`,
          narrative: `${remotePrefix}${npc.name} ใช้ตำแหน่งระดับ ${npc.rank} ใน ${npc.factionName} ออกหนังสือรับรองให้คุณเข้าสังกัดอย่างเป็นทางการ`,
          moneyDelta: 0,
          affectionDelta: 3,
          trustDelta: 4,
        };
      }
      return {
        status: 'REFUSED',
        title: `${npc.name} ยังไม่พร้อมออกหนังสือรับรอง`,
        narrative: `${remotePrefix}${npc.name} แนะนำให้คุณสร้างผลงานหรือกระชับความเชื่อใจให้มากกว่านี้ก่อนที่เขาจะนำชื่อเสียงของตนไปค้ำประกัน`,
        moneyDelta: 0,
        affectionDelta: 0,
        trustDelta: 0,
      };
    }

    // crisis_aid or business_partner
    if (trustScore >= 70 + rng.nextInt(-5, 5)) {
      npc.affection = Math.min(100, npc.affection + 3);
      npc.trust = Math.min(100, npc.trust + 4);
      return {
        status: 'ACCEPTED',
        title: `${npc.name} ตอบรับเป็นพันธมิตร`,
        narrative: `${remotePrefix}${npc.name} เห็นพ้องกับเป้าหมายของคุณและตกลงร่วมมือเป็นพันธมิตรเชิงรุก`,
        moneyDelta: 0,
        affectionDelta: 3,
        trustDelta: 4,
      };
    } else if (trustScore >= 45) {
      return {
        status: 'COUNTER_OFFER',
        title: `${npc.name} เสนอเงื่อนไขทดลองร่วมมือระยะสั้น`,
        narrative: `${remotePrefix}${npc.name} ยังไม่รับปากผูกมัดระยะยาว แต่เสนอให้ความช่วยเหลือเบื้องต้นเพื่อดูผลงานของคุณก่อน`,
        moneyDelta: 0,
        affectionDelta: 1,
        trustDelta: 2,
      };
    }

    return {
      status: 'REFUSED',
      title: `${npc.name} ปฏิเสธข้อเสนอ`,
      narrative: `${remotePrefix}${npc.name} มีเป้าหมายส่วนตัว (${npc.goals}) ที่ต้องให้ความสำคัญก่อน จึงปฏิเสธคำขอของคุณ`,
      moneyDelta: 0,
      affectionDelta: -1,
      trustDelta: 0,
    };
  }

  /**
   * Location Travel System (Section 11).
   * Moves the player to another world region/city with realistic travel cost and log entry.
   */
  public static travelToLocation(
    state: GameState,
    destination: string
  ): {
    success: boolean;
    message: string;
    cost: number;
  } {
    this.ensurePhase65State(state);
    if (!destination || destination === state.playerLocation) {
      return {
        success: false,
        message: 'คุณอยู่ในสถานที่ดังกล่าวอยู่แล้ว',
        cost: 0,
      };
    }

    const travelCost = state.character.ageMonths < 180 ? 0 : 25;
    if (state.character.stats.money < travelCost) {
      return {
        success: false,
        message: `เงินทุนไม่เพียงพอสำหรับค่าเดินทางข้ามภูมิภาค (${travelCost} เหรียญ)`,
        cost: travelCost,
      };
    }

    const prevLocation = state.playerLocation;
    state.character.stats.money -= travelCost;
    if (state.personalFinances) {
      state.personalFinances.cash = state.character.stats.money;
    }
    state.playerLocation = destination;

    state.lifeLog.unshift({
      id: `log_travel_${state.tick}_${destination}`,
      tick: state.tick,
      ageYears: Math.floor(state.character.ageMonths / 12),
      ageMonths: state.character.ageMonths,
      category: 'world',
      newsFilterCategory: 'World Events',
      title: `เดินทางสู่ ${destination}`,
      detail: `คุณเดินทางจาก ${prevLocation} ไปยัง ${destination} เพื่อแสวงหาโอกาสและเส้นทางชีวิตใหม่`,
    });

    return {
      success: true,
      message: `เดินทางจาก ${prevLocation} ถึง ${destination} เรียบร้อยแล้ว`,
      cost: travelCost,
    };
  }

  /**
   * Appends a bounded StoryDiagnosticTrace entry for developer & automated test verification (Section 22).
   */
  public static recordDiagnosticTrace(
    state: GameState,
    trace: StoryDiagnosticTrace
  ): void {
    this.ensurePhase65State(state);
    state.storyDiagnostics!.unshift(trace);
    if (state.storyDiagnostics!.length > 80) {
      state.storyDiagnostics = state.storyDiagnostics!.slice(0, 80);
    }
  }

  /**
   * PHASE 9.2.1 SECTION 24 — PENDING EVENT REVALIDATION
   * Re-checks state.pendingEvent before displaying or resolving it:
   * - Validates player age against minAgeMonths..maxAgeMonths and pre-144m timeline rules
   * - Validates bound NPCs exist, are alive, and have no cross-slot duplicate actor IDs
   * - If invalid, cancels the pending event (and removes premature unique markers) so out-of-age or broken events never appear.
   */
  public static revalidatePendingEvent(state: GameState): {
    valid: boolean;
    reasonCode?: EventRejectionReasonCode;
    reason?: string;
  } {
    this.ensurePhase65State(state);
    const pending = state.pendingEvent;
    if (!pending) {
      return { valid: true };
    }

    const evDef = getEventById(pending.eventId);
    const playerAge = state.character.ageMonths;

    const rejectPending = (
      reasonCode: EventRejectionReasonCode,
      reason: string
    ): { valid: boolean; reasonCode: EventRejectionReasonCode; reason: string } => {
      if (evDef && evDef.uniqueOncePerLife) {
        state.completedUniqueEvents = state.completedUniqueEvents.filter((id) => id !== evDef.id);
        if (state.storyMemory) {
          state.storyMemory.eventHistory = state.storyMemory.eventHistory.filter(
            (id) => id !== evDef.id
          );
        }
      }
      delete state.eventCooldowns[pending.eventId];
      state.pendingEvent = null;
      if (state.playbackMode === 'PAUSED_BY_CHOICE') {
        state.playbackMode = state.wasAutoRunning ? 'RUNNING' : 'MANUAL';
      }
      this.recordDeveloperEventTrace(state, {
        tick: state.tick,
        eventId: pending.eventId,
        playerAgeMonths: playerAge,
        eventMinAgeMonths: evDef ? this.getEffectiveMinAgeMonths(evDef) : 0,
        eventMaxAgeMonths: evDef ? this.getEffectiveMaxAgeMonths(evDef) : 1200,
        boundActors: pending.actorBindings ? { ...pending.actorBindings } : {},
        eligibilityResult: 'REJECTED',
        reasonCode,
        reasonDetail: `[PendingEventRevalidation] ${reason}`,
      });
      return { valid: false, reasonCode, reason };
    };

    if (evDef) {
      const minAge = this.getEffectiveMinAgeMonths(evDef);
      const maxAge = this.getEffectiveMaxAgeMonths(evDef);
      if (playerAge < minAge) {
        return rejectPending(
          'AGE_TOO_LOW',
          `อายุผู้เล่น (${playerAge} เดือน) ต่ำกว่าเกณฑ์ของเหตุการณ์ (${minAge} เดือน)`
        );
      }
      if (playerAge > maxAge) {
        return rejectPending(
          'AGE_TOO_HIGH',
          `อายุผู้เล่น (${playerAge} เดือน) สูงกว่าเกณฑ์ของเหตุการณ์ (${maxAge} เดือน)`
        );
      }
      if (playerAge < 144) {
        const age12Check = this.isPostGateOrAge12Content(evDef, state.character.world);
        if (age12Check.isAge12Content) {
          return rejectPending(
            'AGE_TOO_LOW',
            age12Check.reason || 'เหตุการณ์นี้จำกัดเฉพาะหลังอายุ 12 ปี (144 เดือน)'
          );
        }
      }
    }

    // Validate actorBindings integrity
    if (pending.actorBindings) {
      const distinctSlots = [
        'father',
        'mother',
        'guardian',
        'sibling',
        'spouse',
        'child',
        'friend',
        'classmate',
        'rival',
        'teacher',
        'mentor',
        'guildmate',
        'patron',
        'colleague',
        'employer',
        'healer',
        'researcher',
        'merchant',
        'leader',
      ];
      const seenNpcIds = new Set<string>();
      for (const slot of distinctSlots) {
        const npcId = pending.actorBindings[slot];
        if (!npcId) continue;
        const npc = state.npcs.find((n) => n.id === npcId);
        if (!npc || !npc.alive) {
          return rejectPending(
            'NPC_NOT_FOUND',
            `ไม่พบตัวละคร NPC (${npcId}) สำหรับบทบาท ${slot} หรือเสียชีวิตไปแล้ว`
          );
        }
        if (seenNpcIds.has(npcId)) {
          return rejectPending(
            'DUPLICATE_ACTOR',
            `พบการผูก NPC ซ้ำกันข้ามบทบาท (${npc.name} / ${npcId})`
          );
        }
        seenNpcIds.add(npcId);
      }

      if (
        pending.actorBindings.father &&
        pending.actorBindings.mother &&
        pending.actorBindings.father === pending.actorBindings.mother
      ) {
        return rejectPending(
          'DUPLICATE_ACTOR',
          'บิดาและมารดาถูกผูกเข้ากับ NPC คนเดียวกัน'
        );
      }
    }

    return { valid: true };
  }
}
