import {
  ArchivedPlayerSnapshot,
  CharacterStats,
  DynastyCoreState,
  GameState,
  GenerationHistoryEntry,
  GenerationIntroBanner,
  LifeSummaryRecord,
  NPCEntity,
  NPCRelationshipRole,
  PlayerCharacter,
  PlayerSkill,
  SuccessorCandidate,
  SuccessorRelationKind,
  SuccessorTransferRecord,
  SuccessorTransferResult,
} from '../types/game';
import { SeededRNG } from '../utils/rng';
import { TimeEngine } from './TimeEngine';
import { CharacterEngine } from './CharacterEngine';
import { Phase6LifeEngine } from './Phase6LifeEngine';
import { Phase87AwakeningAndSkillEngine } from './Phase87AwakeningAndSkillEngine';
import { Phase93OrganizationEngine } from './Phase93OrganizationEngine';
import { DeathEngine } from './DeathEngine';
import { RelationshipEngine } from './RelationshipEngine';
import { ContextualRealismEngine } from './ContextualRealismEngine';
import { AdaptiveLifeEngine } from './AdaptiveLifeEngine';
import { getSkillById } from '../data/skills';
import { getPowerDefinitionById, getAwakeningAbilityById, getBlessingById } from '../data/rpgCatalog';
import { getCareerById } from '../data/careers';
import { Phase97BDynastyEngine } from './Phase97BDynastyEngine';
import { Phase97CInheritanceEngine } from './Phase97CInheritanceEngine';
import { Phase97DKnowledgeEngine } from './Phase97DKnowledgeEngine';
import { Phase97EGenerationalStoryEngine } from './Phase97EGenerationalStoryEngine';
import { Phase97FSaveAndPerformanceEngine } from './Phase97FSaveAndPerformanceEngine';
import { Phase98DLegacyAndSchoolEngine } from './Phase98DLegacyAndSchoolEngine';
import { Phase98APowerEvolutionEngine } from './Phase98APowerEvolutionEngine';
import { Phase99ProceduralNarrativeEngine } from './Phase99ProceduralNarrativeEngine';
import { getPowerEvolutionById } from '../data/powerEvolutions';
import {
  MAX_ACTIVE_CUSTOM_SKILLS,
  calculateActiveCustomSkillsEffectsSummary
} from '../data/customSkillCatalog';

/**
 * PHASE 9.7A — GENERATIONAL GAMEPLAY & ATOMIC CHARACTER TRANSFER ENGINE
 *
 * Responsibilities:
 * 1. Separate World Time (worldMonth) from Character Age (characterAgeMonths = worldMonth - birthWorldMonth).
 * 2. Separate Identities: worldId, dynastyId, characterId, lifeId, sessionId, slotGeneration, saveRevision.
 * 3. Separate World Milestones (First Gate — once per world) from Character Milestones (Age 12 Awakening/Blessing).
 * 4. Resolve death strictly once (idempotent Legacy Record, Organization Succession & Estate Execution).
 * 5. Discover REAL living direct descendants from the Family Registry (never fabricate fake heirs).
 * 6. Execute atomic, rollback-safe Character Transfer preserving 100% of World State & Successor State.
 */
export class Phase97GenerationalEngine {
  private static transferEntropy = 0;

  private static generateTransferId(prefix: string): string {
    this.transferEntropy += 1;
    const rand = Math.floor(Math.random() * 0xffffff)
      .toString(16)
      .padStart(6, '0');
    return `${prefix}_${Date.now()}_${this.transferEntropy}_${rand}`;
  }

  public static deriveDynastyNameFromCharacter(name: string): string {
    const trimmed = (name || '').trim();
    if (!trimmed) return 'ตระกูลผู้บุกเบิก';
    const parts = trimmed.split(/\s+/);
    const familyPart = parts.length >= 2 ? parts[parts.length - 1] : parts[0];
    return familyPart.startsWith('ตระกูล') ? familyPart : `ตระกูล${familyPart}`;
  }

  /**
   * Backward-compatible, idempotent initialization/migration for Phase 9.7A fields.
   * NEVER fabricates fake NPCs or fake historical records.
   */
  public static ensurePhase97State(state: GameState): void {
    if (!state || !state.character || !state.world) return;

    const tick = Math.max(0, Math.floor(state.tick || 0));
    state.worldMonth = tick;
    state.world.worldMonth = tick;

    if (!state.worldId) {
      state.worldId = state.world.worldId || `world_${state.character.world}_${state.seed}`;
    }
    state.world.worldId = state.worldId;

    if (!state.dynastyId) {
      state.dynastyId = `dyn_${state.character.world}_${state.seed}`;
    }

    if (typeof state.generationNumber !== 'number' || state.generationNumber < 1) {
      state.generationNumber = 1;
    }

    // Character stable identity & birthWorldMonth
    if (!state.character.characterId) {
      state.character.characterId = `char_founder_${state.seed}`;
    }
    state.activeCharacterId = state.character.characterId;

    if (typeof state.character.birthWorldMonth !== 'number') {
      state.character.birthWorldMonth = Math.max(0, tick - Math.max(0, state.character.ageMonths || 0));
    }
    if (typeof state.character.generationNumber !== 'number' || state.character.generationNumber < 1) {
      state.character.generationNumber = state.generationNumber;
    }

    // Per-character milestone flags (preserving existing Gen 1 saves cleanly)
    if (typeof state.character.awakeningEvaluated !== 'boolean') {
      state.character.awakeningEvaluated = Boolean(
        state.storyFlags?.['age12_awakening_evaluated'] ||
          state.character.awakened ||
          state.character.everAwakened ||
          state.character.awakeningStage === 'UNAWAKENED' ||
          state.character.awakeningStage === 'AWAKENED'
      );
    }
    if (typeof state.character.blessingEvaluated !== 'boolean') {
      state.character.blessingEvaluated =
        state.character.world === 'isekai'
          ? Boolean(
              state.character.awakeningEvaluated ||
                state.storyFlags?.['isekai_blessing_awakened'] ||
                state.milestoneFlags?.isekaiBlessingEvaluated
            )
          : false;
    }
    if (typeof state.character.adultTransitionResolved !== 'boolean') {
      state.character.adultTransitionResolved = Boolean(
        state.character.ageMonths >= 180 &&
          (state.milestoneFlags?.adultTransitionResolved ||
            state.completedUniqueEvents?.includes('isekai_milestone_age15') ||
            state.completedUniqueEvents?.includes('hunter_milestone_age15'))
      );
    }

    // World Milestone Registry (separated from character milestones)
    if (!state.worldMilestones) {
      const gateOpened = Boolean(
        state.world.firstGateOpened || state.milestoneFlags?.firstGateTriggered
      );
      state.worldMilestones = {
        worldGenesisCompleted: Boolean(state.worldGenesis ?? true),
        worldGenesisCompletedAtMonth: 0,
        firstGateTriggered: gateOpened,
        firstGateOpenedWorldMonth: gateOpened ? Math.min(tick, 144) : undefined,
        completedWorldMilestones: gateOpened ? ['WORLD_FIRST_GATE'] : [],
      };
    } else if (state.world.firstGateOpened && !state.worldMilestones.firstGateTriggered) {
      state.worldMilestones.firstGateTriggered = true;
      if (state.worldMilestones.firstGateOpenedWorldMonth === undefined) {
        state.worldMilestones.firstGateOpenedWorldMonth = Math.min(tick, 144);
      }
      if (!state.worldMilestones.completedWorldMilestones.includes('WORLD_FIRST_GATE')) {
        state.worldMilestones.completedWorldMilestones.push('WORLD_FIRST_GATE');
      }
    }

    if (!state.lastTickCompletion) {
      state.lastTickCompletion = {
        worldMonth: tick,
        fullyCompleted: true,
        deathResolvedForCharacterId:
          !state.character.alive && state.inheritancePlan?.executedAtDeath
            ? state.character.characterId
            : undefined,
        deathResolvedAtWorldMonth:
          !state.character.alive && state.inheritancePlan?.executedAtDeath
            ? state.character.deathTick ?? tick
            : undefined,
      };
    }

    if (!Array.isArray(state.generationHistory)) {
      state.generationHistory = [];
    }

    if (!state.dynastyOverview) {
      const founderId = state.character.characterId;
      state.dynastyOverview = {
        dynastyId: state.dynastyId,
        dynastyName: this.deriveDynastyNameFromCharacter(state.character.name),
        founderCharacterId: founderId,
        founderName: state.character.name,
        foundedWorldMonth: 0,
        currentGenerationNumber: state.generationNumber,
        playedCharacterIds: [founderId],
        successorTransferLog: [],
        archivedCharactersById: {},
      };
    } else {
      state.dynastyOverview.dynastyId = state.dynastyId;
      state.dynastyOverview.currentGenerationNumber = state.generationNumber;
      if (!state.dynastyOverview.playedCharacterIds.includes(state.character.characterId)) {
        state.dynastyOverview.playedCharacterIds.push(state.character.characterId);
      }
    }

    // Ensure every NPC has an accurate birthWorldMonth
    for (const npc of state.npcs || []) {
      if (typeof npc.birthWorldMonth !== 'number') {
        npc.birthWorldMonth = tick - Math.max(0, npc.ageMonths || 0);
      }
    }

    state.phase97AMigrated = true;

    // Phase 9.7B, 9.7C, 9.7D & 9.7E: Synchronize extended Dynasty Registry, Inheritance, Knowledge & Chronicle safely
    Phase97CInheritanceEngine.ensureInheritancePlanState(state);
    Phase97BDynastyEngine.syncDynastyRegistry(state);
    Phase97DKnowledgeEngine.ensurePhase97DState(state);
    Phase97EGenerationalStoryEngine.ensurePhase97EState(state);
  }

