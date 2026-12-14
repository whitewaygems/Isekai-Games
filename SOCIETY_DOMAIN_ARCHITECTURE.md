# SOCIETY DOMAIN ARCHITECTURE — PHASE 11.3
**System:** ONE LIFE, TWO WORLDS — Living World Engine 2.0 (`v2.3.0`, Schema `11.3.0`)

---

## 1. Architectural Principles
1. **Single Kernel, Single Clock:** `LivingSocietyEngine2` runs as deterministic **Stage 11.5** inside `SimulationKernel2.executeDeterministicMonthlyPipeline`, strictly synchronized to the 1-month-per-tick world clock.
2. **Zero Duplicate Engines:** Reuses `EntityRegistry2`, `DomainEventBus`, `CausalHistoryEngine`, `MultiScaleWorldEngine2`, `NpcCognitionEngine2`, `CulturalNamingEngine`, and `NarrativeContentRegistry2`.
3. **Strict Read/Write Separation:** All UI views consume pure, zero-mutation read models (`buildWorldAndSocietyReadModel`, `buildSocialProfileReadModel`), and every player action mutates state strictly through validated `SimulationKernel2.dispatchCommand` transactions.
4. **Zero Runtime AI APIs:** 100% deterministic seeded simulation and Thai procedural templates.

---

