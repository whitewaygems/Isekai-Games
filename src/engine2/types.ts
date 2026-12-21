import {
  ActiveEventInstance,
  GameEventDefinition,
  GameState,
  Gender,
  MonthlyFocusType,
  NamingCultureId,
  NPCRole,
  RankTier,
  SpeedMultiplier,
  WorldType
} from '../types/game';

// Public aliases for existing content packs and save readers.
export { ENGINE_VERSION as ENGINE_2_VERSION, ENGINE_SCHEMA_VERSION as ENGINE_2_SAVE_SCHEMA_VERSION,
  NARRATIVE_VERSION as PHASE_11_2_NARRATIVE_VERSION,
  NARRATIVE_VERSION as PHASE_12_NARRATIVE_VERSION } from './core/Engine3';
export const PHASE_11_1_COGNITION_VERSION = '2.1.0';
export const PHASE_11_3_SOCIETY_VERSION = '2.3.0';
export const PHASE_11_4_CAREER_VERSION = '2.4.0';
export const PHASE_11_5_POWER_VERSION = '2.5.0';
export const PHASE_11_6_CIVILIZATION_VERSION = '2.6.0';
export const PHASE_11_7_ECONOMY_VERSION = '2.7.0';
export const PHASE_11_8_RELATIONSHIP_VERSION = '3.0.0';
export const PHASE_11_9_DYNASTY_VERSION = '3.0.0';

// =========================================================================
// 1. MULTI-STREAM RNG & DETERMINISM (Section 44)
// =========================================================================
export type RngStreamName =
  | 'worldGenesis'
  | 'npcDecisions'
  | 'lifecycle'
  | 'power'
  | 'missions'
  | 'economy'
  | 'eventSelection'
  | 'narrativeVariants';

export type MultiStreamRngState = Record<RngStreamName, number>;

// =========================================================================
// 2. COMMAND & TRANSACTION ARCHITECTURE (Section 8)
// =========================================================================
export type EngineCommandType =
  | 'AdvanceMonth'
  | 'ChangeFocus'
  | 'AcceptOpportunity'
  | 'ResolveChoice'
  | 'ResumePendingDecision'
  | 'ApplyForCareer'
  | 'StartTraining'
  | 'UseSkill'
  | 'JoinMission'
  | 'CreateResearchProject'
  | 'PurchaseResource'
  | 'EstablishBusiness'
  | 'AssignOrganizationTask'
  | 'TransferInheritance'
  | 'SelectSuccessor'
  | 'SetSpeedMultiplier'
  | 'ToggleAutoPlay'
  | 'BindActiveSlot'
  | 'SupportCommunityProject'
  | 'ApplyForScholarship'
  | 'EnrollInInstitution'
  | 'RelocateToRegion'
  | 'JoinCommunity'
  | 'ParticipateFestival'
  | 'SupportSocialInitiative'
  | 'PursueSocialMobilityStep'
  | 'AcknowledgeMilestonePresentation'
  | 'ApplyForJobVacancy'
  | 'TakeQualificationExam'
  | 'UnlockSpecialization'
  | 'StartProfessionalProject'
  | 'AdvanceProfessionalProject'
  | 'ProposeCrossProfessionInnovation'
  | 'TransferProfessionalKnowledge'
  | 'ManageIndependentPractice'
  | 'AssignSecondaryCareerRole'
  | 'TransitionCareerPath'
  | 'RetireFromCareer'
  | 'ResumePostRetirementAdvisory'
  | 'ResolvePowerMilestone'
  | 'PracticePowerFocus'
  | 'UnlockPowerEvolution'
  | 'AttemptPowerBreakthrough'
  | 'EvaluateSecondAwakening'
  | 'StartPowerResearchProject'
  | 'AdvancePowerResearchProject'
  | 'CreateCustomSkillBlueprint'
  | 'ValidateAndCompileCustomSkill'
  | 'FuseSkills2'
  | 'ExecuteTypedSkillEffect'
  | 'ApplyPowerToProfession'
  | 'AssessHunterRankCertification'
  | 'TransferPowerKnowledge2'
  | 'StartCivilizationResearch'
  | 'AdvanceCivilizationResearch'
  | 'TransferTechnologyKnowledge'
  | 'AdoptRegionalTechnology'
  | 'StartCivilizationMegaproject'
  | 'AdvanceCivilizationMegaproject'
  | 'MaintainInfrastructureAsset'
  | 'ExtractOrRecycleResource'
  | 'EnactPoliticalTransition'
  | 'SignCivilizationCooperation'
  | 'LaunchCrisisRecoveryProject'
  | 'RecordCivilizationContribution'
  | 'PlaceMarketOrder2'
  | 'CancelMarketOrder2'
  | 'ExecuteProductionOrder2'
  | 'DispatchEconomyShipment2'
  | 'FoundBusiness2'
  | 'UpdateBusinessStrategy2'
  | 'AssignBusinessDelegation2'
  | 'IssueOrTradeShares2'
  | 'FormCorporateSubsidiary2'
  | 'DeclareBusinessDividend2'
  | 'RegisterIntellectualProperty2'
  | 'SignIpLicenseAgreement2'
  | 'BankDepositOrWithdraw2'
  | 'ApplyForLoan2'
  | 'RepayLoan2'
  | 'ExecuteStockMarketAction2'
  | 'ProposeMergerOrAcquisition2'
  | 'PurchaseInsurancePolicy2'
  | 'FileInsuranceClaim2'
  | 'EnactTaxOrPublicBudget2'
  | 'CreateFinancialGoal2'
  | 'SettleEstateAndSuccession2'
  | 'RelSocialInteract3'
  | 'RelProposeStatus3'
  | 'RelRespondProposal3'
  | 'RelSetBoundary3'
  | 'RelUpdateAgreement3'
  | 'RelCreateCommitment3'
  | 'RelResolveCommitment3'
  | 'RelMarry3'
  | 'RelSeparateOrDivorce3'
  | 'RelFormFamilyOrAdopt3'
  | 'RelSetParentingStyle3'
  | 'RelEstablishMentorship3'
  | 'RelAdvanceMentorship3'
  | 'RelFormProfessionalPartnership3'
  | 'RelCreateOrJoinSocialCircle3'
  | 'RelRecordConflict3'
  | 'RelAttemptReconciliation3'
  | 'RelPropagateSocialInfo3'
  | 'RelSetSocialFocus3'
  | 'DynFoundOrUpdateDynasty3'
  | 'DynCreateBranch3'
  | 'DynUpdateBranchStatus3'
  | 'DynResolveDeath3'
  | 'DynTransferPlayerControl3'
  | 'DynUpdateWill3'
  | 'DynRevokeWill3'
  | 'DynSettleEstate3'
  | 'DynManageCollectiveAsset3'
  | 'DynRegisterFamilyBusiness3'
  | 'DynConsecrateHeirloom3'
  | 'DynTransferHeirloom3'
  | 'DynRecordAncestralKnowledge3'
  | 'DynStudyAncestralKnowledge3'
  | 'DynCultivateTradition3'
  | 'DynAppointGovernanceRole3'
  | 'DynRecordHistoricalButterfly3'
  | 'DynStartMultiGenProject3'
  | 'DynAdvanceMultiGenProject3'
  | 'DynSetFocusMode3';

export interface EngineCommand<TPayload = Record<string, unknown>> {
  commandId: string;
  worldId: string;
  actorId: string;
  sessionId: string;
  expectedStateRevision?: number;
  commandType: EngineCommandType;
  payload: TPayload;
  issuedAtWorldMonth?: number;
}

export interface CommandEffectPlan {
  affectedDomains: string[];
  description: string;
  estimatedResourceDelta?: number;
}

export interface TransactionRecord {
  transactionId: string;
  commandId: string;
  commandType: EngineCommandType;
  worldMonth: number;
  actorId: string;
  stateRevisionBefore: number;
  stateRevisionAfter: number;
  status: 'COMMITTED' | 'ROLLED_BACK' | 'IDEMPOTENT_REPLAY' | 'REJECTED';
  affectedDomains: string[];
  reason?: string;
}

export interface CommandResult<TData = Record<string, unknown>> {
  success: boolean;
  commandId: string;
  idempotentReplay?: boolean;
  rolledBack?: boolean;
  stateRevision: number;
  message: string;
  data?: TData;
  emittedDomainEventIds: string[];
}

// =========================================================================
// 3. DOMAIN EVENT BUS (Section 9)
// =========================================================================
export type DomainEventType =
  | 'MonthAdvanced'
  | 'QuarterClosed'
  | 'SeasonChanged'
  | 'YearClosed'
  | 'EraTransitioned'
  | 'CharacterBorn'
  | 'CharacterDied'
  | 'SkillLearned'
  | 'CareerChanged'
  | 'ResourceTransferred'
  | 'OrganizationFounded'
  | 'OrganizationLeaderChanged'
  | 'ResearchCompleted'
  | 'ConflictResolved'
  | 'BlessingGranted'
  | 'PowerAwakened'
  | 'NpcMovedLocation'
  | 'NpcGoalCompleted'
  | 'MarketShockOccurred'
  | 'StoryThreadAdvanced'
  | 'PlayerDecisionCommitted'
  | 'FirstGateOpened'
  | 'SuccessorTransferred'
  | 'CommunityProjectCompleted'
  | 'InstitutionOpened'
  | 'ScholarshipAwarded'
  | 'PopulationMigrated'
  | 'CulturalPracticeDiffused'
  | 'SocialInitiativeResolved'
  | 'FestivalObserved'
  | 'HunterSocialEraProgressed'
  | 'MilestonePresentationAcknowledged'
  | 'JobVacancyOpened'
  | 'EmploymentContractSigned'
  | 'EmploymentContractTerminated'
  | 'QualificationIssued'
  | 'SpecializationUnlocked'
  | 'ProfessionalProjectProgressed'
  | 'ProfessionalProjectCompleted'
  | 'PortfolioRecordCreated'
  | 'CrossProfessionInnovationCreated'
  | 'KnowledgeTransferred'
  | 'CareerTransitioned'
  | 'CareerRetired'
  | 'PowerEvolutionUnlocked'
  | 'PowerBreakthroughResolved'
  | 'SecondAwakeningTriggered'
  | 'CustomSkillCompiled'
  | 'SkillFusionCompleted'
  | 'PowerResearchCompleted'
  | 'HunterRankCertified'
  | 'PowerKnowledgeTransferred'
  | 'SummonedEntityCreated'
  | 'TechnologyDiscovered'
  | 'TechnologyAdopted'
  | 'TechnologyKnowledgeDiffused'
  | 'InfrastructureCompleted'
  | 'InfrastructureDegraded'
  | 'MegaprojectCompleted'
  | 'PoliticalTransitionCompleted'
  | 'CivilizationCrisisTriggered'
  | 'CivilizationCrisisRecovered'
  | 'HistoricalRecordArchived'
  | 'LedgerTransactionCommitted'
  | 'MarketOrderFilled'
  | 'ProductionCompleted2'
  | 'ShipmentArrived2'
  | 'BusinessFounded2'
  | 'BusinessStatusChanged2'
  | 'DividendDistributed2'
  | 'LoanOriginated2'
  | 'LoanDefaulted2'
  | 'IpLicenseRoyaltyPaid'
  | 'MergerCompleted2'
  | 'InsuranceClaimPaid'
  | 'EconomicCycleShifted'
  | 'EstateSettled2'
  | 'RelationshipEdgeUpdated3'
  | 'MutualRelationshipChanged3'
  | 'RelationshipProposalResolved3'
  | 'PersonalBoundarySet3'
  | 'SharedExperienceRecorded3'
  | 'SocialCommitmentUpdated3'
  | 'RelationshipConflictOpened3'
  | 'RelationshipReconciled3'
  | 'MarriageRegistered3'
  | 'MarriageDissolved3'
  | 'FamilyBondRecorded3'
  | 'MentorshipUpdated3'
  | 'ProfessionalPartnershipFormed3'
  | 'SocialCircleUpdated3'
  | 'SocialRumorRecorded3'
  | 'GenerationalRelationshipTransferred3'
  | 'DynastyFounded3'
  | 'DynastyBranchCreated3'
  | 'DynastyBranchEnded3'
  | 'CharacterDeathResolved3'
  | 'LifeArchived3'
  | 'PersonalEstateCreated3'
  | 'EstateSettled3'
  | 'WillUpdated3'
  | 'PlayerControlTransferred3'
  | 'DynastyEndedNaturally3'
  | 'FamilyBusinessContinued3'
  | 'HeirloomTransferred3'
  | 'AncestralKnowledgeRecorded3'
  | 'AncestralKnowledgeStudied3'
  | 'FamilyTraditionEstablished3'
  | 'DynastyGovernanceChanged3'
  | 'DynastyButterflyRecorded3'
  | 'DynastyStoryThreadUpdated3'
  | 'DynastyHistoryArchived3';

export interface DomainEvent {
  eventId: string;
  eventType: DomainEventType;
  causalOriginId: string;
  worldMonth: number;
  affectedEntityIds: string[];
  payloadVersion: number;
  payload: Record<string, unknown>;
  processingStatus: 'PENDING' | 'PROCESSED' | 'DEAD_LETTER';
  processedBySubscribers: string[];
  recursionDepth: number;
}

export interface DomainEventBusState {
  durableQueue: DomainEvent[];
  recentHistory: DomainEvent[];
  processedEventIds: string[];
  totalPublished: number;
  totalProcessed: number;
  recursiveLoopsPrevented: number;
  stormsThrottled: number;
}

// =========================================================================
// 4. ENTITY REGISTRY 2.0 (Section 7)
// =========================================================================
export type EntityNamespace =
  | 'character'
  | 'family'
  | 'household'
  | 'settlement'
  | 'region'
  | 'nation'
  | 'organization'
  | 'business'
  | 'facility'
  | 'item'
  | 'resource'
  | 'skill'
  | 'power'
  | 'mission'
  | 'project'
  | 'treaty'
  | 'conflict'
  | 'storyThread'
  | 'knowledgeRecord'
  | 'historicalRecord'
  | 'culture'
  | 'community'
  | 'institution'
  | 'scholarship'
  | 'festival'
  | 'migration'
  | 'socialInitiative'
  | 'populationCohort'
  | 'belief'
  | 'careerVacancy'
  | 'employmentContract'
  | 'qualificationRecord'
  | 'professionalProject'
  | 'portfolioRecord'
  | 'innovationRecord'
  | 'powerInstance'
  | 'customSkill'
  | 'powerResearch'
  | 'powerBreakthrough'
  | 'powerAssessment'
  | 'summonedEntity'
  | 'eraProfile'
  | 'technology'
  | 'infrastructureAsset'
  | 'civilizationProject'
  | 'politicalTransition'
  | 'resourceReserve'
  | 'civilizationCrisis'
  | 'historicalPeriod'
  | 'financialAccount'
  | 'commodity'
  | 'market'
  | 'marketOrder'
  | 'shipment'
  | 'businessEntity'
  | 'relationshipEdge3'
  | 'mutualRelationship3'
  | 'relationshipProposal3'
  | 'personalMemory3'
  | 'sharedExperience3'
  | 'socialCommitment3'
  | 'relationshipConflict3'
  | 'marriageRecord3'
  | 'familyBond3'
  | 'mentorshipRecord3'
  | 'professionalPartnership3'
  | 'socialCircle3'
  | 'socialRumor3'
  | 'loan'
  | 'investment'
  | 'intellectualProperty'
  | 'insurancePolicy';

export interface EntityRegistryEntry {
  id: string;
  namespace: EntityNamespace;
  definitionId?: string;
  definitionVersion?: string;
  status: 'ACTIVE' | 'DORMANT' | 'ARCHIVED' | 'RETIRED';
  createdWorldMonth: number;
  updatedWorldMonth: number;
  locationId?: string;
  ownerId?: string;
  displayLabel?: string;
}

export interface NormalizedEntityRegistryState {
  entriesById: Record<string, EntityRegistryEntry>;
  retiredIds: string[];
  idsByNamespace: Record<string, string[]>;
  charactersByLocation: Record<string, string[]>;
  relationshipAdjacency: Record<string, string[]>;
  nextSequenceByNamespace: Record<string, number>;
}

// =========================================================================
// 5. NPC COGNITION ENGINE 2.0, GOALS, KNOWLEDGE & MEMORY (Sections 12-16)
// =========================================================================
export type NpcGoalHorizon =
  | 'IMMEDIATE'
  | 'SHORT_TERM'
  | 'MEDIUM_TERM'
  | 'LONG_TERM'
  | 'LIFE_GOAL';

export type NpcGoalStatus =
  | 'PROPOSED'
  | 'ACTIVE'
  | 'BLOCKED'
  | 'WAITING'
  | 'COMPLETED'
  | 'FAILED'
  | 'DEFERRED'
  | 'CANCELLED'
  | 'ABANDONED'
  | 'REPLACED';

export interface NpcGoalRecord {
  goalId: string;
  ownerId: string;
  aspirationId?: string;
  horizon: NpcGoalHorizon;
  category:
    | 'education'
    | 'career'
    | 'research'
    | 'business'
    | 'wealth'
    | 'power'
    | 'family'
    | 'mentorship'
    | 'governance'
    | 'survival'
    | 'craft'
    | 'exploration'
    | 'community';
  titleTh: string;
  priority: number; // 1-100
  motivation: string;
  requirements: {
    minAgeMonths?: number;
    minWealth?: number;
    minInt?: number;
    minPower?: number;
    requiresAwakened?: boolean;
    requiredLocationId?: string;
  };
  progress: number; // 0-100
  dependencies: string[];
  currentPlan: string;
  currentPlanId?: string;
  status: NpcGoalStatus;
  createdMonth: number;
  deadlineMonth?: number;
  disclosedToPlayer?: boolean;
  resolutionReason?: string;
}

export type KnowledgeSourceType =
  | 'DIRECT_EXPERIENCE'
  | 'FRIEND_REPORT'
  | 'NEWS'
  | 'OFFICIAL_RECORD'
  | 'RUMOR'
  | 'EDUCATION'
  | 'RESEARCH'
  | 'OBSERVATION';

export interface KnowledgeRecord {
  recordId: string;
  ownerId: string;
  subjectId: string;
  factType: string;
  knownValue: string | number | boolean;
  sourceId: string;
  sourceType: KnowledgeSourceType;
  acquiredWorldMonth: number;
  confidence: number; // 0-1
  verificationStatus: 'VERIFIED' | 'UNVERIFIED' | 'DISPROVED';
  visibilityScope: 'PRIVATE' | 'HOUSEHOLD' | 'ORGANIZATION' | 'SETTLEMENT' | 'PUBLIC';
}

export interface BeliefRecord {
  beliefId: string;
  ownerId: string;
  subjectId: string;
  claimType: string;
  believedValue: string | number | boolean;
  confidence: number; // 0-1
  isRumor: boolean;
  updatedWorldMonth: number;
}

export type StructuredMemoryType =
  | 'EPISODIC'
  | 'SOCIAL'
  | 'KNOWLEDGE'
  | 'COMMITMENT'
  | 'ACHIEVEMENT'
  | 'IDENTITY'
  | 'PERSONAL_EXPERIENCE'
  | 'SHARED_EXPERIENCE'
  | 'IMPORTANT_DECISION'
  | 'FAILURE'
  | 'PROMISE'
  | 'RELATIONSHIP_CHANGE'
  | 'KNOWLEDGE_DISCOVERY'
  | 'MAJOR_WORLD_EVENT';

export interface NpcStructuredMemory {
  memoryId: string;
  memoryType: StructuredMemoryType;
  originRecordId: string;
  actorIds: string[];
  worldMonth: number;
  context: string;
  actualOutcome: string;
  importance: number; // 1-10
  emotionalAssociation?: EmotionDimensionKey;
  relevanceTags?: string[];
  lastRecalledMonth?: number;
}

// =========================================================================
// 5B. PHASE 11.1 — ADVANCED NPC COGNITIVE MODELS
// =========================================================================
export type PersonalityDimension14Key =
  | 'ambition'
  | 'compassion'
  | 'discipline'
  | 'courage'
  | 'sociability'
  | 'loyalty'
  | 'caution'
  | 'patience'
  | 'curiosity'
  | 'emotionalResilience'
  | 'openness'
  | 'competitiveness'
  | 'independence'
  | 'adaptability';

export type Personality14Scores = Record<PersonalityDimension14Key, number>;

export type PersonalValue16Key =
  | 'family'
  | 'freedom'
  | 'knowledge'
  | 'achievement'
  | 'security'
  | 'wealth'
  | 'honor'
  | 'justice'
  | 'compassion'
  | 'duty'
  | 'adventure'
  | 'creativity'
  | 'community'
  | 'recognition'
  | 'tradition'
  | 'innovation';

export type PersonalValues16 = Record<PersonalValue16Key, number>;

export type Need12Key =
  | 'physicalWellbeing'
  | 'safety'
  | 'financialStability'
  | 'belonging'
  | 'socialConnection'
  | 'knowledge'
  | 'competence'
  | 'recognition'
  | 'independence'
  | 'purpose'
  | 'familyResponsibility'
  | 'selfFulfillment';

export type NpcNeeds12 = Record<Need12Key, number>;

export type EmotionDimensionKey =
  | 'joy'
  | 'sadness'
  | 'anger'
  | 'fear'
  | 'hope'
  | 'confidence'
  | 'disappointment'
  | 'concern'
  | 'gratitude'
  | 'pride';

export interface NpcEmotionalState {
  scores: Record<EmotionDimensionKey, number>; // 0-100 intensity
  dominantEmotion: EmotionDimensionKey;
  lastUpdatedMonth: number;
  recentAppraisals: Array<{
    worldMonth: number;
    originRecordId: string;
    emotion: EmotionDimensionKey;
    delta: number;
    reasonTh: string;
  }>;
}

export interface NpcInterestRecord {
  interestId: string;
  labelTh: string;
  intensity: number; // 0-100
  firstDiscoveredMonth: number;
  relatedExperiences: number;
  relevantSkills: string[];
  status: 'EMERGING' | 'ACTIVE' | 'DORMANT';
  disclosedToPlayer?: boolean;
}

export interface NpcPersonalityDevelopmentRecord {
  worldMonth: number;
  dimension: PersonalityDimension14Key;
  delta: number;
  originRecordId: string;
  reasonTh: string;
}

export interface NpcActionPlanRecord {
  planId: string;
  ownerId: string;
  goalId: string;
  strategyId: string;
  actionSteps: string[];
  currentStep: number;
  preconditions: string[];
  requiredResources: { money?: number; minInt?: number; minPower?: number };
  expectedDuration: number;
  progress: number; // 0-100
  status: 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'REPLANNED' | 'ABANDONED';
  commitmentStrength: number; // 0-100 prevents monthly flapping
  createdWorldMonth: number;
  lastEvaluatedMonth: number;
  replanReason?: string;
}

export interface NpcLearningState {
  actionSuccessCount: Record<string, number>;
  actionFailureCount: Record<string, number>;
  utilityBiasByCategory: Record<string, number>; // strictly bounded [-12, +12]
  riskCalibrationDelta: number; // strictly bounded [-15, +15]
  lessonsLearned: Array<{
    worldMonth: number;
    actionId: string;
    perceivedCause: string;
    adjustmentSummaryTh: string;
  }>;
}

export type NpcLifestyleType =
  | 'SCHOLAR_RESEARCHER'
  | 'ADVENTURER_FIGHTER'
  | 'MERCHANT_BUILDER'
  | 'FAMILY_CARETAKER'
  | 'SOCIAL_DIPLOMAT'
  | 'BALANCED_CITIZEN'
  | 'RETIRED_MENTOR'
  | 'YOUTH_LEARNER';

export interface NpcSocialInitiativeRecord {
  initiativeId: string;
  proposerNpcId: string;
  targetActorId: string;
  archetypeId: string;
  semanticSignature: string;
  objectiveTh: string;
  motivation: string;
  proposedActionId: string;
  requiredMoney: number;
  createdWorldMonth: number;
  expiryWorldMonth: number;
  status: 'PROPOSED' | 'PRESENTED' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED' | 'SUPPRESSED';
  responseReason?: string;
  originRecordId?: string;
}

export interface MultiActorProposalRecord {
  proposalId: string;
  proposerId: string;
  targetIds: string[];
  proposalType: 'RESEARCH' | 'BUSINESS' | 'MISSION' | 'MENTORSHIP' | 'INVESTMENT' | 'COLLABORATION';
  titleTh: string;
  requiredMoneyByActor: Record<string, number>;
  status: 'PROPOSED' | 'NEGOTIATING' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED';
  responsesByActor: Record<string, { decision: 'ACCEPT' | 'REJECT' | 'COUNTER'; reasonTh: string; worldMonth: number }>;
  commitmentId?: string;
  createdWorldMonth: number;
  expiryWorldMonth: number;
}

export interface NpcPersonalStory2Record {
  storyId: string;
  ownerNpcId: string;
  archetypeId: string;
  titleTh: string;
  originRecordIds: string[];
  currentStage: number;
  totalStages: number;
  stageHistory: Array<{
    stage: number;
    worldMonth: number;
    summaryTh: string;
    outcomeType: 'PROGRESS' | 'SETBACK' | 'PIVOT' | 'SUCCESS' | 'REVISED';
  }>;
  status: 'ACTIVE' | 'WAITING' | 'COMPLETED' | 'PIVOTED' | 'CANCELLED';
  lastAdvancedMonth: number;
  nextEligibleMonth: number;
  playerInvolved: boolean;
}

export interface NpcObservableProfileView {
  npcId: string;
  name: string;
  alive: boolean;
  lastKnownAgeYears: number;
  lastKnownCareer: string;
  lastKnownLocation: string;
  lastKnownRank: string;
  lastContactedWorldMonth: number;
  monthsSinceLastContact: number;
  isInformationOutdated: boolean;
  observablePersonalityImpressionsTh: string[];
  disclosedInterestsTh: string[];
  disclosedGoalsTh: string[];
  knownAchievementsTh: string[];
  sharedMemoriesCount: number;
  observableLifestyleTh: string;
  observableMoodImpressionTh: string;
}

export interface NpcCognitionDebugSnapshot {
  npcId: string;
  name: string;
  simulationTier: NpcCognitionProfile['lodTier'];
  archetypeId: string;
  lifestyle: NpcLifestyleType;
  baseTraits: Personality14Scores;
  effectiveTraits: Personality14Scores;
  personalValues: PersonalValues16;
  needs12: NpcNeeds12;
  emotionalState: NpcEmotionalState;
  interests: NpcInterestRecord[];
  knownFactsCount: number;
  beliefsCount: number;
  goals: NpcGoalRecord[];
  activePlans: NpcActionPlanRecord[];
  commitments: NpcCognitionProfile['commitments'];
  availableWealth: number;
  reservedWealth: number;
  lastDecisionTrace?: NpcCognitionProfile['lastDecisionTrace'];
  learningState?: NpcLearningState;
  invariantViolations: string[];
}

export interface NpcActivityAllocation {
  monthlyCapacity: number; // default 100
  allocatedDuty: number;
  allocatedStudy: number;
  allocatedWork: number;
  allocatedFamily: number;
  allocatedTraining: number;
  allocatedProject: number;
  allocatedTravel: number;
  allocatedRecovery: number;
}

export interface NpcCognitionProfile {
  npcId: string;
  lodTier: 'DETAILED' | 'STANDARD' | 'DORMANT' | 'ARCHIVED';
  locationId: string;
  archetypeId?: string;
  lifestyle?: NpcLifestyleType;
  baseTraits?: Personality14Scores;
  developedTraits?: Partial<Personality14Scores>;
  personalityDevelopmentLog?: NpcPersonalityDevelopmentRecord[];
  values: {
    ambition: number;
    caution: number;
    altruism: number;
    curiosity: number;
    loyalty: number;
  };
  personalValues16?: PersonalValues16;
  needs: {
    financialSecurity: number; // 0-100 (higher = more urgent)
    healthSafety: number;
    socialBelonging: number;
    masteryGrowth: number;
  };
  needs12?: NpcNeeds12;
  emotionalState?: NpcEmotionalState;
  interests?: NpcInterestRecord[];
  goals: NpcGoalRecord[];
  activePlans?: NpcActionPlanRecord[];
  commitments: Array<{
    commitmentId: string;
    label: string;
    counterpartyId?: string;
    dueMonth?: number;
    monthlyCapacityCost: number;
    status?: 'ACTIVE' | 'FULFILLED' | 'RENEGOTIATED' | 'BROKEN' | 'CANCELLED';
    originRecordId?: string;
  }>;
  learningState?: NpcLearningState;
  currentPlanActionId: string;
  reservedWealth: number;
  lastEvaluatedMonth: number;
  nextRelevantEvaluationMonth?: number;
  lastJobChangeMonth?: number;
  lastDecisionTrace?: {
    worldMonth: number;
    selectedActionId: string;
    utilityScore: number;
    candidateCount: number;
    candidateActions?: Array<{ actionId: string; utility: number; breakdown?: Record<string, number> }>;
    rejectedActions?: Array<{ actionId: string; reason: string }>;
    replanned: boolean;
    replanReason?: string;
    reason: string;
    originRecordIds?: string[];
  };
  structuredMemories: NpcStructuredMemory[];
  allocation: NpcActivityAllocation;
  initiativeCooldownByArchetype?: Record<string, number>;
  decisionHistory?: Array<{ worldMonth: number; actionId: string; outcome: 'SUCCESS' | 'PARTIAL' | 'FAILED' }>;
}

// =========================================================================
// 6. UNIVERSAL ACTION SYSTEM & ACTIVITY ALLOCATION (Sections 17-18)
// =========================================================================
export type UniversalActionCategory =
  | 'train'
  | 'study'
  | 'work'
  | 'travel'
  | 'socialize'
  | 'research'
  | 'mission'
  | 'trade'
  | 'manage_org'
  | 'business'
  | 'recover';

export interface UniversalActionDefinition {
  id: string;
  version: string;
  category: UniversalActionCategory;
  labelTh: string;
  actorRequirements: {
    minAgeMonths?: number;
    maxAgeMonths?: number;
    requiresAwakened?: boolean;
    minInt?: number;
    minPower?: number;
  };
  worldRequirements?: {
    worldTypes?: WorldType[];
    requiresFirstGateOpened?: boolean;
  };
  resourceCosts: {
    money?: number;
    materials?: Record<string, number>;
  };
  activityCost: number; // out of 100 monthly capacity
  durationMonths: number;
  baseRisk: number; // 0-1
  effectHandlerId: string;
}

export interface UniversalActionInstance {
  actionId: string;
  definitionId: string;
  definitionVersion: string;
  actorId: string;
  targetIds: string[];
  startWorldMonth: number;
  currentStage: number;
  totalStages: number;
  reservedResources: {
    money: number;
    materials: Record<string, number>;
    resourceKeys: string[];
  };
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'FAILED';
  outcomeRecordIds: string[];
}

// =========================================================================
// 7. SPATIAL, MULTI-SCALE WORLD, ECONOMY, CIVILIZATION, ORGS (Sections 19-24)
// =========================================================================
export type SpatialScaleLevel =
  | 'WORLD'
  | 'CONTINENT'
  | 'NATION'
  | 'REGION'
  | 'SETTLEMENT'
  | 'DISTRICT'
  | 'FACILITY'
  | 'LOCATION';

export interface LocationNode {
  locationId: string;
  parentId?: string;
  scale: SpatialScaleLevel;
  nameTh: string;
  worldType: WorldType;
  regionKey: string;
  connectedLocationIds: string[];
  travelCostByTarget: Record<string, { months: number; money: number; safety: number }>;
  safetyRating: number; // 0-100
  services: string[];
  resourceEndowment: Record<string, number>;
}

export interface ResourceDefinition2 {
  id: string;
  nameTh: string;
  category: 'raw' | 'food' | 'manufactured' | 'arcane' | 'tech' | 'service';
  basePrice: number;
  worldTypes: WorldType[];
}

export interface MarketCityNode {
  settlementId: string;
  settlementNameTh: string;
  stockByResource: Record<string, number>;
  demandByResource: Record<string, number>;
  priceByResource: Record<string, number>;
  productionMultiplier: number;
  householdCostIndex: number; // 1.0 = baseline
  lastShockReason?: string;
  lastUpdatedMonth: number;
}

export interface ResourceFlowRecord {
  flowId: string;
  worldMonth: number;
  sourceEntityId: string;
  targetEntityId: string;
  resourceId: string;
  quantity: number;
  unitPrice: number;
  totalValue: number;
  flowType: 'PRODUCTION' | 'TRADE' | 'CONSUMPTION' | 'TAX' | 'INHERITANCE' | 'RESEARCH_INPUT';
  causalOriginId: string;
}

export interface CivilizationTechRecord {
  techId: string;
  nameTh: string;
  domain: 'technology' | 'magic_knowledge' | 'infrastructure' | 'education' | 'institution' | 'culture';
  worldScope: WorldType | 'common';
  prerequisites: string[];
  requiredKnowledgeScore: number;
  requiredResourceCost: number;
  progress: number; // 0-100
  status: 'LOCKED' | 'RESEARCHING' | 'DISCOVERED' | 'UNLOCKED' | 'ADOPTED' | 'ADOPTED_REGIONAL' | 'ADOPTED_GLOBAL';
  contributorIds: string[];
  leadOrganizationId?: string;
  discoveredWorldMonth?: number;
  adoptedSettlementIds: string[];
}

export interface UniversalOrganizationRecord {
  orgId: string;
  organizationId?: string;
  orgType?: string;
  influenceScore?: number;
  status?: 'ACTIVE' | 'CLOSED' | 'SUSPENDED' | 'BANKRUPT' | 'DISSOLVED';
  definitionType: string; // Guild, Company, Academy, ResearchInstitute, Government, Kingdom, or ContentPack type
  nameTh: string;
  settlementId: string;
  leaderId: string | null;
  memberIds: string[];
  officerIds: string[];
  treasury: number;
  governanceModel: 'AUTOCRATIC' | 'COUNCIL' | 'MERITOCRATIC' | 'CORPORATE' | 'DYNASTIC';
  authorityRules: {
    ownershipGrantsManagement: boolean;
    minOfficerTrustForSuccession: number;
  };
  activeProjectIds: string[];
  policies: string[];
  foundedWorldMonth: number;
  successionHistory: Array<{
    worldMonth: number;
    previousLeaderId: string | null;
    newLeaderId: string | null;
    reason: string;
  }>;
}

export interface BusinessUnitRecord2 {
  businessId: string;
  nameTh: string;
  ownerId: string;
  managerId: string;
  settlementId: string;
  employeeIds: string[];
  inputResourceId: string;
  outputResourceId: string;
  inventoryInput: number;
  inventoryOutput: number;
  cashBalance: number;
  monthlyCapacity: number;
  competitionPressure: number; // 0-100
  foundedWorldMonth: number;
  status: 'ACTIVE' | 'PAUSED' | 'CLOSED';
}

export interface MultiScaleWorldState {
  locationsById: Record<string, LocationNode>;
  marketsBySettlementId: Record<string, MarketCityNode>;
  recentResourceFlows: ResourceFlowRecord[];
  technologiesById: Record<string, CivilizationTechRecord>;
  organizationsById: Record<string, UniversalOrganizationRecord>;
  businessesById: Record<string, BusinessUnitRecord2>;
  aggregatePopulationBySettlement: Record<string, number>;
  namedNpcCountSnapshot: number;
  lastQuarterProcessed: number;
  lastSeasonProcessed: number;
  lastYearProcessed: number;
  lastDecadeProcessed: number;
  currentSeason: 'SPRING' | 'SUMMER' | 'AUTUMN' | 'WINTER';
}

// =========================================================================
// 8. POWER & PROGRESSION 2.0 (Sections 25-26)
// =========================================================================
export type AbilityDomain2 =
  | 'Physical'
  | 'Magic'
  | 'Elemental'
  | 'Healing'
  | 'Enhancement'
  | 'Control'
  | 'Summoning'
  | 'Perception'
  | 'Crafting'
  | 'Knowledge'
  | 'Social'
  | 'Research'
  | string;

export interface SkillComponentSpec2 {
  componentId: string;
  slot: 'SOURCE' | 'TARGET' | 'DELIVERY' | 'EFFECT' | 'COST' | 'DURATION' | 'LIMITATION' | 'SCALING';
  domain: AbilityDomain2;
  labelTh: string;
  compatibleWithSlots?: string[];
  powerBudgetWeight: number;
  effectHandlerId: string;
  maxStackCount: number;
}

