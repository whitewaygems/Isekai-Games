import {
  EventChoiceDefinition,
  EventOutcomeDefinition,
  EventRejectionReasonCode,
  GameEventDefinition,
  GameState,
  Gender,
  NamingCultureId,
  NPCEntity,
  NPCFunctionalArchetype,
  NPCPersonalityTrait,
  NPCRelationshipRole,
  NPCSocialLink,
  NPCSocialRelationType,
  Phase86ConsequenceRecord,
  RankTier,
  StructuredOutcomeLayers,
  WorldGenesisMetadata,
  WorldType,
} from '../types/game';
import { SeededRNG } from '../utils/rng';
import {
  generateDeterministicNpcThaiName,
} from '../data/common';
import { CulturalNamingEngine } from './CulturalNamingEngine';
import { INITIAL_WORLD_REGIONS } from '../data/livingWorldCatalog';
import { RelationshipEngine } from './RelationshipEngine';
import { AdaptiveLifeEngine } from './AdaptiveLifeEngine';
import { formatLifeAge } from './TimeEngine';

export const WORLD_GENESIS_VERSION = '10.1.1';

const CJK_REGEX = /[\u4e00-\u9fff\u3400-\u4dbf]/g;
const UNRESOLVED_PLACEHOLDER_REGEX =
  /<[A-Za-z][A-Za-z0-9_ ]*>|\{\{?[a-zA-Z0-9_.]+\}?\}|\$\{[^}]+\}|\[object Object\]/g;

const CJK_DICTIONARY_THAI: Record<string, string> = {
  健在: 'มีสุขภาพแข็งแรง',
  引导: 'นำทาง',
  力量提升: 'ความแข็งแกร่งเพิ่มขึ้น',
  魔力觉醒: 'การตื่นขึ้นของพลังเวท',
  公会会长: 'หัวหน้ากิลด์',
  冒险者: 'นักผจญภัย',
  任务失败: 'ภารกิจล้มเหลว',
  获得新技能: 'ได้รับทักษะใหม่',
  修炼魔法: 'ฝึกฝนเวทมนตร์',
  李明: 'หลี่หมิง',
  王雪: 'หวังเสวี่ย',
  张伟: 'จางเหว่ย',
};

const PERSONALITY_TRAITS_POOL: NPCPersonalityTrait[] = [
  'ทะเยอทะยาน',
  'รักครอบครัว',
  'นักวิชาการ',
  'รอบคอบ',
  'แสวงหาความมั่งคั่ง',
  'กล้าหาญเสียสละ',
  'ภักดีต่อองค์กร',
  'เด็ดขาดไร้ปรานี',
];

const SOCIAL_RELATION_LABELS_THAI: Record<NPCSocialRelationType, string> = {
  family: 'เครือญาติและครอบครัว',
  friend: 'สหายสนิท',
  colleague: 'เพื่อนร่วมงาน',
  classmate: 'เพื่อนร่วมชั้นเรียน',
  mentor_student: 'อาจารย์และศิษย์',
  rival: 'คู่แข่งในสายอาชีพ',
  business_partner: 'คู่ค้าและหุ้นส่วน',
  guildmate: 'สหายร่วมสังกัดกิลด์',
  political_ally: 'พันธมิตรทางการเมือง',
  enemy: 'คู่ขัดแย้ง',
};

export class WorldGenesisEngine {
  /**
   * Section 39: Deterministic Multi-Stream Seeded RNG
   * Isolates RNG streams so UI/name lookups never perturb simulation outcomes.
   */
  public static createStreamRng(baseSeed: number, streamName: string): SeededRNG {
    const streamSeed = SeededRNG.hashString(`${baseSeed}_p86_${streamName}`);
    return new SeededRNG(streamSeed);
  }

  /**
   * Section 8 & Phase 10.1.1: Deterministic Culturally Consistent Thai Name Generator
   */
  public static generateUniqueThaiName(
    world: WorldType,
    gender: Gender,
    rng: SeededRNG,
    usedNames: Set<string>,
    forcedSurname?: string,
    usedGivenNamesInScope?: Set<string>,
    namingCultureId?: NamingCultureId
  ): string {
    const resolvedCulture =
      namingCultureId ||
      CulturalNamingEngine.resolveDefaultNamingCulture({
        world,
        rng,
      });
    const res = CulturalNamingEngine.generateCulturalName({
      world,
      gender,
      rng,
      namingCultureId: resolvedCulture,
      forcedFamilyName: forcedSurname,
      usedDisplayNames: usedNames,
      usedGivenNamesInFamily: usedGivenNamesInScope,
    });
    return res.displayName;
  }

  /**
   * Section 3–12: Executes complete World Genesis once at New Game start (or during Save Migration)
   */
  public static runWorldGenesis(state: GameState): WorldGenesisMetadata {
    const world = state.character.world;
    const baseSeed = state.seed || 100001;

    const worldRng = this.createStreamRng(baseSeed, 'world_geography');
    const npcRng = this.createStreamRng(baseSeed, 'npc_population');
    const nameRng = this.createStreamRng(baseSeed, 'npc_names');
    const socialRng = this.createStreamRng(baseSeed, 'npc_social_network');
    const historyRng = this.createStreamRng(baseSeed, 'npc_initial_history');

    // 1. Enrich Regions with region-specific occupations, institutions, security, and neighbors (Sections 4 & 5)
    this.enrichWorldRegions(state, worldRng);

    // 2. Determine Player Family Origin & Family ID (Section 9)
    const familyId = `fam_player_${baseSeed}`;
    const familyOriginType = this.determineFamilyOriginType(state, worldRng);

    // 3. Track existing NPC names and IDs (including player name so no NPC collides with player)
    const usedNames = new Set<string>();
    if (state.character?.name) {
      usedNames.add(state.character.name.trim());
    }
    const existingIds = new Set<string>();
    for (let i = 0; i < state.npcs.length; i++) {
      const npc = state.npcs[i]!;
      // Ensure clean Thai name without CJK
      npc.name = this.sanitizeCjkText(npc.name);
      if (usedNames.has(npc.name)) {
        const gen = generateDeterministicNpcThaiName({
          world,
          gender: npc.gender || 'male',
          worldSeed: baseSeed,
          npcId: npc.id,
          sequenceIndex: i + 1,
          usedFullNames: usedNames,
        });
        npc.name = gen.fullName;
      } else {
        usedNames.add(npc.name);
      }
      existingIds.add(npc.id);
    }

    // 4. Configure Player Family Network & Pre-Birth Constrained Histories (Sections 9 & 10)
    this.configurePlayerFamilyNetwork(state, familyId, familyOriginType, npcRng, nameRng, usedNames, existingIds);

    // 5. Ensure Complete Role Coverage for Tier 1 Detailed NPCs (20–30 Tier 1 NPCs) (Sections 6 & 12)
    this.ensureTier1RoleCoverage(state, npcRng, nameRng, usedNames, existingIds);

    // 6. Expand Tier 2 Standard NPC Population to 60–70 NPCs across distinct regions (Section 6)
    this.ensureTier2RegionalPopulation(state, npcRng, nameRng, usedNames, existingIds);

    // 7. Build Constrained Pre-Birth Life Histories & Complete NPC Data Model fields (Sections 7 & 10)
    this.populateNpcInitialHistoriesAndFields(state, historyRng);

    // 8. Build NPC-to-NPC Social Network (Section 11)
    const socialLinksCreated = this.generateNpcSocialNetwork(state, socialRng);

    // 9. Validate Entire World & Repair any violation before committing (Sections 3, 5, 43)
    const validation = this.validateAndRepairWorldState(state, nameRng, usedNames);

    const tier1Count = state.npcs.filter((n) => n.tier === 1).length;
    const tier2Count = state.npcs.filter((n) => n.tier === 2).length;
    const roleCoverage: Record<string, number> = {};
    const regionNpcCounts: Record<string, number> = {};

    for (const npc of state.npcs) {
      const arch = npc.functionalArchetype || 'CITIZEN';
      roleCoverage[arch] = (roleCoverage[arch] || 0) + 1;
      const loc = npc.location || state.world.primaryCityName;
      regionNpcCounts[loc] = (regionNpcCounts[loc] || 0) + 1;
    }

    const totalPop =
      (state.world.regions || []).reduce((sum, r) => sum + (r.population || 0), 0) ||
      state.world.populationStats?.totalPopulation ||
      1250000;

    const metadata: WorldGenesisMetadata = {
      worldSeed: baseSeed,
      worldType: world,
      genesisVersion: WORLD_GENESIS_VERSION,
      familyOriginType,
      familyId,
      totalNpcsAtGenesis: state.npcs.length,
      tier1Count,
      tier2Count,
      abstractPopulationTotal: totalPop,
      socialLinksCreated,
      roleCoverage,
      regionNpcCounts,
      validated: validation.valid,
      validationNotes: validation.notes,
      diagnosticsCounters: {
        missingActorBindingsPrevented: 0,
        invalidNpcReferencesRepaired: validation.repairedCount,
        unresolvedTemplatesSanitized: 0,
        cjkCharactersSanitized: 0,
        duplicateResolutionsBlocked: 0,
        appliedConsequencesCount: 0,
      },
    };

    state.worldGenesis = metadata;
    if (!Array.isArray(state.causalConsequenceLedger)) {
      state.causalConsequenceLedger = [];
    }
    return metadata;
  }

  /**
   * Sections 4 & 5: Enriches Isekai and Hunter regions with distinct occupations, institutions, security, and neighbors
   */
  private static enrichWorldRegions(state: GameState, rng: SeededRNG): void {
    const world = state.character.world;
    if (!state.world.regions || state.world.regions.length === 0) {
      state.world.regions = structuredClone(INITIAL_WORLD_REGIONS[world]);
    }
    const regions = state.world.regions;
    const allIds = regions.map((r) => r.id);

    for (let i = 0; i < regions.length; i++) {
      const reg = regions[i]!;
      reg.security = Math.max(25, Math.min(95, reg.stability - Math.round(reg.threatLevel * 0.25) + rng.nextInt(-3, 5)));
      reg.neighborRegionIds = allIds.filter((id) => id !== reg.id).slice(0, 3);

      if (world === 'isekai') {
        if (i === 0) {
          // Capital city
          reg.availableOccupations = [
            'อัศวินหลวงแห่งโซลาริส',
            'ขุนนางและข้าราชสำนัก',
            'จอมเวทราชสำนัก',
            'นักวิชาการหอจดหมายเหตุ',
            'นายวาณิชย์หลวง',
            'ช่างศัสตราเวทชั้นสูง',
          ];
          reg.availableInstitutions = [
            'พระราชวังหลวงโซลาริส',
            'สำนักฝึกอัศวินหลวง',
            'มหาวิหารแห่งทวยเทพ',
            'สำนักงานใหญ่สมาคมนักผจญภัย',
          ];
        } else if (i === 1) {
          // Trade & Merchant Port / Forest border
          reg.availableOccupations = [
            'พ่อค้าคาราวานเสรี',
            'เจ้าของร้านพาณิชย์',
            'นายหน้าค้าวัตถุดิบเวท',
            'นักลาดตระเวนพงไพร',
            'ผู้รักษาสมุนไพรซิลแวน',
            'นักเดินทางสำรวจ',
          ];
          reg.availableInstitutions = [
            'สมาคมพ่อค้าซิลแวน',
            'ตลาดแลกเปลี่ยนมณีเวท',
            'ศาลารักษาพงไพรเอลฟ์',
          ];
        } else if (i === 2) {
          // Magic Academy & Tower
          reg.availableOccupations = [
            'อาจารย์สถาบันเวทมนตร์',
            'นักวิจัยวงจรเวทโบราณ',
            'ผู้เชี่ยวชาญปรุงยาแปรธาตุ',
            'ผู้ดูแลหอสมุดดารา',
            'จอมเวทสำรวจซากอารยธรรม',
          ];
          reg.availableInstitutions = [
            'สถาบันเวทมนตร์หอคอยศิลาดารา',
            'หอสมุดโบราณคดีเวท',
            'หอแปรธาตุและศิลาเวท',
          ];
        } else {
          // Agricultural Village & Frontier Fortress
          reg.availableOccupations = [
            'ชาวนาและผู้ดูแลไร่เสบียง',
            'ช่างตีเหล็กประจำหมู่บ้าน',
            'ช่างไม้และช่างก่อสร้างป้อม',
            'ผู้ใหญ่บ้านและผู้พิทักษ์ท้องถิ่น',
            'ผู้รักษาประจำหมู่บ้าน',
            'นักผจญภัยด่านหน้า',
          ];
          reg.availableInstitutions = [
            'ป้อมปราการชายแดน',
            'ยุ้งฉางเสบียงภูมิภาค',
            'สมาคมนักผจญภัยสาขาชายแดน',
          ];
        }
      } else {
        // HUNTER WORLD
        const gateOpen = Boolean(state.world.firstGateOpened) || Math.floor(state.character.ageMonths / 12) >= 12;
        if (i === 0) {
          reg.availableOccupations = gateOpen
            ? [
                'เจ้าหน้าที่สมาคมฮันเตอร์กลาง',
                'ผู้บริหารบริษัทเทคโนโลยี',
                'แพทย์เวชศาสตร์ฉุกเฉิน',
                'อาจารย์มหาวิทยาลัย',
                'ฮันเตอร์สังกัดกิลด์แนวหน้า',
              ]
            : [
                'ผู้บริหารบริษัทเทคโนโลยี',
                'เจ้าหน้าที่หน่วยงานรัฐ',
                'แพทย์โรงพยาบาลศูนย์กลาง',
                'อาจารย์มหาวิทยาลัย',
                'พนักงานบริษัทเอกชน',
              ];
          reg.availableInstitutions = [
            'มหาวิทยาลัยแห่งชาติ',
            'โรงพยาบาลศูนย์การแพทย์กลาง',
            'ศูนย์บริหารมหานคร',
            ...(gateOpen ? ['สำนักงานใหญ่สมาคมฮันเตอร์'] : []),
          ];
        } else if (i === 1) {
          reg.availableOccupations = gateOpen
            ? [
                'นักวิจัยคลื่นมิติและพลังงานอีเธอร์',
                'วิศวกรยุทธภัณฑ์ฮันเตอร์',
                'นักวิเคราะห์ข้อมูลเกต',
                'อาจารย์ศูนย์วิจัยวิทยาศาสตร์',
              ]
            : [
                'นักวิจัยฟิสิกส์และพลังงาน',
                'วิศวกรระบบอัตโนมัติ',
                'นักพัฒนาซอฟต์แวร์',
                'นักวิชาการศูนย์วิทยาศาสตร์',
              ];
          reg.availableInstitutions = [
            'สถาบันวิจัยวิทยาศาสตร์ขั้นสูง',
            'ศูนย์เทคโนโลยีและนวัตกรรม',
          ];
        } else {
          reg.availableOccupations = gateOpen
            ? [
                'ผู้ประกอบการพาณิชย์',
                'เจ้าหน้าที่กู้ภัยและสนับสนุนเรด',
                'ครูโรงเรียนมัธยม',
                'ช่างเทคนิคอุตสาหกรรม',
                'ฮันเตอร์อิสระประจำภูมิภาค',
              ]
            : [
                'ผู้ประกอบการร้านค้าและธุรกิจ',
                'ครูโรงเรียนสามัญ',
                'พนักงานสายการผลิตและวิศวกรรม',
                'เจ้าหน้าที่ความปลอดภัยสาธารณะ',
              ];
          reg.availableInstitutions = [
            'โรงเรียนสามัญประจำเขต',
            'หอการค้าและย่านธุรกิจ',
            'ศูนย์บรรเทาสาธารณภัย',
          ];
        }
      }
    }
  }

