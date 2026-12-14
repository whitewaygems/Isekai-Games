# PHASE 9.7 — GENERATIONAL GAMEPLAY CHECKLIST
# ONE LIFE, TWO WORLDS — ชีวิตเดียว สองโลก

## Incremental Execution Status

- **Phase 9.7A — Character Transfer**: Implemented & Verified
- **Phase 9.7B — Dynasty & Family Tree**: Implemented & Verified
- **Phase 9.7C — Inheritance & Succession**: Implemented & Verified
- **Phase 9.7D — Talent & Family Knowledge**: Implemented & Verified
- **Phase 9.7E — Events & Story Chains**: Implemented & Verified
- **Phase 9.7F — Save, Performance & QA**: Implemented & Verified (All Phase 9.7 Subphases Complete)

---

## PHASE 9.7A — CHARACTER TRANSFER (COMPLETED)

### Identity & World Time Separation
- [x] Separate `worldId`, `dynastyId`, `characterId`, `lifeId`, `sessionId`, `slotGeneration`, `saveRevision`
- [x] Preserve `worldId`, `dynastyId`, and `worldMonth` across successor transfer
- [x] Generate new `lifeId` and `sessionId` per transferred generation
- [x] Separate World Time (`worldMonth`) from Character Age (`characterAgeMonths = worldMonth - birthWorldMonth`)
- [x] Fix `TimeEngine.formatLifeAgeFromParts` and `LifeSummaryView` life log display to use character age instead of `tick`
- [x] Ensure `worldMonth` does not reset to 0 and zero extra months advance during transfer

### World vs Character Milestones
- [x] Separate `worldMilestones` (World Milestone) from character flags (`awakeningEvaluated`, `blessingEvaluated`, `adultTransitionResolved`)
- [x] Hunter First Gate fires once per world (`worldMonth >= 144 && !world.firstGateOpened`)
- [x] Gen 2+ Hunter child crossing age 12 in post-Gate world evaluates personal Awakening only (never re-triggers First Gate)
- [x] Block pre-Gate peace event (`hunter_child_pre_gate_peace`) after `world.firstGateOpened`
- [x] Isekai Blessing is strictly per-character and never re-rolled when transferring to an already-blessed successor

### Atomic Successor Transfer & Death Resolution
- [x] Idempotent `resolveDeathOnce` (stops Auto Play, resolves org succession once, settles estate once, archives Legacy Record & `GenerationHistoryEntry` once)
- [x] Discover real living direct descendants from Family Registry via cycle-proof BFS (child, adopted child, grandchild, great-grandchild, direct descendant)
- [x] Never fabricate fake heirs; allow normal game end when 0 descendants exist
- [x] Atomic 13-step `executeAtomicSuccessorTransfer` with full rollback on error
- [x] Preserve exact successor `characterId`, age, stats, personality/traits, skills & mastery, awakening/blessing, rank, career, personal wealth, family, memories, commitments, and legal inheritance share only
- [x] Archive deceased predecessor as permanent deceased NPC with stable ID (zero duplicate NPC of successor)
- [x] Rebind NPC roles, `npcRegistry`, `playerFamily`, Phase 9.4 relationships/commitments, Phase 9.3 memberships (no auto-inherited org leadership), and Phase 6 assets/businesses
- [x] Keep Auto Play paused after transfer (`MANUAL`) and display Generation Intro Banner

### Save Atomicity & Stale Writer Rejection
- [x] `Phase88SaveAndSettingsEngine.commitSuccessorTransferToSlot` validates previous token, writes backup first, commits new generation atomically, increments `slotGeneration`, resets `saveRevision`, and invalidates all stale Gen-1 auto-save tokens
- [x] Automatic rollback of both engine state and storage on commit failure
- [x] Backward-compatible migration (`GAME_SAVE_VERSION = '9.7.0'`, `PHASE_88_SAVE_SCHEMA_VERSION = '9.7.0'`)
- [x] Display dynasty name, generation number, and world year in Save Slots & Continue card

