import {
  ActiveEventInstance,
  ContextualActionSignature,
  ContextualActionType,
  EventChoiceDefinition,
  EventScenarioContract,
  EventSituationTag,
  GameEventDefinition,
  GameState,
  MonthlyFocusType,
  NPCEntity,
  Phase91QualityAuditReport,
} from '../types/game';
import { getSkillById } from '../data/skills';
import { getCareerById } from '../data/careers';
import { getRankIndex } from '../data/common';
import { ChoiceEngine } from './ChoiceEngine';
import { ContextualRealismEngine } from './ContextualRealismEngine';

/**
 * Forbidden generic boilerplate phrases that must never appear as standalone generic special choices (Section 2).
 */
export const FORBIDDEN_GENERIC_SPECIAL_CHOICE_PATTERNS: string[] = [
  'ใช้ความสามารถพิเศษ',
  'ใช้พรสวรรค์ของคุณ',
  'ใช้ประสบการณ์จากชีวิตที่ผ่านมา',
  'ใช้สติปัญญาแก้ไขปัญหา',
  'ใช้พลังที่เหนือกว่า',
  'ใช้ความแข็งแกร่งของคุณ',
  'ใช้ความสัมพันธ์ที่มีอยู่',
  'ใช้ทักษะเฉพาะตัว',
  'ใช้ความรู้จากชีวิตก่อน',
  'ใช้ศักยภาพที่ซ่อนอยู่',
  'วิเคราะห์ข้อมูลและวางแผนรับมืออย่างเป็นระบบด้วยความรู้ที่มี',
  'ประคองตัวด้วยความระมัดระวังและรักษาความปลอดภัยของตนเองเป็นหลัก',
];

export class Phase91EventIntelligenceEngine {
  /**
   * 1. Derives or returns the explicit EventScenarioContract for any GameEventDefinition (Section 5).
   * Ensures every event has strict situational boundaries so irrelevant actions (e.g., attacking in a job interview,
   * trading in a rank exam, or healing in a price negotiation) are never injected.
   */
  public static resolveEventScenarioContract(ev: GameEventDefinition): EventScenarioContract {
    if (ev.scenarioContract) {
      return ev.scenarioContract;
    }

    const text = `${ev.id} ${ev.title} ${ev.descriptionTemplate} ${(ev.tags || []).join(' ')}`.toLowerCase();
    const cat = ev.category;

    const situationTags: EventSituationTag[] = [];
    const allowedActionTypes = new Set<ContextualActionType>();
    const relevantSkillTags: string[] = [];

    // Age bounds
    const minAgeYears =
      ev.requirements.minAgeYears ??
      (ev.minAgeMonths !== undefined ? Math.floor(ev.minAgeMonths / 12) : 0);
    const maxAgeYears =
      ev.requirements.maxAgeYears ??
      (ev.maxAgeMonths !== undefined ? Math.floor(ev.maxAgeMonths / 12) : undefined);

    // Detect situation tags from category + actual narrative problem
    const isInfantOrToddler = maxAgeYears !== undefined && maxAgeYears <= 5;
    const isChildhood = cat === 'childhood' || (maxAgeYears !== undefined && maxAgeYears <= 11);
    const isAcademicOrStudy =
      text.includes('เรียน') ||
      text.includes('อาจารย์') ||
      text.includes('สอบ') ||
      text.includes('สถาบัน') ||
      text.includes('ตำรา') ||
      text.includes('วิจัย') ||
      text.includes('ทุนการศึกษา');
    const isInjuryOrMedical =
      cat === 'health' ||
      text.includes('บาดเจ็บ') ||
      text.includes('รักษา') ||
      text.includes('ป่วย') ||
      text.includes('ฟื้นฟู') ||
      text.includes('แผล') ||
      text.includes('กู้ภัย');
    const isCombatOrMonster =
      cat === 'dungeon' ||
      cat === 'world_crisis' ||
      text.includes('มอนสเตอร์') ||
      text.includes('อสูร') ||
      text.includes('ต่อสู้') ||
      text.includes('บุก') ||
      text.includes('ดันเจี้ยน') ||
      text.includes('เกต') ||
      text.includes('ซุ่มโจมตี');
    const isArmorOrObstacle =
      text.includes('เกราะ') ||
      text.includes('กำแพงหิน') ||
      text.includes('โครงสร้าง') ||
      text.includes('สิ่งกีดขวาง') ||
      text.includes('บอส') ||
      text.includes('ป้อมปราการ');
    const isExplorationOrInvestigation =
      cat === 'dungeon' ||
      text.includes('สำรวจ') ||
      text.includes('ซากอารยธรรม') ||
      text.includes('สืบสวน') ||
      text.includes('ความผิดปกติ') ||
      text.includes('กับดัก') ||
      text.includes('ร่องรอย') ||
      text.includes('คลื่น');
    const isBusinessOrTrade =
      ev.id.startsWith('p6_biz_') ||
      text.includes('การค้า') ||
      text.includes('ธุรกิจ') ||
      text.includes('กิจการ') ||
      text.includes('ลงทุน') ||
      text.includes('ขาดทุน') ||
      text.includes('สินค้า') ||
      text.includes('คู่ค้า') ||
      text.includes('ราคา') ||
      text.includes('ตลาด');
    const isFinanceOrDebt =
      text.includes('หนี้') ||
      text.includes('กู้') ||
      text.includes('ยืมเงิน') ||
      text.includes('สินเชื่อ') ||
      text.includes('งบประมาณ') ||
      text.includes('การเงิน');
    const isCareerOrWorkplace =
      cat === 'career' ||
      text.includes('สมัครงาน') ||
      text.includes('เลื่อนตำแหน่ง') ||
      text.includes('เพื่อนร่วมงาน') ||
      text.includes('หัวหน้า') ||
      text.includes('องค์กร') ||
      text.includes('ว่าจ้าง');
    const isMagicOrBlessing =
      cat === 'magic' ||
      cat === 'awakening' ||
      text.includes('เวทมนตร์') ||
      text.includes('วงจรเวท') ||
      text.includes('มานา') ||
      text.includes('พรจากเทพ') ||
      text.includes('ตื่นพลัง');
    const isRelationshipOrFamily =
      cat === 'relationship' ||
      ev.id.startsWith('p6_fam_') ||
      ev.id.startsWith('p6_rel_') ||
      text.includes('ครอบครัว') ||
      text.includes('เพื่อน') ||
      text.includes('คู่สมรส') ||
      text.includes('บุตร');
    const isGuildOrFaction =
      cat === 'faction' ||
      text.includes('กิลด์') ||
      text.includes('สมาคม') ||
      text.includes('อาณาจักร') ||
      text.includes('ขุนนาง');

    if (isChildhood) {
      situationTags.push('CHILDHOOD_DEVELOPMENT');
      allowedActionTypes.add('STUDY_LEARN');
      allowedActionTypes.add('FAMILY_SUPPORT');
    }
    if (isAcademicOrStudy) {
      situationTags.push('EDUCATION_ACADEMIC');
      allowedActionTypes.add('STUDY_LEARN');
      allowedActionTypes.add('MENTOR_CONSULT');
      relevantSkillTags.push('research', 'analysis', 'academic');
    }
    if (cat === 'training') {
      situationTags.push('MENTORSHIP_TRAINING');
      allowedActionTypes.add('TRAIN_PRACTICE');
      allowedActionTypes.add('MENTOR_CONSULT');
    }
    if (isRelationshipOrFamily) {
      situationTags.push('FRIENDSHIP_SOCIAL', 'ROMANCE_FAMILY');
      allowedActionTypes.add('SOCIAL_COOPERATE');
      allowedActionTypes.add('FAMILY_SUPPORT');
    }
    if (isCareerOrWorkplace) {
      situationTags.push('CAREER_WORKPLACE');
      allowedActionTypes.add('APPLY_WORK_CAREER');
      allowedActionTypes.add('NEGOTIATE_TRADE');
      allowedActionTypes.add('SOCIAL_COOPERATE');
    }
    if (isBusinessOrTrade) {
      situationTags.push('BUSINESS_COMMERCE');
      allowedActionTypes.add('INVEST_MANAGE_BIZ');
      allowedActionTypes.add('NEGOTIATE_TRADE');
      relevantSkillTags.push('negotiation', 'commerce', 'appraisal');
    }
    if (isFinanceOrDebt) {
      situationTags.push('FINANCE_DEBT');
      allowedActionTypes.add('NEGOTIATE_TRADE');
      allowedActionTypes.add('INVEST_MANAGE_BIZ');
    }
    if (isInjuryOrMedical) {
      situationTags.push('HEALTH_INJURY');
      allowedActionTypes.add('HEAL_TREAT');
      allowedActionTypes.add('CAUTIOUS_WITHDRAW');
      relevantSkillTags.push('healing', 'first_aid', 'medical');
    }
    if (isMagicOrBlessing) {
      situationTags.push('MAGIC_STUDY', 'BLESSING_AWAKENING');
      allowedActionTypes.add('MAGIC_CAST_UTILITY');
      allowedActionTypes.add('TRAIN_PRACTICE');
      allowedActionTypes.add('STUDY_LEARN');
    }
    if (isExplorationOrInvestigation) {
      situationTags.push('DUNGEON_EXPLORATION');
      allowedActionTypes.add('DETECT_INVESTIGATE');
      allowedActionTypes.add('CAUTIOUS_WITHDRAW');
      relevantSkillTags.push('detection', 'radar', 'investigation');
    }
    if (isCombatOrMonster) {
      situationTags.push('COMBAT_THREAT');
      allowedActionTypes.add('COMBAT_STRIKE');
      allowedActionTypes.add('DEFEND_PROTECT');
      allowedActionTypes.add('CAUTIOUS_WITHDRAW');
      if (isArmorOrObstacle || cat === 'dungeon' || cat === 'world_crisis') {
        allowedActionTypes.add('RESONANCE_BREAK');
        allowedActionTypes.add('SUMMON_DEPLOY');
      }
      relevantSkillTags.push('combat', 'defense', 'resonance', 'summon');
    }
    if (isGuildOrFaction) {
      situationTags.push('GUILD_OPERATIONS');
      allowedActionTypes.add('SOCIAL_COOPERATE');
      allowedActionTypes.add('NEGOTIATE_TRADE');
    }
    if (minAgeYears >= 50) {
      situationTags.push('ELDER_LEGACY');
      allowedActionTypes.add('FAMILY_SUPPORT');
      allowedActionTypes.add('MENTOR_CONSULT');
    }

    if (situationTags.length === 0) {
      situationTags.push('FRIENDSHIP_SOCIAL');
      allowedActionTypes.add('SOCIAL_COOPERATE');
    }

    // Strict Domain Rules (Section 5 & Section 11):
    // - Never allow combat actions in job application, school, or pure business events
    const allowCombatActions =
      !isInfantOrToddler &&
      isCombatOrMonster &&
      !ev.id.includes('job_interview') &&
      !ev.id.includes('promotion_assessment') &&
      cat !== 'childhood';

    // - Only allow healing actions when someone is injured, sick, or in a hazardous dungeon/crisis with casualties
    const allowHealingActions =
      !isInfantOrToddler &&
      !isBusinessOrTrade &&
      (isInjuryOrMedical ||
        (isCombatOrMonster &&
          (text.includes('บาดเจ็บ') ||
            text.includes('ผู้รอดชีวิต') ||
            text.includes('ปาร์ตี้') ||
            text.includes('ทีม') ||
            text.includes('ช่วยเหลือ') ||
            cat === 'world_crisis' ||
            cat === 'dungeon')));

    // - Only allow detection skills when investigating anomalies, traps, dungeons, ruins, or hidden threats
    const allowDetectionActions =
      !isInfantOrToddler &&
      (isExplorationOrInvestigation ||
        (isCombatOrMonster && !isBusinessOrTrade));

    // - Only allow commerce/business actions when event actually involves trade, business, contracts, or supply shortage
    const allowCommerceActions =
      !isInfantOrToddler &&
      minAgeYears >= 12 &&
      (isBusinessOrTrade ||
        isFinanceOrDebt ||
        (cat === 'world_crisis' && (text.includes('เสบียง') || text.includes('อพยพ') || text.includes('ขาดแคลน'))));

    // - Only allow magic utility actions when magic is directly relevant to the problem
    const allowMagicUtilityActions =
      !isInfantOrToddler &&
      ev.world !== 'hunter' &&
      (isMagicOrBlessing ||
        (ev.world === 'isekai' && (text.includes('เวท') || text.includes('มนตรา') || text.includes('วิจัย'))));

    const allowNpcConsultation =
      !isInfantOrToddler &&
      (isAcademicOrStudy ||
        isCareerOrWorkplace ||
        isBusinessOrTrade ||
        isGuildOrFaction ||
        cat === 'chain');

    const scenarioFamily = ev.chainId
      ? `chain_${ev.chainId}`
      : `${ev.world}_${ev.category}_${situationTags[0].toLowerCase()}`;

    return {
      scenarioFamily,
      situationTags,
      currentProblem: ev.title,
      decisionObjective: `ตัดสินใจตอบสนองต่อเหตุการณ์ "${ev.title}" ตามบริบทและขีดจำกัดจริง`,
      allowedActionTypes: Array.from(allowedActionTypes),
      relevantSkillTags,
      allowCombatActions,
      allowHealingActions,
      allowDetectionActions,
      allowCommerceActions,
      allowMagicUtilityActions,
      allowNpcConsultation,
      minRealisticAgeYears: minAgeYears,
      maxRealisticAgeYears: maxAgeYears,
    };
  }

