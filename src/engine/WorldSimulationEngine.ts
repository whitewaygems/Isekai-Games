import {
  ActiveWorldGateInstance,
  FactionState,
  GameState,
  RankTier,
  WorldHistoricalEventRecord,
  WorldNewsItem,
  WorldState,
  WorldType
} from '../types/game';
import { SeededRNG } from '../utils/rng';
import { getRankIndex } from '../data/common';
import { INITIAL_FACTIONS } from '../data/factions';
import {
  INITIAL_WORLD_REGIONS,
  WORLD_MACRO_EVENTS,
  WorldMacroEventDefinition
} from '../data/livingWorldCatalog';
import { RPGProgressionEngine } from './RPGProgressionEngine';
import { RelationshipEngine } from './RelationshipEngine';
import { Phase92AdventureEngine } from './Phase92AdventureEngine';

export class WorldSimulationEngine {
  public static createInitialWorldState(worldType: WorldType): WorldState {
    if (worldType === 'isekai') {
      const initHistory: WorldHistoricalEventRecord = {
        id: 'hist_init_isekai_0',
        eventId: 'world_genesis_isekai',
        worldMonth: 0,
        year: 0,
        location: 'นครหลวงโซลาริส',
        actors: ['ราชวงศ์โซลาริส'],
        title: 'การเริ่มต้นศักราชดวงดาวแห่งเอลโดรา',
        summary: 'ราชอาณาจักรเอลโดรา จักรวรรดิวาเลเรียเหนือ และสหพันธรัฐซิลแวน คงดุลอำนาจเหนือทวีป',
        worldEffects: ['เสถียรภาพเริ่มต้น 72%', 'เศรษฐกิจเริ่มต้น 68%'],
        category: 'kingdom'
      };

      return {
        worldId: 'world_isekai_eldora',
        worldType: 'isekai',
        worldMonth: 0,
        era: 'ศักราชศิลาดาราที่ 412',
        stability: 72,
        economy: 68,
        threatLevel: 35,
        warTension: 28,
        politicalTension: 28,
        dungeonActivity: 40,
        gateActivity: 0,
        publicSafety: 70,
        primaryCityName: 'นครหลวงโซลาริส',
        kingdomOrNationName: 'ราชอาณาจักรเอลโดรา',
        regions: structuredClone(INITIAL_WORLD_REGIONS.isekai),
        factions: structuredClone(INITIAL_FACTIONS.isekai),
        worldFlags: {},
        activeCrises: [],
        activeGates: [],
        firstGateOpened: true,
        populationStats: {
          totalPopulation: 1220000,
          activeCombatantsOrHunters: 1450,
          civilianWorkforce: 820000,
          guildAffiliatedCount: 980,
          rankBreakdown: { F: 520, E: 430, D: 280, C: 140, B: 58, A: 18, S: 4 }
        },
        worldNews: [
          {
            id: 'news_init_isekai',
            tick: 0,
            year: 0,
            month: 0,
            headline: '[ข่าวโลก] ดวงดาวแห่งการจุติส่องสว่างเหนือฟากฟ้าราชอาณาจักรเอลโดรา',
            category: 'kingdom',
            newsFilterCategory: 'Kingdom',
            location: 'นครหลวงโซลาริส',
            impactSummary: 'เริ่มต้นบันทึกประวัติศาสตร์บทใหม่ของทวีปเอลโดรา'
          }
        ],
        historicalLog: ['ปีที่ 0: จุดเริ่มต้นชีวิตใหม่ในราชอาณาจักรเอลโดรา'],
        historicalEvents: [initHistory]
      };
    }

    const initHunterHistory: WorldHistoricalEventRecord = {
      id: 'hist_init_hunter_0',
      eventId: 'world_genesis_hunter',
      worldMonth: 0,
      year: 0,
      location: 'มหานครนีโอ-แบงค็อก',
      actors: ['สหพันธรัฐเอเชียตะวันออก'],
      title: 'ยุคสันติภาพเทคโนโลยีสมัยใหม่ก่อนอุบัติการณ์เกต',
      summary: 'มหานครนีโอ-แบงค็อกเติบโตทางเศรษฐกิจอย่างมั่นคงก่อนการเปิดออกของรอยแยกมิติแห่งแรก',
      worldEffects: ['เสถียรภาพเริ่มต้น 82%', 'เศรษฐกิจเริ่มต้น 76%'],
      category: 'economy'
    };

    return {
      worldId: 'world_hunter_neobangkok',
      worldType: 'hunter',
      worldMonth: 0,
      era: 'ยุคสมัยใหม่ (ก่อนอุบัติการณ์เกต)',
      stability: 82,
      economy: 76,
      threatLevel: 10, // Low before Age 12 First Gate Opening
      warTension: 15,
      politicalTension: 15,
      dungeonActivity: 0,
      gateActivity: 0,
      publicSafety: 85,
      primaryCityName: 'มหานครนีโอ-แบงค็อก',
      kingdomOrNationName: 'สหพันธรัฐเอเชียตะวันออก',
      regions: structuredClone(INITIAL_WORLD_REGIONS.hunter),
      factions: structuredClone(INITIAL_FACTIONS.hunter),
      worldFlags: {},
      activeCrises: [],
      activeGates: [],
      firstGateOpened: false,
      populationStats: {
        totalPopulation: 6090000,
        activeCombatantsOrHunters: 0, // 0 Hunters before Age 12 First Gate Opening!
        civilianWorkforce: 4450000,
        guildAffiliatedCount: 0,
        rankBreakdown: { NONE: 6090000 }
      },
      worldNews: [
        {
          id: 'news_init_hunter',
          tick: 0,
          year: 0,
          month: 0,
          headline: '[ข่าวโลก] มหานครนีโอ-แบงค็อกขยายตัวทางเศรษฐกิจท่ามกลางยุคเทคโนโลยีสมัยใหม่',
          category: 'economy',
          newsFilterCategory: 'World Events',
          location: 'มหานครนีโอ-แบงค็อก',
          impactSummary: 'โลกยังคงสงบสุขก่อนการมาถึงของรอยแยกมิติแห่งแรก'
        }
      ],
      historicalLog: ['ปีที่ 0: โลกยุคปัจจุบันก่อนอุบัติการณ์เกตแห่งแรก'],
      historicalEvents: [initHunterHistory]
    };
  }

  /**
   * Ensures all Phase 4 WorldState fields exist on older saves (Save Migration v4.0.0)
   */
  public static ensurePhase4WorldFields(state: GameState): void {
    const { world } = state;
    const worldType = world.worldType;
    if (!world.worldId) {
      world.worldId = worldType === 'isekai' ? 'world_isekai_eldora' : 'world_hunter_neobangkok';
    }
    world.worldMonth = state.tick;
    if (typeof world.politicalTension !== 'number') {
      world.politicalTension = world.warTension;
    }
    if (!world.regions || world.regions.length === 0) {
      world.regions = structuredClone(INITIAL_WORLD_REGIONS[worldType]);
    }
    if (!world.worldFlags) world.worldFlags = {};
    if (!world.activeCrises) world.activeCrises = [];
    if (!world.activeGates) world.activeGates = [];
    if (!world.historicalEvents) world.historicalEvents = [];
    if (typeof world.firstGateOpened !== 'boolean') {
      world.firstGateOpened =
        worldType === 'isekai' || Math.floor(state.character.ageMonths / 12) >= 12;
    }
    if (!world.era) {
      world.era =
        worldType === 'isekai'
          ? 'ศักราชศิลาดาราที่ 412'
          : world.firstGateOpened
          ? 'ยุคสมัยแห่งเกตและฮันเตอร์'
          : 'ยุคสมัยใหม่ (ก่อนอุบัติการณ์เกต)';
    }
    if (!world.populationStats) {
      world.populationStats = {
        totalPopulation: world.regions.reduce((acc, r) => acc + r.population, 0),
        activeCombatantsOrHunters: world.firstGateOpened ? 1200 : 0,
        civilianWorkforce: 850000,
        guildAffiliatedCount: world.firstGateOpened ? 780 : 0,
        rankBreakdown: { E: 420, D: 250, C: 110, B: 45, A: 12, S: 3 }
      };
    }
    if (!state.worldHistory) {
      state.worldHistory = world.historicalEvents;
    }
    if (!state.pendingWorldEvents) {
      state.pendingWorldEvents = [];
    }
  }

