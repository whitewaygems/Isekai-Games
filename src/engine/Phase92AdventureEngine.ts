import {
  ActiveWorldGateInstance,
  BossEncounterDefinition,
  DungeonEnvironmentDefinition,
  DungeonEnvironmentType,
  DungeonExpeditionReport,
  EquipmentItem,
  GameState,
  MissionCombatOutcomeCode,
  MissionDefinition,
  MissionHistoryRecord,
  MissionInstance,
  MissionParticipantBinding,
  MissionStageKey,
  MonsterDefinition,
  MonsterFamilyType,
  NPCEntity,
  PartyRoleType,
  PlayerCharacter,
  RankTier,
} from '../types/game';
import { SeededRNG } from '../utils/rng';
import { getRankIndex } from '../data/common';
import { getSkillById } from '../data/skills';
import { getCareerById } from '../data/careers';
import {
  BOSS_BY_ID,
  ENVIRONMENT_BY_ID,
  MISSION_TEMPLATE_BY_ID,
  MONSTER_BY_ID,
  PHASE92_BOSS_ENCOUNTERS,
  PHASE92_DUNGEON_ENVIRONMENTS,
  PHASE92_EQUIPMENT_BY_ID,
  PHASE92_EQUIPMENT_ITEMS,
  PHASE92_MISSION_TEMPLATES,
  PHASE92_MONSTERS,
} from '../data/adventure/phase92Catalog';
import { ISEKAI_SHOP_EQUIPMENT } from '../data/isekai';
import { HUNTER_SHOP_EQUIPMENT } from '../data/hunter';
import { CharacterEngine } from './CharacterEngine';
import { RPGProgressionEngine } from './RPGProgressionEngine';
import { Phase98APowerEvolutionEngine } from './Phase98APowerEvolutionEngine';
import { Phase98BCustomSkillEngine } from './Phase98BCustomSkillEngine';
import { ChoiceEngine } from './ChoiceEngine';
import { WorldGenesisEngine } from './WorldGenesisEngine';
import { NPCSimulationEngine } from './NPCSimulationEngine';
import { DeathEngine } from './DeathEngine';
import { CombatResolutionEngine } from './CombatResolutionEngine';

export const MISSION_STAGE_SEQUENCE: MissionStageKey[] = [
  'BRIEFING',
  'PREPARATION',
  'ENTRY',
  'EXPLORATION',
  'ENCOUNTER',
  'COMPLICATION',
  'MAIN_OBJECTIVE',
  'EXTRACTION',
  'AFTERMATH',
];

export const MISSION_STAGE_LABELS_TH: Record<MissionStageKey, string> = {
  BRIEFING: '1. รับบรีฟและประเมินข้อมูล (Briefing)',
  PREPARATION: '2. เตรียมทีมและเสบียง (Preparation)',
  ENTRY: '3. เข้าสู่พื้นที่ปฏิบัติการ (Entry)',
  EXPLORATION: '4. สำรวจเส้นทางและตรวจจับ (Exploration)',
  ENCOUNTER: '5. ปะทะมอนสเตอร์/อุปสรรคด่านหน้า (Encounter)',
  COMPLICATION: '6. เหตุแทรกซ้อนและทางแยกยุทธวิธี (Complication)',
  MAIN_OBJECTIVE: '7. เป้าหมายหลัก / ห้องบอส (Main Objective)',
  EXTRACTION: '8. ถอนกำลังและลำเลียงผลลัพธ์ (Extraction)',
  AFTERMATH: '9. สรุปผลและแบ่งรางวัล (Aftermath)',
};

export const PARTY_ROLE_LABELS_TH: Record<PartyRoleType, string> = {
  Leader: 'หัวหน้าทีม (Leader)',
  Fighter: 'แนวหน้าจู่โจม (Fighter)',
  Tank: 'แนวป้องกัน (Tank)',
  Assassin: 'ลอบเร้นสังหาร (Assassin)',
  Ranger: 'ลาดตระเวนระยะไกล (Ranger)',
  Mage: 'จอมเวททำลายล้าง (Mage)',
  Healer: 'ผู้รักษา (Healer)',
  Support: 'ผู้สนับสนุนและบัฟ (Support)',
  Sensor: 'ผู้ตรวจจับมานา/กับดัก (Sensor)',
  Summoner: 'ผู้อัญเชิญ (Summoner)',
  Researcher: 'นักวิจัยภาคสนาม (Researcher)',
  Porter: 'ผู้แบกสัมภาระและกู้เก็บ (Porter)',
};

export const ALL_12_PARTY_ROLES: PartyRoleType[] = [
  'Leader',
  'Fighter',
  'Tank',
  'Assassin',
  'Ranger',
  'Mage',
  'Healer',
  'Support',
  'Sensor',
  'Summoner',
  'Researcher',
  'Porter',
];

export const COMBAT_OUTCOME_LABELS_TH: Record<MissionCombatOutcomeCode, string> = {
  FLAWLESS_SUCCESS: 'ชนะไร้รอยขีดข่วน (Flawless Success)',
  COSTLY_SUCCESS: 'ชนะแต่สิ้นเปลืองเสบียงหนัก (Costly Success)',
  SUCCESS_WITH_INJURY: 'ชนะแต่ได้รับบาดเจ็บ (Success with Injury)',
  PARTIAL_OBJECTIVE: 'บรรลุเป้าหมายบางส่วน (Partial Objective)',
  INTEL_ONLY_WITHDRAWAL: 'ถอยกลับพร้อมข้อมูลสำคัญ (Intel-Only Withdrawal)',
  SAFE_TACTICAL_WITHDRAWAL: 'ถอนกำลังเชิงยุทธวิธีอย่างปลอดภัย (Safe Tactical Withdrawal)',
  INJURED_WITHDRAWAL: 'ถอนกำลังฉุกเฉินพร้อมบาดแผล (Injured Withdrawal)',
  FAILED_EQUIPMENT_LOSS: 'ล้มเหลวและสูญเสียยุทธภัณฑ์ (Failed — Equipment Loss)',
  FAILED_MISSED_OPPORTUNITY: 'ล้มเหลวและพลาดโอกาสสำคัญ (Failed — Missed Opportunity)',
  SEVERE_INJURY_DEFEAT: 'พ่ายแพ้และบาดเจ็บสาหัส (Severe Injury Defeat)',
  PARTY_MEMBER_DEATH: 'โศกนาฏกรรมสมาชิกทีมเสียชีวิต (Party Member Death)',
  PLAYER_DEATH: 'ตัวละครเสียชีวิตในภารกิจ (Player Death)',
};

const DIFFICULTY_DISCREPANCY_REASONS_ISEKAI = [
  'แกนศิลาเวทโบราณใต้ชั้นหินเกิดการปะทุซ้อนทับ ทำให้มอนสเตอร์กลายพันธุ์สูงกว่าที่หอคอยประเมิน',
  'มีบอสลับระดับจ่าฝูงย้ายรังเข้ามาซ่อนตัวในห้องโถงชั้นในโดยไม่ปรากฏในรายงานลาดตระเวน',
  'กระแสมานาพิษสะสมตัวหนาแน่นผิดปกติเนื่องจากรอยแยกมิติเชื่อมต่อกับเขาวงกตชั้นลึก',
  'มอนสเตอร์บางส่วนถูกกลุ่มนักผจญภัยชุดก่อนหน้ากำจัดไปแล้ว ทำให้ความยากจริงต่ำกว่าที่ประเมิน',
];

const DIFFICULTY_DISCREPANCY_REASONS_HUNTER = [
  'คลื่นอีเธอร์ความถี่ต่ำถูกฉนวนตึกบดบังเครื่องสแกนของสมาคม ทำให้ประเมินระดับเกตต่ำกว่าความเป็นจริง',
  'เกิดปรากฏการณ์ Double Dungeon ซ่อนอยู่หลังผนังห้องบอสชั้นแรก',
  'แกนเกตเกิดการกลายพันธุ์เป็น Red Gate ชั่วคราวหลังการตรวจวัดครั้งแรก',
  'ทีมลาดตระเวนของกิลด์พันธมิตรได้เคลียร์ฝูงมอนสเตอร์รอบนอกไปแล้วบางส่วน',
];

export class Phase92AdventureEngine {
  /**
   * Assigns one of the 12 PartyRoleType values to an NPC deterministically based on their career, stats, and specialization.
   */
  public static assignOrGetNpcPartyRole(npc: NPCEntity): PartyRoleType {
    if (npc.partyRole && ALL_12_PARTY_ROLES.includes(npc.partyRole)) {
      return npc.partyRole;
    }

    const cName = (npc.careerName || '').toLowerCase();
    const spec = (npc.specialization || '').toLowerCase();

    let role: PartyRoleType = 'Fighter';

    if (
      npc.role === 'patron' ||
      cName.includes('หัวหน้า') ||
      cName.includes('ผู้บัญชาการ') ||
      cName.includes('กิลด์มาสเตอร์') ||
      (getRankIndex(npc.rank) >= getRankIndex('A') && (npc.stats.charisma ?? npc.stats.fame ?? 50) >= 68)
    ) {
      role = 'Leader';
    } else if (
      cName.includes('อัศวิน') ||
      cName.includes('ป้องกัน') ||
      spec.includes('tank') ||
      spec.includes('knight') ||
      npc.stats.vit >= 72
    ) {
      role = 'Tank';
    } else if (
      cName.includes('แพทย์') ||
      cName.includes('นักบวช') ||
      cName.includes('ฟื้นฟู') ||
      spec.includes('healer')
    ) {
      role = 'Healer';
    } else if (
      cName.includes('วิจัย') ||
      cName.includes('วิชาการ') ||
      cName.includes('นักปราชญ์') ||
      cName.includes('แปรธาตุ')
    ) {
      role = 'Researcher';
    } else if (
      cName.includes('อัญเชิญ') ||
      spec.includes('summon') ||
      (npc.skills || []).some((s) =>
        (typeof s === 'string' ? s : s.id || '').includes('summon')
      )
    ) {
      role = 'Summoner';
    } else if (
      cName.includes('ตรวจจับ') ||
      cName.includes('ข่าวกรอง') ||
      cName.includes('สอดแนม') ||
      (npc.stats.sense ?? npc.stats.int ?? 50) >= 74
    ) {
      role = 'Sensor';
    } else if (
      cName.includes('ลอบเร้น') ||
      cName.includes('นักฆ่า') ||
      spec.includes('assassin')
    ) {
      role = 'Assassin';
    } else if (
      cName.includes('พราน') ||
      cName.includes('ธนู') ||
      cName.includes('ลาดตระเวน') ||
      spec.includes('ranger')
    ) {
      role = 'Ranger';
    } else if (
      cName.includes('เวท') ||
      cName.includes('จอมเวท') ||
      spec.includes('mage') ||
      npc.stats.int >= 68
    ) {
      role = 'Mage';
    } else if (
      cName.includes('ขนส่ง') ||
      cName.includes('พาณิชย์') ||
      cName.includes('เสบียง') ||
      cName.includes('พ่อค้า') ||
      !npc.awakened
    ) {
      role = 'Porter';
    } else if (
      cName.includes('ประสาน') ||
      cName.includes('เจ้าหน้าที่') ||
      spec.includes('support')
    ) {
      role = 'Support';
    } else {
      role = 'Fighter';
    }

    npc.partyRole = role;
    return role;
  }

  /**
   * Determines the player's own primary party role based on class, specialization, career, and stats.
   */
  public static getPlayerPartyRole(character: PlayerCharacter): PartyRoleType {
    const cId = (character.careerId || '').toLowerCase();
    const spec = (
      character.world === 'hunter'
        ? character.hunterSpecialization || ''
        : character.isekaiClass || ''
    ).toLowerCase();

    if (
      character.factionRole === 'Guild Master' ||
      (getRankIndex(character.rank) >= getRankIndex('A') && character.stats.fame >= 65)
    ) {
      return 'Leader';
    }
    if (cId.includes('research') || cId.includes('scholar') || cId.includes('alchemist')) {
      return 'Researcher';
    }
    if (
      (character.activeSummons && character.activeSummons.length > 0) ||
      character.skills.some((s) => s.id.includes('summon') || s.id.includes('tame'))
    ) {
      return 'Summoner';
    }
    if (spec.includes('tank') || spec.includes('knight') || cId.includes('knight')) {
      return 'Tank';
    }
    if (spec.includes('healer') || cId.includes('healer') || cId.includes('medic')) {
      return 'Healer';
    }
    if (spec.includes('assassin') || character.skills.some((s) => s.id.includes('stealth'))) {
      return 'Assassin';
    }
    if (spec.includes('ranger') || character.skills.some((s) => s.id.includes('archery'))) {
      return 'Ranger';
    }
    if (spec.includes('mage') || cId.includes('mage')) {
      return 'Mage';
    }
    if (
      character.skills.some((s) => s.id.includes('detect') || s.id.includes('mana_sense')) &&
      character.stats.sense >= 65
    ) {
      return 'Sensor';
    }
    if (spec.includes('support') || cId.includes('coordinator')) {
      return 'Support';
    }
    if (!character.awakened && character.world === 'hunter') {
      return 'Porter';
    }
    return 'Fighter';
  }

