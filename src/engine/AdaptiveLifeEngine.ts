import {
  ActiveEventInstance,
  BehaviorTendencyKey,
  EventChoiceDefinition,
  GameEventDefinition,
  GameState,
  LifePathArchetype,
  LifePathMemoryState,
  MonthlyFocusType,
  PowerHistoryEntry,
  PowerStatusCode,
  PowerStatusViewModel,
  PowerTierLevel,
  RankTier,
} from '../types/game';
import { getSkillById } from '../data/skills';
import {
  TALENT_DOMAIN_LABELS_THAI,
  TALENT_GRADE_LABELS_THAI,
} from './CharacterEngine';
import { RPGProgressionEngine } from './RPGProgressionEngine';
import { Phase87AwakeningAndSkillEngine } from './Phase87AwakeningAndSkillEngine';
import { Phase91EventIntelligenceEngine } from './Phase91EventIntelligenceEngine';

export const LIFE_PATH_LABELS_THAI: Record<LifePathArchetype, string> = {
  WARRIOR_PATH: 'วิถีนักรบและศาสตราวุธ (Warrior Path)',
  MAGIC_PATH: 'วิถีจอมเวทและศาสตร์มนตรา (Magic Path)',
  HUNTER_PATH: 'วิถีฮันเตอร์ผู้พิชิตเกต (Hunter Path)',
  SCHOLAR_PATH: 'วิถีนักปราชญ์และนักวิจัย (Scholar Path)',
  MERCHANT_PATH: 'วิถีพ่อค้าและผู้ประกอบการ (Merchant Path)',
  LEADERSHIP_PATH: 'วิถีผู้นำและผู้บริหารองค์กร (Leadership Path)',
  FAMILY_PATH: 'วิถีครอบครัวและสายสัมพันธ์ (Family Path)',
  EXPLORER_PATH: 'วิถีนักสำรวจและผู้พเนจร (Explorer Path)',
  SUPPORT_PATH: 'วิถีผู้สนับสนุนและผู้เยียวยา (Support Path)',
  PEACEFUL_PATH: 'วิถีชีวิตสงบและสามัญชน (Peaceful Path)',
};

export const BEHAVIOR_TENDENCY_LABELS_THAI: Record<BehaviorTendencyKey, string> = {
  BRAVERY: 'ความกล้าหาญเผชิญหน้า (Bravery)',
  CAUTION: 'ความรอบคอบระมัดระวัง (Caution)',
  COMPASSION: 'ความเมตตาและเห็นอกเห็นใจ (Compassion)',
  AMBITION: 'ความทะเยอทะยานมุ่งมั่น (Ambition)',
  LOYALTY: 'ความซื่อสัตย์และภักดี (Loyalty)',
  INDEPENDENCE: 'ความเป็นอิสระพึ่งตนเอง (Independence)',
  RESPONSIBILITY: 'ความรับผิดชอบต่อหน้าที่ (Responsibility)',
  CURIOSITY: 'ความใฝ่รู้และชอบค้นคว้า (Curiosity)',
  BUSINESS_MIND: 'หัวการค้าและการบริหารทรัพยากร (Business Mind)',
  FAMILY_ORIENTATION: 'ความผูกพันและให้ความสำคัญกับครอบครัว (Family Orientation)',
};

export const POWER_STATUS_LABELS_THAI: Record<PowerStatusCode, string> = {
  UNAWAKENED: 'ยังไม่ตื่นพลัง',
  NO_ACTIVE_POWER: 'ไม่มีพลังพิเศษที่ใช้งานได้',
  AWAKENED: 'ตื่นพลังแล้ว',
  POWER_AVAILABLE: 'มีพลังเวท / พรที่ใช้งานได้',
  POWER_DORMANT: 'มีพลังแฝงที่ยังไม่ตื่นเต็มที่',
  POWER_SEALED: 'พลังถูกผนึกชั่วคราว',
  POWER_LOST: 'สูญเสียพลัง',
  UNKNOWN: 'ยังไม่ทราบ / ยังไม่ปลดล็อก',
};

export const POWER_TIER_LABELS_THAI: Record<PowerTierLevel, string> = {
  NO_POWER: 'ไร้พลังเหนือธรรมชาติ (No Supernatural Power)',
  LOW_POWER: 'พลังระดับเริ่มต้น (Low Power Tier)',
  MEDIUM_POWER: 'พลังระดับกลาง (Medium Power Tier)',
  HIGH_POWER: 'พลังระดับสูง (High Power Tier)',
  LEGENDARY_POWER: 'พลังระดับตำนาน (Legendary Power Tier)',
};

export class AdaptiveLifeEngine {
  /**
   * Ensures Phase 8.5 LifePathMemoryState exists and is synchronized with character state
   */
  public static ensurePhase85State(state: GameState): LifePathMemoryState {
    if (!state.lifePathMemory) {
      const defaultFocusMonths: Record<MonthlyFocusType, number> = {
        physical: 0,
        study: 0,
        power: 0,
        work: 0,
        social: 0,
        adventure: 0,
        rest: 0,
      };

      const defaultTendencies: Record<BehaviorTendencyKey, number> = {
        BRAVERY: 10,
        CAUTION: 10,
        COMPASSION: 10,
        AMBITION: 10,
        LOYALTY: 10,
        INDEPENDENCE: 10,
        RESPONSIBILITY: 10,
        CURIOSITY: 10,
        BUSINESS_MIND: 10,
        FAMILY_ORIENTATION: 10,
      };

      // Seed initial tendencies from character traits
      const traits = state.character.traits || [];
      if (traits.includes('brave') || traits.includes('reckless')) defaultTendencies.BRAVERY += 15;
      if (traits.includes('cautious') || traits.includes('calm')) defaultTendencies.CAUTION += 15;
      if (traits.includes('kind') || traits.includes('loyal')) {
        defaultTendencies.COMPASSION += 12;
        defaultTendencies.LOYALTY += 12;
      }
      if (traits.includes('ambitious') || traits.includes('greedy')) {
        defaultTendencies.AMBITION += 15;
        defaultTendencies.BUSINESS_MIND += 10;
      }
      if (traits.includes('genius') || traits.includes('curious')) defaultTendencies.CURIOSITY += 15;
      if (traits.includes('disciplined')) defaultTendencies.RESPONSIBILITY += 15;
      if (traits.includes('loner')) defaultTendencies.INDEPENDENCE += 15;

      state.lifePathMemory = {
        focusMonths: defaultFocusMonths,
        recentFocusWindow: [],
        dominantPaths: ['PEACEFUL_PATH'],
        recentDirection: 'PEACEFUL_PATH',
        lifetimeExperienceSummary: [],
        behaviorTendencies: defaultTendencies,
        meaningfulActionsCount: 0,
        powerHistory: [],
        activityStreaks: {
          currentFocus: state.currentFocus || 'rest',
          consecutiveMonths: 0,
        },
      };

      // Reconstruct baseline power history if character already has awakened or rank
      if (state.character.awakened) {
        state.lifePathMemory.powerHistory.push({
          id: `ph_init_${state.tick}`,
          tick: state.tick,
          ageYears: Math.floor(state.character.ageMonths / 12),
          ageMonths: state.character.ageMonths,
          title: state.character.world === 'isekai' ? 'ค้นพบพลังเวทและพรประจำตัว' : 'ตื่นพลังฮันเตอร์',
          detail: `ครอบครองพลัง: ${state.character.blessingOrPowerName || 'พลังแฝง'}`,
          newStatus: state.character.world === 'isekai' ? 'POWER_AVAILABLE' : 'AWAKENED',
        });
      }
    }

    this.recomputeLifePathArchetypes(state);
    return state.lifePathMemory;
  }

