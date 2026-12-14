import {
  ActiveEventInstance,
  AncestorLegacyTone,
  AncestorReputationEntry,
  AncestorReputationProfile,
  DynastyHouseRelation,
  DynastyHouseRelationStatus,
  EventChoiceDefinition,
  GameEventDefinition,
  GameState,
  GenerationalConsequenceMemory,
  GenerationalMemoryCategory,
  GenerationalStoryChain,
  GenerationalStoryChainId,
  HistoricalWorldEraChronicle,
  HistoricalWorldEraEntry,
  Phase97EGenerationalOverview,
} from '../types/game';
import { getRankIndex } from '../data/common';
import { TimeEngine } from './TimeEngine';
import { NarrativeEngine } from './NarrativeEngine';
import { Phase97BDynastyEngine } from './Phase97BDynastyEngine';

export const HOUSE_RELATION_STATUS_LABELS_THAI: Record<DynastyHouseRelationStatus, string> = {
  BLOOD_ALLIANCE: 'พันธมิตรสายเลือดข้ามรุ่น',
  FRIENDLY_PACT: 'ภาคีมิตรภาพตระกูล',
  NEUTRAL: 'เป็นกลาง',
  STRAINED_RIVALRY: 'คู่แข่งตึงเครียด',
  BLOOD_FEUD: 'ศัตรูคู่แค้นข้ามรุ่น',
};

export const ANCESTOR_TONE_LABELS_THAI: Record<AncestorLegacyTone, string> = {
  EMERGING_FAMILY: 'ตระกูลรุ่นบุกเบิก (ยังไม่มีประวัติบรรพบุรุษรุ่นก่อน)',
  HEROIC_LINEAGE: 'สายเลือดวีรชนผู้เปี่ยมเกียรติยศ',
  SCHOLARLY_HOUSE: 'ตระกูลปราชญ์และผู้พิทักษ์องค์ความรู้',
  MERCANTILE_DYNASTY: 'ตระกูลคหบดีและเครือข่ายอิทธิพล',
  CONTROVERSIAL_SHADOW: 'สายเลือดภายใต้เงาความขัดแย้งในอดีต',
};

interface WorldEraBlueprint {
  eraId: string;
  minWorldYear: number;
  requiresPostFirstGate?: boolean;
  minYearsAfterFirstGate?: number;
  nameThai: string;
  summaryThai: string;
  worldEffectsSummaryThai: string;
  applyEffects: (state: GameState) => void;
}

const ISEKAI_ERA_BLUEPRINTS: WorldEraBlueprint[] = [
  {
    eraId: 'ERA_ISEKAI_FOUNDING',
    minWorldYear: 1,
    nameThai: 'ยุคปฐมบทแห่งเอลโดรา',
    summaryThai: 'ยุคที่ราชอาณาจักร กิลด์นักผจญภัย และหอคอยเวทมนตร์เพิ่งก่อร่างสมดุลใหม่',
    worldEffectsSummaryThai: 'สมดุลเวทมนตร์และการค้ายุคเริ่มต้น',
    applyEffects: () => {},
  },
  {
    eraId: 'ERA_ISEKAI_ARCANE_EXPANSION',
    minWorldYear: 26,
    nameThai: 'ยุคฟื้นฟูเวทมนตร์และกิลด์การค้า',
    summaryThai: 'เส้นทางการค้าระหว่างนครขยายตัว คัมภีร์เวทและสำนักวิชาการเฟื่องฟูทั่วทวีป',
    worldEffectsSummaryThai: 'ความรู้โลก +6 · เศรษฐกิจโลก +5',
    applyEffects: (state) => {
      state.world.knowledgeLevel = Math.min(100, (state.world.knowledgeLevel ?? 35) + 6);
      state.world.economy = Math.min(100, (state.world.economy ?? 55) + 5);
    },
  },
  {
    eraId: 'ERA_ISEKAI_IMPERIAL_SHIFT',
    minWorldYear: 61,
    nameThai: 'ยุคเปลี่ยนผ่านจักรวรรดิและศาสตรามนตรา',
    summaryThai: 'ขั้วอำนาจขุนนางเก่าเผชิญแรงสั่นสะเทือนจากตระกูลรุ่นใหม่และกองกำลังเวทสมัยใหม่',
    worldEffectsSummaryThai: 'ความรู้โลก +7 · ความตึงเครียดการเมือง +6',
    applyEffects: (state) => {
      state.world.knowledgeLevel = Math.min(100, (state.world.knowledgeLevel ?? 45) + 7);
      state.world.politicalTension = Math.min(100, (state.world.politicalTension ?? 35) + 6);
    },
  },
  {
    eraId: 'ERA_ISEKAI_MAGITECH_AGE',
    minWorldYear: 111,
    nameThai: 'ยุคปฏิรูปเวทอุตสาหกรรม',
    summaryThai: 'ศิลาเวทและรูนถูกประยุกต์ใช้กับการคมนาคมและอุตสาหกรรม เปลี่ยนโฉมหน้าเศรษฐกิจของโลก',
    worldEffectsSummaryThai: 'ความรู้โลก +10 · เศรษฐกิจโลก +8',
    applyEffects: (state) => {
      state.world.knowledgeLevel = Math.min(100, (state.world.knowledgeLevel ?? 55) + 10);
      state.world.economy = Math.min(100, (state.world.economy ?? 60) + 8);
    },
  },
  {
    eraId: 'ERA_ISEKAI_LEGENDARY_EPOCH',
    minWorldYear: 181,
    nameThai: 'ยุคสหพันธรัฐและตำนานข้ามศตวรรษ',
    summaryThai: 'ทวีปเอลโดราก้าวข้ามศตวรรษ ตระกูลเก่าแก่ที่ยืนหยัดมาหลายรุ่นกลายเป็นเสาหลักของประวัติศาสตร์',
    worldEffectsSummaryThai: 'ความรู้โลก +10 · เสถียรภาพและอารยธรรมขั้นสูง',
    applyEffects: (state) => {
      state.world.knowledgeLevel = Math.min(100, (state.world.knowledgeLevel ?? 70) + 10);
      state.world.stability = Math.min(100, (state.world.stability ?? 60) + 5);
    },
  },
];

const HUNTER_ERA_BLUEPRINTS: WorldEraBlueprint[] = [
  {
    eraId: 'ERA_HUNTER_PRE_GATE',
    minWorldYear: 1,
    nameThai: 'ยุคก่อนเกตเปิด (โลกสมัยใหม่)',
    summaryThai: 'สังคมเมืองสมัยใหม่ดำเนินไปอย่างสงบสุข ยังไม่มีปรากฏการณ์เกตหรือผู้ตื่นพลัง',
    worldEffectsSummaryThai: 'ความสงบเรียบร้อยยุคพลเรือน',
    applyEffects: () => {},
  },
  {
    eraId: 'ERA_HUNTER_AWAKENING_DAWN',
    minWorldYear: 1,
    requiresPostFirstGate: true,
    minYearsAfterFirstGate: 0,
    nameThai: 'ยุคตื่นรู้และสมาคมฮันเตอร์รุ่นบุกเบิก',
    summaryThai: 'หลังเหตุการณ์เกตแรก โลกเร่งจัดตั้งสมาคมฮันเตอร์ กิลด์แนวหน้า และกฎหมายควบคุมเกต',
    worldEffectsSummaryThai: 'ระบบสมาคมฮันเตอร์และเศรษฐกิจคริสตัลเริ่มต้น',
    applyEffects: (state) => {
      state.world.knowledgeLevel = Math.min(100, (state.world.knowledgeLevel ?? 45) + 5);
    },
  },
  {
    eraId: 'ERA_HUNTER_ETHER_INDUSTRY',
    minWorldYear: 1,
    requiresPostFirstGate: true,
    minYearsAfterFirstGate: 21,
    nameThai: 'ยุคอุตสาหกรรมคริสตัลอีเธอร์และมหานครเกต',
    summaryThai: 'พลังงานอีเธอร์จากเกตกลายเป็นรากฐานของมหานครรุ่นใหม่ เกิดบริษัทวิจัยและตระกูลฮันเตอร์ชั้นนำ',
    worldEffectsSummaryThai: 'ความรู้โลก +8 · เศรษฐกิจโลก +7',
    applyEffects: (state) => {
      state.world.knowledgeLevel = Math.min(100, (state.world.knowledgeLevel ?? 55) + 8);
      state.world.economy = Math.min(100, (state.world.economy ?? 55) + 7);
    },
  },
  {
    eraId: 'ERA_HUNTER_GLOBAL_REORDER',
    minWorldYear: 1,
    requiresPostFirstGate: true,
    minYearsAfterFirstGate: 56,
    nameThai: 'ยุคจัดระเบียบมหาอำนาจฮันเตอร์',
    summaryThai: 'กิลด์ยักษ์ใหญ่และรัฐบาลนานาชาติแย่งชิงอำนาจควบคุมเกตระดับสูงและทรัพยากรอีเธอร์หายาก',
    worldEffectsSummaryThai: 'ความรู้โลก +8 · ความตึงเครียดการเมือง +7',
    applyEffects: (state) => {
      state.world.knowledgeLevel = Math.min(100, (state.world.knowledgeLevel ?? 65) + 8);
      state.world.politicalTension = Math.min(100, (state.world.politicalTension ?? 40) + 7);
    },
  },
  {
    eraId: 'ERA_HUNTER_SINGULARITY_EPOCH',
    minWorldYear: 1,
    requiresPostFirstGate: true,
    minYearsAfterFirstGate: 106,
    nameThai: 'ยุคอารยธรรมไฮบริดอีเธอร์ข้ามศตวรรษ',
    summaryThai: 'เทคโนโลยีอีเธอร์หลอมรวมกับสังคมมนุษย์อย่างสมบูรณ์ ตระกูลฮันเตอร์หลายชั่วอายุคนเป็นผู้กำหนดทิศทางโลก',
    worldEffectsSummaryThai: 'ความรู้โลก +10 · เศรษฐกิจโลก +8',
    applyEffects: (state) => {
      state.world.knowledgeLevel = Math.min(100, (state.world.knowledgeLevel ?? 75) + 10);
      state.world.economy = Math.min(100, (state.world.economy ?? 65) + 8);
    },
  },
];

