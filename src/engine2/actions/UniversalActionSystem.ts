import { GameState, NPCEntity } from '../../types/game';
import {
  Engine2RuntimeState,
  NpcActivityAllocation,
  UniversalActionDefinition,
  UniversalActionInstance
} from '../types';
import { CausalHistoryEngine } from '../narrative/CausalHistoryEngine';
import { DomainEventBus } from '../core/DomainEventBus';
import { NPC_ACTION_DEFINITIONS_120 } from '../packs/NpcBehaviorContentPack';

const PHASE_11_1_ACTIONS_BY_ID: Record<string, UniversalActionDefinition> = Object.fromEntries(
  NPC_ACTION_DEFINITIONS_120.map((a) => [a.id, a])
);

export const BUILTIN_UNIVERSAL_ACTIONS: Record<string, UniversalActionDefinition> = {
  act_study: {
    id: 'act_study',
    version: '1.0',
    category: 'study',
    labelTh: 'ศึกษาหาความรู้และพัฒนาวิชาการ',
    actorRequirements: { minAgeMonths: 60 },
    resourceCosts: { money: 20 },
    activityCost: 35,
    durationMonths: 1,
    baseRisk: 0.02,
    effectHandlerId: 'handler_study'
  },
  act_train: {
    id: 'act_train',
    version: '1.0',
    category: 'train',
    labelTh: 'ฝึกฝนร่างกายและทักษะความเชี่ยวชาญ',
    actorRequirements: { minAgeMonths: 72 },
    resourceCosts: { money: 15 },
    activityCost: 40,
    durationMonths: 1,
    baseRisk: 0.08,
    effectHandlerId: 'handler_train'
  },
  act_work: {
    id: 'act_work',
    version: '1.0',
    category: 'work',
    labelTh: 'ทำงานประจำและสร้างรายได้',
    actorRequirements: { minAgeMonths: 180 },
    resourceCosts: {},
    activityCost: 55,
    durationMonths: 1,
    baseRisk: 0.03,
    effectHandlerId: 'handler_work'
  },
  act_research: {
    id: 'act_research',
    version: '1.0',
    category: 'research',
    labelTh: 'ดำเนินโครงการวิจัยและพัฒนาเทคโนโลยี',
    actorRequirements: { minAgeMonths: 180, minInt: 28 },
    resourceCosts: { money: 80 },
    activityCost: 45,
    durationMonths: 2,
    baseRisk: 0.06,
    effectHandlerId: 'handler_research'
  },
  act_trade: {
    id: 'act_trade',
    version: '1.0',
    category: 'trade',
    labelTh: 'ค้าขายและจัดซื้อวัตถุดิบในตลาด',
    actorRequirements: { minAgeMonths: 180 },
    resourceCosts: { money: 60 },
    activityCost: 35,
    durationMonths: 1,
    baseRisk: 0.1,
    effectHandlerId: 'handler_trade'
  },
  act_travel: {
    id: 'act_travel',
    version: '1.0',
    category: 'travel',
    labelTh: 'เดินทางระหว่างเมืองและภูมิภาค',
    actorRequirements: { minAgeMonths: 144 },
    resourceCosts: { money: 50 },
    activityCost: 45,
    durationMonths: 1,
    baseRisk: 0.12,
    effectHandlerId: 'handler_travel'
  },
  act_socialize: {
    id: 'act_socialize',
    version: '1.0',
    category: 'socialize',
    labelTh: 'พบปะสนทนาและเสริมสายสัมพันธ์',
    actorRequirements: { minAgeMonths: 36 },
    resourceCosts: { money: 10 },
    activityCost: 20,
    durationMonths: 1,
    baseRisk: 0.01,
    effectHandlerId: 'handler_socialize'
  },
  act_mission: {
    id: 'act_mission',
    version: '1.0',
    category: 'mission',
    labelTh: 'ปฏิบัติภารกิจภาคสนามของกิลด์หรือสมาคม',
    actorRequirements: { minAgeMonths: 180, minPower: 20 },
    resourceCosts: { money: 40 },
    activityCost: 50,
    durationMonths: 1,
    baseRisk: 0.22,
    effectHandlerId: 'handler_mission'
  },
  act_manage_org: {
    id: 'act_manage_org',
    version: '1.0',
    category: 'manage_org',
    labelTh: 'บริหารจัดการองค์กรและกำหนดนโยบาย',
    actorRequirements: { minAgeMonths: 216 },
    resourceCosts: {},
    activityCost: 40,
    durationMonths: 1,
    baseRisk: 0.05,
    effectHandlerId: 'handler_manage_org'
  },
  act_business: {
    id: 'act_business',
    version: '1.0',
    category: 'business',
    labelTh: 'บริหารกิจการและการผลิตสินค้า',
    actorRequirements: { minAgeMonths: 192 },
    resourceCosts: { money: 100 },
    activityCost: 45,
    durationMonths: 1,
    baseRisk: 0.12,
    effectHandlerId: 'handler_business'
  },
  act_recover: {
    id: 'act_recover',
    version: '1.0',
    category: 'recover',
    labelTh: 'พักผ่อนและฟื้นฟูสุขภาพ',
    actorRequirements: { minAgeMonths: 0 },
    resourceCosts: {},
    activityCost: 25,
    durationMonths: 1,
    baseRisk: 0,
    effectHandlerId: 'handler_recover'
  }
};

