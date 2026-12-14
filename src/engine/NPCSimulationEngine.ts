import {
  GameState,
  Gender,
  NPCAutonomousActionType,
  NPCEntity,
  RankTier,
  TalentDiscoveryDomainType,
  TalentDiscoveryGradeType,
} from '../types/game';
import { SeededRNG } from '../utils/rng';
import {
  RANK_ORDER,
  getRankIndex,
} from '../data/common';
import {
  HUNTER_AWAKENING_ABILITIES,
  ISEKAI_BLESSINGS_CATALOG,
} from '../data/rpgCatalog';
import { CulturalNamingEngine } from './CulturalNamingEngine';
import { TALENT_DOMAIN_LABELS_THAI } from './CharacterEngine';
import { ButterflyEffectEngine } from './ButterflyEffectEngine';
import { RelationshipEngine } from './RelationshipEngine';
import { WorldSimulationEngine } from './WorldSimulationEngine';
import { Phase103PerformanceEngine } from './Phase103PerformanceEngine';

export class NPCSimulationEngine {
  /**
   * Simulates all living NPCs for 1 month (1 Tick) with Phase 10.3 3-Tier Level of Detail (LOD):
   * - Tier 1 (Active Close/Important NPCs): Full Utility-Based Decision Engine every month (stepMultiplier = 1).
   * - Tier 2 (Important World NPCs): Staggered decision evaluation every 3 months (stepMultiplier = 3) + annual lifecycle.
   * - Tier 3 (Distant/Background Named NPCs + Aggregate Population): Staggered decision evaluation every 6 months (stepMultiplier = 6) + annual aggregate population simulation.
   */
  public static simulateMonthlyNPCLives(state: GameState, rng: SeededRNG): string[] {
    const significantLogs: string[] = [];
    const world = state.character.world;
    const playerAgeYears = Math.floor(state.character.ageMonths / 12);
    const isHunterGateOpen =
      world === 'isekai' || Boolean(state.world.firstGateOpened) || playerAgeYears >= 12;

    // Phase 10.3: Dynamic 3-Tier LOD Transition Evaluation (on tick 1 or every 3 months)
    if (state.tick <= 1 || state.tick % 3 === 0) {
      Phase103PerformanceEngine.evaluateDynamicNpcTierTransitions(state);
    }

    // Snapshot array length so newly born children don't get simulated on their birth tick
    const currentNpcCount = state.npcs.length;

    for (let idx = 0; idx < currentNpcCount; idx++) {
      const npc = state.npcs[idx];

      // Section 3 & 18: Dead NPCs NEVER simulate, work, join guilds, or return to life
      if (!npc.alive) {
        npc.inParty = false;
        continue;
      }

      if (typeof npc.stats.health !== 'number') npc.stats.health = 90;
      if (typeof npc.stats.fame !== 'number') npc.stats.fame = 5;
      if (!npc.actionCooldowns) npc.actionCooldowns = {};
      if (!npc.careerHistory) npc.careerHistory = [npc.careerName];
      if (!npc.lifeHistory) npc.lifeHistory = [];

      // Decrement injury recovery timer
      if (typeof npc.injuryRecoveryMonths === 'number' && npc.injuryRecoveryMonths > 0) {
        npc.injuryRecoveryMonths = Math.max(0, npc.injuryRecoveryMonths - 1);
        if (npc.injuryRecoveryMonths === 0 && npc.injuryStatus !== 'Permanent Injury') {
          npc.injuryStatus = 'NONE';
          npc.stats.health = Math.min(100, (npc.stats.health ?? 70) + 20);
        }
      }

      npc.ageMonths += 1;
      const npcAgeYears = Math.floor(npc.ageMonths / 12);
      const isAnnualBirthday = npc.ageMonths % 12 === 0;
      const tier = npc.tier || 1;
      const isTier1 = tier === 1;

      // 1. Check natural lifespan or severe health mortality
      if (
        npc.ageMonths >= npc.maxLifespanMonths ||
        (npcAgeYears >= 70 && isAnnualBirthday && rng.chance(0.08)) ||
        (npc.stats.health !== undefined && npc.stats.health <= 0)
      ) {
        const deathReason =
          npc.stats.health !== undefined && npc.stats.health <= 0
            ? 'เสียชีวิตจากอาการบาดเจ็บและโรคภัยเรื้อรัง'
            : 'สิ้นอายุขัยตามธรรมชาติอย่างสงบ';
        const log = this.handleNpcDeathAndSuccession(state, npc, deathReason, rng);
        if (log && (isTier1 || npc.knownToPlayer)) {
          significantLogs.push(log);
        }
        continue;
      }

      // 2. Phase 10.1.1: Authoritative Age 12 Hunter Awakening / Isekai Blessing & Talent Milestone for Youth NPCs
      if (npc.ageMonths < 144) {
        npc.awakened = false;
        npc.rank = 'NONE';
        npc.powerStatusCode = 'UNAWAKENED';
        npc.age12MilestoneEvaluated = false;
      } else if (npc.ageMonths === 144 || (npc.ageMonths >= 144 && !npc.age12MilestoneEvaluated && (world === 'isekai' || isHunterGateOpen))) {
        const milestoneLog = this.evaluateNpcAge12Milestone(state, npc, rng, isHunterGateOpen);
        if (milestoneLog) {
          significantLogs.push(milestoneLog);
        }
      }

      // 3. Age 15 Career Entry Transition
      if (npcAgeYears === 15 && isAnnualBirthday) {
        this.assignInitialAdultCareer(npc, state, rng, isHunterGateOpen, playerAgeYears);
      }

      // 4. Phase 10.3 & Phase 11 Adaptive 3-Tier Utility-Based Autonomous Decision Engine:
      //    Tier 1: every month (stepMultiplier = 1)
      //    Tier 2: every 3 months (stepMultiplier = 3)
      //    Tier 3: every 6 months in standard worlds, adaptive stride up to 24 months in massive worlds (>1,000 NPCs)
      const tier3Stride =
        currentNpcCount > 1000 && !npc.knownToPlayer && !npc.isRival
          ? Math.min(24, Math.max(6, Math.ceil(currentNpcCount / 400)))
          : 6;
      const shouldRunDecision =
        tier === 1 ||
        (tier === 2 && (state.tick + idx) % 3 === 0) ||
        (tier === 3 && (state.tick + idx) % tier3Stride === 0);

      if (shouldRunDecision) {
        const chosenAction = this.selectAutonomousAction(npc, state, rng, isHunterGateOpen);
        const stepMultiplier = tier === 1 ? 1 : tier === 2 ? 3 : Math.min(6, tier3Stride);
        this.executeAutonomousAction(
          npc,
          chosenAction,
          state,
          rng,
          stepMultiplier,
          isHunterGateOpen,
          significantLogs,
          playerAgeYears
        );
      }

      // 5. Annual Lifecycle Checks (Rank Promotion, Marriage, Childbirth)
      if (isAnnualBirthday && npcAgeYears >= 16) {
        this.tryAdvanceNpcRank(npc, state, rng, isHunterGateOpen, significantLogs, playerAgeYears);

        // Family & Marriage (Age 22-46)
        if (npcAgeYears >= 22 && npcAgeYears <= 46 && !npc.retired) {
          this.processAnnualFamilyAndMarriage(npc, state, rng, significantLogs, playerAgeYears);
        }
      }
    }

    // Phase 9.7F & Phase 10.3: Annual multi-generation population sustainability + Tier 3 Aggregate Population update
    if (state.tick > 0 && state.tick % 12 === 0) {
      Phase103PerformanceEngine.simulateAnnualBackgroundPopulation(state);
      this.replenishLivingWorldPopulationIfLow(state, rng, isHunterGateOpen);
    }

    return significantLogs;
  }