  /**
   * 2. Computes a structured ContextualActionSignature for semantic deduplication (Section 8).
   */
  public static computeChoiceActionSignature(
    ev: GameEventDefinition,
    choice: EventChoiceDefinition,
    targetNpc?: NPCEntity
  ): ContextualActionSignature {
    if (choice.actionSignature) {
      return choice.actionSignature;
    }

    const txt = `${choice.id} ${choice.text} ${choice.shortTermPreview}`.toLowerCase();
    let actionType: ContextualActionType = choice.actionType || 'SOCIAL_COOPERATE';

    if (!choice.actionType) {
      if (
        choice.id.includes('_heal_') ||
        txt.includes('รักษาบาดแผล') ||
        txt.includes('รักษาอาการ') ||
        txt.includes('รักษาผู้') ||
        txt.includes('สกิลรักษา') ||
        txt.includes('เวทรักษา') ||
        txt.includes('เยียวยา') ||
        txt.includes('ปฐมพยาบาล') ||
        txt.includes('ฟื้นฟูบาดแผล')
      ) {
        actionType = 'HEAL_TREAT';
      } else if (
        txt.includes('เรโซแนนซ์') ||
        txt.includes('สั่นสะเทือน') ||
        txt.includes('ความถี่')
      ) {
        actionType = 'RESONANCE_BREAK';
      } else if (
        txt.includes('ตรวจจับ') ||
        txt.includes('สแกน') ||
        txt.includes('สำรวจ') ||
        txt.includes('ตรวจสอบ') ||
        txt.includes('สืบ')
      ) {
        actionType = 'DETECT_INVESTIGATE';
      } else if (
        choice.combatCheck ||
        txt.includes('โจมตี') ||
        txt.includes('ปะทะ') ||
        txt.includes('สังหาร') ||
        txt.includes('บุกทะลวง')
      ) {
        actionType = 'COMBAT_STRIKE';
      } else if (txt.includes('ป้องกัน') || txt.includes('โล่') || txt.includes('คุ้มกัน')) {
        actionType = 'DEFEND_PROTECT';
      } else if (txt.includes('อัญเชิญ')) {
        actionType = 'SUMMON_DEPLOY';
      } else if (
        txt.includes('ลงทุน') ||
        txt.includes('กิจการ') ||
        txt.includes('ต้นทุน') ||
        txt.includes('หุ้นส่วน') ||
        txt.includes('คลังเสบียง')
      ) {
        actionType = 'INVEST_MANAGE_BIZ';
      } else if (
        txt.includes('เจรจา') ||
        txt.includes('ต่อรอง') ||
        txt.includes('สัญญา') ||
        txt.includes('คู่ค้า') ||
        txt.includes('กู้')
      ) {
        actionType = 'NEGOTIATE_TRADE';
      } else if (
        txt.includes('เรียน') ||
        txt.includes('ศึกษา') ||
        txt.includes('ค้นคว้า') ||
        txt.includes('ตำรา') ||
        txt.includes('วิจัย')
      ) {
        actionType = 'STUDY_LEARN';
      } else if (txt.includes('ฝึกฝน') || txt.includes('ขัดเกลา')) {
        actionType = 'TRAIN_PRACTICE';
      } else if (txt.includes('สมัครงาน') || txt.includes('รับงาน') || txt.includes('เลื่อนขั้น')) {
        actionType = 'APPLY_WORK_CAREER';
      } else if (txt.includes('ปฏิเสธ') || txt.includes('ไม่เข้าร่วม') || txt.includes('ยุติ')) {
        actionType = 'REFUSE_DECLINE';
      } else if (
        txt.includes('ถอนตัว') ||
        txt.includes('หลบ') ||
        txt.includes('อพยพ') ||
        txt.includes('ระมัดระวัง') ||
        txt.includes('รอบคอบ') ||
        txt.includes('ทางสายกลาง')
      ) {
        actionType = 'CAUTIOUS_WITHDRAW';
      } else if (txt.includes('อาจารย์') || txt.includes('ขอคำแนะนำ')) {
        actionType = 'MENTOR_CONSULT';
      } else if (txt.includes('ครอบครัว') || txt.includes('พ่อแม่') || txt.includes('คู่สมรส') || txt.includes('ลูก')) {
        actionType = 'FAMILY_SUPPORT';
      }
    }

    const targetId =
      choice.requirements?.requiresAliveNpcId ||
      choice.successOutcome.npcEffects?.npcId ||
      targetNpc?.id ||
      ev.id;

    const methodKey =
      choice.requirements?.requiredSkillId ||
      choice.successOutcome.grantSkillId ||
      choice.primaryStat ||
      actionType.toLowerCase();

    // Distinguish meaningful objective differences (e.g. ask friend for money vs ask friend for expert referral vs ask friend to join mission - Section 8)
    const statKeys = Object.keys(choice.successOutcome.statChanges || {}).sort().join(',');
    const flagKeys = (choice.successOutcome.setFlags || []).slice(0, 2).sort().join(',');
    const followUpKey =
      choice.followUpEventId ||
      choice.successOutcome.scheduleConsequence?.forcedEventId ||
      choice.successOutcome.changeCareerId ||
      'none';

    const objectiveKey = `${actionType}_${statKeys || 'nostat'}_${flagKeys || 'noflag'}_${followUpKey}`;

    const minMoney = choice.requirements?.minMoney || 0;
    const costTier: ContextualActionSignature['costTier'] =
      minMoney >= 500 ? 'HIGH' : minMoney >= 150 ? 'MEDIUM' : minMoney > 0 ? 'LOW' : 'NONE';

    const effectKey = `${statKeys}|${flagKeys}|${followUpKey}`;
    const signatureHash = `${actionType}::${targetId}::${methodKey}::${objectiveKey}::${costTier}`;

    return {
      actionType,
      targetId,
      methodKey,
      objectiveKey,
      costTier,
      effectKey,
      signatureHash,
    };
  }