  private static determineFamilyOriginType(
    state: GameState,
    rng: SeededRNG
  ): WorldGenesisMetadata['familyOriginType'] {
    const bg = state.character.familyBackground || '';
    const wt = state.character.wealthTier;
    if (wt === 'aristocrat' || bg.includes('ขุนนาง') || bg.includes('ตระกูลใหญ่')) {
      return 'NOBLE_ELITE_HOUSE';
    }
    if (wt === 'wealthy' || bg.includes('พ่อค้า') || bg.includes('วาณิชย์') || bg.includes('ธุรกิจ')) {
      return 'MERCHANT_HOUSE';
    }
    if (bg.includes('กำพร้า')) {
      return 'GUARDIAN_UPBRINGING';
    }
    if (wt === 'destitute' || wt === 'poor') {
      return rng.chance(0.25) ? 'SINGLE_PARENT_FAMILY' : 'HUMBLE_WORKING_FAMILY';
    }
    return 'COMPLETE_FAMILY';
  }

  /**
   * Section 9: Configures realistic Player Family Network with bidirectional links & valid parent-child age gaps
   */
  private static configurePlayerFamilyNetwork(
    state: GameState,
    familyId: string,
    originType: WorldGenesisMetadata['familyOriginType'],
    npcRng: SeededRNG,
    nameRng: SeededRNG,
    usedNames: Set<string>,
    existingIds: Set<string>
  ): void {
    const world = state.character.world;
    const isHunterPreGate = world === 'hunter' && !state.world.firstGateOpened && state.character.ageMonths < 144;
    const playerCultureId =
      state.character.namingCultureId ||
      CulturalNamingEngine.resolveDefaultNamingCulture({
        world,
        race: state.character.race,
        familyBackground: state.character.familyBackground,
      });
    const parsedPlayer = CulturalNamingEngine.parseDisplayName(state.character.name, playerCultureId);
    const familySurname = state.character.familyName || parsedPlayer.familyName;

    const parents = state.npcs.filter((n) => n.id === 'npc_parent_1' || n.id === 'npc_parent_2');
    const siblings = state.npcs.filter((n) => n.role === 'sibling');
    const siblingIds = siblings.map((s) => s.id);
    const familyGivenNames = new Set<string>();
    if (state.character.givenName || parsedPlayer.givenName) {
      familyGivenNames.add(state.character.givenName || parsedPlayer.givenName);
    }
    for (const p of parents) {
      const g = p.givenName || CulturalNamingEngine.parseDisplayName(p.name, p.namingCultureId || playerCultureId).givenName;
      if (g) familyGivenNames.add(g);
    }
    for (const s of siblings) {
      const g = s.givenName || CulturalNamingEngine.parseDisplayName(s.name, s.namingCultureId || playerCultureId).givenName;
      if (g) familyGivenNames.add(g);
    }

    for (const p of parents) {
      p.familyId = familyId;
      p.regionId = state.world.regions?.[0]?.id || 'reg_capital';
      // Ensure realistic parent age at player birth (22-38 years older than player)
      const minParentAgeMonths = state.character.ageMonths + 22 * 12;
      if (p.ageMonths < minParentAgeMonths) {
        p.ageMonths = minParentAgeMonths + npcRng.nextInt(0, 12 * 12);
      }
      p.birthWorldMonth = state.tick - p.ageMonths;
      p.role = 'parent';
      p.functionalArchetype = 'PARENT';
      p.childrenIds = Array.from(new Set([...(p.childrenIds || []), ...siblingIds]));

      // Hunter Pre-Gate Rule: Parents cannot have Hunter ranks before First Gate
      if (isHunterPreGate) {
        p.rank = 'NONE';
        p.awakened = false;
      }

      // Tailor parent career to familyOriginType
      if (originType === 'MERCHANT_HOUSE') {
        p.careerName =
          p.gender === 'male'
            ? world === 'isekai'
              ? 'นายวาณิชย์หัวหน้ากองคาราวาน'
              : 'เจ้าของกิจการพาณิชย์และโลจิสติกส์'
            : world === 'isekai'
            ? 'ผู้ดูแลบัญชีหอการค้าประจำตระกูล'
            : 'ผู้จัดการฝ่ายการเงินและธุรกิจครอบครัว';
      } else if (originType === 'NOBLE_ELITE_HOUSE') {
        p.careerName =
          p.gender === 'male'
            ? world === 'isekai'
              ? 'ขุนนางผู้พิทักษ์เขตแดนหลวง'
              : 'ผู้บริหารระดับสูงเครือข่ายอุตสาหกรรม'
            : world === 'isekai'
            ? 'สตรีชั้นสูงผู้ดูแลคฤหาสน์และหอสมุดตระกูล'
            : 'ผู้อำนวยการมูลนิธิและที่ปรึกษากฎหมาย';
      } else if (originType === 'GUARDIAN_UPBRINGING') {
        p.alive = false;
        p.stats.health = 0;
        p.deathCause = 'เสียชีวิตตั้งแต่ผู้เล่นยังเล็ก';
      }
      p.careerHistory = [p.careerName];
      RelationshipEngine.syncRelationshipTags(p);
    }

    for (const sib of siblings) {
      sib.familyId = familyId;
      sib.regionId = state.world.regions?.[0]?.id || 'reg_capital';
      sib.functionalArchetype = 'SIBLING';
      sib.parentIds = parents.map((p) => p.id);
      sib.siblingIds = siblingIds.filter((id) => id !== sib.id);
      sib.birthWorldMonth = state.tick - sib.ageMonths;
      if (sib.ageMonths < 144 || isHunterPreGate) {
        sib.rank = 'NONE';
        sib.awakened = false;
        sib.age12MilestoneEvaluated = false;
      }
      RelationshipEngine.syncRelationshipTags(sib);
    }

    // Add an Elder Relative / Grandparent / Guardian in the family network if not present
    // PHASE 9.2.1 CRITICAL FIX: Use role: 'patron' & functionalArchetype: 'GUARDIAN' so elder never hijacks 'parent' / 'father' / 'mother' slots!
    if (!existingIds.has('npc_family_elder_1')) {
      const elderGender: Gender = npcRng.chance(0.5) ? 'male' : 'female';
      const elderAgeYears = npcRng.nextInt(48, 64);
      const elderNaming = CulturalNamingEngine.generateCulturalName({
        world,
        gender: elderGender,
        rng: nameRng,
        namingCultureId: playerCultureId,
        forcedFamilyName: familySurname,
        usedDisplayNames: usedNames,
        usedGivenNamesInFamily: familyGivenNames,
      });
      const fac = state.world.factions[0]!;
      const elderCareer =
        world === 'isekai'
          ? 'ผู้อาวุโสประจำตระกูลและอดีตนักปราชญ์ท้องถิ่น'
          : 'ญาติผู้ใหญ่อดีตอาจารย์และที่ปรึกษาครอบครัว';

      const elderNpc: NPCEntity = {
        id: 'npc_family_elder_1',
        name: elderNaming.displayName,
        givenName: elderNaming.givenName,
        familyName: elderNaming.familyName,
        displayName: elderNaming.displayName,
        namingCultureId: playerCultureId,
        cultureId: playerCultureId,
        gender: elderGender,
        ageMonths: elderAgeYears * 12,
        birthWorldMonth: -(elderAgeYears * 12),
        maxLifespanMonths: npcRng.nextInt(78, 96) * 12,
        role: 'patron',
        functionalArchetype: 'GUARDIAN',
        familyId,
        regionId: state.world.regions?.[0]?.id || 'reg_capital',
        affection: npcRng.nextInt(55, 80),
        trust: npcRng.nextInt(60, 85),
        stats: {
          power: world === 'isekai' ? npcRng.nextInt(28, 48) : npcRng.nextInt(18, 32),
          int: npcRng.nextInt(58, 82),
          vit: npcRng.nextInt(42, 68),
          wealth: npcRng.nextInt(180, 520),
          fame: npcRng.nextInt(20, 48),
          health: 84,
        },
        traits: ['ญาติผู้ใหญ่ผู้เปี่ยมประสบการณ์'],
        personalityTraits: ['รักครอบครัว', 'รอบคอบ'],
        careerId: 'family_elder_advisor',
        careerName: elderCareer,
        careerHistory: [elderCareer],
        rank: isHunterPreGate ? 'NONE' : world === 'isekai' ? 'D' : 'NONE',
        factionId: fac.id,
        factionName: fac.name,
        goals: 'คอยชี้แนะลูกหลานและรักษาเกียรติยศของครอบครัว',
        shortTermGoal: 'ถ่ายทอดประสบการณ์ชีวิตให้หลานๆ',
        longTermGoal: 'เห็นตระกูลเติบโตอย่างร่มเย็น',
        memory: [
          {
            tick: 0,
            ageYears: 0,
            summary: `ร่วมอวยพรวันเกิดของ ${state.character.name} ในฐานะญาติผู้ใหญ่ของตระกูล`,
            tag: 'family_blessing',
          },
        ],
        relationshipTags: ['Family', 'Benefactor'],
        relationshipMemories: [],
        childrenIds: parents.slice(0, 1).map((p) => p.id),
        alive: true,
        location: state.world.primaryCityName,
        inParty: false,
        tier: 1,
        knownToPlayer: true,
        potentialRevealedToPlayer: true,
        race: state.character.race,
        familyBackground: state.character.familyBackground,
        rarity: 'Uncommon',
        hiddenPotential: 68,
        awakened: world === 'isekai',
        age12MilestoneEvaluated: true,
      };
      CulturalNamingEngine.applyCulturalIdentityToNpc(
        elderNpc,
        world,
        elderNaming,
        elderNpc.regionId || 'reg_capital',
        elderNpc.location,
        familyId
      );
      existingIds.add(elderNpc.id);
      state.npcs.push(elderNpc);
    }

    RelationshipEngine.syncNpcRegistry(state);
  }

