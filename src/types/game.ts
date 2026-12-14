export type WorldType = 'isekai' | 'hunter';

export type Gender = 'male' | 'female' | 'nonbinary';

export type LifeRarity = 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary';

export type RankTier = 'NONE' | 'F' | 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS';

export type AdventurerRankTier = 'NONE' | 'F' | 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

export type CoreTrainableStat = 'str' | 'agi' | 'vit' | 'int' | 'sense' | 'mana';

export type TrainingProgressState = Record<CoreTrainableStat, number>;

export type HunterAwakeningType =
  | 'Physical Enhancement'
  | 'Magical Energy'
  | 'Elemental Manipulation'
  | 'Healing'
  | 'Defense'
  | 'Summoning'
  | 'Sensory Enhancement'
  | 'Support'
  | 'Special Ability';

export type HunterSpecializationType =
  | 'Fighter'
  | 'Tank'
  | 'Assassin'
  | 'Mage'
  | 'Healer'
  | 'Support'
  | 'Summoner'
  | 'Ranger';

export type IsekaiClassType =
  | 'Warrior'
  | 'Mage'
  | 'Knight'
  | 'Ranger'
  | 'Healer'
  | 'Merchant'
  | 'Craftsman'
  | 'Scholar'
  | 'Adventurer';

export type ElementalAffinityType = 'Fire' | 'Water' | 'Wind' | 'Earth' | 'Light' | 'Dark';

export type MagicMasteryRank =
  | 'Novice'
  | 'Apprentice'
  | 'Adept'
  | 'Expert'
  | 'Master'
  | 'Grandmaster';

export type GateType =
  | 'Normal Gate'
  | 'Unstable Gate'
  | 'Hidden Dungeon'
  | 'Double Gate'
  | 'Dungeon Break';

export type InjurySeverity =
  | 'Minor Injury'
  | 'Moderate Injury'
  | 'Severe Injury'
  | 'Permanent Injury';

export type ItemCategoryType =
  | 'weapon'
  | 'armor'
  | 'accessory'
  | 'consumable'
  | 'material'
  | 'special';

export interface ActiveInjuryRecord {
  id: string;
  name: string;
  severity: InjurySeverity;
  monthsRemaining: number; // -1 for Permanent Injury
  trainingPenaltyPct: number;
  missionPowerPenalty: number;
  acquiredAtAgeYears: number;
  source: string;
}

export interface BlessingPassiveEffects {
  statGrowthBonus?: Partial<Record<CoreTrainableStat, number>>;
  flatPowerBonus?: number;
  healingEfficiencyPct?: number;
  injuryReductionPct?: number;
  trapDetectionBonus?: number;
  manaEfficiencyPct?: number;
  potentialCapBonus?: number;
}

export interface BlessingDefinition {
  id: string;
  name: string;
  rarity: LifeRarity;
  description: string;
  passiveEffects: BlessingPassiveEffects;
  unlockConditions: string;
  limitations: string;
  evolutionPaths: {
    targetBlessingId: string;
    targetName: string;
    requiredSkillLevel: number;
    requiredFlag?: string;
    requiredAchievementCount?: number;
    bonusPower: number;
    description: string;
  }[];
  unlockedSpells?: string[];
}

export interface AwakeningAbilityEffects {
  flatPowerBonus: number;
  healingEfficiencyPct?: number;
  injuryReductionPct?: number;
  trapDetectionBonus?: number;
  defenseBonus?: number;
  magicEfficiencyPct?: number;
  statGrowthBonus?: Partial<Record<CoreTrainableStat, number>>;
}

export interface AwakeningAbilityDefinition {
  id: string;
  name: string;
  type: HunterAwakeningType;
  rarity: LifeRarity;
  affinity: string;
  description: string;
  effects: AwakeningAbilityEffects;
  secondAwakeningName: string;
  secondAwakeningBonusPower: number;
  secondAwakeningDesc: string;
  unlockedSpells?: string[];
}

export interface IsekaiMagicSpellDefinition {
  id: string;
  name: string;
  affinity: ElementalAffinityType;
  masteryRequirement: MagicMasteryRank;
  manaRequirement: number;
  powerBonus: number;
  effects: string;
  limitations: string;
}

export interface GateOrDungeonTemplate {
  id: string;
  world: WorldType;
  name: string;
  rank: RankTier;
  type: GateType;
  difficulty: number; // E=30, D=45, C=60, B=80, A=100, S=125
  recommendedPower: number;
  location: string;
  timeLimitMonths: number;
  status: 'OPEN' | 'UNSTABLE' | 'CRITICAL' | 'CLEARED';
  baseRewardMoney: number;
  baseRewardFame: number;
  baseMerit: number;
  bossName: string;
  environmentDesc: string;
  monsterPool: string[];
  specialConditions?: string;
  rewardTable: {
    itemId: string;
    weight: number;
  }[];
}

export type MonthlyFocusType =
  | 'physical'      // ฝึกฝนร่างกาย
  | 'study'         // ศึกษาความรู้
  | 'power'         // ฝึกพลัง / เวทมนตร์
  | 'work'          // ทำงานหาเงิน
  | 'social'        // สังคมและครอบครัว
  | 'adventure'     // ผจญภัย / เข้า Gate
  | 'rest';         // พักผ่อนและฟื้นฟู

export type RiskLevel =
  | 'CERTAIN'         // 1. แน่นอน (98-99% / 100%)
  | 'LIKELY'          // 2. น่าจะสำเร็จ (75-97%)
  | 'RISKY'           // 3. เสี่ยง (40-74%)
  | 'HIGH_RISK'       // 4. เสี่ยงสูง (15-39%)
  | 'NEAR_IMPOSSIBLE' // 5. แทบเป็นไปไม่ได้ (1-14%)
  | 'IMPOSSIBLE';     // 6. เป็นไปไม่ได้เลย (0%)

export interface CharacterStats {
  hp: number;       // 0 - 100
  mood: number;     // 0 - 100
  stress: number;   // 0 - 100
  str: number;      // 0 - 100
  agi: number;      // 0 - 100
  vit: number;      // 0 - 100
  int: number;      // 0 - 100
  sense: number;    // 0 - 100
  mana: number;     // 0 - 100
  luck: number;     // 0 - 100
  fame: number;     // 0 - 100
  money: number;    // >= 0
}

export interface TraitDefinition {
  id: string;
  name: string;
  description: string;
  world: WorldType | 'common';
  rarity: LifeRarity;
  statModifiers?: Partial<CharacterStats>;
  growthMultipliers?: Partial<Record<keyof CharacterStats, number>>;
}

export type SkillTypeCode =
  | 'PASSIVE'
  | 'ACTIVE'
  | 'COMBAT'
  | 'SUPPORT'
  | 'HEALING'
  | 'DETECTION'
  | 'CONTROL'
  | 'SUMMON'
  | 'CRAFT_UTILITY'
  | 'SOCIAL_COMMAND'
  | 'RESONANCE'
  | 'ELEMENTAL'
  | 'DEFENSE'
  | 'ASSASSIN'
  | 'RANGED'
  | 'UNIQUE';

export type SkillUICategoryFilter =
  | 'ALL'
  | 'COMBAT'
  | 'DEFENSE'
  | 'HEALING'
  | 'SUPPORT'
  | 'DETECTION'
  | 'MAGIC'
  | 'COMMON';

export type SkillStatusCode =
  | 'LOCKED'
  | 'DISCOVERED'
  | 'AVAILABLE'
  | 'LEARNING'
  | 'LEARNED'
  | 'EVOLVED'
  | 'RESTRICTED'
  | 'SEALED';

export type SkillAcquisitionMethod =
  | 'AWAKENING_STARTER'
  | 'MONTHLY_TRAINING'
  | 'SKILL_EVENT'
  | 'MENTOR_TEACHING'
  | 'INSTITUTION_GUILD'
  | 'SKILL_BOOK_SCROLL'
  | 'COMBAT_BREAKTHROUGH'
  | 'SKILL_EVOLUTION'
  | 'CAREER_EXPERIENCE'
  | 'SPECIAL_QUEST_TRIAL';

export type SkillEffectHandlerType =
  | 'PHYSICAL_STRIKE'
  | 'DEFENSE_SHIELD'
  | 'SPEED_ASSASSIN'
  | 'RANGED_BARRAGE'
  | 'RESONANCE_FREQUENCY'
  | 'ELEMENTAL_BURST'
  | 'HEALING_RESTORATION'
  | 'SUPPORT_AURA'
  | 'SUMMON_COMPANION'
  | 'CONTROL_FIELD'
  | 'DETECTION_ANALYSIS'
  | 'UNIQUE_ANOMALY'
  | 'ISEKAI_MAGIC_SPELL'
  | 'COMMON_UTILITY';

export interface SkillDefinition {
  id: string;
  name: string;
  description: string;
  world: WorldType | 'common';
  category: 'combat' | 'magic' | 'intellectual' | 'social' | 'craft' | 'survival';
  specialization?: HunterSpecializationType | IsekaiClassType;
  tier?: 1 | 2 | 3 | 4;
  prerequisiteSkillIds?: string[];
  minPrerequisiteLevel?: number;
  maxLevel: number;
  basePowerBonus: number;
  effects?: {
    missionPowerBonusPerLevel?: number;
    defenseBonusPerLevel?: number;
    healingBonusPerLevel?: number;
    trapDetectionPerLevel?: number;
    manaEfficiencyPerLevel?: number;
    critBonusPerLevel?: number;
    summonPowerPerLevel?: number;
    controlBonusPerLevel?: number;
    socialNegotiationPerLevel?: number;
  };
  // =====================================
  // PHASE 8.7: MASSIVE SKILL EXPANSION FIELDS
  // =====================================
  skillType?: SkillTypeCode;
  uiFilterGroup?: Exclude<SkillUICategoryFilter, 'ALL'>;
  compatiblePowerIds?: string[];
  compatibleAwakeningTypes?: HunterAwakeningType[];
  compatibleAffinityIds?: ElementalAffinityType[];
  requiresAwakened?: boolean;
  evolutionSkillIds?: string[];
  evolvedFromSkillId?: string;
  minMasteryToEvolve?: number;
  manaCost?: number;
  staminaCost?: number;
  limitationsTh?: string;
  validEventTags?: string[];
  handlerType?: SkillEffectHandlerType;
  summonTemplate?: {
    summonName: string;
    role: 'SCOUT' | 'GUARD' | 'BEAST' | 'SPIRIT' | 'GOLEM' | 'HIGH_GUARDIAN';
    basePower: number;
    baseDefense: number;
    manaUpkeep: number;
  };
}

export interface PlayerSkill {
  id: string;
  level: number;
  exp: number;
  // Phase 8.7 Mastery (0-100) & Status metadata
  mastery?: number; // 0 - 100
  status?: SkillStatusCode;
  acquiredVia?: SkillAcquisitionMethod;
  acquiredAtTick?: number;
  evolvedToSkillId?: string;
  timesUsedInEvents?: number;
}

export type EquipmentCategory10Type =
  | 'Weapons'
  | 'Armor'
  | 'Protective Equipment'
  | 'Accessories'
  | 'Healing Items'
  | 'Exploration Equipment'
  | 'Research Tools'
  | 'Magic Tools'
  | 'Monster Materials'
  | 'Crafting Materials';

export type EquipmentSourceRule =
  | 'SHOP'
  | 'CRAFTING'
  | 'MISSION_REWARD'
  | 'MONSTER_DROP'
  | 'BOSS_DROP'
  | 'GUILD_REWARD'
  | 'RESEARCH_REWARD'
  | 'QUEST_REWARD';

export interface EquipmentItem {
  id: string;
  name: string;
  description: string;
  slot: 'weapon' | 'armor' | 'accessory' | 'consumable' | 'material' | 'special';
  itemCategory10?: EquipmentCategory10Type;
  rarity?: LifeRarity;
  world?: WorldType | 'common';
  rank: RankTier;
  powerBonus: number;
  defenseBonus?: number;
  healingBonus?: number;
  riskReductionBonus?: number;
  statBonuses?: Partial<CharacterStats>;
  requirements?: {
    minRank?: RankTier;
    minStats?: Partial<CharacterStats>;
    requiresAwakened?: boolean;
    requiredPowerIds?: string[];
    requiredSkillId?: string;
    allowedCareers?: string[];
  };
  specialEffects?: {
    trapDetectionBonus?: number;
    hazardResistancePct?: number;
    manaEfficiencyBonus?: number;
    escapeChanceBonus?: number;
    materialYieldBonusPct?: number;
    bossWeaknessRevealBonus?: number;
    environmentCounterTags?: string[];
    monsterFamilyBonusTags?: string[];
  };
  limitations?: string;
  sourceRule?: EquipmentSourceRule;
  durability?: number;
  maxDurability?: number;
  value: number;
  equipped: boolean;
}

export interface CareerLevelStep {
  level: number;
  title: string;
  minMonthsAtPrevLevel: number;
  minCareerExperience: number;
  minPerformance: number;
  salaryMultiplier: number;
  requiredSkillId?: string;
  requiredSkillLevel?: number;
}

export interface CareerDefinition {
  id: string;
  name: string;
  world: WorldType | 'common';
  category: 'combat' | 'research' | 'guild' | 'civilian' | 'noble' | 'military' | 'commerce' | 'craft';
  specializationGroup?:
    | 'MERCHANT'
    | 'SCHOLAR'
    | 'CRAFTSMAN'
    | 'NOBILITY'
    | 'MAGIC_PROFESSION'
    | 'ADVENTURER'
    | 'CIVILIAN'
    | 'RESEARCH'
    | 'BUSINESS'
    | 'HUNTER_SUPPORT'
    | 'HUNTER'
    | 'GOVERNMENT';
  specializationTracks?: string[];
  tier: number;
  minAgeYears: number;
  maxAgeYears?: number;
  monthlySalary: number;
  baseSalary?: number;
  careerLevels?: CareerLevelStep[];
  requiredEducationIds?: string[];
  requiredSkills?: { skillId: string; minLevel: number }[];
  requiredExperience?: number;
  promotionRules?: string;
  careerEvents?: string[];
  risks?: string;
  alternativePaths?: string[];
  statRequirements?: Partial<CharacterStats>;
  rankRequirement?: RankTier;
  requiredFlags?: string[];
  forbiddenFlags?: string[];
  nextCareers: string[];
  advancedClassName?: string;
  limitations?: string;
  description: string;
  switchCostMoney?: number;
  permanentLockOnLeave?: boolean;
}

export type NPCRelationshipRole =
  | 'parent'
  | 'sibling'
  | 'friend'
  | 'rival'
  | 'mentor'
  | 'lover'
  | 'spouse'
  | 'child'
  | 'guildmate'
  | 'patron';

export type NPCRole = NPCRelationshipRole;

export type NPCRelationshipTag =
  | 'Family'
  | 'Friend'
  | 'Rival'
  | 'Mentor'
  | 'Student'
  | 'Partner'
  | 'Spouse'
  | 'Enemy'
  | 'Benefactor'
  | 'Debtor';

export type NPCAutonomousActionType =
  | 'TRAIN'
  | 'WORK'
  | 'STUDY'
  | 'REST'
  | 'SOCIALIZE'
  | 'SEEK_OPPORTUNITY'
  | 'CHANGE_CAREER'
  | 'JOIN_FACTION'
  | 'PURSUE_GOAL'
  | 'ADVENTURE'
  | 'RETIRE';

export type NPCPersonalityTrait =
  | 'ทะเยอทะยาน'
  | 'รักครอบครัว'
  | 'นักวิชาการ'
  | 'รอบคอบ'
  | 'แสวงหาความมั่งคั่ง'
  | 'กล้าหาญเสียสละ'
  | 'ภักดีต่อองค์กร'
  | 'เด็ดขาดไร้ปรานี';

export interface NPCMemoryItem {
  tick: number;
  ageYears: number;
  summary: string;
  tag: string;
  eventId?: string;
}

export interface NPCRelationshipMemoryEntry {
  id: string;
  eventId: string;
  sourceResolutionId?: string;
  tick: number;
  ageYears: number;
  tag: 'helped' | 'betrayed' | 'shared_mission' | 'competed' | 'worked_together' | 'caused_loss' | 'gift' | 'talk' | 'spar' | 'story' | 'promise_kept' | 'promise_broken' | 'reconciled' | 'grief' | 'reunion' | 'mentor';
  summary: string;
  affectionDelta: number;
  trustDelta: number;
  actorIds?: string[];
  subjectIds?: string[];
  importance?: 'LOW' | 'MEDIUM' | 'HIGH' | 'LIFE_DEFINING';
  emotionalImpact?: number; // -100..100
  knownFacts?: string[];
  relatedCommitmentIds?: string[];
  status?: 'ACTIVE' | 'SUMMARIZED' | 'ARCHIVED';
}

export interface NPCEntity {
  id: string;
  name: string;
  gender: Gender;
  ageMonths: number;
  maxLifespanMonths: number;
  role: NPCRelationshipRole;
  affection: number; // -100 to 100
  trust: number;     // -100 to 100
  stats: {
    power: number;
    int: number;
    vit: number;
    wealth: number;
    fame?: number;
    health?: number;
    charisma?: number;
    sense?: number;
  };
  specialization?: string;
  traits: string[];
  careerId: string;
  careerName: string;
  rank: RankTier;
  factionId: string;
  factionName: string;
  goals: string;
  memory: NPCMemoryItem[];
  alive: boolean;
  deathCause?: string;
  deathReason?: string;
  deathTick?: number;
  location: string;
  inParty: boolean;
  combatRole?: 'Tank' | 'Healer' | 'Fighter' | 'Mage' | 'Support' | 'Ranger';
  injuryStatus?: InjurySeverity | 'NONE';
  injuryRecoveryMonths?: number;
  sharedRaidsCount?: number;

  // =====================================
  // PHASE 4 & PHASE 10.3: 3-TIER NPC SIMULATION LOD
  // =====================================
  tier?: 1 | 2 | 3;
  deathConsequencesResolved?: boolean;
  isRival?: boolean;
  knownToPlayer?: boolean;
  potentialRevealedToPlayer?: boolean;
  race?: string;
  familyBackground?: string;
  rarity?: LifeRarity;
  hiddenPotential?: number;
  hiddenPotentialRank?: RankTier;
  awakened?: boolean;
  personality?: string;
  personalityTraits?: NPCPersonalityTrait[];
  careerHistory?: string[];
  skills?: { id: string; name: string; level: number }[];
  shortTermGoal?: string;
  longTermGoal?: string;
  lastAction?: NPCAutonomousActionType;
  actionCooldowns?: Record<string, number>;
  relationshipTags?: NPCRelationshipTag[];
  relationshipMemories?: NPCRelationshipMemoryEntry[];
  parentIds?: string[];
  spouseId?: string;
  spouseName?: string;
  childrenIds?: string[];
  lifeHistory?: string[];
  retired?: boolean;

  // =====================================
  // PHASE 6: MULTI-DIMENSIONAL RELATIONSHIPS & FAMILY
  // =====================================
  respect?: number;       // 0 - 100
  conflict?: number;      // 0 - 100
  familiarity?: number;   // 0 - 100
  sharedHistory?: string[];
  monthlyIncome?: number;
  educationLevel?: string;

  // =====================================
  // PHASE 8.6: WORLD GENESIS & LIVING NPC SCHEMA
  // =====================================
  birthWorldMonth?: number;
  regionId?: string;
  // Phase 11.4 Career Simulation compatibility fields
  age?: number;
  isDead?: boolean;
  occupation?: string;
  knowledge?: string[];
  combatPower?: number;
  familyId?: string;
  siblingIds?: string[];
  functionalArchetype?: NPCFunctionalArchetype;
  socialLinks?: NPCSocialLink[];
  knownFacts?: string[];
  powerStatusCode?: PowerStatusCode;
  mana?: number;

  // =====================================
  // PHASE 8.7: NPC SKILL & POWER SCHEMA
  // =====================================
  powerDefinitionId?: string;
  learnedSkillIds?: string[];
  skillMasteryMap?: Record<string, number>;

  // =====================================
  // PHASE 9.2: NPC PARTY ROLE & MISSION SCHEMA
  // =====================================
  partyRole?: PartyRoleType;
  activeMissionId?: string | null;
  missionFatigue?: number;
  missionsCompletedCount?: number;

  // =====================================
  // PHASE 9.4: ADVANCED RELATIONSHIPS & PERSONAL STORY SCHEMA
  // =====================================
  personalityProfile?: NPCPersonalityProfile;
  personalityHistory?: NPCPersonalityChangeLog[];
  personalValues?: NPCPersonalValue[];
  personalGoals?: NPCPersonalGoal[];
  attachment?: number; // 0 - 100
  relationshipDimensions?: RelationshipDimensions;
  summarizedMemories?: NPCSummarizedMemoryBlock[];
  knowledgeState?: NPCKnowledgeState;
  lastMetTick?: number;
  lastContactedTick?: number;
  lastKnownLocation?: string;
  lastKnownCareerName?: string;
  lastKnownRank?: RankTier;
  guardianIds?: string[];
  mentorNpcId?: string | null;
  discipleNpcIds?: string[];
  isPlayerMentor?: boolean;
  isPlayerDisciple?: boolean;
  formerSpouseIds?: string[];
  griefUntilTick?: number;
  personalStoryThreadIds?: string[];
  maturityAgeYears?: number;
  romanceDeclinedCooldownTick?: number;
  giftDiminishingCount?: number;
  lastGiftTick?: number;

  // =====================================
  // PHASE 9.8C: AUTONOMOUS NPC POWER EVOLUTION & CUSTOM SKILLS
  // =====================================
  powerMastery?: number; // 0 - 100
  powerControl?: number; // 0 - 100
  unlockedEvolutionIds?: string[];
  customSkillIds?: string[];
  powerTrainingMonths?: number;
  lastNpcPowerMilestoneMonth?: number;

  // =====================================
  // PHASE 10.1.1: CULTURAL NAMING, FAMILY CONSISTENCY & AGE 12 MILESTONE
  // =====================================
  characterId?: string;
  worldId?: string;
  worldType?: WorldType;
  birthRegionId?: string;
  nationalityId?: string;
  cultureId?: string;
  namingCultureId?: NamingCultureId;
  currentResidenceId?: string;
  givenName?: string;
  familyName?: string;
  maidenFamilyName?: string;
  marriedFamilyName?: string;
  clanName?: string;
  displayName?: string;
  nameOrder?: CulturalNameOrderType;
  surnameInheritanceRule?: SurnameInheritanceRuleType;
  parentCultureIds?: NamingCultureId[];
  namingOriginNote?: string;
  age12MilestoneEvaluated?: boolean;
  blessingMilestoneState?: BlessingMilestoneRecord;
  blessingId?: string;
  latentBlessingId?: string;
  latentPowerDefinitionId?: string;
  talentDomain?: TalentDiscoveryDomainType;
  talentGrade?: TalentDiscoveryGradeType;
}

export interface FactionState {
  id: string;
  name: string;
  world: WorldType;
  type: 'kingdom' | 'guild' | 'association' | 'cult' | 'order' | 'corporation' | 'magic_order' | 'cult_or_syndicate';
  influence: number; // 0 - 100
  power?: number;    // 0 - 100
  wealth: number;    // 0 - 100
  playerReputation: number; // -100 to 100
  leaderNpcId?: string;
  status: 'thriving' | 'stable' | 'declining' | 'collapsed';

  // =====================================
  // PHASE 4: KINGDOM & GUILD SIMULATION
  // =====================================
  leaderName?: string;
  territory?: string[];
  treasury?: number;
  militaryStrength?: number; // 0 - 100
  stability?: number;        // 0 - 100
  relations?: Record<string, number>; // factionId -> -100..100
  atWarWith?: string[];
  alliedWith?: string[];
  goals?: string[];
  currentPolicy?: string;
  guildLevel?: number;       // 1 - 10
  specialization?: string;
  memberNpcIds?: string[];
  membersCount?: number;
  actionCooldownUntilTick?: number;
  history?: string[];
}

export interface WorldRegionState {
  id: string;
  name: string;
  world: WorldType;
  controllingFactionId: string;
  population: number;
  economy: number;     // 0 - 100
  stability: number;   // 0 - 100
  threatLevel: number; // 0 - 100
  activeGateCount: number;
  description: string;
  // Phase 8.6 World Genesis Regional Metadata
  security?: number;   // 0 - 100
  availableOccupations?: string[];
  availableInstitutions?: string[];
  neighborRegionIds?: string[];
}

export interface ActiveWorldGateInstance {
  id: string;
  name: string;
  regionId: string;
  regionName: string;
  rank: RankTier;
  type: GateType;
  gateType?: string;
  location?: string;
  difficulty: number;
  instability: number; // 0 - 100 (100 triggers Dungeon Break)
  instabilityPct?: number;
  spawnedAtTick: number;
  monthsActive: number;
  status: 'OPEN' | 'UNSTABLE' | 'DUNGEON_BREAK' | 'CLEARED';
  clearedByActorName?: string;
  clearedAtTick?: number;
  // Phase 9.2 Dynamic Gate & Dungeon Simulation Fields (Section 5)
  estimatedDifficulty?: number;
  actualDifficulty?: number;
  estimatedRank?: RankTier;
  actualRank?: RankTier;
  difficultyDiscrepancyReason?: string;
  environmentType?: DungeonEnvironmentType;
  monsterFamilyIds?: MonsterFamilyType[];
  bossEncounterId?: string;
  deadlineWorldMonth?: number;
  stability?: number; // 0 - 100 (inverse of instability)
  hiddenModifiers?: string[];
  discoveryStatus?: 'PUBLIC_KNOWN' | 'UNSCOUTED' | 'SCOUTED' | 'ANOMALY_CONFIRMED' | 'FULLY_ANALYZED';
  assignedGuildId?: string | null;
  activeMissionId?: string | null;
  isScoutedByPlayer?: boolean;
}

export type WorldCrisisLifecycleState =
  | 'DORMANT'
  | 'EMERGING'
  | 'ESCALATING'
  | 'CRITICAL'
  | 'RESOLVING'
  | 'RESOLVED'
  | 'FAILED';

export interface WorldCrisisRecord {
  id: string;
  title: string;
  category: 'war' | 'dungeon_break' | 'plague' | 'economic_collapse' | 'political_conflict';
  location: string;
  severity: number; // 1 - 100
  startedAtTick: number;
  involvedFactionIds: string[];
  cause: string;
  resolved: boolean;
  resolvedAtTick?: number;
  resolutionSummary?: string;
  // Phase 5 Stateful Crisis System (Section 9)
  state?: WorldCrisisLifecycleState;
  origin?: string;
  affectedRegions?: string[];
  keyActorIds?: string[];
  crisisProgress?: number; // 0 - 100
  responseProgress?: number; // 0 - 100
  escalationConditionText?: string;
  resolutionConditionText?: string;
  historicalImpact?: string;
  relatedStoryArcId?: string;
}

export interface WorldHistoricalEventRecord {
  id: string;
  eventId: string;
  worldMonth: number;
  year: number;
  location: string;
  actors: string[];
  title: string;
  summary: string;
  worldEffects: string[];
  category:
    | 'war'
    | 'kingdom'
    | 'guild'
    | 'gate'
    | 'npc'
    | 'economy'
    | 'catastrophe'
    | 'butterfly'
    | 'main_story'
    | 'side_story'
    | 'crisis';
  causeIds?: string[];
  relatedStoryArc?: string;
  stateChanges?: string[];
  isKnownToPlayer?: boolean;
}

export interface AbstractPopulationTier3 {
  totalPopulation: number;
  activeCombatantsOrHunters: number;
  civilianWorkforce: number;
  guildAffiliatedCount: number;
  rankBreakdown: Partial<Record<RankTier, number>>;
}

export interface MonthlyFocusDefinition {
  id: MonthlyFocusType;
  name: string;
  description: string | Record<WorldType, string>;
  minAgeYears: number;
  statGains: Partial<CharacterStats>;
}

export interface WorldState {
  worldType: WorldType;
  stability: number;        // 0 - 100
  economy: number;          // 0 - 100
  threatLevel: number;      // 0 - 100
  warTension: number;       // 0 - 100
  dungeonActivity: number;  // 0 - 100
  gateActivity: number;     // 0 - 100
  publicSafety: number;     // 0 - 100
  manaOrDungeonAnomaly?: number; // 0 - 100
  primaryCityName: string;
  kingdomOrNationName: string;
  factions: FactionState[];
  worldNews: WorldNewsItem[];
  historicalLog: string[];

  // =====================================
  // PHASE 4: LIVING WORLD ENGINE STATE
  // =====================================
  worldId?: string;
  worldMonth?: number;
  era?: string;
  politicalTension?: number; // 0 - 100
  knowledgeLevel?: number;   // 0 - 100
  regions?: WorldRegionState[];
  worldFlags?: Record<string, boolean | number | string>;
  activeCrises?: WorldCrisisRecord[];
  activeGates?: ActiveWorldGateInstance[];
  historicalEvents?: WorldHistoricalEventRecord[];
  populationStats?: AbstractPopulationTier3;
  firstGateOpened?: boolean;
  firstGateWorldMonth?: number;
}

export type WorldNewsFilterCategory =
  | 'Life'
  | 'NPC'
  | 'Guild'
  | 'Kingdom'
  | 'Gate'
  | 'World Events';

export interface WorldNewsItem {
  id: string;
  tick: number;
  year: number;
  month: number;
  headline: string;
  category:
    | 'economy'
    | 'war'
    | 'dungeon'
    | 'faction'
    | 'catastrophe'
    | 'butterfly'
    | 'npc'
    | 'gate'
    | 'kingdom'
    | 'guild'
    | 'main_story'
    | 'side_story'
    | 'political'
    | 'crisis'
    | 'historic';
  newsFilterCategory?: WorldNewsFilterCategory;
  location?: string;
  actors?: string[];
  historicalEventId?: string;
  relatedArcId?: string;
  impactSummary: string;
}

export interface ScheduledConsequence {
  id: string;
  triggerTick: number;
  sourceEventId: string;
  sourceChoiceId: string;
  createdAtTick: number;
  description: string;
  forcedEventId?: string;
  flagToSet?: string;
  requiredAliveNpcId?: string;
  requiredAliveNpcRole?: NPCRelationshipRole;
  actorBindings?: Record<string, string>;
  fallbackConsequenceText?: string;
  fallbackFlagToSet?: string;
  npcEffect?: {
    npcId?: string;
    roleFilter?: NPCRelationshipRole;
    promoteRank?: boolean;
    makeFactionLeader?: boolean;
    foundNewGuildName?: string;
    joinParty?: boolean;
    affectionDelta?: number;
  };
  worldEffect?: Partial<{
    stability: number;
    economy: number;
    threatLevel: number;
    warTension: number;
    dungeonActivity: number;
    gateActivity: number;
    publicSafety: number;
  }>;
  resolved: boolean;
  cancelledReason?: string;
}

export interface ButterflyLedgerEntry {
  id: string;
  originTick: number;
  originAgeYears: number;
  sourceEventId?: string;
  sourceChoiceId?: string;
  actionSummary: string;
  flagKey: string;
  triggeredConsequences: {
    tick: number;
    ageYears: number;
    outcomeText: string;
  }[];
}

// =====================================================
// PHASE 2: STORY MEMORY ENGINE STRUCTURES
// =====================================================
export interface MajorLifeEventRecord {
  id: string;
  tick: number;
  ageYears: number;
  ageMonths: number;
  eventId: string;
  title: string;
  eventTitle?: string;
  choiceId: string;
  choiceText: string;
  choiceLabel?: string;
  succeeded: boolean;
  outcomeText: string;
  outcomeSummary?: string;
  impacts: string[];
  flagsSet?: string[];
}

export interface RelationshipMemoryRecord {
  id?: string;
  tick: number;
  ageYears: number;
  npcId: string;
  npcName: string;
  npcRole?: NPCRelationshipRole;
  actionTag: string;
  summary: string;
  affectionDelta: number;
}

export interface WorldImpactRecord {
  id: string;
  tick: number;
  ageYears: number;
  sourceEventId?: string;
  headline: string;
  summary?: string;
  metricDeltas: string[];
  deltas?: string[];
}

export interface StoryMemoryState {
  flags: Record<string, boolean | number | string>;
  majorLifeEvents: MajorLifeEventRecord[];
  relationshipMemory: RelationshipMemoryRecord[];
  worldImpacts: WorldImpactRecord[];
  eventHistory: string[];
  completedChains: string[];
}

export interface EventRequirement {
  minAgeMonths?: number;
  maxAgeMonths?: number;
  minAgeYears?: number;
  maxAgeYears?: number;
  exactAgeYears?: number;
  exactAgeMonthsMod12?: number;
  minStats?: Partial<CharacterStats>;
  maxStats?: Partial<CharacterStats>;
  requiredTraits?: string[];
  forbiddenTraits?: string[];
  allowedCareers?: string[];
  forbiddenCareers?: string[];
  requiredEquipmentIds?: string[];
  requiresEquippedWeapon?: boolean;
  requiresAwakened?: boolean;
  requiredRanks?: RankTier[];
  minWorldState?: Partial<{
    stability: number;
    economy: number;
    threatLevel: number;
    warTension: number;
    dungeonActivity: number;
    gateActivity: number;
    publicSafety: number;
    manaOrDungeonAnomaly: number;
  }>;
  maxWorldState?: Partial<{
    stability: number;
    economy: number;
    threatLevel: number;
    warTension: number;
    dungeonActivity: number;
    gateActivity: number;
    publicSafety: number;
    manaOrDungeonAnomaly: number;
  }>;
  prerequisiteFlags?: string[];
  forbiddenFlags?: string[];
  prerequisiteEvents?: string[];
  forbiddenEvents?: string[];
  requiresAliveNpcRole?: NPCRelationshipRole;
  requiresAliveNpcId?: string;
  minNpcAffection?: number;
  requiredFocus?: MonthlyFocusType[];
  // Phase 9.3 Organization Requirements
  requiresOrganizationMember?: boolean;
  requiresOrganizationLeader?: boolean;
  requiredOrgTypes?: OrganizationType[];
  requiredOrgPermission?: OrganizationAuthorityPermission;
  // Phase 10.2 Timeline Gate Requirements
  requiresBeforeFirstGate?: boolean;
  requiresAfterFirstGate?: boolean;
}

export interface EventOutcomeDefinition {
  statChanges?: Partial<CharacterStats>;
  setFlags?: string[];
  removeFlags?: string[];
  changeCareerId?: string;
  grantRank?: RankTier;
  grantSkillId?: string;
  grantSkillExp?: number;
  grantEquipment?: Omit<EquipmentItem, 'equipped'>;
  npcEffects?: {
    npcId?: string;
    role?: NPCRelationshipRole;
    affectionDelta?: number;
    trustDelta?: number;
    killNpc?: boolean;
    addMemoryTag?: string;
    addMemoryText?: string;
    memoryNote?: string;
    relationshipTagToAdd?: NPCRelationshipTag;
    relationshipTagToRemove?: NPCRelationshipTag;
    spawnNewNpc?: {
      id?: string;
      name?: string;
      role: NPCRelationshipRole;
      rank: RankTier;
      careerName: string;
      goals: string;
    };
  };
  worldChanges?: Partial<{
    stability: number;
    economy: number;
    threatLevel: number;
    warTension: number;
    dungeonActivity: number;
    gateActivity: number;
    publicSafety: number;
    manaOrDungeonAnomaly: number;
    politicalTension: number;
    knowledgeLevel: number;
  }>;
  scheduleConsequence?: {
    delayMonths: number;
    description: string;
    forcedEventId?: string;
    flagToSet?: string;
    makeNpcLeader?: boolean;
    foundNewGuildName?: string;
    fallbackConsequenceText?: string;
    fallbackFlagToSet?: string;
    requiredAliveNpcId?: string;
    requiredAliveNpcRole?: NPCRelationshipRole;
    worldEffect?: Partial<{
      stability: number;
      economy: number;
      threatLevel: number;
      warTension: number;
      dungeonActivity: number;
      gateActivity: number;
      publicSafety: number;
      manaOrDungeonAnomaly: number;
    }>;
  };
  causeDeathReason?: string;
  permanentInjury?: string;
  narrativeText: string;
  lowHealthVariantText?: string;
}