  /**
   * Section 20-24: Builds the unified, single-source-of-truth PowerStatusViewModel
   */
  public static buildPowerStatusViewModel(state: GameState): PowerStatusViewModel {
    const c = state.character;
    const flags = state.storyFlags || {};
    const ageYears = Math.floor(c.ageMonths / 12);

    const baseCombatPower = RPGProgressionEngine.calculateBaseCombatPower(c);
    const effectiveCombatPower = RPGProgressionEngine.calculatePlayerCombatPower(c);
    const equipmentPowerBonus = Math.round(RPGProgressionEngine.calculateEquipmentPowerBonus(c));

    // Calculate total injury penalty percentage
    let injuryPenaltyPct = (c.injuries?.length || 0) * 8;
    for (const inj of c.activeInjuries || []) {
      if (inj.monthsRemaining === undefined || inj.monthsRemaining !== 0) {
        const penaltyVal =
          typeof inj.missionPowerPenalty === 'number'
            ? inj.missionPowerPenalty
            : Math.round(inj.trainingPenaltyPct || 0);
        injuryPenaltyPct += penaltyVal;
      }
    }
    injuryPenaltyPct = Math.min(70, injuryPenaltyPct);

    const manaCurrent = Math.max(0, Math.min(100, Math.round(c.stats.mana || 0)));
    const manaMax = 100;

    let statusCode: PowerStatusCode = 'UNAWAKENED';
    let powerTypeOrAffinityLabel = 'ไม่มี';
    let blessingOrSourceLabel = c.blessingOrPowerName || 'ไม่มี';
    let certifiedRankLabel = 'ไม่มี';
    let masteryOrStabilityLabel = 'ปกติ';
    let supernaturalPowerValue = 0;

    // Check explicit overrides or storyFlags first
    if (state.powerStatusOverride === 'POWER_LOST' || flags['power_lost']) {
      statusCode = 'POWER_LOST';
    } else if (state.powerStatusOverride === 'POWER_SEALED' || flags['power_sealed']) {
      statusCode = 'POWER_SEALED';
    } else if (state.powerStatusOverride === 'POWER_DORMANT' || flags['power_dormant']) {
      statusCode = 'POWER_DORMANT';
    } else if (c.world === 'isekai') {
      // Section 20 & 21: WORLD A: ISEKAI POWER DISPLAY
      const isUnderAge12 = c.ageMonths < 144;
      const ceremonyPending =
        !isUnderAge12 &&
        (c.blessingMilestoneState?.status === 'CEREMONY_PENDING' ||
          c.blessingMilestoneState?.status === 'CEREMONY_IN_PROGRESS');
      const evaluatedAt12 =
        !isUnderAge12 &&
        !ceremonyPending &&
        (Boolean(c.age12MilestoneEvaluated) ||
          Boolean(c.blessingEvaluated) ||
          Boolean(flags['age12_awakening_evaluated']) ||
          Boolean(flags['milestone_12_done']) ||
          Boolean(flags['isekai_magic_evaluated']) ||
          ageYears >= 12);

      if (isUnderAge12 || ceremonyPending || (!evaluatedAt12 && !c.awakened)) {
        statusCode = 'UNKNOWN';
      } else {
        const hasUsableMagicOrBlessing =
          c.awakened ||
          manaCurrent >= 20 ||
          (Boolean(c.blessingId) && c.blessingOrPowerName !== 'ไร้พร (ผู้ถูกเมินเฉย)' && !c.blessingOrPowerName.includes('ไร้พรเทพ')) ||
          (c.learnedSpellIds?.length || 0) > 0 ||
          (c.magicTrainingProgress || 0) >= 25;

        if (hasUsableMagicOrBlessing) {
          statusCode = 'POWER_AVAILABLE';
        } else if ((c.latentPotential || 0) >= 75 && manaCurrent >= 12) {
          statusCode = 'POWER_DORMANT';
        } else {
          statusCode = 'NO_ACTIVE_POWER';
        }
      }

      const affinityMap: Record<string, string> = {
        Fire: 'ธาตุไฟ (Fire Affinity)',
        Water: 'ธาตุน้ำ (Water Affinity)',
        Wind: 'ธาตุลม (Wind Affinity)',
        Earth: 'ธาตุดิน (Earth Affinity)',
        Light: 'ธาตุแสง (Light Affinity)',
        Shadow: 'ธาตุเงา (Shadow Affinity)',
        Arcane: 'เวทบริสุทธิ์ (Arcane Affinity)',
        None: 'ไร้ธาตุเฉพาะ (Non-Elemental)',
      };

      const talentSuffix =
        !isUnderAge12 && !ceremonyPending && c.talentDomain
          ? ` • พรสวรรค์พิเศษ: ${TALENT_DOMAIN_LABELS_THAI[c.talentDomain]} (${TALENT_GRADE_LABELS_THAI[c.talentGrade || 'COMMON']})`
          : '';

      powerTypeOrAffinityLabel =
        isUnderAge12 || statusCode === 'UNKNOWN'
          ? 'พรสวรรค์พิเศษ: ยังไม่ถูกค้นพบ (รอพิธีรับพรเมื่ออายุครบ 12 ปี)'
          : `${affinityMap[c.elementalAffinity || 'None'] || c.elementalAffinity || 'ไร้ธาตุเฉพาะ'}${talentSuffix}`;

      blessingOrSourceLabel =
        isUnderAge12 || statusCode === 'UNKNOWN'
          ? 'ยังไม่ได้รับ (รอพิธีรับพรอายุ 12 ปี)'
          : c.blessingOrPowerName || 'ไร้พรเทพ (พัฒนาด้วยทักษะและพรสวรรค์ตนเอง)';

      masteryOrStabilityLabel =
        isUnderAge12 || statusCode === 'UNKNOWN'
          ? 'สถานะ: รอพิธีรับพรเมื่ออายุครบ 12 ปี'
          : `ระดับความชำนาญเวท: ${c.magicMasteryRank || 'Novice'} (${Math.round(c.magicTrainingProgress || 0)}%)`;

      if (c.isGuildMember) {
        const advRank = c.adventurerRank && c.adventurerRank !== 'NONE' ? c.adventurerRank : c.rank;
        certifiedRankLabel =
          advRank && advRank !== 'NONE' ? `นักผจญภัยแรงก์ ${advRank}` : 'สมาชิกกิลด์ฝึกหัด';
      } else if (!isUnderAge12 && c.rank && c.rank !== 'NONE') {
        certifiedRankLabel = `ระดับการประเมิน ${c.rank}`;
      } else {
        certifiedRankLabel = 'ยังไม่ได้ขึ้นทะเบียนกิลด์';
      }

      supernaturalPowerValue =
        !isUnderAge12 && statusCode === 'POWER_AVAILABLE'
          ? Math.round(
              manaCurrent * 0.65 +
                (c.stats.int || 0) * 0.25 +
                (c.magicTrainingProgress || 0) * 0.2 +
                (c.blessingEvolved ? 15 : c.blessingId ? 8 : 0)
            )
          : !isUnderAge12 && statusCode === 'POWER_DORMANT'
          ? Math.round(manaCurrent * 0.3)
          : 0;
    } else {
      // Section 20 & 22: WORLD B: HUNTER POWER DISPLAY
      const beforeAge12 = c.ageMonths < 144;

      if (beforeAge12) {
        statusCode = 'UNAWAKENED';
        powerTypeOrAffinityLabel = 'ยังไม่ปรากฏ (ยังไม่ถึงเกณฑ์ประเมิน รออายุ 12 ปี)';
        blessingOrSourceLabel = 'ยังไม่ตื่นรู้ (รอการประเมินเมื่ออายุครบ 12 ปี)';
        certifiedRankLabel = 'ยังไม่ได้รับการรับรอง';
        masteryOrStabilityLabel = 'สถานะการตื่นพลัง: ยังไม่ถึงเกณฑ์อายุ (รออายุ 12 ปี)';
        supernaturalPowerValue = 0;
      } else if (c.awakened) {
        statusCode = 'AWAKENED';
        const awkTypeMap: Record<string, string> = {
          Combat: 'สายต่อสู้ระยะประชิด (Combat Awakener)',
          Spellcaster: 'สายควบคุมมานา/เวทเกต (Spellcaster)',
          Tank: 'สายป้องกันแนวหน้า (Tank Awakener)',
          Assassin: 'สายลอบเร้นความเร็วสูง (Assassin)',
          Support: 'สายสนับสนุนและฟื้นฟู (Support/Healer)',
          Special: 'สายพลังพิเศษเฉพาะทาง (Special Anomaly)',
          None: 'สายพลังทั่วไป',
        };
        powerTypeOrAffinityLabel =
          awkTypeMap[c.awakeningType || 'None'] ||
          c.powerClassification ||
          c.hunterSpecialization ||
          'สายต่อสู้';
        blessingOrSourceLabel = c.blessingOrPowerName || 'ตื่นพลังมานาจากเกต';

        // Section 22 Rule: Do NOT auto-assign Rank F if rank === 'NONE'
        if (!c.rank || c.rank === 'NONE') {
          certifiedRankLabel = 'ยังไม่ได้รับการประเมินแรงก์ฮันเตอร์';
        } else {
          certifiedRankLabel = `ฮันเตอร์แรงก์ ${c.rank}`;
        }

        masteryOrStabilityLabel = `ความเสถียรของพลัง: ${Math.round(c.powerStability ?? 85)}%${
          c.secondAwakened ? ' (ตื่นพลังขั้นที่ 2)' : ''
        }`;

        supernaturalPowerValue = Math.round(
          manaCurrent * 0.6 +
            (c.combatExperience || 0) * 0.2 +
            (c.secondAwakened ? 22 : 10)
        );
      } else {
        // Check if dormant potential exists
        if ((c.latentPotential || 0) >= 82 && manaCurrent >= 18) {
          statusCode = 'POWER_DORMANT';
          powerTypeOrAffinityLabel = 'ตรวจพบคลื่นมานาแฝงระดับอ่อน';
          blessingOrSourceLabel = 'พลังแฝงที่ยังไม่ปะทุ';
          supernaturalPowerValue = Math.round(manaCurrent * 0.25);
        } else {
          statusCode = 'UNAWAKENED';
          powerTypeOrAffinityLabel = 'ไม่มีพลังเหนือธรรมชาติ';
          blessingOrSourceLabel = 'ไม่มี (พลเรือนทั่วไป)';
          supernaturalPowerValue = 0;
        }
        certifiedRankLabel = 'ไม่มี (พลเรือน)';
        masteryOrStabilityLabel = `สมรรถภาพทางกาย: ${baseCombatPower} หน่วย`;
      }
    }

    // Override adjustments if sealed/lost/dormant
    if (statusCode === 'POWER_SEALED') {
      supernaturalPowerValue = Math.round(supernaturalPowerValue * 0.2);
      masteryOrStabilityLabel = 'พลังถูกผนึก (ใช้งานได้เพียงบางส่วน)';
    } else if (statusCode === 'POWER_LOST') {
      supernaturalPowerValue = 0;
      masteryOrStabilityLabel = 'แกนพลังเสียหายหรือสูญเสียพลัง';
    }

    // Calculate Power Tier Level
    let powerTier: PowerTierLevel = 'NO_POWER';
    if (
      statusCode === 'UNAWAKENED' ||
      statusCode === 'NO_ACTIVE_POWER' ||
      statusCode === 'POWER_LOST' ||
      statusCode === 'UNKNOWN'
    ) {
      powerTier = 'NO_POWER';
    } else if (
      effectiveCombatPower >= 75 ||
      c.rank === 'S' ||
      c.rank === 'SS' ||
      c.adventurerRank === 'S'
    ) {
      powerTier = 'LEGENDARY_POWER';
    } else if (
      effectiveCombatPower >= 52 ||
      c.rank === 'A' ||
      c.rank === 'B' ||
      c.adventurerRank === 'A' ||
      c.adventurerRank === 'B'
    ) {
      powerTier = 'HIGH_POWER';
    } else if (
      effectiveCombatPower >= 32 ||
      c.rank === 'C' ||
      c.rank === 'D' ||
      c.adventurerRank === 'C' ||
      c.adventurerRank === 'D'
    ) {
      powerTier = 'MEDIUM_POWER';
    } else {
      powerTier = 'LOW_POWER';
    }

    // Build active skills list with Phase 8.7 Mastery (0-100)
    const activeSkills = (c.skills || []).map((sk) => {
      const def = getSkillById(sk.id);
      const mastery = typeof sk.mastery === 'number' ? sk.mastery : Math.min(100, sk.level * 18);
      return {
        id: sk.id,
        name: def?.name || sk.id,
        level: sk.level,
        mastery,
        masteryTierThai: Phase87AwakeningAndSkillEngine.getMasteryTierLabelThai(mastery),
        category: def?.category || 'combat',
        skillType: def?.skillType,
        description: def?.description || '',
      };
    });

    // Build power restrictions / limitations list
    const powerDef = Phase87AwakeningAndSkillEngine.getCharacterPowerDefinition(c);
    const powerRestrictions: string[] = [];
    if (statusCode === 'UNKNOWN') {
      powerRestrictions.push('ยังต้องรอพิธีประเมินพลังเมื่ออายุครบ 12 ปี');
    }
    if (statusCode === 'UNAWAKENED') {
      powerRestrictions.push('ไม่สามารถใช้สกิลมานาหรือลงดันเจี้ยนแนวหน้าได้โดยลำพัง');
    }
    if (statusCode === 'NO_ACTIVE_POWER') {
      powerRestrictions.push('ไม่มีวงจรเวทที่ใช้งานได้ ต้องพึ่งพาทักษะกายภาพ อาวุธ หรือปัญญา');
    }
    if (statusCode === 'POWER_SEALED') {
      powerRestrictions.push('พลังถูกผนึกชั่วคราว ประสิทธิภาพพลังเหนือธรรมชาติลดลงอย่างมาก');
    }
    if (statusCode === 'POWER_LOST') {
      powerRestrictions.push('สูญเสียพลังเหนือธรรมชาติ ต้องปรับตัวใช้ชีวิตด้วยทักษะอื่น');
    }
    if (c.awakened && powerDef && powerDef.limitations.length > 0) {
      for (const lim of powerDef.limitations) {
        if (!powerRestrictions.includes(lim)) {
          powerRestrictions.push(lim);
        }
      }
    }
    if (c.world === 'hunter' && c.awakened && (!c.rank || c.rank === 'NONE')) {
      powerRestrictions.push('ตื่นพลังแล้วแต่ยังไม่ได้รับใบอนุญาตประเมินแรงก์จากสมาคมฮันเตอร์');
    }
    if (injuryPenaltyPct > 0) {
      powerRestrictions.push(
        `อาการบาดเจ็บลดทอนพลังต่อสู้ที่ใช้งานได้จริงลง ${injuryPenaltyPct}%`
      );
    }
    if (
      (statusCode === 'AWAKENED' || statusCode === 'POWER_AVAILABLE') &&
      manaCurrent < 20
    ) {
      powerRestrictions.push('ระดับมานาต่ำ (ต่ำกว่า 20/100) เสี่ยงต่อภาวะมานาหมดระหว่างต่อสู้');
    }
    if (powerRestrictions.length === 0) {
      powerRestrictions.push('ไม่มีข้อจำกัดพิเศษ พลังอยู่ในสภาวะพร้อมใช้งาน');
    }

    const statusLabelThai = POWER_STATUS_LABELS_THAI[statusCode];
    const manaDisplay = `${manaCurrent}/${manaMax}`;

    // Build compact header summary string (Section 26)
    let compactHeaderSummary = '';
    if (c.world === 'isekai') {
      if (statusCode === 'UNKNOWN') {
        compactHeaderSummary = `POWER: ยังไม่ทราบ • MANA: ${manaDisplay}`;
      } else if (statusCode === 'POWER_AVAILABLE' || statusCode === 'AWAKENED') {
        compactHeaderSummary = `POWER: มีพลังเวท (${effectiveCombatPower}) • MANA: ${manaDisplay}`;
      } else {
        compactHeaderSummary = `POWER: ${statusLabelThai} (กายภาพ ${effectiveCombatPower}) • MANA: ${manaDisplay}`;
      }
    } else {
      if (statusCode === 'AWAKENED') {
        const rankSuffix =
          c.rank && c.rank !== 'NONE' ? `Rank ${c.rank}` : 'ยังไม่ประเมินแรงก์';
        compactHeaderSummary = `POWER: ตื่นพลังแล้ว (${effectiveCombatPower}) • ${rankSuffix}`;
      } else {
        compactHeaderSummary = `POWER: ${statusLabelThai} (กายภาพ ${effectiveCombatPower})`;
      }
    }

    // Phase 8.7 & Phase 10.1.1 separated fields (Section 20 & 37)
    const isPre12 = c.ageMonths < 144;
    const awakeningStage = isPre12
      ? 'NOT_ELIGIBLE'
      : c.awakeningStage && c.awakeningStage !== 'NOT_ELIGIBLE'
      ? c.awakeningStage
      : c.awakened
      ? 'AWAKENED'
      : flags['age12_awakening_evaluated'] || c.blessingEvaluated || c.age12MilestoneEvaluated
      ? 'UNAWAKENED'
      : 'AWAKENING_PENDING';

    const awakeningStageLabelMap: Record<string, string> = {
      NOT_ELIGIBLE:
        c.world === 'isekai'
          ? 'รอพิธีรับพรอายุ 12 ปี'
          : 'ยังไม่ถึงเกณฑ์ประเมิน (รออายุ 12 ปี)',
      AWAKENING_PENDING:
        c.world === 'isekai' ? 'รอพิธีรับพรอายุ 12 ปี' : 'รอการประเมินการตื่นพลัง',
      UNAWAKENED:
        c.world === 'isekai'
          ? 'ไร้พรเทพ (พัฒนาด้วยทักษะและพรสวรรค์ตนเอง)'
          : 'ยังไม่ตื่นพลัง (พลเรือนทั่วไป)',
      AWAKENED: c.world === 'isekai' ? 'ได้รับพรจากเทพแล้ว' : 'ตื่นพลังแล้ว',
    };

    const powerUsageStatus = isPre12
      ? 'DORMANT'
      : c.powerUsageStatus ||
        (statusCode === 'POWER_LOST'
          ? 'LOST'
          : statusCode === 'POWER_SEALED'
          ? 'SEALED'
          : c.awakened
          ? 'ACTIVE'
          : 'DORMANT');

    const powerUsageLabelMap: Record<string, string> = {
      ACTIVE: 'พร้อมใช้งานเต็มประสิทธิภาพ',
      DORMANT: isPre12
        ? c.world === 'isekai'
          ? 'รอพิธีรับพรเมื่ออายุครบ 12 ปี'
          : 'ยังไม่ถึงเกณฑ์อายุ (รออายุ 12 ปี)'
        : 'พลังยังไม่ตื่น / หลับใหล',
      RESTRICTED: 'ถูกจำกัดการใช้งานชั่วคราว',
      SEALED: 'พลังถูกผนึก',
      LOST: 'สูญเสียพลัง',
    };

    const availableSkillsCount = Phase87AwakeningAndSkillEngine.getAvailableSkillsForPlayer(state).length;
    const effectiveSkills = isPre12
      ? activeSkills.filter((sk) => {
          const def = getSkillById(sk.id);
          return !def?.requiresAwakened;
        })
      : activeSkills;

    const displayedTalentName = isPre12
      ? 'ยังไม่ถูกค้นพบ (รอพิธีอายุ 12 ปี)'
      : c.talentDomain
      ? `${TALENT_DOMAIN_LABELS_THAI[c.talentDomain]} (${TALENT_GRADE_LABELS_THAI[c.talentGrade || 'COMMON']})`
      : c.innateTalentName;

    const displayedTalentDesc = isPre12
      ? 'พรสวรรค์และศักยภาพที่แท้จริงจะถูกประเมินและเปิดเผยเมื่ออายุครบ 12 ปีบริบูรณ์'
      : c.innateTalentDesc;

    return {
      world: c.world,
      statusCode,
      statusLabelThai,
      powerTier,
      powerTierLabelThai: POWER_TIER_LABELS_THAI[powerTier],
      powerTypeOrAffinityLabel,
      blessingOrSourceLabel,
      manaCurrent,
      manaMax,
      manaDisplay,
      supernaturalPowerValue,
      baseCombatPower,
      effectiveCombatPower,
      equipmentPowerBonus,
      injuryPenaltyPct,
      certifiedRankLabel,
      masteryOrStabilityLabel,
      activeSkills: effectiveSkills,
      powerRestrictions,
      compactHeaderSummary,
      innateTalentName: displayedTalentName,
      innateTalentDesc: displayedTalentDesc,
      awakeningStage,
      awakeningStageLabelThai: awakeningStageLabelMap[awakeningStage] || statusLabelThai,
      powerUsageStatus,
      powerUsageStatusLabelThai: powerUsageLabelMap[powerUsageStatus] || 'ปกติ',
      powerDefinitionId: !isPre12 && c.awakened ? powerDef?.powerId : undefined,
      // Strict Rule (Section 20 & 37): Never expose supernatural power name, description, or rarity before awakening / Age 12!
      powerNameThai:
        !isPre12 && c.awakened && powerDef
          ? powerDef.powerName
          : c.world === 'isekai'
          ? isPre12
            ? 'ยังไม่ได้รับ (รอพิธีรับพรอายุ 12 ปี)'
            : 'ไร้พรเทพ (พัฒนาด้วยทักษะตนเอง)'
          : isPre12
          ? 'ยังไม่ตื่นรู้ (ยังไม่ถึงเกณฑ์ประเมิน รออายุ 12 ปี)'
          : 'ไม่มีพลังเหนือธรรมชาติที่ตื่นแล้ว',
      powerDescriptionThai:
        !isPre12 && c.awakened && powerDef
          ? powerDef.description
          : c.world === 'hunter'
          ? isPre12
            ? 'ยังไม่ถึงเกณฑ์ประเมินการตื่นพลัง (ต้องมีอายุครบ 12 ปีบริบูรณ์)'
            : 'ยังไม่มีพลังฮันเตอร์ที่ตื่นขึ้น (ต้องผ่านการตื่นพลังก่อนจึงจะทราบประเภทพลัง)'
          : isPre12
          ? 'รอพิธีรับพรศักดิ์สิทธิ์และการค้นพบพรสวรรค์เมื่ออายุครบ 12 ปีบริบูรณ์'
          : 'ยังไม่ได้รับพรศักดิ์สิทธิ์หรือเปิดวงจรเวทมนตร์',
      powerRarity: !isPre12 && c.awakened && powerDef ? powerDef.rarity : 'Common',
      powerLimitationsThai: powerRestrictions,
      hunterRegistered: !isPre12 && Boolean(c.hunterRegistered),
      hunterRegistrationLabelThai:
        c.world === 'hunter'
          ? isPre12
            ? 'ยังไม่ได้รับการรับรอง (ยังไม่ถึงเกณฑ์อายุ 12 ปี)'
            : c.hunterRegistered
            ? `ขึ้นทะเบียนฮันเตอร์แล้ว (${certifiedRankLabel})`
            : c.awakened
            ? 'ตื่นพลังแล้ว (ยังไม่ได้ขึ้นทะเบียนฮันเตอร์อย่างเป็นทางการ)'
            : 'ไม่ได้ขึ้นทะเบียน (พลเรือน)'
          : certifiedRankLabel,
      learnedSkillsCount: effectiveSkills.length,
      availableSkillsCount,
      activeSummons: isPre12 ? [] : c.activeSummons || [],
    };
  }