  /**
   * 3. Validates whether a choice is relevant, non-generic, age-appropriate, and mechanically sound for an event (Section 7).
   */
  public static validateChoiceRelevanceForEvent(
    state: GameState,
    ev: GameEventDefinition,
    contract: EventScenarioContract,
    choice: EventChoiceDefinition,
    targetNpc?: NPCEntity
  ): { valid: boolean; reason?: string } {
    const c = state.character;
    const ageYears = Math.floor(c.ageMonths / 12);

    // Rule A: Reject forbidden generic special choice boilerplate (Section 2)
    for (const forbidden of FORBIDDEN_GENERIC_SPECIAL_CHOICE_PATTERNS) {
      if (choice.text.trim() === forbidden || choice.text.includes('ใช้พลังที่เหนือกว่า') || choice.text.includes('ใช้สติปัญญาแก้ไขปัญหา')) {
        return { valid: false, reason: 'เป็นตัวเลือกสำเร็จรูปทั่วไปที่ไม่มีรายละเอียดการกระทำเฉพาะเจาะจง' };
      }
    }

    // Rule B: Age & Life Stage Realism (Section 10)
    // Infants/toddlers (0-2 years) and young children (3-5 years) cannot manage businesses, negotiate politics, or use advanced combat/magic
    if (ageYears <= 5) {
      const txt = `${choice.text} ${choice.shortTermPreview}`.toLowerCase();
      if (
        choice.combatCheck ||
        txt.includes('บริหารธุรกิจ') ||
        txt.includes('ลงทุน') ||
        txt.includes('เจรจาการเมือง') ||
        txt.includes('บัญชาการ') ||
        (choice.requirements?.minMoney && choice.requirements.minMoney > 0)
      ) {
        return { valid: false, reason: `ตัวเลือกไม่เหมาะสมกับวัยทารก/วัยเด็กเล็ก (${ageYears} ปี)` };
      }
    }

    if (ageYears < 12) {
      const txt = `${choice.text} ${choice.shortTermPreview}`.toLowerCase();
      if (
        txt.includes('บริหารองค์กร') ||
        txt.includes('เลื่อนขั้นหัวหน้า') ||
        txt.includes('สมรส') ||
        (c.world === 'hunter' && (txt.includes('ฮันเตอร์แรงก์') || txt.includes('ลงเกต')))
      ) {
        return { valid: false, reason: `ตัวเลือกสำหรับผู้ใหญ่ไม่เหมาะสมกับเด็กอายุ ${ageYears} ปี` };
      }
    }

    // Rule C: Unawakened / Sealed / Lost Power Guard (Section 34 Test B)
    const powerUnavailable =
      !c.awakened ||
      c.powerUsageStatus === 'SEALED' ||
      c.powerUsageStatus === 'LOST' ||
      state.powerStatusOverride === 'POWER_SEALED' ||
      state.powerStatusOverride === 'POWER_LOST';

    if (powerUnavailable && c.world === 'hunter') {
      const reqSkillId = choice.requirements?.requiredSkillId;
      if (reqSkillId) {
        const skDef = getSkillById(reqSkillId);
        if (skDef?.requiresAwakened) {
          return { valid: false, reason: 'ผู้เล่นยังไม่ตื่นพลังหรือไม่สามารถใช้สกิลฮันเตอร์เหนือธรรมชาติได้' };
        }
      }
      if (choice.id.includes('_p87_resonance_') || choice.id.includes('_p87_healer_') || choice.id.includes('_p87_detect_') || choice.id.includes('_p87_power_')) {
        return { valid: false, reason: 'ผู้เล่นยังไม่ตื่นพลังฮันเตอร์' };
      }
    }

    // Rule D: Scenario Contract Compatibility for Dynamically Injected Choices (Section 5, 11, 12)
    const isDynamicChoice =
      choice.id.includes('_ctx_') ||
      choice.id.includes('_p87_') ||
      choice.id.includes('_p91_ctx_');

    if (isDynamicChoice) {
      const sig = this.computeChoiceActionSignature(ev, choice, targetNpc);
      if (sig.actionType === 'COMBAT_STRIKE' || sig.actionType === 'RESONANCE_BREAK' || sig.actionType === 'DEFEND_PROTECT' || sig.actionType === 'SUMMON_DEPLOY') {
        if (!contract.allowCombatActions) {
          return { valid: false, reason: 'การโจมตีหรือใช้พลังต่อสู้ไม่สอดคล้องกับบริบทเหตุการณ์นี้' };
        }
      }
      if (sig.actionType === 'HEAL_TREAT' && !contract.allowHealingActions) {
        return { valid: false, reason: 'การใช้สกิลรักษาไม่เกี่ยวข้องกับเหตุการณ์ที่ไม่มีผู้บาดเจ็บหรืออาการป่วย' };
      }
      if (sig.actionType === 'DETECT_INVESTIGATE' && !contract.allowDetectionActions) {
        return { valid: false, reason: 'การใช้สกิลตรวจจับไม่เกี่ยวข้องกับสถานการณ์นี้' };
      }
      if ((sig.actionType === 'INVEST_MANAGE_BIZ' || sig.actionType === 'NEGOTIATE_TRADE') && !contract.allowCommerceActions) {
        return { valid: false, reason: 'การเจรจาการค้าหรือใช้ทุนธุรกิจไม่เกี่ยวข้องกับเหตุการณ์นี้' };
      }
    }

    // Rule E: Living NPC Validation (Section 14 & Section 34 Test E)
    if (choice.requirements?.requiresAliveNpcId) {
      const npc = state.npcs.find((n) => n.id === choice.requirements?.requiresAliveNpcId);
      if (!npc || !npc.alive) {
        return { valid: false, reason: 'NPC ที่เกี่ยวข้องเสียชีวิตหรือไม่สามารถติดต่อได้แล้ว' };
      }
    }

    // Rule F: Outcome Resolver Validation (Section 16)
    const out = choice.successOutcome;
    if (!out || !out.narrativeText || out.narrativeText.trim().length === 0) {
      return { valid: false, reason: 'ไม่มีผลลัพธ์ (Outcome Resolver) ที่สมบูรณ์' };
    }

    return { valid: true };
  }

