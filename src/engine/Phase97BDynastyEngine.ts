import {
  ActiveDynastyTradition,
  DynastyBranch,
  DynastyCoreState,
  DynastyFamilyTreeView,
  DynastyGoal,
  DynastyHistoricalAchievement,
  DynastyMemberNode,
  DynastyReputationState,
  DynastyReputationTier,
  DynastyTraditionDefinition,
  FamilyTreeValidationReport,
  GameState,
  Gender,
  NPCEntity,
  PlayedGenerationRecord,
  RankTier,
} from '../types/game';
import { TimeEngine } from './TimeEngine';
import { getPowerDefinitionById } from '../data/rpgCatalog';

const RANK_SCORE_MAP: Record<RankTier, number> = {
  NONE: 0,
  F: 1,
  E: 2,
  D: 3,
  C: 4,
  B: 5,
  A: 6,
  S: 7,
  SS: 8,
  SSS: 9,
};

export const MAX_ACTIVE_DYNASTY_TRADITIONS = 3;

export const DYNASTY_TRADITIONS_CATALOG: DynastyTraditionDefinition[] = [
  {
    traditionId: 'trad_family_unity',
    worldScope: 'common',
    nameThai: 'สายใยแห่งครอบครัว',
    mottoThai: 'เลือดย่อมข้นกว่าน้ำ ยามวิกฤตตระกูลย่อมยืนหยัดเคียงกัน',
    descriptionThai: 'ปลูกฝังความกลมเกลียวและการช่วยเหลือเกื้อกูลกันในสายตระกูลทุกรุ่น',
    category: 'FAMILY_BOND',
    effectSummaryThai: 'ความมั่นคงครอบครัว +1/เดือน • อารมณ์ +0.4/เดือน • เกียรติยศตระกูลมั่นคง',
    minReputationRequired: 10,
    minGenerationRequired: 1,
    adoptionCostMoney: 1500,
    monthlyBonuses: {
      moodBonus: 0.4,
      familyStabilityBonus: 1,
      reputationDrift: 0.05,
    },
  },
  {
    traditionId: 'trad_martial_discipline',
    worldScope: 'common',
    nameThai: 'วินัยการฝึกฝนประจำตระกูล',
    mottoThai: 'ร่างกายที่แข็งแกร่งคือรากฐานแห่งศักดิ์ศรี',
    descriptionThai: 'วางแบบแผนการฝึกฝนร่างกายและจิตใจให้สมาชิกตระกูลฝึกปฏิบัติสืบต่อกัน',
    category: 'MARTIAL',
    effectSummaryThai: 'STR +0.08/เดือน • VIT +0.06/เดือน (สะสมอย่างต่อเนื่อง)',
    minReputationRequired: 15,
    minGenerationRequired: 1,
    adoptionCostMoney: 2500,
    monthlyBonuses: {
      statBonus: { str: 0.08, vit: 0.06 },
    },
  },
  {
    traditionId: 'trad_scholarly_archive',
    worldScope: 'common',
    nameThai: 'หอบันทึกปัญญาตระกูล',
    mottoThai: 'ความรู้ที่ส่งต่อย่อมทรงพลังกว่าคมดาบ',
    descriptionThai: 'เก็บรวบรวมบันทึก ประสบการณ์ และบทเรียนของบรรพบุรุษไว้ให้ลูกหลานศึกษา',
    category: 'SCHOLARLY',
    effectSummaryThai: 'INT +0.08/เดือน • SENSE +0.06/เดือน',
    minReputationRequired: 15,
    minGenerationRequired: 1,
    adoptionCostMoney: 2500,
    monthlyBonuses: {
      statBonus: { int: 0.08, sense: 0.06 },
    },
  },
  {
    traditionId: 'trad_merchant_code',
    worldScope: 'common',
    nameThai: 'จรรยาบรรณการค้าตระกูล',
    mottoThai: 'สัจจะและชื่อเสียงคือทรัพย์สินล้ำค่าที่สุด',
    descriptionThai: 'สร้างชื่อเสียงด้านความน่าเชื่อถือทางธุรกิจและการบริหารทรัพย์สินข้ามรุ่น',
    category: 'MERCANTILE',
    effectSummaryThai: 'INT +0.05/เดือน • ชื่อเสียงและเกียรติภูมิการค้าตระกูลเติบโตต่อเนื่อง',
    minReputationRequired: 20,
    minGenerationRequired: 1,
    adoptionCostMoney: 3500,
    monthlyBonuses: {
      statBonus: { int: 0.05 },
      reputationDrift: 0.08,
    },
  },
  {
    traditionId: 'trad_isekai_arcane_lineage',
    worldScope: 'isekai',
    nameThai: 'สายเวทมนตร์บรรพบุรุษ',
    mottoThai: 'กระแสมานาสถิตอยู่ในสายเลือดของเราสืบไป',
    descriptionThai: 'ถ่ายทอดหลักการโคจรมานาและการฝึกเวทมนตร์ที่เป็นเอกลักษณ์ของตระกูล',
    category: 'ARCANE_OR_HUNTER',
    effectSummaryThai: 'MANA +0.10/เดือน • INT +0.06/เดือน',
    minReputationRequired: 20,
    minGenerationRequired: 1,
    adoptionCostMoney: 4000,
    monthlyBonuses: {
      statBonus: { mana: 0.1, int: 0.06 },
    },
  },
  {
    traditionId: 'trad_isekai_chivalry_oath',
    worldScope: 'isekai',
    nameThai: 'สัตย์ปฏิญาณอัศวินตระกูล',
    mottoThai: 'เกียรติยศย่อมอยู่เหนือความกลัว',
    descriptionThai: 'ยึดมั่นในเกียรติแห่งนักรบและการปกป้องผู้คนในนามของตระกูล',
    category: 'MARTIAL',
    effectSummaryThai: 'STR +0.07/เดือน • VIT +0.07/เดือน • เสริมเกียรติยศตระกูล',
    minReputationRequired: 25,
    minGenerationRequired: 1,
    adoptionCostMoney: 4500,
    monthlyBonuses: {
      statBonus: { str: 0.07, vit: 0.07 },
      reputationDrift: 0.07,
    },
  },
  {
    traditionId: 'trad_hunter_gate_protocol',
    worldScope: 'hunter',
    nameThai: 'คู่มือยุทธวิธีฝ่าเกตประจำตระกูล',
    mottoThai: 'เตรียมพร้อมก่อนก้าวเข้าเกต รอดชีวิตกลับมาทุกภารกิจ',
    descriptionThai: 'รวบรวมข้อมูลมอนสเตอร์และแบบฝึกปฏิกิริยาตอบสนองจากประสบการณ์จริงของตระกูล',
    category: 'ARCANE_OR_HUNTER',
    effectSummaryThai: 'AGI +0.08/เดือน • SENSE +0.08/เดือน',
    minReputationRequired: 20,
    minGenerationRequired: 1,
    adoptionCostMoney: 4000,
    monthlyBonuses: {
      statBonus: { agi: 0.08, sense: 0.08 },
    },
  },
  {
    traditionId: 'trad_hunter_guild_stewardship',
    worldScope: 'hunter',
    nameThai: 'ธรรมาภิบาลตระกูลฮันเตอร์',
    mottoThai: 'อำนาจต้องมาพร้อมความรับผิดชอบต่อสังคม',
    descriptionThai: 'ยึดหลักการบริหารองค์กรและเครือข่ายฮันเตอร์อย่างโปร่งใสข้ามรุ่น',
    category: 'MERCANTILE',
    effectSummaryThai: 'ETHER/MANA +0.08/เดือน • INT +0.06/เดือน • เสริมอิทธิพลตระกูล',
    minReputationRequired: 25,
    minGenerationRequired: 1,
    adoptionCostMoney: 4500,
    monthlyBonuses: {
      statBonus: { mana: 0.08, int: 0.06 },
      reputationDrift: 0.07,
    },
  },
];

/**
 * PHASE 9.7B — DYNASTY SYSTEM & EXTENDED FAMILY TREE ENGINE
 *
 * Extends the Phase 9.7A DynastyCoreState & Family Registry with:
 * - Real non-circular Family Tree registry with stable Character IDs (zero fabricated retroactive relatives)
 * - Strict separation between Played Generations sequence and Real Kinship Depth
 * - Main Line and Cadet/Collateral Family Branches
 * - Ancestors & Descendants graph queries
 * - Family Reputation, Family Traditions, Multi-Generation Dynasty Goals & Historical Achievements
 */
export class Phase97BDynastyEngine {
  private static clamp(val: number, min = 0, max = 100): number {
    return Math.max(min, Math.min(max, val));
  }

  private static uniqueStrings(arr: string[]): string[] {
    return Array.from(new Set(arr.filter((s) => typeof s === 'string' && s.trim().length > 0)));
  }

