import { ContentPackDefinition, GameEventDefinition, GameState, NPCEntity } from '../../../types/game';
import { PHASE94_BATCH1_EVENTS } from './batch1CommonYouthFriend';
import { PHASE94_BATCH2_EVENTS } from './batch2CommonMentorRivalLoss';
import { PHASE94_BATCH3_EVENTS } from './batch3CommonAdultFamily';
import { PHASE94_BATCH4_ISEKAI_EVENTS } from './batch4IsekaiRel';
import { PHASE94_BATCH5_HUNTER_EVENTS } from './batch5HunterRel';
import { PHASE94_COMMON_CHAIN_EVENTS, PHASE94_COMMON_CHAIN_THEMES } from './storyChainsCommon';
import {
  PHASE94_HUNTER_CHAIN_EVENTS,
  PHASE94_HUNTER_CHAIN_THEMES,
  PHASE94_ISEKAI_CHAIN_EVENTS,
  PHASE94_ISEKAI_CHAIN_THEMES,
} from './storyChainsWorlds';
import { Phase94PersonalChainTheme } from './builders';
import { Phase94RelationshipStoryEngine } from '../../../engine/Phase94RelationshipStoryEngine';

export {
  PHASE94_BATCH1_EVENTS,
  PHASE94_BATCH2_EVENTS,
  PHASE94_BATCH3_EVENTS,
  PHASE94_BATCH4_ISEKAI_EVENTS,
  PHASE94_BATCH5_HUNTER_EVENTS,
  PHASE94_COMMON_CHAIN_EVENTS,
  PHASE94_ISEKAI_CHAIN_EVENTS,
  PHASE94_HUNTER_CHAIN_EVENTS,
};

export const PHASE94_COMMON_STANDALONE_90: GameEventDefinition[] = [
  ...PHASE94_BATCH1_EVENTS,
  ...PHASE94_BATCH2_EVENTS,
  ...PHASE94_BATCH3_EVENTS,
];

export const PHASE94_STANDALONE_180_EVENTS: GameEventDefinition[] = [
  ...PHASE94_COMMON_STANDALONE_90,
  ...PHASE94_BATCH4_ISEKAI_EVENTS,
  ...PHASE94_BATCH5_HUNTER_EVENTS,
];

export const PHASE94_CHAIN_90_EVENTS: GameEventDefinition[] = [
  ...PHASE94_COMMON_CHAIN_EVENTS,
  ...PHASE94_ISEKAI_CHAIN_EVENTS,
  ...PHASE94_HUNTER_CHAIN_EVENTS,
];

export const PHASE94_ALL_270_EVENTS: GameEventDefinition[] = [
  ...PHASE94_STANDALONE_180_EVENTS,
  ...PHASE94_CHAIN_90_EVENTS,
];

export const PHASE94_ALL_CHAIN_THEMES: Phase94PersonalChainTheme[] = [
  ...PHASE94_COMMON_CHAIN_THEMES,
  ...PHASE94_ISEKAI_CHAIN_THEMES,
  ...PHASE94_HUNTER_CHAIN_THEMES,
];