  private static replenishLivingWorldPopulationIfLow(
    state: GameState,
    rng: SeededRNG,
    isHunterGateOpen: boolean
  ): void {
    const livingNpcs = state.npcs.filter((n) => n.alive);
    if (livingNpcs.length >= 35) return;

    const needed = Math.min(4, 38 - livingNpcs.length);
    const world = state.character.world;
    const usedFullNames = new Set(state.npcs.map((n) => n.name));
    usedFullNames.add(state.character.name);
    const factions = state.world.factions || [];
    const regionNames = Object.keys(state.worldGenesis?.regionNpcCounts || {}).filter(Boolean);

    for (let i = 0; i < needed; i++) {
      const gender: Gender = rng.chance(0.5) ? 'male' : 'female';
      const npcId = RelationshipEngine.allocateNextNpcId(state, 'npc_gen_citizen');
      const citizenRace =
        world === 'isekai' ? rng.pick(['มนุษย์', 'เอลฟ์', 'เผ่าสมิง', 'คนแคระ']) : 'มนุษย์ยุคใหม่';
      const loc = regionNames.length > 0 ? rng.pick(regionNames) : state.world.primaryCityName;
      const cultureId = CulturalNamingEngine.resolveDefaultNamingCulture({
        world,
        race: citizenRace,
        regionName: loc,
        rng,
      });
      const citizenNaming = CulturalNamingEngine.generateCulturalName({
        world,
        gender,
        rng,
        namingCultureId: cultureId,
        usedDisplayNames: usedFullNames,
      });

      const ageYears = rng.nextInt(18, 30);
      const faction = factions.length > 0 ? rng.pick(factions) : undefined;
      const awakened = world === 'isekai' ? rng.chance(0.65) : isHunterGateOpen && rng.chance(0.35);
      const rank: RankTier = awakened ? rng.pick(['E', 'D', 'C']) : 'NONE';
      const careerName =
        world === 'isekai'
          ? awakened
            ? rng.pick(['นักผจญภัยรุ่นใหม่', 'ศิษย์หอเวท', 'อัศวินฝึกหัด', 'นักเล่นแร่แปรธาตุ'])
            : rng.pick(['พ่อค้าอิสระ', 'ช่างฝีมือเมืองหลวง', 'นักวิชาการท้องถิ่น'])
          : awakened
          ? rng.pick(['ฮันเตอร์อิสระ', 'เจ้าหน้าที่จู่โจมเกต', 'นักวิเคราะห์เรด'])
          : rng.pick(['พนักงานบริษัท', 'วิศวกรเทคโนโลยี', 'นักวิจัยสมาคม', 'แพทย์คลินิก']);

      const newCitizen: NPCEntity = {
        id: npcId,
        name: citizenNaming.displayName,
        givenName: citizenNaming.givenName,
        familyName: citizenNaming.familyName,
        displayName: citizenNaming.displayName,
        namingCultureId: cultureId,
        cultureId,
        gender,
        ageMonths: ageYears * 12 + rng.nextInt(0, 11),
        maxLifespanMonths: rng.nextInt(76, 94) * 12,
        role: 'guildmate',
        affection: 15,
        trust: 15,
        stats: {
          power: awakened ? rng.nextInt(25, 55) : rng.nextInt(8, 22),
          int: rng.nextInt(18, 45),
          vit: rng.nextInt(18, 45),
          wealth: rng.nextInt(200, 1500),
          fame: rng.nextInt(5, 25),
          health: 95
        },
        traits: ['พลเมืองรุ่นใหม่'],
        personalityTraits: [rng.pick(['ทะเยอทะยาน', 'รอบคอบ', 'กล้าหาญเสียสละ', 'รักครอบครัว'])],
        careerId: awakened ? (world === 'isekai' ? 'adventurer' : 'hunter_rookie') : 'merchant',
        careerName,
        careerHistory: [careerName],
        rank,
        factionId: faction?.id || 'none',
        factionName: faction?.name || 'อิสระ',
        goals: 'สร้างชื่อเสียงและฐานะมั่นคงในยุคสมัยใหม่',
        memory: [
          {
            tick: state.tick,
            ageYears: Math.floor(state.character.ageMonths / 12),
            summary: `เริ่มต้นเส้นทางชีวิตในฐานะ${careerName}`,
            tag: 'origin'
          }
        ],
        relationshipTags: [],
        relationshipMemories: [],
        parentIds: [],
        childrenIds: [],
        alive: true,
        location: loc,
        inParty: false,
        tier: 2,
        knownToPlayer: false,
        potentialRevealedToPlayer: false,
        race: citizenRace,
        familyBackground: 'พลเมืองรุ่นใหม่ในโลกปัจจุบัน',
        rarity: awakened ? 'Uncommon' : 'Common',
        hiddenPotential: rng.nextInt(45, 85),
        awakened,
        age12MilestoneEvaluated: true,
      };
      CulturalNamingEngine.applyCulturalIdentityToNpc(
        newCitizen,
        world,
        citizenNaming,
        'reg_capital',
        loc,
        `fam_${newCitizen.id}`
      );

      state.npcs.push(newCitizen);
      if (state.npcRegistry) {
        state.npcRegistry[newCitizen.id] = newCitizen;
      }
    }
  }