export interface EventChoiceDefinition {
  id: string;
  text: string;
  tooltip?: string;
  requirements?: {
    minStats?: Partial<CharacterStats>;
    minMoney?: number;
    requiredFlags?: string[];
    forbiddenFlags?: string[];
    requiredRanks?: RankTier[];
    requiredSkillId?: string;
    requiredTraits?: string[];
    requiredEquipmentId?: string;
    requiresEquippedWeapon?: boolean;
    requiredCareerIds?: string[];
    requiresAliveNpcId?: string;
    requiresAliveNpcRole?: NPCRelationshipRole;
    // Phase 9.3 Contextual Leadership Authority Requirements
    requiresOrganizationMember?: boolean;
    requiredOrgPermission?: OrganizationAuthorityPermission;
    minOrgLevel?: number;
  };
  difficulty: number; // 0 = auto-pass, 10..100 = stat check difficulty on unified 0-100 scale
  primaryStat?: keyof CharacterStats;
  secondaryStat?: keyof CharacterStats;
  relevantStats?: string[];
  combatCheck?: boolean;
  shortTermPreview: string;
  longTermPreview: string;
  successOutcome: EventOutcomeDefinition;
  failureOutcome?: EventOutcomeDefinition;
  followUpEventId?: string;
  followUpDelayMonths?: number;
  // Phase 9.1 Contextual Action Metadata
  actionBadgeThai?: string;
  actionType?: ContextualActionType;
  actionSignature?: ContextualActionSignature;
}

export type EventCategory =
  | 'milestone'
  | 'childhood'
  | 'awakening'
  | 'training'
  | 'career'
  | 'dungeon'
  | 'relationship'
  | 'faction'
  | 'world_crisis'
  | 'chain'
  | 'random_life'
  | 'magic'
  | 'health'
  | 'family';

export interface GameEventDefinition {
  id: string;
  title: string;
  world: WorldType | 'common';
  category: EventCategory;
  chainId?: string;
  chainName?: string;
  chainStep?: number;
  priority?: number;
  minAgeMonths?: number;
  maxAgeMonths?: number;
  descriptionTemplate: string;
  descriptionVariants?: {
    condition: {
      minStats?: Partial<CharacterStats>;
      maxStats?: Partial<CharacterStats>;
      requiredTraitIds?: string[];
      requiredFlags?: string[];
      requiredCareerIds?: string[];
    };
    text: string;
  }[];
  requirements: EventRequirement;
  prerequisites?: string[];
  weight: number;
  cooldownMonths: number;
  uniqueOncePerLife?: boolean;
  intensityLevel?: EventIntensityLevel;
  isRareEvent?: boolean;
  packId?: string;
  tags?: string[];
  choices: EventChoiceDefinition[];
  // Phase 9.1 Event Scenario Contract
  scenarioContract?: EventScenarioContract;
}

export interface LifeLogEntry {
  id: string;
  tick: number;
  ageYears: number;
  ageMonths: number;
  category:
    | 'focus'
    | 'event'
    | 'choice'
    | 'career'
    | 'rank'
    | 'world'
    | 'npc'
    | 'relationship'
    | 'combat'
    | 'milestone';
  newsFilterCategory?: WorldNewsFilterCategory;
  newsCategory?: WorldNewsFilterCategory;
  eventTypeTag?: string;
  title: string;
  detail: string;
  decisionText?: string;
  outcomeText?: string;
  impactList?: string[];
  statDeltaSummary?: string;
  isMajor?: boolean;
  actorBindings?: Record<string, string>;
  relatedNpcId?: string;
  relatedNpcName?: string;
}

export interface DungeonExpeditionReport {
  id: string;
  tick: number;
  ageYears: number;
  dungeonName: string;
  dungeonRank: RankTier;
  gateType?: GateType;
  difficulty?: number;
  playerPower: number;
  teamPower: number;
  compatibilityBonus: number;
  requiredPower: number;
  status:
    | 'SUCCESS'
    | 'SUCCESS_INJURED'
    | 'PARTIAL_SUCCESS'
    | 'FAILED_ESCAPED'
    | 'SEVERE_INJURY'
    | 'DEATH';
  narrativeLog: string[];
  moneyEarned: number;
  fameEarned: number;
  meritEarned: number;
  itemDropped?: string;
  injurySustained?: string;
}

export interface PlayerCharacter {
  name: string;
  gender: Gender;
  world: WorldType;
  race: string;
  familyBackground: string;
  socialClass: string;
  wealthTier: 'destitute' | 'poor' | 'middle' | 'wealthy' | 'aristocrat';
  innateTalentName: string;
  innateTalentDesc: string;
  rarity: LifeRarity;
  traits: string[];
  stats: CharacterStats;
  hiddenPotential: number; // 40 - 100
  maxLifespanMonths: number;
  ageMonths: number;
  careerId: string;
  careerName: string;
  careerMonthsServed: number;
  careerHistory: string[];
  lockedCareers: string[];
  rank: RankTier;
  rankMerit: number;
  awakened: boolean;
  blessingOrPowerName: string;
  skills: PlayerSkill[];
  equipment: EquipmentItem[];
  injuries: string[];
  achievements: string[];
  failures: string[];
  turningPoints: string[];
  alive: boolean;
  deathCause?: string;
  deathTick?: number;

  // =====================================
  // PHASE 3: ADVANCED RPG ENGINE FIELDS
  // =====================================
  trainingProgress?: TrainingProgressState;
  talentAffinity?: Partial<Record<CoreTrainableStat, number>>;
  powerClassification?: string;
  trainingHistoryCount?: number;
  combatExperience?: number;
  blessingId?: string;
  blessingEvolved?: boolean;
  awakeningAbilityId?: string;
  awakeningType?: HunterAwakeningType;
  powerAffinity?: string;
  latentPotential?: number;
  powerStability?: number;
  secondAwakened?: boolean;
  hunterSpecialization?: HunterSpecializationType;
  isekaiClass?: IsekaiClassType;
  elementalAffinity?: ElementalAffinityType;
  magicMasteryRank?: MagicMasteryRank;
  magicTrainingProgress?: number;
  learnedSpellIds?: string[];
  adventurerRank?: AdventurerRankTier;
  isGuildMember?: boolean;
  guildReputation?: number;
  rankExamCooldownUntilTick?: number;
  activeInjuries?: ActiveInjuryRecord[];
  factionId?: string;
  factionRole?: string;

  // =====================================
  // PHASE 8.7: AWAKENING STATE MACHINE & SKILL EXPANSION
  // =====================================
  awakeningStage?: AwakeningStageStatus;
  powerUsageStatus?: PowerUsageStatus;
  everAwakened?: boolean;
  powerDefinitionId?: string;
  hunterRegistered?: boolean;
  hunterRegisteredAtTick?: number;
  skillTrainingPriorityId?: string | null;
  discoveredSkillIds?: string[];
  activeSummons?: SummonEntityState[];

  // =====================================
  // PHASE 9.2.1: AUTHORITATIVE FAMILY LINKS
  // =====================================
  family?: PlayerFamilyLinks;

  // =====================================
  // PHASE 9.7A: GENERATIONAL CHARACTER IDENTITY & MILESTONES
  // =====================================
  characterId?: string;
  birthWorldMonth?: number;
  generationNumber?: number;
  awakeningEvaluated?: boolean;
  blessingEvaluated?: boolean;
  adultTransitionResolved?: boolean;
  isAdopted?: boolean;

  // =====================================
  // PHASE 9.8A: UNIQUE POWER ARCHITECTURE & EVOLUTION STATE (STRICTLY PER-CHARACTER)
  // =====================================
  powerEvolutionState?: CharacterPowerArchitectureState;

  // =====================================
  // PHASE 10.1.1: CULTURAL NAMING, FAMILY CONSISTENCY & AGE 12 MILESTONE
  // =====================================
  worldId?: string;
  worldType?: WorldType;
  birthRegionId?: string;
  nationalityId?: string;
  cultureId?: string;
  namingCultureId?: NamingCultureId;
  currentResidenceId?: string;
  familyId?: string;
  givenName?: string;
  familyName?: string;
  maidenFamilyName?: string;
  marriedFamilyName?: string;
  clanName?: string;
  displayName?: string;
  nameOrder?: CulturalNameOrderType;
  surnameInheritanceRule?: SurnameInheritanceRuleType;
  parentCultureIds?: NamingCultureId[];
  namingOriginNote?: string;
  isPlayerChosenCustomName?: boolean;
  isPlayerCustomName?: boolean;
  age12MilestoneEvaluated?: boolean;
  blessingMilestoneState?: BlessingMilestoneRecord;
  latentBlessingId?: string;
  // Phase 11.4 Career Simulation compatibility fields
  age?: number;
  isAwakened?: boolean;
  hunterRank?: RankTier;
  careerTitle?: string;
  careerSalary?: number;
  knowledge?: string[];
  inventory?: string[];
  locationId?: string;
  latentAwakeningAbilityId?: string;
  latentPowerDefinitionId?: string;
  talentDomain?: TalentDiscoveryDomainType;
  talentGrade?: TalentDiscoveryGradeType;
  talentFocus?: string;

  // =====================================
  // PHASE 10.2: ATTRIBUTE BREAKDOWN & MONTHLY TRAINING EXPLOIT GUARDS
  // =====================================
  baseStatsAtCreation?: CharacterStats;
  lastTrainedMonthByStat?: Partial<Record<keyof CharacterStats, number>>;
  lastFocusProcessedWorldMonth?: number;
  awakening?: {
    isAwakened?: boolean;
    rank?: RankTier;
    [key: string]: unknown;
  };
}

export interface LifeSummaryRecord {
  id: string;
  seed: number;
  completedAt: string;
  name: string;
  world: WorldType;
  race: string;
  rarity: LifeRarity;
  finalAgeYears: number;
  finalAgeMonths: number;
  familyBackground: string;
  socialClass: string;
  blessingOrPowerName: string;
  finalCareerName: string;
  careerHistory: string[];
  highestRank: RankTier;
  notableRelationships: {
    name: string;
    role: NPCRelationshipRole;
    affection: number;
    alive: boolean;
  }[];
  achievements: string[];
  failures: string[];
  turningPoints: string[];
  worldImpacts: string[];
  deathCause: string;
  finalStats: CharacterStats;
  epitaph: string;
  mainStorySummary?: {
    mainArcTitle: string;
    actAtDeath: number;
    statusAtDeath: string;
    playerParticipationText: string;
    worldSituationAtDeath: string;
    endingReachedTitle?: string;
  };
  phase6Summary?: {
    educationSummary: string;
    careerLevelSummary: string;
    netWorthAtDeath: number;
    currencyName: string;
    lifestyleAtDeath: LifestyleTier;
    socialClassAtDeath: string;
    spouseName?: string;
    childrenCount: number;
    childrenNames: string[];
    businessesOwned: string[];
    completedLifeGoals: string[];
    inheritanceSummary: string;
    narrativeBiography: string;
  };
  // Phase 9 Release Experience Fields
  lifeTitle?: string;
  lifeTimelineStages?: LifeTimelineStageSummary[];
  unlockedAchievements?: GameAchievementRecord[];
}

export interface ActiveEventInstance {
  instanceId: string;
  eventId: string;
  title: string;
  category: GameEventDefinition['category'];
  chainId?: string;
  chainStep?: number;
  renderedDescription: string;
  targetNpcId?: string;
  targetNpcName?: string;
  targetNpcRole?: string;
  actorBindings?: Record<string, string>;
  storyNodeId?: string;
  storyArcId?: string;
  participationMode?: PlayerParticipationMode;
  contextSnapshot?: EventContextSnapshot;
  situationSummary?: string;
  priorityTier?: number;
  choices: {
    choice: EventChoiceDefinition;
    isAvailable: boolean;
    unavailableReason?: string;
    calculatedSuccessChance: number;
    riskLevel: RiskLevel;
    knownCostText?: string;
    limitationNote?: string;
    requirementSummary?: string;
    isContextualDynamicChoice?: boolean;
    actionBadgeThai?: string;
    actionSignatureHash?: string;
    skillUsedName?: string;
  }[];
  scenarioContract?: EventScenarioContract;
  // Phase 9.2 Mission Context in Choice Popup (Section 32)
  missionContext?: {
    missionId: string;
    missionTitle: string;
    missionType: MissionType;
    currentStage: MissionStageKey;
    stageLabel: string;
    environmentName: string;
    partyMembers: string[];
    knownThreats: string[];
    currentObjective: string;
    estimatedRank: RankTier;
    isScouted: boolean;
  };
  // Hotfix 10.5.1 Section 9: Event Instance Idempotency & Queue Classification Fields
  definitionId?: string;
  archetypeId?: string;
  semanticSignature?: string;
  worldId?: string;
  characterId?: string;
  createdWorldMonth?: number;
  boundActorIds?: string[];
  originRecordIds?: string[];
  resolutionId?: string | null;
  status?: 'PENDING' | 'RESOLVED' | 'EXPIRED';
  occurrenceKey?: string;
  queueCategory?: 'MANDATORY' | 'SCHEDULED' | 'OPTIONAL' | 'EXPIRED' | 'RESOLVED';
}

export type SpeedMultiplier = 1 | 2 | 4 | 6 | 8 | 10;

export type PlaybackMode =
  | 'MANUAL'
  | 'RUNNING'
  | 'PAUSED_BY_USER'
  | 'PAUSED_BY_CHOICE'
  | 'PAUSED_BY_MILESTONE'
  | 'PAUSED_BY_NAVIGATION'
  | 'PAUSED_BY_ERROR'
  | 'ENDED';

export type AutoPlayStatus = PlaybackMode;

export type PopupPresentationPolicy =
  | 'BLOCKING_DECISION'
  | 'BLOCKING_ACKNOWLEDGEMENT'
  | 'BLOCKING_NAVIGATION'
  | 'NON_BLOCKING_INFORMATION'
  | 'PASSIVE_NOTIFICATION';

export type SchedulerPauseReason =
  | 'USER_PAUSE'
  | 'REQUIRED_CHOICE'
  | 'MILESTONE_ACKNOWLEDGEMENT'
  | 'SETTINGS'
  | 'SAVE_MANAGEMENT'
  | 'NAVIGATION'
  | 'ERROR'
  | 'LIFE_ENDED';

// =====================================================
// PHASE 5: MAIN STORY & TRUE BUTTERFLY EFFECT TYPES
// =====================================================
export type StoryNodeStatus =
  | 'LOCKED'
  | 'AVAILABLE'
  | 'ACTIVE'
  | 'RESOLVED'
  | 'FAILED'
  | 'EXPIRED';

export type StoryRoleType =
  | 'HERO_CANDIDATE'
  | 'GUILD_LEADER'
  | 'KINGDOM_RULER'
  | 'MILITARY_COMMANDER'
  | 'RESEARCH_LEADER'
  | 'CRISIS_RESPONDER'
  | 'ANTAGONIST'
  | 'POLITICAL_MEDIATOR';

export type PlayerParticipationMode =
  | 'DIRECT_PARTICIPANT'
  | 'SUPPORTER'
  | 'OPPOSITION'
  | 'OBSERVER'
  | 'UNAWARE';

export interface StoryActorRoleAssignment {
  role: StoryRoleType;
  labelThai: string;
  npcId: string | null;
  npcName: string;
  factionId?: string;
  assignedAtTick: number;
  previousHolderIds: string[];
  replacementHistory: {
    tick: number;
    oldNpcName: string;
    newNpcName: string;
    reason: string;
  }[];
  isPlayerHolder?: boolean;
}

export interface StoryNodeAutonomousOutcome {
  id: string;
  label: string;
  condition?: {
    minFactionPower?: number;
    minResponseProgress?: number;
    requiredFlags?: string[];
    forbiddenFlags?: string[];
    minHeroPower?: number;
    maxThreatLevel?: number;
  };
  weight: number;
  narrativeSummary: string;
  worldChanges?: Partial<{
    stability: number;
    economy: number;
    threatLevel: number;
    warTension: number;
    dungeonActivity: number;
    gateActivity: number;
    publicSafety: number;
    politicalTension: number;
    manaOrDungeonAnomaly: number;
  }>;
  setFlags?: string[];
  crisisDelta?: {
    crisisProgressDelta?: number;
    responseProgressDelta?: number;
    transitionToState?: WorldCrisisLifecycleState;
  };
  killRoleActor?: StoryRoleType;
  weakenFactionType?: 'kingdom' | 'guild' | 'cult_or_syndicate';
  nextNodeId?: string;
  endingId?: string;
  historicalImpact: string;
}

export interface StoryNodeDefinition {
  id: string;
  arcId: string;
  actNumber: 1 | 2 | 3 | 4 | 5;
  chapterId: string;
  worldId: WorldType;
  isSideArc?: boolean;
  title: string;
  narrativeTemplates: {
    direct: string;
    supporter: string;
    observer: string;
    unaware: string;
  };
  actors: StoryRoleType[];
  locations: string[];
  prerequisites: {
    minTick?: number;
    minAgeYears?: number;
    requiredResolvedNodes?: string[];
    anyOfResolvedNodes?: string[];
    forbiddenResolvedNodes?: string[];
    requiredFlags?: string[];
    forbiddenFlags?: string[];
  };
  worldRequirements?: {
    minThreat?: number;
    maxThreat?: number;
    minWarTension?: number;
    maxStability?: number;
    minDungeonOrGateActivity?: number;
    requiredCrisisState?: WorldCrisisLifecycleState[];
  };
  npcRequirements?: {
    requiredAliveRoles?: StoryRoleType[];
    minRolePower?: number;
  };
  factionRequirements?: {
    minActiveFactions?: number;
    requiresAtWar?: boolean;
  };
  playerRequirements?: {
    minRankForDirect?: RankTier;
    allowedCareersForDirect?: string[];
    minFameForDirect?: number;
    minMoneyForSupporter?: number;
  };
  priority: number;
  status?: StoryNodeStatus;
  availableChoices: EventChoiceDefinition[];
  autonomousOutcomes: StoryNodeAutonomousOutcome[];
  consequences: {
    setFlags?: string[];
    spawnCrisisId?: string;
    advanceActTo?: 1 | 2 | 3 | 4 | 5;
    triggerEndingId?: string;
  };
  nextNodes: string[];
  fallbackNodes: string[];
  historicalImpact: string;
  isSecretUntilDiscovered?: boolean;
}

export interface MainStoryEndingDefinition {
  id: string;
  worldId: WorldType;
  title: string;
  subtitle: string;
  description: string;
  historicalEpilogue: string;
  worldChanges: Partial<{
    stability: number;
    economy: number;
    threatLevel: number;
    warTension: number;
    publicSafety: number;
  }>;
  setFlags: string[];
}

export interface CausalConsequenceNode {
  id: string;
  causeEventId: string;
  causeActorId: string;
  causeActorName: string;
  actionSummary: string;
  targetIds: string[];
  affectedSystems: ('NPC' | 'FACTION' | 'WORLD' | 'CRISIS' | 'MAIN_STORY' | 'PLAYER')[];
  effects: {
    immediate: string;
    midTerm?: string;
    longTerm?: string;
    worldLevel?: string;
    stateDeltaSummary: string[];
  };
  createdMonth: number;
  effectiveMonth: number;
  resolvedMonth?: number;
  status: 'PENDING' | 'ACTIVE' | 'RESOLVED' | 'CANCELLED' | 'REROUTED';
  parentCauseId?: string;
  relatedStoryArcId?: string;
  isKnownToPlayer: boolean;
}

export interface SideStoryArcRuntimeState {
  arcId: string;
  title: string;
  world: WorldType;
  description: string;
  status: 'LOCKED' | 'ACTIVE' | 'COMPLETED' | 'FAILED';
  currentNodeId?: string;
  resolvedNodeIds: string[];
  outcomeSummary?: string;
}

export interface WorldStoryHistoryEntry {
  id: string;
  nodeId: string;
  arcId: string;
  act: number;
  tick: number;
  ageYears: number;
  title: string;
  summary: string;
  participationMode: PlayerParticipationMode;
  actors: string[];
  location: string;
  outcomeLabel: string;
  causeIds: string[];
  stateChanges: string[];
  isKnownToPlayer: boolean;
}

export interface WorldStoryState {
  mainArcId: string;
  mainArcTitle: string;
  currentAct: 1 | 2 | 3 | 4 | 5;
  actTitle: string;
  status: 'IN_PROGRESS' | 'RESOLVED_EARLY' | 'COMPLETED' | 'FAILED';
  endingId?: string;
  endingTitle?: string;
  endingSummary?: string;
  nodeStatuses: Record<string, StoryNodeStatus>;
  resolvedNodeIds: string[];
  failedNodeIds: string[];
  expiredNodeIds: string[];
  activeNodeId: string | null;
  pendingStoryEventQueue: {
    nodeId: string;
    priority: number;
    queuedAtTick: number;
    participationMode: PlayerParticipationMode;
  }[];
  lastMajorStoryChoiceTick: number;
  lastStoryProgressTick: number;
  actorRoles: Record<StoryRoleType, StoryActorRoleAssignment>;
  sideArcs: SideStoryArcRuntimeState[];
  storyHistory: WorldStoryHistoryEntry[];
  causalGraph: CausalConsequenceNode[];
  playerParticipationCount: number;
  playerParticipationModes: Record<string, PlayerParticipationMode>;
  contradictionCount: number;
}

export interface GameState {
  version: string;
  lifeId?: string;
  worldId?: string;
  sessionId?: string;
  slotGeneration?: number;
  saveRevision?: number;
  seed: number;
  rngState: number;
  tick: number; // 1 tick = 1 month
  status: 'TITLE' | 'PLAYING' | 'DEAD';
  currentFocus: MonthlyFocusType;
  speedMultiplier: SpeedMultiplier;
  playbackMode: PlaybackMode;
  wasAutoRunning: boolean;
  character: PlayerCharacter;
  world: WorldState;
  npcs: NPCEntity[];
  rivalIds?: string[];
  worldHistory?: WorldHistoricalEventRecord[];
  pendingWorldEvents?: string[];
  worldStory?: WorldStoryState;
  storyFlags: Record<string, boolean | number | string>;
  storyMemory: StoryMemoryState;
  eventCooldowns: Record<string, number>;
  completedUniqueEvents: string[];
  resolvedEventInstances: string[];
  scheduledConsequences: ScheduledConsequence[];
  butterflyLedger: ButterflyLedgerEntry[];
  pendingEvent: ActiveEventInstance | null;
  lastOutcomeBanner: {
    eventId?: string;
    title: string;
    decisionText?: string;
    choiceText?: string;
    text: string;
    riskLevel: RiskLevel;
    succeeded: boolean;
    deltas: string[];
    targetNpcId?: string;
    targetNpcName?: string;
    targetNpcRole?: string;
    relatedNpcId?: string;
    relatedNpcName?: string;
    structuredLayers?: StructuredOutcomeLayers;
  } | null;
  lifeLog: LifeLogEntry[];
  dungeonReports: DungeonExpeditionReport[];
  highestRankAchieved: RankTier;

  // =====================================================
  // PHASE 6: ADVANCED LIFE, CAREER & SOCIETY SCHEMA
  // =====================================================
  worldType?: WorldType;
  firstGateConfronted?: boolean;
  lifeStage?: LifeStageType;
  educationHistory?: EducationRecord[];
  activeEducation?: ActiveEducationState | null;
  careerProgress?: CareerProgressState;
  careerPerformance?: number;
  personalFinances?: PersonalFinanceState;
  transactionLedger?: FinancialTransactionRecord[];
  assets?: PropertyAssetRecord[];
  debts?: DebtRecord[];
  businessRegistry?: BusinessEnterpriseRecord[];
  ownershipRecords?: OwnershipRecord[];
  household?: HouseholdState;
  familyRelationships?: FamilyRelationshipRecord[];
  childrenIds?: string[];
  socialConnections?: SocialConnectionRecord[];
  socialClass?: SocialClassState;
  politicalInfluence?: PoliticalInfluenceState;
  reputationBreakdowns?: ReputationBreakdownState;
  lifeGoals?: LifeGoalState[];
  inheritancePlan?: InheritancePlanState;
  enableRomanceAndFamilyContent?: boolean;

  // =====================================================
  // PHASE 6.5: TRUE LIFE REALISM & CONTEXTUAL EVENT ENGINE
  // =====================================================
  playerLocation?: string;
  openStoryThreads?: OpenStoryThread[];
  knownFacts?: KnownFactRecord[];
  contextReferences?: string[];
  eventResolutionHistory?: EventResolutionRecord[];
  storyDiagnostics?: StoryDiagnosticTrace[];
  eventValidationVersion?: string;
  realismMetrics?: RealismQualityMetricsState;

  // =====================================================
  // PHASE 7: CONTENT EXPANSION & INFINITE REPLAYABILITY
  // =====================================================
  contentPackVersion?: string;
  lifeContextProfile?: LifeContextProfile;
  templateUsageHistory?: string[];
  eventSeenHistory?: string[];
  storyChainProgress?: Record<
    string,
    {
      chainId: string;
      chainName: string;
      currentStep: number;
      totalSteps: number;
      status: 'ACTIVE' | 'COMPLETED' | 'FAILED';
      routeTag?: string;
      endingTag?: string;
      updatedAtTick: number;
    }
  >;
  recentEventIntensities?: EventIntensityLevel[];
  lastMajorChoiceTick?: number;
  replayArchive?: LegacyLifeArchiveEntry[];

  // =====================================================
  // PHASE 7.5: ISEKAI DEATH & REINCARNATION PROLOGUE
  // =====================================================
  previousLife?: PreviousLifeRecord | null;
  isekaiPrologueActive?: boolean;

  // =====================================================
  // PHASE 8: COMPLETE GAME POLISH & ERROR RECOVERY
  // =====================================================
  developerErrors?: DeveloperErrorReport[];

  // =====================================================
  // PHASE 8.5: ADAPTIVE LIFE STORY & POWER AWARENESS
  // =====================================================
  lifePathMemory?: LifePathMemoryState;
  powerStatusOverride?: 'POWER_DORMANT' | 'POWER_SEALED' | 'POWER_LOST' | null;

  // =====================================================
  // PHASE 8.6: WORLD GENESIS, LIVING NPC & TRUE CONSEQUENCES
  // =====================================================
  worldGenesis?: WorldGenesisMetadata;
  causalConsequenceLedger?: Phase86ConsequenceRecord[];

  // =====================================================
  // PHASE 8.8: SAVE SLOT & PLAYTIME METADATA
  // =====================================================
  activeSlotId?: SaveSlotId;
  playtimeSeconds?: number;

  // =====================================================
  // PHASE 9.1: RECENT EVENT MEMORY & PACING METADATA
  // =====================================================
  recentEventMemory?: RecentEventMemoryRecord[];

  // =====================================================
  // PHASE 9.2: ADVANCED DUNGEON, GATE & ADVENTURE SIMULATION
  // =====================================================
  activeMission?: MissionInstance | null;
  availableMissions?: MissionInstance[];
  missionHistory?: MissionHistoryRecord[];
  resolvedMissionRewardIds?: string[];
  partyLeaderNpcId?: string | null;
  lastMissionRefreshTick?: number;

  // =====================================================
  // PHASE 9.2.1: NPC IDENTITY INTEGRITY & STRICT AGE VALIDATION
  // =====================================================
  nextNpcSequence?: number;
  npcRegistry?: Record<string, NPCEntity>;
  playerFamily?: PlayerFamilyLinks;
  milestoneFlags?: MilestoneResolutionFlags;
  developerEventTraces?: DeveloperEventTrace[];
  oldNameMapping?: Record<string, { oldName: string; newName: string }>;

  // =====================================================
  // PHASE 9.3: ADVANCED ORGANIZATION & KINGDOM MANAGEMENT
  // =====================================================
  organizations?: Record<string, OrganizationInstance>;
  organizationMemberships?: OrganizationMembership[];
  organizationFoundingThreads?: OrganizationFoundingThread[];
  organizationTransactions?: OrganizationTransaction[];
  organizationMonthlyReports?: OrganizationMonthlyReport[];
  playerPrimaryOrganizationId?: string | null;
  nextOrgSequence?: number;
  cityGovernanceByRegionId?: Record<string, CityGovernanceMetrics>;
  politicalLegitimacy?: PoliticalLegitimacyProfile;

  // =====================================================
  // PHASE 9.4: ADVANCED RELATIONSHIPS & NPC PERSONAL STORY
  // =====================================================
  directionalRelationships?: DirectionalRelationshipEdge[];
  sharedRelationships?: SharedRelationshipRecord[];
  commitments?: CommitmentRecord[];
  resolvedCommitmentIds?: string[];
  npcPersonalStories?: NPCPersonalStoryThread[];
  socialInteractionBudget?: SocialInteractionBudgetState;
  phase94Migrated?: boolean;
  nextCommitmentSequence?: number;
  nextPersonalStorySequence?: number;

  // =====================================================
  // PHASE 9.5: DYNAMIC ECONOMY, TRADE & INDUSTRY
  // =====================================================
  economy95?: Phase95EconomyState;
  phase95Migrated?: boolean;

  // =====================================================
  // PHASE 9.6: GLOBAL POLITICS, WAR & WORLD CONFLICTS
  // =====================================================
  politics96?: Phase96PoliticsState;
  phase96Migrated?: boolean;

  // =====================================================
  // PHASE 9.7A: GENERATIONAL GAMEPLAY & CHARACTER TRANSFER
  // =====================================================
  dynastyId?: string;
  activeCharacterId?: string;
  worldMonth?: number;
  generationNumber?: number;
  worldMilestones?: WorldMilestoneRegistry;
  lastTickCompletion?: MonthlyTickCompletionState;
  generationHistory?: GenerationHistoryEntry[];
  dynastyOverview?: DynastyCoreState;
  generationIntroBanner?: GenerationIntroBanner | null;
  lastDeathSummaryRecord?: LifeSummaryRecord | null;
  phase97AMigrated?: boolean;

  // =====================================================
  // PHASE 9.8B, 9.8C & 9.8D: WORLD CUSTOM SKILLS, NPC POWER EVOLUTION, TEACHING, MANUALS & SCHOOLS
  // =====================================================
  customSkillsRegistry?: Record<string, CustomSkillDefinition>;
  techniqueTeachingHistory?: TechniqueTeachingRecord[];
  lastNpcPowerSimWorldMonth?: number;
  techniqueManualsRegistry?: Record<string, TechniqueManualRecord>;
  powerSchoolsRegistry?: Record<string, PowerSchoolRecord>;
  manualStudyProgressByCharacterId?: Record<string, Record<string, number>>;
  lastManualStudyWorldMonthByCharacterId?: Record<string, number>;
  lastSchoolSimWorldMonth?: number;

  // Phase 9.9: Ultimate Procedural Narrative, Dynamic Story Director & Living World State
  phase99Narrative?: Phase99NarrativeState;

  // Phase 10: Next Generation Life Simulation Engine State
  phase10?: Phase10EngineState;

  // Phase 10.1.1: Cultural Naming, Family Name Consistency & Age 12 Milestone State
  phase1011Migrated?: boolean;
  nameRepairMigrationVersion?: string;
  blessingMilestonesByCharacterId?: Record<string, BlessingMilestoneRecord>;
  phase1011NameRepairBackup?: Record<
    string,
    {
      oldName: string;
      oldGivenName?: string;
      oldFamilyName?: string;
      newName: string;
      namingCultureId: NamingCultureId;
      reason: string;
    }
  >;

  // Phase 10.2: Content Balance & Replayability State
  balanceVersion?: string;
  phase102Migrated?: boolean;
  lastTriggeredEventId?: string;

  // Phase 10.3: Performance, Smart 3-Tier NPC LOD, Historical Cold Archive & Cache State
  phase103?: Phase103PerformanceState;

  // Phase 10.4: Final Polish & Release Candidate State (Achievements, Milestones, Chronicle, Release Metadata)
  phase104?: Phase104ReleaseCandidateState;

  // Hotfix 10.5.1: Central Childhood Event Director, Pacing Budget, Semantic Anti-Repetition & Childhood Memory
  narrative3?: import('../engine/narrative3/director').NarrativeMemory;
  phase1051EventDirector?: Phase1051ChildhoodDirectorState;

  // Phase 11: Living World Engine 2.0 authoritative runtime state
  engine2?: import('../engine2/types').Engine2RuntimeState;
}

export interface DeveloperErrorReport {
  id: string;
  timestamp: string;
  errorType: string;
  message: string;
  world: WorldType;
  ageMonths: number;
  tick: number;
  eventId?: string;
  seed: number;
  relevantStateSummary: string;
  stackTrace?: string;
}

// =====================================================
// PHASE 6: ADVANCED LIFE, CAREER & SOCIETY TYPES
// =====================================================
export type LifeStageType =
  | 'EARLY_CHILDHOOD'     // 0-5
  | 'CHILDHOOD_EDUCATION' // 6-11
  | 'ADOLESCENCE'         // 12-14
  | 'EARLY_CAREER_PATH'   // 15-17
  | 'ADULT_LIFE'          // 18-30
  | 'ESTABLISHED_LIFE'    // 31-50
  | 'LATE_LIFE';          // 51+

export type LifestyleTier =
  | 'POOR'
  | 'MODEST'
  | 'COMFORTABLE'
  | 'WEALTHY'
  | 'LUXURY';

export interface EducationInstitutionDefinition {
  id: string;
  name: string;
  world: WorldType;
  educationType:
    | 'family_learning'
    | 'general_school'
    | 'noble_academy'
    | 'magic_institute'
    | 'knight_academy'
    | 'craftsman_guild'
    | 'private_mentor'
    | 'vocational_school'
    | 'university'
    | 'gate_research_institute'
    | 'hunter_academy'
    | 'professional_course'
    | 'self_study';
  entryRequirements: {
    minAgeYears: number;
    maxAgeYears?: number;
    minInt?: number;
    minMana?: number;
    minStr?: number;
    minSocialClassScore?: number;
    requiredAwakened?: boolean;
  };
  tuitionPerMonth: number;
  totalTuition: number;
  durationMonths: number;
  skillsGranted: string[];
  careerOpportunities: string[];
  reputation: number; // 0-100
  description: string;
}

export interface ActiveEducationState {
  institutionId: string;
  institutionName: string;
  enrolledAtTick: number;
  monthsCompleted: number;
  durationMonths: number;
  progressPct: number;
  gpaScore: number; // 0-100
  tuitionPerMonth: number;
  teacherQuality: number;
}

export interface EducationRecord {
  id: string;
  institutionId: string;
  institutionName: string;
  educationType: string;
  enrolledTick: number;
  completedTick: number;
  graduatedAgeYears: number;
  finalScore: number;
  honors: boolean;
  skillsGranted: string[];
}

