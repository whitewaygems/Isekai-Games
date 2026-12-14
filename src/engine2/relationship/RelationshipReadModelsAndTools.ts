import { GameState } from '../../types/game';
import {
  Engine2RuntimeState,
  FamilyBondType3,
  FamilyTreeNodeReadModel3,
  ObservableNpcRelationshipCard3,
  PHASE_11_8_RELATIONSHIP_VERSION,
  RelationshipDiagnosticsReport3,
  RelationshipEdge3,
  RelationshipHubCategory3,
  RelationshipHubReadModel3,
  RelationshipRuntimeState3,
  RelationshipTimelineEntry3,
  RomanticLifecycleStatus3,
  SocialCircleType3,
  SocialFocusMode3,
} from '../types';
import {
  getPlayerCharacterId,
  getWorldMonth,
  makeCanonicalPairKey,
  makeDirectedEdgeKey,
  RelationshipEngine3,
} from './RelationshipEngine3';
import {
  CONFLICT_RECONCILIATION_PATTERNS_30,
  CONTEXTUAL_DIALOGUE_FAMILIES_60,
  FAMILY_INTERACTION_ARCHETYPES_40,
  RelationshipContentRegistry3,
  SHARED_EXPERIENCE_ARCHETYPES_40,
  SOCIAL_CIRCLE_ARCHETYPES_24,
  SOCIAL_COMMITMENT_TEMPLATES_30,
  SOCIAL_INTERACTION_ARCHETYPES_48,
} from '../packs/RelationshipSocialContentPack';
import {
  RELATIONSHIP_STORY_ARCS_36,
  RELATIONSHIP_STORYLET_ARCHETYPES_240,
} from '../packs/RelationshipNarrativePack';

const ROMANTIC_STATUS_LABELS_TH: Record<RomanticLifecycleStatus3, string> = {
  SINGLE: 'โสด',
  GETTING_TO_KNOW: 'กำลังทำความรู้จัก',
  MUTUAL_ROMANTIC_INTEREST: 'สนใจซึ่งกันและกัน',
  DATING: 'กำลังคบหาดูใจ',
  COMMITTED_RELATIONSHIP: 'คู่รักที่ตกลงใช้ชีวิตร่วมกัน',
  ENGAGED: 'หมั้นหมาย',
  MARRIED: 'สมรส',
  SEPARATED: 'แยกกันอยู่',
  FORMER_PARTNERS: 'อดีตคู่รัก',
  WIDOWED: 'คู่สมรสจากไป',
};

const FAMILY_BOND_LABELS_TH: Record<FamilyBondType3, string> = {
  BIOLOGICAL_PARENT: 'บิดา/มารดา',
  BIOLOGICAL_CHILD: 'บุตร',
  ADOPTIVE_PARENT: 'ผู้ปกครองบุญธรรม',
  ADOPTIVE_CHILD: 'บุตรบุญธรรม',
  SIBLING: 'พี่น้อง',
  GRANDPARENT: 'ปู่ย่าตายาย',
  GRANDCHILD: 'หลาน',
  UNCLE_AUNT: 'ลุงป้าน้าอา',
  COUSIN: 'ลูกพี่ลูกน้อง',
  MARRIAGE_SPOUSE: 'คู่สมรส',
  STEP_FAMILY: 'ครอบครัวผสม',
  GUARDIAN: 'ผู้ปกครองตามกฎหมาย',
  IN_LAW: 'ญาติฝ่ายคู่สมรส',
};

const CIRCLE_TYPE_LABELS_TH: Record<SocialCircleType3, string> = {
  CHILDHOOD_FRIENDS: 'กลุ่มเพื่อนวัยเด็ก',
  CLASSMATES: 'เพื่อนร่วมชั้น',
  CLUB: 'ชมรม',
  HOBBY_GROUP: 'กลุ่มงานอดิเรก',
  RESEARCH_CIRCLE: 'กลุ่มนักวิจัย',
  PROFESSIONAL_GUILD_CIRCLE: 'เครือข่ายวิชาชีพ',
  HUNTER_TEAM: 'ทีมฮันเตอร์',
  ADVENTURER_PARTY: 'กลุ่มนักผจญภัย',
  ARCANE_CIRCLE: 'ชุมชนเวทมนตร์',
  EXTENDED_FAMILY_CIRCLE: 'กลุ่มครอบครัวและเครือญาติ',
};