/**
 * PHASE 9.7E — GENERATIONAL EVENTS, MULTI-GENERATION STORY CHAINS,
 * ANCESTOR REPUTATION, FAMILY FEUDS/ALLIANCES & HISTORICAL WORLD SHIFTS ENGINE
 *
 * Strictly deterministic (zero runtime AI), zero fake backstory, zero pre-Gate leakage,
 * strict age validation, and full save/reload backward compatibility.
 */
export class Phase97EGenerationalStoryEngine {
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

  private static computeRelationStatus(score: number): DynastyHouseRelationStatus {
    if (score >= 65) return 'BLOOD_ALLIANCE';
    if (score >= 25) return 'FRIENDLY_PACT';
    if (score <= -60) return 'BLOOD_FEUD';
    if (score <= -25) return 'STRAINED_RIVALRY';
    return 'NEUTRAL';
  }

  private static resolveExpectedEraBlueprint(state: GameState): WorldEraBlueprint {
    const worldYear = Math.floor(Math.max(0, state.tick) / 12) + 1;
    if (state.character.world === 'isekai') {
      let chosen = ISEKAI_ERA_BLUEPRINTS[0];
      for (const bp of ISEKAI_ERA_BLUEPRINTS) {
        if (worldYear >= bp.minWorldYear) chosen = bp;
      }
      return chosen;
    }

    // Hunter world: strictly respect First Gate World Milestone!
    if (!state.world.firstGateOpened) {
      return HUNTER_ERA_BLUEPRINTS[0];
    }
    const gateMonth = state.worldMilestones?.firstGateOpenedWorldMonth ?? Math.min(state.tick, 144);
    const yearsSinceGate = Math.max(0, Math.floor((state.tick - gateMonth) / 12));
    let chosen = HUNTER_ERA_BLUEPRINTS[1];
    for (const bp of HUNTER_ERA_BLUEPRINTS.slice(1)) {
      if (yearsSinceGate >= (bp.minYearsAfterFirstGate ?? 0)) {
        chosen = bp;
      }
    }
    return chosen;
  }

  /**
   * Backward-compatible, idempotent initializer for Phase 9.7E structures.
   * NEVER fabricates fake ancestors, fake feuds, or fake consequence memories.
   */
  public static ensurePhase97EState(state: GameState): void {
    if (!state || !state.dynastyOverview) return;
    const dyn = state.dynastyOverview;
    if (!Array.isArray(dyn.generationalMemory)) {
      dyn.generationalMemory = [];
    }
    if (!Array.isArray(dyn.houseRelations)) {
      dyn.houseRelations = [];
    }
    if (!Array.isArray(dyn.generationalStoryChains)) {
      dyn.generationalStoryChains = [];
    }
    if (!dyn.worldEraChronicle) {
      const bp = this.resolveExpectedEraBlueprint(state);
      const startYear = Math.floor(Math.max(0, state.tick) / 12) + 1;
      dyn.worldEraChronicle = {
        currentEraId: bp.eraId,
        currentEraNameThai: bp.nameThai,
        currentEraSummaryThai: bp.summaryThai,
        currentEraStartedWorldMonth: state.tick,
        eraNumber: 1,
        eraHistory: [
          {
            eraId: bp.eraId,
            nameThai: bp.nameThai,
            startedWorldMonth: state.tick,
            startedWorldYear: startYear,
            summaryThai: bp.summaryThai,
            worldEffectsSummaryThai: bp.worldEffectsSummaryThai,
          },
        ],
        centuryMilestonesLogged: [],
      };
      state.world.era = bp.nameThai;
    }
    if (!dyn.ancestorReputation) {
      dyn.ancestorReputation = this.computeAncestorReputation(state);
    }
  }

  // ============================================================================
  // 1. MULTI-GENERATION CONSEQUENCE MEMORY
  // ============================================================================

  public static recordConsequenceMemory(
    state: GameState,
    params: {
      category: GenerationalMemoryCategory;
      polarity: 'POSITIVE' | 'NEGATIVE' | 'COMPLEX';
      titleThai: string;
      detailThai: string;
      affectedFactionId?: string;
      affectedFactionName?: string;
      impactWeight?: number;
    }
  ): GenerationalConsequenceMemory {
    this.ensurePhase97EState(state);
    const dyn = state.dynastyOverview!;
    const activeId = this.getActiveCharacterId(state);
    const gen = state.generationNumber || 1;

    // Prevent identical spam within 6 months by same character
    const dup = dyn.generationalMemory!.find(
      (m) =>
        m.originCharacterId === activeId &&
        m.titleThai === params.titleThai &&
        Math.abs(state.tick - m.originWorldMonth) <= 6
    );
    if (dup) return dup;

    const entry: GenerationalConsequenceMemory = {
      memoryId: `gmem_${state.seed}_${state.tick}_${dyn.generationalMemory!.length + 1}`,
      originWorldMonth: state.tick,
      originGeneration: gen,
      originCharacterId: activeId,
      originCharacterName: state.character.name,
      category: params.category,
      polarity: params.polarity,
      titleThai: params.titleThai,
      detailThai: params.detailThai,
      affectedFactionId: params.affectedFactionId,
      affectedFactionName: params.affectedFactionName,
      impactWeight: this.clamp(Math.round(params.impactWeight ?? 5), 1, 10),
      echoedInGenerations: [],
      resolved: false,
    };

    dyn.generationalMemory!.unshift(entry);
    // Keep up to 60 significant multi-generation memories (prevent unbounded growth)
    if (dyn.generationalMemory!.length > 60) {
      dyn.generationalMemory = dyn.generationalMemory!.slice(0, 60);
    }
    return entry;
  }

  // ============================================================================
  // 2. ANCESTOR REPUTATION (STRICTLY COMPUTED FROM REAL PLAYED ANCESTORS)
  // ============================================================================