  /**
   * Section 6 & 12: Ensures Tier 1 Detailed NPCs (20–30 total) cover every essential functional role in the world
   */
  private static ensureTier1RoleCoverage(
    state: GameState,
    npcRng: SeededRNG,
    nameRng: SeededRNG,
    usedNames: Set<string>,
    existingIds: Set<string>
  ): void {
    const world = state.character.world;
    const isHunterPreGate =
      world === 'hunter' && !state.world.firstGateOpened && state.character.ageMonths < 144;
    const factions = state.world.factions;
    const regions = state.world.regions || INITIAL_WORLD_REGIONS[world];
    const primaryCity = state.world.primaryCityName;

    // Assign functional archetypes to already-created Tier 1 NPCs
    for (const npc of state.npcs) {
      if (!npc.functionalArchetype) {
        if (npc.role === 'parent') npc.functionalArchetype = 'PARENT';
        else if (npc.role === 'sibling') npc.functionalArchetype = 'SIBLING';
        else if (npc.id === 'npc_friend_1') npc.functionalArchetype = 'FRIEND';
        else if (npc.isRival || npc.role === 'rival') npc.functionalArchetype = 'RIVAL';
        else if (npc.id.startsWith('npc_leader_')) {
          const fac = factions.find((f) => f.id === npc.factionId);
          npc.functionalArchetype =
            fac?.type === 'kingdom'
              ? 'CITY_LEADER'
              : fac?.type === 'guild'
              ? 'GUILD_LEADER'
              : 'POLITICAL_ACTOR';
        }
      }
      if (isHunterPreGate) {
        npc.rank = 'NONE';
        npc.awakened = false;
      }
    }

    // Dedicated Tier 1 Specialists so every role has a real, persistent person in the world
    const specialistSpecs: {
      id: string;
      role: NPCRelationshipRole;
      archetype: NPCFunctionalArchetype;
      ageRange: [number, number];
      careerIsekai: string;
      careerHunterPreGate: string;
      careerHunterPostGate: string;
      rankIsekai: RankTier;
      factionIdx: number;
      regionIdx: number;
      goalsIsekai: string;
      goalsHunter: string;
      traits: string[];
      personalities: NPCPersonalityTrait[];
      knownAtStart: boolean;
    }[] = [
      {
        id: 'npc_teacher_academy_1',
        role: 'mentor',
        archetype: 'TEACHER',
        ageRange: [30, 48],
        careerIsekai: 'อาจารย์ใหญ่สถานศึกษาขั้นพื้นฐานแห่งเอลโดรา',
        careerHunterPreGate: 'ครูประจำชั้นและอาจารย์แนะแนวโรงเรียนสามัญ',
        careerHunterPostGate: 'อาจารย์ประจำสถาบันเตรียมฮันเตอร์และวิชาการ',
        rankIsekai: 'D',
        factionIdx: 0,
        regionIdx: 0,
        goalsIsekai: 'อบรมสั่งสอนเยาวชนรุ่นใหม่ให้มีทั้งความรู้และคุณธรรม',
        goalsHunter: 'บ่มเพาะนักเรียนรุ่นใหม่ให้พร้อมรับมือโลกที่เปลี่ยนแปลง',
        traits: ['ครูผู้เชี่ยวชาญการสอน'],
        personalities: ['นักวิชาการ', 'รอบคอบ'],
        knownAtStart: true,
      },
      {
        id: 'npc_mentor_master_1',
        role: 'mentor',
        archetype: 'MENTOR',
        ageRange: [34, 54],
        careerIsekai: 'ปรมาจารย์ครูฝึกศาสตราวุธและวงจรเวท',
        careerHunterPreGate: 'ครูฝึกศิลปะการต่อสู้และสมรรถภาพกายภาพระดับสูง',
        careerHunterPostGate: 'ครูฝึกยุทธวิธีฮันเตอร์และการควบคุมมานา',
        rankIsekai: 'B',
        factionIdx: 1,
        regionIdx: 0,
        goalsIsekai: 'ค้นหาศิษย์ผู้มีพรสวรรค์เพื่อสืบทอดเคล็ดวิชาชั้นสูง',
        goalsHunter: 'ฝึกฝนนักสู้รุ่นใหม่ให้รอดชีวิตจากภัยคุกคามในอนาคต',
        traits: ['ปรมาจารย์ผู้มองเห็นพรสวรรค์'],
        personalities: ['กล้าหาญเสียสละ', 'รอบคอบ'],
        knownAtStart: true,
      },
      {
        id: 'npc_classmate_1',
        role: 'friend',
        archetype: 'CLASSMATE',
        ageRange: [0, 1],
        careerIsekai: 'เพื่อนร่วมชั้นวัยเยาว์แห่งเอลโดรา',
        careerHunterPreGate: 'เพื่อนร่วมชั้นเรียนวัยเยาว์',
        careerHunterPostGate: 'เพื่อนร่วมรุ่นสถาบันฮันเตอร์',
        rankIsekai: 'NONE',
        factionIdx: 0,
        regionIdx: 0,
        goalsIsekai: 'เรียนรู้วิชาความรู้และออกเดินทางท่องโลกกว้างไปพร้อมเพื่อนๆ',
        goalsHunter: 'เรียนจบด้วยคะแนนยอดเยี่ยมและสร้างอนาคตที่มั่นคง',
        traits: ['เพื่อนร่วมชั้นผู้ร่าเริง'],
        personalities: ['นักวิชาการ', 'รักครอบครัว'],
        knownAtStart: true,
      },
      {
        id: 'npc_classmate_2',
        role: 'friend',
        archetype: 'CLASSMATE',
        ageRange: [0, 2],
        careerIsekai: 'เยาวชนฝึกหัดประจำเขตเมืองหลวง',
        careerHunterPreGate: 'เพื่อนร่วมชั้นสายกิจกรรมและกีฬา',
        careerHunterPostGate: 'เยาวชนฝึกหัดหน่วยสนับสนุนเรด',
        rankIsekai: 'NONE',
        factionIdx: 1,
        regionIdx: 0,
        goalsIsekai: 'ฝึกฝนตนเองให้แข็งแกร่งพอจะปกป้องคนสำคัญ',
        goalsHunter: 'พัฒนาทักษะกายภาพและทำงานร่วมกับทีมแนวหน้า',
        traits: ['สหายร่วมชั้นผู้มุ่งมั่น'],
        personalities: ['กล้าหาญเสียสละ', 'ภักดีต่อองค์กร'],
        knownAtStart: true,
      },
      {
        id: 'npc_merchant_master_1',
        role: 'guildmate',
        archetype: 'MERCHANT',
        ageRange: [28, 46],
        careerIsekai: 'หัวหน้าสมาคมพ่อค้าและคาราวานซิลแวน',
        careerHunterPreGate: 'ผู้อำนวยการหอการค้าและเครือข่ายซัพพลายเชน',
        careerHunterPostGate: 'นายหน้าค้าแกนเวทและยุทธภัณฑ์ฮันเตอร์',
        rankIsekai: 'NONE',
        factionIdx: 2,
        regionIdx: 1,
        goalsIsekai: 'ขยายเส้นทางการค้าเชื่อมทุกภูมิภาคของอาณาจักร',
        goalsHunter: 'สร้างเครือข่ายการค้าและลงทุนในธุรกิจที่มีอนาคตไกล',
        traits: ['วาณิชย์สายตาเฉียบแหลม'],
        personalities: ['แสวงหาความมั่งคั่ง', 'รอบคอบ'],
        knownAtStart: true,
      },
      {
        id: 'npc_healer_chief_1',
        role: 'mentor',
        archetype: 'HEALER',
        ageRange: [29, 50],
        careerIsekai: 'หัวหน้านักบวชและผู้รักษาแห่งวิหารศักดิ์สิทธิ์',
        careerHunterPreGate: 'หัวหน้าแพทย์ศัลยกรรมและเวชศาสตร์ฟื้นฟู',
        careerHunterPostGate: 'หัวหน้าทีมแพทย์ฉุกเฉินและผู้รักษาประจำสมาคม',
        rankIsekai: 'C',
        factionIdx: 0,
        regionIdx: 0,
        goalsIsekai: 'เยียวยาผู้บาดเจ็บและวิจัยโอสถสมุนไพร редких',
        goalsHunter: 'รักษาชีวิตผู้ประสบภัยและพัฒนามาตรฐานการแพทย์ฉุกเฉิน',
        traits: ['ผู้เยียวยาจิตใจเปี่ยมเมตตา'],
        personalities: ['รักครอบครัว', 'กล้าหาญเสียสละ'],
        knownAtStart: true,
      },
      {
        id: 'npc_researcher_lead_1',
        role: 'mentor',
        archetype: 'RESEARCHER',
        ageRange: [27, 45],
        careerIsekai: 'นักวิจัยอาวุโสแห่งหอคอยศิลาดารา',
        careerHunterPreGate: 'หัวหน้านักวิจัยฟิสิกส์อนุภาคและพลังงานสะอาด',
        careerHunterPostGate: 'หัวหน้านักวิจัยคลื่นมิติและโครงสร้างเกต',
        rankIsekai: 'C',
        factionIdx: 2,
        regionIdx: 1,
        goalsIsekai: 'ไขความลับของอารยธรรมโบราณและวงจรเวทบริสุทธิ์',
        goalsHunter: 'วิเคราะห์ปรากฏการณ์คลื่นพลังงานเพื่อป้องกันภัยพิบัติระดับชาติ',
        traits: ['นักวิจัยผู้ทุ่มเท'],
        personalities: ['นักวิชาการ', 'ทะเยอทะยาน'],
        knownAtStart: true,
      },
      {
        id: 'npc_employer_patron_1',
        role: 'guildmate',
        archetype: 'EMPLOYER',
        ageRange: [33, 52],
        careerIsekai: 'นายจ้างและผู้จัดการสถานประกอบการเมืองหลวง',
        careerHunterPreGate: 'ผู้อำนวยการฝ่ายทรัพยากรบุคคลและผู้ประกอบการ',
        careerHunterPostGate: 'ผู้บริหารศูนย์ปฏิบัติการและจัดจ้างบุคลากร',
        rankIsekai: 'NONE',
        factionIdx: 0,
        regionIdx: 0,
        goalsIsekai: 'คัดเลือกคนรุ่นใหม่ที่มีความรับผิดชอบเข้าทำงาน',
        goalsHunter: 'บริหารองค์กรให้เติบโตและสนับสนุนพนักงานที่มีศักยภาพ',
        traits: ['ผู้ว่าจ้างผู้ยุติธรรม'],
        personalities: ['รอบคอบ', 'แสวงหาความมั่งคั่ง'],
        knownAtStart: true,
      },
      {
        id: 'npc_colleague_senior_1',
        role: 'friend',
        archetype: 'COLLEAGUE',
        ageRange: [18, 26],
        careerIsekai: 'รุ่นพี่สายอาชีพและผู้ช่วยดูแลงานประจำเขต',
        careerHunterPreGate: 'รุ่นพี่สายงานและที่ปรึกษาฝึกงาน',
        careerHunterPostGate: 'เจ้าหน้าที่ประสานงานภาคสนามรุ่นพี่',
        rankIsekai: 'E',
        factionIdx: 1,
        regionIdx: 0,
        goalsIsekai: 'ทำงานอย่างซื่อสัตย์และสร้างผลงานให้เป็นที่ยอมรับ',
        goalsHunter: 'ร่วมมือกับเพื่อนร่วมงานพัฒนาประสิทธิภาพของทีม',
        traits: ['รุ่นพี่ผู้พึ่งพาได้'],
        personalities: ['ภักดีต่อองค์กร', 'รักครอบครัว'],
        knownAtStart: true,
      },
      {
        id: 'npc_guild_veteran_1',
        role: 'guildmate',
        archetype: 'GUILD_MEMBER',
        ageRange: [24, 38],
        careerIsekai: 'นักผจญภัยอาวุโสประจำสมาคมนักผจญภัย',
        careerHunterPreGate: 'หัวหน้าชุดปฏิบัติการกู้ภัยและสำรวจพื้นที่เสี่ยง',
        careerHunterPostGate: 'ฮันเตอร์แนวหน้าประจำกิลด์หลัก',
        rankIsekai: 'C',
        factionIdx: 1,
        regionIdx: 0,
        goalsIsekai: 'บุกเบิกดันเจี้ยนและคอยชี้แนะนักผจญภัยหน้าใหม่',
        goalsHunter: 'รักษาความปลอดภัยของเขตเมืองและนำทีมสำรวจ',
        traits: ['นักสู้แนวหน้าผู้เจนสนาม'],
        personalities: ['กล้าหาญเสียสละ', 'ภักดีต่อองค์กร'],
        knownAtStart: true,
      },
      {
        id: 'npc_city_magistrate_1',
        role: 'mentor',
        archetype: 'CITY_LEADER',
        ageRange: [38, 56],
        careerIsekai: 'ข้าหลวงผู้ดูแลการปกครองและเศรษฐกิจเมืองหลวง',
        careerHunterPreGate: 'ผู้ว่าการเขตบริหารเศรษฐกิจและความมั่นคงเมือง',
        careerHunterPostGate: 'คณะกรรมการบริหารความมั่นคงมหานครและกิจการเกต',
        rankIsekai: 'B',
        factionIdx: 0,
        regionIdx: 0,
        goalsIsekai: 'รักษาเสถียรภาพเศรษฐกิจและความสงบเรียบร้อยของบ้านเมือง',
        goalsHunter: 'บริหารโครงสร้างพื้นฐานและความปลอดภัยของประชาชนในมหานคร',
        traits: ['นักปกครองผู้มองการณ์ไกล'],
        personalities: ['รอบคอบ', 'ภักดีต่อองค์กร'],
        knownAtStart: true,
      },
      {
        id: 'npc_main_story_envoy_1',
        role: 'mentor',
        archetype: 'MAIN_STORY_ACTOR',
        ageRange: [26, 42],
        careerIsekai: 'ทูตผู้ตรวจการณ์รอยแยกและบันทึกโบราณแห่งอาณาจักร',
        careerHunterPreGate: 'หัวหน้าคณะทำงานเฝ้าระวังปรากฏการณ์คลื่นความถี่ผิดปกติ',
        careerHunterPostGate: 'ผู้ตรวจการพิเศษศูนย์บัญชาการรับมือวิกฤตเกต',
        rankIsekai: 'A',
        factionIdx: 0,
        regionIdx: 0,
        goalsIsekai: 'สืบสวนสัญญาณวิกฤตของโลกและรวบรวมผู้มีความสามารถ',
        goalsHunter: 'ติดตามต้นตอของคลื่นมิติและเตรียมแผนรับมือวิกฤตระดับโลก',
        traits: ['ตัวละครหลักในชะตากรรมของโลก'],
        personalities: ['ทะเยอทะยาน', 'กล้าหาญเสียสละ'],
        knownAtStart: true,
      },
    ];

    for (const spec of specialistSpecs) {
      if (existingIds.has(spec.id)) continue;
      const gender: Gender = npcRng.chance(0.5) ? 'male' : 'female';
      const fac = factions[spec.factionIdx % factions.length] || factions[0]!;
      const reg = regions[spec.regionIdx % regions.length] || regions[0];
      const locationName = reg?.name || primaryCity;
      const specRace =
        world === 'isekai'
          ? npcRng.pick(['มนุษย์', 'เอลฟ์ชั้นสูง', 'คนแคระศิลา', 'เผ่าสมิง'])
          : 'มนุษย์ยุคใหม่';
      const specCultureId = CulturalNamingEngine.resolveDefaultNamingCulture({
        world,
        race: specRace,
        regionName: locationName,
        rng: nameRng,
      });
      const specNaming = CulturalNamingEngine.generateCulturalName({
        world,
        gender,
        rng: nameRng,
        namingCultureId: specCultureId,
        usedDisplayNames: usedNames,
      });
      const ageYears = npcRng.nextInt(spec.ageRange[0], spec.ageRange[1]);
      const ageMonths = ageYears * 12 + npcRng.nextInt(0, 11);

      const careerName =
        world === 'isekai'
          ? spec.careerIsekai
          : isHunterPreGate
          ? spec.careerHunterPreGate
          : spec.careerHunterPostGate;

      const rank: RankTier =
        ageMonths < 144 || isHunterPreGate
          ? 'NONE'
          : world === 'isekai'
          ? spec.rankIsekai
          : spec.rankIsekai === 'NONE'
          ? 'NONE'
          : spec.rankIsekai;

      const npc: NPCEntity = {
        id: spec.id,
        name: specNaming.displayName,
        givenName: specNaming.givenName,
        familyName: specNaming.familyName,
        displayName: specNaming.displayName,
        namingCultureId: specCultureId,
        cultureId: specCultureId,
        gender,
        ageMonths,
        birthWorldMonth: state.tick - ageMonths,
        maxLifespanMonths: npcRng.nextInt(78, 96) * 12,
        role: spec.role,
        functionalArchetype: spec.archetype,
        regionId: reg?.id || 'reg_0',
        affection: spec.archetype === 'CLASSMATE' || spec.archetype === 'TEACHER' ? npcRng.nextInt(25, 48) : npcRng.nextInt(12, 35),
        trust: npcRng.nextInt(20, 45),
        stats: {
          power: ageYears < 12 ? npcRng.nextInt(10, 20) : isHunterPreGate ? npcRng.nextInt(25, 52) : npcRng.nextInt(42, 86),
          int: ageYears < 12 ? npcRng.nextInt(20, 38) : npcRng.nextInt(55, 88),
          vit: ageYears < 12 ? npcRng.nextInt(18, 34) : npcRng.nextInt(45, 78),
          wealth: ageYears < 12 ? 30 : npcRng.nextInt(220, 950),
          fame: ageYears < 12 ? 4 : npcRng.nextInt(25, 70),
          health: 95,
        },
        traits: spec.traits,
        personalityTraits: spec.personalities,
        careerId: `career_${spec.archetype.toLowerCase()}`,
        careerName,
        careerHistory: [careerName],
        rank,
        factionId: fac.id,
        factionName: fac.name,
        goals: world === 'isekai' ? spec.goalsIsekai : spec.goalsHunter,
        shortTermGoal: `ปฏิบัติหน้าที่ ${careerName}`,
        longTermGoal: world === 'isekai' ? spec.goalsIsekai : spec.goalsHunter,
        memory: [],
        relationshipTags:
          spec.role === 'mentor' ? ['Mentor'] : spec.role === 'friend' ? ['Friend'] : [],
        relationshipMemories: [],
        alive: true,
        location: locationName,
        inParty: false,
        tier: 1,
        knownToPlayer: spec.knownAtStart,
        potentialRevealedToPlayer: false,
        race: specRace,
        familyBackground: ageYears < 12 ? 'ครอบครัวชาวเมืองหลวง' : 'ผู้เชี่ยวชาญที่มีชื่อเสียงในสังคม',
        rarity: 'Rare',
        hiddenPotential: npcRng.nextInt(68, 92),
        awakened: ageMonths >= 144 && world === 'isekai' && rank !== 'NONE',
        age12MilestoneEvaluated: ageMonths >= 144,
      };
      CulturalNamingEngine.applyCulturalIdentityToNpc(
        npc,
        world,
        specNaming,
        npc.regionId || 'reg_0',
        locationName,
        `fam_${npc.id}`
      );

      if (!fac.memberNpcIds) fac.memberNpcIds = [];
      if (!fac.memberNpcIds.includes(npc.id)) fac.memberNpcIds.push(npc.id);
      existingIds.add(npc.id);
      state.npcs.push(npc);
    }
  }