const PROPOSAL_TYPE_LABELS_TH: Record<string, string> = {
  FRIENDSHIP_COMMITMENT: 'ข้อตกลงมิตรภาพ',
  ROMANTIC_DATING: 'ขอคบหาดูใจ (ผู้ใหญ่)',
  COMMITTED_PARTNERSHIP: 'ขอตกลงเป็นคู่ชีวิต',
  ENGAGEMENT: 'ขอหมั้นหมาย',
  MARRIAGE: 'ขอแต่งงานตามกฎหมาย',
  MENTORSHIP: 'ขอเป็นอาจารย์/ลูกศิษย์',
  PROFESSIONAL_PARTNERSHIP: 'ขอร่วมเป็นหุ้นส่วนวิชาชีพ',
  SHARED_HOUSEHOLD: 'ขอวางแผนที่อยู่อาศัยร่วมกัน',
  AGREEMENT_CHANGE: 'ขอปรับปรุงข้อตกลงเดิม',
};

const ALL_FOCUS_OPTIONS: Array<{ mode: SocialFocusMode3; labelTh: string; descriptionTh: string; minAgeMonths: number }> = [
  { mode: 'NONE', labelTh: 'ตามธรรมชาติของชีวิต', descriptionTh: 'ดำเนินชีวิตตามตารางปกติโดยไม่เน้นกิจกรรมสังคมเป็นพิเศษ', minAgeMonths: 0 },
  { mode: 'FAMILY_TIME', labelTh: 'ใช้เวลากับครอบครัว', descriptionTh: 'จัดสรรเวลาเยี่ยมเยียนและพูดคุยกับสมาชิกครอบครัวอย่างสม่ำเสมอ', minAgeMonths: 36 },
  { mode: 'MAINTAIN_FRIENDSHIPS', labelTh: 'รักษามิตรภาพ', descriptionTh: 'ติดต่อและดูแลความสัมพันธ์กับเพื่อนที่รู้จักจริงตามระยะทาง', minAgeMonths: 60 },
  { mode: 'COMMUNITY_SOCIAL', labelTh: 'ทำกิจกรรมทางสังคม', descriptionTh: 'เข้าร่วมชมรมและกิจกรรมชุมชนตามช่วงวัย', minAgeMonths: 84 },
  { mode: 'PROFESSIONAL_NETWORK', labelTh: 'สร้างเครือข่ายวิชาชีพ', descriptionTh: 'ประสานงานกับเพื่อนร่วมงานและหุ้นส่วนอย่างมืออาชีพ', minAgeMonths: 192 },
  { mode: 'CARE_EXISTING_BONDS', labelTh: 'ดูแลความสัมพันธ์ที่มีอยู่', descriptionTh: 'ประคองความคุ้นเคยกับคนสำคัญโดยไม่บังคับตัดสินใจแทนผู้เล่น', minAgeMonths: 120 },
  { mode: 'LEARN_FROM_MENTOR', labelTh: 'เรียนรู้จากอาจารย์', descriptionTh: 'ทุ่มเทเวลาฝึกปฏิบัติตามหลักสูตรของอาจารย์ที่มีอยู่จริง', minAgeMonths: 120 },
  { mode: 'TEACH_AND_MENTOR', labelTh: 'ถ่ายทอดความรู้', descriptionTh: 'แบ่งเวลาให้คำแนะนำลูกศิษย์หรือคนรุ่นใหม่', minAgeMonths: 216 },
  { mode: 'PARENTING_ACTIVITIES', labelTh: 'ทำกิจกรรมกับบุตร', descriptionTh: 'สนับสนุนการเรียนรู้และรับฟังความสนใจของบุตรหลาน', minAgeMonths: 216 },
  { mode: 'SOLO_PERSONAL_TIME', labelTh: 'พักผ่อนและใช้ชีวิตส่วนตัว', descriptionTh: 'เลือกใช้เวลาสงบเพื่อพัฒนาตนเองโดยไม่มีบทลงโทษ', minAgeMonths: 120 },
];

/**
 * Strictly READ-ONLY derived Read Models & Developer Tools for Phase 11.8 (Sections 42-44 & 54).
 * CRITICAL CONTRACT:
 * - Zero state mutation, zero RNG mutation, zero Memory creation when opening UI or Timeline!
 * - Production UI Read Model NEVER leaks hidden NPC personality, private goals, private memories,
 *   or hidden romanticInterest!
 */