export interface ProgressionNode2 {
  nodeId: string;
  system:
    | 'attribute'
    | 'skill_mastery'
    | 'education'
    | 'career'
    | 'qualification'
    | 'research'
    | 'power_evolution'
    | 'organization'
    | 'reputation'
    | 'project';
  labelTh: string;
  requirements: Record<string, number | string | boolean>;
  nextNodes: string[];
  requiresVacancy?: boolean;
  requiresBreakthrough?: boolean;
}

// =========================================================================
// 9. CAUSAL HISTORY GRAPH (Section 27)
// =========================================================================
export type CausalRelationshipType =
  | 'DIRECT_CAUSE'
  | 'CONTRIBUTING_CAUSE'
  | 'INDIRECT_INFLUENCE'
  | 'CONTEXT_ONLY';

export interface CausalRecord {
  recordId: string;
  worldId: string;
  worldMonth: number;
  actorIds: string[];
  affectedEntityIds: string[];
  sourceActionId: string;
  parentRecordIds: string[];
  effectType: string;
  beforeValues: Record<string, unknown>;
  afterValues: Record<string, unknown>;
  causalRelationship: CausalRelationshipType;
  summaryTh: string;
}

// =========================================================================
// 10. GAME DIRECTOR 2.0, STORYLETS & CONTINUOUS STORIES (Sections 28-36)
// =========================================================================
export type EventPresentationLevel =
  | 'SIMULATION_FACT'
  | 'BACKGROUND_UPDATE'
  | 'ROUTINE_LOG'
  | 'RELEVANT_NEWS'
  | 'PERSONAL_STORY'
  | 'OPPORTUNITY'
  | 'DECISION_REQUIRED'
  | 'MANDATORY_MILESTONE';

export interface StoryletDefinition2 {
  scenarioId: string;
  version: string;
  worldScope: WorldType | 'common';
  eraScope?: 'PRE_FIRST_GATE' | 'POST_FIRST_GATE' | 'ANY';
  minAgeMonths: number;
  maxAgeMonths: number;
  actorRoles: NPCRole[];
  requiredFacts: string[];
  forbiddenFacts: string[];
  situationType: string;
  actorMotivations: string[];
  conflictOrOpportunity: string;
  availableActionIntents: Array<{
    intentId: string;
    labelTh: string;
    actionDefinitionId: string;
    moneyCost?: number;
    statChanges: Record<string, number>;
    outcomeSummaryTh: string;
    causalEffectType: string;
  }>;
  semanticFamily: string;
  presentationLevel: EventPresentationLevel;
  cooldownMonths: number;
  titleTemplateTh: string;
  descriptionTemplateTh: string;
}

export type ContinuousStoryScope =
  | 'PERSONAL'
  | 'RELATIONSHIP'
  | 'HOUSEHOLD'
  | 'CAREER'
  | 'ORGANIZATION'
  | 'REGIONAL'
  | 'WORLD'
  | 'DYNASTY';

export interface ContinuousStoryThread2 {
  threadId: string;
  scope: ContinuousStoryScope;
  titleTh: string;
  originRecordIds: string[];
  participantIds: string[];
  goals: string[];
  currentSituation: string;
  currentStage: number;
  completedStages: number[];
  unresolvedIssues: string[];
  status: 'ACTIVE' | 'PAUSED' | 'BRANCHED' | 'RESOLVED' | 'FAILED';
  lastAdvancedMonth: number;
  nextEligibleMonth: number;
  playerRole:
    | 'UNAWARE'
    | 'OBSERVER'
    | 'CIVILIAN'
    | 'CONTRIBUTOR'
    | 'SUPPORTER'
    | 'OPPONENT'
    | 'SPECIALIST'
    | 'LEADER';
}

export interface ArbitrationTraceEntry {
  worldMonth: number;
  candidateId: string;
  source: string;
  semanticSignature: string;
  presentationLevel: EventPresentationLevel;
  decision: 'APPROVED' | 'REJECTED' | 'DEFERRED_MANDATORY';
  reason: string;
}

// =========================================================================
// 11. WORLD PACKS & CONTENT PACKS (Sections 37-40)
// =========================================================================
export interface WorldRuleProvider {
  worldType: WorldType;
  packId: string;
  version: string;
  age12MilestoneEventId: string;
  age15MilestoneEventId: string;
  usesFirstGateTimeline: boolean;
  firstGateWorldMonth: number | null;
  allowsPreAge12Supernatural: boolean;
  defaultSettlements: Array<{
    locationId: string;
    nameTh: string;
    regionKey: string;
    safetyRating: number;
    services: string[];
  }>;
  evaluateAge12Eligibility: (state: GameState) => { eligible: boolean; reason: string };
  validateWorldSpecificEvent: (state: GameState, ev: GameEventDefinition) => { valid: boolean; reason?: string };
}

export interface WorldPackDefinition {
  id: string;
  worldType: WorldType;
  version: string;
  localization: {
    nameTh: string;
    eraInitialTh: string;
    currencyTh: string;
  };
  worldRules: WorldRuleProvider;
  cultures: string[];
  species: string[];
  careers: string[];
  resources: ResourceDefinition2[];
  organizationTypes: string[];
  powerSystems: string[];
  milestones: string[];
  storyDefinitions: string[];
  presentationTheme: 'theme-isekai' | 'theme-hunter' | string;
}

export type ContentPackCategory =
  | 'event'
  | 'career'
  | 'skill'
  | 'power'
  | 'item'
  | 'region'
  | 'npc_archetype'
  | 'story'
  | 'organization'
  | 'culture'
  | 'technology';

export interface ContentPackDefinition {
  packId: string;
  schemaVersion: string;
  contentVersion: string;
  category: ContentPackCategory;
  worldScope: WorldType | 'common';
  dependencies: string[];
  localization: {
    titleTh: string;
    descriptionTh: string;
  };
  careers?: Array<{ id: string; nameTh: string; minAgeYears: number; baseSalary: number }>;
  organizationTypes?: Array<{
    typeId: string;
    nameTh: string;
    governanceModel: UniversalOrganizationRecord['governanceModel'];
    ownershipGrantsManagement: boolean;
  }>;
  skillComponents?: SkillComponentSpec2[];
  resources?: ResourceDefinition2[];
  regions?: Array<{
    locationId: string;
    nameTh: string;
    regionKey: string;
    safetyRating: number;
    services: string[];
  }>;
  storylets?: StoryletDefinition2[];
  cultureProfiles?: Array<{
    cultureId: string;
    nameTh: string;
    worldScope: WorldType;
    givenNamesMale: string[];
    givenNamesFemale: string[];
    familyNames: string[];
  }>;
  technologies?: CivilizationTechRecord[];
  events?: GameEventDefinition[];
}

export interface ContentValidationIssue {
  severity: 'ERROR' | 'WARNING';
  code: string;
  targetId: string;
  message: string;
}

export interface ContentValidationSummary {
  valid: boolean;
  packId: string;
  checkedItems: number;
  errors: ContentValidationIssue[];
  warnings: ContentValidationIssue[];
}

// =========================================================================
// 12. BUDGET, OBSERVABILITY, MIGRATION & ENGINE 2.0 ROOT STATE (Sections 42-47)
// =========================================================================
export interface SimulationBudgetConfig {
  maxDetailedNpcsPerTick: number;
  maxStandardNpcsPerTick: number;
  maxNpcCandidatesPerAgent: number;
  maxStoryletCandidatesPerTick: number;
  maxCausalHistoryRetained: number;
  maxDomainEventHistoryRetained: number;
  maxArbitrationTracesRetained: number;
}

export interface Engine2DiagnosticsSnapshot {
  schemaVersion: string;
  narrativeVersion: string;
  engineVersion: string;
  worldId: string;
  worldMonth: number;
  activeCharacterId: string;
  activeSessionId: string;
  stateRevision: number;
  lastTickDurationMs: number;
  stageDurationsMs: Record<string, number>;
  npcTierCounts: {
    detailed: number;
    standard: number;
    dormant: number;
    archived: number;
    aggregatePopulation: number;
  };
  domainEventCount: number;
  eventBusQueueSize: number;
  activePopupCount: number;
  pendingMandatoryQueueSize: number;
  causalGraphSize: number;
  entityRegistrySize: number;
  storyThreadsCount: number;
  recentArbitrations: ArbitrationTraceEntry[];
  loadedContentPacks: string[];
  loadedWorldPackId: string;
}

export interface Engine2MigrationRecord {
  fromSchemaVersion: string;
  toSchemaVersion: string;
  migratedAtIso: string;
  worldId: string;
  worldMonth: number;
  preservedCharacterId: string;
  preservedNpcCount: number;
  invariantsPassed: boolean;
  notes: string[];
}

export interface HistoricalArchiveSlice {
  archiveId: string;
  fromWorldMonth: number;
  toWorldMonth: number;
  causalRecords: CausalRecord[];
  domainEvents: DomainEvent[];
  archivedEntityIds: string[];
}

export interface Engine2RuntimeState {
  engineVersion: string;
  schemaVersion: string;
  stateRevision: number;
  worldPackId: string;
  loadedContentPackIds: string[];
  rngStreams: MultiStreamRngState;
  processedCommandIds: string[];
  recentTransactions: TransactionRecord[];
  eventBus: DomainEventBusState;
  entityRegistry: NormalizedEntityRegistryState;
  npcCognitionById: Record<string, NpcCognitionProfile>;
  knowledgeByOwnerId: Record<string, KnowledgeRecord[]>;
  beliefsByOwnerId: Record<string, BeliefRecord[]>;
  activeActions: UniversalActionInstance[];
  multiScaleWorld: MultiScaleWorldState;
  causalHistory: CausalRecord[];
  historicalArchives: HistoricalArchiveSlice[];
  continuousStories: ContinuousStoryThread2[];
  arbitrationTraces: ArbitrationTraceEntry[];
  storyletLastTriggeredMonth: Record<string, number>;
  lastTickDurationMs: number;
  lastStageDurationsMs: Record<string, number>;
  migrationRecords: Engine2MigrationRecord[];
  // Phase 11.1 Advanced NPC Intelligence Runtime Sub-State
  cognitionVersion?: string;
  npcInitiatives?: NpcSocialInitiativeRecord[];
  multiActorProposals?: MultiActorProposalRecord[];
  npcPersonalStories2?: NpcPersonalStory2Record[];
  informationPropagationDedup?: Record<string, number>;
  npcInventedSkills?: Array<{
    skillId: string;
    creatorNpcId: string;
    creatorName: string;
    nameTh: string;
    domain: string;
    worldMonth: number;
    researchCost: number;
  }>;
  // Phase 11.2 Infinite Narrative Framework Runtime Sub-State
  infiniteNarrative?: InfiniteNarrativeRuntimeState;
  // Phase 11.3 Living Society & Cultural Simulation Runtime Sub-State
  livingSociety?: LivingSocietyRuntimeState;
  // Phase 11.4 Advanced Career & Professional Life Simulation Runtime Sub-State
  careerSimulation?: AdvancedCareerRuntimeState2;
  // Phase 11.5 Ultimate Power System & Evolution Engine Runtime Sub-State
  ultimatePower?: UltimatePowerRuntimeState2;
  // Phase 11.6 Dynamic Civilization & Era Evolution Runtime Sub-State
  civilization?: CivilizationRuntimeState2;
  // Phase 11.7 Global Economy & Industrial Simulation Runtime Sub-State
  globalEconomy?: GlobalEconomyRuntimeState2;
  // Phase 11.8 Advanced Relationships & Social Intelligence Runtime Sub-State
  relationship3?: RelationshipRuntimeState3;
  // Phase 11.9 Historical Dynasty & Legacy Simulation Runtime Sub-State
  dynasty3?: DynastyRuntimeState3;
  // Phase 12 Narrative Engine 3.0 Runtime Sub-State
  narrative3?: NarrativeEngine3RuntimeState;
}

// =========================================================================
// 13. PHASE 11.2 INFINITE NARRATIVE FRAMEWORK TYPES (Sections 3-44)
// =========================================================================
export type NarrativeFactLayer =
  | 'OBJECTIVE_FACT'
  | 'OBSERVED_FACT'
  | 'REPORTED_INFORMATION'
  | 'BELIEF'
  | 'NARRATIVE_INTERPRETATION';

export type NarrativeFactVerification = 'VERIFIED' | 'UNVERIFIED' | 'RUMOR' | 'DISPROVEN';

export type NarrativeFactVisibility =
  | 'PUBLIC'
  | 'OBSERVERS_ONLY'
  | 'ORGANIZATION'
  | 'HOUSEHOLD'
  | 'PRIVATE'
  | 'PLAYER_ONLY';

export interface NarrativeFactRecord {
  factId: string;
  factType: string;
  layer: NarrativeFactLayer;
  worldId: string;
  worldMonth: number;
  subjectIds: string[];
  objectIds: string[];
  sourceRecordIds: string[];
  knownValue: string | number | boolean;
  summaryTh: string;
  verificationStatus: NarrativeFactVerification;
  visibilityScope: NarrativeFactVisibility;
  validFrom: number;
  validUntil?: number;
}

export type NarrativePriorityTier =
  | 'P0_PENDING_REQUIRED'
  | 'P1_MANDATORY_MILESTONE'
  | 'P2_DUE_CONSEQUENCE'
  | 'P3_URGENT_PERSONAL'
  | 'P4_ACTIVE_STORY'
  | 'P5_GOAL_OPPORTUNITY'
  | 'P6_CONTEXTUAL_OPTIONAL'
  | 'P7_ROUTINE_BACKGROUND';

export type NarrativePacingPhase =
  | 'CALM'
  | 'RECOVERY'
  | 'DEVELOPMENT'
  | 'OPPORTUNITY'
  | 'TENSION'
  | 'TURNING_POINT'
  | 'RESOLUTION'
  | 'AFTERMATH';

export type AdaptiveStoryLengthTier =
  | 'ROUTINE_LOG'
  | 'PERSONAL_UPDATE'
  | 'SIGNIFICANT_EVENT'
  | 'MAJOR_STORY_SCENE'
  | 'LIFE_TURNING_POINT';

export type ContextualOutcomeStatus =
  | 'SUCCESS'
  | 'PARTIAL_SUCCESS'
  | 'FAILURE'
  | 'REJECTED'
  | 'DEFERRED'
  | 'INTERRUPTED'
  | 'CANCELLED';

export type CompositionGrammarElementType =
  | 'KNOWN_NPC'
  | 'ACTIVE_GOAL'
  | 'REAL_OBSTACLE'
  | 'PLAYER_RELEVANT_CAPABILITY'
  | 'FEASIBLE_ASSISTANCE'
  | 'WORLD_CONDITION'
  | 'ORG_VACANCY'
  | 'FAMILY_COMMITMENT'
  | 'HISTORICAL_CALLBACK'
  | 'POWER_MILESTONE';

export interface DeepNarrativeContext {
  contextRevision: number;
  worldId: string;
  worldMonth: number;
  worldType: WorldType;
  worldEra: 'pre_first_gate' | 'post_first_gate' | 'isekai_standard';
  firstGateOpened: boolean;
  player: {
    characterId: string;
    name: string;
    ageMonths: number;
    lifeStage: string;
    race: string;
    locationId: string;
    familyNpcIds: string[];
    careerId: string;
    educationStage: string;
    awakened: boolean;
    blessingOrPowerName: string;
    skills: string[];
    hp: number;
    maxHp: number;
    money: number;
    int: number;
    combat: number;
    charisma: number;
    fame: number;
    focus: MonthlyFocusType;
    activeGoalIds: string[];
    activeCommitmentIds: string[];
  };
  knownNpcs: Array<{
    npcId: string;
    name: string;
    role: NPCRole;
    alive: boolean;
    ageMonths: number;
    relationshipScore: number;
    trust: number;
    sharedMemoryCount: number;
    activeGoalCategories: string[];
    occupation: string;
    archetype?: string;
    careerId?: string;
    wealth: number;
    locationId: string;
    available: boolean;
  }>;
  world: {
    season: MultiScaleWorldState['currentSeason'];
    marketStress: number;
    activeCrisisCount: number;
    orgIds: string[];
    activeTechIds: string[];
    openOpportunityIds: string[];
    worldMainStoryStage: number;
    worldMainStoryStatus: ContinuousStoryThread2['status'];
  };
  narrative: {
    activeArcIds: string[];
    hasPendingDecision: boolean;
    dueConsequenceCount: number;
    recentSemanticFamilies: string[];
    unresolvedCommitmentCount: number;
    pacingPhase: NarrativePacingPhase;
    personalThemeId: PersonalMainStoryThemeId;
  };
}

export interface NarrativeStoryletArchetype2 {
  storyletId: string;
  semanticFamilyId: string;
  scenarioIntent: string;
  storyFunction: string;
  worldScope: WorldType | 'common';
  eraScope: 'any' | 'pre_first_gate' | 'post_first_gate';
  ageScope: {
    minAgeMonths: number;
    maxAgeMonths: number;
    lifeStages?: string[];
  };
  actorRoles: string[];
  requiredFacts: string[];
  forbiddenFacts: string[];
  motivationRequirements: string[];
  locationRequirements: string[];
  knowledgeRequirements: string[];
  grammarSignature: CompositionGrammarElementType[];
  opportunityType: string;
  actionBlueprintIds: string[];
  outcomeContract: {
    allowedOutcomes: ContextualOutcomeStatus[];
    stateDiffDomains: string[];
    producesCausalRecord: boolean;
  };
  followUpRuleIds: string[];
  presentationPolicy: {
    channel: 'CHOICE_POPUP' | 'LIFE_LOG' | 'STORY_JOURNAL';
    priorityTier: NarrativePriorityTier;
    adaptiveLength: AdaptiveStoryLengthTier;
    mandatory?: boolean;
  };
  cooldownPolicy: {
    exactMonths: number;
    semanticMonths: number;
    actorPairMonths: number;
    oneTimeKey?: string;
  };
  titleTemplateTh: string;
  narrativeTemplateTh: string;
  dialogueTemplateTh?: string;
  situationTh: string;
  stakeTh: string;
  arcTemplateId?: string;
}

export interface NarrativeActionBlueprint {
  blueprintId: string;
  intent: string;
  method: string;
  labelTh: string;
  descriptionTh: string;
  actorScope: 'PLAYER' | 'NPC' | 'EITHER';
  targetScope: 'SELF' | 'NPC' | 'ORGANIZATION' | 'PROJECT' | 'WORLD';
  eligibility: {
    minAgeMonths?: number;
    maxAgeMonths?: number;
    minMoney?: number;
    minInt?: number;
    minCombat?: number;
    minCharisma?: number;
    requiresSkill?: string;
    requiresKnownActor?: boolean;
    requiresAwakened?: boolean;
    requiresFirstGateOpened?: boolean;
  };
  resourceCost: {
    money?: number;
    hp?: number;
    stress?: number;
  };
  timeCostMonths: number;
  relevantSkills: string[];
  riskLevel: 'VERY_LOW' | 'LOW' | 'MODERATE' | 'HIGH' | 'VERY_HIGH' | 'EXTREME';
  expectedEffectDomain: string;
  outcomeResolverId: string;
  allowedOutcomes: ContextualOutcomeStatus[];
}

export type OpportunityStatus2 =
  | 'OPEN'
  | 'RESERVED'
  | 'ACCEPTED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'FAILED'
  | 'EXPIRED'
  | 'WITHDRAWN';

export interface NarrativeOpportunityRecord {
  opportunityId: string;
  originRecordIds: string[];
  issuerId: string;
  issuerNameTh: string;
  issuerOrgId?: string;
  opportunityType:
    | 'NPC_COLLABORATION'
    | 'ORG_VACANCY'
    | 'MARKET_DEMAND'
    | 'MENTORSHIP'
    | 'PROJECT_SPECIALIST'
    | 'FAMILY_SUPPORT'
    | 'MISSION_SLOT'
    | 'ACADEMIC_DISCOVERY';
  titleTh: string;
  summaryTh: string;
  targetScope: 'PLAYER' | 'OPEN_POOL' | 'ORGANIZATION' | 'HOUSEHOLD';
  worldScope: WorldType | 'common';
  requiredQualifications: {
    minAgeMonths: number;
    minInt?: number;
    minCombat?: number;
    minMoney?: number;
    requiresAwakened?: boolean;
    requiresFirstGateOpened?: boolean;
  };
  availableResources: {
    budgetMoney: number;
    locationId: string;
  };
  createdWorldMonth: number;
  expiryWorldMonth: number;
  status: OpportunityStatus2;
  acceptedBy?: string;
  alternativeAssigneeId?: string;
  alternativeAssigneeNameTh?: string;
  relatedStoryThreadIds: string[];
  knownByPlayer: boolean;
}

export type DynamicQuestCategory =
  | 'PERSONAL_GOAL'
  | 'RELATIONSHIP_REQUEST'
  | 'CAREER_OPPORTUNITY'
  | 'RESEARCH_PROJECT'
  | 'FAMILY_COMMITMENT'
  | 'ORGANIZATION_ASSIGNMENT'
  | 'BUSINESS_PROJECT'
  | 'WORLD_CRISIS_CONTRIBUTION'
  | 'ADVENTURE_MISSION'
  | 'POWER_DEVELOPMENT';

export type DynamicQuestStatus =
  | 'OPEN'
  | 'ACTIVE'
  | 'COMPLETED'
  | 'FAILED'
  | 'EXPIRED'
  | 'WITHDRAWN';

export interface DynamicQuestRecord {
  questId: string;
  originRecordIds: string[];
  category: DynamicQuestCategory;
  issuerId: string;
  issuerNameTh: string;
  issuerOrgId?: string;
  participantIds: string[];
  titleTh: string;
  objectiveTh: string;
  locationId: string;
  requirements: {
    minAgeMonths: number;
    minInt?: number;
    minCombat?: number;
    requiresAwakened?: boolean;
    requiresFirstGateOpened?: boolean;
    requiredAliveEntityIds: string[];
  };
  resourceCosts: {
    money: number;
    months: number;
  };
  rewardBudget: {
    sourceEntityId: string;
    money: number;
    fameGain?: number;
    skillDomain?: string;
    researchTechId?: string;
  };
  authorityRequired: string;
  availableActionBlueprintIds: string[];
  successCriteriaTh: string;
  failureCriteriaTh: string;
  createdWorldMonth: number;
  expiryWorldMonth: number;
  progress: number;
  status: DynamicQuestStatus;
  knownByPlayer: boolean;
  consequenceRecordIds: string[];
}

export type PersonalMainStoryThemeId =
  | 'THEME_01_FINDING_DREAM'
  | 'THEME_02_EFFORT_GROWTH'
  | 'THEME_03_TALENT_DISCOVERY'
  | 'THEME_04_MASTERY_PATH'
  | 'THEME_05_BUILDING_STABILITY'
  | 'THEME_06_ADVENTURE_DISCOVERY'
  | 'THEME_07_GROWING_FRIENDSHIP'
  | 'THEME_08_BUILDING_FAMILY'
  | 'THEME_09_NEW_BEGINNING'
  | 'THEME_10_ENTREPRENEURSHIP'
  | 'THEME_11_RESEARCH_INNOVATION'
  | 'THEME_12_PASSING_KNOWLEDGE'
  | 'THEME_13_SOCIAL_RESPONSIBILITY'
  | 'THEME_14_OWN_PATH'
  | 'THEME_15_SHIFTING_GOALS'
  | 'THEME_16_LEGACY_FOR_FUTURE';

export interface PersonalMainStoryState {
  characterId: string;
  activeThemeId: PersonalMainStoryThemeId;
  activeThemeTitleTh: string;
  summaryTh: string;
  establishedWorldMonth: number;
  confidenceReasonTh: string;
  evidenceRecordIds: string[];
  themeHistory: Array<{
    themeId: PersonalMainStoryThemeId;
    titleTh: string;
    fromWorldMonth: number;
    toWorldMonth: number;
    shiftReasonTh: string;
  }>;
}

export type StoryArcHorizon = 'SHORT' | 'MEDIUM' | 'LONG' | 'LIFETIME' | 'DYNASTY';

export type StoryArcScope =
  | 'CHARACTER'
  | 'HOUSEHOLD'
  | 'DYNASTY'
  | 'ORGANIZATION'
  | 'REGION'
  | 'WORLD';

export type StoryArcStageName =
  | 'INTRODUCTION'
  | 'OPPORTUNITY'
  | 'COMMITMENT'
  | 'DEVELOPMENT'
  | 'OBSTACLE'
  | 'TURNING_POINT'
  | 'RESOLUTION'
  | 'AFTERMATH';

export type StoryArcStatus2 =
  | 'DORMANT'
  | 'AVAILABLE'
  | 'ACTIVE'
  | 'WAITING'
  | 'BLOCKED'
  | 'RESOLVED'
  | 'FAILED'
  | 'ABANDONED'
  | 'EXPIRED'
  | 'ARCHIVED';

export interface StoryArcStateDef {
  stateId: string;
  stage: StoryArcStageName;
  labelTh: string;
  descriptionTh: string;
  allowedTransitions: Array<{
    toStateId: string;
    approachId: string;
    approachLabelTh: string;
    requiredCondition: string;
    outcomeTag: string;
  }>;
  isTerminal?: boolean;
  resolutionType?: 'RESOLVED' | 'FAILED' | 'ABANDONED';
}

export interface StoryArcTemplate2 {
  arcTemplateId: string;
  worldScope: WorldType | 'common';
  eraScope: 'any' | 'pre_first_gate' | 'post_first_gate';
  horizon: StoryArcHorizon;
  defaultScope: StoryArcScope;
  titleTh: string;
  summaryTh: string;
  minAgeMonths: number;
  maxAgeMonths: number;
  entryRequirements: string[];
  states: StoryArcStateDef[];
  approaches: string[];
  resolutions: string[];
  terminationConditions: string[];
}

export interface StoryArcInstance2 {
  arcId: string;
  arcDefinitionId: string;
  titleTh: string;
  worldId: string;
  scope: StoryArcScope;
  horizon: StoryArcHorizon;
  ownerIds: string[];
  participantIds: string[];
  originRecordIds: string[];
  currentSituationTh: string;
  activeGoals: string[];
  activeObjectives: string[];
  completedObjectives: string[];
  unresolvedConflicts: string[];
  dependencies: string[];
  currentStage: StoryArcStageName;
  currentStateId: string;
  branchHistory: Array<{
    worldMonth: number;
    fromStateId: string;
    toStateId: string;
    approachId: string;
    causeRecordId: string;
    summaryTh: string;
  }>;
  scheduledTransitions: Array<{
    dueWorldMonth: number;
    targetStateId: string;
    reason: string;
  }>;
  status: StoryArcStatus2;
  terminationReason?: string;
  startedWorldMonth: number;
  updatedWorldMonth: number;
  knownByPlayer: boolean;
  committedMoney?: number;
  committedNpcIds?: string[];
  committedTimeSlots?: number;
}

export type CausalHorizon =
  | 'IMMEDIATE'
  | 'SHORT_TERM'
  | 'MEDIUM_TERM'
  | 'LONG_TERM'
  | 'GENERATIONAL';

export interface CausalFollowUpRule {
  ruleId: string;
  triggerIntent: string;
  worldScope: WorldType | 'common';
  horizon: CausalHorizon;
  minDelayMonths: number;
  maxDelayMonths: number;
  linkType: CausalRelationshipType;
  nextRuleIds?: string[];
  requiresAliveActors: boolean;
  requiresOrgActive: boolean;
  resolutionHandlerId: string;
  descriptionTh: string;
  createsCallbackKey?: string;
}

export interface DelayedConsequenceRecord2 {
  consequenceId: string;
  ruleId: string;
  originRecordIds: string[];
  affectedEntityIds: string[];
  earliestWorldMonth: number;
  dueWorldMonth: number;
  expiryWorldMonth?: number;
  requirements: {
    requireAliveActorIds?: string[];
    requireOrgIds?: string[];
    minPlayerMoney?: number;
  };
  cancellationRules: string[];
  resolutionHandlerId: string;
  summaryTh: string;
  status: 'SCHEDULED' | 'RESOLVED' | 'CANCELLED' | 'EXPIRED';
  resolvedWorldMonth?: number;
  resolutionOutcome?: ContextualOutcomeStatus;
  resolvedRecordId?: string;
  idempotencyKey: string;
}

export interface NarrativeCallbackRecord {
  callbackId: string;
  originRecordId: string;
  originWorldMonth: number;
  actorId: string;
  actorNameTh: string;
  callbackType: string;
  summaryTh: string;
  memoryRelevanceScore: number;
  triggeredWorldMonth?: number;
  presentedChannel?: 'LIFE_LOG' | 'CHOICE_POPUP' | 'STORY_JOURNAL';
}

export interface StoryIntersectionPattern {
  patternId: string;
  worldScope: WorldType | 'common';
  titleTh: string;
  storyDomains: [string, string];
  requiredSharedContext: string[];
  conflictType:
    | 'OPPORTUNITY_SYNERGY'
    | 'TIME_CONFLICT'
    | 'RESOURCE_CONFLICT'
    | 'GOAL_DIVERGENCE'
    | 'AUTHORITY_CONSTRAINT';
  resolutionBlueprintIds: string[];
  summaryTemplateTh: string;
}

export interface StoryIntersectionInstance {
  intersectionId: string;
  patternId: string;
  titleTh: string;
  involvedArcIds: string[];
  sharedActorIds: string[];
  sharedResourceKey?: string;
  worldMonth: number;
  conflictType: StoryIntersectionPattern['conflictType'];
  summaryTh: string;
  status: 'ACTIVE' | 'RESOLVED' | 'DEFERRED';
  resolutionNoteTh?: string;
  originRecordIds: string[];
}

export type PlayerWorldStoryRole =
  | 'UNAWARE'
  | 'OBSERVER'
  | 'CIVILIAN'
  | 'SUPPORTER'
  | 'CONTRIBUTOR'
  | 'SPECIALIST'
  | 'OPPONENT'
  | 'NEGOTIATOR'
  | 'LEADER';

export interface WorldAftermathRecord {
  aftermathId: string;
  worldStoryThreadId: string;
  worldType: WorldType;
  resolutionMode:
    | 'DIPLOMATIC'
    | 'MILITARY'
    | 'RESEARCH_CONTAINMENT'
    | 'COALITION'
    | 'STABILIZED';
  titleTh: string;
  startedWorldMonth: number;
  durationMonths: number;
  remainingMonths: number;
  responsibleOrgId: string;
  committedBudget: number;
  affectedRegionIds: string[];
  effectsAppliedTh: string[];
  status: 'ACTIVE' | 'COMPLETED';
  originRecordIds: string[];
}

export interface LifeChapterRecord2 {
  chapterId: string;
  characterId: string;
  chapterIndex: number;
  titleTh: string;
  startWorldMonth: number;
  endWorldMonth?: number;
  boundaryReason: string;
  themeId: PersonalMainStoryThemeId;
  importantRecordIds: string[];
  relatedActorIds: string[];
  majorDecisions: string[];
  actualAchievements: string[];
  unresolvedGoals: string[];
}

export interface StoryJournalCard2 {
  cardId: string;
  titleTh: string;
  knownOriginTh: string;
  involvedActorNamesTh: string[];
  latestEventTh: string;
  currentStatusTh: string;
  availableActionsTh: string[];
  deadlineTextTh?: string;
  worldMonth: number;
}

export interface DynamicStoryJournalReadModel {
  generatedAtWorldMonth: number;
  personalMainStory: PersonalMainStoryState;
  categories: {
    myLifeStory: StoryJournalCard2[];
    ongoingStories: StoryJournalCard2[];
    importantPeople: StoryJournalCard2[];
    openOpportunities: StoryJournalCard2[];
    projectsAndQuests: StoryJournalCard2[];
    commitments: StoryJournalCard2[];
    unresolvedSituations: StoryJournalCard2[];
    completedStories: StoryJournalCard2[];
    worldHistory: StoryJournalCard2[];
  };
}

export interface NarrativeDiagnosticTrace {
  traceId: string;
  domainEventId: string;
  originAction: string;
  worldMonth: number;
  characterAgeMonths: number;
  scenarioFamily: string;
  storyletId?: string;
  storyThreadId?: string;
  candidateSources: string[];
  boundActorIds: string[];
  eligibilityResult: 'ELIGIBLE' | 'REJECTED';
  eligibilityReasons: string[];
  knowledgeVisibility: 'VISIBLE' | 'PARTIAL' | 'RESTRICTED';
  noveltyResult:
    | 'NOVEL'
    | 'BLOCKED_EXACT'
    | 'BLOCKED_SEMANTIC'
    | 'BLOCKED_ACTOR_PAIR'
    | 'BLOCKED_INTENT'
    | 'BLOCKED_FUNCTION';
  cooldownResult: 'CLEAR' | 'COOLDOWN_ACTIVE';
  decisionBudgetStatus: 'WITHIN_BUDGET' | 'BUDGET_EXHAUSTED' | 'EXEMPT_MANDATORY';
  arbitrationResult: 'SELECTED' | 'DEFERRED' | 'LOG_ONLY' | 'REJECTED';
  presentationChannel: 'CHOICE_POPUP' | 'LIFE_LOG' | 'STORY_JOURNAL' | 'NONE';
  resolutionRecordId?: string;
  followUpIds: string[];
}

export interface NarrativeCompilerIssue {
  severity: 'ERROR' | 'WARNING';
  code: string;
  targetId: string;
  message: string;
}

export interface NarrativeCompilerReport {
  valid: boolean;
  counts: {
    storyletsTotal: number;
    storyletsCommon: number;
    storyletsIsekai: number;
    storyletsHunter: number;
    storyArcsTotal: number;
    storyArcsCommon: number;
    storyArcsIsekai: number;
    storyArcsHunter: number;
    actionBlueprints: number;
    followUpRules: number;
    npcPersonalStoryTemplates: number;
    intersectionPatterns: number;
  };
  errors: NarrativeCompilerIssue[];
  warnings: NarrativeCompilerIssue[];
}

export interface StoryAuthoringPreviewResult {
  contextSummary: DeepNarrativeContext;
  eligibleStorylets: Array<{
    storyletId: string;
    semanticFamilyId: string;
    titleTh: string;
    boundActorIds: string[];
    feasibleBlueprintIds: string[];
    affectedArcIds: string[];
  }>;
  rejectedStorylets: Array<{
    storyletId: string;
    reasons: string[];
  }>;
  activeIntersections: StoryIntersectionInstance[];
}

export interface InfiniteNarrativeRuntimeState {
  popupCursor?: number;
  narrativeVersion: string;
  facts: NarrativeFactRecord[];
  opportunities: NarrativeOpportunityRecord[];
  dynamicQuests: DynamicQuestRecord[];
  personalMainStory: PersonalMainStoryState;
  storyArcs: StoryArcInstance2[];
  archivedStoryArcs: StoryArcInstance2[];
  delayedConsequences: DelayedConsequenceRecord2[];
  callbacks: NarrativeCallbackRecord[];
  intersections: StoryIntersectionInstance[];
  worldAftermaths: WorldAftermathRecord[];
  lifeChapters: LifeChapterRecord2[];
  playerWorldStoryRole: PlayerWorldStoryRole;
  pacingPhase: NarrativePacingPhase;
  semanticHistory: Array<{
    worldMonth: number;
    storyletId: string;
    semanticFamilyId: string;
    scenarioIntent: string;
    storyFunction: string;
    actorIds: string[];
    outcomeStructure: string;
  }>;
  oneTimeKeysTriggered: string[];
  diagnostics: NarrativeDiagnosticTrace[];
  legacyRecords: Array<{
    legacyId: string;
    ancestorCharacterId: string;
    ancestorName: string;
    worldMonth: number;
    legacyType: 'ACADEMY_FOUNDED' | 'RESEARCH_MANUAL' | 'BUSINESS_ESTATE' | 'COMMUNITY_HONOR' | 'GUILD_LEGACY';
    titleTh: string;
    originRecordIds: string[];
    taughtToNpcIds: string[];
    accessibleLocationId?: string;
  }>;
  nextSequence: number;
}

export interface SimulationReadModel {
  worldId: string;
  worldType: WorldType;
  worldMonth: number;
  stateRevision: number;
  characterId: string;
  characterName: string;
  ageMonths: number;
  alive: boolean;
  money: number;
  currentFocus: MonthlyFocusType;
  speedMultiplier: SpeedMultiplier;
  hasPendingEvent: boolean;
  pendingEvent: ActiveEventInstance | null;
  activeStoryThreadsCount: number;
  causalRecordsCount: number;
  npcCount: number;
  worldSeason: MultiScaleWorldState['currentSeason'];
  diagnostics: Engine2DiagnosticsSnapshot;
}