  /**
   * Phase 10.1.1 Section 18: Authoritative NPC Age 12 Milestone Evaluator
   * Evaluates Isekai Blessing Ceremony & Talent Discovery or Hunter Awakening Evaluation at ageMonths === 144.
   * Only emits a player Life Log message if the NPC is relevant to the player (child, sibling, friend, rival).
   */
  public static evaluateNpcAge12Milestone(
    state: GameState,
    npc: NPCEntity,
    rng: SeededRNG,
    isHunterGateOpen: boolean = Boolean(
      state.world?.firstGateOpened || state.character.ageMonths >= 144
    )
  ): string | undefined {
    const world = state.character.world;
    if (npc.ageMonths < 144) return undefined;
    if (world === 'hunter' && !isHunterGateOpen) return undefined;
    if (npc.age12MilestoneEvaluated) return undefined;

    npc.age12MilestoneEvaluated = true;
    const playerAgeYears = Math.floor(state.character.ageMonths / 12);
    const pot = npc.hiddenPotential ?? 60;

    // 1. Discover Talent Domain & Grade (35% COMMON, 35% UNCOMMON, 18% RARE, 9% EPIC, 3% MYTHIC)
    const domainPool: TalentDiscoveryDomainType[] = [
      'COMBAT_TALENT',
      'MAGIC_TALENT',
      'ELEMENTAL_TALENT',
      'SUPPORT_HEALING_TALENT',
      'CRAFTING_ALCHEMY_TALENT',
      'SCHOLAR_RESEARCH_TALENT',
      'COMMAND_LEADERSHIP_TALENT',
      'COMMERCE_TRADE_TALENT',
      'STEALTH_RECON_TALENT',
      'BEAST_TAMING_TALENT',
      'SPIRIT_AFFINITY_TALENT',
      'ADAPTIVE_SURVIVAL_TALENT',
    ];
    const domain = rng.pick(domainPool);
    const gradeRoll = rng.nextInt(1, 100);
    let grade: TalentDiscoveryGradeType = 'COMMON';
    if (gradeRoll <= 35) grade = 'COMMON';
    else if (gradeRoll <= 70) grade = 'UNCOMMON';
    else if (gradeRoll <= 88) grade = 'RARE';
    else if (gradeRoll <= 97) grade = 'EPIC';
    else grade = 'MYTHIC';

    npc.talentDomain = domain;
    npc.talentGrade = grade;
    const domainLabel = TALENT_DOMAIN_LABELS_THAI[domain];

    const isRelevantToPlayer =
      npc.role === 'child' ||
      (state.childrenIds || []).includes(npc.id) ||
      npc.role === 'sibling' ||
      npc.role === 'friend' ||
      Boolean(npc.isRival);

    if (!state.blessingMilestonesByCharacterId) {
      state.blessingMilestonesByCharacterId = {};
    }
    const charId = npc.characterId || npc.id;

    if (world === 'isekai') {
      const blessingChance = Math.min(0.82, Math.max(0.35, (pot - 20) / 95));
      const granted = rng.chance(blessingChance);
      npc.awakened = granted;
      if (granted) {
        const chosenBlessing = rng.pick(ISEKAI_BLESSINGS_CATALOG);
        npc.blessingId = chosenBlessing.id;
        npc.powerDefinitionId = chosenBlessing.id;
        npc.rank = 'F';
        npc.powerStatusCode = 'POWER_AVAILABLE';
        npc.stats.power = Math.min(100, npc.stats.power + 12);
        this.recordNpcHistory(
          npc,
          state.tick,
          playerAgeYears,
          `ผ่านพิธีรับพรอายุ 12 ปี ได้รับ "${chosenBlessing.name}" และค้นพบพรสวรรค์ด้าน${domainLabel}`,
          'blessing_ceremony'
        );
        state.blessingMilestonesByCharacterId[charId] = {
          characterId: charId,
          worldType: 'isekai',
          status: 'BLESSING_RESOLVED',
          resolvedAtWorldMonth: state.tick,
          resolvedAtAgeMonths: npc.ageMonths,
          isekaiOutcome: 'BLESSING_GRANTED',
          blessingId: chosenBlessing.id,
          talentDomain: domain,
          talentGrade: grade,
          starterSkillIds: [],
        };
        if (isRelevantToPlayer) {
          return `[พิธีรับพรอายุ 12 ปี] ${npc.name} (${RelationshipEngine.getRoleThaiLabel(npc.role)}) เข้าร่วมพิธีรับพรศักดิ์สิทธิ์ ได้รับ "${chosenBlessing.name}" และเปิดเผยพรสวรรค์ด้าน${domainLabel}!`;
        }
      } else {
        npc.blessingId = undefined;
        npc.powerDefinitionId = undefined;
        npc.rank = 'NONE';
        npc.powerStatusCode = 'UNAWAKENED';
        npc.stats.int = Math.min(100, npc.stats.int + 8);
        this.recordNpcHistory(
          npc,
          state.tick,
          playerAgeYears,
          `ผ่านพิธีรับพรอายุ 12 ปี ไม่ได้รับพรเทพ แต่ค้นพบพรสวรรค์ธรรมชาติทางด้าน${domainLabel}`,
          'blessing_ceremony'
        );
        state.blessingMilestonesByCharacterId[charId] = {
          characterId: charId,
          worldType: 'isekai',
          status: 'BLESSING_RESOLVED',
          resolvedAtWorldMonth: state.tick,
          resolvedAtAgeMonths: npc.ageMonths,
          isekaiOutcome: 'NO_BLESSING',
          talentDomain: domain,
          talentGrade: grade,
          starterSkillIds: [],
        };
        if (isRelevantToPlayer) {
          return `[พิธีรับพรอายุ 12 ปี] ${npc.name} (${RelationshipEngine.getRoleThaiLabel(npc.role)}) ไม่ได้รับตราพรเทพ แต่ค้นพบความถนัดเด่นด้าน${domainLabel}`;
        }
      }
      return undefined;
    }

    // Hunter World (post-First Gate)
    const awakenChance = Math.min(0.55, Math.max(0.18, (pot - 35) / 110));
    const awakened = rng.chance(awakenChance);
    npc.awakened = awakened;
    if (awakened) {
      const chosenAwk = rng.pick(HUNTER_AWAKENING_ABILITIES);
      npc.powerDefinitionId = chosenAwk.id;
      npc.rank = 'E';
      npc.powerStatusCode = 'AWAKENED';
      npc.stats.power = Math.min(100, npc.stats.power + 14);
      const roleLabel = npc.combatRole || 'Fighter';
      npc.careerName = `ฮันเตอร์ฝึกหัดสาย ${roleLabel}`;
      if (!Array.isArray(npc.careerHistory)) npc.careerHistory = [];
      npc.careerHistory.push(npc.careerName);
      this.recordNpcHistory(
        npc,
        state.tick,
        playerAgeYears,
        `ตื่นพลังฮันเตอร์ระดับ Rank E (${chosenAwk.name}) ตอนอายุครบ 12 ปี`,
        'awakening'
      );
      state.blessingMilestonesByCharacterId[charId] = {
        characterId: charId,
        worldType: 'hunter',
        status: 'BLESSING_RESOLVED',
        resolvedAtWorldMonth: state.tick,
        resolvedAtAgeMonths: npc.ageMonths,
        hunterOutcome: 'AWAKENED',
        awakeningAbilityId: chosenAwk.id,
        talentDomain: domain,
        talentGrade: grade,
        starterSkillIds: [],
      };
      if (isRelevantToPlayer) {
        WorldSimulationEngine.pushNews(state.world, {
          id: `news_npc_awaken_${state.tick}_${npc.id}`,
          tick: state.tick,
          year: playerAgeYears,
          month: state.character.ageMonths % 12,
          headline: `[ข่าวบุคคล] ${npc.name} ตื่นพลังในพิธีวัดคลื่นอีเธอร์เมื่ออายุครบ 12 ปี ได้รับการขึ้นทะเบียนเป็นฮันเตอร์ Rank E`,
          category: 'npc',
          newsFilterCategory: 'NPC',
          actors: [npc.name],
          location: npc.location,
          impactSummary: `${npc.name} เริ่มต้นเส้นทางสายฮันเตอร์`,
        });
        return `[การประเมินอายุ 12 ปี] ${npc.name} (${RelationshipEngine.getRoleThaiLabel(npc.role)}) ตื่นพลังขึ้นเป็นฮันเตอร์ Rank E (${chosenAwk.name})!`;
      }
    } else {
      npc.powerDefinitionId = undefined;
      npc.rank = 'NONE';
      npc.powerStatusCode = 'UNAWAKENED';
      npc.stats.int = Math.min(100, npc.stats.int + 8);
      if (npc.ageMonths < 180) {
        npc.careerName = 'นักเรียนสายสามัญ/วิชาการ';
      }
      this.recordNpcHistory(
        npc,
        state.tick,
        playerAgeYears,
        `ผลการประเมินคลื่นพลังอายุ 12 ปี: ไม่ตื่นพลังฮันเตอร์ มุ่งพัฒนาความถนัดด้าน${domainLabel}`,
        'civilian_path'
      );
      state.blessingMilestonesByCharacterId[charId] = {
        characterId: charId,
        worldType: 'hunter',
        status: 'BLESSING_RESOLVED',
        resolvedAtWorldMonth: state.tick,
        resolvedAtAgeMonths: npc.ageMonths,
        hunterOutcome: 'UNAWAKENED',
        talentDomain: domain,
        talentGrade: grade,
        starterSkillIds: [],
      };
      if (isRelevantToPlayer && (npc.role === 'child' || (state.childrenIds || []).includes(npc.id))) {
        return `[การประเมินอายุ 12 ปี] ${npc.name} (${RelationshipEngine.getRoleThaiLabel(npc.role)}) ไม่ตื่นพลังฮันเตอร์ มุ่งมั่นศึกษาสายวิชาการและความถนัดด้าน${domainLabel}`;
      }
    }
    return undefined;
  }

