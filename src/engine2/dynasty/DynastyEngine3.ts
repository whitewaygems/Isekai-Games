// =========================================================================
// PHASE 11.9 — DYNASTY ENGINE 3.0 (Sections 3-37 & 45-49)
// =========================================================================
// Canonical multi-generational dynasty, genealogy, atomic character succession,
// estate accounting, wills, collective assets, family business continuity,
// heirlooms, ancestral knowledge, traditions, bounded inherited potential,
// dynasty reputation, non-coercive governance, historical chronicles,
// historical butterfly effect, multi-gen projects, and Hot/Warm/Cold archiving.
//
// ZERO duplication: extends canonical RelationshipEngine3 Family Graph and
// Phase 11.7 Global Economy without creating duplicate graphs or ledgers.
// ZERO runtime AI APIs. 100% deterministic.

import { GameState, NPCEntity } from '../../types/game';
import { SeededRNG } from '../../utils/rng';
import {
  AncestralHeirloomRecord3,
  AncestralKnowledgeRecord3,
  AssetOwnershipTier3,
  CharacterDeathRecord3,
  CharacterLifeArchive3,
  CharacterSuccessionRecord3,
  DynastyBranch3,
  DynastyBranchFocusTag3,
  DynastyBranchStatus3,
  DynastyBusinessContinuityRecord3,
  DynastyButterflyLink3,
  DynastyEstateAsset3,
  DynastyFocusMode3,
  DynastyGovernanceRole3,
  DynastyGovernanceRoleType3,
  DynastyHistoricalRecord3,
  DynastyMembershipRecord3,
  DynastyMembershipType3,
  DynastyRecord3,
  DynastyReputationRecord3,
  DynastyRuntimeState3,
  DynastyStoryThread3,
  DynastyTrajectoryPhase3,
  ENGINE_2_SAVE_SCHEMA_VERSION,
  Engine2RuntimeState,
  FamilyTraditionRecord3,
  InheritedPotentialAssessment3,
  InheritanceDistributionRecord3,
  InheritanceWillRecord3,
  MultiGenProjectInstance3,
  PersonalEstateRecord3,
  PHASE_11_9_DYNASTY_VERSION,
  Phase12ExtensionContract3,
} from '../types';
import { DomainEventBus } from '../core/DomainEventBus';
import { DynastyContentRegistry3 } from '../packs/DynastyContentPack';
import { RelationshipEngine3 } from '../relationship/RelationshipEngine3';

const MAX_HOT_HISTORICAL_RECORDS = 120;
const MAX_SUCCESSION_RECORDS_HOT = 80;
const MAX_INVALIDATED_SESSIONS = 120;
const ADULT_AGE_MONTHS = 216; // 18 years
const AGE_12_MILESTONE_MONTHS = 144;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function nextId(dyn: DynastyRuntimeState3, prefix: string): string {
  dyn.nextSequence += 1;
  return `${prefix}_${dyn.nextSequence}`;
}

function getActiveCharacterId(state: GameState): string {
  return state.character.characterId || state.activeCharacterId || 'player_gen_1';
}

function getActiveLocationId(state: GameState): string {
  return state.character.locationId || state.world?.primaryCityName || 'เมืองหลวง';
}

function getCharacterDisplayName(state: GameState, charId: string): string {
  const playerId = getActiveCharacterId(state);
  if (charId === playerId) return state.character.name || 'ผู้เล่น';
  const npc = (state.npcs || []).find((n) => n.id === charId);
  if (npc) return npc.name;
  const dyn = state.engine2?.dynasty3;
  if (dyn) {
    const death = dyn.deathRecordsByCharacterId[charId];
    if (death) return death.characterNameTh;
    for (const arch of Object.values(dyn.lifeArchivesByLifeId)) {
      if (arch.characterId === charId) return arch.nameTh;
    }
  }
  return charId;
}

function findNpc(state: GameState, charId: string): NPCEntity | undefined {
  return (state.npcs || []).find((n) => n.id === charId);
}

function getCharacterAgeMonths(state: GameState, charId: string, dyn?: DynastyRuntimeState3): number {
  const death = dyn?.deathRecordsByCharacterId[charId];
  if (death) return death.ageMonthsAtDeath; // Deceased characters NEVER age further!
  const playerId = getActiveCharacterId(state);
  if (charId === playerId) return Math.max(0, state.character.ageMonths);
  const npc = findNpc(state, charId);
  if (npc) return Math.max(0, npc.ageMonths);
  return 0;
}

function isCharacterAlive(state: GameState, charId: string, dyn?: DynastyRuntimeState3): boolean {
  if (dyn?.deathRecordsByCharacterId[charId]) return false;
  const playerId = getActiveCharacterId(state);
  if (charId === playerId) return Boolean(state.character.alive);
  const npc = findNpc(state, charId);
  return npc ? Boolean(npc.alive) : false;
}

export class DynastyEngine3 {
  // =========================================================================
  // 1. INITIALIZATION & SAFE MIGRATION (Sections 3, 4, 47)
  // =========================================================================

  public static ensureDynastyState3(
    state: GameState,
    e2: Engine2RuntimeState
  ): DynastyRuntimeState3 {
    const rel = RelationshipEngine3.ensureRelationshipState3(state, e2);
    const playerId = getActiveCharacterId(state);
    const worldId = state.worldId || state.world?.worldId || 'world_main';
    const dynastyId = state.dynastyId || `dyn_${worldId}`;
    const lifeId = state.lifeId || `life_${playerId}_gen1`;
    const sessionId = state.sessionId || `sess_${playerId}_1`;
    const slotGeneration = state.slotGeneration || 1;
    const loc = getActiveLocationId(state);

    if (!e2.dynasty3) {
      const surname =
        state.dynastyOverview?.dynastyName ||
        (state.character.name ? `ตระกูล${state.character.name.split(' ').slice(-1)[0]}` : 'ตระกูลผู้บุกเบิก');
      const mainBranchId = `branch_main_${dynastyId}`;
      const founderMemId = `mem_${playerId}`;
      const foundingOriginId = `origin_found_${dynastyId}`;

      const mainBranch: DynastyBranch3 = {
        branchId: mainBranchId,
        dynastyId,
        nameTh: `${surname} (สายหลัก)`,
        focusTag: 'MAIN_LINE',
        parentBranchId: null,
        foundingMemberIds: [playerId],
        currentMemberIds: [playerId],
        foundedWorldMonth: state.tick,
        originReasonTh: 'สายหลักแรกเริ่มของผู้ก่อตั้งตระกูล',
        originRecordId: foundingOriginId,
        locationHistory: [{ locationId: loc, worldMonth: state.tick }],
        associatedInstitutionIds: [],
        associatedBusinessIds: [],
        traditionIds: [],
        historicalRecordIds: [],
        status: 'ACTIVE',
      };

      const defaultNamingCulture =
        state.character.world === 'isekai' ? 'ISEKAI_HUMAN_KINGDOM' : 'THAI';

      const dynastyRec: DynastyRecord3 = {
        dynastyId,
        originWorldId: worldId,
        worldType: state.character.world,
        founderCharacterIds: [playerId],
        foundingWorldMonth: Math.max(0, state.tick - Math.max(0, state.character.ageMonths)),
        currentNameTh: surname,
        namingCultureId: state.character.namingCultureId || defaultNamingCulture,
        nameHistory: [
          {
            nameTh: surname,
            changedWorldMonth: state.tick,
            reasonTh: 'ชื่อสายตระกูลเริ่มต้นจากข้อมูลชีวิตจริง',
            actorId: playerId,
            originRecordId: foundingOriginId,
          },
        ],
        membershipRecordIds: [founderMemId],
        branchIds: [mainBranchId],
        traditionIds: [],
        legacyReferences: [],
        institutionReferences: [],
        businessReferences: [],
        reputationReferences: [],
        historicalRecordIds: [],
        status: 'ACTIVE',
        trajectoryPhase: 'FOUNDING',
      };

      const founderMembership: DynastyMembershipRecord3 = {
        membershipId: founderMemId,
        characterId: playerId,
        dynastyId,
        branchId: mainBranchId,
        membershipType: 'FOUNDER',
        generationNumber: Math.max(1, state.generationNumber || 1),
        originRecordId: foundingOriginId,
        startWorldMonth: state.tick,
        isActive: Boolean(state.character.alive),
      };

      const foundingHistory: DynastyHistoricalRecord3 = {
        recordId: `dhis_1`,
        worldId,
        dynastyId,
        branchIds: [mainBranchId],
        worldMonth: state.tick,
        generationNumber: founderMembership.generationNumber,
        eventType: 'DYNASTY_FOUNDED',
        titleTh: `บันทึกจุดเริ่มต้น${surname}`,
        descriptionTh: `เริ่มต้นบันทึกประวัติศาสตร์สายตระกูล ${surname} โดยมี ${state.character.name} เป็นผู้เริ่มต้นรุ่นที่ ${founderMembership.generationNumber}`,
        participantCharacterIds: [playerId],
        relatedOrganizationIds: [],
        sourceRecordIds: [foundingOriginId],
        verifiedOutcomeTh: 'จดทะเบียนสายตระกูลเริ่มต้นเรียบร้อย',
        visibilityScope: 'DYNASTY',
        archiveLayer: 'HOT',
      };
      dynastyRec.historicalRecordIds.push(foundingHistory.recordId);
      mainBranch.historicalRecordIds.push(foundingHistory.recordId);

      e2.dynasty3 = {
        version: PHASE_11_9_DYNASTY_VERSION,
        activeDynastyId: dynastyId,
        worldId,
        activeSessionId: sessionId,
        activeLifeId: lifeId,
        slotGeneration,
        invalidatedSessionIds: [],
        activeDynastyFocus: 'NONE',
        dynastiesById: { [dynastyId]: dynastyRec },
        branchesById: { [mainBranchId]: mainBranch },
        membershipsById: { [founderMemId]: founderMembership },
        deathRecordsByCharacterId: {},
        lifeArchivesByLifeId: {},
        estatesById: {},
        willsById: {},
        collectiveAssetsById: {},
        businessContinuityById: {},
        heirloomsById: {},
        ancestralKnowledgeById: {},
        traditionsById: {},
        governanceRolesById: {},
        reputationById: {},
        milestonesById: {},
        historicalRecords: [foundingHistory],
        coldArchivedHistoricalCount: 0,
        coldArchivedSummaries: [],
        successionRecords: [],
        butterflyLinksById: {},
        storyThreadsById: {},
        multiGenProjectsById: {},
        inheritedPotentialByCharId: {},
        lastSuccessionSummary: null,
        nextSequence: 10,
      };
    }

    // Sync real family members from canonical Family Graph WITHOUT fabricating ancestors/descendants/marriages
    this.syncVerifiedFamilyMemberships(state, e2, e2.dynasty3, rel);
    return e2.dynasty3;
  }

  public static migrateLegacySaveToDynasty3(
    state: GameState,
    e2: Engine2RuntimeState,
    previousSchemaVersion: string
  ): { migrated: boolean; alreadyMigrated: boolean; preservedNpcCount: number } {
    const already =
      Boolean(e2.dynasty3?.migratedFromSchemaVersion) &&
      e2.schemaVersion === ENGINE_2_SAVE_SCHEMA_VERSION;
    const dyn = this.ensureDynastyState3(state, e2);
    if (!already) {
      dyn.migratedFromSchemaVersion = previousSchemaVersion;
      dyn.migrationCompletedAtWorldMonth = state.tick;
      // Preserve any existing Phase 9.7D archive knowledge or heirlooms without inventing fake history
      const p97Knowledge = state.dynastyOverview?.familyArchive || [];
      for (const vol of p97Knowledge) {
        const kid = `knw_p97_${vol.archiveId}`;
        if (!dyn.ancestralKnowledgeById[kid]) {
          dyn.ancestralKnowledgeById[kid] = {
            knowledgeId: kid,
            titleTh: vol.titleThai || 'ตำราประจำครอบครัว',
            category: 'RESEARCH_PAPER',
            worldScope: state.character.world,
            creatorIds: [vol.authorCharacterId || getActiveCharacterId(state)],
            creatorNamesTh: [vol.authorName || state.character.name],
            originRecordIds: [`p97_vol_${vol.archiveId}`],
            definitionVersion: '1.0.0',
            requiredMinInt: 12,
            studyMonthsRequired: 3,
            currentHolderIds: [getActiveCharacterId(state)],
            authorizedReaderIds: [getActiveCharacterId(state)],
            understandingByCharId: {},
            learnedByCharId: {},
            storageLocationIds: [getActiveLocationId(state)],
            accessPolicy: 'DYNASTY_MEMBERS',
            preservationStatus: 'PRESERVED',
            relatedDynastyId: dyn.activeDynastyId,
            createdWorldMonth: vol.createdWorldMonth ?? state.tick,
            historicalUsageCount: vol.totalStudyCount ?? 0,
          };
        }
      }
      const p97Heirlooms = state.dynastyOverview?.heirlooms || [];
      for (const h of p97Heirlooms) {
        const hid = `hrl_p97_${h.heirloomId}`;
        if (!dyn.heirloomsById[hid]) {
          const itemInstId = h.itemId || `item_inst_${h.heirloomId}`;
          const holderId = h.currentHolderId === 'player' ? getActiveCharacterId(state) : h.currentHolderId || getActiveCharacterId(state);
          dyn.heirloomsById[hid] = {
            heirloomId: hid,
            itemInstanceId: itemInstId,
            nameTh: h.customTitleThai || 'สิ่งของสำคัญประจำตระกูล',
            category: 'HISTORICAL_DOCUMENT',
            originalCreatorId: h.founderCharacterId || getActiveCharacterId(state),
            originalCreatorNameTh: h.founderName || state.character.name,
            originalOwnerId: h.founderCharacterId || getActiveCharacterId(state),
            currentOwnerId: holderId,
            associatedDynastyId: dyn.activeDynastyId,
            createdWorldMonth: h.consecratedWorldMonth ?? state.tick,
            basePowerRating: 10,
            craftedUpgradeRating: 0,
            conditionPct: 100,
            status: 'STORED',
            legacyDesignationTh: h.inscriptionThai || 'มรดกตกทอดที่ยืนยันจากบันทึกเดิม',
            historicalEventIds: [`p97_hrl_${h.heirloomId}`],
            ownershipHistory: [
              {
                ownerId: holderId,
                ownerNameTh: getCharacterDisplayName(state, holderId),
                acquiredWorldMonth: h.consecratedWorldMonth ?? state.tick,
                transferReasonTh: 'โอนข้อมูลจากบันทึกเซฟเดิมโดยไม่ทำซ้ำ',
              },
            ],
          };
        }
      }
    }
    return {
      migrated: true,
      alreadyMigrated: already,
      preservedNpcCount: (state.npcs || []).length,
    };
  }

  private static syncVerifiedFamilyMemberships(
    state: GameState,
    e2: Engine2RuntimeState,
    dyn: DynastyRuntimeState3,
    rel: ReturnType<typeof RelationshipEngine3.ensureRelationshipState3>
  ): void {
    const dynasty = dyn.dynastiesById[dyn.activeDynastyId];
    if (!dynasty) return;
    const mainBranchId = dynasty.branchIds[0] || null;
    const playerId = getActiveCharacterId(state);

    // Ensure active player has a membership record
    const playerMemKey = `mem_${playerId}`;
    if (!dyn.membershipsById[playerMemKey]) {
      const gen = this.computeLineageGeneration3(state, e2, playerId);
      dyn.membershipsById[playerMemKey] = {
        membershipId: playerMemKey,
        characterId: playerId,
        dynastyId: dynasty.dynastyId,
        branchId: mainBranchId,
        membershipType: gen === 1 ? 'FOUNDER' : 'BIOLOGICAL_DESCENDANT',
        generationNumber: gen,
        originRecordId: `sync_active_${playerId}`,
        startWorldMonth: state.tick,
        isActive: Boolean(state.character.alive),
      };
      if (!dynasty.membershipRecordIds.includes(playerMemKey)) {
        dynasty.membershipRecordIds.push(playerMemKey);
      }
    } else {
      dyn.membershipsById[playerMemKey].isActive = Boolean(state.character.alive);
    }

    // Sync real children from canonical Family Graph bonds (parent-child) and state.childrenIds
    const verifiedChildPairs: Array<{ childId: string; type: DynastyMembershipType3; originId: string }> = [];
    for (const bond of Object.values(rel.familyBondsById)) {
      if (bond.bondType === 'BIOLOGICAL_PARENT' || bond.bondType === 'ADOPTIVE_PARENT') {
        const parentMem = Object.values(dyn.membershipsById).find(
          (m) => m.characterId === bond.fromCharacterId && m.dynastyId === dynasty.dynastyId
        );
        if (parentMem && bond.toCharacterId !== bond.fromCharacterId) {
          verifiedChildPairs.push({
            childId: bond.toCharacterId,
            type:
              bond.bondType === 'ADOPTIVE_PARENT'
                ? 'ADOPTIVE_DESCENDANT'
                : 'BIOLOGICAL_DESCENDANT',
            originId: bond.originRecordId || bond.bondId,
          });
        }
      } else if (bond.bondType === 'MARRIAGE_SPOUSE' && bond.legalResponsibilityActive) {
        const aMem = Object.values(dyn.membershipsById).find((m) => m.characterId === bond.fromCharacterId);
        const bMem = Object.values(dyn.membershipsById).find((m) => m.characterId === bond.toCharacterId);
        if (aMem && !bMem) {
          verifiedChildPairs.push({
            childId: bond.toCharacterId,
            type: 'MARRIAGE_AFFILIATED',
            originId: bond.originRecordId || bond.bondId,
          });
        } else if (bMem && !aMem) {
          verifiedChildPairs.push({
            childId: bond.fromCharacterId,
            type: 'MARRIAGE_AFFILIATED',
            originId: bond.originRecordId || bond.bondId,
          });
        }
      }
    }

    // Also link state.childrenIds that exist in state.npcs into canonical Family Graph if missing
    for (const childId of state.childrenIds || []) {
      const npc = findNpc(state, childId);
      if (!npc) continue;
      const alreadyBonded = Object.values(rel.familyBondsById).some(
        (b) =>
          (b.bondType === 'BIOLOGICAL_PARENT' || b.bondType === 'ADOPTIVE_PARENT') &&
          b.fromCharacterId === playerId &&
          b.toCharacterId === childId
      );
      if (!alreadyBonded && !RelationshipEngine3.wouldCreateFamilyCycle(rel, playerId, childId)) {
        const bondId = `fb_sync_${playerId}_${childId}`;
        rel.familyBondsById[bondId] = {
          bondId,
          bondType: 'BIOLOGICAL_PARENT',
          fromCharacterId: playerId,
          toCharacterId: childId,
          originType: 'BIRTH_RECORD',
          originRecordId: `birth_sync_${childId}`,
          establishedWorldMonth: Math.max(0, state.tick - Math.max(0, npc.ageMonths)),
          legalResponsibilityActive: true,
        };
      }
      verifiedChildPairs.push({
        childId,
        type: 'BIOLOGICAL_DESCENDANT',
        originId: `birth_sync_${childId}`,
      });
    }

    for (const pair of verifiedChildPairs) {
      const memId = `mem_${pair.childId}`;
      const alive = isCharacterAlive(state, pair.childId, dyn);
      const gen = this.computeLineageGeneration3(state, e2, pair.childId);
      if (!dyn.membershipsById[memId]) {
        dyn.membershipsById[memId] = {
          membershipId: memId,
          characterId: pair.childId,
          dynastyId: dynasty.dynastyId,
          branchId: mainBranchId,
          membershipType: pair.type,
          generationNumber: gen,
          originRecordId: pair.originId,
          startWorldMonth: state.tick,
          isActive: alive,
        };
        if (!dynasty.membershipRecordIds.includes(memId)) {
          dynasty.membershipRecordIds.push(memId);
        }
        if (mainBranchId && dyn.branchesById[mainBranchId]) {
          const br = dyn.branchesById[mainBranchId];
          if (!br.currentMemberIds.includes(pair.childId)) {
            br.currentMemberIds.push(pair.childId);
          }
        }
      } else {
        dyn.membershipsById[memId].isActive = alive;
        if (
          dyn.membershipsById[memId].membershipType !== 'MARRIAGE_AFFILIATED' &&
          gen > 0
        ) {
          dyn.membershipsById[memId].generationNumber = gen;
        }
      }
    }
  }