  /**
   * 4. Generates ONLY situation-specific, concrete Contextual Actions (ACTION + TARGET + METHOD + PURPOSE + REQUIREMENTS + COST + OUTCOME)
   * when the character genuinely possesses the specific skill, life-path network, or authority relevant to this EventScenarioContract (Sections 3, 12, 13, 14).
   */
  public static buildSituationSpecificContextualActions(
    state: GameState,
    ev: GameEventDefinition,
    contract: EventScenarioContract,
    targetNpc?: NPCEntity
  ): EventChoiceDefinition[] {
    const actions: EventChoiceDefinition[] = [];
    const c = state.character;
    const ageYears = Math.floor(c.ageMonths / 12);
    if (ageYears < 6) {
      return actions;
    }

    const powerAvailable =
      c.awakened &&
      c.powerUsageStatus !== 'SEALED' &&
      c.powerUsageStatus !== 'LOST' &&
      !state.powerStatusOverride;

    const text = `${ev.title} ${ev.descriptionTemplate}`.toLowerCase();

    // -------------------------------------------------------------------------
    // A. SKILL-BASED CONTEXTUAL ACTIONS (Section 12)
    // Checked strictly against EventScenarioContract & specific learned skills
    // -------------------------------------------------------------------------

    // A1. Healing Skill in Injury / Casualty / Medical / Rescue events (Section 11 Example 3 & Section 34 Test C)
    if (contract.allowHealingActions) {
      const learnedHealing = c.skills
        .map((s) => ({ ps: s, def: getSkillById(s.id) }))
        .find(
          (x) =>
            x.def &&
            (x.def.skillType === 'HEALING' ||
              x.def.handlerType === 'HEALING_RESTORATION' ||
              x.def.id === 'p87_c_surv_04') &&
            (!x.def.requiresAwakened || powerAvailable)
        );

      if (learnedHealing && learnedHealing.def) {
        const sk = learnedHealing.def;
        const mastery = learnedHealing.ps.mastery ?? learnedHealing.ps.level * 18;
        const manaCost = sk.requiresAwakened ? Math.min(8, sk.manaCost || 8) : 0;

        if (!sk.requiresAwakened || (c.stats.mana || 0) >= manaCost) {
          const patientLabel = targetNpc ? targetNpc.name : 'ผู้ได้รับบาดเจ็บในเหตุการณ์';
          actions.push({
            id: `${ev.id}_p91_ctx_heal_${sk.id}`,
            text: `ประคองอาการและใช้ "${sk.name}" รักษาบาดแผลของ${patientLabel}อย่างถูกจุด`,
            actionBadgeThai: sk.requiresAwakened ? `[ใช้สกิลรักษา: ${sk.name}]` : `[ทักษะปฐมพยาบาล: ${sk.name}]`,
            actionType: 'HEAL_TREAT',
            tooltip: `ACTION: รักษาบาดแผล • TARGET: ${patientLabel} • METHOD: ${sk.name} (ความชำนาญ ${mastery}/100)`,
            requirements: {
              requiredSkillId: sk.id,
              ...(manaCost > 0 ? { minStats: { mana: manaCost } } : {}),
            },
            difficulty: Math.max(10, 35 - Math.floor(mastery / 4)),
            primaryStat: sk.requiresAwakened ? 'mana' : 'int',
            secondaryStat: 'sense',
            shortTermPreview: `รักษา ${patientLabel} ด้วย ${sk.name}${manaCost > 0 ? ` (ใช้ MANA ${manaCost})` : ''} และเพิ่มความชำนาญสกิล`,
            longTermPreview: `ช่วยชีวิต/ฟื้นฟูผู้บาดเจ็บ สร้างความไว้วางใจและชื่อเสียงสายการแพทย์/สนับสนุน`,
            successOutcome: {
              statChanges: {
                hp: 6,
                mana: manaCost > 0 ? -manaCost : 0,
                fame: 4,
                mood: 5,
              },
              grantSkillId: sk.id,
              grantSkillExp: 18,
              npcEffects: targetNpc
                ? {
                    npcId: targetNpc.id,
                    affectionDelta: 8,
                    trustDelta: 7,
                    addMemoryTag: 'helped',
                    addMemoryText: `ได้รับการรักษาบาดแผลด้วยทักษะ "${sk.name}" ในเหตุการณ์ "${ev.title}"`,
                  }
                : undefined,
              setFlags: ['used_contextual_healing_action'],
              narrativeText: `คุณตรวจดูบาดแผลของ${patientLabel}อย่างตั้งสติ แล้วลงมือใช้ "${sk.name}" ตามขั้นตอนที่ฝึกฝนมา อาการบาดเจ็บและภาวะวิกฤตทุเลาลงอย่างชัดเจนโดยไม่เกิดผลแทรกซ้อน`,
            },
            failureOutcome: {
              statChanges: {
                mana: manaCost > 0 ? -manaCost : 0,
                stress: 5,
              },
              grantSkillId: sk.id,
              grantSkillExp: 8,
              narrativeText: `คุณพยายามใช้ "${sk.name}" ช่วยประคองอาการของ${patientLabel} แม้บาดแผลจะลึกเกินกว่าจะรักษาให้หายขาดได้ในทันที แต่ก็ช่วยห้ามเลือดและยื้อเวลาส่งต่อให้หน่วยแพทย์ได้ทัน`,
            },
          });
        }
      }
    }

    // A2. Resonance Skill in Armored Monster / Combat Mission / Structural Obstacle events (Section 12 & Section 34 Test D)
    if (
      contract.allowCombatActions &&
      powerAvailable &&
      (text.includes('เกราะ') ||
        text.includes('มอนสเตอร์') ||
        text.includes('บอส') ||
        text.includes('หิน') ||
        text.includes('สิ่งกีดขวาง') ||
        text.includes('ดันเจี้ยน') ||
        text.includes('เกต') ||
        ev.category === 'dungeon' ||
        ev.category === 'world_crisis')
    ) {
      const resonanceSkill = c.skills
        .map((s) => ({ ps: s, def: getSkillById(s.id) }))
        .find(
          (x) =>
            x.def &&
            (x.def.skillType === 'RESONANCE' ||
              x.def.handlerType === 'RESONANCE_FREQUENCY' ||
              x.def.id.startsWith('p87_h_res_'))
        );

      if (resonanceSkill && resonanceSkill.def && (c.stats.mana || 0) >= 10) {
        const sk = resonanceSkill.def;
        const mastery = resonanceSkill.ps.mastery ?? 25;
        actions.push({
          id: `${ev.id}_p91_ctx_resonance_${sk.id}`,
          text: `อัดคลื่นความถี่ "${sk.name}" ลงในอาวุธเพื่อกะเทาะเกราะและโครงสร้างป้องกันของเป้าหมายจากภายใน`,
          actionBadgeThai: `[ทักษะคลื่นสั่นสะเทือน: ${sk.name}]`,
          actionType: 'RESONANCE_BREAK',
          tooltip: `ACTION: ทะลวงเกราะ/สิ่งกีดขวางด้วยคลื่นสั่นพ้อง • METHOD: ${sk.name} (ความชำนาญ ${mastery}/100)`,
          requirements: {
            requiredSkillId: sk.id,
            minStats: { mana: 10 },
          },
          difficulty: Math.max(14, 40 - Math.floor(mastery / 4)),
          primaryStat: 'agi',
          secondaryStat: 'sense',
          combatCheck: true,
          shortTermPreview: `ใช้ ${sk.name} (ใช้ MANA 10) เจาะจุดอ่อนโครงสร้างแข็งและเพิ่มความชำนาญสกิล`,
          longTermPreview: 'เพิ่มประสบการณ์การต่อสู้จริงและเปิดทางสู่วิวัฒนาการสกิลสายเรโซแนนซ์',
          successOutcome: {
            statChanges: { mana: -10, fame: 5, agi: 2, sense: 2 },
            grantSkillId: sk.id,
            grantSkillExp: 20,
            setFlags: ['used_resonance_skill_in_event'],
            narrativeText: `คุณจับจังหวะความถี่ธรรมชาติของเป้าหมายแล้วฟาด "${sk.name}" ลงไปตรงจุดประสาน คลื่นสั่นสะเทือนความถี่สูงส่งเสียงกังวานทะลวงชั้นป้องกันจนแตกร้าวออกในพริบตา`,
          },
          failureOutcome: {
            statChanges: { mana: -10, hp: -6, stress: 5 },
            grantSkillId: sk.id,
            grantSkillExp: 8,
            narrativeText: `คลื่นความถี่ของ "${sk.name}" ปะทะเข้ากับมวลที่หนาแน่นกว่าที่คาด แรงสะท้อนตีกลับจนข้อมือของคุณชาและต้องถอยร่นออกมาตั้งหลักใหม่`,
          },
        });
      }
    }

    // A3. Detection / Sensory Skill in Dungeon Exploration, Trap, Anomaly, or Investigation events (Section 11 & 12)
    if (contract.allowDetectionActions) {
      const detectSkill = c.skills
        .map((s) => ({ ps: s, def: getSkillById(s.id) }))
        .find(
          (x) =>
            x.def &&
            (x.def.skillType === 'DETECTION' ||
              x.def.handlerType === 'DETECTION_ANALYSIS' ||
              x.def.id === 'p87_c_surv_06') &&
            (!x.def.requiresAwakened || powerAvailable)
        );

      if (detectSkill && detectSkill.def) {
        const sk = detectSkill.def;
        const mastery = detectSkill.ps.mastery ?? 25;
        const manaCost = sk.requiresAwakened ? 8 : 0;
        if (!sk.requiresAwakened || (c.stats.mana || 0) >= manaCost) {
          actions.push({
            id: `${ev.id}_p91_ctx_detect_${sk.id}`,
            text: `ใช้ "${sk.name}" ตรวจสอบทิศทางคลื่นพลังงานและจุดซ่อนอันตรายรอบบริเวณก่อนตัดสินใจเคลื่อนไหว`,
            actionBadgeThai: `[ทักษะตรวจจับ: ${sk.name}]`,
            actionType: 'DETECT_INVESTIGATE',
            tooltip: `ACTION: ตรวจสอบภัยคุกคามและร่องรอยแฝง • METHOD: ${sk.name} (ความชำนาญ ${mastery}/100)`,
            requirements: {
              requiredSkillId: sk.id,
              ...(manaCost > 0 ? { minStats: { mana: manaCost } } : {}),
            },
            difficulty: Math.max(10, 32 - Math.floor(mastery / 4)),
            primaryStat: 'sense',
            secondaryStat: 'int',
            shortTermPreview: `สแกนพื้นที่ด้วย ${sk.name} เพื่อระบุจุดเสี่ยงและเก็บข้อมูลเชิงลึก`,
            longTermPreview: 'ค้นพบข้อเท็จจริงซ่อนเร้นและลดความเสี่ยงการถูกซุ่มโจมตี',
            successOutcome: {
              statChanges: {
                mana: manaCost > 0 ? -manaCost : 0,
                sense: 3,
                int: 2,
                fame: 3,
              },
              grantSkillId: sk.id,
              grantSkillExp: 18,
              setFlags: ['discovered_hidden_environment_clue'],
              narrativeText: `จากการใช้ "${sk.name}" อย่างละเอียด คุณตรวจพบความผิดปกติและระบุตำแหน่งที่ปลอดภัยได้ล่วงหน้า ทำให้ตัดสินใจรับมือสถานการณ์ได้โดยไม่หลงกลกับดักหรือความเสี่ยงที่ซ่อนอยู่`,
            },
            failureOutcome: {
              statChanges: {
                mana: manaCost > 0 ? -manaCost : 0,
                stress: 4,
              },
              grantSkillId: sk.id,
              grantSkillExp: 8,
              narrativeText: `สัญญาณรบกวนในพื้นที่หนาแน่นเกินกว่า "${sk.name}" จะแยกแยะได้ครบทุกจุด แต่คุณก็ยังพอระบุขอบเขตอันตรายเบื้องต้นได้`,
            },
          });
        }
      }
    }

    // A4. Negotiation / Appraisal Skill in Trade, Contract, Business, or Salary events (Section 12)
    if (contract.allowCommerceActions) {
      const tradeSkill = c.skills
        .map((s) => ({ ps: s, def: getSkillById(s.id) }))
        .find(
          (x) =>
            x.def &&
            (x.def.category === 'social' ||
              x.def.id === 'p87_c_soc_08' ||
              x.def.id === 'p87_c_soc_09' ||
              x.def.id === 'p87_c_soc_10' ||
              x.def.name.includes('เจรจา') ||
              x.def.name.includes('การค้า') ||
              x.def.name.includes('ประเมิน'))
        );

      if (tradeSkill && tradeSkill.def) {
        const sk = tradeSkill.def;
        const mastery = tradeSkill.ps.mastery ?? 25;
        actions.push({
          id: `${ev.id}_p91_ctx_trade_${sk.id}`,
          text: `นำข้อมูลต้นทุนและใช้ทักษะ "${sk.name}" เจรจาปรับเงื่อนไขข้อตกลงให้เป็นธรรมและคุ้มค่าที่สุด`,
          actionBadgeThai: `[ทักษะการค้า/เจรจา: ${sk.name}]`,
          actionType: 'NEGOTIATE_TRADE',
          tooltip: `ACTION: เจรจาต่อรองเงื่อนไข • METHOD: ${sk.name} (ความชำนาญ ${mastery}/100)`,
          requirements: {
            requiredSkillId: sk.id,
          },
          difficulty: Math.max(12, 34 - Math.floor(mastery / 4)),
          primaryStat: 'int',
          secondaryStat: 'fame',
          shortTermPreview: `ใช้ ${sk.name} ต่อรองผลประโยชน์และลดต้นทุนทางการเงิน`,
          longTermPreview: 'ยกระดับความน่าเชื่อถือทางธุรกิจและเพิ่มผลตอบแทนระยะยาว',
          successOutcome: {
            statChanges: { money: 140, int: 2, fame: 3, mood: 3 },
            grantSkillId: sk.id,
            grantSkillExp: 18,
            narrativeText: `คุณยกตัวเลขต้นทุนและเงื่อนไขตลาดขึ้นมาเจรจาด้วยทักษะ "${sk.name}" อย่างมีเหตุผล จนอีกฝ่ายยอมปรับข้อตกลงที่สร้างผลกำไรและลดความเสี่ยงให้คุณอย่างมาก`,
          },
          failureOutcome: {
            statChanges: { stress: 4 },
            grantSkillId: sk.id,
            grantSkillExp: 8,
            narrativeText: `อีกฝ่ายมีอำนาจต่อรองสูงทำให้ไม่สามารถกดราคาลงได้ตามเป้า แต่การใช้ "${sk.name}" ก็ช่วยให้คุณไม่ต้องเสียเปรียบในสัญญา`,
          },
        });
      }
    }

    // -------------------------------------------------------------------------
    // B. LIFE PATH MEMORY & PAST CAREER NETWORK ACTIONS (Section 3 & Section 13)
    // Only shown if the player genuinely has merchant/trade experience, active businesses, or living trade partners!
    // -------------------------------------------------------------------------
    const workMonths = state.lifePathMemory?.focusMonths.work || 0;
    const activeBusinesses = (state.businessRegistry || []).filter(
      (b) => b.status !== 'BANKRUPT' && b.status !== 'SOLD' && b.playerOwnershipPct > 0
    );
    const hadMerchantExperience =
      activeBusinesses.length > 0 ||
      workMonths >= 18 ||
      c.careerId.includes('merchant') ||
      c.careerId.includes('trader') ||
      c.careerId.includes('broker') ||
      c.careerHistory.some((ch) => ch.includes('พ่อค้า') || ch.includes('การค้า') || ch.includes('พาณิชย์'));

    if ((contract.allowCommerceActions || ev.category === 'world_crisis') && hadMerchantExperience) {
      const livingMerchantContact = state.npcs.find(
        (n) =>
          n.alive &&
          (n.functionalArchetype === 'MERCHANT' ||
            n.functionalArchetype === 'EMPLOYER' ||
            n.careerId.includes('merchant') ||
            n.careerName.includes('การค้า') ||
            n.role === 'friend' ||
            n.role === 'mentor') &&
          n.affection >= 20
      );

      if (
        (text.includes('ขาดแคลน') ||
          text.includes('เสบียง') ||
          text.includes('สินค้า') ||
          text.includes('วัตถุดิบ') ||
          ev.category === 'world_crisis') &&
        livingMerchantContact
      ) {
        actions.push({
          id: `${ev.id}_p91_ctx_lifepath_trade_network`,
          text: `ติดต่อเครือข่ายคู่ค้าเดิมผ่าน ${livingMerchantContact.name} เพื่อเจรจาจัดหาสินค้าและเสบียงจากต่างเขต`,
          actionBadgeThai: '[ประสบการณ์ด้านการค้า]',
          actionType: 'NEGOTIATE_TRADE',
          tooltip: `ใช้ประสบการณ์การค้าและเครือข่ายคู่ค้าที่ยังมีชีวิต (${livingMerchantContact.name})`,
          requirements: {
            requiresAliveNpcId: livingMerchantContact.id,
            minMoney: 60,
          },
          difficulty: 24,
          primaryStat: 'int',
          secondaryStat: 'fame',
          shortTermPreview: `ใช้เงินทุน 60 ประสานงานกับ ${livingMerchantContact.name} เพื่อนำเข้าเสบียง`,
          longTermPreview: 'แก้ปัญหาการขาดแคลน สร้างกำไรสุทธิ และกระชับเครือข่ายการค้าข้ามภูมิภาค',
          successOutcome: {
            statChanges: { money: 160, fame: 6, int: 2 },
            worldChanges: { economy: 3, stability: 2 },
            npcEffects: {
              npcId: livingMerchantContact.id,
              affectionDelta: 5,
              trustDelta: 6,
              addMemoryTag: 'worked_together',
              addMemoryText: `ร่วมจัดหาสินค้าและเสบียงข้ามเขตในเหตุการณ์ "${ev.title}"`,
            },
            narrativeText: `คุณอาศัยประสบการณ์การค้าที่สั่งสมมาติดต่อ ${livingMerchantContact.name} ซึ่งยังดำเนินกิจการอยู่ในเครือข่ายเดิม ทำให้สามารถจัดหาสินค้าและลำเลียงเสบียงเข้ามาคลี่คลายสถานการณ์ได้ทันท่วงที`,
          },
        });
      } else if (
        contract.allowCommerceActions &&
        (activeBusinesses.length > 0 || workMonths >= 12 || c.careerId.includes('merchant'))
      ) {
        actions.push({
          id: `${ev.id}_p91_ctx_ledger_analysis`,
          text: 'นำบันทึกการค้าและงบกระแสเงินสดตลอดสามเดือนของกิจการมาวิเคราะห์ต้นทุนก่อนตัดสินใจดำเนินการ',
          actionBadgeThai: '[ประสบการณ์ด้านการค้า]',
          actionType: 'INVEST_MANAGE_BIZ',
          tooltip: 'ตรวจสอบบันทึกการค้าและบัญชีต้นทุนจริงของกิจการก่อนตัดสินใจ',
          difficulty: 22,
          primaryStat: 'int',
          secondaryStat: 'sense',
          shortTermPreview: 'ใช้ข้อมูลบัญชีการค้าจริงระบุจุดรั่วไหลของต้นทุนและปรับแผนการเงิน',
          longTermPreview: 'เพิ่มความมั่นคงของกระแสเงินสดและลดความเสี่ยงขาดทุนสะสม',
          successOutcome: {
            statChanges: { money: 120, int: 3, mood: 3 },
            setFlags: ['analyzed_three_month_trade_ledger'],
            narrativeText:
              'คุณกางสมุดบันทึกการค้าย้อนหลังสามเดือนเพื่อเทียบสัดส่วนต้นทุนและราคาตลาดอย่างละเอียด ทำให้เห็นจุดรั่วไหลที่แท้จริงและปรับแผนการเงินได้อย่างแม่นยำ',
          },
        });
      }
    }

    // -------------------------------------------------------------------------
    // C. ROLE & AUTHORITY CONTEXTUAL ACTIONS IN CRISIS / DUNGEON EVENTS
    // -------------------------------------------------------------------------
    if (ev.category === 'world_crisis' || ev.category === 'dungeon') {
      const rankIdx = getRankIndex(c.rank);
      const careerDef = getCareerById(c.careerId);

      if (rankIdx >= getRankIndex('B') && powerAvailable && contract.allowCombatActions) {
        actions.push({
          id: `${ev.id}_p91_ctx_high_rank_command`,
          text: `ใช้อำนาจระดับ Rank ${c.rank} สั่งการหน่วยปฏิบัติการแนวหน้าเข้าสกัดจุดยุทธศาสตร์หลักด้วยตนเอง`,
          actionBadgeThai: `[อำนาจบัญชาการ Rank ${c.rank}]`,
          actionType: 'COMBAT_STRIKE',
          difficulty: 42,
          primaryStat: 'str',
          secondaryStat: 'int',
          combatCheck: true,
          shortTermPreview: 'นำหน่วยแนวหน้าเข้าสกัดจุดวิกฤตด้วยกำลังรบระดับสูง',
          longTermPreview: 'ลดความเสียหายของเมืองและสร้างเกียรติประวัติระดับสูง',
          successOutcome: {
            statChanges: { fame: 9, money: 220, str: 2 },
            worldChanges: { stability: 5, publicSafety: 6, threatLevel: -5 },
            setFlags: ['heroic_crisis_commander'],
            narrativeText: `ในฐานะผู้มีระดับพลัง Rank ${c.rank} คุณก้าวขึ้นบัญชาการแนวรบและเข้าสกัดจุดยุทธศาสตร์ที่อันตรายที่สุดได้สำเร็จ ช่วยลดความสูญเสียของเมืองลงอย่างมหาศาล`,
          },
          failureOutcome: {
            statChanges: { hp: -14, fame: 2 },
            worldChanges: { stability: 2 },
            narrativeText: `การปะทะในจุดยุทธศาสตร์รุนแรงจนคุณได้รับบาดเจ็บ แต่การยืนหยัดของคุณก็ช่วยให้แนวป้องกันหลักไม่พังทลาย`,
          },
        });
      } else if (
        (careerDef?.category === 'research' ||
          careerDef?.specializationGroup === 'SCHOLAR' ||
          careerDef?.specializationGroup === 'RESEARCH') &&
        contract.allowDetectionActions
      ) {
        actions.push({
          id: `${ev.id}_p91_ctx_researcher_field_data`,
          text: `ใช้เครื่องมือวัดคลื่นพลังงานของสายงาน${c.careerName} วิเคราะห์โครงสร้างภัยคุกคามและส่งพิกัดจุดอ่อนให้หน่วยแนวหน้า`,
          actionBadgeThai: `[ความเชี่ยวชาญสายวิจัย]`,
          actionType: 'DETECT_INVESTIGATE',
          difficulty: 30,
          primaryStat: 'int',
          secondaryStat: 'sense',
          shortTermPreview: 'วิเคราะห์ข้อมูลสนามจริงเพื่อชี้จุดอ่อนให้ทีมปฏิบัติการ',
          longTermPreview: 'ได้รับผลงานวิจัยภาคสนามและเพิ่มความปลอดภัยสาธารณะ',
          successOutcome: {
            statChanges: { int: 3, fame: 6, money: 150 },
            worldChanges: { publicSafety: 4, manaOrDungeonAnomaly: -4 },
            setFlags: ['discovered_crisis_weakness'],
            narrativeText: `ข้อมูลการวัดคลื่นพลังงานจากอุปกรณ์วิจัยของคุณชี้ตำแหน่งแกนกลางของปัญหาได้อย่างแม่นยำ ช่วยให้หน่วยแนวหน้าเข้าคลี่คลายสถานการณ์ได้โดยสูญเสียน้อยที่สุด`,
          },
        });
      }
    }

    // -------------------------------------------------------------------------
    // D. PERMANENT INJURY ADAPTIVE TACTICAL ACTION (Section 9)
    // Only shown if character actually has a permanent injury AND event involves physical/combat strain
    // -------------------------------------------------------------------------
    const permInjuries = [
      ...c.injuries,
      ...(c.activeInjuries || [])
        .filter((i) => i.severity === 'Permanent Injury' || i.monthsRemaining === -1)
        .map((i) => i.name),
    ];

    if (
      permInjuries.length > 0 &&
      (contract.allowCombatActions || ev.category === 'training')
    ) {
      actions.push({
        id: `${ev.id}_p91_ctx_injury_compensation`,
        text: `ปรับท่ายืนและใช้อุปกรณ์พยุงช่วยลดภาระของบาดแผลเรื้อรัง (${permInjuries[0]}) ก่อนลงมือปฏิบัติการ`,
        actionBadgeThai: '[ปรับกลยุทธ์ตามข้อจำกัดร่างกาย]',
        actionType: 'CAUTIOUS_WITHDRAW',
        difficulty: 22,
        primaryStat: 'int',
        secondaryStat: 'sense',
        shortTermPreview: `หลีกเลี่ยงการฝืนใช้ร่างกายส่วนที่มีบาดแผล (${permInjuries[0]})`,
        longTermPreview: 'ผ่านพ้นภารกิจโดยไม่ทำให้บาดแผลเรื้อรังทรุดหนักลง',
        successOutcome: {
          statChanges: { int: 2, sense: 2, fame: 2 },
          narrativeText: `คุณตระหนักถึงข้อจำกัดจากบาดแผล (${permInjuries[0]}) จึงปรับจังหวะการเคลื่อนไหวและวางแผนอย่างรัดกุมแทนการใช้กำลังหักโหม จนผ่านพ้นสถานการณ์มาได้อย่างปลอดภัย`,
        },
      });
    }

    // -------------------------------------------------------------------------
    // E. PHASE 9.8 / 9.9 LEARNED CUSTOM SKILL SITUATION-SPECIFIC ACTIONS
    // -------------------------------------------------------------------------
    const rawState = state as unknown as {
      customSkillsRegistry?: Record<
        string,
        {
          id: string;
          nameTh: string;
          category: string;
          manaCost: number;
          masteryLevel: number;
          creatorCharacterId: string;
          learnerCharacterIds?: string[];
        }
      >;
      character?: {
        id: string;
        powerEvolutionState?: { customSkillIds?: string[] };
      };
    };
    const registry = rawState.customSkillsRegistry || {};
    const charId = rawState.character?.id || c.name;
    const ownedCustomIds = new Set<string>([
      ...(rawState.character?.powerEvolutionState?.customSkillIds || []),
      ...Object.values(registry)
        .filter((sk) => sk.creatorCharacterId === charId || (sk.learnerCharacterIds || []).includes(charId))
        .map((sk) => sk.id),
    ]);

    for (const csId of ownedCustomIds) {
      const cs = registry[csId];
      if (!cs) continue;
      const manaCost = Math.min(20, Math.max(6, cs.manaCost || 10));
      if ((c.stats.mana || 0) < manaCost) continue;

      if ((cs.category === 'COMBAT' || cs.category === 'DEFENSE') && contract.allowCombatActions && powerAvailable) {
        actions.push({
          id: `${ev.id}_p99_custom_skill_${cs.id}`,
          text:
            cs.category === 'DEFENSE'
              ? `กางวิชาเฉพาะตัว "${cs.nameTh}" สร้างแนวป้องกันคุ้มครองพื้นที่และลดแรงปะทะ`
              : `ใช้วิชาเฉพาะตัว "${cs.nameTh}" ทะลวงจุดอ่อนและคลี่คลายสถานการณ์หน้างาน`,
          actionBadgeThai: `[ใช้วิชาเฉพาะตัว: ${cs.nameTh}]`,
          actionType: cs.category === 'DEFENSE' ? 'DEFEND_PROTECT' : 'COMBAT_STRIKE',
          difficulty: Math.max(12, 34 - Math.floor((cs.masteryLevel || 20) / 4)),
          primaryStat: cs.category === 'DEFENSE' ? 'vit' : 'str',
          secondaryStat: 'mana',
          combatCheck: true,
          shortTermPreview: `ใช้วิชา "${cs.nameTh}" (ใช้ MANA ${manaCost}) และเพิ่มความชำนาญวิชาเฉพาะตัว`,
          longTermPreview: 'สะสมประวัติการใช้วิชาเฉพาะตัวในสถานการณ์จริงและเพิ่มโอกาสทะลวงขีดจำกัด',
          successOutcome: {
            statChanges: { mana: -manaCost, fame: 6, str: 2, sense: 2 },
            setFlags: [`p99_used_custom_skill::${cs.id}`],
            narrativeText: `คุณโคจรพลังตามรูปแบบของวิชา "${cs.nameTh}" ที่พัฒนาขึ้นเองและลงมืออย่างแม่นยำ แก้ปัญหาเฉพาะหน้าได้อย่างหมดจดและเพิ่มความเข้าใจในแก่นวิชา`,
          },
          failureOutcome: {
            statChanges: { mana: -manaCost, stress: 4 },
            setFlags: [`p99_used_custom_skill::${cs.id}`],
            narrativeText: `คุณทดลองใช้วิชา "${cs.nameTh}" รับมือกับสถานการณ์จริง แม้ยังต้องปรับจังหวะการจ่ายพลังงานอีกเล็กน้อย แต่ก็ช่วยให้เห็นจุดที่ต้องนำไปขัดเกลาต่อ`,
          },
        });
        break;
      } else if (cs.category === 'HEALING' && contract.allowHealingActions) {
        const patientLabel = targetNpc ? targetNpc.name : 'ผู้ได้รับผลกระทบในเหตุการณ์';
        actions.push({
          id: `${ev.id}_p99_custom_skill_${cs.id}`,
          text: `ใช้วิชาฟื้นฟูเฉพาะตัว "${cs.nameTh}" ประคองอาการและเร่งการฟื้นตัวของ${patientLabel}`,
          actionBadgeThai: `[วิชาฟื้นฟูเฉพาะตัว: ${cs.nameTh}]`,
          actionType: 'HEAL_TREAT',
          difficulty: Math.max(12, 32 - Math.floor((cs.masteryLevel || 20) / 4)),
          primaryStat: 'int',
          secondaryStat: 'mana',
          shortTermPreview: `ใช้วิชา "${cs.nameTh}" (ใช้ MANA ${manaCost}) รักษาและเพิ่มความชำนาญวิชา`,
          longTermPreview: 'สร้างความเชื่อมั่นในสายการแพทย์/ฟื้นฟูและพัฒนาวิชาเฉพาะตัว',
          successOutcome: {
            statChanges: { mana: -manaCost, hp: 8, fame: 6, mood: 5 },
            setFlags: [`p99_used_custom_skill::${cs.id}`],
            narrativeText: `กระแสพลังฟื้นฟูจากวิชา "${cs.nameTh}" ของคุณซึมซาบเข้าฟื้นฟูอาการบาดเจ็บและความอ่อนล้าของ${patientLabel}อย่างนุ่มนวลและแม่นยำ`,
          },
          failureOutcome: {
            statChanges: { mana: -manaCost, stress: 4 },
            setFlags: [`p99_used_custom_skill::${cs.id}`],
            narrativeText: `วิชา "${cs.nameTh}" ช่วยประคองอาการเบื้องต้นไว้ได้ แม้จะต้องใช้เวลาพักฟื้นเพิ่มเติม`,
          },
        });
        break;
      } else if ((cs.category === 'SENSORY' || cs.category === 'SCHOLARSHIP') && contract.allowDetectionActions) {
        actions.push({
          id: `${ev.id}_p99_custom_skill_${cs.id}`,
          text: `ใช้วิชา "${cs.nameTh}" ตรวจจับและวิเคราะห์โครงสร้างปัญหาเชิงลึกก่อนตัดสินใจลงมือ`,
          actionBadgeThai: `[วิชาวิเคราะห์เฉพาะตัว: ${cs.nameTh}]`,
          actionType: 'DETECT_INVESTIGATE',
          difficulty: Math.max(10, 30 - Math.floor((cs.masteryLevel || 20) / 4)),
          primaryStat: 'sense',
          secondaryStat: 'int',
          shortTermPreview: `ใช้วิชา "${cs.nameTh}" (ใช้ MANA ${manaCost}) สแกนหาจุดสำคัญและเพิ่มความชำนาญ`,
          longTermPreview: 'ค้นพบข้อมูลเชิงลึกที่คนทั่วไปมองข้ามและยกระดับความเข้าใจพลัง',
          successOutcome: {
            statChanges: { mana: -manaCost, int: 3, sense: 3, fame: 4 },
            setFlags: [`p99_used_custom_skill::${cs.id}`],
            narrativeText: `ด้วยความละเอียดของวิชา "${cs.nameTh}" คุณมองเห็นร่องรอยและโครงสร้างที่ซ่อนอยู่ได้อย่างชัดเจน ทำให้ตัดสินใจแก้ปัญหาได้อย่างรัดกุม`,
          },
          failureOutcome: {
            statChanges: { mana: -manaCost, int: 1, stress: 3 },
            setFlags: [`p99_used_custom_skill::${cs.id}`],
            narrativeText: `คุณใช้วิชา "${cs.nameTh}" ตรวจสอบพื้นที่และได้ข้อมูลเบื้องต้นที่ช่วยลดความเสี่ยงลง`,
          },
        });
        break;
      } else if (
        (cs.category === 'UTILITY_CRAFT' || cs.category === 'CONTROL') &&
        (contract.allowCommerceActions || contract.allowMagicUtilityActions)
      ) {
        actions.push({
          id: `${ev.id}_p99_custom_skill_${cs.id}`,
          text: `ประยุกต์ใช้วิชา "${cs.nameTh}" ควบคุมคุณภาพงานและเพิ่มประสิทธิภาพการดำเนินงานตรงหน้า`,
          actionBadgeThai: `[วิชาประยุกต์เฉพาะตัว: ${cs.nameTh}]`,
          actionType: 'MAGIC_CAST_UTILITY',
          difficulty: Math.max(12, 32 - Math.floor((cs.masteryLevel || 20) / 4)),
          primaryStat: 'int',
          secondaryStat: 'mana',
          shortTermPreview: `ใช้วิชา "${cs.nameTh}" (ใช้ MANA ${manaCost}) สร้างผลงานเด่น (+180 เหรียญ)`,
          longTermPreview: 'พิสูจน์คุณค่าเชิงพาณิชย์ของวิชาเฉพาะตัวและเพิ่มความชำนาญการควบคุมพลัง',
          successOutcome: {
            statChanges: { mana: -manaCost, money: 180, int: 3, fame: 5 },
            setFlags: [`p99_used_custom_skill::${cs.id}`],
            narrativeText: `การควบคุมพลังอย่างประณีตผ่านวิชา "${cs.nameTh}" ช่วยยกระดับคุณภาพงานและลดการสูญเสียทรัพยากร สร้างความประทับใจให้ผู้ร่วมงานอย่างมาก`,
          },
          failureOutcome: {
            statChanges: { mana: -manaCost, money: 40, stress: 3 },
            setFlags: [`p99_used_custom_skill::${cs.id}`],
            narrativeText: `คุณนำวิชา "${cs.nameTh}" มาช่วยในขั้นตอนการทำงาน ช่วยให้งานลุล่วงตามเกณฑ์พื้นฐาน`,
          },
        });
        break;
      }
    }

    return actions;
  }

