// =========================================================================
// PHASE 11.9 — DYNASTY READ MODELS & DEVELOPER DIAGNOSTICS (Sections 30, 40-42, 49)
// =========================================================================
// STRICTLY READ-ONLY: zero state mutations, zero hidden potential leaks before Age 12,
// virtualized/paginated Family Tree queries, separation of Player Life Archive from
// In-World NPC Knowledge, and exact Section 41 Thai succession confirmation copy.

import { GameState } from '../../types/game';
import {
  AncestorLegacyProfileView3,
  DynastyDiagnosticsReport3,
  DynastyFamilyTreeQueryOptions3,
  DynastyFocusMode3,
  DynastyHubReadModel3,
  DynastyTimelineEntry3,
  DynastyTrajectoryPhase3,
  DynastyTreeEntry3,
  Engine2RuntimeState,
  PHASE_11_9_DYNASTY_VERSION,
  SuccessorPreview3,
} from '../types';
import { DynastyEngine3 } from './DynastyEngine3';
import { validateDynastyContent3 } from '../packs/DynastyContentPack';
import {
  DYNASTY_STORY_ARCS_36,
  DYNASTY_STORYLET_ARCHETYPES_240,
} from '../packs/DynastyNarrativePack';
import { RelationshipEngine3 } from '../relationship/RelationshipEngine3';

const DYNASTY_FOCUS_OPTIONS: Array<{
  mode: DynastyFocusMode3;
  labelTh: string;
  descriptionTh: string;
}> = [
  { mode: 'NONE', labelTh: 'ดำเนินชีวิตตามธรรมชาติ', descriptionTh: 'ไม่มีแนวทางตระกูลเฉพาะ ไม่บังคับกิจกรรมครอบครัว' },
  { mode: 'FAMILY_STABILITY', labelTh: 'สร้างความมั่นคงให้ครอบครัว', descriptionTh: 'เน้นเสถียรภาพครัวเรือนและการบริหารรายจ่ายรอบคอบ' },
  { mode: 'DESCENDANT_EDUCATION', labelTh: 'สนับสนุนการศึกษาลูกหลาน', descriptionTh: 'เปิดโอกาสการเรียนรู้และแนะนำสถานศึกษาตามงบจริง' },
  { mode: 'KNOWLEDGE_PRESERVATION', labelTh: 'เก็บรักษาองค์ความรู้', descriptionTh: 'บำรุงรักษาตำราและบันทึกศาสตร์ประจำตระกูล' },
  { mode: 'FAMILY_BUSINESS', labelTh: 'พัฒนากิจการครอบครัว', descriptionTh: 'ติดตามความต่อเนื่องของกิจการและผู้จัดการ' },
  { mode: 'SKILL_TRANSMISSION', labelTh: 'ถ่ายทอดวิชาสู่คนรุ่นใหม่', descriptionTh: 'แนะแนวการฝึกฝนให้ผู้ที่สมัครใจเรียนรู้จริง' },
  { mode: 'SUCCESSION_PLANNING', labelTh: 'เตรียมแผนสืบทอดกิจการ', descriptionTh: 'ทบทวนพินัยกรรม กรรมสิทธิ์ และผู้ดูแลผู้เยาว์' },
  { mode: 'ESTATE_STEWARDSHIP', labelTh: 'ดูแลทรัพย์สิน', descriptionTh: 'ซ่อมบำรุงอาคารและทรัพย์สินส่วนกลางตามสภาพจริง' },
  { mode: 'INSTITUTION_SUPPORT', labelTh: 'สนับสนุนสถาบัน', descriptionTh: 'ประสานงานกับสถานศึกษาหรือสถาบันที่ตระกูลเกี่ยวข้อง' },
  { mode: 'FAMILY_TIME', labelTh: 'ใช้เวลาร่วมกับครอบครัว', descriptionTh: 'รักษาสายสัมพันธ์กับสมาชิกในครัวเรือนและสายสาขา' },
  { mode: 'FAMILY_CHRONICLE', labelTh: 'รักษาประวัติครอบครัว', descriptionTh: 'จดบันทึกเหตุการณ์จริงลงจดหมายเหตุสายตระกูล' },
];