  /**
   * Ensures all Phase 9.2 state fields exist on GameState, NPCs, Equipment, and Active World Gates.
   */
  public static ensurePhase92State(state: GameState): void {
    if (!Array.isArray(state.availableMissions)) {
      state.availableMissions = [];
    }
    if (state.activeMission === undefined) {
      state.activeMission = null;
    }
    if (!Array.isArray(state.missionHistory)) {
      state.missionHistory = [];
    }
    if (!Array.isArray(state.resolvedMissionRewardIds)) {
      state.resolvedMissionRewardIds = [];
    }
    if (state.partyLeaderNpcId === undefined) {
      state.partyLeaderNpcId = null;
    }

    // Ensure every NPC has a valid partyRole and clean party status if dead
    for (const npc of state.npcs) {
      this.assignOrGetNpcPartyRole(npc);
      if (!npc.alive && npc.inParty) {
        npc.inParty = false;
      }
      if (typeof npc.missionsCompletedCount !== 'number') {
        npc.missionsCompletedCount = npc.sharedRaidsCount || 0;
      }
      if (typeof npc.missionFatigue !== 'number') {
        npc.missionFatigue = 0;
      }
    }

    // Enrich existing activeGates with Phase 9.2 fields
    const envs = PHASE92_DUNGEON_ENVIRONMENTS.filter(
      (e) => e.world === state.world.worldType
    );
    const bosses = PHASE92_BOSS_ENCOUNTERS.filter((b) => b.worldType === state.world.worldType);

    for (let i = 0; i < (state.world.activeGates || []).length; i++) {
      const gate = state.world.activeGates![i]!;
      this.enrichWorldGateWithPhase92Fields(state, gate, envs, bosses, i);
    }

    // Refresh available missions if empty or stale
    if (
      state.availableMissions.length === 0 ||
      state.lastMissionRefreshTick === undefined ||
      state.tick - state.lastMissionRefreshTick >= 3
    ) {
      this.refreshAvailableMissions(state);
    }
  }

  /**
   * Enriches an ActiveWorldGateInstance with estimatedDifficulty vs actualDifficulty, environmentType, monsterFamilyIds, bossEncounterId, deadlineWorldMonth, stability, and hiddenModifiers (Section 5).
   */
  public static enrichWorldGateWithPhase92Fields(
    state: GameState,
    gate: ActiveWorldGateInstance,
    envs?: DungeonEnvironmentDefinition[],
    bosses?: BossEncounterDefinition[],
    indexSeed = 0
  ): void {
    const worldType = state.world.worldType;
    const poolEnvs =
      envs ||
      PHASE92_DUNGEON_ENVIRONMENTS.filter((e) => e.world === worldType);
    const poolBosses = bosses || PHASE92_BOSS_ENCOUNTERS.filter((b) => b.worldType === worldType);

    const baseDiffByRank: Record<RankTier, number> = {
      NONE: 18,
      F: 25,
      E: 35,
      D: 48,
      C: 64,
      B: 82,
      A: 102,
      S: 126,
      SS: 148,
      SSS: 170,
    };

    const detRng = new SeededRNG(
      SeededRNG.hashString(`${state.seed}_${gate.id}_${indexSeed}`)
    );

    if (!gate.environmentType) {
      const pickedEnv = poolEnvs.length > 0 ? detRng.pick(poolEnvs) : PHASE92_DUNGEON_ENVIRONMENTS[0]!;
      gate.environmentType = pickedEnv.id;
    }

    const baseDiff = baseDiffByRank[gate.rank] || 45;
    if (typeof gate.estimatedDifficulty !== 'number') {
      gate.estimatedDifficulty = baseDiff + detRng.nextInt(-3, 4);
    }
    if (!gate.estimatedRank) {
      gate.estimatedRank = gate.rank;
    }

    if (typeof gate.actualDifficulty !== 'number') {
      const hasAnomaly =
        gate.gateType === 'Red Gate' ||
        gate.gateType === 'Double Dungeon' ||
        gate.gateType === 'Ancient Labyrinth' ||
        detRng.chance(0.28);

      if (hasAnomaly) {
        const delta = detRng.chance(0.78) ? detRng.nextInt(10, 26) : detRng.nextInt(-10, -5);
        gate.actualDifficulty = Math.max(15, gate.estimatedDifficulty + delta);
        const reasons =
          worldType === 'isekai'
            ? DIFFICULTY_DISCREPANCY_REASONS_ISEKAI
            : DIFFICULTY_DISCREPANCY_REASONS_HUNTER;
        gate.difficultyDiscrepancyReason =
          delta > 0 ? reasons[detRng.nextInt(0, 2)] : reasons[3];
      } else {
        gate.actualDifficulty = gate.estimatedDifficulty;
        gate.difficultyDiscrepancyReason = 'ระดับมานาตรงตามผลการสแกนมาตรฐานของสมาคม';
      }
    }

    if (!gate.actualRank) {
      const rankOrder: RankTier[] = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
      const estIdx = Math.max(0, rankOrder.indexOf(gate.estimatedRank));
      if (gate.actualDifficulty - gate.estimatedDifficulty >= 15 && estIdx < rankOrder.length - 1) {
        gate.actualRank = rankOrder[estIdx + 1]!;
      } else {
        gate.actualRank = gate.estimatedRank;
      }
    }

    if (!Array.isArray(gate.monsterFamilyIds) || gate.monsterFamilyIds.length === 0) {
      const worldMonsters = PHASE92_MONSTERS.filter(
        (m) =>
          m.worldType === worldType &&
          (m.habitatTags.includes(gate.environmentType!) ||
            getRankIndex(m.difficultyTier) <= getRankIndex(gate.actualRank || gate.rank) + 1)
      );
      const families = Array.from(new Set(worldMonsters.map((m) => m.family)));
      gate.monsterFamilyIds =
        families.length > 0
          ? families.slice(0, 2)
          : worldType === 'isekai'
          ? ['BEAST_MONSTER_PACKS', 'CONSTRUCT_GUARDIANS']
          : ['INSECTOID_SWARM', 'ABYSS_BEASTS'];
    }

    if (!gate.bossEncounterId && poolBosses.length > 0) {
      const matchingBoss =
        poolBosses.find((b) => b.environmentType === gate.environmentType) ||
        poolBosses.find((b) => b.rank === gate.rank) ||
        detRng.pick(poolBosses);
      gate.bossEncounterId = matchingBoss.bossId;
    }

    if (typeof gate.deadlineWorldMonth !== 'number') {
      gate.deadlineWorldMonth = gate.spawnedAtTick + 6;
    }
    const currInstab = gate.instabilityPct ?? gate.instability ?? 0;
    gate.instabilityPct = currInstab;
    gate.stability = Math.max(0, 100 - currInstab);
    if (!Array.isArray(gate.hiddenModifiers)) {
      gate.hiddenModifiers =
        gate.actualDifficulty > gate.estimatedDifficulty
          ? ['คลื่นมานาแปรปรวนซ่อนเร้น (+Difficulty)', 'ทัศนวิสัยตรวจจับลดลงก่อนการลาดตระเวน']
          : ['โครงสร้างมิติเสถียร'];
    }
    if (!gate.discoveryStatus) {
      gate.discoveryStatus = gate.isScoutedByPlayer ? 'FULLY_ANALYZED' : 'UNSCOUTED';
    }
  }

  /**
   * Section 20: Validates whether a character meets all requirements to equip or use an item.
   * Blocks children, unawakened characters (when requiresAwakened is true), and insufficient ranks/stats.
   */
  public static checkEquipmentEligibility(
    character: PlayerCharacter,
    item: Omit<EquipmentItem, 'equipped'>
  ): {
    allowed: boolean;
    reasons: string[];
  } {
    const reasons: string[] = [];
    const ageYears = Math.floor(character.ageMonths / 12);
    const req = item.requirements;

    // Children under 12 cannot equip combat weapons/armor Rank D or above
    if (
      ageYears < 12 &&
      (item.itemCategory10 === 'Weapons' || item.itemCategory10 === 'Armor') &&
      getRankIndex(item.rank) >= getRankIndex('D')
    ) {
      reasons.push('วัยเด็ก (อายุต่ำกว่า 12 ปี) ไม่สามารถใช้อาวุธและชุดเกราะสงครามระดับสูงได้');
    }

    if (req) {
      if (req.requiresAwakened && !character.awakened) {
        reasons.push('ต้องเป็นผู้ตื่นพลัง (Awakened / ได้รับพรศิลาดารา) จึงจะเชื่อมวงจรยุทธภัณฑ์นี้ได้');
      }
      if (req.minRank && getRankIndex(character.rank) < getRankIndex(req.minRank)) {
        reasons.push(`ต้องการระดับใบอนุญาตอย่างน้อย Rank ${req.minRank} (ปัจจุบัน: ${character.rank})`);
      }
      if (req.minStats) {
        for (const [statKey, minVal] of Object.entries(req.minStats)) {
          const curVal = (character.stats as unknown as Record<string, number>)[statKey] || 0;
          if (curVal < (minVal || 0)) {
            reasons.push(`ต้องการค่า ${statKey.toUpperCase()} >= ${minVal} (ปัจจุบัน: ${Math.round(curVal)})`);
          }
        }
      }
      if (req.requiredSkillId) {
        const hasSkill = character.skills.some((s) => s.id === req.requiredSkillId);
        if (!hasSkill) {
          const skDef = getSkillById(req.requiredSkillId);
          reasons.push(`ต้องการทักษะ "${skDef ? skDef.name : req.requiredSkillId}"`);
        }
      }
      if (req.requiredPowerIds && req.requiredPowerIds.length > 0) {
        const activePowerId = character.blessingId || character.awakeningAbilityId || '';
        if (!req.requiredPowerIds.includes(activePowerId)) {
          reasons.push('สายพลังตื่นรู้ไม่ตรงกับแกนพลังงานของยุทธภัณฑ์ชิ้นนี้');
        }
      }
      if (req.allowedCareers && req.allowedCareers.length > 0) {
        if (!req.allowedCareers.includes(character.careerId)) {
          reasons.push('จำกัดเฉพาะสายอาชีพที่ได้รับการรับรอง');
        }
      }
    }

    return {
      allowed: reasons.length === 0,
      reasons,
    };
  }