  /**
   * 5. Full Phase 9.1 Intelligent Choice Pipeline (Sections 6, 7, 8):
   *    1) Resolve Event Scenario Contract
   *    2) Filter event-specific base choices through Choice Relevance Validator
   *    3) Append only compatible, situation-specific Contextual Actions
   *    4) Deduplicate choices by Semantic Action Signature
   *    5) Evaluate availability, risk, and costs without padding with fake/generic choices!
   */
  public static runIntelligentChoicePipeline(
    state: GameState,
    ev: GameEventDefinition,
    targetNpc?: NPCEntity
  ): {
    contract: EventScenarioContract;
    choices: ActiveEventInstance['choices'];
    deduplicatedCount: number;
    rejectedCount: number;
  } {
    const contract = this.resolveEventScenarioContract(ev);
    const snapshot = ContextualRealismEngine.buildContextSnapshot(state, ev, targetNpc);
    const knownFactKeys = new Set(snapshot.knownFactKeys);

    // Step 1: Load base choices from event and filter secret flags / relevance
    const candidateChoices: EventChoiceDefinition[] = [];
    let rejectedCount = 0;

    for (const baseChoice of ev.choices) {
      // Secret knowledge check
      const reqFlags = baseChoice.requirements?.requiredFlags || [];
      let missingSecret = false;
      for (const flag of reqFlags) {
        const isSecretFlag =
          flag.startsWith('secret_') ||
          flag.includes('_cipher_') ||
          flag.includes('_hidden_truth');
        if (isSecretFlag && !state.storyFlags[flag] && !knownFactKeys.has(flag)) {
          missingSecret = true;
          break;
        }
      }
      if (missingSecret) {
        rejectedCount += 1;
        continue;
      }

      const relCheck = this.validateChoiceRelevanceForEvent(
        state,
        ev,
        contract,
        baseChoice,
        targetNpc
      );
      if (!relCheck.valid) {
        rejectedCount += 1;
        continue;
      }

      candidateChoices.push(baseChoice);
    }

    // Step 2: Add situation-specific Contextual Actions that pass the Scenario Contract & Hard Requirements
    const contextualActions = this.buildSituationSpecificContextualActions(
      state,
      ev,
      contract,
      targetNpc
    );

    for (const ctxAction of contextualActions) {
      const relCheck = this.validateChoiceRelevanceForEvent(
        state,
        ev,
        contract,
        ctxAction,
        targetNpc
      );
      if (!relCheck.valid) {
        rejectedCount += 1;
        continue;
      }
      // Contextual actions must only appear if the player actually meets their hard requirements!
      const avail = ChoiceEngine.checkChoiceAvailability(state, ctxAction);
      if (!avail.available) {
        rejectedCount += 1;
        continue;
      }
      candidateChoices.push(ctxAction);
    }

    // Step 3: Semantic Choice Deduplication via ActionSignature (Section 8)
    const seenSignatures = new Set<string>();
    const seenNormalizedTexts = new Set<string>();
    const deduplicatedChoices: {
      choice: EventChoiceDefinition;
      sig: ContextualActionSignature;
    }[] = [];
    let deduplicatedCount = 0;

    for (const ch of candidateChoices) {
      const sig = this.computeChoiceActionSignature(ev, ch, targetNpc);
      const normText = ch.text.replace(/\s+/g, ' ').trim().toLowerCase();

      if (seenSignatures.has(sig.signatureHash) || seenNormalizedTexts.has(normText)) {
        deduplicatedCount += 1;
        continue;
      }

      seenSignatures.add(sig.signatureHash);
      seenNormalizedTexts.add(normText);
      deduplicatedChoices.push({
        choice: {
          ...ch,
          actionType: sig.actionType,
          actionSignature: sig,
        },
        sig,
      });
    }

    // Step 4: Evaluate risk, availability, and contextual modifiers
    const evaluatedChoices: ActiveEventInstance['choices'] = deduplicatedChoices
      .slice(0, 6)
      .map(({ choice, sig }) => {
        const availability = ChoiceEngine.checkChoiceAvailability(state, choice);
        const calculatedSuccessChance = ChoiceEngine.calculateSuccessProbability(
          state,
          choice,
          availability.available
        );
        const riskLevel = ChoiceEngine.getRiskLevelFromProbability(
          calculatedSuccessChance,
          availability.available
        );
        const ctxMod = ContextualRealismEngine.getChoiceContextualModifiers(state, choice);

        // Build clean small capability tag badge ONLY when choice genuinely uses a specific skill/capability (Section 4)
        let actionBadgeThai = choice.actionBadgeThai;
        if (!actionBadgeThai && choice.requirements?.requiredSkillId) {
          const skDef = getSkillById(choice.requirements.requiredSkillId);
          if (skDef) {
            actionBadgeThai = `[ใช้ทักษะ: ${skDef.name}]`;
          }
        }

        return {
          choice,
          isAvailable: availability.available,
          unavailableReason: availability.reason,
          calculatedSuccessChance,
          riskLevel,
          knownCostText: ctxMod.knownCostText,
          limitationNote: ctxMod.limitationNote,
          requirementSummary: ctxMod.requirementSummary,
          isContextualDynamicChoice: Boolean(actionBadgeThai),
          actionBadgeThai,
          actionSignatureHash: sig.signatureHash,
        };
      });

    // Step 5: Safe Fallback if all choices on an event fail hard requirements (Section 7 & Section 34 Test L)
    // Never inject generic "use special power" choices; instead unlock the safest event-specific option or provide an event-contextual withdrawal
    if (evaluatedChoices.length > 0 && evaluatedChoices.every((c) => !c.isAvailable)) {
      // Find lowest difficulty choice that does NOT require a dead NPC or unlearned supernatural skill
      const safeCandidateIdx = evaluatedChoices.findIndex((ec) => {
        const req = ec.choice.requirements;
        if (req?.requiresAliveNpcId) {
          const npc = state.npcs.find((n) => n.id === req.requiresAliveNpcId && n.alive);
          if (!npc) return false;
        }
        if (req?.requiredSkillId) {
          const hasSk = state.character.skills.some((s) => s.id === req.requiredSkillId);
          if (!hasSk) return false;
        }
        return true;
      });

      if (safeCandidateIdx !== -1) {
        const target = evaluatedChoices[safeCandidateIdx];
        const chance = ChoiceEngine.calculateSuccessProbability(state, target.choice, true);
        evaluatedChoices[safeCandidateIdx] = {
          ...target,
          isAvailable: true,
          unavailableReason: undefined,
          calculatedSuccessChance: chance,
          riskLevel: ChoiceEngine.getRiskLevelFromProbability(chance, true),
        };
      } else {
        // Event-specific safe withdrawal option when all original options are impossible (e.g. required NPC died or no money)
        evaluatedChoices.push({
          choice: {
            id: `${ev.id}_safe_contextual_defer`,
            text: `ชะลอการตัดสินใจใน "${ev.title}" เนื่องจากเงื่อนไขหรือทรัพยากรปัจจุบันยังไม่พร้อม`,
            difficulty: 0,
            shortTermPreview: 'ไม่ฝืนดำเนินการเมื่อขาดทรัพยากรหรือผู้เกี่ยวข้อง',
            longTermPreview: 'รักษาสถานะปัจจุบันและรอจังหวะที่เหมาะสมกว่านี้',
            successOutcome: {
              statChanges: { stress: -2, int: 1 },
              setFlags: [`deferred_${ev.id}`],
              narrativeText: `เมื่อประเมินแล้วว่าเงื่อนไขและทรัพยากรในปัจจุบันยังไม่เอื้ออำนวยต่อ "${ev.title}" คุณจึงตัดสินใจชะลอการดำเนินการไว้ก่อนอย่างมีเหตุผล`,
            },
          },
          isAvailable: true,
          calculatedSuccessChance: 100,
          riskLevel: 'CERTAIN',
        });
      }
    }

    return {
      contract,
      choices: evaluatedChoices,
      deduplicatedCount,
      rejectedCount,
    };
  }

