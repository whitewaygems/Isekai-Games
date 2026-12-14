import {
  ConflictRecord,
  DiplomaticActionType,
  DiplomaticRelationEdge,
  GameState,
  GlobalCrisisInstance,
  GlobalCrisisType,
  HistoricalPlayerContribution,
  HunterGlobalEra,
  NPCEntity,
  Phase96HistoricalRecord,
  Phase96PoliticsState,
  PlayerPoliticalRoleLevel,
  PlayerPoliticalStatusView,
  PoliticalEntity,
  PoliticalStrategicDirection,
  PopulationMigrationRecord,
  PostConflictRecoveryProject,
  TreatyRecord,
  TreatyType,
  VerifiedWorldNewsRecord,
  WarInstance
} from '../types/game';
import { SeededRNG } from '../utils/rng';
import {
  GOVERNMENT_RULES,
  TREATY_TYPE_LABELS_TH,
  buildInitialDiplomaticRelations,
  buildInitialPoliticalEntities,
  buildInitialRegionTerritories
} from '../data/politics/phase96Catalog';
import { Phase95EconomyEngine } from './Phase95EconomyEngine';
import { Phase6LifeEngine } from './Phase6LifeEngine';
import { WorldSimulationEngine } from './WorldSimulationEngine';

const ROLE_LABELS_TH: Record<PlayerPoliticalRoleLevel, string> = {
  OBSERVER: 'ผู้สังเกตการณ์ (ประชาชนทั่วไป)',
  AFFECTED_CIVILIAN: 'พลเรือนในพื้นที่ได้รับผลกระทบ',
  CONTRIBUTOR: 'ผู้มีส่วนร่วมสนับสนุนสาธารณะ',
  SPECIALIST: 'ผู้เชี่ยวชาญเฉพาะทาง',
  ADVISOR: 'ที่ปรึกษานโยบายและท้องถิ่น',
  DELEGATE: 'ผู้แทนการทูตที่ได้รับมอบหมาย',
  DECISION_MAKER: 'ผู้มีอำนาจอนุมัตินโยบายระดับสูง',
  POLITICAL_LEADER: 'ผู้นำทางการเมืองและผู้บริหารสูงสุด'
};

export interface PoliticsInvariantAuditResult {
  valid: boolean;
  violations: string[];
}

export class Phase96PoliticsEngine {
  private static nextId(pol: Phase96PoliticsState, prefix: string, tick: number): string {
    pol.nextPolSeq = (pol.nextPolSeq || 0) + 1;
    return `${prefix}_${tick}_${pol.nextPolSeq}`;
  }