  /**
   * Section 2: Executes the 10-step Living World Monthly Pipeline (1 Tick = 1 Month).
   * Called strictly once per month inside LifeSimulationEngine.processOneMonthTick.
   */
  public static simulateMonthlyWorld(state: GameState, rng: SeededRNG): WorldNewsItem | null {
    this.ensurePhase4WorldFields(state);
    const { world, character } = state;
    world.worldMonth = state.tick;
    const ageYears = Math.floor(character.ageMonths / 12);
    const month = character.ageMonths % 12;

    // =====================================================
    // SPECIAL TIMELINE MILESTONE: HUNTER WORLD FIRST GATE AT AGE 12 MONTH 0
    // =====================================================
    if (world.worldType === 'hunter' && ageYears === 12 && month === 0 && !world.firstGateOpened) {
      world.firstGateOpened = true;
      world.era = 'ยุคสมัยแห่งเกตและฮันเตอร์ (ปีที่ 1)';
      world.gateActivity = 58;
      world.threatLevel = 52;
      world.stability -= 16;
      world.publicSafety -= 18;
      world.worldFlags!['first_gate_cataclysm'] = true;

      // Activate initial Hunter Guild Leaders to awakened Rank A/S Hunters
      for (const fac of world.factions) {
        if (fac.leaderNpcId) {
          const leader = state.npcs.find((n) => n.id === fac.leaderNpcId && n.alive);
          if (leader) {
            leader.awakened = true;
            leader.rank = fac.type === 'guild' || fac.type === 'association' ? 'S' : 'A';
            leader.stats.power = Math.max(leader.stats.power, 98);
          }
        }
      }

      // Spawn the first 2 gates in Neo-Bangkok and East Bay
      this.spawnNewWorldGate(state, rng, 'E', 'Normal Gate');
      this.spawnNewWorldGate(state, rng, 'D', 'Normal Gate');

      const cataclysmNews: WorldNewsItem = {
        id: `news_gate_zero_${state.tick}`,
        tick: state.tick,
        year: ageYears,
        month,
        headline:
          '[ข่าวโลก] ด่วนที่สุด! รอยแยกมิติ "Gate" เปิดออกทั่วโลกเป็นครั้งแรก มอนสเตอร์ทะลักและมนุษย์เริ่มตื่นพลัง!',
        category: 'catastrophe',
        newsFilterCategory: 'Gate',
        location: 'มหานครนีโอ-แบงค็อก',
        actors: ['สมาคมฮันเตอร์แห่งชาติ'],
        impactSummary:
          'เข้าสู่ยุคสมัยแห่งฮันเตอร์อย่างเป็นทางการ · กิจกรรมเกตและระดับภัยคุกคามเพิ่มขึ้น'
      };
      this.pushNews(world, cataclysmNews);
      this.recordHistoricalEvent(world, {
        id: `hist_gate_zero_${state.tick}`,
        eventId: 'hunter_first_gate_cataclysm',
        worldMonth: state.tick,
        year: ageYears,
        location: 'ทั่วโลก / มหานครนีโอ-แบงค็อก',
        actors: ['มนุษยชาติ', 'สมาคมฮันเตอร์แห่งชาติ'],
        title: 'อุบัติการณ์รอยแยกมิติเกตแห่งแรก (First Gate Day)',
        summary: 'รอยแยกมิติเปิดออกเป็นครั้งแรกในประวัติศาสตร์ มนุษย์บางส่วนเริ่มตื่นพลังเป็นฮันเตอร์',
        worldEffects: ['เริ่มต้นยุคสมัยฮันเตอร์', 'ความถี่เกต +58', 'เสถียรภาพ -16'],
        category: 'catastrophe'
      });
      this.updateTier3PopulationStats(state);
      this.clampWorldMetrics(world);
      return cataclysmNews;
    }

    // Update Era string periodically
    if (world.worldType === 'hunter' && world.firstGateOpened) {
      world.era = `ยุคสมัยแห่งเกต ปีที่ ${Math.max(1, ageYears - 11)}`;
    } else if (world.worldType === 'isekai') {
      world.era = `ศักราชศิลาดาราที่ ${412 + ageYears}`;
    }

    // =====================================================
    // STEP 1, 2, 3: GRADUAL ECONOMY, STABILITY & THREAT UPDATE (Section 13)
    // =====================================================
    this.updateMonthlyMacroMetrics(state, rng);

    // =====================================================
    // STEP 4 & 6: AUTONOMOUS FACTION, KINGDOM & GUILD DECISIONS (Section 9, 10, 12)
    // =====================================================
    const factionNews = this.processAutonomousFactions(state, rng, ageYears, month);

    // =====================================================
    // STEP 5 & 7: GLOBAL GATE / DUNGEON EVOLUTION & NPC CLEARANCE (Section 11)
    // =====================================================
    const gateNews = this.processGlobalGateAndDungeonEvolution(state, rng, ageYears, month);

    // =====================================================
    // STEP 8: WORLD MACRO EVENTS FROM 36-EVENT CATALOG (Section 14)
    // =====================================================
    let macroNews: WorldNewsItem | null = null;
    if (!factionNews && !gateNews && rng.chance(0.14)) {
      macroNews = this.evaluateAndTriggerWorldMacroEvent(state, rng, ageYears, month);
    }

    // =====================================================
    // STEP 9 & 10: UPDATE REGIONS & TIER 3 ABSTRACT POPULATION
    // =====================================================
    this.updateRegionalMetricsAndLeaderSync(state);
    this.updateTier3PopulationStats(state);
    this.clampWorldMetrics(world);

    return gateNews || factionNews || macroNews;
  }

