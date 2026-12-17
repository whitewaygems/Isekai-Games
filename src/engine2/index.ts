export * from './types';
export { MultiStreamRng } from './core/MultiStreamRng';
export { DomainEventBus, type DomainEventSubscriber } from './core/DomainEventBus';
export { EntityRegistry2 } from './core/EntityRegistry';
export { SimulationBudgetManager, DEFAULT_SIMULATION_BUDGET } from './core/SimulationBudgetManager';
export { SimulationKernel2, type KernelHostAdapter } from './core/SimulationKernel';
export { UniversalActionSystem, BUILTIN_UNIVERSAL_ACTIONS } from './actions/UniversalActionSystem';
export { NpcCognitionEngine2 } from './cognition/NpcCognitionEngine2';
export { NpcSocialAndInitiativeEngine } from './cognition/NpcSocialAndInitiativeEngine';
export {
  ensureNpcPersonalityAndEmotion,
  getEffectiveTraits14,
  applyPersonalityDevelopment,
  appraiseEventEmotion,
  decayEmotionsMonthly,
  computeNeeds12,
  deriveLifestyle,
  describeObservablePersonalityTh,
  describeObservableMoodTh,
  describeLifestyleTh
} from './cognition/NpcPersonalityAndEmotion';
export {
  NPC_INTEREST_CATALOG,
  PERSONALITY_ARCHETYPES_24,
  NPC_ACTION_DEFINITIONS_120,
  LIFE_ASPIRATIONS_72,
  PLANNING_STRATEGIES_60,
  SOCIAL_INITIATIVE_ARCHETYPES_40,
  PERSONAL_STORY_ARCHETYPES_48,
  validateNpcBehaviorContentPack
} from './packs/NpcBehaviorContentPack';
export {
  MultiScaleWorldEngine2,
  DEFAULT_RESOURCES_2,
  DEFAULT_TECHNOLOGIES_2
} from './world/MultiScaleWorldEngine2';
export { CausalHistoryEngine } from './narrative/CausalHistoryEngine';
export { GameDirector2, BUILTIN_STORYLETS_2 } from './narrative/GameDirector2';
export {
  WorldAndContentPackRegistry,
  ISEKAI_WORLD_PACK,
  HUNTER_WORLD_PACK
} from './packs/WorldAndContentPacks';
export {
  PERSONAL_MAIN_STORY_THEMES_16,
  ACTION_BLUEPRINTS_80,
  CAUSAL_FOLLOWUP_RULES_100,
  STORY_INTERSECTION_PATTERNS_30,
  NPC_PERSONAL_STORY_EXPANSION_12,
  STORY_ARC_TEMPLATES_36,
  STORYLET_ARCHETYPES_180,
  ALL_NPC_PERSONAL_STORY_TEMPLATES_60,
  NarrativeContentRegistry2,
  compileAndValidateNarrativeContent
} from './packs/InfiniteNarrativeContentPack';
export {
  ensureInfiniteNarrativeState,
  recordNarrativeFact,
  recordRumorWithoutWorldMutation,
  buildDeepNarrativeContext,
  createPersistentOpportunity,
  respondToOpportunity,
  tickOpportunitiesMonthly,
  generateDynamicQuest,
  completeDynamicQuest,
  tickDynamicQuestsMonthly,
  evaluatePersonalMainStory,
  startStoryArcFromTemplate,
  transitionStoryArcState,
  tickStoryArcsMonthly,
  scheduleDelayedConsequence,
  processDueDelayedConsequences,
  registerCallbackCandidate,
  findEligibleNarrativeCallback,
  checkStoryResourceAllocation,
  evaluateStoryIntersections,
  computePlayerWorldStoryRole,
  ensureWorldAftermathForResolvedMainStory,
  tickWorldAftermathsMonthly,
  handleGenerationalNarrativeTransfer,
  appendNarrativeDiagnostic,
  recordSemanticPresentation
} from './narrative/InfiniteNarrativeSystems';
export {
  realizeKnowledgeAwareNarrative,
  syncLifeChapters2,
  getLifeChapters2ReadOnly,
  buildDynamicStoryJournalReadModel,
  evaluateStoryletHardEligibility,
  evaluateBlueprintEligibility,
  StoryAuthoringTools2
} from './narrative/NarrativeRealizationAndTools';
export {
  LANGUAGE_PROFILES_2,
  SOCIAL_NORMS_2,
  BELIEF_DEFINITIONS_2,
  CULTURE_PROFILES_16,
  CULTURAL_PRACTICES_40,
  SOCIAL_INSTITUTION_TYPES_20,
  COMMUNITY_ARCHETYPES_24,
  FESTIVAL_DEFINITIONS_24,
  COMMUNITY_PROJECT_TEMPLATES_30,
  SOCIAL_MOBILITY_PATHWAYS_36,
  REGIONAL_SOCIETY_PROFILES_12,
  SocietyContentRegistry2,
  type CustomCulturePackPayload2,
  type SocietyContentValidationReport2
} from './packs/SocietyContentPack';
export {
  SOCIAL_STORY_ARCS_24,
  SOCIAL_STORYLET_ARCHETYPES_180,
  ensurePhase113SocietyNarrativePackRegistered
} from './packs/SocietyNarrativePack';
export { LivingSocietyEngine2 } from './society/LivingSocietyEngine2';
export {
  buildWorldAndSocietyReadModel,
  buildSocialProfileReadModel,
  getLivingSocietyStateReadOnly,
  SocietyDebuggerTools2
} from './society/SocietyReadModelsAndTools';
export {
  OCCUPATION_FAMILY_METADATA_33,
  LOOP_STAGE_LABELS_TH,
  CAREER_DEFINITIONS_100,
  QUALIFICATION_DEFINITIONS_80,
  SPECIALIZATION_NODES_180,
  PROFESSIONAL_PROJECT_TEMPLATES_90,
  PROFESSIONAL_ACTION_BLUEPRINTS_120,
  CROSS_PROFESSION_INNOVATION_PATHS_60,
  POSITION_DEFINITIONS_BY_CAREER_ID,
  CareerContentRegistry2
} from './packs/CareerContentPack';
export {
  CAREER_STORY_ARCS_36,
  CAREER_STORYLET_ARCHETYPES_240,
  ensurePhase114CareerNarrativePackRegistered
} from './packs/CareerNarrativePack';
export { AdvancedCareerEngine2 } from './career/AdvancedCareerEngine2';
export {
  buildProfessionalOpportunityBoardReadModel,
  buildCareerProfileReadModel,
  CareerDeveloperTools2
} from './career/CareerReadModelsAndTools';
export {
  TYPED_EFFECT_HANDLERS_17,
  SKILL_COMPONENTS_100
} from './packs/PowerSkillComponentsPack';
export {
  ISEKAI_BLESSING_FAMILIES_20,
  HUNTER_POWER_FAMILIES_20,
  COMMON_DISCIPLINE_FAMILIES_6,
  ALL_POWER_FAMILY_SPECS,
  POWER_FAMILY_SPEC_BY_ID
} from './packs/PowerFamiliesPack';
export {
  DIVINE_BLESSINGS_80,
  HUNTER_POWERS_120,
  ALL_POWER_DEFINITIONS_200,
  POWER_SKILLS_360,
  EVOLUTION_NODES_160,
  FUSION_PATTERNS_60,
  POWER_RESEARCH_TEMPLATES_60,
  PowerContentRegistry2,
  validatePowerContent
} from './packs/PowerContentPack';
export {
  POWER_STORY_ARCS_30,
  POWER_STORYLET_ARCHETYPES_180,
  ensurePhase115PowerNarrativePackRegistered
} from './packs/PowerNarrativePack';
export { UltimatePowerEngine2 } from './power/UltimatePowerEngine2';
export {
  buildPowerExplorerReadModel,
  PowerDeveloperTools2
} from './power/PowerReadModelsAndTools';
export {
  ERA_DEFINITIONS_12,
  ERA_BY_ID,
  INFRASTRUCTURE_DEFINITIONS_60,
  MEGAPROJECT_TEMPLATES_40,
  INSTITUTIONAL_EVOLUTION_PATHS_40,
  TECH_ADOPTION_PATTERNS_60,
  ENVIRONMENTAL_RESOURCE_PROFILES_30
} from './packs/CivilizationCorePack';
export {
  TECHNOLOGY_DEFINITIONS_160,
  CIV_RESEARCH_TEMPLATES_80,
  CivilizationContentRegistry2,
  validateCivilizationContent
} from './packs/CivilizationTechnologyPack';
export {
  CIV_STORY_ARCS_30,
  CIV_STORYLET_ARCHETYPES_200,
  ensurePhase116CivilizationNarrativePackRegistered
} from './packs/CivilizationNarrativePack';
export { CivilizationEvolutionEngine2 } from './civilization/CivilizationEvolutionEngine2';
export {
  buildCivilizationExplorerReadModel,
  CivilizationDeveloperTools2
} from './civilization/CivilizationReadModelsAndTools';
export {
  COMMODITY_DEFINITIONS_240,
  INDUSTRY_DEFINITIONS_60,
  PRODUCTION_RECIPES_120,
  BUSINESS_ARCHETYPES_80,
} from './packs/EconomyCommoditiesAndIndustryPack';
export {
  TRADE_LOGISTICS_PATTERNS_60,
  FINANCIAL_INSTRUMENT_DEFS_40,
  ECONOMIC_PROJECT_TEMPLATES_60,
  IP_PATTERNS_40,
  GlobalEconomyContentRegistry2,
  validateGlobalEconomyContent,
} from './packs/EconomyFinanceAndTradePack';
export {
  ECONOMY_STORY_ARCS_36,
  ECONOMY_STORYLET_ARCHETYPES_240,
  ensurePhase117EconomyNarrativePackRegistered,
} from './packs/EconomyNarrativePack';
export {
  ensureGlobalEconomyState,
  commitBalancedLedgerTransaction,
  convertCurrencySafely,
  ensureInventoryRecord,
  validateStockFlowRecord,
  recordStockMovement,
  recomputeMarketPrices,
  placeMarketOrder,
  cancelMarketOrder,
  matchMarketOrders,
  executeProductionOrder,
  dispatchEconomyShipment,
  resolveShipmentArrival,
  foundBusiness,
  updateBusinessStrategy,
  assignBusinessDelegation,
  issueOrTradeShares,
  formCorporateSubsidiary,
  declareBusinessDividend,
  proposeMergerOrAcquisition,
  registerIntellectualProperty,
  signIpLicenseAgreement,
  paySaleVerifiedRoyalty,
  bankDepositOrWithdraw,
  applyForLoan,
  repayLoan,
  executeStockMarketAction,
  purchaseInsurancePolicy,
  fileInsuranceClaim,
  enactTaxOrPublicBudget,
  createFinancialGoal,
  settleEstateAndSuccession,
  processMonthlyGlobalEconomyTick,
  validateGlobalEconomyInvariants,
  computeBalanceSheetReadOnly,
} from './economy/GlobalEconomyEngine2';
export {
  buildPersonalIncomeStatementReadOnly,
  buildPersonalCashFlowReadOnly,
  estimateBusinessValuationReadOnly,
  buildConsolidatedGroupStatementsReadOnly,
  buildGlobalEconomyDashboardReadModel,
  GlobalEconomyDeveloperTools2,
} from './economy/GlobalEconomyReadModelsAndTools';
export {
  SOCIAL_INTERACTION_ARCHETYPES_48,
  CONTEXTUAL_DIALOGUE_FAMILIES_60,
  SHARED_EXPERIENCE_ARCHETYPES_40,
  SOCIAL_COMMITMENT_TEMPLATES_30,
  SOCIAL_CIRCLE_ARCHETYPES_24,
  FAMILY_INTERACTION_ARCHETYPES_40,
  CONFLICT_RECONCILIATION_PATTERNS_30,
  RelationshipContentRegistry3,
  validateRelationshipContent3,
} from './packs/RelationshipSocialContentPack';
export {
  RELATIONSHIP_STORY_ARCS_36,
  RELATIONSHIP_STORYLET_ARCHETYPES_240,
  ensurePhase118RelationshipNarrativePackRegistered,
} from './packs/RelationshipNarrativePack';
export {
  RelationshipEngine3,
  makeCanonicalPairKey,
  makeDirectedEdgeKey,
  getWorldMonth,
  getPlayerCharacterId,
} from './relationship/RelationshipEngine3';
export {
  RelationshipReadModelsAndTools3,
} from './relationship/RelationshipReadModelsAndTools';
export {
  FAMILY_TRADITION_DEFINITIONS_3,
  DYNASTY_MILESTONE_ARCHETYPES_3,
  INHERITANCE_ESTATE_PATTERNS_3,
  FAMILY_GOVERNANCE_PATTERNS_3,
  ANCESTRAL_KNOWLEDGE_PATTERNS_3,
  HEIRLOOM_ARCHETYPES_3,
  MULTI_GEN_PROJECT_TEMPLATES_3,
  DynastyContentRegistry3,
  validateDynastyContent3,
} from './packs/DynastyContentPack';
export {
  DYNASTY_STORY_ARCS_36,
  DYNASTY_STORYLET_ARCHETYPES_240,
  ensurePhase119DynastyNarrativePackRegistered,
} from './packs/DynastyNarrativePack';
export { DynastyEngine3 } from './dynasty/DynastyEngine3';
export {
  buildSuccessorPreviews3,
  queryVirtualizedFamilyTree3,
  buildDynastyHubReadModel3,
  buildDynastyDiagnosticsReport3,
} from './dynasty/DynastyReadModelsAndTools';
export { PHASE12_COMMON_STORYLETS_200 } from './packs/Phase12CommonStoryletsPack';
export { PHASE12_ISEKAI_STORYLETS_200 } from './packs/Phase12IsekaiStoryletsPack';
export { PHASE12_HUNTER_STORYLETS_200 } from './packs/Phase12HunterStoryletsPack';
export {
  PHASE12_COMMON_ARCS_20,
  PHASE12_ISEKAI_ARCS_20,
  PHASE12_HUNTER_ARCS_20,
  PHASE12_STORY_ARCS_60,
} from './packs/Phase12StoryArcsPack';
export {
  PHASE12_DIALOGUE_FAMILIES_120,
  PHASE12_NPC_PERSONAL_STORIES_100,
} from './packs/Phase12DialogueAndNpcPack';
export {
  PHASE12_MYSTERY_PATTERNS_80,
  PHASE12_CONSEQUENCE_PATTERNS_100,
  PHASE12_LIFELOG_PATTERNS_100,
} from './packs/Phase12MysteryConsequenceLogPack';
export {
  NarrativeEngine3,
  PHASE12_PACK_ID,
  PHASE12_ALL_STORYLETS_600,
  sanitizeThaiNarrativeText,
  inferNpcCommunicationStyle3,
  mapNpcRoleToThai,
  mapEventCategoryToThai,
  mapPersonalStageToThai,
  mapWorldPerspectiveToThai,
  nextWordingRandom,
  pickWithWordingRng,
} from './narrative/NarrativeEngine3';





