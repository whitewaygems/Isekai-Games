# CAREER DOMAIN ARCHITECTURE — PHASE 11.4
**Engine:** Living World Engine 2.0 (`src/engine2/`)  
**Schema Version:** `11.4.0` | **Career Runtime Version:** `2.4.0`

---

## 1. Architectural Principles
1. **Single Authoritative Engine & Clock:** `AdvancedCareerEngine2` runs inside `SimulationKernel2.executeDeterministicMonthlyPipeline` and `SimulationKernel2.dispatchCommand`. There is no separate career timer, no duplicate simulation kernel, and no duplicate modal scheduler.
2. **Strict Separation of Immutable Definitions vs. Runtime Instances:**
   - **Immutable Content (`CareerContentPack.ts` & `CareerNarrativePack.ts`):** `OCCUPATION_FAMILY_METADATA_33`, `CAREER_DEFINITIONS_100`, `POSITION_DEFINITIONS_BY_CAREER_ID`, `SPECIALIZATION_NODES_180`, `QUALIFICATION_DEFINITIONS_80`, `PROFESSIONAL_ACTION_BLUEPRINTS_120`, `PROFESSIONAL_PROJECT_TEMPLATES_90`, `CROSS_PROFESSION_INNOVATION_PATHS_60`, `CAREER_STORY_ARCS_36`, `CAREER_STORYLET_ARCHETYPES_240`.
   - **Mutable Runtime State (`engine2.careerSimulation: AdvancedCareerRuntimeState2`):** `profilesByActorId`, `contractsById`, `jobVacanciesById`, `qualificationRecordsById`, `activeProjectsById`, `portfolioRecordsById`, `practicesById`, `innovationRecordsById`, `knowledgeTransfersById`, `legacyRecordsById`, `workplaceRelationshipsByKey`.
3. **Stable Entity IDs:** All runtime career records register stable IDs via `EntityRegistry2.allocateStableId` across 6 namespaces:
   - `employmentContract`
   - `jobVacancy`
   - `qualificationRecord`
   - `professionalProject`
   - `portfolioRecord`
   - `innovationRecord`
4. **Read-Only UI Boundary:** React components (`CareerAndOpportunityPanel.tsx`, `CharacterStatsModal.tsx`) read exclusively from `buildProfessionalOpportunityBoardReadModel(state)` and `buildCareerProfileReadModel(state)`, which never mutate `GameState` or advance RNG (`TEST 35`). All mutations route through `SimulationKernel2.dispatchCommand`.

---

## 2. Command & Domain Event Contracts

### 12 Career Commands (`EngineCommandType2`)
| Command | Handler in `AdvancedCareerEngine2` | Primary State Effect |
| :--- | :--- | :--- |
| `ApplyForJobVacancy` | `applyForJobVacancy` | Validates age/era/awakening/qualifications/budget, creates `EmploymentContractRecord2`, increments vacancy `filledCount` |
| `TakeQualificationExam` | `takeQualificationExam` | Checks prereqs/mastery, deducts `examFee`, issues `QualificationRecord2` with issuing authority & expiry |
| `UnlockSpecialization` | `unlockSpecialization` | Validates parent node, mastery, experience, and cost; unlocks node in acyclic specialization graph |
| `StartProfessionalProject` | `startProfessionalProject` | Deducts starting budget, allocates `ProfessionalProjectInstance2` with contributor share map |
| `AdvanceProfessionalProject` | `advanceProfessionalProject` | Advances progress strictly via contributor action; on 100%, produces research outcome / crafted `EquipmentItem` / student skill transfer + `PortfolioRecord2` |
| `ProposeCrossProfessionInnovation` | `proposeCrossProfessionInnovation` | Verifies dual-family mastery & prototype cost; creates `CrossProfessionInnovationRecord2` + `PortfolioRecord2` + unlocked blueprint/knowledge |
| `TransferProfessionalKnowledge` | `transferProfessionalKnowledge` | Supports `CREATE_MANUAL`, `MENTOR_STUDENT`, `STUDY_MANUAL` with `maxTransferableMastery <= 65` over multi-month study |
| `ManageIndependentPractice` | `manageIndependentPractice` | `FOUND_PRACTICE`, `INVEST_CAPITAL`, `DRAW_OWNER_DIVIDEND`, `UPGRADE_SERVICE`, `CLOSE_PRACTICE` with strict business/personal cash isolation |
| `AssignSecondaryCareerRole` | `assignSecondaryCareerRole` | Adds/updates/removes side roles while enforcing `totalActivityAllocation <= 100%` |
| `TransitionCareerPath` | `transitionCareerPath` | Preserves career history, skills, and portfolios; transfers bounded compatible mastery (`10..25`) without resetting allocation |
| `RetireFromCareer` | `retireFromCareer` | Computes tenure-backed monthly pension & optional post-retirement advisory stipend |
| `RequestCareerPromotion` | `evaluateAndApplyPromotion` | Evaluates mastery, tenure, qualifications, and verified portfolio count before upgrading position tier, authority scope, and contract salary |

### 12 Career Domain Events (`DomainEventType2`)
- `JobVacancyOpened`, `EmploymentContractSigned`, `EmploymentContractTerminated`, `QualificationIssued`, `SpecializationUnlocked`, `ProfessionalProjectProgressed`, `ProfessionalProjectCompleted`, `PortfolioRecordCreated`, `CrossProfessionInnovationCreated`, `KnowledgeTransferred`, `CareerTransitioned`, `CareerRetired`

---

## 3. Cross-Domain Integration Map
- **Economy & Ledger:** Contract salaries pay exactly once per `worldMonth` (`lastPaidWorldMonth` guard), draw from employer organization treasury when present, record `unpaidArrears` on treasury depletion, and isolate independent practice `cashBalance` from personal `stats.money`.
- **Living Society (Phase 11.3):** Regional labor demand reads `regionalProfilesById` and `culturalIdentitiesByActorId`; professional reputation publishes to `scopedReputationsByKey` under `PROFESSION_DOMAIN` without inflating unrelated domains (`TEST 23`); Hunter era gating checks `hunterTransitionState` and `world.firstGateOpened`.
- **Infinite Narrative Framework (Phase 11.2):** `CareerNarrativePack` registers 36 multi-stage Career Story Arcs and 240 Career Storylet Archetypes into `NarrativeContentRegistry2`, respecting Game Director pacing, semantic cooldowns, and Hotfix 10.5.1 / 11.3.1 pause locks.
- **Generational Succession (`SelectSuccessor`):** Calls `AdvancedCareerEngine2.handleGenerationalCareerTransfer`, terminating ancestor employment contracts, preserving heirloom manuals and practice ownership, and ensuring heirs start with `0` free inherited mastery and zero inherited Hunter Rank.
