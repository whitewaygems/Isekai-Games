import {
  FactionState,
  GameState,
  Gender,
  LifeRarity,
  NPCEntity,
  NPCPersonalityTrait,
  NPCRelationshipMemoryEntry,
  NPCRelationshipRole,
  NPCRelationshipTag,
  RankTier
} from '../types/game';
import { SeededRNG } from '../utils/rng';
import {
  THAI_HUNTER_NAMES,
  THAI_ISEKAI_NAMES,
  generateDeterministicNpcThaiName
} from '../data/common';
import { INITIAL_WORLD_REGIONS } from '../data/livingWorldCatalog';
import { CharacterEngine } from './CharacterEngine';
import { CulturalNamingEngine } from './CulturalNamingEngine';
import { getDefaultNamingCultureForWorld, getNamingCultureProfile } from '../data/culturalNamingCatalog';

const PERSONALITY_POOL: NPCPersonalityTrait[] = [
  'ทะเยอทะยาน',
  'รักครอบครัว',
  'นักวิชาการ',
  'รอบคอบ',
  'แสวงหาความมั่งคั่ง',
  'กล้าหาญเสียสละ',
  'ภักดีต่อองค์กร',
  'เด็ดขาดไร้ปรานี'
];

export class RelationshipEngine {
  /**
   * PHASE 9.2.1 (Section 6): Monotonically increasing NPC sequence allocator.
   * Never reuses an ID of any living or dead NPC.
   */
  public static allocateNextNpcId(state: GameState, prefix = 'npc_dyn'): string {
    const existingIds = new Set<string>();
    for (const n of state.npcs || []) existingIds.add(n.id);
    if (state.npcRegistry) {
      for (const k of Object.keys(state.npcRegistry)) existingIds.add(k);
    }
    let seq = Math.max(state.nextNpcSequence || 100, (state.npcs?.length || 0) + 10);
    let candidate = `${prefix}_${seq}`;
    while (existingIds.has(candidate)) {
      seq += 1;
      candidate = `${prefix}_${seq}`;
    }
    state.nextNpcSequence = seq + 1;
    return candidate;
  }

  /**
   * Synchronizes state.npcRegistry and state.playerFamily / state.character.family.
   */
  public static syncNpcRegistry(state: GameState): void {
    if (!state.npcRegistry) state.npcRegistry = {};
    for (const npc of state.npcs || []) {
      state.npcRegistry[npc.id] = npc;
    }
    const isGen2Plus = (state.generationNumber || 1) > 1;
    const father = isGen2Plus
      ? state.npcs.find((n) => n.role === 'parent' && n.gender === 'male')
      : state.npcs.find((n) => n.id === 'npc_parent_1') ||
        state.npcs.find((n) => n.role === 'parent' && n.gender === 'male' && !n.id.startsWith('npc_family_elder'));
    const mother = isGen2Plus
      ? state.npcs.find((n) => n.role === 'parent' && n.gender === 'female' && n.id !== father?.id)
      : state.npcs.find((n) => n.id === 'npc_parent_2' && n.id !== father?.id) ||
        state.npcs.find((n) => n.role === 'parent' && n.gender === 'female' && n.id !== father?.id && !n.id.startsWith('npc_family_elder'));
    const siblings = state.npcs
      .filter((n) => n.role === 'sibling' && n.id !== father?.id && n.id !== mother?.id)
      .map((n) => n.id);
    const guardian =
      state.npcs.find((n) => n.id === 'npc_guardian_1' || n.functionalArchetype === 'GUARDIAN') ||
      state.npcs.find((n) => n.id === 'npc_family_elder_1');

    const familyLinks = {
      fatherId: father ? father.id : null,
      motherId: mother ? mother.id : null,
      siblingIds: siblings,
      guardianId: guardian
        ? guardian.id
        : father && father.alive
        ? father.id
        : mother && mother.alive
        ? mother.id
        : null
    };
    state.playerFamily = familyLinks;
    if (state.character) {
      state.character.family = { ...familyLinks, siblingIds: [...familyLinks.siblingIds] };
    }
  }