  /**
   * Section 6: Ensures Tier 2 Standard NPC population reaches 62–70 NPCs distributed across regions with region-matched occupations
   */
  private static ensureTier2RegionalPopulation(
    state: GameState,
    npcRng: SeededRNG,
    nameRng: SeededRNG,
    usedNames: Set<string>,
    existingIds: Set<string>
  ): void {
    const world = state.character.world;
    const isHunterPreGate =
      world === 'hunter' && !state.world.firstGateOpened && state.character.ageMonths < 144;
    const regions = state.world.regions || INITIAL_WORLD_REGIONS[world];
    const factions = state.world.factions;

    const archetypeCycle: NPCFunctionalArchetype[] = [
      'MERCHANT',
      'COLLEAGUE',
      'CLASSMATE',
      'GUILD_MEMBER',
      'HEALER',
      'RESEARCHER',
      'TEACHER',
      'EMPLOYER',
      'CITIZEN',
    ];

    // Update existing Tier 2 NPCs to have region-specific occupations & strict pre-Gate rules
    const existingTier2 = state.npcs.filter((n) => n.tier === 2);
    for (let i = 0; i < existingTier2.length; i++) {
      const npc = existingTier2[i]!;
      const reg = regions[i % regions.length] || regions[0]!;
      npc.regionId = reg.id;
      npc.location = reg.name;
      npc.functionalArchetype = npc.functionalArchetype || archetypeCycle[i % archetypeCycle.length];
      if (isHunterPreGate) {
        npc.rank = 'NONE';
        npc.awakened = false;
      }
      const ageYears = Math.floor(npc.ageMonths / 12);
      if (ageYears >= 15 && reg.availableOccupations && reg.availableOccupations.length > 0) {
        npc.careerName = reg.availableOccupations[i % reg.availableOccupations.length]!;
        npc.careerHistory = [npc.careerName];
      }
    }

    const targetTier2Count = 64;
    let currentTier2Count = existingTier2.length;
    let seq = existingTier2.length + 1;

    while (currentTier2Count < targetTier2Count) {
      const npcId = `npc_bg_${seq}`;
      seq += 1;
      if (existingIds.has(npcId)) continue;

      const reg = regions[currentTier2Count % regions.length] || regions[0]!;
      const fac =
        factions.find((f) => f.id === reg.controllingFactionId) ||
        factions[currentTier2Count % factions.length] ||
        factions[0]!;
      const gender: Gender = currentTier2Count % 2 === 0 ? 'male' : 'female';
      const bgRace =
        world === 'isekai'
          ? npcRng.pick(['มนุษย์', 'เอลฟ์', 'คนแคระ', 'เผ่าสมิง'])
          : 'มนุษย์ยุคใหม่';
      const bgCultureId = CulturalNamingEngine.resolveDefaultNamingCulture({
        world,
        race: bgRace,
        regionName: reg.name,
        rng: nameRng,
      });
      const bgNaming = CulturalNamingEngine.generateCulturalName({
        world,
        gender,
        rng: nameRng,
        namingCultureId: bgCultureId,
        usedDisplayNames: usedNames,
      });
      const ageYears = npcRng.nextInt(4, 52);
      const ageMonths = ageYears * 12 + npcRng.nextInt(0, 11);
      const isAdult = ageYears >= 15;
      const archetype = isAdult
        ? archetypeCycle[currentTier2Count % archetypeCycle.length]!
        : 'CLASSMATE';

      const regionOccupations = reg.availableOccupations || ['พลเมืองผู้ประกอบอาชีพสุจริต'];
      const careerName = isAdult
        ? regionOccupations[currentTier2Count % regionOccupations.length]!
        : ageYears >= 7
        ? 'นักเรียนประจำเขต'
        : 'เยาวชนในชุมชน';

      const rank: RankTier =
        !isAdult || ageMonths < 144 || isHunterPreGate
          ? 'NONE'
          : world === 'isekai' &&
            (careerName.includes('อัศวิน') ||
              careerName.includes('จอมเวท') ||
              careerName.includes('นักผจญภัย') ||
              careerName.includes('นักลาดตระเวน'))
          ? npcRng.pick(['F', 'E', 'D', 'C'])
          : 'NONE';

      const roleMap: Partial<Record<NPCFunctionalArchetype, NPCRelationshipRole>> = {
        TEACHER: 'mentor',
        MENTOR: 'mentor',
        HEALER: 'mentor',
        RESEARCHER: 'mentor',
        CLASSMATE: 'friend',
        COLLEAGUE: 'friend',
      };

      const bgNpc: NPCEntity = {
        id: npcId,
        name: bgNaming.displayName,
        givenName: bgNaming.givenName,
        familyName: bgNaming.familyName,
        displayName: bgNaming.displayName,
        namingCultureId: bgCultureId,
        cultureId: bgCultureId,
        gender,
        ageMonths,
        birthWorldMonth: state.tick - ageMonths,
        maxLifespanMonths: npcRng.nextInt(74, 95) * 12,
        role: roleMap[archetype] || 'guildmate',
        functionalArchetype: archetype,
        regionId: reg.id,
        affection: 0,
        trust: 5,
        stats: {
          power: isAdult ? npcRng.nextInt(18, 48) : npcRng.nextInt(8, 16),
          int: isAdult ? npcRng.nextInt(28, 72) : npcRng.nextInt(14, 34),
          vit: isAdult ? npcRng.nextInt(25, 68) : npcRng.nextInt(14, 30),
          wealth: isAdult ? npcRng.nextInt(60, 420) : 20,
          fame: isAdult ? npcRng.nextInt(3, 25) : 0,
          health: 95,
        },
        traits: [npcRng.pick(PERSONALITY_TRAITS_POOL)],
        personalityTraits: [npcRng.pick(PERSONALITY_TRAITS_POOL)],
        careerId: isAdult ? 'regional_occupation' : 'career_child',
        careerName,
        careerHistory: [careerName],
        rank,
        factionId: fac.id,
        factionName: fac.name,
        goals: isAdult ? `สร้างความก้าวหน้าในอาชีพ ${careerName} ณ ${reg.name}` : 'ศึกษาเล่าเรียนและเติบโตในชุมชน',
        shortTermGoal: isAdult ? `ปฏิบัติงาน ${careerName}` : 'เรียนรู้ทักษะพื้นฐาน',
        longTermGoal: 'สร้างฐานะและครอบครัวที่มั่นคง',
        memory: [],
        relationshipTags: [],
        relationshipMemories: [],
        alive: true,
        location: reg.name,
        inParty: false,
        tier: 2,
        knownToPlayer: currentTier2Count < 8,
        potentialRevealedToPlayer: false,
        race: bgRace,
        familyBackground: `ชาวเมือง ${reg.name}`,
        rarity: npcRng.pick(['Common', 'Uncommon', 'Rare']),
        hiddenPotential: npcRng.nextInt(48, 84),
        awakened: ageMonths >= 144 && world === 'isekai' && rank !== 'NONE',
        age12MilestoneEvaluated: ageMonths >= 144,
      };
      CulturalNamingEngine.applyCulturalIdentityToNpc(
        bgNpc,
        world,
        bgNaming,
        reg.id,
        reg.name,
        `fam_${bgNpc.id}`
      );

      if (!fac.memberNpcIds) fac.memberNpcIds = [];
      fac.memberNpcIds.push(bgNpc.id);
      existingIds.add(bgNpc.id);
      state.npcs.push(bgNpc);
      currentTier2Count += 1;
    }
  }

  /**
   * Section 7 & 10: Builds Constrained Pre-Birth Life Histories for all NPCs older than the player
   * Never claims an NPC was a Hunter before First Gate or gives a 25-year-old 40 years of experience.
   */
  private static populateNpcInitialHistoriesAndFields(
    state: GameState,
    historyRng: SeededRNG
  ): void {
    const world = state.character.world;
    const isHunterPreGate =
      world === 'hunter' && !state.world.firstGateOpened && state.character.ageMonths < 144;

    for (const npc of state.npcs) {
      const ageYears = Math.floor(npc.ageMonths / 12);
      npc.birthWorldMonth = state.tick - npc.ageMonths;
      if (!npc.familyId) {
        npc.familyId = `fam_${npc.id}`;
      }
      // Phase 10.1.1: Ensure every NPC has full cultural identity fields populated
      if (!npc.namingCultureId || !npc.givenName || !npc.familyName || !npc.characterId) {
        const inferredCulture =
          npc.namingCultureId ||
          CulturalNamingEngine.inferCultureFromExistingName(npc.name, world) ||
          CulturalNamingEngine.resolveDefaultNamingCulture({
            world,
            race: npc.race,
            regionName: npc.location,
            familyBackground: npc.familyBackground,
          });
        const parsed = CulturalNamingEngine.parseDisplayName(npc.name, inferredCulture);
        CulturalNamingEngine.applyCulturalIdentityToNpc(
          npc,
          world,
          {
            givenName: npc.givenName || parsed.givenName,
            familyName: npc.familyName || parsed.familyName,
            displayName: npc.name,
            namingCultureId: inferredCulture,
            cultureId: npc.cultureId || inferredCulture,
            nationalityId: npc.nationalityId || inferredCulture,
          },
          npc.birthRegionId || npc.regionId || 'reg_capital',
          npc.location || state.world.primaryCityName,
          npc.familyId
        );
      }
      // Phase 10.1.1: Pre-Age-12 rule for all NPCs
      if (npc.ageMonths < 144) {
        npc.awakened = false;
        npc.rank = 'NONE';
        npc.age12MilestoneEvaluated = false;
      } else if (typeof npc.age12MilestoneEvaluated !== 'boolean') {
        npc.age12MilestoneEvaluated = !isHunterPreGate;
      }
      if (!Array.isArray(npc.parentIds)) npc.parentIds = [];
      if (!Array.isArray(npc.siblingIds)) npc.siblingIds = [];
      if (!Array.isArray(npc.childrenIds)) npc.childrenIds = [];
      if (!Array.isArray(npc.knownFacts)) {
        npc.knownFacts = [`พำนักอยู่ที่ ${npc.location}`, `ประกอบอาชีพ ${npc.careerName}`];
      }
      if (typeof npc.mana !== 'number') {
        npc.mana =
          npc.awakened || (world === 'isekai' && npc.rank !== 'NONE')
            ? Math.min(100, Math.round(npc.stats.power * 0.65 + npc.stats.int * 0.25))
            : Math.min(25, Math.round(npc.stats.int * 0.2));
      }
      npc.powerStatusCode =
        isHunterPreGate || npc.ageMonths < 144
          ? 'UNAWAKENED'
          : npc.awakened
          ? world === 'isekai'
            ? 'POWER_AVAILABLE'
            : 'AWAKENED'
          : 'UNAWAKENED';

      // Build Constrained Pre-Birth History once and persist it
      if (!npc.lifeHistory || npc.lifeHistory.length <= 1) {
        const hist: string[] = [];
        hist.push(`[อายุ 0 ปี] ถือกำเนิดใน${npc.familyBackground || `ครอบครัวชาว ${npc.location}`}`);
        if (ageYears >= 7) {
          hist.push(
            `[อายุ 7 ปี] เริ่มต้นศึกษาเล่าเรียนขั้นพื้นฐานในเขต ${npc.location}`
          );
        }
        if (ageYears >= 15) {
          const entryCareer =
            world === 'isekai'
              ? 'ผู้ฝึกหัดสายอาชีพประจำเมือง'
              : 'ผู้ฝึกงานและศึกษาระดับวิชาชีพ';
          hist.push(`[อายุ 15 ปี] เริ่มต้นฝึกฝนและทำงานในฐานะ${entryCareer}`);
          if (!npc.careerHistory || npc.careerHistory.length === 0) {
            npc.careerHistory = [entryCareer, npc.careerName];
          }
        }
        if (ageYears >= 22) {
          const workYears = Math.max(1, ageYears - 18);
          hist.push(
            `[อายุ ${Math.min(ageYears, 22)} ปี] ก้าวขึ้นประกอบอาชีพ "${npc.careerName}" (สั่งสมประสบการณ์ทำงาน ${workYears} ปี)`
          );
        }
        if (ageYears >= 28 && npc.spouseName) {
          hist.push(`[อายุ ${Math.min(ageYears - 1, 26)} ปี] สมรสและสร้างครอบครัวร่วมกับ ${npc.spouseName}`);
        }
        if (ageYears >= 35) {
          hist.push(
            `[อายุ ${ageYears} ปี] เป็นบุคลากรอาวุโสที่เป็นที่นับถือใน ${npc.location} (สังกัด ${npc.factionName})`
          );
        }
        npc.lifeHistory = hist.reverse();
      }
      // Keep unused parameter referenced cleanly
      if (historyRng.nextInt(0, 1) < 0) {
        npc.knownFacts.push('');
      }
    }
  }

  /**
   * Section 11: Builds NPC-to-NPC Social Network (Family, Friends, Colleagues, Classmates, Mentors, Rivals, Business Partners, Guildmates)
   */
  private static generateNpcSocialNetwork(state: GameState, socialRng: SeededRNG): number {
    let linksCount = 0;
    const npcs = state.npcs;

    for (const npc of npcs) {
      npc.socialLinks = [];
    }

    const addLink = (
      a: NPCEntity,
      b: NPCEntity,
      relationType: NPCSocialRelationType,
      strengthAtoB: number,
      strengthBtoA: number,
      originNote: string
    ) => {
      if (a.id === b.id) return;
      if (!a.socialLinks) a.socialLinks = [];
      if (!b.socialLinks) b.socialLinks = [];
      if (!a.socialLinks.some((l) => l.targetNpcId === b.id)) {
        a.socialLinks.push({
          targetNpcId: b.id,
          targetNpcName: b.name,
          relationType,
          relationLabelThai: SOCIAL_RELATION_LABELS_THAI[relationType],
          strength: strengthAtoB,
          originNote,
        });
        linksCount += 1;
      }
      if (!b.socialLinks.some((l) => l.targetNpcId === a.id)) {
        b.socialLinks.push({
          targetNpcId: a.id,
          targetNpcName: a.name,
          relationType,
          relationLabelThai: SOCIAL_RELATION_LABELS_THAI[relationType],
          strength: strengthBtoA,
          originNote,
        });
        linksCount += 1;
      }
    };

    // 1. Family links
    const parents = npcs.filter((n) => n.role === 'parent');
    const siblings = npcs.filter((n) => n.role === 'sibling');
    if (parents.length >= 2) {
      addLink(parents[0]!, parents[1]!, 'family', 88, 90, 'คู่สมรสและผู้ร่วมสร้างครอบครัว');
    }
    for (const p of parents) {
      for (const s of siblings) {
        addLink(p, s, 'family', 85, 82, 'สายสัมพันธ์บิดามารดาและบุตร');
      }
    }

    // 2. Classmates & Childhood Peers (Youth NPCs age < 15)
    const youthPeers = npcs.filter((n) => Math.floor(n.ageMonths / 12) <= 14);
    for (let i = 0; i < youthPeers.length; i++) {
      const a = youthPeers[i]!;
      const b = youthPeers[(i + 1) % youthPeers.length];
      if (b && a.id !== b.id) {
        const isRivalPair = a.isRival || b.isRival;
        addLink(
          a,
          b,
          isRivalPair ? 'rival' : 'classmate',
          isRivalPair ? socialRng.nextInt(15, 45) : socialRng.nextInt(45, 75),
          isRivalPair ? socialRng.nextInt(10, 40) : socialRng.nextInt(45, 75),
          `เติบโตและศึกษาในรุ่นเดียวกัน ณ ${a.location}`
        );
      }
    }

    // 3. Mentor-Student & Teacher links
    const teachersAndMentors = npcs.filter(
      (n) => n.functionalArchetype === 'TEACHER' || n.functionalArchetype === 'MENTOR'
    );
    for (let i = 0; i < teachersAndMentors.length; i++) {
      const mentor = teachersAndMentors[i]!;
      const student = youthPeers[i % Math.max(1, youthPeers.length)];
      if (student) {
        addLink(
          mentor,
          student,
          'mentor_student',
          65,
          72,
          `${mentor.name} เคยชี้แนะพื้นฐานวิชาแก่ ${student.name}`
        );
      }
    }

    // 4. Merchant Business Partners & Employer-Colleague networks
    const merchants = npcs.filter(
      (n) =>
        n.functionalArchetype === 'MERCHANT' ||
        n.functionalArchetype === 'EMPLOYER' ||
        n.careerName.includes('พ่อค้า') ||
        n.careerName.includes('วาณิชย์') ||
        n.careerName.includes('ธุรกิจ')
    );
    for (let i = 0; i < merchants.length - 1; i++) {
      addLink(
        merchants[i]!,
        merchants[i + 1]!,
        'business_partner',
        socialRng.nextInt(50, 78),
        socialRng.nextInt(48, 76),
        `คู่ค้าและพันธมิตรแลกเปลี่ยนสินค้าระหว่าง ${merchants[i]!.location} และ ${merchants[i + 1]!.location}`
      );
    }

    // 5. Same-Faction Colleagues & Guildmates
    for (const fac of state.world.factions) {
      const members = npcs.filter((n) => n.factionId === fac.id && Math.floor(n.ageMonths / 12) >= 15);
      for (let i = 0; i < Math.min(members.length - 1, 10); i++) {
        const a = members[i]!;
        const b = members[i + 1]!;
        const relType: NPCSocialRelationType =
          fac.type === 'guild' ? 'guildmate' : 'colleague';
        addLink(
          a,
          b,
          relType,
          socialRng.nextInt(40, 72),
          socialRng.nextInt(38, 70),
          `ปฏิบัติงานร่วมกันในสังกัด ${fac.name}`
        );
      }
    }

    return linksCount;
  }