export interface NewWorldInitParams {
  worldType: WorldType;
  seed?: number | string;
  customName?: string;
  preferredGender?: Gender;
}

// =========================================================================
// 14. PHASE 11.3 LIVING SOCIETY & CULTURAL SIMULATION TYPES (Sections 3-56)
// =========================================================================
export type RegionalLifestyleType2 =
  | 'RURAL'
  | 'URBAN'
  | 'ACADEMIC'
  | 'INDUSTRIAL'
  | 'TRADE_CENTER'
  | 'FRONTIER';

export type SettlementDevelopmentTier2 =
  | 'GROWING_SETTLEMENT'
  | 'STABLE_SETTLEMENT'
  | 'DECLINING_SETTLEMENT'
  | 'REGIONAL_TRADE_CENTER'
  | 'ACADEMIC_CENTER'
  | 'INDUSTRIAL_CENTER';

export type InstitutionLifecycleStatus2 =
  | 'PROPOSED'
  | 'APPROVED'
  | 'FUNDED'
  | 'UNDER_CONSTRUCTION'
  | 'OPERATIONAL'
  | 'SUSPENDED'
  | 'CLOSED';

export type CommunityProjectStatus2 =
  | 'PROPOSED'
  | 'APPROVED'
  | 'FUNDED'
  | 'UNDER_CONSTRUCTION'
  | 'OPERATIONAL'
  | 'SUSPENDED'
  | 'CLOSED';

export type HousingTenureType2 =
  | 'FAMILY_HOME'
  | 'RENTAL_HOUSING'
  | 'OWNED_HOUSING'
  | 'STUDENT_ACCOMMODATION'
  | 'ORGANIZATION_ACCOMMODATION'
  | 'TEMPORARY_RESIDENCE'
  | 'RETIREMENT_HOUSING';

export type SocialReputationScope2 =
  | 'FAMILY'
  | 'COMMUNITY'
  | 'SCHOOL'
  | 'PROFESSIONAL_FIELD'
  | 'PROFESSION_DOMAIN'
  | 'ORGANIZATION'
  | 'CITY'
  | 'REGION'
  | 'NATION'
  | 'WORLD';

export type HunterSocialTransitionStage2 =
  | 'PRE_FIRST_GATE'
  | 'PRE_GATE_CIVILIAN'
  | 'INITIAL_DISCOVERY'
  | 'SOCIAL_RESPONSE'
  | 'INSTITUTIONAL_RESPONSE'
  | 'PROFESSIONAL_DEVELOPMENT'
  | 'ECONOMIC_ADAPTATION'
  | 'LONG_TERM_INTEGRATION'
  | 'STAGE_1_INITIAL_SHOCK'
  | 'STAGE_2_EMERGENCY_RESPONSE'
  | 'STAGE_3_INSTITUTIONALIZATION'
  | 'STAGE_4_NEW_SOCIAL_EQUILIBRIUM'
  | 'GATE_ERA_INTEGRATED';

export type SocialNormStance2 =
  | 'EMBRACE'
  | 'ADAPT'
  | 'QUESTION'
  | 'PARTIAL_KEEP'
  | 'ADVOCATE_REFORM';

export interface LanguageProfileDefinition2 {
  languageId: string;
  worldScope: WorldType | 'common';
  nameTh: string;
  isLinguaFranca: boolean;
  linkedSkillId: string;
  regionalAssociationIds: string[];
  academicTermTier: number;
  communicationStyleTh: string;
}

export interface SocialNormDefinition2 {
  normId: string;
  worldScope: WorldType | 'common';
  nameTh: string;
  descriptionTh: string;
  domain: 'FAMILY' | 'EDUCATION' | 'WORK' | 'COMMUNITY' | 'HONOR' | 'AUTHORITY';
  valueTraitAlignment: string;
}

export interface CulturalPracticeDefinition2 {
  practiceId: string;
  worldScope: WorldType | 'common';
  nameTh: string;
  descriptionTh: string;
  originCultureId: string;
  category: 'CEREMONY' | 'EDUCATION' | 'CRAFT' | 'FAMILY' | 'CUISINE' | 'CIVIC' | 'SCHOLARLY' | 'COMMERCE';
  diffusionResistance: number; // 0-100
  minKnowledgeRequirement?: number;
  requiresPostFirstGate?: boolean;
}

export interface BeliefDefinition2 {
  beliefId: string;
  worldScope: WorldType | 'common';
  nameTh: string;
  loreDescriptionTh: string;
  associatedInstitutionTypeIds: string[];
  practiceIds: string[];
  festivalIds: string[];
  communityActivityTh: string;
  knowledgeRequirements: number;
  grantsFreePower: false; // Invariant: belief NEVER grants free supernatural power
}

export interface CultureDefinition2 {
  cultureId: string;
  worldScope: WorldType;
  nameTh: string;
  historicalOriginsTh: string;
  regionalAssociations: string[];
  namingProfileId: NamingCultureId;
  languageProfileIds: string[];
  socialNormIds: string[];
  traditionalPracticeIds: string[];
  festivalDefinitionIds: string[];
  institutionalTraditions: string[];
  familyCustomsTh: string;
  communicationStylesTh: string;
  culturalKnowledgeIds: string[];
  blessingPresentationTh?: string; // Isekai culture-flavored presentation (always routes to single blessing handler)
  version: string;
}

export interface FestivalDefinition2 {
  festivalId: string;
  worldScope: WorldType | 'common';
  cultureId: string;
  regionScope: 'LOCAL' | 'REGIONAL' | 'WORLD';
  nameTh: string;
  monthOfYear: number; // 1..12 matching World Clock
  requiredInstitutionTypes: string[];
  requiredResources: Record<string, number>;
  activityDescriptionsTh: string[];
  socialPurposeTh: string;
  minAgeMonths: number;
  requiresPostFirstGate?: boolean;
  occurrenceScope: 'ANNUAL' | 'BIENNIAL';
}

export interface CommunityArchetypeDefinition2 {
  archetypeId: string;
  worldScope: WorldType | 'common';
  nameTh: string;
  communityKind:
    | 'VILLAGE'
    | 'URBAN_NEIGHBORHOOD'
    | 'TRADE_DISTRICT'
    | 'AGRICULTURAL'
    | 'CRAFTSMAN'
    | 'ACADEMIC'
    | 'ARTS'
    | 'HOBBY'
    | 'PROFESSIONAL'
    | 'GUILD_LINKED'
    | 'ELDER'
    | 'MIGRANT_NETWORK';
  sharedInterests: string[];
  availableActivitiesTh: string[];
  preferredLifestyle: RegionalLifestyleType2;
  requiresPostFirstGate?: boolean;
}

export interface SocialInstitutionTypeDefinition2 {
  institutionTypeId: string;
  worldScope: WorldType | 'common';
  nameTh: string;
  category:
    | 'EDUCATION'
    | 'HEALTHCARE'
    | 'RESEARCH'
    | 'COMMERCE'
    | 'COMMUNITY'
    | 'BELIEF'
    | 'PROFESSIONAL'
    | 'MAGIC_ACADEMY'
    | 'HUNTER_SERVICE'
    | 'CHARITY';
  defaultCapacity: number;
  minAgeMonths: number;
  baseTuitionOrFee: number;
  durationMonths: number;
  curriculumSkills: string[];
  certificationTh?: string;
  requiresPostFirstGate?: boolean;
  serviceContribution: {
    education?: number;
    healthcare?: number;
    infrastructure?: number;
    safety?: number;
    research?: number;
  };
}

export interface CommunityProjectTemplate2 {
  templateId: string;
  worldScope: WorldType | 'common';
  nameTh: string;
  descriptionTh: string;
  targetInstitutionTypeId?: string;
  improvesService?: 'education' | 'healthcare' | 'infrastructure' | 'transportation' | 'safety' | 'community' | 'research';
  requiredBudget: number;
  durationMonths: number;
  maintenanceMonthlyCost: number;
  requiresPostFirstGate?: boolean;
}

export interface SocialMobilityPathwayDefinition2 {
  pathwayId: string;
  worldScope: WorldType | 'common';
  nameTh: string;
  channel:
    | 'EDUCATION'
    | 'CAREER_PROGRESSION'
    | 'PROFESSIONAL_QUALIFICATION'
    | 'BUSINESS_DEVELOPMENT'
    | 'PUBLIC_SERVICE'
    | 'RESEARCH_ACHIEVEMENT'
    | 'ORGANIZATION_LEADERSHIP'
    | 'LEGAL_APPOINTMENT'
    | 'INHERITANCE'
    | 'COMMUNITY_CONTRIBUTION'
    | 'POWER_DEVELOPMENT';
  descriptionTh: string;
  requirements: {
    minAgeMonths: number;
    minInt?: number;
    minCharisma?: number;
    minMoney?: number;
    requiresInstitutionTypeId?: string;
    requiresPostFirstGate?: boolean;
    requiresPower?: boolean;
  };
  expectedDurationMonths: number;
  targetDimension: keyof MultidimensionalSocialStatus2;
  targetDelta: number;
}

export interface RegionalSocietyProfileTemplate2 {
  profileTemplateId: string;
  worldScope: WorldType;
  regionKeyPattern: string;
  nameTh: string;
  defaultLifestyle: RegionalLifestyleType2;
  dominantCultureIds: string[];
  minorityCultureIds: string[];
  languageProfileIds: string[];
  startingInstitutionTypeIds: string[];
  startingCommunityArchetypeIds: string[];
  startingSocialNormIds: string[];
  initialUrbanization: number; // 0-100
  initialHousingSupply: number;
  initialCostOfLivingFactor: number;
}

export interface MultidimensionalSocialStatus2 {
  economicStatus: number; // 0-100
  legalStatus: string; // e.g. 'สามัญชน', 'พลเมือง', 'ขุนนางแต่งตั้ง', 'ผู้ประกอบวิชาชีพรับรอง'
  legalTitleAuthorityId?: string;
  professionalStatus: number; // 0-100
  educationalStatus: number; // 0-100
  politicalAuthority: number; // 0-100 (STRICTLY appointed/institutional, NEVER auto from money or Hunter Rank!)
  socialPrestige: number; // 0-100
  networkAccess: number; // 0-100
}

export interface ActorCulturalIdentity2 {
  actorId: string;
  birthCultureId: string;
  familyCultureId: string;
  localCultureId: string;
  namingCultureId: NamingCultureId;
  parentCultureIds: NamingCultureId[];
  isMulticulturalHousehold: boolean;
  multiculturalProvenanceTh?: string;
  adoptedPracticeIds: string[];
  knownLanguageIds: string[];
  culturalAffiliations: Array<{ cultureId: string; familiarity: number }>;
  beliefId: string | 'SECULAR_NONE';
  personalNormStances: Record<string, SocialNormStance2>;
  personalValueWeights: Record<string, number>; // Derived from individual personality + experience, NEVER fixed by culture!
  currentResidenceRegionId?: string;
}

export interface HouseholdOriginRecord2 {
  characterId: string;
  homeRegionId: string;
  homeRegionNameTh: string;
  householdWealthBand: 'LOW' | 'MODEST' | 'COMFORTABLE' | 'AFFLUENT';
  householdMonthlyIncome: number;
  housingTenure: HousingTenureType2;
  familyOccupationsTh: string[];
  familyEducationHistoryTh: string;
  culturalBackgroundId: string;
  socialNetworkContactIds: string[];
  currentObligationsTh: string[];
  livingEnvironmentTh: string;
  accessibleInstitutionIdsAtBirth: string[];
  familyKnowledgeDomains: string[];
}

export interface CommunityInstance2 {
  communityId: string;
  archetypeId: string;
  nameTh: string;
  locationId: string;
  regionNameTh: string;
  leaderId: string | null;
  memberIds: string[];
  aggregateMemberCount: number;
  sharedInterests: string[];
  availableActivitiesTh: string[];
  communityResources: number;
  institutionIds: string[];
  activeProjectIds: string[];
  communityTrust: number; // 0-100
  socialParticipation: number; // 0-100
  historicalRecordIds: string[];
  foundedWorldMonth: number;
}

export interface SocialInstitutionInstance2 {
  institutionId: string;
  organizationId: string;
  institutionTypeId: string;
  nameTh: string;
  locationId: string;
  regionNameTh: string;
  admissionRules: {
    minAgeMonths: number;
    minInt?: number;
    tuitionFee: number;
    requiresPostFirstGate?: boolean;
  };
  capacity: number;
  enrolledActorIds: string[];
  aggregateEnrolledCount: number;
  staffIds: string[];
  operatingResources: number;
  funding: number;
  qualityScore: number; // 0-100 derived from staff, funding, maintenance
  availableProgramsTh: string[];
  curriculumSkills: string[];
  activeProjectIds: string[];
  lifecycleStatus: InstitutionLifecycleStatus2;
  openedWorldMonth: number;
}

export interface CommunityProjectInstance2 {
  projectId: string;
  templateId: string;
  nameTh: string;
  locationId: string;
  ownerEntityId: string;
  authorityOrgId: string;
  requiredBudget: number;
  fundedBudget: number;
  participantIds: string[];
  progress: number; // 0-100
  durationMonths: number;
  elapsedMonths: number;
  maintenanceMonthlyCost: number;
  status: CommunityProjectStatus2;
  targetInstitutionTypeId?: string;
  improvesService?: CommunityProjectTemplate2['improvesService'];
  createdInstitutionId?: string;
  createdWorldMonth: number;
  completedWorldMonth?: number;
  originRecordId: string;
}

export interface ScholarshipRecord2 {
  scholarshipId: string;
  titleTh: string;
  issuerId: string;
  institutionId: string;
  locationId: string;
  fundingSourceOrgId: string;
  reservedBudget: number;
  grantAmountPerRecipient: number;
  availablePlaces: number;
  awardedRecipientIds: string[];
  applicantIds: string[];
  eligibility: {
    minAgeMonths: number;
    maxAgeMonths: number;
    minInt: number;
    maxPlayerMoney?: number;
  };
  applicationCloseMonth: number;
  benefitsTh: string;
  commitmentsTh: string;
  status: 'OPEN' | 'EVALUATING' | 'AWARDED' | 'CLOSED' | 'EXHAUSTED';
  createdWorldMonth: number;
}

export type PopulationAgeBand2 = 'CHILD_0_11' | 'YOUTH_12_17' | 'YOUNG_ADULT_18_34' | 'ADULT_35_59' | 'ELDER_60_PLUS';

export interface PopulationCohortRecord2 {
  populationCohortId: string;
  regionId: string;
  ageBand: PopulationAgeBand2;
  speciesId: string;
  populationCount: number;
  educationDistribution: { basic: number; vocational: number; higher: number };
  employmentDistribution: { primary: number; craft: number; service: number; scholarly: number; unassigned: number };
  householdCount: number;
  culturalAffiliationShares: Record<string, number>;
}

export interface PopulationConservationLedger2 {
  regionId: string;
  initialCohortPopulation: number;
  totalBirths: number;
  totalDeaths: number;
  totalMigratedIn: number;
  totalMigratedOut: number;
  totalPromotedToNamed: number;
  totalDemotedFromNamed: number;
  lastVerifiedMonth: number;
}

export interface MigrationRecord2 {
  migrationId: string;
  actorOrCohortId: string;
  isCohortMigration: boolean;
  migrantCount: number;
  originRegionId: string;
  destinationRegionId: string;
  reason:
    | 'EDUCATION_OPPORTUNITY'
    | 'CAREER_OPPORTUNITY'
    | 'FAMILY'
    | 'HOUSING'
    | 'BUSINESS_OPPORTUNITY'
    | 'PUBLIC_SERVICES'
    | 'SAFETY'
    | 'PERSONAL_GOALS'
    | 'CULTURAL_INTEREST'
    | 'RETIREMENT';
  startWorldMonth: number;
  arrivalWorldMonth: number;
  status: 'IN_TRANSIT' | 'COMPLETED' | 'CANCELLED';
  resourceCostMoney: number;
  historicalRecordIds: string[];
}

export interface HousingRecord2 {
  housingId: string;
  ownerOrResidentId: string;
  locationId: string;
  tenureType: HousingTenureType2;
  capacity: number;
  monthlyRentOrMaintenance: number;
  ownershipAssetId?: string;
  establishedWorldMonth: number;
}

export interface ScopedReputationRecord2 {
  reputationKey: string; // `${subjectId}::${scope}::${scopeEntityId}`
  subjectId: string;
  scope: SocialReputationScope2;
  scopeEntityId: string;
  scopeLabelTh: string;
  dimensions: {
    reliability: number;
    professionalCompetence: number;
    communityContribution: number;
    leadership: number;
    trustworthiness: number;
    publicRecognition: number;
  };
  knownAchievementsTh: string[];
  knownIncidentsTh: string[];
  sourceRecordIds: string[];
  lastUpdatedMonth: number;
}

export interface RegionalPublicOpinionRecord2 {
  opinionId: string;
  regionId: string;
  topicKey:
    | 'PUBLIC_SERVICES'
    | 'EDUCATION_ACCESS'
    | 'ECONOMIC_POLICY'
    | 'TECH_CHANGE'
    | 'ORG_TRUST'
    | 'HUNTER_ROLE'
    | 'MAGIC_USE'
    | 'COMMUNITY_DEV';
  topicLabelTh: string;
  supportPct: number; // sums to 100 with neutralPct + opposePct
  neutralPct: number;
  opposePct: number;
  lastCauseSummaryTh: string;
  lastUpdatedMonth: number;
}

export interface CulturalPracticePrevalence2 {
  practiceId: string;
  originCultureId: string;
  prevalenceByRegionId: Record<string, number>; // 0-100
  adoptionHistory: Array<{ worldMonth: number; regionId: string; reasonTh: string }>;
}

export interface SocialInitiativeRecord2 {
  initiativeId: string;
  regionId: string;
  titleTh: string;
  objectiveTh: string;
  originRecordId: string;
  participantIds: string[];
  committedResources: number;
  requiredResources: number;
  publicSupportPct: number;
  authorityOrgId: string;
  proposedPolicyKey: string;
  status: 'PROPOSED' | 'NEGOTIATING' | 'ADOPTED' | 'REJECTED' | 'STALLED';
  createdWorldMonth: number;
  resolvedWorldMonth?: number;
  actualOutcomeTh?: string;
}

export interface SocialMobilityProgressRecord2 {
  key: string; // `${actorId}::${pathwayId}`
  actorId: string;
  pathwayId: string;
  progress: number; // 0-100
  startedWorldMonth: number;
  completedWorldMonth?: number;
  status: 'ACTIVE' | 'COMPLETED' | 'BLOCKED';
}

export interface HunterSocialTransitionState2 {
  stage: HunterSocialTransitionStage2;
  firstGateOpened?: boolean;
  firstGateWorldMonth: number | null;
  stageEnteredWorldMonth: number;
  gateResearchCompletedCount: number;
  postGateInstitutionCount: number;
  historyLogTh: Array<{ worldMonth: number; stage: HunterSocialTransitionStage2; noteTh: string }>;
}

export interface HistoricalCulturalRecord2 {
  recordId: string;
  worldMonth: number;
  regionId: string;
  category:
    | 'CULTURE_DIFFUSION'
    | 'INSTITUTION_LIFECYCLE'
    | 'COMMUNITY_PROJECT'
    | 'MIGRATION_WAVE'
    | 'FESTIVAL'
    | 'SCHOLARSHIP'
    | 'SOCIAL_INITIATIVE'
    | 'SOCIAL_TRANSITION'
    | 'SETTLEMENT_DEVELOPMENT';
  summaryTh: string;
  actorIds: string[];
  originRecordId?: string;
}

export interface RegionalSocietyProfileRuntime2 {
  regionId: string;
  regionNameTh: string;
  lifestyleType: RegionalLifestyleType2;
  developmentTier: SettlementDevelopmentTier2;
  dominantCultureIds: string[];
  minorityCultureIds: string[];
  languageProfileIds: string[];
  institutionIds: string[];
  communityIds: string[];
  activeSocialNormIds: string[];
  urbanizationLevel: number; // 0-100 derived
  educationAccess: number; // 0-100 derived ONLY from real OPERATIONAL education institutions + staff + capacity + transit!
  healthcareAccess: number; // 0-100 derived ONLY from real OPERATIONAL healthcare institutions + capacity + transit!
  infrastructureAccess: number; // 0-100 derived from completed projects + market supply + transit
  transportAccess: number; // 0-100
  safetyAccess: number; // 0-100
  housingCapacity: number;
  housingOccupancy: number;
  costOfLivingIndex: number;
  occupationalDistribution: {
    primary: number;
    craft: number;
    service: number;
    scholarly: number;
    specialized: number;
  };
  socialMobilityIndex: number; // 0-100 derived
  derivedIndicators: {
    communityTrust: number;
    institutionalConfidence: number;
    serviceSatisfaction: number;
    socialParticipation: number;
    economicPressure: number;
    socialTension: number;
  };
  historicalRecordIds: string[];
  activeSocialChangesTh: string[];
}

export interface SocietyDiagnosticTrace2 {
  traceId: string;
  worldMonth: number;
  subsystem: string;
  summaryTh: string;
  entityIds: string[];
}

export interface LivingSocietyRuntimeState {
  societyVersion: string;
  regionalProfilesById: Record<string, RegionalSocietyProfileRuntime2>;
  communitiesById: Record<string, CommunityInstance2>;
  institutionsById: Record<string, SocialInstitutionInstance2>;
  communityProjectsById: Record<string, CommunityProjectInstance2>;
  scholarshipsById: Record<string, ScholarshipRecord2>;
  populationCohortsById: Record<string, PopulationCohortRecord2>;
  populationLedgerByRegionId: Record<string, PopulationConservationLedger2>;
  migrationsById: Record<string, MigrationRecord2>;
  housingByOwnerId: Record<string, HousingRecord2>;
  culturalIdentitiesByActorId: Record<string, ActorCulturalIdentity2>;
  socialStatusByActorId: Record<string, MultidimensionalSocialStatus2>;
  householdOriginByCharacterId: Record<string, HouseholdOriginRecord2>;
  scopedReputationsByKey: Record<string, ScopedReputationRecord2>;
  publicOpinionsByRegionId: Record<string, RegionalPublicOpinionRecord2[]>;
  culturalDiffusionByPracticeId: Record<string, CulturalPracticePrevalence2>;
  festivalHistoryKeys: string[];
  socialInitiativesById: Record<string, SocialInitiativeRecord2>;
  socialMobilityProgressByKey: Record<string, SocialMobilityProgressRecord2>;
  hunterTransitionState?: HunterSocialTransitionState2;
  hunterTransition?: HunterSocialTransitionState2;
  historicalCulturalRecords: HistoricalCulturalRecord2[];
  archivedSocialHistory: HistoricalCulturalRecord2[];
  diagnostics: SocietyDiagnosticTrace2[];
  migrationOriginNote?: string;
  nextSequence: number;
}

export interface WorldAndSocietyReadModel2 {
  worldMonth: number;
  currentRegionId: string;
  currentRegionNameTh: string;
  currentRegionProfile: RegionalSocietyProfileRuntime2 | null;
  allKnownRegions: Array<{
    regionId: string;
    regionNameTh: string;
    lifestyleType: RegionalLifestyleType2;
    developmentTier: SettlementDevelopmentTier2;
    educationAccess: number;
    healthcareAccess: number;
    infrastructureAccess: number;
    populationTotal: number;
    travelCostMoney: number;
    travelMonths: number;
    isCurrent: boolean;
  }>;
  lifestyleSummaryTh: string;
  communities: CommunityInstance2[];
  educationInstitutions: SocialInstitutionInstance2[];
  otherInstitutions: SocialInstitutionInstance2[];
  activeProjects: CommunityProjectInstance2[];
  openScholarships: ScholarshipRecord2[];
  upcomingFestivals: Array<{
    festivalId: string;
    nameTh: string;
    monthOfYear: number;
    socialPurposeTh: string;
    canParticipateThisMonth: boolean;
    alreadyParticipatedThisYear: boolean;
  }>;
  accessibleMobilityPathways: Array<{
    pathwayId: string;
    nameTh: string;
    channel: SocialMobilityPathwayDefinition2['channel'];
    descriptionTh: string;
    progress: number;
    eligibleNow: boolean;
    reasonTh: string;
  }>;
  knownCultures: Array<{
    cultureId: string;
    nameTh: string;
    historicalOriginsTh: string;
    familiarity: number;
    familyCustomsTh: string;
  }>;
  publicOpinions: RegionalPublicOpinionRecord2[];
  localHistory: HistoricalCulturalRecord2[];
  hunterTransitionStageTh?: string;
}

export interface SocialProfileReadModel2 {
  characterId: string;
  homeRegionNameTh: string;
  currentRegionNameTh: string;
  familySummaryTh: string;
  culturalBackgroundTh: string;
  educationSummaryTh: string;
  careerSummaryTh: string;
  languagesAndKnowledgeTh: string[];
  communityMembershipsTh: string[];
  legalStatusTh: string;
  knownReputationsTh: Array<{ scopeLabelTh: string; highlightTh: string }>;
  organizationRolesTh: string[];
  migrationHistoryTh: string[];
}

// =========================================================================
// 15. PHASE 11.4 — ADVANCED CAREER & PROFESSIONAL LIFE SIMULATION (Sections 3-58)
// =========================================================================

export type OccupationFamilyId2 =
  // COMMON PROFESSION FAMILIES (13)
  | 'COMMON_EDUCATION'
  | 'COMMON_RESEARCH'
  | 'COMMON_HEALTHCARE'
  | 'COMMON_CRAFTSMANSHIP'
  | 'COMMON_COMMERCE'
  | 'COMMON_AGRICULTURE'
  | 'COMMON_ENGINEERING'
  | 'COMMON_ADMINISTRATION'
  | 'COMMON_ARTS_AND_CULTURE'
  | 'COMMON_PUBLIC_SERVICE'
  | 'COMMON_TRANSPORTATION'
  | 'COMMON_HOSPITALITY'
  | 'COMMON_INDEPENDENT'
  // ISEKAI PROFESSION FAMILIES (10)
  | 'ISEKAI_MAGIC'
  | 'ISEKAI_ALCHEMY'
  | 'ISEKAI_ADVENTURING'
  | 'ISEKAI_KNIGHT_DEFENSE'
  | 'ISEKAI_MAGICAL_CRAFTSMANSHIP'
  | 'ISEKAI_ENCHANTMENT'
  | 'ISEKAI_HEALING_ARTS'
  | 'ISEKAI_ANCIENT_KNOWLEDGE'
  | 'ISEKAI_MERCHANT_NETWORKS'
  | 'ISEKAI_KINGDOM_ADMINISTRATION'
  // HUNTER PROFESSION FAMILIES (10)
  | 'HUNTER_OPERATIONS'
  | 'HUNTER_GATE_RESEARCH'
  | 'HUNTER_SUPPORT'
  | 'HUNTER_GATE_ENGINEERING'
  | 'HUNTER_DIMENSIONAL_MATERIALS'
  | 'HUNTER_EQUIPMENT'
  | 'HUNTER_GUILD_ADMINISTRATION'
  | 'HUNTER_GATE_SAFETY'
  | 'HUNTER_AWAKENING_RESEARCH'
  | 'HUNTER_POST_GATE_INDUSTRY';

export type CareerGameplayLoopType2 =
  | 'RESEARCH_LOOP'
  | 'CRAFTING_LOOP'
  | 'COMMERCE_LOOP'
  | 'HUNTER_LOOP'
  | 'EDUCATION_LOOP'
  | 'HEALTHCARE_LOOP'
  | 'AGRICULTURE_LOOP'
  | 'ARTS_CULTURE_LOOP'
  | 'ENGINEERING_LOOP'
  | 'TRANSPORTATION_LOOP'
  | 'ADMINISTRATION_LOOP';

export type CareerEntryRouteType2 =
  | 'FORMAL_EDUCATION'
  | 'APPRENTICESHIP'
  | 'PROFESSIONAL_EXAMINATION'
  | 'QUALIFICATION_RECOGNITION'
  | 'MENTOR_RECOMMENDATION'
  | 'WORK_EXPERIENCE'
  | 'ORGANIZATION_RECRUITMENT'
  | 'INDEPENDENT_PRACTICE'
  | 'BUSINESS_FOUNDING'
  | 'LEGAL_APPOINTMENT'
  | 'INHERITANCE_OF_ELIGIBLE_POSITION';

export type ProfessionalReputationDomain2 =
  | 'ACADEMIC'
  | 'CRAFTSMANSHIP'
  | 'BUSINESS'
  | 'HUNTER'
  | 'TEACHING'
  | 'MEDICAL'
  | 'PUBLIC_SERVICE';

export type ProfessionalPerformanceDimension2 =
  | 'workQuality'
  | 'taskCompletion'
  | 'reliability'
  | 'professionalKnowledge'
  | 'teamContribution'
  | 'resourceEfficiency'
  | 'innovation'
  | 'serviceQuality'
  | 'leadership';

export interface CareerDefinition2 {
  id: string;
  careerId: string;
  version: string;
  nameTh: string;
  titleTh: string;
  descriptionTh: string;
  worldScope: WorldType | 'common';
  familyId: OccupationFamilyId2;
  occupationFamilyId: OccupationFamilyId2;
  primaryLoopType: CareerGameplayLoopType2;
  gameplayLoopType: CareerGameplayLoopType2;
  minAgeMonths: number;
  baseMonthlySalary: number;
  requiresPostFirstGate: boolean;
  requiresAwakening: boolean;
  requiresHunterLicense: boolean;
  requiredQualificationIds: string[];
  requiredSkills: Record<string, number>;
  defaultEmployerArchetypeId: string;
  eraRequirements: {
    requiresPostFirstGate?: boolean;
    minHunterSocialStage?: HunterSocialTransitionStage2;
    requiredUnlockedTechId?: string;
  };
  ageRequirements: {
    minAgeMonths: number;
    maxAgeMonths?: number;
    allowsYouthPreparationOnly?: boolean;
  };
  educationRequirements: {
    requiresBasicEducation?: boolean;
    requiredInstitutionCategory?: 'EDUCATION' | 'MAGIC_ACADEMY' | 'RESEARCH' | 'CRAFT_GUILD';
    requiredGraduationOrAlternativeMonths?: number;
  };
  qualificationRequirements: string[];
  powerRequirements: {
    requiresAwakened?: boolean;
    requiresUsableAbility?: boolean;
    minRank?: RankTier;
    minMana?: number;
  };
  skillRequirements: Array<{
    skillId: string;
    minLevel: number;
  }>;
  statRequirements: Partial<Record<'str' | 'agi' | 'vit' | 'int' | 'sense' | 'mana' | 'fame', number>>;
  locationRequirements: string[];
  entryRoutes: CareerEntryRouteType2[];
  specializationIds: string[];
  availableActionIds: string[];
  progressionGraphId: string;
  projectTemplateIds: string[];
  workplaceTypes: Array<'ORGANIZATION' | 'INSTITUTION' | 'BUSINESS' | 'INDEPENDENT' | 'GOVERNMENT'>;
  incomeModel: {
    baseMonthlySalary: number;
    performanceBonusWeight: number;
    projectRoyaltyEligible: boolean;
    independentFeePerCycle?: number;
    entryOrSwitchCostMoney: number;
  };
  riskProfile: {
    riskLevel: 'VERY_LOW' | 'LOW' | 'MODERATE' | 'HIGH' | 'VERY_HIGH' | 'EXTREME';
    primaryHazardTh: string;
    nonCombatSafe: boolean;
  };
  reputationScope: ProfessionalReputationDomain2;
  narrativeTags: string[];
  retirementRules: {
    recommendedRetirementAgeMonths: number;
    pensionEligibleAfterMonths: number;
    pensionRatePctOfBase: number;
    supportsPostRetirementAdvisory: boolean;
  };
  legacyCareerId?: string;
}

export interface SpecializationNodeDefinition2 {
  specializationId: string;
  nodeId: string;
  nameTh: string;
  titleTh: string;
  descriptionTh: string;
  careerFamilyId: OccupationFamilyId2;
  familyId: OccupationFamilyId2;
  worldScope: WorldType | 'common';
  tier: 1 | 2 | 3;
  parentSpecializationId?: string;
  parentNodeId?: string;
  minMastery?: number;
  requiredMastery: number;
  minExperienceMonths?: number;
  requiredExperienceMonths: number;
  requiredQualificationId?: string;
  requiredQualificationIds?: string[];
  requiresPostFirstGate?: boolean;
  unlockCostMoney?: number;
  qualityBonusPct?: number;
  efficiencyBonusPct?: number;
  authorityBonus?: number;
  trainingCostMoney?: number;
  resourceCost?: number;
  requirements: {
    minFamilyMastery: number;
    minWorkExperienceMonths: number;
    requiredQualificationIds?: string[];
    requiredSkillIds?: string[];
    requiresPostFirstGate?: boolean;
    requiresAwakened?: boolean;
    resourceCostMoney: number;
    timeCommitmentMonths: number;
  };
  relatedSkillIds: string[];
  practiceActivitiesTh: string[];
  projectTypes: string[];
  progressCriteria: {
    requiredPracticeCycles: number;
    minProjectCount?: number;
  };
  unlockEffects: {
    qualityBonusPct: number;
    efficiencyBonusPct: number;
    authorityBonus: number;
    unlockedProjectTemplateIds: string[];
    unlockedInnovationDomainTag: string;
  };
  restrictions: string[];
  relatedSpecializations: string[];
}

export type QualificationType2 =
  | 'ACADEMIC_DEGREE'
  | 'PROFESSIONAL_CERTIFICATE'
  | 'TRADE_CERTIFICATE'
  | 'SKILL_EXAMINATION'
  | 'ORGANIZATION_ACCREDITATION'
  | 'HUNTER_LICENSE'
  | 'SPECIALIZED_MISSION_CLEARANCE'
  | 'RESEARCH_AUTHORIZATION'
  | 'LEADERSHIP_QUALIFICATION'
  | 'LEGAL_APPOINTMENT';

export type QualificationStatus2 =
  | 'ACTIVE'
  | 'VALID'
  | 'EXPIRED'
  | 'SUSPENDED'
  | 'REVOKED'
  | 'PENDING_RENEWAL';

export interface QualificationDefinition2 {
  definitionId: string;
  qualificationId: string;
  nameTh: string;
  titleTh: string;
  descriptionTh: string;
  qualificationType: QualificationType2;
  worldScope: WorldType | 'common';
  careerFamilyId: OccupationFamilyId2;
  targetFamilies: OccupationFamilyId2[];
  issuingAuthorityType: 'ACADEMY' | 'RESEARCH_INSTITUTE' | 'CRAFT_GUILD' | 'HUNTER_ASSOCIATION' | 'GOVERNMENT' | 'CHAMBER_OF_COMMERCE' | 'MEDICAL_COUNCIL';
  issuingAuthorityNameTh: string;
  issuerArchetypeId?: string;
  minAgeMonths: number;
  requiredMastery: number;
  prerequisiteQualificationId?: string;
  examFee: number;
  examFeeMoney?: number;
  requiresAwakening?: boolean;
  requiresPostFirstGate?: boolean;
  requirements: {
    minAgeMonths: number;
    minInt?: number;
    minMastery?: number;
    minFamilyMastery?: number;
    minExperienceMonths?: number;
    requiredSkillId?: string;
    requiredQualificationIds?: string[];
    requiresAwakened?: boolean;
    requiresPostFirstGate?: boolean;
    minRank?: RankTier;
    examFeeMoney: number;
  };
  assessmentMethodTh: string;
  assessmentMethod?: string;
  relevantSkills: string[];
  authorizedActivities: string[];
  validityDurationMonths?: number;
  validityMonths?: number;
}

export interface QualificationRecord2 {
  recordId: string;
  qualificationId: string;
  titleTh: string;
  holderId: string;
  issuerId?: string;
  issuerNameTh?: string;
  issuingAuthorityNameTh?: string;
  definitionId?: string;
  nameTh?: string;
  qualificationType?: QualificationType2;
  issuedWorldMonth: number;
  expiryWorldMonth?: number;
  expirationWorldMonth?: number;
  assessmentScore?: number;
  scoreAchieved?: number;
  assessmentRecordIds?: string[];
  authorizedActivities?: string[];
  status: QualificationStatus2;
}