  /**
   * Section 24: Checks career-based and life-stage eligibility for a MissionDefinition or MissionInstance.
   * - Children (< 12 years) cannot enter adult combat/gate missions.
   * - Unawakened civilians in Hunter world cannot enter inside-Gate combat raids, but CAN take civilian support, research, delivery, trade route, negotiation, or failed mission audit contracts.
   */
  public static checkMissionEligibility(
    state: GameState,
    mission: MissionDefinition | MissionInstance
  ): {
    allowed: boolean;
    isCareerRecommended: boolean;
    reasons: string[];
  } {
    const { character, world } = state;
    const reasons: string[] = [];
    const ageYears = Math.floor(character.ageMonths / 12);

    const def: MissionDefinition | undefined =
      'templateId' in mission
        ? MISSION_TEMPLATE_BY_ID[mission.templateId]
        : (mission as MissionDefinition);

    const minAge = def?.minAgeYears ?? 15;
    const missionRank =
      'estimatedRank' in mission ? mission.estimatedRank : mission.recommendedRank;
    const missionType = mission.missionType;
    const requiresAwakened =
      def?.requiresAwakenedOrCombatRank ??
      (world.worldType === 'hunter' &&
        [
          'MONSTER_ELIMINATION',
          'SURVIVOR_RESCUE',
          'HAZARD_SEALING',
          'RAID_TEAM_SUPPORT',
          'COMMUNITY_DEFENSE',
        ].includes(missionType));

    if (!character.alive) {
      reasons.push('ตัวละครเสียชีวิตแล้ว');
    }

    if (ageYears < minAge) {
      reasons.push(`ต้องมีอายุอย่างน้อย ${minAge} ปี (ปัจจุบันอายุ ${ageYears} ปี)`);
    }

    if (ageYears < 12) {
      reasons.push('วัยเด็กไม่สามารถรับสัญญาภารกิจเสี่ยงอันตรายระดับผู้ใหญ่ได้');
    }

    if (world.worldType === 'hunter' && !world.firstGateOpened && requiresAwakened) {
      reasons.push('ยุคก่อนอุบัติการณ์เกตแรก (อายุ < 12 ปี) ยังไม่มีภารกิจบุกเกต');
    }

    if (requiresAwakened && !character.awakened) {
      reasons.push(
        world.worldType === 'hunter'
          ? 'ภารกิจปฏิบัติการภายในเกตสงวนไว้สำหรับผู้ตื่นพลัง (Awakened Hunter) เท่านั้น — พลเรือนสามารถเลือกรับภารกิจสำรวจภายนอก ขนส่งเสบียง วิจัย หรือเจรจาได้'
          : 'ภารกิจนี้ต้องการผู้ที่ปลุกวงจรมานาหรือได้รับพรศิลาดาราแล้ว'
      );
    }

    // Rank check: allow up to Certified Rank + 1 tier for combat missions, or flexible for civilian missions
    const playerRankIdx = getRankIndex(character.rank);
    const reqRankIdx = getRankIndex(missionRank);
    const isCivilianFriendlyType = [
      'AREA_SURVEY',
      'CARAVAN_ESCORT',
      'RESEARCHER_ESCORT',
      'MATERIAL_HARVESTING',
      'TRADE_ROUTE_RESTORATION',
      'RESOURCE_DELIVERY',
      'CONFLICT_NEGOTIATION',
      'FAILED_MISSION_AUDIT',
    ].includes(missionType);

    if (!isCivilianFriendlyType && reqRankIdx > playerRankIdx + 1) {
      reasons.push(
        `ระดับความเสี่ยง (Rank ${missionRank}) สูงกว่าระดับใบอนุญาตปัจจุบันของคุณ (${
          character.rank === 'NONE' ? 'ไร้แรงก์' : `Rank ${character.rank}`
        }) เกิน 1 ขั้น`
      );
    }

    if (character.stats.hp < 22) {
      reasons.push('พลังชีวิต (HP < 22) ต่ำเกินไป กรุณาพักฟื้นก่อนรับภารกิจภาคสนาม');
    }

    const careerDef = getCareerById(character.careerId);
    const allowedCats: string[] = def?.allowedCareerCategories || ['all'];
    const isCareerRecommended =
      allowedCats.includes('all') ||
      (careerDef ? allowedCats.includes(careerDef.category) : false) ||
      (isCivilianFriendlyType && !character.awakened);

    return {
      allowed: reasons.length === 0,
      isCareerRecommended,
      reasons,
    };
  }

  /**
   * Generates or refreshes available MissionInstances for the current world and binds active gates/dungeons (Sections 3, 4, 5, 24).
   */
  public static refreshAvailableMissions(state: GameState): MissionInstance[] {
    const { world, character } = state;
    const worldTemplates = PHASE92_MISSION_TEMPLATES.filter((t) => t.worldType === world.worldType);
    const activeGates = (world.activeGates || []).filter((g) => g.status !== 'CLEARED');
    const rng = new SeededRNG(SeededRNG.hashString(`mission_board_${state.seed}_${state.tick}`));

    const instances: MissionInstance[] = [];

    for (let i = 0; i < worldTemplates.length; i++) {
      const tpl = worldTemplates[i]!;
      const matchingGate = activeGates.find(
        (g) =>
          g.environmentType === tpl.environmentType ||
          getRankIndex(g.rank) === getRankIndex(tpl.recommendedRank)
      );

      const estDiff = matchingGate ? matchingGate.estimatedDifficulty! : tpl.estimatedDifficulty;
      const actDiff = matchingGate ? matchingGate.actualDifficulty! : tpl.actualDifficulty;
      const estRank = matchingGate ? matchingGate.estimatedRank! : tpl.recommendedRank;
      const actRank = matchingGate ? matchingGate.actualRank! : tpl.recommendedRank;
      const discrepancyReason =
        matchingGate?.difficultyDiscrepancyReason ||
        tpl.hiddenModifierReason ||
        'ความยากสอดคล้องกับผลสแกนเบื้องต้น';

      const isScouted = Boolean(matchingGate?.isScoutedByPlayer);

      const location =
        matchingGate?.location ||
        tpl.locationNameThai ||
        world.regions?.[i % Math.max(1, world.regions?.length || 1)]?.name ||
        world.primaryCityName;

      const instanceId = `mis_inst_${tpl.missionId}_t${state.tick}`;
      const resolutionId = `mis_res_${tpl.missionId}_t${state.tick}_${state.seed}`;

      const objectives = tpl.objectives.map((o) => ({
        ...o,
        description: o.descriptionThai,
        targetCount: o.targetProgress,
        progress: 0,
        currentProgress: 0,
        completed: false,
      }));

      // Build current party participant bindings
      const partyEval = this.evaluatePartySynergyAndAuthority(state);
      const participants: MissionParticipantBinding[] = [
        {
          id: 'player',
          name: character.name,
          isPlayer: true,
          role: this.getPlayerPartyRole(character),
          rank: character.rank,
          combatPower:
            RPGProgressionEngine.calculateBaseCombatPower(character) +
            RPGProgressionEngine.calculateEquipmentPowerBonus(character),
          hpPct: Math.max(1, Math.min(100, Math.round(character.stats.hp))),
          status: 'READY',
        },
        ...partyEval.activeNpcs.map((n) => ({
          id: n.id,
          name: n.name,
          isPlayer: false,
          role: this.assignOrGetNpcPartyRole(n),
          rank: n.rank,
          combatPower: Math.round(n.stats.power),
          hpPct: 100,
          status: 'READY' as const,
        })),
      ];

      instances.push({
        instanceId,
        resolutionId,
        templateId: tpl.missionId,
        title: matchingGate ? `${tpl.title} [${matchingGate.name}]` : tpl.title,
        world: tpl.worldType,
        missionType: tpl.missionType,
        status: 'AVAILABLE',
        currentStage: 'BRIEFING',
        stageIndex: 0,
        stagesCompleted: [],
        issuerName: tpl.issuerNameThai,
        issuerFactionId: tpl.issuerFactionId,
        location,
        gateInstanceId: matchingGate?.id,
        environmentType: matchingGate?.environmentType || tpl.environmentType,
        estimatedRank: estRank,
        actualRank: actRank,
        estimatedDifficulty: estDiff,
        actualDifficulty: actDiff,
        difficultyDiscrepancyReason: discrepancyReason,
        isScouted,
        monsterFamilyIds: matchingGate?.monsterFamilyIds || tpl.monsterFamilyIds,
        monsterIds: tpl.primaryMonsterIds,
        bossEncounterId: matchingGate?.bossEncounterId || tpl.bossEncounterId,
        bossCurrentPhase: 1,
        bossHpPct: 100,
        objectives,
        participants,
        partyLeaderId: partyEval.partyLeaderId,
        playerHasCommandAuthority: partyEval.playerHasCommandAuthority,
        acceptedAtTick: 0,
        deadlineTick: state.tick + Math.max(3, (tpl.expiryMonths || 3) + 2) + (rng.chance(0.5) ? 1 : 0),
        interactiveChoicesThisMonth: 0,
        lastProgressedTick: state.tick,
        accumulatedLootIds: [],
        accumulatedMoney: 0,
        accumulatedFame: 0,
        accumulatedMerit: 0,
        stageLog: [],
        tacticalModifiers: {
          environmentMod: 0,
          elementalMatchupMod: 0,
          partySynergyMod: 0,
          equipmentCounterMod: 0,
          scoutingIntelMod: isScouted ? 8 : 0,
        },
      });
    }

    state.availableMissions = instances;
    state.lastMissionRefreshTick = state.tick;
    return instances;
  }

  /**
   * Sections 11, 12, 13: Real NPC Party System, 12 Party Roles, Synergy & Command Authority Rules.
   * - Dead NPCs (`!npc.alive`) or severely injured NPCs or NPCs on another mission are never included.
   * - Evaluates command authority: if a higher-rank veteran NPC is in the party (e.g. Rank B/A/S when player is Rank F/E/D/NONE), that veteran NPC acts as Party Leader and makes autonomous tactical decisions to prevent suicidal moves.
   */
  public static evaluatePartySynergyAndAuthority(
    state: GameState,
    mission?: MissionInstance | MissionDefinition
  ): {
    activeNpcs: NPCEntity[];
    unavailableMembers: string[];
    partyMembersFormatted: string[];
    rolesCovered: PartyRoleType[];
    missingRequiredRoles: PartyRoleType[];
    teamPower: number;
    compatibilityBonus: number;
    synergyModPoints: number;
    synergyNotes: string[];
    partyLeaderId: string;
    partyLeaderName: string;
    playerHasCommandAuthority: boolean;
    authorityReason: string;
    hasTank: boolean;
    hasHealer: boolean;
    hasSensorOrResearcher: boolean;
    hasPorter: boolean;
  } {
    const { character } = state;
    const activeNpcs: NPCEntity[] = [];
    const unavailableMembers: string[] = [];

    for (const npc of state.npcs) {
      if (!npc.inParty) continue;
      if (!npc.alive) {
        npc.inParty = false;
        unavailableMembers.push(`${npc.name} (เสียชีวิต — ถอดจากปาร์ตี้อัตโนมัติ)`);
        continue;
      }
      if (
        npc.injuryStatus === 'Severe Injury' ||
        (npc.injuryRecoveryMonths && npc.injuryRecoveryMonths > 0)
      ) {
        unavailableMembers.push(
          `${npc.name} (พักฟื้นบาดเจ็บ ${npc.injuryRecoveryMonths || 1} เดือน)`
        );
        continue;
      }
      if (
        npc.activeMissionId &&
        (!state.activeMission || npc.activeMissionId !== state.activeMission.instanceId)
      ) {
        unavailableMembers.push(`${npc.name} (ติดภารกิจอื่นของกิลด์)`);
        continue;
      }
      activeNpcs.push(npc);
    }

    const playerRole = this.getPlayerPartyRole(character);
    const rolesSet = new Set<PartyRoleType>([playerRole]);

    let rawTeamPower = 0;
    let avgAffection = 0;
    let avgTrust = 0;
    let totalSharedRaids = 0;

    let highestNpc: NPCEntity | null = null;
    let highestNpcScore = -1;
    const playerRankIdx = getRankIndex(character.rank);
    const playerLeaderScore =
      playerRankIdx * 20 +
      character.stats.fame * 0.4 +
      (character.combatExperience || 0) * 1.5 +
      (character.factionRole === 'Guild Master' ? 40 : 0);

    for (const npc of activeNpcs) {
      const r = this.assignOrGetNpcPartyRole(npc);
      rolesSet.add(r);
      rawTeamPower += Math.min(30, npc.stats.power * 0.24);
      avgAffection += npc.affection;
      avgTrust += npc.trust ?? npc.affection;
      totalSharedRaids += npc.sharedRaidsCount || 0;

      const npcRankIdx = getRankIndex(npc.rank);
      const npcLeaderScore =
        npcRankIdx * 22 +
        (npc.stats.charisma || 50) * 0.4 +
        (npc.sharedRaidsCount || 0) * 2 +
        (r === 'Leader' ? 25 : 0);

      if (npcLeaderScore > highestNpcScore) {
        highestNpcScore = npcLeaderScore;
        highestNpc = npc;
      }
    }

    if (activeNpcs.length > 0) {
      avgAffection /= activeNpcs.length;
      avgTrust /= activeNpcs.length;
    }

    // Section 13: Command Authority & Party Leadership check
    let partyLeaderId = 'player';
    let partyLeaderName = character.name;
    let playerHasCommandAuthority = true;
    let authorityReason = 'คุณเป็นผู้บัญชาการทีมและมีอำนาจตัดสินใจหลัก';

    if (highestNpc) {
      const npcRankIdx = getRankIndex(highestNpc.rank);
      if (npcRankIdx >= playerRankIdx + 2 || (playerRankIdx <= 1 && npcRankIdx >= 3)) {
        partyLeaderId = highestNpc.id;
        partyLeaderName = highestNpc.name;
        playerHasCommandAuthority = false;
        authorityReason = `${highestNpc.name} (Rank ${highestNpc.rank} · ${
          PARTY_ROLE_LABELS_TH[this.assignOrGetNpcPartyRole(highestNpc)]
        }) มีระดับและประสบการณ์สูงกว่ามาก จึงทำหน้าที่หัวหน้าปาร์ตี้และคอยยับยั้งคำสั่งที่เสี่ยงตายเกินเหตุ`;
      } else if (state.partyLeaderNpcId && activeNpcs.some((n) => n.id === state.partyLeaderNpcId)) {
        const chosen = activeNpcs.find((n) => n.id === state.partyLeaderNpcId)!;
        partyLeaderId = chosen.id;
        partyLeaderName = chosen.name;
        playerHasCommandAuthority = getRankIndex(character.rank) >= getRankIndex(chosen.rank);
        authorityReason = `มอบหมายให้ ${chosen.name} ทำหน้าที่นำขบวนปาร์ตี้`;
      }
    }

    const rolesCovered = Array.from(rolesSet);
    const hasTank = rolesSet.has('Tank') || rolesSet.has('Leader');
    const hasHealer = rolesSet.has('Healer') || rolesSet.has('Support');
    const hasSensorOrResearcher =
      rolesSet.has('Sensor') || rolesSet.has('Researcher') || rolesSet.has('Ranger');
    const hasPorter = rolesSet.has('Porter');

    const synergyNotes: string[] = [];
    let synergyMult =
      1 +
      (activeNpcs.length > 0 ? (avgAffection + avgTrust) / 900 : 0) +
      Math.min(0.14, totalSharedRaids * 0.015);
    let synergyModPoints = 0;

    if (hasTank && hasHealer && (rolesSet.has('Fighter') || rolesSet.has('Mage') || rolesSet.has('Assassin'))) {
      synergyMult += 0.12;
      synergyModPoints += 8;
      synergyNotes.push('สมดุลทีมแนวหน้า-ป้องกัน-รักษา (Tank + Healer + Attacker: +8 พลังภารกิจ)');
    }
    if (rolesSet.has('Mage') && (rolesSet.has('Support') || rolesSet.has('Researcher'))) {
      synergyMult += 0.08;
      synergyModPoints += 5;
      synergyNotes.push('ประสานวงจรเวทและวิเคราะห์จุดอ่อน (Mage + Support/Researcher: +5 พลังภารกิจ)');
    }
    if (hasSensorOrResearcher) {
      synergyModPoints += 5;
      synergyNotes.push('มีหน่วยตรวจจับ/วิจัย (Sensor/Ranger/Researcher: ลดความเสี่ยงกับดักและซุ่มโจมตี)');
    }
    if (hasPorter) {
      synergyModPoints += 3;
      synergyNotes.push('มีผู้แบกสัมภาระ (Porter: เพิ่มความจุผลตอบแทนและเสบียงสำรอง +15%)');
    }
    if (activeNpcs.length >= 2 && !hasTank && !hasHealer) {
      synergyMult -= 0.07;
      synergyModPoints -= 6;
      synergyNotes.push('คำเตือน: ปาร์ตี้ขาดทั้งสายป้องกัน (Tank) และสายรักษา (Healer) (-6 พลังป้องกัน)');
    }

    // Check mission requiredRoles
    let missingRequiredRoles: PartyRoleType[] = [];
    if (mission) {
      const def =
        'templateId' in mission
          ? MISSION_TEMPLATE_BY_ID[mission.templateId]
          : (mission as MissionDefinition);
      const reqRoles = def?.requiredRoles || [];
      missingRequiredRoles = reqRoles.filter((r) => !rolesSet.has(r));
      if (reqRoles.length > 0 && missingRequiredRoles.length === 0) {
        synergyModPoints += 6;
        synergyNotes.push('ครบทุกตำแหน่งที่สัญญาภารกิจแนะนำ (+6 โบนัสความเชี่ยวชาญ)');
      } else if (missingRequiredRoles.length > 0) {
        synergyModPoints -= missingRequiredRoles.length * 3;
        synergyNotes.push(
          `ขาดตำแหน่งที่แนะนำสำหรับภารกิจนี้: ${missingRequiredRoles
            .map((r) => PARTY_ROLE_LABELS_TH[r])
            .join(', ')}`
        );
      }
    }

    const compatibilityBonus = Number(Math.max(0.82, Math.min(1.4, synergyMult)).toFixed(2));
    const teamPower = Math.round(rawTeamPower * compatibilityBonus);

    return {
      activeNpcs,
      unavailableMembers,
      partyMembersFormatted: activeNpcs.map(
        (n) => `${n.name} (${this.assignOrGetNpcPartyRole(n)} · Rank ${n.rank})`
      ),
      rolesCovered,
      missingRequiredRoles,
      teamPower,
      compatibilityBonus,
      synergyModPoints,
      synergyNotes,
      partyLeaderId,
      partyLeaderName,
      playerHasCommandAuthority,
      authorityReason,
      hasTank,
      hasHealer,
      hasSensorOrResearcher,
      hasPorter,
    };
  }