  /**
   * Section 4: Utility-Based Autonomous Decision Engine
   * Formula:
   *   utility =
   *     goalAlignment * 0.30
   *     + personalityPreference * 0.20
   *     + urgency * 0.20
   *     + expectedBenefit * 0.20
   *     + relationshipInfluence * 0.10
   *     - riskPenalty
   */
  public static selectAutonomousAction(
    npc: NPCEntity,
    state: GameState,
    rng: SeededRNG,
    isHunterGateOpen: boolean
  ): NPCAutonomousActionType {
    const npcAgeYears = Math.floor(npc.ageMonths / 12);
    if (npc.retired) return 'REST';
    if (npcAgeYears < 7) return 'REST';
    if (npcAgeYears < 12) return rng.chance(0.55) ? 'STUDY' : 'TRAIN';

    const health = npc.stats.health ?? 90;
    const isInjured =
      (typeof npc.injuryRecoveryMonths === 'number' && npc.injuryRecoveryMonths > 0) ||
      npc.injuryStatus === 'Severe Injury';

    if (isInjured || health < 35) {
      return 'REST';
    }

    let bestAction: NPCAutonomousActionType = 'WORK';
    let bestScore = -999;

    const candidateActions = Phase103PerformanceEngine.getContextCandidateActionsForNpc(
      npc,
      isHunterGateOpen
    );

    for (const action of candidateActions) {
      if (!this.canPerformAction(npc, action, state, isHunterGateOpen, npcAgeYears)) {
        continue;
      }

      const score = this.evaluateActionUtility(npc, action, state, rng, npcAgeYears);
      if (score > bestScore) {
        bestScore = score;
        bestAction = action;
      }
    }

    return bestAction;
  }

  public static canPerformAction(
    npc: NPCEntity,
    action: NPCAutonomousActionType,
    state: GameState,
    isHunterGateOpen: boolean,
    npcAgeYears: number
  ): boolean {
    const cooldownUntil = npc.actionCooldowns?.[action] || 0;
    if (cooldownUntil > state.tick) return false;

    const isCombatant =
      npc.rank !== 'NONE' && (state.character.world === 'isekai' || isHunterGateOpen);

    switch (action) {
      case 'STUDY':
        return npcAgeYears >= 6 && npcAgeYears <= 60;
      case 'TRAIN':
        return npcAgeYears >= 8 && npcAgeYears <= 62 && (npc.stats.health ?? 90) >= 40;
      case 'WORK':
        return npcAgeYears >= 15 && !npc.retired;
      case 'REST':
        return true;
      case 'SOCIALIZE':
        return npcAgeYears >= 10;
      case 'SEEK_OPPORTUNITY':
        return npcAgeYears >= 16 && !npc.retired;
      case 'CHANGE_CAREER':
        return (
          npcAgeYears >= 18 &&
          npcAgeYears <= 58 &&
          npc.careerId !== 'faction_leader' &&
          !npc.retired
        );
      case 'JOIN_FACTION':
        return (
          npcAgeYears >= 16 &&
          npc.careerId !== 'faction_leader' &&
          state.world.factions.length > 1
        );
      case 'PURSUE_GOAL':
        return npcAgeYears >= 14 && !npc.retired;
      case 'ADVENTURE':
        // Section 11: In Hunter world before First Gate Opening, NO NPC may adventure in gates!
        return (
          npcAgeYears >= 15 &&
          npcAgeYears <= 58 &&
          isCombatant &&
          (npc.stats.health ?? 90) >= 55 &&
          !npc.retired
        );
      case 'RETIRE':
        return (
          !npc.retired &&
          npc.careerId !== 'faction_leader' &&
          (npcAgeYears >= 60 || npc.injuryStatus === 'Permanent Injury')
        );
      default:
        return false;
    }
  }

  public static evaluateActionUtility(
    npc: NPCEntity,
    action: NPCAutonomousActionType,
    state: GameState,
    rng: SeededRNG,
    npcAgeYears: number
  ): number {
    const personalities = npc.personalityTraits || [];
    const hasTrait = (t: string) => personalities.includes(t as never) || npc.traits.includes(t);
    const health = npc.stats.health ?? 90;
    const wealth = npc.stats.wealth ?? 50;
    const isCombatant = npc.rank !== 'NONE';
    const threat = state.world.threatLevel;

    // Each component on 0 - 100 scale
    let goalAlignment = 40;
    let personalityPreference = 40;
    let urgency = 30;
    let expectedBenefit = 45;
    let relationshipInfluence = 30;
    let riskPenalty = 5;

    switch (action) {
      case 'TRAIN': {
        const cap = npc.hiddenPotential ?? 70;
        const headroom = Math.max(0, cap * 1.35 - npc.stats.power);
        goalAlignment = isCombatant ? 82 : 45;
        personalityPreference = hasTrait('ทะเยอทะยาน') || hasTrait('กล้าหาญเสียสละ') ? 85 : 50;
        urgency = npcAgeYears <= 32 ? 70 : 40;
        expectedBenefit = Math.min(95, headroom * 1.4);
        relationshipInfluence = npc.isRival ? 75 : 40;
        riskPenalty = health < 60 ? 20 : 5;
        break;
      }
      case 'WORK': {
        goalAlignment = !isCombatant ? 80 : 55;
        personalityPreference =
          hasTrait('แสวงหาความมั่งคั่ง') || hasTrait('รักครอบครัว') ? 82 : 55;
        urgency = wealth < 80 ? 85 : 45;
        expectedBenefit = state.world.economy >= 60 ? 75 : 55;
        relationshipInfluence = npc.spouseId || (npc.childrenIds?.length || 0) > 0 ? 75 : 40;
        riskPenalty = 2;
        break;
      }
      case 'STUDY': {
        goalAlignment = hasTrait('นักวิชาการ') ? 88 : 50;
        personalityPreference = hasTrait('นักวิชาการ') || hasTrait('รอบคอบ') ? 85 : 45;
        urgency = npcAgeYears <= 22 ? 75 : 35;
        expectedBenefit = Math.max(20, 100 - npc.stats.int);
        relationshipInfluence = 35;
        riskPenalty = 0;
        break;
      }
      case 'REST': {
        goalAlignment = health < 55 ? 90 : 25;
        personalityPreference = hasTrait('รักครอบครัว') || hasTrait('รอบคอบ') ? 70 : 35;
        urgency = Math.max(10, 100 - health);
        expectedBenefit = health < 65 ? 85 : 20;
        relationshipInfluence = npc.spouseId ? 65 : 30;
        riskPenalty = 0;
        break;
      }
      case 'SOCIALIZE': {
        goalAlignment = 48;
        personalityPreference = hasTrait('รักครอบครัว') || hasTrait('ภักดีต่อองค์กร') ? 78 : 45;
        urgency = !npc.spouseId && npcAgeYears >= 22 && npcAgeYears <= 38 ? 65 : 35;
        expectedBenefit = 55;
        relationshipInfluence = Math.min(95, Math.max(30, npc.affection + 50));
        riskPenalty = 0;
        break;
      }
      case 'ADVENTURE': {
        goalAlignment = isCombatant ? 86 : 15;
        personalityPreference =
          hasTrait('กล้าหาญเสียสละ') || hasTrait('ทะเยอทะยาน')
            ? 88
            : hasTrait('รอบคอบ')
            ? 45
            : 65;
        urgency = threat >= 55 ? 80 : 50;
        expectedBenefit = 82;
        relationshipInfluence = npc.isRival ? 80 : 45;
        riskPenalty = Math.max(8, (threat - npc.stats.power * 0.4) * 0.45);
        break;
      }
      case 'PURSUE_GOAL': {
        goalAlignment = 85;
        personalityPreference = hasTrait('ทะเยอทะยาน') ? 85 : 60;
        urgency = 55;
        expectedBenefit = 70;
        relationshipInfluence = 50;
        riskPenalty = 6;
        break;
      }
      case 'SEEK_OPPORTUNITY': {
        goalAlignment = 65;
        personalityPreference = hasTrait('แสวงหาความมั่งคั่ง') || hasTrait('ทะเยอทะยาน') ? 82 : 50;
        urgency = wealth < 120 ? 68 : 40;
        expectedBenefit = 68;
        relationshipInfluence = 40;
        riskPenalty = 8;
        break;
      }
      case 'CHANGE_CAREER': {
        const hasPermInjury = npc.injuryStatus === 'Permanent Injury';
        goalAlignment = hasPermInjury && isCombatant ? 92 : 30;
        personalityPreference = hasPermInjury ? 85 : 35;
        urgency = hasPermInjury ? 90 : 20;
        expectedBenefit = hasPermInjury ? 85 : 35;
        relationshipInfluence = 30;
        riskPenalty = 12;
        break;
      }
      case 'JOIN_FACTION': {
        const currFac = state.world.factions.find((f) => f.id === npc.factionId);
        const facDeclining = currFac?.status === 'declining' || currFac?.status === 'collapsed';
        goalAlignment = facDeclining ? 85 : 28;
        personalityPreference = hasTrait('ภักดีต่อองค์กร') ? 20 : 55;
        urgency = facDeclining ? 85 : 20;
        expectedBenefit = facDeclining ? 80 : 35;
        relationshipInfluence = 30;
        riskPenalty = 10;
        break;
      }
      case 'RETIRE': {
        const hasPermInjury = npc.injuryStatus === 'Permanent Injury';
        goalAlignment = npcAgeYears >= 62 || hasPermInjury ? 88 : 10;
        personalityPreference = hasTrait('รักครอบครัว') || hasTrait('รอบคอบ') ? 80 : 50;
        urgency = npcAgeYears >= 65 ? 90 : 45;
        expectedBenefit = 75;
        relationshipInfluence = 60;
        riskPenalty = 0;
        break;
      }
    }

    const rawUtility =
      goalAlignment * 0.3 +
      personalityPreference * 0.2 +
      urgency * 0.2 +
      expectedBenefit * 0.2 +
      relationshipInfluence * 0.1 -
      riskPenalty;

    // Seeded random variation (-4 to +4) so NPCs don't robotically repeat the exact same choice
    return rawUtility + rng.nextFloat(-4.0, 4.0);
  }

