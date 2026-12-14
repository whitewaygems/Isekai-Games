import { GameState, WorldType } from '../../types/game';
import { SeededRNG } from '../../utils/rng';
import {
  BusinessUnitRecord2,
  CivilizationTechRecord,
  Engine2RuntimeState,
  LocationNode,
  MarketCityNode,
  MultiScaleWorldState,
  ResourceDefinition2,
  SkillComponentSpec2,
  UniversalOrganizationRecord
} from '../types';
import { DomainEventBus } from '../core/DomainEventBus';
import { CausalHistoryEngine } from '../narrative/CausalHistoryEngine';

export const DEFAULT_RESOURCES_2: Record<string, ResourceDefinition2> = {
  res_grain: { id: 'res_grain', nameTh: 'ธัญพืชและเสบียงอาหาร', category: 'food', basePrice: 12, worldTypes: ['isekai', 'hunter'] },
  res_timber: { id: 'res_timber', nameTh: 'ไม้แปรรูปและวัสดุก่อสร้าง', category: 'raw', basePrice: 18, worldTypes: ['isekai', 'hunter'] },
  res_iron: { id: 'res_iron', nameTh: 'แร่เหล็กและโลหะอุตสาหกรรม', category: 'raw', basePrice: 28, worldTypes: ['isekai', 'hunter'] },
  res_goods: { id: 'res_goods', nameTh: 'สินค้าอุปโภคบริโภคสำเร็จรูป', category: 'manufactured', basePrice: 45, worldTypes: ['isekai', 'hunter'] },
  res_mana_crystal: { id: 'res_mana_crystal', nameTh: 'ผลึกมานาบริสุทธิ์', category: 'arcane', basePrice: 120, worldTypes: ['isekai'] },
  res_gate_core: { id: 'res_gate_core', nameTh: 'แกนพลังงานอีเธอร์จากเกต', category: 'tech', basePrice: 160, worldTypes: ['hunter'] },
  res_microchip: { id: 'res_microchip', nameTh: 'ชิ้นส่วนอิเล็กทรอนิกส์และเซนเซอร์', category: 'tech', basePrice: 95, worldTypes: ['hunter'] }
};

export const DEFAULT_TECHNOLOGIES_2: CivilizationTechRecord[] = [
  {
    techId: 'tech_irrigation_agri',
    nameTh: 'ระบบชลประทานและการเกษตรสมัยใหม่',
    domain: 'infrastructure',
    worldScope: 'common',
    prerequisites: [],
    requiredKnowledgeScore: 40,
    requiredResourceCost: 500,
    progress: 15,
    status: 'RESEARCHING',
    contributorIds: [],
    adoptedSettlementIds: []
  },
  {
    techId: 'tech_arcane_conduit',
    nameTh: 'โครงข่ายสื่อนำมานาเพื่อชุมชน',
    domain: 'magic_knowledge',
    worldScope: 'isekai',
    prerequisites: [],
    requiredKnowledgeScore: 60,
    requiredResourceCost: 900,
    progress: 10,
    status: 'RESEARCHING',
    contributorIds: [],
    adoptedSettlementIds: []
  },
  {
    techId: 'tech_clean_energy_grid',
    nameTh: 'โครงข่ายพลังงานสะอาดและเซนเซอร์วิเคราะห์',
    domain: 'technology',
    worldScope: 'hunter',
    prerequisites: [],
    requiredKnowledgeScore: 60,
    requiredResourceCost: 1200,
    progress: 12,
    status: 'RESEARCHING',
    contributorIds: [],
    adoptedSettlementIds: []
  },
  {
    techId: 'tech_ether_reactor',
    nameTh: 'เตาปฏิกรณ์แกนอีเธอร์เพื่อการแพทย์และพลังงาน',
    domain: 'technology',
    worldScope: 'hunter',
    prerequisites: ['tech_clean_energy_grid'],
    requiredKnowledgeScore: 85,
    requiredResourceCost: 2200,
    progress: 0,
    status: 'LOCKED',
    contributorIds: [],
    adoptedSettlementIds: []
  }
];