export interface CareerProgressState {
  careerId: string;
  currentLevelIndex: number; // 0..(careerLevels.length-1)
  currentLevelTitle: string;
  careerExperience: number;
  performanceScore: number;  // 0-100
  monthsAtCurrentLevel: number;
  totalWorkingMonths: number;
  specializationTrack: string;
  isUnemployed: boolean;
  unemployedMonths: number;
  isRetired: boolean;
  retiredAtAgeYears?: number;
  isAdvisor: boolean;
  pensionPerMonth: number;
  lastPayrollTick: number;
}

export interface PersonalFinanceState {
  cash: number;
  monthlyIncome: number;
  monthlySalaryIncome: number;
  monthlyBusinessIncome: number;
  monthlyInvestmentIncome: number;
  monthlySpouseContribution: number;
  monthlyExpenses: number;
  livingExpenses: number;
  familyExpenses: number;
  educationExpenses: number;
  loanPayments: number;
  maintenanceExpenses: number;
  savings: number;
  totalDebt: number;
  totalAssetValue: number;
  businessHoldingsValue: number;
  netWorth: number;
  lifestyle: LifestyleTier;
  currencyName: string;
  economicIndex: number; // baseline = 100
  missedPaymentsCount: number;
  creditScore: number;   // 0-100
  isBankrupt: boolean;
  bankruptcyCount: number;
  lastEconomyTick: number;
  transactionLedger?: FinancialTransactionRecord[];
}

export interface FinancialTransactionRecord {
  transactionId?: string;
  id?: string;
  worldMonth?: number;
  tick?: number;
  ageYears?: number;
  type?: 'INCOME' | 'EXPENSE';
  source?: string;
  category: string;
  amount: number; // positive = inflow, negative = outflow
  balanceAfter?: number;
  relatedEntityId?: string;
  description?: string;
  note?: string;
}

export type PropertyAssetCategory =
  | 'Housing'
  | 'Land'
  | 'Business Shares'
  | 'Equipment Assets'
  | 'Financial Investments'
  | 'Valuable Items';

export interface PropertyAssetTemplate {
  id: string;
  name: string;
  world: WorldType | 'common';
  category: PropertyAssetCategory;
  basePrice: number;
  monthlyIncomeRate: number;      // e.g. 0.012 = 1.2%/month
  monthlyMaintenanceRate: number; // e.g. 0.003 = 0.3%/month
  liquidity: 'HIGH' | 'MEDIUM' | 'LOW';
  volatility: number;             // 0.01 - 0.10
  minSocialClassScore?: number;
  description: string;
}

export interface PropertyAssetRecord {
  id: string;
  templateId: string;
  name: string;
  category: PropertyAssetCategory;
  purchasePrice: number;
  currentValue: number;
  ownershipShare: number; // 0-100%
  monthlyIncome: number;
  monthlyMaintenance: number;
  liquidity: 'HIGH' | 'MEDIUM' | 'LOW';
  acquiredTick: number;
}

export interface DebtRecord {
  id: string;
  name: string;
  category: 'education' | 'housing' | 'business' | 'emergency' | 'investment';
  principal: number;
  interestRateMonthly: number; // e.g. 0.008 = 0.8% per month
  remainingBalance: number;
  monthlyPayment: number;
  creditorId: string;
  creditorName: string;
  status: 'ACTIVE' | 'ARREARS' | 'PAID_OFF' | 'DEFAULTED';
  createdTick: number;
  lastInterestTick: number;
  missedMonths: number;
}

export interface BusinessTemplateDefinition {
  id: string;
  name: string;
  world: WorldType;
  industry: string;
  minCapital: number;
  baseRevenue: number;
  baseOperatingCost: number;
  baseEmployees: number;
  requiredInt?: number;
  requiredCareerCategories?: CareerDefinition['category'][];
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  description: string;
}

export interface BusinessEnterpriseRecord {
  id: string;
  templateId: string;
  name: string;
  ownerIds: string[];
  playerOwnershipPct: number; // 0-100
  world: WorldType;
  industry: string;
  location: string;
  capital: number;
  cash: number;
  assets: number;
  monthlyRevenue: number;
  monthlyOperatingCosts: number;
  lastOperatingProfit: number;
  lastOwnerDistribution: number;
  employees: number;
  businessLevel: number; // 1 - 5
  reputation: number;    // 0 - 100
  marketShare: number;   // 1 - 100
  risks: string[];
  status: 'ACTIVE' | 'EXPANDING' | 'STRUGGLING' | 'BANKRUPT' | 'SOLD';
  foundedTick: number;
  lastProcessedTick: number;
}

export interface OwnershipRecord {
  entityId: string;
  entityType: 'business' | 'asset';
  entityName: string;
  owners: {
    ownerId: string;
    ownerName: string;
    sharePct: number; // Sum across owners must be <= 100
  }[];
}

export interface HouseholdState {
  id: string;
  memberIds: string[]; // 'player' + living spouse + living dependent children/parents
  homeId: string | null;
  homeName: string;
  sharedBudget: number;
  monthlyExpenses: number;
  financialStress: number; // 0-100
  familyStability: number; // 0-100
  majorEvents: string[];
  lastUpdatedTick: number;
}

export interface FamilyRelationshipRecord {
  npcId: string;
  npcName: string;
  relation: 'parent' | 'sibling' | 'spouse' | 'child' | 'lover';
  marriedAtTick?: number;
  divorcedAtTick?: number;
  isDependent: boolean;
  alive: boolean;
}

export type SocialConnectionCategory =
  | 'Family'
  | 'Friends'
  | 'Colleagues'
  | 'Mentors'
  | 'Rivals'
  | 'Business Partners'
  | 'Political Connections'
  | 'Guild Connections';

export interface SocialConnectionRecord {
  npcId: string;
  npcName: string;
  category: SocialConnectionCategory;
  influenceValue: number; // 0-100
  trustLevel: number;     // -100..100
  lastInteractionTick: number;
  notes: string;
}

export type IsekaiSocialClassTier =
  | 'Commoner'
  | 'Skilled Citizen'
  | 'Merchant Class'
  | 'Upper Class'
  | 'Nobility'
  | 'Royalty';

export type HunterSocialClassTier =
  | 'Low Income'
  | 'Working Class'
  | 'Middle Class'
  | 'Upper Class'
  | 'Elite Influence';

export interface SocialClassState {
  tier: IsekaiSocialClassTier | HunterSocialClassTier;
  labelThai: string;
  rankIndex: number; // 0..5
  score: number;     // 0..100
  titleGranted?: string;
  mobilityHistory: {
    tick: number;
    ageYears: number;
    fromTier: string;
    toTier: string;
    reason: string;
  }[];
}

export interface PoliticalInfluenceState {
  score: number; // 0-100
  officeTitle: string;
  affiliatedInstitution: string;
  factionId: string | null;
  supportedPolicy: string;
  publicSupport: number; // 0-100
  policyHistory: string[];
}

export interface ReputationBreakdownState {
  personal: number;          // 0-100
  professional: number;      // 0-100
  faction: number;           // 0-100
  publicRecognition: number; // 0-100
}

export interface LifeGoalState {
  id: string;
  title: string;
  world: WorldType;
  category: 'power' | 'wealth' | 'family' | 'research' | 'social' | 'peace';
  description: string;
  currentTier: 0 | 1 | 2 | 3;
  progressPct: number; // 0-100
  tier1Desc: string;
  tier2Desc: string;
  tier3Desc: string;
  status:
    | 'ACTIVE'
    | 'ACHIEVED_TIER_1'
    | 'ACHIEVED_TIER_2'
    | 'COMPLETED_TIER_3'
    | 'FAILED'
    | 'ABANDONED';
  legacyScoreBonus: number;
  switchedCount: number;
}

export interface InheritancePlanState {
  primaryHeirNpcId: string | null;
  primaryHeirName: string;
  distributionRule: 'EQUAL_FAMILY' | 'PRIMARY_HEIR' | 'SPOUSE_FIRST' | 'CHARITY_AND_GUILD';
  // Phase 9.7C: Will Editor & Intestate Succession (optional for backward-compatible saves)
  willStatus?: 'INTESTATE' | 'VALID_WILL';
  willMode?: WillDistributionMode;
  willWrittenAtWorldMonth?: number;
  willLastUpdatedAtWorldMonth?: number;
  customHeirShares?: WillHeirAllocation[];
  specificAssetBequests?: Record<string, string>;
  specificBusinessBequests?: Record<string, string>;
  charitySharePct?: number;
  personalMessageThai?: string;
  orgSuccessionNominations?: Record<string, string>;
  lastEstateAudit?: EstateSettlementReport;
  executedAtDeath?: {
    executedForCharacterId?: string;
    executedAtWorldMonth?: number;
    grossEstateValue: number;
    debtsSettledFromEstate: number;
    unpaidDebtWrittenOff: number;
    estateTaxPaid?: number;
    legalDisputeFees?: number;
    charityDonated?: number;
    assetsLiquidatedForDebt?: string[];
    businessesLiquidatedForDebt?: string[];
    disputeOccurred?: boolean;
    disputeSummaryThai?: string;
    orgSuccessionOutcomes?: OrganizationSuccessionOutcome[];
    netDistributedValue: number;
    distributions: {
      heirNpcId: string;
      heirName: string;
      relation: string;
      cashReceived: number;
      assetsReceived: string[];
      assetIdsReceived?: string[];
      businessesReceived: string[];
      businessIdsReceived?: string[];
      titleOrLegacyReceived: string;
    }[];
    summaryText: string;
  };
}

// =====================================================
// PHASE 6.5: TRUE LIFE REALISM & CONTEXTUAL EVENT TYPES
// =====================================================
export type ConsistencyValidationGroup =
  | 'A_TIME'
  | 'B_CHARACTER'
  | 'C_NPC'
  | 'D_RELATIONSHIP'
  | 'E_LOCATION'
  | 'F_WORLD'
  | 'G_STORY'
  | 'H_RESOURCE'
  | 'I_KNOWLEDGE'
  | 'J_OUTCOME';

export interface EventConsistencyValidationResult {
  valid: boolean;
  eventId: string;
  passedGroups: ConsistencyValidationGroup[];
  failedGroup?: ConsistencyValidationGroup;
  failureReason?: string;
  reasonCode?: EventRejectionReasonCode;
}

export interface EventContextSnapshot {
  eventId: string;
  triggerReason: string;
  tick: number;
  ageMonths: number;
  ageDisplay: string;
  world: WorldType;
  locationId: string;
  relevantNpcIds: string[];
  relevantFactionIds: string[];
  currentFacts: {
    careerId: string;
    careerName: string;
    isUnemployed: boolean;
    isRetired: boolean;
    isGuildMember: boolean;
    awakened: boolean;
    rank: RankTier;
    cash: number;
    totalDebt: number;
    hasSpouse: boolean;
    spouseName?: string;
    livingChildrenCount: number;
    permanentInjuries: string[];
    activeInjuries: string[];
    activeCrisisState?: string;
    isWarActive: boolean;
  };
  historicalFacts: {
    pastCareers: string[];
    highestRankAchieved: RankTier;
    completedChains: string[];
    majorDecisionsCount: number;
    recentEventIds: string[];
    refusedGuildOffer: boolean;
    hadBankruptcy: boolean;
    pastInjuriesCount: number;
  };
  historyReferences: string[];
  activeStoryFlags: string[];
  knownFactKeys: string[];
  availableResources: {
    money: number;
    netWorth: number;
    equippedItems: string[];
    ownedBusinessCount: number;
    activeBusinessCount: number;
  };
}

export type OpenStoryThreadStatus =
  | 'OPEN'
  | 'WAITING'
  | 'RESOLVED'
  | 'FAILED'
  | 'EXPIRED'
  | 'CANCELLED';

export interface OpenStoryThread {
  id: string;
  title: string;
  category: 'career' | 'relationship' | 'guild' | 'business' | 'debt' | 'crisis' | 'promise' | 'investigation';
  summary: string;
  createdTick: number;
  dueTick: number;
  expiryTick: number;
  status: OpenStoryThreadStatus;
  sourceEventId?: string;
  sourceChoiceId?: string;
  relatedNpcId?: string;
  relatedNpcName?: string;
  actorBindings?: Record<string, string>;
  relatedBusinessId?: string;
  relatedFactionId?: string;
  followUpEventId?: string;
  resolutionNote?: string;
}

export interface KnownFactRecord {
  id: string;
  factKey: string;
  title: string;
  category: 'WORLD' | 'NPC' | 'GATE' | 'POLITICS' | 'SECRET';
  discoveredAtTick: number;
  source: string;
  isSecret: boolean;
}

export interface EventResolutionRecord {
  instanceId: string;
  tick: number;
  ageMonths: number;
  eventId: string;
  eventTitle: string;
  choiceId: string;
  choiceText: string;
  succeeded: boolean;
  outcomeSummary: string;
  location: string;
  targetNpcId?: string;
}

export interface StoryDiagnosticTrace {
  tick: number;
  ageDisplay: string;
  eventId: string;
  eventTitle: string;
  triggerReason: string;
  priorityTier: number;
  passedConditions: ConsistencyValidationGroup[];
  relevantNpcId?: string;
  relevantNpcName?: string;
  locationContext: string;
  historyRefs: string[];
  choiceDiagnostics: {
    choiceId: string;
    text: string;
    available: boolean;
    reason?: string;
    successChance: number;
    limitationNote?: string;
  }[];
  outcomeCalculation?: {
    choiceId: string;
    roll: number;
    chance: number;
    succeeded: boolean;
  };
  consequencesCreated: string[];
  chainStepInfo?: string;
}

export interface RealismQualityMetricsState {
  invalidEventsRejected: number;
  contradictionsPrevented: number;
  duplicateOutcomesPrevented: number;
  brokenChainsRerouted: number;
  timelineErrorsPrevented: number;
  remoteEncountersAdapted: number;
  injuryPenaltiesApplied: number;
}

// =====================================================
// PHASE 7: CONTENT EXPANSION & INFINITE REPLAYABILITY TYPES
// =====================================================
export type EventIntensityLevel = 0 | 1 | 2 | 3 | 4 | 5;

export interface LifeContextProfile {
  originType: string;
  talentProfile: 'COMBAT' | 'MAGIC' | 'INTELLECT' | 'COMMERCE' | 'SOCIAL' | 'BALANCED';
  careerInterests: string[];
  socialBackground: 'DESTITUTE' | 'COMMONER' | 'MIDDLE_CLASS' | 'NOBLE_ELITE';
  personalGoals: string[];
  worldCircumstances: string;
  lifeTraits: string[];
}

export interface ContentPackDefinition {
  packId: string;
  version?: string;
  title?: string;
  nameThai?: string;
  world: WorldType | 'common';
  batchNumber?: number;
  ageBrackets?: string[];
  categories?: string[];
  events: GameEventDefinition[];
  storyChainIds?: string[];
}

export interface ContentValidationReport {
  valid: boolean;
  packCount: number;
  totalEventsChecked: number;
  newPhase7EventsCount: number;
  phase7CommonCount: number;
  phase7IsekaiCount: number;
  phase7HunterCount: number;
  phase7ChainsCount: number;
  duplicateIds: string[];
  missingReferences: string[];
  invalidPrerequisites: string[];
  missingOutcomes: string[];
  impossibleAgeConditions: string[];
  brokenStoryChains: string[];
  missingTemplateVariables: string[];
}

export interface ContentCoverageReport {
  totalEvents: number;
  byWorld: {
    common: number;
    isekai: number;
    hunter: number;
  };
  byAgeStage: {
    age0_5: number;
    age6_11: number;
    age12_14: number;
    age15_20: number;
    age21_30: number;
    age31_50: number;
    age51_70: number;
    age71Plus: number;
  };
  byCategory: Record<string, number>;
  civilianAccessibleCount: number;
  lateLifeEventsCount: number;
  injuryRecoveryEventsCount: number;
  merchantCommerceEventsCount: number;
  rareEventsCount: number;
  totalChainsCount: number;
  phase7ChainsCount: number;
}

export interface LegacyLifeArchiveEntry {
  lifeId: string;
  seed: number;
  world: WorldType;
  characterName: string;
  origin: string;
  race: string;
  mainCareer: string;
  highestRank: RankTier;
  ageYearsReached: number;
  majorChoicesCount: number;
  importantRelationships: string[];
  worldEnding: string;
  lifeGoalCompleted: string;
  majorAchievements: string[];
  deathCause: string;
  seenEventIds: string[];
  completedAtTimestamp: string;
}

// =====================================================
// PHASE 7.5: ISEKAI DEATH & REINCARNATION PROLOGUE TYPES
// =====================================================
export type PreviousLifeOriginType = 'REINCARNATED' | 'SUMMONED';

export type PreviousLifeOccupationTag =
  | 'former_student'
  | 'former_teacher'
  | 'former_researcher'
  | 'former_merchant'
  | 'former_office_worker'
  | 'former_craftsman'
  | 'former_business_owner'
  | 'former_retiree'
  | 'former_medical'
  | 'former_service_worker'
  | 'former_laborer'
  | 'former_freelancer';

export type DeathScenarioCategory =
  | 'ACCIDENT'
  | 'ILLNESS'
  | 'NATURAL_DEATH'
  | 'NATURAL_DISASTER'
  | 'SACRIFICE_RESCUE'
  | 'WORK_UNEXPECTED';

export type DeathEmotionalTone =
  | 'DRAMATIC'
  | 'EMOTIONAL'
  | 'PEACEFUL'
  | 'UNEXPECTED'
  | 'BITTERSWEET';

export interface DeathScenarioDefinition {
  id: string;
  codeNumber: number; // 1..30+
  category: DeathScenarioCategory;
  categoryLabelThai: string;
  title: string;
  causeLabel: string;
  minAge: number;
  maxAge: number;
  allowedOccupationTags?: PreviousLifeOccupationTag[];
  requiresFamilyLivingSituation?: boolean;
  situationTemplates: string[]; // >= 2 variations
  finalMomentTemplates: string[]; // >= 2 variations
  finalMemoryTemplates: string[]; // >= 2 variations
  emotionalTone: DeathEmotionalTone;
  emotionalToneLabelThai: string;
  rarityWeight: number;
}

export interface PreviousLifeRecord {
  previousLifeId: string;
  originType: PreviousLifeOriginType;
  name: string;
  ageAtDeathYears: number;
  ageBracketLabel: string;
  occupation: string;
  occupationTag: PreviousLifeOccupationTag;
  occupationAffinitySummary: string;
  livingSituation: string;
  hasFamilyHousehold: boolean;
  personality: string;
  importantRelationships: string;
  lifeDream: string;
  unresolvedWish: string;
  deathScenarioId: string;
  deathCategory: DeathScenarioCategory;
  deathCategoryLabelThai: string;
  deathTitle: string;
  deathCause: string;
  deathCircumstances: string;
  deathNarrative: string;
  finalMomentText: string;
  finalMemory: string;
  emotionalTone: DeathEmotionalTone;
  emotionalToneLabelThai: string;
  betweenWorldsNarrative: string;
  reincarnationNarrative: string;
  rebirthSummaryText: string;
  pastLifeMemoryReflections: string[];
  prologueCompleted: boolean;
}

// =====================================================
// PHASE 8.5: ADAPTIVE LIFE STORY & POWER AWARENESS TYPES
// =====================================================
export type PowerStatusCode =
  | 'UNAWAKENED'
  | 'NO_ACTIVE_POWER'
  | 'AWAKENED'
  | 'POWER_AVAILABLE'
  | 'POWER_DORMANT'
  | 'POWER_SEALED'
  | 'POWER_LOST'
  | 'UNKNOWN';

export type PowerTierLevel =
  | 'NO_POWER'
  | 'LOW_POWER'
  | 'MEDIUM_POWER'
  | 'HIGH_POWER'
  | 'LEGENDARY_POWER';

export interface PowerHistoryEntry {
  id: string;
  tick: number;
  ageYears: number;
  ageMonths: number;
  title: string;
  detail: string;
  powerDelta?: number;
  newStatus?: PowerStatusCode;
}

export interface PowerStatusViewModel {
  world: WorldType;
  statusCode: PowerStatusCode;
  statusLabelThai: string;
  powerTier: PowerTierLevel;
  powerTierLabelThai: string;
  powerTypeOrAffinityLabel: string;
  blessingOrSourceLabel: string;
  manaCurrent: number;
  manaMax: number;
  manaDisplay: string;
  supernaturalPowerValue: number;
  baseCombatPower: number;
  effectiveCombatPower: number;
  equipmentPowerBonus: number;
  injuryPenaltyPct: number;
  certifiedRankLabel: string;
  masteryOrStabilityLabel: string;
  activeSkills: {
    id: string;
    name: string;
    level: number;
    mastery?: number;
    masteryTierThai?: string;
    category: string;
    skillType?: SkillTypeCode;
    description: string;
  }[];
  powerRestrictions: string[];
  compactHeaderSummary: string;
  // Phase 8.7 Separated Power Status ViewModel Fields
  innateTalentName?: string;
  innateTalentDesc?: string;
  awakeningStage?: AwakeningStageStatus;
  awakeningStageLabelThai?: string;
  powerUsageStatus?: PowerUsageStatus;
  powerUsageStatusLabelThai?: string;
  powerDefinitionId?: string;
  powerNameThai?: string;
  powerDescriptionThai?: string;
  powerRarity?: LifeRarity;
  powerLimitationsThai?: string[];
  hunterRegistered?: boolean;
  hunterRegistrationLabelThai?: string;
  learnedSkillsCount?: number;
  availableSkillsCount?: number;
  activeSummons?: SummonEntityState[];
}

export type LifePathArchetype =
  | 'WARRIOR_PATH'
  | 'MAGIC_PATH'
  | 'HUNTER_PATH'
  | 'SCHOLAR_PATH'
  | 'MERCHANT_PATH'
  | 'LEADERSHIP_PATH'
  | 'FAMILY_PATH'
  | 'EXPLORER_PATH'
  | 'SUPPORT_PATH'
  | 'PEACEFUL_PATH';

export type BehaviorTendencyKey =
  | 'BRAVERY'
  | 'CAUTION'
  | 'COMPASSION'
  | 'AMBITION'
  | 'LOYALTY'
  | 'INDEPENDENCE'
  | 'RESPONSIBILITY'
  | 'CURIOSITY'
  | 'BUSINESS_MIND'
  | 'FAMILY_ORIENTATION';

export interface LifePathMemoryState {
  focusMonths: Record<MonthlyFocusType, number>;
  recentFocusWindow: MonthlyFocusType[]; // Last 12 months
  dominantPaths: LifePathArchetype[];
  recentDirection: LifePathArchetype;
  lifetimeExperienceSummary: string[];
  behaviorTendencies: Record<BehaviorTendencyKey, number>;
  meaningfulActionsCount: number;
  powerHistory: PowerHistoryEntry[];
  activityStreaks: {
    currentFocus: MonthlyFocusType;
    consecutiveMonths: number;
  };
}

// =====================================================
// PHASE 8.6: WORLD GENESIS, LIVING NPC & TRUE CONSEQUENCES TYPES
// =====================================================
export type NPCFunctionalArchetype =
  | 'PARENT'
  | 'GUARDIAN'
  | 'SIBLING'
  | 'CLASSMATE'
  | 'TEACHER'
  | 'MENTOR'
  | 'FRIEND'
  | 'RIVAL'
  | 'EMPLOYER'
  | 'COLLEAGUE'
  | 'MERCHANT'
  | 'HEALER'
  | 'RESEARCHER'
  | 'GUILD_LEADER'
  | 'GUILD_MEMBER'
  | 'CITY_LEADER'
  | 'POLITICAL_ACTOR'
  | 'MAIN_STORY_ACTOR'
  | 'SPOUSE'
  | 'CHILD'
  | 'CITIZEN';

export type NPCSocialRelationType =
  | 'family'
  | 'friend'
  | 'colleague'
  | 'classmate'
  | 'mentor_student'
  | 'rival'
  | 'business_partner'
  | 'guildmate'
  | 'political_ally'
  | 'enemy';

export interface NPCSocialLink {
  targetNpcId: string;
  targetNpcName: string;
  targetName?: string;
  relationType: NPCSocialRelationType;
  relationLabelThai: string;
  strength: number; // -100 to 100
  originNote: string;
}

export interface WorldGenesisMetadata {
  worldSeed: number;
  genesisSeed?: number;
  worldType: WorldType;
  genesisVersion: string;
  familyOriginType:
    | 'COMPLETE_FAMILY'
    | 'MERCHANT_HOUSE'
    | 'NOBLE_ELITE_HOUSE'
    | 'HUMBLE_WORKING_FAMILY'
    | 'SINGLE_PARENT_FAMILY'
    | 'GUARDIAN_UPBRINGING';
  familyId: string;
  totalNpcsAtGenesis: number;
  totalPersistentNpcs?: number;
  tier1Count: number;
  tier2Count: number;
  abstractPopulationTotal: number;
  socialLinksCreated: number;
  roleCoverage: Record<string, number>;
  regionNpcCounts: Record<string, number>;
  validated: boolean;
  validationNotes: string[];
  diagnosticsCounters: {
    missingActorBindingsPrevented: number;
    invalidNpcReferencesRepaired: number;
    unresolvedTemplatesSanitized: number;
    cjkCharactersSanitized: number;
    duplicateResolutionsBlocked: number;
    appliedConsequencesCount: number;
  };
}

export interface StructuredOutcomeLayers {
  playerEffects: string[];
  npcEffects: string[];
  relationshipEffects: string[];
  careerAndResourceEffects: string[];
  worldAndFactionEffects: string[];
  longTermThreads: string[];
}

export interface Phase86ConsequenceRecord {
  id: string;
  resolutionId: string;
  sourceEventId: string;
  sourceEventTitle: string;
  sourceChoiceId: string;
  sourceChoiceText: string;
  sourceActorId: string;
  affectedEntityIds: string[];
  parentConsequenceIds: string[];
  effectType: 'PLAYER' | 'NPC' | 'SOCIAL_NETWORK' | 'ORGANIZATION' | 'WORLD' | 'FUTURE_HISTORY';
  summary: string;
  stateChanges: string[];
  createdWorldMonth: number;
  effectiveWorldMonth: number;
  status: 'PENDING' | 'APPLIED' | 'DEFERRED' | 'CANCELLED' | 'EXPIRED';
  visibility: 'KNOWN_TO_PLAYER' | 'WORLD_PUBLIC' | 'HIDDEN';
}

// =====================================================
// PHASE 8.7: AWAKENING FIX & MASSIVE SKILL EXPANSION TYPES
// =====================================================
export type AwakeningStageStatus =
  | 'NOT_ELIGIBLE'      // ก่อนช่วงประเมิน (เช่น อายุ < 12 หรือก่อน First Gate)
  | 'AWAKENING_PENDING' // ถึงเกณฑ์รอการประเมินพลัง
  | 'UNAWAKENED'        // ประเมินแล้วแต่ยังไม่ตื่นพลัง (พลเรือนทั่วไป)
  | 'AWAKENED';         // ตื่นพลังเรียบร้อยแล้ว

export type PowerUsageStatus =
  | 'ACTIVE'            // พลังพร้อมใช้งานเต็มที่
  | 'DORMANT'           // พลังยังไม่ตื่นหรือหลับใหล
  | 'RESTRICTED'        // ถูกจำกัดการใช้งานชั่วคราว (เช่น บาดเจ็บรุนแรง/มานาหมด)
  | 'SEALED'            // พลังถูกผนึก
  | 'LOST';             // สูญเสียพลัง

export interface PowerDefinition {
  powerId: string;
  worldType: WorldType;
  powerName: string;
  powerCategory: string;
  awakeningType?: HunterAwakeningType;
  elementalAffinity?: ElementalAffinityType;
  rarity: LifeRarity;
  requiresAwakening: boolean;
  description: string;
  starterSkillIds: string[];
  learnableSkillIds: string[];
  statModifiers: Partial<Record<CoreTrainableStat, number>>;
  flatPowerBonus: number;
  limitations: string[];
  evolutionRoutes: {
    targetPowerName: string;
    requiredSkillId?: string;
    requiredMastery?: number;
    bonusPower: number;
    description: string;
  }[];
}

export interface SummonEntityState {
  summonId: string;
  sourceSkillId: string;
  name: string;
  role: 'SCOUT' | 'GUARD' | 'BEAST' | 'SPIRIT' | 'GOLEM' | 'HIGH_GUARDIAN';
  power: number;
  defense: number;
  manaCostPerMonth: number;
  durationMonthsRemaining: number; // -1 = continuous while mana available
  status: 'ACTIVE' | 'RESTING' | 'DISMISSED';
}

// =====================================================
// PHASE 8.8: MAIN MENU, SETTINGS & 3-SLOT SAVE MANAGEMENT TYPES
// =====================================================
export type SaveSlotId = 1 | 2 | 3;

export type SaveSlotStatus =
  | 'EMPTY'
  | 'CREATING'
  | 'ACTIVE'
  | 'SAVING'
  | 'LOADING'
  | 'DELETING'
  | 'COMPLETED'
  | 'PENDING_SUCCESSION'
  | 'CORRUPTED'
  | 'ERROR';

export type GameScreenMode =
  | 'MAIN_MENU'
  | 'SAVE_SLOT_SELECTION'
  | 'WORLD_SELECTION'
  | 'PREVIOUS_LIFE_PROLOGUE'
  | 'WORLD_GENERATION'
  | 'GAMEPLAY'
  | 'LOAD_GAME'
  | 'SETTINGS'
  | 'HOW_TO_PLAY'
  | 'LEGACY_ARCHIVE'
  | 'FEEDBACK'
  | 'ABOUT_GAME'
  | 'DEATH_SUMMARY';

export interface SaveMetadata {
  slotId: SaveSlotId;
  saveVersion: string;
  gameVersion: string;
  lifeId?: string;
  worldId?: string;
  sessionId?: string;
  slotGeneration?: number;
  saveRevision?: number;
  createdAt: number;
  updatedAt: number;
  characterName: string;
  gender: Gender;
  worldType: WorldType;
  ageYears: number;
  ageMonths: number;
  race: string;
  career: string;
  rank: RankTier;
  powerStatus: string;
  lifeStatus: 'ALIVE' | 'DECEASED';
  hasPendingEvent?: boolean;
  pendingEventTitle?: string;
  playtimeSeconds: number;
  worldSeed: number;
  // Phase 9.7A Generational Save Metadata
  dynastyId?: string;
  dynastyName?: string;
  generationNumber?: number;
  worldMonth?: number;
  activeCharacterId?: string;
  // Phase 9.7F Save Optimization Metadata
  payloadSizeBytes?: number;
  compactionApplied?: boolean;
  // Phase 10.4 Release Candidate Metadata
  pendingSuccession?: boolean;
  worldYear?: number;
}

export interface SaveSlotRecord {
  slotId: SaveSlotId;
  status: SaveSlotStatus;
  metadata: SaveMetadata | null;
  gameState: GameState | null;
  hasBackup: boolean;
  corruptionReason?: string;
  slotGeneration?: number;
  saveRevision?: number;
  lifeId?: string | null;
  worldId?: string | null;
  sessionId?: string | null;
  errorMessage?: string;
}

export interface SaveCommitToken {
  slotId: SaveSlotId;
  lifeId: string;
  worldId?: string;
  dynastyId?: string;
  characterId?: string;
  sessionId: string;
  slotGeneration: number;
  saveRevision?: number;
}

export interface SlotRegistryEntry {
  slotId: SaveSlotId;
  slotGeneration: number;
  saveRevision: number;
  activeLifeId: string | null;
  activeWorldId: string | null;
  activeSessionId: string | null;
  deletedAt: number | null;
  deletedGeneration: number | null;
  updatedAt: number;
}

export type SaveDiagnosticOperationType =
  | 'SAVE'
  | 'AUTO_SAVE'
  | 'CREATE_NEW_LIFE'
  | 'LOAD'
  | 'DELETE'
  | 'RECOVER_BACKUP'
  | 'IMPORT'
  | 'MIGRATE'
  | 'CROSS_TAB_SYNC'
  | 'SUCCESSOR_TRANSFER';

export interface SaveDiagnosticLogEntry {
  timestamp: string;
  operationType: SaveDiagnosticOperationType;
  slotId: SaveSlotId | null;
  lifeId: string | null;
  sessionId: string | null;
  slotGeneration: number | null;
  saveRevision: number | null;
  errorCode?: string;
  errorMessage?: string;
  status: 'SUCCESS' | 'REJECTED_STALE' | 'ERROR';
}

export interface SaveOperationResult {
  success: boolean;
  record?: SaveSlotRecord;
  error?: string;
  errorCode?: string;
  rejectedStale?: boolean;
  slotGeneration?: number;
  saveRevision?: number;
}

export interface CrossTabSaveEvent {
  type: 'SLOT_SAVED' | 'SLOT_DELETED' | 'SLOT_CREATED' | 'SLOT_IMPORTED' | 'ALL_RESET';
  slotId: SaveSlotId | null;
  slotGeneration?: number;
  lifeId?: string | null;
  sessionId?: string | null;
  senderTabId: string;
  timestamp: number;
}

export interface GlobalGameSettings {
  version: string;
  // 1) Gameplay
  defaultSpeed: SpeedMultiplier;
  autoStartOnNewLife: boolean;
  autoSaveEnabled: boolean;
  autoSaveIntervalMonths: 1 | 3 | 6 | 12;
  autoScrollLifeLog: boolean;
  showBeginnerTips: boolean;
  // 2) Display
  fontSize: 'small' | 'normal' | 'large';
  animationsEnabled: boolean;
  reducedMotion: boolean;
  hideMinorLogDetails: boolean;
  themeMode: 'world_auto' | 'isekai' | 'hunter';
  // 3) Language
  language: 'th';
  // 4) Phase 10 Difficulty Architecture
  difficultyMode?: GameDifficultyMode;
  // 5) Phase 10.4 Audio & Presentation Settings
  masterVolume?: number;
  musicVolume?: number;
  sfxVolume?: number;
  muted?: boolean;
  visualEffectIntensity?: 'full' | 'balanced' | 'minimal';
}

export interface LegacyArchiveRecord {
  archiveId: string;
  slotId?: SaveSlotId;
  completedAt: number;
  completedAtIso: string;
  worldType: WorldType;
  worldSeed: number;
  characterName: string;
  gender: Gender;
  race: string;
  finalAgeYears: number;
  finalAgeMonths: number;
  careerName: string;
  careerHistory: string[];
  highestRank: RankTier;
  powerStatus: string;
  blessingOrPowerName: string;
  netWorthAtDeath: number;
  currencyName: string;
  deathCause: string;
  epitaph: string;
  achievements: string[];
  turningPoints: string[];
  notableRelationships: {
    name: string;
    role: string;
    affection: number;
    alive: boolean;
  }[];
  previousLifeSummary?: {
    originType: PreviousLifeOriginType;
    name: string;
    ageAtDeathYears: number;
    occupation: string;
    deathScenarioTitle: string;
    unresolvedWish: string;
  } | null;
  fullSummary: LifeSummaryRecord;
}

