import {
  CityGovernanceMetrics,
  DelegationTaskType,
  FactionState,
  FoundingStage,
  GameState,
  NPCEntity,
  OrganizationAuthorityPermission,
  OrganizationBudgetAllocation,
  OrganizationDelegatedTask,
  OrganizationFoundingThread,
  OrganizationGovernanceModel,
  OrganizationHistoryEntry,
  OrganizationInstance,
  OrganizationLifecycleStatus,
  OrganizationMembership,
  OrganizationMonthlyReport,
  OrganizationPolicyId,
  OrganizationPositionDef,
  OrganizationProject,
  OrganizationRelation,
  OrganizationTransaction,
  OrganizationType,
  RankTier,
} from '../types/game';
import { SeededRNG } from '../utils/rng';
import { getRankIndex } from '../data/common';
import {
  DEFAULT_BUDGET_ALLOCATION,
  DELEGATION_TASK_CATALOG,
  ORGANIZATION_POLICY_CATALOG,
  ORGANIZATION_PROJECT_TEMPLATES,
  ORGANIZATION_TYPE_CATALOG,
  PERMISSION_LABELS_TH,
} from '../data/organization/phase93Catalog';

export interface OrgActionResult<T = undefined> {
  success: boolean;
  message: string;
  data?: T;
}

export interface RecruitmentEvaluation {
  decision: 'ACCEPTED' | 'NEGOTIATE' | 'REJECTED';
  acceptanceScore: number;
  requestedSalary: number;
  reasonThai: string;
}