  /**
   * Section 6, 8, 9, 10: Records monthly focus & recomputes short-term + long-term life path memory
   */
  public static recordMonthlyFocusAndActivity(state: GameState): void {
    const mem = this.ensurePhase85State(state);
    const focus = state.currentFocus || 'rest';

    mem.focusMonths[focus] = (mem.focusMonths[focus] || 0) + 1;
    mem.recentFocusWindow.push(focus);
    if (mem.recentFocusWindow.length > 12) {
      mem.recentFocusWindow.shift();
    }

    if (mem.activityStreaks.currentFocus === focus) {
      mem.activityStreaks.consecutiveMonths += 1;
    } else {
      mem.activityStreaks.currentFocus = focus;
      mem.activityStreaks.consecutiveMonths = 1;
    }

    // Subtle behavior tendency drift from sustained monthly focus
    if (focus === 'physical' || focus === 'adventure') {
      mem.behaviorTendencies.BRAVERY = Math.min(100, mem.behaviorTendencies.BRAVERY + 0.5);
    } else if (focus === 'study') {
      mem.behaviorTendencies.CURIOSITY = Math.min(100, mem.behaviorTendencies.CURIOSITY + 0.6);
    } else if (focus === 'work') {
      mem.behaviorTendencies.RESPONSIBILITY = Math.min(100, mem.behaviorTendencies.RESPONSIBILITY + 0.4);
      mem.behaviorTendencies.BUSINESS_MIND = Math.min(100, mem.behaviorTendencies.BUSINESS_MIND + 0.4);
    } else if (focus === 'social') {
      mem.behaviorTendencies.COMPASSION = Math.min(100, mem.behaviorTendencies.COMPASSION + 0.4);
      mem.behaviorTendencies.FAMILY_ORIENTATION = Math.min(100, mem.behaviorTendencies.FAMILY_ORIENTATION + 0.4);
    } else if (focus === 'power') {
      mem.behaviorTendencies.AMBITION = Math.min(100, mem.behaviorTendencies.AMBITION + 0.5);
    } else if (focus === 'rest') {
      mem.behaviorTendencies.CAUTION = Math.min(100, mem.behaviorTendencies.CAUTION + 0.4);
    }

    this.recomputeLifePathArchetypes(state);
  }

