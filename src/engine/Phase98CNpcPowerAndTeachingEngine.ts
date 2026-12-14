import {
  CustomSkillBalanceBudget,
  CustomSkillCategory,
  CustomSkillDefinition,
  CustomSkillEffectSelection,
  CustomSkillLimitationId,
  GameState,
  NPCEntity,
  NpcPowerEvolutionSummary,
  Phase98CWorldPowerOverview,
  TeachingActionResult,
  TeachingEligibilityResult,
  TechniqueTeachingOutcome,
  TechniqueTeachingRecord
} from '../types/game';
import { POWER_EVOLUTION_CATALOG, getPowerEvolutionById } from '../data/powerEvolutions';
import {
  CUSTOM_SKILL_EFFECT_HANDLERS,
  CUSTOM_SKILL_LIMITATIONS,
  MAX_ACTIVE_CUSTOM_SKILLS,
  calculateSingleCustomSkillAggregateEffects,
  sanitizeAndValidateTechniqueName
} from '../data/customSkillCatalog';
import { getPowerDefinitionById } from '../data/rpgCatalog';
import { SeededRNG } from '../utils/rng';
import { Phase98APowerEvolutionEngine } from './Phase98APowerEvolutionEngine';
import { Phase98BCustomSkillEngine } from './Phase98BCustomSkillEngine';

const MAX_WORLD_CUSTOM_SKILLS = 120;
const MAX_TEACHING_HISTORY = 60;
const MAX_NPC_CUSTOM_SKILLS = 4;
const MAX_PLAYER_CUSTOM_SKILLS = 12;

const FAMILY_ROLES = new Set([
  'parent',
  'child',
  'sibling',
  'spouse',
  'grandchild',
  'grandparent'
]);

const NPC_TECHNIQUE_PREFIX_BY_CATEGORY: Record<CustomSkillCategory, string[]> = {
  COMBAT: ['คมพลัง', 'เพลงโจมตี', 'คลื่นทะลวง', 'กระบวนท่า'],
  DEFENSE: ['ม่านพิทักษ์', 'ปราการ', 'เกราะผสาน', 'ค่ายคุ้มกัน'],
  HEALING: ['คลื่นเยียวยา', 'หัตถ์ฟื้นฟู', 'โอสถปราณ', 'แสงประคองชีพ'],
  SENSORY: ['เนตรวิเคราะห์', 'คลื่นหยั่งรู้', 'แผนที่กระแส', 'สัมผัสเฉียบคม'],
  CONTROL: ['วงจรตรึงพื้นที่', 'จังหวะคุมสนาม', 'เขตแดนสมดุล', 'กระแสสะกด'],
  UTILITY_CRAFT: ['ศาสตร์หลอมประณีต', 'เตาหลอมเวท', 'ศิลป์แปรรูป', 'แบบแผนช่าง'],
  SCHOLARSHIP: ['หลักสูตรวิเคราะห์', 'อักขระบัญญัติ', 'คัมภีร์ประยุกต์', 'แบบแผนยุทธวิธี']
};

export class Phase98CNpcPowerAndTeachingEngine {
  /**
   * Ensures backward-compatible Phase 9.8C state on GameState and all NPCs.
   * Never fabricates fake retroactive evolutions or custom skills on legacy saves.
   */
  public static ensurePhase98CState(state: GameState): void {
    Phase98BCustomSkillEngine.ensurePhase98BState(state);

    if (!Array.isArray(state.techniqueTeachingHistory)) {
      state.techniqueTeachingHistory = [];
    }
    if (typeof state.lastNpcPowerSimWorldMonth !== 'number') {
      state.lastNpcPowerSimWorldMonth = -1;
    }

    const registry = state.customSkillsRegistry || {};
    for (const npc of state.npcs) {
      if (!Array.isArray(npc.unlockedEvolutionIds)) {
        npc.unlockedEvolutionIds = [];
      } else {
        npc.unlockedEvolutionIds = Array.from(
          new Set(npc.unlockedEvolutionIds.filter((id) => Boolean(getPowerEvolutionById(id))))
        );
      }

      if (!Array.isArray(npc.customSkillIds)) {
        npc.customSkillIds = [];
      } else {
        npc.customSkillIds = Array.from(
          new Set(npc.customSkillIds.filter((id) => Boolean(registry[id])))
        );
      }

      if (typeof npc.powerTrainingMonths !== 'number') {
        npc.powerTrainingMonths = 0;
      }

      if (typeof npc.powerMastery !== 'number') {
        if (npc.awakened) {
          const masteries = Object.values(npc.skillMasteryMap || {});
          const avg =
            masteries.length > 0
              ? masteries.reduce((a, b) => a + b, 0) / masteries.length
              : 18;
          npc.powerMastery = Math.max(8, Math.min(55, Math.round(avg * 0.6)));
        } else {
          npc.powerMastery = 0;
        }
      }

      if (typeof npc.powerControl !== 'number') {
        npc.powerControl = npc.awakened
          ? Math.max(10, Math.min(60, Math.round((npc.powerMastery || 10) * 0.85)))
          : 0;
      }
    }
  }

  private static appendTeachingHistory(
    state: GameState,
    record: TechniqueTeachingRecord
  ): void {
    if (!Array.isArray(state.techniqueTeachingHistory)) {
      state.techniqueTeachingHistory = [];
    }
    state.techniqueTeachingHistory.unshift(record);
    if (state.techniqueTeachingHistory.length > MAX_TEACHING_HISTORY) {
      state.techniqueTeachingHistory.length = MAX_TEACHING_HISTORY;
    }
  }

  private static hasFirstGateOpened(state: GameState): boolean {
    return Boolean(
      state.world.firstGateOpened ||
        state.worldMilestones?.firstGateTriggered ||
        state.storyFlags['firstGateOpened'] ||
        state.storyFlags['first_gate_opened'] ||
        (state.world.activeGates && state.world.activeGates.length > 0)
    );
  }