export type AuthorityScope2 =
  | 'NONE'
  | 'TEAM_SUPERVISION'
  | 'PROJECT_APPROVAL'
  | 'BUDGET_ALLOCATION'
  | 'HIRING_AUTHORITY'
  | 'INSTITUTION_GOVERNANCE'
  | 'PUBLIC_POLICY';

export interface PositionDefinition2 {
  positionId: string;
  titleTh: string;
  careerDefinitionId: string;
  careerId: string;
  occupationFamilyId: OccupationFamilyId2;
  familyId: OccupationFamilyId2;
  tier: 1 | 2 | 3 | 4 | 5;
  authorityLevel: number;
  authorityScope: AuthorityScope2[] | AuthorityScope2;
  authorityScopes?: AuthorityScope2[] | AuthorityScope2;
  baseCompensation: number;
  baseSalaryMultiplier: number;
  salaryMultiplier?: number;
  requiresVacancy: boolean;
  requiresOpenVacancy?: boolean;
  requiredQualificationIds: string[];
  minMastery: number;
  requiredMastery: number;
  minExperienceMonths: number;
  requiredExperienceMonths: number;
  minPortfolioCount: number;
  requiredPortfolioCount: number;
}

export type EmploymentContractType2 =
  | 'FULL_TIME'
  | 'PART_TIME'
  | 'TEMPORARY'
  | 'PROJECT_BASED'
  | 'APPRENTICESHIP'
  | 'INDEPENDENT_CONTRACTOR'
  | 'PUBLIC_APPOINTMENT'
  | 'ORGANIZATION_LEADERSHIP';

export type JobVacancyStatus2 =
  | 'OPEN'
  | 'APPLIED'
  | 'EVALUATING'
  | 'FILLED'
  | 'EXPIRED'
  | 'CANCELLED';

export interface JobVacancyRecord2 {
  vacancyId: string;
  careerId: string;
  careerDefinitionId?: string;
  careerFamilyId?: OccupationFamilyId2;
  positionId: string;
  titleTh: string;
  positionTitleTh?: string;
  employerId: string;
  employerNameTh: string;
  employerType: 'ORGANIZATION' | 'INSTITUTION' | 'GUILD' | 'GOVERNMENT' | 'BUSINESS' | 'STATE_BUREAU';
  organizationId?: string;
  organizationNameTh?: string;
  regionId: string;
  locationId?: string;
  monthlySalaryOffered: number;
  offeredCompensation?: number;
  reservedBudgetPerMonth?: number;
  employmentType?: EmploymentContractType2;
  availablePositions: number;
  filledCount: number;
  requiredQualificationIds: string[];
  requiredQualifications?: string[];
  requiredMastery: number;
  requiredSkillMap: Record<string, number>;
  requiredSkills?: string[];
  minAgeMonths?: number;
  minInt?: number;
  minMastery?: number;
  requiresAwakening: boolean;
  requiresHunterLicense: boolean;
  requiresPostFirstGate?: boolean;
  openedWorldMonth: number;
  expiresWorldMonth: number;
  openingMonth?: number;
  closingMonth?: number;
  applicantIds?: string[];
  hiredActorIds?: string[];
  selectionRules?: 'MERIT_AND_QUALIFICATION' | 'PORTFOLIO_PRIORITY' | 'EXPERIENCE_PRIORITY' | 'APPRENTICESHIP_ENTRY';
  status: JobVacancyStatus2;
  causalReasonTh: string;
  causeReasonTh?: string;
}

export type CareerRoleSlot2 =
  | 'PRIMARY'
  | 'SECONDARY'
  | 'INDEPENDENT'
  | 'OWNERSHIP'
  | 'PROJECT'
  | 'VOLUNTEER';

export interface EmploymentContractRecord2 {
  contractId: string;
  employeeId: string;
  employerId: string;
  employerNameTh: string;
  employerType?: 'ORGANIZATION' | 'INSTITUTION' | 'GUILD' | 'GOVERNMENT' | 'BUSINESS' | 'STATE_BUREAU';
  careerId: string;
  careerDefinitionId?: string;
  careerFamilyId?: OccupationFamilyId2;
  positionId: string;
  positionTitleTh: string;
  regionId: string;
  roleType: 'PRIMARY_FULL_TIME' | 'SECONDARY_PART_TIME' | 'PROJECT_CONTRACT' | 'ADVISORY';
  contractType?: EmploymentContractType2;
  roleSlot?: CareerRoleSlot2;
  baseMonthlySalary: number;
  performanceBonusRate: number;
  authorityLevel: number;
  authorityScope: AuthorityScope2[] | AuthorityScope2;
  activityAllocationPercent: number;
  activityAllocationShare?: number;
  startWorldMonth: number;
  endWorldMonth?: number;
  lastPaidWorldMonth: number;
  unpaidArrears: number;
  arrearsAccumulated?: number;
  performanceScore: number;
  compensationRules?: {
    baseMonthlySalary: number;
    performanceBonusRate: number;
    projectRoyaltyRate: number;
  };
  workResponsibilitiesTh?: string[];
  benefitsTh?: string[];
  terminationConditionsTh?: string[];
  terminationReasonTh?: string;
  status: 'ACTIVE' | 'COMPLETED' | 'TERMINATED' | 'RESIGNED' | 'SUSPENDED_ARREARS';
}

export interface ProfessionalPracticeRecord2 {
  practiceId: string;
  ownerId: string;
  ownerActorId?: string;
  familyId: OccupationFamilyId2;
  careerFamilyId?: OccupationFamilyId2;
  careerDefinitionId?: string;
  nameTh: string;
  regionId: string;
  locationId?: string;
  linkedBusinessId?: string;
  cashBalance: number;
  operatingCapital?: number;
  monthlyRevenue: number;
  monthlyExpenses: number;
  ownerEquityShare?: number;
  employeeIds?: string[];
  lastMonthNetProfit?: number;
  clientBaseCount: number;
  activeClientCount?: number;
  serviceQualityScore: number;
  reputationScore?: number;
  activityAllocationPercent?: number;
  activityAllocationShare?: number;
  status: 'ACTIVE' | 'PAUSED' | 'CLOSED' | 'INSOLVENT';
  foundedWorldMonth: number;
}

export interface ProfessionalActionBlueprint2 {
  actionBlueprintId: string;
  actionId: string;
  careerFamilyId: OccupationFamilyId2;
  familyId: OccupationFamilyId2;
  gameplayLoopType: CareerGameplayLoopType2;
  loopType: CareerGameplayLoopType2;
  loopStageIndex: number;
  stageIndex: number;
  stageNameTh: string;
  actionTitleTh: string;
  titleTh: string;
  descriptionTh: string;
  worldScope: WorldType | 'common';
  requiredFocuses: MonthlyFocusType[];
  resourceCostMoney: number;
  costMoney: number;
  moneyCost: number;
  masteryGain: number;
  experienceMonthsGain: number;
  projectProgressGain: number;
  projectWorkUnitsGain: number;
  primaryPerformanceDimension: ProfessionalPerformanceDimension2;
  performanceDimension: ProfessionalPerformanceDimension2;
}

export type ProfessionalProjectStatus2 =
  | 'ACTIVE'
  | 'PROPOSED'
  | 'APPROVED'
  | 'FUNDED'
  | 'IN_PROGRESS'
  | 'BLOCKED'
  | 'COMPLETED'
  | 'PARTIALLY_COMPLETED'
  | 'FAILED'
  | 'CANCELLED';

export type ResearchHypothesisOutcome2 =
  | 'SUPPORTED'
  | 'UNSUPPORTED'
  | 'INCONCLUSIVE'
  | 'NEEDS_FURTHER_EXPERIMENT'
  | 'SPARKED_NEW_QUESTION';

export type PortfolioContributionScope2 =
  | 'SOLO_CREATOR'
  | 'LEAD_CREATOR'
  | 'CO_CREATOR'
  | 'CONTRIBUTOR';

export interface ProfessionalProjectTemplate2 {
  projectTypeId: string;
  templateId: string;
  titleTh: string;
  descriptionTh: string;
  worldScope: WorldType | 'common';
  careerFamilyId: OccupationFamilyId2;
  familyId: OccupationFamilyId2;
  gameplayLoopType: CareerGameplayLoopType2;
  loopType: CareerGameplayLoopType2;
  requiredMastery: number;
  requiredQualificationIds: string[];
  requiresPostFirstGate: boolean;
  requiredBudgetMoney: number;
  budgetRequired: number;
  estimatedMonths: number;
  expectedDurationMonths: number;
  requiredWorkUnits: number;
  outputPortfolioCategory: PortfolioRecord2['category'];
  portfolioArtifactType: string;
  baseImpactScore: number;
  outputItemNameTh: string;
  baseRoyaltyOrRewardMoney: number;
  reputationGain: number;
  producesEquipmentItem: boolean;
  producesKnowledgeRecord: boolean;
  careerRequirements: {
    minAgeMonths: number;
    minMastery: number;
    requiredQualificationIds?: string[];
    requiresPostFirstGate?: boolean;
  };
  skillRequirements: string[];
  resourceRequirements: {
    budgetMoney: number;
    materialResourceId?: string;
    materialQuantity?: number;
  };
  requiredParticipants: number;
  durationModel: {
    targetMonths: number;
    requiredWorkUnits: number;
  };
  progressRulesTh: string;
  riskModel: {
    riskLevel: 'VERY_LOW' | 'LOW' | 'MODERATE' | 'HIGH' | 'VERY_HIGH' | 'EXTREME';
    failureOutcomeTh: string;
  };
  outputDefinitions: {
    portfolioCategory: PortfolioRecord2['category'];
    outputNameTh: string;
    createsItemOrBlueprint?: boolean;
    createsKnowledgeRecord?: boolean;
    createsCurriculumOrPolicy?: boolean;
    reputationDomain: ProfessionalReputationDomain2;
    reputationGain: number;
    royaltyOrValueMoney: number;
  };
  completionConditionsTh: string;
}

export interface ProfessionalProjectInstance2 {
  projectId: string;
  templateId: string;
  projectTypeId?: string;
  titleTh: string;
  familyId: OccupationFamilyId2;
  careerFamilyId?: OccupationFamilyId2;
  loopType: CareerGameplayLoopType2;
  gameplayLoopType?: CareerGameplayLoopType2;
  leadActorId: string;
  contributorIds: string[];
  contributionScoreByActorId: Record<string, number>;
  ownerIds?: string[];
  participantIds?: string[];
  organizationId?: string;
  locationId?: string;
  progressPercent: number;
  currentProgress?: number;
  qualityScore: number;
  budgetSpent: number;
  budgetRequired: number;
  monthsInvested: number;
  expectedDurationMonths: number;
  startedWorldMonth: number;
  completedWorldMonth?: number;
  status: ProfessionalProjectStatus2;
  hypothesisTextTh?: string;
  hypothesisOutcome?: ResearchHypothesisOutcome2;
  researchHypothesisOutcome?: ResearchHypothesisOutcome2;
  craftedProductQualityScore?: number;
  craftedItemId?: string;
}

export interface PortfolioRecord2 {
  portfolioId: string;
  portfolioRecordId?: string;
  projectId: string;
  titleTh: string;
  artifactType: string;
  category?:
    | 'RESEARCH_PAPER'
    | 'TEXTBOOK_OR_MANUAL'
    | 'INVENTION_OR_TECH'
    | 'CRAFTED_PRODUCT'
    | 'COMPLETED_MISSION'
    | 'CURRICULUM_OR_TEACHING'
    | 'ENTERPRISE_MILESTONE'
    | 'PUBLIC_PROJECT'
    | 'ARTISTIC_WORK'
    | 'INNOVATION_BREAKTHROUGH';
  familyId: OccupationFamilyId2;
  careerFamilyId?: OccupationFamilyId2;
  worldScope: WorldType | 'common';
  creatorIds: string[];
  leadOwnerId: string;
  contributionScope: PortfolioContributionScope2;
  contributionShareByActorId: Record<string, number>;
  qualityScore: number;
  impactScore: number;
  reputationDomainUnlocked: string;
  reputationDeltaGranted: number;
  verifiableEntityRefId: string;
  createdWorldMonth: number;
  summaryTh: string;
}

export interface CrossProfessionInnovationPath2 {
  innovationPathId: string;
  pathId?: string;
  titleTh: string;
  descriptionTh: string;
  worldScope: WorldType | 'common';
  primaryFamilyId: OccupationFamilyId2;
  secondaryFamilyId: OccupationFamilyId2;
  sourceFamilyA?: OccupationFamilyId2;
  sourceFamilyB?: OccupationFamilyId2;
  requiredPrimaryMastery: number;
  requiredSecondaryMastery: number;
  requiredSkillIds: string[];
  requiresPostFirstGate?: boolean;
  materialCostMoney: number;
  materialCost?: number;
  requiredBudgetMoney?: number;
  requiredWorkUnits?: number;
  testingDurationMonths: number;
  outputType: 'NEW_KNOWLEDGE' | 'IMPROVED_METHOD' | 'BLUEPRINT' | 'PRODUCT_DEFINITION' | 'SKILL_COMPONENT' | 'TECHNOLOGY_RECORD' | 'CURRICULUM';
  outputNameTh: string;
  outputEffectSummaryTh: string;
  practicalEffectTh?: string;
  unlocksBlueprintOrKnowledgeId?: string;
}

export interface CrossProfessionInnovationRecord2 {
  innovationId: string;
  innovationRecordId?: string;
  pathId: string;
  innovationPathId?: string;
  creatorId: string;
  creatorIds?: string[];
  titleTh: string;
  primaryFamilyId: OccupationFamilyId2;
  secondaryFamilyId: OccupationFamilyId2;
  createdWorldMonth: number;
  portfolioRecordId: string;
  unlockedBlueprintOrTechId: string;
}

export interface ProfessionalKnowledgeTransferRecord2 {
  transferId: string;
  sourceType: 'WRITTEN_MANUAL' | 'DIRECT_MENTORSHIP' | 'INHERITED_GRIMOIRE_ARCHIVE' | 'INSTITUTIONAL_CURRICULUM';
  mentorOrAuthorId: string;
  recipientId?: string;
  familyId: OccupationFamilyId2;
  titleTh: string;
  authorMasteryAtCreation: number;
  maxTransferableMastery: number;
  studyMonthsRequired: number;
  monthsStudied: number;
  masteryTransferred: number;
  createdWorldMonth: number;
  status: 'IN_PROGRESS' | 'COMPLETED';
}

export interface ProfessionalLegacyRecord2 {
  legacyId: string;
  ancestorId: string;
  ancestorNameTh: string;
  heirId: string;
  inheritedManualTransferIds: string[];
  inheritedPracticeOrBusinessId?: string;
  inheritedPortfolioArchiveIds: string[];
  networkIntroductionBoost: number;
  createdWorldMonth: number;
  summaryTh: string;
}

export type WorkplaceRelationshipType2 =
  | 'COLLEAGUE'
  | 'MENTOR'
  | 'SUPERVISOR'
  | 'SUBORDINATE'
  | 'RESEARCH_PARTNER'
  | 'BUSINESS_PARTNER'
  | 'PROFESSIONAL_RIVAL'
  | 'CLIENT'
  | 'STUDENT';

export interface WorkplaceRelationshipRecord2 {
  relationKey?: string;
  relationshipKey?: string;
  actorAId: string;
  actorBId: string;
  relationshipType: WorkplaceRelationshipType2;
  organizationId: string;
  trustScore: number;
  professionalRespectScore?: number;
  sharedProjectCount: number;
  lastCollaboratedWorldMonth?: number;
  lastInteractionWorldMonth?: number;
}

export interface CareerHistoryEntry2 {
  careerId: string;
  positionTitleTh: string;
  employerNameTh: string;
  startWorldMonth: number;
  endWorldMonth?: number;
  reasonForLeavingTh?: string;
}

export interface CareerFailureRecord2 {
  worldMonth: number;
  failureType: 'PROJECT_FAILURE' | 'LAYOFF' | 'BUSINESS_INSOLVENCY' | 'LICENSE_SUSPENSION' | 'INJURY_LEAVE';
  descriptionTh: string;
  recovered: boolean;
}

export interface SecondaryCareerRole2 {
  careerId: string;
  familyId: OccupationFamilyId2;
  activityAllocationPercent: number;
  titleTh: string;
  contractId?: string;
}

export interface MultidimensionalCareerProfile2 {
  actorId: string;
  employmentStatus:
    | 'STUDENT_OR_YOUTH'
    | 'UNEMPLOYED'
    | 'EMPLOYED'
    | 'SELF_EMPLOYED_PRACTICE'
    | 'HYBRID_EMPLOYED_AND_PRACTICE'
    | 'RETIRED'
    | 'POST_RETIREMENT_ADVISOR';
  primaryCareerId?: string;
  primaryFamilyId?: OccupationFamilyId2;
  activePrimaryContractId?: string;
  currentPositionId?: string;
  currentPositionTitleTh?: string;
  guildPositionRankTitle?: string;
  authorityLevel: number;
  authorityScope: AuthorityScope2[] | AuthorityScope2;
  masteryByFamily: Partial<Record<OccupationFamilyId2, number>> & Record<string, number>;
  experienceMonthsByFamily: Partial<Record<OccupationFamilyId2, number>> & Record<string, number>;
  unlockedSpecializationIds: string[];
  qualificationRecordIds: string[];
  activeProjectIds: string[];
  completedPortfolioIds: string[];
  portfolioScoreTotal: number;
  scopedReputationByDomain: Record<string, number>;
  secondaryCareerRoles: SecondaryCareerRole2[];
  activePracticeId?: string;
  totalActivityAllocation: number;
  lastMonthBaseSalaryReceived: number;
  lastMonthPerformanceBonusReceived: number;
  lastMonthPracticeNetIncome: number;
  pensionMonthlyAmount?: number;
  advisoryStipendMonthly?: number;
  careerHistory: CareerHistoryEntry2[];
  failureHistory: CareerFailureRecord2[];
  recoveryOptionsAvailable: string[];
  inheritedLegacyIds: string[];
  loopStageIndexByLoop: Partial<Record<CareerGameplayLoopType2, number>> & Record<string, number>;
}

export interface CareerDiagnosticTrace2 {
  traceId?: string;
  worldMonth: number;
  actorId?: string;
  subsystem?: string;
  category?: string;
  summaryTh: string;
  entityIds?: string[];
  sourceRecordIds?: string[];
}

export type CareerDiagnosticsEntry2 = CareerDiagnosticTrace2;

export interface AdvancedCareerRuntimeState2 {
  version: string;
  initializedWorldMonth?: number;
  lastUpdatedWorldMonth?: number;
  profilesByActorId: Record<string, MultidimensionalCareerProfile2>;
  contractsById: Record<string, EmploymentContractRecord2>;
  jobVacanciesById: Record<string, JobVacancyRecord2>;
  qualificationRecordsById: Record<string, QualificationRecord2>;
  activeProjectsById: Record<string, ProfessionalProjectInstance2>;
  portfolioRecordsById: Record<string, PortfolioRecord2>;
  practicesById: Record<string, ProfessionalPracticeRecord2>;
  innovationRecordsById: Record<string, CrossProfessionInnovationRecord2>;
  knowledgeTransfersById: Record<string, ProfessionalKnowledgeTransferRecord2>;
  legacyRecordsById: Record<string, ProfessionalLegacyRecord2>;
  workplaceRelationshipsByKey: Record<string, WorkplaceRelationshipRecord2>;
  diagnostics: CareerDiagnosticTrace2[];
  lastVacancyRefreshWorldMonth?: number;
  nextSequence: number;
}

export interface ProfessionalOpportunityBoardReadModel2 {
  regionId: string;
  regionNameTh: string;
  worldType: WorldType;
  isPostFirstGate: boolean;
  openVacancies: Array<{
    vacancy: JobVacancyRecord2;
    isEligible: boolean;
    missingRequirementsTh: string[];
  }>;
  availableQualifications: Array<{
    definition: QualificationDefinition2;
    alreadyHeld: boolean;
    isEligible: boolean;
    blockersTh: string[];
  }>;
  availableProjectTemplates: Array<{
    template: ProfessionalProjectTemplate2;
    isEligible: boolean;
    blockersTh: string[];
  }>;
  availableSpecializations: Array<{
    node: SpecializationNodeDefinition2;
    isUnlocked: boolean;
    isEligible: boolean;
    blockersTh: string[];
  }>;
  availableInnovations: Array<{
    path: CrossProfessionInnovationPath2;
    isEligible: boolean;
    blockersTh: string[];
  }>;
  regionalLaborDemandSummary: Array<{
    familyId: OccupationFamilyId2;
    familyNameTh: string;
    demandLevelTh: 'HIGH' | 'BALANCED' | 'COMPETITIVE';
    averageMonthlySalary: number;
  }>;
}

export interface CareerProfileReadModel2 {
  actorId: string;
  actorNameTh: string;
  ageYears: number;
  profile: MultidimensionalCareerProfile2;
  primaryCareerDefinition?: CareerDefinition2;
  activePrimaryContract?: EmploymentContractRecord2;
  activePractice?: ProfessionalPracticeRecord2;
  activeQualifications: QualificationRecord2[];
  unlockedSpecializations: SpecializationNodeDefinition2[];
  activeProjects: ProfessionalProjectInstance2[];
  portfolioRecords: PortfolioRecord2[];
  innovationRecords: CrossProfessionInnovationRecord2[];
  knowledgeTransfers: ProfessionalKnowledgeTransferRecord2[];
  workplaceRelationships: Array<{
    record: WorkplaceRelationshipRecord2;
    npcNameTh: string;
    npcRoleLabelTh: string;
  }>;
  currentLoopDescription: {
    loopType: CareerGameplayLoopType2;
    currentStageIndex: number;
    currentStageLabelTh: string;
    availableActions: ProfessionalActionBlueprint2[];
  };
}

export interface CareerDiagnosticsReport2 {
  version: string;
  worldMonth: number;
  careerDefinitionCount: number;
  specializationNodeCount: number;
  qualificationDefinitionCount: number;
  actionBlueprintCount: number;
  projectTemplateCount: number;
  innovationPathCount: number;
  activeContractsCount: number;
  openVacanciesCount: number;
  activeProjectsCount: number;
  portfolioRecordsCount: number;
  invariantsValid: boolean;
  invariantErrors: string[];
  childhoodCareerGuardActive: boolean;
  preFirstGateGuardActive: boolean;
  recentDiagnostics: CareerDiagnosticTrace2[];
}

// =========================================================================
// 16. PHASE 11.5 ULTIMATE POWER SYSTEM & EVOLUTION ENGINE TYPES
// =========================================================================
export type PowerRarity2 =
  | 'Common'
  | 'Uncommon'
  | 'Rare'
  | 'Epic'
  | 'Legendary'
  | 'Mythic'
  | 'Divine';

export type PowerSourceType2 =
  // Isekai
  | 'DIVINE_BLESSING'
  | 'INNATE_MAGICAL_AFFINITY'
  | 'LEARNED_MAGIC'
  | 'ANCIENT_KNOWLEDGE'
  | 'ARTIFACT_BASED'
  | 'CONTRACT_BASED'
  | 'RESEARCH_DERIVED'
  | 'SPECIES_SPECIFIC'
  // Hunter
  | 'FIRST_AWAKENING'
  | 'INNATE_AWAKENED_ABILITY'
  | 'DEVELOPED_HUNTER_TECHNIQUE'
  | 'SECOND_AWAKENING'
  | 'POWER_EVOLUTION'
  | 'EQUIPMENT_ASSISTED'
  | 'DIMENSIONAL_RESEARCH'
  | 'LEARNED_PROFESSIONAL_TECHNIQUE'
  // Common (Non-Supernatural)
  | 'PHYSICAL_TRAINING'
  | 'KNOWLEDGE_DISCIPLINE'
  | 'CRAFTSMANSHIP_ART'
  | 'PERCEPTION_TRAINING'
  | 'STRATEGIC_COMMAND'
  | 'PROFESSIONAL_TECHNIQUE';

export type PowerStatus2 =
  | 'NOT_ELIGIBLE'
  | 'PENDING_DISCOVERY'
  | 'UNAWAKENED'
  | 'NO_BLESSING'
  | 'AVAILABLE'
  | 'ACTIVE'
  | 'DORMANT'
  | 'RESTRICTED'
  | 'SEALED'
  | 'LOST'
  | 'UNKNOWN';

export type IsekaiBlessingFamilyId2 =
  | 'BLESS_ELEMENTAL_AFFINITY'
  | 'BLESS_MAGICAL_CONTROL'
  | 'BLESS_PHYSICAL_ENHANCEMENT'
  | 'BLESS_HEALING'
  | 'BLESS_REGENERATION'
  | 'BLESS_PERCEPTION'
  | 'BLESS_KNOWLEDGE'
  | 'BLESS_WISDOM'
  | 'BLESS_CRAFTSMANSHIP'
  | 'BLESS_ALCHEMY'
  | 'BLESS_NATURE'
  | 'BLESS_SUMMONING'
  | 'BLESS_SPIRIT_COMMUNION'
  | 'BLESS_SPATIAL_AFFINITY'
  | 'BLESS_PROTECTION'
  | 'BLESS_LEADERSHIP'
  | 'BLESS_AGRICULTURE'
  | 'BLESS_ARTISTIC_CREATION'
  | 'BLESS_LEARNING_EFFICIENCY'
  | 'BLESS_MAGICAL_RESEARCH';

export type HunterPowerFamilyId2 =
  | 'HUN_PHYSICAL_ENHANCEMENT'
  | 'HUN_SPEED_MOBILITY'
  | 'HUN_DEFENSIVE_ABILITIES'
  | 'HUN_ELEMENTAL_MANIPULATION'
  | 'HUN_ENERGY_MANIPULATION'
  | 'HUN_HEALING_RESTORATION'
  | 'HUN_SENSORY_ABILITIES'
  | 'HUN_DETECTION_ANALYSIS'
  | 'HUN_SPATIAL_MANIPULATION'
  | 'HUN_GRAVITY_MANIPULATION'
  | 'HUN_FORCE_MANIPULATION'
  | 'HUN_BARRIER_CREATION'
  | 'HUN_SUMMONING'
  | 'HUN_CONSTRUCT_CREATION'
  | 'HUN_SUPPORT_ENHANCEMENT'
  | 'HUN_RESOURCE_MANIPULATION'
  | 'HUN_MATERIAL_MANIPULATION'
  | 'HUN_ENVIRONMENTAL_ADAPTATION'
  | 'HUN_INFORMATION_ABILITIES'
  | 'HUN_ANOMALOUS_ABILITIES';

export type CommonDisciplineFamilyId2 =
  | 'COM_PHYSICAL_DISCIPLINE'
  | 'COM_KNOWLEDGE_SCIENCE'
  | 'COM_CRAFTSMANSHIP'
  | 'COM_PERCEPTION_SURVEY'
  | 'COM_STRATEGY_LEADERSHIP'
  | 'COM_PROFESSIONAL_APPLIED';

export type PowerFamilyId2 =
  | IsekaiBlessingFamilyId2
  | HunterPowerFamilyId2
  | CommonDisciplineFamilyId2;

export type TypedEffectType2 =
  | 'MODIFY_ATTRIBUTE'
  | 'MODIFY_RESOURCE'
  | 'RESTORE_HEALTH'
  | 'APPLY_STATUS'
  | 'REMOVE_STATUS'
  | 'MODIFY_MOVEMENT'
  | 'MODIFY_DETECTION'
  | 'CREATE_BARRIER'
  | 'ABSORB_DAMAGE'
  | 'CHANGE_DAMAGE_TYPE'
  | 'MODIFY_ENVIRONMENT'
  | 'MODIFY_ITEM_PROPERTY'
  | 'SUPPORT_PRODUCTION'
  | 'SUPPORT_RESEARCH'
  | 'SUPPORT_LEARNING'
  | 'CREATE_VALID_CONSTRUCT'
  | 'SUMMON_REGISTERED_ENTITY';

export type EffectStackingPolicy2 =
  | 'EXCLUSIVE'
  | 'HIGHEST_ONLY'
  | 'ADDITIVE_CAPPED'
  | 'MULTIPLICATIVE_BOUNDED'
  | 'REFRESH_DURATION'
  | 'INDEPENDENT';

export type SkillComponentSlot2 =
  | 'SOURCE'
  | 'DELIVERY'
  | 'TARGET'
  | 'EFFECT'
  | 'SCOPE'
  | 'RESOURCE'
  | 'DURATION'
  | 'CONDITION'
  | 'LIMITATION'
  | 'SCALING';

export type EvolutionPathKind2 =
  | 'LINEAR'
  | 'BRANCHING'
  | 'CONVERGENT'
  | 'HYBRID'
  | 'CONDITIONAL';

export type PowerResearchStage2 =
  | 'CONCEPT'
  | 'THEORETICAL_DESIGN'
  | 'PROTOTYPE'
  | 'CONTROLLED_TESTING'
  | 'VALIDATED_TECHNIQUE'
  | 'REFINED_TECHNIQUE'
  | 'STANDARDIZED_TECHNIQUE';

export type MissionContextType2 =
  | 'EXPLORATION'
  | 'DEFENSE'
  | 'RESCUE'
  | 'RESEARCH'
  | 'SUPPORT'
  | 'COMBAT';

export interface PowerAttributeVector2 {
  output: number;       // 0-100
  control: number;      // 0-100
  efficiency: number;   // 0-100
  capacity: number;     // 0-100
  range: number;        // 0-100
  duration: number;     // 0-100
  stability: number;    // 0-100
  versatility: number;  // 0-100
  mastery: number;      // 0-100
}

export interface PowerResourceModel2 {
  resourceModelId: string;
  resourceKind: 'MANA_POOL' | 'ETHER_POOL' | 'USAGE_CHARGES' | 'CONCENTRATION_SLOTS' | 'EQUIPMENT_CHARGE' | 'TIME_COOLDOWN';
  nameTh: string;
  baseActivationCost: number;
  maintenanceCostPerTurn: number;
  cooldownMonths: number;
  maxCapacityBase: number;
  recoveryPerMonth: number;
  requiresAwakening: boolean;
  nonCombatFreeUsageAllowed: boolean;
  limitationsTh: string[];
}

export interface PowerProfessionalApplication2 {
  applicationId: string;
  targetCareerFamilyId: OccupationFamilyId2;
  actionTitleTh: string;
  descriptionTh: string;
  requiredMastery: number;
  resourceCostMoney: number;
  powerResourceCost: number;
  projectProgressBonus: number;
  qualityBonus: number;
  requiresQualification: boolean;
}

export interface PowerDefinition2 {
  id: string;
  version: string;
  nameTh: string;
  descriptionTh: string;
  worldScope: WorldType;
  sourceType: PowerSourceType2;
  powerFamilyId: PowerFamilyId2;
  rarity: PowerRarity2;
  affinityTags: string[];
  capabilityTags: string[];
  allowedEffectIds: TypedEffectType2[];
  activationRequirements: {
    minAgeMonths: number;
    requiresAwakening: boolean;
    requiresPostFirstGate: boolean;
    minInt?: number;
  };
  resourceModel: PowerResourceModel2;
  baseAttributeProfile: Omit<PowerAttributeVector2, 'mastery'>;
  scalingRules: {
    primaryStat: 'str' | 'agi' | 'vit' | 'int' | 'sense' | 'mana';
    secondaryStat: 'str' | 'agi' | 'vit' | 'int' | 'sense' | 'mana';
    masteryWeight: number;
    diminishingReturnThreshold: number;
  };
  limitations: string[];
  masteryProfileId: string;
  evolutionGraphId: string;
  compatibleComponentIds: string[];
  incompatibleComponentIds: string[];
  professionalApplications: PowerProfessionalApplication2[];
  knowledgeRequirements: string[];
  narrativeTags: string[];
  legacyPowerId?: string;
  starterSkillIds: string[];
}

export interface PowerModificationEntry2 {
  worldMonth: number;
  changeType:
    | 'ACQUIRED'
    | 'EVOLUTION_UNLOCKED'
    | 'BREAKTHROUGH'
    | 'SECOND_AWAKENING'
    | 'STATUS_CHANGED'
    | 'IDENTITY_SHIFT'
    | 'LIMITATION_ADDED';
  originRecordId: string;
  summaryTh: string;
}

export interface PowerInstance2 {
  instanceId: string;
  ownerId: string;
  definitionId: string;
  definitionVersion: string;
  originalRarity: PowerRarity2;
  currentClassification: PowerRarity2;
  acquisitionRecordId: string;
  acquiredWorldMonth: number;
  rngSeedRef: string;
  currentStatus: PowerStatus2;
  discoveredCapabilities: string[];
  activeEvolutionNodes: string[];
  discoveredEvolutionNodes: string[];
  masteryOverall: number;
  masteryByDimension: {
    output: number;
    control: number;
    efficiency: number;
    versatility: number;
    professional: number;
  };
  trainingHistoryByDomain: Record<string, number>;
  individualIdentitySummaryTh: string;
  identityTags: string[];
  limitations: string[];
  usableResourceCurrent: number;
  usableResourceMax: number;
  secondAwakeningEvaluated: boolean;
  secondAwakeningUnlocked: boolean;
  lastPracticedWorldMonth: number;
  cachedDerivedAttributes?: PowerAttributeVector2;
  cachedDerivedVersion?: number;
  modificationHistory: PowerModificationEntry2[];
}

export interface TypedEffectHandlerContract2 {
  effectType: TypedEffectType2;
  nameTh: string;
  descriptionTh: string;
  validTargetTypes: Array<'SELF' | 'SINGLE_ALLY' | 'SINGLE_ENEMY' | 'TEAM_AREA' | 'ENVIRONMENT' | 'ITEM' | 'PROJECT'>;
  requiredCapabilityTag?: string;
  minMagnitude: number;
  maxMagnitude: number;
  maxDurationTurns: number;
  stackingPolicy: EffectStackingPolicy2;
  stackCapValue: number;
  baseResourceCost: number;
  allowsZeroCost: boolean;
  antiExploitRuleTh: string;
}

export interface SkillComponentDefinition2 {
  componentId: string;
  slot: SkillComponentSlot2;
  nameTh: string;
  descriptionTh: string;
  worldScope: WorldType | 'common';
  affinityTags: string[];
  compatibleWithTags: string[];
  incompatibleWithTags: string[];
  effectHandlerId?: TypedEffectType2;
  parameterBounds: {
    minMagnitude: number;
    maxMagnitude: number;
    minRange: number;
    maxRange: number;
    minDuration: number;
    maxDuration: number;
  };
  resourceCostDelta: number;
  reliabilityDelta: number;
  powerBudgetCost: number;
  requiresPostFirstGate?: boolean;
  requiresKnowledgeTag?: string;
}

export interface PowerSkillDefinition2 {
  skillId: string;
  version: string;
  nameTh: string;
  descriptionTh: string;
  worldScope: WorldType | 'common';
  sourceType: PowerSourceType2;
  powerFamilyId: PowerFamilyId2;
  isSupernatural: boolean;
  requiresAwakening: boolean;
  requiresPostFirstGate: boolean;
  minAgeMonths: number;
  effectHandlerId: TypedEffectType2;
  effectMagnitude: number;
  stackingPolicy: EffectStackingPolicy2;
  resourceCost: number;
  cooldownMonths: number;
  targetType: TypedEffectHandlerContract2['validTargetTypes'][number];
  componentIds: string[];
  limitationsTh: string[];
  professionalDomainTag?: OccupationFamilyId2;
  missionSuitability: MissionContextType2[];
  legacySkillId?: string;
}

export interface EvolutionNode2 {
  nodeId: string;
  graphId: string;
  powerFamilyId: PowerFamilyId2;
  worldScope: WorldType;
  pathKind: EvolutionPathKind2;
  tier: 1 | 2 | 3;
  nameTh: string;
  hiddenClueTh: string;
  descriptionTh: string;
  sourcePowerIds: string[];
  requiredNodeIds: string[];
  forbiddenNodeIds: string[];
  requirements: {
    minMastery: number;
    minAgeMonths: number;
    requiredKnowledgeTags: string[];
    requiredExperienceMonths: number;
    requiredResearchCount: number;
    resourceCostMoney: number;
    requiresPostFirstGate?: boolean;
    requiresSecondAwakening?: boolean;
  };
  attributeDeltas: Partial<Omit<PowerAttributeVector2, 'mastery'>>;
  addedCapabilities: string[];
  modifiedEffectIds: TypedEffectType2[];
  tradeOffLimitationsTh: string[];
  professionalApplicationsUnlocked: string[];
  reversible: boolean;
}