export class RelationshipReadModelsAndTools3 {
  public static buildRelationshipHubReadModel3(
    state: GameState,
    e2: Engine2RuntimeState
  ): RelationshipHubReadModel3 {
    const wm = getWorldMonth(state);
    const playerId = getPlayerCharacterId(state);
    const playerAgeMonths = state.character.ageMonths;
    const playerAgeYears = Math.floor(playerAgeMonths / 12);
    const rel = e2.relationship3;

    const categoryCounts: Record<RelationshipHubCategory3, number> = {
      FAMILY: 0,
      FRIENDS: 0,
      PARTNER: 0,
      MENTOR_STUDENT: 0,
      COLLEAGUES: 0,
      PARTNERSHIPS: 0,
      RIVALS: 0,
      ACQUAINTANCES: 0,
      SOCIAL_CIRCLES: 0,
    };

    const availableSocialFocusOptions = ALL_FOCUS_OPTIONS
      .filter((opt) => playerAgeMonths >= opt.minAgeMonths)
      .map(({ mode, labelTh, descriptionTh }) => ({ mode, labelTh, descriptionTh }));

    if (!rel) {
      return {
        worldMonth: wm,
        playerCharacterId: playerId,
        playerAgeYears,
        activeSocialFocus: 'NONE',
        availableSocialFocusOptions,
        categoryCounts,
        cards: [],
        socialCircles: [],
        activeCommitments: [],
        pendingProposalsForPlayer: [],
        timeline: [],
        familyTree: [],
        householdProfile: {
          householdNameTh: `ครัวเรือน${state.character.name}`,
          memberNamesTh: [state.character.name],
          memberCount: 1,
          sharedResourcesSummaryTh: 'จัดการทรัพย์สินส่วนบุคคลตามปกติ',
          activeResponsibilitiesTh: [],
          sharedGoalsTh: ['ดูแลความเป็นอยู่และการเติบโตตามช่วงวัย'],
        },
      };
    }

    const playerActor = RelationshipEngine3.lookupActor(state, playerId);
    const cards: ObservableNpcRelationshipCard3[] = [];

    // Build observable cards ONLY for characters the player genuinely knows or has an edge/family bond with
    const knownNpcIds = new Set<string>();
    for (const npc of state.npcs) {
      if (npc.knownToPlayer !== false) knownNpcIds.add(npc.id);
    }
    for (const e of Object.values(rel.edgesByKey)) {
      if (e.subjectCharacterId === playerId) knownNpcIds.add(e.targetCharacterId);
    }
    for (const b of Object.values(rel.familyBondsById)) {
      if (b.fromCharacterId === playerId) knownNpcIds.add(b.toCharacterId);
      if (b.toCharacterId === playerId) knownNpcIds.add(b.fromCharacterId);
    }

    for (const npcId of knownNpcIds) {
      if (npcId === playerId) continue;
      const npc = state.npcs.find((n) => n.id === npcId);
      if (!npc) continue;

      const edgeP2N = rel.edgesByKey[makeDirectedEdgeKey(playerId, npcId)];
      const [, , pairKey] = makeCanonicalPairKey(playerId, npcId);
      const mutual = rel.mutualByPairKey[pairKey];

      const categories = this.classifyObservableCategories(rel, playerId, npcId, edgeP2N, mutual);
      for (const c of categories) {
        categoryCounts[c]++;
      }

      const sharedCount = Object.values(rel.sharedExperiencesById).filter(
        (exp) => exp.participantIds.includes(playerId) && exp.participantIds.includes(npcId)
      ).length;

      const activeCommitCount = Object.values(rel.commitmentsById).filter(
        (c) =>
          (c.currentStatus === 'ACCEPTED' || c.currentStatus === 'IN_PROGRESS') &&
          c.participantIds.includes(playerId) &&
          c.participantIds.includes(npcId)
      ).length;

      const hasOpenConflict = Object.values(rel.conflictsById).some(
        (cnf) =>
          (cnf.status === 'OPEN' || cnf.status === 'COOLING_OFF') &&
          cnf.participantIds.includes(playerId) &&
          cnf.participantIds.includes(npcId)
      );

      // Qualitative observable description (NEVER exposes hidden NPC stats, private memories, or hidden romanticInterest!)
      const qualitativeSummaryTh = this.buildQualitativeSummaryTh(edgeP2N, mutual, hasOpenConflict, wm);
      const relationshipLabelTh = this.buildPrimaryRoleLabelTh(rel, playerId, npcId, edgeP2N, mutual);

      const monthsAgo = edgeP2N ? Math.max(0, wm - edgeP2N.lastInteractionMonth) : 0;
      const lastContactLabelTh =
        !edgeP2N
          ? 'ยังไม่มีบันทึกการติดต่อล่าสุด'
          : monthsAgo === 0
            ? 'ติดต่อกันในเดือนนี้'
            : monthsAgo < 12
              ? `ติดต่อล่าสุดเมื่อ ${monthsAgo} เดือนก่อน`
              : `ติดต่อล่าสุดเมื่อ ${Math.floor(monthsAgo / 12)} ปีก่อน`;

      const birthYear = Math.max(1, Math.floor((npc.birthWorldMonth ?? Math.max(0, wm - npc.ageMonths)) / 12) + 1);
      const lifeSpanLabelTh = npc.alive
        ? `ยังมีชีวิต (อายุ ${Math.floor(npc.ageMonths / 12)} ปี)`
        : `เสียชีวิตแล้ว (ปีโลก ${birthYear}–${Math.max(birthYear, Math.floor((npc.deathTick ?? wm) / 12) + 1)})`;

      const publicFactsTh: string[] = [];
      if (npc.factionName && npc.factionName !== 'ไม่มีสังกัด') {
        publicFactsTh.push(`สังกัดที่ทราบ: ${npc.factionName}`);
      }
      if (npc.rank && npc.rank !== 'NONE') {
        publicFactsTh.push(`ระดับสาธารณะ: ${npc.rank}`);
      }

      const npcActor = RelationshipEngine3.lookupActor(state, npcId);
      const availableChannels =
        playerActor && npcActor && npc.alive
          ? RelationshipEngine3.getAvailableChannels(state, playerActor, npcActor)
          : [];

      const canProposeAdultRomance =
        npc.alive &&
        playerAgeMonths >= 216 &&
        npc.ageMonths >= 216 &&
        !categories.includes('FAMILY') &&
        (!mutual || mutual.romanticStatus === 'SINGLE' || mutual.romanticStatus === 'GETTING_TO_KNOW' || mutual.romanticStatus === 'MUTUAL_ROMANTIC_INTEREST');

      cards.push({
        characterId: npc.id,
        nameTh: npc.name,
        knownAgeYears: Math.floor(npc.ageMonths / 12),
        alive: npc.alive && !npc.isDead,
        lifeSpanLabelTh,
        knownCareerTh: npc.careerName || 'ไม่ทราบอาชีพชัดเจน',
        knownLocationTh: npc.location || 'ไม่ทราบสถานที่ล่าสุด',
        categories,
        relationshipLabelTh,
        qualitativeSummaryTh,
        mutualStatusTh: mutual ? ROMANTIC_STATUS_LABELS_TH[mutual.romanticStatus] : undefined,
        sharedExperienceCount: sharedCount,
        activeCommitmentCount: activeCommitCount,
        hasOpenConflict,
        lastContactLabelTh,
        publicFactsTh,
        availableChannels,
        canProposeAdultRomance,
      });
    }

    // Social Circles
    const socialCircles = Object.values(rel.socialCirclesById).map((c) => {
      const memberNamesTh = c.memberIds.map((id) => {
        if (id === playerId) return state.character.name;
        return state.npcs.find((n) => n.id === id)?.name || 'สมาชิกชุมชน';
      });
      return {
        circleId: c.circleId,
        nameTh: c.nameTh,
        circleTypeLabelTh: CIRCLE_TYPE_LABELS_TH[c.circleType],
        locationTh: c.locationId,
        memberNamesTh,
        sharedInterests: c.sharedInterests,
        lifecycleStatusTh: c.lifecycleStatus === 'ACTIVE' ? 'กำลังดำเนินกิจกรรม' : c.lifecycleStatus === 'QUIET' ? 'เงียบสงบ' : 'ยุติกิจกรรมแล้ว',
        playerIsMember: c.memberIds.includes(playerId),
      };
    });
    categoryCounts.SOCIAL_CIRCLES = socialCircles.length;

    // Active commitments involving player
    const activeCommitments = Object.values(rel.commitmentsById).filter(
      (c) => (c.currentStatus === 'ACCEPTED' || c.currentStatus === 'IN_PROGRESS') && c.participantIds.includes(playerId)
    );

    // Pending proposals waiting for player agency
    const pendingProposalsForPlayer = Object.values(rel.proposalsById)
      .filter((p) => p.responseStatus === 'PENDING' && p.recipientId === playerId)
      .map((proposal) => ({
        proposal,
        initiatorNameTh: state.npcs.find((n) => n.id === proposal.initiatorId)?.name || 'บุคคลที่รู้จัก',
        proposalLabelTh: PROPOSAL_TYPE_LABELS_TH[proposal.proposalType] || proposal.proposalType,
      }));

    // Strictly Read-Only Relationship Timeline (exact historical ages at event, zero new memories!)
    const timeline = this.buildRelationshipTimelineReadOnly(state, rel, playerId);

    // Multi-generational Family Tree from real Family Graph (zero Character creation from UI!)
    const familyTree = this.buildFamilyTreeReadOnly(state, rel, playerId, wm);

    const sameHouseholdMembers = [
      state.character.name,
      ...familyTree.filter((n) => n.inSameHousehold && n.alive).map((n) => n.nameTh),
    ];

    return {
      worldMonth: wm,
      playerCharacterId: playerId,
      playerAgeYears,
      activeSocialFocus: rel.activeSocialFocus,
      availableSocialFocusOptions,
      categoryCounts,
      cards,
      socialCircles,
      activeCommitments,
      pendingProposalsForPlayer,
      timeline,
      familyTree,
      householdProfile: {
        householdNameTh: `ครัวเรือน${state.character.familyName || state.character.name}`,
        memberNamesTh: sameHouseholdMembers,
        memberCount: sameHouseholdMembers.length,
        sharedResourcesSummaryTh: `เงินสดส่วนบุคคล ${Math.round(state.character.stats?.money || 0).toLocaleString()} · สถานที่พำนัก ${state.character.locationId || state.world?.primaryCityName || 'เมืองหลัก'}`,
        activeResponsibilitiesTh: activeCommitments
          .filter((c) => c.commitmentType === 'FAMILY_RESPONSIBILITY')
          .map((c) => c.titleTh),
        sharedGoalsTh: ['สนับสนุนความเป็นอยู่ของสมาชิกตามความสามารถ', 'เคารพเป้าหมายและเส้นทางชีวิตของแต่ละคน'],
      },
    };
  }