  private static clamp(v: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, v));
  }

  /**
   * Ensures state.politics96 exists and is safely migrated without fabricating fake war history.
   * Binds real living NPCs from state.npcs as political leaders (never placeholders).
   */
  public static ensurePhase96State(state: GameState, rng?: SeededRNG): Phase96PoliticsState {
    const worldType = state.character.world;
    const firstGateOpened = worldType === 'isekai' || Boolean(state.world.firstGateOpened);

    if (!state.politics96 || state.politics96.initializedWorld !== worldType) {
      const entities = buildInitialPoliticalEntities(worldType, firstGateOpened);
      const regions = buildInitialRegionTerritories(worldType);
      const relations = buildInitialDiplomaticRelations(worldType, state.seed % 97);

      const initHistorical: Phase96HistoricalRecord = {
        recordId: `p96_hist_genesis_${worldType}`,
        worldMonth: state.tick || 0,
        ageYears: Math.floor(state.character.ageMonths / 12),
        eventType: 'KINGDOM_FOUNDING',
        titleThai:
          worldType === 'isekai'
            ? 'สมดุลอำนาจแห่งทวีปเอลโดราและอาณาจักรหลัก'
            : 'ระเบียบความร่วมมือของรัฐอธิปไตยยุคสมัยใหม่',
        summaryThai:
          worldType === 'isekai'
            ? 'ราชอาณาจักรเอลโดรา จักรวรรดิวาเลเรียเหนือ และสหพันธรัฐซิลแวน ต่างดำเนินนโยบายตามผลประโยชน์ของตน'
            : 'ประเทศหลักและองค์กรวิจัยสากลคงความร่วมมือทางการค้าและวิทยาศาสตร์ก่อนยุคเกต',
        participatingEntityIds: Object.keys(entities).filter(
          (id) => entities[id]!.status === 'ACTIVE'
        ),
        participatingNpcIds: [],
        affectedRegionIds: Object.keys(regions),
        causeRecordIds: [],
        beforeStateThai: 'ช่วงก่อนบันทึกศักราชปัจจุบัน',
        afterStateThai: 'ดุลอำนาจภูมิรัฐศาสตร์เริ่มต้นพร้อมผู้นำและสนธิสัญญาพื้นฐาน',
        significance: 4,
        playerContribution: 'UNRELATED',
        visibility: 'PUBLIC',
        knownByEntityIds: Object.keys(entities)
      };

      const initTreaties: TreatyRecord[] =
        worldType === 'isekai'
          ? [
              {
                treatyId: 'tr_init_eldora_sylvan_trade',
                titleThai: 'สนธิสัญญาการค้าเรือเหาะเอลโดรา–ซิลแวน',
                participantEntityIds: ['ent_isekai_eldora', 'ent_isekai_sylvan'],
                authorizedSignatories: [],
                treatyType: 'TRADE_TREATY',
                agreedTermsThai: 'ลดอากรศุลกากรสินค้าเกษตรและศิลาเวท 15% ระหว่างนครหลวงและเมืองท่าซิลแวน',
                resourceCommitmentMonthly: 120,
                tariffReductionPct: 15,
                effectiveWorldMonth: 0,
                expirationWorldMonth: 120,
                proposedWorldMonth: 0,
                negotiationRounds: 2,
                violationRuleThai: 'หากฝ่ายใดจำกัดการค้าโดยพลการ สนธิสัญญาจะถูกระงับและเพิ่มความตึงเครียด',
                visibility: 'PUBLIC',
                status: 'ACTIVE'
              }
            ]
          : [
              {
                treatyId: 'tr_init_eaf_pacific_trade',
                titleThai: 'ความตกลงการค้าท่าเรืออ่าวตะวันออก–แปซิฟิก',
                participantEntityIds: ['ent_hunter_east_asia_fed', 'ent_hunter_pacific_union'],
                authorizedSignatories: [],
                treatyType: 'TRADE_TREATY',
                agreedTermsThai: 'ลดภาษีผ่านด่านสินค้าพาณิชย์ 12% และรับประกันความปลอดภัยเส้นทางเดินเรือ',
                resourceCommitmentMonthly: 180,
                tariffReductionPct: 12,
                effectiveWorldMonth: 0,
                expirationWorldMonth: 120,
                proposedWorldMonth: 0,
                negotiationRounds: 2,
                violationRuleThai: 'การขึ้นภาษีฝ่ายเดียวถือเป็นการละเมิดข้อตกลงการค้า',
                visibility: 'PUBLIC',
                status: 'ACTIVE'
              }
            ];

      state.politics96 = {
        initializedWorld: worldType,
        lastProcessedMonth: -1,
        currentHistoricalAgeThai:
          worldType === 'isekai'
            ? 'ยุคแห่งดุลอำนาจสามอาณาจักร'
            : firstGateOpened
            ? 'ยุคแห่งการตื่นพลังและการก่อตั้งกิลด์'
            : 'ยุคก่อนเกต (สันติภาพเทคโนโลยีสมัยใหม่)',
        hunterGlobalEra:
          worldType === 'hunter'
            ? firstGateOpened
              ? 'ERA_3_EMERGING_HUNTER'
              : 'ERA_1_PRE_GATE'
            : 'ERA_1_PRE_GATE',
        entities,
        regions,
        relations,
        treaties: initTreaties,
        conflicts: [],
        wars: [],
        migrations: [],
        globalCrises: [],
        recoveryProjects: [],
        historicalRecords: [initHistorical],
        verifiedNews: [
          {
            newsId: `vnews_init_${worldType}`,
            worldMonth: state.tick || 0,
            infoType: 'HISTORICAL_RECORD',
            headlineThai: initHistorical.titleThai,
            detailThai: initHistorical.summaryThai,
            sourceRecordId: initHistorical.recordId,
            visibility: 'PUBLIC'
          }
        ],
        monthlyWorldReports: [],
        internationalGatePolicies: [],
        nextPolSeq: 10
      };
      state.phase96Migrated = true;
    }

    const pol = state.politics96;

    // Enforce Hunter Pre-First-Gate activation / deactivation strictly
    if (worldType === 'hunter') {
      for (const ent of Object.values(pol.entities)) {
        if (ent.requiresPostFirstGate) {
          if (!state.world.firstGateOpened) {
            ent.status = 'INACTIVE_PRE_GATE';
          } else if (ent.status === 'INACTIVE_PRE_GATE') {
            ent.status = 'ACTIVE';
            ent.foundingWorldMonth = state.tick;
          }
        }
      }
      if (!state.world.firstGateOpened) {
        pol.hunterGlobalEra = 'ERA_1_PRE_GATE';
        pol.internationalGatePolicies = [];
        pol.globalCrises = pol.globalCrises.filter((c) => !c.requiresPostFirstGate);
      }
    }

    // Bind real living NPCs as leaders for every ACTIVE entity that lacks a valid living leader
    this.ensureValidEntityLeaders(state, pol, rng);

    // Ensure every treaty signatory list reflects real leaders where empty
    for (const tr of pol.treaties) {
      if (tr.authorizedSignatories.length === 0) {
        const [aId, bId] = tr.participantEntityIds;
        const aLead = pol.entities[aId]?.leaderNpcId;
        const bLead = pol.entities[bId]?.leaderNpcId;
        if (aLead) tr.authorizedSignatories.push(aLead);
        if (bLead) tr.authorizedSignatories.push(bLead);
      }
    }

    return pol;
  }

  /**
   * Binds real living NPCs (from state.npcs) to every ACTIVE PoliticalEntity.
   * Never uses fake placeholder IDs and respects faction linkage first.
   */
  private static ensureValidEntityLeaders(
    state: GameState,
    pol: Phase96PoliticsState,
    _rng?: SeededRNG
  ): void {
    const aliveAdults = state.npcs.filter((n) => n.alive && n.ageMonths >= 20 * 12);
    const fallbackAlive = state.npcs.filter((n) => n.alive);
    const pool = aliveAdults.length > 0 ? aliveAdults : fallbackAlive;
    if (pool.length === 0) return;

    const assignedLeaderIds = new Set<string>();
    for (const ent of Object.values(pol.entities)) {
      if (ent.status === 'INACTIVE_PRE_GATE') continue;
      if (ent.leaderNpcId) {
        const existing = state.npcs.find((n) => n.id === ent.leaderNpcId && n.alive);
        if (existing) {
          ent.leaderNpcName = existing.name;
          assignedLeaderIds.add(existing.id);
        } else {
          // Dead leader -> clear so succession assigns a living NPC
          ent.leaderNpcId = null;
        }
      }
    }

    for (const ent of Object.values(pol.entities)) {
      if (ent.status === 'INACTIVE_PRE_GATE') continue;
      if (ent.leaderNpcId) continue;

      let chosen: NPCEntity | undefined;
      if (ent.linkedFactionId) {
        const fac = state.world.factions.find((f) => f.id === ent.linkedFactionId);
        if (fac?.leaderNpcId) {
          const facLeader = pool.find((n) => n.id === fac.leaderNpcId && !assignedLeaderIds.has(n.id));
          if (facLeader) chosen = facLeader;
        }
        if (!chosen) {
          chosen = pool.find((n) => n.factionId === ent.linkedFactionId && !assignedLeaderIds.has(n.id));
        }
      }

      if (!chosen) {
        // Choose highest qualified non-family living NPC by government rule
        const nonFamily = pool.filter(
          (n) =>
            !assignedLeaderIds.has(n.id) &&
            n.role !== 'parent' &&
            n.role !== 'sibling' &&
            n.role !== 'child'
        );
        const candidates = nonFamily.length > 0 ? nonFamily : pool.filter((n) => !assignedLeaderIds.has(n.id));
        const sorted = [...(candidates.length > 0 ? candidates : pool)].sort((a, b) => {
          const rule = GOVERNMENT_RULES[ent.governmentType];
          const fameA = a.stats.fame ?? 0;
          const fameB = b.stats.fame ?? 0;
          const scoreA =
            rule.successionRule === 'MERIT_APPOINTMENT'
              ? a.stats.int * 1.4 + fameA
              : rule.successionRule === 'TERM_ELECTION'
              ? fameA * 1.4 + a.stats.int
              : fameA + a.stats.power * 0.5 + a.stats.int;
          const scoreB =
            rule.successionRule === 'MERIT_APPOINTMENT'
              ? b.stats.int * 1.4 + fameB
              : rule.successionRule === 'TERM_ELECTION'
              ? fameB * 1.4 + b.stats.int
              : fameB + b.stats.power * 0.5 + b.stats.int;
          return scoreB - scoreA;
        });
        chosen = sorted[0];
      }

      if (chosen) {
        assignedLeaderIds.add(chosen.id);
        ent.leaderNpcId = chosen.id;
        ent.leaderNpcName = chosen.name;
        ent.leaderStartMonth = state.tick;
        if (ent.leaderHistory.length === 0) {
          ent.leaderHistory.push({
            npcId: chosen.id,
            npcName: chosen.name,
            startMonth: state.tick
          });
        }
      }
    }
  }

  // =========================================================================
  // SINGLE SOURCE OF TRUTH: ENTITY TREASURY & POPULATION ACCESSORS
  // =========================================================================

  public static getEntityTreasuryBalance(state: GameState, entityId: string): number {
    const pol = state.politics96;
    if (!pol) return 0;
    const ent = pol.entities[entityId];
    if (!ent) return 0;
    if (ent.linkedFactionId) {
      const fac = state.world.factions.find((f) => f.id === ent.linkedFactionId);
      if (fac) return Math.max(0, Math.round(fac.treasury ?? ent.reserveTreasury));
    }
    return Math.max(0, Math.round(ent.reserveTreasury));
  }

  public static adjustEntityTreasury(state: GameState, entityId: string, delta: number): number {
    const pol = state.politics96;
    if (!pol) return 0;
    const ent = pol.entities[entityId];
    if (!ent) return 0;
    const rounded = Math.round(delta);
    if (ent.linkedFactionId) {
      const fac = state.world.factions.find((f) => f.id === ent.linkedFactionId);
      if (fac) {
        fac.treasury = Math.max(0, Math.round((fac.treasury ?? ent.reserveTreasury) + rounded));
        ent.reserveTreasury = fac.treasury;
        return fac.treasury;
      }
    }
    ent.reserveTreasury = Math.max(0, Math.round(ent.reserveTreasury + rounded));
    return ent.reserveTreasury;
  }

  public static getEntityControlledPopulation(state: GameState, entityId: string): number {
    const pol = state.politics96;
    if (!pol) return 0;
    let sum = 0;
    for (const reg of state.world.regions || []) {
      const t = pol.regions[reg.id];
      if (t && t.actualControlEntityId === entityId) {
        sum += reg.population;
      }
    }
    return sum;
  }

  // =========================================================================
  // SECTION 9 & 32: PLAYER POLITICAL AUTHORITY (PERSONAL POWER != SOVEREIGNTY)
  // =========================================================================

  public static getPlayerPoliticalStatus(state: GameState): PlayerPoliticalStatusView {
    const pol = this.ensurePhase96State(state);
    const ageYears = Math.floor(state.character.ageMonths / 12);
    const careerId = state.character.careerId;
    const isIsekai = state.character.world === 'isekai';
    const primaryStateId = isIsekai ? 'ent_isekai_eldora' : 'ent_hunter_east_asia_fed';
    const primaryState = pol.entities[primaryStateId];

    // Check if player is living in a region with an active conflict or crisis
    const playerRegId = state.economy95?.playerCurrentRegionId || state.world.regions?.[0]?.id || '';
    const regTerr = pol.regions[playerRegId];
    const inConflictRegion = Boolean(regTerr && regTerr.activeConflictIds.length > 0);

    // Underage (< 18): Strictly OBSERVER or AFFECTED_CIVILIAN — zero political authority!
    if (ageYears < 18) {
      const roleLevel: PlayerPoliticalRoleLevel = inConflictRegion ? 'AFFECTED_CIVILIAN' : 'OBSERVER';
      return {
        roleLevel,
        roleLabelThai: ROLE_LABELS_TH[roleLevel],
        authorityEntityId: null,
        authorityEntityNameThai: null,
        canOpenNegotiation: false,
        canSignTreaty: false,
        canApprovePolicy: false,
        canSetStrategicDirection: false,
        canViewDiplomaticIntel: false,
        canViewSecretIntel: false,
        explanationThai: 'คุณยังเป็นผู้เยาว์ (อายุต่ำกว่า 18 ปี) จึงรับรู้ข่าวสารและผลกระทบระดับครอบครัว/ชุมชนเท่านั้น'
      };
    }

    // Check if player holds top political leader career or leads a governing organization
    const orgList = Object.values(state.organizations || {});
    const leadsGoverningOrg = orgList.some(
      (o) =>
        o.lifecycleStatus !== 'DISSOLVED' &&
        o.lifecycleStatus !== 'FOUNDING' &&
        o.leaderActorId === 'player' &&
        (o.orgType === 'noble_house' ||
          o.orgType === 'royal_court' ||
          o.orgType === 'kingdom_realm' ||
          o.orgType === 'hunter_association' ||
          o.orgType === 'government_agency')
    );

    if (
      careerId === 'isekai_royal_chancellor' ||
      careerId === 'hunter_government_minister' ||
      leadsGoverningOrg
    ) {
      return {
        roleLevel: 'POLITICAL_LEADER',
        roleLabelThai: ROLE_LABELS_TH.POLITICAL_LEADER,
        authorityEntityId: primaryStateId,
        authorityEntityNameThai: primaryState?.nameTh || null,
        canOpenNegotiation: true,
        canSignTreaty: true,
        canApprovePolicy: true,
        canSetStrategicDirection: true,
        canViewDiplomaticIntel: true,
        canViewSecretIntel: true,
        explanationThai: `คุณมีอำนาจทางการเมืองเต็มรูปแบบในนาม ${primaryState?.nameTh || 'รัฐบาลหลัก'} จากตำแหน่งบริหารสูงสุด`
      };
    }

    if (careerId === 'isekai_noble_lord' || careerId === 'isekai_guild_master') {
      return {
        roleLevel: 'DECISION_MAKER',
        roleLabelThai: ROLE_LABELS_TH.DECISION_MAKER,
        authorityEntityId: primaryStateId,
        authorityEntityNameThai: primaryState?.nameTh || null,
        canOpenNegotiation: true,
        canSignTreaty: true,
        canApprovePolicy: true,
        canSetStrategicDirection: false,
        canViewDiplomaticIntel: true,
        canViewSecretIntel: false,
        explanationThai: 'คุณมีสิทธิ์ตัดสินใจและลงนามความตกลงในขอบเขตอำนาจขุนนาง/ผู้บริหารระดับสูง'
      };
    }

    if (careerId === 'isekai_diplomat' || careerId === 'hunter_diplomat') {
      return {
        roleLevel: 'DELEGATE',
        roleLabelThai: ROLE_LABELS_TH.DELEGATE,
        authorityEntityId: primaryStateId,
        authorityEntityNameThai: primaryState?.nameTh || null,
        canOpenNegotiation: true,
        canSignTreaty: true,
        canApprovePolicy: false,
        canSetStrategicDirection: false,
        canViewDiplomaticIntel: true,
        canViewSecretIntel: true,
        explanationThai: 'คุณเป็นผู้แทนทางการทูตที่ได้รับมอบหมายให้เปิดการเจรจาและลงนามสนธิสัญญาในนามรัฐ'
      };
    }

    if (
      careerId === 'isekai_local_official' ||
      careerId === 'hunter_policy_analyst' ||
      careerId === 'hunter_assoc_officer' ||
      careerId === 'hunter_assoc_inspector'
    ) {
      return {
        roleLevel: 'ADVISOR',
        roleLabelThai: ROLE_LABELS_TH.ADVISOR,
        authorityEntityId: primaryStateId,
        authorityEntityNameThai: primaryState?.nameTh || null,
        canOpenNegotiation: true,
        canSignTreaty: false,
        canApprovePolicy: false,
        canSetStrategicDirection: false,
        canViewDiplomaticIntel: true,
        canViewSecretIntel: false,
        explanationThai: 'คุณสามารถเสนอประเด็นเจรจาและวิเคราะห์นโยบายได้ แต่ไม่มีอำนาจลงนามสนธิสัญญาแทนรัฐ'
      };
    }

    const isResearchOrMedical =
      careerId.includes('scholar') ||
      careerId.includes('research') ||
      careerId.includes('healer') ||
      careerId.includes('mage') ||
      careerId.includes('analyst');
    if (isResearchOrMedical) {
      return {
        roleLevel: 'SPECIALIST',
        roleLabelThai: ROLE_LABELS_TH.SPECIALIST,
        authorityEntityId: null,
        authorityEntityNameThai: null,
        canOpenNegotiation: false,
        canSignTreaty: false,
        canApprovePolicy: false,
        canSetStrategicDirection: false,
        canViewDiplomaticIntel: false,
        canViewSecretIntel: false,
        explanationThai: 'คุณเป็นผู้เชี่ยวชาญเฉพาะทาง สามารถร่วมโครงการวิจัยและช่วยเหลือวิกฤตได้ แต่ไม่มีอำนาจลงนามทางการทูต'
      };
    }

    const hasBusinessOrHighFame =
      (state.businessRegistry || []).some((b) => b.status === 'ACTIVE') || state.character.stats.fame >= 45;
    if (hasBusinessOrHighFame) {
      return {
        roleLevel: 'CONTRIBUTOR',
        roleLabelThai: ROLE_LABELS_TH.CONTRIBUTOR,
        authorityEntityId: null,
        authorityEntityNameThai: null,
        canOpenNegotiation: false,
        canSignTreaty: false,
        canApprovePolicy: false,
        canSetStrategicDirection: false,
        canViewDiplomaticIntel: false,
        canViewSecretIntel: false,
        explanationThai: 'คุณสามารถสนับสนุนเสบียง โครงการฟื้นฟู และภารกิจสาธารณะได้ แต่ไม่สามารถลงนามแทนประเทศได้ (แม้มีพลังต่อสู้หรือชื่อเสียงสูง)'
      };
    }

    const roleLevel: PlayerPoliticalRoleLevel = inConflictRegion ? 'AFFECTED_CIVILIAN' : 'OBSERVER';
    return {
      roleLevel,
      roleLabelThai: ROLE_LABELS_TH[roleLevel],
      authorityEntityId: null,
      authorityEntityNameThai: null,
      canOpenNegotiation: false,
      canSignTreaty: false,
      canApprovePolicy: false,
      canSetStrategicDirection: false,
      canViewDiplomaticIntel: false,
      canViewSecretIntel: false,
      explanationThai: 'คุณใช้ชีวิตในฐานะประชาชนทั่วไปท่ามกลางกระแสประวัติศาสตร์โลก (ไม่ถูกบังคับให้เป็นนักการเมืองหรือนักรบ)'
    };
  }

  // =========================================================================
  // DIPLOMATIC RELATIONS & 16 DIPLOMATIC ACTIONS + TREATIES
  // =========================================================================

  public static getDiplomaticEdge(
    pol: Phase96PoliticsState,
    fromEntityId: string,
    toEntityId: string
  ): DiplomaticRelationEdge {
    let edge = pol.relations.find(
      (r) => r.fromEntityId === fromEntityId && r.toEntityId === toEntityId
    );
    if (!edge) {
      edge = {
        fromEntityId,
        toEntityId,
        trust: 5,
        cooperation: 25,
        economicDependence: 15,
        tension: 20,
        threatPerception: 18,
        historicalGrievance: 5,
        diplomaticAccess: 55,
        statusTags: [],
        lastInteractionMonth: 0
      };
      pol.relations.push(edge);
    }
    return edge;
  }

  private static setPairStatusTag(
    pol: Phase96PoliticsState,
    aId: string,
    bId: string,
    tag: DiplomaticRelationEdge['statusTags'][number],
    present: boolean
  ): void {
    const ab = this.getDiplomaticEdge(pol, aId, bId);
    const ba = this.getDiplomaticEdge(pol, bId, aId);
    for (const edge of [ab, ba]) {
      const has = edge.statusTags.includes(tag);
      if (present && !has) edge.statusTags.push(tag);
      if (!present && has) edge.statusTags = edge.statusTags.filter((t) => t !== tag);
    }
  }

  /**
   * Executes one of the 16 Diplomatic Actions (Section 12).
   * Strictly checks player authority, age >= 18, Hunter Pre-First-Gate rules, and real treaties/conflicts.
   */
  public static executeDiplomaticAction(
    state: GameState,
    params: {
      actionType: DiplomaticActionType;
      fromEntityId?: string;
      targetEntityId: string;
      treatyType?: TreatyType;
      conflictId?: string;
      treatyId?: string;
      asAutonomousEntity?: boolean;
    }
  ): { success: boolean; message: string; treaty?: TreatyRecord } {
    const pol = this.ensurePhase96State(state);
    const ageYears = Math.floor(state.character.ageMonths / 12);
    const playerRole = this.getPlayerPoliticalStatus(state);

    // Authority check for player-initiated diplomatic actions
    if (!params.asAutonomousEntity) {
      if (ageYears < 18) {
        return { success: false, message: 'ต้องมีอายุอย่างน้อย 18 ปีจึงจะเข้าร่วมการดำเนินการทางการทูตได้' };
      }
      const needsSignAuthority =
        params.actionType === 'PROPOSE_TRADE_AGREEMENT' ||
        params.actionType === 'PROPOSE_ALLIANCE' ||
        params.actionType === 'PROPOSE_GATE_COOPERATION' ||
        params.actionType === 'NEGOTIATE_PEACE_TREATY' ||
        params.actionType === 'TERMINATE_TREATY' ||
        params.actionType === 'RESTRICT_TRADE' ||
        params.actionType === 'FORM_COOPERATION_BODY';

      if (needsSignAuthority && !playerRole.canSignTreaty) {
        return {
          success: false,
          message: `ไม่มีอำนาจลงนามแทนรัฐ (สถานะปัจจุบัน: ${playerRole.roleLabelThai}) — ต้องดำรงตำแหน่งนักการทูต ขุนนาง หรือผู้บริหารรัฐ`
        };
      }
      if (!needsSignAuthority && !playerRole.canOpenNegotiation && params.actionType !== 'COORDINATE_CIVILIAN_AID') {
        return {
          success: false,
          message: `บทบาทปัจจุบัน (${playerRole.roleLabelThai}) ยังไม่มีสิทธิ์เปิดช่องทางเจรจาระหว่างประเทศ`
        };
      }
    }

    const fromId =
      params.fromEntityId ||
      playerRole.authorityEntityId ||
      (state.character.world === 'isekai' ? 'ent_isekai_eldora' : 'ent_hunter_east_asia_fed');
    const fromEnt = pol.entities[fromId];
    const targetEnt = pol.entities[params.targetEntityId];
    if (!fromEnt || !targetEnt || fromEnt.id === targetEnt.id) {
      return { success: false, message: 'ไม่พบคู่เจรจาทางการเมืองที่ถูกต้อง' };
    }
    if (fromEnt.status === 'INACTIVE_PRE_GATE' || targetEnt.status === 'INACTIVE_PRE_GATE') {
      return { success: false, message: 'องค์กรสายเกตยังไม่เปิดดำเนินงานก่อนเหตุการณ์เกตแรก' };
    }
    if (
      params.actionType === 'PROPOSE_GATE_COOPERATION' &&
      state.character.world === 'hunter' &&
      !state.world.firstGateOpened
    ) {
      return { success: false, message: 'ไม่สามารถเสนอความร่วมมือด้านเกตก่อนเกิดเหตุการณ์เกตแรกได้' };
    }

    const ab = this.getDiplomaticEdge(pol, fromId, targetEnt.id);
    const ba = this.getDiplomaticEdge(pol, targetEnt.id, fromId);
    ab.lastInteractionMonth = state.tick;
    ba.lastInteractionMonth = state.tick;

    const playerContrib: HistoricalPlayerContribution = params.asAutonomousEntity
      ? 'UNRELATED'
      : 'DIRECT_CAUSE';

    // Handle treaty termination
    if (params.actionType === 'TERMINATE_TREATY' && params.treatyId) {
      const tr = pol.treaties.find((t) => t.treatyId === params.treatyId && t.status === 'ACTIVE');
      if (!tr) return { success: false, message: 'ไม่พบสนธิสัญญาที่มีผลบังคับใช้ตามรหัสที่ระบุ' };
      tr.status = 'TERMINATED';
      ab.trust = this.clamp(ab.trust - 14, -100, 100);
      ba.trust = this.clamp(ba.trust - 18, -100, 100);
      ab.tension = this.clamp(ab.tension + 15, 0, 100);
      ba.tension = this.clamp(ba.tension + 15, 0, 100);
      this.syncEconomyTariffsFromTreaties(state, pol);
      this.pushHistoricalRecord(state, pol, {
        eventType: 'TREATY_SIGNED',
        titleThai: `ยุติสนธิสัญญา: ${tr.titleThai}`,
        summaryThai: `${fromEnt.nameTh} ประกาศยุติ "${tr.titleThai}" กับ ${targetEnt.nameTh}`,
        participatingEntityIds: [fromId, targetEnt.id],
        participatingNpcIds: [fromEnt.leaderNpcId, targetEnt.leaderNpcId].filter(Boolean) as string[],
        affectedRegionIds: [...fromEnt.controlledRegionIds, ...targetEnt.controlledRegionIds],
        causeRecordIds: [tr.treatyId],
        beforeStateThai: 'สนธิสัญญามีผลบังคับใช้',
        afterStateThai: 'ยุติข้อตกลงและปรับความสัมพันธ์ทางการทูต',
        significance: 3,
        playerContribution: playerContrib,
        visibility: 'PUBLIC'
      });
      return { success: true, message: `ยุติ "${tr.titleThai}" เรียบร้อยแล้ว` };
    }

    // Handle Trade Restriction
    if (params.actionType === 'RESTRICT_TRADE') {
      ab.tension = this.clamp(ab.tension + 14, 0, 100);
      ba.tension = this.clamp(ba.tension + 16, 0, 100);
      ba.trust = this.clamp(ba.trust - 12, -100, 100);
      this.setPairStatusTag(pol, fromId, targetEnt.id, 'RIVAL', true);
      // Suspend any active trade treaty between them
      for (const tr of pol.treaties) {
        if (
          tr.status === 'ACTIVE' &&
          tr.treatyType === 'TRADE_TREATY' &&
          tr.participantEntityIds.includes(fromId) &&
          tr.participantEntityIds.includes(targetEnt.id)
        ) {
          tr.status = 'SUSPENDED';
        }
      }
      this.syncEconomyTariffsFromTreaties(state, pol);
      return {
        success: true,
        message: `${fromEnt.nameTh} ประกาศจำกัดการค้ากับ ${targetEnt.nameTh} (ความตึงเครียดเพิ่มขึ้น)`
      };
    }

    // Handle Dispute Settlement / Mediation / Peace Negotiation
    if (
      params.actionType === 'NEGOTIATE_DISPUTE_SETTLEMENT' ||
      params.actionType === 'REQUEST_MEDIATION' ||
      params.actionType === 'NEGOTIATE_PEACE_TREATY'
    ) {
      const conflict = params.conflictId
        ? pol.conflicts.find((c) => c.conflictId === params.conflictId)
        : pol.conflicts.find(
            (c) =>
              c.status !== 'SETTLED' &&
              c.participantEntityIds.includes(fromId) &&
              c.participantEntityIds.includes(targetEnt.id)
          );

      if (!conflict) {
        ab.tension = this.clamp(ab.tension - 8, 0, 100);
        ba.tension = this.clamp(ba.tension - 8, 0, 100);
        ab.trust = this.clamp(ab.trust + 6, -100, 100);
        ba.trust = this.clamp(ba.trust + 6, -100, 100);
        return {
          success: true,
          message: `เปิดการเจรจาลดความตึงเครียดระหว่าง ${fromEnt.nameTh} และ ${targetEnt.nameTh} สำเร็จ`
        };
      }

      conflict.diplomaticAttempts += 1;
      const skillBonus = params.asAutonomousEntity ? 12 : Math.round((state.character.stats.int + state.character.stats.fame) * 0.15);
      const tensionDrop = params.actionType === 'REQUEST_MEDIATION' ? 18 : 14 + Math.min(12, skillBonus);
      ab.tension = this.clamp(ab.tension - tensionDrop, 0, 100);
      ba.tension = this.clamp(ba.tension - tensionDrop, 0, 100);
      ab.trust = this.clamp(ab.trust + 8, -100, 100);
      ba.trust = this.clamp(ba.trust + 8, -100, 100);
      conflict.tensionHistory.push({ worldMonth: state.tick, tension: ab.tension });

      // Check if conflict can settle peacefully OR conclude an active war
      const activeWar = pol.wars.find(
        (w) => w.originatingConflictId === conflict.conflictId && w.status !== 'CONCLUDED'
      );

      if (activeWar) {
        const avgExhaustion =
          Object.values(activeWar.warExhaustionByEntity).reduce((a, b) => a + b, 0) /
          Math.max(1, Object.keys(activeWar.warExhaustionByEntity).length);
        if (
          params.actionType === 'NEGOTIATE_PEACE_TREATY' &&
          (avgExhaustion >= 22 || conflict.diplomaticAttempts >= 2 || ab.tension <= 55)
        ) {
          this.concludeWarWithPeace(
            state,
            pol,
            activeWar,
            conflict,
            'ลงนามสนธิสัญญาสันติภาพจากการเจรจาทางการทูต',
            playerContrib
          );
          return {
            success: true,
            message: `การเจรจาสันติภาพสำเร็จ! ยุติสงคราม "${activeWar.titleThai}" และเริ่มเข้าสู่ขั้นตอนฟื้นฟูหลังสงคราม`
          };
        }
        activeWar.status = 'PEACE_NEGOTIATION';
        conflict.status = 'PEACE_NEGOTIATION';
        return {
          success: true,
          message: `เปิดโต๊ะเจรจาสันติภาพสำหรับ "${activeWar.titleThai}" (ความตึงเครียดลดลงเหลือ ${ab.tension})`
        };
      }

      // Non-war conflict: settle peacefully once tension <= 45 or >= 2 diplomatic attempts
      if (ab.tension <= 45 || conflict.diplomaticAttempts >= 2) {
        conflict.status = 'SETTLED';
        conflict.resolvedMonth = state.tick;
        conflict.resolutionTypeThai =
          params.actionType === 'REQUEST_MEDIATION'
            ? 'ยุติข้อพิพาทอย่างสันติผ่านผู้ไกล่เกลี่ยฝ่ายที่สาม'
            : 'ยุติข้อพิพาทอย่างสันติผ่านการเจรจาประนีประนอม';
        this.setPairStatusTag(pol, fromId, targetEnt.id, 'RIVAL', false);
        for (const rId of conflict.affectedRegionIds) {
          const rt = pol.regions[rId];
          if (rt) rt.activeConflictIds = rt.activeConflictIds.filter((id) => id !== conflict.conflictId);
        }

        // Record signed peace/non-aggression accord
        const accord = this.createAndActivateTreaty(
          state,
          pol,
          fromEnt,
          targetEnt,
          'NON_AGGRESSION_PACT',
          `ข้อตกลงยุติข้อพิพาท ${fromEnt.nameTh}–${targetEnt.nameTh}`,
          `ยุติข้อพิพาทเรื่อง ${conflict.disputedIssues.join(', ')} โดยสันติวิธีและเปิดช่องทางเจรจาถาวร`,
          0,
          0,
          conflict.conflictId,
          playerContrib,
          !params.asAutonomousEntity
        );
        conflict.relatedTreatyIds.push(accord.treatyId);
        this.syncMainStoryWithPolitics(state);
        return {
          success: true,
          treaty: accord,
          message: `เจรจายุติข้อพิพาท "${conflict.titleThai}" สำเร็จโดยไม่เกิดสงคราม!`
        };
      }

      conflict.status = 'DISPUTE';
      return {
        success: true,
        message: `ยื่นข้อเสนอแก้ไขข้อพิพาท "${conflict.titleThai}" แล้ว (ความตึงเครียดลดลงเป็น ${ab.tension} — ต้องเจรจาต่อเนื่องเพื่อปิดข้อตกลง)`
      };
    }

    // Handle Treaty Proposals (multi-stage negotiation: PROPOSED -> NEGOTIATING -> ACTIVE)
    const treatyMap: Partial<Record<DiplomaticActionType, TreatyType>> = {
      PROPOSE_TRADE_AGREEMENT: 'TRADE_TREATY',
      REQUEST_RESOURCE_ACCESS: 'RESOURCE_SHARING',
      PROPOSE_KNOWLEDGE_EXCHANGE: 'KNOWLEDGE_EXCHANGE',
      PROPOSE_ALLIANCE: 'MUTUAL_DEFENSE_ALLIANCE',
      REQUEST_CRISIS_AID: 'HUMANITARIAN_AID',
      PROPOSE_GATE_COOPERATION: 'JOINT_GATE_GOVERNANCE',
      FORM_COOPERATION_BODY: 'KNOWLEDGE_EXCHANGE'
    };

    const resolvedTreatyType = params.treatyType || treatyMap[params.actionType];
    if (resolvedTreatyType) {
      // Prevent duplicate active or negotiating treaty of same type between same pair
      const existingSame = pol.treaties.find(
        (t) =>
          (t.status === 'ACTIVE' || t.status === 'PROPOSED' || t.status === 'NEGOTIATING' || t.status === 'COUNTEROFFER') &&
          t.treatyType === resolvedTreatyType &&
          t.participantEntityIds.includes(fromId) &&
          t.participantEntityIds.includes(targetEnt.id)
      );
      if (existingSame) {
        if (existingSame.status === 'PROPOSED' || existingSame.status === 'NEGOTIATING' || existingSame.status === 'COUNTEROFFER') {
          return this.advanceTreatyNegotiation(state, pol, existingSame, playerContrib, !params.asAutonomousEntity);
        }
        return { success: false, message: `มี "${existingSame.titleThai}" ที่มีผลบังคับใช้อยู่แล้ว` };
      }

      // Alliance requires real trust >= 25 (cannot force instant alliance on hostile state!)
      if (resolvedTreatyType === 'MUTUAL_DEFENSE_ALLIANCE' && ba.trust < 20) {
        return {
          success: false,
          message: `${targetEnt.nameTh} ปฏิเสธข้อเสนอพันธมิตรป้องกันร่วม เนื่องจากความไว้วางใจยังต่ำเกินไป (${ba.trust}/20)`
        };
      }

      const tariffRed = resolvedTreatyType === 'TRADE_TREATY' ? 15 : 0;
      const monthlyCommit =
        resolvedTreatyType === 'RESOURCE_SHARING' || resolvedTreatyType === 'HUMANITARIAN_AID'
          ? 140
          : resolvedTreatyType === 'TRADE_TREATY'
          ? 100
          : 60;

      const proposal: TreatyRecord = {
        treatyId: this.nextId(pol, 'tr', state.tick),
        titleThai: `${TREATY_TYPE_LABELS_TH[resolvedTreatyType]}: ${fromEnt.nameTh}–${targetEnt.nameTh}`,
        participantEntityIds: [fromId, targetEnt.id],
        authorizedSignatories: [
          params.asAutonomousEntity ? fromEnt.leaderNpcId || fromId : 'player',
          targetEnt.leaderNpcId || targetEnt.id
        ],
        treatyType: resolvedTreatyType,
        agreedTermsThai:
          resolvedTreatyType === 'TRADE_TREATY'
            ? `ลดภาษีศุลกากรระหว่างสองฝ่าย ${tariffRed}% และคุ้มครองเส้นทางขนส่งสินค้าร่วมกัน`
            : resolvedTreatyType === 'JOINT_GATE_GOVERNANCE'
            ? 'แบ่งปันข้อมูลตรวจวัดระดับเกต รับรองใบอนุญาตฮันเตอร์ข้ามเขต และประสานทีมรับมือฉุกเฉิน'
            : resolvedTreatyType === 'MUTUAL_DEFENSE_ALLIANCE'
            ? 'ให้คำมั่นช่วยเหลือด้านการป้องกันและไม่ทำสงครามต่อกันตลอดอายุสัญญา'
            : `จัดสรรทรัพยากรและบุคลากรความร่วมมือมูลค่า ${monthlyCommit}/เดือน ตามขอบเขตข้อตกลง`,
        resourceCommitmentMonthly: monthlyCommit,
        tariffReductionPct: tariffRed,
        effectiveWorldMonth: state.tick,
        expirationWorldMonth: state.tick + 72,
        proposedWorldMonth: state.tick,
        negotiationRounds: 1,
        violationRuleThai: 'การโจมตีหรือคว่ำบาตรฝ่ายเดียวจะยกเลิกสนธิสัญญาและเพิ่มข้อพิพาททางประวัติศาสตร์ทันที',
        visibility: resolvedTreatyType === 'MUTUAL_DEFENSE_ALLIANCE' ? 'DIPLOMATIC' : 'PUBLIC',
        status: 'NEGOTIATING'
      };
      pol.treaties.unshift(proposal);

      // If mutual trust & cooperation are already strong, ratify on round 1 -> APPROVED/ACTIVE immediately; else stays NEGOTIATING for round 2!
      if (ba.trust >= 25 && ba.tension <= 35) {
        return this.advanceTreatyNegotiation(state, pol, proposal, playerContrib, !params.asAutonomousEntity);
      }

      ab.diplomaticAccess = this.clamp(ab.diplomaticAccess + 6, 0, 100);
      ba.diplomaticAccess = this.clamp(ba.diplomaticAccess + 6, 0, 100);
      return {
        success: true,
        treaty: proposal,
        message: `ยื่นข้อเสนอ "${proposal.titleThai}" เข้าสู่ขั้นตอนเจรจาแล้ว (สถานะ: กำลังเจรจา)`
      };
    }

    // General diplomatic opening / cooperation / civilian aid
    ab.trust = this.clamp(ab.trust + 5, -100, 100);
    ba.trust = this.clamp(ba.trust + 5, -100, 100);
    ab.cooperation = this.clamp(ab.cooperation + 6, 0, 100);
    ba.cooperation = this.clamp(ba.cooperation + 6, 0, 100);
    ab.tension = this.clamp(ab.tension - 5, 0, 100);
    ba.tension = this.clamp(ba.tension - 5, 0, 100);
    ab.diplomaticAccess = this.clamp(ab.diplomaticAccess + 8, 0, 100);
    ba.diplomaticAccess = this.clamp(ba.diplomaticAccess + 8, 0, 100);

    if (params.actionType === 'COORDINATE_CIVILIAN_AID') {
      for (const rId of targetEnt.controlledRegionIds) {
        const rt = pol.regions[rId];
        if (rt) rt.publicWelfare = this.clamp(rt.publicWelfare + 4, 0, 100);
      }
    }

    return {
      success: true,
      message: `ดำเนินการทางการทูตกับ ${targetEnt.nameTh} สำเร็จ (ความไว้วางใจ +5, ความร่วมมือ +6)`
    };
  }

  private static advanceTreatyNegotiation(
    state: GameState,
    pol: Phase96PoliticsState,
    treaty: TreatyRecord,
    playerContrib: HistoricalPlayerContribution,
    signedByPlayer: boolean
  ): { success: boolean; message: string; treaty: TreatyRecord } {
    const [aId, bId] = treaty.participantEntityIds;
    const entA = pol.entities[aId];
    const entB = pol.entities[bId];
    if (!entA || !entB) {
      treaty.status = 'REJECTED';
      return { success: false, message: 'ไม่พบฝ่ายคู่เจรจา', treaty };
    }

    const ba = this.getDiplomaticEdge(pol, bId, aId);
    const ab = this.getDiplomaticEdge(pol, aId, bId);
    treaty.negotiationRounds += 1;

    // Evaluate real feasibility: hostility too high -> REJECTED or COUNTEROFFER
    if (ba.tension >= 75 && treaty.treatyType !== 'PEACE_TREATY' && treaty.treatyType !== 'NON_AGGRESSION_PACT') {
      treaty.status = 'REJECTED';
      return {
        success: false,
        message: `${entB.nameTh} ปฏิเสธ "${treaty.titleThai}" เนื่องจากความตึงเครียดสูงเกินไป (${ba.tension})`,
        treaty
      };
    }

    if (treaty.negotiationRounds === 2 && ba.trust < 0 && treaty.status === 'NEGOTIATING') {
      treaty.status = 'COUNTEROFFER';
      treaty.resourceCommitmentMonthly = Math.round(treaty.resourceCommitmentMonthly * 1.15);
      return {
        success: true,
        message: `${entB.nameTh} ยื่นข้อเสนอแก้ไข (Counteroffer) สำหรับ "${treaty.titleThai}" — กดเจรจาซ้ำเพื่อลงนามอนุมัติ`,
        treaty
      };
    }

    // Activate treaty with real systemic consequences!
    treaty.status = 'ACTIVE';
    treaty.effectiveWorldMonth = state.tick;
    treaty.expirationWorldMonth = state.tick + 72;
    if (signedByPlayer && !treaty.authorizedSignatories.includes('player')) {
      treaty.authorizedSignatories.push('player');
    }

    ab.trust = this.clamp(ab.trust + 10, -100, 100);
    ba.trust = this.clamp(ba.trust + 10, -100, 100);
    ab.cooperation = this.clamp(ab.cooperation + 12, 0, 100);
    ba.cooperation = this.clamp(ba.cooperation + 12, 0, 100);
    ab.tension = this.clamp(ab.tension - 12, 0, 100);
    ba.tension = this.clamp(ba.tension - 12, 0, 100);

    this.setPairStatusTag(pol, aId, bId, 'TREATY_SIGNATORY', true);
    if (treaty.treatyType === 'TRADE_TREATY') {
      this.setPairStatusTag(pol, aId, bId, 'TRADE_PARTNER', true);
      ab.economicDependence = this.clamp(ab.economicDependence + 10, 0, 100);
      ba.economicDependence = this.clamp(ba.economicDependence + 10, 0, 100);
    } else if (treaty.treatyType === 'MUTUAL_DEFENSE_ALLIANCE') {
      this.setPairStatusTag(pol, aId, bId, 'ALLY', true);
    } else if (treaty.treatyType === 'JOINT_GATE_GOVERNANCE') {
      const policyName = `อนุสัญญาจัดการเกตร่วม ${entA.nameTh}–${entB.nameTh}`;
      if (!pol.internationalGatePolicies.includes(policyName)) {
        pol.internationalGatePolicies.push(policyName);
      }
    }

    this.syncEconomyTariffsFromTreaties(state, pol);
    this.pushHistoricalRecord(state, pol, {
      eventType: 'TREATY_SIGNED',
      titleThai: `ลงนาม ${treaty.titleThai}`,
      summaryThai: `${entA.nameTh} และ ${entB.nameTh} ลงนามบังคับใช้ "${treaty.titleThai}" — ${treaty.agreedTermsThai}`,
      participatingEntityIds: [aId, bId],
      participatingNpcIds: [entA.leaderNpcId, entB.leaderNpcId].filter(Boolean) as string[],
      affectedRegionIds: [...entA.controlledRegionIds, ...entB.controlledRegionIds],
      causeRecordIds: [treaty.treatyId],
      beforeStateThai: 'อยู่ระหว่างการเจรจาทางการทูต',
      afterStateThai: `สนธิสัญญามีผลบังคับใช้จนถึงเดือนที่ ${treaty.expirationWorldMonth}`,
      significance: 4,
      playerContribution: playerContrib,
      visibility: treaty.visibility
    });

    this.syncMainStoryWithPolitics(state);
    return {
      success: true,
      message: `ลงนามบังคับใช้ "${treaty.titleThai}" เรียบร้อยแล้ว!`,
      treaty
    };
  }

  private static createAndActivateTreaty(
    state: GameState,
    pol: Phase96PoliticsState,
    entA: PoliticalEntity,
    entB: PoliticalEntity,
    treatyType: TreatyType,
    titleThai: string,
    agreedTermsThai: string,
    resourceCommitmentMonthly: number,
    tariffReductionPct: number,
    relatedConflictId: string | undefined,
    playerContrib: HistoricalPlayerContribution,
    signedByPlayer: boolean
  ): TreatyRecord {
    const tr: TreatyRecord = {
      treatyId: this.nextId(pol, 'tr', state.tick),
      titleThai,
      participantEntityIds: [entA.id, entB.id],
      authorizedSignatories: [
        signedByPlayer ? 'player' : entA.leaderNpcId || entA.id,
        entB.leaderNpcId || entB.id
      ],
      treatyType,
      agreedTermsThai,
      resourceCommitmentMonthly,
      tariffReductionPct,
      effectiveWorldMonth: state.tick,
      expirationWorldMonth: state.tick + 72,
      proposedWorldMonth: state.tick,
      negotiationRounds: 2,
      violationRuleThai: 'การละเมิดข้อตกลงจะทำลายความไว้วางใจและเปิดข้อพิพาทใหม่ทันที',
      relatedConflictId,
      visibility: 'PUBLIC',
      status: 'ACTIVE'
    };
    pol.treaties.unshift(tr);
    this.setPairStatusTag(pol, entA.id, entB.id, 'TREATY_SIGNATORY', true);
    this.pushHistoricalRecord(state, pol, {
      eventType: 'TREATY_SIGNED',
      titleThai,
      summaryThai: agreedTermsThai,
      participatingEntityIds: [entA.id, entB.id],
      participatingNpcIds: [entA.leaderNpcId, entB.leaderNpcId].filter(Boolean) as string[],
      affectedRegionIds: [...entA.controlledRegionIds, ...entB.controlledRegionIds],
      causeRecordIds: relatedConflictId ? [relatedConflictId] : [],
      beforeStateThai: 'อยู่ในภาวะข้อพิพาท',
      afterStateThai: 'ลงนามข้อตกลงสันติภาพและมีผลบังคับใช้จริง',
      significance: 4,
      playerContribution: playerContrib,
      visibility: 'PUBLIC'
    });
    return tr;
  }

  /**
   * Synchronizes real tariff reductions from ACTIVE TRADE_TREATY records onto Phase 9.5 regional markets
   * without duplicating economic loops!
   */
  public static syncEconomyTariffsFromTreaties(state: GameState, pol: Phase96PoliticsState): void {
    const econ = state.economy95;
    if (!econ) return;
    const baseTariff = 0.08;

    for (const [regId, market] of Object.entries(econ.regionalMarkets)) {
      const regTerr = pol.regions[regId];
      if (!regTerr) continue;
      const ownerId = regTerr.actualControlEntityId;
      let reduction = 0;
      for (const tr of pol.treaties) {
        if (tr.status === 'ACTIVE' && tr.treatyType === 'TRADE_TREATY' && tr.participantEntityIds.includes(ownerId)) {
          reduction = Math.max(reduction, tr.tariffReductionPct / 100);
        }
      }
      market.tariffRate = Number(Math.max(0.02, baseTariff * (1 - reduction)).toFixed(3));
    }
  }

  // =========================================================================
  // SECTION 42: STRATEGIC DIRECTION (MANAGEMENT WITHOUT MICROMANAGEMENT)
  // =========================================================================

  public static setEntityStrategicDirection(
    state: GameState,
    entityId: string,
    direction: PoliticalStrategicDirection
  ): { success: boolean; message: string } {
    const pol = this.ensurePhase96State(state);
    const role = this.getPlayerPoliticalStatus(state);
    if (!role.canSetStrategicDirection || role.authorityEntityId !== entityId) {
      return {
        success: false,
        message: 'ต้องดำรงตำแหน่งผู้นำทางการเมืองสูงสุดของรัฐนี้จึงจะกำหนดทิศทางยุทธศาสตร์ได้'
      };
    }
    const ent = pol.entities[entityId];
    if (!ent) return { success: false, message: 'ไม่พบหน่วยการเมืองที่ระบุ' };
    ent.strategicDirection = direction;
    return {
      success: true,
      message: `ปรับทิศทางยุทธศาสตร์ของ ${ent.nameTh} เป็น "${direction}" เรียบร้อยแล้ว`
    };
  }

  // =========================================================================
  // SECTION 16: LEADERSHIP TRANSITION & SUCCESSION (NO GHOST LEADERS)
  // =========================================================================

  public static checkAndProcessLeadershipTransitions(
    state: GameState,
    pol: Phase96PoliticsState,
    highlights: string[]
  ): void {
    for (const ent of Object.values(pol.entities)) {
      if (ent.status === 'INACTIVE_PRE_GATE') continue;
      const rules = GOVERNMENT_RULES[ent.governmentType];
      const currentLeader = ent.leaderNpcId
        ? state.npcs.find((n) => n.id === ent.leaderNpcId)
        : undefined;

      let reasonThai: string | null = null;
      if (!currentLeader || !currentLeader.alive) {
        reasonThai = currentLeader ? 'ถึงแก่อนิจกรรมระหว่างดำรงตำแหน่ง' : 'ตำแหน่งผู้นำว่างลง';
      } else if (rules.termLengthMonths > 0 && state.tick - ent.leaderStartMonth >= rules.termLengthMonths) {
        reasonThai = `ครบวาระการดำรงตำแหน่งตามระบบ${rules.labelThai}`;
      } else if (currentLeader.ageMonths >= 76 * 12) {
        reasonThai = 'เกษียณอายุและสละตำแหน่งอย่างสงบ';
      }

      if (!reasonThai) continue;

      const prevLeaderId = ent.leaderNpcId;
      const prevLeaderName = ent.leaderNpcName;

      // Close previous leader history entry
      const lastHist = ent.leaderHistory[ent.leaderHistory.length - 1];
      if (lastHist && lastHist.endMonth === undefined) {
        lastHist.endMonth = state.tick;
        lastHist.endReasonThai = reasonThai;
      }

      // Immediately revoke previous leader authority and select real living successor
      ent.leaderNpcId = null;
      const usedLeaderIds = new Set(
        Object.values(pol.entities)
          .filter((e) => e.id !== ent.id && e.leaderNpcId)
          .map((e) => e.leaderNpcId!)
      );
      if (prevLeaderId) usedLeaderIds.add(prevLeaderId);

      const candidates = state.npcs.filter(
        (n) =>
          n.alive &&
          n.ageMonths >= 22 * 12 &&
          !usedLeaderIds.has(n.id) &&
          n.role !== 'parent' &&
          n.role !== 'sibling' &&
          n.role !== 'child'
      );

      const sorted = [...candidates].sort((a, b) => {
        const scoreA =
          (a.factionId === ent.linkedFactionId ? 35 : 0) +
          (rules.successionRule === 'MERIT_APPOINTMENT' ? a.stats.int * 1.4 : (a.stats.fame ?? 0) * 1.3) +
          a.stats.int * 0.5;
        const scoreB =
          (b.factionId === ent.linkedFactionId ? 35 : 0) +
          (rules.successionRule === 'MERIT_APPOINTMENT' ? b.stats.int * 1.4 : (b.stats.fame ?? 0) * 1.3) +
          b.stats.int * 0.5;
        return scoreB - scoreA;
      });

      const successor = sorted[0] || state.npcs.find((n) => n.alive && n.id !== prevLeaderId);
      if (successor) {
        ent.leaderNpcId = successor.id;
        ent.leaderNpcName = successor.name;
        ent.leaderStartMonth = state.tick;
        ent.leaderHistory.push({
          npcId: successor.id,
          npcName: successor.name,
          startMonth: state.tick
        });
        if (ent.linkedFactionId) {
          const fac = state.world.factions.find((f) => f.id === ent.linkedFactionId);
          if (fac) fac.leaderNpcId = successor.id;
        }
        // Slight institutional adjustment on sudden death
        if (reasonThai.includes('อนิจกรรม')) {
          ent.institutionalStability = this.clamp(ent.institutionalStability - 5, 10, 100);
        }

        const msg = `${successor.name} เข้ารับตำแหน่งผู้นำคนใหม่ของ ${ent.nameTh} แทน ${prevLeaderName} (${reasonThai})`;
        highlights.push(msg);
        this.pushHistoricalRecord(state, pol, {
          eventType: 'LEADERSHIP_CHANGE',
          titleThai: `การเปลี่ยนผู้นำของ ${ent.nameTh}`,
          summaryThai: `${msg} โดยสนธิสัญญาและพันธกรณีเดิมยังคงมีผลบังคับใช้ต่อเนื่อง`,
          participatingEntityIds: [ent.id],
          participatingNpcIds: [prevLeaderId, successor.id].filter(Boolean) as string[],
          affectedRegionIds: ent.controlledRegionIds,
          causeRecordIds: [],
          beforeStateThai: `ผู้นำเดิม: ${prevLeaderName}`,
          afterStateThai: `ผู้นำใหม่: ${successor.name} (${rules.leadershipSelectionThai})`,
          significance: 3,
          playerContribution: 'UNRELATED',
          visibility: 'PUBLIC'
        });
      }
    }
  }

  // =========================================================================
  // SECTION 6: TERRITORIAL CONTROL TRANSFER (LEGAL OWNER VS ACTUAL CONTROL)
  // =========================================================================

  public static transferRegionControl(
    state: GameState,
    pol: Phase96PoliticsState,
    regionId: string,
    newControllerEntityId: string,
    updateLegalOwner: boolean,
    reasonThai: string,
    causeRecordIds: string[]
  ): boolean {
    const regTerr = pol.regions[regionId];
    const worldReg = state.world.regions?.find((r) => r.id === regionId);
    const newEnt = pol.entities[newControllerEntityId];
    if (!regTerr || !worldReg || !newEnt) return false;

    const oldControllerId = regTerr.actualControlEntityId;
    if (oldControllerId === newControllerEntityId && !updateLegalOwner) return false;
    const oldEnt = pol.entities[oldControllerId];

    // Remove region from old entity's controlled list, add to new entity without duplicating regions
    if (oldEnt) {
      oldEnt.controlledRegionIds = oldEnt.controlledRegionIds.filter((id) => id !== regionId);
    }
    if (!newEnt.controlledRegionIds.includes(regionId)) {
      newEnt.controlledRegionIds.push(regionId);
    }

    regTerr.actualControlEntityId = newControllerEntityId;
    if (updateLegalOwner) {
      regTerr.legalOwnerEntityId = newControllerEntityId;
    }
    regTerr.lastControlChangeMonth = state.tick;
    regTerr.security = this.clamp(regTerr.security - 12, 10, 100);
    regTerr.publicWelfare = this.clamp(regTerr.publicWelfare - 6, 10, 100);

    // Sync WorldRegionState controllingFactionId & Phase 9.5 market tax/public reserve
    if (newEnt.linkedFactionId) {
      worldReg.controllingFactionId = newEnt.linkedFactionId;
    }
    worldReg.stability = this.clamp(worldReg.stability - 10, 10, 100);
    this.syncEconomyTariffsFromTreaties(state, pol);

    this.pushHistoricalRecord(state, pol, {
      eventType: 'TERRITORIAL_CHANGE',
      titleThai: `การเปลี่ยนอำนาจควบคุมเหนือ ${worldReg.name}`,
      summaryThai: `${newEnt.nameTh} เข้าควบคุมพื้นที่ ${worldReg.name} แทน ${oldEnt?.nameTh || oldControllerId} (${reasonThai})`,
      participatingEntityIds: [oldControllerId, newControllerEntityId],
      participatingNpcIds: [oldEnt?.leaderNpcId, newEnt.leaderNpcId].filter(Boolean) as string[],
      affectedRegionIds: [regionId],
      causeRecordIds,
      beforeStateThai: `ผู้ควบคุมเดิม: ${oldEnt?.nameTh || oldControllerId}`,
      afterStateThai: `ผู้ควบคุมใหม่: ${newEnt.nameTh}${updateLegalOwner ? ' (โอนกรรมสิทธิ์ตามกฎหมาย)' : ' (ครอบครองชั่วคราว)'}`,
      significance: 4,
      playerContribution: 'UNRELATED',
      visibility: 'PUBLIC'
    });

    return true;
  }

  // =========================================================================
  // SECTION 17-20: CONFLICT ORIGINS, ESCALATION & ABSTRACT WAR SIMULATION
  // =========================================================================

  public static openConflictWithOrigin(
    state: GameState,
    pol: Phase96PoliticsState,
    params: {
      entityAId: string;
      entityBId: string;
      titleThai: string;
      originEventId: string;
      originReasonThai: string;
      disputedIssues: string[];
      affectedRegionIds: string[];
    }
  ): ConflictRecord | null {
    const entA = pol.entities[params.entityAId];
    const entB = pol.entities[params.entityBId];
    if (!entA || !entB || entA.status === 'INACTIVE_PRE_GATE' || entB.status === 'INACTIVE_PRE_GATE') {
      return null;
    }

    // Prevent duplicate active conflict between same pair
    const existing = pol.conflicts.find(
      (c) =>
        c.status !== 'SETTLED' &&
        c.participantEntityIds.includes(params.entityAId) &&
        c.participantEntityIds.includes(params.entityBId)
    );
    if (existing) return existing;

    const ab = this.getDiplomaticEdge(pol, params.entityAId, params.entityBId);
    const conflict: ConflictRecord = {
      conflictId: this.nextId(pol, 'conf', state.tick),
      titleThai: params.titleThai,
      participantEntityIds: [params.entityAId, params.entityBId],
      originEventIds: [params.originEventId],
      originReasonThai: params.originReasonThai,
      disputedIssues: [...params.disputedIssues],
      affectedRegionIds: [...params.affectedRegionIds],
      tensionHistory: [{ worldMonth: state.tick, tension: ab.tension }],
      relatedTreatyIds: [],
      diplomaticAttempts: 0,
      economicImpactScore: 0,
      startedMonth: state.tick,
      status: ab.tension >= 58 ? 'TENSE' : 'DISPUTE'
    };

    pol.conflicts.unshift(conflict);
    for (const rId of params.affectedRegionIds) {
      const rt = pol.regions[rId];
      if (rt && !rt.activeConflictIds.includes(conflict.conflictId)) {
        rt.activeConflictIds.push(conflict.conflictId);
      }
    }

    this.pushHistoricalRecord(state, pol, {
      eventType: 'CONFLICT_STARTED',
      titleThai: `เกิดข้อพิพาท: ${conflict.titleThai}`,
      summaryThai: `${entA.nameTh} และ ${entB.nameTh} เกิดความขัดแย้งจากสาเหตุ: ${params.originReasonThai}`,
      participatingEntityIds: [params.entityAId, params.entityBId],
      participatingNpcIds: [entA.leaderNpcId, entB.leaderNpcId].filter(Boolean) as string[],
      affectedRegionIds: params.affectedRegionIds,
      causeRecordIds: [params.originEventId],
      beforeStateThai: 'สถานะปกติ',
      afterStateThai: `สถานะข้อพิพาท (${conflict.status})`,
      significance: 3,
      playerContribution: 'UNRELATED',
      visibility: 'PUBLIC'
    });

    return conflict;
  }

  public static escalateConflictToWar(
    state: GameState,
    pol: Phase96PoliticsState,
    conflict: ConflictRecord
  ): WarInstance | null {
    const existingWar = pol.wars.find(
      (w) => w.originatingConflictId === conflict.conflictId && w.status !== 'CONCLUDED'
    );
    if (existingWar) return existingWar;

    const [aId, bId] = conflict.participantEntityIds;
    const entA = pol.entities[aId];
    const entB = pol.entities[bId];
    if (!entA || !entB) return null;

    conflict.status = 'WAR';
    this.setPairStatusTag(pol, aId, bId, 'AT_WAR', true);

    // Suspend active trade/non-aggression treaties between warring parties
    for (const tr of pol.treaties) {
      if (
        tr.status === 'ACTIVE' &&
        tr.participantEntityIds.includes(aId) &&
        tr.participantEntityIds.includes(bId)
      ) {
        tr.status = 'VIOLATED';
      }
    }

    const war: WarInstance = {
      warId: this.nextId(pol, 'war', state.tick),
      originatingConflictId: conflict.conflictId,
      titleThai: `ความขัดแย้งด้วยกำลัง: ${entA.nameTh} ปะทะ ${entB.nameTh}`,
      sideAEntityIds: [aId],
      sideBEntityIds: [bId],
      declaredObjectivesThai: [...conflict.disputedIssues],
      affectedRegionIds: [...conflict.affectedRegionIds],
      startWorldMonth: state.tick,
      resourceCommitmentsByEntity: { [aId]: 0, [bId]: 0 },
      availableForcesByEntity: {
        [aId]: Math.max(30, entA.militaryReadiness),
        [bId]: Math.max(30, entB.militaryReadiness)
      },
      defenseCapacityByEntity: { [aId]: 65, [bId]: 65 },
      logisticalCapacityByEntity: { [aId]: 70, [bId]: 70 },
      warExhaustionByEntity: { [aId]: 0, [bId]: 0 },
      activeOperationSummaryThai: `แนวหน้าตึงเครียดบริเวณ ${conflict.affectedRegionIds.join(', ')}`,
      historicalOutcomes: [`เดือนที่ ${state.tick}: เริ่มปฏิบัติการจากข้อพิพาท ${conflict.originReasonThai}`],
      peaceConditionsThai: ['ยุติการปะทะชายแดน', 'กำหนดข้อตกลงทรัพยากรและการค้าใหม่'],
      status: 'ACTIVE'
    };

    pol.wars.unshift(war);
    state.world.warTension = this.clamp(state.world.warTension + 14, 0, 100);
    this.syncEconomyTariffsFromTreaties(state, pol);
    this.pushHistoricalRecord(state, pol, {
      eventType: 'CONFLICT_STARTED',
      titleThai: `ปะทุสงคราม: ${war.titleThai}`,
      summaryThai: `ข้อพิพาท "${conflict.titleThai}" ลุกลามสู่ความขัดแย้งด้วยกำลังหลังการเจรจาล้มเหลว`,
      participatingEntityIds: [aId, bId],
      participatingNpcIds: [entA.leaderNpcId, entB.leaderNpcId].filter(Boolean) as string[],
      affectedRegionIds: war.affectedRegionIds,
      causeRecordIds: [conflict.conflictId, ...conflict.originEventIds],
      beforeStateThai: 'วิกฤตทางการทูต',
      afterStateThai: 'สงครามระดับภูมิภาค (กระทบเส้นทางการค้าและคลังหลวง)',
      significance: 5,
      playerContribution: 'UNRELATED',
      visibility: 'PUBLIC'
    });

    return war;
  }

  public static concludeWarWithPeace(
    state: GameState,
    pol: Phase96PoliticsState,
    war: WarInstance,
    conflict: ConflictRecord,
    resolutionThai: string,
    playerContrib: HistoricalPlayerContribution
  ): void {
    if (war.status === 'CONCLUDED') return;
    war.status = 'CONCLUDED';
    war.endWorldMonth = state.tick;
    war.historicalOutcomes.push(`เดือนที่ ${state.tick}: ${resolutionThai}`);

    conflict.status = 'SETTLED';
    conflict.resolvedMonth = state.tick;
    conflict.resolutionTypeThai = resolutionThai;

    const [aId, bId] = conflict.participantEntityIds;
    this.setPairStatusTag(pol, aId, bId, 'AT_WAR', false);
    this.setPairStatusTag(pol, aId, bId, 'RIVAL', false);
    const ab = this.getDiplomaticEdge(pol, aId, bId);
    const ba = this.getDiplomaticEdge(pol, bId, aId);
    ab.tension = this.clamp(ab.tension - 30, 0, 100);
    ba.tension = this.clamp(ba.tension - 30, 0, 100);
    ab.trust = this.clamp(ab.trust + 12, -100, 100);
    ba.trust = this.clamp(ba.trust + 12, -100, 100);

    // Clear activeConflictIds on affected regions & initiate real multi-month recovery projects
    for (const rId of war.affectedRegionIds) {
      const rt = pol.regions[rId];
      if (rt) {
        rt.activeConflictIds = rt.activeConflictIds.filter((id) => id !== conflict.conflictId);
        // Post-conflict damage does NOT disappear instantly! Launch real recovery project instead.
        if (rt.warDamage > 0) {
          this.startRecoveryProject(state, pol, rId, rt.actualControlEntityId);
        }
      }
    }

    const entA = pol.entities[aId];
    const entB = pol.entities[bId];
    if (entA && entB) {
      const peaceTr = this.createAndActivateTreaty(
        state,
        pol,
        entA,
        entB,
        'PEACE_TREATY',
        `สนธิสัญญาสันติภาพ ${entA.nameTh}–${entB.nameTh}`,
        `${resolutionThai} พร้อมข้อตกลงฟื้นฟูเส้นทางการค้าและคุ้มครองพลเรือน`,
        80,
        5,
        conflict.conflictId,
        playerContrib,
        playerContrib === 'DIRECT_CAUSE'
      );
      conflict.relatedTreatyIds.push(peaceTr.treatyId);
    }

    state.world.warTension = this.clamp(state.world.warTension - 16, 0, 100);
    this.pushHistoricalRecord(state, pol, {
      eventType: 'WAR_CONCLUDED',
      titleThai: `ยุติสงคราม: ${war.titleThai}`,
      summaryThai: `${resolutionThai} (ความเสียหายภูมิภาคและภาระคลังยังคงต้องใช้โครงการฟื้นฟูหลายเดือน)`,
      participatingEntityIds: [aId, bId],
      participatingNpcIds: [entA?.leaderNpcId, entB?.leaderNpcId].filter(Boolean) as string[],
      affectedRegionIds: war.affectedRegionIds,
      causeRecordIds: [war.warId, conflict.conflictId],
      beforeStateThai: 'ภาวะสงคราม',
      afterStateThai: 'สันติภาพและช่วงฟื้นฟูหลังความขัดแย้ง',
      significance: 5,
      playerContribution: playerContrib,
      visibility: 'PUBLIC'
    });
    this.syncMainStoryWithPolitics(state);
  }

  // =========================================================================
  // SECTION 23: POPULATION & MIGRATION (STRICT CONSERVATION — ZERO DOUBLE COUNT)
  // =========================================================================

  public static triggerPopulationMigration(
    state: GameState,
    pol: Phase96PoliticsState,
    originRegionId: string,
    destinationRegionId: string,
    count: number,
    reasonThai: string
  ): PopulationMigrationRecord | null {
    const originReg = state.world.regions?.find((r) => r.id === originRegionId);
    const destReg = state.world.regions?.find((r) => r.id === destinationRegionId);
    const originTerr = pol.regions[originRegionId];
    if (!originReg || !destReg || !originTerr || originRegionId === destinationRegionId) return null;

    const safeCount = Math.min(Math.floor(originReg.population * 0.08), Math.max(500, Math.round(count)));
    if (safeCount <= 0 || originReg.population - safeCount < 25000) return null;

    // Immediately deduct from origin population (exists ONLY in transit until arrival!)
    originReg.population -= safeCount;
    originTerr.displacedPopulation += safeCount;

    const mig: PopulationMigrationRecord = {
      migrationId: this.nextId(pol, 'mig', state.tick),
      originRegionId,
      destinationRegionId,
      populationCount: safeCount,
      reasonThai,
      departureMonth: state.tick,
      arrivalMonth: state.tick + 2,
      notableNpcIds: [],
      status: 'IN_TRANSIT'
    };
    pol.migrations.unshift(mig);
    if (pol.migrations.length > 40) pol.migrations.length = 40;
    return mig;
  }

  private static processMigrations(
    state: GameState,
    pol: Phase96PoliticsState,
    highlights: string[]
  ): void {
    for (const mig of pol.migrations) {
      if (mig.status !== 'IN_TRANSIT') continue;
      if (state.tick < mig.arrivalMonth) continue;

      const destReg = state.world.regions?.find((r) => r.id === mig.destinationRegionId);
      const originReg = state.world.regions?.find((r) => r.id === mig.originRegionId);
      if (destReg) {
        destReg.population += mig.populationCount;
        // Adjust labor supply in destination market (Phase 9.5 integration)
        const destMkt = state.economy95?.regionalMarkets[mig.destinationRegionId];
        if (destMkt) {
          destMkt.laborSupply += Math.round(mig.populationCount * 0.3);
        }
      }
      mig.status = 'ARRIVED';
      highlights.push(
        `ประชากร ${mig.populationCount.toLocaleString()} คน ย้ายถิ่นจาก ${originReg?.name || mig.originRegionId} ถึง ${destReg?.name || mig.destinationRegionId}`
      );
    }
  }

  // =========================================================================
  // SECTION 27-29: GLOBAL CRISIS LIFECYCLE & PLAYER/NPC COOPERATION
  // =========================================================================

  public static spawnGlobalCrisis(
    state: GameState,
    pol: Phase96PoliticsState,
    params: {
      crisisType: GlobalCrisisType;
      titleThai: string;
      affectedRegionIds: string[];
      initialSeverity: number;
      contributingFactorsThai: string[];
      requiresPostFirstGate?: boolean;
    }
  ): GlobalCrisisInstance | null {
    if (
      params.requiresPostFirstGate &&
      state.character.world === 'hunter' &&
      !state.world.firstGateOpened
    ) {
      return null;
    }
    const activeCount = pol.globalCrises.filter(
      (c) => c.status !== 'RESOLVED' && c.status !== 'FAILED_RESPONSE'
    ).length;
    if (activeCount >= 3) return null;

    const crisis: GlobalCrisisInstance = {
      crisisId: this.nextId(pol, 'gcr', state.tick),
      crisisType: params.crisisType,
      titleThai: params.titleThai,
      originRecordIds: [`origin_${params.crisisType}_${state.tick}`],
      affectedRegionIds: [...params.affectedRegionIds],
      currentSeverity: this.clamp(params.initialSeverity, 15, 95),
      contributingFactorsThai: [...params.contributingFactorsThai],
      respondingEntityIds: [],
      resourceRequired: 1200 + Math.round(params.initialSeverity * 25),
      resourceCommitted: 0,
      startedMonth: state.tick,
      status: params.initialSeverity >= 65 ? 'ESCALATING' : 'EMERGING',
      requiresPostFirstGate: params.requiresPostFirstGate,
      summaryThai: `เริ่มตรวจพบ "${params.titleThai}" ในภูมิภาคที่เกี่ยวข้อง`
    };
    pol.globalCrises.unshift(crisis);
    if (pol.globalCrises.length > 30) pol.globalCrises.length = 30;

    this.pushHistoricalRecord(state, pol, {
      eventType: 'GLOBAL_CRISIS',
      titleThai: `วิกฤตระดับภูมิภาค/โลก: ${crisis.titleThai}`,
      summaryThai: `${crisis.titleThai} (ความรุนแรงเริ่มต้น ${crisis.currentSeverity}%) — ปัจจัย: ${params.contributingFactorsThai.join(', ')}`,
      participatingEntityIds: [],
      participatingNpcIds: [],
      affectedRegionIds: params.affectedRegionIds,
      causeRecordIds: crisis.originRecordIds,
      beforeStateThai: 'สภาวะปกติ',
      afterStateThai: `สถานะวิกฤต (${crisis.status})`,
      significance: 4,
      playerContribution: 'UNRELATED',
      visibility: 'PUBLIC'
    });

    return crisis;
  }

  public static contributeToGlobalCrisis(
    state: GameState,
    crisisId: string,
    contributionAmount: number
  ): { success: boolean; message: string } {
    const pol = this.ensurePhase96State(state);
    const ageYears = Math.floor(state.character.ageMonths / 12);
    if (ageYears < 15) {
      return { success: false, message: 'ต้องมีอายุอย่างน้อย 15 ปีจึงจะบริจาคทรัพยากรสนับสนุนการรับมือวิกฤตได้' };
    }
    const crisis = pol.globalCrises.find(
      (c) => c.crisisId === crisisId && c.status !== 'RESOLVED' && c.status !== 'FAILED_RESPONSE'
    );
    if (!crisis) return { success: false, message: 'ไม่พบวิกฤตที่กำลังดำเนินอยู่' };

    const amt = Math.max(50, Math.round(contributionAmount));
    if (state.character.stats.money < amt) {
      return { success: false, message: `เงินสดไม่พอสนับสนุนโครงการรับมือวิกฤต (ต้องการ ${amt.toLocaleString()})` };
    }

    const ok = Phase6LifeEngine.recordTransaction(state, {
      transactionId: `tx_p96_crisis_${state.tick}_${pol.nextPolSeq++}`,
      worldMonth: state.tick,
      source: crisis.titleThai,
      category: 'OTHER',
      amount: -amt,
      relatedEntityId: crisis.crisisId,
      description: `สนับสนุนทรัพยากรรับมือวิกฤต "${crisis.titleThai}"`
    });
    if (!ok) return { success: false, message: 'ไม่สามารถบันทึกธุรกรรมสนับสนุนวิกฤตได้' };

    crisis.resourceCommitted += amt;
    crisis.currentSeverity = this.clamp(crisis.currentSeverity - Math.max(3, Math.round(amt / 80)), 0, 100);
    if (!crisis.respondingEntityIds.includes('player')) {
      crisis.respondingEntityIds.push('player');
    }
    state.character.stats.fame = Math.min(100, Number((state.character.stats.fame + 1.5).toFixed(2)));
    Phase95EconomyEngine.syncAndRecalculateNetWorth(state);

    return {
      success: true,
      message: `สนับสนุนทรัพยากร ${amt.toLocaleString()} เพื่อรับมือ "${crisis.titleThai}" สำเร็จ (ความรุนแรงลดลงเหลือ ${crisis.currentSeverity}%)`
    };
  }

  public static startRecoveryProject(
    state: GameState,
    pol: Phase96PoliticsState,
    regionId: string,
    sponsorEntityId: string
  ): PostConflictRecoveryProject | null {
    const existing = pol.recoveryProjects.find(
      (p) => p.regionId === regionId && p.status === 'ACTIVE'
    );
    if (existing) return existing;

    const reg = state.world.regions?.find((r) => r.id === regionId);
    const rt = pol.regions[regionId];
    if (!reg || !rt) return null;

    const budget = Math.max(600, Math.round(rt.warDamage * 40 + 400));
    const proj: PostConflictRecoveryProject = {
      projectId: this.nextId(pol, 'rec', state.tick),
      regionId,
      sponsorEntityId,
      titleThai: `โครงการฟื้นฟูโครงสร้างพื้นฐานและชุมชน${reg.name}`,
      budgetTotal: budget,
      budgetSpent: 0,
      progressPct: 0,
      startedMonth: state.tick,
      status: 'ACTIVE'
    };
    pol.recoveryProjects.unshift(proj);
    return proj;
  }

  public static supportRecoveryProject(
    state: GameState,
    projectId: string,
    amount: number
  ): { success: boolean; message: string } {
    const pol = this.ensurePhase96State(state);
    const ageYears = Math.floor(state.character.ageMonths / 12);
    if (ageYears < 15) {
      return { success: false, message: 'ต้องมีอายุอย่างน้อย 15 ปีจึงจะร่วมสมทบทุนฟื้นฟูภูมิภาคได้' };
    }
    const proj = pol.recoveryProjects.find((p) => p.projectId === projectId && p.status === 'ACTIVE');
    if (!proj) return { success: false, message: 'ไม่พบโครงการฟื้นฟูที่กำลังดำเนินการ' };
    const amt = Math.max(50, Math.round(amount));
    if (state.character.stats.money < amt) {
      return { success: false, message: `เงินสดไม่พอสมทบทุน (ต้องการ ${amt.toLocaleString()})` };
    }

    Phase6LifeEngine.recordTransaction(state, {
      transactionId: `tx_p96_rec_${state.tick}_${pol.nextPolSeq++}`,
      worldMonth: state.tick,
      source: proj.titleThai,
      category: 'OTHER',
      amount: -amt,
      relatedEntityId: proj.projectId,
      description: `สมทบทุน "${proj.titleThai}"`
    });

    proj.budgetSpent += amt;
    // Never 1-click instant completion: caps per contribution so reconstruction takes real time
    const addedPct = Math.min(25, Math.max(4, Math.round((amt / Math.max(1, proj.budgetTotal)) * 100)));
    proj.progressPct = Math.min(95, proj.progressPct + addedPct);
    state.character.stats.fame = Math.min(100, Number((state.character.stats.fame + 1.2).toFixed(2)));
    Phase95EconomyEngine.syncAndRecalculateNetWorth(state);

    return {
      success: true,
      message: `สมทบทุน ${amt.toLocaleString()} ให้ "${proj.titleThai}" (ความคืบหน้า ${proj.progressPct}%)`
    };
  }

  // =========================================================================
  // UNIFIED MONTHLY GEOPOLITICAL SIMULATION TICK (CALLED ONCE PER MONTH)
  // =========================================================================

  public static processMonthlyPhase96Politics(
    state: GameState,
    rng: SeededRNG
  ): { highlights: string[]; logs: string[] } {
    const pol = this.ensurePhase96State(state, rng);
    if (pol.lastProcessedMonth === state.tick) {
      return { highlights: [], logs: [] };
    }
    pol.lastProcessedMonth = state.tick;

    const highlights: string[] = [];
    const logs: string[] = [];
    const ageYears = Math.floor(state.character.ageMonths / 12);

    // 1. Update Hunter Era (Era 1..6) & Isekai Historical Age from REAL world state
    this.updateHistoricalEra(state, pol, highlights);

    // 2. Check Leader Mortality / Term Expiration & Execute Succession Rules
    this.checkAndProcessLeadershipTransitions(state, pol, highlights);

    // 3. Expire Old Treaties & Apply Treaty Upkeep
    this.processTreatyLifecycle(state, pol, highlights);

    // 4. Advance Population Migrations (Strict Conservation: Deduct on Departure, Credit on Arrival)
    this.processMigrations(state, pol, highlights);

    // 5. Process Conflicts & Abstract Wars (Real Treasury Spending, War Exhaustion, Economy Effects, Territorial Shifts)
    this.processConflictsAndWars(state, pol, rng, highlights, logs);

    // 6. Process Global Crises & Autonomous NPC Entity Responses
    this.processGlobalCrises(state, pol, rng, highlights, logs);

    // 7. Process Post-Conflict Recovery Projects (Gradual Multi-Month Reconstruction)
    this.processRecoveryProjects(state, pol, highlights);

    // 8. Autonomous Political Entity Utility Decisions (Max 1 Action/Entity/Month — Living World Without Player!)
    this.processAutonomousPolitics(state, pol, rng, highlights);

    // 9. Sync Main Story Flags & Branching State with Geopolitics
    this.syncMainStoryWithPolitics(state);

    // 10. Record Monthly World Report (Strict Verified Facts Only)
    if (highlights.length > 0 || state.tick % 6 === 0) {
      pol.monthlyWorldReports.unshift({
        worldMonth: state.tick,
        ageYears,
        eraTitleThai: pol.currentHistoricalAgeThai,
        highlightsThai:
          highlights.length > 0
            ? highlights.slice(0, 5)
            : [`${pol.currentHistoricalAgeThai}: ดุลอำนาจและสนธิสัญญาหลักดำเนินไปตามปกติ`]
      });
      if (pol.monthlyWorldReports.length > 36) {
        pol.monthlyWorldReports.length = 36;
      }
    }

    return { highlights, logs };
  }

  private static updateHistoricalEra(
    state: GameState,
    pol: Phase96PoliticsState,
    highlights: string[]
  ): void {
    const prevAge = pol.currentHistoricalAgeThai;
    const activeWars = pol.wars.filter((w) => w.status === 'ACTIVE').length;
    const activeTreaties = pol.treaties.filter((t) => t.status === 'ACTIVE').length;
    const activeRecovery = pol.recoveryProjects.filter((p) => p.status === 'ACTIVE').length;

    if (state.character.world === 'hunter') {
      let nextEra: HunterGlobalEra = 'ERA_1_PRE_GATE';
      if (!state.world.firstGateOpened) {
        nextEra = 'ERA_1_PRE_GATE';
        pol.currentHistoricalAgeThai = 'ยุคก่อนเกต (สันติภาพเทคโนโลยีสมัยใหม่)';
      } else {
        const monthsSinceGate = Math.max(0, state.tick - 144);
        const gatePoliciesCount = pol.internationalGatePolicies.length;
        const completedResearch = state.economy95?.completedResearchIds.length || 0;
        const activeOrgs = Object.values(state.organizations || {}).filter(
          (o) =>
            o.lifecycleStatus !== 'DISSOLVED' &&
            o.lifecycleStatus !== 'FOUNDING'
        ).length;

        if (monthsSinceGate <= 12) {
          nextEra = 'ERA_2_FIRST_GATE';
          pol.currentHistoricalAgeThai = 'ยุคอุบัติการณ์เกตแรกและการตื่นพลัง';
        } else if (activeOrgs < 2 && gatePoliciesCount === 0) {
          nextEra = 'ERA_3_EMERGING_HUNTER';
          pol.currentHistoricalAgeThai = 'ยุคสังคมฮันเตอร์ก่อตัวและจัดตั้งมาตรฐาน';
        } else if (gatePoliciesCount === 0) {
          nextEra = 'ERA_4_HUNTER_INSTITUTIONS';
          pol.currentHistoricalAgeThai = 'ยุคสถาบันกิลด์และเศรษฐกิจหินเวท';
        } else if (completedResearch < 2) {
          nextEra = 'ERA_5_INTERNATIONAL_COOPERATION';
          pol.currentHistoricalAgeThai = 'ยุคความร่วมมือจัดการเกตระหว่างประเทศ';
        } else {
          nextEra = 'ERA_6_MATURE_HUNTER_WORLD';
          pol.currentHistoricalAgeThai = 'ยุคโลกฮันเตอร์สมบูรณ์และสมดุลอำนาจใหม่';
        }
      }
      if (pol.hunterGlobalEra !== nextEra) {
        pol.hunterGlobalEra = nextEra;
        highlights.push(`โลกเข้าสู่ยุคใหม่: ${pol.currentHistoricalAgeThai}`);
      }
    } else {
      if (activeWars > 0) {
        pol.currentHistoricalAgeThai = 'ยุคแห่งความแตกแยกและสงครามอาณาจักร';
      } else if (activeRecovery > 0) {
        pol.currentHistoricalAgeThai = 'ยุคแห่งการฟื้นฟูหลังความขัดแย้ง';
      } else if (activeTreaties >= 3 && state.world.economy >= 68) {
        pol.currentHistoricalAgeThai = 'ยุคแห่งความร่วมมือและความรุ่งเรืองทางการค้า';
      } else {
        pol.currentHistoricalAgeThai = 'ยุคแห่งดุลอำนาจสามอาณาจักร';
      }
    }

    if (prevAge !== pol.currentHistoricalAgeThai) {
      state.world.era = pol.currentHistoricalAgeThai;
      this.pushHistoricalRecord(state, pol, {
        eventType: 'ERA_TRANSITION',
        titleThai: `เปลี่ยนผ่านสู่ ${pol.currentHistoricalAgeThai}`,
        summaryThai: `สถานการณ์โลกเปลี่ยนจาก "${prevAge}" เข้าสู่ "${pol.currentHistoricalAgeThai}"`,
        participatingEntityIds: [],
        participatingNpcIds: [],
        affectedRegionIds: Object.keys(pol.regions),
        causeRecordIds: [],
        beforeStateThai: prevAge,
        afterStateThai: pol.currentHistoricalAgeThai,
        significance: 4,
        playerContribution: 'UNRELATED',
        visibility: 'PUBLIC'
      });
    }
  }

  private static processTreatyLifecycle(
    state: GameState,
    pol: Phase96PoliticsState,
    highlights: string[]
  ): void {
    let changed = false;
    for (const tr of pol.treaties) {
      if (tr.status !== 'ACTIVE') continue;
      if (state.tick >= tr.expirationWorldMonth) {
        tr.status = 'EXPIRED';
        changed = true;
        highlights.push(`สนธิสัญญา "${tr.titleThai}" หมดอายุตามกำหนด`);
      } else if (tr.treatyType === 'KNOWLEDGE_EXCHANGE' && state.tick % 12 === 0) {
        state.world.economy = this.clamp(state.world.economy + 1, 10, 100);
      }
    }
    if (changed) {
      this.syncEconomyTariffsFromTreaties(state, pol);
    }
  }

  private static processConflictsAndWars(
    state: GameState,
    pol: Phase96PoliticsState,
    rng: SeededRNG,
    highlights: string[],
    logs: string[]
  ): void {
    // 1. Evaluate non-war active conflicts for de-escalation or escalation
    for (const conf of pol.conflicts) {
      if (conf.status === 'SETTLED' || conf.status === 'WAR') continue;
      const [aId, bId] = conf.participantEntityIds;
      const ab = this.getDiplomaticEdge(pol, aId, bId);
      const entA = pol.entities[aId];
      const entB = pol.entities[bId];
      if (!entA || !entB) continue;

      // Tension never escalates blindly every month: depends on unresolved issues & strategic directions
      const bothPeaceful =
        entA.strategicDirection === 'DIPLOMATIC' || entB.strategicDirection === 'DIPLOMATIC';
      if (ab.tension >= 72 && !bothPeaceful && rng.chance(0.14)) {
        const war = this.escalateConflictToWar(state, pol, conf);
        if (war) {
          highlights.push(`ข้อพิพาท "${conf.titleThai}" บานปลายเป็นสงครามภูมิภาค!`);
          logs.push(`⚔️ ${war.titleThai} ปะทุขึ้นจากสาเหตุ: ${conf.originReasonThai}`);
        }
      } else if (ab.tension >= 62 && conf.status === 'DISPUTE') {
        conf.status = 'DIPLOMATIC_CRISIS';
      } else if (ab.tension <= 30 && rng.chance(0.28)) {
        // Autonomous peaceful settlement without war!
        conf.status = 'SETTLED';
        conf.resolvedMonth = state.tick;
        conf.resolutionTypeThai = 'ยุติข้อพิพาทผ่านการเจรจาทางการทูตระหว่างรัฐ';
        for (const rId of conf.affectedRegionIds) {
          const rt = pol.regions[rId];
          if (rt) rt.activeConflictIds = rt.activeConflictIds.filter((id) => id !== conf.conflictId);
        }
        highlights.push(`ข้อพิพาท "${conf.titleThai}" คลี่คลายลงอย่างสันติ`);
      }
    }

    // 2. Process ACTIVE wars (abstract strategic operations, real treasury spending, exhaustion, migration, economy)
    for (const war of pol.wars) {
      if (war.status === 'CONCLUDED') continue;
      const conf = pol.conflicts.find((c) => c.conflictId === war.originatingConflictId);
      if (!conf) continue;

      const sideA = war.sideAEntityIds[0]!;
      const sideB = war.sideBEntityIds[0]!;
      const entA = pol.entities[sideA];
      const entB = pol.entities[sideB];
      if (!entA || !entB) continue;

      // Spend real treasury resources once per month (never double-deducted with EconomyEngine!)
      const costA = 220;
      const costB = 220;
      const balA = this.getEntityTreasuryBalance(state, sideA);
      const balB = this.getEntityTreasuryBalance(state, sideB);
      const spentA = Math.min(balA, costA);
      const spentB = Math.min(balB, costB);
      this.adjustEntityTreasury(state, sideA, -spentA);
      this.adjustEntityTreasury(state, sideB, -spentB);
      war.resourceCommitmentsByEntity[sideA] = (war.resourceCommitmentsByEntity[sideA] || 0) + spentA;
      war.resourceCommitmentsByEntity[sideB] = (war.resourceCommitmentsByEntity[sideB] || 0) + spentB;

      // War exhaustion rises faster when treasury runs low
      const exGainA = spentA < costA ? 11 : 6;
      const exGainB = spentB < costB ? 11 : 6;
      war.warExhaustionByEntity[sideA] = this.clamp((war.warExhaustionByEntity[sideA] || 0) + exGainA, 0, 100);
      war.warExhaustionByEntity[sideB] = this.clamp((war.warExhaustionByEntity[sideB] || 0) + exGainB, 0, 100);

      // Abstract operational evaluation (multi-factor: forces, logistics, treasury, leadership, uncertainty)
      const scoreA =
        (war.availableForcesByEntity[sideA] || 50) * 0.4 +
        (war.logisticalCapacityByEntity[sideA] || 60) * 0.3 +
        (spentA >= costA ? 18 : 4) +
        (rng.next() * 20 - 10);
      const scoreB =
        (war.availableForcesByEntity[sideB] || 50) * 0.4 +
        (war.logisticalCapacityByEntity[sideB] || 60) * 0.3 +
        (spentB >= costB ? 18 : 4) +
        (rng.next() * 20 - 10);

      // Apply bounded war damage to affected regions & disrupt connected trade routes (single source, no direct price inflation)
      for (const rId of war.affectedRegionIds) {
        const rt = pol.regions[rId];
        if (rt) {
          rt.warDamage = this.clamp(rt.warDamage + 6, 0, 100);
          rt.infrastructure = this.clamp(rt.infrastructure - 3, 15, 100);
          rt.security = this.clamp(rt.security - 4, 15, 100);
          rt.recoveryProgressPct = Math.max(0, 100 - rt.warDamage);

          // Trigger civilian migration to safest neighbor when war damage is severe
          if (rt.warDamage >= 24 && rng.chance(0.35)) {
            const safeDest = rt.neighborRegionIds.find(
              (nid) => (pol.regions[nid]?.warDamage || 0) < rt.warDamage
            );
            if (safeDest) {
              this.triggerPopulationMigration(
                state,
                pol,
                rId,
                safeDest,
                4500,
                `พลเรือนอพยพชั่วคราวจากความเสียหายของ "${war.titleThai}"`
              );
            }
          }
        }

        // Disrupt connected Phase 9.5 trade routes (EconomyEngine reacts naturally via supply/demand)
        if (state.economy95) {
          for (const route of state.economy95.tradeRoutes) {
            if (route.fromRegionId === rId || route.toRegionId === rId) {
              route.status = 'DISRUPTED';
              route.disruptionReasonThai = `ได้รับผลกระทบจาก ${war.titleThai}`;
            }
          }
        }
      }

      // Check territorial shift on decisive advantage
      const targetRegionId = war.affectedRegionIds[0];
      if (targetRegionId && Math.abs(scoreA - scoreB) >= 16 && rng.chance(0.28)) {
        const victorId = scoreA > scoreB ? sideA : sideB;
        if (pol.regions[targetRegionId]?.actualControlEntityId !== victorId) {
          this.transferRegionControl(
            state,
            pol,
            targetRegionId,
            victorId,
            false,
            `การเปลี่ยนแปลงแนวหน้าใน ${war.titleThai}`,
            [war.warId]
          );
          war.historicalOutcomes.push(
            `เดือนที่ ${state.tick}: ${pol.entities[victorId]?.nameTh} เข้าควบคุมพื้นที่ ${targetRegionId}`
          );
        }
      }

      // Peace condition: high exhaustion OR depleted treasury drives real peace talks (never arbitrary fixed months)
      const exA = war.warExhaustionByEntity[sideA] || 0;
      const exB = war.warExhaustionByEntity[sideB] || 0;
      if (exA >= 58 || exB >= 58 || (exA >= 40 && exB >= 40)) {
        const reason =
          exA >= 58 && exB >= 58
            ? 'ทั้งสองฝ่ายบรรลุข้อตกลงยุติสงครามหลังความเหนื่อยล้าและต้นทุนสงครามพุ่งสูง'
            : exA >= 58
            ? `${entA.nameTh} เสนอข้อตกลงประนีประนอมยุติความขัดแย้งเพื่อลดภาระคลังและปกป้องพลเรือน`
            : `${entB.nameTh} ลงนามข้อตกลงหยุดยิงและสันติภาพหลังทรัพยากรแนวหน้าตึงตัว`;
        this.concludeWarWithPeace(state, pol, war, conf, reason, 'UNRELATED');
        highlights.push(`ยุติสงคราม: ${war.titleThai}`);
      }
    }
  }

  private static processGlobalCrises(
    state: GameState,
    pol: Phase96PoliticsState,
    rng: SeededRNG,
    highlights: string[],
    logs: string[]
  ): void {
    // 1. Advance existing global crises with autonomous NPC entity cooperation
    for (const crisis of pol.globalCrises) {
      if (crisis.status === 'RESOLVED' || crisis.status === 'FAILED_RESPONSE') continue;

      // Autonomous entities evaluate & respond based on real treasury and interests
      const activeEntities = Object.values(pol.entities).filter((e) => e.status === 'ACTIVE');
      for (const ent of activeEntities) {
        const affectedMine = crisis.affectedRegionIds.some((r) => ent.controlledRegionIds.includes(r));
        const isGateSpecialist =
          crisis.requiresPostFirstGate &&
          (ent.entityType === 'INTERNATIONAL_ORGANIZATION' || ent.entityType === 'GUILD_COALITION');
        const isMagicOrResearch =
          ent.strategicDirection === 'RESEARCH' || ent.entityType === 'RELIGIOUS_OR_MAGICAL_INSTITUTION';

        if (affectedMine || isGateSpecialist || (isMagicOrResearch && crisis.currentSeverity >= 55)) {
          const treasury = this.getEntityTreasuryBalance(state, ent.id);
          if (treasury >= 240) {
            const spend = 160;
            this.adjustEntityTreasury(state, ent.id, -spend);
            crisis.resourceCommitted += spend;
            if (!crisis.respondingEntityIds.includes(ent.id)) {
              crisis.respondingEntityIds.push(ent.id);
            }
          }
        }
      }

      // Compute crisis severity change from real committed resources vs required
      const progressRatio = crisis.resourceCommitted / Math.max(1, crisis.resourceRequired);
      if (progressRatio >= 1.0) {
        crisis.currentSeverity = Math.max(0, crisis.currentSeverity - 24);
      } else if (progressRatio >= 0.45) {
        crisis.currentSeverity = Math.max(0, crisis.currentSeverity - 10);
      } else {
        crisis.currentSeverity = this.clamp(crisis.currentSeverity + 5, 0, 100);
      }

      if (crisis.currentSeverity <= 5) {
        crisis.status = 'RESOLVED';
        crisis.resolvedMonth = state.tick;
        crisis.summaryThai = `คลี่คลาย "${crisis.titleThai}" สำเร็จด้วยความร่วมมือของ ${crisis.respondingEntityIds.length} ฝ่าย`;
        highlights.push(`วิกฤต "${crisis.titleThai}" คลี่คลายลงแล้ว`);
        logs.push(`🛡️ ${crisis.summaryThai}`);
        this.pushHistoricalRecord(state, pol, {
          eventType: 'GLOBAL_CRISIS',
          titleThai: `คลี่คลายวิกฤต: ${crisis.titleThai}`,
          summaryThai: crisis.summaryThai,
          participatingEntityIds: crisis.respondingEntityIds.filter((id) => id !== 'player'),
          participatingNpcIds: [],
          affectedRegionIds: crisis.affectedRegionIds,
          causeRecordIds: [crisis.crisisId],
          beforeStateThai: 'ภาวะวิกฤต',
          afterStateThai: 'คลี่คลายและเข้าสู่การฟื้นฟู',
          significance: 4,
          playerContribution: crisis.respondingEntityIds.includes('player')
            ? 'CONTRIBUTING_FACTOR'
            : 'UNRELATED',
          visibility: 'PUBLIC'
        });
      } else if (crisis.currentSeverity >= 80) {
        crisis.status = 'CRITICAL';
      } else if (progressRatio >= 0.6) {
        crisis.status = 'RESOLVING';
      } else if (progressRatio >= 0.3) {
        crisis.status = 'CONTAINED';
      } else {
        crisis.status = 'ESCALATING';
      }
    }

    // 2. Causally spawn new crises only from real world conditions (never arbitrary spam!)
    const activeCrises = pol.globalCrises.filter(
      (c) => c.status !== 'RESOLVED' && c.status !== 'FAILED_RESPONSE'
    );
    if (activeCrises.length === 0 && state.tick >= 12 && state.tick % 9 === 0) {
      const regionIds = Object.keys(pol.regions);
      const targetRegId = regionIds[Math.floor(rng.next() * regionIds.length)] || regionIds[0]!;
      const regName = state.world.regions?.find((r) => r.id === targetRegId)?.name || targetRegId;

      if (state.character.world === 'hunter' && state.world.firstGateOpened && state.world.gateActivity >= 42 && rng.chance(0.42)) {
        this.spawnGlobalCrisis(state, pol, {
          crisisType: 'HUNTER_MULTI_GATE_WAVE',
          titleThai: `คลื่นรอยแยกเกตหลายจุดเหนือ${regName}`,
          affectedRegionIds: [targetRegId],
          initialSeverity: 52,
          contributingFactorsThai: ['ดัชนีกิจกรรมเกตสูงต่อเนื่อง', 'ความหนาแน่นคลื่นอีเธอร์ภูมิภาค'],
          requiresPostFirstGate: true
        });
      } else if (state.character.world === 'isekai' && state.world.dungeonActivity >= 40 && rng.chance(0.38)) {
        this.spawnGlobalCrisis(state, pol, {
          crisisType: 'ISEKAI_MANA_ANOMALY',
          titleThai: `ความผันผวนของชีพจรมานาและฝูงอสูรบริเวณ${regName}`,
          affectedRegionIds: [targetRegId],
          initialSeverity: 48,
          contributingFactorsThai: ['กิจกรรมดันเจี้ยนเพิ่มขึ้น', 'กระแสมานาชายแดนแปรปรวน']
        });
      } else if (state.world.economy <= 52 && rng.chance(0.35)) {
        this.spawnGlobalCrisis(state, pol, {
          crisisType: 'RESOURCE_SHORTAGE',
          titleThai: `วิกฤตขาดแคลนเสบียงและวัตถุดิบใน${regName}`,
          affectedRegionIds: [targetRegId],
          initialSeverity: 44,
          contributingFactorsThai: ['ดัชนีเศรษฐกิจชะลอตัว', 'อุปทานวัตถุดิบตึงตัว']
        });
      }
    }
  }

  private static processRecoveryProjects(
    state: GameState,
    pol: Phase96PoliticsState,
    highlights: string[]
  ): void {
    for (const proj of pol.recoveryProjects) {
      if (proj.status !== 'ACTIVE') continue;
      const rt = pol.regions[proj.regionId];
      if (!rt) continue;

      const sponsorBal = this.getEntityTreasuryBalance(state, proj.sponsorEntityId);
      const monthlySpend = Math.min(sponsorBal, 180);
      if (monthlySpend > 0) {
        this.adjustEntityTreasury(state, proj.sponsorEntityId, -monthlySpend);
        proj.budgetSpent += monthlySpend;
        const step = Math.max(8, Math.round((monthlySpend / Math.max(1, proj.budgetTotal)) * 100));
        proj.progressPct = Math.min(100, proj.progressPct + step);
        rt.warDamage = Math.max(0, rt.warDamage - 6);
        rt.infrastructure = this.clamp(rt.infrastructure + 4, 0, 100);
        rt.publicWelfare = this.clamp(rt.publicWelfare + 3, 0, 100);
        rt.recoveryProgressPct = proj.progressPct;
      }

      if (proj.progressPct >= 100) {
        proj.status = 'COMPLETED';
        proj.completedMonth = state.tick;
        rt.warDamage = 0;
        rt.recoveryProgressPct = 100;
        highlights.push(`เสร็จสิ้น "${proj.titleThai}" — ภูมิภาคฟื้นตัวสมบูรณ์`);
        this.pushHistoricalRecord(state, pol, {
          eventType: 'POST_CONFLICT_RECOVERY',
          titleThai: `ฟื้นฟูสำเร็จ: ${proj.titleThai}`,
          summaryThai: `โครงการฟื้นฟูหลังความขัดแย้งดำเนินการครบ 100% ด้วยงบประมาณรวม ${proj.budgetSpent.toLocaleString()}`,
          participatingEntityIds: [proj.sponsorEntityId],
          participatingNpcIds: [],
          affectedRegionIds: [proj.regionId],
          causeRecordIds: [proj.projectId],
          beforeStateThai: 'ภูมิภาคเสียหายจากความขัดแย้ง',
          afterStateThai: 'โครงสร้างพื้นฐานและตลาดท้องถิ่นกลับมาฟื้นตัว',
          significance: 3,
          playerContribution: 'UNRELATED',
          visibility: 'PUBLIC'
        });
      }
    }
  }

  /**
   * SECTION 41: Autonomous Political Utility Pipeline (Max 1 action/entity/month).
   * Ensures geopolitics evolves naturally: treaties, peaceful settlements, disputes with real origins,
   * and Gate governance agreements — even when the player stays a pure civilian!
   */
  private static processAutonomousPolitics(
    state: GameState,
    pol: Phase96PoliticsState,
    rng: SeededRNG,
    highlights: string[]
  ): void {
    // Process every 3 months to keep world history rich yet balanced and performant at Auto x10
    if (state.tick % 3 !== 0) return;

    const activeStates = Object.values(pol.entities).filter(
      (e) =>
        e.status === 'ACTIVE' &&
        (e.entityType === 'SOVEREIGN_STATE' ||
          e.entityType === 'INTERNATIONAL_ORGANIZATION' ||
          e.entityType === 'REGIONAL_GOVERNMENT')
    );

    for (const ent of activeStates) {
      if (ent.lastAutonomousActionMonth === state.tick) continue;
      ent.lastAutonomousActionMonth = state.tick;

      // Advance political goal progress realistically from real state
      for (const g of ent.politicalGoals) {
        if (g.status !== 'ACTIVE') continue;
        g.progressPct = this.clamp(g.progressPct + (state.world.stability >= 55 ? 4 : 1), 0, 100);
        if (g.progressPct >= 100) g.status = 'COMPLETED';
      }

      // Utility 1: Advance any pending NEGOTIATING/COUNTEROFFER treaty involving this entity
      const pendingTr = pol.treaties.find(
        (t) =>
          (t.status === 'NEGOTIATING' || t.status === 'COUNTEROFFER') &&
          t.participantEntityIds.includes(ent.id)
      );
      if (pendingTr) {
        this.advanceTreatyNegotiation(state, pol, pendingTr, 'UNRELATED', false);
        continue;
      }

      // Utility 2: If Hunter world post-First-Gate and no international gate treaty yet -> propose Gate Governance!
      if (
        state.character.world === 'hunter' &&
        state.world.firstGateOpened &&
        ent.id === 'ent_hunter_east_asia_fed' &&
        pol.internationalGatePolicies.length === 0 &&
        rng.chance(0.45)
      ) {
        const res = this.executeDiplomaticAction(state, {
          actionType: 'PROPOSE_GATE_COOPERATION',
          fromEntityId: ent.id,
          targetEntityId: 'ent_hunter_intl_gate_council',
          asAutonomousEntity: true
        });
        if (res.success) highlights.push(res.message);
        continue;
      }

      // Utility 3: Check relations for either cooperative trade pact OR causal dispute
      const myEdges = pol.relations.filter((r) => r.fromEntityId === ent.id);
      const partnerEdge = myEdges.find(
        (e) =>
          pol.entities[e.toEntityId]?.status === 'ACTIVE' &&
          e.trust >= 28 &&
          !e.statusTags.includes('TREATY_SIGNATORY') &&
          !e.statusTags.includes('AT_WAR')
      );
      if (partnerEdge && rng.chance(0.32)) {
        const res = this.executeDiplomaticAction(state, {
          actionType: ent.strategicDirection === 'RESEARCH' ? 'PROPOSE_KNOWLEDGE_EXCHANGE' : 'PROPOSE_TRADE_AGREEMENT',
          fromEntityId: ent.id,
          targetEntityId: partnerEdge.toEntityId,
          asAutonomousEntity: true
        });
        if (res.success) highlights.push(res.message);
        continue;
      }

      // Utility 4: Causal dispute ONLY when tension & grievance/claims are genuinely high (never random war!)
      const activeConflictsCount = pol.conflicts.filter((c) => c.status !== 'SETTLED').length;
      if (activeConflictsCount < 2 && rng.chance(0.16)) {
        const tenseEdge = myEdges.find(
          (e) =>
            pol.entities[e.toEntityId]?.status === 'ACTIVE' &&
            pol.entities[e.toEntityId]?.entityType === 'SOVEREIGN_STATE' &&
            e.tension >= 44 &&
            e.historicalGrievance >= 20 &&
            !e.statusTags.includes('AT_WAR')
        );
        if (tenseEdge) {
          const targetEnt = pol.entities[tenseEdge.toEntityId]!;
          const disputedRegion =
            ent.claimedRegionIds.find((r) => targetEnt.controlledRegionIds.includes(r)) ||
            targetEnt.controlledRegionIds[0] ||
            ent.controlledRegionIds[0] ||
            Object.keys(pol.regions)[0]!;
          const regName = state.world.regions?.find((r) => r.id === disputedRegion)?.name || disputedRegion;
          const conf = this.openConflictWithOrigin(state, pol, {
            entityAId: ent.id,
            entityBId: targetEnt.id,
            titleThai: `ข้อพิพาทเขตแดนและทรัพยากรบริเวณ${regName}`,
            originEventId: `origin_tension_${ent.id}_${targetEnt.id}_${state.tick}`,
            originReasonThai: `ความตึงเครียดสะสม (${tenseEdge.tension}) และข้อเรียกร้องสิทธิทรัพยากรเหนือ${regName}`,
            disputedIssues: [`สิทธิ์ควบคุมทรัพยากร${regName}`, 'เงื่อนไขภาษีการค้าชายแดน'],
            affectedRegionIds: [disputedRegion]
          });
          if (conf) highlights.push(`เกิดข้อพิพาทใหม่: ${conf.titleThai}`);
        }
      }
    }
  }

  // =========================================================================
  // SECTION 35: MAIN STORY RECONSTRUCTION INTEGRATION
  // =========================================================================

  public static syncMainStoryWithPolitics(state: GameState): void {
    const pol = state.politics96;
    if (!pol) return;

    if (state.character.world === 'isekai') {
      // If Eldora & Valeria have an ACTIVE Peace/Non-Aggression/Trade Treaty -> unlock diplomatic Main Story branch!
      const eldoraValeriaPeace = pol.treaties.some(
        (t) =>
          t.status === 'ACTIVE' &&
          (t.treatyType === 'PEACE_TREATY' ||
            t.treatyType === 'NON_AGGRESSION_PACT' ||
            t.treatyType === 'TRADE_TREATY') &&
          t.participantEntityIds.includes('ent_isekai_eldora') &&
          t.participantEntityIds.includes('ent_isekai_valeria')
      );
      if (eldoraValeriaPeace) {
        state.storyFlags['p96_isekai_diplomatic_accord'] = true;
        state.storyFlags['ms_isekai_peace_diplomacy_active'] = true;
        if (state.storyMemory) {
          state.storyMemory.flags['p96_isekai_diplomatic_accord'] = true;
        }
      }
    } else {
      if (pol.internationalGatePolicies.length > 0) {
        state.storyFlags['p96_hunter_intl_gate_accord'] = true;
        if (state.storyMemory) {
          state.storyMemory.flags['p96_hunter_intl_gate_accord'] = true;
        }
      }
    }
  }

  // =========================================================================
  // SECTION 36 & 37: HISTORICAL RECORDS, VERIFIED NEWS & KNOWLEDGE SCOPING
  // =========================================================================

  public static pushHistoricalRecord(
    state: GameState,
    pol: Phase96PoliticsState,
    input: Omit<Phase96HistoricalRecord, 'recordId' | 'worldMonth' | 'ageYears' | 'knownByEntityIds'>
  ): Phase96HistoricalRecord {
    const rec: Phase96HistoricalRecord = {
      ...input,
      recordId: this.nextId(pol, 'p96hist', state.tick),
      worldMonth: state.tick,
      ageYears: Math.floor(state.character.ageMonths / 12),
      knownByEntityIds:
        input.visibility === 'PUBLIC' ? Object.keys(pol.entities) : [...input.participatingEntityIds]
    };
    pol.historicalRecords.unshift(rec);
    if (pol.historicalRecords.length > 120) {
      pol.historicalRecords.length = 120;
    }

    // Create verified news record tied directly to this real historical record (never fabricated news!)
    const news: VerifiedWorldNewsRecord = {
      newsId: this.nextId(pol, 'vnews', state.tick),
      worldMonth: state.tick,
      infoType:
        input.visibility === 'SECRET'
          ? 'PERSONAL_REPORT'
          : input.eventType === 'TREATY_SIGNED' || input.eventType === 'LEADERSHIP_CHANGE'
          ? 'OFFICIAL_ANNOUNCEMENT'
          : 'CONFIRMED_NEWS',
      headlineThai: input.titleThai,
      detailThai: input.summaryThai,
      sourceRecordId: rec.recordId,
      regionId: input.affectedRegionIds[0],
      visibility: input.visibility
    };
    pol.verifiedNews.unshift(news);
    if (pol.verifiedNews.length > 80) {
      pol.verifiedNews.length = 80;
    }

    // Mirror major PUBLIC historical records into WorldSimulationEngine historicalEvents for unified World History
    if (input.visibility === 'PUBLIC' && input.significance >= 4) {
      WorldSimulationEngine.recordHistoricalEvent(state.world, {
        id: rec.recordId,
        eventId: `p96_${input.eventType.toLowerCase()}`,
        worldMonth: state.tick,
        year: rec.ageYears,
        location: state.world.regions?.find((r) => r.id === input.affectedRegionIds[0])?.name || state.world.primaryCityName,
        actors: input.participatingEntityIds.map((id) => pol.entities[id]?.nameTh || id),
        title: input.titleThai,
        summary: input.summaryThai,
        worldEffects: [input.afterStateThai],
        category: input.eventType === 'WAR_CONCLUDED' || input.eventType === 'CONFLICT_STARTED' ? 'war' : 'kingdom'
      });
    }

    return rec;
  }

  public static getVisibleHistoricalRecords(state: GameState): Phase96HistoricalRecord[] {
    const pol = this.ensurePhase96State(state);
    const role = this.getPlayerPoliticalStatus(state);
    return pol.historicalRecords.filter((r) => {
      if (r.visibility === 'PUBLIC') return true;
      if (r.visibility === 'DIPLOMATIC') return role.canViewDiplomaticIntel || r.playerContribution === 'DIRECT_CAUSE';
      return role.canViewSecretIntel || r.playerContribution === 'DIRECT_CAUSE';
    });
  }

  public static getVisibleVerifiedNews(state: GameState): VerifiedWorldNewsRecord[] {
    const pol = this.ensurePhase96State(state);
    const role = this.getPlayerPoliticalStatus(state);
    return pol.verifiedNews.filter((n) => {
      if (n.visibility === 'PUBLIC') return true;
      if (n.visibility === 'DIPLOMATIC') return role.canViewDiplomaticIntel;
      return role.canViewSecretIntel;
    });
  }

  public static getVisibleTreaties(state: GameState): TreatyRecord[] {
    const pol = this.ensurePhase96State(state);
    const role = this.getPlayerPoliticalStatus(state);
    return pol.treaties.filter((t) => {
      if (t.visibility === 'PUBLIC') return true;
      if (t.visibility === 'DIPLOMATIC') return role.canViewDiplomaticIntel || t.authorizedSignatories.includes('player');
      return role.canViewSecretIntel || t.authorizedSignatories.includes('player');
    });
  }

  // =========================================================================
  // SECTION 48 INVARIANT AUDITOR
  // =========================================================================

  public static validatePoliticsInvariants(state: GameState): PoliticsInvariantAuditResult {
    const violations: string[] = [];
    const pol = state.politics96;
    if (!pol) return { valid: false, violations: ['Missing politics96 state'] };

    // 1. Hunter Pre-First-Gate strict isolation
    if (state.character.world === 'hunter' && !state.world.firstGateOpened) {
      for (const ent of Object.values(pol.entities)) {
        if (ent.requiresPostFirstGate && ent.status !== 'INACTIVE_PRE_GATE') {
          violations.push(`Pre-First-Gate leak: ${ent.id} is ${ent.status}`);
        }
      }
      if (pol.internationalGatePolicies.length > 0) {
        violations.push('Pre-First-Gate leak: internationalGatePolicies populated before First Gate');
      }
      if (pol.globalCrises.some((c) => c.requiresPostFirstGate)) {
        violations.push('Pre-First-Gate leak: Gate crisis active before First Gate');
      }
    }

    // 2. Every ACTIVE entity must have a valid living NPC leader (if living NPCs exist)
    const hasLivingNpcs = state.npcs.some((n) => n.alive);
    if (hasLivingNpcs) {
      for (const ent of Object.values(pol.entities)) {
        if (ent.status === 'INACTIVE_PRE_GATE') continue;
        if (!ent.leaderNpcId) {
          violations.push(`Active entity ${ent.id} has null leaderNpcId`);
        } else {
          const npc = state.npcs.find((n) => n.id === ent.leaderNpcId);
          if (!npc || !npc.alive) {
            violations.push(`Active entity ${ent.id} led by dead/missing NPC ${ent.leaderNpcId}`);
          }
        }
        if (!Number.isFinite(ent.reserveTreasury) || ent.reserveTreasury < 0) {
          violations.push(`Negative/NaN treasury on ${ent.id}: ${ent.reserveTreasury}`);
        }
      }
    }

    // 3. Unique IDs for treaties, conflicts, wars
    const trIds = new Set<string>();
    for (const t of pol.treaties) {
      if (trIds.has(t.treatyId)) violations.push(`Duplicate treatyId: ${t.treatyId}`);
      trIds.add(t.treatyId);
    }
    const cIds = new Set<string>();
    for (const c of pol.conflicts) {
      if (cIds.has(c.conflictId)) violations.push(`Duplicate conflictId: ${c.conflictId}`);
      cIds.add(c.conflictId);
      if (c.originEventIds.length === 0) violations.push(`Conflict ${c.conflictId} missing originEventIds`);
    }
    const wIds = new Set<string>();
    for (const w of pol.wars) {
      if (wIds.has(w.warId)) violations.push(`Duplicate warId: ${w.warId}`);
      wIds.add(w.warId);
    }

    // 4. Every region references valid entities & non-negative population
    for (const reg of state.world.regions || []) {
      if (!Number.isFinite(reg.population) || reg.population < 0) {
        violations.push(`Invalid region population on ${reg.id}: ${reg.population}`);
      }
      const rt = pol.regions[reg.id];
      if (!rt) {
        violations.push(`Missing territorial state for region ${reg.id}`);
      } else if (!pol.entities[rt.actualControlEntityId] || !pol.entities[rt.legalOwnerEntityId]) {
        violations.push(`Invalid entity owner reference on region ${reg.id}`);
      }
    }

    return { valid: violations.length === 0, violations };
  }
}