  /**
   * Sections 3, 9, 43: Validates the entire world state at Genesis or Load and repairs any inconsistency
   */
  public static validateAndRepairWorldState(
    state: GameState,
    nameRng?: SeededRNG,
    usedNamesInput?: Set<string>
  ): {
    valid: boolean;
    notes: string[];
    repairedCount: number;
  } {
    const notes: string[] = [];
    let repairedCount = 0;
    const world = state.character.world;
    const rng = nameRng || this.createStreamRng(state.seed || 1, 'repair_names');
    const usedNames = new Set<string>();
    if (state.character?.name) {
      usedNames.add(state.character.name.trim());
    }
    const seenIds = new Set<string>();
    const isHunterPreGate =
      world === 'hunter' && !state.world.firstGateOpened && state.character.ageMonths < 144;
    const validRegionNames = new Set(
      (state.world.regions || []).map((r) => r.name).concat([state.world.primaryCityName])
    );
    const validFactionIds = new Set(state.world.factions.map((f) => f.id));
    if (!state.oldNameMapping) {
      state.oldNameMapping = {};
    }

    for (let i = 0; i < state.npcs.length; i++) {
      const npc = state.npcs[i]!;

      // 0. Ensure object reference isolation (never share nested arrays/stats across NPCs)
      npc.stats = { ...npc.stats };
      npc.traits = [...(npc.traits || [])];
      npc.personalityTraits = [...(npc.personalityTraits || [])];
      npc.memory = [...(npc.memory || [])];
      npc.relationshipTags = [...(npc.relationshipTags || [])];
      npc.relationshipMemories = [...(npc.relationshipMemories || [])];

      // 1. Unique Stable ID check
      if (!npc.id || seenIds.has(npc.id)) {
        npc.id = RelationshipEngine.allocateNextNpcId(state, 'npc_repaired');
        repairedCount += 1;
      }
      seenIds.add(npc.id);

      // 1b. Fix npc_family_elder_1 role if it was 'parent' in older saves
      if (npc.id === 'npc_family_elder_1' && npc.role === 'parent') {
        npc.role = 'patron';
        npc.functionalArchetype = 'GUARDIAN';
        repairedCount += 1;
      }

      // 2. Non-empty Unique Thai Name without CJK, Placeholder, or Duplicate
      const previousName = (npc.name || '').trim();
      const sanitizedName = this.sanitizeCjkText(previousName).trim();
      if (!sanitizedName || UNRESOLVED_PLACEHOLDER_REGEX.test(sanitizedName) || usedNames.has(sanitizedName)) {
        const gen = generateDeterministicNpcThaiName({
          world,
          gender: npc.gender || 'male',
          worldSeed: state.seed || 1,
          npcId: npc.id,
          sequenceIndex: i + 1,
          usedFullNames: usedNames,
        });
        npc.name = gen.fullName;
        if (previousName && previousName !== npc.name) {
          state.oldNameMapping[npc.id] = { oldName: previousName, newName: npc.name };
        }
        repairedCount += 1;
      } else {
        npc.name = sanitizedName;
        usedNames.add(npc.name);
      }

      // 2b. Clean any polluted relationship tags (e.g. Friend/Partner on Parents/Elders/Siblings)
      RelationshipEngine.syncRelationshipTags(npc);

      // 3. Valid Location & Faction reference
      if (!npc.location || !validRegionNames.has(npc.location)) {
        npc.location = state.world.primaryCityName;
        repairedCount += 1;
      }
      if (!npc.factionId || !validFactionIds.has(npc.factionId)) {
        const defaultFac = state.world.factions[0]!;
        npc.factionId = defaultFac.id;
        npc.factionName = defaultFac.name;
        repairedCount += 1;
      }

      // 4. Cycle-free Family Tree check (NPC cannot be parent or child of itself)
      if (npc.parentIds?.includes(npc.id)) {
        npc.parentIds = npc.parentIds.filter((id) => id !== npc.id);
        repairedCount += 1;
      }
      if (npc.childrenIds?.includes(npc.id)) {
        npc.childrenIds = npc.childrenIds.filter((id) => id !== npc.id);
        repairedCount += 1;
      }
      // Prevent 2-node parent-child cycle (A is parent of B AND B is parent of A)
      if (npc.parentIds && npc.childrenIds) {
        const overlap = npc.parentIds.filter((id) => npc.childrenIds!.includes(id));
        if (overlap.length > 0) {
          npc.childrenIds = npc.childrenIds.filter((id) => !overlap.includes(id));
          repairedCount += 1;
        }
      }

      // 5. Hunter Pre-Gate & Pre-Age-12 Rule check
      if ((isHunterPreGate || npc.ageMonths < 144) && (npc.rank !== 'NONE' || npc.awakened)) {
        npc.rank = 'NONE';
        npc.awakened = false;
        npc.powerStatusCode = 'UNAWAKENED';
        repairedCount += 1;
      }
      if (npc.ageMonths < 144) {
        npc.age12MilestoneEvaluated = false;
      }
    }

    // 5b. Phase 10.1.1 One-time Cultural Name Repair & Validation
    const culturalRepair = CulturalNamingEngine.repairExistingSaveNamesOnce(state);
    repairedCount += culturalRepair.repairedCount;

    // 6. Synchronize spouse names on parents if either was renamed
    const p1 = state.npcs.find((n) => n.id === 'npc_parent_1');
    const p2 = state.npcs.find((n) => n.id === 'npc_parent_2');
    if (p1 && p2) {
      p1.spouseName = p2.name;
      p2.spouseName = p1.name;
    }

    // 7. Synchronize Authoritative NPC Registry and Family Links
    RelationshipEngine.syncNpcRegistry(state);
    if (!state.nextNpcSequence || state.nextNpcSequence < state.npcs.length + 10) {
      state.nextNpcSequence = state.npcs.length + 25;
    }
    if (usedNamesInput) {
      for (const n of usedNames) usedNamesInput.add(n);
    }
    if (rng.nextInt(0, 1) < 0) notes.push('');

    notes.push(`Total NPCs validated: ${state.npcs.length}`);
    notes.push(`Repaired items: ${repairedCount}`);
    return {
      valid: state.npcs.length >= 80 && seenIds.size === state.npcs.length,
      notes,
      repairedCount,
    };
  }

  // ============================================================================
  // SECTION 13 & 14: ACTOR BINDING ENGINE & CONTEXTUAL NPC SPAWN
  // ============================================================================

  /**
   * Inspects an event definition to determine what NPC slots/roles it references or requires.
   */
  private static readonly eventActorRequirementsCache = new WeakMap<
    GameEventDefinition,
    {
      requiresNpc: boolean;
      explicitNpcId?: string;
      explicitRole?: NPCRelationshipRole;
      referencedSlots: (
        | 'npc'
        | 'father'
        | 'mother'
        | 'parent'
        | 'guardian'
        | 'sibling'
        | 'spouse'
        | 'child'
        | 'friend'
        | 'classmate'
        | 'rival'
        | 'teacher'
        | 'mentor'
        | 'guildmate'
        | 'patron'
        | 'colleague'
        | 'employer'
        | 'healer'
        | 'researcher'
        | 'merchant'
        | 'leader'
      )[];
      strictFamilyOrPartnerSlot?: 'spouse' | 'child' | 'parent' | 'father' | 'mother' | 'sibling';
    }
  >();

  public static getEventActorRequirements(ev: GameEventDefinition): {
    requiresNpc: boolean;
    explicitNpcId?: string;
    explicitRole?: NPCRelationshipRole;
    referencedSlots: (
      | 'npc'
      | 'father'
      | 'mother'
      | 'parent'
      | 'guardian'
      | 'sibling'
      | 'spouse'
      | 'child'
      | 'friend'
      | 'classmate'
      | 'rival'
      | 'teacher'
      | 'mentor'
      | 'guildmate'
      | 'patron'
      | 'colleague'
      | 'employer'
      | 'healer'
      | 'researcher'
      | 'merchant'
      | 'leader'
    )[];
    strictFamilyOrPartnerSlot?: 'spouse' | 'child' | 'parent' | 'father' | 'mother' | 'sibling';
  } {
    const cached = this.eventActorRequirementsCache.get(ev);
    if (cached) return cached;

    const req = ev.requirements || {};
    const allTexts = [
      ev.title,
      ev.descriptionTemplate,
      (ev as unknown as { description?: string }).description || '',
      ...(ev.descriptionVariants?.map((v) => v.text) || []),
      ...ev.choices.map(
        (c) =>
          `${c.text} ${c.shortTermPreview || ''} ${c.longTermPreview || ''} ${c.successOutcome?.narrativeText || ''} ${
            c.failureOutcome?.narrativeText || ''
          }`
      ),
    ].join(' ');

    const slots: (
      | 'npc'
      | 'father'
      | 'mother'
      | 'parent'
      | 'guardian'
      | 'sibling'
      | 'spouse'
      | 'child'
      | 'friend'
      | 'classmate'
      | 'rival'
      | 'teacher'
      | 'mentor'
      | 'guildmate'
      | 'patron'
      | 'colleague'
      | 'employer'
      | 'healer'
      | 'researcher'
      | 'merchant'
      | 'leader'
    )[] = [];

    const addSlot = (s: (typeof slots)[number]) => {
      if (!slots.includes(s)) slots.push(s);
    };

    if (/\{fatherName\}|\{father\.name\}/i.test(allTexts)) {
      addSlot('father');
    }
    if (/\{motherName\}|\{mother\.name\}/i.test(allTexts)) {
      addSlot('mother');
    }
    if (/\{guardianName\}|\{guardian\.name\}/i.test(allTexts)) {
      addSlot('guardian');
    }
    if (/\{spouseName\}|\{spouse\.name\}/i.test(allTexts) || req.requiresAliveNpcRole === 'spouse') {
      addSlot('spouse');
    }
    if (/\{childName\}|\{child\.name\}/i.test(allTexts) || req.requiresAliveNpcRole === 'child') {
      addSlot('child');
    }
    if (/\{parentName\}|\{parent\.name\}/i.test(allTexts) || req.requiresAliveNpcRole === 'parent') {
      addSlot('parent');
    }
    if (/\{siblingName\}|\{sibling\.name\}/i.test(allTexts) || req.requiresAliveNpcRole === 'sibling') {
      addSlot('sibling');
    }
    if (/\{mentorName\}|\{mentor\.name\}/i.test(allTexts) || req.requiresAliveNpcRole === 'mentor') {
      addSlot('mentor');
    }
    if (/\{rivalName\}|\{rival\.name\}/i.test(allTexts) || req.requiresAliveNpcRole === 'rival') {
      addSlot('rival');
    }
    if (/\{friendName\}|\{friend\.name\}/i.test(allTexts) || req.requiresAliveNpcRole === 'friend') {
      addSlot('friend');
    }
    if (/\{classmateName\}|\{classmate\.name\}/i.test(allTexts)) {
      addSlot('classmate');
    }
    if (/\{teacherName\}|\{teacher\.name\}/i.test(allTexts)) {
      addSlot('teacher');
    }
    if (/\{merchantName\}|\{merchant\.name\}/i.test(allTexts)) {
      addSlot('merchant');
    }
    if (/\{employerName\}|\{employer\.name\}/i.test(allTexts)) {
      addSlot('employer');
    }
    if (/\{patronName\}|\{patron\.name\}/i.test(allTexts) || req.requiresAliveNpcRole === 'patron') {
      addSlot('patron');
    }
    if (/\{colleagueName\}|\{colleague\.name\}/i.test(allTexts)) {
      addSlot('colleague');
    }
    if (/\{guildmateName\}|\{guildmate\.name\}/i.test(allTexts) || req.requiresAliveNpcRole === 'guildmate') {
      addSlot('guildmate');
    }
    if (/\{healerName\}|\{healer\.name\}/i.test(allTexts)) {
      addSlot('healer');
    }
    if (/\{researcherName\}|\{researcher\.name\}/i.test(allTexts)) {
      addSlot('researcher');
    }
    if (/\{leaderName\}|\{leader\.name\}/i.test(allTexts)) {
      addSlot('leader');
    }
    if (
      /\{npcName\}|\{npc\.name\}|<NPC Name>|<NPC>/i.test(allTexts) ||
      req.requiresAliveNpcId ||
      req.requiresAliveNpcRole === 'lover' ||
      ev.category === 'relationship' ||
      ev.choices.some((c) => Boolean(c.successOutcome?.npcEffects))
    ) {
      addSlot('npc');
    }

    let strictFamilyOrPartnerSlot:
      | 'spouse'
      | 'child'
      | 'parent'
      | 'father'
      | 'mother'
      | 'sibling'
      | undefined;
    if (
      slots.includes('spouse') ||
      ev.id.startsWith('p6_fam_03') ||
      ev.id.startsWith('p6_fam_06')
    ) {
      strictFamilyOrPartnerSlot = 'spouse';
    } else if (
      slots.includes('child') ||
      ev.id === 'com_child_talent_discovery' ||
      ev.id.startsWith('p6_fam_04') ||
      ev.id.startsWith('p6_fam_05') ||
      ev.id.startsWith('p6_fam_09')
    ) {
      strictFamilyOrPartnerSlot = 'child';
    } else if (slots.includes('father')) {
      strictFamilyOrPartnerSlot = 'father';
    } else if (slots.includes('mother')) {
      strictFamilyOrPartnerSlot = 'mother';
    } else if (slots.includes('parent') || ev.id === 'com_parent_illness') {
      strictFamilyOrPartnerSlot = 'parent';
    } else if (slots.includes('sibling') || ev.id === 'com_sibling_dispute') {
      strictFamilyOrPartnerSlot = 'sibling';
    }

    const requiresNpc =
      Boolean(req.requiresAliveNpcId) ||
      Boolean(req.requiresAliveNpcRole) ||
      Boolean(strictFamilyOrPartnerSlot) ||
      slots.length > 0;

    const result = {
      requiresNpc,
      explicitNpcId: req.requiresAliveNpcId,
      explicitRole: req.requiresAliveNpcRole,
      referencedSlots: slots,
      strictFamilyOrPartnerSlot,
    };
    this.eventActorRequirementsCache.set(ev, result);
    return result;
  }

  /**
   * Section 12 & 14: Checks if the world currently has living, distinct, eligible NPCs for all required actor slots of an event.
   * Never forces the player to have a spouse or child just to satisfy an event, and never allows two distinct slots to bind to the same NPC!
   */
  public static canBindRequiredActors(
    state: GameState,
    ev: GameEventDefinition
  ): { valid: boolean; reason?: string; reasonCode?: EventRejectionReasonCode } {
    const reqInfo = this.getEventActorRequirements(ev);
    if (!reqInfo.requiresNpc) {
      return { valid: true };
    }

    const aliveNpcs = state.npcs.filter((n) => n.alive);
    if (aliveNpcs.length === 0) {
      return { valid: false, reasonCode: 'NPC_NOT_FOUND', reason: 'ไม่มี NPC ที่มีชีวิตอยู่ในโลก' };
    }

    if (reqInfo.explicitNpcId) {
      const exact = aliveNpcs.find((n) => n.id === reqInfo.explicitNpcId);
      if (!exact) {
        return {
          valid: false,
          reasonCode: 'NPC_NOT_FOUND',
          reason: `NPC รหัส ${reqInfo.explicitNpcId} ไม่มีชีวิตอยู่หรือไม่พบในระบบ`,
        };
      }
    }

    if (reqInfo.strictFamilyOrPartnerSlot === 'spouse') {
      const hasSpouse = aliveNpcs.some((n) => n.role === 'spouse' || n.role === 'lover');
      if (!hasSpouse) {
        return {
          valid: false,
          reasonCode: 'ACTOR_ROLE_MISMATCH',
          reason: 'ผู้เล่นยังไม่มีคู่ครองหรือคนรักที่มีชีวิตอยู่',
        };
      }
    }

    if (reqInfo.strictFamilyOrPartnerSlot === 'child') {
      const hasChild = aliveNpcs.some(
        (n) => n.role === 'child' || state.childrenIds?.includes(n.id)
      );
      if (!hasChild) {
        return {
          valid: false,
          reasonCode: 'ACTOR_ROLE_MISMATCH',
          reason: 'ผู้เล่นยังไม่มีบุตรที่มีชีวิตอยู่',
        };
      }
    }

    if (reqInfo.strictFamilyOrPartnerSlot === 'father') {
      const fatherNpc = this.findBestNpcForRoleOrSlot(state, 'father', ev);
      if (!fatherNpc) {
        return {
          valid: false,
          reasonCode: 'NPC_NOT_FOUND',
          reason: 'ผู้เล่นไม่มีบิดาที่มีชีวิตอยู่',
        };
      }
    }

    if (reqInfo.strictFamilyOrPartnerSlot === 'mother') {
      const motherNpc = this.findBestNpcForRoleOrSlot(state, 'mother', ev);
      if (!motherNpc) {
        return {
          valid: false,
          reasonCode: 'NPC_NOT_FOUND',
          reason: 'ผู้เล่นไม่มีมารดาที่มีชีวิตอยู่',
        };
      }
    }

    if (reqInfo.strictFamilyOrPartnerSlot === 'parent') {
      const hasParent = aliveNpcs.some(
        (n) => n.role === 'parent' && (n.id === 'npc_parent_1' || n.id === 'npc_parent_2' || n.functionalArchetype === 'PARENT')
      );
      if (!hasParent) {
        return {
          valid: false,
          reasonCode: 'NPC_NOT_FOUND',
          reason: 'ผู้เล่นไม่มีบุพการีที่มีชีวิตอยู่',
        };
      }
    }

    if (reqInfo.strictFamilyOrPartnerSlot === 'sibling') {
      const hasSibling = aliveNpcs.some((n) => n.role === 'sibling');
      if (!hasSibling) {
        return {
          valid: false,
          reasonCode: 'NPC_NOT_FOUND',
          reason: 'ผู้เล่นไม่มีพี่น้องที่มีชีวิตอยู่',
        };
      }
    }

    if (reqInfo.explicitRole) {
      const matchingRole = this.findBestNpcForRoleOrSlot(state, reqInfo.explicitRole, ev);
      if (!matchingRole) {
        return {
          valid: false,
          reasonCode: 'ACTOR_ROLE_MISMATCH',
          reason: `ไม่มี NPC บทบาท ${reqInfo.explicitRole} ที่มีชีวิตอยู่`,
        };
      }
    }

    // Verify all referenced slots in the event can be bound to DISTINCT living NPCs
    const usedActorIds = new Set<string>();
    const specificReferencedSlots = reqInfo.referencedSlots.filter((s) => s !== 'npc');
    for (const slot of specificReferencedSlots) {
      const candidate = this.findBestNpcForRoleOrSlot(state, slot, ev, usedActorIds);
      if (!candidate) {
        // Check if failure was due to duplicate actor vs role not found
        const candidateWithoutExclusion = this.findBestNpcForRoleOrSlot(state, slot, ev);
        return {
          valid: false,
          reasonCode: candidateWithoutExclusion ? 'DUPLICATE_ACTOR' : 'NPC_NOT_FOUND',
          reason: candidateWithoutExclusion
            ? `บทบาท ${slot} ซ้ำกับตัวละครที่ถูกผูกในบทบาทอื่นของเหตุการณ์เดียวกัน`
            : `ไม่พบ NPC ที่มีชีวิตสำหรับบทบาท ${slot}`,
        };
      }
      usedActorIds.add(candidate.id);
    }

    return { valid: true };
  }