  /**
   * Recomputes dominantPaths (Long-Term Memory), recentDirection (Short-Term 12-Month Memory),
   * and lifetimeExperienceSummary (Section 8, 9, 10)
   */
  public static recomputeLifePathArchetypes(state: GameState): void {
    if (!state.lifePathMemory) return;
    const mem = state.lifePathMemory;
    const c = state.character;
    const fm = mem.focusMonths;

    const scores: Record<LifePathArchetype, number> = {
      WARRIOR_PATH: (fm.physical || 0) * 1.4 + (c.stats.str || 0) * 0.25,
      MAGIC_PATH:
        c.world === 'isekai'
          ? (fm.power || 0) * 1.5 + (fm.study || 0) * 0.6 + (c.magicTrainingProgress || 0) * 0.4
          : (fm.power || 0) * 0.7,
      HUNTER_PATH:
        c.world === 'hunter' && c.awakened
          ? (fm.power || 0) * 1.4 + (fm.adventure || 0) * 1.3 + (c.combatExperience || 0) * 0.4
          : 0,
      SCHOLAR_PATH:
        (fm.study || 0) * 1.5 +
        (c.stats.int || 0) * 0.3 +
        ((state.educationHistory?.length || 0) * 12),
      MERCHANT_PATH:
        (fm.work || 0) * 1.3 +
        ((state.businessRegistry?.length || 0) * 20) +
        (c.careerId.includes('merchant') || c.careerId.includes('trader') || c.careerId.includes('broker') ? 25 : 0),
      LEADERSHIP_PATH:
        (c.stats.fame || 0) * 0.35 +
        ((state.politicalInfluence?.score || 0) * 0.5) +
        (c.factionRole === 'leader' ? 35 : 0),
      FAMILY_PATH:
        (fm.social || 0) * 1.1 +
        ((state.familyRelationships?.filter((r) => r.relation === 'spouse' || r.relation === 'child').length || 0) * 18),
      EXPLORER_PATH:
        (fm.adventure || 0) * 1.5 + ((state.dungeonReports?.length || 0) * 6),
      SUPPORT_PATH:
        (fm.social || 0) * 0.8 +
        (c.careerId.includes('healer') || c.careerId.includes('support') || c.awakeningType === 'Support' ? 35 : 0),
      PEACEFUL_PATH: (fm.rest || 0) * 1.4 + (fm.work || 0) * 0.4 + 10,
    };

    const sortedPaths = (Object.keys(scores) as LifePathArchetype[]).sort(
      (a, b) => scores[b] - scores[a]
    );
    mem.dominantPaths = sortedPaths.slice(0, 3);

    // Compute recentDirection from last 12 months window
    const recentCounts: Record<MonthlyFocusType, number> = {
      physical: 0,
      study: 0,
      power: 0,
      work: 0,
      social: 0,
      adventure: 0,
      rest: 0,
    };
    for (const f of mem.recentFocusWindow) {
      recentCounts[f] = (recentCounts[f] || 0) + 1;
    }

    let topRecentFocus: MonthlyFocusType = state.currentFocus || 'rest';
    let maxRecent = -1;
    for (const f of Object.keys(recentCounts) as MonthlyFocusType[]) {
      if (recentCounts[f] > maxRecent) {
        maxRecent = recentCounts[f];
        topRecentFocus = f;
      }
    }

    mem.recentDirection = this.mapFocusToPrimaryArchetype(state, topRecentFocus);

    // Build lifetimeExperienceSummary (Section 8 & 9: bridges past focus vs recent direction)
    const summaries: string[] = [];
    const magicOrPowerYears = Math.floor(((fm.power || 0) + (fm.study || 0) * 0.5) / 12);
    const combatYears = Math.floor(((fm.physical || 0) + (fm.adventure || 0)) / 12);
    const workYears = Math.floor((fm.work || 0) / 12);
    const studyYears = Math.floor((fm.study || 0) / 12);

    if (magicOrPowerYears >= 3 && topRecentFocus === 'work') {
      summaries.push(
        c.world === 'isekai'
          ? `เคยทุ่มเทฝึกฝนเวทมนตร์และศาสตร์มนตรานานกว่า ${magicOrPowerYears} ปี ก่อนผันตัวสู่เส้นทางการงานและการค้าในปัจจุบัน`
          : `เคยฝึกฝนพลังมานาและทักษะฮันเตอร์นานกว่า ${magicOrPowerYears} ปี ก่อนหันมาประกอบอาชีพและทำธุรกิจในปัจจุบัน`
      );
    }
    if (combatYears >= 3 && (topRecentFocus === 'rest' || topRecentFocus === 'social')) {
      summaries.push(
        `ผ่านการฝึกฝนร่างกายและศึกหนักมานานกว่า ${combatYears} ปี ปัจจุบันเลือกใช้ชีวิตที่สงบและดูแลคนรอบข้าง`
      );
    }
    if (studyYears >= 3) {
      summaries.push(`สะสมพื้นฐานความรู้และการศึกษามายาวนานกว่า ${studyYears} ปี`);
    }
    if (workYears >= 3) {
      summaries.push(`มีประสบการณ์ทำงานและบริหารจัดการทรัพยากรมากกว่า ${workYears} ปี`);
    }
    if (c.careerHistory && c.careerHistory.length > 1) {
      summaries.push(`เส้นทางอาชีพที่ผ่านมา: ${c.careerHistory.slice(-3).join(' → ')}`);
    }
    if (summaries.length === 0) {
      summaries.push(
        `กำลังมุ่งเน้นไปที่ ${LIFE_PATH_LABELS_THAI[mem.recentDirection]}`
      );
    }

    mem.lifetimeExperienceSummary = summaries.slice(0, 5);
  }