  private static getReputationTier(score: number): {
    tierCode: DynastyReputationTier;
    tierLabelThai: string;
  } {
    if (score >= 85) return { tierCode: 'LEGENDARY', tierLabelThai: 'ตระกูลตำนานแห่งยุค' };
    if (score >= 65) return { tierCode: 'RENOWNED', tierLabelThai: 'ตระกูลวีรชนผู้เกรียงไกร' };
    if (score >= 45) return { tierCode: 'INFLUENTIAL', tierLabelThai: 'ตระกูลผู้ทรงอิทธิพล' };
    if (score >= 25) return { tierCode: 'RECOGNIZED', tierLabelThai: 'ตระกูลมีชื่อเสียง' };
    return { tierCode: 'OBSCURE', tierLabelThai: 'ตระกูลสามัญผู้บุกเบิก' };
  }

  private static describeNpcPowerShort(npc: NPCEntity, world: 'isekai' | 'hunter'): string {
    if (npc.awakened) {
      const def = npc.powerDefinitionId ? getPowerDefinitionById(npc.powerDefinitionId) : undefined;
      if (def) return def.powerName;
      return world === 'hunter' ? 'ผู้ตื่นพลังฮันเตอร์' : 'ผู้รับพรและมานา';
    }
    return world === 'hunter' ? 'พลเรือน' : 'สามัญชน';
  }

  private static describePlayerPowerShort(state: GameState): string {
    const c = state.character;
    if (c.awakened) {
      const def = c.powerDefinitionId ? getPowerDefinitionById(c.powerDefinitionId) : undefined;
      if (def) return def.powerName;
      return c.blessingOrPowerName || (c.world === 'hunter' ? 'ผู้ตื่นพลังฮันเตอร์' : 'ผู้รับพร');
    }
    return c.world === 'hunter' ? 'พลเรือน' : 'สามัญชน';
  }

  private static resolveKinshipRelationToFounderThai(
    depth: number | null,
    gender: Gender,
    isFounder: boolean,
    isAdopted: boolean,
    isFounderSibling: boolean,
    isSpouseInLaw: boolean
  ): string {
    if (isFounder) return 'ผู้ก่อตั้งตระกูล';
    if (isFounderSibling) {
      if (gender === 'male') return 'พี่/น้องชายผู้ก่อตั้ง';
      if (gender === 'female') return 'พี่/น้องสาวผู้ก่อตั้ง';
      return 'พี่/น้องของผู้ก่อตั้ง';
    }
    if (isSpouseInLaw && depth === null) return 'คู่สมรสในตระกูล';
    if (depth === null) return 'เครือญาติตระกูล';
    if (depth === -1) {
      if (gender === 'male') return 'บิดาของผู้ก่อตั้ง';
      if (gender === 'female') return 'มารดาของผู้ก่อตั้ง';
      return 'ผู้ปกครองสายตรงของผู้ก่อตั้ง';
    }
    if (depth === -2) return 'ปู่/ย่า/ตา/ยายของผู้ก่อตั้ง';
    if (depth < -2) return `บรรพบุรุษสายตรง (รุ่นก่อนผู้ก่อตั้ง ${Math.abs(depth)} ชั้น)`;
    if (depth === 1) {
      if (isAdopted) {
        if (gender === 'male') return 'บุตรบุญธรรมผู้ก่อตั้ง';
        if (gender === 'female') return 'ธิดาบุญธรรมผู้ก่อตั้ง';
        return 'บุตรบุญธรรมของผู้ก่อตั้ง';
      }
      if (gender === 'male') return 'บุตรชายผู้ก่อตั้ง';
      if (gender === 'female') return 'บุตรสาวผู้ก่อตั้ง';
      return 'บุตรของผู้ก่อตั้ง';
    }
    if (depth === 2) {
      if (gender === 'male') return 'หลานชายผู้ก่อตั้ง';
      if (gender === 'female') return 'หลานสาวผู้ก่อตั้ง';
      return 'หลานของผู้ก่อตั้ง';
    }
    if (depth === 3) {
      if (gender === 'male') return 'เหลนชายผู้ก่อตั้ง';
      if (gender === 'female') return 'เหลนสาวผู้ก่อตั้ง';
      return 'เหลนของผู้ก่อตั้ง';
    }
    if (depth === 4) return 'ลื่อของผู้ก่อตั้ง';
    return `ทายาทสายตรงชั้นที่ ${depth}`;
  }

  /**
   * Strict Non-Circular Family Tree Validator (DFS 3-color cycle detection + chronological & duplicate checks).
   */
  public static validateFamilyTree(
    membersById: Record<string, DynastyMemberNode>,
    worldMonth: number
  ): FamilyTreeValidationReport {
    const cyclePaths: string[] = [];
    const invalidChronologyEdges: string[] = [];
    const duplicateIds: string[] = [];

    const color = new Map<string, 0 | 1 | 2>(); // 0=WHITE, 1=GRAY, 2=BLACK
    const stack: string[] = [];

    const visit = (nodeId: string) => {
      color.set(nodeId, 1);
      stack.push(nodeId);
      const node = membersById[nodeId];
      if (node) {
        for (const childId of node.childrenIds) {
          if (!membersById[childId]) continue;
          const child = membersById[childId];
          if (childId === nodeId) {
            cyclePaths.push(`${nodeId} -> ${nodeId}`);
            continue;
          }
          if (child.birthWorldMonth < node.birthWorldMonth) {
            invalidChronologyEdges.push(
              `${node.name} (born M${node.birthWorldMonth}) -> ${child.name} (born M${child.birthWorldMonth})`
            );
          }
          const c = color.get(childId) ?? 0;
          if (c === 1) {
            const idx = stack.indexOf(childId);
            const path = [...stack.slice(Math.max(0, idx)), childId].join(' -> ');
            cyclePaths.push(path);
          } else if (c === 0) {
            visit(childId);
          }
        }
      }
      stack.pop();
      color.set(nodeId, 2);
    };

    for (const id of Object.keys(membersById)) {
      if ((color.get(id) ?? 0) === 0) {
        visit(id);
      }
      const node = membersById[id];
      if (node.characterId !== id) {
        duplicateIds.push(`${id} !== ${node.characterId}`);
      }
    }

    return {
      isValid: cyclePaths.length === 0 && duplicateIds.length === 0,
      hasCycle: cyclePaths.length > 0,
      cyclePaths,
      invalidChronologyEdges,
      duplicateIds,
      checkedAtWorldMonth: worldMonth,
    };
  }