### UI Integration (Death Summary & Generation Transfer)
- [x] Death Summary displays all 5 required options:
  1. เล่นต่อเป็นลูกหลานในโลกเดิม
  2. ดูประวัติชีวิต
  3. ดูประวัติตระกูล
  4. ส่งออกไฟล์เซฟ
  5. จบชีวิตและกลับหน้าแรก
- [x] Successor Selection Modal displaying name, age, relation, career, power, rank, family, personal wealth, and known inheritance rights
- [x] Dynasty History Modal displaying founder, played generations, living direct descendants, and transfer log
- [x] Generation Intro Modal shown immediately after transfer while Auto Play remains paused

---

## PHASE 9.7B — DYNASTY SYSTEM & EXTENDED FAMILY TREE (COMPLETED)

### Extended Family Registry & Graph Integrity
- [x] Extend `DynastyCoreState` with backward-compatible `membersById`, `playedGenerations`, `branches`, `reputation`, `traditions`, `goals`, `historicalAchievements`, and `treeValidation`
- [x] Stable Character ID tracking across all played generations, archived predecessors, and dynasty-connected NPCs
- [x] Zero retroactive fake relatives on initialization or save migration
- [x] Non-circular family tree validator (3-color DFS cycle detection + chronology checks + safe parent-child edge guard)
- [x] Cycle-safe `getAncestors` and `getDescendants` graph queries

### Played Generations vs Real Kinship & Family Branches
- [x] Strict separation between `playedGenerationNumber` (played order) and `kinshipDepthFromFounder` (real kinship depth), including `skippedKinshipGenerations` and `actualKinshipRelationToPrevious` (e.g., Grandfather → Grandchild recorded accurately as grandchild, never rewritten as direct child)
- [x] Main Line & real Cadet/Collateral Branches (`branches`) with branch founder, branch head, living/deceased counts, and prestige

### Reputation, Traditions, Dynasty Goals & Historical Achievements
- [x] Multi-axis `Family Reputation` (`overallScore`, `honor`, `wealthPrestige`, `powerRenown`, `civicInfluence`, tier labels)
- [x] Player-editable Dynasty Name (`renameDynasty`)
- [x] `Family Traditions` catalog (8 Thai traditions across Common/Isekai/Hunter, max 3 active) with deterministic monthly bonuses integrated into `LifeSimulationEngine`
- [x] Multi-generational `Dynasty Goals` with live progress tracking and honest completion criteria
- [x] `Historical Achievements` chronicle recording real verifiable dynasty milestones with world year & achiever

### UI Integration (Mobile Portrait Safe)
- [x] Reusable `Phase97BDynastyPanel` with 4 compact sub-tabs (Overview & Reputation, Family Tree & Branches, Traditions & Goals, Played Generations & Historical Achievements)
- [x] Integrated into Family tab (`SecondaryPanels.tsx`) with live rename/adopt controls and clickable NPC inspection
- [x] Upgraded `DynastyHistoryModal` (`SuccessorSelectionModal.tsx`) for Death Summary Option 3 ("ดูประวัติตระกูล")

---

## PHASE 9.7C — INHERITANCE, WILLS & SUCCESSION (COMPLETED)

### Will Editor & Intestate Succession
- [x] Backward-compatible `InheritancePlanState` extension (`willStatus`, `willMode`, `customHeirShares`, `specificAssetBequests`, `specificBusinessBequests`, `charitySharePct`, `personalMessageThai`, `orgSuccessionNominations`, `lastEstateAudit`)
- [x] 7 Will/Intestate distribution modes (`INTESTATE_DEFAULT`, `EQUAL_CHILDREN`, `PRIMOGENITURE`, `SPOUSE_THEN_CHILDREN`, `DESIGNATED_HEIR`, `CUSTOM_SHARES`, `CHARITY_AND_GUILD`) + `revokeWill`
- [x] Representation right (*รับมรดกแทนที่*) for living grandchildren of a deceased child under intestate/family succession