const TRAJECTORY_LABEL_TH: Record<DynastyTrajectoryPhase3, string> = {
  FOUNDING: 'ช่วงก่อตั้งสายตระกูล',
  ESTABLISHMENT: 'ช่วงวางรากฐานมั่นคง',
  GROWTH: 'ช่วงเติบโตและสร้างผลงาน',
  STABILITY: 'ช่วงทรงตัวและสงบสุข',
  DIVERSIFICATION: 'ช่วงแตกแขนงหลากหลายเส้นทาง',
  DECLINE: 'ช่วงชะลอตัวและเผชิญความท้าทาย',
  RESTRUCTURING: 'ช่วงปรับโครงสร้างทรัพยากร',
  RECOVERY: 'ช่วงฟื้นฟูด้วยความสามารถจริง',
  BRANCH_EXTINCTION: 'ช่วงบางสายสาขาสิ้นสุดลง',
  DYNASTY_ENDING: 'บทสรุปตามธรรมชาติของสายตระกูล',
};

const MEMBERSHIP_TYPE_TH: Record<string, string> = {
  FOUNDER: 'ผู้ก่อตั้ง',
  BIOLOGICAL_DESCENDANT: 'ทายาทสายเลือด',
  ADOPTIVE_DESCENDANT: 'บุตรบุญธรรม',
  MARRIAGE_AFFILIATED: 'คู่สมรสเข้าตระกูล',
  RECOGNIZED_BRANCH_MEMBER: 'สมาชิกสายสาขา',
  OTHER_VALID: 'สมาชิกตามบันทึก',
};

function formatLifespanTh(birthMonth: number, deathMonth: number | null): string {
  const bYear = Math.floor(birthMonth / 12) + 1;
  if (deathMonth === null) return `ปีโลกที่ ${bYear} – ปัจจุบัน`;
  const dYear = Math.floor(deathMonth / 12) + 1;
  return `ปีโลกที่ ${bYear} – ปีโลกที่ ${dYear}`;
}