  /**
   * Finds the most contextually appropriate living NPC from the Persistent NPC Registry for a given slot/role.
   * Supports `excludedNpcIds` to guarantee distinct actors across multiple role slots in the same event.
   */
  public static findBestNpcForRoleOrSlot(
    state: GameState,
    slotOrRole: string,
    ev?: GameEventDefinition,
    excludedNpcIds?: Set<string>
  ): NPCEntity | undefined {
    const aliveNpcs = state.npcs.filter(
      (n) => n.alive && (!excludedNpcIds || !excludedNpcIds.has(n.id))
    );
    if (aliveNpcs.length === 0) return undefined;

    const playerLoc = state.playerLocation || state.world.primaryCityName;
    const minAff = ev?.requirements?.minNpcAffection;
    const fam = state.playerFamily || state.character.family;

    const isBiologicalFamilyOrSpouse = (n: NPCEntity): boolean =>
      n.role === 'parent' ||
      n.role === 'sibling' ||
      n.role === 'child' ||
      n.role === 'spouse' ||
      n.functionalArchetype === 'PARENT' ||
      n.functionalArchetype === 'SIBLING' ||
      n.functionalArchetype === 'GUARDIAN' ||
      n.id === fam?.fatherId ||
      n.id === fam?.motherId ||
      n.id === fam?.guardianId ||
      Boolean(fam?.siblingIds?.includes(n.id)) ||
      n.id.startsWith('npc_parent_') ||
      n.id.startsWith('npc_sibling_') ||
      n.id.startsWith('npc_child_') ||
      n.id.startsWith('npc_family_');

    const filterAndSort = (candidates: NPCEntity[]): NPCEntity | undefined => {
      let pool = candidates;
      if (typeof minAff === 'number') {
        const affMatches = pool.filter((n) => n.affection >= minAff);
        if (affMatches.length > 0) pool = affMatches;
      }
      if (pool.length === 0) return undefined;
      return [...pool].sort((a, b) => {
        const locA = a.location === playerLoc ? 1 : 0;
        const locB = b.location === playerLoc ? 1 : 0;
        if (locA !== locB) return locB - locA;
        const tierA = a.tier === 1 ? 1 : 0;
        const tierB = b.tier === 1 ? 1 : 0;
        if (tierA !== tierB) return tierB - tierA;
        return (b.affection + (b.familiarity || 0)) - (a.affection + (a.familiarity || 0));
      })[0];
    };

    switch (slotOrRole) {
      case 'father':
        return (
          aliveNpcs.find((n) => (fam?.fatherId ? n.id === fam.fatherId : n.id === 'npc_parent_1')) ||
          filterAndSort(
            aliveNpcs.filter(
              (n) =>
                n.role === 'parent' &&
                n.gender === 'male' &&
                !n.id.startsWith('npc_family_elder')
            )
          )
        );
      case 'mother':
        return (
          aliveNpcs.find((n) => (fam?.motherId ? n.id === fam.motherId : n.id === 'npc_parent_2')) ||
          filterAndSort(
            aliveNpcs.filter(
              (n) =>
                n.role === 'parent' &&
                n.gender === 'female' &&
                !n.id.startsWith('npc_family_elder')
            )
          )
        );
      case 'parent':
        return filterAndSort(
          aliveNpcs.filter(
            (n) =>
              n.role === 'parent' &&
              (n.id === 'npc_parent_1' ||
                n.id === 'npc_parent_2' ||
                n.functionalArchetype === 'PARENT') &&
              !n.id.startsWith('npc_family_elder')
          )
        );
      case 'guardian':
        return (
          (fam?.guardianId ? aliveNpcs.find((n) => n.id === fam.guardianId) : undefined) ||
          filterAndSort(
            aliveNpcs.filter(
              (n) =>
                n.functionalArchetype === 'GUARDIAN' ||
                n.id === 'npc_guardian_1' ||
                n.id === 'npc_family_elder_1' ||
                n.role === 'parent'
            )
          )
        );
      case 'sibling':
        return filterAndSort(aliveNpcs.filter((n) => n.role === 'sibling'));
      case 'spouse':
      case 'lover':
        // PHASE 9.2.1 CRITICAL FIX: Only actual spouse or lover role can match spouse/lover!
        return filterAndSort(
          aliveNpcs.filter((n) => n.role === 'spouse' || n.role === 'lover')
        );
      case 'child':
        return filterAndSort(
          aliveNpcs.filter((n) => n.role === 'child' || state.childrenIds?.includes(n.id))
        );
      case 'rival':
        return filterAndSort(
          aliveNpcs.filter(
            (n) =>
              !isBiologicalFamilyOrSpouse(n) &&
              (n.role === 'rival' || n.isRival || n.functionalArchetype === 'RIVAL')
          )
        );
      case 'teacher':
        return (
          filterAndSort(
            aliveNpcs.filter(
              (n) => !isBiologicalFamilyOrSpouse(n) && n.functionalArchetype === 'TEACHER'
            )
          ) ||
          filterAndSort(
            aliveNpcs.filter((n) => !isBiologicalFamilyOrSpouse(n) && n.role === 'mentor')
          )
        );
      case 'mentor':
        return filterAndSort(
          aliveNpcs.filter(
            (n) =>
              !isBiologicalFamilyOrSpouse(n) &&
              (n.role === 'mentor' ||
                n.functionalArchetype === 'MENTOR' ||
                n.functionalArchetype === 'TEACHER') &&
              Math.floor(n.ageMonths / 12) >= 18
          )
        );
      case 'researcher':
        return (
          filterAndSort(
            aliveNpcs.filter(
              (n) =>
                !isBiologicalFamilyOrSpouse(n) &&
                (n.functionalArchetype === 'RESEARCHER' ||
                  (n.careerName || '').includes('วิจัย') ||
                  (n.careerName || '').includes('ปราชญ์'))
            )
          ) ||
          filterAndSort(
            aliveNpcs.filter((n) => !isBiologicalFamilyOrSpouse(n) && n.role === 'mentor')
          )
        );
      case 'patron':
        return (
          filterAndSort(
            aliveNpcs.filter(
              (n) =>
                n.role === 'patron' ||
                n.functionalArchetype === 'EMPLOYER' ||
                n.functionalArchetype === 'CITY_LEADER' ||
                n.functionalArchetype === 'GUARDIAN'
            )
          ) ||
          filterAndSort(
            aliveNpcs.filter((n) => !isBiologicalFamilyOrSpouse(n) && n.role === 'mentor')
          )
        );
      case 'merchant':
        return (
          filterAndSort(
            aliveNpcs.filter(
              (n) =>
                !isBiologicalFamilyOrSpouse(n) &&
                (n.functionalArchetype === 'MERCHANT' ||
                  (n.careerName || '').includes('พ่อค้า') ||
                  (n.careerName || '').includes('วาณิชย์') ||
                  (n.careerName || '').includes('การค้า'))
            )
          ) ||
          filterAndSort(
            aliveNpcs.filter((n) => !isBiologicalFamilyOrSpouse(n) && n.role === 'guildmate')
          )
        );
      case 'employer':
        return (
          filterAndSort(
            aliveNpcs.filter(
              (n) =>
                !isBiologicalFamilyOrSpouse(n) &&
                (n.functionalArchetype === 'EMPLOYER' ||
                  n.functionalArchetype === 'CITY_LEADER' ||
                  n.functionalArchetype === 'GUILD_LEADER')
            )
          ) ||
          filterAndSort(
            aliveNpcs.filter((n) => !isBiologicalFamilyOrSpouse(n) && n.role === 'mentor')
          )
        );
      case 'colleague':
        return (
          filterAndSort(
            aliveNpcs.filter(
              (n) =>
                !isBiologicalFamilyOrSpouse(n) &&
                (n.functionalArchetype === 'COLLEAGUE' ||
                  n.functionalArchetype === 'GUILD_MEMBER' ||
                  n.role === 'guildmate')
            )
          ) ||
          filterAndSort(
            aliveNpcs.filter((n) => !isBiologicalFamilyOrSpouse(n) && n.role === 'friend')
          )
        );
      case 'healer':
        return (
          filterAndSort(
            aliveNpcs.filter(
              (n) =>
                !isBiologicalFamilyOrSpouse(n) &&
                (n.functionalArchetype === 'HEALER' ||
                  (n.careerName || '').includes('แพทย์') ||
                  (n.careerName || '').includes('ผู้รักษา') ||
                  n.combatRole === 'Healer')
            )
          ) ||
          filterAndSort(
            aliveNpcs.filter((n) => !isBiologicalFamilyOrSpouse(n) && n.role === 'mentor')
          )
        );
      case 'leader':
        return (
          filterAndSort(
            aliveNpcs.filter(
              (n) =>
                !isBiologicalFamilyOrSpouse(n) &&
                (n.functionalArchetype === 'GUILD_LEADER' ||
                  n.functionalArchetype === 'CITY_LEADER' ||
                  n.careerId === 'faction_leader')
            )
          ) ||
          filterAndSort(
            aliveNpcs.filter((n) => !isBiologicalFamilyOrSpouse(n) && n.role === 'mentor')
          )
        );
      case 'classmate':
        return (
          filterAndSort(
            aliveNpcs.filter(
              (n) =>
                !isBiologicalFamilyOrSpouse(n) &&
                (n.functionalArchetype === 'CLASSMATE' || n.role === 'friend')
            )
          ) ||
          filterAndSort(
            aliveNpcs.filter((n) => !isBiologicalFamilyOrSpouse(n) && n.role === 'rival')
          )
        );
      case 'friend':
        // PHASE 9.2.1 CRITICAL FIX: Never match parents, siblings, guardians, elders, or spouse as 'friend'!
        return filterAndSort(
          aliveNpcs.filter(
            (n) =>
              !isBiologicalFamilyOrSpouse(n) &&
              (n.role === 'friend' ||
                n.functionalArchetype === 'FRIEND' ||
                n.functionalArchetype === 'CLASSMATE')
          )
        );
      case 'guildmate':
        return filterAndSort(
          aliveNpcs.filter(
            (n) =>
              !isBiologicalFamilyOrSpouse(n) &&
              (n.role === 'guildmate' ||
                n.functionalArchetype === 'GUILD_MEMBER' ||
                n.functionalArchetype === 'COLLEAGUE' ||
                n.role === 'friend')
          )
        );
      default: {
        // Context-smart selection based on event category & title
        const titleAndDesc = `${ev?.title || ''} ${ev?.descriptionTemplate || ''}`;
        if (titleAndDesc.includes('บิดา') || titleAndDesc.includes('คุณพ่อ')) {
          return this.findBestNpcForRoleOrSlot(state, 'father', ev, excludedNpcIds);
        }
        if (titleAndDesc.includes('มารดา') || titleAndDesc.includes('คุณแม่')) {
          return this.findBestNpcForRoleOrSlot(state, 'mother', ev, excludedNpcIds);
        }
        if (titleAndDesc.includes('อาจารย์') || titleAndDesc.includes('ครูฝึก')) {
          return this.findBestNpcForRoleOrSlot(state, 'mentor', ev, excludedNpcIds);
        }
        if (titleAndDesc.includes('พ่อค้า') || titleAndDesc.includes('การค้า') || titleAndDesc.includes('ลงทุน')) {
          return this.findBestNpcForRoleOrSlot(state, 'merchant', ev, excludedNpcIds);
        }
        if (titleAndDesc.includes('คู่แข่ง')) {
          return this.findBestNpcForRoleOrSlot(state, 'rival', ev, excludedNpcIds);
        }
        if (titleAndDesc.includes('พ่อแม่') || titleAndDesc.includes('ครอบครัว') || titleAndDesc.includes('บุพการี')) {
          return this.findBestNpcForRoleOrSlot(state, 'parent', ev, excludedNpcIds);
        }
        if (ev?.category === 'family') {
          return (
            this.findBestNpcForRoleOrSlot(state, 'parent', ev, excludedNpcIds) ||
            this.findBestNpcForRoleOrSlot(state, 'guardian', ev, excludedNpcIds) ||
            this.findBestNpcForRoleOrSlot(state, 'sibling', ev, excludedNpcIds)
          );
        }
        if (ev?.category === 'career') {
          return this.findBestNpcForRoleOrSlot(state, 'colleague', ev, excludedNpcIds);
        }
        if (ev?.category === 'faction') {
          return this.findBestNpcForRoleOrSlot(state, 'leader', ev, excludedNpcIds);
        }
        return (
          this.findBestNpcForRoleOrSlot(state, 'friend', ev, excludedNpcIds) ||
          filterAndSort(aliveNpcs.filter((n) => !isBiologicalFamilyOrSpouse(n))) ||
          filterAndSort(aliveNpcs)
        );
      }
    }
  }