  /**
   * Simulates autonomous NPC power mastery growth, Power Evolutions,
   * Custom Skill inventions, and NPC-to-NPC teaching under the SAME core rules as the player.
   *
   * - Idempotent per `worldMonth`.
   * - Bounded quarterly milestones so 500-year sims stay fast and save payloads compact.
   */
  public static simulateMonthlyNpcPowerEvolution(
    state: GameState,
    rng: SeededRNG
  ): { logs: string[]; evolvedCount: number; createdTechniquesCount: number } {
    const worldMonth = state.worldMonth ?? state.tick ?? 0;

    if (state.lastNpcPowerSimWorldMonth === worldMonth) {
      return { logs: [], evolvedCount: 0, createdTechniquesCount: 0 };
    }
    state.lastNpcPowerSimWorldMonth = worldMonth;

    if (!state.customSkillsRegistry) state.customSkillsRegistry = {};
    if (!Array.isArray(state.techniqueTeachingHistory)) state.techniqueTeachingHistory = [];

    const logs: string[] = [];
    let evolvedCount = 0;
    let createdTechniquesCount = 0;

    const livingAwakenedNpcs: NPCEntity[] = [];
    for (let i = 0; i < state.npcs.length; i++) {
      const n = state.npcs[i]!;
      if (n.alive && n.awakened && n.ageMonths >= 180 && n.powerDefinitionId) {
        if (typeof n.powerMastery !== 'number') n.powerMastery = 15;
        if (typeof n.powerControl !== 'number') n.powerControl = 15;
        if (typeof n.powerTrainingMonths !== 'number') n.powerTrainingMonths = 0;
        if (!Array.isArray(n.unlockedEvolutionIds)) n.unlockedEvolutionIds = [];
        if (!Array.isArray(n.customSkillIds)) n.customSkillIds = [];
        livingAwakenedNpcs.push(n);
      }
    }

    if (livingAwakenedNpcs.length === 0) {
      return { logs, evolvedCount, createdTechniquesCount };
    }

    // 1. Lightweight monthly mastery & training accumulation (diminishing returns, never from age alone)
    for (const npc of livingAwakenedNpcs) {
      const careerStr = `${npc.careerId || ''} ${npc.careerName || ''}`.toLowerCase();
      const isActivePractitioner =
        !careerStr.includes('retired') &&
        !careerStr.includes('เกษียณ') &&
        !careerStr.includes('unemployed') &&
        !careerStr.includes('ว่างงาน');

      if (!isActivePractitioner) continue;

      npc.powerTrainingMonths = (npc.powerTrainingMonths || 0) + 1;
      const curMastery = npc.powerMastery || 10;
      const potFactor = Math.max(0.7, Math.min(1.3, (npc.hiddenPotential || 60) / 70));
      let gain = 0.85 * potFactor;
      if (curMastery >= 88) gain *= 0.25;
      else if (curMastery >= 70) gain *= 0.45;
      else if (curMastery >= 50) gain *= 0.7;

      npc.powerMastery = Math.min(100, Number((curMastery + gain).toFixed(2)));
      npc.powerControl = Math.min(
        100,
        Number(((npc.powerControl || 10) + gain * 0.9).toFixed(2))
      );
    }

    // 2. Quarterly autonomous NPC Breakthroughs, Custom Skill Inventions & NPC-to-NPC Teaching
    if (worldMonth % 3 !== 0) {
      return { logs, evolvedCount, createdTechniquesCount };
    }

    let quarterlyMilestones = 0;
    const maxMilestonesThisQuarter = 2;

    // Shuffle deterministic sample order using SeededRNG
    const candidates = [...livingAwakenedNpcs];
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = rng.nextInt(0, i);
      const tmp = candidates[i]!;
      candidates[i] = candidates[j]!;
      candidates[j] = tmp;
    }

    for (const npc of candidates) {
      if (quarterlyMilestones >= maxMilestonesThisQuarter) break;
      if ((npc.lastNpcPowerMilestoneMonth ?? -999) + 12 > worldMonth) continue;

      // 2a. Try Autonomous NPC Power Evolution (same DAG, exclusivity & mastery rules as player)
      const evoLog = this.tryAutonomousNpcEvolution(state, npc, rng, worldMonth);
      if (evoLog) {
        logs.push(evoLog);
        evolvedCount += 1;
        quarterlyMilestones += 1;
        continue;
      }

      // 2b. Try Autonomous NPC Custom Skill Creation (same whitelisted handlers & budget rules as player)
      const createLog = this.tryAutonomousNpcCustomSkillCreation(state, npc, rng, worldMonth);
      if (createLog) {
        logs.push(createLog);
        createdTechniquesCount += 1;
        quarterlyMilestones += 1;
        continue;
      }

      // 2c. Try Autonomous NPC-to-NPC Teaching (mentors passing custom skills to living awakened disciples/family)
      const teachLog = this.tryAutonomousNpcToNpcTeaching(state, npc, rng, worldMonth);
      if (teachLog) {
        logs.push(teachLog);
        quarterlyMilestones += 1;
      }
    }