export function buildSuccessorPreviews3(
  state: GameState,
  e2: Engine2RuntimeState,
  deceasedCharacterId?: string
): SuccessorPreview3[] {
  const dyn = DynastyEngine3.ensureDynastyState3(state, e2);
  const rel = RelationshipEngine3.ensureRelationshipState3(state, e2);
  const prevId = deceasedCharacterId || state.character.characterId || state.activeCharacterId || 'player_gen_1';
  const eligibleList = DynastyEngine3.getEligiblePlayableSuccessors3(state, e2, prevId);

  return eligibleList.map((item) => {
    const npc = item.npc;
    const ageYears = Math.floor(npc.ageMonths / 12);

    // Find spouse & children of candidate from canonical Family Graph
    let spouseNameTh: string | null = null;
    let childrenCount = 0;
    let guardianNameTh: string | null = null;
    for (const bond of Object.values(rel.familyBondsById)) {
      if (bond.bondType === 'MARRIAGE_SPOUSE' && bond.legalResponsibilityActive) {
        const otherId =
          bond.fromCharacterId === npc.id
            ? bond.toCharacterId
            : bond.toCharacterId === npc.id
              ? bond.fromCharacterId
              : null;
        if (otherId) {
          const sp = (state.npcs || []).find((n) => n.id === otherId);
          spouseNameTh = sp ? sp.name : otherId;
        }
      } else if (
        (bond.bondType === 'BIOLOGICAL_PARENT' || bond.bondType === 'ADOPTIVE_PARENT') &&
        bond.fromCharacterId === npc.id
      ) {
        childrenCount += 1;
      } else if (
        item.isMinor &&
        (bond.bondType === 'BIOLOGICAL_PARENT' ||
          bond.bondType === 'ADOPTIVE_PARENT' ||
          bond.bondType === 'GUARDIAN') &&
        bond.toCharacterId === npc.id &&
        bond.fromCharacterId !== prevId
      ) {
        const gNpc = (state.npcs || []).find((n) => n.id === bond.fromCharacterId && n.alive);
        if (gNpc) guardianNameTh = gNpc.name;
      }
    }

    // NEVER leak hidden pre-Age-12 potential or future outcomes!
    let knownPowerStatusTh = 'ยังไม่ถึงเกณฑ์วัยรับพร/ประเมินพลัง (อายุต่ำกว่า 12 ปี)';
    if (npc.ageMonths >= 144) {
      if (npc.specialization && npc.awakened) {
        knownPowerStatusTh =
          npc.rank && npc.rank !== 'NONE'
            ? `${npc.specialization} (Rank ${npc.rank})`
            : npc.specialization;
      } else if (npc.awakened) {
        knownPowerStatusTh =
          npc.rank && npc.rank !== 'NONE'
            ? `ตื่นพลังแล้วตามประวัติจริง (Rank ${npc.rank})`
            : 'ตื่นพลังแล้วตามประวัติจริง';
      } else {
        knownPowerStatusTh = 'ไม่มีพลังพิเศษ / ยังไม่ตื่นพลัง';
      }
    }

    // Confirmed asset rights (owned or distributed only — NEVER promised future wealth)
    const confirmedAssetRightsTh: string[] = [];
    for (const a of Object.values(dyn.collectiveAssetsById)) {
      if (!a.isSoldOrDisposed && a.ownerCharacterIds.includes(npc.id)) {
        confirmedAssetRightsTh.push(`${a.nameTh} (${a.ownershipTier})`);
      }
    }
    const npcWealth = npc.stats?.wealth ?? 0;
    if (npcWealth > 0) {
      confirmedAssetRightsTh.push(`เงินส่วนบุคคลที่มีอยู่จริง ${Math.round(npcWealth).toLocaleString()} เหรียญ`);
    }

    const activeObligationsTh: string[] = [];
    if (item.isMinor) {
      activeObligationsTh.push(
        guardianNameTh
          ? `อยู่ภายใต้การดูแลของผู้ปกครอง (${guardianNameTh}) จนกว่าจะบรรลุนิติภาวะ`
          : 'ผู้เยาว์ — สิทธิ์ทรัพย์สินอยู่ภายใต้ผู้ดูแลมรดกจนอายุครบ 18 ปี'
      );
    }
    if (childrenCount > 0) {
      activeObligationsTh.push(`มีภาระดูแลบุตรของตนเอง ${childrenCount} คน`);
    }

    const cog = e2.npcCognitionById?.[npc.id];
    const disclosedGoalsTh = cog?.goals?.slice(0, 2).map((g) => g.titleTh) || [
      item.isMinor ? 'เติบโตและเรียนรู้ตามวัย' : `ดำเนินชีวิตในเส้นทาง${npc.careerName || 'ของตนเอง'}`,
    ];

    return {
      characterId: npc.id,
      nameTh: npc.name,
      relationToDeceasedTh: item.relationLabelTh,
      generationNumber: item.generationNumber,
      ageMonths: npc.ageMonths,
      ageYears,
      isMinor: item.isMinor,
      guardianNameTh,
      knownCareerTh: item.isMinor ? 'เยาวชน / วัยเรียน' : npc.careerName || 'พลเมืองอิสระ',
      knownLocationTh: npc.location || state.world?.primaryCityName || 'เมืองหลวง',
      knownPowerStatusTh,
      spouseNameTh,
      childrenCount,
      disclosedGoalsTh,
      confirmedAssetRightsTh:
        confirmedAssetRightsTh.length > 0 ? confirmedAssetRightsTh : ['เริ่มต้นด้วยสถานะชีวิตจริงของตนเอง'],
      activeObligationsTh,
      eligible: true,
      confirmationPromptsTh: [
        `คุณกำลังเริ่มควบคุมชีวิตของ ${npc.name}`,
        'โลกและประวัติศาสตร์ทั้งหมดจะดำเนินต่อ',
        'ตัวละครนี้มีอายุและประสบการณ์ของตนเอง',
      ],
    };
  });
}