export type FeedbackReportCategory =
  | 'BUG_REPORT'
  | 'EVENT_STORY_ISSUE'
  | 'UI_LAYOUT_ISSUE'
  | 'BALANCE_ISSUE'
  | 'FEATURE_SUGGESTION'
  | 'GENERAL_BUG'
  | 'NPC_AND_NAMES'
  | 'EVENT_AND_CHOICES'
  | 'POWER_AND_SKILLS'
  | 'SAVE_SYSTEM'
  | 'PERFORMANCE'
  | 'THAI_LOCALIZATION'
  | 'SUGGESTION';

export interface FeedbackBugReportPayload {
  reportId: string;
  createdAtIso: string;
  category: FeedbackReportCategory;
  categoryLabelThai: string;
  title: string;
  description: string;
  stepsToReproduce: string;
  attachDiagnosticData: boolean;
  diagnostics?: {
    gameVersion: string;
    saveSchemaVersion: string;
    contentVersion?: string;
    balanceVersion?: string;
    slotId: SaveSlotId | null;
    worldId?: string | null;
    worldType: WorldType | null;
    worldMonth?: number | null;
    characterId?: string | null;
    ageYears: number | null;
    ageMonths: number | null;
    careerName: string | null;
    rank: RankTier | null;
    activeEventId: string | null;
    activeEventTitle: string | null;
    worldSeed: number | null;
    recentErrorsCount: number;
    errorCode?: string | null;
  };
}

// =====================================================
// PHASE 9: PLAYABLE RELEASE & FINAL GAME EXPERIENCE (VERSION 1.0 RC)
// =====================================================
export type LifeTimelineStageKey =
  | 'CHILDHOOD_0_5'
  | 'SCHOOL_6_11'
  | 'EARLY_CAREER_12_17'
  | 'ACHIEVEMENT_18_30'
  | 'MIDDLE_AGE_31_50'
  | 'LATE_LIFE_51_PLUS';

export interface LifeTimelineStageSummary {
  stageKey: LifeTimelineStageKey;
  stageLabelThai: string;
  ageRangeText: string;
  minAgeYears: number;
  maxAgeYears: number | null;
  reached: boolean;
  headlineSummary: string;
  keyEvents: string[];
  keyRelationships: string[];
  careerOrEducationNote: string;
}

export type AchievementCategory =
  | 'COMMON_LIFE'
  | 'ISEKAI'
  | 'HUNTER'
  | 'WORLD_IMPACT';

export interface GameAchievementRecord {
  id: string;
  title: string;
  category: AchievementCategory;
  categoryLabelThai: string;
  description: string;
  conditionSummaryThai: string;
  unlocked: boolean;
  unlockEvidence?: string;
}

export interface FTUETutorialStep {
  stepNumber: number;
  titleThai: string;
  subtitleThai: string;
  explanationThai: string;
  highlightBadgeThai: string;
  tipThai: string;
}

export type DevQAFixturePresetId =
  | 'age_12_youth'
  | 'hunter_rank_e'
  | 'hunter_rank_s'
  | 'permanent_injury'
  | 'married_family'
  | 'unemployed_adult'
  | 'near_death_elder';

export interface ContentCompletionAuditReport {
  gameVersion: string;
  saveSchemaVersion: string;
  contentVersion: string;
  totalEventsCount: number;
  commonEventsCount: number;
  isekaiEventsCount: number;
  hunterEventsCount: number;
  storyChainsCount: number;
  mainStoryNodesCount: number;
  sideStoryNodesCount: number;
  mainStoryEndingsCount: number;
  totalSkillsCount: number;
  commonSkillsCount: number;
  isekaiSkillsCount: number;
  hunterSkillsCount: number;
  previousLifeScenariosCount: number;
  initialPersistentNpcTarget: string;
  placeholderEventsFound: number;
  missingSkillHandlersFound: number;
  cjkViolationsFound: number;
  unresolvedTemplateTokensFound: number;
}

// =====================================================
// PHASE 9.1: EVENT INTELLIGENCE & MEANINGFUL CHOICES TYPES
// =====================================================
export type EventSituationTag =
  | 'CHILDHOOD_DEVELOPMENT'
  | 'CHILDHOOD_HOME'
  | 'EDUCATION_ACADEMIC'
  | 'SCHOOL_CLASSROOM'
  | 'SCHOLAR_RESEARCH'
  | 'MENTORSHIP_TRAINING'
  | 'TRAINING_DRILL'
  | 'FRIENDSHIP_SOCIAL'
  | 'FRIENDSHIP_TRUST'
  | 'SOCIAL_REPUTATION'
  | 'MORAL_DILEMMA'
  | 'ROMANCE_FAMILY'
  | 'FAMILY_HOUSEHOLD'
  | 'FAMILY_OBLIGATION'
  | 'CAREER_WORKPLACE'
  | 'BUSINESS_COMMERCE'
  | 'TRADE_NEGOTIATION'
  | 'FINANCE_DEBT'
  | 'HEALTH_INJURY'
  | 'MEDICAL_EMERGENCY'
  | 'HAZARD_SURVIVAL'
  | 'MAGIC_STUDY'
  | 'MAGIC_ACADEMY'
  | 'BLESSING_AWAKENING'
  | 'AWAKENING_SURGE'
  | 'PAST_LIFE_MEMORY'
  | 'DUNGEON_EXPLORATION'
  | 'EXPLORATION_RUINS'
  | 'DETECT_INVESTIGATE'
  | 'COMBAT_THREAT'
  | 'GUILD_OPERATIONS'
  | 'GUILD_HUNTER_DUTY'
  | 'POLITICS_DIPLOMACY'
  | 'KINGDOM_POLITICS'
  | 'ANCIENT_RUINS_RESEARCH'
  | 'WORLD_CRISIS_RESPONSE'
  | 'ELDER_LEGACY';

export type ContextualActionType =
  | 'STUDY_LEARN'
  | 'STUDY_ANALYZE'
  | 'TRAIN_PRACTICE'
  | 'DISCIPLINED_TRAIN'
  | 'NEGOTIATE_TRADE'
  | 'INVEST_MANAGE_BIZ'
  | 'APPLY_WORK_CAREER'
  | 'HEAL_TREAT'
  | 'HEAL_RESTORE'
  | 'DETECT_INVESTIGATE'
  | 'COMBAT_STRIKE'
  | 'DEFEND_PROTECT'
  | 'SUPPORT_PROTECT'
  | 'RESONANCE_BREAK'
  | 'MAGIC_CAST_UTILITY'
  | 'CAST_MAGIC_UTILITY'
  | 'SUMMON_DEPLOY'
  | 'SOCIAL_COOPERATE'
  | 'SOCIAL_PERSUADE'
  | 'MENTOR_CONSULT'
  | 'FAMILY_SUPPORT'
  | 'CAUTIOUS_WITHDRAW'
  | 'REFUSE_DECLINE';

export interface EventScenarioContract {
  scenarioFamily?: string;
  situationTags: EventSituationTag[];
  currentProblem: string;
  decisionObjective: string;
  allowedActionTypes: ContextualActionType[];
  relevantSkillTags?: string[];
  allowCombatActions: boolean;
  allowHealingActions: boolean;
  allowDetectionActions: boolean;
  allowCommerceActions: boolean;
  allowMagicUtilityActions: boolean;
  allowNpcConsultation?: boolean;
  minRealisticAgeYears: number;
  maxRealisticAgeYears?: number;
}

export interface ContextualActionSignature {
  actionType: ContextualActionType;
  targetId: string;
  methodKey: string;
  objectiveKey: string;
  costTier: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH';
  effectKey: string;
  signatureHash: string;
}

export interface RecentEventMemoryRecord {
  eventId: string;
  scenarioFamily: string;
  npcIds: string[];
  actionSignatures: string[];
  outcomeType: 'SUCCESS' | 'FAILURE' | 'NEUTRAL';
  worldMonth: number;
  storyThreadId?: string;
}

export interface Phase91QualityAuditReport {
  totalEventsAudited: number;
  newPhase91EventsCount: number;
  newStoryChainsCount: number;
  duplicateEventIds: string[];
  brokenChains: string[];
  genericSpecialChoicesFound: number;
  duplicateActionSignaturesFound: number;
  ageMismatchChoicesFound: number;
  powerMismatchChoicesFound: number;
  deadNpcChoicesFound: number;
  cjkCharactersFound: number;
  unresolvedPlaceholdersFound: number;
  singleChoiceEventsFound: number;
  allChecksPassed: boolean;
}

// =====================================================
// PHASE 9.2: ADVANCED DUNGEON, GATE & ADVENTURE SIMULATION TYPES
// =====================================================
export type IsekaiMissionWorldCategory =
  | 'Dungeon'
  | 'Adventure'
  | 'Monster Hunting'
  | 'Escort'
  | 'Exploration'
  | 'Rescue'
  | 'Expedition'
  | 'Kingdom Mission';

export type HunterMissionWorldCategory =
  | 'Gate Raid'
  | 'Dungeon Exploration'
  | 'Monster Suppression'
  | 'Rescue Operation'
  | 'Gate Research'
  | 'Raid Support'
  | 'Emergency Response';

export type MissionWorldCategory = IsekaiMissionWorldCategory | HunterMissionWorldCategory;

// Section 23 — 16 Adventure Contract Mission Types
export type MissionType =
  | 'MONSTER_ELIMINATION'
  | 'AREA_SURVEY'
  | 'MISSING_PERSON_SEARCH'
  | 'SURVIVOR_RESCUE'
  | 'CARAVAN_ESCORT'
  | 'RESEARCHER_ESCORT'
  | 'MATERIAL_HARVESTING'
  | 'ANOMALY_INVESTIGATION'
  | 'RUINS_EXPLORATION'
  | 'HAZARD_SEALING'
  | 'TRADE_ROUTE_RESTORATION'
  | 'COMMUNITY_DEFENSE'
  | 'RESOURCE_DELIVERY'
  | 'RAID_TEAM_SUPPORT'
  | 'CONFLICT_NEGOTIATION'
  | 'FAILED_MISSION_AUDIT';

// Section 4 — Mission Lifecycle State Machine
export type MissionLifecycleStatus =
  | 'AVAILABLE'
  | 'ACCEPTED'
  | 'PREPARING'
  | 'IN_PROGRESS'
  | 'WAITING_FOR_DECISION'
  | 'WAITING_FOR_SUPPORT'
  | 'COMPLETED'
  | 'PARTIAL_SUCCESS'
  | 'FAILED'
  | 'ABANDONED'
  | 'EXPIRED';

// Section 9 — 9 Multi-Stage Adventure Flow Stages
export type MissionStageKey =
  | 'BRIEFING'
  | 'PREPARATION'
  | 'ENTRY'
  | 'EXPLORATION'
  | 'ENCOUNTER'
  | 'COMPLICATION'
  | 'MAIN_OBJECTIVE'
  | 'EXTRACTION'
  | 'AFTERMATH';

// Section 11 — 12 Primary Party Roles
export type PartyRoleType =
  | 'Leader'
  | 'Fighter'
  | 'Tank'
  | 'Assassin'
  | 'Ranger'
  | 'Mage'
  | 'Healer'
  | 'Support'
  | 'Sensor'
  | 'Summoner'
  | 'Researcher'
  | 'Porter';

// Section 6 — 24 Dungeon Environments (12 Isekai + 12 Hunter)
export type DungeonEnvironmentType =
  // Isekai (12)
  | 'ANCIENT_RUINS'
  | 'FOREST_LABYRINTH'
  | 'UNDERGROUND_CAVERN'
  | 'SWAMP_MIASMA_ZONE'
  | 'VOLCANIC_DEPTHS'
  | 'FROZEN_SANCTUM'
  | 'ABANDONED_FORTRESS'
  | 'CRYSTAL_MANA_MINE'
  | 'SHADOW_CATACOMBS'
  | 'SKY_CLIFF_TEMPLE'
  | 'CURSED_BATTLEFIELD'
  | 'ROYAL_SEALED_VAULT'
  // Hunter (12)
  | 'COLLAPSED_SUBWAY_GATE'
  | 'INDUSTRIAL_ZONE_GATE'
  | 'FROZEN_DIMENSIONAL_RIFT'
  | 'RED_DESERT_GATE'
  | 'TOXIC_JUNGLE_GATE'
  | 'FLOODED_UNDERGROUND_GATE'
  | 'HIGH_GRAVITY_STONE_CHAMBER'
  | 'DARK_LABYRINTH_GATE'
  | 'VOLCANIC_CORE_GATE'
  | 'PARASITIC_HIVE_GATE'
  | 'RUINED_CATHEDRAL_GATE'
  | 'UNSTABLE_RESONANCE_CORE';

// Section 7 — 12 Monster Families (6 Isekai + 6 Hunter)
export type MonsterFamilyType =
  // Isekai (6)
  | 'BEAST_MONSTER_PACKS'
  | 'UNDEAD_CURSED_ENTITIES'
  | 'ELEMENTAL_CREATURES'
  | 'DEMONIC_CORRUPTED_BEINGS'
  | 'CONSTRUCT_GUARDIANS'
  | 'INTELLIGENT_HUMANOID_RAIDERS'
  // Hunter (6)
  | 'INSECTOID_SWARM'
  | 'ABYSS_BEASTS'
  | 'STONE_IRON_COLOSSI'
  | 'SHADOW_STALKERS'
  | 'ELEMENTAL_GATE_CREATURES'
  | 'INTELLIGENT_GATE_COMMANDERS';

// Section 16 — 12 Combat Outcome Varieties
export type MissionCombatOutcomeCode =
  | 'FLAWLESS_SUCCESS'
  | 'COSTLY_SUCCESS'
  | 'SUCCESS_WITH_INJURY'
  | 'PARTIAL_OBJECTIVE'
  | 'INTEL_ONLY_WITHDRAWAL'
  | 'SAFE_TACTICAL_WITHDRAWAL'
  | 'INJURED_WITHDRAWAL'
  | 'FAILED_EQUIPMENT_LOSS'
  | 'FAILED_MISSED_OPPORTUNITY'
  | 'SEVERE_INJURY_DEFEAT'
  | 'PARTY_MEMBER_DEATH'
  | 'PLAYER_DEATH';

export interface DungeonEnvironmentDefinition {
  id: DungeonEnvironmentType;
  world: WorldType;
  nameThai: string;
  nameEn: string;
  descriptionThai: string;
  environmentalHazards: string[];
  statModifiers: Partial<Record<CoreTrainableStat, number>>;
  favoredElementsOrPowers: string[];
  penalizedElementsOrPowers: string[];
  favoredSkillTypes: SkillTypeCode[];
  favoredPartyRoles: PartyRoleType[];
  escapeDifficultyModifier: number; // -20 to +30
  ambushRiskPct: number; // 5 to 45
  manaConsumptionMultiplier: number; // 0.8 to 1.5
  requiredCounterEquipmentTags: string[];
}

export interface MonsterDefinition {
  monsterId: string;
  name: string;
  worldType: WorldType;
  family: MonsterFamilyType;
  difficultyTier: RankTier;
  physicalPower: number;
  magicalPower: number;
  defenseProfile: 'LIGHT' | 'BALANCED' | 'HEAVY_ARMOR' | 'MAGIC_SHIELD' | 'REGENERATIVE';
  speedProfile: 'SLOW' | 'MODERATE' | 'FAST' | 'BLITZ_AMBUSH';
  behaviorProfile: 'PACK_HUNTER' | 'TACTICAL_COMMAND' | 'BERSERK_RUSHER' | 'STEALTH_AMBUSHER' | 'RANGED_CASTER' | 'FORTIFIED_GUARDIAN';
  resistances: string[];
  weaknesses: string[];
  abilities: string[];
  habitatTags: DungeonEnvironmentType[];
  encounterRules: string;
  lootTableId: string;
  dropItemIds: string[];
  threatLevel: number; // 10 - 150
}

export interface BossPhaseDefinition {
  phaseNumber: 1 | 2 | 3;
  phaseNameThai: string;
  triggerHpThresholdPct: number;
  behaviorSummaryThai: string;
  activeMechanicTag: string;
  counterSkillOrRoleTags: string[];
}

export interface BossEncounterDefinition {
  bossId: string;
  name: string;
  titleThai: string;
  worldType: WorldType;
  family: MonsterFamilyType;
  rank: RankTier;
  basePower: number;
  environmentType: DungeonEnvironmentType;
  behaviorPhases: BossPhaseDefinition[];
  strengths: string[];
  weaknesses: string[];
  resistances: string[];
  specialCounterConditions: string[];
  tacticalOptions: {
    canScoutWeakness: boolean;
    canBypassOrSeal: boolean;
    canNegotiateIfIntelligent: boolean;
    canCallGuildSupport: boolean;
    escapeDifficulty: number;
  };
  guaranteedDropItemIds: string[];
  bonusMerit: number;
  bonusFame: number;
  loreSummaryThai: string;
}

export interface MissionObjective {
  id: string;
  descriptionThai: string;
  description?: string;
  isPrimary: boolean;
  targetProgress: number;
  targetCount?: number;
  progress: number;
  currentProgress?: number;
  completed: boolean;
  failed?: boolean;
}

export interface MissionParticipantBinding {
  id: string; // 'player' or npc.id
  name: string;
  isPlayer: boolean;
  role: PartyRoleType;
  rank: RankTier;
  combatPower: number;
  hpPct: number;
  status: 'READY' | 'INJURED' | 'SEVERE_INJURY' | 'DEAD';
  autonomousActionNote?: string;
}

export interface MissionDefinition {
  missionId: string;
  worldType: WorldType;
  worldCategory: MissionWorldCategory;
  missionType: MissionType;
  title: string;
  issuerFactionId: string;
  issuerNameThai: string;
  locationRegionId: string;
  locationNameThai: string;
  environmentType: DungeonEnvironmentType;
  estimatedDifficulty: number;
  actualDifficulty: number;
  recommendedRank: RankTier;
  recommendedPower: number;
  requiredRoles: PartyRoleType[];
  allowedCareerCategories: ('combat' | 'research' | 'guild' | 'civilian' | 'noble' | 'military' | 'commerce' | 'craft' | 'all')[];
  requiresAwakenedOrCombatRank: boolean;
  minAgeYears?: number;
  monsterFamilyIds: MonsterFamilyType[];
  primaryMonsterIds: string[];
  bossEncounterId?: string;
  hasHiddenBossOrAnomaly?: boolean;
  hiddenModifierReason?: string;
  objectives: {
    id: string;
    descriptionThai: string;
    isPrimary: boolean;
    targetProgress: number;
  }[];
  stages: MissionStageKey[];
  baseRewardMoney: number;
  baseRewardFame: number;
  baseRewardMerit: number;
  rewardItemPoolIds: string[];
  failurePenaltySummaryThai: string;
  expiryMonths: number;
}

export interface MissionInstance {
  instanceId: string;
  resolutionId: string;
  templateId: string;
  title: string;
  world: WorldType;
  missionType: MissionType;
  status: MissionLifecycleStatus;
  currentStage: MissionStageKey;
  stageIndex: number;
  stagesCompleted: MissionStageKey[];
  issuerName: string;
  issuerFactionId: string;
  location: string;
  gateInstanceId?: string;
  environmentType: DungeonEnvironmentType;
  estimatedRank: RankTier;
  actualRank: RankTier;
  estimatedDifficulty: number;
  actualDifficulty: number;
  difficultyDiscrepancyReason: string;
  isScouted: boolean;
  monsterFamilyIds: MonsterFamilyType[];
  monsterIds: string[];
  bossEncounterId?: string;
  bossCurrentPhase: 1 | 2 | 3;
  bossHpPct: number;
  objectives: MissionObjective[];
  participants: MissionParticipantBinding[];
  partyLeaderId: string;
  playerHasCommandAuthority: boolean;
  acceptedAtTick: number;
  deadlineTick: number;
  interactiveChoicesThisMonth: number;
  lastProgressedTick: number;
  accumulatedLootIds: string[];
  accumulatedMoney: number;
  accumulatedFame: number;
  accumulatedMerit: number;
  stageLog: string[];
  tacticalModifiers: {
    environmentMod: number;
    elementalMatchupMod: number;
    partySynergyMod: number;
    equipmentCounterMod: number;
    scoutingIntelMod: number;
  };
}

export interface MissionHistoryRecord {
  id: string;
  instanceId: string;
  resolutionId: string;
  missionTitle: string;
  missionType: MissionType;
  world: WorldType;
  rank: RankTier;
  environmentType: DungeonEnvironmentType;
  location: string;
  tickCompleted: number;
  ageYears: number;
  ageMonths: number;
  outcomeCode: MissionCombatOutcomeCode;
  status: MissionLifecycleStatus;
  partyMembers: string[];
  partyLeaderName: string;
  stagesCleared: number;
  moneyEarned: number;
  partyMemberSharesPaid: number;
  fameEarned: number;
  meritEarned: number;
  itemsEarned: string[];
  injuriesSustained: string[];
  npcCasualties: string[];
  worldConsequences: string[];
  summaryText: string;
}

export interface Phase92AdventureSimulationReport {
  totalMissionsSimulated: number;
  isekaiMissionsCount: number;
  hunterMissionsCount: number;
  environmentsCount: number;
  monstersCount: number;
  bossesCount: number;
  equipmentItemsCount: number;
  newAdventureEventsCount: number;
  newAdventureChainsCount: number;
  outcomeDistribution: Record<MissionCombatOutcomeCode, number>;
  duplicateRewardBugsFound: number;
  doubleAgeOrSalaryBugsFound: number;
  deadNpcPartyBugsFound: number;
  unawakenedHighRankGearBugsFound: number;
  genericSpecialChoicesFound: number;
  allTestsPassed: boolean;
}

// =====================================================
// PHASE 9.2.1: NPC IDENTITY INTEGRITY & STRICT AGE VALIDATION TYPES
// =====================================================
export interface PlayerFamilyLinks {
  fatherId: string | null;
  motherId: string | null;
  siblingIds: string[];
  guardianId: string | null;
  childrenIds?: string[];
}

export interface MilestoneResolutionFlags {
  firstGateTriggered: boolean;
  hunterAwakeningEvaluated: boolean;
  isekaiBlessingEvaluated: boolean;
  adultTransitionResolved?: boolean;
}

export type EventRejectionReasonCode =
  | 'AGE_TOO_LOW'
  | 'AGE_TOO_HIGH'
  | 'NPC_NOT_FOUND'
  | 'ACTOR_ROLE_MISMATCH'
  | 'DUPLICATE_ACTOR'
  | 'WORLD_TIMELINE_INVALID'
  | 'MILESTONE_ALREADY_RESOLVED'
  | 'COOLDOWN_OR_UNIQUE'
  | 'PREREQUISITE_NOT_MET';

export interface DeveloperEventTrace {
  tick?: number;
  eventId: string;
  source?: string;
  playerAgeMonths: number;
  eventMinAgeMonths: number;
  eventMaxAgeMonths: number;
  eligibilityPassed?: boolean;
  eligibilityResult?: 'ACCEPTED' | 'REJECTED';
  boundActors?: Record<string, string | { npcId: string; fullName: string; role: string }>;
  rejectedReason?: string;
  rejectedReasonCode?: EventRejectionReasonCode;
  reasonCode?: EventRejectionReasonCode;
  reasonDetail?: string;
}

// =====================================================
// PHASE 9.3: ADVANCED ORGANIZATION & KINGDOM MANAGEMENT TYPES
// =====================================================
export type IsekaiOrganizationType =
  | 'adventurer_association'
  | 'adventurer_guild'
  | 'magic_school'
  | 'academy_institute'
  | 'merchant_association'
  | 'trade_enterprise'
  | 'warrior_dojo'
  | 'knight_order'
  | 'noble_house'
  | 'city_council'
  | 'royal_bureaucracy'
  | 'royal_court'
  | 'kingdom_realm';

export type HunterOrganizationType =
  | 'hunter_guild'
  | 'hunter_association'
  | 'raid_team'
  | 'hunter_academy'
  | 'gate_research_institute'
  | 'hunter_equipment_corp'
  | 'logistics_support_corp'
  | 'emergency_response_unit'
  | 'government_agency'
  | 'general_corporation'
  | 'educational_institution'
  | 'medical_organization'
  | 'business_network';

export type OrganizationType = IsekaiOrganizationType | HunterOrganizationType;

export type OrganizationLifecycleStatus =
  | 'FOUNDING'
  | 'ACTIVE'
  | 'GROWING'
  | 'STAGNANT'
  | 'DISTRESSED'
  | 'CRISIS'
  | 'RESTRUCTURING'
  | 'MERGED'
  | 'DISSOLVED';

export type OrganizationGovernanceModel =
  | 'FOUNDER_LED'
  | 'COUNCIL_LED'
  | 'SHAREHOLDER_LED'
  | 'ELECTED_LEADERSHIP'
  | 'APPOINTED_LEADERSHIP'
  | 'HEREDITARY';

export type OrganizationAuthorityPermission =
  | 'ACCEPT_MISSION'
  | 'ASSIGN_TEAM'
  | 'RECRUIT_MEMBER'
  | 'APPROVE_BUDGET'
  | 'MANAGE_PROJECT'
  | 'APPOINT_POSITION'
  | 'NEGOTIATE_CONTRACT'
  | 'SET_POLICY'
  | 'PROPOSE_ALLIANCE'
  | 'DISSOLVE_ORG';

export type OrganizationPolicyId =
  // Hunter Guild Policies
  | 'SAFETY_FIRST'
  | 'PROFIT_ORIENTED'
  | 'RESEARCH_FOCUSED'
  | 'ELITE_DEVELOPMENT'
  | 'PUBLIC_SERVICE'
  // Isekai Magic School / Academy Policies
  | 'OPEN_EDUCATION'
  | 'ELITE_SELECTION'
  | 'ACADEMIC_RESEARCH'
  | 'PRACTICAL_MAGIC'
  // City / Kingdom Policies
  | 'ECONOMIC_DEVELOPMENT'
  | 'PUBLIC_WELFARE'
  | 'SECURITY'
  | 'EDUCATION'
  | 'INFRASTRUCTURE'
  // Business / General Policies
  | 'GROWTH_EXPANSION'
  | 'COST_DISCIPLINE'
  | 'MEMBER_WELFARE';

export type DelegationTaskType =
  | 'RECRUITMENT_DRIVE'
  | 'MISSION_COORDINATION'
  | 'FINANCE_AUDIT'
  | 'RESEARCH_SUPERVISION'
  | 'MEMBER_TRAINING'
  | 'DIPLOMACY_RELATIONS'
  | 'CITY_ADMINISTRATION'
  | 'BUSINESS_OPERATIONS';

export interface OrganizationPositionDef {
  positionId: string;
  titleThai: string;
  tierLevel: number; // 1 = Trainee/Apprentice .. 8 = Supreme Leader/Monarch
  isExecutive: boolean;
  isLeader: boolean;
  maxSlots: number;
  baseSalary: number;
  permissions: OrganizationAuthorityPermission[];
  dutiesThai: string;
  requirements: {
    minAgeYears: number;
    minInt?: number;
    minPower?: number;
    minFame?: number;
    minMana?: number;
    minRank?: RankTier;
    minMonthsInOrg?: number;
    minPerformanceScore?: number;
  };
}

export interface NpcOrganizationAttitude {
  personalRelationship: number; // -100..100 (linked to NPC affection)
  trustInLeader: number;        // 0..100
  organizationLoyalty: number;  // 0..100
  jobSatisfaction: number;      // 0..100
  workloadPct: number;          // 0..150 (>100 = overloaded)
  lastReviewTick: number;
  grievances: string[];
}

export interface OrganizationMembership {
  membershipId: string;
  organizationId: string;
  actorId: string; // 'player' or stable NPC ID
  actorName: string;
  isPlayer: boolean;
  positionId: string;
  positionTitleThai: string;
  tierLevel: number;
  isExecutive: boolean;
  isLeader: boolean;
  permissions: OrganizationAuthorityPermission[];
  monthlySalary: number;
  ownershipSharePct: number; // 0..100
  joinedAtTick: number;
  lastPromotedTick: number;
  lastSalaryPaidTick: number;
  performanceScore: number; // 0..100
  missionsCompleted: number;
  assignedProjectId?: string | null;
  assignedMissionId?: string | null;
  status: 'ACTIVE' | 'ON_LEAVE' | 'RESIGNED' | 'DISMISSED' | 'DECEASED';
  attitude: NpcOrganizationAttitude;
  // Magic School / Academy disciple metadata
  isDisciple?: boolean;
  discipleProgressPct?: number;
  curriculumFocus?: string;
}

export interface OrganizationBudgetAllocation {
  trainingPct: number;
  recruitmentPct: number;
  researchPct: number;
  medicalPct: number;
  equipmentSafetyPct: number;
  administrationPct: number;
  expansionPct: number;
  emergencyReservePct: number;
}

export interface OrganizationPolicyRecord {
  policyId: OrganizationPolicyId;
  nameThai: string;
  enactedAtTick: number;
  enactedByActorId: string;
  reviewUntilTick: number;
  monthlyUpkeepCost: number;
  tradeOffSummaryThai: string;
  active: boolean;
}

export interface OrganizationStrategicGoal {
  goalId: string;
  organizationId: string;
  objectiveThai: string;
  metricType: 'MEMBERS' | 'TREASURY' | 'REPUTATION' | 'MISSIONS' | 'RESEARCH' | 'PROJECTS' | 'CITY_WELFARE';
  startValue: number;
  currentValue: number;
  targetValue: number;
  progressPct: number;
  assignedActorIds: string[];
  deadlineTick?: number;
  status: 'ACTIVE' | 'COMPLETED' | 'FAILED' | 'ABANDONED';
}

export interface OrganizationDelegatedTask {
  taskId: string;
  organizationId: string;
  taskType: DelegationTaskType;
  titleThai: string;
  assignedByActorId: string;
  assigneeNpcId: string;
  assigneeName: string;
  scopeSummaryThai: string;
  allowedBudget: number;
  spentBudget: number;
  startTick: number;
  endTick: number;
  progressPct: number;
  effectivenessScore: number;
  status: 'ACTIVE' | 'COMPLETED' | 'NEEDS_RESOURCES' | 'FAILED' | 'CANCELLED';
  lastReportThai: string;
}

export interface OrganizationProject {
  projectId: string;
  templateId: string;
  organizationId: string;
  titleThai: string;
  descriptionThai: string;
  category: 'TRAINING' | 'RESEARCH' | 'INFRASTRUCTURE' | 'MEDICAL' | 'EXPANSION' | 'CITY_CIVIC';
  totalBudget: number;
  reservedFunds: number;
  spentFunds: number;
  assignedNpcIds: string[];
  startWorldMonth: number;
  estimatedCompletionMonth: number;
  durationMonths: number;
  milestones: { pct: number; labelThai: string; reached: boolean }[];
  actualProgress: number; // 0..100
  status: 'PROPOSED' | 'APPROVED' | 'IN_PROGRESS' | 'DELAYED' | 'COMPLETED' | 'CANCELLED' | 'FAILED';
  completionEffects: {
    orgReputationDelta?: number;
    operatingCapacityDelta?: number;
    researchCapacityDelta?: number;
    worldEconomyDelta?: number;
    worldStabilityDelta?: number;
    worldSafetyDelta?: number;
    worldThreatDelta?: number;
    cityWelfareDelta?: number;
    cityInfrastructureDelta?: number;
    monthlyRevenueBonus?: number;
    summaryThai: string;
  };
  approvedByActorId?: string;
}

export interface OrganizationRelation {
  targetOrgId: string;
  targetOrgName: string;
  relationType:
    | 'ALLY'
    | 'TRADE_PARTNER'
    | 'RIVAL'
    | 'SPONSOR'
    | 'REGULATOR'
    | 'AFFILIATE'
    | 'CONTRACTOR'
    | 'NEUTRAL';
  trustScore: number; // -100..100
  activeAgreements: string[];
  lastUpdatedTick: number;
}

export interface OrganizationHistoryEntry {
  id: string;
  tick: number;
  ageYears: number;
  category:
    | 'FOUNDING'
    | 'APPOINTMENT'
    | 'RECRUITMENT'
    | 'FINANCE'
    | 'POLICY'
    | 'PROJECT'
    | 'MISSION'
    | 'RELATION'
    | 'SUCCESSION'
    | 'CRISIS'
    | 'LIFECYCLE';
  titleThai: string;
  detailThai: string;
  actorIds: string[];
  decisionId?: string;
}

export interface OrganizationTransaction {
  transactionId: string;
  organizationId: string;
  tick: number;
  type: 'INCOME' | 'EXPENSE' | 'CAPITAL_INJECTION' | 'DIVIDEND' | 'RESERVE_LOCK' | 'RESERVE_RELEASE';
  category: string;
  amount: number;
  treasuryAfter: number;
  actorId?: string;
  relatedEntityId?: string;
  noteThai: string;
}

export interface OrganizationMonthlyReport {
  reportId: string;
  organizationId: string;
  organizationName: string;
  tick: number;
  ageYears: number;
  ageMonths: number;
  memberCount: number;
  membersJoined: number;
  membersLeft: number;
  revenue: number;
  expenses: number;
  netCashFlow: number;
  treasuryBalance: number;
  reservedFunds: number;
  availableBudget: number;
  projectsSummary: string[];
  missionsSucceeded: number;
  missionsFailed: number;
  issuesToConsider: string[];
  keyChanges: string[];
}

export type FoundingStage =
  | 'PLANNING'
  | 'COFOUNDERS'
  | 'CAPITAL'
  | 'PREMISES'
  | 'APPROVAL'
  | 'ESTABLISHED'
  | 'CANCELLED';

export interface OrganizationFoundingThread {
  threadId: string;
  world: WorldType;
  orgType: OrganizationType;
  proposedName: string;
  regionId: string;
  regionName: string;
  founderActorId: string;
  governanceModel: OrganizationGovernanceModel;
  stage: FoundingStage;
  startedAtTick: number;
  requiredCapital: number;
  committedCapital: number;
  requiredCofounders: number;
  cofounderNpcIds: string[];
  premisesSecured: boolean;
  premisesCost: number;
  licenseApproved: boolean;
  licenseFee: number;
  createdOrganizationId?: string;
  notes: string[];
}

export interface CityGovernanceMetrics {
  regionId: string;
  regionName: string;
  governingOrgId: string;
  population: number;
  economy: number;
  publicWelfare: number;
  infrastructure: number;
  security: number;
  publicConfidence: number;
  education: number;
  treasury: number;
  activeProjectIds: string[];
  localOrganizationIds: string[];
}

export interface PoliticalLegitimacyProfile {
  personalFame: number;          // 0..100
  institutionalAuthority: number; // 0..100
  legitimacy: number;            // 0..100
  factionSupport: Record<string, number>; // orgId -> -100..100
  publicConfidence: number;      // 0..100
}