  /**
   * Section 13: Lightweight World Economy & Stability Formula
   * monthlyEconomyChange = economicMomentum + policyEffect + tradeEffect - crisisPenalty
   */
  public static updateMonthlyMacroMetrics(state: GameState, rng: SeededRNG): void {
    const { world } = state;
    const activeCrisisCount = (world.activeCrises || []).filter((c) => !c.resolved).length;

    const economicMomentum = world.stability >= 65 ? 0.35 : world.stability <= 35 ? -0.45 : 0.05;
    const tradePolicies = world.factions.filter(
      (f) =>
        f.status !== 'collapsed' &&
        (f.currentPolicy?.includes('การค้า') || f.currentPolicy?.includes('เศรษฐกิจ'))
    ).length;
    const policyEffect = tradePolicies * 0.15;
    const tradeEffect = world.warTension < 45 ? 0.25 : -0.35;
    const crisisPenalty = activeCrisisCount * 0.45 + (world.threatLevel > 70 ? 0.4 : 0);

    const rawEconDelta =
      economicMomentum + policyEffect + tradeEffect - crisisPenalty + rng.nextFloat(-0.6, 0.6);
    const boundedEconDelta = Math.max(-2.5, Math.min(2.5, rawEconDelta));
    world.economy += boundedEconDelta;

    // Stability change
    const stabilityMomentum =
      (world.economy >= 55 ? 0.25 : -0.3) +
      (world.publicSafety >= 60 ? 0.25 : -0.35) -
      activeCrisisCount * 0.4;
    const boundedStabDelta = Math.max(
      -2.5,
      Math.min(2.5, stabilityMomentum + rng.nextFloat(-0.5, 0.5))
    );
    world.stability += boundedStabDelta;

    // Threat & Activity drift (mean-reverting toward equilibrium so Threat never grows infinitely)
    if (world.worldType === 'isekai') {
      const targetDungeon = 45;
      world.dungeonActivity +=
        (targetDungeon - world.dungeonActivity) * 0.05 + rng.nextFloat(-1.1, 1.2);
      const targetThreat = 38 + (world.dungeonActivity - 45) * 0.3;
      world.threatLevel += (targetThreat - world.threatLevel) * 0.06 + rng.nextFloat(-0.9, 1.0);
    } else if (world.firstGateOpened) {
      const activeGateCount = (world.activeGates || []).filter((g) => g.status !== 'CLEARED').length;
      const targetGateAct = Math.min(85, 35 + activeGateCount * 8);
      world.gateActivity += (targetGateAct - world.gateActivity) * 0.08 + rng.nextFloat(-1.0, 1.2);
      const targetThreat = 35 + activeGateCount * 6;
      world.threatLevel += (targetThreat - world.threatLevel) * 0.07 + rng.nextFloat(-0.9, 1.0);
    }

    // Political / War Tension mean reversion unless active war
    const hasActiveWar = world.factions.some((f) => (f.atWarWith?.length || 0) > 0);
    if (!hasActiveWar) {
      world.warTension += (30 - world.warTension) * 0.04 + rng.nextFloat(-0.8, 0.9);
    }
    world.politicalTension = world.warTension;

    // Public Safety follows Stability & Threat
    const targetSafety = Math.max(20, Math.min(92, 85 - world.threatLevel * 0.45 + (world.stability - 50) * 0.3));
    world.publicSafety += (targetSafety - world.publicSafety) * 0.08 + rng.nextFloat(-0.6, 0.6);
  }

  /**
   * Section 9, 10 & 12: Autonomous Faction Decision Engine (Kingdoms & Hunter Guilds)
   * Uses utility-based evaluation and 4-10 month cooldowns so factions act meaningfully.
   */
  public static processAutonomousFactions(
    state: GameState,
    rng: SeededRNG,
    year: number,
    month: number
  ): WorldNewsItem | null {
    const { world } = state;
    let latestNews: WorldNewsItem | null = null;

    for (const fac of world.factions) {
      if (fac.status === 'collapsed') continue;

      // Ensure leader is alive; if dead, immediately run succession (Section 10 & 18)
      if (fac.leaderNpcId) {
        const leader = state.npcs.find((n) => n.id === fac.leaderNpcId);
        if (leader && !leader.alive) {
          RelationshipEngine.handleFactionLeaderSuccession(state, fac, leader.name, rng);
        }
      }

      if ((fac.actionCooldownUntilTick || 0) > state.tick) continue;

      // Evaluate autonomous decision once cooldown expires
      if (!rng.chance(0.28)) continue;

      if (fac.type === 'kingdom') {
        const news = this.executeKingdomDecision(state, fac, rng, year, month);
        if (news && !latestNews) latestNews = news;
      } else if (fac.type === 'guild') {
        const news = this.executeGuildDecision(state, fac, rng, year, month);
        if (news && !latestNews) latestNews = news;
      } else {
        fac.actionCooldownUntilTick = state.tick + 6;
        fac.treasury = Math.max(500, (fac.treasury || 5000) + Math.round(world.economy * 4));
      }
    }

    return latestNews;
  }

