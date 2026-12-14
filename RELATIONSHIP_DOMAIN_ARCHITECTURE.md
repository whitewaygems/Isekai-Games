# RELATIONSHIP DOMAIN ARCHITECTURE — LIVING WORLD ENGINE 2.0 (`Relationship Engine 3.0`)

## 1. Architectural Integration (Single Kernel, Single Clock, Zero Duplication)
Phase 11.8 upgrades the existing **Living World Engine 2.0** in-place (`ENGINE_2_SAVE_SCHEMA_VERSION = '11.8.0'`, `PHASE_11_8_RELATIONSHIP_VERSION = '3.0.0'`):
- **State Root**: `state.engine2.relationship3` (`RelationshipRuntimeState3`).
- **Kernel Authority**: All 19 `Rel*3` commands route strictly through `SimulationKernel2.dispatchCommand`, keeping state mutations atomic, deterministic, and event-sourced via `DomainEventBus`.
- **Single Monthly Pipeline**: `RelationshipEngine3.processMonthlyRelationshipTick3(state, e2)` runs at **Stage 11.99** inside `SimulationKernel2.processMonthlyTick`, strictly gated by `rel.lastProcessedWorldMonth < wm` and `TimeEngine.canAdvanceMonth(state)`.
- **Succession Hook**: `SelectSuccessor` invokes `RelationshipEngine3.transferRelationshipDynastyOnSuccession3(state, e2, ancestorId, heirId)` to preserve the Family Graph while keeping personal relationships and private memories strictly individual.

## 2. Core Data Graph Topology
| Store | Keying Strategy | Purpose |
| :--- | :--- | :--- |
| `edgesByKey` | `${subjectId}::${targetId}` | Directed asymmetric multidimensional edges (8 dimensions + roles + stage + loyalty). |
| `mutualByPairKey` | `${min(a,b)}::${max(a,b)}` | Shared mutual romantic lifecycle status + active agreement/marriage references. |
| `agreementsById` | `agr3_*` | Explicit Mutual Agreements (`exclusivity`, cohabitation, shared finances, boundaries). |
| `proposalsById` | `prop3_*` | Auditable relationship proposals with `responseStatus` and rejection cooldowns. |
| `boundariesByCharacterId` | `characterId` | Individual romance/marriage/parenthood readiness, species adulthood, permanent boundaries. |
| `emotionsByCharacterId` | `characterId` | Temporary 10-channel emotional state that reacts to events and decays naturally. |
| `memoriesById` & `archivedMemoriesById` | `mem3_*` / `arch_mem3_*` | Causal personal memories (`sourceEventId`) with LOD century-safe archiving. |
| `familyBondsById` & `birthAdoptionRecordsById` | `fb3_*` / `birth3_*` / `adopt3_*` | Acyclic Family Graph validated by 3-color DFS (`validateFamilyGraph3`). |
| `marriagesById` | `mar3_*` | Legal marriages with surname/property/household policies and zero wealth duplication. |
| `commitmentsById` | `cmt3_*` | Single-resolution promises/obligations (`FULFILLED`, `BROKEN`, etc.). |
| `conflictsById` & `reconciliationsById` | `cnf3_*` / `rec3_*` | Origin-linked conflicts with divergent interpretations and non-destructive history. |
| `mentorshipsById`, `partnershipsById`, `rivalriesById`, `socialCirclesById` | `mnt3_*`, `pp3_*`, `riv3_*`, `circ3_*` | Structured mentorship, business partnerships, contextual rivalries, and sparse social circles. |

## 3. Command & Event Surface
- **19 Kernel Commands**: `RelSocialInteract3`, `RelRecordSharedExperience3`, `RelSubmitProposal3`, `RelRespondProposal3`, `RelSetBoundary3`, `RelRegisterMarriage3`, `RelSeparateOrDivorce3`, `RelFormFamilyChild3`, `RelSetParentingStyle3`, `RelCreateCommitment3`, `RelResolveCommitment3`, `RelRecordConflict3`, `RelAttemptReconciliation3`, `RelEstablishMentorship3`, `RelAdvanceMentorshipSession3`, `RelFormPartnership3`, `RelRegisterRivalry3`, `RelCreateOrJoinCircle3`, `RelUpdateSocialFocus3`.
- **16 Domain Events**: Published via `DomainEventBus.publish(e2.eventBus, ...)` covering social interactions, experiences, proposals, agreements, marriages, separations, family bonds, commitments, conflicts, reconciliations, mentorships, partnerships, rivalries, circles, rumors, and succession transfers.

## 4. Strictly Read-Only Presentation & Redaction Boundary
`RelationshipReadModelsAndTools3.buildRelationshipHubReadModel3(state, e2)` produces UI projections without mutating state, RNG, or memories. Hidden internal properties (`romanticInterest`, `emotionsByCharacterId`, private NPC memories, hidden personal goals) are strictly excluded from the production read model (`TEST 22`), while developer inspection (`buildDiagnosticsReport3`, `inspectDirectionalPairDev`) remains cleanly isolated.

## 5. Performance & Multi-Century Boundedness
- **O(1) Autonomous NPC Budget**: At most 2 autonomous NPC-to-NPC social pairs execute per monthly tick.
- **LOD Memory Retention**: Player-involved milestones persist as `SIGNIFICANT`; background NPC-to-NPC routine interactions archive into `ArchivedMemorySummary3` (capped at 100 summaries, active memories <= 200, dormant non-family background edges pruned above 220).
- **Measured 1,000-Year Envelope**: `0.3831 ms/month` average tick time and `393,148 bytes` max serialized payload at Year 1,000 (`0` invariant errors across 40,000 simulated world-years).