  private static buildRelationshipTimelineReadOnly(
    state: GameState,
    rel: RelationshipRuntimeState3,
    playerId: string
  ): RelationshipTimelineEntry3[] {
    const entries: RelationshipTimelineEntry3[] = [];
    // Only player-owned personal memories (never leaks private memories of NPCs!)
    for (const mem of Object.values(rel.memoriesById)) {
      if (mem.ownerCharacterId !== playerId) continue;
      const npcId = mem.subjectCharacterIds[0] || '';
      const npc = state.npcs.find((n) => n.id === npcId);
      const npcAgeMonths = npcId ? mem.subjectAgesMonthsAtEvent[npcId] : undefined;

      const catMap: Record<string, RelationshipTimelineEntry3['category']> = {
        FIRST_MEETING: 'MEETING',
        SHARED_ACTIVITY: 'SHARED_EXPERIENCE',
        PROMISE: 'COMMITMENT',
        FULFILLED_COMMITMENT: 'COMMITMENT',
        BROKEN_COMMITMENT: 'COMMITMENT',
        MAJOR_LIFE_EVENT: 'MILESTONE',
        FAMILY_MILESTONE: 'FAMILY',
        CONFLICT: 'CONFLICT',
        RECONCILIATION: 'RECONCILIATION',
        REUNION: 'REUNION',
      };

      entries.push({
        entryId: mem.memoryId,
        worldMonth: mem.worldMonth,
        // Exact age AT THE TIME OF THE EVENT (Section 43!)
        playerAgeYearsAtEvent: Math.floor(mem.ownerAgeMonthsAtEvent / 12),
        playerAgeMonthRemainder: (mem.ownerAgeMonthsAtEvent % 12) + 1,
        npcAgeYearsAtEvent: npcAgeMonths !== undefined ? Math.floor(npcAgeMonths / 12) : undefined,
        category: catMap[mem.memoryType] || 'SHARED_EXPERIENCE',
        npcId,
        npcNameTh: npc?.name || 'บุคคลที่รู้จัก',
        locationLabelTh: mem.factualReferences[1] || state.character.locationId || 'พื้นที่ในโลก',
        descriptionTh: mem.personalInterpretationTh,
        sourceRecordId: mem.sourceEventId,
      });
    }

    return entries.sort((a, b) => b.worldMonth - a.worldMonth).slice(0, 60);
  }