### Creditor Priority, Estate Tax & Legal Disputes
- [x] Creditor-first debt priority settlement (cash → forced asset/business liquidation at 80% value → legal write-off of uncovered remainder; heirs never inherit negative cash or already-liquidated property)
- [x] Progressive world-authentic Estate Tax brackets (Isekai Crown Tax vs Hunter Metro/Association Levy) with tax-free exemption thresholds
- [x] Deterministic Legal Heir Dispute detection & probate fee/relationship resolution when a Will excludes close living heirs on a substantial estate
- [x] Strict financial conservation verification (`conservationVerified`) and strict per-character idempotency (`executeEstateSettlementOnce`)

### Organization Governance Succession & UI
- [x] Governance-authentic `executeOrganizationDeathSuccession` honoring `HEREDITARY` nominations (adult living heir) and `SHAREHOLDER_LED` equity transfer while blocking auto-inheritance on `ELECTED_LEADERSHIP` / `COUNCIL_LED` / `APPOINTED_LEADERSHIP` / `FOUNDER_LED`
- [x] Permanent multi-generation `dynastyEstateLedger` archived on `DynastyCoreState`
- [x] Reusable `Phase97CWillAndEstatePanel` integrated into Family tab (`SecondaryPanels`) and Death Summary (`DynastyHistoryModal`)

---

## PHASE 9.7D — TALENT, SKILLS & FAMILY KNOWLEDGE (COMPLETED)

### Probabilistic Trait & Talent Inheritance
- [x] Non-clone probabilistic biological trait & aptitude inheritance (`generateAndApplyChildTalentInheritance`) with bounded variance across siblings
- [x] Strict exclusion of unique/legendary traits (`trait_past_life_wisdom`, `trait_ancient_sovereign_soul`) from genetic cloning
- [x] Adopted children isolated from biological parent genetics with independent innate aptitudes
- [x] Age-safe non-supernatural affinity hints before age 12 and organic aptitude-based child nurture

### Family Knowledge Archive (Grimoires, Training Manuals & Hunter Intel)
- [x] Earn-it-first authoring from mastered skills (`Lv.3+` or `55%+` mastery) and world-authentic treatises (`ARCANE_GRIMOIRE`, `BLESSING_CHRONICLE`, `HUNTER_INTEL_DOSSIER`, `ETHER_TRAINING_MANUAL`, `MARTIAL_MANUAL`, `SCHOLAR_TREATISE`, `CRAFT_BLUEPRINT`)
- [x] Pre-First-Gate lock on Hunter Intel Dossiers, duplicate prevention, and honest quality tiers (`STANDARD` / `MASTERWORK` / `GRANDMASTER`)
- [x] Rate-limited monthly Archive Study (`studyArchiveVolume`) respecting age, awakening, and Phase 8.7 power compatibility rules
- [x] Passive monthly skill training mastery bonus (`+2..+4`/month) integrated into `Phase87AwakeningAndSkillEngine.processMonthlySkillTrainingAndSummons`

### Mentorship & Dynasty Heirlooms
- [x] Family Mentorship & Apprenticeship (`startMentorship`, `endMentorship`, monthly `processMonthlyMentorships`) with strict age < 12 supernatural safety and cross-generation persistence (`MENTOR_DECEASED` vs active living elder mentor)
- [x] Consecrated Dynasty Heirlooms (`consecrateHeirloom`, `designateHeirloomRecipient`, `bestowHeirloom`) with provenance log, capped lineage power bonus, and strict single-holder zero-duplication transfer
- [x] Reusable Mobile Portrait-safe `Phase97DKnowledgePanel` mounted in Family tab (`SecondaryPanels`) and Death Summary (`DynastyHistoryModal`)

---