  /**
   * Generates Tier 1 Important NPCs (Family, Childhood Friend, 4 Same-Generation Rivals, Faction Leaders)
   * and Tier 2 Background NPCs (42 NPCs across regions & factions).
   */
  public static generateInitialFamilyAndPeers(state: GameState, rng: SeededRNG): NPCEntity[] {
    const world = state.character.world;
    const factions = state.world.factions;
    const regions = state.world.regions || INITIAL_WORLD_REGIONS[world];
    const city = state.world.primaryCityName;

    const npcs: NPCEntity[] = [];
    let seq = 1;
    const usedFullNames = new Set<string>();
    const familyGivenNames = new Set<string>();
    const worldId = state.worldId || state.world.worldId || `world_${world}`;
    const defaultRegionId =
      regions[0]?.id || (world === 'isekai' ? 'reg_isekai_royal_capital' : 'reg_hunter_neo_bangkok');

    const playerCultureId =
      state.character.namingCultureId ||
      getDefaultNamingCultureForWorld(world, state.character.race, defaultRegionId);
    const playerProfile = getNamingCultureProfile(playerCultureId);

    if (state.character.name) {
      usedFullNames.add(state.character.name.trim());
    }
    if (state.character.givenName) {
      familyGivenNames.add(state.character.givenName.trim());
    } else if (state.character.name) {
      const parts = state.character.name.trim().split(/\s+/);
      if (parts[0]) familyGivenNames.add(parts[0]);
    }

    const familySurname =
      state.character.familyName ||
      (() => {
        const playerParts = (state.character.name || '').trim().split(/\s+/);
        if (playerParts.length >= 2) {
          return playerProfile.nameOrder === 'FAMILY_NAME_FIRST'
            ? playerParts[0]
            : playerParts[playerParts.length - 1];
        }
        return playerProfile.familyNames[0];
      })();

    const isOrphan = (state.character.familyBackground || '').includes('กำพร้า');
    const playerFamilyId = state.character.familyId || 'fam_player_origin';
    state.character.familyId = playerFamilyId;

    // =====================================================
    // 1. FAMILY & CHILDHOOD FRIEND (Tier 1, Known to Player)
    // =====================================================
    const fatherNameObj = generateDeterministicNpcThaiName({
      world,
      gender: 'male',
      worldSeed: state.seed,
      npcId: 'npc_parent_1',
      sequenceIndex: seq++,
      usedFullNames,
      usedGivenNamesInScope: familyGivenNames,
      forcedSurname: familySurname,
      namingCultureId: playerCultureId,
      race: state.character.race,
      birthRegionId: defaultRegionId
    });

    // Mother gets her own authentic maiden surname from the same culture first, then applies cultural marriage surname rules
    const motherMaidenObj = generateDeterministicNpcThaiName({
      world,
      gender: 'female',
      worldSeed: state.seed + 17,
      npcId: 'npc_parent_2',
      sequenceIndex: seq++,
      usedFullNames: new Set<string>(),
      usedGivenNamesInScope: familyGivenNames,
      namingCultureId: playerCultureId,
      race: state.character.race,
      birthRegionId: defaultRegionId
    });

    const father: NPCEntity = {
      id: 'npc_parent_1',
      name: fatherNameObj.fullName,
      gender: 'male',
      ageMonths: rng.nextInt(24, 34) * 12,
      maxLifespanMonths: rng.nextInt(72, 92) * 12,
      role: 'parent',
      functionalArchetype: 'PARENT',
      affection: rng.nextInt(68, 92),
      trust: rng.nextInt(72, 92),
      stats: {
        power: rng.nextInt(25, 58),
        int: rng.nextInt(32, 70),
        vit: rng.nextInt(38, 75),
        wealth: rng.nextInt(100, 380),
        fame: rng.nextInt(10, 35),
        health: isOrphan ? 0 : 92
      },
      traits: ['ผู้ปกครองที่ทุ่มเท'],
      personalityTraits: ['รักครอบครัว', 'รอบคอบ'],
      careerId: 'parent_career',
      careerName: world === 'isekai' ? 'หัวหน้าครอบครัวแห่งเอลโดรา' : 'เสาหลักครอบครัว',
      careerHistory: [world === 'isekai' ? 'หัวหน้าครอบครัวแห่งเอลโดรา' : 'เสาหลักครอบครัว'],
      rank: world === 'isekai' ? 'E' : 'NONE',
      factionId: factions[0].id,
      factionName: factions[0].name,
      goals: 'ดูแลครอบครัวและส่งเสียบุตรให้เติบโตอย่างมั่นคง',
      shortTermGoal: 'ทำงานสะสมทุนทรัพย์ให้ครอบครัว',
      longTermGoal: 'เห็นบุตรหลานประสบความสำเร็จในชีวิต',
      memory: [
        {
          tick: 0,
          ageYears: 0,
          summary: isOrphan
            ? `บิดาผู้ล่วงลับของ ${state.character.name}`
            : `ต้อนรับการถือกำเนิดของ ${state.character.name} ด้วยความปิติยินดี`,
          tag: 'birth',
          eventId: 'init_birth'
        }
      ],
      relationshipTags: ['Family', 'Benefactor'],
      relationshipMemories: [],
      alive: !isOrphan,
      deathCause: isOrphan ? 'เสียชีวิตตั้งแต่ผู้เล่นยังเล็ก' : undefined,
      location: city,
      inParty: false,
      tier: 1,
      knownToPlayer: true,
      potentialRevealedToPlayer: true,
      race: state.character.race,
      familyBackground: state.character.familyBackground,
      rarity: 'Common',
      hiddenPotential: 62,
      awakened: world === 'isekai',
      age12MilestoneEvaluated: true,
      spouseId: 'npc_parent_2',
      childrenIds: []
    };
    CulturalNamingEngine.applyCulturalIdentityToNpc(
      father,
      {
        givenName: fatherNameObj.givenName,
        familyName: fatherNameObj.surname,
        displayName: fatherNameObj.fullName,
        namingCultureId: fatherNameObj.namingCultureId,
        cultureId: fatherNameObj.cultureId,
        nationalityId: fatherNameObj.nationalityId,
        birthRegionId: fatherNameObj.birthRegionId,
        currentResidenceId: fatherNameObj.currentResidenceId,
        nameOrder: fatherNameObj.nameOrder,
        surnameInheritanceRule: fatherNameObj.surnameInheritanceRule,
        parentCultureIds: fatherNameObj.parentCultureIds,
        namingOriginNote: fatherNameObj.namingOriginNote
      },
      worldId,
      world,
      playerFamilyId
    );

    const mother: NPCEntity = {
      id: 'npc_parent_2',
      name: motherMaidenObj.fullName,
      gender: 'female',
      ageMonths: rng.nextInt(22, 32) * 12,
      maxLifespanMonths: rng.nextInt(75, 95) * 12,
      role: 'parent',
      functionalArchetype: 'PARENT',
      affection: rng.nextInt(72, 96),
      trust: rng.nextInt(76, 96),
      stats: {
        power: rng.nextInt(20, 52),
        int: rng.nextInt(38, 76),
        vit: rng.nextInt(38, 75),
        wealth: rng.nextInt(100, 360),
        fame: rng.nextInt(8, 30),
        health: isOrphan ? 0 : 94
      },
      traits: ['จิตใจโอบอ้อมอารี'],
      personalityTraits: ['รักครอบครัว', 'นักวิชาการ'],
      careerId: 'parent_career_2',
      careerName: world === 'isekai' ? 'ผู้ดูแลเรือนและสมุนไพร' : 'ผู้ดูแลครอบครัว',
      careerHistory: [world === 'isekai' ? 'ผู้ดูแลเรือนและสมุนไพร' : 'ผู้ดูแลครอบครัว'],
      rank: 'NONE',
      factionId: factions[0].id,
      factionName: factions[0].name,
      goals: 'ปกป้องความสุขและสุขภาพของทุกคนในบ้าน',
      shortTermGoal: 'ดูแลสุขภาพสมาชิกในบ้าน',
      longTermGoal: 'สร้างครอบครัวที่อบอุ่นและปลอดภัย',
      memory: [
        {
          tick: 0,
          ageYears: 0,
          summary: isOrphan
            ? `มารดาผู้ล่วงลับของ ${state.character.name}`
            : `อุ้ม ${state.character.name} ในอ้อมแขนตั้งแต่วันแรกที่ลืมตาดูโลก`,
          tag: 'birth',
          eventId: 'init_birth'
        }
      ],
      relationshipTags: ['Family', 'Benefactor'],
      relationshipMemories: [],
      alive: !isOrphan,
      deathCause: isOrphan ? 'เสียชีวิตตั้งแต่ผู้เล่นยังเล็ก' : undefined,
      location: city,
      inParty: false,
      tier: 1,
      knownToPlayer: true,
      potentialRevealedToPlayer: true,
      race: state.character.race,
      familyBackground: state.character.familyBackground,
      rarity: 'Common',
      hiddenPotential: 60,
      awakened: false,
      age12MilestoneEvaluated: true,
      spouseId: 'npc_parent_1',
      childrenIds: []
    };
    CulturalNamingEngine.applyCulturalIdentityToNpc(
      mother,
      {
        givenName: motherMaidenObj.givenName,
        familyName: motherMaidenObj.surname,
        displayName: motherMaidenObj.fullName,
        namingCultureId: motherMaidenObj.namingCultureId,
        cultureId: motherMaidenObj.cultureId,
        nationalityId: motherMaidenObj.nationalityId,
        birthRegionId: motherMaidenObj.birthRegionId,
        currentResidenceId: motherMaidenObj.currentResidenceId,
        nameOrder: motherMaidenObj.nameOrder,
        surnameInheritanceRule: motherMaidenObj.surnameInheritanceRule,
        parentCultureIds: motherMaidenObj.parentCultureIds,
        namingOriginNote: motherMaidenObj.namingOriginNote
      },
      worldId,
      world,
      playerFamilyId
    );
    mother.maidenFamilyName = motherMaidenObj.surname;
    CulturalNamingEngine.applyMarriageSurnameRule(mother, familySurname, playerCultureId);
    usedFullNames.add(mother.name);
    father.spouseName = mother.name;
    mother.spouseName = father.name;
    npcs.push(father, mother);

    // If orphan, create a dedicated living Guardian (npc_guardian_1) so guardian events work while parents remain deceased
    const siblingIds: string[] = [];
    let guardianId: string | null = father.alive ? father.id : mother.alive ? mother.id : null;
    if (isOrphan) {
      const gGender: Gender = rng.chance(0.5) ? 'male' : 'female';
      const guardianNameObj = generateDeterministicNpcThaiName({
        world,
        gender: gGender,
        worldSeed: state.seed,
        npcId: 'npc_guardian_1',
        sequenceIndex: seq++,
        usedFullNames,
        usedGivenNamesInScope: familyGivenNames,
        namingCultureId: playerCultureId,
        race: state.character.race,
        birthRegionId: defaultRegionId
      });
      const guardianNpc: NPCEntity = {
        id: 'npc_guardian_1',
        name: guardianNameObj.fullName,
        gender: gGender,
        ageMonths: rng.nextInt(36, 54) * 12,
        maxLifespanMonths: rng.nextInt(75, 94) * 12,
        role: 'patron',
        functionalArchetype: 'GUARDIAN',
        affection: rng.nextInt(62, 85),
        trust: rng.nextInt(65, 88),
        stats: {
          power: rng.nextInt(22, 48),
          int: rng.nextInt(40, 72),
          vit: rng.nextInt(35, 68),
          wealth: rng.nextInt(80, 260),
          fame: rng.nextInt(10, 30),
          health: 90
        },
        traits: ['ผู้ปกครองอุปถัมภ์'],
        personalityTraits: ['รักครอบครัว', 'รอบคอบ'],
        careerId: 'guardian_caretaker',
        careerName: world === 'isekai' ? 'ผู้ดูแลสถานรับเลี้ยงและผู้อุปถัมภ์' : 'ผู้ปกครองอุปถัมภ์',
        careerHistory: [world === 'isekai' ? 'ผู้ดูแลสถานรับเลี้ยงและผู้อุปถัมภ์' : 'ผู้ปกครองอุปถัมภ์'],
        rank: 'NONE',
        factionId: factions[0].id,
        factionName: factions[0].name,
        goals: `ดูแลและอบรม ${state.character.name} ให้เติบโตอย่างปลอดภัย`,
        shortTermGoal: 'ดูแลความเป็นอยู่ของเด็กในความดูแล',
        longTermGoal: 'ส่งเสียให้เด็กในอุปถัมภ์พึ่งพาตนเองได้',
        memory: [
          {
            tick: 0,
            ageYears: 0,
            summary: `รับดูแล ${state.character.name} ในฐานะผู้ปกครองอุปถัมภ์`,
            tag: 'guardian_care',
            eventId: 'init_birth'
          }
        ],
        relationshipTags: ['Family', 'Benefactor'],
        relationshipMemories: [],
        alive: true,
        location: city,
        inParty: false,
        tier: 1,
        knownToPlayer: true,
        potentialRevealedToPlayer: true,
        race: state.character.race,
        familyBackground: state.character.familyBackground,
        rarity: 'Common',
        hiddenPotential: 58,
        awakened: false,
        age12MilestoneEvaluated: true
      };
      CulturalNamingEngine.applyCulturalIdentityToNpc(
        guardianNpc,
        {
          givenName: guardianNameObj.givenName,
          familyName: guardianNameObj.surname,
          displayName: guardianNameObj.fullName,
          namingCultureId: guardianNameObj.namingCultureId,
          cultureId: guardianNameObj.cultureId,
          nationalityId: guardianNameObj.nationalityId,
          birthRegionId: guardianNameObj.birthRegionId,
          currentResidenceId: guardianNameObj.currentResidenceId,
          nameOrder: guardianNameObj.nameOrder,
          surnameInheritanceRule: guardianNameObj.surnameInheritanceRule,
          parentCultureIds: guardianNameObj.parentCultureIds,
          namingOriginNote: guardianNameObj.namingOriginNote
        },
        worldId,
        world,
        'fam_guardian_origin'
      );
      npcs.push(guardianNpc);
      guardianId = guardianNpc.id;
    }

    // 3. Sibling (75% chance) — inherits family surname from parents & starts unawakened (age 1-4 < 12)!
    if (rng.chance(0.75)) {
      const sibGender: Gender = rng.chance(0.5) ? 'male' : 'female';
      const sibNameRes = CulturalNamingEngine.resolveChildNamingFromParents({
        worldType: world,
        gender: sibGender,
        worldSeed: state.seed,
        childCharacterId: 'npc_sibling_1',
        sequenceIndex: seq++,
        father,
        mother,
        race: state.character.race,
        birthRegionId: defaultRegionId,
        usedFullNames,
        usedFamilyGivenNames: familyGivenNames
      });
      const sib: NPCEntity = {
        id: 'npc_sibling_1',
        name: sibNameRes.displayName,
        gender: sibGender,
        ageMonths: rng.nextInt(1, 4) * 12,
        maxLifespanMonths: rng.nextInt(76, 96) * 12,
        role: 'sibling',
        functionalArchetype: 'SIBLING',
        affection: rng.nextInt(48, 82),
        trust: rng.nextInt(48, 82),
        stats: {
          power: rng.nextInt(10, 22),
          int: rng.nextInt(15, 35),
          vit: rng.nextInt(15, 35),
          wealth: 25,
          fame: 2,
          health: 98
        },
        traits: ['พี่น้องร่วมสายเลือด'],
        personalityTraits: [rng.pick(PERSONALITY_POOL), 'รักครอบครัว'],
        careerId: 'career_child',
        careerName: 'พี่น้องวัยเยาว์',
        careerHistory: ['พี่น้องวัยเยาว์'],
        rank: 'NONE',
        factionId: factions[0].id,
        factionName: factions[0].name,
        goals: 'เติบโตและสร้างชื่อเสียงให้ตระกูล',
        shortTermGoal: 'เรียนรู้พื้นฐานและฝึกฝนตนเอง',
        longTermGoal: 'สร้างชื่อเสียงให้ครอบครัวภาคภูมิใจ',
        memory: [],
        relationshipTags: ['Family'],
        relationshipMemories: [],
        parentIds: ['npc_parent_1', 'npc_parent_2'],
        alive: true,
        location: city,
        inParty: false,
        tier: 1,
        knownToPlayer: true,
        potentialRevealedToPlayer: false,
        race: state.character.race,
        familyBackground: state.character.familyBackground,
        rarity: rng.pick(['Common', 'Uncommon', 'Rare']),
        hiddenPotential: rng.nextInt(55, 86),
        awakened: false,
        age12MilestoneEvaluated: false,
        powerStatusCode: 'UNAWAKENED'
      };
      CulturalNamingEngine.applyCulturalIdentityToNpc(
        sib,
        sibNameRes,
        worldId,
        world,
        playerFamilyId
      );
      father.childrenIds?.push(sib.id);
      mother.childrenIds?.push(sib.id);
      siblingIds.push(sib.id);
      npcs.push(sib);
    }

    // 4. Childhood Friend (starts at age 0 < 12, unawakened!)
    const friendGender: Gender = world === 'hunter' ? 'male' : rng.chance(0.5) ? 'male' : 'female';
    const friendRace = world === 'isekai' ? 'มนุษย์' : 'มนุษย์ยุคใหม่';
    const friendNameObj = generateDeterministicNpcThaiName({
      world,
      gender: friendGender,
      worldSeed: state.seed,
      npcId: 'npc_friend_1',
      sequenceIndex: seq++,
      usedFullNames,
      usedGivenNamesInScope: familyGivenNames,
      race: friendRace,
      birthRegionId: defaultRegionId
    });
    const friendNpc: NPCEntity = {
      id: 'npc_friend_1',
      name: friendNameObj.fullName,
      gender: friendGender,
      ageMonths: 0,
      maxLifespanMonths: rng.nextInt(76, 95) * 12,
      role: 'friend',
      functionalArchetype: 'FRIEND',
      affection: rng.nextInt(45, 72),
      trust: rng.nextInt(45, 75),
      stats: {
        power: rng.nextInt(10, 20),
        int: rng.nextInt(16, 34),
        vit: rng.nextInt(16, 34),
        wealth: 35,
        fame: 3,
        health: 96
      },
      traits: ['เพื่อนสมัยเด็ก'],
      personalityTraits: ['กล้าหาญเสียสละ', 'ภักดีต่อองค์กร'],
      careerId: 'career_child',
      careerName: 'เพื่อนวัยเยาว์',
      careerHistory: ['เพื่อนวัยเยาว์'],
      rank: 'NONE',
      factionId: factions[1].id,
      factionName: factions[1].name,
      goals: world === 'isekai' ? 'เป็นนักผจญภัยระดับแนวหน้า' : 'ก้าวขึ้นเป็นผู้มีอิทธิพลในยุคเกต',
      shortTermGoal: 'ฝึกฝนร่างกายและเรียนรู้โลกกว้าง',
      longTermGoal: world === 'isekai' ? 'พิชิตเขาวงกตระดับสูง' : 'ก่อตั้งกิลด์ฮันเตอร์ของตนเอง',
      memory: [],
      relationshipTags: ['Friend'],
      relationshipMemories: [],
      alive: true,
      location: city,
      inParty: false,
      combatRole: 'Tank',
      tier: 1,
      knownToPlayer: true,
      potentialRevealedToPlayer: false,
      race: friendRace,
      familyBackground: world === 'isekai' ? 'บุตรช่างตีเหล็กในเมืองหลวง' : 'ครอบครัวชนชั้นกลาง',
      rarity: 'Rare',
      hiddenPotential: rng.nextInt(68, 90),
      awakened: false,
      age12MilestoneEvaluated: false,
      powerStatusCode: 'UNAWAKENED'
    };
    CulturalNamingEngine.applyCulturalIdentityToNpc(
      friendNpc,
      {
        givenName: friendNameObj.givenName,
        familyName: friendNameObj.surname,
        displayName: friendNameObj.fullName,
        namingCultureId: friendNameObj.namingCultureId,
        cultureId: friendNameObj.cultureId,
        nationalityId: friendNameObj.nationalityId,
        birthRegionId: friendNameObj.birthRegionId,
        currentResidenceId: friendNameObj.currentResidenceId,
        nameOrder: friendNameObj.nameOrder,
        surnameInheritanceRule: friendNameObj.surnameInheritanceRule,
        parentCultureIds: friendNameObj.parentCultureIds,
        namingOriginNote: friendNameObj.namingOriginNote
      },
      worldId,
      world,
      'fam_friend_1'
    );
    npcs.push(friendNpc);

    // =====================================================
    // 2. PHASE 4 SECTION 6: 4 SAME-GENERATION RIVALS (Born in Year 0)
    // =====================================================
    const rivalConfigs: {
      id: string;
      archetype: string;
      backgrounds: Record<'isekai' | 'hunter', string>;
      goals: Record<'isekai' | 'hunter', string>;
      longGoals: Record<'isekai' | 'hunter', string>;
      personalities: NPCPersonalityTrait[];
      initialAffection: number;
      initialTrust: number;
      tags: NPCRelationshipTag[];
      combatRole: NPCEntity['combatRole'];
      rarityPool: LifeRarity[];
      potRange: [number, number];
    }[] = [
      {
        id: 'npc_rival_1',
        archetype: 'อัจฉริยะตระกูลใหญ่ผู้ทะเยอทะยาน',
        backgrounds: {
          isekai: 'ทายาทตระกูลขุนนางอัศวินชั้นสูง',
          hunter: 'ทายาทตระกูลผู้บริหารกิลด์ใหญ่'
        },
        goals: {
          isekai: `ก้าวข้าม ${state.character.name} และเป็นอันดับหนึ่งของรุ่น`,
          hunter: `ทำสถิติตื่นพลังและเลื่อนแรงก์เหนือกว่า ${state.character.name}`
        },
        longGoals: {
          isekai: 'ก้าวขึ้นเป็นแม่ทัพสูงสุดหรือนักผจญภัย Rank S',
          hunter: 'ขึ้นเป็นหัวหน้ากิลด์อันดับหนึ่งของประเทศ'
        },
        personalities: ['ทะเยอทะยาน', 'เด็ดขาดไร้ปรานี'],
        initialAffection: rng.nextInt(-18, 8),
        initialTrust: rng.nextInt(10, 30),
        tags: ['Rival'],
        combatRole: 'Fighter',
        rarityPool: ['Rare', 'Epic', 'Legendary'],
        potRange: [74, 96]
      },
      {
        id: 'npc_rival_2',
        archetype: 'สหายคู่แข่งผู้เปี่ยมคุณธรรม',
        backgrounds: {
          isekai: 'บุตรนักรบผู้พิทักษ์ชายแดน',
          hunter: 'บุตรเจ้าหน้าที่หน่วยกู้ภัยสมาคม'
        },
        goals: {
          isekai: 'ฝึกฝนวิชาดาบและปกป้องผู้บริสุทธิ์เคียงข้างสหายร่วมรุ่น',
          hunter: 'ใช้พลังปกป้องเมืองจากดันเจี้ยนเบรกและแข่งขันอย่างขาวสะอาด'
        },
        longGoals: {
          isekai: 'เป็นอัศวินศักดิ์สิทธิ์ผู้พิทักษ์ราชอาณาจักร',
          hunter: 'เป็นผู้บัญชาการหน่วยป้องกันเกตระดับประเทศ'
        },
        personalities: ['กล้าหาญเสียสละ', 'ภักดีต่อองค์กร'],
        initialAffection: rng.nextInt(20, 42),
        initialTrust: rng.nextInt(30, 55),
        tags: ['Rival', 'Friend'],
        combatRole: 'Tank',
        rarityPool: ['Uncommon', 'Rare', 'Epic'],
        potRange: [64, 88]
      },
      {
        id: 'npc_rival_3',
        archetype: 'ปราชญ์และนักยุทธศาสตร์อัจฉริยะ',
        backgrounds: {
          isekai: 'ศิษย์สายตรงแห่งหอคอยศิลาดารา',
          hunter: 'เยาวชนทุนวิจัยศูนย์วิทยาศาสตร์โนวาอีเธอร์'
        },
        goals: {
          isekai: 'ค้นคว้าศาสตร์เวทมนตร์โบราณและวงจรธาตุขั้นสูงสุด',
          hunter: 'ไขความลับของรอยแยกมิติและบริหารเครือข่ายพลังงานอีเธอร์'
        },
        longGoals: {
          isekai: 'ก้าวขึ้นเป็นเจ้าหอคอยมหาปราชญ์ศิลาดารา',
          hunter: 'ก้าวขึ้นเป็นผู้นำฝ่ายวิจัยสมาคมหรือผู้บริหารระดับสูง'
        },
        personalities: ['นักวิชาการ', 'รอบคอบ'],
        initialAffection: rng.nextInt(5, 25),
        initialTrust: rng.nextInt(20, 45),
        tags: ['Rival'],
        combatRole: 'Mage',
        rarityPool: ['Rare', 'Epic'],
        potRange: [66, 92]
      },
      {
        id: 'npc_rival_4',
        archetype: 'นักแสวงโชคผู้สู้ชีวิตจากชนชั้นล่าง',
        backgrounds: {
          isekai: 'เด็กกำพร้าจากตรอกการค้าเมืองท่าซิลแวน',
          hunter: 'เยาวชนสู้ชีวิตจากเขตหุบเขาเหมืองอีเธอร์'
        },
        goals: {
          isekai: 'สร้างความมั่งคั่งและพลิกชะตาชีวิตด้วยสองมือของตนเอง',
          hunter: 'คว้าโอกาสในยุคเกตเพื่อหลุดพ้นจากความยากจน'
        },
        longGoals: {
          isekai: 'เป็นเจ้าสัวหอการค้าหรือผู้นำกิลด์อิสระ',
          hunter: 'สร้างอาณาจักรธุรกิจยุทธภัณฑ์และกิลด์แนวหน้า'
        },
        personalities: ['แสวงหาความมั่งคั่ง', 'ทะเยอทะยาน'],
        initialAffection: rng.nextInt(-5, 20),
        initialTrust: rng.nextInt(15, 40),
        tags: ['Rival'],
        combatRole: 'Ranger',
        rarityPool: ['Common', 'Uncommon', 'Rare', 'Epic'],
        potRange: [54, 92]
      }
    ];

    const rivalIds: string[] = [];
    for (let i = 0; i < rivalConfigs.length; i++) {
      const cfg = rivalConfigs[i];
      const rGender: Gender = i % 2 === 0 ? 'male' : 'female';
      const rRarity = rng.pick(cfg.rarityPool);
      const rFac = factions[(i + 1) % factions.length] || factions[0];
      const rRegObj = regions[i % regions.length];
      const rReg = rRegObj?.name || city;
      const rRegId = rRegObj?.id || defaultRegionId;
      const rivalRace =
        world === 'isekai'
          ? rng.pick(['มนุษย์', 'เอลฟ์', 'คนแคระ', 'เผ่าสมิง'])
          : 'มนุษย์ยุคใหม่';
      const rivalNameObj = generateDeterministicNpcThaiName({
        world,
        gender: rGender,
        worldSeed: state.seed,
        npcId: cfg.id,
        sequenceIndex: seq++,
        usedFullNames,
        race: rivalRace,
        birthRegionId: rRegId
      });

      const rivalNpc: NPCEntity = {
        id: cfg.id,
        name: rivalNameObj.fullName,
        gender: rGender,
        ageMonths: 0, // Born in exact same year as player (Section 6) — unawakened until Age 12!
        maxLifespanMonths: rng.nextInt(76, 96) * 12,
        role: 'rival',
        functionalArchetype: 'RIVAL',
        affection: cfg.initialAffection,
        trust: cfg.initialTrust,
        stats: {
          power: rng.nextInt(11, 22),
          int: rng.nextInt(18, 38),
          vit: rng.nextInt(16, 36),
          wealth: i === 0 ? 140 : i === 3 ? 15 : 65,
          fame: i === 0 ? 8 : 2,
          health: 98
        },
        traits: [cfg.archetype],
        personalityTraits: [...cfg.personalities],
        careerId: 'career_child',
        careerName: 'เยาวชนร่วมรุ่น',
        careerHistory: ['เยาวชนร่วมรุ่น'],
        rank: 'NONE',
        factionId: rFac.id,
        factionName: rFac.name,
        goals: cfg.goals[world],
        shortTermGoal: 'พัฒนาทักษะวัยเยาว์และเตรียมสู่วัยผู้ใหญ่',
        longTermGoal: cfg.longGoals[world],
        memory: [
          {
            tick: 0,
            ageYears: 0,
            summary: `ถือกำเนิดในปีเดียวกับ ${state.character.name} (${cfg.backgrounds[world]})`,
            tag: 'generation_peer',
            eventId: 'init_generation'
          }
        ],
        relationshipTags: [...cfg.tags],
        relationshipMemories: [],
        alive: true,
        location: rReg,
        inParty: false,
        combatRole: cfg.combatRole,
        tier: 1,
        isRival: true,
        knownToPlayer: true,
        potentialRevealedToPlayer: false,
        race: rivalRace,
        familyBackground: cfg.backgrounds[world],
        rarity: rRarity,
        hiddenPotential: rng.nextInt(cfg.potRange[0], cfg.potRange[1]),
        awakened: false,
        age12MilestoneEvaluated: false,
        powerStatusCode: 'UNAWAKENED',
        skills: [],
        lifeHistory: [`ปีที่ 0: ถือกำเนิดในฐานะ ${cfg.backgrounds[world]}`]
      };
      CulturalNamingEngine.applyCulturalIdentityToNpc(
        rivalNpc,
        {
          givenName: rivalNameObj.givenName,
          familyName: rivalNameObj.surname,
          displayName: rivalNameObj.fullName,
          namingCultureId: rivalNameObj.namingCultureId,
          cultureId: rivalNameObj.cultureId,
          nationalityId: rivalNameObj.nationalityId,
          birthRegionId: rivalNameObj.birthRegionId,
          currentResidenceId: rivalNameObj.currentResidenceId,
          nameOrder: rivalNameObj.nameOrder,
          surnameInheritanceRule: rivalNameObj.surnameInheritanceRule,
          parentCultureIds: rivalNameObj.parentCultureIds,
          namingOriginNote: rivalNameObj.namingOriginNote
        },
        worldId,
        world,
        `fam_rival_${i + 1}`
      );
      rivalIds.push(rivalNpc.id);
      npcs.push(rivalNpc);
    }
    state.rivalIds = rivalIds;

    // =====================================================
    // 3. FACTION & GUILD LEADERS (Tier 1 Important NPCs)
    // =====================================================
    for (let fIdx = 0; fIdx < factions.length; fIdx++) {
      const fac = factions[fIdx];
      const lGender: Gender = rng.chance(0.55) ? 'male' : 'female';
      const leaderId = `npc_leader_${fac.id}`;
      const leaderRace = world === 'isekai' ? 'มนุษย์' : 'มนุษย์ยุคใหม่';
      const leaderNameObj = generateDeterministicNpcThaiName({
        world,
        gender: lGender,
        worldSeed: state.seed,
        npcId: leaderId,
        sequenceIndex: seq++,
        usedFullNames,
        race: leaderRace,
        birthRegionId: defaultRegionId
      });
      const leaderName = leaderNameObj.fullName;
      const isBeforeGateHunter = world === 'hunter';

      const leaderRank: RankTier = isBeforeGateHunter
        ? 'NONE'
        : fac.type === 'guild' || fac.type === 'kingdom'
        ? 'S'
        : 'A';

      const leaderTitle =
        fac.type === 'kingdom'
          ? `ผู้สำเร็จราชการแห่ง ${fac.name}`
          : fac.type === 'guild'
          ? isBeforeGateHunter
            ? `ผู้อำนวยการก่อตั้ง ${fac.name}`
            : `กิลด์มาสเตอร์แห่ง ${fac.name}`
          : `ประธานบริหาร ${fac.name}`;

      const leaderNpc: NPCEntity = {
        id: leaderId,
        name: leaderName,
        gender: lGender,
        ageMonths: rng.nextInt(32, 52) * 12,
        maxLifespanMonths: rng.nextInt(78, 96) * 12,
        role: 'mentor',
        affection: 0,
        trust: 10,
        stats: {
          power: isBeforeGateHunter ? rng.nextInt(35, 55) : rng.nextInt(88, 118),
          int: rng.nextInt(65, 92),
          vit: rng.nextInt(60, 88),
          wealth: rng.nextInt(600, 1800),
          fame: rng.nextInt(65, 95),
          health: 90
        },
        traits: ['ผู้นำขั้วอำนาจระดับโลก'],
        personalityTraits: ['ทะเยอทะยาน', 'ภักดีต่อองค์กร'],
        careerId: 'faction_leader',
        careerName: leaderTitle,
        careerHistory: [leaderTitle],
        rank: leaderRank,
        factionId: fac.id,
        factionName: fac.name,
        goals: fac.goals?.[0] || `นำพา ${fac.name} สู่ความรุ่งเรือง`,
        shortTermGoal: fac.currentPolicy || 'บริหารความมั่นคงขององค์กร',
        longTermGoal: `ขยายอิทธิพลของ ${fac.name}`,
        memory: [
          {
            tick: 0,
            ageYears: 0,
            summary: `ดำรงตำแหน่งผู้นำสูงสุดของ ${fac.name}`,
            tag: 'faction_leader'
          }
        ],
        relationshipTags: [],
        relationshipMemories: [],
        alive: true,
        location: fac.territory?.[0] || city,
        inParty: false,
        combatRole: 'Fighter',
        tier: 1,
        knownToPlayer: fIdx <= 2,
        potentialRevealedToPlayer: false,
        race: leaderRace,
        familyBackground: 'ชนชั้นนำระดับประเทศ',
        rarity: 'Epic',
        hiddenPotential: rng.nextInt(82, 98),
        awakened: world === 'isekai',
        age12MilestoneEvaluated: world === 'isekai'
      };
      CulturalNamingEngine.applyCulturalIdentityToNpc(
        leaderNpc,
        {
          givenName: leaderNameObj.givenName,
          familyName: leaderNameObj.surname,
          displayName: leaderNameObj.fullName,
          namingCultureId: leaderNameObj.namingCultureId,
          cultureId: leaderNameObj.cultureId,
          nationalityId: leaderNameObj.nationalityId,
          birthRegionId: leaderNameObj.birthRegionId,
          currentResidenceId: leaderNameObj.currentResidenceId,
          nameOrder: leaderNameObj.nameOrder,
          surnameInheritanceRule: leaderNameObj.surnameInheritanceRule,
          parentCultureIds: leaderNameObj.parentCultureIds,
          namingOriginNote: leaderNameObj.namingOriginNote
        },
        worldId,
        world,
        `fam_leader_${fac.id}`
      );

      fac.leaderNpcId = leaderNpc.id;
      fac.leaderName = leaderNpc.name;
      if (!fac.memberNpcIds) fac.memberNpcIds = [];
      if (!fac.memberNpcIds.includes(leaderNpc.id)) {
        fac.memberNpcIds.push(leaderNpc.id);
      }
      npcs.push(leaderNpc);
    }

    // =====================================================
    // 4. TIER 2 BACKGROUND NPCs (42 NPCs across regions & factions)
    // =====================================================
    const bgCount = 42;
    const combatRoles: NonNullable<NPCEntity['combatRole']>[] = [
      'Fighter',
      'Tank',
      'Mage',
      'Healer',
      'Ranger',
      'Support'
    ];
    for (let b = 1; b <= bgCount; b++) {
      const bgGender: Gender = b % 2 === 0 ? 'male' : 'female';
      const bgAgeYears = rng.nextInt(2, 42);
      const fac = factions[b % factions.length] || factions[0];
      const regObj = regions[b % regions.length];
      const reg = regObj?.name || city;
      const regId = regObj?.id || defaultRegionId;
      const isAdult = bgAgeYears >= 15;
      const isAtLeast12 = bgAgeYears >= 12;

      let bgCareer = 'เยาวชนฝึกหัด';
      let bgRank: RankTier = 'NONE';
      if (isAdult) {
        if (world === 'isekai') {
          bgCareer = rng.pick([
            'นักผจญภัยสังกัดกิลด์',
            'พ่อค้าคาราวาน',
            'จอมเวทประจำหอคอย',
            'ทหารรักษาการณ์',
            'ช่างตีเหล็กเวทมนตร์'
          ]);
          bgRank = bgCareer.includes('พ่อค้า') || bgCareer.includes('ช่าง')
            ? 'NONE'
            : rng.pick(['F', 'E', 'D', 'C']);
        } else {
          bgCareer = rng.pick([
            'นักวิจัยพลังงาน',
            'เจ้าหน้าที่ความมั่นคง',
            'วิศวกรโครงสร้าง',
            'นักธุรกิจพาณิชย์',
            'แพทย์ฉุกเฉิน'
          ]);
          bgRank = 'NONE';
        }
      }

      const bgId = `npc_bg_${b}`;
      const bgRace =
        world === 'isekai' ? rng.pick(['มนุษย์', 'เอลฟ์', 'คนแคระ', 'เผ่าสมิง']) : 'มนุษย์ยุคใหม่';
      const bgNameObj = generateDeterministicNpcThaiName({
        world,
        gender: bgGender,
        worldSeed: state.seed,
        npcId: bgId,
        sequenceIndex: seq++,
        usedFullNames,
        race: bgRace,
        birthRegionId: regId
      });
      const bgNpc: NPCEntity = {
        id: bgId,
        name: bgNameObj.fullName,
        gender: bgGender,
        ageMonths: bgAgeYears * 12 + rng.nextInt(0, 11),
        maxLifespanMonths: rng.nextInt(72, 94) * 12,
        role: 'guildmate',
        affection: 0,
        trust: 0,
        stats: {
          power: isAdult ? rng.nextInt(18, 48) : rng.nextInt(8, 18),
          int: rng.nextInt(20, 65),
          vit: rng.nextInt(20, 65),
          wealth: isAdult ? rng.nextInt(40, 320) : 15,
          fame: isAdult ? rng.nextInt(2, 22) : 0,
          health: 95
        },
        traits: [rng.pick(PERSONALITY_POOL)],
        personalityTraits: [rng.pick(PERSONALITY_POOL)],
        careerId: isAdult ? 'bg_career' : 'career_child',
        careerName: bgCareer,
        careerHistory: [bgCareer],
        rank: bgRank,
        factionId: fac.id,
        factionName: fac.name,
        goals: isAdult ? `ก้าวหน้าในอาชีพ ${bgCareer}` : 'เติบโตและเลือกสายอาชีพ',
        shortTermGoal: 'พัฒนาฝีมือและสะสมทุนทรัพย์',
        longTermGoal: 'สร้างความมั่นคงในชีวิต',
        memory: [],
        relationshipTags: [],
        relationshipMemories: [],
        alive: true,
        location: reg,
        inParty: false,
        combatRole: combatRoles[b % combatRoles.length],
        tier: 2,
        knownToPlayer: b <= 4,
        potentialRevealedToPlayer: false,
        race: bgRace,
        familyBackground: 'พลเมืองทั่วไป',
        rarity: rng.pick(['Common', 'Uncommon', 'Rare']),
        hiddenPotential: rng.nextInt(45, 85),
        awakened: world === 'isekai' && isAtLeast12 && bgRank !== 'NONE',
        age12MilestoneEvaluated: world === 'isekai' && isAtLeast12
      };
      CulturalNamingEngine.applyCulturalIdentityToNpc(
        bgNpc,
        {
          givenName: bgNameObj.givenName,
          familyName: bgNameObj.surname,
          displayName: bgNameObj.fullName,
          namingCultureId: bgNameObj.namingCultureId,
          cultureId: bgNameObj.cultureId,
          nationalityId: bgNameObj.nationalityId,
          birthRegionId: bgNameObj.birthRegionId,
          currentResidenceId: bgNameObj.currentResidenceId,
          nameOrder: bgNameObj.nameOrder,
          surnameInheritanceRule: bgNameObj.surnameInheritanceRule,
          parentCultureIds: bgNameObj.parentCultureIds,
          namingOriginNote: bgNameObj.namingOriginNote
        },
        worldId,
        world,
        `fam_bg_${b}`
      );

      if (!fac.memberNpcIds) fac.memberNpcIds = [];
      fac.memberNpcIds.push(bgNpc.id);
      npcs.push(bgNpc);
    }

    state.nextNpcSequence = seq + 10;
    state.playerFamily = {
      fatherId: father.id,
      motherId: mother.id,
      siblingIds,
      guardianId
    };
    state.character.family = {
      fatherId: father.id,
      motherId: mother.id,
      siblingIds: [...siblingIds],
      guardianId
    };
    state.npcRegistry = {};
    for (const n of npcs) {
      state.npcRegistry[n.id] = n;
    }

    return npcs;
  }