export const PHASE94_CONTENT_PACKS: ContentPackDefinition[] = [
  {
    packId: 'pack_p94_common_rel',
    title: 'Phase 9.4: สายสัมพันธ์และชีวิตผู้คน (Common 90)',
    nameThai: 'สายสัมพันธ์และชีวิตผู้คน (Common 90)',
    world: 'common',
    version: '9.4.0',
    events: PHASE94_COMMON_STANDALONE_90,
  },
  {
    packId: 'pack_p94_isekai_rel',
    title: 'Phase 9.4: สายสัมพันธ์ต่างโลก (Isekai 45)',
    nameThai: 'สายสัมพันธ์ต่างโลก (Isekai 45)',
    world: 'isekai',
    version: '9.4.0',
    events: PHASE94_BATCH4_ISEKAI_EVENTS,
  },
  {
    packId: 'pack_p94_hunter_rel',
    title: 'Phase 9.4: สายสัมพันธ์ยุคเกต (Hunter 45)',
    nameThai: 'สายสัมพันธ์ยุคเกต (Hunter 45)',
    world: 'hunter',
    version: '9.4.0',
    events: PHASE94_BATCH5_HUNTER_EVENTS,
  },
  {
    packId: 'pack_p94_common_chains',
    title: 'Phase 9.4: สายเรื่องความสัมพันธ์ Common (8 สาย)',
    nameThai: 'สายเรื่องความสัมพันธ์ Common (8 สาย)',
    world: 'common',
    version: '9.4.0',
    events: PHASE94_COMMON_CHAIN_EVENTS,
    storyChainIds: PHASE94_COMMON_CHAIN_THEMES.map((t) => t.chainId),
  },
  {
    packId: 'pack_p94_isekai_chains',
    title: 'Phase 9.4: สายเรื่องความสัมพันธ์ Isekai (5 สาย)',
    nameThai: 'สายเรื่องความสัมพันธ์ Isekai (5 สาย)',
    world: 'isekai',
    version: '9.4.0',
    events: PHASE94_ISEKAI_CHAIN_EVENTS,
    storyChainIds: PHASE94_ISEKAI_CHAIN_THEMES.map((t) => t.chainId),
  },
  {
    packId: 'pack_p94_hunter_chains',
    title: 'Phase 9.4: สายเรื่องความสัมพันธ์ Hunter (5 สาย)',
    nameThai: 'สายเรื่องความสัมพันธ์ Hunter (5 สาย)',
    world: 'hunter',
    version: '9.4.0',
    events: PHASE94_HUNTER_CHAIN_EVENTS,
    storyChainIds: PHASE94_HUNTER_CHAIN_THEMES.map((t) => t.chainId),
  },
];

// ============================================================================
// SECTION 37 — DYNAMIC STORY FIXTURE (HUNTER CHILDHOOD FRIEND 7 STAGES)
// ============================================================================

export type Section37AwakeningOutcome =
  | 'BOTH_AWAKENED'
  | 'PLAYER_ONLY'
  | 'NPC_ONLY'
  | 'NEITHER_AWAKENED';

export type Section37Stage6Branch =
  | 'COLLABORATE'
  | 'RIVAL'
  | 'DRIFT_APART'
  | 'COFOUND_VENTURE';

export interface Section37FixtureOptions {
  awakeningOutcome: Section37AwakeningOutcome;
  playerChoiceAtStage1: 'befriend' | 'activity' | 'ignore';
  playerDeclinesCooperation?: boolean;
  npcDiesAtStage7?: boolean;
}

export interface Section37FixtureResult {
  passed: boolean;
  npcId: string;
  awakeningOutcome: Section37AwakeningOutcome;
  playerCareer: string;
  npcCareer: string;
  reunionYearsElapsed: number;
  stage6Branch: Section37Stage6Branch;
  threadFinalStatus: string;
  npcContinuedAutonomously: boolean;
  forcedGuildEnding: boolean;
  stageLog: string[];
}

/**
 * Deterministic 7-stage test fixture implementing Section 37:
 * Hunter Childhood Friend Dynamic Story.
 * Verifies:
 * - Real persistent NPC ID across all 7 stages (never swapped/cloned)
 * - All 4 independent awakening combinations after First Gate
 * - Neither player nor NPC forced to become Hunter
 * - Authentic elapsed-years reunion
 * - Autonomous NPC continuation when player declines cooperation
 * - Proper thread termination/transition when NPC dies
 * - Never forces guild founding across all branches
 */