export interface BreakthroughRecord2 {
  breakthroughId: string;
  characterId: string;
  sourcePowerId: string;
  relatedSkillIds: string[];
  targetEvolutionNodeId?: string;
  requirementsSnapshot: {
    mastery: number;
    control: number;
    int: number;
    researchMonths: number;
  };
  riskLevel: 'CERTAIN' | 'LIKELY' | 'RISKY' | 'HIGH_RISK' | 'NEAR_IMPOSSIBLE' | 'IMPOSSIBLE';
  originRecordIds: string[];
  resolutionStatus: 'SUCCESS' | 'PARTIAL_SUCCESS' | 'NEEDS_MORE_STUDY' | 'BLOCKED' | 'TEMPORARY_RESTRICTION';
  resultingChangesTh: string[];
  masteryDeltaApplied: number;
  worldMonth: number;
}

export interface PowerResearchTemplate2 {
  templateId: string;
  worldScope: WorldType | 'common';
  category:
    | 'MAGIC_THEORY'
    | 'ELEMENTAL_INTERACTION'
    | 'MANA_PROPERTIES'
    | 'ENCHANTMENT_ALCHEMY'
    | 'HEALING_ARTS'
    | 'AWAKENING_ANALYSIS'
    | 'DIMENSIONAL_ENERGY'
    | 'GATE_ENVIRONMENT'
    | 'HUNTER_EQUIPMENT'
    | 'DETECTION_TECH'
    | 'CUSTOM_SKILL_RND'
    | 'CROSS_DISCIPLINE';
  nameTh: string;
  researchQuestionTh: string;
  methodTh: string;
  knowledgePrerequisites: string[];
  minInt: number;
  minMastery: number;
  requiresPostFirstGate: boolean;
  requiredBudgetMoney: number;
  durationMonths: number;
  outcomeType:
    | 'NEW_KNOWLEDGE'
    | 'NEW_SKILL_COMPONENT'
    | 'EVOLUTION_DISCOVERY'
    | 'EQUIPMENT_BLUEPRINT'
    | 'TECHNOLOGY_RECORD'
    | 'IMPROVED_TECHNIQUE';
  unlocksId: string;
  evaluationCriteriaTh: string;
}

export interface PowerResearchProject2 {
  projectId: string;
  templateId?: string;
  creatorIds: string[];
  leadActorId: string;
  worldScope: WorldType | 'common';
  titleTh: string;
  researchQuestionTh: string;
  stage: PowerResearchStage2;
  progressPercent: number;
  monthsSpent: number;
  targetMonths: number;
  budgetSpent: number;
  budgetRequired: number;
  experimentCount: number;
  failureLessonsTh: string[];
  customSkillBlueprintDraft?: CustomSkillBlueprintDraft2;
  resultingCustomSkillId?: string;
  resultingUnlockId?: string;
  startedWorldMonth: number;
  completedWorldMonth?: number;
  status: 'ACTIVE' | 'COMPLETED' | 'FAILED_NEEDS_REVISION' | 'CANCELLED';
}

export interface CustomSkillBlueprintDraft2 {
  objectiveTh: string;
  nameTh: string;
  descriptionTh: string;
  sourcePowerId?: string;
  sourceSkillIds: string[];
  componentIds: string[];
  effectHandlerId: TypedEffectType2;
  requestedMagnitude: number;
  requestedRange: number;
  requestedDuration: number;
  targetType: TypedEffectHandlerContract2['validTargetTypes'][number];
  limitationComponentIds: string[];
}

export interface CustomSkillDefinition2 {
  customSkillId: string;
  version: string;
  creatorIds: string[];
  nameTh: string;
  descriptionTh: string;
  worldScope: WorldType | 'common';
  sourcePowerIds: string[];
  sourceSkillIds: string[];
  componentIds: string[];
  effectHandlerId: TypedEffectType2;
  validatedParameters: {
    magnitude: number;
    range: number;
    duration: number;
    resourceCost: number;
    cooldownMonths: number;
    reliabilityPct: number;
  };
  stackingPolicy: EffectStackingPolicy2;
  targetType: TypedEffectHandlerContract2['validTargetTypes'][number];
  researchRecordIds: string[];
  stage: PowerResearchStage2;
  limitationsTh: string[];
  accessRules: 'CREATOR_ONLY' | 'DISCIPLES_AND_SCHOOL' | 'PUBLIC_ARCHIVE';
  isFusionResult: boolean;
  fusionDepth: number; // Strictly <= 1 (no recursive fusion exploit)
  createdWorldMonth: number;
}

export interface SkillFusionPattern2 {
  patternId: string;
  nameTh: string;
  descriptionTh: string;
  worldScope: WorldType | 'common';
  sourceTagA: string;
  sourceTagB: string;
  requiredComponentSlots: SkillComponentSlot2[];
  resultEffectHandlerId: TypedEffectType2;
  minMastery: number;
  requiredKnowledgeTag?: string;
  requiresPostFirstGate?: boolean;
  resourceCost: number;
  magnitudeCap: number;
  preservesSourceSkills: boolean;
  limitationsTh: string[];
}

export interface PowerAssessmentRecord2 {
  assessmentId: string;
  actorId: string;
  authorityNameTh: string;
  worldMonth: number;
  ageMonths: number;
  isAwakened: boolean;
  hasHunterLicense: boolean;
  originalPowerRarity: PowerRarity2 | 'NONE';
  estimatedCombatRating: number;
  effectiveCapabilityScore: number;
  observedPerformanceScore: number;
  certifiedRank: RankTier;
  previousRank: RankTier;
  passed: boolean;
  criteriaNotesTh: string[];
}

export interface SummonedEntityRecord2 {
  entityId: string;
  ownerId: string;
  sourceSkillId: string;
  nameTh: string;
  role: 'GUARDIAN' | 'SCOUT' | 'ELEMENTAL' | 'CONSTRUCT';
  powerValue: number;
  createdWorldMonth: number;
  expiresWorldMonth: number;
  active: boolean;
}

export interface PowerEffectTrace2 {
  traceId: string;
  worldMonth: number;
  actorId: string;
  targetId: string;
  skillId: string;
  effectType: TypedEffectType2;
  steps: Array<{
    step:
      | 'SKILL_ACTIVATED'
      | 'VALIDATE_ACTOR'
      | 'VALIDATE_TARGET'
      | 'CHECK_AVAILABILITY'
      | 'RESERVE_RESOURCES'
      | 'EVALUATE_CONTEXT'
      | 'RESOLVE_EFFECTS'
      | 'APPLY_STACKING'
      | 'VALIDATE_DIFF'
      | 'COMMIT_TRANSACTION'
      | 'RECORD_OUTCOME';
    ok: boolean;
    detailTh: string;
  }>;
  finalValue: number;
  resourceSpent: number;
  stackingPolicyApplied: EffectStackingPolicy2;
  contextMultiplier: number;
  succeeded: boolean;
}

export interface PowerLegacyTransferRecord2 {
  legacyTransferId: string;
  ancestorId: string;
  ancestorNameTh: string;
  heirId: string;
  preservedPowerHistoryCount: number;
  accessibleManualIds: string[];
  accessibleCustomSkillIds: string[];
  accessibleSchoolIds: string[];
  inheritedFreeMastery: 0; // Invariant: strictly 0
  inheritedFreeRank: false; // Invariant: strictly false
  worldMonth: number;
  summaryTh: string;
}

export interface UltimatePowerRuntimeState2 {
  version: string;
  powerInstancesByActorId: Record<string, PowerInstance2>;
  learnedSkillsByActorId: Record<string, Record<string, {
    skillId: string;
    mastery: number;
    acquiredWorldMonth: number;
    source: string;
    lastUsedWorldMonth: number;
  }>>;
  customSkillsById: Record<string, CustomSkillDefinition2>;
  researchProjectsById: Record<string, PowerResearchProject2>;
  breakthroughRecordsById: Record<string, BreakthroughRecord2>;
  assessmentsById: Record<string, PowerAssessmentRecord2>;
  summonedEntitiesById: Record<string, SummonedEntityRecord2>;
  activeEffectsByActorId: Record<string, Array<{
    effectInstanceId: string;
    sourceSkillId: string;
    effectType: TypedEffectType2;
    stackingPolicy: EffectStackingPolicy2;
    magnitude: number;
    appliedWorldMonth: number;
    expiresWorldMonth: number;
  }>>;
  powerLegacyTransfersById: Record<string, PowerLegacyTransferRecord2>;
  milestoneResolutionLocksByKey: Record<string, {
    milestoneKey: string;
    characterId: string;
    worldMonth: number;
    definitionId: string;
    rarity: PowerRarity2 | 'NONE';
    outcome: 'BLESSING_GRANTED' | 'NO_BLESSING' | 'AWAKENED' | 'UNAWAKENED' | 'SECOND_AWAKENED';
    rngSeedRef: string;
  }>;
  effectTraces: PowerEffectTrace2[];
  discoveredKnowledgeTagsByActorId: Record<string, string[]>;
  npcPowerTickLastMonth: number;
  nextSequence: number;
}

export interface PowerExplorerReadModel2 {
  actorId: string;
  worldType: WorldType;
  worldMonth: number;
  ageMonths: number;
  isAge12MilestoneReached: boolean;
  isFirstGateOpened: boolean;
  powerStatus: PowerStatus2;
  powerStatusLabelTh: string;
  powerDefinition: PowerDefinition2 | null;
  powerInstance: PowerInstance2 | null;
  originalRarityLabelTh: string;
  currentClassificationLabelTh: string;
  derivedAttributes: PowerAttributeVector2 | null;
  individualIdentitySummaryTh: string;
  identityTags: string[];
  limitationsTh: string[];
  resourceSummary: {
    labelTh: string;
    current: number;
    max: number;
    recoveryPerMonth: number;
  } | null;
  learnedSkills: Array<{
    skill: PowerSkillDefinition2 | CustomSkillDefinition2;
    isCustom: boolean;
    mastery: number;
    isUsableNow: boolean;
    unavailableReasonsTh: string[];
  }>;
  discoveredEvolutions: Array<{
    node: EvolutionNode2;
    isUnlocked: boolean;
    canUnlockNow: boolean;
    missingRequirementsTh: string[];
  }>;
  undiscoveredEvolutionHintCount: number; // Never reveals hidden names/effects!
  activeResearchProjects: PowerResearchProject2[];
  completedCustomSkills: CustomSkillDefinition2[];
  professionalApplications: Array<{
    application: PowerProfessionalApplication2;
    isEligible: boolean;
    blockersTh: string[];
  }>;
  hunterCertificationSummary: {
    isHunterWorld: boolean;
    isAwakened: boolean;
    hasHunterLicense: boolean;
    certifiedRank: RankTier;
    estimatedCombatRating: number;
    latestAssessment: PowerAssessmentRecord2 | null;
  };
  recentBreakthroughs: BreakthroughRecord2[];
  recentEffectTraces: PowerEffectTrace2[];
  activeSummons: SummonedEntityRecord2[];
}

export interface PowerDeveloperDiagnosticsReport2 {
  version: string;
  worldMonth: number;
  counts: {
    divineBlessings: number;
    hunterPowers: number;
    totalSkills: number;
    commonSkills: number;
    isekaiSkills: number;
    hunterSkills: number;
    evolutionNodes: number;
    skillComponents: number;
    fusionPatterns: number;
    researchTemplates: number;
    typedEffectHandlers: number;
    powerStorylets: number;
    powerStoryArcs: number;
  };
  contentValidation: {
    valid: boolean;
    errors: string[];
  };
  runtimeInvariants: {
    valid: boolean;
    errors: string[];
  };
  activeInstancesCount: number;
  compiledCustomSkillsCount: number;
  activeResearchCount: number;
  activeSummonsCount: number;
  recentTraces: PowerEffectTrace2[];
}

// =========================================================================
// 17. PHASE 11.6 DYNAMIC CIVILIZATION & ERA EVOLUTION TYPES (Sections 3-53)
// =========================================================================

export type CivilizationDimensionKey2 =
  | 'knowledge'
  | 'education'
  | 'science'
  | 'magic'
  | 'technology'
  | 'industry'
  | 'infrastructure'
  | 'healthcare'
  | 'economy'
  | 'institutions'
  | 'communication'
  | 'sustainability';

export type CivilizationDevelopmentVector2 = Record<CivilizationDimensionKey2, number>;

export type EraTierId2 =
  // 6 Isekai Eras (Section 7)
  | 'ERA_ISE_01_TRADITIONAL_KINGDOMS'
  | 'ERA_ISE_02_ARCANE_SCHOLARSHIP'
  | 'ERA_ISE_03_MAGICAL_INNOVATION'
  | 'ERA_ISE_04_MAGICAL_INDUSTRIALIZATION'
  | 'ERA_ISE_05_ADVANCED_ARCANE'
  | 'ERA_ISE_06_FUTURE_ARCANE'
  // 6 Hunter Eras (Section 8)
  | 'ERA_HUN_01_MODERN_WORLD'
  | 'ERA_HUN_02_FIRST_GATE'
  | 'ERA_HUN_03_HUMAN_ADAPTATION'
  | 'ERA_HUN_04_DIMENSIONAL_INDUSTRIALIZATION'
  | 'ERA_HUN_05_POWER_TECH_INTEGRATION'
  | 'ERA_HUN_06_ADVANCED_DIMENSIONAL';

export interface EraDefinition2 {
  eraId: EraTierId2;
  order: number; // 1..6
  worldScope: WorldType;
  nameTh: string;
  descriptionTh: string;
  requiredMilestones: string[];
  requiredTechnologies: string[];
  minDiscoveredTechCount: number;
  requiredAdoptionConditions: {
    minAdoptedTechCount: number;
    minAverageAdoptionPct: number;
  };
  requiredInstitutionalConditions: {
    minOperationalInstitutions: number;
    requiredInstitutionTypes: string[];
  };
  requiredInfrastructure: {
    minOperationalAssets: number;
    requiredCategories: InfrastructureCategory2[];
  };
  developmentThresholds: Partial<CivilizationDevelopmentVector2>;
  sustainMonths: number; // Hysteresis sustain window (prevents monthly flip-flop)
  transitionRules: string[];
  regressionRules: {
    maxDegradedInfraRatio: number;
    minDevelopmentFloor: number;
    sustainDeclineMonths: number;
  };
  availableContentTags: string[];
  requiresPostFirstGate: boolean;
}

export interface EraTransitionRecord2 {
  transitionId: string;
  scope: 'WORLD' | 'REGION';
  targetId: string; // worldId or regionId
  fromEraId: EraTierId2;
  toEraId: EraTierId2;
  direction: 'ADVANCE' | 'REGRESSION';
  worldMonth: number;
  sustainMonthsVerified: number;
  evidenceSummaryTh: string;
  supportingTechIds: string[];
  supportingInfrastructureIds: string[];
  originRecordIds: string[];
}

export type TechnologyLifecycleStatus2 =
  | 'CONCEPT'
  | 'RESEARCHING'
  | 'PROTOTYPE'
  | 'VALIDATED'
  | 'AVAILABLE_FOR_PRODUCTION'
  | 'EARLY_ADOPTION'
  | 'ESTABLISHED'
  | 'OBSOLETE'
  | 'DORMANT'
  | 'LOST_KNOWLEDGE';

export type TechnologyDomainTag2 =
  | 'KNOWLEDGE'
  | 'EDUCATION'
  | 'AGRICULTURE'
  | 'MEDICINE'
  | 'ENGINEERING'
  | 'ENERGY'
  | 'TRANSPORT'
  | 'COMMUNICATION'
  | 'MANUFACTURING'
  | 'MATERIALS'
  | 'MAGIC_ARCANE'
  | 'ENCHANTMENT'
  | 'ALCHEMY'
  | 'MANA_INFRA'
  | 'DIMENSIONAL_SCIENCE'
  | 'GATE_DETECTION'
  | 'HUNTER_GEAR'
  | 'PUBLIC_SAFETY'
  | 'ECOLOGY'
  | 'GOVERNANCE';

export interface TechnologyDefinition2 {
  technologyId: string;
  version: string;
  nameTh: string;
  descriptionTh: string;
  worldScope: 'common' | WorldType;
  requiresPostFirstGate: boolean;
  minEraOrder: number; // 1..6 (advisory historical context, NEVER auto-unlocks by Era alone!)
  domainTags: TechnologyDomainTag2[];
  prerequisiteTechnologyIds: string[];
  alternativePrerequisiteGroups?: string[][];
  requiredKnowledgeIds: string[];
  requiredSkills: string[];
  researchTemplateId: string;
  requiredResources: Record<string, number>;
  requiredFacilities: InfrastructureCategory2[];
  requiredCapabilities: string[];
  outputDefinitions: {
    productionEfficiencyDeltaPct: number;
    productQualityDelta: number;
    transportCostDeltaPct: number;
    healthcareDelta: number;
    educationDelta: number;
    sustainabilityDelta: number;
    unlockedCareerTags: string[];
  };
  adoptionRequirements: {
    minProductionCapacity: number;
    requiredWorkforceSkill: string;
    unitProductionCostMoney: number;
    unitMaterialKey: string;
    unitMaterialAmount: number;
    maintenanceCostPerMonth: number;
  };
  maintenanceRequirements: {
    monthlyDecayRate: number;
    requiredResourceKey: string;
    requiredResourceAmount: number;
  };
  limitations: string[];
  affectedSystems: string[];
  discoverabilityRules: {
    publiclyDiscoverable: boolean;
    requiresPowerAlignment?: boolean;
    nonAwakenedAccessible: boolean;
  };
  supersedesTechId?: string;
}

export interface TechnologyResearchTemplate2 {
  templateId: string;
  worldScope: 'common' | WorldType;
  requiresPostFirstGate: boolean;
  targetTechnologyId?: string;
  titleTh: string;
  researchQuestionTh: string;
  domainTag: TechnologyDomainTag2;
  requiredKnowledgeIds: string[];
  requiredMinInt: number;
  requiredFacilities: InfrastructureCategory2[];
  requiredBudgetMoney: number;
  requiredMaterials: Record<string, number>;
  targetMonths: number;
  baseSuccessChance: number; // 0.35..0.85
  outcomeType:
    | 'NEW_TECHNOLOGY'
    | 'NEW_KNOWLEDGE'
    | 'IMPROVED_METHOD'
    | 'VERIFIED_LIMITATION'
    | 'PROTOTYPE';
}

export interface CivilizationResearchProject2 {
  projectId: string;
  templateId: string;
  targetTechnologyId?: string;
  regionId: string;
  organizationId?: string;
  leadActorId: string;
  researcherIds: string[];
  titleTh: string;
  researchQuestionTh: string;
  worldScope: 'common' | WorldType;
  stage: 'CONCEPT' | 'RESEARCHING' | 'PROTOTYPE' | 'VALIDATED' | 'FAILED' | 'SUSPENDED';
  progressPercent: number;
  monthsSpent: number;
  targetMonths: number;
  budgetSpent: number;
  budgetRequired: number;
  materialsAllocated: Record<string, number>;
  experimentCount: number;
  failureLessonsTh: string[];
  startedWorldMonth: number;
  completedWorldMonth?: number;
  status: 'ACTIVE' | 'COMPLETED' | 'FAILED' | 'SUSPENDED';
  originRecordIds: string[];
}

export type KnowledgeAccessRights2 =
  | 'PUBLIC'
  | 'INSTITUTIONAL'
  | 'PROPRIETARY'
  | 'LICENSED';

export type KnowledgeDepthLevel2 =
  | 'AWARENESS'
  | 'DOCUMENT_ACCESS'
  | 'THEORY_UNDERSTOOD'
  | 'APPLIED_CAPABILITY'
  | 'REPRODUCTION_CAPABLE';

export interface TechnologyKnowledgeRecord2 {
  knowledgeRecordId: string;
  technologyId: string;
  technologyVersion: string;
  discovererIds: string[]; // Separate independent discoveries tracked via origin records
  discovererOrganizationId?: string;
  originRegionId: string;
  discoveredWorldMonth: number;
  lifecycleStatus: TechnologyLifecycleStatus2;
  accessRights: KnowledgeAccessRights2;
  holderRegionIds: string[];
  holderOrganizationIds: string[];
  holderActorDepthById: Record<string, KnowledgeDepthLevel2>;
  independentDiscoveryOrigins: Array<{
    originId: string;
    discovererId: string;
    regionId: string;
    worldMonth: number;
    rewardClaimed: boolean;
  }>;
  preservationMediums: Array<'TEXT_ARCHIVE' | 'INSTITUTION_CURRICULUM' | 'LIVING_SCHOLARS' | 'GUILD_BLUEPRINT'>;
  isLegacyUnknownOrigin?: boolean;
}

export interface KnowledgeDiffusionTransferRecord2 {
  transferId: string;
  knowledgeId: string;
  technologyId?: string;
  sourceOwnerId: string;
  recipientId: string;
  recipientType: 'ACTOR' | 'ORGANIZATION' | 'REGION';
  channelId:
    | 'BOOKS'
    | 'ACADEMIC_PUBLICATION'
    | 'TEACHING'
    | 'APPRENTICESHIP'
    | 'COLLABORATION'
    | 'TRADE'
    | 'RESEARCH_INSTITUTION'
    | 'MIGRATION'
    | 'COMMUNICATION_NETWORK'
    | 'LICENSING';
  accessRights: KnowledgeAccessRights2;
  grantedDepth: KnowledgeDepthLevel2;
  masteryGrantedDirectly: 0; // Invariant: publication/transfer NEVER grants free mastery!
  startWorldMonth: number;
  completionWorldMonth: number;
  status: 'COMPLETED' | 'REJECTED';
  originRecordIds: string[];
}

export interface TechnologyAdoptionPattern2 {
  patternId: string;
  worldScope: 'common' | WorldType;
  nameTh: string;
  domainTag: TechnologyDomainTag2;
  requiredInfraCategories: InfrastructureCategory2[];
  maxMonthlyAdoptionUnits: number;
  workforceRatioPerUnit: number;
  maintenanceSensitivity: number;
  obsolescenceGraceMonths: number;
}

export interface TechnologyAdoptionRecord2 {
  adoptionId: string;
  technologyId: string;
  technologyVersion: string;
  regionId: string;
  organizationId?: string;
  eligibleCapacity: number; // Always >= 1 (zero division impossible!)
  installedCapacity: number; // Real manufactured/installed units
  operationalCapacity: number; // Bounded by installedCapacity * maintenance/resource readiness
  activeUsage: number; // Strictly <= operationalCapacity
  maintenanceState: 'OPTIMAL' | 'ADEQUATE' | 'DEGRADED' | 'SUSPENDED';
  lifecycleStatus: TechnologyLifecycleStatus2;
  productionTransactionsCount: number;
  lastUpdatedWorldMonth: number;
  adoptionHistory: Array<{
    worldMonth: number;
    deltaInstalled: number;
    operationalCapacity: number;
    reasonTh: string;
  }>;
}

export type InfrastructureCategory2 =
  | 'TRANSPORTATION_ROUTE'
  | 'ROAD_BRIDGE'
  | 'PORT_HUB'
  | 'PUBLIC_TRANSIT'
  | 'WATER_SYSTEM'
  | 'ENERGY_SYSTEM'
  | 'COMMUNICATION_SYSTEM'
  | 'WAREHOUSE'
  | 'RESEARCH_FACILITY'
  | 'EDUCATIONAL_FACILITY'
  | 'HEALTHCARE_FACILITY'
  | 'PRODUCTION_FACILITY'
  | 'MAGICAL_INFRASTRUCTURE'
  | 'GATE_MONITORING_FACILITY';

export type InfrastructureOperationalStatus2 =
  | 'PLANNED'
  | 'APPROVED'
  | 'UNDER_CONSTRUCTION'
  | 'OPERATIONAL'
  | 'DEGRADED'
  | 'SUSPENDED'
  | 'RETIRED'
  | 'DESTROYED';

export interface InfrastructureDefinition2 {
  definitionId: string;
  nameTh: string;
  descriptionTh: string;
  worldScope: 'common' | WorldType;
  requiresPostFirstGate: boolean;
  category: InfrastructureCategory2;
  requiredTechnologyIds: string[];
  constructionCostMoney: number;
  constructionMaterials: Record<string, number>;
  constructionMonths: number;
  baseCapacity: number;
  monthlyMaintenanceMoney: number;
  monthlyMaintenanceResourceKey: string;
  monthlyMaintenanceResourceQty: number;
  serviceEffects: {
    educationDelta: number;
    healthcareDelta: number;
    transportDelta: number;
    industryDelta: number;
    communicationDelta: number;
    safetyDelta: number;
    sustainabilityDelta: number;
  };
}

export interface InfrastructureAsset2 {
  infrastructureId: string;
  definitionId: string;
  category: InfrastructureCategory2;
  nameTh: string;
  locationId: string; // regionId / settlementId
  ownerId: string;
  operatorId: string;
  constructionProjectId?: string;
  capacity: number;
  operationalCapacity: number; // Strictly 0 unless status === 'OPERATIONAL' or 'DEGRADED'
  operationalStatus: InfrastructureOperationalStatus2;
  condition: number; // 0..100
  maintenanceCostMoney: number;
  lastMaintainedWorldMonth: number;
  serviceAreaRegionIds: string[];
  connectedAssetIds: string[];
  builtWorldMonth?: number;
}

export interface CivilizationProjectTemplate2 {
  templateId: string;
  worldScope: 'common' | WorldType;
  requiresPostFirstGate: boolean;
  nameTh: string;
  descriptionTh: string;
  projectKind:
    | 'NEW_SETTLEMENT_EXPANSION'
    | 'UNIVERSITY_CAMPUS'
    | 'RESEARCH_CENTER'
    | 'TRADE_CORRIDOR'
    | 'TRANSIT_NETWORK'
    | 'ENERGY_HUB'
    | 'ARCANE_ACADEMY'
    | 'COMMUNICATION_GRID'
    | 'REGIONAL_RECOVERY'
    | 'NEW_INDUSTRY_COMPLEX'
    | 'GATE_SAFETY_NETWORK';
  resultingInfrastructureDefId: string;
  requiredTechnologyIds: string[];
  requiredBudgetMoney: number;
  requiredMaterials: Record<string, number>;
  requiredLaborMonths: number;
  requiredSpecialistsCount: number;
  minYearsScale: number;
}

export interface CivilizationProject2 {
  projectId: string;
  templateId: string;
  nameTh: string;
  regionId: string;
  ownerId: string; // Organization or Nation ID (survives individual death!)
  leadActorId: string;
  legalAuthorityId: string;
  resultingInfrastructureId?: string;
  budgetCommitted: number;
  budgetRequired: number;
  materialsCommitted: Record<string, number>;
  materialsRequired: Record<string, number>;
  laborInvestedMonths: number;
  laborRequiredMonths: number;
  progressPercent: number;
  status:
    | 'PLANNING'
    | 'APPROVED'
    | 'CONSTRUCTING'
    | 'TESTING'
    | 'COMPLETED'
    | 'DELAYED'
    | 'SCOPED_DOWN'
    | 'TERMINATED';
  startedWorldMonth: number;
  completedWorldMonth?: number;
  contributorRolesByActorId: Record<string, CivilizationContributionRole2[]>;
  successionHistory: Array<{
    worldMonth: number;
    previousLeadId: string;
    newLeadId: string;
    reasonTh: string;
  }>;
}

export type InstitutionalLifecycleStatus2 =
  | 'FOUNDING'
  | 'OPERATING'
  | 'GROWING'
  | 'RESTRUCTURING'
  | 'STABLE'
  | 'DISTRESSED'
  | 'SUSPENDED'
  | 'CLOSED'
  | 'MERGED';

export interface InstitutionalEvolutionPath2 {
  pathId: string;
  worldScope: 'common' | WorldType;
  nameTh: string;
  fromStageTh: string;
  toStageTh: string;
  requiredFunding: number;
  requiredStaffCount: number;
  requiredTechIds: string[];
  requiredInfraCategory: InfrastructureCategory2;
  educationCapacityGain: number;
  researchCapacityGain: number;
}

export interface HistoricalInstitution2 {
  institutionId: string;
  nameTh: string;
  regionId: string;
  institutionType:
    | 'EDUCATION'
    | 'RESEARCH'
    | 'HEALTHCARE'
    | 'GUILD'
    | 'FINANCE'
    | 'ADMINISTRATION'
    | 'MAGIC_ACADEMY'
    | 'HUNTER_BUREAU';
  founderIds: string[];
  foundedWorldMonth: number;
  lifecycleStatus: InstitutionalLifecycleStatus2;
  tier: number; // 1..4 (only advances from real funding/staff/facilities/demand)
  staffCount: number;
  fundingReserve: number;
  studentOrClientCapacity: number;
  adoptedCurriculumTechIds: string[];
  serviceActive: boolean; // Strictly false when CLOSED or SUSPENDED!
  achievementHistoryTh: string[];
}

export interface PoliticalTransitionRecord2 {
  transitionId: string;
  politicalEntityId: string;
  entityNameTh: string;
  transitionType:
    | 'LEADERSHIP_CHANGE'
    | 'POLICY_REFORM'
    | 'INSTITUTIONAL_REFORM'
    | 'REGIME_ADAPTATION'
    | 'ALLIANCE_FORMATION'
    | 'FEDERATION_MERGE'
    | 'TERRITORIAL_SECESSION'
    | 'STATE_DISSOLUTION';
  worldMonth: number;
  participantIds: string[];
  authorityBasisTh: string;
  publicSupportPct: number;
  originRecordIds: string[];
  territorialRegionIds: string[];
  preservedTreatyIds: string[];
  successorEntityId?: string;
  predecessorEntityId?: string;
  summaryTh: string;
}

export interface CivilizationCooperationAgreement2 {
  agreementId: string;
  titleTh: string;
  domain:
    | 'RESEARCH'
    | 'EDUCATION'
    | 'TRADE'
    | 'INFRASTRUCTURE'
    | 'HEALTHCARE'
    | 'RESOURCE_MANAGEMENT'
    | 'TECHNOLOGY_TRANSFER'
    | 'CERTIFICATION'
    | 'GATE_SAFETY'
    | 'MAGICAL_EXCHANGE';
  participantEntityIds: string[];
  authorityActorId: string;
  signedWorldMonth: number;
  durationMonths: number;
  resourceCommitmentMoney: number;
  status: 'ACTIVE' | 'EXPIRED' | 'TERMINATED';
  termsSummaryTh: string;
  grantsFreeTechnology: false; // Invariant: treaties NEVER hand out free technology!
}

export type ResourceClassification2 =
  | 'RENEWABLE'
  | 'NON_RENEWABLE'
  | 'RECOVERABLE'
  | 'GENERATED_BY_WORLD_RULE';

export interface EnvironmentalResourceProfileDef2 {
  profileId: string;
  worldScope: 'common' | WorldType;
  nameTh: string;
  climateType: 'TEMPERATE' | 'MONSOON_TROPICAL' | 'HIGHLAND' | 'ARID_STEPPE' | 'COASTAL_METROPOLIS' | 'MANA_LEYLINE' | 'GATE_ANOMALY_BELT';
  waterBase: number;
  soilBase: number;
  ecosystemBase: number;
  hazardBase: number;
  primaryResourceKey: string;
  resourceClass: ResourceClassification2;
  initialReserveQty: number;
  monthlyRegenRate: number;
  maxReserveCap: number;
  recyclingEfficiency: number;
}

export interface EnvironmentalProfile2 {
  regionId: string;
  profileDefId: string;
  climateLabelTh: string;
  currentSeason: 'SPRING' | 'SUMMER' | 'AUTUMN' | 'WINTER';
  waterAvailability: number; // 0..100
  soilProductivity: number; // 0..100
  ecosystemCondition: number; // 0..100
  environmentalPressure: number; // 0..100
  hazardExposure: number; // 0..100
  agricultureModifier: number; // 0.6..1.3
  transportModifier: number; // 0.7..1.2
  lastUpdatedWorldMonth: number;
}

export interface ResourceReserve2 {
  reserveId: string;
  regionId: string;
  resourceKey: string;
  resourceNameTh: string;
  classification: ResourceClassification2;
  initialQuantity: number;
  remainingQuantity: number; // Strictly >= 0
  maxCapacity: number;
  extractedTotal: number;
  consumedTotal: number;
  regeneratedTotal: number;
  recycledTotal: number;
  transferredOutTotal: number;
  transferredInTotal: number;
  lostTotal: number;
  monthlyRegenRate: number;
  recyclingRate: number;
}

export interface CivilizationCrisisRecord2 {
  crisisId: string;
  crisisType:
    | 'SUPPLY_SHORTAGE'
    | 'ECONOMIC_DOWNTURN'
    | 'INFRASTRUCTURE_FAILURE'
    | 'INSTITUTIONAL_INSTABILITY'
    | 'NATURAL_DISASTER'
    | 'RESOURCE_DEPLETION'
    | 'RESEARCH_SETBACK'
    | 'GATE_SURGE_CRISIS'
    | 'POLITICAL_CONFLICT';
  titleTh: string;
  causeSummaryTh: string;
  originRecordIds: string[];
  affectedRegionIds: string[];
  affectedResourceKeys: string[];
  severity: number; // 1..100
  startedWorldMonth: number;
  resolvedWorldMonth?: number;
  status: 'ACTIVE' | 'RECOVERING' | 'RESOLVED';
  recoveryProjectId?: string;
  recoveryProgressPct: number;
  aftermathSummaryTh?: string;
}

export type CivilizationContributionRole2 =
  | 'INITIATOR'
  | 'RESEARCHER'
  | 'CO_RESEARCHER'
  | 'FUNDER'
  | 'OPERATOR'
  | 'PUBLISHER'
  | 'APPLICATOR';

export interface HistoricalContributionEntry2 {
  actorId: string;
  actorNameTh: string;
  role: CivilizationContributionRole2;
  verifiedRecordId: string;
  worldMonth: number;
  detailTh: string;
}

export type HistoricalScope2 =
  | 'PERSONAL'
  | 'FAMILY'
  | 'DYNASTY'
  | 'COMMUNITY'
  | 'REGIONAL'
  | 'NATIONAL'
  | 'WORLD';

export interface HistoricalPeriod2 {
  periodId: string;
  worldId: string;
  eraId: EraTierId2;
  nameTh: string;
  startWorldMonth: number;
  endWorldMonth?: number;
  definingEventsCount: number;
  summaryTh: string;
}

export interface HistoricalRecord2 {
  recordId: string;
  worldId: string;
  worldMonth: number;
  historicalPeriodId: string;
  eventType:
    | 'TECHNOLOGY_DISCOVERY'
    | 'MAJOR_INVENTION'
    | 'INSTITUTION_FOUNDING'
    | 'INFRASTRUCTURE_COMPLETION'
    | 'ERA_TRANSITION'
    | 'POLITICAL_TRANSITION'
    | 'MAJOR_CULTURAL_CHANGE'
    | 'ECONOMIC_TRANSFORMATION'
    | 'WORLD_CRISIS'
    | 'RECOVERY'
    | 'PROFESSIONAL_ACHIEVEMENT'
    | 'HISTORICAL_LEGACY';
  titleTh: string;
  summaryTh: string;
  regionIds: string[];
  participantIds: string[];
  organizationIds: string[];
  originRecordIds: string[];
  actualStateChanges: string[];
  contributionRecords: HistoricalContributionEntry2[];
  visibilityScope: HistoricalScope2;
}

export interface CivilizationMilestone2 {
  milestoneId: string;
  worldMonth: number;
  regionId?: string;
  category: 'ERA' | 'TECHNOLOGY' | 'INFRASTRUCTURE' | 'INSTITUTION' | 'POLITICS' | 'RECOVERY';
  titleTh: string;
  originRecordId: string;
}

export interface HistoricalFigureLegacyRecord2 {
  actorId: string;
  actorNameTh: string;
  isAlive: boolean;
  verifiedContributions: HistoricalContributionEntry2[];
  foundedInstitutionIds: string[];
  discoveredTechnologyIds: string[];
  completedMegaprojectIds: string[];
  recognitionLevel: 'LOCAL_RECORD' | 'REGIONAL_SCHOLAR' | 'NATIONAL_PIONEER' | 'HISTORICAL_LANDMARK';
  summaryTh: string;
}