export function queryVirtualizedFamilyTree3(
  state: GameState,
  e2: Engine2RuntimeState,
  options: DynastyFamilyTreeQueryOptions3 = {}
): {
  entries: DynastyTreeEntry3[];
  totalMatched: number;
  pageOffset: number;
  pageSize: number;
  availableGenerations: number[];
} {
  const dyn = DynastyEngine3.ensureDynastyState3(state, e2);
  const rel = RelationshipEngine3.ensureRelationshipState3(state, e2);
  const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
  const eligibleIds = new Set(
    DynastyEngine3.getEligiblePlayableSuccessors3(state, e2, playerId).map((s) => s.characterId)
  );

  // Build parent/child/spouse lookup maps once (O(E), never O(N^2))
  const parentsMap = new Map<string, string[]>();
  const childrenMap = new Map<string, string[]>();
  const spousesMap = new Map<string, string[]>();

  for (const bond of Object.values(rel.familyBondsById)) {
    if (bond.bondType === 'BIOLOGICAL_PARENT' || bond.bondType === 'ADOPTIVE_PARENT') {
      const ps = parentsMap.get(bond.toCharacterId) || [];
      if (!ps.includes(bond.fromCharacterId)) ps.push(bond.fromCharacterId);
      parentsMap.set(bond.toCharacterId, ps);

      const cs = childrenMap.get(bond.fromCharacterId) || [];
      if (!cs.includes(bond.toCharacterId)) cs.push(bond.toCharacterId);
      childrenMap.set(bond.fromCharacterId, cs);
    } else if (bond.bondType === 'MARRIAGE_SPOUSE') {
      const sa = spousesMap.get(bond.fromCharacterId) || [];
      if (!sa.includes(bond.toCharacterId)) sa.push(bond.toCharacterId);
      spousesMap.set(bond.fromCharacterId, sa);

      const sb = spousesMap.get(bond.toCharacterId) || [];
      if (!sb.includes(bond.fromCharacterId)) sb.push(bond.fromCharacterId);
      spousesMap.set(bond.toCharacterId, sb);
    }
  }

  const allGenerations = new Set<number>();
  const rawEntries: DynastyTreeEntry3[] = [];
  const searchLower = (options.searchQuery || '').trim().toLowerCase();

  for (const mem of Object.values(dyn.membershipsById)) {
    if (mem.dynastyId !== dyn.activeDynastyId) continue;
    allGenerations.add(mem.generationNumber);

    const cid = mem.characterId;
    const isPlayer = cid === playerId;
    const npc = isPlayer ? undefined : (state.npcs || []).find((n) => n.id === cid);
    const death = dyn.deathRecordsByCharacterId[cid];
    const alive = death ? false : isPlayer ? Boolean(state.character.alive) : Boolean(npc?.alive);
    const ageMonths = death
      ? death.ageMonthsAtDeath
      : isPlayer
        ? state.character.ageMonths
        : npc?.ageMonths ?? 0;
    const nameTh = isPlayer
      ? state.character.name
      : npc?.name || death?.characterNameTh || cid;
    const birthMonth = death ? death.birthWorldMonth : Math.max(0, state.tick - ageMonths);
    const branch = mem.branchId ? dyn.branchesById[mem.branchId] : undefined;

    if (options.generationFilter != null && mem.generationNumber !== options.generationFilter) continue;
    if (options.branchIdFilter && mem.branchId !== options.branchIdFilter) continue;
    if (options.aliveFilter === 'ALIVE' && !alive) continue;
    if (options.aliveFilter === 'DECEASED' && alive) continue;
    if (searchLower && !nameTh.toLowerCase().includes(searchLower) && !cid.toLowerCase().includes(searchLower)) {
      continue;
    }

    const parentIds = parentsMap.get(cid) || [];
    const childIds = childrenMap.get(cid) || [];
    const spouseIds = spousesMap.get(cid) || [];

    rawEntries.push({
      characterId: cid,
      nameTh,
      generationNumber: mem.generationNumber,
      branchId: mem.branchId,
      branchNameTh: branch?.nameTh || 'สายหลัก',
      membershipTypeLabelTh: MEMBERSHIP_TYPE_TH[mem.membershipType] || mem.membershipType,
      relationToActiveTh: isPlayer
        ? 'ตัวละครที่ควบคุมอยู่'
        : parentIds.includes(playerId)
          ? 'บุตร'
          : childIds.includes(playerId)
            ? 'บิดา/มารดา'
            : spouseIds.includes(playerId)
              ? 'คู่สมรส'
              : `สมาชิกรุ่นที่ ${mem.generationNumber}`,
      alive,
      ageYears: Math.floor(ageMonths / 12),
      lifespanLabelTh: formatLifespanTh(birthMonth, death ? death.worldMonth : null),
      knownCareerTh: isPlayer
        ? state.character.careerName || 'พลเมือง'
        : npc?.careerName || 'บันทึกประวัติศาสตร์',
      knownLocationTh: isPlayer
        ? state.character.locationId || state.world?.primaryCityName || 'เมืองหลวง'
        : npc?.location || death?.locationId || 'ไม่ระบุ',
      parentIds,
      childIds,
      spouseIds,
      isCurrentPlayer: isPlayer,
      isEligibleSuccessor: eligibleIds.has(cid),
      hasChildren: childIds.length > 0,
    });
  }

  rawEntries.sort((a, b) =>
    a.generationNumber !== b.generationNumber
      ? a.generationNumber - b.generationNumber
      : a.nameTh.localeCompare(b.nameTh, 'th')
  );

  const pageSize = Math.max(5, Math.min(50, options.pageSize ?? 20));
  const pageOffset = Math.max(0, options.pageOffset ?? 0);
  const sliced = rawEntries.slice(pageOffset, pageOffset + pageSize);

  return {
    entries: sliced,
    totalMatched: rawEntries.length,
    pageOffset,
    pageSize,
    availableGenerations: Array.from(allGenerations).sort((a, b) => a - b),
  };
}