  public static computeAncestorReputation(state: GameState): AncestorReputationProfile {
    const dyn = state.dynastyOverview;
    const history = state.generationHistory || [];
    const memories = dyn?.generationalMemory || [];
    const archiveCount = dyn?.familyArchive?.length || 0;
    const heirloomCount = dyn?.heirlooms?.length || 0;
    const estateLedger = dyn?.dynastyEstateLedger || [];

    const ancestorEntries: AncestorReputationEntry[] = history.map((gen) => {
      const rankScore = Math.min(12, getRankIndex(gen.highestRank) * 2);
      const wealthScore = gen.netWorthAtDeath >= 20000 ? 5 : gen.netWorthAtDeath >= 5000 ? 2 : 0;
      const charMems = memories.filter((m) => m.originCharacterId === gen.characterId);
      const posMem = charMems
        .filter((m) => m.polarity === 'POSITIVE')
        .reduce((s, m) => s + Math.ceil(m.impactWeight * 0.6), 0);
      const negMem = charMems
        .filter((m) => m.polarity === 'NEGATIVE')
        .reduce((s, m) => s + Math.ceil(m.impactWeight * 0.8), 0);
      const disputePenalty = estateLedger
        .filter((e) => e.executedForCharacterId === gen.characterId && e.dispute?.occurred)
        .reduce((s, e) => s + (e.dispute.reputationPenalty || 0), 0);

      const score = this.clamp(rankScore + wealthScore + posMem - negMem - disputePenalty, -20, 25);

      const publicMemoryThai =
        score >= 12
          ? `ผู้คนยกย่อง ${gen.name} (รุ่นที่ ${gen.generationNumber}) ในฐานะบุคคลสำคัญแห่งยุค`
          : score >= 4
          ? `${gen.name} (รุ่นที่ ${gen.generationNumber}) เป็นที่จดจำในด้านผลงานและความมั่นคงของตระกูล`
          : score <= -5
          ? `เงาความขัดแย้งและข้อพิพาทในยุคของ ${gen.name} (รุ่นที่ ${gen.generationNumber}) ยังถูกกล่าวถึงในสังคม`
          : `${gen.name} (รุ่นที่ ${gen.generationNumber}) ดำเนินชีวิตอย่างสมถะและส่งต่อสายเลือดตระกูล`;

      return {
        characterId: gen.characterId,
        name: gen.name,
        generationNumber: gen.generationNumber,
        careerName: gen.careerName,
        highestRank: gen.highestRank,
        reputationScore: score,
        epitaphThai: gen.epitaph,
        publicMemoryThai,
      };
    });

    if (ancestorEntries.length === 0) {
      return {
        dominantLegacyTone: 'EMERGING_FAMILY',
        dominantLegacyLabelThai: ANCESTOR_TONE_LABELS_THAI.EMERGING_FAMILY,
        aggregateAncestorBonus: 0,
        ancestorEntries: [],
        activeSocialReactionSummaryThai:
          'คุณคือรุ่นผู้ก่อตั้งตระกูล การกระทำและเกียรติยศของคุณในวันนี้จะกลายเป็นชื่อเสียงที่ลูกหลานต้องแบกรับในอนาคต',
        lastUpdatedWorldMonth: state.tick,
      };
    }

    const rawSum = ancestorEntries.reduce((s, a) => s + a.reputationScore, 0);
    const aggregateAncestorBonus = this.clamp(
      Math.round(rawSum / Math.max(1, ancestorEntries.length * 0.75)) +
        Math.min(4, archiveCount) +
        Math.min(3, heirloomCount),
      -15,
      25
    );

    const negCount = memories.filter((m) => m.polarity === 'NEGATIVE').length;
    const feudCount = (dyn?.houseRelations || []).filter((r) => r.status === 'BLOOD_FEUD').length;
    const totalNetWorth = history.reduce((s, h) => s + Math.max(0, h.netWorthAtDeath || 0), 0);

    let dominantLegacyTone: AncestorLegacyTone = 'HEROIC_LINEAGE';
    if (aggregateAncestorBonus <= -3 || feudCount >= 1 || negCount >= 3) {
      dominantLegacyTone = 'CONTROVERSIAL_SHADOW';
    } else if (archiveCount >= 2 && aggregateAncestorBonus >= 4) {
      dominantLegacyTone = 'SCHOLARLY_HOUSE';
    } else if (totalNetWorth >= 35000 && aggregateAncestorBonus >= 4) {
      dominantLegacyTone = 'MERCANTILE_DYNASTY';
    } else if (aggregateAncestorBonus >= 5) {
      dominantLegacyTone = 'HEROIC_LINEAGE';
    } else {
      dominantLegacyTone = 'EMERGING_FAMILY';
    }

    const activeSocialReactionSummaryThai =
      dominantLegacyTone === 'HEROIC_LINEAGE'
        ? `สังคมและสมาคมให้ความเคารพต่อสายเลือดของ ${ancestorEntries[ancestorEntries.length - 1].name} (โบนัสชื่อเสียงบรรพบุรุษ +${aggregateAncestorBonus})`
        : dominantLegacyTone === 'SCHOLARLY_HOUSE'
        ? `ตระกูลได้รับความนับถือในฐานะคลังปัญญาและตำราสืบทอด (${archiveCount} เล่ม · โบนัส +${aggregateAncestorBonus})`
        : dominantLegacyTone === 'MERCANTILE_DYNASTY'
        ? `ชื่อเสียงด้านความมั่งคั่งและพันธมิตรของบรรพบุรุษเปิดประตูสู่โอกาสทางเศรษฐกิจ (โบนัส +${aggregateAncestorBonus})`
        : dominantLegacyTone === 'CONTROVERSIAL_SHADOW'
        ? `เงาความขัดแย้งจากรุ่นก่อนทำให้บางฝ่ายจับตามองและทดสอบทายาทรุ่นปัจจุบัน (${aggregateAncestorBonus >= 0 ? `+${aggregateAncestorBonus}` : aggregateAncestorBonus})`
        : `ตระกูลยังคงสร้างรากฐานชื่อเสียงอย่างต่อเนื่องข้ามรุ่น`;

    return {
      dominantLegacyTone,
      dominantLegacyLabelThai: ANCESTOR_TONE_LABELS_THAI[dominantLegacyTone],
      aggregateAncestorBonus,
      ancestorEntries,
      activeSocialReactionSummaryThai,
      lastUpdatedWorldMonth: state.tick,
    };
  }

  /**
   * Called once on atomic successor transfer: refreshes Ancestor Reputation,
   * increments `generationsPersisted` on ongoing feuds/alliances, and applies bounded
   * ancestral reception (never overwriting successor's core stats or skills!).
   */
  public static applyGenerationalTransitionOnTransfer(state: GameState): void {
    this.ensurePhase97EState(state);
    const dyn = state.dynastyOverview!;
    dyn.ancestorReputation = this.computeAncestorReputation(state);

    // Increment generationsPersisted for all non-neutral ongoing house relations
    for (const rel of dyn.houseRelations!) {
      if (rel.status !== 'NEUTRAL') {
        rel.generationsPersisted += 1;
      }
    }

    // Apply modest, realistic social fame reception from real ancestor reputation (bounded -5..+8)
    const bonus = dyn.ancestorReputation.aggregateAncestorBonus;
    if (bonus >= 6) {
      const fameBoost = Math.min(8, Math.round(bonus * 0.35));
      state.character.stats.fame = this.clamp(state.character.stats.fame + fameBoost, 0, 100);
    } else if (bonus <= -6) {
      const stressNote = Math.min(6, Math.round(Math.abs(bonus) * 0.3));
      state.character.stats.stress = this.clamp(state.character.stats.stress + stressNote, 0, 100);
    }
  }

  // ============================================================================
  // 3. FAMILY FEUDS & ALLIANCES (LINKED TO REAL WORLD FACTIONS)
  // ============================================================================

  public static adjustHouseRelation(
    state: GameState,
    factionId: string,
    delta: number,
    reasonThai: string
  ): DynastyHouseRelation | null {
    this.ensurePhase97EState(state);
    const dyn = state.dynastyOverview!;
    const faction = (state.world.factions || []).find((f) => f.id === factionId);
    if (!faction) return null;

    const gen = state.generationNumber || 1;
    let rel = dyn.houseRelations!.find((r) => r.targetEntityId === faction.id);
    if (!rel) {
      const initialScore = this.clamp(delta, -100, 100);
      const status = this.computeRelationStatus(initialScore);
      rel = {
        relationId: `hrel_${faction.id}`,
        targetEntityId: faction.id,
        targetName: faction.name,
        targetKind: 'FACTION',
        status,
        statusLabelThai: HOUSE_RELATION_STATUS_LABELS_THAI[status],
        standingScore: initialScore,
        originGeneration: gen,
        originWorldMonth: state.tick,
        lastUpdatedWorldMonth: state.tick,
        originReasonThai: reasonThai,
        generationsPersisted: 1,
        historyLog: [
          {
            worldMonth: state.tick,
            generationNumber: gen,
            actorName: state.character.name,
            summaryThai: reasonThai,
          },
        ],
      };
      dyn.houseRelations!.unshift(rel);
    } else {
      rel.standingScore = this.clamp(rel.standingScore + delta, -100, 100);
      rel.status = this.computeRelationStatus(rel.standingScore);
      rel.statusLabelThai = HOUSE_RELATION_STATUS_LABELS_THAI[rel.status];
      rel.lastUpdatedWorldMonth = state.tick;
      rel.historyLog.unshift({
        worldMonth: state.tick,
        generationNumber: gen,
        actorName: state.character.name,
        summaryThai: `${reasonThai} (${delta >= 0 ? `+${delta}` : delta})`,
      });
      if (rel.historyLog.length > 20) rel.historyLog = rel.historyLog.slice(0, 20);
    }

    // Synchronize real FactionState playerReputation smoothly
    faction.playerReputation = this.clamp((faction.playerReputation || 0) + Math.round(delta * 0.4), -100, 100);
    return rel;
  }