  /**
   * Checks whether adding edge (parentId -> childId) would create a circular ancestry loop or self-link.
   */
  public static canAddParentChildEdge(
    membersById: Record<string, DynastyMemberNode>,
    parentId: string,
    childId: string
  ): { allowed: boolean; reason?: string } {
    if (!parentId || !childId) {
      return { allowed: false, reason: 'รหัสตัวละครไม่ครบถ้วน' };
    }
    if (parentId === childId) {
      return { allowed: false, reason: 'ไม่สามารถกำหนดให้ตัวละครเป็นบิดา/มารดาของตนเองได้' };
    }
    // Check if parentId is already reachable as a descendant of childId (would create cycle!)
    const visited = new Set<string>([childId]);
    const queue: string[] = [childId];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      const node = membersById[cur];
      if (!node) continue;
      for (const nextChild of node.childrenIds) {
        if (nextChild === parentId) {
          return {
            allowed: false,
            reason: `ตรวจพบสายเลือดวนซ้ำ (Circular Family Tree): ${parentId} เป็นลูกหลานของ ${childId} อยู่แล้ว`,
          };
        }
        if (!visited.has(nextChild)) {
          visited.add(nextChild);
          queue.push(nextChild);
        }
      }
    }
    return { allowed: true };
  }

  /**
   * Safely adds a parent->child kinship link into membersById only if non-circular.
   */
  public static safelyLinkParentChild(
    membersById: Record<string, DynastyMemberNode>,
    parentId: string,
    childId: string
  ): boolean {
    if (!membersById[parentId] || !membersById[childId]) return false;
    const check = this.canAddParentChildEdge(membersById, parentId, childId);
    if (!check.allowed) return false;
    if (!membersById[parentId].childrenIds.includes(childId)) {
      membersById[parentId].childrenIds.push(childId);
    }
    if (!membersById[childId].parentIds.includes(parentId)) {
      membersById[childId].parentIds.push(parentId);
    }
    return true;
  }

  /**
   * Cycle-safe BFS returning all real ancestors of `characterId` (parents, grandparents, etc.).
   */
  public static getAncestors(
    membersById: Record<string, DynastyMemberNode>,
    characterId: string
  ): DynastyMemberNode[] {
    const start = membersById[characterId];
    if (!start) return [];
    const visited = new Set<string>([characterId]);
    const queue: string[] = [...start.parentIds];
    const ancestors: DynastyMemberNode[] = [];

    while (queue.length > 0) {
      const id = queue.shift()!;
      if (visited.has(id)) continue;
      visited.add(id);
      const node = membersById[id];
      if (!node) continue;
      ancestors.push(node);
      for (const pid of node.parentIds) {
        if (!visited.has(pid)) queue.push(pid);
      }
    }
    return ancestors;
  }

  /**
   * Cycle-safe BFS returning all real descendants of `characterId` (children, grandchildren, etc.).
   */
  public static getDescendants(
    membersById: Record<string, DynastyMemberNode>,
    characterId: string
  ): DynastyMemberNode[] {
    const start = membersById[characterId];
    if (!start) return [];
    const visited = new Set<string>([characterId]);
    const queue: string[] = [...start.childrenIds];
    const descendants: DynastyMemberNode[] = [];

    while (queue.length > 0) {
      const id = queue.shift()!;
      if (visited.has(id)) continue;
      visited.add(id);
      const node = membersById[id];
      if (!node) continue;
      descendants.push(node);
      for (const cid of node.childrenIds) {
        if (!visited.has(cid)) queue.push(cid);
      }
    }
    return descendants;
  }

  /**
   * Core idempotent Phase 9.7B synchronization.
   * Rebuilds/updates the real Family Tree, Played Generations vs Real Kinship separation,
   * Family Branches, Family Reputation, Dynasty Goals, Historical Achievements, and Tree Validation
   * STRICTLY from real entities — NEVER fabricates retroactive relatives or fake history.
   */
  public static syncDynastyRegistry(state: GameState): DynastyCoreState {
    const tick = Math.max(0, Math.floor(state.worldMonth ?? state.tick ?? 0));
    const activeChar = state.character;
    const activeCharId = activeChar.characterId || `char_founder_${state.seed}`;

    if (!state.dynastyOverview) {
      const dynastyId = state.dynastyId || `dyn_${activeChar.world}_${state.seed}`;
      const parts = (activeChar.name || '').trim().split(/\s+/);
      const familyPart = parts.length >= 2 ? parts[parts.length - 1] : parts[0] || 'ผู้บุกเบิก';
      state.dynastyOverview = {
        dynastyId,
        dynastyName: familyPart.startsWith('ตระกูล') ? familyPart : `ตระกูล${familyPart}`,
        founderCharacterId: activeCharId,
        founderName: activeChar.name,
        foundedWorldMonth: 0,
        currentGenerationNumber: state.generationNumber || 1,
        playedCharacterIds: [activeCharId],
        successorTransferLog: [],
        archivedCharactersById: {},
      };
    }

    const dynasty = state.dynastyOverview;
    dynasty.currentGenerationNumber = state.generationNumber || 1;
    if (!dynasty.playedCharacterIds.includes(activeCharId)) {
      dynasty.playedCharacterIds.push(activeCharId);
    }

    const existingNodes: Record<string, DynastyMemberNode> = dynasty.membersById || {};

    const normalizeId = (id: string | undefined | null): string | null => {
      if (!id) return null;
      if (id === 'player') return activeCharId;
      return id;
    };

    // Helper: upsert a member without losing previously recorded stable kinship links
    const membersById: Record<string, DynastyMemberNode> = {};
    const upsertNode = (
      id: string,
      data: Omit<
        DynastyMemberNode,
        'branchId' | 'branchName' | 'kinshipDepthFromFounder' | 'kinshipRelationToFounderThai'
      >
    ) => {
      const prev = existingNodes[id];
      const existingCur = membersById[id];
      const mergedParents = this.uniqueStrings([
        ...(prev?.parentIds || []),
        ...(existingCur?.parentIds || []),
        ...data.parentIds,
      ]).filter((pid) => pid !== id);
      const mergedChildren = this.uniqueStrings([
        ...(prev?.childrenIds || []),
        ...(existingCur?.childrenIds || []),
        ...data.childrenIds,
      ]).filter((cid) => cid !== id);
      const mergedSpouses = this.uniqueStrings([
        ...(prev?.spouseIds || []),
        ...(existingCur?.spouseIds || []),
        ...data.spouseIds,
      ]).filter((sid) => sid !== id);
      const mergedSiblings = this.uniqueStrings([
        ...(prev?.siblingIds || []),
        ...(existingCur?.siblingIds || []),
        ...data.siblingIds,
      ]).filter((sid) => sid !== id);

      membersById[id] = {
        ...data,
        parentIds: mergedParents,
        childrenIds: mergedChildren,
        spouseIds: mergedSpouses,
        siblingIds: mergedSiblings,
        branchId: prev?.branchId || 'branch_main',
        branchName: prev?.branchName || `สายหลัก${dynasty.dynastyName}`,
        kinshipDepthFromFounder: prev?.kinshipDepthFromFounder ?? null,
        kinshipRelationToFounderThai: prev?.kinshipRelationToFounderThai || 'เครือญาติตระกูล',
      };
    };

    // 1. Seed previously persisted real dynasty members (so deceased relatives removed from active list never vanish)
    for (const [id, prev] of Object.entries(existingNodes)) {
      upsertNode(id, {
        characterId: id,
        name: prev.name,
        gender: prev.gender,
        race: prev.race,
        birthWorldMonth: prev.birthWorldMonth,
        deathWorldMonth: prev.deathWorldMonth,
        alive: prev.alive,
        isAdopted: prev.isAdopted,
        parentIds: prev.parentIds || [],
        spouseIds: prev.spouseIds || [],
        childrenIds: prev.childrenIds || [],
        siblingIds: prev.siblingIds || [],
        wasPlayed: prev.wasPlayed,
        playedGenerationNumber: prev.playedGenerationNumber,
        isCurrentPlayer: id === activeCharId,
        careerName: prev.careerName,
        highestRank: prev.highestRank,
        powerSummary: prev.powerSummary,
        deathCause: prev.deathCause,
      });
    }

    // 2. Add/update all Archived Predecessors (immutable real played characters)
    for (const snap of Object.values(dynasty.archivedCharactersById || {})) {
      upsertNode(snap.characterId, {
        characterId: snap.characterId,
        name: snap.name,
        gender: snap.gender,
        race: snap.race,
        birthWorldMonth: snap.birthWorldMonth,
        deathWorldMonth: snap.deathWorldMonth,
        alive: false,
        isAdopted: false,
        parentIds: (snap.parentIds || [])
          .map((p) => normalizeId(p))
          .filter((x): x is string => Boolean(x)),
        spouseIds: snap.spouseId ? [normalizeId(snap.spouseId)!].filter(Boolean) : [],
        childrenIds: (snap.childrenIds || [])
          .map((c) => normalizeId(c))
          .filter((x): x is string => Boolean(x)),
        siblingIds: [],
        wasPlayed: true,
        playedGenerationNumber: snap.generationNumber,
        isCurrentPlayer: snap.characterId === activeCharId,
        careerName: snap.careerName,
        highestRank: snap.rank,
        powerSummary: snap.blessingOrPowerName,
        deathCause: snap.deathCause,
      });
    }

    // 3. Add/update Active Player Character
    const activeParentIds = this.uniqueStrings(
      [
        state.playerFamily?.fatherId,
        state.playerFamily?.motherId,
        state.character.family?.fatherId,
        state.character.family?.motherId,
        ...(state.npcs || [])
          .filter(
            (n) =>
              n.role === 'parent' &&
              ((n.childrenIds || []).length === 0 ||
                (n.childrenIds || []).includes('player') ||
                (n.childrenIds || []).includes(activeCharId))
          )
          .map((n) => n.id),
      ]
        .map((id) => normalizeId(id))
        .filter((x): x is string => Boolean(x))
    );
    const activeSpouseIds = this.uniqueStrings(
      (state.npcs || [])
        .filter((n) => n.role === 'spouse' || n.spouseId === 'player' || n.spouseId === activeCharId)
        .map((n) => n.id)
    );
    const npcLookup = new Map<string, NPCEntity>((state.npcs || []).map((n) => [n.id, n]));
    const activeChildrenIds = this.uniqueStrings([
      ...(state.childrenIds || []).filter((cid) => {
        const npc = npcLookup.get(cid);
        if (!npc) return true;
        const pIds = (npc.parentIds || []).map((p) => normalizeId(p)).filter(Boolean);
        return pIds.length === 0 || pIds.includes(activeCharId);
      }),
      ...(state.npcs || [])
        .filter((n) => {
          const pIds = (n.parentIds || []).map((p) => normalizeId(p)).filter(Boolean);
          if (pIds.includes(activeCharId)) return true;
          // Only infer from legacy role==='child' when the NPC has NO explicit parents pointing elsewhere
          return n.role === 'child' && pIds.length === 0;
        })
        .map((n) => n.id),
    ]);
    const activeSiblingIds = this.uniqueStrings([
      ...(state.playerFamily?.siblingIds || []),
      ...(state.npcs || []).filter((n) => n.role === 'sibling').map((n) => n.id),
    ]);

    upsertNode(activeCharId, {
      characterId: activeCharId,
      name: activeChar.name,
      gender: activeChar.gender,
      race: activeChar.race,
      birthWorldMonth:
        typeof activeChar.birthWorldMonth === 'number'
          ? activeChar.birthWorldMonth
          : Math.max(0, tick - Math.max(0, activeChar.ageMonths || 0)),
      deathWorldMonth: activeChar.alive ? undefined : activeChar.deathTick ?? tick,
      alive: activeChar.alive,
      isAdopted: Boolean(activeChar.isAdopted),
      parentIds: activeParentIds,
      spouseIds: activeSpouseIds,
      childrenIds: activeChildrenIds,
      siblingIds: activeSiblingIds,
      wasPlayed: true,
      playedGenerationNumber: state.generationNumber || 1,
      isCurrentPlayer: true,
      careerName: activeChar.careerName,
      highestRank:
        RANK_SCORE_MAP[state.highestRankAchieved || activeChar.rank] >=
        RANK_SCORE_MAP[activeChar.rank]
          ? state.highestRankAchieved || activeChar.rank
          : activeChar.rank,
      powerSummary: this.describePlayerPowerShort(state),
      deathCause: activeChar.alive ? undefined : activeChar.deathCause,
    });

    // 4. Discover ONLY REAL dynasty-connected NPCs via iterative expansion from existing dynasty members
    const npcById = new Map<string, NPCEntity>();
    for (const npc of state.npcs || []) {
      npcById.set(npc.id, npc);
    }

    const connectedIds = new Set<string>(Object.keys(membersById));
    // Seed directly linked family members of the active player
    for (const id of [
      ...activeParentIds,
      ...activeSpouseIds,
      ...activeChildrenIds,
      ...activeSiblingIds,
    ]) {
      if (npcById.has(id)) connectedIds.add(id);
    }

    // Iteratively expand through real parent/child/spouse/sibling edges in state.npcs (bounded, cycle-safe)
    let expanded = true;
    let safetyPasses = 0;
    while (expanded && safetyPasses < 16) {
      expanded = false;
      safetyPasses += 1;
      for (const npc of state.npcs || []) {
        const npcParents = (npc.parentIds || [])
          .map((p) => normalizeId(p))
          .filter((x): x is string => Boolean(x));
        const npcChildren = (npc.childrenIds || [])
          .map((c) => normalizeId(c))
          .filter((x): x is string => Boolean(x));
        const npcSpouse = normalizeId(npc.spouseId);
        const npcSiblings = (npc.siblingIds || [])
          .map((s) => normalizeId(s))
          .filter((x): x is string => Boolean(x));

        const touchesDynasty =
          connectedIds.has(npc.id) ||
          npcParents.some((p) => connectedIds.has(p)) ||
          npcChildren.some((c) => connectedIds.has(c)) ||
          (npcSpouse !== null && connectedIds.has(npcSpouse)) ||
          npcSiblings.some((s) => connectedIds.has(s));

        if (touchesDynasty) {
          if (!connectedIds.has(npc.id)) {
            connectedIds.add(npc.id);
            expanded = true;
          }
          // Add connected NPC's direct relatives ONLY if they exist as real NPCs
          for (const relId of [
            ...npcParents,
            ...npcChildren,
            ...(npcSpouse ? [npcSpouse] : []),
            ...npcSiblings,
          ]) {
            if (npcById.has(relId) && !connectedIds.has(relId)) {
              connectedIds.add(relId);
              expanded = true;
            }
          }
        }
      }
    }

    // Upsert every connected real NPC into membersById
    for (const npcId of connectedIds) {
      if (npcId === activeCharId) continue;
      const npc = npcById.get(npcId);
      if (!npc) continue;

      const playedIdx = dynasty.playedCharacterIds.indexOf(npcId);
      const archivedSnap = dynasty.archivedCharactersById?.[npcId];
      const birthWM =
        typeof npc.birthWorldMonth === 'number'
          ? npc.birthWorldMonth
          : tick - Math.max(0, npc.ageMonths || 0);

      upsertNode(npc.id, {
        characterId: npc.id,
        name: npc.name,
        gender: npc.gender,
        race: npc.race || activeChar.race,
        birthWorldMonth: birthWM,
        deathWorldMonth: npc.alive ? undefined : npc.deathTick ?? archivedSnap?.deathWorldMonth,
        alive: npc.alive,
        isAdopted: Boolean(
          (npc.familyBackground || '').includes('บุญธรรม') ||
            (npc.lifeHistory || []).some((h) => h.includes('บุญธรรม'))
        ),
        parentIds: (npc.parentIds || [])
          .map((p) => normalizeId(p))
          .filter((x): x is string => Boolean(x)),
        spouseIds: npc.spouseId ? [normalizeId(npc.spouseId)!].filter(Boolean) : [],
        childrenIds: (npc.childrenIds || [])
          .map((c) => normalizeId(c))
          .filter((x): x is string => Boolean(x)),
        siblingIds: (npc.siblingIds || [])
          .map((s) => normalizeId(s))
          .filter((x): x is string => Boolean(x)),
        wasPlayed: playedIdx >= 0 || Boolean(archivedSnap),
        playedGenerationNumber:
          archivedSnap?.generationNumber ?? (playedIdx >= 0 ? playedIdx + 1 : undefined),
        isCurrentPlayer: false,
        careerName: npc.careerName || 'พลเรือน',
        highestRank: npc.rank || 'NONE',
        powerSummary: this.describeNpcPowerShort(npc, state.world.worldType),
        deathCause: npc.alive ? undefined : npc.deathCause || npc.deathReason,
      });
    }

    // 5. Symmetrize parent<->child, spouse<->spouse, sibling<->sibling edges safely (enforcing acyclicity!)
    const validIds = new Set(Object.keys(membersById));
    for (const node of Object.values(membersById)) {
      node.parentIds = this.uniqueStrings(node.parentIds).filter(
        (pid) => pid !== node.characterId && validIds.has(pid)
      );
      node.childrenIds = this.uniqueStrings(node.childrenIds).filter(
        (cid) => cid !== node.characterId && validIds.has(cid)
      );
      node.spouseIds = this.uniqueStrings(node.spouseIds).filter(
        (sid) => sid !== node.characterId && validIds.has(sid)
      );
      node.siblingIds = this.uniqueStrings(node.siblingIds).filter(
        (sid) => sid !== node.characterId && validIds.has(sid)
      );
    }

    // Collect candidate parent->child pairs and rebuild cleanly using cycle-safe linker
    const candidateEdges: Array<[string, string]> = [];
    for (const node of Object.values(membersById)) {
      for (const pid of node.parentIds) {
        candidateEdges.push([pid, node.characterId]);
      }
      for (const cid of node.childrenIds) {
        candidateEdges.push([node.characterId, cid]);
      }
    }
    for (const node of Object.values(membersById)) {
      node.parentIds = [];
      node.childrenIds = [];
    }
    for (const [pid, cid] of candidateEdges) {
      this.safelyLinkParentChild(membersById, pid, cid);
    }

    // Symmetrize spouses & siblings
    for (const node of Object.values(membersById)) {
      for (const sid of node.spouseIds) {
        if (membersById[sid] && !membersById[sid].spouseIds.includes(node.characterId)) {
          membersById[sid].spouseIds.push(node.characterId);
        }
      }
      for (const sibId of node.siblingIds) {
        if (membersById[sibId] && !membersById[sibId].siblingIds.includes(node.characterId)) {
          membersById[sibId].siblingIds.push(node.characterId);
        }
      }
    }

    // 6. Compute REAL kinshipDepthFromFounder via cycle-safe BFS from founderCharacterId
    const founderId = membersById[dynasty.founderCharacterId]
      ? dynasty.founderCharacterId
      : activeCharId;
    dynasty.founderCharacterId = founderId;

    const depthMap = new Map<string, number>();
    const founderSiblingSet = new Set<string>(membersById[founderId]?.siblingIds || []);
    if (membersById[founderId]) {
      depthMap.set(founderId, 0);
      // Downward BFS (children = +1, grandchildren = +2, ...)
      const downQ: Array<{ id: string; depth: number }> = [{ id: founderId, depth: 0 }];
      while (downQ.length > 0) {
        const cur = downQ.shift()!;
        const node = membersById[cur.id];
        if (!node) continue;
        for (const cid of node.childrenIds) {
          if (!depthMap.has(cid)) {
            depthMap.set(cid, cur.depth + 1);
            downQ.push({ id: cid, depth: cur.depth + 1 });
          }
        }
      }
      // Upward BFS (parents = -1, grandparents = -2, ...)
      const upQ: Array<{ id: string; depth: number }> = [{ id: founderId, depth: 0 }];
      while (upQ.length > 0) {
        const cur = upQ.shift()!;
        const node = membersById[cur.id];
        if (!node) continue;
        for (const pid of node.parentIds) {
          if (!depthMap.has(pid)) {
            depthMap.set(pid, cur.depth - 1);
            upQ.push({ id: pid, depth: cur.depth - 1 });
          }
        }
      }
      // Founder's real siblings share depth 0 and their descendants expand downward cleanly
      for (const sibId of founderSiblingSet) {
        if (!depthMap.has(sibId) && membersById[sibId]) {
          depthMap.set(sibId, 0);
          const sibQ: Array<{ id: string; depth: number }> = [{ id: sibId, depth: 0 }];
          while (sibQ.length > 0) {
            const cur = sibQ.shift()!;
            const node = membersById[cur.id];
            if (!node) continue;
            for (const cid of node.childrenIds) {
              if (!depthMap.has(cid)) {
                depthMap.set(cid, cur.depth + 1);
                sibQ.push({ id: cid, depth: cur.depth + 1 });
              }
            }
          }
        }
      }
    }

    for (const node of Object.values(membersById)) {
      const depth = depthMap.has(node.characterId) ? depthMap.get(node.characterId)! : null;
      const isSpouseInLaw =
        depth === null && node.spouseIds.some((sid) => depthMap.has(sid));
      node.kinshipDepthFromFounder = depth;
      node.kinshipRelationToFounderThai = this.resolveKinshipRelationToFounderThai(
        depth,
        node.gender,
        node.characterId === founderId,
        node.isAdopted,
        founderSiblingSet.has(node.characterId),
        isSpouseInLaw
      );
    }

    // 7. Build Played Generations sequence STRICTLY SEPARATED from Real Kinship Depth
    const playedGenerations = this.buildPlayedGenerationsList(state, dynasty, membersById);

    // 8. Build Main Line & Cadet/Collateral Family Branches
    const branches = this.buildDynastyBranches(dynasty, membersById, founderId);
    dynasty.branches = branches;

    // 9. Validate non-circular family tree integrity
    const treeValidation = this.validateFamilyTree(membersById, tick);

    // 10. Compute Family Reputation, Goals & Historical Achievements
    const reputation = this.evaluateDynastyReputation(state, dynasty, membersById);
    const goals = this.evaluateDynastyGoals(state, dynasty, membersById, reputation);
    const historicalAchievements = this.evaluateHistoricalAchievements(
      state,
      dynasty,
      membersById,
      playedGenerations,
      reputation
    );

    dynasty.membersById = membersById;
    dynasty.playedGenerations = playedGenerations;
    dynasty.reputation = reputation;
    if (!Array.isArray(dynasty.traditions)) {
      dynasty.traditions = [];
    }
    dynasty.goals = goals;
    dynasty.historicalAchievements = historicalAchievements;
    dynasty.treeValidation = treeValidation;
    dynasty.lastSyncedWorldMonth = tick;
    dynasty.phase97BInitialized = true;

    return dynasty;
  }

  /**
   * Builds the Played Generations timeline strictly separated from biological kinship depth.
   * Example: Grandfather (depth 0, Gen 1) -> Grandchild (depth 2, Gen 2) records:
   * playedGenerationNumber = 2, kinshipDepthFromFounder = 2, skippedKinshipGenerations = 1,
   * actualKinshipRelationToPrevious = 'หลานชาย/หลานสาว' (NEVER falsely marked as direct child).
   */
  private static buildPlayedGenerationsList(
    state: GameState,
    dynasty: DynastyCoreState,
    membersById: Record<string, DynastyMemberNode>
  ): PlayedGenerationRecord[] {
    const records: PlayedGenerationRecord[] = [];
    const seenCharIds = new Set<string>();
    const transferByToId = new Map(
      (dynasty.successorTransferLog || []).map((t) => [t.toCharacterId, t])
    );

    const orderedHistory = [...(state.generationHistory || [])].sort(
      (a, b) => a.generationNumber - b.generationNumber
    );

    let prevDepth: number | null = null;
    for (const h of orderedHistory) {
      if (seenCharIds.has(h.characterId)) continue;
      seenCharIds.add(h.characterId);
      const node = membersById[h.characterId];
      const depth = node?.kinshipDepthFromFounder ?? (h.generationNumber === 1 ? 0 : null);
      const transfer = transferByToId.get(h.characterId);
      const skipped =
        prevDepth !== null && depth !== null ? Math.max(0, depth - prevDepth - 1) : 0;

      records.push({
        playedGenerationNumber: h.generationNumber,
        characterId: h.characterId,
        name: h.name,
        kinshipDepthFromFounder: depth,
        actualKinshipRelationToPrevious:
          transfer?.relationLabelThai ||
          h.relationToPrevious ||
          (h.generationNumber === 1 ? 'ผู้ก่อตั้งตระกูล' : 'ผู้สืบทอดสายตรง'),
        skippedKinshipGenerations: skipped,
        startWorldMonth: transfer?.worldMonth ?? (h.generationNumber === 1 ? 0 : h.birthWorldMonth),
        endWorldMonth: h.deathWorldMonth,
        isActive: false,
      });
      prevDepth = depth;
    }

    // Active character (if not already finalized in generationHistory)
    const activeChar = state.character;
    const activeId = activeChar.characterId || dynasty.founderCharacterId;
    if (!seenCharIds.has(activeId)) {
      const node = membersById[activeId];
      const depth =
        node?.kinshipDepthFromFounder ?? ((state.generationNumber || 1) === 1 ? 0 : null);
      const transfer = transferByToId.get(activeId);
      const skipped =
        prevDepth !== null && depth !== null ? Math.max(0, depth - prevDepth - 1) : 0;

      records.push({
        playedGenerationNumber: state.generationNumber || 1,
        characterId: activeId,
        name: activeChar.name,
        kinshipDepthFromFounder: depth,
        actualKinshipRelationToPrevious:
          transfer?.relationLabelThai ||
          ((state.generationNumber || 1) === 1 ? 'ผู้ก่อตั้งตระกูล' : 'ผู้สืบทอดสายตรง'),
        skippedKinshipGenerations: skipped,
        startWorldMonth:
          transfer?.worldMonth ??
          ((state.generationNumber || 1) === 1 ? 0 : activeChar.birthWorldMonth ?? 0),
        endWorldMonth: activeChar.alive ? undefined : activeChar.deathTick ?? state.tick,
        isActive: activeChar.alive,
      });
    } else {
      // Mark active flag if somehow revived or dead
      const existing = records.find((r) => r.characterId === activeId);
      if (existing) {
        existing.isActive = activeChar.alive;
      }
    }

    return records.sort((a, b) => a.playedGenerationNumber - b.playedGenerationNumber);
  }

  /**
   * Computes Main Branch + real Cadet/Collateral Branches without inventing fictional members.
   */
  private static buildDynastyBranches(
    dynasty: DynastyCoreState,
    membersById: Record<string, DynastyMemberNode>,
    founderId: string
  ): DynastyBranch[] {
    const founder = membersById[founderId];
    if (!founder) return [];

    const playedSet = new Set(dynasty.playedCharacterIds || [founderId]);
    const mainBranchId = 'branch_main';
    const mainBranchName = `สายหลัก${dynasty.dynastyName}`;

    // Identify cadet branch founders:
    // 1. Real siblings of the founder who have children or spouses
    // 2. Non-played children of played characters who have children of their own (forming a real sub-branch)
    const cadetRoots: DynastyMemberNode[] = [];
    const seenRoots = new Set<string>([founderId]);

    for (const sibId of founder.siblingIds) {
      const sib = membersById[sibId];
      if (sib && !playedSet.has(sibId) && (sib.childrenIds.length > 0 || sib.spouseIds.length > 0)) {
        if (!seenRoots.has(sibId)) {
          seenRoots.add(sibId);
          cadetRoots.push(sib);
        }
      }
    }

    for (const playedId of playedSet) {
      const pNode = membersById[playedId];
      if (!pNode) continue;
      for (const cid of pNode.childrenIds) {
        const child = membersById[cid];
        if (!child || playedSet.has(cid)) continue;
        // Don't classify an ancestor of a played character (e.g. skipped parent of played grandchild) as cadet
        const descOfChild = this.getDescendants(membersById, cid);
        const leadsToPlayed = descOfChild.some((d) => playedSet.has(d.characterId));
        if (!leadsToPlayed && child.childrenIds.length > 0 && !seenRoots.has(cid)) {
          seenRoots.add(cid);
          cadetRoots.push(child);
        }
      }
    }

    // Assign branch membership
    const branchMemberSets = new Map<string, Set<string>>();
    branchMemberSets.set(mainBranchId, new Set<string>());

    const cadetBranchMeta = new Map<
      string,
      { branchName: string; root: DynastyMemberNode }
    >();

    const assignedToCadet = new Set<string>();
    for (const root of cadetRoots) {
      const branchId = `branch_cadet_${root.characterId}`;
      const branchName = `สายรอง — สายของ ${root.name}`;
      cadetBranchMeta.set(branchId, { branchName, root });
      const set = new Set<string>([root.characterId]);
      assignedToCadet.add(root.characterId);
      for (const sid of root.spouseIds) {
        if (membersById[sid] && !playedSet.has(sid)) {
          set.add(sid);
          assignedToCadet.add(sid);
        }
      }
      for (const desc of this.getDescendants(membersById, root.characterId)) {
        if (!playedSet.has(desc.characterId)) {
          set.add(desc.characterId);
          assignedToCadet.add(desc.characterId);
          for (const dSpouse of desc.spouseIds) {
            if (membersById[dSpouse] && !playedSet.has(dSpouse)) {
              set.add(dSpouse);
              assignedToCadet.add(dSpouse);
            }
          }
        }
      }
      branchMemberSets.set(branchId, set);
    }

    // Everyone not in a cadet branch belongs to the Main Branch
    const mainSet = branchMemberSets.get(mainBranchId)!;
    for (const node of Object.values(membersById)) {
      if (!assignedToCadet.has(node.characterId)) {
        mainSet.add(node.characterId);
        node.branchId = mainBranchId;
        node.branchName = mainBranchName;
      }
    }

    const branches: DynastyBranch[] = [];
    const buildBranchObj = (
      branchId: string,
      branchName: string,
      isMainBranch: boolean,
      root: DynastyMemberNode,
      memberSet: Set<string>
    ): DynastyBranch => {
      const memberIds = Array.from(memberSet);
      let livingCount = 0;
      let deceasedCount = 0;
      let maxRankScore = 0;
      let head: DynastyMemberNode | null = null;

      for (const mid of memberIds) {
        const m = membersById[mid];
        if (!m) continue;
        m.branchId = branchId;
        m.branchName = branchName;
        if (m.alive) livingCount += 1;
        else deceasedCount += 1;
        const rs = RANK_SCORE_MAP[m.highestRank] || 0;
        if (rs > maxRankScore) maxRankScore = rs;
        if (isMainBranch && m.isCurrentPlayer) {
          head = m;
        }
      }

      if (!head) {
        // Pick highest-rank living member or oldest living member, else branch founder
        const livingMembers = memberIds
          .map((id) => membersById[id])
          .filter((m): m is DynastyMemberNode => Boolean(m && m.alive))
          .sort(
            (a, b) =>
              (RANK_SCORE_MAP[b.highestRank] || 0) - (RANK_SCORE_MAP[a.highestRank] || 0) ||
              a.birthWorldMonth - b.birthWorldMonth
          );
        head = livingMembers[0] || root;
      }

      const branchPrestige = this.clamp(
        Math.round(15 + livingCount * 4 + maxRankScore * 7 + (isMainBranch ? 10 : 0)),
        5,
        100
      );

      return {
        branchId,
        branchName,
        isMainBranch,
        branchFounderId: root.characterId,
        branchFounderName: root.name,
        headCharacterId: head?.characterId || null,
        headName: head?.name || root.name,
        memberIds,
        livingMemberCount: livingCount,
        deceasedMemberCount: deceasedCount,
        foundedWorldMonth: Math.max(0, root.birthWorldMonth),
        branchPrestige,
      };
    };

    branches.push(buildBranchObj(mainBranchId, mainBranchName, true, founder, mainSet));
    for (const [bId, meta] of cadetBranchMeta.entries()) {
      const set = branchMemberSets.get(bId)!;
      branches.push(buildBranchObj(bId, meta.branchName, false, meta.root, set));
    }

    return branches;
  }

  /**
   * Computes Family Reputation honestly from current + historical achievements, wealth, rank, and civic influence.
   */
  private static evaluateDynastyReputation(
    state: GameState,
    dynasty: DynastyCoreState,
    membersById: Record<string, DynastyMemberNode>
  ): DynastyReputationState {
    const prev = dynasty.reputation;
    const allMembers = Object.values(membersById);
    const highestRankScore = allMembers.reduce(
      (max, m) => Math.max(max, RANK_SCORE_MAP[m.highestRank] || 0),
      0
    );
    const rankCountHigh = allMembers.filter(
      (m) => (RANK_SCORE_MAP[m.highestRank] || 0) >= RANK_SCORE_MAP.B
    ).length;

    const netWorth =
      state.personalFinances?.netWorth ?? state.character.stats.money ?? 0;
    const wealthPrestige = this.clamp(
      Math.round(Math.log10(Math.max(100, netWorth)) * 15 - 15),
      5,
      100
    );

    const powerRenown = this.clamp(
      Math.round(highestRankScore * 9 + rankCountHigh * 5 + (state.character.awakened ? 8 : 0)),
      5,
      100
    );

    const activeOrgCount = (state.organizationMemberships || []).filter(
      (m) => m.isPlayer && m.status === 'ACTIVE'
    ).length;
    const civicInfluence = this.clamp(
      Math.round(
        10 +
          (state.character.stats.fame || 0) * 0.55 +
          activeOrgCount * 8 +
          (state.generationNumber || 1) * 4
      ),
      5,
      100
    );

    const goalBonus = (dynasty.goals || [])
      .filter((g) => g.completed)
      .reduce((sum, g) => sum + (g.rewardReputationBonus || 0), 0);
    const traditionBonus = (dynasty.traditions || []).length * 3;
    const honor = this.clamp(
      Math.round(
        Math.max(
          prev?.honor ?? 18,
          15 +
            (state.character.stats.fame || 0) * 0.4 +
            (state.generationHistory?.length || 0) * 5 +
            traditionBonus
        )
      ),
      0,
      100
    );
    const notoriety = prev?.notoriety ?? 0;

    const computedOverall = this.clamp(
      Math.round(
        honor * 0.3 +
          wealthPrestige * 0.22 +
          powerRenown * 0.28 +
          civicInfluence * 0.2 +
          goalBonus * 0.25 -
          notoriety * 0.15
      ),
      0,
      100
    );

    const tier = this.getReputationTier(computedOverall);
    return {
      overallScore: computedOverall,
      honor,
      wealthPrestige,
      powerRenown,
      civicInfluence,
      notoriety,
      tierCode: tier.tierCode,
      tierLabelThai: tier.tierLabelThai,
      recentChanges: (prev?.recentChanges || []).slice(0, 20),
    };
  }

  /**
   * Evaluates 6 multi-generational Dynasty Goals honestly from real game & dynasty state.
   */
  private static evaluateDynastyGoals(
    state: GameState,
    dynasty: DynastyCoreState,
    membersById: Record<string, DynastyMemberNode>,
    reputation: DynastyReputationState
  ): DynastyGoal[] {
    const prevById = new Map((dynasty.goals || []).map((g) => [g.goalId, g]));
    const tick = state.worldMonth ?? state.tick ?? 0;
    const activeName = state.character.name;

    const allMembers = Object.values(membersById);
    const livingDescendantsOfFounder = this.getDescendants(
      membersById,
      dynasty.founderCharacterId
    ).filter((d) => d.alive).length;
    const highestRankScore = allMembers.reduce(
      (max, m) => Math.max(max, RANK_SCORE_MAP[m.highestRank] || 0),
      0
    );
    const netWorth = state.personalFinances?.netWorth ?? state.character.stats.money ?? 0;
    const currentGen = state.generationNumber || 1;
    const worldYearsElapsed = Math.floor(tick / 12);

    const defs: Array<{
      goalId: string;
      titleThai: string;
      descriptionThai: string;
      category: DynastyGoal['category'];
      targetValue: number;
      currentValue: number;
      rewardReputationBonus: number;
    }> = [
      {
        goalId: 'goal_three_generations',
        titleThai: 'สายเลือดยืนยง 3 ชั่วอายุคน',
        descriptionThai: 'ส่งต่อการดำเนินชีวิตในโลกเดิมต่อเนื่องจนถึงรุ่นที่ 3',
        category: 'LINEAGE',
        targetValue: 3,
        currentValue: currentGen,
        rewardReputationBonus: 8,
      },
      {
        goalId: 'goal_five_living_descendants',
        titleThai: 'ตระกูลแผ่กิ่งก้านสาขา',
        descriptionThai: 'มีลูกหลานสายตรงของผู้ก่อตั้งที่ยังมีชีวิตพร้อมกันอย่างน้อย 5 คน',
        category: 'LINEAGE',
        targetValue: 5,
        currentValue: livingDescendantsOfFounder,
        rewardReputationBonus: 6,
      },
      {
        goalId: 'goal_dynasty_reputation_65',
        titleThai: 'เกียรติภูมิแห่งตระกูลวีรชน',
        descriptionThai: 'สร้างชื่อเสียงตระกูลให้แตะระดับ 65/100 ขึ้นไป',
        category: 'PRESTIGE',
        targetValue: 65,
        currentValue: reputation.overallScore,
        rewardReputationBonus: 8,
      },
      {
        goalId: 'goal_high_rank_champion',
        titleThai: 'ยอดฝีมือระดับ Rank A ขึ้นไปในสายตระกูล',
        descriptionThai: 'มีสมาชิกในตระกูลที่บรรลุระดับ Rank A หรือสูงกว่า',
        category: 'POWER',
        targetValue: RANK_SCORE_MAP.A,
        currentValue: highestRankScore,
        rewardReputationBonus: 7,
      },
      {
        goalId: 'goal_dynasty_wealth_250k',
        titleThai: 'รากฐานความมั่งคั่งข้ามรุ่น',
        descriptionThai: 'สะสมมูลค่าทรัพย์สินสุทธิของผู้นำตระกูลถึง 250,000',
        category: 'WEALTH',
        targetValue: 250000,
        currentValue: Math.max(0, Math.round(netWorth)),
        rewardReputationBonus: 6,
      },
      {
        goalId: 'goal_century_of_history',
        titleThai: 'ตระกูลผู้ผ่านร้อนผ่านหนาว 100 ปีโลก',
        descriptionThai: 'รักษาสายตระกูลให้ดำรงอยู่ในโลกเดิมครบ 100 ปี (1,200 เดือนโลก)',
        category: 'HISTORY',
        targetValue: 100,
        currentValue: worldYearsElapsed,
        rewardReputationBonus: 10,
      },
    ];

    return defs.map((def) => {
      const prev = prevById.get(def.goalId);
      const alreadyDone = Boolean(prev?.completed);
      const nowDone = alreadyDone || def.currentValue >= def.targetValue;
      const pct = nowDone
        ? 100
        : Math.min(99, Math.round((Math.max(0, def.currentValue) / Math.max(1, def.targetValue)) * 100));

      return {
        goalId: def.goalId,
        titleThai: def.titleThai,
        descriptionThai: def.descriptionThai,
        category: def.category,
        targetValue: def.targetValue,
        currentValue: nowDone ? Math.max(def.currentValue, def.targetValue) : def.currentValue,
        progressPct: pct,
        completed: nowDone,
        completedAtWorldMonth: prev?.completedAtWorldMonth ?? (nowDone ? tick : undefined),
        completedByCharacterName: prev?.completedByCharacterName ?? (nowDone ? activeName : undefined),
        rewardReputationBonus: def.rewardReputationBonus,
      };
    });
  }

  /**
   * Evaluates permanent multi-generational Historical Achievements strictly from verified facts.
   */
  private static evaluateHistoricalAchievements(
    state: GameState,
    dynasty: DynastyCoreState,
    membersById: Record<string, DynastyMemberNode>,
    playedGenerations: PlayedGenerationRecord[],
    reputation: DynastyReputationState
  ): DynastyHistoricalAchievement[] {
    const existing = [...(dynasty.historicalAchievements || [])];
    const hasId = (id: string) => existing.some((a) => a.achievementId === id);
    const tick = state.worldMonth ?? state.tick ?? 0;
    const activeChar = state.character;
    const activeId = activeChar.characterId || dynasty.founderCharacterId;
    const genNum = state.generationNumber || 1;

    const unlock = (
      achievementId: string,
      titleThai: string,
      descriptionThai: string,
      category: DynastyHistoricalAchievement['category'],
      evidenceThai: string
    ) => {
      if (hasId(achievementId)) return;
      existing.push({
        achievementId,
        titleThai,
        descriptionThai,
        category,
        unlockedAtWorldMonth: tick,
        achievedByCharacterId: activeId,
        achievedByCharacterName: activeChar.name,
        playedGenerationNumber: genNum,
        evidenceThai,
      });
    };

    // 1. Dynasty Founded
    unlock(
      'ach_dynasty_founded',
      `ปฐมบทแห่ง${dynasty.dynastyName}`,
      'ก่อตั้งสายตระกูลและบันทึกประวัติศาสตร์รุ่นแรกในโลกใบนี้',
      'FOUNDING',
      `ผู้ก่อตั้ง: ${dynasty.founderName} (ปีโลกที่ ${TimeEngine.getWorldYear(dynasty.foundedWorldMonth)})`
    );

    // 2. First Generational Succession (Gen 2+)
    if (genNum >= 2 || playedGenerations.length >= 2) {
      unlock(
        'ach_first_succession',
        'การสืบทอดสายเลือดครั้งแรก',
        'ส่งต่อเจตนารมณ์และชีวิตในโลกเดิมไปยังลูกหลานรุ่นถัดไปได้สำเร็จ',
        'LINEAGE',
        `รุ่นที่ 2: ${playedGenerations[1]?.name || activeChar.name}`
      );
    }

    // 3. Three-Generation Dynasty
    if (genNum >= 3 || playedGenerations.length >= 3) {
      unlock(
        'ach_three_generations',
        'ตระกูลสามชั่วอายุคน',
        'ดำเนินสายตระกูลต่อเนื่องในโลกเดิมครบ 3 รุ่น',
        'LINEAGE',
        `รุ่นที่ 3: ${playedGenerations[2]?.name || activeChar.name}`
      );
    }

    // 4. Skipped-Generation Succession (e.g. Grandfather -> Grandchild)
    const skippedGen = playedGenerations.find((g) => g.skippedKinshipGenerations >= 1);
    if (skippedGen) {
      unlock(
        'ach_cross_generation_heir',
        'ผู้สืบทอดข้ามรุ่น',
        'ส่งต่อตระกูลข้ามชั้นเครือญาติไปยังหลานหรือเหลนสายตรงโดยยังคงประวัติศาสตร์เดิมครบถ้วน',
        'LINEAGE',
        `${skippedGen.name} (${skippedGen.actualKinshipRelationToPrevious}, ข้าม ${skippedGen.skippedKinshipGenerations} ชั้นเครือญาติ)`
      );
    }

    // 5. Cadet Branch Established
    const cadetCount = (dynasty.branches || []).filter((b) => !b.isMainBranch).length;
    if (cadetCount >= 1) {
      unlock(
        'ach_cadet_branch',
        'กิ่งก้านสายรองแห่งตระกูล',
        'สายตระกูลขยายตัวจนก่อเกิดสายรองที่มีครอบครัวและลูกหลานของตนเอง',
        'LINEAGE',
        `จำนวนสายรองปัจจุบัน: ${cadetCount} สาย`
      );
    }

    // 6. First Tradition Established
    if ((dynasty.traditions || []).length >= 1) {
      const firstTrad = dynasty.traditions![0];
      unlock(
        'ach_first_tradition',
        'ประเพณีประจำตระกูลบทแรก',
        'บัญญัติประเพณีหรือแนวทางปฏิบัติประจำตระกูลเพื่อสืบทอดสู่ลูกหลาน',
        'FOUNDING',
        `ประเพณี: ${firstTrad.nameThai}`
      );
    }

    // 7. Rank S+ Champion in the Dynasty
    const sMember = Object.values(membersById).find(
      (m) => (RANK_SCORE_MAP[m.highestRank] || 0) >= RANK_SCORE_MAP.S
    );
    if (sMember) {
      unlock(
        'ach_rank_s_dynasty',
        'สายเลือดระดับ Rank S',
        'ตระกูลได้ให้กำเนิดยอดฝีมือระดับ Rank S หรือสูงกว่า',
        'POWER',
        `${sMember.name} (Rank ${sMember.highestRank})`
      );
    }

    // 8. Renowned Reputation (65+)
    if (reputation.overallScore >= 65) {
      unlock(
        'ach_renowned_house',
        'ตระกูลผู้เกรียงไกร',
        'สร้างชื่อเสียงและเกียรติภูมิของตระกูลให้เป็นที่ประจักษ์ทั่วแผ่นดิน',
        'WORLD_HISTORY',
        `ระดับชื่อเสียงตระกูล: ${reputation.overallScore}/100 (${reputation.tierLabelThai})`
      );
    }

    return existing;
  }

  /**
   * Lists available traditions filtered by current world (excluding already-adopted ones).
   */
  public static getAvailableTraditions(state: GameState): DynastyTraditionDefinition[] {
    const world = state.character.world;
    const adoptedIds = new Set(
      (state.dynastyOverview?.traditions || []).map((t) => t.traditionId)
    );
    return DYNASTY_TRADITIONS_CATALOG.filter(
      (t) =>
        (t.worldScope === 'common' || t.worldScope === world) && !adoptedIds.has(t.traditionId)
    );
  }

  /**
   * Renames the Dynasty cleanly (player action).
   */
  public static renameDynasty(
    state: GameState,
    rawName: string
  ): { success: boolean; message: string } {
    this.syncDynastyRegistry(state);
    const cleaned = (rawName || '').trim().replace(/\s+/g, ' ');
    if (cleaned.length < 2 || cleaned.length > 40) {
      return {
        success: false,
        message: 'ชื่อตระกูลต้องมีความยาวระหว่าง 2 ถึง 40 ตัวอักษร',
      };
    }
    const dynasty = state.dynastyOverview!;
    dynasty.dynastyName = cleaned;
    // Update main branch name to reflect new dynasty name
    for (const branch of dynasty.branches || []) {
      if (branch.isMainBranch) {
        branch.branchName = `สายหลัก${cleaned}`;
      }
    }
    this.syncDynastyRegistry(state);
    return {
      success: true,
      message: `เปลี่ยนชื่อตระกูลเป็น "${cleaned}" เรียบร้อยแล้ว`,
    };
  }

  /**
   * Adopts a Family Tradition if eligibility & budget conditions are met (max 3 active traditions).
   */
  public static adoptDynastyTradition(
    state: GameState,
    traditionId: string
  ): { success: boolean; message: string } {
    this.syncDynastyRegistry(state);
    const dynasty = state.dynastyOverview!;
    if (!state.character.alive || state.status === 'DEAD') {
      return { success: false, message: 'ไม่สามารถบัญญัติประเพณีตระกูลได้เมื่อตัวละครเสียชีวิตแล้ว' };
    }

    const def = DYNASTY_TRADITIONS_CATALOG.find((t) => t.traditionId === traditionId);
    if (!def) {
      return { success: false, message: 'ไม่พบประเพณีตระกูลที่ระบุ' };
    }
    if (def.worldScope !== 'common' && def.worldScope !== state.character.world) {
      return { success: false, message: 'ประเพณีนี้ไม่สอดคล้องกับโลกปัจจุบัน' };
    }

    const activeTraditions = dynasty.traditions || [];
    if (activeTraditions.some((t) => t.traditionId === traditionId)) {
      return { success: false, message: `ตระกูลได้บัญญัติ "${def.nameThai}" ไว้แล้ว` };
    }
    if (activeTraditions.length >= MAX_ACTIVE_DYNASTY_TRADITIONS) {
      return {
        success: false,
        message: `ตระกูลสามารถถือครองประเพณีหลักได้สูงสุด ${MAX_ACTIVE_DYNASTY_TRADITIONS} ประการ`,
      };
    }

    const currentRep = dynasty.reputation?.overallScore ?? 0;
    if (currentRep < def.minReputationRequired) {
      return {
        success: false,
        message: `ต้องมีชื่อเสียงตระกูลอย่างน้อย ${def.minReputationRequired} (ปัจจุบัน ${currentRep})`,
      };
    }
    const currentGen = state.generationNumber || 1;
    if (currentGen < def.minGenerationRequired) {
      return {
        success: false,
        message: `ต้องดำเนินตระกูลถึงรุ่นที่ ${def.minGenerationRequired} ขึ้นไป`,
      };
    }
    if (state.character.stats.money < def.adoptionCostMoney) {
      return {
        success: false,
        message: `เงินทุนไม่เพียงพอ (ต้องใช้ ${def.adoptionCostMoney.toLocaleString()} สำหรับพิธีบัญญัติประเพณี)`,
      };
    }

    state.character.stats.money -= def.adoptionCostMoney;
    if (state.personalFinances) {
      state.personalFinances.cash = state.character.stats.money;
    }

    const entry: ActiveDynastyTradition = {
      traditionId: def.traditionId,
      nameThai: def.nameThai,
      mottoThai: def.mottoThai,
      category: def.category,
      effectSummaryThai: def.effectSummaryThai,
      adoptedAtWorldMonth: state.worldMonth ?? state.tick ?? 0,
      adoptedByCharacterId: state.character.characterId || dynasty.founderCharacterId,
      adoptedByCharacterName: state.character.name,
      adoptedInGeneration: currentGen,
    };

    dynasty.traditions = [...activeTraditions, entry];
    if (dynasty.reputation) {
      dynasty.reputation.recentChanges.unshift({
        id: `drep_${state.tick}_${def.traditionId}`,
        worldMonth: state.worldMonth ?? state.tick ?? 0,
        delta: 3,
        reasonThai: `บัญญัติประเพณีประจำตระกูล "${def.nameThai}"`,
        actorName: state.character.name,
      });
      dynasty.reputation.recentChanges = dynasty.reputation.recentChanges.slice(0, 20);
    }

    this.syncDynastyRegistry(state);
    return {
      success: true,
      message: `บัญญัติประเพณี "${def.nameThai}" ประจำ${dynasty.dynastyName}สำเร็จ!`,
    };
  }

  /**
   * Lightweight monthly Dynasty tick: applies deterministic active tradition bonuses
   * and keeps the Family Tree, Branches, Reputation, Goals, and Historical Achievements synced.
   */
  public static applyMonthlyDynastyTick(state: GameState): { unlockedAchievements: string[] } {
    if (!state.character.alive || state.status === 'DEAD') {
      return { unlockedAchievements: [] };
    }
    const prevAchIds = new Set(
      (state.dynastyOverview?.historicalAchievements || []).map((a) => a.achievementId)
    );
    const shouldFullSync =
      !state.dynastyOverview ||
      !state.dynastyOverview.membersById ||
      state.npcs.length <= 500 ||
      state.tick <= 1 ||
      state.tick % 12 === 0;
    const dynasty =
      shouldFullSync || !state.dynastyOverview
        ? this.syncDynastyRegistry(state)
        : state.dynastyOverview;
    const ageYears = TimeEngine.getAgeYears(state.character.ageMonths);

    // Apply subtle deterministic monthly effects from active Family Traditions (only for age >= 6 so infants stay realistic)
    if (ageYears >= 6 && (dynasty.traditions || []).length > 0) {
      for (const active of dynasty.traditions || []) {
        const def = DYNASTY_TRADITIONS_CATALOG.find((t) => t.traditionId === active.traditionId);
        if (!def) continue;
        const b = def.monthlyBonuses;
        if (b.statBonus) {
          if (b.statBonus.str) state.character.stats.str += b.statBonus.str;
          if (b.statBonus.agi) state.character.stats.agi += b.statBonus.agi;
          if (b.statBonus.vit) state.character.stats.vit += b.statBonus.vit;
          if (b.statBonus.int) state.character.stats.int += b.statBonus.int;
          if (b.statBonus.sense) state.character.stats.sense += b.statBonus.sense;
          if (b.statBonus.mana && (state.character.awakened || state.character.world === 'isekai')) {
            state.character.stats.mana += b.statBonus.mana;
          }
        }
        if (b.moodBonus) {
          state.character.stats.mood = Math.min(100, state.character.stats.mood + b.moodBonus);
        }
        if (b.familyStabilityBonus && state.household) {
          state.household.familyStability = Math.min(
            100,
            state.household.familyStability + b.familyStabilityBonus * 0.25
          );
        }
      }
    }

    const newlyUnlocked = (dynasty.historicalAchievements || [])
      .filter((a) => !prevAchIds.has(a.achievementId))
      .map((a) => a.titleThai);
    return { unlockedAchievements: newlyUnlocked };
  }

  /**
   * Builds a complete, UI-ready DynastyFamilyTreeView for both Live Gameplay (Family Tab) and Death Summary.
   */
  public static buildDynastyFamilyTreeView(state: GameState): DynastyFamilyTreeView {
    const dynasty = this.syncDynastyRegistry(state);
    const membersById = dynasty.membersById || {};
    const allMembers = Object.values(membersById);
    const activeCharId = state.character.characterId || dynasty.founderCharacterId;

    const depthGroupsMap = new Map<string, { depth: number | null; members: DynastyMemberNode[] }>();
    for (const m of allMembers) {
      const key = m.kinshipDepthFromFounder === null ? 'inlaw' : String(m.kinshipDepthFromFounder);
      if (!depthGroupsMap.has(key)) {
        depthGroupsMap.set(key, { depth: m.kinshipDepthFromFounder, members: [] });
      }
      depthGroupsMap.get(key)!.members.push(m);
    }

    const depthLabel = (d: number | null): string => {
      if (d === null) return 'คู่สมรสและเครือญาติสายสมรส';
      if (d === 0) return 'ชั้นผู้ก่อตั้งตระกูล (ชั้นที่ 0)';
      if (d === 1) return 'ชั้นบุตรของผู้ก่อตั้ง (ชั้นที่ 1)';
      if (d === 2) return 'ชั้นหลานของผู้ก่อตั้ง (ชั้นที่ 2)';
      if (d === 3) return 'ชั้นเหลนของผู้ก่อตั้ง (ชั้นที่ 3)';
      if (d > 3) return `ชั้นลูกหลานสายตรง (ชั้นที่ ${d})`;
      if (d === -1) return 'ชั้นบิดามารดาของผู้ก่อตั้ง';
      return `ชั้นบรรพบุรุษก่อนผู้ก่อตั้ง (ชั้นที่ ${d})`;
    };

    const membersByDepth = Array.from(depthGroupsMap.values())
      .sort((a, b) => {
        if (a.depth === null && b.depth === null) return 0;
        if (a.depth === null) return 1;
        if (b.depth === null) return -1;
        return a.depth - b.depth;
      })
      .map((g) => ({
        depth: g.depth,
        labelThai: depthLabel(g.depth),
        members: g.members.sort((a, b) => a.birthWorldMonth - b.birthWorldMonth),
      }));

    return {
      dynastyId: dynasty.dynastyId,
      dynastyName: dynasty.dynastyName,
      founder: membersById[dynasty.founderCharacterId] || null,
      ancestorsOfCurrent: this.getAncestors(membersById, activeCharId),
      descendantsOfCurrent: this.getDescendants(membersById, activeCharId),
      membersByDepth,
      branches: dynasty.branches || [],
      playedGenerations: dynasty.playedGenerations || [],
      reputation: dynasty.reputation || {
        overallScore: 15,
        honor: 15,
        wealthPrestige: 10,
        powerRenown: 10,
        civicInfluence: 10,
        notoriety: 0,
        tierCode: 'OBSCURE',
        tierLabelThai: 'ตระกูลสามัญผู้บุกเบิก',
        recentChanges: [],
      },
      traditions: dynasty.traditions || [],
      availableTraditions: this.getAvailableTraditions(state),
      goals: dynasty.goals || [],
      historicalAchievements: dynasty.historicalAchievements || [],
      validation: dynasty.treeValidation || this.validateFamilyTree(membersById, state.tick || 0),
      totalMembers: allMembers.length,
      livingMembers: allMembers.filter((m) => m.alive).length,
      deceasedMembers: allMembers.filter((m) => !m.alive).length,
    };
  }
}