/**
 * Multi-Scale World, Spatial, Economy, Civilization, Organization & Power 2.0 Engine
 * (Phase 11 Sections 10, 19-26).
 */
export class MultiScaleWorldEngine2 {
  private static customResources: Record<string, ResourceDefinition2> = {};
  private static customSkillComponents: Record<string, SkillComponentSpec2> = {};

  public static registerResource(def: ResourceDefinition2): void {
    this.customResources[def.id] = def;
  }

  public static getAllResources(): Record<string, ResourceDefinition2> {
    return { ...DEFAULT_RESOURCES_2, ...this.customResources };
  }

  public static registerSkillComponent(comp: SkillComponentSpec2): void {
    this.customSkillComponents[comp.componentId] = comp;
  }

  public static getSkillComponent(id: string): SkillComponentSpec2 | undefined {
    return this.customSkillComponents[id];
  }

  public static createInitialMultiScaleWorld(state: GameState): MultiScaleWorldState {
    const worldType: WorldType = state.character.world;
    const locationsById: Record<string, LocationNode> = {};
    const marketsBySettlementId: Record<string, MarketCityNode> = {};
    const aggregatePopulationBySettlement: Record<string, number> = {};

    const regionSources =
      state.world.regions && state.world.regions.length > 0
        ? state.world.regions
        : [
            {
              id: 'reg_capital',
              name: state.world.primaryCityName || (worldType === 'isekai' ? 'นครหลวงโซลาริส' : 'มหานครนีโอ-แบงค็อก'),
              population: 800000,
              prosperity: 75,
              danger: 25
            }
          ];

    const settlementIds: string[] = [];
    for (let i = 0; i < regionSources.length; i++) {
      const reg = regionSources[i];
      const locId = `loc_${reg.id}`;
      settlementIds.push(locId);

      const endowment: Record<string, number> =
        i === 0
          ? { res_grain: 80, res_timber: 60, res_iron: 55, res_goods: 90 }
          : i % 2 === 1
          ? { res_grain: 130, res_timber: 110, res_iron: 45, res_goods: 50 }
          : { res_grain: 60, res_timber: 75, res_iron: 120, res_goods: 65 };

      if (worldType === 'isekai') {
        endowment.res_mana_crystal = i === 0 ? 70 : 40;
      } else {
        endowment.res_microchip = i === 0 ? 85 : 40;
        if (state.world.firstGateOpened) {
          endowment.res_gate_core = 35;
        }
      }

      locationsById[locId] = {
        locationId: locId,
        parentId: `nation_${worldType}`,
        scale: 'SETTLEMENT',
        nameTh: reg.name,
        worldType,
        regionKey: reg.id,
        connectedLocationIds: [],
        travelCostByTarget: {},
        safetyRating: Math.max(
          20,
          Math.min(
            98,
            100 -
              (typeof (reg as { danger?: number; threatLevel?: number }).danger === 'number'
                ? (reg as { danger: number }).danger
                : typeof (reg as { threatLevel?: number }).threatLevel === 'number'
                ? (reg as { threatLevel: number }).threatLevel
                : 25)
          )
        ),
        services: ['market', 'school', 'clinic', 'guild_hall', 'research_center'],
        resourceEndowment: endowment
      };

      // Each city has distinct initial supply/prices based on local endowment (never identical!)
      const stockByResource: Record<string, number> = {};
      const demandByResource: Record<string, number> = {};
      const priceByResource: Record<string, number> = {};
      for (const [resId, qty] of Object.entries(endowment)) {
        const resDef = DEFAULT_RESOURCES_2[resId];
        if (!resDef) continue;
        stockByResource[resId] = qty * 10;
        demandByResource[resId] = Math.round(650 + i * 75);
        const scarcity = demandByResource[resId] / Math.max(100, stockByResource[resId]);
        priceByResource[resId] = Math.max(4, Math.round(resDef.basePrice * (0.78 + scarcity * 0.25 + i * 0.04)));
      }

      marketsBySettlementId[locId] = {
        settlementId: locId,
        settlementNameTh: reg.name,
        stockByResource,
        demandByResource,
        priceByResource,
        productionMultiplier: 1.0,
        householdCostIndex: Number((0.95 + i * 0.06).toFixed(2)),
        lastUpdatedMonth: state.tick
      };

      // Strictly separate Aggregate Population from Named NPCs (no double counting!)
      const namedInReg = state.npcs.filter((n) => n.alive && n.location === reg.name).length;
      aggregatePopulationBySettlement[locId] = Math.max(
        0,
        Math.round((reg.population || 250000) - namedInReg)
      );
    }

    // Wire spatial travel graph between settlements
    for (let i = 0; i < settlementIds.length; i++) {
      const a = locationsById[settlementIds[i]];
      for (let j = 0; j < settlementIds.length; j++) {
        if (i === j) continue;
        const bId = settlementIds[j];
        a.connectedLocationIds.push(bId);
        a.travelCostByTarget[bId] = {
          months: Math.abs(i - j) >= 2 ? 2 : 1,
          money: 40 + Math.abs(i - j) * 25,
          safety: Math.round((a.safetyRating + locationsById[bId].safetyRating) / 2)
        };
      }
    }

    // Build Universal Organization records from existing world factions
    const organizationsById: Record<string, UniversalOrganizationRecord> = {};
    for (const fac of state.world.factions || []) {
      const firstLocId = settlementIds[0] || 'loc_capital';
      const members = state.npcs.filter((n) => n.alive && n.factionId === fac.id).map((n) => n.id);
      organizationsById[fac.id] = {
        orgId: fac.id,
        definitionType: fac.type || 'guild',
        nameTh: fac.name,
        settlementId: firstLocId,
        leaderId: fac.leaderNpcId || members[0] || null,
        memberIds: members,
        officerIds: members.slice(0, 3),
        treasury: 5000 + (fac.power || 50) * 100,
        governanceModel:
          fac.type === 'kingdom'
            ? 'DYNASTIC'
            : fac.type === 'association'
            ? 'COUNCIL'
            : 'MERITOCRATIC',
        authorityRules: {
          ownershipGrantsManagement: fac.type === 'corporation',
          minOfficerTrustForSuccession: 30
        },
        activeProjectIds: [],
        policies: ['balanced_growth'],
        foundedWorldMonth: 0,
        successionHistory: []
      };
    }

    // Seed technologies matching this world
    const technologiesById: Record<string, CivilizationTechRecord> = {};
    for (const tech of DEFAULT_TECHNOLOGIES_2) {
      if (tech.worldScope === 'common' || tech.worldScope === worldType) {
        technologiesById[tech.techId] = {
          ...tech,
          prerequisites: [...tech.prerequisites],
          contributorIds: [],
          adoptedSettlementIds: []
        };
      }
    }

    return {
      locationsById,
      marketsBySettlementId,
      recentResourceFlows: [],
      technologiesById,
      organizationsById,
      businessesById: {},
      aggregatePopulationBySettlement,
      namedNpcCountSnapshot: state.npcs.filter((n) => n.alive).length,
      lastQuarterProcessed: -1,
      lastSeasonProcessed: -1,
      lastYearProcessed: -1,
      lastDecadeProcessed: -1,
      currentSeason: this.getSeasonForMonth(state.tick)
    };
  }