  private static buildFamilyTreeReadOnly(
    state: GameState,
    rel: RelationshipRuntimeState3,
    playerId: string,
    wm: number
  ): FamilyTreeNodeReadModel3[] {
    const nodesByCharId = new Map<string, FamilyTreeNodeReadModel3>();
    const playerLocation = state.character.locationId || state.world?.primaryCityName || '';

    const pushNode = (charId: string, bondType: FamilyBondType3, genOffset: number, edgeCategory: FamilyTreeNodeReadModel3['edgeCategory']) => {
      if (charId === playerId || nodesByCharId.has(charId)) return;
      const npc = state.npcs.find((n) => n.id === charId);
      if (!npc) return;
      const birthYear = Math.max(1, Math.floor((npc.birthWorldMonth ?? Math.max(0, wm - npc.ageMonths)) / 12) + 1);
      const npcLoc = npc.location || '';
      nodesByCharId.set(charId, {
        characterId: npc.id,
        nameTh: npc.name,
        relationLabelTh: FAMILY_BOND_LABELS_TH[bondType] || 'เครือญาติ',
        bondType,
        edgeCategory,
        generationOffset: genOffset,
        alive: npc.alive && !npc.isDead,
        ageYears: Math.floor(npc.ageMonths / 12),
        lifespanLabelTh: npc.alive
          ? `ยังมีชีวิต (อายุ ${Math.floor(npc.ageMonths / 12)} ปี)`
          : `ปีโลก ${birthYear}–${Math.max(birthYear, Math.floor((npc.deathTick ?? wm) / 12) + 1)}`,
        knownCareerTh: npc.careerName || 'ไม่ทราบอาชีพ',
        knownLocationTh: npcLoc || 'ไม่ทราบสถานที่',
        inSameHousehold: npc.alive && npcLoc === playerLocation && (bondType === 'MARRIAGE_SPOUSE' || bondType === 'BIOLOGICAL_PARENT' || bondType === 'BIOLOGICAL_CHILD' || bondType === 'ADOPTIVE_CHILD'),
      });
    };

    for (const bond of Object.values(rel.familyBondsById)) {
      if (bond.toCharacterId === playerId && (bond.bondType === 'BIOLOGICAL_PARENT' || bond.bondType === 'ADOPTIVE_PARENT' || bond.bondType === 'GUARDIAN')) {
        const cat = bond.bondType === 'ADOPTIVE_PARENT' ? 'ADOPTIVE' : bond.bondType === 'GUARDIAN' ? 'GUARDIAN' : 'BIOLOGICAL';
        pushNode(bond.fromCharacterId, bond.bondType, -1, cat);
      } else if (bond.fromCharacterId === playerId && (bond.bondType === 'BIOLOGICAL_PARENT' || bond.bondType === 'ADOPTIVE_PARENT')) {
        const childType: FamilyBondType3 = bond.bondType === 'ADOPTIVE_PARENT' ? 'ADOPTIVE_CHILD' : 'BIOLOGICAL_CHILD';
        pushNode(bond.toCharacterId, childType, 1, bond.bondType === 'ADOPTIVE_PARENT' ? 'ADOPTIVE' : 'BIOLOGICAL');
      } else if (bond.fromCharacterId === playerId && bond.bondType === 'SIBLING') {
        pushNode(bond.toCharacterId, 'SIBLING', 0, 'BIOLOGICAL');
      } else if (bond.fromCharacterId === playerId && bond.bondType === 'MARRIAGE_SPOUSE' && !bond.isHistoricalOnly) {
        pushNode(bond.toCharacterId, 'MARRIAGE_SPOUSE', 0, 'MARRIAGE');
      }
    }

    // 2nd-degree lookup: Grandparents (-2) and Grandchildren (+2)
    const parentIds = Array.from(nodesByCharId.values()).filter((n) => n.generationOffset === -1).map((n) => n.characterId);
    const childIds = Array.from(nodesByCharId.values()).filter((n) => n.generationOffset === 1).map((n) => n.characterId);

    for (const bond of Object.values(rel.familyBondsById)) {
      if (parentIds.includes(bond.toCharacterId) && (bond.bondType === 'BIOLOGICAL_PARENT' || bond.bondType === 'ADOPTIVE_PARENT')) {
        pushNode(bond.fromCharacterId, 'GRANDPARENT', -2, bond.bondType === 'ADOPTIVE_PARENT' ? 'ADOPTIVE' : 'BIOLOGICAL');
      }
      if (childIds.includes(bond.fromCharacterId) && (bond.bondType === 'BIOLOGICAL_PARENT' || bond.bondType === 'ADOPTIVE_PARENT')) {
        pushNode(bond.toCharacterId, 'GRANDCHILD', 2, bond.bondType === 'ADOPTIVE_PARENT' ? 'ADOPTIVE' : 'BIOLOGICAL');
      }
    }

    return Array.from(nodesByCharId.values()).sort((a, b) => a.generationOffset - b.generationOffset);
  }

