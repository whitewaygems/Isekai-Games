# DYNASTY DOMAIN ARCHITECTURE (DYNASTY ENGINE 3.0)
**Project**: ONE LIFE, TWO WORLDS (`ชีวิตเดียว สองโลก`)  
**Schema Version**: `11.9.0` | **Dynasty Engine Version**: `3.0.0`

---

## 1. Architectural Principles
Dynasty Engine 3.0 operates as a first-class domain inside **Living World Engine 2.0**:
1. **Single Simulation Kernel**: Monthly dynasty maintenance runs strictly at **Stage 11.995** inside `SimulationKernel2` — zero duplicate schedulers or timers.
2. **Single World Clock**: All timestamps use canonical `worldMonth` (`state.worldMonth ?? state.tick`). Succession executes at **zero world-month delta**.
3. **Single Canonical Family Graph**: `e2.relationship3.familyBondsById` is the sole source of truth for parent-child, adoptive, guardian, marital, and sibling links.
4. **Single Global Economy**: Estate liabilities, family business continuity, collective assets, and personal cash settle against `GlobalEconomyEngine2` (`e2.globalEconomy`) with double-entry conservation.
5. **Single Blocking Modal & Pause Lock**: Death, Successor Selection, and Milestone Popups share `Phase104ReleaseCandidateEngine` and Hotfix 11.3.1's `MILESTONE_ACKNOWLEDGEMENT` lock.
6. **Command-Query Separation**: All mutations execute through 20 deterministic `Dyn*3` commands routed through `SimulationKernel2.dispatchCommand`; all UI screens read pure projections from `DynastyReadModelsAndTools.ts`.

---

## 2. Core Modules
| Module | Responsibility |
| :--- | :--- |
| `src/engine2/types.ts` | Canonical `DynastyRuntimeState3`, 20 `Dyn*3` command types, 19 domain events, `DynastyHubReadModel3`, `DynastyDiagnosticsReport3`, `Phase12ExtensionContract3`. |
| `src/engine2/dynasty/DynastyEngine3.ts` | Authoritative state machine: dynasty bootstrap, lineage/generation math, death resolution, estate accounting & settlement, atomic character transfer, collective assets, business continuity, heirlooms, ancestral knowledge, traditions, bounded potential, reputation, governance, multi-gen projects, historical archive compaction, butterfly links, and invariant validation. |
| `src/engine2/dynasty/DynastyReadModelsAndTools.ts` | Side-effect-free projections: `buildSuccessorPreviews3`, `queryVirtualizedFamilyTree3`, `buildDynastyHubReadModel3`, `buildDynastyDiagnosticsReport3`. |
| `src/engine2/packs/DynastyContentPack.ts` | Static deterministic definitions: 40 traditions, 30 milestones, 40 inheritance patterns, 30 governance patterns, 40 knowledge patterns, 40 heirloom archetypes, 60 multi-gen project templates, and `validateDynastyContent3`. |
| `src/engine2/packs/DynastyNarrativePack.ts` | 36 long-term dynasty story arcs (`DYNASTY_STORY_ARCS_36`) and 240 dynasty storylet archetypes (`DYNASTY_STORYLET_ARCHETYPES_240`). |
| `src/components/DynastyHubPanel.tsx` | Mobile-portrait (320–430px) and desktop-responsive UI covering all 11 dynasty hub views. |
| `src/components/SuccessorSelectionModal.tsx` | Canonical successor selection modal displaying `SuccessorPreview3` cards with explicit minor/adult indicators. |

---

## 3. Command Surface (20 Canonical Commands)
- **Lineage & Identity**: `DynFoundOrRenameHouse3`, `DynCreateBranch3`, `DynUpdateBranchStatus3`
- **Death & Succession**: `DynResolveDeath3`, `DynTransferPlayerControl3`
- **Estate & Assets**: `DynUpdateWill3`, `DynSettleEstate3`, `DynManageCollectiveAsset3`, `DynRegisterFamilyBusiness3`
- **Heirlooms & Knowledge**: `DynConsecrateHeirloom3`, `DynTransferHeirloom3`, `DynMarkHeirloomLostOrDamaged3`, `DynRecordAncestralKnowledge3`, `DynStudyAncestralKnowledge3`
- **Culture & Governance**: `DynCultivateTradition3`, `DynUpdateGovernance3`, `DynCouncilDecision3`
- **Long-Term Legacy**: `DynStartMultiGenProject3`, `DynAdvanceMultiGenProject3`, `DynRecordButterflyLink3`

---

## 4. Phase 12 Extension Readiness
`DynastyEngine3.buildPhase12ExtensionContract3` publishes `Phase12ExtensionContract3`:
- `contractVersion`: `'12.0.0-prep'`
- `crossWorldGameplayEnabled`: `false` (strictly enforced)
- Exposes stable `worldId`, `activeDynastyId`, `activePlayerCharacterId`, `activeSessionId`, `schemaVersion: '11.9.0'`, and immutable archive/world anchors for future Phase 12 development without coupling cross-world gameplay into Engine 2.0.