    return { logs, evolvedCount, createdTechniquesCount };
  }

  /**
   * Evaluates and attempts an autonomous Power Evolution for an eligible living NPC.
   * Strictly follows the SAME acyclic DAG, mutual exclusivity, mastery, and world flag rules as the player.
   */
  public static tryAutonomousNpcEvolution(
    state: GameState,
    npc: NPCEntity,
    rng: SeededRNG,
    worldMonth: number
  ): string | null {
    if (!npc.alive || !npc.awakened || !npc.powerDefinitionId) return null;
    if (Math.floor(npc.ageMonths / 12) < 16) return null;

    const world = state.character.world;
    if (world === 'hunter' && !this.hasFirstGateOpened(state)) return null;

    const unlocked = npc.unlockedEvolutionIds || [];
    const mastery = npc.powerMastery || 0;
    const trainMonths = npc.powerTrainingMonths || 0;

    const eligibleEvos = POWER_EVOLUTION_CATALOG.filter((evo) => {
      if (evo.world !== 'both' && evo.world !== world) return false;
      if (!evo.parentPowerIds.includes(npc.powerDefinitionId!)) return false;
      if (unlocked.includes(evo.id)) return false;
      if (evo.mutuallyExclusiveBranches.some((b) => unlocked.includes(b))) return false;
      if (evo.parentEvolutionIds && evo.parentEvolutionIds.length > 0) {
        if (!evo.parentEvolutionIds.some((pid) => unlocked.includes(pid))) return false;
      }
      if (mastery < evo.requiredMastery) return false;
      const minTrain = evo.requiredExperience.minTrainingMonths || 4;
      if (trainMonths < minTrain) return false;
      return true;
    });

    if (eligibleEvos.length === 0) return null;

    const target = rng.pick(eligibleEvos);
    const successChance = Math.max(
      20,
      Math.min(72, Math.round(32 + (mastery - target.requiredMastery) * 0.9 + (npc.powerControl || 30) * 0.25))
    );
    if (rng.nextInt(1, 100) > successChance) return null;

    npc.unlockedEvolutionIds = [...unlocked, target.id];
    npc.powerMastery = Math.min(100, Number((mastery + 4).toFixed(2)));
    npc.powerControl = Math.min(100, Number(((npc.powerControl || 30) + 5).toFixed(2)));
    npc.stats.power = Math.min(125, (npc.stats.power || 25) + Math.min(6, Math.max(2, Math.round((target.evolutionEffects.combatBonus || 4) * 0.6))));
    npc.lastNpcPowerMilestoneMonth = worldMonth;

    const summary = `${npc.name} ก้าวข้ามขีดจำกัดและวิวัฒนาการพลังสู่แนวทาง "${target.nameTh}"`;
    if (Array.isArray(npc.lifeHistory)) {
      npc.lifeHistory.push(`อายุ ${Math.floor(npc.ageMonths / 12)} ปี: ${summary}`);
      if (npc.lifeHistory.length > 24) npc.lifeHistory.shift();
    }
    return npc.knownToPlayer ? `[วิวัฒนาการพลัง NPC] ${summary}` : null;
  }

  /**
   * Allows a qualified living NPC to invent a genuine, balanced Custom Skill
   * using the EXACT same whitelisted handlers, limitation trade-offs, and naming rules as the player.
   */
  public static tryAutonomousNpcCustomSkillCreation(
    state: GameState,
    npc: NPCEntity,
    rng: SeededRNG,
    worldMonth: number
  ): string | null {
    const registry = state.customSkillsRegistry || {};
    if (Object.keys(registry).length >= MAX_WORLD_CUSTOM_SKILLS) return null;
    if (!npc.alive || !npc.awakened || !npc.powerDefinitionId) return null;
    if (Math.floor(npc.ageMonths / 12) < 18) return null;

    const ownedCustom = npc.customSkillIds || [];
    if (ownedCustom.length >= 3) return null;

    const mastery = npc.powerMastery || 0;
    const control = npc.powerControl || 0;
    const trainMonths = npc.powerTrainingMonths || 0;
    if (mastery < 42 || control < 45 || trainMonths < 8) return null;

    const learnedSkills = npc.learnedSkillIds || [];
    if (learnedSkills.length === 0) return null;

    // Modest quarterly probability so NPC inventions feel earned & meaningful
    const inventChance = Math.min(45, Math.round(16 + (mastery - 40) * 0.45));
    if (rng.nextInt(1, 100) > inventChance) return null;

    const world = state.character.world;
    const powerDef = getPowerDefinitionById(npc.powerDefinitionId);
    const category = this.inferNpcPreferredCategory(npc);
    const effectSelections = this.pickWhitelistedNpcEffects(category, mastery, rng);
    const limitationIds = this.pickNpcLimitations(effectSelections, rng);

    const spentPoints = effectSelections.reduce((sum, s) => {
      const h = CUSTOM_SKILL_EFFECT_HANDLERS[s.effectType];
      return sum + (h ? h.budgetCostPerRank * s.rank : 0);
    }, 0);
    const rebatePoints = Math.min(
      6,
      limitationIds.reduce((sum, id) => sum + (CUSTOM_SKILL_LIMITATIONS[id]?.budgetRebatePoints || 0), 0)
    );
    const baseMax = Math.max(4, Math.min(12, Math.floor(mastery / 10) + (control >= 80 ? 2 : 1)));
    const totalAvailable = Math.max(spentPoints, baseMax + rebatePoints);

    const balanceBudget: CustomSkillBalanceBudget = {
      baseMaxPoints: baseMax,
      limitationRebatePoints: rebatePoints,
      totalAvailablePoints: totalAvailable,
      spentPoints,
      remainingPoints: totalAvailable - spentPoints,
      requiresLimitation: spentPoints >= 8,
      complexityScore: Math.min(100, Math.round(spentPoints * 6 + effectSelections.length * 8)),
      reliabilityPct: Math.max(45, Math.min(92, Math.round(58 + control * 0.35)))
    };

    const rawName = this.buildUniqueNpcTechniqueName(state, npc, category, powerDef?.powerName, rng);
    const nameCheck = sanitizeAndValidateTechniqueName(rawName);
    if (!nameCheck.valid) return null;

    const aggregateEffects = calculateSingleCustomSkillAggregateEffects(effectSelections, 0);
    const tier = Phase98BCustomSkillEngine.determineCustomSkillTier(
      mastery,
      (npc.unlockedEvolutionIds || []).length,
      spentPoints,
      0
    );

    const skillId = `csk_npc_${world}_${worldMonth}_${Object.keys(registry).length + 1}`;
    const limitationsTh = limitationIds
      .map((id) => CUSTOM_SKILL_LIMITATIONS[id]?.nameTh)
      .filter((x): x is string => Boolean(x));

    const newSkill: CustomSkillDefinition = {
      id: skillId,
      nameTh: nameCheck.sanitized,
      descriptionTh: `วิชาเฉพาะตัวสาย ${category} ที่คิดค้นโดย ${npc.name} จากประสบการณ์พัฒนา${powerDef?.powerName || 'พลังตื่นรู้'}`,
      world,
      origin: 'ORIGINAL_CREATION',
      category,
      tier,
      creatorCharacterId: npc.id,
      creatorName: npc.name,
      createdWorldMonth: worldMonth,
      createdGenerationNumber: state.generationNumber ?? 1,
      sourcePowerId: npc.powerDefinitionId,
      sourceSkillIds: learnedSkills.slice(0, 2),
      sourceEvolutionIds: [...(npc.unlockedEvolutionIds || [])],
      effectSelections,
      aggregateEffects,
      limitationIds,
      limitationsTh,
      balanceBudget,
      manaCost: 14 + spentPoints * 2,
      stressCost: 5 + limitationIds.length * 2,
      cooldownMonths: limitationIds.includes('lim_recovery_cooldown') ? 2 : 0,
      usageCount: 1,
      refinementLevel: 0,
      isSignatureTechnique: tier !== 'NOVICE_TECHNIQUE',
      worldFameScore: tier === 'MASTERWORK_TECHNIQUE' ? 18 : 8,
      knownByCharacterIds: [npc.id]
    };

    registry[skillId] = newSkill;
    npc.customSkillIds = [...ownedCustom, skillId];
    npc.lastNpcPowerMilestoneMonth = worldMonth;
    npc.stats.fame = Math.min(100, (npc.stats.fame || 10) + 6);

    const summary = `${npc.name} คิดค้นวิชาเฉพาะตัวสำเร็จ: "${newSkill.nameTh}"`;
    if (Array.isArray(npc.lifeHistory)) {
      npc.lifeHistory.push(`อายุ ${Math.floor(npc.ageMonths / 12)} ปี: ${summary}`);
      if (npc.lifeHistory.length > 24) npc.lifeHistory.shift();
    }
    return npc.knownToPlayer ? `[วิชาเฉพาะตัว NPC] ${summary}` : null;
  }

  /**
   * Autonomous NPC-to-NPC teaching so techniques spread across disciples and generations naturally.
   */
  private static tryAutonomousNpcToNpcTeaching(
    state: GameState,
    teacher: NPCEntity,
    rng: SeededRNG,
    worldMonth: number
  ): string | null {
    const teacherSkills = teacher.customSkillIds || [];
    if (teacherSkills.length === 0 || (teacher.powerMastery || 0) < 50) return null;

    const registry = state.customSkillsRegistry || {};
    const skillId = rng.pick(teacherSkills);
    const def = registry[skillId];
    if (!def || def.world !== state.character.world) return null;

    const minStudentMastery = Math.max(18, Math.round(def.balanceBudget.spentPoints * 2.2));
    const potentialStudents = state.npcs.filter(
      (s) =>
        s.id !== teacher.id &&
        s.alive &&
        s.awakened &&
        Math.floor(s.ageMonths / 12) >= 15 &&
        (s.customSkillIds || []).length < MAX_NPC_CUSTOM_SKILLS &&
        !(s.customSkillIds || []).includes(skillId) &&
        (s.powerMastery || 0) >= minStudentMastery &&
        ((teacher.childrenIds || []).includes(s.id) ||
          (teacher.discipleNpcIds || []).includes(s.id) ||
          (Boolean(teacher.factionId) &&
            teacher.factionId !== 'faction_neutral' &&
            teacher.factionId === s.factionId))
    );

    if (potentialStudents.length === 0) return null;
    if (!rng.chance(0.35)) return null;

    const student = rng.pick(potentialStudents);
    student.customSkillIds = [...(student.customSkillIds || []), skillId];
    if (!def.knownByCharacterIds.includes(student.id)) {
      def.knownByCharacterIds.push(student.id);
    }
    def.worldFameScore = Math.min(100, def.worldFameScore + 4);
    teacher.lastNpcPowerMilestoneMonth = worldMonth;

    const summary = `${teacher.name} ถ่ายทอดวิชา "${def.nameTh}" ให้แก่ ${student.name}`;
    this.appendTeachingHistory(state, {
      id: `teach_npc_${worldMonth}_${(state.techniqueTeachingHistory?.length || 0) + 1}`,
      worldMonth,
      teacherId: teacher.id,
      teacherName: teacher.name,
      studentId: student.id,
      studentName: student.name,
      customSkillId: def.id,
      customSkillNameTh: def.nameTh,
      method: 'NPC_AUTONOMOUS_MENTOR',
      outcome: 'SUCCESS',
      summaryThai: summary
    });
    return teacher.knownToPlayer || student.knownToPlayer ? `[การถ่ายทอดวิชา NPC] ${summary}` : null;
  }

  private static inferNpcPreferredCategory(npc: NPCEntity): CustomSkillCategory {
    const c = `${npc.careerId || ''} ${npc.careerName || ''} ${npc.partyRole || ''}`.toLowerCase();
    if (/heal|medic|cleric|priest|หมอ|แพทย์|รักษา|เยียวยา/.test(c)) return 'HEALING';
    if (/tank|guard|knight|defender|อัศวิน|ปราการ|ป้องกัน/.test(c)) return 'DEFENSE';
    if (/smith|craft|alchem|engineer|merchant|ช่าง|ปรุงยา|หลอม|ค้า/.test(c)) return 'UTILITY_CRAFT';
    if (/scholar|research|mage|academic|ปราชญ์|วิจัย|วิชาการ/.test(c)) return 'SCHOLARSHIP';
    if (/scout|ranger|assassin|recon|ลาดตระเวน|นักฆ่า/.test(c)) return 'SENSORY';
    if (/support|commander|captain|สนับสนุน|บัญชาการ/.test(c)) return 'CONTROL';
    return 'COMBAT';
  }

  private static pickWhitelistedNpcEffects(
    category: CustomSkillCategory,
    mastery: number,
    rng: SeededRNG
  ): CustomSkillEffectSelection[] {
    const primaryRank = mastery >= 75 ? 3 : 2;
    switch (category) {
      case 'DEFENSE':
        return [
          { effectType: 'PROTECTIVE_BARRIER', rank: primaryRank },
          { effectType: 'MANA_EFFICIENCY', rank: 1 }
        ];
      case 'HEALING':
        return [
          { effectType: 'RESTORATION_PULSE', rank: primaryRank },
          { effectType: 'MANA_EFFICIENCY', rank: 1 }
        ];
      case 'SENSORY':
        return [
          { effectType: 'SENSORY_SCAN', rank: primaryRank },
          { effectType: 'PRECISION_PIERCE', rank: 1 }
        ];
      case 'CONTROL':
        return [
          { effectType: 'AREA_CONTROL', rank: primaryRank },
          { effectType: 'MANA_EFFICIENCY', rank: 1 }
        ];
      case 'UTILITY_CRAFT':
        return [
          { effectType: 'CRAFTING_ENHANCE', rank: primaryRank },
          { effectType: 'RESEARCH_INSIGHT', rank: 1 }
        ];
      case 'SCHOLARSHIP':
        return [
          { effectType: 'RESEARCH_INSIGHT', rank: primaryRank },
          { effectType: 'TACTICAL_COMMAND', rank: 1 }
        ];
      default:
        return [
          { effectType: rng.chance(0.5) ? 'PRECISION_PIERCE' : 'BURST_STRIKE', rank: primaryRank },
          { effectType: 'MANA_EFFICIENCY', rank: 1 }
        ];
    }
  }

  private static pickNpcLimitations(
    selections: CustomSkillEffectSelection[],
    rng: SeededRNG
  ): CustomSkillLimitationId[] {
    const pool: CustomSkillLimitationId[] = [
      'lim_high_mana_cost',
      'lim_charge_windup',
      'lim_physical_strain',
      'lim_range_constraint',
      'lim_recovery_cooldown',
      'lim_reduced_mobility'
    ];
    const spent = selections.reduce(
      (sum, s) => sum + (CUSTOM_SKILL_EFFECT_HANDLERS[s.effectType]?.budgetCostPerRank || 2) * s.rank,
      0
    );
    const first = rng.pick(pool);
    if (spent >= 10) {
      const rest = pool.filter((x) => x !== first);
      return [first, rng.pick(rest)];
    }
    return [first];
  }

  private static buildUniqueNpcTechniqueName(
    state: GameState,
    npc: NPCEntity,
    category: CustomSkillCategory,
    powerName: string | undefined,
    rng: SeededRNG
  ): string {
    const prefix = rng.pick(NPC_TECHNIQUE_PREFIX_BY_CATEGORY[category]);
    const firstName = npc.name.split(/\s+/)[0] || npc.name;
    const baseTag = powerName ? powerName.slice(0, 14).trim() : firstName;
    const baseCandidate = `${prefix}${baseTag}แบบ${firstName}`.slice(0, 44).trim();

    const existingNames = new Set(
      Object.values(state.customSkillsRegistry || {}).map((s) => s.nameTh.trim().toLowerCase())
    );
    if (!existingNames.has(baseCandidate.toLowerCase())) {
      return baseCandidate;
    }
    for (let i = 2; i <= 9; i++) {
      const numbered = `${baseCandidate.slice(0, 40)} ${i}`;
      if (!existingNames.has(numbered.toLowerCase())) return numbered;
    }
    return `${prefix}เฉพาะตัว ${Object.keys(state.customSkillsRegistry || {}).length + 1}`;
  }

  // =========================================================================
  // BIDIRECTIONAL TEACHING & LEARNING SYSTEM (PLAYER <-> NPC)
  // =========================================================================

  /**
   * Evaluates whether the player can teach a specific owned Custom Skill to a living NPC.
   */
  public static evaluateTeachCustomSkillToNpc(
    state: GameState,
    npcId: string,
    customSkillId: string
  ): TeachingEligibilityResult {
    this.ensurePhase98CState(state);
    const pState = state.character.powerEvolutionState!;
    const worldMonth = state.worldMonth ?? state.tick ?? 0;
    const npc = state.npcs.find((n) => n.id === npcId);
    const def = state.customSkillsRegistry?.[customSkillId];
    const missingReasonsThai: string[] = [];

    if (!def || !pState.customSkillIds.includes(customSkillId)) {
      return {
        eligible: false,
        willing: false,
        alreadyKnown: false,
        missingReasonsThai: ['ผู้เล่นยังไม่ครอบครองวิชาเฉพาะตัวนี้'],
        estimatedSuccessChancePct: 0,
        compatibilityScore: 0,
        currencyFee: 0
      };
    }

    if (!npc) {
      return {
        eligible: false,
        willing: false,
        alreadyKnown: false,
        missingReasonsThai: ['ไม่พบข้อมูล NPC เป้าหมาย'],
        estimatedSuccessChancePct: 0,
        compatibilityScore: 0,
        currencyFee: 0
      };
    }

    const alreadyKnown = (npc.customSkillIds || []).includes(customSkillId);
    if (alreadyKnown) {
      missingReasonsThai.push(`${npc.name} เรียนรู้วิชา "${def.nameTh}" อยู่แล้ว`);
    }
    if (!npc.alive) {
      missingReasonsThai.push(`${npc.name} เสียชีวิตแล้ว`);
    }
    if (!npc.awakened) {
      missingReasonsThai.push(`${npc.name} ยังไม่ตื่นรู้พลัง`);
    }
    if (Math.floor(npc.ageMonths / 12) < 15) {
      missingReasonsThai.push(`${npc.name} ยังอายุน้อยเกินกว่าจะฝึกวิชาเฉพาะตัว (ต้องอายุ 15 ปีขึ้นไป)`);
    }
    if ((npc.customSkillIds || []).length >= MAX_NPC_CUSTOM_SKILLS) {
      missingReasonsThai.push(`${npc.name} มีวิชาเฉพาะตัวครบขีดจำกัดแล้ว (${MAX_NPC_CUSTOM_SKILLS} วิชา)`);
    }
    if (def.world !== state.character.world) {
      missingReasonsThai.push('กฎเกณฑ์ของวิชาไม่ตรงกับโลกปัจจุบัน');
    }

    const playerSkillMastery = pState.customSkillMasteryById?.[customSkillId] ?? 15;
    if (playerSkillMastery < 35) {
      missingReasonsThai.push(
        `ผู้สอนต้องชำนาญวิชา "${def.nameTh}" อย่างน้อย 35/100 (ปัจจุบัน ${Math.round(playerSkillMastery)})`
      );
    }

    const minNpcMastery = Math.max(18, Math.round(def.balanceBudget.spentPoints * 2.2));
    if ((npc.powerMastery || 0) < minNpcMastery) {
      missingReasonsThai.push(
        `${npc.name} ต้องมีความชำนาญพลังอย่างน้อย ${minNpcMastery} (ปัจจุบัน ${Math.round(npc.powerMastery || 0)})`
      );
    }

    const isFamilyOrDisciple = FAMILY_ROLES.has(npc.role) || Boolean(npc.isPlayerDisciple);
    const willing = isFamilyOrDisciple || (npc.trust || 0) >= 45 || (npc.affection || 0) >= 55;
    if (!willing) {
      missingReasonsThai.push(
        `ความไว้วางใจของ ${npc.name} ยังไม่เพียงพอที่จะรับการถ่ายทอดวิชา (ต้องการ Trust >= 45 หรือ Affection >= 55)`
      );
    }

    if (npc.lastNpcPowerMilestoneMonth === worldMonth) {
      missingReasonsThai.push(`${npc.name} เพิ่งฝึกฝนพัฒนาพลังครั้งใหญ่ในเดือนนี้แล้ว`);
    }

    const samePowerBonus = npc.powerDefinitionId && npc.powerDefinitionId === def.sourcePowerId ? 15 : 0;
    const compatibilityScore = Math.max(
      25,
      Math.min(100, Math.round(45 + samePowerBonus + ((npc.powerMastery || 20) - minNpcMastery) * 0.6))
    );
    const evoEffects = Phase98APowerEvolutionEngine.getEvolutionEffectsSummary(state.character);
    const teachingBonus = Math.round(evoEffects.teachingBonusPct * 0.5);
    const estimatedSuccessChancePct = Math.max(
      20,
      Math.min(94, Math.round(46 + (playerSkillMastery - 35) * 0.35 + (compatibilityScore - 50) * 0.35 + teachingBonus))
    );

    return {
      eligible: missingReasonsThai.length === 0,
      willing,
      alreadyKnown,
      missingReasonsThai,
      estimatedSuccessChancePct,
      compatibilityScore,
      currencyFee: 0
    };
  }

  /**
   * Executes a teaching session where the player teaches an owned Custom Skill to an NPC.
   */
  public static teachCustomSkillToNpc(
    state: GameState,
    npcId: string,
    customSkillId: string,
    rng: SeededRNG
  ): TeachingActionResult {
    const check = this.evaluateTeachCustomSkillToNpc(state, npcId, customSkillId);
    const npc = state.npcs.find((n) => n.id === npcId);
    const def = state.customSkillsRegistry?.[customSkillId];
    const worldMonth = state.worldMonth ?? state.tick ?? 0;

    if (!npc || !def) {
      return {
        attempted: false,
        outcome: 'FAILED',
        messageThai: check.missingReasonsThai[0] || 'ไม่พบข้อมูลเป้าหมายหรือวิชา',
        certifiedRankUnchanged: true
      };
    }

    if (!check.willing && check.missingReasonsThai.length === 1) {
      return {
        attempted: false,
        outcome: 'DECLINED',
        messageThai: `${npc.name} ปฏิเสธการฝึกวิชา "${def.nameTh}" เนื่องจากความไว้วางใจยังไม่มากพอ`,
        certifiedRankUnchanged: true
      };
    }

    if (!check.eligible) {
      return {
        attempted: false,
        outcome: 'FAILED',
        messageThai: check.missingReasonsThai[0] || 'ยังไม่ผ่านเงื่อนไขการถ่ายทอดวิชา',
        certifiedRankUnchanged: true
      };
    }

    const pState = state.character.powerEvolutionState!;
    const char = state.character;
    const playerCharId = char.characterId || pState.ownerCharacterId;
    npc.lastNpcPowerMilestoneMonth = worldMonth;
    pState.experienceLedger.mentorMonths += 1;

    const roll = rng.nextInt(1, 100);
    const partialBand = Math.min(28, Math.max(12, Math.round((100 - check.estimatedSuccessChancePct) * 0.55)));

    let outcome: TechniqueTeachingOutcome;
    let messageThai = '';

    if (roll <= check.estimatedSuccessChancePct) {
      outcome = 'SUCCESS';
      npc.customSkillIds = [...(npc.customSkillIds || []), def.id];
      if (!def.knownByCharacterIds.includes(npc.id)) {
        def.knownByCharacterIds.push(npc.id);
      }
      def.worldFameScore = Math.min(100, def.worldFameScore + 6);
      npc.trust = Math.min(100, (npc.trust || 50) + 6);
      npc.respect = Math.min(100, (npc.respect || 50) + 8);
      npc.affection = Math.min(100, (npc.affection || 50) + 4);
      npc.powerMastery = Math.min(100, Number(((npc.powerMastery || 20) + 3).toFixed(2)));
      npc.isPlayerDisciple = npc.isPlayerDisciple || !FAMILY_ROLES.has(npc.role);

      messageThai = `ถ่ายทอดวิชาสำเร็จ! ${npc.name} เรียนรู้วิชา "${def.nameTh}" จาก ${char.name} เรียบร้อยแล้ว`;
      if (Array.isArray(npc.lifeHistory)) {
        npc.lifeHistory.push(`อายุ ${Math.floor(npc.ageMonths / 12)} ปี: ได้รับการถ่ายทอดวิชา "${def.nameTh}" จาก ${char.name}`);
      }
    } else if (roll <= check.estimatedSuccessChancePct + partialBand) {
      outcome = 'PARTIAL_PROGRESS';
      npc.powerMastery = Math.min(100, Number(((npc.powerMastery || 20) + 3).toFixed(2)));
      npc.powerControl = Math.min(100, Number(((npc.powerControl || 20) + 3).toFixed(2)));
      npc.trust = Math.min(100, (npc.trust || 50) + 2);
      messageThai = `${npc.name} ยังฝึกวิชา "${def.nameTh}" ไม่สำเร็จสมบูรณ์ แต่เข้าใจแก่นพื้นฐานเพิ่มขึ้น (+ความชำนาญและการควบคุม)`;
    } else {
      outcome = 'FAILED';
      messageThai = `การถ่ายทอดวิชา "${def.nameTh}" ให้ ${npc.name} ในครั้งนี้ยังไม่ลงตัว สามารถฝึกซ้อมต่อในโอกาสหน้าได้`;
    }

    const record: TechniqueTeachingRecord = {
      id: `teach_p2n_${worldMonth}_${(state.techniqueTeachingHistory?.length || 0) + 1}`,
      worldMonth,
      teacherId: playerCharId,
      teacherName: char.name,
      studentId: npc.id,
      studentName: npc.name,
      customSkillId: def.id,
      customSkillNameTh: def.nameTh,
      method: 'DIRECT_MENTORING',
      outcome,
      summaryThai: messageThai
    };
    this.appendTeachingHistory(state, record);

    const ageYears = Math.floor(char.ageMonths / 12);
    const ageMonths = char.ageMonths % 12;
    state.lifeLog.unshift({
      id: `log_p98c_teach_${worldMonth}_${npc.id}`,
      tick: state.tick,
      ageYears,
      ageMonths,
      category: 'relationship',
      eventTypeTag: 'การถ่ายทอดวิชาเฉพาะตัว',
      title: `ถ่ายทอดวิชา: ${def.nameTh} -> ${npc.name}`,
      outcomeText: messageThai,
      impactList: [`ผลลัพธ์: ${outcome}`, `ผู้เรียน: ${npc.name}`],
      detail: messageThai
    });

    return {
      attempted: true,
      outcome,
      messageThai,
      record,
      learnedCustomSkillId: outcome === 'SUCCESS' ? def.id : undefined,
      certifiedRankUnchanged: true
    };
  }

  /**
   * Evaluates whether the player can learn a Custom Skill owned by a living NPC.
   */
  public static evaluateLearnCustomSkillFromNpc(
    state: GameState,
    npcId: string,
    customSkillId: string
  ): TeachingEligibilityResult {
    this.ensurePhase98CState(state);
    const pState = state.character.powerEvolutionState!;
    const char = state.character;
    const worldMonth = state.worldMonth ?? state.tick ?? 0;
    const npc = state.npcs.find((n) => n.id === npcId);
    const def = state.customSkillsRegistry?.[customSkillId];
    const missingReasonsThai: string[] = [];

    if (!npc || !def || !(npc.customSkillIds || []).includes(customSkillId)) {
      return {
        eligible: false,
        willing: false,
        alreadyKnown: false,
        missingReasonsThai: ['NPC เป้าหมายไม่ได้ครอบครองวิชาเฉพาะตัวนี้'],
        estimatedSuccessChancePct: 0,
        compatibilityScore: 0,
        currencyFee: 0
      };
    }

    const alreadyKnown = pState.customSkillIds.includes(customSkillId);
    if (alreadyKnown) {
      missingReasonsThai.push(`คุณเรียนรู้วิชา "${def.nameTh}" อยู่แล้ว`);
    }
    if (!npc.alive) {
      missingReasonsThai.push(`${npc.name} เสียชีวิตแล้ว ไม่สามารถสอนด้วยตนเองได้`);
    }
    if (!char.awakened) {
      missingReasonsThai.push('ต้องตื่นรู้พลังก่อนจึงจะเรียนรู้วิชาเฉพาะตัวได้');
    } else if (char.powerUsageStatus === 'LOST' || char.powerUsageStatus === 'SEALED') {
      missingReasonsThai.push('พลังอยู่ในสถานะถูกผนึกหรือสูญหาย');
    }
    if (pState.customSkillIds.length >= MAX_PLAYER_CUSTOM_SKILLS) {
      missingReasonsThai.push(`จำนวนวิชาเฉพาะตัวของคุณเต็มขีดจำกัดแล้ว (${MAX_PLAYER_CUSTOM_SKILLS} วิชา)`);
    }
    if (def.world !== char.world) {
      missingReasonsThai.push('วิชาเฉพาะตัวนี้ไม่สอดคล้องกับโลกปัจจุบัน');
    }

    const minPlayerMastery = Math.max(18, Math.round(def.balanceBudget.spentPoints * 2.2));
    if (pState.powerMastery < minPlayerMastery) {
      missingReasonsThai.push(
        `ต้องการความชำนาญพลังอย่างน้อย ${minPlayerMastery} (ปัจจุบัน ${Math.round(pState.powerMastery)})`
      );
    }

    // NPC willingness / agency check
    const isFamilyOrMentor = FAMILY_ROLES.has(npc.role) || Boolean(npc.isPlayerMentor);
    const isHostile = npc.role === 'rival' && (npc.trust || 0) < 55;
    const willing =
      !isHostile && (isFamilyOrMentor || (npc.trust || 0) >= 50 || (npc.respect || 0) >= 55);
    if (!willing) {
      missingReasonsThai.push(
        `${npc.name} ยังไม่ไว้ใจมากพอที่จะเปิดเผยเคล็ดวิชา "${def.nameTh}" (ต้องการ Trust >= 50 หรือ Respect >= 55)`
      );
    }

    // Fair tuition fee (0 for close family or mentor)
    const currencyFee =
      isFamilyOrMentor || (npc.trust || 0) >= 75
        ? 0
        : def.tier === 'LEGENDARY_TECHNIQUE'
        ? 3500
        : def.tier === 'MASTERWORK_TECHNIQUE'
        ? 2200
        : 1200;

    const availableFunds = state.personalFinances?.cash ?? char.stats.money ?? 0;
    if (currencyFee > 0 && availableFunds < currencyFee) {
      missingReasonsThai.push(`ต้องการค่าเล่าเรียนและอุปกรณ์ฝึกฝน ${currencyFee.toLocaleString()}`);
    }

    if (npc.lastNpcPowerMilestoneMonth === worldMonth) {
      missingReasonsThai.push(`${npc.name} ไม่สะดวกสอนเพิ่มเติมในเดือนนี้แล้ว`);
    }

    const activePowerId = Phase98APowerEvolutionEngine.getActivePowerId(char);
    const samePowerBonus = activePowerId && activePowerId === def.sourcePowerId ? 15 : 0;
    const compatibilityScore = Math.max(
      25,
      Math.min(100, Math.round(45 + samePowerBonus + (pState.powerMastery - minPlayerMastery) * 0.6))
    );
    const estimatedSuccessChancePct = Math.max(
      20,
      Math.min(94, Math.round(48 + (pState.powerControl - 35) * 0.35 + (compatibilityScore - 50) * 0.35))
    );

    return {
      eligible: missingReasonsThai.length === 0,
      willing,
      alreadyKnown,
      missingReasonsThai,
      estimatedSuccessChancePct,
      compatibilityScore,
      currencyFee
    };
  }

  /**
   * Executes a learning session where the player requests to learn a Custom Skill from an NPC.
   * Respects NPC agency (returns DECLINED if NPC unwilling) and NEVER alters Certified Rank.
   */
  public static learnCustomSkillFromNpc(
    state: GameState,
    npcId: string,
    customSkillId: string,
    rng: SeededRNG
  ): TeachingActionResult {
    const check = this.evaluateLearnCustomSkillFromNpc(state, npcId, customSkillId);
    const npc = state.npcs.find((n) => n.id === npcId);
    const def = state.customSkillsRegistry?.[customSkillId];
    const worldMonth = state.worldMonth ?? state.tick ?? 0;

    if (!npc || !def) {
      return {
        attempted: false,
        outcome: 'FAILED',
        messageThai: check.missingReasonsThai[0] || 'ไม่พบข้อมูลผู้สอนหรือวิชา',
        certifiedRankUnchanged: true
      };
    }

    if (!check.willing) {
      return {
        attempted: false,
        outcome: 'DECLINED',
        messageThai: `${npc.name} ปฏิเสธการถ่ายทอดวิชา "${def.nameTh}" เนื่องจากยังไม่ไว้วางใจเพียงพอ`,
        certifiedRankUnchanged: true
      };
    }

    if (!check.eligible) {
      return {
        attempted: false,
        outcome: 'FAILED',
        messageThai: check.missingReasonsThai[0] || 'ยังไม่ผ่านเงื่อนไขการเรียนรู้วิชา',
        certifiedRankUnchanged: true
      };
    }

    const pState = state.character.powerEvolutionState!;
    const char = state.character;
    const playerCharId = char.characterId || pState.ownerCharacterId;

    if (check.currencyFee > 0) {
      char.stats.money = Math.max(0, (char.stats.money ?? 0) - check.currencyFee);
      if (state.personalFinances) {
        state.personalFinances.cash = Math.max(0, state.personalFinances.cash - check.currencyFee);
      }
    }
    npc.lastNpcPowerMilestoneMonth = worldMonth;

    const roll = rng.nextInt(1, 100);
    const partialBand = Math.min(28, Math.max(12, Math.round((100 - check.estimatedSuccessChancePct) * 0.55)));

    let outcome: TechniqueTeachingOutcome;
    let messageThai = '';

    if (roll <= check.estimatedSuccessChancePct) {
      outcome = 'SUCCESS';
      pState.customSkillIds.push(def.id);
      if (!pState.customSkillMasteryById) pState.customSkillMasteryById = {};
      pState.customSkillMasteryById[def.id] = 15;
      if (!pState.activeCustomSkillIds) pState.activeCustomSkillIds = [];
      if (pState.activeCustomSkillIds.length < MAX_ACTIVE_CUSTOM_SKILLS) {
        pState.activeCustomSkillIds.push(def.id);
      }
      Phase98BCustomSkillEngine.syncCachedActiveEffects(state);

      if (!def.knownByCharacterIds.includes(playerCharId)) {
        def.knownByCharacterIds.push(playerCharId);
      }
      def.worldFameScore = Math.min(100, def.worldFameScore + 5);
      npc.isPlayerMentor = npc.isPlayerMentor || !FAMILY_ROLES.has(npc.role);
      npc.trust = Math.min(100, (npc.trust || 50) + 4);

      messageThai = `เรียนรู้วิชาสำเร็จ! คุณได้รับการถ่ายทอดวิชา "${def.nameTh}" จาก ${npc.name} เรียบร้อยแล้ว`;
    } else if (roll <= check.estimatedSuccessChancePct + partialBand) {
      outcome = 'PARTIAL_PROGRESS';
      pState.researchInsightPoints = Math.min(30, (pState.researchInsightPoints || 0) + 8);
      pState.powerControl = Math.min(100, Number((pState.powerControl + 2).toFixed(2)));
      messageThai = `การฝึกวิชา "${def.nameTh}" กับ ${npc.name} ยังไม่สมบูรณ์ แต่ได้แนวคิดสำคัญ (+8 แต้มวิจัย, +2 การควบคุม)`;
    } else {
      outcome = 'FAILED';
      messageThai = `ยังไม่สามารถจับเคล็ดวิชา "${def.nameTh}" จาก ${npc.name} ได้ในครั้งนี้`;
    }

    const record: TechniqueTeachingRecord = {
      id: `teach_n2p_${worldMonth}_${(state.techniqueTeachingHistory?.length || 0) + 1}`,
      worldMonth,
      teacherId: npc.id,
      teacherName: npc.name,
      studentId: playerCharId,
      studentName: char.name,
      customSkillId: def.id,
      customSkillNameTh: def.nameTh,
      method: 'DIRECT_MENTORING',
      outcome,
      summaryThai: messageThai
    };
    this.appendTeachingHistory(state, record);

    const ageYears = Math.floor(char.ageMonths / 12);
    const ageMonths = char.ageMonths % 12;
    state.lifeLog.unshift({
      id: `log_p98c_learn_${worldMonth}_${def.id}`,
      tick: state.tick,
      ageYears,
      ageMonths,
      category: 'relationship',
      eventTypeTag: 'การเรียนรู้วิชาจากผู้เชี่ยวชาญ',
      title: `เรียนรู้วิชา: ${def.nameTh} จาก ${npc.name}`,
      outcomeText: messageThai,
      impactList: [`ผลลัพธ์: ${outcome}`, `ผู้สอน: ${npc.name}`],
      detail: messageThai
    });

    return {
      attempted: true,
      outcome,
      messageThai,
      record,
      learnedCustomSkillId: outcome === 'SUCCESS' ? def.id : undefined,
      certifiedRankUnchanged: true
    };
  }

  /**
   * Builds a clean world overview of evolved NPCs, NPC-authored custom skills, and recent teaching records.
   */
  public static buildWorldPowerEvolutionOverview(state: GameState): Phase98CWorldPowerOverview {
    this.ensurePhase98CState(state);
    const registry = state.customSkillsRegistry || {};
    const playerId = state.character.characterId || state.character.powerEvolutionState?.ownerCharacterId;

    const notableEvolvedNpcs: NpcPowerEvolutionSummary[] = state.npcs
      .filter(
        (n) =>
          (n.unlockedEvolutionIds && n.unlockedEvolutionIds.length > 0) ||
          (n.customSkillIds && n.customSkillIds.length > 0)
      )
      .map((n) => ({
        npcId: n.id,
        npcName: n.name,
        role: n.role,
        alive: n.alive,
        ageYears: Math.floor(n.ageMonths / 12),
        powerId: n.powerDefinitionId || null,
        powerMastery: Math.round(n.powerMastery || 0),
        powerControl: Math.round(n.powerControl || 0),
        unlockedEvolutionIds: [...(n.unlockedEvolutionIds || [])],
        customSkillIds: [...(n.customSkillIds || [])],
        customSkills: (n.customSkillIds || [])
          .map((id) => registry[id])
          .filter((sk): sk is CustomSkillDefinition => Boolean(sk)),
        trust: n.trust || 0,
        affection: n.affection || 0
      }));

    const npcCreatedTechniques = Object.values(registry).filter(
      (sk) => sk.creatorCharacterId !== playerId
    );

    return {
      notableEvolvedNpcs,
      npcCreatedTechniques,
      recentTeachingHistory: (state.techniqueTeachingHistory || []).slice(0, 20)
    };
  }
}
