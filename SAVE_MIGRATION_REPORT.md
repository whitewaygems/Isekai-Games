# Save Migration 2.0 Report (`ONE LIFE, TWO WORLDS`)

## 1. Migration Objectives & Safety Guarantees

Phase 11 upgrades `GameState` to include the `engine2: Engine2RuntimeState` subtree (`engineVersion: '2.0.0'`, `schemaVersion: '11.0.0'`) while maintaining **100% lossless compatibility** with all pre-Phase-11 saves (Phases 1–10.5.1).

### Preserved Invariants (Verified Before & After Migration)
1. **Character Identity (`character.characterId`, `activeCharacterId`)**: Never overwritten or regenerated.
2. **NPC Cultural Names & Family Surnames (`npcs[i].id`, `npcs[i].name`)**: Every existing NPC keeps its exact ID and cultural name; zero re-rolling.
3. **World Clock (`tick`, `worldMonth`, `world.worldMonth`)**: Preserved to the exact month.
4. **Character Age (`character.ageMonths`) & Money (`character.stats.money`)**: Preserved verbatim.
5. **World & Power Milestones (`world.firstGateOpened`, `character.awakened`, `character.blessingMilestoneState`)**: Preserved without duplicating First Gate or Age-12 ceremonies.
6. **Pending Choice Events (`pendingEvent`)**: Valid pending choices survive save/load intact (`T41` verified).
7. **3-Slot Isolation & Stale-Token Fencing (`Phase88SaveAndSettingsEngine`)**: Deleted slots never resurrect (`T42`), stale async callbacks with old `commitToken` are rejected (`T43`), and all 3 save slots remain isolated (`T44`).

---

## 2. Transactional Migration Protocol (`SimulationKernel2.migrateSaveWithVerification`)

Located in `src/engine2/core/SimulationKernel.ts`:

1. **Pre-Migration Backup**: Captures `backupSnapshot = structuredClone(sourceState)` before touching any field.
2. **Snapshot Invariant Capture**: Records pre-migration `characterId`, `worldMonth`, `ageMonths`, `money`, `firstGateOpened`, ordered `npcs.map(n => id:name)`, and `pendingEvent.eventId`.
3. **Engine 2.0 Initialization (`ensureEngine2State`)**:
   - Seeds 8 isolated `MultiStreamRng` streams from `working.seed`.
   - Initializes `DomainEventBus`, `EntityRegistry2` (synced from existing NPCs, factions, regions, skills), `MultiScaleWorldEngine2` (derived from current `world.regions`, `world.factions`, `world.worldMonth`), `NpcCognitionEngine2` profiles, `CausalHistoryEngine`, and `GameDirector2` continuous story state.
   - Appends an auditable `Engine2MigrationRecord` (`fromSchemaVersion` -> `'11.0.0'`).
4. **Hotfix 10.5.1 Childhood Repair**: Runs `Phase1051ChildhoodEventDirector.repairExistingSaveChildhoodState(working)`.
5. **Post-Migration Verification & Atomic Rollback**:
   - Compares every captured invariant against the migrated state.
   - On **any** mismatch or exception, discards `working` and returns `{ success: false, migratedState: backupSnapshot, backupSnapshot, error }` cleanly without corrupting the user's save.

---

## 3. Save Footprint & Bounded Growth Measurements

During Phase 11 profiling, an unbounded `historicalArchives` growth issue (2,746 KB in 12 years from routine NPC work/rest causal entries) was identified and resolved at the root cause:
- `UniversalActionSystem` now writes `CausalHistoryEngine` records only for high-impact actions (`research`, `travel`, `trade`, `manage_org`, `adventure`) and periodic known-NPC milestones.
- `CausalHistoryEngine` enforces `MAX_ACTIVE_CAUSAL_RECORDS = 150`, `MAX_RECORDS_PER_ARCHIVE_SLICE = 40`, and `MAX_ARCHIVE_SLICES = 24`.
- `DomainEventBus` enforces `MAX_RECENT_HISTORY = 60` and `MAX_PROCESSED_IDS = 300`.

### Measured JSON Save Sizes (Post-Optimization)
| World Profile | Measured Uncompressed JSON Size | Notes |
|---|---|---|
| Standard Mobile (500 NPCs, 12 ticks) | **2,823 KB** | Fits within browser storage with Phase 10.3 lossless key compression (`P103LZ1\|`) |
| Large World (5,000 NPCs, 6 ticks) | **12,555 KB** | Stress benchmark profile |
| Massive World (20,000 NPCs, 3 ticks) | **32,049 KB** | Down from 69,445 KB before LOD/archive optimization |

---

## 4. Automated Migration & Save Verification Results

All 8 Save System 2.0 & Migration tests in `src/tests/phase11Engine2TestSuite.ts` **PASSED**:
- **T39**: Pre-Phase-11 migration preserves `characterId` (`char_founder_11039`) — **PASS**
- **T40**: Pre-Phase-11 migration preserves `worldMonth = 14` & upgrades `schemaVersion = 11.0.0` — **PASS**
- **T41**: Pending event (`c1051_com_25_first_day_school`) survives migration & reload — **PASS**
- **T42**: Deleted save slot remains `EMPTY` and never resurrects — **PASS**
- **T43**: Stale save callback with obsolete `commitToken` rejected (`rejectedStale=true`) — **PASS**
- **T44**: 3 Save Slots remain strictly isolated (`s1=EMPTY, s2=ACTIVE`) — **PASS**
- **T45**: Generational successor transfer keeps world intact (`gen=2, worldMonth=320`) — **PASS**
- **T46**: Archived causal history remains retrievable via `findRecordById` (`archives=5, found=true`) — **PASS**