  /**
   * Section 14: Binds specific persistent NPC IDs to an Event Instance BEFORE text rendering or choice selection.
   * Enforces cross-slot deduplication (`usedActorIds`) and supports `preferredActorBindings` / `preferredTargetNpcId` for multi-node Story Chains.
   */
  public static bindActorsForEvent(
    state: GameState,
    ev: GameEventDefinition,
    preferredActorBindings?: Record<string, string>,
    preferredTargetNpcId?: string
  ): {
    primaryNpc?: NPCEntity;
    actorBindings: Record<string, string>;
  } {
    const reqInfo = this.getEventActorRequirements(ev);
    const actorBindings: Record<string, string> = {};
    const usedActorIds = new Set<string>();

    // 1. Honor preferredActorBindings from multi-node Story Chains if the bound NPCs are still alive
    if (preferredActorBindings) {
      for (const [slot, npcId] of Object.entries(preferredActorBindings)) {
        const aliveMatch = state.npcs.find((n) => n.alive && n.id === npcId);
        if (aliveMatch) {
          actorBindings[slot] = aliveMatch.id;
          if (slot !== 'primary' && slot !== 'npc') {
            usedActorIds.add(aliveMatch.id);
          }
        }
      }
    }

    // 2. Bind all explicitly referenced role slots in the event with strict cross-slot deduplication
    const specificReferencedSlots = reqInfo.referencedSlots.filter((s) => s !== 'npc');
    for (const slot of specificReferencedSlots) {
      if (actorBindings[slot]) continue;
      const found =
        this.findBestNpcForRoleOrSlot(state, slot, ev, usedActorIds) ||
        this.findBestNpcForRoleOrSlot(state, slot, ev);
      if (found) {
        actorBindings[slot] = found.id;
        usedActorIds.add(found.id);
      }
    }

    // 3. Pre-populate remaining role bindings for template resolution using distinct living NPCs
    const allRoleSlots = [
      'father',
      'mother',
      'parent',
      'guardian',
      'sibling',
      'spouse',
      'child',
      'friend',
      'classmate',
      'rival',
      'teacher',
      'mentor',
      'guildmate',
      'patron',
      'colleague',
      'employer',
      'healer',
      'researcher',
      'merchant',
      'leader',
    ] as const;

    // Make sure parent slot prefers father or mother without colliding if father/mother were already bound
    for (const slot of allRoleSlots) {
      if (actorBindings[slot]) continue;
      // For 'parent', if 'father' or 'mother' isn't explicitly referenced in the event, allow binding to father or mother
      const shouldExclude =
        slot === 'parent' && !specificReferencedSlots.includes('father') && !specificReferencedSlots.includes('mother')
          ? undefined
          : usedActorIds;
      const found = this.findBestNpcForRoleOrSlot(state, slot, ev, shouldExclude);
      if (found && (!shouldExclude || !shouldExclude.has(found.id))) {
        actorBindings[slot] = found.id;
        if (shouldExclude) {
          usedActorIds.add(found.id);
        }
      }
    }

    if (!reqInfo.requiresNpc && !preferredTargetNpcId) {
      return {
        primaryNpc: undefined,
        actorBindings,
      };
    }

    let primaryNpc: NPCEntity | undefined;

    if (preferredTargetNpcId) {
      primaryNpc = state.npcs.find((n) => n.alive && n.id === preferredTargetNpcId);
    }
    if (!primaryNpc && reqInfo.explicitNpcId) {
      primaryNpc = state.npcs.find((n) => n.alive && n.id === reqInfo.explicitNpcId);
    }
    if (!primaryNpc && reqInfo.strictFamilyOrPartnerSlot) {
      const boundId = actorBindings[reqInfo.strictFamilyOrPartnerSlot];
      primaryNpc = boundId
        ? state.npcs.find((n) => n.alive && n.id === boundId)
        : this.findBestNpcForRoleOrSlot(state, reqInfo.strictFamilyOrPartnerSlot, ev);
    }
    if (!primaryNpc && reqInfo.explicitRole) {
      const boundId = actorBindings[reqInfo.explicitRole];
      primaryNpc = boundId
        ? state.npcs.find((n) => n.alive && n.id === boundId)
        : this.findBestNpcForRoleOrSlot(state, reqInfo.explicitRole, ev);
    }
    if (!primaryNpc && specificReferencedSlots.length > 0) {
      const firstSlot = specificReferencedSlots[0]!;
      const boundId = actorBindings[firstSlot];
      primaryNpc = boundId
        ? state.npcs.find((n) => n.alive && n.id === boundId)
        : this.findBestNpcForRoleOrSlot(state, firstSlot, ev);
    }
    if (!primaryNpc && reqInfo.referencedSlots.includes('npc')) {
      primaryNpc =
        this.findBestNpcForRoleOrSlot(state, 'npc', ev, usedActorIds) ||
        this.findBestNpcForRoleOrSlot(state, 'npc', ev);
    }

    if (primaryNpc) {
      actorBindings['primary'] = primaryNpc.id;
      actorBindings['npc'] = primaryNpc.id;
      primaryNpc.knownToPlayer = true;
    }

    return {
      primaryNpc,
      actorBindings,
    };
  }

  // ============================================================================
  // SECTION 15, 16, 17, 19: TEMPLATE RESOLVER & FINAL TEXT OUTPUT VALIDATOR
  // ============================================================================

  public static sanitizeCjkText(text: string): string {
    if (!text) return text;
    let out = text;
    for (const [cjk, thai] of Object.entries(CJK_DICTIONARY_THAI)) {
      if (out.includes(cjk)) {
        out = out.split(cjk).join(thai);
      }
    }
    // Strip any remaining unexpected CJK characters if present
    if (CJK_REGEX.test(out)) {
      out = out.replace(CJK_REGEX, '').replace(/\(\s*\)/g, '').replace(/\s{2,}/g, ' ').trim();
    }
    return out;
  }

  /**
   * Resolves all template variables using bound actor IDs and validates final Thai output (0 placeholders, 0 CJK).
   */
  public static resolveAndValidateText(
    state: GameState,
    rawTemplate: string,
    actorBindings?: Record<string, string>,
    targetNpc?: NPCEntity
  ): string {
    if (!rawTemplate) return '';

    const findBoundNpc = (slot: string): NPCEntity | undefined => {
      const boundId = actorBindings?.[slot];
      if (boundId) {
        const byId = state.npcs.find((n) => n.id === boundId) || state.npcRegistry?.[boundId];
        if (byId) return byId;
      }
      return this.findBestNpcForRoleOrSlot(state, slot);
    };

    const primaryNpc =
      targetNpc ||
      findBoundNpc('primary') ||
      findBoundNpc('npc') ||
      findBoundNpc('friend') ||
      state.npcs.find((n) => n.alive) ||
      state.npcs[0];

    const fatherNpc = findBoundNpc('father') || state.npcs.find((n) => n.id === 'npc_parent_1');
    const motherNpc = findBoundNpc('mother') || state.npcs.find((n) => n.id === 'npc_parent_2');
    const parentNpc = findBoundNpc('parent') || fatherNpc || motherNpc || primaryNpc;
    const guardianNpc = findBoundNpc('guardian') || parentNpc || primaryNpc;
    const friendNpc = findBoundNpc('friend') || primaryNpc;
    const classmateNpc = findBoundNpc('classmate') || friendNpc;
    const mentorNpc = findBoundNpc('mentor') || primaryNpc;
    const rivalNpc = findBoundNpc('rival') || primaryNpc;
    const spouseNpc = findBoundNpc('spouse');
    const childNpc = findBoundNpc('child');
    const siblingNpc = findBoundNpc('sibling') || state.npcs.find((n) => n.role === 'sibling');
    const teacherNpc = findBoundNpc('teacher') || mentorNpc;
    const merchantNpc = findBoundNpc('merchant') || primaryNpc;
    const employerNpc = findBoundNpc('employer') || mentorNpc;
    const patronNpc = findBoundNpc('patron') || employerNpc;
    const colleagueNpc = findBoundNpc('colleague') || friendNpc;
    const guildmateNpc = findBoundNpc('guildmate') || colleagueNpc;
    const healerNpc = findBoundNpc('healer') || mentorNpc;
    const researcherNpc = findBoundNpc('researcher') || mentorNpc;
    const leaderNpc = findBoundNpc('leader') || mentorNpc;

    const ageYearsNum = Math.floor(state.character.ageMonths / 12);
    const playerAgeFormatted = formatLifeAge(state.character.ageMonths);
    const cityName = state.playerLocation || state.world.primaryCityName;
    const kingdomName = state.world.kingdomOrNationName;
    const topFaction =
      state.world.factions.find((f) => f.id === state.character.factionId) ||
      state.world.factions[0];
    const factionName = topFaction ? topFaction.name : 'สมาคมกลาง';
    const equippedItem =
      state.character.equipment.find((e) => e.equipped) || state.character.equipment[0];
    const itemName = equippedItem ? equippedItem.name : 'อาวุธประจำกาย';
    const topSkill = state.character.skills[0];
    const skillName = topSkill ? topSkill.id.replace(/^skill_(isekai|hunter|common)_/, '') : 'วิชาประจำตัว';
    const hunterRank =
      state.character.rank === 'NONE'
        ? 'ยังไม่ได้รับการประเมิน'
        : `Rank ${state.character.rank}`;
    const latestNews = state.world.worldNews[0];
    const worldEventName = latestNews ? latestNews.headline : 'ความเคลื่อนไหวของโลก';
    const genderRace = AdaptiveLifeEngine.getGenderAndRaceContext(state);

    const npcNameVal = primaryNpc ? primaryNpc.name : 'คนรู้จักในเมือง';
    const fatherNameVal = fatherNpc ? fatherNpc.name : 'บิดา';
    const motherNameVal = motherNpc ? motherNpc.name : 'มารดา';
    const parentNameVal = parentNpc ? parentNpc.name : fatherNameVal;
    const guardianNameVal = guardianNpc ? guardianNpc.name : parentNameVal;
    const friendNameVal = friendNpc ? friendNpc.name : npcNameVal;
    const classmateNameVal = classmateNpc ? classmateNpc.name : friendNameVal;
    const mentorNameVal = mentorNpc ? mentorNpc.name : npcNameVal;
    const rivalNameVal = rivalNpc ? rivalNpc.name : npcNameVal;
    const spouseNameVal = spouseNpc ? spouseNpc.name : 'คู่ครอง';
    const childNameVal = childNpc ? childNpc.name : 'บุตร';
    const siblingNameVal = siblingNpc ? siblingNpc.name : 'พี่น้อง';
    const teacherNameVal = teacherNpc ? teacherNpc.name : mentorNameVal;
    const merchantNameVal = merchantNpc ? merchantNpc.name : npcNameVal;
    const employerNameVal = employerNpc ? employerNpc.name : mentorNameVal;
    const patronNameVal = patronNpc ? patronNpc.name : employerNameVal;
    const colleagueNameVal = colleagueNpc ? colleagueNpc.name : friendNameVal;
    const guildmateNameVal = guildmateNpc ? guildmateNpc.name : colleagueNameVal;
    const healerNameVal = healerNpc ? healerNpc.name : mentorNameVal;
    const researcherNameVal = researcherNpc ? researcherNpc.name : mentorNameVal;
    const leaderNameVal = leaderNpc ? leaderNpc.name : mentorNameVal;

    let text = rawTemplate
      // Standard brace tokens
      .replace(/\{name\}|\{playerName\}|\{characterName\}|\{player\.name\}/g, state.character.name)
      .replace(/\{playerAge\}/g, playerAgeFormatted)
      .replace(/\{ageYears\}|\{age\}/g, `${ageYearsNum}`)
      .replace(/\{npcName\}|\{npc\.name\}|\{\{npc\.name\}\}|\$\{npc\.name\}/g, npcNameVal)
      .replace(/\{fatherName\}|\{father\.name\}/g, fatherNameVal)
      .replace(/\{motherName\}|\{mother\.name\}/g, motherNameVal)
      .replace(/\{parentName\}|\{parent\.name\}/g, parentNameVal)
      .replace(/\{guardianName\}|\{guardian\.name\}/g, guardianNameVal)
      .replace(/\{friendName\}|\{friend\.name\}/g, friendNameVal)
      .replace(/\{classmateName\}|\{classmate\.name\}/g, classmateNameVal)
      .replace(/\{mentorName\}|\{mentor\.name\}/g, mentorNameVal)
      .replace(/\{rivalName\}|\{rival\.name\}/g, rivalNameVal)
      .replace(/\{spouseName\}|\{spouse\.name\}/g, spouseNameVal)
      .replace(/\{childName\}|\{child\.name\}/g, childNameVal)
      .replace(/\{siblingName\}|\{sibling\.name\}/g, siblingNameVal)
      .replace(/\{teacherName\}|\{teacher\.name\}/g, teacherNameVal)
      .replace(/\{merchantName\}|\{merchant\.name\}/g, merchantNameVal)
      .replace(/\{employerName\}|\{employer\.name\}/g, employerNameVal)
      .replace(/\{patronName\}|\{patron\.name\}/g, patronNameVal)
      .replace(/\{colleagueName\}|\{colleague\.name\}/g, colleagueNameVal)
      .replace(/\{guildmateName\}|\{guildmate\.name\}/g, guildmateNameVal)
      .replace(/\{healerName\}|\{healer\.name\}/g, healerNameVal)
      .replace(/\{researcherName\}|\{researcher\.name\}/g, researcherNameVal)
      .replace(/\{leaderName\}|\{leader\.name\}/g, leaderNameVal)
      .replace(/\{locationName\}|\{cityName\}|\{city\.name\}/g, cityName)
      .replace(/\{kingdomName\}|\{kingdom\.name\}/g, kingdomName)
      .replace(/\{factionName\}|\{guildName\}|\{guild\.name\}/g, factionName)
      .replace(/\{hunterRank\}|\{rank\}/g, hunterRank)
      .replace(/\{careerName\}|\{career\.name\}/g, state.character.careerName)
      .replace(/\{blessingName\}|\{powerName\}/g, state.character.blessingOrPowerName || 'พลังแฝง')
      .replace(/\{race\}|\{raceName\}/g, state.character.race)
      .replace(/\{itemName\}|\{item\.name\}/g, itemName)
      .replace(/\{skillName\}|\{skill\.name\}/g, skillName)
      .replace(/\{worldEventName\}/g, worldEventName)
      .replace(/\{childRoleThai\}/g, genderRace.childRoleThai)
      .replace(/\{youthRoleThai\}/g, genderRace.youthRoleThai)
      .replace(/\{adultRoleThai\}/g, genderRace.adultRoleThai)
      .replace(/\{parentRoleThai\}/g, genderRace.parentRoleThai)
      .replace(/\{spouseRoleThai\}/g, genderRace.spouseRoleThai)
      // Angle bracket placeholders (<NPC Name>, <NPC>, <Player Name>, <Guild Name>, <City Name>, <Kingdom Name>)
      .replace(/<NPC Name>|<NPC>/gi, npcNameVal)
      .replace(/<Player Name>|<Character Name>/gi, state.character.name)
      .replace(/<Guild Name>|<Faction Name>/gi, factionName)
      .replace(/<City Name>|<Location Name>/gi, cityName)
      .replace(/<Kingdom Name>/gi, kingdomName);

    // Final Text Output Validator: CJK & Residual Placeholder Guard
    if (CJK_REGEX.test(text)) {
      if (state.worldGenesis) {
        state.worldGenesis.diagnosticsCounters.cjkCharactersSanitized += 1;
      }
      text = this.sanitizeCjkText(text);
    }

    if (UNRESOLVED_PLACEHOLDER_REGEX.test(text)) {
      if (state.worldGenesis) {
        state.worldGenesis.diagnosticsCounters.unresolvedTemplatesSanitized += 1;
      }
      text = text.replace(UNRESOLVED_PLACEHOLDER_REGEX, npcNameVal);
    }

    if (/\bundefined\b|\bnull\b|\bNaN\b/g.test(text)) {
      if (state.worldGenesis) {
        state.worldGenesis.diagnosticsCounters.unresolvedTemplatesSanitized += 1;
      }
      text = text
        .replace(/\bundefined\b/g, npcNameVal)
        .replace(/\bnull\b/g, cityName)
        .replace(/\bNaN\b/g, '0');
    }

    return text;
  }

  // ============================================================================
  // SECTION 20–33: TRUE CHOICE RESOLUTION & MULTI-LAYER CONSEQUENCE PROPAGATION
  // ============================================================================