export class Phase93OrganizationEngine {
  private static clamp(val: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, val));
  }

  private static nextOrgId(state: GameState, prefix: string): string {
    state.nextOrgSequence = (state.nextOrgSequence || 100) + 1;
    return `${prefix}_${state.seed % 10000}_${state.nextOrgSequence}`;
  }

  private static getPersonalCash(state: GameState): number {
    return state.personalFinances ? state.personalFinances.cash : state.character.stats.money;
  }

  private static adjustPersonalCash(state: GameState, delta: number, category: string, note: string): void {
    const nextCash = Math.max(0, Math.round(this.getPersonalCash(state) + delta));
    state.character.stats.money = nextCash;
    if (state.personalFinances) {
      state.personalFinances.cash = nextCash;
      if (!state.transactionLedger) state.transactionLedger = [];
      state.transactionLedger.unshift({
        transactionId: `ptx_org_${state.tick}_${(state.nextOrgSequence = (state.nextOrgSequence || 100) + 1)}`,
        worldMonth: state.tick,
        tick: state.tick,
        ageYears: Math.floor(state.character.ageMonths / 12),
        type: delta >= 0 ? 'INCOME' : 'EXPENSE',
        source: 'organization',
        category,
        amount: Math.round(delta),
        balanceAfter: nextCash,
        description: note,
      });
      if (state.transactionLedger.length > 250) {
        state.transactionLedger.length = 250;
      }
    }
  }

  public static getAvailableBudget(org: OrganizationInstance): number {
    return Math.max(0, Math.round(org.treasury - org.reservedFunds));
  }

  public static recordOrgTransaction(
    state: GameState,
    org: OrganizationInstance,
    params: {
      transactionId: string;
      type: OrganizationTransaction['type'];
      category: string;
      amount: number;
      actorId?: string;
      relatedEntityId?: string;
      noteThai: string;
    }
  ): boolean {
    if (!state.organizationTransactions) state.organizationTransactions = [];
    // Unique Transaction ID guard (Zero duplicate transactions)
    if (state.organizationTransactions.some((t) => t.transactionId === params.transactionId)) {
      return false;
    }

    const rounded = Math.round(params.amount);
    if (params.type === 'INCOME' || params.type === 'CAPITAL_INJECTION') {
      org.treasury = Math.round(org.treasury + Math.abs(rounded));
    } else if (params.type === 'EXPENSE' || params.type === 'DIVIDEND') {
      org.treasury = Math.round(org.treasury - Math.abs(rounded));
    } else if (params.type === 'RESERVE_LOCK') {
      org.reservedFunds = Math.min(Math.max(0, org.treasury), Math.round(org.reservedFunds + Math.abs(rounded)));
    } else if (params.type === 'RESERVE_RELEASE') {
      org.reservedFunds = Math.max(0, Math.round(org.reservedFunds - Math.abs(rounded)));
    }

    state.organizationTransactions.unshift({
      transactionId: params.transactionId,
      organizationId: org.organizationId,
      tick: state.tick,
      type: params.type,
      category: params.category,
      amount: rounded,
      treasuryAfter: org.treasury,
      actorId: params.actorId,
      relatedEntityId: params.relatedEntityId,
      noteThai: params.noteThai,
    });
    if (state.organizationTransactions.length > 400) {
      state.organizationTransactions.length = 400;
    }
    return true;
  }

  public static addOrgHistory(
    state: GameState,
    org: OrganizationInstance,
    entry: Omit<OrganizationHistoryEntry, 'id' | 'tick' | 'ageYears'>
  ): void {
    org.history.unshift({
      id: this.nextOrgId(state, 'ohist'),
      tick: state.tick,
      ageYears: Math.floor(state.character.ageMonths / 12),
      ...entry,
    });
    if (org.history.length > 120) {
      org.history.length = 120;
    }
  }

  private static mapFactionToOrgType(faction: FactionState, world: 'isekai' | 'hunter'): OrganizationType {
    const n = faction.name;
    if (world === 'isekai') {
      if (faction.type === 'kingdom') return 'kingdom_realm';
      if (faction.type === 'order') return 'knight_order';
      if (faction.type === 'magic_order' || n.includes('เวท') || n.includes('หอคอย') || n.includes('สถาบัน')) return 'magic_school';
      if (n.includes('พ่อค้า') || n.includes('การค้า')) return 'merchant_association';
      if (faction.type === 'association' || n.includes('สมาคมนักผจญภัย')) return 'adventurer_association';
      return 'adventurer_guild';
    }
    if (faction.type === 'association' || n.includes('สมาคมฮันเตอร์')) return 'hunter_association';
    if (faction.type === 'corporation' || n.includes('บริษัท') || n.includes('อุปกรณ์')) return 'hunter_equipment_corp';
    if (n.includes('วิจัย') || n.includes('สถาบัน')) return 'gate_research_institute';
    if (faction.type === 'kingdom' || n.includes('รัฐบาล') || n.includes('สหพันธ์')) return 'government_agency';
    return 'hunter_guild';
  }

  private static getPlayerPowerScore(state: GameState): number {
    const s = state.character.stats;
    return Math.round((s.str + s.agi + s.vit + s.mana) / 4);
  }

  /**
   * Ensures all Phase 9.3 fields exist and synchronizes organizations with existing Factions & Businesses.
   * Strictly respects Hunter First Gate timeline (Hunter-specific orgs stay dormant before Age 12 First Gate).
   */
  public static ensurePhase93State(state: GameState, rng?: SeededRNG): void {
    if (!state.organizations) state.organizations = {};
    if (!state.organizationMemberships) state.organizationMemberships = [];
    if (!state.organizationFoundingThreads) state.organizationFoundingThreads = [];
    if (!state.organizationTransactions) state.organizationTransactions = [];
    if (!state.organizationMonthlyReports) state.organizationMonthlyReports = [];
    if (state.playerPrimaryOrganizationId === undefined) state.playerPrimaryOrganizationId = null;
    if (!state.nextOrgSequence) state.nextOrgSequence = 100;
    if (!state.cityGovernanceByRegionId) state.cityGovernanceByRegionId = {};
    if (!state.politicalLegitimacy) {
      state.politicalLegitimacy = {
        personalFame: state.character.stats.fame || 0,
        institutionalAuthority: 0,
        legitimacy: 10,
        factionSupport: {},
        publicConfidence: 50,
      };
    }

    const worldType = state.character.world;
    const isHunterPreGate = worldType === 'hunter' && !state.world.firstGateOpened;
    const primaryRegion = state.world.regions?.[0];
    const defaultRegionId = primaryRegion?.id || (worldType === 'isekai' ? 'reg_solaris' : 'reg_neobkk');
    const defaultRegionName = primaryRegion?.name || state.world.primaryCityName;

    // 1. Sync existing World Factions into Organization Registry (single source of truth!)
    for (const fac of state.world.factions || []) {
      const orgType = this.mapFactionToOrgType(fac, worldType);
      const catalog = ORGANIZATION_TYPE_CATALOG[orgType];
      if (!catalog) continue;
      // Strict timeline gate: do NOT instantiate Hunter-specific orgs before First Gate!
      if (isHunterPreGate && catalog.requiresFirstGate) continue;

      const orgId = `org_fac_${fac.id}`;
      if (!state.organizations[orgId]) {
        const leaderNpc = fac.leaderNpcId
          ? state.npcs.find((n) => n.id === fac.leaderNpcId && n.alive)
          : undefined;
        const leaderPos =
          catalog.defaultPositions.find((p) => p.isLeader) ||
          catalog.defaultPositions[catalog.defaultPositions.length - 1];

        const org: OrganizationInstance = {
          organizationId: orgId,
          linkedFactionId: fac.id,
          world: worldType,
          orgType,
          name: fac.name,
          shortDescThai: catalog.shortDescThai,
          regionId: defaultRegionId,
          regionName: fac.territory?.[0] || defaultRegionName,
          foundedTick: 0,
          founderActorId: leaderNpc?.id || `founder_${fac.id}`,
          founderName: leaderNpc?.name || fac.leaderName || 'ผู้ก่อตั้งรุ่นบุกเบิก',
          leaderActorId: leaderNpc?.id || null,
          leaderName: leaderNpc?.name || fac.leaderName || 'คณะผู้บริหารชั่วคราว',
          governanceModel: catalog.defaultGovernance,
          lifecycleStatus: fac.status === 'collapsed' ? 'DISSOLVED' : 'ACTIVE',
          level: Math.max(1, Math.min(10, fac.guildLevel || Math.ceil((fac.influence || 40) / 15))),
          reputation: this.clamp(fac.influence || 50, 10, 100),
          publicConfidence: this.clamp(fac.stability || 60, 10, 100),
          legitimacy: this.clamp(fac.stability || 65, 10, 100),
          treasury: Math.max(1200, Math.round(fac.treasury || catalog.baseMonthlyRevenue * 4)),
          reservedFunds: 0,
          debtBalance: 0,
          monthlyBaseRevenue: catalog.baseMonthlyRevenue,
          monthlyUpkeepCost: catalog.baseMonthlyUpkeep,
          lastMonthRevenue: catalog.baseMonthlyRevenue,
          lastMonthExpenses: catalog.baseMonthlyUpkeep,
          budgetAllocation: { ...DEFAULT_BUDGET_ALLOCATION },
          operatingCapacity: this.clamp(fac.militaryStrength || 60, 15, 100),
          financialHealth: 75,
          memberRetention: 78,
          researchCapacity: orgType === 'magic_school' || orgType === 'gate_research_institute' ? 68 : 35,
          researchPoints: 0,
          positions: structuredClone(catalog.defaultPositions),
          activePolicies: [],
          strategicGoals: [],
          delegatedTasks: [],
          projects: [],
          relations: {},
          history: [
            {
              id: this.nextOrgId(state, 'ohist'),
              tick: state.tick,
              ageYears: Math.floor(state.character.ageMonths / 12),
              category: 'FOUNDING',
              titleThai: `ขึ้นทะเบียนองค์กร "${fac.name}" ในระบบโลก`,
              detailThai: `โครงสร้าง ${catalog.nameThai} · เงินทุนเริ่มต้น ${Math.max(1200, Math.round(fac.treasury || 4500)).toLocaleString()} เหรียญ`,
              actorIds: leaderNpc ? [leaderNpc.id] : [],
            },
          ],
          missionsSucceededTotal: 0,
          missionsFailedTotal: 0,
          lastMonthMissionsSucceeded: 0,
          lastMonthMissionsFailed: 0,
          consecutiveDeficitMonths: 0,
          consecutiveGrowthMonths: 0,
          simulationTier: 'BACKGROUND',
          backgroundMemberHeadcount: Math.max(8, fac.membersCount || 24),
          lastSimulatedTick: state.tick,
          ownershipShares: leaderNpc ? { [leaderNpc.id]: 100 } : {},
          activeCrisis: null,
        };

        state.organizations[orgId] = org;

        // Bind real living leader NPC as leader membership (zero duplicates!)
        if (leaderNpc && !this.getMembership(state, orgId, leaderNpc.id)) {
          this.createMembershipRecord(state, org, leaderNpc, leaderPos, 100);
        }

        // Bind up to 3 existing adult NPCs affiliated with this faction (or fitting archetype)
        const matchingNpcs = state.npcs.filter(
          (n) =>
            n.alive &&
            n.id !== leaderNpc?.id &&
            n.ageMonths >= 216 &&
            n.factionId === fac.id
        );
        for (const memberNpc of matchingNpcs.slice(0, 4)) {
          if (!this.getMembership(state, orgId, memberNpc.id)) {
            const pos =
              catalog.defaultPositions.find((p) => p.tierLevel === 4) ||
              catalog.defaultPositions.find((p) => p.tierLevel === 2) ||
              catalog.defaultPositions[0];
            this.createMembershipRecord(state, org, memberNpc, pos, 0);
          }
        }
      }
    }

    // 2. Ensure core civic/civilian organizations exist (including pre-Gate Hunter civilian orgs & Isekai city council)
    this.ensureDefaultRegionalOrganizations(state, isHunterPreGate, rng);

    // 3. Sync player businesses from Phase 6 into Business Organization layer without duplicating cash
    this.syncBusinessOrganizations(state);

    // 4. Sync inter-org relations and city governance metrics
    this.syncInterOrgRelationsAndCityMetrics(state);

    // 5. Update simulation tiers and strategic goals
    this.refreshSimulationTiersAndGoals(state);
  }

  private static ensureDefaultRegionalOrganizations(
    state: GameState,
    isHunterPreGate: boolean,
    _rng?: SeededRNG
  ): void {
    const worldType = state.character.world;
    const primaryRegion = state.world.regions?.[0];
    const regionId = primaryRegion?.id || (worldType === 'isekai' ? 'reg_solaris' : 'reg_neobkk');
    const regionName = primaryRegion?.name || state.world.primaryCityName;

    const coreSeeds: { id: string; orgType: OrganizationType; name: string }[] =
      worldType === 'isekai'
        ? [
            { id: 'org_core_isekai_city_council', orgType: 'city_council', name: `สภาบริหาร${regionName}` },
            { id: 'org_core_isekai_magic_school', orgType: 'magic_school', name: 'สำนักเวทมนตร์ดาราจักรโซลาริส' },
            { id: 'org_core_isekai_merchant_guild', orgType: 'merchant_association', name: 'สมาคมพ่อค้าแห่งเอลโดรา' },
          ]
        : [
            { id: 'org_core_hunter_gov', orgType: 'government_agency', name: `สำนักงานบริหาร${regionName}` },
            { id: 'org_core_hunter_corp', orgType: 'general_corporation', name: 'กลุ่มบริษัทเทคโนโลยีและพาณิชย์นีโอ-เอเชีย' },
            { id: 'org_core_hunter_med', orgType: 'medical_organization', name: 'ศูนย์การแพทย์กลางมหานครนีโอ-แบงค็อก' },
            ...(isHunterPreGate
              ? []
              : [
                  { id: 'org_core_hunter_academy', orgType: 'hunter_academy' as OrganizationType, name: 'สถาบันฝึกยุทธวิธีฮันเตอร์กลาง' },
                  { id: 'org_core_hunter_research', orgType: 'gate_research_institute' as OrganizationType, name: 'สถาบันวิจัยรอยแยกมิติและพลังงานอีเธอร์' },
                ]),
          ];

    for (const seed of coreSeeds) {
      if (state.organizations![seed.id]) continue;
      const cat = ORGANIZATION_TYPE_CATALOG[seed.orgType];
      if (!cat) continue;
      if (isHunterPreGate && cat.requiresFirstGate) continue;

      // Pick a living adult NPC not already leading another org
      const candidateLeader = state.npcs.find(
        (n) =>
          n.alive &&
          n.ageMonths >= 264 &&
          !Object.values(state.organizations!).some((o) => o.leaderActorId === n.id)
      );
      const leaderPos = cat.defaultPositions.find((p) => p.isLeader) || cat.defaultPositions[cat.defaultPositions.length - 1];

      const org: OrganizationInstance = {
        organizationId: seed.id,
        world: worldType,
        orgType: seed.orgType,
        name: seed.name,
        shortDescThai: cat.shortDescThai,
        regionId,
        regionName,
        foundedTick: 0,
        founderActorId: candidateLeader?.id || `founder_${seed.id}`,
        founderName: candidateLeader?.name || 'คณะผู้ก่อตั้งประจำเมือง',
        leaderActorId: candidateLeader?.id || null,
        leaderName: candidateLeader?.name || 'คณะกรรมการบริหาร',
        governanceModel: cat.defaultGovernance,
        lifecycleStatus: 'ACTIVE',
        level: 3,
        reputation: 58,
        publicConfidence: 64,
        legitimacy: 68,
        treasury: cat.baseMonthlyRevenue * 4,
        reservedFunds: 0,
        debtBalance: 0,
        monthlyBaseRevenue: cat.baseMonthlyRevenue,
        monthlyUpkeepCost: cat.baseMonthlyUpkeep,
        lastMonthRevenue: cat.baseMonthlyRevenue,
        lastMonthExpenses: cat.baseMonthlyUpkeep,
        budgetAllocation: { ...DEFAULT_BUDGET_ALLOCATION },
        operatingCapacity: 62,
        financialHealth: 76,
        memberRetention: 80,
        researchCapacity: cat.family === 'MAGIC_ACADEMY' || cat.family === 'CIVIC_RESEARCH' ? 65 : 35,
        researchPoints: 0,
        positions: structuredClone(cat.defaultPositions),
        activePolicies: [],
        strategicGoals: [],
        delegatedTasks: [],
        projects: [],
        relations: {},
        history: [
          {
            id: this.nextOrgId(state, 'ohist'),
            tick: state.tick,
            ageYears: Math.floor(state.character.ageMonths / 12),
            category: 'FOUNDING',
            titleThai: `ก่อตั้งและเปิดทำการ "${seed.name}"`,
            detailThai: `องค์กรประเภท ${cat.nameThai} ประจำเขต ${regionName}`,
            actorIds: candidateLeader ? [candidateLeader.id] : [],
          },
        ],
        missionsSucceededTotal: 0,
        missionsFailedTotal: 0,
        lastMonthMissionsSucceeded: 0,
        lastMonthMissionsFailed: 0,
        consecutiveDeficitMonths: 0,
        consecutiveGrowthMonths: 0,
        simulationTier: 'BACKGROUND',
        backgroundMemberHeadcount: 18,
        lastSimulatedTick: state.tick,
        ownershipShares: candidateLeader ? { [candidateLeader.id]: 100 } : {},
        activeCrisis: null,
      };
      state.organizations![seed.id] = org;

      if (candidateLeader) {
        this.createMembershipRecord(state, org, candidateLeader, leaderPos, 100);
      }

      // Assign 2 adult staff NPCs if available
      const staffCandidates = state.npcs.filter(
        (n) =>
          n.alive &&
          n.ageMonths >= 216 &&
          n.id !== candidateLeader?.id &&
          !state.organizationMemberships!.some((m) => m.actorId === n.id && m.status === 'ACTIVE')
      );
      const midPos = cat.defaultPositions.find((p) => p.tierLevel === 3 || p.tierLevel === 4) || cat.defaultPositions[0];
      for (const staff of staffCandidates.slice(0, 2)) {
        this.createMembershipRecord(state, org, staff, midPos, 0);
      }
    }
  }

  /**
   * Section 26: Bridges Phase 6 Business Registry with Phase 9.3 Organization layer without duplicating cash or business logic.
   */
  public static syncBusinessOrganizations(state: GameState): void {
    const businesses = state.businessRegistry || [];
    for (const biz of businesses) {
      const orgId = `org_biz_${biz.id}`;
      const existing = state.organizations![orgId];
      if (biz.status === 'SOLD' || biz.status === 'BANKRUPT') {
        if (existing) {
          existing.lifecycleStatus = 'DISSOLVED';
        }
        continue;
      }

      const orgType: OrganizationType =
        state.character.world === 'isekai' ? 'trade_enterprise' : 'general_corporation';
      const cat = ORGANIZATION_TYPE_CATALOG[orgType];

      if (!existing) {
        const leaderPos = cat.defaultPositions.find((p) => p.isLeader) || cat.defaultPositions[cat.defaultPositions.length - 1];
        const org: OrganizationInstance = {
          organizationId: orgId,
          linkedBusinessId: biz.id,
          world: state.character.world,
          orgType,
          name: biz.name,
          shortDescThai: `กิจการเอกชนในอุตสาหกรรม ${biz.industry} (${biz.location})`,
          regionId: state.world.regions?.[0]?.id || 'reg_default',
          regionName: biz.location || state.world.primaryCityName,
          foundedTick: biz.foundedTick,
          founderActorId: 'player',
          founderName: state.character.name,
          leaderActorId: 'player',
          leaderName: state.character.name,
          governanceModel: 'SHAREHOLDER_LED',
          lifecycleStatus: biz.status === 'EXPANDING' ? 'GROWING' : biz.status === 'STRUGGLING' ? 'DISTRESSED' : 'ACTIVE',
          level: biz.businessLevel,
          reputation: biz.reputation,
          publicConfidence: biz.reputation,
          legitimacy: 75,
          treasury: Math.max(0, Math.round(biz.cash)),
          reservedFunds: 0,
          debtBalance: 0,
          monthlyBaseRevenue: Math.round(biz.monthlyRevenue),
          monthlyUpkeepCost: Math.round(biz.monthlyOperatingCosts),
          lastMonthRevenue: Math.round(biz.monthlyRevenue),
          lastMonthExpenses: Math.round(biz.monthlyOperatingCosts),
          budgetAllocation: { ...DEFAULT_BUDGET_ALLOCATION },
          operatingCapacity: Math.min(100, 35 + biz.businessLevel * 12 + biz.employees * 2),
          financialHealth: biz.status === 'STRUGGLING' ? 40 : 78,
          memberRetention: 76,
          researchCapacity: 25,
          researchPoints: 0,
          positions: structuredClone(cat.defaultPositions),
          activePolicies: [],
          strategicGoals: [],
          delegatedTasks: [],
          projects: [],
          relations: {},
          history: [
            {
              id: this.nextOrgId(state, 'ohist'),
              tick: state.tick,
              ageYears: Math.floor(state.character.ageMonths / 12),
              category: 'FOUNDING',
              titleThai: `เชื่อมต่อกิจการ "${biz.name}" เข้าระบบองค์กร`,
              detailThai: `สัดส่วนถือหุ้น ${biz.playerOwnershipPct}% · พนักงาน ${biz.employees} คน`,
              actorIds: ['player'],
            },
          ],
          missionsSucceededTotal: 0,
          missionsFailedTotal: 0,
          lastMonthMissionsSucceeded: 0,
          lastMonthMissionsFailed: 0,
          consecutiveDeficitMonths: 0,
          consecutiveGrowthMonths: 0,
          simulationTier: 'HIGH',
          backgroundMemberHeadcount: Math.max(1, biz.employees),
          lastSimulatedTick: state.tick,
          ownershipShares: { player: biz.playerOwnershipPct },
          activeCrisis: null,
        };
        state.organizations![orgId] = org;

        if (!this.getMembership(state, orgId, 'player')) {
          this.createPlayerMembershipRecord(state, org, leaderPos, biz.playerOwnershipPct);
        }
      } else {
        // Keep treasury & operational stats aligned with Phase 6 Business Record (Single Source of Truth!)
        existing.treasury = Math.max(0, Math.round(biz.cash));
        existing.level = biz.businessLevel;
        existing.reputation = biz.reputation;
        existing.monthlyBaseRevenue = Math.round(biz.monthlyRevenue);
        existing.monthlyUpkeepCost = Math.round(biz.monthlyOperatingCosts);
        existing.backgroundMemberHeadcount = Math.max(1, biz.employees);
        existing.ownershipShares.player = biz.playerOwnershipPct;
      }
    }
  }

  private static syncInterOrgRelationsAndCityMetrics(state: GameState): void {
    const orgs = Object.values(state.organizations || {}).filter((o) => o.lifecycleStatus !== 'DISSOLVED');
    // Seed baseline relations between active orgs if missing
    for (const org of orgs) {
      for (const other of orgs) {
        if (org.organizationId === other.organizationId) continue;
        if (!org.relations[other.organizationId]) {
          const sameFamily =
            ORGANIZATION_TYPE_CATALOG[org.orgType]?.family ===
            ORGANIZATION_TYPE_CATALOG[other.orgType]?.family;
          const isRegulator =
            other.orgType === 'hunter_association' ||
            other.orgType === 'adventurer_association' ||
            other.orgType === 'government_agency' ||
            other.orgType === 'kingdom_realm';
          const relType: OrganizationRelation['relationType'] = isRegulator
            ? 'REGULATOR'
            : sameFamily
            ? 'RIVAL'
            : 'NEUTRAL';
          org.relations[other.organizationId] = {
            targetOrgId: other.organizationId,
            targetOrgName: other.name,
            relationType: relType,
            trustScore: isRegulator ? 20 : sameFamily ? -10 : 5,
            activeAgreements: [],
            lastUpdatedTick: state.tick,
          };
        }
      }
    }

    // Sync City Governance Metrics with existing World Regions
    for (const reg of state.world.regions || []) {
      const localOrgs = orgs.filter((o) => o.regionId === reg.id || o.regionName === reg.name);
      const govOrg =
        localOrgs.find((o) => ORGANIZATION_TYPE_CATALOG[o.orgType]?.family === 'CITY_KINGDOM') ||
        orgs.find((o) => ORGANIZATION_TYPE_CATALOG[o.orgType]?.family === 'CITY_KINGDOM');

      const existing = state.cityGovernanceByRegionId![reg.id];
      if (!existing) {
        state.cityGovernanceByRegionId![reg.id] = {
          regionId: reg.id,
          regionName: reg.name,
          governingOrgId: govOrg?.organizationId || '',
          population: reg.population,
          economy: reg.economy,
          publicWelfare: Math.round((reg.stability + reg.economy) / 2),
          infrastructure: Math.round((reg.economy + 60) / 2),
          security: Math.max(15, 100 - (reg.threatLevel || 30)),
          publicConfidence: reg.stability,
          education: Math.round((reg.economy + 55) / 2),
          treasury: govOrg?.treasury || 5000,
          activeProjectIds: (govOrg?.projects || []).filter((p) => p.status === 'IN_PROGRESS').map((p) => p.projectId),
          localOrganizationIds: localOrgs.map((o) => o.organizationId),
        };
      } else {
        existing.population = reg.population;
        existing.economy = reg.economy;
        existing.governingOrgId = govOrg?.organizationId || existing.governingOrgId;
        existing.treasury = govOrg?.treasury ?? existing.treasury;
        existing.localOrganizationIds = localOrgs.map((o) => o.organizationId);
        existing.activeProjectIds = (govOrg?.projects || [])
          .filter((p) => p.status === 'IN_PROGRESS')
          .map((p) => p.projectId);
      }
    }
  }

  private static refreshSimulationTiersAndGoals(state: GameState): void {
    const playerOrgIds = new Set(
      (state.organizationMemberships || [])
        .filter((m) => m.isPlayer && m.status === 'ACTIVE')
        .map((m) => m.organizationId)
    );

    if (!state.playerPrimaryOrganizationId || !playerOrgIds.has(state.playerPrimaryOrganizationId)) {
      const firstPlayerOrg = Array.from(playerOrgIds)[0] || null;
      state.playerPrimaryOrganizationId = firstPlayerOrg;
    }

    for (const org of Object.values(state.organizations || {})) {
      org.simulationTier = playerOrgIds.has(org.organizationId) ? 'HIGH' : 'BACKGROUND';
      this.syncStrategicGoalsForOrg(state, org);
    }

    // Update Political Legitimacy Profile (Section 29: separates Personal Fame, Institutional Authority, Legitimacy, Public Confidence)
    const primaryMem = state.playerPrimaryOrganizationId
      ? this.getMembership(state, state.playerPrimaryOrganizationId, 'player')
      : undefined;
    const primaryOrg = state.playerPrimaryOrganizationId
      ? state.organizations?.[state.playerPrimaryOrganizationId]
      : undefined;

    if (state.politicalLegitimacy) {
      state.politicalLegitimacy.personalFame = this.clamp(state.character.stats.fame || 0, 0, 100);
      state.politicalLegitimacy.institutionalAuthority = primaryMem
        ? this.clamp(primaryMem.tierLevel * 12 + primaryMem.permissions.length * 2, 0, 100)
        : 0;
      if (primaryOrg) {
        state.politicalLegitimacy.publicConfidence = primaryOrg.publicConfidence;
        state.politicalLegitimacy.legitimacy = this.clamp(
          Math.round(primaryOrg.legitimacy * 0.65 + (primaryMem?.performanceScore || 50) * 0.35),
          0,
          100
        );
      }
    }
  }

  // =====================================================
  // MEMBERSHIP & AUTHORITY QUERIES (SECTIONS 7, 8, 9)
  // =====================================================
  public static getActiveMembers(state: GameState, orgId: string): OrganizationMembership[] {
    return (state.organizationMemberships || []).filter(
      (m) => m.organizationId === orgId && m.status === 'ACTIVE'
    );
  }

  public static getMembership(
    state: GameState,
    orgId: string,
    actorId: string
  ): OrganizationMembership | undefined {
    return (state.organizationMemberships || []).find(
      (m) => m.organizationId === orgId && m.actorId === actorId && m.status === 'ACTIVE'
    );
  }

  public static getPlayerActiveMemberships(state: GameState): OrganizationMembership[] {
    return (state.organizationMemberships || []).filter((m) => m.isPlayer && m.status === 'ACTIVE');
  }

  public static getVisibleOrganizations(state: GameState): OrganizationInstance[] {
    this.ensurePhase93State(state);
    const isHunterPreGate = state.character.world === 'hunter' && !state.world.firstGateOpened;
    return Object.values(state.organizations || {}).filter((org) => {
      if (org.world !== state.character.world) return false;
      const cat = ORGANIZATION_TYPE_CATALOG[org.orgType];
      if (isHunterPreGate && cat?.requiresFirstGate) return false;
      return true;
    });
  }

  /**
   * Section 8: Authoritative Permission & Governance Check.
   * Validates that actorId is an ACTIVE member of orgId AND holds the requested permission.
   */
  public static hasAuthority(
    state: GameState,
    orgId: string,
    actorId: string,
    permission: OrganizationAuthorityPermission
  ): { allowed: boolean; reasonThai?: string; membership?: OrganizationMembership } {
    const org = state.organizations?.[orgId];
    if (!org) {
      return { allowed: false, reasonThai: 'ไม่พบองค์กรที่ระบุในระบบ' };
    }
    if (org.lifecycleStatus === 'DISSOLVED') {
      return { allowed: false, reasonThai: 'องค์กรนี้ยุติการดำเนินงานแล้ว' };
    }
    const mem = this.getMembership(state, orgId, actorId);
    if (!mem) {
      return { allowed: false, reasonThai: 'คุณไม่ได้เป็นสมาชิกขององค์กรนี้ จึงไม่มีสิทธิ์ดำเนินการ' };
    }
    if (!mem.permissions.includes(permission)) {
      return {
        allowed: false,
        reasonThai: `ตำแหน่ง "${mem.positionTitleThai}" ไม่มีสิทธิ์ "${PERMISSION_LABELS_TH[permission]}"`,
        membership: mem,
      };
    }

    // Governance constraints (Section 15): minority shareholder cannot dissolve or drain company alone
    if (permission === 'DISSOLVE_ORG' && org.governanceModel === 'SHAREHOLDER_LED') {
      const share = org.ownershipShares[actorId] || mem.ownershipSharePct || 0;
      if (share < 51) {
        return {
          allowed: false,
          reasonThai: `ผู้ถือหุ้นสัดส่วน ${share}% ไม่สามารถยุบหรือยึดทรัพย์สินองค์กรได้โดยลำพัง (ต้องถือหุ้นเกิน 50%)`,
          membership: mem,
        };
      }
    }

    return { allowed: true, membership: mem };
  }

  public static hasAnyPlayerAuthority(
    state: GameState,
    permission: OrganizationAuthorityPermission
  ): boolean {
    const memberships = this.getPlayerActiveMemberships(state);
    return memberships.some((m) => this.hasAuthority(state, m.organizationId, 'player', permission).allowed);
  }

  public static createMembershipRecord(
    state: GameState,
    org: OrganizationInstance,
    npc: NPCEntity,
    pos: OrganizationPositionDef,
    ownershipSharePct: number
  ): OrganizationMembership {
    const mem: OrganizationMembership = {
      membershipId: this.nextOrgId(state, 'omem'),
      organizationId: org.organizationId,
      actorId: npc.id,
      actorName: npc.name,
      isPlayer: false,
      positionId: pos.positionId,
      positionTitleThai: pos.titleThai,
      tierLevel: pos.tierLevel,
      isExecutive: pos.isExecutive,
      isLeader: pos.isLeader,
      permissions: [...pos.permissions],
      monthlySalary: pos.baseSalary,
      ownershipSharePct,
      joinedAtTick: state.tick,
      lastPromotedTick: state.tick,
      lastSalaryPaidTick: state.tick,
      performanceScore: this.clamp(55 + Math.round((npc.stats.int + npc.stats.power) / 6), 40, 92),
      missionsCompleted: 0,
      assignedProjectId: null,
      assignedMissionId: null,
      status: 'ACTIVE',
      attitude: {
        personalRelationship: npc.affection,
        trustInLeader: this.clamp(55 + Math.round(npc.trust * 0.3), 25, 95),
        organizationLoyalty: 65,
        jobSatisfaction: 68,
        workloadPct: 50,
        lastReviewTick: state.tick,
        grievances: [],
      },
      isDisciple: pos.positionId === 'pos_acad_disciple',
      discipleProgressPct: pos.positionId === 'pos_acad_disciple' ? 0 : undefined,
    };
    state.organizationMemberships!.push(mem);
    if (org.linkedFactionId) {
      npc.factionId = org.linkedFactionId;
    }
    return mem;
  }

  private static createPlayerMembershipRecord(
    state: GameState,
    org: OrganizationInstance,
    pos: OrganizationPositionDef,
    ownershipSharePct: number
  ): OrganizationMembership {
    const mem: OrganizationMembership = {
      membershipId: this.nextOrgId(state, 'omem'),
      organizationId: org.organizationId,
      actorId: 'player',
      actorName: state.character.name,
      isPlayer: true,
      positionId: pos.positionId,
      positionTitleThai: pos.titleThai,
      tierLevel: pos.tierLevel,
      isExecutive: pos.isExecutive,
      isLeader: pos.isLeader,
      permissions: [...pos.permissions],
      monthlySalary: pos.baseSalary,
      ownershipSharePct,
      joinedAtTick: state.tick,
      lastPromotedTick: state.tick,
      lastSalaryPaidTick: state.tick,
      performanceScore: 60,
      missionsCompleted: 0,
      assignedProjectId: null,
      assignedMissionId: null,
      status: 'ACTIVE',
      attitude: {
        personalRelationship: 100,
        trustInLeader: 100,
        organizationLoyalty: 80,
        jobSatisfaction: 75,
        workloadPct: 50,
        lastReviewTick: state.tick,
        grievances: [],
      },
    };
    state.organizationMemberships!.push(mem);
    state.playerPrimaryOrganizationId = org.organizationId;
    if (org.linkedFactionId) {
      state.character.factionId = org.linkedFactionId;
      state.character.factionRole = pos.titleThai;
    }
    if (ORGANIZATION_TYPE_CATALOG[org.orgType]?.family === 'GUILD_RAID') {
      state.character.isGuildMember = true;
    }
    org.simulationTier = 'HIGH';
    return mem;
  }

  // =====================================================
  // SECTION 9: APPLY / JOIN / LEAVE ORGANIZATION
  // =====================================================
  public static applyToOrganization(state: GameState, orgId: string): OrgActionResult<OrganizationMembership> {
    this.ensurePhase93State(state);
    const org = state.organizations?.[orgId];
    if (!org) return { success: false, message: 'ไม่พบองค์กรที่ต้องการสมัคร' };
    if (org.lifecycleStatus === 'DISSOLVED') {
      return { success: false, message: 'องค์กรนี้ยุติการดำเนินงานแล้ว ไม่เปิดรับสมัคร' };
    }
    const cat = ORGANIZATION_TYPE_CATALOG[org.orgType];
    if (state.character.world === 'hunter' && cat?.requiresFirstGate && !state.world.firstGateOpened) {
      return { success: false, message: 'องค์กรสายฮันเตอร์ยังไม่ถือกำเนิดก่อนเหตุการณ์เกตแห่งแรก' };
    }
    if (this.getMembership(state, orgId, 'player')) {
      return { success: false, message: `คุณเป็นสมาชิกของ "${org.name}" อยู่แล้ว` };
    }

    const ageYears = Math.floor(state.character.ageMonths / 12);
    const entryPos = [...org.positions].sort((a, b) => a.tierLevel - b.tierLevel)[0];
    if (!entryPos) {
      return { success: false, message: 'องค์กรนี้ยังไม่มีตำแหน่งเปิดรับสมัคร' };
    }

    const minAge = Math.max(15, entryPos.requirements.minAgeYears);
    if (ageYears < minAge) {
      return {
        success: false,
        message: `ต้องมีอายุอย่างน้อย ${minAge} ปี จึงจะสมัครเข้าร่วม "${org.name}" ได้ (ปัจจุบัน ${ageYears} ปี)`,
      };
    }

    if (entryPos.requirements.minInt && state.character.stats.int < entryPos.requirements.minInt) {
      return {
        success: false,
        message: `สติปัญญา (INT) ยังไม่ถึงเกณฑ์ขั้นต่ำ ${entryPos.requirements.minInt} ของตำแหน่ง ${entryPos.titleThai}`,
      };
    }
    if (entryPos.requirements.minPower && this.getPlayerPowerScore(state) < entryPos.requirements.minPower) {
      return {
        success: false,
        message: `พลัง (POWER) ยังไม่ถึงเกณฑ์ขั้นต่ำ ${entryPos.requirements.minPower}`,
      };
    }

    // Check slot capacity
    const currentInSlot = this.getActiveMembers(state, orgId).filter((m) => m.positionId === entryPos.positionId).length;
    if (currentInSlot >= entryPos.maxSlots) {
      return { success: false, message: `ตำแหน่ง "${entryPos.titleThai}" เต็มจำนวนแล้วในขณะนี้` };
    }

    const mem = this.createPlayerMembershipRecord(state, org, entryPos, 0);
    this.addOrgHistory(state, org, {
      category: 'RECRUITMENT',
      titleThai: `${state.character.name} เข้าร่วม "${org.name}"`,
      detailThai: `บรรจุในตำแหน่ง ${entryPos.titleThai} · ค่าตอบแทนพื้นฐาน ${entryPos.baseSalary} เหรียญ/เดือน`,
      actorIds: ['player'],
    });
    this.refreshSimulationTiersAndGoals(state);
    return {
      success: true,
      message: `สมัครเข้าร่วม "${org.name}" สำเร็จในตำแหน่ง "${entryPos.titleThai}"!`,
      data: mem,
    };
  }

  public static leaveOrganization(state: GameState, orgId: string): OrgActionResult {
    this.ensurePhase93State(state);
    const org = state.organizations?.[orgId];
    const mem = this.getMembership(state, orgId, 'player');
    if (!org || !mem) {
      return { success: false, message: 'คุณไม่ได้เป็นสมาชิกขององค์กรนี้' };
    }

    mem.status = 'RESIGNED';
    mem.assignedMissionId = null;
    mem.assignedProjectId = null;

    this.addOrgHistory(state, org, {
      category: 'SUCCESSION',
      titleThai: `${state.character.name} ลาออกจากตำแหน่ง ${mem.positionTitleThai}`,
      detailThai: `สิ้นสุดสถานะสมาชิกภาพใน "${org.name}" อย่างเป็นทางการ`,
      actorIds: ['player'],
    });

    if (org.leaderActorId === 'player') {
      this.handleLeaderSuccession(state, org, 'ผู้นำคนเดิมลาออกจากตำแหน่ง');
    }

    if (state.playerPrimaryOrganizationId === orgId) {
      const other = this.getPlayerActiveMemberships(state)[0];
      state.playerPrimaryOrganizationId = other?.organizationId || null;
    }
    this.refreshSimulationTiersAndGoals(state);
    return { success: true, message: `ลาออกจาก "${org.name}" เรียบร้อยแล้ว` };
  }

  // =====================================================
  // SECTION 10: MULTI-STEP ORGANIZATION FOUNDING THREAD
  // =====================================================
  public static startFoundingThread(
    state: GameState,
    params: {
      orgType: OrganizationType;
      proposedName: string;
      governanceModel?: OrganizationGovernanceModel;
      regionId?: string;
    }
  ): OrgActionResult<OrganizationFoundingThread> {
    this.ensurePhase93State(state);
    const cat = ORGANIZATION_TYPE_CATALOG[params.orgType];
    if (!cat) return { success: false, message: 'ไม่พบประเภทองค์กรที่ระบุ' };
    if (cat.world !== state.character.world) {
      return { success: false, message: 'ประเภทองค์กรนี้ไม่สอดคล้องกับโลกปัจจุบัน' };
    }
    if (!cat.playerCanFound) {
      return { success: false, message: `"${cat.nameThai}" เป็นสถาบันระดับโลก ไม่สามารถก่อตั้งเองโดยตรงได้` };
    }
    if (state.character.world === 'hunter' && cat.requiresFirstGate && !state.world.firstGateOpened) {
      return { success: false, message: 'ไม่สามารถก่อตั้งกิลด์หรือองค์กรสายฮันเตอร์ก่อนเหตุการณ์เกตแห่งแรกได้' };
    }

    const ageYears = Math.floor(state.character.ageMonths / 12);
    const req = cat.foundingRequirements;
    if (ageYears < req.minAgeYears) {
      return {
        success: false,
        message: `ต้องมีอายุอย่างน้อย ${req.minAgeYears} ปี จึงจะเริ่มก่อตั้ง "${cat.nameThai}" ได้ (ปัจจุบัน ${ageYears} ปี)`,
      };
    }
    if (req.requiresAwakened && !state.character.awakened) {
      return { success: false, message: `การก่อตั้ง "${cat.nameThai}" จำเป็นต้องเป็นผู้ตื่นพลัง` };
    }
    if (req.minInt && state.character.stats.int < req.minInt) {
      return { success: false, message: `สติปัญญา (INT) ต้องอย่างน้อย ${req.minInt} เพื่อวางแผนก่อตั้ง "${cat.nameThai}"` };
    }
    if (req.minMana && state.character.stats.mana < req.minMana) {
      return { success: false, message: `พลังมานา (MANA) ต้องอย่างน้อย ${req.minMana} เพื่อก่อตั้ง "${cat.nameThai}"` };
    }
    if (req.minFame && state.character.stats.fame < req.minFame) {
      return { success: false, message: `ชื่อเสียง (FAME) ต้องอย่างน้อย ${req.minFame} เพื่อรับรองการก่อตั้ง` };
    }

    const cleanName = params.proposedName.trim();
    if (cleanName.length < 2) {
      return { success: false, message: 'กรุณาระบุชื่อองค์กรภาษาไทยหรือชื่อเฉพาะอย่างน้อย 2 ตัวอักษร' };
    }
    if (Object.values(state.organizations || {}).some((o) => o.name === cleanName && o.lifecycleStatus !== 'DISSOLVED')) {
      return { success: false, message: `มีองค์กรชื่อ "${cleanName}" อยู่ในระบบแล้ว` };
    }

    const region =
      state.world.regions?.find((r) => r.id === params.regionId) || state.world.regions?.[0];

    const thread: OrganizationFoundingThread = {
      threadId: this.nextOrgId(state, 'fthread'),
      world: state.character.world,
      orgType: params.orgType,
      proposedName: cleanName,
      regionId: region?.id || 'reg_default',
      regionName: region?.name || state.world.primaryCityName,
      founderActorId: 'player',
      governanceModel: params.governanceModel || cat.defaultGovernance,
      stage: 'PLANNING',
      startedAtTick: state.tick,
      requiredCapital: req.minCapital,
      committedCapital: 0,
      requiredCofounders: req.minCofounders,
      cofounderNpcIds: [],
      premisesSecured: false,
      premisesCost: req.premisesCost,
      licenseApproved: false,
      licenseFee: req.licenseFee,
      notes: [`เริ่มวางแผนก่อตั้ง "${cleanName}" (${cat.nameThai}) ที่ ${region?.name || state.world.primaryCityName}`],
    };

    state.organizationFoundingThreads!.unshift(thread);
    return {
      success: true,
      message: `เริ่มโครงการก่อตั้ง "${cleanName}" แล้ว (ขั้นที่ 1/5: วางแผนและรวบรวมผู้ร่วมก่อตั้ง)`,
      data: thread,
    };
  }

  public static advanceFoundingThread(
    state: GameState,
    threadId: string,
    payload?: { cofounderNpcIds?: string[] }
  ): OrgActionResult<{ thread: OrganizationFoundingThread; createdOrg?: OrganizationInstance }> {
    this.ensurePhase93State(state);
    const thread = state.organizationFoundingThreads?.find((t) => t.threadId === threadId);
    if (!thread) return { success: false, message: 'ไม่พบแผนการก่อตั้งองค์กรที่ระบุ' };
    if (thread.stage === 'ESTABLISHED' || thread.stage === 'CANCELLED') {
      return { success: false, message: 'แผนการก่อตั้งนี้เสร็จสิ้นหรือถูกยกเลิกแล้ว' };
    }

    const cat = ORGANIZATION_TYPE_CATALOG[thread.orgType];
    const ageYears = Math.floor(state.character.ageMonths / 12);
    if (ageYears < cat.foundingRequirements.minAgeYears) {
      return { success: false, message: `อายุยังไม่ถึงเกณฑ์ขั้นต่ำ (${cat.foundingRequirements.minAgeYears} ปี)` };
    }
    if (state.character.world === 'hunter' && cat.requiresFirstGate && !state.world.firstGateOpened) {
      return { success: false, message: 'ยังไม่ถึงยุคสมัยเกต ไม่สามารถดำเนินการต่อได้' };
    }

    const personalCash = this.getPersonalCash(state);

    if (thread.stage === 'PLANNING') {
      thread.stage = 'COFOUNDERS';
      thread.notes.push('ยืนยันแผนโครงสร้างและรูปแบบการปกครองแล้ว เข้าสู่ขั้นรวบรวมผู้ร่วมก่อตั้ง');
      return { success: true, message: 'ผ่านขั้นวางแผนแล้ว! กรุณารวบรวมสมาชิกผู้ร่วมก่อตั้ง', data: { thread } };
    }

    if (thread.stage === 'COFOUNDERS') {
      const requestedIds = payload?.cofounderNpcIds || [];
      let chosenNpcs: NPCEntity[] = [];
      if (requestedIds.length > 0) {
        chosenNpcs = requestedIds
          .map((id) => state.npcs.find((n) => n.id === id && n.alive && n.ageMonths >= 216))
          .filter((n): n is NPCEntity => Boolean(n));
      } else {
        // Automatically select willing adult known NPCs with solid relationship
        chosenNpcs = state.npcs
          .filter(
            (n) =>
              n.alive &&
              n.ageMonths >= 216 &&
              n.affection >= 20 &&
              !Object.values(state.organizations || {}).some((o) => o.leaderActorId === n.id)
          )
          .sort((a, b) => b.affection + b.trust - (a.affection + a.trust))
          .slice(0, thread.requiredCofounders);
      }

      // Deduplicate IDs
      const uniqueIds = Array.from(new Set(chosenNpcs.map((n) => n.id)));
      if (uniqueIds.length < thread.requiredCofounders) {
        return {
          success: false,
          message: `ต้องการผู้ร่วมก่อตั้งที่โตเต็มวัยและมีสัมพันธ์ดีอย่างน้อย ${thread.requiredCofounders} คน (พบพร้อมร่วม ${uniqueIds.length} คน)`,
        };
      }

      thread.cofounderNpcIds = uniqueIds;
      thread.stage = 'CAPITAL';
      const names = uniqueIds
        .map((id) => state.npcs.find((n) => n.id === id)?.name || id)
        .join(', ');
      thread.notes.push(`ยืนยันผู้ร่วมก่อตั้ง ${uniqueIds.length} คน: ${names}`);
      return {
        success: true,
        message: `ยืนยันผู้ร่วมก่อตั้งครบ ${uniqueIds.length} คนแล้ว! ขั้นต่อไป: วางเงินทุนตั้งต้น ${thread.requiredCapital.toLocaleString()} เหรียญ`,
        data: { thread },
      };
    }

    if (thread.stage === 'CAPITAL') {
      if (personalCash < thread.requiredCapital) {
        return {
          success: false,
          message: `เงินส่วนตัวไม่พอสำหรับทุนตั้งต้น (ต้องการ ${thread.requiredCapital.toLocaleString()} / มี ${personalCash.toLocaleString()} เหรียญ)`,
        };
      }
      this.adjustPersonalCash(
        state,
        -thread.requiredCapital,
        'organization_capital',
        `วางเงินทุนจดทะเบียนก่อตั้งองค์กร "${thread.proposedName}"`
      );
      thread.committedCapital = thread.requiredCapital;
      thread.stage = 'PREMISES';
      thread.notes.push(`โอนทุนตั้งต้น ${thread.requiredCapital.toLocaleString()} เหรียญเข้ากองทุนรอจัดตั้ง`);
      return {
        success: true,
        message: `วางเงินทุนตั้งต้นเรียบร้อย! ขั้นต่อไป: จัดหาสถานที่ทำการ (${thread.premisesCost.toLocaleString()} เหรียญ)`,
        data: { thread },
      };
    }

    if (thread.stage === 'PREMISES') {
      if (personalCash < thread.premisesCost) {
        return {
          success: false,
          message: `เงินส่วนตัวไม่พอสำหรับจัดหาสถานที่ทำการ (ต้องการ ${thread.premisesCost.toLocaleString()} / มี ${personalCash.toLocaleString()} เหรียญ)`,
        };
      }
      this.adjustPersonalCash(
        state,
        -thread.premisesCost,
        'organization_premises',
        `เช่าและตกแต่งสถานที่ทำการของ "${thread.proposedName}"`
      );
      thread.premisesSecured = true;
      thread.stage = 'APPROVAL';
      thread.notes.push(`จัดหาสถานที่ทำการใน ${thread.regionName} สำเร็จ`);
      return {
        success: true,
        message: `จัดหาสถานที่ทำการเรียบร้อย! ขั้นสุดท้าย: ยื่นขอรับรองใบอนุญาต (${thread.licenseFee.toLocaleString()} เหรียญ)`,
        data: { thread },
      };
    }

    if (thread.stage === 'APPROVAL') {
      if (personalCash < thread.licenseFee) {
        return {
          success: false,
          message: `เงินส่วนตัวไม่พอสำหรับค่าธรรมเนียมใบอนุญาต (ต้องการ ${thread.licenseFee.toLocaleString()} / มี ${personalCash.toLocaleString()} เหรียญ)`,
        };
      }
      this.adjustPersonalCash(
        state,
        -thread.licenseFee,
        'organization_license',
        `ค่าธรรมเนียมจดทะเบียนและใบอนุญาตก่อตั้ง "${thread.proposedName}"`
      );
      thread.licenseApproved = true;

      // Instantiate the real OrganizationInstance & sync with World Factions!
      const createdOrg = this.finalizeFoundedOrganization(state, thread);
      thread.stage = 'ESTABLISHED';
      thread.createdOrganizationId = createdOrg.organizationId;
      thread.notes.push(`ได้รับใบอนุญาตและเปิดทำการ "${createdOrg.name}" อย่างเป็นทางการ (ID: ${createdOrg.organizationId})`);
      return {
        success: true,
        message: `ก่อตั้ง "${createdOrg.name}" สำเร็จอย่างเป็นทางการ! เงินคลังองค์กรเริ่มต้น ${createdOrg.treasury.toLocaleString()} เหรียญ`,
        data: { thread, createdOrg },
      };
    }

    return { success: false, message: 'สถานะการก่อตั้งไม่ถูกต้อง' };
  }

  private static finalizeFoundedOrganization(
    state: GameState,
    thread: OrganizationFoundingThread
  ): OrganizationInstance {
    const cat = ORGANIZATION_TYPE_CATALOG[thread.orgType];
    const orgId = this.nextOrgId(state, 'org');
    const facId = `fac_${orgId}`;

    const leaderPos =
      cat.defaultPositions.find((p) => p.isLeader) ||
      cat.defaultPositions[cat.defaultPositions.length - 1];
    const cofounderPos =
      cat.defaultPositions.find((p) => p.tierLevel === 5 || p.tierLevel === 4) ||
      cat.defaultPositions[0];

    const org: OrganizationInstance = {
      organizationId: orgId,
      linkedFactionId: facId,
      world: thread.world,
      orgType: thread.orgType,
      name: thread.proposedName,
      shortDescThai: `${cat.nameThai} ก่อตั้งโดย ${state.character.name} ณ ${thread.regionName}`,
      regionId: thread.regionId,
      regionName: thread.regionName,
      foundedTick: state.tick,
      founderActorId: 'player',
      founderName: state.character.name,
      leaderActorId: 'player',
      leaderName: state.character.name,
      governanceModel: thread.governanceModel,
      lifecycleStatus: 'ACTIVE',
      level: 1,
      reputation: this.clamp(18 + Math.round(state.character.stats.fame * 0.3), 15, 55),
      publicConfidence: 55,
      legitimacy: 72,
      treasury: 0, // Populated via unique CAPITAL_INJECTION transaction below!
      reservedFunds: 0,
      debtBalance: 0,
      monthlyBaseRevenue: Math.round(cat.baseMonthlyRevenue * 0.72),
      monthlyUpkeepCost: Math.round(cat.baseMonthlyUpkeep * 0.75),
      lastMonthRevenue: 0,
      lastMonthExpenses: 0,
      budgetAllocation: { ...DEFAULT_BUDGET_ALLOCATION },
      operatingCapacity: 42,
      financialHealth: 85,
      memberRetention: 85,
      researchCapacity: cat.family === 'MAGIC_ACADEMY' || cat.family === 'CIVIC_RESEARCH' ? 45 : 22,
      researchPoints: 0,
      positions: structuredClone(cat.defaultPositions),
      activePolicies: [],
      strategicGoals: [],
      delegatedTasks: [],
      projects: [],
      relations: {},
      history: [],
      missionsSucceededTotal: 0,
      missionsFailedTotal: 0,
      lastMonthMissionsSucceeded: 0,
      lastMonthMissionsFailed: 0,
      consecutiveDeficitMonths: 0,
      consecutiveGrowthMonths: 0,
      simulationTier: 'HIGH',
      backgroundMemberHeadcount: 1 + thread.cofounderNpcIds.length,
      lastSimulatedTick: state.tick,
      ownershipShares: { player: thread.cofounderNpcIds.length > 0 ? 70 : 100 },
      activeCrisis: null,
    };

    state.organizations![orgId] = org;

    // Deposit committed capital into Organization Treasury via unique transaction
    this.recordOrgTransaction(state, org, {
      transactionId: `otx_founding_${orgId}`,
      type: 'CAPITAL_INJECTION',
      category: 'initial_capital',
      amount: thread.committedCapital,
      actorId: 'player',
      noteThai: `เงินทุนจดทะเบียนก่อตั้งองค์กรจาก ${state.character.name}`,
    });

    // Add player as Leader
    const playerShare = thread.cofounderNpcIds.length > 0 ? 70 : 100;
    this.createPlayerMembershipRecord(state, org, leaderPos, playerShare);

    // Add real Cofounder NPCs with stable IDs
    const shareEach =
      thread.cofounderNpcIds.length > 0 ? Math.floor(30 / thread.cofounderNpcIds.length) : 0;
    for (const npcId of thread.cofounderNpcIds) {
      const npc = state.npcs.find((n) => n.id === npcId && n.alive);
      if (npc && !this.getMembership(state, orgId, npc.id)) {
        this.createMembershipRecord(state, org, npc, cofounderPos, shareEach);
        if (shareEach > 0) org.ownershipShares[npc.id] = shareEach;
      }
    }

    // Sync into World Factions so WorldSimulationEngine & World News recognize it!
    const facType: FactionState['type'] =
      cat.family === 'MAGIC_ACADEMY'
        ? 'magic_order'
        : cat.family === 'COMMERCE_CORP'
        ? 'corporation'
        : cat.family === 'CITY_KINGDOM'
        ? 'kingdom'
        : 'guild';

    state.world.factions.push({
      id: facId,
      name: org.name,
      type: facType,
      world: org.world,
      influence: org.reputation,
      wealth: 45,
      stability: 70,
      playerReputation: 90,
      leaderName: state.character.name,
      leaderNpcId: 'player',
      treasury: org.treasury,
      militaryStrength: org.operatingCapacity,
      guildLevel: org.level,
      membersCount: this.getActiveMembers(state, orgId).length,
      territory: [org.regionName],
      status: 'thriving',
      history: [`ปีที่ ${Math.floor(state.character.ageMonths / 12)}: ก่อตั้งโดย ${state.character.name}`],
    });

    this.addOrgHistory(state, org, {
      category: 'FOUNDING',
      titleThai: `ก่อตั้ง "${org.name}" อย่างเป็นทางการ`,
      detailThai: `ผู้ก่อตั้ง: ${state.character.name} · ผู้ร่วมก่อตั้ง ${thread.cofounderNpcIds.length} คน · ทุนตั้งต้น ${thread.committedCapital.toLocaleString()} เหรียญ`,
      actorIds: ['player', ...thread.cofounderNpcIds],
    });

    // Record in player achievements & Life Log
    state.character.achievements.push(
      `ก่อตั้งองค์กร "${org.name}" (${cat.nameThai}) ตอนอายุ ${Math.floor(state.character.ageMonths / 12)} ปี`
    );
    state.lifeLog.unshift({
      id: `log_org_found_${state.tick}_${orgId}`,
      tick: state.tick,
      ageYears: Math.floor(state.character.ageMonths / 12),
      ageMonths: state.character.ageMonths % 12,
      category: 'milestone',
      eventTypeTag: 'การก่อตั้งองค์กร',
      title: `ก่อตั้งองค์กรใหม่: ${org.name}`,
      detail: `${state.character.name} ก่อตั้ง "${org.name}" (${cat.nameThai}) ณ ${org.regionName} ด้วยเงินทุน ${thread.committedCapital.toLocaleString()} เหรียญ และผู้ร่วมก่อตั้ง ${thread.cofounderNpcIds.length} คน`,
      outcomeText: `เปิดทำการ "${org.name}" อย่างเป็นทางการ`,
      impactList: [`องค์กรใหม่: ${org.name}`, `คลังองค์กร: ${org.treasury.toLocaleString()} เหรียญ`],
      isMajor: true,
    });

    this.syncInterOrgRelationsAndCityMetrics(state);
    this.refreshSimulationTiersAndGoals(state);
    return org;
  }

  // =====================================================
  // SECTION 11: REALISTIC NPC RECRUITMENT (ACCEPT / NEGOTIATE / REJECT)
  // =====================================================
  public static evaluateNpcRecruitment(
    state: GameState,
    orgId: string,
    npcId: string,
    offeredSalary?: number
  ): RecruitmentEvaluation {
    const org = state.organizations?.[orgId];
    const npc = state.npcs.find((n) => n.id === npcId && n.alive);
    if (!org || !npc) {
      return {
        decision: 'REJECTED',
        acceptanceScore: 0,
        requestedSalary: 0,
        reasonThai: 'ไม่พบข้อมูลองค์กรหรือบุคคลที่ต้องการรับสมัคร',
      };
    }

    const npcAgeYears = Math.floor(npc.ageMonths / 12);
    if (npcAgeYears < 16) {
      return {
        decision: 'REJECTED',
        acceptanceScore: 0,
        requestedSalary: 0,
        reasonThai: `${npc.name} ยังอยู่ในวัยเยาว์ (${npcAgeYears} ปี) ไม่สามารถรับเข้าทำงานประจำได้`,
      };
    }

    // Determine realistic salary expectation based on Rank, Power, and INT
    const rankIdx = getRankIndex(npc.rank);
    const expectedSalary = Math.round(
      180 + rankIdx * 165 + npc.stats.power * 3.2 + npc.stats.int * 2.4
    );
    const offer = offeredSalary ?? expectedSalary;

    // Section 11 Strict Rule: Rank S NPCs must NEVER blindly join a tiny Lv.1-2 guild without extraordinary relationship & offer!
    if (rankIdx >= getRankIndex('S') && org.level <= 3) {
      const deepTrustAndOffer =
        npc.affection >= 80 && npc.trust >= 75 && offer >= Math.round(expectedSalary * 1.15);
      if (!deepTrustAndOffer) {
        return {
          decision: 'REJECTED',
          acceptanceScore: 18,
          requestedSalary: Math.round(expectedSalary * 1.3),
          reasonThai: `${npc.name} (Rank ${npc.rank}) ปฏิเสธข้อเสนอ เพราะเห็นว่าองค์กรระดับ ${org.level} ยังเล็กเกินไปและยังไม่มีความไว้วางใจระยะยาวเพียงพอ`,
        };
      }
    }

    // Already leading another active organization?
    const isOtherLeader = Object.values(state.organizations || {}).some(
      (o) => o.organizationId !== orgId && o.lifecycleStatus !== 'DISSOLVED' && o.leaderActorId === npc.id
    );
    if (isOtherLeader) {
      return {
        decision: 'REJECTED',
        acceptanceScore: 5,
        requestedSalary: expectedSalary * 2,
        reasonThai: `${npc.name} กำลังดำรงตำแหน่งผู้นำขององค์กรอื่นอยู่ จึงไม่สามารถย้ายมาร่วมงานได้`,
      };
    }

    const salaryRatio = offer / Math.max(100, expectedSalary);
    const salaryScore = salaryRatio >= 1.15 ? 32 : salaryRatio >= 0.95 ? 20 : salaryRatio >= 0.8 ? 8 : -18;
    const relScore = Math.round(npc.affection * 0.25 + npc.trust * 0.25);
    const orgPrestigeScore = Math.round(org.reputation * 0.22 + org.level * 3);
    const stabilityPenalty = org.lifecycleStatus === 'CRISIS' || org.lifecycleStatus === 'DISTRESSED' ? -22 : 0;

    const totalScore = this.clamp(25 + salaryScore + relScore + orgPrestigeScore + stabilityPenalty, 0, 100);

    if (totalScore >= 64 && salaryRatio >= 0.92) {
      return {
        decision: 'ACCEPTED',
        acceptanceScore: totalScore,
        requestedSalary: offer,
        reasonThai: `${npc.name} พิจารณาความน่าเชื่อถือของ "${org.name}" และค่าตอบแทน ${offer.toLocaleString()} เหรียญ/เดือน แล้วตอบรับเข้าร่วม!`,
      };
    }
    if (totalScore >= 42) {
      const counter = Math.round(expectedSalary * 1.1);
      return {
        decision: 'NEGOTIATE',
        acceptanceScore: totalScore,
        requestedSalary: counter,
        reasonThai: `${npc.name} สนใจเข้าร่วมแต่ขอต่อรองค่าตอบแทนเป็น ${counter.toLocaleString()} เหรียญ/เดือน เพื่อให้คุ้มกับภาระงาน`,
      };
    }

    return {
      decision: 'REJECTED',
      acceptanceScore: totalScore,
      requestedSalary: Math.round(expectedSalary * 1.15),
      reasonThai: `${npc.name} ปฏิเสธข้อเสนอในตอนนี้ เนื่องจากเงื่อนไขค่าตอบแทนหรือความมั่นคงยังไม่ตรงกับเป้าหมายส่วนตัว`,
    };
  }

  public static recruitNpcToOrganization(
    state: GameState,
    orgId: string,
    npcId: string,
    positionId?: string,
    offeredSalary?: number,
    actorId = 'player'
  ): OrgActionResult<RecruitmentEvaluation> {
    this.ensurePhase93State(state);
    const auth = this.hasAuthority(state, orgId, actorId, 'RECRUIT_MEMBER');
    if (!auth.allowed) {
      return { success: false, message: auth.reasonThai || 'ไม่มีสิทธิ์รับสมัครสมาชิก' };
    }

    const org = state.organizations![orgId];
    const npc = state.npcs.find((n) => n.id === npcId && n.alive);
    if (!npc) return { success: false, message: 'ไม่พบ NPC ที่ยังมีชีวิตอยู่' };

    if (this.getMembership(state, orgId, npc.id)) {
      return { success: false, message: `${npc.name} เป็นสมาชิกของ "${org.name}" อยู่แล้ว` };
    }

    const targetPos =
      org.positions.find((p) => p.positionId === positionId && !p.isLeader) ||
      org.positions.find((p) => p.tierLevel === 2) ||
      org.positions[0];
    if (!targetPos) return { success: false, message: 'ไม่พบตำแหน่งที่เปิดรับสมัคร' };

    const activeInPos = this.getActiveMembers(state, orgId).filter(
      (m) => m.positionId === targetPos.positionId
    ).length;
    if (activeInPos >= targetPos.maxSlots) {
      return { success: false, message: `ตำแหน่ง "${targetPos.titleThai}" มีสมาชิกครบจำนวนแล้ว` };
    }

    const evaluation = this.evaluateNpcRecruitment(
      state,
      orgId,
      npc.id,
      offeredSalary ?? targetPos.baseSalary
    );

    if (evaluation.decision !== 'ACCEPTED') {
      return {
        success: false,
        message: evaluation.reasonThai,
        data: evaluation,
      };
    }

    // Verify organization can afford at least 2 months of this salary
    if (this.getAvailableBudget(org) < evaluation.requestedSalary * 2) {
      return {
        success: false,
        message: `งบประมาณคงเหลือขององค์กรไม่พอรองรับเงินเดือน ${evaluation.requestedSalary.toLocaleString()} เหรียญ/เดือน`,
        data: evaluation,
      };
    }

    const mem = this.createMembershipRecord(state, org, npc, targetPos, 0);
    mem.monthlySalary = evaluation.requestedSalary;

    this.addOrgHistory(state, org, {
      category: 'RECRUITMENT',
      titleThai: `รับสมัคร ${npc.name} เข้าสู่ตำแหน่ง ${targetPos.titleThai}`,
      detailThai: `ค่าตอบแทน ${mem.monthlySalary.toLocaleString()} เหรียญ/เดือน · ดำเนินการโดย ${actorId === 'player' ? state.character.name : actorId}`,
      actorIds: [actorId, npc.id],
    });
    this.syncStrategicGoalsForOrg(state, org);

    return {
      success: true,
      message: `${npc.name} ตอบรับเข้าร่วม "${org.name}" ในตำแหน่ง ${targetPos.titleThai} แล้ว!`,
      data: evaluation,
    };
  }

  // =====================================================
  // SECTION 14: PROMOTION & APPOINTMENT (NON-COMBAT & QUALIFICATION CHECK)
  // =====================================================
  public static promoteOrAppointMember(
    state: GameState,
    orgId: string,
    targetActorId: string,
    targetPositionId: string,
    appointerActorId = 'player'
  ): OrgActionResult<OrganizationMembership> {
    this.ensurePhase93State(state);
    const auth = this.hasAuthority(state, orgId, appointerActorId, 'APPOINT_POSITION');
    if (!auth.allowed) {
      return { success: false, message: auth.reasonThai || 'ไม่มีสิทธิ์แต่งตั้งหรือเลื่อนตำแหน่ง' };
    }

    const org = state.organizations![orgId];
    const targetMem = this.getMembership(state, orgId, targetActorId);
    if (!targetMem) {
      return { success: false, message: 'ไม่พบสมาชิกที่ต้องการแต่งตั้งในองค์กรนี้' };
    }
    const newPos = org.positions.find((p) => p.positionId === targetPositionId);
    if (!newPos) {
      return { success: false, message: 'ไม่พบตำแหน่งปลายทางในโครงสร้างองค์กร' };
    }
    if (targetMem.positionId === newPos.positionId) {
      return { success: false, message: `${targetMem.actorName} ดำรงตำแหน่งนี้อยู่แล้ว` };
    }

    // Cannot appoint someone to a tier higher than appointer unless transferring leadership explicitly
    if (auth.membership && newPos.tierLevel >= auth.membership.tierLevel && !auth.membership.isLeader) {
      return {
        success: false,
        message: `ตำแหน่ง "${auth.membership.positionTitleThai}" ไม่สามารถแต่งตั้งบุคคลในระดับเทียบเท่าหรือสูงกว่าตนเองได้`,
      };
    }

    // Check vacant slots
    const occupants = this.getActiveMembers(state, orgId).filter(
      (m) => m.positionId === newPos.positionId && m.actorId !== targetActorId
    );
    if (occupants.length >= newPos.maxSlots) {
      return {
        success: false,
        message: `ตำแหน่ง "${newPos.titleThai}" ไม่มีตำแหน่งว่าง (${occupants.length}/${newPos.maxSlots})`,
      };
    }

    // Validate real qualifications (Section 14: never just months served, check actual INT/Power/Fame/Performance!)
    const candidateStats = targetMem.isPlayer
      ? {
          ageYears: Math.floor(state.character.ageMonths / 12),
          int: state.character.stats.int,
          power: this.getPlayerPowerScore(state),
          fame: state.character.stats.fame,
          mana: state.character.stats.mana,
        }
      : (() => {
          const npc = state.npcs.find((n) => n.id === targetActorId);
          return {
            ageYears: Math.floor((npc?.ageMonths || 240) / 12),
            int: npc?.stats.int || 20,
            power: npc?.stats.power || 20,
            fame: npc?.stats.fame || 20,
            mana: npc ? Math.round((npc.stats.int + npc.stats.power) / 2) : 15,
          };
        })();

    const req = newPos.requirements;
    const monthsInOrg = Math.max(0, state.tick - targetMem.joinedAtTick);
    if (candidateStats.ageYears < req.minAgeYears) {
      return { success: false, message: `${targetMem.actorName} อายุยังไม่ถึงเกณฑ์ (${req.minAgeYears} ปี)` };
    }
    if (req.minInt && candidateStats.int < req.minInt) {
      return { success: false, message: `${targetMem.actorName} มี INT ${candidateStats.int} ต่ำกว่าเกณฑ์ตำแหน่ง (${req.minInt})` };
    }
    if (req.minPower && candidateStats.power < req.minPower) {
      return { success: false, message: `${targetMem.actorName} มีพลัง ${candidateStats.power} ต่ำกว่าเกณฑ์ตำแหน่ง (${req.minPower})` };
    }
    if (req.minMana && candidateStats.mana < req.minMana) {
      return { success: false, message: `${targetMem.actorName} มีมานา ${candidateStats.mana} ต่ำกว่าเกณฑ์ตำแหน่ง (${req.minMana})` };
    }
    if (req.minPerformanceScore && targetMem.performanceScore < req.minPerformanceScore) {
      return {
        success: false,
        message: `คะแนนผลงานของ ${targetMem.actorName} (${targetMem.performanceScore}) ยังไม่ถึงเกณฑ์เลื่อนตำแหน่ง (${req.minPerformanceScore})`,
      };
    }
    if (req.minMonthsInOrg && monthsInOrg < req.minMonthsInOrg && targetMem.performanceScore < 82) {
      return {
        success: false,
        message: `${targetMem.actorName} ต้องมีประสบการณ์ในองค์กรอย่างน้อย ${req.minMonthsInOrg} เดือน (ปัจจุบัน ${monthsInOrg} เดือน)`,
      };
    }

    const oldTitle = targetMem.positionTitleThai;
    targetMem.positionId = newPos.positionId;
    targetMem.positionTitleThai = newPos.titleThai;
    targetMem.tierLevel = newPos.tierLevel;
    targetMem.isExecutive = newPos.isExecutive;
    targetMem.isLeader = newPos.isLeader;
    targetMem.permissions = [...newPos.permissions];
    targetMem.monthlySalary = Math.max(targetMem.monthlySalary, newPos.baseSalary);
    targetMem.lastPromotedTick = state.tick;
    targetMem.attitude.jobSatisfaction = this.clamp(targetMem.attitude.jobSatisfaction + 12, 0, 100);
    targetMem.attitude.trustInLeader = this.clamp(targetMem.attitude.trustInLeader + 8, 0, 100);

    // If appointing a new leader, transfer leadership formally
    if (newPos.isLeader) {
      const prevLeader = this.getActiveMembers(state, orgId).find(
        (m) => m.isLeader && m.actorId !== targetActorId
      );
      if (prevLeader) {
        const advisorPos =
          org.positions.find((p) => !p.isLeader && p.isExecutive) || org.positions[0];
        prevLeader.positionId = advisorPos.positionId;
        prevLeader.positionTitleThai = advisorPos.titleThai;
        prevLeader.tierLevel = advisorPos.tierLevel;
        prevLeader.isLeader = false;
        prevLeader.permissions = [...advisorPos.permissions];
      }
      org.leaderActorId = targetMem.actorId;
      org.leaderName = targetMem.actorName;
    }

    const appointerName =
      appointerActorId === 'player'
        ? state.character.name
        : state.npcs.find((n) => n.id === appointerActorId)?.name || appointerActorId;

    this.addOrgHistory(state, org, {
      category: 'APPOINTMENT',
      titleThai: `แต่งตั้ง ${targetMem.actorName} เป็น ${newPos.titleThai}`,
      detailThai: `เลื่อนจาก ${oldTitle} -> ${newPos.titleThai} โดย ${appointerName} · สิทธิ์ใหม่ ${newPos.permissions.length} รายการ`,
      actorIds: [appointerActorId, targetActorId],
    });

    this.refreshSimulationTiersAndGoals(state);
    return {
      success: true,
      message: `แต่งตั้ง ${targetMem.actorName} จาก "${oldTitle}" ขึ้นเป็น "${newPos.titleThai}" เรียบร้อยแล้ว!`,
      data: targetMem,
    };
  }

  // =====================================================
  // SECTION 17 & 18: STRATEGIC BUDGET & DIVIDEND WITHDRAWAL
  // =====================================================
  public static setBudgetAllocation(
    state: GameState,
    orgId: string,
    allocation: OrganizationBudgetAllocation,
    actorId = 'player'
  ): OrgActionResult {
    this.ensurePhase93State(state);
    const auth = this.hasAuthority(state, orgId, actorId, 'APPROVE_BUDGET');
    if (!auth.allowed) {
      return { success: false, message: auth.reasonThai || 'ไม่มีสิทธิ์จัดสรรงบประมาณองค์กร' };
    }
    const org = state.organizations![orgId];

    const values = Object.values(allocation);
    if (values.some((v) => !Number.isFinite(v) || v < 0)) {
      return { success: false, message: 'สัดส่วนงบประมาณต้องไม่ติดลบ' };
    }
    const totalPct = Math.round(values.reduce((acc, v) => acc + v, 0));
    if (totalPct !== 100) {
      return {
        success: false,
        message: `ผลรวมสัดส่วนงบประมาณต้องเท่ากับ 100% พอดี (ปัจจุบันรวม ${totalPct}%)`,
      };
    }

    org.budgetAllocation = { ...allocation };
    this.addOrgHistory(state, org, {
      category: 'FINANCE',
      titleThai: 'ปรับแผนจัดสรรงบประมาณองค์กร',
      detailThai: `ฝึกฝน ${allocation.trainingPct}% · วิจัย ${allocation.researchPct}% · อุปกรณ์ ${allocation.equipmentSafetyPct}% · สำรอง ${allocation.emergencyReservePct}%`,
      actorIds: [actorId],
    });

    return {
      success: true,
      message: 'บันทึกแผนจัดสรรงบประมาณใหม่แล้ว (จะมีผลต่อการดำเนินงานจริงตั้งแต่รอบเดือนถัดไป)',
    };
  }

  public static withdrawDividendIfAuthorized(
    state: GameState,
    orgId: string,
    amount: number,
    actorId = 'player'
  ): OrgActionResult {
    this.ensurePhase93State(state);
    const auth = this.hasAuthority(state, orgId, actorId, 'APPROVE_BUDGET');
    if (!auth.allowed) {
      return { success: false, message: auth.reasonThai || 'ไม่มีสิทธิ์เบิกจ่ายเงินจากคลังองค์กร' };
    }
    const org = state.organizations![orgId];
    const mem = auth.membership!;
    const share = org.ownershipShares[actorId] ?? mem.ownershipSharePct ?? 0;

    if (share <= 0) {
      return {
        success: false,
        message: 'คุณไม่มีสัดส่วนความเป็นเจ้าของในองค์กรนี้ ห้ามถอนเงินองค์กรไปใช้ส่วนตัว',
      };
    }

    const available = this.getAvailableBudget(org);
    const minSafetyBuffer = Math.round(org.monthlyUpkeepCost * 2);
    const maxDistributable = Math.max(
      0,
      Math.floor((available - minSafetyBuffer) * (share / 100) * 0.5)
    );
    const reqAmount = Math.round(amount);

    if (reqAmount <= 0 || reqAmount > maxDistributable) {
      return {
        success: false,
        message: `เบิกปันผลได้สูงสุด ${maxDistributable.toLocaleString()} เหรียญต่อเดือน (ตามสัดส่วนถือหุ้น ${share}% หลังกันสำรองสภาพคล่อง 2 เดือน)`,
      };
    }

    if (
      (state.organizationTransactions || []).some(
        (t) =>
          t.organizationId === orgId &&
          t.tick === state.tick &&
          t.type === 'DIVIDEND' &&
          t.actorId === actorId
      )
    ) {
      return { success: false, message: 'คุณเบิกเงินปันผลจากองค์กรนี้ไปแล้วในเดือนนี้ กรุณารอเดือนถัดไป' };
    }

    const txId = `otx_div_${orgId}_${state.tick}_${actorId}`;
    const recorded = this.recordOrgTransaction(state, org, {
      transactionId: txId,
      type: 'DIVIDEND',
      category: 'owner_dividend',
      amount: reqAmount,
      actorId,
      noteThai: `แบ่งปันผลตามสัดส่วนถือหุ้น ${share}% ให้ ${mem.actorName}`,
    });
    if (!recorded) {
      return { success: false, message: 'รายการปันผลนี้ถูกบันทึกไปแล้วในเดือนนี้' };
    }

    if (actorId === 'player') {
      this.adjustPersonalCash(
        state,
        reqAmount,
        'organization_dividend',
        `รับเงินปันผลจากองค์กร "${org.name}" (${share}%)`
      );
    }

    this.addOrgHistory(state, org, {
      category: 'FINANCE',
      titleThai: `จ่ายเงินปันผล ${reqAmount.toLocaleString()} เหรียญ`,
      detailThai: `จัดสรรให้ ${mem.actorName} ตามสัดส่วนถือหุ้น ${share}%`,
      actorIds: [actorId],
    });
    return {
      success: true,
      message: `โอนเงินปันผล ${reqAmount.toLocaleString()} เหรียญเข้าบัญชีส่วนตัวเรียบร้อยแล้ว`,
    };
  }

  // =====================================================
  // SECTION 19: POLICY SYSTEM WITH REAL TRADE-OFFS
  // =====================================================
  public static enactPolicy(
    state: GameState,
    orgId: string,
    policyId: OrganizationPolicyId,
    actorId = 'player'
  ): OrgActionResult {
    this.ensurePhase93State(state);
    const auth = this.hasAuthority(state, orgId, actorId, 'SET_POLICY');
    if (!auth.allowed) {
      return { success: false, message: auth.reasonThai || 'ไม่มีสิทธิ์ประกาศนโยบายองค์กร' };
    }
    const org = state.organizations![orgId];
    const policyDef = ORGANIZATION_POLICY_CATALOG[policyId];
    if (!policyDef) return { success: false, message: 'ไม่พบนโยบายที่ระบุ' };

    const cat = ORGANIZATION_TYPE_CATALOG[org.orgType];
    if (!policyDef.applicableFamilies.includes(cat.family)) {
      return { success: false, message: `นโยบาย "${policyDef.nameThai}" ไม่รองรับองค์กรประเภท ${cat.nameThai}` };
    }
    if (org.activePolicies.some((p) => p.policyId === policyId && p.active)) {
      return { success: false, message: `องค์กรบังคับใช้นโยบาย "${policyDef.nameThai}" อยู่แล้ว` };
    }

    const available = this.getAvailableBudget(org);
    if (available < policyDef.implementationCost) {
      return {
        success: false,
        message: `งบประมาณพร้อมใช้ขององค์กรไม่พอประกาศนโยบาย (ต้องการ ${policyDef.implementationCost.toLocaleString()} / พร้อมใช้ ${available.toLocaleString()} เหรียญ)`,
      };
    }

    this.recordOrgTransaction(state, org, {
      transactionId: `otx_pol_${orgId}_${policyId}_${state.tick}`,
      type: 'EXPENSE',
      category: 'policy_implementation',
      amount: policyDef.implementationCost,
      actorId,
      relatedEntityId: policyId,
      noteThai: `ค่าดำเนินการประกาศนโยบาย "${policyDef.nameThai}"`,
    });

    // Limit to 2 active policies simultaneously so choices have real strategic tension
    if (org.activePolicies.filter((p) => p.active).length >= 2) {
      const oldest = org.activePolicies.find((p) => p.active);
      if (oldest) oldest.active = false;
    }

    org.activePolicies.unshift({
      policyId,
      nameThai: policyDef.nameThai,
      enactedAtTick: state.tick,
      enactedByActorId: actorId,
      reviewUntilTick: state.tick + policyDef.reviewPeriodMonths,
      monthlyUpkeepCost: policyDef.monthlyUpkeepCost,
      tradeOffSummaryThai: `ข้อดี: ${policyDef.positiveEffectThai} | ข้อแลกเปลี่ยน: ${policyDef.negativeTradeOffThai}`,
      active: true,
    });

    // Differentiated NPC reactions (Section 29: not all NPCs react identically!)
    const members = this.getActiveMembers(state, orgId).filter((m) => !m.isPlayer);
    for (let i = 0; i < members.length; i++) {
      const m = members[i];
      const modSat = policyDef.modifiers.memberSatisfactionDelta || 0;
      const personalitySwing = (i % 3 === 0 ? 2 : i % 3 === 1 ? -1 : 0);
      m.attitude.jobSatisfaction = this.clamp(m.attitude.jobSatisfaction + modSat + personalitySwing, 0, 100);
      if (modSat < 0 && personalitySwing <= 0) {
        m.attitude.grievances = Array.from(
          new Set([...m.attitude.grievances, `ไม่เห็นด้วยกับผลข้างเคียงของนโยบาย ${policyDef.nameThai}`])
        ).slice(-4);
      }
    }

    this.addOrgHistory(state, org, {
      category: 'POLICY',
      titleThai: `ประกาศใช้นโยบาย: ${policyDef.nameThai}`,
      detailThai: `งบเริ่มใช้ ${policyDef.implementationCost.toLocaleString()} เหรียญ · ผลแลกเปลี่ยน: ${policyDef.negativeTradeOffThai}`,
      actorIds: [actorId],
    });

    return {
      success: true,
      message: `บังคับใช้นโยบาย "${policyDef.nameThai}" แล้ว (${policyDef.negativeTradeOffThai})`,
    };
  }

  // =====================================================
  // SECTION 21: DELEGATION & AUTONOMOUS NPC MANAGEMENT
  // =====================================================
  public static assignDelegatedTask(
    state: GameState,
    orgId: string,
    assigneeNpcId: string,
    taskType: DelegationTaskType,
    allowedBudget?: number,
    actorId = 'player'
  ): OrgActionResult<OrganizationDelegatedTask> {
    this.ensurePhase93State(state);
    const auth = this.hasAuthority(state, orgId, actorId, 'MANAGE_PROJECT');
    if (!auth.allowed) {
      return { success: false, message: auth.reasonThai || 'ไม่มีสิทธิ์มอบหมายงานระดับองค์กร' };
    }

    const org = state.organizations![orgId];
    const mem = this.getMembership(state, orgId, assigneeNpcId);
    const npc = state.npcs.find((n) => n.id === assigneeNpcId && n.alive);
    if (!mem || !npc) {
      return { success: false, message: 'ผู้รับมอบหมายต้องเป็นสมาชิกที่ยังมีชีวิตขององค์กรนี้' };
    }

    const tpl = DELEGATION_TASK_CATALOG[taskType];
    if (!tpl) return { success: false, message: 'ไม่พบประเภทภารกิจมอบหมาย' };

    // Section 21 Validation: Cannot assign tasks to unqualified or overloaded NPC!
    if (npc.stats.int < tpl.minNpcInt || npc.stats.power < tpl.minNpcPower) {
      return {
        success: false,
        message: `${npc.name} ยังไม่ผ่านคุณสมบัติขั้นต่ำของงาน "${tpl.titleThai}" (ต้องการ INT ${tpl.minNpcInt}, พลัง ${tpl.minNpcPower})`,
      };
    }

    const existingActiveTasks = org.delegatedTasks.filter(
      (t) => t.assigneeNpcId === assigneeNpcId && t.status === 'ACTIVE'
    );
    if (existingActiveTasks.length >= 2 || mem.attitude.workloadPct >= 100) {
      return {
        success: false,
        message: `${npc.name} มีภาระงานเต็มกำลังแล้ว (${mem.attitude.workloadPct}%) ไม่สามารถมอบหมายงานซ้อนเพิ่มได้`,
      };
    }

    const budget = Math.max(100, Math.round(allowedBudget ?? tpl.recommendedBudget));
    const available = this.getAvailableBudget(org);
    if (available < budget) {
      return {
        success: false,
        message: `งบประมาณพร้อมใช้ไม่พอสำหรับวงเงินที่อนุมัติ (${budget.toLocaleString()} / พร้อมใช้ ${available.toLocaleString()} เหรียญ)`,
      };
    }

    // Reserve delegated budget immediately
    this.recordOrgTransaction(state, org, {
      transactionId: `otx_del_lock_${orgId}_${state.tick}_${assigneeNpcId}_${taskType}`,
      type: 'RESERVE_LOCK',
      category: 'delegation_budget',
      amount: budget,
      actorId,
      relatedEntityId: assigneeNpcId,
      noteThai: `กันงบประมาณมอบหมายงาน "${tpl.titleThai}" ให้ ${npc.name}`,
    });

    const task: OrganizationDelegatedTask = {
      taskId: this.nextOrgId(state, 'otask'),
      organizationId: orgId,
      taskType,
      titleThai: tpl.titleThai,
      assignedByActorId: actorId,
      assigneeNpcId: npc.id,
      assigneeName: npc.name,
      scopeSummaryThai: tpl.scopeSummaryThai,
      allowedBudget: budget,
      spentBudget: 0,
      startTick: state.tick,
      endTick: state.tick + tpl.defaultDurationMonths,
      progressPct: 0,
      effectivenessScore: this.clamp(
        Math.round(npc.stats.int * 0.9 + npc.stats.power * 0.4 + mem.attitude.trustInLeader * 0.35),
        25,
        100
      ),
      status: 'ACTIVE',
      lastReportThai: `รับมอบหมายงาน "${tpl.titleThai}" และเริ่มเตรียมแผนดำเนินงาน`,
    };

    org.delegatedTasks.unshift(task);
    mem.attitude.workloadPct = this.clamp(mem.attitude.workloadPct + 25, 0, 140);

    this.addOrgHistory(state, org, {
      category: 'APPOINTMENT',
      titleThai: `มอบหมายงานให้ ${npc.name}: ${tpl.titleThai}`,
      detailThai: `วงเงินอนุมัติ ${budget.toLocaleString()} เหรียญ · ระยะเวลา ${tpl.defaultDurationMonths} เดือน`,
      actorIds: [actorId, npc.id],
    });

    return {
      success: true,
      message: `มอบหมาย "${tpl.titleThai}" ให้ ${npc.name} ดำเนินการอัตโนมัติในรอบเดือนถัดไปแล้ว!`,
      data: task,
    };
  }

  // =====================================================
  // SECTION 24: LONG-TERM ORGANIZATION PROJECT SYSTEM
  // =====================================================
  public static proposeAndApproveProject(
    state: GameState,
    orgId: string,
    templateId: string,
    assignedNpcIds: string[] = [],
    actorId = 'player'
  ): OrgActionResult<OrganizationProject> {
    this.ensurePhase93State(state);
    const authBudget = this.hasAuthority(state, orgId, actorId, 'APPROVE_BUDGET');
    const authProject = this.hasAuthority(state, orgId, actorId, 'MANAGE_PROJECT');
    if (!authBudget.allowed || !authProject.allowed) {
      return {
        success: false,
        message: authBudget.reasonThai || authProject.reasonThai || 'ไม่มีสิทธิ์อนุมัติงบและเปิดโครงการ',
      };
    }

    const org = state.organizations![orgId];
    const tpl = ORGANIZATION_PROJECT_TEMPLATES.find((t) => t.templateId === templateId);
    if (!tpl) return { success: false, message: 'ไม่พบแบบโครงการที่ระบุ' };

    if (org.level < tpl.minOrgLevel) {
      return {
        success: false,
        message: `องค์กรต้องมีระดับอย่างน้อย Lv.${tpl.minOrgLevel} จึงจะเริ่มโครงการนี้ได้`,
      };
    }
    if (org.projects.some((p) => p.templateId === templateId && (p.status === 'IN_PROGRESS' || p.status === 'APPROVED'))) {
      return { success: false, message: `โครงการ "${tpl.titleThai}" กำลังดำเนินการอยู่แล้ว` };
    }

    const activeMembers = this.getActiveMembers(state, orgId);
    const totalHeadcount = Math.max(activeMembers.length, org.backgroundMemberHeadcount);
    if (totalHeadcount < tpl.minMembersRequired) {
      return {
        success: false,
        message: `ต้องมีบุคลากรอย่างน้อย ${tpl.minMembersRequired} คน (ปัจจุบันมี ${totalHeadcount} คน)`,
      };
    }

    const available = this.getAvailableBudget(org);
    if (available < tpl.totalBudget) {
      return {
        success: false,
        message: `งบประมาณพร้อมใช้ขององค์กรไม่พอ (ต้องการ ${tpl.totalBudget.toLocaleString()} / พร้อมใช้ ${available.toLocaleString()} เหรียญ)`,
      };
    }

    // Bind real living member NPCs if none explicitly passed
    const validAssignedIds =
      assignedNpcIds.length > 0
        ? assignedNpcIds.filter((id) => Boolean(this.getMembership(state, orgId, id)))
        : activeMembers
            .filter((m) => !m.isPlayer && !m.assignedProjectId)
            .slice(0, 2)
            .map((m) => m.actorId);

    const projectId = this.nextOrgId(state, 'oproj');

    // Lock project budget into reservedFunds immediately (Section 38)
    this.recordOrgTransaction(state, org, {
      transactionId: `otx_proj_lock_${projectId}`,
      type: 'RESERVE_LOCK',
      category: 'project_budget',
      amount: tpl.totalBudget,
      actorId,
      relatedEntityId: projectId,
      noteThai: `กันงบประมาณโครงการ "${tpl.titleThai}"`,
    });

    const project: OrganizationProject = {
      projectId,
      templateId: tpl.templateId,
      organizationId: orgId,
      titleThai: tpl.titleThai,
      descriptionThai: tpl.descriptionThai,
      category: tpl.category,
      totalBudget: tpl.totalBudget,
      reservedFunds: tpl.totalBudget,
      spentFunds: 0,
      assignedNpcIds: validAssignedIds,
      startWorldMonth: state.tick,
      estimatedCompletionMonth: state.tick + tpl.durationMonths,
      durationMonths: tpl.durationMonths,
      milestones: tpl.milestones.map((m) => ({ ...m, reached: false })),
      actualProgress: 0, // NEVER completes instantly upon approval!
      status: 'IN_PROGRESS',
      completionEffects: { ...tpl.completionEffects },
      approvedByActorId: actorId,
    };

    org.projects.unshift(project);
    for (const npcId of validAssignedIds) {
      const m = this.getMembership(state, orgId, npcId);
      if (m) m.assignedProjectId = projectId;
    }

    this.addOrgHistory(state, org, {
      category: 'PROJECT',
      titleThai: `อนุมัติโครงการระยะยาว: ${tpl.titleThai}`,
      detailThai: `งบประมาณ ${tpl.totalBudget.toLocaleString()} เหรียญ · ระยะเวลาประมาณ ${tpl.durationMonths} เดือน`,
      actorIds: [actorId, ...validAssignedIds],
    });

    return {
      success: true,
      message: `อนุมัติและเริ่มโครงการ "${tpl.titleThai}" แล้ว (กันงบ ${tpl.totalBudget.toLocaleString()} เหรียญ · ใช้เวลา ~${tpl.durationMonths} เดือน)`,
      data: project,
    };
  }

  // =====================================================
  // SECTION 23: GUILD RAID MANAGEMENT (INTEGRATED WITH PHASE 9.2 MISSION RECORDS)
  // =====================================================
  public static dispatchGuildMission(
    state: GameState,
    orgId: string,
    params: {
      missionTitle: string;
      rank: RankTier;
      teamActorIds: string[];
      missionBudget?: number;
      gateId?: string;
    },
    rng: SeededRNG,
    actorId = 'player'
  ): OrgActionResult<{ succeeded: boolean; resolutionId: string; orgCut: number }> {
    this.ensurePhase93State(state);
    const authAccept = this.hasAuthority(state, orgId, actorId, 'ACCEPT_MISSION');
    const authAssign = this.hasAuthority(state, orgId, actorId, 'ASSIGN_TEAM');
    if (!authAccept.allowed || !authAssign.allowed) {
      return {
        success: false,
        message: authAccept.reasonThai || authAssign.reasonThai || 'ไม่มีสิทธิ์รับภารกิจและจัดทีมปฏิบัติการ',
      };
    }

    const org = state.organizations![orgId];
    const teamMembers: OrganizationMembership[] = [];
    const seenIds = new Set<string>();

    for (const id of params.teamActorIds) {
      if (seenIds.has(id)) continue;
      seenIds.add(id);
      const mem = this.getMembership(state, orgId, id);
      if (!mem) {
        return { success: false, message: 'สมาชิกบางคนไม่ได้สังกัดองค์กรนี้' };
      }
      if (mem.assignedMissionId) {
        return {
          success: false,
          message: `${mem.actorName} กำลังติดภารกิจอื่นอยู่ ห้ามส่งไปทำหลายภารกิจพร้อมกัน`,
        };
      }
      if (!mem.isPlayer) {
        const npc = state.npcs.find((n) => n.id === id && n.alive);
        if (!npc) {
          return { success: false, message: `${mem.actorName} ไม่พร้อมปฏิบัติภารกิจ` };
        }
      }
      teamMembers.push(mem);
    }

    if (teamMembers.length === 0) {
      return { success: false, message: 'กรุณาเลือกสมาชิกอย่างน้อย 1 คนเพื่อจัดทีมปฏิบัติการ' };
    }

    const budget = Math.max(150, Math.round(params.missionBudget ?? 300));
    if (this.getAvailableBudget(org) < budget) {
      return { success: false, message: 'งบประมาณพร้อมใช้ขององค์กรไม่พอจัดเตรียมอุปกรณ์ภารกิจ' };
    }

    const resolutionId = `org_msn_${orgId}_${state.tick}_${rng.nextInt(100, 999)}`;
    if (!state.resolvedMissionRewardIds) state.resolvedMissionRewardIds = [];
    if (state.resolvedMissionRewardIds.includes(resolutionId)) {
      return { success: false, message: 'ภารกิจนี้ถูกประมวลผลรางวัลไปแล้ว' };
    }

    // Deduct mission prep budget via unique transaction
    this.recordOrgTransaction(state, org, {
      transactionId: `otx_msn_cost_${resolutionId}`,
      type: 'EXPENSE',
      category: 'mission_preparation',
      amount: budget,
      actorId,
      relatedEntityId: resolutionId,
      noteThai: `งบจัดเตรียมอุปกรณ์ภารกิจ "${params.missionTitle}"`,
    });

    // Calculate real team combat power & safety policy modifiers
    let teamPower = 0;
    for (const m of teamMembers) {
      if (m.isPlayer) {
        teamPower += this.getPlayerPowerScore(state) + state.character.stats.int * 0.35;
      } else {
        const npc = state.npcs.find((n) => n.id === m.actorId);
        teamPower += (npc?.stats.power || 25) + (npc?.stats.int || 20) * 0.35;
      }
    }

    const safetyBonus = org.activePolicies
      .filter((p) => p.active)
      .reduce((acc, p) => acc + (ORGANIZATION_POLICY_CATALOG[p.policyId]?.modifiers.missionSafetyBonus || 0), 0);

    const diffByRank: Record<string, number> = { F: 24, E: 36, D: 52, C: 72, B: 96, A: 124, S: 160 };
    const difficulty = diffByRank[params.rank] || 48;
    const effectivePower = teamPower + org.operatingCapacity * 0.28 + safetyBonus;
    const successChance = this.clamp(Math.round(52 + (effectivePower - difficulty) * 0.72), 12, 95);
    const succeeded = rng.chance(successChance / 100);

    // Mark reward ID resolved so Phase 9.2 never double-pays it
    state.resolvedMissionRewardIds.push(resolutionId);

    const grossReward = succeeded ? Math.round(difficulty * 14 + budget * 0.6) : 0;
    const orgCut = Math.round(grossReward * 0.65);
    const memberShareEach = teamMembers.length > 0 ? Math.round((grossReward - orgCut) / teamMembers.length) : 0;

    if (succeeded) {
      org.missionsSucceededTotal += 1;
      org.lastMonthMissionsSucceeded += 1;
      org.reputation = this.clamp(org.reputation + 2, 0, 100);
      org.publicConfidence = this.clamp(org.publicConfidence + 2, 0, 100);

      this.recordOrgTransaction(state, org, {
        transactionId: `otx_msn_rev_${resolutionId}`,
        type: 'INCOME',
        category: 'mission_contract_cut',
        amount: orgCut,
        actorId,
        relatedEntityId: resolutionId,
        noteThai: `ส่วนแบ่งกิลด์จากภารกิจ "${params.missionTitle}" (Rank ${params.rank})`,
      });

      // World impact from real mission completion (Section 39)
      state.world.threatLevel = this.clamp(state.world.threatLevel - 2, 5, 100);
      state.world.publicSafety = this.clamp(state.world.publicSafety + 2, 5, 100);
      if (params.gateId && state.world.activeGates) {
        const g = state.world.activeGates.find((gt) => gt.id === params.gateId && gt.status !== 'CLEARED');
        if (g) {
          g.status = 'CLEARED';
          g.clearedByActorName = `${org.name}`;
          g.clearedAtTick = state.tick;
        }
      }

      for (const m of teamMembers) {
        m.missionsCompleted += 1;
        m.performanceScore = this.clamp(m.performanceScore + 5, 0, 100);
        m.attitude.jobSatisfaction = this.clamp(m.attitude.jobSatisfaction + 4, 0, 100);
        if (m.isPlayer && memberShareEach > 0) {
          this.adjustPersonalCash(
            state,
            memberShareEach,
            'guild_mission_share',
            `ส่วนแบ่งสมาชิกจากภารกิจกิลด์ "${params.missionTitle}"`
          );
        }
      }
    } else {
      org.missionsFailedTotal += 1;
      org.lastMonthMissionsFailed += 1;
      org.reputation = this.clamp(org.reputation - 2, 0, 100);
      for (const m of teamMembers) {
        m.attitude.jobSatisfaction = this.clamp(m.attitude.jobSatisfaction - 6, 0, 100);
        m.attitude.trustInLeader = this.clamp(m.attitude.trustInLeader - 4, 0, 100);
      }
    }

    // Record authoritative MissionHistoryRecord (single source of truth for mission outcome!)
    if (!state.missionHistory) state.missionHistory = [];
    state.missionHistory.unshift({
      id: `mhist_${resolutionId}`,
      instanceId: resolutionId,
      resolutionId,
      missionTitle: `[${org.name}] ${params.missionTitle}`,
      missionType: state.character.world === 'hunter' ? 'RAID_TEAM_SUPPORT' : 'MONSTER_ELIMINATION',
      world: state.character.world,
      rank: params.rank,
      environmentType: state.character.world === 'hunter' ? 'INDUSTRIAL_ZONE_GATE' : 'ANCIENT_RUINS',
      location: org.regionName,
      tickCompleted: state.tick,
      ageYears: Math.floor(state.character.ageMonths / 12),
      ageMonths: state.character.ageMonths % 12,
      outcomeCode: succeeded ? 'FLAWLESS_SUCCESS' : 'SAFE_TACTICAL_WITHDRAWAL',
      status: succeeded ? 'COMPLETED' : 'FAILED',
      partyMembers: teamMembers.map((m) => m.actorName),
      partyLeaderName: teamMembers[0].actorName,
      stagesCleared: succeeded ? 5 : 2,
      moneyEarned: grossReward,
      partyMemberSharesPaid: grossReward - orgCut,
      fameEarned: succeeded ? 3 : 0,
      meritEarned: succeeded ? 12 : 0,
      itemsEarned: [],
      injuriesSustained: [],
      npcCasualties: [],
      worldConsequences: succeeded
        ? [`${org.name} พิชิตภารกิจ Rank ${params.rank} ลดภัยคุกคามโลก -2 และเพิ่มความปลอดภัย +2`]
        : [`ทีมของ ${org.name} ถอนตัวจากภารกิจ Rank ${params.rank}`],
      summaryText: succeeded
        ? `ทีมของ ${org.name} พิชิต "${params.missionTitle}" สำเร็จ! เข้าคลังกิลด์ +${orgCut.toLocaleString()} เหรียญ`
        : `ทีมของ ${org.name} ต้องถอนตัวจาก "${params.missionTitle}" เพื่อลดความสูญเสีย`,
    });

    this.addOrgHistory(state, org, {
      category: 'MISSION',
      titleThai: `${succeeded ? 'พิชิตภารกิจสำเร็จ' : 'ถอนตัวจากภารกิจ'}: ${params.missionTitle}`,
      detailThai: `Rank ${params.rank} · ทีม ${teamMembers.length} คน · ${succeeded ? `รายได้เข้าคลัง +${orgCut.toLocaleString()} เหรียญ` : 'ต้องประเมินความเสี่ยงใหม่'}`,
      actorIds: [actorId, ...teamMembers.map((m) => m.actorId)],
      decisionId: resolutionId,
    });

    this.syncStrategicGoalsForOrg(state, org);
    return {
      success: true,
      message: succeeded
        ? `ภารกิจ "${params.missionTitle}" สำเร็จ! คลัง "${org.name}" ได้รับส่วนแบ่ง +${orgCut.toLocaleString()} เหรียญ และลดภัยคุกคามในพื้นที่`
        : `ทีมต้องถอนตัวจาก "${params.missionTitle}" เพื่อรักษาชีวิตสมาชิก`,
      data: { succeeded, resolutionId, orgCut },
    };
  }

  // =====================================================
  // SECTION 25: MAGIC SCHOOL & ACADEMY MANAGEMENT
  // =====================================================
  public static enrollMagicDisciple(
    state: GameState,
    orgId: string,
    npcId: string,
    curriculumFocus = 'เวทมนตร์พื้นฐานและควบคุมมานา',
    actorId = 'player'
  ): OrgActionResult {
    this.ensurePhase93State(state);
    const auth = this.hasAuthority(state, orgId, actorId, 'RECRUIT_MEMBER');
    if (!auth.allowed) {
      return { success: false, message: auth.reasonThai || 'ไม่มีสิทธิ์รับศิษย์เข้าสำนัก' };
    }
    const org = state.organizations![orgId];
    const cat = ORGANIZATION_TYPE_CATALOG[org.orgType];
    if (cat.family !== 'MAGIC_ACADEMY') {
      return { success: false, message: 'องค์กรนี้ไม่ใช่สำนักเวทหรือสถาบันการศึกษา' };
    }
    const npc = state.npcs.find((n) => n.id === npcId && n.alive);
    if (!npc) return { success: false, message: 'ไม่พบ NPC ที่ต้องการรับเป็นศิษย์' };
    if (this.getMembership(state, orgId, npc.id)) {
      return { success: false, message: `${npc.name} สังกัดสำนักนี้อยู่แล้ว` };
    }

    const disciplePos = org.positions.find((p) => p.positionId === 'pos_acad_disciple') || org.positions[0];
    const mem = this.createMembershipRecord(state, org, npc, disciplePos, 0);
    mem.isDisciple = true;
    mem.discipleProgressPct = 0;
    mem.curriculumFocus = curriculumFocus;

    this.addOrgHistory(state, org, {
      category: 'RECRUITMENT',
      titleThai: `รับ ${npc.name} เป็นศิษย์ประจำสำนัก`,
      detailThai: `หลักสูตร: ${curriculumFocus}`,
      actorIds: [actorId, npc.id],
    });
    return {
      success: true,
      message: `รับ ${npc.name} เข้าศึกษาใน "${org.name}" (หลักสูตร: ${curriculumFocus}) เรียบร้อยแล้ว`,
    };
  }

  // =====================================================
  // SECTION 31: SUCCESSION & LEADERSHIP TRANSITION
  // =====================================================
  public static handleLeaderSuccession(
    state: GameState,
    org: OrganizationInstance,
    reasonThai: string
  ): { newLeaderId: string | null; newLeaderName: string } {
    const oldLeaderName = org.leaderName;
    const livingMembers = this.getActiveMembers(state, org.organizationId).filter((m) => {
      if (m.actorId === org.leaderActorId) return false;
      if (m.isPlayer) return state.character.alive;
      const npc = state.npcs.find((n) => n.id === m.actorId);
      return Boolean(npc && npc.alive);
    });

    // Rank candidates by governance model (HEREDITARY prefers family/high ownership, COUNCIL/ELECTED prefers tier + performance + trust)
    const ranked = [...livingMembers].sort((a, b) => {
      const scoreA =
        a.tierLevel * 20 +
        a.performanceScore * 0.6 +
        (org.governanceModel === 'SHAREHOLDER_LED' ? a.ownershipSharePct * 0.8 : a.attitude.organizationLoyalty * 0.4);
      const scoreB =
        b.tierLevel * 20 +
        b.performanceScore * 0.6 +
        (org.governanceModel === 'SHAREHOLDER_LED' ? b.ownershipSharePct * 0.8 : b.attitude.organizationLoyalty * 0.4);
      return scoreB - scoreA;
    });

    const leaderPos =
      org.positions.find((p) => p.isLeader) || org.positions[org.positions.length - 1];

    if (ranked.length > 0) {
      const successor = ranked[0];
      successor.positionId = leaderPos.positionId;
      successor.positionTitleThai = leaderPos.titleThai;
      successor.tierLevel = leaderPos.tierLevel;
      successor.isExecutive = true;
      successor.isLeader = true;
      successor.permissions = [...leaderPos.permissions];
      successor.monthlySalary = Math.max(successor.monthlySalary, leaderPos.baseSalary);
      successor.lastPromotedTick = state.tick;

      org.leaderActorId = successor.actorId;
      org.leaderName = successor.actorName;
      org.legitimacy = this.clamp(org.legitimacy - 8, 20, 100);

      // Sync linked faction leader
      if (org.linkedFactionId) {
        const fac = state.world.factions.find((f) => f.id === org.linkedFactionId);
        if (fac) {
          fac.leaderNpcId = successor.actorId;
          fac.leaderName = successor.actorName;
        }
      }

      this.addOrgHistory(state, org, {
        category: 'SUCCESSION',
        titleThai: `สืบทอดตำแหน่งผู้นำองค์กร: ${successor.actorName}`,
        detailThai: `${reasonThai} · ${successor.actorName} ได้รับการรับรองขึ้นเป็น ${leaderPos.titleThai} แทน ${oldLeaderName}`,
        actorIds: [successor.actorId],
      });

      return { newLeaderId: successor.actorId, newLeaderName: successor.actorName };
    }

    // Fallback: pick an external qualified living adult NPC from world registry to act as caretaker/successor
    const caretakerNpc = state.npcs.find(
      (n) =>
        n.alive &&
        n.ageMonths >= 264 &&
        !Object.values(state.organizations || {}).some((o) => o.leaderActorId === n.id)
    );
    if (caretakerNpc) {
      this.createMembershipRecord(state, org, caretakerNpc, leaderPos, 20);
      org.leaderActorId = caretakerNpc.id;
      org.leaderName = caretakerNpc.name;
      org.lifecycleStatus = 'RESTRUCTURING';
      if (org.linkedFactionId) {
        const fac = state.world.factions.find((f) => f.id === org.linkedFactionId);
        if (fac) {
          fac.leaderNpcId = caretakerNpc.id;
          fac.leaderName = caretakerNpc.name;
        }
      }
      this.addOrgHistory(state, org, {
        category: 'SUCCESSION',
        titleThai: `แต่งตั้งผู้รักษาการผู้นำ: ${caretakerNpc.name}`,
        detailThai: `${reasonThai} · สภาแต่งตั้ง ${caretakerNpc.name} เข้ารักษาการและปรับโครงสร้างองค์กร`,
        actorIds: [caretakerNpc.id],
      });
      return { newLeaderId: caretakerNpc.id, newLeaderName: caretakerNpc.name };
    }

    // No living candidates available -> interim committee keeps org intact while restructuring
    org.leaderActorId = null;
    org.leaderName = 'คณะกรรมการรักษาการ';
    org.lifecycleStatus = 'RESTRUCTURING';
    this.addOrgHistory(state, org, {
      category: 'SUCCESSION',
      titleThai: 'จัดตั้งคณะกรรมการรักษาการชั่วคราว',
      detailThai: `${reasonThai} · องค์กรเข้าสู่ภาวะปรับโครงสร้างเพื่อคัดเลือกผู้นำใหม่`,
      actorIds: [],
    });
    return { newLeaderId: null, newLeaderName: 'คณะกรรมการรักษาการ' };
  }

  public static handlePlayerDeathSuccession(state: GameState): void {
    const playerMems = this.getPlayerActiveMemberships(state);
    for (const mem of playerMems) {
      mem.status = 'DECEASED';
      const org = state.organizations?.[mem.organizationId];
      if (org && org.leaderActorId === 'player') {
        this.handleLeaderSuccession(state, org, `${state.character.name} ถึงแก่อสัญกรรม`);
      }
    }
  }

  // =====================================================
  // SECTION 5 & 32: LIFECYCLE EVALUATION & COLLAPSE SETTLEMENT
  // =====================================================
  public static dissolveOrCollapseOrganization(
    state: GameState,
    org: OrganizationInstance,
    reasonThai: string
  ): void {
    if (org.lifecycleStatus === 'DISSOLVED') return;
    org.lifecycleStatus = 'DISSOLVED';

    // Settle debts as far as remaining treasury allows
    if (org.debtBalance > 0 && org.treasury > 0) {
      const paid = Math.min(org.debtBalance, org.treasury);
      this.recordOrgTransaction(state, org, {
        transactionId: `otx_collapse_debt_${org.organizationId}_${state.tick}`,
        type: 'EXPENSE',
        category: 'debt_settlement',
        amount: paid,
        noteThai: 'ชำระหนี้สินคงค้างจากการยุติกิจการ',
      });
      org.debtBalance = Math.max(0, org.debtBalance - paid);
    }

    // Cancel active projects & delegated tasks and release reserved funds
    for (const proj of org.projects) {
      if (proj.status === 'IN_PROGRESS' || proj.status === 'APPROVED' || proj.status === 'DELAYED') {
        proj.status = 'CANCELLED';
        proj.reservedFunds = 0;
      }
    }
    for (const task of org.delegatedTasks) {
      if (task.status === 'ACTIVE') {
        task.status = 'CANCELLED';
      }
    }
    org.reservedFunds = 0;

    // Release all active memberships cleanly
    const activeMembers = this.getActiveMembers(state, org.organizationId);
    for (const m of activeMembers) {
      m.status = 'DISMISSED';
      m.assignedMissionId = null;
      m.assignedProjectId = null;
      if (!m.isPlayer && org.linkedFactionId) {
        const npc = state.npcs.find((n) => n.id === m.actorId);
        if (npc && npc.factionId === org.linkedFactionId) {
          npc.factionId = '';
        }
      }
    }

    if (org.linkedFactionId) {
      const fac = state.world.factions.find((f) => f.id === org.linkedFactionId);
      if (fac) fac.status = 'collapsed';
    }

    this.addOrgHistory(state, org, {
      category: 'LIFECYCLE',
      titleThai: `ยุติการดำเนินงานองค์กร "${org.name}"`,
      detailThai: `${reasonThai} · สมาชิก ${activeMembers.length} คนถูกปล่อยสัญญา · หนี้คงเหลือ ${org.debtBalance.toLocaleString()} เหรียญ`,
      actorIds: activeMembers.map((m) => m.actorId),
    });
  }

  public static evaluateLifecycleStatus(state: GameState, org: OrganizationInstance): OrganizationLifecycleStatus {
    if (org.lifecycleStatus === 'DISSOLVED' || org.lifecycleStatus === 'MERGED') {
      return org.lifecycleStatus;
    }

    const prevStatus = org.lifecycleStatus;
    const isCoreStateInstitution =
      org.orgType === 'kingdom_realm' ||
      org.orgType === 'government_agency' ||
      org.orgType === 'hunter_association' ||
      org.orgType === 'adventurer_association';

    // Severe insolvency -> collapse for non-sovereign orgs
    if (!isCoreStateInstitution && org.treasury <= -1500 && org.consecutiveDeficitMonths >= 6) {
      this.dissolveOrCollapseOrganization(
        state,
        org,
        'ขาดสภาพคล่องต่อเนื่องและไม่สามารถชำระภาระผูกพันได้'
      );
      return 'DISSOLVED';
    }

    if (org.treasury < 0 || org.consecutiveDeficitMonths >= 4 || (org.activeCrisis && org.activeCrisis.severity >= 65)) {
      org.lifecycleStatus = 'CRISIS';
      if (!org.activeCrisis) {
        org.activeCrisis = {
          crisisId: this.nextOrgId(state, 'ocrisis'),
          type: 'FINANCIAL_DEFICIT',
          titleThai: 'วิกฤตขาดสภาพคล่องขององค์กร',
          severity: 68,
          startedTick: state.tick,
          causeThai: `ขาดทุนสะสม ${org.consecutiveDeficitMonths} เดือน (คลังคงเหลือ ${org.treasury.toLocaleString()} เหรียญ)`,
        };
      }
    } else if (org.treasury < org.monthlyUpkeepCost * 1.5 || org.consecutiveDeficitMonths >= 2) {
      org.lifecycleStatus = 'DISTRESSED';
    } else if (org.consecutiveGrowthMonths >= 3 && org.treasury >= org.monthlyUpkeepCost * 3.5) {
      org.lifecycleStatus = 'GROWING';
      org.activeCrisis = null;
    } else if (org.consecutiveGrowthMonths === 0 && org.lastMonthRevenue <= org.lastMonthExpenses * 1.05) {
      org.lifecycleStatus = 'STAGNANT';
    } else {
      org.lifecycleStatus = 'ACTIVE';
      if (org.activeCrisis && org.treasury >= org.monthlyUpkeepCost * 2) {
        org.activeCrisis = null;
      }
    }

    if (prevStatus !== org.lifecycleStatus) {
      this.addOrgHistory(state, org, {
        category: 'LIFECYCLE',
        titleThai: `สถานะองค์กรเปลี่ยนเป็น "${org.lifecycleStatus}"`,
        detailThai: `คลังคงเหลือ ${org.treasury.toLocaleString()} เหรียญ · ขาดดุลต่อเนื่อง ${org.consecutiveDeficitMonths} เดือน`,
        actorIds: org.leaderActorId ? [org.leaderActorId] : [],
      });
    }

    return org.lifecycleStatus;
  }

  // =====================================================
  // SECTION 20: REAL STATE-DERIVED STRATEGIC GOALS
  // =====================================================
  public static syncStrategicGoalsForOrg(state: GameState, org: OrganizationInstance): void {
    const activeMemberCount = Math.max(
      this.getActiveMembers(state, org.organizationId).length,
      org.backgroundMemberHeadcount
    );

    if (org.strategicGoals.length === 0) {
      org.strategicGoals.push(
        {
          goalId: `goal_mem_${org.organizationId}`,
          organizationId: org.organizationId,
          objectiveThai: `ขยายฐานสมาชิกคุณภาพให้ถึง ${activeMemberCount + 6} คน`,
          metricType: 'MEMBERS',
          startValue: activeMemberCount,
          currentValue: activeMemberCount,
          targetValue: activeMemberCount + 6,
          progressPct: 0,
          assignedActorIds: org.leaderActorId ? [org.leaderActorId] : [],
          status: 'ACTIVE',
        },
        {
          goalId: `goal_tres_${org.organizationId}`,
          organizationId: org.organizationId,
          objectiveThai: `สะสมเงินคลังสำรองให้มั่นคงถึง ${Math.max(5000, Math.round(org.treasury * 1.5)).toLocaleString()} เหรียญ`,
          metricType: 'TREASURY',
          startValue: org.treasury,
          currentValue: org.treasury,
          targetValue: Math.max(5000, Math.round(org.treasury * 1.5)),
          progressPct: 0,
          assignedActorIds: org.leaderActorId ? [org.leaderActorId] : [],
          status: 'ACTIVE',
        }
      );
    }

    // Recompute progress purely from real current state (NEVER random numbers!)
    for (const g of org.strategicGoals) {
      if (g.status !== 'ACTIVE') continue;
      if (g.metricType === 'MEMBERS') g.currentValue = activeMemberCount;
      else if (g.metricType === 'TREASURY') g.currentValue = org.treasury;
      else if (g.metricType === 'REPUTATION') g.currentValue = org.reputation;
      else if (g.metricType === 'MISSIONS') g.currentValue = org.missionsSucceededTotal;
      else if (g.metricType === 'RESEARCH') g.currentValue = org.researchPoints;
      else if (g.metricType === 'PROJECTS') {
        g.currentValue = org.projects.filter((p) => p.status === 'COMPLETED').length;
      }

      const span = Math.max(1, g.targetValue - g.startValue);
      g.progressPct = this.clamp(Math.round(((g.currentValue - g.startValue) / span) * 100), 0, 100);
      if (g.currentValue >= g.targetValue) {
        g.status = 'COMPLETED';
        org.reputation = this.clamp(org.reputation + 3, 0, 100);
      }
    }
  }

  // =====================================================
  // SECTION 22, 41 & 42: MONTHLY ORGANIZATION SIMULATION PIPELINE
  // =====================================================
  public static processMonthlyOrganizations(
    state: GameState,
    rng: SeededRNG
  ): {
    summaryLogs: string[];
    reportsGenerated: OrganizationMonthlyReport[];
  } {
    this.ensurePhase93State(state, rng);
    const summaryLogs: string[] = [];
    const reportsGenerated: OrganizationMonthlyReport[] = [];

    const orgs = Object.values(state.organizations || {});

    for (const org of orgs) {
      if (org.lifecycleStatus === 'DISSOLVED' || org.lifecycleStatus === 'MERGED') continue;
      // Strict anti-double-tick guard
      if (org.lastSimulatedTick === state.tick) continue;
      org.lastSimulatedTick = state.tick;

      // Reset monthly mission counters after previous month report
      const prevMembersCount = this.getActiveMembers(state, org.organizationId).length;
      let membersJoinedThisMonth = 0;
      let membersLeftThisMonth = 0;
      const issuesToConsider: string[] = [];
      const keyChanges: string[] = [];

      // 1. Check dead NPC members & Leader Death Succession (Section 31)
      const orgMembers = this.getActiveMembers(state, org.organizationId);
      for (const m of orgMembers) {
        if (!m.isPlayer) {
          const npc = state.npcs.find((n) => n.id === m.actorId);
          if (!npc || !npc.alive) {
            m.status = 'DECEASED';
            membersLeftThisMonth += 1;
            keyChanges.push(`${m.actorName} (${m.positionTitleThai}) ถึงแก่อสัญกรรม`);
          }
        }
      }

      if (org.leaderActorId && org.leaderActorId !== 'player') {
        const leaderNpc = state.npcs.find((n) => n.id === org.leaderActorId);
        if (!leaderNpc || !leaderNpc.alive) {
          const succ = this.handleLeaderSuccession(
            state,
            org,
            `ผู้นำเดิม (${org.leaderName}) ถึงแก่อสัญกรรม`
          );
          keyChanges.push(`สืบทอดตำแหน่งผู้นำใหม่: ${succ.newLeaderName}`);
          if (org.simulationTier === 'HIGH') {
            summaryLogs.push(`[องค์กร] ${org.name}: สืบทอดผู้นำใหม่เป็น ${succ.newLeaderName}`);
          }
        }
      }

      // 2. Compute active policy modifiers
      let revenueMult = 1.0;
      let upkeepMult = 1.0;
      let researchSpeedBonus = 0;
      let trainingSpeedBonus = 0;
      let satPolicyDelta = 0;
      let policyUpkeepTotal = 0;

      for (const pol of org.activePolicies) {
        if (!pol.active) continue;
        const pDef = ORGANIZATION_POLICY_CATALOG[pol.policyId];
        if (!pDef) continue;
        policyUpkeepTotal += pol.monthlyUpkeepCost;
        if (pDef.modifiers.revenueMultiplier) revenueMult *= pDef.modifiers.revenueMultiplier;
        if (pDef.modifiers.upkeepMultiplier) upkeepMult *= pDef.modifiers.upkeepMultiplier;
        if (pDef.modifiers.researchSpeedBonus) researchSpeedBonus += pDef.modifiers.researchSpeedBonus;
        if (pDef.modifiers.trainingSpeedBonus) trainingSpeedBonus += pDef.modifiers.trainingSpeedBonus;
        if (pDef.modifiers.memberSatisfactionDelta) satPolicyDelta += pDef.modifiers.memberSatisfactionDelta;
        if (pDef.modifiers.publicConfidenceDelta) {
          org.publicConfidence = this.clamp(org.publicConfidence + pDef.modifiers.publicConfidenceDelta * 0.4, 0, 100);
        }
        // City policy effects on linked region
        if (pDef.modifiers.cityEconomyDelta || pDef.modifiers.cityWelfareDelta || pDef.modifiers.citySecurityDelta) {
          const city = state.cityGovernanceByRegionId?.[org.regionId];
          if (city) {
            if (pDef.modifiers.cityEconomyDelta) city.economy = this.clamp(city.economy + pDef.modifiers.cityEconomyDelta * 0.3, 5, 100);
            if (pDef.modifiers.cityWelfareDelta) city.publicWelfare = this.clamp(city.publicWelfare + pDef.modifiers.cityWelfareDelta * 0.35, 5, 100);
            if (pDef.modifiers.citySecurityDelta) city.security = this.clamp(city.security + pDef.modifiers.citySecurityDelta * 0.35, 5, 100);
          }
        }
      }

      // 3. Player Focus Integration (Section 33)
      const playerMem = this.getMembership(state, org.organizationId, 'player');
      let focusExecBonus = 1.0;
      if (playerMem && playerMem.isExecutive) {
        if (state.currentFocus === 'work' || state.currentFocus === 'social') {
          focusExecBonus = 1.08;
          playerMem.performanceScore = this.clamp(playerMem.performanceScore + 1, 0, 100);
        }
      }

      // 4. Financial Cycle (Skipped raw cash mutation for linked Phase 6 businesses to prevent double-counting!)
      const activeMembersNow = this.getActiveMembers(state, org.organizationId);
      let monthlyRevenue = 0;
      let monthlyExpenses = 0;

      if (!org.linkedBusinessId) {
        const econFactor = 0.82 + (state.world.economy || 65) / 200;
        const repFactor = 0.85 + org.reputation / 180;
        const capFactor = 0.85 + org.operatingCapacity / 200;
        const memberProductivity = activeMembersNow.length * 225;
        monthlyRevenue = Math.round(
          (org.monthlyBaseRevenue + memberProductivity) * econFactor * repFactor * capFactor * revenueMult * focusExecBonus
        );

        const npcPayroll = activeMembersNow
          .filter((m) => !m.isPlayer)
          .reduce((acc, m) => acc + m.monthlySalary, 0);

        // Zero Double Salary Guard (Section 17 & 42):
        // If player already received CareerEngine payroll this tick, only pay leadership stipend difference (never double-pay full salary!)
        let playerOrgStipend = 0;
        if (playerMem && playerMem.lastSalaryPaidTick !== state.tick) {
          const careerAlreadyPaid = state.careerProgress?.lastPayrollTick === state.tick;
          playerOrgStipend = careerAlreadyPaid
            ? Math.round(playerMem.monthlySalary * 0.35)
            : playerMem.monthlySalary;
          playerMem.lastSalaryPaidTick = state.tick;
          if (playerOrgStipend > 0 && org.treasury + monthlyRevenue >= playerOrgStipend) {
            this.adjustPersonalCash(
              state,
              playerOrgStipend,
              'organization_stipend',
              `ค่าตอบแทนตำแหน่ง ${playerMem.positionTitleThai} จาก "${org.name}"`
            );
          } else {
            playerOrgStipend = 0;
          }
        }

        monthlyExpenses = Math.round(
          (org.monthlyUpkeepCost + policyUpkeepTotal) * upkeepMult + npcPayroll * 0.55 + playerOrgStipend
        );

        // Record unique monthly revenue & expense transactions
        this.recordOrgTransaction(state, org, {
          transactionId: `otx_mrev_${org.organizationId}_${state.tick}`,
          type: 'INCOME',
          category: 'monthly_operations',
          amount: monthlyRevenue,
          noteThai: `รายรับประจำเดือนจากการดำเนินงานของ "${org.name}"`,
        });
        this.recordOrgTransaction(state, org, {
          transactionId: `otx_mexp_${org.organizationId}_${state.tick}`,
          type: 'EXPENSE',
          category: 'monthly_payroll_upkeep',
          amount: monthlyExpenses,
          noteThai: `ค่าตอบแทนสมาชิกและค่าบำรุงรักษาประจำเดือน`,
        });

        org.lastMonthRevenue = monthlyRevenue;
        org.lastMonthExpenses = monthlyExpenses;

        if (monthlyRevenue >= monthlyExpenses) {
          org.consecutiveDeficitMonths = 0;
          org.consecutiveGrowthMonths += 1;
        } else {
          org.consecutiveDeficitMonths += 1;
          org.consecutiveGrowthMonths = 0;
          issuesToConsider.push(
            `รายจ่ายสูงกว่ารายรับ ${(monthlyExpenses - monthlyRevenue).toLocaleString()} เหรียญในเดือนนี้`
          );
        }
      } else {
        monthlyRevenue = org.lastMonthRevenue;
        monthlyExpenses = org.lastMonthExpenses;
      }

      // 5. Process Delegated Tasks Autonomously (Section 21)
      for (const task of org.delegatedTasks) {
        if (task.status !== 'ACTIVE') continue;
        const assigneeNpc = state.npcs.find((n) => n.id === task.assigneeNpcId && n.alive);
        const assigneeMem = this.getMembership(state, org.organizationId, task.assigneeNpcId);
        if (!assigneeNpc || !assigneeMem) {
          task.status = 'FAILED';
          task.lastReportThai = 'ผู้รับมอบหมายไม่สามารถปฏิบัติงานต่อได้';
          continue;
        }

        const duration = Math.max(1, task.endTick - task.startTick);
        const stepSpend = Math.round(task.allowedBudget / duration);
        const effFactor = 0.7 + task.effectivenessScore / 135;
        const stepProgress = Math.round((100 / duration) * effFactor);

        task.progressPct = this.clamp(task.progressPct + stepProgress, 0, 100);
        task.spentBudget = Math.min(task.allowedBudget, task.spentBudget + stepSpend);

        // Release spent portion from reservedFunds and book expense
        this.recordOrgTransaction(state, org, {
          transactionId: `otx_del_rel_${task.taskId}_${state.tick}`,
          type: 'RESERVE_RELEASE',
          category: 'delegation_release',
          amount: stepSpend,
          relatedEntityId: task.taskId,
          noteThai: `ปลดกันเงินงานมอบหมาย "${task.titleThai}"`,
        });
        this.recordOrgTransaction(state, org, {
          transactionId: `otx_del_exp_${task.taskId}_${state.tick}`,
          type: 'EXPENSE',
          category: 'delegation_execution',
          amount: stepSpend,
          actorId: task.assigneeNpcId,
          relatedEntityId: task.taskId,
          noteThai: `${task.assigneeName} ดำเนินงาน "${task.titleThai}"`,
        });

        // Apply real monthly state impact from NPC autonomous work
        if (task.taskType === 'FINANCE_AUDIT') {
          const saved = Math.round(org.monthlyUpkeepCost * 0.08 * effFactor);
          this.recordOrgTransaction(state, org, {
            transactionId: `otx_audit_save_${task.taskId}_${state.tick}`,
            type: 'INCOME',
            category: 'cost_optimization',
            amount: saved,
            actorId: task.assigneeNpcId,
            noteThai: `${task.assigneeName} ลดต้นทุนรั่วไหลได้ +${saved} เหรียญ`,
          });
          task.lastReportThai = `ตรวจสอบบัญชีและประหยัดค่าใช้จ่ายให้องค์กรได้ ${saved} เหรียญ`;
        } else if (task.taskType === 'RESEARCH_SUPERVISION') {
          const pts = Math.round((10 + researchSpeedBonus * 0.2) * effFactor);
          org.researchPoints += pts;
          org.researchCapacity = this.clamp(org.researchCapacity + 1, 0, 100);
          task.lastReportThai = `ความคืบหน้างานวิจัย +${pts} แต้ม (สะสม ${org.researchPoints})`;
        } else if (task.taskType === 'MEMBER_TRAINING') {
          for (const m of activeMembersNow) {
            m.performanceScore = this.clamp(m.performanceScore + 2, 0, 100);
          }
          org.operatingCapacity = this.clamp(org.operatingCapacity + 1, 0, 100);
          task.lastReportThai = 'ฝึกซ้อมสมาชิกประจำเดือน ยกระดับผลงานทีม +2';
        } else if (task.taskType === 'RECRUITMENT_DRIVE') {
          if (rng.chance(0.45 * effFactor)) {
            org.backgroundMemberHeadcount += 1;
            membersJoinedThisMonth += 1;
            task.lastReportThai = 'คัดเลือกและรับสมาชิกใหม่ผ่านเกณฑ์เพิ่ม +1 คน';
          }
        } else if (task.taskType === 'DIPLOMACY_RELATIONS') {
          org.reputation = this.clamp(org.reputation + 1, 0, 100);
          org.publicConfidence = this.clamp(org.publicConfidence + 1, 0, 100);
          task.lastReportThai = 'เจรจาความร่วมมือกับองค์กรพันธมิตร เพิ่มชื่อเสียง +1';
        } else if (task.taskType === 'CITY_ADMINISTRATION') {
          const city = state.cityGovernanceByRegionId?.[org.regionId];
          if (city) {
            city.publicWelfare = this.clamp(city.publicWelfare + 1, 0, 100);
            city.publicConfidence = this.clamp(city.publicConfidence + 1, 0, 100);
          }
          task.lastReportThai = 'ปรับปรุงบริการสาธารณะและความเชื่อมั่นประชาชนในเมือง +1';
        } else if (task.taskType === 'MISSION_COORDINATION') {
          const bonusIncome = Math.round(220 * effFactor);
          this.recordOrgTransaction(state, org, {
            transactionId: `otx_mcoord_${task.taskId}_${state.tick}`,
            type: 'INCOME',
            category: 'delegated_mission_coord',
            amount: bonusIncome,
            actorId: task.assigneeNpcId,
            noteThai: `${task.assigneeName} จัดการสัญญาภารกิจย่อยสำเร็จ`,
          });
          org.missionsSucceededTotal += 1;
          org.lastMonthMissionsSucceeded += 1;
          task.lastReportThai = `จัดสรรทีมปฏิบัติภารกิจย่อยสำเร็จ สร้างรายได้ +${bonusIncome} เหรียญ`;
        } else {
          task.lastReportThai = 'บริหารงานประจำวันและติดตามเป้าหมายตามแผน';
        }

        if (task.progressPct >= 100 || state.tick >= task.endTick) {
          task.status = 'COMPLETED';
          assigneeMem.attitude.workloadPct = this.clamp(assigneeMem.attitude.workloadPct - 25, 25, 140);
          assigneeMem.performanceScore = this.clamp(assigneeMem.performanceScore + 4, 0, 100);
          keyChanges.push(`${task.assigneeName} ดำเนินงาน "${task.titleThai}" สำเร็จครบกำหนด`);
        }
      }

      // 6. Process Long-Term Organization Projects (Section 24: never instant!)
      const projectsSummary: string[] = [];
      for (const proj of org.projects) {
        if (proj.status !== 'IN_PROGRESS' && proj.status !== 'DELAYED') continue;
        const staffBonus = proj.assignedNpcIds.length * 3;
        const researchBudgetBoost = proj.category === 'RESEARCH' ? Math.round(org.budgetAllocation.researchPct / 6) : 0;
        const baseStep = Math.max(8, Math.round(100 / Math.max(1, proj.durationMonths)));
        const stepGain = Math.min(35, baseStep + staffBonus + researchBudgetBoost);
        const monthlySpend = Math.min(
          proj.reservedFunds,
          Math.round(proj.totalBudget / Math.max(1, proj.durationMonths))
        );

        proj.actualProgress = this.clamp(proj.actualProgress + stepGain, 0, 100);
        proj.spentFunds += monthlySpend;
        proj.reservedFunds = Math.max(0, proj.reservedFunds - monthlySpend);

        if (monthlySpend > 0) {
          this.recordOrgTransaction(state, org, {
            transactionId: `otx_proj_rel_${proj.projectId}_${state.tick}`,
            type: 'RESERVE_RELEASE',
            category: 'project_release',
            amount: monthlySpend,
            relatedEntityId: proj.projectId,
            noteThai: `เบิกงบกันไว้สำหรับโครงการ "${proj.titleThai}"`,
          });
          this.recordOrgTransaction(state, org, {
            transactionId: `otx_proj_exp_${proj.projectId}_${state.tick}`,
            type: 'EXPENSE',
            category: 'project_execution',
            amount: monthlySpend,
            relatedEntityId: proj.projectId,
            noteThai: `ค่าดำเนินโครงการ "${proj.titleThai}" (${proj.actualProgress}%)`,
          });
        }

        for (const ms of proj.milestones) {
          if (!ms.reached && proj.actualProgress >= ms.pct) {
            ms.reached = true;
          }
        }

        if (proj.actualProgress >= 100) {
          proj.status = 'COMPLETED';
          if (proj.reservedFunds > 0) {
            this.recordOrgTransaction(state, org, {
              transactionId: `otx_proj_rem_${proj.projectId}_${state.tick}`,
              type: 'RESERVE_RELEASE',
              category: 'project_completion_release',
              amount: proj.reservedFunds,
              relatedEntityId: proj.projectId,
              noteThai: `คืนงบกันไว้ส่วนเหลือหลังจบโครงการ "${proj.titleThai}"`,
            });
            proj.reservedFunds = 0;
          }
          // Release assigned NPCs
          for (const npcId of proj.assignedNpcIds) {
            const m = this.getMembership(state, org.organizationId, npcId);
            if (m && m.assignedProjectId === proj.projectId) m.assignedProjectId = null;
          }
          // Apply real completion effects to Organization & World State!
          const eff = proj.completionEffects;
          if (eff.orgReputationDelta) org.reputation = this.clamp(org.reputation + eff.orgReputationDelta, 0, 100);
          if (eff.operatingCapacityDelta) org.operatingCapacity = this.clamp(org.operatingCapacity + eff.operatingCapacityDelta, 0, 100);
          if (eff.researchCapacityDelta) org.researchCapacity = this.clamp(org.researchCapacity + eff.researchCapacityDelta, 0, 100);
          if (eff.monthlyRevenueBonus) org.monthlyBaseRevenue += eff.monthlyRevenueBonus;
          if (eff.worldEconomyDelta) state.world.economy = this.clamp(state.world.economy + eff.worldEconomyDelta, 5, 100);
          if (eff.worldStabilityDelta) state.world.stability = this.clamp(state.world.stability + eff.worldStabilityDelta, 5, 100);
          if (eff.worldSafetyDelta) state.world.publicSafety = this.clamp(state.world.publicSafety + eff.worldSafetyDelta, 5, 100);
          if (eff.worldThreatDelta) state.world.threatLevel = this.clamp(state.world.threatLevel + eff.worldThreatDelta, 5, 100);

          const city = state.cityGovernanceByRegionId?.[org.regionId];
          if (city) {
            if (eff.cityWelfareDelta) city.publicWelfare = this.clamp(city.publicWelfare + eff.cityWelfareDelta, 5, 100);
            if (eff.cityInfrastructureDelta) city.infrastructure = this.clamp(city.infrastructure + eff.cityInfrastructureDelta, 5, 100);
          }

          keyChanges.push(`โครงการสำเร็จ: ${proj.titleThai} (${eff.summaryThai})`);
          this.addOrgHistory(state, org, {
            category: 'PROJECT',
            titleThai: `โครงการสำเร็จสมบูรณ์: ${proj.titleThai}`,
            detailThai: eff.summaryThai,
            actorIds: proj.assignedNpcIds,
            decisionId: proj.projectId,
          });
          if (org.simulationTier === 'HIGH') {
            summaryLogs.push(`[โครงการองค์กรสำเร็จ] ${org.name}: ${proj.titleThai} (${eff.summaryThai})`);
          }
        }
        projectsSummary.push(`${proj.titleThai}: ${proj.actualProgress}% (${proj.status})`);
      }

      // 7. Magic School Disciple Progression & NPC Attitude / Resignation (Section 13 & 25)
      for (const m of activeMembersNow) {
        if (m.isPlayer) continue;
        // Magic school disciple progress
        if (m.isDisciple && typeof m.discipleProgressPct === 'number') {
          const progressGain = 8 + Math.round((org.budgetAllocation.trainingPct + trainingSpeedBonus) / 6);
          m.discipleProgressPct = this.clamp(m.discipleProgressPct + progressGain, 0, 100);
          if (m.discipleProgressPct >= 100) {
            m.isDisciple = false;
            org.graduatedDisciplesCount = (org.graduatedDisciplesCount || 0) + 1;
            const researcherPos = org.positions.find((p) => p.tierLevel === 3) || org.positions[1];
            if (researcherPos) {
              m.positionId = researcherPos.positionId;
              m.positionTitleThai = researcherPos.titleThai;
              m.tierLevel = researcherPos.tierLevel;
              m.monthlySalary = researcherPos.baseSalary;
            }
            org.reputation = this.clamp(org.reputation + 2, 0, 100);
            keyChanges.push(`ศิษย์ ${m.actorName} สำเร็จการศึกษาและก้าวขึ้นเป็น ${m.positionTitleThai}`);
          }
        }

        // Update multi-dimensional NPC attitude (never instant betrayal!)
        const budgetSatBonus = org.budgetAllocation.medicalPct >= 12 ? 1 : 0;
        const deficitPenalty = org.consecutiveDeficitMonths >= 2 ? -3 : 0;
        const overloadPenalty = m.attitude.workloadPct > 100 ? -4 : 0;
        m.attitude.jobSatisfaction = this.clamp(
          m.attitude.jobSatisfaction + satPolicyDelta * 0.4 + budgetSatBonus + deficitPenalty + overloadPenalty,
          0,
          100
        );
        m.attitude.organizationLoyalty = this.clamp(
          m.attitude.organizationLoyalty + (m.attitude.jobSatisfaction >= 65 ? 1 : m.attitude.jobSatisfaction <= 30 ? -2 : 0),
          0,
          100
        );
        m.attitude.lastReviewTick = state.tick;

        // Only resign if persistently deeply dissatisfied & low loyalty (and not the sole leader)
        if (!m.isLeader && m.attitude.jobSatisfaction <= 18 && m.attitude.organizationLoyalty <= 25 && rng.chance(0.35)) {
          m.status = 'RESIGNED';
          membersLeftThisMonth += 1;
          keyChanges.push(`${m.actorName} ลาออกจากองค์กรเนื่องจากไม่พอใจสภาพการทำงาน`);
          issuesToConsider.push(`สูญเสียบุคลากร: ${m.actorName} ลาออก`);
          this.addOrgHistory(state, org, {
            category: 'RECRUITMENT',
            titleThai: `${m.actorName} ขอลาออกจากองค์กร`,
            detailThai: `ความพึงพอใจงานลดลงเหลือ ${Math.round(m.attitude.jobSatisfaction)}/100`,
            actorIds: [m.actorId],
          });
        }
      }

      // 8. Autonomous Background Organization Evolution (Section 22: works even if player joins NO org!)
      if (org.simulationTier === 'BACKGROUND') {
        if (org.consecutiveGrowthMonths >= 4 && org.level < 10 && org.treasury >= org.level * 3500) {
          org.level += 1;
          org.reputation = this.clamp(org.reputation + 4, 0, 100);
          org.backgroundMemberHeadcount += rng.nextInt(2, 5);
          this.addOrgHistory(state, org, {
            category: 'LIFECYCLE',
            titleThai: `ยกระดับองค์กรเป็น Lv.${org.level}`,
            detailThai: `เติบโตอย่างต่อเนื่องจากผลประกอบการและฐานสมาชิก ${org.backgroundMemberHeadcount} คน`,
            actorIds: org.leaderActorId ? [org.leaderActorId] : [],
          });
        } else if (rng.chance(0.18)) {
          // Autonomous background competition/cooperation
          const delta = org.financialHealth >= 60 ? rng.nextInt(0, 2) : rng.nextInt(-2, 1);
          org.reputation = this.clamp(org.reputation + delta, 5, 100);
          if (org.financialHealth >= 65 && rng.chance(0.25)) {
            org.backgroundMemberHeadcount = Math.min(250, org.backgroundMemberHeadcount + 1);
            membersJoinedThisMonth += 1;
          }
        }
      } else {
        // HIGH tier level-up check from real growth
        if (org.level < 10 && org.treasury >= org.level * 4000 && org.reputation >= org.level * 12) {
          org.level += 1;
          keyChanges.push(`องค์กรเลื่อนระดับขึ้นเป็น Lv.${org.level}!`);
          summaryLogs.push(`[องค์กรเติบโต] "${org.name}" ยกระดับเป็น Lv.${org.level}!`);
        }
      }

      // 9. Derived real-state metrics (Section 16)
      const activeCountFinal = this.getActiveMembers(state, org.organizationId).length;
      const avgSat =
        activeCountFinal > 0
          ? activeMembersNow.reduce((a, m) => a + m.attitude.jobSatisfaction, 0) / activeCountFinal
          : 70;
      org.memberRetention = this.clamp(Math.round(avgSat), 10, 100);
      org.financialHealth = this.clamp(
        Math.round(
          50 +
            (org.treasury / Math.max(500, org.monthlyUpkeepCost * 4)) * 30 -
            org.consecutiveDeficitMonths * 10
        ),
        0,
        100
      );
      org.operatingCapacity = this.clamp(
        Math.round(28 + org.level * 6 + Math.min(30, Math.max(activeCountFinal, org.backgroundMemberHeadcount) * 0.8)),
        15,
        100
      );

      // 10. Lifecycle Status & Sync back to linked FactionState
      this.evaluateLifecycleStatus(state, org);
      if (org.linkedFactionId) {
        const fac = state.world.factions.find((f) => f.id === org.linkedFactionId);
        if (fac) {
          fac.treasury = Math.max(0, org.treasury);
          fac.influence = org.reputation;
          fac.guildLevel = org.level;
          fac.membersCount = Math.max(activeCountFinal, org.backgroundMemberHeadcount);
          const nextStatus = org.lifecycleStatus as OrganizationLifecycleStatus;
          if (nextStatus === 'DISSOLVED') fac.status = 'collapsed';
          else if (nextStatus === 'GROWING') fac.status = 'thriving';
          else if (nextStatus === 'CRISIS' || nextStatus === 'DISTRESSED') fac.status = 'declining';
          else fac.status = 'stable';
        }
      }
      this.syncStrategicGoalsForOrg(state, org);

      // 11. Generate Monthly Organization Report for Player-Executive Organizations (Section 41)
      if (playerMem && playerMem.isExecutive) {
        const report: OrganizationMonthlyReport = {
          reportId: `orep_${org.organizationId}_${state.tick}`,
          organizationId: org.organizationId,
          organizationName: org.name,
          tick: state.tick,
          ageYears: Math.floor(state.character.ageMonths / 12),
          ageMonths: state.character.ageMonths % 12,
          memberCount: Math.max(activeCountFinal, org.backgroundMemberHeadcount),
          membersJoined: Math.max(membersJoinedThisMonth, Math.max(0, activeCountFinal - prevMembersCount)),
          membersLeft: membersLeftThisMonth,
          revenue: monthlyRevenue,
          expenses: monthlyExpenses,
          netCashFlow: monthlyRevenue - monthlyExpenses,
          treasuryBalance: org.treasury,
          reservedFunds: org.reservedFunds,
          availableBudget: this.getAvailableBudget(org),
          projectsSummary,
          missionsSucceeded: org.lastMonthMissionsSucceeded,
          missionsFailed: org.lastMonthMissionsFailed,
          issuesToConsider,
          keyChanges,
        };
        state.organizationMonthlyReports!.unshift(report);
        if (state.organizationMonthlyReports!.length > 60) {
          state.organizationMonthlyReports!.length = 60;
        }
        reportsGenerated.push(report);

        // Concise quarterly summary in Life Log (no popup spam!)
        if (state.tick % 6 === 0 || issuesToConsider.length > 0) {
          summaryLogs.push(
            `[รายงานองค์กร ${org.name}] กระแสเงินสด ${report.netCashFlow >= 0 ? '+' : ''}${report.netCashFlow.toLocaleString()} · คลัง ${org.treasury.toLocaleString()} เหรียญ`
          );
        }
      }

      org.lastMonthMissionsSucceeded = 0;
      org.lastMonthMissionsFailed = 0;
    }

    this.syncInterOrgRelationsAndCityMetrics(state);
    this.refreshSimulationTiersAndGoals(state);

    return { summaryLogs, reportsGenerated };
  }
}