  /**
   * Interactive Dynasty Diplomacy actions against real world factions:
   * - 'FORGE_ALLIANCE': Invest money & prestige to build/cement a multi-generation alliance
   * - 'SEEK_RECONCILIATION': Attempt to heal a family feud or strained rivalry
   * - 'DECLARE_RIVALRY': Formalize opposition against a faction (creates feud & story chain stakes)
   */
  public static performDynastyDiplomacy(
    state: GameState,
    factionId: string,
    action: 'FORGE_ALLIANCE' | 'SEEK_RECONCILIATION' | 'DECLARE_RIVALRY'
  ): { success: boolean; message: string; relation?: DynastyHouseRelation } {
    this.ensurePhase97EState(state);
    const char = state.character;
    if (!char.alive) {
      return { success: false, message: 'ไม่สามารถดำเนินความสัมพันธ์ตระกูลหลังเสียชีวิตได้' };
    }
    if (TimeEngine.getAgeYears(char.ageMonths) < 15) {
      return { success: false, message: 'ต้องมีอายุอย่างน้อย 15 ปีจึงจะเป็นตัวแทนเจรจาในนามตระกูลได้' };
    }

    const faction = (state.world.factions || []).find((f) => f.id === factionId);
    if (!faction) {
      return { success: false, message: 'ไม่พบขั้วอำนาจหรือตระกูลเป้าหมายในโลกนี้' };
    }

    const existing = state.dynastyOverview!.houseRelations!.find(
      (r) => r.targetEntityId === faction.id
    );

    if (action === 'FORGE_ALLIANCE') {
      const cost = 500;
      if (char.stats.money < cost) {
        return { success: false, message: `ต้องการงบการทูต ${cost.toLocaleString()} เหรียญเพื่อผูกพันธมิตรตระกูล` };
      }
      if (existing && existing.status === 'BLOOD_FEUD') {
        return {
          success: false,
          message: `ตระกูลยังมีรอยแค้นข้ามรุ่นกับ ${faction.name} ต้องเจรจาปรองดองก่อนผูกพันธมิตร`,
        };
      }
      char.stats.money = Math.max(0, Math.round(char.stats.money - cost));
      const gain = char.stats.fame >= 45 || char.stats.int >= 55 ? 36 : 28;
      const rel = this.adjustHouseRelation(
        state,
        faction.id,
        gain,
        `${char.name} เจรจาผูกพันธมิตรตระกูลกับ ${faction.name}`
      )!;
      this.recordConsequenceMemory(state, {
        category: 'POLITICAL_PACT',
        polarity: 'POSITIVE',
        titleThai: `พันธมิตรตระกูลกับ ${faction.name}`,
        detailThai: `${char.name} (รุ่นที่ ${state.generationNumber || 1}) วางรากฐานพันธมิตรกับ ${faction.name} อย่างเป็นทางการ`,
        affectedFactionId: faction.id,
        affectedFactionName: faction.name,
        impactWeight: 6,
      });
      this.maybeSeedStoryChains(state);
      Phase97BDynastyEngine.syncDynastyRegistry(state);
      return {
        success: true,
        message: `🤝 กระชับความสัมพันธ์กับ ${faction.name} สำเร็จ! สถานะปัจจุบัน: ${rel.statusLabelThai} (${rel.standingScore})`,
        relation: rel,
      };
    }

    if (action === 'SEEK_RECONCILIATION') {
      if (!existing || existing.standingScore >= 0) {
        return { success: false, message: `ไม่มีความขัดแย้งหรือรอยแค้นกับ ${faction.name} ที่ต้องปรองดอง` };
      }
      const cost = 450;
      if (char.stats.money < cost) {
        return { success: false, message: `ต้องการเงินชดเชยและค่าทูต ${cost.toLocaleString()} เหรียญเพื่อเจรจาปรองดอง` };
      }
      char.stats.money = Math.max(0, Math.round(char.stats.money - cost));
      const gain = char.stats.int >= 50 ? 35 : 25;
      const rel = this.adjustHouseRelation(
        state,
        faction.id,
        gain,
        `${char.name} ส่งทูตเจรจาคลี่คลายความขัดแย้งกับ ${faction.name}`
      )!;
      if (rel.standingScore >= -10) {
        this.recordConsequenceMemory(state, {
          category: 'POLITICAL_PACT',
          polarity: 'POSITIVE',
          titleThai: `คลี่คลายรอยแค้นกับ ${faction.name}`,
          detailThai: `${char.name} (รุ่นที่ ${state.generationNumber || 1}) ยุติความบาดหมางที่ยืดเยื้อกับ ${faction.name}`,
          affectedFactionId: faction.id,
          affectedFactionName: faction.name,
          impactWeight: 7,
        });
      }
      return {
        success: true,
        message: `🕊️ เจรจาคลี่คลายความตึงเครียดกับ ${faction.name} สำเร็จ! สถานะปัจจุบัน: ${rel.statusLabelThai} (${rel.standingScore})`,
        relation: rel,
      };
    }

    // DECLARE_RIVALRY
    const rel = this.adjustHouseRelation(
      state,
      faction.id,
      -45,
      `${char.name} ประกาศเป็นปรปักษ์ต่อ ${faction.name} ในนามตระกูล`
    )!;
    this.recordConsequenceMemory(state, {
      category: 'BETRAYAL_OR_FEUD',
      polarity: 'NEGATIVE',
      titleThai: `ประกาศความเป็นปรปักษ์กับ ${faction.name}`,
      detailThai: `${char.name} (รุ่นที่ ${state.generationNumber || 1}) เปิดศึกขัดแย้งกับ ${faction.name} ทิ้งรอยแค้นข้ามรุ่นไว้ให้ลูกหลาน`,
      affectedFactionId: faction.id,
      affectedFactionName: faction.name,
      impactWeight: 7,
    });
    this.maybeSeedStoryChains(state);
    return {
      success: true,
      message: `⚔️ ประกาศความเป็นปรปักษ์ต่อ ${faction.name} แล้ว — สถานะ: ${rel.statusLabelThai} (${rel.standingScore})`,
      relation: rel,
    };
  }

  // ============================================================================
  // 4. HISTORICAL WORLD SHIFTS ACROSS DECADES & CENTURIES (WORLD-TIME DRIVEN)
  // ============================================================================

  /**
   * Evaluates and applies macro-historical world era shifts and century chronicles.
   * Strictly driven by World Time (`state.tick` / `worldMonth`), idempotent per `eraId`,
   * and NEVER resets on character transfer!
   */
  public static processMonthlyHistoricalWorldShifts(state: GameState): string[] {
    this.ensurePhase97EState(state);
    const dyn = state.dynastyOverview!;
    const chronicle = dyn.worldEraChronicle!;
    const logs: string[] = [];

    const expected = this.resolveExpectedEraBlueprint(state);
    const worldYear = Math.floor(Math.max(0, state.tick) / 12) + 1;

    if (
      chronicle.currentEraId !== expected.eraId &&
      !chronicle.eraHistory.some((e) => e.eraId === expected.eraId)
    ) {
      // Close previous era cleanly
      const prevEntry = chronicle.eraHistory.find((e) => e.eraId === chronicle.currentEraId);
      if (prevEntry && prevEntry.endedWorldMonth === undefined) {
        prevEntry.endedWorldMonth = state.tick;
      }

      expected.applyEffects(state);
      chronicle.currentEraId = expected.eraId;
      chronicle.currentEraNameThai = expected.nameThai;
      chronicle.currentEraSummaryThai = expected.summaryThai;
      chronicle.currentEraStartedWorldMonth = state.tick;
      chronicle.eraNumber = chronicle.eraHistory.length + 1;
      chronicle.eraHistory.push({
        eraId: expected.eraId,
        nameThai: expected.nameThai,
        startedWorldMonth: state.tick,
        startedWorldYear: worldYear,
        summaryThai: expected.summaryThai,
        worldEffectsSummaryThai: expected.worldEffectsSummaryThai,
      });

      state.world.era = expected.nameThai;
      const eraLog = `🌍 จุดเปลี่ยนยุคสมัยของโลก (ปีโลกที่ ${worldYear}): เข้าสู่ "${expected.nameThai}" — ${expected.summaryThai}`;
      state.world.historicalLog.unshift(eraLog);
      logs.push(eraLog);
    }

    // Century Milestones (Year 100, 200, 300...)
    const completedCenturies = Math.floor((worldYear - 1) / 100);
    if (
      completedCenturies >= 1 &&
      !chronicle.centuryMilestonesLogged.includes(completedCenturies)
    ) {
      chronicle.centuryMilestonesLogged.push(completedCenturies);
      const centLog = `🏛️ ศตวรรษที่ ${completedCenturies} แห่งประวัติศาสตร์โลก (ปีโลกที่ ${worldYear}): ${dyn.dynastyName} ยืนหยัดผ่าน ${state.generationNumber || 1} รุ่นภายใต้ "${chronicle.currentEraNameThai}"`;
      state.world.historicalLog.unshift(centLog);
      logs.push(centLog);
    }

    // Refresh Ancestor Reputation periodically and seed eligible multi-generation story chains
    if (state.tick % 6 === 0) {
      dyn.ancestorReputation = this.computeAncestorReputation(state);
      this.maybeSeedStoryChains(state);
    }

    return logs;
  }