  private static classifyObservableCategories(
    rel: RelationshipRuntimeState3,
    playerId: string,
    npcId: string,
    edge?: RelationshipEdge3,
    mutual?: { romanticStatus: RomanticLifecycleStatus3 }
  ): RelationshipHubCategory3[] {
    const cats = new Set<RelationshipHubCategory3>();

    const isFamily = Object.values(rel.familyBondsById).some(
      (b) =>
        !b.isHistoricalOnly &&
        ((b.fromCharacterId === playerId && b.toCharacterId === npcId) ||
          (b.fromCharacterId === npcId && b.toCharacterId === playerId))
    );
    if (isFamily) cats.add('FAMILY');

    if (
      mutual &&
      (mutual.romanticStatus === 'DATING' ||
        mutual.romanticStatus === 'COMMITTED_RELATIONSHIP' ||
        mutual.romanticStatus === 'ENGAGED' ||
        mutual.romanticStatus === 'MARRIED')
    ) {
      cats.add('PARTNER');
    }

    const hasMentorship = Object.values(rel.mentorshipsById).some(
      (m) => (m.mentorId === playerId && m.studentId === npcId) || (m.mentorId === npcId && m.studentId === playerId)
    );
    if (hasMentorship || edge?.roles.includes('MENTOR') || edge?.roles.includes('STUDENT')) {
      cats.add('MENTOR_STUDENT');
    }

    const hasPartnership = Object.values(rel.partnershipsById).some(
      (p) => p.participantIds.includes(playerId) && p.participantIds.includes(npcId)
    );
    if (hasPartnership || edge?.roles.includes('PROFESSIONAL_PARTNER')) {
      cats.add('PARTNERSHIPS');
    }

    if (edge?.roles.includes('COLLEAGUE')) cats.add('COLLEAGUES');

    const hasRivalry = Object.values(rel.rivalriesById).some(
      (r) => r.participantIds.includes(playerId) && r.participantIds.includes(npcId) && r.status !== 'ENDED'
    );
    if (hasRivalry || edge?.roles.includes('RIVAL')) cats.add('RIVALS');

    if (
      edge &&
      (edge.friendshipStage === 'CASUAL_FRIEND' ||
        edge.friendshipStage === 'CLOSE_FRIEND' ||
        edge.friendshipStage === 'LONG_TERM_FRIEND' ||
        edge.friendshipStage === 'RECONNECTED_FRIEND' ||
        edge.roles.includes('FRIEND'))
    ) {
      cats.add('FRIENDS');
    }

    if (cats.size === 0) cats.add('ACQUAINTANCES');
    return Array.from(cats);
  }