  /**
   * Idempotent Death Resolution (Section 6 Steps 1-4):
   * - Stops Auto Play & Monthly Scheduler flags
   * - Executes Organization Succession once
   * - Executes Inheritance & Debt Settlement once (never duplicates money/assets)
   * - Creates immutable Legacy Summary & GenerationHistoryEntry once
   */
  public static resolveDeathOnce(state: GameState): LifeSummaryRecord {
    this.ensurePhase97State(state);
    const char = state.character;
    const charId = char.characterId || `char_founder_${state.seed}`;

    // Ensure dead state & stopped playback
    char.alive = false;
    state.status = 'DEAD';
    state.playbackMode = 'ENDED';
    state.wasAutoRunning = false;
    state.pendingEvent = null;

    if (
      state.lastTickCompletion?.deathResolvedForCharacterId === charId &&
      state.lastDeathSummaryRecord
    ) {
      return state.lastDeathSummaryRecord;
    }

    // 1. Governance-authentic organization succession (Phase 9.7C + Phase 9.3 rules)
    const orgOutcomes = Phase97CInheritanceEngine.executeOrganizationDeathSuccession(state);

    // 2. Execute Phase 9.7C probate & estate settlement strictly once (creditor priority, tax, disputes, will/intestate)
    Phase6LifeEngine.ensurePhase6State(state);
    Phase6LifeEngine.recalculateNetWorth(state);
    const estateAudit = Phase97CInheritanceEngine.executeEstateSettlementOnce(state, orgOutcomes);
    if (state.inheritancePlan?.executedAtDeath) {
      state.inheritancePlan.executedAtDeath.executedForCharacterId = charId;
      state.inheritancePlan.executedAtDeath.executedAtWorldMonth = state.tick;
    }

    // 2b. Phase 9.7D: Resolve Dynasty Heirloom inheritance strictly once (zero item duplication)
    const primaryHeirFallback =
      state.inheritancePlan?.primaryHeirNpcId ||
      estateAudit.distributions[0]?.heirNpcId ||
      null;
    Phase97DKnowledgeEngine.resolveHeirloomsOnDeath(state, primaryHeirFallback);

    // 2c. Phase 9.7E: Record major estate dispute scandal into multi-generation consequence memory if it occurred
    if (estateAudit.dispute?.occurred) {
      Phase97EGenerationalStoryEngine.recordConsequenceMemory(state, {
        category: 'DYNASTY_SCANDAL',
        polarity: 'NEGATIVE',
        titleThai: `ข้อพิพาทพินัยกรรมยุคของ ${char.name}`,
        detailThai: estateAudit.dispute.triggerReasonThai,
        impactWeight: estateAudit.dispute.severity === 'HIGH' ? 8 : 5,
      });
    }

    // 3. Build & archive immutable Life Summary once
    const summary = DeathEngine.buildLifeSummary(state);
    DeathEngine.saveToLegacyArchive(summary, state);
    state.lastDeathSummaryRecord = summary;

    // 4. Record immutable GenerationHistoryEntry once
    const lifeId = state.lifeId || `life_${state.seed}_${state.generationNumber || 1}`;
    const alreadyRecorded = (state.generationHistory || []).some(
      (g) => g.characterId === charId && g.lifeId === lifeId
    );
    if (!alreadyRecorded) {
      const prevTransfer = (state.dynastyOverview?.successorTransferLog || []).find(
        (t) => t.toCharacterId === charId
      );
      const entry: GenerationHistoryEntry = {
        generationNumber: state.generationNumber || 1,
        characterId: charId,
        lifeId,
        name: char.name,
        gender: char.gender,
        race: char.race,
        world: char.world,
        birthWorldMonth: char.birthWorldMonth ?? Math.max(0, state.tick - char.ageMonths),
        deathWorldMonth: char.deathTick ?? state.tick,
        finalAgeYears: summary.finalAgeYears,
        finalAgeMonths: summary.finalAgeMonths,
        deathCause: summary.deathCause,
        careerName: summary.finalCareerName,
        highestRank: summary.highestRank,
        blessingOrPowerName: summary.blessingOrPowerName,
        relationToPrevious:
          (state.generationNumber || 1) === 1
            ? 'ผู้ก่อตั้งตระกูล (รุ่นที่ 1)'
            : prevTransfer?.relationLabelThai || 'ทายาทผู้สืบทอด',
        epitaph: summary.epitaph,
        lifeTitle: summary.lifeTitle || 'ผู้เดินทางแห่งชะตา',
        netWorthAtDeath: summary.phase6Summary?.netWorthAtDeath ?? char.stats.money,
        summaryRecordId: summary.id,
        inheritanceSummary: summary.phase6Summary?.inheritanceSummary,
      };
      state.generationHistory = [...(state.generationHistory || []), entry];
    }

    state.lastTickCompletion = {
      worldMonth: state.tick,
      fullyCompleted: true,
      deathResolvedForCharacterId: charId,
      deathResolvedAtWorldMonth: state.tick,
    };

    // Phase 9.7B: Sync final life status, reputation, and dynasty chronicle on death
    Phase97BDynastyEngine.syncDynastyRegistry(state);

    return summary;
  }

  /**
   * Computes a deterministic, conservative personal cash reserve estimate for an NPC
   * based on their existing wealth index (0..100) and monthly income, without fabricating windfalls.
   */
  public static estimateNpcPersonalCash(npc: NPCEntity): number {
    const ageYears = TimeEngine.getAgeYears(npc.ageMonths);
    const st = npc.stats || { power: 10, int: 10, vit: 10, wealth: 10 };
    if (ageYears < 15) {
      return Math.max(0, Math.round((st.wealth || 5) * 4));
    }
    const wealthScore = Math.max(0, Math.min(100, st.wealth || 15));
    const incomeComponent = Math.max(0, npc.monthlyIncome || 0) * 3;
    return Math.max(0, Math.round(wealthScore * 22 + incomeComponent));
  }

  /**
   * Describes an NPC's actual power/awakening status in Thai without fabricating powers.
   */
  public static describeNpcPowerThai(npc: NPCEntity, world: 'isekai' | 'hunter'): string {
    const ageYears = TimeEngine.getAgeYears(npc.ageMonths);
    if (world === 'hunter') {
      if (npc.awakened) {
        const def = npc.powerDefinitionId ? getPowerDefinitionById(npc.powerDefinitionId) : undefined;
        return def ? `ผู้ตื่นพลัง: ${def.powerName}` : 'ผู้ตื่นพลังฮันเตอร์';
      }
      if (ageYears < 12) return 'ยังไม่ถึงเกณฑ์ประเมินพลัง (อายุต่ำกว่า 12 ปี)';
      return 'พลเรือน (ไม่ตื่นพลัง)';
    }
    if (npc.awakened) {
      const def = npc.powerDefinitionId ? getPowerDefinitionById(npc.powerDefinitionId) : undefined;
      return def ? `ผู้รับพร: ${def.powerName}` : 'ผู้ตื่นรู้มานาและพรศักดิ์สิทธิ์';
    }
    if (ageYears < 12) return 'รอพิธีศิลาดาราอายุ 12 ปี';
    return 'สามัญชนไร้ตราพรศักดิ์สิทธิ์';
  }

  private static getRelationLabelThai(
    kind: SuccessorRelationKind,
    gender: NPCEntity['gender'],
    depth: number
  ): string {
    if (kind === 'adopted_child') {
      return gender === 'female' ? 'บุตรสาวบุญธรรม' : gender === 'male' ? 'บุตรชายบุญธรรม' : 'บุตรบุญธรรม';
    }
    if (kind === 'child' || depth === 1) {
      return gender === 'female' ? 'บุตรสาว' : gender === 'male' ? 'บุตรชาย' : 'บุตร';
    }
    if (kind === 'grandchild' || depth === 2) {
      return gender === 'female' ? 'หลานสาว' : gender === 'male' ? 'หลานชาย' : 'หลาน';
    }
    if (kind === 'great_grandchild' || depth === 3) {
      return gender === 'female' ? 'เหลนสาว' : gender === 'male' ? 'เหลนชาย' : 'เหลน';
    }
    return `ทายาทสายตรง (รุ่นห่าง ${depth})`;
  }