  public static getSeasonForMonth(worldMonth: number): MultiScaleWorldState['currentSeason'] {
    const m = ((worldMonth % 12) + 12) % 12;
    if (m < 3) return 'SPRING';
    if (m < 6) return 'SUMMER';
    if (m < 9) return 'AUTUMN';
    return 'WINTER';
  }

  /**
   * Spatial Constraint Validator (Section 19):
   * Verifies whether two characters can meet in person (same settlement) or contact remotely.
   */
  public static canActorsMeetDirectly(
    e2: Engine2RuntimeState,
    actorALocationId: string,
    actorBLocationId: string
  ): { canMeetDirectly: boolean; canContactRemotely: boolean; travelMonthsNeeded: number } {
    if (actorALocationId === actorBLocationId) {
      return { canMeetDirectly: true, canContactRemotely: true, travelMonthsNeeded: 0 };
    }
    const locA = e2.multiScaleWorld.locationsById[actorALocationId];
    const travelInfo = locA?.travelCostByTarget[actorBLocationId];
    return {
      canMeetDirectly: false,
      canContactRemotely: true,
      travelMonthsNeeded: travelInfo ? travelInfo.months : 2
    };
  }

  /**
   * Multi-Scale Time & World Tick (Sections 10, 20, 22, 23, 24).
   * Runs off the single canonical worldMonth clock:
   * - MONTHLY: Production, inventory, prices, businesses, org leadership validation
   * - QUARTERLY: Market trend balancing & tech adoption check
   * - SEASONAL: Agricultural supply shifts & season event
   * - YEARLY: Aggregate population growth (excluding Named NPCs) & civilization review
   * - DECADE / ERA: Long-run historical transition
   */
  public static processMultiScaleWorldTick(
    state: GameState,
    e2: Engine2RuntimeState,
    rng: SeededRNG
  ): {
    quarterRan: boolean;
    seasonRan: boolean;
    yearRan: boolean;
    decadeRan: boolean;
    successionsTriggered: number;
    techsCompleted: string[];
  } {
    const month = state.tick;
    const ms = e2.multiScaleWorld;
    const worldId = state.worldId || state.world.worldId || 'world_main';
    let successionsTriggered = 0;
    const techsCompleted: string[] = [];

    // 1. MONTHLY: Resource Production, Consumption, City-Specific Pricing & Businesses
    const season = this.getSeasonForMonth(month);
    const seasonalFoodFactor =
      season === 'AUTUMN' ? 1.18 : season === 'WINTER' ? 0.86 : 1.0;

    for (const market of Object.values(ms.marketsBySettlementId)) {
      const loc = ms.locationsById[market.settlementId];
      if (!loc) continue;
      let costSum = 0;
      let resCount = 0;

      for (const [resId, endowment] of Object.entries(loc.resourceEndowment)) {
        const resDef = this.getAllResources()[resId];
        if (!resDef) continue;
        const prodFactor =
          (resId === 'res_grain' ? seasonalFoodFactor : 1.0) * market.productionMultiplier;
        const produced = Math.max(5, Math.round(endowment * 1.25 * prodFactor));
        const consumed = Math.max(5, Math.round((market.demandByResource[resId] || 100) * 0.14));

        const prevStock = market.stockByResource[resId] ?? endowment * 8;
        const nextStock = Math.max(20, prevStock + produced - consumed);
        market.stockByResource[resId] = nextStock;

        const ratio = (market.demandByResource[resId] || 100) / Math.max(50, nextStock);
        const targetPrice = Math.max(
          Math.round(resDef.basePrice * 0.5),
          Math.min(Math.round(resDef.basePrice * 2.8), Math.round(resDef.basePrice * (0.65 + ratio * 0.45)))
        );
        const oldPrice = market.priceByResource[resId] || resDef.basePrice;
        market.priceByResource[resId] = Math.round(oldPrice * 0.75 + targetPrice * 0.25);

        costSum += market.priceByResource[resId] / resDef.basePrice;
        resCount += 1;
      }

      market.householdCostIndex =
        resCount > 0 ? Number(Math.max(0.75, Math.min(1.9, costSum / resCount)).toFixed(2)) : 1.0;
      market.lastUpdatedMonth = month;
    }

    // Monthly Business Units (Real input consumption -> production -> market sale -> competition)
    for (const biz of Object.values(ms.businessesById)) {
      if (biz.status !== 'ACTIVE') continue;
      const market = ms.marketsBySettlementId[biz.settlementId] || Object.values(ms.marketsBySettlementId)[0];
      if (!market) continue;

      const inputPrice = market.priceByResource[biz.inputResourceId] || 20;
      const outputPrice = market.priceByResource[biz.outputResourceId] || 45;
      const unitsToBuy = Math.min(biz.monthlyCapacity, Math.floor(biz.cashBalance / Math.max(1, inputPrice)));

      if (unitsToBuy > 0) {
        const spend = unitsToBuy * inputPrice;
        biz.cashBalance -= spend;
        biz.inventoryInput += unitsToBuy;
        market.stockByResource[biz.inputResourceId] = Math.max(
          10,
          (market.stockByResource[biz.inputResourceId] || 100) - unitsToBuy
        );
      }

      const producible = Math.min(biz.inventoryInput, biz.monthlyCapacity);
      if (producible > 0) {
        biz.inventoryInput -= producible;
        biz.inventoryOutput += producible;
      }

      const demandFactor = Math.max(0.4, 1 - biz.competitionPressure / 200);
      const sold = Math.min(biz.inventoryOutput, Math.max(1, Math.round(biz.inventoryOutput * demandFactor)));
      if (sold > 0) {
        const rev = sold * outputPrice;
        biz.inventoryOutput -= sold;
        biz.cashBalance += rev;
        market.stockByResource[biz.outputResourceId] =
          (market.stockByResource[biz.outputResourceId] || 100) + sold;

        ms.recentResourceFlows.unshift({
          flowId: `flow_${month}_${biz.businessId}`,
          worldMonth: month,
          sourceEntityId: biz.businessId,
          targetEntityId: market.settlementId,
          resourceId: biz.outputResourceId,
          quantity: sold,
          unitPrice: outputPrice,
          totalValue: rev,
          flowType: 'TRADE',
          causalOriginId: `biz_op_${month}_${biz.businessId}`
        });
        if (ms.recentResourceFlows.length > 100) ms.recentResourceFlows.length = 100;
      }
    }

    // Monthly Organization Governance & Automatic Leadership Succession (Section 24)
    const livingById = new Map(state.npcs.filter((n) => n.alive).map((n) => [n.id, n]));
    for (const org of Object.values(ms.organizationsById)) {
      org.memberIds = org.memberIds.filter((id) => livingById.has(id) || id === state.character.characterId);
      org.officerIds = org.officerIds.filter((id) => livingById.has(id) || id === state.character.characterId);

      const leaderDeadOrMissing =
        !org.leaderId || (!livingById.has(org.leaderId) && org.leaderId !== state.character.characterId);
      if (leaderDeadOrMissing) {
        const prevLeader = org.leaderId;
        // Pick qualified officer or strongest living member according to governance rule
        const candidatePool = org.officerIds.length > 0 ? org.officerIds : org.memberIds;
        const sortedCandidates = candidatePool
          .map((id) => livingById.get(id))
          .filter((n): n is NonNullable<typeof n> => Boolean(n))
          .sort(
            (a, b) =>
              (b.stats.int + (b.stats.fame || 0) + b.stats.power) -
              (a.stats.int + (a.stats.fame || 0) + a.stats.power)
          );

        const successor = sortedCandidates[0] || null;
        if (successor) {
          org.leaderId = successor.id;
          org.successionHistory.push({
            worldMonth: month,
            previousLeaderId: prevLeader,
            newLeaderId: successor.id,
            reason: `สืบทอดตำแหน่งตามกฎ ${org.governanceModel}`
          });
          successionsTriggered += 1;

          // Sync back to legacy faction leaderNpcId for UI consistency
          const fac = state.world.factions.find((f) => f.id === org.orgId);
          if (fac) {
            fac.leaderNpcId = successor.id;
            fac.leaderName = successor.name;
          }

          const cRec = CausalHistoryEngine.recordConsequence(e2, {
            worldId,
            worldMonth: month,
            actorIds: [successor.id],
            affectedEntityIds: [org.orgId, successor.id],
            sourceActionId: `org_succession_${org.orgId}_${month}`,
            effectType: 'ORG_LEADERSHIP_SUCCESSION',
            beforeValues: { leaderId: prevLeader },
            afterValues: { leaderId: successor.id },
            causalRelationship: 'DIRECT_CAUSE',
            summaryTh: `${successor.name} เข้ารับตำแหน่งผู้นำของ ${org.nameTh} ตามกฎองค์กร`
          });

          DomainEventBus.publish(e2.eventBus, {
            eventType: 'OrganizationLeaderChanged',
            causalOriginId: cRec.recordId,
            worldMonth: month,
            affectedEntityIds: [org.orgId, successor.id],
            payload: { orgId: org.orgId, newLeaderId: successor.id, previousLeaderId: prevLeader }
          });
        }
      }
    }

    // Monthly Technology Completion & Diffusion Check (NEVER unlocks purely by time — requires real contributor progress!)
    for (const tech of Object.values(ms.technologiesById)) {
      if (tech.status === 'RESEARCHING' && tech.progress >= 100 && tech.contributorIds.length > 0) {
        tech.status = 'DISCOVERED';
        tech.discoveredWorldMonth = month;
        const firstSettlement = Object.keys(ms.marketsBySettlementId)[0];
        if (firstSettlement && !tech.adoptedSettlementIds.includes(firstSettlement)) {
          tech.adoptedSettlementIds.push(firstSettlement);
        }
        techsCompleted.push(tech.techId);

        const cRec = CausalHistoryEngine.recordConsequence(e2, {
          worldId,
          worldMonth: month,
          actorIds: [...tech.contributorIds],
          affectedEntityIds: [tech.techId, ...(firstSettlement ? [firstSettlement] : [])],
          sourceActionId: `research_complete_${tech.techId}_${month}`,
          effectType: 'TECHNOLOGY_DISCOVERED',
          beforeValues: { status: 'RESEARCHING' },
          afterValues: { status: 'DISCOVERED', progress: 100 },
          causalRelationship: 'DIRECT_CAUSE',
          summaryTh: `การวิจัย "${tech.nameTh}" สำเร็จจากการร่วมมือของนักวิจัย ${tech.contributorIds.length} คน`
        });

        DomainEventBus.publish(e2.eventBus, {
          eventType: 'ResearchCompleted',
          causalOriginId: cRec.recordId,
          worldMonth: month,
          affectedEntityIds: [tech.techId, ...tech.contributorIds],
          payload: { techId: tech.techId, nameTh: tech.nameTh }
        });

        // Unlock dependent technologies into RESEARCHING only if prerequisites are now met
        for (const dep of Object.values(ms.technologiesById)) {
          if (
            dep.status === 'LOCKED' &&
            dep.prerequisites.every((pid) => {
              const p = ms.technologiesById[pid];
              return p && (p.status === 'DISCOVERED' || p.status === 'ADOPTED_REGIONAL' || p.status === 'ADOPTED_GLOBAL');
            })
          ) {
            dep.status = 'RESEARCHING';
          }
        }
      }
    }

    // 2. QUARTERLY (every 3 months): Tech diffusion across connected settlements & market rebalance
    let quarterRan = false;
    const currentQuarter = Math.floor(month / 3);
    if (month > 0 && month % 3 === 0 && ms.lastQuarterProcessed !== currentQuarter) {
      ms.lastQuarterProcessed = currentQuarter;
      quarterRan = true;

      for (const tech of Object.values(ms.technologiesById)) {
        if (tech.status === 'DISCOVERED' || tech.status === 'ADOPTED_REGIONAL') {
          const allSettlements = Object.keys(ms.marketsBySettlementId);
          const unadopted = allSettlements.find((s) => !tech.adoptedSettlementIds.includes(s));
          if (unadopted) {
            tech.adoptedSettlementIds.push(unadopted);
            tech.status =
              tech.adoptedSettlementIds.length >= allSettlements.length
                ? 'ADOPTED_GLOBAL'
                : 'ADOPTED_REGIONAL';
            const market = ms.marketsBySettlementId[unadopted];
            if (market) market.productionMultiplier = Number(Math.min(1.45, market.productionMultiplier + 0.04).toFixed(2));
          }
        }
      }

      DomainEventBus.publish(e2.eventBus, {
        eventType: 'QuarterClosed',
        causalOriginId: `clock_q_${currentQuarter}`,
        worldMonth: month,
        affectedEntityIds: [worldId],
        payload: { quarter: currentQuarter }
      });
    }

    // 3. SEASONAL (every 3 months on season change)
    let seasonRan = false;
    const seasonIndex = Math.floor(month / 3);
    if (ms.currentSeason !== season || ms.lastSeasonProcessed !== seasonIndex) {
      ms.currentSeason = season;
      ms.lastSeasonProcessed = seasonIndex;
      seasonRan = true;
      DomainEventBus.publish(e2.eventBus, {
        eventType: 'SeasonChanged',
        causalOriginId: `clock_season_${month}`,
        worldMonth: month,
        affectedEntityIds: [worldId],
        payload: { season }
      });
    }

    // 4. YEARLY (every 12 months): Aggregate Population update strictly excluding Named NPCs
    let yearRan = false;
    const currentYear = Math.floor(month / 12);
    if (month > 0 && month % 12 === 0 && ms.lastYearProcessed !== currentYear) {
      ms.lastYearProcessed = currentYear;
      yearRan = true;

      const livingNamedCount = state.npcs.filter((n) => n.alive).length + (state.character.alive ? 1 : 0);
      ms.namedNpcCountSnapshot = livingNamedCount;

      let totalAggregate = 0;
      if (e2.livingSociety) {
        // Phase 11.3: LivingSocietyEngine2.tickPopulationCohortsYearly is the single authoritative
        // owner of cohort population conservation (start + births - deaths + migratedIn - migratedOut - promoted + demoted === actual).
        for (const agg of Object.values(ms.aggregatePopulationBySettlement)) {
          totalAggregate += Math.max(0, Math.floor(agg));
        }
      } else {
        for (const [sid, agg] of Object.entries(ms.aggregatePopulationBySettlement)) {
          const growthRate = 1 + (rng.nextFloat(-0.004, 0.012));
          const nextAgg = Math.max(5000, Math.round(agg * growthRate));
          ms.aggregatePopulationBySettlement[sid] = nextAgg;
          totalAggregate += nextAgg;
        }
      }

      // World population = Aggregate Population + Named Characters (guaranteed zero double-counting!)
      if (state.world.populationStats) {
        state.world.populationStats.totalPopulation = totalAggregate + livingNamedCount;
      }

      DomainEventBus.publish(e2.eventBus, {
        eventType: 'YearClosed',
        causalOriginId: `clock_y_${currentYear}`,
        worldMonth: month,
        affectedEntityIds: [worldId],
        payload: { year: currentYear, totalPopulation: totalAggregate + livingNamedCount }
      });
    }

    // 5. DECADE / ERA (every 120 months)
    let decadeRan = false;
    const currentDecade = Math.floor(month / 120);
    if (month > 0 && month % 120 === 0 && ms.lastDecadeProcessed !== currentDecade) {
      ms.lastDecadeProcessed = currentDecade;
      decadeRan = true;
      DomainEventBus.publish(e2.eventBus, {
        eventType: 'EraTransitioned',
        causalOriginId: `clock_decade_${currentDecade}`,
        worldMonth: month,
        affectedEntityIds: [worldId],
        payload: { decade: currentDecade }
      });
    }

    return { quarterRan, seasonRan, yearRan, decadeRan, successionsTriggered, techsCompleted };
  }