export interface RegionalDevelopmentProfile2 {
  regionId: string;
  regionNameTh: string;
  specializationFocus: string;
  currentEraId: EraTierId2;
  eraSustainCounterMonths: number;
  pendingEraCandidateId?: EraTierId2;
  declineSustainCounterMonths: number;
  developmentVector: CivilizationDevelopmentVector2;
  populationVerifiedTotal: number;
  populationBirthsTotal: number;
  populationDeathsTotal: number;
  populationNetMigrationTotal: number;
  settlementRoleTh: string;
  nameHistoryTh: Array<{ worldMonth: number; nameTh: string; recordId: string }>;
  dirty: boolean;
  lastComputedWorldMonth: number;
}

export interface CivilizationProfile2 {
  worldId: string;
  worldType: WorldType;
  worldEraId: EraTierId2;
  worldEraSustainMonths: number;
  pendingWorldEraCandidateId?: EraTierId2;
  aggregateDevelopmentVector: CivilizationDevelopmentVector2;
  currentHistoricalPeriodId: string;
  activeMainStoryEraModTh: string;
  lastQuarterlyTickMonth: number;
  lastYearlyTickMonth: number;
  lastLongTermTickMonth: number;
}

export interface CivilizationRuntimeState2 {
  version: string;
  profile: CivilizationProfile2;
  regionalProfilesById: Record<string, RegionalDevelopmentProfile2>;
  eraTransitionHistory: EraTransitionRecord2[];
  techKnowledgeByTechId: Record<string, TechnologyKnowledgeRecord2>;
  techAdoptionsByKey: Record<string, TechnologyAdoptionRecord2>; // `${regionId}::${techId}`
  researchProjectsById: Record<string, CivilizationResearchProject2>;
  knowledgeTransfersById: Record<string, KnowledgeDiffusionTransferRecord2>;
  infrastructureAssetsById: Record<string, InfrastructureAsset2>;
  megaprojectsById: Record<string, CivilizationProject2>;
  institutionsById: Record<string, HistoricalInstitution2>;
  politicalTransitionsById: Record<string, PoliticalTransitionRecord2>;
  cooperationAgreementsById: Record<string, CivilizationCooperationAgreement2>;
  environmentsByRegionId: Record<string, EnvironmentalProfile2>;
  resourceReservesByKey: Record<string, ResourceReserve2>; // `${regionId}::${resourceKey}`
  crisesById: Record<string, CivilizationCrisisRecord2>;
  historicalPeriodsById: Record<string, HistoricalPeriod2>;
  historicalRecords: HistoricalRecord2[];
  milestones: CivilizationMilestone2[];
  historicalFiguresByActorId: Record<string, HistoricalFigureLegacyRecord2>;
  itemVersionSnapshotsById: Record<string, { itemId: string; technologyId: string; version: string; createdMonth: number }>;
  nextSequence: number;
}

export interface CivilizationExplorerReadModel2 {
  worldMonth: number;
  worldYear: number;
  worldType: WorldType;
  worldEra: {
    eraId: EraTierId2;
    nameTh: string;
    descriptionTh: string;
    order: number;
    sustainMonthsProgress: number;
    nextEraNameTh: string | null;
    nextEraMissingRequirementsTh: string[];
  };
  worldDevelopmentVector: CivilizationDevelopmentVector2;
  currentRegionId: string;
  regions: Array<{
    profile: RegionalDevelopmentProfile2;
    eraNameTh: string;
    environment: EnvironmentalProfile2 | null;
    reserves: ResourceReserve2[];
    operationalInfraCount: number;
    adoptedTechCount: number;
  }>;
  knownTechnologies: Array<{
    definition: TechnologyDefinition2;
    knowledge: TechnologyKnowledgeRecord2;
    regionalAdoption: TechnologyAdoptionRecord2 | null;
    actorDepth: KnowledgeDepthLevel2;
    canAdoptInCurrentRegion: boolean;
    adoptionBlockersTh: string[];
  }>;
  hiddenResearchCount: number; // Never leaks hidden secret research names!
  activeResearchProjects: CivilizationResearchProject2[];
  megaprojects: CivilizationProject2[];
  institutions: HistoricalInstitution2[];
  politicalTransitions: PoliticalTransitionRecord2[];
  cooperations: CivilizationCooperationAgreement2[];
  infrastructureAssets: InfrastructureAsset2[];
  activeCrises: CivilizationCrisisRecord2[];
  worldChronicle: HistoricalRecord2[];
  historicalPeriods: HistoricalPeriod2[];
  historicalFigures: HistoricalFigureLegacyRecord2[];
  playerLegacy: HistoricalFigureLegacyRecord2 | null;
}

export interface CivilizationDiagnosticsReport2 {
  version: string;
  worldMonth: number;
  counts: {
    eraDefinitions: number;
    technologyDefinitions: number;
    commonTechnologies: number;
    isekaiTechnologies: number;
    hunterTechnologies: number;
    researchTemplates: number;
    infrastructureDefinitions: number;
    megaprojectTemplates: number;
    institutionalPaths: number;
    adoptionPatterns: number;
    environmentalProfiles: number;
    civilizationStorylets: number;
    civilizationStoryArcs: number;
  };
  contentValidation: {
    valid: boolean;
    errors: string[];
  };
  runtimeInvariants: {
    valid: boolean;
    errors: string[];
  };
  discoveredTechCount: number;
  activeAdoptionsCount: number;
  operationalInfraCount: number;
  activeMegaprojectsCount: number;
  historicalRecordsCount: number;
  eraTransitionsCount: number;
}

// =========================================================================
// 19. PHASE 11.7 GLOBAL ECONOMY & INDUSTRIAL SIMULATION TYPES (Sections 1-65)
// =========================================================================

export type FinancialAccountType2 =
  | 'PERSONAL'
  | 'HOUSEHOLD'
  | 'BUSINESS'
  | 'ORGANIZATION'
  | 'BANK'
  | 'GOVERNMENT'
  | 'ESCROW'
  | 'TRANSIT'
  | 'INVESTMENT';

export interface CurrencyDefinition2 {
  currencyId: string;
  worldScope: WorldType | 'common';
  nameTh: string;
  symbol: string;
  minorUnitScale: number; // Integer minor units scale (1 = integer unit, 100 = cents)
  conversionRateToBase: number; // Strictly positive finite rate
  exchangeSpreadPct: number; // Bid/ask fee spread to prevent round-trip arbitrage
  issuingAuthorityId: string;
}

export interface FinancialAccount2 {
  accountId: string;
  ownerId: string;
  accountType: FinancialAccountType2;
  currencyId: string;
  labelTh: string;
  balance: number; // Available balance (for PERSONAL player cash, mirrors canonical state.character.stats.money)
  reservedBalance: number; // Held in active orders/escrow
  createdWorldMonth: number;
  lastUpdatedWorldMonth: number;
  frozen?: boolean;
}

export interface LedgerAccountEntry2 {
  accountId: string;
  side: 'DEBIT' | 'CREDIT';
  amount: number; // Strictly >= 0 finite
  memoTh?: string;
}

export interface LedgerResourceEntry2 {
  inventoryScopeId: string;
  commodityId: string;
  movementType:
    | 'PRODUCTION'
    | 'EXTRACTION'
    | 'ARRIVAL'
    | 'RETURN'
    | 'CONSUMPTION'
    | 'DEPARTURE'
    | 'SPOILAGE'
    | 'LOSS'
    | 'RESERVE'
    | 'RELEASE'
    | 'TRANSFER_IN'
    | 'TRANSFER_OUT';
  quantity: number;
}

export interface EconomicLedgerTransaction2 {
  transactionId: string;
  idempotencyKey: string;
  worldId: string;
  worldMonth: number;
  transactionType:
    | 'OPENING_BALANCE'
    | 'SALARY'
    | 'HOUSEHOLD_EXPENSE'
    | 'MARKET_TRADE'
    | 'PRODUCTION'
    | 'SHIPMENT'
    | 'BUSINESS_CAPITAL'
    | 'BUSINESS_OPERATION'
    | 'EQUITY_PRIMARY_ISSUANCE'
    | 'EQUITY_SECONDARY_TRADE'
    | 'DIVIDEND'
    | 'DEPOSIT'
    | 'WITHDRAWAL'
    | 'LOAN_DISBURSEMENT'
    | 'LOAN_REPAYMENT'
    | 'INTEREST_ACCRUAL'
    | 'TAX'
    | 'PUBLIC_SPENDING'
    | 'IP_LICENSE'
    | 'IP_ROYALTY'
    | 'INSURANCE_PREMIUM'
    | 'INSURANCE_CLAIM'
    | 'MERGER_ACQUISITION'
    | 'INTERCOMPANY_TRANSFER'
    | 'CURRENCY_EXCHANGE'
    | 'ESTATE_SETTLEMENT';
  currencyId: string;
  accountEntries: LedgerAccountEntry2[];
  resourceEntries: LedgerResourceEntry2[];
  debitTotal: number;
  creditTotal: number;
  originRecordIds: string[];
  relatedContractIds: string[];
  status: 'COMMITTED' | 'REJECTED' | 'ROLLED_BACK';
  stateRevision: number;
  summaryTh: string;
}

export type CommodityCategory2 =
  | 'FOOD'
  | 'WATER'
  | 'CONSTRUCTION'
  | 'TOOLS'
  | 'TEXTILES'
  | 'AGRICULTURE'
  | 'ENERGY'
  | 'HOUSEHOLD'
  | 'SERVICES'
  | 'ARCANE_HERBS'
  | 'ARCANE_ORES'
  | 'MANA_CRYSTALS'
  | 'RUNIC_MATERIALS'
  | 'GRIMOIRES'
  | 'ARCANE_EQUIPMENT'
  | 'ARCANE_WEAPONS'
  | 'ALCHEMY_PRODUCTS'
  | 'GATE_MATERIALS'
  | 'DIMENSIONAL_CORES'
  | 'SENSOR_TECH'
  | 'HUNTER_GEAR'
  | 'MISSION_SUPPORT'
  | 'ADVANCED_INDUSTRIAL';

export interface CommodityDefinition2 {
  commodityId: string;
  version: string;
  nameTh: string;
  worldScope: WorldType | 'common';
  requiresPostFirstGate: boolean;
  eraMinOrder: number;
  categoryId: CommodityCategory2;
  unitType: string;
  baseValue: number;
  elasticity: number; // Price elasticity for bounded log-pressure model
  qualityGrades: Array<'STANDARD' | 'FINE' | 'MASTERWORK'>;
  storageRequirements: 'DRY' | 'COLD' | 'ARCANE_SEAL' | 'CONTAINMENT' | 'GENERAL';
  transportWeight: number;
  shelfLifeMonths?: number;
  substituteCommodityIds: string[];
  productionRecipeIds: string[];
  consumptionRules: {
    householdMonthlyPerCapita: number;
    industrialDemandWeight: number;
  };
  resourceOriginType: 'EXTRACTION' | 'AGRICULTURE' | 'MANUFACTURED' | 'ARCANE_HARVEST' | 'GATE_DROP' | 'SERVICE';
  marketAvailabilityRules: {
    restrictedTrade?: boolean;
    minEraOrder: number;
  };
}

export interface CommodityBatch2 {
  batchId: string;
  commodityId: string;
  quantity: number;
  qualityGrade: 'STANDARD' | 'FINE' | 'MASTERWORK';
  producedWorldMonth: number;
  expiryWorldMonth?: number;
  unitCost: number;
  technologyVersion?: string;
}

export interface CommodityInventoryRecord2 {
  inventoryScopeId: string; // e.g., ownerId or marketId
  commodityId: string;
  openingStock: number;
  productionIn: number;
  extractionIn: number;
  arrivalsIn: number;
  returnsIn: number;
  consumptionOut: number;
  departuresOut: number;
  spoilageOut: number;
  lossesOut: number;
  availableStock: number;
  reservedStock: number;
  inProductionStock: number;
  inTransitStock: number;
  damagedStock: number;
  batches: CommodityBatch2[];
  lastUpdatedWorldMonth: number;
}

export interface MarketPriceHistoryPoint2 {
  worldMonth: number;
  referencePrice: number;
  executedPrice: number;
  volume: number;
  effectiveDemand: number;
  availableSupply: number;
}

export interface MarketOrder2 {
  orderId: string;
  idempotencyKey: string;
  ownerId: string;
  accountId: string;
  marketId: string;
  commodityId: string;
  side: 'BUY' | 'SELL';
  orderType: 'IMMEDIATE' | 'LIMIT' | 'BULK' | 'SUPPLY_CONTRACT' | 'PREORDER';
  quantity: number;
  filledQuantity: number;
  limitPrice: number;
  reservedFunds: number;
  reservedInventory: number;
  createdWorldMonth: number;
  expiryWorldMonth: number;
  status: 'OPEN' | 'PARTIALLY_FILLED' | 'FILLED' | 'CANCELLED' | 'EXPIRED' | 'REJECTED';
}

export interface RegionalMarket2 {
  marketId: string;
  locationId: string;
  regionNameTh: string;
  currencyId: string;
  availableCommodityIds: string[];
  referencePrices: Record<string, number>;
  indicativeBidPrices: Record<string, number>;
  indicativeAskPrices: Record<string, number>;
  lastExecutedPrices: Record<string, number>;
  effectiveDemandByCommodity: Record<string, number>;
  desiredDemandByCommodity: Record<string, number>;
  availableSupplyByCommodity: Record<string, number>;
  recentTradeVolumeByCommodity: Record<string, number>;
  priceHistoryByCommodity: Record<string, MarketPriceHistoryPoint2[]>;
  marketLiquidity: number;
  tariffRatePct: number;
  consumptionTaxPct: number;
  restrictedCommodityIds: string[];
  tradingStatus: 'OPEN' | 'RESTRICTED' | 'DISRUPTED';
}

export interface ProductionRecipe2 {
  recipeId: string;
  nameTh: string;
  worldScope: WorldType | 'common';
  requiresPostFirstGate: boolean;
  industryId: string;
  requiredTechnologyIds: string[];
  requiredFacilityType: string;
  inputCommodities: Record<string, number>;
  requiredSkillKey: string;
  laborUnitsRequired: number;
  energyUnitsRequired: number;
  productionDurationMonths: number;
  outputCommodities: Record<string, number>;
  byproducts: Record<string, number>;
  wasteRatio: number;
  maintenanceWearPerRun: number;
  techEfficiencyBonusMultiplier: number; // Strictly applies ONLY after regional/facility technology adoption!
}

export interface ProductionFacility2 {
  facilityId: string;
  ownerId: string;
  businessId: string;
  locationId: string;
  facilityType: string;
  nameTh: string;
  installedTechnologyIds: string[];
  equipmentCapacity: number;
  availableLabor: number;
  availableEnergy: number;
  operationalCapacity: number;
  condition: number;
  maintenanceState: 'OPTIMAL' | 'WORN' | 'DEGRADED' | 'HALTED';
}

export interface ProductionOrder2 {
  productionOrderId: string;
  businessId: string;
  facilityId: string;
  recipeId: string;
  requestedBatches: number;
  actualBatches: number;
  limitingConstraint: 'INSTALLED_CAPACITY' | 'OPERATIONAL_CAPACITY' | 'INPUTS' | 'LABOR' | 'ENERGY' | 'NONE';
  startedWorldMonth: number;
  completionWorldMonth: number;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'HALTED';
  technologyVersionUsed?: string;
}

export interface IndustryDefinition2 {
  industryId: string;
  nameTh: string;
  worldScope: WorldType | 'common';
  requiresPostFirstGate: boolean;
  sectorGroup: 'PRIMARY' | 'SECONDARY' | 'TERTIARY' | 'ARCANE' | 'DIMENSIONAL';
  defaultFacilityType: string;
  requiredTechnologyIds: string[];
  descriptionTh: string;
}

export interface BusinessArchetype2 {
  archetypeId: string;
  nameTh: string;
  worldScope: WorldType | 'common';
  requiresPostFirstGate: boolean;
  industryId: string;
  legalForm: BusinessLegalForm2;
  minStartingCapital: number;
  minAgeMonths: number;
  defaultRecipeIds: string[];
  defaultStrategy: BusinessStrategyType2;
  descriptionTh: string;
}

export interface TradeLogisticsPattern2 {
  patternId: string;
  nameTh: string;
  worldScope: WorldType | 'common';
  requiresPostFirstGate: boolean;
  transportMode: 'CARAVAN' | 'RIVER_BARGE' | 'SEA_VESSEL' | 'RAIL' | 'TRUCK_FLEET' | 'AIR_FREIGHT' | 'ARCANE_CONVOY' | 'GATE_LOGISTICS';
  baseCapacity: number;
  baseTravelMonths: number;
  costPerUnit: number;
  baseRiskPct: number;
}

export interface FinancialInstrumentDef2 {
  instrumentDefId: string;
  nameTh: string;
  worldScope: WorldType | 'common';
  requiresPostFirstGate: boolean;
  instrumentType: 'PRIVATE_EQUITY' | 'PUBLIC_STOCK' | 'BOND' | 'PROPERTY_SHARE' | 'PRODUCTION_ASSET' | 'RESEARCH_FUND' | 'TRADE_PARTNERSHIP' | 'INSURANCE_PRODUCT';
  minEraOrder: number;
  baseRiskLevel: number;
  descriptionTh: string;
}

export interface EconomicProjectTemplate2 {
  projectTemplateId: string;
  nameTh: string;
  worldScope: WorldType | 'common';
  requiresPostFirstGate: boolean;
  category: 'EXPANSION' | 'COMMERCIALIZATION' | 'SUPPLY_CHAIN' | 'MODERNIZATION' | 'PUBLIC_PRIVATE';
  requiredCapital: number;
  durationMonths: number;
  descriptionTh: string;
}

export interface IpPatternDef2 {
  ipPatternId: string;
  nameTh: string;
  worldScope: WorldType | 'common';
  requiresPostFirstGate: boolean;
  protectionType: 'PUBLICATION' | 'BLUEPRINT' | 'SKILL_MANUAL' | 'MAGICAL_FORMULA' | 'PATENT' | 'INDUSTRIAL_METHOD' | 'TRADE_SECRET' | 'EQUIPMENT_DESIGN';
  defaultDurationMonths: number;
  defaultRoyaltyPct: number;
}

export interface TradeRoute2 {
  routeId: string;
  originLocationId: string;
  destinationLocationId: string;
  transportMode: TradeLogisticsPattern2['transportMode'];
  capacity: number;
  travelDurationMonths: number;
  operatingCostPerUnit: number;
  availability: 'OPEN' | 'CONGESTED' | 'DISRUPTED' | 'CLOSED';
  riskPct: number;
  tariffPct: number;
  isInternational: boolean;
}

export interface EconomyShipment2 {
  shipmentId: string;
  ownerId: string;
  senderScopeId: string;
  recipientScopeId: string;
  routeId: string;
  commodityId: string;
  quantity: number;
  deliveredQuantity: number;
  lostQuantity: number;
  unitCost: number;
  departureMonth: number;
  expectedArrivalMonth: number;
  actualArrivalMonth?: number;
  transportCost: number;
  tariffPaid: number;
  insuranceContractId?: string;
  status: 'PREPARING' | 'IN_TRANSIT' | 'DELAYED' | 'ARRIVED' | 'PARTIALLY_LOST' | 'FAILED' | 'CANCELLED';
  arrivalResolved: boolean; // Hard idempotency flag so arrival resolves strictly ONCE
}

export type BusinessLifecycleStatus2 =
  | 'CONCEPT'
  | 'PLANNING'
  | 'FUNDING'
  | 'ESTABLISHING'
  | 'OPERATING'
  | 'GROWING'
  | 'MATURE'
  | 'RESTRUCTURING'
  | 'DISTRESSED'
  | 'INSOLVENT'
  | 'CLOSED';

export type BusinessLegalForm2 =
  | 'SOLE_PROPRIETORSHIP'
  | 'PARTNERSHIP'
  | 'FAMILY_BUSINESS'
  | 'PRIVATE_COMPANY'
  | 'PUBLIC_COMPANY'
  | 'COOPERATIVE'
  | 'GUILD_ENTERPRISE'
  | 'STATE_ENTERPRISE';

export type BusinessStrategyType2 =
  | 'COST_EFFICIENCY'
  | 'PRODUCT_QUALITY'
  | 'INNOVATION'
  | 'MARKET_EXPANSION'
  | 'CUSTOMER_SERVICE'
  | 'SPECIALIZED_PRODUCTION'
  | 'PREMIUM_PRODUCTS'
  | 'MASS_PRODUCTION'
  | 'LOCAL_COMMUNITY'
  | 'RESEARCH_INVESTMENT'
  | 'FINANCIAL_STABILITY'
  | 'LONG_TERM_GROWTH';

export interface BusinessDelegationRecord2 {
  delegationId: string;
  delegatorId: string;
  delegateNpcId: string;
  delegateNameTh: string;
  businessId: string;
  authorityScope: Array<'OPERATING_BUDGET' | 'PRODUCTION' | 'PRICING' | 'HIRING' | 'PROCUREMENT' | 'MARKETING'>;
  monthlyBudgetLimit: number;
  allowedActions: string[];
  active: boolean;
  appointedWorldMonth: number;
}

export interface BusinessEmploymentContract2 {
  contractId: string;
  businessId: string;
  employeeId: string;
  employeeNameTh: string;
  roleTitleTh: string;
  monthlySalary: number;
  startedWorldMonth: number;
  lastPaidWorldMonth: number; // Prevents duplicate monthly salary!
  active: boolean;
}

export interface BusinessEntity2 {
  businessId: string;
  archetypeId: string;
  organizationId?: string;
  parentBusinessId?: string;
  corporateGroupId?: string;
  nameTh: string;
  worldScope: WorldType | 'common';
  industryId: string;
  legalForm: BusinessLegalForm2;
  founderIds: string[];
  locationId: string;
  operatingStatus: BusinessLifecycleStatus2;
  financialAccountId: string;
  facilityIds: string[];
  employmentContracts: BusinessEmploymentContract2[];
  delegation?: BusinessDelegationRecord2;
  strategy: BusinessStrategyType2;
  operatingBudgetMonthly: number;
  researchBudgetMonthly: number;
  issuedShares: number;
  treasuryShares: number;
  retainedEarnings: number;
  equipmentBookValue: number;
  propertyBookValue: number;
  brandRecognition: number; // Derived from actual sales, quality & achievements (never creates free sales!)
  preferredSupplierId?: string;
  monthlyRevenue: number;
  monthlyCogs: number;
  monthlyOperatingExpenses: number;
  monthlyInterestExpense: number;
  monthlyTaxesPaid: number;
  monthlyNetProfit: number;
  consecutiveLossMonths: number;
  foundedWorldMonth: number;
  isPubliclyListed: boolean;
  stockInstrumentId?: string;
  historicalMetrics: Array<{
    worldMonth: number;
    revenue: number;
    netProfit: number;
    cash: number;
    equity: number;
  }>;
  historicalRecordIds: string[];
}

export interface OwnershipRecord2 {
  ownershipId: string;
  ownerId: string;
  entityId: string; // businessId
  shareClassId: 'COMMON' | 'PREFERRED';
  shareUnits: number;
  votingRightsPct: number;
  economicRightsPct: number;
  acquisitionCostTotal: number;
  acquisitionRecordId: string;
  acquiredWorldMonth: number;
}

export interface CorporateGroup2 {
  groupId: string;
  nameTh: string;
  parentBusinessId: string;
  subsidiaryBusinessIds: string[];
  intercompanyEliminationTotal: number;
  createdWorldMonth: number;
}

export interface IntellectualPropertyRecord2 {
  ipId: string;
  patternId: string;
  titleTh: string;
  creatorIds: string[];
  rightsHolderIds: string[];
  originRecordIds: string[];
  relatedTechnologyIds: string[];
  jurisdictionId: string;
  protectionType: IpPatternDef2['protectionType'];
  validFromWorldMonth: number;
  expiryWorldMonth: number;
  status: 'ACTIVE' | 'EXPIRED' | 'PUBLIC_DOMAIN';
}

export interface IpLicenseAgreement2 {
  licenseId: string;
  ipId: string;
  rightsHolderId: string;
  licenseeId: string;
  usageScopeTh: string;
  upfrontFee: number;
  royaltyPctPerActualSale: number;
  totalRoyaltiesPaid: number;
  startedWorldMonth: number;
  expiryWorldMonth: number;
  active: boolean;
}

export interface FinancialInstitution2 {
  institutionId: string;
  nameTh: string;
  worldScope: WorldType | 'common';
  locationId: string;
  bankAccountId: string;
  cashReserves: number;
  totalCustomerDeposits: number; // Must strictly equal sum of active DepositAccount2 balances at this bank!
  totalLoanAssets: number;
  equityCapital: number;
  baseDepositRateAnnualPct: number;
  baseLoanRateAnnualPct: number;
  minCreditScore: number;
  lendingModel: 'FUNDED_LENDING' | 'CREDIT_CREATION';
  solvencyStatus: 'HEALTHY' | 'STRESSED' | 'DISTRESSED' | 'INSOLVENT';
}

export interface DepositAccount2 {
  depositAccountId: string;
  ownerId: string;
  institutionId: string;
  currencyId: string;
  balance: number;
  annualInterestRatePct: number;
  lastInterestAccrualMonth: number; // Prevents duplicate monthly interest!
  openedWorldMonth: number;
  active: boolean;
}

export type LoanStatus2 = 'CURRENT' | 'LATE' | 'DELINQUENT' | 'RESTRUCTURED' | 'DEFAULTED' | 'SETTLED' | 'CLOSED';

export interface LoanAgreement2 {
  loanId: string;
  borrowerId: string;
  borrowerAccountId: string;
  lenderInstitutionId: string;
  currencyId: string;
  loanPurpose: 'PERSONAL' | 'EDUCATION' | 'BUSINESS' | 'EQUIPMENT' | 'PROPERTY' | 'PROJECT';
  principal: number;
  outstandingPrincipal: number;
  accruedUnpaidInterest: number;
  annualInterestRatePct: number;
  monthlyPaymentDue: number;
  collateralAssetIds: string[];
  startMonth: number;
  maturityMonth: number;
  lastInterestAccrualMonth: number;
  missedPaymentsCount: number;
  status: LoanStatus2;
}

export interface StockInstrument2 {
  instrumentId: string;
  issuerBusinessId: string;
  ticker: string;
  nameTh: string;
  issuedShares: number;
  tradableShares: number;
  tradingMarketId: string;
  quotedPrice: number;
  lastTradePrice: number;
  estimatedFundamentalPrice: number;
  tradingStatus: 'LISTED' | 'SUSPENDED' | 'DELISTED';
  splitRatioCumulative: number;
}

export interface InvestmentPosition2 {
  investmentId: string;
  investorId: string;
  instrumentId: string;
  underlyingEntityId: string;
  instrumentType: FinancialInstrumentDef2['instrumentType'];
  quantity: number;
  costBasisTotal: number;
  realizedGainLoss: number;
  cashDistributionsReceived: number;
  acquisitionMonth: number;
  status: 'ACTIVE' | 'SOLD' | 'MATURED';
}

export interface MergerAcquisitionRecord2 {
  mergerId: string;
  acquirerBusinessId: string;
  targetBusinessId: string;
  purchasePrice: number;
  sellerOwnerId: string;
  worldMonth: number;
  transactionId: string;
  status: 'COMPLETED' | 'REJECTED';
}

export interface TaxRule2 {
  taxRuleId: string;
  jurisdictionId: string;
  taxType: 'INCOME_TAX' | 'BUSINESS_TAX' | 'TRADE_TARIFF' | 'CONSUMPTION_TAX' | 'PROPERTY_TAX' | 'TRIBUTE';
  ratePct: number;
  exemptionThreshold: number;
  active: boolean;
}

export interface PublicBudget2 {
  jurisdictionId: string;
  governmentAccountId: string;
  taxRevenueTotal: number;
  otherRevenueTotal: number;
  publicSpendingTotal: number;
  infrastructureSpending: number;
  educationSpending: number;
  healthcareSpending: number;
  publicDebtTotal: number;
  reserves: number;
  collectedTaxKeys: string[]; // Idempotency guard: never tax same transaction twice!
}

export type EconomicCycleRegime2 = 'EXPANSION' | 'STABLE' | 'SLOWDOWN' | 'RECESSION' | 'RECOVERY';

export interface MacroeconomicSnapshot2 {
  worldMonth: number;
  priceIndex: number; // Base = 100 from representative commodity basket
  inflationAnnualizedPct: number;
  employmentRatePct: number;
  industrialOutputIndex: number;
  tradeVolumeTotal: number;
  activeBusinessCount: number;
  businessFormationCount: number;
  businessClosureCount: number;
  totalCreditOutstanding: number;
  publicDebtTotal: number;
  householdDebtTotal: number;
  moneySupplyM1: number;
  regime: EconomicCycleRegime2;
}

export interface EconomicCycleState2 {
  currentRegime: EconomicCycleRegime2;
  pendingRegime: EconomicCycleRegime2 | null;
  sustainCounterMonths: number;
  requiredSustainMonths: number;
  lastTransitionWorldMonth: number;
  regimeReasonTh: string;
}

export interface InsuranceContract2 {
  policyId: string;
  insurerInstitutionId: string;
  policyholderId: string;
  coverageType: 'CARGO' | 'PROPERTY' | 'PROFESSIONAL' | 'MISSION' | 'HEALTH';
  monthlyPremium: number;
  coverageLimit: number;
  deductible: number;
  validFromWorldMonth: number;
  validUntilWorldMonth: number;
  claimedEventIds: string[]; // Hard duplicate-claim prevention!
  totalClaimsPaid: number;
  active: boolean;
}

export interface PersonalFinancialGoal2 {
  goalId: string;
  ownerId: string;
  goalType: 'EMERGENCY_FUND' | 'EDUCATION_FUND' | 'HOME_PURCHASE' | 'START_BUSINESS' | 'DEBT_PAYOFF' | 'RETIREMENT';
  titleTh: string;
  targetAmount: number;
  createdWorldMonth: number;
  completedWorldMonth?: number;
  status: 'ACTIVE' | 'COMPLETED';
}

export interface HouseholdEconomy2 {
  householdId: string;
  householdAccountId: string;
  memberIds: string[];
  locationId: string;
  monthlyIncomeTotal: number;
  monthlyLivingExpenses: number;
  monthlyEducationExpenses: number;
  monthlyHealthExpenses: number;
  monthlyHousingExpenses: number;
  monthlyDebtService: number;
  costOfLivingIndex: number;
  lastProcessedWorldMonth: number;
}

export interface EstateSettlementRecord2 {
  estateId: string;
  deceasedActorId: string;
  deceasedNameTh: string;
  worldMonth: number;
  grossPersonalCash: number;
  grossDeposits: number;
  totalLiabilitiesSettled: number;
  netDistributableCash: number;
  heirDistributions: Array<{
    heirId: string;
    sharePct: number;
    cashReceived: number;
    sharesTransferredByBusinessId: Record<string, number>;
    guardianManaged: boolean;
  }>;
  preservedBusinessIds: string[];
  companyTreasuryCopiedToPersonal: 0; // Hard zero invariant!
}

export interface GlobalEconomyRuntimeState2 {
  version: string;
  worldId: string;
  worldType: WorldType;
  baseCurrencyId: string;
  currenciesById: Record<string, CurrencyDefinition2>;
  accountsById: Record<string, FinancialAccount2>;
  ledgerTransactions: EconomicLedgerTransaction2[];
  committedIdempotencyKeys: string[];
  totalLedgerTransactionsCommitted: number;
  inventoriesByScopeAndCommodity: Record<string, CommodityInventoryRecord2>; // `${scopeId}::${commodityId}`
  marketsById: Record<string, RegionalMarket2>;
  ordersById: Record<string, MarketOrder2>;
  facilitiesById: Record<string, ProductionFacility2>;
  productionOrdersById: Record<string, ProductionOrder2>;
  tradeRoutesById: Record<string, TradeRoute2>;
  shipmentsById: Record<string, EconomyShipment2>;
  businessesById: Record<string, BusinessEntity2>;
  ownershipsById: Record<string, OwnershipRecord2>;
  corporateGroupsById: Record<string, CorporateGroup2>;
  ipRecordsById: Record<string, IntellectualPropertyRecord2>;
  ipLicensesById: Record<string, IpLicenseAgreement2>;
  banksById: Record<string, FinancialInstitution2>;
  depositAccountsById: Record<string, DepositAccount2>;
  loansById: Record<string, LoanAgreement2>;
  stockInstrumentsById: Record<string, StockInstrument2>;
  investmentsById: Record<string, InvestmentPosition2>;
  mergersById: Record<string, MergerAcquisitionRecord2>;
  taxRulesById: Record<string, TaxRule2>;
  publicBudgetsByJurisdiction: Record<string, PublicBudget2>;
  insuranceContractsById: Record<string, InsuranceContract2>;
  financialGoalsById: Record<string, PersonalFinancialGoal2>;
  householdsById: Record<string, HouseholdEconomy2>;
  estateSettlementsById: Record<string, EstateSettlementRecord2>;
  economicCycle: EconomicCycleState2;
  macroHistory: MacroeconomicSnapshot2[];
  lastProcessedWorldMonth: number;
  lastQuarterlyWorldMonth: number;
  lastYearlyWorldMonth: number;
  openingBalanceMigrated: boolean;
  nextSequence: number;
}

// Derived Financial Statement Read Models (Section 6 & 33)
export interface BalanceSheetReadModel2 {
  entityId: string;
  entityType: 'PERSONAL' | 'HOUSEHOLD' | 'BUSINESS';
  worldMonth: number;
  cash: number;
  deposits: number;
  receivables: number;
  inventoryValue: number;
  equipmentValue: number;
  propertyValue: number;
  investmentsValue: number;
  totalAssets: number;
  totalLiabilities: number;
  netWorthOrEquity: number;
}

export interface IncomeStatementReadModel2 {
  entityId: string;
  worldMonth: number;
  operatingRevenue: number;
  costOfGoodsSold: number;
  operatingExpenses: number;
  interestExpense: number;
  taxes: number;
  otherIncomeNet: number;
  netProfit: number;
}

export interface CashFlowStatementReadModel2 {
  entityId: string;
  worldMonth: number;
  operatingCashFlow: number;
  investmentCashFlow: number;
  financingCashFlow: number;
  netCashChange: number;
}

export interface BusinessValuationReadModel2 {
  businessId: string;
  netAssetValue: number;
  annualizedEarnings: number;
  debtTotal: number;
  estimatedLow: number | null;
  estimatedHigh: number | null;
  valuationStatus: 'ESTIMATED_RANGE' | 'UNKNOWN_INSUFFICIENT_DATA';
  noteTh: string;
}

export interface ConsolidatedGroupStatement2 {
  groupId: string;
  groupNameTh: string;
  entityCount: number;
  grossAssetsBeforeElimination: number;
  intercompanyEliminations: number;
  consolidatedAssets: number;
  consolidatedLiabilities: number;
  consolidatedEquity: number;
  consolidatedMonthlyRevenue: number;
  consolidatedMonthlyProfit: number;
}

export interface GlobalEconomyDashboardReadModel2 {
  worldMonth: number;
  worldType: WorldType;
  baseCurrencySymbol: string;
  personalBalanceSheet: BalanceSheetReadModel2;
  personalIncomeStatement: IncomeStatementReadModel2;
  personalCashFlow: CashFlowStatementReadModel2;
  household: HouseholdEconomy2 | null;
  householdBalanceSheet: BalanceSheetReadModel2 | null;
  financialGoals: Array<PersonalFinancialGoal2 & { currentProgressAmount: number; progressPct: number }>;
  playerDeposits: DepositAccount2[];
  playerLoans: LoanAgreement2[];
  playerBusinesses: Array<{
    business: BusinessEntity2;
    ownershipPct: number;
    balanceSheet: BalanceSheetReadModel2;
    valuation: BusinessValuationReadModel2;
  }>;
  consolidatedGroups: ConsolidatedGroupStatement2[];
  playerInvestments: Array<{
    position: InvestmentPosition2;
    currentEstimatedValue: number;
    unrealizedGainLoss: number;
    instrumentNameTh: string;
  }>;
  stockMarketInstruments: StockInstrument2[];
  regionalMarkets: RegionalMarket2[];
  activeTradeRoutes: TradeRoute2[];
  activeShipments: EconomyShipment2[];
  playerIpRecords: IntellectualPropertyRecord2[];
  playerInsurancePolicies: InsuranceContract2[];
  macroLatest: MacroeconomicSnapshot2 | null;
  macroHistory6m: MacroeconomicSnapshot2[];
  macroHistory12m: MacroeconomicSnapshot2[];
  macroHistory36m: MacroeconomicSnapshot2[];
  economicCycle: EconomicCycleState2;
  publicBudgets: PublicBudget2[];
  recentLedgerTransactions: EconomicLedgerTransaction2[];
  availableBusinessArchetypes: BusinessArchetype2[];
  availableCommoditiesCount: number;
}