  /**
   * Discovers ALL real living direct descendants from the Family Registry / NPC graph.
   * Supports: children, adopted children, grandchildren, great-grandchildren, and deeper direct descendants.
   * NEVER creates fake successors! Returns [] if none exist.
   */
  public static getEligibleSuccessors(state: GameState): SuccessorCandidate[] {
    this.ensurePhase97State(state);
    const activeCharId = state.character.characterId || `char_founder_${state.seed}`;
    const npcs = state.npcs || [];
    const npcById = new Map<string, NPCEntity>();
    for (const n of npcs) {
      npcById.set(n.id, n);
    }

    // BFS across direct descendants (cycle-proof via visited Set)
    const visited = new Set<string>([activeCharId, 'player']);
    const queue: { npc: NPCEntity; depth: number; isAdopted: boolean }[] = [];

    // Seed depth 1: direct children of current character (never misclassify grandchildren whose parentIds point elsewhere)
    const depth1Children = npcs.filter((n) => {
      const pIds = n.parentIds || [];
      if (pIds.includes('player') || pIds.includes(activeCharId)) return true;
      if ((state.childrenIds || []).includes(n.id) && pIds.length === 0) return true;
      return n.role === 'child' && pIds.length === 0;
    });

    for (const child of depth1Children) {
      if (visited.has(child.id)) continue;
      visited.add(child.id);
      const isAdopted = Boolean(
        (child.familyBackground || '').includes('บุญธรรม') ||
          (child.lifeHistory || []).some((h) => h.includes('บุญธรรม'))
      );
      queue.push({ npc: child, depth: 1, isAdopted });
    }

    const discovered: { npc: NPCEntity; depth: number; isAdopted: boolean }[] = [];

    let cursor = 0;
    while (cursor < queue.length) {
      const current = queue[cursor++];
      discovered.push(current);

      // Find children of this descendant (even if current is deceased, living grandchildren are still valid!)
      const nextChildrenIds = new Set<string>(current.npc.childrenIds || []);
      for (const candidate of npcs) {
        if ((candidate.parentIds || []).includes(current.npc.id)) {
          nextChildrenIds.add(candidate.id);
        }
      }

      for (const nextId of nextChildrenIds) {
        if (visited.has(nextId)) continue;
        const nextNpc = npcById.get(nextId);
        if (!nextNpc) continue;
        visited.add(nextId);
        queue.push({ npc: nextNpc, depth: current.depth + 1, isAdopted: false });
      }
    }

    // Filter to living direct descendants only
    const livingDescendants = discovered.filter((d) => d.npc.alive);
    const executed = state.inheritancePlan?.executedAtDeath;

    return livingDescendants
      .sort((a, b) => {
        if (a.depth !== b.depth) return a.depth - b.depth;
        return b.npc.ageMonths - a.npc.ageMonths;
      })
      .map(({ npc, depth, isAdopted }) => {
        const relationKind: SuccessorRelationKind =
          depth === 1
            ? isAdopted
              ? 'adopted_child'
              : 'child'
            : depth === 2
            ? 'grandchild'
            : depth === 3
            ? 'great_grandchild'
            : 'direct_descendant';

        const relationLabelThai = this.getRelationLabelThai(relationKind, npc.gender, depth);
        const ageYears = TimeEngine.getAgeYears(npc.ageMonths);
        const spouse = npc.spouseId ? npcById.get(npc.spouseId) : undefined;
        const livingChildren = (npc.childrenIds || [])
          .map((cid) => npcById.get(cid))
          .filter((c): c is NPCEntity => Boolean(c && c.alive));
        const familyParts: string[] = [];
        if (spouse && spouse.alive) {
          familyParts.push(`คู่สมรส: ${spouse.name}`);
        } else if (npc.spouseName) {
          familyParts.push(`คู่สมรส: ${npc.spouseName}`);
        } else {
          familyParts.push('สถานะ: โสด');
        }
        familyParts.push(`บุตร ${livingChildren.length} คน`);

        const heirDist = executed?.distributions.find((d) => d.heirNpcId === npc.id);
        const knownInheritanceCash = heirDist?.cashReceived || 0;
        const knownInheritanceAssets = heirDist?.assetsReceived || [];
        const knownInheritanceBusinesses = heirDist?.businessesReceived || [];
        const isLegalHeir = Boolean(heirDist);

        let inheritanceSummaryThai = 'ไม่ได้รับส่วนแบ่งมรดกโดยตรง (ใช้ทรัพย์สินส่วนตัวของตนเอง)';
        if (heirDist) {
          const parts: string[] = [];
          if (heirDist.cashReceived > 0) {
            parts.push(`เงินสด ${heirDist.cashReceived.toLocaleString()} เหรียญ`);
          }
          if (heirDist.assetsReceived.length > 0) {
            parts.push(`ทรัพย์สิน ${heirDist.assetsReceived.length} รายการ`);
          }
          if (heirDist.businessesReceived.length > 0) {
            parts.push(`กิจการ ${heirDist.businessesReceived.length} แห่ง`);
          }
          inheritanceSummaryThai =
            parts.length > 0
              ? `ทายาทตามสิทธิ์: ${parts.join(' · ')}`
              : heirDist.titleOrLegacyReceived || 'ทายาทผู้สืบทอดสายตระกูล';
        }

        const skillsCount = Math.max(
          npc.learnedSkillIds?.length || 0,
          npc.skills?.length || 0
        );

        return {
          npcId: npc.id,
          name: npc.name,
          gender: npc.gender,
          ageMonths: npc.ageMonths,
          ageYears,
          displayAgeText: TimeEngine.formatLifeAge(npc.ageMonths),
          birthWorldMonth:
            typeof npc.birthWorldMonth === 'number'
              ? npc.birthWorldMonth
              : Math.max(0, state.tick - npc.ageMonths),
          relationKind,
          relationLabelThai,
          lineageDepth: depth,
          careerId: npc.careerId,
          careerName: npc.careerName,
          awakened: Boolean(npc.awakened),
          powerSummaryThai: this.describeNpcPowerThai(npc, state.character.world),
          rank: npc.rank,
          familySummaryThai: familyParts.join(' · '),
          spouseName: spouse?.name || npc.spouseName,
          childrenCount: livingChildren.length,
          personalWealthEstimate: this.estimateNpcPersonalCash(npc),
          knownInheritanceCash,
          knownInheritanceAssets,
          knownInheritanceBusinesses,
          isLegalHeir,
          inheritanceSummaryThai,
          traits: [...(npc.traits || [])],
          skillsCount,
          isEligible: true,
        };
      });
  }

  /**
   * Converts the deceased active player character into a permanent deceased NPC record
   * with their stable characterId so all family, history, and NPC references stay intact.
   */
  private static archivePredecessorAsDeceasedNpc(
    state: GameState,
    oldChar: PlayerCharacter,
    oldCharId: string
  ): NPCEntity {
    const oldParents = (state.npcs || [])
      .filter(
        (n) =>
          n.role === 'parent' &&
          ((n.childrenIds || []).length === 0 ||
            (n.childrenIds || []).includes('player') ||
            (n.childrenIds || []).includes(oldCharId))
      )
      .map((n) => n.id);
    const oldSpouse = (state.npcs || []).find((n) => n.role === 'spouse');
    const oldChildren = Array.from(
      new Set([
        ...(state.childrenIds || []),
        ...(state.npcs || [])
          .filter((n) => {
            const pIds = n.parentIds || [];
            if (pIds.includes('player') || pIds.includes(oldCharId)) return true;
            return n.role === 'child' && pIds.length === 0;
          })
          .map((n) => n.id),
      ])
    );
    const oldSiblings = (state.npcs || [])
      .filter((n) => n.role === 'sibling')
      .map((n) => n.id);

    const learnedSkillIds = (oldChar.skills || []).map((s) => s.id);
    const skillMasteryMap: Record<string, number> = {};
    for (const sk of oldChar.skills || []) {
      skillMasteryMap[sk.id] = sk.mastery ?? Math.min(100, sk.level * 18);
    }

    const avgPower = Math.round(
      (oldChar.stats.str + oldChar.stats.agi + oldChar.stats.vit + oldChar.stats.mana) / 4
    );

    const archivedNpc: NPCEntity = {
      id: oldCharId,
      name: oldChar.name,
      gender: oldChar.gender,
      ageMonths: oldChar.ageMonths,
      birthWorldMonth: oldChar.birthWorldMonth ?? Math.max(0, state.tick - oldChar.ageMonths),
      maxLifespanMonths: oldChar.maxLifespanMonths,
      role: 'parent', // will be accurately rebound per successor right after insertion
      affection: 85,
      trust: 85,
      respect: 85,
      conflict: 0,
      familiarity: 95,
      stats: {
        power: Math.min(100, Math.max(5, avgPower)),
        int: oldChar.stats.int,
        vit: oldChar.stats.vit,
        wealth: Math.min(100, Math.round(Math.log10(Math.max(10, oldChar.stats.money)) * 22)),
        fame: oldChar.stats.fame,
        health: 0,
        sense: oldChar.stats.sense,
      },
      traits: [...(oldChar.traits || [])],
      careerId: oldChar.careerId,
      careerName: oldChar.careerName,
      careerHistory: [...(oldChar.careerHistory || [oldChar.careerName])],
      rank: oldChar.rank,
      factionId: oldChar.factionId || 'none',
      factionName:
        state.world.factions.find((f) => f.id === oldChar.factionId)?.name ||
        state.world.kingdomOrNationName,
      goals: 'บรรพบุรุษผู้ล่วงลับแห่งตระกูล',
      memory: [
        {
          tick: state.tick,
          ageYears: TimeEngine.getAgeYears(oldChar.ageMonths),
          summary: `สิ้นอายุขัยด้วยวัย ${TimeEngine.getAgeYears(oldChar.ageMonths)} ปี (${oldChar.deathCause || 'สิ้นสุดอายุขัย'})`,
          tag: 'death',
        },
      ],
      alive: false,
      deathCause: oldChar.deathCause,
      deathReason: oldChar.deathCause,
      deathTick: oldChar.deathTick ?? state.tick,
      location: state.playerLocation || state.world.primaryCityName,
      inParty: false,
      tier: 1,
      knownToPlayer: true,
      race: oldChar.race,
      familyBackground: oldChar.familyBackground,
      rarity: oldChar.rarity,
      hiddenPotential: oldChar.hiddenPotential,
      awakened: oldChar.awakened,
      powerDefinitionId: oldChar.powerDefinitionId || oldChar.awakeningAbilityId || oldChar.blessingId,
      learnedSkillIds,
      skillMasteryMap,
      skills: (oldChar.skills || []).map((s) => ({
        id: s.id,
        name: getSkillById(s.id)?.name || s.id,
        level: s.level,
      })),
      parentIds: oldParents,
      spouseId: oldSpouse?.id,
      spouseName: oldSpouse?.name,
      childrenIds: oldChildren,
      siblingIds: oldSiblings,
      lifeHistory: [
        ...(oldChar.turningPoints || []).slice(0, 8),
        `สิ้นอายุขัยเมื่อโลกเดือนที่ ${state.tick}: ${oldChar.deathCause || 'สิ้นสุดการเดินทาง'}`,
      ],
      relationshipTags: ['Family'],
      relationshipMemories: [],
      mana: oldChar.stats.mana,
    };

    // Save compact immutable snapshot in dynastyOverview
    if (state.dynastyOverview) {
      const snap: ArchivedPlayerSnapshot = {
        characterId: oldCharId,
        generationNumber: state.generationNumber || 1,
        name: oldChar.name,
        gender: oldChar.gender,
        race: oldChar.race,
        birthWorldMonth: archivedNpc.birthWorldMonth || 0,
        deathWorldMonth: oldChar.deathTick ?? state.tick,
        ageMonthsAtDeath: oldChar.ageMonths,
        deathCause: oldChar.deathCause || 'สิ้นสุดการเดินทางของชีวิต',
        careerName: oldChar.careerName,
        rank: oldChar.rank,
        blessingOrPowerName: oldChar.blessingOrPowerName,
        parentIds: oldParents,
        spouseId: oldSpouse?.id,
        childrenIds: oldChildren,
      };
      state.dynastyOverview.archivedCharactersById[oldCharId] = snap;
    }

    return archivedNpc;
  }