  /**
   * Executes Multi-Layer Consequence Propagation (Player, NPC, Social Network, Organization, World, Future History)
   * and returns structured layers for the Result Popup (Section 32).
   */
  public static propagateMultiLayerChoiceConsequences(
    state: GameState,
    eventId: string,
    eventTitle: string,
    choice: EventChoiceDefinition,
    outcome: EventOutcomeDefinition,
    succeeded: boolean,
    targetNpcId?: string,
    actorBindings?: Record<string, string>,
    baseDeltas: string[] = []
  ): StructuredOutcomeLayers {
    const layers: StructuredOutcomeLayers = {
      playerEffects: [],
      npcEffects: [],
      relationshipEffects: [],
      careerAndResourceEffects: [],
      worldAndFactionEffects: [],
      longTermThreads: [],
    };

    const ageYears = Math.floor(state.character.ageMonths / 12);
    const resolutionId = `res_${state.tick}_${eventId}_${choice.id}`;

    // Identify bound NPC (if this event or choice involves an NPC)
    const roleBoundId = outcome.npcEffects?.role
      ? actorBindings?.[outcome.npcEffects.role]
      : undefined;
    const explicitTargetId =
      outcome.npcEffects?.npcId ||
      roleBoundId ||
      targetNpcId ||
      actorBindings?.['primary'] ||
      actorBindings?.['npc'];
    const targetNpc = explicitTargetId
      ? state.npcs.find((n) => n.id === explicitTargetId && n.alive)
      : outcome.npcEffects?.role
      ? this.findBestNpcForRoleOrSlot(state, outcome.npcEffects.role)
      : undefined;

    // 1. Classify player & resource deltas into structured layers
    for (const d of baseDeltas) {
      if (d.startsWith('MONEY') || d.startsWith('อาชีพใหม่') || d.startsWith('ได้รับยุทธภัณฑ์')) {
        layers.careerAndResourceEffects.push(d);
      } else if (d.startsWith('ความสัมพันธ์') || d.startsWith('สายสัมพันธ์ใหม่')) {
        layers.relationshipEffects.push(d);
      } else if (d.startsWith('สถานะโลก')) {
        layers.worldAndFactionEffects.push(d);
      } else if (!d.startsWith('Flag:')) {
        layers.playerEffects.push(d);
      }
    }

    // 2. Financial Consequence Propagation to NPC & Transaction Ledger (Section 46 Test A)
    const moneyDelta = outcome.statChanges?.money || 0;
    if (moneyDelta !== 0 && state.transactionLedger) {
      state.transactionLedger.unshift({
        id: `tx_choice_${state.tick}_${choice.id}`,
        tick: state.tick,
        ageYears,
        type: moneyDelta > 0 ? 'INCOME' : 'EXPENSE',
        category: targetNpc ? `ธุรกรรมกับ ${targetNpc.name}` : eventTitle,
        amount: Math.abs(moneyDelta),
        balanceAfter: state.character.stats.money,
        note: `${eventTitle} (${choice.text})`,
      });
      if (state.transactionLedger.length > 80) {
        state.transactionLedger.length = 80;
      }

      // If player spent/gave money in an NPC interaction, transfer funds to the NPC
      if (moneyDelta < 0 && targetNpc) {
        const transferAmount = Math.abs(moneyDelta);
        targetNpc.stats.wealth = Math.max(0, (targetNpc.stats.wealth || 0) + transferAmount);
        layers.npcEffects.push(
          `${targetNpc.name} ได้รับเงินสนับสนุน/ทรัพยากร +${transferAmount} (ทรัพย์สินปัจจุบัน ${Math.round(targetNpc.stats.wealth)})`
        );
      }
    }

    // 3. True NPC Memory, Autonomous Reaction & Social Network Ripple (Sections 27 & 28)
    if (targetNpc) {
      const choiceTextLower = `${choice.id} ${choice.text}`.toLowerCase();
      const isRefusal =
        choiceTextLower.includes('reject') ||
        choiceTextLower.includes('decline') ||
        choiceTextLower.includes('refuse') ||
        choice.text.includes('ปฏิเสธ') ||
        choice.text.includes('เพิกเฉย') ||
        choice.text.includes('ไม่รับ');

      const isBrokenPromiseOrBetrayal =
        choiceTextLower.includes('betray') ||
        choiceTextLower.includes('break_promise') ||
        choice.text.includes('ผิดสัญญา') ||
        choice.text.includes('หักหลัง') ||
        choice.text.includes('ทอดทิ้ง') ||
        choice.text.includes('ฉวยโอกาส');

      const isHelpOrSupport =
        choiceTextLower.includes('help') ||
        choiceTextLower.includes('save') ||
        choiceTextLower.includes('protect') ||
        choiceTextLower.includes('support') ||
        choiceTextLower.includes('invest') ||
        choice.text.includes('ช่วย') ||
        choice.text.includes('ปกป้อง') ||
        choice.text.includes('สนับสนุน') ||
        choice.text.includes('ลงทุน');

      // Ensure NPC ALWAYS gets a memory from every interaction, even if outcome.npcEffects wasn't manually specified
      if (!outcome.npcEffects?.addMemoryText) {
        let autoTag: 'helped' | 'betrayed' | 'worked_together' | 'competed' | 'caused_loss' | 'talk' =
          'talk';
        let autoAffDelta = 3;
        let autoTrustDelta = 3;
        let memorySummary = `ผ่านเหตุการณ์ "${eventTitle}" ร่วมกับ ${state.character.name} (${choice.text})`;

        if (isBrokenPromiseOrBetrayal) {
          autoTag = 'betrayed';
          autoAffDelta = -18;
          autoTrustDelta = -22;
          memorySummary = `จดจำว่า ${state.character.name} เลือก "${choice.text}" ในเหตุการณ์ "${eventTitle}"`;
        } else if (isRefusal) {
          autoTag = 'caused_loss';
          autoAffDelta = -4;
          autoTrustDelta = -3;
          memorySummary = `รับทราบว่า ${state.character.name} ปฏิเสธข้อเสนอใน "${eventTitle}" (${choice.text})`;
        } else if (isHelpOrSupport && succeeded) {
          autoTag = 'helped';
          autoAffDelta = 10;
          autoTrustDelta = 12;
          memorySummary = `ซาบซึ้งที่ ${state.character.name} ช่วยเหลือ/สนับสนุนใน "${eventTitle}" (${choice.text})`;
        } else if (succeeded) {
          autoTag = 'worked_together';
          autoAffDelta = 6;
          autoTrustDelta = 6;
        }

        // Only apply auto relationship delta if outcome.npcEffects didn't already apply one
        const effAff = outcome.npcEffects?.affectionDelta ? 0 : autoAffDelta;
        const effTrust = outcome.npcEffects?.trustDelta ? 0 : autoTrustDelta;

        RelationshipEngine.recordRelationshipMemory(
          state,
          targetNpc,
          eventId,
          autoTag,
          memorySummary,
          effAff,
          effTrust
        );

        if (effAff !== 0 || effTrust !== 0) {
          layers.relationshipEffects.push(
            `${targetNpc.name}: ความผูกพัน ${effAff >= 0 ? `+${effAff}` : effAff}, ความไว้วางใจ ${
              effTrust >= 0 ? `+${effTrust}` : effTrust
            }`
          );
        }
        layers.npcEffects.push(`${targetNpc.name} จดจำการกระทำของคุณ: "${memorySummary}"`);
      } else {
        const resolvedMemText = this.resolveAndValidateText(
          state,
          outcome.npcEffects.addMemoryText,
          actorBindings,
          targetNpc
        );
        if (targetNpc.memory.length > 0 && targetNpc.memory[0].tick === state.tick) {
          targetNpc.memory[0].summary = resolvedMemText;
        }
        RelationshipEngine.recordRelationshipMemory(
          state,
          targetNpc,
          eventId,
          (outcome.npcEffects.addMemoryTag as
            | 'helped'
            | 'betrayed'
            | 'worked_together'
            | 'competed'
            | 'caused_loss'
            | 'talk') || 'helped',
          resolvedMemText,
          0,
          0
        );
        layers.npcEffects.push(`${targetNpc.name} บันทึกความทรงจำ: "${resolvedMemText}"`);
      }

      // Autonomous NPC Response & Social Network Propagation (Sections 11 & 28)
      if (isRefusal) {
        state.storyFlags[`refused_${eventId}`] = true;
        targetNpc.shortTermGoal = `ดำเนินการหาทางเลือกอื่นหลังจาก ${state.character.name} ปฏิเสธข้อเสนอ`;
        layers.npcEffects.push(
          `${targetNpc.name} รับทราบการปฏิเสธและปรับแผนไปติดต่อผู้ร่วมงานคนอื่นแทน`
        );
      } else if (isBrokenPromiseOrBetrayal) {
        state.storyFlags[`broken_promise_${eventId}`] = true;
        targetNpc.conflict = Math.min(100, (targetNpc.conflict || 10) + 25);
        layers.npcEffects.push(
          `${targetNpc.name} ลดความไว้วางใจและระมัดระวังการทำข้อตกลงกับคุณในอนาคต`
        );
        // Propagate to 1 connected ally/friend in targetNpc's social network
        const connectedAllyId = targetNpc.socialLinks?.find((l) => l.strength >= 40)?.targetNpcId;
        const connectedAlly = connectedAllyId
          ? state.npcs.find((n) => n.id === connectedAllyId && n.alive)
          : undefined;
        if (connectedAlly) {
          connectedAlly.trust = Math.max(-100, connectedAlly.trust - 6);
          layers.relationshipEffects.push(
            `เครือข่ายสังคม: ${connectedAlly.name} (${
              targetNpc.socialLinks?.find((l) => l.targetNpcId === connectedAlly.id)?.relationLabelThai || 'สหาย'
            }ของ ${targetNpc.name}) รับรู้ข่าวและลดความไว้วางใจลง -6`
          );
        }
      } else if (isHelpOrSupport && succeeded) {
        targetNpc.stats.health = Math.min(100, (targetNpc.stats.health ?? 85) + 10);
        // Propagate positive introduction through social network
        const partnerLink = targetNpc.socialLinks?.find(
          (l) =>
            l.relationType === 'business_partner' ||
            l.relationType === 'colleague' ||
            l.relationType === 'family'
        );
        const linkedNpc = partnerLink
          ? state.npcs.find((n) => n.id === partnerLink.targetNpcId && n.alive)
          : undefined;
        if (linkedNpc) {
          linkedNpc.knownToPlayer = true;
          linkedNpc.trust = Math.min(100, linkedNpc.trust + 5);
          layers.relationshipEffects.push(
            `เครือข่ายสังคม: ${targetNpc.name} แนะนำคุณให้รู้จัก ${linkedNpc.name} (${partnerLink!.relationLabelThai} · ความไว้วางใจ +5)`
          );
        }
      }
    }

    // 4. Regional & Organization World Reaction (Section 33)
    const playerLoc = state.playerLocation || state.world.primaryCityName;
    const currentRegion = (state.world.regions || []).find((r) => r.name === playerLoc) || state.world.regions?.[0];
    if (outcome.worldChanges && currentRegion) {
      if (typeof outcome.worldChanges.economy === 'number') {
        currentRegion.economy = Math.max(0, Math.min(100, currentRegion.economy + outcome.worldChanges.economy));
        layers.worldAndFactionEffects.push(
          `เศรษฐกิจภูมิภาค (${currentRegion.name}) ${
            outcome.worldChanges.economy > 0 ? `+${outcome.worldChanges.economy}` : outcome.worldChanges.economy
          }`
        );
      }
      if (typeof outcome.worldChanges.stability === 'number') {
        currentRegion.stability = Math.max(
          0,
          Math.min(100, currentRegion.stability + outcome.worldChanges.stability)
        );
        layers.worldAndFactionEffects.push(
          `ความมั่นคงภูมิภาค (${currentRegion.name}) ${
            outcome.worldChanges.stability > 0
              ? `+${outcome.worldChanges.stability}`
              : outcome.worldChanges.stability
          }`
        );
      }
      if (typeof outcome.worldChanges.threatLevel === 'number') {
        currentRegion.threatLevel = Math.max(
          0,
          Math.min(100, currentRegion.threatLevel + outcome.worldChanges.threatLevel)
        );
        layers.worldAndFactionEffects.push(
          `ระดับภัยคุกคาม (${currentRegion.name}) ${
            outcome.worldChanges.threatLevel > 0
              ? `+${outcome.worldChanges.threatLevel}`
              : outcome.worldChanges.threatLevel
          }`
        );
      }
    }

    // 5. Long-Term Story Threads & Causal Consequence Ledger (Sections 25, 26, 29)
    if (outcome.scheduleConsequence) {
      layers.longTermThreads.push(
        `เปิดสายเรื่องราวต่อเนื่อง: "${outcome.scheduleConsequence.description}" (คาดว่าจะส่งผลในอีก ${outcome.scheduleConsequence.delayMonths} เดือน)`
      );
    } else if (succeeded && choice.followUpEventId) {
      layers.longTermThreads.push(
        `เปิดเหตุการณ์ต่อเนื่องในสายเนื้อเรื่อง (กำหนดเวลาอีก ${choice.followUpDelayMonths || 4} เดือน)`
      );
    }

    // Record Causal Consequence Entry
    if (!Array.isArray(state.causalConsequenceLedger)) {
      state.causalConsequenceLedger = [];
    }
    const consequenceEntry: Phase86ConsequenceRecord = {
      id: `cc_${state.tick}_${state.causalConsequenceLedger.length + 1}`,
      resolutionId,
      sourceEventId: eventId,
      sourceEventTitle: eventTitle,
      sourceChoiceId: choice.id,
      sourceChoiceText: choice.text,
      sourceActorId: 'player',
      affectedEntityIds: [
        'player',
        ...(targetNpc ? [targetNpc.id] : []),
        ...(currentRegion && outcome.worldChanges ? [currentRegion.id] : []),
      ],
      parentConsequenceIds: [],
      effectType: outcome.worldChanges
        ? 'WORLD'
        : targetNpc
        ? 'NPC'
        : outcome.scheduleConsequence || choice.followUpEventId
        ? 'FUTURE_HISTORY'
        : 'PLAYER',
      summary: `${eventTitle}: ${choice.text}`,
      stateChanges: [
        ...layers.playerEffects,
        ...layers.careerAndResourceEffects,
        ...layers.npcEffects,
        ...layers.relationshipEffects,
        ...layers.worldAndFactionEffects,
      ],
      createdWorldMonth: state.tick,
      effectiveWorldMonth: outcome.scheduleConsequence
        ? state.tick + outcome.scheduleConsequence.delayMonths
        : state.tick,
      status: outcome.scheduleConsequence ? 'PENDING' : 'APPLIED',
      visibility: 'KNOWN_TO_PLAYER',
    };
    state.causalConsequenceLedger.unshift(consequenceEntry);
    if (state.causalConsequenceLedger.length > 120) {
      state.causalConsequenceLedger.length = 120;
    }

    if (state.worldGenesis) {
      state.worldGenesis.diagnosticsCounters.appliedConsequencesCount += 1;
    }

    return layers;
  }

  // ============================================================================
  // SECTION 38: EXISTING SAVE REPAIR & MIGRATION
  // ============================================================================

  public static repairAndMigrateSaveState(state: GameState): void {
    // 1. Run World Genesis if save is from Phase < 8.6 or has fewer than 80 NPCs
    if (!state.worldGenesis || state.npcs.length < 80) {
      this.runWorldGenesis(state);
    } else {
      const validation = this.validateAndRepairWorldState(state);
      state.worldGenesis.diagnosticsCounters.invalidNpcReferencesRepaired +=
        validation.repairedCount;
    }

    // 2. Sanitize Historical Life Logs (translate any CJK & repair any unresolved placeholder)
    for (const log of state.lifeLog || []) {
      log.title = this.resolveAndValidateText(state, log.title, log.actorBindings);
      log.detail = this.resolveAndValidateText(state, log.detail, log.actorBindings);
      if (log.outcomeText) {
        log.outcomeText = this.resolveAndValidateText(state, log.outcomeText, log.actorBindings);
      }
      if (log.decisionText) {
        log.decisionText = this.resolveAndValidateText(state, log.decisionText, log.actorBindings);
      }
    }

    // 3. Validate Scheduled Consequences against dead/missing NPCs
    for (const sc of state.scheduledConsequences || []) {
      if (!sc.resolved && sc.requiredAliveNpcId) {
        const npc = state.npcs.find((n) => n.id === sc.requiredAliveNpcId);
        if (!npc || !npc.alive) {
          sc.resolved = true;
          sc.cancelledReason = npc
            ? `${npc.name} เสียชีวิตก่อนถึงกำหนดนัดหมาย`
            : 'ข้อมูลบุคคลที่อ้างอิงไม่สมบูรณ์';
        }
      }
    }

    // 4. Repair Pending Event if present
    if (state.pendingEvent) {
      const pe = state.pendingEvent;
      const targetNpc = pe.targetNpcId
        ? state.npcs.find((n) => n.id === pe.targetNpcId && n.alive)
        : undefined;
      pe.title = this.resolveAndValidateText(state, pe.title, pe.actorBindings, targetNpc);
      pe.renderedDescription = this.resolveAndValidateText(
        state,
        pe.renderedDescription,
        pe.actorBindings,
        targetNpc
      );
      for (const ec of pe.choices) {
        ec.choice.text = this.resolveAndValidateText(
          state,
          ec.choice.text,
          pe.actorBindings,
          targetNpc
        );
        ec.choice.shortTermPreview = this.resolveAndValidateText(
          state,
          ec.choice.shortTermPreview,
          pe.actorBindings,
          targetNpc
        );
        ec.choice.longTermPreview = this.resolveAndValidateText(
          state,
          ec.choice.longTermPreview,
          pe.actorBindings,
          targetNpc
        );
      }
    }
  }
}