export function buildDynastyHubReadModel3(
  state: GameState,
  e2: Engine2RuntimeState,
  treeQuery: DynastyFamilyTreeQueryOptions3 = {}
): DynastyHubReadModel3 {
  const dyn = DynastyEngine3.ensureDynastyState3(state, e2);
  const activeDynasty = dyn.dynastiesById[dyn.activeDynastyId];
  const playerId = state.character.characterId || state.activeCharacterId || 'player_gen_1';
  const playerGen = DynastyEngine3.computeLineageGeneration3(state, e2, playerId);

  const allMembers = Object.values(dyn.membershipsById).filter((m) => m.dynastyId === dyn.activeDynastyId);
  const livingMembers = allMembers.filter((m) => m.isActive).length;
  const maxGen = allMembers.reduce((mx, m) => Math.max(mx, m.generationNumber), 1);

  const branches = Object.values(dyn.branchesById).filter((b) => b.dynastyId === dyn.activeDynastyId);
  const activeBranches = branches.filter((b) => b.status !== 'ENDED').length;

  // Ancestor Legacy Profiles (strictly separating Player Life Archive from In-World Public Knowledge)
  const ancestors: AncestorLegacyProfileView3[] = Object.values(dyn.lifeArchivesByLifeId)
    .sort((a, b) => a.generationNumber - b.generationNumber || a.birthWorldMonth - b.birthWorldMonth)
    .map((arch) => ({
      archiveId: arch.archiveId,
      characterId: arch.characterId,
      nameTh: arch.nameTh,
      generationNumber: arch.generationNumber,
      lifespanLabelTh: formatLifespanTh(arch.birthWorldMonth, arch.deathWorldMonth),
      ageAtDeathYears: arch.deathWorldMonth !== null ? Math.floor(arch.ageMonthsAtArchive / 12) : null,
      wasPlayerControlled: arch.wasPlayerControlled,
      careerHistoryTh: arch.careerHistoryTh,
      powerSummaryTh: arch.powerSummaryTh,
      achievementsTh: arch.achievementsTh,
      createdKnowledgeTitlesTh: arch.createdKnowledgeIds
        .map((kid) => dyn.ancestralKnowledgeById[kid]?.titleTh)
        .filter((t): t is string => Boolean(t)),
      foundedBusinessNamesTh: arch.foundedBusinessIds
        .map((bid) => dyn.businessContinuityById[bid]?.nameTh)
        .filter((t): t is string => Boolean(t)),
      historicalImpactSummaryTh: arch.historicalImpactSummaryTh,
      inWorldPublicKnowledgeOnlyTh: [
        `${arch.nameTh} (รุ่นที่ ${arch.generationNumber}) — ${arch.highestCareerLabelTh}`,
        ...arch.achievementsTh,
      ],
      sourceRecordIds: arch.sourceRecordIds,
    }));

  const activeWill =
    Object.values(dyn.willsById).find(
      (w) => w.creatorCharacterId === playerId && w.status === 'ACTIVE'
    ) || null;

  const estates = Object.values(dyn.estatesById).sort((a, b) => b.createdWorldMonth - a.createdWorldMonth);
  const pendingEstates = estates.filter((e) => e.status !== 'CLOSED' && e.status !== 'DISTRIBUTED');
  const settledEstates = estates.filter((e) => e.status === 'CLOSED' || e.status === 'DISTRIBUTED');

  const accessibleAssets = Object.values(dyn.collectiveAssetsById).filter(
    (a) =>
      !a.isSoldOrDisposed &&
      (a.ownershipTier === 'DYNASTY' ||
        a.ownershipTier === 'HOUSEHOLD' ||
        a.ownerCharacterIds.includes(playerId) ||
        a.accessCharacterIds.includes(playerId))
  );

  const timeline: DynastyTimelineEntry3[] = dyn.historicalRecords.slice(0, 60).map((rec) => {
    let scopeLevel: DynastyTimelineEntry3['scopeLevel'] = 'DYNASTY';
    if (rec.eventType === 'DEATH' || rec.eventType === 'CAREER_MILESTONE') scopeLevel = 'PERSONAL_LIFE';
    else if (rec.eventType === 'PLAYER_SUCCESSION' || rec.eventType === 'BIRTH') scopeLevel = 'GENERATION';
    else if (rec.eventType === 'BRANCH_CREATED' || rec.eventType === 'BRANCH_ENDED') scopeLevel = 'FAMILY_BRANCH';
    else if (rec.eventType === 'BUTTERFLY_IMPACT') scopeLevel = 'WORLD_ERA';
    return {
      recordId: rec.recordId,
      worldMonth: rec.worldMonth,
      worldYear: Math.floor(rec.worldMonth / 12) + 1,
      generationNumber: rec.generationNumber,
      scopeLevel,
      titleTh: rec.titleTh,
      descriptionTh: rec.descriptionTh,
      verifiedOutcomeTh: rec.verifiedOutcomeTh,
      sourceRecordIds: rec.sourceRecordIds,
    };
  });

  const knowledgeList = Object.values(dyn.ancestralKnowledgeById);
  const heirlooms = Object.values(dyn.heirloomsById);
  const traditions = Object.values(dyn.traditionsById);
  const businesses = Object.values(dyn.businessContinuityById);
  const governanceRoles = Object.values(dyn.governanceRolesById).filter((r) => r.isActive);
  const reputations = Object.values(dyn.reputationById);
  const multiGenProjects = Object.values(dyn.multiGenProjectsById);
  const butterflyLinks = Object.values(dyn.butterflyLinksById);
  const storyThreads = Object.values(dyn.storyThreadsById);

  return {
    worldMonth: state.tick,
    worldYear: Math.floor(state.tick / 12) + 1,
    activeDynasty,
    activePlayerCharacterId: playerId,
    activePlayerGeneration: playerGen,
    activeDynastyFocus: dyn.activeDynastyFocus,
    availableFocusOptions: DYNASTY_FOCUS_OPTIONS,
    summaryMetrics: {
      totalMembers: allMembers.length,
      livingMembers,
      deceasedMembers: Math.max(0, allMembers.length - livingMembers),
      maxGenerationDepth: maxGen,
      activeBranchCount: activeBranches,
      totalBranchCount: branches.length,
      preservedKnowledgeCount: knowledgeList.filter((k) => k.preservationStatus !== 'LOST').length,
      heirloomCount: heirlooms.filter((h) => h.status !== 'LOST' && h.status !== 'DESTROYED').length,
      activeTraditionCount: traditions.filter((t) => t.status === 'ESTABLISHED').length,
      activeBusinessCount: businesses.filter((b) => b.operationalStatus === 'OPERATING').length,
      collectiveAssetsCount: accessibleAssets.length,
      historicalRecordCount: dyn.historicalRecords.length + dyn.coldArchivedHistoricalCount,
    },
    familyTreePage: queryVirtualizedFamilyTree3(state, e2, treeQuery),
    branches,
    ancestors,
    successorPreviews: buildSuccessorPreviews3(state, e2, playerId),
    activeWill,
    pendingEstates,
    settledEstates,
    accessibleAssets,
    familyBusinesses: businesses,
    ancestralKnowledge: knowledgeList,
    traditions,
    governanceRoles,
    heirlooms,
    reputations,
    multiGenProjects,
    butterflyLinks,
    storyThreads,
    timeline,
    trajectoryLabelTh: TRAJECTORY_LABEL_TH[activeDynasty.trajectoryPhase] || activeDynasty.trajectoryPhase,
    lastSuccessionSummary: dyn.lastSuccessionSummary,
  };
}