export interface OrganizationInstance {
  organizationId: string;
  linkedFactionId?: string;
  linkedBusinessId?: string;
  world: WorldType;
  orgType: OrganizationType;
  name: string;
  shortDescThai: string;
  regionId: string;
  regionName: string;
  foundedTick: number;
  founderActorId: string;
  founderName: string;
  leaderActorId: string | null;
  leaderName: string;
  governanceModel: OrganizationGovernanceModel;
  lifecycleStatus: OrganizationLifecycleStatus;
  level: number; // 1..10
  reputation: number; // 0..100
  publicConfidence: number; // 0..100
  legitimacy: number; // 0..100
  // Finance & Treasury (Strictly separated from player personal cash!)
  treasury: number;
  reservedFunds: number;
  debtBalance: number;
  monthlyBaseRevenue: number;
  monthlyUpkeepCost: number;
  lastMonthRevenue: number;
  lastMonthExpenses: number;
  budgetAllocation: OrganizationBudgetAllocation;
  // Derived real-state metrics
  operatingCapacity: number; // 0..100
  financialHealth: number;   // 0..100
  memberRetention: number;   // 0..100
  researchCapacity: number;  // 0..100
  researchPoints: number;
  // Structure & Operations
  positions: OrganizationPositionDef[];
  activePolicies: OrganizationPolicyRecord[];
  strategicGoals: OrganizationStrategicGoal[];
  delegatedTasks: OrganizationDelegatedTask[];
  projects: OrganizationProject[];
  relations: Record<string, OrganizationRelation>;
  history: OrganizationHistoryEntry[];
  // Mission / Raid stats
  missionsSucceededTotal: number;
  missionsFailedTotal: number;
  lastMonthMissionsSucceeded: number;
  lastMonthMissionsFailed: number;
  // Lifecycle counters
  consecutiveDeficitMonths: number;
  consecutiveGrowthMonths: number;
  simulationTier: 'HIGH' | 'BACKGROUND';
  backgroundMemberHeadcount: number; // For large background orgs without spawning 500 NPCs
  lastSimulatedTick: number;
  // Magic School / Academy fields
  curriculumMode?: 'BALANCED' | 'ELEMENTAL_MASTERY' | 'APPLIED_ENCHANTING' | 'ARCANE_RESEARCH';
  graduatedDisciplesCount?: number;
  // Ownership map (actorId -> sharePct)
  ownershipShares: Record<string, number>;
  // Crisis state
  activeCrisis?: {
    crisisId: string;
    type: 'FINANCIAL_DEFICIT' | 'MEMBER_UNREST' | 'LEADERSHIP_DISPUTE' | 'PROJECT_FAILURE' | 'PUBLIC_SCANDAL';
    titleThai: string;
    severity: number; // 1..100
    startedTick: number;
    causeThai: string;
  } | null;
}

// =========================================================================
// PHASE 9.4 — ADVANCED RELATIONSHIPS & NPC PERSONAL STORY TYPES
// =========================================================================

export interface NPCPersonalityProfile {
  ambition: number;            // 0..100 ความทะเยอทะยาน
  compassion: number;          // 0..100 ความเมตตา
  discipline: number;          // 0..100 วินัย
  courage: number;             // 0..100 ความกล้าหาญ
  sociability: number;         // 0..100 การเข้าสังคม
  loyalty: number;             // 0..100 ความภักดี
  caution: number;             // 0..100 ความรอบคอบ
  patience: number;            // 0..100 ความอดทน
  curiosity: number;           // 0..100 ความใฝ่รู้
  emotionalResilience: number; // 0..100 ความมั่นคงทางอารมณ์
  openness: number;            // 0..100 ความเปิดใจ
  competitiveness: number;     // 0..100 ความชอบแข่งขัน
  independence?: number;       // 0..100 ความเป็นอิสระ (Phase 11.1)
  adaptability?: number;       // 0..100 ความสามารถในการปรับตัว (Phase 11.1)
}

export type NPCPersonalityDimensionKey = keyof NPCPersonalityProfile;

export interface NPCPersonalityChangeLog {
  tick: number;
  dimension: NPCPersonalityDimensionKey;
  delta: number;
  oldValue: number;
  newValue: number;
  reason: string;
  sourceEventId?: string;
}

export type NPCPersonalValue =
  | 'family'
  | 'wealth'
  | 'justice'
  | 'freedom'
  | 'stability'
  | 'knowledge'
  | 'fame'
  | 'strength'
  | 'loyalty'
  | 'altruism'
  | 'career_success'
  | 'promise_keeping';

export type NPCPersonalGoalHorizon = 'SHORT_TERM' | 'MEDIUM_TERM' | 'LONG_TERM';

export type NPCPersonalGoalStatus =
  | 'ACTIVE'
  | 'COMPLETED'
  | 'DEFERRED'
  | 'ABANDONED'
  | 'FAILED';

export interface NPCPersonalGoal {
  goalId: string;
  ownerNpcId: string;
  horizon: NPCPersonalGoalHorizon;
  goalType:
    | 'EDUCATION'
    | 'CAREER_PROMOTION'
    | 'POWER_GROWTH'
    | 'RANK_ADVANCEMENT'
    | 'WEALTH_STABILITY'
    | 'FAMILY_CARE'
    | 'ORG_LEADERSHIP'
    | 'RESEARCH_MASTERY'
    | 'PROTECT_CITY'
    | 'MENTORSHIP';
  titleThai: string;
  motivation: string;
  requirements: string[];
  targetState: {
    metric: 'age' | 'power' | 'int' | 'wealth' | 'rank_index' | 'fame' | 'children_count';
    targetValue: number;
    labelThai: string;
  };
  progressSource: string;
  progressPct: number; // 0..100 derived strictly from real NPC state
  priority: number;    // 1..10
  status: NPCPersonalGoalStatus;
  createdWorldMonth: number;
  completedWorldMonth?: number;
  knownToPlayer?: boolean;
}

export interface RelationshipDimensions {
  familiarity: number; // 0..100 ความคุ้นเคย
  affection: number;   // 0..100 ความสนิทสนม/ผูกพัน
  trust: number;       // 0..100 ความไว้วางใจ
  respect: number;     // 0..100 ความเคารพ
  attachment: number;  // 0..100 ความผูกพันทางใจ
  conflict: number;    // 0..100 ความขัดแย้ง
}

export interface DirectionalRelationshipEdge {
  edgeId: string;
  fromEntityId: string; // 'player' or npcId
  toEntityId: string;   // 'player' or npcId
  dimensions: RelationshipDimensions;
  overallScore: number; // -100..100 derived composite
  roleLabelsThai: string[];
  lastInteractionWorldMonth: number;
  lastMetWorldMonth: number;
  updatedAtTick: number;
}

export type SharedRelationshipRecordType =
  | 'FAMILY'
  | 'SPOUSE'
  | 'PARTNER'
  | 'BUSINESS_PARTNER'
  | 'COWORKER'
  | 'MENTOR_DISCIPLE'
  | 'PARTY_MEMBER'
  | 'ORGANIZATION_COLLEAGUE'
  | 'RIVALRY';

export interface SharedRelationshipRecord {
  recordId: string;
  participantIds: [string, string];
  relationshipType: SharedRelationshipRecordType;
  status: 'ACTIVE' | 'ENDED' | 'SEPARATED' | 'WIDOWED';
  startedWorldMonth: number;
  endedWorldMonth?: number;
  notesThai?: string;
  organizationId?: string;
}

export interface NPCSummarizedMemoryBlock {
  summaryId: string;
  fromTick: number;
  toTick: number;
  memoryCount: number;
  summaryThai: string;
  preservedFacts: string[];
}

export interface NPCRumorRecord {
  rumorId: string;
  topicThai: string;
  subjectId?: string;
  believedConfidence: number; // 0..100
  isTrueFact: boolean;
  sourceNpcId?: string;
  heardAtTick: number;
}

export interface NPCKnowledgeState {
  knownEventIds: string[];
  knownFactIds: string[];
  knownSubjects: Record<string, string[]>;
  rumors: NPCRumorRecord[];
}

export interface NPCReactionEvaluationResult {
  npcId: string;
  npcName: string;
  reactionTone:
    | 'WARM'
    | 'GRATEFUL'
    | 'RESPECTFUL'
    | 'NEUTRAL'
    | 'GUARDED'
    | 'HURT'
    | 'ANGRY'
    | 'CONFLICTED';
  narrativeThai: string;
  dimensionDeltas: Partial<RelationshipDimensions>;
  legacyAffectionDelta: number;
  legacyTrustDelta: number;
  personalityShift?: {
    dimension: NPCPersonalityDimensionKey;
    delta: number;
    reason: string;
  };
  valueAlignmentScore: number;
}

export type CommitmentStatus =
  | 'PROPOSED'
  | 'ACCEPTED'
  | 'IN_PROGRESS'
  | 'FULFILLED'
  | 'BROKEN'
  | 'RENEGOTIATED'
  | 'CANCELLED'
  | 'EXPIRED';

export type CommitmentAgreementType =
  | 'FINANCIAL_LOAN'
  | 'TRAINING_MENTORSHIP'
  | 'PROTECT_FAMILY'
  | 'JOIN_EXPEDITION'
  | 'CAREER_SUPPORT'
  | 'BUSINESS_COOP'
  | 'PROMISE_RETURN'
  | 'LIFE_PACT';

export interface CommitmentRecord {
  commitmentId: string;
  participantIds: string[];
  proposerId: string;
  counterpartyNpcId: string;
  counterpartyName: string;
  agreementType: CommitmentAgreementType;
  titleThai: string;
  agreedTerms: string;
  requiredResources?: {
    money?: number;
    minStat?: { stat: 'str' | 'int' | 'vit' | 'fame'; value: number };
  };
  createdWorldMonth: number;
  dueWorldMonth: number;
  fulfillmentConditions: string;
  relatedEventId?: string;
  status: CommitmentStatus;
  resolutionId?: string;
  resolvedWorldMonth?: number;
  renegotiatedCount: number;
  notesThai?: string;
}

export type NPCPersonalStoryStatus =
  | 'ACTIVE'
  | 'WAITING'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'AUTONOMOUSLY_RESOLVED';

export interface NPCPersonalStoryThread {
  threadId: string;
  ownerNpcId: string;
  ownerNpcName: string;
  titleThai: string;
  themeTag: string;
  relatedNpcIds: string[];
  originEventId: string;
  currentStage: number;
  totalStages: number;
  personalGoalId?: string;
  requiredConditions: string[];
  nextEligibleMonth: number;
  pastDecisionIds: string[];
  possibleBranches: string[];
  selectedBranch?: string;
  completionConditions: string[];
  cancellationConditions: string[];
  status: NPCPersonalStoryStatus;
  playerInvolved: boolean;
  latestKnownUpdateThai: string;
  lastUpdatedWorldMonth: number;
  outcomeSummaryThai?: string;
}

export type SocialInteractionActionType =
  | 'talk'
  | 'gift'
  | 'spar'
  | 'toggle_party'
  | 'ask_advice'
  | 'give_advice'
  | 'study_together'
  | 'career_help'
  | 'visit_injured'
  | 'family_activity'
  | 'resolve_conflict'
  | 'reconcile'
  | 'mentor_request'
  | 'contact_old_friend'
  | 'plan_future'
  | 'separate_spouse';

export interface SocialInteractionBudgetState {
  worldMonth: number;
  maxMonthlyActions: number;
  usedMonthlyActions: number;
  performedKeysThisMonth: string[];
  perNpcCountThisMonth: Record<string, number>;
}

export type SocialFilterCategory =
  | 'ALL'
  | 'FAMILY'
  | 'FRIEND'
  | 'PARTNER'
  | 'MENTOR'
  | 'DISCIPLE'
  | 'RIVAL'
  | 'COWORKER'
  | 'ORG_MEMBER'
  | 'ACQUAINTANCE'
  | 'DECEASED';

// =========================================================================
// PHASE 9.5 — DYNAMIC ECONOMY, TRADE & INDUSTRY TYPES
// =========================================================================

export type CommodityWorldScope = 'common' | 'isekai' | 'hunter';

export type CommodityCategory =
  | 'FOOD_AGRI'
  | 'RAW_MATERIAL'
  | 'ENERGY_FUEL'
  | 'MANUFACTURED'
  | 'MEDICAL_ALCHEMY'
  | 'EQUIPMENT_GEAR'
  | 'LUXURY_CULTURE'
  | 'ARCANE_MAGIC'
  | 'GATE_ETHER'
  | 'TECH_INDUSTRIAL';

export type CommoditySourceType =
  | 'AGRICULTURE'
  | 'MINING'
  | 'FORESTRY_HUNT'
  | 'CRAFT_MANUFACTURING'
  | 'DUNGEON_DROP'
  | 'GATE_HARVEST'
  | 'RESEARCH_LAB'
  | 'IMPORT_TRADE';

export interface CommodityDefinition {
  id: string;
  nameThai: string;
  world: CommodityWorldScope;
  category: CommodityCategory;
  sourceType: CommoditySourceType;
  basePrice: number;
  minPriceMultiplier: number; // Floor bound e.g. 0.4
  maxPriceMultiplier: number; // Ceiling bound e.g. 2.8
  elasticity: number;         // 0.15..0.65 bounded response
  weightPerUnit: number;      // Logistics cost factor
  perishable: boolean;
  isEssential: boolean;       // Feeds Cost of Living Index
  requiresPostFirstGate?: boolean; // Strictly locked before First Gate in Hunter world
  unitLabelThai: string;
  descriptionThai: string;
}

export interface IndustryDefinition {
  id: string;
  nameThai: string;
  world: WorldType;
  sector:
    | 'AGRICULTURE'
    | 'EXTRACTION'
    | 'MANUFACTURING'
    | 'ALCHEMY_MEDICAL'
    | 'TRADE_LOGISTICS'
    | 'FINANCE_SERVICES'
    | 'MAGIC_TECH'
    | 'GATE_INDUSTRY';
  inputCommodityIds: string[];
  outputCommodityIds: string[];
  minStartupCapital: number;
  baseMonthlyOpEx: number;
  baseLaborRequired: number;
  minIntRequired: number;
  techLevelRequired: number; // 1..5
  setupDurationMonths: number;
  riskProfile: 'LOW' | 'MEDIUM' | 'HIGH';
  requiresPostFirstGate?: boolean;
  descriptionThai: string;
}

export interface ProductionRecipe {
  id: string;
  nameThai: string;
  world: CommodityWorldScope;
  industryId?: string;
  inputs: { commodityId: string; quantity: number }[];
  outputs: { commodityId: string; quantity: number }[];
  laborCost: number;
  energyOrManaCost: number;
  minInt?: number;
  requiredTechLevel: number;
  requiresPostFirstGate?: boolean;
  durationMonths: number; // 1 = instant monthly batch
  descriptionThai: string;
}

export type ResourceSourceType =
  | 'RENEWABLE'
  | 'NON_RENEWABLE'
  | 'DUNGEON_DEPENDENT';

export interface ResourceSourceState {
  sourceId: string;
  regionId: string;
  nameThai: string;
  commodityId: string;
  sourceType: ResourceSourceType;
  maxCapacity: number;
  remainingReserve: number;   // 0..maxCapacity (NON_RENEWABLE depletes; RENEWABLE regens)
  monthlyOutputRate: number;
  regenRateMonthly: number;   // > 0 only for RENEWABLE
  depletionPenalty: number;   // 0..1
  active: boolean;
  requiresPostFirstGate?: boolean;
}

export interface MarketPriceHistoryPoint {
  worldMonth: number;
  price: number;
  inventory: number;
  demand: number;
}

export interface MarketCommodityState {
  commodityId: string;
  basePrice: number;
  currentPrice: number;
  previousPrice: number;
  merchantBuyPrice: number;   // Price merchant pays player (strictly < merchantSellPrice)
  merchantSellPrice: number;  // Price merchant charges player
  inventoryQuantity: number;  // Real available stock (0 = out of stock!)
  incomingSupply: number;     // Production + arrived shipments this month
  plannedDemand: number;      // Local consumption + industry + trade demand
  actualSales: number;        // Min(plannedDemand, availableStock)
  unmetDemand: number;        // Max(0, plannedDemand - actualSales)
  shortageLevel: 'SURPLUS' | 'BALANCED' | 'TIGHT' | 'SHORTAGE' | 'OUT_OF_STOCK';
  priceHistory: MarketPriceHistoryPoint[]; // Strictly real recorded months (max 36)
}

export interface RegionalMarketState {
  regionId: string;
  regionNameThai: string;
  tariffRate: number;       // 0.02..0.15
  taxRate: number;          // 0.05..0.18
  localDemandIndex: number; // 0.7..1.5
  wageIndex: number;        // 70..160 (base 100)
  laborSupply: number;
  laborDemand: number;
  unemploymentRate: number; // 0.02..0.35
  commodities: Record<string, MarketCommodityState>;
}

export interface TradeRouteState {
  routeId: string;
  nameThai: string;
  fromRegionId: string;
  toRegionId: string;
  distanceMonths: number;   // 1..3 months
  baseTransportCostPerUnit: number;
  riskRate: number;         // 0.01..0.25 (bandits / monster raids / storms)
  status: 'OPEN' | 'DISRUPTED' | 'BLOCKED';
  disruptionReasonThai?: string;
}

export type ShipmentStatus =
  | 'PREPARING'
  | 'IN_TRANSIT'
  | 'DELAYED'
  | 'ARRIVED'
  | 'PARTIALLY_LOST'
  | 'FAILED'
  | 'CANCELLED';

export interface ShipmentRecord {
  shipmentId: string;
  ownerId: string; // 'player' or npcId or businessId
  routeId: string;
  fromRegionId: string;
  toRegionId: string;
  commodityId: string;
  quantitySent: number;
  quantityDelivered: number;
  unitPurchaseCost: number;
  transportCostPaid: number;
  tariffPaid: number;
  departureMonth: number;
  expectedArrivalMonth: number;
  arrivedMonth?: number;
  status: ShipmentStatus;
  autoSellOnArrival: boolean;
  realizedRevenue: number;
  netProfit: number;
  noteThai: string;
}

export interface TradeContractRecord {
  contractId: string;
  counterpartyId: string;
  counterpartyNameThai: string;
  regionId: string;
  commodityId: string;
  quantityPerMonth: number;
  agreedUnitPrice: number;
  remainingMonths: number;
  totalDelivered: number;
  status: 'ACTIVE' | 'COMPLETED' | 'BREACHED' | 'CANCELLED';
  createdMonth: number;
}

export type BusinessStrategyType =
  | 'CONSERVATIVE'
  | 'BALANCED'
  | 'AGGRESSIVE_EXPANSION'
  | 'INNOVATION'
  | 'COST_EFFICIENCY'
  | 'PREMIUM_QUALITY';

export type BusinessLifecycleStage =
  | 'IDEA'
  | 'PLANNING'
  | 'STARTUP'
  | 'OPERATING'
  | 'GROWING'
  | 'MATURE'
  | 'STAGNATING'
  | 'RESTRUCTURING'
  | 'INSOLVENT'
  | 'BANKRUPT'
  | 'CLOSED';

export interface Phase95BusinessProfile {
  businessId: string;
  industryId: string;
  regionId: string;
  strategy: BusinessStrategyType;
  lifecycleStage: BusinessLifecycleStage;
  managerNpcId: string | null;
  managerNpcName: string | null;
  managerCompetence: number; // 0..100
  setupMonthsRemaining: number;
  pendingExpansionMonths: number;
  techLevel: number;         // 1..5
  activeRecipeId: string | null;
  holdingGroupId: string | null;
  // Detailed monthly accounting (Revenue - COGS - OpEx - Interest - Tax = Net Profit)
  lastMonthRevenue: number;
  lastMonthCogs: number;
  lastMonthOpEx: number;
  lastMonthInterest: number;
  lastMonthTax: number;
  lastMonthNetProfit: number;
  lastMonthCashFlow: number;
  businessDebt: number;
  consecutiveLossMonths: number;
  consecutiveProfitMonths: number;
  commodityStock: Record<string, number>;
}

export interface HoldingGroupRecord {
  holdingId: string;
  nameThai: string;
  founderId: string;
  linkedOrganizationId?: string | null;
  subsidiaryBusinessIds: string[];
  holdingTreasury: number;
  createdMonth: number;
  reputation: number;
}

export interface NpcCompetitorBusiness {
  businessId: string;
  nameThai: string;
  ownerNpcId: string;
  ownerNpcName: string;
  industryId: string;
  regionId: string;
  cash: number;
  capital: number;
  marketSharePct: number;
  strategy: BusinessStrategyType;
  lifecycleStage: BusinessLifecycleStage;
  lastMonthProfit: number;
}

export interface EconomicResearchProjectDef {
  projectId: string;
  world: CommodityWorldScope;
  nameThai: string;
  category: 'PRODUCTION' | 'LOGISTICS' | 'ENERGY_MANA' | 'MEDICAL_ALCHEMY' | 'FINANCE_MANAGEMENT';
  costTotal: number;
  durationMonths: number;
  minInt: number;
  requiresPostFirstGate?: boolean;
  unlocksRecipeId?: string;
  productionEfficiencyBonusPct: number;
  worldAdoptionEffectThai: string;
  descriptionThai: string;
}

export interface ActiveResearchProjectRecord {
  projectId: string;
  nameThai: string;
  startedMonth: number;
  monthsSpent: number;
  durationMonths: number;
  budgetInvested: number;
  progressPct: number; // 0..100
  status: 'IN_PROGRESS' | 'DELAYED' | 'PARTIAL_SUCCESS' | 'COMPLETED' | 'FAILED';
  outcomeSummaryThai?: string;
  worldAdoptionPct: number; // Economic Butterfly Effect adoption 0..100
}

export interface BankDepositAccount {
  institutionId: string;
  institutionNameThai: string;
  balance: number;
  monthlyInterestRate: number; // e.g., 0.0025 (0.25%/month)
  totalInterestEarned: number;
  lastInterestMonth: number;
}

export interface InvestmentHoldingRecord {
  investmentId: string;
  targetType: 'BUSINESS_EQUITY' | 'TRADE_SYNDICATE' | 'INFRASTRUCTURE_BOND' | 'RESEARCH_VENTURE';
  targetId: string;
  targetNameThai: string;
  regionId: string;
  ownershipPct: number;     // Strictly <= 100 total across all owners
  costBasis: number;
  currentValuation: number;
  lastMonthDividend: number;
  totalDividendsReceived: number;
  acquiredMonth: number;
  status: 'ACTIVE' | 'DIVESTED' | 'DEFAULTED';
}

export type EconomicCyclePhase =
  | 'EXPANSION'
  | 'BOOM'
  | 'SLOWDOWN'
  | 'RECESSION'
  | 'CRISIS'
  | 'RECOVERY';

export type EconomicShockType =
  | 'WAR_MOBILIZATION'
  | 'DROUGHT_HARVEST_FAIL'
  | 'DUNGEON_BREAK_SUPPLY'
  | 'FIRST_GATE_SHIFT'
  | 'MINE_DISCOVERY'
  | 'TRADE_EMBARGO'
  | 'CREDIT_CRUNCH'
  | 'TECH_BREAKTHROUGH';

export interface EconomicShockRecord {
  shockId: string;
  type: EconomicShockType;
  titleThai: string;
  affectedRegionIds: string[];
  affectedCategories: CommodityCategory[];
  supplyMultiplier: number; // e.g., 0.65 for drought, 1.35 for discovery
  demandMultiplier: number; // e.g., 1.45 for war
  startedMonth: number;
  remainingMonths: number;
  severity: number; // 1..100
  causeThai: string;
}

export interface EconomicIndicatorsState {
  economicHealth: number;        // 0..100 (synced with world.economy)
  costOfLivingIndex: number;     // Base 100 (bounded 65..220)
  commodityPriceIndex: number;   // Base 100 (bounded 60..240)
  wageIndex: number;             // Base 100 (bounded 70..180)
  inflationRateMonthly: number;  // e.g. 0.004 = +0.4%/month
  cyclePhase: EconomicCyclePhase;
  cycleMonthsInPhase: number;
  cycleTriggerReasonThai: string;
}

export interface PublicEconomyState {
  taxCollectedTotal: number;
  taxCollectedLastMonth: number;
  tariffCollectedLastMonth: number;
  publicReserveByRegion: Record<string, number>;
}

export interface MonthlyEconomicReport {
  worldMonth: number;
  ageYears: number;
  cashStart: number;
  cashEnd: number;
  personalIncome: number;
  personalExpenses: number;
  businessNetProfit: number;
  businessDividends: number;
  tradeNetProfit: number;
  investmentDividends: number;
  loanInterestPaid: number;
  loanPrincipalPaid: number;
  taxesPaid: number;
  netWorth: number;
  costOfLivingIndex: number;
  commodityPriceIndex: number;
  cyclePhase: EconomicCyclePhase;
  highlightsThai: string[];
}

export interface EconomicButterflyRecord {
  id: string;
  worldMonth: number;
  sourceType: 'RESEARCH' | 'INVESTMENT' | 'TRADE_DISRUPTION' | 'MONOPOLY' | 'POLICY';
  titleThai: string;
  affectedRegions: string[];
  economicImpactThai: string;
}

export interface Phase95EconomyState {
  initializedWorld: WorldType;
  lastProcessedMonth: number;
  playerCurrentRegionId: string;
  playerCommodityInventory: Record<string, number>;
  regionalMarkets: Record<string, RegionalMarketState>;
  resourceSources: ResourceSourceState[];
  tradeRoutes: TradeRouteState[];
  shipments: ShipmentRecord[];
  tradeContracts: TradeContractRecord[];
  businessProfiles: Record<string, Phase95BusinessProfile>;
  holdingGroups: HoldingGroupRecord[];
  npcCompetitors: NpcCompetitorBusiness[];
  researchProjects: ActiveResearchProjectRecord[];
  completedResearchIds: string[];
  bankAccount: BankDepositAccount;
  investments: InvestmentHoldingRecord[];
  indicators: EconomicIndicatorsState;
  activeShocks: EconomicShockRecord[];
  publicEconomy: PublicEconomyState;
  monthlyReports: MonthlyEconomicReport[]; // Max 36
  economicButterflyLog: EconomicButterflyRecord[]; // Max 60
  totalTradesCompleted: number;
  totalProductionBatches: number;
  nextEconSeq: number;
}

// =========================================================================
// PHASE 9.6: GLOBAL POLITICS, WAR & WORLD CONFLICTS TYPES
// =========================================================================

export type PoliticalEntityType =
  | 'SOVEREIGN_STATE'
  | 'REGIONAL_GOVERNMENT'
  | 'CITY_GOVERNMENT'
  | 'INDEPENDENT_FACTION'
  | 'INTERNATIONAL_ORGANIZATION'
  | 'GUILD_COALITION'
  | 'RELIGIOUS_OR_MAGICAL_INSTITUTION';

export type GovernmentType =
  | 'MONARCHY'
  | 'NOBLE_COUNCIL'
  | 'CITY_STATE'
  | 'KINGDOM_CONFEDERATION'
  | 'MAGE_COUNCIL'
  | 'AUTONOMOUS_MARCH'
  | 'CIVILIAN_REPUBLIC'
  | 'PARLIAMENTARY_STATE'
  | 'REGIONAL_ADMINISTRATION'
  | 'HUNTER_REGULATORY_AUTHORITY'
  | 'INTERNATIONAL_COOPERATION_COUNCIL';

export type PoliticalStrategicDirection =
  | 'DIPLOMATIC'
  | 'ECONOMIC'
  | 'DEFENSIVE'
  | 'RESEARCH'
  | 'PUBLIC_WELFARE'
  | 'BALANCED';

export type PoliticalEntityStatus =
  | 'ACTIVE'
  | 'INACTIVE_PRE_GATE'
  | 'DISRUPTED'
  | 'OCCUPIED'
  | 'REFORMING'
  | 'COLLAPSED';

export interface GovernmentRulesSpec {
  governmentType: GovernmentType;
  labelThai: string;
  leadershipSelectionThai: string;
  decisionAuthorityMode: 'RULER_DECREE' | 'COUNCIL_MAJORITY' | 'PARLIAMENT_VOTE' | 'REGULATORY_BOARD';
  successionRule: 'HEREDITARY_OR_NOBLE' | 'COUNCIL_ELECTION' | 'TERM_ELECTION' | 'MERIT_APPOINTMENT';
  termLengthMonths: number; // 0 = lifelong / until abdication or removal
  emergencyPowersEnabled: boolean;
  publicAccountabilityWeight: number; // 0..1
}

export interface LeaderHistoryEntry {
  npcId: string;
  npcName: string;
  startMonth: number;
  endMonth?: number;
  endReasonThai?: string;
}

export interface PoliticalGoalRecord {
  goalId: string;
  titleThai: string;
  category:
    | 'SECURITY'
    | 'TRADE'
    | 'RESOURCES'
    | 'RESEARCH'
    | 'ALLIANCE'
    | 'DEBT_REDUCTION'
    | 'RECOVERY'
    | 'GATE_GOVERNANCE'
    | 'STABILITY';
  priority: number; // 1..100
  progressPct: number; // 0..100
  targetEntityId?: string;
  targetRegionId?: string;
  status: 'ACTIVE' | 'COMPLETED' | 'ABANDONED';
}

export interface PoliticalEntity {
  id: string;
  worldType: WorldType;
  nameTh: string;
  entityType: PoliticalEntityType;
  governmentType: GovernmentType;
  foundingWorldMonth: number;
  leaderNpcId: string | null;
  leaderNpcName: string;
  leaderStartMonth: number;
  leaderHistory: LeaderHistoryEntry[];
  governingOrganizationId: string | null;
  linkedFactionId: string | null;
  controlledRegionIds: string[];
  claimedRegionIds: string[];
  capitalRegionId: string | null;
  treasuryAccountId: string; // References faction/org treasury or entity reserve (single source of truth)
  reserveTreasury: number;    // Used only for sovereign states not directly backed by an existing faction treasury
  legalFrameworkThai: string;
  politicalGoals: PoliticalGoalRecord[];
  strategicDirection: PoliticalStrategicDirection;
  activePolicyIds: string[];
  legitimacy: number;            // 0..100
  publicConfidence: number;      // 0..100
  institutionalStability: number; // 0..100
  diplomaticInfluence: number;   // 0..100
  militaryReadiness: number;     // 0..100
  requiresPostFirstGate?: boolean;
  status: PoliticalEntityStatus;
  lastAutonomousActionMonth: number;
  historicalRecordIds: string[];
}

export interface RegionTerritorialState {
  regionId: string;
  legalOwnerEntityId: string;
  actualControlEntityId: string;
  administrationEntityId: string;
  claimedByEntityIds: string[];
  neighborRegionIds: string[];
  infrastructure: number;      // 0..100
  security: number;            // 0..100
  publicWelfare: number;       // 0..100
  warDamage: number;           // 0..100
  recoveryProgressPct: number; // 0..100
  displacedPopulation: number;
  activeConflictIds: string[];
  lastControlChangeMonth?: number;
}

export type DiplomaticStatusTag =
  | 'ALLY'
  | 'TRADE_PARTNER'
  | 'TREATY_SIGNATORY'
  | 'RIVAL'
  | 'AT_WAR';

export interface DiplomaticRelationEdge {
  fromEntityId: string;
  toEntityId: string;
  trust: number;              // -100..100
  cooperation: number;        // 0..100
  economicDependence: number; // 0..100
  tension: number;            // 0..100
  threatPerception: number;   // 0..100
  historicalGrievance: number; // 0..100
  diplomaticAccess: number;   // 0..100
  statusTags: DiplomaticStatusTag[];
  lastInteractionMonth: number;
}

export type DiplomaticActionType =
  | 'OPEN_NEGOTIATION'
  | 'REQUEST_COOPERATION'
  | 'PROPOSE_TRADE_AGREEMENT'
  | 'REQUEST_RESOURCE_ACCESS'
  | 'PROPOSE_KNOWLEDGE_EXCHANGE'
  | 'NEGOTIATE_DISPUTE_SETTLEMENT'
  | 'PROPOSE_ALLIANCE'
  | 'REQUEST_CRISIS_AID'
  | 'PROPOSE_GATE_COOPERATION'
  | 'COORDINATE_CIVILIAN_AID'
  | 'REQUEST_MEDIATION'
  | 'NEGOTIATE_PEACE_TREATY'
  | 'REVIEW_TREATY'
  | 'TERMINATE_TREATY'
  | 'RESTRICT_TRADE'
  | 'FORM_COOPERATION_BODY';

export type TreatyType =
  | 'TRADE_TREATY'
  | 'TRAVEL_ACCORD'
  | 'NON_AGGRESSION_PACT'
  | 'MUTUAL_DEFENSE_ALLIANCE'
  | 'RESOURCE_SHARING'
  | 'KNOWLEDGE_EXCHANGE'
  | 'JOINT_GATE_GOVERNANCE'
  | 'HUMANITARIAN_AID'
  | 'PEACE_TREATY';

export type TreatyStatus =
  | 'PROPOSED'
  | 'NEGOTIATING'
  | 'COUNTEROFFER'
  | 'APPROVED'
  | 'REJECTED'
  | 'ACTIVE'
  | 'VIOLATED'
  | 'SUSPENDED'
  | 'EXPIRED'
  | 'TERMINATED';

export interface TreatyRecord {
  treatyId: string;
  titleThai: string;
  participantEntityIds: [string, string];
  authorizedSignatories: string[]; // NPC IDs or 'player'
  treatyType: TreatyType;
  agreedTermsThai: string;
  resourceCommitmentMonthly: number;
  tariffReductionPct: number;
  effectiveWorldMonth: number;
  expirationWorldMonth: number;
  proposedWorldMonth: number;
  negotiationRounds: number;
  violationRuleThai: string;
  relatedConflictId?: string;
  visibility: 'PUBLIC' | 'DIPLOMATIC' | 'SECRET';
  status: TreatyStatus;
}

export type ConflictStatus =
  | 'STABLE'
  | 'DISPUTE'
  | 'TENSE'
  | 'DIPLOMATIC_CRISIS'
  | 'ARMED_CONFLICT'
  | 'WAR'
  | 'CEASEFIRE'
  | 'PEACE_NEGOTIATION'
  | 'SETTLED'
  | 'UNRESOLVED';

export interface ConflictRecord {
  conflictId: string;
  titleThai: string;
  participantEntityIds: [string, string];
  originEventIds: string[];
  originReasonThai: string;
  disputedIssues: string[];
  affectedRegionIds: string[];
  tensionHistory: { worldMonth: number; tension: number }[];
  relatedTreatyIds: string[];
  diplomaticAttempts: number;
  economicImpactScore: number;
  startedMonth: number;
  resolvedMonth?: number;
  resolutionTypeThai?: string;
  status: ConflictStatus;
}

export interface WarInstance {
  warId: string;
  originatingConflictId: string;
  titleThai: string;
  sideAEntityIds: string[];
  sideBEntityIds: string[];
  declaredObjectivesThai: string[];
  affectedRegionIds: string[];
  startWorldMonth: number;
  endWorldMonth?: number;
  resourceCommitmentsByEntity: Record<string, number>;
  availableForcesByEntity: Record<string, number>;
  defenseCapacityByEntity: Record<string, number>;
  logisticalCapacityByEntity: Record<string, number>;
  warExhaustionByEntity: Record<string, number>; // 0..100
  activeOperationSummaryThai: string;
  historicalOutcomes: string[];
  peaceConditionsThai: string[];
  status: 'ACTIVE' | 'CEASEFIRE' | 'PEACE_NEGOTIATION' | 'CONCLUDED';
}

export interface PopulationMigrationRecord {
  migrationId: string;
  originRegionId: string;
  destinationRegionId: string;
  populationCount: number;
  reasonThai: string;
  departureMonth: number;
  arrivalMonth: number;
  notableNpcIds: string[];
  status: 'IN_TRANSIT' | 'ARRIVED';
}

export type GlobalCrisisStatus =
  | 'DORMANT'
  | 'EMERGING'
  | 'ESCALATING'
  | 'CRITICAL'
  | 'CONTAINED'
  | 'RESOLVING'
  | 'RESOLVED'
  | 'FAILED_RESPONSE'
  | 'RECOVERY';