  private static executeAutonomousAction(
    npc: NPCEntity,
    action: NPCAutonomousActionType,
    state: GameState,
    rng: SeededRNG,
    stepMultiplier: number,
    isHunterGateOpen: boolean,
    significantLogs: string[],
    playerAgeYears: number
  ): void {
    npc.lastAction = action;
    const pot = npc.hiddenPotential ?? 68;
    const maxPowerCap = Math.min(135, Math.round(pot * 1.35));
    const economyFactor = 0.75 + (state.world.economy / 100) * 0.5;

    switch (action) {
      case 'TRAIN': {
        const diminishing = Math.max(0.12, 1 - npc.stats.power / (maxPowerCap + 10));
        const gain = rng.nextFloat(0.18, 0.42) * diminishing * stepMultiplier;
        npc.stats.power = Math.min(maxPowerCap, Math.round((npc.stats.power + gain) * 10) / 10);
        npc.stats.vit = Math.min(100, npc.stats.vit + 0.1 * stepMultiplier);
        npc.shortTermGoal = 'ฝึกฝนขัดเกลาขีดความสามารถและพลังรบ';
        break;
      }
      case 'STUDY': {
        const intGain = rng.nextFloat(0.18, 0.4) * stepMultiplier;
        npc.stats.int = Math.min(100, Math.round((npc.stats.int + intGain) * 10) / 10);
        npc.shortTermGoal = 'ศึกษาหาความรู้และพัฒนายุทธวิธี';
        break;
      }
      case 'WORK': {
        const salary = Math.round(
          (12 + npc.stats.int * 0.25 + (npc.stats.fame || 0) * 0.2) * economyFactor * stepMultiplier
        );
        npc.stats.wealth += salary;
        npc.shortTermGoal = `ประกอบอาชีพ ${npc.careerName} สร้างฐานะ`;
        break;
      }
      case 'REST': {
        npc.stats.health = Math.min(100, (npc.stats.health ?? 80) + 8 * stepMultiplier);
        npc.shortTermGoal = 'พักฟื้นดูแลสุขภาพและใช้เวลากับครอบครัว';
        break;
      }
      case 'SOCIALIZE': {
        npc.stats.fame = Math.min(100, (npc.stats.fame ?? 5) + 0.3 * stepMultiplier);
        npc.shortTermGoal = 'สานสัมพันธ์กับสหายและเครือข่ายในเมือง';
        break;
      }
      case 'SEEK_OPPORTUNITY':
      case 'PURSUE_GOAL': {
        npc.stats.power = Math.min(
          maxPowerCap,
          Math.round((npc.stats.power + 0.16 * stepMultiplier) * 10) / 10
        );
        npc.stats.wealth += Math.round(14 * economyFactor * stepMultiplier);
        npc.stats.fame = Math.min(100, (npc.stats.fame ?? 5) + 0.4 * stepMultiplier);
        npc.shortTermGoal = `มุ่งมั่นทำตามเป้าหมาย: ${npc.goals}`;
        break;
      }
      case 'ADVENTURE': {
        if (!isHunterGateOpen && state.character.world === 'hunter') break;
        const powerGain = rng.nextFloat(0.22, 0.48) * stepMultiplier;
        npc.stats.power = Math.min(
          maxPowerCap,
          Math.round((npc.stats.power + powerGain) * 10) / 10
        );
        const lootMoney = Math.round(rng.nextInt(18, 45) * economyFactor * stepMultiplier);
        npc.stats.wealth += lootMoney;
        npc.stats.fame = Math.min(100, (npc.stats.fame ?? 5) + 0.6 * stepMultiplier);
        npc.shortTermGoal =
          state.character.world === 'isekai'
            ? 'ออกสำรวจเขาวงกตและล่ามอนสเตอร์'
            : 'เข้าร่วมทีมเรดเคลียร์รอยแยกเกต';

        // Small hazard chance during high-threat dungeon/gate raids
        const hazardChance = state.world.threatLevel >= 65 ? 0.014 : 0.005;
        if (rng.chance(hazardChance * stepMultiplier)) {
          if (rng.chance(0.18)) {
            const cause =
              state.character.world === 'isekai'
                ? 'เสียชีวิตในการปะทะกับบอสอสูรในเขาวงกตลึก'
                : 'สละชีวิตขณะปฏิบัติภารกิจเรดเกตระดับสูง';
            const deathLog = this.handleNpcDeathAndSuccession(state, npc, cause, rng);
            if (deathLog && (npc.tier === 1 || npc.knownToPlayer)) {
              significantLogs.push(deathLog);
            }
          } else if (rng.chance(0.25)) {
            npc.injuryStatus = 'Permanent Injury';
            npc.stats.health = Math.max(30, (npc.stats.health ?? 80) - 25);
            this.recordNpcHistory(
              npc,
              state.tick,
              playerAgeYears,
              'ได้รับบาดเจ็บถาวรจากการสำรวจดันเจี้ยน/เกต',
              'permanent_injury'
            );
          } else {
            npc.injuryStatus = 'Moderate Injury';
            npc.injuryRecoveryMonths = 3;
            npc.stats.health = Math.max(45, (npc.stats.health ?? 85) - 15);
          }
        }
        break;
      }
      case 'CHANGE_CAREER': {
        if (!npc.actionCooldowns) npc.actionCooldowns = {};
        npc.actionCooldowns['CHANGE_CAREER'] = state.tick + 36;
        let newCareer = npc.careerName;
        if (npc.injuryStatus === 'Permanent Injury') {
          newCareer =
            state.character.world === 'isekai'
              ? 'ครูฝึกวิชาดาบและที่ปรึกษากิลด์'
              : 'ผู้ฝึกสอนฮันเตอร์และนักวิเคราะห์เกต';
        } else if (npc.stats.wealth >= 600 && npc.stats.int >= 55) {
          newCareer =
            state.character.world === 'isekai'
              ? 'นายวาณิชย์ใหญ่แห่งหอการค้า'
              : 'ผู้บริหารบริษัทที่ปรึกษายุทธภัณฑ์';
        } else {
          newCareer =
            state.character.world === 'isekai'
              ? rng.pick(['นักผจญภัยอาวุโส', 'นักวิจัยเวทศิลาดารา', 'หัวหน้ากองคาราวาน'])
              : isHunterGateOpen && npc.awakened
              ? rng.pick(['หัวหน้าหน่วยจู่โจมเกต', 'ผู้เชี่ยวชาญเรดอิสระ'])
              : rng.pick(['ผู้จัดการฝ่ายยุทธศาสตร์กิลด์', 'นักวิจัยพลังงานอีเธอร์']);
        }
        if (newCareer !== npc.careerName) {
          npc.careerName = newCareer;
          npc.careerHistory?.push(newCareer);
          this.recordNpcHistory(
            npc,
            state.tick,
            playerAgeYears,
            `เปลี่ยนสายอาชีพเป็น "${newCareer}"`,
            'career_change'
          );
          if (npc.isRival || npc.role === 'friend') {
            significantLogs.push(`[ข่าวบุคคล] ${npc.name} เปลี่ยนสายอาชีพเป็น "${newCareer}"`);
          }
        }
        break;
      }
      case 'JOIN_FACTION': {
        if (!npc.actionCooldowns) npc.actionCooldowns = {};
        npc.actionCooldowns['JOIN_FACTION'] = state.tick + 36;
        const activeFactions = state.world.factions.filter(
          (f) => f.status !== 'collapsed' && f.id !== npc.factionId && f.type !== 'cult'
        );
        if (activeFactions.length > 0) {
          const targetFac = rng.pick(activeFactions);
          const oldFac = state.world.factions.find((f) => f.id === npc.factionId);
          if (oldFac?.memberNpcIds) {
            oldFac.memberNpcIds = oldFac.memberNpcIds.filter((id) => id !== npc.id);
          }
          npc.factionId = targetFac.id;
          npc.factionName = targetFac.name;
          if (!targetFac.memberNpcIds) targetFac.memberNpcIds = [];
          if (!targetFac.memberNpcIds.includes(npc.id)) {
            targetFac.memberNpcIds.push(npc.id);
          }
          this.recordNpcHistory(
            npc,
            state.tick,
            playerAgeYears,
            `ย้ายเข้าสังกัด "${targetFac.name}"`,
            'faction_move'
          );
        }
        break;
      }
      case 'RETIRE': {
        npc.retired = true;
        npc.inParty = false;
        npc.careerName = `${npc.careerName} (เกษียณอายุ)`;
        npc.careerHistory?.push(npc.careerName);
        this.recordNpcHistory(
          npc,
          state.tick,
          playerAgeYears,
          'ประกาศเกษียณอายุจากการปฏิบัติงานแนวหน้า',
          'retire'
        );
        break;
      }
    }
  }