export function buildDynastyDiagnosticsReport3(
  state: GameState,
  e2: Engine2RuntimeState
): DynastyDiagnosticsReport3 {
  const dyn = DynastyEngine3.ensureDynastyState3(state, e2);
  const rel = RelationshipEngine3.ensureRelationshipState3(state, e2);
  const contentVal = validateDynastyContent3();
  const invVal = DynastyEngine3.validateDynastyInvariants3(state, e2);
  const fgVal = RelationshipEngine3.validateFamilyGraph3(rel);

  const estates = Object.values(dyn.estatesById);
  const settledEstates = estates.filter((e) => e.status === 'CLOSED' || e.status === 'DISTRIBUTED');
  const pendingEstates = estates.filter((e) => e.status !== 'CLOSED' && e.status !== 'DISTRIBUTED');
  const conservedEstates = settledEstates.filter((e) => e.accountingConserved).length;

  const seenHeirloomItems = new Set<string>();
  let dupHeirlooms = 0;
  for (const h of Object.values(dyn.heirloomsById)) {
    if (seenHeirloomItems.has(h.itemInstanceId)) dupHeirlooms += 1;
    seenHeirloomItems.add(h.itemInstanceId);
  }

  let dupAssets = 0;
  for (const est of settledEstates) {
    const seen = new Set<string>();
    for (const d of est.distributions) {
      for (const aid of d.assetIdsTransferred) {
        if (seen.has(aid)) dupAssets += 1;
        seen.add(aid);
      }
    }
  }

  const storyletsCommon = DYNASTY_STORYLET_ARCHETYPES_240.filter((s) => s.worldScope === 'common').length;
  const storyletsIsekai = DYNASTY_STORYLET_ARCHETYPES_240.filter((s) => s.worldScope === 'isekai').length;
  const storyletsHunter = DYNASTY_STORYLET_ARCHETYPES_240.filter((s) => s.worldScope === 'hunter').length;
  const storyArcsCommon = DYNASTY_STORY_ARCS_36.filter((a) => a.worldScope === 'common').length;
  const storyArcsIsekai = DYNASTY_STORY_ARCS_36.filter((a) => a.worldScope === 'isekai').length;
  const storyArcsHunter = DYNASTY_STORY_ARCS_36.filter((a) => a.worldScope === 'hunter').length;

  const hotRecords = dyn.historicalRecords.filter((r) => r.archiveLayer === 'HOT').length;
  const warmRecords = dyn.historicalRecords.filter((r) => r.archiveLayer === 'WARM').length;

  return {
    version: PHASE_11_9_DYNASTY_VERSION,
    worldMonth: state.tick,
    contentCounts: {
      ...contentVal.counts,
      storyletsCommon,
      storyletsIsekai,
      storyletsHunter,
      storyletsTotal: DYNASTY_STORYLET_ARCHETYPES_240.length,
      storyArcsCommon,
      storyArcsIsekai,
      storyArcsHunter,
      storyArcsTotal: DYNASTY_STORY_ARCS_36.length,
    },
    contentValidation: { valid: contentVal.valid, errors: contentVal.errors },
    runtimeInvariants: invVal,
    familyGraphValidation: fgVal,
    identityAndSessionGuard: {
      worldId: dyn.worldId,
      activeDynastyId: dyn.activeDynastyId,
      activeCharacterId: state.character.characterId || state.activeCharacterId || 'player_gen_1',
      activeLifeId: dyn.activeLifeId,
      activeSessionId: dyn.activeSessionId,
      slotGeneration: dyn.slotGeneration,
      invalidatedSessionsCount: dyn.invalidatedSessionIds.length,
    },
    estateAccountingMetrics: {
      totalEstates: estates.length,
      settledEstates: settledEstates.length,
      pendingEstates: pendingEstates.length,
      conservedEstates,
      duplicateAssetsDetected: dupAssets,
      duplicateHeirloomsDetected: dupHeirlooms,
    },
    archiveMetrics: {
      hotRecords,
      warmRecords,
      coldRecords: dyn.coldArchivedHistoricalCount,
      coldCenturySummaries: dyn.coldArchivedSummaries.length,
      lifeArchivesCount: Object.keys(dyn.lifeArchivesByLifeId).length,
    },
    recentSuccessions: dyn.successionRecords.slice(0, 12),
  };
}