  // ============================================================================
  // 5. MULTI-GENERATION STORY CHAINS & INTERACTIVE GENERATIONAL EVENTS
  // ============================================================================

  public static maybeSeedStoryChains(state: GameState): void {
    this.ensurePhase97EState(state);
    const dyn = state.dynastyOverview!;
    const chains = dyn.generationalStoryChains!;
    const gen = state.generationNumber || 1;
    const hasChain = (id: GenerationalStoryChainId) => chains.some((c) => c.chainId === id);

    // 1. CHAIN_ANCESTRAL_OATH — triggered by a real alliance or high dynasty honor
    const strongAlly = dyn.houseRelations!.find(
      (r) => r.status === 'BLOOD_ALLIANCE' || r.status === 'FRIENDLY_PACT'
    );
    if (!hasChain('CHAIN_ANCESTRAL_OATH') && (strongAlly || (dyn.reputation?.honor ?? 0) >= 65)) {
      const targetName =
        strongAlly?.targetName ||
        state.world.factions[0]?.name ||
        state.world.kingdomOrNationName;
      chains.push({
        chainId: 'CHAIN_ANCESTRAL_OATH',
        titleThai: `คำสัตย์แห่งบรรพบุรุษต่อ ${targetName}`,
        worldScope: 'common',
        status: 'ACTIVE',
        currentStage: 1,
        totalStages: 3,
        startedWorldMonth: state.tick,
        startedGeneration: gen,
        startedByCharacterName: state.character.name,
        lastAdvancedWorldMonth: state.tick,
        nextEligibleWorldMonth: state.tick + 12,
        participatingGenerations: [gen],
        relatedFactionId: strongAlly?.targetEntityId || state.world.factions[0]?.id,
        relatedFactionName: targetName,
        stageSummariesThai: [
          `รุ่นที่ ${gen} (${state.character.name}) วางรากฐานคำสัตย์ร่วมกับ ${targetName}`,
        ],
      });
    }

    // 2. CHAIN_BLOOD_FEUD_RECKONING — triggered strictly by a REAL feud/strained rivalry
    const feudTarget = dyn.houseRelations!.find(
      (r) => r.status === 'BLOOD_FEUD' || r.status === 'STRAINED_RIVALRY'
    );
    if (!hasChain('CHAIN_BLOOD_FEUD_RECKONING') && feudTarget) {
      chains.push({
        chainId: 'CHAIN_BLOOD_FEUD_RECKONING',
        titleThai: `รอยแค้นข้ามรุ่นกับ ${feudTarget.targetName}`,
        worldScope: 'common',
        status: 'ACTIVE',
        currentStage: 1,
        totalStages: 3,
        startedWorldMonth: state.tick,
        startedGeneration: gen,
        startedByCharacterName: state.character.name,
        lastAdvancedWorldMonth: state.tick,
        nextEligibleWorldMonth: state.tick + 12,
        participatingGenerations: [gen],
        relatedFactionId: feudTarget.targetEntityId,
        relatedFactionName: feudTarget.targetName,
        stageSummariesThai: [
          `รุ่นที่ ${gen} (${state.character.name}) ก่อชนวนความขัดแย้งกับ ${feudTarget.targetName}`,
        ],
      });
    }

    // 3. CHAIN_ISEKAI_ARCANE_COVENANT — Isekai only, requires real arcane archive or high mana
    if (
      state.character.world === 'isekai' &&
      !hasChain('CHAIN_ISEKAI_ARCANE_COVENANT') &&
      ((dyn.familyArchive || []).some(
        (v) => v.category === 'ARCANE_GRIMOIRE' || v.category === 'BLESSING_CHRONICLE'
      ) ||
        (state.character.awakened && state.character.stats.mana >= 70))
    ) {
      chains.push({
        chainId: 'CHAIN_ISEKAI_ARCANE_COVENANT',
        titleThai: `พันธสัญญาเวทโบราณแห่ง${dyn.dynastyName}`,
        worldScope: 'isekai',
        status: 'ACTIVE',
        currentStage: 1,
        totalStages: 3,
        startedWorldMonth: state.tick,
        startedGeneration: gen,
        startedByCharacterName: state.character.name,
        lastAdvancedWorldMonth: state.tick,
        nextEligibleWorldMonth: state.tick + 18,
        participatingGenerations: [gen],
        stageSummariesThai: [
          `รุ่นที่ ${gen} (${state.character.name}) เริ่มจารึกเส้นทางพลังเวทสืบทอดประจำตระกูล`,
        ],
      });
    }

    // 4. CHAIN_HUNTER_GATE_CHRONICLE — Hunter only, STRICTLY gated behind First Gate!
    if (
      state.character.world === 'hunter' &&
      state.world.firstGateOpened &&
      !hasChain('CHAIN_HUNTER_GATE_CHRONICLE') &&
      ((dyn.familyArchive || []).some(
        (v) => v.category === 'HUNTER_INTEL_DOSSIER' || v.category === 'ETHER_TRAINING_MANUAL'
      ) ||
        (state.character.awakened && getRankIndex(state.character.rank) >= 3))
    ) {
      chains.push({
        chainId: 'CHAIN_HUNTER_GATE_CHRONICLE',
        titleThai: `ปณิธานพิทักษ์แนวหน้าเกตแห่ง${dyn.dynastyName}`,
        worldScope: 'hunter',
        status: 'ACTIVE',
        currentStage: 1,
        totalStages: 3,
        startedWorldMonth: state.tick,
        startedGeneration: gen,
        startedByCharacterName: state.character.name,
        lastAdvancedWorldMonth: state.tick,
        nextEligibleWorldMonth: state.tick + 18,
        participatingGenerations: [gen],
        stageSummariesThai: [
          `รุ่นที่ ${gen} (${state.character.name}) วางรากฐานปณิธานการรับมือเกตระยะยาวของตระกูล`,
        ],
      });
    }
  }

  /**
   * Builds a contextual interactive Generational Event Popup when eligible.
   * Strictly enforces:
   * - Character age >= 15 (180 months) for story chain & diplomatic reckoning events
   * - Never triggers in Hunter pre-Gate world for Gate chains
   * - Cooldown >= 12 months between generational popups
   * - Zero placeholders, zero Chinese characters, zero generic special choices
   */
  public static tryBuildMonthlyGenerationalEvent(
    state: GameState
  ): ActiveEventInstance | null {
    this.ensurePhase97EState(state);
    const dyn = state.dynastyOverview!;
    const char = state.character;
    if (!char.alive) return null;

    const ageYears = TimeEngine.getAgeYears(char.ageMonths);
    if (ageYears < 15) return null;

    // Cooldown between generational popup events (at least 12 months)
    if (
      typeof dyn.lastGenerationalEventMonth === 'number' &&
      state.tick - dyn.lastGenerationalEventMonth < 12
    ) {
      return null;
    }

    const gen = state.generationNumber || 1;
    this.maybeSeedStoryChains(state);

    // Priority 1: Advance an eligible ACTIVE Generational Story Chain (especially across Gen 2+!)
    const eligibleChain = dyn.generationalStoryChains!.find((c) => {
      if (c.status !== 'ACTIVE') return false;
      if (state.tick < c.nextEligibleWorldMonth) return false;
      if (c.worldScope === 'hunter' && !state.world.firstGateOpened) return false;
      // Stage 2 & 3 require either a new generation OR sufficient world progression (36+ months)
      if (c.currentStage >= 2 && c.startedGeneration === gen && state.tick - c.lastAdvancedWorldMonth < 36) {
        return false;
      }
      return true;
    });

    if (eligibleChain) {
      const evDef = this.buildStoryChainEventDefinition(state, eligibleChain);
      dyn.lastGenerationalEventMonth = state.tick;
      return NarrativeEngine.instantiateActiveEvent(state, evDef);
    }

    // Priority 2 (Gen 2+ only): Un-echoed Ancestor Consequence Memory surfacing for a descendant!
    if (gen >= 2) {
      const dueMemory = dyn.generationalMemory!.find(
        (m) =>
          m.originGeneration < gen &&
          !m.resolved &&
          !m.echoedInGenerations.includes(gen)
      );
      if (dueMemory) {
        const evDef = this.buildAncestorEchoEventDefinition(state, dueMemory);
        dyn.lastGenerationalEventMonth = state.tick;
        return NarrativeEngine.instantiateActiveEvent(state, evDef);
      }
    }

    return null;
  }