## 2. State Ownership (`LivingSocietyRuntimeState`)
Stored under `GameState.engine2.livingSociety` (auto-hydrated during `createNewLifeState` and `migrateSaveWithVerification` for `11.2.0 -> 11.3.0` saves):
- `regionalProfilesById`: 12 canonical regional society profiles (active world's 4+ seeded settlements mapped cleanly to regional profiles).
- `communitiesById`: Active community instances per region with canonical `memberIds`.
- `institutionsById`: Operational/planned/under-construction/closed social institutions with seat capacity (`maxCapacity`, `currentEnrolledIds`) and `admissionRules`.
- `communityProjectsById`: Autonomous and player-supported infrastructure/institution projects.
- `scholarshipsById`: Organization-backed scholarships with finite `reservedBudget` and deduplicated `applicantIds`/`awardedRecipientIds`.
- `populationCohortsById` & `populationLedgerByRegionId`: Age-band cohorts (`CHILD_0_11`, `YOUTH_12_17`, `YOUNG_ADULT_18_34`, `ADULT_35_59`, `ELDER_60_PLUS`) and strict conservation ledgers.
- `migrationsById`: Actor and cohort relocation records (`IN_TRANSIT`, `COMPLETED`, `CANCELLED`).
- `housingByOwnerId`: Residence/tenure records (`FAMILY_HOME`, `RENTAL_HOUSING`, `OWNED_HOUSING`, `STUDENT_ACCOMMODATION`, etc.).
- `culturalIdentitiesByActorId`: Per-actor birth/family/local/naming cultures, languages, practices, beliefs, and individual personal value weights.
- `socialStatusByActorId`: 7-axis multidimensional social status (`economicStatus`, `legalStatus`, `professionalStatus`, `educationalStatus`, `politicalAuthority`, `socialPrestige`, `networkAccess`).
- `householdOriginByCharacterId`: Structured birth household origin records.
- `scopedReputationsByKey`: Context-scoped reputations (`COMMUNITY`, `ORGANIZATION`, `REGION`, `PROFESSION`) preventing instant global teleportation of fame.
- `publicOpinionsByRegionId`: Bounded `(supportPct + neutralPct + opposePct === 100)` opinion distributions.
- `culturalDiffusionByPracticeId`: Prevalence and adoption history across regions.
- `festivalHistoryKeys`: Deduplication keys (`fest_claim::<festivalId>::<actorId>::y<year>`).
- `socialInitiativesById` & `socialMobilityProgressByKey`: Civic proposals and multi-step mobility progress.
- `hunterTransitionState`: Multi-stage Hunter society transition (`PRE_FIRST_GATE -> INITIAL_SHOCK -> INSTITUTIONAL_EMERGENCY -> REGULATORY_FORMATION -> LONG_TERM_INTEGRATION`).
- `historicalCulturalRecords` & `archivedSocialHistory`: Bounded active history (max 160) with lossless archiving (max 320).

---

## 3. Entity Namespaces, Commands & Domain Events
- **9 Society Entity Namespaces:** `CULTURE`, `COMMUNITY`, `INSTITUTION`, `COMMUNITY_PROJECT`, `SCHOLARSHIP`, `POPULATION_COHORT`, `MIGRATION`, `HOUSING`, `SOCIAL_INITIATIVE`.
- **8 Society Commands (`SimulationKernel2.dispatchCommand`):**
  1. `SupportCommunityProject`
  2. `EnrollInInstitution`
  3. `ApplyForScholarship`
  4. `RelocateToRegion`
  5. `JoinCommunity`
  6. `ParticipateInFestival`
  7. `PursueSocialMobilityStep`
  8. `ProposeSocialInitiative`
- **8 Society Domain Events (`DomainEventBus`):**
  1. `CommunityProjectProgressed`
  2. `InstitutionLifecycleChanged`
  3. `ScholarshipAwarded`
  4. `ActorMigrationCompleted`
  5. `FestivalObserved`
  6. `CulturalPracticeDiffused`
  7. `SocialInitiativeResolved`
  8. `HunterSocietyStageAdvanced`

---

## 4. Multi-Scale Population Accounting & Conservation Law
`MultiScaleWorldEngine2` defers yearly population accounting to `LivingSocietyEngine2.tickPopulationCohortsYearly` whenever `e2.livingSociety` is initialized, ensuring a **Single Source of Truth**:
1. Named NPCs (`state.npcs` + `state.character`) are **never** stored inside `populationCohortsById`.
2. Every region tracks exact annual transitions in `PopulationConservationLedger2`:
   - `initialCohortPopulation + totalBirths - totalDeaths + totalMigratedIn - totalMigratedOut - totalPromotedToNamed + totalDemotedFromNamed === sum(regionCohorts)`.
3. Logistic carrying capacity (`carryingCap = initial * 1.9`) prevents both 500-year demographic collapse and runaway urban explosion.
4. Promoting a cohort member into a Named NPC (`promoteCohortMemberToNamedNpc`) decrements the exact cohort by `1`, increments `totalPromotedToNamed`, generates a culturally valid non-CJK name, initializes `memory: []` (zero fake retroactive history), and syncs `EntityRegistry2`.

---

## 5. Society Invariants (`validateSocietyInvariants`)
Validated automatically in `SimulationKernel2.validateState`:
- Zero negative cohort counts.
- Exact conservation ledger balance in every region.
- Zero actors concurrently in more than one `IN_TRANSIT` migration.
- Zero institutions exceeding `maxCapacity`.
- Zero scholarships with negative `reservedBudget` or `availablePlaces`.
- Zero pre-First-Gate Hunter-only institutions (`requiresPostFirstGate === true` when `!firstGateOpened`).
- Every belief definition strictly satisfies `grantsFreePower === false`.
- Every public opinion topic strictly sums to `100%` without forcing `100%` unanimity.

---

## 6. Developer Diagnostics (`SocietyDebuggerTools2`)
All 11 snapshot-isolated, strictly read-only inspection tools live in `src/engine2/society/SocietyReadModelsAndTools.ts`:
1. `inspectRegionalSociety`
2. `inspectCultureAndDiffusion`
3. `inspectCommunityNetwork`
4. `inspectInstitutionsAndCapacity`
5. `inspectScholarshipsAndFunding`
6. `inspectPopulationCohorts`
7. `inspectMigrationsAndHousing`
8. `viewScopedReputations`
9. `viewPublicOpinions`
10. `validateNamingProfiles`
11. `auditSocietyInvariants`