  /**
   * Sections 14 & 15: Tactical Combat Resolution & Power / Skill / Environment / Monster Matchup Engine.
   * Computes single-pass, non-duplicated tactical modifiers from:
   * 1. Dungeon Environment hazards, favored/penalized powers, and counter equipment tags
   * 2. Monster & Boss weaknesses, resistances, and special counter conditions
   * 3. Party role synergy
   * 4. Scouting Intel & Monthly Focus ('adventure') bonus
   */
  public static calculateTacticalMatchupModifiers(
    state: GameState,
    mission: MissionInstance
  ): {
    environmentMod: number;
    elementalMatchupMod: number;
    partySynergyMod: number;
    equipmentCounterMod: number;
    scoutingIntelMod: number;
    focusAdventureMod: number;
    totalTacticalMod: number;
    matchupNotes: string[];
    counterConditionsMet: string[];
  } {
    const { character } = state;
    const envDef = ENVIRONMENT_BY_ID[mission.environmentType];
    const bossDef = mission.bossEncounterId ? BOSS_BY_ID[mission.bossEncounterId] : undefined;
    const monsters: MonsterDefinition[] = (mission.monsterIds || [])
      .map((id) => MONSTER_BY_ID[id])
      .filter((m): m is MonsterDefinition => Boolean(m));

    const matchupNotes: string[] = [];
    const counterConditionsMet: string[] = [];

    // Collect player + party power tags, skill IDs, and equipped item tags
    const playerTags = new Set<string>();
    const activePowerId = (character.blessingId || character.awakeningAbilityId || '').toLowerCase();
    const powerName = (character.blessingOrPowerName || '').toLowerCase();

    if (activePowerId.includes('flame') || activePowerId.includes('fire') || powerName.includes('เพลิง')) {
      playerTags.add('fire');
      playerTags.add('flame');
    }
    if (activePowerId.includes('holy') || activePowerId.includes('light') || powerName.includes('ศักดิ์สิทธิ์') || powerName.includes('แสง')) {
      playerTags.add('holy');
      playerTags.add('light');
      playerTags.add('purify');
    }
    if (activePowerId.includes('shadow') || activePowerId.includes('dark') || powerName.includes('เงา')) {
      playerTags.add('shadow');
      playerTags.add('stealth');
    }
    if (activePowerId.includes('wind') || activePowerId.includes('storm') || powerName.includes('วายุ') || powerName.includes('สายฟ้า')) {
      playerTags.add('wind');
      playerTags.add('lightning');
    }
    if (activePowerId.includes('ice') || activePowerId.includes('frost') || activePowerId.includes('water')) {
      playerTags.add('ice');
      playerTags.add('water');
    }
    if (activePowerId.includes('barrier') || activePowerId.includes('aegis') || activePowerId.includes('shield')) {
      playerTags.add('barrier');
    }

    for (const sk of character.skills) {
      playerTags.add(sk.id.toLowerCase());
      const skDef = getSkillById(sk.id);
      if (skDef?.category) playerTags.add(skDef.category.toLowerCase());
      if (sk.id.includes('holy') || sk.id.includes('heal') || sk.id.includes('purify')) {
        playerTags.add('holy');
        playerTags.add('purify');
        playerTags.add('healing');
      }
      if (sk.id.includes('fire') || sk.id.includes('elem')) {
        playerTags.add('fire');
        playerTags.add('magic');
      }
      if (sk.id.includes('detect') || sk.id.includes('sense') || sk.id.includes('trap')) {
        playerTags.add('detection');
        playerTags.add('mana_sense');
      }
      if (sk.id.includes('stealth') || sk.id.includes('dagger')) {
        playerTags.add('stealth');
        playerTags.add('precision');
      }
      if (sk.id.includes('barrier') || sk.id.includes('shield') || sk.id.includes('guard')) {
        playerTags.add('barrier');
        playerTags.add('blunt');
      }
    }

    // 1. Environment Modifier & Equipment Counter Check
    let environmentMod = 0;
    let equipmentCounterMod = 0;

    const equippedItems = character.equipment.filter((e) => e.equipped);
    const equippedText = equippedItems
      .map((e) => `${e.id} ${e.name} ${e.specialEffects ? JSON.stringify(e.specialEffects) : ''}`)
      .join(' ')
      .toLowerCase();

    if (envDef) {
      const favoredHit = envDef.favoredElementsOrPowers.some((t) =>
        playerTags.has(t.toLowerCase())
      );
      const penalizedHit = envDef.penalizedElementsOrPowers.some((t) =>
        playerTags.has(t.toLowerCase())
      );

      if (favoredHit) {
        environmentMod += 6;
        matchupNotes.push(`พลังของคุณได้เปรียบในสภาพแวดล้อม "${envDef.nameThai}" (+6)`);
      }
      if (penalizedHit) {
        environmentMod -= 6;
        matchupNotes.push(`สภาพแวดล้อม "${envDef.nameThai}" ลดทอนประสิทธิภาพสายพลังของคุณ (-6)`);
      }

      // Check counter equipment tags
      const hasEnvCounterGear =
        equippedItems.some(
          (eq) =>
            eq.itemCategory10 === 'Protective Equipment' ||
            eq.itemCategory10 === 'Exploration Equipment' ||
            eq.itemCategory10 === 'Research Tools'
        ) ||
        envDef.requiredCounterEquipmentTags.some(
          (tag) =>
            equippedText.includes(tag.toLowerCase()) ||
            equippedText.includes(tag.replace('_', ' ').toLowerCase())
        );

      if (hasEnvCounterGear) {
        equipmentCounterMod += 7;
        matchupNotes.push(`สวมใส่ยุทธภัณฑ์ป้องกันและสำรวจรับมือ "${envDef.nameThai}" (+7)`);
      } else if (envDef.escapeDifficultyModifier >= 14) {
        environmentMod -= 4;
        matchupNotes.push(`สภาพแวดล้อมอันตรายสูงและยังขาดอุปกรณ์ป้องกันเฉพาะทาง (-4)`);
      }
    }

    // 2. Monster & Boss Elemental / Skill Matchup
    let elementalMatchupMod = 0;
    for (const mon of monsters) {
      const hitWeakness = mon.weaknesses.some((w) => playerTags.has(w.toLowerCase()));
      const hitResistance = mon.resistances.some((r) => playerTags.has(r.toLowerCase()));
      if (hitWeakness) {
        elementalMatchupMod += 4;
      }
      if (hitResistance && !hitWeakness) {
        elementalMatchupMod -= 3;
      }
    }

    if (bossDef) {
      const bossWeakHit = bossDef.weaknesses.some((w) => playerTags.has(w.toLowerCase()));
      const bossResHit = bossDef.resistances.some((r) => playerTags.has(r.toLowerCase()));
      if (bossWeakHit) {
        elementalMatchupMod += 7;
        matchupNotes.push(`ชนะทางจุดอ่อนของบอส "${bossDef.name}" (+7)`);
      }
      if (bossResHit && !bossWeakHit) {
        elementalMatchupMod -= 5;
        matchupNotes.push(`บอส "${bossDef.name}" ต้านทานธาตุ/รูปแบบโจมตีหลักบางส่วน (-5)`);
      }

      // Check special counter conditions
      if (playerTags.has('detection') || mission.isScouted) {
        counterConditionsMet.push(bossDef.specialCounterConditions[0] || 'อ่านจังหวะเฟสบอส');
        elementalMatchupMod += 4;
      }
    }

    elementalMatchupMod = Math.max(-14, Math.min(18, elementalMatchupMod));

    // 3. Party Synergy Modifier
    const partyEval = this.evaluatePartySynergyAndAuthority(state, mission);
    const partySynergyMod = partyEval.synergyModPoints;

    // 4. Scouting Intel Modifier
    const scoutingIntelMod = mission.isScouted ? 8 : 0;
    if (mission.isScouted) {
      matchupNotes.push('มีข้อมูลลาดตระเวนเชิงลึก (Scouted Intel: +8 โอกาสสำเร็จ & เปิดเผยความยากจริง)');
    }

    // 5. Monthly Focus ('adventure') Integration (Section 25)
    const focusAdventureMod = state.currentFocus === 'adventure' ? 6 : 0;
    if (focusAdventureMod > 0) {
      matchupNotes.push('ตั้งค่า Focus รายเดือนเป็น "ออกสำรวจ/ดันเจี้ยน" (+6 ความพร้อมปฏิบัติการ)');
    }

    const totalTacticalMod =
      environmentMod +
      elementalMatchupMod +
      partySynergyMod +
      equipmentCounterMod +
      scoutingIntelMod +
      focusAdventureMod;

    mission.tacticalModifiers = {
      environmentMod,
      elementalMatchupMod,
      partySynergyMod,
      equipmentCounterMod,
      scoutingIntelMod: scoutingIntelMod + focusAdventureMod,
    };

    return {
      environmentMod,
      elementalMatchupMod,
      partySynergyMod,
      equipmentCounterMod,
      scoutingIntelMod,
      focusAdventureMod,
      totalTacticalMod,
      matchupNotes,
      counterConditionsMet,
    };
  }