  private static buildPrimaryRoleLabelTh(
    rel: RelationshipRuntimeState3,
    playerId: string,
    npcId: string,
    edge?: RelationshipEdge3,
    mutual?: { romanticStatus: RomanticLifecycleStatus3 }
  ): string {
    if (mutual && (mutual.romanticStatus === 'MARRIED' || mutual.romanticStatus === 'ENGAGED' || mutual.romanticStatus === 'DATING' || mutual.romanticStatus === 'COMMITTED_RELATIONSHIP')) {
      return ROMANTIC_STATUS_LABELS_TH[mutual.romanticStatus];
    }
    const famBond = Object.values(rel.familyBondsById).find(
      (b) => !b.isHistoricalOnly && ((b.fromCharacterId === npcId && b.toCharacterId === playerId) || (b.fromCharacterId === playerId && b.toCharacterId === npcId))
    );
    if (famBond) {
      if (famBond.fromCharacterId === playerId && (famBond.bondType === 'BIOLOGICAL_PARENT' || famBond.bondType === 'ADOPTIVE_PARENT')) {
        return famBond.bondType === 'ADOPTIVE_PARENT' ? 'บุตรบุญธรรม' : 'บุตร';
      }
      return FAMILY_BOND_LABELS_TH[famBond.bondType];
    }
    if (edge?.roles.includes('MENTOR')) return 'อาจารย์';
    if (edge?.roles.includes('STUDENT')) return 'ลูกศิษย์';
    if (edge?.roles.includes('PROFESSIONAL_PARTNER')) return 'หุ้นส่วนวิชาชีพ';
    if (edge?.roles.includes('RIVAL')) return 'คู่แข่ง';
    if (edge?.roles.includes('COLLEAGUE')) return 'เพื่อนร่วมงาน';
    if (edge?.friendshipStage === 'LONG_TERM_FRIEND') return 'เพื่อนสนิทที่รู้จักกันมานาน';
    if (edge?.friendshipStage === 'CLOSE_FRIEND') return 'เพื่อนสนิท';
    if (edge?.friendshipStage === 'RECONNECTED_FRIEND') return 'เพื่อนเก่าที่กลับมาสานสัมพันธ์';
    if (edge?.friendshipStage === 'DISTANT_FRIEND') return 'เพื่อนที่ห่างกันตามเส้นทางชีวิต';
    if (edge?.friendshipStage === 'CASUAL_FRIEND') return 'เพื่อน';
    return 'บุคคลที่รู้จัก';
  }

  private static buildQualitativeSummaryTh(
    edge: RelationshipEdge3 | undefined,
    mutual: { romanticStatus: RomanticLifecycleStatus3 } | undefined,
    hasOpenConflict: boolean,
    wm: number
  ): string {
    if (!edge) return 'เพิ่งรับรู้ข้อมูลเบื้องต้น ยังไม่มีปฏิสัมพันธ์ใกล้ชิด';
    const parts: string[] = [];
    if (hasOpenConflict || edge.unresolvedConflict >= 30) {
      parts.push('มีเรื่องที่ยังต้องปรับความเข้าใจ');
    } else if (edge.trust >= 70) {
      parts.push('มีความไว้วางใจสูงจากประวัติการรักษาคำสัญญา');
    } else if (edge.respect >= 65) {
      parts.push('มีความเคารพในบทบาทและผลงานของกันและกัน');
    } else if (edge.familiarity >= 45) {
      parts.push('มีความคุ้นเคยที่ดีจากการใช้เวลาร่วมกัน');
    } else {
      parts.push('กำลังค่อย ๆ ทำความรู้จักตามโอกาส');
    }

    if (wm - edge.lastInteractionMonth >= 18) {
      parts.push('ไม่ได้ติดต่อกันระยะหนึ่งแล้ว');
    }
    if (mutual && mutual.romanticStatus === 'FORMER_PARTNERS') {
      parts.push('เคยเป็นอดีตคู่รักและยังคงเก็บบันทึกประวัติเดิม');
    }
    return parts.join(' · ');
  }

  // =========================================================================
  // DEVELOPER TOOLS & DIAGNOSTICS (Section 54 — Dev Mode Only)
  // =========================================================================