  /**
   * Section 9: Isekai Kingdom Simulation (Taxes, Economic Policy, Alliances, War Declaration & Peace Treaty)
   */
  public static executeKingdomDecision(
    state: GameState,
    kingdom: FactionState,
    rng: SeededRNG,
    year: number,
    month: number
  ): WorldNewsItem | null {
    const { world } = state;
    if (!kingdom.atWarWith) kingdom.atWarWith = [];
    if (!kingdom.alliedWith) kingdom.alliedWith = [];
    if (!kingdom.history) kingdom.history = [];
    if (typeof kingdom.treasury !== 'number') kingdom.treasury = 6000;
    if (typeof kingdom.militaryStrength !== 'number') kingdom.militaryStrength = 70;
    if (typeof kingdom.stability !== 'number') kingdom.stability = 70;

    // 1. If currently at war, resolve a war campaign or negotiate peace treaty
    if (kingdom.atWarWith.length > 0) {
      const enemyId = kingdom.atWarWith[0];
      const enemy = world.factions.find((f) => f.id === enemyId);
      kingdom.actionCooldownUntilTick = state.tick + 6;

      if (!enemy || enemy.status === 'collapsed') {
        kingdom.atWarWith = [];
        return null;
      }

      const ourScore =
        kingdom.militaryStrength * 0.45 +
        kingdom.stability * 0.25 +
        (kingdom.treasury / 150) * 0.2 +
        kingdom.alliedWith.length * 8 +
        rng.nextFloat(-8, 8);
      const enemyScore =
        (enemy.militaryStrength || 65) * 0.45 +
        (enemy.stability || 65) * 0.25 +
        ((enemy.treasury || 5000) / 150) * 0.2 +
        (enemy.alliedWith?.length || 0) * 8 +
        rng.nextFloat(-8, 8);

      // Peace Treaty if war exhausted treasury or tension drops
      if (kingdom.treasury < 2500 || (enemy.treasury || 5000) < 2500 || rng.chance(0.45)) {
        kingdom.atWarWith = kingdom.atWarWith.filter((id) => id !== enemy.id);
        enemy.atWarWith = (enemy.atWarWith || []).filter((id) => id !== kingdom.id);
        kingdom.currentPolicy = 'ฟื้นฟูเศรษฐกิจหลังสงครามและลงนามสนธิสัญญาสันติภาพ';
        enemy.currentPolicy = 'ฟื้นฟูบ้านเมืองหลังสนธิสัญญาหยุดยิง';
        world.warTension = Math.max(15, world.warTension - 16);
        world.stability = Math.min(100, world.stability + 7);

        // Resolve active war crisis
        for (const cr of world.activeCrises || []) {
          if (cr.category === 'war' && !cr.resolved) {
            cr.resolved = true;
            cr.resolvedAtTick = state.tick;
            cr.resolutionSummary = `${kingdom.name} และ ${enemy.name} ลงนามสนธิสัญญาสันติภาพ`;
          }
        }

        const winner = ourScore >= enemyScore ? kingdom : enemy;
        const loser = ourScore >= enemyScore ? enemy : kingdom;
        winner.influence = Math.min(100, winner.influence + 6);
        loser.influence = Math.max(15, loser.influence - 5);

        const headline = `[ข่าวอาณาจักร] ${kingdom.name} และ ${enemy.name} ลงนามสนธิสัญญาสันติภาพ ยุติสงครามชายแดน!`;
        const summary = `${winner.name} ได้เปรียบในข้อตกลง · ความตึงเครียดสงครามลดลง -16`;
        kingdom.history.unshift(`ปีที่ ${year}: ลงนามสนธิสัญญาสันติภาพกับ ${enemy.name}`);
        this.recordHistoricalEvent(world, {
          id: `hist_peace_${state.tick}_${kingdom.id}`,
          eventId: 'kingdom_peace_treaty',
          worldMonth: state.tick,
          year,
          location: kingdom.territory?.[0] || world.primaryCityName,
          actors: [kingdom.name, enemy.name],
          title: `สนธิสัญญาสันติภาพ ${kingdom.name} – ${enemy.name}`,
          summary,
          worldEffects: ['ความตึงเครียดสงคราม -16', 'เสถียรภาพ +7'],
          category: 'war'
        });
        const news: WorldNewsItem = {
          id: `news_peace_${state.tick}_${kingdom.id}`,
          tick: state.tick,
          year,
          month,
          headline,
          category: 'war',
          newsFilterCategory: 'Kingdom',
          location: kingdom.territory?.[0] || world.primaryCityName,
          actors: [kingdom.name, enemy.name],
          impactSummary: summary
        };
        this.pushNews(world, news);
        return news;
      }

      // Ongoing war battle
      kingdom.treasury = Math.max(800, kingdom.treasury - 650);
      enemy.treasury = Math.max(800, (enemy.treasury || 5000) - 650);
      if (ourScore > enemyScore) {
        kingdom.influence = Math.min(100, kingdom.influence + 3);
        enemy.militaryStrength = Math.max(25, (enemy.militaryStrength || 65) - 5);
      } else {
        enemy.influence = Math.min(100, enemy.influence + 3);
        kingdom.militaryStrength = Math.max(25, kingdom.militaryStrength - 5);
      }
      return null;
    }

    // 2. Not at war: Utility-based choice between Economic Policy, Military Buildup, Alliance, or War Declaration
    const rivalKingdoms = world.factions.filter(
      (f) => f.type === 'kingdom' && f.id !== kingdom.id && f.status !== 'collapsed'
    );
    const worstRival = rivalKingdoms.sort(
      (a, b) => (kingdom.relations?.[a.id] ?? 0) - (kingdom.relations?.[b.id] ?? 0)
    )[0];

    const relationWithWorst = worstRival ? kingdom.relations?.[worstRival.id] ?? 0 : 0;
    const canDeclareWar =
      worstRival &&
      world.warTension >= 58 &&
      relationWithWorst <= -20 &&
      kingdom.militaryStrength >= 68 &&
      kingdom.treasury >= 4500 &&
      rng.chance(0.25);

    if (canDeclareWar && worstRival) {
      kingdom.actionCooldownUntilTick = state.tick + 10;
      kingdom.atWarWith.push(worstRival.id);
      if (!worstRival.atWarWith) worstRival.atWarWith = [];
      if (!worstRival.atWarWith.includes(kingdom.id)) {
        worstRival.atWarWith.push(kingdom.id);
      }
      const warCauses = [
        'ข้อพิพาทพรมแดนและสิทธิ์เหมืองแร่มิธริล',
        'ความขัดแย้งทางการค้าและภาษีศุลกากร',
        'การตอบโต้ทางทหารบริเวณป้อมปราการชายแดน'
      ];
      const cause = rng.pick(warCauses);
      kingdom.currentPolicy = `ระดมสรรพกำลังทำสงครามกับ ${worstRival.name}`;
      world.warTension = Math.min(100, world.warTension + 14);
      world.stability = Math.max(15, world.stability - 8);

      world.activeCrises?.push({
        id: `crisis_war_${state.tick}`,
        title: `สงครามระหว่าง ${kingdom.name} และ ${worstRival.name}`,
        category: 'war',
        location: kingdom.territory?.[0] || world.primaryCityName,
        severity: 72,
        startedAtTick: state.tick,
        involvedFactionIds: [kingdom.id, worstRival.id],
        cause,
        resolved: false
      });

      const headline = `[ข่าวอาณาจักร] ${kingdom.name} ประกาศสงครามกับ ${worstRival.name} จาก${cause}!`;
      const summary = 'ความตึงเครียดสงคราม +14 · เสถียรภาพ -8 · ราคาเสบียงและยุทธภัณฑ์พุ่งสูง';
      kingdom.history.unshift(`ปีที่ ${year}: ประกาศสงครามกับ ${worstRival.name} (${cause})`);

      this.recordHistoricalEvent(world, {
        id: `hist_war_${state.tick}_${kingdom.id}`,
        eventId: 'kingdom_war_declared',
        worldMonth: state.tick,
        year,
        location: kingdom.territory?.[0] || world.primaryCityName,
        actors: [kingdom.name, worstRival.name],
        title: `การปะทุของสงคราม: ${kingdom.name} ปะทะ ${worstRival.name}`,
        summary: `สาเหตุ: ${cause}`,
        worldEffects: ['ความตึงเครียดสงคราม +14', 'เสถียรภาพ -8'],
        category: 'war'
      });

      const news: WorldNewsItem = {
        id: `news_war_${state.tick}_${kingdom.id}`,
        tick: state.tick,
        year,
        month,
        headline,
        category: 'war',
        newsFilterCategory: 'Kingdom',
        location: kingdom.territory?.[0] || world.primaryCityName,
        actors: [kingdom.name, worstRival.name],
        impactSummary: summary
      };
      this.pushNews(world, news);
      return news;
    }

    // Peaceful policy update (cooldown 6 months)
    kingdom.actionCooldownUntilTick = state.tick + 6;
    if (kingdom.treasury < 5500 || world.economy < 58) {
      kingdom.currentPolicy = 'ลดภาษีพาณิชย์และกระตุ้นเศรษฐกิจภายในอาณาจักร';
      kingdom.treasury += 550;
      kingdom.wealth = Math.min(100, kingdom.wealth + 2);
      world.economy = Math.min(100, world.economy + 1.5);
    } else if (world.threatLevel >= 55) {
      kingdom.currentPolicy = 'เสริมกำลังกองทัพและสนับสนุนสมาคมนักผจญภัยปราบอสูร';
      kingdom.militaryStrength = Math.min(100, kingdom.militaryStrength + 3);
      world.threatLevel = Math.max(10, world.threatLevel - 2);
    } else {
      kingdom.currentPolicy = 'พัฒนาโครงสร้างพื้นฐานและเชื่อมสัมพันธไมตรีกับพันธมิตร';
      kingdom.stability = Math.min(100, kingdom.stability + 2);
      kingdom.influence = Math.min(100, kingdom.influence + 1);
    }

    this.updateFactionStatusBadge(kingdom);
    return null;
  }