  private static assignInitialAdultCareer(
    npc: NPCEntity,
    state: GameState,
    rng: SeededRNG,
    isHunterGateOpen: boolean,
    playerAgeYears: number
  ): void {
    const world = state.character.world;
    if (world === 'isekai') {
      const isCombat = rng.chance(0.7);
      if (isCombat) {
        npc.careerName = rng.pick([
          'นักผจญภัยสังกัดสมาคม',
          'อัศวินฝึกหัดแห่งโซลาริส',
          'จอมเวทฝึกหัดหอคอยศิลา',
          'นักลาดตระเวนพงไพร'
        ]);
        npc.rank = 'F';
      } else {
        npc.careerName = rng.pick([
          'พ่อค้าคาราวานเสรี',
          'นักปราชญ์หอจดหมายเหตุ',
          'ช่างฝีมือศัสตราเวท'
        ]);
        npc.rank = 'NONE';
      }
    } else {
      if (isHunterGateOpen && npc.awakened) {
        npc.careerName = rng.pick([
          'ฮันเตอร์หน่วยจู่โจม',
          'ฮันเตอร์สายป้องกัน',
          'ฮันเตอร์สายเวทอีเธอร์',
          'ฮันเตอร์สายสนับสนุน'
        ]);
        if (npc.rank === 'NONE') npc.rank = 'E';
      } else {
        npc.careerName = rng.pick([
          'นักวิจัยคลื่นมิติ',
          'เจ้าหน้าที่ยุทธศาสตร์สมาคม',
          'นักธุรกิจพลังงานหินเวท',
          'แพทย์เวชศาสตร์ฉุกเฉิน'
        ]);
        npc.rank = 'NONE';
      }
    }

    if (!npc.careerHistory) npc.careerHistory = [];
    npc.careerHistory.push(npc.careerName);
    this.recordNpcHistory(
      npc,
      state.tick,
      playerAgeYears,
      `เริ่มต้นสายอาชีพ "${npc.careerName}" เมื่ออายุ 15 ปี`,
      'career_start'
    );
  }