  /**
   * Builds the new controlled PlayerCharacter faithfully from an existing living NPC.
   * Preserves age, stats, skills, mastery, awakening/blessing, rank, career, traits, memories.
   * NEVER re-rolls Awakening or Blessing; NEVER resets age to 0; NEVER duplicates estate funds.
   */
  private static convertNpcToPlayerCharacter(
    state: GameState,
    npc: NPCEntity,
    oldChar: PlayerCharacter,
    inheritedCash: number,
    nextGenerationNumber: number,
    relationLabelThai: string
  ): PlayerCharacter {
    const world = state.world.worldType;
    const ageMonths = Math.max(0, npc.ageMonths);
    const ageYears = TimeEngine.getAgeYears(ageMonths);
    const birthWorldMonth =
      typeof npc.birthWorldMonth === 'number'
        ? npc.birthWorldMonth
        : Math.max(0, state.tick - ageMonths);

    const personalCash = this.estimateNpcPersonalCash(npc);
    const totalMoney = Math.max(0, personalCash + Math.max(0, inheritedCash));

    // Preserve real NPC stats faithfully into CharacterStats
    const npcStats = npc.stats || { power: 12, vit: 18, int: 16, wealth: 10 };
    const basePower = Math.max(4, Math.min(100, npcStats.power || 12));
    const baseVit = Math.max(6, Math.min(100, npcStats.vit || 18));
    const baseInt = Math.max(6, Math.min(100, npcStats.int || 16));
    const baseSense = Math.max(
      6,
      Math.min(100, npcStats.sense ?? Math.round((baseInt + basePower) * 0.5))
    );
    const baseMana =
      typeof npc.mana === 'number'
        ? Math.max(2, Math.min(100, npc.mana))
        : npc.awakened
        ? Math.max(22, Math.min(100, Math.round(basePower * 0.85)))
        : Math.max(4, Math.min(40, Math.round(baseInt * 0.35)));

    const stats: CharacterStats = {
      hp: Math.max(35, Math.min(100, npcStats.health ?? 88)),
      mood: 62, // Realistic mood following a family loss
      stress: 20,
      str: Math.max(3, Math.min(100, Math.round(basePower * 0.95))),
      agi: Math.max(3, Math.min(100, Math.round(basePower * 0.9))),
      vit: baseVit,
      int: baseInt,
      sense: baseSense,
      mana: baseMana,
      luck: Math.max(15, Math.min(85, Math.round(35 + (npc.hiddenPotential || 60) * 0.25))),
      fame: Math.max(0, Math.min(100, npcStats.fame ?? 5)),
      money: totalMoney,
    };

    const effectivePotential = Math.max(45, Math.min(100, npc.hiddenPotential || 68));
    CharacterEngine.clampStats(stats, ageYears, Boolean(npc.awakened), effectivePotential);

    // Preserve ALL existing NPC skills & mastery verbatim!
    const skills: PlayerSkill[] = [];
    const seenSkills = new Set<string>();
    const npcSkillIds =
      npc.learnedSkillIds && npc.learnedSkillIds.length > 0
        ? npc.learnedSkillIds
        : (npc.skills || []).map((s) => s.id);

    for (const sid of npcSkillIds) {
      if (seenSkills.has(sid)) continue;
      const def = getSkillById(sid);
      if (!def) continue;
      seenSkills.add(sid);
      const legacyEntry = (npc.skills || []).find((s) => s.id === sid);
      const mastery = Math.max(
        10,
        Math.min(100, npc.skillMasteryMap?.[sid] ?? (legacyEntry ? legacyEntry.level * 18 : 28))
      );
      const level = Math.max(
        1,
        Math.min(def.maxLevel, legacyEntry?.level ?? Math.floor((mastery / 100) * def.maxLevel) + 1)
      );
      skills.push({
        id: sid,
        level,
        exp: mastery * 2,
        mastery,
        status: 'LEARNED',
        acquiredVia: 'CAREER_EXPERIENCE',
        acquiredAtTick: Math.max(birthWorldMonth, state.tick - 12),
        timesUsedInEvents: 0,
      });
    }

    // Preserve Awakening & Blessing state WITHOUT re-rolling!
    // Phase 10.1.1: If successor is under 12 (ageMonths < 144), they MUST NOT be awakened yet
    const alreadyPastAge12 = ageMonths >= 144;
    const isAwakened = alreadyPastAge12 && Boolean(npc.awakened);
    const awakeningEvaluated = alreadyPastAge12 || isAwakened;
    const blessingEvaluated = world === 'isekai' ? alreadyPastAge12 || isAwakened : false;

    let powerDefinitionId = alreadyPastAge12 ? npc.powerDefinitionId : undefined;
    if (isAwakened && !powerDefinitionId) {
      // Deterministically bind a consistent PowerDefinition ONLY if NPC was already awakened without an ID
      powerDefinitionId =
        world === 'hunter'
          ? npc.combatRole === 'Healer'
            ? 'awk_cellular_regen'
            : npc.combatRole === 'Tank'
            ? 'awk_aegis_barrier'
            : npc.combatRole === 'Mage'
            ? 'awk_ether_manipulation'
            : npc.combatRole === 'Ranger'
            ? 'awk_spatial_radar'
            : 'awk_titan_physique'
          : npc.combatRole === 'Healer'
          ? 'blessing_healing'
          : npc.combatRole === 'Mage'
          ? 'blessing_elemental'
          : 'blessing_sword';
    }

    // For child heirs under 144 months, prepare a deterministic latent power ID for their future Age 12 ceremony
    const latentPowerIdForChild = !alreadyPastAge12
      ? world === 'hunter'
        ? npc.combatRole === 'Healer'
          ? 'awk_cellular_regen'
          : npc.combatRole === 'Tank'
          ? 'awk_aegis_barrier'
          : npc.combatRole === 'Mage'
          ? 'awk_ether_manipulation'
          : 'awk_titan_physique'
        : npc.combatRole === 'Healer'
        ? 'blessing_healing'
        : npc.combatRole === 'Mage'
        ? 'blessing_elemental'
        : 'blessing_sword'
      : undefined;

    const powerDef = powerDefinitionId ? getPowerDefinitionById(powerDefinitionId) : undefined;
    const hunterAwkDef =
      world === 'hunter' && powerDefinitionId
        ? getAwakeningAbilityById(powerDefinitionId)
        : undefined;
    const isekaiBlessingDef =
      world === 'isekai' && powerDefinitionId ? getBlessingById(powerDefinitionId) : undefined;

    const blessingOrPowerName = isAwakened
      ? powerDef?.powerName || (world === 'hunter' ? 'พลังฮันเตอร์ที่ตื่นรู้แล้ว' : 'พรศักดิ์สิทธิ์แห่งเอลโดรา')
      : world === 'hunter'
      ? 'พลเรือนทั่วไป (ยังไม่ตื่นพลัง)'
      : !alreadyPastAge12
      ? 'รอพิธีรับพรอายุ 12 ปี'
      : 'ไร้พรเทพ (พัฒนาด้วยทักษะและพรสวรรค์ตนเอง)';

    const powerClassification = isAwakened
      ? world === 'hunter'
        ? powerDef
          ? `${powerDef.powerCategory} (${powerDef.powerName})`
          : 'ผู้ตื่นพลังฮันเตอร์'
        : powerDef
        ? `ผู้ถือครอง${powerDef.powerName}`
        : 'ผู้ถือครองพรศักดิ์สิทธิ์'
      : world === 'hunter'
      ? 'พลเรือน (ยังไม่ตื่นพลัง)'
      : !alreadyPastAge12
      ? 'รอพิธีรับพรศักดิ์สิทธิ์เมื่ออายุครบ 12 ปี'
      : 'ไร้พรเทพ (พัฒนาด้วยทักษะและพรสวรรค์ตนเอง)';

    const awakeningStage = isAwakened
      ? 'AWAKENED'
      : !alreadyPastAge12
      ? 'NOT_ELIGIBLE'
      : 'UNAWAKENED';

    // Preserve career faithfully (validate against careers catalog or keep exact NPC career)
    const careerDef = getCareerById(npc.careerId);
    const careerId = careerDef
      ? careerDef.id
      : ageYears < 15
      ? 'career_child'
      : npc.careerId || 'career_unemployed';
    const careerName = npc.careerName || careerDef?.name || (ageYears < 15 ? 'วัยเยาว์ในครอบครัว' : 'พลเมืองอิสระ');
    const careerHistory =
      npc.careerHistory && npc.careerHistory.length > 0
        ? [...npc.careerHistory]
        : [careerName];

    const wealthTier: PlayerCharacter['wealthTier'] =
      totalMoney >= 15000
        ? 'aristocrat'
        : totalMoney >= 5000
        ? 'wealthy'
        : totalMoney >= 1200
        ? 'middle'
        : totalMoney >= 250
        ? 'poor'
        : 'destitute';

    const inheritedTurningPoints: string[] = [
      ...(npc.lifeHistory || []).slice(-6),
      `รับช่วงต่อเส้นทางชีวิตของตระกูลในฐานะ${relationLabelThai}ของ ${oldChar.name} เมื่ออายุ ${TimeEngine.formatLifeAge(ageMonths)}`,
    ];

    const newChar: PlayerCharacter = {
      characterId: npc.id, // EXACT preserved NPC ID!
      worldId: npc.worldId || oldChar.worldId || `world_${world}`,
      birthRegionId: npc.birthRegionId || npc.regionId || oldChar.birthRegionId || 'reg_capital',
      nationalityId: npc.nationalityId || oldChar.nationalityId,
      cultureId: npc.cultureId || npc.namingCultureId || oldChar.cultureId,
      namingCultureId: npc.namingCultureId || oldChar.namingCultureId,
      currentResidenceId: npc.currentResidenceId || npc.location || oldChar.currentResidenceId,
      familyId: npc.familyId || oldChar.familyId,
      givenName: npc.givenName,
      familyName: npc.familyName || oldChar.familyName,
      displayName: npc.name,
      birthWorldMonth,
      generationNumber: nextGenerationNumber,
      awakeningEvaluated,
      blessingEvaluated,
      age12MilestoneEvaluated: alreadyPastAge12,
      adultTransitionResolved: ageMonths >= 180,
      isAdopted: Boolean((npc.familyBackground || '').includes('บุญธรรม')),

      name: npc.name,
      gender: npc.gender,
      world,
      race: npc.race || oldChar.race,
      familyBackground:
        npc.familyBackground || `${relationLabelThai}ของ ${oldChar.name} (${state.dynastyOverview?.dynastyName || 'ตระกูล'})`,
      socialClass: state.socialClass?.labelThai || oldChar.socialClass,
      wealthTier,
      innateTalentName:
        npc.personalityTraits && npc.personalityTraits.length > 0
          ? `บุคลิกเด่น: ${npc.personalityTraits.slice(0, 2).join(' · ')}`
          : 'พรสวรรค์เฉพาะตัวของทายาทรุ่นใหม่',
      innateTalentDesc: isAwakened && powerDef
        ? powerDef.description
        : 'เติบโตและสั่งสมประสบการณ์ในเส้นทางชีวิตของตนเอง',
      rarity: npc.rarity || 'Common',
      traits: [...(npc.traits || [])],
      stats,
      hiddenPotential: effectivePotential,
      maxLifespanMonths: npc.maxLifespanMonths || 85 * 12,
      ageMonths,
      careerId,
      careerName,
      careerMonthsServed: ageYears >= 18 ? Math.max(12, (ageYears - 18) * 12) : 0,
      careerHistory,
      lockedCareers: [],
      rank: alreadyPastAge12 ? npc.rank || 'NONE' : 'NONE',
      rankMerit: alreadyPastAge12 && npc.rank && npc.rank !== 'NONE' ? 35 : 0,
      awakened: isAwakened,
      everAwakened: isAwakened,
      awakeningStage,
      powerUsageStatus: isAwakened ? 'ACTIVE' : 'DORMANT',
      powerDefinitionId,
      blessingId: alreadyPastAge12 && world === 'isekai' ? isekaiBlessingDef?.id || powerDefinitionId : undefined,
      awakeningAbilityId: alreadyPastAge12 && world === 'hunter' ? hunterAwkDef?.id || powerDefinitionId : undefined,
      latentBlessingId: !alreadyPastAge12 && world === 'isekai' ? latentPowerIdForChild : undefined,
      latentAwakeningAbilityId: !alreadyPastAge12 && world === 'hunter' ? latentPowerIdForChild : undefined,
      latentPowerDefinitionId: !alreadyPastAge12 ? latentPowerIdForChild : undefined,
      talentDomain: alreadyPastAge12 ? npc.talentDomain : undefined,
      talentGrade: alreadyPastAge12 ? npc.talentGrade : undefined,
      blessingMilestoneState: {
        characterId: npc.id,
        worldType: world,
        status: alreadyPastAge12 ? 'BLESSING_RESOLVED' : 'NOT_ELIGIBLE',
        resolvedAtWorldMonth: alreadyPastAge12 ? state.tick : undefined,
        resolvedAtAgeMonths: alreadyPastAge12 ? Math.max(144, ageMonths) : undefined,
        isekaiOutcome:
          alreadyPastAge12 && world === 'isekai'
            ? isAwakened
              ? 'BLESSING_GRANTED'
              : 'NO_BLESSING'
            : undefined,
        hunterOutcome:
          alreadyPastAge12 && world === 'hunter'
            ? isAwakened
              ? 'AWAKENED'
              : 'UNAWAKENED'
            : undefined,
        blessingId: alreadyPastAge12 && world === 'isekai' ? isekaiBlessingDef?.id || powerDefinitionId : undefined,
        awakeningAbilityId: alreadyPastAge12 && world === 'hunter' ? hunterAwkDef?.id || powerDefinitionId : undefined,
        talentDomain: alreadyPastAge12 ? npc.talentDomain : undefined,
        talentGrade: alreadyPastAge12 ? npc.talentGrade : undefined,
        starterSkillIds: alreadyPastAge12 && powerDef ? [...powerDef.starterSkillIds] : [],
      },
      awakeningType: hunterAwkDef?.type,
      powerAffinity: hunterAwkDef?.affinity,
      blessingOrPowerName,
      powerClassification,
      hunterRegistered: world === 'hunter' && isAwakened && npc.rank !== 'NONE',
      skills,
      equipment: [],
      injuries:
        npc.injuryStatus && npc.injuryStatus !== 'NONE' ? [npc.injuryStatus] : [],
      activeInjuries: [],
      achievements: [],
      failures: [],
      turningPoints: inheritedTurningPoints,
      alive: true,
      factionId: npc.factionId || 'none',
      isGuildMember: Boolean(npc.factionId && npc.factionId !== 'none'),
      guildReputation: npc.factionId && npc.factionId !== 'none' ? 20 : 0,
      trainingProgress: CharacterEngine.createDefaultTrainingProgress(),
      talentAffinity: {
        str: 1.0,
        agi: 1.0,
        vit: 1.0,
        int: 1.0,
        sense: 1.0,
        mana: 1.0,
      },
      elementalAffinity: oldChar.elementalAffinity || 'Fire',
      magicMasteryRank: isAwakened && world === 'isekai' ? 'Apprentice' : 'Novice',
      learnedSpellIds: [],
      discoveredSkillIds: [],
      activeSummons: [],
      skillTrainingPriorityId: null,
    };

    CharacterEngine.ensurePhase3CharacterFields(newChar);
    // Phase 9.8A/9.8C: Successor begins with their OWN personal Power Architecture state
    // (never copies predecessor's mastery/evolutions, while faithfully preserving what THIS successor NPC earned or was taught!)
    const initialPowerState = Phase98APowerEvolutionEngine.createInitialCharacterPowerState(
      newChar,
      state.worldMonth ?? state.tick ?? 0
    );
    if (isAwakened) {
      if (typeof npc.powerMastery === 'number' && npc.powerMastery > 0) {
        initialPowerState.powerMastery = Math.max(0, Math.min(100, Math.round(npc.powerMastery)));
      }
      if (typeof npc.powerControl === 'number' && npc.powerControl > 0) {
        initialPowerState.powerControl = Math.max(0, Math.min(100, Math.round(npc.powerControl)));
      }
      if (Array.isArray(npc.unlockedEvolutionIds) && npc.unlockedEvolutionIds.length > 0) {
        const validOwnEvos = Array.from(
          new Set(npc.unlockedEvolutionIds.filter((id) => Boolean(getPowerEvolutionById(id))))
        );
        initialPowerState.unlockedEvolutionIds = validOwnEvos;
        initialPowerState.activeEvolutionBranchIds = [...validOwnEvos];
        initialPowerState.discoveredEvolutionIds = [...validOwnEvos];
      }
      if (Array.isArray(npc.customSkillIds) && npc.customSkillIds.length > 0) {
        const registry = state.customSkillsRegistry || {};
        const validOwnCustomSkills = Array.from(
          new Set(npc.customSkillIds.filter((id) => Boolean(registry[id])))
        );
        initialPowerState.customSkillIds = validOwnCustomSkills;
        initialPowerState.activeCustomSkillIds = validOwnCustomSkills.slice(
          0,
          MAX_ACTIVE_CUSTOM_SKILLS
        );
        initialPowerState.customSkillMasteryById = {};
        for (const cskId of validOwnCustomSkills) {
          initialPowerState.customSkillMasteryById[cskId] = 20;
        }
        initialPowerState.cachedActiveCustomSkillEffects = calculateActiveCustomSkillsEffectsSummary(
          initialPowerState.activeCustomSkillIds,
          registry,
          newChar.powerUsageStatus
        );
      }
    }
    newChar.powerEvolutionState = initialPowerState;
    return newChar;
  }