  public static mapFocusToPrimaryArchetype(
    state: GameState,
    focus: MonthlyFocusType
  ): LifePathArchetype {
    const c = state.character;
    switch (focus) {
      case 'physical':
        return 'WARRIOR_PATH';
      case 'study':
        return 'SCHOLAR_PATH';
      case 'power':
        return c.world === 'isekai' ? 'MAGIC_PATH' : c.awakened ? 'HUNTER_PATH' : 'SCHOLAR_PATH';
      case 'work':
        return (state.businessRegistry?.length || 0) > 0 ||
          c.careerId.includes('merchant') ||
          c.careerId.includes('trader')
          ? 'MERCHANT_PATH'
          : 'LEADERSHIP_PATH';
      case 'social':
        return (state.familyRelationships?.some((r) => r.relation === 'spouse' || r.relation === 'child'))
          ? 'FAMILY_PATH'
          : 'SUPPORT_PATH';
      case 'adventure':
        return c.world === 'hunter' && c.awakened ? 'HUNTER_PATH' : 'EXPLORER_PATH';
      case 'rest':
      default:
        return 'PEACEFUL_PATH';
    }
  }

  /**
   * Section 11 & 25: Records choice behavior tendency shifts and any power status/value changes
   */
  public static recordChoiceBehaviorAndPowerHistory(
    state: GameState,
    eventId: string,
    eventTitle: string,
    choice: EventChoiceDefinition,
    succeeded: boolean,
    prevPowerVM?: PowerStatusViewModel
  ): void {
    const mem = this.ensurePhase85State(state);
    mem.meaningfulActionsCount += 1;

    const text = `${choice.id} ${choice.text} ${choice.shortTermPreview}`.toLowerCase();
    const t = mem.behaviorTendencies;

    if (
      choice.combatCheck ||
      text.includes('ต่อสู้') ||
      text.includes('บุก') ||
      text.includes('เผชิญหน้า') ||
      text.includes('เสี่ยง') ||
      choice.primaryStat === 'str'
    ) {
      t.BRAVERY = Math.min(100, t.BRAVERY + 3);
    }
    if (
      text.includes('ระวัง') ||
      text.includes('ถอย') ||
      text.includes('สำรวจก่อน') ||
      text.includes('วางแผน') ||
      text.includes('หลีกเลี่ยง')
    ) {
      t.CAUTION = Math.min(100, t.CAUTION + 3);
    }
    if (
      text.includes('ช่วย') ||
      text.includes('ปกป้อง') ||
      text.includes('รักษา') ||
      text.includes('แบ่งปัน') ||
      text.includes('เมตตา')
    ) {
      t.COMPASSION = Math.min(100, t.COMPASSION + 3);
    }
    if (
      text.includes('อำนาจ') ||
      text.includes('เลื่อนขั้น') ||
      text.includes('ท้าทาย') ||
      text.includes('ชื่อเสียง') ||
      text.includes('ผู้นำ')
    ) {
      t.AMBITION = Math.min(100, t.AMBITION + 3);
    }
    if (
      text.includes('ซื่อสัตย์') ||
      text.includes('รักษาสัญญา') ||
      text.includes('ภักดี') ||
      text.includes('เคียงข้าง')
    ) {
      t.LOYALTY = Math.min(100, t.LOYALTY + 3);
    }
    if (
      text.includes('ลำพัง') ||
      text.includes('พึ่งตนเอง') ||
      text.includes('ปฏิเสธ') ||
      text.includes('อิสระ')
    ) {
      t.INDEPENDENCE = Math.min(100, t.INDEPENDENCE + 3);
    }
    if (
      text.includes('หน้าที่') ||
      text.includes('รับผิดชอบ') ||
      text.includes('ระเบียบ')
    ) {
      t.RESPONSIBILITY = Math.min(100, t.RESPONSIBILITY + 3);
    }
    if (
      choice.primaryStat === 'int' ||
      text.includes('วิเคราะห์') ||
      text.includes('วิจัย') ||
      text.includes('ศึกษา') ||
      text.includes('ค้นคว้า')
    ) {
      t.CURIOSITY = Math.min(100, t.CURIOSITY + 3);
    }
    if (
      text.includes('ลงทุน') ||
      text.includes('การค้า') ||
      text.includes('เจรจา') ||
      text.includes('กำไร') ||
      text.includes('จ้าง')
    ) {
      t.BUSINESS_MIND = Math.min(100, t.BUSINESS_MIND + 3);
    }
    if (
      text.includes('ครอบครัว') ||
      text.includes('พ่อแม่') ||
      text.includes('คู่ครอง') ||
      text.includes('ลูก')
    ) {
      t.FAMILY_ORIENTATION = Math.min(100, t.FAMILY_ORIENTATION + 3);
    }

    // Section 25: Check if Power Status or Effective Power changed after choice resolution
    const currentPowerVM = this.buildPowerStatusViewModel(state);
    if (prevPowerVM) {
      const statusChanged = prevPowerVM.statusCode !== currentPowerVM.statusCode;
      const rankChanged = prevPowerVM.certifiedRankLabel !== currentPowerVM.certifiedRankLabel;
      const skillAdded = currentPowerVM.activeSkills.length > prevPowerVM.activeSkills.length;
      const powerDelta = currentPowerVM.effectiveCombatPower - prevPowerVM.effectiveCombatPower;

      if (statusChanged || rankChanged || skillAdded || Math.abs(powerDelta) >= 3) {
        const ageYears = Math.floor(state.character.ageMonths / 12);
        let detail = `จากการตัดสินใจใน "${eventTitle}"`;
        if (statusChanged) {
          detail += ` • สถานะพลังเปลี่ยนเป็น: ${currentPowerVM.statusLabelThai}`;
        }
        if (rankChanged) {
          detail += ` • ระดับการรับรอง: ${currentPowerVM.certifiedRankLabel}`;
        }
        if (powerDelta !== 0) {
          detail += ` • พลังต่อสู้ที่ใช้งานได้จริง ${powerDelta > 0 ? `+${powerDelta}` : powerDelta} (รวม ${currentPowerVM.effectiveCombatPower})`;
        }

        const entry: PowerHistoryEntry = {
          id: `ph_${state.tick}_${eventId}`,
          tick: state.tick,
          ageYears,
          ageMonths: state.character.ageMonths,
          title: statusChanged
            ? `การเปลี่ยนแปลงสถานะพลัง: ${currentPowerVM.statusLabelThai}`
            : rankChanged
            ? `อัปเดตระดับการประเมิน: ${currentPowerVM.certifiedRankLabel}`
            : skillAdded
            ? `ปลดล็อกสกิล/ความสามารถใหม่`
            : `ระดับพลังเปลี่ยนแปลง (${powerDelta > 0 ? `+${powerDelta}` : powerDelta})`,
          detail,
          powerDelta,
          newStatus: currentPowerVM.statusCode,
        };
        mem.powerHistory.unshift(entry);
        if (mem.powerHistory.length > 30) {
          mem.powerHistory.pop();
        }
      }
    }

    this.recomputeLifePathArchetypes(state);
  }