  /**
   * Scouts an available mission or active world gate using Sensor/Researcher/Ranger skills and tools (Sections 5, 11).
   * Reveals actualDifficulty, actualRank, difficultyDiscrepancyReason, and boss weaknesses.
   */
  public static scoutMissionOrGate(
    state: GameState,
    missionInstanceId: string
  ): {
    success: boolean;
    message: string;
    mission?: MissionInstance;
  } {
    this.ensurePhase92State(state);
    const mission =
      state.activeMission?.instanceId === missionInstanceId
        ? state.activeMission
        : state.availableMissions?.find((m) => m.instanceId === missionInstanceId);

    if (!mission) {
      return { success: false, message: 'ไม่พบภารกิจที่ต้องการลาดตระเวน' };
    }

    if (mission.isScouted) {
      return {
        success: true,
        message: `ภารกิจ "${mission.title}" ผ่านการสแกนและวิเคราะห์ข้อมูลเชิงลึกเรียบร้อยแล้ว`,
        mission,
      };
    }

    mission.isScouted = true;
    mission.tacticalModifiers.scoutingIntelMod = 8;

    // Also update linked world gate if present
    if (mission.gateInstanceId && state.world.activeGates) {
      const gate = state.world.activeGates.find((g) => g.id === mission.gateInstanceId);
      if (gate) {
        gate.isScoutedByPlayer = true;
        gate.discoveryStatus = 'FULLY_ANALYZED';
      }
    }

    // Grant small detection skill EXP
    const detectSkill =
      state.character.skills.find(
        (s) => s.id.includes('detect') || s.id.includes('sense') || s.id.includes('trap')
      )?.id ||
      (state.character.world === 'isekai' ? 'skill_mana_sense' : 'skill_gate_detection');
    RPGProgressionEngine.grantSkillExperience(state.character, detectSkill, 15);

    const diffGap = mission.actualDifficulty - mission.estimatedDifficulty;
    const discrepancyAlert =
      diffGap >= 10
        ? `⚠️ พบความคลาดเคลื่อนสูง! ระดับความยากจริงคือ ${mission.actualDifficulty} (Rank ${mission.actualRank}) สูงกว่าที่ประเมินไว้ (${mission.estimatedDifficulty}) เนื่องจาก: ${mission.difficultyDiscrepancyReason}`
        : diffGap <= -5
        ? `✓ ความยากจริงต่ำกว่าที่ประเมิน (${mission.actualDifficulty} vs ${mission.estimatedDifficulty}): ${mission.difficultyDiscrepancyReason}`
        : `✓ ความยากจริงสอดคล้องกับที่ประเมิน (${mission.actualDifficulty} · Rank ${mission.actualRank})`;

    mission.stageLog.push(`[ข่าวกรองลาดตระเวน] ${discrepancyAlert}`);

    return {
      success: true,
      message: `ลาดตระเวน "${mission.title}" สำเร็จ! ${discrepancyAlert}`,
      mission,
    };
  }

  /**
   * Accepts an available mission and moves it into active multi-stage execution (`ACCEPTED` -> `PREPARING`).
   */
  public static acceptMission(
    state: GameState,
    instanceId: string
  ): {
    success: boolean;
    message: string;
    mission?: MissionInstance;
  } {
    this.ensurePhase92State(state);

    if (state.activeMission && !['COMPLETED', 'PARTIAL_SUCCESS', 'FAILED', 'ABANDONED', 'EXPIRED'].includes(state.activeMission.status)) {
      return {
        success: false,
        message: `คุณมีภารกิจที่กำลังดำเนินการอยู่แล้ว ("${state.activeMission.title}") กรุณาทำให้เสร็จสิ้นหรือถอนตัวก่อนรับภารกิจใหม่`,
      };
    }

    const idx = (state.availableMissions || []).findIndex((m) => m.instanceId === instanceId);
    if (idx === -1) {
      return { success: false, message: 'ไม่พบสัญญาภารกิจนี้ในกระดานภารกิจ' };
    }

    const mission = state.availableMissions![idx]!;
    const check = this.checkMissionEligibility(state, mission);
    if (!check.allowed) {
      return {
        success: false,
        message: `ไม่สามารถรับภารกิจได้: ${check.reasons.join(' · ')}`,
      };
    }

    // Bind party members and set activeMissionId on them
    const partyEval = this.evaluatePartySynergyAndAuthority(state, mission);
    for (const npc of partyEval.activeNpcs) {
      npc.activeMissionId = mission.instanceId;
    }

    mission.status = 'IN_PROGRESS';
    mission.currentStage = 'BRIEFING';
    mission.stageIndex = 0;
    mission.acceptedAtTick = state.tick;
    mission.lastProgressedTick = state.tick;
    mission.interactiveChoicesThisMonth = 0;
    mission.partyLeaderId = partyEval.partyLeaderId;
    mission.playerHasCommandAuthority = partyEval.playerHasCommandAuthority;

    this.calculateTacticalMatchupModifiers(state, mission);

    mission.stageLog.push(
      `[Stage 1: Briefing] รับสัญญาภารกิจ "${mission.title}" จาก ${mission.issuerName} ณ ${
        mission.location
      } · ผู้นำทีม: ${partyEval.partyLeaderName} (${
        partyEval.playerHasCommandAuthority ? 'คุณมีอำนาจสั่งการหลัก' : 'ผู้นำอาวุโสควบคุมยุทธวิธี'
      })`
    );

    state.availableMissions!.splice(idx, 1);
    state.activeMission = mission;

    // Attach missionContext if there is an active pendingEvent
    this.syncPendingEventMissionContext(state);

    return {
      success: true,
      message: `รับภารกิจ "${mission.title}" เรียบร้อยแล้ว! เริ่มต้นขั้นตอนวางแผนและเตรียมทีม`,
      mission,
    };
  }

  /**
   * Abandons or safely withdraws from the active mission before completion.
   */
  public static abandonOrWithdrawActiveMission(
    state: GameState,
    rng: SeededRNG
  ): {
    success: boolean;
    message: string;
  } {
    if (!state.activeMission) {
      return { success: false, message: 'ไม่มีภารกิจที่กำลังดำเนินการอยู่' };
    }

    const mission = state.activeMission;
    // Clear NPC activeMissionId locks
    for (const npc of state.npcs) {
      if (npc.activeMissionId === mission.instanceId) {
        npc.activeMissionId = null;
      }
    }

    // If we already reached EXPLORATION or later and scouted, treat as INTEL_ONLY_WITHDRAWAL or SAFE_TACTICAL_WITHDRAWAL
    if (mission.stageIndex >= 2) {
      const outcomeCode: MissionCombatOutcomeCode = mission.isScouted
        ? 'INTEL_ONLY_WITHDRAWAL'
        : 'SAFE_TACTICAL_WITHDRAWAL';
      const record = this.finalizeMissionResolution(state, mission, outcomeCode, rng, 'ถอนกำลังเชิงยุทธวิธีเพื่อรักษาชีวิตทีม');
      return {
        success: true,
        message: record.summaryText,
      };
    }

    mission.status = 'ABANDONED';
    state.character.guildReputation = Math.max(0, (state.character.guildReputation || 0) - 3);
    state.activeMission = null;

    return {
      success: true,
      message: `ยกเลิกสัญญาภารกิจ "${mission.title}" ก่อนเข้าพื้นที่ปฏิบัติการ (ชื่อเสียงสมาคม -3)`,
    };
  }