  /**
   * Rewrites every `'player'` ID reference in the NPC graph to `oldCharId`,
   * then rebinds NPC roles and links relative to `successorNpc` so relationships remain 100% accurate.
   */
  private static rebindWorldRelationshipsForSuccessor(
    state: GameState,
    oldCharId: string,
    successorNpc: NPCEntity
  ): void {
    const successorId = successorNpc.id;
    const succParentSet = new Set<string>(
      (successorNpc.parentIds || []).map((id) => (id === 'player' ? oldCharId : id))
    );
    const succChildSet = new Set<string>(successorNpc.childrenIds || []);
    const succSiblingSet = new Set<string>(successorNpc.siblingIds || []);
    const succSpouseId = successorNpc.spouseId === 'player' ? undefined : successorNpc.spouseId;

    // Step 1: Rewrite old 'player' references across all NPCs to oldCharId
    for (const npc of state.npcs) {
      if (npc.parentIds) {
        npc.parentIds = npc.parentIds.map((id) => (id === 'player' ? oldCharId : id));
      }
      if (npc.childrenIds) {
        npc.childrenIds = npc.childrenIds.map((id) => (id === 'player' ? oldCharId : id));
      }
      if (npc.siblingIds) {
        npc.siblingIds = npc.siblingIds.map((id) => (id === 'player' ? oldCharId : id));
      }
      if (npc.guardianIds) {
        npc.guardianIds = npc.guardianIds.map((id) => (id === 'player' ? oldCharId : id));
      }
      if (npc.spouseId === 'player') {
        npc.spouseId = oldCharId;
      }
      if (npc.mentorNpcId === 'player') {
        npc.mentorNpcId = oldCharId;
      }
      if (npc.discipleNpcIds) {
        npc.discipleNpcIds = npc.discipleNpcIds.map((id) => (id === 'player' ? oldCharId : id));
      }
      if (npc.formerSpouseIds) {
        npc.formerSpouseIds = npc.formerSpouseIds.map((id) => (id === 'player' ? oldCharId : id));
      }

      // Collect additional parent/child/sibling links discovered from the other side of the graph
      if (npc.childrenIds?.includes(successorId)) {
        succParentSet.add(npc.id);
      }
      if (npc.parentIds?.includes(successorId)) {
        succChildSet.add(npc.id);
      }
      if (npc.siblingIds?.includes(successorId)) {
        succSiblingSet.add(npc.id);
      }
    }

    // Siblings sharing at least one parent with successor
    for (const npc of state.npcs) {
      if (npc.id === successorId) continue;
      const sharesParent = (npc.parentIds || []).some((pid) => succParentSet.has(pid));
      if (sharesParent && !succParentSet.has(npc.id) && !succChildSet.has(npc.id)) {
        succSiblingSet.add(npc.id);
      }
    }

    // Step 2: Rebind NPC roles & direct pointers relative to new controlled character
    for (const npc of state.npcs) {
      npc.inParty = false;
      npc.isPlayerMentor = npc.id === successorNpc.mentorNpcId;
      npc.isPlayerDisciple = Boolean(successorNpc.discipleNpcIds?.includes(npc.id));

      let newRole: NPCRelationshipRole = npc.role;

      if (succSpouseId && npc.id === succSpouseId) {
        newRole = 'spouse';
      } else if (succChildSet.has(npc.id)) {
        newRole = 'child';
      } else if (succParentSet.has(npc.id)) {
        newRole = 'parent';
      } else if (succSiblingSet.has(npc.id)) {
        newRole = 'sibling';
      } else if (npc.id === successorNpc.mentorNpcId) {
        newRole = 'mentor';
      } else if (
        npc.role === 'parent' ||
        npc.role === 'spouse' ||
        npc.role === 'child' ||
        npc.role === 'sibling' ||
        npc.role === 'lover'
      ) {
        // Extended relatives of predecessor (grandparents, aunts/uncles, etc.) become family-tagged friends
        newRole = 'friend';
        if (!npc.relationshipTags) npc.relationshipTags = [];
        if (!npc.relationshipTags.includes('Family')) {
          npc.relationshipTags.push('Family');
        }
      }

      // Check socialLinks on successorNpc to carry over personal affection/trust ONLY when successor actually knows this NPC
      const link = (successorNpc.socialLinks || []).find((l) => l.targetNpcId === npc.id);
      const isDirectSuccessorFamilyOrMentor =
        newRole === 'parent' ||
        newRole === 'spouse' ||
        newRole === 'child' ||
        newRole === 'sibling' ||
        newRole === 'mentor' ||
        Boolean(npc.isPlayerDisciple);
      const isExtendedFamily = Boolean(npc.relationshipTags?.includes('Family'));

      if (link) {
        npc.affection = Math.max(-100, Math.min(100, link.strength));
        npc.trust = Math.max(0, Math.min(100, Math.round(50 + link.strength * 0.4)));
        npc.familiarity = Math.max(20, Math.min(100, Math.round(40 + Math.abs(link.strength) * 0.5)));
        npc.knownToPlayer = true;
        npc.isRival =
          link.relationType === 'rival' || link.relationType === 'enemy' || link.strength <= -25;
        if (npc.isRival && newRole === 'guildmate') {
          newRole = 'rival';
        }
      } else if (isDirectSuccessorFamilyOrMentor) {
        npc.knownToPlayer = true;
        npc.isRival = false;
        npc.affection = Math.max(55, Math.min(90, npc.affection || 70));
        npc.trust = Math.max(55, Math.min(90, npc.trust || 70));
        npc.familiarity = Math.max(70, npc.familiarity || 80);
        npc.conflict = 0;
      } else if (isExtendedFamily) {
        npc.knownToPlayer = true;
        npc.isRival = false;
        npc.affection = 45;
        npc.trust = 45;
        npc.familiarity = 50;
        npc.conflict = 0;
      } else {
        // Predecessor's personal friends/rivals/colleagues do NOT automatically become the successor's friends/rivals
        // and NEVER copy the predecessor's relationship scores!
        if (newRole === 'rival' || newRole === 'mentor') {
          newRole = 'guildmate';
        }
        if (Array.isArray(npc.relationshipTags)) {
          npc.relationshipTags = npc.relationshipTags.filter(
            (tag) => tag !== 'Friend' && tag !== 'Rival' && tag !== 'Enemy' && tag !== 'Mentor'
          );
        }
        npc.knownToPlayer = false;
        npc.isRival = false;
        npc.affection = 15;
        npc.trust = 15;
        npc.respect = 20;
        npc.familiarity = 10;
        npc.conflict = 0;
      }

      npc.role = newRole;
    }

    // Rebuild rivalIds strictly for the successor
    state.rivalIds = state.npcs
      .filter((n) => n.alive && n.knownToPlayer && (n.isRival || n.role === 'rival'))
      .map((n) => n.id);

    // Step 3: Rebuild npcRegistry and authoritative playerFamily links for the successor
    state.npcRegistry = {};
    for (const npc of state.npcs) {
      state.npcRegistry[npc.id] = npc;
    }

    const parents = state.npcs.filter((n) => succParentSet.has(n.id));
    const father = parents.find((p) => p.gender === 'male') || null;
    const mother = parents.find((p) => p.gender === 'female' && p.id !== father?.id) || null;
    const livingGuardian =
      parents.find((p) => p.alive) ||
      state.npcs.find((n) => (successorNpc.guardianIds || []).includes(n.id) && n.alive) ||
      state.npcs.find((n) => succSiblingSet.has(n.id) && n.alive && n.ageMonths >= 18 * 12) ||
      null;

    const familyLinks = {
      fatherId: father?.id || null,
      motherId: mother?.id || null,
      siblingIds: Array.from(succSiblingSet),
      guardianId: livingGuardian?.id || null,
    };
    state.playerFamily = familyLinks;
    state.character.family = { ...familyLinks, siblingIds: [...familyLinks.siblingIds] };
    state.childrenIds = Array.from(succChildSet);

    // Step 4: Rebind Phase 9.4 directionalRelationships, sharedRelationships, commitments & personal stories
    if (Array.isArray(state.directionalRelationships)) {
      state.directionalRelationships = state.directionalRelationships.map((edge) => ({
        ...edge,
        fromEntityId:
          edge.fromEntityId === 'player'
            ? oldCharId
            : edge.fromEntityId === successorId
            ? 'player'
            : edge.fromEntityId,
        toEntityId:
          edge.toEntityId === 'player'
            ? oldCharId
            : edge.toEntityId === successorId
            ? 'player'
            : edge.toEntityId,
      }));
    }
    if (Array.isArray(state.sharedRelationships)) {
      state.sharedRelationships = state.sharedRelationships.map((rec) => {
        const remap = (id: string) =>
          id === 'player' ? oldCharId : id === successorId ? 'player' : id;
        return {
          ...rec,
          participantIds: [remap(rec.participantIds[0]), remap(rec.participantIds[1])] as [
            string,
            string
          ],
        };
      });
    }
    if (Array.isArray(state.commitments)) {
      const remap = (id: string) =>
        id === 'player' ? oldCharId : id === successorId ? 'player' : id;
      for (const c of state.commitments) {
        c.proposerId = remap(c.proposerId);
        if (c.counterpartyNpcId === successorId) {
          c.counterpartyNpcId = 'player';
        } else if (c.counterpartyNpcId === 'player') {
          c.counterpartyNpcId = oldCharId;
        }
        if (Array.isArray(c.participantIds)) {
          c.participantIds = c.participantIds.map(remap);
        }
      }
    }

    // Step 5: Rebind Phase 9.3 organization memberships (preserving governance rules — NO auto-inherited leadership!)
    if (Array.isArray(state.organizationMemberships)) {
      for (const mem of state.organizationMemberships) {
        if (mem.isPlayer || mem.actorId === 'player') {
          mem.isPlayer = false;
          mem.actorId = oldCharId;
          mem.status = 'DECEASED';
        } else if (mem.actorId === successorId) {
          mem.isPlayer = true;
          mem.actorId = 'player';
        }
      }
      // Update primary org if successor actually belongs to one
      const succPrimaryMem = state.organizationMemberships.find(
        (m) => m.isPlayer && m.status === 'ACTIVE'
      );
      state.playerPrimaryOrganizationId = succPrimaryMem?.organizationId || null;
    }
    if (state.organizations) {
      for (const org of Object.values(state.organizations)) {
        if (org.leaderActorId === 'player') {
          org.leaderActorId = oldCharId;
        } else if (org.leaderActorId === successorId) {
          org.leaderActorId = 'player';
        }
      }
    }
  }