  /**
   * Section 3, 6 & 23: Autonomous Rank Progression
   * Enforces realistic power thresholds so Rank S is rare and SS/SSS are ultra-rare!
   */
  public static tryAdvanceNpcRank(
    npc: NPCEntity,
    state: GameState,
    rng: SeededRNG,
    isHunterGateOpen: boolean,
    logs: string[],
    playerAgeYears: number
  ): boolean {
    if (npc.rank === 'NONE' || npc.retired) return false;
    if (state.character.world === 'hunter' && !isHunterGateOpen) return false;

    const currentIdx = getRankIndex(npc.rank);
    const maxAllowedRank: RankTier = state.character.world === 'isekai' ? 'S' : 'SSS';
    if (currentIdx <= 0 || currentIdx >= getRankIndex(maxAllowedRank)) return false;

    const nextRank: RankTier = RANK_ORDER[currentIdx + 1];
    const powerThresholds: Partial<Record<RankTier, number>> = {
      E: 20,
      D: 35,
      C: 50,
      B: 66,
      A: 84,
      S: 105,
      SS: 120,
      SSS: 131
    };

    const reqPower = powerThresholds[nextRank] || 999;
    if (npc.stats.power < reqPower) return false;

    // Higher ranks have stricter certification pass rates
    const passChance =
      nextRank === 'S'
        ? 0.25
        : nextRank === 'SS'
        ? 0.12
        : nextRank === 'SSS'
        ? 0.06
        : 0.48;

    if (!rng.chance(passChance)) return false;

    npc.rank = nextRank;
    npc.stats.fame = Math.min(100, (npc.stats.fame ?? 10) + 8);
    this.recordNpcHistory(
      npc,
      state.tick,
      playerAgeYears,
      `ผ่านการประเมินเลื่อนระดับขึ้นเป็น Rank ${nextRank}`,
      'rank_up'
    );

    if (npc.tier === 2 && (nextRank === 'A' || nextRank === 'S')) {
      RelationshipEngine.promoteToTier1(
        npc,
        `ก้าวขึ้นเป็นยอดฝีมือระดับ Rank ${nextRank}`,
        state.tick,
        playerAgeYears
      );
    }

    if (
      npc.isRival ||
      npc.role === 'friend' ||
      npc.role === 'sibling' ||
      nextRank === 'S' ||
      nextRank === 'SS' ||
      nextRank === 'SSS'
    ) {
      const msg = `[ข่าวบุคคล] ${npc.name} (${npc.careerName}) ผ่านการประเมินและได้รับการรับรองเป็นระดับ Rank ${nextRank}!`;
      logs.push(msg);

      WorldSimulationEngine.pushNews(state.world, {
        id: `news_npcrank_${state.tick}_${npc.id}`,
        tick: state.tick,
        year: playerAgeYears,
        month: state.character.ageMonths % 12,
        headline: msg,
        category: 'npc',
        newsFilterCategory: 'NPC',
        actors: [npc.name],
        location: npc.location,
        impactSummary: `พลังรบปัจจุบัน ${Math.round(npc.stats.power)} · สังกัด ${npc.factionName}`
      });

      if (nextRank === 'S' || nextRank === 'SS' || nextRank === 'SSS') {
        WorldSimulationEngine.recordHistoricalEvent(state.world, {
          id: `hist_rank_${state.tick}_${npc.id}`,
          eventId: `npc_rank_${nextRank}`,
          worldMonth: state.tick,
          year: playerAgeYears,
          location: npc.location,
          actors: [npc.name],
          title: `การถือกำเนิดของยอดฝีมือระดับ Rank ${nextRank}: ${npc.name}`,
          summary: `${npc.name} แห่ง ${npc.factionName} ได้รับการรับรองขึ้นสู่ระดับ Rank ${nextRank}`,
          worldEffects: ['ความเชื่อมั่นของสาธารณะเพิ่มขึ้น'],
          category: 'npc'
        });
      }
    }

    return true;
  }

  /**
   * Section 8: NPC Family, Marriage & Generation System
   */
  public static processAnnualFamilyAndMarriage(
    npc: NPCEntity,
    state: GameState,
    rng: SeededRNG,
    logs: string[],
    playerAgeYears: number
  ): void {
    // Only Tier 1 or known/rival NPCs spawn full family nodes to keep population & complexity bounded
    if ((npc.tier === 2 || npc.tier === 3) && !npc.isRival && !npc.knownToPlayer) return;

    const npcAgeYears = Math.floor(npc.ageMonths / 12);

    // 1. Marriage check (if single, age 22-42)
    if (!npc.spouseId && npcAgeYears >= 22 && npcAgeYears <= 42 && rng.chance(0.06)) {
      const candidate = state.npcs.find(
        (other) =>
          other.alive &&
          other.id !== npc.id &&
          !other.spouseId &&
          other.role !== 'parent' &&
          other.role !== 'child' &&
          other.role !== 'sibling' &&
          Math.abs(other.ageMonths - npc.ageMonths) <= 8 * 12
      );

      if (candidate) {
        // Apply Phase 10.1.1 cultural marriage surname rule to the female/secondary spouse if appropriate
        const primarySpouse = npc.gender === 'male' ? npc : candidate.gender === 'male' ? candidate : npc;
        const secondarySpouse = primarySpouse === npc ? candidate : npc;
        const primaryCulture =
          primarySpouse.namingCultureId ||
          CulturalNamingEngine.resolveDefaultNamingCulture({
            world: state.character.world,
            race: primarySpouse.race,
          });
        const primaryFamilyName =
          primarySpouse.familyName ||
          CulturalNamingEngine.parseDisplayName(primarySpouse.name, primaryCulture).familyName;
        const usedMarriageNames = new Set(
          state.npcs.filter((n) => n.id !== secondarySpouse.id).map((n) => n.name)
        );
        usedMarriageNames.add(state.character.name);
        CulturalNamingEngine.applyMarriageSurnameRule(
          secondarySpouse,
          primaryFamilyName,
          primaryCulture,
          usedMarriageNames
        );

        npc.spouseId = candidate.id;
        npc.spouseName = candidate.name;
        candidate.spouseId = npc.id;
        candidate.spouseName = npc.name;

        this.recordNpcHistory(
          npc,
          state.tick,
          playerAgeYears,
          `สมรสและสร้างครอบครัวร่วมกับ ${candidate.name}`,
          'marriage'
        );
        this.recordNpcHistory(
          candidate,
          state.tick,
          playerAgeYears,
          `สมรสและสร้างครอบครัวร่วมกับ ${npc.name}`,
          'marriage'
        );

        if (npc.isRival || npc.role === 'friend' || npc.role === 'sibling') {
          logs.push(`[ข่าวบุคคล] ${npc.name} เข้าพิธีสมรสกับ ${candidate.name}`);
        }
      }
    }

    // 2. Childbirth check (if married, age 24-42, max 2 children per NPC)
    if (!npc.childrenIds) npc.childrenIds = [];
    if (
      npc.spouseId &&
      npcAgeYears >= 24 &&
      npcAgeYears <= 42 &&
      npc.childrenIds.length < 1 &&
      state.npcs.filter((n) => n.alive).length < 95 &&
      rng.chance(0.08)
    ) {
      const world = state.character.world;
      const childGender: Gender = rng.chance(0.5) ? 'male' : 'female';
      const childId = RelationshipEngine.allocateNextNpcId(state, 'npc_child');
      const usedFullNames = new Set(state.npcs.map((n) => n.name));
      usedFullNames.add(state.character.name);
      const spouse = state.npcs.find((s) => s.id === npc.spouseId);
      const fatherEntity = npc.gender === 'male' ? npc : spouse?.gender === 'male' ? spouse : npc;
      const motherEntity = fatherEntity === npc ? spouse : npc;
      const childNaming = CulturalNamingEngine.resolveChildNamingFromParents({
        world,
        childGender,
        rng,
        father: fatherEntity
          ? {
              familyName: fatherEntity.familyName,
              namingCultureId: fatherEntity.namingCultureId,
              cultureId: fatherEntity.cultureId,
              nationalityId: fatherEntity.nationalityId,
              race: fatherEntity.race,
              name: fatherEntity.name,
            }
          : undefined,
        mother: motherEntity
          ? {
              familyName: motherEntity.maidenFamilyName || motherEntity.familyName,
              maidenFamilyName: motherEntity.maidenFamilyName,
              namingCultureId: motherEntity.namingCultureId,
              cultureId: motherEntity.cultureId,
              nationalityId: motherEntity.nationalityId,
              race: motherEntity.race,
              name: motherEntity.name,
            }
          : undefined,
        usedDisplayNames: usedFullNames,
      });
      const childName = childNaming.displayName;

      const childNpc: NPCEntity = {
        id: childId,
        name: childName,
        givenName: childNaming.givenName,
        familyName: childNaming.familyName,
        displayName: childName,
        namingCultureId: childNaming.namingCultureId,
        cultureId: childNaming.cultureId,
        gender: childGender,
        ageMonths: 0,
        birthWorldMonth: state.tick,
        maxLifespanMonths: rng.nextInt(76, 95) * 12,
        role: 'guildmate',
        affection: Math.round(npc.affection * 0.4),
        trust: Math.round(npc.trust * 0.4),
        stats: {
          power: 5,
          int: 10,
          vit: 12,
          wealth: Math.round(npc.stats.wealth * 0.15),
          fame: 0,
          health: 98
        },
        traits: [`ทายาทของ ${npc.name}`],
        personalityTraits: [rng.pick(['ทะเยอทะยาน', 'รักครอบครัว', 'นักวิชาการ', 'กล้าหาญเสียสละ'])],
        careerId: 'career_child',
        careerName: `บุตรของ ${npc.name}`,
        careerHistory: [`บุตรของ ${npc.name}`],
        rank: 'NONE',
        factionId: npc.factionId,
        factionName: npc.factionName,
        goals: `สืบทอดเจตนารมณ์และเกียรติยศของครอบครัว ${npc.name}`,
        memory: [
          {
            tick: state.tick,
            ageYears: playerAgeYears,
            summary: `ถือกำเนิดในฐานะบุตรของ ${npc.name}${npc.spouseName ? ` และ ${npc.spouseName}` : ''}`,
            tag: 'birth'
          }
        ],
        relationshipTags: npc.role === 'sibling' ? ['Family'] : [],
        relationshipMemories: [],
        parentIds: [npc.id, ...(npc.spouseId ? [npc.spouseId] : [])],
        alive: true,
        location: npc.location,
        inParty: false,
        tier: npc.isRival || npc.role === 'sibling' ? 1 : 2,
        knownToPlayer: Boolean(npc.knownToPlayer),
        potentialRevealedToPlayer: false,
        race: npc.race || state.character.race,
        familyBackground: `ทายาทของ ${npc.name} (${npc.careerName})`,
        rarity: npc.rarity || 'Uncommon',
        hiddenPotential: Math.min(96, Math.max(50, (npc.hiddenPotential || 68) + rng.nextInt(-8, 8))),
        awakened: false,
        age12MilestoneEvaluated: false,
        powerStatusCode: 'UNAWAKENED',
      };
      CulturalNamingEngine.applyCulturalIdentityToNpc(
        childNpc,
        world,
        childNaming,
        npc.regionId || 'reg_capital',
        npc.location,
        npc.familyId || `fam_${npc.id}`
      );

      npc.childrenIds.push(childId);
      if (spouse) {
        if (!spouse.childrenIds) spouse.childrenIds = [];
        spouse.childrenIds.push(childId);
      }

      state.npcs.push(childNpc);
      if (state.npcRegistry) state.npcRegistry[childNpc.id] = childNpc;
      this.recordNpcHistory(
        npc,
        state.tick,
        playerAgeYears,
        `ให้กำเนิดบุตร "${childName}"`,
        'childbirth'
      );
    }
  }

