import {
  DynastyHeirloomRecord,
  EquipmentItem,
  FamilyArchiveCategory,
  FamilyArchiveQualityTier,
  FamilyArchiveVolume,
  FamilyMentorshipLink,
  GameState,
  InheritedTalentProfile,
  MentorshipDiscipline,
  NPCEntity,
  Phase97DKnowledgeOverview,
  SkillDefinition,
} from '../types/game';
import { SeededRNG } from '../utils/rng';
import { TRAITS_DATA, getTraitById } from '../data/traits';
import { getSkillById } from '../data/skills';
import { TimeEngine } from './TimeEngine';
import { Phase87AwakeningAndSkillEngine } from './Phase87AwakeningAndSkillEngine';
import { Phase97BDynastyEngine } from './Phase97BDynastyEngine';

const NON_HERITABLE_TRAIT_IDS = new Set<string>([
  'trait_past_life_wisdom',
  'trait_ancient_sovereign_soul',
]);

export const ARCHIVE_CATEGORY_LABELS_THAI: Record<FamilyArchiveCategory, string> = {
  MARTIAL_MANUAL: 'ตำราฝึกยุทธ์และกายภาพ',
  SCHOLAR_TREATISE: 'คัมภีร์วิชาการและกลยุทธ์',
  CRAFT_BLUEPRINT: 'บันทึกวิชาชีพและการค้า',
  ARCANE_GRIMOIRE: 'คัมภีร์เวทมนตร์ประจำตระกูล',
  BLESSING_CHRONICLE: 'บันทึกเส้นทางพรศักดิ์สิทธิ์',
  HUNTER_INTEL_DOSSIER: 'แฟ้มข้อมูลเกตและจุดอ่อนมอนสเตอร์',
  ETHER_TRAINING_MANUAL: 'คู่มือควบคุมอีเธอร์และการต่อสู้เกต',
};

export const ARCHIVE_QUALITY_LABELS_THAI: Record<FamilyArchiveQualityTier, string> = {
  STANDARD: 'ฉบับมาตรฐานตระกูล',
  MASTERWORK: 'ฉบับปรมาจารย์',
  GRANDMASTER: 'ฉบับตำนานสืบทอด',
};

export const MENTORSHIP_DISCIPLINE_LABELS_THAI: Record<MentorshipDiscipline, string> = {
  SKILL_FOCUS: 'ถ่ายทอดทักษะเฉพาะทาง',
  PHYSICAL: 'ฝึกฝนร่างกายและวิชายุทธ์',
  STUDY: 'อบรมวิชาการและกลยุทธ์',
  ARCANE_ETHER: 'ชี้แนะพลังเวท / อีเธอร์',
  COMMERCE: 'ถ่ายทอดศิลปะการค้าและบริหาร',
  SURVIVAL: 'ฝึกทักษะเอาตัวรอดและประสาทสัมผัส',
};

/**
 * PHASE 9.7D — TALENT INHERITANCE, FAMILY KNOWLEDGE ARCHIVE,
 * MENTORSHIP & DYNASTY HEIRLOOMS ENGINE
 *
 * Design invariants:
 * - Zero runtime AI; 100% deterministic.
 * - Children are NEVER clones of parents (probabilistic inheritance + variance; adopted children never inherit biological genes).
 * - Strict Age < 12 and Pre-First-Gate safety on supernatural knowledge, skills, and mentorship.
 * - Strict single-holder heirloom ownership (zero item duplication across generations or siblings).
 * - Backward compatible with all Phase 1–9.7C saves without fabricating fake records.
 */