  /**
   * Sections 9 & 10: Advances the active mission through its 9 stages (`BRIEFING` -> `AFTERMATH`).
   * - Strictly preserves `1 Tick = 1 Month`: advancing stages within a month NEVER increments `ageMonths`, NEVER pays salary twice, NEVER adds Focus Progress twice, NEVER ages NPCs twice, and NEVER advances World Tick twice.
   * - Limits interactive tactical steps to max 3 per month (`interactiveChoicesThisMonth <= 3`) unless resolving final extraction/aftermath.
   */
  public static advanceActiveMissionStage(
    state: GameState,
    rng: SeededRNG,
    tacticalDecision:
      | 'STANDARD_ADVANCE'
      | 'SCOUT_AND_ANALYZE'
      | 'CAUTIOUS_FORMATION'
      | 'AGGRESSIVE_STRIKE'
      | 'USE_COUNTER_GEAR'
      | 'CALL_SUPPORT'
      | 'TACTICAL_WITHDRAW' = 'STANDARD_ADVANCE'
  ): {
    success: boolean;
    completed: boolean;
    message: string;
    currentStage?: MissionStageKey;
    historyRecord?: MissionHistoryRecord;
  } {
    this.ensurePhase92State(state);
    const mission = state.activeMission;
    if (!mission) {
      return {
        success: false,
        completed: false,
        message: 'ไม่มีภารกิจที่กำลังดำเนินการอยู่',
      };
    }

    if (tacticalDecision === 'TACTICAL_WITHDRAW') {
      const res = this.abandonOrWithdrawActiveMission(state, rng);
      return {
        success: res.success,
        completed: true,
        message: res.message,
      };
    }

    if (tacticalDecision === 'SCOUT_AND_ANALYZE' && !mission.isScouted) {
      this.scoutMissionOrGate(state, mission.instanceId);
    }

    // Section 13: Autonomous veteran leader protection check
    const partyEval = this.evaluatePartySynergyAndAuthority(state, mission);
    const effectiveDifficulty = mission.isScouted
      ? mission.actualDifficulty
      : mission.estimatedDifficulty;
    const basePower = RPGProgressionEngine.calculateBaseCombatPower(state.character);
    const equipBonus = RPGProgressionEngine.calculateEquipmentPowerBonus(state.character);
    const mods = this.calculateTacticalMatchupModifiers(state, mission);
    const totalPower =
      basePower + equipBonus + partyEval.teamPower + mods.totalTacticalMod;

    // If player orders AGGRESSIVE_STRIKE when severely underpowered and veteran NPC leader is in charge, leader overrides to CAUTIOUS_FORMATION or SAFE_TACTICAL_WITHDRAWAL
    let appliedDecision = tacticalDecision;
    let leaderOverrideNote = '';
    if (
      !partyEval.playerHasCommandAuthority &&
      tacticalDecision === 'AGGRESSIVE_STRIKE' &&
      totalPower + 12 < mission.actualDifficulty
    ) {
      if (mission.stageIndex >= 5 && totalPower + 25 < mission.actualDifficulty) {
        const record = this.finalizeMissionResolution(
          state,
          mission,
          'SAFE_TACTICAL_WITHDRAWAL',
          rng,
          `หัวหน้าปาร์ตี้ "${partyEval.partyLeaderName}" ประเมินว่าพลังของบอสสูงเกินขีดจำกัดทีม จึงสั่งถอนกำลังฉุกเฉินเพื่อรักษาชีวิตสมาชิกทุกคน`
        );
        return {
          success: true,
          completed: true,
          message: record.summaryText,
          historyRecord: record,
        };
      }
      appliedDecision = 'CAUTIOUS_FORMATION';
      leaderOverrideNote = `[คำสั่งหัวหน้าปาร์ตี้ ${partyEval.partyLeaderName}] ปรับแผนจากบุกทะลวงเป็นตั้งขบวนป้องกันรัดกุมเพื่อคุ้มครองสมาชิกที่แรงก์ต่ำกว่า`;
    }

    // Advance 1 or 2 stages smoothly
    const currentStage = MISSION_STAGE_SEQUENCE[mission.stageIndex] || 'BRIEFING';
    if (!mission.stagesCompleted.includes(currentStage)) {
      mission.stagesCompleted.push(currentStage);
    }

    const envDef = ENVIRONMENT_BY_ID[mission.environmentType];
    const bossDef = mission.bossEncounterId ? BOSS_BY_ID[mission.bossEncounterId] : undefined;

    // Apply stage-specific simulation effects
    if (currentStage === 'BRIEFING' || currentStage === 'PREPARATION') {
      if (appliedDecision === 'USE_COUNTER_GEAR') {
        mission.tacticalModifiers.equipmentCounterMod += 4;
        mission.stageLog.push(
          `[${MISSION_STAGE_LABELS_TH[currentStage]}] ตรวจสอบและปรับจูนยุทธภัณฑ์รับมือสภาพแวดล้อม "${
            envDef?.nameThai || mission.environmentType
          }" (+4 โบนัสอุปกรณ์)`
        );
      } else {
        mission.stageLog.push(
          `[${MISSION_STAGE_LABELS_TH[currentStage]}] จัดรูปขบวนปาร์ตี้ (${
            partyEval.rolesCovered.map((r) => PARTY_ROLE_LABELS_TH[r]).join(', ')
          }) พร้อมเข้าพื้นที่`
        );
      }
    } else if (currentStage === 'ENTRY' || currentStage === 'EXPLORATION') {
      // Reveal actual difficulty once inside EXPLORATION if party has Sensor/Researcher/Ranger
      if (!mission.isScouted && partyEval.hasSensorOrResearcher) {
        mission.isScouted = true;
        mission.tacticalModifiers.scoutingIntelMod = 8;
        mission.stageLog.push(
          `[${MISSION_STAGE_LABELS_TH[currentStage]}] หน่วยตรวจจับของทีมสแกนพบความยากจริงของพื้นที่ (${mission.actualDifficulty} · Rank ${mission.actualRank}): ${mission.difficultyDiscrepancyReason}`
        );
      } else {
        mission.stageLog.push(
          `[${MISSION_STAGE_LABELS_TH[currentStage]}] เคลื่อนพลผ่าน "${
            envDef?.nameThai || 'เขตปฏิบัติการ'
          }" รับมืออันตรายประจำพื้นที่ (${envDef?.environmentalHazards[0] || 'กระแสมานาผันผวน'})`
        );
      }
      if (mission.objectives[0]) {
        const targetVal = mission.objectives[0].targetProgress || 100;
        mission.objectives[0].progress = Math.min(
          targetVal,
          (mission.objectives[0].progress || 0) + 50
        );
        if (mission.objectives[0].progress >= targetVal) {
          mission.objectives[0].completed = true;
        }
      }
    } else if (currentStage === 'ENCOUNTER' || currentStage === 'COMPLICATION') {
      const firstMonster =
        (mission.monsterIds[0] && MONSTER_BY_ID[mission.monsterIds[0]]) ||
        PHASE92_MONSTERS.find((m) => m.worldType === mission.world);
      const monName = firstMonster ? firstMonster.name : 'ฝูงอสูรเฝ้าด่าน';

      if (appliedDecision === 'CALL_SUPPORT') {
        mission.tacticalModifiers.partySynergyMod += 5;
        mission.stageLog.push(
          `[${MISSION_STAGE_LABELS_TH[currentStage]}] ส่งสัญญาณประสานทีมสนับสนุนจากสมาคมขณะปะทะ "${monName}" (+5 พลังประสานงาน)`
        );
      } else if (appliedDecision === 'CAUTIOUS_FORMATION') {
        mission.tacticalModifiers.environmentMod += 3;
        mission.stageLog.push(
          `[${MISSION_STAGE_LABELS_TH[currentStage]}] ตั้งแนวป้องกันรับมือ "${monName}" และแก้ทางกลไกในพื้นที่อย่างรัดกุม`
        );
      } else {
        mission.stageLog.push(
          `[${MISSION_STAGE_LABELS_TH[currentStage]}] ปะทะทะลวงแนวป้องกันของ "${monName}" (จุดอ่อน: ${
            firstMonster?.weaknesses.join(', ') || 'กายภาพ/เวท'
          })`
        );
      }
    } else if (currentStage === 'MAIN_OBJECTIVE') {
      // Boss 3-Phase Progression if boss encounter exists (Section 8)
      if (bossDef) {
        mission.bossCurrentPhase = 3;
        mission.bossHpPct = 0;
        mission.stageLog.push(
          `[ห้องบอส: ${bossDef.name}] ปะทะครบ 3 เฟส (${bossDef.behaviorPhases
            .map((p) => p.phaseNameThai)
            .join(' -> ')})`
        );
      } else {
        mission.stageLog.push(
          `[เป้าหมายหลัก] ดำเนินการตามสัญญา "${mission.objectives[0]?.descriptionThai || mission.title}"`
        );
      }
    }

    if (leaderOverrideNote) {
      mission.stageLog.push(leaderOverrideNote);
    }

    // Advance stage index (step through 2 stages per action so a 9-stage mission takes ~3-4 tactical steps, or completes on MAIN_OBJECTIVE/EXTRACTION)
    const stepAdvance =
      currentStage === 'BRIEFING' || currentStage === 'ENTRY' || currentStage === 'ENCOUNTER'
        ? 2
        : 1;
    mission.stageIndex = Math.min(
      MISSION_STAGE_SEQUENCE.length - 1,
      mission.stageIndex + stepAdvance
    );
    mission.currentStage = MISSION_STAGE_SEQUENCE[mission.stageIndex]!;
    mission.interactiveChoicesThisMonth += 1;
    mission.lastProgressedTick = state.tick;

    // If reached EXTRACTION or AFTERMATH, resolve final outcome
    if (
      mission.currentStage === 'EXTRACTION' ||
      mission.currentStage === 'AFTERMATH' ||
      mission.stageIndex >= MISSION_STAGE_SEQUENCE.length - 2
    ) {
      mission.stagesCompleted = [...MISSION_STAGE_SEQUENCE];
      mission.currentStage = 'AFTERMATH';
      const outcomeCode = this.determineMissionOutcomeCode(
        state,
        mission,
        totalPower,
        effectiveDifficulty,
        appliedDecision,
        partyEval,
        rng
      );
      const record = this.finalizeMissionResolution(state, mission, outcomeCode, rng);
      return {
        success: true,
        completed: true,
        message: record.summaryText,
        currentStage: 'AFTERMATH',
        historyRecord: record,
      };
    }

    this.syncPendingEventMissionContext(state);

    return {
      success: true,
      completed: false,
      currentStage: mission.currentStage,
      message: `${
        mission.stageLog[mission.stageLog.length - 1] || 'คืบหน้าสู่ขั้นตอนถัดไป'
      } -> ขั้นตอนปัจจุบัน: ${MISSION_STAGE_LABELS_TH[mission.currentStage]}`,
    };
  }

  /**
   * Section 16: Evaluates tactical power vs actual difficulty and returns one of the 12 Combat Outcome Varieties.
   */
  public static determineMissionOutcomeCode(
    state: GameState,
    mission: MissionInstance,
    totalPower: number,
    effectiveDifficulty: number,
    appliedDecision: string,
    partyEval: ReturnType<typeof Phase92AdventureEngine.evaluatePartySynergyAndAuthority>,
    rng: SeededRNG
  ): MissionCombatOutcomeCode {
    const actualDiff = mission.actualDifficulty;
    const combatMods = CombatResolutionEngine.calculateCombatModifiers(state);
    const fullPower =
      totalPower +
      Math.round(combatMods.skillSynergyPower * 0.6) +
      Math.round(combatMods.trapDetectionBonus * 0.2);

    const successProb = Math.max(
      2,
      Math.min(98, Math.round(52 + (fullPower - actualDiff) * 1.35))
    );
    const roll = rng.nextInt(1, 100);
    const margin = successProb - roll;

    if (margin >= 24) {
      return 'FLAWLESS_SUCCESS';
    }
    if (margin >= 12) {
      return appliedDecision === 'AGGRESSIVE_STRIKE' ? 'SUCCESS_WITH_INJURY' : 'COSTLY_SUCCESS';
    }
    if (margin >= 0) {
      return 'SUCCESS_WITH_INJURY';
    }
    if (margin >= -12) {
      return 'PARTIAL_OBJECTIVE';
    }
    if (margin >= -22) {
      return mission.isScouted ? 'INTEL_ONLY_WITHDRAWAL' : 'SAFE_TACTICAL_WITHDRAWAL';
    }
    if (margin >= -34) {
      return 'INJURED_WITHDRAWAL';
    }
    if (margin >= -45) {
      return state.character.equipment.length > 0 && rng.chance(0.55)
        ? 'FAILED_EQUIPMENT_LOSS'
        : 'FAILED_MISSED_OPPORTUNITY';
    }
    if (
      margin >= -62 ||
      partyEval.hasTank ||
      partyEval.hasHealer ||
      state.character.stats.luck >= 72
    ) {
      // Check if an NPC party member sacrifices to save the player in extreme danger
      if (margin < -54 && partyEval.activeNpcs.length > 0 && rng.chance(0.18)) {
        return 'PARTY_MEMBER_DEATH';
      }
      return 'SEVERE_INJURY_DEFEAT';
    }
    return 'PLAYER_DEATH';
  }

