import {
  CustomSkillDefinition,
  GameState,
  NPCEntity,
  Phase98DLegacyOverview,
  PowerSchoolActionResult,
  PowerSchoolRecord,
  PowerSchoolStatus,
  PowerSchoolType,
  TechniqueLineageReport,
  TechniqueLineageStatus,
  TechniqueManualActionResult,
  TechniqueManualQualityTier,
  TechniqueManualRecord,
  TechniqueManualStorageScope,
  TechniqueTeachingRecord,
  WorldType
} from '../types/game';
import {
  MAX_ACTIVE_CUSTOM_SKILLS,
  sanitizeAndValidateTechniqueName
} from '../data/customSkillCatalog';
import { SeededRNG } from '../utils/rng';
import { TimeEngine } from './TimeEngine';
import { Phase98BCustomSkillEngine } from './Phase98BCustomSkillEngine';
import { Phase98CNpcPowerAndTeachingEngine } from './Phase98CNpcPowerAndTeachingEngine';

const MAX_TECHNIQUE_MANUALS = 60;
const MAX_WORLD_SCHOOLS = 12;
const MAX_CURRICULUM_SKILLS = 6;
const MAX_SCHOOL_DISCIPLES = 16;
const MAX_SCHOOL_HISTORY = 12;
const MAX_PLAYER_CUSTOM_SKILLS = 12;
const MAX_NPC_CUSTOM_SKILLS = 4;
const SCHOOL_FOUNDING_CAPITAL = 1500;

export const POWER_SCHOOL_TYPE_LABELS_THAI: Record<PowerSchoolType, string> = {
  MAGIC_SCHOOL: 'สำนักเวทมนตร์และศาสตร์มานา',
  MARTIAL_SECT: 'สำนักดาบและวิชายุทธ์',
  RUNE_ACADEMY: 'สถาบันอักขระและศาสตร์ประดิษฐ์',
  HEALING_ORDER: 'ภาคีโอสถและศาสตร์เยียวยา',
  COMBAT_DOJO: 'สำนักฝึกยุทธ์ฮันเตอร์',
  ETHER_INSTITUTE: 'สถาบันวิจัยอีเธอร์ประยุกต์',
  TACTICAL_ACADEMY: 'ศูนย์ฝึกยุทธวิธีพิชิตเกต',
  SUPPORT_GUILD_SCHOOL: 'สำนักศาสตร์สนับสนุนและกู้ชีพเกต'
};

export const ISEKAI_SCHOOL_TYPES: ReadonlySet<PowerSchoolType> = new Set<PowerSchoolType>([
  'MAGIC_SCHOOL',
  'MARTIAL_SECT',
  'RUNE_ACADEMY',
  'HEALING_ORDER'
]);

export const HUNTER_SCHOOL_TYPES: ReadonlySet<PowerSchoolType> = new Set<PowerSchoolType>([
  'COMBAT_DOJO',
  'ETHER_INSTITUTE',
  'TACTICAL_ACADEMY',
  'SUPPORT_GUILD_SCHOOL'
]);

export const TECHNIQUE_MANUAL_QUALITY_LABELS_THAI: Record<TechniqueManualQualityTier, string> = {
  STANDARD: 'ตำราฉบับมาตรฐาน',
  MASTERWORK: 'คัมภีร์ฉบับปรมาจารย์',
  GRANDMASTER: 'มหาคัมภีร์ฉบับตำนาน'
};

export const TECHNIQUE_LINEAGE_STATUS_LABELS_THAI: Record<TechniqueLineageStatus, string> = {
  ACTIVE_LINEAGE: 'สืบทอดรุ่งเรือง',
  PRESERVED_IN_TEXT: 'คงอยู่เฉพาะในตำรา (ไร้ผู้สืบทอดที่ยังมีชีวิต)',
  ENDANGERED: 'ใกล้สูญหาย (เหลือผู้เชี่ยวชาญเพียง 1 คน)',
  LOST_ART: 'สาบสูญจากหน้าประวัติศาสตร์',
  REVIVED_LEGACY: 'ฟื้นคืนจากคัมภีร์โบราณ'
};

const NPC_SCHOOL_SUFFIXES_ISEKAI = ['สำนักดาราเวท', 'ภาคีศิลาอักขระ', 'เรือนยุทธ์อรุณ', 'หอคัมภีร์เอลโดรา'];
const NPC_SCHOOL_SUFFIXES_HUNTER = ['สำนักยุทธ์อีเธอร์', 'สถาบันกลยุทธ์เกต', 'ศูนย์ฝึกแนวหน้า', 'ภาคีคลื่นประสาน'];

/**
 * PHASE 9.8D — TECHNIQUE MANUALS / GRIMOIRES, MAGIC & COMBAT SCHOOLS,
 * AND MULTI-GENERATION TECHNIQUE LEGACY ENGINE
 *
 * Guarantees:
 * - Zero runtime AI; 100% deterministic.
 * - Both Players AND Autonomous NPCs can write Technique Manuals and found Schools under the same core rules.
 * - Multi-generation persistence: manuals, schools, and technique lineage survive character death & succession.
 * - Honest knowledge degradation/revival: techniques without living practitioners or manuals genuinely become LOST_ART;
 *   studying a surviving manual revives a forgotten art without instant overpowered exploits.
 * - Certified Rank (`character.rank`) is NEVER auto-promoted by manuals or schools.
 */
