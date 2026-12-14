# PROFESSIONAL CONTENT GUIDE — PHASE 11.4
**Content Pack Files:**
- `src/engine2/packs/CareerContentPack.ts`
- `src/engine2/packs/CareerNarrativePack.ts`

---

## 1. Verified Content Inventory Summary

| Content Asset | Count | Breakdown | Validator Status |
| :--- | :---: | :--- | :---: |
| Occupation Families (`OCCUPATION_FAMILY_METADATA_33`) | **33** | 13 Common / 10 Isekai / 10 Hunter | Validated |
| Career Definitions (`CAREER_DEFINITIONS_100`) | **100** | 30 Common / 35 Isekai / 35 Hunter | Validated (`0` errors) |
| Position Tier Definitions (`POSITION_DEFINITIONS_BY_CAREER_ID`) | **500** | 5 tiers per career (Entry -> Executive/Grandmaster) | Validated |
| Specialization Nodes (`SPECIALIZATION_NODES_180`) | **180** | Acyclic parent-child graphs across all 33 families | Zero Cycles |
| Qualification Definitions (`QUALIFICATION_DEFINITIONS_80`) | **80** | Degrees, Licenses, Clearances, Accreditations | Validated |
| Professional Action Blueprints (`PROFESSIONAL_ACTION_BLUEPRINTS_120`) | **120** | Mapped across 11 unique career gameplay loops | Validated |
| Professional Project Templates (`PROFESSIONAL_PROJECT_TEMPLATES_90`) | **90** | 30 Common / 30 Isekai / 30 Hunter | Validated |
| Cross-Profession Innovation Paths (`CROSS_PROFESSION_INNOVATION_PATHS_60`) | **60** | 20 Common / 20 Isekai / 20 Hunter | Validated |
| Career Storylet Archetypes (`CAREER_STORYLET_ARCHETYPES_240`) | **240** | 80 Common / 80 Isekai / 80 Hunter | 14-Rule Compiler Valid (`0` errors) |
| Long-Term Career Story Arcs (`CAREER_STORY_ARCS_36`) | **36** | 12 Common / 12 Isekai / 12 Hunter | Multi-Stage State Machines Valid |

---

## 2. Occupation Families & Unique Gameplay Loops

### Common Profession Families (13 Families / 30 Careers)
- `COMMON_EDUCATION` (`EDUCATION_LOOP`)
- `COMMON_RESEARCH` (`RESEARCH_LOOP`)
- `COMMON_HEALTHCARE` (`HEALTHCARE_LOOP`)
- `COMMON_CRAFTSMANSHIP` (`CRAFTING_LOOP`)
- `COMMON_COMMERCE` (`COMMERCE_LOOP`)
- `COMMON_AGRICULTURE` (`AGRICULTURE_LOOP`)
- `COMMON_ENGINEERING` (`ENGINEERING_LOOP`)
- `COMMON_ADMINISTRATION` (`ADMINISTRATION_LOOP`)
- `COMMON_ARTS_CULTURE` (`ARTS_CULTURE_LOOP`)
- `COMMON_PUBLIC_SERVICE` (`ADMINISTRATION_LOOP`)
- `COMMON_TRANSPORTATION` (`TRANSPORTATION_LOOP`)
- `COMMON_HOSPITALITY` (`COMMERCE_LOOP`)
- `COMMON_INDEPENDENT` (`COMMERCE_LOOP`)

### Isekai Profession Families (10 Families / 35 Careers)
- `ISEKAI_MAGIC` (`RESEARCH_LOOP`)
- `ISEKAI_ALCHEMY` (`CRAFTING_LOOP`)
- `ISEKAI_ADVENTURING` (`HUNTER_LOOP`)
- `ISEKAI_KNIGHT_DEFENSE` (`HUNTER_LOOP`)
- `ISEKAI_MAGICAL_CRAFTSMANSHIP` (`CRAFTING_LOOP`)
- `ISEKAI_ENCHANTMENT` (`CRAFTING_LOOP`)
- `ISEKAI_HEALING_ARTS` (`HEALTHCARE_LOOP`)
- `ISEKAI_ANCIENT_KNOWLEDGE` (`RESEARCH_LOOP`)
- `ISEKAI_MERCHANT_NETWORKS` (`COMMERCE_LOOP`)
- `ISEKAI_KINGDOM_ADMINISTRATION` (`ADMINISTRATION_LOOP`)

### Hunter Profession Families (10 Families / 35 Careers — Post-First-Gate Era Gated)
- `HUNTER_OPERATIONS` (`HUNTER_LOOP` — requires Awakening + Hunter License)
- `HUNTER_GATE_RESEARCH` (`RESEARCH_LOOP` — open to Non-Awakened)
- `HUNTER_SUPPORT` (`TRANSPORTATION_LOOP` — open to Non-Awakened)
- `HUNTER_GATE_ENGINEERING` (`ENGINEERING_LOOP` — open to Non-Awakened)
- `HUNTER_DIMENSIONAL_MATERIALS` (`RESEARCH_LOOP` — open to Non-Awakened)
- `HUNTER_EQUIPMENT` (`CRAFTING_LOOP` — open to Non-Awakened)
- `HUNTER_GUILD_ADMINISTRATION` (`ADMINISTRATION_LOOP` — open to Non-Awakened)
- `HUNTER_GATE_SAFETY` (`HEALTHCARE_LOOP` — open to Non-Awakened)
- `HUNTER_AWAKENING_RESEARCH` (`RESEARCH_LOOP` — open to Non-Awakened)
- `HUNTER_POST_GATE_INDUSTRY` (`COMMERCE_LOOP` — open to Non-Awakened)

---

## 3. Authoring & Validation Rules
1. **No Fake Content:** Every Career Definition links to real `occupationFamilyId`, `specializationIds`, `availableActionIds`, `projectTemplateIds`, and `POSITION_DEFINITIONS_BY_CAREER_ID`.
2. **Age & Era Guardrails:** All adult careers enforce `minAgeMonths >= 180` (15 years). All Gate/Hunter-era careers enforce `requiresPostFirstGate = true` and are strictly blocked prior to the First Gate (`TEST 03`, `TEST 48`).
3. **Validator Gate:** `CareerContentRegistry2.validateCareerContent()` checks duplicate/empty IDs, duplicate names within the same world, missing entry routes, childhood age violations (`< 144` months), invalid family IDs, missing action/project/specialization links, specialization graph self-cycles and multi-hop cycles (`TEST 36`), and missing issuing authorities.
4. **Narrative Compiler Gate:** All 240 Career Storylets and 36 Career Story Arcs are validated through `compileAndValidateNarrativeContent()` (14-Rule Compiler) before activation (`TEST 33`, `TEST 34`).