  private static buildStoryChainEventDefinition(
    state: GameState,
    chain: GenerationalStoryChain
  ): GameEventDefinition {
    const dyn = state.dynastyOverview!;
    const gen = state.generationNumber || 1;
    const stageNext = Math.min(chain.totalStages, chain.currentStage + 1);
    const factionLabel = chain.relatedFactionName || state.world.kingdomOrNationName;
    const isFinalStage = stageNext >= chain.totalStages;

    const eventId = `p97e_chain_${chain.chainId}_s${stageNext}_g${gen}`;
    let title = '';
    let descriptionTemplate = '';
    let choices: EventChoiceDefinition[] = [];

    if (chain.chainId === 'CHAIN_BLOOD_FEUD_RECKONING') {
      title = isFinalStage
        ? `บทสรุปรอยแค้นข้ามรุ่นกับ ${factionLabel}`
        : `เงาความขัดแย้งกับ ${factionLabel} ปะทุขึ้นอีกครั้ง`;
      descriptionTemplate = `ความบาดหมางที่เริ่มต้นตั้งแต่ยุคของ ${chain.startedByCharacterName} (รุ่นที่ ${chain.startedGeneration}) กับ ${factionLabel} ได้ส่งแรงกระเพื่อมมาถึงรุ่นที่ ${gen} ตัวแทนของฝ่ายตรงข้ามได้ยื่นข้อเสนอเผชิญหน้าเพื่อชี้ชะตาความสัมพันธ์ระหว่างสองฝ่าย`;
      choices = [
        {
          id: `p97e_act_${chain.chainId}_reconcile`,
          text: `เปิดโต๊ะเจรจาด้วยเหตุผลและยื่นข้อเสนอสงบศึกกับ ${factionLabel}`,
          difficulty: 45,
          primaryStat: 'int',
          secondaryStat: 'fame',
          shortTermPreview: 'ลดความตึงเครียดและฟื้นฟูความสัมพันธ์ระหว่างตระกูล',
          longTermPreview: 'อาจยุติรอยแค้นข้ามรุ่นได้อย่างถาวรและสร้างชื่อเสียงด้านการทูต',
          successOutcome: {
            narrativeText: `คำเจรจาอันสุขุมของคุณสามารถคลี่คลายปมความแค้นที่ยืดเยื้อตั้งแต่รุ่นของ ${chain.startedByCharacterName} กับ ${factionLabel} ลงได้อย่างสง่างาม`,
            statChanges: { fame: 6, mood: 6, int: 2 },
          },
          failureOutcome: {
            narrativeText: `ฝ่าย ${factionLabel} ยังไม่วางใจเต็มที่ แต่การแสดงเจตจำนงสันติของคุณช่วยลดความรุนแรงลงได้ส่วนหนึ่ง`,
            statChanges: { stress: 5, fame: 2 },
          },
        },
        {
          id: `p97e_act_${chain.chainId}_confront`,
          text: `ยืนหยัดปกป้องศักดิ์ศรีของ${dyn.dynastyName}และตอบโต้ ${factionLabel} อย่างเด็ดขาด`,
          difficulty: 52,
          primaryStat: 'str',
          secondaryStat: 'sense',
          shortTermPreview: 'เสี่ยงต่อความบาดหมางที่ลึกขึ้น แต่ปกป้องเกียรติยศของตระกูล',
          longTermPreview: 'สร้างความยำเกรงในหมู่ขั้วอำนาจแต่รอยแค้นจะฝังรากยาวนาน',
          successOutcome: {
            narrativeText: `คุณแสดงความเด็ดเดี่ยวสยบแรงกดดันจาก ${factionLabel} ได้สำเร็จ ทำให้ชื่อของ${dyn.dynastyName}เป็นที่ยำเกรงทั่วภูมิภาค`,
            statChanges: { fame: 7, str: 2, stress: 4 },
          },
          failureOutcome: {
            narrativeText: `การปะทะทางอำนาจกับ ${factionLabel} สร้างความสูญเสียทั้งทรัพย์สินและกำลังใจ`,
            statChanges: { money: -350, stress: 10, hp: -6 },
          },
        },
      ];
    } else if (chain.chainId === 'CHAIN_ANCESTRAL_OATH') {
      title = isFinalStage
        ? `บทพิสูจน์สุดท้ายแห่งคำสัตย์ต่อ ${factionLabel}`
        : `คำสัตย์จากรุ่นของ ${chain.startedByCharacterName} ถูกเรียกขาน`;
      descriptionTemplate = `${factionLabel} ส่งสารระลึกถึงคำสัตย์ที่ ${chain.startedByCharacterName} (รุ่นที่ ${chain.startedGeneration}) เคยให้ไว้ และขอให้${dyn.dynastyName}ในรุ่นที่ ${gen} ร่วมยืนหยัดเคียงข้างในวาระสำคัญของยุคสมัย`;
      choices = [
        {
          id: `p97e_act_${chain.chainId}_honor`,
          text: `รักษาคำสัตย์ของบรรพบุรุษและทุ่มเทสนับสนุน ${factionLabel}`,
          difficulty: 40,
          primaryStat: 'fame',
          secondaryStat: 'int',
          shortTermPreview: 'ใช้ทรัพยากรบางส่วนเพื่อรักษาเกียรติยศของตระกูล',
          longTermPreview: 'เสริมความแข็งแกร่งให้พันธมิตรสายเลือดข้ามรุ่นและเกียรติยศตระกูล',
          successOutcome: {
            narrativeText: `การรักษาคำสัตย์ของคุณทำให้ ${factionLabel} ยกย่อง${dyn.dynastyName}เป็นพันธมิตรที่ไว้ใจได้สูงสุดในประวัติศาสตร์`,
            statChanges: { fame: 8, mood: 6, money: 400 },
          },
          failureOutcome: {
            narrativeText: `แม้ภารกิจสนับสนุนจะเต็มไปด้วยอุปสรรค แต่ความซื่อสัตย์ของคุณยังคงได้รับความนับถือจาก ${factionLabel}`,
            statChanges: { fame: 3, stress: 5 },
          },
        },
        {
          id: `p97e_act_${chain.chainId}_renegotiate`,
          text: `เจรจาปรับเงื่อนไขคำสัตย์ให้สอดคล้องกับผลประโยชน์ของรุ่นปัจจุบัน`,
          difficulty: 48,
          primaryStat: 'int',
          secondaryStat: 'luck',
          shortTermPreview: 'รักษาผลประโยชน์และเสรีภาพในการตัดสินใจของตระกูล',
          longTermPreview: 'เปลี่ยนข้อผูกมัดเก่าเป็นข้อตกลงเชิงธุรกิจที่เท่าเทียมกัน',
          successOutcome: {
            narrativeText: `คุณสามารถปรับเงื่อนไขคำสัตย์เดิมให้กลายเป็นข้อตกลงร่วมผลประโยชน์ที่เอื้อต่อ${dyn.dynastyName}อย่างชาญฉลาด`,
            statChanges: { int: 3, money: 700, fame: 3 },
          },
          failureOutcome: {
            narrativeText: `${factionLabel} มองว่าการต่อรองของคุณเป็นการลดทอนคุณค่าคำสัตย์ของบรรพบุรุษ ทำให้ความสัมพันธ์เย็นชาลง`,
            statChanges: { fame: -3, stress: 5 },
          },
        },
      ];
    } else if (chain.chainId === 'CHAIN_ISEKAI_ARCANE_COVENANT') {
      title = isFinalStage
        ? `บทสรุปพันธสัญญาเวทโบราณแห่ง${dyn.dynastyName}`
        : `ร่องรอยวงจรเวทจากรุ่นของ ${chain.startedByCharacterName}`;
      descriptionTemplate = `บันทึกเวทมนตร์และกระแสมานาที่ ${chain.startedByCharacterName} (รุ่นที่ ${chain.startedGeneration}) ริเริ่มไว้ได้สะท้อนรับกับยุค "${dyn.worldEraChronicle?.currentEraNameThai || 'ปัจจุบัน'}" เปิดโอกาสให้ทายาทรุ่นที่ ${gen} สานต่อการค้นคว้าเวทระดับสูง`;
      choices = [
        {
          id: `p97e_act_${chain.chainId}_advance`,
          text: `สานต่อการวิจัยวงจรเวทตามแนวทางของบรรพบุรุษอย่างเต็มกำลัง`,
          difficulty: 45,
          primaryStat: 'mana',
          secondaryStat: 'int',
          shortTermPreview: 'ยกระดับความเข้าใจเวทมนตร์และสร้างเกียรติภูมิให้ตระกูล',
          longTermPreview: 'ผลักดันพันธสัญญาเวทประจำตระกูลสู่ความสำเร็จข้ามรุ่น',
          successOutcome: {
            narrativeText: `คุณไขความลับของวงจรเวทสืบทอดได้สำเร็จ สร้างชื่อเสียงให้${dyn.dynastyName}ในฐานะตระกูลจอมเวทชั้นนำแห่งเอลโดรา`,
            statChanges: { mana: 6, int: 4, fame: 6 },
          },
          failureOutcome: {
            narrativeText: `กระแสมานาผันผวนระหว่างการทดลอง ทำให้คุณอ่อนล้าแต่ยังได้ข้อมูลสำคัญสำหรับรุ่นต่อไป`,
            statChanges: { stress: 8, int: 2 },
          },
        },
        {
          id: `p97e_act_${chain.chainId}_share`,
          text: `เผยแพร่องค์ความรู้บางส่วนแก่หอคอยเวทเพื่อแลกการคุ้มครองและทุนสนับสนุน`,
          difficulty: 35,
          primaryStat: 'int',
          secondaryStat: 'fame',
          shortTermPreview: 'ได้รับทุนสนับสนุนและความร่วมมือจากสมาคมเวท',
          longTermPreview: 'สร้างเครือข่ายวิชาการที่มั่นคงให้รุ่นลูกหลาน',
          successOutcome: {
            narrativeText: `สภาเวทมนตร์ชื่นชมความเอื้อเฟื้อทางปัญญาของ${dyn.dynastyName} พร้อมมอบทุนสนับสนุนและเกียรติยศ`,
            statChanges: { money: 900, fame: 5, mood: 4 },
          },
          failureOutcome: {
            narrativeText: `ข้อเสนอแลกเปลี่ยนได้รับการตอบรับเพียงบางส่วน แต่ตระกูลยังคงรักษาสิทธิ์ในตำราหลักไว้ได้`,
            statChanges: { money: 300 },
          },
        },
      ];
    } else {
      // CHAIN_HUNTER_GATE_CHRONICLE (Hunter post-Gate)
      title = isFinalStage
        ? `บทสรุปปณิธานแนวหน้าเกตแห่ง${dyn.dynastyName}`
        : `วิวัฒนาการของเกตในยุคใหม่และปณิธานจากรุ่น ${chain.startedGeneration}`;
      descriptionTemplate = `ข้อมูลเกตและปณิธานที่ ${chain.startedByCharacterName} (รุ่นที่ ${chain.startedGeneration}) วางรากฐานไว้กำลังทวีความสำคัญใน "${dyn.worldEraChronicle?.currentEraNameThai || 'ยุคปัจจุบัน'}" สมาคมฮันเตอร์เชิญทายาทรุ่นที่ ${gen} เข้าร่วมวางยุทธศาสตร์รับมือเกตระดับสูง`;
      choices = [
        {
          id: `p97e_act_${chain.chainId}_lead`,
          text: `นำทีมภาคสนามและพิสูจน์ศักยภาพตามปณิธานของบรรพบุรุษ`,
          difficulty: 48,
          primaryStat: 'sense',
          secondaryStat: 'str',
          shortTermPreview: 'รับภารกิจสำคัญเสี่ยงภัยเพื่อเกียรติยศและผลงานตระกูล',
          longTermPreview: 'จารึกชื่อตระกูลในประวัติศาสตร์สมาคมฮันเตอร์ข้ามรุ่น',
          successOutcome: {
            narrativeText: `ปฏิบัติการวิเคราะห์และรับมือเกตของคุณประสบความสำเร็จอย่างงดงาม สมาคมฮันเตอร์ยกย่อง${dyn.dynastyName}เป็นเสาหลักแนวหน้า`,
            statChanges: { fame: 8, sense: 4, money: 1000 },
          },
          failureOutcome: {
            narrativeText: `ความผันผวนของเกตทำให้ภารกิจตึงมือ คุณนำทีมถอนตัวได้ปลอดภัยพร้อมข้อมูลล้ำค่า`,
            statChanges: { stress: 8, hp: -6, sense: 2 },
          },
        },
        {
          id: `p97e_act_${chain.chainId}_intel`,
          text: `ส่งมอบบทวิเคราะห์ข้อมูลเกตของตระกูลให้ฝ่ายวิจัยเพื่อยกระดับความปลอดภัยสาธารณะ`,
          difficulty: 35,
          primaryStat: 'int',
          secondaryStat: 'sense',
          shortTermPreview: 'สนับสนุนแนวหลังอย่างปลอดภัยและสร้างอิทธิพลเชิงนโยบาย',
          longTermPreview: 'เพิ่มความน่าเชื่อถือและอิทธิพลพลเมืองของตระกูลอย่างยั่งยืน',
          successOutcome: {
            narrativeText: `บทวิเคราะห์ของ${dyn.dynastyName}ช่วยลดความสูญเสียของฮันเตอร์จำนวนมาก รัฐบาลและสมาคมมอบเงินสนับสนุนให้ตระกูล`,
            statChanges: { int: 4, fame: 6, money: 750 },
          },
          failureOutcome: {
            narrativeText: `ข้อเสนอถูกนำไปพิจารณาในคณะกรรมการ แม้ยังไม่เป็นนโยบายหลักแต่ชื่อเสียงด้านวิชาการของตระกูลเพิ่มขึ้น`,
            statChanges: { fame: 2, int: 2 },
          },
        },
      ];
    }

    return {
      id: eventId,
      world: state.character.world,
      category: 'chain',
      title,
      descriptionTemplate,
      minAgeMonths: 180,
      maxAgeMonths: 1200,
      requirements: {
        minAgeYears: 15,
        maxAgeYears: 100,
      },
      weight: 100,
      cooldownMonths: 12,
      choices,
    };
  }