  /**
   * Section 10: Hunter Guild & Adventurer Guild Simulation
   * Recruitment, Gate Raids, Competition, Guild Level Growth based on actual performance!
   */
  public static executeGuildDecision(
    state: GameState,
    guild: FactionState,
    rng: SeededRNG,
    year: number,
    month: number
  ): WorldNewsItem | null {
    const { world } = state;
    // Before Age 12 First Gate Opening in Hunter world, Hunter Guilds only do corporate prep
    if (world.worldType === 'hunter' && !world.firstGateOpened) {
      guild.actionCooldownUntilTick = state.tick + 6;
      return null;
    }

    guild.actionCooldownUntilTick = state.tick + 5;
    if (!guild.history) guild.history = [];
    if (typeof guild.treasury !== 'number') guild.treasury = 5500;
    if (typeof guild.guildLevel !== 'number') guild.guildLevel = 3;
    if (typeof guild.membersCount !== 'number') guild.membersCount = 120;

    // 1. Recruit un-affiliated or rising Hunters/Adventurers
    if (guild.membersCount < 160 && guild.treasury >= 2500 && rng.chance(0.45)) {
      const gained = rng.nextInt(4, 12);
      guild.membersCount += gained;
      guild.treasury -= 200;
      guild.militaryStrength = Math.min(100, (guild.militaryStrength || 65) + 2);
      guild.currentPolicy = `เปิดรับสมัครสมาชิกใหม่ (+${gained} คน) และยกระดับทีมเรด`;
    }

    // 2. Compete or form alliance with another guild
    const otherGuilds = world.factions.filter(
      (f) => f.type === 'guild' && f.id !== guild.id && f.status !== 'collapsed'
    );
    if (otherGuilds.length > 0 && rng.chance(0.3)) {
      const target = rng.pick(otherGuilds);
      const rel = guild.relations?.[target.id] ?? 0;
      if (rel >= 25) {
        guild.currentPolicy = `ลงนามข้อตกลงเรดร่วมกับ ${target.name}`;
        guild.influence = Math.min(100, guild.influence + 2);
        target.influence = Math.min(100, target.influence + 2);
      } else if (rel <= -15) {
        guild.currentPolicy = `แข่งขันชิงสัมปทานพื้นที่เกตกับ ${target.name}`;
        if ((guild.militaryStrength || 70) >= (target.militaryStrength || 70)) {
          guild.influence = Math.min(100, guild.influence + 3);
          guild.treasury += 450;
          target.influence = Math.max(10, target.influence - 2);
        } else {
          target.influence = Math.min(100, target.influence + 3);
          guild.influence = Math.max(10, guild.influence - 2);
        }
      }
    }

    // 3. Guild Level promotion based on actual earned wealth, influence & military performance (Section 10)
    const nextLevelThreshold = (guild.guildLevel || 3) * 1450;
    if (
      (guild.guildLevel || 3) < 10 &&
      guild.treasury >= nextLevelThreshold &&
      guild.influence >= (guild.guildLevel || 3) * 11
    ) {
      guild.guildLevel = (guild.guildLevel || 3) + 1;
      guild.treasury -= 600;
      const msg = `[ข่าวกิลด์] ${guild.name} สร้างผลงานโดดเด่นจนได้รับการยกระดับเป็น Guild Level ${guild.guildLevel}!`;
      guild.history.unshift(`ปีที่ ${year}: เลื่อนระดับกิลด์เป็น Lv.${guild.guildLevel}`);
      const news: WorldNewsItem = {
        id: `news_glevel_${state.tick}_${guild.id}`,
        tick: state.tick,
        year,
        month,
        headline: msg,
        category: 'guild',
        newsFilterCategory: 'Guild',
        location: guild.territory?.[0] || world.primaryCityName,
        actors: [guild.name, guild.leaderName || ''],
        impactSummary: `อิทธิพลกิลด์ ${guild.influence}% · สมาชิก ${guild.membersCount} คน`
      };
      this.pushNews(world, news);
      this.updateFactionStatusBadge(guild);
      return news;
    }

    this.updateFactionStatusBadge(guild);
    return null;
  }

  /**
   * Section 11: Global Gate & Dungeon Evolution
   * - Gates appear after Age 12 First Gate Opening
   * - NPCs & Guilds clear gates using realistic combat power checks (low guilds cannot clear Rank S!)
   * - Un-cleared gates with high instability trigger Dungeon Break
   */
  public static processGlobalGateAndDungeonEvolution(
    state: GameState,
    rng: SeededRNG,
    year: number,
    month: number
  ): WorldNewsItem | null {
    const { world } = state;
    if (world.worldType === 'hunter' && !world.firstGateOpened) {
      return null;
    }
    if (!world.activeGates) world.activeGates = [];

    let generatedNews: WorldNewsItem | null = null;
    const openGates = world.activeGates.filter((g) => g.status !== 'CLEARED');

    // 1. Update existing open gates: increase instability & allow autonomous Guild/NPC teams to raid them
    for (const gate of openGates) {
      gate.monthsActive += 1;
      gate.instability = Math.min(100, gate.instability + rng.nextInt(14, 26));
      if (gate.instability >= 70 && gate.status === 'OPEN') {
        gate.status = 'UNSTABLE';
      }

      // Autonomous Guild / NPC Raid Attempt
      const activeGuilds = world.factions.filter(
        (f) =>
          (f.type === 'guild' || f.type === 'order') &&
          f.status !== 'collapsed' &&
          (f.militaryStrength || 60) >= 35
      );

      if (activeGuilds.length > 0 && rng.chance(0.55)) {
        // Pick the strongest guild in or near the region
        const raidGuild = activeGuilds.sort(
          (a, b) => (b.militaryStrength || 60) - (a.militaryStrength || 60)
        )[0];
        const leader = state.npcs.find((n) => n.id === raidGuild.leaderNpcId && n.alive);
        const guildRaidPower =
          (raidGuild.militaryStrength || 65) * 0.85 +
          (leader ? leader.stats.power * 0.45 : 20) +
          (raidGuild.guildLevel || 3) * 4;

        // Section 11: Low-level guilds cannot routinely clear S-rank gates!
        const powerRatio = guildRaidPower / Math.max(25, gate.difficulty);
        const clearChance =
          powerRatio >= 1.15
            ? 0.88
            : powerRatio >= 0.95
            ? 0.62
            : powerRatio >= 0.8
            ? 0.28
            : 0.03;

        if (rng.chance(clearChance)) {
          gate.status = 'CLEARED';
          gate.clearedByActorName = leader
            ? `${raidGuild.name} (นำโดย ${leader.name})`
            : raidGuild.name;
          gate.clearedAtTick = state.tick;

          raidGuild.treasury = (raidGuild.treasury || 5000) + gate.difficulty * 8;
          raidGuild.influence = Math.min(100, raidGuild.influence + 2);
          world.threatLevel = Math.max(10, world.threatLevel - 4);
          world.publicSafety = Math.min(100, world.publicSafety + 3);

          if (gate.rank === 'A' || gate.rank === 'S') {
            const headline =
              world.worldType === 'hunter'
                ? `[ข่าวเกต] สมาคมฮันเตอร์ประกาศว่า ${gate.name} (Rank ${gate.rank}) ถูกเคลียร์โดย ${gate.clearedByActorName}!`
                : `[ข่าวดันเจี้ยน] ${gate.clearedByActorName} พิชิต ${gate.name} (Rank ${gate.rank}) สำเร็จ!`;
            generatedNews = {
              id: `news_gate_clear_${state.tick}_${gate.id}`,
              tick: state.tick,
              year,
              month,
              headline,
              category: 'gate',
              newsFilterCategory: 'Gate',
              location: gate.regionName,
              actors: [raidGuild.name, ...(leader ? [leader.name] : [])],
              impactSummary: `ระดับภัยคุกคาม -4 · ความปลอดภัย +3 · ${raidGuild.name} ได้รับชื่อเสียงและหินเวท`
            };
            this.pushNews(world, generatedNews);
            if (gate.rank === 'S') {
              this.recordHistoricalEvent(world, {
                id: `hist_s_clear_${state.tick}_${gate.id}`,
                eventId: 'npc_s_gate_cleared',
                worldMonth: state.tick,
                year,
                location: gate.regionName,
                actors: [raidGuild.name, ...(leader ? [leader.name] : [])],
                title: `การพิชิตเกตระดับ Rank S: ${gate.name}`,
                summary: `${gate.clearedByActorName} ปิดผนึก ${gate.name} สำเร็จ`,
                worldEffects: ['ภัยคุกคามลดลง', 'อิทธิพลกิลด์เพิ่มขึ้น'],
                category: 'gate'
              });
            }
          }
          continue;
        }
      }

      // 2. Check Dungeon Break if gate was not cleared and instability hit 100
      if (gate.instability >= 100 && gate.status !== 'CLEARED') {
        gate.status = 'CLEARED'; // Break happens and emergency forces suppress it after damage
        const dmgScale = gate.rank === 'S' ? 14 : gate.rank === 'A' ? 10 : 6;
        world.publicSafety = Math.max(10, world.publicSafety - dmgScale);
        world.economy = Math.max(10, world.economy - Math.round(dmgScale * 0.6));
        world.stability = Math.max(10, world.stability - Math.round(dmgScale * 0.6));

        const reg = world.regions?.find((r) => r.id === gate.regionId);
        if (reg) {
          reg.population = Math.max(50000, reg.population - dmgScale * 250);
          reg.economy = Math.max(15, reg.economy - dmgScale);
          reg.stability = Math.max(15, reg.stability - dmgScale);
        }

        const headline = `[ข่าวเกต/ดันเจี้ยนเบรก] ${gate.name} (Rank ${gate.rank}) ใน ${gate.regionName} เกิด Dungeon Break! กองกำลังป้องกันเร่งเข้าสกัดกั้น`;
        const summary = `ความปลอดภัย -${dmgScale} · เศรษฐกิจและเสถียรภาพในพื้นที่ได้รับผลกระทบ`;
        generatedNews = {
          id: `news_dbreak_${state.tick}_${gate.id}`,
          tick: state.tick,
          year,
          month,
          headline,
          category: 'catastrophe',
          newsFilterCategory: 'Gate',
          location: gate.regionName,
          impactSummary: summary
        };
        this.pushNews(world, generatedNews);
        this.recordHistoricalEvent(world, {
          id: `hist_dbreak_${state.tick}_${gate.id}`,
          eventId: 'regional_dungeon_break',
          worldMonth: state.tick,
          year,
          location: gate.regionName,
          actors: [gate.name],
          title: `อุบัติการณ์ดันเจี้ยนเบรก: ${gate.name} (Rank ${gate.rank})`,
          summary,
          worldEffects: [`ความปลอดภัย -${dmgScale}`, `ประชากรและเศรษฐกิจใน ${gate.regionName} เสียหาย`],
          category: 'gate'
        });
      }
    }

    // Keep activeGates list clean (retain open gates + last 8 cleared gates)
    const stillOpen = world.activeGates.filter((g) => g.status !== 'CLEARED');
    const recentlyCleared = world.activeGates
      .filter((g) => g.status === 'CLEARED')
      .slice(0, 8);
    world.activeGates = [...stillOpen, ...recentlyCleared];

    // 3. Spawn a new Gate/Dungeon if open count < 4 and chance passes
    if (stillOpen.length < 4 && rng.chance(0.32 + world.threatLevel / 250)) {
      const rankWeights: { item: RankTier; weight: number }[] = [
        { item: 'E', weight: 32 },
        { item: 'D', weight: 28 },
        { item: 'C', weight: 20 },
        { item: 'B', weight: 12 },
        { item: 'A', weight: 6 },
        { item: 'S', weight: world.threatLevel >= 60 ? 2 : 1 }
      ];
      const chosenRank = rng.weightedPick(rankWeights);
      const newGate = this.spawnNewWorldGate(state, rng, chosenRank);

      if ((chosenRank === 'A' || chosenRank === 'S') && !generatedNews) {
        generatedNews = {
          id: `news_gatespawn_${state.tick}_${newGate.id}`,
          tick: state.tick,
          year,
          month,
          headline:
            world.worldType === 'hunter'
              ? `[ข่าวเกต] ตรวจพบรอยแยกมิติระดับสูง "${newGate.name}" (Rank ${newGate.rank}) เปิดออกที่ ${newGate.regionName}!`
              : `[ข่าวดันเจี้ยน] เขาวงกตระดับสูง "${newGate.name}" (Rank ${newGate.rank}) ปะทุขึ้นที่ ${newGate.regionName}!`,
          category: 'gate',
          newsFilterCategory: 'Gate',
          location: newGate.regionName,
          impactSummary: `ระดับความยาก ${newGate.difficulty} · กิลด์ชั้นนำกำลังจัดเตรียมทีมสำรวจ`
        };
        this.pushNews(world, generatedNews);
      }
    }

    return generatedNews;
  }