export interface GlobalEconomyDiagnosticsReport2 {
  version: string;
  worldMonth: number;
  counts: {
    commodities: number;
    commonCommodities: number;
    isekaiCommodities: number;
    hunterCommodities: number;
    productionRecipes: number;
    industries: number;
    businessArchetypes: number;
    tradeLogisticsPatterns: number;
    financialInstruments: number;
    economicProjectTemplates: number;
    ipPatterns: number;
    economicStorylets: number;
    economicStoryArcs: number;
  };
  contentValidation: { valid: boolean; errors: string[] };
  runtimeInvariants: { valid: boolean; errors: string[] };
  ledgerSummary: {
    totalTransactionsCommitted: number;
    recentRetained: number;
    allBalanced: boolean;
    moneySupplyM1: number;
  };
  activeEntities: {
    accounts: number;
    markets: number;
    businesses: number;
    banks: number;
    loans: number;
    shipments: number;
    investments: number;
  };
}

// =========================================================================
// 19. PHASE 11.8 ADVANCED RELATIONSHIPS & SOCIAL INTELLIGENCE TYPES
// =========================================================================

export type FriendshipStage3 =
  | 'STRANGER'
  | 'ACQUAINTANCE'
  | 'CASUAL_FRIEND'
  | 'CLOSE_FRIEND'
  | 'LONG_TERM_FRIEND'
  | 'DISTANT_FRIEND'
  | 'FORMER_FRIEND'
  | 'RECONNECTED_FRIEND';

export type RomanticLifecycleStatus3 =
  | 'SINGLE'
  | 'GETTING_TO_KNOW'
  | 'MUTUAL_ROMANTIC_INTEREST'
  | 'DATING'
  | 'COMMITTED_RELATIONSHIP'
  | 'ENGAGED'
  | 'MARRIED'
  | 'SEPARATED'
  | 'FORMER_PARTNERS'
  | 'WIDOWED';

export type RelationshipRoleTag3 =
  | 'FAMILY'
  | 'FRIEND'
  | 'PARTNER'
  | 'SPOUSE'
  | 'MENTOR'
  | 'STUDENT'
  | 'COLLEAGUE'
  | 'PROFESSIONAL_PARTNER'
  | 'RIVAL'
  | 'ACQUAINTANCE'
  | 'CIRCLE_MEMBER';

export type CommunicationChannel3 =
  | 'IN_PERSON'
  | 'LETTER'
  | 'MESSAGE'
  | 'PHONE'
  | 'ARCANE_COMM'
  | 'ERA_NETWORK';

export type SocialInteractionCategory3 =
  | 'INTRODUCE'
  | 'CONVERSATION'
  | 'SHARED_INTEREST'
  | 'ADVICE'
  | 'HELP_OFFER'
  | 'STUDY_PRACTICE'
  | 'ACTIVITY_INVITE'
  | 'VISIT'
  | 'MESSAGE_CONTACT'
  | 'FUTURE_PLANS'
  | 'APPRECIATION'
  | 'CONCERN_SUPPORT'
  | 'APOLOGY_REPAIR'
  | 'BOUNDARY_SETTING'
  | 'COMMITMENT_NEGOTIATION'
  | 'CONFLICT_RESOLUTION'
  | 'FAMILY_BONDING'
  | 'MENTORSHIP'
  | 'PROFESSIONAL_NETWORK'
  | 'GIFT_EXCHANGE';

export type PersonalMemoryType3 =
  | 'FIRST_MEETING'
  | 'SHARED_ACTIVITY'
  | 'CONVERSATION'
  | 'SUPPORT_RECEIVED'
  | 'PROMISE'
  | 'FULFILLED_COMMITMENT'
  | 'BROKEN_COMMITMENT'
  | 'PROFESSIONAL_COLLABORATION'
  | 'CONFLICT'
  | 'RECONCILIATION'
  | 'MAJOR_LIFE_EVENT'
  | 'FAMILY_MILESTONE'
  | 'FAREWELL'
  | 'REUNION';

export type MemoryRetentionPolicy3 = 'ACTIVE' | 'SIGNIFICANT' | 'ROUTINE' | 'ARCHIVED';

export type SocialInformationLayer3 =
  | 'CONFIRMED_FACT'
  | 'PERSONAL_OBSERVATION'
  | 'PUBLIC_INFORMATION'
  | 'PRIVATE_INFORMATION'
  | 'SECOND_HAND_INFORMATION'
  | 'UNVERIFIED_RUMOR';

export type ProposalType3 =
  | 'FRIENDSHIP_COMMITMENT'
  | 'ROMANTIC_DATING'
  | 'COMMITTED_PARTNERSHIP'
  | 'ENGAGEMENT'
  | 'MARRIAGE'
  | 'MENTORSHIP'
  | 'PROFESSIONAL_PARTNERSHIP'
  | 'SHARED_HOUSEHOLD'
  | 'AGREEMENT_CHANGE';

export type ProposalResponseStatus3 =
  | 'PENDING'
  | 'ACCEPTED'
  | 'DECLINED'
  | 'DEFERRED'
  | 'WITHDRAWN'
  | 'EXPIRED';

export type SocialCommitmentType3 =
  | 'APPOINTMENT'
  | 'PROMISE_OF_HELP'
  | 'SHARED_ACTIVITY'
  | 'JOINT_PROJECT'
  | 'FAMILY_RESPONSIBILITY'
  | 'ADVICE_GUIDANCE'
  | 'MENTORSHIP_AGREEMENT'
  | 'RELATIONSHIP_AGREEMENT'
  | 'PROFESSIONAL_OBLIGATION';

export type SocialCommitmentStatus3 =
  | 'PROPOSED'
  | 'ACCEPTED'
  | 'IN_PROGRESS'
  | 'FULFILLED'
  | 'PARTIALLY_FULFILLED'
  | 'RENEGOTIATED'
  | 'CANCELLED'
  | 'BROKEN'
  | 'EXPIRED';

export type ConflictIssueType3 =
  | 'PERSONAL_DISAGREEMENT'
  | 'MISUNDERSTANDING'
  | 'PROFESSIONAL_COMPETITION'
  | 'DIFFERENT_LIFE_GOALS'
  | 'BROKEN_COMMITMENT'
  | 'FINANCIAL_DISAGREEMENT'
  | 'FAMILY_RESPONSIBILITY_CONFLICT'
  | 'INSTITUTIONAL_CONFLICT';

export type ConflictStatus3 = 'OPEN' | 'COOLING_OFF' | 'RECONCILED' | 'DISTANCE_MAINTAINED' | 'RELATIONSHIP_ENDED';

export type FamilyBondType3 =
  | 'BIOLOGICAL_PARENT'
  | 'BIOLOGICAL_CHILD'
  | 'ADOPTIVE_PARENT'
  | 'ADOPTIVE_CHILD'
  | 'SIBLING'
  | 'GRANDPARENT'
  | 'GRANDCHILD'
  | 'UNCLE_AUNT'
  | 'COUSIN'
  | 'MARRIAGE_SPOUSE'
  | 'STEP_FAMILY'
  | 'GUARDIAN'
  | 'IN_LAW';

export type ParentingStyleId3 =
  | 'EDUCATION_SUPPORT'
  | 'CREATIVITY_NURTURE'
  | 'INDEPENDENCE_GROWTH'
  | 'PHYSICAL_ACTIVITY'
  | 'FAMILY_CRAFT_HERITAGE'
  | 'CHILD_INTEREST_LED'
  | 'BALANCED_FAMILY_TIME';

export type LoyaltyScope3 =
  | 'FAMILY'
  | 'ORGANIZATION'
  | 'MENTOR'
  | 'PROFESSIONAL_PARTNER'
  | 'PERSONAL_PRINCIPLES'
  | 'FRIENDSHIP';

export type SocialFocusMode3 =
  | 'NONE'
  | 'FAMILY_TIME'
  | 'MAINTAIN_FRIENDSHIPS'
  | 'COMMUNITY_SOCIAL'
  | 'PROFESSIONAL_NETWORK'
  | 'CARE_EXISTING_BONDS'
  | 'LEARN_FROM_MENTOR'
  | 'TEACH_AND_MENTOR'
  | 'PARENTING_ACTIVITIES'
  | 'SOLO_PERSONAL_TIME';

export type SocialCircleType3 =
  | 'CHILDHOOD_FRIENDS'
  | 'CLASSMATES'
  | 'CLUB'
  | 'HOBBY_GROUP'
  | 'RESEARCH_CIRCLE'
  | 'PROFESSIONAL_GUILD_CIRCLE'
  | 'HUNTER_TEAM'
  | 'ADVENTURER_PARTY'
  | 'ARCANE_CIRCLE'
  | 'EXTENDED_FAMILY_CIRCLE';

export interface RelationshipEdge3 {
  edgeId: string;
  subjectCharacterId: string;
  targetCharacterId: string;
  familiarity: number;            // 0-100
  affection: number;              // 0-100
  trust: number;                  // 0-100
  respect: number;                // 0-100
  attachment: number;             // 0-100
  romanticInterest: number;       // 0-100 (0 for minors/non-romantic)
  professionalConfidence: number; // 0-100
  unresolvedConflict: number;     // 0-100
  friendshipStage: FriendshipStage3;
  roles: RelationshipRoleTag3[];
  loyaltyByScope: Partial<Record<LoyaltyScope3, number>>;
  knownInformationRefs: string[];
  relevantMemoryRefs: string[];
  interactionHistoryRefs: string[];
  activeCommitmentIds: string[];
  firstMetWorldMonth: number;
  lastInteractionMonth: number;
  lastContactChannel: CommunicationChannel3;
  contactExpectationMonths: number;
  recentActionCountsByType: Record<string, { count: number; lastWorldMonth: number }>;
  migratedFromLegacy?: boolean;
  relationshipVersion: string;
}

export interface RelationshipAgreement3 {
  agreementId: string;
  participantIds: [string, string];
  exclusivity: 'MONOGAMOUS' | 'MUTUAL_OPEN_CONSENTED' | 'PLATONIC_COMPANIONSHIP';
  cohabitationAgreed: boolean;
  sharedFinancesPolicy: 'SEPARATE' | 'SHARED_HOUSEHOLD_POOL' | 'CUSTOM_SPLIT';
  futureGoalsSummaryTh: string;
  personalBoundariesSummaryTh: string;
  agreedWorldMonth: number;
  amendedWorldMonth?: number;
  active: boolean;
}

export interface MutualRelationshipRecord3 {
  mutualId: string;
  participantIds: [string, string]; // sorted canonical pair
  romanticStatus: RomanticLifecycleStatus3;
  agreementId?: string;
  originProposalId?: string;
  marriageId?: string;
  establishedWorldMonth: number;
  updatedWorldMonth: number;
  historicalStatusTrail: Array<{
    status: RomanticLifecycleStatus3;
    worldMonth: number;
    reasonTh: string;
  }>;
}

export interface RelationshipProposalRecord3 {
  proposalId: string;
  initiatorId: string;
  recipientId: string;
  proposalType: ProposalType3;
  originRecordIds: string[];
  proposalWorldMonth: number;
  responseStatus: ProposalResponseStatus3;
  responseWorldMonth?: number;
  agreedTermsTh?: string;
  decisionReasonTh: string;
  traceRecordId?: string;
}

export interface PersonalBoundaryProfile3 {
  characterId: string;
  interestInRomance: 'OPEN' | 'SELECTIVE' | 'NOT_CURRENTLY_READY' | 'NOT_INTERESTED';
  interestInMarriage: 'OPEN' | 'SELECTIVE' | 'NOT_INTERESTED';
  interestInParenthood: 'OPEN' | 'UNDECIDED' | 'NOT_INTERESTED';
  preferredCommunication: CommunicationChannel3;
  preferredLifestyleTh: string;
  commitmentExpectation: 'CASUAL' | 'STEADY' | 'HIGH_COMMITMENT';
  permanentBoundariesByTargetId: Record<string, {
    boundaryType: 'NO_ROMANCE' | 'NO_CONTACT' | 'PROFESSIONAL_ONLY' | 'SLOW_PACE';
    setWorldMonth: number;
    reasonTh: string;
    reopenEvidenceRequired: boolean;
  }>;
  declinedProposalCooldownUntilByTargetId: Record<string, number>;
  speciesAdulthoodAgeMonths: number; // >= 216 always enforced
}

export interface CharacterEmotionalState3 {
  characterId: string;
  joy: number;               // 0-100
  pride: number;             // 0-100
  excitement: number;        // 0-100
  anxiety: number;           // 0-100
  disappointment: number;    // 0-100
  sadness: number;           // 0-100
  loneliness: number;        // 0-100
  feelingSupported: number;  // 0-100
  insecurity: number;        // 0-100
  lifeSatisfaction: number;  // 0-100
  dominantEmotionTh: string;
  lastEventSourceId?: string;
  lastUpdatedWorldMonth: number;
}

export interface PersonalMemoryRecord3 {
  memoryId: string;
  ownerCharacterId: string;
  subjectCharacterIds: string[];
  sourceEventId: string;
  worldMonth: number;
  ownerAgeMonthsAtEvent: number;
  subjectAgesMonthsAtEvent: Record<string, number>;
  memoryType: PersonalMemoryType3;
  factualReferences: string[];
  personalInterpretationTh: string;
  emotionalSignificance: number; // 0-100
  valence: 'POSITIVE' | 'NEUTRAL' | 'MIXED' | 'NEGATIVE';
  relevanceTags: string[];
  confidence: number; // 0-1
  lastRecalledMonth: number;
  retentionPolicy: MemoryRetentionPolicy3;
  visibilityScope: 'PRIVATE' | 'SHARED_PARTICIPANTS' | 'FAMILY' | 'PUBLIC';
}

export interface ArchivedMemorySummary3 {
  archiveId: string;
  ownerCharacterId: string;
  subjectCharacterId: string;
  periodStartMonth: number;
  periodEndMonth: number;
  summarizedCount: number;
  sourceMemoryIds: string[];
  summaryTh: string;
  createdWorldMonth: number;
}

export interface SharedExperienceRecord3 {
  experienceId: string;
  archetypeId: string;
  titleTh: string;
  participantIds: string[];
  sourceActivityIds: string[];
  locationId: string;
  startWorldMonth: number;
  endWorldMonth: number;
  actualOutcomeRefs: string[];
  contributionRecords: Record<string, number>;
  relationshipEffects: Array<{
    subjectId: string;
    targetId: string;
    dimension: 'familiarity' | 'affection' | 'trust' | 'respect' | 'attachment' | 'professionalConfidence';
    delta: number;
  }>;
}

export interface SocialCommitmentRecord3 {
  commitmentId: string;
  templateId?: string;
  participantIds: string[];
  initiatorId: string;
  commitmentType: SocialCommitmentType3;
  titleTh: string;
  originRecordId: string;
  agreedWorldMonth: number;
  dueWorldMonth?: number;
  requiredResources: { money?: number; timeMonths?: number };
  requiredActions: string[];
  amendmentRulesTh: string;
  currentStatus: SocialCommitmentStatus3;
  isRoutineAutoAllowed: boolean;
  resolutionRecordIds: string[];
  resolvedWorldMonth?: number;
  resolutionSummaryTh?: string;
}

export interface ConflictRecord3 {
  conflictId: string;
  patternId?: string;
  participantIds: [string, string];
  originRecordIds: string[];
  issueType: ConflictIssueType3;
  summaryTh: string;
  knownFacts: string[];
  personalInterpretations: Record<string, string>;
  affectedCommitments: string[];
  unresolvedIssues: string[];
  severity: number; // 1-100
  openedWorldMonth: number;
  status: ConflictStatus3;
  resolutionRecordIds: string[];
}

export interface ReconciliationRecord3 {
  reconciliationId: string;
  conflictId: string;
  initiatorId: string;
  responderId: string;
  approachType: 'LISTEN' | 'EXPLAIN' | 'ACCEPT_FAULT' | 'APOLOGIZE' | 'RESTITUTION' | 'ADJUST_AGREEMENT' | 'REQUEST_TIME' | 'MAINTAIN_DISTANCE' | 'END_RELATIONSHIP';
  correctiveActionRecordId?: string;
  outcome: 'RECONCILED' | 'PARTIAL_PROGRESS' | 'DECLINED_RECONCILIATION' | 'DISTANCE_SET' | 'RELATIONSHIP_ENDED';
  worldMonth: number;
  summaryTh: string;
}

export interface MarriageRecord3 {
  marriageId: string;
  participantIds: [string, string];
  jurisdictionId: string;
  agreementRecordIds: string[];
  marriageWorldMonth: number;
  householdArrangement: 'SHARED_NEW' | 'MOVE_TO_PARTNER_A' | 'MOVE_TO_PARTNER_B' | 'SEPARATE_RESIDENCES';
  propertyArrangement: 'SEPARATE_PROPERTY' | 'JOINT_HOUSEHOLD_POOL' | 'PRENUP_CONTRACT';
  surnamePolicy: 'KEEP_OWN' | 'ADOPT_SHARED' | 'HYPHENATED';
  legalRights: string[];
  legalObligations: string[];
  status: 'ACTIVE' | 'SEPARATED' | 'DIVORCED' | 'WIDOWED';
  dissolvedWorldMonth?: number;
  historicalRecordIds: string[];
}

export interface FamilyBondRecord3 {
  bondId: string;
  fromCharacterId: string;
  toCharacterId: string;
  bondType: FamilyBondType3;
  originType: 'BIRTH_RECORD' | 'ADOPTION_RECORD' | 'MARRIAGE_RECORD' | 'GUARDIANSHIP_ORDER' | 'INITIAL_FAMILY';
  originRecordId: string;
  establishedWorldMonth: number;
  legalResponsibilityActive: boolean;
  isHistoricalOnly?: boolean;
}

export interface BirthOrAdoptionRecord3 {
  recordId: string;
  recordType: 'BIRTH' | 'ADOPTION';
  childCharacterId: string;
  parentIds: string[];
  jurisdictionId: string;
  worldMonth: number;
  consentVerified: boolean;
  verifiedByRuleTh: string;
}

export interface ParentingProfile3 {
  childCharacterId: string;
  guardianIds: string[];
  styleId: ParentingStyleId3;
  monthlyHouseholdSupportBudget: number;
  childDevelopedInterests: string[];
  independentGoalTh: string;
  lastUpdatedWorldMonth: number;
}

export interface MentorshipRecord3 {
  mentorshipId: string;
  mentorId: string;
  studentId: string;
  subjectDefinitionIds: string[];
  subjectNameTh: string;
  learningGoalsTh: string;
  mentorVerifiedSkillLevel: number;
  startWorldMonth: number;
  agreedActivities: string[];
  knowledgeAccessRulesTh: string;
  progressRecords: Array<{
    worldMonth: number;
    activityTh: string;
    skillDelta: number;
    milestoneReachedTh?: string;
  }>;
  totalSessionsCompleted: number;
  status: 'ACTIVE' | 'GRADUATED' | 'PAUSED' | 'ENDED';
}

export interface ProfessionalPartnershipRecord3 {
  partnershipId: string;
  participantIds: [string, string];
  sharedObjectiveTh: string;
  qualificationRecordIds: string[];
  agreementRecordId: string;
  roleAllocationByActorId: Record<string, string>;
  contributedResourcesByActorId: Record<string, number>;
  rightsAndObligationsTh: string;
  formedWorldMonth: number;
  status: 'ACTIVE' | 'COMPLETED' | 'DISSOLVED';
  outputPortfolioRecordIds: string[];
}

export interface RivalryRecord3 {
  rivalryId: string;
  participantIds: [string, string];
  domain: 'EDUCATION' | 'TRAINING' | 'RESEARCH' | 'SPORTS' | 'ARTS' | 'CRAFT' | 'BUSINESS' | 'PROMOTION' | 'HUNTER_MISSION' | 'LEADERSHIP';
  overlappingGoalTh: string;
  originRecordId: string;
  startedWorldMonth: number;
  mutualRespectScore: number; // 0-100
  status: 'HEALTHY_COMPETITION' | 'MUTUAL_RESPECT' | 'COOPERATION' | 'FRIENDSHIP_EVOLVED' | 'LONG_TERM_CONFLICT' | 'ENDED';
}

export interface SocialCircleRecord3 {
  circleId: string;
  archetypeId: string;
  nameTh: string;
  circleType: SocialCircleType3;
  locationId: string;
  memberIds: string[];
  sharedInterests: string[];
  originRecordIds: string[];
  activityHistory: Array<{
    worldMonth: number;
    activityTh: string;
    participantIds: string[];
  }>;
  activeCommitments: string[];
  membershipRulesTh: string;
  lifecycleStatus: 'FORMING' | 'ACTIVE' | 'RELOCATED' | 'QUIET' | 'DISBANDED';
  createdWorldMonth: number;
}

export interface SocialRumorRecord3 {
  rumorId: string;
  subjectCharacterId: string;
  claimType: string;
  claimSummaryTh: string;
  layer: SocialInformationLayer3;
  originSourceId: string;
  holderCharacterIds: string[];
  reliabilityScore: number; // 0-1
  verifiedAgainstWorldTruth: boolean | null;
  createdWorldMonth: number;
  disprovenWorldMonth?: number;
}

export interface SocialDecisionTrace3 {
  traceId: string;
  worldMonth: number;
  actorId: string;
  targetId?: string;
  actionType: string;
  steps: Array<{
    stepName: string;
    passed: boolean;
    detailTh: string;
    recordId?: string;
  }>;
  finalDecision: string;
  committedRecordIds: string[];
}

// =========================================================================
// PHASE 11.8 CONTENT PACK ARCHETYPE DEFINITIONS (Section 45)
// =========================================================================

export interface SocialInteractionArchetype3 {
  archetypeId: string;
  category: SocialInteractionCategory3;
  titleTh: string;
  descriptionTh: string;
  worldScope: 'common' | 'isekai' | 'hunter';
  minAgeMonths: number;
  requiresAdultTarget?: boolean;
  allowedChannels: CommunicationChannel3[];
  requiresConsent: boolean;
  timeCostWeight: number; // 0.05..0.5
  baseMoneyCost: number;
  primaryDimensions: Array<'familiarity' | 'affection' | 'trust' | 'respect' | 'attachment' | 'romanticInterest' | 'professionalConfidence'>;
  diminishingWindowMonths: number;
  semanticSignatureTag: string;
}

export interface ContextualDialogueFamily3 {
  familyId: string;
  category:
    | 'GET_TO_KNOW'
    | 'DAILY_CHAT'
    | 'SHARED_INTEREST'
    | 'KNOWLEDGE_EXCHANGE'
    | 'ADVICE_PROBLEM'
    | 'CONGRATULATE'
    | 'ENCOURAGE'
    | 'COOPERATION_NEGOTIATION'
    | 'REMINISCE_PAST'
    | 'RECONCILIATION'
    | 'FUTURE_PLANS';
  worldScope: 'common' | 'isekai' | 'hunter';
  minAgeMonths: number;
  requiredRoles?: RelationshipRoleTag3[];
  topicTag: string;
  openingLineTh: string;
  responseFriendlyTh: string;
  responseNeutralTh: string;
  responseCautiousTh: string;
  memoryReferenceLineTh: string;
}

export interface SharedExperienceArchetype3 {
  archetypeId: string;
  titleTh: string;
  worldScope: 'common' | 'isekai' | 'hunter';
  minAgeMonths: number;
  maxAgeMonths?: number;
  requiresPostFirstGate?: boolean;
  activityDomain: 'EDUCATION' | 'CLUB' | 'TRAINING' | 'RESEARCH' | 'TRAVEL' | 'WORK' | 'CRISIS_HELP' | 'MISSION' | 'BUSINESS' | 'FAMILY_CARE';
  summaryTemplateTh: string;
  affectedDimensions: Array<'familiarity' | 'affection' | 'trust' | 'respect' | 'attachment' | 'professionalConfidence'>;
}

export interface SocialCommitmentTemplate3 {
  templateId: string;
  commitmentType: SocialCommitmentType3;
  titleTh: string;
  descriptionTh: string;
  worldScope: 'common' | 'isekai' | 'hunter';
  minAgeMonths: number;
  defaultDurationMonths: number;
  isRoutineAutoAllowed: boolean;
  trustGainOnFulfill: number;
  trustLossOnBreak: number;
}

export interface SocialCircleArchetype3 {
  archetypeId: string;
  circleType: SocialCircleType3;
  titleTh: string;
  descriptionTh: string;
  worldScope: 'common' | 'isekai' | 'hunter';
  minAgeMonths: number;
  requiresPostFirstGate?: boolean;
  defaultInterests: string[];
  membershipRulesTh: string;
}

export interface FamilyInteractionArchetype3 {
  archetypeId: string;
  titleTh: string;
  descriptionTh: string;
  worldScope: 'common' | 'isekai' | 'hunter';
  targetRelations: FamilyBondType3[];
  minAgeMonths: number;
  maxAgeMonths?: number;
  isRoutineAuto: boolean;
  bondEffectSummaryTh: string;
}

export interface ConflictReconciliationPattern3 {
  patternId: string;
  issueType: ConflictIssueType3;
  titleTh: string;
  descriptionTh: string;
  worldScope: 'common' | 'isekai' | 'hunter';
  minAgeMonths: number;
  defaultSeverity: number;
  recommendedApproaches: Array<ReconciliationRecord3['approachType']>;
  resolutionNoteTh: string;
}

export interface RelationshipRuntimeState3 {
  version: string;
  initializedWorldMonth: number;
  lastProcessedWorldMonth: number;
  activeSocialFocus: SocialFocusMode3;
  edgesByKey: Record<string, RelationshipEdge3>; // key: `${subjectId}::${targetId}`
  mutualByPairKey: Record<string, MutualRelationshipRecord3>; // key: sorted `${a}::${b}`
  proposalsById: Record<string, RelationshipProposalRecord3>;
  agreementsById: Record<string, RelationshipAgreement3>;
  boundariesByCharacterId: Record<string, PersonalBoundaryProfile3>;
  emotionsByCharacterId: Record<string, CharacterEmotionalState3>;
  memoriesById: Record<string, PersonalMemoryRecord3>;
  archivedMemoriesById: Record<string, ArchivedMemorySummary3>;
  sharedExperiencesById: Record<string, SharedExperienceRecord3>;
  commitmentsById: Record<string, SocialCommitmentRecord3>;
  conflictsById: Record<string, ConflictRecord3>;
  reconciliationsById: Record<string, ReconciliationRecord3>;
  marriagesById: Record<string, MarriageRecord3>;
  familyBondsById: Record<string, FamilyBondRecord3>;
  birthAdoptionRecordsById: Record<string, BirthOrAdoptionRecord3>;
  parentingByChildId: Record<string, ParentingProfile3>;
  mentorshipsById: Record<string, MentorshipRecord3>;
  partnershipsById: Record<string, ProfessionalPartnershipRecord3>;
  rivalriesById: Record<string, RivalryRecord3>;
  socialCirclesById: Record<string, SocialCircleRecord3>;
  rumorsById: Record<string, SocialRumorRecord3>;
  familyReputationByFamilyId: Record<string, number>;
  recentDecisionTraces: SocialDecisionTrace3[];
  migratedFromSchemaVersion?: string;
  migrationCompletedAtWorldMonth?: number;
  totalAutonomousNpcInteractions: number;
  totalAutonomousNpcMarriages: number;
  totalAutonomousNpcBirths: number;
  nextSequence: number;
}

// =========================================================================
// PHASE 11.8 READ MODELS & DEVELOPER TOOLS (Sections 42-44 & 54)
// =========================================================================

export type RelationshipHubCategory3 =
  | 'FAMILY'
  | 'FRIENDS'
  | 'PARTNER'
  | 'MENTOR_STUDENT'
  | 'COLLEAGUES'
  | 'PARTNERSHIPS'
  | 'RIVALS'
  | 'ACQUAINTANCES'
  | 'SOCIAL_CIRCLES';

export interface ObservableNpcRelationshipCard3 {
  characterId: string;
  nameTh: string;
  knownAgeYears: number;
  alive: boolean;
  lifeSpanLabelTh: string;
  knownCareerTh: string;
  knownLocationTh: string;
  categories: RelationshipHubCategory3[];
  relationshipLabelTh: string;
  qualitativeSummaryTh: string;
  mutualStatusTh?: string;
  sharedExperienceCount: number;
  activeCommitmentCount: number;
  hasOpenConflict: boolean;
  lastContactLabelTh: string;
  publicFactsTh: string[];
  availableChannels: CommunicationChannel3[];
  canProposeAdultRomance: boolean;
}

export interface RelationshipTimelineEntry3 {
  entryId: string;
  worldMonth: number;
  playerAgeYearsAtEvent: number;
  playerAgeMonthRemainder: number;
  npcAgeYearsAtEvent?: number;
  category: 'MEETING' | 'SHARED_EXPERIENCE' | 'COMMITMENT' | 'MILESTONE' | 'CONFLICT' | 'RECONCILIATION' | 'FAMILY' | 'REUNION';
  npcId: string;
  npcNameTh: string;
  locationLabelTh: string;
  descriptionTh: string;
  sourceRecordId: string;
}

export interface FamilyTreeNodeReadModel3 {
  characterId: string;
  nameTh: string;
  relationLabelTh: string;
  bondType: FamilyBondType3;
  edgeCategory: 'BIOLOGICAL' | 'ADOPTIVE' | 'MARRIAGE' | 'GUARDIAN';
  generationOffset: number; // -2 grandparent, -1 parent, 0 self/sibling/spouse, +1 child, +2 grandchild
  alive: boolean;
  ageYears: number;
  lifespanLabelTh: string;
  knownCareerTh: string;
  knownLocationTh: string;
  inSameHousehold: boolean;
}

export interface RelationshipHubReadModel3 {
  worldMonth: number;
  playerCharacterId: string;
  playerAgeYears: number;
  activeSocialFocus: SocialFocusMode3;
  availableSocialFocusOptions: Array<{
    mode: SocialFocusMode3;
    labelTh: string;
    descriptionTh: string;
  }>;
  categoryCounts: Record<RelationshipHubCategory3, number>;
  cards: ObservableNpcRelationshipCard3[];
  socialCircles: Array<{
    circleId: string;
    nameTh: string;
    circleTypeLabelTh: string;
    locationTh: string;
    memberNamesTh: string[];
    sharedInterests: string[];
    lifecycleStatusTh: string;
    playerIsMember: boolean;
  }>;
  activeCommitments: SocialCommitmentRecord3[];
  pendingProposalsForPlayer: Array<{
    proposal: RelationshipProposalRecord3;
    initiatorNameTh: string;
    proposalLabelTh: string;
  }>;
  timeline: RelationshipTimelineEntry3[];
  familyTree: FamilyTreeNodeReadModel3[];
  householdProfile: {
    householdNameTh: string;
    memberNamesTh: string[];
    memberCount: number;
    sharedResourcesSummaryTh: string;
    activeResponsibilitiesTh: string[];
    sharedGoalsTh: string[];
  };
}

export interface RelationshipDiagnosticsReport3 {
  version: string;
  worldMonth: number;
  contentCounts: {
    socialInteractions: number;
    dialogueFamilies: number;
    sharedExperiences: number;
    commitmentTemplates: number;
    socialCircles: number;
    familyInteractions: number;
    conflictPatterns: number;
    storyletsCommon: number;
    storyletsIsekai: number;
    storyletsHunter: number;
    storyletsTotal: number;
    storyArcsCommon: number;
    storyArcsIsekai: number;
    storyArcsHunter: number;
    storyArcsTotal: number;
  };
  contentValidation: { valid: boolean; errors: string[] };
  runtimeInvariants: { valid: boolean; errors: string[] };
  familyGraphValidation: { valid: boolean; cycleDetected: boolean; errors: string[] };
  graphMetrics: {
    directedEdges: number;
    mutualRecords: number;
    activeMemories: number;
    archivedMemories: number;
    sharedExperiences: number;
    activeCommitments: number;
    openConflicts: number;
    marriages: number;
    familyBonds: number;
    mentorships: number;
    partnerships: number;
    rivalries: number;
    socialCircles: number;
    rumors: number;
    autonomousNpcInteractions: number;
    autonomousNpcMarriages: number;
    autonomousNpcBirths: number;
  };
  recentTraces: SocialDecisionTrace3[];
}

// =========================================================================
// 20. PHASE 11.9 HISTORICAL DYNASTY & LEGACY SIMULATION TYPES (Sections 3-49)
// =========================================================================

export type DynastyStatus3 =
  | 'ACTIVE'
  | 'DORMANT'
  | 'ENDED_NATURALLY';

export type DynastyTrajectoryPhase3 =
  | 'FOUNDING'
  | 'ESTABLISHMENT'
  | 'GROWTH'
  | 'STABILITY'
  | 'DIVERSIFICATION'
  | 'DECLINE'
  | 'RESTRUCTURING'
  | 'RECOVERY'
  | 'BRANCH_EXTINCTION'
  | 'DYNASTY_ENDING';

export type DynastyMembershipType3 =
  | 'FOUNDER'
  | 'BIOLOGICAL_DESCENDANT'
  | 'ADOPTIVE_DESCENDANT'
  | 'MARRIAGE_AFFILIATED'
  | 'RECOGNIZED_BRANCH_MEMBER'
  | 'OTHER_VALID';

export type DynastyBranchStatus3 =
  | 'ACTIVE'
  | 'COOPERATING'
  | 'INDEPENDENT'
  | 'REUNITED'
  | 'ENDED';

export type DynastyBranchFocusTag3 =
  | 'MAIN_LINE'
  | 'SCHOLARLY'
  | 'MERCHANT'
  | 'ARCANE'
  | 'ENTREPRENEUR'
  | 'REGIONAL'
  | 'CRAFT'
  | 'CIVIC';

export type DynastyFocusMode3 =
  | 'NONE'
  | 'FAMILY_STABILITY'
  | 'DESCENDANT_EDUCATION'
  | 'KNOWLEDGE_PRESERVATION'
  | 'FAMILY_BUSINESS'
  | 'SKILL_TRANSMISSION'
  | 'SUCCESSION_PLANNING'
  | 'ESTATE_STEWARDSHIP'
  | 'INSTITUTION_SUPPORT'
  | 'FAMILY_TIME'
  | 'FAMILY_CHRONICLE';

export interface DynastyNameHistoryEntry3 {
  nameTh: string;
  changedWorldMonth: number;
  reasonTh: string;
  actorId: string;
  originRecordId: string;
}

export interface DynastyRecord3 {
  dynastyId: string;
  originWorldId: string;
  worldType: WorldType;
  founderCharacterIds: string[];
  foundingWorldMonth: number;
  currentNameTh: string;
  namingCultureId: NamingCultureId;
  nameHistory: DynastyNameHistoryEntry3[];
  membershipRecordIds: string[];
  branchIds: string[];
  traditionIds: string[];
  legacyReferences: string[];
  institutionReferences: string[];
  businessReferences: string[];
  reputationReferences: string[];
  historicalRecordIds: string[];
  status: DynastyStatus3;
  trajectoryPhase: DynastyTrajectoryPhase3;
  endedWorldMonth?: number;
  endReasonTh?: string;
}

export interface DynastyBranch3 {
  branchId: string;
  dynastyId: string;
  nameTh: string;
  focusTag: DynastyBranchFocusTag3;
  parentBranchId: string | null;
  foundingMemberIds: string[];
  currentMemberIds: string[];
  foundedWorldMonth: number;
  endedWorldMonth?: number;
  originReasonTh: string;
  originRecordId: string;
  locationHistory: Array<{ locationId: string; worldMonth: number }>;
  associatedInstitutionIds: string[];
  associatedBusinessIds: string[];
  traditionIds: string[];
  historicalRecordIds: string[];
  status: DynastyBranchStatus3;
}

export interface DynastyMembershipRecord3 {
  membershipId: string;
  characterId: string;
  dynastyId: string;
  branchId: string | null;
  membershipType: DynastyMembershipType3;
  generationNumber: number; // Strictly derived from Parent-Child lineage graph
  originRecordId: string;
  startWorldMonth: number;
  endWorldMonth?: number;
  isActive: boolean;
}