  /**
   * Rebinds ONLY the assets & businesses actually legally inherited by `successorId`
   * (zero duplication; assets inherited by other heirs remain owned by those heirs!).
   */
  private static rebindInheritedAssetsForSuccessor(
    state: GameState,
    successorId: string,
    successorName: string
  ): { inheritedAssetsCount: number; inheritedBusinessesCount: number } {
    const ownedAssetIds = new Set<string>();
    const ownedBusinessIds = new Set<string>();

    for (const rec of state.ownershipRecords || []) {
      const hasSuccessorShare = rec.owners.some((o) => o.ownerId === successorId);
      if (hasSuccessorShare) {
        if (rec.entityType === 'asset') ownedAssetIds.add(rec.entityId);
        if (rec.entityType === 'business') ownedBusinessIds.add(rec.entityId);
        rec.owners = rec.owners.map((o) =>
          o.ownerId === successorId
            ? { ...o, ownerId: 'player', ownerName: successorName }
            : o
        );
      }
    }

    // Also inspect executedAtDeath distributions if assetIdsReceived / businessIdsReceived recorded
    const heirDist = state.inheritancePlan?.executedAtDeath?.distributions.find(
      (d) => d.heirNpcId === successorId
    );
    for (const aid of heirDist?.assetIdsReceived || []) {
      ownedAssetIds.add(aid);
    }
    for (const bid of heirDist?.businessIdsReceived || []) {
      ownedBusinessIds.add(bid);
    }

    // Keep ONLY assets actually owned by this successor in player's state.assets
    state.assets = (state.assets || []).filter((a) => ownedAssetIds.has(a.id));

    // For businesses: update ownerIds so only businesses inherited by successor belong to 'player'
    for (const biz of state.businessRegistry || []) {
      if (ownedBusinessIds.has(biz.id) || biz.ownerIds.includes(successorId)) {
        ownedBusinessIds.add(biz.id);
        biz.ownerIds = biz.ownerIds.map((id) => (id === successorId ? 'player' : id));
      } else {
        // Belongs to another heir (e.g., sibling or spouse) -> player owns 0%
        biz.playerOwnershipPct = 0;
        biz.ownerIds = biz.ownerIds.filter((id) => id !== 'player');
      }
    }

    // Reset personal debts & savings cleanly for the new generation (estate debts were settled at death)
    state.debts = [];
    if (state.personalFinances) {
      state.personalFinances.cash = state.character.stats.money;
      state.personalFinances.savings = 0;
      state.personalFinances.totalDebt = 0;
      state.personalFinances.missedPaymentsCount = 0;
      state.personalFinances.creditScore = 70;
    }

    // Reset inheritancePlan cleanly for the new generation (never reuse predecessor's will or executedAtDeath!)
    const succLivingChild = (state.npcs || []).find(
      (n) =>
        n.alive &&
        ((n.parentIds || []).includes(successorId) ||
          (n.parentIds || []).includes('player') ||
          (n.role === 'child' && (n.parentIds || []).length === 0))
    );
    state.inheritancePlan = {
      primaryHeirNpcId: succLivingChild?.id || null,
      primaryHeirName: succLivingChild?.name || 'ทายาทตามกฎหมายของตระกูล',
      distributionRule: 'EQUAL_FAMILY',
      willStatus: 'INTESTATE',
      willMode: 'INTESTATE_DEFAULT',
      customHeirShares: [],
      specificAssetBequests: {},
      specificBusinessBequests: {},
      charitySharePct: 0,
      orgSuccessionNominations: {},
      lastEstateAudit: undefined,
      executedAtDeath: undefined,
    };

    Phase6LifeEngine.recalculateNetWorth(state);
    return {
      inheritedAssetsCount: state.assets.length,
      inheritedBusinessesCount: ownedBusinessIds.size,
    };
  }