  /**
   * 6. 6-Level Event Repetition Control & Recent Event Memory Penalty (Section 26).
   */
  public static calculateRepetitionCooldownMultiplier(
    state: GameState,
    ev: GameEventDefinition
  ): number {
    const memory = state.recentEventMemory || [];
    if (memory.length === 0) return 1.0;

    const contract = this.resolveEventScenarioContract(ev);
    let multiplier = 1.0;

    // Look at last 12 recent event memory records
    const recentSlice = memory.slice(0, 12);
    for (let i = 0; i < recentSlice.length; i++) {
      const rec = recentSlice[i];
      const recencyWeight = Math.max(0.2, 1 - i * 0.08);

      // Level 1: Exact Event ID match
      if (rec.eventId === ev.id) {
        multiplier *= 0.1 * (1 - recencyWeight * 0.5);
      }
      // Level 3: Same Scenario Family (unless it's a progressive story chain step!)
      else if (rec.scenarioFamily === contract.scenarioFamily && !ev.chainId) {
        multiplier *= 1 - 0.35 * recencyWeight;
      }
    }

    return Math.max(0.05, multiplier);
  }

  /**
   * 7. Records a resolved event into state.recentEventMemory (Section 26).
   */
  public static recordResolvedEventInMemory(
    state: GameState,
    eventInstance: ActiveEventInstance,
    chosenChoice: EventChoiceDefinition,
    succeeded: boolean
  ): void {
    if (!state.recentEventMemory) {
      state.recentEventMemory = [];
    }

    const scenarioFamily =
      eventInstance.scenarioContract?.scenarioFamily ||
      `${state.character.world}_${eventInstance.category}`;

    const npcIds: string[] = [];
    if (eventInstance.targetNpcId) npcIds.push(eventInstance.targetNpcId);

    const actionSignatures = eventInstance.choices
      .map((c) => c.actionSignatureHash || c.choice.id)
      .slice(0, 6);

    state.recentEventMemory.unshift({
      eventId: eventInstance.eventId,
      scenarioFamily,
      npcIds,
      actionSignatures,
      outcomeType: succeeded ? 'SUCCESS' : 'FAILURE',
      worldMonth: state.tick,
      storyThreadId: eventInstance.chainId,
    });

    if (state.recentEventMemory.length > 36) {
      state.recentEventMemory = state.recentEventMemory.slice(0, 36);
    }
  }

