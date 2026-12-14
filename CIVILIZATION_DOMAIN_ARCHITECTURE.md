# CIVILIZATION DOMAIN 2.0 ARCHITECTURE

## 1. Integration with Living World Engine 2.0
Phase 11.6 extends the existing `SimulationKernel2` (`src/engine2/core/SimulationKernel.ts`) rather than introducing any parallel scheduler or duplicate world state:
- **Single World Clock**: Runs as **Stage 11.95** inside `SimulationKernel2.executeDeterministicMonthlyPipeline`, directly after Stage 11.9 (`UltimatePowerEngine2`) and before Stage 12 (`NpcCognitionEngine2`).
- **Canonical State Anchors**: Reads regions from `state.world.regions` / `multiScaleWorld.locationsById`, settlement populations from `multiScaleWorld.aggregatePopulationBySettlement`, markets from `multiScaleWorld.marketsBySettlementId`, player funds from `state.character.stats.money`, and First Gate status from `state.world.firstGateOpened` / `firstGateWorldMonth`.
- **Save Schema**: Bumped to `ENGINE_2_SAVE_SCHEMA_VERSION = '11.6.0'`, preserving all 3 save slots and migrating `11.0.0..11.5.0` saves idempotently via `SimulationKernel2.migrateSaveWithVerification`.

## 2. Multi-Scale Level-of-Detail (LOD) Cadence
| Cadence | Trigger | Executed Systems |
| --- | --- | --- |
| **Monthly** | Every tick (`state.tick`) | Seasonal environment updates, 4-class resource regeneration / post-Gate core emergence, infrastructure condition decay & operator maintenance, active NPC/institutional research & megaproject progress, treaty expiry |
| **Quarterly** | `tick % 3 === 0` | Institutional operating revenue, bounded autonomous NPC/org research launch (max 2 concurrent), inter-regional knowledge diffusion, regional technology adoption, autonomous megaproject starts (max 2 concurrent), autonomous crisis recovery funding, derived 12D vector & Era evaluation |
| **Yearly** | `tick % 12 === 0` | Strict population conservation (`initial + births - deaths + netMigration`), institutional tier evolution (funding + staff gated), real-cause resource depletion crisis check |

## 3. Core Entities & Invariants
- **`RegionalDevelopmentProfile2`**: Independent regional Era, hysteresis sustain counters (`eraSustainCounterMonths`, `declineSustainCounterMonths`), derived 12D `developmentVector`, and conserved population counters.
- **`TechnologyKnowledgeRecord2` & `TechnologyAdoptionRecord2`**: Separates *knowing* a technology from *producing & deploying* it. Enforces `eligibleCapacity >= 1`, `activeUsage <= operationalCapacity <= installedCapacity`, `masteryGrantedDirectly === 0`, and immutable `itemVersionSnapshotsById`.
- **`InfrastructureAsset2` & `CivilizationProject2`**: Enforces `operationalCapacity === 0` prior to `OPERATIONAL`, budget/material commitment, and institutional lead handoff on actor death.
- **`ResourceReserve2`**: 4 resource classes (`RENEWABLE`, `NON_RENEWABLE`, `RECOVERABLE`, `GENERATED_BY_WORLD_RULE`) with `remainingQuantity >= 0` and single-credited market extraction.
- **`HistoricalInstitution2`, `PoliticalTransitionRecord2`, `CivilizationCooperationAgreement2`**: Closed institutions strictly halt service (`serviceActive === false`); treaties enforce `grantsFreeTechnology === false` and survive political transitions via `preservedTreatyIds`.
- **`HistoricalRecord2` & `HistoricalFigureLegacyRecord2`**: Bounded chronicle (`<= 240` retained entries prioritizing era, crisis, recovery, and political landmarks) with verified participant-only attribution.

## 4. Read Models & UI Boundary
- `buildCivilizationExplorerReadModel(state)` (`src/engine2/civilization/CivilizationReadModelsAndTools.ts`) is strictly read-only (zero state mutation, zero RNG consumption) and protects foreign/secret active research via `hiddenResearchCount`.
- `WorldAndCivilizationPanel.tsx` renders all 9 Section 39 categories and dispatches all player actions exclusively through `SimulationKernel2.dispatchCommand`.