  /**
   * Promotes a Background NPC (Tier 2) to Important NPC (Tier 1) while preserving ID and full history.
   */
  public static promoteToTier1(npc: NPCEntity, reason?: string, tick = 0, playerAgeYears = 0): void {
    npc.tier = 1;
    npc.knownToPlayer = true;
    if (!npc.relationshipTags) npc.relationshipTags = [];
    if (!npc.relationshipMemories) npc.relationshipMemories = [];
    if (!npc.careerHistory) npc.careerHistory = [npc.careerName];
    if (!npc.lifeHistory) npc.lifeHistory = [];
    if (reason) {
      npc.memory.unshift({
        tick,
        ageYears: playerAgeYears,
        summary: reason,
        tag: 'tier_promoted'
      });
      npc.lifeHistory.unshift(`ปีที่ ${playerAgeYears}: ${reason}`);
    }
  }

  /**
   * Adds a structured Relationship Memory with Event ID and enforces Section 7 rules:
   * - NPCs remember helped, betrayed, shared_mission, competed, worked_together, caused_loss
   * - Single routine interaction cannot flip an Enemy (<= -50) to Best Friend (>= +50) in one month
   */
  public static recordRelationshipMemory(
    state: GameState,
    npc: NPCEntity,
    eventId: string,
    tag: NPCRelationshipMemoryEntry['tag'],
    summary: string,
    affectionDelta: number,
    trustDelta: number,
    isMajorStoryOutcome = false
  ): void {
    const ageYears = Math.floor(state.character.ageMonths / 12);
    if (!npc.relationshipMemories) npc.relationshipMemories = [];
    if (!npc.relationshipTags) npc.relationshipTags = [];

    // Section 7: Prevent instant Enemy -> Best Friend flip in a single month without major story support
    let clampedAffDelta = affectionDelta;
    if (!isMajorStoryOutcome && npc.affection <= -40 && affectionDelta > 20) {
      clampedAffDelta = 20;
    }

    npc.affection = Math.max(-100, Math.min(100, npc.affection + clampedAffDelta));
    npc.trust = Math.max(-100, Math.min(100, npc.trust + trustDelta));
    npc.knownToPlayer = true;

    const entry: NPCRelationshipMemoryEntry = {
      id: `relmem_${state.tick}_${npc.id}_${npc.relationshipMemories.length + 1}`,
      eventId,
      tick: state.tick,
      ageYears,
      tag,
      summary,
      affectionDelta: clampedAffDelta,
      trustDelta
    };
    npc.relationshipMemories.unshift(entry);
    if (npc.relationshipMemories.length > 25) {
      npc.relationshipMemories.length = 25;
    }

    npc.memory.unshift({
      tick: state.tick,
      ageYears,
      summary,
      tag,
      eventId
    });

    // Update Relationship Tags based on history and affection/trust
    this.syncRelationshipTags(npc, tag);

    if (state.storyMemory) {
      state.storyMemory.relationshipMemory.unshift({
        id: entry.id,
        npcId: npc.id,
        npcName: npc.name,
        npcRole: npc.role,
        tick: state.tick,
        ageYears,
        actionTag: tag,
        affectionDelta: clampedAffDelta,
        summary
      });
    }
  }