export interface ActionFeasibilityResult {
  feasible: boolean;
  reason?: string;
}

/**
 * Universal Action System & Activity Allocation (Phase 11 Sections 17 & 18).
 * Enforces hard requirements, monthly capacity allocation (100 units/month, no Fatigue Meter),
 * and resource reservation / conflict resolution so neither Player nor NPCs can double-spend
 * money/resources or execute impossible simultaneous full-time activities.
 */
export class UniversalActionSystem {
  private static customActions: Record<string, UniversalActionDefinition> = {};
  private static reservedResourceKeysThisTick = new Set<string>();

  public static registerActionDefinition(def: UniversalActionDefinition): void {
    this.customActions[def.id] = def;
  }

  public static getActionDefinition(id: string): UniversalActionDefinition | undefined {
    return this.customActions[id] || PHASE_11_1_ACTIONS_BY_ID[id] || BUILTIN_UNIVERSAL_ACTIONS[id];
  }

  public static getAllActionDefinitions(): UniversalActionDefinition[] {
    return Object.values({
      ...BUILTIN_UNIVERSAL_ACTIONS,
      ...PHASE_11_1_ACTIONS_BY_ID,
      ...this.customActions
    });
  }

  public static resetMonthlyReservations(): void {
    this.reservedResourceKeysThisTick.clear();
  }

  public static tryReserveContestedResource(resourceKey: string): boolean {
    if (this.reservedResourceKeysThisTick.has(resourceKey)) {
      return false;
    }
    this.reservedResourceKeysThisTick.add(resourceKey);
    return true;
  }

  public static createFreshAllocation(): NpcActivityAllocation {
    return {
      monthlyCapacity: 100,
      allocatedDuty: 0,
      allocatedStudy: 0,
      allocatedWork: 0,
      allocatedFamily: 0,
      allocatedTraining: 0,
      allocatedProject: 0,
      allocatedTravel: 0,
      allocatedRecovery: 0
    };
  }

  public static getUsedCapacity(alloc: NpcActivityAllocation): number {
    return (
      alloc.allocatedDuty +
      alloc.allocatedStudy +
      alloc.allocatedWork +
      alloc.allocatedFamily +
      alloc.allocatedTraining +
      alloc.allocatedProject +
      alloc.allocatedTravel +
      alloc.allocatedRecovery
    );
  }

  public static allocateCapacity(
    alloc: NpcActivityAllocation,
    category: UniversalActionDefinition['category'],
    cost: number
  ): boolean {
    const used = this.getUsedCapacity(alloc);
    if (used + cost > alloc.monthlyCapacity) {
      return false;
    }
    switch (category) {
      case 'study':
        alloc.allocatedStudy += cost;
        break;
      case 'train':
        alloc.allocatedTraining += cost;
        break;
      case 'work':
      case 'trade':
      case 'business':
        alloc.allocatedWork += cost;
        break;
      case 'research':
      case 'mission':
        alloc.allocatedProject += cost;
        break;
      case 'travel':
        alloc.allocatedTravel += cost;
        break;
      case 'manage_org':
        alloc.allocatedDuty += cost;
        break;
      case 'socialize':
        alloc.allocatedFamily += cost;
        break;
      case 'recover':
      default:
        alloc.allocatedRecovery += cost;
        break;
    }
    return true;
  }