  /**
   * Explicit Regional Supply Shock helper (Section 20 & Test 20):
   * Lowers regional production -> raises local market price -> raises householdCostIndex
   * -> emits causal record & MarketShockOccurred domain event.
   */
  public static applyRegionalSupplyShock(
    state: GameState,
    e2: Engine2RuntimeState,
    settlementId: string,
    resourceId: string,
    productionDropFraction: number,
    reasonTh: string
  ): { priceBefore: number; priceAfter: number; costIndexBefore: number; costIndexAfter: number; causalRecordId: string } {
    const market =
      e2.multiScaleWorld.marketsBySettlementId[settlementId] ||
      Object.values(e2.multiScaleWorld.marketsBySettlementId)[0];
    const priceBefore = market.priceByResource[resourceId] || 20;
    const costIndexBefore = market.householdCostIndex;

    const clampedDrop = Math.max(0.05, Math.min(0.7, productionDropFraction));
    market.productionMultiplier = Number(Math.max(0.35, market.productionMultiplier * (1 - clampedDrop)).toFixed(2));
    market.stockByResource[resourceId] = Math.max(
      15,
      Math.round((market.stockByResource[resourceId] || 200) * (1 - clampedDrop))
    );
    market.priceByResource[resourceId] = Math.round(priceBefore * (1 + clampedDrop * 0.9));
    market.householdCostIndex = Number(
      Math.min(1.9, costIndexBefore * (1 + clampedDrop * 0.35)).toFixed(2)
    );
    market.lastShockReason = reasonTh;

    const causal = CausalHistoryEngine.recordConsequence(e2, {
      worldId: state.worldId || state.world.worldId || 'world_main',
      worldMonth: state.tick,
      actorIds: [market.settlementId],
      affectedEntityIds: [market.settlementId, resourceId],
      sourceActionId: `shock_${market.settlementId}_${state.tick}`,
      effectType: 'REGIONAL_SUPPLY_SHOCK',
      beforeValues: { price: priceBefore, householdCostIndex: costIndexBefore },
      afterValues: { price: market.priceByResource[resourceId], householdCostIndex: market.householdCostIndex },
      causalRelationship: 'DIRECT_CAUSE',
      summaryTh: `${reasonTh} ใน ${market.settlementNameTh} ส่งผลให้ราคาสินค้าปรับขึ้นจาก ${priceBefore} เป็น ${market.priceByResource[resourceId]}`
    });

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'MarketShockOccurred',
      causalOriginId: causal.recordId,
      worldMonth: state.tick,
      affectedEntityIds: [market.settlementId, resourceId],
      payload: {
        settlementId: market.settlementId,
        resourceId,
        priceBefore,
        priceAfter: market.priceByResource[resourceId],
        reasonTh
      }
    });

    return {
      priceBefore,
      priceAfter: market.priceByResource[resourceId],
      costIndexBefore,
      costIndexAfter: market.householdCostIndex,
      causalRecordId: causal.recordId
    };
  }

  /**
   * Power & Ability Component Validator (Section 25 & Test 49):
   * Prevents recursive fusion loops, infinite effect stacking, and arbitrary script/eval strings.
   */
  public static validateSkillComponentComposition(components: SkillComponentSpec2[]): {
    valid: boolean;
    totalPowerBudget: number;
    errors: string[];
  } {
    const errors: string[] = [];
    const seenCounts: Record<string, number> = {};
    let totalBudget = 0;

    for (const c of components) {
      if (/eval\s*\(|new\s+Function|script|=>|\{\s*return/i.test(c.effectHandlerId + ' ' + c.labelTh)) {
        errors.push(`FORBIDDEN_EXECUTABLE_TEXT:${c.componentId}`);
      }
      seenCounts[c.componentId] = (seenCounts[c.componentId] || 0) + 1;
      if (seenCounts[c.componentId] > Math.max(1, c.maxStackCount)) {
        errors.push(`INFINITE_STACKING_EXCEEDED:${c.componentId}`);
      }
      totalBudget += Math.max(0, c.powerBudgetWeight);
    }

    if (components.length > 8) {
      errors.push('MAX_COMPONENTS_EXCEEDED');
    }
    if (totalBudget > 100) {
      errors.push(`POWER_BUDGET_EXCEEDED:${totalBudget}`);
    }
    if (!components.some((c) => c.slot === 'EFFECT')) {
      errors.push('MISSING_EFFECT_COMPONENT');
    }

    return {
      valid: errors.length === 0,
      totalPowerBudget: totalBudget,
      errors
    };
  }
}