  public static spawnNewWorldGate(
    state: GameState,
    rng: SeededRNG,
    rank: RankTier,
    forcedType?: ActiveWorldGateInstance['type']
  ): ActiveWorldGateInstance {
    const { world } = state;
    if (!world.activeGates) world.activeGates = [];
    const regions = world.regions || INITIAL_WORLD_REGIONS[world.worldType];
    const reg = rng.pick(regions);

    const diffMap: Partial<Record<RankTier, number>> = {
      F: 22,
      E: 32,
      D: 46,
      C: 62,
      B: 82,
      A: 102,
      S: 126
    };

    const gateNamesHunter = [
      'รอยแยกนครจักรกลร้าง',
      'เกตหุบเหวอสูรน้ำแข็ง',
      'เกตรังแมงมุมทมิฬ',
      'เกตวิหารอัศวินโลหิต',
      'เกตเหมืองคริสตัลคลั่ง',
      'เกตปราสาทราชันย์เงา'
    ];
    const gateNamesIsekai = [
      'เขาวงกตศิลาดาราโบราณ',
      'ถ้ำมังกรเพลิงบรรพกาล',
      'ซากวิหารเทพตกสวรรค์',
      'หุบเหวอสูรทมิฬ',
      'ป้อมปราการโกเล็มเหล็ก'
    ];

    const namePool = world.worldType === 'hunter' ? gateNamesHunter : gateNamesIsekai;
    const gateType =
      forcedType ||
      (rank === 'S' || rank === 'A'
        ? rng.pick(['Unstable Gate', 'Double Gate', 'Normal Gate'])
        : 'Normal Gate');

    const gate: ActiveWorldGateInstance = {
      id: `wgate_${state.tick}_${rng.nextInt(100, 999)}`,
      name: `${rng.pick(namePool)} (${reg.name.split(' ')[0]})`,
      regionId: reg.id,
      regionName: reg.name,
      location: reg.name,
      rank,
      type: gateType,
      gateType: gateType === 'Double Gate' ? 'Double Dungeon' : gateType === 'Unstable Gate' ? 'Red Gate' : 'Normal Gate',
      difficulty: diffMap[rank] || 40,
      instability: gateType === 'Unstable Gate' ? 40 : 15,
      instabilityPct: gateType === 'Unstable Gate' ? 40 : 15,
      spawnedAtTick: state.tick,
      monthsActive: 0,
      status: gateType === 'Unstable Gate' ? 'UNSTABLE' : 'OPEN'
    };

    Phase92AdventureEngine.enrichWorldGateWithPhase92Fields(state, gate);

    world.activeGates.unshift(gate);
    reg.activeGateCount = world.activeGates.filter(
      (g) => g.regionId === reg.id && g.status !== 'CLEARED'
    ).length;

    return gate;
  }