export class Phase97DKnowledgeEngine {
  private static clamp(val: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, val));
  }

  private static hashString(input: string): number {
    let h = 2166136261;
    for (let i = 0; i < input.length; i++) {
      h ^= input.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h >>> 0);
  }

  private static getActiveCharacterId(state: GameState): string {
    return (
      state.character.characterId ||
      state.activeCharacterId ||
      `char_founder_${state.seed}`
    );
  }

  private static resolveTraitId(rawTrait: string): string | null {
    if (!rawTrait) return null;
    const byId = getTraitById(rawTrait);
    if (byId) return byId.id;
    const byName = TRAITS_DATA.find((t) => t.name === rawTrait);
    return byName ? byName.id : null;
  }

  private static resolveTraitName(rawTrait: string): string {
    const byId = getTraitById(rawTrait);
    if (byId) return byId.name;
    return rawTrait;
  }

  private static getBaseItemPower(item: EquipmentItem, currentLineageBonus: number): number {
    return Math.max(0, (item.powerBonus || 0) - Math.max(0, currentLineageBonus));
  }

  /**
   * Backward-compatible, idempotent Phase 9.7D state initializer.
   * NEVER creates fake archives, fake heirlooms, or fake mentorships.
   */
  public static ensurePhase97DState(state: GameState): void {
    if (!state || !state.dynastyOverview) return;
    const dyn = state.dynastyOverview;
    if (!dyn.talentProfilesByCharacterId) {
      dyn.talentProfilesByCharacterId = {};
    }
    if (!Array.isArray(dyn.familyArchive)) {
      dyn.familyArchive = [];
    }
    if (!Array.isArray(dyn.mentorships)) {
      dyn.mentorships = [];
    }
    if (!Array.isArray(dyn.heirlooms)) {
      dyn.heirlooms = [];
    }
    if (!dyn.lastArchiveStudyMonthByCharacterId) {
      dyn.lastArchiveStudyMonthByCharacterId = {};
    }
  }

  // ============================================================================
  // 1. PROBABILISTIC TRAIT & TALENT INHERITANCE (NON-CLONE OFFSPRING)
  // ============================================================================

  /**
   * Computes a realistic, non-clone InheritedTalentProfile for a newly born (or adopted) child
   * and applies honest trait/potential outcomes to `childNpc`.
   */
  public static generateAndApplyChildTalentInheritance(
    state: GameState,
    childNpc: NPCEntity,
    spouse: NPCEntity | null,
    options: { isAdopted?: boolean; rng?: SeededRNG } = {}
  ): InheritedTalentProfile {
    this.ensurePhase97DState(state);
    const dyn = state.dynastyOverview!;
    const isAdopted = Boolean(options.isAdopted);
    const world = state.character.world;
    const rng =
      options.rng ||
      new SeededRNG(
        this.hashString(`${state.seed}_${childNpc.id}_${state.tick}_97d_genetics`)
      );

    const playerId = this.getActiveCharacterId(state);
    const playerStats = state.character.stats;
    const spouseStats = spouse?.stats;

    // 1. Aptitude biases (biological parents blend + strong personal variance; adopted is independent)
    const variance = () => Math.round((rng.next() * 2 - 1) * 16);
    let physicalBias: number;
    let arcaneBias: number;
    let intellectBias: number;
    let socialBias: number;

    if (isAdopted || !spouseStats) {
      physicalBias = this.clamp(45 + variance() + Math.round(rng.next() * 14), 20, 92);
      arcaneBias = this.clamp(42 + variance() + Math.round(rng.next() * 16), 18, 92);
      intellectBias = this.clamp(45 + variance() + Math.round(rng.next() * 14), 20, 92);
      socialBias = this.clamp(45 + variance() + Math.round(rng.next() * 14), 20, 92);
    } else {
      const pPhys = (playerStats.str + playerStats.agi + playerStats.vit) / 3;
      const sPhys = (spouseStats.power + spouseStats.vit) / 2;
      const pArc = world === 'isekai' ? playerStats.mana : (playerStats.sense + playerStats.mana) / 2;
      const sArc = spouse.awakened ? Math.max(55, spouseStats.power) : Math.max(25, spouseStats.int * 0.6);
      const pSoc = (playerStats.fame + playerStats.luck) / 2;
      const sSoc = ((spouseStats.fame ?? 10) + (spouseStats.wealth ?? 20)) / 2;

      physicalBias = this.clamp(Math.round(pPhys * 0.42 + sPhys * 0.38 + 14 + variance()), 20, 95);
      arcaneBias = this.clamp(Math.round(pArc * 0.42 + sArc * 0.38 + 12 + variance()), 18, 95);
      intellectBias = this.clamp(
        Math.round(playerStats.int * 0.42 + spouseStats.int * 0.38 + 14 + variance()),
        20,
        95
      );
      socialBias = this.clamp(Math.round(pSoc * 0.42 + sSoc * 0.38 + 14 + variance()), 20, 95);
    }

    // 2. Probabilistic Trait Inheritance (NEVER clones unique/legendary traits; NEVER copies biological traits onto adopted child)
    const inheritedTraitIds: string[] = [];
    const inheritedTraitNamesThai: string[] = [];

    if (!isAdopted) {
      const parentAIds = (state.character.traits || [])
        .map((t) => this.resolveTraitId(t))
        .filter((id): id is string => Boolean(id) && !NON_HERITABLE_TRAIT_IDS.has(id!));
      const parentBIds = (spouse?.traits || [])
        .map((t) => this.resolveTraitId(t))
        .filter((id): id is string => Boolean(id) && !NON_HERITABLE_TRAIT_IDS.has(id!));

      const tryInheritOne = (pool: string[], prob: number) => {
        for (const tid of pool) {
          if (inheritedTraitIds.includes(tid)) continue;
          const def = getTraitById(tid);
          if (!def || def.rarity === 'Legendary') continue;
          // Higher rarity has lower direct inheritance probability to prevent OP cloning
          const rarityMod =
            def.rarity === 'Epic' ? 0.25 : def.rarity === 'Rare' ? 0.38 : prob;
          if (rng.next() < rarityMod) {
            inheritedTraitIds.push(def.id);
            inheritedTraitNamesThai.push(def.name);
            break;
          }
        }
      };

      tryInheritOne(parentAIds, 0.52);
      tryInheritOne(parentBIds, 0.48);
    }

    // 3. Independent Innate / Mutated Trait (ensures every child has distinct individuality!)
    const eligiblePool = TRAITS_DATA.filter(
      (t) =>
        (t.world === 'common' || t.world === world) &&
        !NON_HERITABLE_TRAIT_IDS.has(t.id) &&
        t.rarity !== 'Legendary' &&
        !inheritedTraitIds.includes(t.id)
    );
    let mutatedOrInnateTraitId: string | undefined;
    let mutatedOrInnateTraitNameThai: string | undefined;

    if (eligiblePool.length > 0 && (inheritedTraitIds.length === 0 || rng.next() < 0.65)) {
      // Weight common/uncommon higher than rare/epic
      const weighted: typeof eligiblePool = [];
      for (const t of eligiblePool) {
        const w = t.rarity === 'Common' ? 5 : t.rarity === 'Uncommon' ? 3 : t.rarity === 'Rare' ? 2 : 1;
        for (let i = 0; i < w; i++) weighted.push(t);
      }
      const picked = weighted[Math.floor(rng.next() * weighted.length)] || eligiblePool[0];
      mutatedOrInnateTraitId = picked.id;
      mutatedOrInnateTraitNameThai = picked.name;
    }

    // 4. Hidden potential (bounded blend + regression toward mean + personal spark)
    const computedPotential = isAdopted
      ? this.clamp(Math.round(52 + rng.next() * 34), 45, 95)
      : this.clamp(
          Math.round(
            ((state.character.hiddenPotential || 68) * 0.45 +
              (spouse?.hiddenPotential || 65) * 0.35 +
              64 * 0.2) +
              (rng.next() * 20 - 10)
          ),
          45,
          98
        );

    // Determine dominant aptitude label
    const aptitudeRanking: Array<{ key: 'physical' | 'arcaneOrEther' | 'intellect' | 'social'; val: number; label: string }> = [
      { key: 'physical', val: physicalBias, label: 'กายภาพและทักษะการต่อสู้' },
      {
        key: 'arcaneOrEther',
        val: arcaneBias,
        label: world === 'isekai' ? 'ความไวต่อกระแสมานาและเวทมนตร์' : 'ความไวต่อคลื่นประสาทสัมผัสและพลังงาน',
      },
      { key: 'intellect', val: intellectBias, label: 'สติปัญญา การเรียนรู้ และกลยุทธ์' },
      { key: 'social', val: socialBias, label: 'มนุษยสัมพันธ์ การเจรจา และภาวะผู้นำ' },
    ];
    aptitudeRanking.sort((a, b) => b.val - a.val);
    const dominantAptitudeLabelThai = aptitudeRanking[0].label;

    // Strictly age-safe non-supernatural affinity hint (safe before age 12 & before First Gate!)
    const awakeningAffinityHintThai =
      world === 'isekai'
        ? arcaneBias >= 70
          ? 'มีแนวโน้มตอบสนองต่อกระแสมานาได้ดีเมื่อถึงวัยรับพร (รอผลพิธีอายุ 12 ปี)'
          : 'มีรากฐานสมดุลทางร่างกายและสติปัญญา (รอผลพิธีอายุ 12 ปี)'
        : state.world.firstGateOpened
        ? arcaneBias >= 70
          ? 'มีประสาทสัมผัสเฉียบคมและศักยภาพตอบสนองต่อการทดสอบเมื่ออายุ 12 ปี'
          : 'มีพื้นฐานร่างกายและความคิดรอบคอบเหมาะสมกับหลายสายอาชีพ'
        : 'มีพรสวรรค์พื้นฐานตามวัยในโลกปกติ (เติบโตตามสภาพแวดล้อมและการอบรม)';

    // Apply real traits & potential back onto childNpc (keeping 1-2 real trait IDs/names)
    const combinedTraitIds = [...inheritedTraitIds];
    if (mutatedOrInnateTraitId && combinedTraitIds.length < 2) {
      combinedTraitIds.push(mutatedOrInnateTraitId);
    }
    if (combinedTraitIds.length > 0) {
      childNpc.traits = combinedTraitIds;
    }
    childNpc.hiddenPotential = computedPotential;
    childNpc.stats.int = this.clamp(Math.round(10 + intellectBias * 0.16), 10, 32);
    childNpc.stats.vit = this.clamp(Math.round(14 + physicalBias * 0.16), 12, 34);

    const summaryThai = isAdopted
      ? `บุตรบุญธรรมผู้มีเอกลักษณ์เฉพาะตัว · ถนัดเด่นด้าน${dominantAptitudeLabelThai} (ศักยภาพแฝง ${computedPotential})`
      : inheritedTraitNamesThai.length > 0
      ? `สืบทอดแนวโน้ม "${inheritedTraitNamesThai.join(', ')}"${
          mutatedOrInnateTraitNameThai ? ` ผสานพรสวรรค์เฉพาะตัว "${mutatedOrInnateTraitNameThai}"` : ''
        } · ถนัดเด่นด้าน${dominantAptitudeLabelThai}`
      : `พัฒนาพรสวรรค์เฉพาะตัว "${mutatedOrInnateTraitNameThai || 'สมดุลรอบด้าน'}" แตกต่างจากรุ่นพ่อแม่ · ถนัดเด่นด้าน${dominantAptitudeLabelThai}`;

    const profile: InheritedTalentProfile = {
      characterId: childNpc.id,
      characterName: childNpc.name,
      birthWorldMonth: childNpc.birthWorldMonth ?? state.tick,
      isAdopted,
      biologicalParentIds: isAdopted ? [] : [playerId, ...(spouse ? [spouse.id] : [])],
      biologicalParentNames: isAdopted
        ? []
        : [state.character.name, ...(spouse ? [spouse.name] : [])],
      inheritedTraitIds,
      inheritedTraitNamesThai,
      mutatedOrInnateTraitId,
      mutatedOrInnateTraitNameThai,
      aptitudeBias: {
        physical: physicalBias,
        arcaneOrEther: arcaneBias,
        intellect: intellectBias,
        social: socialBias,
      },
      dominantAptitudeLabelThai,
      computedPotential,
      awakeningAffinityHintThai,
      summaryThai,
    };

    dyn.talentProfilesByCharacterId![childNpc.id] = profile;
    return profile;
  }

  /**
   * Applies subtle aptitude-based organic growth for young children (called monthly inside Phase6/LifeSim).
   */
  public static applyChildAptitudeNurture(state: GameState, child: NPCEntity): void {
    this.ensurePhase97DState(state);
    const profile = state.dynastyOverview?.talentProfilesByCharacterId?.[child.id];
    if (!profile || !child.alive) return;
    const childYears = TimeEngine.getAgeYears(child.ageMonths);
    if (childYears < 6 || childYears >= 18) return;

    // Gentle organic monthly drift aligned with child's own aptitude (never overpowered)
    if (state.tick % 4 === 0) {
      if (profile.aptitudeBias.intellect >= 65) {
        child.stats.int = this.clamp(Number((child.stats.int + 0.4).toFixed(1)), 5, 100);
      }
      if (profile.aptitudeBias.physical >= 65) {
        child.stats.power = this.clamp(Number((child.stats.power + 0.35).toFixed(1)), 5, 100);
        child.stats.vit = this.clamp(Number((child.stats.vit + 0.3).toFixed(1)), 5, 100);
      }
      if (profile.aptitudeBias.social >= 65) {
        child.stats.fame = this.clamp(Number(((child.stats.fame ?? 5) + 0.25).toFixed(1)), 0, 100);
      }
    }
  }

  // ============================================================================
  // 2. FAMILY KNOWLEDGE ARCHIVE (GRIMOIRES, TRAINING MANUALS & HUNTER INTEL)
  // ============================================================================

  public static recommendArchiveCategoryForSkill(
    world: 'isekai' | 'hunter',
    def: SkillDefinition
  ): FamilyArchiveCategory {
    const isSupernaturalSkill = Boolean(
      def.requiresAwakened ||
        def.world === 'isekai' ||
        def.world === 'hunter' ||
        def.skillType === 'ELEMENTAL' ||
        def.skillType === 'SUMMON' ||
        def.skillType === 'RESONANCE'
    );
    if (isSupernaturalSkill) {
      return world === 'isekai' ? 'ARCANE_GRIMOIRE' : 'ETHER_TRAINING_MANUAL';
    }
    if (def.skillType === 'CRAFT_UTILITY' || def.skillType === 'SOCIAL_COMMAND') {
      return 'CRAFT_BLUEPRINT';
    }
    if (def.skillType === 'SUPPORT' || def.skillType === 'HEALING' || def.skillType === 'DETECTION') {
      return 'SCHOLAR_TREATISE';
    }
    return 'MARTIAL_MANUAL';
  }

  private static resolveStatFocusForCategory(
    category: FamilyArchiveCategory,
    skillDef?: SkillDefinition
  ): FamilyArchiveVolume['statFocus'] {
    if (skillDef) {
      if (skillDef.skillType === 'ELEMENTAL' || skillDef.skillType === 'SUMMON' || skillDef.skillType === 'HEALING') {
        return 'mana';
      }
      if (skillDef.skillType === 'DETECTION' || skillDef.skillType === 'RANGED' || skillDef.skillType === 'ASSASSIN') {
        return 'sense';
      }
      if (skillDef.skillType === 'DEFENSE') return 'vit';
      if (skillDef.skillType === 'COMBAT' || skillDef.skillType === 'RESONANCE') return 'str';
      if (skillDef.skillType === 'SOCIAL_COMMAND' || skillDef.skillType === 'CRAFT_UTILITY') return 'int';
    }
    switch (category) {
      case 'ARCANE_GRIMOIRE':
      case 'BLESSING_CHRONICLE':
      case 'ETHER_TRAINING_MANUAL':
        return 'mana';
      case 'HUNTER_INTEL_DOSSIER':
        return 'sense';
      case 'MARTIAL_MANUAL':
        return 'str';
      case 'SCHOLAR_TREATISE':
      case 'CRAFT_BLUEPRINT':
      default:
        return 'int';
    }
  }

  /**
   * Authors a permanent Family Archive Volume (Grimoire / Training Manual / Hunter Intel Dossier)
   * strictly earned from the living player's real mastered skills or verified world experience.
   */
  public static authorArchiveVolume(
    state: GameState,
    params: {
      sourceSkillId?: string;
      category?: FamilyArchiveCategory;
      customTitleThai?: string;
    }
  ): { success: boolean; message: string; volume?: FamilyArchiveVolume } {
    this.ensurePhase97DState(state);
    const dyn = state.dynastyOverview!;
    const char = state.character;
    if (!char.alive) {
      return { success: false, message: 'ไม่สามารถบันทึกคลังความรู้หลังตัวละครเสียชีวิตได้' };
    }
    const ageYears = TimeEngine.getAgeYears(char.ageMonths);
    if (ageYears < 15) {
      return { success: false, message: 'ต้องมีอายุอย่างน้อย 15 ปีจึงจะรวบรวมตำราประจำตระกูลได้' };
    }

    const authorId = this.getActiveCharacterId(state);
    const world = char.world;
    let category: FamilyArchiveCategory;
    let sourceSkillDef: SkillDefinition | undefined;
    let qualityScore = 0;
    let archiveKey = '';
    let defaultTitle = '';
    let summaryThai = '';
    let requiresAwakened = false;
    let minAgeYears = 10;

    if (params.sourceSkillId) {
      const owned = (char.skills || []).find((s) => s.id === params.sourceSkillId);
      const def = getSkillById(params.sourceSkillId);
      if (!owned || !def) {
        return { success: false, message: 'คุณยังไม่ได้เรียนรู้ทักษะนี้ จึงไม่สามารถเขียนตำราได้' };
      }
      const mastery = typeof owned.mastery === 'number' ? owned.mastery : owned.level * 18;
      if (owned.level < 3 && mastery < 55) {
        return {
          success: false,
          message: `ต้องชำนาญทักษะ "${def.name}" ถึงระดับ Lv.3 หรือความเชี่ยวชาญ 55% ขึ้นไปก่อนบันทึกตำรา`,
        };
      }
      sourceSkillDef = def;
      category = params.category || this.recommendArchiveCategoryForSkill(world, def);
      qualityScore = Math.round(mastery * 0.75 + char.stats.int * 0.25);
      archiveKey = `${authorId}_skill_${def.id}`;
      requiresAwakened = Boolean(
        def.requiresAwakened ||
          category === 'ARCANE_GRIMOIRE' ||
          category === 'ETHER_TRAINING_MANUAL'
      );
      minAgeYears = requiresAwakened ? 12 : 8;
      defaultTitle =
        category === 'ARCANE_GRIMOIRE'
          ? `คัมภีร์เวท: ${def.name} (ฉบับ${char.name})`
          : category === 'ETHER_TRAINING_MANUAL'
          ? `คู่มืออีเธอร์: ${def.name} (ฉบับ${char.name})`
          : `ตำราฝึกฝน: ${def.name} (ฉบับ${char.name})`;
      summaryThai = `ถ่ายทอดเคล็ดวิชา "${def.name}" โดย ${char.name} (รุ่นที่ ${state.generationNumber || 1}) ความเชี่ยวชาญผู้เขียน ${mastery}%`;
    } else {
      category =
        params.category ||
        (world === 'hunter' ? 'HUNTER_INTEL_DOSSIER' : 'SCHOLAR_TREATISE');

      if (category === 'HUNTER_INTEL_DOSSIER') {
        if (world !== 'hunter') {
          return { success: false, message: 'แฟ้มข้อมูลเกตใช้ได้เฉพาะในโลก Hunter เท่านั้น' };
        }
        if (!state.world.firstGateOpened) {
          return { success: false, message: 'ยังไม่มีเกตปรากฏในโลก ไม่สามารถรวบรวมแฟ้มข้อมูลเกตได้' };
        }
        const clearedMissions = (state.missionHistory || []).filter(
          (m) =>
            m.outcomeCode === 'FLAWLESS_SUCCESS' ||
            m.outcomeCode === 'COSTLY_SUCCESS' ||
            m.outcomeCode === 'SUCCESS_WITH_INJURY' ||
            m.outcomeCode === 'PARTIAL_OBJECTIVE' ||
            m.outcomeCode === 'INTEL_ONLY_WITHDRAWAL'
        ).length;
        if (clearedMissions < 1 && char.stats.sense < 45 && char.stats.int < 45) {
          return {
            success: false,
            message: 'ต้องเคยพิชิตเกตอย่างน้อย 1 ครั้ง หรือมีประสาทสัมผัส/สติปัญญา 45+ เพื่อจัดทำแฟ้มข้อมูลเกต',
          };
        }
        qualityScore = Math.round(
          Math.min(100, clearedMissions * 14 + char.stats.sense * 0.5 + char.stats.int * 0.4)
        );
        minAgeYears = 12;
        requiresAwakened = false;
        defaultTitle = `แฟ้มวิเคราะห์เกตและมอนสเตอร์ โดย ${char.name}`;
        summaryThai = `บันทึกข้อมูลโครงสร้างเกต จุดอ่อนบอส และกลยุทธ์เอาตัวรอดจากประสบการณ์ภาคสนามของ ${char.name}`;
      } else if (category === 'BLESSING_CHRONICLE') {
        if (world !== 'isekai') {
          return { success: false, message: 'บันทึกพรศักดิ์สิทธิ์ใช้ได้เฉพาะในโลก Isekai เท่านั้น' };
        }
        if (!char.awakened || (char.stats.mana < 45 && char.stats.int < 45)) {
          return {
            success: false,
            message: 'ต้องตื่นรู้พรศักดิ์สิทธิ์และมีมานาหรือสติปัญญา 45+ เพื่อบันทึกคัมภีร์พรศักดิ์สิทธิ์',
          };
        }
        qualityScore = Math.round(char.stats.mana * 0.6 + char.stats.int * 0.4);
        minAgeYears = 12;
        requiresAwakened = true;
        defaultTitle = `บันทึกวิถีพรศักดิ์สิทธิ์: ${char.blessingOrPowerName || 'วิถีแห่งมานา'}`;
        summaryThai = `จารึกประสบการณ์การควบคุมวงจรมานาและพรศักดิ์สิทธิ์ของ ${char.name} เพื่อชี้นำลูกหลานรุ่นถัดไป`;
      } else {
        const keyStat =
          category === 'MARTIAL_MANUAL'
            ? Math.max(char.stats.str, char.stats.agi, char.stats.vit)
            : char.stats.int;
        if (keyStat < 45) {
          return {
            success: false,
            message: `ต้องมีค่าพลังหลักอย่างน้อย 45 (ปัจจุบัน ${Math.round(keyStat)}) เพื่อเขียน${ARCHIVE_CATEGORY_LABELS_THAI[category]}`,
          };
        }
        qualityScore = Math.round(keyStat * 0.8 + char.stats.sense * 0.2);
        minAgeYears = 10;
        requiresAwakened = false;
        defaultTitle = `${ARCHIVE_CATEGORY_LABELS_THAI[category]} แห่ง${dyn.dynastyName}`;
        summaryThai = `องค์ความรู้เชิงปฏิบัติที่ ${char.name} (รุ่นที่ ${state.generationNumber || 1}) รวบรวมไว้เป็นสมบัติทางปัญญาของตระกูล`;
      }
      archiveKey = `${authorId}_cat_${category}`;
    }

    // Prevent duplicate authorship by same character for same source
    if (dyn.familyArchive!.some((v) => v.archiveKey === archiveKey)) {
      return { success: false, message: 'คุณได้บันทึกตำราหัวข้อนี้ไว้ในคลังความรู้ตระกูลแล้ว' };
    }

    const qualityTier: FamilyArchiveQualityTier =
      qualityScore >= 82 ? 'GRANDMASTER' : qualityScore >= 65 ? 'MASTERWORK' : 'STANDARD';
    const authoringCost =
      qualityTier === 'GRANDMASTER' ? 400 : qualityTier === 'MASTERWORK' ? 300 : 200;

    if (char.stats.money < authoringCost) {
      return {
        success: false,
        message: `เงินไม่เพียงพอสำหรับจัดทำและเก็บรักษาตำรา (ต้องการ ${authoringCost.toLocaleString()} เหรียญ)`,
      };
    }

    char.stats.money = Math.max(0, Math.round(char.stats.money - authoringCost));
    char.stats.stress = this.clamp(char.stats.stress + 4, 0, 100);

    const masteryGainPerStudy =
      qualityTier === 'GRANDMASTER' ? 16 : qualityTier === 'MASTERWORK' ? 12 : 8;
    const passiveMonthlyMasteryBonus =
      qualityTier === 'GRANDMASTER' ? 4 : qualityTier === 'MASTERWORK' ? 3 : 2;

    const cleanTitle =
      params.customTitleThai && params.customTitleThai.trim().length >= 3
        ? params.customTitleThai.trim().slice(0, 64)
        : defaultTitle;

    const volume: FamilyArchiveVolume = {
      archiveId: `arch_${state.seed}_${state.tick}_${dyn.familyArchive!.length + 1}`,
      archiveKey,
      titleThai: cleanTitle,
      category,
      categoryLabelThai: ARCHIVE_CATEGORY_LABELS_THAI[category],
      worldScope:
        category === 'ARCANE_GRIMOIRE' || category === 'BLESSING_CHRONICLE'
          ? 'isekai'
          : category === 'HUNTER_INTEL_DOSSIER' || category === 'ETHER_TRAINING_MANUAL'
          ? 'hunter'
          : 'common',
      authorCharacterId: authorId,
      authorName: char.name,
      authorGeneration: state.generationNumber || 1,
      createdWorldMonth: state.tick,
      qualityTier,
      qualityLabelThai: ARCHIVE_QUALITY_LABELS_THAI[qualityTier],
      sourceSkillId: sourceSkillDef?.id,
      sourceSkillName: sourceSkillDef?.name,
      statFocus: this.resolveStatFocusForCategory(category, sourceSkillDef),
      masteryGainPerStudy,
      passiveMonthlyMasteryBonus,
      minAgeYears,
      requiresAwakened,
      studiedByCharacterIds: [authorId],
      totalStudyCount: 0,
      summaryThai,
    };

    dyn.familyArchive!.unshift(volume);
    if (dyn.reputation) {
      dyn.reputation.honor = this.clamp(dyn.reputation.honor + 2, 0, 100);
      dyn.reputation.overallScore = this.clamp(dyn.reputation.overallScore + 1, 0, 100);
    }
    Phase97BDynastyEngine.syncDynastyRegistry(state);

    return {
      success: true,
      message: `📚 บันทึก "${volume.titleThai}" (${volume.qualityLabelThai}) ลงคลังความรู้ประจำตระกูลเรียบร้อยแล้ว!`,
      volume,
    };
  }

  /**
   * Allows the current living character (including Gen 2+ descendants) to study a volume from the Family Archive.
   * Rate-limited to 1 active study session per world month per character to prevent infinite farming.
   */
  public static studyArchiveVolume(
    state: GameState,
    archiveId: string
  ): { success: boolean; message: string; learnedOrAdvancedSkill?: string; masteryGained?: number } {
    this.ensurePhase97DState(state);
    const dyn = state.dynastyOverview!;
    const char = state.character;
    if (!char.alive) {
      return { success: false, message: 'ไม่สามารถศึกษาตำราหลังเสียชีวิตได้' };
    }

    const vol = dyn.familyArchive!.find((v) => v.archiveId === archiveId);
    if (!vol) {
      return { success: false, message: 'ไม่พบตำราที่ต้องการในคลังความรู้ตระกูล' };
    }

    const activeId = this.getActiveCharacterId(state);
    if (dyn.lastArchiveStudyMonthByCharacterId![activeId] === state.tick) {
      return {
        success: false,
        message: 'เดือนนี้คุณได้ศึกษาตำราจากคลังความรู้ตระกูลไปแล้ว กรุณารอเดือนถัดไป',
      };
    }

    const ageYears = TimeEngine.getAgeYears(char.ageMonths);
    if (ageYears < vol.minAgeYears) {
      return {
        success: false,
        message: `ต้องมีอายุอย่างน้อย ${vol.minAgeYears} ปีจึงจะเข้าใจเนื้อหาของ "${vol.titleThai}" ได้`,
      };
    }

    if (vol.requiresAwakened && !char.awakened) {
      return {
        success: false,
        message: `ตำรา "${vol.titleThai}" ต้องเป็นผู้ตื่นพลัง/ได้รับพรศักดิ์สิทธิ์แล้วจึงจะฝึกฝนตามได้`,
      };
    }

    if (vol.sourceSkillId) {
      const def = getSkillById(vol.sourceSkillId);
      if (def) {
        const owned = (char.skills || []).find((s) => s.id === def.id);
        if (!owned) {
          const evalRes = Phase87AwakeningAndSkillEngine.evaluateSkillStatusForPlayer(state, def);
          if (evalRes.status === 'RESTRICTED' || evalRes.status === 'SEALED') {
            return {
              success: false,
              message: `ไม่สามารถฝึกทักษะ "${def.name}" จากตำราได้: ${evalRes.reasonThai}`,
            };
          }
        }
        const skillRes = Phase87AwakeningAndSkillEngine.grantOrAdvanceSkill(
          state,
          def.id,
          vol.masteryGainPerStudy,
          'SKILL_BOOK_SCROLL'
        );
        if (!skillRes.newlyLearned && !skillRes.leveledUp && skillRes.newMastery === 0) {
          return {
            success: false,
            message: `คุณสมบัติยังไม่ตรงเงื่อนไขสำหรับเรียนรู้ทักษะ "${def.name}"`,
          };
        }
        dyn.lastArchiveStudyMonthByCharacterId![activeId] = state.tick;
        vol.totalStudyCount += 1;
        if (!vol.studiedByCharacterIds.includes(activeId)) {
          vol.studiedByCharacterIds.push(activeId);
        }
        char.stats[vol.statFocus] = this.clamp(
          Number((char.stats[vol.statFocus] + 1).toFixed(1)),
          0,
          100
        );
        char.stats.int = this.clamp(Number((char.stats.int + 0.5).toFixed(1)), 0, 100);
        char.stats.stress = this.clamp(char.stats.stress + 2, 0, 100);

        const actionTxt = skillRes.newlyLearned
          ? `เรียนรู้ทักษะใหม่ "${def.name}" Lv.${skillRes.newLevel}`
          : `พัฒนาทักษะ "${def.name}" เป็น Lv.${skillRes.newLevel} (ความเชี่ยวชาญ ${skillRes.newMastery}%)`;
        return {
          success: true,
          message: `📖 ศึกษา "${vol.titleThai}" ของ ${vol.authorName} สำเร็จ — ${actionTxt}`,
          learnedOrAdvancedSkill: def.name,
          masteryGained: vol.masteryGainPerStudy,
        };
      }
    }

    // Non-skill knowledge treatise / Hunter Intel / Blessing Chronicle
    dyn.lastArchiveStudyMonthByCharacterId![activeId] = state.tick;
    vol.totalStudyCount += 1;
    if (!vol.studiedByCharacterIds.includes(activeId)) {
      vol.studiedByCharacterIds.push(activeId);
    }

    const statGain =
      vol.qualityTier === 'GRANDMASTER' ? 2.5 : vol.qualityTier === 'MASTERWORK' ? 2 : 1.5;
    char.stats[vol.statFocus] = this.clamp(
      Number((char.stats[vol.statFocus] + statGain).toFixed(1)),
      0,
      100
    );
    char.stats.int = this.clamp(Number((char.stats.int + 1).toFixed(1)), 0, 100);
    char.stats.stress = this.clamp(char.stats.stress + 2, 0, 100);

    return {
      success: true,
      message: `📖 ศึกษา "${vol.titleThai}" โดย ${vol.authorName} สำเร็จ — เพิ่มค่า ${vol.statFocus.toUpperCase()} +${statGain} และสติปัญญา +1`,
      masteryGained: Math.round(statGain * 4),
    };
  }

  /**
   * Returns passive monthly mastery bonus (+2..+4) if the Dynasty Archive holds a volume
   * matching `skillId` and the current player meets its age/awakening requirements.
   */
  public static getPassiveArchiveMasteryBonus(state: GameState, skillId: string): number {
    if (!state?.dynastyOverview?.familyArchive?.length) return 0;
    const ageYears = TimeEngine.getAgeYears(state.character.ageMonths);
    let best = 0;
    for (const vol of state.dynastyOverview.familyArchive) {
      if (vol.sourceSkillId !== skillId) continue;
      if (ageYears < vol.minAgeYears) continue;
      if (vol.requiresAwakened && !state.character.awakened) continue;
      if (vol.passiveMonthlyMasteryBonus > best) {
        best = vol.passiveMonthlyMasteryBonus;
      }
    }
    return best;
  }

  // ============================================================================
  // 3. FAMILY MENTORSHIP & APPRENTICESHIP SYSTEM
  // ============================================================================

  /**
   * Starts a personal family mentorship between the current living player (age >= 20)
   * and a living younger family member / descendant (age >= 6).
   */
  public static startMentorship(
    state: GameState,
    apprenticeNpcId: string,
    discipline: MentorshipDiscipline,
    targetSkillId?: string
  ): { success: boolean; message: string; mentorship?: FamilyMentorshipLink } {
    this.ensurePhase97DState(state);
    const dyn = state.dynastyOverview!;
    const char = state.character;
    if (!char.alive) {
      return { success: false, message: 'ไม่สามารถเริ่มการถ่ายทอดวิชาได้หลังตัวละครเสียชีวิต' };
    }
    const mentorAge = TimeEngine.getAgeYears(char.ageMonths);
    if (mentorAge < 20) {
      return { success: false, message: 'ต้องมีอายุอย่างน้อย 20 ปีจึงจะรับศิษย์ในตระกูลได้' };
    }

    const mentorId = this.getActiveCharacterId(state);
    const activeByMentor = dyn.mentorships!.filter(
      (m) => m.mentorCharacterId === mentorId && m.status === 'ACTIVE'
    );
    if (activeByMentor.length >= 2) {
      return { success: false, message: 'คุณสามารถดูแลศิษย์ในตระกูลพร้อมกันได้สูงสุด 2 คน' };
    }

    const apprentice = (state.npcs || []).find((n) => n.id === apprenticeNpcId && n.alive);
    if (!apprentice) {
      return { success: false, message: 'ไม่พบสมาชิกครอบครัวที่ยังมีชีวิตสำหรับรับเป็นศิษย์' };
    }

    const apprenticeAge = TimeEngine.getAgeYears(apprentice.ageMonths);
    if (apprenticeAge < 6) {
      return { success: false, message: 'ผู้รับการอบรมต้องมีอายุอย่างน้อย 6 ปีขึ้นไป' };
    }
    if (apprentice.ageMonths >= char.ageMonths) {
      return { success: false, message: 'ผู้รับการอบรมต้องมีอายุน้อยกว่าผู้สอน' };
    }

    // Must be a real family/dynasty member (child, descendant, younger sibling, or dynasty node)
    const isFamilyMember =
      apprentice.role === 'child' ||
      apprentice.role === 'sibling' ||
      Boolean(dyn.membersById?.[apprentice.id]) ||
      (apprentice.parentIds || []).includes(mentorId) ||
      (apprentice.parentIds || []).includes('player');
    if (!isFamilyMember) {
      return { success: false, message: 'ระบบถ่ายทอดวิชาตระกูลใช้ได้เฉพาะสมาชิกในครอบครัว/ลูกหลานเท่านั้น' };
    }

    if (
      activeByMentor.some((m) => m.apprenticeCharacterId === apprentice.id)
    ) {
      return { success: false, message: `คุณกำลังสอนวิชาให้ ${apprentice.name} อยู่แล้ว` };
    }

    // Strict Age < 12 & Pre-Gate safety for supernatural mentorship
    if (discipline === 'ARCANE_ETHER') {
      if (apprenticeAge < 12) {
        return {
          success: false,
          message: 'เด็กอายุต่ำกว่า 12 ปียังไม่สามารถฝึกพลังเวทหรืออีเธอร์ได้ กรุณาเลือกฝึกพื้นฐาน (ร่างกาย/วิชาการ/เอาตัวรอด)',
        };
      }
      if (char.world === 'hunter' && !state.world.firstGateOpened) {
        return { success: false, message: 'โลกยังไม่เข้าสู่ยุคเกต ไม่สามารถฝึกสายอีเธอร์ได้' };
      }
      if (!char.awakened) {
        return { success: false, message: 'ผู้สอนต้องตื่นพลังหรือได้รับพรศักดิ์สิทธิ์ก่อนจึงจะชี้แนะสายพลังได้' };
      }
    }

    let resolvedSkillId: string | undefined;
    let resolvedSkillName: string | undefined;

    if (discipline === 'SKILL_FOCUS') {
      if (!targetSkillId) {
        return { success: false, message: 'กรุณาเลือกทักษะที่ต้องการถ่ายทอด' };
      }
      const owned = (char.skills || []).find((s) => s.id === targetSkillId);
      const def = getSkillById(targetSkillId);
      if (!owned || !def) {
        return { success: false, message: 'คุณยังไม่ได้เรียนรู้ทักษะนี้' };
      }
      const mastery = typeof owned.mastery === 'number' ? owned.mastery : owned.level * 18;
      if (owned.level < 2 && mastery < 35) {
        return {
          success: false,
          message: `ต้องมีระดับทักษะ "${def.name}" อย่างน้อย Lv.2 หรือความเชี่ยวชาญ 35% จึงจะสอนผู้อื่นได้`,
        };
      }
      if (apprenticeAge < 12 && (def.requiresAwakened || def.world !== 'common')) {
        return {
          success: false,
          message: `ทักษะ "${def.name}" ยังไม่เหมาะกับเด็กอายุต่ำกว่า 12 ปี`,
        };
      }
      if (def.requiresAwakened && !apprentice.awakened) {
        return {
          success: false,
          message: `${apprentice.name} ยังไม่ได้ตื่นพลัง จึงไม่สามารถรับการถ่ายทอดทักษะ "${def.name}" ได้`,
        };
      }
      resolvedSkillId = def.id;
      resolvedSkillName = def.name;
    }

    const relationLabelThai =
      apprentice.role === 'child'
        ? 'บุตร'
        : apprentice.role === 'sibling'
        ? 'น้อง'
        : 'ลูกหลานในตระกูล';

    const mentorship: FamilyMentorshipLink = {
      mentorshipId: `ment_${state.seed}_${state.tick}_${dyn.mentorships!.length + 1}`,
      mentorCharacterId: mentorId,
      mentorName: char.name,
      apprenticeCharacterId: apprentice.id,
      apprenticeName: apprentice.name,
      relationLabelThai,
      discipline,
      disciplineLabelThai: resolvedSkillName
        ? `ถ่ายทอดทักษะ: ${resolvedSkillName}`
        : MENTORSHIP_DISCIPLINE_LABELS_THAI[discipline],
      targetSkillId: resolvedSkillId,
      targetSkillName: resolvedSkillName,
      startedWorldMonth: state.tick,
      lastTrainedWorldMonth: state.tick,
      monthsTrained: 0,
      totalMasteryImparted: 0,
      status: 'ACTIVE',
      legacyNoteThai: `${char.name} รับ ${apprentice.name} เป็นศิษย์ถ่ายทอดวิชาประจำตระกูล`,
    };

    dyn.mentorships!.unshift(mentorship);
    apprentice.mentorNpcId = mentorId;
    apprentice.respect = this.clamp((apprentice.respect || 50) + 6, 0, 100);
    apprentice.affection = this.clamp((apprentice.affection || 50) + 5, 0, 100);

    return {
      success: true,
      message: `🎓 เริ่มถ่ายทอดวิชา (${mentorship.disciplineLabelThai}) ให้แก่ ${apprentice.name} แล้ว!`,
      mentorship,
    };
  }

  public static endMentorship(
    state: GameState,
    mentorshipId: string
  ): { success: boolean; message: string } {
    this.ensurePhase97DState(state);
    const link = state.dynastyOverview!.mentorships!.find((m) => m.mentorshipId === mentorshipId);
    if (!link || link.status !== 'ACTIVE') {
      return { success: false, message: 'ไม่พบการฝึกสอนที่กำลังดำเนินอยู่' };
    }
    link.status = 'ENDED';
    link.legacyNoteThai = `ยุติการฝึกสอนหลังฝึกฝนร่วมกัน ${link.monthsTrained} เดือน`;
    return { success: true, message: `ยุติการฝึกสอนกับ ${link.apprenticeName} แล้ว` };
  }

  /**
   * Monthly deterministic mentorship tick (runs once per monthly tick inside LifeSimulationEngine).
   * Supports BOTH:
   * - Active player mentoring younger family NPCs (real NPC skill & stat growth preserved upon transfer!)
   * - Living elder NPC mentoring the current Gen 2+ player!
   */
  public static processMonthlyMentorships(state: GameState): string[] {
    this.ensurePhase97DState(state);
    const dyn = state.dynastyOverview!;
    const logs: string[] = [];
    const activeCharId = this.getActiveCharacterId(state);
    const npcById = new Map<string, NPCEntity>((state.npcs || []).map((n) => [n.id, n]));

    for (const link of dyn.mentorships!) {
      if (link.status !== 'ACTIVE') continue;

      const mentorIsPlayer = link.mentorCharacterId === activeCharId;
      const apprenticeIsPlayer = link.apprenticeCharacterId === activeCharId;

      const mentorAlive = mentorIsPlayer
        ? state.character.alive
        : Boolean(npcById.get(link.mentorCharacterId)?.alive);
      const apprenticeAlive = apprenticeIsPlayer
        ? state.character.alive
        : Boolean(npcById.get(link.apprenticeCharacterId)?.alive);

      if (!mentorAlive) {
        link.status = 'MENTOR_DECEASED';
        link.legacyNoteThai = `${link.mentorName} ล่วงลับไปแล้ว เหลือไว้เพียงคำสอนและรากฐานตลอด ${link.monthsTrained} เดือน`;
        continue;
      }
      if (!apprenticeAlive) {
        link.status = 'ENDED';
        link.legacyNoteThai = `${link.apprenticeName} ล่วงลับระหว่างการฝึกฝน`;
        continue;
      }

      if (link.lastTrainedWorldMonth === state.tick) continue;
      link.lastTrainedWorldMonth = state.tick;
      link.monthsTrained += 1;

      if (mentorIsPlayer) {
        const appNpc = npcById.get(link.apprenticeCharacterId)!;
        const appAge = TimeEngine.getAgeYears(appNpc.ageMonths);
        let masteryAdded = 0;

        if (link.discipline === 'SKILL_FOCUS' && link.targetSkillId) {
          const def = getSkillById(link.targetSkillId);
          const safeToTrain =
            def &&
            (appAge >= 12 || (!def.requiresAwakened && def.world === 'common')) &&
            (!def.requiresAwakened || appNpc.awakened);
          if (safeToTrain) {
            if (!Array.isArray(appNpc.learnedSkillIds)) appNpc.learnedSkillIds = [];
            if (!appNpc.skillMasteryMap) appNpc.skillMasteryMap = {};
            if (!appNpc.learnedSkillIds.includes(link.targetSkillId)) {
              appNpc.learnedSkillIds.push(link.targetSkillId);
              appNpc.skillMasteryMap[link.targetSkillId] = 15;
              masteryAdded = 15;
            } else {
              const cur = appNpc.skillMasteryMap[link.targetSkillId] || 15;
              const next = Math.min(98, cur + 5);
              masteryAdded = next - cur;
              appNpc.skillMasteryMap[link.targetSkillId] = next;
            }
            link.totalMasteryImparted += masteryAdded;
          }
        }

        // Grow apprentice NPC's real stats according to discipline
        if (link.discipline === 'PHYSICAL' || link.discipline === 'SKILL_FOCUS') {
          appNpc.stats.power = this.clamp(Number((appNpc.stats.power + 0.6).toFixed(1)), 5, 100);
          appNpc.stats.vit = this.clamp(Number((appNpc.stats.vit + 0.4).toFixed(1)), 5, 100);
        } else if (link.discipline === 'STUDY' || link.discipline === 'COMMERCE') {
          appNpc.stats.int = this.clamp(Number((appNpc.stats.int + 0.75).toFixed(1)), 5, 100);
          if (link.discipline === 'COMMERCE') {
            appNpc.stats.wealth = this.clamp(Number((appNpc.stats.wealth + 0.5).toFixed(1)), 5, 100);
          }
        } else if (link.discipline === 'ARCANE_ETHER' && appAge >= 12) {
          appNpc.stats.power = this.clamp(Number((appNpc.stats.power + 0.8).toFixed(1)), 5, 100);
          appNpc.stats.int = this.clamp(Number((appNpc.stats.int + 0.45).toFixed(1)), 5, 100);
        } else {
          appNpc.stats.vit = this.clamp(Number((appNpc.stats.vit + 0.5).toFixed(1)), 5, 100);
          appNpc.stats.int = this.clamp(Number((appNpc.stats.int + 0.4).toFixed(1)), 5, 100);
        }

        if (state.tick % 3 === 0) {
          appNpc.affection = this.clamp((appNpc.affection || 50) + 1, 0, 100);
          appNpc.respect = this.clamp((appNpc.respect || 50) + 1, 0, 100);
        }

        if (link.monthsTrained >= 36) {
          link.status = 'COMPLETED';
          link.legacyNoteThai = `สำเร็จหลักสูตร "${link.disciplineLabelThai}" จาก ${link.mentorName} ครบ 36 เดือน`;
          appNpc.lifeHistory = [
            ...(appNpc.lifeHistory || []),
            `สำเร็จการฝึกสอน "${link.disciplineLabelThai}" จาก ${link.mentorName}`,
          ];
          logs.push(`🎓 ${appNpc.name} สำเร็จการถ่ายทอดวิชา "${link.disciplineLabelThai}" จากคุณแล้ว!`);
        }
      } else if (apprenticeIsPlayer) {
        const mentorNpc = npcById.get(link.mentorCharacterId)!;
        const playerAge = TimeEngine.getAgeYears(state.character.ageMonths);

        if (link.discipline === 'SKILL_FOCUS' && link.targetSkillId) {
          const def = getSkillById(link.targetSkillId);
          const safeToTrain =
            def &&
            (playerAge >= 12 || (!def.requiresAwakened && def.world === 'common')) &&
            (!def.requiresAwakened || state.character.awakened);
          if (safeToTrain) {
            const res = Phase87AwakeningAndSkillEngine.grantOrAdvanceSkill(
              state,
              link.targetSkillId,
              5,
              'MENTOR_TEACHING'
            );
            if (res.newlyLearned || res.newMastery > 0) {
              link.totalMasteryImparted += 5;
            }
          }
        } else if (link.discipline === 'PHYSICAL') {
          state.character.stats.str = this.clamp(Number((state.character.stats.str + 0.5).toFixed(1)), 0, 100);
          state.character.stats.agi = this.clamp(Number((state.character.stats.agi + 0.4).toFixed(1)), 0, 100);
        } else if (link.discipline === 'STUDY' || link.discipline === 'COMMERCE') {
          state.character.stats.int = this.clamp(Number((state.character.stats.int + 0.6).toFixed(1)), 0, 100);
        } else if (link.discipline === 'ARCANE_ETHER' && playerAge >= 12) {
          state.character.stats.mana = this.clamp(Number((state.character.stats.mana + 0.6).toFixed(1)), 0, 100);
          state.character.stats.sense = this.clamp(Number((state.character.stats.sense + 0.4).toFixed(1)), 0, 100);
        } else {
          state.character.stats.sense = this.clamp(Number((state.character.stats.sense + 0.5).toFixed(1)), 0, 100);
          state.character.stats.vit = this.clamp(Number((state.character.stats.vit + 0.4).toFixed(1)), 0, 100);
        }

        if (state.tick % 3 === 0) {
          mentorNpc.affection = this.clamp((mentorNpc.affection || 50) + 1, 0, 100);
        }
        if (link.monthsTrained >= 36) {
          link.status = 'COMPLETED';
          link.legacyNoteThai = `คุณสำเร็จการฝึกสอน "${link.disciplineLabelThai}" จาก ${mentorNpc.name} ครบ 36 เดือน`;
          logs.push(`🎓 คุณสำเร็จการถ่ายทอดวิชา "${link.disciplineLabelThai}" จาก ${mentorNpc.name} แล้ว!`);
        }
      }
    }

    return logs;
  }

  // ============================================================================
  // 4. DYNASTY HEIRLOOMS WITH LINEAGE HISTORY (STRICT SINGLE-HOLDER OWNERSHIP)
  // ============================================================================

  /**
   * Consecrates an existing non-consumable EquipmentItem owned by the player
   * as an official Dynasty Heirloom with permanent provenance history.
   */
  public static consecrateHeirloom(
    state: GameState,
    itemId: string,
    customTitleThai?: string,
    inscriptionThai?: string
  ): { success: boolean; message: string; heirloom?: DynastyHeirloomRecord } {
    this.ensurePhase97DState(state);
    const dyn = state.dynastyOverview!;
    const char = state.character;
    if (!char.alive) {
      return { success: false, message: 'ไม่สามารถสถาปนาสมบัติประจำตระกูลหลังเสียชีวิตได้' };
    }

    const item = (char.equipment || []).find((e) => e.id === itemId);
    if (!item) {
      return { success: false, message: 'ไม่พบอุปกรณ์ชิ้นนี้ในคลังของคุณ' };
    }
    if (item.slot === 'consumable' || item.slot === 'material') {
      return { success: false, message: 'ไม่สามารถนำไอเทมใช้แล้วทิ้งหรือวัตถุดิบมาทำเป็นสมบัติประจำตระกูลได้' };
    }
    if (item.rank === 'NONE' && (item.value || 0) < 250) {
      return { success: false, message: 'อุปกรณ์ต้องมีระดับตั้งแต่ Rank E ขึ้นไปหรือมูลค่าอย่างน้อย 250 เหรียญ' };
    }
    if (dyn.heirlooms!.some((h) => h.itemId === item.id)) {
      return { success: false, message: 'อุปกรณ์ชิ้นนี้ถูกขึ้นทะเบียนเป็นสมบัติประจำตระกูลอยู่แล้ว' };
    }

    const consecrationCost = 200;
    if (char.stats.money < consecrationCost) {
      return {
        success: false,
        message: `ต้องการเงิน ${consecrationCost.toLocaleString()} เหรียญสำหรับพิธีจารึกสมบัติประจำตระกูล`,
      };
    }

    char.stats.money = Math.max(0, Math.round(char.stats.money - consecrationCost));
    const founderId = this.getActiveCharacterId(state);
    const title =
      customTitleThai && customTitleThai.trim().length >= 2
        ? customTitleThai.trim().slice(0, 56)
        : `${item.name} แห่ง${dyn.dynastyName}`;
    const inscription =
      inscriptionThai && inscriptionThai.trim().length > 0
        ? inscriptionThai.trim().slice(0, 100)
        : `จารึกโดย ${char.name} รุ่นที่ ${state.generationNumber || 1} — สืบทอดเกียรติยศแห่ง${dyn.dynastyName}`;

    const snapshot: EquipmentItem = structuredClone(item);
    snapshot.name = title;
    item.name = title;

    const heirloom: DynastyHeirloomRecord = {
      heirloomId: `hlm_${state.seed}_${state.tick}_${dyn.heirlooms!.length + 1}`,
      itemId: item.id,
      customTitleThai: title,
      inscriptionThai: inscription,
      itemSnapshot: snapshot,
      founderCharacterId: founderId,
      founderName: char.name,
      consecratedWorldMonth: state.tick,
      consecratedGeneration: state.generationNumber || 1,
      currentHolderId: 'player',
      currentHolderName: char.name,
      designatedRecipientNpcId: null,
      generationsPassed: 0,
      lineagePowerBonus: 0,
      prestigeValue: Math.max(10, Math.min(40, Math.round((item.value || 250) / 80))),
      provenanceLog: [
        {
          worldMonth: state.tick,
          generationNumber: state.generationNumber || 1,
          actorId: founderId,
          actorName: char.name,
          eventType: 'CONSECRATED',
          detailThai: `${char.name} สถาปนา "${title}" เป็นสมบัติประจำตระกูล (${inscription})`,
        },
      ],
    };

    dyn.heirlooms!.unshift(heirloom);
    if (dyn.reputation) {
      dyn.reputation.wealthPrestige = this.clamp(dyn.reputation.wealthPrestige + 3, 0, 100);
      dyn.reputation.honor = this.clamp(dyn.reputation.honor + 2, 0, 100);
    }

    return {
      success: true,
      message: `👑 สถาปนา "${title}" เป็นสมบัติประจำตระกูลเรียบร้อยแล้ว!`,
      heirloom,
    };
  }

  /**
   * Designates a specific living recipient NPC for an heirloom upon the current holder's death.
   */
  public static designateHeirloomRecipient(
    state: GameState,
    heirloomId: string,
    recipientNpcId: string | null
  ): { success: boolean; message: string } {
    this.ensurePhase97DState(state);
    const heirloom = state.dynastyOverview!.heirlooms!.find((h) => h.heirloomId === heirloomId);
    if (!heirloom || heirloom.currentHolderId !== 'player') {
      return { success: false, message: 'คุณไม่ได้เป็นผู้ถือครองสมบัติประจำตระกูลชิ้นนี้' };
    }
    if (!recipientNpcId) {
      heirloom.designatedRecipientNpcId = null;
      return { success: true, message: `ยกเลิกการระบุผู้รับเฉพาะเจาะจงสำหรับ "${heirloom.customTitleThai}"` };
    }
    const npc = (state.npcs || []).find((n) => n.id === recipientNpcId && n.alive);
    if (!npc) {
      return { success: false, message: 'ไม่พบผู้รับที่ยังมีชีวิตอยู่' };
    }
    heirloom.designatedRecipientNpcId = npc.id;
    return {
      success: true,
      message: `กำหนดให้ ${npc.name} เป็นผู้รับสืบทอด "${heirloom.customTitleThai}"`,
    };
  }

  /**
   * Bestows a player-held heirloom directly to a living family member NOW (strict single-holder:
   * removes it from player's equipment so zero duplication can occur).
   */
  public static bestowHeirloom(
    state: GameState,
    heirloomId: string,
    recipientNpcId: string
  ): { success: boolean; message: string } {
    this.ensurePhase97DState(state);
    const char = state.character;
    if (!char.alive) {
      return { success: false, message: 'ไม่สามารถมอบสมบัติประจำตระกูลหลังเสียชีวิตได้' };
    }

    const heirloom = state.dynastyOverview!.heirlooms!.find((h) => h.heirloomId === heirloomId);
    if (!heirloom || heirloom.currentHolderId !== 'player') {
      return { success: false, message: 'คุณไม่ได้เป็นผู้ถือครองสมบัติประจำตระกูลชิ้นนี้' };
    }

    const npc = (state.npcs || []).find((n) => n.id === recipientNpcId && n.alive);
    if (!npc) {
      return { success: false, message: 'ไม่พบผู้รับที่ยังมีชีวิตอยู่' };
    }
    if (TimeEngine.getAgeYears(npc.ageMonths) < 12) {
      return { success: false, message: 'ผู้รับสมบัติประจำตระกูลต้องมีอายุอย่างน้อย 12 ปีขึ้นไป' };
    }

    // Remove from player's equipment (strict zero duplication)
    const idx = (char.equipment || []).findIndex((e) => e.id === heirloom.itemId);
    if (idx >= 0) {
      heirloom.itemSnapshot = structuredClone(char.equipment[idx]);
      heirloom.itemSnapshot.equipped = false;
      char.equipment.splice(idx, 1);
    }

    const oldBonus = heirloom.lineagePowerBonus;
    const basePower = this.getBaseItemPower(heirloom.itemSnapshot, oldBonus);
    heirloom.generationsPassed += 1;
    heirloom.lineagePowerBonus = Math.min(10, heirloom.generationsPassed * 2);
    heirloom.itemSnapshot.powerBonus = basePower + heirloom.lineagePowerBonus;
    heirloom.prestigeValue = Math.min(100, heirloom.prestigeValue + 6);
    heirloom.currentHolderId = npc.id;
    heirloom.currentHolderName = npc.name;
    heirloom.designatedRecipientNpcId = null;
    heirloom.provenanceLog.push({
      worldMonth: state.tick,
      generationNumber: state.generationNumber || 1,
      actorId: npc.id,
      actorName: npc.name,
      eventType: 'BESTOWED',
      detailThai: `${char.name} มอบ "${heirloom.customTitleThai}" ให้ ${npc.name} ดูแลสืบทอด (พลังสายเลือด +${heirloom.lineagePowerBonus})`,
    });

    npc.affection = this.clamp((npc.affection || 50) + 12, 0, 100);
    npc.respect = this.clamp((npc.respect || 50) + 10, 0, 100);
    npc.stats.power = this.clamp(npc.stats.power + 2, 0, 100);

    return {
      success: true,
      message: `🎁 มอบสมบัติประจำตระกูล "${heirloom.customTitleThai}" ให้แก่ ${npc.name} เรียบร้อยแล้ว!`,
    };
  }

  /**
   * Idempotently resolves inheritance of player-held Heirlooms when the active character dies.
   * Called once from Phase97GenerationalEngine.resolveDeathOnce.
   */
  public static resolveHeirloomsOnDeath(
    state: GameState,
    fallbackPrimaryHeirNpcId: string | null
  ): void {
    this.ensurePhase97DState(state);
    const dyn = state.dynastyOverview!;
    const npcById = new Map<string, NPCEntity>((state.npcs || []).map((n) => [n.id, n]));
    const deceasedName = state.character.name;
    const gen = state.generationNumber || 1;

    for (const heirloom of dyn.heirlooms!) {
      if (heirloom.currentHolderId !== 'player') continue;

      // Sync latest snapshot before removing from deceased player
      const eqIdx = (state.character.equipment || []).findIndex((e) => e.id === heirloom.itemId);
      if (eqIdx >= 0) {
        heirloom.itemSnapshot = structuredClone(state.character.equipment[eqIdx]);
        heirloom.itemSnapshot.equipped = false;
        state.character.equipment.splice(eqIdx, 1);
      }

      const designatedNpc = heirloom.designatedRecipientNpcId
        ? npcById.get(heirloom.designatedRecipientNpcId)
        : undefined;
      const fallbackNpc = fallbackPrimaryHeirNpcId
        ? npcById.get(fallbackPrimaryHeirNpcId)
        : undefined;
      const recipient =
        designatedNpc && designatedNpc.alive
          ? designatedNpc
          : fallbackNpc && fallbackNpc.alive
          ? fallbackNpc
          : undefined;

      const oldBonus = heirloom.lineagePowerBonus;
      const basePower = this.getBaseItemPower(heirloom.itemSnapshot, oldBonus);

      if (recipient) {
        heirloom.generationsPassed += 1;
        heirloom.lineagePowerBonus = Math.min(10, heirloom.generationsPassed * 2);
        heirloom.itemSnapshot.powerBonus = basePower + heirloom.lineagePowerBonus;
        heirloom.prestigeValue = Math.min(100, heirloom.prestigeValue + 8);
        heirloom.currentHolderId = recipient.id;
        heirloom.currentHolderName = recipient.name;
        heirloom.designatedRecipientNpcId = null;
        heirloom.provenanceLog.push({
          worldMonth: state.tick,
          generationNumber: gen,
          actorId: recipient.id,
          actorName: recipient.name,
          eventType: 'INHERITED',
          detailThai: `${recipient.name} สืบทอด "${heirloom.customTitleThai}" ต่อจาก ${deceasedName} (สืบทอดรุ่นที่ ${heirloom.generationsPassed + 1} · โบนัสสายเลือด +${heirloom.lineagePowerBonus})`,
        });
      } else {
        heirloom.currentHolderId = 'DYNASTY_VAULT';
        heirloom.currentHolderName = `คลังสมบัติ${dyn.dynastyName}`;
        heirloom.designatedRecipientNpcId = null;
        heirloom.provenanceLog.push({
          worldMonth: state.tick,
          generationNumber: gen,
          actorId: 'DYNASTY_VAULT',
          actorName: `คลังสมบัติ${dyn.dynastyName}`,
          eventType: 'ARCHIVED_IN_VAULT',
          detailThai: `เก็บรักษา "${heirloom.customTitleThai}" ไว้ในคลังสมบัติตระกูลหลัง ${deceasedName} ถึงแก่อสัญกรรม`,
        });
      }
    }
  }

  /**
   * Rebinds Heirlooms & Mentorships cleanly when control transfers to `successorId`.
   * Guarantees ZERO duplication: ONLY heirlooms whose holder is `successorId` (or DYNASTY_VAULT claimed by successor)
   * enter `state.character.equipment`. Heirlooms held by other siblings remain with them!
   */
  public static rebindPhase97DOnTransfer(
    state: GameState,
    oldCharId: string,
    successorId: string,
    successorName: string
  ): { inheritedHeirloomNames: string[] } {
    this.ensurePhase97DState(state);
    const dyn = state.dynastyOverview!;
    const inheritedHeirloomNames: string[] = [];

    // 1. Rebind Heirlooms owned by successorId (or unclaimed in DYNASTY_VAULT)
    for (const heirloom of dyn.heirlooms!) {
      if (
        heirloom.currentHolderId === successorId ||
        heirloom.currentHolderId === 'DYNASTY_VAULT'
      ) {
        const wasVault = heirloom.currentHolderId === 'DYNASTY_VAULT';
        heirloom.currentHolderId = 'player';
        heirloom.currentHolderName = successorName;
        if (wasVault) {
          const oldBonus = heirloom.lineagePowerBonus;
          const basePower = this.getBaseItemPower(heirloom.itemSnapshot, oldBonus);
          heirloom.generationsPassed += 1;
          heirloom.lineagePowerBonus = Math.min(10, heirloom.generationsPassed * 2);
          heirloom.itemSnapshot.powerBonus = basePower + heirloom.lineagePowerBonus;
          heirloom.provenanceLog.push({
            worldMonth: state.tick,
            generationNumber: state.generationNumber || 2,
            actorId: successorId,
            actorName: successorName,
            eventType: 'INHERITED',
            detailThai: `${successorName} รับ "${heirloom.customTitleThai}" ออกจากคลังสมบัติตระกูลเพื่อสืบทอดต่อ`,
          });
        }
        if (!Array.isArray(state.character.equipment)) {
          state.character.equipment = [];
        }
        const alreadyPresent = state.character.equipment.some((e) => e.id === heirloom.itemId);
        if (!alreadyPresent) {
          const copy = structuredClone(heirloom.itemSnapshot);
          copy.equipped = false;
          state.character.equipment.push(copy);
        }
        inheritedHeirloomNames.push(heirloom.customTitleThai);
      }
    }

    // 2. Transition any active mentorships where deceased predecessor was the mentor
    for (const link of dyn.mentorships!) {
      if (link.mentorCharacterId === oldCharId && link.status === 'ACTIVE') {
        link.status = 'MENTOR_DECEASED';
        link.legacyNoteThai = `${link.mentorName} ล่วงลับไปแล้ว หลังถ่ายทอดวิชาให้ ${link.apprenticeName} นาน ${link.monthsTrained} เดือน`;
      }
    }

    return { inheritedHeirloomNames };
  }

  // ============================================================================
  // 5. UI VIEW MODEL BUILDER
  // ============================================================================

  public static buildKnowledgeOverview(state: GameState): Phase97DKnowledgeOverview {
    this.ensurePhase97DState(state);
    const dyn = state.dynastyOverview!;
    const activeId = this.getActiveCharacterId(state);
    const char = state.character;

    const currentTalentProfile = dyn.talentProfilesByCharacterId![activeId] || null;
    const childTalentProfiles = Object.values(dyn.talentProfilesByCharacterId!).filter(
      (p) => p.characterId !== activeId
    );

    const canStudyThisMonth =
      char.alive && dyn.lastArchiveStudyMonthByCharacterId![activeId] !== state.tick;

    const activeMentorshipsAsMentor = dyn.mentorships!.filter(
      (m) => m.mentorCharacterId === activeId && m.status === 'ACTIVE'
    );
    const activeMentorshipsAsApprentice = dyn.mentorships!.filter(
      (m) => m.apprenticeCharacterId === activeId && m.status === 'ACTIVE'
    );
    const completedMentorships = dyn.mentorships!.filter((m) => m.status !== 'ACTIVE');

    const eligibleSkillsToAuthor = (char.skills || [])
      .map((s) => {
        const def = getSkillById(s.id);
        if (!def) return null;
        const mastery = typeof s.mastery === 'number' ? s.mastery : s.level * 18;
        if (s.level < 3 && mastery < 55) return null;
        const archiveKey = `${activeId}_skill_${def.id}`;
        return {
          skillId: def.id,
          skillName: def.name,
          level: s.level,
          mastery,
          recommendedCategory: this.recommendArchiveCategoryForSkill(char.world, def),
          alreadyAuthoredByPlayer: dyn.familyArchive!.some((v) => v.archiveKey === archiveKey),
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    const eligibleApprentices = (state.npcs || [])
      .filter((n) => {
        if (!n.alive) return false;
        const age = TimeEngine.getAgeYears(n.ageMonths);
        if (age < 6 || n.ageMonths >= char.ageMonths) return false;
        return (
          n.role === 'child' ||
          n.role === 'sibling' ||
          Boolean(dyn.membersById?.[n.id]) ||
          (n.parentIds || []).includes(activeId) ||
          (n.parentIds || []).includes('player')
        );
      })
      .map((n) => ({
        npcId: n.id,
        name: n.name,
        ageYears: TimeEngine.getAgeYears(n.ageMonths),
        relationLabelThai:
          n.role === 'child' ? 'บุตร' : n.role === 'sibling' ? 'น้อง' : 'ลูกหลานตระกูล',
        alreadyMentoredByPlayer: activeMentorshipsAsMentor.some(
          (m) => m.apprenticeCharacterId === n.id
        ),
      }));

    const consecratedIds = new Set(dyn.heirlooms!.map((h) => h.itemId));
    const eligibleItemsToConsecrate = (char.equipment || []).filter(
      (e) =>
        e.slot !== 'consumable' &&
        e.slot !== 'material' &&
        !consecratedIds.has(e.id) &&
        (e.rank !== 'NONE' || (e.value || 0) >= 250)
    );

    return {
      currentTalentProfile,
      childTalentProfiles,
      archiveVolumes: dyn.familyArchive!,
      canStudyThisMonth,
      activeMentorshipsAsMentor,
      activeMentorshipsAsApprentice,
      completedMentorships,
      heirlooms: dyn.heirlooms!,
      eligibleSkillsToAuthor,
      eligibleApprentices,
      eligibleItemsToConsecrate,
    };
  }
}