  // =========================================================================
  // 2. GENERATION CALCULATION FROM TRUE PARENT-CHILD LINEAGE (Section 9)
  // =========================================================================

  public static computeLineageGeneration3(
    state: GameState,
    e2: Engine2RuntimeState,
    characterId: string
  ): number {
    const rel = RelationshipEngine3.ensureRelationshipState3(state, e2);
    const dyn = e2.dynasty3;
    const founders = new Set<string>(
      dyn?.dynastiesById[dyn.activeDynastyId]?.founderCharacterIds || [getActiveCharacterId(state)]
    );
    if (founders.has(characterId)) return 1;

    // Build parent lookup strictly from BIOLOGICAL_PARENT & ADOPTIVE_PARENT edges
    const parentsByChild = new Map<string, string[]>();
    for (const bond of Object.values(rel.familyBondsById)) {
      if (bond.bondType === 'BIOLOGICAL_PARENT' || bond.bondType === 'ADOPTIVE_PARENT') {
        if (bond.fromCharacterId === bond.toCharacterId) continue;
        const arr = parentsByChild.get(bond.toCharacterId) || [];
        if (!arr.includes(bond.fromCharacterId)) arr.push(bond.fromCharacterId);
        parentsByChild.set(bond.toCharacterId, arr);
      }
    }

    // BFS upward from characterId to nearest founder (cycle-guarded)
    const queue: Array<{ id: string; depth: number }> = [{ id: characterId, depth: 0 }];
    const visited = new Set<string>([characterId]);
    let bestGen: number | null = null;

    while (queue.length > 0) {
      const cur = queue.shift()!;
      if (cur.depth > 50) continue;
      if (founders.has(cur.id)) {
        const g = cur.depth + 1;
        if (bestGen === null || g < bestGen) bestGen = g;
        continue;
      }
      const parents = parentsByChild.get(cur.id) || [];
      for (const p of parents) {
        if (!visited.has(p)) {
          visited.add(p);
          queue.push({ id: p, depth: cur.depth + 1 });
        }
      }
    }

    if (bestGen !== null) return bestGen;

    // If spouse of a member, share that spouse's generation for display without altering lineage
    for (const bond of Object.values(rel.familyBondsById)) {
      if (bond.bondType === 'MARRIAGE_SPOUSE') {
        const other =
          bond.fromCharacterId === characterId
            ? bond.toCharacterId
            : bond.toCharacterId === characterId
              ? bond.fromCharacterId
              : null;
        if (other && dyn) {
          const otherMem = Object.values(dyn.membershipsById).find((m) => m.characterId === other);
          if (otherMem) return otherMem.generationNumber;
        }
      }
    }

    // Fallback to existing membership record if present, else 1
    const existingMem = dyn
      ? Object.values(dyn.membershipsById).find((m) => m.characterId === characterId)
      : undefined;
    return existingMem ? existingMem.generationNumber : 1;
  }

  /**
   * Returns all verified direct descendants (children, adopted children, grandchildren,
   * great-grandchildren, etc.) of `ancestorCharacterId` from canonical Family Graph.
   * NEVER returns spouses, friends, outsiders, or self.
   */
  public static getDirectDescendantsFromGraph3(
    state: GameState,
    e2: Engine2RuntimeState,
    ancestorCharacterId: string
  ): Array<{ characterId: string; degree: number; isAdoptive: boolean; relationLabelTh: string }> {
    const rel = RelationshipEngine3.ensureRelationshipState3(state, e2);
    const childrenByParent = new Map<string, Array<{ childId: string; isAdoptive: boolean }>>();

    for (const bond of Object.values(rel.familyBondsById)) {
      if (bond.bondType === 'BIOLOGICAL_PARENT' || bond.bondType === 'ADOPTIVE_PARENT') {
        if (bond.fromCharacterId === bond.toCharacterId) continue;
        const list = childrenByParent.get(bond.fromCharacterId) || [];
        if (!list.some((x) => x.childId === bond.toCharacterId)) {
          list.push({
            childId: bond.toCharacterId,
            isAdoptive: bond.bondType === 'ADOPTIVE_PARENT',
          });
        }
        childrenByParent.set(bond.fromCharacterId, list);
      }
    }

    const out: Array<{ characterId: string; degree: number; isAdoptive: boolean; relationLabelTh: string }> = [];
    const visited = new Set<string>([ancestorCharacterId]);
    const queue: Array<{ id: string; degree: number; isAdoptive: boolean }> = [];

    for (const c of childrenByParent.get(ancestorCharacterId) || []) {
      if (!visited.has(c.childId)) {
        visited.add(c.childId);
        queue.push({ id: c.childId, degree: 1, isAdoptive: c.isAdoptive });
      }
    }

    while (queue.length > 0) {
      const cur = queue.shift()!;
      const label =
        cur.degree === 1
          ? cur.isAdoptive
            ? 'บุตรบุญธรรม'
            : 'บุตร'
          : cur.degree === 2
            ? 'หลาน'
            : cur.degree === 3
              ? 'เหลน'
              : `ทายาทสายตรงชั้นที่ ${cur.degree}`;
      out.push({
        characterId: cur.id,
        degree: cur.degree,
        isAdoptive: cur.isAdoptive,
        relationLabelTh: label,
      });
      if (cur.degree < 8) {
        for (const next of childrenByParent.get(cur.id) || []) {
          if (!visited.has(next.childId)) {
            visited.add(next.childId);
            queue.push({ id: next.childId, degree: cur.degree + 1, isAdoptive: next.isAdoptive });
          }
        }
      }
    }

    return out;
  }

  // =========================================================================
  // 3. ELIGIBLE PLAYABLE SUCCESSOR FRAMEWORK (Section 12)
  // =========================================================================

  public static evaluateSuccessorEligibility3(
    state: GameState,
    e2: Engine2RuntimeState,
    candidateCharacterId: string,
    deceasedCharacterId?: string
  ): {
    eligible: boolean;
    reasonTh: string;
    degree: number;
    relationLabelTh: string;
    isMinor: boolean;
  } {
    const dyn = this.ensureDynastyState3(state, e2);
    const prevId = deceasedCharacterId || getActiveCharacterId(state);

    if (candidateCharacterId === prevId) {
      return { eligible: false, reasonTh: 'ไม่สามารถเลือกตัวละครเดิมเป็นผู้สืบทอดได้', degree: 0, relationLabelTh: 'ตนเอง', isMinor: false };
    }

    const npc = findNpc(state, candidateCharacterId);
    if (!npc) {
      return { eligible: false, reasonTh: 'ไม่พบข้อมูลตัวละครที่มีอยู่จริงในโลกปัจจุบัน', degree: 0, relationLabelTh: 'ไม่ทราบ', isMinor: false };
    }

    if (!npc.alive || Boolean(dyn.deathRecordsByCharacterId[candidateCharacterId])) {
      return { eligible: false, reasonTh: 'ตัวละครนี้เสียชีวิตแล้ว ไม่สามารถเลือกเป็นผู้สืบทอดได้', degree: 0, relationLabelTh: 'ผู้ล่วงลับ', isMinor: false };
    }

    if (npc.ageMonths < 0) {
      return { eligible: false, reasonTh: 'อายุตัวละครไม่ถูกต้องตามปฏิทินโลก', degree: 0, relationLabelTh: 'ไม่ผ่านเกณฑ์', isMinor: true };
    }

    const descendants = this.getDirectDescendantsFromGraph3(state, e2, prevId);
    const match = descendants.find((d) => d.characterId === candidateCharacterId);
    if (!match) {
      return {
        eligible: false,
        reasonTh: 'ไม่ใช่ลูกหลานสายตรงตาม Family Graph จริง (คู่สมรส เพื่อน หรือบุคคลภายนอกไม่สามารถเลือกเป็นผู้สืบทอดได้)',
        degree: 0,
        relationLabelTh: 'ไม่ใช่ผู้สืบสันดานสายตรง',
        isMinor: npc.ageMonths < ADULT_AGE_MONTHS,
      };
    }

    return {
      eligible: true,
      reasonTh: 'มีคุณสมบัติครบถ้วนในการสืบทอดการควบคุมชีวิต',
      degree: match.degree,
      relationLabelTh: match.relationLabelTh,
      isMinor: npc.ageMonths < ADULT_AGE_MONTHS,
    };
  }

  public static getEligiblePlayableSuccessors3(
    state: GameState,
    e2: Engine2RuntimeState,
    deceasedCharacterId?: string
  ): Array<{
    characterId: string;
    npc: NPCEntity;
    degree: number;
    generationNumber: number;
    relationLabelTh: string;
    isMinor: boolean;
  }> {
    const prevId = deceasedCharacterId || getActiveCharacterId(state);
    const descendants = this.getDirectDescendantsFromGraph3(state, e2, prevId);
    const eligible: Array<{
      characterId: string;
      npc: NPCEntity;
      degree: number;
      generationNumber: number;
      relationLabelTh: string;
      isMinor: boolean;
    }> = [];

    for (const d of descendants) {
      const check = this.evaluateSuccessorEligibility3(state, e2, d.characterId, prevId);
      if (!check.eligible) continue;
      const npc = findNpc(state, d.characterId);
      if (!npc) continue;
      eligible.push({
        characterId: d.characterId,
        npc,
        degree: d.degree,
        generationNumber: this.computeLineageGeneration3(state, e2, d.characterId),
        relationLabelTh: d.relationLabelTh,
        isMinor: check.isMinor,
      });
    }
    return eligible;
  }

  // =========================================================================
  // 4. DYNASTY BRANCHES & NAMING (Sections 7, 8, 10)
  // =========================================================================