  /**
   * Re-synchronizes personal lifecycle storyFlags for the successor while preserving 100% of world & story flags.
   */
  private static syncPersonalStoryFlagsForSuccessor(state: GameState): void {
    const personalFlagKeys = [
      'age12_awakening_evaluated',
      'hunter_awakened',
      'awakened_hunter',
      'hunter_non_awakened',
      'hunter_unawakened',
      'isekai_blessing_awakened',
      'registered_hunter',
      'is_married',
      'is_retired',
      'power_sealed',
      'power_lost',
      'power_dormant',
      'hunter_career_suspended_unawakened_audit',
    ];

    for (const k of personalFlagKeys) {
      delete state.storyFlags[k];
      if (state.storyMemory?.flags) {
        delete state.storyMemory.flags[k];
      }
    }

    const char = state.character;
    if (char.awakeningEvaluated) {
      state.storyFlags['age12_awakening_evaluated'] = true;
    }
    if (char.world === 'hunter') {
      if (char.awakened) {
        state.storyFlags['hunter_awakened'] = true;
        state.storyFlags['awakened_hunter'] = true;
        if (char.hunterRegistered) {
          state.storyFlags['registered_hunter'] = true;
        }
      } else if (char.awakeningEvaluated) {
        state.storyFlags['hunter_non_awakened'] = true;
      }
    } else if (char.world === 'isekai' && char.awakened) {
      state.storyFlags['isekai_blessing_awakened'] = true;
    }

    if (state.npcs.some((n) => n.role === 'spouse' && n.alive)) {
      state.storyFlags['is_married'] = true;
    }

    // Update character-scoped milestoneFlags WITHOUT touching world-level firstGateTriggered!
    if (state.milestoneFlags) {
      state.milestoneFlags.firstGateTriggered = Boolean(
        state.world.firstGateOpened || state.worldMilestones?.firstGateTriggered
      );
      state.milestoneFlags.hunterAwakeningEvaluated =
        char.world === 'hunter' && Boolean(char.awakeningEvaluated);
      state.milestoneFlags.isekaiBlessingEvaluated =
        char.world === 'isekai' && Boolean(char.blessingEvaluated);
      state.milestoneFlags.adultTransitionResolved = Boolean(char.adultTransitionResolved);
    }
  }