  public static syncRelationshipTags(
    npc: NPCEntity,
    latestActionTag?: NPCRelationshipMemoryEntry['tag']
  ): void {
    if (!npc.relationshipTags) npc.relationshipTags = [];
    const addTag = (t: NPCRelationshipTag) => {
      if (!npc.relationshipTags!.includes(t)) npc.relationshipTags!.push(t);
    };
    const removeTag = (t: NPCRelationshipTag) => {
      npc.relationshipTags = npc.relationshipTags!.filter((x) => x !== t);
    };

    const isBloodRelativeOrGuardian =
      npc.role === 'parent' ||
      npc.role === 'sibling' ||
      npc.role === 'child' ||
      npc.functionalArchetype === 'PARENT' ||
      npc.functionalArchetype === 'GUARDIAN' ||
      npc.functionalArchetype === 'SIBLING' ||
      npc.id.startsWith('npc_parent_') ||
      npc.id.startsWith('npc_sibling_') ||
      npc.id.startsWith('npc_child_') ||
      npc.id.startsWith('npc_guardian_') ||
      npc.id.startsWith('npc_family_');

    if (isBloodRelativeOrGuardian) {
      addTag('Family');
      // PHASE 9.2.1 CRITICAL FIX: Blood relatives & family elders must NEVER receive 'Friend', 'Partner', or 'Spouse' tags!
      removeTag('Friend');
      removeTag('Partner');
      removeTag('Spouse');
    } else if (npc.role === 'spouse') {
      addTag('Spouse');
      addTag('Partner');
      addTag('Family');
      removeTag('Friend');
    } else if (npc.role === 'lover') {
      addTag('Partner');
    }

    if (npc.isRival || npc.role === 'rival') {
      addTag('Rival');
    }
    if (latestActionTag === 'helped') {
      addTag('Benefactor');
    }
    if (latestActionTag === 'betrayed' || latestActionTag === 'caused_loss' || npc.affection <= -45) {
      addTag('Enemy');
      removeTag('Friend');
      removeTag('Partner');
    }
    if (!isBloodRelativeOrGuardian && npc.role !== 'spouse') {
      if (npc.affection >= 45 && npc.trust >= 35 && !this.hasUnforgivenBetrayal(npc)) {
        addTag('Friend');
        removeTag('Enemy');
      }
      // Only actual lovers can hold the 'Partner' tag inside this non-spouse branch
      if (
        npc.role === 'lover' &&
        npc.affection >= 75 &&
        npc.trust >= 65 &&
        !this.hasUnforgivenBetrayal(npc)
      ) {
        addTag('Partner');
      } else {
        removeTag('Partner');
      }
    }
  }