export type GlobalCrisisType =
  | 'NATURAL_DISASTER'
  | 'REGIONAL_CONFLICT'
  | 'ECONOMIC_CRISIS'
  | 'RESOURCE_SHORTAGE'
  | 'SUCCESSION_CRISIS'
  | 'TRADE_DISRUPTION'
  | 'ISEKAI_BEAST_SURGE'
  | 'ISEKAI_MANA_ANOMALY'
  | 'ISEKAI_DUNGEON_COLLAPSE'
  | 'ISEKAI_COURT_SCHISM'
  | 'HUNTER_DUNGEON_BREAK'
  | 'HUNTER_GATE_MISCLASSIFICATION'
  | 'HUNTER_MULTI_GATE_WAVE'
  | 'HUNTER_DIMENSIONAL_ANOMALY';

export interface GlobalCrisisInstance {
  crisisId: string;
  crisisType: GlobalCrisisType;
  titleThai: string;
  originRecordIds: string[];
  affectedRegionIds: string[];
  currentSeverity: number; // 0..100
  contributingFactorsThai: string[];
  respondingEntityIds: string[];
  resourceRequired: number;
  resourceCommitted: number;
  startedMonth: number;
  resolvedMonth?: number;
  status: GlobalCrisisStatus;
  requiresPostFirstGate?: boolean;
  summaryThai: string;
}

export interface PostConflictRecoveryProject {
  projectId: string;
  regionId: string;
  sponsorEntityId: string;
  titleThai: string;
  budgetTotal: number;
  budgetSpent: number;
  progressPct: number; // 0..100
  startedMonth: number;
  completedMonth?: number;
  status: 'ACTIVE' | 'COMPLETED';
}

export type HistoricalPlayerContribution =
  | 'DIRECT_CAUSE'
  | 'CONTRIBUTING_FACTOR'
  | 'INDIRECT_INFLUENCE'
  | 'UNRELATED';

export interface Phase96HistoricalRecord {
  recordId: string;
  worldMonth: number;
  ageYears: number;
  eventType:
    | 'KINGDOM_FOUNDING'
    | 'LEADERSHIP_CHANGE'
    | 'ORG_FOUNDING'
    | 'RESOURCE_DISCOVERY'
    | 'TREATY_SIGNED'
    | 'CONFLICT_STARTED'
    | 'WAR_CONCLUDED'
    | 'GLOBAL_CRISIS'
    | 'POST_CONFLICT_RECOVERY'
    | 'TECH_BREAKTHROUGH'
    | 'TERRITORIAL_CHANGE'
    | 'MIGRATION_WAVE'
    | 'ERA_TRANSITION';
  titleThai: string;
  summaryThai: string;
  participatingEntityIds: string[];
  participatingNpcIds: string[];
  affectedRegionIds: string[];
  causeRecordIds: string[];
  beforeStateThai: string;
  afterStateThai: string;
  significance: 1 | 2 | 3 | 4 | 5;
  playerContribution: HistoricalPlayerContribution;
  visibility: 'PUBLIC' | 'DIPLOMATIC' | 'SECRET';
  knownByEntityIds: string[];
}

export interface VerifiedWorldNewsRecord {
  newsId: string;
  worldMonth: number;
  infoType:
    | 'CONFIRMED_NEWS'
    | 'OFFICIAL_ANNOUNCEMENT'
    | 'PERSONAL_REPORT'
    | 'RUMOR'
    | 'HISTORICAL_RECORD';
  headlineThai: string;
  detailThai: string;
  sourceRecordId: string;
  regionId?: string;
  visibility: 'PUBLIC' | 'DIPLOMATIC' | 'SECRET';
}

export interface MonthlyWorldReportRecord {
  worldMonth: number;
  ageYears: number;
  eraTitleThai: string;
  highlightsThai: string[];
}

export type HunterGlobalEra =
  | 'ERA_1_PRE_GATE'
  | 'ERA_2_FIRST_GATE'
  | 'ERA_3_EMERGING_HUNTER'
  | 'ERA_4_HUNTER_INSTITUTIONS'
  | 'ERA_5_INTERNATIONAL_COOPERATION'
  | 'ERA_6_MATURE_HUNTER_WORLD';

export type PlayerPoliticalRoleLevel =
  | 'OBSERVER'
  | 'AFFECTED_CIVILIAN'
  | 'CONTRIBUTOR'
  | 'SPECIALIST'
  | 'ADVISOR'
  | 'DELEGATE'
  | 'DECISION_MAKER'
  | 'POLITICAL_LEADER';

export interface PlayerPoliticalStatusView {
  roleLevel: PlayerPoliticalRoleLevel;
  roleLabelThai: string;
  authorityEntityId: string | null;
  authorityEntityNameThai: string | null;
  canOpenNegotiation: boolean;
  canSignTreaty: boolean;
  canApprovePolicy: boolean;
  canSetStrategicDirection: boolean;
  canViewDiplomaticIntel: boolean;
  canViewSecretIntel: boolean;
  explanationThai: string;
}

export interface Phase96PoliticsState {
  initializedWorld: WorldType;
  lastProcessedMonth: number;
  currentHistoricalAgeThai: string;
  hunterGlobalEra: HunterGlobalEra;
  entities: Record<string, PoliticalEntity>;
  regions: Record<string, RegionTerritorialState>;
  relations: DiplomaticRelationEdge[];
  treaties: TreatyRecord[];
  conflicts: ConflictRecord[];
  wars: WarInstance[];
  migrations: PopulationMigrationRecord[];
  globalCrises: GlobalCrisisInstance[];
  recoveryProjects: PostConflictRecoveryProject[];
  historicalRecords: Phase96HistoricalRecord[];
  verifiedNews: VerifiedWorldNewsRecord[];
  monthlyWorldReports: MonthlyWorldReportRecord[];
  internationalGatePolicies: string[]; // Active post-First-Gate international governance rules
  nextPolSeq: number;
}

// =====================================================
// PHASE 9.7A: GENERATIONAL GAMEPLAY & CHARACTER TRANSFER TYPES
// =====================================================
export interface WorldMilestoneRegistry {
  worldGenesisCompleted: boolean;
  worldGenesisCompletedAtMonth: number;
  firstGateTriggered: boolean;
  firstGateOpenedWorldMonth?: number;
  completedWorldMilestones: string[];
}

export interface MonthlyTickCompletionState {
  worldMonth: number;
  fullyCompleted: boolean;
  deathResolvedForCharacterId?: string;
  deathResolvedAtWorldMonth?: number;
}

export type SuccessorRelationKind =
  | 'child'
  | 'adopted_child'
  | 'grandchild'
  | 'great_grandchild'
  | 'direct_descendant';

export interface SuccessorCandidate {
  npcId: string;
  name: string;
  gender: Gender;
  ageMonths: number;
  ageYears: number;
  displayAgeText: string;
  birthWorldMonth: number;
  relationKind: SuccessorRelationKind;
  relationLabelThai: string;
  lineageDepth: number;
  careerId: string;
  careerName: string;
  awakened: boolean;
  powerSummaryThai: string;
  rank: RankTier;
  familySummaryThai: string;
  spouseName?: string;
  childrenCount: number;
  personalWealthEstimate: number;
  knownInheritanceCash: number;
  knownInheritanceAssets: string[];
  knownInheritanceBusinesses: string[];
  isLegalHeir: boolean;
  inheritanceSummaryThai: string;
  traits: string[];
  skillsCount: number;
  isEligible: boolean;
  ineligibleReason?: string;
}

export interface GenerationHistoryEntry {
  generationNumber: number;
  characterId: string;
  lifeId: string;
  name: string;
  gender: Gender;
  race: string;
  world: WorldType;
  birthWorldMonth: number;
  deathWorldMonth: number;
  finalAgeYears: number;
  finalAgeMonths: number;
  deathCause: string;
  careerName: string;
  highestRank: RankTier;
  blessingOrPowerName: string;
  relationToPrevious: string;
  epitaph: string;
  lifeTitle: string;
  netWorthAtDeath: number;
  summaryRecordId: string;
  inheritanceSummary?: string;
}

export interface SuccessorTransferRecord {
  id: string;
  worldMonth: number;
  fromGeneration: number;
  toGeneration: number;
  fromCharacterId: string;
  fromCharacterName: string;
  toCharacterId: string;
  toCharacterName: string;
  relationLabelThai: string;
  successorAgeMonthsAtTransfer: number;
  previousLifeId: string;
  newLifeId: string;
  newSessionId: string;
  cashInherited: number;
  assetsInheritedCount: number;
  businessesInheritedCount: number;
  transferredAtTimestamp: number;
}

export interface ArchivedPlayerSnapshot {
  characterId: string;
  generationNumber: number;
  name: string;
  gender: Gender;
  race: string;
  birthWorldMonth: number;
  deathWorldMonth: number;
  ageMonthsAtDeath: number;
  deathCause: string;
  careerName: string;
  rank: RankTier;
  blessingOrPowerName: string;
  parentIds: string[];
  spouseId?: string;
  childrenIds: string[];
}

export interface DynastyCoreState {
  dynastyId: string;
  dynastyName: string;
  founderCharacterId: string;
  founderName: string;
  foundedWorldMonth: number;
  currentGenerationNumber: number;
  playedCharacterIds: string[];
  successorTransferLog: SuccessorTransferRecord[];
  archivedCharactersById: Record<string, ArchivedPlayerSnapshot>;
  // Phase 9.7B: Extended Dynasty & Family Tree Registry (optional for backward-compatible 9.7A save upgrade)
  membersById?: Record<string, DynastyMemberNode>;
  playedGenerations?: PlayedGenerationRecord[];
  branches?: DynastyBranch[];
  reputation?: DynastyReputationState;
  traditions?: ActiveDynastyTradition[];
  goals?: DynastyGoal[];
  historicalAchievements?: DynastyHistoricalAchievement[];
  treeValidation?: FamilyTreeValidationReport;
  lastSyncedWorldMonth?: number;
  phase97BInitialized?: boolean;
  // Phase 9.7C: Permanent Multi-Generation Estate & Succession Ledger
  dynastyEstateLedger?: EstateSettlementReport[];
  // Phase 9.7D: Talent Inheritance Profiles, Family Knowledge Archive, Mentorships & Heirlooms
  talentProfilesByCharacterId?: Record<string, InheritedTalentProfile>;
  familyArchive?: FamilyArchiveVolume[];
  mentorships?: FamilyMentorshipLink[];
  heirlooms?: DynastyHeirloomRecord[];
  lastArchiveStudyMonthByCharacterId?: Record<string, number>;
  // Phase 9.7E: Multi-Generation Consequence Memory, Ancestor Reputation, Feuds/Alliances, Story Chains & Historical Eras
  generationalMemory?: GenerationalConsequenceMemory[];
  ancestorReputation?: AncestorReputationProfile;
  houseRelations?: DynastyHouseRelation[];
  generationalStoryChains?: GenerationalStoryChain[];
  worldEraChronicle?: HistoricalWorldEraChronicle;
  lastGenerationalEventMonth?: number;
  // Phase 9.7F: Multi-Generation Life Log Digests & Storage Compaction Telemetry
  compactedLifeLogSummaries?: CompactedLifeLogSummary[];
  lastCompactionStats?: SaveCompactionStats;
}

export interface GenerationIntroBanner {
  generationNumber: number;
  worldMonth: number;
  worldYear: number;
  predecessorName: string;
  successorId: string;
  successorName: string;
  relationLabelThai: string;
  displayAgeText: string;
  careerName: string;
  rank: RankTier;
  powerSummaryThai: string;
  inheritanceNoteThai: string;
  worldStatusSummaryThai: string;
  dismissed?: boolean;
}

export interface SuccessorTransferResult {
  success: boolean;
  error?: string;
  errorCode?: string;
  newCharacterId?: string;
  newLifeId?: string;
  newSessionId?: string;
  generationNumber?: number;
  worldMonthPreserved?: number;
  introBanner?: GenerationIntroBanner;
}

// =====================================================
// PHASE 9.7B: DYNASTY SYSTEM & EXTENDED FAMILY TREE TYPES
// =====================================================
export interface DynastyMemberNode {
  characterId: string;
  name: string;
  gender: Gender;
  race: string;
  birthWorldMonth: number;
  deathWorldMonth?: number;
  alive: boolean;
  isAdopted: boolean;
  parentIds: string[];
  spouseIds: string[];
  childrenIds: string[];
  siblingIds: string[];
  branchId: string;
  branchName: string;
  /** Real biological/legal kinship depth from Founder (0 = founder, 1 = child, 2 = grandchild, -1 = founder's parent, null = spouse/in-law) */
  kinshipDepthFromFounder: number | null;
  kinshipRelationToFounderThai: string;
  wasPlayed: boolean;
  /** Played generation sequence (1, 2, 3...) — strictly separated from kinshipDepthFromFounder */
  playedGenerationNumber?: number;
  isCurrentPlayer: boolean;
  careerName: string;
  highestRank: RankTier;
  powerSummary: string;
  deathCause?: string;
}

export interface PlayedGenerationRecord {
  playedGenerationNumber: number;
  characterId: string;
  name: string;
  kinshipDepthFromFounder: number | null;
  actualKinshipRelationToPrevious: string;
  skippedKinshipGenerations: number;
  startWorldMonth: number;
  endWorldMonth?: number;
  isActive: boolean;
}

export interface DynastyBranch {
  branchId: string;
  branchName: string;
  isMainBranch: boolean;
  branchFounderId: string;
  branchFounderName: string;
  headCharacterId: string | null;
  headName: string;
  memberIds: string[];
  livingMemberCount: number;
  deceasedMemberCount: number;
  foundedWorldMonth: number;
  branchPrestige: number;
}

export interface FamilyTreeValidationReport {
  isValid: boolean;
  hasCycle: boolean;
  cyclePaths: string[];
  invalidChronologyEdges: string[];
  duplicateIds: string[];
  checkedAtWorldMonth: number;
}

export type DynastyReputationTier =
  | 'OBSCURE'
  | 'RECOGNIZED'
  | 'INFLUENTIAL'
  | 'RENOWNED'
  | 'LEGENDARY';

export interface DynastyReputationEntry {
  id: string;
  worldMonth: number;
  delta: number;
  reasonThai: string;
  actorName: string;
}

export interface DynastyReputationState {
  overallScore: number; // 0..100
  honor: number; // 0..100
  wealthPrestige: number; // 0..100
  powerRenown: number; // 0..100
  civicInfluence: number; // 0..100
  notoriety: number; // 0..100
  tierCode: DynastyReputationTier;
  tierLabelThai: string;
  recentChanges: DynastyReputationEntry[];
}

export type DynastyTraditionCategory =
  | 'MARTIAL'
  | 'SCHOLARLY'
  | 'MERCANTILE'
  | 'ARCANE_OR_HUNTER'
  | 'FAMILY_BOND';

export interface DynastyTraditionDefinition {
  traditionId: string;
  worldScope: 'common' | 'isekai' | 'hunter';
  nameThai: string;
  mottoThai: string;
  descriptionThai: string;
  category: DynastyTraditionCategory;
  effectSummaryThai: string;
  minReputationRequired: number;
  minGenerationRequired: number;
  adoptionCostMoney: number;
  monthlyBonuses: {
    statBonus?: Partial<Record<'str' | 'agi' | 'vit' | 'int' | 'sense' | 'mana', number>>;
    moodBonus?: number;
    familyStabilityBonus?: number;
    reputationDrift?: number;
  };
}

export interface ActiveDynastyTradition {
  traditionId: string;
  nameThai: string;
  mottoThai: string;
  category: DynastyTraditionCategory;
  effectSummaryThai: string;
  adoptedAtWorldMonth: number;
  adoptedByCharacterId: string;
  adoptedByCharacterName: string;
  adoptedInGeneration: number;
}

export interface DynastyGoal {
  goalId: string;
  titleThai: string;
  descriptionThai: string;
  category: 'LINEAGE' | 'PRESTIGE' | 'POWER' | 'WEALTH' | 'HISTORY';
  targetValue: number;
  currentValue: number;
  progressPct: number;
  completed: boolean;
  completedAtWorldMonth?: number;
  completedByCharacterName?: string;
  rewardReputationBonus: number;
}

export interface DynastyHistoricalAchievement {
  achievementId: string;
  titleThai: string;
  descriptionThai: string;
  category: 'FOUNDING' | 'LINEAGE' | 'POWER' | 'WEALTH' | 'WORLD_HISTORY';
  unlockedAtWorldMonth: number;
  achievedByCharacterId: string;
  achievedByCharacterName: string;
  playedGenerationNumber: number;
  evidenceThai: string;
}

export interface DynastyFamilyTreeView {
  dynastyId: string;
  dynastyName: string;
  founder: DynastyMemberNode | null;
  ancestorsOfCurrent: DynastyMemberNode[];
  descendantsOfCurrent: DynastyMemberNode[];
  membersByDepth: Array<{ depth: number | null; labelThai: string; members: DynastyMemberNode[] }>;
  branches: DynastyBranch[];
  playedGenerations: PlayedGenerationRecord[];
  reputation: DynastyReputationState;
  traditions: ActiveDynastyTradition[];
  availableTraditions: DynastyTraditionDefinition[];
  goals: DynastyGoal[];
  historicalAchievements: DynastyHistoricalAchievement[];
  validation: FamilyTreeValidationReport;
  totalMembers: number;
  livingMembers: number;
  deceasedMembers: number;
}

// =====================================================
// PHASE 9.7C: INHERITANCE, WILLS, TAX, DISPUTES & SUCCESSION TYPES
// =====================================================
export type WillDistributionMode =
  | 'INTESTATE_DEFAULT'
  | 'EQUAL_CHILDREN'
  | 'PRIMOGENITURE'
  | 'SPOUSE_THEN_CHILDREN'
  | 'DESIGNATED_HEIR'
  | 'CUSTOM_SHARES'
  | 'CHARITY_AND_GUILD';

export interface WillHeirAllocation {
  heirNpcId: string;
  heirName: string;
  relationLabelThai: string;
  sharePct: number; // 0..100
  isDisinherited?: boolean;
}

export interface EstateTaxCalculation {
  jurisdictionLabelThai: string;
  grossTaxableEstate: number;
  exemptionThreshold: number;
  taxableExcess: number;
  effectiveRatePct: number;
  taxAmount: number;
  bracketLabelThai: string;
}

export interface EstateDebtSettlementLine {
  debtId: string;
  debtTitle: string;
  originalBalance: number;
  paidFromCash: number;
  paidFromLiquidation: number;
  writtenOff: number;
  status: 'PAID_FROM_CASH' | 'PAID_BY_LIQUIDATION' | 'PARTIAL_WRITTEN_OFF' | 'UNCOVERED_WRITTEN_OFF';
}

export type EstateDisputeSeverity = 'NONE' | 'LOW' | 'MODERATE' | 'HIGH';

export interface EstateDisputeReport {
  disputeId: string;
  occurred: boolean;
  severity: EstateDisputeSeverity;
  challengerIds: string[];
  challengerNames: string[];
  triggerReasonThai: string;
  legalFeeDeducted: number;
  reputationPenalty: number;
  relationshipPenalty: number;
  resolutionThai: string;
}

export interface OrganizationSuccessionOutcome {
  organizationId: string;
  organizationName: string;
  governanceModel: OrganizationGovernanceModel;
  governanceRuleThai: string;
  nominatedHeirId: string | null;
  nominatedHeirName: string | null;
  newLeaderId: string | null;
  newLeaderName: string;
  honoredHereditaryNomination: boolean;
  reasonThai: string;
}

export interface EstateSettlementReport {
  settlementId: string;
  executedForCharacterId: string;
  deceasedName: string;
  playedGenerationNumber: number;
  worldMonth: number;
  usedValidWill: boolean;
  willMode: WillDistributionMode;
  willModeLabelThai: string;
  personalMessageThai?: string;
  grossLiquidCash: number;
  grossAssetValue: number;
  grossBusinessValue: number;
  grossEstateValue: number;
  totalDebtsBeforeSettlement: number;
  debtsSettledFromCash: number;
  debtsSettledFromLiquidation: number;
  liquidationProceeds: number;
  unpaidDebtWrittenOff: number;
  debtLines: EstateDebtSettlementLine[];
  liquidatedAssetNames: string[];
  liquidatedBusinessNames: string[];
  estateTax: EstateTaxCalculation;
  charityDonated: number;
  dispute: EstateDisputeReport;
  netDistributableCash: number;
  totalCashDistributedToHeirs: number;
  netDistributedValue: number;
  distributions: {
    heirNpcId: string;
    heirName: string;
    relation: string;
    sharePctApplied: number;
    cashReceived: number;
    assetsReceived: string[];
    assetIdsReceived: string[];
    businessesReceived: string[];
    businessIdsReceived: string[];
    monthlyMaintenanceInherited: number;
    titleOrLegacyReceived: string;
  }[];
  orgSuccessionOutcomes: OrganizationSuccessionOutcome[];
  conservationVerified: boolean;
  summaryText: string;
}

export interface EstateHeirCandidateInfo {
  npcId: string;
  name: string;
  ageYears: number;
  relationLabelThai: string;
  priorityGroup: 'SPOUSE' | 'CHILD' | 'GRANDCHILD_REP' | 'SIBLING';
  isLiving: boolean;
  estimatedCashSharePct: number;
  estimatedCashAmount: number;
  assignedAssetNames: string[];
  assignedBusinessNames: string[];
}

export interface EstatePreviewSummary {
  willStatus: 'INTESTATE' | 'VALID_WILL';
  willMode: WillDistributionMode;
  willModeLabelThai: string;
  grossLiquidCash: number;
  grossAssetValue: number;
  grossBusinessValue: number;
  grossEstateValue: number;
  totalDebt: number;
  estimatedLiquidationNeeded: number;
  estimatedEstateTax: EstateTaxCalculation;
  estimatedCharityDonation: number;
  estimatedNetCashForHeirs: number;
  totalMonthlyAssetMaintenance: number;
  disputeRisk: {
    severity: EstateDisputeSeverity;
    reasonThai: string;
    atRiskHeirNames: string[];
  };
  heirs: EstateHeirCandidateInfo[];
  ledOrganizationsPreview: Array<{
    organizationId: string;
    organizationName: string;
    governanceModel: OrganizationGovernanceModel;
    canNominateHereditary: boolean;
    governanceNoteThai: string;
    nominatedHeirId: string | null;
    nominatedHeirName: string | null;
  }>;
}

// =====================================================
// PHASE 9.7D: TALENT INHERITANCE, FAMILY KNOWLEDGE ARCHIVE,
// MENTORSHIP & DYNASTY HEIRLOOMS TYPES
// =====================================================
export interface InheritedTalentProfile {
  characterId: string;
  characterName: string;
  birthWorldMonth: number;
  isAdopted: boolean;
  biologicalParentIds: string[];
  biologicalParentNames: string[];
  inheritedTraitIds: string[];
  inheritedTraitNamesThai: string[];
  mutatedOrInnateTraitId?: string;
  mutatedOrInnateTraitNameThai?: string;
  aptitudeBias: {
    physical: number;      // 0..100
    arcaneOrEther: number; // 0..100
    intellect: number;     // 0..100
    social: number;        // 0..100
  };
  dominantAptitudeLabelThai: string;
  computedPotential: number; // 45..100
  awakeningAffinityHintThai: string;
  summaryThai: string;
}

export type FamilyArchiveCategory =
  | 'MARTIAL_MANUAL'
  | 'SCHOLAR_TREATISE'
  | 'CRAFT_BLUEPRINT'
  | 'ARCANE_GRIMOIRE'
  | 'BLESSING_CHRONICLE'
  | 'HUNTER_INTEL_DOSSIER'
  | 'ETHER_TRAINING_MANUAL';

export type FamilyArchiveQualityTier = 'STANDARD' | 'MASTERWORK' | 'GRANDMASTER';

export interface FamilyArchiveVolume {
  archiveId: string;
  archiveKey: string; // Deduplication key per (authorCharacterId + sourceKey)
  titleThai: string;
  category: FamilyArchiveCategory;
  categoryLabelThai: string;
  worldScope: 'common' | 'isekai' | 'hunter';
  authorCharacterId: string;
  authorName: string;
  authorGeneration: number;
  createdWorldMonth: number;
  qualityTier: FamilyArchiveQualityTier;
  qualityLabelThai: string;
  sourceSkillId?: string;
  sourceSkillName?: string;
  statFocus: 'str' | 'agi' | 'vit' | 'int' | 'sense' | 'mana';
  masteryGainPerStudy: number;
  passiveMonthlyMasteryBonus: number;
  minAgeYears: number;
  requiresAwakened: boolean;
  studiedByCharacterIds: string[];
  totalStudyCount: number;
  summaryThai: string;
}

export type MentorshipDiscipline =
  | 'SKILL_FOCUS'
  | 'PHYSICAL'
  | 'STUDY'
  | 'ARCANE_ETHER'
  | 'COMMERCE'
  | 'SURVIVAL';

export type MentorshipStatus = 'ACTIVE' | 'COMPLETED' | 'MENTOR_DECEASED' | 'ENDED';

export interface FamilyMentorshipLink {
  mentorshipId: string;
  mentorCharacterId: string;
  mentorName: string;
  apprenticeCharacterId: string;
  apprenticeName: string;
  relationLabelThai: string;
  discipline: MentorshipDiscipline;
  disciplineLabelThai: string;
  targetSkillId?: string;
  targetSkillName?: string;
  startedWorldMonth: number;
  lastTrainedWorldMonth: number;
  monthsTrained: number;
  totalMasteryImparted: number;
  status: MentorshipStatus;
  legacyNoteThai: string;
}

export interface HeirloomProvenanceEntry {
  worldMonth: number;
  generationNumber: number;
  actorId: string;
  actorName: string;
  eventType: 'CONSECRATED' | 'INHERITED' | 'BESTOWED' | 'EQUIPPED' | 'ARCHIVED_IN_VAULT';
  detailThai: string;
}

export interface DynastyHeirloomRecord {
  heirloomId: string;
  itemId: string;
  customTitleThai: string;
  inscriptionThai: string;
  itemSnapshot: EquipmentItem;
  founderCharacterId: string;
  founderName: string;
  consecratedWorldMonth: number;
  consecratedGeneration: number;
  currentHolderId: string; // 'player' or npcId or 'DYNASTY_VAULT'
  currentHolderName: string;
  designatedRecipientNpcId?: string | null;
  generationsPassed: number;
  lineagePowerBonus: number; // Scales safely (+2 per passed generation, max +10)
  prestigeValue: number;
  provenanceLog: HeirloomProvenanceEntry[];
}

export interface Phase97DKnowledgeOverview {
  currentTalentProfile: InheritedTalentProfile | null;
  childTalentProfiles: InheritedTalentProfile[];
  archiveVolumes: FamilyArchiveVolume[];
  canStudyThisMonth: boolean;
  activeMentorshipsAsMentor: FamilyMentorshipLink[];
  activeMentorshipsAsApprentice: FamilyMentorshipLink[];
  completedMentorships: FamilyMentorshipLink[];
  heirlooms: DynastyHeirloomRecord[];
  eligibleSkillsToAuthor: Array<{
    skillId: string;
    skillName: string;
    level: number;
    mastery: number;
    recommendedCategory: FamilyArchiveCategory;
    alreadyAuthoredByPlayer: boolean;
  }>;
  eligibleApprentices: Array<{
    npcId: string;
    name: string;
    ageYears: number;
    relationLabelThai: string;
    alreadyMentoredByPlayer: boolean;
  }>;
  eligibleItemsToConsecrate: EquipmentItem[];
}

// =====================================================
// PHASE 9.7E: GENERATIONAL EVENTS, MULTI-GENERATION STORY CHAINS,
// ANCESTOR REPUTATION, FEUDS/ALLIANCES & HISTORICAL WORLD SHIFTS
// =====================================================
export type GenerationalMemoryCategory =
  | 'HEROIC_DEED'
  | 'BETRAYAL_OR_FEUD'
  | 'POLITICAL_PACT'
  | 'ECONOMIC_PATRONAGE'
  | 'ARCANE_OR_GATE_LEGACY'
  | 'DYNASTY_SCANDAL';

export interface GenerationalConsequenceMemory {
  memoryId: string;
  originWorldMonth: number;
  originGeneration: number;
  originCharacterId: string;
  originCharacterName: string;
  category: GenerationalMemoryCategory;
  polarity: 'POSITIVE' | 'NEGATIVE' | 'COMPLEX';
  titleThai: string;
  detailThai: string;
  affectedFactionId?: string;
  affectedFactionName?: string;
  impactWeight: number; // 1..10
  echoedInGenerations: number[];
  resolved: boolean;
}

export type AncestorLegacyTone =
  | 'EMERGING_FAMILY'
  | 'HEROIC_LINEAGE'
  | 'SCHOLARLY_HOUSE'
  | 'MERCANTILE_DYNASTY'
  | 'CONTROVERSIAL_SHADOW';

export interface AncestorReputationEntry {
  characterId: string;
  name: string;
  generationNumber: number;
  careerName: string;
  highestRank: RankTier;
  reputationScore: number; // -20..+25
  epitaphThai: string;
  publicMemoryThai: string;
}

export interface AncestorReputationProfile {
  dominantLegacyTone: AncestorLegacyTone;
  dominantLegacyLabelThai: string;
  aggregateAncestorBonus: number; // -15..+25
  ancestorEntries: AncestorReputationEntry[];
  activeSocialReactionSummaryThai: string;
  lastUpdatedWorldMonth: number;
}

export type DynastyHouseRelationStatus =
  | 'BLOOD_ALLIANCE'
  | 'FRIENDLY_PACT'
  | 'NEUTRAL'
  | 'STRAINED_RIVALRY'
  | 'BLOOD_FEUD';

export interface DynastyHouseRelation {
  relationId: string;
  targetEntityId: string;
  targetName: string;
  targetKind: 'FACTION' | 'ORGANIZATION';
  status: DynastyHouseRelationStatus;
  statusLabelThai: string;
  standingScore: number; // -100..+100
  originGeneration: number;
  originWorldMonth: number;
  lastUpdatedWorldMonth: number;
  originReasonThai: string;
  generationsPersisted: number;
  historyLog: Array<{
    worldMonth: number;
    generationNumber: number;
    actorName: string;
    summaryThai: string;
  }>;
}

export type GenerationalStoryChainId =
  | 'CHAIN_ANCESTRAL_OATH'
  | 'CHAIN_BLOOD_FEUD_RECKONING'
  | 'CHAIN_ISEKAI_ARCANE_COVENANT'
  | 'CHAIN_HUNTER_GATE_CHRONICLE';

export type GenerationalStoryChainStatus = 'ACTIVE' | 'COMPLETED' | 'FAILED';

export interface GenerationalStoryChain {
  chainId: GenerationalStoryChainId;
  titleThai: string;
  worldScope: 'common' | 'isekai' | 'hunter';
  status: GenerationalStoryChainStatus;
  currentStage: number; // 1..3
  totalStages: number;
  startedWorldMonth: number;
  startedGeneration: number;
  startedByCharacterName: string;
  lastAdvancedWorldMonth: number;
  nextEligibleWorldMonth: number;
  participatingGenerations: number[];
  relatedFactionId?: string;
  relatedFactionName?: string;
  stageSummariesThai: string[];
  finalOutcomeThai?: string;
}

export interface HistoricalWorldEraEntry {
  eraId: string;
  nameThai: string;
  startedWorldMonth: number;
  startedWorldYear: number;
  endedWorldMonth?: number;
  summaryThai: string;
  worldEffectsSummaryThai: string;
}

export interface HistoricalWorldEraChronicle {
  currentEraId: string;
  currentEraNameThai: string;
  currentEraSummaryThai: string;
  currentEraStartedWorldMonth: number;
  eraNumber: number;
  eraHistory: HistoricalWorldEraEntry[];
  centuryMilestonesLogged: number[];
}

export interface Phase97EGenerationalOverview {
  ancestorReputation: AncestorReputationProfile;
  generationalMemory: GenerationalConsequenceMemory[];
  houseRelations: DynastyHouseRelation[];
  storyChains: GenerationalStoryChain[];
  worldEraChronicle: HistoricalWorldEraChronicle;
  availableFactionsForDiplomacy: Array<{
    factionId: string;
    factionName: string;
    currentStatus: DynastyHouseRelationStatus;
    standingScore: number;
  }>;
}

// =====================================================
// PHASE 9.7F: SAVE OPTIMIZATION, COMPACTION & QA TYPES
// =====================================================

export interface CompactedLifeLogSummary {
  generationNumber: number;
  characterId: string;
  characterName: string;
  startWorldMonth: number;
  endWorldMonth: number;
  finalAgeYears: number;
  totalEntriesCompacted: number;
  majorHighlightsThai: string[];
  archivedAtWorldMonth: number;
}

export interface SaveCompactionStats {
  compactedAtWorldMonth: number;
  npcRegistryStripped: boolean;
  compactedDeadNpcsCount: number;
  prunedUnrelatedDeadNpcsCount: number;
  trimmedRoutineLogEntriesCount: number;
  trimmedSubsystemHistoryCount: number;
  estimatedBytesBefore: number;
  estimatedBytesAfter: number;
  bytesSaved: number;
  aggressiveMode: boolean;
}

export interface MultiGenIntegrityReport {
  valid: boolean;
  checkedAtWorldMonth: number;
  generationNumber: number;
  livingNpcCount: number;
  deceasedNpcCount: number;
  serializedPayloadBytes: number;
  violations: string[];
  warnings: string[];
}

// =====================================================
// PHASE 9.8A: POWER ARCHITECTURE, MULTI-BRANCH EVOLUTION & BREAKTHROUGH
// =====================================================

export type PowerMasteryTierCode =
  | 'BEGINNER'
  | 'FOUNDATION'
  | 'PROFICIENT'
  | 'EXPERT'
  | 'MASTER'
  | 'ESSENCE';

export interface PowerMasteryTierInfo {
  code: PowerMasteryTierCode;
  minScore: number;
  maxScore: number;
  labelThai: string;
  descriptionThai: string;
}

export type PowerEvolutionBranchCategory =
  | 'COMBAT_PRECISION'
  | 'DENSITY_OUTPUT'
  | 'DEFENSIVE_BARRIER'
  | 'UTILITY_INDUSTRIAL'
  | 'SENSORY_ANALYSIS'
  | 'SUPPORT_RESTORATION'
  | 'ARCANE_SCHOLARSHIP';

export type PowerExperienceDomain =
  | 'combat_training'
  | 'career_industry'
  | 'field_mission'
  | 'arcane_research'
  | 'medical_aid'
  | 'defense_command'
  | 'stealth_recon'
  | 'mentorship'
  | 'environmental_exposure';

export interface PowerEvolutionEffectPayload {
  combatBonus?: number;
  defenseBonus?: number;
  healingBonus?: number;
  detectionBonus?: number;
  controlBonus?: number;
  manaEfficiencyPct?: number;
  craftingEconomyBonusPct?: number;
  researchSpeedBonusPct?: number;
  teachingBonusPct?: number;
  statGrowthBonus?: Partial<Record<CoreTrainableStat, number>>;
}

export interface PowerEvolutionExperienceRequirement {
  minTrainingMonths?: number;
  minMissionCount?: number;
  minMissionSuccessCount?: number;
  minSkillSuccessCount?: number;
  minSkillFailureCount?: number;
  minResearchMonths?: number;
  minMentorMonths?: number;
  requiredCareerDomain?: PowerExperienceDomain;
  minCareerDomainMonths?: number;
  requiredEnvironmentTag?: string;
  requiredLifeDecisionTag?: string;
}