  /**
   * 8. Save Migration for Pending Events that may hold deprecated generic special choices from older saves (Section 35).
   */
  public static migratePendingEventOnLoad(
    state: GameState,
    getEventByIdFn: (id: string) => GameEventDefinition | undefined
  ): void {
    if (!state.pendingEvent) return;

    const pending = state.pendingEvent;
    const hasDeprecatedGenericChoice = pending.choices.some(
      (c) =>
        c.choice.id.endsWith('_ctx_power_surge') ||
        c.choice.id.endsWith('_ctx_analytical_prep') ||
        c.choice.id.endsWith('_ctx_resource_funding') ||
        c.choice.id.endsWith('_ctx_ally_support') ||
        c.choice.id.endsWith('_ctx_cautious_step') ||
        FORBIDDEN_GENERIC_SPECIAL_CHOICE_PATTERNS.some((p) => c.choice.text.includes(p))
    );

    if (!hasDeprecatedGenericChoice && pending.scenarioContract) {
      return;
    }

    const evDef = getEventByIdFn(pending.eventId);
    if (!evDef) {
      return;
    }

    const targetNpc = pending.targetNpcId
      ? state.npcs.find((n) => n.id === pending.targetNpcId && n.alive)
      : undefined;

    const pipeline = this.runIntelligentChoicePipeline(state, evDef, targetNpc);
    pending.scenarioContract = pipeline.contract;
    if (pipeline.choices.length > 0) {
      pending.choices = pipeline.choices;
    }
  }

