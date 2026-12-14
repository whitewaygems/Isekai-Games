# SKILL COMPONENT AUTHORING GUIDE — Phase 11.5 (Power Engine 2.5.0)

## 1. Core Design Law: Structure Drives Mechanics, Names Are Purely Cosmetic

In Living World Engine 2.0, custom skills and fused techniques are compiled exclusively from **structured components** (`SKILL_COMPONENTS_100`) and **typed effect handler contracts** (`TYPED_EFFECT_HANDLERS_17`).

- Player-entered `nameTh` and `descriptionTh` strings **never** modify magnitude, range, duration, cost, cooldown, or success probability.
- Every custom skill MUST include at least one mandatory **`LIMITATION`** component (`MISSING_MANDATORY_LIMITATION_COMPONENT` error if omitted).
- Every parameter is hard-clamped against its handler's authoritative contract bounds.
- Minimum resource cost is strictly `>= 4` (zero-cost exploits are impossible).

---

## 2. The 10 Structured Component Slots (100 Components Total)

Defined in `src/engine2/packs/PowerSkillComponentsPack.ts` (10 components per slot):

| # | Slot (`SkillComponentSlot2`) | Purpose | Count |
|---|---|---|---:|
| 1 | `SOURCE` | Energy/discipline origin (`common`, `isekai`, or `hunter` post-First-Gate) | 10 |
| 2 | `DELIVERY` | Vector/projection geometry (channel, projectile, pulse, weave, anchor, etc.) | 10 |
| 3 | `TARGET` | Target eligibility (`SELF`, `ALLY`, `ENEMY`, `AREA`, `ENVIRONMENT`, `OBJECT`) | 10 |
| 4 | `EFFECT` | Primary typed effect binding (`effectHandlerId`) | 10 |
| 5 | `MODIFIER` | Precision, efficiency, stability, or range tuning modifiers | 10 |
| 6 | `CONDITION` | Situational trigger/readiness requirements | 10 |
| 7 | `RESOURCE_COST` | Mana, Ether, Stamina, or Crystal charge expenditure rules | 10 |
| 8 | `COOLDOWN` | Recovery interval tuning (`cooldownMonths`) | 10 |
| 9 | `LIMITATION` | **Mandatory** structural trade-off (windup, stationary focus, line-of-sight, recoil, etc.) | 10 |
| 10 | `SYNERGY_TAG` | Cooperative/contextual tag for team coordination or environmental counters | 10 |

### World-Scope & Pre-First-Gate Compatibility Rules
- `worldScope: 'common'` components work in both Isekai and Hunter worlds (including pre-First-Gate).
- `worldScope: 'isekai'` components are rejected in Hunter worlds.
- `worldScope: 'hunter'` components with `requiresPostFirstGate: true` are rejected in Isekai worlds AND in Hunter worlds prior to First Gate.
- Pairwise `incompatibleWithIds` and `incompatibleTagPairs` are checked symmetrically during validation.

---

## 3. The 17 Typed Effect Handler Contracts (`TYPED_EFFECT_HANDLERS_17`)

| # | Handler ID (`TypedEffectType2`) | Default Stacking Policy | Bounded Guarantees |
|---|---|---|---|
| 1 | `MODIFY_ATTRIBUTE` | `ADDITIVE_CAPPED` | Bounded magnitude & stack cap |
| 2 | `DEAL_DAMAGE` | `INDEPENDENT` | Bounded per-cast damage, context & counter scaled |
| 3 | `APPLY_BARRIER` | `HIGHEST_ONLY` | Highest active barrier wins (no infinite shield stacking) |
| 4 | `HEAL_OR_REGEN` | `REFRESH_DURATION` | Hard-capped `<= Max HP` and `<= 55` per cast |
| 5 | `MODIFY_RESOURCE` | `EXCLUSIVE` | Net-bounded anti-infinite-loop recovery guard |
| 6 | `APPLY_STATUS` | `REFRESH_DURATION` | Bounded turn duration, never permanent |
| 7 | `CLEANSE_STATUS` | `INDEPENDENT` | Removes negative statuses cleanly without over-healing |
| 8 | `DETECT_OR_ANALYZE` | `HIGHEST_ONLY` | Reconnaissance & weak-point telemetry |
| 9 | `MOVE_OR_REPOSITION` | `EXCLUSIVE` | Bounded spatial step with cooldown |
| 10 | `SUMMON_REGISTERED_ENTITY` | `INDEPENDENT` | Max `2` active summons per actor; zero recursive summon |
| 11 | `CREATE_CONSTRUCT` | `HIGHEST_ONLY` | Bounded structural durability & duration |
| 12 | `MODIFY_ENVIRONMENT` | `EXCLUSIVE` | Bounded terrain/hazard modulation |
| 13 | `ENHANCE_CRAFT_OR_ALCHEMY` | `ADDITIVE_CAPPED` | Feeds real craft/project quality (no free money) |
| 14 | `BOOST_RESEARCH_OR_LEARNING` | `MULTIPLICATIVE_BOUNDED` | Accelerates real study/research stages |
| 15 | `SUPPORT_TEAM_COORDINATION` | `ADDITIVE_CAPPED` | Subject to duplicate-effect diminishing returns |
| 16 | `IMPOSE_RESTRICTION` | `EXCLUSIVE` | Control/containment with duration ceiling |
| 17 | `UTILITY_LOGISTICS` | `REFRESH_DURATION` | Safe storage, relay, and rescue logistics |

---

## 4. Authoring a Custom Skill Through the 7-Stage Research Pipeline

1. **Draft & Validate (`CreateCustomSkillBlueprint`)**: Select compatible components + mandatory `LIMITATION` + handler + bounded parameters. Engine validates compatibility and creates a `PowerResearchProject2` at Stage 1 (`CONCEPT`).
2. **Iterate Through Research (`AdvancePowerResearchProject`)**: Progresses across:
   - `CONCEPT` → `THEORETICAL_DESIGN` → `PROTOTYPE` → `CONTROLLED_TESTING` → `VALIDATED_TECHNIQUE` → `REFINED_TECHNIQUE` → `STANDARDIZED_TECHNIQUE`.
   - Prototype experiments can experience controlled setbacks that log concrete `failureLessonsTh` and raise subsequent readiness instead of soft-locking progress.
3. **Compile & Learn**: Upon reaching `VALIDATED_TECHNIQUE` (and optionally refining to `STANDARDIZED_TECHNIQUE`), the engine registers the `CustomSkillDefinition2` in `customSkillsById` and adds it to `learnedSkillsByActorId[actorId]`.

---

## 5. Authoring Skill Fusions (`FUSION_PATTERNS_60`)

- Requires two distinct already-learned skills (`skillAId !== skillBId`) matching a valid pattern's world scope, era scope, and family/domain requirements.
- **Preserves Source Skills**: Neither `skillAId` nor `skillBId` is deleted upon fusion.
- **Strictly Non-Recursive (`fusionDepth <= 1`)**: Any attempt to feed an already-fused skill (`isFusionResult === true` or `fusionDepth >= 1`) into `fuseSkills2()` is unconditionally rejected.
- **Validation Command**: Run `validatePowerContent()` (or `ValidatePowerContent` kernel command) after adding any new component, skill, evolution node, fusion pattern, or research template to verify zero duplicate IDs, zero broken handler references, zero DAG cycles, and strict Age 12 / post-First-Gate bounds.