  /**
   * Sections 16, 17, 18, 21, 22, 26: Finalizes mission resolution across all 12 outcomes, enforces unique resolutionId to prevent reward duplication, distributes loot/money with party shares, applies equipment durability & injuries, updates regional economy/safety, and appends MissionHistoryRecord.
   */
  public static finalizeMissionResolution(
    state: GameState,
    mission: MissionInstance,
    outcomeCode: MissionCombatOutcomeCode,
    rng: SeededRNG,
    customReason?: string
  ): MissionHistoryRecord {
    this.ensurePhase92State(state);
    const { character, world } = state;
    const ageYears = Math.floor(character.ageMonths / 12);
    const ageMonths = character.ageMonths % 12;

    // Section 21: Duplicate Reward Prevention Guard
    const alreadyResolved = state.resolvedMissionRewardIds!.includes(mission.resolutionId);

    const tpl = MISSION_TEMPLATE_BY_ID[mission.templateId];
    const baseMoney = tpl ? tpl.baseRewardMoney : 400;
    const baseFame = tpl ? tpl.baseRewardFame : 10;
    const baseMerit = tpl ? tpl.baseRewardMerit : 18;

    const partyEval = this.evaluatePartySynergyAndAuthority(state, mission);
    const activeNpcs = partyEval.activeNpcs;

    // Release NPC activeMissionId locks
    for (const npc of state.npcs) {
      if (npc.activeMissionId === mission.instanceId) {
        npc.activeMissionId = null;
      }
    }

    let moneyEarned = 0;
    let partyMemberSharesPaid = 0;
    let fameEarned = 0;
    let meritEarned = 0;
    const itemsEarned: string[] = [];
    const injuriesSustained: string[] = [];
    const npcCasualties: string[] = [];
    const worldConsequences: string[] = [];

    // Degrade equipped gear durability slightly (Section 19)
    for (const eq of character.equipment) {
      if (eq.equipped && typeof eq.durability === 'number') {
        const loss =
          outcomeCode === 'FAILED_EQUIPMENT_LOSS'
            ? rng.nextInt(25, 45)
            : outcomeCode === 'COSTLY_SUCCESS'
            ? rng.nextInt(10, 18)
            : rng.nextInt(4, 10);
        eq.durability = Math.max(0, eq.durability - loss);
      }
    }

    if (!alreadyResolved) {
      state.resolvedMissionRewardIds!.push(mission.resolutionId);

      // Increment combat/mission experience
      character.combatExperience = (character.combatExperience || 0) + 1;
      for (const npc of activeNpcs) {
        npc.sharedRaidsCount = (npc.sharedRaidsCount || 0) + 1;
        npc.missionsCompletedCount = (npc.missionsCompletedCount || 0) + 1;
        npc.affection = Math.min(100, npc.affection + 2);
        npc.trust = Math.min(100, (npc.trust || npc.affection) + 2);
      }

      const porterBonusMult = partyEval.hasPorter ? 1.15 : 1.0;

      switch (outcomeCode) {
        case 'FLAWLESS_SUCCESS': {
          mission.status = 'COMPLETED';
          const grossMoney = Math.round(baseMoney * 1.25 * porterBonusMult);
          partyMemberSharesPaid =
            activeNpcs.length > 0
              ? Math.round(grossMoney * Math.min(0.45, activeNpcs.length * 0.12))
              : 0;
          moneyEarned = grossMoney - partyMemberSharesPaid;
          fameEarned = Math.round(baseFame * 1.25);
          meritEarned = Math.round(baseMerit * 1.25);

          character.stats.money += moneyEarned;
          character.stats.fame += fameEarned;
          character.rankMerit += meritEarned;
          character.guildReputation = (character.guildReputation || 0) + meritEarned;
          character.stats.mood += 10;

          const dropped = this.grantMissionLootItem(state, mission, rng, true);
          if (dropped) itemsEarned.push(dropped);
          break;
        }

        case 'COSTLY_SUCCESS': {
          mission.status = 'COMPLETED';
          const supplyCost = Math.round(baseMoney * 0.22);
          const grossMoney = Math.round(baseMoney * 1.0 * porterBonusMult) - supplyCost;
          partyMemberSharesPaid =
            activeNpcs.length > 0
              ? Math.round(grossMoney * Math.min(0.4, activeNpcs.length * 0.11))
              : 0;
          moneyEarned = Math.max(50, grossMoney - partyMemberSharesPaid);
          fameEarned = baseFame;
          meritEarned = baseMerit;

          character.stats.money += moneyEarned;
          character.stats.fame += fameEarned;
          character.rankMerit += meritEarned;
          character.guildReputation = (character.guildReputation || 0) + meritEarned;
          character.stats.stress += 4;

          const dropped = this.grantMissionLootItem(state, mission, rng, false);
          if (dropped) itemsEarned.push(dropped);
          break;
        }

        case 'SUCCESS_WITH_INJURY': {
          mission.status = 'COMPLETED';
          const grossMoney = Math.round(baseMoney * 0.95 * porterBonusMult);
          partyMemberSharesPaid =
            activeNpcs.length > 0
              ? Math.round(grossMoney * Math.min(0.4, activeNpcs.length * 0.11))
              : 0;
          moneyEarned = Math.max(40, grossMoney - partyMemberSharesPaid);
          fameEarned = Math.max(2, Math.round(baseFame * 0.9));
          meritEarned = Math.max(5, Math.round(baseMerit * 0.9));

          character.stats.hp = Math.max(12, character.stats.hp - rng.nextInt(10, 20));
          character.stats.money += moneyEarned;
          character.stats.fame += fameEarned;
          character.rankMerit += meritEarned;
          character.guildReputation = (character.guildReputation || 0) + meritEarned;
          character.stats.stress += 6;

          const inj = CharacterEngine.inflictInjury(
            character,
            'Minor Injury',
            `บาดแผลจากการปะทะใน ${mission.title}`,
            mission.location
          );
          injuriesSustained.push(`${inj.name} (${inj.severity})`);

          const dropped = this.grantMissionLootItem(state, mission, rng, false);
          if (dropped) itemsEarned.push(dropped);
          break;
        }

        case 'PARTIAL_OBJECTIVE': {
          mission.status = 'PARTIAL_SUCCESS';
          const grossMoney = Math.round(baseMoney * 0.5 * porterBonusMult);
          partyMemberSharesPaid =
            activeNpcs.length > 0
              ? Math.round(grossMoney * Math.min(0.35, activeNpcs.length * 0.1))
              : 0;
          moneyEarned = Math.max(25, grossMoney - partyMemberSharesPaid);
          fameEarned = Math.max(1, Math.round(baseFame * 0.4));
          meritEarned = Math.max(3, Math.round(baseMerit * 0.45));

          character.stats.hp = Math.max(15, character.stats.hp - rng.nextInt(8, 16));
          character.stats.money += moneyEarned;
          character.stats.fame += fameEarned;
          character.rankMerit += meritEarned;
          character.guildReputation = (character.guildReputation || 0) + meritEarned;
          break;
        }

        case 'INTEL_ONLY_WITHDRAWAL': {
          mission.status = 'PARTIAL_SUCCESS';
          moneyEarned = Math.round(baseMoney * 0.25);
          fameEarned = 2;
          meritEarned = Math.max(2, Math.round(baseMerit * 0.25));
          character.stats.money += moneyEarned;
          character.rankMerit += meritEarned;
          character.guildReputation = (character.guildReputation || 0) + meritEarned;
          break;
        }

        case 'SAFE_TACTICAL_WITHDRAWAL': {
          mission.status = 'PARTIAL_SUCCESS';
          moneyEarned = Math.round(baseMoney * 0.12);
          meritEarned = 2;
          character.stats.money += moneyEarned;
          character.rankMerit += meritEarned;
          break;
        }

        case 'INJURED_WITHDRAWAL': {
          mission.status = 'FAILED';
          character.stats.hp = Math.max(10, character.stats.hp - rng.nextInt(16, 28));
          character.stats.stress += 12;
          const inj = CharacterEngine.inflictInjury(
            character,
            'Moderate Injury',
            `บาดเจ็บระหว่างถอนกำลังฉุกเฉินจาก ${mission.title}`,
            mission.location
          );
          injuriesSustained.push(`${inj.name} (${inj.severity})`);
          break;
        }

        case 'FAILED_EQUIPMENT_LOSS': {
          mission.status = 'FAILED';
          character.stats.hp = Math.max(12, character.stats.hp - rng.nextInt(14, 24));
          character.stats.stress += 14;
          const breakable = character.equipment.find((e) => e.rarity === 'Common' || e.rarity === 'Rare');
          if (breakable) {
            breakable.equipped = false;
            breakable.durability = 0;
            injuriesSustained.push(`ยุทธภัณฑ์ "${breakable.name}" เสียหายหนักจากการรับแรงกระแทก`);
          }
          break;
        }

        case 'FAILED_MISSED_OPPORTUNITY': {
          mission.status = 'FAILED';
          character.stats.stress += 10;
          character.stats.mood -= 8;
          character.guildReputation = Math.max(0, (character.guildReputation || 0) - 4);
          break;
        }

        case 'SEVERE_INJURY_DEFEAT': {
          mission.status = 'FAILED';
          character.stats.hp = Math.max(5, character.stats.hp - rng.nextInt(32, 52));
          character.stats.stress += 22;
          character.stats.mood -= 18;
          state.storyFlags['first_severe_injury_survived'] = true;
          state.storyFlags['survived_gate_catastrophe'] = true;

          const inj = CharacterEngine.inflictInjury(
            character,
            'Severe Injury',
            `บาดเจ็บสาหัสจากการพ่ายแพ้ใน ${mission.title}`,
            mission.location
          );
          injuriesSustained.push(`${inj.name} (${inj.severity})`);

          if (activeNpcs.length > 0 && rng.chance(0.45)) {
            const hitNpc = rng.pick(activeNpcs);
            hitNpc.injuryStatus = 'Severe Injury';
            hitNpc.injuryRecoveryMonths = 3;
            injuriesSustained.push(`${hitNpc.name} บาดเจ็บหนักขณะคุ้มกันทีม (พักฟื้น 3 เดือน)`);
          }
          break;
        }

        case 'PARTY_MEMBER_DEATH': {
          mission.status = 'FAILED';
          character.stats.hp = Math.max(8, character.stats.hp - rng.nextInt(25, 40));
          character.stats.stress += 30;
          character.stats.mood -= 25;

          if (activeNpcs.length > 0) {
            const fallenNpc = rng.pick(activeNpcs);
            npcCasualties.push(fallenNpc.name);
            fallenNpc.inParty = false;
            fallenNpc.activeMissionId = null;
            NPCSimulationEngine.handleNpcDeathAndSuccession(
              state,
              fallenNpc,
              `สละชีวิตเข้าคุ้มกันทีมในภารกิจ "${mission.title}" ณ ${mission.location}`,
              rng
            );
          }
          break;
        }

        case 'PLAYER_DEATH': {
          mission.status = 'FAILED';
          character.stats.hp = 0;
          character.alive = false;
          character.deathCause = `เสียชีวิตในภารกิจ "${mission.title}" ณ ${mission.location}`;
          character.deathTick = state.tick;
          state.status = 'DEAD';
          state.playbackMode = 'ENDED';
          state.wasAutoRunning = false;
          state.pendingEvent = null;
          state.activeMission = null;
          break;
        }
      }

      // Section 22 & 29: Apply Regional Economy, Safety & Gate Status Effects
      const isClear =
        outcomeCode === 'FLAWLESS_SUCCESS' ||
        outcomeCode === 'COSTLY_SUCCESS' ||
        outcomeCode === 'SUCCESS_WITH_INJURY';

      if (isClear) {
        state.storyFlags['first_dungeon_cleared'] = true;
        if (mission.actualRank === 'A') {
          state.storyFlags['cleared_rank_a_dungeon'] = true;
        } else if (mission.actualRank === 'S') {
          state.storyFlags['cleared_rank_a_dungeon'] = true;
          state.storyFlags['cleared_rank_s_dungeon'] = true;
        }

        world.economy = Math.min(100, world.economy + 1.2);
        world.publicSafety = Math.min(100, world.publicSafety + 1.5);
        world.threatLevel = Math.max(5, world.threatLevel - 2.0);
        worldConsequences.push(
          `ความปลอดภัยใน ${mission.location} เพิ่มขึ้น (+1.5) · เศรษฐกิจและการหมุนเวียนวัตถุดิบดีขึ้น (+1.2)`
        );

        if (mission.gateInstanceId && world.activeGates) {
          const gate = world.activeGates.find((g) => g.id === mission.gateInstanceId);
          if (gate) {
            gate.status = 'CLEARED';
            gate.instabilityPct = 0;
            gate.stability = 100;
            worldConsequences.push(`ปิดผนึก/เคลียร์ "${gate.name}" สำเร็จ!`);
          }
        }
      } else if (
        outcomeCode === 'PARTIAL_OBJECTIVE' ||
        outcomeCode === 'INTEL_ONLY_WITHDRAWAL' ||
        outcomeCode === 'SAFE_TACTICAL_WITHDRAWAL'
      ) {
        if (mission.gateInstanceId && world.activeGates) {
          const gate = world.activeGates.find((g) => g.id === mission.gateInstanceId);
          if (gate && gate.status !== 'CLEARED') {
            worldConsequences.push(
              `บรรลุเป้าหมายบางส่วน แต่ "${gate.name}" ยังคงเปิดอยู่และต้องการการจัดการต่อ`
            );
          }
        }
      } else if (
        outcomeCode === 'SEVERE_INJURY_DEFEAT' ||
        outcomeCode === 'PARTY_MEMBER_DEATH' ||
        outcomeCode === 'FAILED_MISSED_OPPORTUNITY'
      ) {
        world.threatLevel = Math.min(100, world.threatLevel + 1.5);
        worldConsequences.push(`ภัยคุกคามในพื้นที่ ${mission.location} ยังคงอยู่ (+1.5 Threat)`);
      }

      // Sync Single Source of Truth for Money & Record in transactionLedger if moneyEarned > 0
      if (state.personalFinances) {
        state.personalFinances.cash = character.stats.money;
      }
      if (moneyEarned > 0 && state.personalFinances) {
        state.personalFinances.transactionLedger =
          state.personalFinances.transactionLedger || [];
        state.personalFinances.transactionLedger.unshift({
          id: `tx_${mission.resolutionId}`,
          tick: state.tick,
          ageYears,
          category: 'quest_reward',
          amount: moneyEarned,
          description: `ค่าตอบแทนภารกิจ "${mission.title}" (หลังหักส่วนแบ่งทีม ${partyMemberSharesPaid} 🪙)`,
          balanceAfter: character.stats.money,
        });
        if (state.personalFinances.transactionLedger.length > 60) {
          state.personalFinances.transactionLedger.length = 60;
        }
      }

      // Grant skill experience if alive
      if (character.alive) {
        const primarySkill =
          character.skills[0]?.id ||
          (character.world === 'isekai' ? 'skill_swordsmanship' : 'skill_cqc_combat');
        RPGProgressionEngine.grantSkillExperience(character, primarySkill, 26);
      }
    }

    const potCap = CharacterEngine.getEffectivePotentialCap(character);
    CharacterEngine.clampStats(character.stats, ageYears, character.awakened, potCap);

    const outcomeLabel = COMBAT_OUTCOME_LABELS_TH[outcomeCode];
    const summaryText =
      customReason ||
      `[${outcomeLabel}] ภารกิจ "${mission.title}" ณ ${mission.location} สิ้นสุดลง · รับเงินสุทธิ +${moneyEarned} 🪙${
        partyMemberSharesPaid > 0 ? ` (แบ่งสมาชิกทีม ${partyMemberSharesPaid} 🪙)` : ''
      } · ชื่อเสียง +${fameEarned} · ผลงาน +${meritEarned}${
        itemsEarned.length > 0 ? ` · ได้รับไอเท็ม: ${itemsEarned.join(', ')}` : ''
      }${injuriesSustained.length > 0 ? ` · บาดเจ็บ/เสียหาย: ${injuriesSustained.join(', ')}` : ''}${
        npcCasualties.length > 0 ? ` · สูญเสียสมาชิกทีม: ${npcCasualties.join(', ')}` : ''
      }`;

    const historyRecord: MissionHistoryRecord = {
      id: `mhist_${mission.instanceId}_${state.tick}`,
      instanceId: mission.instanceId,
      resolutionId: mission.resolutionId,
      missionTitle: mission.title,
      missionType: mission.missionType,
      world: mission.world,
      rank: mission.actualRank,
      environmentType: mission.environmentType,
      location: mission.location,
      tickCompleted: state.tick,
      ageYears,
      ageMonths,
      outcomeCode,
      status: mission.status,
      partyMembers: partyEval.partyMembersFormatted,
      partyLeaderName: partyEval.partyLeaderName,
      stagesCleared: mission.stagesCompleted.length,
      moneyEarned,
      partyMemberSharesPaid,
      fameEarned,
      meritEarned,
      itemsEarned,
      injuriesSustained,
      npcCasualties,
      worldConsequences,
      summaryText,
    };

    state.missionHistory!.unshift(historyRecord);
    if (state.missionHistory!.length > 50) {
      state.missionHistory!.length = 50;
    }

    // Phase 9.8A: Feed real mission outcome into the character's Power Experience Ledger
    const missionSucceeded =
      mission.status === 'COMPLETED' || mission.status === 'PARTIAL_SUCCESS';
    Phase98APowerEvolutionEngine.recordMissionExperience(
      state,
      missionSucceeded,
      mission.missionType
    );
    // Phase 9.8B: Advance mastery & usage count for equipped active custom skills used on mission
    const activeCustomIds = state.character.powerEvolutionState?.activeCustomSkillIds || [];
    for (const cskId of activeCustomIds) {
      Phase98BCustomSkillEngine.recordCustomSkillUsage(state, cskId, missionSucceeded);
    }

    // Also push a compatible DungeonExpeditionReport so legacy UI/analytics remain 100% synced
    const legacyStatus: DungeonExpeditionReport['status'] =
      outcomeCode === 'FLAWLESS_SUCCESS' || outcomeCode === 'COSTLY_SUCCESS'
        ? 'SUCCESS'
        : outcomeCode === 'SUCCESS_WITH_INJURY'
        ? 'SUCCESS_INJURED'
        : outcomeCode === 'PARTIAL_OBJECTIVE' ||
          outcomeCode === 'INTEL_ONLY_WITHDRAWAL' ||
          outcomeCode === 'SAFE_TACTICAL_WITHDRAWAL'
        ? 'PARTIAL_SUCCESS'
        : outcomeCode === 'SEVERE_INJURY_DEFEAT' || outcomeCode === 'PARTY_MEMBER_DEATH'
        ? 'SEVERE_INJURY'
        : outcomeCode === 'PLAYER_DEATH'
        ? 'DEATH'
        : 'FAILED_ESCAPED';

    const report: DungeonExpeditionReport = {
      id: `dng_rep_${mission.instanceId}`,
      tick: state.tick,
      ageYears,
      dungeonName: mission.title,
      dungeonRank: mission.actualRank,
      difficulty: mission.actualDifficulty,
      playerPower:
        RPGProgressionEngine.calculateBaseCombatPower(character) +
        RPGProgressionEngine.calculateEquipmentPowerBonus(character) +
        partyEval.teamPower,
      teamPower: partyEval.teamPower,
      compatibilityBonus: partyEval.compatibilityBonus,
      requiredPower: mission.actualDifficulty,
      status: legacyStatus,
      narrativeLog: [...mission.stageLog, summaryText],
      moneyEarned,
      fameEarned,
      meritEarned,
      itemDropped: itemsEarned[0],
      injurySustained: injuriesSustained[0],
    };

    state.dungeonReports.unshift(report);
    if (state.dungeonReports.length > 35) {
      state.dungeonReports.pop();
    }

    // Append to lifeLog
    state.lifeLog.unshift({
      id: `log_mis_${mission.instanceId}_${state.tick}`,
      tick: state.tick,
      ageYears,
      ageMonths,
      category: 'combat',
      eventTypeTag: `ภารกิจ (${mission.missionType})`,
      title: `สรุปภารกิจ: ${mission.title} [${outcomeLabel}]`,
      decisionText: `ปฏิบัติภารกิจ ${mission.title}`,
      outcomeText: summaryText,
      impactList: [
        outcomeLabel,
        ...(moneyEarned > 0 ? [`MONEY +${moneyEarned}`] : []),
        ...(fameEarned > 0 ? [`FAME +${fameEarned}`] : []),
        ...(meritEarned > 0 ? [`MERIT +${meritEarned}`] : []),
        ...itemsEarned.map((it) => `ไอเท็ม: ${it}`),
        ...injuriesSustained.map((ij) => `บาดเจ็บ: ${ij}`),
      ],
      detail: summaryText,
      isMajor:
        outcomeCode === 'FLAWLESS_SUCCESS' ||
        outcomeCode === 'SEVERE_INJURY_DEFEAT' ||
        outcomeCode === 'PARTY_MEMBER_DEATH' ||
        outcomeCode === 'PLAYER_DEATH' ||
        getRankIndex(mission.actualRank) >= getRankIndex('A'),
    });

    // Clear activeMission after recording
    state.activeMission = null;
    this.syncPendingEventMissionContext(state);

    if (DeathEngine.checkMortality(state, rng)) {
      state.playbackMode = 'ENDED';
      state.wasAutoRunning = false;
      const summary = DeathEngine.buildLifeSummary(state);
      DeathEngine.saveToLegacyArchive(summary);
    }

    return historyRecord;
  }