  private static buildAncestorEchoEventDefinition(
    state: GameState,
    memory: GenerationalConsequenceMemory
  ): GameEventDefinition {
    const dyn = state.dynastyOverview!;
    const gen = state.generationNumber || 1;
    const isPositive = memory.polarity === 'POSITIVE';
    const factionMention = memory.affectedFactionName ? `จาก ${memory.affectedFactionName}` : 'จากผู้คนในสังคม';

    return {
      id: `p97e_echo_${memory.memoryId}_g${gen}`,
      world: state.character.world,
      category: 'chain',
      title: isPositive
        ? `เสียงสะท้อนเกียรติยศของ ${memory.originCharacterName}`
        : `เงาผลพวงในอดีตจากยุคของ ${memory.originCharacterName}`,
      descriptionTemplate: `เรื่องราว "${memory.titleThai}" ที่ ${memory.originCharacterName} (รุ่นที่ ${memory.originGeneration}) เคยกระทำไว้หวนกลับมาส่งผลต่อคุณในรุ่นที่ ${gen} — ผู้แทน${factionMention}เดินทางมาพบเพื่อทดสอบท่าทีของทายาทแห่ง${dyn.dynastyName}`,
      minAgeMonths: 180,
      maxAgeMonths: 1200,
      requirements: {
        minAgeYears: 15,
        maxAgeYears: 100,
      },
      weight: 100,
      cooldownMonths: 12,
      choices: [
        {
          id: `p97e_echo_embrace_${memory.memoryId}`,
          text: isPositive
            ? `น้อมรับมรดกเกียรติยศและสานต่อเจตนารมณ์ของ ${memory.originCharacterName}`
            : `ยอมรับข้อผิดพลาดของรุ่นก่อนอย่างตรงไปตรงมาและเสนอการเยียวยา`,
          difficulty: 35,
          primaryStat: 'int',
          secondaryStat: 'fame',
          shortTermPreview: 'สร้างภาพลักษณ์ที่น่านับถือและคลี่คลายผลพวงในอดีต',
          longTermPreview: 'เสริมความมั่นคงให้ชื่อเสียงตระกูลในรุ่นปัจจุบัน',
          successOutcome: {
            narrativeText: isPositive
              ? `ผู้คนชื่นชมที่คุณสืบสานคุณธรรมของ ${memory.originCharacterName} ได้อย่างสมศักดิ์ศรี`
              : `ความกล้าหาญในการรับผิดชอบและเยียวยาอดีตของคุณช่วยลบล้างอคติที่มีต่อ${dyn.dynastyName}ได้อย่างมาก`,
            statChanges: { fame: 6, mood: 5, money: isPositive ? 450 : -200 },
          },
          failureOutcome: {
            narrativeText: `การเจรจายังมีข้อกังขาบางประการ แต่ท่าทีที่จริงใจของคุณทำให้สถานการณ์คลี่คลายลง`,
            statChanges: { stress: 4, fame: 1 },
          },
        },
        {
          id: `p97e_echo_independent_${memory.memoryId}`,
          text: `ประกาศยืนหยัดในเส้นทางของตนเองโดยไม่ยึดติดกับเงาของบรรพบุรุษ`,
          difficulty: 40,
          primaryStat: 'sense',
          secondaryStat: 'vit',
          shortTermPreview: 'พิสูจน์ตัวตนอิสระของรุ่นปัจจุบัน',
          longTermPreview: 'ลดแรงกดดันจากอดีตและเปิดหน้าประวัติศาสตร์ใหม่ของตระกูล',
          successOutcome: {
            narrativeText: `คำประกาศอันหนักแน่นของคุณทำให้ผู้คนมองคุณในฐานะผู้นำรุ่นใหม่ที่มีจุดยืนเป็นของตนเอง`,
            statChanges: { mood: 6, int: 2, fame: 3 },
          },
          failureOutcome: {
            narrativeText: `ผู้อาวุโสบางกลุ่มไม่พอใจคำประกาศของคุณ แต่คุณยังคงมั่นคงในเส้นทางที่เลือก`,
            statChanges: { stress: 5, fame: -2 },
          },
        },
      ],
    };
  }