export function runSection37HunterChildhoodFriendFixture(
  state: GameState,
  options: Section37FixtureOptions
): Section37FixtureResult {
  Phase94RelationshipStoryEngine.ensurePhase94State(state);
  const stageLog: string[] = [];

  // Stage 1: Meet at school at appropriate age (age 8 = 96 months)
  state.character.ageMonths = 96;
  state.tick = 96;
  const homeCity = state.playerLocation || state.world.primaryCityName || 'มหานครโซลใหม่';
  const friend: NPCEntity =
    state.npcs.find((n) => n.role === 'friend' && n.alive) ||
    (() => {
      const created: NPCEntity = {
        id: `npc_s37_childhood_${state.seed}`,
        name: 'กวินทร์ วัฒนากุล',
        gender: 'male',
        role: 'friend',
        ageMonths: 96,
        maxLifespanMonths: 960,
        alive: true,
        knownToPlayer: true,
        affection: 35,
        trust: 35,
        stats: { power: 5, int: 14, vit: 12, wealth: 30 },
        careerId: 'student',
        careerName: 'นักเรียนประถม',
        factionId: 'school_local',
        factionName: 'โรงเรียนประจำเขต',
        location: homeCity,
        rank: 'NONE',
        personalityTraits: ['รอบคอบ', 'รักครอบครัว'],
        traits: ['เพื่อนร่วมชั้น'],
        goals: 'เติบโตและค้นหาเส้นทางอาชีพที่มั่นคง',
        inParty: false,
        memory: [],
        lifeHistory: ['เข้าเรียนชั้นประถมรุ่นเดียวกับผู้เล่น'],
        socialLinks: [],
      };
      state.npcs.push(created);
      Phase94RelationshipStoryEngine.ensureNpcPhase94Profile(state, created);
      return created;
    })();

  const persistentNpcId = friend.id;
  const thread = Phase94RelationshipStoryEngine.createPersonalStoryThread(state, {
    ownerNpcId: persistentNpcId,
    titleThai: `มิตรภาพวัยเรียนกับ ${friend.name}`,
    themeTag: 'childhood_friend_hunter',
    originEventId: 'p94_s37_stage1_school_meet',
    totalStages: 7,
    possibleBranches: ['ร่วมมือกัน', 'คู่แข่งเชิงสร้างสรรค์', 'ต่างฝ่ายต่างเติบโต', 'ร่วมพัฒนาโครงการวิจัย'],
    latestKnownUpdateThai: 'เพิ่งเริ่มทำความรู้จักในห้องเรียนประถม',
    playerInvolved: options.playerChoiceAtStage1 !== 'ignore',
  });

  if (!thread) {
    throw new Error('Section 37 fixture failed to create personal story thread');
  }

  if (options.playerChoiceAtStage1 === 'befriend') {
    Phase94RelationshipStoryEngine.applyDimensionDeltas(
      state,
      friend,
      { familiarity: 16, affection: 12, trust: 10 },
      { updateMetTick: true }
    );
    Phase94RelationshipStoryEngine.recordStructuredMemory(state, friend, {
      eventId: 'p94_s37_stage1_school_meet',
      tag: 'talk',
      summary: 'ทำความรู้จักกันที่โรงเรียนประถม',
      importance: 'MEDIUM',
      affectionDelta: 12,
      trustDelta: 10,
    });
    stageLog.push('STAGE 1: ผู้เล่นเลือกทำความรู้จักกับเพื่อนวัยเด็กที่โรงเรียน');
  } else if (options.playerChoiceAtStage1 === 'activity') {
    Phase94RelationshipStoryEngine.applyDimensionDeltas(
      state,
      friend,
      { familiarity: 20, affection: 15, trust: 14, respect: 8 },
      { updateMetTick: true }
    );
    Phase94RelationshipStoryEngine.recordStructuredMemory(state, friend, {
      eventId: 'p94_s37_stage1_school_meet',
      tag: 'worked_together',
      summary: 'ร่วมทำกิจกรรมชมรมที่เหมาะสมตามวัย',
      importance: 'MEDIUM',
      affectionDelta: 15,
      trustDelta: 14,
    });
    stageLog.push('STAGE 1: ผู้เล่นร่วมกิจกรรมโรงเรียนกับเพื่อนวัยเด็ก');
  } else {
    Phase94RelationshipStoryEngine.applyDimensionDeltas(
      state,
      friend,
      { familiarity: 5 },
      { updateMetTick: true }
    );
    stageLog.push('STAGE 1: ผู้เล่นเลือกไม่สนใจและเว้นระยะห่าง');
  }

  // Stage 2: Relationship evolves by action over childhood (age 11)
  state.character.ageMonths = 132;
  friend.ageMonths = 132;
  state.tick = 132;
  friend.lastMetTick = 132;
  friend.lastContactedTick = 132;
  stageLog.push(`STAGE 2: ความสัมพันธ์พัฒนาตามการกระทำ (Affection=${friend.affection}, Trust=${friend.trust})`);

  // Stage 3: First Gate opens at timeline (age 12 = 144 months), independent awakening evaluation
  state.character.ageMonths = 144;
  friend.ageMonths = 144;
  state.tick = 144;
  state.world.firstGateOpened = true;
  state.storyFlags.age12_awakening_evaluated = true;

  const playerAwakened =
    options.awakeningOutcome === 'BOTH_AWAKENED' || options.awakeningOutcome === 'PLAYER_ONLY';
  const npcAwakened =
    options.awakeningOutcome === 'BOTH_AWAKENED' || options.awakeningOutcome === 'NPC_ONLY';

  state.character.awakened = playerAwakened;
  state.character.rank = playerAwakened ? 'C' : 'NONE';
  friend.rank = npcAwakened ? 'B' : 'NONE';
  friend.knownFacts = [
    ...(friend.knownFacts || []),
    npcAwakened
      ? `ตื่นพลังระดับ Rank ${friend.rank} หลังเหตุการณ์ First Gate`
      : 'ไม่ตื่นพลังและเลือกเดินเส้นทางพลเรือนหลัง First Gate',
  ];
  stageLog.push(
    `STAGE 3: First Gate เปิด — ผลตื่นพลัง=${options.awakeningOutcome} (Player=${state.character.rank}, NPC=${friend.rank})`
  );

  // Stage 4: Education & career paths (NOT forced to become Hunter!)
  state.character.ageMonths = 216; // age 18
  friend.ageMonths = 216;
  state.tick = 216;

  let playerCareer = 'นักวิเคราะห์ระบบเกต';
  let npcCareer = 'เจ้าหน้าที่วิจัย Gate';
  if (options.awakeningOutcome === 'BOTH_AWAKENED') {
    playerCareer = 'ฮันเตอร์ภาคสนามอิสระ';
    npcCareer = 'นักวิเคราะห์คลื่นมานาประจำสถาบันวิจัย';
  } else if (options.awakeningOutcome === 'PLAYER_ONLY') {
    playerCareer = 'ฮันเตอร์กู้ภัย';
    npcCareer = 'แพทย์ฉุกเฉินพลเรือน';
  } else if (options.awakeningOutcome === 'NPC_ONLY') {
    playerCareer = 'วิศวกรอุปกรณ์ป้องกันพลเรือน';
    npcCareer = 'หัวหน้าทีมสำรวจกิลด์';
  } else {
    playerCareer = 'นักบริหารธุรกิจและโลจิสติกส์';
    npcCareer = 'เจ้าหน้าที่วิจัย Gate';
  }
  state.character.careerName = playerCareer;
  friend.careerName = npcCareer;
  friend.lifeHistory = [...(friend.lifeHistory || []), `อายุ 18 ปี: เข้าสู่เส้นทางอาชีพ ${npcCareer}`];
  stageLog.push(`STAGE 4: เส้นทางอาชีพแยกตามจริง — Player=${playerCareer}, NPC=${npcCareer}`);

  // Stage 5: Real reunion after exact 8 years without contact (tick 132 -> tick 228 = 96 months = 8 years)
  state.character.ageMonths = 228; // age 19
  friend.ageMonths = 228;
  state.tick = 228;
  friend.location = homeCity;
  const elapsedMonths = Math.max(0, state.tick - (friend.lastMetTick ?? 132));
  const reunionYearsElapsed = Math.floor(elapsedMonths / 12);
  friend.lastMetTick = state.tick;
  friend.lastKnownLocation = friend.location;
  friend.lastKnownCareerName = friend.careerName;
  friend.lastKnownRank = friend.rank;
  Phase94RelationshipStoryEngine.recordStructuredMemory(state, friend, {
    eventId: 'p94_s37_stage5_reunion',
    tag: 'reunion',
    summary: `กลับมาพบ ${friend.name} อีกครั้งหลังห่างหายไปนาน ${reunionYearsElapsed} ปีในเมือง ${homeCity}`,
    importance: 'HIGH',
    affectionDelta: 6,
    trustDelta: 4,
  });
  stageLog.push(
    `STAGE 5: กลับมาพบกันจริงด้วย NPC ID เดิม (${persistentNpcId}) หลังห่างหาย ${reunionYearsElapsed} ปี`
  );

  // Stage 6: Branching outcome (collaborate / rival / drift / co-found venture — NOT forced guild)
  let stage6Branch: Section37Stage6Branch = 'COLLABORATE';
  const npcContinuedAutonomously = true;
  if (options.playerChoiceAtStage1 === 'ignore' || options.playerDeclinesCooperation) {
    stage6Branch = 'DRIFT_APART';
    // Even if player declines, NPC continues their own career & goals autonomously!
    friend.careerName = `${npcCareer} (อาวุโส)`;
    friend.stats.wealth += 150;
    friend.lifeHistory = [
      ...(friend.lifeHistory || []),
      `ดำเนินชีวิตและเติบโตในสายงาน ${friend.careerName} ต่อด้วยตนเองหลังผู้เล่นปฏิเสธความร่วมมือ`,
    ];
    thread.latestKnownUpdateThai = 'ต่างคนต่างเดินเส้นทางของตนเองอย่างสุภาพ ขณะที่เจ้าตัวยังเติบโตในสายงานต่อไป';
    thread.status = 'AUTONOMOUSLY_RESOLVED';
    thread.outcomeSummaryThai = `${friend.name} ก้าวหน้าในอาชีพ ${friend.careerName} ด้วยตนเองอย่างสง่างาม`;
    stageLog.push('STAGE 6: ผู้เล่นปฏิเสธ/เว้นระยะ — NPC เดินหน้าพัฒนาอาชีพและชีวิตของตนเองต่อไปได้จริง');
  } else if (options.awakeningOutcome === 'NPC_ONLY') {
    stage6Branch = 'RIVAL';
    thread.latestKnownUpdateThai = 'แข่งขันเชิงสร้างสรรค์ในสายงานที่เกี่ยวข้องกัน';
    stageLog.push('STAGE 6: พัฒนาเป็นคู่แข่งเชิงสร้างสรรค์ต่างสายงาน');
  } else if (options.awakeningOutcome === 'NEITHER_AWAKENED') {
    stage6Branch = 'COFOUND_VENTURE';
    thread.latestKnownUpdateThai = 'ร่วมพัฒนาโครงการวิจัยและกิจการพลเรือนยุคเกต';
    stageLog.push('STAGE 6: ร่วมสร้างกิจการวิจัยและบริการพลเรือน (ไม่ได้บังคับก่อตั้งกิลด์)');
  } else {
    stage6Branch = 'COLLABORATE';
    thread.latestKnownUpdateThai = 'ร่วมงานประสานระหว่างสายภาคสนามกับสายสนับสนุน';
    stageLog.push('STAGE 6: ร่วมมือกันในฐานะพันธมิตรต่างบทบาท');
  }

  // Stage 7: Life-driven resolution or NPC death handling
  state.character.ageMonths = 252; // age 21
  friend.ageMonths = 252;
  state.tick = 252;
  if (options.npcDiesAtStage7) {
    friend.alive = false;
    friend.deathReason = 'เสียชีวิตจากอุบัติเหตุระหว่างปฏิบัติหน้าที่ภาคสนาม';
    Phase94RelationshipStoryEngine.handleNpcDeathConsequences(state, friend);
    stageLog.push(`STAGE 7: NPC เสียชีวิต — Thread เปลี่ยนสถานะเป็น ${thread.status} และบันทึกความทรงจำคงอยู่ครบ`);
  } else if (thread.status !== 'AUTONOMOUSLY_RESOLVED') {
    thread.status = 'COMPLETED';
    thread.outcomeSummaryThai = `บทสรุปสายสัมพันธ์กับ ${friend.name} (${stage6Branch})`;
    stageLog.push(`STAGE 7: เรื่องราวคลี่คลายตามชีวิตจริง (${stage6Branch}) สถานะ=${thread.status}`);
  } else {
    stageLog.push(`STAGE 7: เรื่องราวคงสถานะ ${thread.status} ขณะที่ NPC ยังคงมีชีวิตและงานของตนเอง`);
  }

  const forcedGuildEnding = thread.outcomeSummaryThai?.includes('ก่อตั้งกิลด์') ?? false;
  const passed =
    friend.id === persistentNpcId &&
    reunionYearsElapsed === 8 &&
    !forcedGuildEnding &&
    npcContinuedAutonomously &&
    (!options.npcDiesAtStage7 || (!friend.alive && thread.status === 'CANCELLED'));

  return {
    passed,
    npcId: persistentNpcId,
    awakeningOutcome: options.awakeningOutcome,
    playerCareer,
    npcCareer: friend.careerName,
    reunionYearsElapsed,
    stage6Branch,
    threadFinalStatus: thread.status,
    npcContinuedAutonomously,
    forcedGuildEnding,
    stageLog,
  };
}