## PHASE 9.7E — GENERATIONAL EVENTS & MULTI-GENERATION STORY CHAINS (COMPLETED)

### Consequence Memory & Ancestor Reputation
- [x] Multi-generation `generationalMemory` recording real player deeds, alliances, feuds, world crises, and estate dispute scandals (zero fake backstory)
- [x] Transparent `ancestorReputation` computed strictly from real deceased ancestors (`generationHistory`, memories, archives, heirlooms) with bounded Gen 2+ social reception on transfer
- [x] Ancestor Consequence Echo popup events (`p97e_echo_*`) strictly gated to age >= 15 and capped at once per generation per memory

### Family Feuds, Alliances & Multi-Generation Story Chains
- [x] Persistent `houseRelations` linked to real world factions (`BLOOD_ALLIANCE`, `FRIENDLY_PACT`, `NEUTRAL`, `STRAINED_RIVALRY`, `BLOOD_FEUD`) with `generationsPersisted` tracking and interactive Dynasty Diplomacy (`FORGE_ALLIANCE`, `SEEK_RECONCILIATION`, `DECLARE_RIVALRY`)
- [x] 4 multi-generation 3-stage Story Chains (`CHAIN_ANCESTRAL_OATH`, `CHAIN_BLOOD_FEUD_RECKONING`, `CHAIN_ISEKAI_ARCANE_COVENANT`, `CHAIN_HUNTER_GATE_CHRONICLE` gated strictly behind First Gate) resolving through the standard Thai Choice Popup with zero placeholders or Chinese text

### Historical World Shifts & UI
- [x] World-Time driven `worldEraChronicle` (idempotent Isekai & Hunter era transitions + Century milestones) that never resets on successor transfer and strictly respects Hunter First Gate
- [x] Reusable Mobile Portrait-safe `Phase97EGenerationalChroniclePanel` mounted in Family tab (`SecondaryPanels`) and Death Summary (`DynastyHistoryModal`)

---

## PHASE 9.7F — SAVE OPTIMIZATION, PERFORMANCE & FULL REGRESSION QA (COMPLETED)

### Save Compaction & Storage Safety
- [x] Lossless persistence compaction (`Phase97FSaveAndPerformanceEngine.compactStateForPersistence`) stripping redundant `npcRegistry` index before JSON serialization and 100% rehydrating on load/migration (`rehydrateTransientIndices`)
- [x] Deceased NPC history compaction & selective pruning of ancient unreferenced Tier 2 dead background NPCs (dead > 20 years) while strictly protecting 100% of dynasty members, ancestors, living relatives, archive authors, heirloom holders, mentors, and faction/organization leaders
- [x] Outgoing generation Life Log milestone digest archival (`compactedLifeLogSummaries`) on successor transfer + milestone-preserving active `lifeLog` compaction
- [x] Bounded subsystem history caps across 500+ years (`priceHistory`, `monthlyReports`, `newsFeed`, `historicalLog`, `butterflyLedger`, `organizations.history`, `politics96`, `developerEventTraces`, etc.)
- [x] `payloadSizeBytes` & `compactionApplied` tracking on `SaveMetadata`, compact JSON export guardrail (< 2MB), and one-pass aggressive compaction recovery on `QuotaExceededError`

### Multi-Century Performance & Population Sustainability
- [x] Fixed living NPC population cap in `NPCSimulationEngine` (`alive` count instead of total including dead NPCs) + annual generational population replenishment so 300–500 year worlds stay alive and populated
- [x] Periodic annual maintenance (`runAnnualMaintenance`) keeping 6,000-tick (500-year) simulations fast per tick for smooth x10 Auto Play
- [x] Multi-Generation Integrity Auditor (`auditMultiGenerationIntegrity`) verifying identity separation, zero cycles, zero duplicate NPCs, Hunter First Gate invariance, placeholder/Chinese cleanliness, and compact save size across 5+ generations and 500 simulated years

