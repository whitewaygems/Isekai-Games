import {
  ActiveEventInstance,
  CausalConsequenceNode,
  GameState,
  NPCEntity,
  PlayerParticipationMode,
  StoryActorRoleAssignment,
  StoryNodeAutonomousOutcome,
  StoryNodeDefinition,
  StoryRoleType,
  WorldCrisisRecord,
  WorldStoryState
} from '../types/game';
import { SeededRNG } from '../utils/rng';
import { getRankIndex, isRankAtLeast } from '../data/common';
import {
  ALL_STORY_ROLES,
  STORY_ROLE_LABELS,
  createInitialSideStoryArcs,
  getActTitleForWorld,
  getAllStoryNodesForWorld,
  getEndingById,
  getMainStoryNodesForWorld,
  getSideStoryNodesForWorld,
  getStoryNodeById
} from '../data/mainStoryCatalog';
import { storyNodeToEventDefinition } from '../data/events';
import { NarrativeEngine } from './NarrativeEngine';
import { NPCSimulationEngine } from './NPCSimulationEngine';
import { RelationshipEngine } from './RelationshipEngine';
import { WorldSimulationEngine } from './WorldSimulationEngine';

export class MainStoryDirector {
  /**
   * Initializes WorldStoryState for a new life or migrated save.
   */
  public static createInitialWorldStoryState(state: GameState): WorldStoryState {
    const worldType = state.character.world;
    const mainArcId =
      worldType === 'isekai' ? 'main_isekai_crystal_crown' : 'main_hunter_rift_era';
    const mainArcTitle =
      worldType === 'isekai' ? 'สงครามแห่งมงกุฎผลึก' : 'ยุคแห่งรอยแยก';

    const allNodes = getAllStoryNodesForWorld(worldType);
    const nodeStatuses: WorldStoryState['nodeStatuses'] = {};
    for (const node of allNodes) {
      nodeStatuses[node.id] = 'LOCKED';
    }

    const actorRoles = this.assignInitialActorRoles(state);

    return {
      mainArcId,
      mainArcTitle,
      currentAct: 1,
      actTitle: getActTitleForWorld(worldType, 1),
      status: 'IN_PROGRESS',
      nodeStatuses,
      resolvedNodeIds: [],
      failedNodeIds: [],
      expiredNodeIds: [],
      activeNodeId: null,
      pendingStoryEventQueue: [],
      lastMajorStoryChoiceTick: -24,
      lastStoryProgressTick: 0,
      actorRoles,
      sideArcs: createInitialSideStoryArcs(worldType),
      storyHistory: [],
      causalGraph: [],
      playerParticipationCount: 0,
      playerParticipationModes: {},
      contradictionCount: 0
    };
  }

  /**
   * Ensures state.worldStory exists (for backward compatibility with older saves).
   */
  public static ensureWorldStoryState(state: GameState): WorldStoryState {
    if (!state.worldStory) {
      state.worldStory = this.createInitialWorldStoryState(state);
    }
    return state.worldStory;
  }

  /**
   * Assigns initial NPCs to the 8 core Story Roles based on actual faction leadership,
   * rivals, and stats.
   */
  public static assignInitialActorRoles(
    state: GameState
  ): Record<StoryRoleType, StoryActorRoleAssignment> {
    const { npcs, world } = state;
    const aliveNpcs = npcs.filter((n) => n.alive);
    const rivals = aliveNpcs.filter((n) => n.isRival || n.role === 'rival');
    const factions = world.factions || [];

    const findLeaderNpc = (predicate: (f: typeof factions[number]) => boolean): NPCEntity | undefined => {
      const fac = factions.find(predicate);
      if (fac?.leaderNpcId) {
        const leader = aliveNpcs.find((n) => n.id === fac.leaderNpcId);
        if (leader) return leader;
      }
      return undefined;
    };

    const heroNpc =
      rivals.sort((a, b) => b.stats.power - a.stats.power)[0] ||
      aliveNpcs.find((n) => n.role === 'friend') ||
      aliveNpcs[0];

    const guildLeaderNpc =
      findLeaderNpc((f) => f.type === 'guild') ||
      aliveNpcs.find((n) => n.role === 'mentor') ||
      aliveNpcs[1] ||
      heroNpc;

    const rulerNpc =
      findLeaderNpc((f) => f.type === 'kingdom' || f.type === 'association') ||
      aliveNpcs[2] ||
      guildLeaderNpc;

    const commanderNpc =
      findLeaderNpc(
        (f) =>
          f.id.includes('solaris') ||
          f.id.includes('aegis') ||
          f.id.includes('crimson') ||
          f.type === 'kingdom'
      ) ||
      rivals[1] ||
      aliveNpcs[3] ||
      heroNpc;

    const researchNpc =
      findLeaderNpc((f) => f.type === 'magic_order' || f.type === 'corporation') ||
      aliveNpcs.slice().sort((a, b) => b.stats.int - a.stats.int)[0] ||
      heroNpc;

    const responderNpc =
      rivals[2] ||
      aliveNpcs.find((n) => n.role === 'friend') ||
      aliveNpcs.slice().sort((a, b) => b.stats.vit - a.stats.vit)[0] ||
      heroNpc;

    const antagonistNpc =
      findLeaderNpc((f) => f.type === 'cult_or_syndicate') ||
      rivals[3] ||
      aliveNpcs[aliveNpcs.length - 1] ||
      heroNpc;

    const mediatorNpc =
      findLeaderNpc((f) => f.id.includes('sylvania') || f.type === 'association') ||
      aliveNpcs.find((n) => n.role === 'parent') ||
      researchNpc;

    const buildRole = (
      role: StoryRoleType,
      npc: NPCEntity | undefined
    ): StoryActorRoleAssignment => ({
      role,
      labelThai: STORY_ROLE_LABELS[role],
      npcId: npc ? npc.id : null,
      npcName: npc ? npc.name : 'ตำแหน่งว่าง',
      factionId: npc?.factionId,
      assignedAtTick: state.tick || 0,
      previousHolderIds: [],
      replacementHistory: []
    });

    return {
      HERO_CANDIDATE: buildRole('HERO_CANDIDATE', heroNpc),
      GUILD_LEADER: buildRole('GUILD_LEADER', guildLeaderNpc),
      KINGDOM_RULER: buildRole('KINGDOM_RULER', rulerNpc),
      MILITARY_COMMANDER: buildRole('MILITARY_COMMANDER', commanderNpc),
      RESEARCH_LEADER: buildRole('RESEARCH_LEADER', researchNpc),
      CRISIS_RESPONDER: buildRole('CRISIS_RESPONDER', responderNpc),
      ANTAGONIST: buildRole('ANTAGONIST', antagonistNpc),
      POLITICAL_MEDIATOR: buildRole('POLITICAL_MEDIATOR', mediatorNpc)
    };
  }