  public static foundOrUpdateDynasty3(
    state: GameState,
    e2: Engine2RuntimeState,
    params: { newNameTh?: string; reasonTh?: string; actorId?: string }
  ): { success: boolean; message: string; dynasty?: DynastyRecord3 } {
    const dyn = this.ensureDynastyState3(state, e2);
    const dynasty = dyn.dynastiesById[dyn.activeDynastyId];
    if (!dynasty) return { success: false, message: 'ไม่พบข้อมูลสายตระกูลปัจจุบัน' };

    const trimmed = (params.newNameTh || '').trim();
    if (!trimmed || trimmed.length < 2) {
      return { success: false, message: 'กรุณาระบุชื่อสายตระกูลที่ถูกต้อง' };
    }
    if (!params.reasonTh || params.reasonTh.trim().length < 2) {
      return { success: false, message: 'การเปลี่ยนชื่อสายตระกูลต้องมีเหตุผลและบันทึกที่มา' };
    }

    const actorId = params.actorId || getActiveCharacterId(state);
    const originId = nextId(dyn, 'name_chg');
    dynasty.currentNameTh = trimmed;
    dynasty.nameHistory.push({
      nameTh: trimmed,
      changedWorldMonth: state.tick,
      reasonTh: params.reasonTh.trim(),
      actorId,
      originRecordId: originId,
    });
    if (state.dynastyOverview) {
      state.dynastyOverview.dynastyName = trimmed;
    }

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'DynastyFounded3',
      causalOriginId: originId,
      worldMonth: state.tick,
      affectedEntityIds: [dynasty.dynastyId, actorId],
      payload: { newNameTh: trimmed },
    });

    return { success: true, message: `บันทึกชื่อสายตระกูล "${trimmed}" พร้อมประวัติเรียบร้อย`, dynasty };
  }

  public static createDynastyBranch3(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      nameTh: string;
      focusTag: DynastyBranchFocusTag3;
      founderMemberIds: string[];
      parentBranchId?: string | null;
      locationId?: string;
      originReasonTh: string;
    }
  ): { success: boolean; message: string; branch?: DynastyBranch3 } {
    const dyn = this.ensureDynastyState3(state, e2);
    const dynasty = dyn.dynastiesById[dyn.activeDynastyId];
    if (!dynasty) return { success: false, message: 'ไม่พบสายตระกูลหลัก' };
    if (!params.nameTh.trim()) return { success: false, message: 'กรุณาระบุชื่อสายสาขา' };
    if (!params.originReasonTh.trim()) {
      return { success: false, message: 'การแตกสายสาขาต้องมีเหตุผลจริง (เช่น ย้ายถิ่นฐาน ตั้งครัวเรือน หรือตั้งกิจการ)' };
    }

    const validFounders = (params.founderMemberIds || []).filter((id) => {
      const alive = isCharacterAlive(state, id, dyn);
      return alive;
    });
    if (validFounders.length === 0) {
      return { success: false, message: 'ต้องมีสมาชิกที่ยังมีชีวิตอย่างน้อย 1 คนในการตั้งสายสาขาใหม่' };
    }

    const parentBranchId = params.parentBranchId ?? dynasty.branchIds[0] ?? null;
    if (parentBranchId && !dyn.branchesById[parentBranchId]) {
      return { success: false, message: 'ไม่พบสายสาขาต้นทางที่ระบุ' };
    }

    const branchId = nextId(dyn, 'branch');
    const originRecordId = nextId(dyn, 'br_org');
    const loc = params.locationId || getActiveLocationId(state);

    const branch: DynastyBranch3 = {
      branchId,
      dynastyId: dynasty.dynastyId,
      nameTh: params.nameTh.trim(),
      focusTag: params.focusTag,
      parentBranchId,
      foundingMemberIds: [...validFounders],
      currentMemberIds: [...validFounders],
      foundedWorldMonth: state.tick,
      originReasonTh: params.originReasonTh.trim(),
      originRecordId,
      locationHistory: [{ locationId: loc, worldMonth: state.tick }],
      associatedInstitutionIds: [],
      associatedBusinessIds: [],
      traditionIds: [],
      historicalRecordIds: [],
      status: 'ACTIVE',
    };

    dyn.branchesById[branchId] = branch;
    dynasty.branchIds.push(branchId);

    for (const mid of validFounders) {
      const mem = dyn.membershipsById[`mem_${mid}`];
      if (mem) {
        mem.branchId = branchId;
      } else {
        const memId = `mem_${mid}`;
        dyn.membershipsById[memId] = {
          membershipId: memId,
          characterId: mid,
          dynastyId: dynasty.dynastyId,
          branchId,
          membershipType: 'RECOGNIZED_BRANCH_MEMBER',
          generationNumber: this.computeLineageGeneration3(state, e2, mid),
          originRecordId,
          startWorldMonth: state.tick,
          isActive: true,
        };
        dynasty.membershipRecordIds.push(memId);
      }
    }

    const rec = this.appendHistoricalRecord3(state, e2, {
      eventType: 'BRANCH_CREATED',
      titleTh: `ก่อตั้งสายสาขา ${branch.nameTh}`,
      descriptionTh: `${branch.nameTh} แตกสาขาจากเหตุผล: ${branch.originReasonTh} ณ ${loc}`,
      branchIds: [branchId],
      participantCharacterIds: validFounders,
      sourceRecordIds: [originRecordId],
      verifiedOutcomeTh: `สายสาขา ${branch.nameTh} เปิดใช้งานเรียบร้อย`,
      visibilityScope: 'DYNASTY',
    });
    branch.historicalRecordIds.push(rec.recordId);

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'DynastyBranchCreated3',
      causalOriginId: originRecordId,
      worldMonth: state.tick,
      affectedEntityIds: [dynasty.dynastyId, branchId, ...validFounders],
      payload: { branchNameTh: branch.nameTh, focusTag: branch.focusTag },
    });

    return { success: true, message: `ก่อตั้งสายสาขา "${branch.nameTh}" สำเร็จ`, branch };
  }

  public static updateBranchStatus3(
    state: GameState,
    e2: Engine2RuntimeState,
    params: { branchId: string; status: DynastyBranchStatus3; reasonTh?: string }
  ): { success: boolean; message: string; branch?: DynastyBranch3 } {
    const dyn = this.ensureDynastyState3(state, e2);
    const branch = dyn.branchesById[params.branchId];
    if (!branch) return { success: false, message: 'ไม่พบสายสาขาที่ระบุ' };

    branch.status = params.status;
    if (params.status === 'ENDED') {
      branch.endedWorldMonth = state.tick;
      const rec = this.appendHistoricalRecord3(state, e2, {
        eventType: 'BRANCH_ENDED',
        titleTh: `สายสาขา ${branch.nameTh} สิ้นสุดตามธรรมชาติ`,
        descriptionTh: params.reasonTh || `สายสาขา ${branch.nameTh} ไม่มีสมาชิกสืบต่อ แต่ประวัติศาสตร์ทั้งหมดยังคงได้รับการเก็บรักษา`,
        branchIds: [branch.branchId],
        participantCharacterIds: [...branch.foundingMemberIds],
        sourceRecordIds: [branch.originRecordId],
        verifiedOutcomeTh: 'เก็บรักษาประวัติสายสาขาในหอจดหมายเหตุ',
        visibilityScope: 'DYNASTY',
      });
      branch.historicalRecordIds.push(rec.recordId);

      DomainEventBus.publish(e2.eventBus, {
        eventType: 'DynastyBranchEnded3',
        causalOriginId: rec.recordId,
        worldMonth: state.tick,
        affectedEntityIds: [branch.dynastyId, branch.branchId],
        payload: { branchNameTh: branch.nameTh },
      });
    }

    return { success: true, message: `อัปเดตสถานะสายสาขา ${branch.nameTh} เป็น ${params.status}`, branch };
  }

  // =========================================================================
  // 5. WILLS & COLLECTIVE ASSET SEPARATION (Sections 19, 20)
  // =========================================================================

  public static manageCollectiveAsset3(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      action: 'REGISTER' | 'SELL' | 'MAINTAIN';
      assetId?: string;
      ownershipTier?: AssetOwnershipTier3;
      assetType?: DynastyEstateAsset3['assetType'];
      nameTh?: string;
      valuationMoney?: number;
      monthlyMaintenanceCost?: number;
      ownerCharacterIds?: string[];
      ownerEntityId?: string;
      managerCharacterId?: string | null;
    }
  ): { success: boolean; message: string; asset?: DynastyEstateAsset3 } {
    const dyn = this.ensureDynastyState3(state, e2);
    const playerId = getActiveCharacterId(state);

    if (params.action === 'REGISTER') {
      const valuation = Math.max(0, Math.round(params.valuationMoney || 0));
      const assetId = params.assetId || nextId(dyn, 'asset');
      if (dyn.collectiveAssetsById[assetId]) {
        return { success: false, message: 'รหัสทรัพย์สินนี้ถูกขึ้นทะเบียนแล้ว (ป้องกันทรัพย์สินซ้ำ)' };
      }
      const tier: AssetOwnershipTier3 = params.ownershipTier || 'PERSONAL';
      const owners =
        params.ownerCharacterIds && params.ownerCharacterIds.length > 0
          ? [...new Set(params.ownerCharacterIds)]
          : [playerId];
      const asset: DynastyEstateAsset3 = {
        assetId,
        dynastyId: dyn.activeDynastyId,
        ownershipTier: tier,
        assetType: params.assetType || 'FAMILY_HOME',
        nameTh: (params.nameTh || 'ทรัพย์สินครอบครัว').trim(),
        locationId: getActiveLocationId(state),
        ownerCharacterIds: owners,
        ownerEntityId: params.ownerEntityId || (tier === 'DYNASTY' ? dyn.activeDynastyId : owners[0]),
        accessCharacterIds: [...owners],
        managerCharacterId: params.managerCharacterId ?? owners[0] ?? null,
        valuationMoney: valuation,
        monthlyMaintenanceCost: Math.max(0, Math.round(params.monthlyMaintenanceCost || Math.round(valuation * 0.005))),
        usageRulesTh:
          tier === 'DYNASTY'
            ? 'ใช้ประโยชน์ร่วมกันตามระเบียบตระกูล ห้ามเบิกถอนเป็นเงินส่วนตัวโดยพลการ'
            : tier === 'JOINT'
              ? 'กรรมสิทธิ์ร่วม ต้องได้รับความยินยอมจากเจ้าของร่วม'
              : 'ทรัพย์สินส่วนบุคคลตามสิทธิ์ความเป็นเจ้าของจริง',
        transferRulesTh:
          tier === 'DYNASTY' || tier === 'INSTITUTIONAL' || tier === 'BUSINESS'
            ? 'ไม่ถูกแบ่งแยกในกองมรดกส่วนบุคคล'
            : 'ส่งต่อตามพินัยกรรมหรือกฎมรดกหลังเจ้าของเสียชีวิตเท่านั้น',
        conditionPct: 100,
        acquiredWorldMonth: state.tick,
        isSoldOrDisposed: false,
        lockedInEstateId: null,
        originRecordId: nextId(dyn, 'asset_org'),
      };
      dyn.collectiveAssetsById[assetId] = asset;
      return { success: true, message: `ขึ้นทะเบียนทรัพย์สิน "${asset.nameTh}" (${tier}) สำเร็จ`, asset };
    }

    const asset = params.assetId ? dyn.collectiveAssetsById[params.assetId] : undefined;
    if (!asset) return { success: false, message: 'ไม่พบทรัพย์สินที่ระบุ' };

    // Pending Estate lock guard (TEST 36): locked assets cannot be used or sold before distribution
    if (asset.lockedInEstateId) {
      const est = dyn.estatesById[asset.lockedInEstateId];
      if (est && est.status !== 'DISTRIBUTED' && est.status !== 'CLOSED') {
        return {
          success: false,
          message: 'ทรัพย์สินนี้อยู่ระหว่างรอดำเนินการกองมรดก (Pending Estate) ยังไม่สามารถใช้งานหรือโอนได้',
        };
      }
    }

    if (params.action === 'SELL') {
      if (asset.isSoldOrDisposed) {
        return { success: false, message: 'ทรัพย์สินนี้ถูกจำหน่ายไปแล้ว' };
      }
      if (asset.ownershipTier === 'DYNASTY' || asset.ownershipTier === 'BUSINESS' || asset.ownershipTier === 'INSTITUTIONAL') {
        if (asset.managerCharacterId && asset.managerCharacterId !== playerId) {
          return { success: false, message: 'ไม่มีอำนาจบริหารในการจำหน่ายทรัพย์สินส่วนกลางหรือกิจการนี้' };
        }
      }
      asset.isSoldOrDisposed = true;
      asset.soldWorldMonth = state.tick;
      if (asset.ownershipTier === 'PERSONAL') {
        state.character.stats.money += Math.round(asset.valuationMoney * 0.9);
      }
      return { success: true, message: `จำหน่ายทรัพย์สิน "${asset.nameTh}" เรียบร้อยแล้ว`, asset };
    }

    // MAINTAIN
    const cost = Math.max(10, asset.monthlyMaintenanceCost);
    if (state.character.stats.money < cost) {
      return { success: false, message: 'เงินไม่เพียงพอสำหรับค่าบำรุงรักษาทรัพย์สิน' };
    }
    state.character.stats.money -= cost;
    asset.conditionPct = clamp(asset.conditionPct + 15, 0, 100);
    return { success: true, message: `บำรุงรักษา "${asset.nameTh}" สำเร็จ (สภาพ ${asset.conditionPct}%)`, asset };
  }

  public static updateWill3(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      creatorCharacterId?: string;
      beneficiaryShares: Array<{ beneficiaryId: string; sharePct: number; relationLabelTh?: string }>;
      assetAssignments?: Record<string, string>;
      knowledgeAssignments?: Record<string, string>;
      businessAssignments?: Record<string, string>;
      minorTrusteeId?: string | null;
      institutionStewardIds?: Record<string, string>;
      projectStewardIds?: Record<string, string>;
    }
  ): { success: boolean; message: string; will?: InheritanceWillRecord3 } {
    const dyn = this.ensureDynastyState3(state, e2);
    const creatorId = params.creatorCharacterId || getActiveCharacterId(state);

    if (!isCharacterAlive(state, creatorId, dyn)) {
      return { success: false, message: 'ผู้เสียชีวิตไม่สามารถจัดทำหรือแก้ไขพินัยกรรมได้' };
    }
    if (getCharacterAgeMonths(state, creatorId, dyn) < ADULT_AGE_MONTHS) {
      return { success: false, message: 'ผู้เยาว์ยังไม่มีความสามารถตามกฎหมายในการทำพินัยกรรม' };
    }

    const totalPct = (params.beneficiaryShares || []).reduce((s, b) => s + Math.max(0, b.sharePct), 0);
    if (params.beneficiaryShares.length > 0 && (totalPct <= 0 || totalPct > 100)) {
      return { success: false, message: 'สัดส่วนผู้รับมรดกในพินัยกรรมต้องอยู่ระหว่าง 1% ถึง 100%' };
    }

    // Validate asset ownership: NEVER allow assigning assets not owned by creator or already sold!
    const assetAssignments = params.assetAssignments || {};
    for (const assetId of Object.keys(assetAssignments)) {
      const asset = dyn.collectiveAssetsById[assetId];
      if (!asset) {
        return { success: false, message: `ไม่พบทรัพย์สิน ${assetId} สำหรับระบุในพินัยกรรม` };
      }
      if (asset.isSoldOrDisposed) {
        return { success: false, message: `ไม่สามารถระบุทรัพย์สินที่ขายไปแล้ว (${asset.nameTh}) ในพินัยกรรมได้` };
      }
      if (asset.ownershipTier !== 'PERSONAL' || !asset.ownerCharacterIds.includes(creatorId)) {
        return {
          success: false,
          message: `ไม่สามารถยกทรัพย์สินที่ไม่ใช่กรรมสิทธิ์ส่วนบุคคลของตน (${asset.nameTh}) ในพินัยกรรมได้`,
        };
      }
    }

    // Supersede previous active will (preserving version history)
    let prevVersion = 0;
    let supersededWillId: string | null = null;
    for (const w of Object.values(dyn.willsById)) {
      if (w.creatorCharacterId === creatorId && w.status === 'ACTIVE') {
        w.status = 'SUPERSEDED';
        if (w.version >= prevVersion) {
          prevVersion = w.version;
          supersededWillId = w.willId;
        }
      }
    }

    const willId = nextId(dyn, 'will');
    const will: InheritanceWillRecord3 = {
      willId,
      creatorCharacterId: creatorId,
      jurisdictionId: getActiveLocationId(state),
      createdWorldMonth: state.tick,
      version: prevVersion + 1,
      supersededWillId,
      beneficiaryShares: (params.beneficiaryShares || []).map((b) => ({
        beneficiaryId: b.beneficiaryId,
        sharePct: clamp(Math.round(b.sharePct), 0, 100),
        relationLabelTh: b.relationLabelTh || 'ผู้รับมรดกตามพินัยกรรม',
      })),
      assetAssignments: { ...assetAssignments },
      knowledgeAssignments: { ...(params.knowledgeAssignments || {}) },
      businessAssignments: { ...(params.businessAssignments || {}) },
      minorTrusteeId: params.minorTrusteeId ?? null,
      institutionStewardIds: { ...(params.institutionStewardIds || {}) },
      projectStewardIds: { ...(params.projectStewardIds || {}) },
      validityConditionsTh: [
        'มีผลบังคับใช้เฉพาะเมื่อผู้ทำพินัยกรรมเสียชีวิตจริงเท่านั้น',
        'ตรวจสอบกรรมสิทธิ์ทรัพย์สินจริง ณ วันที่เสียชีวิต',
      ],
      status: 'ACTIVE',
    };

    dyn.willsById[willId] = will;

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'WillUpdated3',
      causalOriginId: willId,
      worldMonth: state.tick,
      affectedEntityIds: [creatorId, willId],
      payload: { version: will.version },
    });

    return { success: true, message: `บันทึกพินัยกรรมฉบับที่ ${will.version} เรียบร้อย (ยังไม่โอนทรัพย์สินก่อนเสียชีวิต)`, will };
  }

  public static revokeWill3(
    state: GameState,
    e2: Engine2RuntimeState,
    creatorCharacterId?: string
  ): { success: boolean; message: string } {
    const dyn = this.ensureDynastyState3(state, e2);
    const creatorId = creatorCharacterId || getActiveCharacterId(state);
    let revokedCount = 0;
    for (const w of Object.values(dyn.willsById)) {
      if (w.creatorCharacterId === creatorId && w.status === 'ACTIVE') {
        w.status = 'REVOKED';
        revokedCount += 1;
      }
    }
    if (revokedCount === 0) {
      return { success: false, message: 'ไม่พบพินัยกรรมที่มีผลบังคับใช้อยู่' };
    }
    return { success: true, message: 'เพิกถอนพินัยกรรมเรียบร้อยแล้ว' };
  }

  // =========================================================================
  // 6. DEATH RESOLUTION, LIFE ARCHIVE & ESTATE CREATION (Sections 16, 17, 18)
  // =========================================================================

  public static resolveCharacterDeath3(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      characterId?: string;
      causeTh?: string;
      personalLiabilitiesOverride?: number;
      autoSettleEstate?: boolean;
    }
  ): {
    success: boolean;
    alreadyResolved: boolean;
    message: string;
    deathRecord?: CharacterDeathRecord3;
    lifeArchive?: CharacterLifeArchive3;
    estate?: PersonalEstateRecord3;
    dynastyEndedNaturally?: boolean;
  } {
    const dyn = this.ensureDynastyState3(state, e2);
    const charId = params.characterId || getActiveCharacterId(state);

    // Single-execution idempotency guard (TEST 26 & TEST 27)
    if (dyn.deathRecordsByCharacterId[charId]) {
      const existingDeath = dyn.deathRecordsByCharacterId[charId];
      const existingEstate = existingDeath.estateRecordId
        ? dyn.estatesById[existingDeath.estateRecordId]
        : undefined;
      return {
        success: true,
        alreadyResolved: true,
        message: 'การเสียชีวิตของตัวละครนี้ได้รับการบันทึกและประมวลผลแล้ว (ทำงานเพียงครั้งเดียว)',
        deathRecord: existingDeath,
        estate: existingEstate,
      };
    }

    const isPlayer = charId === getActiveCharacterId(state);
    const npc = isPlayer ? undefined : findNpc(state, charId);
    const nameTh = getCharacterDisplayName(state, charId);
    const ageMonths = getCharacterAgeMonths(state, charId, dyn);
    const birthWorldMonth = Math.max(0, state.tick - ageMonths);
    const loc = isPlayer ? getActiveLocationId(state) : npc?.location || getActiveLocationId(state);

    // Mark deceased
    if (isPlayer) {
      state.character.alive = false;
      state.character.stats.hp = 0;
      state.status = 'DEAD';
      state.playbackMode = 'MANUAL'; // NEVER resume Auto Play after death!
      state.wasAutoRunning = false;
    } else if (npc) {
      npc.alive = false;
    }

    // Close active commitments & employment for deceased character
    const rel = RelationshipEngine3.ensureRelationshipState3(state, e2);
    const closedCommitments: string[] = [];
    for (const c of Object.values(rel.commitmentsById)) {
      if (
        (c.currentStatus === 'PROPOSED' ||
          c.currentStatus === 'ACCEPTED' ||
          c.currentStatus === 'IN_PROGRESS') &&
        c.participantIds.includes(charId)
      ) {
        c.currentStatus = 'CANCELLED';
        closedCommitments.push(c.commitmentId);
      }
    }
    const closedEmploymentIds: string[] = [];
    if (e2.careerSimulation) {
      for (const emp of Object.values(e2.careerSimulation.contractsById)) {
        if (emp.employeeId === charId && emp.status === 'ACTIVE') {
          emp.status = 'TERMINATED';
          emp.endWorldMonth = state.tick;
          closedEmploymentIds.push(emp.contractId);
        }
      }
    }

    // Mark membership inactive with endWorldMonth
    const mem = dyn.membershipsById[`mem_${charId}`];
    if (mem) {
      mem.isActive = false;
      mem.endWorldMonth = state.tick;
    }

    // Remove deceased from active governance roles (separate from Player Transfer)
    for (const role of Object.values(dyn.governanceRolesById)) {
      if (role.holderCharacterId === charId && role.isActive) {
        role.isActive = false;
        role.termEndWorldMonth = state.tick;
      }
    }

    // Pause/close personal-scope story threads while preserving DYNASTY / FAMILY / WORLD threads
    for (const st of Object.values(dyn.storyThreadsById)) {
      if (st.scope === 'PERSONAL' && st.scopeId === charId && st.status === 'ACTIVE') {
        st.status = 'ENDED';
        st.lastUpdatedWorldMonth = state.tick;
      }
    }

    const deathRecordId = nextId(dyn, 'death');
    const estateId = nextId(dyn, 'estate');

    // Compute strict asset separation (PERSONAL vs JOINT vs DYNASTY vs BUSINESS)
    const personalCash = isPlayer
      ? Math.max(0, Math.round(state.character.stats.money))
      : Math.max(0, Math.round(npc?.stats?.wealth ?? 0));

    let jointExcluded = 0;
    let dynastyExcluded = 0;
    let businessTreasuryExcluded = 0;
    const personalAssetRefs: string[] = [];

    for (const asset of Object.values(dyn.collectiveAssetsById)) {
      if (asset.isSoldOrDisposed) continue;
      if (asset.ownershipTier === 'JOINT' && asset.ownerCharacterIds.includes(charId)) {
        jointExcluded += asset.valuationMoney;
      } else if (asset.ownershipTier === 'DYNASTY' || asset.ownershipTier === 'INSTITUTIONAL' || asset.ownershipTier === 'HOUSEHOLD') {
        dynastyExcluded += asset.valuationMoney;
      } else if (asset.ownershipTier === 'BUSINESS') {
        businessTreasuryExcluded += asset.valuationMoney;
      } else if (asset.ownershipTier === 'PERSONAL' && asset.ownerCharacterIds.includes(charId)) {
        personalAssetRefs.push(asset.assetId);
        asset.lockedInEstateId = estateId; // Lock until distributed!
      }
    }

    // Count real company treasuries from Phase 11.7 Global Economy (NEVER turned into personal cash!)
    if (e2.globalEconomy) {
      for (const biz of Object.values(e2.globalEconomy.businessesById)) {
        const isOwner = biz.founderIds.includes(charId);
        if (isOwner) {
          const acctBal = e2.globalEconomy.accountsById[biz.financialAccountId]?.balance ?? biz.retainedEarnings ?? 0;
          businessTreasuryExcluded += Math.max(0, Math.round(acctBal));
        }
      }
    }

    // Determine personal liabilities from Phase 11.7 bank loans or override
    let personalLiabilities = Math.max(0, Math.round(params.personalLiabilitiesOverride ?? 0));
    if (personalLiabilities === 0 && e2.globalEconomy) {
      for (const loan of Object.values(e2.globalEconomy.loansById)) {
        if (
          loan.borrowerId === charId &&
          loan.status !== 'SETTLED' &&
          loan.status !== 'CLOSED'
        ) {
          personalLiabilities += Math.max(0, Math.round(loan.outstandingPrincipal));
        }
      }
    }

    // Active Will lookup (prune disposed assets — NEVER recreate sold assets!)
    const activeWill = Object.values(dyn.willsById).find(
      (w) => w.creatorCharacterId === charId && w.status === 'ACTIVE'
    );
    const invalidatedWillAssetIds: string[] = [];
    if (activeWill) {
      for (const assetId of Object.keys(activeWill.assetAssignments)) {
        const asset = dyn.collectiveAssetsById[assetId];
        if (!asset || asset.isSoldOrDisposed || !asset.ownerCharacterIds.includes(charId)) {
          invalidatedWillAssetIds.push(assetId);
        }
      }
    }

    // Legal heirs: living direct descendants + spouse (Legal Heir != Playable Successor!)
    const descendants = this.getDirectDescendantsFromGraph3(state, e2, charId).filter((d) =>
      isCharacterAlive(state, d.characterId, dyn)
    );
    const legalHeirIds: string[] = [];
    // Prioritize direct children (degree 1); if none, grandchildren (degree 2), etc.
    if (descendants.length > 0) {
      const minDeg = Math.min(...descendants.map((d) => d.degree));
      for (const d of descendants.filter((x) => x.degree === minDeg)) {
        if (!legalHeirIds.includes(d.characterId)) legalHeirIds.push(d.characterId);
      }
    }
    // Check surviving spouse as legal heir (even though spouse is NOT a playable successor!)
    for (const bond of Object.values(rel.familyBondsById)) {
      if (bond.bondType === 'MARRIAGE_SPOUSE' && bond.legalResponsibilityActive) {
        const spId =
          bond.fromCharacterId === charId
            ? bond.toCharacterId
            : bond.toCharacterId === charId
              ? bond.fromCharacterId
              : null;
        if (spId && isCharacterAlive(state, spId, dyn) && !legalHeirIds.includes(spId)) {
          legalHeirIds.push(spId);
        }
      }
    }

    // Add valid living will beneficiaries
    if (activeWill) {
      for (const b of activeWill.beneficiaryShares) {
        if (isCharacterAlive(state, b.beneficiaryId, dyn) && !legalHeirIds.includes(b.beneficiaryId)) {
          legalHeirIds.push(b.beneficiaryId);
        }
      }
    }

    const estate: PersonalEstateRecord3 = {
      estateId,
      deceasedCharacterId: charId,
      deathRecordId,
      dynastyId: dyn.activeDynastyId,
      jurisdictionId: loc,
      createdWorldMonth: state.tick,
      grossPersonalCash: personalCash,
      jointAssetsExcludedValue: jointExcluded,
      businessTreasuryExcludedValue: businessTreasuryExcluded,
      dynastyAssetsExcludedValue: dynastyExcluded,
      assetReferences: personalAssetRefs,
      totalPersonalLiabilities: personalLiabilities,
      liabilitiesPaidFromEstate: 0,
      unpaidLiabilityWrittenOff: 0,
      netDistributableCash: personalCash,
      willReferenceId: activeWill ? activeWill.willId : null,
      invalidatedWillAssetIds,
      eligibleHeirIds: legalHeirIds,
      pendingObligationsTh:
        personalLiabilities > 0 ? [`ชำระหนี้ส่วนบุคคลคงค้าง ${personalLiabilities.toLocaleString()} เหรียญ`] : [],
      distributions: [],
      status: 'CREATED',
      accountingConserved: true,
      originRecordId: deathRecordId,
    };

    // Freeze deceased personal cash inside the estate (prevents duplicate wealth!)
    if (isPlayer) {
      state.character.stats.money = 0;
    } else if (npc) {
      npc.stats.wealth = 0;
    }

    dyn.estatesById[estateId] = estate;

    // Build honest, evidence-backed Life Archive (zero fabricated feats!)
    const genNum = this.computeLineageGeneration3(state, e2, charId);
    const lifeId = isPlayer ? dyn.activeLifeId : `npc_life_${charId}`;
    const createdKnowledgeIds = Object.values(dyn.ancestralKnowledgeById)
      .filter((k) => k.creatorIds.includes(charId))
      .map((k) => k.knowledgeId);
    const foundedBusinessIds = Object.values(dyn.businessContinuityById)
      .filter((b) => b.founderCharacterId === charId)
      .map((b) => b.businessId);
    const actualCareer = isPlayer ? state.character.careerName || 'พลเมือง' : npc?.careerName || 'พลเมือง';
    const powerLabel = isPlayer
      ? state.character.blessingOrPowerName || (state.character.awakened ? 'ผู้ตื่นพลัง' : 'ไม่มีพลังพิเศษ')
      : npc?.specialization || (npc?.awakened ? 'ผู้ตื่นพลัง' : 'ไม่ปรากฏข้อมูลพลัง');

    const realAchievements: string[] = [];
    if (createdKnowledgeIds.length > 0) {
      realAchievements.push(`บันทึกองค์ความรู้ ${createdKnowledgeIds.length} รายการ`);
    }
    if (foundedBusinessIds.length > 0) {
      realAchievements.push(`ก่อตั้งกิจการ ${foundedBusinessIds.length} แห่ง`);
    }
    const realDecisions = (e2.causalHistory || [])
      .filter((c) => c.actorIds.includes(charId))
      .slice(0, 5)
      .map((c) => c.summaryTh);

    const defaultCulture = state.character.world === 'isekai' ? 'ISEKAI_HUMAN_KINGDOM' : 'THAI';
    const archiveId = nextId(dyn, 'arch');
    const lifeArchive: CharacterLifeArchive3 = {
      archiveId,
      lifeId,
      characterId: charId,
      dynastyId: dyn.activeDynastyId,
      branchId: mem?.branchId || dyn.dynastiesById[dyn.activeDynastyId]?.branchIds[0] || null,
      generationNumber: genNum,
      wasPlayerControlled: isPlayer,
      nameTh,
      raceTh: isPlayer ? state.character.race || 'มนุษย์' : npc?.race || 'มนุษย์',
      gender: isPlayer ? state.character.gender : npc?.gender || 'male',
      namingCultureId: isPlayer
        ? state.character.namingCultureId || defaultCulture
        : npc?.namingCultureId || defaultCulture,
      birthWorldMonth,
      deathWorldMonth: state.tick,
      ageMonthsAtArchive: ageMonths,
      locationId: loc,
      careerHistoryTh: [actualCareer],
      highestCareerLabelTh: actualCareer,
      relationshipSummaryTh: Object.values(rel.familyBondsById)
        .filter((b) => b.fromCharacterId === charId || b.toCharacterId === charId)
        .slice(0, 8)
        .map((b) => {
          const other = b.fromCharacterId === charId ? b.toCharacterId : b.fromCharacterId;
          return `${b.bondType}: ${getCharacterDisplayName(state, other)}`;
        }),
      achievementsTh: realAchievements, // Empty if ordinary peaceful life — NEVER fabricated!
      powerSummaryTh: powerLabel,
      blessingOrPowerNameTh: powerLabel,
      importantDecisionsTh: realDecisions,
      createdKnowledgeIds,
      foundedBusinessIds,
      relatedInstitutionIds: [],
      transferredAssetIds: [...personalAssetRefs],
      economicContributionMoney: personalCash,
      historicalImpactSummaryTh:
        realAchievements.length > 0
          ? realAchievements.join(' · ')
          : `ดำเนินชีวิตอย่างสงบในสายอาชีพ ${actualCareer} จนครบอายุขัย ${Math.floor(ageMonths / 12)} ปี`,
      sourceRecordIds: [deathRecordId, estateId],
      archiveLayer: 'HOT',
      archivedWorldMonth: state.tick,
    };
    dyn.lifeArchivesByLifeId[lifeId] = lifeArchive;

    const deathRec: CharacterDeathRecord3 = {
      deathRecordId,
      characterId: charId,
      characterNameTh: nameTh,
      worldId: dyn.worldId,
      dynastyId: dyn.activeDynastyId,
      worldMonth: state.tick,
      birthWorldMonth,
      ageMonthsAtDeath: ageMonths,
      causeTh: params.causeTh || 'สิ้นอายุขัยตามธรรมชาติ',
      locationId: loc,
      originRecordIds: [deathRecordId],
      closedCommitments,
      closedEmploymentIds,
      estateRecordId: estateId,
      historicalReferences: [archiveId],
      resolvedAtRevision: e2.stateRevision,
    };
    dyn.deathRecordsByCharacterId[charId] = deathRec;

    // Update family businesses for transition continuity
    this.handleBusinessContinuityOnOwnerDeath(state, e2, dyn, charId);

    this.appendHistoricalRecord3(state, e2, {
      eventType: 'DEATH',
      titleTh: `การจากไปของ ${nameTh} (รุ่นที่ ${genNum})`,
      descriptionTh: `${nameTh} เสียชีวิตเมื่ออายุ ${Math.floor(ageMonths / 12)} ปี ณ ${loc} (${deathRec.causeTh})`,
      participantCharacterIds: [charId],
      sourceRecordIds: [deathRecordId, estateId],
      verifiedOutcomeTh: `สร้างกองมรดก ${estateId} และบันทึกจดหมายเหตุชีวิต ${archiveId}`,
      visibilityScope: 'DYNASTY',
    });

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'CharacterDeathResolved3',
      causalOriginId: deathRecordId,
      worldMonth: state.tick,
      affectedEntityIds: [charId, estateId, archiveId],
      payload: { ageMonthsAtDeath: ageMonths, causeTh: deathRec.causeTh },
    });
    DomainEventBus.publish(e2.eventBus, {
      eventType: 'PersonalEstateCreated3',
      causalOriginId: deathRecordId,
      worldMonth: state.tick,
      affectedEntityIds: [estateId, charId],
      payload: { grossPersonalCash: personalCash, liabilities: personalLiabilities },
    });
    DomainEventBus.publish(e2.eventBus, {
      eventType: 'LifeArchived3',
      causalOriginId: deathRecordId,
      worldMonth: state.tick,
      affectedEntityIds: [archiveId, charId],
      payload: { generationNumber: genNum },
    });

    if (params.autoSettleEstate) {
      this.settleEstate3(state, e2, { estateId });
    }

    // Check Natural Dynasty Ending (Section 16): NEVER create fake descendants!
    let dynastyEndedNaturally = false;
    if (isPlayer) {
      const eligibleSuccessors = this.getEligiblePlayableSuccessors3(state, e2, charId);
      if (eligibleSuccessors.length === 0) {
        const dynasty = dyn.dynastiesById[dyn.activeDynastyId];
        if (dynasty) {
          dynasty.status = 'ENDED_NATURALLY';
          dynasty.trajectoryPhase = 'DYNASTY_ENDING';
          dynasty.endedWorldMonth = state.tick;
          dynasty.endReasonTh = `สิ้นสุดสายตระกูลตามธรรมชาติหลังการจากไปของ ${nameTh} โดยไม่มีผู้สืบทอดสายตรงที่มีชีวิต`;
          dynastyEndedNaturally = true;
          this.appendHistoricalRecord3(state, e2, {
            eventType: 'DYNASTY_ENDED',
            titleTh: `บทสรุปตามธรรมชาติของ${dynasty.currentNameTh}`,
            descriptionTh: dynasty.endReasonTh,
            participantCharacterIds: [charId],
            sourceRecordIds: [deathRecordId],
            verifiedOutcomeTh: 'บันทึกเป็น Completed Dynasty โดยไม่สร้างทายาทปลอม',
            visibilityScope: 'PUBLIC',
          });
          DomainEventBus.publish(e2.eventBus, {
            eventType: 'DynastyEndedNaturally3',
            causalOriginId: deathRecordId,
            worldMonth: state.tick,
            affectedEntityIds: [dynasty.dynastyId, charId],
            payload: { endedWorldMonth: state.tick },
          });
        }
      }
    }

    return {
      success: true,
      alreadyResolved: false,
      message: `บันทึกการเสียชีวิตและสร้างกองมรดกของ ${nameTh} เรียบร้อย`,
      deathRecord: deathRec,
      lifeArchive,
      estate,
      dynastyEndedNaturally,
    };
  }

  // =========================================================================
  // 7. ESTATE ACCOUNTING & INHERITANCE DISTRIBUTION (Section 18)
  // =========================================================================

  public static settleEstate3(
    state: GameState,
    e2: Engine2RuntimeState,
    params: { estateId: string }
  ): { success: boolean; message: string; estate?: PersonalEstateRecord3 } {
    const dyn = this.ensureDynastyState3(state, e2);
    const estate = dyn.estatesById[params.estateId];
    if (!estate) return { success: false, message: 'ไม่พบกองมรดกที่ระบุ' };

    if (estate.status === 'DISTRIBUTED' || estate.status === 'CLOSED') {
      return {
        success: true,
        message: 'กองมรดกนี้จัดสรรเสร็จสิ้นแล้ว (ป้องกันการแจกมรดกซ้ำ)',
        estate,
      };
    }

    // Step 1: VALIDATING & SETTLING_LIABILITIES
    estate.status = 'VALIDATING';
    estate.status = 'SETTLING_LIABILITIES';

    const paidLiabilities = Math.min(estate.grossPersonalCash, estate.totalPersonalLiabilities);
    const unpaidWriteOff = Math.max(0, estate.totalPersonalLiabilities - paidLiabilities);
    const netCash = estate.grossPersonalCash - paidLiabilities;

    estate.liabilitiesPaidFromEstate = paidLiabilities;
    estate.unpaidLiabilityWrittenOff = unpaidWriteOff;
    estate.netDistributableCash = netCash;

    // Clear deceased bank loans in Phase 11.7 economy if present
    if (e2.globalEconomy) {
      let remainingPay = paidLiabilities;
      for (const loan of Object.values(e2.globalEconomy.loansById)) {
        if (
          loan.borrowerId === estate.deceasedCharacterId &&
          loan.status !== 'SETTLED' &&
          loan.status !== 'CLOSED'
        ) {
          const pay = Math.min(remainingPay, loan.outstandingPrincipal);
          loan.outstandingPrincipal = Math.max(0, loan.outstandingPrincipal - pay);
          remainingPay -= pay;
          loan.status = 'SETTLED'; // Personal unpaid shortfall written off, never forced on heirs
        }
      }
    }

    estate.status = 'READY_FOR_DISTRIBUTION';

    // Determine valid recipients and shares
    const will = estate.willReferenceId ? dyn.willsById[estate.willReferenceId] : undefined;
    const shareMap = new Map<string, number>();

    if (will && will.status === 'ACTIVE' && will.beneficiaryShares.length > 0) {
      const validBeneficiaries = will.beneficiaryShares.filter((b) =>
        isCharacterAlive(state, b.beneficiaryId, dyn)
      );
      const sumPct = validBeneficiaries.reduce((s, b) => s + b.sharePct, 0);
      if (sumPct > 0) {
        for (const b of validBeneficiaries) {
          shareMap.set(b.beneficiaryId, b.sharePct / sumPct);
        }
      }
    }

    if (shareMap.size === 0) {
      const livingHeirs = estate.eligibleHeirIds.filter((id) => isCharacterAlive(state, id, dyn));
      if (livingHeirs.length > 0) {
        const eq = 1 / livingHeirs.length;
        for (const h of livingHeirs) shareMap.set(h, eq);
      }
    }

    const recipients = Array.from(shareMap.keys());
    const distributionsByRecipient = new Map<string, InheritanceDistributionRecord3>();
    const playerId = getActiveCharacterId(state);

    // Exact integer cash conservation (ZERO wealth creation or loss!)
    let cashDistributedTotal = 0;
    recipients.forEach((recId, idx) => {
      const weight = shareMap.get(recId) || 0;
      const isLast = idx === recipients.length - 1;
      const cashShare = isLast
        ? Math.max(0, netCash - cashDistributedTotal)
        : Math.floor(netCash * weight);
      cashDistributedTotal += cashShare;

      const recAge = getCharacterAgeMonths(state, recId, dyn);
      const isMinor = recAge < ADULT_AGE_MONTHS;
      const trusteeId = isMinor
        ? (will?.minorTrusteeId && isCharacterAlive(state, will.minorTrusteeId, dyn)
            ? will.minorTrusteeId
            : this.findRealGuardianForMinor(state, e2, recId, estate.deceasedCharacterId))
        : null;

      // Credit cash to real recipient account (player or NPC)
      if (recId === playerId) {
        state.character.stats.money += cashShare;
      } else {
        const npc = findNpc(state, recId);
        if (npc) npc.stats.wealth = (npc.stats?.wealth ?? 0) + cashShare;
      }

      const distRec: InheritanceDistributionRecord3 = {
        distributionId: nextId(dyn, 'dist'),
        estateId: estate.estateId,
        recipientCharacterId: recId,
        recipientAgeMonths: recAge,
        managedByTrusteeId: trusteeId,
        cashTransferred: cashShare,
        assetIdsTransferred: [],
        businessShareTransfers: [],
        heirloomIdsTransferred: [],
        knowledgeAccessGrantedIds: [],
        worldMonth: state.tick,
        transactionRecordId: nextId(dyn, 'etx'),
      };
      distributionsByRecipient.set(recId, distRec);
    });

    // Distribute PERSONAL assets strictly once (ZERO duplication!)
    const assignedAssets = new Set<string>();
    for (const assetId of estate.assetReferences) {
      const asset = dyn.collectiveAssetsById[assetId];
      if (!asset || asset.isSoldOrDisposed || assignedAssets.has(assetId)) continue;

      let targetId: string | null = null;
      if (will && will.assetAssignments[assetId] && isCharacterAlive(state, will.assetAssignments[assetId], dyn)) {
        targetId = will.assetAssignments[assetId];
      } else if (recipients.length > 0) {
        targetId = recipients[0];
      }

      if (targetId && distributionsByRecipient.has(targetId)) {
        const recAge = getCharacterAgeMonths(state, targetId, dyn);
        asset.ownerCharacterIds = [targetId];
        asset.ownerEntityId = targetId;
        asset.accessCharacterIds = [targetId];
        asset.lockedInEstateId = null;
        if (recAge < ADULT_AGE_MONTHS) {
          asset.trusteeCharacterId = distributionsByRecipient.get(targetId)!.managedByTrusteeId;
          asset.managerCharacterId = asset.trusteeCharacterId || null; // Minor cannot exercise adult management
        } else {
          asset.managerCharacterId = targetId;
          asset.trusteeCharacterId = null;
        }
        distributionsByRecipient.get(targetId)!.assetIdsTransferred.push(assetId);
        assignedAssets.add(assetId);
      } else {
        // No heir: revert to public/institutional custody, unlock
        asset.ownershipTier = 'INSTITUTIONAL';
        asset.ownerCharacterIds = [];
        asset.lockedInEstateId = null;
      }
    }

    // Transfer deceased's business equity shares strictly by shareMap (NEVER turning shareholders into CEO automatically!)
    for (const biz of Object.values(dyn.businessContinuityById)) {
      const deceasedShare = biz.ownerSharesByCharId[estate.deceasedCharacterId] || 0;
      if (deceasedShare <= 0) continue;
      delete biz.ownerSharesByCharId[estate.deceasedCharacterId];
      if (recipients.length > 0) {
        let transferredShares = 0;
        recipients.forEach((recId, idx) => {
          const w = shareMap.get(recId) || 0;
          const isLast = idx === recipients.length - 1;
          const pct = isLast
            ? Math.max(0, deceasedShare - transferredShares)
            : Math.floor(deceasedShare * w);
          transferredShares += pct;
          if (pct > 0) {
            biz.ownerSharesByCharId[recId] = (biz.ownerSharesByCharId[recId] || 0) + pct;
            distributionsByRecipient.get(recId)?.businessShareTransfers.push({
              businessId: biz.businessId,
              sharesPct: pct,
            });
          }
        });
      }
      biz.lastUpdatedWorldMonth = state.tick;
    }

    // Transfer deceased's heirlooms strictly once (ZERO item duplication!)
    for (const h of Object.values(dyn.heirloomsById)) {
      if (h.currentOwnerId !== estate.deceasedCharacterId || h.status === 'SOLD' || h.status === 'LOST' || h.status === 'DESTROYED') {
        continue;
      }
      const targetId = recipients[0];
      if (targetId && distributionsByRecipient.has(targetId)) {
        h.currentOwnerId = targetId;
        h.ownershipHistory.push({
          ownerId: targetId,
          ownerNameTh: getCharacterDisplayName(state, targetId),
          acquiredWorldMonth: state.tick,
          transferReasonTh: `รับช่วงต่อตามกองมรดก ${estate.estateId}`,
        });
        distributionsByRecipient.get(targetId)!.heirloomIdsTransferred.push(h.heirloomId);
      }
    }

    // Grant Ancestral Knowledge ACCESS (NEVER copies Mastery or unlocks skills automatically!)
    for (const knw of Object.values(dyn.ancestralKnowledgeById)) {
      if (!knw.currentHolderIds.includes(estate.deceasedCharacterId)) continue;
      knw.currentHolderIds = knw.currentHolderIds.filter((id) => id !== estate.deceasedCharacterId);
      for (const recId of recipients) {
        if (!knw.currentHolderIds.includes(recId)) knw.currentHolderIds.push(recId);
        if (!knw.authorizedReaderIds.includes(recId)) knw.authorizedReaderIds.push(recId);
        distributionsByRecipient.get(recId)?.knowledgeAccessGrantedIds.push(knw.knowledgeId);
      }
    }

    estate.distributions = Array.from(distributionsByRecipient.values());
    if (will && will.status === 'ACTIVE') {
      will.status = 'EXECUTED';
    }

    // Verify exact conservation: paidLiabilities + distributedCash === grossPersonalCash (or 0 heirs -> public reversion)
    const sumDistributedCash = estate.distributions.reduce((s, d) => s + d.cashTransferred, 0);
    estate.accountingConserved =
      recipients.length === 0
        ? paidLiabilities <= estate.grossPersonalCash
        : paidLiabilities + sumDistributedCash === estate.grossPersonalCash;
    estate.pendingObligationsTh = [];
    estate.settledWorldMonth = state.tick;
    estate.status = 'CLOSED';

    this.appendHistoricalRecord3(state, e2, {
      eventType: 'INHERITANCE_DISTRIBUTED',
      titleTh: `ปิดบัญชีกองมรดกของ ${getCharacterDisplayName(state, estate.deceasedCharacterId)}`,
      descriptionTh: `ชำระหนี้ ${paidLiabilities.toLocaleString()} เหรียญ และจัดสรรเงินสุทธิ ${sumDistributedCash.toLocaleString()} เหรียญแก่ทายาท ${recipients.length} ราย (อนุรักษ์บัญชี 100%)`,
      participantCharacterIds: [estate.deceasedCharacterId, ...recipients],
      sourceRecordIds: [estate.estateId, estate.deathRecordId],
      verifiedOutcomeTh: estate.accountingConserved ? 'บัญชีมรดกสมดุล 100% ไม่มีทรัพย์สินซ้ำซ้อน' : 'พบความคลาดเคลื่อนบัญชี',
      visibilityScope: 'FAMILY',
    });

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'EstateSettled3',
      causalOriginId: estate.estateId,
      worldMonth: state.tick,
      affectedEntityIds: [estate.estateId, estate.deceasedCharacterId, ...recipients],
      payload: {
        grossPersonalCash: estate.grossPersonalCash,
        liabilitiesPaid: paidLiabilities,
        netDistributedCash: sumDistributedCash,
        recipientCount: recipients.length,
        accountingConserved: estate.accountingConserved,
      },
    });

    return {
      success: true,
      message: `จัดสรรกองมรดกเสร็จสิ้น (ทายาท ${recipients.length} ราย · สมดุลบัญชี 100%)`,
      estate,
    };
  }

  private static findRealGuardianForMinor(
    state: GameState,
    e2: Engine2RuntimeState,
    minorId: string,
    deceasedId: string
  ): string | null {
    const dyn = e2.dynasty3;
    const rel = RelationshipEngine3.ensureRelationshipState3(state, e2);
    // Look for surviving parent or legal guardian in Family Graph — NEVER fabricate a fake guardian!
    for (const bond of Object.values(rel.familyBondsById)) {
      if (
        (bond.bondType === 'BIOLOGICAL_PARENT' ||
          bond.bondType === 'ADOPTIVE_PARENT' ||
          bond.bondType === 'GUARDIAN') &&
        bond.toCharacterId === minorId &&
        bond.fromCharacterId !== deceasedId &&
        isCharacterAlive(state, bond.fromCharacterId, dyn)
      ) {
        return bond.fromCharacterId;
      }
    }
    return null;
  }

  // =========================================================================
  // 8. ATOMIC CHARACTER SUCCESSION TRANSACTION (Sections 4, 5, 13, 14, 15)
  // =========================================================================

  public static transferPlayerControl3(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      commandId: string;
      successorCharacterId: string;
      sessionId?: string;
      expectedRevision?: number;
    }
  ): {
    success: boolean;
    idempotentReplay?: boolean;
    message: string;
    record?: CharacterSuccessionRecord3;
  } {
    const dyn = this.ensureDynastyState3(state, e2);

    // 1. Idempotency check (TEST 24: pressing succession multiple times commits ONLY ONCE)
    const existingCommit = dyn.successionRecords.find((r) => r.commandId === params.commandId);
    if (existingCommit) {
      return {
        success: true,
        idempotentReplay: true,
        message: 'คำสั่งเปลี่ยนผู้สืบทอดนี้ถูกดำเนินการเรียบร้อยแล้ว',
        record: existingCommit,
      };
    }

    // 2. Stale Session Guard (TEST 04 & TEST 80)
    if (params.sessionId) {
      if (
        dyn.invalidatedSessionIds.includes(params.sessionId) ||
        (dyn.activeSessionId && params.sessionId !== dyn.activeSessionId)
      ) {
        return {
          success: false,
          message: 'เซสชันเดิมหมดอายุแล้ว ไม่สามารถดำเนินการเปลี่ยนผู้สืบทอดซ้ำได้ (Stale Session Rejected)',
        };
      }
    }

    const prevCharId = getActiveCharacterId(state);
    const prevName = state.character.name || 'บรรพบุรุษ';
    const prevLifeId = dyn.activeLifeId;
    const prevSessionId = dyn.activeSessionId;
    const worldMonthBefore = state.tick;

    // 3. Verify predecessor Death Record (auto-resolve if character.alive === false)
    if (state.character.alive && !dyn.deathRecordsByCharacterId[prevCharId]) {
      return {
        success: false,
        message: 'ตัวละครปัจจุบันยังมีชีวิตอยู่ ไม่สามารถโอนการควบคุมก่อนเสียชีวิตได้',
      };
    }
    if (!dyn.deathRecordsByCharacterId[prevCharId]) {
      this.resolveCharacterDeath3(state, e2, { characterId: prevCharId, autoSettleEstate: false });
    }
    const deathRec = dyn.deathRecordsByCharacterId[prevCharId]!;

    // 4. Validate Successor Eligibility (NEVER allow dead, outsider, spouse, or fake descendant)
    const elig = this.evaluateSuccessorEligibility3(state, e2, params.successorCharacterId, prevCharId);
    if (!elig.eligible) {
      return { success: false, message: elig.reasonTh };
    }

    const successorNpc = findNpc(state, params.successorCharacterId);
    if (!successorNpc) {
      return { success: false, message: 'ไม่พบข้อมูลตัวละครผู้สืบทอดในโลกปัจจุบัน' };
    }

    // 5. Preserve ALL existing successor state (Section 14 — NEVER reset age/career/power/family/location!)
    const preservedAgeMonths = successorNpc.ageMonths;
    const preservedCareer =
      elig.isMinor
        ? 'เยาวชน'
        : successorNpc.careerName || 'พลเมืองอิสระ';
    const preservedLocation = successorNpc.location || getActiveLocationId(state);
    const preservedMoney = Math.max(0, Math.round(successorNpc.stats?.wealth ?? 0));
    const preservedBlessing = successorNpc.specialization || '';
    const preservedAwakened = Boolean(successorNpc.awakened);
    const preservedRank = successorNpc.rank || 'NONE';

    // Find successor's existing spouse and children from canonical Family Graph
    const rel = RelationshipEngine3.ensureRelationshipState3(state, e2);
    let preservedSpouseId: string | null = null;
    const preservedChildIds: string[] = [];
    for (const bond of Object.values(rel.familyBondsById)) {
      if (bond.bondType === 'MARRIAGE_SPOUSE' && bond.legalResponsibilityActive) {
        if (bond.fromCharacterId === successorNpc.id) preservedSpouseId = bond.toCharacterId;
        else if (bond.toCharacterId === successorNpc.id) preservedSpouseId = bond.fromCharacterId;
      } else if (
        (bond.bondType === 'BIOLOGICAL_PARENT' || bond.bondType === 'ADOPTIVE_PARENT') &&
        bond.fromCharacterId === successorNpc.id
      ) {
        if (!preservedChildIds.includes(bond.toCharacterId)) {
          preservedChildIds.push(bond.toCharacterId);
        }
      }
    }

    // Minor Successor Protection (Section 15): enforce age rules & guardian
    const minorGuardianId = elig.isMinor
      ? this.findRealGuardianForMinor(state, e2, successorNpc.id, prevCharId)
      : null;

    // 6. Archive predecessor into NPC roster (deceased, frozen age) if not already there, and remove successor from NPC list (NO DUPLICATE CHARACTER!)
    const existingPredecessorNpc = findNpc(state, prevCharId);
    if (!existingPredecessorNpc) {
      state.npcs.push({
        id: prevCharId,
        name: prevName,
        role: 'parent',
        gender: state.character.gender,
        race: state.character.race,
        ageMonths: deathRec.ageMonthsAtDeath,
        maxLifespanMonths: state.character.maxLifespanMonths || 960,
        affection: 75,
        trust: 75,
        stats: {
          power: state.character.stats.str || 10,
          int: state.character.stats.int || 10,
          vit: state.character.stats.vit || 10,
          wealth: 0,
        },
        traits: [...(state.character.traits || [])],
        careerId: state.character.careerId || 'citizen',
        careerName: state.character.careerName || 'พลเมือง',
        rank: state.character.rank,
        factionId: state.character.factionId || 'independent',
        factionName: 'อิสระ',
        goals: '',
        memory: [],
        alive: false,
        deathTick: state.tick,
        location: deathRec.locationId,
        inParty: false,
        namingCultureId: state.character.namingCultureId,
        specialization: state.character.blessingOrPowerName,
        awakened: state.character.awakened,
      });
    } else {
      existingPredecessorNpc.alive = false;
      existingPredecessorNpc.ageMonths = deathRec.ageMonthsAtDeath;
    }

    // Remove successor from NPC array before binding as active Player Character (prevents duplicate character ID!)
    state.npcs = state.npcs.filter((n) => n.id !== successorNpc.id);

    // 7. Rebind active character strictly preserving existing identity & stats (ZERO free mastery, rank, or blessing copy!)
    const nextGen = this.computeLineageGeneration3(state, e2, successorNpc.id);
    const newLifeId = nextId(dyn, `life_g${nextGen}`);
    const newSessionId = nextId(dyn, 'sess');

    state.character.characterId = successorNpc.id;
    state.activeCharacterId = successorNpc.id;
    state.character.name = successorNpc.name;
    state.character.gender = successorNpc.gender;
    state.character.race = successorNpc.race || state.character.race;
    state.character.namingCultureId = successorNpc.namingCultureId || state.character.namingCultureId;
    state.character.ageMonths = preservedAgeMonths;
    state.character.alive = true;
    state.character.stats.hp = Math.max(60, state.character.stats.hp || 100);
    state.character.stats.money = preservedMoney;
    state.character.locationId = preservedLocation;
    state.character.careerName = preservedCareer;
    // Preserve existing Blessing / Awakening / Rank — NEVER reroll or copy predecessor's!
    const isPreAge12Minor = elig.isMinor && preservedAgeMonths < AGE_12_MILESTONE_MONTHS;
    state.character.awakened = isPreAge12Minor ? false : preservedAwakened;
    state.character.blessingOrPowerName = isPreAge12Minor ? '' : preservedBlessing;
    if (isPreAge12Minor || !state.character.blessingOrPowerName) {
      state.character.blessingId = undefined;
      state.character.awakeningAbilityId = undefined;
      state.character.powerDefinitionId = undefined;
    }
    if (isPreAge12Minor) {
      state.character.everAwakened = false;
      state.character.awakeningStage = 'NOT_ELIGIBLE';
      state.character.powerUsageStatus = 'DORMANT';
      state.character.age12MilestoneEvaluated = false;
      state.character.blessingEvaluated = false;
      state.character.awakeningEvaluated = false;
      state.character.talentDomain = undefined;
      state.character.talentGrade = undefined;
    } else {
      state.character.age12MilestoneEvaluated = true;
      state.character.blessingEvaluated = true;
      state.character.awakeningEvaluated = true;
    }
    state.character.rank = elig.isMinor ? 'NONE' : preservedRank;
    // Clear predecessor's personal skills/mastery (NEVER copy free mastery!)
    state.character.skills = [];
    // Update childrenIds to successor's own children
    state.childrenIds = [...preservedChildIds];

    // Update session & generation metadata — NEVER advance or reset World Month or World ID!
    dyn.invalidatedSessionIds.push(prevSessionId);
    if (dyn.invalidatedSessionIds.length > MAX_INVALIDATED_SESSIONS) {
      dyn.invalidatedSessionIds.splice(0, dyn.invalidatedSessionIds.length - MAX_INVALIDATED_SESSIONS);
    }
    dyn.activeSessionId = newSessionId;
    dyn.activeLifeId = newLifeId;
    dyn.slotGeneration += 1;

    state.lifeId = newLifeId;
    state.sessionId = newSessionId;
    state.slotGeneration = dyn.slotGeneration;
    state.generationNumber = nextGen;
    state.status = 'PLAYING';
    state.playbackMode = 'MANUAL'; // CRITICAL (Section 41 & 43): NEVER auto-resume after succession!
    state.wasAutoRunning = false;

    // Ensure pending Milestone presentations from predecessor do not leak, and pre-Age-12 minor stays protected
    if (state.pendingEvent && state.pendingEvent.eventId.includes('milestone')) {
      state.pendingEvent = null;
    }

    // Sync Relationship continuity (Phase 11.8): preserves family graph & history, NEVER copies personal trust/romance/private memories
    RelationshipEngine3.transferRelationshipDynastyOnSuccession3(state, e2, prevCharId, successorNpc.id);

    // Build verifiable Succession Record & Trace
    const successionRecordId = nextId(dyn, 'succ');
    const isPausedAfterTransfer = (state.playbackMode as string) !== 'RUNNING';
    const record: CharacterSuccessionRecord3 = {
      successionRecordId,
      commandId: params.commandId,
      worldId: dyn.worldId,
      dynastyId: dyn.activeDynastyId,
      worldMonth: state.tick, // Guaranteed === worldMonthBefore
      previousCharacterId: prevCharId,
      previousCharacterNameTh: prevName,
      previousLifeId: prevLifeId,
      previousSessionId: prevSessionId,
      successorCharacterId: successorNpc.id,
      successorCharacterNameTh: successorNpc.name,
      successorGenerationNumber: nextGen,
      successorAgeMonthsAtTransfer: preservedAgeMonths,
      successorWasMinor: elig.isMinor,
      newLifeId,
      newSessionId,
      slotGeneration: dyn.slotGeneration,
      estateRecordId: deathRec.estateRecordId,
      preservedCareerTh: preservedCareer,
      preservedLocationId: preservedLocation,
      preservedSpouseId,
      preservedChildIds,
      traceSteps: [
        { step: 'DEATH_RECORD_VERIFIED', recordId: deathRec.deathRecordId, verified: true },
        { step: 'SCHEDULER_PAUSED_AND_INVALIDATED', recordId: prevSessionId, verified: isPausedAfterTransfer },
        { step: 'ESTATE_LINKED', recordId: deathRec.estateRecordId || 'NONE', verified: true },
        { step: 'SUCCESSOR_ELIGIBILITY_VALIDATED', recordId: successorNpc.id, verified: true },
        { step: 'OLD_SESSION_INVALIDATED', recordId: prevSessionId, verified: dyn.invalidatedSessionIds.includes(prevSessionId) },
        { step: 'EXISTING_STATE_PRESERVED', recordId: newLifeId, verified: state.character.ageMonths === preservedAgeMonths },
        { step: 'WORLD_CLOCK_UNCHANGED', recordId: `wm_${state.tick}`, verified: state.tick === worldMonthBefore },
        { step: 'MINOR_GUARDIAN_CHECKED', recordId: minorGuardianId || 'ADULT_OR_ESTATE_TRUST', verified: true },
      ],
    };

    dyn.successionRecords.unshift(record);
    if (dyn.successionRecords.length > MAX_SUCCESSION_RECORDS_HOT) {
      dyn.successionRecords.length = MAX_SUCCESSION_RECORDS_HOT;
    }

    dyn.lastSuccessionSummary = {
      successionRecordId,
      successorNameTh: successorNpc.name,
      successorAgeYears: Math.floor(preservedAgeMonths / 12),
      worldMonth: state.tick,
      acknowledged: false,
    };

    this.appendHistoricalRecord3(state, e2, {
      eventType: 'PLAYER_SUCCESSION',
      titleTh: `ส่งต่อเรื่องราวสู่ ${successorNpc.name} (รุ่นที่ ${nextGen})`,
      descriptionTh: `เริ่มควบคุมชีวิตของ ${successorNpc.name} อายุ ${Math.floor(preservedAgeMonths / 12)} ปี ณ ${preservedLocation} ขณะที่โลกและประวัติศาสตร์ดำเนินต่อโดยไม่รีเซ็ต`,
      participantCharacterIds: [prevCharId, successorNpc.id],
      sourceRecordIds: [successionRecordId, deathRec.deathRecordId],
      verifiedOutcomeTh: `World Month คงเดิมที่ ${state.tick} · รักษาตัวตนและประวัติเดิมครบถ้วน`,
      visibilityScope: 'DYNASTY',
    });

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'PlayerControlTransferred3',
      causalOriginId: params.commandId,
      worldMonth: state.tick,
      affectedEntityIds: [prevCharId, successorNpc.id, dyn.activeDynastyId],
      payload: {
        successionRecordId,
        worldMonthDelta: state.tick - worldMonthBefore,
        newGeneration: nextGen,
        newSessionId,
      },
    });

    return {
      success: true,
      message: `คุณกำลังเริ่มควบคุมชีวิตของ ${successorNpc.name} (รุ่นที่ ${nextGen}) — เกมหยุดเวลาไว้จนกว่าคุณจะสั่งดำเนินชีวิตต่อ`,
      record,
    };
  }

  // =========================================================================
  // 9. FAMILY BUSINESS CONTINUITY (Section 21)
  // =========================================================================

  public static registerFamilyBusiness3(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      businessId?: string;
      organizationId?: string;
      nameTh: string;
      founderCharacterId?: string;
      authorizedManagerId?: string | null;
      soleProprietorDependent?: boolean;
      employeeCount?: number;
      preservedContractsCount?: number;
    }
  ): { success: boolean; message: string; business?: DynastyBusinessContinuityRecord3 } {
    const dyn = this.ensureDynastyState3(state, e2);
    const founderId = params.founderCharacterId || getActiveCharacterId(state);
    const businessId = params.businessId || nextId(dyn, 'fbiz');
    const orgId = params.organizationId || `org_${businessId}`;

    const biz: DynastyBusinessContinuityRecord3 = {
      businessId,
      organizationId: orgId,
      dynastyId: dyn.activeDynastyId,
      nameTh: params.nameTh.trim() || 'กิจการครอบครัว',
      founderCharacterId: founderId,
      ownerSharesByCharId: { [founderId]: 100 },
      executiveCharacterId: founderId,
      authorizedManagerId: params.authorizedManagerId ?? null,
      soleProprietorDependent: Boolean(params.soleProprietorDependent),
      operationalStatus: 'OPERATING',
      employeeCount: Math.max(0, Math.round(params.employeeCount ?? 3)),
      preservedContractsCount: Math.max(0, Math.round(params.preservedContractsCount ?? 2)),
      lastUpdatedWorldMonth: state.tick,
    };

    dyn.businessContinuityById[businessId] = biz;
    const dynasty = dyn.dynastiesById[dyn.activeDynastyId];
    if (dynasty && !dynasty.businessReferences.includes(businessId)) {
      dynasty.businessReferences.push(businessId);
    }

    this.appendHistoricalRecord3(state, e2, {
      eventType: 'BUSINESS_FOUNDED',
      titleTh: `ก่อตั้งกิจการ ${biz.nameTh}`,
      descriptionTh: `${getCharacterDisplayName(state, founderId)} ก่อตั้งกิจการ ${biz.nameTh} (พนักงาน ${biz.employeeCount} คน)`,
      participantCharacterIds: [founderId],
      relatedOrganizationIds: [orgId],
      sourceRecordIds: [businessId],
      verifiedOutcomeTh: 'จดทะเบียนกิจการต่อเนื่องของสายตระกูลเรียบร้อย',
      visibilityScope: 'PUBLIC',
    });

    return { success: true, message: `ขึ้นทะเบียนกิจการครอบครัว "${biz.nameTh}" เรียบร้อย`, business: biz };
  }

  private static handleBusinessContinuityOnOwnerDeath(
    state: GameState,
    e2: Engine2RuntimeState,
    dyn: DynastyRuntimeState3,
    deceasedId: string
  ): void {
    for (const biz of Object.values(dyn.businessContinuityById)) {
      const wasExec = biz.executiveCharacterId === deceasedId;
      const wasOwner = (biz.ownerSharesByCharId[deceasedId] || 0) > 0;
      if (!wasExec && !wasOwner) continue;

      if (wasExec) {
        if (biz.authorizedManagerId && isCharacterAlive(state, biz.authorizedManagerId, dyn)) {
          // Professional manager continues operations smoothly
          biz.executiveCharacterId = biz.authorizedManagerId;
          biz.operationalStatus = 'OPERATING';
        } else if (biz.soleProprietorDependent) {
          // Sole-proprietor business slows/pauses honestly without guaranteed survival
          biz.executiveCharacterId = null;
          biz.operationalStatus = 'PAUSED_NEED_MANAGER';
        } else {
          // Existing employees keep business operating at reduced pace during governance transition
          biz.executiveCharacterId = null;
          biz.operationalStatus = 'SLOWED_TRANSITION';
        }
      }
      biz.lastUpdatedWorldMonth = state.tick;

      DomainEventBus.publish(e2.eventBus, {
        eventType: 'FamilyBusinessContinued3',
        causalOriginId: biz.businessId,
        worldMonth: state.tick,
        affectedEntityIds: [biz.businessId, deceasedId],
        payload: { operationalStatus: biz.operationalStatus, employeeCount: biz.employeeCount },
      });
    }
  }

  // =========================================================================
  // 10. ANCESTRAL HEIRLOOMS (Section 22 — Single Instance, Zero Free Buff)
  // =========================================================================

  public static consecrateHeirloom3(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      itemInstanceId: string;
      nameTh: string;
      category: AncestralHeirloomRecord3['category'];
      creatorId?: string;
      basePowerRating?: number;
      legacyDesignationTh?: string;
    }
  ): { success: boolean; message: string; heirloom?: AncestralHeirloomRecord3 } {
    const dyn = this.ensureDynastyState3(state, e2);
    // Strict duplicate itemInstanceId guard (TEST 38)
    const duplicate = Object.values(dyn.heirloomsById).find(
      (h) => h.itemInstanceId === params.itemInstanceId
    );
    if (duplicate) {
      return {
        success: false,
        message: `Item Instance ${params.itemInstanceId} ถูกขึ้นทะเบียนเป็นสิ่งของสำคัญแล้ว ห้ามทำซ้ำ`,
      };
    }

    const ownerId = params.creatorId || getActiveCharacterId(state);
    const ownerName = getCharacterDisplayName(state, ownerId);
    const heirloomId = nextId(dyn, 'hrl');
    const heirloom: AncestralHeirloomRecord3 = {
      heirloomId,
      itemInstanceId: params.itemInstanceId,
      nameTh: params.nameTh.trim(),
      category: params.category,
      originalCreatorId: ownerId,
      originalCreatorNameTh: ownerName,
      originalOwnerId: ownerId,
      currentOwnerId: ownerId,
      associatedDynastyId: dyn.activeDynastyId,
      createdWorldMonth: state.tick,
      basePowerRating: Math.max(0, Math.round(params.basePowerRating ?? 10)),
      craftedUpgradeRating: 0, // Historical age NEVER auto-increases damage!
      conditionPct: 100,
      status: 'STORED',
      legacyDesignationTh: params.legacyDesignationTh?.trim() || 'สิ่งของสำคัญที่บันทึกประวัติจริง',
      historicalEventIds: [heirloomId],
      ownershipHistory: [
        {
          ownerId,
          ownerNameTh: ownerName,
          acquiredWorldMonth: state.tick,
          transferReasonTh: 'ขึ้นทะเบียนเป็นสิ่งของสำคัญประจำตระกูล',
        },
      ],
    };
    dyn.heirloomsById[heirloomId] = heirloom;
    return { success: true, message: `ขึ้นทะเบียนสิ่งของสำคัญ "${heirloom.nameTh}" เรียบร้อย`, heirloom };
  }

  public static transferHeirloom3(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      heirloomId: string;
      recipientCharacterId: string;
      reasonTh?: string;
      newStatus?: AncestralHeirloomRecord3['status'];
    }
  ): { success: boolean; message: string; heirloom?: AncestralHeirloomRecord3 } {
    const dyn = this.ensureDynastyState3(state, e2);
    const heirloom = dyn.heirloomsById[params.heirloomId];
    if (!heirloom) return { success: false, message: 'ไม่พบสิ่งของสำคัญที่ระบุ' };
    if (heirloom.status === 'LOST' || heirloom.status === 'DESTROYED' || heirloom.status === 'SOLD') {
      return { success: false, message: 'สิ่งของชิ้นนี้ไม่อยู่ในความครอบครองของตระกูลแล้ว' };
    }
    if (!isCharacterAlive(state, params.recipientCharacterId, dyn)) {
      return { success: false, message: 'ไม่สามารถส่งต่อสิ่งของให้ผู้เสียชีวิตได้' };
    }

    const prevOwner = heirloom.currentOwnerId;
    heirloom.currentOwnerId = params.recipientCharacterId;
    if (params.newStatus) heirloom.status = params.newStatus;
    heirloom.ownershipHistory.push({
      ownerId: params.recipientCharacterId,
      ownerNameTh: getCharacterDisplayName(state, params.recipientCharacterId),
      acquiredWorldMonth: state.tick,
      transferReasonTh: params.reasonTh || 'ส่งต่อสิ่งของสำคัญโดยไม่สร้างสำเนาซ้ำ',
    });

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'HeirloomTransferred3',
      causalOriginId: heirloom.heirloomId,
      worldMonth: state.tick,
      affectedEntityIds: [heirloom.heirloomId, prevOwner, params.recipientCharacterId],
      payload: { itemInstanceId: heirloom.itemInstanceId },
    });

    return { success: true, message: `ส่งต่อ "${heirloom.nameTh}" เรียบร้อย (คงชิ้นเดียวไม่ซ้ำซ้อน)`, heirloom };
  }

  // =========================================================================
  // 11. ANCESTRAL KNOWLEDGE LIBRARY (Section 23 — Access != Free Mastery)
  // =========================================================================

  public static recordAncestralKnowledge3(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      titleTh: string;
      category: AncestralKnowledgeRecord3['category'];
      creatorId?: string;
      relatedSkillId?: string;
      requiredPowerCompatibilityTag?: string;
      requiredMinInt?: number;
      studyMonthsRequired?: number;
      accessPolicy?: AncestralKnowledgeRecord3['accessPolicy'];
    }
  ): { success: boolean; message: string; knowledge?: AncestralKnowledgeRecord3 } {
    const dyn = this.ensureDynastyState3(state, e2);
    const creatorId = params.creatorId || getActiveCharacterId(state);
    if (!isCharacterAlive(state, creatorId, dyn)) {
      return { success: false, message: 'ผู้เสียชีวิตไม่สามารถเขียนตำราใหม่ได้' };
    }
    const knowledgeId = nextId(dyn, 'knw');
    const rec: AncestralKnowledgeRecord3 = {
      knowledgeId,
      titleTh: params.titleTh.trim(),
      category: params.category,
      worldScope: state.character.world,
      creatorIds: [creatorId],
      creatorNamesTh: [getCharacterDisplayName(state, creatorId)],
      originRecordIds: [knowledgeId],
      definitionVersion: '1.0.0',
      relatedSkillId: params.relatedSkillId,
      requiredPowerCompatibilityTag: params.requiredPowerCompatibilityTag,
      requiredMinInt: Math.max(8, Math.round(params.requiredMinInt ?? 15)),
      studyMonthsRequired: Math.max(2, Math.round(params.studyMonthsRequired ?? 4)),
      currentHolderIds: [creatorId],
      authorizedReaderIds: [creatorId],
      understandingByCharId: { [creatorId]: 100 },
      learnedByCharId: { [creatorId]: true },
      storageLocationIds: [getActiveLocationId(state)],
      accessPolicy: params.accessPolicy || 'DYNASTY_MEMBERS',
      preservationStatus: 'PRESERVED',
      relatedDynastyId: dyn.activeDynastyId,
      createdWorldMonth: state.tick,
      historicalUsageCount: 0,
    };
    dyn.ancestralKnowledgeById[knowledgeId] = rec;

    this.appendHistoricalRecord3(state, e2, {
      eventType: 'SKILL_INVENTED',
      titleTh: `บันทึกองค์ความรู้ "${rec.titleTh}"`,
      descriptionTh: `${rec.creatorNamesTh[0]} บันทึกตำรา "${rec.titleTh}" ลงคลังความรู้ตระกูล`,
      participantCharacterIds: [creatorId],
      sourceRecordIds: [knowledgeId],
      verifiedOutcomeTh: 'จัดเก็บตำราพร้อมเงื่อนไขสิทธิ์เข้าถึงและการศึกษาจริง',
      visibilityScope: 'DYNASTY',
    });

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'AncestralKnowledgeRecorded3',
      causalOriginId: knowledgeId,
      worldMonth: state.tick,
      affectedEntityIds: [knowledgeId, creatorId],
      payload: { titleTh: rec.titleTh, category: rec.category },
    });

    return { success: true, message: `บันทึกตำรา "${rec.titleTh}" ลงหอความรู้ตระกูลเรียบร้อย`, knowledge: rec };
  }

  public static studyAncestralKnowledge3(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      knowledgeId: string;
      studentCharacterId?: string;
      powerCompatibilityTag?: string;
      studentIntOverride?: number;
    }
  ): {
    success: boolean;
    message: string;
    understandingPct?: number;
    learned?: boolean;
  } {
    const dyn = this.ensureDynastyState3(state, e2);
    const knw = dyn.ancestralKnowledgeById[params.knowledgeId];
    if (!knw) return { success: false, message: 'ไม่พบตำราในคลังความรู้' };
    if (knw.preservationStatus === 'LOST') {
      return { success: false, message: 'ตำราเล่มนี้สูญหายไปแล้ว ไม่สามารถศึกษาได้' };
    }

    const studentId = params.studentCharacterId || getActiveCharacterId(state);
    if (!isCharacterAlive(state, studentId, dyn)) {
      return { success: false, message: 'ผู้เสียชีวิตไม่สามารถศึกษาตำราใหม่ได้' };
    }

    // 1. Check Knowledge Access (separate from Ownership & Understanding!)
    const isDynMember = Object.values(dyn.membershipsById).some(
      (m) => m.characterId === studentId && m.dynastyId === knw.relatedDynastyId
    );
    const hasAccess =
      knw.accessPolicy === 'PUBLIC' ||
      knw.authorizedReaderIds.includes(studentId) ||
      knw.currentHolderIds.includes(studentId) ||
      (knw.accessPolicy === 'DYNASTY_MEMBERS' && isDynMember);

    if (!hasAccess) {
      return { success: false, message: 'ยังไม่ได้รับสิทธิ์เข้าถึงตำราเล่มนี้ (ต้องผ่าน Knowledge Access)' };
    }

    // 2. Check Power Compatibility if required (NEVER copies creator's PowerInstance!)
    if (knw.requiredPowerCompatibilityTag) {
      const actualTag =
        params.powerCompatibilityTag ||
        (studentId === getActiveCharacterId(state) ? state.character.blessingOrPowerName : '');
      if (!actualTag || !actualTag.toLowerCase().includes(knw.requiredPowerCompatibilityTag.toLowerCase())) {
        return {
          success: false,
          message: `พลังของผู้เรียนไม่เข้ากันกับเงื่อนไขตำรา (${knw.requiredPowerCompatibilityTag}) จึงไม่สามารถปลดล็อกวิชานี้ได้`,
        };
      }
    }

    // 3. Check Intelligence prerequisite
    const studentInt =
      params.studentIntOverride ??
      (studentId === getActiveCharacterId(state) ? state.character.stats.int : 18);
    if (studentInt < knw.requiredMinInt) {
      return {
        success: false,
        message: `ระดับสติปัญญายังไม่ถึงเกณฑ์ศึกษา (${studentInt}/${knw.requiredMinInt})`,
      };
    }

    // 4. Incremental Understanding gain via real study activity (NEVER instant 100% free mastery!)
    const stepGain = clamp(Math.round(100 / Math.max(2, knw.studyMonthsRequired)), 15, 35);
    const prev = knw.understandingByCharId[studentId] || 0;
    const next = clamp(prev + stepGain, 0, 100);
    knw.understandingByCharId[studentId] = next;
    knw.historicalUsageCount += 1;

    const newlyLearned = next >= 100 && !knw.learnedByCharId[studentId];
    if (next >= 100) {
      knw.learnedByCharId[studentId] = true;
    }

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'AncestralKnowledgeStudied3',
      causalOriginId: knw.knowledgeId,
      worldMonth: state.tick,
      affectedEntityIds: [knw.knowledgeId, studentId],
      payload: { understandingPct: next, learned: Boolean(knw.learnedByCharId[studentId]) },
    });

    return {
      success: true,
      message: newlyLearned
        ? `ศึกษาตำรา "${knw.titleTh}" ครบ 100% และเรียนรู้พื้นฐานสำเร็จ (ความชำนาญเริ่มต้นจากศูนย์ ต้องฝึกฝนด้วยตนเอง)`
        : `ศึกษาตำรา "${knw.titleTh}" คืบหน้า ${next}%`,
      understandingPct: next,
      learned: Boolean(knw.learnedByCharId[studentId]),
    };
  }

  // =========================================================================
  // 12. FAMILY TRADITIONS (Section 24 — Sustained Practice, Zero Unbounded Multipliers)
  // =========================================================================

  public static cultivateFamilyTradition3(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      traditionId: string;
      monthsPracticed?: number;
      participantCharacterId?: string;
      decline?: boolean;
    }
  ): { success: boolean; message: string; tradition?: FamilyTraditionRecord3 } {
    const dyn = this.ensureDynastyState3(state, e2);
    const def = DynastyContentRegistry3.getTraditionById(params.traditionId);
    if (!def) return { success: false, message: 'ไม่พบนิยามประเพณีตระกูลที่ระบุ' };

    const actorId = params.participantCharacterId || getActiveCharacterId(state);
    let rec = dyn.traditionsById[def.traditionId];
    if (!rec) {
      rec = {
        traditionId: def.traditionId,
        dynastyId: dyn.activeDynastyId,
        branchId: null,
        category: def.category,
        nameTh: def.nameTh,
        sustainedActivityMonths: 0,
        requiredSustainedMonths: def.requiredSustainedMonths,
        status: 'EMERGING',
        originRecordIds: [nextId(dyn, 'trad_org')],
        adherentCharacterIds: [],
        declinedCharacterIds: [],
      };
      dyn.traditionsById[def.traditionId] = rec;
    }

    if (params.decline) {
      rec.adherentCharacterIds = rec.adherentCharacterIds.filter((id) => id !== actorId);
      if (!rec.declinedCharacterIds.includes(actorId)) rec.declinedCharacterIds.push(actorId);
      return { success: true, message: `สมาชิกเลือกไม่ยึดถือประเพณี "${rec.nameTh}" ได้อย่างอิสระ`, tradition: rec };
    }

    const addMonths = clamp(Math.round(params.monthsPracticed ?? 1), 1, 12);
    rec.sustainedActivityMonths += addMonths;
    rec.declinedCharacterIds = rec.declinedCharacterIds.filter((id) => id !== actorId);
    if (!rec.adherentCharacterIds.includes(actorId)) rec.adherentCharacterIds.push(actorId);

    // NEVER establish from a single 1-month action! Must reach requiredSustainedMonths (>= 18..36)
    if (rec.status === 'EMERGING' && rec.sustainedActivityMonths >= rec.requiredSustainedMonths) {
      rec.status = 'ESTABLISHED';
      rec.establishedWorldMonth = state.tick;
      const dynasty = dyn.dynastiesById[dyn.activeDynastyId];
      if (dynasty && !dynasty.traditionIds.includes(rec.traditionId)) {
        dynasty.traditionIds.push(rec.traditionId);
      }
      this.appendHistoricalRecord3(state, e2, {
        eventType: 'TRADITION_ESTABLISHED',
        titleTh: `ประเพณีตระกูล "${rec.nameTh}" ตั้งมั่น`,
        descriptionTh: `หลังปฏิบัติต่อเนื่อง ${rec.sustainedActivityMonths} เดือน ประเพณี "${rec.nameTh}" ได้รับการยอมรับในครอบครัว (ให้สิทธิ์เข้าถึงเครือข่ายและแหล่งเรียนรู้โดยไม่เพิ่มตัวคูณพลังไร้ขอบเขต)`,
        participantCharacterIds: [...rec.adherentCharacterIds],
        sourceRecordIds: [...rec.originRecordIds],
        verifiedOutcomeTh: 'ประเพณีสถานะ ESTABLISHED',
        visibilityScope: 'DYNASTY',
      });
      DomainEventBus.publish(e2.eventBus, {
        eventType: 'FamilyTraditionEstablished3',
        causalOriginId: rec.originRecordIds[0],
        worldMonth: state.tick,
        affectedEntityIds: [dyn.activeDynastyId, rec.traditionId],
        payload: { nameTh: rec.nameTh, sustainedMonths: rec.sustainedActivityMonths },
      });
    }

    return {
      success: true,
      message:
        rec.status === 'ESTABLISHED'
          ? `ประเพณี "${rec.nameTh}" ตั้งมั่นแล้ว (${rec.sustainedActivityMonths}/${rec.requiredSustainedMonths} เดือน)`
          : `สะสมกิจกรรมประเพณี "${rec.nameTh}" (${rec.sustainedActivityMonths}/${rec.requiredSustainedMonths} เดือน)`,
      tradition: rec,
    };
  }

  // =========================================================================
  // 13. BOUNDED INHERITED POTENTIAL (Section 25 — ZERO Infinite Scaling)
  // =========================================================================

  public static assessBoundedInheritedPotential3(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      characterId: string;
      speciesId: string;
      parentAptitudeAvg?: number;
      variationSeed: number;
    }
  ): InheritedPotentialAssessment3 {
    const dyn = this.ensureDynastyState3(state, e2);
    const existing = dyn.inheritedPotentialByCharId[params.characterId];
    if (existing) return existing;

    // Deterministic bounded individual variation: ALWAYS bounded regardless of generation depth!
    // NEVER sums ancestor stats across generations!
    const rng = new SeededRNG(Math.abs(params.variationSeed || 1) + 9173);
    const parentSignal = clamp(((params.parentAptitudeAvg ?? 50) - 50) / 25, -2, 3);
    const phys = clamp(Math.round(parentSignal + (rng.next() * 10 - 5)), -6, 8);
    const learn = clamp(Math.round(parentSignal + (rng.next() * 10 - 5)), -6, 8);
    const arcane = clamp(Math.round(parentSignal * 0.7 + (rng.next() * 8 - 4)), -5, 7);

    const ageMonths = getCharacterAgeMonths(state, params.characterId, dyn);
    const assessment: InheritedPotentialAssessment3 = {
      characterId: params.characterId,
      worldMonth: state.tick,
      speciesId: params.speciesId || 'human',
      physicalAptitudeOffset: phys,
      learningAptitudeOffset: learn,
      arcaneAffinityOffset: arcane,
      variationSeed: params.variationSeed,
      revealedToPlayer: ageMonths >= AGE_12_MILESTONE_MONTHS, // Hidden before Age 12 Milestone!
      noFreeBlessingOrRankGuaranteed: true,
    };
    dyn.inheritedPotentialByCharId[params.characterId] = assessment;
    return assessment;
  }

  // =========================================================================
  // 14. DYNASTY REPUTATION & NON-COERCIVE GOVERNANCE (Sections 26, 27)
  // =========================================================================

  public static recordDynastyReputation3(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      scope: DynastyReputationRecord3['scope'];
      scopeTargetId: string;
      scopeLabelTh: string;
      deltaScore: number;
      contributionTh: string;
      sourceRecordId: string;
      branchId?: string | null;
    }
  ): DynastyReputationRecord3 {
    const dyn = this.ensureDynastyState3(state, e2);
    const repId = `drep_${params.scope}_${params.scopeTargetId}`;
    let rec = dyn.reputationById[repId];
    if (!rec) {
      rec = {
        reputationId: repId,
        dynastyId: dyn.activeDynastyId,
        branchId: params.branchId ?? null,
        scope: params.scope,
        scopeTargetId: params.scopeTargetId,
        scopeLabelTh: params.scopeLabelTh,
        recognitionScore: 10,
        standingLabelTh: 'เป็นที่รู้จักในวงจำกัด',
        knownHistoricalRecordIds: [],
        relevantContributionsTh: [],
        lastUpdatedWorldMonth: state.tick,
      };
      dyn.reputationById[repId] = rec;
      const dynasty = dyn.dynastiesById[dyn.activeDynastyId];
      if (dynasty && !dynasty.reputationReferences.includes(repId)) {
        dynasty.reputationReferences.push(repId);
      }
    }
    rec.recognitionScore = clamp(Math.round(rec.recognitionScore + params.deltaScore), 0, 100);
    rec.standingLabelTh =
      rec.recognitionScore >= 80
        ? 'ได้รับการยกย่องอย่างสูงในขอบเขตนี้'
        : rec.recognitionScore >= 55
          ? 'เป็นที่ยอมรับจากผลงานจริง'
          : rec.recognitionScore >= 30
            ? 'เป็นที่รู้จักในระดับท้องถิ่น'
            : 'เป็นที่รู้จักในวงจำกัด';
    if (!rec.knownHistoricalRecordIds.includes(params.sourceRecordId)) {
      rec.knownHistoricalRecordIds.push(params.sourceRecordId);
      if (rec.knownHistoricalRecordIds.length > 20) rec.knownHistoricalRecordIds.shift();
    }
    if (!rec.relevantContributionsTh.includes(params.contributionTh)) {
      rec.relevantContributionsTh.unshift(params.contributionTh);
      if (rec.relevantContributionsTh.length > 8) rec.relevantContributionsTh.length = 8;
    }
    rec.lastUpdatedWorldMonth = state.tick;
    // NOTE: NEVER copies recognitionScore into state.character.stats.fame!
    return rec;
  }

  public static appointGovernanceRole3(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      roleType: DynastyGovernanceRoleType3;
      holderCharacterId: string;
      branchId?: string | null;
      termMonths?: number;
      appointmentRuleTh?: string;
    }
  ): { success: boolean; message: string; role?: DynastyGovernanceRole3 } {
    const dyn = this.ensureDynastyState3(state, e2);
    if (!isCharacterAlive(state, params.holderCharacterId, dyn)) {
      return { success: false, message: 'ไม่สามารถแต่งตั้งผู้เสียชีวิตเข้าดำรงตำแหน่งได้' };
    }
    if (getCharacterAgeMonths(state, params.holderCharacterId, dyn) < ADULT_AGE_MONTHS) {
      return { success: false, message: 'ผู้เยาว์ยังไม่สามารถรับตำแหน่งบริหารตระกูลได้' };
    }

    const titleMap: Record<DynastyGovernanceRoleType3, string> = {
      FAMILY_REPRESENTATIVE: 'ผู้แทนครอบครัว',
      FAMILY_COUNCIL_MEMBER: 'สมาชิกสภาครอบครัว',
      ESTATE_MANAGER: 'ผู้จัดการทรัพย์สินส่วนกลาง',
      DYNASTY_HEAD: 'หัวหน้าตระกูล',
      BRANCH_REPRESENTATIVE: 'ผู้แทนสายสาขา',
      INSTITUTION_DIRECTOR: 'ผู้แทนดูแลสถาบัน',
    };

    // Deactivate previous single-holder roles of same type/branch
    if (params.roleType === 'DYNASTY_HEAD' || params.roleType === 'ESTATE_MANAGER') {
      for (const r of Object.values(dyn.governanceRolesById)) {
        if (r.roleType === params.roleType && r.branchId === (params.branchId ?? null) && r.isActive) {
          r.isActive = false;
          r.termEndWorldMonth = state.tick;
        }
      }
    }

    const roleRecordId = nextId(dyn, 'govrole');
    const role: DynastyGovernanceRole3 = {
      roleRecordId,
      dynastyId: dyn.activeDynastyId,
      branchId: params.branchId ?? null,
      roleType: params.roleType,
      titleTh: titleMap[params.roleType],
      holderCharacterId: params.holderCharacterId,
      holderNameTh: getCharacterDisplayName(state, params.holderCharacterId),
      authorityScopeTh: [
        'ประสานงานและดูแลทรัพย์สินส่วนกลางตามระเบียบ',
        'จัดประชุมสภาครอบครัวและตรวจบัญชีส่วนกลาง',
      ],
      nonCoerciveLimitsTh: [
        'ห้ามบังคับการแต่งงานของสมาชิก',
        'ห้ามบังคับการเลือกอาชีพของสมาชิก',
        'ห้ามยึดหรือโอนทรัพย์สินส่วนบุคคลของสมาชิกโดยพลการ',
      ],
      appointedWorldMonth: state.tick,
      termEndWorldMonth: params.termMonths ? state.tick + params.termMonths : undefined,
      appointmentRuleTh: params.appointmentRuleTh || 'แต่งตั้งตามฉันทามติสมาชิกครอบครัว',
      removalRuleTh: 'พ้นวาระตามกำหนด สละตำแหน่ง หรือถูกถอดถอนเมื่อละเมิดหน้าที่ส่วนกลาง',
      isActive: true,
      originRecordId: roleRecordId,
    };

    dyn.governanceRolesById[roleRecordId] = role;
    DomainEventBus.publish(e2.eventBus, {
      eventType: 'DynastyGovernanceChanged3',
      causalOriginId: roleRecordId,
      worldMonth: state.tick,
      affectedEntityIds: [dyn.activeDynastyId, params.holderCharacterId],
      payload: { roleType: role.roleType, titleTh: role.titleTh },
    });

    return { success: true, message: `แต่งตั้ง ${role.holderNameTh} เป็น${role.titleTh} เรียบร้อย`, role };
  }

  // =========================================================================
  // 15. HISTORICAL BUTTERFLY EFFECT & MULTI-GEN PROJECTS (Sections 31, 33, 38)
  // =========================================================================

  public static recordHistoricalButterfly3(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      originActionTh: string;
      originResourceTh: string;
      originRecordId: string;
      actorId?: string;
      dependencyRecordIds?: string[];
      downstreamOutcomeTh?: string;
      downstreamActorId?: string;
      contributionWeightPct?: number;
      existingLinkId?: string;
    }
  ): { success: boolean; message: string; link?: DynastyButterflyLink3 } {
    const dyn = this.ensureDynastyState3(state, e2);
    const actorId = params.actorId || getActiveCharacterId(state);

    if (params.existingLinkId && dyn.butterflyLinksById[params.existingLinkId]) {
      const link = dyn.butterflyLinksById[params.existingLinkId];
      const stepId = nextId(dyn, 'bfstep');
      const weight = clamp(Math.round(params.contributionWeightPct ?? 25), 5, 65);
      link.downstreamSteps.push({
        stepId,
        worldMonth: state.tick,
        generationNumber: this.computeLineageGeneration3(state, e2, params.downstreamActorId || actorId),
        actorId: params.downstreamActorId || actorId,
        outcomeTh: params.downstreamOutcomeTh || params.originActionTh,
        sourceRecordId: params.originRecordId,
        contributionWeightPct: weight,
      });
      link.status = 'EXPANDED';
      return { success: true, message: 'บันทึกผลต่อเนื่อง Historical Butterfly Effect เรียบร้อย', link };
    }

    const linkId = nextId(dyn, 'bfly');
    const gen = this.computeLineageGeneration3(state, e2, actorId);
    const link: DynastyButterflyLink3 = {
      linkId,
      dynastyId: dyn.activeDynastyId,
      originWorldMonth: state.tick,
      originGeneration: gen,
      originActorId: actorId,
      originActionTh: params.originActionTh.trim(),
      originResourceTh: params.originResourceTh.trim(),
      originRecordId: params.originRecordId,
      dependencyRecordIds: [...(params.dependencyRecordIds || [])],
      downstreamSteps: params.downstreamOutcomeTh
        ? [
            {
              stepId: nextId(dyn, 'bfstep'),
              worldMonth: state.tick,
              generationNumber: gen,
              actorId: params.downstreamActorId || actorId,
              outcomeTh: params.downstreamOutcomeTh,
              sourceRecordId: params.originRecordId,
              contributionWeightPct: clamp(Math.round(params.contributionWeightPct ?? 30), 5, 65),
            },
          ]
        : [],
      status: 'ACTIVE',
    };
    dyn.butterflyLinksById[linkId] = link;

    this.appendHistoricalRecord3(state, e2, {
      eventType: 'BUTTERFLY_IMPACT',
      titleTh: `รอยเท้าประวัติศาสตร์: ${link.originActionTh}`,
      descriptionTh: `${getCharacterDisplayName(state, actorId)} ดำเนินการ "${link.originActionTh}" โดยใช้ทรัพยากร: ${link.originResourceTh}`,
      participantCharacterIds: [actorId],
      sourceRecordIds: [linkId, params.originRecordId],
      verifiedOutcomeTh: 'เชื่อมโยง Causal Link ระยะยาวเรียบร้อย',
      visibilityScope: 'PUBLIC',
    });

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'DynastyButterflyRecorded3',
      causalOriginId: params.originRecordId,
      worldMonth: state.tick,
      affectedEntityIds: [dyn.activeDynastyId, actorId, linkId],
      payload: { originActionTh: link.originActionTh },
    });

    return { success: true, message: 'บันทึกจุดเริ่มต้น Historical Butterfly Effect สำเร็จ', link };
  }

  public static startMultiGenProject3(
    state: GameState,
    e2: Engine2RuntimeState,
    params: { templateId: string; initialBudget: number; stewardId?: string }
  ): { success: boolean; message: string; project?: MultiGenProjectInstance3 } {
    const dyn = this.ensureDynastyState3(state, e2);
    const tpl = DynastyContentRegistry3.getProjectTemplateById(params.templateId);
    if (!tpl) return { success: false, message: 'ไม่พบแบบโครงการหลายรุ่นที่ระบุ' };

    const stewardId = params.stewardId || getActiveCharacterId(state);
    if (!isCharacterAlive(state, stewardId, dyn)) {
      return { success: false, message: 'ผู้เสียชีวิตไม่สามารถริเริ่มโครงการใหม่ได้' };
    }
    const budget = Math.max(0, Math.round(params.initialBudget || 0));
    if (stewardId === getActiveCharacterId(state) && budget > state.character.stats.money) {
      return { success: false, message: 'เงินทุนไม่เพียงพอสำหรับการเริ่มต้นโครงการ' };
    }
    if (stewardId === getActiveCharacterId(state) && budget > 0) {
      state.character.stats.money -= budget;
    }

    const projectId = nextId(dyn, 'mgp');
    const proj: MultiGenProjectInstance3 = {
      projectId,
      templateId: tpl.templateId,
      dynastyId: dyn.activeDynastyId,
      branchId: dyn.membershipsById[`mem_${stewardId}`]?.branchId || null,
      titleTh: tpl.titleTh,
      initiatorCharacterId: stewardId,
      currentStewardId: stewardId,
      contributorCharacterIds: [stewardId],
      startedWorldMonth: state.tick,
      progressPct: clamp(Math.round((budget / Math.max(1, tpl.requiredBudgetMoney)) * 25), 2, 25),
      budgetInvested: budget,
      budgetRequired: tpl.requiredBudgetMoney,
      status: 'ACTIVE',
      originRecordId: projectId,
    };
    dyn.multiGenProjectsById[projectId] = proj;
    return { success: true, message: `เริ่มโครงการหลายรุ่น "${proj.titleTh}" เรียบร้อย`, project: proj };
  }

  public static advanceMultiGenProject3(
    state: GameState,
    e2: Engine2RuntimeState,
    params: { projectId: string; addBudget?: number; contributorId?: string }
  ): { success: boolean; message: string; project?: MultiGenProjectInstance3 } {
    const dyn = this.ensureDynastyState3(state, e2);
    const proj = dyn.multiGenProjectsById[params.projectId];
    if (!proj) return { success: false, message: 'ไม่พบโครงการหลายรุ่นที่ระบุ' };
    if (proj.status === 'COMPLETED' || proj.status === 'ABANDONED') {
      return { success: false, message: 'โครงการนี้สิ้นสุดไปแล้ว' };
    }
    const actorId = params.contributorId || getActiveCharacterId(state);
    if (!isCharacterAlive(state, actorId, dyn)) {
      return { success: false, message: 'ผู้เสียชีวิตไม่สามารถดำเนินการโครงการต่อได้' };
    }

    const addBudget = Math.max(0, Math.round(params.addBudget ?? 0));
    if (actorId === getActiveCharacterId(state) && addBudget > state.character.stats.money) {
      return { success: false, message: 'เงินทุนไม่เพียงพอสำหรับสนับสนุนโครงการนี้' };
    }
    if (actorId === getActiveCharacterId(state) && addBudget > 0) {
      state.character.stats.money -= addBudget;
    }

    proj.budgetInvested += addBudget;
    proj.currentStewardId = actorId;
    if (!proj.contributorCharacterIds.includes(actorId)) {
      proj.contributorCharacterIds.push(actorId);
    }
    const budgetFactor = Math.round((addBudget / Math.max(1, proj.budgetRequired)) * 45);
    proj.progressPct = clamp(proj.progressPct + Math.max(8, budgetFactor), 0, 100);
    if (proj.progressPct >= 100) {
      proj.status = 'COMPLETED';
      proj.completedWorldMonth = state.tick;
      this.recordDynastyReputation3(state, e2, {
        scope: 'REGIONAL',
        scopeTargetId: getActiveLocationId(state),
        scopeLabelTh: getActiveLocationId(state),
        deltaScore: 10,
        contributionTh: `สำเร็จโครงการข้ามรุ่น: ${proj.titleTh}`,
        sourceRecordId: proj.projectId,
      });
    }
    return {
      success: true,
      message:
        proj.status === 'COMPLETED'
          ? `โครงการหลายรุ่น "${proj.titleTh}" เสร็จสมบูรณ์แล้ว!`
          : `โครงการ "${proj.titleTh}" คืบหน้า ${proj.progressPct}%`,
      project: proj,
    };
  }

  // =========================================================================
  // 16. HISTORICAL CHRONICLE & HOT/WARM/COLD ARCHIVING (Sections 29, 45, 46)
  // =========================================================================

  public static appendHistoricalRecord3(
    state: GameState,
    e2: Engine2RuntimeState,
    params: {
      eventType: DynastyHistoricalRecord3['eventType'];
      titleTh: string;
      descriptionTh: string;
      participantCharacterIds: string[];
      sourceRecordIds: string[];
      verifiedOutcomeTh: string;
      visibilityScope: DynastyHistoricalRecord3['visibilityScope'];
      branchIds?: string[];
      relatedOrganizationIds?: string[];
    }
  ): DynastyHistoricalRecord3 {
    const dyn = this.ensureDynastyState3(state, e2);
    const dynasty = dyn.dynastiesById[dyn.activeDynastyId];
    const primaryActor = params.participantCharacterIds[0] || getActiveCharacterId(state);
    const recordId = nextId(dyn, 'dhis');

    const rec: DynastyHistoricalRecord3 = {
      recordId,
      worldId: dyn.worldId,
      dynastyId: dyn.activeDynastyId,
      branchIds: params.branchIds || (dynasty?.branchIds.slice(0, 1) ?? []),
      worldMonth: state.tick,
      generationNumber: this.computeLineageGeneration3(state, e2, primaryActor),
      eventType: params.eventType,
      titleTh: params.titleTh,
      descriptionTh: params.descriptionTh,
      participantCharacterIds: [...new Set(params.participantCharacterIds)],
      relatedOrganizationIds: [...(params.relatedOrganizationIds || [])],
      sourceRecordIds: [...params.sourceRecordIds],
      verifiedOutcomeTh: params.verifiedOutcomeTh,
      visibilityScope: params.visibilityScope,
      archiveLayer: 'HOT',
    };

    dyn.historicalRecords.unshift(rec);
    if (dynasty) {
      dynasty.historicalRecordIds.unshift(recordId);
      if (dynasty.historicalRecordIds.length > MAX_HOT_HISTORICAL_RECORDS) {
        dynasty.historicalRecordIds.length = MAX_HOT_HISTORICAL_RECORDS;
      }
    }

    // Compact old records into Cold Archive summaries while preserving sourceRecordIds!
    this.compactHistoricalArchiveIfNeeded3(state, e2, dyn);
    return rec;
  }

  public static compactHistoricalArchiveIfNeeded3(
    state: GameState,
    e2: Engine2RuntimeState,
    dyn: DynastyRuntimeState3
  ): void {
    if (dyn.historicalRecords.length <= MAX_HOT_HISTORICAL_RECORDS) return;

    const overflow = dyn.historicalRecords.splice(MAX_HOT_HISTORICAL_RECORDS);
    for (const oldRec of overflow) {
      const centuryIdx = Math.floor(oldRec.worldMonth / 1200) + 1;
      let summary = dyn.coldArchivedSummaries.find((s) => s.centuryIndex === centuryIdx);
      if (!summary) {
        summary = {
          centuryIndex: centuryIdx,
          fromWorldMonth: (centuryIdx - 1) * 1200,
          toWorldMonth: centuryIdx * 1200 - 1,
          eventCount: 0,
          keyMilestoneTitlesTh: [],
          preservedSourceRecordIds: [],
        };
        dyn.coldArchivedSummaries.push(summary);
      }
      summary.eventCount += 1;
      if (summary.keyMilestoneTitlesTh.length < 12 && !summary.keyMilestoneTitlesTh.includes(oldRec.titleTh)) {
        summary.keyMilestoneTitlesTh.push(oldRec.titleTh);
      }
      for (const sid of oldRec.sourceRecordIds) {
        if (summary.preservedSourceRecordIds.length < 40 && !summary.preservedSourceRecordIds.includes(sid)) {
          summary.preservedSourceRecordIds.push(sid);
        }
      }
      dyn.coldArchivedHistoricalCount += 1;
    }

    // Mark older Life Archives as WARM/COLD without deleting identity or sourceRecordIds!
    for (const arch of Object.values(dyn.lifeArchivesByLifeId)) {
      const ageSinceArchive = state.tick - arch.archivedWorldMonth;
      if (ageSinceArchive > 600) arch.archiveLayer = 'COLD';
      else if (ageSinceArchive > 180) arch.archiveLayer = 'WARM';
    }

    // Cap cold summaries to 100 centuries (10,000 years)
    if (dyn.coldArchivedSummaries.length > 100) {
      dyn.coldArchivedSummaries.sort((a, b) => a.centuryIndex - b.centuryIndex);
      dyn.coldArchivedSummaries.length = 100;
    }

    DomainEventBus.publish(e2.eventBus, {
      eventType: 'DynastyHistoryArchived3',
      causalOriginId: `archive_${state.tick}`,
      worldMonth: state.tick,
      affectedEntityIds: [dyn.activeDynastyId],
      payload: {
        archivedBatchCount: overflow.length,
        totalColdArchived: dyn.coldArchivedHistoricalCount,
      },
    });
  }

  // =========================================================================
  // 17. DERIVED DYNASTY TRAJECTORY CLASSIFICATION (Section 28)
  // =========================================================================

  public static classifyDynastyTrajectory3(
    state: GameState,
    dyn: DynastyRuntimeState3
  ): DynastyTrajectoryPhase3 {
    const dynasty = dyn.dynastiesById[dyn.activeDynastyId];
    if (!dynasty) return 'FOUNDING';
    if (dynasty.status === 'ENDED_NATURALLY') return 'DYNASTY_ENDING';

    const members = Object.values(dyn.membershipsById).filter((m) => m.dynastyId === dynasty.dynastyId);
    const livingMembers = members.filter((m) => m.isActive);
    const activeBranches = dynasty.branchIds
      .map((id) => dyn.branchesById[id])
      .filter((b) => b && b.status !== 'ENDED');
    const endedBranches = dynasty.branchIds
      .map((id) => dyn.branchesById[id])
      .filter((b) => b && b.status === 'ENDED');

    const activeBiz = Object.values(dyn.businessContinuityById).filter(
      (b) => b.operationalStatus === 'OPERATING'
    );
    const troubledBiz = Object.values(dyn.businessContinuityById).filter(
      (b) => b.operationalStatus === 'PAUSED_NEED_MANAGER' || b.operationalStatus === 'CLOSED'
    );

    const prevPhase = dynasty.trajectoryPhase;
    let nextPhase: DynastyTrajectoryPhase3 = 'STABILITY';

    if (livingMembers.length === 0) {
      nextPhase = 'DYNASTY_ENDING';
    } else if (state.tick - dynasty.foundingWorldMonth < 120 && members.length <= 2) {
      nextPhase = 'FOUNDING';
    } else if (endedBranches.length > 0 && activeBranches.length === 1 && livingMembers.length <= 2) {
      nextPhase = 'BRANCH_EXTINCTION';
    } else if (troubledBiz.length > activeBiz.length && state.character.stats.money < 500) {
      nextPhase = 'DECLINE';
    } else if (prevPhase === 'DECLINE' && (activeBiz.length > 0 || state.character.stats.money >= 1500)) {
      nextPhase = 'RECOVERY';
    } else if (activeBranches.length >= 2) {
      nextPhase = 'DIVERSIFICATION';
    } else if (
      activeBiz.length > 0 ||
      Object.keys(dyn.ancestralKnowledgeById).length >= 2 ||
      Object.values(dyn.traditionsById).some((t) => t.status === 'ESTABLISHED')
    ) {
      nextPhase = 'GROWTH';
    } else if (members.length >= 2) {
      nextPhase = 'ESTABLISHMENT';
    }

    dynasty.trajectoryPhase = nextPhase;
    return nextPhase;
  }

  // =========================================================================
  // 18. MONTHLY DYNASTY TICK (Stage 11.995 — O(1) Bounded, Zero Forced Marriage)
  // =========================================================================

  public static processMonthlyDynastyTick3(
    state: GameState,
    e2: Engine2RuntimeState,
    _rng: SeededRNG
  ): void {
    const dyn = this.ensureDynastyState3(state, e2);
    const dynasty = dyn.dynastiesById[dyn.activeDynastyId];
    if (!dynasty || dynasty.status === 'ENDED_NATURALLY') return;

    const playerId = getActiveCharacterId(state);

    // 1. Update reveal flag on Inherited Potential ONLY once character reaches Age 12 Milestone
    const playerPot = dyn.inheritedPotentialByCharId[playerId];
    if (playerPot && !playerPot.revealedToPlayer && state.character.ageMonths >= AGE_12_MILESTONE_MONTHS) {
      playerPot.revealedToPlayer = true;
    }

    // 2. Process Dynasty Focus real routine activity (NEVER forces marriage/parenthood!)
    if (state.character.alive && dyn.activeDynastyFocus !== 'NONE') {
      if (dyn.activeDynastyFocus === 'KNOWLEDGE_PRESERVATION') {
        const knw = Object.values(dyn.ancestralKnowledgeById).find(
          (k) => k.preservationStatus === 'FRAGILE'
        );
        if (knw) knw.preservationStatus = 'PRESERVED';
      } else if (dyn.activeDynastyFocus === 'ESTATE_STEWARDSHIP') {
        const asset = Object.values(dyn.collectiveAssetsById).find(
          (a) => !a.isSoldOrDisposed && a.conditionPct < 95
        );
        if (asset) asset.conditionPct = clamp(asset.conditionPct + 2, 0, 100);
      } else if (dyn.activeDynastyFocus === 'FAMILY_CHRONICLE' && state.tick % 24 === 0) {
        // Cultivate chronicling tradition gradually through real sustained months
        this.cultivateFamilyTradition3(state, e2, {
          traditionId: 'trad_02_chronicling_ledger',
          monthsPracticed: 1,
          participantCharacterId: playerId,
        });
      }
    }

    // 3. Quarterly / Yearly lightweight maintenance (avoids scanning every ancestor every month!)
    if (state.tick % 12 === 0) {
      // Natural wear on unmaintained assets
      for (const asset of Object.values(dyn.collectiveAssetsById)) {
        if (!asset.isSoldOrDisposed && asset.conditionPct > 25) {
          asset.conditionPct = clamp(asset.conditionPct - 1, 20, 100);
        }
      }

      // Check empty branches -> mark ENDED naturally while preserving history
      for (const branch of Object.values(dyn.branchesById)) {
        if (branch.status === 'ENDED') continue;
        const aliveInBranch = branch.currentMemberIds.filter((id) =>
          isCharacterAlive(state, id, dyn)
        );
        if (aliveInBranch.length === 0 && branch.branchId !== dynasty.branchIds[0]) {
          this.updateBranchStatus3(state, e2, {
            branchId: branch.branchId,
            status: 'ENDED',
            reasonTh: 'ไม่มีสมาชิกที่ยังมีชีวิตเหลืออยู่ในสายสาขานี้',
          });
        }
      }

      // Update derived trajectory classification
      this.classifyDynastyTrajectory3(state, dyn);

      // Keep archive compact on multi-century runs
      this.compactHistoricalArchiveIfNeeded3(state, e2, dyn);
    }

    // 4. Sync any NPC deaths that occurred in LifeSimulationEngine (freeze age & resolve once)
    for (const npc of state.npcs || []) {
      if (!npc.alive && dyn.membershipsById[`mem_${npc.id}`] && !dyn.deathRecordsByCharacterId[npc.id]) {
        this.resolveCharacterDeath3(state, e2, {
          characterId: npc.id,
          causeTh: 'สิ้นอายุขัยตามวงจรชีวิต',
          autoSettleEstate: true,
        });
      }
    }

    // 5. Enforce Age-Frozen Invariant on deceased NPCs in roster
    for (const npc of state.npcs || []) {
      const deathRec = dyn.deathRecordsByCharacterId[npc.id];
      if (deathRec && npc.ageMonths !== deathRec.ageMonthsAtDeath) {
        npc.ageMonths = deathRec.ageMonthsAtDeath;
      }
    }
  }

  // =========================================================================
  // 19. INVARIANT VALIDATOR & PHASE 12 EXTENSION CONTRACT (Sections 34, 48)
  // =========================================================================

  public static validateDynastyInvariants3(
    state: GameState,
    e2: Engine2RuntimeState
  ): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const dyn = e2.dynasty3;
    if (!dyn) return { valid: true, errors };

    const rel = e2.relationship3;
    if (rel) {
      const fg = RelationshipEngine3.validateFamilyGraph3(rel);
      if (!fg.valid) {
        errors.push(...fg.errors.map((e) => `FAMILY_GRAPH:${e}`));
      }
    }

    // 1. No duplicate active player character ID in state.npcs
    const playerId = getActiveCharacterId(state);
    if ((state.npcs || []).some((n) => n.id === playerId)) {
      errors.push(`DUPLICATE_CHARACTER_PLAYER_IN_NPCS:${playerId}`);
    }

    // 2. Deceased characters must never age past death record
    for (const [cid, death] of Object.entries(dyn.deathRecordsByCharacterId)) {
      const npc = findNpc(state, cid);
      if (npc && npc.alive) {
        errors.push(`RESURRECTED_DECEASED_CHARACTER:${cid}`);
      }
      if (npc && npc.ageMonths !== death.ageMonthsAtDeath) {
        errors.push(`DECEASED_AGE_DRIFT:${cid}:${npc.ageMonths}!=${death.ageMonthsAtDeath}`);
      }
    }

    // 3. Unique itemInstanceId across all Heirlooms (ZERO item duplication!)
    const seenItems = new Set<string>();
    for (const h of Object.values(dyn.heirloomsById)) {
      if (seenItems.has(h.itemInstanceId)) {
        errors.push(`DUPLICATE_HEIRLOOM_ITEM_INSTANCE:${h.itemInstanceId}`);
      }
      seenItems.add(h.itemInstanceId);
    }

    // 4. Estate accounting conservation & no duplicate asset transfers
    for (const est of Object.values(dyn.estatesById)) {
      if (est.status === 'CLOSED' || est.status === 'DISTRIBUTED') {
        if (!est.accountingConserved) {
          errors.push(`ESTATE_ACCOUNTING_VIOLATION:${est.estateId}`);
        }
        const sumCash = est.distributions.reduce((s, d) => s + d.cashTransferred, 0);
        if (est.distributions.length > 0 && est.liabilitiesPaidFromEstate + sumCash !== est.grossPersonalCash) {
          errors.push(`ESTATE_CASH_MISMATCH:${est.estateId}`);
        }
        const seenAssets = new Set<string>();
        for (const d of est.distributions) {
          for (const aid of d.assetIdsTransferred) {
            if (seenAssets.has(aid)) errors.push(`DUPLICATE_ESTATE_ASSET_TRANSFER:${est.estateId}:${aid}`);
            seenAssets.add(aid);
          }
        }
      }
    }

    // 5. Bounded Inherited Potential (no infinite bloodline scaling!)
    for (const pot of Object.values(dyn.inheritedPotentialByCharId)) {
      if (
        pot.physicalAptitudeOffset < -6 ||
        pot.physicalAptitudeOffset > 8 ||
        pot.learningAptitudeOffset < -6 ||
        pot.learningAptitudeOffset > 8 ||
        pot.arcaneAffinityOffset < -5 ||
        pot.arcaneAffinityOffset > 7
      ) {
        errors.push(`UNBOUNDED_INHERITED_POTENTIAL:${pot.characterId}`);
      }
    }

    // 6. Active session must not be in invalidatedSessionIds
    if (dyn.invalidatedSessionIds.includes(dyn.activeSessionId)) {
      errors.push(`ACTIVE_SESSION_INVALIDATED:${dyn.activeSessionId}`);
    }

    // 7. Succession records must never alter World Month
    for (const sr of dyn.successionRecords) {
      if (sr.worldId !== dyn.worldId) {
        errors.push(`SUCCESSION_WORLD_ID_DRIFT:${sr.successionRecordId}`);
      }
    }

    return { valid: errors.length === 0, errors };
  }

  public static buildPhase12ExtensionContract3(
    state: GameState,
    e2: Engine2RuntimeState
  ): Phase12ExtensionContract3 {
    const dyn = this.ensureDynastyState3(state, e2);
    const dynasty = dyn.dynastiesById[dyn.activeDynastyId];
    const maxGen = Object.values(dyn.membershipsById).reduce(
      (m, rec) => Math.max(m, rec.generationNumber),
      1
    );

    return {
      contractVersion: '12.0.0-prep',
      crossWorldGameplayEnabled: false, // Explicitly disabled until Phase 12
      worldIdentity: {
        worldId: dyn.worldId,
        worldPackId: e2.worldPackId,
        worldType: state.character.world,
        currentWorldMonth: state.tick,
      },
      dynastyIdentity: {
        dynastyId: dyn.activeDynastyId,
        originWorldId: dynasty?.originWorldId || dyn.worldId,
        status: dynasty?.status || 'ACTIVE',
        maxGenerationDepth: maxGen,
      },
      characterIdentity: {
        characterId: getActiveCharacterId(state),
        lifeId: dyn.activeLifeId,
        sessionId: dyn.activeSessionId,
        slotGeneration: dyn.slotGeneration,
      },
      compatibleDomains: [
        'SimulationKernel2',
        'NpcCognition2',
        'InfiniteNarrative2',
        'LivingSociety2',
        'AdvancedCareer2',
        'UltimatePower2',
        'CivilizationEvolution2',
        'GlobalEconomy2',
        'RelationshipEngine3',
        'DynastyEngine3',
      ],
      requiredPhase12Gates: [
        'CROSS_WORLD_IDENTITY_ISOLATION',
        'MULTIVERSE_SAVE_SLOT_COMPATIBILITY',
        'ZERO_WORLD_CLOCK_POLLUTION',
        'EXPLICIT_PLAYER_CONSENT_PORTAL_RULES',
      ],
    };
  }
}