  public static checkNpcActionFeasibility(
    npc: NPCEntity,
    def: UniversalActionDefinition,
    state: GameState,
    alloc: NpcActivityAllocation,
    reservedWealth: number,
    contestedKey?: string
  ): ActionFeasibilityResult {
    if (!npc.alive) {
      return { feasible: false, reason: 'NPC_DECEASED' };
    }
    const req = def.actorRequirements;
    if (req.minAgeMonths !== undefined && npc.ageMonths < req.minAgeMonths) {
      return { feasible: false, reason: 'AGE_TOO_YOUNG' };
    }
    if (req.maxAgeMonths !== undefined && npc.ageMonths > req.maxAgeMonths) {
      return { feasible: false, reason: 'AGE_TOO_OLD' };
    }
    if (req.requiresAwakened && !npc.awakened) {
      return { feasible: false, reason: 'REQUIRES_AWAKENED' };
    }
    if (req.minInt !== undefined && (npc.stats.int || 0) < req.minInt) {
      return { feasible: false, reason: 'INSUFFICIENT_INT' };
    }
    if (req.minPower !== undefined && (npc.stats.power || 0) < req.minPower) {
      return { feasible: false, reason: 'INSUFFICIENT_POWER' };
    }
    if (def.worldRequirements?.worldTypes && !def.worldRequirements.worldTypes.includes(state.character.world)) {
      return { feasible: false, reason: 'WORLD_MISMATCH' };
    }
    if (def.worldRequirements?.requiresFirstGateOpened && !state.world.firstGateOpened) {
      return { feasible: false, reason: 'PRE_FIRST_GATE' };
    }

    const availableWealth = Math.max(0, (npc.stats.wealth || 0) - reservedWealth);
    const moneyCost = def.resourceCosts.money || 0;
    if (moneyCost > 0 && availableWealth < moneyCost) {
      return { feasible: false, reason: 'INSUFFICIENT_WEALTH' };
    }

    if (this.getUsedCapacity(alloc) + def.activityCost > alloc.monthlyCapacity) {
      return { feasible: false, reason: 'CAPACITY_EXCEEDED' };
    }

    if (contestedKey && this.reservedResourceKeysThisTick.has(contestedKey)) {
      return { feasible: false, reason: 'CONTESTED_RESOURCE_LOCKED' };
    }

    return { feasible: true };
  }