  /**
   * PHASE 5 SECTION 7: STORY ACTOR REPLACEMENT
   * Checks if any Story Role holder has died and replaces them deterministically
   * based on succession, qualifications, and faction situation.
   * Never spawns a random out-of-nowhere NPC; promotes from existing living Tier 1/2 NPCs.
   */
  public static validateAndSyncActorRoles(state: GameState): string[] {
    const ws = this.ensureWorldStoryState(state);
    const replacementLogs: string[] = [];
    const ageYears = Math.floor(state.character.ageMonths / 12);

    // If player earned Hero Candidate flag and is alive, reflect it
    if (state.storyFlags['ms_player_is_hero_candidate'] && state.character.alive) {
      const heroRole = ws.actorRoles.HERO_CANDIDATE;
      if (!heroRole.isPlayerHolder) {
        if (heroRole.npcId) {
          heroRole.previousHolderIds.push(heroRole.npcId);
        }
        heroRole.isPlayerHolder = true;
        heroRole.npcId = 'player';
        heroRole.npcName = state.character.name;
        heroRole.assignedAtTick = state.tick;
      }
    }

    const usedNpcIds = new Set<string>();
    for (const r of ALL_STORY_ROLES) {
      const assign = ws.actorRoles[r];
      if (!assign) continue;
      if (assign.isPlayerHolder && state.character.alive) continue;
      const npc = assign.npcId ? state.npcs.find((n) => n.id === assign.npcId) : undefined;
      if (npc && npc.alive) {
        usedNpcIds.add(npc.id);
      }
    }

    for (const role of ALL_STORY_ROLES) {
      const assign = ws.actorRoles[role];
      if (!assign) continue;

      if (assign.isPlayerHolder) {
        if (state.character.alive) continue;
        assign.isPlayerHolder = false;
      }

      const currentNpc = assign.npcId
        ? state.npcs.find((n) => n.id === assign.npcId)
        : undefined;

      if (currentNpc && currentNpc.alive) {
        // Keep name and faction synced
        assign.npcName = currentNpc.name;
        assign.factionId = currentNpc.factionId;
        continue;
      }

      // Current holder died or is vacant -> find legitimate successor!
      const oldName = assign.npcName || 'ผู้ดำรงตำแหน่งเดิม';
      if (assign.npcId && !assign.previousHolderIds.includes(assign.npcId)) {
        assign.previousHolderIds.push(assign.npcId);
      }

      const candidate = this.findQualifiedRoleSuccessor(state, role, usedNpcIds, assign.factionId);

      if (candidate) {
        usedNpcIds.add(candidate.id);
        if (candidate.tier === 2) {
          RelationshipEngine.promoteToTier1(
            candidate,
            `ก้าวขึ้นรับบทบาทสำคัญระดับโลก: ${STORY_ROLE_LABELS[role]}`,
            state.tick,
            ageYears
          );
        }
        assign.npcId = candidate.id;
        assign.npcName = candidate.name;
        assign.factionId = candidate.factionId;
        assign.assignedAtTick = state.tick;
        assign.replacementHistory.push({
          tick: state.tick,
          oldNpcName: oldName,
          newNpcName: candidate.name,
          reason: `สืบทอดบทบาท ${STORY_ROLE_LABELS[role]} แทน ${oldName} ที่ล่วงลับ`
        });
        delete state.storyFlags[`role_vacant_${role}`];

        const summary = `${candidate.name} ก้าวขึ้นรับตำแหน่ง "${STORY_ROLE_LABELS[role]}" แทน ${oldName} ที่เสียชีวิต`;
        replacementLogs.push(summary);

        this.recordCausalConsequence(state, {
          causeEventId: `actor_replace_${role}_${state.tick}`,
          causeActorId: candidate.id,
          causeActorName: candidate.name,
          actionSummary: summary,
          targetIds: [candidate.id],
          affectedSystems: ['NPC', 'MAIN_STORY', 'FACTION'],
          effects: {
            immediate: `${candidate.name} เข้ารับบทบาท ${STORY_ROLE_LABELS[role]}`,
            midTerm: 'ทิศทางของเนื้อเรื่องหลักปรับเปลี่ยนตามบุคลิกและพลังของผู้สืบทอดคนใหม่',
            stateDeltaSummary: [`Role ${role} -> ${candidate.name}`]
          },
          createdMonth: state.tick,
          effectiveMonth: state.tick,
          resolvedMonth: state.tick,
          status: 'RESOLVED',
          relatedStoryArcId: ws.mainArcId,
          isKnownToPlayer: Boolean(candidate.knownToPlayer)
        });

        WorldSimulationEngine.recordHistoricalEvent(state.world, {
          id: `hist_role_rep_${state.tick}_${role}`,
          eventId: `actor_replace_${role}`,
          worldMonth: state.tick,
          year: ageYears,
          location: candidate.location || state.world.primaryCityName,
          actors: [oldName, candidate.name],
          title: `การเปลี่ยนผ่านผู้นำบทบาท: ${STORY_ROLE_LABELS[role]}`,
          summary,
          worldEffects: [`${candidate.name} รับบทบาท ${STORY_ROLE_LABELS[role]}`],
          category: 'main_story',
          relatedStoryArc: ws.mainArcId,
          isKnownToPlayer: true
        });
      } else {
        // No qualified NPC available -> open Failed / Alternative Route!
        assign.npcId = null;
        assign.npcName = 'ตำแหน่งว่าง (ไร้ผู้สืบทอด)';
        state.storyFlags[`role_vacant_${role}`] = true;
        if (role === 'HERO_CANDIDATE') {
          state.storyFlags['ms_hero_candidate_fallen_unreplaced'] = true;
        }
        replacementLogs.push(
          `บทบาท "${STORY_ROLE_LABELS[role]}" ว่างลงหลังจาก ${oldName} เสียชีวิตโดยไม่มีผู้มีคุณสมบัติทดแทน เปิดเส้นทางเนื้อเรื่องทางเลือก`
        );
      }
    }

    return replacementLogs;
  }

