# TECHNOLOGY GRAPH 2.0 & DYNAMIC ERA GUIDE

## 1. Content Registry Summary
Validated by `validateCivilizationContent()` (`src/engine2/packs/CivilizationTechnologyPack.ts`):
- **12 Dynamic Era Profiles**: 6 Isekai Eras + 6 Hunter Eras
- **160 Acyclic Technologies**: 40 Common + 60 Isekai + 60 Hunter (DFS 3-color cycle check: `0` cycles)
- **80 Research Templates**: 24 Common + 28 Isekai + 28 Hunter
- **60 Infrastructure Definitions**: 20 Common + 20 Isekai + 20 Hunter across 14 categories
- **40 Megaproject Templates**: 14 Common + 13 Isekai + 13 Hunter
- **40 Institutional Evolution Paths** & **60 Adoption Patterns** & **30 Environmental/Resource Profiles**
- **30 Long-Term Civilization Story Arcs** & **200 Storylet Archetypes** (14-Rule Narrative Compiler: `0` errors)

## 2. Dynamic Era Progression & Hysteresis
Eras are **evidence summaries**, never magic switches:
- **No Auto-Unlock**: Entering a higher Era never unlocks unresearched technologies.
- **Hysteresis (`sustainMonths`)**: Regions must satisfy all technology, adoption, institutional, infrastructure, and 12D development thresholds consecutively for `sustainMonths` (3–8 months) before advancing.
- **Decline & Regression (`sustainDeclineMonths`)**: Sustained infrastructure degradation or development collapse regresses a region's Era cleanly without erasing historical records.

### Isekai Civilization Eras (6)
1. `ERA_ISE_01_TRADITIONAL_KINGDOMS` — ยุคอาณาจักรและเวทมนตร์ดั้งเดิม
2. `ERA_ISE_02_ARCANE_SCHOLARSHIP` — ยุคการศึกษาศาสตร์เวท (`sustainMonths: 3`)
3. `ERA_ISE_03_MAGICAL_INNOVATION` — ยุคสิ่งประดิษฐ์เวทมนตร์ (`sustainMonths: 4`)
4. `ERA_ISE_04_MAGICAL_INDUSTRIALIZATION` — ยุคอุตสาหกรรมพลังเวท (`sustainMonths: 6`)
5. `ERA_ISE_05_ADVANCED_ARCANE` — ยุคอารยธรรมเวทขั้นสูง (`sustainMonths: 6`)
6. `ERA_ISE_06_FUTURE_ARCANE` — ยุคศาสตร์เวทแห่งอนาคต (`sustainMonths: 8`)

### Hunter Civilization Eras (6)
1. `ERA_HUN_01_MODERN_WORLD` — ยุคโลกสมัยใหม่ก่อนเกต (Pre-First-Gate strictly isolated)
2. `ERA_HUN_02_FIRST_GATE` — ยุคอุบัติการณ์ First Gate (activates strictly when `firstGateOpened === true`)
3. `ERA_HUN_03_HUMAN_ADAPTATION` — ยุคการปรับตัวของมนุษยชาติ (`sustainMonths: 4`)
4. `ERA_HUN_04_DIMENSIONAL_INDUSTRIALIZATION` — ยุคอุตสาหกรรมพลังงานต่างมิติ (`sustainMonths: 6`)
5. `ERA_HUN_05_POWER_TECH_INTEGRATION` — ยุคบูรณาการพลังตื่นรู้และเทคโนโลยี (`sustainMonths: 6`)
6. `ERA_HUN_06_ADVANCED_DIMENSIONAL` — ยุคอารยธรรมต่างมิติขั้นสูง (`sustainMonths: 8`)

## 3. Research → Diffusion → Adoption Lifecycle
1. **Research (`StartCivilizationResearch` / `AdvanceCivilizationResearch`)**: Checks world scope, First Gate guard, DAG prerequisites (including `alternativePrerequisiteGroups`), operational regional facilities, INT, real budget, and real regional materials. Supports honest failure (`failureLessonsTh`, zero free tech) and independent discovery tracking without duplicate first-discovery rewards.
2. **Diffusion (`TransferTechnologyKnowledge`)**: Respects `accessRights` (`PUBLIC`, `INSTITUTIONAL`, `PROPRIETARY`, `LICENSED`) and upgrades recipient `KnowledgeDepthLevel2` (`AWARENESS` → `REPRODUCTION_CAPABLE`) with strictly `masteryGrantedDirectly: 0`.
3. **Adoption (`AdoptRegionalTechnology`)**: Consumes real funds and materials to add `installedCapacity`, bounded by `eligibleCapacity >= 1` and `activeUsage <= operationalCapacity <= installedCapacity`. Manufactured items snapshot their immutable version in `itemVersionSnapshotsById` even when superseded by newer technologies (`supersedesTechId`).
