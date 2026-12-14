# HISTORICAL ARCHIVE GUIDE
**Project**: ONE LIFE, TWO WORLDS (`ชีวิตเดียว สองโลก`)  
**Engine**: Dynasty Engine 3.0 — Hot / Warm / Cold Tiered Archive

---

## 1. Archival Integrity Principles
1. **Zero Fabricated Ancestors**: Migration (`11.8.0 -> 11.9.0`) and new worlds never invent fake ancestral records or fake businesses (`TEST 52`, `TEST 82`).
2. **Real Actor & Source Linking**: Every `DynastyHistoricalRecord3` and `CharacterLifeArchive3` references real `participantCharacterIds` and `sourceRecordIds` (e.g., `deathRecordId`, `estateId`, `knowledgeId`, `projectId`) (`TEST 51`, `TEST 56`).
3. **Private vs. Public Separation**: `CharacterLifeArchive3` separates the player's complete factual life record from `inWorldPublicKnowledgeOnlyTh`, ensuring successors never magically inherit private ancestor memories (`TEST 53`).
4. **Causal Historical Butterfly Links**: `HistoricalButterflyLink3` records traceable multi-generation chains (`originRecordId` -> `dependencyRecordIds` -> `downstreamOutcomeTh` / `downstreamActorId`) (`SLICE 12`).

---

## 2. Hot / Warm / Cold Compaction Strategy
To support 100-year to 5,000-year worlds without unbounded save file bloat:
- **Hot Tier (`dyn.historicalRecords` recent entries)**: Full-fidelity recent events displayed immediately in `DynastyHubPanel.tsx` and queried by narrative callbacks.
- **Warm Tier (`dyn.lifeArchivesByLifeId`, `dyn.butterflyLinks`, `dyn.ancestralKnowledgeById`, `dyn.heirloomsById`)**: Compact structured per-life and per-artifact records preserved verbatim across all generations.
- **Cold Tier (`dyn.coldArchivedSummaries` + `dyn.coldArchivedHistoricalCount`)**: When `dyn.historicalRecords` exceeds the Hot cap (`compactHistoricalArchiveIfNeeded3`), older records are deterministically folded into century-level `ColdCenturyArchiveSummary3` buckets preserving record counts, era highlights, key character IDs, and milestone summaries while keeping every historical reference valid (`TEST 83`).

---

## 3. Virtualized Family Tree Queries
- `queryVirtualizedFamilyTree3(state, e2, { focusCharacterId, maxDepth, generationMin, generationMax, pageSize, pageIndex })` returns a bounded, read-only slice of nodes and parent-child edges without scanning or mutating the entire save.
- **Measured Query Performance**:
  - 200 Standard 10y/50y/100y runs: max **`0.753 ms`**
  - 20 Long-World 300y/500y/1,000y runs (up to 20 generations): max **`0.488 ms`**
  - Extended 5,000-year runs (`seed=911901`): **`0.142 ms`** (Isekai), **`0.092 ms`** (Hunter)