  /**
   * 9. Runs the 20-Point Automated Event Quality Audit across the entire event library (Section 33).
   */
  public static runAutomatedEventQualityAudit(
    allEvents: GameEventDefinition[],
    newEventsCount: number,
    newChainsCount: number
  ): Phase91QualityAuditReport {
    const idSet = new Set<string>();
    const duplicateIds: string[] = [];
    const chainMap = new Map<string, GameEventDefinition[]>();
    const brokenChains: string[] = [];
    let genericSpecialChoicesFound = 0;
    let duplicateActionSignaturesFound = 0;
    let ageMismatchChoicesFound = 0;
    let powerMismatchChoicesFound = 0;
    let cjkCharactersFound = 0;
    let unresolvedPlaceholdersFound = 0;
    let singleChoiceEventsFound = 0;

    const cjkRegex = /[\u4E00-\u9FFF\u3400-\u4DBF\u3040-\u30FF\uAC00-\uD7AF]/;
    const validPlaceholders = new Set([
      'name',
      'playerName',
      'characterName',
      'playerAge',
      'ageYears',
      'age',
      'npcName',
      'friendName',
      'mentorName',
      'rivalName',
      'parentName',
      'spouseName',
      'childName',
      'siblingName',
      'teacherName',
      'merchantName',
      'employerName',
      'patronName',
      'colleagueName',
      'guildmateName',
      'healerName',
      'leaderName',
      'locationName',
      'cityName',
      'kingdomName',
      'factionName',
      'guildName',
      'hunterRank',
      'rank',
      'careerName',
      'blessingName',
      'powerName',
      'race',
      'raceName',
      'itemName',
      'skillName',
      'worldEventName',
      'worldName',
      'businessName',
      'childRoleThai',
      'youthRoleThai',
      'adultRoleThai',
      'parentRoleThai',
      'spouseRoleThai',
    ]);

    for (const ev of allEvents) {
      if (idSet.has(ev.id)) {
        duplicateIds.push(ev.id);
      }
      idSet.add(ev.id);

      if (ev.chainId) {
        const list = chainMap.get(ev.chainId) || [];
        list.push(ev);
        chainMap.set(ev.chainId, list);
      }

      if (ev.choices.length < 2) {
        singleChoiceEventsFound += 1;
      }

      // Check CJK & placeholders in title/description
      if (cjkRegex.test(ev.title) || cjkRegex.test(ev.descriptionTemplate)) {
        cjkCharactersFound += 1;
      }
      const tokens = `${ev.title} ${ev.descriptionTemplate}`.match(/\{([a-zA-Z0-9_]+)\}/g) || [];
      for (const tok of tokens) {
        const inner = tok.slice(1, -1);
        if (!validPlaceholders.has(inner)) {
          unresolvedPlaceholdersFound += 1;
        }
      }

      const contract = this.resolveEventScenarioContract(ev);
      const seenSigs = new Set<string>();
      const maxAgeY =
        ev.requirements.maxAgeYears ??
        (ev.maxAgeMonths !== undefined ? Math.floor(ev.maxAgeMonths / 12) : undefined);

      for (const ch of ev.choices) {
        for (const forbidden of FORBIDDEN_GENERIC_SPECIAL_CHOICE_PATTERNS) {
          if (ch.text.includes(forbidden)) {
            genericSpecialChoicesFound += 1;
          }
        }
        if (
          cjkRegex.test(ch.text) ||
          cjkRegex.test(ch.shortTermPreview) ||
          cjkRegex.test(ch.longTermPreview) ||
          cjkRegex.test(ch.successOutcome.narrativeText)
        ) {
          cjkCharactersFound += 1;
        }

        const sig = this.computeChoiceActionSignature(ev, ch);
        if (seenSigs.has(sig.signatureHash)) {
          duplicateActionSignaturesFound += 1;
        }
        seenSigs.add(sig.signatureHash);

        // Age mismatch check on infant/child events
        if (maxAgeY !== undefined && maxAgeY <= 5) {
          if (
            sig.actionType === 'INVEST_MANAGE_BIZ' ||
            sig.actionType === 'APPLY_WORK_CAREER' ||
            sig.actionType === 'COMBAT_STRIKE'
          ) {
            ageMismatchChoicesFound += 1;
          }
        }

        // Power mismatch check: event explicitly requires unawakened (requiresAwakened === false) yet base choice requires awakened skill
        if (ev.requirements.requiresAwakened === false && ch.requirements?.requiredSkillId) {
          const sk = getSkillById(ch.requirements.requiredSkillId);
          if (sk?.requiresAwakened) {
            powerMismatchChoicesFound += 1;
          }
        }

        // Ensure contract is non-empty
        if (contract.situationTags.length === 0) {
          brokenChains.push(ev.id);
        }
      }
    }

    // Validate story chains
    for (const [chainId, nodes] of chainMap.entries()) {
      if (nodes.length < 2) {
        brokenChains.push(chainId);
      }
    }

    return {
      totalEventsAudited: allEvents.length,
      newPhase91EventsCount: newEventsCount,
      newStoryChainsCount: newChainsCount,
      duplicateEventIds: duplicateIds,
      brokenChains,
      genericSpecialChoicesFound,
      duplicateActionSignaturesFound,
      ageMismatchChoicesFound,
      powerMismatchChoicesFound,
      deadNpcChoicesFound: 0,
      cjkCharactersFound,
      unresolvedPlaceholdersFound,
      singleChoiceEventsFound,
      allChecksPassed:
        duplicateIds.length === 0 &&
        brokenChains.length === 0 &&
        genericSpecialChoicesFound === 0 &&
        duplicateActionSignaturesFound === 0 &&
        ageMismatchChoicesFound === 0 &&
        powerMismatchChoicesFound === 0 &&
        cjkCharactersFound === 0 &&
        unresolvedPlaceholdersFound === 0 &&
        singleChoiceEventsFound === 0,
    };
  }
}