  /**
   * SECTION 6: ATOMIC SUCCESSOR TRANSFER (13-step transactional transfer with full rollback safety).
   *
   * Mutates `state` ONLY on full validation success; on any failure, restores `state` & `rng` cleanly.
   */
  public static executeAtomicSuccessorTransfer(
    state: GameState,
    successorNpcId: string,
    rng: SeededRNG,
    idFactory?: {
      nextLifeId: () => string;
      nextSessionId: () => string;
    }
  ): SuccessorTransferResult {
    // Capture full pre-transfer rollback snapshot
    const preTransferSnapshot = structuredClone(state);
    const preRngState = rng.getState();

    try {
      this.ensurePhase97State(state);

      // Step 1: Stop Auto Play immediately
      state.playbackMode = 'MANUAL';
      state.wasAutoRunning = false;

      if (state.character.alive && state.status !== 'DEAD') {
        throw new Error('ตัวละครปัจจุบันยังมีชีวิตอยู่ ไม่สามารถโอนการควบคุมให้ผู้สืบทอดได้');
      }

      // Steps 2, 3, 4: Ensure death, Legacy Record, Org Succession & Estate Obligations resolved exactly once
      this.resolveDeathOnce(state);

      // Step 5: Validate selected successor against REAL Family Registry
      const candidates = this.getEligibleSuccessors(state);
      const selectedCandidate = candidates.find(
        (c) => c.npcId === successorNpcId && c.isEligible
      );
      if (!selectedCandidate) {
        throw new Error(
          'ผู้สืบทอดที่เลือกไม่มีตัวตน ไม่ใช่ลูกหลานสายตรงที่ยังมีชีวิต หรือเสียชีวิตไปแล้ว'
        );
      }

      const successorNpcIndex = state.npcs.findIndex(
        (n) => n.id === successorNpcId && n.alive
      );
      if (successorNpcIndex < 0) {
        throw new Error('ไม่พบข้อมูล NPC ของผู้สืบทอดในฐานข้อมูลโลก');
      }

      const oldChar = structuredClone(state.character);
      const oldCharId = oldChar.characterId || `char_founder_${state.seed}`;
      const oldLifeId = state.lifeId || `life_${state.seed}_${state.generationNumber || 1}`;
      const preservedWorldId = state.worldId!;
      const preservedDynastyId = state.dynastyId!;
      const preservedWorldMonth = state.tick;
      const prevGeneration = state.generationNumber || 1;
      const nextGeneration = prevGeneration + 1;

      const successorNpc = structuredClone(state.npcs[successorNpcIndex]);

      // Step 6 & 7: Remove successor from NPC array (no duplicate NPC!) & archive deceased predecessor as permanent NPC
      state.npcs.splice(successorNpcIndex, 1);
      const alreadyHasPredecessorNpc = state.npcs.some((n) => n.id === oldCharId);
      if (!alreadyHasPredecessorNpc) {
        const predecessorNpc = this.archivePredecessorAsDeceasedNpc(state, oldChar, oldCharId);
        state.npcs.push(predecessorNpc);
      }

      // Convert successor NPC to active PlayerCharacter (exact ID, exact age, exact stats/skills/awakening/career/rank)
      const newCharacter = this.convertNpcToPlayerCharacter(
        state,
        successorNpc,
        oldChar,
        selectedCandidate.knownInheritanceCash,
        nextGeneration,
        selectedCandidate.relationLabelThai
      );
      state.character = newCharacter;
      state.activeCharacterId = newCharacter.characterId;

      // Step 8: Rebind relationships, family registry, organizations, legally inherited assets, and Phase 9.7D heirlooms/mentorships
      this.rebindWorldRelationshipsForSuccessor(state, oldCharId, successorNpc);
      const { inheritedAssetsCount, inheritedBusinessesCount } =
        this.rebindInheritedAssetsForSuccessor(state, successorNpc.id, newCharacter.name);
      Phase97DKnowledgeEngine.rebindPhase97DOnTransfer(
        state,
        oldCharId,
        successorNpc.id,
        newCharacter.name
      );
      Phase97EGenerationalStoryEngine.applyGenerationalTransitionOnTransfer(state);

      // Step 9: Issue new lifeId & sessionId while strictly keeping worldId, dynastyId, worldMonth!
      const newLifeId = idFactory?.nextLifeId
        ? idFactory.nextLifeId()
        : this.generateTransferId('life');
      const newSessionId = idFactory?.nextSessionId
        ? idFactory.nextSessionId()
        : this.generateTransferId('sess');

      state.lifeId = newLifeId;
      state.sessionId = newSessionId;
      state.worldId = preservedWorldId;
      state.dynastyId = preservedDynastyId;
      state.generationNumber = nextGeneration;
      state.tick = preservedWorldMonth;
      state.worldMonth = preservedWorldMonth;
      state.world.worldMonth = preservedWorldMonth;
      Phase98DLegacyAndSchoolEngine.handleOutgoingHeadmasterTransfer(
        state,
        oldCharId,
        oldChar.name,
        successorNpc.id,
        newCharacter.name
      );
      Phase99ProceduralNarrativeEngine.handleGenerationalTransferNarrative(
        state,
        oldCharId,
        newCharacter.characterId!
      );

      // Step 10: Clear predecessor personal ephemeral UI/mission state & keep Auto Play PAUSED
      state.status = 'PLAYING';
      state.playbackMode = 'MANUAL';
      state.wasAutoRunning = false;
      state.pendingEvent = null;
      state.lastOutcomeBanner = null;
      state.isekaiPrologueActive = false;
      state.previousLife = null;
      state.powerStatusOverride = null;
      state.lastDeathSummaryRecord = null;
      state.activeMission = null;
      state.activeEducation = null;
      state.educationHistory = [];
      state.highestRankAchieved = newCharacter.rank;
      state.currentFocus =
        TimeEngine.getAgeYears(newCharacter.ageMonths) < 12 ? 'study' : 'work';

      // Reset per-character unique events & cooldowns while strictly preserving world-once events (First Gate)
      const preservedUniqueEvents: string[] = [];
      if (state.character.world === 'hunter' && state.world.firstGateOpened) {
        preservedUniqueEvents.push('hunter_milestone_age12');
      }
      if (state.character.world === 'isekai' && newCharacter.ageMonths >= 144) {
        preservedUniqueEvents.push('isekai_milestone_age12');
      }
      if (newCharacter.ageMonths >= 180) {
        preservedUniqueEvents.push(
          state.character.world === 'isekai' ? 'isekai_milestone_age15' : 'hunter_milestone_age15'
        );
      }
      state.completedUniqueEvents = preservedUniqueEvents;
      state.eventCooldowns = {};

      // Close predecessor's personal openStoryThreads while keeping dynasty/world/business threads
      if (Array.isArray(state.openStoryThreads)) {
        for (const thread of state.openStoryThreads) {
          if (thread.status !== 'OPEN' && thread.status !== 'WAITING') continue;
          const isDynastyOrWorldThread =
            thread.category === 'guild' ||
            thread.category === 'crisis' ||
            thread.category === 'business';
          if (!isDynastyOrWorldThread) {
            thread.status = 'CANCELLED';
            thread.resolutionNote = 'สิ้นสุดลงพร้อมกับการเปลี่ยนผ่านรุ่นสู่ทายาท';
          }
        }
      }

      // Close predecessor's personal activeRecoveryChains (except generational comeback chains)
      if (state.phase10 && Array.isArray(state.phase10.activeRecoveryChains)) {
        for (const chain of state.phase10.activeRecoveryChains) {
          if (
            chain.status === 'ACTIVE' &&
            chain.category !== 'GENERATIONAL_SETBACK_COMEBACK'
          ) {
            chain.status = 'SUPERSEDED';
          }
        }
      }

      // Re-sync personal careerProgress, family, household, lifeStage, storyFlags, awakening consistency
      const adultWorkMonths = Math.max(0, (TimeEngine.getAgeYears(newCharacter.ageMonths) - 18) * 12);
      state.careerProgress = {
        careerId: newCharacter.careerId,
        currentLevelIndex: TimeEngine.getAgeYears(newCharacter.ageMonths) >= 25 ? 1 : 0,
        currentLevelTitle: newCharacter.careerName,
        careerExperience: adultWorkMonths,
        performanceScore: 68,
        monthsAtCurrentLevel: 0,
        totalWorkingMonths: adultWorkMonths,
        specializationTrack: newCharacter.careerName,
        isUnemployed: newCharacter.careerId === 'career_unemployed',
        unemployedMonths: 0,
        isRetired: false,
        isAdvisor: false,
        pensionPerMonth: 0,
        lastPayrollTick: preservedWorldMonth,
      };
      this.syncPersonalStoryFlagsForSuccessor(state);
      Phase6LifeEngine.syncFamilyAndHousehold(state);
      Phase6LifeEngine.syncSocialConnections(state);
      Phase6LifeEngine.ensurePhase6State(state);
      Phase87AwakeningAndSkillEngine.syncAndRepairAwakeningConsistency(state);
      ContextualRealismEngine.ensurePhase65State(state);
      AdaptiveLifeEngine.ensurePhase85State(state);

      // Build Generation Intro Banner & Record Transfer Log
      const worldYear = TimeEngine.getWorldYear(preservedWorldMonth);
      const worldDisplayMonth = TimeEngine.getWorldDisplayMonth(preservedWorldMonth);
      const worldStatusSummaryThai = `${state.world.kingdomOrNationName} • ปีโลกที่ ${worldYear} เดือนที่ ${worldDisplayMonth} • เสถียรภาพ ${state.world.stability}% • เศรษฐกิจ ${state.world.economy}%${
        state.character.world === 'hunter' && state.world.firstGateOpened
          ? ' • ยุคหลังเกตมิติเปิด'
          : ''
      }`;

      const introBanner: GenerationIntroBanner = {
        generationNumber: nextGeneration,
        worldMonth: preservedWorldMonth,
        worldYear,
        predecessorName: oldChar.name,
        successorId: newCharacter.characterId!,
        successorName: newCharacter.name,
        relationLabelThai: selectedCandidate.relationLabelThai,
        displayAgeText: TimeEngine.formatLifeAge(newCharacter.ageMonths),
        careerName: newCharacter.careerName,
        rank: newCharacter.rank,
        powerSummaryThai: selectedCandidate.powerSummaryThai,
        inheritanceNoteThai: selectedCandidate.inheritanceSummaryThai,
        worldStatusSummaryThai,
        dismissed: false,
      };
      state.generationIntroBanner = introBanner;

      if (state.dynastyOverview) {
        state.dynastyOverview.currentGenerationNumber = nextGeneration;
        if (!state.dynastyOverview.playedCharacterIds.includes(newCharacter.characterId!)) {
          state.dynastyOverview.playedCharacterIds.push(newCharacter.characterId!);
        }
        const transferRecord: SuccessorTransferRecord = {
          id: this.generateTransferId('xfer'),
          worldMonth: preservedWorldMonth,
          fromGeneration: prevGeneration,
          toGeneration: nextGeneration,
          fromCharacterId: oldCharId,
          fromCharacterName: oldChar.name,
          toCharacterId: newCharacter.characterId!,
          toCharacterName: newCharacter.name,
          relationLabelThai: selectedCandidate.relationLabelThai,
          successorAgeMonthsAtTransfer: newCharacter.ageMonths,
          previousLifeId: oldLifeId,
          newLifeId,
          newSessionId,
          cashInherited: selectedCandidate.knownInheritanceCash,
          assetsInheritedCount: inheritedAssetsCount,
          businessesInheritedCount: inheritedBusinessesCount,
          transferredAtTimestamp: Date.now(),
        };
        state.dynastyOverview.successorTransferLog.push(transferRecord);
      }

      // Phase 9.7F: Archive outgoing generation's major highlights into a compact digest before resetting lifeLog
      Phase97FSaveAndPerformanceEngine.archiveGenerationLifeLogDigest(
        state,
        oldCharId,
        oldChar.name,
        prevGeneration,
        oldChar.ageMonths
      );
      Phase97FSaveAndPerformanceEngine.compactDeceasedNpcs(state, {
        pruneAncientUnrelated: true,
        aggressive: false
      });
      Phase97FSaveAndPerformanceEngine.compactSubsystemHistories(state, false);

      // Start clean Life Log for the new generation with succession milestone entry
      const ageYears = TimeEngine.getAgeYears(newCharacter.ageMonths);
      const ageRemMonths = TimeEngine.getRemainingMonths(newCharacter.ageMonths);
      state.lifeLog = [
        {
          id: `log_gen_${nextGeneration}_${preservedWorldMonth}`,
          tick: preservedWorldMonth,
          ageYears,
          ageMonths: ageRemMonths,
          category: 'milestone',
          eventTypeTag: `สืบทอดรุ่นที่ ${nextGeneration}`,
          title: `เริ่มบทใหม่ในฐานะ ${newCharacter.name} (${selectedCandidate.relationLabelThai}ของ ${oldChar.name})`,
          detail: `เข้าสืบทอดเรื่องราวต่อในโลกเดิม ณ ปีโลกที่ ${worldYear} เดือนที่ ${worldDisplayMonth} ด้วยวัย ${TimeEngine.formatLifeAge(newCharacter.ageMonths)} · อาชีพปัจจุบัน: ${newCharacter.careerName} · ${selectedCandidate.inheritanceSummaryThai}`,
          outcomeText: `โลกเดิมยังคงดำเนินต่อไปอย่างต่อเนื่อง — ควบคุม ${newCharacter.name} รุ่นที่ ${nextGeneration}`,
          impactList: [
            `รุ่นที่ ${nextGeneration} แห่ง${state.dynastyOverview?.dynastyName || 'ตระกูล'}`,
            `อายุปัจจุบัน: ${TimeEngine.formatLifeAge(newCharacter.ageMonths)}`,
            `อาชีพ: ${newCharacter.careerName}`,
            selectedCandidate.inheritanceSummaryThai,
          ],
          isMajor: true,
        },
      ];

      // Phase 9.7B: Sync Dynasty Tree, Played Generations vs Real Kinship Depth, Branches, Reputation & Achievements
      Phase97BDynastyEngine.syncDynastyRegistry(state);

      // Preserve RNG state untouched (no extra random rolls during transfer)
      rng.setState(preRngState);
      state.rngState = preRngState;

      // Step 11: Strict Post-Transfer Invariant Validation
      const validationError = this.validatePostTransferInvariants(
        state,
        preTransferSnapshot,
        oldCharId,
        successorNpcId,
        successorNpc.ageMonths
      );
      if (validationError) {
        throw new Error(`การตรวจสอบความสมบูรณ์หลังโอนตัวละครไม่ผ่าน: ${validationError}`);
      }

      return {
        success: true,
        newCharacterId: newCharacter.characterId,
        newLifeId,
        newSessionId,
        generationNumber: nextGeneration,
        worldMonthPreserved: preservedWorldMonth,
        introBanner,
      };
    } catch (err) {
      // Atomic Rollback: restore pre-transfer snapshot completely so zero world data is lost!
      const restoredKeys = Object.keys(state) as (keyof GameState)[];
      for (const k of restoredKeys) {
        delete state[k];
      }
      Object.assign(state, preTransferSnapshot);
      rng.setState(preRngState);
      state.rngState = preRngState;

      return {
        success: false,
        errorCode: 'TRANSFER_ROLLBACK',
        error:
          err instanceof Error
            ? err.message
            : 'เกิดข้อผิดพลาดระหว่างโอนการควบคุม ระบบได้กู้คืนสถานะล่าสุดอย่างปลอดภัยแล้ว',
      };
    }
  }

  private static validatePostTransferInvariants(
    state: GameState,
    pre: GameState,
    oldCharId: string,
    successorNpcId: string,
    expectedAgeMonths: number
  ): string | null {
    if (state.worldId !== pre.worldId) return 'worldId เปลี่ยนแปลงระหว่างการโอนตัวละคร';
    if (state.dynastyId !== pre.dynastyId) return 'dynastyId เปลี่ยนแปลงระหว่างการโอนตัวละคร';
    if (state.tick !== pre.tick || state.worldMonth !== pre.tick) {
      return 'worldMonth เปลี่ยนแปลงระหว่างการโอนตัวละคร';
    }
    if (state.character.characterId !== successorNpcId) {
      return 'characterId ไม่ตรงกับ NPC ID ของผู้สืบทอด';
    }
    if (state.character.ageMonths !== expectedAgeMonths) {
      return 'อายุของผู้สืบทอดไม่ตรงกับอายุจริงก่อนโอน';
    }
    if (!state.character.alive || state.status !== 'PLAYING') {
      return 'สถานะตัวละครใหม่ไม่พร้อมดำเนินชีวิต';
    }
    if (state.npcs.some((n) => n.id === successorNpcId)) {
      return 'พบสำเนา NPC ซ้ำซ้อนของตัวละครที่ผู้เล่นควบคุม';
    }
    if (!state.npcs.some((n) => n.id === oldCharId && !n.alive)) {
      return 'ไม่พบบันทึกบรรพบุรุษผู้ล่วงลับในฐานข้อมูลโลก';
    }
    if (state.playbackMode !== 'MANUAL' || state.wasAutoRunning) {
      return 'Auto Play ต้องหยุดชั่วคราวหลังเปลี่ยนรุ่น';
    }
    if (state.dynastyOverview?.treeValidation?.hasCycle) {
      return 'ตรวจพบวงจรเครือญาติย้อนกลับในแผนผังตระกูล';
    }
    return null;
  }

  public static dismissGenerationIntroBanner(state: GameState): void {
    if (state.generationIntroBanner) {
      state.generationIntroBanner.dismissed = true;
    }
  }
}