  /**
   * Section 7: Even if current affection is positive, an NPC who was betrayed remembers the betrayal
   * and will not easily trust the player on high-stakes decisions unless trust >= 55 after subsequent help.
   */
  public static hasUnforgivenBetrayal(npc: NPCEntity): boolean {
    if (!npc.relationshipMemories || npc.relationshipMemories.length === 0) return false;
    const betrayalIdx = npc.relationshipMemories.findIndex(
      (m) => m.tag === 'betrayed' || m.tag === 'caused_loss'
    );
    if (betrayalIdx === -1) return false;

    // Check if there is a more recent 'helped' memory AND trust has recovered to >= 55
    const moreRecentHelp = npc.relationshipMemories
      .slice(0, betrayalIdx)
      .some((m) => m.tag === 'helped');
    return !(moreRecentHelp && npc.trust >= 55);
  }

  public static interactWithNpc(
    state: GameState,
    npcId: string,
    action: 'talk' | 'gift' | 'spar' | 'toggle_party'
  ): { success: boolean; message: string } {
    const npc = state.npcs.find((n) => n.id === npcId);
    if (!npc) return { success: false, message: 'ไม่พบตัวละครนี้' };
    if (!npc.alive) return { success: false, message: `${npc.name} เสียชีวิตไปแล้ว` };

    const ageYears = Math.floor(state.character.ageMonths / 12);
    npc.knownToPlayer = true;
    if (npc.tier === 2 && npc.affection >= 35) {
      this.promoteToTier1(npc, `สนิทสนมกับ ${state.character.name}`, state.tick, ageYears);
    }

    // Phase 9.4 Section 24: Monthly activity budget & duplicate-action guard (excludes toggle_party)
    if (action !== 'toggle_party') {
      const maxActions = state.currentFocus === 'social' ? 4 : 3;
      if (!state.socialInteractionBudget || state.socialInteractionBudget.worldMonth !== state.tick) {
        state.socialInteractionBudget = {
          worldMonth: state.tick,
          maxMonthlyActions: maxActions,
          usedMonthlyActions: 0,
          performedKeysThisMonth: [],
          perNpcCountThisMonth: {},
        };
      }
      const budget = state.socialInteractionBudget;
      const dedupeKey = `${state.tick}:${npcId}:${action}`;
      if (budget.performedKeysThisMonth.includes(dedupeKey)) {
        return {
          success: false,
          message: `คุณทำกิจกรรมนี้กับ ${npc.name} ไปแล้วในเดือนนี้ กรุณารอเดือนถัดไป`
        };
      }
      if (budget.usedMonthlyActions >= budget.maxMonthlyActions) {
        return {
          success: false,
          message: `โควตากิจกรรมสานสัมพันธ์ประจำเดือนครบแล้ว (${budget.usedMonthlyActions}/${budget.maxMonthlyActions} ครั้ง)`
        };
      }
    }

    const markBudgetUsed = () => {
      if (state.socialInteractionBudget && action !== 'toggle_party') {
        state.socialInteractionBudget.usedMonthlyActions += 1;
        state.socialInteractionBudget.performedKeysThisMonth.push(`${state.tick}:${npcId}:${action}`);
        state.socialInteractionBudget.perNpcCountThisMonth[npcId] =
          (state.socialInteractionBudget.perNpcCountThisMonth[npcId] || 0) + 1;
      }
      npc.lastMetTick = state.tick;
      npc.lastContactedTick = state.tick;
    };

    if (action === 'talk') {
      const summary = `พูดคุยและใช้เวลาดีๆ ร่วมกับ ${state.character.name}`;
      this.recordRelationshipMemory(state, npc, `act_talk_${state.tick}`, 'talk', summary, 5, 4);
      state.character.stats.mood = Math.min(100, state.character.stats.mood + 3);
      if (npc.affection >= 60 && npc.trust >= 55) {
        npc.potentialRevealedToPlayer = true;
      }
      markBudgetUsed();
      return {
        success: true,
        message: `คุณใช้เวลาพูดคุยไถ่ถามสารทุกข์สุกดิบกับ ${npc.name} (ความสัมพันธ์ +5)`
      };
    }

    if (action === 'gift') {
      if (state.character.stats.money < 60) {
        return { success: false, message: 'ต้องใช้เงิน 60 เหรียญในการมอบของขวัญพิเศษ' };
      }
      state.character.stats.money -= 60;
      // Phase 9.4: Diminishing returns on repeated gifting & cannot erase unforgiven betrayal
      const isConsecutive = npc.lastGiftTick !== undefined && state.tick - npc.lastGiftTick <= 3;
      const count = isConsecutive ? (npc.giftDiminishingCount || 0) + 1 : 1;
      npc.giftDiminishingCount = count;
      npc.lastGiftTick = state.tick;
      const affGain = this.hasUnforgivenBetrayal(npc) ? 1 : count >= 3 ? 2 : 8;
      const trustGain = this.hasUnforgivenBetrayal(npc) ? 0 : count >= 3 ? 1 : 5;
      const summary = `ได้รับของขวัญจาก ${state.character.name}`;
      this.recordRelationshipMemory(state, npc, `act_gift_${state.tick}`, 'gift', summary, affGain, trustGain);
      if (npc.affection >= 60 && npc.trust >= 55) {
        npc.potentialRevealedToPlayer = true;
      }
      markBudgetUsed();
      return {
        success: true,
        message:
          count >= 3
            ? `คุณมอบของขวัญให้ ${npc.name} แต่การให้บ่อยเกินไปทำให้ผลตอบรับลดลง (ความสัมพันธ์ +${affGain})`
            : `คุณมอบของขวัญให้ ${npc.name} สร้างความประทับใจที่ดี (ความสัมพันธ์ +${affGain})`
      };
    }

    if (action === 'spar') {
      if (ageYears < 10) {
        return { success: false, message: 'ต้องมีอายุอย่างน้อย 10 ปีจึงจะฝึกซ้อมร่วมกันได้' };
      }
      npc.stats.power = Math.min(135, Math.round((npc.stats.power + 2.5) * 10) / 10);
      state.character.stats.str += 0.6;
      state.character.stats.agi += 0.6;
      state.character.stats.stress += 3;
      CharacterEngine.clampStats(
        state.character.stats,
        ageYears,
        state.character.awakened,
        CharacterEngine.getEffectivePotentialCap(state.character)
      );
      const summary = `แลกเปลี่ยนกระบวนท่าฝึกซ้อมร่วมกับ ${state.character.name}`;
      this.recordRelationshipMemory(
        state,
        npc,
        `act_spar_${state.tick}`,
        'worked_together',
        summary,
        6,
        8
      );
      npc.potentialRevealedToPlayer = true;
      markBudgetUsed();
      return {
        success: true,
        message: `คุณและ ${npc.name} ฝึกซ้อมแลกเปลี่ยนวิชาร่วมกัน พลังของทั้งคู่พัฒนาขึ้น และคุณสัมผัสถึงศักยภาพที่แท้จริงของเขาได้!`
      };
    }

    if (action === 'toggle_party') {
      if (npc.inParty) {
        npc.inParty = false;
        return { success: true, message: `นำ ${npc.name} ออกจากปาร์ตี้สำรวจแล้ว` };
      }
      if (Math.floor(npc.ageMonths / 12) < 15) {
        return { success: false, message: `${npc.name} ยังอายุน้อยเกินกว่าจะร่วมปาร์ตี้ลงดันเจี้ยน` };
      }
      if (typeof npc.injuryRecoveryMonths === 'number' && npc.injuryRecoveryMonths > 0) {
        return {
          success: false,
          message: `${npc.name} กำลังพักฟื้นจากอาการบาดเจ็บ (เหลืออีก ${npc.injuryRecoveryMonths} เดือน) ไม่สามารถร่วมลงดันเจี้ยนได้`
        };
      }
      // Section 7: Check unforgiven betrayal memory before allowing high-trust party invite!
      if (this.hasUnforgivenBetrayal(npc)) {
        return {
          success: false,
          message: `${npc.name} ยังไม่ลืมเหตุการณ์ที่เคยถูกคุณทรยศหรือทอดทิ้งในอดีต จึงปฏิเสธการฝากชีวิตไว้ในปาร์ตี้ของคุณ (ต้องช่วยเหลือและฟื้นฟูความเชื่อใจ Trust >= 55)`
        };
      }
      if (npc.affection < 25 || npc.trust < 20) {
        return {
          success: false,
          message: `ต้องมีความผูกพัน (Affection >= 25) และความเชื่อใจ (Trust >= 20) จึงจะชวนเข้าปาร์ตี้ได้`
        };
      }
      const currentPartyCount = state.npcs.filter((n) => n.alive && n.inParty).length;
      if (currentPartyCount >= 3) {
        return { success: false, message: 'ปาร์ตี้สำรวจจำกัดสมาชิกสูงสุด 3 คน (ไม่รวมผู้เล่น)' };
      }
      npc.inParty = true;
      if (npc.tier === 2) {
        this.promoteToTier1(npc, `เข้าร่วมปาร์ตี้สำรวจของ ${state.character.name}`, state.tick, ageYears);
      }
      return { success: true, message: `${npc.name} เข้าร่วมปาร์ตี้สำรวจดันเจี้ยน/เกตของคุณแล้ว!` };
    }

    return { success: false, message: 'ไม่ทราบคำสั่ง' };
  }