  /**
   * Section 18: Full Permanent Death & Succession Pipeline
   * 1. Set alive = false & remove from party
   * 2. Record month & cause
   * 3. Clear pending actions
   * 4. Update family & spouse inheritance
   * 5. Handle Faction/Guild leadership vacancy & succession
   * 6. Cancel/reroute Scheduled Consequences
   * 7. Record Historical Event
   */
  public static handleNpcDeathAndSuccession(
    state: GameState,
    npc: NPCEntity,
    cause: string,
    rng: SeededRNG
  ): string {
    const playerAgeYears = Math.floor(state.character.ageMonths / 12);
    const npcAgeYears = Math.floor(npc.ageMonths / 12);

    this.markNpcDead(npc, state.tick, cause, playerAgeYears);
    Phase103PerformanceEngine.recordDeceasedNpcInColdArchive(state, npc);
    ButterflyEffectEngine.cancelConsequencesForDeadNpc(state, npc.id, npc.name);

    // Inheritance to children / heirs (Section 8)
    if (npc.childrenIds && npc.childrenIds.length > 0) {
      const aliveChildren = state.npcs.filter(
        (c) => c.alive && npc.childrenIds!.includes(c.id)
      );
      if (aliveChildren.length > 0) {
        const share = Math.max(25, Math.round(npc.stats.wealth / aliveChildren.length));
        for (const heir of aliveChildren) {
          heir.stats.wealth += share;
          heir.goals = `สืบทอดมรดกและสานต่อปณิธานของ ${npc.name}`;
          this.recordNpcHistory(
            heir,
            state.tick,
            playerAgeYears,
            `รับมรดก ${share} เหรียญและสืบทอดตำแหน่งครอบครัวต่อจาก ${npc.name}`,
            'inheritance'
          );
        }
      }
    }

    // Faction Leadership Succession if this NPC was a leader (Section 10 & 18)
    const ledFactions = state.world.factions.filter((f) => f.leaderNpcId === npc.id);
    for (const fac of ledFactions) {
      const succLog = RelationshipEngine.handleFactionLeaderSuccession(
        state,
        fac,
        npc.name,
        rng
      );
      WorldSimulationEngine.pushNews(state.world, {
        id: `news_succ_${state.tick}_${fac.id}`,
        tick: state.tick,
        year: playerAgeYears,
        month: state.character.ageMonths % 12,
        headline: `[ข่าวองค์กร] ${succLog}`,
        category: fac.type === 'kingdom' ? 'kingdom' : 'guild',
        newsFilterCategory: fac.type === 'kingdom' ? 'Kingdom' : 'Guild',
        actors: [npc.name, fac.leaderName || ''],
        location: fac.territory?.[0] || state.world.primaryCityName,
        impactSummary: `${fac.name} เปลี่ยนแปลงผู้นำสูงสุด`
      });
      WorldSimulationEngine.recordHistoricalEvent(state.world, {
        id: `hist_succ_${state.tick}_${fac.id}`,
        eventId: 'faction_leader_succession',
        worldMonth: state.tick,
        year: playerAgeYears,
        location: fac.territory?.[0] || state.world.primaryCityName,
        actors: [npc.name, fac.leaderName || ''],
        title: `การผลัดเปลี่ยนผู้นำแห่ง ${fac.name}`,
        summary: succLog,
        worldEffects: [`${fac.name} ความมั่นคง -8 ชั่วคราวระหว่างเปลี่ยนผ่านอำนาจ`],
        category: fac.type === 'kingdom' ? 'kingdom' : 'guild'
      });
    }

    return `${npc.name} (${npc.careerName}) เสียชีวิตลงด้วยวัย ${npcAgeYears} ปี (${cause})`;
  }

  public static markNpcDead(
    npc: NPCEntity,
    tick: number,
    cause: string,
    playerAgeYears: number
  ): void {
    npc.alive = false;
    npc.inParty = false;
    npc.deathCause = cause;
    npc.deathTick = tick;
    npc.shortTermGoal = 'ล่วงลับไปแล้ว';
    this.recordNpcHistory(npc, tick, playerAgeYears, `เสียชีวิต: ${cause}`, 'death');
  }

  public static recordNpcHistory(
    npc: NPCEntity,
    tick: number,
    playerAgeYears: number,
    summary: string,
    tag: string
  ): void {
    npc.memory.unshift({
      tick,
      ageYears: playerAgeYears,
      summary,
      tag
    });
    if (npc.memory.length > 25) {
      npc.memory.length = 25;
    }
    if (!npc.lifeHistory) npc.lifeHistory = [];
    const npcAge = Math.floor(npc.ageMonths / 12);
    npc.lifeHistory.unshift(`[อายุ ${npcAge} ปี] ${summary}`);
    if (npc.lifeHistory.length > 25) {
      npc.lifeHistory.length = 25;
    }
  }
}