export interface PowerEvolutionCost {
  currencyCost: number;
  stressCost: number;
  cooldownMonths: number;
}

export interface PowerEvolutionDefinition {
  id: string;
  nameTh: string;
  descriptionTh: string;
  world: WorldType | 'both';
  tier: 1 | 2;
  branchCategory: PowerEvolutionBranchCategory;
  parentPowerIds: string[];
  parentEvolutionIds?: string[];
  compatibleAffinities: string[];
  requiredMastery: number; // 0 - 100
  requiredSkills: Array<{ skillId: string; minLevel: number }>;
  requiredAttributes: Partial<Record<CoreTrainableStat, number>>;
  requiredExperience: PowerEvolutionExperienceRequirement;
  requiredWorldFlags: string[];
  evolutionEffects: PowerEvolutionEffectPayload;
  unlockedSkills: string[];
  limitations: string[];
  mutuallyExclusiveBranches: string[];
  evolutionCost: PowerEvolutionCost;
  hiddenUntilDiscovered?: boolean;
}

export interface PowerExperienceLedger {
  trainingMonths: number;
  missionCount: number;
  missionSuccessCount: number;
  missionFailureCount: number;
  skillSuccessCount: number;
  skillFailureCount: number;
  researchMonths: number;
  mentorMonths: number;
  careerDomainMonths: Partial<Record<PowerExperienceDomain, number>>;
  environmentalExposures: string[];
  lifeDecisionTags: string[];
  lastUpdatedWorldMonth: number;
}

export type BreakthroughOutcomeCode =
  | 'SUCCESS'
  | 'PARTIAL_PROGRESS'
  | 'FAILED'
  | 'SETBACK';

export interface PowerBreakthroughRecord {
  id: string;
  worldMonth: number;
  ageYears: number;
  targetEvolutionId: string;
  targetEvolutionNameTh: string;
  outcome: BreakthroughOutcomeCode;
  masteryBefore: number;
  masteryAfter: number;
  powerControlDelta: number;
  injuryCaused: boolean;
  summaryThai: string;
}

export interface CharacterPowerArchitectureState {
  ownerCharacterId: string;
  innatePotential: number; // 40 - 100 (distinct from awakened power & mastery)
  powerMastery: number; // 0 - 100
  powerControl: number; // 0 - 100
  powerAffinityScore: number; // 0 - 100
  unlockedEvolutionIds: string[];
  activeEvolutionBranchIds: string[];
  discoveredEvolutionIds: string[];
  experienceLedger: PowerExperienceLedger;
  breakthroughHistory: PowerBreakthroughRecord[];
  lastBreakthroughAttemptWorldMonth: number;
  lastMonthlyExperienceWorldMonth: number;
  customSkillIds: string[];
  // Phase 9.8B: Personal Custom Skill Mastery, Active Slots & Research Insights
  customSkillMasteryById?: Record<string, number>;
  activeCustomSkillIds?: string[]; // Max 3 active at once to prevent stacking exploits
  researchInsightPoints?: number;
  lastSkillCreationWorldMonth?: number;
  discoveredFusionRecipeIds?: string[];
  cachedActiveCustomSkillEffects?: CustomSkillEffectsSummary;
}

export interface SeparatedPowerProfileSnapshot {
  characterId: string;
  world: WorldType;
  innatePotential: {
    score: number;
    labelThai: string;
  };
  awakenedPower: {
    awakened: boolean;
    powerId: string | null;
    nameThai: string;
    usageStatus: PowerUsageStatus;
  };
  blessing: {
    hasBlessing: boolean;
    blessingId: string | null;
    nameThai: string;
    evolved: boolean;
  };
  powerAffinity: {
    affinityLabel: string;
    compatibilityScore: number;
  };
  powerMastery: {
    score: number;
    tier: PowerMasteryTierInfo;
    powerControl: number;
  };
  learnedSkills: Array<{
    id: string;
    nameThai: string;
    level: number;
    mastery: number;
  }>;
  customSkills: string[];
  combatRating: {
    baseCombatPower: number;
    totalCombatPower: number;
    evolutionCombatBonus: number;
    customSkillCombatBonus?: number;
  };
  certifiedRank: {
    rank: RankTier;
    adventurerRank?: AdventurerRankTier;
    hunterRegistered: boolean;
    isSeparateFromRarity: true;
  };
  powerRarity: {
    rarity: LifeRarity;
    isSeparateFromCertifiedRank: true;
  };
  unlockedEvolutionIds: string[];
  activeLimitations: string[];
}

export interface PowerEvolutionEligibilityResult {
  evolutionId: string;
  eligible: boolean;
  alreadyUnlocked: boolean;
  blockedByExclusiveBranch: boolean;
  exclusiveConflictIds: string[];
  missingReasonsThai: string[];
  estimatedSuccessChancePct: number;
}

export interface PowerBreakthroughAttemptResult {
  attempted: boolean;
  outcome?: BreakthroughOutcomeCode;
  evolutionId: string;
  evolutionNameTh: string;
  messageThai: string;
  record?: PowerBreakthroughRecord;
  unlockedSkills: string[];
  certifiedRankUnchanged: true;
}

export interface EvolutionEffectsAggregate {
  combatBonus: number;
  defenseBonus: number;
  healingBonus: number;
  detectionBonus: number;
  controlBonus: number;
  manaEfficiencyPct: number;
  craftingEconomyBonusPct: number;
  researchSpeedBonusPct: number;
  teachingBonusPct: number;
  activeLimitations: string[];
}

// =====================================================
// PHASE 9.8B: CUSTOM SKILLS, SKILL FUSION & STRUCTURED BALANCING
// =====================================================

export type CustomSkillEffectType =
  | 'BURST_STRIKE'
  | 'PRECISION_PIERCE'
  | 'PROTECTIVE_BARRIER'
  | 'RESTORATION_PULSE'
  | 'SENSORY_SCAN'
  | 'AREA_CONTROL'
  | 'MANA_EFFICIENCY'
  | 'CRAFTING_ENHANCE'
  | 'RESEARCH_INSIGHT'
  | 'TACTICAL_COMMAND';

export type CustomSkillOriginType =
  | 'ORIGINAL_CREATION'
  | 'SKILL_FUSION'
  | 'TECHNIQUE_REFINEMENT';

export type CustomSkillCategory =
  | 'COMBAT'
  | 'DEFENSE'
  | 'HEALING'
  | 'SENSORY'
  | 'CONTROL'
  | 'UTILITY_CRAFT'
  | 'SCHOLARSHIP';

export type CustomSkillTier =
  | 'NOVICE_TECHNIQUE'
  | 'SIGNATURE_TECHNIQUE'
  | 'MASTERWORK_TECHNIQUE'
  | 'LEGENDARY_TECHNIQUE';

export type CustomSkillLimitationId =
  | 'lim_high_mana_cost'
  | 'lim_charge_windup'
  | 'lim_physical_strain'
  | 'lim_range_constraint'
  | 'lim_recovery_cooldown'
  | 'lim_catalyst_required'
  | 'lim_reduced_mobility';

export interface CustomSkillEffectHandlerDefinition {
  effectType: CustomSkillEffectType;
  nameTh: string;
  descriptionTh: string;
  budgetCostPerRank: number;
  maxRank: number; // 1..4 strictly bounded
  allowedCategories: CustomSkillCategory[];
  baseManaCostPerRank: number;
  effectPerRank: {
    combatBonus?: number;
    defenseBonus?: number;
    healingBonus?: number;
    detectionBonus?: number;
    controlBonus?: number;
    manaEfficiencyPct?: number;
    craftingEconomyBonusPct?: number;
    researchSpeedBonusPct?: number;
    teachingBonusPct?: number;
  };
}

export interface CustomSkillLimitationDefinition {
  id: CustomSkillLimitationId;
  nameTh: string;
  descriptionTh: string;
  budgetRebatePoints: number; // Strictly bounded rebate for taking a genuine trade-off
  extraManaCost: number;
  extraStressCost: number;
  extraCooldownMonths: number;
  reliabilityPenaltyPct: number;
}

export interface CustomSkillEffectSelection {
  effectType: CustomSkillEffectType;
  rank: number; // 1..maxRank
}

export interface CustomSkillBalanceBudget {
  baseMaxPoints: number;
  limitationRebatePoints: number;
  totalAvailablePoints: number;
  spentPoints: number;
  remainingPoints: number;
  requiresLimitation: boolean;
  complexityScore: number; // 1..100
  reliabilityPct: number; // 15..95
}

export interface CustomSkillAggregateEffects {
  combatBonus: number;
  defenseBonus: number;
  healingBonus: number;
  detectionBonus: number;
  controlBonus: number;
  manaEfficiencyPct: number;
  craftingEconomyBonusPct: number;
  researchSpeedBonusPct: number;
  teachingBonusPct: number;
}

export interface CustomSkillDefinition {
  id: string;
  nameTh: string;
  descriptionTh: string;
  world: WorldType;
  origin: CustomSkillOriginType;
  category: CustomSkillCategory;
  tier: CustomSkillTier;
  creatorCharacterId: string;
  creatorName: string;
  createdWorldMonth: number;
  createdGenerationNumber: number;
  sourcePowerId: string | null;
  sourceSkillIds: string[];
  sourceEvolutionIds: string[];
  fusionRecipeId?: string;
  effectSelections: CustomSkillEffectSelection[];
  aggregateEffects: CustomSkillAggregateEffects;
  limitationIds: CustomSkillLimitationId[];
  limitationsTh: string[];
  balanceBudget: CustomSkillBalanceBudget;
  manaCost: number;
  stressCost: number;
  cooldownMonths: number;
  usageCount: number;
  refinementLevel: number; // 0..3 capped
  isSignatureTechnique: boolean;
  worldFameScore: number;
  knownByCharacterIds: string[];
}

export interface SkillFusionRecipeDefinition {
  id: string;
  defaultNameTh: string;
  descriptionTh: string;
  world: WorldType | 'both';
  category: CustomSkillCategory;
  requiredSkillIds: string[]; // >= 2 real learned skills (or 1 skill + 1 evolution)
  minRequiredSkillLevel: number;
  requiredEvolutionIds?: string[]; // Optional evolution synergy requirement
  requiredPowerMastery: number;
  synergyEffects: CustomSkillEffectSelection[];
  mandatoryLimitations: CustomSkillLimitationId[];
  creationCurrencyCost: number;
  creationStressCost: number;
  synergyBonusNoteTh: string;
}

export interface CustomSkillCreationDraft {
  nameTh: string;
  descriptionTh?: string;
  origin: 'ORIGINAL_CREATION' | 'SKILL_FUSION';
  category: CustomSkillCategory;
  sourceSkillIds: string[];
  effectSelections: CustomSkillEffectSelection[];
  limitationIds: CustomSkillLimitationId[];
  fusionRecipeId?: string;
}

export interface CustomSkillValidationResult {
  valid: boolean;
  sanitizedNameTh: string;
  errorsThai: string[];
  balanceBudget: CustomSkillBalanceBudget;
  estimatedSuccessChancePct: number;
  currencyCost: number;
  stressCost: number;
  previewTier: CustomSkillTier;
  previewAggregateEffects: CustomSkillAggregateEffects;
}

export type CustomSkillCreationOutcome =
  | 'SUCCESS'
  | 'PARTIAL_INSIGHT'
  | 'FAILED'
  | 'BACKLASH';

export interface CustomSkillCreationAttemptResult {
  attempted: boolean;
  outcome?: CustomSkillCreationOutcome;
  customSkill?: CustomSkillDefinition;
  messageThai: string;
  insightBonusGained: number;
  certifiedRankUnchanged: true;
}

export interface CustomSkillEffectsSummary extends CustomSkillAggregateEffects {
  activeSkillCount: number;
  activeLimitations: string[];
}

export interface SkillFusionEligibilityView {
  recipe: SkillFusionRecipeDefinition;
  eligible: boolean;
  alreadyCreatedByCharacter: boolean;
  missingReasonsThai: string[];
}

export interface Phase98BCustomSkillOverview {
  ownedCustomSkills: CustomSkillDefinition[];
  activeCustomSkillIds: string[];
  maxActiveSlots: number;
  researchInsightPoints: number;
  availableFusions: SkillFusionEligibilityView[];
  activeEffectsSummary: CustomSkillEffectsSummary;
  worldNotableTechniquesCount: number;
}

// =====================================================
// PHASE 9.8C: NPC POWER EVOLUTION, NPC CUSTOM SKILLS & TEACHING SYSTEM
// =====================================================

export type TechniqueTransferMethod =
  | 'DIRECT_MENTORING'
  | 'RECIPROCAL_EXCHANGE'
  | 'NPC_AUTONOMOUS_MENTOR'
  | 'TECHNIQUE_MANUAL'
  | 'SCHOOL_TRAINING';

export type TechniqueTeachingOutcome =
  | 'SUCCESS'
  | 'PARTIAL_PROGRESS'
  | 'DECLINED'
  | 'FAILED';

export interface TechniqueTeachingRecord {
  id: string;
  worldMonth: number;
  teacherId: string;
  teacherName: string;
  studentId: string;
  studentName: string;
  customSkillId: string;
  customSkillNameTh: string;
  method: TechniqueTransferMethod;
  outcome: TechniqueTeachingOutcome;
  summaryThai: string;
}

export interface NpcPowerEvolutionSummary {
  npcId: string;
  npcName: string;
  role: NPCRelationshipRole;
  alive: boolean;
  ageYears: number;
  powerId: string | null;
  powerMastery: number;
  powerControl: number;
  unlockedEvolutionIds: string[];
  customSkillIds: string[];
  customSkills: CustomSkillDefinition[];
  trust: number;
  affection: number;
}

export interface TeachingEligibilityResult {
  eligible: boolean;
  willing: boolean;
  alreadyKnown: boolean;
  missingReasonsThai: string[];
  estimatedSuccessChancePct: number;
  compatibilityScore: number;
  currencyFee: number;
}

export interface TeachingActionResult {
  attempted: boolean;
  outcome: TechniqueTeachingOutcome;
  messageThai: string;
  record?: TechniqueTeachingRecord;
  learnedCustomSkillId?: string;
  certifiedRankUnchanged: true;
}

export interface Phase98CWorldPowerOverview {
  notableEvolvedNpcs: NpcPowerEvolutionSummary[];
  npcCreatedTechniques: CustomSkillDefinition[];
  recentTeachingHistory: TechniqueTeachingRecord[];
}

// =====================================================
// PHASE 9.8D: TECHNIQUE MANUALS, SCHOOLS & MULTI-GENERATION LEGACY
// =====================================================

export type TechniqueManualStorageScope =
  | 'FAMILY_ARCHIVE'
  | 'SCHOOL_LIBRARY'
  | 'WORLD_PUBLIC';

export type TechniqueManualQualityTier =
  | 'STANDARD'
  | 'MASTERWORK'
  | 'GRANDMASTER';

export type TechniqueLineageStatus =
  | 'ACTIVE_LINEAGE'
  | 'PRESERVED_IN_TEXT'
  | 'ENDANGERED'
  | 'LOST_ART'
  | 'REVIVED_LEGACY';

export interface TechniqueManualRecord {
  id: string;
  titleTh: string;
  customSkillId: string;
  customSkillNameTh: string;
  world: WorldType;
  authorCharacterId: string;
  authorName: string;
  authorGenerationNumber: number;
  createdWorldMonth: number;
  qualityTier: TechniqueManualQualityTier;
  qualityLabelTh: string;
  storageScope: TechniqueManualStorageScope;
  ownerDynastyId?: string;
  schoolId?: string;
  minAgeYears: number;
  requiresAwakened: boolean;
  progressPerStudyPct: number; // 25..50 deterministic per monthly session
  studiedByCharacterIds: string[];
  graduatedCharacterIds: string[]; // Characters who actually mastered the technique via this manual
  conditionPct: number; // 0..100 physical/archival condition
  summaryThai: string;
}

export type PowerSchoolType =
  | 'MAGIC_SCHOOL'
  | 'MARTIAL_SECT'
  | 'RUNE_ACADEMY'
  | 'HEALING_ORDER'
  | 'COMBAT_DOJO'
  | 'ETHER_INSTITUTE'
  | 'TACTICAL_ACADEMY'
  | 'SUPPORT_GUILD_SCHOOL';

export type PowerSchoolStatus = 'ACTIVE' | 'THRIVING' | 'DECLINING' | 'DORMANT' | 'DISSOLVED';

export interface PowerSchoolHistoryEntry {
  worldMonth: number;
  generationNumber: number;
  summaryThai: string;
}

export interface PowerSchoolRecord {
  id: string;
  nameTh: string;
  mottoTh: string;
  world: WorldType;
  schoolType: PowerSchoolType;
  schoolTypeLabelTh: string;
  status: PowerSchoolStatus;
  founderCharacterId: string;
  founderName: string;
  foundedWorldMonth: number;
  foundedGenerationNumber: number;
  founderDynastyId?: string;
  headmasterCharacterId: string | null;
  headmasterName: string;
  headmasterGenerationNumber: number;
  linkedOrganizationId?: string;
  signatureSkillId: string;
  curriculumSkillIds: string[]; // Max 6
  libraryManualIds: string[]; // Linked TechniqueManualRecord IDs
  discipleIds: string[]; // Living or enrolled members (characterId or npcId)
  alumniIds: string[]; // Historical graduates
  reputation: number; // 0..100
  cohesion: number; // 0..100
  treasury: number;
  totalTechniquesTaught: number;
  generationsSurvived: number;
  lastActiveWorldMonth: number;
  history: PowerSchoolHistoryEntry[]; // Capped at 12
}

export interface TechniqueLineageReport {
  customSkillId: string;
  customSkillNameTh: string;
  creatorName: string;
  createdGenerationNumber: number;
  livingPractitionersCount: number;
  manualCount: number;
  schoolCount: number;
  status: TechniqueLineageStatus;
  statusLabelTh: string;
}

export interface TechniqueManualActionResult {
  success: boolean;
  messageThai: string;
  manual?: TechniqueManualRecord;
  studyProgressPct?: number;
  learnedCustomSkillId?: string;
  revivedLostArt?: boolean;
  certifiedRankUnchanged: true;
}

export interface PowerSchoolActionResult {
  success: boolean;
  messageThai: string;
  school?: PowerSchoolRecord;
  certifiedRankUnchanged: true;
}

export interface Phase98DLegacyOverview {
  accessibleManuals: TechniqueManualRecord[];
  familyManuals: TechniqueManualRecord[];
  worldSchools: PowerSchoolRecord[];
  playerHeadmasterSchools: PowerSchoolRecord[];
  playerEnrolledSchools: PowerSchoolRecord[];
  inheritableHeadmasterSchools: PowerSchoolRecord[];
  studyProgressByManualId: Record<string, number>;
  techniqueLineages: TechniqueLineageReport[];
}

// =====================================================
// PHASE 9.9: ULTIMATE PROCEDURAL NARRATIVE & LIVING WORLD
// =====================================================

export type ProceduralActorRole =
  | 'PARENT'
  | 'GUARDIAN'
  | 'SIBLING'
  | 'CHILD'
  | 'DESCENDANT'
  | 'CHILDHOOD_FRIEND'
  | 'FRIEND'
  | 'MENTOR'
  | 'STUDENT'
  | 'COLLEAGUE'
  | 'RIVAL'
  | 'PARTNER'
  | 'GUILD_MEMBER'
  | 'MANAGER'
  | 'CUSTOMER'
  | 'RESEARCHER'
  | 'POLITICAL_LEADER';

export type NarrativeIntensityLevel = 0 | 1 | 2 | 3 | 4 | 5;

export type NarrativePriorityTier = 'P0' | 'P1' | 'P2' | 'P3' | 'P4' | 'P5' | 'P6' | 'P7';

export type NarrativeScopeType =
  | 'CHARACTER_SCOPE'
  | 'HOUSEHOLD_SCOPE'
  | 'DYNASTY_SCOPE'
  | 'ORGANIZATION_SCOPE'
  | 'WORLD_SCOPE';

export type StoryArcStageCode =
  | 'ASPIRATION'
  | 'OPPORTUNITY'
  | 'COMMITMENT'
  | 'PROGRESS'
  | 'OBSTACLE'
  | 'TURNING_POINT'
  | 'RESOLUTION'
  | 'AFTERMATH';

export type PersonalStoryThemeCode =
  | 'SELF_DISCOVERY'
  | 'TALENT_MASTERY'
  | 'COMMONER_TO_EXPERT'
  | 'RESEARCHER_DREAM'
  | 'FAMILY_BUILDER'
  | 'ENTERPRISE_FOUNDER'
  | 'SCHOOL_FOUNDER'
  | 'ADVENTURER_JOURNEY'
  | 'RIVALRY_AND_BOND'
  | 'RECOVERY_FROM_FAILURE'
  | 'KNOWLEDGE_TORCHBEARER'
  | 'GENERATIONAL_LEGACY';

export type CausalLinkClassification =
  | 'DIRECT_CAUSE'
  | 'CONTRIBUTING_FACTOR'
  | 'INDIRECT_INFLUENCE'
  | 'CORRELATION_ONLY';

export type LifeLogStreamCategory =
  | 'ROUTINE'
  | 'PERSONAL'
  | 'SOCIAL'
  | 'CAREER'
  | 'POWER'
  | 'ECONOMY'
  | 'WORLD_NEWS'
  | 'MAJOR_LIFE_EVENT';

export interface NarrativeContextSnapshot {
  worldId: string;
  worldType: WorldType;
  worldMonth: number;
  worldEra: string;

  activeCharacterId: string;
  lifeId: string;
  dynastyId: string;
  characterAgeMonths: number;
  characterAgeYears: number;
  lifeStage: string;

  personality: string[];
  traits: string[];
  attributes: CharacterStats;
  talentScore: number;

  locationId: string;
  householdId: string;
  healthStatus: 'HEALTHY' | 'INJURED' | 'CRITICAL' | 'STRESSED';

  currentCareerId: string;
  currentCareerName: string;
  currentEducationStatus: string;
  organizationRoles: string[];

  awakeningStatus: 'UNAWAKENED' | 'AWAKENED' | 'SEALED' | 'DORMANT';
  currentPowerId: string | null;
  currentPowerName: string;
  blessingId: string | null;
  certifiedRank: RankTier;
  learnedSkillIds: string[];
  customSkillIds: string[];
  activeCustomSkillIds: string[];

  currentFocus: MonthlyFocusType;
  activeGoals: string[];
  activeCommitments: string[];

  personalResources: {
    money: number;
    bankSavings: number;
    businessCount: number;
    schoolCount: number;
  };
  relevantNpcIds: string[];
  activeRelationshipsCount: number;

  relevantOrganizations: string[];
  regionalEconomyScore: number;
  relevantWorldEvents: string[];

  recentDecisions: string[];
  historicalMemoriesCount: number;
  knownFacts: string[];

  activeStoryThreadIds: string[];
  pendingConsequencesCount: number;
  recentEventHistory: string[];

  // Strict separation of World Truth vs Character Knowledge (Section 4)
  worldTruthFlags: string[];
  characterKnowledgeFlags: string[];
}

export interface ProceduralChoiceBlueprint {
  id: string;
  actionType: ContextualActionType;
  intent: string;
  labelTemplateTh: string;
  badgeTh: string;
  shortTermPreviewTh: string;
  longTermPreviewTh: string;
  minAgeYears?: number;
  maxAgeYears?: number;
  requiresAwakened?: boolean;
  requiresNonAwakened?: boolean;
  requiredWorld?: WorldType | 'both';
  requiredPostFirstGate?: boolean;
  requiredActorRole?: ProceduralActorRole;
  minMoney?: number;
  minStats?: Partial<CharacterStats>;
  requiredSkillCategory?: string;
  requiresCustomSkillCategory?: CustomSkillCategory;
  requiresBusinessOwner?: boolean;
  requiresOrganizationRole?: boolean;
  requiresSchoolAccess?: boolean;
  difficulty: number;
  primaryStat: keyof CharacterStats;
  secondaryStat?: keyof CharacterStats;
  effectHandlerId: string;
  statDeltasSuccess: Partial<CharacterStats>;
  statDeltasFailure?: Partial<CharacterStats>;
  relationshipDeltaSuccess?: { affection: number; trust: number };
  relationshipDeltaFailure?: { affection: number; trust: number };
  setFlagsSuccess?: string[];
  setFlagsFailure?: string[];
  followUpRuleId?: string;
  semanticKey: string;
  successNarrativeTemplateTh: string;
  failureNarrativeTemplateTh: string;
}

export interface ProceduralFollowUpRule {
  id: string;
  nameTh: string;
  sourceArchetypeOrBlueprintId: string;
  scope: NarrativeScopeType;
  delayMonthsMin: number;
  delayMonthsMax: number;
  requiresLivingActorRole?: ProceduralActorRole;
  targetArchetypeId?: string;
  arcStageAdvance?: StoryArcStageCode;
  effectSummaryTh: string;
  fallbackSummaryTh: string;
  setFlagOnResolve: string;
  causalClassification: CausalLinkClassification;
  statDeltasOnResolve?: Partial<CharacterStats>;
}

export interface ProceduralEventArchetype {
  id: string;
  world: WorldType | 'both';
  category: EventCategory;
  subDomain:
    | 'CHILDHOOD_FAMILY'
    | 'EDUCATION_GROWTH'
    | 'FRIENDSHIP_RELATIONS'
    | 'CAREER_OPPORTUNITY'
    | 'BUSINESS_FINANCE'
    | 'RECOVERY_RESILIENCE'
    | 'RETIREMENT_LEGACY'
    | 'ISEKAI_MAGIC_BLESSING'
    | 'ISEKAI_ADVENTURE_EXPLORE'
    | 'ISEKAI_MAGIC_SCHOOL'
    | 'ISEKAI_TRADE_INDUSTRY'
    | 'ISEKAI_KINGDOM_POLITICS'
    | 'ISEKAI_DYNASTY_HERITAGE'
    | 'HUNTER_PRE_GATE'
    | 'HUNTER_AWAKENING_POWER'
    | 'HUNTER_MISSION_TEAM'
    | 'HUNTER_GUILD_ORG'
    | 'HUNTER_RESEARCH_INDUSTRY'
    | 'HUNTER_CIVILIAN_FAMILY';
  titleTemplateTh: string;
  narrativePurposeTh: string;
  situationTemplateTh: string;
  motivationTemplateTh: string;
  conflictOrOpportunityTemplateTh: string;
  stakesTemplateTh: string;
  minAgeYears: number;
  maxAgeYears: number;
  requiresAwakened?: boolean;
  requiresNonAwakened?: boolean;
  requiresPreFirstGate?: boolean;
  requiresPostFirstGate?: boolean;
  requiredActorRole?: ProceduralActorRole;
  allowFirstMeetingNpcCreation?: boolean;
  requiredCareerCategories?: string[];
  requiredFocuses?: MonthlyFocusType[];
  minMoney?: number;
  requiresBusinessOrOrg?: boolean;
  requiresCustomSkillOrSchool?: boolean;
  choiceBlueprintIds: string[];
  followUpRuleIds: string[];
  semanticSignature: string;
  noveltyTags: string[];
  priorityTier: NarrativePriorityTier;
  intensity: NarrativeIntensityLevel;
  cooldownScope: 'CHARACTER' | 'DYNASTY' | 'WORLD';
  cooldownMonths: number;
  uniquenessScope: 'REPEATING_CONTEXTUAL' | 'ONCE_PER_CHARACTER' | 'ONCE_PER_WORLD';
}

export interface AdaptiveStoryArcStageSpec {
  stage: StoryArcStageCode;
  titleTh: string;
  objectiveTh: string;
  minAgeYears: number;
  requiredStatOrConditionNoteTh: string;
  linkedArchetypeIds: string[];
  branchPathsTh: string[];
}

export interface AdaptiveStoryArcArchetype {
  id: string;
  world: WorldType | 'both';
  titleTh: string;
  themeCode: PersonalStoryThemeCode;
  scope: NarrativeScopeType;
  summaryTh: string;
  minStartAgeYears: number;
  maxStartAgeYears: number;
  requiresAwakened?: boolean;
  requiresNonAwakened?: boolean;
  requiresPostFirstGate?: boolean;
  primaryActorRole?: ProceduralActorRole;
  stages: AdaptiveStoryArcStageSpec[]; // >= 5 stages
  distinctBranchPathsTh: string[]; // >= 3 distinct paths
  endingOutcomes: Array<{
    endingId: string;
    outcomeType: 'TRIUMPH' | 'BITTERSWEET_COMPROMISE' | 'HONORABLE_FAILURE' | 'PASSED_TO_SUCCESSOR';
    titleTh: string;
    summaryTh: string;
    rewardFlags: string[];
  }>; // >= 2 endings
}

export interface NarrativeStoryThread {
  threadId: string;
  arcArchetypeId: string;
  titleTh: string;
  themeCode: PersonalStoryThemeCode;
  scope: NarrativeScopeType;
  ownerCharacterId: string;
  relatedActorIds: string[];
  primaryActorId?: string;
  primaryActorName?: string;
  originEventId: string;
  currentStage: StoryArcStageCode;
  stageIndex: number;
  chosenBranchPathTh: string;
  dependencies: string[];
  nextEligibleMonth: number;
  activeCommitments: string[];
  lastProgressMonth: number;
  startedWorldMonth: number;
  expiryWorldMonth: number;
  status: 'ACTIVE' | 'PAUSED' | 'COMPLETED_SUCCESS' | 'COMPLETED_PARTIAL' | 'FAILED' | 'ABANDONED' | 'INHERITED';
  endingTitleTh?: string;
  endingSummaryTh?: string;
  historyNotesTh: string[];
}

export interface PersonalMainStoryState {
  characterId: string;
  currentTheme: PersonalStoryThemeCode;
  currentThemeTitleTh: string;
  currentAmbitionTh: string;
  activeArcThreadId: string | null;
  themeHistory: Array<{
    worldMonth: number;
    ageYears: number;
    theme: PersonalStoryThemeCode;
    titleTh: string;
    reasonTh: string;
  }>;
  definingMomentsTh: string[];
}

export interface NarrativeMemoryRecord {
  memoryId: string;
  sourceEventId: string;
  resolutionId: string;
  worldMonth: number;
  characterAgeYears: number;
  characterIds: string[];
  primaryNpcId?: string;
  primaryNpcName?: string;
  location: string;
  eventTitleTh: string;
  decisionTh: string;
  actualOutcomeTh: string;
  relationshipChangesTh: string[];
  resourceChangesTh: string[];
  importance: 'MINOR' | 'SIGNIFICANT' | 'LIFE_DEFINING' | 'HISTORICAL';
  knownFacts: string[];
  storyReferences: string[];
  historicalReferences: string[];
}

export interface CausalAttributionRecord {
  causalId: string;
  originEventId: string;
  originDecisionTh: string;
  resolutionId: string;
  originWorldMonth: number;
  resolvedWorldMonth?: number;
  actorId: string;
  actorName: string;
  classification: CausalLinkClassification;
  playerEarnedDirectCredit: boolean;
  summaryTh: string;
  worldOrNpcImpactTh: string;
}

export interface LifeChapterRecord {
  chapterId: string;
  characterId: string;
  chapterNumber: number;
  startWorldMonth: number;
  endWorldMonth: number | null;
  startAgeYears: number;
  endAgeYears: number | null;
  title: string;
  themeSummaryTh: string;
  originEventIds: string[];
  majorAchievements: string[];
  majorDecisions: string[];
  relatedStoryThreads: string[];
}

export interface NarrativeCooldownLedger {
  byDefinitionId: Record<string, number>;
  byArchetypeId: Record<string, number>;
  byActorId: Record<string, number>;
  byChoiceSemanticKey: Record<string, number>;
  byOutcomePatternKey: Record<string, number>;
  occurrenceCountByArchetypeId: Record<string, number>;
  lastLifeStageByArchetypeId: Record<string, string>;
}

export interface Phase99NarrativeState {
  version: number;
  ownerCharacterId: string;
  personalMainStory: PersonalMainStoryState;
  storyThreads: NarrativeStoryThread[];
  narrativeMemories: NarrativeMemoryRecord[];
  causalRecords: CausalAttributionRecord[];
  lifeChapters: LifeChapterRecord[];
  cooldownLedger: NarrativeCooldownLedger;
  recentIntensityHistory: NarrativeIntensityLevel[];
  lastMajorEventWorldMonth: number;
  collisionEventsTriggered: string[];
  totalProceduralEventsInstantiated: number;
  totalCustomSkillChoicesResolved: number;
  resolvedTransactionIds: string[];
}

// =====================================================
// PHASE 10: NEXT GENERATION LIFE SIMULATION ENGINE
// =====================================================

export type GameDifficultyMode = 'RELAXED' | 'NORMAL' | 'CHALLENGING';

export interface DifficultyBalanceProfile {
  mode: GameDifficultyMode;
  nameTh: string;
  descriptionTh: string;
  startingResourceMultiplier: number;
  incomeMultiplier: number;
  livingExpenseMultiplier: number;
  recoverySpeedMultiplier: number;
  trainingEfficiencyMultiplier: number;
  economicOpportunityBonusPct: number;
  riskPressureModifier: number; // e.g. -6 for RELAXED, 0 for NORMAL, +7 for CHALLENGING
  npcCompetitionIntensityMultiplier: number;
  stressGainMultiplier: number;
  injurySeverityMultiplier?: number;
  deathRiskMultiplier?: number;
  economicPressureMultiplier?: number;
  crisisFrequencyMultiplier?: number;
  relationshipGrowthMultiplier?: number;
}

export type MonthlyTickPipelineStage =
  | 'VALIDATE_SESSION_AND_LOCK'
  | 'INCREMENT_WORLD_MONTH'
  | 'UPDATE_CHARACTER_AGE'
  | 'PROCESS_HEALTH_AND_INJURY'
  | 'EXECUTE_MONTHLY_FOCUS'
  | 'PROCESS_EDUCATION_CAREER_INCOME'
  | 'PROCESS_HOUSEHOLD_AND_LIVING_COSTS'
  | 'PROCESS_BUSINESS_ORG_ECONOMY'
  | 'SIMULATE_NPC_AND_RELATIONSHIPS'
  | 'SIMULATE_WORLD_POLITICS_AND_GATES'
  | 'EVALUATE_SCHEDULED_CONSEQUENCES'
  | 'EVALUATE_RECOVERY_CHAINS'
  | 'SELECT_OR_RESUME_MONTHLY_EVENT'
  | 'APPEND_LIFE_LOG_AND_SYNC_CANONICAL'
  | 'COMPACT_AND_COMMIT_TICK';

export interface TickContinuationCheckpoint {
  tickId: string;
  worldMonth: number;
  activeCharacterId: string;
  completedStages: MonthlyTickPipelineStage[];
  pendingEventId: string | null;
  remainingStages: MonthlyTickPipelineStage[];
  rngState: number;
  wasAutoRunningAtInterrupt: boolean;
  createdAtTimestamp: number;
}