  /**
   * Ensures a faction never has a dead leader; selects the strongest eligible member or promotes a successor.
   */
  public static handleFactionLeaderSuccession(
    state: GameState,
    faction: FactionState,
    deadLeaderName: string,
    rng: SeededRNG
  ): string {
    const ageYears = Math.floor(state.character.ageMonths / 12);
    const candidates = state.npcs
      .filter((n) => n.alive && n.factionId === faction.id && Math.floor(n.ageMonths / 12) >= 18)
      .sort((a, b) => b.stats.power + b.stats.int * 0.5 - (a.stats.power + a.stats.int * 0.5));

    let successor = candidates[0];
    if (!successor) {
      // Spawn or promote a new senior member if none existed
      const world = state.character.world;
      const sGender: Gender = rng.chance(0.5) ? 'male' : 'female';
      const isGateOpen = world === 'isekai' || Boolean(state.world.firstGateOpened);
      const succId = this.allocateNextNpcId(state, `npc_succ_${faction.id}`);
      const usedFullNames = new Set(state.npcs.map((n) => n.name));
      usedFullNames.add(state.character.name);
      const succNameObj = generateDeterministicNpcThaiName({
        world,
        gender: sGender,
        worldSeed: state.seed,
        npcId: succId,
        sequenceIndex: state.nextNpcSequence || 100,
        usedFullNames
      });
      successor = {
        id: succId,
        name: succNameObj.fullName,
        gender: sGender,
        ageMonths: rng.nextInt(28, 45) * 12,
        maxLifespanMonths: rng.nextInt(76, 94) * 12,
        role: 'mentor',
        affection: 0,
        trust: 10,
        stats: {
          power: isGateOpen ? rng.nextInt(72, 98) : rng.nextInt(35, 55),
          int: rng.nextInt(60, 88),
          vit: rng.nextInt(55, 82),
          wealth: 500,
          fame: 60,
          health: 90
        },
        traits: ['ผู้สืบทอดตำแหน่งผู้นำ'],
        personalityTraits: ['ทะเยอทะยาน', 'ภักดีต่อองค์กร'],
        careerId: 'faction_leader',
        careerName: `ผู้นำแห่ง ${faction.name}`,
        careerHistory: [`ผู้นำแห่ง ${faction.name}`],
        rank: isGateOpen ? 'A' : 'NONE',
        factionId: faction.id,
        factionName: faction.name,
        goals: `ฟื้นฟูและนำพา ${faction.name} หลังการผลัดเปลี่ยนผู้นำ`,
        memory: [],
        relationshipTags: [],
        relationshipMemories: [],
        alive: true,
        location: faction.territory?.[0] || state.world.primaryCityName,
        inParty: false,
        tier: 1,
        knownToPlayer: true,
        potentialRevealedToPlayer: false,
        hiddenPotential: 86,
        awakened: isGateOpen
      };
      state.npcs.push(successor);
      if (state.npcRegistry) state.npcRegistry[successor.id] = successor;
    } else {
      this.promoteToTier1(
        successor,
        `ก้าวขึ้นสืบทอดตำแหน่งผู้นำ ${faction.name} ต่อจาก ${deadLeaderName}`,
        state.tick,
        ageYears
      );
      successor.careerName =
        faction.type === 'kingdom'
          ? `ผู้สำเร็จราชการแห่ง ${faction.name}`
          : faction.type === 'guild'
          ? `กิลด์มาสเตอร์แห่ง ${faction.name}`
          : `ประธานแห่ง ${faction.name}`;
    }

    faction.leaderNpcId = successor.id;
    faction.leaderName = successor.name;
    faction.stability = Math.max(20, (faction.stability ?? 70) - 8);
    if (!faction.history) faction.history = [];
    const summary = `ปีที่ ${ageYears}: ${successor.name} ขึ้นดำรงตำแหน่งผู้นำคนใหม่ของ ${faction.name} แทน ${deadLeaderName} ที่ล่วงลับ`;
    faction.history.unshift(summary);
    return summary;
  }

  public static getRoleThaiLabel(role: NPCRelationshipRole): string {
    const map: Record<NPCRelationshipRole, string> = {
      parent: 'บุพการี',
      sibling: 'พี่น้อง',
      friend: 'เพื่อนสนิท',
      rival: 'คู่แข่งร่วมรุ่น',
      mentor: 'ผู้นำ/อาจารย์',
      lover: 'คนรัก',
      spouse: 'คู่ครอง',
      child: 'บุตร/ทายาท',
      guildmate: 'ผู้คนในโลก/สหาย',
      patron: 'ผู้สนับสนุน/ผู้อุปถัมภ์'
    };
    return map[role] || role;
  }
}