  /**
   * Section 14: Evaluates and triggers one of the 36+ structured World Macro Events
   */
  private static evaluateAndTriggerWorldMacroEvent(
    state: GameState,
    rng: SeededRNG,
    year: number,
    month: number
  ): WorldNewsItem | null {
    const { world } = state;
    const eligible = WORLD_MACRO_EVENTS.filter((ev) =>
      this.checkWorldMacroEventPreconditions(ev, state)
    );
    if (eligible.length === 0) return null;

    const chosen = rng.pick(eligible);
    const deltas: string[] = [];

    for (const [k, delta] of Object.entries(chosen.worldEffects)) {
      const key = k as keyof typeof chosen.worldEffects;
      if (typeof delta === 'number' && typeof world[key] === 'number') {
        (world[key] as number) += delta;
        deltas.push(`${key} ${delta > 0 ? '+' : ''}${delta}`);
      }
    }

    if (chosen.setWorldFlag) {
      if (!world.worldFlags) world.worldFlags = {};
      world.worldFlags[chosen.setWorldFlag] = true;
    }

    this.recordHistoricalEvent(world, {
      id: `hist_${chosen.id}_${state.tick}`,
      eventId: chosen.id,
      worldMonth: state.tick,
      year,
      location: chosen.location,
      actors: [world.kingdomOrNationName],
      title: chosen.title,
      summary: chosen.historicalSummary,
      worldEffects: deltas.length > 0 ? deltas : [chosen.impactSummary],
      category: chosen.category
    });

    const newsItem: WorldNewsItem = {
      id: `news_${chosen.id}_${state.tick}`,
      tick: state.tick,
      year,
      month,
      headline: chosen.headline,
      category: chosen.category,
      newsFilterCategory: chosen.newsFilterCategory,
      location: chosen.location,
      impactSummary: chosen.impactSummary
    };
    this.pushNews(world, newsItem);
    return newsItem;
  }

  public static checkWorldMacroEventPreconditions(
    ev: WorldMacroEventDefinition,
    state: GameState
  ): boolean {
    const { world } = state;
    if (ev.world !== 'common' && ev.world !== world.worldType) return false;
    if (ev.requiresFirstGateOpened && !world.firstGateOpened) return false;
    if (ev.minWorldMonth !== undefined && state.tick < ev.minWorldMonth) return false;
    if (ev.minEconomy !== undefined && world.economy < ev.minEconomy) return false;
    if (ev.maxEconomy !== undefined && world.economy > ev.maxEconomy) return false;
    if (ev.minStability !== undefined && world.stability < ev.minStability) return false;
    if (ev.maxStability !== undefined && world.stability > ev.maxStability) return false;
    if (ev.minThreat !== undefined && world.threatLevel < ev.minThreat) return false;
    if (ev.minWarTension !== undefined && world.warTension < ev.minWarTension) return false;
    return true;
  }

  private static updateRegionalMetricsAndLeaderSync(state: GameState): void {
    const { world } = state;
    if (!world.regions) return;

    for (const reg of world.regions) {
      const openGatesInReg = (world.activeGates || []).filter(
        (g) => g.regionId === reg.id && g.status !== 'CLEARED'
      ).length;
      reg.activeGateCount = openGatesInReg;
      reg.economy = Math.max(
        10,
        Math.min(100, Math.round(reg.economy * 0.85 + world.economy * 0.15))
      );
      reg.stability = Math.max(
        10,
        Math.min(100, Math.round(reg.stability * 0.85 + world.stability * 0.15))
      );
      reg.threatLevel = Math.max(
        5,
        Math.min(100, Math.round(world.threatLevel * 0.7 + openGatesInReg * 9))
      );
    }

    for (const fac of world.factions) {
      if (fac.leaderNpcId) {
        const leader = state.npcs.find((n) => n.id === fac.leaderNpcId && n.alive);
        if (leader) {
          fac.leaderName = leader.name;
        }
      }
      this.updateFactionStatusBadge(fac);
    }
  }

  private static updateFactionStatusBadge(fac: FactionState): void {
    if (fac.influence >= 72) fac.status = 'thriving';
    else if (fac.influence >= 30) fac.status = 'stable';
    else if (fac.influence >= 10) fac.status = 'declining';
    else fac.status = 'collapsed';
  }

  /**
   * Section 5: Updates Tier 3 Abstract Population stats
   */
  public static updateTier3PopulationStats(state: GameState): void {
    const { world, npcs } = state;
    const totalPop = (world.regions || []).reduce((acc, r) => acc + r.population, 0) || 1200000;
    const isHunterBeforeGate = world.worldType === 'hunter' && !world.firstGateOpened;

    if (isHunterBeforeGate) {
      world.populationStats = {
        totalPopulation: totalPop,
        activeCombatantsOrHunters: 0,
        civilianWorkforce: Math.round(totalPop * 0.72),
        guildAffiliatedCount: 0,
        rankBreakdown: { NONE: totalPop }
      };
      return;
    }

    const aliveCombatNpcs = npcs.filter((n) => n.alive && n.rank !== 'NONE');
    const guildMembersTotal = world.factions
      .filter((f) => f.type === 'guild' || f.type === 'order')
      .reduce((acc, f) => acc + (f.membersCount || 0), 0);

    const sCount = aliveCombatNpcs.filter((n) => n.rank === 'S' || n.rank === 'SS' || n.rank === 'SSS').length;
    const aCount = aliveCombatNpcs.filter((n) => n.rank === 'A').length + 14;

    world.populationStats = {
      totalPopulation: totalPop,
      activeCombatantsOrHunters: Math.max(guildMembersTotal + 250, aliveCombatNpcs.length * 25),
      civilianWorkforce: Math.round(totalPop * 0.7),
      guildAffiliatedCount: guildMembersTotal,
      rankBreakdown: {
        F: world.worldType === 'isekai' ? 480 : 0,
        E: 520,
        D: 310,
        C: 145,
        B: 52,
        A: aCount,
        S: Math.max(2, sCount)
      }
    };
  }

  /**
   * Section 16: Player World Influence Model (0 - 100 Scale)
   * Considers Fame, Career, Rank, Wealth, Faction Position, Relationships, Achievements, Story Flags.
   */
  public static calculatePlayerWorldInfluence(state: GameState): {
    score: number;
    tierLabel: string;
    breakdown: string[];
  } {
    const { character, world, npcs, storyFlags } = state;
    const fameScore = Math.min(28, character.stats.fame * 0.28);
    const rankScore = Math.min(24, getRankIndex(character.rank) * 3.4);
    const wealthScore = Math.min(14, Math.floor(character.stats.money / 180));
    const maxFacRep = Math.max(0, ...world.factions.map((f) => f.playerReputation));
    const facScore = Math.min(14, maxFacRep * 0.14);
    const leaderFriends = npcs.filter(
      (n) =>
        n.alive &&
        n.affection >= 45 &&
        world.factions.some((f) => f.leaderNpcId === n.id)
    ).length;
    const relScore = Math.min(10, leaderFriends * 4);
    const achieveScore = Math.min(
      10,
      character.achievements.length * 1.5 + Object.keys(storyFlags).length * 0.3
    );

    const total = Math.min(
      100,
      Math.round(fameScore + rankScore + wealthScore + facScore + relScore + achieveScore)
    );

    const tierLabel =
      total >= 75
        ? 'ผู้กำหนดชะตาโลก (World Shaper)'
        : total >= 50
        ? 'ผู้ทรงอิทธิพลระดับประเทศ (National Figure)'
        : total >= 25
        ? 'ผู้มีชื่อเสียงในวงการ (Recognized Power)'
        : 'พลเมืองทั่วไป (Ordinary Citizen)';

    return {
      score: total,
      tierLabel,
      breakdown: [
        `ชื่อเสียง +${Math.round(fameScore)}`,
        `ระดับแรงก์ +${Math.round(rankScore)}`,
        `ทรัพย์สิน +${Math.round(wealthScore)}`,
        `บารมีในองค์กร +${Math.round(facScore + relScore)}`
      ]
    };
  }