export interface CharacterDeathRecord3 {
  deathRecordId: string;
  characterId: string;
  characterNameTh: string;
  worldId: string;
  dynastyId: string;
  worldMonth: number;
  birthWorldMonth: number;
  ageMonthsAtDeath: number;
  causeTh: string;
  locationId: string;
  originRecordIds: string[];
  closedCommitments: string[];
  closedEmploymentIds: string[];
  estateRecordId: string | null;
  historicalReferences: string[];
  resolvedAtRevision: number;
}

export interface CharacterLifeArchive3 {
  archiveId: string;
  lifeId: string;
  characterId: string;
  dynastyId: string;
  branchId: string | null;
  generationNumber: number;
  wasPlayerControlled: boolean;
  nameTh: string;
  raceTh: string;
  gender: Gender;
  namingCultureId: NamingCultureId;
  birthWorldMonth: number;
  deathWorldMonth: number | null;
  ageMonthsAtArchive: number;
  locationId: string;
  careerHistoryTh: string[];
  highestCareerLabelTh: string;
  relationshipSummaryTh: string[];
  achievementsTh: string[];
  powerSummaryTh: string;
  blessingOrPowerNameTh: string;
  importantDecisionsTh: string[];
  createdKnowledgeIds: string[];
  foundedBusinessIds: string[];
  relatedInstitutionIds: string[];
  transferredAssetIds: string[];
  economicContributionMoney: number;
  historicalImpactSummaryTh: string;
  sourceRecordIds: string[];
  archiveLayer: 'HOT' | 'WARM' | 'COLD';
  archivedWorldMonth: number;
}

export type EstateLifecycleStatus3 =
  | 'CREATED'
  | 'VALIDATING'
  | 'PENDING_CLAIMS'
  | 'SETTLING_LIABILITIES'
  | 'READY_FOR_DISTRIBUTION'
  | 'PARTIALLY_DISTRIBUTED'
  | 'DISTRIBUTED'
  | 'CLOSED';

export type AssetOwnershipTier3 =
  | 'PERSONAL'
  | 'JOINT'
  | 'HOUSEHOLD'
  | 'DYNASTY'
  | 'BUSINESS'
  | 'INSTITUTIONAL';

export interface DynastyEstateAsset3 {
  assetId: string;
  dynastyId: string;
  ownershipTier: AssetOwnershipTier3;
  assetType:
    | 'FAMILY_HOME'
    | 'LAND'
    | 'LIBRARY'
    | 'TRAINING_HALL'
    | 'WORKSHOP'
    | 'ARCANE_HALL'
    | 'RESEARCH_CENTER'
    | 'FAMILY_FUND'
    | 'EQUITY_STAKE'
    | 'PERSONAL_RESERVE';
  nameTh: string;
  locationId: string;
  ownerCharacterIds: string[]; // For PERSONAL/JOINT
  ownerEntityId: string; // characterId, householdId, dynastyId, businessId, or institutionId
  accessCharacterIds: string[];
  managerCharacterId: string | null;
  trusteeCharacterId?: string | null; // Used when minor beneficiary cannot manage yet
  valuationMoney: number;
  monthlyMaintenanceCost: number;
  usageRulesTh: string;
  transferRulesTh: string;
  conditionPct: number; // 0..100
  acquiredWorldMonth: number;
  soldWorldMonth?: number;
  isSoldOrDisposed: boolean;
  lockedInEstateId?: string | null;
  originRecordId: string;
}

export interface InheritanceWillRecord3 {
  willId: string;
  creatorCharacterId: string;
  jurisdictionId: string;
  createdWorldMonth: number;
  version: number;
  supersededWillId: string | null;
  beneficiaryShares: Array<{
    beneficiaryId: string;
    sharePct: number;
    relationLabelTh: string;
  }>;
  assetAssignments: Record<string, string>; // assetId -> beneficiaryId
  knowledgeAssignments: Record<string, string>; // knowledgeId -> beneficiaryId
  businessAssignments: Record<string, string>; // businessId -> beneficiaryId
  minorTrusteeId: string | null;
  institutionStewardIds: Record<string, string>;
  projectStewardIds: Record<string, string>;
  validityConditionsTh: string[];
  status: 'ACTIVE' | 'SUPERSEDED' | 'REVOKED' | 'EXECUTED';
}

export interface InheritanceDistributionRecord3 {
  distributionId: string;
  estateId: string;
  recipientCharacterId: string;
  recipientAgeMonths: number;
  managedByTrusteeId: string | null; // Non-null if recipient is a minor
  cashTransferred: number;
  assetIdsTransferred: string[];
  businessShareTransfers: Array<{ businessId: string; sharesPct: number }>;
  heirloomIdsTransferred: string[];
  knowledgeAccessGrantedIds: string[];
  worldMonth: number;
  transactionRecordId: string;
}

export interface PersonalEstateRecord3 {
  estateId: string;
  deceasedCharacterId: string;
  deathRecordId: string;
  dynastyId: string;
  jurisdictionId: string;
  createdWorldMonth: number;
  settledWorldMonth?: number;
  grossPersonalCash: number;
  jointAssetsExcludedValue: number;
  businessTreasuryExcludedValue: number;
  dynastyAssetsExcludedValue: number;
  assetReferences: string[];
  totalPersonalLiabilities: number;
  liabilitiesPaidFromEstate: number;
  unpaidLiabilityWrittenOff: number; // Personal debt never forced onto heirs without legal rule
  netDistributableCash: number;
  willReferenceId: string | null;
  invalidatedWillAssetIds: string[]; // Assets sold/not owned at death (never recreated)
  eligibleHeirIds: string[];
  pendingObligationsTh: string[];
  distributions: InheritanceDistributionRecord3[];
  status: EstateLifecycleStatus3;
  accountingConserved: boolean;
  originRecordId: string;
}

export interface AncestralHeirloomRecord3 {
  heirloomId: string;
  itemInstanceId: string; // Unique real item instance ID (NEVER duplicated)
  nameTh: string;
  category:
    | 'ANCESTRAL_BLADE'
    | 'ARCANE_ARTIFACT'
    | 'HUNTER_GEAR'
    | 'MANUSCRIPT'
    | 'CRAFTSMAN_TOOL'
    | 'PROTOTYPE'
    | 'FAMILY_JEWELRY'
    | 'HISTORICAL_DOCUMENT';
  originalCreatorId: string;
  originalCreatorNameTh: string;
  originalOwnerId: string;
  currentOwnerId: string;
  associatedDynastyId: string;
  createdWorldMonth: number;
  basePowerRating: number; // Historical prestige NEVER auto-buffs damage!
  craftedUpgradeRating: number; // Only via real Phase 11.5 research/crafting
  conditionPct: number; // 0..100
  status: 'IN_USE' | 'STORED' | 'DISPLAYED' | 'SOLD' | 'LOST' | 'DESTROYED';
  legacyDesignationTh: string;
  historicalEventIds: string[];
  ownershipHistory: Array<{
    ownerId: string;
    ownerNameTh: string;
    acquiredWorldMonth: number;
    transferReasonTh: string;
  }>;
}

export interface AncestralKnowledgeRecord3 {
  knowledgeId: string;
  titleTh: string;
  category:
    | 'ARCANE_TOME'
    | 'MARTIAL_ART'
    | 'ALCHEMY_FORMULA'
    | 'PRODUCTION_BLUEPRINT'
    | 'RESEARCH_PAPER'
    | 'CURRICULUM'
    | 'CAREER_TECHNIQUE'
    | 'ACADEMIC_HISTORY'
    | 'BUSINESS_MANUAL'
    | 'CUSTOM_SKILL'
    | 'EVOLUTION_RESEARCH';
  worldScope: 'common' | WorldType;
  creatorIds: string[];
  creatorNamesTh: string[];
  originRecordIds: string[];
  definitionVersion: string;
  relatedSkillId?: string;
  requiredPowerCompatibilityTag?: string;
  requiredMinInt: number;
  studyMonthsRequired: number;
  currentHolderIds: string[]; // Ownership
  authorizedReaderIds: string[]; // Access
  understandingByCharId: Record<string, number>; // 0..100 Understanding (separate from Ownership/Access/Mastery)
  learnedByCharId: Record<string, boolean>; // Skill learned through real study (never free mastery)
  storageLocationIds: string[];
  accessPolicy: 'DYNASTY_MEMBERS' | 'DIRECT_DESCENDANTS' | 'INSTITUTIONAL' | 'PUBLIC' | 'DESIGNATED';
  preservationStatus: 'PRESERVED' | 'FRAGILE' | 'COPIED' | 'LOST';
  relatedDynastyId: string;
  createdWorldMonth: number;
  historicalUsageCount: number;
}

export type FamilyTraditionCategory3 =
  | 'ACADEMIC'
  | 'MAGICAL_SCHOLARSHIP'
  | 'CRAFTSMANSHIP'
  | 'MERCHANT'
  | 'PUBLIC_SERVICE'
  | 'PROFESSIONAL_ETHICS'
  | 'ARTISTIC'
  | 'FAMILY_EDUCATION'
  | 'KNOWLEDGE_PRESERVATION'
  | 'COMMUNITY_SUPPORT'
  | 'SHARED_ACTIVITIES';

export interface FamilyTraditionDefinition3 {
  traditionId: string;
  category: FamilyTraditionCategory3;
  worldScope: 'common' | WorldType;
  nameTh: string;
  descriptionTh: string;
  requiredSustainedMonths: number; // Never granted by a single action
  requiredParticipantCount: number;
  accessBenefitsTh: string[]; // Access to mentors/resources/networks — NEVER unbounded stat multipliers
  semanticSignature: string;
}

export interface FamilyTraditionRecord3 {
  traditionId: string;
  dynastyId: string;
  branchId: string | null;
  category: FamilyTraditionCategory3;
  nameTh: string;
  sustainedActivityMonths: number;
  requiredSustainedMonths: number;
  status: 'EMERGING' | 'ESTABLISHED' | 'EVOLVED' | 'DORMANT';
  establishedWorldMonth?: number;
  originRecordIds: string[];
  adherentCharacterIds: string[];
  declinedCharacterIds: string[]; // Members are free to decline or choose another path
}

export type DynastyGovernanceRoleType3 =
  | 'FAMILY_REPRESENTATIVE'
  | 'FAMILY_COUNCIL_MEMBER'
  | 'ESTATE_MANAGER'
  | 'DYNASTY_HEAD'
  | 'BRANCH_REPRESENTATIVE'
  | 'INSTITUTION_DIRECTOR';

export interface DynastyGovernanceRole3 {
  roleRecordId: string;
  dynastyId: string;
  branchId: string | null;
  roleType: DynastyGovernanceRoleType3;
  titleTh: string;
  holderCharacterId: string;
  holderNameTh: string;
  authorityScopeTh: string[];
  nonCoerciveLimitsTh: string[]; // Explicitly cannot force marriage/career/personal asset transfer
  appointedWorldMonth: number;
  termEndWorldMonth?: number;
  appointmentRuleTh: string;
  removalRuleTh: string;
  isActive: boolean;
  originRecordId: string;
}

export interface DynastyReputationRecord3 {
  reputationId: string;
  dynastyId: string;
  branchId: string | null;
  scope: 'LOCAL' | 'REGIONAL' | 'PROFESSIONAL' | 'INSTITUTIONAL' | 'HISTORICAL';
  scopeTargetId: string; // regionId, organizationId, or domain tag
  scopeLabelTh: string;
  recognitionScore: number; // 0..100 (NEVER copied 1:1 into Personal Fame)
  standingLabelTh: string;
  knownHistoricalRecordIds: string[];
  relevantContributionsTh: string[];
  lastUpdatedWorldMonth: number;
}

export interface DynastyMilestoneArchetype3 {
  archetypeId: string;
  worldScope: 'common' | WorldType;
  titleTh: string;
  descriptionTh: string;
  category:
    | 'FOUNDING'
    | 'LINEAGE'
    | 'KNOWLEDGE'
    | 'ENTERPRISE'
    | 'INSTITUTION'
    | 'CRAFT'
    | 'CIVIC'
    | 'HISTORY';
  requirementSummaryTh: string;
  semanticSignature: string;
}

export interface DynastyMilestoneRecord3 {
  milestoneRecordId: string;
  archetypeId: string;
  dynastyId: string;
  titleTh: string;
  achievedWorldMonth: number;
  participantCharacterIds: string[];
  sourceRecordId: string;
  evidenceSummaryTh: string;
}

export interface DynastyHistoricalRecord3 {
  recordId: string;
  worldId: string;
  dynastyId: string;
  branchIds: string[];
  worldMonth: number;
  generationNumber: number;
  eventType:
    | 'DYNASTY_FOUNDED'
    | 'BIRTH'
    | 'ADOPTION'
    | 'MARRIAGE'
    | 'BUSINESS_FOUNDED'
    | 'SKILL_INVENTED'
    | 'RESEARCH_DISCOVERY'
    | 'INSTITUTION_FOUNDED'
    | 'RELOCATION'
    | 'CAREER_MILESTONE'
    | 'BRANCH_CREATED'
    | 'BRANCH_ENDED'
    | 'INHERITANCE_DISTRIBUTED'
    | 'DEATH'
    | 'PLAYER_SUCCESSION'
    | 'DYNASTY_ENDED'
    | 'TRADITION_ESTABLISHED'
    | 'BUTTERFLY_IMPACT';
  titleTh: string;
  descriptionTh: string;
  participantCharacterIds: string[];
  relatedOrganizationIds: string[];
  sourceRecordIds: string[];
  verifiedOutcomeTh: string;
  visibilityScope: 'PERSONAL' | 'FAMILY' | 'DYNASTY' | 'PUBLIC' | 'WORLD';
  archiveLayer: 'HOT' | 'WARM' | 'COLD';
}

export interface CharacterSuccessionRecord3 {
  successionRecordId: string;
  commandId: string;
  worldId: string;
  dynastyId: string;
  worldMonth: number; // Must equal worldMonth before and after (0 delta)
  previousCharacterId: string;
  previousCharacterNameTh: string;
  previousLifeId: string;
  previousSessionId: string;
  successorCharacterId: string;
  successorCharacterNameTh: string;
  successorGenerationNumber: number;
  successorAgeMonthsAtTransfer: number;
  successorWasMinor: boolean;
  newLifeId: string;
  newSessionId: string;
  slotGeneration: number;
  estateRecordId: string | null;
  preservedCareerTh: string;
  preservedLocationId: string;
  preservedSpouseId: string | null;
  preservedChildIds: string[];
  traceSteps: Array<{
    step: string;
    recordId: string;
    verified: boolean;
  }>;
}

export interface DynastyButterflyLink3 {
  linkId: string;
  dynastyId: string;
  originWorldMonth: number;
  originGeneration: number;
  originActorId: string;
  originActionTh: string;
  originResourceTh: string;
  originRecordId: string;
  dependencyRecordIds: string[];
  downstreamSteps: Array<{
    stepId: string;
    worldMonth: number;
    generationNumber: number;
    actorId: string;
    outcomeTh: string;
    sourceRecordId: string;
    contributionWeightPct: number; // Bounded actual contribution (never claims 100% of world history)
  }>;
  status: 'ACTIVE' | 'EXPANDED' | 'DIMINISHED' | 'REDIRECTED' | 'SUPERSEDED' | 'ENDED';
}

export interface DynastyStoryThread3 {
  threadId: string;
  arcId: string;
  scope: 'PERSONAL' | 'FAMILY' | 'BRANCH' | 'DYNASTY' | 'ORGANIZATION' | 'WORLD';
  scopeId: string;
  titleTh: string;
  originRecordId: string;
  startedWorldMonth: number;
  lastUpdatedWorldMonth: number;
  participantCharacterIds: string[];
  activeGoalsTh: string[];
  relevantResourceIds: string[];
  pendingCommitmentsTh: string[];
  continuationRuleTh: string;
  terminationRuleTh: string;
  status: 'ACTIVE' | 'COMPLETED' | 'DORMANT' | 'ENDED';
}

export interface MultiGenProjectTemplate3 {
  templateId: string;
  worldScope: 'common' | WorldType;
  titleTh: string;
  domainTag: string;
  requiredBudgetMoney: number;
  targetMonths: number;
  requiredMinInt: number;
  descriptionTh: string;
  semanticSignature: string;
}

export interface MultiGenProjectInstance3 {
  projectId: string;
  templateId: string;
  dynastyId: string;
  branchId: string | null;
  titleTh: string;
  initiatorCharacterId: string;
  currentStewardId: string;
  contributorCharacterIds: string[];
  startedWorldMonth: number;
  completedWorldMonth?: number;
  progressPct: number;
  budgetInvested: number;
  budgetRequired: number;
  status: 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'ABANDONED';
  originRecordId: string;
}

export interface InheritedPotentialAssessment3 {
  characterId: string;
  worldMonth: number;
  speciesId: string;
  physicalAptitudeOffset: number; // Strictly bounded [-6..+8], never infinite scaling
  learningAptitudeOffset: number; // Strictly bounded [-6..+8]
  arcaneAffinityOffset: number; // Strictly bounded [-5..+7]
  variationSeed: number;
  revealedToPlayer: boolean; // False before Age 12 Milestone!
  noFreeBlessingOrRankGuaranteed: true;
}

export interface DynastyContentPatternRecord3 {
  patternId: string;
  packCategory:
    | 'INHERITANCE_ESTATE'
    | 'FAMILY_GOVERNANCE'
    | 'ANCESTRAL_KNOWLEDGE'
    | 'HEIRLOOM_ARCHETYPE';
  worldScope: 'common' | WorldType;
  nameTh: string;
  descriptionTh: string;
  requirementsSummaryTh: string;
  handlerKey: string;
  semanticSignature: string;
}

export interface DynastyBusinessContinuityRecord3 {
  businessId: string;
  organizationId: string;
  dynastyId: string;
  nameTh: string;
  founderCharacterId: string;
  ownerSharesByCharId: Record<string, number>; // sum <= 100
  executiveCharacterId: string | null;
  authorizedManagerId: string | null;
  soleProprietorDependent: boolean;
  operationalStatus: 'OPERATING' | 'SLOWED_TRANSITION' | 'PAUSED_NEED_MANAGER' | 'SOLD' | 'CLOSED';
  employeeCount: number;
  preservedContractsCount: number;
  lastUpdatedWorldMonth: number;
}

export interface DynastyRuntimeState3 {
  version: string;
  activeDynastyId: string;
  worldId: string;
  activeSessionId: string;
  activeLifeId: string;
  slotGeneration: number;
  invalidatedSessionIds: string[];
  activeDynastyFocus: DynastyFocusMode3;
  dynastiesById: Record<string, DynastyRecord3>;
  branchesById: Record<string, DynastyBranch3>;
  membershipsById: Record<string, DynastyMembershipRecord3>;
  deathRecordsByCharacterId: Record<string, CharacterDeathRecord3>;
  lifeArchivesByLifeId: Record<string, CharacterLifeArchive3>;
  estatesById: Record<string, PersonalEstateRecord3>;
  willsById: Record<string, InheritanceWillRecord3>;
  collectiveAssetsById: Record<string, DynastyEstateAsset3>;
  businessContinuityById: Record<string, DynastyBusinessContinuityRecord3>;
  heirloomsById: Record<string, AncestralHeirloomRecord3>;
  ancestralKnowledgeById: Record<string, AncestralKnowledgeRecord3>;
  traditionsById: Record<string, FamilyTraditionRecord3>;
  governanceRolesById: Record<string, DynastyGovernanceRole3>;
  reputationById: Record<string, DynastyReputationRecord3>;
  milestonesById: Record<string, DynastyMilestoneRecord3>;
  historicalRecords: DynastyHistoricalRecord3[];
  coldArchivedHistoricalCount: number;
  coldArchivedSummaries: Array<{
    centuryIndex: number;
    fromWorldMonth: number;
    toWorldMonth: number;
    eventCount: number;
    keyMilestoneTitlesTh: string[];
    preservedSourceRecordIds: string[];
  }>;
  successionRecords: CharacterSuccessionRecord3[];
  butterflyLinksById: Record<string, DynastyButterflyLink3>;
  storyThreadsById: Record<string, DynastyStoryThread3>;
  multiGenProjectsById: Record<string, MultiGenProjectInstance3>;
  inheritedPotentialByCharId: Record<string, InheritedPotentialAssessment3>;
  lastSuccessionSummary: {
    successionRecordId: string;
    successorNameTh: string;
    successorAgeYears: number;
    worldMonth: number;
    acknowledged: boolean;
  } | null;
  migratedFromSchemaVersion?: string;
  migrationCompletedAtWorldMonth?: number;
  nextSequence: number;
}

// =========================================================================
// PHASE 11.9 READ MODELS, UI VIEWS, DIAGNOSTICS & PHASE 12 CONTRACT
// =========================================================================

export type DynastyHubSection3 =
  | 'OVERVIEW'
  | 'FAMILY_TREE'
  | 'BRANCHES'
  | 'ANCESTORS'
  | 'SUCCESSION'
  | 'ESTATE'
  | 'BUSINESS'
  | 'KNOWLEDGE'
  | 'TRADITIONS'
  | 'HEIRLOOMS'
  | 'CHRONICLE';

export interface DynastyFamilyTreeQueryOptions3 {
  generationFilter?: number | null;
  branchIdFilter?: string | null;
  aliveFilter?: 'ALL' | 'ALIVE' | 'DECEASED';
  searchQuery?: string;
  expandedCharacterIds?: string[];
  pageOffset?: number;
  pageSize?: number;
}

export interface DynastyTreeEntry3 {
  characterId: string;
  nameTh: string;
  generationNumber: number;
  branchId: string | null;
  branchNameTh: string;
  membershipTypeLabelTh: string;
  relationToActiveTh: string;
  alive: boolean;
  ageYears: number;
  lifespanLabelTh: string;
  knownCareerTh: string;
  knownLocationTh: string;
  parentIds: string[];
  childIds: string[];
  spouseIds: string[];
  isCurrentPlayer: boolean;
  isEligibleSuccessor: boolean;
  hasChildren: boolean;
}

export interface SuccessorPreview3 {
  characterId: string;
  nameTh: string;
  relationToDeceasedTh: string;
  generationNumber: number;
  ageMonths: number;
  ageYears: number;
  isMinor: boolean;
  guardianNameTh: string | null;
  knownCareerTh: string;
  knownLocationTh: string;
  knownPowerStatusTh: string; // Never reveals hidden pre-Age-12 potential
  spouseNameTh: string | null;
  childrenCount: number;
  disclosedGoalsTh: string[];
  confirmedAssetRightsTh: string[];
  activeObligationsTh: string[];
  eligible: boolean;
  ineligibilityReasonTh?: string;
  confirmationPromptsTh: [string, string, string];
}

export interface AncestorLegacyProfileView3 {
  archiveId: string;
  characterId: string;
  nameTh: string;
  generationNumber: number;
  lifespanLabelTh: string;
  ageAtDeathYears: number | null;
  wasPlayerControlled: boolean;
  careerHistoryTh: string[];
  powerSummaryTh: string;
  achievementsTh: string[];
  createdKnowledgeTitlesTh: string[];
  foundedBusinessNamesTh: string[];
  historicalImpactSummaryTh: string;
  inWorldPublicKnowledgeOnlyTh: string[]; // Separated from Player Life Archive
  sourceRecordIds: string[];
}

export interface DynastyTimelineEntry3 {
  recordId: string;
  worldMonth: number;
  worldYear: number;
  generationNumber: number;
  scopeLevel: 'PERSONAL_LIFE' | 'GENERATION' | 'FAMILY_BRANCH' | 'DYNASTY' | 'WORLD_ERA';
  titleTh: string;
  descriptionTh: string;
  verifiedOutcomeTh: string;
  sourceRecordIds: string[];
}

export interface DynastyHubReadModel3 {
  worldMonth: number;
  worldYear: number;
  activeDynasty: DynastyRecord3;
  activePlayerCharacterId: string;
  activePlayerGeneration: number;
  activeDynastyFocus: DynastyFocusMode3;
  availableFocusOptions: Array<{
    mode: DynastyFocusMode3;
    labelTh: string;
    descriptionTh: string;
  }>;
  summaryMetrics: {
    totalMembers: number;
    livingMembers: number;
    deceasedMembers: number;
    maxGenerationDepth: number;
    activeBranchCount: number;
    totalBranchCount: number;
    preservedKnowledgeCount: number;
    heirloomCount: number;
    activeTraditionCount: number;
    activeBusinessCount: number;
    collectiveAssetsCount: number;
    historicalRecordCount: number;
  };
  familyTreePage: {
    entries: DynastyTreeEntry3[];
    totalMatched: number;
    pageOffset: number;
    pageSize: number;
    availableGenerations: number[];
  };
  branches: DynastyBranch3[];
  ancestors: AncestorLegacyProfileView3[];
  successorPreviews: SuccessorPreview3[];
  activeWill: InheritanceWillRecord3 | null;
  pendingEstates: PersonalEstateRecord3[];
  settledEstates: PersonalEstateRecord3[];
  accessibleAssets: DynastyEstateAsset3[];
  familyBusinesses: DynastyBusinessContinuityRecord3[];
  ancestralKnowledge: AncestralKnowledgeRecord3[];
  traditions: FamilyTraditionRecord3[];
  governanceRoles: DynastyGovernanceRole3[];
  heirlooms: AncestralHeirloomRecord3[];
  reputations: DynastyReputationRecord3[];
  multiGenProjects: MultiGenProjectInstance3[];
  butterflyLinks: DynastyButterflyLink3[];
  storyThreads: DynastyStoryThread3[];
  timeline: DynastyTimelineEntry3[];
  trajectoryLabelTh: string;
  lastSuccessionSummary: DynastyRuntimeState3['lastSuccessionSummary'];
}

export interface DynastyDiagnosticsReport3 {
  version: string;
  worldMonth: number;
  contentCounts: {
    traditionDefinitions: number;
    milestoneArchetypes: number;
    inheritancePatterns: number;
    governancePatterns: number;
    knowledgePatterns: number;
    heirloomArchetypes: number;
    multiGenProjectTemplates: number;
    storyletsCommon: number;
    storyletsIsekai: number;
    storyletsHunter: number;
    storyletsTotal: number;
    storyArcsCommon: number;
    storyArcsIsekai: number;
    storyArcsHunter: number;
    storyArcsTotal: number;
  };
  contentValidation: { valid: boolean; errors: string[] };
  runtimeInvariants: { valid: boolean; errors: string[] };
  familyGraphValidation: { valid: boolean; cycleDetected: boolean; errors: string[] };
  identityAndSessionGuard: {
    worldId: string;
    activeDynastyId: string;
    activeCharacterId: string;
    activeLifeId: string;
    activeSessionId: string;
    slotGeneration: number;
    invalidatedSessionsCount: number;
  };
  estateAccountingMetrics: {
    totalEstates: number;
    settledEstates: number;
    pendingEstates: number;
    conservedEstates: number;
    duplicateAssetsDetected: number;
    duplicateHeirloomsDetected: number;
  };
  archiveMetrics: {
    hotRecords: number;
    warmRecords: number;
    coldRecords: number;
    coldCenturySummaries: number;
    lifeArchivesCount: number;
  };
  recentSuccessions: CharacterSuccessionRecord3[];
}

export interface Phase12ExtensionContract3 {
  contractVersion: '12.0.0-prep';
  crossWorldGameplayEnabled: false; // Explicitly disabled before Phase 12
  worldIdentity: {
    worldId: string;
    worldPackId: string;
    worldType: WorldType;
    currentWorldMonth: number;
  };
  dynastyIdentity: {
    dynastyId: string;
    originWorldId: string;
    status: DynastyStatus3;
    maxGenerationDepth: number;
  };
  characterIdentity: {
    characterId: string;
    lifeId: string;
    sessionId: string;
    slotGeneration: number;
  };
  compatibleDomains: string[];
  requiredPhase12Gates: string[];
}

// =========================================================================
// PHASE 12 NARRATIVE ENGINE 3.0 TYPES
// =========================================================================

export type Narrative3PriorityTier =
  | 'P0_PENDING_REQUIRED'
  | 'P1_MANDATORY_MILESTONE'
  | 'P2_URGENT_CRISIS'
  | 'P3_DELAYED_CONSEQUENCE'
  | 'P4_ACTIVE_ARC_PROGRESSION'
  | 'P5_PERSONAL_STORY'
  | 'P6_NPC_INITIATIVE'
  | 'P7_CONTEXTUAL_OPTIONAL'
  | 'P8_AMBIENT_LOG';

export type NpcCommunicationStyle3 =
  | 'WARM'
  | 'DIRECT'
  | 'FORMAL'
  | 'PLAYFUL'
  | 'RESERVED'
  | 'SCHOLARLY'
  | 'CAUTIOUS';

export type PersonalMainStoryStage3 =
  | 'SETUP'
  | 'EMERGING_INTEREST'
  | 'OPPORTUNITY'
  | 'COMMITMENT'
  | 'PROGRESS'
  | 'OBSTACLE'
  | 'TURNING_POINT'
  | 'RESOLUTION'
  | 'AFTERMATH';

export type WorldStoryPerspective3 =
  | 'OBSERVER'
  | 'CIVILIAN_SUPPORT'
  | 'PROFESSIONAL_ECONOMY'
  | 'RESEARCH_ENGINEERING'
  | 'POLITICAL_DIPLOMATIC'
  | 'COMBAT';

export type ConsequenceTimeHorizon3 =
  | 'IMMEDIATE'
  | 'SHORT_TERM'
  | 'MEDIUM_TERM'
  | 'LONG_TERM'
  | 'GENERATIONAL';

export interface DialogueFamilyDefinition3 {
  familyId: string;
  worldScope: WorldType | 'common';
  eraScope: 'any' | 'pre_first_gate' | 'post_first_gate';
  situationTag: string;
  minAgeMonths: number;
  maxAgeMonths: number;
  allowedRoles: string[];
  communicationStyles: NpcCommunicationStyle3[];
  relationshipBand: 'STRANGER' | 'ACQUAINTANCE' | 'FRIEND' | 'CLOSE' | 'RIVAL' | 'ANY';
  openingLinesTh: [string, string] | string[];
  followUpLinesTh: [string, string] | string[];
  closingLinesTh: [string, string] | string[];
}

export interface MysteryClueDef3 {
  clueId: string;
  labelTh: string;
  discoveryHintTh: string;
  revealedDetailTh: string;
  requiresSkill: 'any' | 'sense' | 'int' | string;
}

export interface MysteryPatternDefinition3 {
  patternId: string;
  worldScope: WorldType | 'common';
  eraScope: 'any' | 'pre_first_gate' | 'post_first_gate';
  category:
    | 'HISTORICAL_ARCHIVE'
    | 'ECONOMY_FRAUD'
    | 'FAMILY_SECRET'
    | 'LOCAL_ANOMALY'
    | 'ORGANIZATION_CONSPIRACY'
    | 'LOST_TECHNIQUE'
    | 'BLESSING_ORIGIN'
    | 'GATE_PHENOMENON';
  titleTh: string;
  premiseTh: string;
  minAgeMonths: number;
  possibleTruths: Array<{
    truthKey: string;
    truthSummaryTh: string;
    resolutionRewardTag: string;
  }>;
  clues: MysteryClueDef3[];
}

export interface MysteryInstance3 {
  mysteryId: string;
  patternId: string;
  worldId: string;
  titleTh: string;
  premiseTh: string;
  category: MysteryPatternDefinition3['category'];
  underlyingTruthKey: string;
  underlyingTruthSummaryTh: string;
  truthDiscovered: boolean;
  discoveredClueIds: string[];
  lastOfferedMonth?: number;
  totalClueCount: number;
  status: 'ACTIVE' | 'SOLVED' | 'EXPIRED';
  startedWorldMonth: number;
  resolvedWorldMonth?: number;
  relatedActorIds: string[];
  originRecordId: string;
}

export interface NpcPersonalStoryTemplate3 {
  templateId: string;
  worldScope: WorldType | 'common';
  eraScope: 'any' | 'pre_first_gate' | 'post_first_gate';
  category:
    | 'CAREER_AMBITION'
    | 'FAMILY_RESPONSIBILITY'
    | 'CREATIVE_RESEARCH'
    | 'COMMUNITY_SERVICE'
    | 'MIGRATION_CHANGE'
    | 'POWER_DISCOVERY'
    | 'RECOVERY_RENEWAL'
    | 'RIVALRY_RECONCILIATION';
  titleTh: string;
  summaryTh: string;
  minNpcAgeMonths: number;
  maxNpcAgeMonths: number;
  allowedRoles: string[];
  requiredTraitTags: string[];
  beatsTh: [string, string, string, string, string] | string[];
  autonomousResolutionTh: string;
  assistedResolutionTh: string;
}

export interface NpcPersonalStoryRuntime3 {
  instanceId: string;
  templateId: string;
  npcId: string;
  npcName: string;
  titleTh: string;
  category: NpcPersonalStoryTemplate3['category'];
  currentBeatIndex: number;
  status: 'ACTIVE' | 'RESOLVED_AUTONOMOUS' | 'RESOLVED_ASSISTED' | 'ABANDONED' | 'EXPIRED';
  playerHelped: boolean;
  playerDeclined: boolean;
  startedWorldMonth: number;
  lastUpdatedMonth: number;
  lastBeatSummaryTh: string;
  originRecordId: string;
}

export interface DelayedConsequencePattern3 {
  patternId: string;
  worldScope: WorldType | 'common';
  eraScope: 'any' | 'pre_first_gate' | 'post_first_gate';
  horizon: ConsequenceTimeHorizon3;
  minDelayMonths: number;
  maxDelayMonths: number;
  domain: string;
  titleTh: string;
  outcomeSummaryTh: string;
  requiresAliveActor: boolean;
  expiryMonths: number;
  resolutionHandlerId: string;
}

export interface LifeLogNarrativePattern3 {
  patternId: string;
  worldScope: WorldType | 'common';
  eraScope: 'any' | 'pre_first_gate' | 'post_first_gate';
  focusTag: string;
  lifeStage: 'any' | 'childhood' | 'youth' | 'adult' | 'elder';
  tone: 'PROGRESS' | 'REFLECTIVE' | 'CALM' | 'STRESS' | 'SOCIAL';
  requiresRealDelta: boolean;
  templateWithDeltaTh: string;
  templateSteadyTh: string;
}

export interface NarrativeContextSnapshot3 {
  revision: number;
  worldMonth: number;
  worldType: WorldType;
  worldEra: 'isekai_standard' | 'pre_first_gate' | 'post_first_gate';
  ageMonths: number;
  lifeStage: string;
  locationId: string;
  worldTruthSummary: {
    firstGateOpened: boolean;
    activeCrisisCount: number;
    marketStress: number;
    worldStoryStage: number;
  };
  playerKnowledge: {
    knownNpcIds: string[];
    discoveredMysteryIds: string[];
    discoveredClueIds: string[];
    knownFactIds: string[];
  };
  npcKnowledgeByNpcId: Record<
    string,
    {
      knowsPlayer: boolean;
      sharedMemories: number;
      locationId: string;
      alive: boolean;
      available: boolean;
      communicationStyle: NpcCommunicationStyle3;
    }
  >;
  unknownSummary: {
    unsolvedMysteryCount: number;
    hiddenNpcCount: number;
  };
}

export interface NarrativeEngine3RuntimeState {
  lastProcessedMonth?: number;
  version: string;
  personalStoryStage: PersonalMainStoryStage3;
  personalStoryPaused: boolean;
  personalStoryGoalHistory: Array<{
    goalTitleTh: string;
    stage: PersonalMainStoryStage3;
    status: 'ACTIVE' | 'PAUSED' | 'ABANDONED' | 'PIVOTED' | 'COMPLETED';
    startedMonth: number;
    updatedMonth: number;
    reasonTh: string;
  }>;
  worldStoryPerspective: WorldStoryPerspective3;
  worldPerspectiveNotes: string[];
  mysteries: MysteryInstance3[];
  npcPersonalStories3: NpcPersonalStoryRuntime3[];
  presentedStoryletMonths: Record<string, number>;
  resolvedStoryletMonths: Record<string, number>;
  presentedFamilyMonths: Record<string, number>;
  presentedActorScenarioMonths: Record<string, number>;
  firstMeetingPairs: string[];
  oneTimeMilestonesTriggered: string[];
  wordingRngState: number;
  /** Most recent first. Optional for saves created before Phase 12.12. */
  recentDialogueOpenings?: string[];
  quarantinedContentIds: string[];
  recentTones: string[];
  directorStats: {
    totalSelections: number;
    noOptionalEventMonths: number;
    childhoodOptionalCount: number;
    lastSelectionPriority: Narrative3PriorityTier;
  };
}