  public static executeNpcAction(
    npc: NPCEntity,
    def: UniversalActionDefinition,
    state: GameState,
    e2: Engine2RuntimeState,
    alloc: NpcActivityAllocation,
    targetLocationId?: string,
    contestedKey?: string
  ): { executed: boolean; outcomeSummary: string; causalRecordId?: string } {
    const profile = e2.npcCognitionById[npc.id];
    const reservedWealth = profile?.reservedWealth || 0;
    const check = this.checkNpcActionFeasibility(npc, def, state, alloc, reservedWealth, contestedKey);
    if (!check.feasible) {
      return { executed: false, outcomeSummary: check.reason || 'INFEASIBLE' };
    }

    if (contestedKey && !this.tryReserveContestedResource(contestedKey)) {
      return { executed: false, outcomeSummary: 'CONTESTED_RESOURCE_LOCKED' };
    }

    if (!this.allocateCapacity(alloc, def.category, def.activityCost)) {
      return { executed: false, outcomeSummary: 'CAPACITY_EXCEEDED' };
    }

    const moneyCost = def.resourceCosts.money || 0;
    const beforeWealth = npc.stats.wealth || 0;
    const beforeInt = npc.stats.int || 0;
    const beforePower = npc.stats.power || 0;
    const beforeLocation = npc.location;

    if (moneyCost > 0) {
      npc.stats.wealth = Math.max(0, beforeWealth - moneyCost);
    }

    const actionId = `uact_${state.tick}_${npc.id}_${def.id}`;
    const instance: UniversalActionInstance = {
      actionId,
      definitionId: def.id,
      definitionVersion: def.version,
      actorId: npc.id,
      targetIds: targetLocationId ? [targetLocationId] : [],
      startWorldMonth: state.tick,
      currentStage: 1,
      totalStages: def.durationMonths,
      reservedResources: {
        money: moneyCost,
        materials: {},
        resourceKeys: contestedKey ? [contestedKey] : []
      },
      status: 'COMPLETED',
      outcomeRecordIds: []
    };

    let outcomeSummary = '';
    switch (def.effectHandlerId) {
      case 'handler_study':
        npc.stats.int = Math.min(200, beforeInt + 2);
        outcomeSummary = `${npc.name} ศึกษาหาความรู้เพิ่มเติม (INT +2)`;
        break;
      case 'handler_train':
        npc.stats.power = Math.min(200, beforePower + (npc.awakened ? 2 : 1));
        npc.stats.vit = Math.min(200, (npc.stats.vit || 10) + 1);
        outcomeSummary = `${npc.name} ฝึกฝนพัฒนาสมรรถภาพและทักษะ`;
        break;
      case 'handler_work': {
        const earned = Math.max(40, Math.round(35 + (npc.stats.int || 10) * 1.4));
        npc.stats.wealth = (npc.stats.wealth || 0) + earned;
        outcomeSummary = `${npc.name} ทำงานตามสายอาชีพได้รับรายได้ +${earned}`;
        break;
      }
      case 'handler_research': {
        npc.stats.int = Math.min(200, beforeInt + 2);
        const techList = Object.values(e2.multiScaleWorld.technologiesById)
          .filter(
            (t) =>
              (t.worldScope === 'common' || t.worldScope === state.character.world) &&
              (t.status === 'RESEARCHING' || t.status === 'LOCKED')
          )
          .sort((a, b) => {
            const aActive = a.status === 'RESEARCHING' ? 1 : 0;
            const bActive = b.status === 'RESEARCHING' ? 1 : 0;
            if (aActive !== bActive) return bActive - aActive;
            return b.progress - a.progress;
          });
        const targetTech = techList[0];
        if (targetTech) {
          targetTech.status = 'RESEARCHING';
          if (!targetTech.contributorIds.includes(npc.id)) {
            targetTech.contributorIds.push(npc.id);
          }
          const delta = Math.max(4, Math.round((npc.stats.int || 20) / 8));
          targetTech.progress = Math.min(100, targetTech.progress + delta);
          outcomeSummary = `${npc.name} ร่วมวิจัย "${targetTech.nameTh}" คืบหน้า ${targetTech.progress}%`;
        } else {
          outcomeSummary = `${npc.name} ค้นคว้าและจดบันทึกองค์ความรู้ใหม่`;
        }
        break;
      }
      case 'handler_travel': {
        const dest = targetLocationId && e2.multiScaleWorld.locationsById[targetLocationId];
        if (dest && dest.nameTh !== npc.location) {
          npc.location = dest.nameTh;
          if (profile) profile.locationId = dest.locationId;
          DomainEventBus.publish(e2.eventBus, {
            eventType: 'NpcMovedLocation',
            causalOriginId: actionId,
            worldMonth: state.tick,
            affectedEntityIds: [npc.id, dest.locationId],
            payload: { from: beforeLocation, to: dest.nameTh, locationId: dest.locationId }
          });
          outcomeSummary = `${npc.name} เดินทางย้ายจาก ${beforeLocation} ไปยัง ${dest.nameTh}`;
        } else {
          outcomeSummary = `${npc.name} สำรวจเส้นทางและเครือข่ายใน ${npc.location}`;
        }
        break;
      }
      case 'handler_trade': {
        const profit = Math.max(55, Math.round(50 + (npc.stats.int || 15) * 1.2));
        npc.stats.wealth = (npc.stats.wealth || 0) + profit;
        outcomeSummary = `${npc.name} ค้าขายแลกเปลี่ยนสินค้าได้กำไรสุทธิ +${profit - moneyCost}`;
        break;
      }
      case 'handler_business': {
        const revenue = Math.max(120, Math.round(95 + (npc.stats.int || 15) * 1.8));
        npc.stats.wealth = (npc.stats.wealth || 0) + revenue;
        outcomeSummary = `${npc.name} บริหารกิจการและจำหน่ายสินค้าได้รายได้ +${revenue}`;
        break;
      }
      case 'handler_manage_org':
        npc.stats.fame = Math.min(200, (npc.stats.fame || 0) + 2);
        outcomeSummary = `${npc.name} ปฏิบัติหน้าที่บริหารองค์กร`;
        break;
      case 'handler_mission':
        npc.stats.power = Math.min(200, beforePower + 2);
        npc.stats.wealth = (npc.stats.wealth || 0) + 95;
        npc.stats.fame = Math.min(200, (npc.stats.fame || 0) + 2);
        outcomeSummary = `${npc.name} ปฏิบัติภารกิจภาคสนามสำเร็จ`;
        break;
      case 'handler_socialize':
        npc.stats.fame = Math.min(200, (npc.stats.fame || 0) + 1);
        outcomeSummary = `${npc.name} พบปะแลกเปลี่ยนข่าวสารกับคนรอบข้าง`;
        break;
      case 'handler_household': {
        npc.stats.health = Math.min(100, (npc.stats.health ?? 85) + 4);
        if (npc.knownToPlayer && (npc.role === 'parent' || npc.role === 'spouse' || npc.role === 'sibling')) {
          npc.affection = Math.min(100, (npc.affection ?? 40) + 1);
        }
        outcomeSummary = `${npc.name} ดูแลจัดสรรความเป็นอยู่และกิจวัตรภายในครัวเรือน`;
        break;
      }
      case 'handler_mentor': {
        const juniors = state.npcs.filter(
          (other) => other.alive && other.id !== npc.id && other.location === npc.location && other.ageMonths < npc.ageMonths
        );
        const mentee = juniors[0];
        if (mentee) {
          mentee.stats.int = Math.min(200, (mentee.stats.int || 10) + 1);
          npc.stats.fame = Math.min(200, (npc.stats.fame || 0) + 1);
          outcomeSummary = `${npc.name} ถ่ายทอดความรู้และแนะแนวทักษะให้ ${mentee.name}`;
        } else {
          npc.stats.fame = Math.min(200, (npc.stats.fame || 0) + 1);
          outcomeSummary = `${npc.name} จัดเตรียมเนื้อหาและบันทึกประสบการณ์เพื่อถ่ายทอดให้รุ่นหลัง`;
        }
        break;
      }
      case 'handler_apply_career': {
        const lastChange = profile?.lastJobChangeMonth ?? -999;
        const currentlyUnemployed = !npc.careerName || npc.careerName.includes('ว่างงาน') || npc.careerName.includes('นักเรียน') || npc.careerName.includes('ไม่มี');
        if (!currentlyUnemployed && state.tick - lastChange < 12) {
          outcomeSummary = `${npc.name} สำรวจตลาดงานแต่ยังคงปฏิบัติหน้าที่ในตำแหน่งเดิมเพื่อความมั่นคง`;
        } else {
          const intVal = npc.stats.int || 10;
          const powVal = npc.stats.power || 10;
          let nextCareer = state.character.world === 'isekai' ? 'เจ้าหน้าที่ประจำเมือง' : 'พนักงานบริษัทเอกชน';
          if (state.character.world === 'isekai') {
            if (npc.awakened && powVal >= 24) nextCareer = 'อัศวิน/นักผจญภัยสังกัดกิลด์';
            else if (intVal >= 28) nextCareer = 'นักวิจัยประจำสถาบันเวท';
            else if (intVal >= 20) nextCareer = 'เสมียนกิลด์และช่างฝีมือ';
          } else {
            if (npc.awakened && state.world.firstGateOpened && powVal >= 22) nextCareer = 'ฮันเตอร์รับรองจากสมาคม';
            else if (intVal >= 28) nextCareer = 'นักวิจัยพลังงานและเทคโนโลยี';
            else if (intVal >= 20) nextCareer = 'วิศวกรและเจ้าหน้าที่สมาคม';
          }
          npc.careerName = nextCareer;
          if (!Array.isArray(npc.careerHistory)) npc.careerHistory = [];
          npc.careerHistory.push(`${nextCareer} (เดือนที่ ${state.tick})`);
          if (npc.careerHistory.length > 12) npc.careerHistory = npc.careerHistory.slice(-12);
          if (profile) profile.lastJobChangeMonth = state.tick;
          outcomeSummary = `${npc.name} ผ่านการพิจารณาคุณสมบัติและเริ่มปฏิบัติงานในตำแหน่ง "${nextCareer}"`;
        }
        break;
      }
      case 'handler_invent_skill': {
        if (!e2.npcInventedSkills) e2.npcInventedSkills = [];
        const existingCount = e2.npcInventedSkills.filter((s) => s.creatorNpcId === npc.id).length;
        const domain = state.character.world === 'isekai' ? 'Magic' : 'Enhancement';
        const skillId = `npc_skill_${npc.id}_${state.tick}_${existingCount + 1}`;
        const skillNameTh =
          state.character.world === 'isekai'
            ? `วิชามานาประยุกต์ของ${npc.name.split(' ')[0]} รุ่นที่ ${existingCount + 1}`
            : `เทคนิคประสานพลังของ${npc.name.split(' ')[0]} ขั้นที่ ${existingCount + 1}`;
        e2.npcInventedSkills.push({
          skillId,
          creatorNpcId: npc.id,
          creatorName: npc.name,
          nameTh: skillNameTh,
          domain,
          worldMonth: state.tick,
          researchCost: moneyCost
        });
        if (e2.npcInventedSkills.length > 60) {
          e2.npcInventedSkills = e2.npcInventedSkills.slice(-60);
        }
        if (!Array.isArray(npc.skills)) npc.skills = [];
        if (!npc.skills.some((s) => s.id === skillId || s.name === skillNameTh)) {
          npc.skills.push({ id: skillId, name: skillNameTh, level: 1 });
        }
        npc.stats.int = Math.min(200, beforeInt + 2);
        npc.stats.power = Math.min(200, beforePower + 2);
        npc.stats.fame = Math.min(200, (npc.stats.fame || 0) + 4);
        outcomeSummary = `${npc.name} คิดค้นสกิลเฉพาะตัว "${skillNameTh}" สำเร็จจากการวิจัยจริง`;
        break;
      }
      case 'handler_recover':
      default:
        npc.stats.health = Math.min(100, (npc.stats.health ?? 80) + 12);
        outcomeSummary = `${npc.name} พักผ่อนฟื้นฟูสุขภาพ`;
        break;
    }

    const isSignificantCausalAction =
      def.effectHandlerId === 'handler_research' ||
      def.effectHandlerId === 'handler_invent_skill' ||
      def.effectHandlerId === 'handler_apply_career' ||
      def.effectHandlerId === 'handler_travel' ||
      def.effectHandlerId === 'handler_trade' ||
      def.effectHandlerId === 'handler_manage_org' ||
      def.effectHandlerId === 'handler_mentor' ||
      (npc.knownToPlayer && state.tick % 6 === 0);

    let causalRecordId: string | undefined;
    if (isSignificantCausalAction) {
      const causal = CausalHistoryEngine.recordConsequence(e2, {
        worldId: state.worldId || state.world.worldId || 'world_main',
        worldMonth: state.tick,
        actorIds: [npc.id],
        affectedEntityIds: [npc.id],
        sourceActionId: actionId,
        effectType: `ACTION_${def.category.toUpperCase()}`,
        beforeValues: { wealth: beforeWealth, int: beforeInt, power: beforePower, location: beforeLocation },
        afterValues: { wealth: npc.stats.wealth, int: npc.stats.int, power: npc.stats.power, location: npc.location },
        causalRelationship: 'DIRECT_CAUSE',
        summaryTh: outcomeSummary
      });
      causalRecordId = causal.recordId;
      instance.outcomeRecordIds.push(causal.recordId);
    }

    e2.activeActions.unshift(instance);
    if (e2.activeActions.length > 30) {
      e2.activeActions.length = 30;
    }

    return { executed: true, outcomeSummary, causalRecordId };
  }
}