  /**
   * Grants a weighted loot item from Phase 9.2 100-item catalog or boss drops when clearing a mission.
   */
  public static grantMissionLootItem(
    state: GameState,
    mission: MissionInstance,
    rng: SeededRNG,
    guaranteedDrop = false
  ): string | undefined {
    if (!guaranteedDrop && !rng.chance(0.55)) {
      return undefined;
    }

    const { character } = state;
    const bossDef = mission.bossEncounterId ? BOSS_BY_ID[mission.bossEncounterId] : undefined;

    if (bossDef && bossDef.guaranteedDropItemIds.length > 0 && rng.chance(0.65)) {
      const dropId = rng.pick(bossDef.guaranteedDropItemIds);
      const item = PHASE92_EQUIPMENT_BY_ID[dropId];
      if (item) {
        RPGProgressionEngine.grantEquipmentToCharacter(character, item);
        return item.name;
      }
    }

    const tpl = MISSION_TEMPLATE_BY_ID[mission.templateId];
    if (tpl && tpl.rewardItemPoolIds.length > 0) {
      const pickId = rng.pick(tpl.rewardItemPoolIds);
      const item = PHASE92_EQUIPMENT_BY_ID[pickId];
      if (item) {
        RPGProgressionEngine.grantEquipmentToCharacter(character, item);
        return item.name;
      }
    }

    const eligiblePool = PHASE92_EQUIPMENT_ITEMS.filter(
      (it) =>
        (it.world === character.world || it.world === 'common') &&
        getRankIndex(it.rank) <= getRankIndex(mission.actualRank)
    );
    if (eligiblePool.length === 0) return undefined;
    const picked = rng.pick(eligiblePool);
    RPGProgressionEngine.grantEquipmentToCharacter(character, picked);
    return picked.name;
  }

  /**
   * Section 32: Synchronizes `pendingEvent.missionContext` whenever an active mission exists so ChoiceEventModal displays Mission Name, Current Stage, Party Members, Known Threats, and Current Objective.
   */
  public static syncPendingEventMissionContext(state: GameState): void {
    if (!state.pendingEvent) return;
    const mission = state.activeMission;
    if (!mission) {
      delete state.pendingEvent.missionContext;
      return;
    }

    const partyEval = this.evaluatePartySynergyAndAuthority(state, mission);
    const envDef = ENVIRONMENT_BY_ID[mission.environmentType];
    const bossDef = mission.bossEncounterId ? BOSS_BY_ID[mission.bossEncounterId] : undefined;
    const knownThreats: string[] = [];
    if (envDef) {
      knownThreats.push(`${envDef.nameThai} (${envDef.environmentalHazards[0] || 'สภาพแวดล้อมเสี่ยง'})`);
    }
    if (mission.isScouted && bossDef) {
      knownThreats.push(`บอส: ${bossDef.name} (จุดอ่อน: ${bossDef.weaknesses.slice(0, 2).join(', ')})`);
    } else if (!mission.isScouted) {
      knownThreats.push(`ระดับประเมิน Rank ${mission.estimatedRank} (ยังไม่ได้ลาดตระเวนเชิงลึก)`);
    }

    const activeObj =
      mission.objectives.find((o) => !o.completed)?.descriptionThai ||
      mission.objectives[0]?.descriptionThai ||
      mission.title;

    state.pendingEvent.missionContext = {
      missionId: mission.instanceId,
      missionTitle: mission.title,
      missionType: mission.missionType,
      currentStage: mission.currentStage,
      stageLabel: MISSION_STAGE_LABELS_TH[mission.currentStage],
      environmentName: envDef ? envDef.nameThai : mission.environmentType,
      partyMembers: [
        `${state.character.name} (${this.getPlayerPartyRole(state.character)})`,
        ...partyEval.partyMembersFormatted,
      ],
      knownThreats,
      currentObjective: activeObj,
      estimatedRank: mission.estimatedRank,
      isScouted: mission.isScouted,
    };
  }

  /**
   * Sections 10, 25, 29, 30: Called once per monthly tick inside `LifeSimulationEngine.processOneMonthTick`.
   * - Resets `interactiveChoicesThisMonth = 0` on activeMission.
   * - If `state.currentFocus === 'adventure'` or an activeMission is in progress, automatically progresses the active mission by 1 stage (or auto-accepts an eligible career-matched mission during high-speed Auto Play when focus is 'adventure' and player is >= 15).
   * - Handles mission expiration and autonomous NPC Guild responses to open gates/missions.
   */
  public static processMonthlyMissionTick(
    state: GameState,
    rng: SeededRNG
  ): {
    missionLog: string | null;
    guildInterceptLog: string | null;
  } {
    this.ensurePhase92State(state);
    let missionLog: string | null = null;
    let guildInterceptLog: string | null = null;

    // 1. If player has an active mission, reset monthly decision counter and progress stage
    if (state.activeMission) {
      state.activeMission.interactiveChoicesThisMonth = 0;

      // Check deadline expiration
      if (state.tick > state.activeMission.deadlineTick) {
        const expiredTitle = state.activeMission.title;
        for (const npc of state.npcs) {
          if (npc.activeMissionId === state.activeMission.instanceId) {
            npc.activeMissionId = null;
          }
        }
        state.activeMission.status = 'EXPIRED';
        state.activeMission = null;
        missionLog = `ภารกิจ "${expiredTitle}" หมดเวลาตามสัญญาและถูกโอนให้ทีมอื่นของสมาคม`;
      } else {
        const stepDecision =
          state.currentFocus === 'adventure' && !state.activeMission.isScouted
            ? 'SCOUT_AND_ANALYZE'
            : 'STANDARD_ADVANCE';
        const res = this.advanceActiveMissionStage(state, rng, stepDecision);
        missionLog = res.message;
      }
    } else if (
      state.currentFocus === 'adventure' &&
      Math.floor(state.character.ageMonths / 12) >= 15 &&
      state.character.stats.hp >= 40 &&
      rng.chance(0.42)
    ) {
      // Section 25: When Monthly Focus is 'adventure' and player has no active mission, automatically start an eligible career-matched mission so Auto Play also experiences multi-stage missions!
      const eligibleMissions = (state.availableMissions || []).filter(
        (m) => this.checkMissionEligibility(state, m).allowed
      );
      if (eligibleMissions.length > 0) {
        const recommended =
          eligibleMissions.find((m) => this.checkMissionEligibility(state, m).isCareerRecommended) ||
          eligibleMissions[0]!;
        const acc = this.acceptMission(state, recommended.instanceId);
        if (acc.success) {
          missionLog = `[Focus: ออกสำรวจ] เข้ารับสัญญาภารกิจ "${recommended.title}" (${recommended.missionType})`;
        }
      }
    }

    // 2. Section 29 & 30: Autonomous NPC Guild Mission & Gate Response (every 3 months)
    if (state.tick % 3 === 0) {
      this.refreshAvailableMissions(state);

      const urgentGates = (state.world.activeGates || []).filter(
        (g) => g.status !== 'CLEARED' && (g.instabilityPct ?? g.instability ?? 0) >= 75
      );
      if (urgentGates.length > 0 && rng.chance(0.5)) {
        const targetGate = urgentGates[0]!;
        const activeGuilds = state.world.factions.filter(
          (f) => (f.type === 'guild' || f.type === 'association') && f.status !== 'collapsed'
        );
        if (activeGuilds.length > 0) {
          const guild = rng.pick(activeGuilds);
          targetGate.assignedGuildId = guild.id;
          const nextInstab = Math.max(25, (targetGate.instabilityPct ?? targetGate.instability ?? 75) - 35);
          targetGate.instabilityPct = nextInstab;
          targetGate.instability = nextInstab;
          targetGate.stability = 100 - nextInstab;
          guildInterceptLog = `[ปฏิบัติการกิลด์] ${guild.name} ส่งหน่วยจู่โจมเข้าควบคุมเสถียรภาพของ "${targetGate.name}" ป้องกันวิกฤต Dungeon Break`;
        }
      }
    }

    return {
      missionLog,
      guildInterceptLog,
    };
  }
}