export type RecoveryChainCategory =
  | 'ACADEMIC_FAILURE'
  | 'LICENSE_EXAM_FAILURE'
  | 'CAREER_LOSS_UNEMPLOYMENT'
  | 'BUSINESS_INSOLVENCY'
  | 'MISSION_DEFEAT'
  | 'SEVERE_INJURY_REHAB'
  | 'RELATIONSHIP_FRACTURE'
  | 'RESEARCH_SETBACK'
  | 'LEADERSHIP_REJECTION'
  | 'DEBT_BANKRUPTCY_RECOVERY'
  | 'POWER_CONTROL_BACKLASH'
  | 'GENERATIONAL_SETBACK_COMEBACK';

export interface RecoveryStoryChainStep {
  stepNumber: 1 | 2 | 3;
  titleTh: string;
  descriptionTh: string;
  eventId: string;
  actionChoiceLabelsTh: string[];
  statRecoveryBonus: Partial<CharacterStats>;
  clearsFailureFlag?: string;
  grantsRecoveryFlag: string;
}

export interface RecoveryStoryChainDefinition {
  chainId: string;
  category: RecoveryChainCategory;
  world: WorldType | 'both';
  titleTh: string;
  triggerDescriptionTh: string;
  minAgeYears: number;
  maxAgeYears: number;
  steps: RecoveryStoryChainStep[];
}

export interface ActiveRecoveryChainState {
  chainId: string;
  category: RecoveryChainCategory;
  titleTh: string;
  currentStep: 1 | 2 | 3;
  startedWorldMonth: number;
  lastAdvancedWorldMonth: number;
  nextEligibleWorldMonth: number;
  status: 'ACTIVE' | 'COMPLETED' | 'SUPERSEDED';
  triggerReasonTh: string;
  resolvedSteps: number[];
}

export interface QuarantinedEventRecord {
  eventId: string;
  title: string;
  reasons: string[];
  detectedAtWorldMonth: number;
}

export interface Phase10ContentValidationReport {
  totalStaticEventsChecked: number;
  totalProceduralArchetypesChecked: number;
  validStaticEventsCount: number;
  validProceduralArchetypesCount: number;
  quarantinedEvents: QuarantinedEventRecord[];
  duplicateIdsFound: string[];
  cjkCharactersFound: number;
  unresolvedPlaceholdersFound: number;
  invalidOutcomeHandlersFound: number;
  allPassed: boolean;
}

export interface ContentCoverageCell {
  world: WorldType;
  lifeStage: LifeStageType;
  powerState: 'AWAKENED' | 'UNAWAKENED';
  careerDomain: 'COMBAT_ADVENTURE' | 'SCHOLAR_RESEARCH' | 'COMMERCE_CRAFT' | 'CIVILIAN_FAMILY' | 'GOVERNANCE_ORG';
  staticEventCount: number;
  proceduralArchetypeCount: number;
  recoveryChainCount: number;
  totalEligibleContentCount: number;
  status: 'WELL_COVERED' | 'COVERED';
}

export interface ContentCoverageMatrixReport {
  totalCells: number;
  wellCoveredCells: number;
  coveredCells: number;
  zeroCountCells: number;
  cells: ContentCoverageCell[];
}

export interface TutorialGuideStep {
  stepNumber: number;
  stepId: string;
  titleTh: string;
  subtitleTh: string;
  explanationTh: string;
  uiZoneBadgeTh: string;
  actionableTipTh: string;
}

export interface TutorialProgressState {
  completed: boolean;
  skipped: boolean;
  currentStepIndex: number;
  totalSteps: number;
  lastOpenedAtIso?: string;
}

export interface Phase10DiagnosticsReport {
  worldMonth: number;
  characterAgeYears: number;
  characterDisplayMonth: number; // 1..12
  characterAgeMonths: number;
  birthWorldMonth: number;
  activeCharacterId: string;
  lifeId: string;
  dynastyId: string;
  difficultyMode: GameDifficultyMode;
  autoPlayStatus: AutoPlayStatus;
  npcCount: number;
  livingNpcCount: number;
  eventCandidateCount: number;
  quarantinedEventCount: number;
  rejectedEventReasons: Record<string, number>;
  actorBindingResults: Array<{ role: string; boundNpcId: string | null; boundNpcName: string | null }>;
  activeStoryThreadsCount: number;
  activeRecoveryChainsCount: number;
  scheduledConsequencesCount: number;
  transactionRecordsCount: number;
  rngState: number;
  saveRevision: number;
  lastTickDurationMs: number;
  averageTickDurationMs: number;
  estimatedSaveSizeBytes: number;
  canonicalSyncHealthy: boolean;
  canonicalDiscrepancies: string[];
}

export interface Phase10EngineState {
  version: number;
  difficultyMode: GameDifficultyMode;
  autoPlayStatus: AutoPlayStatus;
  tickCheckpoint: TickContinuationCheckpoint | null;
  activeRecoveryChains: ActiveRecoveryChainState[];
  completedRecoveryChainIds: string[];
  quarantinedEventIds: string[];
  tutorialProgress: TutorialProgressState;
  lastTickDurationMs: number;
  recentTickDurationsMs: number[];
  canonicalSyncChecksCount: number;
  canonicalRepairsAppliedCount: number;
  atomicTransactionIds: string[];
}

// =====================================================
// PHASE 10.1.1: CULTURAL NAMING SYSTEM & AGE 12 BLESSING/AWAKENING MILESTONE
// =====================================================

export type HunterNamingCultureId =
  | 'THAI'
  | 'JAPANESE'
  | 'KOREAN'
  | 'CHINESE'
  | 'ENGLISH'
  | 'FRENCH'
  | 'GERMAN'
  | 'RUSSIAN'
  | 'SPANISH'
  | 'ITALIAN';

export type IsekaiNamingCultureId =
  | 'ISEKAI_HUMAN_KINGDOM'
  | 'ISEKAI_ELVEN'
  | 'ISEKAI_DWARVEN'
  | 'ISEKAI_BEASTKIN'
  | 'ISEKAI_DEMON_REALM'
  | 'ISEKAI_DRAGONKIN'
  | 'ISEKAI_MERCHANT_FREEPORT'
  | 'ISEKAI_ARCANE_TOWER';

export type NamingCultureId = HunterNamingCultureId | IsekaiNamingCultureId;

export type CulturalNameOrderType =
  | 'GIVEN_NAME_FIRST'
  | 'FAMILY_NAME_FIRST'
  | 'SINGLE_NAME'
  | 'CLAN_BASED';

export type SurnameInheritanceRuleType =
  | 'FATHER_SURNAME'
  | 'MOTHER_SURNAME'
  | 'COMPOUND_SURNAME'
  | 'CLAN_NAME'
  | 'SINGLE_NAME'
  | 'ADOPTIVE_SURNAME';

export type MarriageNamingRuleType =
  | 'KEEP_ORIGINAL'
  | 'TAKE_SPOUSE_SURNAME'
  | 'HYPHENATED_COMPOUND';

export type AdoptionNamingRuleType =
  | 'TAKE_ADOPTIVE_SURNAME'
  | 'KEEP_BIRTH_SURNAME'
  | 'COMPOUND_BIRTH_AND_ADOPTIVE';

export interface NamingCultureProfile {
  id: NamingCultureId;
  nameTh: string;
  nationalityLabelTh: string;
  worldTypes: WorldType[];
  compatibleRegionIds: string[];
  compatibleCultureIds: string[];
  compatibleRaces: string[];
  masculineGivenNames: string[];
  feminineGivenNames: string[];
  neutralGivenNames: string[];
  familyNames: string[];
  clanNames: string[];
  nameOrder: CulturalNameOrderType;
  surnameInheritanceRule: SurnameInheritanceRuleType;
  marriageNamingRule: MarriageNamingRuleType;
  adoptionNamingRule: AdoptionNamingRuleType;
  allowSingleName: boolean;
  allowMultipleFamilyNames: boolean;
  allowedMixedCultureRules: {
    allowMixedParentGivenAndSurname: boolean;
    allowAdoptedSurnameChange: boolean;
    allowMarriageSurnameChange: boolean;
  };
  transliterationRules: string;
}

export type BlessingCeremonyStatus =
  | 'NOT_ELIGIBLE'
  | 'CEREMONY_PENDING'
  | 'CEREMONY_IN_PROGRESS'
  | 'BLESSING_RESOLVED'
  | 'RESOLVED';

export type BlessingResolvedOutcome = 'BLESSING_GRANTED' | 'NO_BLESSING';

export type HunterAwakeningMilestoneOutcome =
  | 'AWAKENED'
  | 'UNAWAKENED'
  | 'AWAKENING_PENDING';

export type TalentDiscoveryDomainType =
  | 'เวทมนตร์'
  | 'กระบี่'
  | 'ธนู'
  | 'การรักษา'
  | 'การเรียนรู้'
  | 'การวิจัย'
  | 'การค้า'
  | 'การสร้างอุปกรณ์'
  | 'การเกษตร'
  | 'การบริหาร'
  | 'การตรวจจับ'
  | 'การป้องกัน'
  | 'COMBAT_TALENT'
  | 'MAGIC_TALENT'
  | 'ELEMENTAL_TALENT'
  | 'SUPPORT_HEALING_TALENT'
  | 'CRAFTING_ALCHEMY_TALENT'
  | 'SCHOLAR_RESEARCH_TALENT'
  | 'COMMAND_LEADERSHIP_TALENT'
  | 'COMMERCE_TRADE_TALENT'
  | 'STEALTH_RECON_TALENT'
  | 'BEAST_TAMING_TALENT'
  | 'SPIRIT_AFFINITY_TALENT'
  | 'ADAPTIVE_SURVIVAL_TALENT';

export type TalentDiscoveryGradeType =
  | 'BASIC_APTITUDE'
  | 'CLEAR_TALENT'
  | 'HIGH_TALENT'
  | 'RARE_TALENT'
  | 'LEGENDARY_BLESSING'
  | 'COMMON'
  | 'UNCOMMON'
  | 'RARE'
  | 'EPIC'
  | 'MYTHIC';

export interface BlessingMilestoneRecord {
  blessingMilestoneId?: string;
  characterId?: string;
  worldType?: WorldType;
  status?: BlessingCeremonyStatus;
  eligibleWorldMonth?: number;
  ceremonyWorldMonth?: number;
  ceremonyAgeMonths?: number;
  resolvedAtWorldMonth?: number;
  resolvedAtAgeMonths?: number;
  resolvedAtMonth?: number;
  choiceMade?: string;
  blessingId?: string;
  blessingDefinitionId?: string;
  awakeningAbilityId?: string;
  powerDefinitionId?: string;
  starterSkillIds?: string[];
  talentDomain?: TalentDiscoveryDomainType;
  talentDomainLabelThai?: string;
  talentGrade?: TalentDiscoveryGradeType;
  talentGradeLabelThai?: string;
  resolutionId?: string;
  isekaiOutcome?: BlessingResolvedOutcome;
  hunterOutcome?: HunterAwakeningMilestoneOutcome;
  resolvedStatus?: BlessingResolvedOutcome | HunterAwakeningMilestoneOutcome;
  anticipationLoggedAtAgeMonths?: number;
  anticipationLoggedAtWorldMonth?: number;
}

// =====================================================
// PHASE 10.2: CONTENT BALANCE & REPLAYABILITY ARCHITECTURE
// =====================================================

export interface AttributeBreakdownRecord {
  base: number;
  developed: number;
  temporary: number;
  equipment: number;
  power: number;
  effective: number;
}

export type CharacterAttributeBreakdown = Record<CoreTrainableStat, AttributeBreakdownRecord>;

export interface BalanceGameplayRules {
  age12MilestoneMonths: number;
  age15AdultTransitionMonths: number;
  firstGateWorldMonth: number;
  infantAutoResolveMaxMonths: number;
  earlyChildhoodMaxMonths: number;
  schoolAgeMaxMonths: number;
  minCareerSwitchMonths: number;
  maxActiveCustomSkills: number;
  merchantSpreadMinRatio: number;
}

export interface BalanceStatGrowthConfig {
  baseGainPerAction: number;
  diminishingFactorDenominator: number;
  minDiminishingFactor: number;
  ageNaturalCaps: Array<{ maxAgeYears: number; unawakenedCap: number; awakenedCap: number }>;
  peakTrainingAgeMin: number;
  peakTrainingAgeMax: number;
  peakAgeBonus: number;
  middleAgeEfficiency: number;
  elderAgeEfficiency: number;
}

export interface BalanceTrainingEfficiencyConfig {
  physicalFocusPrimaryGain: number;
  physicalFocusSecondaryGain: number;
  studyFocusPrimaryGain: number;
  studyFocusSecondaryGain: number;
  powerFocusPrimaryGain: number;
  powerFocusSecondaryGain: number;
  workFocusPrimaryGain: number;
  socialFocusMoodGain: number;
  adventureFocusCombatExpGain: number;
  restFocusStressRelief: number;
  restFocusHpRecovery: number;
  highStressThreshold: number;
  highStressEfficiencyMultiplier: number;
}

export interface BalanceMasteryProgressionConfig {
  minMastery: number;
  maxMastery: number;
  baseMonthlyTrainingExp: number;
  powerFocusSkillExp: number;
  combatOrAdventureSkillExp: number;
  diminishingThresholds: Array<{ minMastery: number; multiplier: number }>;
}

export interface BalanceTalentModifiersConfig {
  gradeWeights: Record<'COMMON' | 'UNCOMMON' | 'RARE' | 'EPIC' | 'MYTHIC', number>;
  gradeGrowthMultiplier: Record<'COMMON' | 'UNCOMMON' | 'RARE' | 'EPIC' | 'MYTHIC', number>;
  gradePotentialBonus: Record<'COMMON' | 'UNCOMMON' | 'RARE' | 'EPIC' | 'MYTHIC', number>;
}

export interface BalanceRarityDistributionConfig {
  commonWeight: number;
  uncommonWeight: number;
  rareWeight: number;
  epicWeight: number;
  legendaryWeight: number;
}

export interface BalanceAwakeningRulesConfig {
  hunterBaseAwakeningProbPct: number;
  hunterMinAwakeningProbPct: number;
  hunterMaxAwakeningProbPct: number;
  secondAwakeningMinRankIndex: number;
  secondAwakeningMinMasteryLevel: number;
  secondAwakeningMinCombatExp: number;
  secondAwakeningMonthlyChance: number;
  secondAwakeningPotentialBonus: number;
  lateAwakeningCrisisChance: number;
}

export interface BalanceBlessingRulesConfig {
  isekaiBlessingGrantedProbPct: number;
  isekaiNoBlessingProbPct: number;
  blessingEvolutionMinSkillLevel: number;
  blessingEvolutionBonusPowerMultiplier: number;
}

export interface BalancePowerScalingConfig {
  statWeights: {
    str: number;
    agi: number;
    vit: number;
    int: number;
    sense: number;
    mana: number;
  };
  maxSkillMasteryCombatBonus: number;
  maxAwakeningCombatBonus: number;
  maxPhase87MasteryBonus: number;
  maxPhase98AEvoCombatBonus: number;
  commonPowerMasteryScalingBonus: number;
  legendaryPowerInstabilityCostMultiplier: number;
}

export interface BalanceRankRequirementItem {
  minPower: number;
  minMerit: number;
  minFame: number;
  examSuccessDesc: string;
}

export interface BalanceMissionDifficultyConfig {
  rankDifficultyMap: Record<RankTier, number>;
  scoutRiskReductionBonus: number;
  partySynergyMaxBonus: number;
  overconfidencePenaltyPct: number;
}

export interface BalanceRewardScalingConfig {
  missionMoneyMultiplier: number;
  missionFameMultiplier: number;
  missionMeritMultiplier: number;
  firstClearBonusMultiplier: number;
}

export interface BalanceCareerProgressionConfig {
  workFocusExpGain: number;
  studyOrPowerFocusExpGain: number;
  passiveMonthlyExpGain: number;
  minMonthsBeforeSwitch: number;
  promotionSalaryStepMultiplier: number;
}

export interface BalanceIncomeScalingConfig {
  workFocusSalaryMultiplier: number;
  defaultFocusSalaryMultiplier: number;
  restFocusSalaryMultiplier: number;
  highPerformanceBonusThreshold: number;
  highPerformanceBonusRate: number;
}

export interface BalanceLivingCostsConfig {
  baseMonthlyCostByTier: Record<LifestyleTier, number>;
  dependentChildMonthlyCost: number;
  autoDowngradeThresholdMonths: number;
}

export interface BalanceEconomyModifiersConfig {
  minPriceRatio: number;
  maxPriceRatio: number;
  merchantBuySpreadRatio: number;
  merchantSellSpreadRatio: number;
  businessMaxMonthlyReturnRate: number;
  maxMonthlyOrgDividendSharePct: number;
}

export interface BalanceRelationshipGrowthConfig {
  talkAffectionGain: number;
  talkTrustGain: number;
  giftBaseCost: number;
  giftFirstAffectionGain: number;
  giftFirstTrustGain: number;
  giftDiminishedAffectionGain: number;
  giftDiminishedTrustGain: number;
  sparAffectionGain: number;
  sparTrustGain: number;
  monthlySocialActionCapNormal: number;
  monthlySocialActionCapSocialFocus: number;
}

export interface BalanceEventFrequencyConfig {
  infantTriggerChance: number;
  earlyChildhoodTriggerChance: number;
  baseMonthlyTriggerChance: number;
  adventureFocusBonusChance: number;
  socialFocusBonusChance: number;
  proceduralBlendChance: number;
}

export interface BalanceNoveltyRulesConfig {
  sameEventCooldownMonths: number;
  sameCategoryPenaltyWindowMonths: number;
  sameSemanticSignaturePenaltyMultiplier: number;
  noveltyBoostForUnseenEvents: number;
}

export interface BalanceLifeStageWeightsConfig {
  childhoodWeightMultiplier: number;
  teenWeightMultiplier: number;
  youngAdultWeightMultiplier: number;
  matureAdultWeightMultiplier: number;
  elderWeightMultiplier: number;
}

export interface BalanceRecoveryRulesConfig {
  injuryRecoveryChainsEnabled: boolean;
  debtRestructureGraceMonths: number;
  careerRebuildSupportBonus: number;
  reputationRedemptionGainMultiplier: number;
  powerRecoveryTrialProgressPerMonth: number;
}

export interface BalanceInheritanceRulesConfig {
  maxEstateTaxRatePct: number;
  heirDisputeThresholdNetWorth: number;
  mentorLegacyKnowledgeTransferRatio: number;
  dynastyPrestigeRetentionRatio: number;
}

export interface BalanceConfig {
  version: string;
  gameplayRules: BalanceGameplayRules;
  statGrowth: BalanceStatGrowthConfig;
  trainingEfficiency: BalanceTrainingEfficiencyConfig;
  masteryProgression: BalanceMasteryProgressionConfig;
  talentModifiers: BalanceTalentModifiersConfig;
  rarityDistribution: BalanceRarityDistributionConfig;
  awakeningRules: BalanceAwakeningRulesConfig;
  blessingRules: BalanceBlessingRulesConfig;
  powerScaling: BalancePowerScalingConfig;
  rankRequirements: Record<RankTier, BalanceRankRequirementItem>;
  missionDifficulty: BalanceMissionDifficultyConfig;
  rewardScaling: BalanceRewardScalingConfig;
  careerProgression: BalanceCareerProgressionConfig;
  incomeScaling: BalanceIncomeScalingConfig;
  livingCosts: BalanceLivingCostsConfig;
  economyModifiers: BalanceEconomyModifiersConfig;
  relationshipGrowth: BalanceRelationshipGrowthConfig;
  eventFrequency: BalanceEventFrequencyConfig;
  noveltyRules: BalanceNoveltyRulesConfig;
  lifeStageWeights: BalanceLifeStageWeightsConfig;
  recoveryRules: BalanceRecoveryRulesConfig;
  inheritanceRules: BalanceInheritanceRulesConfig;
  difficultyProfiles: Record<GameDifficultyMode, DifficultyBalanceProfile>;
}

export interface BalanceConfigValidationReport {
  valid: boolean;
  errors: string[];
  warnings: string[];
  checkedNumbersCount: number;
  maxTheoreticalBaseCombatPower: number;
  sssThresholdReachable: boolean;
}

// =====================================================
// PHASE 10.3: PERFORMANCE, 3-TIER NPC LOD, ARCHIVE & MOBILE OPTIMIZATION
// =====================================================

export type LifeLogScrollMode = 'FOLLOW_LATEST' | 'READING_HISTORY';

export interface ArchivedNpcIdentityRecord {
  id: string;
  characterId: string;
  name: string;
  givenName?: string;
  familyName?: string;
  displayName?: string;
  namingCultureId?: NamingCultureId;
  cultureId?: string;
  birthRegionId?: string;
  familyId?: string;
  gender: Gender;
  ageMonthsAtDeath: number;
  deathTick: number;
  deathCause: string;
  role: NPCRelationshipRole;
  careerId: string;
  careerName: string;
  rank: RankTier;
  factionId: string;
  factionName: string;
  awakened?: boolean;
  powerDefinitionId?: string;
  blessingId?: string;
  talentDomain?: TalentDiscoveryDomainType;
  talentGrade?: TalentDiscoveryGradeType;
  parentIds: string[];
  childrenIds: string[];
  siblingIds: string[];
  spouseId?: string;
  mentorNpcId?: string;
  discipleNpcIds: string[];
  importantMemories: string[];
  lastKnownWealth: number;
  archivedAtWorldMonth: number;
}

export interface StructuredRoutineLogSummary {
  summaryId: string;
  characterId: string;
  generationNumber: number;
  startWorldMonth: number;
  endWorldMonth: number;
  startAgeYears: number;
  endAgeYears: number;
  routineEntryCount: number;
  primaryFocusOrSkill: string;
  masteryBefore: number;
  masteryAfter: number;
  resourcesUsedSummary: string;
  originRecordIds: string[];
  summaryTextTh: string;
}

export interface BackgroundPopulationAggregate {
  totalPopulation: number;
  laborForce: number;
  awakenedPopulation: number;
  consumers: number;
  annualMigrationDelta: number;
  annualBirths: number;
  annualDeaths: number;
  byRegion: Record<
    string,
    {
      population: number;
      labor: number;
      awakened: number;
    }
  >;
  lastUpdatedWorldMonth: number;
}

export interface HistoricalColdArchiveState {
  deceasedNpcsById: Record<string, ArchivedNpcIdentityRecord>;
  archivedOrganizationsById: Record<string, OrganizationInstance>;
  archivedTreatyIds: string[];
  structuredLogSummaries: StructuredRoutineLogSummary[];
  archivedRecordCount: number;
}

export interface Phase103PerformanceState {
  version: string;
  stateRevision: number;
  npcRegistryRevision: number;
  economyRevision: number;
  storyRevision: number;
  lifeLogRevision: number;
  backgroundPopulation: BackgroundPopulationAggregate;
  historicalArchive: HistoricalColdArchiveState;
  tierCounts: {
    tier1: number;
    tier2: number;
    tier3: number;
    archivedDead: number;
  };
  stageTimingsMs: Record<string, number>;
  cacheStats: {
    hits: number;
    misses: number;
    invalidations: number;
    activeKeysCount: number;
  };
  lastSaveMetrics?: {
    uncompressedBytes: number;
    compressedBytes: number;
    serializeMs: number;
    compressMs: number;
    writeMs: number;
    loadMs: number;
    formatVersion: string;
    checksum: string;
  };
}

// =====================================================
// PHASE 10.4: FINAL POLISH & RELEASE CANDIDATE (1.0.0-rc.1)
// =====================================================

export type RarityVisualTier =
  | 'COMMON'
  | 'UNCOMMON'
  | 'RARE'
  | 'EPIC'
  | 'LEGENDARY'
  | 'MYTHIC';

export type AchievementScope = 'LIFE' | 'DYNASTY' | 'PROFILE';

export type AchievementWorldCategory = 'COMMON' | 'ISEKAI' | 'HUNTER';

export interface AchievementDefinition {
  achievementId: string;
  code: string;
  titleThai: string;
  descriptionThai: string;
  conditionSummaryThai: string;
  category: AchievementWorldCategory;
  scope: AchievementScope;
  rarity: RarityVisualTier;
  icon: string;
}

export interface AchievementRecord {
  achievementId: string;
  worldId: string;
  characterId: string;
  lifeId: string;
  dynastyId: string;
  unlockedWorldMonth: number;
  unlockedAtAgeYears: number;
  sourceRecordIds: string[];
  titleThai: string;
  descriptionThai: string;
  category: AchievementWorldCategory;
  scope: AchievementScope;
  rarity: RarityVisualTier;
}

export type MilestonePresentationType =
  | 'BIRTH'
  | 'AGE_12_BLESSING_CEREMONY'
  | 'TALENT_DISCOVERY'
  | 'DIVINE_BLESSING_RESULT'
  | 'FIRST_GATE'
  | 'AWAKENING'
  | 'UNAWAKENED_RESULT'
  | 'SECOND_AWAKENING'
  | 'POWER_EVOLUTION'
  | 'POWER_BREAKTHROUGH'
  | 'RANK_CERTIFICATION'
  | 'GRADUATION'
  | 'ORGANIZATION_FOUNDING'
  | 'CUSTOM_SKILL_CREATION'
  | 'ERA_SHIFT'
  | 'DEATH'
  | 'GENERATIONAL_TRANSITION';

export type MilestoneReadingTabKey =
  | 'OVERVIEW'
  | 'ABILITIES'
  | 'EFFECTS'
  | 'LIMITATIONS'
  | 'DEVELOPMENT';

export interface MilestoneAbilityDetailItem {
  id: string;
  nameThai: string;
  categoryThai: string;
  descriptionThai: string;
}

export type MilestoneSchedulerDiagnosticStep =
  | 'MILESTONE_TRIGGERED'
  | 'PAUSE_LOCK_ACQUIRED'
  | 'TIMER_INVALIDATED'
  | 'RESULT_COMMITTED'
  | 'POPUP_OPENED'
  | 'PLAYER_ACKNOWLEDGED'
  | 'CONTINUATION_CHECKED'
  | 'PAUSE_LOCK_RELEASED'
  | 'SCHEDULER_RESUMED';

export interface MilestoneSchedulerDiagnosticEntry {
  step: MilestoneSchedulerDiagnosticStep;
  worldMonth: number;
  presentationId: string;
  milestoneId: string;
  playbackMode: PlaybackMode;
  activePauseReasons: SchedulerPauseReason[];
  schedulerGeneration: number;
  note: string;
}

export interface MilestoneSchedulerLockState {
  activePauseReasons: SchedulerPauseReason[];
  previousPlaybackMode: 'RUNNING' | 'MANUAL' | 'PAUSED_BY_USER';
  previousAutoSpeed: SpeedMultiplier;
  schedulerGeneration: number;
  activeBlockingPresentationId: string | null;
  lastTickId: string;
  lastAcknowledgementId: string | null;
  milestoneResolutionId: string | null;
  sessionId: string;
  diagnosticTrace: MilestoneSchedulerDiagnosticEntry[];
}

export interface MilestonePresentationPayload {
  presentationId?: string;
  milestoneInstanceId?: string;
  milestoneId: string;
  type: MilestonePresentationType;
  presentationPolicy?: PopupPresentationPolicy;
  acknowledgementStatus?: 'PENDING' | 'ACKNOWLEDGED';
  acknowledgedAtWorldMonth?: number;
  worldMonth: number;
  ageYears: number;
  ageMonths: number;
  characterId: string;
  characterName: string;
  titleThai: string;
  subtitleThai: string;
  narrativeThai: string;
  rarity?: RarityVisualTier;
  highlights: Array<{ labelThai: string; valueThai: string }>;
  consequencesThai: string[];
  sourceEventId?: string;
  // Hotfix 11.3.1 structured reading fields (OVERVIEW / ABILITIES / EFFECTS / LIMITATIONS / DEVELOPMENT)
  ceremonyTitleThai?: string;
  powerOrBlessingNameThai?: string;
  powerTypeThai?: string;
  detailedDescriptionThai?: string;
  unlockedAbilities?: MilestoneAbilityDetailItem[];
  gameplayEffects?: string[];
  limitations?: string[];
  usageConditions?: string[];
  knownDevelopmentPaths?: string[];
}

export interface LifeChronicleChapter {
  chapterNumber: number;
  chapterId: string;
  titleThai: string;
  subtitleThai: string;
  startAgeYears: number;
  endAgeYears: number;
  startWorldMonth: number;
  endWorldMonth: number;
  narrativeSummaryThai: string;
  importantEvents: string[];
  relatedCharacters: Array<{ name: string; roleThai: string }>;
  majorDecisions: Array<{ decisionThai: string; outcomeThai: string }>;
  actualOutcomes: string[];
  historicalReferences: string[];
}

export interface LifeChronicleDocument {
  characterId: string;
  characterName: string;
  familyName?: string;
  dynastyName?: string;
  generationNumber: number;
  worldType: WorldType;
  birthRegionName: string;
  lifeTitleThai: string;
  biographyOpeningThai: string;
  chapters: LifeChronicleChapter[];
  epitaphThai: string;
}

export type AudioCueType =
  | 'MENU_AMBIENCE'
  | 'ISEKAI_AMBIENCE'
  | 'HUNTER_AMBIENCE'
  | 'BUTTON_SOUND'
  | 'NOTIFICATION_SOUND'
  | 'MILESTONE_SOUND'
  | 'ACHIEVEMENT_SOUND'
  | 'WORLD_EVENT_SOUND';

export interface Phase104ReleaseCandidateState {
  releaseVersion: string;
  saveSchemaVersion: string;
  contentVersion: string;
  balanceVersion: string;
  unlockedAchievements: Record<string, AchievementRecord>;
  pendingAchievementToasts: AchievementRecord[];
  lastAchievementEvalSignature?: string;
  dismissedMilestoneIds: string[];
  acknowledgedMilestoneIds?: string[];
  activeMilestonePresentation?: MilestonePresentationPayload | null;
  pendingMilestoneQueue?: MilestonePresentationPayload[];
  presentedMilestoneHistory: MilestonePresentationPayload[];
  birthIntroDismissedForCharIds: string[];
  legacyRecordCreatedForCharIds: string[];
  schedulerLockState?: MilestoneSchedulerLockState;
}

// =====================================================
// HOTFIX 10.5.1: CENTRAL EVENT DIRECTOR, CHILDHOOD PACING, SEMANTIC ANTI-REPETITION & MEMORY
// =====================================================

export type EventQueueCategory1051 =
  | 'MANDATORY'
  | 'SCHEDULED'
  | 'OPTIONAL'
  | 'EXPIRED'
  | 'RESOLVED';

export type EventSelectionReason1051 =
  | 'AGE_ELIGIBLE'
  | 'FOCUS_RELEVANT'
  | 'STORY_CONTINUATION'
  | 'MANDATORY_MILESTONE'
  | 'SCHEDULED_CONSEQUENCE'
  | 'CHILDHOOD_MEMORY_EVOLUTION';

export type EventRejectionReason1051 =
  | 'AGE_MISMATCH'
  | 'WORLD_MISMATCH'
  | 'SEMANTIC_DUPLICATE'
  | 'COOLDOWN_ACTIVE'
  | 'BUDGET_EXCEEDED'
  | 'ACTOR_UNAVAILABLE'
  | 'ALREADY_RESOLVED'
  | 'PENDING_CHOICE_EXISTS'
  | 'INFANT_AUTO_ONLY'
  | 'PACING_SPACING_ACTIVE'
  | 'NO_ELIGIBLE_CANDIDATES';

export interface ChildhoodDevelopmentMemoryState {
  interests: Array<{ id: string; labelTh: string; discoveredAtAgeYears: number; discoveredAtMonth: number }>;
  hobbies: Array<{ id: string; labelTh: string; startedAtAgeYears: number; proficiency: number }>;
  schoolExperiences: Array<{ id: string; summaryTh: string; ageYears: number; worldMonth: number }>;
  childhoodFriendships: Array<{ npcId: string; npcName: string; bondNoteTh: string; startedAtAgeYears: number }>;
  familyExperiences: Array<{ id: string; summaryTh: string; ageYears: number; worldMonth: number }>;
  generalSkills: Array<{ id: string; labelTh: string; level: number }>;
  achievements: Array<{ id: string; titleTh: string; ageYears: number }>;
  failures: Array<{ id: string; lessonTh: string; ageYears: number }>;
  earlyAspirations: Array<{ id: string; aspirationTh: string; formedAtAgeYears: number }>;
  mentorRelationships: Array<{ npcId: string; npcName: string; disciplineTh: string; startedAtAgeYears: number }>;
  focusProgressionStageByFocus: Record<string, number>;
}

export interface ChildhoodStoryChainProgressState {
  chainId: string;
  titleTh: string;
  world: WorldType | 'common';
  currentStage: number; // 1..5
  maxStages: number;
  primaryActorId?: string;
  primaryActorName?: string;
  startedWorldMonth: number;
  lastResolvedMonth: number;
  nextEligibleMonth: number;
  chosenBranchKeys: string[];
  status: 'ACTIVE' | 'COMPLETED' | 'EXPIRED';
  endingId?: string;
  endingSummaryTh?: string;
}

export interface QueuedEventEnvelope1051 {
  queueId: string;
  eventId: string;
  archetypeId: string;
  semanticSignature: string;
  queueCategory: EventQueueCategory1051;
  priority: number;
  createdWorldMonth: number;
  dueWorldMonth: number;
  expiryWorldMonth: number;
  boundActorIds: string[];
  originRecordIds: string[];
  occurrenceKey: string;
  triggerReasonTh?: string;
  preferredActorBindings?: Record<string, string>;
  preferredTargetNpcId?: string;
}

export interface ChildhoodEventDiagnosticEntry {
  worldMonth: number;
  characterAgeMonths: number;
  candidateCount: number;
  eligibleCount: number;
  selectedEventId: string | null;
  semanticSignature: string | null;
  triggerSource: string;
  cooldownStatus: 'READY' | 'COOLDOWN_BLOCKED' | 'BYPASSED_MANDATORY';
  rejectionReason: EventRejectionReason1051 | null;
  selectionReason: EventSelectionReason1051 | null;
  eventBudget: {
    rolling12MonthOptionalCount: number;
    rolling12MonthTargetMax: number;
    monthsSinceLastOptional: number;
    minMonthsSpacingTarget: number;
  };
  pendingQueueSize: number;
  activePopupCount: number;
}

export interface Phase1051ChildhoodDirectorState {
  version: string;
  characterId: string;
  optionalDecisionMonths: number[];
  mandatoryDecisionMonths: number[];
  lastOptionalDecisionWorldMonth: number;
  lastEventResolvedWorldMonth: number;
  resolvedThisMonthCount: number;
  resolvedThisMonthWorldMonth: number;
  semanticCooldownBySignature: Record<string, number>;
  actorScenarioCooldownByKey: Record<string, number>;
  firstMeetingPairsResolved: string[];
  occurrenceKeysTriggered: string[];
  mandatoryQueue: QueuedEventEnvelope1051[];
  scheduledQueue: QueuedEventEnvelope1051[];
  childhoodMemory: ChildhoodDevelopmentMemoryState;
  childhoodStoryChains: Record<string, ChildhoodStoryChainProgressState>;
  diagnosticsLog: ChildhoodEventDiagnosticEntry[];
  rejectionCountsByReason: Record<string, number>;
  selectionCountsByReason: Record<string, number>;
  saveRepairReport?: {
    repairedAtWorldMonth: number;
    expiredOptionalRemoved: number;
    duplicateInstancesRemoved: number;
    resolvedQueueEntriesRemoved: number;
    cooldownsReconstructed: number;
    notes: string[];
  };
}