  /**
   * Section 16: Player Intentional Faction & World Intervention
   * Scaled realistically by Player World Influence, Combat Power, and Fame.
   */
  public static playerInterveneInFaction(
    state: GameState,
    factionId: string,
    mode: 'support' | 'oppose' | 'mediate_peace' | 'join_faction'
  ): { success: boolean; message: string } {
    this.ensurePhase4WorldFields(state);
    const fac = state.world.factions.find((f) => f.id === factionId);
    if (!fac) return { success: false, message: 'ไม่พบข้อมูลองค์กรนี้' };

    const power = RPGProgressionEngine.calculatePlayerCombatPower(state.character);
    const fame = state.character.stats.fame;
    const influence = this.calculatePlayerWorldInfluence(state).score;
    const ageYears = Math.floor(state.character.ageMonths / 12);

    if (mode === 'join_faction') {
      if (ageYears < 15) {
        return { success: false, message: 'ต้องมีอายุอย่างน้อย 15 ปีจึงจะเข้าสังกัดองค์กรได้' };
      }
      if (state.character.world === 'hunter' && fac.type === 'guild' && !state.world.firstGateOpened) {
        return { success: false, message: 'ยังไม่มีการเปิดรับฮันเตอร์เข้ากิลด์ก่อนเหตุการณ์เกตแรก' };
      }
      state.character.factionId = fac.id;
      state.character.factionRole = 'สมาชิกกิตติมศักดิ์';
      state.character.isGuildMember = true;
      fac.playerReputation = Math.min(100, fac.playerReputation + 10);
      return {
        success: true,
        message: `คุณเข้าร่วมสังกัด "${fac.name}" เรียบร้อยแล้ว! (ชื่อเสียงในองค์กร +10)`
      };
    }

    if (mode === 'mediate_peace') {
      if (influence < 40 && fame < 35) {
        return {
          success: false,
          message: `อิทธิพลระดับโลกของคุณ (${influence}/100) ยังไม่สูงพอที่จะไกล่เกลี่ยสงครามระดับอาณาจักร/กิลด์ใหญ่ (ต้องการอิทธิพล 40+ หรือชื่อเสียง 35+)`
        };
      }
      if (state.character.stats.money < 200) {
        return { success: false, message: 'ต้องใช้ทุนทางการทูต 200 เหรียญในการจัดประชุมไกล่เกลี่ย' };
      }
      state.character.stats.money -= 200;
      fac.atWarWith = [];
      for (const other of state.world.factions) {
        if (other.atWarWith) {
          other.atWarWith = other.atWarWith.filter((id) => id !== fac.id);
        }
      }
      state.world.warTension = Math.max(10, state.world.warTension - 15);
      state.world.politicalTension = state.world.warTension;
      state.world.stability = Math.min(100, state.world.stability + 8);
      state.character.stats.fame = Math.min(100, state.character.stats.fame + 8);

      this.recordHistoricalEvent(state.world, {
        id: `hist_player_peace_${state.tick}`,
        eventId: 'player_mediated_peace',
        worldMonth: state.tick,
        year: ageYears,
        location: state.world.primaryCityName,
        actors: [state.character.name, fac.name],
        title: `${state.character.name} ไกล่เกลี่ยความขัดแย้งของ ${fac.name}`,
        summary: `${state.character.name} ใช้อิทธิพลและบารมีเจรจายุติความขัดแย้งของ ${fac.name} สำเร็จ`,
        worldEffects: ['ความตึงเครียดสงคราม -15', 'เสถียรภาพ +8'],
        category: 'butterfly'
      });

      return {
        success: true,
        message: `ด้วยอิทธิพลของคุณ (${influence}/100) "${fac.name}" ยอมยุติความขัดแย้งและลงนามสงบศึก! (ความตึงเครียด -15 · เสถียรภาพ +8)`
      };
    }

    // Standard support or oppose action
    if (power < 55 && fame < 15 && influence < 20) {
      return {
        success: false,
        message:
          'ระดับพลัง ชื่อเสียง และอิทธิพลของคุณยังน้อยเกินกว่าจะแทรกแซงองค์กรระดับโลกได้ (ต้องการพลังรบ 55+ หรือชื่อเสียง 15+ หรืออิทธิพล 20+)'
      };
    }

    if (state.character.stats.money < 100) {
      return {
        success: false,
        message: 'ต้องใช้ทรัพยากรและเงินทุน 100 เหรียญในการดำเนินกิจกรรมระดับองค์กร'
      };
    }

    state.character.stats.money -= 100;
    const impactScale = Math.min(12, Math.max(3, Math.round(power / 45 + fame / 20 + influence / 25)));

    if (mode === 'support') {
      fac.influence = Math.min(100, fac.influence + impactScale);
      fac.treasury = (fac.treasury || 5000) + 400;
      fac.playerReputation = Math.min(100, fac.playerReputation + impactScale * 2);
      state.world.stability = Math.min(100, state.world.stability + Math.round(impactScale * 0.5));
      this.updateFactionStatusBadge(fac);
      return {
        success: true,
        message: `คุณทุ่มกำลังและทรัพยากรสนับสนุน "${fac.name}" อิทธิพลของฝ่ายเพิ่มขึ้น +${impactScale} (ชื่อเสียงในองค์กร +${impactScale * 2})`
      };
    } else {
      fac.influence = Math.max(0, fac.influence - impactScale);
      fac.treasury = Math.max(0, (fac.treasury || 5000) - 400);
      fac.playerReputation = Math.max(-100, fac.playerReputation - impactScale * 2);
      if (fac.type === 'cult') {
        state.world.threatLevel = Math.max(0, state.world.threatLevel - impactScale);
        state.world.publicSafety = Math.min(100, state.world.publicSafety + impactScale);
      }
      this.updateFactionStatusBadge(fac);
      return {
        success: true,
        message: `คุณดำเนินการต่อต้านและบั่นทอนอำนาจของ "${fac.name}" อิทธิพลของฝ่ายลดลง -${impactScale}`
      };
    }
  }

  public static recordHistoricalEvent(
    world: WorldState,
    record: WorldHistoricalEventRecord
  ): void {
    if (!world.historicalEvents) world.historicalEvents = [];
    world.historicalEvents.unshift(record);
    if (world.historicalEvents.length > 120) {
      world.historicalEvents.length = 120;
    }
    const logLine = `ปีที่ ${record.year} (เดือนที่ ${record.worldMonth}): ${record.title} — ${record.summary}`;
    world.historicalLog.unshift(logLine);
    if (world.historicalLog.length > 120) {
      world.historicalLog.length = 120;
    }
  }

  public static pushNews(world: WorldState, item: WorldNewsItem): void {
    if (!item.newsFilterCategory) {
      if (item.category === 'npc') item.newsFilterCategory = 'NPC';
      else if (item.category === 'guild') item.newsFilterCategory = 'Guild';
      else if (item.category === 'kingdom' || item.category === 'war')
        item.newsFilterCategory = 'Kingdom';
      else if (item.category === 'gate' || item.category === 'dungeon')
        item.newsFilterCategory = 'Gate';
      else item.newsFilterCategory = 'World Events';
    }
    world.worldNews.unshift(item);
    if (world.worldNews.length > 60) {
      world.worldNews.length = 60;
    }
  }

  public static clampWorldMetrics(world: WorldState): void {
    world.stability = Math.max(0, Math.min(100, Math.round(world.stability)));
    world.economy = Math.max(0, Math.min(100, Math.round(world.economy)));
    world.threatLevel = Math.max(0, Math.min(100, Math.round(world.threatLevel)));
    world.warTension = Math.max(0, Math.min(100, Math.round(world.warTension)));
    world.politicalTension = world.warTension;
    world.dungeonActivity = Math.max(0, Math.min(100, Math.round(world.dungeonActivity)));
    world.gateActivity = Math.max(0, Math.min(100, Math.round(world.gateActivity)));
    world.publicSafety = Math.max(0, Math.min(100, Math.round(world.publicSafety)));
  }
}