  /**
   * Section 7 & 17: Focus-Based Event Selection Weight & Life Path Memory Relevance
   * - Direct focus match: 1.5x - 2.5x
   * - Indirect focus match: 1.1x - 1.4x
   * - Life path memory & power status relevance bonus
   */
  public static calculateFocusAndLifePathWeightMultiplier(
    state: GameState,
    ev: GameEventDefinition
  ): number {
    const mem = this.ensurePhase85State(state);
    const focus = state.currentFocus || 'rest';
    let multiplier = 1.0;

    // 1. Direct & Indirect Focus Match (Section 7)
    const reqFocus = ev.requirements.requiredFocus;
    if (reqFocus && reqFocus.includes(focus)) {
      // Explicit direct focus requirement match
      multiplier *= 2.25;
    } else {
      const cat = ev.category;
      const text = `${ev.id} ${ev.title} ${ev.descriptionTemplate}`.toLowerCase();

      const isDirectMatch =
        (focus === 'physical' &&
          (cat === 'training' || text.includes('ฝึกกาย') || text.includes('ดาบ') || text.includes('ร่างกาย'))) ||
        (focus === 'study' &&
          (text.includes('เรียน') || text.includes('ศึกษา') || text.includes('วิจัย') || text.includes('ตำรา'))) ||
        (focus === 'power' &&
          (cat === 'awakening' || text.includes('เวท') || text.includes('มานา') || text.includes('พลัง'))) ||
        (focus === 'work' &&
          (cat === 'career' || text.includes('การค้า') || text.includes('ทำงาน') || text.includes('ธุรกิจ'))) ||
        (focus === 'social' &&
          (cat === 'relationship' || text.includes('ครอบครัว') || text.includes('มิตรภาพ') || text.includes('สังคม'))) ||
        (focus === 'adventure' &&
          (cat === 'dungeon' || text.includes('สำรวจ') || text.includes('ดันเจี้ยน') || text.includes('เกต'))) ||
        (focus === 'rest' &&
          (text.includes('พักผ่อน') || text.includes('ฟื้นฟู') || text.includes('สงบ')));

      const isIndirectMatch =
        (focus === 'physical' && (cat === 'dungeon' || cat === 'career')) ||
        (focus === 'study' && (cat === 'career' || cat === 'awakening')) ||
        (focus === 'power' && (cat === 'dungeon' || cat === 'training')) ||
        (focus === 'work' && (cat === 'faction' || cat === 'relationship')) ||
        (focus === 'social' && (cat === 'faction' || cat === 'random_life')) ||
        (focus === 'adventure' && (cat === 'world_crisis' || cat === 'training')) ||
        (focus === 'rest' && (cat === 'relationship' || cat === 'random_life'));

      if (isDirectMatch) {
        // 1.5x - 2.5x based on streak length
        const streakBonus = Math.min(0.6, (mem.activityStreaks.consecutiveMonths || 1) * 0.08);
        multiplier *= 1.75 + streakBonus;
      } else if (isIndirectMatch) {
        multiplier *= 1.25;
      }
    }

    // 2. Life Path Memory & Hybrid Background Match (Section 8 & 9)
    // Example: Trained magic for years, now doing commerce -> boost hybrid magic-commerce events
    const magicMonths = (mem.focusMonths.power || 0) + (mem.focusMonths.study || 0);
    const workMonths = mem.focusMonths.work || 0;
    if (magicMonths >= 24 && (focus === 'work' || workMonths >= 12)) {
      const desc = `${ev.id} ${ev.title} ${ev.descriptionTemplate}`;
      if (
        desc.includes('การค้า') ||
        desc.includes('ธุรกิจ') ||
        desc.includes('เวท') ||
        desc.includes('มานา') ||
        desc.includes('วิจัย')
      ) {
        multiplier *= 1.35;
      }
    }

    // 3. Power Tier Appropriateness (Section 5)
    if (ev.id.startsWith('p85_')) {
      const powerVM = this.buildPowerStatusViewModel(state);
      if (powerVM.powerTier === 'NO_POWER' && ev.id.includes('_unawakened')) {
        multiplier *= 1.6;
      } else if (
        (powerVM.powerTier === 'HIGH_POWER' || powerVM.powerTier === 'LEGENDARY_POWER') &&
        (ev.id.includes('_high_power') || ev.category === 'world_crisis')
      ) {
        multiplier *= 1.5;
      }
    }

    return multiplier;
  }