  public static buildDiagnosticsReport3(
    state: GameState,
    e2: Engine2RuntimeState
  ): RelationshipDiagnosticsReport3 {
    const rel = RelationshipEngine3.ensureRelationshipState3(state, e2);
    const contentValidation = RelationshipContentRegistry3.validateRelationshipContent3();
    const runtimeInvariants = RelationshipEngine3.validateRelationshipInvariants3(state, e2);
    const familyGraphValidation = RelationshipEngine3.validateFamilyGraph3(rel);

    return {
      version: PHASE_11_8_RELATIONSHIP_VERSION,
      worldMonth: getWorldMonth(state),
      contentCounts: {
        socialInteractions: SOCIAL_INTERACTION_ARCHETYPES_48.length,
        dialogueFamilies: CONTEXTUAL_DIALOGUE_FAMILIES_60.length,
        sharedExperiences: SHARED_EXPERIENCE_ARCHETYPES_40.length,
        commitmentTemplates: SOCIAL_COMMITMENT_TEMPLATES_30.length,
        socialCircles: SOCIAL_CIRCLE_ARCHETYPES_24.length,
        familyInteractions: FAMILY_INTERACTION_ARCHETYPES_40.length,
        conflictPatterns: CONFLICT_RECONCILIATION_PATTERNS_30.length,
        storyletsCommon: RELATIONSHIP_STORYLET_ARCHETYPES_240.filter((s) => s.worldScope === 'common').length,
        storyletsIsekai: RELATIONSHIP_STORYLET_ARCHETYPES_240.filter((s) => s.worldScope === 'isekai').length,
        storyletsHunter: RELATIONSHIP_STORYLET_ARCHETYPES_240.filter((s) => s.worldScope === 'hunter').length,
        storyletsTotal: RELATIONSHIP_STORYLET_ARCHETYPES_240.length,
        storyArcsCommon: RELATIONSHIP_STORY_ARCS_36.filter((a) => a.worldScope === 'common').length,
        storyArcsIsekai: RELATIONSHIP_STORY_ARCS_36.filter((a) => a.worldScope === 'isekai').length,
        storyArcsHunter: RELATIONSHIP_STORY_ARCS_36.filter((a) => a.worldScope === 'hunter').length,
        storyArcsTotal: RELATIONSHIP_STORY_ARCS_36.length,
      },
      contentValidation,
      runtimeInvariants,
      familyGraphValidation,
      graphMetrics: {
        directedEdges: Object.keys(rel.edgesByKey).length,
        mutualRecords: Object.keys(rel.mutualByPairKey).length,
        activeMemories: Object.keys(rel.memoriesById).length,
        archivedMemories: Object.keys(rel.archivedMemoriesById).length,
        sharedExperiences: Object.keys(rel.sharedExperiencesById).length,
        activeCommitments: Object.values(rel.commitmentsById).filter((c) => c.currentStatus === 'ACCEPTED' || c.currentStatus === 'IN_PROGRESS').length,
        openConflicts: Object.values(rel.conflictsById).filter((c) => c.status === 'OPEN' || c.status === 'COOLING_OFF').length,
        marriages: Object.keys(rel.marriagesById).length,
        familyBonds: Object.keys(rel.familyBondsById).length,
        mentorships: Object.keys(rel.mentorshipsById).length,
        partnerships: Object.keys(rel.partnershipsById).length,
        rivalries: Object.keys(rel.rivalriesById).length,
        socialCircles: Object.keys(rel.socialCirclesById).length,
        rumors: Object.keys(rel.rumorsById).length,
        autonomousNpcInteractions: rel.totalAutonomousNpcInteractions,
        autonomousNpcMarriages: rel.totalAutonomousNpcMarriages,
        autonomousNpcBirths: rel.totalAutonomousNpcBirths,
      },
      recentTraces: rel.recentDecisionTraces.slice(0, 20),
    };
  }

  public static inspectDirectionalPairDev(
    state: GameState,
    e2: Engine2RuntimeState,
    actorAId: string,
    actorBId: string
  ) {
    const rel = RelationshipEngine3.ensureRelationshipState3(state, e2);
    const [, , pairKey] = makeCanonicalPairKey(actorAId, actorBId);
    return {
      edgeAtoB: rel.edgesByKey[makeDirectedEdgeKey(actorAId, actorBId)] || null,
      edgeBtoA: rel.edgesByKey[makeDirectedEdgeKey(actorBId, actorAId)] || null,
      mutualRecord: rel.mutualByPairKey[pairKey] || null,
      compatibility: RelationshipEngine3.computeContextualCompatibility(state, e2, actorAId, actorBId),
      boundaryA: rel.boundariesByCharacterId[actorAId] || null,
      boundaryB: rel.boundariesByCharacterId[actorBId] || null,
    };
  }
}