  private static findQualifiedRoleSuccessor(
    state: GameState,
    role: StoryRoleType,
    usedNpcIds: Set<string>,
    preferredFactionId?: string
  ): NPCEntity | undefined {
    const alivePool = state.npcs.filter(
      (n) =>
        n.alive &&
        n.ageMonths >= 14 * 12 &&
        !usedNpcIds.has(n.id)
    );
    if (alivePool.length === 0) return undefined;

    // 1. Check Faction Leader if role is tied to a faction
    if (preferredFactionId) {
      const fac = state.world.factions.find((f) => f.id === preferredFactionId);
      if (fac && fac.influence > 0 && fac.leaderNpcId) {
        const facLeader = alivePool.find((n) => n.id === fac.leaderNpcId);
        if (facLeader) return facLeader;
      }
    }

    // 2. Role-specific qualification scoring
    const scored = alivePool
      .map((n) => {
        let score = n.stats.power * 0.4 + n.stats.int * 0.3 + n.stats.vit * 0.2;
        if (n.tier === 1) score += 20;
        if (preferredFactionId && n.factionId === preferredFactionId) score += 25;

        if (role === 'HERO_CANDIDATE') {
          if (state.character.world === 'hunter' && !n.awakened) return { npc: n, score: -999 };
          if (n.stats.power < 22) return { npc: n, score: -999 };
          score = n.stats.power * 1.4 + getRankIndex(n.rank) * 15 + (n.isRival ? 30 : 0);
        } else if (role === 'RESEARCH_LEADER' || role === 'POLITICAL_MEDIATOR') {
          score = n.stats.int * 1.5 + n.stats.wealth * 0.05;
        } else if (role === 'MILITARY_COMMANDER' || role === 'CRISIS_RESPONDER') {
          score = n.stats.power * 1.2 + n.stats.vit * 0.8;
        } else if (role === 'ANTAGONIST') {
          const isDarkFaction =
            n.factionId.includes('abyss') ||
            n.factionId.includes('eclipse') ||
            n.personality === 'RUTHLESS' ||
            n.personality === 'AMBITIOUS';
          score = n.stats.power * 1.1 + (isDarkFaction ? 45 : 0);
        }
        return { npc: n, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score);

    return scored[0]?.npc;
  }

  /**
   * PHASE 5 SECTION 9: STATEFUL WORLD CRISIS PROGRESSION
   * Crises evolve monthly across DORMANT -> EMERGING -> ESCALATING -> CRITICAL -> RESOLVING -> RESOLVED | FAILED
   */
  public static updateStatefulCrises(state: GameState, rng: SeededRNG): void {
    const { world } = state;
    const ws = this.ensureWorldStoryState(state);
    if (!world.activeCrises) world.activeCrises = [];
    const ageYears = Math.floor(state.character.ageMonths / 12);

    // Spawn main world crisis when reaching Act 3 or high threat if not already spawned
    const mainCrisisId =
      world.worldType === 'isekai'
        ? 'crisis_isekai_crystal_abyss'
        : 'crisis_hunter_dimensional_convergence';

    const hasMainCrisis = world.activeCrises.some((c) => c.id === mainCrisisId);
    if (
      !hasMainCrisis &&
      (ws.currentAct >= 3 || (ageYears >= 18 && world.threatLevel >= 48)) &&
      ws.status === 'IN_PROGRESS'
    ) {
      this.spawnOrActivateMainCrisis(state, mainCrisisId);
    }

    // Calculate response power from active guilds/kingdoms + living HERO_CANDIDATE & CRISIS_RESPONDER
    const activeFactions = world.factions.filter(
      (f) => f.influence > 15 && f.type !== 'cult_or_syndicate'
    );
    const avgFactionPower =
      activeFactions.length > 0
        ? activeFactions.reduce((acc, f) => acc + (f.power || f.influence), 0) /
          activeFactions.length
        : 30;

    const responderId = ws.actorRoles.CRISIS_RESPONDER?.npcId;
    const responderNpc = responderId
      ? state.npcs.find((n) => n.id === responderId && n.alive)
      : undefined;
    const responderBonus = responderNpc ? Math.min(8, Math.round(responderNpc.stats.power / 18)) : 0;

    for (const crisis of world.activeCrises) {
      if (crisis.resolved || crisis.state === 'RESOLVED' || crisis.state === 'FAILED') {
        continue;
      }

      if (!crisis.state || crisis.state === 'DORMANT') {
        crisis.state = 'EMERGING';
      }
      if (typeof crisis.crisisProgress !== 'number') crisis.crisisProgress = 20;
      if (typeof crisis.responseProgress !== 'number') crisis.responseProgress = 15;

      // Monthly progression based on threat, war tension, and faction response
      const escalationDelta =
        Math.round((world.threatLevel + world.warTension) / 38) +
        (crisis.state === 'CRITICAL' ? 3 : 1) +
        rng.nextInt(0, 2);

      const responseDelta =
        Math.round(avgFactionPower / 24) +
        responderBonus +
        (world.stability >= 65 ? 2 : 0) -
        (world.warTension >= 65 ? 2 : 0);

      crisis.crisisProgress = Math.max(0, Math.min(100, crisis.crisisProgress + escalationDelta));
      crisis.responseProgress = Math.max(
        0,
        Math.min(100, crisis.responseProgress + Math.max(1, responseDelta))
      );
      crisis.severity = Math.max(10, Math.min(100, crisis.crisisProgress));

      // State Machine Transitions (never resets arbitrarily!)
      if (crisis.responseProgress >= 100) {
        crisis.state = 'RESOLVED';
        crisis.resolved = true;
        crisis.resolvedAtTick = state.tick;
        crisis.resolutionSummary = `กองกำลังผสมและหน่วยรับมือวิกฤตสามารถควบคุม "${crisis.title}" ได้สำเร็จ`;
        world.threatLevel = Math.max(5, world.threatLevel - 15);
        world.stability = Math.min(100, world.stability + 10);
        world.publicSafety = Math.min(100, world.publicSafety + 10);

        WorldSimulationEngine.recordHistoricalEvent(world, {
          id: `hist_crisis_res_${state.tick}_${crisis.id}`,
          eventId: crisis.id,
          worldMonth: state.tick,
          year: ageYears,
          location: crisis.location,
          actors: activeFactions.slice(0, 3).map((f) => f.name),
          title: `ยุติมหาวิกฤตสำเร็จ: ${crisis.title}`,
          summary: crisis.resolutionSummary,
          worldEffects: ['Threat -15', 'Stability +10', 'Public Safety +10'],
          category: 'crisis',
          relatedStoryArc: crisis.relatedStoryArcId || ws.mainArcId,
          isKnownToPlayer: true
        });
      } else if (crisis.crisisProgress >= 100 && crisis.responseProgress < 60) {
        crisis.state = 'FAILED';
        crisis.resolved = true;
        crisis.resolvedAtTick = state.tick;
        crisis.resolutionSummary = `แนวป้องกันพ่ายแพ้ต่อ "${crisis.title}" สร้างความเสียหายระดับประวัติศาสตร์`;
        world.stability = Math.max(5, world.stability - 15);
        world.economy = Math.max(5, world.economy - 12);
        world.publicSafety = Math.max(5, world.publicSafety - 15);
        state.storyFlags['world_crisis_defense_failed'] = true;

        WorldSimulationEngine.recordHistoricalEvent(world, {
          id: `hist_crisis_fail_${state.tick}_${crisis.id}`,
          eventId: crisis.id,
          worldMonth: state.tick,
          year: ageYears,
          location: crisis.location,
          actors: activeFactions.slice(0, 2).map((f) => f.name),
          title: `แนวป้องกันพังทลายในวิกฤต: ${crisis.title}`,
          summary: crisis.resolutionSummary,
          worldEffects: ['Stability -15', 'Economy -12', 'Public Safety -15'],
          category: 'crisis',
          relatedStoryArc: crisis.relatedStoryArcId || ws.mainArcId,
          isKnownToPlayer: true
        });
      } else if (crisis.responseProgress >= 65 && crisis.responseProgress > crisis.crisisProgress) {
        crisis.state = 'RESOLVING';
      } else if (crisis.crisisProgress >= 75) {
        crisis.state = 'CRITICAL';
      } else if (crisis.crisisProgress >= 45) {
        crisis.state = 'ESCALATING';
      } else {
        crisis.state = 'EMERGING';
      }
    }
  }

  public static spawnOrActivateMainCrisis(state: GameState, crisisId: string): WorldCrisisRecord {
    const { world } = state;
    const ws = this.ensureWorldStoryState(state);
    if (!world.activeCrises) world.activeCrises = [];

    const existing = world.activeCrises.find((c) => c.id === crisisId);
    if (existing) {
      if (existing.state === 'DORMANT') existing.state = 'EMERGING';
      return existing;
    }

    const isIsekai = world.worldType === 'isekai';
    const newCrisis: WorldCrisisRecord = {
      id: crisisId,
      title: isIsekai
        ? 'มหาวิกฤตสงครามมงกุฎผลึกและการรุกรานแห่งหุบเหว'
        : 'มหาวิกฤตการหลอมรวมรอยแยกมิติและดันเจี้ยนเบรกระดับประเทศ',
      category: isIsekai ? 'war' : 'dungeon_break',
      location: world.primaryCityName,
      severity: 35,
      startedAtTick: state.tick,
      involvedFactionIds: world.factions.map((f) => f.id),
      cause: isIsekai
        ? 'การแย่งชิงมงกุฎผลึกและการปะทุของรอยแยกหุบเหวทมิฬ'
        : 'การสั่นพ้องของโครงข่ายเกตระดับสูงและแผนการขององค์กรอีคลิปส์',
      resolved: false,
      state: 'EMERGING',
      origin: isIsekai ? 'หุบเขาเวหาและป้อมปราการศิลาทมิฬ' : 'เขตวิจัยอ่าวตะวันออกและใจกลางมหานคร',
      affectedRegions: (world.regions || []).map((r) => r.name),
      keyActorIds: Object.values(ws.actorRoles)
        .map((a) => a.npcId)
        .filter((id): id is string => Boolean(id)),
      crisisProgress: 28,
      responseProgress: 20,
      escalationConditionText: isIsekai
        ? 'สงครามระหว่างอาณาจักรยืดเยื้อหรือมลพิษมานาพุ่งเกิน 75%'
        : 'เกตระดับสูงไม่ถูกเคลียร์หรือความร่วมมือระหว่างกิลด์ล้มเหลว',
      resolutionConditionText: isIsekai
        ? 'ผนึกรอยแยกหุบเหวหรือบรรลุข้อตกลงสันติภาพ/รวมอาณาจักร (Response 100%)'
        : 'เดินเครื่องโครงข่ายควบคุมความถี่หรือทำลายแกนรอยแยกต้นกำเนิด (Response 100%)',
      historicalImpact: isIsekai
        ? 'วิกฤตการณ์ครั้งใหญ่ที่สุดในประวัติศาสตร์ทวีปเอลโดรา'
        : 'วิกฤตการณ์ตัดสินอนาคตของมนุษยชาติในยุคแห่งรอยแยก',
      relatedStoryArcId: ws.mainArcId
    };

    world.activeCrises.unshift(newCrisis);
    return newCrisis;
  }

  /**
   * PHASE 5 SECTION 12: STORY INTEGRITY VALIDATOR
   * Validates if a Story Node is eligible to become AVAILABLE or ACTIVE.
   */
  public static validateNodeEligibility(
    state: GameState,
    node: StoryNodeDefinition
  ): { eligible: boolean; reason?: string } {
    const ws = this.ensureWorldStoryState(state);
    const { character, world, storyFlags } = state;
    const ageYears = Math.floor(character.ageMonths / 12);

    // 1. World check
    if (node.worldId !== character.world) {
      return { eligible: false, reason: 'ไม่ตรงกับโลกปัจจุบัน' };
    }

    // 2. Status check: never re-run RESOLVED, FAILED, or EXPIRED nodes
    const status = ws.nodeStatuses[node.id];
    if (status === 'RESOLVED' || status === 'FAILED' || status === 'EXPIRED') {
      return { eligible: false, reason: `โหนดมีสถานะ ${status} แล้ว` };
    }
    if (ws.resolvedNodeIds.includes(node.id)) {
      return { eligible: false, reason: 'โหนดนี้ถูกดำเนินการไปแล้ว' };
    }

    // 3. If Main Story already ended, no more Main Story nodes may fire
    if (!node.isSideArc && (ws.status === 'COMPLETED' || ws.status === 'RESOLVED_EARLY' || storyFlags['main_story_ended'])) {
      return { eligible: false, reason: 'เนื้อเรื่องหลักสิ้นสุดลงแล้ว' };
    }

    // 4. Strict Age 12 Rule: No Main/Side Story Node before Age 12 (144 months)
    if (character.ageMonths < 144) {
      return { eligible: false, reason: 'อายุยังไม่ถึง 12 ปีบริบูรณ์ (144 เดือน)' };
    }
    if (character.world === 'hunter' && (character.ageMonths < 144 || !world.firstGateOpened)) {
      return { eligible: false, reason: 'เกตแรกยังไม่เปิด (ก่อนอายุ 12 ปี)' };
    }

    // 5. Age & Tick Prerequisites (Authoritative in months)
    const pre = node.prerequisites;
    if (typeof pre.minAgeYears === 'number' && character.ageMonths < pre.minAgeYears * 12) {
      return { eligible: false, reason: `อายุยังไม่ถึง ${pre.minAgeYears} ปี (${pre.minAgeYears * 12} เดือน)` };
    }
    if (typeof pre.minTick === 'number' && state.tick < pre.minTick) {
      return { eligible: false, reason: `เวลายังไม่ถึงเดือนที่ ${pre.minTick}` };
    }

    // 6. Graph Topology Prerequisites
    if (pre.requiredResolvedNodes && pre.requiredResolvedNodes.length > 0) {
      for (const reqId of pre.requiredResolvedNodes) {
        if (!ws.resolvedNodeIds.includes(reqId)) {
          return { eligible: false, reason: `รอโหนดก่อนหน้า: ${reqId}` };
        }
      }
    }

    if (pre.anyOfResolvedNodes && pre.anyOfResolvedNodes.length > 0) {
      const hasAny = pre.anyOfResolvedNodes.some((reqId) => ws.resolvedNodeIds.includes(reqId));
      if (!hasAny) {
        return { eligible: false, reason: 'ยังไม่ผ่านโหนดทางเลือกก่อนหน้า' };
      }
    }

    if (pre.forbiddenResolvedNodes && pre.forbiddenResolvedNodes.length > 0) {
      if (pre.forbiddenResolvedNodes.some((fId) => ws.resolvedNodeIds.includes(fId))) {
        ws.nodeStatuses[node.id] = 'EXPIRED';
        return { eligible: false, reason: 'โหนดถูกยกเลิกจากเส้นทางอื่น' };
      }
    }

    // 7. Story Flags
    if (pre.requiredFlags && pre.requiredFlags.length > 0) {
      for (const f of pre.requiredFlags) {
        const hasFlag =
          Boolean(storyFlags[f]) ||
          (f === 'isekai_blessing_awakened' && character.world === 'isekai' && ageYears >= 12) ||
          (f === 'survived_first_gate_day' && character.world === 'hunter' && ageYears >= 12);
        if (!hasFlag) {
          return { eligible: false, reason: `ขาด Story Flag: ${f}` };
        }
      }
    }

    if (pre.forbiddenFlags && pre.forbiddenFlags.length > 0) {
      for (const f of pre.forbiddenFlags) {
        if (storyFlags[f]) {
          ws.nodeStatuses[node.id] = 'EXPIRED';
          return { eligible: false, reason: `มี Forbidden Flag: ${f}` };
        }
      }
    }

    // 8. World Requirements
    if (node.worldRequirements) {
      const wr = node.worldRequirements;
      if (typeof wr.minThreat === 'number' && world.threatLevel < wr.minThreat) {
        return { eligible: false, reason: 'ระดับภัยคุกคามโลกยังไม่ถึงเกณฑ์' };
      }
      if (typeof wr.maxThreat === 'number' && world.threatLevel > wr.maxThreat) {
        return { eligible: false, reason: 'ระดับภัยคุกคามโลกสูงเกินเกณฑ์' };
      }
      if (typeof wr.minWarTension === 'number' && world.warTension < wr.minWarTension) {
        return { eligible: false, reason: 'ความตึงเครียดสงครามยังไม่ถึงเกณฑ์' };
      }
      if (typeof wr.maxStability === 'number' && world.stability > wr.maxStability) {
        return { eligible: false, reason: 'เสถียรภาพโลกสูงเกินเกณฑ์วิกฤต' };
      }
    }

    // 9. NPC Role Requirements (After Actor Replacement check)
    if (node.npcRequirements?.requiredAliveRoles) {
      for (const role of node.npcRequirements.requiredAliveRoles) {
        const assign = ws.actorRoles[role];
        if (!assign || (!assign.isPlayerHolder && !assign.npcId)) {
          return { eligible: false, reason: `บทบาท ${role} ไม่มีผู้ดำรงตำแหน่งที่มีชีวิต` };
        }
        if (!assign.isPlayerHolder && assign.npcId) {
          const npc = state.npcs.find((n) => n.id === assign.npcId);
          if (!npc || !npc.alive) {
            return { eligible: false, reason: `ตัวละครในบทบาท ${role} เสียชีวิตแล้ว` };
          }
        }
      }
    }

    return { eligible: true };
  }

  /**
   * PHASE 5 SECTION 10: PLAYER PARTICIPATION SYSTEM
   * Determines how the player relates to a Story Node based on Career, Rank, Fame,
   * Wealth, Awakening, and Story Flags.
   */
  public static determinePlayerParticipationMode(
    state: GameState,
    node: StoryNodeDefinition
  ): PlayerParticipationMode {
    const { character, storyFlags } = state;
    const ageYears = Math.floor(character.ageMonths / 12);

    // If player explicitly opted into a civilian observer test flag
    if (storyFlags['force_observer_mode']) {
      return 'OBSERVER';
    }

    if (node.isSecretUntilDiscovered && character.stats.sense < 45 && character.stats.fame < 35) {
      return 'UNAWARE';
    }

    // Check Opposition flags
    if (
      storyFlags['ms_syndicate_collaborator'] ||
      storyFlags['ms_war_profiteer'] ||
      (character.world === 'isekai' && storyFlags['ms_isekai_allied_with_nobles'] && node.actNumber === 2)
    ) {
      return 'OPPOSITION';
    }

    // Check Direct Participant qualifications
    const isCombatOrHeroicCareer =
      character.careerId.includes('hunter') ||
      character.careerId.includes('knight') ||
      character.careerId.includes('mage') ||
      character.careerId.includes('adventurer') ||
      character.careerId.includes('paladin') ||
      character.careerId.includes('commander');

    const hasHighRank = isRankAtLeast(character.rank, node.actNumber >= 4 ? 'C' : 'E');
    const hasHighFame = character.stats.fame >= (node.actNumber >= 4 ? 35 : 15);
    const isHeroCandidate = Boolean(storyFlags['ms_player_is_hero_candidate']);

    // Act 1 initial awakening/first gate nodes allow any player aged 12+ to choose their stance
    if (node.actNumber === 1 && ageYears >= 12 && !storyFlags['prefer_pure_civilian_life']) {
      return 'DIRECT_PARTICIPANT';
    }

    if (
      isHeroCandidate ||
      (character.awakened && (isCombatOrHeroicCareer || hasHighRank) && hasHighFame)
    ) {
      return 'DIRECT_PARTICIPANT';
    }

    // Check Supporter qualifications (Merchants, Researchers, Guild Staff, Politicians, Wealthy Civilians, Porters)
    const isSupporterCareer =
      character.careerId.includes('merchant') ||
      character.careerId.includes('alchemist') ||
      character.careerId.includes('scholar') ||
      character.careerId.includes('researcher') ||
      character.careerId.includes('entrepreneur') ||
      character.careerId.includes('staff') ||
      character.careerId.includes('doctor') ||
      character.careerId.includes('healer') ||
      character.careerId.includes('blacksmith');

    if (
      isSupporterCareer ||
      character.stats.money >= 80 ||
      character.stats.int >= 35 ||
      character.stats.fame >= 22
    ) {
      return 'SUPPORTER';
    }

    // Ordinary civilian with low fame/rank/money -> OBSERVER (or UNAWARE if distant)
    if (character.stats.int >= 14 || character.stats.sense >= 14) {
      return 'OBSERVER';
    }

    return 'UNAWARE';
  }

  /**
   * PHASE 5 SECTION 5, 13 & 17: MONTHLY MAIN STORY EVALUATION
   * Runs once per month inside the Monthly Simulation Pipeline.
   * - Updates Actor Roles if any actor died
   * - Updates Stateful World Crises
   * - Evaluates Story Graph transitions
   * - Resolves autonomous nodes if player is OBSERVER/UNAWARE (never pausing Auto Play!)
   * - Queues or triggers interactive Choice Event if player is DIRECT_PARTICIPANT/SUPPORTER/OPPOSITION
   *   while respecting Pacing Rules!
   */
  public static evaluateMonthlyStoryProgression(
    state: GameState,
    rng: SeededRNG
  ): {
    interactiveStoryNodeId?: string;
    autonomousLogs: string[];
  } {
    const ws = this.ensureWorldStoryState(state);
    const autonomousLogs: string[] = [];

    // 1. Validate & replace any dead Story Actors
    const replacementLogs = this.validateAndSyncActorRoles(state);
    for (const rLog of replacementLogs) {
      autonomousLogs.push(rLog);
    }

    // 2. Progress Stateful World Crises
    this.updateStatefulCrises(state, rng);

    // 2b. Phase 9.6 Geopolitics <-> Main Story Branching Synchronization
    if (
      state.character.world === 'isekai' &&
      state.storyFlags['p96_isekai_diplomatic_accord'] &&
      !state.storyFlags['ms_p96_isekai_accord_synced']
    ) {
      state.storyFlags['ms_p96_isekai_accord_synced'] = true;
      state.storyFlags['ms_isekai_peace_diplomacy_active'] = true;
      this.recordCausalConsequence(state, {
        causeEventId: 'p96_isekai_diplomatic_accord',
        causeActorId: 'world',
        causeActorName: 'สนธิสัญญาเอลโดรา–วาเลเรีย',
        actionSummary: 'ราชอาณาจักรเอลโดราและจักรวรรดิวาเลเรียลงนามข้อตกลงสันติภาพ/การค้า',
        targetIds: ['ending_isekai_peaceful_accord'],
        affectedSystems: ['MAIN_STORY', 'FACTION', 'WORLD'],
        effects: {
          immediate: 'ความตึงเครียดสงครามชายแดนลดลงและเปิดเส้นทางเนื้อเรื่องหลักสายการทูต',
          midTerm: 'เปิดโอกาสสู่บทสรุปสายสันติภาพและการทูตโดยไม่ถูกบังคับเข้าสงคราม',
          worldLevel: 'ดุลอำนาจทวีปเปลี่ยนจากความขัดแย้งสู่ความร่วมมือตามสนธิสัญญา',
          stateDeltaSummary: ['Flag: p96_isekai_diplomatic_accord', 'Flag: ms_isekai_peace_diplomacy_active']
        },
        createdMonth: state.tick,
        effectiveMonth: state.tick,
        resolvedMonth: state.tick,
        status: 'RESOLVED',
        relatedStoryArcId: ws.mainArcId,
        isKnownToPlayer: true
      });
      autonomousLogs.push('🕊️ สนธิสัญญาระหว่างเอลโดรา–วาเลเรียเปิดเส้นทางสายการทูตในเนื้อเรื่องหลักของโลก');
    } else if (
      state.character.world === 'hunter' &&
      state.world.firstGateOpened &&
      state.storyFlags['p96_hunter_intl_gate_accord'] &&
      !state.storyFlags['ms_p96_hunter_accord_synced']
    ) {
      state.storyFlags['ms_p96_hunter_accord_synced'] = true;
      this.recordCausalConsequence(state, {
        causeEventId: 'p96_hunter_intl_gate_accord',
        causeActorId: 'world',
        causeActorName: 'สภาความร่วมมือเกตนานาชาติ',
        actionSummary: 'นานาประเทศรับรองกรอบความร่วมมือจัดการเกตและมาตรฐานฮันเตอร์ร่วมกัน',
        targetIds: ['ending_hunter_gate_control'],
        affectedSystems: ['MAIN_STORY', 'FACTION', 'WORLD'],
        effects: {
          immediate: 'เพิ่มความร่วมมือรับมือเกตระดับนานาชาติและลดความเสี่ยงรอยแยกบานปลาย',
          midTerm: 'เปิดเส้นทางเนื้อเรื่องหลักสายการกำกับดูแลเกตอย่างเป็นระบบ',
          worldLevel: 'โครงสร้างการเมืองยุคฮันเตอร์พัฒนาสู่ระดับสากล',
          stateDeltaSummary: ['Flag: p96_hunter_intl_gate_accord']
        },
        createdMonth: state.tick,
        effectiveMonth: state.tick,
        resolvedMonth: state.tick,
        status: 'RESOLVED',
        relatedStoryArcId: ws.mainArcId,
        isKnownToPlayer: true
      });
      autonomousLogs.push('🌐 อนุสัญญาจัดการเกตนานาชาติเปลี่ยนทิศทางเนื้อเรื่องหลักสู่ยุคความร่วมมือข้ามชาติ');
    }

    // 3. Check if an ending flag was already set
    this.checkAndFinalizeEndingFromFlags(state);

    // 4. Refresh LOCKED -> AVAILABLE status for all nodes in current world
    const worldNodes = getAllStoryNodesForWorld(state.character.world);
    const availableMainNodes: StoryNodeDefinition[] = [];
    const availableSideNodes: StoryNodeDefinition[] = [];

    for (const node of worldNodes) {
      const check = this.validateNodeEligibility(state, node);
      if (check.eligible) {
        ws.nodeStatuses[node.id] = 'AVAILABLE';
        if (node.isSideArc) {
          availableSideNodes.push(node);
        } else {
          availableMainNodes.push(node);
        }
      }
    }

    // 5. Narrative Pacing Check (Section 13)
    // Minimum 5 months between any story progression nodes so life simulation breathes naturally
    const monthsSinceLastStoryProgress = state.tick - (ws.lastStoryProgressTick || 0);
    if (monthsSinceLastStoryProgress < 5) {
      return { autonomousLogs };
    }

    // Sort available nodes by priority descending
    availableMainNodes.sort((a, b) => b.priority - a.priority);
    availableSideNodes.sort((a, b) => b.priority - a.priority);

    // Pick candidate node (Main Story takes priority over Side Story; Side Story can fire when Main Story is waiting on age/tick)
    const candidateNode = availableMainNodes[0] || (rng.chance(0.45) ? availableSideNodes[0] : undefined);
    if (!candidateNode) {
      return { autonomousLogs };
    }

    const participationMode = this.determinePlayerParticipationMode(state, candidateNode);
    ws.playerParticipationModes[candidateNode.id] = participationMode;

    // Determine if player has at least one available choice on this node
    const evDef = storyNodeToEventDefinition(candidateNode.id);
    const instantiated = evDef
      ? NarrativeEngine.instantiateActiveEvent(state, evDef)
      : undefined;
    const hasEligibleChoice = Boolean(
      instantiated && instantiated.choices.some((c) => c.isAvailable)
    );

    const monthsSinceLastChoicePopup = state.tick - (ws.lastMajorStoryChoiceTick || -24);
    const canShowInteractiveChoice =
      (participationMode === 'DIRECT_PARTICIPANT' ||
        participationMode === 'SUPPORTER' ||
        participationMode === 'OPPOSITION') &&
      hasEligibleChoice &&
      monthsSinceLastChoicePopup >= 9;

    // If player is OBSERVER or UNAWARE, or if pacing / autonomous mode is active, resolve autonomously!
    if (!canShowInteractiveChoice) {
      // If player is DIRECT_PARTICIPANT but pacing cooldown is active, wait a few months unless player is past minAge + 2 years
      const minAgeMonths = (candidateNode.prerequisites.minAgeYears || 12) * 12;
      if (
        (participationMode === 'DIRECT_PARTICIPANT' || participationMode === 'SUPPORTER') &&
        hasEligibleChoice &&
        monthsSinceLastChoicePopup < 9 &&
        state.character.ageMonths < minAgeMonths + 18
      ) {
        return { autonomousLogs };
      }

      const autoSummary = this.resolveNodeAutonomously(
        state,
        candidateNode,
        rng,
        participationMode === 'DIRECT_PARTICIPANT' ? 'OBSERVER' : participationMode
      );
      autonomousLogs.push(autoSummary);
      return { autonomousLogs };
    }

    // Interactive Choice Event for Player!
    ws.activeNodeId = candidateNode.id;
    ws.nodeStatuses[candidateNode.id] = 'ACTIVE';
    ws.lastMajorStoryChoiceTick = state.tick;
    ws.lastStoryProgressTick = state.tick;

    return {
      interactiveStoryNodeId: candidateNode.id,
      autonomousLogs
    };
  }

  /**
   * Instantiates an ActiveEventInstance for an interactive Main/Side Story Node
   * with role-appropriate narrative text.
   */
  public static instantiateStoryNodeEvent(
    state: GameState,
    nodeId: string
  ): ActiveEventInstance | null {
    const node = getStoryNodeById(nodeId);
    const evDef = storyNodeToEventDefinition(nodeId);
    if (!node || !evDef) return null;

    // Enforce Central Age & Node Eligibility Gate before instantiating story node event
    const minAgeMonths = Math.max(144, (node.prerequisites.minAgeYears || 12) * 12);
    if (state.character.ageMonths < minAgeMonths) {
      return null;
    }
    if (!this.validateNodeEligibility(state, node).eligible) {
      return null;
    }

    const ws = this.ensureWorldStoryState(state);
    const mode = ws.playerParticipationModes[nodeId] || 'DIRECT_PARTICIPANT';

    // Select template matching player participation mode
    const rawTemplate =
      mode === 'SUPPORTER'
        ? node.narrativeTemplates.supporter
        : mode === 'OBSERVER'
        ? node.narrativeTemplates.observer
        : node.narrativeTemplates.direct;

    const primaryRole = node.actors[0];
    const roleActorId = primaryRole ? ws.actorRoles[primaryRole]?.npcId : undefined;
    const roleNpc =
      roleActorId && roleActorId !== 'player'
        ? state.npcs.find((n) => n.id === roleActorId && n.alive)
        : undefined;

    const activeInstance = NarrativeEngine.instantiateActiveEvent(state, {
      ...evDef,
      descriptionTemplate: rawTemplate
    });

    activeInstance.storyNodeId = node.id;
    activeInstance.storyArcId = node.arcId;
    activeInstance.participationMode = mode;
    if (roleNpc) {
      activeInstance.targetNpcId = roleNpc.id;
      activeInstance.targetNpcName = roleNpc.name;
      activeInstance.targetNpcRole = STORY_ROLE_LABELS[primaryRole];
    }

    return activeInstance;
  }

  /**
   * PHASE 5 SECTION 5: AUTONOMOUS STORY RESOLUTION
   * Resolves a Story Node when the player does not participate directly (OBSERVER / UNAWARE),
   * or when NPCs and Factions carry history forward on their own.
   * Never pauses Auto Play!
   */
  public static resolveNodeAutonomously(
    state: GameState,
    node: StoryNodeDefinition,
    rng: SeededRNG,
    participationMode: PlayerParticipationMode = 'OBSERVER'
  ): string {
    const ws = this.ensureWorldStoryState(state);
    const { world, character } = state;
    const ageYears = Math.floor(character.ageMonths / 12);
    const month = character.ageMonths % 12;

    // 1. Evaluate eligible autonomous outcomes based on real world & faction & hero power
    const activeFactions = world.factions.filter((f) => f.influence > 10);
    const maxFactionPower = activeFactions.reduce(
      (max, f) => Math.max(max, f.power || f.influence),
      30
    );
    const heroAssign = ws.actorRoles.HERO_CANDIDATE;
    const heroNpc =
      heroAssign?.npcId && heroAssign.npcId !== 'player'
        ? state.npcs.find((n) => n.id === heroAssign.npcId && n.alive)
        : undefined;
    const heroPower = heroNpc ? heroNpc.stats.power : character.stats.str + character.stats.mana;
    const mainCrisis = (world.activeCrises || [])[0];
    const responseProgress = mainCrisis?.responseProgress || 30;

    const validOutcomes = node.autonomousOutcomes.filter((out) => {
      if (!out.condition) return true;
      const c = out.condition;
      if (typeof c.minFactionPower === 'number' && maxFactionPower < c.minFactionPower) {
        return false;
      }
      if (typeof c.minHeroPower === 'number' && heroPower < c.minHeroPower) {
        return false;
      }
      if (typeof c.minResponseProgress === 'number' && responseProgress < c.minResponseProgress) {
        return false;
      }
      if (typeof c.maxThreatLevel === 'number' && world.threatLevel > c.maxThreatLevel) {
        return false;
      }
      if (c.requiredFlags && !c.requiredFlags.every((f) => Boolean(state.storyFlags[f]))) {
        return false;
      }
      if (c.forbiddenFlags && c.forbiddenFlags.some((f) => Boolean(state.storyFlags[f]))) {
        return false;
      }
      return true;
    });

    const pool = validOutcomes.length > 0 ? validOutcomes : node.autonomousOutcomes;
    const chosen: StoryNodeAutonomousOutcome =
      pool.length > 1
        ? rng.weightedPick(pool.map((o) => ({ item: o, weight: Math.max(1, o.weight) })))
        : pool[0];

    // 2. Apply state changes from autonomous outcome (Idempotent, once per node)
    const stateChanges: string[] = [];

    if (chosen.worldChanges) {
      for (const [k, delta] of Object.entries(chosen.worldChanges)) {
        const key = k as keyof typeof chosen.worldChanges;
        if (typeof delta === 'number' && typeof world[key] === 'number') {
          (world[key] as number) += delta;
          stateChanges.push(`${key} ${delta > 0 ? '+' : ''}${delta}`);
        }
      }
      WorldSimulationEngine.clampWorldMetrics(world);
    }

    const allFlags = [...(node.consequences.setFlags || []), ...(chosen.setFlags || [])];
    for (const flag of allFlags) {
      state.storyFlags[flag] = true;
      if (state.storyMemory) {
        state.storyMemory.flags[flag] = true;
      }
      stateChanges.push(`Flag: ${flag}`);
    }

    if (node.consequences.spawnCrisisId) {
      this.spawnOrActivateMainCrisis(state, node.consequences.spawnCrisisId);
    }

    if (chosen.crisisDelta && world.activeCrises && world.activeCrises.length > 0) {
      const cr = world.activeCrises[0];
      if (typeof chosen.crisisDelta.crisisProgressDelta === 'number') {
        cr.crisisProgress = Math.max(
          0,
          Math.min(100, (cr.crisisProgress || 25) + chosen.crisisDelta.crisisProgressDelta)
        );
      }
      if (typeof chosen.crisisDelta.responseProgressDelta === 'number') {
        cr.responseProgress = Math.max(
          0,
          Math.min(100, (cr.responseProgress || 20) + chosen.crisisDelta.responseProgressDelta)
        );
      }
      if (chosen.crisisDelta.transitionToState) {
        cr.state = chosen.crisisDelta.transitionToState;
        if (cr.state === 'RESOLVED') {
          cr.resolved = true;
          cr.resolvedAtTick = state.tick;
        }
      }
    }

    // Handle Actor Death if autonomous outcome specifies killRoleActor
    if (chosen.killRoleActor) {
      const roleAssign = ws.actorRoles[chosen.killRoleActor];
      if (roleAssign?.npcId && roleAssign.npcId !== 'player') {
        const victim = state.npcs.find((n) => n.id === roleAssign.npcId && n.alive);
        if (victim) {
          NPCSimulationEngine.markNpcDead(
            victim,
            state.tick,
            `พลีชีพในเหตุการณ์ระดับโลก "${node.title}"`,
            ageYears
          );
          stateChanges.push(`${victim.name} พลีชีพ`);
          this.validateAndSyncActorRoles(state);
        }
      }
    }

    // Handle Faction Collapse / Weakening if autonomous outcome specifies weakenFactionType
    if (chosen.weakenFactionType) {
      const targetFac = world.factions.find(
        (f) => f.type === chosen.weakenFactionType && f.influence > 15
      );
      if (targetFac) {
        targetFac.influence = Math.max(5, targetFac.influence - 35);
        targetFac.power = Math.max(10, (targetFac.power || 50) - 35);
        stateChanges.push(`${targetFac.name} อ่อนแอลงอย่างหนัก`);
      }
    }

    // Civilian / Observer ripple effects on daily life
    if (participationMode === 'OBSERVER' && chosen.worldChanges?.threatLevel && chosen.worldChanges.threatLevel > 10) {
      character.stats.stress = Math.min(100, character.stats.stress + 3);
    }

    // 3. Mark Node Resolved & Advance Act / Side Arc
    this.markNodeResolved(
      state,
      node,
      participationMode,
      chosen.label,
      chosen.narrativeSummary,
      stateChanges
    );

    // 4. Check for Ending trigger
    const endingId = chosen.endingId || node.consequences.triggerEndingId;
    if (endingId) {
      this.finalizeMainStoryEnding(state, endingId);
    } else {
      this.checkAndFinalizeEndingFromFlags(state);
    }

    // 5. Push Non-Blocking World News
    WorldSimulationEngine.pushNews(world, {
      id: `news_ms_${state.tick}_${node.id}`,
      tick: state.tick,
      year: ageYears,
      month,
      headline: `[เหตุการณ์หลักของโลก] ${node.title}`,
      category: 'main_story',
      newsFilterCategory: 'World Events',
      location: node.locations[0] || world.primaryCityName,
      relatedArcId: node.arcId,
      impactSummary: chosen.narrativeSummary
    });

    return `[เหตุการณ์โลก] ${node.title}: ${chosen.narrativeSummary}`;
  }

  /**
   * Called by GameEngine / ConsequenceEngine when the player resolves an interactive
   * Choice Event belonging to a Phase 5 Story Node.
   */
  public static onPlayerResolvedStoryChoice(
    state: GameState,
    nodeId: string,
    choiceId: string,
    choiceText: string,
    narrativeOutcome: string,
    deltas: string[]
  ): void {
    const node = getStoryNodeById(nodeId);
    if (!node) return;

    const ws = this.ensureWorldStoryState(state);
    if (ws.resolvedNodeIds.includes(nodeId)) return; // Idempotency guard

    const mode = ws.playerParticipationModes[nodeId] || 'DIRECT_PARTICIPANT';
    ws.playerParticipationCount += 1;

    if (node.consequences.spawnCrisisId) {
      this.spawnOrActivateMainCrisis(state, node.consequences.spawnCrisisId);
    }

    // Boost Crisis Response Progress when player actively participates or supports
    if (state.world.activeCrises && state.world.activeCrises.length > 0) {
      const cr = state.world.activeCrises[0];
      if (!cr.resolved) {
        cr.responseProgress = Math.min(100, (cr.responseProgress || 20) + 18);
        if (cr.responseProgress >= 65 && cr.state !== 'RESOLVED') {
          cr.state = 'RESOLVING';
        }
      }
    }

    this.markNodeResolved(
      state,
      node,
      mode,
      `การตัดสินใจของ ${state.character.name}: ${choiceText}`,
      narrativeOutcome,
      deltas,
      choiceId
    );

    if (node.consequences.triggerEndingId) {
      this.finalizeMainStoryEnding(state, node.consequences.triggerEndingId);
    } else {
      this.checkAndFinalizeEndingFromFlags(state);
    }
  }

  private static markNodeResolved(
    state: GameState,
    node: StoryNodeDefinition,
    participationMode: PlayerParticipationMode,
    outcomeLabel: string,
    summaryText: string,
    stateChanges: string[],
    choiceId?: string
  ): void {
    const ws = this.ensureWorldStoryState(state);
    const ageYears = Math.floor(state.character.ageMonths / 12);

    ws.nodeStatuses[node.id] = 'RESOLVED';
    if (!ws.resolvedNodeIds.includes(node.id)) {
      ws.resolvedNodeIds.push(node.id);
    }
    if (ws.activeNodeId === node.id) {
      ws.activeNodeId = null;
    }
    ws.lastStoryProgressTick = state.tick;

    // Advance Main Story Act if node specifies advanceActTo or if next node is in a higher Act
    if (!node.isSideArc) {
      if (node.consequences.advanceActTo && node.consequences.advanceActTo > ws.currentAct) {
        ws.currentAct = node.consequences.advanceActTo;
        ws.actTitle = getActTitleForWorld(state.character.world, ws.currentAct);
      } else if (node.actNumber > ws.currentAct) {
        ws.currentAct = node.actNumber;
        ws.actTitle = getActTitleForWorld(state.character.world, ws.currentAct);
      }
    } else {
      // Update Side Story Arc state
      const sideArc = ws.sideArcs.find((s) => s.arcId === node.arcId);
      if (sideArc) {
        if (!sideArc.resolvedNodeIds.includes(node.id)) {
          sideArc.resolvedNodeIds.push(node.id);
        }
        sideArc.currentNodeId = node.nextNodes[0];
        if (node.nextNodes.length === 0) {
          sideArc.status = 'COMPLETED';
          sideArc.outcomeSummary = summaryText;
        }
      }
    }

    const actorsInvolved = node.actors
      .map((r) => ws.actorRoles[r]?.npcName)
      .filter((name): name is string => Boolean(name && !name.includes('ตำแหน่งว่าง')));
    if (
      participationMode === 'DIRECT_PARTICIPANT' ||
      participationMode === 'SUPPORTER' ||
      participationMode === 'OPPOSITION'
    ) {
      if (!actorsInvolved.includes(state.character.name)) {
        actorsInvolved.unshift(state.character.name);
      }
    }

    const isKnownToPlayer = participationMode !== 'UNAWARE' && !node.isSecretUntilDiscovered;

    // Find parent causal IDs
    const parentCauses = ws.causalGraph
      .slice(0, 4)
      .map((c) => c.id);

    // Record Causal Consequence Node (Section 6)
    const causalNode = this.recordCausalConsequence(state, {
      causeEventId: node.id,
      causeActorId:
        participationMode === 'DIRECT_PARTICIPANT' ||
        participationMode === 'SUPPORTER' ||
        participationMode === 'OPPOSITION'
          ? 'player'
          : ws.actorRoles[node.actors[0]]?.npcId || 'world',
      causeActorName:
        participationMode === 'DIRECT_PARTICIPANT' ||
        participationMode === 'SUPPORTER' ||
        participationMode === 'OPPOSITION'
          ? state.character.name
          : ws.actorRoles[node.actors[0]]?.npcName || 'กระแสประวัติศาสตร์โลก',
      actionSummary: `${node.title} (${outcomeLabel})`,
      targetIds: [...node.nextNodes],
      affectedSystems: node.isSideArc
        ? ['WORLD', 'NPC']
        : ['MAIN_STORY', 'WORLD', 'FACTION', 'CRISIS'],
      effects: {
        immediate: summaryText,
        midTerm:
          node.nextNodes.length > 0
            ? `เชื่อมโยงสู่เหตุการณ์ถัดไป (${node.nextNodes.join(', ')})`
            : 'บทสรุปของสายเนื้อเรื่อง',
        worldLevel: node.historicalImpact,
        stateDeltaSummary: stateChanges
      },
      createdMonth: state.tick,
      effectiveMonth: state.tick,
      resolvedMonth: state.tick,
      status: 'RESOLVED',
      parentCauseId: parentCauses[0],
      relatedStoryArcId: node.arcId,
      isKnownToPlayer
    });

    // Record in WorldStoryHistory
    ws.storyHistory.unshift({
      id: `shist_${state.tick}_${node.id}`,
      nodeId: node.id,
      arcId: node.arcId,
      act: node.actNumber,
      tick: state.tick,
      ageYears,
      title: node.title,
      summary: summaryText,
      participationMode,
      actors: actorsInvolved,
      location: node.locations[0] || state.world.primaryCityName,
      outcomeLabel,
      causeIds: [causalNode.id, ...parentCauses.slice(0, 2)],
      stateChanges,
      isKnownToPlayer
    });

    // Record in World History (Section 15)
    WorldSimulationEngine.recordHistoricalEvent(state.world, {
      id: `hist_ms_${state.tick}_${node.id}`,
      eventId: node.id,
      worldMonth: state.tick,
      year: ageYears,
      location: node.locations[0] || state.world.primaryCityName,
      actors: actorsInvolved,
      title: node.title,
      summary: summaryText,
      worldEffects: stateChanges.length > 0 ? stateChanges : [node.historicalImpact],
      category: node.isSideArc ? 'side_story' : 'main_story',
      causeIds: [causalNode.id],
      relatedStoryArc: node.arcId,
      stateChanges,
      isKnownToPlayer
    });

    if (choiceId) {
      state.completedUniqueEvents.push(node.id);
    }
  }

  /**
   * PHASE 5 SECTION 6: TRUE BUTTERFLY EFFECT CAUSAL GRAPH
   * Records a structured CausalConsequenceNode linking Action -> Consequence -> World Change -> Future Events.
   */
  public static recordCausalConsequence(
    state: GameState,
    input: Omit<CausalConsequenceNode, 'id'>
  ): CausalConsequenceNode {
    const ws = this.ensureWorldStoryState(state);
    const newNode: CausalConsequenceNode = {
      ...input,
      id: `causal_${state.tick}_${ws.causalGraph.length + 1}`
    };
    ws.causalGraph.unshift(newNode);
    if (ws.causalGraph.length > 250) {
      ws.causalGraph.length = 250;
    }
    return newNode;
  }

  /**
   * Checks if any Main Story Ending flag is active and finalizes the Main Story arc.
   */
  public static checkAndFinalizeEndingFromFlags(state: GameState): void {
    const ws = this.ensureWorldStoryState(state);
    if (ws.status === 'COMPLETED' || ws.status === 'RESOLVED_EARLY') return;

    const endingFlags = [
      'ending_isekai_unified_crown',
      'ending_isekai_peaceful_accord',
      'ending_isekai_abyss_triumph',
      'ending_isekai_endless_war',
      'ending_isekai_mana_equilibrium',
      'ending_isekai_fading_magic',
      'ending_isekai_early_prevention',
      'ending_hunter_gate_control',
      'ending_hunter_gates_sealed',
      'ending_hunter_permanent_gate_society',
      'ending_hunter_supremacy_regime',
      'ending_hunter_divided_zones',
      'ending_hunter_dimensional_coexistence',
      'ending_hunter_cataclysmic_fallout'
    ];

    for (const eId of endingFlags) {
      if (state.storyFlags[eId]) {
        this.finalizeMainStoryEnding(state, eId);
        break;
      }
    }
  }

  public static finalizeMainStoryEnding(state: GameState, endingId: string): void {
    const ws = this.ensureWorldStoryState(state);
    if (ws.status === 'COMPLETED' || ws.status === 'RESOLVED_EARLY') return;

    const ending = getEndingById(endingId);
    if (!ending) return;

    const ageYears = Math.floor(state.character.ageMonths / 12);
    const isEarly =
      endingId === 'ending_isekai_early_prevention' ||
      Boolean(state.storyFlags['ms_isekai_early_crisis_resolved']) ||
      Boolean(state.storyFlags['ms_hunter_early_crisis_resolved']);

    ws.status = isEarly ? 'RESOLVED_EARLY' : 'COMPLETED';
    ws.endingId = ending.id;
    ws.endingTitle = ending.title;
    ws.endingSummary = ending.description;

    for (const f of ending.setFlags) {
      state.storyFlags[f] = true;
    }

    if (ending.worldChanges) {
      for (const [k, delta] of Object.entries(ending.worldChanges)) {
        const key = k as keyof typeof ending.worldChanges;
        if (typeof delta === 'number' && typeof state.world[key] === 'number') {
          (state.world[key] as number) += delta;
        }
      }
      WorldSimulationEngine.clampWorldMetrics(state.world);
    }

    // Resolve any active main crisis
    if (state.world.activeCrises) {
      for (const cr of state.world.activeCrises) {
        if (!cr.resolved) {
          cr.resolved = true;
          cr.resolvedAtTick = state.tick;
          cr.state =
            endingId.includes('abyss_triumph') || endingId.includes('cataclysmic_fallout')
              ? 'FAILED'
              : 'RESOLVED';
          cr.resolutionSummary = ending.subtitle;
        }
      }
    }

    WorldSimulationEngine.recordHistoricalEvent(state.world, {
      id: `hist_ending_${state.tick}_${ending.id}`,
      eventId: ending.id,
      worldMonth: state.tick,
      year: ageYears,
      location: state.world.primaryCityName,
      actors: [state.character.name, state.world.kingdomOrNationName],
      title: `[บทสรุปประวัติศาสตร์โลก] ${ending.title}`,
      summary: ending.historicalEpilogue,
      worldEffects: [ending.subtitle],
      category: 'main_story',
      relatedStoryArc: ws.mainArcId,
      isKnownToPlayer: true
    });
  }

  /**
   * Audits story state integrity to ensure 0 contradictions:
   * - No dead NPC holds an active Story Role
   * - No resolved node appears twice
   * - No node from the other world is resolved
   */
  public static auditStoryIntegrity(state: GameState): {
    valid: boolean;
    contradictions: string[];
  } {
    const ws = this.ensureWorldStoryState(state);
    const contradictions: string[] = [];

    // 1. Check no dead NPC is currently assigned as active role holder
    for (const role of ALL_STORY_ROLES) {
      const assign = ws.actorRoles[role];
      if (assign && assign.npcId && assign.npcId !== 'player' && !assign.isPlayerHolder) {
        const npc = state.npcs.find((n) => n.id === assign.npcId);
        if (npc && !npc.alive) {
          contradictions.push(`Dead NPC ${npc.name} still holds active role ${role}`);
        }
      }
    }

    // 2. Check no cross-world story node is resolved
    for (const nodeId of ws.resolvedNodeIds) {
      const node = getStoryNodeById(nodeId);
      if (node && node.worldId !== state.character.world) {
        contradictions.push(`Cross-world node ${nodeId} resolved in ${state.character.world}`);
      }
    }

    // 3. Check no duplicate resolved node IDs
    const uniqueResolved = new Set(ws.resolvedNodeIds);
    if (uniqueResolved.size !== ws.resolvedNodeIds.length) {
      contradictions.push('Duplicate node IDs found in resolvedNodeIds');
    }

    // 4. Check Hunter Age 12 rule
    if (
      state.character.world === 'hunter' &&
      state.character.ageMonths < 144 &&
      ws.resolvedNodeIds.length > 0
    ) {
      contradictions.push('Hunter story node resolved before Age 12 First Gate');
    }

    ws.contradictionCount = contradictions.length;
    return {
      valid: contradictions.length === 0,
      contradictions
    };
  }

  /**
   * Helper for tests & UI to get static Story Graph analytics.
   */
  public static getStoryGraphCatalogStats() {
    const isekaiMain = getMainStoryNodesForWorld('isekai');
    const hunterMain = getMainStoryNodesForWorld('hunter');
    const isekaiSide = getSideStoryNodesForWorld('isekai');
    const hunterSide = getSideStoryNodesForWorld('hunter');

    // Verify 0 dead-end non-Act-5 main nodes
    const deadEndMainNodes = [...isekaiMain, ...hunterMain].filter(
      (n) => n.actNumber < 5 && n.nextNodes.length === 0 && !n.consequences.triggerEndingId
    );

    return {
      isekaiMainCount: isekaiMain.length,
      hunterMainCount: hunterMain.length,
      isekaiSideCount: isekaiSide.length,
      hunterSideCount: hunterSide.length,
      deadEndMainNodesCount: deadEndMainNodes.length
    };
  }
}