  /**
   * Section 3 & 4: Returns gender-aware Thai pronouns/roles and race-aware lifespan/stage context
   */
  public static getGenderAndRaceContext(state: GameState): {
    childRoleThai: string;
    youthRoleThai: string;
    adultRoleThai: string;
    parentRoleThai: string;
    spouseRoleThai: string;
    nobleTitleThai: string;
    raceLifespanNoteThai: string;
    isLongLivedRace: boolean;
  } {
    const c = state.character;
    const isFemale = c.gender === 'female';
    const raceLower = (c.race || '').toLowerCase();
    const isLongLivedRace =
      c.world === 'isekai' &&
      (raceLower.includes('เอลฟ์') ||
        raceLower.includes('elf') ||
        raceLower.includes('มังกร') ||
        raceLower.includes('dragon') ||
        raceLower.includes('คนแคระ') ||
        raceLower.includes('dwarf') ||
        c.maxLifespanMonths > 1440);

    const ageYears = Math.floor(c.ageMonths / 12);
    let raceLifespanNoteThai = 'ช่วงวัยตามอายุขัยมาตรฐานของมนุษย์';
    if (isLongLivedRace) {
      if (ageYears >= 60 && ageYears < 110) {
        raceLifespanNoteThai = `สำหรับเผ่าพันธุ์${c.race} อายุ ${ageYears} ปียังคงมีพละกำลังและสติปัญญาที่เปี่ยมประสบการณ์ ไม่ชราภาพเร็วเหมือนมนุษย์ทั่วไป`;
      } else {
        raceLifespanNoteThai = `เผ่าพันธุ์${c.race}ที่มีอายุขัยยืนยาวกว่ามนุษย์ทั่วไป`;
      }
    }

    return {
      childRoleThai: isFemale ? 'ลูกสาว' : 'ลูกชาย',
      youthRoleThai: isFemale ? 'เด็กหญิง' : 'เด็กชาย',
      adultRoleThai: isFemale ? 'หญิงสาว' : 'ชายหนุ่ม',
      parentRoleThai: isFemale ? 'แม่' : 'พ่อ',
      spouseRoleThai: isFemale ? 'ภรรยา' : 'สามี',
      nobleTitleThai: isFemale ? 'เลดี้' : 'ลอร์ด',
      raceLifespanNoteThai,
      isLongLivedRace,
    };
  }

  /**
   * Section 15 & 16 (Phase 9.1): Delegates to Phase91EventIntelligenceEngine.runIntelligentChoicePipeline
   * so that generic boilerplate special choices are never appended.
   */
  public static buildExpandedContextualChoices(
    state: GameState,
    ev: GameEventDefinition,
    _evaluatedChoices: ActiveEventInstance['choices']
  ): ActiveEventInstance['choices'] {
    return Phase91EventIntelligenceEngine.runIntelligentChoicePipeline(state, ev).choices;
  }
}