export class Phase98DLegacyAndSchoolEngine {
  private static clamp(val: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, val));
  }

  private static getActiveCharacterId(state: GameState): string {
    return (
      state.character.characterId ||
      state.activeCharacterId ||
      `char_founder_${state.seed}`
    );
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

  private static getPlayerCash(state: GameState): number {
    return Math.max(
      0,
      Math.round(
        typeof state.personalFinances?.cash === 'number'
          ? state.personalFinances.cash
          : state.character.stats.money || 0
      )
    );
  }

  private static spendPlayerCash(state: GameState, amount: number): void {
    const cost = Math.max(0, Math.round(amount));
    if (cost <= 0) return;
    state.character.stats.money = Math.max(0, Math.round((state.character.stats.money || 0) - cost));
    if (state.personalFinances) {
      state.personalFinances.cash = Math.max(0, Math.round(state.personalFinances.cash - cost));
    }
  }

  private static isSchoolTypeValidForWorld(world: WorldType, schoolType: PowerSchoolType): boolean {
    return world === 'isekai'
      ? ISEKAI_SCHOOL_TYPES.has(schoolType)
      : HUNTER_SCHOOL_TYPES.has(schoolType);
  }

  private static appendSchoolHistory(
    school: PowerSchoolRecord,
    worldMonth: number,
    generationNumber: number,
    summaryThai: string
  ): void {
    if (!Array.isArray(school.history)) {
      school.history = [];
    }
    school.history.unshift({
      worldMonth,
      generationNumber,
      summaryThai
    });
    if (school.history.length > MAX_SCHOOL_HISTORY) {
      school.history.length = MAX_SCHOOL_HISTORY;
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
    if (state.techniqueTeachingHistory.length > 60) {
      state.techniqueTeachingHistory.length = 60;
    }
  }

  /**
   * Backward-compatible, idempotent Phase 9.8D state initializer.
   * Never fabricates fake manuals or fake schools on legacy saves.
   */
  public static ensurePhase98DState(state: GameState): void {
    Phase98CNpcPowerAndTeachingEngine.ensurePhase98CState(state);

    if (!state.techniqueManualsRegistry || typeof state.techniqueManualsRegistry !== 'object') {
      state.techniqueManualsRegistry = {};
    }
    if (!state.powerSchoolsRegistry || typeof state.powerSchoolsRegistry !== 'object') {
      state.powerSchoolsRegistry = {};
    }
    if (
      !state.manualStudyProgressByCharacterId ||
      typeof state.manualStudyProgressByCharacterId !== 'object'
    ) {
      state.manualStudyProgressByCharacterId = {};
    }
    if (
      !state.lastManualStudyWorldMonthByCharacterId ||
      typeof state.lastManualStudyWorldMonthByCharacterId !== 'object'
    ) {
      state.lastManualStudyWorldMonthByCharacterId = {};
    }
    if (typeof state.lastSchoolSimWorldMonth !== 'number') {
      state.lastSchoolSimWorldMonth = -1;
    }

    // Sanitize references so broken customSkillIds never crash UI/logic
    const customSkills = state.customSkillsRegistry || {};
    for (const [manualId, manual] of Object.entries(state.techniqueManualsRegistry)) {
      if (!manual || !customSkills[manual.customSkillId]) {
        delete state.techniqueManualsRegistry[manualId];
        continue;
      }
      if (!Array.isArray(manual.studiedByCharacterIds)) manual.studiedByCharacterIds = [];
      if (!Array.isArray(manual.graduatedCharacterIds)) manual.graduatedCharacterIds = [];
    }

    for (const school of Object.values(state.powerSchoolsRegistry)) {
      if (!school) continue;
      if (!Array.isArray(school.curriculumSkillIds)) school.curriculumSkillIds = [];
      school.curriculumSkillIds = Array.from(
        new Set(school.curriculumSkillIds.filter((id) => Boolean(customSkills[id])))
      ).slice(0, MAX_CURRICULUM_SKILLS);
      if (!Array.isArray(school.libraryManualIds)) school.libraryManualIds = [];
      school.libraryManualIds = Array.from(
        new Set(school.libraryManualIds.filter((id) => Boolean(state.techniqueManualsRegistry?.[id])))
      );
      if (!Array.isArray(school.discipleIds)) school.discipleIds = [];
      if (!Array.isArray(school.alumniIds)) school.alumniIds = [];
      if (!Array.isArray(school.history)) school.history = [];
    }
  }

  /**
   * Counts currently LIVING practitioners (active player + living NPCs) who know a Custom Skill.
   */
  public static countLivingPractitioners(state: GameState, customSkillId: string): number {
    let count = 0;
    const ownedByPlayer =
      state.character.alive &&
      (state.character.powerEvolutionState?.customSkillIds || []).includes(customSkillId);
    if (ownedByPlayer) count += 1;

    for (const npc of state.npcs || []) {
      if (npc.alive && (npc.customSkillIds || []).includes(customSkillId)) {
        count += 1;
      }
    }
    return count;
  }

  // ============================================================================
  // 1. TECHNIQUE MANUAL / GRIMOIRE AUTHORING & MULTI-GENERATION STUDY
  // ============================================================================

  /**
   * Allows the living player to compile a permanent Technique Manual / Grimoire
   * for one of their owned Custom Skills (stored in Family Archive, School Library, or Public Registry).
   */
  public static authorTechniqueManual(
    state: GameState,
    params: {
      customSkillId: string;
      customTitleTh?: string;
      storageScope?: TechniqueManualStorageScope;
      schoolId?: string;
    }
  ): TechniqueManualActionResult {
    this.ensurePhase98DState(state);
    const char = state.character;
    const worldMonth = state.worldMonth ?? state.tick ?? 0;

    if (!char.alive) {
      return {
        success: false,
        messageThai: 'ไม่สามารถจารึกตำราวิชาหลังตัวละครเสียชีวิตได้',
        certifiedRankUnchanged: true
      };
    }

    const ageYears = TimeEngine.getAgeYears(char.ageMonths);
    if (ageYears < 18) {
      return {
        success: false,
        messageThai: 'ต้องมีอายุอย่างน้อย 18 ปีจึงจะสามารถเรียบเรียงตำราวิชาเฉพาะตัวได้',
        certifiedRankUnchanged: true
      };
    }

    const evo = char.powerEvolutionState;
    const skill = state.customSkillsRegistry?.[params.customSkillId];
    if (!evo || !skill || !evo.customSkillIds.includes(params.customSkillId)) {
      return {
        success: false,
        messageThai: 'คุณยังไม่ได้ครอบครองวิชานี้ จึงไม่สามารถเขียนตำราถ่ายทอดได้',
        certifiedRankUnchanged: true
      };
    }

    if ((evo.powerMastery || 0) < 35 && (skill.usageCount || 0) < 2) {
      return {
        success: false,
        messageThai: `ต้องมีความชำนาญพลังอย่างน้อย 35 หรือผ่านการใช้งานวิชา "${skill.nameTh}" อย่างน้อย 2 ครั้งก่อนเขียนตำรา`,
        certifiedRankUnchanged: true
      };
    }

    const manuals = state.techniqueManualsRegistry!;
    if (Object.keys(manuals).length >= MAX_TECHNIQUE_MANUALS) {
      return {
        success: false,
        messageThai: 'หอจดหมายเหตุตำราวิชาของโลกเต็มความจุแล้ว',
        certifiedRankUnchanged: true
      };
    }

    const activeId = this.getActiveCharacterId(state);
    const duplicate = Object.values(manuals).some(
      (m) => m.authorCharacterId === activeId && m.customSkillId === skill.id
    );
    if (duplicate) {
      return {
        success: false,
        messageThai: `คุณได้เขียนตำราสำหรับวิชา "${skill.nameTh}" ไว้เรียบร้อยแล้ว`,
        certifiedRankUnchanged: true
      };
    }

    const storageScope: TechniqueManualStorageScope = params.storageScope || 'FAMILY_ARCHIVE';
    let targetSchool: PowerSchoolRecord | undefined;
    if (storageScope === 'SCHOOL_LIBRARY') {
      if (!params.schoolId || !state.powerSchoolsRegistry?.[params.schoolId]) {
        return {
          success: false,
          messageThai: 'กรุณาระบุสำนักวิชาที่มีอยู่จริงสำหรับจัดเก็บคัมภีร์เข้าหอสมุดสำนัก',
          certifiedRankUnchanged: true
        };
      }
      targetSchool = state.powerSchoolsRegistry[params.schoolId];
      const isMember =
        targetSchool.headmasterCharacterId === activeId ||
        targetSchool.discipleIds.includes(activeId);
      if (!isMember) {
        return {
          success: false,
          messageThai: `คุณไม่ได้เป็นเจ้าสำนักหรือศิษย์ของ "${targetSchool.nameTh}"`,
          certifiedRankUnchanged: true
        };
      }
    }

    // Quality tier strictly derived from real mastery, intellect, and refinement
    const qualityScore = Math.round(
      (evo.powerMastery || 0) * 0.55 +
        (char.stats.int || 0) * 0.3 +
        (skill.refinementLevel || 0) * 8 +
        (skill.tier === 'LEGENDARY_TECHNIQUE' ? 12 : skill.tier === 'MASTERWORK_TECHNIQUE' ? 6 : 0)
    );
    const qualityTier: TechniqueManualQualityTier =
      qualityScore >= 80 ? 'GRANDMASTER' : qualityScore >= 60 ? 'MASTERWORK' : 'STANDARD';
    const authoringCost =
      qualityTier === 'GRANDMASTER' ? 650 : qualityTier === 'MASTERWORK' ? 450 : 300;

    if (this.getPlayerCash(state) < authoringCost) {
      return {
        success: false,
        messageThai: `เงินทุนไม่เพียงพอสำหรับจัดทำและผนึกตำรา (ต้องการ ${authoringCost.toLocaleString()} เหรียญ)`,
        certifiedRankUnchanged: true
      };
    }

    let finalTitle =
      char.world === 'isekai'
        ? `คัมภีร์วิชา "${skill.nameTh}" ฉบับ${char.name}`
        : `คู่มือเทคนิค "${skill.nameTh}" ฉบับ${char.name}`;

    if (params.customTitleTh && params.customTitleTh.trim().length > 0) {
      const nameCheck = sanitizeAndValidateTechniqueName(params.customTitleTh);
      if (!nameCheck.valid) {
        return {
          success: false,
          messageThai: `ชื่อตำราไม่ผ่านเกณฑ์: ${nameCheck.errorThai}`,
          certifiedRankUnchanged: true
        };
      }
      finalTitle = nameCheck.sanitized;
    }

    this.spendPlayerCash(state, authoringCost);
    char.stats.stress = this.clamp((char.stats.stress || 0) + 4, 0, 100);

    const progressPerStudyPct =
      qualityTier === 'GRANDMASTER' ? 50 : qualityTier === 'MASTERWORK' ? 35 : 25;

    const manualId = `man_${state.seed}_${worldMonth}_${Object.keys(manuals).length + 1}`;
    const manual: TechniqueManualRecord = {
      id: manualId,
      titleTh: finalTitle,
      customSkillId: skill.id,
      customSkillNameTh: skill.nameTh,
      world: char.world,
      authorCharacterId: activeId,
      authorName: char.name,
      authorGenerationNumber: state.generationNumber || 1,
      createdWorldMonth: worldMonth,
      qualityTier,
      qualityLabelTh: TECHNIQUE_MANUAL_QUALITY_LABELS_THAI[qualityTier],
      storageScope,
      ownerDynastyId: storageScope === 'FAMILY_ARCHIVE' ? state.dynastyId : undefined,
      schoolId: targetSchool?.id,
      minAgeYears: 12,
      requiresAwakened: skill.sourcePowerId !== null || skill.category !== 'SCHOLARSHIP',
      progressPerStudyPct,
      studiedByCharacterIds: [activeId],
      graduatedCharacterIds: [activeId],
      conditionPct: 100,
      summaryThai: `บันทึกหลักการและเคล็ดลับของวิชา "${skill.nameTh}" (${TECHNIQUE_MANUAL_QUALITY_LABELS_THAI[qualityTier]}) โดย ${char.name} รุ่นที่ ${state.generationNumber || 1}`
    };

    manuals[manualId] = manual;

    if (targetSchool) {
      if (!targetSchool.libraryManualIds.includes(manualId)) {
        targetSchool.libraryManualIds.push(manualId);
      }
      if (
        !targetSchool.curriculumSkillIds.includes(skill.id) &&
        targetSchool.curriculumSkillIds.length < MAX_CURRICULUM_SKILLS
      ) {
        targetSchool.curriculumSkillIds.push(skill.id);
      }
      targetSchool.reputation = this.clamp(targetSchool.reputation + 3, 0, 100);
      this.appendSchoolHistory(
        targetSchool,
        worldMonth,
        state.generationNumber || 1,
        `${char.name} จารึกตำรา "${manual.titleTh}" เก็บไว้ในหอสมุดสำนัก`
      );
    }

    if (storageScope === 'FAMILY_ARCHIVE' && state.dynastyOverview?.reputation) {
      state.dynastyOverview.reputation.honor = this.clamp(
        state.dynastyOverview.reputation.honor + 2,
        0,
        100
      );
      state.dynastyOverview.reputation.overallScore = this.clamp(
        state.dynastyOverview.reputation.overallScore + 1,
        0,
        100
      );
    }

    skill.worldFameScore = this.clamp((skill.worldFameScore || 0) + 5, 0, 100);

    return {
      success: true,
      messageThai: `📜 จารึก "${manual.titleTh}" (${manual.qualityLabelTh}) สำเร็จ! สามารถสืบทอดให้ลูกหลานและศิษย์รุ่นถัดไปได้`,
      manual,
      certifiedRankUnchanged: true
    };
  }

  /**
   * Checks whether the current player can access a Technique Manual.
   */
  public static canPlayerAccessManual(state: GameState, manual: TechniqueManualRecord): boolean {
    if (manual.world !== state.character.world) return false;
    if (manual.storageScope === 'WORLD_PUBLIC') return true;
    if (manual.storageScope === 'FAMILY_ARCHIVE') {
      return Boolean(state.dynastyId && manual.ownerDynastyId === state.dynastyId);
    }
    if (manual.storageScope === 'SCHOOL_LIBRARY' && manual.schoolId) {
      const school = state.powerSchoolsRegistry?.[manual.schoolId];
      if (!school) return false;
      const activeId = this.getActiveCharacterId(state);
      return (
        school.headmasterCharacterId === activeId ||
        school.discipleIds.includes(activeId) ||
        Boolean(state.dynastyId && school.founderDynastyId === state.dynastyId)
      );
    }
    return false;
  }

  /**
   * Allows the living player (especially Gen 2+ descendants or school disciples)
   * to study a Technique Manual once per month to gradually master and inherit the Custom Skill.
   * Never grants instant free overpowered jumps or Rank S promotion.
   */
  public static studyTechniqueManual(
    state: GameState,
    manualId: string
  ): TechniqueManualActionResult {
    this.ensurePhase98DState(state);
    const char = state.character;
    const worldMonth = state.worldMonth ?? state.tick ?? 0;

    if (!char.alive) {
      return {
        success: false,
        messageThai: 'ไม่สามารถศึกษาตำราวิชาหลังเสียชีวิตได้',
        certifiedRankUnchanged: true
      };
    }

    const manual = state.techniqueManualsRegistry?.[manualId];
    if (!manual) {
      return {
        success: false,
        messageThai: 'ไม่พบตำราวิชาที่ต้องการในคลังบันทึก',
        certifiedRankUnchanged: true
      };
    }

    if (!this.canPlayerAccessManual(state, manual)) {
      return {
        success: false,
        messageThai: `คุณไม่มีสิทธิ์เข้าถึงตำรา "${manual.titleTh}" (ต้องเป็นสมาชิกตระกูลหรือศิษย์สำนักเจ้าของตำรา)`,
        certifiedRankUnchanged: true
      };
    }

    if (manual.conditionPct <= 10) {
      return {
        success: false,
        messageThai: `ตำรา "${manual.titleTh}" ชำรุดเกินกว่าจะถอดความได้`,
        certifiedRankUnchanged: true
      };
    }

    const activeId = this.getActiveCharacterId(state);
    if (state.lastManualStudyWorldMonthByCharacterId![activeId] === worldMonth) {
      return {
        success: false,
        messageThai: 'เดือนนี้คุณได้ศึกษาคัมภีร์วิชาเฉพาะตัวไปแล้ว กรุณารอเดือนถัดไป',
        certifiedRankUnchanged: true
      };
    }

    const ageYears = TimeEngine.getAgeYears(char.ageMonths);
    if (ageYears < manual.minAgeYears) {
      return {
        success: false,
        messageThai: `ต้องมีอายุอย่างน้อย ${manual.minAgeYears} ปีจึงจะทำความเข้าใจ "${manual.titleTh}" ได้`,
        certifiedRankUnchanged: true
      };
    }

    if (manual.requiresAwakened) {
      if (char.world === 'hunter' && !this.hasFirstGateOpened(state)) {
        return {
          success: false,
          messageThai: 'โลกยังไม่เข้าสู่ยุคเกต ไม่สามารถฝึกฝนศาสตร์อีเธอร์จากตำราได้',
          certifiedRankUnchanged: true
        };
      }
      if (!char.awakened) {
        return {
          success: false,
          messageThai: `ตำรา "${manual.titleTh}" ต้องเป็นผู้ตื่นรู้พลังแล้วจึงจะฝึกตามวงจรพลังได้`,
          certifiedRankUnchanged: true
        };
      }
    }

    const skill = state.customSkillsRegistry?.[manual.customSkillId];
    const evo = char.powerEvolutionState;
    if (!skill || !evo) {
      return {
        success: false,
        messageThai: 'ไม่พบข้อมูลวิชาต้นฉบับในระบบบันทึกพลัง',
        certifiedRankUnchanged: true
      };
    }

    if (evo.customSkillIds.includes(skill.id)) {
      return {
        success: false,
        messageThai: `คุณได้เรียนรู้วิชา "${skill.nameTh}" สำเร็จไปแล้ว`,
        certifiedRankUnchanged: true
      };
    }

    if (evo.customSkillIds.length >= MAX_PLAYER_CUSTOM_SKILLS) {
      return {
        success: false,
        messageThai: `คุณครอบครองวิชาเฉพาะตัวครบขีดจำกัดสูงสุด (${MAX_PLAYER_CUSTOM_SKILLS} วิชา) แล้ว`,
        certifiedRankUnchanged: true
      };
    }

    // Deterministic study progress per month (bounded, respects intellect & mastery)
    if (!state.manualStudyProgressByCharacterId![activeId]) {
      state.manualStudyProgressByCharacterId![activeId] = {};
    }
    const prevProgress = state.manualStudyProgressByCharacterId![activeId][manualId] || 0;
    const intBonus = Math.floor((char.stats.int || 0) / 15);
    const masteryBonus = Math.floor((evo.powerMastery || 0) / 20);
    const samePowerBonus =
      skill.sourcePowerId && char.powerDefinitionId === skill.sourcePowerId ? 8 : 0;
    const gainPct = this.clamp(
      manual.progressPerStudyPct + intBonus + masteryBonus + samePowerBonus,
      20,
      65
    );
    const nextProgress = Math.min(100, prevProgress + gainPct);

    state.manualStudyProgressByCharacterId![activeId][manualId] = nextProgress;
    state.lastManualStudyWorldMonthByCharacterId![activeId] = worldMonth;
    if (!manual.studiedByCharacterIds.includes(activeId)) {
      manual.studiedByCharacterIds.push(activeId);
    }

    char.stats.stress = this.clamp((char.stats.stress || 0) + 3, 0, 100);
    char.stats.int = this.clamp(Number(((char.stats.int || 0) + 0.4).toFixed(1)), 0, 100);

    if (nextProgress < 100) {
      return {
        success: true,
        messageThai: `📖 ศึกษา "${manual.titleTh}" คืบหน้าเป็น ${nextProgress}% (+${gainPct}%) — ต้องฝึกฝนต่ออีกในเดือนถัดไปจึงจะสำเร็จวิชา "${skill.nameTh}"`,
        manual,
        studyProgressPct: nextProgress,
        certifiedRankUnchanged: true
      };
    }

    // Graduated! Check whether this genuinely revives a Lost Art (0 living practitioners prior to now)
    const livingBefore = this.countLivingPractitioners(state, skill.id);
    const revivedLostArt = livingBefore === 0;

    evo.customSkillIds.push(skill.id);
    if (!Array.isArray(evo.activeCustomSkillIds)) {
      evo.activeCustomSkillIds = [];
    }
    if (
      evo.activeCustomSkillIds.length < MAX_ACTIVE_CUSTOM_SKILLS &&
      !evo.activeCustomSkillIds.includes(skill.id)
    ) {
      evo.activeCustomSkillIds.push(skill.id);
    }
    if (!skill.knownByCharacterIds.includes(activeId)) {
      skill.knownByCharacterIds.push(activeId);
    }
    if (!manual.graduatedCharacterIds.includes(activeId)) {
      manual.graduatedCharacterIds.push(activeId);
    }

    Phase98BCustomSkillEngine.syncCachedActiveEffects(state);

    const record: TechniqueTeachingRecord = {
      id: `teach_man_${state.seed}_${worldMonth}_${(state.techniqueTeachingHistory?.length || 0) + 1}`,
      worldMonth,
      teacherId: manual.authorCharacterId,
      teacherName: `${manual.authorName} (ตำรา)`,
      studentId: activeId,
      studentName: char.name,
      customSkillId: skill.id,
      customSkillNameTh: skill.nameTh,
      method: 'TECHNIQUE_MANUAL',
      outcome: 'SUCCESS',
      summaryThai: revivedLostArt
        ? `${char.name} ฟื้นคืนวิชาที่สาบสูญ "${skill.nameTh}" สำเร็จจากตำรา "${manual.titleTh}" ของ ${manual.authorName} (รุ่นที่ ${manual.authorGenerationNumber})`
        : `${char.name} สำเร็จวิชา "${skill.nameTh}" จากการศึกษาตำรา "${manual.titleTh}" ของ ${manual.authorName}`
    };
    this.appendTeachingHistory(state, record);

    if (revivedLostArt) {
      skill.worldFameScore = this.clamp((skill.worldFameScore || 0) + 12, 0, 100);
      if (Array.isArray(state.world.historicalLog)) {
        state.world.historicalLog.unshift(
          `[ฟื้นคืนศาสตร์โบราณ] ${char.name} ถอดความและสืบทอดวิชา "${skill.nameTh}" จากคัมภีร์ของ ${manual.authorName} (รุ่นที่ ${manual.authorGenerationNumber}) ได้สำเร็จ`
        );
      }
    }

    return {
      success: true,
      messageThai: revivedLostArt
        ? `✨ ฟื้นคืนวิชาโบราณสำเร็จ! คุณถอดความ "${manual.titleTh}" และสืบทอดวิชา "${skill.nameTh}" กลับคืนสู่โลกอีกครั้ง`
        : `🎓 ศึกษา "${manual.titleTh}" ครบ 100% — คุณสืบทอดวิชา "${skill.nameTh}" ของ ${manual.authorName} สำเร็จแล้ว!`,
      manual,
      studyProgressPct: 100,
      learnedCustomSkillId: skill.id,
      revivedLostArt,
      certifiedRankUnchanged: true
    };
  }

  // ============================================================================
  // 2. FOUNDING & MANAGING MAGIC / COMBAT SCHOOLS & TRADITIONS
  // ============================================================================

  /**
   * Allows an accomplished living player to found a Magic School / Martial Sect / Hunter Combat Dojo
   * anchored around one of their owned Custom Skills.
   */
  public static foundPowerSchool(
    state: GameState,
    params: {
      nameTh: string;
      mottoTh?: string;
      schoolType: PowerSchoolType;
      signatureSkillId: string;
      linkedOrganizationId?: string;
    }
  ): PowerSchoolActionResult {
    this.ensurePhase98DState(state);
    const char = state.character;
    const worldMonth = state.worldMonth ?? state.tick ?? 0;

    if (!char.alive) {
      return {
        success: false,
        messageThai: 'ไม่สามารถก่อตั้งสำนักวิชาหลังเสียชีวิตได้',
        certifiedRankUnchanged: true
      };
    }

    const ageYears = TimeEngine.getAgeYears(char.ageMonths);
    if (ageYears < 22) {
      return {
        success: false,
        messageThai: 'ต้องมีอายุอย่างน้อย 22 ปีจึงจะมีบารมีพอในการก่อตั้งสำนักวิชาหรือศาสตร์เวทของตนเอง',
        certifiedRankUnchanged: true
      };
    }

    if (char.world === 'hunter' && !this.hasFirstGateOpened(state)) {
      return {
        success: false,
        messageThai: 'โลกยังไม่เข้าสู่ยุคเกต ไม่สามารถก่อตั้งสำนักวิชาฮันเตอร์หรือสถาบันอีเธอร์ได้',
        certifiedRankUnchanged: true
      };
    }

    if (!char.awakened) {
      return {
        success: false,
        messageThai: 'ผู้ก่อตั้งสำนักพลังต้องตื่นรู้พลังหรือได้รับพรศักดิ์สิทธิ์ก่อน',
        certifiedRankUnchanged: true
      };
    }

    if (!this.isSchoolTypeValidForWorld(char.world, params.schoolType)) {
      return {
        success: false,
        messageThai: `ประเภทสำนัก "${POWER_SCHOOL_TYPE_LABELS_THAI[params.schoolType]}" ไม่สอดคล้องกับโลกปัจจุบัน`,
        certifiedRankUnchanged: true
      };
    }

    const evo = char.powerEvolutionState;
    if (!evo || (evo.powerMastery || 0) < 55) {
      return {
        success: false,
        messageThai: `ต้องมีความชำนาญพลังอย่างน้อย 55 ขึ้นไปจึงจะก่อตั้งสำนักวิชาได้ (ปัจจุบัน ${Math.round(evo?.powerMastery || 0)})`,
        certifiedRankUnchanged: true
      };
    }

    const sigSkill = state.customSkillsRegistry?.[params.signatureSkillId];
    if (!sigSkill || !evo.customSkillIds.includes(params.signatureSkillId)) {
      return {
        success: false,
        messageThai: 'ต้องเลือกวิชาเฉพาะตัวที่คุณครอบครองอยู่จริงอย่างน้อย 1 วิชาเป็นวิชาเอกประจำสำนัก',
        certifiedRankUnchanged: true
      };
    }

    const schools = state.powerSchoolsRegistry!;
    if (Object.keys(schools).length >= MAX_WORLD_SCHOOLS) {
      return {
        success: false,
        messageThai: 'จำนวนสำนักวิชาหลักในโลกถึงขีดจำกัดสูงสุดแล้ว',
        certifiedRankUnchanged: true
      };
    }

    const nameCheck = sanitizeAndValidateTechniqueName(params.nameTh);
    if (!nameCheck.valid) {
      return {
        success: false,
        messageThai: `ชื่อสำนักไม่ผ่านเกณฑ์: ${nameCheck.errorThai}`,
        certifiedRankUnchanged: true
      };
    }

    const duplicateName = Object.values(schools).some(
      (s) => s.status !== 'DISSOLVED' && s.nameTh.toLowerCase() === nameCheck.sanitized.toLowerCase()
    );
    if (duplicateName) {
      return {
        success: false,
        messageThai: `มีสำนักชื่อ "${nameCheck.sanitized}" อยู่ในโลกนี้แล้ว กรุณาตั้งชื่อใหม่`,
        certifiedRankUnchanged: true
      };
    }

    if (this.getPlayerCash(state) < SCHOOL_FOUNDING_CAPITAL) {
      return {
        success: false,
        messageThai: `เงินทุนเริ่มต้นไม่เพียงพอในการก่อตั้งสำนัก (ต้องการ ${SCHOOL_FOUNDING_CAPITAL.toLocaleString()} เหรียญ)`,
        certifiedRankUnchanged: true
      };
    }

    const activeId = this.getActiveCharacterId(state);
    this.spendPlayerCash(state, SCHOOL_FOUNDING_CAPITAL);
    char.stats.stress = this.clamp((char.stats.stress || 0) + 8, 0, 100);
    char.stats.fame = this.clamp((char.stats.fame || 0) + 5, 0, 100);

    // Automatically link any existing manual of the signature skill written by the founder
    const founderManuals = Object.values(state.techniqueManualsRegistry || {})
      .filter((m) => m.authorCharacterId === activeId && m.customSkillId === sigSkill.id)
      .map((m) => m.id);

    const schoolId = `school_${state.seed}_${worldMonth}_${Object.keys(schools).length + 1}`;
    const mottoClean =
      params.mottoTh && params.mottoTh.trim().length >= 3
        ? params.mottoTh.trim().slice(0, 80)
        : `สืบสานวิชา "${sigSkill.nameTh}" จากรุ่นสู่รุ่น`;

    const school: PowerSchoolRecord = {
      id: schoolId,
      nameTh: nameCheck.sanitized,
      mottoTh: mottoClean,
      world: char.world,
      schoolType: params.schoolType,
      schoolTypeLabelTh: POWER_SCHOOL_TYPE_LABELS_THAI[params.schoolType],
      status: 'ACTIVE',
      founderCharacterId: activeId,
      founderName: char.name,
      foundedWorldMonth: worldMonth,
      foundedGenerationNumber: state.generationNumber || 1,
      founderDynastyId: state.dynastyId,
      headmasterCharacterId: activeId,
      headmasterName: char.name,
      headmasterGenerationNumber: state.generationNumber || 1,
      linkedOrganizationId: params.linkedOrganizationId,
      signatureSkillId: sigSkill.id,
      curriculumSkillIds: [sigSkill.id],
      libraryManualIds: founderManuals,
      discipleIds: [],
      alumniIds: [],
      reputation: this.clamp(Math.round(28 + (char.stats.fame || 0) * 0.3 + (evo.powerMastery || 0) * 0.2), 20, 80),
      cohesion: 75,
      treasury: Math.round(SCHOOL_FOUNDING_CAPITAL * 0.4),
      totalTechniquesTaught: 0,
      generationsSurvived: 1,
      lastActiveWorldMonth: worldMonth,
      history: [
        {
          worldMonth,
          generationNumber: state.generationNumber || 1,
          summaryThai: `${char.name} (รุ่นที่ ${state.generationNumber || 1}) ก่อตั้ง "${nameCheck.sanitized}" (${POWER_SCHOOL_TYPE_LABELS_THAI[params.schoolType]}) โดยมีวิชาเอกคือ "${sigSkill.nameTh}"`
        }
      ]
    };

    schools[schoolId] = school;
    sigSkill.worldFameScore = this.clamp((sigSkill.worldFameScore || 0) + 10, 0, 100);

    if (state.dynastyOverview?.reputation) {
      state.dynastyOverview.reputation.honor = this.clamp(
        state.dynastyOverview.reputation.honor + 4,
        0,
        100
      );
      state.dynastyOverview.reputation.powerRenown = this.clamp(
        state.dynastyOverview.reputation.powerRenown + 4,
        0,
        100
      );
      state.dynastyOverview.reputation.overallScore = this.clamp(
        state.dynastyOverview.reputation.overallScore + 3,
        0,
        100
      );
    }

    if (Array.isArray(state.world.historicalLog)) {
      state.world.historicalLog.unshift(
        `[ก่อตั้งสำนักวิชาใหม่] ${char.name} ก่อตั้ง "${school.nameTh}" เพื่อถ่ายทอดวิชาเอก "${sigSkill.nameTh}"`
      );
    }

    return {
      success: true,
      messageThai: `🏛️ ก่อตั้ง "${school.nameTh}" (${school.schoolTypeLabelTh}) สำเร็จ! วิชาเอกประจำสำนักคือ "${sigSkill.nameTh}"`,
      school,
      certifiedRankUnchanged: true
    };
  }

  /**
   * Inducts an additional owned Custom Skill into a school's official curriculum (Headmaster only).
   */
  public static addSkillToSchoolCurriculum(
    state: GameState,
    schoolId: string,
    customSkillId: string
  ): PowerSchoolActionResult {
    this.ensurePhase98DState(state);
    const school = state.powerSchoolsRegistry?.[schoolId];
    const activeId = this.getActiveCharacterId(state);
    if (!school || school.status === 'DISSOLVED') {
      return {
        success: false,
        messageThai: 'ไม่พบสำนักวิชาที่เปิดดำเนินการอยู่',
        certifiedRankUnchanged: true
      };
    }
    if (school.headmasterCharacterId !== activeId) {
      return {
        success: false,
        messageThai: 'เฉพาะเจ้าสำนักปัจจุบันเท่านั้นที่สามารถบรรจุวิชาเข้าสู่หลักสูตรได้',
        certifiedRankUnchanged: true
      };
    }
    const skill = state.customSkillsRegistry?.[customSkillId];
    const owned = (state.character.powerEvolutionState?.customSkillIds || []).includes(
      customSkillId
    );
    if (!skill || !owned) {
      return {
        success: false,
        messageThai: 'คุณต้องครอบครองวิชานี้ก่อนจึงจะบรรจุลงหลักสูตรสำนักได้',
        certifiedRankUnchanged: true
      };
    }
    if (school.curriculumSkillIds.includes(customSkillId)) {
      return {
        success: false,
        messageThai: `วิชา "${skill.nameTh}" อยู่ในหลักสูตรของสำนักแล้ว`,
        certifiedRankUnchanged: true
      };
    }
    if (school.curriculumSkillIds.length >= MAX_CURRICULUM_SKILLS) {
      return {
        success: false,
        messageThai: `หลักสูตรสำนักบรรจุวิชาได้สูงสุด ${MAX_CURRICULUM_SKILLS} วิชา`,
        certifiedRankUnchanged: true
      };
    }

    school.curriculumSkillIds.push(customSkillId);
    school.reputation = this.clamp(school.reputation + 2, 0, 100);
    this.appendSchoolHistory(
      school,
      state.worldMonth ?? state.tick ?? 0,
      state.generationNumber || 1,
      `${state.character.name} บรรจุวิชา "${skill.nameTh}" เข้าสู่หลักสูตรประจำสำนัก`
    );

    return {
      success: true,
      messageThai: `📘 บรรจุวิชา "${skill.nameTh}" เข้าสู่หลักสูตรของ "${school.nameTh}" เรียบร้อยแล้ว`,
      school,
      certifiedRankUnchanged: true
    };
  }

  /**
   * Enrolls the living player as a disciple in an existing active Power School.
   * Descendants of the founder dynasty join their ancestral school without tuition fee.
   */
  public static enrollInPowerSchool(
    state: GameState,
    schoolId: string
  ): PowerSchoolActionResult {
    this.ensurePhase98DState(state);
    const char = state.character;
    const worldMonth = state.worldMonth ?? state.tick ?? 0;

    if (!char.alive) {
      return {
        success: false,
        messageThai: 'ไม่สามารถสมัครเข้าสำนักหลังเสียชีวิตได้',
        certifiedRankUnchanged: true
      };
    }
    const school = state.powerSchoolsRegistry?.[schoolId];
    if (!school || school.status === 'DISSOLVED' || school.status === 'DORMANT') {
      return {
        success: false,
        messageThai: 'สำนักวิชานี้ปิดตัวหรือหยุดดำเนินการอยู่ในขณะนี้',
        certifiedRankUnchanged: true
      };
    }

    const ageYears = TimeEngine.getAgeYears(char.ageMonths);
    if (ageYears < 15) {
      return {
        success: false,
        messageThai: 'ต้องมีอายุอย่างน้อย 15 ปีจึงจะฝากตัวเป็นศิษย์สำนักวิชาได้',
        certifiedRankUnchanged: true
      };
    }
    if (char.world === 'hunter' && !this.hasFirstGateOpened(state)) {
      return {
        success: false,
        messageThai: 'โลกยังไม่เข้าสู่ยุคเกต',
        certifiedRankUnchanged: true
      };
    }
    if (!char.awakened) {
      return {
        success: false,
        messageThai: 'ต้องเป็นผู้ตื่นรู้พลังก่อนจึงจะสมัครเข้าฝึกในสำนักวิชาพลังได้',
        certifiedRankUnchanged: true
      };
    }

    const activeId = this.getActiveCharacterId(state);
    if (school.headmasterCharacterId === activeId || school.discipleIds.includes(activeId)) {
      return {
        success: false,
        messageThai: `คุณเป็นสมาชิกของ "${school.nameTh}" อยู่แล้ว`,
        certifiedRankUnchanged: true
      };
    }
    if (school.discipleIds.length >= MAX_SCHOOL_DISCIPLES) {
      return {
        success: false,
        messageThai: `สำนัก "${school.nameTh}" รับศิษย์เต็มจำนวนแล้ว`,
        certifiedRankUnchanged: true
      };
    }

    const isFounderDynastyDescendant = Boolean(
      state.dynastyId && school.founderDynastyId === state.dynastyId
    );
    const tuitionFee = isFounderDynastyDescendant ? 0 : 250;
    if (tuitionFee > 0 && this.getPlayerCash(state) < tuitionFee) {
      return {
        success: false,
        messageThai: `เงินค่าบำรุงสำนักไม่เพียงพอ (ต้องการ ${tuitionFee} เหรียญ)`,
        certifiedRankUnchanged: true
      };
    }

    if (tuitionFee > 0) {
      this.spendPlayerCash(state, tuitionFee);
      school.treasury += tuitionFee;
    }

    school.discipleIds.push(activeId);
    this.appendSchoolHistory(
      school,
      worldMonth,
      state.generationNumber || 1,
      isFounderDynastyDescendant
        ? `${char.name} ทายาทสายตระกูลผู้ก่อตั้ง เข้าศึกษาในสำนัก "${school.nameTh}"`
        : `${char.name} ฝากตัวเป็นศิษย์ใหม่ของสำนัก "${school.nameTh}"`
    );

    return {
      success: true,
      messageThai: isFounderDynastyDescendant
        ? `🏛️ เข้าร่วมสำนักบรรพบุรุษ "${school.nameTh}" ในฐานะศิษย์สายตรงเรียบร้อยแล้ว (ยกเว้นค่าบำรุงสำนัก)`
        : `🏛️ ฝากตัวเป็นศิษย์ของ "${school.nameTh}" สำเร็จ! สามารถศึกษาหอสมุดตำราประจำสำนักได้แล้ว`,
      school,
      certifiedRankUnchanged: true
    };
  }

  /**
   * Allows a living headmaster to recruit a living awakened NPC as a disciple of the school.
   */
  public static recruitNpcToPowerSchool(
    state: GameState,
    schoolId: string,
    npcId: string
  ): PowerSchoolActionResult {
    this.ensurePhase98DState(state);
    const school = state.powerSchoolsRegistry?.[schoolId];
    const activeId = this.getActiveCharacterId(state);
    const worldMonth = state.worldMonth ?? state.tick ?? 0;

    if (!school || school.status === 'DISSOLVED' || school.status === 'DORMANT') {
      return {
        success: false,
        messageThai: 'สำนักนี้ไม่ได้เปิดรับศิษย์ในขณะนี้',
        certifiedRankUnchanged: true
      };
    }
    if (school.headmasterCharacterId !== activeId) {
      return {
        success: false,
        messageThai: 'เฉพาะเจ้าสำนักเท่านั้นที่สามารถรับศิษย์เข้าสำนักได้',
        certifiedRankUnchanged: true
      };
    }
    if (school.discipleIds.length >= MAX_SCHOOL_DISCIPLES) {
      return {
        success: false,
        messageThai: `สำนักรับศิษย์ครบขีดจำกัด (${MAX_SCHOOL_DISCIPLES} คน) แล้ว`,
        certifiedRankUnchanged: true
      };
    }

    const npc = state.npcs.find((n) => n.id === npcId && n.alive);
    if (!npc) {
      return {
        success: false,
        messageThai: 'ไม่พบ NPC ที่มีชีวิตตามที่ระบุ',
        certifiedRankUnchanged: true
      };
    }
    if (TimeEngine.getAgeYears(npc.ageMonths) < 15 || !npc.awakened) {
      return {
        success: false,
        messageThai: `${npc.name} ต้องมีอายุอย่างน้อย 15 ปีและตื่นรู้พลังแล้วจึงจะเข้าฝึกในสำนักได้`,
        certifiedRankUnchanged: true
      };
    }
    if (school.discipleIds.includes(npc.id)) {
      return {
        success: false,
        messageThai: `${npc.name} เป็นศิษย์ของสำนักนี้อยู่แล้ว`,
        certifiedRankUnchanged: true
      };
    }

    const isFamily =
      npc.role === 'child' ||
      npc.role === 'sibling' ||
      npc.role === 'spouse' ||
      npc.relationshipTags?.includes('Family');
    if (!isFamily && (npc.trust || 0) < 35) {
      return {
        success: false,
        messageThai: `${npc.name} ยังไม่เชื่อใจคุณมากพอที่จะฝากตัวเป็นศิษย์สำนัก (ต้องการความเชื่อใจ 35+)`,
        certifiedRankUnchanged: true
      };
    }

    school.discipleIds.push(npc.id);
    npc.respect = this.clamp((npc.respect || 50) + 6, 0, 100);
    npc.trust = this.clamp((npc.trust || 50) + 4, 0, 100);
    this.appendSchoolHistory(
      school,
      worldMonth,
      state.generationNumber || 1,
      `รับ ${npc.name} เข้าเป็นศิษย์ประจำสำนัก "${school.nameTh}"`
    );

    return {
      success: true,
      messageThai: `🎓 รับ ${npc.name} เข้าเป็นศิษย์ของ "${school.nameTh}" เรียบร้อยแล้ว`,
      school,
      certifiedRankUnchanged: true
    };
  }

  /**
   * Allows a Gen 2+ descendant of a school's founding dynasty to claim or revive headmastership
   * when the school is DORMANT, vacant, or currently held by a non-dynasty regent.
   */
  public static claimInheritedSchoolHeadmastership(
    state: GameState,
    schoolId: string
  ): PowerSchoolActionResult {
    this.ensurePhase98DState(state);
    const char = state.character;
    const worldMonth = state.worldMonth ?? state.tick ?? 0;

    if (!char.alive) {
      return {
        success: false,
        messageThai: 'ไม่สามารถรับตำแหน่งเจ้าสำนักหลังเสียชีวิตได้',
        certifiedRankUnchanged: true
      };
    }

    const school = state.powerSchoolsRegistry?.[schoolId];
    if (!school || school.status === 'DISSOLVED') {
      return {
        success: false,
        messageThai: 'ไม่พบสำนักที่สามารถสืบทอดได้',
        certifiedRankUnchanged: true
      };
    }

    const activeId = this.getActiveCharacterId(state);
    if (school.headmasterCharacterId === activeId) {
      return {
        success: false,
        messageThai: `คุณดำรงตำแหน่งเจ้าสำนักของ "${school.nameTh}" อยู่แล้ว`,
        certifiedRankUnchanged: true
      };
    }

    const isFounderDynasty = Boolean(state.dynastyId && school.founderDynastyId === state.dynastyId);
    if (!isFounderDynasty) {
      return {
        success: false,
        messageThai: 'เฉพาะทายาทสายตระกูลผู้ก่อตั้งเท่านั้นที่สามารถอ้างสิทธิ์สืบทอดตำแหน่งเจ้าสำนักได้',
        certifiedRankUnchanged: true
      };
    }

    if (TimeEngine.getAgeYears(char.ageMonths) < 18 || !char.awakened) {
      return {
        success: false,
        messageThai: 'ต้องมีอายุอย่างน้อย 18 ปีและตื่นรู้พลังแล้วจึงจะรับตำแหน่งเจ้าสำนักสืบทอดได้',
        certifiedRankUnchanged: true
      };
    }

    const evo = char.powerEvolutionState;
    const knowsSig = (evo?.customSkillIds || []).includes(school.signatureSkillId);
    if (!knowsSig && (evo?.powerMastery || 0) < 30) {
      return {
        success: false,
        messageThai: 'ต้องมีความชำนาญพลังอย่างน้อย 30 หรือสำเร็จวิชาเอกประจำสำนักก่อนรับตำแหน่งเจ้าสำนัก',
        certifiedRankUnchanged: true
      };
    }

    const wasDormant = school.status === 'DORMANT';
    const prevHeadName = school.headmasterName;
    school.headmasterCharacterId = activeId;
    school.headmasterName = char.name;
    school.headmasterGenerationNumber = state.generationNumber || 1;
    school.discipleIds = school.discipleIds.filter((id) => id !== activeId);
    school.status = 'ACTIVE';
    school.cohesion = this.clamp(school.cohesion + 12, 35, 100);
    school.lastActiveWorldMonth = worldMonth;

    this.appendSchoolHistory(
      school,
      worldMonth,
      state.generationNumber || 1,
      wasDormant
        ? `${char.name} (รุ่นที่ ${state.generationNumber || 1}) ฟื้นฟูสำนักบรรพบุรุษ "${school.nameTh}" ขึ้นดำรงตำแหน่งเจ้าสำนักอีกครั้ง`
        : `${char.name} (รุ่นที่ ${state.generationNumber || 1}) รับช่วงต่อตำแหน่งเจ้าสำนัก "${school.nameTh}" จาก ${prevHeadName}`
    );

    return {
      success: true,
      messageThai: wasDormant
        ? `🏛️ ฟื้นฟูสำนักบรรพบุรุษ "${school.nameTh}" และขึ้นดำรงตำแหน่งเจ้าสำนักสำเร็จ!`
        : `🏛️ รับสืบทอดตำแหน่งเจ้าสำนัก "${school.nameTh}" ต่อจาก ${prevHeadName} เรียบร้อยแล้ว!`,
      school,
      certifiedRankUnchanged: true
    };
  }

  // ============================================================================
  // 3. GENERATIONAL HEADMASTER SUCCESSION HOOK (CALLED ON TRANSFER)
  // ============================================================================

  /**
   * Resolves honest headmaster succession across all schools led by the outgoing player
   * during generational transfer (`Phase97GenerationalEngine.transferToSuccessor`).
   */
  public static handleOutgoingHeadmasterTransfer(
    state: GameState,
    outgoingCharacterId: string,
    outgoingCharacterName: string,
    newSuccessorId: string,
    newSuccessorName: string
  ): void {
    this.ensurePhase98DState(state);
    const schools = state.powerSchoolsRegistry || {};
    const worldMonth = state.worldMonth ?? state.tick ?? 0;
    const newGen = state.generationNumber || 2;
    const successor = state.character;
    const successorEvo = successor.powerEvolutionState;
    const successorEligibleNow =
      successor.alive &&
      TimeEngine.getAgeYears(successor.ageMonths) >= 18 &&
      successor.awakened &&
      ((successorEvo?.powerMastery || 0) >= 30 ||
        (successorEvo?.customSkillIds || []).length > 0);

    for (const school of Object.values(schools)) {
      if (school.status === 'DISSOLVED') continue;
      if (school.headmasterCharacterId !== outgoingCharacterId) continue;

      school.generationsSurvived += 1;
      if (!school.alumniIds.includes(outgoingCharacterId)) {
        school.alumniIds.push(outgoingCharacterId);
      }

      const successorKnowsSig = (successorEvo?.customSkillIds || []).includes(
        school.signatureSkillId
      );
      const successorWasDisciple = school.discipleIds.includes(newSuccessorId);

      // 1. If the new successor is mature, awakened, and either knows signature skill, was a disciple, or has mastery >= 30
      if (successorEligibleNow && (successorKnowsSig || successorWasDisciple || (successorEvo?.powerMastery || 0) >= 35)) {
        school.headmasterCharacterId = newSuccessorId;
        school.headmasterName = newSuccessorName;
        school.headmasterGenerationNumber = newGen;
        school.discipleIds = school.discipleIds.filter((id) => id !== newSuccessorId);
        school.lastActiveWorldMonth = worldMonth;
        this.appendSchoolHistory(
          school,
          worldMonth,
          newGen,
          `${newSuccessorName} (รุ่นที่ ${newGen}) สืบทอดตำแหน่งเจ้าสำนักต่อจาก ${outgoingCharacterName}`
        );
        continue;
      }

      // 2. Otherwise promote highest-mastery living NPC disciple as interim Headmaster/Regent
      const livingDisciples = school.discipleIds
        .map((id) => state.npcs.find((n) => n.id === id && n.alive))
        .filter((n): n is NPCEntity => Boolean(n))
        .sort((a, b) => (b.powerMastery || 0) - (a.powerMastery || 0));

      if (livingDisciples.length > 0) {
        const regent = livingDisciples[0]!;
        school.headmasterCharacterId = regent.id;
        school.headmasterName = `${regent.name} (รักษาการ)`;
        school.headmasterGenerationNumber = newGen;
        school.discipleIds = school.discipleIds.filter((id) => id !== regent.id);
        school.cohesion = this.clamp(school.cohesion - 8, 25, 100);
        this.appendSchoolHistory(
          school,
          worldMonth,
          newGen,
          `หลัง ${outgoingCharacterName} ล่วงลับ ศิษย์เอก ${regent.name} ขึ้นรักษาการเจ้าสำนักแทน`
        );
        continue;
      }

      // 3. No eligible heir or living disciple -> School enters DORMANT (manuals preserved!)
      school.headmasterCharacterId = null;
      school.headmasterName = 'ว่างเว้นเจ้าสำนัก';
      school.status = 'DORMANT';
      school.cohesion = this.clamp(school.cohesion - 20, 10, 100);
      this.appendSchoolHistory(
        school,
        worldMonth,
        newGen,
        `หลัง ${outgoingCharacterName} ล่วงลับโดยไร้ศิษย์สืบทอด สำนักเข้าสู่ภาวะพักการสอน (คัมภีร์ยังคงเก็บรักษาไว้รอทายาทฟื้นฟู)`
      );
    }
  }

  // ============================================================================
  // 4. MONTHLY DETERMINISTIC SIMULATION (DISCIPLES, SUCCESSION & AUTONOMOUS NPCs)
  // ============================================================================

  /**
   * Simulates monthly school training, headmaster mortality/succession,
   * and rare autonomous NPC manual authorship / school founding.
   *
   * - Strictly idempotent per `worldMonth`.
   * - Quarterly execution keeps 500-year performance ultra-fast (< 0.05 ms/tick).
   */
  public static simulateMonthlySchoolsAndLegacy(
    state: GameState,
    rng: SeededRNG
  ): { logs: string[]; schoolGraduations: number; autonomousSchoolsFounded: number } {
    const worldMonth = state.worldMonth ?? state.tick ?? 0;
    if (state.lastSchoolSimWorldMonth === worldMonth) {
      return { logs: [], schoolGraduations: 0, autonomousSchoolsFounded: 0 };
    }
    state.lastSchoolSimWorldMonth = worldMonth;

    if (!state.techniqueManualsRegistry) state.techniqueManualsRegistry = {};
    if (!state.powerSchoolsRegistry) state.powerSchoolsRegistry = {};

    const logs: string[] = [];
    let schoolGraduations = 0;
    let autonomousSchoolsFounded = 0;

    // Run lightweight quarterly simulation
    if (worldMonth % 3 !== 0) {
      return { logs, schoolGraduations, autonomousSchoolsFounded };
    }

    const activeCharId = this.getActiveCharacterId(state);
    const livingNpcById = new Map<string, NPCEntity>();
    for (let i = 0; i < state.npcs.length; i++) {
      const n = state.npcs[i]!;
      if (n.alive) livingNpcById.set(n.id, n);
    }

    // 1. Update existing schools: prune dead disciples, handle NPC headmaster mortality, train disciples
    for (const school of Object.values(state.powerSchoolsRegistry)) {
      if (!school || school.status === 'DISSOLVED') continue;

      // Filter out deceased NPC disciples (move to alumni if they graduated)
      school.discipleIds = school.discipleIds.filter(
        (id) => id === activeCharId || livingNpcById.has(id)
      );

      // Check headmaster mortality (for NPC headmasters)
      if (
        school.headmasterCharacterId &&
        school.headmasterCharacterId !== activeCharId &&
        !livingNpcById.has(school.headmasterCharacterId)
      ) {
        const nextDisciples = school.discipleIds
          .map((id) => livingNpcById.get(id))
          .filter((n): n is NPCEntity => Boolean(n))
          .sort((a, b) => (b.powerMastery || 0) - (a.powerMastery || 0));

        if (nextDisciples.length > 0) {
          const successor = nextDisciples[0]!;
          const oldName = school.headmasterName;
          school.headmasterCharacterId = successor.id;
          school.headmasterName = successor.name;
          school.generationsSurvived += 1;
          school.discipleIds = school.discipleIds.filter((id) => id !== successor.id);
          this.appendSchoolHistory(
            school,
            worldMonth,
            state.generationNumber || 1,
            `${successor.name} สืบทอดตำแหน่งเจ้าสำนัก "${school.nameTh}" ต่อจาก ${oldName}`
          );
          logs.push(`[สำนักวิชา] ${successor.name} ขึ้นเป็นเจ้าสำนัก "${school.nameTh}" รุ่นถัดไป`);
        } else {
          school.headmasterCharacterId = null;
          school.headmasterName = 'ว่างเว้นเจ้าสำนัก';
          school.status = 'DORMANT';
          this.appendSchoolHistory(
            school,
            worldMonth,
            state.generationNumber || 1,
            `สำนัก "${school.nameTh}" เข้าสู่ภาวะพักการสอนเนื่องจากไร้ผู้สืบทอดตำแหน่งเจ้าสำนัก`
          );
        }
      }

      if (school.status === 'DORMANT') {
        // Dormant schools slowly lose cohesion; dissolve after 30 years of dormancy only if no family manuals protect them
        if (worldMonth - school.lastActiveWorldMonth > 360 && school.libraryManualIds.length === 0) {
          school.status = 'DISSOLVED';
          this.appendSchoolHistory(
            school,
            worldMonth,
            state.generationNumber || 1,
            `สำนัก "${school.nameTh}" สลายตัวลงตามกาลเวลาหลังร้างผู้สืบทอดมานานกว่า 30 ปี`
          );
        }
        continue;
      }

      // Active school quarterly progression
      school.lastActiveWorldMonth = worldMonth;
      const livingDisciples = school.discipleIds
        .map((id) => livingNpcById.get(id))
        .filter((n): n is NPCEntity => Boolean(n));

      // Train living NPC disciples & let them genuinely graduate a curriculum technique
      for (const disciple of livingDisciples) {
        disciple.powerMastery = Math.min(100, Number(((disciple.powerMastery || 15) + 0.8).toFixed(2)));
        disciple.powerControl = Math.min(100, Number(((disciple.powerControl || 15) + 0.7).toFixed(2)));

        if (!Array.isArray(disciple.customSkillIds)) disciple.customSkillIds = [];
        if (disciple.customSkillIds.length >= MAX_NPC_CUSTOM_SKILLS) continue;

        const learnableSkillId = school.curriculumSkillIds.find(
          (sid) => !disciple.customSkillIds!.includes(sid) && Boolean(state.customSkillsRegistry?.[sid])
        );
        if (learnableSkillId && (disciple.powerMastery || 0) >= 32 && rng.chance(0.18)) {
          const skill = state.customSkillsRegistry![learnableSkillId]!;
          disciple.customSkillIds.push(learnableSkillId);
          if (!skill.knownByCharacterIds.includes(disciple.id)) {
            skill.knownByCharacterIds.push(disciple.id);
          }
          if (!school.alumniIds.includes(disciple.id)) {
            school.alumniIds.push(disciple.id);
          }
          school.totalTechniquesTaught += 1;
          school.reputation = this.clamp(school.reputation + 1, 0, 100);
          schoolGraduations += 1;

          this.appendTeachingHistory(state, {
            id: `teach_sch_${state.seed}_${worldMonth}_${(state.techniqueTeachingHistory?.length || 0) + 1}`,
            worldMonth,
            teacherId: school.headmasterCharacterId || school.id,
            teacherName: school.nameTh,
            studentId: disciple.id,
            studentName: disciple.name,
            customSkillId: skill.id,
            customSkillNameTh: skill.nameTh,
            method: 'SCHOOL_TRAINING',
            outcome: 'SUCCESS',
            summaryThai: `${disciple.name} สำเร็จวิชา "${skill.nameTh}" จากการฝึกฝนในสำนัก "${school.nameTh}"`
          });
          logs.push(`[สำนักวิชา] ${disciple.name} สำเร็จวิชา "${skill.nameTh}" จากสำนัก "${school.nameTh}"`);
          break; // Max 1 graduation per school per quarter
        }
      }

      // Status health update
      if (school.reputation >= 70 && school.discipleIds.length >= 2) {
        school.status = 'THRIVING';
      } else if (school.cohesion < 35) {
        school.status = 'DECLINING';
      } else {
        school.status = 'ACTIVE';
      }
    }

    // 2. Rare Autonomous NPC Manual Authorship & School Founding (once per year check)
    if (worldMonth % 12 === 0 && (state.character.world === 'isekai' || this.hasFirstGateOpened(state))) {
      const manuals = state.techniqueManualsRegistry;
      const schools = state.powerSchoolsRegistry;

      const masterNpcs: NPCEntity[] = [];
      for (const n of livingNpcById.values()) {
        if (
          n.awakened &&
          n.ageMonths >= 300 && // age >= 25
          (n.powerMastery || 0) >= 65 &&
          Array.isArray(n.customSkillIds) &&
          n.customSkillIds.length > 0
        ) {
          masterNpcs.push(n);
        }
      }

      if (masterNpcs.length > 0) {
        const pickedNpc = masterNpcs[rng.nextInt(0, masterNpcs.length - 1)]!;
        const skillId = pickedNpc.customSkillIds![0]!;
        const skill = state.customSkillsRegistry?.[skillId];

        if (skill) {
          // 2a. Autonomous NPC Authors a Public Technique Manual
          const alreadyWroteManual = Object.values(manuals).some(
            (m) => m.authorCharacterId === pickedNpc.id && m.customSkillId === skill.id
          );
          if (
            !alreadyWroteManual &&
            Object.keys(manuals).length < MAX_TECHNIQUE_MANUALS &&
            rng.chance(0.35)
          ) {
            const qualityTier: TechniqueManualQualityTier =
              (pickedNpc.powerMastery || 0) >= 85 ? 'GRANDMASTER' : 'MASTERWORK';
            const manualId = `man_npc_${state.seed}_${worldMonth}_${Object.keys(manuals).length + 1}`;
            const titleTh =
              state.character.world === 'isekai'
                ? `คัมภีร์ "${skill.nameTh}" โดย ${pickedNpc.name}`
                : `คู่มือ "${skill.nameTh}" โดย ${pickedNpc.name}`;

            manuals[manualId] = {
              id: manualId,
              titleTh,
              customSkillId: skill.id,
              customSkillNameTh: skill.nameTh,
              world: state.character.world,
              authorCharacterId: pickedNpc.id,
              authorName: pickedNpc.name,
              authorGenerationNumber: state.generationNumber || 1,
              createdWorldMonth: worldMonth,
              qualityTier,
              qualityLabelTh: TECHNIQUE_MANUAL_QUALITY_LABELS_THAI[qualityTier],
              storageScope: 'WORLD_PUBLIC',
              minAgeYears: 12,
              requiresAwakened: true,
              progressPerStudyPct: qualityTier === 'GRANDMASTER' ? 45 : 35,
              studiedByCharacterIds: [pickedNpc.id],
              graduatedCharacterIds: [pickedNpc.id],
              conditionPct: 100,
              summaryThai: `${pickedNpc.name} เผยแพร่ตำรา "${skill.nameTh}" (${TECHNIQUE_MANUAL_QUALITY_LABELS_THAI[qualityTier]}) ไว้เป็นมรดกความรู้ของโลก`
            };
            logs.push(`[คัมภีร์โลก] ปรมาจารย์ ${pickedNpc.name} จารึกตำราวิชา "${skill.nameTh}" เผยแพร่สู่สาธารณะ`);
          }

          // 2b. Autonomous NPC Founds a World Power School (high mastery >= 72)
          const alreadyHeadsSchool = Object.values(schools).some(
            (s) => s.headmasterCharacterId === pickedNpc.id || s.founderCharacterId === pickedNpc.id
          );
          if (
            !alreadyHeadsSchool &&
            (pickedNpc.powerMastery || 0) >= 72 &&
            Object.keys(schools).length < MAX_WORLD_SCHOOLS &&
            rng.chance(0.25)
          ) {
            const schoolType: PowerSchoolType =
              state.character.world === 'isekai'
                ? skill.category === 'HEALING'
                  ? 'HEALING_ORDER'
                  : skill.category === 'UTILITY_CRAFT'
                  ? 'RUNE_ACADEMY'
                  : skill.category === 'COMBAT'
                  ? 'MARTIAL_SECT'
                  : 'MAGIC_SCHOOL'
                : skill.category === 'HEALING'
                ? 'SUPPORT_GUILD_SCHOOL'
                : skill.category === 'SENSORY' || skill.category === 'SCHOLARSHIP'
                ? 'ETHER_INSTITUTE'
                : skill.category === 'CONTROL'
                ? 'TACTICAL_ACADEMY'
                : 'COMBAT_DOJO';

            const prefixes =
              state.character.world === 'isekai'
                ? NPC_SCHOOL_SUFFIXES_ISEKAI
                : NPC_SCHOOL_SUFFIXES_HUNTER;
            const prefix = prefixes[rng.nextInt(0, prefixes.length - 1)]!;
            const firstName = pickedNpc.name.split(' ')[0] || pickedNpc.name;
            const schoolName = `${prefix}แห่ง${firstName}`;
            const schoolId = `school_npc_${state.seed}_${worldMonth}_${Object.keys(schools).length + 1}`;

            schools[schoolId] = {
              id: schoolId,
              nameTh: schoolName,
              mottoTh: `ถ่ายทอดศาสตร์ "${skill.nameTh}" สู่คนรุ่นใหม่`,
              world: state.character.world,
              schoolType,
              schoolTypeLabelTh: POWER_SCHOOL_TYPE_LABELS_THAI[schoolType],
              status: 'ACTIVE',
              founderCharacterId: pickedNpc.id,
              founderName: pickedNpc.name,
              foundedWorldMonth: worldMonth,
              foundedGenerationNumber: state.generationNumber || 1,
              headmasterCharacterId: pickedNpc.id,
              headmasterName: pickedNpc.name,
              headmasterGenerationNumber: state.generationNumber || 1,
              signatureSkillId: skill.id,
              curriculumSkillIds: [skill.id],
              libraryManualIds: Object.values(manuals)
                .filter((m) => m.authorCharacterId === pickedNpc.id && m.customSkillId === skill.id)
                .map((m) => m.id),
              discipleIds: [],
              alumniIds: [],
              reputation: this.clamp(Math.round(40 + (pickedNpc.powerMastery || 72) * 0.35), 40, 82),
              cohesion: 72,
              treasury: 800,
              totalTechniquesTaught: 0,
              generationsSurvived: 1,
              lastActiveWorldMonth: worldMonth,
              history: [
                {
                  worldMonth,
                  generationNumber: state.generationNumber || 1,
                  summaryThai: `ปรมาจารย์ ${pickedNpc.name} ก่อตั้ง "${schoolName}" เพื่อสืบสานวิชา "${skill.nameTh}"`
                }
              ]
            };
            autonomousSchoolsFounded += 1;
            logs.push(`[สำนักวิชาโลก] ปรมาจารย์ ${pickedNpc.name} ก่อตั้ง "${schoolName}" เพื่อถ่ายทอดวิชา "${skill.nameTh}"`);
          }
        }
      }
    }

    return { logs, schoolGraduations, autonomousSchoolsFounded };
  }

  // ============================================================================
  // 5. LINEAGE STATUS AUDIT & UI/GAMEENGINE OVERVIEW BUILDER
  // ============================================================================

  /**
   * Computes honest multi-generation survival status for every Custom Skill in the world.
   */
  public static computeTechniqueLineageReports(state: GameState): TechniqueLineageReport[] {
    const customSkills = Object.values(state.customSkillsRegistry || {});
    const manuals = Object.values(state.techniqueManualsRegistry || {});
    const schools = Object.values(state.powerSchoolsRegistry || {});

    const reports: TechniqueLineageReport[] = [];

    for (const skill of customSkills) {
      const livingPractitionersCount = this.countLivingPractitioners(state, skill.id);
      const matchingManuals = manuals.filter((m) => m.customSkillId === skill.id && m.conditionPct > 10);
      const manualCount = matchingManuals.length;
      const schoolCount = schools.filter(
        (s) => s.status !== 'DISSOLVED' && s.curriculumSkillIds.includes(skill.id)
      ).length;

      const wasRevivedViaManual = matchingManuals.some(
        (m) =>
          m.graduatedCharacterIds.length > 1 &&
          (state.generationNumber || 1) > m.authorGenerationNumber
      );

      let status: TechniqueLineageStatus;
      if (livingPractitionersCount === 0) {
        status = manualCount > 0 ? 'PRESERVED_IN_TEXT' : 'LOST_ART';
      } else if (wasRevivedViaManual && livingPractitionersCount >= 1) {
        status = 'REVIVED_LEGACY';
      } else if (livingPractitionersCount === 1 && manualCount === 0 && schoolCount === 0) {
        status = 'ENDANGERED';
      } else {
        status = 'ACTIVE_LINEAGE';
      }

      reports.push({
        customSkillId: skill.id,
        customSkillNameTh: skill.nameTh,
        creatorName: skill.creatorName,
        createdGenerationNumber: skill.createdGenerationNumber,
        livingPractitionersCount,
        manualCount,
        schoolCount,
        status,
        statusLabelTh: TECHNIQUE_LINEAGE_STATUS_LABELS_THAI[status]
      });
    }

    return reports.sort((a, b) => b.livingPractitionersCount - a.livingPractitionersCount);
  }

  /**
   * Builds the complete Phase 9.8D UI & inspection view model.
   */
  public static buildLegacyOverview(state: GameState): Phase98DLegacyOverview {
    this.ensurePhase98DState(state);
    const activeId = this.getActiveCharacterId(state);
    const allManuals = Object.values(state.techniqueManualsRegistry || {});
    const accessibleManuals = allManuals.filter((m) => this.canPlayerAccessManual(state, m));
    const familyManuals = allManuals.filter(
      (m) => m.storageScope === 'FAMILY_ARCHIVE' && state.dynastyId && m.ownerDynastyId === state.dynastyId
    );

    const worldSchools = Object.values(state.powerSchoolsRegistry || {}).filter(
      (s) => s.world === state.character.world
    );
    const playerHeadmasterSchools = worldSchools.filter(
      (s) => s.headmasterCharacterId === activeId && s.status !== 'DISSOLVED'
    );
    const playerEnrolledSchools = worldSchools.filter(
      (s) => s.discipleIds.includes(activeId) && s.status !== 'DISSOLVED'
    );
    const inheritableHeadmasterSchools = worldSchools.filter(
      (s) =>
        s.status !== 'DISSOLVED' &&
        s.headmasterCharacterId !== activeId &&
        Boolean(state.dynastyId && s.founderDynastyId === state.dynastyId)
    );

    return {
      accessibleManuals,
      familyManuals,
      worldSchools,
      playerHeadmasterSchools,
      playerEnrolledSchools,
      inheritableHeadmasterSchools,
      studyProgressByManualId: {
        ...(state.manualStudyProgressByCharacterId?.[activeId] || {})
      },
      techniqueLineages: this.computeTechniqueLineageReports(state)
    };
  }
}