  /**
   * Hook called immediately after `ConsequenceEngine.applyChoiceOutcome` in `GameEngine.selectEventChoice`.
   * Updates Phase 9.7E Story Chains, House Relations, and Multi-Generation Consequence Memory cleanly.
   */
  public static onChoiceResolved(
    state: GameState,
    activeEvent: ActiveEventInstance,
    choiceId: string,
    succeeded: boolean
  ): void {
    this.ensurePhase97EState(state);
    const dyn = state.dynastyOverview!;
    const gen = state.generationNumber || 1;

    // 1. Handle Phase 9.7E Story Chain resolution
    if (activeEvent.eventId.startsWith('p97e_chain_')) {
      const chain = dyn.generationalStoryChains!.find((c) =>
        activeEvent.eventId.includes(`p97e_chain_${c.chainId}_`)
      );
      if (chain && chain.status === 'ACTIVE') {
        chain.currentStage = Math.min(chain.totalStages, chain.currentStage + 1);
        chain.lastAdvancedWorldMonth = state.tick;
        chain.nextEligibleWorldMonth = state.tick + 24;
        if (!chain.participatingGenerations.includes(gen)) {
          chain.participatingGenerations.push(gen);
        }

        const isReconcile = choiceId.endsWith('_reconcile');
        const isConfront = choiceId.endsWith('_confront');
        const isHonor = choiceId.endsWith('_honor');

        if (chain.relatedFactionId) {
          if (isReconcile) {
            this.adjustHouseRelation(
              state,
              chain.relatedFactionId,
              succeeded ? 35 : 15,
              `การเจรจาในเนื้อเรื่องข้ามรุ่นของ ${state.character.name}`
            );
          } else if (isConfront) {
            this.adjustHouseRelation(
              state,
              chain.relatedFactionId,
              -20,
              `การเผชิญหน้าข้ามรุ่นโดย ${state.character.name}`
            );
          } else if (isHonor) {
            this.adjustHouseRelation(
              state,
              chain.relatedFactionId,
              succeeded ? 20 : 8,
              `การรักษาคำสัตย์บรรพบุรุษโดย ${state.character.name}`
            );
          }
        }

        chain.stageSummariesThai.push(
          `ขั้นที่ ${chain.currentStage} (รุ่นที่ ${gen} · ${state.character.name}): ${
            succeeded ? 'ดำเนินเรื่องราวสำเร็จ' : 'เผชิญบททดสอบหนักแต่ยังคงสืบสานต่อไป'
          }`
        );

        if (chain.currentStage >= chain.totalStages) {
          chain.status = 'COMPLETED';
          chain.finalOutcomeThai = `ปิดฉากเรื่องราวข้ามรุ่น "${chain.titleThai}" อย่างสมบูรณ์ในรุ่นที่ ${gen} โดย ${state.character.name}`;
          if (dyn.reputation) {
            dyn.reputation.honor = this.clamp(dyn.reputation.honor + 8, 0, 100);
            dyn.reputation.overallScore = this.clamp(dyn.reputation.overallScore + 5, 0, 100);
          }
          this.recordConsequenceMemory(state, {
            category: 'HEROIC_DEED',
            polarity: 'POSITIVE',
            titleThai: `ปิดฉากตำนานข้ามรุ่น: ${chain.titleThai}`,
            detailThai: chain.finalOutcomeThai,
            affectedFactionId: chain.relatedFactionId,
            affectedFactionName: chain.relatedFactionName,
            impactWeight: 9,
          });
        }
        dyn.ancestorReputation = this.computeAncestorReputation(state);
        Phase97BDynastyEngine.syncDynastyRegistry(state);
      }
      return;
    }

    // 2. Handle Phase 9.7E Ancestor Echo resolution
    if (activeEvent.eventId.startsWith('p97e_echo_')) {
      const mem = dyn.generationalMemory!.find((m) =>
        activeEvent.eventId.includes(`p97e_echo_${m.memoryId}_`)
      );
      if (mem) {
        if (!mem.echoedInGenerations.includes(gen)) {
          mem.echoedInGenerations.push(gen);
        }
        if (choiceId.startsWith('p97e_echo_embrace_') && succeeded) {
          mem.resolved = true;
          if (mem.affectedFactionId) {
            this.adjustHouseRelation(
              state,
              mem.affectedFactionId,
              15,
              `${state.character.name} คลี่คลาย/สานต่อมรดกของ ${mem.originCharacterName}`
            );
          }
        }
        dyn.ancestorReputation = this.computeAncestorReputation(state);
      }
      return;
    }

    // 3. Automatically capture major non-9.7E world crisis / faction choices into generationalMemory
    if (
      activeEvent.category === 'world_crisis' ||
      activeEvent.category === 'faction'
    ) {
      this.recordConsequenceMemory(state, {
        category: activeEvent.category === 'world_crisis' ? 'HEROIC_DEED' : 'POLITICAL_PACT',
        polarity: succeeded ? 'POSITIVE' : 'COMPLEX',
        titleThai: activeEvent.title,
        detailThai: `${state.character.name} (รุ่นที่ ${gen}) ตัดสินใจในเหตุการณ์ "${activeEvent.title}" (${succeeded ? 'สำเร็จ' : 'เผชิญผลพวง'})`,
        impactWeight: activeEvent.category === 'world_crisis' ? 7 : 5,
      });
    }
  }

  // ============================================================================
  // 6. UI OVERVIEW BUILDER
  // ============================================================================

  public static buildGenerationalOverview(state: GameState): Phase97EGenerationalOverview {
    this.ensurePhase97EState(state);
    const dyn = state.dynastyOverview!;
    const ancestorReputation = this.computeAncestorReputation(state);
    dyn.ancestorReputation = ancestorReputation;

    const relByFactionId = new Map<string, DynastyHouseRelation>(
      (dyn.houseRelations || []).map((r) => [r.targetEntityId, r])
    );

    const availableFactionsForDiplomacy = (state.world.factions || []).map((f) => {
      const rel = relByFactionId.get(f.id);
      return {
        factionId: f.id,
        factionName: f.name,
        currentStatus: rel ? rel.status : 'NEUTRAL',
        standingScore: rel ? rel.standingScore : Math.round((f.playerReputation || 0) * 0.5),
      };
    });

    return {
      ancestorReputation,
      generationalMemory: dyn.generationalMemory || [],
      houseRelations: dyn.houseRelations || [],
      storyChains: dyn.generationalStoryChains || [],
      worldEraChronicle: dyn.worldEraChronicle!,
      availableFactionsForDiplomacy,
    };
  }
}
